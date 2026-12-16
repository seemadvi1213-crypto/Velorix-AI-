// Service Center + Security Center का सर्वर (एक ही function में, ताकि Vercel की function-limit न भरे)
const crypto = require("crypto");
const L = require("./_lib");
const admin = L.admin;

const FILES = ["index.html", "home.html", "create.html", "video.html", "voice.html", "gallery.html", "owner-gallery.html", "api.html", "promo.html", "share.html",
  "premium.html", "face.html", "lang.js", "help.js", "payments.js", "push.js", "server-ai.js", "guard.js", "service-center.js", "firebase-messaging-sw.js"];
const PAGES = ["index.html", "home.html", "create.html", "video.html", "voice.html", "gallery.html", "share.html", "promo.html"];
const APIS = [["/api/pay", "Payments API", 200], ["/api/ai", "AI API", 405], ["/api/notify", "Notify API", 401]];

const origin = req => "https://" + (process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host);

async function get(url, opt, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 8000);
  try {
    const r = await fetch(url, Object.assign({ signal: c.signal, redirect: "follow" }, opt || {}));
    return { ok: r.ok, status: r.status, buf: Buffer.from(await r.arrayBuffer()) };
  } finally { clearTimeout(t); }
}

async function readBody(req) {
  let b = req.body;
  if (b === undefined || b === null) {
    b = await new Promise(ok => {
      const c = []; const to = setTimeout(() => ok(""), 2000);
      req.on("data", d => c.push(d)); req.on("end", () => { clearTimeout(to); ok(Buffer.concat(c).toString()); }); req.on("error", () => ok(""));
    });
  }
  if (Buffer.isBuffer(b)) b = b.toString();
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  return b && typeof b === "object" ? b : {};
}

/* ---------- Integrity (फ़ाइल hash) ---------- */
async function snapshot(req) {
  const base = origin(req), out = {};
  await Promise.all(FILES.map(async f => {
    try {
      const r = await get(base + "/" + f + "?vx=" + Date.now(), { headers: { "cache-control": "no-cache" } });
      out[f] = r.status === 404 ? "-" : r.ok ? crypto.createHash("sha256").update(r.buf).digest("hex").slice(0, 32) : "ERR" + r.status;
    } catch (e) { out[f] = "ERR"; }
  }));
  return out;
}
function diff(base, now) {
  const d = { changed: [], added: [], removed: [], errors: [] };
  FILES.forEach(f => {
    const b = base[f] || "-", n = now[f];
    if (String(n).indexOf("ERR") === 0) return d.errors.push(f);
    if (b === n) return;
    if (b === "-") d.added.push(f); else if (n === "-") d.removed.push(f); else d.changed.push(f);
  });
  return d;
}
const bad = d => d.changed.length + d.added.length + d.removed.length;

