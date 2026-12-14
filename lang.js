/* Velorix language API: चुनी हुई भाषा में पेज का टेक्स्ट दिखाता है। लेआउट/CSS नहीं बदलता। */
(function () {
  var SKIP = "script,style,textarea,[contenteditable],[data-noi18n],#storyView,#storyScroll,.lang-chip,.litem";
  var recs = new WeakMap(), busy = false, again = false, timer, failedAt = 0;

  function lang() {
    try { return (localStorage.getItem("velorix_lang") || localStorage.getItem("VX_LANG") || "hi").toLowerCase(); }
    catch (e) { return "hi"; }
  }
  function load(l) { try { return JSON.parse(localStorage.getItem("VX_TR_" + l) || "{}"); } catch (e) { return {}; } }
  function save(l, c) { try { localStorage.setItem("VX_TR_" + l, JSON.stringify(c)); } catch (e) {} }

  /* किस स्ट्रिंग को अनुवाद चाहिए: हिंदी वाली "hi", अंग्रेज़ी वाली "en", बाकी null */
  function source(text, to) {
    if (to === "hi" || /Velorix/i.test(text)) return null;
    if (/[\u0900-\u097F]/.test(text)) return "hi";
    if (to !== "en" && /[A-Za-z]{2}/.test(text)) return "en";
    return null;
  }

  function targets() {
    var list = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var p = n.parentElement;
      if (!p || !n.nodeValue.trim() || p.closest(SKIP)) continue;
      if (getComputedStyle(p).whiteSpace === "pre-wrap") continue; /* कहानी वाला टेक्स्ट */
      list.push({ el: n, key: "nodeValue" });
    }
    document.querySelectorAll("[placeholder]").forEach(function (e) { list.push({ el: e, key: "placeholder" }); });
    return list;
  }

  async function ask(texts, sl, tl) {
    var url = "https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=" + sl +
      "&tl=" + (tl === "zh" ? "zh-CN" : tl) + "&q=" + encodeURIComponent(texts.join("\n"));
    var r = await fetch(url);
    if (!r.ok) throw new Error("translate " + r.status);
    var j = await r.json();
    return j[0].map(function (x) { return x[0]; }).join("").split("\n");
  }

  async function fill(list, sl, to, cache) {
    while (list.length) {
      var part = [], size = 0;
      while (list.length && (!part.length || size + encodeURIComponent(list[0]).length < 3500)) {
        size += encodeURIComponent(list[0]).length;
        part.push(list.shift());
      }
      var out = await ask(part, sl, to);
      for (var i = 0; i < part.length; i++) {
        var t = out.length === part.length ? out[i] : (await ask([part[i]], sl, to)).join(" ");
        cache[part[i]] = t.trim();
      }
    }
  }

  async function run() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      var to = lang(), cache = load(to), need = { hi: [], en: [] }, items = targets();
      items.forEach(function (it) {
        var all = recs.get(it.el) || {}, now = it.el[it.key], rec = all[it.key];
        if (!rec || rec.out !== now) rec = all[it.key] = { src: now, out: now };
        recs.set(it.el, all);
        it.rec = rec;
        it.core = rec.src.replace(/\s+/g, " ").trim();
        it.sl = source(it.core, to);
        if (it.sl && !cache[it.core] && need[it.sl].indexOf(it.core) < 0) need[it.sl].push(it.core);
      });
      if ((need.hi.length || need.en.length) && Date.now() - failedAt > 30000) {
        try {
          await fill(need.hi, "hi", to, cache);
          await fill(need.en, "en", to, cache);
        } catch (e) { failedAt = Date.now(); console.warn("lang.js:", e.message); }
        save(to, cache);
      }
      if (to !== lang()) { again = true; }
      else items.forEach(function (it) {
        if (it.el[it.key] !== it.rec.out) { again = true; return; }
        var tr = it.sl && cache[it.core], src = it.rec.src;
        var want = tr ? src.match(/^\s*/)[0] + tr + src.match(/\s*$/)[0] : src;
        if (want !== it.rec.out) { it.rec.out = want; it.el[it.key] = want; }
      });
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }

  function schedule() { clearTimeout(timer); timer = setTimeout(run, 150); }

  function start() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("click", schedule);
    window.addEventListener("pageshow", schedule);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* ---------- आवाज़ की भाषा (voice.html) ---------- */
(function () {
  var V = {
    hi: ["Hindi", "नमस्ते, आपकी कहानी इसी आवाज़ में सुनाई जाएगी।"],
    en: ["English", "Hello, your story will be told in this voice."],
    pa: ["Punjabi", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਤੁਹਾਡੀ ਕਹਾਣੀ ਇਸੇ ਆਵਾਜ਼ ਵਿੱਚ ਸੁਣਾਈ ਜਾਵੇਗੀ।"],
    gu: ["Gujarati", "નમસ્તે, તમારી વાર્તા આ જ અવાજમાં સંભળાવવામાં આવશે."],
    bn: ["Bengali", "নমস্কার, আপনার গল্প এই কণ্ঠেই শোনানো হবে।"],
    mr: ["Marathi", "नमस्कार, तुमची गोष्ट याच आवाजात सांगितली जाईल."],
    ta: ["Tamil", "வணக்கம், உங்கள் கதை இந்தக் குரலில் சொல்லப்படும்."],
    te: ["Telugu", "నమస్కారం, మీ కథ ఈ స్వరంలోనే చెప్పబడుతుంది."],
    kn: ["Kannada", "ನಮಸ್ಕಾರ, ನಿಮ್ಮ ಕಥೆಯನ್ನು ಇದೇ ಧ್ವನಿಯಲ್ಲಿ ಹೇಳಲಾಗುತ್ತದೆ."],
    ml: ["Malayalam", "നമസ്കാരം, നിങ്ങളുടെ കഥ ഈ ശബ്ദത്തിൽ പറയും."],
    ur: ["Urdu", "السلام علیکم، آپ کی کہانی اسی آواز میں سنائی جائے گی۔"],
    or: ["Odia", "ନମସ୍କାର, ଆପଣଙ୍କ କାହାଣୀ ଏହି ସ୍ୱରରେ ଶୁଣାଯିବ।"]
  };
  function cur() {
    var l = "hi";
    try { l = (localStorage.getItem("velorix_lang") || localStorage.getItem("VX_LANG") || "hi").toLowerCase(); } catch (e) {}
    return V[l] || V.hi;
  }
  window.vxVoiceStyle = function (style) {
    var n = cur()[0];
    return "Speak in " + n + " with natural native pronunciation. " + String(style || "").replace(/Indian Hindi|Hindi/g, n);
  };
  window.vxVoiceSample = function () { return cur()[1]; };
})();
