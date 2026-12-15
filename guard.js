/* Velorix Guard: गलती पकड़ना (Service Center को भेजना), सुरक्षित repair, छेड़खानी की चेतावनी */
(function () {
  if (window.__vxGuard) return; window.__vxGuard = 1;
  var sent = 0, MAX = 6, seen = {};
  var OK = /(^|\.)(gstatic\.com|googleapis\.com|google\.com|googlesyndication\.com|doubleclick\.net|googleadservices\.com|adtrafficquality\.google|razorpay\.com|firebaseapp\.com|jsdelivr\.net|pollinations\.ai)$/;
  var page = function () { return location.pathname.replace(/^\//, "") || "index"; };

  function report(type, msg, line, stack) {
    try {
      if (sent >= MAX) return;
      var k = type + "|" + msg + "|" + line; if (seen[k]) return; seen[k] = 1; sent++;
      var body = JSON.stringify({ action: "log", type: type, msg: String(msg || "").slice(0, 300), src: page(), line: String(line || ""), stack: String(stack || "").slice(0, 700), ua: navigator.userAgent.slice(0, 140) });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/service", new Blob([body], { type: "application/json" }));
      else fetch("/api/service", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  /* 1) JS गलतियाँ */
  window.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t !== window && t.tagName) { /* फ़ाइल लोड नहीं हुई */
      var u = t.src || t.href || "";
      if ((t.tagName === "SCRIPT" || t.tagName === "LINK") && u.indexOf(location.origin) === 0) report("net", "फ़ाइल लोड नहीं हुई: " + u.replace(location.origin, ""), "", "");
      return;
    }
    var m = e.message || "";
    if (!m || /ResizeObserver|Script error/i.test(m)) return;
    if (e.filename && e.filename.indexOf(location.origin) !== 0) return; /* extension / बाहरी स्क्रिप्ट */
    report("js", m, e.lineno, e.error && e.error.stack);
  }, true);
  window.addEventListener("unhandledrejection", function (e) {
    var r = e.reason, m = (r && r.message) || String(r || "");
    if (!m || /AbortError|Failed to fetch|NetworkError|Load failed|aborted/i.test(m)) return;
    report("promise", m, "", r && r.stack);
  });

  /* 2) सुरक्षित repair: सिर्फ़ टूटा हुआ cache/डेटा हटता है, login, keys और कहानियाँ नहीं */
  var KEEP = /^(VX_STORY_KEYS|VX_GEMINI|VX_STORE_|VX_NAME|VX_EMAIL|VX_LANG|velorix_|isLoggedIn|VX_GALLERY)/;
  function corrupt() {
    var gone = [];
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (!/^VX_/.test(k) || KEEP.test(k)) return;
        var v = localStorage.getItem(k) || "";
        if (v.charAt(0) !== "[" && v.charAt(0) !== "{") return;
        try { JSON.parse(v); } catch (e) { localStorage.removeItem(k); gone.push(k); }
      });
    } catch (e) {}
    return gone;
  }
  function repair(reload) {
    var done = corrupt();
    try { Object.keys(localStorage).forEach(function (k) { if (/^VX_TR_/.test(k)) { localStorage.removeItem(k); done.push(k); } }); } catch (e) {}
    var p = (window.caches && caches.keys) ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : Promise.resolve();
    return p.catch(function () {}).then(function () { if (reload) location.reload(); return done; });
  }
  corrupt(); /* हर पेज खुलने पर चुपचाप */

  /* 3) iframe में डालकर चालाकी (clickjacking) */
  if (window.top !== window.self) {
    try { window.top.location = window.self.location; }
    catch (e) { document.documentElement.style.display = "none"; report("tamper", "पेज किसी और साइट के frame में खुला", "", ""); }
  }

  /* 4) अनजान स्क्रिप्ट/iframe जुड़ने पर चेतावनी */
  function check(n) {
    if (!n || n.nodeType !== 1) return;
    var list = (n.tagName === "SCRIPT" || n.tagName === "IFRAME") ? [n] : (n.children && n.children.length < 60 && n.querySelectorAll ? n.querySelectorAll("script[src],iframe[src]") : []);
    [].forEach.call(list, function (el) {
      var s = el.getAttribute("src"); if (!s || /^(data:|blob:|about:)/.test(s)) return;
      try { var h = new URL(s, location.href).hostname; if (h !== location.hostname && !OK.test(h)) report("tamper", "अनजान " + el.tagName.toLowerCase() + ": " + h, "", ""); } catch (e) {}
    });
  }
  try {
    new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, check); }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  /* 5) console में कोई कुछ चिपकाने को कहे तो चेतावनी */
  try { console.log("%cरुको!", "color:#ef4444;font-size:34px;font-weight:800"); console.log("%cकिसी के कहने पर यहाँ कुछ भी चिपकाओगे तो तुम्हारा अकाउंट हैक हो सकता है।", "font-size:14px"); } catch (e) {}

  window.VXGuard = { report: report, repair: repair };
})();
