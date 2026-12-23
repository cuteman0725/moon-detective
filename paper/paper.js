/* =====================================================================
   把複習卡變成「考卷上的題目」，還有批改和紀錄（畫面怎麼玩寫在 app.js）
   題型（it.type）：
     zi   看注音寫國字      yin  看國字寫注音      gai  改錯字（圈出來，再把對的字寫出來）
     tian 選出正確的字寫進格子   sel  選擇題（把號碼寫在括號裡）   fill 填充題（把答案寫出來）
     num  算出答案（數字；應用題還要寫單位）
   一題：{ id, card, type, boxes:[{ k:'han'|'zy'|'num'|'dig', want, unit }], …題目要用的字 }
   P.first = [{ id 卡片, as 題型 }, …]   出題以前先放這個：這些卡一定排在最前面，而且出同一種題型（昨天寫錯、今天要再考的）。用完要設回 null
   P.skip = function (卡片) → true   這張卡今天不出（剛剛暖身才寫過的）。沒有要跳過的就不用設
   P.freeze(考卷) → 純資料（考卷夾用）、P.thaw(資料) → 變回一模一樣的考卷（不用重新出題，過很多天題目也不會變）
   出題只用 review/bank.js 的卡，進度寫回每日複習的紀錄（SRS），所以考卷和每日複習是同一份進度。
   ===================================================================== */
