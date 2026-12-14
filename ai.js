// Gemini proxy: key सिर्फ़ सर्वर पर रहती है (env GEMINI_KEYS, comma से अलग)
const admin = require("firebase-admin");
const BASE = "https://generativelanguage.googleapis.com";
const OK_PATH = /^\/v1beta\/(models|interactions|models\/gemini-[\w.-]+:generateContent)$/;

module.exports = async (req, res) => {
  const fail = (code, message) => res.status(code).json({ error: { code, message } });
  try {
    if (req.method !== "POST") return fail(405, "POST only");
    if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
    let user;
    try { user = await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace("Bearer ", "")); }
    catch (e) { return fail(401, "पहले लॉगिन करें"); }

    const { path, method, body } = req.body || {};
    if (!OK_PATH.test(String(path))) return fail(400, "path allowed नहीं");
    const get = method === "GET";

    if (!get) { // हर यूज़र की रोज़ की सीमा
      const limit = +process.env.DAILY_LIMIT || 100;
      const ref = admin.firestore().collection("usage").doc(user.uid + "_" + new Date().toISOString().slice(0, 10));
      const allowed = await admin.firestore().runTransaction(async t => {
        const n = ((await t.get(ref)).data() || {}).n || 0;
        if (n >= limit) return false;
        t.set(ref, { n: n + 1 });
        return true;
      });
      if (!allowed) return fail(429, "आज की सीमा पूरी हो गई, कल कोशिश करें");
    }

    const keys = Object.keys(process.env).filter(n => /^GEMINI/i.test(n)).sort()
      .flatMap(n => String(process.env[n]).split(",")).map(k => k.trim()).filter(Boolean);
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
  } catch (e) { console.error(e); fail(500, "सर्वर error"); }
};
