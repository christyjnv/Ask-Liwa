/*
 * A small, strict imitation of the Google Apps Script services Ask Liwa uses, so the backend
 * can be tested on a laptop: `node --test tests/`.
 * It deliberately copies Google Sheets' surprising behaviour (numbers-from-text, formulas,
 * leading-zero loss, checkbox FALSE values) so tests catch those bugs before Google does.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

function cellFromInput(v, format) {
  if (v === null || v === undefined) return "";
  if (typeof v !== "string") return v;
  if (v.startsWith("'")) return v.slice(1);              // apostrophe forces text, and is hidden
  if (format === "@") return v;                           // plain-text cells keep strings
  if (v.startsWith("=")) return { formula: v };           // would execute as a formula!
  if (/^[+-]?\d+(\.\d+)?$/.test(v.trim())) return Number(v);  // "0501234567" -> 501234567
  if (/^(true|false)$/i.test(v.trim())) return /^true$/i.test(v.trim());
  if (/^\d{4}-\d{2}-\d{2}$/.test(v.trim())) return new Date(v.trim() + "T00:00:00+04:00");
  return v;
}
function readCell(v) {
  if (v && typeof v === "object" && v.formula) return "#FORMULA:" + v.formula;
  return v === undefined ? "" : v;
}

class Range {
  constructor(sheet, row, col, nr, nc) { Object.assign(this, { sheet, row, col, nr, nc }); }
  getRow() { return this.row; } getColumn() { return this.col; }
  getNumRows() { return this.nr; } getNumColumns() { return this.nc; }
  getSheet() { return this.sheet; }
  getValues() {
    const out = [];
    for (let r = 0; r < this.nr; r++) {
      const row = [];
      for (let c = 0; c < this.nc; c++) row.push(readCell(this.sheet._get(this.row + r, this.col + c)));
      out.push(row);
    }
    return out;
  }
  getValue() { return this.getValues()[0][0]; }
  setValues(vals) {
    if (vals.length !== this.nr) throw new Error(`setValues: ${vals.length} rows given, range has ${this.nr}`);
    vals.forEach((row, r) => {
      if (row.length !== this.nc) throw new Error(`setValues: ${row.length} columns given, range has ${this.nc}`);
      row.forEach((v, c) => this.sheet._set(this.row + r, this.col + c, v));
    });
    return this;
  }
  setValue(v) { for (let r = 0; r < this.nr; r++) for (let c = 0; c < this.nc; c++) this.sheet._set(this.row + r, this.col + c, v); return this; }
  setNumberFormat(f) { for (let r = 0; r < this.nr; r++) for (let c = 0; c < this.nc; c++) this.sheet._formats[`${this.row + r}:${this.col + c}`] = f; return this; }
  setDataValidation(rule) {
    for (let r = 0; r < this.nr; r++) for (let c = 0; c < this.nc; c++) {
      this.sheet._validation[`${this.row + r}:${this.col + c}`] = rule;
      // pessimistic: Google may turn empty checkbox cells into FALSE
      if (rule && rule.type === "checkbox" && this.sheet._get(this.row + r, this.col + c) === "") this.sheet._set(this.row + r, this.col + c, false);
    }
    return this;
  }
  setFontWeight() { return this; } setBackground() { return this; } setFontColor() { return this; }
}

class Sheet {
  constructor(ss, name) { this._ss = ss; this._name = name; this._cells = new Map(); this._formats = {}; this._validation = {}; this._maxRows = 1000; this.frozen = 0; }
  getName() { return this._name; }
  _get(r, c) { return this._cells.has(`${r}:${c}`) ? this._cells.get(`${r}:${c}`) : ""; }
  _set(r, c, v) {
    if (r < 1 || c < 1) throw new Error("bad cell " + r + "," + c);
    if (r > this._maxRows) this._maxRows = r;
    const stored = cellFromInput(v, this._formats[`${r}:${c}`]);
    if (stored === "") this._cells.delete(`${r}:${c}`); else this._cells.set(`${r}:${c}`, stored);
  }
  getLastRow() { let m = 0; for (const k of this._cells.keys()) m = Math.max(m, Number(k.split(":")[0])); return m; }
  getLastColumn() { let m = 0; for (const k of this._cells.keys()) m = Math.max(m, Number(k.split(":")[1])); return m; }
  getMaxRows() { return this._maxRows; }
  getRange(row, col, nr, nc) {
    if (typeof row === "string") throw new Error("A1 notation not supported in mock");
    return new Range(this, row, col, nr || 1, nc || 1);
  }
  getDataRange() { return new Range(this, 1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn())); }
  appendRow(vals) { const r = this.getLastRow() + 1; vals.forEach((v, i) => this._set(r, i + 1, v)); return this; }
  setFrozenRows(n) { this.frozen = n; return this; }
  setColumnWidth() { return this; }
  clear() { this._cells.clear(); return this; }
  // test helper
  rows() { return this.getDataRange().getValues(); }
}

class Spreadsheet {
  constructor() { this._sheets = []; this._tz = "Asia/Kolkata"; this._id = "sheet-" + crypto.randomUUID(); }
  getId() { return this._id; } getName() { return "Ask Liwa Data"; }
  getSheetByName(n) { return this._sheets.find((s) => s._name === n) || null; }
  insertSheet(n) { if (this.getSheetByName(n)) throw new Error("Sheet exists: " + n); const s = new Sheet(this, n); this._sheets.push(s); return s; }
  getSheets() { return this._sheets.slice(); }
  deleteSheet(s) { this._sheets = this._sheets.filter((x) => x !== s); }
  getSpreadsheetTimeZone() { return this._tz; }
  setSpreadsheetTimeZone(tz) { this._tz = tz; }
}

function formatDate(date, tz, pattern) {
  const parts = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "long", hourCycle: "h23" })
    .formatToParts(date).forEach((p) => (parts[p.type] = p.value));
  const monthLong = new Intl.DateTimeFormat("en-GB", { timeZone: tz, month: "long" }).format(date);
  return pattern.replace(/yyyy|MMMM|MM|dd|HH|mm|ss|EEEE|d/g, (t) => ({
    yyyy: parts.year, MMMM: monthLong, MM: parts.month, dd: parts.day, HH: parts.hour, mm: parts.minute, ss: parts.second,
    EEEE: parts.weekday, d: String(Number(parts.day))
  }[t]));
}

function createEnv(opts = {}) {
  const ss = new Spreadsheet();
  const props = {};
  const cache = new Map();
  const alerts = [];
  const fetches = [];
  let uiMode = opts.uiMode || "none";           // "none" = like running from the editor
  const prompts = [];
  const ui = {
    alert: (m) => { alerts.push(String(m)); },
    prompt: () => { const v = prompts.shift(); return { getSelectedButton: () => (v === null ? "CANCEL" : "OK"), getResponseText: () => v || "" }; },
    ButtonSet: { OK_CANCEL: "OK_CANCEL" }, Button: { OK: "OK", CANCEL: "CANCEL" },
    createMenu: () => { const m = { addItem: () => m, addSeparator: () => m, addToUi: () => m }; return m; }
  };
  const ctx = {
    console: { log() {}, warn() {}, error() {}, info() {} },
    Logger: { log() {} },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => (opts.noActive ? null : ss),
      getActive: () => ss,
      openById: (id) => { if (id !== ss._id) throw new Error("not found"); if (opts.openByIdFails) throw new Error("no permission"); return ss; },
      getUi: () => { if (uiMode === "none") throw new Error("Cannot call SpreadsheetApp.getUi() from this context."); return ui; },
      newDataValidation: () => {
        const rule = {};
        const b = { requireCheckbox: () => { rule.type = "checkbox"; return b; }, requireValueInList: (l) => { rule.type = "list"; rule.list = l; return b; }, setAllowInvalid: () => b, build: () => rule };
        return b;
      }
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: (k) => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({
      get: (k) => { const e = cache.get(k); if (!e || e.exp < Date.now()) return null; return e.v; },
      put: (k, v, s) => { if (String(v).length > 100000) throw new Error("Argument too large: value"); cache.set(k, { v: String(v), exp: Date.now() + (s || 600) * 1000 }); },
      getAll: (keys) => { const o = {}; keys.forEach((k) => { const e = cache.get(k); if (e && e.exp >= Date.now()) o[k] = e.v; }); return o; },
      putAll: (map, s) => { Object.keys(map).forEach((k) => { if (String(map[k]).length > 100000) throw new Error("Argument too large: value"); cache.set(k, { v: String(map[k]), exp: Date.now() + (s || 600) * 1000 }); }); },
      remove: (k) => cache.delete(k),
      removeAll: (keys) => keys.forEach((k) => cache.delete(k))
    }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    UrlFetchApp: {
      fetch: (url, o) => {
        fetches.push({ url, opts: o, body: o && o.payload ? JSON.parse(o.payload) : null });
        const handler = env.fetchHandler;
        if (!handler) throw new Error("No fetch handler in test");
        const r = handler(url, o, fetches.length);
        return { getResponseCode: () => r.code, getContentText: () => (typeof r.body === "string" ? r.body : JSON.stringify(r.body)) };
      }
    },
    ContentService: { MimeType: { JSON: "JSON" }, createTextOutput: (s) => { const o = { content: s, mime: null, setMimeType(m) { o.mime = m; return o; }, getContent: () => s }; return o; } },
    Utilities: {
      formatDate,
      getUuid: () => crypto.randomUUID(),
      DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
      computeDigest: (alg, str) => Array.from(crypto.createHash(alg).update(String(str), "utf8").digest()).map((b) => (b > 127 ? b - 256 : b))
    },
    ScriptApp: { getService: () => ({ getUrl: () => opts.webAppUrl || null }) },
    Date, Math, JSON
  };
  const env = {
    ss, props, cache, alerts, fetches, prompts, ctx, fetchHandler: null,
    setUiMode: (m) => { uiMode = m; },
    sheet: (n) => ss.getSheetByName(n),
    table: (n) => {
      const v = ss.getSheetByName(n).rows();
      const head = v[0];
      return v.slice(1).filter((r) => r.some((x) => x !== "" && x !== false)).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
    },
    get: (params) => JSON.parse(ctx.doGet({ parameter: params || {} }).getContent()),
    post: (body) => JSON.parse(ctx.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body), type: "text/plain" } }).getContent())
  };
  vm.createContext(ctx);
  const code = fs.readFileSync(path.join(__dirname, "..", "src", "backend", "Code.gs"), "utf8");
  vm.runInContext(code, ctx, { filename: "Code.gs" });
  return env;
}

/* A fake Gemini that answers like the real API */
function geminiReply(obj, extra) {
  return { code: 200, body: Object.assign({ candidates: [{ content: { parts: [{ text: typeof obj === "string" ? obj : JSON.stringify(obj) }], role: "model" }, finishReason: "STOP" }] }, extra || {}) };
}

module.exports = { createEnv, geminiReply, formatDate };
