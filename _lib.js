// Velorix साझा सुरक्षा टूल (नाम में _ है, इसलिए Vercel इसे अलग API नहीं बनाता)
const admin = require("firebase-admin");
const crypto = require("crypto");

const OWNER = String(process.env.OWNER_EMAIL || "seemadvi1213@gmail.com").toLowerCase();

function init() {
  if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  return admin.firestore();
}

async function user(req) {
  try { return await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer /, "")); }
  catch (e) { return null; }
}

const isOwner = u => !!u && String(u.email || "").toLowerCase() === OWNER && u.email_verified === true;

function ip(req) {
  return String(req.headers["x-real-ip"] || String(req.headers["x-forwarded-for"] || "").split(",")[0] || "x").trim().slice(0, 64);
}

const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]+/g, " ").slice(0, n);

/* हर key के लिए समय-खिड़की में max बार; Firestore गड़बड़ हो तो साइट न रुके (fail-open) */
async function limit(db, key, max, ms) {
  try {
    const ref = db.collection("ratelimits").doc("rl_" + crypto.createHash("sha1").update(key).digest("hex").slice(0, 24));
    return await db.runTransaction(async t => {
      const d = (await t.get(ref)).data() || {}, now = Date.now();
      if (!d.start || now - d.start >= ms) { t.set(ref, { start: now, n: 1 }); return true; }
      if (d.n >= max) return false;
      t.update(ref, { n: d.n + 1 });
      return true;
    });
  } catch (e) { console.warn("limit:", e.message); return true; }
}

/* Lockdown / ब्लॉक सूची (15 सेकंड cache) */
let cache = { at: 0, v: {} };
async function security(db) {
  if (Date.now() - cache.at < 15000) return cache.v;
  try { cache = { at: Date.now(), v: (await db.collection("settings").doc("security").get()).data() || {} }; }
  catch (e) { console.warn("security:", e.message); }
  return cache.v;
}
const forget = () => { cache.at = 0; };

/* null = सब ठीक, वरना {code, msg} */
async function gate(db, u) {
  if (isOwner(u)) return null;
  const s = await security(db);
  if (s.lockdown) return { code: 503, msg: "साइट अभी रखरखाव में है, थोड़ी देर बाद आएँ" };
  if ((s.blocked || []).indexOf(u.uid) >= 0) return { code: 403, msg: "आपका अकाउंट रोका गया है" };
  return null;
}

async function audit(db, who, action, detail, level) {
  try { await db.collection("audit").add({ at: Date.now(), who: clean(who || "system", 80), action: clean(action, 40), detail: clean(detail, 300), level: level || "info" }); }
  catch (e) { console.warn("audit:", e.message); }
}

/* एक जैसी गलती एक ही कार्ड में गिनी जाती है */
async function recordError(db, e) {
  const type = ["js", "promise", "net", "tamper", "csp", "server"].indexOf(e.type) >= 0 ? e.type : "js";
  const msg = clean(e.msg, 300), src = clean(e.src, 120), line = clean(e.line, 12);
  if (!msg) return;
  const ref = db.collection("errors").doc("e_" + crypto.createHash("sha1").update([type, msg, src, line].join("|")).digest("hex").slice(0, 24));
  const now = Date.now();
  await db.runTransaction(async t => {
    const s = await t.get(ref);
    if (!s.exists) { t.set(ref, { type, msg, src, line, stack: clean(e.stack, 700), ua: clean(e.ua, 140), count: 1, first: now, last: now, status: "open" }); return; }
    const d = s.data(), up = { count: (d.count || 0) + 1, last: now };
    if (d.status === "fixed") { up.status = "open"; up.reopened = true; }
    t.update(ref, up);
  });
}

async function serverError(db, src, err) {
  console.error(src, err);
  try { if (db) await recordError(db, { type: "server", msg: (err && err.message) || String(err), src, stack: err && err.stack }); } catch (e) {}
}

function geminiKeys() {
  return Object.keys(process.env).filter(n => /^GEMINI/i.test(n)).sort()
    .flatMap(n => String(process.env[n]).split(",")).map(k => k.trim()).filter(Boolean);
}

module.exports = { admin, OWNER, init, user, isOwner, ip, clean, limit, security, forget, gate, audit, recordError, serverError, geminiKeys };
