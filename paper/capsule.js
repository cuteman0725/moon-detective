/* =====================================================================
   時光膠囊：今天把一個字封起來，過幾天自己挖出來，看還會不會寫。
     首頁的土盆    在隊員那一排的右邊。埋一顆長一株小芽，越接近那一天越大；點一下才說「再睡 2 天」，沒有常駐的倒數
     埋（10 秒）   每天第一張考卷寫完、回到桌上，隊長抱著空膠囊站在土盆旁邊，想埋就點他（不點也沒關係，不催）
                   → 選一個今天寫對的字（直接用考卷上的筆跡）→ 可以替它畫一張小圖（一鍵跳過）→ 猜還會不會 → 把膠囊拖進洞裡放手，土自動蓋上、隊長拍一下
     到了那一天    小芽最大、發光、一直搖，紙條上寫「3 天前你埋了一個字，今天可以挖了！」→ 點一下就挖出來 → 寫對才打得開 → 變成刻著自己筆跡的記得石
     寫不出來      「差一點點」看一次筆順再寫，然後再睡 3 天，不會不見
   隔幾天打開：第一次 3 天（每日複習已經記得很牢的字可以久一點）；開過一次，下一次就能埋 7、14、30 天。
   同一個字：第一次看注音和語詞寫；第二次沒有注音，只看少了那個字的語詞；第三次如果長得很像的字也是隊員，就兩個一起埋，兩個都對才開（cap-duo.js）。
   小圖：放大這個字容易錯的那一塊，問「這裡像什麼？」，直接加幾筆。打開那天先不給看，按「給我提示」或寫錯了才從膠囊飄出來；寫對以後變成那個隊員的披風或盾牌。
   不洩漏答案：Game.buried(隊員、鍵、卡片 id 或一段文字) → 那顆膠囊或 null。還在土裡的字，桌上、名冊、字怪瓶、相簿、舊考卷都不會出現，
     考卷也不出有那個字的卡（P.skip，連題目文字、選項裡有的都不出）。要在畫面上寫出國字的檔案，先問它一聲。
   打開時第一次就寫對，用 Paper.record 記進每日複習（看過提示的記成 hard），今天的考卷不再出同一個字；沒寫對就不記，3 天後再挖。
   一天最多埋一顆、開一顆（多的排隊，等最久的先開）。很久沒來也只開一顆，石頭照真的隔了幾天來亮。考卷寫到一半的時候不能埋也不能挖（草稿才不會換題目）。

   存在 paperV1 的 capsule = {
     list  還在土裡的 [{ id 卡片, k 'zi'|'num', c 字, zy, tx 語詞, it 數學題目, tk 隊員的鍵, t 第幾次埋, d 哪天埋的, due 哪天可以開, g 1 猜會／0 不太確定, ink 那天的筆跡,
             hot 容易錯的是第幾筆, art 小圖（沒畫就沒有）, duo 一起埋的另一個字 { id, c, zy, tx, tk, ink } }]
     rocks { id: { c, k, ink 打開那天寫的, n 最久記得幾天, g 上次埋幾天, d 哪天打開, t 開過幾次, tk, it 數學題目, pc 小圖 { ink, hot, art }, on 'cape'|'shield' } }
     d 最近哪天埋過、od 最近哪天開過、sk 今天打開的 { d, id, c, k }、n 一共埋過幾顆、cd 今天可以選的字 { d, l }、iv 哪天邀請過 }
   樣式在 capsule.css（字首 cp）。沒有一直跑的動畫，首頁只有到期的那一株會搖。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, D = window.Daily, HW = window.HW, $ = G.$, $$ = G.$$, el = G.el, GAP = [3, 7, 14, 30], MAX = 8, INK = '#2a1b3d', UI = '換式隊伍算目拆雷戰挑念尺披板翻散衝牌黏陣丟燙'; // UI：按鈕、標題、隊長和字怪的話本來就會寫到的字，藏不住，所以不給埋
  var C = G.store.capsule = G.store.capsule || { v: 2, list: [], rocks: {}, d: 0, od: 0, n: 0 };
  function now() { return SRS.dayNum(); }
  function queue(d) { return C.list.filter(function (c) { return c.due <= d; }).sort(function (a, b) { return a.due - b.due || a.d - b.d; }); }
  function ripe(d) { return C.od === d ? null : queue(d)[0] || null; } // 那一天要打開的那一顆
  function wrote(d) { return G.store.hist.some(function (h) { return h.d === d; }); }
  function half() { var h = G.store.draft; return !!h && h.d === now(); }
  function n1(v) { return Math.round(v * 10) / 10; }
  /* 等一下。第二次埋以後，點一下畫面（不是按鈕）就快轉。keep＝有字要讀，減少動態的時候也照等 */
  function ms(s, n, keep) { if (F.calm && !keep) n = Math.min(n, 60); return new Promise(function (ok) { var t0 = Date.now(), t = setInterval(function () { if (!s.isConnected || Date.now() - t0 >= (s.fast ? n * 0.3 : n)) { clearInterval(t); ok(); } }, 25); }); }

  /* =================================================================
     不洩漏答案：還在土裡的是哪幾個字
     ================================================================= */
  function chars(b) { return b.c ? [b.c].concat(b.duo ? [b.duo.c] : []) : []; }
  function has(t, b) { return chars(b).some(function (c) { return t.indexOf(c) >= 0; }); }
  G.buried = function (x) {
    if (!x || !C.list.length) return null;
    return C.list.filter(function (b) { return typeof x === 'string' ? b.c ? has(x, b) : x === b.id || x === b.tk : b.c ? x.f !== 'num' && has(String(x.ch || ''), b) : x.k === b.tk || x.id === b.id; })[0] || null;
  };
  var gone0 = G.gone, first0 = G.starters, CT = {};
  G.gone = function (o) { return !!(gone0 && gone0(o)) || !!G.buried(o); }; // 桌上、名冊、收尾都不會叫到他
  if (first0) G.starters = function () { return first0().filter(function (o) { return !G.buried(o); }); };
  /* 一張卡會出現在畫面上的所有文字（改錯字、選字會用到雙胞胎字，也算進去） */
  function text(c) { return CT[c.id] || (CT[c.id] = JSON.stringify(c) + (c.type === 'write' && window.Twins ? Twins.of(c.c) : '')); }
  function ansOf(c) { return !c ? '' : c.type === 'write' ? c.c : c.type === 'spot' ? c.fix : ''; }
  var skip0 = P.skip; P.skip = function (c) {
    if (skip0 && skip0(c)) return true; var k = C.sk; if (k && k.d === now() && (c.id === k.id || k.c && k.c.indexOf(ansOf(c) || '　') >= 0)) return true; // 今天挖出來寫過的，考卷不再考
    return C.list.some(function (b) { return b.c ? has(text(c), b) : c.id === b.id; });
  };

  /* ---------- 到期的那一天，開場就是它（daily.js 原本輪到的，挖完再出來） ---------- */
  if (D) { var today0 = D.today; D.today = function () { return D.force.day == null && ripe(now()) && !wrote(now()) && !half() ? 'capsule' : today0(); }; }

  /* =================================================================
     圖
     ================================================================= */
  var TINT = { 3: ['#5b8def', '#3f6cc9'], 7: ['#35b98d', '#228f6a'], 14: ['#a06bf0', '#7c49cc'], 30: ['#ffb92e', '#dd9210'] };
  function lv(n) { return n >= 25 ? 30 : n >= 12 ? 14 : n >= 6 ? 7 : 3; }
  function sk(w) { return ' stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"'; }
  /* 膠囊：左半（.L）連著黃色腰帶，右半（.R）是蓋子。half＝蓋子掀開，split＝兩邊分開，這兩種看得到開口（.M） */
  function capG(gap, o) {
    o = o || {}; var t = TINT[lv(gap)], z = o.face || 'sleep';
    var eye = z === 'sleep' ? '<path d="M50 45q7 7 14 0M96 45q7 7 14 0" fill="none"' + sk(4.4) + '/>' : z === 'no' ? '<path d="M50 38l12 6l-12 6M110 38l-12 6l12 6" fill="none"' + sk(4.6) + '/>' : '<circle cx="57" cy="44" r="5.4" fill="' + INK + '"/><circle cx="103" cy="44" r="5.4" fill="' + INK + '"/>';
    return '<g class="R"><path d="M80 6H110A44 44 0 0 1 110 94H80Z" fill="#fff3d3"' + sk(6) + '/><path d="M146 62Q138 86 110 88H92" fill="none" stroke="#e5cf98" stroke-width="7" stroke-linecap="round"/><g class="M"><ellipse cx="80" cy="50" rx="10" ry="44" fill="#e5cf98"' + sk(6) + '/><ellipse cx="82" cy="50" rx="4.6" ry="35" fill="#8f7440"/></g></g>'
      + '<g class="L"><path d="M80 6H50A44 44 0 0 0 50 94H80Z" fill="' + t[0] + '"' + sk(6) + '/><path d="M20 38Q27 21 46 18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/><path d="M14 62Q22 86 50 88H66" fill="none" stroke="' + t[1] + '" stroke-width="7" stroke-linecap="round" opacity=".75"/><rect x="69" y="2" width="22" height="96" rx="8" fill="#ffd23e"' + sk(5) + '/><g class="M"><ellipse cx="90" cy="50" rx="10" ry="47" fill="#ffd23e"' + sk(5) + '/><ellipse cx="91.5" cy="50" rx="5.5" ry="37" fill="#2e1b4a"/></g></g>'
      + (o.bare ? '' : '<g class="F">' + eye + '<ellipse cx="80" cy="60" rx="' + (z === 'wow' ? '7" ry="8' : '5" ry="3.4') + '" fill="' + INK + '"/></g>');
  }
  function cap(gap, o) { return '<svg class="tcap ' + (o && o.cls || '') + '" viewBox="-6 -8 172 116" aria-hidden="true">' + capG(gap, o) + '</svg>'; }
  /* 小芽 0～3：剛埋好的土堆、冒一點、長兩片葉子、頂出花苞 */
  function sprout(n) {
    var p = sk(4.5), g = '#63c74d', h = [0, 22, 44, 66][n], y = 92 - h, o = '', st = 'M50 94Q' + (n > 1 ? 44 : 48) + ' ' + (y + h / 2) + ' 50 ' + y;
    if (n) o += '<path d="' + st + '" fill="none"' + sk(13) + '/><path d="' + st + '" fill="none" stroke="#3f9e3a" stroke-width="5.5" stroke-linecap="round"/>';
    if (n === 1) o += '<path d="M50 ' + (y + 4) + 'Q34 ' + (y + 2) + ' 32 ' + (y - 12) + 'Q48 ' + (y - 14) + ' 50 ' + (y + 4) + 'Z" fill="' + g + '"' + p + '/>';
    if (n >= 2) o += '<path d="M49 ' + (y + 10) + 'Q22 ' + (y + 12) + ' 14 ' + (y - 14) + 'Q42 ' + (y - 18) + ' 49 ' + (y + 10) + 'Z" fill="' + g + '"' + p + '/><path d="M51 ' + (y + 14) + 'Q76 ' + (y + 14) + ' 86 ' + (y - 8) + 'Q58 ' + (y - 14) + ' 51 ' + (y + 14) + 'Z" fill="#8be06a"' + p + '/>';
    if (n === 3) o += '<path d="M50 32C32 30 32 10 50 0C68 10 68 30 50 32Z" fill="#ffc93c"' + p + '/><path d="M50 30C44 22 44 12 50 4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
    return '<svg class="cpPl" viewBox="0 -8 100 112" aria-hidden="true">' + o + '<path d="M16 102Q22 ' + (n ? 86 : 80) + ' 50 ' + (n ? 84 : 77) + 'T84 102Z" fill="#a8683a"' + p + '/></svg>';
  }
  /* 首頁的土盆：一個裝了土的木箱。hole＝今天可以埋，土裡有一個洞 */
  function tub(hole) { return '<svg class="cpTub" viewBox="0 0 120 76" aria-hidden="true"><path d="M9 30Q18 12 60 12T111 30L111 38H9Z" fill="#8a5230"' + sk(5) + '/>' + (hole ? '<ellipse cx="60" cy="24" rx="29" ry="9" fill="#2e1810"' + sk(4) + '/>' : '<path d="M30 20l7 -2M78 18l8 3" stroke="#b3764a" stroke-width="4" stroke-linecap="round"/>') + '<path d="M8 36H112L105 73H15Z" fill="#c98a4b"' + sk(5) + '/><path d="M13 56H107" stroke="#9a6230" stroke-width="4"/><rect x="4" y="28" width="112" height="13" rx="5" fill="#e8b06c"' + sk(5) + '/></svg>'; }
  /* 記得石：自己的筆跡刻在上面，記得越久越亮。字又埋回土裡的時候只刻「？」 */
  function rockG(r) { var t = TINT[lv(r.n)], k = Math.min(1, r.n / 30); return '<path d="M8 62L20 24L48 6L80 16L94 50L82 82L46 88L18 82Z" fill="' + t[0] + '"' + sk(6) + '/><path d="M20 24L48 6L80 16L62 30L34 34Z" fill="#fff" opacity="' + (0.3 + k * 0.4).toFixed(2) + '"/><path d="M82 82L46 88L18 82L40 72L70 70Z" fill="' + t[1] + '" opacity=".8"/>'; }
  function carve(r, x, y, w, h) { // 把筆跡縮小刻進石頭
    var st = r.k === 'num' || !r.ink ? [] : Pad.unpack(r.ink); if (!st.length || r.c && G.buried(r.c)) return '<text x="' + (x + w / 2) + '" y="' + (y + h * 0.86) + '" text-anchor="middle" font-size="' + h * 0.95 + '" font-weight="900" fill="#fff">' + (r.k === 'num' ? '＋' : '？') + '</text>';
    var b = HW.bbox(st), s = Math.min(w / Math.max(8, b[2] - b[0]), h / Math.max(8, b[3] - b[1])); return '<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + n1(6 / s) + '" transform="translate(' + n1(x + w / 2 - (b[0] + b[2]) / 2 * s) + ' ' + n1(y + h / 2 - (b[1] + b[3]) / 2 * s) + ') scale(' + s.toFixed(3) + ')">' + st.map(function (q) { return '<path d="' + Pad.path(q) + '"/>'; }).join('') + '</g>';
  }
  function rock(r) { return '<span class="cpRock" style="--g:' + (5 + Math.min(1, r.n / 30) * 17).toFixed(0) + 'px;--c:' + TINT[lv(r.n)][0] + '"><svg viewBox="0 0 100 92" aria-hidden="true">' + rockG(r) + carve(r, 27, 27, 46, 44) + '</svg></span>'; }
  var SHOVEL = '<svg viewBox="0 0 60 150" aria-hidden="true"><path d="M30 12V92"' + sk(17) + '/><path d="M30 12V92" stroke="#c98a4b" stroke-width="8" stroke-linecap="round"/><path d="M14 10H46"' + sk(17) + '/><path d="M14 10H46" stroke="#e8372c" stroke-width="8" stroke-linecap="round"/><path d="M10 84H50V116Q46 134 30 144Q14 134 10 116Z" fill="#cfd8e6"' + sk(6) + '/><path d="M20 94V116" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>';

  /* =================================================================
     自己畫的小圖
       每一筆＝顏色 1 個字＋筆畫（Pad.pack 的細格式），中間用 . 隔開。畫布 100×75，底下是放大的那一塊
     ================================================================= */
  var COL = ['#33384a', '#e5383b', '#ff9d1f', '#3fae49', '#2f8fe8', '#ff7fb0'], CN = ['黑色', '紅色', '橘色', '綠色', '藍色', '粉紅色'];
  function pack(S, k) { function go(e) { return S.map(function (s) { var l = [], z; s.forEach(function (p, i) { p = [p[0] * k, p[1] * k]; if (!z || i === s.length - 1 || Math.abs(p[0] - z[0]) + Math.abs(p[1] - z[1]) > e) l.push(z = p); }); return '' + s.c + Pad.pack([l], true).slice(1); }).join('.'); } var t = go(0.6); return t.length > 3600 ? go(2.2).slice(0, 7000) : t; }
  function unpack(t) { return String(t || '').split('.').filter(function (x) { return x.length > 4; }).map(function (x) { var s = Pad.unpack('~' + x.slice(1))[0]; if (s) s.c = +x[0]; return s; }).filter(Boolean); }
  function line(q, c, w) { return '<path d="' + Pad.path(q) + '" stroke="' + c + '" stroke-width="' + n1(w) + '"/>'; }
  function art(pc) { return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + unpack(pc.art).map(function (s) { return line(s, COL[s.c] || COL[0], 3); }).join('') + '</g>'; }
  /* 那一塊放大以後放在畫布中間 */
  function geo(pc) { var st = Pad.unpack(pc.ink), h = (pc.hot || []).filter(function (i) { return st[i]; }), l = h.map(function (i) { return st[i]; }), b = l.length ? HW.bbox(l) : [0, 0, 100, 100], s = Math.min(48 / Math.max(12, b[2] - b[0]), 46 / Math.max(12, b[3] - b[1]), 2); return { st: st, h: h, s: s, x: 50 - (b[0] + b[2]) / 2 * s, y: 38 - (b[1] + b[3]) / 2 * s, b: b }; }
  function under(pc, rest) { var g = geo(pc); return '<g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(' + n1(g.x) + ' ' + n1(g.y) + ') scale(' + g.s.toFixed(3) + ')">' + (rest ? g.st.map(function (q, i) { return g.h.indexOf(i) < 0 ? line(q, '#ddd5ec', 2.8 / g.s) : ''; }).join('') + g.h.map(function (i) { return line(g.st[i], '#ffd23e', 9.5 / g.s); }).join('') : '') + g.h.map(function (i) { return line(g.st[i], INK, 3.8 / g.s); }).join('') + '</g>'; }
  function pic(pc) { return '<svg class="cpArt" viewBox="0 0 100 75" aria-hidden="true">' + under(pc) + art(pc) + '</svg>'; }
  /* 貼在隊員身上：披風（身後）、盾牌（身前） */
  var uid = 0;
  function wear(pc, on, w, hh) {
    var g = geo(pc), b = [g.b[0] * g.s + g.x, g.b[1] * g.s + g.y, g.b[2] * g.s + g.x, g.b[3] * g.s + g.y], id = 'cpw' + (++uid); unpack(pc.art).forEach(function (s) { s.forEach(function (a) { b = [Math.min(b[0], a[0]), Math.min(b[1], a[1]), Math.max(b[2], a[0]), Math.max(b[3], a[1])]; }); }); b = [b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2];
    function fit(x, y, W, H) { var s = Math.min(W / (b[2] - b[0]), H / (b[3] - b[1])); return '<g transform="translate(' + n1(x - (b[0] + b[2]) / 2 * s) + ' ' + n1(y - (b[1] + b[3]) / 2 * s) + ') scale(' + s.toFixed(3) + ')">' + under(pc) + art(pc) + '</g>'; }
    if (on === 'cape') { var X = w + 36, d = 'M-14 ' + n1(-hh * 0.86) + 'L14 ' + n1(-hh * 0.86) + 'C' + n1(X * 0.8) + ' ' + n1(-hh * 0.8) + ' ' + X + ' ' + n1(-hh * 0.3) + ' ' + X + ' 9Q' + n1(X * 0.66) + ' 1 ' + n1(X * 0.33) + ' 9Q0 1 ' + n1(-X * 0.33) + ' 9Q' + n1(-X * 0.66) + ' 1 ' + -X + ' 9C' + -X + ' ' + n1(-hh * 0.3) + ' ' + n1(-X * 0.8) + ' ' + n1(-hh * 0.8) + ' -14 ' + n1(-hh * 0.86) + 'Z'; return ['<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="#fff3b8"/><g clip-path="url(#' + id + ')">' + fit(w + 12, -hh * 0.3, 44, hh * 0.7) + fit(-w - 12, -hh * 0.3, 44, hh * 0.7) + '</g><path d="' + d + '" fill="none"' + sk(3.4) + '/>', '']; }
    var sx = n1(-(w + 7)), sy = n1(-hh * 0.34), R = 23; return ['', '<clipPath id="' + id + '"><circle cx="' + sx + '" cy="' + sy + '" r="' + R + '"/></clipPath><circle cx="' + sx + '" cy="' + sy + '" r="' + R + '" fill="#fffdf4"/><g clip-path="url(#' + id + ')">' + fit(sx, sy, R * 1.6, R * 1.44) + '</g><circle cx="' + sx + '" cy="' + sy + '" r="' + R + '" fill="none" stroke="' + INK + '" stroke-width="7"/><circle cx="' + sx + '" cy="' + sy + '" r="' + R + '" fill="none" stroke="#ffd23e" stroke-width="3"/>'];
  }
  /* 隊員的圖都從 Crew.svg 出來：披風、盾牌、今天挖出來的石頭、隊長抱著的空膠囊，都在這裡加上去（app.js 的 spr 會給 who＝隊員的鍵） */
  var hug = false, byK = null, crew0 = Crew.svg;
  function rockOf(k) { if (!byK) { byK = {}; Object.keys(C.rocks).forEach(function (i) { var r = C.rocks[i]; byK[r.tk || (r.c ? 'c:' + r.c : i)] = r; }); } return byK[k]; }
  function hands(y) { return '<circle cx="-27" cy="' + y + '" r="6.5" fill="#ffd9b0"' + sk(2.8) + '/><circle cx="27" cy="' + y + '" r="6.5" fill="#ffd9b0"' + sk(2.8) + '/>'; }
  Crew.svg = function (ink, o) {
    var h = crew0(ink, o), r, m, a, t, f = ''; if (!o || o.box) return h;
    if (o.cap) f = hug && G.phase === 'home' && !o.nohug ? '<g class="tcap half" transform="translate(-29 -34) scale(.36)">' + capG(3, { bare: true }) + '</g>' + hands(-14) : '';
    else if (r = o.who && rockOf(o.who)) {
      if (r.pc && r.on && (m = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(h))) { a = wear(r.pc, r.on, m[3] / 2 - 25 - (o.lv >= 6 ? 6 : 0) - 4, Math.min(74, -m[2] - (o.lv >= 4 || o.hat ? 34 : 20) - (o.lv >= 6 ? 6 : 0))); t = h.indexOf('<g class="cb0">') + 15; if (r.on === 'cape') h = h.replace(/<g class="cape"[^>]*><path[^>]*><\/g>/, ''); h = h.slice(0, t) + a[0] + h.slice(t); f = a[1]; }
      if (!o.bare && C.sk && C.sk.d === now() && C.sk.k === o.who) f += '<g transform="translate(-23 -31) scale(.46)">' + rockG(r) + carve(r, 27, 27, 46, 44) + '</g>' + hands(-12);
    }
    return f ? h.replace(/<\/g><\/svg>$/, f + '</g></svg>') : h;
  };

  /* ---------- 這個字容易錯的是哪一塊（回傳筆跡裡的第幾筆） ---------- */
  var FULL = { '遇': 13, '迎': 8, '返': 8, '近': 8, '連': 11, '陶': 11, '郎': 9, '蓮': 15 }; // 辶、阝、艹：兩份筆順資料差一筆
  function med(c) { return HW.std[c] || HW.strokesOf(c) || []; }
  function pairOf(c) { return window.CapDuo ? CapDuo.list.filter(function (p) { return p.ch.indexOf(c) >= 0; }) : []; }
  function near(a, l, no) { var A = HW.resampleN(a, 8), v = 1e9, at = -1; l.forEach(function (t, j) { if (no && no.indexOf(j) >= 0) return; var b = HW.resampleN(t, 8), d = 0, e = 0; A.forEach(function (p, i) { d += Math.abs(p[0] - b[i][0]) + Math.abs(p[1] - b[i][1]); e += Math.abs(p[0] - b[7 - i][0]) + Math.abs(p[1] - b[7 - i][1]); }); d = Math.min(d, e) / 8; if (d < v) { v = d; at = j; } }); return [at, v]; }
  function blockOf(c) { // 標準字的第幾筆到第幾筆：先看成對的字，再和最像的字比，都沒有就是最先寫的那一塊
    var n = med(c).length, o = [], pr = pairOf(c).filter(function (p) { return p.part[p.ch.indexOf(c)]; })[0], tw = window.Twins ? Twins.of(c)[0] : '', few, t, m, a, b;
    if (pr) { few = FULL[c] && n < FULL[c] ? 1 : 0; t = pr.part[pr.ch.indexOf(c)].replace('A', 3 - few).replace(/[BD]/, 4 - few); m = /^(\d*)-(\d+)(?::(\d+))?$/.exec(t); if (m) { a = m[1] === '' ? n - m[2] : +m[1]; b = m[1] === '' ? n : +m[2]; for (; a < b; a += +(m[3] || 1)) o.push(a); return o; } }
    if (tw) { var S = HW.normalize(med(c)), T = HW.normalize(med(tw)), z = HW.bbox(S), u = Math.max(z[2] - z[0], z[3] - z[1], 0.001) / 100; S.forEach(function (s, i) { if (near(s, T)[1] / u > 13) o.push(i); }); if (o.length > 1) { a = o[0]; b = o[o.length - 1]; if (b - a + 1 <= Math.ceil(o.length * 1.5)) for (o = []; a <= b; a++) o.push(a); } if (o.length && o.length <= n * 0.62) return o; }
    o = []; for (a = 0; a < Math.max(2, Math.round(n * 0.4)); a++) o.push(a); return o;
  }
  function onInk(c, idx, ink) { var now1 = Pad.unpack(ink), std = med(c), S, N, out = []; if (!now1.length || !std.length) return []; if (now1.length === std.length) { S = HW.normalize(std); N = HW.normalize(now1); idx.forEach(function (i) { var r = near(S[i], N, out); if (r[0] >= 0) out.push(r[0]); }); } else { S = HW.normalize(std); N = HW.normalize(now1); idx.forEach(function (i) { var r = S[i] && near(S[i], N); if (r && r[0] >= 0 && out.indexOf(r[0]) < 0) out.push(r[0]); }); } return out.length >= now1.length ? out.slice(0, Math.ceil(now1.length / 2)) : out.sort(function (a, b) { return a - b; }); }
  function hotOf(x) { // x.bad：剛剛寫錯的那幾筆（標準字的第幾筆）。落在那一塊裡就亮整塊，不然連前後一筆一起亮
    var b = blockOf(x.c), n = med(x.c).length, o = x.bad || []; if (o.length && !o.some(function (i) { return b.indexOf(i) >= 0; })) { b = []; o.forEach(function (i) { [i - 1, i, i + 1].forEach(function (j) { if (j >= 0 && j < n && b.indexOf(j) < 0) b.push(j); }); }); if (b.length > n * 0.7) b = o; } return onInk(x.c, b, x.ink);
  }

  /* =================================================================
     整個畫面的場景：上面是桌子底下，下面是土
     ================================================================= */
  function scene(cls, me) {
    var others = C.list.filter(function (c) { return c !== me; }).slice(0, 6).map(function (c, i) { return '<i class="cpDeep cpD' + i + '">' + cap(c.due - c.d) + '</i>'; }).join('');
    var s = el('<div class="pnBg cpS ' + (cls || '') + '" role="dialog" aria-label="時光膠囊"><div class="cpDesk"></div><div class="cpT"><h2></h2><p></p></div><div class="cpSoil">' + others + '</div><div class="cpAct"><i class="cpHo"></i><i class="cpBe"></i><div class="cpC"></div><i class="cpFi"></i><i class="cpMo"></i><div class="cpSp"></div><div class="cpSh">' + SHOVEL + '</div><div class="cpCp">' + G.capSvg({ mood: 'happy', still: true, nohug: 1 }) + '</div></div><div class="cpBtm"></div></div>');
    document.body.appendChild(s); document.documentElement.classList.add('noScroll'); F.snd('page'); s.addEventListener('pointerdown', function (e) { if (C.n > 1 && !e.target.closest('button')) s.fast = 1; }); return s;
  }
  function shutS(s) { if (!s.isConnected) return; s.classList.add('bye'); setTimeout(function () { s.remove(); if (!document.querySelector('.pnBg')) document.documentElement.classList.remove('noScroll'); }, 180); }
  function title(s, a, b) { var t = $('.cpT', s); $('h2', t).innerHTML = a; $('p', t).innerHTML = b || ''; G.anim(t, [{ transform: 'scale(.86)', opacity: 0.3 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); }
  /* 等孩子做一件事；按上一頁離開了就回傳 null */
  function wait(s, set) { return new Promise(function (ok) { var over = false, t = setInterval(function () { if (!s.isConnected) end(null); }, 200); function end(v) { if (over) return; over = true; clearInterval(t); ok(v); } set(end); }); }
  function dirt(s, up) { var a = F.at($('.cpAct', s)); F.burst(a[0], a[1], { n: 12, colors: ['#8a5230', '#6d3f24', '#a8683a', '#c58a55'], spread: 110, size: 15, up: up || 70 }); }
  function thud(f, v) { F.noise(0, 0.14, f, 0.6, v || 0.9); F.tone(120, 0, 0.13, 'sine', 0.3, 50); }
  function dig(s, k) {
    var x = [-26, 24][k % 2], sh = $('.cpSh', s); thud(900 - k * 170); F.snd('swish'); dirt(s); F.shake($('.cpSoil', s), 5);
    G.anim(sh, [{ transform: 'translate(' + x + 'px,-60px) rotate(' + (x < 0 ? -22 : 20) + 'deg)', opacity: 1 }, { transform: 'translate(' + x + 'px,34px) rotate(' + (x < 0 ? -10 : 8) + 'deg)', opacity: 1, offset: 0.45 }, { transform: 'translate(' + x * 3 + 'px,-50px) rotate(' + (x < 0 ? -60 : 56) + 'deg)', opacity: 1 }], { duration: 240, easing: 'ease-out' });
  }
  /* 土自己蓋上，隊長跳上去拍一下，插一塊牌子 */
  async function cover(s, n) {
    s.style.setProperty('--fil', 1); F.snd('swish'); dirt(s, 30); await ms(s, 260); if (!s.isConnected) return; var c = $('.cpCp', s), a = F.at($('.cpAct', s)), b = c.getBoundingClientRect(), dx = a[0] - b.left - b.width / 2;
    G.anim(c, [{ transform: 'none' }, { transform: 'translate(' + dx * 0.6 + 'px,-' + b.height * 0.8 + 'px) scale(.95,1.1)', offset: 0.4 }, { transform: 'translate(' + dx + 'px,-26px) scale(1.18,.74)', offset: 0.62 }, { transform: 'translate(' + dx * 0.5 + 'px,-' + b.height * 0.5 + 'px)', offset: 0.82 }, { transform: 'none' }], { duration: s.fast ? 300 : 560, easing: 'linear' }); await ms(s, 340); if (!s.isConnected) return;
    thud(420, 0.9); dirt(s, 20); G.anim($('.cpMo', s), [{ transform: 'translate(-50%,0) scale(1.2,.45)' }, { transform: 'translate(-50%,0) scale(.94,1.14)' }, { transform: 'translate(-50%,0)' }], { duration: 240 }); await ms(s, 220); if (!s.isConnected) return;
    b = el('<div class="cpSign"><b>' + n + ' 天後</b></div>'); $('.cpAct', s).appendChild(b); F.snd('stamp'); G.anim(b, [{ transform: 'translate(-50%,-150px) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%,6px) rotate(4deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,0) rotate(-3deg)' }], { duration: 280, easing: 'ease-in' }); await ms(s, 260);
  }

  /* =================================================================
     埋一顆
     ================================================================= */
  var WR = null; function wr(ch) { if (!WR) { WR = {}; REVIEW_BANK.cards.forEach(function (c) { if (c.type === 'write' && !WR[c.c]) { var it = P.item(c, 'zi'); if (it && it.boxes.length === 1) WR[c.c] = it; } }); } return WR[ch]; }
  function nth(id) { var r = C.rocks[id]; return r ? (r.t || 1) + 1 : 1; } // 這次是第幾次埋
  function gapOf(id) { var r = G.st.cards[id], b = r ? r.b : 1, n = b >= 6 ? 30 : b === 5 ? 14 : b === 4 ? 7 : 3, k = C.rocks[id]; return k ? Math.max(n, GAP[Math.min(3, GAP.indexOf(k.g) + 1)]) : C.n ? n : 3; }
  function fine(ink, c) { var r = ink && HW.check(Pad.unpack(ink), c); return !!r && !r.poor && !r.sure && (r.v === 'ok' || r.v === 'almost'); }
  /* 這張考卷上寫對的字：收尾的時候先記下來，回到桌上、重新整理以後都還選得到 */
  function pickable() {
    var l = [], have = {}, sh = G.sh; function add(x) { if (x && !have[x.c || x.id]) { have[x.c || x.id] = 1; l.push(x); } }
    function make(q) {
      var o = q.mem, i = 0, b, it, c, r; if (!o || q.it.type === 'fill') return null; b = q.it.boxes[0];
      if (b.k === 'num') { if (q.it.type !== 'num' || q.it.expr || q.it.boxes.length > 1) return null; it = {}; ['id', 'type', 'q', 'u', 'label', 'ans', 'unit', 'calc', 'boxes', 'ex'].forEach(function (k) { if (q.it[k] !== undefined) it[k] = q.it[k]; }); return { id: it.id, k: 'num', it: it, c: '', tk: o.k, ink: q.pads[0].save(), hot1: !!q.fixed }; }
      if (b.k !== 'han' || !(it = wr(b.want))) return null; r = q.res && q.res.boxes[q.bad || 0]; c = [q.pads[0].save(), o.ink].filter(function (z) { return fine(z, it.c); })[0]; return c ? { id: it.id, k: 'zi', c: it.c, zy: it.zy, tx: it.text, tk: o.k, ink: c, hot1: !!q.fixed, bad: q.fixed && r && r.miss && r.miss.length ? r.miss.slice(0, 4) : undefined } : null;
    }
    if (sh) { sh.q.forEach(function (q) { if (q.fixed && q.again !== 'miss') add(make(q)); }); sh.q.forEach(function (q) { if (!q.fixed && q.res && q.res.v === 'ok') add(make(q)); }); }
    return l.slice(0, 9);
  }
  function cands() {
    var d = now(), l = C.cd && C.cd.d === d ? C.cd.l.slice() : [], v = G.night && G.night.v, vc = v && G.bankCard(v.id), first = first0 ? first0().map(function (o) { return o.k; }) : [], out = [], gs = {};
    G.team().filter(function (o) { return o.kd === 'han' && o.ch && o.ch.length === 1 && o.ink && o.last === d; }).forEach(function (o) { var it = wr(o.ch); if (it && !l.some(function (x) { return x.c === o.ch; }) && fine(o.ink, o.ch)) l.push({ id: it.id, k: 'zi', c: it.c, zy: it.zy, tx: it.text, tk: o.k, ink: o.ink }); }); // 自然、社會考卷上寫的字
    var ag = Object.keys(C.rocks).map(function (id) { var r = C.rocks[id], it = r.c && wr(r.c), k = r.tk || 'c:' + r.c; return !G.crew.team[k] || !(it || r.it) || r.g >= 30 || r.t > 3 || l.some(function (x) { return x.id === id; }) ? null : { id: id, k: r.k, c: r.c, zy: it ? it.zy : undefined, tx: it ? it.text : undefined, it: r.it, tk: k, ink: r.ink, at: r.d }; }).filter(Boolean).sort(function (a, b) { return (a.at === d ? 0 : 1) - (b.at === d ? 0 : 1) || a.at - b.at; }); // 開過的字，再埋一次就更久：今天剛挖出來的先，再來是最久沒碰的
    function leak(r, x) { var c = G.bankCard(r.id); return c && r.id !== x.id && ansOf(c) !== x.c && text(c).indexOf(x.c) >= 0; } // 明天說好要考的題目裡有這個字：埋了那一題就出不來
    function okay(x) { var o = G.crew.team[x.tk]; if (!o || x.c && UI.indexOf(x.c) >= 0 || gone0 && gone0(o) || v && v.k === x.tk || G.buried(x.c || x.id)) return false; return !x.c || !(v && vc && (ansOf(vc) === x.c || leak(v, x)) || G.bag.rev.some(function (r) { return leak(r, x); })); }
    l = l.filter(okay); ag = ag.filter(okay).slice(0, 1); l = ag.concat(l);
    l.forEach(function (x, i) { x.gap = gapOf(x.id); x.t = nth(x.id); x.z = (x === ag[0] ? -5 : 0) + (x.hot1 ? 0 : 10) + (x.t > 1 ? 0 : 2) + (x.k === 'num' ? 3 : 0) + (first.indexOf(x.tk) >= 0 ? 20 : 0) + i * 0.01; }); l.sort(function (a, b) { return a.z - b.z; });
    l.forEach(function (x) { if (out.length < 3 && !gs[x.gap]) { gs[x.gap] = 1; out.push(x); } }); l.forEach(function (x) { if (out.length < 3 && out.indexOf(x) < 0) out.push(x); }); return out; // 天數盡量不一樣，今天救回來的排前面
  }
  function twin(x) { // 第三次：長得很像的那個字也是隊員，就一起埋
    if (x.k !== 'zi' || x.t < 3) return null; var out = null; pairOf(x.c).forEach(function (p) { var i = p.ch.indexOf(x.c), c = p.ch[1 - i], it = wr(c), o = G.crew.team['c:' + c]; if (out || !it || !o || !o.ink || G.gone(o) || G.napping(o)) return; out = { id: it.id, c: c, zy: it.zy, tx: it.text, tk: o.k, ink: o.ink }; }); return out;
  }
  async function bury() {
    var l = cands(), s, i, x, b, g, rec, pc, row, sp, fl; if (!l.length || $('.cpS')) return; s = scene('cpPick'); pc = $('.cpC', s);
    row = el('<div class="cpRow">' + l.map(function (x, i) { var o = G.crew.team[x.tk], t = twin(x), z = t && G.crew.team[t.tk]; return '<button type="button" class="cpP' + (x.k === 'num' ? ' cpW' : '') + (t ? ' cpDuo' : '') + '" data-next data-i="' + i + '" aria-label="' + (x.c || '算式') + '，' + x.gap + ' 天後打開"><span>' + G.spr(o, { mood: 'happy', cls: i % 2 ? 'wave' : '', still: true }) + (z ? G.spr(z, { mood: 'happy', still: true }) : '') + '</span><b>' + x.gap + ' 天</b>' + (t ? '<em>雙胞胎</em>' : x.t > 1 ? '<em>第 ' + x.t + ' 次</em>' : x.hot1 ? '<em>今天救回來的</em>' : '') + '</button>'; }).join('') + '</div>');
    title(s, '誰要睡進時光膠囊？', '過幾天再挖出來，看你還會不會'); pc.innerHTML = cap(l[0].gap, { cls: 'half' }); s.appendChild(row);
    var way = el('<div class="cpWay"><div>' + GAP.map(function (n) { return '<span>' + cap(n, { bare: true }) + '<b>' + n + ' 天</b></span>'; }).join('<i>›</i>') + '</div><p>開過一次，下次就能埋更久</p></div>'), no = el('<button type="button" class="cpNo">今天不埋</button>'); s.appendChild(way); s.appendChild(no);
    i = await wait(s, function (end) { $$('.cpP', row).forEach(function (b) { b.onclick = function () { F.snd('boing'); end(+b.getAttribute('data-i')); }; }); no.onclick = function () { F.snd('page'); end(-1); }; }); if (i == null) return; if (i < 0) return shutS(s);
    x = l[i]; way.remove(); no.remove(); b = $('.cpP[data-i="' + i + '"]', row); sp = $('span', b); fl = el('<div style="height:' + sp.offsetHeight + 'px">' + sp.innerHTML + '</div>'); $$('.cpP', row).forEach(function (z) { z.classList.add(z === b ? 'cpGone' : 'cpOut'); z.disabled = true; }); pc.innerHTML = cap(x.gap, { cls: 'half' });
    await F.fly(fl, sp, pc, { ms: F.calm ? 10 : 320, arc: 100, scale: 0.3, spin: 360 }); if (!s.isConnected) return; F.snd('cork'); pc.innerHTML = cap(x.gap, { face: 'wow' }); G.anim(pc.firstChild, [{ transform: 'scale(1.2,.76)' }, { transform: 'scale(.92,1.1)' }, { transform: 'none' }], { duration: 240 }); row.remove(); await ms(s, 160); if (!s.isConnected) return;
    rec = { id: x.id, k: x.k, c: x.c, zy: x.zy, tx: x.tx, tk: x.tk, t: x.t, ink: x.ink }; if (x.it) rec.it = x.it; g = twin(x); if (g) rec.duo = g; if (x.k === 'zi') rec.hot = hotOf(x); g = C.rocks[x.id];
    if (x.k === 'zi' && rec.hot.length && !(g && g.pc)) { // 上次畫過圖的就不用再畫，打開的時候一樣拿它當提示
      g = await doodle(s, rec); if (g == null) return; if (g) rec.art = g; }
    // 猜一猜。猜好就先存起來，後面的埋土沒演完也不會不見
    s.classList.remove('cpPick'); title(s, x.gap + ' 天後的你，還會' + (x.k === 'num' ? '算' : '寫') + '嗎？', '猜一猜'); pc.innerHTML = cap(x.gap, { face: 'wow' });
    var gs = el('<div class="cpG"><button type="button" class="g1" data-g="1"><b>會！</b></button><button type="button" class="g0" data-next data-g="0"><b>不太確定</b></button></div>'); s.appendChild(gs);
    g = await wait(s, function (end) { $$('button', gs).forEach(function (z) { z.onclick = function () { F.snd('pop'); end(+z.getAttribute('data-g')); }; }); }); if (g == null) return;
    rec.d = now(); rec.due = rec.d + x.gap; rec.g = g; C.list.push(rec); C.d = rec.d; C.n = (C.n || 0) + 1; C.cd = null; wake(rec); byK = null; G.save();
    pc.innerHTML = cap(x.gap, { face: 'wow' }) + '<span class="cpK k' + g + '">' + (g ? '會！' : '不太確定') + '</span>'; F.snd('stamp'); gs.remove();
    // 自己拖進洞裡，放手
    title(s, '把膠囊拖進洞裡', '放手就埋好了'); s.style.setProperty('--dep', 1); s.classList.add('cpUp'); thud(700); dirt(s); if (!await drop(s)) return; F.snd('swish'); await ms(s, 190); if (!s.isConnected) return; thud(260, 1); F.shake($('.cpSoil', s), 9); pc.innerHTML = cap(x.gap); title(s, '晚安，' + x.gap + ' 天後見！', '');
    await cover(s, x.gap); if (!s.isConnected) return; F.snd('hug'); hug = false; fresh = 'new'; if (G.phase === 'home') G.home(); await ms(s, 1000, true); shutS(s);
  }
  function wake(r) { var cs = chars(r); G.bag.rev = G.bag.rev.filter(function (v) { return v.id !== r.id && !(cs.length && cs.indexOf(ansOf(G.bankCard(v.id)) || '　') >= 0); }); } // 明天本來要再考的，改成挖出來的那天考
  /* 拖進洞裡：放在洞的附近就算；沒對準會彈回來。點一下也會自己跳進去 */
  function drop(s) {
    return wait(s, function (end) {
      var pc = $('.cpC', s), b = el('<button type="button" class="cpGrab" data-next aria-label="把膠囊拖進洞裡"></button>'), ar = el('<i class="cpAr"><svg viewBox="0 0 40 60" aria-hidden="true"><path d="M20 6V46M6 34L20 50L34 34" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 6V46M6 34L20 50L34 34" fill="none" stroke="#ffd23e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></i>'), p = null, mv = 0, off = false; pc.appendChild(b); $('.cpAct', s).appendChild(ar);
      function go() { if (off) return; off = true; b.remove(); ar.remove(); pc.classList.remove('cpHold'); s.classList.remove('cpUp'); s.classList.add('cpIn'); pc.style.translate = ''; end(true); }
      b.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; mv = 0; try { b.setPointerCapture(e.pointerId); } catch (x) {} F.snd('squeak'); pc.classList.add('cpHold'); e.preventDefault(); });
      b.addEventListener('pointermove', function (e) { if (!p || off) return; var x = e.clientX - p[0], y = e.clientY - p[1]; mv = Math.max(mv, Math.abs(x) + Math.abs(y)); pc.style.translate = x + 'px ' + y + 'px'; });
      function up() { if (!p || off) return; p = null; if (mv < 9) return; /* 只是點一下：下面的 click 會接手 */ var a = F.at(pc), h = $('.cpHo', s).getBoundingClientRect(); if (Math.abs(a[0] - h.left - h.width / 2) < h.width * 1.15 && a[1] > h.top - h.height * 0.9) return go(); /* 放歪一點也掉得進去 */ pc.classList.remove('cpHold'); pc.style.translate = ''; F.snd('boing'); title(s, '再下去一點', '放到洞裡，再放手'); }
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('click', function () { if (mv < 9) go(); });
    });
  }
  /* 替它畫一張小圖：放大的那一塊亮著，直接在上面加幾筆。→ 圖的字串｜'' 沒畫｜null 離開了 */
  function doodle(s, rec) {
    title(s, '這裡像什麼？', '加上眼睛、腳都可以，忘記的時候它會提醒你'); s.classList.add('cpDraw');
    var c = 1, S0, w = el('<div class="cpDr"><div class="cpDf"><svg viewBox="0 0 100 75" aria-hidden="true">' + under({ ink: rec.ink, hot: rec.hot }, true) + '</svg></div><div class="cpDt">' + COL.map(function (k, i) { return '<button type="button" class="cpDc" data-c="' + i + '" style="--k:' + k + '" aria-label="' + CN[i] + '"></button>'; }).join('') + '<button type="button" class="cpDu" aria-label="退回一步"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 17L26 17Q34 17 34 25Q34 32 26 32L16 32M17 9L9 17L17 25" fill="none"' + sk(4.5) + '/></svg></button></div><div class="cpDb"><button type="button" class="cpNo2" data-next>不畫，直接埋</button><button type="button" class="btn big cpYes">畫好了</button></div></div>'); s.appendChild(w);
    var f = $('.cpDf', w), p = Pad.make(f, { work: true, ink: COL[0], label: '畫圖的地方', onMove: function () { var t = Date.now(); if (t - (S0 || 0) > 130) { S0 = t; F.snd('pencil'); } }, onStroke: function () { F.snd('write'); show(); } });
    function lw() { return p.w * 0.03; }
    p.dot = function (a) { var q = p.S.filter(function (x) { return x[0] === a; })[0]; if (!q) return; if (q.c == null) q.c = c; p.g.fillStyle = COL[q.c]; p.g.beginPath(); p.g.arc(a[0], a[1], lw() / 2, 0, 7); p.g.fill(); };
    p.seg = function (q, i) { var g = p.g, a = q[i - 1], b = q[i], z = q[i - 2] || a; g.strokeStyle = COL[q.c]; g.lineWidth = lw(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (i === q.length - 1) g.lineTo(b[0], b[1]); g.stroke(); };
    function show() { var e = p.empty(); w.classList.toggle('cpHas', !e); $$('.cpDc', w).forEach(function (b, i) { b.classList.toggle('cpSel', i === c); }); $('.cpDu', w).disabled = e; $('.cpNo2', w).textContent = e ? '不畫，直接埋' : '還是不要圖'; }
    $$('.cpDc', w).forEach(function (b, i) { b.onclick = function () { c = i; F.combo(i); show(); }; }); $('.cpDu', w).onclick = function () { p.undo(); F.snd('page'); show(); }; show();
    if (rec.art) { p.S = unpack(rec.art).map(function (q) { var o = q.map(function (a) { return [a[0] / 100 * p.w, a[1] / 100 * p.w]; }); o.c = q.c; return o; }); p.draw(); show(); }
    return wait(s, function (end) { $('.cpNo2', w).onclick = function () { F.snd('page'); rec.art = undefined; fin(''); }; $('.cpYes', w).onclick = function () { if (!p.empty()) fin(pack(p.S, 100 / p.w)); }; async function fin(t) { p.off(); if (t) { F.snd('magic'); await F.fly(el('<div style="width:' + f.offsetWidth + 'px;border-radius:12px;background:#fffdf4">' + pic({ ink: rec.ink, hot: rec.hot, art: t }) + '</div>'), f, $('.cpC', s), { ms: F.calm ? 10 : 300, arc: 30, scale: 0.12 }); F.snd('cork'); } w.remove(); s.classList.remove('cpDraw'); end(t); } });
  }

  /* =================================================================
     到了那一天：挖出來、寫對才會開
     ================================================================= */
  function label(c) { return c.k === 'num' || c.t > 1 ? '<b class="num">?</b>' : P.zyHTML(c.zy); } // 第二次起不給注音
  function quiz(c, t) { // 膠囊裡的那一題：第一次看注音寫；第二次起只給少了那個字的語詞；數學是同一題再算一次
    var card = G.bankCard(c.id) || null, it, l; if (c.k === 'num') it = Object.assign({}, c.it);
    else if (t > 1 && (l = (card && card.w || [c.tx]).filter(function (w) { return w.indexOf(c.c) >= 0 && w.length > 1 && w.length < 6; }).slice(0, 3)).length) it = { id: c.id, type: 'tian', q: '<span class="cpWs">' + l.map(function (w) { return '<span>' + w.split(c.c).join('<span class="hole in"></span>') + '</span>'; }).join('') + '</span>', c: c.c, zy: c.zy, text: c.tx, boxes: [{ k: 'han', want: c.c }], ans: c.c };
    else it = { id: c.id, type: 'zi', text: c.tx, c: c.c, zy: c.zy, boxes: [{ k: 'han', want: c.c }], ans: c.c };
    it.card = card; if (c.k !== 'num') P.loadStd([c.c]); return { it: it };
  }
  /* 寫字的板子：和「不看答案再寫一次」同一塊（recall.js），上面站著膠囊。右邊是「給我提示」，左邊是飄出來的圖 */
  function ask(c, gap) {
    var n = 0, st = null, used = 0, say = c.k === 'num' ? '同一題，還會算嗎？' : c.t > 1 ? '這次沒有注音，還會寫嗎？' : '不看答案，還會寫嗎？', two = c.duo ? [c, c.duo] : [c];
    var old = C.rocks[c.id], pc = c.art || !(old && old.pc) ? { ink: c.ink, hot: c.hot, art: c.art } : old.pc;
    function hint(q, auto) { // 第一個提示：自己畫的圖（沒畫就是容易錯的那一塊）；第二個：注音
      var me = two[two.length > 1 && q.it.c === c.duo.c ? 1 : 0], pcs = me === c && pc.hot && pc.hot.length, box = $('.cpPc', st), b = $('.cpHt', st); if (c.k === 'num' || !st.isConnected) return; used = 1; F.snd('magic');
      if (pcs && !box.innerHTML) { box.innerHTML = '<i>' + pic(pc) + '</i><b>' + (pc.art ? '你畫的' : '有這一塊') + '</b>'; var a = F.at($('.cpC', st)), r = F.at(box); G.anim(box, [{ transform: 'translate(' + (a[0] - r[0]) + 'px,' + (a[1] - r[1]) + 'px) scale(.1) rotate(-30deg)', opacity: 0 }, { transform: 'translateY(-12px) scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); if (c.t > 1) return; }
      else if (!auto) { $('.cpTag', st).innerHTML = P.zyHTML(me.zy); $('.cpTag', st).hidden = false; F.bump($('.cpTag', st), 1.2); } else return; if (b) b.hidden = true;
    }
    return Recall.run(two.map(function (z) { return quiz(z, c.t); }), {
      title: function (q, i) { return (two.length > 1 ? ['第一個，', '第二個，'][i] : '') + say; },
      stage: function (pn, q) { pn.el.classList.add('cpAsk'); n = 0; st = el('<div class="cpTop"><div class="cpPc"></div><div class="cpC">' + cap(gap, { face: 'no' }) + '<span class="cpTag" hidden></span></div><div class="cpHb">' + (c.k === 'num' || c.t < 2 && !(pc.hot && pc.hot.length) ? '' : '<button type="button" class="cpHt">給我提示</button>') + '</div></div>'); pn.el.insertBefore(st, pn.el.firstChild); var b = $('.cpHt', st); if (b) b.onclick = function () { hint(q); }; },
      onStroke: function () { n++; var e = $('.tcap', st); st.style.setProperty('--gl', Math.min(1, n / 10).toFixed(2)); F.tone(300 + n * 45, 0, 0.09, 'sine', 0.06); G.anim(e, [{ transform: 'none' }, { transform: 'rotate(' + (n % 2 ? 7 : -7) + 'deg) scale(1.05)' }, { transform: 'none' }], { duration: 170 }); },
      onMiss: function (q) { F.shake(st, 8); st.style.setProperty('--gl', 0); n = 0; if (pc.art) hint(q, true); },
      onOk: async function (q, box, pn, ink) { F.snd('up'); $('.tcap', st).outerHTML = cap(gap, { face: 'wow' }); await F.fly(el('<div style="width:' + box.offsetWidth * 0.8 + 'px">' + Pad.svg(ink, { width: 6, color: '#2563c9' }) + '</div>'), box, $('.cpC', st), { ms: F.calm ? 10 : 330, arc: 80, scale: 0.25 }); F.snd('cork'); await F.wait(F.calm ? 40 : 160); }
    }).then(function (r) { return r.length === two.length ? { ok: r.every(function (z) { return z.ok; }), ink: r[0].ink, ink2: r[1] && r[1].ink, hint: used } : null; });
  }
  async function open(c) {
    if (!c || $('.cpS') || half()) return; var s = scene('cpDig', c), d = now(), days = d - c.d, pc = $('.cpC', s), sp = $('.cpSp', s), gap = c.due - c.d, num = c.k === 'num', w = num ? '算' : '寫', o = who(c);
    pc.innerHTML = cap(gap) + '<span class="cpTag">' + label(c) + '</span>'; sp.innerHTML = sprout(3); s.classList.add('cpIn'); s.style.setProperty('--fil', 1); s.style.setProperty('--dep', 1); F.snd('knock'); title(s, days + ' 天前，你埋了一' + (num ? '題' : c.duo ? '對雙胞胎' : '個字'), ''); await ms(s, 420, true); if (!s.isConnected) return;
    var f = el('<div style="height:' + sp.offsetHeight + 'px">' + sprout(3) + '</div>'); F.fly(f, sp, [innerWidth * 0.86, innerHeight * 0.2], { ms: 480, arc: 90, spin: 300, scale: 0.3 }); sp.innerHTML = ''; s.style.setProperty('--fil', 0.5); dig(s, 1); await ms(s, 230); if (!s.isConnected) return; s.style.setProperty('--fil', 0); dig(s, 2); F.snd('knock'); await ms(s, 240); if (!s.isConnected) return;
    s.classList.remove('cpIn'); s.classList.add('cpUp', 'cpPop'); $('.tcap', pc).outerHTML = cap(gap, { face: 'no' }); F.snd('boing'); title(s, '打不開！', w + '對了，它才會開'); await ms(s, 480, true); if (!s.isConnected) return; F.snd('knock'); F.shake(pc, 14); await ms(s, 520); if (!s.isConnected) return;
    s.classList.add('cpAsking'); var r = await ask(c, gap); if (!r || !s.isConnected) return;
    // 記下來：第一次就寫對才算數
    var i = C.list.indexOf(c), old = C.rocks[c.id], rk; C.od = d; if (i >= 0) C.list.splice(i, 1);
    if (r.ok) { rk = C.rocks[c.id] = { c: c.c, k: c.k, ink: r.ink, n: Math.max(days, old ? old.n : 0), g: gap, d: d, t: Math.max(c.t || 1, old ? old.t || 1 : 0), tk: o ? o.k : c.tk }; if (c.art) rk.pc = { ink: c.ink, hot: c.hot, art: c.art }; else if (old && old.pc) rk.pc = old.pc; if (old && old.on) rk.on = old.on; if (num) rk.it = c.it; C.sk = { d: d, id: c.id, c: chars(c).join(''), k: rk.tk }; learn(c, r.ink, days, r.hint); if (c.duo) learn(c.duo, r.ink2, days, r.hint); }
    else { rk = Object.assign({}, c, { d: d, due: d + GAP[0] }); if (num ? r.ink : !c.art && fine(r.ink, c.c)) rk.ink = r.ink; if (!num && !c.art) rk.hot = hotOf(rk); C.list.push(rk); } // 有小圖的留著那天的筆跡（圖是畫在那上面的）
    if (r.ink && !num) Sheet.store.addInk(c.id, d, r.ink); byK = null; G.save();
    // 光射出來，兩個並排
    s.classList.remove('cpAsking'); s.classList.add('cpShine'); title(s, '打開了！', ''); pc.innerHTML = cap(gap, { face: 'wow' }); F.snd(r.ok ? 'crown' : 'magic'); await F.wait(60); if (!s.isConnected) return; $('.tcap', pc).classList.add('split'); F.snd('cork'); F.snd('big'); var a = F.at(pc); F.burst(a[0], a[1], { n: r.ok ? 34 : 14, spread: 260, colors: ['#fff', '#ffd23e', '#ffe9a6', TINT[lv(gap)][0]] }); await ms(s, 330); if (!s.isConnected) return;
    var two = el('<div class="cpTwo"><figure><i>' + Pad.svg(c.duo ? r.ink2 : c.ink, { width: 5, color: c.duo ? '#2563c9' : '#33384a' }) + '</i><figcaption>' + (c.duo ? '今天的你' : days + ' 天前的你') + '</figcaption></figure><figure class="nw"><i>' + Pad.svg(r.ink, { width: 5, color: '#2563c9' }) + '</i><figcaption>今天的你</figcaption></figure></div>'); if (num) two.classList.add('cpNum'); s.appendChild(two);
    $$('figure', two).forEach(function (f, n) { var q = f.getBoundingClientRect(), x = a[0] - q.left - q.width / 2, y = a[1] - q.top - q.height / 2; G.anim(f, [{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.1) rotate(-200deg)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.06)', opacity: 1, offset: 0.75 }, { transform: 'none' }], { duration: 440, delay: n * 220, fill: 'backwards', easing: 'ease-out' }); setTimeout(function () { F.snd(n ? 'up' : 'magic'); }, n * 220); }); await ms(s, 760); if (!s.isConnected) return;
    title(s, r.ok ? r.hint ? '看了提示，就想起來了！' : c.g ? '你猜「會」，真的會！' : '你猜「不太確定」，結果你會！' : c.g ? '你猜「會」，這次差一點點' : '你猜「不太確定」，猜得真準', ''); $('.cpT', s).classList.add('cpBig'); if (r.ok) F.snd('win'); var bm = $('.cpBtm', s), wr2 = r.ok && c.art && o && !num, bt;
    if (r.ok) { pc.insertAdjacentHTML('beforeend', '<span class="cpRk">' + rock(rk) + '</span>'); G.anim($('.cpRk', pc), [{ transform: 'translate(-50%,40px) scale(.2)' }, { transform: 'translate(-50%,-70%) scale(1.2)', offset: 0.7 }, { transform: 'translate(-50%,-50%)' }], { duration: 420, easing: 'ease-out' }); }
    bm.innerHTML = '<p>' + (r.ok ? '你記得 <b>' + days + ' 天</b>了' : '剛剛已經想起來了。<br>再睡 3 天，不會不見') + '</p>' + (wr2 ? '<div class="cpOn2"><b>你畫的圖，要做成……</b><span>' + [['cape', '披風'], ['shield', '盾牌']].map(function (z) { rk.on = z[0]; return '<button type="button" class="yes" data-on="' + z[0] + '"><i>' + G.spr(o, { mood: 'happy', still: true, nick: null, bare: 1 }) + '</i>' + z[1] + '</button>'; }).join('') + '</span></div>' : '<button type="button" class="btn big yes">' + (r.ok ? '抱著石頭回桌上' : '再埋回去') + '</button>'); if (wr2) { rk.on = 'cape'; G.save(); }
    bt = await wait(s, function (end) { $$('button', bm).forEach(function (b) { b.onclick = function () { end(b); }; }); }); if (!bt) return; if (bt.getAttribute('data-on')) { rk.on = bt.getAttribute('data-on'); G.save(); F.snd('stamp'); F.bump(bt, 1.2); await ms(s, 260); } bm.innerHTML = ''; two.classList.add('cpBye');
    if (r.ok) { F.snd('coin'); s.classList.remove('cpShine'); fresh = c.id; }
    else { pc.innerHTML = cap(3); title(s, '3 天後再見！', ''); s.classList.remove('cpUp', 'cpPop', 'cpShine'); s.classList.add('cpIn'); s.style.setProperty('--fil', 0); await ms(s, 240); if (!s.isConnected) return; thud(260, 1); await cover(s, GAP[0]); fresh = 'new'; if (!s.isConnected) return; await ms(s, 700, true); }
    if (G.phase === 'home') G.home(); await F.wait(F.calm ? 20 : 140); shutS(s);
  }
  function who(c) { return G.crew.team[c.tk] || c.c && G.crew.team['c:' + c.c] || G.team().filter(function (x) { return x.id === c.id; })[0] || null; }
  /* 寫對了：記進每日複習，隊員今天就醒著，不會再睡、也不會還被綁著 */
  function learn(c, ink, days, hint) {
    var st = G.st, d = now(), it = quiz(c, 1).it, o = who(c), r = st.cards[c.id], N = G.night; if (it.card && !(hint && r && r.due > d)) { P.record(st, it, hint ? 'hard' : 'ok', false, d); SRS.save(st); } wake({ id: c.id, c: c.c }); if (!o) return; if (window.Evo && Evo.far) Evo.far(o, days);
    if (c.k !== 'num' && o.kd === 'han' && ink) o.ink = ink; o.last = o.wk = d; if (st.cards[c.id]) o.lv = Math.max(o.lv, Math.min(6, st.cards[c.id].b)); if (N && N.v && N.v.k === o.k) N.v = null;
  }

  /* =================================================================
     首頁：土盆、小芽、石頭堆、抱著空膠囊的隊長
     ================================================================= */
  var fresh = '', inv = false;
  function stage(c, d) { var k = (d - c.d) / Math.max(1, c.due - c.d); return k <= 0 ? 0 : k < 0.5 ? 1 : 2; }
  function invited(x) { return x.did.length > 0 && !x.half && C.d !== now() && !ripe(now()) && C.list.length < MAX && cands().length > 0; }
  function msgR(c, d) { return (d - c.d) + ' 天前你埋了一' + (c.k === 'num' ? '題' : c.duo ? '對字' : '個字') + '，<br>今天可以挖了！'; }
  G.capStay = function () { return hug; }; // app.js 的桌子會問：隊長是不是要站在最右邊（土盆旁邊）不要走動
  var seat0 = G.seat; G.seat = function () { var r = seat0 && seat0(), c; if (r && G.phase === 'home') { c = ripe(now()); if (c && !half()) r.hi = '你看，它長大了！'; else if (inv && C.iv !== now()) r.hi = '這顆膠囊是空的，<br>要埋一個字嗎？'; } return r; };
  G.on('plan', function (x) {
    var c = ripe(now()), d = now(), o; inv = invited(x); hug = inv; document.body.classList.toggle('cpOn', !!(C.list.length || inv || Object.keys(C.rocks).length)); document.body.classList.toggle('cpDay', !!c && !x.half);
    if (c && !x.half) x.hi = x.small ? '' : '你看，它長大了！'; else if (inv && C.iv !== d) x.hi = '這顆膠囊是空的，<br>要埋一個字嗎？'; if (inv && C.iv !== d) setTimeout(function () { C.iv = d; G.save(); }, 1500); // 一天只問一次
    o = C.sk && C.sk.d === d && G.crew.team[C.sk.k]; if (o && !G.buried(o)) { x.naps = x.naps.filter(function (z) { return z !== o; }); x.up = [o].concat(x.up.filter(function (z) { return z !== o; })); } // 今天挖出來的站第一個，抱著他的石頭
  });
  G.on('home', function (x) {
    var fl = $('.floor', x.app), d = now(), c = ripe(d), go = c && !x.half, l = C.list.slice().sort(function (a, b) { return a.due - b.due || a.d - b.d; }), rk = stones(), po, sp, at = 0, sh; if (!fl || !(l.length || rk.length || inv)) return; if (c) l = [c].concat(l.filter(function (z) { return z !== c; }));
    sh = l.slice(0, 3); po = el('<div class="cpPot' + (go ? ' cpRipe' : '') + (inv ? ' cpInv' : '') + '"><button type="button" class="cpSpr" aria-label="' + (go ? '發光的小芽，今天可以挖了' : inv ? '土裡有一個洞，可以埋一個字' : l.length ? '土裡的小芽' : '土盆') + '"><i class="cpGl"></i>' + tub(inv) + sh.map(function (z, i) { return '<span class="cpS1 cpN' + i + '">' + sprout(z === c && go ? 3 : z.due <= d ? 2 : stage(z, d)) + '</span>'; }).join('') + '</button>' + (rk.length ? '<button type="button" class="cpPile" aria-label="我的記得石，' + rk.length + ' 顆">' + rk.slice(0, 3).map(rock).join('') + '</button>' : '') + '</div>'); fl.appendChild(po); sp = $('.cpSpr', po);
    sp.onclick = function () { tap(sp); };
    function tap(w) {
      if (go) return open(c); if (inv && w === sp) return bury(); F.snd('squeak'); if (!l.length) return G.sayAt(w, '今天的考卷寫完，<br>就可以埋一個字。', 1700); if (c) return G.sayAt(w, '先把考卷寫完，<br>我等你。', 1700);
      var z = l[at++ % l.length], e = w !== sp ? w : $$('.cpS1', po)[(at - 1) % l.length] || sp; G.anim(e, [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 320 }); G.sayAt(w, z.due <= d ? '我也長大了，<br>明天換我！' : '再睡 ' + (z.due - d) + ' 天', 1500);
    }
    if (rk.length) $('.cpPile', po).onclick = shelf;
    /* 手機上有信的那天，桌子排在下面，第一眼看不到土盆：先讓一株小的從考卷的角落冒出來（左上、右上都站著字怪就算了） */
    if (l.length && po.getBoundingClientRect().bottom + window.scrollY > innerHeight) {
      var mi = el('<button type="button" class="cpMini' + (go ? ' cpMg' : '') + '" aria-label="' + sp.getAttribute('aria-label') + '">' + sprout(go ? 3 : Math.max(1, stage(l[0], d))) + '</button>'), pg = $('.slip', x.app), hit = function () { var a = mi.getBoundingClientRect(); return $$('.cast > *, .logo', x.app).some(function (q) { var b = q.getBoundingClientRect(); return b.width > 0 && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top + 4; }); };
      if (pg) { pg.appendChild(mi); if (hit()) { mi.classList.add('cpMr'); if (hit()) mi.remove(); } mi.onclick = function () { tap(mi); }; }
    }
    if (inv) { var cp = $('.wk.capt', fl); if (cp) { cp.setAttribute('aria-label', '隊長抱著空膠囊，埋一個字'); cp.onclick = function () { bury(); }; } }
    if (fresh) { var nw = fresh === 'new' ? sp : $('.cpPile', po); fresh = ''; setTimeout(function () { if (!nw || !nw.isConnected) return; var a = F.at(nw); F.snd('coin'); F.burst(a[0], a[1], { n: 12, spread: 70, colors: ['#ffd23e', '#fff', '#8be06a'] }); F.bump(nw, 1.25); }, 420); }
    if (!go) return; /* 今天最重要的事就是它：「快要忘記」的名單、信先收著，挖出來再出現。四個科目留著，想先寫考卷也可以 */
    var sl = $('.slip', x.app), so = sl && $('.soon', sl), ld = $('.cast .env', x.app), b; if (so) so.remove(); if (ld) ld.remove(); if (!sl) return; sl.classList.remove('hs'); $('.story', sl).innerHTML = '<h2>' + msgR(c, d) + '</h2>';
    b = el('<button type="button" class="btn big wide cpGo">挖出來看看</button>'); $('.story', sl).insertAdjacentElement('afterend', b); b.onclick = function () { open(c); };
    (function knock() { setTimeout(function () { if (!po.isConnected) return; if (!document.hidden && !$('.pnBg') && !F.calm) { var a = F.at($('.cpS1', po)); F.burst(a[0], a[1], { n: 5, colors: ['#ffd23e', '#fff'], spread: 60, size: 8, up: 30 }); } knock(); }, 2600); })();
  });
  /* 石頭架：點石頭堆打開，一整排，每顆刻著自己寫的字 */
  function stones() { return Object.keys(C.rocks).map(function (k) { return Object.assign({ id: k }, C.rocks[k]); }).sort(function (a, b) { return b.n - a.n || b.d - a.d; }); }
  function shelf() {
    F.snd('magic'); var l = stones(), p = Sheet.panel({ cls: 'cpShelf', close: true, html: '<h3>我的記得石</h3><div class="cpRocks">' + l.slice(0, 40).map(function (r) { return '<button type="button" class="cpR1">' + rock(r) + '<b>記得 ' + r.n + ' 天</b></button>'; }).join('') + '</div>' }); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); });
    $$('.cpR1', p.body).forEach(function (b, i) { b.onclick = function () { var r = l[i], z = r.c && G.buried(r.c); F.snd('boing'); F.bump(b.firstChild, 1.2); G.sayAt(b, z ? '他又去土裡睡了，<br>先不給看。' : r.k === 'num' ? '這一題，過了 ' + r.n + ' 天<br>你還會算！' : '「' + r.c + '」<br>過了 ' + r.n + ' 天，你還會寫！', 1700); }; });
  }

  /* ---------- 名冊、字怪瓶：睡在土裡的，只看得到影子和注音 ---------- */
  G.on('roster', function (x) {
    if (!C.list.length || !x.book) return; var d = now();
    if (x.page === 'team') {
      var h = el('<div class="cpBed"><h2>睡在土裡<small>時間到了，自己把他挖出來</small></h2><div class="crews">' + C.list.map(function (c, i) { return '<button type="button" class="cpTm" data-c="' + i + '" aria-label="睡在土裡的隊員">' + cap(c.due - c.d) + '<b>' + (c.k === 'num' ? '算式' : c.t > 1 ? '？' : c.zy) + '</b></button>'; }).join('') + '</div></div>'), at = $('h2', x.book); if (at) x.book.insertBefore(h, at.parentNode === x.book ? at : x.book.firstChild); else x.book.appendChild(h);
      $$('.cpTm', h).forEach(function (b) { b.onclick = function () { var c = C.list[+b.getAttribute('data-c')]; F.snd('squeak'); G.sayAt(b, c.due <= d ? '我醒了！<br>在桌上等你挖。' : '呼……再睡 ' + (c.due - d) + ' 天。', 1500); }; });
    } else $$('[data-b]', x.book).forEach(function (b) { var k = b.getAttribute('data-b'); if (!G.buried(k)) return; b.setAttribute('aria-label', '睡在土裡'); b.innerHTML = '<i class="cpJar">' + cap(3) + '</i><b>睡在土裡</b>'; b.onclick = function () { F.snd('squeak'); G.sayAt(b, '還在土裡睡覺，<br>先不給看。', 1500); }; });
  });

  /* ---------- 收尾那一頁：先記下今天可以選哪幾個字；明天有東西可以挖，就說一聲 ---------- */
  G.on('end', function (x) {
    var d = now(), l, t = x.loot && $('.tomo', x.loot); if (C.d !== d && G.sh) { l = pickable(); if (l.length || !C.cd || C.cd.d !== d) C.cd = { d: d, l: l }; G.save(); }
    if (t && !ripe(d) && ripe(d + 1)) t.insertAdjacentHTML('beforeend', '<div class="cpEnd"><i>' + sprout(3) + '</i><p>土裡的小芽長好了，<br><b>明天可以挖。</b></p></div>');
  });
  window.Capsule = { data: C, open: function (c) { return open(c || ripe(now())); }, bury: bury, ripe: ripe, cands: cands, shelf: shelf, hot: hotOf, pic: pic, cap: cap };
})();
