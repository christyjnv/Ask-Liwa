/* <SHARED> =====================================================================
   Ask Liwa shared logic: search, Arabic/English normalisation, phone numbers,
   map links and the no-AI fallback replies.
   The SAME code runs in the website (index.html) and the backend (Code.gs).
   Edit src/shared.js, then run `node tools/build.js` to copy it into both.
   ============================================================================ */
var AL_VERSION = "1.0.0";

/* Town centres used for rough distances (source: Wikipedia coordinates). */
var AL_AREAS = [
  ["tal moreeb", 22.979667, 53.786222],
  ["moreeb", 22.979667, 53.786222],
  ["mezairaa", 23.13231, 53.79662],
  ["madinat zayed", 23.65222, 53.65361],
  ["zayed city", 23.65222, 53.65361]
];

var AL_STOP_LIST = ("where what which who whats find finding some the and for near nearby around close closest nearest " +
  "can could get buy want need looking look place places good best nice any there here with from you your how does " +
  "have has are is was were be open now please pls plz me my our we i a an of to in on at it its this that these those " +
  "do go going recommend suggest tell show give know anything something somewhere also too very really let lets will " +
  "would should shop about thing things one ones much many more most some just still get got am im wanna gonna " +
  "وين اين ابغى ابي نبي نبغى ابغي في من عن على الى مع هل شو ايش وش اللي الي هذا هذي هذه ممكن لو عندكم عندك فيه " +
  "قريب قريبه حول اقرب لي لنا انا احنا يا و او ثم كيف متى كم مكان اماكن محل احسن افضل زين حلو ابا ودي بغيت اريد " +
  "اشتري نشتري يبيع يبيعون بيع شراء الحين " +
  "cheap cheapest expensive big small quick fast late early real famous popular top great delicious tasty clean " +
  "available affordable today tonight tomorrow morning evening afternoon make making bring take use using " +
  "help find phone number numbers contact call price prices cost location address directions hours timing timings ok okay " +
  "رخيص غالي كبير صغير سريع زين لذيذ جديد اليوم الليله باجر بكره الصبح العصر المسا " +
  "رقم تلفون هاتف عنوان موقع سعر اسعار دوام مساعده ساعدني").split(" ");
var AL_TYPE_WORDS = {
  "stay": "hotel resort فندق منتجع اقامه سكن مبيت",
  "food": "food restaurant cafe eat اكل مطعم مقهى كافيه وجبه",
  "dates": "dates farm تمر تمور رطب مزرعه",
  "groceries": "grocery supermarket بقاله سوبرماركت",
  "fuel": "fuel petrol station وقود بنزين محطه",
  "health": "hospital doctor emergency مستشفى طبيب طوارئ",
  "heritage": "fort heritage حصن حصون تراث معالم",
  "festival": "festival event مهرجان فعاليات",
  "experiences": "tour experience جوله تجربه",
  "camping": "camping تخييم مخيم",
  "crafts": "crafts gifts حرف هدايا"
};
var AL_LOC_EN = { "مزيرعه": "mezairaa", "المزيرعه": "mezairaa", "مرعب": "moreeb", "زايد": "zayed", "حميم": "hameem", "ليوا": "liwa" };
var AL_LOC_LIST = ("liwa dhafra aldhafra moreeb tal mezairaa mezaira muzayri mzeerah madinat zayed hameem hamim arada " +
  "ghayathi ruwais abu dhabi uae emirates oasis city " +
  "ليوا الظفره ظفره مرعب تل المزيرعه مزيرعه مدينه زايد حميم غياثي الرويس رويس ابوظبي الامارات واحه").split(" ");
var AL_SYNONYMS = {
  hungry: "food", eat: "food", eating: "food", starving: "food", restaurant: "food", restaurants: "food",
  petrol: "fuel", gasoline: "fuel", diesel: "fuel", benzine: "fuel", benzene: "fuel",
  doctor: "hospital", clinic: "hospital", sick: "hospital", injured: "hospital",
  sleep: "hotel", stay: "hotel", motel: "hotel", camp: "camping", campsite: "camping",
  "جوعان": "اكل", "جوعانين": "اكل", "ناكل": "اكل", "ناكله": "اكل", "مطاعم": "مطعم",
  "بترول": "وقود", "دكتور": "مستشفى", "ننام": "فندق", "نبات": "مبيت"
};
var AL_BLOCKED = ("sex porn nude drugs drug weed hashish cocaine alcohol beer wine liquor vodka whisky gun guns weapon " +
  "weapons kill fuck shit bitch escort casino gamble gambling " +
  "سكس اباحي مخدرات حشيش خمر خمور بيره سلاح اسلحه قتل كحول قمار").split(" ");

