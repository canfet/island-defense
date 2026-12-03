/**
 * 島嶼防線：本土保衛戰 後端（Google Apps Script）
 *
 * 這份程式要「綁在」Google 試算表上：打開試算表 → 擴充功能 → Apps Script → 貼上。
 * 第一次使用請執行 setup()，詳細步驟見 docs/DEPLOY.md。
 *
 * 存什麼：玩家帳號（暱稱＋4 位數密碼）、各關星等與最高分、每一局的遊玩紀錄、排行榜。
 *
 * 防濫用保護（被大量呼叫時盡量不碰試算表，先在快取層擋掉）：
 *  - 全站每分鐘請求上限；超過直接回 busy，不讀寫試算表
 *  - 排行榜與登入權杖都有快取，重複呼叫不會一直讀試算表
 *  - 註冊需要瀏覽器先做一小段運算（proof of work），且每小時有註冊上限
 *  - 同一個暱稱密碼錯 5 次鎖 15 分鐘；全站短時間錯太多次，暫停所有登入 5 分鐘
 *  - 每位玩家上傳成績有間隔與次數限制，分數必須跟遊戲規則算得出來的一致
 *  - 寫入用 tryLock：搶不到鎖就回 busy，不讓請求排隊卡死
 *  - 可設定邀請碼（INVITE_CODE）、一鍵暫停註冊（REGISTER_OPEN=0）或暫停寫入（MAINTENANCE=1）
 *  - 密碼加鹽、加密鑰（PEPPER）多次雜湊後才存，試算表裡看不到密碼
 */

const SHEETS = {
  users: { name: '帳號', headers: ['帳號ID', '暱稱', '暱稱索引', '鹽', '密碼雜湊', '建立時間', '最後登入', '第1關星等', '第2關星等', '第3關星等', '第1關最高分', '第2關最高分', '第3關最高分', '遊玩次數', '更新時間', '第4關星等', '第4關最高分'], text: 5 },
  sessions: { name: '登入紀錄', headers: ['權杖雜湊', '帳號ID', '建立時間', '到期時間'], text: 2 },
  plays: { name: '遊玩紀錄', headers: ['時間', '帳號ID', '暱稱', '關卡', '結果', '星等', '生物多樣性', '存活原生種', '分數', '遊戲秒數'], text: 3 },
};
const U = { id: 0, name: 1, key: 2, salt: 3, hash: 4, created: 5, last: 6, star1: 7, best1: 10, plays: 13, updated: 14 };
const UCOLS = 17;
const LEVELS = 4;
// 第 1～3 關的欄位在前面；第 4 關是後來加的，接在「更新時間」後面，舊資料不用搬
const SC = i => i < 3 ? U.star1 + i : 15;
const BC = i => i < 3 ? U.best1 + i : 16;
const ZEROS = () => Array.from({ length: LEVELS }, () => 0);

const LIMITS = {
  globalPerMin: 600,         // 全站每分鐘最多請求數
  registerPerHour: 40,       // 每小時最多註冊數（可用 REGISTER_PER_HOUR 覆蓋）
  loginFailPerName: 5,       // 同一暱稱連續錯幾次就鎖
  lockSeconds: 900,          // 鎖多久（秒）
  loginFailGlobalPerMin: 60, // 全站每分鐘登入失敗上限，超過暫停登入 5 分鐘
  resultGapSec: 30,          // 同一位玩家兩次上傳成績至少間隔幾秒
  resultPer10Min: 12,        // 每位玩家 10 分鐘內最多上傳幾次成績
  syncPer10Min: 10,          // 每位玩家 10 分鐘內最多同步幾次星等
  minWinSeconds: 120,        // 過關至少要玩幾秒（遊戲內時間）
  maxBodyChars: 4000,        // 單次請求大小上限
  maxPlayRows: 50000,        // 遊玩紀錄最多保留幾列，超過就不再記錄（帳號成績照常更新）
  sessionDays: 60,           // 登入有效天數
  powPrefix: '000',          // 註冊運算難度（0 越多越難）
  hashRounds: 300,           // 密碼雜湊次數
  boardCacheSec: 60,         // 排行榜快取秒數
  boardSize: 10,             // 排行榜顯示前幾名
  lockWaitMs: 5000,          // 等寫入鎖最多幾毫秒，等不到就回 busy
};

