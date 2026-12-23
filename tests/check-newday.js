/* 平板沒關網頁、隔天再打開（review/newday.js）的檢查。要先安裝 playwright（看 tests/README.md）：
     node tests/check-newday.js
   每一頁都試：看不見 → 換一天 → 看得見。
     1. 停在首頁的，隔天回來要自己重新打開；同一天切出去再回來，不可以重新打開
     2. 從別頁按「上一頁」回來，畫面要是新的
     3. 別的分頁改過紀錄，要重新打開（不然會把新的紀錄蓋掉）
     4. 正在寫考卷、正在複習的時候，隔天回來也不可以打斷；寫的字要還在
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
/* 頁面裡的日期可以往後撥（window.__shift 天）；「看不看得見」也由我們決定 */
const CLOCK = `(() => { const RD = Date, base = ${Date.UTC(2026, 11, 22, 11)} - RD.now(); let sh = 0; class D extends RD { constructor(...a) { if (a.length) super(...a); else super(D.now()); } static now() { return RD.now() + base + sh * 864e5; } } D.UTC = RD.UTC; D.parse = RD.parse; window.Date = D;
  let hid = false; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => hid ? 'hidden' : 'visible' });
  window.__see = v => { hid = !v; document.dispatchEvent(new Event('visibilitychange')); }; window.__shift = n => { sh = n; }; })();`;
/* 有一點紀錄的孩子，首頁才不會是第一次玩的樣子 */
const D0 = Math.floor(Date.UTC(2026, 11, 22) / 864e5);
const SEED = {
  'g1:paper': { v: 1, cap: { d: D0 - 1, ink: 'fKeQbXYfUn.fTiakhpn' }, team: { 人: { k: '人', zy: 'ㄖㄣˊ', d: D0 - 1, b: 1, lv: 0, due: D0, last: D0 - 1, ink: 'fKeQbXYfUn.fTiakhpn' } }, hist: [{ d: D0 - 1 }], lesson: 3, draft: null },
  paperV1: { v: 1, hist: [{ d: D0 - 1, s: 'cn', score: 80, now: 100, n: 10, bad: [] }], ink: {}, crew: { cap: { ink: '', d: D0 - 1 }, team: {} } },
};
(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/', br = await chromium.launch();
  async function open(page, seed) {
    const ctx = await br.newContext({ viewport: { width: 820, height: 1106 }, locale: 'zh-TW', timezoneId: 'Asia/Taipei', reducedMotion: 'reduce' }), pg = await ctx.newPage(); pg.bad = []; pg.on('pageerror', e => pg.bad.push(e.message));
    await ctx.addInitScript(CLOCK); await pg.goto(base + '404'); if (seed) await pg.evaluate(s => Object.keys(s).forEach(k => localStorage.setItem(k, typeof s[k] === 'string' ? s[k] : JSON.stringify(s[k]))), seed);
    await pg.goto(base + page); await pg.waitForTimeout(1100); return pg;
  }
  /* 做一件事，看頁面有沒有重新打開 */
  async function again(pg, fn, arg) { await pg.evaluate(() => { window.__mark = 1; }); await pg.evaluate(fn, arg).catch(() => {}); await pg.waitForTimeout(900); return !(await pg.evaluate(() => window.__mark === 1)); }
  const SAME = () => { __see(false); __see(true); }, NEXT = () => { __see(false); __shift(1); __see(true); };
  const say = (ok, t) => { console.log((ok ? '  ✓ ' : '  ✗ ') + t); if (!ok) problems.push(t); };
  console.log('停在首頁，隔天再打開');
  for (const [page, name, seed, key] of [['index.html', '總首頁'], ['g4/index.html', '四年級首頁'], ['g1/index.html', '一年級首頁'], ['vault/index.html', '寶庫'], ['review/index.html', '今天的複習', null, 'studyReviewV1'], ['paper/index.html', '寫考卷', SEED, 'paperV1'], ['g1/paper/index.html', '一年級寫字考卷', SEED, 'g1:paper']]) {
    const pg = await open(page, seed);
    const same = await again(pg, SAME); say(!same, name + '：同一天切出去再回來，沒有重新打開');
    if (key) { const other = await again(pg, k => { __see(false); const s = JSON.parse(localStorage.getItem(k) || '{"v":1}'); s.zz = 1; localStorage.setItem(k, JSON.stringify(s)); __see(true); }, key); say(other, name + '：別的分頁改過紀錄，重新打開'); await pg.waitForTimeout(600); }
    const next = await again(pg, NEXT); say(next, name + '：隔天回來，自己換成新的一天');
    await pg.waitForTimeout(500);
    if (!key) { const back = await again(pg, () => { window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); say(back, name + '：按「上一頁」回來，畫面是新的'); }
    if (pg.bad.length) say(false, name + '：程式錯誤 ' + pg.bad.slice(0, 2).join('｜')); await pg.context().close();
  }
  console.log('正在寫的時候不能打斷');
  { const pg = await open('paper/index.html', SEED); await pg.evaluate(() => window.__paperTest.start('cn')); await pg.waitForFunction(() => window.Pad && Pad.list().some(p => p.o.want), null, { timeout: 15000 }); await pg.waitForTimeout(500);
    const n = await pg.evaluate(() => { const p = Pad.list().filter(p => p.o.want && !p.o.work)[0]; p.load(Pad.pack([[[20, 30], [70, 32]], [[45, 15], [47, 85]]], true)); return p.count(); });
    const r = await again(pg, NEXT), left = await pg.evaluate(() => Pad.list().filter(p => p.o.want && !p.o.work)[0].count()).catch(() => 0); say(!r && left === n, '寫考卷：寫到一半過了一天，沒有打斷，字還在（' + left + ' 筆）'); await pg.context().close(); }
  { const pg = await open('review/index.html?selftest'); await pg.evaluate(() => { const c = REVIEW_BANK.cards.filter(c => c.s === 'so')[0]; window.__reviewTest.start([c.id]); }); await pg.waitForTimeout(500);
    const r = await again(pg, NEXT); say(!r, '今天的複習：做到一半過了一天，沒有打斷'); await pg.context().close(); }
  await br.close(); srv.close();
  if (problems.length) { console.log('\n✗ 有 ' + problems.length + ' 個問題'); process.exit(1); } console.log('✓ 換日檢查通過');
})().catch(e => { console.error(e); process.exit(1); });
