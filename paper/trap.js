/* =====================================================================
   是誰在搞鬼（外掛）：數學會錯，常常是同一隻怪害的。認出是哪一隻、當場揪出來，訂正好就釘住，再到擂台上打牠（punch.js），打到關進瓶子。

   七隻（畫在 ART，每一隻身體都不一樣）
     borrow 借位鬼　carry 進位鼠　times 九九章魚　dot 小數點跳蚤　unit 單位烏鴉　half 半路蝸牛（少算一步）　copy 花眼貓頭鷹（看錯題目、抄錯數字）
   怎麼玩
     考卷    通緝令貼在分數左邊（中間留一塊給頭目探頭）。通緝中的那隻躲在一題裡，那一題有牠的腳印；沒有牠會躲的題目，就在擂台等
     批改    寫錯：牠從答案裡被揪出來，一句話說牠怎麼騙人（數字是這一題的），海報當場換成牠的臉、蓋上「抓到了」。認不出來就說等一下怎麼找，不亂猜
             腳印的題目寫對：扣牠一顆愛心。沒有腳印、可是有怪會躲的題目寫對：一張考卷說一次「想來騙你，被你擋掉了」
     訂正    那一題救回來，牠自動被釘住（不到 1 秒，不用另外寫）
     擂台    今天抓到的（沒有就是通緝中的）那一隻站在頭目旁邊，輪到牠的弱點題就換牠挨打，一次寫對扣一顆愛心
             考卷和擂台一起算，同一隻一天最多扣兩顆。三顆扣完，在擂台上關進瓶子；還有愛心就溜走，下次考卷再通緝牠
             關起來以後又被同一隻害到，牠就越獄，愛心回到三顆
     名冊    隊員那一頁最下面，給爸媽看的：最常踩到的陷阱、已經抓住的陷阱、擋掉幾次、最近一次錯在哪
   怎麼認（Trap.who）：把「忘記進位」「忘記借位」「九九差一格」……真的算一遍，算出來和孩子寫的一樣才算。一位一位的資料用 Vert.steps。
     Trap.who(q)     → { k 哪一隻, say 怎麼騙人, a, b 兩塊數字, chip 牠偷走的東西 }；null＝認不出來；undefined＝不是這種錯（沒寫、選擇題）
     Trap.calc(op, a, b, ans, as)   只看一個算式
     Trap.lurk(it)   → [會躲在這一題的]
   給擂台用的：Trap.pal() 今天誰站上去　Trap.left(k) 今天還能扣幾顆　Trap.hit(k) 扣一顆（扣到了才回 true）　Trap.jail(k) 關起來　Trap.facts() 今天背錯的九九 ['7×8']
   出題（只加卡，不改題目）：Game.first 多放一張通緝中的那隻會躲的卡，再補一題直式。清單多一個 tr＝要有哪個陷阱，P.item 會重出到有為止；清單會存進草稿，所以重新整理還是同一張考卷。
   存在 paperV1 的 trap = { want 通緝中的, m: { 哪一隻: { n 一共幾次, ds 哪幾天（最近 12 次）, hp 愛心, hd 哪天扣的, hn 那天扣了幾顆, lock 哪天關起來（0＝沒有）, esc 越獄幾次, bl 擋掉幾次, ex [題目, 寫成] } } }
   樣式在 trap.css。放在 vert.js、night.js、evolve.js、code.js 後面（Game.first 要包在最外面），punch.js 前面。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, P = window.Paper, F = window.FX, V = window.Vert, S = window.SRS, B = window.REVIEW_BANK, T = window.Trap = {}, $ = G.$, el = G.el, INK = '#2a1b3d';
  var D = G.store.trap = G.store.trap || { want: '', m: {} };
  var KIND = T.KIND = {
    borrow: { n: '借位鬼', t: '忘記借位', c: '#aeb9ff', does: '借了 1 就裝沒事' },
    carry: { n: '進位鼠', t: '忘記進位', c: '#f5a13b', does: '把進位的數藏進嘴巴' },
    times: { n: '九九章魚', t: '九九背錯', c: '#ee6aa7', does: '把九九乘法偷偷調包' },
    dot: { n: '小數點跳蚤', t: '小數點沒對齊', c: '#2fb59a', does: '抱著小數點亂跳' },
    unit: { n: '單位烏鴉', t: '漏寫或寫錯單位', c: '#4d74e0', does: '叼走答案後面的單位' },
    half: { n: '半路蝸牛', t: '少算一步', c: '#9ccb3f', does: '走到一半就說「到了」' },
    copy: { n: '花眼貓頭鷹', t: '看錯題目、抄錯數字', c: '#b07a4e', does: '讓你看錯、抄錯' }
  }, KEYS = Object.keys(KIND);

  /* ---------- 長相（viewBox 0 0 120 120）。mood：sly 偷笑、hit 被抓到、sad 關起來 ---------- */
  function pa(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4.4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function ci(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '"' : '') + '/>'; }
  function tx(t, x, y, z, f, r) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + z + '" font-weight="800" font-family="system-ui,sans-serif" fill="' + (f || INK) + '"' + (r ? ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"' : '') + '>' + t + '</text>'; }
  function eyes(a, b, y, r, m) {
    if (m === 'hit') return [a, b].map(function (x) { var k = r * 0.62; return pa('M' + (x - k) + ' ' + (y - k) + 'L' + (x + k) + ' ' + (y + k) + 'M' + (x + k) + ' ' + (y - k) + 'L' + (x - k) + ' ' + (y + k), 0, INK, 4.6); }).join('');
    var h = [a, b].map(function (x) { return ci(x, y, r, '#fff', INK, 3.6) + ci(x + (m === 'sad' ? 0 : 2), y + (m === 'sad' ? 3 : 1), r * 0.48, INK); }).join('');
    return h + (m === 'sad' ? pa('M' + (a - r) + ' ' + (y - r - 2) + 'l' + r * 1.5 + ' -5M' + (b + r) + ' ' + (y - r - 2) + 'l' + -r * 1.5 + ' -5', 0, INK, 4) + pa('M' + (b + r - 1) + ' ' + (y + r) + 'q6 9 0 11q-6 -2 0 -11', '#7fd0ff', INK, 2) : pa('M' + (a - r) + ' ' + (y - r - 4) + 'l' + r * 1.7 + ' 6M' + (b + r) + ' ' + (y - r - 4) + 'l' + -r * 1.7 + ' 6', 0, INK, 4.6));
  }
  function mouth(x, y, w, m) { return m === 'hit' ? '<ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="' + w * 0.36 + '" ry="' + w * 0.46 + '" fill="#7a1f3d" stroke="' + INK + '" stroke-width="3.6"/>' : m === 'sad' ? pa('M' + (x - w * 0.6) + ' ' + (y + 5) + 'q' + w * 0.6 + ' ' + -w * 0.7 + ' ' + w * 1.2 + ' 0', 0, INK, 4) : pa('M' + (x - w) + ' ' + y + 'q' + w + ' ' + w * 1.3 + ' ' + 2 * w + ' -3q-' + w + ' 5 -' + 2 * w + ' 3Z', '#fff', INK, 3.6); }
  var ART = {
    borrow: function (m, c, chip) { return pa('M60 8C30 8 20 34 20 58L14 110L30 100L42 113L56 101L70 113L84 101L102 110L98 58C98 32 88 8 60 8Z', c, INK) + pa('M34 38C37 27 43 21 50 18', 0, '#fff', 6, ' opacity=".7"') + eyes(48, 74, 46, 10, m) + mouth(61, 66, 12, m) + (chip === '' ? '' : pa('M98 66q15 -2 13 14', 0, INK, 12) + pa('M98 66q15 -2 13 14', 0, c, 5) + '<g transform="rotate(12 104 92)">' + pa('M92 78h24v28h-24Z', '#fff', INK, 3.4) + tx(chip || '1', 104, 101, 25, '#e5383b') + '</g>'); },
    carry: function (m, c, chip) { return ci(30, 24, 15, c, INK) + ci(90, 24, 15, c, INK) + ci(30, 25, 7, '#ffd9c2') + ci(90, 25, 7, '#ffd9c2') + pa('M60 14C36 14 28 32 24 48C2 50 0 84 22 90C24 106 38 112 60 112C82 112 96 106 98 90C120 84 118 50 96 48C92 32 84 14 60 14Z', c, INK) + '<ellipse cx="60" cy="94" rx="24" ry="13" fill="#fff0d6"/>' + ci(20, 70, 9, '#ff9d8a') + ci(100, 70, 9, '#ff9d8a') + eyes(44, 76, 42, 9, m) + pa('M55 56h10l-5 6Z', '#7a3b1e', INK, 3) + (m === 'hit' || chip === '' ? mouth(60, 70, 10, 'hit') : pa('M44 66Q60 78 76 66L72 78Q60 84 48 78Z', '#7a1f3d', INK, 3.4) + '<g transform="rotate(-6 60 82)">' + pa('M50 66h20v25h-20Z', '#fff', INK, 3) + tx(chip || '1', 60, 86, 21, '#e5383b') + '</g>'); },
    times: function (m, c, chip) { return [['M34 78C10 82 8 104 20 108', 0], ['M46 86C34 96 34 110 44 114', 0], ['M74 86C86 96 86 110 76 114', 0], ['M86 78C110 82 112 104 100 108', 0]].map(function (l) { return pa(l[0], 0, INK, 17) + pa(l[0], 0, c, 9); }).join('') + pa('M60 6C28 6 16 34 24 62C28 84 44 92 60 92C76 92 92 84 96 62C104 34 92 6 60 6Z', c, INK) + ci(36, 30, 4.5, '#ffb7d6') + ci(84, 24, 6, '#ffb7d6') + ci(72, 16, 3.5, '#ffb7d6') + eyes(46, 74, 48, 11, m) + mouth(60, 70, 11, m) + '<g transform="rotate(-14 16 100)">' + pa('M3 88h26v25h-26Z', '#fff', INK, 3.2) + tx('7', 16, 108, 21, '#e5383b') + '</g><g transform="rotate(12 104 100)">' + pa('M91 88h26v25h-26Z', '#fff', INK, 3.2) + tx('8', 104, 108, 21, '#2563c9') + '</g>'; },
    dot: function (m, c, chip) { return pa('M34 82L14 92L30 100L12 112M80 82L102 92L86 100L106 112', 0, INK, 9) + pa('M34 82L14 92L30 100L12 112M80 82L102 92L86 100L106 112', 0, '#bff0e2', 3.6) + pa('M42 26C36 14 28 10 20 12M70 26C76 14 84 10 92 12', 0, INK, 5) + ci(20, 12, 5, c, INK, 3) + ci(92, 12, 5, c, INK, 3) + '<ellipse cx="56" cy="56" rx="35" ry="33" fill="' + c + '" stroke="' + INK + '" stroke-width="4.4"/>' + pa('M24 64q32 12 64 0M30 76q26 10 52 0', 0, '#1d8a74', 4) + eyes(43, 69, 46, 10, m) + mouth(56, 64, 9, m) + (chip === '' ? '' : ci(56, 96, 15, INK) + pa('M47 91q3 -7 9 -7', 0, '#fff', 3.6) + pa('M30 74Q32 92 43 95M82 74Q80 92 69 95', 0, INK, 6)); },
    unit: function (m, c, chip) { return pa('M22 62L2 52L6 72L0 82L24 80Z', c, INK) + pa('M40 104v12M34 117h14M62 104v12M56 117h14', 0, '#f0a12b', 5) + pa('M66 12C40 10 18 34 18 66C18 92 36 106 58 106C82 106 94 88 92 62C92 30 86 14 66 12Z', c, INK) + pa('M30 58C36 82 56 90 70 82C62 100 34 98 30 58Z', '#2f4fae', INK, 3.6) + pa('M58 14L50 0L64 8L70 -2L74 14', c, INK, 4) + eyes(60, 80, 38, 9, m) + pa('M82 48L114 54L84 62Z', '#ffb32e', INK) + (chip === '' ? '' : pa('M104 56v12', 0, INK, 3) + '<g transform="rotate(8 102 80)">' + pa('M84 68h34v23h-34Z', '#fff7d6', INK, 3.4) + tx(chip || '元', 101, 86, (chip || '').length > 1 ? 14 : 18, '#e5383b') + '</g>'); },
    half: function (m, c, chip) { return pa('M8 108C4 96 16 90 30 92L84 92C88 74 84 60 92 50C104 44 116 56 112 70C108 92 104 108 84 110Z', c, INK) + pa('M94 52L90 32M106 52L112 34', 0, INK, 5) + ci(90, 30, 6, '#fff', INK, 3.4) + ci(112, 32, 6, '#fff', INK, 3.4) + (m === 'hit' ? pa('M87 27l6 6M93 27l-6 6M109 29l6 6M115 29l-6 6', 0, INK, 3) : ci(91, 32, 2.8, INK) + ci(113, 34, 2.8, INK) + (m === 'sly' ? pa('M83 26h14M105 28h14', c, INK, 4) : '')) + mouth(100, 70, 7, m) + ci(46, 62, 37, '#d98a4e', INK) + pa('M46 62c0 -9 13 -9 13 2c0 13 -24 14 -25 -3c0 -20 36 -22 37 2c0 26 -44 32 -50 2', 0, '#8a4a1f', 5) + '<g transform="rotate(-10 34 20)">' + pa('M34 34V8', 0, INK, 4.4) + pa('M34 4h36v19h-36Z', '#fff', INK, 3.4) + tx('到了', 52, 18, 14, '#e5383b') + '</g>'; },
    copy: function (m, c, chip) { return pa('M22 30L14 4L42 18M98 30L106 4L78 18', c, INK) + pa('M42 112v6M50 112v6M70 112v6M78 112v6', 0, '#f0a12b', 6) + pa('M60 14C30 14 16 36 16 66C16 96 34 112 60 112C86 112 104 96 104 66C104 36 90 14 60 14Z', c, INK) + '<ellipse cx="60" cy="88" rx="26" ry="20" fill="#f3dcbb"/>' + pa('M46 82l5 5l5 -5M64 82l5 5l5 -5M55 94l5 5l5 -5', 0, '#b07a4e', 3.4) + pa('M18 60C4 74 8 92 20 98M102 60C116 74 112 92 100 98', c, INK) + [36, 84].map(function (x) { return ci(x, 46, 20, '#e9f7ff', INK, 5) + (m === 'hit' ? pa('M' + (x - 8) + ' 38l16 16M' + (x + 8) + ' 38l-16 16', 0, INK, 4.6) : pa('M' + x + ' 46c0 -5 8 -4 7 2c-1 9 -15 8 -15 -3c0 -13 21 -14 22 1c1 14 -18 19 -26 9', 0, m === 'sad' ? '#7a8fb5' : '#6a4bd0', 3.6)); }).join('') + pa('M56 46h8', 0, INK, 5) + pa('M53 58h14l-7 13Z', '#ffb32e', INK, 3.6); },
    none: function () { return pa('M30 96C6 98 6 66 28 66C22 40 52 28 64 44C80 30 106 44 98 66C118 70 112 98 92 96Z', '#8d86a8', INK) + tx('？', 62, 86, 40, '#fff'); }
  };
  T.svg = function (k, m, o) { o = o || {}; return '<svg class="trp' + (o.cls ? ' ' + o.cls : '') + '" viewBox="-4 -8 128 132" aria-hidden="true">' + ART[k](m || 'sly', o.dark ? '#4a3f6b' : (KIND[k] || {}).c, o.chip) + '</svg>'; };
  T.paw = function (k) { // 腳印：每一隻的腳不一樣
    var c = (KIND[k] || {}).c || '#8d86a8', one = { borrow: pa('M8 26C6 12 26 8 26 22C26 30 20 28 18 32C14 28 8 32 8 26Z', c, INK, 3), carry: '<ellipse cx="17" cy="25" rx="8" ry="6.5" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>' + ci(7, 16, 3.6, c, INK, 2.4) + ci(17, 12, 3.6, c, INK, 2.4) + ci(27, 16, 3.6, c, INK, 2.4), times: ci(17, 20, 10, c, INK, 3) + ci(17, 20, 4, '#fff', INK, 2.4), dot: ci(17, 24, 6, INK) + pa('M5 14L12 18M29 14L22 18', 0, c, 4), unit: pa('M17 32V20M17 21L6 9M17 21V6M17 21L28 9', 0, INK, 7) + pa('M17 32V20M17 21L6 9M17 21V6M17 21L28 9', 0, c, 3), half: pa('M4 26Q12 14 18 22T31 16', 0, INK, 11) + pa('M4 26Q12 14 18 22T31 16', 0, c, 5.6), copy: pa('M10 30V14M17 30V9M24 30V14', 0, INK, 8) + pa('M10 30V14M17 30V9M24 30V14', 0, c, 4) }[k];
    return '<svg viewBox="0 0 62 46" aria-hidden="true"><g transform="translate(-1 8) rotate(-14 17 20)">' + one + '</g><g transform="translate(28 -1) rotate(12 17 20)">' + one + '</g></svg>';
  };
  function heart(c, f) { return '<svg class="tpHp' + c + '" viewBox="0 0 30 28" aria-hidden="true">' + pa('M15 25C5 17 2 13 2 8.500A6.500 6.500 0 0 1 15 7A6.500 6.500 0 0 1 28 8.500C28 13 25 17 15 25Z', f, INK, 3) + '</svg>'; }
  function hearts(n, pop) { var h = '', i; for (i = 0; i < 3; i++) h += i < n ? heart('', '#f0343c') : i === n && pop ? '<span>' + heart(' off', '#d8cba6') + heart(' pop', '#f0343c') + '</span>' : heart(' off', '#d8cba6'); return '<span class="hps">' + h + '</span>'; } // pop：剛掉的那一顆飛走，底下留一顆空的

  /* ---------- 認人：一個算式 ---------- */
  function R(x) { return Math.round(x * 1e6) / 1e6; }
  function dl(x) { return (String(x).split('.')[1] || '').length; }
  function bare(x) { return String(x).replace('.', '').replace(/^0+/, ''); }
  function run(op, a, b) { return R(op === '＋' ? a + b : op === '－' ? a - b : op === '×' ? a * b : a / b); }
  function swaps(s) { s = String(s); var o = [], i; for (i = 0; i < s.length - 1; i++) if (s[i] !== s[i + 1] && s[i] !== '.' && s[i + 1] !== '.' && !(i === 0 && s[1] === '0')) o.push(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)); return o; }
  function got(k, say, o) { return Object.assign({ k: k, say: say }, o || {}); }
  function nm(cols, i) { return cols[i] ? cols[i].name : '前一位'; }
  /* 加、減：一位一位，哪幾位忘了進（借）。strict：只認「忘記」，不認「多進」 */
  function plus(a, b, as, strict) {
    var o = V.steps({ op: '＋', a: String(a), b: String(b), ans: String(R(+a + +b)) }, ''), c = o.cols, d = o.d, K = Math.pow(10, d), df = Math.round(as * K) - Math.round((+a + +b) * K), up = [], i, j, s; if (dl(as) > d) return null;
    c.forEach(function (x, n) { if (x.up) up.push(n); }); for (s = 1; s < 1 << up.length; s++) { var t = 0, f = -1; for (j = 0; j < up.length; j++) if (s >> j & 1) { t -= Math.pow(10, up[j] + 1); if (f < 0) f = up[j]; } if (t === df) { i = f; var m = c[i].hint.match(/＝ (\d+)/); return got('carry', c[i].name + '算出 <b>' + (m ? m[1] : 10 + c[i].d) + '</b>，要進 1 到' + nm(c, i + 1) + '。<br>牠把那個 <b>1</b> 藏起來，你就忘了加。', { a: nm(c, i + 1), b: c[i].name, chip: '1' }); } }
    if (!strict) for (i = 0; i < c.length - 1; i++) if (!c[i].up && df === Math.pow(10, i + 1)) return got('carry', c[i].name + '是 <b>' + c[i].sub + '</b>，沒有滿 10。<br>牠騙你多進了 <b>1</b> 到' + nm(c, i + 1) + '。', { a: nm(c, i + 1), b: c[i].name, chip: '1' });
    return null;
  }
  function minus(a, b, as) {
    var o = V.steps({ op: '－', a: String(a), b: String(b), ans: String(R(a - b)) }, ''), c = o.cols, d = o.d, K = Math.pow(10, d), df = Math.round(as * K) - Math.round(R(a - b) * K), up = [], i, j, s, mode; if (dl(as) > d) return null; c.forEach(function (x, n) { if (x.up) up.push(n); });
    var X = Math.round(a * K), Y = Math.round(b * K), want = Math.round(as * K); // mode 0：借了，前一位忘了變小；mode 1：不夠減就反過來減
    for (s = 1; s < 1 << up.length; s++) for (mode = 0; mode < 2; mode++) {
      var t = 0, f = -1, low = 0; for (i = 0; i < c.length; i++) { var u = Math.pow(10, i), x = Math.floor(X / u) % 10 - low, y = Math.floor(Y / u) % 10, hit = up.indexOf(i) >= 0 && s >> up.indexOf(i) & 1; low = 0; if (x >= y) t += (x - y) * u; else if (hit && mode) t += (y - x) * u; else { t += (x + 10 - y) * u; low = hit ? 0 : 1; } if (hit && f < 0) f = i; } if (t !== want) continue;
      var p = c[f].sub, q = nm(c, f + 1), w = { a: q, b: c[f].name, chip: '1' };
      return got('borrow', mode ? c[f].name + ' <b>' + p + '</b> 不夠減，要先借 1。<br>牠騙你<b>反過來減</b>。' : c[f].name + '跟' + q + '借了 <b>1</b>。<br>牠把這件事藏起來，' + q + '就<b>忘了變小</b>。', w);
    }
    for (i = 0; i < c.length - 1; i++) if (!c[i].up && df === -Math.pow(10, i + 1)) return got('borrow', c[i].name + ' <b>' + c[i].sub + '</b> 夠減，不用借。<br>牠騙你把' + nm(c, i + 1) + '多減了 <b>1</b>。', { a: nm(c, i + 1), b: c[i].name, chip: '1' });
    return null;
  }
  /* a × 一位數，忘記進位的每一種（忘一次、每次都忘……），真的一位一位算出來 → [{ v 會寫成, i 第一次忘在第幾位, up 忘了多少 }] */
  function rows(a, d) {
    var x = String(a).split('').reverse().map(Number), n = x.length, o = [], m, i, c, t, v, f, u; for (m = 1; m < 1 << (n - 1); m++) { c = v = 0; f = -1; for (i = 0; i < n; i++) { t = x[i] * d + c; if (i === n - 1) { v += t * Math.pow(10, i); break; } v += t % 10 * Math.pow(10, i); c = Math.floor(t / 10); if (m >> i & 1) { if (!c) { v = NaN; break; } if (f < 0) { f = i; u = c; } c = 0; } } if (v === v) o.push({ v: v, i: f, up: u }); }
    return o;
  }
  function mul1(a, b, as, strict) { // 乘以一位數
    a = String(a); if (dl(as) || as <= 0) return null; var o = V.steps({ op: '×', a: a, b: String(b), ans: String(a * b) }, ''), c = o.cols, n = a.length, df = as - a * b, i, r = rows(a, b).filter(function (z) { return z.v === as; })[0];
    if (r) return got('carry', c[r.i].name + '要進 <b>' + r.up + '</b> 到' + nm(c, r.i + 1) + '。<br>牠把 ' + r.up + ' 塞進嘴巴，你就忘了加。', { a: nm(c, r.i + 1), b: c[r.i].name, chip: String(r.up) });
    for (var z = 0; z < (strict ? 1 : 2); z++) for (i = 0; i < n; i++) {
      var u = Math.pow(10, i), x = +a[n - 1 - i], e = df / u, q = x * b + e; if (df % u || !x || q <= 0 || q > 90) continue; var near = x > 1 && b > 1 && (Math.abs(e) === x || Math.abs(e) === b), small = Math.abs(e) <= 2, inn = i ? c[i - 1].up : 0; // inn：後面進來多少
      if (z ? !near && small && !inn : near) return got('times', '<b>' + x + ' × ' + b + '</b> 被牠調包，<br>變成 <b>' + q + '</b> 了。', { a: String(x), b: String(b), sign: '×', chip: String(q), f: [x, b] });
      if (z && small && inn) return got('carry', x + ' × ' + b + ' ＝ ' + x * b + '，還要加進來的 <b>' + inn + '</b>。<br>牠在這裡搗蛋，加起來就歪掉了。', { a: c[i].name, b: nm(c, i - 1), chip: String(inn) });
    }
    return null;
  }
  /* 乘以兩位數：先認只錯一個地方的，再認兩層都錯的（每一層都忘記進位、第二層忘了往左移一格） */
  function mul2(a, b, as) {
    var u = b % 10, t = Math.floor(b / 10), p1 = a * u, p2 = a * t * 10, r, z = null, A, C; if (dl(as)) return null; if (u && (as === p2 || as === p2 / 10)) return got('half', '只乘了十位的 ' + t + '。<br>個位的 <b>' + u + '</b> 還沒乘，牠就說「到了」。', { a: '× ' + t + '0', b: '', chip: '× ' + u + ' 呢？' }); if (u && as === p1) return got('half', '只乘了個位的 ' + u + '。<br>十位的 <b>' + t + '</b> 還沒乘，牠就說「到了」。', { a: '× ' + u, b: '', chip: '× ' + t + '0 呢？' });
    if (as === p1 + p2 / 10) return got('half', u ? '第二層乘的是 <b>' + t + '0</b>，要往左移一格。<br>牠懶得爬，你就忘了移。' : '乘的是 <b>' + t + '0</b>，不是 ' + t + '。<br>牠懶得爬最後一格，你就少寫一個 0。', { a: '× ' + t + '0', b: '', chip: '少 0' });
    r = u && plus(p1, p2, as, true); if (r) { r.say = '最後加起來的時候，' + r.say; return r; } r = u && mul1(a, u, as - p2, true) || (as - p1) % 10 === 0 && mul1(a, t, (as - p1) / 10, true); if (r || !u) return r || null;
    A = [{ v: p1 }].concat(rows(a, u)); C = [{ v: p2 / 10 }].concat(rows(a, t)); function each(f) { A.some(function (x) { return C.some(function (y) { return (x.up || y.up) && (z = f(x, y, x.up ? x : y) || null); }); }); return z; }
    function up(x, y, w, end) { var c = V.steps({ op: '×', a: String(a), b: String(w === x ? u : t), ans: String(a * (w === x ? u : t)) }, '').cols; return got('carry', a + ' × ' + (w === x ? u : t) + ' 的' + c[w.i].name + '，要進 <b>' + w.up + '</b>。<br>' + end, { a: nm(c, w.i + 1), b: c[w.i].name, chip: String(w.up) }); }
    return each(function (x, y, w) { return x.up && y.up && x.v + y.v * 10 === as && up(x, y, w, '兩層的進位，都被牠吃掉了！'); }) || each(function (x, y) { return x.v + y.v === as && got('half', '第二層乘的是 <b>' + t + '0</b>，要往左移一格。<br>牠懶得爬，你就忘了移。進位也要記得加。', { a: '× ' + t + '0', b: '', chip: '少 0' }); })
      || each(function (x, y, w) { return plus(x.v, y.v * 10, as, true) && up(x, y, w, '最後加起來也要進位，牠一路偷吃！'); }) || plus(p1, p2, as) || null;
  }
  function divide(a, b, ans, as, rem, rs) { // 商、餘數
    var o = V.steps({ op: '÷', a: String(a), b: String(b), ans: ans, rem: rem }, ''), L, i, r = rs === '' || rs == null ? NaN : +rs;
    if (r >= b && +as * b + r === +a) return got('half', '剩下 <b>' + r + '</b>，還夠再分給 ' + b + '。<br>牠就說「到了」。', { a: '剩 ' + r, b: '÷ ' + b, chip: '再分' });
    if (as === ans) { L = o.lines[o.lines.length - 1]; if (isNaN(r) || !L.t) return null; if (r >= b) return got('half', '剩下 <b>' + r + '</b>，比 ' + b + ' 還大。<br>牠騙你不用再檢查。', { a: '剩 ' + r, b: '÷ ' + b, chip: '檢查' }); return minus(L.cur, L.m, r) || (Math.abs(L.cur - r - L.m) === L.t ? got('times', '<b>' + b + ' × ' + L.t + '</b> 被牠調包，<br>變成 <b>' + (L.cur - r) + '</b> 了。', { a: String(b), b: String(L.t), sign: '×', chip: String(L.cur - r), f: [b, L.t] }) : null); }
    if (as.length === ans.length - 1) for (i = 0; i < ans.length; i++) if (ans[i] === '0' && ans.slice(0, i) + ans.slice(i + 1) === as) { L = o.lines[i]; return got('half', '<b>' + L.cur + '</b> 不夠分給 ' + b + '，商也要寫 0。<br>牠騙你跳過這一步。', { a: L.cur, b: '÷ ' + b, chip: '0' }); }
    if (as.length !== ans.length) return null; for (i = 0; i < ans.length && as[i] === ans[i]; i++); L = o.lines[i]; var t = +as[i]; if (!L || Math.abs(t - L.t) > 2) return null;
    return got('times', t > L.t ? '<b>' + b + ' × ' + t + ' ＝ ' + b * t + '</b>，比 ' + L.cur + ' 大。<br>牠騙你塞得下。' : '商 ' + t + ' 還不夠大。<br><b>' + L.cur + '</b> 裡面，還放得下更多 ' + b + '。', { a: String(b), b: '？', sign: '×', chip: String(t), f: [b, L.t] });
  }
  T.calc = function (op, a, b, ans, as, rem, rs) {
    a = String(a); b = String(b); ans = String(ans); if (String(as).replace(/\D/g, '').length > ans.replace(/\D/g, '').length + 1) return null; /* 位數多兩位以上：亂寫的，不要拿去算給他看 */ var A = +a, C = +b, n = +as, i, r, l; if (op === '×' && b.length > a.length) { l = a; a = b; b = l; A = +a; C = +b; }
    if (op !== '÷') { l = ['＋', '－', '×'].filter(function (z) { return z !== op && (z !== '×' || C > 1 && C < 100) && (z === '－' ? R(Math.abs(A - C)) : run(z, A, C)) === n; })[0]; if (l) return got('copy', '題目是「<b>' + op + '</b>」，<br>牠讓你看成「<b>' + l + '</b>」了。', { a: a, b: b, sign: op, chip: l }); }
    if ((op === '＋' || op === '－') && dl(a) + dl(b)) {
      if (dl(a) !== dl(b)) { r = String(Math.abs(run(op, +a.replace('.', ''), +b.replace('.', '')))); if (bare(r).replace(/0+$/, '') === bare(as).replace(/0+$/, '') && n !== +ans) return got('dot', a + ' 和 ' + b + ' 的<b>尾巴</b>對齊了，<br>小數點卻沒有對齊。', { a: a, b: b, sign: op, chip: '．' }); }
      if (bare(as).replace(/0+$/, '') === bare(ans).replace(/0+$/, '')) return got('dot', '數字都算對了，<br>可是<b>小數點</b>被牠抱走，跳到別的地方。', { a: a, b: b, sign: op, chip: '．' });
    }
    r = op === '＋' ? plus(a, b, n) : op === '－' ? A >= C && minus(a, b, n) : op === '×' ? (dl(a) + dl(b) ? null : C < 10 ? mul1(A, C, n) : C < 100 ? mul2(A, C, n) : null) : rem !== undefined ? divide(A, C, ans, String(as), rem, rs) : null; if (r) return r;
    l = [a, b]; if (op !== '÷') for (i = 0; i < 2; i++) { r = swaps(l[i]).filter(function (z) { return run(op, i ? A : +z, i ? +z : C) === n; })[0]; if (r) return got('copy', '題目是 <b>' + l[i] + '</b>，<br>牠讓你看成 <b>' + r + '</b> 了。', { a: l[i], b: '', chip: r }); }
    return turned(ans, as);
  };
  function turned(ans, as) { return String(ans).length > 2 && swaps(ans).indexOf(String(as)) >= 0 ? got('copy', '算對了，可是抄到格子裡的時候，<br>有兩個數字<b>前後對調</b>了。', { a: '算好的', b: '格子裡', chip: '⇄' }) : null; }

  /* ---------- 一串算式 → 一步一步：[{ op, a, b, v, t }] ---------- */
  function norm(t) { return P.plain(t).replace(/&nbsp;|\s/g, '').replace(/＋/g, '+').replace(/－/g, '-').replace(/（/g, '(').replace(/）/g, ')'); }
  function nodes(t) {
    var i = 0, bad = false, out = []; function num() { if (t[i] === '(') { i++; var v = sum(); if (t[i++] !== ')') bad = true; return v; } var m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) { bad = true; return NaN; } i += m[0].length; return +m[0]; }
    function add(o, a, b) { o = { '+': '＋', '-': '－' }[o] || o; var v = run(o, a, b); out.push({ op: o, a: R(a), b: R(b), v: v }); return v; } function mul() { var v = num(), o; while (!bad && (t[i] === '×' || t[i] === '÷')) { o = t[i++]; v = add(o, v, num()); } return v; } function sum() { var v = mul(), o; while (!bad && (t[i] === '+' || t[i] === '-')) { o = t[i++]; v = add(o, v, mul()); } return v; }
    sum(); return bad || i < t.length ? [] : out;
  }
  function line(it) { if (it.expr) return it.expr.show ? norm(it.expr.show).split('＝')[0] : (it.expr.wants || [])[0] || ''; var m = /^([\d.+\-×÷()萬]+)＝？萬?$/.exec(norm(it.q)); return m ? m[1].replace(/萬/g, '') : ''; }
  T.nodes = function (it) { var l = line(it); return l ? nodes(l) : []; };
  function show(n) { return n.a + ' ' + n.op + ' ' + n.b; }
  function value(t) { var n = nodes(t); return n.length ? n[n.length - 1].v : NaN; }

  /* ---------- 認人：一題 ---------- */
  T.who = function (q) {
    var it = q.it, r = q.res, b = r && r.boxes; if (!it || it.type !== 'num' || !r || r.v === 'ok' || r.v === 'blank' || r.copy /* 自己抄錯的，沒有人在搞鬼 */) return; var i = it.boxes.findIndex(function (x, n) { return !x.isUnit && b[n].v !== 'ok'; });
    if (i < 0) { if (!it.unit || r.unitOk !== false) return; var u = it.boxes.map(function (x, n) { return !x.isUnit || b[n].v === 'blank' ? '' : b[n].v === 'ok' ? x.want : b[n].as || '？'; }).join(''); if (u === it.unit || u.indexOf('？') >= 0) u = ''; return got('unit', r.noUnit ? '答案後面的「<b>' + it.unit + '</b>」<br>被牠叼走了！' : '題目問的是幾「<b>' + it.unit + '</b>」。<br>' + (u ? '牠換成「' + u + '」了。' : '牠把單位弄亂了。'), { a: it.boxes[0].want, b: '', chip: !r.noUnit && u || it.unit }); }
    if (b[i].v === 'blank') return; var as = b[i].as, ans = it.boxes[i].want, v = V && V.parse(it), l = T.nodes(it), last = l[l.length - 1], w, x; if (b[i].v !== 'other' || !/^\d+(\.\d+)?$/.test(as || '')) return null; // 看不出寫了什麼數字，就不要猜
    if (v) return T.calc(v.op, v.a, v.b, v.ans, v.op === '÷' ? (b[0].v === 'ok' ? v.ans : b[0].as || '') : as, v.rem, v.op === '÷' ? (b[1].v === 'ok' ? v.rem : /^\d+$/.test(b[1].as || '') ? b[1].as : '') : undefined);
    if (last && it.boxes.filter(function (z) { return !z.isUnit; }).length === 1) {
      if (l.length > 1) { x = l.slice(0, -1).filter(function (n) { return n.v === +as; })[0]; if (x) return got('half', '算到 <b>' + show(x) + ' ＝ ' + x.v + '</b><br>牠就說「到了」。後面還有一步！', { a: '第一步', b: '第二步', chip: '到了' }); }
      var t = line(it); w = null; t.split('').some(function (c, n) { return /[+\-×÷]/.test(c) && ['+', '-', '×'].some(function (z) { if (z !== c && value(t.slice(0, n) + z + t.slice(n + 1)) === +as) { w = [c, z]; return true; } }); });
      if (w) { w = w.map(function (z) { return { '+': '＋', '-': '－' }[z] || z; }); return got('copy', '這裡要用「<b>' + w[0] + '</b>」，<br>牠讓你看成「<b>' + w[1] + '</b>」了。', { a: '題目', b: '算式', chip: w[1] }); }
      if (last.op !== '÷' && String(last.a).length < 9 && (last.op !== '×' || last.a < 1e5 && last.b < 1e5) && (last.op !== '－' || last.a >= last.b)) { x = T.calc(last.op, last.a, last.b, last.v, as); if (x) { if (x.k !== 'copy' || !x.sign) x.say = '算 ' + show(last) + ' 的時候，<br>' + x.say.replace('<br>', ''); return x; } }
    }
    if (i === 0 && /\./.test(ans) && bare(as).replace(/0+$/, '') === bare(ans).replace(/0+$/, '')) return got('dot', '數字都對，<br>可是<b>小數點</b>被牠抱走，跳到別的地方。', { a: '', b: '', chip: '．' });
    w = it.dg && it.dg(it.boxes.filter(function (z) { return !z.isUnit; }).map(function (z, n) { return +(b[n].v === 'ok' ? z.want : b[n].as || NaN); })) || ''; if (/看清楚|題目問/.test(w)) return got('copy', w, { a: '題目', b: '答案', chip: '？' });
    return turned(ans, as);
  };
  /* 這一題，誰會躲在裡面 */
  T.lurk = function (it) {
    var o = [], v; if (!it || it.type !== 'num') return o; function add(k) { if (o.indexOf(k) < 0) o.push(k); }
    T.nodes(it).forEach(function (n) {
      if (n.op === '×' || n.op === '÷') add('times'); if (n.op === '÷') return; if ((n.op === '＋' || n.op === '－') && (dl(n.a) || dl(n.b))) add('dot'); if (n.op === '－' && n.a < n.b) return; var a = String(n.a), b = String(n.b), l; if (n.op === '×') { if (b.length > a.length) l = a, a = b, b = l; if (b.length > 2 || a.length < b.length || dl(a) + dl(b)) return; if (b.length > 1) { add('carry'); return; } }
      l = V.steps({ op: n.op, a: a, b: b, ans: String(n.v) }, '').cols; if (l.some(function (c, i) { return c.up && l[i + 1] && (n.op !== '×' || i < a.length - 1); })) add(n.op === '－' ? 'borrow' : 'carry');
    });
    v = V.parse(it); if (v && v.op === '÷') { add('times'); if (v.ans.length > 1) add('half'); } if (it.unit) add('unit'); if (it.expr && T.nodes(it).length > 1) add('half'); if (it.expr || v && (v.op === '＋' || v.op === '－')) add('copy'); return o;
  };

  /* ---------- 紀錄 ---------- */
  function rec(k) { return D.m[k] = D.m[k] || { n: 0, ds: [], hp: 3, lock: 0, esc: 0, ex: null }; }
  function often(k) { var t = D.m[k]; return t ? t.ds.filter(function (d) { return G.today - d < 21; }).length * 10 + t.n + (k === D.want ? 5 : 0) : 0; }
  function pick() { D.want = KEYS.filter(function (k) { return D.m[k] && D.m[k].n && !D.m[k].lock; }).sort(function (a, b) { return often(b) - often(a); })[0] || ''; return D.want; }
  T.data = D; T.rec = rec; T.hearts = hearts; T.sync = function () { if (G.cur && G.cur.tp && G.sh) paint(); }; /* 擂台上扣的愛心，考卷上那張通緝單馬上跟著變（punch.js 叫的） */
  /* 愛心：考卷和擂台一起算，同一隻一天最多扣兩顆 */
  T.left = function (k) { var t = rec(k); return t.lock ? 0 : Math.max(0, Math.min(t.hp, 2 - (t.hd === G.today ? t.hn : 0))); };
  T.hit = function (k) { var t = rec(k); if (!T.left(k)) return false; if (t.hd !== G.today) { t.hd = G.today; t.hn = 0; } t.hn++; t.hp--; G.save(); return true; };
  T.jail = function (k) { var t = rec(k); t.lock = G.today; t.hp = 0; pick(); G.save(); };
  /* 今天誰站上擂台：愛心已經扣完、等著關的 → 今天抓到的 → 通緝中的。今天扣滿兩顆的不上場 */
  T.pal = function () {
    var c = G.cur, tp = c && c.tp || { met: {} }, w = D.want && !rec(D.want).lock ? D.want : '', l; if (w && rec(w).hp <= 0) return tp.pal = w;
    l = Object.keys(tp.met).sort(function (a, b) { return tp.met[b] - tp.met[a] || often(b) - often(a); }).concat(w || []).filter(function (k) { return rec(k).hp <= 0 || T.left(k) > 0; }); return tp.pal = l[0] || '';
  };
  T.facts = function () { return (G.cur && G.cur.tp && G.cur.tp.f || []).slice(); };
  T.met = function () { return Object.keys(G.cur && G.cur.tp && G.cur.tp.met || {}); };

  /* ---------- 出題：通緝中的那隻至少有一題，直式至少兩題 ---------- */
  var CARDS = { borrow: ['ma:addsub', 'ma:decSub'], carry: ['ma:mul41', 'ma:addsub', 'ma:mul22', 'ma:decAdd'], times: ['ma:mul41', 'ma:div41', 'ma:mul22', 'ma:div32'], dot: ['ma:decSub', 'ma:decAdd'], unit: ['ma:decWord', 'ma:ordWord', 'ma:decWord2', 'ma:ordTimes', 'ma:triEqui'], half: ['ma:ordWord', 'ma:ordSale', 'ma:priceCalc', 'ma:ordReverse', 'ma:ordUnitPrice', 'ma8:bambooOverlap', 'ma:mul22'], copy: ['ma:addsub', 'ma:decWord', 'ma:ordWord'] };
  function cardFor(k, no) { var l = CARDS[k].map(G.bankCard).filter(function (c) { return c && no.indexOf(c.id) < 0 && S.unitOn(G.st, c.u, c.later); }); l.sort(function (a, b) { return ((G.st.cards[a.id] || {}).last || 0) - ((G.st.cards[b.id] || {}).last || 0); }); return l[0]; }
  var first = G.first; G.first = function (s, l) {
    if (first) l = first(s, l); if (s !== 'ma') return l; l = l.slice(); var used = l.map(function (x) { return x.id; }), top = [], n = 0;
    function put(k) { var had = l.filter(function (x) { return CARDS[k].indexOf(x.id) >= 0 && !x.tr; })[0], c; if (had) { had.tr = k; l.splice(l.indexOf(had), 1); top.push(had); return; } c = cardFor(k, used); if (c) { used.push(c.id); top.push({ id: c.id, as: 'num', tr: k }); } }
    if (D.want) put(D.want); var ks = ['borrow', 'carry', 'dot', 'times'].filter(function (k) { return k !== D.want; }), at = G.store.hist.length; while (top.filter(function (x) { return /addsub|mul|div|decAdd|decSub/.test(x.id); }).length < 2 && n < 4) put(ks[(at + n++) % ks.length]); return top.concat(l);
  };
  var item = P.item; P.item = function (c, t) { var it = item.apply(P, arguments), f = it && it.type === 'num' && (P.first || []).filter(function (x) { return x.id === c.id && x.tr; })[0], n = 0; while (f && T.lurk(it).indexOf(f.tr) < 0 && n++ < 40) it = item.apply(P, arguments) || it; return it; }; // 同一個種子會重出一樣的次數，還原草稿不會變

  /* ---------- 海報：通緝中 → 抓到了 → 釘住了 ---------- */
  var NAIL = '<svg class="tpNl" viewBox="0 0 40 56" aria-hidden="true">' + pa('M20 30V54', 0, INK, 5) + pa('M8 30H32L28 20V10H12V20Z', '#e5383b', INK, 3.6) + pa('M10 9H30', 0, INK, 7) + pa('M16 13V21', 0, '#ffb3ad', 3) + '</svg>';
  /* o：got [今天抓到的]、pin {已經釘住的}、no 擋掉的那一隻、at 最下面那行字、pop 剛剛少掉一顆愛心 */
  function poster(k, o) {
    o = o || {}; var g = o.got || [], l = g.length ? g.slice(-3) : o.no ? [o.no] : [k || 'none'], i = KIND[g.length ? g[g.length - 1] : o.no || k], own = g.length ? g.length < 2 && g[0] : k;
    return '<div class="wantd' + (g.length || o.no ? ' got' : k ? '' : ' who') + '" style="--c:' + (i ? i.c : '#8d86a8') + '"><em>' + (g.length ? '就是牠！' : k ? '通緝' : '誰在搞鬼') + '</em><i class="n' + l.length + '">' + l.map(function (z) { return '<span>' + T.svg(z, g.length || o.no ? 'hit' : 'sly') + (o.pin && o.pin[z] ? NAIL : '') + '</span>'; }).join('') + '</i><b>' + (g.length > 1 ? '抓到 ' + g.length + ' 隻' : i ? i.n : '還沒抓到') + '</b>' + (own ? hearts(rec(own).hp, o.pop) : '') + (o.at || !g.length && !k && !o.no ? '<small>' + (o.at || '交卷就知道') + '</small>' : '') + (g.length || o.no ? '<u class="tpOk">' + (g.length ? '抓到了' : '擋掉了') + '</u>' : '') + '</div>';
  }
  function now(o) { var tp = G.cur.tp, m = Object.keys(tp.met); return poster(m.length ? '' : D.want, Object.assign({ got: m, pin: tp.pin, no: !m.length && !D.want ? tp.bl : '', at: !m.length && D.want ? tp.at : '' }, o)); }
  function paint(o) { var w = G.sh && $('.wbtn', G.sh.el); if (w) w.innerHTML = now(o); return w; }
  /* 看得到考卷上那張海報就在那裡演；捲走了，右上角補一張 */
  function board() { var w = G.sh && $('.wbtn', G.sh.el), r = w && w.getBoundingClientRect(), e; if (w && r.top > 56 && r.bottom < innerHeight) return w; G.$$('.tpHit').forEach(function (z) { z.remove(); }); e = el('<div class="tpHit">' + (w ? w.innerHTML : now()) + '</div>'); document.body.insertBefore(e, document.body.firstChild); return e; } /* 放在最前面，連擊的數字才會讓開（trap.css） */
  function drop(e, ms) { if (!e.classList.contains('tpHit')) return; setTimeout(function () { if (e.isConnected) G.anim(e, [{ opacity: 1 }, { opacity: 0, transform: 'translateX(60px)' }], { duration: 180 }).then(function () { e.remove(); }); }, ms); }
  function slam(e) { return G.anim(e, [{ transform: 'rotate(-14deg) scale(3)', opacity: 0 }, { transform: 'rotate(-14deg) scale(.9)', opacity: 1 }, { transform: 'rotate(-14deg)' }], { duration: 190, easing: 'ease-in' }).then(function () { F.snd('stamp'); }); }

  /* ---------- 寫考卷：通緝令和腳印（一開始就畫好，寫的時候不會動） ---------- */
  T.ready = function () { return !!(D.want && T.left(D.want) && G.sh && G.sh.q.some(function (q) { return T.lurk(q.it).indexOf(D.want) >= 0; })); }; /* 有腳印可以找，才輪得到牠 */
  G.on('write', function (x) {
    if (x.cur.s !== 'ma') return; if (window.Daily && Daily.turn('paper') !== 'trap') { if (!D.want || !D.m[D.want] || D.m[D.want].lock) pick(); x.cur.tp = { met: {}, pin: {}, f: [], bl: '', at: '擂台見！', bi: 999 }; return; } /* 今天不是找腳印，考卷上就沒有通緝令（算錯了，批改的時候照樣揪出來） */ if (!D.want || !D.m[D.want] || D.m[D.want].lock) pick(); var k = D.want, c = x.cur, h = $('.head', x.sh.el), l, p;
    var rest = k && !T.left(k); /* 同一天寫第二張，愛心已經少兩顆：今天不放腳印，也不說會少愛心 */ c.tp = { met: {}, pin: {}, f: [], bl: '', at: rest ? '明天再抓！' : '擂台見！' };
    if (k && !rest) x.sh.q.map(function (q) { return [q, T.lurk(q.it).indexOf(k) < 0 ? 9 : (c.f || []).some(function (f) { return f.id === q.it.id && f.tr === k; }) ? 0 : 1]; }).filter(function (z) { return z[1] < 9; }).sort(function (a, b) { return a[1] - b[1] || a[0].i - b[0].i; }).slice(0, 1).forEach(function (z) {
      var q = z[0], n = $('.no', q.el), e = el('<button type="button" class="paw" aria-label="' + KIND[k].n + '的腳印">' + T.paw(k) + '</button>'); q.paw = k; c.tp.at = '找腳印！'; n.classList.add('pawed'); n.appendChild(e); e.onclick = function () { if (G.phase !== 'write') return; F.snd('squeak'); G.sayAt(e, KIND[k].n + '躲在這一題！<br>' + { borrow: '借了以後，前一位要變小', carry: '進位的數，記得加', times: '九九想清楚再寫', dot: '小數點先對齊', unit: '答案後面要寫單位', half: '算完了，再看一次題目問什麼', copy: '數字和符號，再對一次題目' }[k], 2400); };
    });
    l = x.sh.q.filter(function (q) { return !q.paw && bait(q).length; }); c.tp.bi = l.length ? l[Math.floor(l.length / 2)].i : 999; // 從中間那一題開始，擋掉才說
    p = el('<button type="button" class="wbtn" aria-label="' + (k ? '通緝令：' + KIND[k].n : '誰在搞鬼') + '">' + now() + '</button>'); h.insertBefore(p, $('.scoreBox', h)); p.style.minHeight = p.offsetHeight + 'px'; /* 換成別張臉，考卷也不會跳 */ if (k) $('h1', h).appendChild(el('<span class="tpRule">' + (rest ? KIND[k].n + '今天少兩顆愛心了，明天再抓牠！' : c.tp.at === '擂台見！' ? KIND[k].n + '今天躲在最後的擂台！' : '有腳印的題目寫對，' + KIND[k].n + '少一顆愛心！') + '</span>'));
    p.onclick = function () { F.snd('boing'); G.sayAt(p, k ? KIND[k].n + '：' + KIND[k].does + '。<br>' + (rest ? '今天已經少兩顆愛心了，明天再抓牠！' : c.tp.at === '擂台見！' ? '在擂台上打中牠，就少一顆愛心！' : '腳印那一題寫對、擂台上打中牠，<br>都會少一顆愛心！') : '會算錯，常常是同一隻怪在搞鬼。<br>交卷就知道是誰！', 2600); };
  });
  function bait(q) { var l = T.lurk(q.it).filter(function (k) { return k !== D.want && k !== 'unit' && k !== 'copy'; }); return l.sort(function (a, b) { return often(b) - often(a) || KEYS.indexOf(a) - KEYS.indexOf(b); }); }

  /* ---------- 批改：當場現形，海報換成牠的臉 ---------- */
  function tapWait(e, ms) { return new Promise(function (ok) { var t = setTimeout(done, ms), v = setInterval(function () { if (G.cur && G.cur.hop) done(); }, 60); function done() { clearTimeout(t); clearInterval(v); ok(); } e.addEventListener('pointerdown', done); }); } // 按了「跳到分數」也算
  function gone(c) { return G.cur !== c || !G.sh; }
  function calm() { G.$$('.lvup').forEach(function (e) { e.style.display = 'none'; }); } // 一次只演一件事
  function pieces(w) { var s = w.sign; if (w.k === 'times') return '<span class="tpP"><b>' + w.a + ' × ' + (w.b === '？' ? '' : w.b + ' ＝') + '</b><i class="chip">' + w.chip + '</i></span>'; return '<span class="tpP">' + (w.a !== '' && w.a != null ? '<b>' + w.a + '</b>' : '') + '<u>' + (s && w.k !== 'copy' ? '<s>' + s + '</s>' : '') + '<i class="chip">' + w.chip + '</i></u>' + (w.b ? '<b>' + w.b + '</b>' : '') + '</span>'; }
  G.on('lost', async function (x) {
    var q = x.q, c = G.cur, w; if (!c || c.s !== 'ma' || !c.tp || P.mess(q.res.boxes[q.bad || 0], q.pads[q.bad || 0])) return; /* 亂塗的，不是被誰騙 */ w = T.who(q); if (w === undefined) return; var at = q.el.getBoundingClientRect(), bx = F.at((q.pads[q.bad || 0] || q.pads[0]).el), low = bx[1] < innerHeight * 0.46;
    /* 錯很多的時候，只揪出第一次遇到的（最多兩隻），其他的先記著，不要一直打斷 */ var brief = c.esQ && (!w || c.tp.met[w.k] || c.esBig); if (!w && (brief || c.hop)) return; if (w && c.esQ && !brief) c.esBig = 1;
    if (!w) { G.$$('.bub').forEach(function (b) { b.remove(); }); var g = el('<div class="tpNone" style="left:' + Math.max(118, Math.min(innerWidth - 118, bx[0])) + 'px;top:' + Math.max(190, bx[1] - 118) + 'px">' + T.svg('none') + '<b>這次抓不到是誰，<br>' + (V.parse(q.it) ? '等一下一位一位找！' : '等一下再算一次！') + '</b></div>'); document.body.appendChild(g); F.snd('huh'); await G.pace(c.tp.un ? 700 : 1100); c.tp.un = 1; g.remove(); return; }
    var k = w.k, t = rec(k), again = !!c.tp.met[k], old = t.n > 0, esc = !!t.lock; q.trap = w; if (w.f && w.f[0] < 10 && w.f[1] < 10) c.tp.f.push(Math.min(w.f[0], w.f[1]) + '×' + Math.max(w.f[0], w.f[1])); if (esc) { t.lock = 0; t.hp = 3; t.esc++; } t.n++; t.ds.push(G.today); t.ds = t.ds.slice(-12); t.ex = [P.plain(q.it.expr ? q.it.expr.show ? q.it.expr.show.split('＝')[0].trim() : '應用題' : q.it.q).replace(/&nbsp;/g, ' ').replace(/\s*＝\s*？.*$/, '').slice(0, 30), w.k === 'unit' ? '沒寫對單位' : '寫成 ' + (q.res.boxes[q.bad || 0].as || '')]; G.save(); if (brief || c.hop) { c.tp.met[k] = (c.tp.met[k] || 0) + 1; paint(); return; }
    G.$$('.bub,.tpBl').forEach(function (b) { b.remove(); }); var chip = w.chip.length < 3 ? w.chip : undefined;
    var e = el('<div class="tpNow' + (low ? ' low' : '') + '" style="--c:' + KIND[k].c + '"><div class="tpRays"></div><span class="mon1">' + T.svg(k, 'sly', { chip: chip }) + '</span><div class="tpT"><h3>' + (esc ? KIND[k].n + '越獄了！' : (again || old ? '又是你，' : '原來是你，') + KIND[k].n + '！') + '</h3>' + pieces(w) + '<p>' + w.say + '</p></div>' + (again ? '' : '<b class="tpGo">看懂了，繼續 ▸</b>') + '</div>'); document.body.appendChild(e);
    var m = $('.mon1', e), r = m.getBoundingClientRect(), dx = bx[0] - r.left - r.width / 2, dy = bx[1] - r.top - r.height / 2; if (esc) F.shake(e, 12); F.snd('swish');
    // 從答案裡被揪出來：先露一點點，再整隻拉出來
    await G.anim(m, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.12)' }, { transform: 'translate(' + dx + 'px,' + (dy - 14) + 'px) scale(.4) rotate(-14deg)', offset: 0.35 }, { transform: 'translate(' + dx + 'px,' + (dy + 4) + 'px) scale(.3) rotate(10deg)', offset: 0.5 }, { transform: 'translate(' + dx * 0.3 + 'px,' + (dy * 0.3 - 50) + 'px) scale(1.25) rotate(20deg)', offset: 0.8 }, { transform: 'none' }], { duration: c.fast ? 420 : 720, easing: 'ease-out' }); if (gone(c) || !e.isConnected) { e.remove(); return; }
    F.snd('hit'); var a = F.at(m); F.burst(a[0], a[1], { n: 14, spread: 130, colors: [KIND[k].c, '#fff', '#ffd23e'] }); m.innerHTML = T.svg(k, 'hit', { chip: chip }); F.shake(m, 8); var ch = $('.chip', e); if (ch) G.anim(ch, [{ transform: 'none' }, { transform: 'translateY(-16px) scale(1.5) rotate(-10deg)' }, { transform: 'none' }], { duration: 420 });
    if (!c.hop) c.fast = false; await tapWait(e, again ? 900 : 15000); /* 第一次抓到的，要給他看完，點一下才走 */ if (gone(c)) { e.remove(); return; }
    // 飛到海報上：換成牠的臉，蓋章
    var b = board(), f = $('.wantd i', b), z = m.offsetWidth, node = el('<div style="width:' + z + 'px">' + T.svg(k, 'hit') + '</div>'); a = F.at(m); G.anim(e, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 150 }).then(function () { e.remove(); }); F.snd('swish'); await F.fly(node, a, f, { ms: 260, arc: 40, spin: again ? 0 : 360, scale: 74 / z }); if (gone(c)) { b.classList.contains('tpHit') && b.remove(); return; }
    c.tp.met[k] = (c.tp.met[k] || 0) + 1; paint(); b.innerHTML = now(); F.shake(b, 6); drop(b, 1000); await Promise.all([slam($('.tpOk', b)), G.pace(520)]);
  });

  /* 腳印的題目寫對：扣一顆愛心。沒有腳印、可是有怪會躲的題目寫對：擋掉了（一張考卷說一次） */
  G.on('won', async function (x) {
    var q = x.q, k = q.paw, c = G.cur, e, b, t; if (!c || !c.tp || c.s !== 'ma') return;
    if (!k) {
      k = !c.tp.bl && q.i >= c.tp.bi && bait(q).filter(function (z) { return !c.tp.met[z]; })[0]; if (!k) return; t = rec(k); c.tp.bl = k; t.bl = (t.bl || 0) + 1; G.save(); paint(); G.$$('.tpHit').forEach(function (z) { z.remove(); });
      e = el('<div class="tpHit tpBl"><span class="mon1">' + T.svg(k, 'sly') + '</span><div class="tpSay"><b>' + KIND[k].n + '</b>想來騙你，<br>被你擋掉了！</div></div>'); document.body.insertBefore(e, document.body.firstChild); var m = $('.mon1', e); F.snd('squeak'); setTimeout(function () { if (!e.isConnected) return; m.innerHTML = T.svg(k, 'hit'); var a = F.at(m); F.snd('boing'); F.burst(a[0] - 30, a[1], { n: 10, colors: [KIND[k].c, '#fff', '#ffd23e'], spread: 80 }); G.anim(m, [{ transform: 'none' }, { transform: 'translateX(26px) rotate(28deg) scale(.86,1.1)' }, { transform: 'none' }], { duration: 300 }); }, F.calm ? 0 : 320); drop(e, 1900); await G.pace(700); return;
    }
    if (!T.hit(k)) return; c.tp.at = '擂台見！'; t = rec(k); var pw = $('.paw', q.el); if (pw) pw.classList.add('off'); F.snd('pop'); paint({ pop: true }); b = board(); b.innerHTML = now({ pop: true }); if (!c.tp.met[k]) $('.wantd i span', b).innerHTML = T.svg(k, 'hit');
    var say = !t.hp ? '愛心扣完了！<br>擂台上把牠關起來！' : k === 'unit' ? '單位寫對了，<br>牠沒得偷！' : k === 'half' ? '一步都沒少，<br>牠騙不到你！' : q.work && !q.work.empty() ? '直式寫清楚，<br>牠躲不住了！' : '沒有上當！'; setTimeout(function () { var h = $('.pop', b) || b, a; if (!h.isConnected) return; a = F.at(h); F.snd('hit'); F.burst(a[0], a[1], { n: 10, colors: ['#f0343c', '#ff9aa0', '#fff'], spread: 70 }); }, 240); F.shake(b, 8);
    if (b.classList.contains('tpHit')) b.appendChild(el('<div class="tpSay">' + say + '</div>')); else G.sayAt(b, say, 1400); drop(b, 1700); await G.pace(760);
  });

  /* ---------- 訂正好了：自動釘住（不到 1 秒，不用另外寫什麼） ---------- */
  G.on('saved', async function (x) {
    var q = x.q, w = q.trap, c = G.cur, k, e, m, a, f = $('.foot'), low = Math.min(innerHeight, f ? f.getBoundingClientRect().top : 9999) - 132; if (!w || !c || !c.tp || c.tp.pin[w.k]) return; k = w.k; c.tp.pin[k] = 1; calm(); a = F.at((q.pads[q.bad || 0] || q.pads[0]).el);
    var chip = w.chip.length < 3 ? w.chip : undefined; e = el('<div class="tpPin" style="left:' + Math.max(100, Math.min(innerWidth - 100, a[0])).toFixed(0) + 'px;top:' + Math.max(190, Math.min(low, a[1])).toFixed(0) + 'px"><span class="mon1">' + T.svg(k, 'sly', { chip: chip }) + '</span>' + NAIL + '<b>' + KIND[k].n + '，釘住了！</b></div>'); document.body.appendChild(e); m = $('.mon1', e); F.snd('squeak');
    G.anim(m, [{ transform: 'scale(.2)' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 190 }); await F.wait(F.calm ? 30 : 210); if (gone(c)) return e.remove(); await G.anim($('.tpNl', e), [{ transform: 'translate(70px,-170px) rotate(34deg) scale(2)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 140, easing: 'ease-in' });
    e.classList.add('in'); m.innerHTML = T.svg(k, 'hit', { chip: chip }); F.snd('stamp'); F.burst(a[0], a[1], { n: 12, colors: [KIND[k].c, '#ffd23e', '#fff'], spread: 110 }); G.anim(m, [{ transform: 'none' }, { transform: 'scale(1.2,.76)' }, { transform: 'none' }], { duration: 220 }); if (!gone(c)) paint(); await F.wait(F.calm ? 420 : 440); G.$$('.lvup').forEach(function (z) { z.remove(); }); /* 升級的牌子看過了，不用再等它，馬上進擂台 */ G.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 110 }).then(function () { e.remove(); });
  });

  /* ---------- 收尾：還在外面的，下次繼續通緝 ---------- */
  function settle() {
    var c = G.cur, k; if (!c || c.s !== 'ma' || !c.tp) return ''; k = c.tp.pal || ''; if (k && rec(k).hp <= 0 && !rec(k).lock) T.jail(k); /* 擂台按了「不打了」：愛心早就扣完，一樣關起來 */ if (k && !rec(k).lock) D.want = k; else if (!D.want || rec(D.want).lock) pick(); G.save(); return D.want || k;
  }
  /* 收尾「明天」那一塊的一行（punch.js 把它和下一場擂台排在一起） */
  T.next = function () { var k = settle(), t = k && rec(k); return !k ? '' : '<span class="tpTo"><i' + (t.lock ? ' class="in"' : '') + '>' + T.svg(k, t.lock ? 'sad' : 'sly') + '</i>' + (t.lock ? KIND[k].n + '，關進瓶子了！' : '數學通緝：<b>' + KIND[k].n + '</b>' + hearts(t.hp)) + '</span>'; };
  G.on('end', settle);

  /* ---------- 名冊最下面：給爸媽看的 ---------- */
  G.on('roster', function (x) {
    if (x.page !== 'team') return; var l = KEYS.filter(function (k) { return D.m[k] && D.m[k].n; }).sort(function (a, b) { return often(b) - often(a); }), run = l.filter(function (k) { return !D.m[k].lock; }), jar = l.filter(function (k) { return D.m[k].lock; }), no = KEYS.filter(function (k) { return D.m[k] && D.m[k].bl; });
    x.book.appendChild(el('<section class="tpBook"><h2>數學陷阱<small>會算錯，常常是同一隻在搞鬼</small></h2><div class="tpAll">' + KEYS.map(function (k) { var t = D.m[k], on = t && (t.n || t.bl); return '<span class="tpOne' + (on ? t.lock ? ' lock' : '' : ' no') + '" style="--c:' + KIND[k].c + '"><i>' + T.svg(k, on && t.lock ? 'sad' : 'sly', { dark: !on }) + '</i><b>' + (on ? KIND[k].n : '？？？') + '</b>' + (!on ? '<em>還沒遇到</em>' : t.lock ? '<em>關起來了</em>' : t.n ? hearts(t.hp) : '') + (on && t.bl ? '<em>擋掉 ' + t.bl + ' 次</em>' : '') + '</span>'; }).join('') + '</div><div class="tpDad"><h3>給爸媽看</h3>' + (l.length || no.length ? '<p><b>最常踩到：</b>' + (run.length ? run.slice(0, 3).map(function (k) { var t = D.m[k]; return KIND[k].t + '（' + t.n + ' 次' + (t.ex ? '，最近是「' + t.ex[0] + '」' + t.ex[1] : '') + '）'; }).join('；') : '目前沒有') + '。</p><p><b>已經抓住：</b>' + (jar.length ? jar.map(function (k) { return KIND[k].t + '（' + G.dayName(D.m[k].lock) + '）'; }).join('、') : '還沒有') + '。</p>' + (no.length ? '<p><b>有擋掉：</b>' + no.map(function (k) { return KIND[k].t + '（' + D.m[k].bl + ' 次）'; }).join('、') + '。</p>' : '') + '<p class="s">「抓住」是後來在考卷和擂台上，同一種題目一次寫對，把三顆愛心扣完（一天最多兩顆）。「擋掉」是容易踩到的題目寫對了，一張考卷記一次。看不出原因的錯不算在裡面。</p>' : '<p>寫一張數學考卷，這裡會記下孩子最常踩到哪一種陷阱。</p>') + '</div></section>'));
  });
})();
