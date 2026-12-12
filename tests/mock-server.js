/*
 * Runs the real backend (backend/Code.gs) on your computer, behind an HTTP server that behaves
 * like Google's /exec endpoint (302 redirect to a second host that returns the JSON with CORS).
 * Also serves the website. Useful for testing without deploying:
 *   node tests/mock-server.js        then open http://localhost:8788/
 */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const { createEnv, geminiReply } = require("./apps-script-mock");

function start(opts = {}) {
  const apiPort = opts.apiPort || 8787, sitePort = opts.sitePort || 8788;
  const env = createEnv();
  env.ctx.setup();
  if (opts.ai) {
    env.props.GEMINI_API_KEY = "AIzaLOCALTEST_000000000000000000";
    env.fetchHandler = (url, o) => {
      // A pretend AI: answers in the visitor's language and picks places with the same search the site uses.
      const body = JSON.parse(o.payload);
      const userText = body.contents[0].parts[0].text;
      const q = (userText.split("<visitor_message>\n")[1] || "").split("\n</visitor_message>")[0];
      const arabic = /REPLY LANGUAGE: Arabic/.test(userText);
      const snap = env.ctx.alSnapshot_();
      let hits = env.ctx.alSearch_(q, snap.directory, { limit: 3 });
      if (!hits.length && /VISITOR LOCATION: shared/.test(userText)) {
        const near = userText.split("\n").map((l) => [l.split(" | ")[0], Number((/km: (\d+)/.exec(l) || [])[1])]).filter((x) => isFinite(x[1]) && x[0] !== "H00");
        near.sort((a, b) => a[1] - b[1]);
        const byId = Object.fromEntries(snap.directory.map((b) => [b.id, b]));
        hits = near.slice(0, 3).map((x) => ({ b: byId[x[0]] })).filter((h) => h.b);
      }
      if (!hits.length) return geminiReply({ reply: arabic ? "ما عندي مكان لهذا للحين، وسجلته في لوحة الفرص." : "AI: I don't have a local listing for that yet, so I've noted it for local people.", ids: [], unmet: true, need_en: "Car wash", need_ar: "غسيل سيارات" });
      return geminiReply({ reply: (arabic ? "AI: هذي أفضل الخيارات: " : "AI: Good news! Try ") + hits.map((h) => h.b.name).join(", ") + ".", ids: hits.map((h) => h.b.id), unmet: false });
    };
  }
  const results = new Map();
  let n = 0;
  const api = http.createServer((req, res) => {
    const u = new URL(req.url, "http://localhost");
    if (u.pathname === "/echo") {
      const id = u.searchParams.get("id");
      const out = results.get(id);
      results.delete(id);
      res.writeHead(out ? 200 : 404, { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" });
      res.end(out || JSON.stringify({ ok: false, error: "expired" }));
      return;
    }
    if (!/\/exec$/.test(u.pathname)) {
      res.writeHead(404, { "Content-Type": "text/html" });
      res.end("<!DOCTYPE html><html><body>Sorry, unable to open the file at this time.</body></html>");
      return;
    }
    if (opts.loginWall) {
      res.writeHead(200, { "Content-Type": "text/html", "Access-Control-Allow-Origin": "*" });
      res.end("<!doctype html><html><body>Sign in - Google Accounts</body></html>");
      return;
    }
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      let out;
      if (req.method === "POST") out = env.ctx.doPost({ postData: { contents: raw, type: req.headers["content-type"] } }).getContent();
      else out = env.ctx.doGet({ parameter: Object.fromEntries(u.searchParams) }).getContent();
      const id = String(++n);
      results.set(id, out);
      // Like Google: /exec answers with a 302 to a second host (googleusercontent.com) that serves the JSON.
      // Both responses carry Access-Control-Allow-Origin: *, which is what lets browsers call Apps Script.
      res.writeHead(302, { Location: `http://127.0.0.1:${apiPort}/echo?id=${id}`, "Access-Control-Allow-Origin": "*" });
      res.end();
    });
  });
  const root = path.join(__dirname, "..");
  const site = http.createServer((req, res) => {
    const u = new URL(req.url, "http://localhost");
    let file = u.pathname === "/" ? "/index.html" : u.pathname;
    const full = path.join(root, path.normalize(file).replace(/^(\.\.[/\\])+/, ""));
    if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); res.end("not found"); return; }
    let body = fs.readFileSync(full);
    if (file === "/index.html" && opts.apiUrl !== null) {
      const apiUrl = opts.apiUrl || `http://127.0.0.1:${apiPort}/macros/s/LOCALTESTDEPLOYMENT/exec`;
      body = Buffer.from(String(body).replace('var API_URL = "";', `var API_URL = "${apiUrl}";`));
    }
    const type = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".css": "text/css" }[path.extname(full)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(body);
  });
  return new Promise((resolve) => {
    api.listen(apiPort, "127.0.0.1", () => site.listen(sitePort, "127.0.0.1", () => resolve({
      env, apiPort, sitePort, close: () => Promise.all([new Promise((r) => api.close(r)), new Promise((r) => site.close(r))])
    })));
  });
}

if (require.main === module) {
  start({ ai: process.argv.includes("--ai") }).then((s) => {
    console.log(`Backend (fake Google) on http://127.0.0.1:${s.apiPort}/macros/s/LOCALTESTDEPLOYMENT/exec`);
    console.log(`Website on http://127.0.0.1:${s.sitePort}/   (add ?debug=1 to see connection details)`);
  });
}
module.exports = { start };
