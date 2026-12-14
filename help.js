/* Velorix Help + Tickets + Messages. टेक्स्ट का अनुवाद lang.js करता है। */
(function () {
  var OWNER = "seemadvi1213@gmail.com";
  var CFG = { apiKey: "AIzaSyBwFnbJoKUIDSmyl96EewCGMXg2oVnXot4", authDomain: "best-47108.firebaseapp.com", projectId: "best-47108", appId: "1:995954423710:web:9b3458af61b99e6fb6088f" };
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  var TOPICS = [["login", "लॉगिन में दिक्कत"], ["video", "वीडियो नहीं बन रही"], ["voice", "आवाज़ / भाषा"], ["payment", "पेमेंट"], ["other", "कुछ और"]];
  var MSG = {
    sent: "✅ आपका मैसेज पहुँच गया। हम जल्द देखेंगे।",
    fail: "❌ मैसेज नहीं गया। बाद में फिर कोशिश करें।",
    paySuccess: "✅ पेमेंट सफल हो गया। धन्यवाद!",
    payFail: "❌ माफ़ कीजिए, पेमेंट सफल नहीं हुआ। बाद में कोशिश करें।",
    paySoon: "⏳ पेमेंट अभी उपलब्ध नहीं है। कृपया बाद में कोशिश करें।",
    comeback: "👋 आप कुछ दिन से नहीं आए थे। हम आपका इंतज़ार कर रहे थे!",
    offline: "📡 इंटरनेट बंद है। कनेक्शन जाँचें।"
  };

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  var BTN = "border:0;border-radius:20px;padding:10px 16px;margin:4px;color:#fff;background:#2a2438;font-size:14px";
  var MAIN = BTN + ";background:linear-gradient(135deg,#a855f7,#7c3aed);font-weight:700";

  function toast(key) {
    var t = el("div", "position:fixed;left:16px;right:16px;bottom:90px;z-index:100001;background:#1d1928;color:#fff;border:1px solid #a855f7;border-radius:14px;padding:14px;text-align:center", MSG[key] || key);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4500);
  }

  function script(url) {
    return new Promise(function (ok, no) { var s = el("script"); s.src = url; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("load")); }; document.head.appendChild(s); });
  }
  async function fb() {
    if (!window.firebase) await script(SDK + "app-compat.js");
    if (!firebase.auth) await script(SDK + "auth-compat.js");
    if (!firebase.firestore) await script(SDK + "firestore-compat.js");
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    return { db: firebase.firestore(), auth: firebase.auth() };
  }

  function sheet(title) {
    var back = el("div", "position:fixed;inset:0;z-index:100000;background:#0d0a14;color:#fff;overflow:auto;padding:16px;font-family:system-ui,sans-serif");
    var x = el("button", BTN + ";float:right", "✕");
    var box = el("div", "clear:both");
    x.onclick = function () { back.remove(); if (back.stop) back.stop(); };
    back.append(x, el("h2", "margin:8px 0 16px;font-size:20px", title), box);
    document.body.appendChild(back);
    return { back: back, box: box };
  }

  function open(topic) {
    var s = sheet("Help & Support"), picked = topic || "other", chips = el("div");
    TOPICS.forEach(function (t) {
      var b = el("button", BTN, t[1]);
      b.onclick = function () { picked = t[0]; paint(); };
      b.dataset.k = t[0]; chips.appendChild(b);
    });
    function paint() { [].forEach.call(chips.children, function (b) { b.style.background = b.dataset.k === picked ? "#7c3aed" : "#2a2438"; }); }
    var field = "width:100%;box-sizing:border-box;margin:10px 0;padding:12px;border-radius:12px;border:1px solid #3b3450;background:#1d1928;color:#fff;font-size:15px";
    var contact = el("input", field); contact.placeholder = "आपका ईमेल या फ़ोन (जवाब के लिए)";
    contact.value = localStorage.getItem("velorix_email") || localStorage.getItem("VX_EMAIL") || ""; contact.maxLength = 100;
    var text = el("textarea", field + ";min-height:120px"); text.placeholder = "अपनी दिक्कत यहाँ लिखें"; text.maxLength = 1000;
    var send = el("button", MAIN, "भेजें");
    send.onclick = async function () {
      var msg = text.value.trim() || (topic === "login" ? "लॉगिन में दिक्कत आ रही है" : "");
      if (!msg) { text.focus(); return; }
      send.disabled = true;
      try {
        var f = await fb();
        var ref = await f.db.collection("tickets").add({ topic: picked, text: msg, contact: contact.value.trim(), at: firebase.firestore.FieldValue.serverTimestamp() });
        s.back.remove(); toast("sent");
        fetch("/api/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: ref.id }) }).catch(function () {});
      } catch (e) { console.warn(e); send.disabled = false; toast("fail"); }
    };
    s.box.append(chips, contact, text, send); paint();
  }

  /* ---------- Owner Help Center ---------- */
  async function inbox() {
    var s = sheet("Owner Help Center"), list = el("div", "", "लोड हो रहा है…");
    s.box.appendChild(list);
    try {
      var f = await fb();
      var offAuth = f.auth.onAuthStateChanged(function (u) {
        if (!u || u.email.toLowerCase() !== OWNER) { list.textContent = "पहले owner ईमेल से लॉगिन करें।"; return; }
        if (s.off) s.off();
        s.off = f.db.collection("tickets").orderBy("at", "desc").limit(100).onSnapshot(function (q) {
          list.textContent = q.empty ? "कोई नया मैसेज नहीं।" : "कुल टिकट: " + q.size;
          q.forEach(function (d) {
            var t = d.data(), when = t.at ? t.at.toDate() : new Date(), late = Date.now() - when > 864e5;
            var card = el("div", "background:#1d1928;border-radius:14px;padding:12px;margin:10px 0;border:1px solid " + (late ? "#f59e0b" : "#3b3450"));
            var name = (TOPICS.filter(function (x) { return x[0] === t.topic; })[0] || TOPICS[4])[1];
            card.appendChild(el("b", "display:block", name + (late ? " · 24 घंटे से ज़्यादा" : "")));
            var body = el("div", "white-space:pre-wrap;margin:6px 0", t.text); body.setAttribute("data-noi18n", "");
            var meta = el("small", "display:block;opacity:.7", (t.contact || "—") + " · " + when.toLocaleString("hi-IN"));
            meta.setAttribute("data-noi18n", "");
            var done = el("button", MAIN, "✔ काम हो गया");
            done.onclick = function () { done.disabled = true; d.ref.delete().catch(function () { done.disabled = false; toast("काम पूरा नहीं हुआ, फिर कोशिश करें।"); }); };
            card.append(body, meta, done); list.appendChild(card);
          });
        }, function (e) { list.textContent = "पढ़ने की अनुमति नहीं है। Firestore rules जाँचें।"; console.warn(e); });
      });
      s.back.stop = function () { offAuth(); if (s.off) s.off(); };
    } catch (e) { list.textContent = "कनेक्ट नहीं हो पाया। इंटरनेट जाँचें।"; }
  }

  window.VXHelp = { open: open, inbox: inbox, notify: toast };

  /* पुराने बटन जोड़ना (capture: पुराना handler नहीं चलेगा) */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#repBtn,#help");
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); open(b.id === "repBtn" ? "login" : "other");
  }, true);
  window.addEventListener("offline", function () { toast("offline"); });

  document.addEventListener("DOMContentLoaded", function () {
    var page = location.pathname;
    if (/owner-gallery/.test(page)) {
      var b = el("button", MAIN + ";position:fixed;right:12px;bottom:16px;z-index:9999", "📨 Help Center");
      b.onclick = inbox; document.body.appendChild(b);
    }
    if (/home/.test(page)) {
      var old = window.openPanel;
      if (old) window.openPanel = function (k) {
        if (k === "help") return open();
        old.apply(this, arguments);
        if (k === "premium") toast("paySoon");
        if (k === "security") {
          var hc = el("button", MAIN + ";display:block;width:100%;margin:12px 0", "📨 Help Center (यूज़र के मैसेज)");
          hc.onclick = inbox;
          document.getElementById("panelBody").prepend(hc);
        }
      };
      var last = +localStorage.getItem("VX_LAST_VISIT");
      if (last && Date.now() - last > 3 * 864e5) toast("comeback");
      localStorage.setItem("VX_LAST_VISIT", Date.now());
    }
  });
})();