/* ---------- Health ---------- */
async function health(req, db) {
  const base = origin(req), rows = [];
  const env = n => !!process.env[n];
  rows.push(["Firebase सर्वर key", env("FIREBASE_SERVICE_ACCOUNT"), ""]);
  rows.push(["Cron secret", env("CRON_SECRET"), env("CRON_SECRET") ? "" : "रोज़ की जाँच/सफ़ाई नहीं चलेगी"]);
  rows.push(["Vercel token (rollback)", env("VERCEL_TOKEN") ? true : null, env("VERCEL_TOKEN") ? "" : "वैकल्पिक, rollback के लिए"]);
  const jobs = [];
  jobs.push((async () => {
    const t = Date.now();
    try { await db.collection("settings").doc("security").get(); return ["Firestore", true, (Date.now() - t) + " ms"]; }
    catch (e) { return ["Firestore", false, String(e.message).slice(0, 80)]; }
  })());
  const keys = L.geminiKeys();
  if (!keys.length) rows.push(["Gemini keys", false, "GEMINI_KEYS सेट नहीं"]);
  keys.slice(0, 6).forEach((k, i) => jobs.push((async () => {
    try {
      const r = await get("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", { headers: { "x-goog-api-key": k } });
      return ["Gemini key #" + (i + 1), r.status === 200 ? true : r.status === 429 ? null : false, r.status === 200 ? "" : r.status === 429 ? "quota पूरा" : "HTTP " + r.status];
    } catch (e) { return ["Gemini key #" + (i + 1), false, "जवाब नहीं आया"]; }
  })()));
  if (env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET")) jobs.push((async () => {
    try {
      const a = Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64");
      const r = await get("https://api.razorpay.com/v1/payments?count=1", { headers: { Authorization: "Basic " + a } });
      return ["Razorpay keys", r.status === 200, r.status === 200 ? "" : "HTTP " + r.status];
    } catch (e) { return ["Razorpay keys", false, "जवाब नहीं आया"]; }
  })()); else rows.push(["Razorpay keys", null, "सेट नहीं (पेमेंट बंद)"]);
  PAGES.forEach(p => jobs.push((async () => {
    try { const r = await get(base + "/" + p); return ["पेज " + p, r.status === 200, r.status === 200 ? "" : "HTTP " + r.status]; }
    catch (e) { return ["पेज " + p, false, "जवाब नहीं आया"]; }
  })()));
  APIS.forEach(a => jobs.push((async () => {
    try { const r = await get(base + a[0]); return [a[1], r.status === a[2], r.status === a[2] ? "" : r.status === 404 ? "फ़ाइल api/ फ़ोल्डर में नहीं है (404)" : "HTTP " + r.status]; }
    catch (e) { return [a[1], false, "जवाब नहीं आया"]; }
  })()));
  return rows.concat(await Promise.all(jobs)).map(r => ({ name: r[0], ok: r[1], detail: r[2] }));
}

/* ---------- Vercel ---------- */
async function vercel(path, opt) {
  if (!process.env.VERCEL_TOKEN) throw new Error("VERCEL_TOKEN सेट नहीं है");
  const u = new URL("https://api.vercel.com" + path);
  if (process.env.VERCEL_TEAM_ID) u.searchParams.set("teamId", process.env.VERCEL_TEAM_ID);
  const r = await fetch(u, Object.assign({}, opt, { headers: { Authorization: "Bearer " + process.env.VERCEL_TOKEN, "Content-Type": "application/json" } }));
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || "Vercel " + r.status);
  return j;
}
const pid = () => process.env.VERCEL_PROJECT_ID || "";
async function deployments() {
  if (!pid()) throw new Error("VERCEL_PROJECT_ID नहीं मिला (Vercel → Settings → Environment Variables में जोड़ें)");
  const j = await vercel("/v6/deployments?projectId=" + encodeURIComponent(pid()) + "&target=production&limit=10");
  const me = String(process.env.GITHUB_OWNER_LOGIN || "").toLowerCase();
  return (j.deployments || []).map(d => {
    const m = d.meta || {}, a = m.githubCommitAuthorLogin || "";
    return { id: d.uid, state: d.state || d.readyState, created: d.created, msg: L.clean(m.githubCommitMessage, 90), author: a, sha: String(m.githubCommitSha || "").slice(0, 7), unknown: !!(me && a && a.toLowerCase() !== me) };
  });
}

/* ---------- सफ़ाई ---------- */
async function purge(db, col, field, before) {
  const s = await db.collection(col).where(field, "<", before).limit(300).get();
  if (!s.size) return 0;
  const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit();
  return s.size;
}
async function maintenance(db) {
  const now = Date.now();
  return {
    ratelimits: await purge(db, "ratelimits", "start", now - 864e5),
    usage: await purge(db, "usage", "at", now - 7 * 864e5),
    errors: await purge(db, "errors", "last", now - 30 * 864e5),
    audit: await purge(db, "audit", "at", now - 90 * 864e5),
    quota: await purge(db, "quota", "at", now - 3 * 864e5)
  };
}

