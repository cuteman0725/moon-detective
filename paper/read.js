/* =====================================================================
   國語月考的新大題（題目在 read-data.js，樣子在 read.css）
     短文　　讀一篇短短的文章，把答案的號碼（1～4）寫在格子裡。寫的時候點一下句子，可以畫線做記號
     排順序　四、五句打亂了，在括號裡寫 1、2、3……
     造詞　　給一個學過的字，寫一個兩個字的詞。詞庫有的打勾；詞庫沒有的先圈起來「請爸媽看」，先算對；空白、亂畫、沒用到那個字不給分
     照樣造句　寫在橫線上，自己打勾檢查。認真寫就給分，考卷上寫「請爸媽看」
   玩起來：每個大題旁邊有一隻睡著的小書蟲。交卷以後牠醒來，你對一題，牠就長長一節。
     寫錯的短文，書蟲會帶你回去找「答案藏在哪一句」，點對了再把號碼寫一次；訂正好補回一半的分數。
   什麼時候出現：國語小考卷和國語大考卷，一張只多 1～2 種（小考卷輪流：短文 → 造詞＋造句 → 短文 → 排順序＋造詞；大考卷：短文＋另一種）。
     原來的題目會少幾題，全部加起來還是 100 分。孩子的第一張考卷不出。其他科、其他考卷（考前卷、自己出的、印出來的）都不變。

   不放進 sh.q（考卷的題目清單）：每一種外掛都會走過 sh.q，這些題目沒有字怪、沒有卡片。自己管格子、批改、訂正。
   存什麼
     cur.x.rd（跟著草稿存）{ s:[{ k, id 或 c, p 每題幾分, z 以前看過（選項換順序用） }], w:{ '大題-小題-格子': 筆跡 }, u:{ 畫了線的句子 }, ck:[自己檢查打的勾], r:{ '大題-小題': { v, pts, max, back, b } } }
     Game.store.read { n 國語小考卷出過幾次、m 大考卷出過幾次、t 短文 / s 排順序 / e 造句 / w 造詞：{ id: { d 上次寫的日子, p 上次排進考卷的日子, x 上次錯了 } } }
     考卷夾那一張 doc.rd（和 cur.x.rd 一樣）；歷史紀錄多一個 rd（考了哪幾種）
   別的檔案可以用
     Read.deal(k, o) 排考卷以前先挑好這次考什麼　Read.trim(plan) 原來的題目少幾題　Read.hush(fn) 排題的時候，避開短文裡印著的字
     Read.fit(list) 重新分配分數　Read.has() 這一張有沒有新大題　Read.grade() 批改，回傳幾分　Read.still(sh, d) 畫在舊考卷上　Read.sum(d) 舊考卷上這幾題幾分
     Read.secHTML(sec, 大題幾號, si) 一個大題的畫面（截圖檢查用）　Read.force = ['text:t3', 'sort:s1', …] 測試：下一張一定考這幾個
   改完題目要檢查：每一題四個選項、ev 句子的號碼、排順序的 o；每一篇在平板和手機上都要看一次。
   ===================================================================== */
