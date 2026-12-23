/* =====================================================================
   兩個擂台共用的東西：數學擂台（punch.js）和國語擂台（slash.js）都來這裡拿
     出題    Ring.deck(o, rnd) → 10 題（數學）。以前沒打中的先出場 →（沒有的話）前 2 拳暖身 → 考卷上錯的那種算法拆成一拳做得完的
             （28×67 錯了 → 28×7、28×6、46×8；除法 → 200÷28 的商、28×7；小數 → 1.2＋0.35、3－0.4；單位 → 3.5 公斤＝幾公克）→ 其餘照程度 → 最後一拳大絕招。
             九九只出他真的錯過的。連對 5 拳，還沒出的那幾題換成 Ring.up()：198＋46、小數、兩步驟（估算題先關著，見 NEAR）
     看懂    Ring.how(題目) → 一行一行怎麼想（最後一行就是答案）。「先放著」和第二次還錯的時候看
     招式    一場一種，照第幾場輪流（Ring.move）。題目都要用寫的：
             數學 snow 丟雪球（寫對才擋得掉）、hide 藏數字（□ 是多少）、trio 變三隻（算出答案，打舉對牌子的那隻）、chain 接龍（用剛剛的答案再算）、boast 嘴硬（他算錯了，寫對的給他看）
             國語 snow 丟雪球、eat 吃掉一個注音、flip 倒立舉牌、copy 抄錯字
     紀錄    最長連打：數學算拳，國語算筆畫。這一場沒斷，下一場接著算；斷了從 0 開始，最高紀錄不會少
             快破的時候頭目會冒汗（Ring.near），破了演一段（Ring.gag：褲子掉了、假牙飛走、漏氣，三種輪流）
     幾場    一天每種最多三場（Ring.count），第三場打完頭目睡著；從首頁就進不去了。考卷收尾的那一場照常開（也算一場）
   存在 Game.store.punch（數學）、Game.store.slash（國語）底下多幾個欄位：
     run 現在連打幾下、top 最長連打、gag 破過幾次紀錄、cnt { d 哪天, n 打了幾場 }
     punch.err [{ d, k: mul／div／add／sub／dot／unit, a, b, op, u }] 最近考卷上算錯的（留 12 筆）
     slash.bad { 字: 哪天在考卷上寫錯 }、slash.no { 字: 哪天在擂台沒打中 }（各留 14 個）
   樣式在 ring.css（class 都是 rg 開頭）。放在 punch.js 前面。
   ===================================================================== */
