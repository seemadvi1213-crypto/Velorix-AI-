// रोज़ की वीडियो गिनती (सर्वर पर): नॉर्मल और पार्ट्स अलग-अलग गिने जाते हैं · 24 घंटे की खिड़की
// फ़्री यूज़र पर सीमा लगती है, ओनर पर सीमा नहीं पर गिनती उसकी भी होती है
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
    const b = req.body || {}, action = String(b.action || "");
    const cost = Math.min(8, Math.max(1, parseInt(b.cost, 10) || 1));   // नॉर्मल = 1, पार्ट्स = पार्ट की गिनती
    const kind = b.kind === "parts" ? "parts" : "normal";
    if (action !== "check" && action !== "use") return res.status(400).json({ error: "गलत request" });
    if (!(await L.limit(db, "quota_" + u.uid, 30, 60000))) return res.status(429).json({ error: "बहुत तेज़, थोड़ा रुकें" });

    const owner = L.isOwner(u);
    let limit = null;
    if (!owner) {
      const premiumUntil = ((await db.collection("users").doc(u.uid).get()).data() || {}).premiumUntil || 0;
      limit = premiumUntil > Date.now() ? PREMIUM : FREE;
    }
    const ref = db.collection("quota").doc(u.uid);
    const out = await db.runTransaction(async t => {
      const d = (await t.get(ref)).data() || {}, now = Date.now();
      const live = d.start && now - d.start < WIN;
      const start = live ? d.start : 0, n = live ? d.n || 0 : 0;
      const normal = live ? d.normal || 0 : 0, parts = live ? d.parts || 0 : 0;
      const base = { used: n, limit, normal, parts, unlimited: owner, resetAt: start ? start + WIN : 0 };
      if (!owner && n + cost > limit) return Object.assign({ allowed: false }, base);
      if (action === "check") return Object.assign({ allowed: true }, base);
      const nn = { start: start || now, n: n + cost, normal: normal + (kind === "normal" ? cost : 0), parts: parts + (kind === "parts" ? cost : 0), at: now };
      t.set(ref, nn);
      return { allowed: true, used: nn.n, limit, normal: nn.normal, parts: nn.parts, unlimited: owner, resetAt: nn.start + WIN };
    });
    res.json(out);
  } catch (e) { await L.serverError(db, "api/quota", e); res.status(500).json({ error: "सर्वर error" }); }
};
