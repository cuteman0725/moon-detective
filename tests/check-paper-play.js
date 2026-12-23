/* 「寫考卷」（paper/）從頭寫到尾的檢查。要先安裝 playwright（看 tests/README.md）：
     node tests/check-paper-play.js
   開真的瀏覽器，把字「寫」進每一格：寫對大部分、故意寫錯一題、亂畫一題 → 重新整理（字要還在）→
   交卷 → 批改 → 訂正 → 看成績 → 隔天再打開，把首頁的角色都點一次。
     1. 走得到最後，沒有程式錯誤、沒有超出畫面、沒有連到外面
     2. 寫對的都有分數；寫錯的、亂畫的沒有過
     3. 紀錄有存到每日複習，也只寫自己該寫的鍵
     4. 連載漫畫每一集（兩種選擇、有沒有要寫的字）都排得出來，畫面上沒有 undefined
     5. 同一張考卷，按「跳到分數」和從頭看到尾，分數、每一題、每日複習、隊員都要一模一樣
   有問題會列出來，並且用非 0 結束。 */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), problems = [];
const KEYS = /^(paperV1|paperSound|studyReviewV1|studyBackupAt)$/;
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

/* 在頁面裡面跑：把筆跡放進格子（和孩子寫的一樣走 onStroke、onIdle，只是不用真的拖滑鼠）
   wrong＝第幾格寫成別的字、mess＝第幾格亂畫；-1＝沒有 */
function writeAll(o) {
  function sym(c) { const v = HW.SYM[c] || HW.SYM[{ '＋': '+', '－': '-', '＝': '=' }[c]]; return v ? v[0].split('|').map(t => t.trim().split(/\s+/).map(q => q.split(',').map(Number))) : null; }
  const DOT = { 'ˊ': [[[24, 80], [76, 20]]], 'ˇ': [[[16, 24], [48, 80], [84, 20]]], 'ˋ': [[[24, 20], [76, 80]]], '˙': [[[46, 48], [54, 54], [48, 56]]], '.': [[[46, 86], [52, 91], [48, 93]]] };
  const glyph = c => HW.std[c] ? HW.std[c].map(s => s.map(p => [p[0], p[1]])) : DOT[c] || sym(c) || [];
  const at = (c, x, y, z, zy) => glyph(c).map(s => s.map(p => [x + p[0] * z / 100, y + p[1] * (zy || z) / 100]));
  function ink(t, k, W, H) { // 回傳 0～100（以長邊為準）的座標
    const K = 100 / Math.max(W, H); let st = []; const cs = [...t];
    if (k === 'zy') {
      const b = cs.filter(c => !/[ˊˇˋ˙]/.test(c)), h = 78 / Math.max(2, b.length), off = b.length === 1 ? h / 2 : 0;
      b.forEach((c, j) => { st = st.concat(at(c, 6, 14 + j * h + off, h * 0.8)); });
      cs.filter(c => /[ˊˇˋ]/.test(c)).forEach(c => { st = st.concat(at(c, 44, 14 + h * (b.length - 1) + off, 16)); });
      cs.filter(c => c === '˙').forEach(c => { st = st.concat(at(c, 18, 1, 12, 10)); });
      return st;
    }
    const w = W * K, h = H * K, cw = Math.min(w / cs.length, h * 0.9), z = cw * 0.78;
    cs.forEach((c, j) => { st = st.concat(at(c, (w - cw * cs.length) / 2 + j * cw + (cw - z) / 2, (h - z) / 2, z)); });
    return st;
  }
  function expr(t, W, H) { // 一行算式，由左到右
    const K = 100 / Math.max(W, H), wd = c => /[+\-×÷=]/.test(c) ? 0.56 : c === '1' ? 0.42 : c === '.' ? 0.22 : 0.66, cs = [...t], sum = cs.reduce((a, c) => a + wd(c), 0), z = Math.min(44, H * 0.3, (W - 80) / sum); let x = 10, st = [];
    cs.forEach(c => { if (c === '.') st.push([[(x + z * 0.06) * K, (10 + z * 0.9) * K], [(x + z * 0.1) * K, (10 + z * 0.94) * K]]); else { const k = /[+\-×÷=]/.test(c) ? 0.62 : 1; st = st.concat(at(c, x * K, (10 + z * (1 - k) / 2) * K, z * 0.56 * k * K, z * k * K)); } x += z * wd(c); });
    return st;
  }
  const seen = p => p.empty() && p.cv.getClientRects().length;
  const put = (p, st, fine) => { p.load(Pad.pack(st, fine)); p.el.classList.add('has'); if (p.o.onStroke) p.o.onStroke(p, p.S.length - 1, p.S[p.S.length - 1]); if (p.o.onIdle) setTimeout(() => p.o.onIdle(p), 30); };
  const l = Pad.list().filter(p => !p.o.work && p.o.want && seen(p));
  l.forEach((p, i) => {
    if (i === o.mess) return put(p, [[[10, 10], [80, 70], [20, 60], [70, 15]], [[60, 5], [15, 75], [75, 40]], [[30, 8], [40, 80], [66, 66]]]);
    let t = p.o.want; if (i === o.wrong) t = p.o.k === 'han' ? Object.keys(HW.std).filter(c => c !== t && Math.abs(HW.std[c].length - HW.std[t].length) > 3)[0] || '一' : p.o.k === 'zy' ? (t === 'ㄇㄚ' ? 'ㄅㄠ' : 'ㄇㄚ') : String(+t + 1);
    put(p, ink(t, p.o.k, p.w, p.h));
  });
  Pad.list().filter(p => p.o.work && p.o.expr && !p.locked && seen(p)).forEach(p => put(p, expr(p.o.expr.wants[0] + '=' + p.o.expr.ans, p.w, p.h), true));
  document.querySelectorAll('.gc').forEach(g => { if (g._bad && !g.querySelector('.ring') && !g.closest('.locked')) g.click(); }); // 改錯字：圈出錯的那個字
  return l.length;
}

