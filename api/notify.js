const admin = require("firebase-admin");
const OWNER = "seemadvi1213@gmail.com";
const DAY = 864e5;
const BACK = {
  hi: "आप कुछ दिन से नहीं आए। आपका इंतज़ार है!", en: "You haven't visited for a few days. We're waiting for you!",
  pa: "ਤੁਸੀਂ ਕੁਝ ਦਿਨਾਂ ਤੋਂ ਨਹੀਂ ਆਏ। ਤੁਹਾਡੀ ਉਡੀਕ ਹੈ!", gu: "તમે થોડા દિવસથી આવ્યા નથી. અમે રાહ જોઈએ છીએ!",
  bn: "আপনি কয়েকদিন আসেননি। আমরা অপেক্ষায় আছি!", mr: "तुम्ही काही दिवसांपासून आला नाहीत. आम्ही वाट पाहत आहोत!",
  ta: "சில நாட்களாக நீங்கள் வரவில்லை. உங்களுக்காகக் காத்திருக்கிறோம்!", te: "మీరు కొన్ని రోజులుగా రాలేదు. మీ కోసం ఎదురుచూస్తున్నాం!",
  kn: "ನೀವು ಕೆಲವು ದಿನಗಳಿಂದ ಬಂದಿಲ್ಲ. ನಿಮಗಾಗಿ ಕಾಯುತ್ತಿದ್ದೇವೆ!", ml: "കുറച്ചു ദിവസമായി നിങ്ങൾ വന്നില്ല. ഞങ്ങൾ കാത്തിരിക്കുന്നു!",
  ur: "آپ کچھ دنوں سے نہیں آئے۔ ہمیں آپ کا انتظار ہے!", or: "ଆପଣ କିଛି ଦିନ ହେଲା ଆସିନାହାନ୍ତି। ଆମେ ଅପେକ୍ଷା କରିଛୁ!"
};

function send(token, body, url) {
  return admin.messaging().send({ token, data: { title: "Velorix AI", body, url } });
}

module.exports = async (req, res) => {
  try {
    if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
    const db = admin.firestore();

    if (req.method === "POST") { /* नया टिकट: owner को एक ही बार सूचना */
      const id = String((req.body && req.body.id) || "");
      if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return res.status(400).end();
      const ref = db.collection("tickets").doc(id);
      const fresh = await db.runTransaction(async t => {
        const s = await t.get(ref);
        if (!s.exists || s.data().notified) return false;
        t.update(ref, { notified: true });
        return true;
      });
      if (fresh) {
        const q = await db.collection("pushTokens").where("email", "==", OWNER).get();
        await Promise.allSettled(q.docs.map(d => send(d.data().token, "नया Help मैसेज आया है", "/owner-gallery.html")));
      }
      return res.status(200).json({ ok: true });
    }

    /* रोज़ का cron */
    if (!process.env.CRON_SECRET || req.headers.authorization !== "Bearer " + process.env.CRON_SECRET) return res.status(401).end();
    const now = Date.now();
    const q = await db.collection("pushTokens").where("lastSeen", "<", new Date(now - 3 * DAY))
      .where("lastSeen", ">", new Date(now - 30 * DAY)).limit(400).get();
    let sent = 0;
    for (const d of q.docs) {
      const u = d.data();
      if (u.notifiedAt && now - u.notifiedAt.toMillis() < 7 * DAY) continue;
      try { await send(u.token, BACK[u.lang] || BACK.hi, "/home.html"); await d.ref.update({ notifiedAt: new Date() }); sent++; }
      catch (e) { console.warn(e.code); }
    }
    res.status(200).json({ sent });
  } catch (e) { console.error(e); res.status(500).end(); }
};