(function (root) {
  'use strict';
  var P = {}, B = root.REVIEW_BANK, S = root.SRS, HW = root.HW;
  var SUBJ = { cn: '國語', ma: '數學', na: '自然', so: '社會' };
  P.SUBJ = SUBJ;
  function shuffle(a) { return S.shuffle(a); }
  function plain(h) { return String(h || '').replace(/<[^>]+>/g, ''); }
  function han1(s) { return typeof s === 'string' && s.length === 1 && /[\u4e00-\u9fff]/.test(s); }
  P.plain = plain;

  /* 應用題的算式，從解說裡拿：→ { show:'38 × 3 － 38 ＝ 76', ans:76, wants:['38×3-38', …] }。換個順序、分成兩步寫都算對；沒有算式的題目（看圖表）回傳 null */
  P.expr = function (Q) {
    if (!Q.ans || Q.ans.length !== 1 || /class="fq"/.test(Q.ex + Q.q)) return null; var ans = Math.round(Q.ans[0] * 1000) / 1000, main = null, eqs = [], two = false;
    (plain(Q.ex).replace(/[（(][^\d（()）]{1,4}[)）]|°C?/g, '').match(/[\d.＋－×÷()（）＝ ]+/g) || []).forEach(function (m) {
      m = m.replace(/ /g, '').replace(/＋/g, '+').replace(/－/g, '-').replace(/（/g, '(').replace(/）/g, ')').replace(/^\((.*＝.*)\)$/, '$1').split('＝'); if (m.length < 2) return; var v = HW.calc(m[m.length - 2]); if (!isNaN(v) && +m[m.length - 1].replace(/\.$/, '') === v) eqs.push({ e: m[m.length - 2], v: v }); if (v === ans && +m[m.length - 1].replace(/\.$/, '') === v && (!main || m[m.length - 2].length > main.length)) main = m[m.length - 2];
    });
    if (!main) return null; var i = 0;
    /* 分兩條講的（14.46＋6.99＝21.45，21.45－20.81＝0.64）：題目沒有 21.45，把前一條代回去，寫成一行也算對 */
    var qn = plain(Q.q).match(/\d+(?:\.\d+)?/g) || [], whole = main.replace(/\d+(?:\.\d+)?/g, function (t) { if (qn.indexOf(t) >= 0) return t; var z = eqs.filter(function (o) { return o.v === +t && o.e !== main; })[0]; return z ? '(' + z.e + ')' : t; });
    if (whole !== main && HW.calc(whole) === ans && whole.match(/[+\-×÷]/g).length < 4) { main = whole; two = true; }
    function atom() { if (main[i] === '(') { i++; var v = add(); i++; return v; } var m = /^[\d.]+/.exec(main.slice(i))[0]; i += m.length; return m; }
    function mul() { var a = atom(); while (main[i] === '×' || main[i] === '÷') { var o = main[i++]; a = { o: o, a: a, b: atom() }; } return a; }
    function add() { var a = mul(); while (main[i] === '+' || main[i] === '-') { var o = main[i++]; a = { o: o, a: a, b: mul() }; } return a; }
    function low(t) { return /[+\-]/.test(t.replace(/\([^()]*\)/g, '')); }
    function forms(n, top) { // 這一段可以怎麼寫：原來的、交換的、先算出來的
      if (typeof n === 'string') return [n]; var out = [], A = forms(n.a), B = forms(n.b), md = n.o === '×' || n.o === '÷';
      A.forEach(function (a) { B.forEach(function (b) { var x = md && low(a) ? '(' + a + ')' : a, y = md && low(b) || n.o === '-' && low(b) || md && /[×÷]/.test(b) ? '(' + b + ')' : b; out.push(x + n.o + y); if (n.o === '+' || n.o === '×') out.push((md || !low(b) ? y : b) + n.o + (n.o === '+' && low(a) ? a : x)); if (two && n.o === '+' && low(b)) out.push(a + '+(' + b + ')'); }); });
      if (!top) out.push(String(HW.calc(out[0]))); return out.slice(0, 14);
    }
    /* 只列了其中一步的寫法：200－50－104 的 200－50、200－104、50＋104 */
    function bits(n) {
      if (typeof n === 'string') return []; var o = bits(n.a).concat(bits(n.b)), a = n.a, b = n.b; if (typeof a !== 'string') o = o.concat(forms(a, true)); if (typeof b !== 'string') o = o.concat(forms(b, true)); function two(p, x, y) { if (typeof x === 'string' && typeof y === 'string' && !(p === '-' && +x <= +y)) o = o.concat(forms({ o: p, a: x, b: y }, true)); }
      if (n.o === '-' && a.o === '-') { two('-', a.a, b); two('+', a.b, b); } if (n.o === '-' && a.o === '+') { two('-', a.a, b); two('-', a.b, b); } if (n.o === '+' && a.o === '-') two('+', a.a, b); if (n.o === '-' && b.o === '+') { two('-', a, b.a); two('-', a, b.b); } if (n.o === '+' && a.o === '+') { two('+', a.a, b); two('+', a.b, b); } if (n.o === '+' && b.o === '-') two('+', a, b.a); return o;
    }
    var tree = add(); if (two) main = forms(tree, true)[0]; var w = forms(tree, true).filter(function (x, k, l) { return l.indexOf(x) === k; }).slice(0, 14), part = bits(tree).filter(function (x, k, l) { return l.indexOf(x) === k && w.indexOf(x) < 0 && HW.calc(x) !== ans; }).slice(0, 16);
    return { part: part.concat(part.map(function (x) { return x + '=' + Math.round(HW.calc(x) * 1000) / 1000; })), show: main.replace(/([+\-×÷])/g, ' $1 ').replace(/\+/g, '＋').replace(/-/g, '－') + ' ＝ ' + ans, ans: ans, wants: w.concat(w.map(function (x) { return x + '=' + ans; })), nums: (plain(Q.q).match(/\d+(?:\.\d+)?/g) || []).filter(function (n, i, l) { return l.indexOf(n) === i; }).slice(0, 5) };
  };
  /* 一題的配分：應用題的算式、答案、單位分開給分 */
  P.parts = function (it) { var p = it.pts || 0, x = it.expr ? Math.round(p * 0.4) : 0, u = it.unit ? Math.max(1, Math.round(p * 0.2)) : 0; return { expr: x, unit: u, ans: p - x - u }; };

  /* 一張卡 → 一題（不適合寫在考卷上的回傳 null）。want：指定題型 */
  var CLEAR = { '士': '熱心人士', '式': '日式建築', '振': '雙翅振動' }, SKIP = { 'cn:蓆': 1, 'cnx11:蓆:席': 1 }; // 照注音會寫出別的字的語詞換一個說法；兩種寫法都對的（草蓆、草席）不考
  P.item = function (card, want) {
    if (SKIP[card.id]) return null;
    var Q, it = { id: card.id, card: card, u: card.u, label: card.label || '' };
    if (card.type === 'write') {
      if (!HW.has(card.c)) return null;
      var tx = card.tx && card.tx.length <= 8 ? card.tx : (card.w || []).slice().sort(function (a, b) { return b.length - a.length; }).filter(function (w) { return w.length <= 6; })[0] || card.tx || card.c;
      if (tx.indexOf(card.c) < 0) tx = card.c; if (CLEAR[card.c] && !card.ln /* lines.js 換過的句子照用 */) tx = CLEAR[card.c]; it.text = tx; it.c = card.c; it.zy = card.zy; it.words = card.w || [];
      it.type = want === 'yin' ? 'yin' : 'zi'; it.boxes = [];
      if (it.type === 'yin') it.boxes.push({ k: 'zy', want: card.zy }); else tx.split('').forEach(function (c) { if (c === card.c) it.boxes.push({ k: 'han', want: c }); });
      it.ans = it.type === 'yin' ? card.zy : card.c; it.ex = '「' + card.c + '」部首是' + card.bs + '，共 ' + card.tot + ' 畫。'; return it;
    }
    if (card.type === 'spot') {
      Q = B.make(card); var m = /<b>(.+?)<\/b>/.exec(Q.fix || ''), wrong = Q.parts[Q.bad];
      if (Q.block || !m || !han1(m[1]) || !han1(wrong) || !HW.has(m[1])) return null;
      it.type = 'gai'; it.parts = Q.parts; it.bad = Q.bad; it.wrong = wrong; it.ans = m[1]; it.boxes = [{ k: 'han', want: m[1], also: [wrong] }]; it.ex = Q.ex; return it;
    }
    if (card.type === 'pick' && !card.listen) {
      Q = B.make(card); if (!Q || Q.kind !== 'pick' || !Q.opts || Q.opts.length < 2) return null;
      var key = Q.opts[Q.a], ord = Q.opts.indexOf('＞') >= 0 ? Q.opts : shuffle(Q.opts); Q = Object.assign({}, Q, { opts: ord, a: ord.indexOf(key) }); it.q = Q.q; it.opts = Q.opts; it.a = Q.a; it.ex = Q.ex; it.img = Q.img;
      if (want !== 'sel' && Q.opts.every(han1) && HW.has(key) && /＿|class="blank"/.test(Q.q)) { it.type = 'tian'; it.ans = key; it.boxes = [{ k: 'han', want: key, also: Q.opts.filter(function (x) { return x !== key; }) }]; return it; }
      if (want === 'fill') { var w = Q.bd && Q.bd.w; if (!w || w.length > 4 || !w.split('').every(function (c) { return HW.has(c); })) return null; it.type = 'fill'; it.ans = w; it.boxes = w.split('').map(function (c) { return { k: 'han', want: c }; }); return it; }
      if (Q.opts.length > 4) return null; it.type = 'sel'; it.ans = String(Q.a + 1); it.boxes = [{ k: 'dig', want: String(Q.a + 1) }]; return it;
    }
    if (card.type === 'num') {
      Q = B.make(card); if (!Q || !Q.fields || Q.fields.some(function (f) { return f.fr; }) || Q.ans.some(function (a) { return typeof a !== 'number'; })) return null; // 分數的格子先不放
      it.type = 'num'; it.q = Q.q; it.ex = Q.ex; it.dg = Q.dg && function (v) { var w = (it.boxes || []).filter(function (b) { return !b.isUnit; }), big = w.some(function (b, i) { return v[i] > 0 && String(Math.floor(v[i])).length > String(b.want).split('.')[0].length + 1; }); return big ? '這個答案太多位數了，先想一想大概是多少？' : Q.dg(v); }; it.Q = Q; it.calc = /\d\s*[＋－×÷]\s*\d/.test(plain(Q.q)); it.word = Q.fields.length === 1 && !!Q.fields[0].unit && !/\d/.test(Q.fields[0].unit) && plain(Q.q).length > 18 && !!(it.expr = P.expr(Q)); if (!it.word) delete it.expr;
      it.boxes = Q.fields.map(function (f, i) { return { k: 'num', want: String(Math.round(Q.ans[i] * 1000) / 1000), pre: f.pre || '', unit: f.unit || '' }; });
      // 應用題：單位也要自己寫（漏寫單位要扣分）
      if (it.word) { var u = it.boxes[0].unit; if (u.split('').every(function (c) { return HW.has(c); }) && u.length <= 2) { it.boxes[0].unit = ''; it.unit = u; u.split('').forEach(function (c) { it.boxes.push({ k: 'han', want: c, isUnit: true }); }); } }
      it.ans = Q.ansText || Q.ans.join('、'); return it;
    }
    return null;
  };
  /* 舊題（小怪物、到期的）和新題（考卷錯題、還沒考過的）輪流排：一題舊、一題新。全部先考舊題的話，每天都是那幾個字，考試以前也考不到幾課 */
  function weave(a, b) { var o = []; a = a.slice(); b = b.slice(); while (a.length || b.length) { if (a.length) o.push(a.shift()); if (b.length) o.push(b.shift()); } return o; }
  /* 這一科現在該考哪些卡：昨天考卷寫錯的（P.first）→ 舊題和新題輪流 → 還沒到期的（多練一次） */
  P.cards = function (st, subj, ok, d) {
    d = d === undefined ? S.dayNum() : d;
    var l = B.cards.filter(function (c) { return c.s === subj && S.unitOn(st, c.u, c.later) && ok(c) && !(P.skip && P.skip(c)); }), r = function (c) { return st.cards[c.id]; };
    var mon = l.filter(function (c) { return S.isMonster(st, c) && r(c).due <= d; }), due = l.filter(function (c) { return r(c) && !S.isMonster(st, c) && r(c).due <= d; }).sort(function (a, b) { return r(a).due - r(b).due; });
    var must = l.filter(function (c) { return !r(c) && c.must; }), fresh = l.filter(function (c) { return !r(c) && !c.must; }), rest = shuffle(l.filter(function (c) { return r(c) && r(c).due > d; }));
    // 新卡：從最近教的單元先拿（離下次考試比較近），混一點前面的，不要每次都從第一課開始
    var ord = {}, top = 0; (B.units || []).forEach(function (u, i) { ord[u.k] = i; }); fresh.forEach(function (c) { top = Math.max(top, ord[c.u] || 0); });
    fresh = fresh.map(function (c) { return { c: c, w: top - (ord[c.u] || 0) + Math.random() * 3 }; }).sort(function (a, b) { return a.w - b.w; }).map(function (x) { return x.c; });
    var out = weave(mon.concat(due), must.concat(fresh)).concat(rest), f = (P.first || []).map(function (x) { return x.id; }); if (!f.length) return out;
    return out.filter(function (c) { return f.indexOf(c.id) >= 0; }).sort(function (a, b) { return f.indexOf(a.id) - f.indexOf(b.id); }).concat(out.filter(function (c) { return f.indexOf(c.id) < 0; }));
  };
  /* 出一張考卷。plan：[{ type, n, pts, word 要不要應用題, calc 要不要計算題（'v'＝可以寫成一個直式的） }]，配分會湊成 100 */
  P.build = function (st, subj, plan, d, seed) { // seed：同一個種子、同一份進度 → 出一樣的考卷（還原寫到一半的考卷用）
    if (!seed) return build(st, subj, plan, d); var r0 = Math.random, s = seed >>> 0; Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { var p = build(st, subj, plan, d); p.seed = seed; return p; } finally { Math.random = r0; }
  };
  function build(st, subj, plan, d) {
    var as = {}; (P.first || []).forEach(function (x) { as[x.id] = x.as; });
    plan = plan || P.PLAN[subj]; var used = {}, secs = [], asked = '', shown = '';
    // 同一張考卷：要考的字不能印在別的題目裡，也不要考兩次
    function words(it) { return it.type === 'zi' ? it.text.split(it.c).join('') : it.type === 'yin' ? it.text : it.type === 'gai' ? it.parts.filter(function (x, i) { return i !== it.bad; }).join('') : plain((it.q || '') + (it.type === 'tian' ? '' : (it.opts || []).join(''))); }
    function clash(it) { var w = words(it), h = it.boxes.filter(function (b) { return b.k === 'han' && !b.isUnit; }).map(function (b) { return b.want; }), i; if (it.type === 'yin') h = [it.c]; for (i = 0; i < h.length; i++) if (shown.indexOf(h[i]) >= 0 || asked.indexOf(h[i]) >= 0) return true; if (subj === 'cn') for (i = 0; i < asked.length; i++) if (w.indexOf(asked[i]) >= 0) return true; asked += h.join(''); shown += w; return false; }
    plan.forEach(function (p) {
      var t = p.type, src = { zi: 'write', yin: 'write', gai: 'spot', tian: 'pick', sel: 'pick', fill: 'pick', num: 'num' }[t], list = P.cards(st, subj, function (c) { if (used[c.id]) return false; var w = root.Twins && c.type === 'write' && !as[c.id] ? root.Twins.turn(st, c, d) : ''; return w && w !== 'zi' ? t === w : c.type === src || as[c.id] === t && c.type === 'write'; }, d), items = [], seen = {}; // 寫對過幾次的字換一種問法（twins.js）
      for (var i = 0; i < list.length && items.length < p.n; i++) { if (as[list[i].id] && as[list[i].id] !== t) continue; var it = P.item(list[i], t); if (!it || it.type !== t) continue; if (p.word !== undefined && it.type === 'num' && !!it.word !== p.word || p.calc !== undefined && (p.calc === 'v' ? !(root.Vert && root.Vert.parse(it)) : !!it.calc !== p.calc)) continue; if (seen[it.ans] && t !== 'sel') continue; if (clash(it)) continue; seen[it.ans] = 1; used[list[i].id] = 1; it.pts = p.pts; items.push(it); }
      if (items.length) secs.push({ type: t, items: items, pts: p.pts, word: p.word, bank: t === 'fill' ? bankOf(items) : null });
    });
    // 湊成 100 分：差的分數從最後一大題開始，一題 1 分慢慢加（減）
    var all = []; secs.forEach(function (s) { s.items.forEach(function (x) { all.push(x); }); }); var sum = all.reduce(function (a, x) { return a + x.pts; }, 0), k = all.length - 1, step = sum < 100 ? 1 : -1, guard = 0;
    while (sum !== 100 && all.length && guard++ < 999) { if (all[k].pts + step > 0) { all[k].pts += step; sum += step; } k = (k - 1 + all.length) % all.length; }
    return { s: subj, secs: secs, items: all, total: 100 };
  }
  /* 填充題的語詞：這一大題的答案，加兩個會搞混的。每一種字數至少要有兩個語詞，不然數一數格子就知道答案；字數對不上任何一題的，最後才拿來用。mix＝怎麼洗牌（exam.js 有自己的） */
  var bankOf = P.bankOf = function (items, mix) {
    var a = items.map(function (x) { return x.ans; }), o = [], add = [], len = {}, w1; mix = mix || shuffle; a.forEach(function (w) { len[w.length] = 1; });
    items.forEach(function (x) { (x.opts || []).forEach(function (w) { w = plain(w); if (w.length <= 6 && a.indexOf(w) < 0 && o.indexOf(w) < 0) o.push(w); }); }); o = mix(o);
    function left(f) { return o.filter(function (w) { return add.indexOf(w) < 0 && f(w); }); }
    items.forEach(function (x) { var n = x.ans.length, own; if (a.concat(add).filter(function (w) { return w.length === n; }).length > 1) return; own = (x.opts || []).map(plain); own = left(function (w) { return w.length === n && own.indexOf(w) >= 0; })[0] || left(function (w) { return w.length === n; })[0] || near(x, n); if (own) add.push(own); });
    function near(x, n) { var l = []; B.cards.forEach(function (c) { if (c.u !== x.u || c.id === x.id || c.type !== 'pick') return; var q = B.make(c); (q && q.opts || []).forEach(function (w) { w = plain(w); if (w.length === n && /^[\u4e00-\u9fff]+$/.test(w) && a.indexOf(w) < 0 && add.indexOf(w) < 0 && l.indexOf(w) < 0) l.push(w); }); }); return mix(l)[0]; } /* 自己的選項裡沒有一樣長的：同一個單元別題的選項借一個 */
    while (add.length < 2) { w1 = left(function (w) { return len[w.length]; })[0] || left(function () { return true; })[0]; if (!w1) break; add.push(w1); }
    add = a.concat(add); w1 = Math.max.apply(null, add.map(function (w) { return w.length; })); items.forEach(function (x) { x.gh = Math.max(0, Math.min(4, w1) - x.ans.length); }); /* 每一題都印一樣多格，數格子猜不到答案 */ return mix(add);
  };
  /* 整張考卷存成純資料，P.thaw 再變回考卷 */
  var KEEP = ['id', 'type', 'u', 'label', 'text', 'c', 'zy', 'parts', 'bad', 'wrong', 'q', 'opts', 'a', 'word', 'calc', 'unit', 'ans', 'boxes', 'pts', 'ex' /* 解說：回來訂正的時候要給他看 */];
  P.freeze = function (paper) { return { s: paper.s, secs: paper.secs.map(function (s) { return { type: s.type, word: s.word, pts: s.pts, bank: s.bank || undefined, items: s.items.map(function (it) { var o = {}; KEEP.forEach(function (k) { if (it[k] !== undefined) o[k] = it[k]; }); if (it.expr) o.expr = 1; return o; }) }; }) }; };
  P.thaw = function (f) {
    var all = [], secs = f.secs.map(function (s) { return { type: s.type, word: s.word, pts: s.pts, bank: s.bank || null, items: s.items.map(function (x) { var it = Object.assign({}, x); it.card = B.cards.filter(function (c) { return c.id === it.id; })[0] || null; if (it.expr === 1) it.expr = again(it); all.push(it); return it; }) }; });
    return { s: f.s, secs: secs, items: all, total: 100 };
  };
  /* 存的時候算式只記「有」。拿出來的時候，從解說再算一次怎麼寫都算對；以前存的沒有解說，題目一樣就從題庫拿，都沒有的話，算出來是答案就算對 */
  function again(it) {
    var a = +((it.boxes || [])[0] || {}).want, x = it.ex ? P.expr({ ans: [a], ex: it.ex, q: it.q }) : null, Q; if (x) return x;
    try { Q = it.card && B.make(it.card); } catch (e) { Q = null; } if (Q && plain(Q.q) === plain(it.q)) { it.ex = Q.ex; x = P.expr(Q); }
    return x || { show: '', wants: [], part: [], nums: (plain(it.q).match(/\d+(?:\.\d+)?/g) || []).slice(0, 5), ans: a };
  }
  P.PLAN = {
    cn: [{ type: 'zi', n: 6, pts: 7 }, { type: 'yin', n: 2, pts: 7 }, { type: 'gai', n: 3, pts: 8 }, { type: 'tian', n: 2, pts: 10 }] /* 一題不超過 10 分 */,
    ma: [{ type: 'num', n: 5, pts: 10, word: false }, { type: 'num', n: 2, pts: 10, word: true }, { type: 'sel', n: 3, pts: 10 }],
    na: [{ type: 'fill', n: 5, pts: 10 }, { type: 'sel', n: 5, pts: 10 }], so: [{ type: 'fill', n: 5, pts: 10 }, { type: 'sel', n: 5, pts: 10 }]
  };
  P.SEC = {
    zi: ['看注音寫國字', '看旁邊的注音，把國字寫在格子裡。'], yin: ['寫注音', '幫紅色的字寫上注音，不要忘了聲調。'], gai: ['改錯字', '圈出錯字，再把正確的字寫在格子裡。'],
    tian: ['選字填寫', '選出正確的字，寫在格子裡。'], sel: ['選選看', '把正確的號碼寫在括號裡。'], fill: ['填充題', '從框框裡選出正確的語詞，寫在格子裡。格子有多的，空著就好。'], lost: ['少了同一個字', '每一題的語詞都少了同一個字。沒有注音，想想看是誰，寫在格子裡。'], num: ['算算看', '算出答案，寫在格子裡。'], word: ['應用題', '算式、答案、單位都要寫。']
  };
  P.NO = '一二三四五六七八九十'.split('');

  /* 亂塗。zig＝同一筆來回塗（真的數字、注音、國字，一筆最多急轉彎兩三次）；mess＝這一格看不出是什麼字（不是只寫一半），或來回塗。醜的字、寫成別的字都不算 */
  P.zig = function (s) {
    var HW = root.HW, b = HW.bbox([s]), d = Math.max(4, Math.max(b[2] - b[0], b[3] - b[1]) * 0.12), l = [s[0]], n = 0, i, a, c, k; s.forEach(function (p) { a = l[l.length - 1]; if (Math.sqrt((p[0] - a[0]) * (p[0] - a[0]) + (p[1] - a[1]) * (p[1] - a[1])) >= d) l.push(p); });
    for (i = 2; i < l.length; i++) { a = [l[i - 1][0] - l[i - 2][0], l[i - 1][1] - l[i - 2][1]]; c = [l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]]; k = (a[0] * c[0] + a[1] * c[1]) / (Math.sqrt((a[0] * a[0] + a[1] * a[1]) * (c[0] * c[0] + c[1] * c[1])) || 1); if (k < -0.35) n++; } return n >= 5;
  };
  /* 數字格的亂塗（一團線、點點、一排斜線）以前會被認成 88、1111，就漏算了。S＝筆畫、w＝要寫的、as＝讀成什麼；看每一個字用掉多少墨水、轉了幾圈、幾筆。寫錯的數字、很歪的數字都過得了 */
  P.blot = function (S, w, as) {
    var L = 0, T = 0, a = 1e9, b = -1e9, c = 1e9, d = -1e9, Z = [], dot, z, h, n; S = S.filter(function (s) { return s.length; }); if (!S.length) return false;
    S.forEach(function (s) { var A = 1e9, B = -1e9, C = 1e9, D = -1e9, o = s[0], k0 = null; s.forEach(function (p, i) { A = Math.min(A, p[0]); B = Math.max(B, p[0]); C = Math.min(C, p[1]); D = Math.max(D, p[1]); if (i) L += Math.sqrt((p[0] - s[i - 1][0]) * (p[0] - s[i - 1][0]) + (p[1] - s[i - 1][1]) * (p[1] - s[i - 1][1])); var x = p[0] - o[0], y = p[1] - o[1]; if (x * x + y * y < 36) return; var k = Math.atan2(y, x), t; if (k0 !== null) { t = Math.abs(k - k0); T += t > Math.PI ? 2 * Math.PI - t : t; } k0 = k; o = p; }); Z.push(Math.max(B - A, D - C)); a = Math.min(a, A); b = Math.max(b, B); c = Math.min(c, C); d = Math.max(d, D); });
    w = String(w || '').replace(/[^\d]/g, ''); as = String(as || '').replace(/[^\d]/g, ''); h = Math.max(d - c, 12); dot = Z.filter(function (x) { return x < Math.min(9, h * 0.3); }).length; /* 點點有多小，跟字的高度比（八位數的字很小，「5」的那一橫也很短） */ z = Math.min(as.length, w.length + 1); n = Math.max(1, Math.min(S.length, Math.max(w.length, z)));
    return dot > 2 || L / n / Math.max(h, (b - a) / n * 0.8) > 4.7 || T / n > 11.5 || S.length > n * 2 + 2;
  };
  P.mess = function (r, pad) { return !!r && r.v !== 'ok' && r.v !== 'blank' && (r.v === 'unsure' && !!r.poor && !r.part || !!pad && (pad.strokes().some(P.zig) || !!pad.o && (pad.o.k === 'num' || pad.o.k === 'dig') && !pad.o.work && P.blot(pad.strokes(), pad.o.want, r.as))); };

  /* 批改一題：pads 是這一題每個格子的 Pad。回傳 { v, boxes }
     v：'ok' 對、'part' 答案對，可是單位或算式不對（noUnit 沒寫單位、noExpr 沒寫算式）、'wrong' 錯（算式對的話 r.x.ok 是 true，有算式的分數；只列了一步 r.x.v 是 'step'，給一半）、'almost' 少一筆（問孩子）、'unsure' 看不清楚（問孩子）、'blank' 沒寫 */
  P.judge = function (it, pads, work) { // work：應用題的計算區（Pad），用來看算式
    var rs = it.boxes.map(function (b, i) { var p = pads[i], r = p ? p.check(b.want, { also: b.also }) : { v: 'blank' }; if (r.v === 'ok' && (b.k === 'num' || b.k === 'dig') && p.strokes && p.strokes().some(P.zig)) { r.v = 'unsure'; r.poor = true; } /* 一筆來回塗的鋸齒，剛好像那個數字，也不算 */ return r; }), main = rs.filter(function (r, i) { return !it.boxes[i].isUnit; }), unit = rs.filter(function (r, i) { return it.boxes[i].isUnit; });
    function has(l, v) { return l.some(function (r) { return r.v === v; }); }
    // 填充題看的是語詞選得對不對：少一筆、看不太清楚都算對；只有一兩個字寫錯，給一半的分數
    if (it.type === 'fill') {
      rs.forEach(function (r) { if ((r.v === 'almost' || r.v === 'unsure') && !r.poor) r.v = 'ok'; }); var no = rs.filter(function (r) { return r.v !== 'ok'; }).length, bl = rs.filter(function (r) { return r.v === 'blank'; }).length;
      return bl === rs.length ? { v: 'blank', boxes: rs } : !no ? { v: 'ok', boxes: rs } : !bl && no < rs.length / 2 ? { v: 'part', boxes: rs, typo: true } : { v: 'wrong', boxes: rs };
    }
    var v = main.every(function (r) { return r.v === 'blank'; }) ? 'blank' : has(main, 'other') || has(main, 'blank') ? 'wrong' : has(main, 'unsure') ? 'unsure' : has(main, 'almost') ? 'almost' : 'ok';
    var u = true, x = null; if (unit.length) u = !(unit.every(function (r) { return r.v === 'blank'; }) || has(unit, 'other') || has(unit, 'blank') || unit.some(function (r) { return r.poor; }));
    if (it.expr) { x = work ? HW.checkExpr(work.strokes ? work.strokes() : work, it.expr) : { v: 'blank' }; x.ok = x.v === 'ok' || x.v === 'unsure' && !(x.like < -0.15);
      var b0 = main[0]; if (x.v !== 'ok' && x.v !== 'blank' && b0 && b0.v === 'other' && b0.as) { var y = HW.checkExpr(work.strokes ? work.strokes() : work, { wants: it.expr.wants.filter(function (w) { return w.indexOf('=') < 0; }).map(function (w) { return w + '=' + b0.as; }), ans: NaN }); if (y.v === 'ok') x = { v: 'ok', as: y.as.split('=')[0], ok: true }; } // 有括號的算式後面接著寫錯的答案：（43－34）×8＝82，算式還是對的
      if (x.v !== 'ok' && x.v !== 'blank' && it.expr.part && it.expr.part.length) { var half = HW.checkExpr(work.strokes ? work.strokes() : work, { wants: it.expr.part, ans: NaN }); if (half.v === 'ok') x = { v: 'step', as: half.as, ok: false }; }
      /* 算式算出來是對的，答案那一格寫成別的 → 只是抄錯。兩種都比，像對的比較多才算 */
      if (x.v === 'ok' && v === 'wrong' && main.length === 1 && b0.v === 'other' && b0.as) { var cw = it.expr.wants.filter(function (w) { return w.indexOf('=') < 0; }), cs = work.strokes ? work.strokes() : work, z1 = HW.checkExpr(cs, { wants: cw.map(function (w) { return w + '=' + it.expr.ans; }), ans: NaN }), z2 = HW.checkExpr(cs, { wants: cw.map(function (w) { return w + '=' + b0.as; }), ans: NaN }); var cp = z1.v === 'ok' && (z2.v !== 'ok' || z1.g > z2.g + 0.05); } } // 只列了一步：不是列對了
    if (v === 'ok' && (!u || x && !x.ok)) v = 'part';
    return { v: v, boxes: rs, x: x, copy: !!cp, unitOk: u, noUnit: v === 'part' && !u && unit.every(function (r) { return r.v === 'blank'; }), noExpr: v === 'part' && !!x && !x.ok };
  };
  P.pretty = function (t) { return String(t || '').replace(/([+\-×÷=])/g, ' $1 ').replace(/\+/g, '＋').replace(/-/g, '－').replace(/=/g, '＝').trim(); };
  /* 說明哪裡不對（給孩子看的一句話） */
  P.why = function (it, res) {
    var i, r, b; for (i = 0; i < res.boxes.length; i++) if (res.boxes[i].v !== 'ok') { r = res.boxes[i]; b = it.boxes[i]; break; }
    if (res.v === 'blank') return '這一題還沒寫。';
    if (res.typo) return '語詞選對了！可是「' + b.want + '」' + (r.v === 'almost' && r.miss && r.miss.length ? '少了 ' + r.miss.length + ' 筆。' : r.as ? '看起來寫成「' + r.as + '」了。' : '寫得不太對，再看清楚一次。');
    var bl = res.boxes.filter(function (x, n) { return x.v === 'blank' && !it.boxes[n].isUnit; }).length; if (bl) return '還有 ' + bl + ' 格沒有寫完。';
    var X = res.x; if (res.copy) return '你明明算對了！算式算出 <b>' + it.boxes[0].want + '</b>，答案卻寫成 <b>' + r.as + '</b>。<b>抄錯啦！</b>';
    if (X && X.v === 'ok' && res.v === 'wrong') return '算式列對了！可是<b>算的時候算錯了</b>，再用直式算一次。';
    if (X && X.v === 'step' && res.v === 'wrong') return '這一步列得對！可是<b>還沒有算完</b>，再看一次題目問什麼。';
    if (res.v === 'part' && res.noExpr) return '答案算對了，可是' + (X.v === 'blank' ? '<b>沒有寫算式</b>。考卷的應用題，算式也有分數喔。' : X.v === 'none' ? '老師<b>沒有看到算式</b>。要有數字，也要有 ＋ － × ÷。' : X.v === 'step' ? '算式<b>只列了一步</b>，另外一步也要寫出來。' : /\./.test(it.expr.show) && !X.at || !X.as ? '<b>算式不太對</b>，再對對看題目的數字和 ＋ － × ÷。' : '算式看起來寫成「' + P.pretty(X.as) + '」，再對對看題目。') + (res.unitOk ? '' : '單位也要寫：「' + it.unit + '」。');
    if (res.v === 'part') return res.noUnit ? '答案算對了，可是忘了寫單位「' + it.unit + '」。' : '答案算對了，單位再看一次：「' + it.unit + '」。';
    if (!r) return ''; if (r.part) return r.miss.length < 3 ? '很接近了！少了 <b>' + r.miss.length + ' 筆</b>。' : '好像只寫了一塊，還少 <b>' + r.miss.length + ' 筆</b>。'; if (r.sure) return '很接近了！少了<b>一筆</b>。'; if (r.v === 'almost') return r.miss && r.miss.length ? '很接近了！好像少了一筆。' : '很接近了！好像多了一筆。';
    if (r.v === 'other' && r.as) return b.k === 'han' ? '看起來寫成「' + r.as + '」了，應該是「' + b.want + '」。' : b.k === 'zy' ? '看起來寫成「' + r.as + '」，正確的是「' + b.want + '」。' : b.k === 'dig' ? '你寫的是 ' + r.as + '，答案是 ' + b.want + '。' : '你寫的是 ' + r.as + '，再算一次看看。';
    if (r.v === 'unsure') return '老師看不太清楚這個' + (b.k === 'zy' ? '注音' : b.k === 'han' ? '字' : '數字') + '。'; return '再看一次正確的寫法。';
  };
  /* 記到每日複習的進度：res＝'ok'｜'hard'（少一筆、漏單位）｜'fail'。self：老師看不清楚、孩子自己說寫對 → 當作「再確認一次」，明天再考 */
  P.record = function (st, it, res, self, d) {
    d = d === undefined ? S.dayNum() : d; var r = st.cards[it.id], pb = r ? r.b : 0, notDue = r && r.due > d;
    if (notDue && res === 'ok') return null; // 還沒到期，只是多練一次
    var x = S.grade(st, it.card, res, d, notDue || !!(st.days[d] && st.days[d].fin)); if (res === 'ok' && self) S.guess(st, it.card, pb, d); return x;
  };

  /* ---------- 標準字形（教育部筆順）：先載入，才能說少了哪一筆、才能播筆順 ---------- */
  var got = {}; P.BASE = HW.base; // 筆順檔放在 handwriting/strokes/
  P.LIKE = '上丟交人以仰伍住值偶入典初制即反右合告和嘗圓在墨士姿婆嫁存季家尺嶼左幅平度式引張彷彿得念情戴戶拂拆指挑振挺敢散族既明晴曲朗未末枝栗桶棄民氣水汽波淺清渡渴滑漫濃煮獲瓣痛的目直眾睛矯祈福穫算管簇精紅素索繼續缸羞者與舉航船芒茫蓮行覺訪護豐象貪貼載轎辦辨辮辯農迎返通週遇過郎閉開隻雷電震靠面頑領餐驕骨麵黏點'; // 形近字裡，strokes/ 有檔案的那些
  P.loadStd = function (chars, one) {
    if (!one && HW.twin) setTimeout(function () { var l = []; chars.forEach(function (c) { (HW.twin(c) || '').split('').forEach(function (x) { if (P.LIKE.indexOf(x) >= 0 && !got[x]) l.push(x); }); }); if (l.length) P.loadStd(l, true); }, 400); // 很像的字也載進來（不用等）：清楚寫成「睛」，才說得出是「睛」，不會只說「多了一筆」
    return Promise.all(chars.filter(function (c, i) { return han1(c) && chars.indexOf(c) === i; }).map(function (c) {
      if (got[c]) return got[c];
      return (got[c] = fetch(P.BASE + 'strokes/' + encodeURIComponent(c) + '.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { HW.addStd(c, j.medians); P.STD[c] = j; } return j; }).catch(function () { return null; }));
    }));
  };
  P.STD = {};
  P.charsOf = function (paper) { var o = []; paper.items.forEach(function (it) { it.boxes.forEach(function (b) { if (b.k === 'han') o.push(b.want); }); }); return o; };
  /* 播筆順：el 裡放一個 SVG，一筆一筆寫出來。opt：{ size, color, hi:[第幾筆要變紅], speed, done } */
  P.strokeOrder = function (el, ch, opt) {
    opt = opt || {}; var j = P.STD[ch], id = 'so' + (++P._n), sz = opt.size || 180; if (!j) { el.innerHTML = '<span class="bigKai" style="font-size:' + Math.round(sz * 0.8) + 'px;line-height:' + sz + 'px;width:' + sz + 'px;display:inline-block;text-align:center">' + ch + '</span>'; return 0; }
    var t = 0, sp = opt.speed || 1, h = '<svg viewBox="0 0 1024 1024" width="' + sz + '" height="' + sz + '" class="order"><g transform="scale(1,-1) translate(0,-900)">' + j.strokes.map(function (s) { return '<path d="' + s + '" fill="#e9e4da"/>'; }).join('');
    j.strokes.forEach(function (s, i) {
      var m = j.medians[i], L = 0, k; for (k = 1; k < m.length; k++) L += Math.sqrt(Math.pow(m[k][0] - m[k - 1][0], 2) + Math.pow(m[k][1] - m[k - 1][1], 2)); L += 160;
      var du = (0.18 + L / 2600) / sp, c = (opt.hi || []).indexOf(i) >= 0 ? '#e5484d' : (opt.color || '#23262f');
      h += '<clipPath id="' + id + '_' + i + '"><path d="' + s + '"/></clipPath><path class="oS" clip-path="url(#' + id + '_' + i + ')" d="M' + m.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + '" fill="none" stroke="' + c + '" stroke-width="190" stroke-linecap="round" stroke-dasharray="' + L.toFixed(0) + '" stroke-dashoffset="' + L.toFixed(0) + '" style="animation:oDraw ' + du.toFixed(2) + 's ' + t.toFixed(2) + 's linear forwards"/>'; t += du + 0.12 / sp;
    });
    el.innerHTML = h + '</g></svg>'; if (opt.done) setTimeout(opt.done, t * 1000); return t;
  };
  P._n = 0;
  /* 哪幾筆不一樣：寫成別的字的時候也找得出來。r 是 pad.check 的結果；差太多（整個字都不像）就不標 */
  P.diff = function (pad, want, r) {
    var std = HW.std[want]; if (!std || !r || r.miss && r.miss.length || r.extra && r.extra.length || !pad || pad.empty()) return r;
    var m = HW.match(HW.normalize(pad.strokes()), HW.normalize(std)); if (m.miss.length + m.extra.length && m.miss.length <= std.length * 0.6) { r.miss = m.miss; r.extra = m.extra; } return r;
  };

  /* ---------- 題目的樣子（考卷上印的字）。格子是 <span class="box" data-b="0">，Pad 之後再放進去 ---------- */
  P.zyHTML = function (zy) { var t = (zy.match(/[ˊˇˋ]/) || [''])[0], l = zy.indexOf('˙') >= 0, b = zy.replace(/[ˊˇˋ˙]/g, ''); return '<span class="zy">' + '<span class="zb">' + (l ? '<i class="zl">˙</i>' : '') + b.split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</span>' + (t ? '<em>' + t + '</em>' : '') + '</span>'; };
  P.html = function (it, no) {
    var h = '', k = 0; function box(i) { var b = it.boxes[i]; return '<span class="box ' + b.k + '" data-b="' + i + '"></span>'; }
    if (it.type === 'zi') { it.text.split('').forEach(function (c) { h += c === it.c ? '<span class="cell">' + box(k++) + P.zyHTML(it.zy) + '</span>' : '<span class="ch">' + c + '</span>'; }); return '<span class="no">' + no + '</span><span class="col">' + h + '</span>'; }
    if (it.type === 'yin') { var done = false; it.text.split('').forEach(function (c) { if (c === it.c && !done) { done = true; h += '<span class="cell"><span class="ch hot">' + c + '</span>' + box(0) + '</span>'; } else h += '<span class="ch">' + c + '</span>'; }); return '<span class="no">' + no + '</span><span class="col">' + h + '</span>'; }
    if (it.type === 'gai') return '<span class="no">' + no + '</span><span class="row">' + it.parts.map(function (c, i) { return '<button type="button" class="ch gc" data-g="' + i + '">' + c + '</button>'; }).join('') + '</span><span class="row fixRow"><span class="lab">正確的字</span>' + box(0) + '</span>';
    if (it.type === 'tian') return '<span class="no">' + no + '</span><span class="txt">' + it.q.replace(/<span class="blank">＿+<\/span>|＿+/, box(0)) + '<span class="bank">（' + it.opts.join('・') + '）</span></span>';
    if (it.type === 'lost') return '<span class="no">' + no + '</span><span class="txt">' + it.q + '</span><span class="row ansRow"><span class="lab">答：</span>' + box(0) + '</span>';
    if (it.type === 'fill') return '<span class="no">' + no + '</span><span class="txt">' + it.q + '</span><span class="row ansRow"><span class="lab">答：</span>' + it.boxes.map(function (b, i) { return box(i); }).join('') + new Array((it.gh || 0) + 1).join('<span class="box han mxG"></span>') + '</span>';
    if (it.type === 'sel') return '<span class="par">（' + box(0) + '）</span><span class="no">' + no + '</span><span class="txt">' + it.q + '<span class="opts">' + it.opts.map(function (o, i) { return '<span class="op"><b>' + '①②③④'[i] + '</b>' + o + '</span>'; }).join('') + '</span></span>';
    return '<span class="no">' + no + '</span><span class="txt">' + it.q + '</span>' + (it.word || it.calc ? '<span class="work' + (it.word ? '' : ' grid') + '" data-work="1"><em>' + (it.word ? '算式' : '直式寫在這裡') + '</em></span>' : '') + '<span class="row ansRow"><span class="lab">答：</span>' + it.boxes.map(function (b, i) { return b.isUnit ? box(i) : (b.pre ? '<span class="lab">' + b.pre + '</span>' : '') + box(i) + (b.unit ? '<span class="lab">' + b.unit + '</span>' : ''); }).join('') + (it.unit ? '<span class="lab tiny">（單位）</span>' : '') + '</span>';
  };
  root.Paper = P;
})(window);
