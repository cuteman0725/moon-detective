/* 一年級「寫字考卷」（g1/paper/）從頭寫到尾的檢查。要先安裝 playwright（看 tests/README.md）：
     node tests/check-g1-paper.js
   開真的瀏覽器：第一格先亂畫（不能過）→ 寫對 → 一格一格寫完（平板故意寫錯一格）→ 批改 → 再寫一次 → 合照 →
   隔天再打開 → 回一年級首頁看大牌子上有沒有他寫的字。
     1. 走得到合照，沒有程式錯誤、沒有超出畫面、沒有連到外面
     2. 亂畫不會過；寫錯的那一格一定會請他再寫一次
     3. 每個國字都有注音；只寫 g1: 開頭的紀錄；寫完有記到 g1:days（全家罐）
   有問題會列出來，並且用非 0 結束。 */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), problems = [];
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };

function serve() {
  const srv = http.createServer((req, res) => {
    let f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(ROOT) !== 0) { res.writeHead(403); res.end(); return; }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
    fs.readFile(f, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(buf); });
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

/* 在頁面裡面跑：找到現在可以寫的那一格，寫進去（o.mess＝亂畫、o.wrong＝寫成別的字）。回傳寫了什麼；沒有格子就回傳空字串 */
function writeOne(o) {
  const p = Pad.list().filter(p => p.o.want && p.empty() && !p.locked && p.cv.getClientRects().length)[0]; if (!p) return '';
  const digit = c => HW.SYM[c][0].split('|').map(t => t.trim().split(/\s+/).map(q => q.split(',').map(Number))), glyph = c => HW.std[c] ? HW.std[c] : HW.SYM[c] ? digit(c) : [];
  let t = String(p.o.want), S = [];
  if (o.mess) S = [[[10, 10], [80, 70], [20, 60], [70, 15], [25, 80], [85, 30], [15, 35], [75, 85]]];
  else {
    if (o.wrong) t = /\d/.test(t) ? String((+t + 1) % 10) : t === '手' ? '也' : '手';
    const cs = [...t], K = 100 / Math.max(p.w, p.h), w = p.w * K, h = p.h * K, cw = Math.min(w / cs.length, h * 0.9), z = cw * 0.78;
    cs.forEach((c, j) => glyph(c).forEach(s => S.push(s.map(a => [(w - cw * cs.length) / 2 + j * cw + (cw - z) / 2 + a[0] * z / 100, (h - z) / 2 + a[1] * z / 100]))));
  }
  S.forEach(s => { if (!p.cv.isConnected || p.locked) return; p.load(Pad.pack(p.strokes().concat([s]), true)); if (p.o.onStroke) p.o.onStroke(p, p.S.length - 1, p.S[p.S.length - 1]); });
  p.el.classList.add('has'); if (p.o.onIdle) p.o.onIdle(p); return o.mess ? '亂畫' : t;
}

async function run(browser, base, name, width, wrong) {
  const bad = why => { const s = name + '：' + why; if (problems.indexOf(s) < 0) { problems.push(s); console.log('  ✗ ' + s); } };
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 780 : 1106 }, timezoneId: 'Asia/Taipei', locale: 'zh-TW', hasTouch: true }), page = await ctx.newPage(); page.setDefaultTimeout(9000);
  page.on('pageerror', e => bad('程式錯誤 ' + e.message.slice(0, 140))); page.on('console', m => { if (m.type() === 'error') bad('console ' + m.text().slice(0, 140)); });
  page.on('request', r => { const u = r.url(); if (u.indexOf(base) !== 0 && !/^(data|blob|about):/.test(u)) bad('連到外面 ' + u.slice(0, 80)); });
  const look = async w => { const r = await page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, m: G1.missing().slice(0, 5).map(t => typeof t === 'string' ? t : JSON.stringify(t).slice(0, 40)) })); if (r.x > 1) bad(w + '：畫面比螢幕寬 ' + r.x); if (r.m.length) bad(w + '：沒有注音的國字 ' + r.m.join('、')); };
  const state = () => page.evaluate(() => __g1paper.state());

  await page.goto(base + 'g1/paper/'); if (!await page.evaluate(() => !!window.__g1paper)) { bad('找不到測試用的入口 window.__g1paper'); await ctx.close(); return; }
  await page.waitForFunction(() => Pad.list().some(p => p.o.want && p.empty() && !p.locked && p.cv.getClientRects().length), null, { timeout: 15000 });
  // 第一格亂畫：不能過
  await page.evaluate(writeOne, { mess: true }); await page.waitForTimeout(2500); if (await state() !== 'hello') bad('第一格亂畫也過了'); await page.evaluate(() => Pad.list().forEach(p => { if (p.o.want && !p.locked && !p.empty()) p.clear(); }));
  let n = 0, left = wrong, end = false; const been = {}, t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const s = await state(); been[s] = 1; await look(s); if (s === 'end') { end = true; break; }
    const now = left > 0 && s === 'write' && n % 2 === 1, t = await page.evaluate(writeOne, { wrong: now }); if (t) { n++; if (now) left--; await page.waitForTimeout(500); continue; }
    const did = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-next]')].filter(x => !x.disabled && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').pop(); if (b) b.click(); return !!b; });
    await page.waitForTimeout(did ? 600 : 350);
  }
  if (!end) { bad('120 秒內走不到合照（停在 ' + await state() + '，走過 ' + Object.keys(been).join('→') + '）'); await ctx.close(); return; }
  if (wrong && !been.fix) bad('故意寫錯一格，卻沒有請他再寫一次');
  await page.waitForTimeout(1500);
  const rec = await page.evaluate(() => ({ keys: Object.keys(localStorage), o: JSON.parse(localStorage.getItem('g1:paper') || '{}'), days: JSON.parse(localStorage.getItem('g1:days') || '{}') }));
  const odd = rec.keys.filter(k => k.indexOf('g1:') !== 0); if (odd.length) bad('寫了不該寫的紀錄：' + odd.join('、')); if (!rec.o.cap || !Object.keys(rec.o.team || {}).length) bad('沒有存到他寫的字'); if (!Object.keys(rec.days).length) bad('寫完沒有記到 g1:days（全家罐）');
  // 隔天：桌上有他寫的字；一年級首頁的大牌子上也有
  await ctx.addInitScript(() => { const D = Date, day = 864e5; function N() { return arguments.length ? new (Function.prototype.bind.apply(D, [null].concat([].slice.call(arguments))))() : new D(D.now() + day); } N.prototype = D.prototype; N.now = () => D.now() + day; N.UTC = D.UTC; N.parse = D.parse; window.Date = N; });
  await page.reload(); await page.waitForTimeout(1200); await look('隔天'); if (await state() !== 'home') bad('隔天打開不是在桌上（' + await state() + '）');
  await page.goto(base + 'g1/'); await page.waitForTimeout(700); await look('一年級首頁'); const pals = await page.evaluate(() => document.querySelectorAll('#paperBanner .pf svg').length); if (pals < 2) bad('一年級首頁的大牌子上沒有他寫的字');
  console.log('  ' + name + '：寫了 ' + n + ' 格，' + Object.keys(been).join('→') + '，' + ((Date.now() - t0) / 1000).toFixed(0) + ' 秒');
  await ctx.close();
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/', browser = await chromium.launch();
  console.log('一年級寫字考卷：從頭寫到尾');
  try {
    await Promise.all([['平板', 820, 1], ['手機', 390, 0]].map(r => run(browser, base, r[0], r[1], r[2]).catch(e => { problems.push(r[0]); console.log('  ✗ ' + r[0] + '：' + e.message.split('\n')[0]); })));
  } finally { await browser.close(); srv.close(); }
  if (problems.length) { console.log('\n✗ 找到 ' + problems.length + ' 個問題（上面有列）'); process.exit(1); }
  console.log('✓ 一年級寫字考卷檢查通過');
})().catch(e => { console.log('✗ 檢查程式自己出錯：' + e.message); process.exit(1); });
