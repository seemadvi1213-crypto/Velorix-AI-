/* Premium, पेमेंट रिकॉर्ड और Ads (client) */
(function () {
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  var CFG = { apiKey: "AIzaSyBwFnbJoKUIDSmyl96EewCGMXg2oVnXot4", authDomain: "best-47108.firebaseapp.com", projectId: "best-47108", appId: "1:995954423710:web:9b3458af61b99e6fb6088f" };
  function script(u) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function user() {
    if (!window.firebase) await script(SDK + "app-compat.js");
    if (!firebase.auth) await script(SDK + "auth-compat.js");
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    return new Promise(function (ok) { var off = firebase.auth().onAuthStateChanged(function (u) { off(); ok(u); }); });
  }
  async function api(body) {
    var h = { "Content-Type": "application/json" };
    if (body) { var u = await user(); h.Authorization = "Bearer " + (u ? await u.getIdToken() : ""); }
    var r = await fetch("/api/pay", body ? { method: "POST", headers: h, body: JSON.stringify(body) } : {});
    var j = await r.json();
    if (!r.ok) throw new Error(j.error);
    return j;
  }
  function el(t, text, cls) { var e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function left(until) {
    var s = Math.max(0, Math.floor((until - Date.now()) / 1000));
    return Math.floor(s / 86400) + " दिन " + Math.floor(s % 86400 / 3600) + " घंटे " + Math.floor(s % 3600 / 60) + " मिनट " + s % 60 + " सेकंड";
  }
  window.VXPay = { api: api, user: user, left: left, script: script };

  async function ownerPanel(box) {
    var bar = el("div"), view = el("div"); box.textContent = ""; box.append(bar, view);
    var timer;
    function tab(name, fn) {
      var b = el("button", name); b.style.cssText = "border:0;border-radius:18px;padding:9px 14px;margin:4px;background:#7c3aed;color:#fff";
      b.onclick = function () { clearInterval(timer); view.textContent = "लोड हो रहा है…"; fn().catch(function (e) { view.textContent = e.message; }); };
      bar.appendChild(b);
    }
    function row(text) { var d = el("div", text); d.setAttribute("data-noi18n", ""); d.style.cssText = "background:#1d1928;color:#fff;border-radius:12px;padding:10px;margin:8px 0"; view.appendChild(d); return d; }
    tab("Premium Users", async function () {
      var list = (await api({ action: "records" })).list.filter(function (p) { return p.until > Date.now(); });
      view.textContent = list.length ? "" : "अभी कोई active premium नहीं।";
      var rows = list.map(function (p) { return { p: p, d: row("") }; });
      (function tick() { rows.forEach(function (x) { x.d.textContent = x.p.email + " · ₹" + x.p.amount + " · " + left(x.p.until); }); })();
      timer = setInterval(function () { rows.forEach(function (x) { if (x.p.until <= Date.now()) x.d.remove(); else x.d.textContent = x.p.email + " · ₹" + x.p.amount + " · " + left(x.p.until); }); }, 1000);
    });
    tab("Messages", async function () {
      var list = (await api({ action: "records" })).list;
      view.textContent = list.length ? "" : "कोई पेमेंट मैसेज नहीं।";
      list.forEach(function (p) { row((p.status === "paid" ? "✅ पेमेंट आ गया: " : "⏳ पूरा नहीं हुआ: ") + p.email + " · ₹" + p.amount + " · " + new Date(p.at).toLocaleString("hi-IN")); });
    });
    tab("Ads", async function () {
      var a = (await api()).ads; view.textContent = "";
      function input(ph, v) { var i = el("input"); i.placeholder = ph; i.value = v || ""; i.style.cssText = "width:100%;box-sizing:border-box;padding:10px;margin:6px 0"; view.appendChild(i); return i; }
      var c = input("AdSense Publisher ID (ca-pub-…)", a.client), s = input("Ad slot ID", a.slot);
      var on = el("input"); on.type = "checkbox"; on.checked = !!a.on;
      var lab = el("label", " Ads चालू करें"); lab.prepend(on);
      var save = el("button", "Save"); save.style.cssText = "display:block;margin:10px 0;padding:10px 20px";
      save.onclick = function () { api({ action: "saveAds", client: c.value, slot: s.value, on: on.checked }).then(function () { save.textContent = "✅ Saved"; }, function (e) { save.textContent = e.message; }); };
      view.append(lab, save);
    });
    bar.firstChild.click();
  }

  async function banner() {
    var a = (await api()).ads;
    if (!a.on || !a.client || !a.slot) return;
    var u = await user();
    if (u && (await api({ action: "me" })).until > Date.now()) return; /* premium को ads नहीं */
    await script("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + a.client);
    var ins = el("ins", "", "adsbygoogle");
    ins.style.cssText = "display:block;height:60px;margin:8px 0 90px";
    ins.dataset.adClient = a.client; ins.dataset.adSlot = a.slot;
    document.body.appendChild(ins);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }

  window.addEventListener("load", function () {
    var old = window.openPanel;
    if (old) window.openPanel = function (k) {
      if (k === "premium") return location.assign("premium.html");
      if (k === "invite") return window.VXHelp && VXHelp.notify("⏳ जल्द आ रहा है (Coming soon)");
      old.apply(this, arguments);
      if (k === "payments") user().then(function (u) {
        if (u && u.email === "seemadvi1213@gmail.com") ownerPanel(document.getElementById("panelBody"));
      });
    };
    banner().catch(console.warn);
  });
})();