/* ================= 網址進入點 ================= */
function doGet(e) {
  return out_(route_({ action: 'ping' }));
}
function doPost(e) {
  let req;
  try {
    const body = (e && e.postData && e.postData.contents) || '';
    if (body.length > LIMITS.maxBodyChars) return out_(err_('too_big'));
    req = JSON.parse(body);
    if (!req || typeof req !== 'object' || Array.isArray(req)) return out_(err_('bad_request'));
  } catch (x) { return out_(err_('bad_request')); }
  return out_(route_(req));
}
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
const ok_ = (o) => Object.assign({ ok: true }, o || {});
const err_ = (code, extra) => Object.assign({ ok: false, error: code }, extra || {});

function route_(req) {
  try {
    if (!rateOk_('g', LIMITS.globalPerMin, 60)) return err_('busy');
    const p = props_();
    const writesOff = p.getProperty('MAINTENANCE') === '1';
    switch (String(req.action || '')) {
      case 'ping': return ok_({ service: 'island' });
      case 'config': return ok_({ inviteRequired: !!p.getProperty('INVITE_CODE'), powPrefix: LIMITS.powPrefix, registerOpen: p.getProperty('REGISTER_OPEN') !== '0' });
      case 'register': return writesOff ? err_('maintenance') : register_(req);
      case 'login': return login_(req);
      case 'load': return load_(req);
      case 'sync': return writesOff ? err_('maintenance') : sync_(req);
      case 'result': return writesOff ? err_('maintenance') : result_(req);
      case 'board': return ok_({ boards: board_() });
      case 'logout': return logout_(req);
      default: return err_('unknown_action');
    }
  } catch (x) {
    if (x && x.message === 'busy_lock') return err_('busy');
    console.error(x && x.stack || x);
    return err_('server');
  }
}

/* ================= 帳號 ================= */
function register_(r) {
  const p = props_();
  if (p.getProperty('REGISTER_OPEN') === '0') return err_('closed');
  const name = cleanName_(r.name); if (!name) return err_('bad_name');
  const pin = String(r.pin || ''); if (!/^\d{4}$/.test(pin)) return err_('bad_pin');
  const invite = p.getProperty('INVITE_CODE');
  if (invite && String(r.invite || '').trim() !== invite) return err_('bad_invite');

  // proof of work：瀏覽器必須先算出讓雜湊開頭為 000 的數字
  const ts = Number(r.ts), nonce = String(r.nonce || '');
  if (!ts || Math.abs(Date.now() - ts) > 10 * 60 * 1000 || !/^\d{1,8}$/.test(nonce)) return err_('bad_pow');
  if (sha256_(name + '|' + ts + '|' + nonce).indexOf(LIMITS.powPrefix) !== 0) return err_('bad_pow');
  const cache = CacheService.getScriptCache(), powKey = 'pow:' + sha256_(name + ts + nonce);
  if (cache.get(powKey)) return err_('bad_pow');
  cache.put(powKey, '1', 900);

  const perHour = Number(p.getProperty('REGISTER_PER_HOUR')) || LIMITS.registerPerHour;
  if (!rateOk_('reg', perHour, 3600)) return err_('busy_register');

  const key = name.toLowerCase();
  let id;
  withLock_(() => {
    const sh = sheet_('users');
    if (findRow_(sh, U.key, key)) { id = null; return; }
    id = 'u' + Utilities.getUuid().replace(/-/g, '').slice(0, 15);
    const salt = Utilities.getUuid(), now = new Date();
    sh.appendRow([id, name, key, salt, hashPin_(pin, salt), now, now, 0, 0, 0, 0, 0, 0, 0, now, 0, 0]);
  });
  if (!id) return err_('name_taken');
  return ok_({ token: newSession_(id), profile: { id: id, name: name }, stars: ZEROS(), best: ZEROS() });
}