(function (root) {
  'use strict';
  var R = root.Ring = {}, G = root.Game, F = root.FX, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', MAX = 3;

  /* ---------- 紀錄、一天幾場 ---------- */
  function data(s) { var k = s === 'ma' ? 'punch' : 'slash', D = G.store[k] = G.store[k] || (k === 'slash' ? { n: 0, d: 0, t: [] } : {}); D.n = D.n || 0; D.run = D.run || 0; D.top = D.top || 0; D.no = D.no || {}; return D; }
  R.data = data;
  R.count = function (s) { var c = data(s).cnt; return c && c.d === G.today ? c.n : 0; };
  R.add = function (s) { data(s).cnt = { d: G.today, n: R.count(s) + 1 }; };
  R.zz = function (s) { return R.count(s) >= MAX; }; // 今天打滿了：頭目在睡覺

  /* ---------- 招式：照第幾場輪流，所以預告的一定是真的 ---------- */
  var MV = R.MV = {
    ma: [{ k: 'snow', n: '丟雪球', tip: '寫對，才擋得掉雪球！' }, { k: 'hide', n: '藏數字', tip: '他藏了一個數字，□ 是多少？' }, { k: 'trio', n: '變三隻', tip: '算出答案，就打舉那個數字的！' }, { k: 'chain', n: '接龍', tip: '用剛剛的答案，再算一次！' }, { k: 'boast', n: '嘴硬', tip: '他算錯了，寫對的給他看！' }],
    cn: [{ k: 'snow', n: '丟雪球', tip: '寫對，才擋得掉雪球！' }, { k: 'eat', n: '吃注音', tip: '他吃掉一個注音！' }, { k: 'flip', n: '倒立', tip: '他倒立舉牌子！' }, { k: 'copy', n: '抄錯字', tip: '他抄錯字了，寫對的給他看！' }]
  };
  R.move = function (s, n) { var l = MV[s], d = data(s).n; n = n == null ? d : n; if (R.mv != null) return l[R.mv % l.length]; return l[(n + Math.floor(n / 5)) % l.length]; }; // Ring.mv：試玩用。加 n/5 是為了不要每次都和同一個場地配
  var ICON = { snow: '<circle cx="50" cy="50" r="38" fill="#fff" stroke="' + INK + '" stroke-width="8"/><path d="M24 62C34 82 66 86 78 62" fill="none" stroke="#a9cfe6" stroke-width="8" stroke-linecap="round"/>', hide: '<rect x="18" y="18" width="64" height="64" rx="12" fill="#ffe58a" stroke="#d9480f" stroke-width="10"/>', trio: '<g fill="#ea5c78" stroke="' + INK + '" stroke-width="7"><circle cx="24" cy="62" r="20"/><circle cx="76" cy="62" r="20"/><circle cx="50" cy="44" r="24"/></g>', chain: '<g fill="none" stroke="' + INK + '" stroke-width="13"><rect x="10" y="34" width="46" height="32" rx="16"/><rect x="44" y="34" width="46" height="32" rx="16"/></g>', boast: '<path d="M10 14H90V68H52L34 88V68H10Z" fill="#fff" stroke="' + INK + '" stroke-width="8" stroke-linejoin="round"/><path d="M34 28L64 56M64 28L34 56" stroke="#e0312c" stroke-width="9" stroke-linecap="round"/>', flip: '<path d="M50 8V74M26 52L50 82L74 52" fill="none" stroke="' + INK + '" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>' };
  ICON.eat = ICON.hide; ICON.copy = ICON.boast;
  R.icon = function (k) { return '<svg class="rgIc" viewBox="0 0 100 100" aria-hidden="true">' + ICON[k] + '</svg>'; };
  R.next = function (s) { var m = R.move(s); return '<span class="rgNx">' + R.icon(m.k) + '下一場他要用：<b>' + m.n + '</b></span>'; };
  R.line = function (s) { var D = data(s), m = R.move(s); return R.zz(s) ? '他睡著了，明天再來' : D.top ? '紀錄：連打 ' + D.top + ' 下' : '這場的招式：' + m.n; }; // 櫃子上那一行

  /* ---------- 記下考卷上錯了什麼 ---------- */
  var seen = null;
  function note(cur, sh) {
    if (!cur || !sh || seen === cur || G.lazy && G.lazy()) return; seen = cur; var D, V = root.Vert;
    if (cur.s === 'ma') {
      D = data('ma'); D.err = (D.err || []).filter(function (e) { return G.today - e.d < 4; });
      sh.q.forEach(function (q) {
        if (!q.res || q.res.v === 'ok' || q.res.v === 'blank') return; var v = V && V.parse(q.it), t = q.trap && q.trap.k, l;
        if (v) { D.err.push({ d: G.today, k: v.op === '×' ? 'mul' : v.op === '÷' ? 'div' : /\./.test(v.a + v.b) ? 'dot' : v.op === '＋' ? 'add' : 'sub', a: v.a, b: v.b, op: v.op }); return; }
        if (t === 'unit' || t === 'dot') { D.err.push({ d: G.today, k: t, u: q.it.unit || '' }); return; }
        l = root.Trap && Trap.nodes ? Trap.nodes(q.it).filter(function (n) { return n.op === '×' && n.a > 9 && n.b > 1 || n.op === '÷' && n.b > 9; }).slice(-1)[0] : null; if (l) D.err.push({ d: G.today, k: l.op === '×' ? 'mul' : 'div', a: String(l.a), b: String(l.b), op: l.op }); // 應用題：看是乘還是除
      }); D.err = D.err.slice(-12);
    }
    if (cur.s === 'cn') { D = data('cn'); D.bad = D.bad || {}; sh.q.forEach(function (q) { if (q.res && q.res.v !== 'ok') { var c = R.han(q); if (c) D.bad[c.c] = G.today; } }); trim(D.bad); }
    G.save();
  }
  function trim(o) { var l = Object.keys(o).sort(function (a, b) { return o[a] - o[b]; }); while (l.length > 14) delete o[l.shift()]; }
  R.trim = trim;
  /* 說了「明天他先出場」就一定要做到：同一天補打中的先記成「今天＋0.5」，今天不再插隊，明天還是先出；隔天打中才真的拿掉 */
  R.beat = function (D, k) { if (Math.floor(D.no[k]) < G.today) delete D.no[k]; else D.no[k] = G.today + 0.5; };
  R.wait = function (D) { return Object.keys(D.no).filter(function (k) { return D.no[k] !== G.today + 0.5; }); };
  /* 國語的一題 → 錯的是哪個字（寫字、改錯字、選字、聽寫、拼字都算；題目不是一個字的回 null） */
  R.han = function (q) {
    var c = q.it.card || {}, b = q.it.boxes || [], i = q.badBox > 0 ? q.badBox : q.bad || 0, x = b[i] && b[i].k === 'han' ? b[i].want : '', z = x && x.length === 1 ? x : c.c || ''; if (!z && b.length === 1 && b[0].k === 'han' && b[0].want.length === 1) z = b[0].want; return z && z.length === 1 ? { c: z, zy: c.c === z ? c.zy : '' } : null;
  };
  G.on('score', function () { note(G.cur, G.sh); }); G.on('ready', function () { note(G.cur, G.sh); });

  /* ---------- 數學：一行字 → 一題（punch.js 原本那幾種以外的） ----------
     '200÷28商'　'398×3近百'　'3□＋28＝64'（藏一個數字） */
  var QR = /^(\d+)÷(\d+)商$/, HR = /^(\d+)([＋－×])(\d+)近百$/, XR = /^(\d*)□(\d*)([＋－×])(\d+)＝(\d+)$/;
  function val(a, o, b) { return o === '＋' ? a + b : o === '－' ? a - b : a * b; }
  function hid(m) { var i, r = []; for (i = 0; i < 10; i++) if (!(i === 0 && !m[1]) && val(+(m[1] + i + m[2]), m[3], +m[4]) === +m[5]) r.push(i); return r; }
  R.ask = function (t) {
    var m, q = { q: t, key: '', k: 'num' };
    if ((m = QR.exec(t))) { q.want = String(Math.floor(m[1] / m[2])); q.show = m[1] + '÷' + m[2] + '，商＝'; q.fill = function (x) { return q.show + x; }; }
    else if ((m = HR.exec(t))) { q.want = String(Math.round(val(+m[1], m[2], +m[3]) / 100) * 100); q.show = '<span class="rgAp">' + m[1] + m[2] + m[3] + '<small>最接近幾百？</small></span>'; q.fill = function (x) { return '<span class="rgAp">' + m[1] + m[2] + m[3] + '<small>最接近 ' + x + '</small></span>'; }; q.one = m[1] + m[2] + m[3] + ' 最接近 '; }
    else if ((m = XR.exec(t))) { q.want = String(hid(m)[0]); q.show = m[1] + '<u class="pkSq"></u>' + t.slice(t.indexOf('□') + 1); q.fill = function (x) { return m[1] + x + t.slice(t.indexOf('□') + 1); }; }
    else return null;
    q.full = q.fill('<em>' + q.want + '</em>'); return q;
  };
  R.hint = function (t, as) {
    var m, n; if ((m = QR.exec(t))) { n = Math.floor(m[1] / m[2]); return +as > n ? m[2] + '×' + as + '＝' + m[2] * as + '，<br>比 ' + m[1] + ' 大，太多了' : as !== '' && +as < n && +as > 0 ? m[1] + '－' + m[2] * as + '＝' + (m[1] - m[2] * as) + '，<br>還可以再分' : m[2] + ' 看成 ' + Math.round(m[2] / 10) * 10 + '，<br>' + Math.round(m[2] / 10) * 10 + '×？ 快到 ' + m[1]; }
    if ((m = HR.exec(t))) return m[1] + ' 看成 ' + near(+m[1]) + (m[2] === '×' ? '' : '，<br>' + m[3] + ' 看成 ' + near(+m[3])) + '，<br>再算一次';
    if ((m = XR.exec(t))) return '倒過來想：<br>' + back(m); return null;
  };
  function near(x) { return Math.round(x / 100) * 100; }
  function back(m) { return m[3] === '×' ? m[5] + '÷' + m[4] + '＝？' : m[3] === '＋' ? m[5] + '－' + m[4] + '＝？' : m[5] + '＋' + m[4] + '＝？'; }

  /* ---------- 怎麼想：一行一步，最後一行是答案 ---------- */
  function dl(x) { return (String(x).split('.')[1] || '').length; }
  function fx(x) { return Math.round(x * 1e6) / 1e6; }
  function step(a, o, b, e) { // 一個算式拆成兩、三行
    var A = +a, B = +b, n = fx(o === '÷' ? A / B : val(A, o, B)), k, x, y, z, l = [];
    if (o === '÷') { x = String(a); k = 0; while (/0$/.test(x) && (x / 10) % B === 0) { x = x.slice(0, -1); k++; } if (k) l.push(x + '÷' + b + '＝' + x / B, '後面補 ' + k + ' 個 0'); else l.push(b + '×' + n + '＝' + a); return l.concat(a + '÷' + b + '＝' + e(n)); }
    if (dl(a) + dl(b)) { k = Math.max(dl(a), dl(b)); if (dl(a) !== dl(b)) l.push((dl(a) < k ? a : b) + '＝' + (+(dl(a) < k ? a : b)).toFixed(k)); y = Math.pow(10, k); l.push(fx(A * y) + ' 個 ' + 1 / y + (o === '＋' ? '，加 ' : '，減 ') + fx(B * y) + ' 個'); return l.concat(a + o + b + '＝' + e(n)); }
    if (o === '×') {
      if (A < 10 && B < 10) { if (B > 1) l.push(A + '×' + (B - 1) + '＝' + A * (B - 1), A * (B - 1) + '＋' + A + '＝' + n); return l.concat(a + '×' + b + '＝' + e(n)); } if (A < 10) { z = a; a = b; b = z; A = +a; B = +b; }
      x = String(a).replace(/0+$/, ''); y = String(b).replace(/0+$/, ''); k = String(a).length - x.length + String(b).length - y.length; if (k) return [x + '×' + y + '＝' + x * y, '後面補 ' + k + ' 個 0', a + '×' + b + '＝' + e(n)];
      if (B < 10) { z = A % Math.pow(10, String(a).length - 1); return [(A - z) + '×' + b + '＝' + (A - z) * B, z + '×' + b + '＝' + z * B, '加起來＝' + e(n)]; } return [a + '×' + b + '＝' + e(n)];
    }
    z = Math.pow(10, String(b).length - 1); y = B % z; if (B < 10 || !y) return [a + o + b + '＝' + e(n)]; return [a + o + (B - y) + '＝' + val(A, o, B - y), val(A, o, B - y) + o + y + '＝' + e(n)];
  }
  R.how = function (t) {
    function e(x) { return '<em>' + x + '</em>'; } var m, w = root.Punch.UNIT, n, k, a, l, x;
    if ((m = QR.exec(t))) { n = Math.floor(m[1] / m[2]); l = [m[2] + '×' + n + '＝' + m[2] * n + '，可以']; if (n < 9) l.push(m[2] + '×' + (n + 1) + '＝' + m[2] * (n + 1) + '，太多了'); return l.concat('商是 ' + e(n)); }
    if ((m = HR.exec(t))) { x = val(+m[1], m[2], +m[3]); return [m[1] + ' 看成 ' + near(+m[1]) + (m[2] === '×' ? '' : '，' + m[3] + ' 看成 ' + near(+m[3])), near(+m[1]) + m[2] + (m[2] === '×' ? m[3] : near(+m[3])) + '＝' + e(near(x))]; }
    if ((m = XR.exec(t))) { x = m[1] + hid(m)[0] + m[2]; return [back(m).replace('？', x), '所以 □ 是 ' + e(hid(m)[0])]; }
    if ((m = /^(\d+(?:\.\d+)?)(公尺|公斤|公升|小時|公里)$/.exec(t))) { k = w[m[2]]; return ['1 ' + m[2] + '＝' + k[1] + ' ' + k[0]].concat(dl(m[1]) ? [m[1] % 1 ? '0' + String(m[1]).slice(String(m[1]).indexOf('.')) + ' ' + m[2] + '＝' + fx((m[1] % 1) * k[1]) + ' ' + k[0] : ''] : [], m[1] + ' ' + m[2] + '＝' + e(fx(m[1] * k[1])) + ' ' + k[0]); }
    if ((m = /^□×(\d+)＝(\d+)$/.exec(t))) return [m[2] / m[1] + '×' + m[1] + '＝' + m[2], '所以 □ 是 ' + e(m[2] / m[1])];
    a = t.split(/([＋－×÷])/); if (a.length > 3) { k = /[×÷]/.test(a[1]) || !/[×÷]/.test(a[3]); x = k ? a.slice(0, 3) : a.slice(2, 5); n = fx(x[1] === '÷' ? x[0] / x[2] : val(+x[0], x[1], +x[2])); l = k ? [n, a[3], a[4]] : [a[0], a[1], n]; return ['先算 ' + x.join('') + '＝' + n, l.join('') + '＝' + e(fx(l[1] === '÷' ? l[0] / l[2] : val(+l[0], l[1], +l[2])))]; }
    return step(a[0], a[1], a[2], e);
  };
  R.howHtml = function (t) { return '<ol class="rgHow">' + R.how(t).filter(Boolean).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; };

  /* ---------- 數學出題 ---------- */
  function maker(o, rnd) {
    function n(a, b) { return a + Math.floor(rnd() * (b - a + 1)); } function of(l) { return l[n(0, l.length - 1)]; }
    var mul = [], div = [], add = [], sub = [], unit = [], facts = (o.facts || []).slice(), fi = 0, pair = null, W = {};
    (o.errs || []).slice().reverse().forEach(function (e) {
      var i, x, r, a = String(e.a || ''), b = String(e.b || ''), k;
      if (e.k === 'mul') { k = a.length > 3 ? [a.slice(-2), a.slice(0, 2)] : [a.slice(-2)]; b.split('').reverse().forEach(function (d) { k.forEach(function (z) { if (+d > 1 && +z > 10 && z % 10) mul.push(+z + '×' + d); }); }); } // 28×67 → 28×7、28×6
      if (e.k === 'div') { for (i = 0, r = 0; i < a.length; i++) { r = r * 10 + +a[i]; x = Math.floor(r / +b); if (x > 1 && x < 10) { if (+b > 9) div.push(r + '÷' + b + '商', b + '×' + x); else if (r % 10 || r > 99) div.push(r + '÷' + b + '商'); } r -= x * +b; } } // 一位一位往下除，每一步都是一拳
      if ((e.k === 'add' || e.k === 'sub') && !/\./.test(a + b)) for (i = 2; i <= Math.min(a.length, b.length); i++) { x = +a.slice(-i).slice(0, 2); r = +b.slice(-i).slice(0, 2); if (r > 10 && x > 10 && (e.k === 'add' ? x % 10 + r % 10 > 9 : x > r && x % 10 < r % 10)) (e.k === 'add' ? add : sub).push(x + (e.k === 'add' ? '＋' : '－') + r); }
      if (e.k === 'unit' && root.Punch.UNIT[e.u]) unit.push(e.u);
    });
    W.mul = function () { var a, b; if (mul.length) return mul.shift(); a = n(23, 89); b = n(3, 9); return a % 10 && a % 10 * b > 9 && a * b < 700 && a + '×' + b; };
    W.div = function () { var b, q, r; if (div.length) return div.shift(); b = n(18, 72); q = n(3, 8); r = n(0, b - 1); return b % 10 && b * q + r > 99 && b * q + r + '÷' + b + '商'; };
    W.add = function () { var a, b; if (add.length) return add.shift(); a = n(26, 78); b = n(15, 58); return a % 10 + b % 10 > 9 && a + b < 130 && a + '＋' + b; };
    W.sub = function () { var a, b; if (sub.length) return sub.shift(); a = n(41, 95); b = n(13, 68); return a % 10 < b % 10 && a - b > 5 && a + '－' + b; };
    W.dot = function () { var a, b; if (rnd() < 0.5) { a = n(2, 9); b = n(3, 28); return b % 10 && b < a * 10 && a + '－' + b / 10; } a = n(11, 48); b = o.d2 && rnd() < 0.6 ? n(12, 58) / 100 : n(6, 28) / 10; return a % 10 && dl(b) && a / 10 + '＋' + b; };
    W.unit = function () { var u = unit.shift() || of(o.u || ['公尺', '公斤', '公升']); return u === '小時' || !o.dec ? n(2, 8) + u : n(1, 6) + '.' + of([5, 5, 2, 8]) + u; };
    W.half = function () { var a = n(3, 6), b = n(2, 6), c = n(3, 9); if (!o.ord) { a = n(13, 34); return a % 10 > 1 && a + '×' + n(2, 3); } return rnd() < 0.5 ? a + '×' + b + '＋' + c * 10 : (Math.floor(a * b / 10) * 10 + 50) + '－' + a + '×' + b; };
    W.copy = function () { var p = pair, x; if (p) { pair = null; return p; } x = [n(12, 28), n(3, 6)]; pair = x[0] + '×' + x[1]; return x[0] + '＋' + x[1]; };
    /* 九九：錯過的那一句 → 倒過來的除法 → 放進大一點的數 */
    W.times = function () { var k, p, z = fi++; if (!facts.length) { p = [n(6, 9), n(6, 9)]; return p[0] + '0×' + p[1]; } k = facts[z % facts.length]; p = k.split('×').map(Number); z = Math.floor(z / facts.length) % 4; return z === 0 ? p[0] + '×' + p[1] : z === 1 ? p[0] * p[1] + '÷' + p[0] : z === 2 ? p[0] + '0×' + p[1] : p[0] * p[1] + '0÷' + p[1]; };
    W.carry = function () { return add.length && !mul.length || !mul.length && rnd() < 0.4 ? W.add() : W.mul(); }; W.borrow = W.sub;
    W.ten = function () { return n(3, 9) + '0×' + n(3, 7); }; W.easy = function () { var a = n(12, 43), b = n(2, 4); return a % 10 > 1 && a % 10 * b < 10 && a + '×' + b; }; W.plain = function () { var a = n(23, 56), b = n(12, 43); return a % 10 && b % 10 && a % 10 + b % 10 < 10 && (rnd() < 0.5 ? a + '＋' + b : a + b + '－' + b); };
    W.hund = function () { var b = n(3, 6), c = n(4, 9); return b * c + '0÷' + b; }; W.x25 = function () { return of(['25×4', '25×6', '15×4', '15×6', '35×4', '45×2', '12×5', '14×5', '16×5', '24×5', '18×5', '25×8']); }; W.take = function () { return n(4, 9) + '00－' + n(3, 28) + '0'; }; W.more = function () { return of([99, 98, 97, 198, 199]) + '＋' + n(25, 78); };
    W.big = function () { return of(['25×12', '15×8', '45×4', '35×6', '50×60', '80×70', '125×8']); }; W.k = function () { return '1000－' + (2 * n(1, 8) + 1) * 5 + '0'; }; W.two = function () { return n(6, 9) + '0×' + n(3, 6) + '＋' + n(6, 15); };
    W.near = function () { var a = n(2, 6) * 100 + of([-3, -2, -1, 1, 2, 3]), b = n(1, 3) * 100 + of([-3, -2, -1, 1, 2, 3]), z = n(0, 2); return z === 0 ? a + '＋' + b + '近百' : z === 1 ? a > b + 80 && a + '－' + b + '近百' : a + '×' + n(2, 4) + '近百'; };
    return W;
  }
  R.deck = function (o, rnd) {
    o = o || {}; rnd = rnd || Math.random; var P = root.Punch, W = maker(o, rnd), N = 10, used = {}, A = [], B = [], C = [], big = [], lv = o.lv == null ? 1 : o.lv, ban = o.ban || [], i, j, kinds = [];
    function put(l, f, x, max) { for (var i0 = 0, t; i0 < 90; i0++) { if (max && l.length >= max) return; t = f(); if (!t || used[t] || x && !x.back && i0 < 40 && /\./.test(t) && 0 || !x && i0 < 60 && ban.indexOf(t) >= 0) continue; used[t] = 1; l.push(Object.assign(P.ask(t), x || {})); return true; } }
    (o.back || []).slice(0, 6).forEach(function (b) { if (!used[b[0]]) { used[b[0]] = 1; A.push(Object.assign(P.ask(b[0]), { back: b[1] })); } }); // 上次沒打中的，第一個出場
    var warm = lv > 1 ? [W.easy, W.ten] : [W.plain, W.ten]; if (!A.length) warm.forEach(function (f) { put(A, f); });
    /* 今天的弱點：跟班的（打中會扣牠的愛心）和考卷上錯的那幾種，輪流出 */
    for (i = 0; o.pal && W[o.pal] && i < (o.cnt || 3); i++) put(B, W[o.pal], { tr: o.pal }); (o.errs || []).slice().reverse().forEach(function (e) { if (kinds.indexOf(e.k) < 0) kinds.push(e.k); }); if (o.facts && o.facts.length && o.pal !== 'times') kinds.push('times'); (o.also || []).forEach(function (k) { if (k !== 'times' && kinds.indexOf(k) < 0) kinds.push(k); });
    for (i = 0; i < 3 && kinds.length; i++) kinds.slice(0, 3).forEach(function (k) { if (C.length < 5 && (k !== 'times' || i < Math.min(2, o.facts.length * 2))) put(C, W[k] || W.mul, { weak: k }); });
    var L = [], mid = []; for (i = 0, j = 0; i < B.length || j < C.length;) { if (i < B.length) mid.push(B[i++]); if (j < C.length) mid.push(C[j++]); }
    mid = mid.slice(0, Math.max(0, N - 1 - A.length)); L = A.concat(mid);
    /* 其餘照程度：沒有二、三年級的九九 */
    var fill = [[W.ten, W.plain, W.easy, W.hund], [W.easy, W.hund, W.add, W.x25, W.sub, W.mul].concat(o.dec ? [W.dot] : []), [W.x25, W.take, W.mul, W.more, W.hund].concat(o.dec ? [W.dot] : [], o.ord ? [W.half] : [])][lv]; for (i = 0; L.length < N - 1 && i < 60; i++) put(L, fill[(i + (o.turn || 0)) % fill.length]);
    var last = lv ? [W.big, W.k, W.more].concat(o.ord && lv > 1 ? [W.two] : []) : [W.x25, W.hund]; put(big, last[(o.turn || 0) % last.length], { big: 1 }); return L.concat(big);
  };
  /* 連對 5 拳：還沒出的換成這幾題。NEAR＝「398×3 最接近幾百」這種估算：課本這學期有沒有教還沒核對，先關著 */
  var NEAR = false;
  R.up = function (o, rnd) { rnd = rnd || Math.random; var W = maker(o, rnd), l = [NEAR ? W.near : W.more].concat(o.dec ? [W.dot] : [W.take], o.ord ? [W.two] : [W.x25], [NEAR ? W.near : W.k]), out = []; l.forEach(function (f) { for (var i = 0, t; i < 60; i++) { t = f(); if (t && out.indexOf(t) < 0) { out.push(t); break; } } }); return out.map(function (t) { return Object.assign(root.Punch.ask(t), { up: 1 }); }); };

  /* ---------- 招式套到題目上（數學）：最多三題 ---------- */
  function h32(t) { var h = 7, i; for (i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 99991; return h; }
  function near3(q) { // 假的兩隻：忘了進位、多算一個……孩子真的會寫成的
    var w = +q.want, m = /^(\d+)×(\d)$/.exec(q.q), c = []; if (m && m[1] > 9) c.push(w - Math.floor(m[1] % 10 * m[2] / 10) * 10); c = c.concat([w + 10, w - 10, w + 1, w + 100]).filter(function (x, i, l) { return x > 0 && x !== w && l.indexOf(x) === i; }); return c.slice(0, 2);
  }
  R.dress = function (l, mv, ask) {
    var k = mv.k, n = 0, i, q, m, z, int, t; for (i = 2; i < l.length - 1 && n < 3; i++) {
      q = l[i]; int = /^\d+$/.test(q.want) && !q.unit; m = /^(\d{2,3})([＋－×])(\d{1,2})$/.exec(q.q); if (q.back || q.mv || q.chain) continue;
      if (k === 'snow' && !q.tr) { q.mv = k; n++; i++; }
      if (k === 'hide' && m && !q.tr) { z = h32(q.q) % 2 && m[1][1] !== undefined ? 1 : 0; t = [z, 1 - z].map(function (p) { return m[1].slice(0, p) + '□' + m[1].slice(p + 1) + m[2] + m[3] + '＝' + q.want; }).filter(function (x) { var y = XR.exec(x); return y && hid(y).length === 1; })[0]; if (t) { l[i] = Object.assign(ask(t), { mv: k, weak: q.weak }); n++; } }
      if (k === 'trio' && int && !q.tr && +q.want > 11) { z = near3(q); if (z.length === 2) { z.splice(h32(q.q) % 3, 0, +q.want); q.trio = z; q.mv = k; n++; i++; } }
      if (k === 'boast' && int && !q.tr && !QR.test(q.q) && !HR.test(q.q) && +q.want > 11) { q.mv = k; q.fake = near3(q)[0]; n++; i++; }
      if (k === 'chain' && int && i < l.length - 2 && +q.want > 19 && +q.want < 900 && !l[i + 1].back && !l[i + 1].tr) { z = +q.want; t = 12 + h32(q.q) % 27; t = z > 60 ? z + '－' + t : z + '＋' + t; l[i + 1] = Object.assign(ask(t), { mv: k, chain: q, tail: t.slice(String(z).length) }); n++; i++; }
    } return l;
  };
  R.show = function (q, prev) { if (q.miss || q.put) return q.show; if (q.mv === 'chain' && prev === q.chain) return '<u class="rgPrev">剛剛的答案</u>' + q.tail + '＝'; if (q.mv === 'boast') return q.show + '<s class="rgNg">' + q.fake + '</s>'; return q.show; };

  /* ---------- 場上的東西：雪球、三隻、汗、紀錄 ---------- */
  function svg(vb, h, cls) { return '<svg viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + h + '</svg>'; }
  function pa(d, f, s, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>'; }
  var BALL = svg('0 0 120 120', '<circle cx="60" cy="60" r="54" fill="#f7fdff" stroke="' + INK + '" stroke-width="6"/>' + pa('M20 78C34 104 76 110 98 82', 0, '#bfe0f2', 8) + pa('M34 40l12 8M86 40l-12 8', 0, INK, 6) + '<circle cx="46" cy="56" r="5" fill="' + INK + '"/><circle cx="74" cy="56" r="5" fill="' + INK + '"/>' + pa('M50 76Q60 68 70 76', 0, INK, 5)),
    SPLAT = svg('0 0 140 120', pa('M20 60C4 40 22 18 40 28C48 4 78 4 84 24C106 10 128 30 118 52C138 66 122 94 102 88C94 112 62 116 54 96C34 110 10 92 20 60Z', '#fff', INK, 5) + pa('M44 58q8 -8 16 0M80 58q8 -8 16 0', 0, INK, 5));
  /* 頭目把雪球丟出來，停在半空中等（不會自己掉下來） */
  R.ball = function (st, from) { var e = el('<div class="rgBall">' + BALL + '</div>'), r, a; st.appendChild(e); r = e.getBoundingClientRect(); a = F.at(from); F.snd('swish'); G.anim(e, [{ transform: 'translate(' + (a[0] - r.left - r.width / 2) + 'px,' + (a[1] - r.top - r.height / 2) + 'px) scale(.15)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); return e; };
  R.bounce = function (e, to) { if (!e || !e.isConnected) return; var r = e.getBoundingClientRect(), a = F.at(to); F.snd('boing'); G.anim(e, [{ transform: 'none' }, { transform: 'translate(' + (a[0] - r.left - r.width / 2) + 'px,' + (a[1] - r.top - r.height / 2) + 'px) rotate(300deg) scale(.6)' }], { duration: 210, easing: 'ease-in' }).then(function () { e.remove(); F.burst(a[0], a[1], { n: 12, spread: 120, colors: ['#fff', '#d5efff', '#9fd3f0'] }); }); };
  R.splat = function (e, st, on) { if (e) e.remove(); var s = el('<div class="rgSplat">' + SPLAT + '</div>'); (on || st).appendChild(s); if (!on) s.classList.add('rgMid'); F.snd('splat'); G.anim(s, [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1 }, { transform: 'none' }], { duration: 170 }); setTimeout(function () { G.anim(s, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 260 }).then(function () { s.remove(); }); }, 1500); };
  /* 三隻：每隻舉一個數字 */
  R.trio = function (st, face, nums) { var e = el('<div class="rgTrio">' + nums.map(function (x, i) { return '<span data-v="' + x + '" style="left:' + [20, 50, 80][i] + '%"><b>' + x + '</b><i>' + face + '</i></span>'; }).join('') + '</div>'); st.appendChild(e); $$('span', e).forEach(function (s, i) { G.anim(s, [{ transform: 'translateX(' + [130, 0, -130][i] + '%) scale(.7)' }, { transform: 'scale(1.1,.9)', offset: 0.75 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }); F.snd('boing'); return e; };
  R.poof = function (e) { var c = F.at(e); F.burst(c[0], c[1], { n: 9, spread: 80, colors: ['#fff', '#e4dfff', '#ffd23e'] }); e.style.visibility = 'hidden'; };
  R.pick = function (e, v) { var a = null; $$('span', e).forEach(function (s) { if (s.getAttribute('data-v') === String(v)) a = s; else R.poof(s); }); return a; };
  /* 紀錄的小牌子 */
  R.tag = function (s) { var D = data(s); return D.top ? '<span class="rgTop">紀錄 <b>' + D.top + '</b> 下</span>' : ''; };
  R.gap = function (s) { return s === 'ma' ? 1 : 6; };
  R.near = function (s, run, top0) { return top0 >= (s === 'ma' ? 3 : 10) && run <= top0 && run >= top0 - R.gap(s); };
  var SWEAT = '<span class="rgSw">' + [0, 1, 2].map(function () { return '<i>' + svg('0 0 40 56', pa('M20 4C30 22 36 30 36 38A16 16 0 0 1 4 38C4 30 10 22 20 4Z', '#8fdcfa', INK, 5)) + '</i>'; }).join('') + '</span>';
  R.sweat = function (I, on) { var e = $('.rgSw', I); if (on && !e) I.appendChild(el(SWEAT)); if (!on && e) e.remove(); };

  /* ---------- 破紀錄的專屬演出：三種輪流，1.5 秒，點一下跳過 ---------- */
  var HEART = 'c-5 -8 -15 -3 -11 5c2 4 7 7 11 10c4 -3 9 -6 11 -10c4 -8 -6 -13 -11 -5Z';
  var PANTS = svg('0 0 160 90', pa('M12 8Q80 22 148 8L156 78Q120 90 92 78L80 52L68 78Q40 90 4 78Z', '#fff', INK, 5) + pa('M12 8Q80 22 148 8L149 20Q80 34 11 20Z', '#ff9ab0', INK, 4) + [[34, 44], [62, 40], [100, 40], [128, 44], [24, 64], [48, 64], [112, 64], [138, 64]].map(function (p) { return pa('M' + p[0] + ' ' + p[1] + HEART, '#ee3f5c'); }).join('')),
    JEANS = svg('0 0 160 90', pa('M10 8Q80 22 150 8L158 80Q122 90 92 82L80 52L68 82Q38 90 2 80Z', '#4a6fd0', INK, 5) + pa('M10 8Q80 22 150 8L151 20Q80 34 9 20Z', '#2e4a9a', INK, 4) + pa('M80 24V46M30 34q10 8 22 4M130 34q-10 8 -22 4', 0, '#ffd98a', 3)),
    TEETH = svg('0 0 120 90', pa('M10 40Q8 10 60 8Q112 10 110 40Z', '#ff8fa3', INK, 5) + pa('M18 40V24M34 40V20M50 40V18M66 40V18M82 40V20M98 40V24', 0, INK, 3) + pa('M14 40Q60 30 106 40V26Q60 16 14 26Z', '#fff', INK, 4) + pa('M32 37V22M48 35V20M64 35V20M80 37V22', 0, INK, 3) + pa('M10 52Q8 82 60 84Q112 82 110 52Z', '#ff8fa3', INK, 5) + pa('M14 52Q60 44 106 52V64Q60 72 14 64Z', '#fff', INK, 4) + pa('M32 49V67M48 48V69M64 48V69M80 49V67', 0, INK, 3));
  /* o：{ s, I 頭目, st 台子, title(字), say(字, 毫秒), mood(表情), run } → Promise */
  R.gag = async function (o) {
    var D = data(o.s), k = (D.gag = (D.gag || 0) + 1) % 3, I = o.I, st = o.st, hop, end = new Promise(function (r) { hop = r; }), t0 = F.calm ? 500 : 1700, e; function wait(ms) { return Promise.race([F.wait(ms), end]); } R.sweat(I, false); setTimeout(function () { st.addEventListener('pointerdown', hop, { once: true }); }, 250);
    F.snd('crown'); o.title('新紀錄！' + o.run + ' 連打！'); o.mood('scared');
    if (k === 1) { // 褲子掉了
      e = el('<span class="rgPt"><i>' + PANTS + '</i><i class="rgJn">' + JEANS + '</i></span>'); I.appendChild(e); await wait(260); F.snd('swish'); G.anim($('.rgJn', e), [{ transform: 'none' }, { transform: 'translateY(8%)', offset: 0.4 }, { transform: 'translateY(62%) scale(1.06,.5)' }], { duration: 380, easing: 'ease-in' }); $('.rgJn', e).style.transform = 'translateY(62%) scale(1.06,.5)'; await wait(330); F.snd('boing'); o.say('不、不要看！', 1100); G.anim(I, [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'none' }], { duration: 560 }); await wait(t0 - 600);
    } else if (k === 2) { // 假牙飛走
      e = el('<span class="rgTh">' + TEETH + '</span>'); I.appendChild(e); F.snd('cork'); o.mood('flat'); G.anim(e, [{ transform: 'none' }, { transform: 'translate(-60%,-190%) rotate(-200deg)', offset: 0.35 }, { transform: 'translate(-120%,60%) rotate(-360deg)', offset: 0.6 }, { transform: 'translate(-140%,20%) rotate(-370deg)', offset: 0.7 }, { transform: 'translate(-160%,60%) rotate(-350deg)', offset: 0.8 }, { transform: 'translate(-180%,30%) rotate(-370deg)', offset: 0.9 }, { transform: 'translate(-200%,60%) rotate(-360deg)' }], { duration: 1300, easing: 'ease-out' }); e.style.transform = 'translate(-200%,60%)'; await wait(420); o.say('偶的牙齒！', 1200); [0, 1, 2].forEach(function (i) { setTimeout(function () { F.snd('coin'); }, i * 130); }); await wait(t0 - 420);
    } else { // 漏氣
      var W = st.offsetWidth, H = st.offsetHeight; F.noise(0, 1.1, 700, 0.6, 0.5); o.say('噗——————', 1100); o.mood('hit'); G.anim(I, [{ transform: 'scale(1.35)' }, { transform: 'translate(' + W * 0.24 + 'px,' + -H * 0.34 + 'px) rotate(200deg) scale(1)' }, { transform: 'translate(' + -W * 0.28 + 'px,' + -H * 0.42 + 'px) rotate(420deg) scale(.8)' }, { transform: 'translate(' + W * 0.26 + 'px,' + -H * 0.1 + 'px) rotate(700deg) scale(.6)' }, { transform: 'translate(' + -W * 0.16 + 'px,' + -H * 0.2 + 'px) rotate(940deg) scale(.45)' }, { transform: 'rotate(1080deg) scale(1.2,.3)', offset: 0.9 }, { transform: 'rotate(1080deg)' }], { duration: 1350, easing: 'linear' }); await wait(t0 - 100);
    }
    st.removeEventListener('pointerdown', hop); if (e) e.remove(); $$('.pkT,.zsT', st).forEach(function (x) { x.remove(); });
  };

  /* ---------- 打完那一頁 ---------- */
  R.list = function (l, w) { if (!l.length) return ''; return '<div class="rgMs' + (l.length > 3 ? ' rgTwo' : '') + '"><h4>沒打中的，明天他' + (l.length > 1 ? '們' : '') + '先出場！</h4><ul>' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; };
  R.score = function (s, top, broke, first) { var D = data(s); return '<p class="rgRec' + (broke ? ' rgNew' : '') + '">' + (broke ? '新紀錄！連打 <b>' + D.top + '</b> 下' : '這場連打 <b>' + top + '</b> 下' + (first ? '' : '<small>紀錄 ' + D.top + ' 下</small>')) + '</p>'; };
  R.night = function (I, boss) { I.innerHTML = Mon.svg(boss, 'sleep', { crown: true }); }; // 第三場打完
  R.bye = '<p class="rgBye">「明天再來……<br>我去學新招……呼……」</p>';
  R.sleep = function (s, boss) { var D = data(s), p = root.Sheet.panel({ cls: 'rgZz', close: true, html: '<div class="rgZb">' + Mon.svg(boss, 'sleep', { crown: true, still: true }) + '</div><h3>他睡著了</h3><p>今天打滿 3 場了。明天的招式是「' + R.move(s).n + '」！</p>' + (D.top ? '<p class="rgZr">你的紀錄：連打 ' + D.top + ' 下</p>' : '') + '<div class="btns"><button type="button" class="yes">明天見</button></div>' }); $('.yes', p.body).onclick = p.close; F.snd('boing'); };
  /* 從首頁打的，用另一隻頭目：一場換一隻 */
  R.boss = function (s) { return G.bossAt((G.today + data(s).n + (s === 'ma' ? 3 : 0)) % G.BOSS.length); };
})(window);
