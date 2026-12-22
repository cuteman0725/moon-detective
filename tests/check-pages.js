/* 用真的瀏覽器把網站走一遍（手機寬度 390）。要先裝 playwright：npm install && npx playwright install chromium
     node tests/check-pages.js            全部都跑
     node tests/check-pages.js pages      只開每一頁
     node tests/check-pages.js review     只做每日複習的作答測試
     node tests/check-pages.js pages g1/  只開路徑裡有 g1/ 的頁面
   檢查的事：
   1. 每一頁都開得起來、沒有程式錯誤、畫面沒有比手機寬、沒有連到外面的網站
   2. 一年級的頁面：每個國字都有注音（G1.missing() 要是空的）、只寫 g1: 開頭的紀錄、不會動到四年級的紀錄
   3. 每日複習：每一種出題函式和每種題型抽幾張，照正確答案作答，都要被判成答對
   有問題會列出來，並且用非 0 結束。 */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', mp3: 'audio/mpeg', md: 'text/plain; charset=utf-8', ico: 'image/x-icon' };
// 已經知道會連到外面的頁面（只有這些可以）：最早做的月亮偵探用了 Google 字型
const EXTERNAL_OK = { 'nature/moon-detective/': /^https:\/\/fonts\.(googleapis|gstatic)\.com\// };
const WIDTH = 390, G4_KEY = 'studyReviewV1', G4_VALUE = '{"v":1,"keep":true}';
const mode = process.argv[2] || 'all', filter = process.argv[3] || '';
const problems = [];
const bad = (where, why) => { problems.push(where + '：' + why); console.log('  ✗ ' + where + '：' + why); };

function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let f = path.join(ROOT, p);
    if (f.indexOf(ROOT) !== 0) { res.writeHead(403); res.end(); return; }
    try { if (fs.statSync(f).isDirectory()) { if (p.slice(-1) !== '/') { res.writeHead(301, { Location: p + '/' }); res.end(); return; } f = path.join(f, 'index.html'); } } catch (e) {}
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv)));
}
function listPages(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === 'tests') return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listPages(p, out);
    else if (/\.html$/.test(e.name)) out.push(path.relative(ROOT, p).split(path.sep).join('/').replace(/(^|\/)index\.html$/, '$1'));
  });
  return out;
}
function watch(page, base, errs, ext) {
  page.on('pageerror', e => errs.push(e.message.slice(0, 140)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console：' + m.text().slice(0, 140)); });
  page.on('request', r => { const u = r.url(); if (u.indexOf(base) !== 0 && !/^(data|blob|about):/.test(u)) ext.push(u.slice(0, 80)); });
  page.on('dialog', d => d.dismiss().catch(() => {}));
}
const uniq = a => [...new Set(a)];

/* 1、2：開每一頁 */
async function checkPages(browser, base) {
  const pages = listPages(ROOT, []).filter(u => !filter || u.indexOf(filter) >= 0).sort();
  console.log('開每一頁（' + pages.length + ' 頁，寬 ' + WIDTH + '）');
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 844 } });
  const page = await ctx.newPage(); page.setDefaultTimeout(5000);
  const errs = [], ext = []; watch(page, base, errs, ext);
  await page.goto(base); await page.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [G4_KEY, G4_VALUE]);
  for (const u of pages) {
    const name = u || '（首頁）', isG1 = /^g1\//.test(u);
    errs.length = 0; ext.length = 0;
    let status = 0;
    try { const r = await page.goto(base + u); status = r.status(); } catch (e) { bad(name, '打不開：' + e.message.slice(0, 80)); continue; }
    if (status !== 200) { bad(name, '回應 ' + status); continue; }
    await page.waitForTimeout(300);
    let width = 0; const miss = [];
    const look = async () => {
      width = Math.max(width, await page.evaluate(() => document.documentElement.scrollWidth));
      if (isG1) (await page.evaluate(() => (window.G1 && G1.missing) ? G1.missing().map(x => String(x).slice(0, 14)) : ['（這一頁沒有載入 g1.js）'])).forEach(x => miss.push(x));
    };
    await look();
    const tabs = await page.$$('.g1-tabs button, nav button, .tabs button, .tab');
    for (const t of tabs) {
      try { await t.click({ timeout: 700 }); } catch (e) { continue; }
      await page.waitForTimeout(120);
      if (isG1) {
        // 一年級：每個分頁裡看得到的按鈕點幾下，讓題目和回饋的字也出現（在頁面裡面點，比較快）
        (await page.evaluate(async () => {
          const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
          for (let k = 0; k < 24; k++) {
            const vis = [...document.querySelectorAll('main button:not([disabled])')].filter(b => b.offsetParent && !/清除|擦掉全部|重新開始/.test(b.textContent));
            if (!vis.length) break;
            vis[(k * 7 + 3) % vis.length].click();
            await wait(30);
            if (window.G1 && G1.missing) G1.missing().forEach(x => out.push(String(x).slice(0, 14)));
          }
          return out;
        })).forEach(x => miss.push(x));
      }
      await look();
    }
    if (width > WIDTH + 1) bad(name, '畫面比手機寬（' + width + '），會左右滑動');
    if (errs.length) bad(name, '程式錯誤：' + uniq(errs).slice(0, 3).join('；'));
    const out = ext.filter(x => !(EXTERNAL_OK[u] && EXTERNAL_OK[u].test(x)));
    if (out.length) bad(name, '連到外面的網站（孩子的平板不該連出去；字型、圖片請放在站內）：' + uniq(out).slice(0, 3).join('、'));
    if (miss.length) bad(name, '有國字沒有注音：' + uniq(miss).slice(0, 8).join('、'));
    if (isG1) {
      const keys = await page.evaluate(() => Object.keys(localStorage));
      const wrong = keys.filter(k => !/^g1:/.test(k) && k !== G4_KEY);
      if (wrong.length) { bad(name, '一年級的頁面寫了不是 g1: 開頭的紀錄：' + wrong.join('、')); await page.evaluate(ks => ks.forEach(k => localStorage.removeItem(k)), wrong); }
      if (await page.evaluate(k => localStorage.getItem(k), G4_KEY) !== G4_VALUE) { bad(name, '一年級的頁面動到四年級的複習紀錄'); await page.evaluate(([k, v]) => localStorage.setItem(k, v), [G4_KEY, G4_VALUE]); }
    }
  }
  await ctx.close();
}