/* ---------- रोज़ का cron ---------- */
async function cron(req, res, db) {
  const alerts = [], out = { cleanup: await maintenance(db) };
  const base = (await db.collection("settings").doc("integrity").get()).data();
  if (base && base.files) {
    const d = diff(base.files, await snapshot(req));
    if (bad(d)) alerts.push("फ़ाइलें बदली मिलीं: " + d.changed.concat(d.added, d.removed).join(", "));
  }
  if (process.env.VERCEL_TOKEN && process.env.GITHUB_OWNER_LOGIN) {
    try {
      const fresh = (await deployments()).filter(x => x.unknown && Date.now() - x.created < 30 * 36e5);
      if (fresh.length) alerts.push("अनजान GitHub यूज़र का नया deploy: " + fresh[0].author);
    } catch (e) { console.warn("deploy check:", e.message); }
  }
  const h = (await health(req, db)).filter(c => c.ok === false);
  if (h.length) alerts.push("Health में दिक्कत: " + h.map(c => c.name).join(", "));
  for (const a of alerts) await L.audit(db, "system", "ALERT", a, "alert");
  if (alerts.length) {
    try {
      const q = await db.collection("pushTokens").where("email", "==", L.OWNER).get();
      await Promise.allSettled(q.docs.map(d => admin.messaging().send({ token: d.data().token, data: { title: "Velorix · Security", body: alerts[0].slice(0, 120), url: "/home.html" } })));
    } catch (e) { console.warn("push:", e.message); }
  }
  out.alerts = alerts;
  res.json(out);
}

