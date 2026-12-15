// Premium पेमेंट (Razorpay)। secret सिर्फ Vercel env में रहता है।
const L = require("./_lib");
const PLANS = { m1: [199, 30], m3: [549, 90], m6: [999, 180], y1: [1799, 365] };
let adsCache = { at: 0, v: {} };

async function rzp(path, body) {
  const auth = Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64");
  const r = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
    body: body && JSON.stringify(body)
  });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.description) || r.status);
  return j;
}

// Razorpay से खुद पूछकर पक्का करता है, फिर एक ही बार premium चालू करता है
async function activate(db, orderId) {
  if (!/^order_\w+$/.test(orderId)) return false;
  const ref = db.collection("payments").doc(orderId);
  if (!(await ref.get()).exists) return false;
  const order = await rzp("orders/" + orderId);
  if (order.status !== "paid") return false;
  await db.runTransaction(async t => {
    const p = (await t.get(ref)).data();
    if (p.status === "paid" || order.amount !== PLANS[p.plan][0] * 100) return;
    const uref = db.collection("users").doc(p.uid);
    const old = ((await t.get(uref)).data() || {}).premiumUntil || 0;
    const until = Math.max(Date.now(), old) + PLANS[p.plan][1] * 864e5;
    t.set(uref, { premiumUntil: until, isPremium: true }, { merge: true });
    t.update(ref, { status: "paid", paidAt: Date.now(), until });
  });
  return true;
}

module.exports = async (req, res) => {
  let db;
  try {
    db = L.init();
    const b = req.body || {};
    const cfg = db.collection("settings").doc("ads");
    const ready = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

    if (req.method === "GET") { // ads की सेटिंग 20 सेकंड memory में, ताकि Firestore पर बोझ न पड़े
      if (Date.now() - adsCache.at > 20000) adsCache = { at: Date.now(), v: (await cfg.get()).data() || {} };
      return res.json({ ready, ads: adsCache.v });
    }

    if (b.event) { // Razorpay webhook: body पर भरोसा नहीं, order दोबारा जाँचा जाता है
      if (!(await L.limit(db, "payhook_" + L.ip(req), 60, 60000))) return res.status(429).end();
      const e = b.payload && b.payload.payment && b.payload.payment.entity;
      if (ready && e) await activate(db, String(e.order_id));
      return res.json({ ok: true });
    }

    const u = await L.user(req);
    if (!u) return res.status(401).json({ error: "पहले लॉगिन करें" });
    const owner = L.isOwner(u);
    const bad = await L.gate(db, u);
    if (bad) return res.status(bad.code).json({ error: bad.msg });
    if (!(await L.limit(db, "pay_min_" + u.uid, 40, 60000))) return res.status(429).json({ error: "बहुत तेज़ रिक्वेस्ट, कुछ सेकंड रुकें" });

    if (b.action === "order") {
      if (!ready) return res.status(503).json({ error: "पेमेंट अभी उपलब्ध नहीं है" });
      if (!PLANS[b.plan]) return res.status(400).json({ error: "गलत प्लान" });
      if (!(await L.limit(db, "order_" + u.uid, 10, 3600000))) return res.status(429).json({ error: "एक घंटे में बहुत ऑर्डर बन गए, बाद में कोशिश करें" });
      const o = await rzp("orders", { amount: PLANS[b.plan][0] * 100, currency: "INR", receipt: "v" + Date.now() });
      await db.collection("payments").doc(o.id).set({ uid: u.uid, email: u.email, plan: b.plan, amount: PLANS[b.plan][0], status: "pending", at: Date.now() });
      return res.json({ id: o.id, amount: o.amount, key: process.env.RAZORPAY_KEY_ID });
    }
    if (b.action === "verify") {
      const p = (await db.collection("payments").doc(String(b.id || "x")).get()).data();
      if (!p || p.uid !== u.uid) return res.status(403).json({ error: "गलत order" });
      return res.json({ paid: await activate(db, b.id) });
    }
    if (b.action === "me") {
      return res.json({ until: ((await db.collection("users").doc(u.uid).get()).data() || {}).premiumUntil || 0 });
    }
    if (!owner) return res.status(403).json({ error: "सिर्फ owner" });
    if (b.action === "records") {
      const q = await db.collection("payments").orderBy("at", "desc").limit(100).get();
      return res.json({ list: q.docs.map(d => d.data()) });
    }
    if (b.action === "saveAds") {
      const client = String(b.client || "").trim(), slot = String(b.slot || "").trim();
      if (client && !/^ca-pub-\d{10,20}$/.test(client)) return res.status(400).json({ error: "Publisher ID गलत है" });
      if (slot && !/^\d{5,20}$/.test(slot)) return res.status(400).json({ error: "Slot ID गलत है" });
      await cfg.set({ on: !!b.on, client, slot });
      adsCache.at = 0;
      await L.audit(db, u.email, "SAVE_ADS", "ads " + (b.on ? "ON" : "OFF"));
      return res.json({ ok: true });
    }
    res.status(400).json({ error: "गलत request" });
  } catch (e) { await L.serverError(db, "api/pay", e); res.status(500).json({ error: "सर्वर error" }); }
};