/* 3：每日複習照正確答案作答 */
async function checkReview(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 844 } });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  const errs = [], ext = []; watch(page, base, errs, ext);
  await page.goto(base + 'review/?selftest'); await page.waitForTimeout(300);
  if (!(await page.evaluate(() => !!window.__reviewTest))) { bad('review/', '找不到測試用的入口 window.__reviewTest（review/index.html 最後面那一行被改掉了？）'); await ctx.close(); return; }
  // 出題函式的卡全部都做；其他題型各抽幾張
  const ids = await page.evaluate(() => {
    const pickN = (a, n) => a.slice().sort(() => Math.random() - 0.5).slice(0, n), C = REVIEW_BANK.cards;
    const kind = c => c.gen ? 'gen' : c.listen ? 'listen' : c.zh ? 'zh' : c.type; // zh＝國語句型積木（畫面和英語排句子不一樣，全部都做）
    const want = { gen: 1e9, pick: 40, spot: 20, write: 5, selfcheck: 8, spell: 8, order: 8, zh: 1e9, listen: 5 };
    let out = [];
    Object.keys(want).forEach(k => { out = out.concat(pickN(C.filter(c => kind(c) === k), want[k]).map(c => c.id)); });
    return out;
  });
  console.log('每日複習作答（' + ids.length + ' 張卡，寬 ' + WIDTH + '）');
  await page.evaluate(list => __reviewTest.start(list), ids);
  const count = {}; let n = 0, width = 0;
  async function passWaveIfAny() {
    // 每 5 題一波：完成畫面約 2 秒後才能按「繼續第 N 波」
    for (let w = 0; w < 8; w++) {
      const wave = await page.evaluate(() => { const n = __reviewTest.now(); return !!(n && n.wave); });
      if (!wave && !(await page.$('#waveGo'))) return;
      await page.waitForSelector('#waveGo:not([disabled])', { timeout: 5000 });
      width = Math.max(width, await page.evaluate(() => document.documentElement.scrollWidth));
      await page.click('#waveGo'); await page.waitForTimeout(40);
    }
  }
  for (let g = 0; g < ids.length + 40; g++) {
    if (await page.$('#vDone:not([hidden])')) break;
    await passWaveIfAny();
    if (await page.$('#vDone:not([hidden])')) break;
    const it = await page.evaluate(() => JSON.parse(JSON.stringify(__reviewTest.now())));
    if (!it) { bad('review/', '第 ' + (n + 1) + ' 題沒有出來'); break; }
    if (it.wave) { await passWaveIfAny(); continue; }
    const Q = it.Q, at = '複習卡 ' + it.id;
    count[Q.kind] = (count[Q.kind] || 0) + 1;
    try {
      if (Q.kind === 'pick') { if (await page.$('#thinkBtn')) await page.click('#thinkBtn'); await page.waitForTimeout(30); }
      if (Q.kind === 'selfcheck') { await page.click('#scSee'); await page.waitForTimeout(40); }
      if (Q.kind === 'write') {
        // 手寫卡：至少兩筆＋勾易錯點自檢，空白不能按「寫對了」
        await page.$eval('#cv', (cv) => {
          const r = cv.getBoundingClientRect();
          const fire = (type, x, y, id) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: r.left + x, clientY: r.top + y, pointerId: id, pointerType: 'mouse' }));
          fire('pointerdown', r.width * 0.25, r.height * 0.3, 1);
          fire('pointermove', r.width * 0.55, r.height * 0.55, 1);
          fire('pointerup', r.width * 0.55, r.height * 0.55, 1);
          fire('pointerdown', r.width * 0.4, r.height * 0.35, 2);
          fire('pointermove', r.width * 0.75, r.height * 0.7, 2);
          fire('pointerup', r.width * 0.75, r.height * 0.7, 2);
        });
        await page.click('#seeBtn'); await page.waitForTimeout(40);
        if (await page.$('#inkChk')) await page.check('#inkChk');
      }
      width = Math.max(width, await page.evaluate(() => document.documentElement.scrollWidth));
      const over = await page.evaluate(() => { const o = []; document.querySelectorAll('#qCard svg, #qCard .opt, #qCard .dchip, #qCard .dslot, #qCard img').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) o.push(e.tagName.toLowerCase()); }); return o; });
      if (over.length) bad(at, '有東西超出畫面：' + uniq(over).join('、'));
      if (Q.kind === 'num') {
        for (let j = 0; j < Q.fields.length; j++) { await page.click('#in' + j); for (const ch of String(Math.round(Q.ans[j] * 1000) / 1000)) await page.click(`#keys button[data-k="${ch}"]`); }
        await page.click('#keys button.go');
      } else if (Q.kind === 'spot') await page.click(`#spotBox .part[data-j="${Q.bad}"]`);
      else if (Q.kind === 'selfcheck' || Q.kind === 'write') await page.click('#rateBox button[data-r="ok"]');
      else if (Q.kind === 'drag') { for (const x of Q.items) { if (!x.slot) continue; await page.click(`#dTray .dchip[data-i="${x.id}"]`); await page.click(`.dslot[data-s="${x.slot}"]`); await page.waitForTimeout(40); } }
      else if (Q.kind === 'spell') { const used = {}; for (const ch of Q.w) { const j = Q.tiles.findIndex((t, k) => t === ch && !used[k]); used[j] = 1; await page.click(`#spTiles .tile[data-j="${j}"]`); } }
      else if (Q.kind === 'order') { const used = {}; for (const w of Q.words) { const j = Q.tiles.findIndex((t, k) => t === w && !used[k]); used[j] = 1; await page.click(`#orTiles .tile[data-j="${j}"]`); } }
      else await page.click(`#pickBox .opt[data-j="${Q.a}"]`);
      await page.waitForTimeout(70); n++;
      const fb = await page.evaluate(() => (document.querySelector('#qCard .fb') || {}).className || '');
      if (!/\bok\b/.test(fb)) bad(at, '照正確答案作答，卻沒有被判成答對（答案：' + JSON.stringify(Q.ans != null ? Q.ans : Q.a).slice(0, 60) + '）');
      await page.waitForSelector('#nextBtn:not([disabled])', { timeout: 8000 }); await page.click('#nextBtn'); await page.waitForTimeout(30);
      await passWaveIfAny();
    } catch (e) {
      bad(at, '作答到一半卡住（題型 ' + Q.kind + '）：' + e.message.split('\n')[0].slice(0, 120));
      break;
    }
  }
  const done = !!(await page.$('#vDone:not([hidden])'));
  console.log('  作答 ' + n + ' 題 ' + JSON.stringify(count) + '，最大寬度 ' + width);
  if (!done && !problems.some(p => /卡住|沒有出來/.test(p))) bad('review/', '題目做完了卻沒有出現完成畫面');
  if (width > WIDTH + 1) bad('review/', '作答時畫面比手機寬（' + width + '）');
  // 「其實是用猜的」和升級題（拼出答案）
  if (done) {
    try {
      // 用猜的：選擇題答對後按「其實是用猜的」，那張卡要照算答對、排到明天
      const gid = await page.evaluate(() => { localStorage.removeItem('studyReviewV1'); return REVIEW_BANK.cards.find(c => c.type === 'pick' && !c.gen && !c.listen).id; });
      await page.reload(); await page.waitForTimeout(300);
      await page.evaluate(list => __reviewTest.start(list), [gid, gid]);
      const g = await page.evaluate(() => __reviewTest.now());
      await page.click('#thinkBtn'); await page.click(`#pickBox .opt[data-j="${g.Q.a}"]`); await page.waitForTimeout(60);
      if (!(await page.$('#guessBtn'))) bad('review/', '選擇題答對以後，沒有出現「其實是用猜的」按鈕');
      else {
        width = Math.max(width, await page.evaluate(() => document.documentElement.scrollWidth));
        await page.click('#guessBtn'); await page.waitForTimeout(60);
        const r = await page.evaluate(id => { const s = JSON.parse(localStorage.getItem('studyReviewV1')), d = SRS.dayNum(); return { c: s.cards[id], gs: (s.days[d] || {}).gs, ok: (s.days[d] || {}).ok, d: d }; }, gid);
        if (!r.c || r.c.b !== 1 || r.c.due !== r.d + 1 || r.c.res !== 'guess' || r.c.ok !== 1 || r.gs !== 1 || r.ok !== 1) bad('review/', '按了「其實是用猜的」，紀錄不對（應該照算答對、1 號盒、明天到期）：' + JSON.stringify(r).slice(0, 160));
      }
      // 升級題：每一張都用字卡把答案拼出來
      const bids = await page.evaluate(() => { localStorage.removeItem('studyReviewV1'); return REVIEW_BANK.cards.filter(c => c.bd).map(c => c.id); });
      await page.reload(); await page.waitForTimeout(300);
      await page.evaluate(list => __reviewTest.start(list, { build: true }), bids);
      let bn = 0;
      for (; bn < bids.length; bn++) {
        await passWaveIfAny();
        const it = await page.evaluate(() => JSON.parse(JSON.stringify(__reviewTest.now())));
        if (it && it.wave) { bn--; continue; }
        if (!it || !it.build) { bad('升級題 ' + (it ? it.id : bids[bn]), '應該是升級題，卻沒有用字卡出題'); break; }
        width = Math.max(width, await page.evaluate(() => document.documentElement.scrollWidth));
        const over = await page.evaluate(() => [...document.querySelectorAll('#qCard .tile, #qCard .spBox')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).length);
        if (over) bad('升級題 ' + it.id, '字卡超出畫面');
        const used = {}; for (const ch of it.Q.bd.w) { const j = it.Q.bd.tiles.findIndex((t, k) => t === ch && !used[k]); used[j] = 1; await page.click(`#bdTiles .tile[data-j="${j}"]`); }
        await page.waitForTimeout(40);
        const fb = await page.evaluate(() => (document.querySelector('#qCard .fb') || {}).className || '');
        if (!/\bok\b/.test(fb)) bad('升級題 ' + it.id, '照正確答案拼，卻沒有被判成答對（答案：' + it.Q.bd.w + '）');
        await page.click('#nextBtn'); await page.waitForTimeout(20);
        await passWaveIfAny();
      }
      console.log('  用猜的 1 張、升級題 ' + bn + ' 張，最大寬度 ' + width);
      if (bn === bids.length && !(await page.$('#vDone:not([hidden])'))) bad('review/', '升級題做完了卻沒有出現完成畫面');
      if (width > WIDTH + 1) bad('review/', '用猜的／升級題的畫面比手機寬（' + width + '）');
    } catch (e) { bad('review/', '用猜的／升級題做到一半卡住：' + e.message.split('\n')[0].slice(0, 120)); }
  }
  // 首頁「今天想從哪裡開始」：每一種選法出來的卡都要和排好的那一批一樣，只是順序不同
  try {
    await page.evaluate(() => localStorage.removeItem('studyReviewV1'));
    await page.reload(); await page.waitForTimeout(300);
    const modes = await page.evaluate(() => [...document.querySelectorAll('#todayBody [data-go]')].map(b => b.dataset.go));
    if (!modes.length || modes.indexOf('') < 0) bad('review/', '首頁找不到「開始」的按鈕（[data-go]）');
    width = Math.max(width, await page.evaluate(() => document.documentElement.scrollWidth));
    let base0 = null;
    for (const m of modes) {
      if (m === 'sub') continue;
      await page.reload(); await page.waitForTimeout(200);
      if (await page.evaluate(k => { const b = document.querySelector('#goSubs [data-go="' + k + '"]'); return !!b; }, m)) await page.click('#todayBody [data-go="sub"]');
      await page.click(m === '' ? '#goBtn' : `#todayBody [data-go="${m}"]`); await page.waitForTimeout(60);
      const q = await page.evaluate(() => __reviewTest.queue());
      if (!q || !q.length) { bad('review/', '選「' + (m || '照排好的順序') + '」以後沒有開始出題'); continue; }
      const key = q.slice().sort().join();
      if (base0 === null) base0 = key; else if (key !== base0) bad('review/', '選「' + m + '」以後，卡片和排好的那一批不一樣（應該只換順序）');
      if (new Set(q).size !== q.length) bad('review/', '選「' + m + '」以後，同一張卡出現兩次');
    }
    console.log('  今天想從哪裡開始：' + modes.filter(m => m !== 'sub').length + ' 種選法');
    if (width > WIDTH + 1) bad('review/', '首頁的選法按鈕比手機寬（' + width + '）');
    // 預告卡釘第一張；「先打怪／先動手」前段集合留在前面（段內可打散）——用頁面的 __reviewTest.spice
    const orderCheck = await page.evaluate(() => {
      const B = REVIEW_BANK, S = SRS, st = S.load(), d = S.dayNum();
      const tease = B.cards.find(c => c.bd && !c.must && !st.cards[c.id]);
      const mons = B.cards.filter(c => c.type === 'pick' && !c.gen && (!tease || c.id !== tease.id)).slice(0, 3);
      const hands = B.cards.filter(c => S.HANDS[c.type] && (!tease || c.id !== tease.id)).slice(0, 3);
      const others = B.cards.filter(c => c.type === 'pick' && !c.gen && (!tease || c.id !== tease.id) && mons.indexOf(c) < 0).slice(0, 4);
      mons.forEach(c => { st.cards[c.id] = { b: 1, due: d, n: 1, ok: 0, ng: 1, res: 'fail', last: d - 1 }; });
      if (tease) st.tz = { id: tease.id, d: d - 1 };
      S.save(st);
      return { teaseId: tease && tease.id, monIds: mons.map(c => c.id), handIds: hands.map(c => c.id), ids: [tease, ...mons, ...hands, ...others].filter(Boolean).map(c => c.id) };
    });
    await page.reload(); await page.waitForTimeout(250);
    for (const mode of ['', 'mon', 'hands']) {
      const r = await page.evaluate(({ ids, mode, teaseId }) => {
        const B = REVIEW_BANK, S = SRS, st = S.load(), CARD = {};
        B.cards.forEach(c => CARD[c.id] = c);
        const hardNow = c => { const r = st.cards[c.id]; return S.isMonster(st, c) || (!!c.must && (!r || r.b <= 2)); };
        const queue = ids.map(id => CARD[id]), tz = teaseId && CARD[teaseId];
        const rest = tz ? queue.filter(c => c.id !== tz.id) : queue.slice();
        let front = null;
        if (mode === 'mon') front = rest.filter(hardNow);
        else if (mode === 'hands') front = rest.filter(c => S.HANDS[c.type]);
        const ordered = front ? front.concat(rest.filter(c => front.indexOf(c) < 0)) : rest.slice();
        const frontN = front ? front.length : 0;
        const full = (tz ? [tz.id] : []).concat(ordered.map(c => c.id));
        const spiced = __reviewTest.spice(full, { tease: !!tz, frontN });
        const frontSet = new Set((front || []).map(c => c.id));
        const after = tz ? spiced.slice(1) : spiced.slice();
        const actualFront = after.slice(0, frontN);
        return {
          first: spiced[0],
          teaseOk: !tz || spiced[0] === tz.id,
          frontOk: !front || (actualFront.length === frontN && actualFront.every(id => frontSet.has(id)) && after.slice(frontN).every(id => !frontSet.has(id)))
        };
      }, { ids: orderCheck.ids, mode, teaseId: orderCheck.teaseId });
      if (!r.teaseOk) bad('review/', '打散後昨天預告不是第一張（模式 ' + (mode || '照順序') + '）');
      if (!r.frontOk) bad('review/', '打散後「先來」前段被拆掉了（模式 ' + mode + '）');
    }
    // 390 寬標題列：「今天的複習」不要被音效開關擠成省略
    const title = await page.evaluate(() => {
      const h1 = document.querySelector('header h1');
      return { text: (h1 && h1.textContent || '').trim(), truncated: !!(h1 && h1.scrollWidth > h1.clientWidth + 1), sfx: !!(document.getElementById('sfxBtn')) };
    });
    if (!/今天的複習/.test(title.text)) bad('review/', '標題不是「今天的複習」：' + title.text);
    if (title.truncated) bad('review/', '390 寬時標題被截斷（音效開關可能擠掉了「今天的複習」）');
    if (!title.sfx) bad('review/', '找不到音效開關');
    // 同一語詞／句型要同組，打散後不要緊鄰（填料夠時）；含 opts 正解與語詞卡（三三兩兩）
    const phraseSep = await page.evaluate(() => {
      const mu = ['cn:目', 'cnq:mu-miss', 'cnq:mu-pick', 'cnf7:目不轉睛', 'cnw7:目不轉睛'].filter(id => REVIEW_BANK.cards.some(c => c.id === id));
      const chu = ['cnq:chu-miss', 'cnq:chu-pick'].filter(id => REVIEW_BANK.cards.some(c => c.id === id));
      const san = ['cnq:not-fit', 'cnq:sansan'].filter(id => REVIEW_BANK.cards.some(c => c.id === id));
      const fillers = REVIEW_BANK.cards.filter(c => c.s === 'na' && c.type === 'pick').slice(0, 8).map(c => c.id);
      const keys = id => __reviewTest.spiceKey(id);
      const muKeys = [...new Set(mu.map(keys))], chuKeys = [...new Set(chu.map(keys))], sanKeys = [...new Set(san.map(keys))];
      const adj = (ids, group) => {
        const set = new Set(group);
        const out = __reviewTest.spice(ids, {});
        for (let i = 0; i < out.length - 1; i++) if (set.has(out[i]) && set.has(out[i + 1])) return { ok: false, out, at: i };
        return { ok: true, out };
      };
      const muMix = adj(mu.concat(fillers), mu);
      const chuMix = adj(chu.concat(fillers), chu);
      const sanMix = adj(san.concat(fillers), san);
      return {
        muKeys, chuKeys, sanKeys,
        muSame: muKeys.length === 1, chuSame: chuKeys.length === 1, sanSame: sanKeys.length === 1,
        muSep: muMix.ok, chuSep: chuMix.ok, sanSep: sanMix.ok,
        muOut: muMix.out, chuOut: chuMix.out, sanOut: sanMix.out
      };
    });
    if (!phraseSep.muSame) bad('review/', '「目不轉睛」相關卡沒有分到同一組：' + JSON.stringify(phraseSep.muKeys));
    if (!phraseSep.chuSame) bad('review/', '「除了……更……」相關卡沒有分到同一組：' + JSON.stringify(phraseSep.chuKeys));
    if (!phraseSep.sanSame) bad('review/', '「三三兩兩」相關卡沒有分到同一組：' + JSON.stringify(phraseSep.sanKeys));
    if (!phraseSep.muSep) bad('review/', '打散後「目不轉睛」相關卡仍緊鄰：' + (phraseSep.muOut || []).join(','));
    if (!phraseSep.chuSep) bad('review/', '打散後「除了……更……」相關卡仍緊鄰：' + (phraseSep.chuOut || []).join(','));
    if (!phraseSep.sanSep) bad('review/', '打散後「三三兩兩」相關卡仍緊鄰：' + (phraseSep.sanOut || []).join(','));
    // 英語 sunny 同組且不緊鄰；must 同語詞兩張都保留並隔開；先打怪前段 pick／spot 盡量交錯
    const spiceMore = await page.evaluate(() => {
      const sunny = ['ens:sunny', 'enl:sunny', 'eno:pl4cx3'].filter(id => REVIEW_BANK.cards.some(c => c.id === id));
      const keys = [...new Set(sunny.map(id => __reviewTest.spiceKey(id)))];
      const fillers = REVIEW_BANK.cards.filter(c => c.s === 'na' && c.type === 'pick').slice(0, 6).map(c => c.id);
      const sunnyOut = __reviewTest.spice(sunny.concat(fillers), {});
      let sunnyAdj = false;
      for (let i = 0; i < sunnyOut.length - 1; i++) if (sunny.indexOf(sunnyOut[i]) >= 0 && sunny.indexOf(sunnyOut[i + 1]) >= 0) sunnyAdj = true;
      const mustPair = ['cnq:mu-miss', 'cnq:mu-pick'].filter(id => REVIEW_BANK.cards.some(c => c.id === id));
      const mustOut = __reviewTest.spice(mustPair.concat(REVIEW_BANK.cards.filter(c => c.s === 'ma').slice(0, 6).map(c => c.id)), {});
      const mustIn = mustOut.filter(id => mustPair.indexOf(id) >= 0);
      let mustAdj = false;
      for (let i = 0; i < mustOut.length - 1; i++) if (mustPair.indexOf(mustOut[i]) >= 0 && mustPair.indexOf(mustOut[i + 1]) >= 0) mustAdj = true;
      const front = ['cnq:mu-pick', 'cnq:chu-pick', 'cnq:sansan', 'cnq:mu-miss', 'cnq:chu-miss', 'cnq:not-fit'].filter(id => REVIEW_BANK.cards.some(c => c.id === id));
      const frontSp = __reviewTest.spice(front, { frontN: front.length });
      let pickSpotRun = 0, run = 1;
      for (let i = 1; i < frontSp.length; i++) {
        const a = REVIEW_BANK.cards.find(c => c.id === frontSp[i - 1]);
        const b = REVIEW_BANK.cards.find(c => c.id === frontSp[i]);
        if (a && b && a.type === b.type) run++; else { pickSpotRun = Math.max(pickSpotRun, run); run = 1; }
      }
      pickSpotRun = Math.max(pickSpotRun, run);
      return { keys, sunnyAdj, sunnyOut, mustIn, mustAdj, pickSpotRun, frontSp };
    });
    if (spiceMore.keys.length !== 1) bad('review/', '英語 sunny 相關卡沒有分到同一組：' + JSON.stringify(spiceMore.keys));
    if (spiceMore.sunnyAdj) bad('review/', '英語 sunny 相關卡打散後仍緊鄰：' + spiceMore.sunnyOut.join(','));
    if (spiceMore.mustIn.length !== 2) bad('review/', 'must 同語詞兩張應都保留：' + spiceMore.mustIn.join(','));
    if (spiceMore.mustAdj) bad('review/', 'must 同語詞兩張打散後仍緊鄰');
    if (spiceMore.pickSpotRun >= 4) bad('review/', '先打怪前段 pick／spot 連太長：' + spiceMore.frontSp.join(','));
    // 配對題：中途放錯、最後全對 → 算答對（不當小怪物）
    await page.evaluate(() => localStorage.removeItem('studyReviewV1'));
    await page.reload(); await page.waitForTimeout(250);
    let dragOk = { skip: true };
    try {
      const dragId = await page.evaluate(() => (REVIEW_BANK.cards.find(c => c.id === 'cnd:漫') || REVIEW_BANK.cards.find(c => c.type === 'drag' && String(c.id).indexOf('cnd:') === 0) || {}).id);
      if (dragId) {
        await page.evaluate(id => __reviewTest.start([id]), dragId);
        await page.waitForTimeout(40);
        const plan = await page.evaluate(() => {
          const Q = __reviewTest.now().Q;
          const need = Q.items.filter(x => x.slot != null && x.slot !== '');
          const item = need[0];
          const wrong = Q.slots.find(s => String(s.id) !== String(item.slot));
          return { need, wrongId: wrong && wrong.id, firstId: item.id, firstSlot: item.slot };
        });
        // 中途放錯一次（chip 用 pointer 選取，不是 element.click）
        await page.click('#dTray .dchip[data-i="' + plan.firstId + '"]');
        await page.click('.dslot[data-s="' + plan.wrongId + '"]');
        await page.waitForTimeout(40);
        for (const x of plan.need) {
          if (!(await page.$('#dTray .dchip[data-i="' + x.id + '"]'))) continue;
          await page.click('#dTray .dchip[data-i="' + x.id + '"]');
          await page.click('.dslot[data-s="' + x.slot + '"]');
          await page.waitForTimeout(30);
        }
        await page.waitForTimeout(80);
        dragOk = await page.evaluate(id => {
          const fb = (document.querySelector('#dFb .fb') || {}).className || '';
          const mon = (JSON.parse(localStorage.getItem('studyReviewV1') || '{}').cards || {})[id];
          return { skip: false, fb, res: mon && mon.res, text: ((document.querySelector('#dFb .fb') || {}).textContent || '').slice(0, 80) };
        }, dragId);
      }
    } catch (e) { dragOk = { skip: false, fb: '', res: null, text: e.message.split('\n')[0].slice(0, 80) }; }
    if (!dragOk.skip && (!/ok/.test(dragOk.fb) || dragOk.res !== 'ok')) bad('review/', '配對題最後全對卻沒算答對：' + JSON.stringify(dragOk));
    // 手寫：看答案後擦掉重寫，要能再按「看答案」
    await page.evaluate(() => localStorage.removeItem('studyReviewV1'));
    await page.reload(); await page.waitForTimeout(250);
    const writeClr = await page.evaluate(async () => {
      const id = REVIEW_BANK.cards.find(c => c.type === 'write').id;
      __reviewTest.start([id]);
      const cv = document.getElementById('cv');
      const r = cv.getBoundingClientRect();
      for (const [x, y] of [[0.3, 0.3], [0.6, 0.6]]) {
        cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + r.width * x, clientY: r.top + r.height * y, bubbles: true, pointerId: 1 }));
        cv.dispatchEvent(new PointerEvent('pointerup', { clientX: r.left + r.width * x, clientY: r.top + r.height * y, bubbles: true, pointerId: 1 }));
      }
      document.getElementById('seeBtn').click();
      await new Promise(r => setTimeout(r, 40));
      const afterSee = { seeHidden: document.getElementById('seeBtn').hidden, ghost: !document.getElementById('ghost').hidden, rate: !!document.querySelector('#rateBox .rate') };
      document.getElementById('clrBtn').click();
      await new Promise(r => setTimeout(r, 40));
      return {
        afterSee,
        afterClr: { seeHidden: document.getElementById('seeBtn').hidden, ghost: !document.getElementById('ghost').hidden, rate: !!document.querySelector('#rateBox .rate') }
      };
    });
    if (!writeClr.afterSee.seeHidden || !writeClr.afterSee.rate) bad('review/', '手寫卡看答案後狀態不對');
    if (writeClr.afterClr.seeHidden || writeClr.afterClr.ghost || writeClr.afterClr.rate) bad('review/', '手寫卡擦掉重寫沒回到可寫狀態：' + JSON.stringify(writeClr.afterClr));
    // 記憶樹不要用總題庫 1437 當主要分母
    await page.evaluate(() => { localStorage.removeItem('studyReviewV1'); });
    await page.reload(); await page.waitForTimeout(250);
    const treeTxt2 = await page.evaluate(() => (document.getElementById('tree') || {}).textContent || '');
    if (/共\s*1437|／共/.test(treeTxt2)) bad('review/', '記憶樹仍用總題庫當主要分母：' + treeTxt2.slice(0, 80));
    console.log('  預告／先來順序、語詞句型打散、配對／手寫／記牢顯示與標題列 OK');
  } catch (e) { bad('review/', '首頁「今天想從哪裡開始」卡住：' + e.message.split('\n')[0].slice(0, 120)); }
  // 全家罐：爸媽設定以後，根目錄選擇頁要看得到，而且選擇頁只讀不寫
  try {
    await page.evaluate(() => { const s = SRS.load(), d = SRS.dayNum(); s.jar = { goal: 10, name: '測試', d0: d }; s.days[d] = { n: 1, ok: 1, nw: 0, fin: true }; SRS.save(s); const t = new Date(), p = n => (n < 10 ? '0' : '') + n, g = {}; g[t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate())] = 1; localStorage.setItem('g1:days', JSON.stringify(g)); });
    const snap = () => page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
    const before = await snap();
    await page.goto(base); await page.waitForTimeout(200);
    const jar = await page.evaluate(() => { const b = document.getElementById('jarBox'); return b && !b.hidden ? b.innerText.replace(/\s+/g, ' ') : ''; });
    if (!/2 \/ 10/.test(jar)) bad('index.html', '全家罐：四年級和一年級今天各做完一次，選擇頁應該顯示 2 / 10（看到的是「' + jar.slice(0, 40) + '」）');
    if (await page.evaluate(() => document.documentElement.scrollWidth) > WIDTH + 1) bad('index.html', '有全家罐的時候畫面比手機寬');
    if (before !== await snap()) bad('index.html', '選擇頁改了紀錄（全家罐應該只讀不寫）');
    await page.evaluate(() => localStorage.removeItem('g1:days'));
    await page.goto(base + 'review/?selftest'); await page.waitForTimeout(300);
    console.log('  全家罐：' + jar.slice(0, 30));
  } catch (e) { bad('review/', '全家罐的檢查卡住：' + e.message.split('\n')[0].slice(0, 120)); }
  // 考考爸媽（做完以後換孩子出題）：選擇題、填數字題各抽幾張，從出題、看答案、改爸媽的答案走到成績
  if (!(await page.evaluate(() => typeof __reviewTest.quiz === 'function'))) bad('review/', '找不到考考爸媽的測試入口 __reviewTest.quiz');
  else {
    const qids = await page.evaluate(() => { const C = REVIEW_BANK.cards, some = a => a.slice().sort(() => Math.random() - 0.5).slice(0, 6).map(c => c.id); return some(C.filter(c => c.type === 'pick' && !c.listen)).concat(some(C.filter(c => c.type === 'num'))); });
    await page.evaluate(list => __reviewTest.quiz(list), qids);
    let qn = 0, qw = 0;
    try {
      for (; qn < qids.length; qn++) {
        const id = await page.evaluate(() => (__reviewTest.quizNow() || {}).id);
        await page.click('#qzSee');
        qw = Math.max(qw, await page.evaluate(() => document.documentElement.scrollWidth));
        if (!(await page.$('#quizCard .qzOpts li.ok, #quizCard .kbox.ok'))) bad('考考爸媽 ' + id, '按了看答案，卻沒有標出正確答案');
        await page.click(qn % 2 ? '#qzNo' : '#qzOk'); await page.click('#qzNext'); await page.waitForTimeout(30);
      }
      if (!(await page.$('#qzHome'))) bad('review/', '考考爸媽：題目考完了卻沒有出現成績');
    } catch (e) { bad('review/', '考考爸媽走到第 ' + (qn + 1) + ' 題卡住：' + e.message.split('\n')[0].slice(0, 120)); }
    console.log('  考考爸媽 ' + qn + ' 題，最大寬度 ' + qw);
    if (qw > WIDTH + 1) bad('review/', '考考爸媽的畫面比手機寬（' + qw + '）');
  }
  if (errs.length) bad('review/', '程式錯誤：' + uniq(errs).slice(0, 3).join('；'));
  if (ext.length) bad('review/', '連到外面的網站：' + uniq(ext).slice(0, 3).join('、'));
  await ctx.close();
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  try {
    if (mode === 'all' || mode === 'pages') await checkPages(browser, base);
    if (mode === 'all' || mode === 'review') await checkReview(browser, base);
  } finally { await browser.close(); srv.close(); }
  if (problems.length) { console.log('\n✗ 找到 ' + problems.length + ' 個問題（上面有列）'); process.exit(1); }
  console.log('✓ 頁面檢查通過');
})().catch(e => { console.log('✗ 檢查程式自己出錯：' + e.message); process.exit(1); });
