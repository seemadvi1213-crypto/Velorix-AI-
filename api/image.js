/* ===== VELORIX — api/image proxy (hardened) =====
   POST /api/image
   body: { prompt, provider, key, model? }
   provider: "together" | "fal" | "replicate"
   returns: { ok:true, url } या { ok:false, error }

   सुरक्षा:
   - सिर्फ़ अपनी ही साइट (same-origin) से कॉल, CORS खुला नहीं (पहले "*" था)
   - provider की पहचान सख़्त: अनजान provider पर चाबी किसी दूसरे provider को नहीं भेजी जाती
   - model / key / prompt की जाँच और लंबाई की सीमा (path-injection और लंबे बोझ से बचाव)
   - हर IP पर रफ़्तार की सीमा (हर server-instance में) और हर upstream कॉल पर timeout
   - error में चाबी कभी वापस नहीं जाती
   ================================================= */
"use strict";

var MAX_PROMPT = 1500;
var RATE_WINDOW_MS = 60 * 1000;
var RATE_MAX = 12;
var UPSTREAM_TIMEOUT_MS = 30000;
var hits = new Map();

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(obj));
}

function clientIp(req) {
  if (req.headers["x-real-ip"]) return String(req.headers["x-real-ip"]).trim();
  var f = req.headers["x-forwarded-for"];
  if (f) return String(f).split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

function rateLimited(ip) {
  var now = Date.now();
  var arr = (hits.get(ip) || []).filter(function (t) { return now - t < RATE_WINDOW_MS; });
  if (arr.length >= RATE_MAX) { hits.set(ip, arr); return true; }
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) {
    hits.forEach(function (v, k) {
      if (!v.length || now - v[v.length - 1] > RATE_WINDOW_MS) hits.delete(k);
    });
  }
  return false;
}

/* सिर्फ़ वही origin जो इसी साइट का host हो */
function sameOrigin(req) {
  var o = req.headers.origin;
  if (!o) return false;
  try {
    return new URL(o).host === String(req.headers.host || "");
  } catch (e) { return false; }
}

function scrub(msg, key) {
  var s = String(msg || "");
  if (key) s = s.split(key).join("***");
  return s.slice(0, 180);
}

function timedFetch(url, opts, ms) {
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, ms || UPSTREAM_TIMEOUT_MS);
  var o = Object.assign({}, opts || {});
  if (ctrl) o.signal = ctrl.signal;
  return fetch(url, o).finally(function () { clearTimeout(timer); });
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    /* CORS नहीं देते: सिर्फ़ same-origin चलता है */
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, error: "POST only" });
  }
  if (!sameOrigin(req)) {
    return send(res, 403, { ok: false, error: "forbidden" });
  }
  if (rateLimited(clientIp(req))) {
    res.setHeader("Retry-After", "60");
    return send(res, 429, { ok: false, error: "too many requests" });
  }

  var body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  if (!body || typeof body !== "object") body = {};

  var prompt = String(body.prompt || "").trim();
  var provider = String(body.provider || "together").toLowerCase();
  var key = String(body.key || "").trim();
  var model = body.model ? String(body.model).trim() : "";

  if (provider === "tgp") provider = "together";
  if (provider === "repl") provider = "replicate";
  if (["together", "fal", "replicate"].indexOf(provider) < 0) {
    return send(res, 400, { ok: false, error: "unknown provider" });
  }
  if (!prompt) return send(res, 400, { ok: false, error: "prompt missing" });
  if (prompt.length > MAX_PROMPT) return send(res, 400, { ok: false, error: "prompt too long" });
  if (!key) return send(res, 400, { ok: false, error: "key missing" });
  if (key.length < 10 || key.length > 300 || !/^[\w.\-:=+\/]+$/.test(key)) {
    return send(res, 400, { ok: false, error: "key format" });
  }
  if (model) {
    var okModel =
      provider === "fal"
        ? /^[\w.\-]+(\/[\w.\-]+){1,3}$/.test(model)
        : /^[\w.\-]+\/[\w.\-]+$/.test(model);
    if (!okModel || model.length > 120 || model.indexOf("..") >= 0) return send(res, 400, { ok: false, error: "model format" });
  }

  try {
    var url = null;
    if (provider === "together") url = await genTogether(prompt, key, model);
    else if (provider === "fal") url = await genFal(prompt, key, model);
    else url = await genReplicate(prompt, key, model);

    if (!url) return send(res, 502, { ok: false, error: "no image url" });
    return send(res, 200, { ok: true, url: url, provider: provider });
  } catch (err) {
    return send(res, 502, { ok: false, error: scrub(err && err.message, key) || "proxy failed", provider: provider });
  }
};