/* 在頁面裡面跑：假裝每一集都看過、選了 a 或 b，把四格排出來看看。回傳有問題的地方（空字串＝都好） */
function comics() {
  if (!window.Story) return '找不到漫畫（window.Story）';
  const S = Story.S, keep = S.ep, bad = [], ink = Pad.pack([[[20, 20], [80, 80]], [[80, 20], [20, 80]], [[50, 10], [50, 90]]]), team = Object.keys(Game.crew.team), q = { id: 'x', c: '載', k: 'han', zy: 'ㄗㄞˋ', pk: 'big' };
  ['a', 'b'].forEach(c => [q, null].forEach(w => {
    S.ep = Story.EP.map((E, i) => ({ d: Game.today - Story.EP.length + i, h: team[i % team.length], m: team[(i + 1) % team.length], w: 'fix', c: c, i: E.act.k === 'draw' && c === 'a' ? ink : '', co: 0, q: w, s: w ? ink : '', sr: w ? 'ok' : '', r: [{ id: 'x', c: '載', zy: 'ㄗㄞˋ', i0: ink, i1: ink }] }));
    S.ep.forEach((e, n) => {
      let h = ''; try { h = Story.script(n).map(l => Story.cell(l[0], e, l[1])).join('') + Story.last(n, e); } catch (x) { bad.push('第 ' + (n + 1) + ' 集選 ' + c + ' 出錯：' + x.message); return; }
      const m = /undefined|NaN|\[object|>null</.exec(h); if (m || h.length < 9000) bad.push('第 ' + (n + 1) + ' 集選 ' + c + (w ? '' : '（沒有要寫的字）') + (m ? ' 出現 ' + m[0] : ' 幾乎是空的'));
    });
  }));
  S.ep = keep; return bad.slice(0, 5).join('、');
}

async function run(browser, base, name, width, subj) {
  const bad = why => { const s = name + '：' + why; if (problems.indexOf(s) < 0) { problems.push(s); console.log('  ✗ ' + s); } };
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 780 : 1106 }, timezoneId: 'Asia/Taipei', locale: 'zh-TW' }), page = await ctx.newPage(); page.setDefaultTimeout(9000);
  page.on('pageerror', e => bad('程式錯誤 ' + e.message.slice(0, 140))); page.on('console', m => { if (m.type() === 'error') bad('console ' + m.text().slice(0, 140)); });
  page.on('request', r => { const u = r.url(); if (u.indexOf(base) !== 0 && !/^(data|blob|about):/.test(u)) bad('連到外面 ' + u.slice(0, 80)); });
  const wide = async w => { const x = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (x > 1) bad(w + '：畫面比螢幕寬 ' + x); };
  const ready = () => page.waitForFunction(() => window.Pad && Pad.list().some(p => p.o.want) && Pad.list().every(p => p.o.k !== 'han' || HW.std[p.o.want]), null, { timeout: 15000 });

  await page.goto(base + 'paper/'); await page.waitForTimeout(400); await wide('首頁');
  if (!await page.evaluate(() => !!window.__paperTest)) { bad('找不到測試用的入口 window.__paperTest'); await ctx.close(); return; }
  // 進考卷、寫一部分
  await page.evaluate(s => { __paperTest.start(s); }, subj); await ready(); await page.waitForTimeout(500); await wide('考卷');
  const n = await page.evaluate(writeAll, { wrong: 0, mess: 2 }); if (n < 5) bad('可以寫的格子只有 ' + n + ' 個'); await page.waitForTimeout(500);
  // 重新整理：字要還在
  await page.reload(); await page.waitForTimeout(500);
  const left = await page.evaluate(s => { const d = Sheet.store.load().draft; if (!d) return -1; __paperTest.start(s, d); return 0; }, subj); if (left < 0) bad('重新整理以後，寫到一半的考卷不見了');
  await ready(); await page.waitForTimeout(500); const again = await page.evaluate(writeAll, { wrong: -1, mess: -1 }); if (left === 0 && again > 0) bad('重新整理以後，有 ' + again + ' 格的字不見了');
  // 交卷 → 批改 → 訂正 → 成績
  await page.evaluate(() => { __paperTest.hand(); });
  let first = null, end = false, been = {}; const t0 = Date.now();
  while (Date.now() - t0 < 75000) {
    const s = await page.evaluate(() => __paperTest.state()); if (!been[s]) { been[s] = 1; await wide(s); }
    if (s === 'end') { end = true; break; }
    await page.evaluate(writeAll, { wrong: -1, mess: -1 });
    const did = await page.evaluate(() => { const ok = e => e && !e.disabled && e.getClientRects().length, b = [...document.querySelectorAll('.pnBg:not(.bye) .yes, .pnBg:not(.bye) .go, #fix, [data-next]')].filter(ok); if (b.length) b[b.length - 1].click(); return b.length; });
    await page.waitForTimeout(did ? 350 : 500);
  }
  if (!end) { bad('交卷以後 75 秒內走不到最後（走過 ' + Object.keys(been).join('→') + '）'); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-' + subj + '.png' }); }
  await page.waitForTimeout(800); await wide('成績');
  const co = await page.evaluate(comics); if (co) bad('漫畫：' + co);
  // 紀錄
  first = await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('paperV1') || '{}'), h = (p.hist || []).slice(-1)[0], r = JSON.parse(localStorage.getItem('studyReviewV1') || '{}'); return { h, cards: Object.keys(r.cards || {}).length, ones: Object.keys(r.cards || {}).filter(k => r.cards[k].b === 1).length, keys: Object.keys(localStorage) }; });
  if (!first.h) bad('沒有存到這張考卷的成績'); else if (first.h.score >= 100) bad('故意寫錯一題、亂畫一題，卻得 ' + first.h.score + ' 分'); else if (first.h.score < 55) bad('只錯兩題，卻只有 ' + first.h.score + ' 分（寫對的被判錯了？）');
  if (first.cards < 5 || !first.ones) bad('每日複習的紀錄不對：' + first.cards + ' 張卡、' + first.ones + ' 張寫錯');
  const odd = first.keys.filter(k => !KEYS.test(k)); if (odd.length) bad('寫了不該寫的紀錄：' + odd.join('、'));
  // 隔天
  await ctx.addInitScript(() => { const D = Date, day = 864e5; function N() { return arguments.length ? new (Function.prototype.bind.apply(D, [null].concat([].slice.call(arguments))))() : new D(D.now() + day); } N.prototype = D.prototype; N.now = () => D.now() + day; N.parse = D.parse; N.UTC = D.UTC; window.Date = N; });
  await page.reload(); await page.waitForTimeout(800); await wide('隔天'); if ((await page.evaluate(() => document.body.innerText.trim().length)) < 20) bad('隔天打開是空白的');
  // 首頁：每一個角色都點點看，不能跑進奇怪的考卷、不能出錯
  await page.evaluate(() => { const s = Sheet.store.load(); if (s.crew && !s.crew.cap) { s.crew.cap = { d: SRS.dayNum() - 1, ink: Pad.pack([[[50, 10], [50, 88]], [[30, 40], [20, 60]], [[70, 40], [80, 60]]]) }; Sheet.store.save(); } });
  await page.reload(); await page.waitForTimeout(900);
  const poke = await page.evaluate(() => { const l = [...document.querySelectorAll('#app svg, #app svg *')].filter(e => e.getClientRects().length && !e.closest('.sub,[data-go]')); for (const e of l) { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); const t = document.querySelector('.bar .ttl').textContent; if (/undefined|null/.test(t) || __paperTest.state() !== 'home') return t; } return l.length > 20 ? '' : '首頁上只有 ' + l.length + ' 個可以點的圖'; });
  if (poke) bad('隔天的首頁點角色以後不對：' + poke);
  console.log('  ' + name + '：' + n + ' 格，' + (first.h ? first.h.score + ' 分' : '沒有成績') + '，' + ((Date.now() - t0) / 1000).toFixed(0) + ' 秒');
  await ctx.close();
}