var AL_INTENT_WORDS = {
  emergency: ["emergency", "ambulance", "accident", "injured", "injury", "bleeding", "unconscious", "heart attack",
    "on fire", "caught fire", "fire brigade", "civil defence", "police", "sos", "lost", "stuck", "danger", "crash",
    "drowning", "snake bite", "scorpion",
    "طوارئ", "اسعاف", "حادث", "مصاب", "اصابه", "نزيف", "حريق", "شرطه", "ضايع", "ضايعين", "عالق", "عالقين",
    "غرزنا", "غارز", "خطر", "نجده"],
  greeting: ["hi", "hello", "hey", "hiya", "salam", "salaam", "marhaba", "assalamualaikum", "good morning",
    "good evening", "مرحبا", "هلا", "السلام عليكم", "السلام", "اهلا", "صباح الخير", "مساء الخير", "هاي"],
  thanks: ["thanks", "thank you", "thx", "shukran", "cheers", "شكرا", "مشكور", "تسلم", "يعطيك العافيه",
    "ok", "okay", "cool", "great", "perfect", "awesome", "تمام", "اوكي", "طيب", "ممتاز", "حلو"],
  events: ["event", "events", "whats on", "what is on", "schedule", "program", "programme", "show", "shows",
    "race", "races", "happening", "activities", "fireworks", "concert",
    "فعاليات", "فعاليه", "برنامج", "جدول", "عروض", "عرض", "سباق", "سباقات", "نشاطات", "حفل"],
  when: ["today", "tonight", "tomorrow", "this week", "weekend", "اليوم", "الليله", "باجر", "بكره", "الويكند"]
};

var AL_TEXT = {
  en: {
    found: "Here are local places that match. Tap Call or WhatsApp to check they're open:",
    foundPlain: "Here's what I found:",
    notFound: "I don't have a local listing for that yet. I've noted it on the Opportunity Board so local people know visitors need it. Try another word, like \"dates\", \"breakfast\" or \"fuel\".",
    emergency: "If anyone is in danger, call 999 (police) or 998 (ambulance) right now.",
    greeting: "Marhaba! 👋 Ask me about dates, food, fuel, places to stay, forts or what's on at the festival.",
    thanks: "You're welcome! Enjoy Liwa 🌴",
    events: "Coming up at the festival:",
    nearest: "Here are the closest places I know:",
    partial: "I couldn't find a local listing for \"{x}\" yet, so I've noted it on the Opportunity Board. Here's what I do have:",
    today: "Today", until: "until",
    offline: "I can't reach the server right now, so here are matches from my saved directory:",
    demo: "(Demo mode: answers come from a simple keyword search, not the AI.)",
    limit: "You're asking very fast! Give me a minute and try again 🙏",
    timeout: "That took too long. Please try again.",
    error: "Sorry, something went wrong. Please try again in a moment."
  },
  ar: {
    found: "هذي أماكن محلية تناسب طلبك. اضغط اتصال أو واتساب عشان تتأكد إنهم فاتحين:",
    foundPlain: "هذا اللي لقيته:",
    notFound: "ما عندي مكان محلي لهذا الطلب للحين. سجلته في لوحة الفرص عشان يعرف أهل المنطقة إن الزوار يحتاجونه. جرّب كلمة ثانية مثل \"تمر\" أو \"فطور\" أو \"بنزين\".",
    emergency: "إذا فيه أحد في خطر، اتصل فوراً على 999 (الشرطة) أو 998 (الإسعاف).",
    greeting: "هلا والله! 👋 اسألني عن التمور، الأكل، البنزين، الإقامة، الحصون أو فعاليات المهرجان.",
    thanks: "العفو! استمتع بليوا 🌴",
    events: "الفعاليات الجاية في المهرجان:",
    nearest: "هذي أقرب الأماكن اللي أعرفها:",
    partial: "ما لقيت مكان محلي لـ \"{x}\" للحين، وسجلته في لوحة الفرص. هذا اللي عندي:",
    today: "اليوم", until: "إلى",
    offline: "ما قدرت أوصل للخادم الحين، هذي نتائج من الدليل المحفوظ:",
    demo: "(وضع تجريبي: الإجابات من بحث بسيط بالكلمات، مو من الذكاء الاصطناعي.)",
    limit: "شوي شوي 🙏 انتظر دقيقة وجرب مرة ثانية.",
    timeout: "تأخر الرد. جرّب مرة ثانية.",
    error: "عذراً، صار خطأ. جرّب مرة ثانية بعد شوي."
  }
};

