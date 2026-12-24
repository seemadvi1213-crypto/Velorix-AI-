/* जिस फ़ोन में अपनी Gemini key नहीं, उसकी request /api/ai से जाएगी */
(function () {
  var FAKE = "VELORIX_SERVER_KEY_PLACEHOLDER", HOST = "https://generativelanguage.googleapis.com";
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  var CFG = { apiKey: "AIzaSyBwFnbJoKUIDSmyl96EewCGMXg2oVnXot4", authDomain: "best-47108.firebaseapp.com", projectId: "best-47108", appId: "1:995954423710:web:9b3458af61b99e6fb6088f" };
  try {
    var mine = (localStorage.getItem("VX_STORY_KEYS") || "") + (localStorage.getItem("VX_GEMINI") || "");
    if (!/AIza|AQ\./.test(mine)) localStorage.setItem("VX_GEMINI", FAKE);
  } catch (e) {}
  function load(n) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = SDK + n + "-compat.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var ready;
  function user() {
    if (!ready) ready = (async function () {
      if (!window.firebase) await load("app");
      if (!firebase.auth) await load("auth");
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      return new Promise(function (ok) { var off = firebase.auth().onAuthStateChanged(function (u) { off(); ok(u); }); });
    })();
    return ready;
  }
  /* जाँच के लिए: सर्वर का असली error स्क्रीन पर (ठीक होने पर हटा सकते हैं) */
  function report(status, text, path) {
    var msg = text;
    try { msg = JSON.parse(text).error.message || text; } catch (e) {}
    if (window.VXGuard) VXGuard.report("net", "AI server " + status + ": " + String(msg).slice(0, 120), "", "");
    try { if (localStorage.getItem("VX_DEBUG") !== "1") return; } catch (e) { return; } /* असली error सबको नहीं दिखता */
    var d = document.getElementById("vxErr") || document.createElement("div");
    d.id = "vxErr"; d.setAttribute("data-noi18n", "");
    d.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:100002;background:#7f1d1d;color:#fff;padding:12px;border-radius:10px;font:13px monospace;word-break:break-word";
    d.textContent = "Server error " + status + " · " + path.split("/").pop() + " · " + String(msg).slice(0, 300);
    d.onclick = function () { d.remove(); };
    document.body.appendChild(d);
  }
  var real = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var head = (init && init.headers && init.headers["x-goog-api-key"]) || "";
    if (url.indexOf(HOST) !== 0 || (url.indexOf(FAKE) < 0 && head !== FAKE)) return real(input, init);
    var u = await user();
    var token = u ? await u.getIdToken() : "";
    var res = await real("/api/ai", {
      method: "POST", signal: init && init.signal,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ path: new URL(url).pathname, method: (init && init.method) || "GET", body: init && init.body })
    });
    if (!res.ok) res.clone().text().then(function (t) { report(res.status, t, new URL(url).pathname); });
    return res;
  };

  /* रोज़ की वीडियो सीमा (सर्वर से): create.html इसे बुलाता है। सर्वर न मिले तो null, तब पेज फ़ोन की गिनती से काम चलाता है */
  async function quota(action, cost, kind) {
    try {
      var u = await user();
      if (!u) return null;
      var r = await real("/api/quota", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await u.getIdToken()) }, body: JSON.stringify({ action: action, cost: cost || 1, kind: kind || "normal" }) });
      return r.ok ? await r.json() : null;
    } catch (e) { return null; }
  }
  window.VXQuota = { check: function (c) { return quota("check", c); }, use: function (c, k) { return quota("use", c, k); } };
})();
