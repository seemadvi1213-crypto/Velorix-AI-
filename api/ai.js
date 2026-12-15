// Gemini proxy: key सिर्फ़ सर्वर पर रहती है (env GEMINI_KEYS, comma से अलग)
const L = require("./_lib");
const BASE = "https://generativelanguage.googleapis.com";
const OK_PATH = /^\/v1beta\/(models|interactions|models\/gemini-[\w.-]+:generateContent)$/;

module.exports = async (req, res) => {
  const fail = (code, message) => res.status(code).json({ error: { code, message } });
  let db;
  try {
    if (req.method !== "POST") return fail(405, "POST only");
    db = L.init();
    const user = await L.user(req);
    if (!user) return fail(401, "पहले लॉगिन करें");
    const bad = await L.gate(db, user);
    if (bad) return fail(bad.code, bad.msg);

    const { path, method, body } = req.body || {};
    if (!OK_PATH.test(String(path))) return fail(400, "path allowed नहीं");
    const get = method === "GET";
    if (!get && String(typeof body === "string" ? body : JSON.stringify(body || "")).length > 4e6) return fail(413, "रिक्वेस्ट बहुत बड़ी है");

    // तेज़ बौछार रोकना: प्रति यूज़र प्रति मिनट
    if (!(await L.limit(db, "ai_min_" + user.uid, get ? 60 : 30, 60000))) return fail(429, "बहुत तेज़ रिक्वेस्ट, कुछ सेकंड रुकें");

    if (!get && !L.isOwner(user)) { // हर यूज़र की रोज़ की सीमा (owner को नहीं)
      const limit = +process.env.DAILY_LIMIT || 100;
      const ref = db.collection("usage").doc(user.uid + "_" + new Date().toISOString().slice(0, 10));
      const allowed = await db.runTransaction(async t => {
        const n = ((await t.get(ref)).data() || {}).n || 0;
        if (n >= limit) return false;
        t.set(ref, { n: n + 1, at: Date.now() });
        return true;
      });
      if (!allowed) return fail(429, "आज की सीमा पूरी हो गई, कल कोशिश करें");
    }

    const keys = L.geminiKeys();
    if (!keys.length) return fail(500, "GEMINI_KEYS सेट नहीं है");
    let r;
    for (const key of keys) {
      r = await fetch(BASE + path + (path === "/v1beta/models" ? "?pageSize=200" : ""), {
        method: get ? "GET" : "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: get ? undefined : body
      });
      if (![401, 403, 429].includes(r.status)) break; // खराब या खत्म key → अगली
    }
    res.status(r.status).setHeader("Content-Type", "application/json");
    res.send(await r.text());
  } catch (e) { await L.serverError(db, "api/ai", e); fail(500, "सर्वर error"); }
};