/* ---------- मुख्य ---------- */
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  let db;
  try {
    db = L.init();
    const q = req.query || {};

    if (req.method === "GET") {
      if (process.env.CRON_SECRET && req.headers.authorization === "Bearer " + process.env.CRON_SECRET) return cron(req, res, db);
      const s = await L.security(db); // ping: uptime monitor के लिए
      return res.json({ ok: true, maintenance: !!s.lockdown, t: Date.now() });
    }
    if (req.method !== "POST") return res.status(405).end();

    const ctype = String(req.headers["content-type"] || "");
    const b = await readBody(req);

    /* ब्राउज़र की CSP रिपोर्ट (Report-Only) */
    if (q.action === "csp" || /csp-report|reports\+json/.test(ctype)) {
      if (!(await L.limit(db, "csp_" + L.ip(req), 30, 60000))) return res.status(429).end();
      const r = b["csp-report"] || b;
      let blocked = String(r["blocked-uri"] || r.blockedURL || "");
      try { blocked = new URL(blocked).origin; } catch (e) {}
      let docp = "";
      try { docp = new URL(String(r["document-uri"] || r.documentURL || "")).pathname; } catch (e) {}
      await L.recordError(db, { type: "csp", msg: "CSP: " + L.clean(r["violated-directive"] || r.effectiveDirective, 60) + " ने " + L.clean(blocked, 100) + " रोका", src: docp, line: "" });
      return res.status(204).end();
    }

    /* सार्वजनिक: पेज की गलती (error logger) */
    if (b.action === "log") {
      if (!(await L.limit(db, "log_" + L.ip(req), 30, 60000))) return res.status(429).end();
      await L.recordError(db, { type: b.type, msg: b.msg, src: b.src, line: b.line, stack: b.stack, ua: b.ua });
      return res.status(204).end();
    }

    /* यहाँ से सिर्फ़ owner */
    const u = await L.user(req);
    if (!L.isOwner(u)) return res.status(403).json({ error: "सिर्फ owner" });
    if (!(await L.limit(db, "svc_" + u.uid, 200, 60000))) return res.status(429).json({ error: "बहुत तेज़, थोड़ा रुकें" });
    const who = u.email, sec = db.collection("settings").doc("security");

    switch (b.action) {
      case "overview": {
        const s = (await sec.get()).data() || {}, base = (await db.collection("settings").doc("integrity").get()).data() || null;
        let blocked = (s.blocked || []).map(uid => ({ uid }));
        if (blocked.length) { try { blocked = (await admin.auth().getUsers(blocked.slice(0, 50))).users.map(x => ({ uid: x.uid, email: x.email })); } catch (e) {} }
        const a = (await db.collection("audit").orderBy("at", "desc").limit(80).get()).docs.map(d => d.data()).filter(x => x.level === "alert").slice(0, 5);
        return res.json({ lockdown: !!s.lockdown, blocked, baseline: base && { at: base.at, by: base.by, count: Object.keys(base.files || {}).length }, alerts: a, vercel: !!process.env.VERCEL_TOKEN, cron: !!process.env.CRON_SECRET });
      }
      case "health": return res.json({ rows: await health(req, db) });
      case "errors": {
        const s = await db.collection("errors").orderBy("last", "desc").limit(80).get();
        return res.json({ list: s.docs.map(d => Object.assign({ id: d.id }, d.data())) });
      }
      case "errStatus": {
        const id = String(b.id || "");
        if (!/^e_[0-9a-f]{24}$/.test(id)) return res.status(400).json({ error: "गलत id" });
        if (b.status === "delete") await db.collection("errors").doc(id).delete();
        else if (["open", "fixed", "ignored"].indexOf(b.status) >= 0) await db.collection("errors").doc(id).update({ status: b.status, fixedAt: Date.now() });
        else return res.status(400).json({ error: "गलत status" });
        return res.json({ ok: true });
      }
      case "audit": {
        const s = await db.collection("audit").orderBy("at", "desc").limit(60).get();
        return res.json({ list: s.docs.map(d => d.data()) });
      }
      case "integrityBaseline": {
        const files = await snapshot(req);
        await db.collection("settings").doc("integrity").set({ files, at: Date.now(), by: who });
        await L.audit(db, who, "BASELINE", "फ़ाइल hash सेव किए: " + Object.keys(files).length);
        return res.json({ ok: true, count: Object.keys(files).length });
      }
      case "integrityCheck": {
        const base = (await db.collection("settings").doc("integrity").get()).data();
        if (!base) return res.status(400).json({ error: "पहले Baseline सेट करें" });
        const d = diff(base.files, await snapshot(req));
        await L.audit(db, who, "INTEGRITY", bad(d) ? "बदलाव मिले: " + d.changed.concat(d.added, d.removed).join(", ") : "सब वैसा ही है", bad(d) ? "alert" : "info");
        return res.json({ diff: d, since: base.at });
      }
      case "lockdown": {
        await sec.set({ lockdown: !!b.on }, { merge: true }); L.forget();
        await L.audit(db, who, "LOCKDOWN", b.on ? "चालू" : "बंद", b.on ? "alert" : "info");
        return res.json({ ok: true, lockdown: !!b.on });
      }
      case "block": case "unblock": {
        const email = String(b.email || "").trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+$/.test(email)) return res.status(400).json({ error: "ईमेल गलत है" });
        if (email === L.OWNER) return res.status(400).json({ error: "Owner को ब्लॉक नहीं कर सकते" });
        const rec = await admin.auth().getUserByEmail(email).catch(() => null);
        if (!rec) return res.status(404).json({ error: "ये यूज़र नहीं मिला" });
        const on = b.action === "block";
        await admin.auth().updateUser(rec.uid, { disabled: on });
        if (on) await admin.auth().revokeRefreshTokens(rec.uid);
        await sec.set({ blocked: on ? admin.firestore.FieldValue.arrayUnion(rec.uid) : admin.firestore.FieldValue.arrayRemove(rec.uid) }, { merge: true }); L.forget();
        await L.audit(db, who, on ? "BLOCK" : "UNBLOCK", email, on ? "alert" : "info");
        return res.json({ ok: true });
      }
      case "maintenance": {
        const r = await maintenance(db);
        await L.audit(db, who, "MAINTENANCE", JSON.stringify(r));
        return res.json({ cleaned: r });
      }
      case "deployments": return res.json({ list: await deployments() });
      case "rollback": {
        const id = String(b.id || "");
        if (!/^dpl_\w+$/.test(id)) return res.status(400).json({ error: "गलत deployment id" });
        await vercel("/v1/projects/" + encodeURIComponent(pid()) + "/rollback/" + id, { method: "POST" });
        await L.audit(db, who, "ROLLBACK", id, "alert");
        return res.json({ ok: true });
      }
      default: return res.status(400).json({ error: "गलत request" });
    }
  } catch (e) { await L.serverError(db, "api/service", e); res.status(500).json({ error: String(e.message || "सर्वर error").slice(0, 160) }); }
};
