/*
 * Browser tests for the website, in demo mode and against the local backend.
 * Needs Playwright:  npm i -D playwright && npx playwright install chromium
 * Run:               node tests/frontend.test.js     (screenshots go to tests/screenshots/)
 */
"use strict";
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { start } = require("./mock-server");

const SHOTS = path.join(__dirname, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log("  ✔ " + name); }
  catch (e) { console.log("  ✘ " + name + "\n    " + (e && e.stack || e).split("\n").slice(0, 6).join("\n    ")); process.exitCode = 1; }
}
async function newPage(browser, url, opts = {}) {
  const context = await browser.newContext(Object.assign({ locale: "en-US", serviceWorkers: "block" }, opts.context || {}));
  if (opts.geo) { await context.grantPermissions(["geolocation"]); await context.setGeolocation(opts.geo); }
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", (e) => problems.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|ERR_BLOCKED/.test(m.text())) problems.push("console: " + m.text()); });
  await context.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === "127.0.0.1" || u.hostname === "localhost" || u.protocol === "data:") return route.continue();
    return route.abort();   // fonts, maps, wa.me: not needed for tests
  });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  return { page, context, problems };
}
const lastBot = (page) => page.locator(".msg.bot").last();
async function askAndWait(page, text) {
  const before = await page.locator(".msg.bot").count();
  await page.fill("#q", text);
  await page.press("#q", "Enter");
  await page.waitForFunction((n) => document.querySelectorAll(".msg.bot").length > n && !document.querySelector(".typing"), before, { timeout: 15000 });
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined });

  console.log("DEMO MODE (no backend)");
  let srv = await start({ apiUrl: null, apiPort: 8797, sitePort: 8798 });
  let { page, context, problems } = await newPage(browser, "http://127.0.0.1:8798/");
  await check("loads with no errors and shows Demo", async () => {
    await page.waitForSelector("#welcome");
    assert.match(await page.textContent("#modeBadge"), /Demo/);
    assert.match(await page.textContent("#welcome"), /Marhaba/);
    assert.equal((await page.$$(".chips button")).length, 5);
  });
  await check("input is 16px so iPhones don't zoom", async () => {
    assert.equal(await page.$eval("#q", (e) => getComputedStyle(e).fontSize), "16px");
  });
  await check("chip: fresh dates → Liwa Dates cards with working links", async () => {
    await page.click("text=🌴 Fresh dates");
    await page.waitForSelector(".biz");
    const names = await page.$$eval(".biz b", (b) => b.map((x) => x.textContent));
    assert.deepEqual(names, ["Liwa Dates (Liwa branch)", "Liwa Dates (Madinat Zayed branch)"]);
    assert.equal(await page.getAttribute(".biz .acts a[href^='tel:']", "href"), "tel:+971545061225");
    assert.match(await page.getAttribute(".biz .acts a[href*='google.com/maps']", "href"), /api=1&query=Liwa%20Dates/);
    assert.match(await page.textContent(".biz .badge"), /From public listings/);
  });
  await check("Arabic question gets an Arabic answer", async () => {
    await askAndWait(page, "وين أقرب محطة بنزين؟");
    assert.match(await lastBot(page).textContent(), /هذي أماكن محلية|هذا اللي لقيته/);
    const cards = await page.$$eval(".biz b", (b) => b.map((x) => x.textContent));
    assert.ok(cards.includes("ADNOC petrol station (Mezaira'a, 24h)"));
  });
  await check("unknown need → honest 'not yet' answer", async () => {
    await askAndWait(page, "car wash");
    assert.match(await lastBot(page).textContent(), /don't have a local listing/);
  });
  await check("replies stay in order when asking fast", async () => {
    for (const q of ["hotel", "hospital", "fuel"]) { await page.fill("#q", q); await page.press("#q", "Enter"); }
    await page.waitForFunction(() => document.querySelectorAll(".msg.user").length >= 6 && !document.querySelector(".typing"), null, { timeout: 15000 });
    const seq = await page.$$eval("#msgs > *", (els) => els.filter((e) => e.matches(".msg.user,.biz")).map((e) => e.matches(".msg.user") ? "Q:" + e.textContent : e.querySelector("b").textContent));
    const after = seq.slice(seq.lastIndexOf("Q:hotel"));
    const a = after.indexOf("Liwa Hotel"), b = after.indexOf("Liwa Hospital (SEHA)"), c = after.indexOf("ADNOC petrol station (Mezaira'a, 24h)");
    assert.ok(a > 0 && a < b && b < c, after.join(" | "));
  });
  await check("explore category asks the question", async () => {
    const before = await page.locator(".msg.user").count();
    await page.click(".cat[data-q='q.health']");
    await page.waitForFunction((n) => document.querySelectorAll(".msg.user").length > n && !document.querySelector(".typing"), before);
    assert.equal(await page.locator(".msg.user").last().textContent(), "Where is the nearest hospital?");
  });
  await check("demo Opportunity Board and empty impact numbers", async () => {
    assert.equal(await page.locator("#boardRows .row").count(), 4);
    assert.match(await page.textContent("#boardNote"), /Example data/);
    assert.equal(await page.textContent("#kpis .kpi b"), "—");
  });
  await check("contribute form validates and is honest in demo mode", async () => {
    await page.click("#contribute .contrib button[data-open='new_place']");
    await page.waitForSelector("#modalBg.open");
    await page.click("#mSend");
    assert.match(await page.textContent("#fMsg"), /fill in the fields/);
    await page.fill("#fName", "Test Farm");
    await page.fill("#fDesc", "Fresh rutab and gift boxes");
    await page.click("#mSend");
    assert.match(await page.textContent("#fMsg"), /Demo mode: nothing was sent/);
    await page.keyboard.press("Escape");
    assert.equal(await page.isVisible("#modalBg"), false);
  });
  await check("review from a card preselects the place and needs stars", async () => {
    await page.locator(".biz").last().locator("text=⭐ Review").click();
    await page.waitForSelector("#modalBg.open");
    assert.equal(await page.$eval("#fPlace", (s) => s.value), "H02");
    await page.fill("#fReview", "Quick and kind");
    await page.click("#mSend");
    assert.match(await page.textContent("#fMsg"), /choose a rating/);
    await page.click("#fStars button:nth-child(4)");
    assert.equal(await page.locator("#fStars button.on").count(), 4);
    await page.click("#mSend");
    assert.match(await page.textContent("#fMsg"), /Demo mode/);
    await page.click("#mCancel");
  });
  await page.screenshot({ path: path.join(SHOTS, "1-desktop-en.png"), fullPage: false });
  await check("Arabic switch: RTL, translated UI, remembered", async () => {
    await page.click("#langBtn");
    assert.equal(await page.getAttribute("html", "dir"), "rtl");
    assert.equal(await page.textContent("[data-i18n='nav.ask']"), "اسأل الآن");
    assert.match(await page.textContent("#chips"), /قريب مني/);
    assert.match(await page.textContent("#boardRows"), /تأجير معدات التخييم/);
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.getAttribute("html", "dir"), "rtl");
    await page.click("#langBtn");
    assert.equal(await page.getAttribute("html", "dir"), "ltr");
  });
  await check("Arabic layout has no sideways scrolling (desktop)", async () => {
    await page.click("#langBtn");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 1, "horizontal overflow " + overflow + "px");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: path.join(SHOTS, "2-desktop-ar.png") });
    await page.click("#langBtn");
  });
  await check("hidden things stay hidden (WhatsApp button without a number, Send after success)", async () => {
    assert.equal(await page.isVisible("#waBtn"), false);
    await page.click("#contribute .contrib button[data-open='new_place']");
    await page.fill("#fName", "Test Farm");
    await page.fill("#fDesc", "Fresh rutab and gift boxes");
    await page.click("#mSend");
    assert.equal(await page.isVisible("#mSend"), false);
    assert.equal(await page.textContent("#mCancel"), "Close");
    await page.click("#mCancel");
  });
  await check("tester feedback (demo): asks who you are, keeps answers across languages, then hands over a WhatsApp message", async () => {
    await page.click("#contribute [data-open='tester']");
    await page.waitForSelector("#modalBg.open");
    assert.equal(await page.isVisible("#tName"), true);
    assert.equal(await page.isVisible("#modalBg .tabs"), false, "no place tabs on the feedback form");
    await page.click("#mSend");
    assert.match(await page.textContent("#fMsg"), /your name/);
    await page.fill("#tName", "Amna");
    await page.selectOption("#tRole", "camper");
    await page.fill("#tRel", "We camp at Moreeb every December");
    await page.check("#tTried input[value=ask]");
    await page.click("#tEase button:nth-child(4)");
    await page.click("#tUse button[data-v=yes]");
    await page.click("#mLang");
    assert.equal(await page.inputValue("#tName"), "Amna", "switching to Arabic keeps the answers");
    assert.equal(await page.isChecked("#tTried input[value=ask]"), true);
    assert.equal(await page.locator("#tEase button.on").count(), 4);
    assert.match(await page.textContent("#mTitle"), /رأي المختبِر/);
    await page.click("#mLang");
    await page.click("#mSend");
    await page.waitForSelector("#tShare:not([hidden])");
    const href = decodeURIComponent(await page.getAttribute("#tWa", "href"));
    assert.match(href, /^https:\/\/wa\.me\/\?text=Ask Liwa tester feedback\nName: Amna\nWho: Camper or off-roader\nConnection to the problem: We camp at Moreeb/);
    assert.match(href, /Ease: 4\/5\nWould use it: Yes/);
    assert.equal(await page.isVisible("#mSend"), false);
    await page.click("#mCancel");
    await page.evaluate(() => { location.hash = "#feedback"; });
    await page.waitForSelector("#modalBg.open");
    assert.equal(await page.isVisible("#tName"), true, "the #feedback address opens the form");
    assert.equal(await page.inputValue("#tName"), "", "a fresh form each time");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => location.hash), "", "closing forgets #feedback so the link works again");
  });
  await check("no JavaScript errors in demo mode", async () => { assert.deepEqual(problems, []); });
  await context.close();

  await check("mobile layout: chat fits, no sideways scrolling", async () => {
    const m = await newPage(browser, "http://127.0.0.1:8798/#ask", { context: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
    await m.page.waitForSelector("#welcome");
    await m.page.click("text=🌴 Fresh dates");
    await m.page.waitForSelector(".biz");
    const overflow = await m.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 1, "horizontal overflow " + overflow + "px");
    await m.page.screenshot({ path: path.join(SHOTS, "3-mobile-chat.png") });
    await m.page.click("#langBtn");
    const overflowAr = await m.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflowAr <= 1, "Arabic horizontal overflow " + overflowAr + "px");
    await m.page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await m.page.screenshot({ path: path.join(SHOTS, "4b-mobile-top-ar.png") });
    await m.page.click("#langBtn");
    await m.page.evaluate(() => window.scrollTo(0, 0));
    await m.page.screenshot({ path: path.join(SHOTS, "4-mobile-top.png") });
    assert.deepEqual(m.problems, []);
    await m.context.close();
  });
  await srv.close();

  console.log("LIVE MODE (local copy of the Google backend, with a pretend AI)");
  srv = await start({ ai: true, apiPort: 8787, sitePort: 8788 });
  const env = srv.env;
  for (let i = 0; i < 3; i++) env.ctx.alAppend_("Questions", { timestamp: new Date(), qid: "qseed" + i, visitor: "vseed" + i, unmet: true, need_en: "Camping gear rental", need_ar: "تأجير معدات التخييم" });
  for (let i = 0; i < 2; i++) env.ctx.alAppend_("Questions", { timestamp: new Date(), qid: "qseedb" + i, visitor: "vseedb" + i, unmet: true, need_en: "Tyre puncture repair", need_ar: "تصليح بنشر" });
  ({ page, context, problems } = await newPage(browser, "http://127.0.0.1:8788/?from=poster-F02&debug=1"));
  await check("connects: badge Live, live board and impact numbers", async () => {
    await page.waitForFunction(() => /Live/.test(document.querySelector("#modeBadge").textContent), null, { timeout: 10000 });
    await page.waitForSelector("#boardRows .row");
    const rows = await page.$$eval("#boardRows .lbl span", (s) => s.map((x) => x.textContent));
    assert.deepEqual(rows, ["Camping gear rental", "Tyre puncture repair"]);
    assert.match(await page.textContent("#boardNote"), /Live from real visitor questions/);
    assert.equal(await page.textContent("#kpis .kpi:nth-child(1) b"), "5");
    assert.equal(await page.textContent("#kpis .kpi:nth-child(4) b"), "34");
    assert.match(await page.textContent("#debug"), /mode: LIVE \| backend: live v1\.0\.0/);
  });
  await check("chat goes through the backend AI and logs the poster source", async () => {
    await askAndWait(page, "Where can I buy fresh dates?");
    assert.match(await lastBot(page).textContent(), /^AI: Good news! Try Liwa Dates/);
    assert.equal(await page.locator(".biz").count(), 2);
    const q = env.table("Questions").at(-1);
    assert.equal(q.question, "Where can I buy fresh dates?");
    assert.equal(q.source, "ai");
    assert.equal(q.from, "poster-F02");
  });
  await check("👍 feedback is saved", async () => {
    await page.click(".fb button:has-text('👍')");
    await page.waitForFunction(() => /Thanks for the feedback/.test(document.querySelector(".fb").textContent));
    await new Promise((r) => setTimeout(r, 400));
    assert.equal(env.table("Questions").at(-1).helpful, "yes");
  });
  await check("tapping Directions is counted for the business", async () => {
    const popup = context.waitForEvent("page");
    await page.locator(".biz").first().locator("text=📍 Directions").click();
    (await popup).close().catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const c = env.table("Clicks").at(-1);
    assert.deepEqual([c.business_id, c.action, c.from], ["D01", "directions", "poster-F02"]);
  });
  await check("follow-up question keeps context (history sent)", async () => {
    await askAndWait(page, "and in madinat zayed?");
    const sent = env.fetches.at(-1).body.contents[0].parts[0].text;
    assert.match(sent, /<conversation_so_far>\nVisitor: Where can I buy fresh dates\?/);
  });
  await check("submitting a new place reaches the moderation sheet, approval publishes it", async () => {
    await page.click("#business [data-open='new_place']");
    await page.waitForSelector("#modalBg.open");
    assert.equal(await page.isChecked("#fOwner"), true, "'This is my business' pre-ticked");
    await page.fill("#fName", "Moreeb Firewood & Ice");
    await page.selectOption("#fType", "Camping supplies");
    await page.selectOption("#fArea", "Tal Moreeb");
    await page.fill("#fDesc", "Firewood, charcoal and ice delivered to camps after sunset");
    await page.fill("#fPhone", "050 123 4567");
    await new Promise((r) => setTimeout(r, 2600));
    await page.click("#mSend");
    await page.waitForFunction(() => /Thank you/.test(document.querySelector("#fMsg").textContent), null, { timeout: 10000 });
    const sub = env.table("Submissions").at(-1);
    assert.deepEqual([sub.name, sub.status, sub.phone, sub.is_owner], ["Moreeb Firewood & Ice", "pending", "050 123 4567", "yes"]);
    await page.click("#mCancel");
    const sh = env.sheet("Submissions");
    const col = sh.rows()[0].indexOf("status") + 1;
    const range = sh.getRange(sh.getLastRow(), col);
    range.setValue("approved");
    env.ctx.onEdit({ range, source: env.ss });
    await askAndWait(page, "firewood");
    assert.ok((await page.$$eval(".biz b", (b) => b.map((x) => x.textContent))).includes("Moreeb Firewood & Ice"));
    assert.match(await page.locator(".biz").last().textContent(), /Confirmed by owner/);
  });
  await check("tester feedback reaches the Tester feedback sheet", async () => {
    await page.evaluate(() => { location.hash = "#feedback"; });
    await page.waitForSelector("#modalBg.open");
    await page.fill("#tName", "Hamad");
    await page.selectOption("#tRole", "business");
    await page.fill("#tRel", "I sell dates in Mezaira'a");
    await page.check("#tPublish");
    await new Promise((r) => setTimeout(r, 2600));
    await page.click("#mSend");
    await page.waitForFunction(() => /feedback is saved/.test(document.querySelector("#fMsg").textContent), null, { timeout: 10000 });
    const fb = env.table("Tester feedback").at(-1);
    assert.deepEqual([fb.name, fb.role, fb.publish_ok, fb.from], ["Hamad", "business", "yes", "poster-F02"]);
    await page.click("#mCancel");
  });
  await check("no JavaScript errors in live mode", async () => { assert.deepEqual(problems, []); });
  await page.evaluate(() => document.querySelector("#ask").scrollIntoView({ behavior: "instant", block: "center" }));
  await page.screenshot({ path: path.join(SHOTS, "5-live-chat.png") });
  await page.evaluate(() => document.querySelector("#board").scrollIntoView({ behavior: "instant" }));
  await page.screenshot({ path: path.join(SHOTS, "6-live-board.png") });
  await page.evaluate(() => document.querySelector("#impact").scrollIntoView({ behavior: "instant" }));
  await page.screenshot({ path: path.join(SHOTS, "7-live-impact.png") });
  await context.close();

  await check("near me: location sorts by distance and shows km", async () => {
    const g = await newPage(browser, "http://127.0.0.1:8788/", { geo: { latitude: 22.98, longitude: 53.79 } });
    await g.page.waitForFunction(() => /Live/.test(document.querySelector("#modeBadge").textContent));
    await g.page.click("text=📍 Near me");
    await g.page.waitForSelector(".biz");
    await g.page.waitForFunction(() => !document.querySelector(".typing"));
    assert.match(await g.page.textContent(".chips button"), /✓/);
    assert.match(await g.page.textContent("#msgs"), /km away/);
    const sent = env.fetches.at(-1).body.contents[0].parts[0].text;
    assert.match(sent, /VISITOR LOCATION: shared/);
    assert.ok(!env.table("Questions").some((r) => JSON.stringify(r).includes("22.98")), "coordinates never stored");
    assert.deepEqual(g.problems, []);
    await g.context.close();
  });
  await srv.close();

  console.log("FAILURE MODES");
  await check("backend unreachable: badge Offline, answers still come from the saved directory", async () => {
    const s2 = await start({ apiUrl: "http://127.0.0.1:9/macros/s/DEAD/exec", apiPort: 8777, sitePort: 8778 });
    const d = await newPage(browser, "http://127.0.0.1:8778/?debug=1");
    await d.page.waitForFunction(() => /Offline/.test(document.querySelector("#modeBadge").textContent), null, { timeout: 15000 });
    await askAndWait(d.page, "fuel");
    assert.match(await lastBot(d.page).textContent(), /can't reach the server/);
    assert.ok(await d.page.locator(".biz").count() >= 1);
    assert.match(await d.page.textContent("#debug"), /Network error/);
    assert.deepEqual(d.problems, []);
    await d.context.close();
    await s2.close();
  });
  await check("wrong deployment access (Google login page): clear explanation in ?debug=1", async () => {
    const s3 = await start({ loginWall: true, apiPort: 8767, sitePort: 8768 });
    const d = await newPage(browser, "http://127.0.0.1:8768/?debug=1");
    await d.page.waitForFunction(() => /Offline/.test(document.querySelector("#modeBadge").textContent), null, { timeout: 15000 });
    assert.match(await d.page.textContent("#debug"), /Who has access: Anyone/);
    await askAndWait(d.page, "hotel");
    assert.ok(await d.page.locator(".biz").count() >= 1, "still answers from the saved directory");
    await d.context.close();
    await s3.close();
  });

  await browser.close();
  console.log(`\n${passed} checks passed${process.exitCode ? ", some FAILED" : ""}. Screenshots: tests/screenshots/`);
})().catch((e) => { console.error(e); process.exit(1); });
