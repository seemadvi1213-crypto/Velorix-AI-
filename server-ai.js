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
  var real = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var head = (init && init.headers && init.headers["x-goog-api-key"]) || "";
    if (url.indexOf(HOST) !== 0 || (url.indexOf(FAKE) < 0 && head !== FAKE)) return real(input, init);
    var u = await user();
    var token = u ? await u.getIdToken() : "";
    return real("/api/ai", {
      method: "POST", signal: init && init.signal,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ path: new URL(url).pathname, method: (init && init.method) || "GET", body: init && init.body })
    });
  };
})();