/* 同一張考卷（亂數固定）寫兩次：一次看完批改，一次按「跳到分數」。跳過的只有動畫，算的、記的不能少 */
async function skip(browser, base, name, subj) {
  const bad = why => { const s = name + '：' + why; problems.push(s); console.log('  ✗ ' + s); };
  const one = async hop => {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1106 }, timezoneId: 'Asia/Taipei', locale: 'zh-TW' }), page = await ctx.newPage(); page.setDefaultTimeout(9000); page.on('pageerror', e => bad((hop ? '按了' : '沒按') + '，程式錯誤 ' + e.message.slice(0, 140)));
    await page.goto(base + 'paper/'); await page.waitForTimeout(400);
    await page.evaluate(s => { let n = 7; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; __paperTest.start(s); }, subj);
    await page.waitForFunction(() => window.Pad && Pad.list().some(p => p.o.want) && Pad.list().every(p => p.o.k !== 'han' || HW.std[p.o.want]), null, { timeout: 15000 }); await page.waitForTimeout(500);
    await page.evaluate(writeAll, { wrong: 1, mess: -1 }); await page.waitForTimeout(500); await page.evaluate(() => { __paperTest.hand(); });
    let hit = false, t0 = Date.now();
    while (Date.now() - t0 < 60000) {
      const s = await page.evaluate(h => { const st = __paperTest.state(), b = document.querySelector('.tmHop'), ok = e => !e.disabled && e.getClientRects().length; if (st !== 'write' && st !== 'grade') return st; if (h && b && ok(b)) { b.click(); return 'hop'; } const l = [...document.querySelectorAll('.pnBg:not(.bye) .yes, .pnBg:not(.bye) .go, [data-next]')].filter(ok); if (l.length) l[l.length - 1].click(); return st; }, hop && !hit);
      if (s === 'hop') { hit = true; t0 = Date.now(); } else if (s !== 'write' && s !== 'grade') break; await page.waitForTimeout(200);
    }
    const sec = (Date.now() - t0) / 1000; if (hop && !hit) bad('交卷以後找不到「跳到分數」'); if (sec >= 60) bad((hop ? '按了「跳到分數」' : '沒按') + '，60 秒內沒有改完');
    await page.waitForTimeout(600); const r = await page.evaluate(() => ({ 分數: Game.cur.score, 每一題: Game.sh.q.map(q => [q.it.id, q.it.type, q.res && q.res.v, q.pts]), 每日複習: JSON.parse(localStorage.getItem('studyReviewV1') || '{}').cards, 隊員: Object.keys(Game.crew.team).sort().map(k => [k, Game.crew.team[k].lv]) }));
    await ctx.close(); return [r, sec];
  };
  const [a, b] = await Promise.all([one(false), one(true)]), diff = Object.keys(a[0]).filter(k => JSON.stringify(a[0][k]) !== JSON.stringify(b[0][k]));
  if (diff.length) bad('按「跳到分數」以後，' + diff.join('、') + '和沒按的不一樣'); if (b[1] > 10) bad('按了「跳到分數」，還要等 ' + b[1].toFixed(0) + ' 秒');
  console.log('  ' + name + '：' + a[0].每一題.length + ' 題，都是 ' + a[0].分數 + ' 分；看完 ' + a[1].toFixed(0) + ' 秒，按「跳到分數」' + b[1].toFixed(1) + ' 秒');
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/', browser = await chromium.launch();
  console.log('寫考卷：從頭寫到尾');
  try {
    const runs = [['手機・國語', 390, 'cn'], ['平板・數學', 820, 'ma']];
    await Promise.all(runs.map(r => run(browser, base, r[0], r[1], r[2]).catch(e => { problems.push(r[0]); console.log('  ✗ ' + r[0] + '：' + e.message.split('\n')[0]); })));
    for (const s of [['跳到分數・國語', 'cn'], ['跳到分數・數學', 'ma']]) await skip(browser, base, s[0], s[1]).catch(e => { problems.push(s[0]); console.log('  ✗ ' + s[0] + '：' + e.message.split('\n')[0]); });
  } finally { await browser.close(); srv.close(); }
  if (problems.length) { console.log('\n✗ 找到 ' + problems.length + ' 個問題（上面有列）'); process.exit(1); }
  console.log('✓ 寫考卷檢查通過');
})().catch(e => { console.log('✗ 檢查程式自己出錯：' + e.message); process.exit(1); });
