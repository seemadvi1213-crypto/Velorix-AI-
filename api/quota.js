// रोज़ की वीडियो सीमा (सर्वर पर): नॉर्मल या पार्ट्स, हर कहानी गिनती में 1 · 24 घंटे की खिड़की
const L = require("./_lib");
const FREE = +process.env.FREE_DAILY_VIDEOS || 2;
const PREMIUM = +process.env.PREMIUM_DAILY_VIDEOS || 4;
const WIN = 24 * 3600 * 1000;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  let db;
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
    db = L.init();
    const u = await L.user(req);
    if (!u) return res.status(401).json({ error: "पहले लॉगिन करें" });
    const bad = await L.gate(db, u);
    if (bad) return res.status(bad.code).json({ error: bad.msg });
    const action = String((req.body || {}).action || "");
    const cost = Math.min(8, Math.max(1, parseInt((req.body || {}).cost, 10) || 1));   // नॉर्मल = 1, पार्ट्स = पार्ट की गिनती
    if (action !== "check" && action !== "use") return res.status(400).json({ error: "गलत request" });
    if (!(await L.limit(db, "quota_" + u.uid, 30, 60000))) return res.status(429).json({ error: "बहुत तेज़, थोड़ा रुकें" });
    if (L.isOwner(u)) return res.json({ allowed: true, unlimited: true });

    const premiumUntil = ((await db.collection("users").doc(u.uid).get()).data() || {}).premiumUntil || 0;
    const limit = premiumUntil > Date.now() ? PREMIUM : FREE;
    const ref = db.collection("quota").doc(u.uid);
    const out = await db.runTransaction(async t => {
      const d = (await t.get(ref)).data() || {}, now = Date.now();
      const start = d.start && now - d.start < WIN ? d.start : 0;
      const n = start ? d.n || 0 : 0;
      if (n + cost > limit) return { allowed: false, used: n, limit, resetAt: start ? start + WIN : 0 };
      if (action === "check") return { allowed: true, used: n, limit, resetAt: start ? start + WIN : 0 };
      t.set(ref, { start: start || now, n: n + cost, at: now });
      return { allowed: true, used: n + cost, limit, resetAt: (start || now) + WIN };
    });
    res.json(out);
  } catch (e) { await L.serverError(db, "api/quota", e); res.status(500).json({ error: "सर्वर error" }); }
};