function login_(r) {
  const name = cleanName_(r.name), pin = String(r.pin || '');
  if (!name || !/^\d{4}$/.test(pin)) return err_('bad_login', { left: 0 });
  const cache = CacheService.getScriptCache();
  if (cache.get('lockall')) return err_('busy');
  const key = name.toLowerCase(), fk = 'fail:' + sha256_(key);
  const fails = Number(cache.get(fk) || 0);
  if (fails >= LIMITS.loginFailPerName) return err_('locked');
  const sh = sheet_('users'), row = findRow_(sh, U.key, key);
  let v = null, good = false;
  if (row) { v = sh.getRange(row, 1, 1, UCOLS).getValues()[0]; good = hashPin_(pin, v[U.salt]) === v[U.hash]; }
  else hashPin_(pin, 'x'); // 讓「沒有這個人」和「密碼錯」花一樣的時間
  if (!good) {
    cache.put(fk, String(fails + 1), LIMITS.lockSeconds);
    if (!rateOk_('lf', LIMITS.loginFailGlobalPerMin, 60)) cache.put('lockall', '1', 300);
    return err_('bad_login', { left: LIMITS.loginFailPerName - fails - 1 });
  }
  cache.remove(fk);
  sh.getRange(row, U.last + 1).setValue(new Date());
  return ok_(Object.assign({ token: newSession_(v[U.id]) }, userPayload_(v)));
}

function load_(r) {
  const uid = auth_(r.token); if (!uid) return err_('auth');
  const sh = sheet_('users'), row = findRow_(sh, U.id, uid); if (!row) return err_('auth');
  return ok_(userPayload_(sh.getRange(row, 1, 1, UCOLS).getValues()[0]));
}

/** 把這台裝置上的星等同步上來（只會變多，不會變少）。最高分只能靠 result 上傳。 */
function sync_(r) {
  const uid = auth_(r.token); if (!uid) return err_('auth');
  if (!rateOk_('y:' + uid, LIMITS.syncPer10Min, 600)) return err_('slow_down');
  if (!Array.isArray(r.stars)) return err_('bad_data');
  const want = ZEROS().map((_, i) => clampInt_(r.stars[i], 0, 3, 0));
  let payload;
  withLock_(() => {
    const sh = sheet_('users'), row = findRow_(sh, U.id, uid); if (!row) return;
    const v = sh.getRange(row, 1, 1, UCOLS).getValues()[0];
    const merged = want.map((w, i) => Math.max(Number(v[SC(i)]) || 0, w));
    // 不能跳關：前一關沒有星，後一關也不能有
    for (let i = 1; i < LEVELS; i++) if (!merged[i - 1]) merged[i] = 0;
    merged.forEach((s, i) => { if ((Number(v[SC(i)]) || 0) !== s) sh.getRange(row, SC(i) + 1).setValue(s); v[SC(i)] = s; });
    payload = userPayload_(v);
  });
  return payload ? ok_(payload) : err_('auth');
}

/** 上傳一局的成績。分數一定要跟遊戲規則算出來的一樣，否則拒收。 */
function result_(r) {
  const uid = auth_(r.token); if (!uid) return err_('auth');
  const g = checkResult_(r); if (!g) return err_('bad_result');
  const cache = CacheService.getScriptCache(), gapKey = 'gap:' + uid;
  if (cache.get(gapKey)) return err_('slow_down');
  if (!rateOk_('r:' + uid, LIMITS.resultPer10Min, 600)) return err_('slow_down');
  cache.put(gapKey, '1', LIMITS.resultGapSec);

  let payload = null, locked = false;
  withLock_(() => {
    const sh = sheet_('users'), row = findRow_(sh, U.id, uid); if (!row) return;
    const v = sh.getRange(row, 1, 1, UCOLS).getValues()[0];
    const i = g.level - 1;
    if (i > 0 && !(Number(v[SC(i - 1)]) > 0)) { locked = true; return; }
    const stars = Math.max(Number(v[SC(i)]) || 0, g.stars);
    const best = g.win ? Math.max(Number(v[BC(i)]) || 0, g.score) : (Number(v[BC(i)]) || 0);
    const plays = (Number(v[U.plays]) || 0) + 1, now = new Date();
    sh.getRange(row, SC(i) + 1).setValue(stars);
    sh.getRange(row, BC(i) + 1).setValue(best);
    sh.getRange(row, U.plays + 1, 1, 2).setValues([[plays, now]]);
    v[SC(i)] = stars; v[BC(i)] = best; v[U.plays] = plays;
    const ps = sheet_('plays');
    if (ps.getLastRow() < LIMITS.maxPlayRows) ps.appendRow([now, uid, v[U.name], g.level, g.win ? '過關' : '失敗', g.stars, g.bio, g.alive, g.score, g.dur]);
    payload = userPayload_(v);
  });
  if (locked) return err_('level_locked');
  if (!payload) return err_('auth');
  return ok_(payload);
}
function checkResult_(r) {
  const int = (x, lo, hi) => { x = Number(x); return Number.isInteger(x) && x >= lo && x <= hi ? x : null; };
  const level = int(r.level, 1, LEVELS), bio = int(r.bio, 0, 100), alive = int(r.alive, 0, 45);
  const score = int(r.score, 0, 100000), stars = int(r.stars, 0, 3), dur = int(r.dur, 5, 7200);
  const win = r.win === true;
  if ([level, bio, alive, score, stars, dur].some(x => x === null)) return null;
  if (score !== bio * 10 + alive * 50) return null;
  const expect = win ? (bio >= 90 ? 3 : bio >= 75 ? 2 : bio >= 60 ? 1 : -1) : 0;
  if (expect < 0 || stars !== expect) return null;
  if (win && dur < LIMITS.minWinSeconds) return null;
  return { level: level, bio: bio, alive: alive, score: score, stars: stars, dur: dur, win: win };
}