var AL_MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
};
var AL_DAYS = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
};

/* ---------- text normalisation ---------- */
function alDigits_(s) {
  return String(s == null ? "" : s)
    .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
    .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
}
function alNorm_(s) {
  s = alDigits_(s).toLowerCase();
  s = s.replace(/[ً-ٰٟـ]/g, "");          // harakat + tatweel
  s = s.replace(/[آأإٱ]/g, "ا");     // آ أ إ ٱ -> ا
  s = s.replace(/ة/g, "ه").replace(/ى/g, "ي")
       .replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  s = s.replace(/[è-ë]/g, "e").replace(/[à-å]/g, "a");
  s = s.replace(/['’‘`]/g, "");                     // mezaira'a -> mezairaa
  s = s.replace(/[،؛؟٪-٭۔]/g, " "); // Arabic punctuation
  s = s.replace(/[^a-z0-9À-ɏ؀-ۿݐ-ݿऀ-ॿ]+/g, " ");
  return s.replace(/^\s+|\s+$/g, "");
}
function alSet_(list) {
  var o = {};
  for (var i = 0; i < list.length; i++) { var k = alNorm_(list[i]); if (k) o[k] = 1; }
  return o;
}
var AL_STOP = alSet_(AL_STOP_LIST);
var AL_LOC = alSet_(AL_LOC_LIST);
var AL_BLOCK = alSet_(AL_BLOCKED);

function alIsArabic_(s) {
  var t = String(s || "");
  var ar = (t.match(/[؀-ۿ]/g) || []).length;
  var lat = (t.match(/[A-Za-z]/g) || []).length;
  return ar > 0 && ar >= lat;
}
function alLangOf_(q, uiLang) {
  if (alIsArabic_(q)) return "ar";
  if (/[A-Za-z]/.test(String(q || ""))) return "en";
  return uiLang === "ar" ? "ar" : "en";
}

/* Light stemming so "dates" finds "date" and "التمر" finds "تمر". */
function alStems_(w) {
  var out = [w];
  if (/[؀-ۿ]/.test(w)) {
    var pre = ["وال", "بال", "كال", "فال", "لل", "ال"];
    for (var i = 0; i < pre.length; i++) {
      if (w.indexOf(pre[i]) === 0 && w.length - pre[i].length >= 2) { out.push(w.slice(pre[i].length)); break; }
    }
    if ("وبلفك".indexOf(w.charAt(0)) >= 0 && w.length - 1 >= 3 && out.length === 1) out.push(w.slice(1));
  } else if (/^[a-z]+$/.test(w)) {
    if (w.length > 4 && /ies$/.test(w)) out.push(w.slice(0, -3) + "y");
    else if (w.length > 4 && /(ches|shes|xes|sses|zes)$/.test(w)) out.push(w.slice(0, -2));
    else if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) out.push(w.slice(0, -1));
  }
  return out;
}
function alShare_(a, b) {
  for (var i = 0; i < a.length; i++) for (var j = 0; j < b.length; j++) if (a[i] === b[j]) return true;
  return false;
}
/* true when the edit distance between a and b is at most 1 */
function alNear1_(a, b) {
  if (a === b) return true;
  var la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  var i = 0, j = 0, edits = 0;
  while (i < la && j < lb) {
    if (a.charAt(i) === b.charAt(j)) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
  }
  return edits + (la - i) + (lb - j) <= 1;
}

function alQueryTokens_(q) {
  var norm = alNorm_(q);
  var raw = norm ? norm.split(" ") : [];
  var toks = [];
  for (var i = 0; i < raw.length; i++) {
    var t = raw[i];
    var syn = AL_SYNONYMS[t];
    var stems = alStems_(t);
    if (syn) stems = stems.concat(alStems_(syn));
    var isStop = !!AL_STOP[t], isLoc = !!AL_LOC[t];
    if (!isStop && !isLoc && /[؀-ۿ]/.test(t)) {
      for (var s = 1; s < stems.length; s++) { if (AL_LOC[stems[s]]) isLoc = true; if (AL_STOP[stems[s]]) isStop = true; }
    }
    toks.push({ t: t, stems: stems, stop: isStop, loc: isLoc, content: !isStop && !isLoc && t.length >= 3 });
  }
  return { norm: norm, toks: toks };
}
function alContentTokens_(q) {
  var out = [], tk = alQueryTokens_(q).toks;
  for (var i = 0; i < tk.length; i++) if (tk[i].content) out.push(tk[i].t);
  return out;
}
function alSplitPhrases_(kw) {
  var parts = String(kw || "").split(/[,،;|\n]/), out = [];
  for (var i = 0; i < parts.length; i++) { var p = alNorm_(parts[i]); if (p.length > 1) out.push(p); }
  return out;
}
function alCleanName_(s) { return String(s || "").replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim(); }

function alTypeStems_(type) {
  var t = alNorm_(type), words = t ? t.split(" ") : [];
  for (var k in AL_TYPE_WORDS) if (t.indexOf(k) >= 0) words = words.concat(alNorm_(AL_TYPE_WORDS[k]).split(" "));
  var st = {};
  for (var i = 0; i < words.length; i++) { var x = alStems_(words[i]); for (var j = 0; j < x.length; j++) st[x[j]] = 1; }
  return st;
}
function alIndexOf_(b) {
  var phrases = alUniq_(alSplitPhrases_(b.keywords));
  var names = [alNorm_(alCleanName_(b.name)), alNorm_(b.name_ar)];
  var text = alNorm_([b.name, b.name_ar, b.type, b.description, b.keywords].join(" "));
  var stems = {}, tokens = [], seen = {};
  var words = text ? text.split(" ") : [];
  for (var i = 0; i < words.length; i++) {
    var st = alStems_(words[i]);
    for (var j = 0; j < st.length; j++) stems[st[j]] = 1;
    if (!seen[words[i]]) { seen[words[i]] = 1; tokens.push(words[i]); }
  }
  var ph = [];
  for (var p = 0; p < phrases.length; p++) {
    var pw = phrases[p].split(" "), toks = [], allLoc = true;
    for (var k = 0; k < pw.length; k++) {
      toks.push(alStems_(pw[k]));
      if (!AL_LOC[pw[k]] && !AL_STOP[pw[k]]) allLoc = false;
    }
    ph.push({ toks: toks, n: pw.length, allLoc: allLoc, single: pw.length === 1 ? pw[0] : "" });
  }
  var nm = [];
  for (var n = 0; n < names.length; n++) {
    if (!names[n]) continue;
    var nw = names[n].split(" ");
    if (nw.length < 2) continue;
    var nt = [];
    for (var m = 0; m < nw.length; m++) nt.push(alStems_(nw[m]));
    nm.push(nt);
  }
  return { stems: stems, tokens: tokens, phrases: ph, names: nm, area: alNorm_(b.area), typeStems: alTypeStems_(b.type) };
}
function alSeqIn_(seq, qt) {
  for (var i = 0; i + seq.length <= qt.length; i++) {
    var ok = true;
    for (var j = 0; j < seq.length; j++) { if (!alShare_(seq[j], qt[i + j].stems)) { ok = false; break; } }
    if (ok) return true;
  }
  return false;
}

/* Returns {hits:[{b, score, km}] best first, missing:[words nobody offers]}.
   opts: {limit, loc:{lat,lng}} */
function alSearchFull_(q, list, opts) {
  opts = opts || {};
  var limit = opts.limit || 4, loc = opts.loc || null;
  var Q = alQueryTokens_(q), qt = Q.toks;
  var content = [], locToks = [], found = {};
  for (var i = 0; i < qt.length; i++) {
    if (qt[i].content) content.push(qt[i]);
    if (qt[i].loc) { locToks.push(qt[i].t); if (AL_LOC_EN[qt[i].t]) locToks.push(AL_LOC_EN[qt[i].t]); }
  }
  var locOnly = content.length === 0;
  var scored = [];
  for (var bI = 0; bI < (list || []).length; bI++) {
    var b = list[bI];
    if (!b || !b.name) continue;
    var ix = alIndexOf_(b), score = 0, mine = {}, typeHit = false;
    var credited = {};
    for (var p = 0; p < ix.phrases.length; p++) {
      var ph = ix.phrases[p];
      if (ph.allLoc && !locOnly) continue;
      if (ph.n === 1) {
        if (AL_STOP[ph.single]) continue;
        for (var qi = 0; qi < qt.length; qi++) {
          if (!credited[qi] && alShare_(ph.toks[0], qt[qi].stems)) { credited[qi] = 1; score += 3; break; }
        }
      } else if (alSeqIn_(ph.toks, qt)) score += 4;
    }
    for (var n = 0; n < ix.names.length; n++) if (alSeqIn_(ix.names[n], qt)) score += 8;
    for (var c = 0; c < content.length; c++) {
      var tok = content[c], hit = false;
      for (var s = 0; s < tok.stems.length; s++) if (ix.stems[tok.stems[s]]) { hit = true; break; }
      for (var ts = 0; ts < tok.stems.length && !typeHit; ts++) if (ix.typeStems[tok.stems[ts]]) typeHit = true;
      if (hit) { score += 1; mine[tok.t] = 1; continue; }
      if (tok.t.length >= 5) {
        var fuzzy = 0;
        for (var f = 0; f < ix.phrases.length && !fuzzy; f++) {
          var single = ix.phrases[f].single;
          if (single && single.length >= 5 && alNear1_(tok.t, single)) fuzzy = 2;
        }
        for (var g = 0; g < ix.tokens.length && !fuzzy; g++) {
          if (ix.tokens[g].length >= 5 && alNear1_(tok.t, ix.tokens[g])) fuzzy = 0.5;
        }
        if (fuzzy) mine[tok.t] = 1;
        score += fuzzy;
      }
    }
    if (score > 0 && !locOnly && locToks.length) {
      for (var l = 0; l < locToks.length; l++) if (ix.area.indexOf(locToks[l]) >= 0) { score += 1; break; }
    }
    var km = loc ? alKmTo_(b, loc) : null;
    if (score > 0 && km != null) score += Math.max(0, 1 - km / 60);
    if (score >= 3 && typeHit) score += 1.5;   /* category bonus only strengthens a real keyword match */
    if (score > 0 && alBool_(b.chain)) score -= 0.5;
    if (score > 0) scored.push({ b: b, score: score, km: km, mine: mine });
  }
  scored.sort(function (x, y) {
    if (y.score !== x.score) return y.score - x.score;
    var ax = x.km == null ? 1e9 : x.km, ay = y.km == null ? 1e9 : y.km;
    return ax - ay;
  });
  var out = [];
  if (scored.length) {
    var top = scored[0].score;
    for (var r = 0; r < scored.length && out.length < limit; r++) {
      if (scored[r].score >= 2 && scored[r].score >= top * 0.5) {
        for (var key in scored[r].mine) found[key] = 1;
        out.push({ b: scored[r].b, score: scored[r].score, km: scored[r].km });
      }
    }
  }
  var missing = [];
  for (var mI = 0; mI < content.length; mI++) {
    var w = content[mI].t;
    if (!found[w] && !/^\d+$/.test(w) && missing.indexOf(w) < 0) missing.push(w);
  }
  return { hits: out, missing: missing };
}
function alSearch_(q, list, opts) { return alSearchFull_(q, list, opts).hits; }

function alHas_(norm, words) {
  var padded = " " + norm + " ";
  for (var i = 0; i < words.length; i++) {
    var w = alNorm_(words[i]);
    if (w && padded.indexOf(" " + w + " ") >= 0) return true;
    if (w && w.indexOf(" ") < 0 && /[؀-ۿ]/.test(w)) {
      if (padded.indexOf(" ال" + w + " ") >= 0 || padded.indexOf(" و" + w + " ") >= 0) return true;
    }
  }
  return false;
}
function alIntent_(q) {
  var n = alNorm_(q), words = n ? n.split(" ").length : 0;
  return {
    emergency: alHas_(n, AL_INTENT_WORDS.emergency),
    greeting: words <= 6 && alHas_(n, AL_INTENT_WORDS.greeting),
    thanks: words <= 8 && alHas_(n, AL_INTENT_WORDS.thanks),
    events: alHas_(n, AL_INTENT_WORDS.events),
    when: alHas_(n, AL_INTENT_WORDS.when)
  };
}
function alBlocked_(s) {
  var w = alNorm_(s).split(" ");
  for (var i = 0; i < w.length; i++) if (AL_BLOCK[w[i]]) return true;
  return false;
}
/* A short label for the Opportunity Board when the AI is not available. */
function alNeedLabel_(q) {
  if (alBlocked_(q)) return "";
  var words = alContentTokens_(q), skip = {};
  var lists = [AL_INTENT_WORDS.greeting, AL_INTENT_WORDS.thanks, AL_INTENT_WORDS.when, AL_INTENT_WORDS.events];
  for (var l = 0; l < lists.length; l++) for (var k = 0; k < lists[l].length; k++) skip[alNorm_(lists[l][k])] = 1;
  var out = [];
  for (var i = 0; i < words.length && out.length < 4; i++) {
    if (!skip[words[i]] && out.indexOf(words[i]) < 0 && !/^\d+$/.test(words[i])) out.push(words[i]);
  }
  var s = out.join(" ");
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

/* ---------- phones, links, distance ---------- */
function alPhone_(raw) {
  var s = alDigits_(raw).trim();
  if (!s || s === "-") return null;
  var plus = /^\s*\+/.test(s);
  var d = s.replace(/\D/g, "");
  if (!d) return null;
  if (d.length <= 4) return { tel: d, wa: "", display: d, ok: true, mobile: false, short: true };
  var intl;
  if (plus) intl = d;
  else if (d.indexOf("00") === 0) intl = d.slice(2);
  else if (d.indexOf("971") === 0) intl = d;
  else if (d.charAt(0) === "0") intl = "971" + d.slice(1);
  else if (/^[2-9]\d{7,8}$/.test(d)) intl = "971" + d;
  else intl = d;
  var nat = intl.indexOf("971") === 0 ? intl.slice(3) : "";
  if (nat && /^(600|800)\d{2,7}$/.test(nat)) {
    var disp = nat.length >= 6 ? nat.slice(0, 3) + " " + nat.slice(3, 5) + " " + nat.slice(5) : nat;
    return { tel: nat, wa: "", display: disp.trim(), ok: true, mobile: false, short: false };
  }
  var display = "+" + intl, mobile = false, ok;
  if (nat) {
    mobile = /^5\d{8}$/.test(nat);
    if (mobile) display = "+971 " + nat.slice(0, 2) + " " + nat.slice(2, 5) + " " + nat.slice(5);
    else if (/^[2-9]\d{7}$/.test(nat)) display = "+971 " + nat.charAt(0) + " " + nat.slice(1, 4) + " " + nat.slice(4);
    ok = mobile || /^[2-9]\d{7}$/.test(nat);
  } else {
    ok = intl.length >= 8 && intl.length <= 15;
  }
  return { tel: "+" + intl, wa: intl, display: display, ok: ok, mobile: mobile, short: false };
}
function alSafeUrl_(u) {
  u = String(u == null ? "" : u).trim();
  if (!u || u === "-") return "";
  if (!/^https?:\/\//i.test(u)) {
    if (/^(www\.)?[a-z0-9][a-z0-9-]*(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u)) u = "https://" + u;
    else return "";
  }
  if (/[\u0000-\u001f<>\\]/.test(u)) return "";
  return u.replace(/ /g, "%20").replace(/"/g, "%22").replace(/'/g, "%27");
}
function alMapsUrl_(b) {
  var m = String(b.maps == null ? "" : b.maps).trim();
  if (m === "-") return "";
  var safe = alSafeUrl_(m);
  if (safe) return safe;
  if (/^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(m)) {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(m.replace(/\s+/g, ""));
  }
  if (b.verification === "demo" || !b.name) return "";
  var area = alCleanName_(b.area);
  if (/^all uae$/i.test(area)) return "";
  var query = alCleanName_(b.name) + (area ? ", " + area : "") + ", Abu Dhabi";
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
}
function alKm_(a, b, c, d) {
  var R = 6371, r = Math.PI / 180;
  var dLat = (c - a) * r, dLng = (d - b) * r;
  var x = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a * r) * Math.cos(c * r) * Math.pow(Math.sin(dLng / 2), 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
}
function alAreaPoint_(area) {
  var a = alNorm_(area);
  if (!a || a.indexOf("between") === 0) return null;
  var best = null, bestAt = 1e9;
  for (var i = 0; i < AL_AREAS.length; i++) {
    var at = a.indexOf(AL_AREAS[i][0]);
    if (at >= 0 && at < bestAt) { bestAt = at; best = [AL_AREAS[i][1], AL_AREAS[i][2]]; }
  }
  return best;
}
function alPoint_(b) {
  var lat = parseFloat(b.lat), lng = parseFloat(b.lng);
  if (isFinite(lat) && isFinite(lng) && (lat !== 0 || lng !== 0) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return [lat, lng];
  return alAreaPoint_(b.area);
}
function alKmTo_(b, loc) {
  if (!loc || !isFinite(loc.lat) || !isFinite(loc.lng)) return null;
  var p = alPoint_(b);
  return p ? alKm_(loc.lat, loc.lng, p[0], p[1]) : null;
}
function alBool_(v) {
  if (v === true) return true;
  if (v === false || v == null) return false;
  var s = String(v).trim().toLowerCase();
  return s === "true" || s === "yes" || s === "y" || s === "1" || s === "x" || s === "✓" || s === "نعم";
}

/* The public shape of a directory row: what the website receives. */
var AL_VERIFICATIONS = ["owner_confirmed", "public_listing", "official", "community", "demo"];
function alPublic_(r, rating) {
  var p = alPhone_(r.phone), w = alPhone_(r.whatsapp);
  var v = String(r.verification || "").trim().toLowerCase();
  if (AL_VERIFICATIONS.indexOf(v) < 0) v = "public_listing";
  var lat = parseFloat(r.lat), lng = parseFloat(r.lng);
  var out = {
    id: String(r.id || "").trim(),
    name: String(r.name || "").trim(),
    name_ar: String(r.name_ar || "").trim(),
    type: String(r.type || "").trim(),
    area: String(r.area || "").trim(),
    description: String(r.description || "").trim().slice(0, 500),
    keywords: String(r.keywords || "").trim().slice(0, 900),
    phone: p ? p.display : "",
    tel: p ? p.tel : "",
    wa: w && w.wa ? w.wa : "",
    website: alSafeUrl_(r.website),
    maps: "",
    lat: isFinite(lat) ? lat : "",
    lng: isFinite(lng) ? lng : "",
    hours: String(r.hours || "").trim().slice(0, 80),
    chain: alBool_(r.chain),
    delivers_to_camp: alBool_(r.delivers_to_camp),
    only_on_ask_liwa: alBool_(r.only_on_ask_liwa),
    verification: v,
    verified_on: String(r.verified_on || "").trim().slice(0, 10),
    rating: rating || null
  };
  out.maps = alMapsUrl_({ maps: r.maps, name: out.name, area: out.area, verification: v });
  return out;
}

/* ---------- events ---------- */
function alFmtDate_(iso, lang) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return String(iso || "");
  var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  var L = lang === "ar" ? "ar" : "en";
  return AL_DAYS[L][d.getUTCDay()] + " " + (+m[3]) + " " + AL_MONTHS[L][+m[2] - 1];
}
function alUpcoming_(events, today, max) {
  var out = [];
  for (var i = 0; i < (events || []).length; i++) {
    var e = events[i];
    if (!e || !e.title || !e.start) continue;
    var end = e.end || e.start;
    if (end >= today) out.push(e);
  }
  out.sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });
  return out.slice(0, max || 10);
}
function alEventLines_(events, today, lang, max) {
  var T = AL_TEXT[lang] || AL_TEXT.en, list = alUpcoming_(events, today, 50), now = [], later = [];
  for (var i = 0; i < list.length; i++) {
    var e = list[i], end = e.end || e.start;
    if (e.start <= today && end >= today) now.push(e); else later.push(e);
  }
  now.sort(function (a, b) { return (a.end || a.start) < (b.end || b.start) ? -1 : 1; });
  var pick = now.concat(later).slice(0, max || 4), lines = [];
  for (var j = 0; j < pick.length; j++) {
    var ev = pick[j], endD = ev.end || ev.start;
    var title = lang === "ar" && ev.title_ar ? ev.title_ar : ev.title;
    var place = lang === "ar" && ev.place_ar ? ev.place_ar : ev.place;
    var when = ev.start <= today ? T.today + (endD > today ? " (" + T.until + " " + alFmtDate_(endD, lang) + ")" : "")
      : alFmtDate_(ev.start, lang) + (endD !== ev.start ? " - " + alFmtDate_(endD, lang) : "");
    lines.push("• " + when + ": " + title + (place ? " (" + place + ")" : "") + (ev.time ? ", " + ev.time : ""));
  }
  return lines;
}

/* ---------- the no-AI brain (demo mode, offline mode, AI fallback) ---------- */
function alUniq_(a) {
  var o = [], s = {};
  for (var i = 0; i < a.length; i++) if (a[i] && !s[a[i]]) { s[a[i]] = 1; o.push(a[i]); }
  return o;
}
function alFallbackReply_(q, lang, list, events, loc, history, today) {
  var T = AL_TEXT[lang] || AL_TEXT.en;
  var intent = alIntent_(q);
  var res = alSearchFull_(q, list, { loc: loc, limit: 4 });
  var hits = res.hits, missing = res.missing;
  if (!hits.length && history && history.length && alContentTokens_(q).length === 0) {   /* "and in Madinat Zayed?" */
    for (var h = history.length - 1; h >= 0; h--) {
      if (history[h] && history[h].role === "user" && history[h].text) {
        hits = alSearch_(history[h].text + " " + q, list, { loc: loc, limit: 4 });
        if (hits.length) missing = [];
        break;
      }
    }
  }
  var ids = [], parts = [], unmet = false, need = "";
  for (var i = 0; i < hits.length; i++) ids.push(hits[i].b.id);
  if (intent.emergency) {
    parts.push(T.emergency);
    var em = [];
    for (var e = 0; e < list.length; e++) if (list[e].id === "H00") em.push(list[e].id);
    var hosp = alSearch_("hospital", list, { loc: loc, limit: 2 });
    for (var k = 0; k < hosp.length; k++) em.push(hosp[k].b.id);
    ids = alUniq_(em).slice(0, 3);
  }
  var evLines = (intent.events || (intent.when && !hits.length)) ? alEventLines_(events, today, lang, 4) : [];
  if (evLines.length) parts.push(T.events + "\n" + evLines.join("\n"));
  if (!intent.emergency) {
    if (hits.length && missing.length && !intent.events && !alBlocked_(q)) {
      parts.push(T.partial.replace("{x}", missing.join(" ")));
      unmet = true;
      need = alNeedLabel_(q);
    } else if (hits.length) {
      var callable = false;
      for (var hc = 0; hc < hits.length; hc++) if (hits[hc].b.tel || hits[hc].b.phone) callable = true;
      parts.push(callable ? T.found : T.foundPlain);
    }
    else if (!evLines.length) {
      if (intent.greeting) parts.push(T.greeting);
      else if (intent.thanks) parts.push(T.thanks);
      else if (loc && !alContentTokens_(q).length) {
        var near = [];
        for (var n = 0; n < list.length; n++) {
          var km = alKmTo_(list[n], loc);
          if (km != null && list[n].id !== "H00") near.push({ id: list[n].id, km: km });
        }
        near.sort(function (a, b) { return a.km - b.km; });
        for (var z = 0; z < near.length && z < 4; z++) ids.push(near[z].id);
        parts.push(ids.length ? T.nearest : T.notFound);
      } else if (!alContentTokens_(q).length) {
        parts.push(T.greeting);
      } else {
        parts.push(T.notFound);
        unmet = true;
        need = alNeedLabel_(q);
      }
    }
  }
  return { reply: parts.join("\n\n"), ids: ids, unmet: unmet, need_en: lang === "en" ? need : "", need_ar: lang === "ar" ? need : "" };
}
/* </SHARED> ================================================================ */
