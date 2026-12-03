import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadBackend } from './gas-harness.mjs';

const reg = (B, name = '小明', pin = '1234', extra = {}) => B.post({ action: 'register', name, pin, ...B.pow(name), ...extra });
const win = (level, bio = 92, alive = 10) => ({ level, win: true, bio, alive, score: bio * 10 + alive * 50, stars: bio >= 90 ? 3 : bio >= 75 ? 2 : 1, dur: 180 });

test('setup 建立三個工作表，並移除空白的預設工作表', () => {
  const B = loadBackend();
  assert.deepEqual(Object.keys(B.books).sort(), ['帳號', '登入紀錄', '遊玩紀錄'].sort());
  assert.ok(B.props.PEPPER && B.props.PEPPER.length >= 32);
});

test('ping 與 config', () => {
  const B = loadBackend();
  assert.equal(B.post({ action: 'ping' }).service, 'island');
  const c = B.post({ action: 'config' });
  assert.equal(c.ok, true); assert.equal(c.inviteRequired, false);
});

test('註冊、登入、讀取進度；密碼不會以明文存在試算表', () => {
  const B = loadBackend();
  const r = reg(B);
  assert.equal(r.ok, true); assert.match(r.token, /^[0-9a-f]{64}$/);
  const row = B.books['帳號'].rows[1];
  assert.ok(!row.includes('1234'));
  B.tick(1000);
  assert.equal(reg(B).error, 'name_taken');
  const l = B.post({ action: 'login', name: '小明', pin: '1234' });
  assert.equal(l.ok, true); assert.deepEqual(l.stars, [0, 0, 0, 0]);
  assert.equal(B.post({ action: 'load', token: l.token }).profile.name, '小明');
});

test('註冊需要正確的 proof of work，同一組不能重複用', () => {
  const B = loadBackend();
  assert.equal(B.post({ action: 'register', name: 'a', pin: '1111', ts: Date.now(), nonce: '1' }).error, 'bad_pow');
  const p = B.pow('b');
  assert.equal(B.post({ action: 'register', name: 'b', pin: '1111', ...p }).ok, true);
  assert.equal(B.post({ action: 'register', name: 'b', pin: '1111', ...p }).error, 'bad_pow');
});

test('暱稱不能用公式開頭，密碼要 4 位數', () => {
  const B = loadBackend();
  assert.equal(reg(B, '=HYPERLINK("x")').error, 'bad_name');
  assert.equal(reg(B, '小華', '12a4').error, 'bad_pin');
});

test('邀請碼與暫停註冊', () => {
  const B = loadBackend();
  B.props.INVITE_CODE = 'tiger';
  assert.equal(reg(B, '甲').error, 'bad_invite');
  assert.equal(reg(B, '甲', '1234', { invite: 'tiger' }).ok, true);
  B.props.REGISTER_OPEN = '0';
  assert.equal(reg(B, '乙', '1234', { invite: 'tiger' }).error, 'closed');
});

test('同一暱稱密碼錯 5 次就鎖住', () => {
  const B = loadBackend();
  reg(B);
  for (let i = 0; i < 5; i++) assert.equal(B.post({ action: 'login', name: '小明', pin: '0000' }).error, 'bad_login');
  assert.equal(B.post({ action: 'login', name: '小明', pin: '1234' }).error, 'locked');
});

test('上傳成績：更新星等、最高分、遊玩紀錄', () => {
  const B = loadBackend();
  const t = reg(B).token;
  const r = B.post({ action: 'result', token: t, ...win(1) });
  assert.equal(r.ok, true); assert.deepEqual(r.stars, [3, 0, 0, 0]); assert.equal(r.best[0], 1420);
  assert.equal(B.books['遊玩紀錄'].rows.length, 2);
});

test('分數或星等對不上規則就拒收', () => {
  const B = loadBackend();
  const t = reg(B).token;
  assert.equal(B.post({ action: 'result', token: t, ...win(1), score: 99999 }).error, 'bad_result');
  assert.equal(B.post({ action: 'result', token: t, ...win(1), stars: 3, bio: 70, score: 700 + 500 }).error, 'bad_result');
  assert.equal(B.post({ action: 'result', token: t, ...win(1), dur: 30 }).error, 'bad_result');
  assert.equal(B.post({ action: 'result', token: t, ...win(1), alive: 999, score: 920 + 999 * 50 }).error, 'bad_result');
});

test('不能跳關上傳成績', () => {
  const B = loadBackend();
  const t = reg(B).token;
  assert.equal(B.post({ action: 'result', token: t, ...win(3) }).error, 'level_locked');
});