(function () {
  'use strict';
  if (!window.Game || !window.ReadData) return; var G = Game, D = ReadData, F = FX, S = Sheet, P = Paper, el = G.el, $ = G.$, $$ = G.$$, R = window.Read = {}, now = null, fresh = null, items = [], store = G.store.read = G.store.read || {};
  ['t', 's', 'e', 'w'].forEach(function (k) { store[k] = store[k] || {}; });
  var BOOK = { text: ['t', D.TEXT], sort: ['s', D.SORT], make: ['e', D.MAKE] }, NAP = 10, SOON = 3, LONG = 14; // NAP 同一篇隔幾天才會再出現；SOON 寫錯的隔幾天回來；LONG 短文：至少隔兩個星期（太快再看到，記得的是答案，不是讀懂）
  function find(k, id) { return BOOK[k][1].filter(function (x) { return x.id === id; })[0]; }
  function rand(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* 印出來的短文：以前看過的（s.z），選項換順序 */
  function text(s) {
    var x = find('text', s.id); if (!s.z) return x;
    return Object.assign({}, x, { q: x.q.map(function (q, i) { var r = rand(s.z * 977 + i * 31), l = q.o.map(function (o, j) { return [r(), j]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (y) { return y[1]; }); return Object.assign({}, q, { o: l.map(function (j) { return q.o[j]; }), a: l.indexOf(q.a - 1) + 1 }); }) });
  }
  function lines(t) { var o = []; t.b.forEach(function (b) { (b.p || b.l || []).forEach(function (x) { o.push(x); }); if (b.t) b.t.slice(1).forEach(function (r) { o.push(r.join('　')); }); }); return o; } // 短文的每一句（表格一列算一句）

  /* ---------- 這次考什麼 ---------- */
  function pick(k, r, ban, today, big) { // 寫錯的過幾天先回來 → 沒看過的 → 很久沒看的 → 最久以前的。大考的短文：沒看過的一定排最前面
    var nap = k === 'text' ? LONG : NAP, soon = k === 'text' ? LONG : SOON, m = store[BOOK[k][0]], l = BOOK[k][1].map(function (x) { var y = m[x.id] || {}, last = Math.max(y.d || 0, y.p || 0), ago = today - last, txt = k === 'text' ? JSON.stringify(x) : k === 'sort' ? x.s.join('') : x.m + x.e, hit = ban.split('').filter(function (c) { return txt.indexOf(c) >= 0; }).length;
      return { x: x, v: (y.x && ago >= soon ? big ? 1.8 : 0 : !last ? 1 : ago >= nap ? 2 : 3 + (nap - ago) / nap * (k === 'text' ? 4 : 1)) * 10 + Math.min(hit, 2) * (k === 'text' ? 2 : 4) + r() * 3 }; }); // 昨天寫錯、今天一定要考的字，盡量不要印在短文裡
    return l.sort(function (a, b) { return a.v - b.v; })[0].x.id;
  }
  function words(n, r, ban, o, txt) { // 造詞：學過的字，寫過的先出；短文印過的、今天要考的字不出
    var st = o.st, m = store.w, l = REVIEW_BANK.cards.filter(function (c) { return c.s === 'cn' && c.type === 'write' && D.WORD[c.c] && SRS.unitOn(st, c.u, c.later) && ban.indexOf(c.c) < 0 && txt.indexOf(c.c) < 0; }).map(function (c) { var y = m[c.c] || {}, ago = o.today - Math.max(y.d || 0, y.p || 0); return [(y.x && ago >= SOON ? -2 : 0) + (ago < NAP ? 3 : 0) + (st.cards[c.id] ? 0 : 1) + r(), c.c]; });
    return l.sort(function (a, b) { return a[0] - b[0]; }).slice(0, n).map(function (x) { return x[1]; });
  }
  var MENU = [['text'], ['word3', 'make'], ['text'], ['sort', 'word2']], MORE = [['word2'], ['make'], ['sort']];
  R.deal = function (k, o) {
    fresh = null; if (o.s !== 'cn' || k !== 'quiz' && k !== 'big' && k !== 'mix' && !(k === 'sec' && Mix.rd())) return; /* 小月考從第一張就有造詞 1 題、短文 1 篇（第一次用最短的那一篇） */
    var r = rand(o.seed ^ 0x51ed), ban = o.first.map(function (f) { var c = G.bankCard(f.id); return c && c.type === 'write' ? c.c : ''; }).join(''), want = R.force || (k === 'mix' ? ['word1', G.store.hist.length ? 'text' : 'text:t7'] : k === 'sec' ? Mix.rd() : k === 'big' ? ['text'].concat(MORE[(store.m || 0) % 3]) : MENU[(store.n || 0) % 4]), txt = '', secs = [], z;
    want.forEach(function (w) {
      var a = w.split(':'), t = a[0].replace(/\d/, ''), n = +(a[0].match(/\d/) || [3])[0], x; if (t === 'word') { x = a[1] ? a[1].split('') : words(n, r, ban, o, txt); if (x.length) secs.push({ k: t, c: x }); return; }
      x = a[1] || pick(t, r, ban, o.today, k === 'big'); z = t === 'text' && store.t[x] ? o.seed % 9973 + 1 : 0; store[BOOK[t][0]][x] = Object.assign({}, store[BOOK[t][0]][x], { p: o.today }); /* 同一張要兩篇的時候，不會拿到同一篇 */ secs.push(z ? { k: t, id: x, z: z } : { k: t, id: x }); x = find(t, x); txt += JSON.stringify(t === 'text' ? [x.t, x.b, x.q] : t === 'sort' ? x.s : [x.m, x.e]);
    });
    if (R.force || k === 'mix' || k === 'sec') R.force = null; else store[k === 'big' ? 'm' : 'n'] = (store[k === 'big' ? 'm' : 'n'] || 0) + 1;
    secs.forEach(function (s) { (s.c || [s.id]).forEach(function (i) { var b = store[s.k === 'word' ? 'w' : BOOK[s.k][0]]; b[i] = b[i] || {}; b[i].p = o.today; }); txt += (s.c || []).join(''); });
    fresh = { s: secs, w: {}, u: {}, ck: [0, 0, 0], txt: txt, keep: o.first.map(function (f) { return f.id; }), as: o.first.map(function (f) { return f.as; }), big: k === 'big', ten: k === 'mix' || k === 'sec' /* 每題 10 分 */ };
  };
  /* 原來的題目少幾題（昨天寫錯、今天一定要考的不能少） */
  R.trim = function (pl) {
    if (!fresh || !pl || fresh.ten) return pl; var lim = fresh.big ? { zi: 6, yin: 2, gai: 4, tian: 3 } : { zi: 4, yin: 2, gai: 2, tian: 1 }, out = pl.map(function (p) { var o = Object.assign({}, p); if (!p.x && lim[p.type]) o.n = Math.min(p.n, Math.max(lim[p.type], fresh.as.filter(function (t) { return t === p.type; }).length)); return o; }); if (pl.must) out.must = pl.must; return out;
  };
  /* 短文印出來的字就不要考（答案會被看到）；今天一定要叫醒的除外 */
  R.hush = function (fn) {
    if (!fresh) return fn(); var s0 = P.skip, f = fresh; P.skip = function (c) { if (s0 && s0(c)) return true; if (f.keep.indexOf(c.id) >= 0) return false; var a = c.type === 'write' ? c.c : c.type === 'spot' ? (/<b>(.+?)<\/b>/.exec(c.fix || '') || [])[1] || '' : c.type === 'pick' && c.opts && typeof c.ai === 'number' ? ('' + c.opts[c.ai]).replace(/<[^>]+>/g, '') : ''; return a.length > 0 && a.length < 3 && a.split('').some(function (x) { return f.txt.indexOf(x) >= 0; }); };
    try { return fn(); } finally { P.skip = s0; }
  };
  function count(s) { return s.k === 'text' ? find('text', s.id).q.length : s.k === 'sort' ? find('sort', s.id).s.length : s.k === 'word' ? s.c.length : 1; }
  /* 分數：每一大題裡每一題一樣多，全部加起來剛好 100 */
  R.fit = function (list) {
    if (!fresh) return; var base = fresh.ten ? { text: 10, sort: 5, word: 10, make: 10 } : fresh.big ? { text: 6, sort: 3, word: 3, make: 8 } : { text: 7, sort: 3, word: 5, make: 10 }, a = list.map(function (s) { return { n: s.i.length, p: s.i.length ? s.i.reduce(function (t, x) { return t + x[1]; }, 0) / s.i.length : 0 }; }), b = fresh.s.map(function (s) { return { n: count(s), p: base[s.k] }; });
    var T = 100 - b.reduce(function (t, x) { return t + x.n * x.p; }, 0), sum = a.reduce(function (t, x) { return t + x.n * x.p; }, 0) || 1, all = a.map(function (x) { return { n: x.n, p: Math.max(1, Math.min(10, Math.round(x.p * T / sum))), w: 1 }; }).concat(b.map(function (x) { return { n: x.n, p: x.p, w: 1.5 }; })), best = null;
    var tries = 0; (function go(i, left, cost, l) { if (best && cost >= best.c || tries++ > 2e5) return; if (i === all.length) { if (!left) best = { c: cost, l: l.slice() }; return; } for (var d = 0; d < 9; d++) { var e = d % 2 ? (d + 1) / 2 : -d / 2, p = all[i].p + e; if (p < 1 || p > 10 && i < a.length || p * all[i].n > left) continue; l.push(p); go(i + 1, left - p * all[i].n, cost + e * e * all[i].w, l); l.pop(); } })(0, 100, 0, []);
    var l = best ? best.l : all.map(function (x) { return x.p; }); if (!best) { T = 100 - all.reduce(function (t, x) { return t + x.n * x.p; }, 0); } else T = 0;
    list.forEach(function (s, i) { s.p = l[i]; s.i.forEach(function (x) { x[1] = l[i]; }); }); fresh.s.forEach(function (s, i) { s.p = l[a.length + i]; }); if (T && list[0]) for (var z = 0; T && z < 200; z++) { var q = list[z % list.length], y = q.i[(z / list.length | 0) % q.i.length], g = T > 0 ? 1 : -1; if (y[1] + g > 0) { y[1] += g; T -= g; } } // 湊不出每題一樣多：從前面一題一題補
    delete fresh.txt; delete fresh.keep; delete fresh.as;
  };
  R.has = function () { return !!(now || fresh); };

  /* ---------- 印在考卷上 ---------- */
  var HD = { text: ['讀短文', '讀完再回答，把號碼寫在格子裡。'], sort: ['排順序', '寫 1、2、3……，排成一件事。'], word: ['造詞', '用這個字，寫一個兩個字的詞。'], make: ['照樣造句', '照著例句的樣子，寫一句新的。'] };
  function passage(t) { // 每一句包成一塊，寫的時候可以畫線，訂正的時候可以點
    var n = 0, h = ''; t.b.forEach(function (b) { if (b.t) { h += '<table><tr>' + b.t[0].map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' + b.t.slice(1).map(function (r) { return '<tr class="rdSn" data-n="' + n++ + '">' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; return; }
      if (b.l) h += b.l.map(function (x) { return '<p class="ln"><span class="rdSn" data-n="' + n++ + '">' + x + '</span></p>'; }).join(''); else h += '<p' + (/^.{1,5}：$/.test(b.p[0]) ? ' class="ln"' : '') + '>' + b.p.map(function (x) { return '<span class="rdSn" data-n="' + n++ + '">' + x + '</span>'; }).join('') + '</p>'; }); return h;
  }
  function opts(q) { return '<ul class="rdOp' + (q.o.some(function (x) { return x.length > 11; }) ? ' one' : '') + '">' + q.o.map(function (x, i) { return '<li><b>' + '①②③④'[i] + '</b>' + x + '</li>'; }).join('') + '</ul>'; }
  function box(k, key) { return '<span class="box ' + k + '" data-r="' + key + '"></span>'; }
  function strong(q) { return q.replace(/不是|不對|不能|不用/, '<em>$&</em>'); }
  R.secHTML = function (s, no, si) {
    var n = count(s), h = '', x, u = s.k === 'sort' ? '格' : '題', key = function (i, b) { return si + '-' + i + '-' + b; };
    if (s.k === 'text') { x = text(s); h = '<div class="rdT" data-k="' + x.k + '"><h3>' + x.t + '</h3>' + passage(x) + '</div>' + x.q.map(function (q, i) { return '<div class="rdQ" data-i="' + i + '">' + box('dig', key(i, 0)) + '<div class="rdB"><p><b class="no">' + (i + 1) + '.</b>' + strong(q.q) + '</p>' + opts(q) + '</div></div>'; }).join(''); }
    if (s.k === 'sort') { x = find('sort', s.id); h = '<div class="rdQ rdSort" data-i="0">' + x.o.map(function (a, i) { return '<div class="rdRow"><span class="rdBr">' + box('dig', key(0, i)) + '</span><span class="rdTx">' + x.s[a - 1] + '</span></div>'; }).join('') + '</div>'; }
    if (s.k === 'word') h = '<div class="rdWs">' + s.c.map(function (c, i) { return '<div class="rdQ rdW" data-i="' + i + '"><b class="no">' + (i + 1) + '.</b><b class="rdC">' + c + '</b><span class="rdPr">' + box('han', key(i, 0)) + box('han', key(i, 1)) + '</span></div>'; }).join('') + '</div>';
    if (s.k === 'make') { x = find('make', s.id); h = '<div class="rdQ rdM" data-i="0"><p class="rdPt"><b>' + x.m + '</b></p><p class="rdEx"><i>例</i>' + mark(x) + '</p><div class="rdLn" data-r="' + key(0, 0) + '"></div><div class="rdCk"><span>寫完自己檢查：</span>' + ['有用到那幾個字', '最後有句號', '念一次，很通順'].map(function (t, i) { return '<button type="button" data-c="' + i + '" aria-pressed="false"><i></i>' + t + '</button>'; }).join('') + '</div></div>'; }
    return '<section class="sec h rdS rd-' + s.k + '" data-si="' + si + '"><h2>' + P.NO[no] + '、' + HD[s.k][0] + '<small>：' + HD[s.k][1] + '（' + (n > 1 ? '每' + u + ' ' + s.p + ' 分，共 ' + s.p * n : s.p) + ' 分）</small></h2><span class="rdWm" aria-hidden="true">' + worm(0, 'nap') + '</span><div class="rdIt">' + h + '</div></section>';
  };
  function mark(x) { var t = x.e, o = '', i = 0; x.k.forEach(function (w) { var j = t.indexOf(w, i); if (j < 0) return; o += t.slice(i, j) + '<u>' + w + '</u>'; i = j + w.length; }); return o + t.slice(i); }
  /* 小書蟲：n 幾節（吃到幾題）、m nap 睡覺、up 醒了、yum 吃到了、sad 沒吃到 */
  function worm(n, m) {
    var L = Math.min(9, n + 2), w = 34 + L * 15, h = '', i, x; for (i = L - 1; i >= 0; i--) { x = w - 32 - i * 15; h += '<ellipse class="sg" style="--d:' + i + '" cx="' + x + '" cy="' + (i ? 40 : 38) + '" rx="12" ry="' + (i ? 11 : 12) + '" fill="' + (i % 2 ? '#a9d65c' : '#8cc63f') + '"/>'; }
    x = w - 19; h += '<g class="hd"><path d="M' + (x - 6) + ' 15q-4 -9 -9 -10M' + (x + 6) + ' 15q3 -9 8 -10" fill="none"/><circle cx="' + x + '" cy="28" r="15" fill="#b8e06a"/>' + (m === 'nap' ? '<path d="M' + (x - 9) + ' 28q4 4 7 0M' + (x + 3) + ' 28q4 4 7 0" fill="none"/>' : '<circle cx="' + (x - 5) + '" cy="26" r="5.6" fill="#fff"/><circle cx="' + (x + 7) + '" cy="26" r="5.6" fill="#fff"/><circle class="pu" cx="' + (x - 4) + '" cy="' + (m === 'sad' ? 28 : 26) + '" r="2.2" fill="#2a2140" stroke="none"/><circle class="pu" cx="' + (x + 8) + '" cy="' + (m === 'sad' ? 28 : 26) + '" r="2.2" fill="#2a2140" stroke="none"/><path d="M' + (x + 0.6) + ' 26h.8" />')
      + (m === 'yum' ? '<path d="M' + (x - 5) + ' 34q6 8 12 0z" fill="#e8536b"/>' : m === 'sad' ? '<path d="M' + (x - 3) + ' 38q4 -4 8 0" fill="none"/>' : '<path d="M' + (x - 3) + ' 35q4 3 8 0" fill="none"/>') + '</g>';
    return '<svg class="rdWorm w-' + m + '" viewBox="0 0 ' + w + ' 54" style="width:' + w + 'px" stroke="#2a2140" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + h + (m === 'nap' ? '<text x="' + (x + 8) + '" y="12" font-size="12" fill="#6a6480" stroke="none">z</text>' : '') + '</svg>';
  }
  R.worm = worm; R.n = function () { return items.length; };

  /* ---------- 開始寫：排在所有外掛的前面，考卷先長好 ---------- */
  G.on('write', function (o) {
    var x = o.cur.x, sh = o.sh; if (!o.half && fresh) x.rd = fresh; fresh = null; now = null; items = []; if (!x.rd || !x.rd.s || o.cur.s !== 'cn') return; now = x.rd; build(sh);
    var lock0 = sh.lock; sh.lock = function (on) { lock0.call(sh, on); items.forEach(function (t) { t.pads.forEach(function (p) { p.lock(sh.locked); }); }); }; // 手機上：這幾格直接寫，不用放大
    var re0 = sh.regain; sh.regain = function (q) { if (sh.now == null) { sh.first = sh.q.reduce(function (a, y) { return a + (y.res ? y.res.pts : 0); }, 0) + R.pts(); sh.now = sh.first; } return re0.call(sh, q); };
  });
  G.hooks.write.unshift(G.hooks.write.pop());
  /* 等大考卷的封面翻開以後，才把沒寫的題目算進「還有幾題」 */
  G.on('write', function (o) {
    if (!now) return; var sh = o.sh, b0 = sh.blank, me = now; sh.blank = function () { return b0.call(sh).concat(sh.part && sh.part.length < sh.q.length || now !== me ? [] : items.filter(function (t) { return t.pads.every(function (p) { return p.empty(); }); }).map(function (t) { return { it: { type: 'yin', boxes: [], q: '' }, el: t.el, m: sh.q[0].m, i: 90 + t.no, pads: t.pads, rd: 1 }; })); }; if (sh.o && sh.o.onChange) sh.o.onChange(null);
  });
  function build(sh) {
    var secs = $$('.sec', sh.el), last = secs[secs.length - 1], no = secs.length, h = now.s.map(function (s, si) { return R.secHTML(s, no + si, si); }).join(''); last.insertAdjacentHTML('afterend', h); items = [];
    now.s.forEach(function (s, si) { var e = $('.rdS[data-si="' + si + '"]', sh.el); $$('.rdQ', e).forEach(function (q, i) { var t = { k: s.k, s: s, si: si, i: i, key: si + '-' + i, el: q, sec: e, pads: [], no: items.length, max: s.k === 'sort' ? s.p * count(s) : s.p }; items.push(t); $$('[data-r]', q).forEach(function (b, bi) { t.pads.push(pad(sh, t, b, bi)); }); }); });
    $$('.rdS .rdSn', sh.el).forEach(function (e) { var k = e.closest('.rdS').getAttribute('data-si') + '-' + e.getAttribute('data-n'); e.classList.toggle('ul', !!now.u[k]); e.onclick = function () { if (sh.locked) return; if (now.u[k]) delete now.u[k]; else now.u[k] = 1; F.snd('write'); e.classList.toggle('ul', !!now.u[k]); touch(sh); }; });
    $$('.rdCk button', sh.el).forEach(function (b, i) { var on = function () { b.classList.toggle('on', !!now.ck[i]); b.setAttribute('aria-pressed', !!now.ck[i]); }; on(); b.onclick = function () { if (sh.locked) return; now.ck[i] = now.ck[i] ? 0 : 1; F.snd('write'); on(); touch(sh); }; });
  }
  function touch(sh) { if (sh.o && sh.o.onChange) sh.o.onChange(null); }
  G.on('keep', function () { items.forEach(function (t) { t.pads.forEach(function (p) { if (p.rdNew) p.rdNew(); }); }); }); // 剛寫完就關掉、切出去：最後那一格也要存到
  function wants(t, bi) { return t.k === 'text' ? '' + text(t.s).q[t.i].a : t.k === 'sort' ? '' + find('sort', t.s.id).o[bi] : t.k === 'word' ? Mix.eg(t.s.c[t.i], list(t.s.c[t.i])[0])[bi] : ''; }
  function list(c) { return D.WORD[c] && D.WORD[c].length ? D.WORD[c] : [c + c]; }
  function pad(sh, t, b, bi) {
    var key = t.key + '-' + bi, wk = t.k === 'make', p = Pad.make(b, { want: wk ? undefined : wants(t, bi), k: wk ? undefined : t.k === 'word' ? 'han' : 'dig', work: wk, lw: wk ? 3 : undefined, label: HD[t.k][0] + '第 ' + (t.i + 1) + ' 題的格子', idle: 700,
      onStroke: function () { b.classList.add('has'); F.snd('write'); p.rdNew = put; if (wk) save(); touch(sh); }, onIdle: save, onClear: function () { b.classList.remove('has'); save(); touch(sh); } });
    function put() { p.rdNew = null; if (sh.locked || !now) return; var k = p.empty() ? '' : p.save(!wk); if (k) now.w[key] = k; else delete now.w[key]; } function save() { if (sh.locked) return; put(); touch(sh); }
    sh.rub(b, p, { it: { boxes: [] }, pads: [p] }); if (now.w[key]) { p.load(now.w[key]); b.classList.add('has'); } return p;
  }

  /* ---------- 批改 ---------- */
  function plaus(p, best) { // 看起來是不是一個字（亂畫的不算）
    if (p.count() < 2) return false; var pr = HW.prepare(p.strokes()), l = HW.guess(pr, 14), i, r; for (i = 0; i < l.length; i++) { r = HW.compare(pr, l[i]); if (r && r.sim > 0.87 && r.cost < 0.62) return true; } return false;
  }
  function judgeWord(c, p) {
    if (p.every(function (x) { return x.empty(); })) return { v: 'blank', b: [0, 0], w: '空白的。' }; if (p[0].empty() || p[1].empty()) return { v: 'wrong', b: p.map(function (x) { return x.empty() ? 0 : 1; }), w: '要寫兩個字。' };
    var at = p.map(function (x) { return x.check(c).v; }), pos = [0, 1].filter(function (i) { return at[i] === 'ok'; }), soft = !pos.length && [0, 1].filter(function (i) { return at[i] === 'almost'; }), i, j, q, l, r, near = false;
    if (!pos.length && !soft.length) { /* 「漫」寫成「慢」：說他寫成哪一個字 */
      r = p.map(function (x) { var a = HW.check(x.strokes(), c, {}), m = a.v === 'other' && a.as && HW.compare(HW.prepare(x.strokes()), c); return { as: a.as, s: m ? m.s : 0 }; }); i = r[0].s >= r[1].s ? 0 : 1;
      if (r[i].s > 0.68 && r[i].s - r[1 - i].s > 0.05) return { v: 'wrong', b: i ? [1, 0] : [0, 1], w: '寫成「' + r[i].as + '」了，要用「' + c + '」。' };
    }
    if (!pos.length) return { v: 'wrong', b: soft.length ? [soft[0] ? 1 : 0, soft[0] ? 0 : 1] : [0, 0], w: soft.length ? '「' + c + '」這個字，再看清楚一點。' : '沒有看到「' + c + '」。' };
    for (i = 0; i < pos.length; i++) { q = p[1 - pos[i]]; l = list(c).filter(function (w) { return w[pos[i]] === c; }).map(function (w) { return w[1 - pos[i]]; }); for (j = 0; j < l.length; j++) { r = q.check(l[j]); if (r.v === 'ok') return { v: 'ok', b: [1, 1], t: pos[i] ? l[j] + c : c + l[j] }; if (r.v === 'almost') near = true; else if (Mix.sure(q.strokes(), l[j], r)) return { v: 'ok', b: [1, 1], t: pos[i] ? l[j] + c : c + l[j] }; else if (r.v === 'unsure' && !r.poor && HW.has(l[j])) near = true; /* 上、山、十這種筆畫少的字常常看不清楚，不能冤枉 */ } }
    if (pos.length === 2) return { v: 'wrong', b: [1, 0], w: '兩個字都寫了「' + c + '」。' };
    q = 1 - pos[0]; if (near || plaus(p[q])) return { v: 'see', b: [1, 1], w: near ? '有一個字差一點點，再寫一次。' : '這個詞我沒聽過，換一個試試。' }; /* 先不給分，訂正的時候再造一個 */ return { v: 'wrong', b: q ? [1, 0] : [0, 1], w: '有一格看不出是什麼字。' };
  }
  /* 造句認不認真：不看寫什麼，只看像不像在寫字（筆畫夠多、排成一排、不是一直塗） */
  function serious(p) {
    var st = p.strokes(), n = st.length, long = 0, cells = {}, rows = Math.max(1, Math.round(p.h / 60)), W = 100, H = W * p.h / p.w, u = H / rows; if (!n) return 0; if (p.h > p.w) return 0;
    st.forEach(function (s) { var a = [1e9, 1e9, -1e9, -1e9], L = 0; s.forEach(function (o, i) { a = [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[0]), Math.max(a[3], o[1])]; if (i) L += Math.hypot(o[0] - s[i - 1][0], o[1] - s[i - 1][1]); }); var d = Math.hypot(a[2] - a[0], a[3] - a[1]); if (d > u * 1.7 || L > u * 6) long++; cells[Math.floor((a[0] + a[2]) / 2 / (u * 0.8)) + ',' + Math.floor((a[1] + a[3]) / 2 / u)] = 1; });
    var c = Object.keys(cells).length; return long > n * 0.25 ? -1 : n >= 20 && c >= 6 ? 2 : n >= 8 && c >= 3 ? 1 : -1; // 2 認真寫了、1 寫太短、-1 看不出是句子
  }
  function judge(t) {
    var r, x, b; if (t.k === 'text' || t.k === 'sort') { b = t.pads.map(function (p, i) { return p.empty() ? 0 : p.check(wants(t, i)).v === 'ok' ? 1 : 0; }); x = b.filter(Boolean).length; r = { v: t.pads.every(function (p) { return p.empty(); }) ? 'blank' : x === b.length ? 'ok' : 'wrong', b: b, pts: Math.round(t.max * x / b.length) }; }
    else if (t.k === 'word') { r = judgeWord(t.s.c[t.i], t.pads); r.pts = r.v === 'ok' ? t.max : 0; }
    else { x = serious(t.pads[0]); r = { v: !x ? 'blank' : x === 2 ? 'see' : 'wrong', b: [x === 2 ? 1 : 0], pts: x === 2 ? t.max : x === 1 ? Math.floor(t.max / 2) : 0, w: x === 2 ? '' : x === 1 ? '這一句太短了，再寫長一點。' : x < 0 ? '看不出來是一句話。' : '還沒寫。' }; }
    r.max = t.max; return r;
  }
  function pen(e, k, st) { e.insertAdjacentHTML('beforeend', S.pen(k, { style: st })); }
  var TICK = 'left:18%;top:6%;width:92%;height:88%', RING = 'left:-9%;top:-9%;width:118%;height:118%';
  function draw(t, r) { // 紅筆
    var bx = $$('[data-r]', t.el); t.el.classList.add('marked', 'r-' + r.v); if (t.k === 'make') { if (r.v === 'see') pen(bx[0], 'tick', 'right:8px;bottom:6px;width:58px;height:58px'); else pen(bx[0], 'circle', 'left:1%;top:8%;width:40%;height:80%'); }
    else if (r.v === 'see') { pen(t.el.querySelector('.rdPr'), 'circle', 'left:-4%;top:-12%;width:108%;height:124%'); } else if (t.k === 'word' && r.v === 'ok') pen(bx[1], 'tick', TICK); else bx.forEach(function (e, i) { pen(e, r.b[i] ? 'tick' : 'circle', r.b[i] ? TICK : RING); });
    if (r.v === 'see') t.el.insertAdjacentHTML('beforeend', t.k === 'word' ? '<span class="rdWhy">' + r.w + '</span>' : '<span class="rdSee">請爸媽看</span>'); else if (r.w) t.el.insertAdjacentHTML('beforeend', '<span class="rdWhy">' + r.w + '</span>'); if (r.pts < r.max) t.el.insertAdjacentHTML('beforeend', '<span class="minus">－' + (r.max - r.pts) + '</span>');
  }
  function wormOf(t, m) { var w = $('.rdWm', t.sec), n = items.filter(function (x) { return x.si === t.si && now.r && now.r[x.key] && now.r[x.key].pts === x.max; }).length; if (!w) return null; w.innerHTML = worm(n, m); return w; }
  R.pts = function () { return now && now.r ? Object.keys(now.r).reduce(function (a, k) { return a + now.r[k].pts; }, 0) : 0; };
  R.tally = function () { var l = now && now.r ? Object.keys(now.r).map(function (k) { return now.r[k]; }) : []; return { q: l.length, ok: l.filter(function (r) { return r.pts === r.max; }).length, bl: l.filter(function (r) { return r.v === 'blank'; }).length }; }; // 這幾大題有幾題、對幾題、空幾題（給爸媽的小卡要一起算）
  /* 每一題一筆，給小卡用（honest.js、tonight.js）。mz＝哪幾格是亂塗：造詞寫得像一個字就不算（不一定是我會認的字） */
  R.each = function () { return items.filter(function (t) { return now && now.r && now.r[t.key]; }).map(function (t) { var r = now.r[t.key]; return { key: t.key, k: t.k, c: t.k === 'word' ? t.s.c[t.i] : '', t: t.k === 'text' ? find('text', t.s.id).t : '', r: r, max: t.max, pads: t.pads, mz: t.pads.map(function (p, i) { return t.k !== 'make' && !p.empty() && !r.b[i] && (p.strokes().some(P.zig) || t.k !== 'word' && P.mess(p.check(wants(t, i)), p) || t.k === 'word' && p.count() < 4 && P.mess(p.check(wants(t, i)), p) && !plaus(p)); }) }; }); };
  R.sum = function (d) { var r = d && d.rd && d.rd.r; return r ? Object.keys(r).reduce(function (a, k) { return a + r[k].pts + (r[k].back || 0); }, 0) : 0; };
  R.grade = async function () {
    if (!now) return 0; var me = G.cur, today = G.today, w = function (ms) { return me.hop || F.calm ? null : F.wait(ms); }, i, t, r, last = null, e, run = 0; now.r = {};
    items.forEach(function (x) { x.pads.forEach(function (p) { p.lock(true); }); });
    for (i = 0; i < items.length; i++) {
      t = items[i]; r = judge(t); now.r[t.key] = r; if (t.sec !== last) { last = t.sec; if (!me.hop) await G.see(t.k === 'text' ? t.el : t.sec); wormOf(t, 'up'); await w(160); } if (me !== G.cur) return 0;
      draw(t, r); if (!me.hop) F.snd(r.v === 'wrong' || r.v === 'blank' ? 'circle' : 'tick'); e = wormOf(t, r.pts === r.max ? 'yum' : 'sad'); if (r.pts === r.max) { run++; if (!me.hop) F.snd('chomp'); } if (!me.hop && e && t.k === 'word' && r.v === 'see') G.sayAt(e, r.w, 2200); if (!me.hop && e) F.bump(e, r.pts === r.max ? 1.25 : 0.9); await w(t.k === 'sort' || t.k === 'make' ? 420 : 300); if (me !== G.cur) return 0;
    }
    now.s.forEach(function (s, si) { (s.c || [s.id]).forEach(function (id, n) { var b = store[s.k === 'word' ? 'w' : BOOK[s.k][0]], l = items.filter(function (x) { return x.si === si && (s.k !== 'word' || x.i === n); }); b[id] = { d: today, p: today, x: l.some(function (x) { return now.r[x.key].pts < x.max; }) ? 1 : 0 }; }); }); G.save(); return R.pts();
  };
  if (window.Folder) { var pk0 = Folder.pack; Folder.pack = function (sh) { var d = pk0(sh); if (now && now.r && sh === G.sh) { d.rd = JSON.parse(JSON.stringify(now)); G.store.hist[G.store.hist.length - 1].rd = now.s.map(function (s) { return s.k; }); } return d; }; } // 收進考卷夾的時候，一起放進去
  R.doc = function (h) { return window.Folder && Folder.doc(h); }; G.on('score', function () { if (now && now.r) items.forEach(function (t) { if (t.k === 'word' && now.r[t.key].v === 'see') Mix.word(t, now.r[t.key], G.store.hist[G.store.hist.length - 1]); }); }); /* 沒聽過的詞，記下來給爸媽看 */
  function doc() { return window.Folder && Folder.doc(G.store.hist[G.store.hist.length - 1]); }
  function keep() { var d = doc(); if (!d) return; d.rd = JSON.parse(JSON.stringify(now)); Folder.keep(G.store.hist[G.store.hist.length - 1], d); }

  /* ---------- 訂正：書蟲帶你回去找 ---------- */
  /* 還要訂正哪幾題：前面已經救了 3 個就只問 1 題，救了 1、2 個問 2 題，都沒有問 3 題。沒聽過的詞先問，才拿得回分數 */
  function todo() { if (!now || !now.r || now.done) return []; var n = G.sh ? G.sh.q.filter(function (q) { return q.fixed; }).length : 0; return items.filter(function (t) { return now.r[t.key].pts < t.max; }).sort(function (a, b) { return (now.r[b.key].v === 'see') - (now.r[a.key].v === 'see') || a.no - b.no; }).slice(0, n > 2 ? 1 : n ? 2 : 3); }
  R.left = function () { return todo().length; }; // easy.js 的按鈕要說清楚：先餵書蟲，再打頭目
  G.on('ready', async function () {
    if (!now || !now.r || now.done) return; var me = G.cur, l = todo(), i, t, sh = G.sh, g, h, r0; now.done = 1;
    for (i = 0; i < l.length; i++) {
      t = l[i]; G.bar(l.length > 1 ? '書蟲還餓著：' + (i + 1) + '／' + l.length : '餵飽書蟲，就去打頭目！'); await G.see(t.el); if (me !== G.cur) return; g = await FIX[t.k](t); if (me !== G.cur || G.sh !== sh) return; if (!g) continue;
      t.el.classList.add('fixed'); $$('.p-circle', t.el).forEach(function (c) { c.classList.add('soft'); }); r0 = now.r[t.key].v; g = sh.regain({ res: g === 'full' ? { max: t.max * 2, pts: 0 } : now.r[t.key], el: t.el }); /* 換了一個詞庫有的詞：分數全部拿回來 */ now.r[t.key].back = g; now.r[t.key].v = 'fixed'; h = G.store.hist[G.store.hist.length - 1]; h.now = sh.now; if (r0 === 'see' && t.k === 'word') Mix.word(t, now.r[t.key], h); G.tell('rdfix', t.key); wormOf(t, 'yum'); F.snd('chomp'); G.bar(sh.first + ' → ' + sh.now + ' 分', true); keep(); G.save(); await F.wait(420); if (me !== G.cur) return;
    }
  });
  G.hooks.ready.unshift(G.hooks.ready.pop());
  function reink(t, bi, ink) { var p = t.pads[bi]; now.w[t.key + '-' + bi] = ink; now.blue = now.blue || {}; now.blue[t.key + '-' + bi] = 1; p.ink = '#2563c9'; p.load(ink); p.el.classList.add('has'); }
  function head(t, m) { return '<div class="rdHd">' + worm(1, 'up') + '<h3>' + t + '</h3></div>' + (m ? '<p class="msg rdMsg" aria-live="polite">' + m + '</p>' : ''); }
  function digPad(b, want, m) { return Pad.make(b, { want: '' + want, k: 'dig', big: b.classList.contains('big'), label: '訂正的格子', onStroke: function () { F.snd('write'); if (m) m.textContent = ''; } }); }
  function good(pn, b, ok, v) { var c = F.at(b); F.snd('up'); F.burst(c[0], c[1], { n: 14 }); setTimeout(function () { pn.close(); ok(v); }, 620); }
  var FIX = {
    text: function (t) {
      var x = text(t.s), q = x.q[t.i], pn = S.panel({ cls: 'rdFx' }), miss = 0; return new Promise(function (ok) {
        pn.body.innerHTML = head('答案藏在哪一句？') + '<p class="rdQq">' + strong(q.q) + '</p><div class="rdT rdHunt"><h3>' + x.t + '</h3>' + passage(x) + '</div><p class="msg" aria-live="polite">點一點那一句。</p><div class="btns"><button type="button" class="yes rdAsk" hidden>找不到，給我看</button></div>'; var m = $('.msg', pn.body), done = false;
        function found(e) { if (done) return; done = true; $$('.rdSn', pn.body).forEach(function (s) { if (q.ev.indexOf(+s.getAttribute('data-n')) >= 0) s.classList.add('hit'); else s.classList.add('dim'); }); m.textContent = e ? '找到了！' : '在這裡，再讀一次。'; if (e) { F.snd('chomp'); var c = F.at(e); F.burst(c[0], c[1], { n: 8 }); } else $('.rdSn.hit', pn.body).scrollIntoView({ block: 'center' }); var y = $('.yes', pn.body); y.hidden = false; y.classList.remove('rdAsk'); y.textContent = '再寫一次號碼'; y.onclick = write; }
        $$('.rdSn', pn.body).forEach(function (s) { s.onclick = function () { if (done) return; if (q.ev.indexOf(+s.getAttribute('data-n')) >= 0) return found(s); miss++; F.snd('huh'); F.shake(s, 5); s.classList.add('dim'); m.textContent = miss > 1 ? q.w : '這一句沒有說到，再找找。'; if (miss > 1) $('.yes', pn.body).hidden = false; }; }); $('.yes', pn.body).onclick = function () { found(null); };
        function write() {
          var L = lines(x), tries = 0, wd = q.k === 'main'; pn.body.innerHTML = head('把對的號碼寫上去') + '<div class="rdEv">' + q.ev.slice(0, 4).map(function (n) { return '<span>' + L[n] + '</span>'; }).join('') + '</div><div class="rdRe"><div class="rdB"><p>' + strong(q.q) + '</p>' + opts(q) + '</div><div class="box big dig"></div></div><p class="msg" aria-live="polite">' + (wd ? q.w : '') + '</p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>';
          var b = $('.box', pn.body), msg = $('.msg', pn.body), p = digPad(b, q.a, msg); $('.clr', pn.body).onclick = function () { p.clear(); };
          $('.yes', pn.body).onclick = function () { if (p.locked) return; if (p.empty()) { msg.textContent = '先寫在格子裡喔。'; return; } if (p.check('' + q.a).v === 'ok') { p.lock(true); p.setInk('#2563c9'); reink(t, 0, p.save(true)); msg.textContent = '寫對了！'; return good(pn, b, ok, true); } tries++; F.snd('bad'); p.clear(); msg.textContent = q.w; if (tries > 1) { $$('.rdOp li', pn.body)[q.a - 1].classList.add('hit'); msg.textContent = '是這一個。看懂了再寫上去。'; } };
        }
      });
    },
    sort: function (t) {
      var x = find('sort', t.s.id), pn = S.panel({ cls: 'rdFx' }), tries = 0, pads = {}, r = now.r[t.key]; return new Promise(function (ok) {
        pn.body.innerHTML = head('再排一次') + '<p class="rdQq">先找「一開始」發生的事，再找後面接得上的。</p><div class="rdSort">' + x.o.map(function (a, i) { return '<div class="rdRow"><span class="rdBr"><span class="box dig' + (r.b[i] ? ' given' : '') + '" data-f="' + i + '">' + (r.b[i] ? '<span class="rdGv">' + a + '</span>' : '') + '</span></span><span class="rdTx">' + x.s[a - 1] + '</span></div>'; }).join('') + '</div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="yes">排好了</button></div>'; var msg = $('.msg', pn.body);
        $$('[data-f]', pn.body).forEach(function (b, i) { if (!r.b[i]) { pads[i] = digPad(b, x.o[i], msg); b.onclick = null; } });
        $('.yes', pn.body).onclick = function () {
          var ks = Object.keys(pads), bad; if (ks.some(function (i) { return pads[i].empty(); })) { msg.textContent = '每一格都要寫喔。'; return; } bad = ks.filter(function (i) { return pads[i].check('' + x.o[i]).v !== 'ok'; });
          if (!bad.length) { ks.forEach(function (i) { pads[i].lock(true); pads[i].setInk('#2563c9'); reink(t, +i, pads[i].save(true)); }); msg.textContent = '接起來了！'; return good(pn, $('.rdSort', pn.body), ok, true); }
          tries++; F.snd('bad'); bad.forEach(function (i) { pads[i].clear(); var row = $$('.rdRow', pn.body)[i]; F.shake(row, 5); if (tries > 1) { $('.rdTx', row).innerHTML = '<b class="rdTip">第 ' + x.o[i] + ' 句</b>' + x.s[x.o[i] - 1]; } }); msg.textContent = tries > 1 ? '順序寫在旁邊了，從第 1 句念一次，再寫。' : '空的這 ' + bad.length + ' 格再想想：前面、後面接得起來嗎？';
        };
      });
    },
    word: function (t) {
      if (now.r[t.key].v === 'see') return Mix.again(t, now.r[t.key], list(t.s.c[t.i]), judgeWord, reink, good, head);
      var c = t.s.c[t.i], l = list(c).slice(0, 3), pn = S.panel({ cls: 'rdFx' }); return new Promise(function (ok) {
        pn.body.innerHTML = head('「' + c + '」可以這樣用') + '<p class="rdQq">' + (now.r[t.key].w || '') + '</p><div class="rdWl">' + l.map(function (w) { return '<b>' + w + '</b>'; }).join('') + '</div><div class="btns"><button type="button" class="yes">蓋起來，自己寫一個</button></div>'; $('.yes', pn.body).onclick = write;
        function write() {
          pn.body.innerHTML = head('用「' + c + '」造一個詞') + '<div class="rdPr rdBig"><span class="box big mini han"></span><span class="box big mini han"></span></div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>'; var msg = $('.msg', pn.body), p = $$('.box', pn.body).map(function (b, i) { return Pad.make(b, { want: l[0][i], k: 'han', big: true, label: '訂正的格子', onStroke: function () { F.snd('write'); msg.textContent = ''; } }); });
          $('.clr', pn.body).onclick = function () { p.forEach(function (x) { x.clear(); }); };
          $('.yes', pn.body).onclick = function () { if (p[0].locked) return; var r = judgeWord(c, p); if (r.v === 'blank') { msg.textContent = '兩格都要寫喔。'; return; } if (r.v === 'ok') { p.forEach(function (x, i) { x.lock(true); x.setInk('#2563c9'); reink(t, i, x.save(true)); }); msg.textContent = r.v === 'ok' ? '寫對了！' : r.w; return good(pn, $('.rdBig', pn.body), ok, true); } F.snd('bad'); msg.innerHTML = r.w + '可以寫「' + l[0] + '」。'; };
        }
      });
    },
    make: function (t) {
      var x = find('make', t.s.id), pn = S.panel({ cls: 'rdFx' }), n = 0; return new Promise(function (ok) {
        pn.body.innerHTML = head(now.r[t.key].v === 'blank' ? '還欠一句' : '再寫長一點') + '<p class="rdPt"><b>' + x.m + '</b></p><p class="rdEx"><i>例</i>' + mark(x) + '</p><div class="rdLn"></div><p class="msg" aria-live="polite">想想今天在學校看到的事。</p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>'; var msg = $('.msg', pn.body), b = $('.rdLn', pn.body), p = Pad.make(b, { work: true, lw: 3, label: '造句', onStroke: function () { F.snd('write'); n = 0; } });
        $('.clr', pn.body).onclick = function () { p.clear(); };
        $('.yes', pn.body).onclick = function () { if (p.locked) return; if (serious(p) === 2) { p.lock(true); p.setInk('#2563c9'); reink(t, 0, p.save()); msg.textContent = '寫好了，請爸媽看！'; return good(pn, b, ok, true); } if (n++) { pn.close(); return ok(false); } msg.textContent = p.empty() ? '還沒寫。今天不想寫，就再按一次。' : '這一句太短了，再寫長一點。'; if (p.empty()) this.textContent = '今天先寫到這裡'; };
      });
    }
  };

  /* ---------- 考卷夾裡的舊考卷 ---------- */
  R.still = function (sh, d) {
    var x = d && d.rd; if (!x || !x.s) return; var secs = $$('.sec', sh.el), last = secs[secs.length - 1], no = secs.length; if (!last) return; last.insertAdjacentHTML('afterend', x.s.map(function (s, si) { return R.secHTML(s, no + si, si); }).join(''));
    x.s.forEach(function (s, si) { $$('.rdS[data-si="' + si + '"] .rdQ', sh.el).forEach(function (q, i) {
      $$('[data-r]', q).forEach(function (b) { var k = b.getAttribute('data-r'), ink = x.w[k], rt = b.offsetWidth / (b.offsetHeight || 1) || 1; if (!ink) return; b.classList.add('has'); var bl = x.blue && x.blue[k] ? '#2563c9' : undefined; if (s.k === 'make') b.insertAdjacentHTML('beforeend', Pad.svg(ink, { cls: 'was', color: bl || '#33384a', width: 300 / (b.offsetWidth || 700), box: [100, 100 / rt] })); else S.print(b, ink, 1, bl); }); var r = x.r && x.r[si + '-' + i]; if (!r) return;
      q.classList.add('quiet'); draw({ k: s.k, el: q }, r); if (r.back) { q.classList.add('fixed'); $$('.p-circle', q).forEach(function (c) { c.classList.add('soft'); }); }
    }); });
    $$('.rdS .rdCk button', sh.el).forEach(function (b, i) { b.classList.toggle('on', !!(x.ck && x.ck[i])); b.disabled = true; }); $$('.rdS .rdSn', sh.el).forEach(function (e) { e.classList.toggle('ul', !!(x.u && x.u[e.closest('.rdS').getAttribute('data-si') + '-' + e.getAttribute('data-n')])); });
  };
  /* 有新大題的那一張不翻面（翻面會把考卷切成兩半，這幾大題沒有地方放） */
  if (window.Daily && Daily.can) { var flip0 = Daily.can.flip; Daily.can.flip = function () { return !R.has() && (!flip0 || flip0()); }; }
  G.on('home', function () { now = null; fresh = null; });
})();
