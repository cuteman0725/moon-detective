/* =====================================================================
   擂台（外掛）：考卷訂正完、合體以前，頭目還站著。寫一個答案就出一拳，打完牠就倒。數學 10 拳，國語 6 拳。
     出題    一題就是一行字（'72÷8'、'□×8＝56'、'3×4＋5'、'3公尺'、'200÷28商'），答案和提示都從這一行字算出來（U.ask、U.hint）
             考哪些題搬到 ring.js（Ring.deck）：以前沒打中的先出場，再來是考卷上錯的那種算法拆成一拳做得完的，九九只出真的錯過的；連對 5 拳換難一點的
             程度看最近兩場：兩場都一次打中 → 難一點；常打不中 → 回到簡單的。上兩場出過的先不出
             國語：今天寫錯、剛訂正好的字換一個語詞考，再來是前幾天學的、不在這張考卷上的字
     打中    自己寫的數字從格子飛出去；輪到跟班的弱點題就換牠挨打，一次寫對扣一顆愛心，扣完當場關進瓶子
     打不中  頭目把拳頭接住。孩子寫的和小提示（九九的前一句、點點圖、「個位 9＋3 滿 10，要進 1」）一直留在旁邊，格子空出來馬上再寫一次，寫對就改成打中（力道小、不算連打和無傷）。
             再錯一次，或按「先放著」：看一行一行怎麼想（Ring.how）。先放著的，兩拳後再來一次
             寫得清楚的別的數字就說「不是 7 喔」。亂畫、太潦草才請他再寫一次，不算錯，也不會說出正確的數字
     不催、沒有倒數、不算秒數；「不打了」隨時可以按，馬上結束。收尾：全部一次打中才說「十連重拳」、蓋「無傷」；說連打幾下、破了紀錄沒有；沒打中的一行一個，明天先出場
     招式、最長連打、破紀錄、一天三場都在 ring.js。Punch.open() 從首頁直接打一場、Punch.ready()、Punch.pic() 給 modes.js 用
     完全體  沒有出合體密碼（code.js）的考卷，滿分或每一拳都一次打中，收尾的巨人就變完全體（Game.cur.power，evolve.js）
     場地一場換一個（THEME），用第幾場來排，所以首頁和收尾說的「下一場」一定是真的。沒打完不算一場
   給別的檔案用的：
     Punch.ask(題目)              → { q, want, show 畫面上的題目, full 帶答案的, key 哪一句九九 }
     Punch.hint(題目, 孩子寫的)    → 提示（html）
     Punch.read(筆畫, 答案)       → { v, as }　ok 對、no 清楚的別的數字、part 寫到一半、few 位數不夠、huh 看不出來、poor 亂畫、almost 差一筆
     Punch.next()                下一場的場地
     Punch.theme／Punch.lv       試玩用：固定場地、固定程度
   存在 Game.store.punch＝{ n: 打完幾場, log: [{ d, s, n 幾拳, ok 一次打中幾拳 }], no: { 沒打中的題目: 哪天 }, last: 上兩場出過的, miss: { '7×8': 還要再多出幾次 } }。不動 st.cards。
   樣式在 punch.css。放在 trap.js 後面。
   ===================================================================== */