test('上傳太快會被擋，間隔過後可以再傳', () => {
  const B = loadBackend();
  const t = reg(B).token;
  assert.equal(B.post({ action: 'result', token: t, ...win(1) }).ok, true);
  assert.equal(B.post({ action: 'result', token: t, ...win(1) }).error, 'slow_down');
  B.tick(31000);
  assert.equal(B.post({ action: 'result', token: t, ...win(1, 80) }).ok, true);
});

test('排行榜只列過關最高分，並有快取', () => {
  const B = loadBackend();
  const a = reg(B, '阿虎').token, b = reg(B, '小鵲').token;
  B.post({ action: 'result', token: a, ...win(1, 95, 12) });
  B.post({ action: 'result', token: b, ...win(1, 80, 8) });
  const r = B.post({ action: 'board' });
  assert.deepEqual(r.boards[0].map((x) => x.name), ['阿虎', '小鵲']);
  B.books['帳號'].rows[1][1] = '改名';
  assert.equal(B.post({ action: 'board' }).boards[0][0].name, '阿虎');
});

test('sync 只會讓星等變多，且不能跳關', () => {
  const B = loadBackend();
  const t = reg(B).token;
  assert.deepEqual(B.post({ action: 'sync', token: t, stars: [2, 0, 3, 1] }).stars, [2, 0, 0, 0]);
  assert.deepEqual(B.post({ action: 'sync', token: t, stars: [1, 1, 0] }).stars, [2, 1, 0, 0]);
});

test('假權杖查一次後就被快取擋下', () => {
  const B = loadBackend();
  const fake = 'a'.repeat(64);
  assert.equal(B.post({ action: 'load', token: fake }).error, 'auth');
  B.books['登入紀錄'].getLastRow = () => { throw new Error('不應該再讀試算表'); };
  assert.equal(B.post({ action: 'load', token: fake }).error, 'auth');
});

test('全站每分鐘超過上限就回 busy，下一分鐘恢復', () => {
  const B = loadBackend();
  B.tick(60000 - (Date.now() % 60000));
  let busy = 0;
  for (let i = 0; i < 650; i++) if (B.post({ action: 'ping' }).error === 'busy') busy++;
  assert.equal(busy, 50);
  B.tick(61000);
  assert.equal(B.post({ action: 'ping' }).ok, true);
});

test('太大的請求、壞掉的 JSON、維護模式', () => {
  const B = loadBackend();
  assert.equal(B.post('x'.repeat(5000)).error, 'too_big');
  assert.equal(B.post('{bad').error, 'bad_request');
  const t = reg(B).token;
  B.props.MAINTENANCE = '1';
  assert.equal(B.post({ action: 'result', token: t, ...win(1) }).error, 'maintenance');
});

test('寫入鎖搶不到時回 busy，不會卡住', () => {
  const B = loadBackend({ lockFails: true });
  assert.equal(reg(B).error, 'busy');
});

test('第 4 關：成績存在新加的欄位，排行榜有 4 個分頁', () => {
  const B = loadBackend();
  const t = reg(B).token;
  for (let lv = 1; lv <= 4; lv++) { const r = B.post({ action: 'result', token: t, ...win(lv) }); assert.equal(r.ok, true, 'level ' + lv); B.tick(31000); }
  const row = B.books['帳號'].rows[1];
  assert.equal(row[15], 3); assert.equal(row[16], 1420);
  const l = B.post({ action: 'login', name: '小明', pin: '1234' });
  assert.deepEqual(l.stars, [3, 3, 3, 3]); assert.equal(l.best[3], 1420);
  B.tick(61000);
  const b = B.post({ action: 'board' });
  assert.equal(b.boards.length, 4); assert.equal(b.boards[3][0].score, 1420);
});

test('舊版試算表（只有 15 欄）跑 setup 會補上第 4 關的欄位，舊帳號照常使用', () => {
  const B = loadBackend();
  const t = reg(B).token;
  const sh = B.books['帳號'];
  sh.rows[0] = sh.rows[0].slice(0, 15); sh.rows[1] = sh.rows[1].slice(0, 15);
  B.ctx.setup();
  assert.equal(sh.rows[0][15], '第4關星等'); assert.equal(sh.rows[0][16], '第4關最高分');
  assert.equal(sh.rows[1][1], '小明');
  assert.deepEqual(B.post({ action: 'load', token: t }).stars, [0, 0, 0, 0]);
});