function logout_(r) {
  const t = String(r.token || ''); if (!/^[0-9a-f]{64}$/.test(t)) return ok_();
  const h = sha256_(t);
  CacheService.getScriptCache().remove('tok:' + h);
  withLock_(() => { const sh = sheet_('sessions'), row = findRow_(sh, 0, h); if (row) sh.deleteRow(row); });
  return ok_();
}

function userPayload_(v) {
  const n = i => Number(v[i]) || 0;
  return { profile: { id: v[U.id], name: v[U.name] }, stars: ZEROS().map((_, i) => n(SC(i))), best: ZEROS().map((_, i) => n(BC(i))) };
}

/* ================= 排行榜 ================= */
function board_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('board');
  if (hit) return JSON.parse(hit);
  const sh = sheet_('users'), n = sh.getLastRow() - 1, boards = ZEROS().map(() => []);
  if (n > 0) {
    const vals = sh.getRange(2, 1, n, UCOLS).getValues();
    for (let i = 0; i < LEVELS; i++) {
      boards[i] = vals.filter(v => Number(v[BC(i)]) > 0)
        .map(v => ({ name: String(v[U.name]), score: Number(v[BC(i)]), stars: Number(v[SC(i)]) || 0 }))
        .sort((a, b) => b.score - a.score).slice(0, LIMITS.boardSize);
    }
  }
  cache.put('board', JSON.stringify(boards), LIMITS.boardCacheSec);
  return boards;
}

/* ================= 登入權杖 ================= */
function newSession_(uid) {
  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  const h = sha256_(token), now = new Date();
  withLock_(() => sheet_('sessions').appendRow([h, uid, now, new Date(now.getTime() + LIMITS.sessionDays * 864e5)]));
  CacheService.getScriptCache().put('tok:' + h, uid, 21600);
  return token;
}
function auth_(token) {
  token = String(token || ''); if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const h = sha256_(token), cache = CacheService.getScriptCache(), hit = cache.get('tok:' + h);
  if (hit) return hit;
  // 查不到的權杖也記在快取，避免有人拿假權杖一直查試算表
  if (cache.get('badtok:' + h)) return null;
  const sh = sheet_('sessions'), row = findRow_(sh, 0, h);
  if (!row) { cache.put('badtok:' + h, '1', 600); return null; }
  const v = sh.getRange(row, 1, 1, 4).getValues()[0];
  if (new Date(v[3]) < new Date()) return null;
  cache.put('tok:' + h, v[1], 21600);
  return v[1];
}

