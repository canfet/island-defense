// 在 Node 裡載入 apps-script/Code.gs，用假的 Google 服務（試算表、快取、鎖）取代真的。
import vm from 'node:vm';
import fs from 'node:fs';
import crypto from 'node:crypto';

export function loadBackend(opts = {}) {
  const books = {};
  const props = {};
  const cache = {};
  let now = opts.now || Date.now();
  const mkSheet = (name) => {
    const rows = [];
    const range = (r, c, nr = 1, nc = 1) => ({
      getValues: () => rows.slice(r - 1, r - 1 + nr).map((x) => { const o = []; for (let j = 0; j < nc; j++) o.push(x[c - 1 + j] ?? ''); return o; }),
      setValues(v) { v.forEach((row, i) => { rows[r - 1 + i] = rows[r - 1 + i] || []; row.forEach((x, j) => { rows[r - 1 + i][c - 1 + j] = x; }); }); return this; },
      setValue(v) { rows[r - 1] = rows[r - 1] || []; rows[r - 1][c - 1] = v; return this; },
      setFontWeight() { return this; }, setBackground() { return this; }, setNumberFormat() { return this; },
      createTextFinder: (h) => ({
        matchEntireCell() { return this; }, matchCase() { return this; },
        findNext() { for (let i = r - 1; i < r - 1 + nr; i++) if (rows[i] && String(rows[i][c - 1]) === h) return { getRow: () => i + 1 }; return null; },
      }),
    });
    return { name, rows, getLastRow: () => rows.length, getLastColumn: () => rows.reduce((m, x) => Math.max(m, x ? x.length : 0), 0), getMaxRows: () => Math.max(1000, rows.length), getRange: range,
      appendRow: (a) => rows.push(a.slice()), deleteRow: (r) => rows.splice(r - 1, 1), setFrozenRows() {}, getName: () => name };
  };
  const ss = {
    getSheetByName: (n) => books[n] || null,
    insertSheet: (n) => (books[n] = mkSheet(n)),
    getSheets: () => Object.values(books),
    deleteSheet: (s) => { delete books[s.getName()]; },
  };
  const ctx = {
    console: { log() {}, error: (...a) => console.error(...a) }, JSON, Math, Number, String, Array, Error, Object, isFinite,
    Date: class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({
      get: (k) => (cache[k] && cache[k].exp > now ? cache[k].v : null),
      put: (k, v, ttl = 600) => { cache[k] = { v: String(v), exp: now + ttl * 1000 }; },
      remove: (k) => { delete cache[k]; },
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => (opts.lockFails ? false : true), releaseLock() {} }) },
    ContentService: { createTextOutput: (s) => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 1 } },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      computeDigest: (a, s) => [...crypto.createHash('sha256').update(s, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), ctx);
  ss.getSheetByName('x');
  books['工作表1'] = mkSheet('工作表1');
  ctx.setup();
  const post = (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } }).s);
  const pow = (name, prefix = '000') => {
    const ts = now;
    for (let n = 0; ; n++) { const h = crypto.createHash('sha256').update(`${name}|${ts}|${n}`, 'utf8').digest('hex'); if (h.startsWith(prefix)) return { ts, nonce: String(n) }; }
  };
  return { ctx, books, props, cache, post, pow, tick: (ms) => { now += ms; } };
}
