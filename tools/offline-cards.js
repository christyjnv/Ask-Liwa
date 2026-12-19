/* Builds offline-cards.html: a printable poster whose QR codes hold plain text (no link),
 * so a phone camera shows the places and phone numbers with no internet or data.
 * Facts come from data/directory.csv (public listings, Dec 2026). Run: node tools/offline-cards.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = { TextEncoder }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "qr.js"), "utf8") + "\nthis.QR = QR;", ctx);
const QR = ctx.QR;

const STAMP = "Ask Liwa · Dec 2026";
const CARDS = [
  { id: "sos", qr: ["EMERGENCY / طوارئ", "Police 999 · Ambulance 998 · Fire 997", "Liwa Hospital 24h: +971 2 882 2571", "Madinat Zayed Hospital: +971 2 884 4444"], icon: "🚑", en: "Emergency & hospitals", ar: "طوارئ ومستشفيات", text: [
    "🚑 EMERGENCY · طوارئ",
    "Police 999 · Ambulance 998 · Fire 997",
    "الشرطة 999 · الإسعاف 998 · الدفاع المدني 997",
    "Liwa Hospital (24h emergency), Al Shifa St: +971 2 882 2571",
    "مستشفى ليوا",
    "Madinat Zayed Hospital: +971 2 884 4444",
  ] },
  { id: "dates", qr: ["FRESH DATES / تمور", "Liwa Dates, farm next to the new police station, Liwa", "8am-11pm: +971 54 506 1225", "Also in Madinat Zayed"], icon: "🌴", en: "Fresh dates", ar: "تمور طازجة", text: [
    "🌴 FRESH DATES · تمور",
    "Liwa Dates, Liwa branch (farm next to the new police station), 8 am-11 pm: +971 54 506 1225",
    "تمور ليوا - فرع ليوا",
    "Liwa Dates, Madinat Zayed branch (Mubarak Bin Mohammed St): same number",
  ] },
  { id: "food", qr: ["FOOD / مطاعم", "Liwa Hotel restaurant: +971 2 894 8000", "Al Maha Cafe: +971 56 543 4233", "KFC Liwa: 600 52 2252"], icon: "☕", en: "Food & cafés", ar: "مطاعم ومقاهي", text: [
    "☕ FOOD & CAFÉS · مطاعم ومقاهي",
    "Green Liwa Oasis Restaurant, Liwa Hotel, Mezaira'a: +971 2 894 8000",
    "Al Maha Cafe, Liwa: +971 56 543 4233",
    "مقهى المها",
    "KFC Liwa: 600 52 2252",
    "Rattan Café, next to Dhafeer Fort",
  ] },
  { id: "fuel", qr: ["FUEL / وقود", "ADNOC Mezaira'a, 24h, road to Madinat Zayed", "Co-op next door: food, water", "ADNOC Hameem, east side"], icon: "⛽", en: "Fuel & supplies", ar: "وقود ومؤن", text: [
    "⛽ FUEL & SUPPLIES · وقود ومؤن",
    "ADNOC Mezaira'a, 24 hours, road to Madinat Zayed",
    "محطة أدنوك - المزيرعة",
    "Al Dhafra Co-op next to it: food and water",
    "ADNOC Hameem, east entrance to Liwa",
    "Fill up before the dunes!",
  ] },
  { id: "stay", qr: ["HOTELS / فنادق", "Liwa Hotel, Mezaira'a: +971 2 894 8000", "Western Hotel Liwa: +971 2 894 4777"], icon: "🛏️", en: "Hotels & breakfast", ar: "فنادق وفطور", text: [
    "🛏️ HOTELS · فنادق",
    "Liwa Hotel, Mezaira'a (rooms, breakfast, restaurants): +971 2 894 8000",
    "فندق ليوا",
    "Western Hotel Liwa, Mezaira'a: +971 2 894 4777",
  ] },
  { id: "fest", qr: ["LIWA FESTIVAL / مهرجان ليوا", "Liwa Village, Tal Moreeb", "4pm-12am, 11 Dec-2 Jan", "Camping: festival's official app"], icon: "🎪", en: "Festival & Moreeb", ar: "المهرجان وتل مرعب", text: [
    "🎪 LIWA FESTIVAL · مهرجان ليوا",
    "Liwa Village at Tal Moreeb: 4 PM-12 AM, 11 Dec-2 Jan",
    "قرية ليوا - تل مرعب",
    "Camping & RV spots: book in the festival's official app",
    "Heritage village, falconry, market, food",
  ] },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const out = [];
for (const c of CARDS) {
  c.full = c.qr.join("\n") + "\n" + STAMP;
  c.bytes = Buffer.byteLength(c.full, "utf8");
  c.size = QR.encode(c.full).length;
  c.svg = QR.svg(c.full);
  out.push({ id: c.id, text: c.full, bytes: c.bytes, modules: c.size });
}
fs.writeFileSync(path.join(__dirname, "..", "data", "offline-cards.json"), JSON.stringify(out, null, 1));

const cards = CARDS.map((c) => `
  <section class="card">
    <div class="qr">${c.svg}</div>
    <div class="info">
      <h2><span class="ic">${c.icon}</span> ${esc(c.en)}<br><span class="ar" lang="ar" dir="rtl">${esc(c.ar)}</span></h2>
      <ul>${c.text.slice(1).map((l) => `<li${/[\u0600-\u06FF]/.test(l) && !/[A-Za-z]/.test(l) ? ' lang="ar" dir="rtl"' : ""}>${esc(l)}</li>`).join("")}</ul>
    </div>
  </section>`).join("");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ask Liwa · offline cards: no data needed</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", Arial, "Noto Sans Arabic", "DejaVu Sans", sans-serif; color: #141a2e; background: #f3ead8; }
  .sheet { width: 190mm; margin: 0 auto; background: #fffaf0; padding: 8mm 8mm 6mm; }
  header { display: flex; align-items: center; gap: 5mm; border-bottom: 1.2mm solid #e8a33d; padding-bottom: 4mm; margin-bottom: 5mm; }
  header img { width: 22mm; height: 22mm; border-radius: 50%; }
  header h1 { margin: 0; font-size: 21pt; line-height: 1.15; }
  header p { margin: 1mm 0 0; font-size: 11pt; }
  .ar { font-size: .92em; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  .card { display: grid; grid-template-columns: 48mm 1fr; gap: 3mm; align-items: start; border: .5mm solid #e2d3b5; border-radius: 3mm; padding: 3mm; background: #fff; break-inside: avoid; }
  .qr svg { width: 48mm; height: 48mm; display: block; }
  .info h2 { margin: 0 0 1.5mm; font-size: 11.5pt; line-height: 1.2; }
  .info .ic { font-size: 13pt; }
  .info ul { margin: 0; padding: 0; list-style: none; font-size: 7.2pt; line-height: 1.3; }
  .info li { margin: 0 0 .8mm; }
  .how { margin: 5mm 0 0; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; font-size: 9.5pt; }
  .how div { background: #141a2e; color: #fffaf0; border-radius: 3mm; padding: 3mm 4mm; }
  .how b { color: #e8a33d; }
  footer { margin-top: 4mm; font-size: 7.5pt; color: #5a5446; display: flex; justify-content: space-between; gap: 4mm; }
  @media print { body { background: #fff; } .sheet { width: auto; margin: 0; padding: 0; } }
  @media (max-width: 760px) { .sheet { width: auto; } .grid, .how { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main class="sheet">
  <header>
    <img src="assets/logo.png" alt="Ask Liwa logo">
    <div>
      <h1>No data? Scan anyway.<br><span class="ar" lang="ar" dir="rtl">ما عندك نت؟ امسح الكود.</span></h1>
      <p>These QR codes hold the information itself, not a link. Your phone camera shows it with <b>no internet</b>.<br>
      <span class="ar" lang="ar" dir="rtl">الكود فيه المعلومات نفسها، وكاميرا التلفون تعرضها بدون إنترنت.</span></p>
    </div>
  </header>
  <div class="grid">${cards}
  </div>
  <div class="how">
    <div><b>1.</b> Scan with the <b>Camera app</b> or Android's <b>"Scan QR code"</b> tile (swipe down from the top). Google Lens needs internet, so skip it. <b>2.</b> Tap the text that appears. <b>3.</b> Tap a number to call: calls work on normal mobile signal.</div>
    <div lang="ar" dir="rtl"><b>١.</b> امسح بتطبيق <b>الكاميرا</b> أو زر <b>«مسح رمز QR»</b> في أندرويد (اسحب من فوق). Google Lens يحتاج إنترنت. <b>٢.</b> اضغط على النص اللي يطلع. <b>٣.</b> اضغط على الرقم للاتصال، المكالمة تشتغل بدون إنترنت.</div>
  </div>
  <footer><span>With internet: ask anything at <b>christyjnv.github.io/Ask-Liwa</b></span><span>Ask Liwa · Tatweer Hackathon 2 · details from public listings, Dec 2026, can change</span></footer>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, "..", "offline-cards.html"), html);
console.log(out.map((o) => `${o.id}: ${o.bytes} bytes, ${o.modules}x${o.modules} modules`).join("\n"));