/* ================= 共用小工具 ================= */
function cleanName_(s) {
  s = String(s || '').trim().replace(/\s+/g, ' ');
  if (s.length < 1 || s.length > 12) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(s)) return null; // 開頭不能是 = + - @，避免被試算表當成公式
  return s;
}
function clampInt_(x, lo, hi, dflt) { x = Math.floor(Number(x)); return isFinite(x) ? Math.max(lo, Math.min(hi, x)) : dflt; }
function props_() { return PropertiesService.getScriptProperties(); }
function sheet_(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS[key].name);
  if (!sh) throw new Error('找不到工作表「' + SHEETS[key].name + '」，請先執行 setup()');
  return sh;
}
function findRow_(sh, col, val) {
  const last = sh.getLastRow(); if (last < 2) return 0;
  const f = sh.getRange(2, col + 1, last - 1, 1).createTextFinder(String(val)).matchEntireCell(true).matchCase(true).findNext();
  return f ? f.getRow() : 0;
}
function withLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(LIMITS.lockWaitMs)) throw new Error('busy_lock');
  try { return fn(); } finally { lock.releaseLock(); }
}
function sha256_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function hashPin_(pin, salt) {
  const pepper = props_().getProperty('PEPPER') || '';
  let h = salt + ':' + pin;
  for (let i = 0; i < LIMITS.hashRounds; i++) h = sha256_(h + pepper);
  return h;
}
function rateOk_(key, limit, windowSec) {
  const cache = CacheService.getScriptCache();
  const k = 'rl:' + key + ':' + Math.floor(Date.now() / 1000 / windowSec);
  const n = Number(cache.get(k) || 0) + 1;
  cache.put(k, String(n), windowSec + 5);
  return n <= limit;
}

/* ================= 管理功能（在編輯器或試算表選單執行） ================= */

/** 第一次使用：建立工作表、產生密鑰。可以重複執行，不會刪資料。 */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從試算表的「擴充功能 > Apps Script」開啟這份程式再執行。');
  Object.keys(SHEETS).forEach(k => {
    const def = SHEETS[k];
    const sh = ss.getSheetByName(def.name) || ss.insertSheet(def.name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold').setBackground('#D9F2E1');
      sh.setFrozenRows(1);
    } else if (sh.getLastColumn() < def.headers.length) {
      // 舊版試算表：補上新增的欄位標題（例如第 4 關），原本的資料不動
      sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold').setBackground('#D9F2E1');
    }
    sh.getRange(2, 1, sh.getMaxRows() - 1, def.text).setNumberFormat('@');
  });
  const p = props_();
  if (!p.getProperty('PEPPER')) p.setProperty('PEPPER', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  if (!p.getProperty('SITE_URL')) p.setProperty('SITE_URL', 'https://canfet.github.io/island-defense');
  const first = ss.getSheets()[0];
  if (Object.keys(SHEETS).every(k => SHEETS[k].name !== first.getName()) && first.getLastRow() === 0 && ss.getSheets().length > 3) ss.deleteSheet(first);
  console.log('完成！接下來請按「部署 > 新增部署作業」，類型選「網頁應用程式」。');
}

/** 刪除已過期的登入紀錄（可以設定每週自動執行）。 */
function cleanupSessions() {
  const sh = sheet_('sessions'), n = sh.getLastRow() - 1; if (n < 1) return;
  const now = new Date(), vals = sh.getRange(2, 4, n, 1).getValues();
  for (let i = n - 1; i >= 0; i--) if (new Date(vals[i][0]) < now) sh.deleteRow(i + 2);
}