async function genTogether(prompt, key, model) {
  var mod = model || "black-forest-labs/FLUX.1-schnell-Free";
  var r = await timedFetch("https://api.together.xyz/v1/images/generations", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ model: mod, prompt: prompt, width: 1024, height: 1024, n: 1 })
  });
  var t = await r.text();
  var j = {};
  try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) {
    throw new Error("Together " + r.status + ": " + ((j.error && (j.error.message || j.error)) || t).toString());
  }
  var url = (j.data && j.data[0] && (j.data[0].url || j.data[0].b64_json)) || null;
  if (url && String(url).indexOf("http") !== 0 && String(url).length > 100) {
    url = "data:image/png;base64," + url;
  }
  if (!url) throw new Error("Together: empty");
  return url;
}

async function genFal(prompt, key, model) {
  var path = model || "fal-ai/flux/schnell";
  var r = await timedFetch("https://fal.run/" + path, {
    method: "POST",
    headers: { Authorization: "Key " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: prompt, image_size: "square_hd", num_images: 1 })
  });
  var t = await r.text();
  var j = {};
  try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) throw new Error("fal " + r.status + ": " + (j.detail || j.message || t).toString());
  var url = (j.images && j.images[0] && j.images[0].url) || (j.image && j.image.url) || null;
  if (!url) throw new Error("fal: empty");
  return url;
}

async function genReplicate(prompt, key, model) {
  var versionModel = model || "black-forest-labs/flux-schnell";
  var r = await timedFetch(
    "https://api.replicate.com/v1/models/" + versionModel + "/predictions",
    {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "wait=30" },
      body: JSON.stringify({ input: { prompt: prompt, num_outputs: 1, aspect_ratio: "1:1", output_format: "webp" } })
    },
    40000
  );
  var t = await r.text();
  var j = {};
  try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) throw new Error("Replicate " + r.status + ": " + (j.detail || j.title || t).toString());

  if (j.output) {
    var out = j.output;
    if (Array.isArray(out) && out[0]) return out[0];
    if (typeof out === "string") return out;
  }

  var getUrl = j.urls && j.urls.get;
  /* poll सिर्फ़ Replicate के अपने host पर, चाबी किसी और host को नहीं जाती */
  if (!getUrl || String(getUrl).indexOf("https://api.replicate.com/") !== 0) {
    throw new Error("Replicate: no output");
  }
  for (var i = 0; i < 12; i++) {
    await sleep(2000);
    var r2 = await timedFetch(getUrl, { headers: { Authorization: "Bearer " + key } }, 15000);
    var t2 = await r2.text();
    var j2 = {};
    try { j2 = JSON.parse(t2); } catch (e) {}
    if (j2.status === "succeeded" && j2.output) {
      var o = j2.output;
      if (Array.isArray(o) && o[0]) return o[0];
      if (typeof o === "string") return o;
    }
    if (j2.status === "failed" || j2.status === "canceled") {
      throw new Error("Replicate: " + (j2.error || j2.status));
    }
  }
  throw new Error("Replicate: timeout");
}

function sleep(ms) {
  return new Promise(function (r) { setTimeout(r, ms); });
}
