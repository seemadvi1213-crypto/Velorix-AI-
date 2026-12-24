/* फ़ोन नोटिफ़िकेशन: अनुमति लेना और token सेव करना (home.html) */
(function () {
  var VAPID = "BIAiY5bVqLrgIFvkL_pm0EVeyeD8xdk31h8qd2WhM0lRKstVFbKcsHqXaVN2W1Ug32puJpeo9PLcVpS8d9O5wdk"; /* <-- Firebase की public key यहाँ डालें */
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  var CFG = { apiKey: "AIzaSyBwFnbJoKUIDSmyl96EewCGMXg2oVnXot4", authDomain: "best-47108.firebaseapp.com", projectId: "best-47108", messagingSenderId: "995954423710", appId: "1:995954423710:web:9b3458af61b99e6fb6088f" };
  function load(n) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = SDK + n + "-compat.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function save() {
    if (!window.firebase) await load("app");
    if (!firebase.auth) await load("auth");
    if (!firebase.firestore) await load("firestore");
    if (!firebase.messaging) await load("messaging");
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    var reg = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    await navigator.serviceWorker.ready;
    var token = await firebase.messaging().getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg });
    var off = firebase.auth().onAuthStateChanged(function (u) {
      off();
      if (!u || !token) return;
      firebase.firestore().collection("pushTokens").doc(u.uid).set({
        token: token, email: u.email, lang: localStorage.getItem("velorix_lang") || "hi",
        lastSeen: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true }).catch(console.warn);
    });
  }
  window.addEventListener("load", function () {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || VAPID.indexOf("PASTE") === 0) return;
    if (Notification.permission === "granted") return save().catch(console.warn);
    if (Notification.permission !== "default") return;
    var b = document.createElement("button");
    b.textContent = "🔔 नोटिफ़िकेशन चालू करें";
    b.style.cssText = "position:fixed;right:12px;bottom:90px;z-index:9999;border:0;border-radius:20px;padding:10px 14px;background:#7c3aed;color:#fff";
    b.onclick = async function () { b.remove(); if ((await Notification.requestPermission()) === "granted") save().catch(console.warn); };
    document.body.appendChild(b);
  });
})();
