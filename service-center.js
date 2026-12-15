/* Owner के लिए असली Service Center और Security Center (home.html पर payments.js के बाद लोड हो) */
(function () {
  var OWNER = "seemadvi1213@gmail.com";
  var BTN = "border:0;border-radius:16px;padding:9px 13px;margin:4px 4px 4px 0;background:#7c3aed;color:#fff;font-size:13px";
  var GRAY = BTN + ";background:#2a2438";
  var RED = BTN + ";background:#b91c1c";

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
  function fmt(ms) { return ms ? new Date(ms).toLocaleString("hi-IN") : "-"; }
  async function call(action, data) {
    var u = await VXPay.user();
    if (!u) throw new Error("पहले login करें");
    var r = await fetch("/api/service", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await u.getIdToken()) }, body: JSON.stringify(Object.assign({ action: action }, data || {})) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.error || ("Error " + r.status));
    return j;
  }
  function card(parent, text, color) {
    var d = el("div", "background:#1d1928;color:#fff;border-radius:12px;padding:10px;margin:8px 0;white-space:pre-wrap;word-break:break-word;font-size:13px" + (color ? ";border-left:4px solid " + color : ""), text);
    d.setAttribute("data-noi18n", ""); parent.appendChild(d); return d;
  }

  function build(box, tabs) {
    var bar = el("div"), view = el("div");
    box.appendChild(bar); box.appendChild(view);
    tabs.forEach(function (t) {
      var b = el("button", BTN, t[0]); b.type = "button";
      b.onclick = function () { view.textContent = "लोड हो रहा है…"; t[1](view).catch(function (e) { view.textContent = "❌ " + e.message; }); };
      bar.appendChild(b);
    });
    bar.firstChild.click();
  }

  /* ---------- Service Center ---------- */
  async function tHealth(v) {
    var r = (await call("health")).rows; v.textContent = "";
    var bad = r.filter(function (x) { return x.ok === false; }).length;
    card(v, bad ? "⚠️ " + bad + " चीज़ में दिक्कत है" : "✅ सब ठीक चल रहा है", bad ? "#ef4444" : "#22c55e");
    r.forEach(function (x) { card(v, (x.ok === true ? "✅ " : x.ok === false ? "❌ " : "⚠️ ") + x.name + (x.detail ? " · " + x.detail : "")); });
  }
  async function tErrors(v) {
    var list = (await call("errors")).list.filter(function (e) { return e.type !== "csp" && e.type !== "tamper"; });
    v.textContent = list.length ? "" : "🎉 कोई गलती दर्ज नहीं हुई।";
    list.forEach(function (e) {
      var c = card(v, "[" + e.type + "] " + e.src + (e.line ? ":" + e.line : "") + " · " + e.count + " बार · " + e.status + (e.reopened ? " (दोबारा आई)" : "") + "\n" + e.msg + "\n" + fmt(e.last), e.status === "open" ? "#f59e0b" : "#3b3450");
      if (e.status !== "open") c.style.opacity = ".6";
      [["✔ ठीक हुई", "fixed", BTN], ["🙈 नज़रअंदाज़", "ignored", GRAY], ["🗑 हटाओ", "delete", GRAY]].forEach(function (a) {
        var b = el("button", a[2], a[0]); b.type = "button";
        b.onclick = function () { b.disabled = true; call("errStatus", { id: e.id, status: a[1] }).then(function () { tErrors(v); }, function (x) { b.textContent = x.message; }); };
        c.appendChild(b);
      });
    });
  }
  async function tRepair(v) {
    v.textContent = "";
    card(v, "Safe Repair सिर्फ़ टूटा cache और ख़राब डेटा हटाता है। Login, keys और आपकी कहानियाँ नहीं छूतीं।");
    var a = el("button", BTN, "🧹 इस फ़ोन का cache साफ़ करो"); a.type = "button";
    a.onclick = function () { VXGuard.repair(false).then(function (d) { card(v, "✅ हो गया। हटाया: " + (d.length || "कुछ नहीं था")); }); };
    var b = el("button", BTN, "🗄 सर्वर की सफ़ाई"); b.type = "button";
    b.onclick = function () { call("maintenance").then(function (r) { card(v, "✅ " + JSON.stringify(r.cleaned)); }, function (e) { card(v, "❌ " + e.message); }); };
    v.append(a, b);
  }
  async function tDeploy(v) {
    var list = (await call("deployments")).list; v.textContent = "";
    card(v, "Rollback = साइट को पिछले अच्छे वर्ज़न पर लौटाना (rebuild नहीं होता)।");
    list.forEach(function (d, i) {
      var c = card(v, (i === 0 ? "● अभी चालू · " : "") + fmt(d.created) + " · " + d.state + "\n" + (d.msg || "-") + "\nGitHub: " + (d.author || "?") + " · " + d.sha + (d.unknown ? "\n⚠️ अनजान यूज़र" : ""), d.unknown ? "#ef4444" : i === 0 ? "#22c55e" : "");
      if (i > 0 && d.state === "READY") {
        var b = el("button", RED, "⏪ इस पर लौटो"); b.type = "button";
        b.onclick = function () {
          if (!confirm("साइट को इस वर्ज़न पर लौटाएँ?")) return;
          b.disabled = true; call("rollback", { id: d.id }).then(function () { b.textContent = "✅ हो गया"; }, function (e) { b.disabled = false; b.textContent = e.message; });
        };
        c.appendChild(b);
      }
    });
  }

  /* ---------- Security Center ---------- */
  async function sOverview(v) {
    var o = await call("overview"); v.textContent = "";
    card(v, o.lockdown ? "🔒 LOCKDOWN चालू है: यूज़र के लिए AI और पेमेंट बंद हैं" : "🟢 साइट सामान्य चल रही है", o.lockdown ? "#ef4444" : "#22c55e");
    var lk = el("button", o.lockdown ? BTN : RED, o.lockdown ? "🔓 Lockdown बंद करो" : "🚨 Lockdown चालू करो"); lk.type = "button";
    lk.onclick = function () {
      if (!confirm(o.lockdown ? "Lockdown बंद करें?" : "सब यूज़र के लिए AI और पेमेंट बंद कर दें? (सिर्फ़ आप चला पाओगे)")) return;
      call("lockdown", { on: !o.lockdown }).then(function () { sOverview(v); }, function (e) { lk.textContent = e.message; });
    };
    v.appendChild(lk);
    card(v, "Integrity baseline: " + (o.baseline ? fmt(o.baseline.at) + " · " + o.baseline.count + " फ़ाइलें" : "अभी सेट नहीं ⚠️"));
    card(v, "रोज़ की जाँच (CRON_SECRET): " + (o.cron ? "✅" : "❌ सेट नहीं") + "\nRollback (VERCEL_TOKEN): " + (o.vercel ? "✅" : "⚠️ सेट नहीं"));
    card(v, o.alerts.length ? "पिछले अलर्ट:" : "कोई अलर्ट नहीं ✅", o.alerts.length ? "#f59e0b" : "");
    o.alerts.forEach(function (a) { card(v, fmt(a.at) + "\n" + a.detail, "#f59e0b"); });
  }
  async function sIntegrity(v) {
    v.textContent = "";
    card(v, "हर फ़ाइल का फ़िंगरप्रिंट सेव होता है। कोई बदलाव (आपका या किसी और का) दिखे तो पता चल जाता है। अपना नया deploy करने के बाद Baseline दोबारा सेट करो।");
    var a = el("button", BTN, "📌 Baseline सेट करो (अभी की फ़ाइलें सही हैं)"); a.type = "button";
    a.onclick = function () { if (!confirm("अभी की सारी फ़ाइलों को 'सही' मानकर सेव करें?")) return; call("integrityBaseline").then(function (r) { card(v, "✅ " + r.count + " फ़ाइलें सेव हुईं"); }, function (e) { card(v, "❌ " + e.message); }); };
    var b = el("button", BTN, "🔍 अभी जाँचो"); b.type = "button";
    b.onclick = function () {
      call("integrityCheck").then(function (r) {
        var d = r.diff, n = d.changed.length + d.added.length + d.removed.length;
        card(v, n ? "⚠️ बदलाव मिले" : "✅ कोई बदलाव नहीं (" + fmt(r.since) + " के बाद)", n ? "#ef4444" : "#22c55e");
        if (d.changed.length) card(v, "बदली: " + d.changed.join(", "), "#ef4444");
        if (d.added.length) card(v, "नई: " + d.added.join(", "), "#f59e0b");
        if (d.removed.length) card(v, "हटी: " + d.removed.join(", "), "#f59e0b");
        if (d.errors.length) card(v, "पढ़ नहीं पाया: " + d.errors.join(", "));
      }, function (e) { card(v, "❌ " + e.message); });
    };
    v.append(a, b);
  }
  async function sBlock(v) {
    var o = await call("overview"); v.textContent = "";
    var i = el("input", "width:100%;box-sizing:border-box;padding:10px;margin:6px 0;border-radius:10px;border:1px solid #3b3450;background:#1d1928;color:#fff"); i.placeholder = "यूज़र का Gmail"; i.type = "email";
    var b = el("button", RED, "🚫 Block"); b.type = "button";
    b.onclick = function () { call("block", { email: i.value }).then(function () { sBlock(v); }, function (e) { b.textContent = e.message; }); };
    v.append(i, b);
    card(v, o.blocked.length ? "ब्लॉक किए हुए:" : "कोई ब्लॉक नहीं");
    o.blocked.forEach(function (x) {
      var c = card(v, x.email || x.uid), u = el("button", BTN, "✅ Unblock"); u.type = "button";
      u.onclick = function () { call("unblock", { email: x.email }).then(function () { sBlock(v); }, function (e) { u.textContent = e.message; }); };
      if (x.email) c.appendChild(u);
    });
  }
  async function sAudit(v) {
    var l = (await call("audit")).list; v.textContent = l.length ? "" : "अभी कुछ दर्ज नहीं।";
    l.forEach(function (a) { card(v, fmt(a.at) + " · " + a.who + "\n" + a.action + ": " + a.detail, a.level === "alert" ? "#ef4444" : ""); });
  }
  async function sTamper(v) {
    var l = (await call("errors")).list.filter(function (e) { return e.type === "csp" || e.type === "tamper"; });
    v.textContent = l.length ? "" : "✅ कोई संदिग्ध चीज़ नहीं मिली।";
    l.forEach(function (e) { card(v, "[" + e.type + "] " + e.src + " · " + e.count + " बार\n" + e.msg + "\n" + fmt(e.last), e.type === "tamper" ? "#ef4444" : "#f59e0b"); });
  }

  window.addEventListener("load", function () {
    var old = window.openPanel;
    if (!old || !window.VXPay) return;
    window.openPanel = function (k) {
      old.apply(this, arguments);
      if (k !== "service" && k !== "security") return;
      VXPay.user().then(function (u) {
        if (!u || String(u.email || "").toLowerCase() !== OWNER) return;
        var host = document.getElementById("panelBody"); if (!host) return;
        var box = el("div", "margin-top:12px"); host.appendChild(box);
        build(box, k === "service"
          ? [["🩺 Health", tHealth], ["🐞 Errors", tErrors], ["🧹 Repair", tRepair], ["🚀 Deploy", tDeploy]]
          : [["🛡 Overview", sOverview], ["🔍 Integrity", sIntegrity], ["🚫 Block", sBlock], ["📜 Audit", sAudit], ["⚠️ Tamper", sTamper]]);
      });
    };
  });
})();