(function (root) {
  'use strict';
  var U = root.Punch = {}, HW = root.HW;

  /* ---------- 一行字 → 一題 ---------- */
  var UNIT = { '公尺': ['公分', 100], '公斤': ['公克', 1000], '公升': ['毫升', 1000], '小時': ['分鐘', 60], '公里': ['公尺', 1000] }, UR = /^(\d+(?:\.\d+)?)(公尺|公斤|公升|小時|公里)$/, BR = /^□×(\d+)＝(\d+)$/;
  function R(x) { return Math.round(x * 1e6) / 1e6; }
  function dl(x) { return (String(x).split('.')[1] || '').length; }
  function cut(t) { return t.split(/([＋－×÷])/); }
  function calc(l) { var a = l.slice(), i; [/[×÷]/, /[＋－]/].forEach(function (re) { for (i = 1; i < a.length; i += 2) if (re.test(a[i])) { var x = +a[i - 1], y = +a[i + 1], o = a[i]; a.splice(i - 1, 3, R(o === '×' ? x * y : o === '÷' ? x / y : o === '＋' ? x + y : x - y)); i -= 2; } }); return +a[0]; }
  U.UNIT = UNIT; U.key = function (a, b) { return Math.min(a, b) + '×' + Math.max(a, b); };
  U.ask = function (t) {
    var m, w, q = root.Ring.ask(t); /* 商、最接近幾百、藏數字 */ if (q) return q; q = { q: t, key: '', show: t + '＝', k: 'num' };
    if ((m = UR.exec(t))) { w = UNIT[m[2]]; q.want = String(R(m[1] * w[1])); q.unit = w[0]; }
    else if ((m = BR.exec(t))) { q.want = String(m[2] / m[1]); q.key = U.key(+q.want, +m[1]); q.show = '<u class="pkSq"></u>×' + m[1] + '＝' + m[2]; }
    else { m = cut(t); q.want = String(calc(m)); if (m.length === 3 && +m[2] < 10) { if (m[1] === '×' && +m[0] < 10) q.key = U.key(+m[0], +m[2]); if (m[1] === '÷' && +q.want < 10) q.key = U.key(+m[2], +q.want); } }
    q.full = q.fill = function (x) { return BR.test(t) ? x + t.slice(1) : t + '＝' + x + (q.unit ? '<small>' + q.unit + '</small>' : ''); }; q.full = q.fill('<em>' + q.want + '</em>'); return q;
  };

  /* ---------- 小提示：只說下一步怎麼想，不說答案 ---------- */
  function dots(a, b) { var h = '', i; for (i = 0; i < a * b; i++) h += '<i></i>'; return '<span class="pkDots r' + a + '" style="--n:' + b + '">' + h + '</span><span>' + a + ' 排，每排 ' + b + ' 個</span>'; }
  function digs(x) { return String(x).split('').reverse().map(Number); }
  U.hint = function (t, as) {
    var m, a, b, o, A, C, n, x, y, i, k, p, N = ['個位', '十位', '百位', '千位'];
    if ((m = root.Ring.hint(t, as)) !== null) return m; if ((m = UR.exec(t))) return '1 ' + m[2] + '＝' + UNIT[m[2]][1] + ' ' + UNIT[m[2]][0] + (/\./.test(m[1]) ? '，<br>' + m[1] + ' ' + m[2] + '呢？' : ''); if ((m = BR.exec(t))) { n = m[2] / m[1]; return m[1] + '×' + (n - 1) + '＝' + m[1] * (n - 1) + '<br>' + m[1] + '×？＝' + m[2]; }
    m = cut(t); n = calc(m); if (m.length > 3) { k = /[×÷]/.test(m[1]) || !/[×÷]/.test(m[3]) ? m.slice(0, 3) : m.slice(2, 5); x = calc(k); return +as === x ? '算到 ' + x + ' 才一半，還有一步！' : '先算 ' + k.join('') + '，<br>還有一步！'; }
    a = m[0]; o = m[1]; b = m[2]; A = +a; C = +b;
    if (A < 10 && C < 10 && o !== '÷' && dl(a) + dl(b) === 0 && String(as) !== String(n)) { p = [['×', A * C], ['＋', A + C], ['－', Math.abs(A - C)]].filter(function (z) { return z[0] !== o && z[1] === +as; })[0]; if (p) return '這一題是「' + o + '」，<br>不是「' + p[0] + '」'; }
    if (dl(a) + dl(b)) { k = Math.max(dl(a), dl(b)); p = Math.pow(10, k); if (String(as) === String(R(n * p))) return '小數點呢？'; if (dl(a) !== dl(b)) return (dl(a) < k ? a : b) + '＝' + (+(dl(a) < k ? a : b)).toFixed(k) + '，<br>小數點對齊再算'; return R(A * p) + ' 個 ' + 1 / p + (o === '＋' ? '，再加 ' : '，拿掉 ') + R(C * p) + ' 個'; }
    if (o === '×') {
      if (A < 10 && C < 10) return n <= 16 ? dots(A, C) : A + '×' + (C - 1) + '＝' + A * (C - 1) + '<br>' + A + '×' + C + '＝？';
      x = a.replace(/0+$/, ''); y = b.replace(/0+$/, ''); k = a.length - x.length + b.length - y.length; if (k) return x + '×' + y + ' 先算，<br>後面再補 ' + k + ' 個 0'; if (A === 25) return C === 2 ? '25＋25＝？' : '2 個 25 是 50，<br>' + C + ' 個 25 呢？'; if (A > 9 && A < 100 && C < 10) return Math.floor(A / 10) + '0×' + C + '＝' + Math.floor(A / 10) * 10 * C + '，<br>還要加 ' + A % 10 + '×' + C; return '';
    }
    if (o === '÷') { if (n < 10 && C < 10) return C + '×' + (n - 1) + '＝' + C * (n - 1) + '<br>' + C + '×' + n + '＝？'; x = a; k = 0; while (/0$/.test(x) && (x / 10) % C === 0) { x = x.slice(0, -1); k++; } return k ? x + '÷' + C + ' 先算，<br>後面再補 ' + k + ' 個 0' : ''; }
    x = digs(a); y = digs(b); if (o === '＋') { if (A < 10 && C < 10) return A + C > 10 ? A + '＋' + (10 - A) + '＝10，<br>還要再加 ' + (C - 10 + A) : '從 ' + A + ' 往上數 ' + C + ' 個'; for (i = 0; i < x.length || i < y.length; i++) if ((x[i] || 0) + (y[i] || 0) > 9) return N[i] + ' ' + (x[i] || 0) + '＋' + (y[i] || 0) + ' 滿 10，<br>要進 1'; }
    else if (A < 10) return '從 ' + A + ' 往回數 ' + C + ' 個'; else for (i = 0; i < x.length; i++) if (x[i] < (y[i] || 0)) return N[i] + ' ' + x[i] + ' 不夠減 ' + y[i] + '，<br>要先借 1'; return '先算個位，再算十位';
  };

  /* ---------- 認字 ---------- */
  var TWIN = ['17', '49', '60', '79', '08', '12', '35', '56', '01']; // 寫快了容易認錯的：差得夠遠才算寫錯
  function tilt(st, k) { return st.map(function (s) { return s.map(function (p) { return [p[0] + (50 - p[1]) * k, p[1]]; }); }); }
  /* 塗成一團：每個字用掉的墨水比 8 還多很多，就是亂畫 */
  function box(st) { var L = 0, a = 1e9, b = -1e9, c = 1e9, d = -1e9; st.forEach(function (s) { L += HW.len(s); s.forEach(function (p) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }); }); return { w: b - a, h: d - c, L: L }; }
  function mess(st, n) { var x = box(st); return x.L / n / Math.max(x.h, x.w / n, 1) > 4.7; }
  /* 一橫不是 7，打勾不是 9（真的數字都比較高） */
  function flat(st, w) { var x = box(st); return x.h < x.w * 0.45 || w === '9' && x.h < x.w * 1.2 && x.L < Math.max(x.h, x.w) * 1.85; }
  U.read = function (st, want) {
    var r = HW.check(st, want), as = String(r.as || ''), i, k, d = [], num = /^[\d.]+$/.test(want), junk = num && (mess(st, want.replace('.', '').length) || want.length === 1 && flat(st, want)); if (r.v === 'ok') return junk ? { v: 'poor', as: '' } : { v: 'ok' };
    if (!num) return { v: r.v === 'other' ? 'no' : r.v === 'almost' ? 'almost' : r.poor ? 'poor' : 'huh', as: as, few: !!r.part };
    if (/^\d+$/.test(want) && !junk) { /* 亂畫的不要放水 */
      if (as.replace('01', '9') === want) return { v: 'ok' }; // 9 分兩筆寫：先圈圈、再一豎
      if (as.length === want.length && want.split('').every(function (c, j) { return c === as[j] || c === '1'; })) for (k = -0.3; k <= 0.31; k += 0.6) if (HW.check(tilt(st, k), want).v === 'ok') return { v: 'ok' }; // 1 寫得斜斜的，扶正再看一次
      if (want === '1' && st.length === 1) { var s = st[0], a = s[0], b = s[s.length - 1], L = Math.hypot(a[0] - b[0], a[1] - b[1]); if (L / (HW.len(s) || 1) > 0.95 && Math.abs(a[1] - b[1]) > Math.abs(a[0] - b[0]) * 1.4) return { v: 'ok' }; } // 一條斜線就是 1
    }
    if (r.poor || junk && as === want || !/^\d+(\.\d+)?$/.test(as) || as.length > want.length + 2 || mess(st, as.replace('.', '').length)) return { v: 'poor', as: as };
    if (as.length === want.length) for (i = 0; i < as.length; i++) if (as[i] !== want[i]) d.push(want[i] + as[i]); k = d.length === 1 && TWIN.some(function (t) { return d[0] === t || d[0] === t[1] + t[0]; }) ? -0.2 : -0.1; if (r.v !== 'other' || r.gap > k) return { v: 'huh', as: as };
    return { v: as.length < want.length ? want.indexOf(as) === 0 ? 'part' : 'few' : 'no', as: as };
  };
  var G = root.Game, F = root.FX; if (!G) return;

  /* ---------- 五個場地，五種打法 ---------- */
  var INK = '#2a1b3d', $ = G.$, $$ = G.$$, el = G.el;
  var THEME = U.THEME = [ // n 場地、big 大絕招的名字、c 顏色、no 打不中的時候
    { id: 'box', n: '拳擊台', big: '火箭重拳！', c: '#ffd23e', no: '接住了！' }, { id: 'snow', n: '雪地', big: '大雪崩！', c: '#bfe9ff', no: '接住了！' }, { id: 'mole', n: '草地的洞', big: '超級大槌！', c: '#ffe58a', no: '躲掉了！' },
    { id: 'pin', n: '彈珠台', big: '全部的球！', c: '#ff8fd0', no: '接住了！' }, { id: 'step', n: '月亮樓梯', big: '踢上月亮！', c: '#ffdc8f', no: '接住了！' }];
  function svg(vb, h, cls) { return '<svg viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + h + '</svg>'; }
  function pa(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  /* 飛出去的東西：上面都有孩子自己寫的數字 */
  var SHOT = {
    box: function (hot) { return svg('0 0 120 110', pa('M8 44H34V82H8Z', '#fff', INK, 5) + pa('M30 38C30 14 54 6 78 8C104 10 114 30 112 54C110 84 92 98 64 97C44 97 30 92 30 76Z', hot > 1 ? '#ffb21f' : hot ? '#ff7a2b' : '#ea3b35', INK, 6) + pa('M40 40C40 26 52 18 66 18', 0, 'rgba(255,255,255,.6)', 6) + pa('M44 74C56 84 72 82 78 74', 0, INK, 4.5)); },
    snow: function () { return svg('0 0 120 120', '<circle cx="60" cy="60" r="54" fill="#f7fdff" stroke="' + INK + '" stroke-width="6"/>' + pa('M20 78C34 104 76 110 98 82', 0, '#bfe0f2', 8)); },
    mole: function (hot) { return svg('0 0 150 150', pa('M71 84L79 84L82 148L68 148Z', '#c98a4a', INK, 5) + pa('M16 16Q10 50 16 86Q75 96 134 86Q140 50 134 16Q75 6 16 16Z', hot > 1 ? '#ffb21f' : hot ? '#ff8a3c' : '#f05a6e', INK, 6) + pa('M30 16Q26 50 30 86M120 16Q124 50 120 86', 0, '#fff', 6)); },
    pin: function () { return svg('0 0 120 120', '<circle cx="60" cy="60" r="54" fill="#e6ebf5" stroke="' + INK + '" stroke-width="6"/>' + pa('M24 44C32 26 48 18 62 18', 0, '#fff', 9) + pa('M26 86C42 106 80 106 94 84', 0, '#aab4cb', 7)); },
    step: function (hot) { return svg('0 0 130 110', pa('M34 6H82L84 48C104 52 124 58 124 80V92H26C24 60 32 40 34 6Z', hot > 1 ? '#ffb21f' : hot ? '#ff7a2b' : '#3f8cf0', INK, 6) + pa('M24 92H124V104H24Z', '#fff', INK, 5) + pa('M84 48L70 54M94 52L82 60', 0, '#fff', 5)); }
  };
  function shot(t, ink, z, hot) { return el('<div class="pkShot k-' + t + '" style="width:' + z.toFixed(0) + 'px">' + SHOT[t](hot) + '<i>' + ink + '</i></div>'); }
  /* 場景 */
  var HOLES = [[24, 40], [76, 40], [50, 22], [21, 4], [79, 4]], LAMPS = [[14, 60], [30, 76], [50, 82], [70, 76], [86, 60], [13, 32], [87, 32], [28, 12], [50, 6], [72, 12]], SPOTS = [[50, 28], [30, 40], [70, 40], [38, 18], [62, 50], [28, 24], [72, 22], [50, 46]];
  function scene(t, n) {
    if (t === 'box') return '<div class="pkSpot"></div>' + svg('0 0 100 60', pa('M0 50H100V60H0Z', '#4b78c9') + pa('M0 50H100', 0, INK, 1.2) + [20, 29, 38].map(function (y, i) { return pa('M-2 ' + y + 'Q50 ' + (y + 3) + ' 102 ' + y, 0, INK, 2.6) + pa('M-2 ' + y + 'Q50 ' + (y + 3) + ' 102 ' + y, 0, ['#f0473e', '#fff', '#4aa3ff'][i], 1.5); }).join('') + pa('M4 14H10V52H4ZM90 14H96V52H90Z', '#d8dbe6', INK, 1), 'pkBg" preserveAspectRatio="none');
    if (t === 'snow') return svg('0 0 100 60', pa('M-5 44Q20 26 46 42T105 34V62H-5Z', '#dcefff', INK, 0.9) + [[12, 40, 1], [90, 36, 1.2], [78, 40, 0.7]].map(function (z) { return '<g transform="translate(' + z[0] + ' ' + z[1] + ') scale(' + z[2] + ')">' + pa('M0 -22L7 -10H4L9 -1H-9L-4 -10H-7Z', '#2f8f6b', INK, 0.9) + pa('M0 -22L4 -15L0 -16L-4 -15Z', '#fff') + '</g>'; }).join('') + pa('M-5 52Q40 44 105 52V62H-5Z', '#fff', INK, 0.9), 'pkBg" preserveAspectRatio="none') + '<div class="pkFlake"></div>';
    if (t === 'mole') return svg('0 0 100 60', '<circle cx="69" cy="17" r="5" fill="#ffe14d" stroke="' + INK + '" stroke-width=".8"/>' + pa('M26 19Q26 14 31 15Q34 10 39 14Q45 13 45 19Z', '#fff', INK, 0.8) + pa('M-5 34Q18 16 44 31Q70 14 105 32V62H-5Z', '#5fae49', INK, 0.8), 'pkBg" preserveAspectRatio="xMidYMid slice') + '<div class="pkGrass"></div>' + HOLES.map(function (h) { return '<i class="pkHole" style="left:' + h[0] + '%;bottom:' + h[1] + '%"></i>'; }).join('');
    if (t === 'pin') return '<div class="pkTable"></div>' + LAMPS.slice(0, n).map(function (l) { return '<i class="pkLamp" style="left:' + l[0] + '%;bottom:' + l[1] + '%"></i>'; }).join('') + '<i class="pkFlip"></i><i class="pkFlip r"></i>';
    var h = ''; for (var i = 0; i < n; i++) h += '<i class="pkStep" style="left:' + (i * 84 / n) + '%;width:' + (84 / n + 0.4) + '%;height:' + (9 + i * 46 / n) + '%"></i>';
    return '<div class="pkNight"></div><div class="pkMoon"></div>' + h;
  }
  var LUMP = svg('0 0 100 100', '<g class="l1">' + pa('M24 16Q26 -2 38 0Q48 4 44 18', '#ff9aa8', INK, 4) + pa('M31 6L37 11M37 5L31 12', 0, '#fff', 3) + '</g><g class="l2">' + pa('M58 14Q62 -8 76 -2Q86 6 78 22', '#ff7f93', INK, 4) + '</g><g class="l3">' + pa('M14 58L36 46L41 55L19 67Z', '#ffe0b8', INK, 3.4) + pa('M25 52L30 61', 0, '#d99a62', 3) + pa('M66 66L84 78L78 86L60 74Z', '#ffe0b8', INK, 3.4) + '</g>', 'pkLump');

  /* ---------- 紀錄、程度 ---------- */
  function data() { var D = G.store.punch = G.store.punch || {}; D.n = D.n || 0; ['miss', 'no'].forEach(function (k) { D[k] = D[k] || {}; }); ['log', 'last'].forEach(function (k) { D[k] = D[k] || []; }); return D; }
  function on(u) { var x = REVIEW_BANK.units.filter(function (z) { return z.k === u; })[0]; return SRS.unitOn(G.st, u, x && x.later); } // 這個單元教過了沒
  function theme(n) { return THEME[U.theme != null ? U.theme : n % THEME.length]; }
  U.next = function () { return theme(data().n); };
  /* 最近兩場都一次打中 → 2；常打不中 → 0；其他 → 1 */
  U.level = function (s) { var l = data().log.filter(function (x) { return x.s === s; }).slice(-2), r = l.map(function (x) { return x.ok / x.n; }); if (U.lv != null) return U.lv; if (!l.length) return 1; if (l.length > 1 && r[0] === 1 && r[1] === 1) return 2; return r[r.length - 1] <= 0.5 || l.length > 1 && r[0] + r[1] <= 1.3 ? 0 : 1; };
  /* 數學：今天的弱點 ＋ 程度 */
  function sums(sh, pal) {
    var D = data(), Tr = root.Trap, f = [], back, o, l, mv = root.Ring.move('ma'); if (sh) sh.q.forEach(function (q) { var v = q.fixed && !q.trap && root.Vert && Vert.parse(q.it); if (!v || !/[×÷]/.test(v.op)) return; (v.op === '×' ? v.a : v.ans).split('').forEach(function (a) { v.b.split('').forEach(function (b) { if (+a > 5 && +b > 5) f.push(U.key(+a, +b)); }); }); }); // 認不出是誰、可是有乘除算錯的：裡面比較難的九九
    f = (Tr && Tr.facts ? Tr.facts() : []).concat(Object.keys(D.miss).sort(function (a, b) { return D.miss[b] - D.miss[a]; }).slice(0, 2), f.slice(0, 1)); f = f.filter(function (k, i) { return f.indexOf(k) === i; });
    back = root.Ring.wait(D).filter(function (k) { return !/^[一-鿿]$/.test(k) && (UR.test(k) || BR.test(k) || /[＋－×÷]/.test(k)); }).sort(function (a, b) { return D.no[b] - D.no[a]; }).map(function (k) { return [k, Math.floor(D.no[k])]; });
    o = { lv: U.level('ma'), pal: pal, cnt: pal && Tr.rec(pal).hp > 0 ? Tr.left(pal) + 1 : 2, facts: f.slice(0, 3), back: back, also: Tr && Tr.met ? Tr.met().filter(function (k) { return k !== pal; }) : [], errs: (D.err || []).filter(function (e) { return G.today - e.d < 4; }), ban: D.last, ord: on('ma8'), d2: on('ma7'), dec: on('ma7'), u: ['公尺', '公斤', '公升'].concat(on('ma5') ? ['公里'] : []), turn: D.n };
    l = root.Ring.dress(root.Ring.deck(o), mv, U.ask); l.up = root.Ring.up(o); return l; /* 題目、招式、連對 5 拳以後的都在 ring.js */
  }
  /* 國語 6 拳：今天寫錯、剛訂正好的字換一個語詞；再來是前幾天學的、不在這張考卷上的。看注音寫字、看字寫注音各一半，筆畫最多的留到最後 */
  function words(sh) {
    var D = data(), st = G.st, N = 6, paper = {}, A = [], C = [], E = [], all = [], out = [], big; function pack(c, w, x) { return Object.assign({ c: c.c, zy: c.zy, w: w, tot: c.tot || 9, bs: c.bs }, x); }
    sh.q.forEach(function (q) { var c = q.it.card, w; if (!c || c.type !== 'write' || !c.zy || paper[c.c]) return; paper[c.c] = 1; w = (c.w || []).filter(function (z) { return z !== q.it.text && z.length < 5; })[0]; if (w) (q.fixed ? A : E).push(pack(c, w, {})); }); // E：今天寫對的字，前幾天的字不夠才拿來換語詞
    C = REVIEW_BANK.cards.filter(function (c) { var r = st.cards[c.id]; return c.type === 'write' && c.s === 'cn' && c.zy && c.w && c.w.length && !paper[c.c] && r && r.last < G.today && SRS.unitOn(st, c.u, c.later) && HW.has(c.c) && !(G.buried && G.buried(c.c)) /* 還埋著的字不在擂台上出 */; }).sort(function (a, b) { return (D.no[b.c] ? 1 : 0) - (D.no[a.c] ? 1 : 0) || (D.last.indexOf(a.c) >= 0) - (D.last.indexOf(b.c) >= 0) || (st.cards[a.id].b || 0) - (st.cards[b.id].b || 0) || st.cards[b.id].last - st.cards[a.id].last; }).slice(0, N).map(function (c) { return pack(c, c.w[(G.today + c.tot) % c.w.length], {}); });
    all = A.slice(0, 3).concat(C, E.sort(function (a, b) { return b.tot - a.tot; })).slice(0, N); if (all.length < 3) return [];
    big = all.slice().sort(function (a, b) { return b.tot - a.tot; })[0]; all.splice(all.indexOf(big), 1);
    function han(z) { return { q: z.c, show: z.w.replace(z.c, '<b>（' + z.zy + '）</b>'), want: z.c, k: 'han', full: z.w.replace(z.c, '<em>' + z.c + '</em>'), fill: function (x) { return z.w.replace(z.c, x); }, hint: '要寫「' + z.zy + '」，<br>' + (z.bs ? '部首「' + z.bs + '」，' : '一共 ') + z.tot + ' 畫', key: '' }; }
    function yin(z) { var t = { 'ˊ': '第二聲', 'ˇ': '第三聲', 'ˋ': '第四聲', '˙': '輕聲' }[z.zy.replace(/[ㄅ-ㄩ]/g, '')] || '第一聲'; return { q: z.c, show: '<b class="ch">' + z.c + '</b><small>' + (z.w === z.c ? '' : '「' + z.w + '」的') + '「' + z.c + '」</small>', want: z.zy, k: 'zy', full: '<b class="ch">' + z.c + '</b><em>' + z.zy + '</em>', fill: function (x) { return '<b class="ch">' + z.c + '</b>' + x; }, hint: '開頭是「' + z.zy.replace(/[ˊˇˋ˙]/g, '')[0] + '」，<br>是' + t, key: '' }; }
    all.forEach(function (z, i) { var q = i % 2 ? yin(z) : han(z); if (D.no[z.c] && D.no[z.c] < G.today) q.back = Math.floor(D.no[z.c]); out.push(q); }); big = han(big); big.big = 1; return out.concat(big);
  }

  /* ---------- 開打 ---------- */
  var last = null;
  G.on('ready', async function (x) {
    var cur = G.cur, sh = G.sh, s = cur.s, l, pal; if (G.lazy && G.lazy() /* 大部分沒寫：頭目不走，也不開擂台 */ || last === cur || !(s === 'ma' || s === 'cn')) return; if (s === 'cn' && root.Slash) { last = cur; if (cur.power == null && x && x.perfect) cur.power = true; return root.Slash.fin(cur, sh); } /* 國語改成一筆一招（slash.js） */ if (cur.power == null && x && x.perfect) cur.power = true; /* 沒有出合體密碼的日子：滿分就是完全體（code.js 出過的話，聽它的） */ pal = s === 'ma' && root.Trap && Trap.pal ? Trap.pal() : ''; l = s === 'ma' ? sums(sh, pal) : words(sh); if (!l.length) return; last = cur;
    if (s === 'cn') Paper.loadStd && Paper.loadStd(l.filter(function (q) { return q.k === 'han'; }).map(function (q) { return q.want; }));
    await F.wait(F.calm ? 20 : 90); if (G.cur !== cur || G.phase === 'home') return; $$('.lvup,.bub,.mvn').forEach(function (z) { z.remove(); }); await fight(l, s, cur, pal);
  });
  /* 從首頁直接打（modes.js 的櫃子）。一天三場，打滿了頭目在睡覺 */
  U.ready = function () { return !!(G.crew && G.crew.cap) && on('ma2'); };
  U.pic = function () { return '<i class="rgPicA">' + Mon.svg(root.Ring.boss('ma'), root.Ring.zz('ma') ? 'sleep' : 'hit', { crown: true, still: true }) + '</i>' + (root.Ring.zz('ma') ? '' : '<i class="rgPicB">' + SHOT.box(1) + '</i>'); };
  U.open = async function () {
    var Tr = root.Trap, k = Tr && Tr.data.want, boss = root.Ring.boss('ma'), pal, l; if (root.Ring.zz('ma')) return root.Ring.sleep('ma', boss); pal = k && !Tr.rec(k).lock && (Tr.rec(k).hp <= 0 || Tr.left(k) > 0) ? k : ''; l = sums(null, pal); if (root.HW.warm) root.HW.warm(); G.deep(); if (!U.nd) { U.nd = 1; var f = root.NEWDAY_BUSY; root.NEWDAY_BUSY = function (nd) { return !!live || !!(f && f(nd)); }; } /* 打到一半跨過半夜，不要重新整理 */
    var more = await fight(l, 'ma', null, pal, boss); if (more) setTimeout(U.open, 170); else if (!U.gone) G.home();
  };
  var live = null; G.on('home', function () { if (live) { U.gone = true; live(); setTimeout(function () { U.gone = false; }, 60); } }); // 平板的「上一頁」

  function fight(list, s, cur, palK, boss1) {
    return new Promise(function (over) {
      var D = data(), Tr = root.Trap, N = list.length, T = theme(D.n), t = T.id, boss = boss1 || G.boss(G.today), Rg = root.Ring, mv = Rg.move('ma'), top0 = Rg.data('ma').top, broke = false, upped = false, nerv = false, lost = [], ball = null, trio = null, prev = null, told = false, more = false, hits = 0, run = D.run,  top = 0, clean = 0, i = 0, inks = [], huh = 0, busy = true, ended = false, late = 0, air = 0, chain = Promise.resolve(), won = [], ma = s === 'ma';
      D.last = D.last.concat(list.map(function (q) { return q.q; })).slice(-2 * N); G.save();
      function actor(cls, h) { return '<div class="pkB' + cls + '"><div class="pkIn">' + h + '</div></div>'; }
      var bg = el('<div class="pnch t-' + t + ' s-' + s + '" role="dialog" aria-label="擂台"><div class="pkStage">' + scene(t, N) + '<div class="pkCap">' + (G.crew.cap ? G.capSvg({ mood: 'fierce' }) : '<i></i>') + '</div>' + actor('', Mon.svg(boss, 'smirk', { crown: true }) + LUMP) + (palK ? actor(' pkPal home', '<span class="sv">' + Tr.svg(palK, 'sly') + '</span><span class="pkHrt">' + Tr.hearts(Tr.rec(palK).hp) + '</span>') : '') + '<div class="pkFx"></div><div class="pkHp"><b>' + boss.n + '</b>' + list.map(function () { return '<i></i>'; }).join('') + '</div>' + (ma ? Rg.tag('ma') : '') + '<b class="pkRun"></b></div>'
        + '<div class="pkDesk"><div class="pkTip">' + (D.run > 1 ? '接著上次的 ' + D.run + ' 連打！' : '寫答案，就是一拳！') + '</div><div class="pkRow"><div class="pkQ"></div><div class="pkBox"><button type="button" class="pkRub" aria-label="擦掉">🧽</button></div></div><div class="pkEnd"><button type="button" class="rgPut">先放著</button><button type="button" class="pkSkip" data-next>不打了</button></div></div></div>');
      bg.style.top = $('.bar').getBoundingClientRect().height + 'px'; document.body.appendChild(bg); if (/加快/.test($('.bar .ttl').textContent)) $('.bar .ttl').textContent = '決戰！'; /* 滿分直接上來的時候，上面還寫著「點一下加快」 */ document.documentElement.classList.add('noScroll'); document.body.classList.add('pkOn'); // body 不能鎖，不然上面那條會跟著捲走
      var st = $('.pkStage', bg), B = $('.pkB', bg), I = $('.pkIn', B), cap = $('.pkCap', bg), Q = $('.pkQ', bg), row = $('.pkRow', bg), box = $('.pkBox', bg), run1 = $('.pkRun', bg), tip = $('.pkTip', bg), cells = $$('.pkHp i', bg), q = list[0];
      var pal = palK ? { k: palK, n: Tr.KIND[palK].n, e: $('.pkPal', bg), I: $('.pkPal .pkIn', bg), on: false, jar: false } : null;
      function alive() { return bg.isConnected && !ended; }
      var watch = setInterval(function () { if (cur ? G.cur !== cur || G.phase === 'home' : G.phase !== 'home') close(); }, 150), put1 = $('.rgPut', bg), paid = false; live = cur ? null : close;
      function pay() { if (!paid) { paid = true; Rg.add('ma'); } } // 算一場
      function close() { if (ended) return; ended = true; live = null; if (ma) { if (hits >= N / 2) pay(); D.run = run; D.top = Math.max(D.top, top); if (palK && Tr.rec(palK).hp <= 0 && !Tr.rec(palK).lock && !cur) Tr.jail(palK); if (Tr && Tr.sync) Tr.sync(); G.save(); } /* 通緝單的愛心馬上跟著變 */ clearInterval(watch); clearTimeout(late); pad.off(); document.documentElement.classList.remove('noScroll'); document.body.classList.remove('pkOn'); bg.classList.add('bye'); setTimeout(function () { bg.remove(); }, F.calm ? 10 : 160); over(more); }
      var pad = Pad.make(box, { want: q.want, k: q.k, big: true, idle: 350, label: '寫答案的格子', onDown: function () { clearTimeout(late); }, onStart: function () { box.classList.add('has'); $$('.pkSay', bg).forEach(function (b) { b.remove(); }); }, onStroke: function () { F.snd('write'); }, onIdle: function () { look(0); } });
      function wipe() { clearTimeout(late); pad.clear(); box.classList.remove('has'); }
      pad.o.onBack = function () { clearTimeout(late); if (pad.empty()) box.classList.remove('has'); }; /* 橡皮擦退一筆 */
      $('.pkRub', bg).onclick = function () { if (!busy) { wipe(); F.snd('swish'); } }; $('.pkSkip', bg).onclick = close; put1.onclick = function () { if (!busy) putOff(); };

      /* 站的位子（左、下，％）。跟班平常在旁邊，輪到牠就跳到頭目的位子，頭目退到後面 */
      var HOME = { box: [89, 5], snow: [89, 5], mole: [90, 49], pin: [90, 3], step: [84, 60] }[t];
      function at(n) { if (t === 'mole') return HOLES[(n * 3 + 2) % 5]; if (t === 'pin') return SPOTS[n % SPOTS.length]; if (t === 'step') return [(n + 0.5) * 84 / N, 9 + n * 46 / N]; return [t === 'box' ? 56 : 54, 12]; }
      function place(e, p) { var H = st.offsetHeight || 1, L = (e.offsetWidth / 2 + 4) * 100 / (st.offsetWidth || 1); e.style.left = Math.max(L, p[0]) + '%'; e.style.bottom = (t === 'pin' ? Math.min(p[1], Math.max(3, (H - 50 - e.offsetHeight) * 100 / H)) : p[1]) + '%'; } /* 不要跑出左邊；平板橫拿的彈珠台比較矮，頭不要被血條蓋住 */ function put(n) { place(B, at(Math.min(n, N - 1))); }
      function say(x, I2, ms2) { $$('.pkSay', st).forEach(function (b) { b.remove(); }); var y = el('<div class="pkSay">' + x + '</div>'), r = I2.getBoundingClientRect(), r0 = st.getBoundingClientRect(); st.appendChild(y); y.style.left = Math.max(6, Math.min(r0.width - y.offsetWidth - 6, r.left - r0.left + r.width / 2 - y.offsetWidth / 2)) + 'px'; y.style.top = Math.max(52, r.top - r0.top - y.offsetHeight - 6) + 'px'; setTimeout(function () { y.remove(); }, ms2); }
      put(0); if (pal) place(pal.e, HOME); F.snd('boing'); G.anim(I, [{ transform: t === 'mole' ? 'translateY(110%)' : 'translateY(-420px) rotate(-30deg)' }, { transform: 'scale(1.2,.8)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' }).then(function () { if (!alive()) return; F.shake(st, 6); F.snd('stamp'); if (!hits && pad.empty()) say(top0 > 2 ? '你上次連打 ' + top0 + ' 下？' : pal ? '我還有幫手！' : cur ? '我還沒倒！' : '來啊！', I, 1800); });
      if (pal) G.anim(pal.I, [{ transform: 'translateX(260px)' }, { transform: 'translateX(260px)', offset: 0.45 }, { transform: 'translate(20px,-60px) rotate(16deg)', offset: 0.75 }, { transform: 'none' }], { duration: 640, easing: 'ease-out' }).then(function () { if (alive()) stand(); });
      air = pal ? 1 : 0; ask(); air = 0; if (F.calm) stand();

      function tgt() { return pal && !pal.jar && q.tr && (Tr.rec(pal.k).hp <= 0 || Tr.left(pal.k) > 0 || q.miss) ? 'pal' : 'boss'; }
      function stand() { // 這一題是誰挨打，誰就站前面
        if (!pal || pal.jar || !alive()) return; var on = tgt() === 'pal'; if (on === pal.on) return; pal.on = on; bg.classList.toggle('pk-pal', on); pal.e.classList.toggle('home', !on); B.classList.toggle('aside', on); place(pal.e, !on ? HOME : t === 'pin' ? [50, 13] : at(hits)); put(hits); if (!on) return;
        F.snd('squeak'); if (!q.miss) tip.innerHTML = pal.n + '跳出來擋，打牠！'; kick(pal.I, [{ transform: t === 'mole' ? 'translateY(105%)' : 'translateY(-40px) rotate(-14deg)' }, { transform: 'scale(1.14,.86)', offset: 0.7 }, { transform: 'none' }], 300);
      }
      function ask() {
        q = list[i]; huh = 0; busy = false; gone(); put1.classList.remove('on'); pad.o.want = q.want; pad.o.k = q.k; box.className = 'pkBox k-' + q.k; box.setAttribute('data-u', q.unit || ''); pad.lock(false); pad.fit();
        bg.classList.toggle('pk-last', !!q.big); if (i || q.big) tip.textContent = q.big ? '大絕招！寫對才打得出去！' : q.miss ? '這一題又來了！' : q.back && G.today > q.back ? G.dayName(q.back) + '沒打中的，先打他！' : ''; if (!air) stand(); Q.className = 'pkQ' + (q.mv && !q.miss && !q.put ? ' rgM-' + q.mv : ''); show(ma ? Rg.show(q, prev) : q.show); trick();

        G.anim(Q.firstChild, [{ transform: 'translateX(70px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 130, easing: 'ease-out' });
      }
      /* 這一題頭目用招式（ring.js）。都要寫對才破得了 */
      function trick() { if (!q.mv || q.miss || q.put || !ma) return; tip.textContent = mv.tip; if (mv.k === 'snow') ball = Rg.ball(st, I); if (mv.k === 'trio') { trio = Rg.trio(st, Mon.svg(boss, 'smirk', { crown: true, still: true }), q.trio); bg.classList.add('rgHide'); } if (mv.k === 'boast') say('答案是 ' + q.fake + '！', I, 1500); if (mv.k === 'hide' && !told) say('我藏起來了！', I, 1300); if (mv.k === 'chain' && !told) say('你還記得嗎？', I, 1300); told = true; }
      function untrick(ok) { if (ball) { if (ok) Rg.bounce(ball, I); else Rg.splat(ball, st, cap); ball = null; } if (trio) { if (ok) { trio.remove(); bg.classList.remove('rgHide'); } trio = ok ? null : trio; } }
      function gone() { $$('.pkNo', row).forEach(function (e) { e.remove(); }); if (trio) { trio.remove(); trio = null; bg.classList.remove('rgHide'); } if (ball) { ball.remove(); ball = null; } }
      function show(h) { Q.innerHTML = '<span>' + h + '</span>'; if (ma) snug(Q); }
      function snug(e) { e.style.fontSize = ''; var a = e.firstChild, w = e.clientWidth, z = parseFloat(getComputedStyle(e).fontSize); if (w && a.offsetWidth > w) e.style.fontSize = Math.max(26, Math.floor(z * w / a.offsetWidth) - 1) + 'px'; }
      /* 國字、注音的筆畫還不夠：他可能停下來想下一筆，多等一下，不要擦掉 */
      function half(r) { var n = q.k === 'han' ? (HW.strokesOf(q.want) || '').length - (r.v === 'no' ? 1 : 0) : q.k === 'zy' ? q.want.split('').reduce(function (a, c) { return a + (HW.SYM[c] ? HW.SYM[c][0].split('|').length : 1); }, 0) : 0; return pad.count() < n; }
      /* 停筆就看：對了馬上打；還不對先等一下，可能還沒寫完（寫到一半等最久） */
      function look(n) {
        if (busy || !alive() || pad.empty()) return; clearTimeout(late); var r = U.read(pad.strokes(), q.want); if (r.v === 'ok' || q.copy && !r.few && (r.v === 'almost' || r.v === 'huh' || huh > 1)) return hit();
        if (n < 2 && half(r)) { if (n) { tip.textContent = '寫完了嗎？慢慢來，接著寫！'; G.anim(tip, [{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 220 }); } late = setTimeout(function () { look(n + 1); }, n ? 4500 : 2200); return; }
        if (!n) { late = setTimeout(function () { look(1); }, { no: q.k === 'num' ? 500 : 800, few: 900, part: 1900 }[r.v] || 750); return; }
        if (r.v === 'no' || r.v === 'few' || r.v === 'part') return miss(r.as); huh++; wipe(); F.snd('huh'); if (huh > 2 && !q.copy) return miss(''); if (r.v === 'almost') { tip.textContent = r.few ? '好像只寫了一塊，再寫一次' : '好像差一筆，再寫一次'; G.anim(tip, [{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 220 }); return; }
        var A = tgt() === 'pal' && pal.on ? pal.I : I; if (A === I) Mon.mood(I, 'chomp'); G.anim(A, [{ transform: 'none' }, { transform: 'scale(1.35,.72) rotate(-13deg)' }, { transform: 'scale(.8,1.22) rotate(12deg)' }, { transform: 'scale(1.3,.76) rotate(-9deg)' }, { transform: 'none' }], { duration: 620 }); say(r.v === 'poor' ? '這什麼？我看不懂！' : '太潦草了，我看不出來！', A, 1500); tip.textContent = '再寫一次，寫大一點'; setTimeout(function () { if (alive() && hits < N) mood(); }, 900);
      }
      function mood() { Mon.mood(I, nerv ? 'scared' : hits > N * 0.65 ? 'scared' : hits > N * 0.35 ? 'angry' : 'smirk'); }
      /* 打不中：拳頭被接住。他寫的和提示留在旁邊，格子空出來馬上再寫；第二次還錯，看怎麼想、照著寫。沒有時間限制 */
      function panel(h, cls) { $$('.pkNo', row).forEach(function (e) { e.remove(); }); var c = el('<div class="pkNo rgRe ' + (cls || '') + '">' + h + '</div>'); row.appendChild(c); if (ma && $('.w', c)) snug($('.w', c)); G.anim(c, [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 140 }); return c; }
      function mine(S) { return '<div class="w"><span>' + q.fill('<i class="ink">' + (S ? ink(S, '#d9480f', 9) : '') + '</i>') + '</span></div>'; }
      function note1() { if (q.miss) return; lost.push(q); if (q.key) D.miss[q.key] = Math.min(4, (D.miss[q.key] || 0) + 2); D.no[q.q] = G.today; Rg.trim(D.no); }
      function miss(as) {
        busy = true; var S = pad.empty() ? '' : pad.save(), h = q.hint || (ma ? U.hint(q.q, as) : ''); note1(); q.miss = (q.miss || 0) + 1; run = 0; nerv = false; Rg.sweat(I, false); D.run = 0; G.save(); heat(); if (S) grab(S);
        if (trio && as) { var z = $('[data-v="' + as + '"]', trio); if (z && String(as) !== q.want) Rg.poof(z); } if (ball) untrick(false);
        if (q.miss > 1) { q.copy = true; panel(mine(S) + '<div class="h">' + (ma ? Rg.howHtml(q.q) : '<p>' + q.full + '</p>') + '</div>', 'rgAns'); tip.textContent = '看一看怎麼想，再寫一次！'; put1.classList.remove('on'); }
        else { panel(mine(S) + '<div class="h"><b>' + (as ? '不是' + (ma ? ' ' + as + ' ' : '「' + as + '」') + '喔！' : '看不出來是什麼') + '</b>' + (h ? '<p>' + h + '</p>' : '') + '</div>'); tip.textContent = '再寫一次，寫對就打中！'; if (!q.put) put1.classList.add('on'); }
        wipe(); huh = 0; busy = false; pad.lock(false); setTimeout(function () { if (alive() && hits < N && !busy) mood(); }, 900);
      }
      /* 先放著：看一行一行怎麼想，看懂了自己按；兩拳後再來一次 */
      function putOff() {
        busy = true; wipe(); pad.lock(true); $$('.pkSay', bg).forEach(function (b) { b.remove(); }); put1.classList.remove('on'); q.put = true; tip.textContent = '看看怎麼想，等一下再打他！'; var c = panel('<div class="h">' + (ma ? Rg.howHtml(q.q) : '<p>' + q.full + '</p>') + '</div>', 'rgAns'), b = el('<button type="button" class="rgOk" data-next>看懂了</button>'); box.appendChild(b); F.snd('page');
        b.onclick = function () { if (!alive() || !b.isConnected) return; b.remove(); c.remove(); F.snd('pop'); list.splice(q.big ? i + 1 : Math.min(list.length - 1, i + 3), 0, q); i++; prev = null; mood(); ask(); };
      }
      /* 頭目（或跟班）把拳頭接住，再丟掉 */
      function grab(S) {
        var who = tgt(), A = who === 'pal' && pal.on ? pal.I : I, z = Math.min(110, A.offsetWidth * 0.5), nd = shot(t, ink(S, t === 'snow' || t === 'pin' ? '#2a4fb0' : '#fff'), z, 0), to = F.at(A), r0 = st.getBoundingClientRect(); to = [to[0] - A.offsetWidth * 0.26, to[1] + A.offsetHeight * 0.12]; F.snd('swish');
        F.fly(nd, box, to, { ms: 200, arc: 40, from: 0.55, scale: 1, spin: 0 }).then(function () {
          if (!alive()) return; F.snd('boing'); say(T.no, A, 1200); if (A === I) Mon.mood(I, 'smug'); G.anim(A, t === 'mole' ? [{ transform: 'none' }, { transform: 'translateY(70%)' }, { transform: 'translateY(70%)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateX(-16px) rotate(-9deg) scale(1.06)' }, { transform: 'translateX(-10px) rotate(-6deg)' }, { transform: 'none' }], { duration: 620 });
          if (F.calm) return; var hd = el('<div class="pkHold" style="left:' + (to[0] - r0.left - z / 2) + 'px;top:' + (to[1] - r0.top - z / 2) + 'px"></div>'); hd.appendChild(shot(t, ink(S, t === 'snow' || t === 'pin' ? '#2a4fb0' : '#fff'), z, 0)); st.appendChild(hd); G.anim(hd, t === 'mole' ? [{ transform: 'none' }, { transform: 'translateY(30px) rotate(-70deg)', opacity: 1, offset: 0.3 }, { transform: 'translateY(260px) rotate(-120deg)', opacity: 0 }] : [{ transform: 'none' }, { transform: 'translateX(-12px) rotate(-10deg)', offset: 0.6 }, { transform: 'translate(-60px,240px) rotate(-200deg)', opacity: 0 }], { duration: 900, easing: 'ease-in' }).then(function () { hd.remove(); });
        });
      }
      function heat() { var h = run >= 6 ? 2 : run >= 3 ? 1 : 0; bg.classList.toggle('pk-hot', h > 0); bg.classList.toggle('pk-fire', h > 1); run1.textContent = run > 1 ? run + ' 連' : ''; return h; }
      function hit() {
        busy = true; var first = !q.miss, who = tgt(), cut = false, dead = false, soft = !first, aim = null, gag = false; if (trio) { aim = Rg.pick(trio, q.want); } else untrick(true); if (first) { clean++; if (q.key && D.miss[q.key] && --D.miss[q.key] <= 0) delete D.miss[q.key]; if (D.no[q.q]) { if (D.no[q.q] !== G.today + 0.5) won.push([q, D.no[q.q]]); Rg.beat(D, q.q); } }
        $$('.pkNo', row).forEach(function (e) { e.remove(); }); put1.classList.remove('on'); prev = q; hits++; if (!soft) run++; top = Math.max(top, run); D.run = run; if (ma) { if (run > top0) { gag = !broke && top0 > 2; broke = true; D.top = run; } nerv = Rg.near('ma', run, top0); Rg.sweat(I, nerv && who !== 'pal'); } tip.textContent = soft ? '打中！' : ''; stand(); if (who === 'pal') { cut = first && Tr.hit(pal.k); dead = Tr.rec(pal.k).hp <= 0; } var S = pad.save(), n = hits, h = heat(), a = F.at(box), size = Math.min(1, innerWidth / 700), k = Math.min(1, run / 9), p; inks.push(S); pad.lock(true); wipe();
        if (n === N) { bg.classList.add('pk-big'); chain = chain.then(function () { return big(S); }); return; }
        i++; air++; G.anim(cap.firstChild, [{ transform: 'none' }, { transform: 'translate(16px,-20px) rotate(14deg) scale(1.1)' }, { transform: 'none' }], { duration: 240 }); F.snd('swish'); p = punch(S, n, soft ? 0 : h, a, (soft ? 74 : 96 + 84 * k) * (0.72 + 0.28 * size), 190 - 60 * k, who, cut, soft, aim); if (nerv && run === Math.max(top0 - 1, 2)) p.then(function () { if (alive() && !busy) say('你快破紀錄了……', I, 1500); }); if (ma && run === 5 && !upped) harder();
        if (gag) { p.then(function () { return dead ? jail() : null; }).then(function () { if (!alive()) return; stand1(); return Rg.gag({ s: 'ma', I: I, st: st, run: run, title: function (x) { title(x, 'sm'); }, say: function (x, t2) { say(x, I, t2); }, mood: function (m) { Mon.mood(I, m); } }); }).then(function () { air = 0; if (alive()) { mood(); ask(); } }); return; } /* 破紀錄：演完再出下一題 */
        if (dead) { p.then(jail).then(function () { air = 0; if (alive()) ask(); }); return; } p.then(function () { return F.wait(F.calm ? 0 : 240); }).then(function () { air = Math.max(0, air - 1); if (alive() && !air) stand(); });
        if (F.calm) ask(); else setTimeout(function () { if (alive()) ask(); }, 60);
      }
      function stand1() { if (pal && pal.on) { pal.on = false; bg.classList.remove('pk-pal'); pal.e.classList.add('home'); B.classList.remove('aside'); place(pal.e, HOME); put(hits); } } // 破紀錄是頭目的戲，跟班先退到旁邊
      /* 連對 5 拳：後面還沒出的，換成難一點的（弱點題、招式題不換） */
      function harder() { var u = (list.up || []).slice(), k, c = 0; upped = true; for (k = i + 1; k < list.length && u.length; k++) if (!list[k].tr && !list[k].mv && !list[k].big && !list[k].miss && !list[k].back && !list[k].weak && !list.some(function (z) { return z.chain === list[k]; })) { list[k] = u.shift(); c++; } for (k = list.length - 2; k > i && u.length && c < 2; k--) if (!list[k].tr && !list[k].mv && !list[k].big && !list[k].miss && !list[k].back && list[k].weak && !list.some(function (z) { return z.chain === list[k]; })) { list[k] = u.shift(); c++; } if (c) setTimeout(function () { if (alive() && !q.mv) tip.textContent = '5 連打！換難一點的！'; }, 90); }
      function ink(S, c, w) { return Pad.svg(S, { color: c || '#fff', width: w || 9, pad: 6 }); }
      function stamp(n, S, c2) { var c = cells[n - 1]; if (!c) return; c.className = 'off'; if (c2) c.style.background = c2; c.innerHTML = ink(S, '#2a1b3d', 9); G.anim(c, [{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 200 }); }
      /* 一拳（不擋住寫字：下一題已經在畫面上了） */
      async function punch(S, n, h, from, z, ms1, who, cut, soft, aim) {
        var A = who === 'pal' ? pal.I : I, dark = t === 'snow' || t === 'pin', nd = shot(t, ink(S, dark ? '#2a4fb0' : '#fff'), z, h), to = F.at(aim || A); if (t === 'mole' && !aim) to = [to[0] + z * 0.12, to[1] - z * 0.35]; if (t === 'step') to = [to[0] - z * 0.25, to[1] + z * 0.1];
        await F.fly(nd, from, to, { ms: ms1, arc: t === 'step' ? -10 : 50, from: 0.55, scale: 1, spin: { box: -24, snow: 260, mole: -38, pin: 300, step: -46 }[t], ease: 'cubic-bezier(.3,.1,.8,.7)' }); if (!alive()) return; if (aim && trio) { trio.remove(); trio = null; bg.classList.remove('rgHide'); }
        var c = F.at(A), col = who === 'pal' ? Tr.KIND[pal.k].c : ''; stamp(n, S, col); F.snd('hit'); if (h > 1 || t === 'mole') F.snd('splat'); if (!soft) F.combo(run); if (root.Tempo) Tempo.hit(h > 1 ? 2 : 1); /* 每一拳都有停格和震動 */ F.burst(c[0], c[1], { n: 8 + h * 4, spread: 90 + h * 40, ms: 480, colors: t === 'snow' ? ['#fff', '#d5efff', '#9fd3f0'] : [T.c, '#fff', '#ff7f6a'] }); F.shake(st, 3 + h * 3); bg.setAttribute('data-n', Math.min(9, Math.round(n * 10 / N)));
        if (who === 'pal') return ouch(n, S, h, c, cut); Mon.mood(I, 'hit'); clearTimeout(punch.t); punch.t = setTimeout(function () { if (alive() && hits < N && !$('.pkT', bg)) mood(); }, 420);
        if (!punch.cr && n >= N * 0.3) { punch.cr = 1; crown(); } FXS[t](n, S, h, c);
      }
      /* 打中跟班：掉一顆愛心 */
      function ouch(n, S, h, c, cut) {
        var m = $('.sv', pal.I), hp = $('.pkHrt', pal.I); m.innerHTML = Tr.svg(pal.k, 'hit'); if (cut) { hp.innerHTML = Tr.hearts(Tr.rec(pal.k).hp, true); F.snd('pop'); setTimeout(function () { if (alive()) F.burst(c[0], c[1] - pal.I.offsetHeight * 0.5, { n: 10, colors: ['#f0343c', '#ff9aa0', '#fff'], spread: 80 }); }, 160); } setTimeout(function () { if (alive() && !pal.jar) m.innerHTML = Tr.svg(pal.k, Tr.rec(pal.k).hp > 1 ? 'sly' : 'sad'); }, 900);
        if (t === 'pin') lamp(n, S, c); if (t === 'step') foot(n, S); return kick(pal.I, [{ transform: 'none' }, { transform: 'translate(' + (28 + h * 14) + 'px,-18px) rotate(' + (18 + h * 8) + 'deg) scale(.84,1.14)' }, { transform: 'translate(-6px,0) rotate(-6deg)' }, { transform: 'none' }], 280);
      }
      /* 愛心扣完：當場關進瓶子（大動作，1.3 秒） */
      async function jail() {
        if (!alive()) return; pal.jar = true; Tr.jail(pal.k); var j = el('<span class="pkJar">' + svg('0 0 120 150', pa('M20 30H100V44C112 52 114 62 114 76V124C114 138 106 145 94 145H26C14 145 6 138 6 124V76C6 62 8 52 20 44Z', 'rgba(205,238,255,.34)', '#e6f6ff', 6) + pa('M20 66V116', 0, 'rgba(255,255,255,.8)', 8)) + '<i>' + svg('0 0 90 36', pa('M6 4H84V32H6Z', '#b9773c', INK, 5) + pa('M16 12H50', 0, '#dba56b', 5)) + '</i></span>'), lid = $('i', j), sv = $('.sv', pal.I); pal.e.classList.add('jar'); $('.pkHrt', pal.I).innerHTML = ''; lid.style.opacity = 0; pal.I.appendChild(j); F.snd('swish');
        G.anim(j, [{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'ease-out' }); await G.anim(sv, [{ transform: 'none' }, { transform: 'translateY(-105%) rotate(-240deg) scale(.7)' }], { duration: 270, easing: 'ease-out' }); if (!alive()) return; sv.innerHTML = Tr.svg(pal.k, 'sad');
        await G.anim(sv, [{ transform: 'translateY(-105%) rotate(120deg) scale(.7)' }, { transform: 'none' }], { duration: 190, easing: 'ease-in' }); if (!alive()) return; F.snd('stamp'); F.shake(st, 8); lid.style.opacity = 1; await G.anim(lid, [{ transform: 'translateY(-240px) rotate(40deg)' }, { transform: 'none' }], { duration: 170, easing: 'ease-in' }); if (!alive()) return;
        F.snd('cork'); F.snd('win'); F.shake(st, 14); var a = F.at(pal.I); F.burst(a[0], a[1], { n: 28, spread: 240, colors: [Tr.KIND[pal.k].c, '#ffd23e', '#fff', '#8fdcfa'] }); title(pal.n + '，關起來了！', 'sm'); await F.wait(F.calm ? 700 : 760); if (!alive()) return; var o = $('.pkT', bg); if (o) o.remove(); pal.on = false; bg.classList.remove('pk-pal'); B.classList.remove('aside'); pal.e.classList.add('home'); place(pal.e, HOME); put(hits);
      }
      function crown() { // 皇冠被打飛
        var m = $('.mon', I); if (!m) return; m.outerHTML = Mon.svg(boss, 'hit'); if (F.calm) return; var r = F.at(I), w = I.offsetWidth * 0.5;
        F.fly(el('<div style="width:' + w + 'px">' + svg('0 0 60 40', pa('M6 34L4 10L18 20L30 4L42 20L56 10L54 34Z', '#ffd23e', INK, 4)) + '</div>'), [r[0], r[1] - I.offsetHeight * 0.4], [r[0] + innerWidth * 0.3, innerHeight * 0.75], { ms: 700, arc: 160, spin: 540, scale: 0.8 }); F.snd('coin');
      }
      function kick(e, fr, ms2) { return G.anim(e, fr, { duration: ms2 || 240, easing: 'ease-out' }); }
      function lamp(n, S, c) { var L = $$('.pkLamp', st)[n - 1]; if (!L) return; F.fly(shot('pin', ink(S, '#2a4fb0'), 44), c, L, { ms: 170, arc: 20, spin: 360 }).then(function () { if (!alive()) return; L.classList.add('on'); L.innerHTML = ink(S, INK, 10); F.snd('coin'); G.anim(L, [{ transform: 'translate(-50%,50%) scale(1.7)' }, { transform: 'translate(-50%,50%)' }], { duration: 220 }); }); }
      function foot(n, S) { var k = $$('.pkStep', st)[n - 1]; if (k) k.innerHTML = ink(S, '#fff', 10); }
      var FXS = {
        box: function (n, S, h) { var d = n % 2 ? 1 : -1; kick(I, [{ transform: 'none' }, { transform: 'translate(' + d * (24 + h * 16) + 'px,-12px) rotate(' + d * (16 + h * 8) + 'deg) scale(.86,1.12)' }, { transform: 'translate(' + -d * 6 + 'px,0) rotate(' + -d * 5 + 'deg)' }, { transform: 'none' }], 280); },
        snow: function (n, S) { kick(I, [{ transform: 'none' }, { transform: 'scale(1.16,.84)' }, { transform: 'none' }], 220); var p = [[8, 60], [66, 62], [36, 74], [4, 34], [70, 36], [38, 48], [18, 80], [60, 82], [36, 14]][n - 1]; if (p) I.appendChild(el('<span class="pkSnow" style="left:' + p[0] + '%;top:' + p[1] + '%;--r:' + (n * 47 % 60 - 30) + 'deg">' + ink(S, '#2a4fb0', 9) + '</span>')); },
        mole: async function (n) { await kick(I, [{ transform: 'none' }, { transform: 'scale(1.35,.35)' }, { transform: 'scale(1.3,.4)' }, { transform: 'translateY(105%) scale(.9)' }], 230); if (!alive() || hits >= N) return; put(n); if (!B.classList.contains('aside')) kick(I, [{ transform: 'translateY(105%)' }, { transform: 'translateY(-10%) scale(.92,1.1)' }, { transform: 'none' }], 200); },
        pin: function (n, S, h, c) { put(n); G.anim(I, [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 260 }); lamp(n, S, c); },
        step: function (n, S) { foot(n, S); var a = B.getBoundingClientRect(); put(n); var b = B.getBoundingClientRect(); G.anim(I, [{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'translate(' + (a.left - b.left) * 0.4 + 'px,' + ((a.top - b.top) * 0.4 - 60) + 'px) rotate(220deg)', offset: 0.55 }, { transform: 'rotate(360deg) scale(1.15,.8)', offset: 0.85 }, { transform: 'rotate(360deg)' }], { duration: 300, easing: 'ease-out' }); }
      };

      /* 大絕招：今天寫的數字全部飛出來，合成一個超大的，打下去。跟班一起被打飛 */
      async function big(S) {
        if (root.Tempo) Tempo.rate(1.5); var c = F.at(box), z = Math.min(innerWidth * 0.62, 380), dark = t === 'snow' || t === 'pin', all = clean === N; await F.wait(F.calm ? 20 : 60); if (!alive()) return; Q.innerHTML = ''; tip.textContent = ''; F.snd('wake'); Mon.mood(I, 'scared'); title(T.big); G.anim(cap.firstChild, [{ transform: 'none' }, { transform: 'translateY(-30px) scale(1.25)' }, { transform: 'none' }], { duration: 500 });
        var ball = el('<div class="pkBall" style="width:' + z + 'px;left:' + c[0] + 'px;top:' + c[1] + 'px">' + '</div>'); ball.appendChild(shot(t, ink(S, dark ? '#2a4fb0' : '#fff'), z, 2)); F.layer().appendChild(ball); if (!F.calm) ball.firstChild.animate([{ transform: 'scale(.22)' }, { transform: 'scale(1)' }], { duration: 620, easing: 'ease-in', fill: 'both' });
        if (!F.calm) inks.slice(0, -1).forEach(function (s1, k) { var f = cells[k]; setTimeout(function () { if (!alive()) return; f.classList.add('go'); F.combo(k + 2); F.fly(el('<div class="pkNum">' + ink(s1, T.c, 11) + '</div>'), f, c, { ms: 260, arc: -30, scale: 0.7, spin: 180 }); }, k * 45); });
        await F.wait(F.calm ? 60 : 700); if (!alive()) return ball.remove(); var b = F.at(I); F.snd('swish'); G.anim(ball, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) translate(0,40px) scale(1.08,.92)', offset: 0.45 }, { transform: 'translate(-50%,-50%) translate(' + (b[0] - c[0]) + 'px,' + (b[1] - c[1]) + 'px) rotate(' + (t === 'snow' || t === 'pin' ? 360 : -20) + 'deg)' }], { duration: 330, easing: 'ease-in', fill: 'forwards' }); await F.wait(F.calm ? 10 : 330); if (!alive()) return ball.remove();
        stamp(N, S); cells.forEach(function (x) { x.classList.remove('go'); }); bg.classList.add('pk-flash'); F.snd('hit'); F.snd('big'); Mon.mood(I, 'hit'); if (root.Tempo) await Tempo.hit(3); /* 停格 */ F.shake(st, 20); F.burst(b[0], b[1], { n: 30, spread: 260, colors: [T.c, '#fff', '#ff7f6a', '#8fdcfa'] }); Mon.mood(I, 'hit'); ball.remove(); bg.classList.add('pk-ko');
        if (pal && !pal.jar) { $('.sv', pal.I).innerHTML = Tr.svg(pal.k, 'hit'); G.anim(pal.I, [{ transform: 'none', opacity: 1 }, { transform: 'translate(90%,-260%) rotate(620deg) scale(.5)', opacity: 1 }], { duration: 520, easing: 'ease-out' }).then(function () { pal.e.remove(); }); }
        await KO[t](b); if (!alive()) return; title(all ? (ma ? '十' : '六') + '連重拳！' : '打倒了！'); F.snd('win'); done(all);
      }
      function title(x, cls) { var o = $('.pkT', bg); if (o) o.remove(); o = el('<h2 class="pkT' + (cls ? ' ' + cls : '') + '">' + x + '</h2>'); st.appendChild(o); G.anim(o, [{ transform: 'translateX(-50%) rotate(-4deg) scale(2.2)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-4deg) scale(.94)', opacity: 1 }, { transform: 'translateX(-50%) rotate(-4deg)' }], { duration: 230, easing: 'ease-out' }); }
      function hold(fr, ms2, e) { if (F.calm) { I.style.transform = fr[fr.length - 1].transform; return Promise.resolve(); } I.animate(fr, { duration: ms2, easing: e || 'ease-out', fill: 'forwards' }); return F.wait(ms2); }
      function mid() { var a = F.at(I), r = st.getBoundingClientRect(); return [r.left + r.width / 2 - a[0], r.top + r.height * 0.56 - a[1]]; }
      var KO = {
        box: async function () { var m = mid(); await hold([{ transform: 'none' }, { transform: 'translate(' + m[0] * 0.5 + 'px,-300px) rotate(500deg) scale(.4)' }], 330); F.snd('splat'); F.shake(st, 12); bg.classList.add('pk-glass'); await hold([{ transform: 'translate(0,-300px) rotate(300deg) scale(.4)' }, { transform: 'translate(' + m[0] + 'px,' + m[1] + 'px) rotate(8deg) scale(1.75,1.5)' }], 170, 'ease-in'); hold([{ transform: 'translate(' + m[0] + 'px,' + m[1] + 'px) rotate(8deg) scale(1.75,1.5)' }, { transform: 'translate(' + m[0] + 'px,' + (m[1] + 26) + 'px) rotate(11deg) scale(1.7,1.55)' }], 1500); await F.wait(F.calm ? 20 : 260); },
        snow: async function () { F.snd('splat'); I.appendChild(el('<span class="pkMan">' + svg('0 0 140 160', pa('M22 104L-6 84M118 104L146 84', 0, '#7a4b2a', 7) + '<circle cx="70" cy="110" r="48" fill="#fff" stroke="' + INK + '" stroke-width="5"/>' + pa('M34 136Q68 156 104 136', 0, '#cfe6f5', 8) + '<circle cx="70" cy="42" r="37" fill="#fff" stroke="' + INK + '" stroke-width="5"/>' + pa('M50 28l12 12M62 28l-12 12M78 28l12 12M90 28l-12 12', 0, INK, 5) + pa('M70 42L100 50L70 54Z', '#ff8a3c', INK, 4) + pa('M54 62Q62 56 70 62T86 62', 0, INK, 4) + pa('M32 70Q70 90 108 70L106 86Q70 104 34 86Z', '#f0473e', INK, 4) + pa('M92 84L98 116L112 112L106 80Z', '#f0473e', INK, 4) + '<circle cx="68" cy="112" r="4.5" fill="' + INK + '"/><circle cx="68" cy="130" r="4.5" fill="' + INK + '"/>') + '</span>')); await hold([{ transform: 'scale(1.3,.5)' }, { transform: 'scale(.94,1.12)' }, { transform: 'none' }], 360); },
        mole: async function () { await hold([{ transform: 'none' }, { transform: 'translateY(6%) scale(1.75,.2)' }], 90); hold([{ transform: 'translateY(6%) scale(1.75,.2)' }, { transform: 'translateY(6%) scale(1.6,.32)', offset: 0.5 }, { transform: 'translateY(6%) scale(1.65,.27)' }], 300); await F.wait(F.calm ? 20 : 300); },
        pin: async function () { $$('.pkLamp', st).forEach(function (l, k) { l.classList.add('on', 'party'); if (!l.innerHTML) l.innerHTML = ink(inks[k] || inks[0], INK, 10); }); if (!F.calm) inks.forEach(function (s1, k) { setTimeout(function () { if (!bg.isConnected) return; var r = st.getBoundingClientRect(), x = r.left + r.width * (0.1 + 0.8 * ((k * 7 % 10) / 9)); F.fly(shot('pin', ink(s1, '#2a4fb0'), 54), [x, r.top - 20], [x + (k % 2 ? 40 : -40), r.bottom - 26], { ms: 460, arc: 0, spin: 400, ease: 'ease-in' }); F.snd('coin'); }, k * 50); }); var m = mid(); await hold([{ transform: 'none' }, { transform: 'translate(' + m[0] + 'px,' + (m[1] - 110) + 'px) rotate(540deg)' }, { transform: 'translate(' + m[0] + 'px,' + m[1] + 'px) rotate(700deg)' }, { transform: 'translate(' + m[0] + 'px,' + (m[1] - 40) + 'px) rotate(890deg) scale(1.1)' }], 700); },
        step: async function () { var a = F.at(I), b = F.at($('.pkMoon', st)); await hold([{ transform: 'none' }, { transform: 'translate(' + (b[0] - a[0]) * 0.4 + 'px,' + (b[1] - a[1] - 60) + 'px) rotate(500deg) scale(.7)' }, { transform: 'translate(' + (b[0] - a[0]) + 'px,' + (b[1] - a[1] - 10) + 'px) rotate(900deg) scale(.62)' }], 620); F.snd('stamp'); F.shake($('.pkMoon', st), 8); }
      };
      /* 打完：自己寫的、連續打中幾拳、以前沒打中今天打中的、跟班怎麼了。講的都是真的發生的 */
      async function done(all) { if (all && cur && cur.power == null) cur.power = true; /* 每一拳都一次打中，也變完全體 */
        var h, lastOne; D.n++; pay(); lastOne = !cur && Rg.zz('ma'); D.run = run; Rg.sweat(I, false); D.log = D.log.concat({ d: G.today, s: s, n: N, ok: clean }).slice(-10); G.save(); if (cur) document.body.classList.add('pkKO'); await F.wait(F.calm ? 20 : 300); if (root.Tempo) Tempo.rate(1); if (!alive()) return;
        h = (all ? '<p class="r">' + N + ' 拳，每一拳都一次打中！</p>' : '') + Rg.score('ma', top, broke, !top0);
        if (won.length) { var w = won[0]; h += '<p class="new">' + (ma ? (w[0].one || w[0].show.replace(/＝$/, '')) : '「' + w[0].q + '」') + '，' + (w[1] < G.today ? G.dayName(w[1]) : '上一場') + '沒打中，這次打中了！</p>'; } h += Rg.list(lost.map(function (z) { return z.one ? z.one + '<em>' + z.want + '</em>' : z.full; }));
        if (pal) h += '<p class="pal"><i' + (pal.jar ? ' class="in"' : '') + '>' + Tr.svg(pal.k, 'sad') + '</i>' + (pal.jar ? pal.n + '，關進瓶子了！' : pal.n + '剩 ' + Tr.rec(pal.k).hp + ' 顆愛心，溜走了') + '</p>';
        var d = $('.pkDesk', bg); d.style.minHeight = d.offsetHeight + 'px'; /* 高度不變，上面的場景才不會跳 */ d.innerHTML = '<div class="pkSum rgSum">' + (lost.length ? '' : '<div class="pkInks">' + inks.map(function (x) { return '<i>' + ink(x, INK, 8) + '</i>'; }).join('') + '</div>') + h + (lastOne ? Rg.bye : '') + Rg.next('ma') + (cur ? '<button type="button" class="btn big ready yes" data-next>全員合體，打飛牠！</button>' : lastOne ? '<button type="button" class="btn big ready yes" data-next>明天見</button>' : '<div class="rgGo"><button type="button" class="btn rgBk">回桌上</button><button type="button" class="btn big ready yes" data-next>再打一場</button></div>') + (all ? '<span class="pkSeal">無傷</span>' : '') + '</div>'; $('.yes', d).onclick = function () { more = !cur && !lastOne; close(); }; if ($('.rgBk', d)) $('.rgBk', d).onclick = close; if (lastOne) { I.style.transform = ''; if (I.getAnimations) I.getAnimations().forEach(function (x) { x.cancel(); }); bg.classList.remove('pk-glass', 'pk-ko'); $$('.pkT', bg).forEach(function (x) { x.remove(); }); Rg.night(I, boss); }
        G.anim(d.firstChild, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200 }); if (all) { await F.wait(F.calm ? 0 : 260); if (!d.isConnected) return; var z = $('.pkSeal', d); z.classList.add('on'); G.anim(z, [{ transform: 'rotate(-13deg) scale(3.2)', opacity: 0 }, { transform: 'rotate(-13deg) scale(.9)', opacity: 1 }, { transform: 'rotate(-13deg)' }], { duration: 210, easing: 'ease-in' }); await F.wait(F.calm ? 0 : 170); F.snd('stamp'); if (d.isConnected) F.shake(d.firstChild, 5); }
        if (broke && top0 || won.length) F.snd('crown');
      }
      U._now = function () { return { q: q.q, want: q.want, hits: hits, run: run, top0: top0, lost: lost.map(function (z) { return z.q; }), mv: q.mv || '', put: !!q.put, i: i, big: !!q.big, copy: !!q.copy, tr: q.tr || '', busy: busy, on: pal ? pal.on : null, list: list.map(function (z) { return z.q; }) }; }; // 試玩、自動檢查用
    });
  }

  /* ---------- 預告下一場的場地：收尾的「明天」和首頁各一行 ---------- */
  function next(tag) { var c = G.cur && G.cur.s === 'cn' ? 'cn' : 'ma', m = root.Ring.move(c); return el('<' + tag + ' class="pkNext"><i>' + root.Ring.icon(m.k) + '</i>' + (c === 'cn' ? '國語' : '數學') + '擂台，他下一場要：<b>' + m.n + '</b></' + tag + '>'); } /* 預告下一場的招式（輪流的，一定是真的） */
  var tom = G.tomorrow; G.tomorrow = function () { return '<div class="pkTo">' + next('span').outerHTML + (root.Trap && Trap.next ? Trap.next() : '') + '</div>' + (tom ? tom.call(G) : ''); }; // 和還在外面的那一隻排成一行
  G.on('end', function () { document.body.classList.remove('pkKO'); });
  G.on('home', function () { document.body.classList.remove('pkKO'); }); /* 首頁那塊「數學擂台：雪地」拿掉了（會被布條蓋住），改在「換個玩法」的櫃子裡說 */
})(typeof window !== 'undefined' ? window : this);