/* ---- 試算表選單 ---- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('島嶼防線')
    .addItem('產生連線連結與 QR 碼', 'menuConnect_')
    .addItem('重設玩家密碼', 'menuResetPin_')
    .addItem('設定邀請碼', 'menuInvite_')
    .addItem('暫停／開放註冊', 'menuToggleRegister_')
    .addItem('立即更新排行榜', 'menuClearBoard_')
    .addSeparator()
    .addItem('清除過期登入紀錄', 'cleanupSessions')
    .addToUi();
}
function menuConnect_() {
  const ui = SpreadsheetApp.getUi(), p = props_();
  let url = p.getProperty('API_URL') || '';
  const ask = ui.prompt('連線連結', (url ? '目前的網頁應用程式網址：\n' + url + '\n\n要換網址請貼上新的；不用換直接按確定。' : '請貼上「部署」後拿到的網頁應用程式網址（結尾是 /exec）：'), ui.ButtonSet.OK_CANCEL);
  if (ask.getSelectedButton() !== ui.Button.OK) return;
  const typed = ask.getResponseText().trim();
  if (typed) url = typed;
  const m = url.match(/^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]+)\/exec$/);
  if (!m) return ui.alert('網址格式不對，要是 https://script.google.com/macros/s/…/exec');
  p.setProperty('API_URL', url);
  const invite = p.getProperty('INVITE_CODE') || '';
  // 用 ?c= 而不是 #c=：iPhone「加入主畫面」會保留網址參數，主畫面 App 才連得上
  const link = p.getProperty('SITE_URL') + '/?c=' + m[1] + (invite ? '&i=' + encodeURIComponent(invite) : '');
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;text-align:center">' +
    '<p>把這個連結或 QR 碼分享給玩家。每台裝置打開一次就會記住連線。</p>' +
    '<div id="qr" style="display:inline-block"></div>' +
    '<p><b>連線連結</b></p><textarea readonly style="width:100%;height:64px">' + link + '</textarea>' +
    '<p><b>連線碼</b>（不能掃碼時手動輸入）</p><textarea readonly style="width:100%;height:48px">' + m[1] + '</textarea>' +
    (invite ? '<p style="font-size:13px">這個連結<b>已經包含邀請碼</b>，掃描後註冊不用再輸入。換邀請碼後請重新產生連結。</p>' : '<p style="font-size:13px">目前沒有設定邀請碼。設定後再產生一次，連結會自動帶入邀請碼。</p>') +
    '<p style="color:#a33;font-size:12px">請只分享給要參加的玩家，不要貼在公開的網站或社群。</p></div>' +
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>' +
    '<script>new QRCode(document.getElementById("qr"),{text:' + JSON.stringify(link) + ',width:220,height:220});</script>'
  ).setWidth(420).setHeight(560);
  ui.showModalDialog(html, '島嶼防線連線連結');
}
function menuResetPin_() {
  const ui = SpreadsheetApp.getUi();
  const a = ui.prompt('重設密碼', '請輸入玩家的暱稱：', ui.ButtonSet.OK_CANCEL); if (a.getSelectedButton() !== ui.Button.OK) return;
  const name = cleanName_(a.getResponseText()); if (!name) return ui.alert('暱稱格式不對。');
  const sh = sheet_('users'), row = findRow_(sh, U.key, name.toLowerCase()); if (!row) return ui.alert('找不到「' + name + '」。');
  const b = ui.prompt('重設密碼', '請輸入新的 4 位數密碼：', ui.ButtonSet.OK_CANCEL); if (b.getSelectedButton() !== ui.Button.OK) return;
  const pin = b.getResponseText().trim(); if (!/^\d{4}$/.test(pin)) return ui.alert('密碼要剛好 4 個數字。');
  const salt = Utilities.getUuid();
  sh.getRange(row, U.salt + 1, 1, 2).setValues([[salt, hashPin_(pin, salt)]]);
  CacheService.getScriptCache().remove('fail:' + sha256_(name.toLowerCase()));
  ui.alert('「' + name + '」的密碼已重設。');
}
function menuInvite_() {
  const ui = SpreadsheetApp.getUi(), p = props_(), cur = p.getProperty('INVITE_CODE') || '（目前沒有）';
  const a = ui.prompt('邀請碼', '目前：' + cur + '\n輸入新的邀請碼；留空按確定＝取消邀請碼（任何人都能註冊）。', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  const v = a.getResponseText().trim();
  if (v) p.setProperty('INVITE_CODE', v); else p.deleteProperty('INVITE_CODE');
  ui.alert(v ? '已設定邀請碼：' + v + '\n\n請重新按「產生連線連結與 QR 碼」，新的連結會自動帶入這個邀請碼。' : '已取消邀請碼。');
}
function menuToggleRegister_() {
  const p = props_(), closed = p.getProperty('REGISTER_OPEN') === '0';
  p.setProperty('REGISTER_OPEN', closed ? '1' : '0');
  SpreadsheetApp.getUi().alert(closed ? '已開放註冊。' : '已暫停註冊，已有帳號的玩家仍可登入。');
}
function menuClearBoard_() {
  CacheService.getScriptCache().remove('board');
  SpreadsheetApp.getUi().alert('完成！排行榜會在下一次打開時重新計算。');
}
