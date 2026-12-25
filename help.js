/* Velorix Help + Tickets + Messages. टेक्स्ट का अनुवाद lang.js करता है। */
(function () {
  var OWNER = "seemadvi1213@gmail.com";
  var CFG = { apiKey: "AIzaSyBwFnbJoKUIDSmyl96EewCGMXg2oVnXot4", authDomain: "best-47108.firebaseapp.com", projectId: "best-47108", appId: "1:995954423710:web:9b3458af61b99e6fb6088f" };
  var SDK = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  var TOPICS = [["login", "लॉगिन में दिक्कत"], ["video", "वीडियो नहीं बन रही"], ["voice", "आवाज़ / भाषा"], ["payment", "पेमेंट"], ["other", "कुछ और"]];
  /* हर संदेश 12 भाषाओं में। जिसने जो भाषा चुनी, उसी में दिखता है। {name} की जगह नाम आता है। */
  var MSG = {
    "hi": {
      "sent": "✅ आपका मैसेज पहुँच गया। हम जल्द देखेंगे।",
      "fail": "❌ मैसेज नहीं गया। बाद में फिर कोशिश करें।",
      "paySuccess": "✅ पेमेंट सफल हो गया। धन्यवाद!",
      "payFail": "❌ माफ़ कीजिए, पेमेंट सफल नहीं हुआ। बाद में कोशिश करें।",
      "paySoon": "⏳ पेमेंट अभी उपलब्ध नहीं है। कृपया बाद में कोशिश करें।",
      "comeback": "👋 आप कुछ दिन से नहीं आए थे। हम आपका इंतज़ार कर रहे थे!",
      "offline": "📡 इंटरनेट बंद है। कनेक्शन जाँचें।",
      "online": "✅ इंटरनेट वापस आ गया।",
      "welcome": "👋 स्वागत है, {name}! अपनी कहानी लिखो और वीडियो बनाओ।",
      "bye": "✅ आप लॉग आउट हो गए। फिर मिलेंगे!"
    },
    "en": {
      "sent": "✅ Your message has been sent. We will look at it soon.",
      "fail": "❌ Message not sent. Please try again later.",
      "paySuccess": "✅ Payment successful. Thank you!",
      "payFail": "❌ Sorry, the payment did not go through. Please try later.",
      "paySoon": "⏳ Payment is not available yet. Please try later.",
      "comeback": "👋 You haven't visited for a few days. We were waiting for you!",
      "offline": "📡 You are offline. Please check your connection.",
      "online": "✅ You are back online.",
      "welcome": "👋 Welcome, {name}! Write your story and make a video.",
      "bye": "✅ You are logged out. See you again!"
    },
    "pa": {
      "sent": "✅ ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਪਹੁੰਚ ਗਿਆ। ਅਸੀਂ ਜਲਦੀ ਦੇਖਾਂਗੇ।",
      "fail": "❌ ਸੁਨੇਹਾ ਨਹੀਂ ਗਿਆ। ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      "paySuccess": "✅ ਭੁਗਤਾਨ ਸਫਲ ਹੋ ਗਿਆ। ਧੰਨਵਾਦ!",
      "payFail": "❌ ਮਾਫ਼ ਕਰਨਾ, ਭੁਗਤਾਨ ਸਫਲ ਨਹੀਂ ਹੋਇਆ। ਬਾਅਦ ਵਿੱਚ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      "paySoon": "⏳ ਭੁਗਤਾਨ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
      "comeback": "👋 ਤੁਸੀਂ ਕੁਝ ਦਿਨਾਂ ਤੋਂ ਨਹੀਂ ਆਏ। ਅਸੀਂ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰ ਰਹੇ ਸੀ!",
      "offline": "📡 ਇੰਟਰਨੈੱਟ ਬੰਦ ਹੈ। ਕਨੈਕਸ਼ਨ ਜਾਂਚੋ।",
      "online": "✅ ਇੰਟਰਨੈੱਟ ਵਾਪਸ ਆ ਗਿਆ।",
      "welcome": "👋 ਸੁਆਗਤ ਹੈ, {name}! ਆਪਣੀ ਕਹਾਣੀ ਲਿਖੋ ਅਤੇ ਵੀਡੀਓ ਬਣਾਓ।",
      "bye": "✅ ਤੁਸੀਂ ਲੌਗ ਆਊਟ ਹੋ ਗਏ। ਫਿਰ ਮਿਲਾਂਗੇ!"
    },
    "gu": {
      "sent": "✅ તમારો સંદેશ પહોંચી ગયો. અમે જલ્દી જોઈશું.",
      "fail": "❌ સંદેશ ગયો નહીં. પછી ફરી પ્રયાસ કરો.",
      "paySuccess": "✅ ચુકવણી સફળ થઈ. આભાર!",
      "payFail": "❌ માફ કરશો, ચુકવણી સફળ થઈ નથી. પછી પ્રયાસ કરો.",
      "paySoon": "⏳ ચુકવણી હજી ઉપલબ્ધ નથી. કૃપા કરીને પછી પ્રયાસ કરો.",
      "comeback": "👋 તમે થોડા દિવસથી આવ્યા નથી. અમે તમારી રાહ જોતા હતા!",
      "offline": "📡 ઇન્ટરનેટ બંધ છે. કનેક્શન તપાસો.",
      "online": "✅ ઇન્ટરનેટ પાછું આવી ગયું.",
      "welcome": "👋 સ્વાગત છે, {name}! તમારી વાર્તા લખો અને વિડિયો બનાવો.",
      "bye": "✅ તમે લૉગ આઉટ થઈ ગયા. ફરી મળીશું!"
    },
    "bn": {
      "sent": "✅ আপনার বার্তা পৌঁছে গেছে। আমরা শীঘ্রই দেখব।",
      "fail": "❌ বার্তা যায়নি। পরে আবার চেষ্টা করুন।",
      "paySuccess": "✅ পেমেন্ট সফল হয়েছে। ধন্যবাদ!",
      "payFail": "❌ দুঃখিত, পেমেন্ট সফল হয়নি। পরে চেষ্টা করুন।",
      "paySoon": "⏳ পেমেন্ট এখনও উপলব্ধ নয়। অনুগ্রহ করে পরে চেষ্টা করুন।",
      "comeback": "👋 আপনি কয়েকদিন আসেননি। আমরা আপনার অপেক্ষায় ছিলাম!",
      "offline": "📡 ইন্টারনেট বন্ধ আছে। সংযোগ পরীক্ষা করুন।",
      "online": "✅ ইন্টারনেট ফিরে এসেছে।",
      "welcome": "👋 স্বাগতম, {name}! আপনার গল্প লিখুন এবং ভিডিও বানান।",
      "bye": "✅ আপনি লগ আউট হয়েছেন। আবার দেখা হবে!"
    },
    "mr": {
      "sent": "✅ तुमचा संदेश पोहोचला. आम्ही लवकरच पाहू.",
      "fail": "❌ संदेश गेला नाही. नंतर पुन्हा प्रयत्न करा.",
      "paySuccess": "✅ पेमेंट यशस्वी झाले. धन्यवाद!",
      "payFail": "❌ क्षमस्व, पेमेंट यशस्वी झाले नाही. नंतर प्रयत्न करा.",
      "paySoon": "⏳ पेमेंट अजून उपलब्ध नाही. कृपया नंतर प्रयत्न करा.",
      "comeback": "👋 तुम्ही काही दिवसांपासून आला नाहीत. आम्ही तुमची वाट पाहत होतो!",
      "offline": "📡 इंटरनेट बंद आहे. कनेक्शन तपासा.",
      "online": "✅ इंटरनेट परत आले.",
      "welcome": "👋 स्वागत आहे, {name}! तुमची गोष्ट लिहा आणि व्हिडिओ बनवा.",
      "bye": "✅ तुम्ही लॉग आउट झालात. पुन्हा भेटू!"
    },
    "ta": {
      "sent": "✅ உங்கள் செய்தி சென்றடைந்தது. விரைவில் பார்ப்போம்.",
      "fail": "❌ செய்தி செல்லவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.",
      "paySuccess": "✅ பணம் செலுத்துதல் வெற்றி. நன்றி!",
      "payFail": "❌ மன்னிக்கவும், பணம் செலுத்துதல் வெற்றிபெறவில்லை. பிறகு முயற்சிக்கவும்.",
      "paySoon": "⏳ பணம் செலுத்தும் வசதி இன்னும் இல்லை. பிறகு முயற்சிக்கவும்.",
      "comeback": "👋 நீங்கள் சில நாட்களாக வரவில்லை. நாங்கள் உங்களுக்காகக் காத்திருந்தோம்!",
      "offline": "📡 இணையம் இல்லை. இணைப்பைச் சரிபார்க்கவும்.",
      "online": "✅ இணையம் மீண்டும் வந்தது.",
      "welcome": "👋 வரவேற்கிறோம், {name}! உங்கள் கதையை எழுதி வீடியோ உருவாக்குங்கள்.",
      "bye": "✅ நீங்கள் வெளியேறிவிட்டீர்கள். மீண்டும் சந்திப்போம்!"
    },
    "te": {
      "sent": "✅ మీ సందేశం చేరింది. మేము త్వరలో చూస్తాము.",
      "fail": "❌ సందేశం వెళ్లలేదు. తర్వాత మళ్లీ ప్రయత్నించండి.",
      "paySuccess": "✅ చెల్లింపు విజయవంతమైంది. ధన్యవాదాలు!",
      "payFail": "❌ క్షమించండి, చెల్లింపు విజయవంతం కాలేదు. తర్వాత ప్రయత్నించండి.",
      "paySoon": "⏳ చెల్లింపు ఇంకా అందుబాటులో లేదు. దయచేసి తర్వాత ప్రయత్నించండి.",
      "comeback": "👋 మీరు కొన్ని రోజులుగా రాలేదు. మేము మీ కోసం ఎదురుచూస్తున్నాం!",
      "offline": "📡 ఇంటర్నెట్ లేదు. కనెక్షన్ తనిఖీ చేయండి.",
      "online": "✅ ఇంటర్నెట్ తిరిగి వచ్చింది.",
      "welcome": "👋 స్వాగతం, {name}! మీ కథ రాసి వీడియో తయారు చేయండి.",
      "bye": "✅ మీరు లాగ్ అవుట్ అయ్యారు. మళ్లీ కలుద్దాం!"
    },
    "kn": {
      "sent": "✅ ನಿಮ್ಮ ಸಂದೇಶ ತಲುಪಿದೆ. ನಾವು ಶೀಘ್ರದಲ್ಲೇ ನೋಡುತ್ತೇವೆ.",
      "fail": "❌ ಸಂದೇಶ ಹೋಗಲಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      "paySuccess": "✅ ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿದೆ. ಧನ್ಯವಾದಗಳು!",
      "payFail": "❌ ಕ್ಷಮಿಸಿ, ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಲಿಲ್ಲ. ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
      "paySoon": "⏳ ಪಾವತಿ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
      "comeback": "👋 ನೀವು ಕೆಲವು ದಿನಗಳಿಂದ ಬಂದಿಲ್ಲ. ನಾವು ನಿಮಗಾಗಿ ಕಾಯುತ್ತಿದ್ದೆವು!",
      "offline": "📡 ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.",
      "online": "✅ ಇಂಟರ್ನೆಟ್ ಮರಳಿ ಬಂದಿದೆ.",
      "welcome": "👋 ಸ್ವಾಗತ, {name}! ನಿಮ್ಮ ಕಥೆ ಬರೆದು ವೀಡಿಯೊ ಮಾಡಿ.",
      "bye": "✅ ನೀವು ಲಾಗ್ ಔಟ್ ಆಗಿದ್ದೀರಿ. ಮತ್ತೆ ಸಿಗೋಣ!"
    },
    "ml": {
      "sent": "✅ നിങ്ങളുടെ സന്ദേശം എത്തി. ഞങ്ങൾ ഉടൻ നോക്കും.",
      "fail": "❌ സന്ദേശം പോയില്ല. പിന്നീട് വീണ്ടും ശ്രമിക്കുക.",
      "paySuccess": "✅ പേയ്മെന്റ് വിജയിച്ചു. നന്ദി!",
      "payFail": "❌ ക്ഷമിക്കണം, പേയ്മെന്റ് വിജയിച്ചില്ല. പിന്നീട് ശ്രമിക്കുക.",
      "paySoon": "⏳ പേയ്മെന്റ് ഇതുവരെ ലഭ്യമല്ല. ദയവായി പിന്നീട് ശ്രമിക്കുക.",
      "comeback": "👋 നിങ്ങൾ കുറച്ചു ദിവസമായി വന്നില്ല. ഞങ്ങൾ നിങ്ങളെ കാത്തിരിക്കുകയായിരുന്നു!",
      "offline": "📡 ഇന്റർനെറ്റ് ഇല്ല. കണക്ഷൻ പരിശോധിക്കുക.",
      "online": "✅ ഇന്റർനെറ്റ് തിരിച്ചെത്തി.",
      "welcome": "👋 സ്വാഗതം, {name}! നിങ്ങളുടെ കഥ എഴുതി വീഡിയോ ഉണ്ടാക്കൂ.",
      "bye": "✅ നിങ്ങൾ ലോഗ് ഔട്ട് ചെയ്തു. വീണ്ടും കാണാം!"
    },
    "ur": {
      "sent": "✅ آپ کا پیغام پہنچ گیا۔ ہم جلد دیکھیں گے۔",
      "fail": "❌ پیغام نہیں گیا۔ بعد میں دوبارہ کوشش کریں۔",
      "paySuccess": "✅ ادائیگی کامیاب ہو گئی۔ شکریہ!",
      "payFail": "❌ معذرت، ادائیگی کامیاب نہیں ہوئی۔ بعد میں کوشش کریں۔",
      "paySoon": "⏳ ادائیگی ابھی دستیاب نہیں ہے۔ براہِ کرم بعد میں کوشش کریں۔",
      "comeback": "👋 آپ کچھ دنوں سے نہیں آئے۔ ہم آپ کا انتظار کر رہے تھے!",
      "offline": "📡 انٹرنیٹ بند ہے۔ کنکشن چیک کریں۔",
      "online": "✅ انٹرنیٹ واپس آ گیا۔",
      "welcome": "👋 خوش آمدید، {name}! اپنی کہانی لکھیں اور ویڈیو بنائیں۔",
      "bye": "✅ آپ لاگ آؤٹ ہو گئے۔ پھر ملیں گے!"
    },
    "or": {
      "sent": "✅ ଆପଣଙ୍କ ବାର୍ତ୍ତା ପହଞ୍ଚିଗଲା। ଆମେ ଶୀଘ୍ର ଦେଖିବୁ।",
      "fail": "❌ ବାର୍ତ୍ତା ଯାଇନି। ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
      "paySuccess": "✅ ପେମେଣ୍ଟ ସଫଳ ହେଲା। ଧନ୍ୟବାଦ!",
      "payFail": "❌ କ୍ଷମା କରନ୍ତୁ, ପେମେଣ୍ଟ ସଫଳ ହେଲାନି। ପରେ ଚେଷ୍ଟା କରନ୍ତୁ।",
      "paySoon": "⏳ ପେମେଣ୍ଟ ଏପର୍ଯ୍ୟନ୍ତ ଉପଲବ୍ଧ ନୁହେଁ। ଦୟାକରି ପରେ ଚେଷ୍ଟା କରନ୍ତୁ।",
      "comeback": "👋 ଆପଣ କିଛି ଦିନ ହେଲା ଆସିନାହାନ୍ତି। ଆମେ ଆପଣଙ୍କ ପାଇଁ ଅପେକ୍ଷା କରୁଥିଲୁ!",
      "offline": "📡 ଇଣ୍ଟରନେଟ୍ ବନ୍ଦ ଅଛି। ସଂଯୋଗ ଯାଞ୍ଚ କରନ୍ତୁ।",
      "online": "✅ ଇଣ୍ଟରନେଟ୍ ଫେରି ଆସିଲା।",
      "welcome": "👋 ସ୍ୱାଗତ, {name}! ଆପଣଙ୍କ କାହାଣୀ ଲେଖନ୍ତୁ ଏବଂ ଭିଡିଓ ବନାନ୍ତୁ।",
      "bye": "✅ ଆପଣ ଲଗ୍ ଆଉଟ୍ ହୋଇଗଲେ। ପୁଣି ଭେଟିବା!"
    }
  };
  function lang() {
    try { return (localStorage.getItem("velorix_lang") || localStorage.getItem("VX_LANG") || "hi").toLowerCase(); }
    catch (e) { return "hi"; }
  }
  function own(key) { var L = lang(); return !!(MSG[L] && MSG[L][key]); }
  function t(key, vars) {
    var L = lang(), m = (MSG[L] && MSG[L][key]) || (MSG.en && MSG.en[key]);   /* अपनी भाषा न हो तो English, फिर lang.js उसे अनुवाद कर देता है */
    if (!m) return key;
    return m.replace(/\{(\w+)\}/g, function (x, k) { return vars && vars[k] != null ? vars[k] : ""; });
  }

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  var BTN = "border:0;border-radius:20px;padding:10px 16px;margin:4px;color:#fff;background:#2a2438;font-size:14px";
  var MAIN = BTN + ";background:linear-gradient(135deg,#a855f7,#7c3aed);font-weight:700";

  function toastCss() {
    if (document.getElementById("vxToastCss")) return;
    var st = document.createElement("style"); st.id = "vxToastCss";
    st.textContent = "#vxToasts{position:fixed;left:0;right:0;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:100001;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 14px;pointer-events:none}" +
      ".vxt{pointer-events:auto;max-width:440px;width:100%;box-sizing:border-box;background:rgba(29,25,40,.96);color:#fff;border:1px solid rgba(168,85,247,.5);border-left:4px solid #a855f7;border-radius:16px;padding:13px 16px;font:600 14px/1.5 system-ui,sans-serif;box-shadow:0 12px 34px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);animation:vxIn .28s ease-out}" +
      ".vxt.rtl{border-left:1px solid rgba(168,85,247,.5);border-right:4px solid #a855f7}" +
      ".vxt.out{opacity:0;transform:translateY(8px);transition:opacity .25s,transform .25s}" +
      "@keyframes vxIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
      "@media (prefers-reduced-motion:reduce){.vxt{animation:none}}";
    document.head.appendChild(st);
  }
  function toast(key, vars) {
    toastCss();
    var box = document.getElementById("vxToasts");
    if (!box) { box = el("div"); box.id = "vxToasts"; document.body.appendChild(box); }
    var d = el("div", "", t(key, vars)), rtl = lang() === "ur";
    d.className = "vxt" + (rtl ? " rtl" : "");
    if (rtl) d.dir = "rtl";
    if (own(key)) d.setAttribute("data-noi18n", "");   /* अपना अनुवाद है, lang.js दोबारा न छुए */
    function close() { d.classList.add("out"); setTimeout(function () { d.remove(); }, 260); }
    d.onclick = close;
    while (box.children.length >= 3) box.firstChild.remove();
    box.appendChild(d);
    setTimeout(close, 4500);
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

  window.VXHelp = { open: open, inbox: inbox, notify: toast, t: t };

  /* पुराने बटन जोड़ना (capture: पुराना handler नहीं चलेगा) */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#repBtn,#help");
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); open(b.id === "repBtn" ? "login" : "other");
  }, true);
  var wasOffline = false;
  window.addEventListener("offline", function () { wasOffline = true; toast("offline"); });
  window.addEventListener("online", function () { if (wasOffline) { wasOffline = false; toast("online"); } });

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
