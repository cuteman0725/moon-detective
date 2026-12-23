/* =====================================================================
   考前作戰室（外掛，樣子在 exam.css）：要考試了，大家一起上山。每天一小段，走到考試那天。
     便條紙「要考試了嗎？」→ 科目 → 哪一天 → 貼上去（範圍先幫他勾好最近在寫的）→ 首頁那張紙換成一座山：
       山     字是要一起去考試的隊員，三層：山腳「今天這一批」（還沒練）、半山腰「快好了」、山頂「準備好了」（zone）
              一次只看得到今天這一批；其他的是遠遠的小影子，寫「後面還有幾批」。排不完的老實寫在給大人看的小字裡
              今天會考的只露注音（不洩題），點一下偷看一秒。寫完回首頁，剛往上走的字自己走過去（climb）
       往上走 寫對一次＝快好了；隔一天、換一種問法（看注音寫 → 改錯字、選字；數學換數字；沒有別種問法的字就隔天再寫對）再對＝準備好了
              每日複習的紀錄也算（srs、rec）：這幾天對的＝快好了，隔天又對過、或盒子 4 以上還沒到期＝準備好了
       每天   deal 先把今天的考卷真的出好，山上的人、題數、幾分鐘都從那一張算出來；按下去就是同一張
              國語一天 8 個新的＋前面還沒準備好的每個再問一次；數學 3、4 種（一種兩題，換數字）；考前兩天那一張，練過還沒好的每一種至少一題，再加幾種新的（最多 12 題）
              天色和地方跟著「還有幾天」換：草地 → 小河 → 森林 → 吊橋 → 山頂小屋
       前一晚 3 題會的＋2 題快好了的，**不打分數**；寫錯的看一次、蓋起來再寫一次。「5 個都叫起來了」→ 做小抄 → 睡覺
       小抄   國語：最容易錯的字寫一次，把最容易忘的那一筆圈起來。數學：每種題型挑一句提醒（TIPS）或自己畫，不抄答案。
              最後可以請家人寫一句加油，考試那天早上隊長會舉起來。**代替那一天的擂台／合體密碼**，收尾沒有變長
       當天   全隊加油、小抄看一次，沒有考卷可以寫。按「考完了」：選表情 → 卡住的字手寫給隊長（認得出來就排進下一張考卷）→ 放煙火
              考卷還沒發回來也沒關係：便條紙會變成「考卷發回來了嗎？」，留 7 天。隔天的首頁先說「昨天卡住的先練」
     沒有設考試：只有那張便條紙，別的都和平常一樣。
     有設考試的時候，每天輪流的開場先休息（Daily.force.day），首頁一次只有一件事；明天的信照樣會來。
     期末考還有 7 天以上的（far），開場照樣演：先演完，首頁才換成山。小偷那天要配一般的考卷，所以還是休息。

   存在 paperV1 的 exam（只在這台平板，沒有名字、學校）：
     on     { s 科目, d 哪一天考, u:[單元], at 哪天設的, ks:[範圍裡的字或題型 { k, id, t 寫什麼, z 注音 }], res:{ k: 0 寫錯、1 訂正好、2 寫對 },
              g:{ k: { d 哪天對的, t 用哪種問法, r 哪天準備好的 } }, ms:{ k: 考前錯過幾次 }, bt:{ d, k:[今天那一張考了誰] }, ev:[前一晚那 5 個],
              seen:{ k: 上次在哪一層 }, days:{ 哪天: 寫了幾張 }, cd 小抄是為了哪一天做的, peek 考試那天看過小抄了,
              card:[小抄 { ink:[筆跡], mk 圈起來的那一筆, z, w, say 提醒, dr 自己畫的 }], fam:{ i 家人寫的筆跡, b 格子大小, s 第幾個章 } }
     wrong  [{ id, s }]  學校考卷上寫錯的，下一張考卷先考；寫對就拿掉
     old    剛按了「沒有要考了」的那一次（z 哪天取消的）：三天內再設同一科就接回來
     rest   考完那天（那天首頁放假，不用寫）
     past   [{ d, s, face 選的表情, told 說過哪些字錯了 }] 最近 6 次
     （g、ms、bt、ev、cd、fam 是後來加的，以前的存檔沒有也讀得懂）
   draft.x.ex  這張是考前卷 { m 哪一種節奏, t 標題, sub, sd 種子, l 題目 [{ id, t 題型, n 這一題的種子 }] }　hist[].ez＝前一晚那一張（不打分數）
   不改 app.js：包住 Game.paper（出題）、Game.want（一定要考的）、Sheet.fix（前一晚不玩找碴）、Game.pick。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, B = REVIEW_BANK, D = window.Daily, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', X = G.store.exam = G.store.exam || { on: null, wrong: [], past: [] };
  var WD = '日一二三四五六', ASK = { write: 1, spot: 1, pick: 1, num: 1 }, now = null /* 正在寫的考前卷 */, off = false /* 這次先看平常的首頁 */;
  function day() { return SRS.dayNum(); }
  function left() { return X.on ? X.on.d - day() : 99; }
  function big() { return X.fin && window.Final && Final.on() ? window.Final : null; } /* 期末考（final.js），四科輪流，X.on 是今天那一科 */
  function mode() { var n = left(); return big() && Final.mock() ? 'mock' : n >= 3 ? 'sweep' : n === 2 ? 'miss' : 'easy'; }
  function plain(h) { return P.plain(String(h || '').replace(/<svg[\s\S]*?<\/svg>/g, '')).replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); } // 圖上的刻度、數字不要混進題目裡
  function wday(d) { return '星期' + WD[(d + 4) % 7]; }
  function when(n) { return n === 1 ? '明天' : n === 2 ? '後天' : ''; }
  function unit(k) { return B.units.filter(function (u) { return u.k === k; })[0]; }
  function short(k) { var u = unit(k), m = u && /^(第\s*[\d一二三四五六七八九十]+\s*(?:課|單元))\s*(.*)$/.exec(u.name); return m ? [m[1].replace(/\s/g, ''), m[2]] : ['', u ? u.name.replace(/（.*）/, '') : '']; }
  function scope(e) { var l = e.u.map(short); return l[0][0] ? '第 ' + l.map(function (x) { return x[0].replace(/第|課|單元/g, ''); }).join('、') + ' ' + (e.s === 'cn' ? '課' : '單元') : l.map(function (x) { return x[1]; }).join('、'); }
  function calm(a, b) { return F.calm ? a : b; }
  function hash(s) { for (var h = 7, i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function cards() { return (G.st || SRS.load()).cards; }
  function UNIT(s) { return s === 'cn' ? '個' : s === 'ma' ? '種' : '題'; }
  function fix0n() { var e = X.on; if (e) { e.res = e.res || {}; e.g = e.g || {}; e.ms = e.ms || {}; e.days = e.days || {}; } } fix0n(); // 以前的存檔

  /* ---------- 範圍裡有哪些字 ---------- */
  function inside(e) { return B.cards.filter(function (c) { return c.s === e.s && e.u.indexOf(c.u) >= 0 && ASK[c.type]; }); }
  function chr(c) { var m = c.type === 'spot' && /改成「<b>([^<])<\/b>/.exec(c.fix || ''); return c.type === 'write' ? c.c : m ? m[1] : ''; } // 生字卡、改錯字的卡都認得是哪個字
  var BY = null; function same(k, s) { if (!BY) { BY = {}; B.cards.forEach(function (c) { var h = c.s === 'cn' && ASK[c.type] && chr(c); if (h) (BY[h] = BY[h] || []).push(c); }); } return s === 'cn' && BY[k] || []; } // 同一個字的卡
  function twin(c) { return c.s === 'cn' && c.type === 'write' ? same(c.c, 'cn').filter(function (x) { return x.type === 'spot'; })[0] : null; }
  function ask1(c, t) { var it = P.item(c, t), w = !it && t === 'gai' && twin(c); return it || (w ? P.item(w, 'gai') : null); }
  function seeded(n, f) { var r0 = Math.random, s = n >>> 0; Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = r0; } }
  /* 這張卡可以怎麼問（第一種是平常的問法，後面是「換一種問法」） */
  var WAY = {}; function way(c) {
    if (WAY[c.id]) return WAY[c.id]; function has(t) { return seeded(hash(c.id), function () { for (var i = 0, it; i < 6; i++) { it = ask1(c, t); if (it && it.type === t) return true; } return false; }); }
    return WAY[c.id] = ({ write: ['zi', 'gai', 'tian'], spot: ['gai'], num: ['num'], pick: c.s === 'cn' ? ['tian', 'sel'] : c.s === 'ma' ? ['sel'] : ['sel', 'fill'] }[c.type] || []).filter(has);
  }
  function wall(e, whole) { // 國語是生字；數學是題型的名字；自然、社會是一題一格。whole：全部（說老實話用的），不然太多的先挑最容易忘的
    var seen = {}, all = inside(e), o = [], max = whole ? 999 : e.s === 'cn' ? e.mx || 48 : e.s === 'ma' ? 20 : 30, w = all.filter(function (c) { return c.type === 'write' && way(c).length; }), C = cards();
    if (e.s === 'cn' && w.length) all = w; else all = all.filter(function (c) { return (e.s === 'cn' || c.type !== 'spot') && way(c).length; });
    function met(c) { return [c].concat(same(chr(c), c.s)).some(function (x) { return C[x.id] && C[x.id].last; }); } /* 寫過的一定都在（才不會覺得白寫了），沒寫過的太多才挑 */
    if (all.length > max) { var nu = all.map(function (c, i) { return met(c) ? null : [(c.must ? 0 : 12) + hash(c.id) % 9, i, c]; }).filter(Boolean).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, max).map(function (x) { return x[2]; }); all = all.filter(function (c) { return met(c) || nu.indexOf(c) >= 0; }); }
    all.forEach(function (c) { var k = chr(c) || c.id; if (seen[k]) return; seen[k] = 1; o.push({ k: k, id: c.id, t: chr(c) || (e.s === 'ma' ? c.label || '' : ''), z: c.zy || '' }); }); return o;
  }
  function keyOf(id) { var c = G.bankCard(id); return c ? chr(c) || c.id : id; }
  function hid(t) { return !!(G.buried && (G.buried(t.id) || t.t.length === 1 && G.buried(t.t))); } // 還埋在時光膠囊裡的：不出、也不露出來
  /* 每日複習的紀錄怎麼說：0 還沒練、1 這幾天對過、2 隔天又對過 */
  function srs(c) { if (!c || c.res === 'fail' || !c.last) return 0; var n = day() - c.last; if (c.b >= 4 && c.due > day()) return 2; if (n > 7 || c.res !== 'ok' && c.res !== 'hard') return 0; return c.res === 'ok' && n <= 4 && (c.ng ? c.b >= 3 : c.ok >= 2) ? 2 : 1; }
  /* 同一個字可能有生字卡、改錯字卡：最近寫錯的那張算數，不然挑最熟的 */
  function rec(t) { var C = cards(), l = [C[t.id]].concat(same(t.k, X.on ? X.on.s : '').map(function (c) { return C[c.id]; })).filter(function (r) { return r && r.last; }).sort(function (a, b) { return b.last - a.last || (a.res === 'fail' ? -1 : 0); }); return !l.length || l[0].res === 'fail' ? l[0] : l.slice().sort(function (a, b) { return srs(b) - srs(a) || b.last - a.last; })[0]; }
  /* 在哪一層：0 還沒練、1 快好了、2 準備好了 */
  function zone(t) { var e = X.on, r = e.res[t.k], g = e.g[t.k], z = srs(rec(t)); if (r === 0) return 0; if (g && g.r || z === 2) return 2; return g || r != null ? 1 : z; }
  /* 把每日複習、以前的存檔已經知道的先記下來：這樣隔一天再對，才算得出是第二次；準備好的也不會自己掉下來 */
  function fold() {
    var e = X.on; if (!e) return; fix0n(); e.ks.forEach(function (t) {
      var c = rec(t), g = e.g[t.k], z = srs(c), r = e.res[t.k]; if (g && c && c.res === 'fail' && c.last > Math.max(g.d, g.r || 0)) { delete e.g[t.k]; e.res[t.k] = 0; return; } if (r === 0) return;
      if (!g && (z || r != null)) g = e.g[t.k] = { d: z ? c.last : e.at, t: first(t) }; if (g && !g.r && z === 2) g.r = c.last;
    });
  }
  function split() { var z = [[], [], []]; X.on.ks.forEach(function (t) { if (!hid(t)) z[zone(t)].push(t); }); return z; }
  /* 越小越先練：剛寫錯的 → 每日複習常錯的 → 快到期的 → 沒寫過的（筆畫多的先）→ 其他 */
  function fog(t) { var r = X.on.res[t.k], c = rec(t), k = G.bankCard(t.id) || {}; return (r === 0 ? 0 : c && (c.res === 'fail' || c.res === 'hard') ? 10 - Math.min(5, c.ng || 0) : c && c.due <= day() ? 20 + c.b : !c ? 30 - (k.must ? 3 : 0) - (k.tot || 10) / 10 : 40 + c.b) + hash(t.k + X.on.at) % 10 / 50; }

  /* ---------- 今天的考卷：先真的出好，首頁再照著畫 ---------- */
  var SEC = { cn: ['zi', 'gai', 'tian', 'sel'], ma: ['num', 'sel', 'word'], na: ['fill', 'sel'] }, WT = { zi: 5, gai: 6, tian: 6, sel: 8, fill: 10, num: 12, word: 17 }, TAKE = { zi: 22, gai: 30, tian: 25, sel: 22, fill: 32, num: 65, word: 110 } /* 一題大概幾秒 */; SEC.so = SEC.na;
  var NAME = { mock: '像真的考試，寫完檢查一次', sweep: '先練最容易忘的', miss: '還沒準備好的，再問一次', easy: '5 題就好，不打分數' }, CAP = { cn: 8, ma: 5, na: 6, so: 6 }, box0 = null;
  function kd(it) { return it.type === 'num' && it.word ? 'word' : it.type; }
  /* 今天放幾個新的：n 還有幾個沒練、a 前面的要再問幾個、d 還有幾個練習天（不算前一晚） */
  function quota(s, n, a, d, w) { return Math.min(n, s === 'cn' ? 8 : s === 'ma' ? d > 1 ? Math.max(3, Math.min(4, Math.ceil(n / d))) : Math.max(w || 0, Math.min(5, 10 - a)) : d > 1 ? 8 : 6); } /* w 寫錯過的有幾個：數學最後一個練習天，練過還沒好的每一種都要問到 */
  function other(t) { var c = G.bankCard(t.id), w = c ? way(c) : [], g = X.on.g[t.k], was = g ? g.t : w[0], l = w.filter(function (x) { return x !== was; }); return l.length ? l[hash(t.k + day()) % l.length] : w[0]; } // 換一種問法
  function first(t) { var c = G.bankCard(t.id); return c && way(c)[0]; }
  function deal() {
    var e = X.on, s = e.s, t0 = day(), m = mode(), z = split(), a = [], b = [], l = [], i, k, x, late = [], sk = function (t) { var c = G.bankCard(t.id); return c && !(P.skip && P.skip(c)); };
    z = z.map(function (r) { return r.filter(sk); }); z[0].sort(function (p, q) { return fog(p) - fog(q); }); z[1] = z[1].filter(function (t) { if (e.g[t.k] && e.g[t.k].d >= t0) { late.push(t); return false; } return true; }); z[1].sort(function (p, q) { return (e.g[p.k] || { d: 0 }).d - (e.g[q.k] || { d: 0 }).d || fog(p) - fog(q); });
    function put(t, how) { if (how) l.push({ id: t.id, t: how }); } function near(p, q) { return ((e.g[q.k] || {}).r || 0) - ((e.g[p.k] || {}).r || 0) || hash(p.k + t0) - hash(q.k + t0); } z[2].sort(near);
    if (m === 'easy') { // 3 個會的、2 個快好了的；不夠就往下補，補的也先找以前寫過的
      z[0].sort(function (p, q) { return !rec(p) - !rec(q) || fog(q) - fog(p); }); b = z[1].concat(late); a = z[2]; x = a.slice(0, 3); i = b.slice(0, 5 - x.length); var used = [], add = function (t, how) { if (t && used.indexOf(t) < 0) { used.push(t); put(t, how); } };
      for (k = 0; k < 5; k++) { if (x[k]) add(x[k], first(x[k])); if (i[k]) add(i[k], other(i[k])); } a.slice(0, 8).forEach(function (t) { add(t, first(t)); }); b.slice(0, 8).forEach(function (t) { add(t, other(t)); }); z[0].slice(0, 12).forEach(function (t) { add(t, first(t)); }); if (s === 'ma') used.slice(0, 5).forEach(function (t) { put(t, first(t)); }); /* 題型不到 5 種：換數字再一題 */ /* 後面的是候補：前面的句子互相撞到，就換下一個上來 */
      return { m: m, l: l, lim: 5 };
    }
    if (m === 'mock') { a = z[0].slice(0, 5); x = s === 'na' || s === 'so' ? 22 : 14; /* 自然、社會 22 題 */ b = z[1].slice(0, x > 14 ? 10 : 6).concat(z[2]).slice(0, x - a.length); if (a.length + b.length < x) a = z[0].slice(0, x - b.length); a.forEach(function (t, i) { put(t, i % 2 ? other(t) : first(t)); }); b.forEach(function (t) { put(t, other(t)); }); return { m: m, l: l, n: a.length, a: b.length, k: a.map(function (t) { return t.k; }), more: z[0].length - a.length }; } /* 考前一週的模擬卷 */
    x = Math.min(9, z[0].filter(function (t) { return e.res[t.k] === 0; }).length); b = z[1].slice(0, s === 'ma' && left() === 2 ? Math.min(10, 12 - x) : CAP[s]); a = z[0].slice(0, quota(s, z[0].length, b.length, big() ? Final.prac() : left() - 1, x)); /* 再多也不超過 12 題 */ a.forEach(function (t) { put(t, first(t)); }); if (s === 'ma') for (i = 0; i < a.length && l.length + b.length < 6; i++) put(a[i], first(a[i])); /* 新的題型一種兩題，換數字再算一次 */ b.forEach(function (t) { put(t, other(t)); });
    x = late.concat(z[2]); for (i = 0; l.length < (s === 'ma' ? 4 : 6) && x[i]; i++) put(x[i], other(x[i])); /* 都練過了：拿準備好的再問幾個 */ return { m: m, l: l, n: a.length, a: b.length, k: a.map(function (t) { return t.k; }), more: z[0].length - a.length };
  }
  /* 清單 → 考卷。要考的字不能印在別的題目裡，同一題也不會出兩次。每一題記著自己的種子，還原的時候一模一樣 */
  function make(s, l, seed, lim, z1) {
    var all0 = l.length, asked = '', shown = '', qs = {}, g = {}, all = [], secs = [], out = [], sum = 0, k, ez = !!lim || l.length < 6;
    function text(it) { return it.type === 'zi' ? it.text.split(it.c).join('') : it.type === 'gai' ? it.parts.filter(function (x, i) { return i !== it.bad; }).join('') : plain((it.q || '') + (it.type === 'tian' ? '' : (it.opts || []).join(''))); }
    function clash(it) { if (it.type === 'num' || it.type === 'sel') { if (qs[it.q + (it.opts || []).slice().sort().join()]) return true; } if (s !== 'cn') return false; var h = it.boxes.map(function (b) { return b.k === 'han' ? b.want : ''; }).join(''), w = text(it); return h.split('').some(function (c) { return shown.indexOf(c) >= 0 || asked.indexOf(c) >= 0; }) || asked.split('').some(function (c) { return w.indexOf(c) >= 0; }); }
    l.forEach(function (x, i) {
      var c = G.bankCard(x.id), it = null, z, n, how = x.t, l2 = c && !x.n ? [x.t].concat(way(c).filter(function (t) { return t !== x.t; })) : [x.t]; if (!c || lim && out.length >= lim) return; for (z = 0; z < (x.n ? 1 : 26 * l2.length) && !it; z++) { how = l2[z / 26 | 0]; n = x.n || seed + hash(x.id) % 99991 + i * 131 + z * 7919; it = seeded(n, function () { return ask1(c, how); }); if (it && (it.type !== how || !x.n && clash(it))) it = null; } /* 26 組句子都撞到別題，才換一種問法 */
      if (!it) return; qs[it.q + (it.opts || []).slice().sort().join()] = 1; asked += it.boxes.map(function (b) { return b.k === 'han' && !b.isUnit ? b.want : ''; }).join(''); shown += text(it); out.push({ id: x.id, t: how, n: n }); (g[kd(it)] = g[kd(it)] || []).push(it); sum += WT[kd(it)];
    });
    SEC[s].forEach(function (t) { var it = g[t], p; if (!it) return; p = ez ? Math.floor(100 / out.length) : Math.max(1, Math.floor(100 * WT[t] / sum)); if (all0 > 9) p = Math.min(10, p); it.forEach(function (x) { x.pts = p; all.push(x); }); secs.push({ type: it[0].type, items: it, pts: p, word: t === 'word' ? true : t === 'num' ? false : undefined, bank: t === 'fill' ? bank(it, seed) : null }); });
    sum = all.reduce(function (a, x) { return a + x.pts; }, 0); for (k = all.length - 1; sum < 100 && all.length; k = (k || all.length) - 1) { if (all0 > 9 && all[k].pts > 9 && sum < 100 && all.some(function (y) { return y.pts < 10; })) continue; all[k].pts++; sum++; }
    if (z1) Mix.spread(all, seed); /* 答案的號碼平均打散 */ return { s: s, secs: secs, items: all, total: 100, seed: seed, l: out };
  }
  function bank(it, seed) { return P.bankOf(it, function (l) { return l.map(function (w) { return [hash(w + seed), w]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (x) { return x[1]; }); }); }
  /* 今天這一張：同一個狀況出來的都一樣，所以首頁寫幾題就是幾題 */
  function dealt() {
    var e = X.on, key = JSON.stringify([day(), e.at, e.d, e.u, e.days, e.res, e.g, G.store.hist.length]), z, p, q, d; if (box0 && box0.key === key) return box0; d = deal();
    for (z = 0; z < 6; z++) { q = make(e.s, d.l, hash(e.at + '/' + day() + '/' + (e.days[day()] || 0)) % 1e8 + 1 + z * 104729, d.lim, 1); if (!p || q.items.length > p.items.length) p = q; if (p.items.length >= Math.min(d.l.length, d.lim || 99)) break; } // 有題目擠不進去就換一組句子
    d.p = p; d.key = key; z = p.l.map(function (x) { return keyOf(x.id); }).filter(function (k, i, a) { return a.indexOf(k) === i; }); if (d.k) { d.n = z.filter(function (k) { return d.k.indexOf(k) >= 0; }).length; d.a = z.length - d.n; } /* 真的排進考卷的才算 */ d.min = Math.max(2, Math.round((p.items.reduce(function (a, it) { return a + TAKE[kd(it)]; }, 0) + (d.m === 'easy' ? 150 : 60)) / 60)); /* 加上改考卷（前一晚再加做小抄） */ return box0 = d;
  }
  var run = false, paper0 = G.paper; G.paper = function (o) {
    var h = o.half, ex = h && h.x && h.x.ex, kd, d, p; now = null; if (!ex && !run) return paper0(o);
    if (ex && !ex.l) kd = ex.f ? { k: '', seed: h.seed, list: null, paper: P.thaw(ex.f), sheet: {} } : paper0(o); // 以前的版本寫到一半的
    else {
      if (!ex) { run = false; d = dealt(); p = d.p; ex = { m: d.m, t: G.SUBJ[o.s] + (d.m === 'mock' ? '模擬卷' : '考前卷'), sub: NAME[d.m] + '　' + scope(X.on), sd: p.seed, l: p.l, z: 1 }; box0 = null; } else p = make(o.s, ex.l, ex.sd, 0, ex.z /* 以前寫到一半的照原來的順序 */);
      kd = { k: o.s === 'cn' || o.s === 'ma' ? 'quiz' : '', seed: p.seed, list: null, paper: p, sheet: { cls: 'k-quiz' } };
    }
    now = ex; kd.title = ex.t; kd.sheet = Object.assign({}, kd.sheet, { title: ex.t, sub: ex.sub }); if (ex.m === 'easy') kd.sheet.score = false; return kd;
  };
  function go(half) { if (!half) run = true; sync(); G.start(X.on.s, half || null); }
  function ez() { return !!now && now.m === 'easy'; }
  G.on('write', function (x) { document.body.classList.toggle('xmEz', ez()); if (!now) return; x.cur.x.ex = now; if (!ez()) x.cur.k = 0.75; /* 題目多幾題，改的時候快一點 */ else G.cheer('慢慢寫，5 題而已。', ['wave', 'happy']); });
  G.hooks.write.unshift(function () { if (now) G.cur.x.ex = now; }); /* 別的外掛要先知道這一張是考前卷 */
  G.on('plan', function () { document.body.classList.remove('xmEz'); });
  /* 前一晚：不搗蛋、不打擂台（換成做小抄）、不翻面；寫錯的全部當場補好（不說「明天再來」），也不玩找碴，看一次、蓋起來再寫一次就好 */
  var flip0 = D.can.flip; D.can.flip = function () { return !now && (!flip0 || flip0()); };
  var prank0 = D.can.prank; D.can.prank = function () { return !(G.cur && G.cur.x && G.cur.x.ex) && (!prank0 || prank0()); }; /* 考前想趕快寫：襪子、手都不要蓋住題目 */
  document.addEventListener('DOMContentLoaded', function () { // 等別的外掛都載入了再包：easy.js 排在後面
    var pick0 = G.pick; G.pick = function (bad) { return ez() || !pick0 ? bad : pick0(bad); }; G.on('end', bye);
  });
  var mend = Sheet.fix; Sheet.fix = function (q, res, o) {
    if (!ez()) return mend.apply(Sheet, arguments); var T = window.Twins2, V = window.Vert, p0 = T && T.pair, v0 = V && V.parse, o2 = Object.assign({}, o), s0 = o2.onStep, once = true;
    o2.onStep = function (k) { if (s0) s0.apply(null, arguments); if (k !== 'look' || !once || !V) return; once = false; V.parse = function () { V.parse = v0; return true; }; setTimeout(function () { V.parse = v0; }, 0); }; /* spot.js 看到 true 就不開始找碴 */
    if (T) T.pair = function () { return null; }; try { return mend.call(Sheet, q, res, o2); } finally { if (T) T.pair = p0; }
  };
  function sad() { var p = X.past[X.past.length - 1]; return !X.on && X.rest !== day() && X.wrong.length && p && day() - p.d <= 3 && !G.store.hist.some(function (h) { return h.d === day(); }) ? X.wrong[0] : null; } // 考完這幾天，還沒練到的那一個
  var see = false; /* 點了小日曆，要看山 */
  function far() { return !!big() && left() > 7; } /* 期末考還很久 */
  function sync() { var f = D.force, on = X.on && left() >= 0 && !far() || X.rest === day(), easy = X.on && on && left() <= 1; ['day', 'paper', 'fin', 'after'].forEach(function (k) { if (k === 'day' ? on || sad() : easy) f[k] = ''; else if (f[k] === '') delete f[k]; }); if (far() && f.day == null && D.today() === 'night') f.day = ''; }
  var seat0 = G.seat; G.seat = function () { return (X.on || X.rest === day() || sad()) && !off ? null : seat0 && seat0(); }; // 山上的桌子，小偷的空位先收起來
  if (D.busy) D.busy.xm = function () { return !!X.on && !off || X.rest === day() || !!sad(); }; // 考前這幾天，桌上不放別的信（master.js 會看）
  sync(); G.on('before', function () { now = null; box0 = null; sync(); });
  var want0 = G.want; G.want = function (s) { var l = want0 ? want0(s) : [], w = X.wrong.filter(function (x) { return x.s === s; }).slice(0, 3).map(function (x) { var c = G.bankCard(x.id); return c && { id: x.id, as: c.type === 'write' ? 'zi' : c.type === 'num' ? 'num' : 'sel' }; }).filter(Boolean); return w.concat(l.filter(function (x) { return !w.some(function (y) { return y.id === x.id; }); })); };
  /* 改完：誰往上走一層（回首頁才演）。同一種題型考兩題，兩題都對才算 */
  G.on('score', function () {
    var e = X.on, K = {}, R = {}; fix0n(); if (e) e.ks.forEach(function (t) { K[t.k] = t; }); G.sh.q.forEach(function (q) { var k = keyOf(q.it.id), ok = q.res.v === 'ok'; if (ok) X.wrong = X.wrong.filter(function (w) { return keyOf(w.id) !== k; }); if (K[k]) { R[k] = R[k] || { ok: true, t: q.it.type }; if (!ok) R[k].ok = false; if (q.res.self) R[k].self = true; } });
    if (e) Object.keys(R).forEach(function (k) {
      var g = e.g[k], r = R[k], c = G.bankCard(K[k].id); if (!r.ok) { delete e.g[k]; e.res[k] = 0; e.ms[k] = (e.ms[k] || 0) + 1; return; } e.res[k] = 2;
      if (!g) e.g[k] = { d: day(), t: r.t }; else if (!g.r && g.d < day() && !r.self && (way(c).length < 2 || g.t !== r.t)) g.r = day(); // 隔一天、換一種問法又對了
    });
    if (e && now) { e.days[day()] = (e.days[day()] || 0) + 1; e.bt = { d: day(), k: Object.keys(R) }; if (ez()) { e.ev = Object.keys(R); G.store.hist[G.store.hist.length - 1].ez = 1; } }
    G.save(); if (ez()) return quiet();
  });
  G.on('saved', function (x) { var e = X.on, k = keyOf(x.q.it.id); if (e && e.res[k] === 0) { e.res[k] = 1; e.g[k] = { d: day(), t: x.q.it.type }; G.save(); } });

  /* ---------- 隊員的樣子 ---------- */
  function mate(t) { return G.team().filter(function (o) { return o.id === t.id || t.t.length === 1 && o.ch === t.t && o.kd === 'han'; })[0]; }
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (w ? ' stroke="' + (s || INK) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>'; }
  var COL = ['#7a69e0', '#35b8a0', '#ff8f6b', '#5a8fe0', '#e8809c', '#e9a920'];
  /* 背著背包的隊員，手上的牌子寫注音（z：0 還沒練、1 快好了、2 準備好了） */
  function hiker(tag, n, z) {
    var c = COL[n % 6], h = COL[(n + 2 + (n >> 3) % 3) % 6], up = z === 2;
    return '<svg viewBox="0 0 120 130" aria-hidden="true">' + pa('M12 52Q12 40 24 40H40V96H24Q12 96 12 84Z', '#a5672f', 5) + pa('M12 66H34', 0, 4) + pa('M42 118l-2 7h14l-2 -8M68 117l-2 8h14l-2 -7', '#fff8e6', 4.5) + pa('M24 74C22 40 38 28 60 28S98 40 96 74C96 104 84 116 60 116S24 104 24 74Z', c, 5) + (n % 3 === 0 ? pa('M18 34Q60 48 102 34Q94 26 84 27Q82 6 60 6T36 27Q26 26 18 34Z', h, 5) + pa('M37 26Q60 33 83 26', 0, 4) : n % 3 === 1 ? pa('M28 36Q28 6 62 6T94 34L108 38Q112 44 104 45L30 42Z', h, 5) + '<circle cx="62" cy="7" r="5" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' : pa('M27 40C28 12 46 4 60 4S92 12 93 40Q60 28 27 40Z', h, 5) + '<circle cx="60" cy="4" r="7" fill="#fff" stroke="' + INK + '" stroke-width="4"/>')
      + '<circle cx="46" cy="58" r="9.5" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/><circle cx="74" cy="58" r="9.5" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/><circle cx="47" cy="59" r="4" fill="' + INK + '"/><circle cx="75" cy="59" r="4" fill="' + INK + '"/>' + (tag ? pa('M4 76H116V114H4Z', '#fffdf4', 4.5) + '<text x="60" y="106" text-anchor="middle" font-size="' + (tag.length > 4 ? 25 : tag.length > 3 ? 29 : 34) + '" font-weight="700" fill="' + INK + '">' + tag + '</text>' : pa(up ? 'M44 74Q60 92 76 74Z' : 'M50 77Q60 84 70 77', up ? '#c2314c' : 0, 4)) + '</svg>';
  }
  function body(t, mood, still) { var o = mate(t), ink = o ? o.ink : t.t.length === 1 && HW.strokesOf(t.t); return ink ? Crew.svg(ink, { lv: o ? o.lv : 1, col: o ? Mon.color(o) : '#f0532d', dig: o && o.kd === 'num', words: o && o.words, mood: mood || 'happy', still: still !== false, seed: hash(t.k) % 90, cls: still === false ? 'cheer' : '' }) : ''; }
  function face(t, z, ask) { return ask || t.t.length !== 1 ? hiker(t.t.length > 1 ? '' : t.z || (ask ? String(ask) : ''), hash(t.k), z) : body(t) || hiker('', hash(t.k), z); }
  function tile(t, z, i, ask, r) { /* r 站在哪一層：題型的名字只寫在山腳那一排，上面的點一下才說 */
    var lab = t.t.length > 1 && !r; return '<button type="button" class="xmT z' + z + (lab ? ' lab' : '') + (ask ? ' ask' : '') + '" data-t="' + i + '" aria-label="' + ['還沒練的', '快好了的', '準備好的'][z] + (t.t.length > 1 || !ask ? t.t : t.z) + '">' + face(t, z, ask) + (lab ? '<b>' + t.t.replace(/（.*$/, '') + '</b>' : '') + '</button>';
  }
  function tap(b, t, z, ask) { // 今天要考的：偷看一秒就蓋回去
    var c = G.bankCard(t.id), w = c && (c.type === 'write' ? c.tx && c.tx.length < 9 ? c.tx : (c.w || [])[0] : ''), q; F.snd(z ? 'boing' : 'squeak'); F.shake(b, 6);
    if (t.t.length === 1) { G.sayAt(b, '<span class="xmBig">' + t.t + '</span>' + (w ? w : ''), z === 2 ? 1700 : 1300); G.speak(w || t.t); return; }
    q = c && P.item(c, way(c)[0]); q = t.t ? '「' + t.t + '」<br>' + (z === 2 ? '我準備好了！' : ask ? '在今天的考卷上等你！' : '明天換個數字再問我！') : q ? plain(q.q) : ''; G.sayAt(b, q || '在考卷上等你！', 2600);
  }

  /* ---------- 每天走到不同的地方 ---------- */
  var PLACE = { a: ['草地', '一天走一小段，慢慢來！', '走到草地了，先休息！'], b: ['小河邊', '過河囉，大家跟緊！', '過河了，今天到這裡！'], c: ['森林', '進森林了，先帶這一批！', '走出森林了，休息！'], d: ['吊橋', '過了吊橋，就快到山頂了！', '過橋了！今天到這裡。'], e: ['山頂小屋', '到小屋了，5 題就睡！', '今天夠了，晚安！'] };
  function place() { var n = left(); return n <= 1 ? 'e' : n === 2 ? 'd' : n === 3 ? 'c' : n % 2 ? 'a' : 'b'; }
  function cloud(x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M10 34Q-6 34 0 20Q4 10 16 14Q22 -4 42 2Q58 6 58 18Q74 14 74 27Q74 34 62 34Z" fill="#fff" opacity=".9"/>'; }
  function pine(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + pa('M-6 96h12v22h-12Z', '#7a4a22', 4) + pa('M0 0L30 44H16L40 78H20L46 104H-46L-20 78H-40L-16 44H-30Z', c, 5) + '</g>'; }
  var BG = {
    a: function () { var r = '', i; for (i = 0; i < 12; i++) r += 'M' + (70 + 46 * Math.cos(i * 0.5236)).toFixed(0) + ' ' + (58 + 46 * Math.sin(i * 0.5236)).toFixed(0) + 'L' + (70 + 58 * Math.cos(i * 0.5236)).toFixed(0) + ' ' + (58 + 58 * Math.sin(i * 0.5236)).toFixed(0); return pa(r, 0, 6, '#ffb52e') + '<circle cx="70" cy="58" r="34" fill="#ffd23e" stroke="' + INK + '" stroke-width="5"/>' + cloud(520, 24, 1.1) + cloud(598, 92, 0.8) + cloud(14, 130, 0.7); },
    b: function () { return cloud(40, 26, 1.2) + cloud(548, 18, 1) + pa('M560 96C600 150 540 190 590 250S640 320 620 360H700V96Z', '#59b8ef', 5) + pa('M596 150q14 -8 28 0t28 0M610 214q14 -8 28 0t28 0M622 278q12 -8 24 0t24 0', 0, 4, '#d9f2ff') + pa('M20 214l78 0l-12 26h-52Z', '#d9793a', 5) + pa('M58 214V150M58 156Q92 170 88 204H58Z', '#fff3c4', 5) + pa('M0 240q16 -10 32 0t32 0t32 0t32 0V300H0Z', '#59b8ef', 5); },
    c: function () { return cloud(300, 8, 0.8) + pine(24, 70, 1.35, '#2c7a4b') + pine(96, 40, 1, '#3f9a5c') + pine(628, 56, 1.4, '#2c7a4b') + pine(556, 34, 1, '#4aa868') + pine(60, 170, 1.1, '#3f9a5c') + pine(604, 180, 1.1, '#3f9a5c'); },
    d: function () { return '<circle cx="104" cy="96" r="58" fill="#ff7a45" stroke="' + INK + '" stroke-width="5"/>' + pa('M0 128h210M20 150h150', 0, 5, '#ffcf8a') + pa('M470 60V190M640 40V190', 0, 12, '#7a4a22') + pa('M470 66Q556 170 640 46M470 150Q556 206 640 146', 0, 5) + pa('M492 160l0 -66M520 172V112M548 176V122M576 174V112M604 166V92', 0, 4) + pa('M466 146Q556 206 646 142L650 156Q556 222 464 160Z', '#c98a4a', 4); },
    e: function () { var s = '', p = [[40, 30], [120, 60], [190, 22], [260, 50], [330, 16], [420, 40], [470, 90], [90, 120], [30, 180]]; p.forEach(function (a, i) { s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + (i % 2 ? 3 : 4.5) + '" fill="#fff3c4"/>'; }); return s + pa('M92 34a36 36 0 1 0 34 56a30 30 0 1 1 -34 -56Z', '#ffe48a', 5) + pa('M516 110H640V206H516Z', '#a5672f', 6) + pa('M496 116L578 48L660 116Z', '#d9483a', 6) + pa('M534 138h34v32h-34Z', '#ffd23e', 5) + pa('M592 138h30v68h-30Z', '#6d3f1c', 5) + pa('M612 62V34h20v44', '#8a7a6a', 5) + pa('M70 206l44 -14M70 192l44 14', 0, 9, '#8a5a2a') + pa('M92 148Q116 172 104 190Q92 200 80 190Q66 172 92 148Z', '#ff8a2b', 5) + pa('M92 170q10 12 0 20q-10 -8 0 -20Z', '#ffe48a'); }
  };

  /* ---------- 首頁 ---------- */
  function cal(n) { return '<span class="xmCal"><i></i><small>' + (n === 0 ? '就是' : '還有') + '</small><b>' + (n === 0 ? '今' : n) + '</b><small>天</small></span>'; }
  function note(x) {
    var p = X.past[X.past.length - 1], ask = p && !p.told && day() - p.d <= 7, sc = $('.scene', x.app); if (!sc || x.first || sc.classList.contains('hi')) return;
    var b = el('<button type="button" class="xmNote' + (ask ? ' bk' : '') + '">' + (X.on ? '回山上' : ask ? '考卷<br>發回來了？' : '要考試<br>了嗎？') + '</button>');
    sc.appendChild(b); sc.classList.add('xmHas'); b.onclick = function () { F.snd('page'); if (X.on) { off = false; see = true; G.home(); } else if (ask) tell(p); else setup(); }; $$('.sub[data-s]', x.app).forEach(function (s) { var h = G.store.hist.filter(function (y) { return y.s === s.getAttribute('data-s'); }).pop(), t = $('small', s); if (h && h.ez && t && / 分$/.test(t.textContent)) t.textContent = '考前寫過 5 題'; }); /* 前一晚那張不打分數 */
  }
  function hint(id) { var c = G.bankCard(id); return !c ? '' : c.type === 'write' ? c.zy : c.type === 'spot' ? '' : c.label || ''; } // 只說注音或題型，不把答案說出來
  G.on('plan', function (x) {
    var e = X.on, n = left(), w = sad(), t, p; if (!e) {
      if (X.rest === day() && !off) { x.hi = '辛苦了，今天什麼都不用寫！'; return; } if (!w) return; t = hint(w.id); p = X.past[X.past.length - 1]; x.hi = '先練它，' + (w.s === 'cn' ? '下次就不會卡住！' : '下次就會算！');
      x.xm = x.story = '<h2>' + (day() - p.d === 1 ? '昨天' : '上次') + '卡住的' + (t ? '「' + t + '」' : '那一題') + '，<span class="xmNw">今天先練它！</span></h2><p>' + G.SUBJ[w.s] + '考卷裡有它，再' + (w.s === 'ma' ? '算' : '寫') + '一次看看！</p>'; return;
    }
    if (n < 0 || off) return; x.hi = n === 0 ? e.fam ? '' /* 隊長在上面舉牌子 */ : '我們在桌上等你回來！' : PLACE[place()][e.days[day()] ? 2 : 1];
  });
  G.on('home', function (x) {
    var w = sad(); if (!x.app || !$('.slip', x.app)) return; if (!X.on && X.rest === day() && !off) return rest(x); if (w && !off) { var sb = $('.sub.s-' + w.s, x.app), ss = $('.slip .story', x.app); if (sb) sb.classList.add('xmHot'); if (ss && x.xm) ss.innerHTML = x.xm; }
    if (!X.on || off) return note(x); if (left() < 0) { if (left() < -7) { X.on = null; G.save(); return note(x); } }
    var sc = $('.scene', x.app), sl = $('.slip', x.app), h; var s1 = see; see = false; if (far() && (x.did.length ? !s1 : $('.story .btn', sl))) return; /* 今天有開場，先演　寫完一張先回桌上，點小日曆才看山 */ fold(); sc.classList.add('xmR'); if (left() <= 0) { sc.classList.add('xmGo'); return today(sl); } h = room(x); sl.appendChild(h); wire(h, x); if (big()) Final.dress(h); /* 換上月曆 */
  });
  /* 每一天要做什麼：今天是真的考卷，後面幾天照一樣的規則往下排 */
  function plan(dl) {
    var e = X.on, L = left(), done = e.days[day()], n = dl ? dl.n : 0, r = split()[0].length - (done || !dl ? 0 : n), a = Math.min(CAP[e.s], n + (dl ? dl.a : split()[1].length)), o = [], sum = n, i, k, U = UNIT(e.s); if (L <= 1) return { o: [[1, '今晚', done ? '寫完了' : '5 題'], [0, '明天', '考試']], sum: 0, rest: r, far: 0 }; if (big()) return Final.plan(dl, quota, r);
    o.push([1, '今天', done ? '寫完了' : n ? n + ' ' + U : '再問一次']); for (i = 1; i < L - 1; i++) { k = quota(e.s, r, a, L - 1 - i); r -= k; sum += k; a = Math.min(CAP[e.s], a + k); o.push([0, when(i) || wday(day() + i), k ? k + ' ' + U : '再問一次', k]); }
    k = o.slice(1).filter(function (x) { return x[3]; }).length; if (o.length > 3) o = o.slice(0, 2).concat([[0, '每天', '一小批']]); o.push([0, L === 2 ? '明天' : '前一天', '5 題']); return { o: o, sum: sum, rest: r, far: k };
  }
  function grown(t) { return t ? '<details class="xmAd"><summary>給大人看</summary><p>' + t.replace(/^給大人：/, '') + '</p></details>' : '<span></span>'; } /* 孩子看到「一共 116 題」會緊張：收起來，大人想看再打開 */
  function elder(p) { // 給大人看的：排不完就老實說
    var e = X.on, all = wall(e, true).length, ok = split()[2].length, w = e.s === 'cn' ? '個字' : e.s === 'ma' ? '種題型' : '題', had = 0, again = 0; if (left() <= 1) return ''; e.ks.forEach(function (t) { if (e.g[t.k] || e.res[t.k] != null) had++; if (e.res[t.k] === 0) again++; }); var see = Math.min(all, had + Math.max(0, p.sum - again)); /* 練過的＋後面還會帶到的 */
    return '給大人：範圍裡有 ' + all + ' ' + w + '，' + (see < all ? '考前會練到 ' + see + ' ' + w.slice(0, 1) + '，先練最容易忘的。' : '考前每一' + w.slice(0, 1) + '都會練到。') + (ok ? '已經準備好 ' + ok + ' ' + w.slice(0, 1) + '。' : '');
  }
  function room(x) {
    var e = X.on, n = left(), m = mode(), done = e.days[day()], half = x.half && x.half.s === e.s && x.half.x && x.half.x.ex ? x.half : null, dl = done && !half ? null : dealt(), hl = half && half.x.ex.l, ask = {}, zs = ['', '', ''], cut = innerWidth < 600 ? [12, 5, 4] : innerHeight < 860 ? [16, 7, e.s === 'cn' ? 5 : 6] : [16, 8, 11], cnt = split().map(function (z) { return z.length; }), pl = plan(dl), k = [0, 0, 0], late = 0, U = UNIT(e.s), spot = place(), ord;
    if (m === 'mock') cut[0] = innerWidth < 600 ? 6 : e.s === 'cn' ? (innerHeight < 860 ? 6 : 8) : 4; /* 模擬卷題目多，山腳只站得下一排 */
    if (hl || dl) (hl || dl.p.l).forEach(function (q) { var k = keyOf(q.id); if (!ask[k]) ask[k] = Object.keys(ask).length + 1; }); /* 今天考卷裡的第幾個（自然、社會牌子上寫號碼） */
    ord = e.ks.map(function (t, i) { return [t, i, zone(t), (e.g[t.k] || {}).r || 0]; }).filter(function (a) { return !hid(a[0]); }).sort(function (a, b) { return !!ask[b[0].k] - !!ask[a[0].k] || b[3] - a[3] || a[1] - b[1]; });
    ord.forEach(function (a) { var t = a[0], z = a[2], q = ask[t.k] || 0, r = q && (m === 'easy' || !z) ? 0 : z; if (!q && !z && !(done && e.bt && e.bt.d === day() && e.bt.k.indexOf(t.k) >= 0)) { late++; return; } if (k[r]++ < cut[r]) zs[r] += tile(t, z, a[1], q, r); });
    var how = !dl ? '' : dl.p.items.length + ' 題　約 ' + dl.min + ' 分鐘', more = done && m !== 'easy' && cnt[0] > 0, btn = half ? G.handed(half) ? ['看看幾分', '已經交了，改到一半'] : ['接著寫', '寫到一半，字都還在'] : done ? null : m === 'easy' ? ['寫 5 題就好', '寫完做一張小抄　約 ' + dl.min + ' 分鐘'] : ['出發！', how + (dl.a && dl.n ? '<i>（今天這一批 ' + dl.n + ' ' + U + '，前面的再問 ' + dl.a + ' ' + U + '）</i>' : '')];
    if (btn && m === 'easy' && !half && dl.p.items.length !== 5) btn[0] = '寫 ' + dl.p.items.length + ' 題就好';
    var low = m === 'easy' ? done ? '晚安' : '今晚叫醒 ' + k[0] + ' ' + U : done ? k[0] ? '明天再一起走' : '今天這一批' : k[0] ? '今天這一批 ' + k[0] + ' ' + U : late ? '今天先不帶新的' : '全部都上山了', none = [m === 'easy' ? '都叫起來了，可以睡了！' : done ? '今天這一批都上去了！' : '上面的，換個' + (e.s === 'ma' ? '數字' : '樣子') + '再問一次！', '寫對了，就會走上來', '隔天又寫對，就站到山頂'], far = m === 'easy' ? (late || cnt[1] ? '其他的今天先睡，考完再練' : '') : pl.far ? '後面還有 ' + pl.far + ' 批' : '';
    var up = cnt[2] - (m === 'easy' ? ord.filter(function (a) { return ask[a[0].k] && a[2] === 2; }).length : 0); /* 今晚要考的先站在山腳 */
    function row(i, name) { return '<div class="xmZ x' + i + '"><div class="xmL">' + (zs[i] || '<em>' + none[i] + '</em>') + (k[i] > cut[i] ? '<u>＋' + (k[i] - cut[i]) + '</u>' : '') + '</div><div class="xmG"><h3>' + name + '</h3>' + (i || !far ? '' : '<span class="xmFar">' + (m === 'easy' ? '' : '<svg viewBox="0 0 96 34" aria-hidden="true"><path d="M2 34C2 18 6 14 14 14S26 18 26 34ZM30 34C30 14 35 9 44 9S58 14 58 34ZM64 34C64 19 68 15 77 15S90 19 90 34ZM6 15Q14 4 22 15ZM34 10Q44 -2 54 10ZM68 16Q77 5 86 16Z" fill="' + INK + '" opacity=".55"/></svg>') + far + '</span>') + '</div></div>'; }
    return el('<div class="xmRoom xmP-' + spot + (e.s === 'ma' ? ' labs' : '') + (k[0] > 4 ? ' xmMany' : '') + '" data-xm="' + m + '"><div class="xmTop"><button type="button" class="xmEd" aria-label="改考試的日期和範圍">' + cal(n) + '</button><div class="xmT1"><h2>' + G.SUBJ[e.s] + '考試　' + (when(n) || wday(e.d)) + '</h2><p>' + scope(e) + '</p></div><ol class="xmWay">' + pl.o.map(function (d) { return '<li class="' + (d[0] ? 'on' : '') + '"><small>' + d[1] + '</small><b>' + d[2] + '</b></li>'; }).join('') + '</ol></div>'
      + '<div class="xmHill"><svg class="xmBg" viewBox="0 0 660 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + BG[spot]() + '</svg>' + row(2, '準備好了' + (up ? '<b>' + up + '</b>' : '')) + row(1, '快好了') + row(0, low) + '</div>'
      + (btn ? '<button type="button" class="btn big wide xmGoB"><span>' + btn[0] + '</span><small>' + btn[1] + '</small></button>' : '<div class="xmOk"><b>' + (m === 'easy' ? '今天夠了，早點睡！' : '今天這樣就夠了！') + '</b>' + (e.card && e.card.length ? '<button type="button" class="btn big xmSee">看小抄</button>' : '') + (more ? '<button type="button" class="btn xmMore">再帶一批</button>' : '') + '</div>')
      + '<div class="xmFt">' + grown(elder(pl)) + '<button type="button" class="xmLk">' + (x.half && !half ? G.handed(x.half) ? '看另一張幾分' : '接著寫另一張' : '寫別的考卷') + '</button></div></div>');
  }
  function wire(h, x) {
    var e = X.on, half = x.half && x.half.s === e.s && x.half.x && x.half.x.ex ? x.half : null, old = e.seen, mv = [], nw = {}, gb = $('.xmGoB,.xmMore', h);
    $('.xmEd', h).onclick = function () { F.snd('page'); setup(true); }; if (gb) gb.onclick = function () { F.snd('page'); go(half); }; if ($('.xmSee', h)) $('.xmSee', h).onclick = function () { night(); }; $('.xmLk', h).onclick = function () { F.snd('page'); off = true; G.home(); };
    $$('.xmT', h).forEach(function (b) { var t = e.ks[+b.getAttribute('data-t')], z = zone(t), q = b.classList.contains('ask'); if (old && z > (old[t.k] || 0) && !q) mv.push([b, old[t.k] || 0, z, t]); b.onclick = function () { tap(b, t, z, q); }; });
    e.ks.forEach(function (t) { nw[t.k] = zone(t); }); e.seen = nw; G.save(); if (!old) return arrive(h); if (mv.length) climb(h, x, mv.sort(function (a, b) { return a[2] - b[2]; }));
  }
  function arrive(h) { if (F.calm) return; $$('.xmT', h).forEach(function (b, i) { G.anim(b, [{ transform: 'translateY(26px) scale(.4)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.05,.95)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 340, delay: 160 + i * 45, fill: 'backwards', easing: 'ease-out' }); }); [0, 1, 2, 3].forEach(function (i) { setTimeout(function () { if (h.isConnected) F.snd(i % 2 ? 'squeak' : 'pop'); }, 220 + i * 150); }); }
  /* 剛往上走一層的：一個一個自己走過去，到了蹦一下。點一下就全部到 */
  function climb(h, x, mv) {
    var top = mv.filter(function (m) { return m[2] === 2; }), sum = top.length ? (top.length < 3 ? top.map(function (m) { return m[3].t.length === 1 ? '「' + m[3].t + '」' : ''; }).join('') : top.length + ' ' + UNIT(X.on.s)) + '準備好了！' : mv.length + ' ' + UNIT(X.on.s) + '快好了！<br>明天換個樣子再問。', stop = false, ms = Math.max(300, Math.min(760, 4600 / mv.length)), cap = $('.wk.capt', x.app);
    function say() { cap = $('.wk.capt', x.app); if (cap && h.isConnected && !$('.pnBg')) G.sayAt(cap, sum, 2600); } if (F.calm) { mv.forEach(function (m) { m[0].classList.add('xmNew'); }); return setTimeout(say, 500); }
    mv.forEach(function (m) { m[0].style.visibility = 'hidden'; }); h.addEventListener('pointerdown', function () { stop = true; mv.forEach(function (m) { m[0].style.visibility = ''; if (m[0].getAnimations) m[0].getAnimations().forEach(function (a) { a.finish(); }); }); });
    (async function () {
      await F.wait(620); for (var i = 0; i < mv.length; i++) {
        var b = mv[i][0], f = $('.x' + mv[i][1] + ' .xmG', h).getBoundingClientRect(), r = b.getBoundingClientRect(), dx = f.left + f.width * (0.25 + (i % 5) * 0.12) - r.left - r.width / 2, dy = f.top - r.bottom, k, st = [], n = 5, a; if (!h.isConnected || $('.pnBg') && !stop) stop = true; b.style.visibility = ''; b.style.zIndex = 6; if (stop) { b.style.zIndex = ''; continue; }
        for (k = 0; k <= n * 2; k++) { var p = k / (n * 2), up = k % 2 ? -20 : 0; st.push({ transform: 'translate(' + (dx * (1 - p)).toFixed(1) + 'px,' + (dy * (1 - p) + up).toFixed(1) + 'px) rotate(' + (k % 4 === 1 ? -9 : k % 4 === 3 ? 9 : 0) + 'deg)' }); } for (k = 0; k < 3; k++) setTimeout(function () { if (!stop && h.isConnected) F.snd('squeak'); }, k * ms / 3);
        await G.anim(b, st, { duration: ms, easing: 'linear' }); if (!b.isConnected) return; b.style.zIndex = ''; b.classList.add('xmNew'); a = F.at(b); if (!stop) { F.snd(mv[i][2] === 2 ? 'up' : 'pop'); F.burst(a[0], a[1], { n: mv[i][2] === 2 ? 14 : 6, spread: mv[i][2] === 2 ? 90 : 50, ms: 480 }); F.bump(b, 1.25); }
      } say(); if (top.length && !stop) F.snd('win');
    })();
  }

  /* ---------- 設考試：科目、哪一天、範圍。面板一開始就是最後的高度，選什麼都不會移動 ---------- */
  function guess(s) { // 先幫他勾：這兩個星期寫最多的 2～3 個單元；還沒有紀錄就勾最後兩個教過的
    var C = cards(), n = {}, us = B.units.filter(function (u) { return u.s === s && !/^cnq/.test(u.k) && !u.later; }).map(function (u) { return u.k; }), l; B.cards.forEach(function (c) { var r = c.s === s && C[c.id]; if (r && r.last && day() - r.last <= 14 && us.indexOf(c.u) >= 0) n[c.u] = (n[c.u] || 0) + 1 + (day() - r.last < 5 ? 1 : 0); });
    l = us.filter(function (k) { return n[k] > 1; }).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 3); return l.length ? l : us.slice(-2);
  }
  function setup(edit) {
    var e = edit ? X.on : null, s = e ? e.s : '', d = e ? e.d : 0, t = day(), SJ = ['cn', 'ma', 'na', 'so'], U = {}, p; SJ.forEach(function (k) { U[k] = e && e.s === k ? e.u.slice() : guess(k); });
    p = Sheet.panel({ cls: 'xmSet', close: true, html: '<h3>' + (edit ? '改一下考試' : '要考試了嗎？') + '</h3><h4>哪一科？</h4><div class="xmS">' + SJ.map(function (k) { return '<button type="button" class="s-' + k + '" data-s="' + k + '">' + G.SUBJ[k] + '</button>'; }).join('') + '</div><h4>哪一天考？</h4><div class="xmD">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<button type="button" data-d="' + (t + n) + '"><small>' + (when(n) || n + ' 天後') + '</small><b>' + WD[(t + n + 4) % 7] + '</b></button>'; }).join('') + '</div><h4>考哪裡？' + (edit ? '' : '<small>先幫你勾最近在寫的，不對再改</small>') + '</h4><div class="xmU">'
      + SJ.map(function (k) { return '<div class="xmUl" data-l="' + k + '">' + B.units.filter(function (x) { return x.s === k; }).map(function (x) { var n = short(x.k); return '<button type="button" data-u="' + x.k + '"><i></i><span>' + (n[0] ? '<b>' + n[0] + '</b>' : '') + n[1] + '</span></button>'; }).join('') + '</div>'; }).join('') + '<p class="xmHint">先選一科</p></div><div class="btns"><button type="button" class="no xmDel">' + (edit ? '沒有要考了' : '先不要') + '</button><button type="button" class="yes xmPut">' + (edit ? '改好了！' : '貼上去！') + '</button></div>' });
    if (window.Final) Final.tab(p); /* 期末考的入口 */
    function draw() { // 只換顏色，不重畫：連點也不會漏掉
      $$('[data-s]', p.body).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === s); }); $$('[data-d]', p.body).forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-d') === d); }); $$('[data-l]', p.body).forEach(function (l) { l.classList.toggle('on', l.getAttribute('data-l') === s); }); $('.xmHint', p.body).classList.toggle('on', !s);
      $$('[data-u]', p.body).forEach(function (b) { b.classList.toggle('on', U[b.parentNode.getAttribute('data-l')].indexOf(b.getAttribute('data-u')) >= 0); }); $('.xmPut', p.body).disabled = !(s && d > t && U[s].length);
    }
    $$('[data-s]', p.body).forEach(function (b) { b.onclick = function () { F.snd('tick'); s = b.getAttribute('data-s'); draw(); var l = $('.xmUl.on', p.body), o = $('.on', l); if (o) l.scrollTop = Math.max(0, o.offsetTop - l.offsetTop - 60); }; }); $$('[data-d]', p.body).forEach(function (b) { b.onclick = function () { F.snd('tick'); d = +b.getAttribute('data-d'); draw(); }; });
    $$('[data-u]', p.body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-u'), l = U[s], i = l.indexOf(k); F.snd('pencil'); if (i < 0) l.push(k); else l.splice(i, 1); draw(); }; }); draw();
    $('.xmDel', p.body).onclick = function () { p.close(); if (edit) { X.old = X.on; X.old.z = day(); /* 按錯了：三天內再設同一科，走到哪裡都還在 */ X.on = null; box0 = null; G.save(); sync(); G.home(); } };
    $('.xmPut', p.body).onclick = function () {
      if (!(s && d > t && U[s].length)) return; var u = B.units.filter(function (x) { return U[s].indexOf(x.k) >= 0; }).map(function (x) { return x.k; }), was = edit ? X.on : X.old, o = was && was.s === s && (edit || t - was.z < 4) ? was : null, n = { s: s, d: d, u: u, at: o ? o.at : t, ks: [], res: o ? o.res : {}, g: o ? o.g : {}, ms: o ? o.ms : {}, seen: null, days: o ? o.days : {}, bt: o ? o.bt : null, ev: o ? o.ev : null, card: null };
      if (o && o.d === d) { n.card = o.card; n.cd = o.cd; n.fam = o.fam; } else if (o && o.d - t <= 1) delete n.days[t]; /* 改天考：今晚做的小抄、算過的那一張都重新來 */ if (o && o.u.join() === u.join()) n.seen = o.seen; n.ks = wall(n); X.on = n; delete X.old; box0 = null; off = false; G.save(); sync(); F.snd('stamp'); p.close(); G.home();
    };
  }

  /* ---------- 小抄 ---------- */
  /* 數學：給自己的一句提醒，照題型（gen）。每一句對那個題型的每一題都要成立；不確定的不放。照題庫的解說和計算規則寫的，還沒核對過課本 */
  var ORD = ['先乘除，後加減', '有括號，先算括號', '一步一步寫，不要跳'], WD2 = ['先想第一步要算什麼', '要先算的加減，記得加括號', '單位別忘了寫'], DV = ['先把除數想成整十來估', '餘數一定比除數小', '除數×商＋餘數，檢查一次'], ML = ['乘十位的那一行，往左移一位', '兩行加起來才是答案', '進位記在旁邊，別忘了加'], ISO = ['兩個底角一樣大', '兩條腰一樣長', '先找一樣長的兩條邊'];
  var TIPS = {
    place: ['從右邊數：個、十、百、千、萬', '在百位就是幾個百', '9 在十位，就是 90'], write: ['每四位一節，先寫「萬」前面的', '沒念到的位要補 0', '寫完再念一次檢查'], addsub: ['個位對齊個位', '滿十要進位', '不夠減，向左邊借 1'], seq: ['先看相鄰兩個差多少', '看它變大還是變小', '算完，照順序再念一次'], compose: ['一位一位放進定位板', '沒有提到的位寫 0', '10 個千是 1 個萬'], wan: ['都是「萬」，前面的數直接算', '1 萬就是 10000', '寫完，數一數有幾個 0'],
    mul41: ['從個位開始乘', '進位記在旁邊，別忘了加', '每一位都要乘到'], mul22: ML, mul32: ML, mul42: ML, quick: ['40×20：先算 4×2，再補兩個 0', '先不看後面的 0，算完再補', '90×3：先算 9×3，再補一個 0'], angle: ['合起來用加，分開用減', '直角是 90 度', '時鐘一大格是 30 度'], protractor: ['角的尖尖，對準量角器的中心', '看圖：要讀哪一圈', '從 0 那一邊開始，順著同一圈讀'], angleKind: ['比 90 度小：銳角', '比 90 度大、比 180 度小：鈍角', '180 度是平角，360 度是周角'], clockDir: ['順時針：跟時鐘走的方向一樣', '逆時針：跟時鐘走的方向相反', '先找從哪裡轉到哪裡'],
    div41: ['從最高位開始除', '中間不夠除，商要寫 0', '餘數一定比除數小'], div22: DV, div32: DV, div42: DV, km1: ['1 公里是 1000 公尺', '7 公尺要寫成 007', '先換公里，再加公尺'], km2: ['1000 公尺是 1 公里', '後面三位是公尺', '有幾個 1000，就是幾公里'], km3: ['1 公里是 1000 公尺', '公里和公里算，公尺和公尺算', '看清楚最後要寫什麼單位'],
    triAngle: ['有一個直角：直角三角形', '有一個鈍角：鈍角三角形', '三個都是銳角：銳角三角形'], triLook: ['找最大的角，和直角比', '最大的角是直角：直角三角形', '最大的角比直角大：鈍角三角形'], triSide: ['三邊一樣長：正三角形', '兩邊一樣長：等腰三角形', '先看哪幾條邊一樣長'], triIso: ISO, isoAngle3: ISO, triEqui: ['三條邊一樣長', '三個角都是 60 度', '三條邊一樣長：一條邊×3 就是周長'], equiDraw: ['每一個角都是 60 度', '每一條邊都一樣長', '畫完，量一量第三條邊'], congJudge: ['形狀一樣，大小也要一樣', '疊起來剛好蓋住，才是全等', '轉過來、翻過來，還是全等'], congCorr: ['想成疊在一起，重疊的就是對應', '對應的邊一樣長', '對應的角一樣大'], isoParts: ['一樣長的兩條邊叫腰', '兩條腰夾的角是頂角', '底邊兩端的角是底角'], isoRight: ['有一個直角，又有兩邊一樣長', '兩個條件都要有', '直角夾的兩邊一樣長'], isoPerim: ['腰有兩條，要加兩次', '周長＝腰＋腰＋底邊', '先圈出哪一個是腰'],
    decGrid: ['1 格是 0.01', '10 格是 0.1', '100 格全滿是 1'], decBuild: ['0.1 寫在十分位', '0.01 寫在百分位', '沒有提到的位寫 0'], decCount: ['0.1 是 10 個 0.01', '1 是 100 個 0.01', '0.32 是 32 個 0.01'], decPlace: ['小數點右邊第一位是十分位', '小數點右邊第二位是百分位', '小數點左邊第一位是個位'], decRead: ['小數點念「點」', '小數點後面，一個一個念', '小數點後面的 0 也要念'], decCm: ['1 公分是 0.01 公尺', '10 公分是 0.1 公尺', '100 公分是 1 公尺'], decM: ['1 公尺是 100 公分', '0.1 公尺是 10 公分', '0.01 公尺是 1 公分'], decCmp: ['先比整數，再比十分位', '4.70 和 4.7 一樣大', '位數多，不一定比較大'], decSeq: ['先看每次差多少', '10 個 0.1 是 1', '算完，照順序再念一次'],
    decAdd: ['小數點對齊', '滿十要進位', '答案的小數點別忘了'], decSub: ['小數點對齊', '缺的位先補 0', '不夠減，向左邊借 1'], decWord: ['差多少用減，一共用加', '小數點對齊再算', '單位別忘了寫'], decTable: ['先圈出要用的那幾格', '小數點對齊再算', '看清楚題目問什麼'], decLongest: ['先換成一樣的單位', '1 公尺是 100 公分', '換好再比大小'], decAlign: ['小數點對小數點', '個位對個位', '不是靠右邊對齊'], decFill: ['先比整數，再比十分位', '十分位一樣，再看百分位', '把數字放進去檢查'], decVert: ['從最右邊開始想', '看有沒有進位、借位', '填好再算一次檢查'], decTenths: ['問「幾個」，寫個數', '1 是 10 個 0.1', '1.2 是 12 個 0.1'], decBetween: ['0.4 想成 0.40 再比', '兩個條件都要對', '把數字放進去檢查'],
    ordAS: ['只有加減：從左邊開始算', '有括號，先算括號', '一步一步寫，不要跳'], ordMD: ['只有乘除：從左邊開始算', '有括號，先算括號', '一步一步寫，不要跳'], ordMix: ORD, ordMixP: ORD, ordSteps: ['先乘除，後加減', '有括號，先算括號', '還沒算到的照抄下來'], ordFirst: ORD, ordSame: ['先想：沒有括號會先算哪裡', '先算的那一段一樣，答案就一樣', '先乘除，後加減'], ordWrite: ['先想第一步要算什麼', '要先算的加減，記得加括號', '寫完照算式算一次'], ordWord: WD2, ordPuzzle: ['先乘除，後加減', '換一個符號再試試看', '試完算一次檢查'], priceCalc: ['先圈出要用的價錢', '買幾個就乘幾', '單位別忘了寫'], ordTimes: ['先找出誰是誰的幾倍', '畫線段圖想一想', '單位別忘了寫'], ordReverse: ['先看清楚誰比較多', '畫線段圖想一想', '單位別忘了寫'], ordChain: ['第 2 題要用第 1 題的答案', '先算第 1 題，再接下去', '單位別忘了寫'], bambooOverlap: ['重疊的地方算了兩次', '全長＝全部加起來－重疊', '畫圖，把重疊塗起來'],
    fracKind: ['分子比分母小：真分數', '分子和分母一樣，或比較大：假分數', '整數和真分數合起來：帶分數'], picRead: ['先看一個圖案代表多少', '數好幾個，再算', '單位別忘了看'], barRead: ['先看一小格是多少', '看長條的頂端對到哪裡', '單位別忘了看'], scaleUnit: ['先看兩個數字差多少', '再數中間分成幾格', '差的數÷格數'], barCalc: ['先看一小格是多少', '先讀出兩個數', '多多少用減，一共用加'], lineRead: ['先在下面找，再往上找點', '從點往左邊看數字', '先看一小格是多少']
  };
  function gen(c) { return c ? c.gen || c.id.replace(/^.*:/, '') : ''; }
  /* 國語：考前錯過的、平常就常錯的先；數學：錯過的、還沒準備好的題型先（只挑練過的） */
  function worst(n) {
    var e = X.on, bt = e.bt && e.bt.d === day() ? e.bt.k : []; return e.ks.filter(function (t) { return !hid(t) && (e.ms[t.k] || zone(t) || bt.indexOf(t.k) >= 0) && (e.s === 'cn' ? t.t.length === 1 && t.z : e.s === 'ma' ? TIPS[gen(G.bankCard(t.id))] : bt.indexOf(t.k) >= 0); })
      .map(function (t) { var c = rec(t) || {}, k = G.bankCard(t.id); return [-(e.ms[t.k] || 0) * 20 - (c.ng || 0) * 6 + zone(t) * 5 - (bt.indexOf(t.k) >= 0 ? 2 : 0) - (k.tot || 0) / 10, t]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, n).map(function (x) { return x[1]; });
  }
  function five() {
    var s = X.on.s, l = worst(s === 'cn' ? 4 : 3); if (s === 'cn' && l.length) return l.map(function (t) { var c = G.bankCard(t.id); return { k: 'han', c: c.c, z: c.zy, w: (c.w || []).filter(function (w) { return w.length > 1 && w.length < 5 && w.indexOf(c.c) >= 0; })[0] || c.c }; });
    if (s === 'ma') return l.map(function (t) { return { k: 'tip', w: t.t.replace(/（.*$/, ''), l: TIPS[gen(G.bankCard(t.id))] }; });
    return (G.sh ? G.sh.q : []).slice().sort(function (a, b) { return (a.res.v === 'ok') - (b.res.v === 'ok'); }).slice(0, 3).map(function (q) { var it = q.it; return { k: 'ans', w: plain(it.q || (it.parts || []).join('')), say: plain(it.type === 'sel' ? (it.opts || [])[it.a] : it.ans) }; });
  }
  function ink(k, mk) { return '<span class="xmIk">' + Pad.svg(k, { width: 6, box: [100, 100] }) + (mk ? Pad.svg(mk, { width: 5, color: '#e0322e', box: [100, 100] }) : '') + '</span>'; }
  function slot(c, i) {
    var h = '', a; if (!c) h = '<u>' + (i + 1) + '</u>'; else if (c.z) h = '<i>' + (c.mk !== undefined ? ink(c.ink[0], c.mk) : c.ink.map(function (k) { return Pad.svg(k, { width: 6 }); }).join('')) + '</i><em>' + c.z + '</em><small>' + c.w + '</small>'; else {
      a = c.dr ? strip(c.dr) : ''; h = '<i>' + (c.say ? '<b class="xmSay">' + c.say + '</b>' : '') + (a ? '<span class="xmDr">' + a + '</span>' : '') + (c.ink && !c.say ? c.ink.map(function (k) { return k ? Pad.svg(k, { width: 6 }) : ''; }).join(c.sep ? '<b>、</b>' : '') + (c.u ? '<b>' + c.u + '</b>' : '') : '') + '</i><small>' + c.w + '</small>'; }
    return '<div class="xmSl' + (c ? ' on' : '') + '" data-i="' + i + '">' + h + '</div>';
  }
  function cardHTML(l, n, row) { l = l || []; for (var h = '', i = 0; i < (n || l.length); i++) h += slot(l[i], i); return '<div class="xmCard' + (row || l.some(function (c) { return c && !c.z; }) ? ' xmRow' : '') + '" style="--n:' + Math.max(3, n || l.length) + '"><h4>我的小抄<span>' + G.capSvg({ mood: 'happy', still: true }) + '</span></h4><div class="xmSls">' + h + '</div></div>'; }
  var STAMP = [['大拇指', pa('M30 46l14 -30q12 0 10 14l-3 12h22q10 2 8 12l-5 24q-2 8 -12 8H30Z', '#ffd9a8', 5) + pa('M12 44h18v44H12Z', '#5a8fe0', 5)], ['愛心', pa('M50 86C4 54 12 18 34 18Q46 18 50 32Q54 18 66 18C88 18 96 54 50 86Z', '#ff6f86', 5)], ['太陽', pa('M50 6v12M50 82v12M6 50h12M82 50h12M19 19l8 8M73 73l8 8M81 19l-8 8M27 73l-8 8', 0, 6) + '<circle cx="50" cy="50" r="24" fill="#ffd23e" stroke="' + INK + '" stroke-width="5"/>' + pa('M41 54q9 9 18 0', 0, 4)], ['星星', pa('M50 8L62 38L94 40L69 60L78 92L50 74L22 92L31 60L6 40L38 38Z', '#ffd23e', 5)]];
  function stamp(i) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + STAMP[i][1] + '</svg>'; }
  function strip(k) { // 寬寬的格子寫的：照字的範圍裁，不會縮成一小團
    var st = Pad.unpack(k), b = st.length ? HW.bbox(st) : [0, 0, 10, 10], h = Math.max(8, b[3] - b[1]), p = h * 0.1 + 1; return Pad.svg(k, { width: Math.max(0.8, h * 0.075) }).replace(/viewBox="[^"]*"/, 'viewBox="' + [b[0] - p, (b[1] + b[3] - h) / 2 - p, Math.max(8, b[2] - b[0]) + p * 2, h + p * 2].map(function (n) { return n.toFixed(1); }).join(' ') + '"');
  }
  function board(f) { return '<span class="xmBd">' + (f.i ? strip(f.i) : '') + (f.s != null ? '<i>' + stamp(f.s) + '</i>' : '') + '</span>'; }
  function pocket() {
    return new Promise(function (over) {
      var l = five(), out = [], me = G.cur, i = -1, fam = null, han = l[0] && l[0].k === 'han'; if (han) P.loadStd(l.map(function (x) { return x.c; }));
      var p = Sheet.panel({ cls: 'xmC', html: '<h3>做一張睡前小抄</h3>' + (l.length ? cardHTML([], l.length, !han) : '') + '<div class="xmW"></div>' }), box = $('.xmW', p.body);
      function gone() { return G.cur !== me || !p.el.isConnected; }
      function put(c) { var n = out.length, s; out.push(c); s = $$('.xmSl', p.body)[n]; s.outerHTML = slot(c, n); s = $$('.xmSl', p.body)[n]; F.snd('stamp'); var a = F.at(s); F.burst(a[0], a[1], { n: 8, spread: 60, ms: 420 }); G.anim(s, [{ transform: 'scale(1.6) rotate(-9deg)', opacity: 0.2 }, { transform: 'scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 260 }); setTimeout(next, calm(60, 330)); }
      function skip() { var s = $$('.xmSl', p.body)[out.length]; if (s) s.remove(); setTimeout(next, 40); }
      function next() { if (gone()) return over(); i++; if (i >= l.length) return family(); var x = l[i]; if (x.k === 'han') write(x); else note2(x); }
      function write(x) { // 寫一次 → 把最容易忘的那一筆圈起來
        box.innerHTML = '<div class="xmPr"><span class="xmMd">' + x.c + '</span><span>' + x.z + '<br><b>' + x.w + '</b></span></div><div class="xmBx"><div class="box big han"></div></div><p class="msg">寫一次給自己</p><div class="btns xmOff"><button type="button" class="yes">圈好了</button></div>';
        var ok = false, miss = 0, m = $('.msg', box), h = $('.box', box), y = $('.btns', box), pad = Pad.make(h, { want: x.c, k: 'han', big: true, idle: 750, label: '小抄第 ' + (i + 1) + ' 格', onStroke: function () { F.snd('write'); }, onIdle: function () {
          if (ok) return; var r = pad.check(x.c); if (r.v === 'blank') return; if (r.v !== 'ok' && !((r.v === 'almost' || r.v === 'unsure') && !r.poor && miss)) { miss++; F.snd('gulp'); F.shake(h, 6); m.textContent = r.v === 'almost' ? r.miss && r.miss.length ? '好像少一筆，再寫一次' : '好像多一筆，再寫一次' : miss > 1 ? '照著上面的寫一次' : '再看一眼，寫一次'; pad.later(520, function () { return !ok; }); return; }
          ok = true; pad.lock(); F.snd('tick'); m.innerHTML = '哪一筆最容易忘？<b>用紅筆圈起來</b>'; y.classList.remove('xmOff'); var o = el('<div class="box big han xmRed"></div>'), red; h.parentNode.appendChild(o); red = Pad.make(o, { want: '', k: 'han', big: true, idle: 900, ink: '#e0322e', label: '圈起來的紅筆', onStroke: function () { F.snd('pencil'); } }); red.ink = '#e0322e'; $('.xmMd', box).classList.add('xmAway');
          $('.yes', y).onclick = function () { this.onclick = null; put({ ink: [pad.save()], mk: red.count() ? red.save() : '', z: x.z, w: x.w }); };
        } });
      }
      function note2(x) { // 數學：三句挑一句，或自己畫；自然、社會：看一次答案，用自己的話記一下
        box.innerHTML = '<div class="xmPr"><b class="xmQ">' + x.w + '</b></div>' + (x.l ? '<p class="msg">給自己一句提醒，選一個</p><div class="xmTp">' + x.l.map(function (t, n) { return '<button type="button" data-n="' + n + '">' + t + '</button>'; }).join('') + '</div><p class="xmOr">也可以自己畫</p>' : '<p class="xmA">' + x.say + '</p><p class="msg">畫一個記號，或寫幾個字給自己</p>') + '<div class="box work xmFm"></div><div class="btns"><button type="button" class="yes">' + (x.l ? '這個不用' : '收進小抄') + '</button></div>';
        var y = $('.yes', box), fr = $('.xmFm', box), done = false, pad = Pad.make(fr, { work: true, label: '自己畫', onStroke: function () { F.snd('write'); y.textContent = '收進小抄'; } });
        $$('.xmTp button', box).forEach(function (b) { b.onclick = function () { if (done) return; done = true; b.classList.add('on'); F.snd('tick'); setTimeout(function () { put({ w: x.w, say: x.l[+b.getAttribute('data-n')], dr: pad.count() ? pad.save() : '' }); }, 220); }; }); y.onclick = function () { if (done) return; done = true; if (x.l && !pad.count()) return skip(); put({ w: x.w, say: x.l ? '' : x.say, dr: pad.count() ? pad.save() : '' }); };
      }
      function family() {
        $('h3', p.body).textContent = '小抄做好了！'; if (!out.length && $('.xmCard', p.body)) $('.xmCard', p.body).remove(); F.snd('win'); box.innerHTML = '<p class="xmAsk"><b>要不要請家人寫一句加油？</b><br>明天早上，隊長會舉起來給你看。</p><div class="box work xmFm"></div><div class="xmSt">' + STAMP.map(function (s, n) { return '<button type="button" data-n="' + n + '" aria-label="蓋' + s[0] + '章">' + stamp(n) + '</button>'; }).join('') + '</div><div class="btns"><button type="button" class="yes">不用，收進口袋</button></div>';
        var y = $('.yes', box), s = null, pad = Pad.make($('.xmFm', box), { work: true, label: '家人寫的加油', onStroke: function () { F.snd('write'); y.textContent = '交給隊長！'; } }); $$('.xmSt button', box).forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-n'); s = s === n ? null : n; F.snd('stamp'); F.bump(b, 1.2); $$('.xmSt button', box).forEach(function (z) { z.classList.toggle('on', z === b && s !== null); }); y.textContent = s !== null || pad.count() ? '交給隊長！' : '不用，收進口袋'; }; });
        y.onclick = function () { var K = 100 / Math.max(pad.w, pad.h); if (pad.count() || s !== null) fam = { i: pad.count() ? pad.save() : '', b: [+(pad.w * K).toFixed(1), +(pad.h * K).toFixed(1)], s: s }; var e = X.on; if (e) { e.card = out; e.cd = e.d; if (fam) e.fam = fam; G.save(); } F.snd('swish'); p.close(); over(); };
      }
      setTimeout(next, calm(40, 350));
    });
  }
  /* 前一晚：不打分數。改完說「幾個醒著」，補好以後 5 個一起站出來，再做小抄 */
  function quiet() { var ok = G.sh.q.filter(function (q) { return q.res.v === 'ok'; }).length, c = $('.fcap'); G.bar('考前 5 題', true); F.snd('up'); if (c) G.sayAt(c, ok + ' 個醒著！'); return F.wait(calm(200, 700)).then(function () { return true; }); }
  G.on('call', function (x) { if (!ez()) return; x.btn.textContent = '再看一次' + (x.bad.length > 1 ? '這 ' + x.bad.length + ' 個' : '這一個'); setTimeout(function () { if (ez()) G.bar('考前 5 題', true); }, 0); });
  G.on('ready', async function () { if (!ez() || !X.on) return; await F.wait(calm(0, 620)); await awake(); if (!X.on.card) await pocket(); });
  G.on('finale', function () { if (ez()) return true; }); // 不打飛頭目了，早點睡
  function awake() {
    var K = {}, n, zz = 0; G.sh.q.forEach(function (q) { if (q.res.v === 'ok' || q.fixed) K[keyOf(q.it.id)] = q; else zz++; }); if (!Object.keys(K).length) return F.wait(0);  var l = Object.keys(K).map(function (k) { var t = X.on.ks.filter(function (z) { return z.k === k; })[0] || { k: k, id: K[k].it.id, t: '', z: '' }; return t; }); n = l.length;
    return new Promise(function (over) {
      var f = el('<div class="xmSky xmWk"><svg class="xmBg" viewBox="0 0 660 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + BG.e() + '</svg><h2>' + n + (zz ? ' 個醒來了！</h2><p>還在睡的先休息，考完再練。</p>' : ' 個都叫起來了！</h2><p>明天早上，他們在桌上等你。</p>') + '<div class="xmPpl xmSk">' + l.map(function (t, i) { return '<span class="xmP" style="--i:' + i + '">' + face(t, 2) + '</span>'; }).join('') + '</div></div>'), end = false; document.body.appendChild(f);
      function out() { if (end) return; end = true; f.classList.add('bye'); setTimeout(function () { f.remove(); over(); }, 200); } setTimeout(function () { f.onclick = out; }, 400); $$('.xmP', f).forEach(function (b, i) { if (F.calm) return; G.anim(b, [{ transform: 'translateY(70px) scale(.5)', opacity: 0 }, { transform: 'translateY(-22px)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 420, delay: 250 + i * 260, fill: 'backwards' }); setTimeout(function () { if (!end) F.snd('pop'); }, 330 + i * 260); }); setTimeout(function () { if (!end) F.snd('win'); }, calm(100, 500 + n * 260)); setTimeout(out, calm(1500, 2600 + n * 260));
    });
  }
  function night() { var p = Sheet.panel({ cls: 'xmN', close: true, html: '<div class="xmMoon"></div>' + cardHTML(X.on.card) + '<p class="xmBye"><span>' + G.capSvg({ mood: 'sleep' }) + '</span>看一眼就好，晚安。</p>' }); F.snd('magic'); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); }
  /* 收尾「明天」那一塊：說的要是真的會發生的事 */
  function bye(x) {
    var t = $('.tomo', x.loot), w, z, d; if (!now || !X.on || !t) return;
    if (ez()) { G.bar('考前 5 題', true); $$('.up,.sum', x.loot).forEach(function (b) { b.remove(); }); $('h2', x.loot).textContent = '今天夠了，早點睡！'; t.innerHTML = '<h3>明天要考試</h3>' + (X.on.card && X.on.card.length ? cardHTML(X.on.card) : '') + '<p class="xmTm">睡前看一眼就好。<br><b>明天早上大家在桌上幫你加油！</b></p>'; return; }
    z = split(); d = left() - 1; w = $('.wake', t); if (w) w.innerHTML = '<p class="xmTm">' + (big() ? Final.bye() : d === 1 ? '明天寫 5 題就好，不打分數。' : (z[1].length ? '明天換個樣子，再問今天的一次。' : '') + (z[0].length ? '<br>再帶一批新的上山！' : '')) + '</p>';
  }

  /* ---------- 考試那天 ---------- */
  var kin = null; /* 剛考完的那些字 */ function crowd(n) { var ev = X.on && X.on.ev || [], l = kin || X.on ? (X.on ? X.on.ks : kin).slice().sort(function (a, b) { return (ev.indexOf(b.k) >= 0) - (ev.indexOf(a.k) >= 0); }).map(mate).filter(Boolean) : [], s = {}; l = l.concat(G.team().sort(function (a, b) { return b.lv - a.lv; })).filter(function (o) { return !s[o.k] && !(G.buried && G.buried(o)) && !(o.kd === 'num' || o.words) && (s[o.k] = 1); }); return l.slice(0, n); }
  function people(n, cls) { return '<div class="xmPpl ' + (cls || '') + '">' + crowd(n).map(function (o, i) { return '<button type="button" class="xmP" data-k="' + o.k + '" style="--i:' + i + '">' + G.spr(o, { mood: 'happy', cls: i % 3 === 1 ? 'wave' : 'cheer' }) + '</button>'; }).join('') + '</div>'; }
  function today(sl) {
    var e = X.on, late = left() < 0, f = !late && e.fam, h = el('<div class="xmRoom xmDay"><div class="xmBan">' + (late ? '考得怎麼樣？' : (X.fin ? '期末考' : G.SUBJ[e.s] + '考試') + '加油！') + '</div>' + (f ? '<button type="button" class="xmFam" aria-label="家人寫的加油">' + board(f) + '<span class="xmFc">' + G.capSvg({ mood: 'happy', cls: 'cheer' }) + '</span></button>' : '') + people(f ? 5 : innerWidth < 600 ? 6 : innerWidth < 960 ? 8 : 10) + (late ? '<p>大家都在等你說！</p>' : '<p>先寫會的，寫完檢查一次。<br><b>今天的筆要留給學校！</b></p>') + '<div class="xmBtn">' + (e.card && e.card.length && !late ? '<button type="button" class="btn big xmPk">' + (e.peek ? '小抄在你腦袋裡了' : '看一次小抄') + '</button>' : '') + '<button type="button" class="btn xmDone' + (late ? ' big' : '') + '">' + (late ? '跟隊長說' : '考完了！') + '</button></div></div>'); sl.appendChild(h);
    var k = $('.xmPk', h), fm = $('.xmFam', h); if (fm) { fm.onclick = function () { F.snd('up'); F.bump($('.xmBd', fm), 1.12); }; if (!F.calm) G.anim(fm, [{ transform: 'translateY(90px) scale(.6)', opacity: 0 }, { transform: 'translateY(-16px) scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 520, delay: 900, fill: 'backwards', easing: 'ease-out' }); }
    if (k) { k.disabled = !!e.peek; k.onclick = function () { e.peek = 1; G.save(); k.disabled = true; F.snd('page'); var p = Sheet.panel({ cls: 'xmLook', html: cardHTML(e.card) + '<div class="btns"><button type="button" class="yes">看好了！</button></div>' }); $('.yes', p.body).onclick = function () { p.close(); F.snd('up'); k.textContent = '小抄在你腦袋裡了'; var c = $('.xmFc') || $('.wk.capt'); if (c) G.sayAt(c, '都在你腦袋裡了，出發！', 2000); }; }; }
    $('.xmDone', h).onclick = function () { F.snd('page'); how(); }; talk(h);
    if (!late && !F.calm) setTimeout(function () { if (h.isConnected) F.snd('win'); }, 700);
  }
  function talk(h) { $$('.xmP', h).forEach(function (b, i) { var o = G.team().filter(function (o) { return o.k === b.getAttribute('data-k'); })[0]; b.onclick = function () { F.snd('boing'); F.shake(b, 6); G.sayAt(b, o.ch && o.f !== 'num' ? '「' + G.word(o) + '」的「' + o.ch + '」，<br>你' + (o.t > 1 ? '寫對過 ' + o.t + ' 天！' : '會寫！') : '加油！', 1800); }; if (!F.calm) G.anim(b, [{ transform: 'translateY(60px) scale(.4)', opacity: 0 }, { transform: 'translateY(-26px)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 420, delay: 80 * i, fill: 'backwards' }); }); }

  /* 考完那天晚上：放假。不叫他寫任何東西 */
  function rest(x) { var h = el('<div class="xmRoom xmDay"><div class="xmBan">考完了，今天放假！</div>' + people(innerWidth < 600 ? 6 : innerWidth < 960 ? 8 : 10) + '<p><b>去玩吧，考卷明天再說。</b></p><button type="button" class="xmLk">還是想寫一張</button></div>'); $('.scene', x.app).classList.add('xmR', 'xmGo'); $('.slip', x.app).appendChild(h); talk(h); $('.xmLk', h).onclick = function () { off = true; G.home(); }; }

  /* ---------- 考完了：表情 → 錯的字寫給隊長 → 放煙火 ---------- */
  var FACE = [['超順！', '哇，太過癮了！'], ['還不錯', '穩穩的，很好！'], ['有點意外', '出了沒看過的？辛苦了！'], ['好難喔', '難的還是寫完了，很厲害！'], ['頭昏昏', '先吃個點心，休息一下！']];
  function mug(i) {
    var c = ['#ffd23e', '#8fe0b0', '#ffb98a', '#a9c4ff', '#d3b8f5'][i], L = function (d, w) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }, dot = '<circle cx="35" cy="44" r="5.5" fill="' + INK + '"/><circle cx="65" cy="44" r="5.5" fill="' + INK + '"/>';
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="' + c + '" stroke="' + INK + '" stroke-width="5"/>' + [L('M26 46q9 -13 18 0M56 46q9 -13 18 0') + '<path d="M28 58Q50 92 72 58Z" fill="#c2314c" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>', dot + L('M34 62Q50 76 66 62'), '<circle cx="34" cy="42" r="10" fill="#fff" stroke="' + INK + '" stroke-width="4.5"/><circle cx="66" cy="42" r="10" fill="#fff" stroke="' + INK + '" stroke-width="4.5"/><circle cx="34" cy="42" r="3.5" fill="' + INK + '"/><circle cx="66" cy="42" r="3.5" fill="' + INK + '"/><ellipse cx="50" cy="70" rx="7" ry="9" fill="' + INK + '"/>', dot + L('M25 34l16 -6M75 34l-16 -6M33 71q8 -9 17 -2t17 -2') + '<path d="M80 40q-9 14 0 17q9 -3 0 -17Z" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>', L('M27 38l14 12M41 38l-14 12M59 38l14 12M73 38l-14 12M32 70q6 -8 12 0t12 0t12 0')][i] + '</svg>';
  }
  function how() {
    var p = Sheet.panel({ cls: 'xmHow', html: '<h3>考得怎麼樣？</h3><div class="xmF">' + FACE.map(function (f, i) { return '<button type="button" data-f="' + i + '">' + mug(i) + '<b>' + f[0] + '</b></button>'; }).join('') + '</div><p class="msg"></p>' }), hit = false;
    $$('[data-f]', p.body).forEach(function (b) { b.onclick = async function () {
      if (hit) return; hit = true; var e = X.on, r = { d: e.d, s: e.s, face: +b.getAttribute('data-f'), u: e.u, ks: e.ks, told: null }; F.snd('boing'); b.classList.add('on'); G.anim(b, [{ transform: 'none' }, { transform: 'translateY(-22px) scale(1.15)' }, { transform: 'none' }], { duration: 380 }); $('.msg', p.body).textContent = FACE[r.face][1];
      X.past.push(r); X.past = X.past.slice(-6); X.past.slice(0, -1).forEach(function (o) { delete o.ks; }); kin = e.ks; X.on = null; X.rest = day(); G.save(); sync(); await F.wait(calm(200, 1100)); p.close(); tell(r, true); }; });
  }
  /* 從全部認得的生字裡，找最像的那一個 */
  function read(st, ks) {
    var W = B.cards.filter(function (c) { return c.type === 'write' && HW.has(c.c); }), near = HW.guess(HW.prepare(st), 12).concat(ks.map(function (t) { return t.t; })), l = W.filter(function (c) { return near.indexOf(c.c) >= 0; }), r, i, b = null; r = HW.rank(st, l.map(function (c) { return c.c; }).filter(function (c, n, a) { return a.indexOf(c) === n; })).slice(0, 5);
    for (i = 0; i < r.length && !b; i++) if (/ok|almost/.test(HW.check(st, r[i].ch).v)) b = r[i].ch; return b && l.filter(function (c) { return c.c === b; })[0];
  }
  function tell(r, party) {
    var got = [], cn = r.s === 'cn', p = Sheet.panel({ cls: 'xmTell', html: '<h3>' + (cn ? party ? '有哪個字寫錯、卡住了？' : '考卷上哪個字寫錯了？' : party ? '哪一種題目卡住了？' : '考卷上錯了哪一種？') + '</h3><p class="xmSub">' + (cn ? '寫對的樣子給隊長看，明天先練它。' : '點一下告訴隊長，下一張考卷先考。') + '</p>' + (cn ? '<div class="xmTw"><span class="xmCp">' + G.capSvg({ mood: 'idle' }) + '</span><div class="box big han"></div></div><p class="msg">一次寫一個字</p>' : '<div class="xmPk2"></div>') + '<div class="xmGot"></div><div class="btns"><button type="button" class="no">考卷還沒發回來</button><button type="button" class="yes">沒有了</button></div>' }), busy = false, pad;
    function show() { $('.xmGot', p.body).innerHTML = got.map(function (g) { return '<span>' + (g.ink ? Pad.svg(g.ink, { width: 6 }) : g.t) + '</span>'; }).join(''); $('.yes', p.body).textContent = got.length ? '說完了！' : '沒有了'; $('.no', p.body).style.display = got.length ? 'none' : ''; }
    function done(told) { if (busy === 2) return; busy = 2; if (told) { r.told = got.map(function (g) { return g.k; }); delete r.ks; got.forEach(function (g) { X.wrong = [{ id: g.id, s: r.s }].concat(X.wrong.filter(function (w) { return w.id !== g.id; })).slice(0, 8); }); } G.save(); p.close(); if (party) sky(got); else { off = false; G.home(); } }
    $('.yes', p.body).onclick = function () { done(true); }; $('.no', p.body).onclick = function () { done(false); };
    if (!cn) { var l = (r.ks || []).filter(function (t) { return t.t; }); $('.xmPk2', p.body).innerHTML = l.length ? l.map(function (t, i) { return '<button type="button" data-i="' + i + '">' + t.t + '</button>'; }).join('') : '<p class="xmHint">考卷拿來和爸媽一起看，也很棒！</p>'; $$('[data-i]', p.body).forEach(function (b) { b.onclick = function () { var t = l[+b.getAttribute('data-i')], n = got.indexOf(t); F.snd('tick'); if (n < 0) got.push(t); else got.splice(n, 1); b.classList.toggle('on', n < 0); show(); }; }); return; }
    var msg = $('.msg', p.body), cp = $('.xmCp', p.body); HW.warm(); pad = Pad.make($('.box', p.body), { want: '', k: 'han', big: true, idle: 1100, label: '寫給隊長的格子', onStroke: function () { F.snd('write'); msg.textContent = '……'; }, onIdle: function () {
      if (busy || pad.count() < 2) return; var c = read(pad.strokes(), r.ks || []); if (!c) { cp.innerHTML = G.capSvg({ mood: 'worry' }); F.snd('huh'); F.shake(pad.el, 5); msg.textContent = '隊長看不懂……寫大一點、慢一點？'; busy = true; pad.later(900, null, function () { busy = false; }); return; }
      if (got.some(function (g) { return g.k === c.c; })) { msg.textContent = '「' + c.c + '」記下來了，還有別的嗎？'; pad.clear(); return; } busy = true; var ink = pad.save(); cp.innerHTML = G.capSvg({ mood: 'happy', cls: 'wave' }); F.snd('aha');
      msg.innerHTML = '是「<b>' + c.c + '</b>」對不對？　<button type="button" class="xmY">對！</button><button type="button" class="xmX">不是</button>';
      $('.xmY', msg).onclick = function () { got.push({ k: c.c, id: c.id, t: c.c, ink: ink }); show(); F.snd('stamp'); var a = F.at($('.xmGot', p.body)); F.burst(a[0], a[1], { n: 8, spread: 60 }); msg.textContent = '記下來了，明天先練它！還有嗎？'; pad.clear(); busy = false; }; $('.xmX', msg).onclick = function () { msg.textContent = '再寫一次給我看'; pad.clear(); busy = false; }; } });
  }
  function sky(got) {
    var f = el('<div class="xmSky"><h2>考完了！</h2><p>辛苦了，這一張是你自己寫完的。</p>' + people(innerWidth < 600 ? 6 : 9, 'xmSk') + '<div class="xmCap">' + G.capSvg({ mood: 'happy', cls: 'cheer' }) + '</div></div>'), t0 = Date.now(), n = 0, over = false; document.body.appendChild(f);
    var words = got.filter(function (g) { return g.ink; }); function out() { if (over || Date.now() - t0 < 700) return; over = true; f.classList.add('bye'); setTimeout(function () { f.remove(); }, 220); G.home(); } f.onclick = out;
    (function boom() {
      if (over) return; if (n++ > 11) { t0 = 0; out(); return; } var x = innerWidth * (0.14 + 0.72 * (hash('a' + n) % 100) / 100), y = innerHeight * (0.12 + 0.34 * (hash('b' + n * 7) % 100) / 100), col = [['#ffd23e', '#fff'], ['#ff7f6a', '#ffd9b0'], ['#6fe0b4', '#fff'], ['#a7b8ff', '#fff'], ['#ff8fc4', '#ffe3f1']][n % 5], w = words[n % 3 === 2 ? (n / 3 | 0) % (words.length || 1) : -1];
      F.snd(n % 3 ? 'pop' : 'big'); if (!F.calm) { F.burst(x, y, { n: 26, colors: col, spread: 190, ms: 900 }); F.burst(x, y, { n: 12, colors: [col[1]], spread: 90, ms: 700 }); } if (w) { var e = el('<i class="xmFw" style="left:' + x + 'px;top:' + y + 'px;color:' + col[0] + '">' + Pad.svg(w.ink, { width: 7, color: col[0] }) + '</i>'); f.appendChild(e); } setTimeout(boom, calm(120, 330));
    })();
  }
  window.Exam = { go: go, show: function () { off = false; see = true; G.home(); } /* desk1.js 的小日曆 */, wall: wall, sync: sync, use: function (e) { X.on = e; box0 = null; off = false; if (e) fix0n(); } /* final.js 用 */, data: X, mode: mode, left: left, zone: zone, setup: setup, deal: dealt, tips: TIPS, way: way };
})();
