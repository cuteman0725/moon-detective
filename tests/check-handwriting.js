/* 手寫批改的檢查。不用安裝任何東西，幾秒就跑完：
     node tests/check-handwriting.js
   用教育部的筆順檔當作「孩子寫的字」（加上歪斜、抖動、大小不一），看批改準不準：
   1. 一年級每個生字的資料都在：字形、筆順檔
   2. 寫對的字不能被判錯
   3. 寫成別的生字、亂畫，不能過
   4. 數字、注音也一樣；注音拼成一個音節，少一個音、沒寫聲調、聲調不對、寫成很像的音都不能過
   5. 孩子常寫的數字寫法（7 左邊有勾、9 分兩筆…）、好幾位的數字都認得，兩個數字黏在一起、疊到一點也認得
   6. 四年級的字：寫成形近字表裡沒有的字也不能過，說得出寫成哪一個；只寫了一塊，說得出少了哪幾筆
   有問題會列出來，並且用非 0 結束。 */
var fs = require('fs'), path = require('path'), vm = require('vm');
var DIR = path.join(__dirname, '..', 'handwriting'), problems = [];
function bad(s) { problems.push(s); }

var win = {}, ctx = vm.createContext({ window: win, console: console, Math: Math });
['hw.js', 'hw-g1.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f }); });
var HW = win.HW;

/* 固定種子的亂數：每次跑的結果都一樣 */
var seed = 20261222;
function rnd() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
function g() { return rnd() + rnd() - 1; }
/* 像孩子寫的：整個字歪一點、大小不一，每一筆再各自偏一點 */
function kid(strokes, m) {
  var rot = g() * 0.12 * m, sx = 1 + g() * 0.18 * m, sy = 1 + g() * 0.18 * m;
  return strokes.map(function (st) {
    var ox = g() * 5 * m, oy = g() * 5 * m;
    return st.map(function (p) { var x = (p[0] - 50) * sx + ox + g() * m, y = (p[1] - 50) * sy + oy + g() * m; return [50 + x * Math.cos(rot) - y * Math.sin(rot), 50 + x * Math.sin(rot) + y * Math.cos(rot)]; });
  });
}
function passed(r) { return r.v === 'ok' || r.v === 'almost' || (r.v === 'unsure' && !r.poor); } // 描寫板算他過的情形（g1.js 的 G1.pad）
function rate(name, list, test, limit) { var n = list.filter(test), s = n.length + ' / ' + list.length; if (n.length > limit) bad(name + ' ' + s + '（最多 ' + limit + '）：' + n.slice(0, 12).map(function (x) { return x.join('→'); }).join('、')); console.log(name + '：' + s); }

// 1. 資料
var ink = {};
HW.g1.forEach(function (c) {
  if (!HW.has(c)) bad('hw-g1.js 沒有「' + c + '」的字形');
  var f = path.join(DIR, 'strokes', c + '.json'), j = null;
  try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { bad('strokes/' + c + '.json 讀不到'); return; }
  if (!j.strokes || !j.strokes.length || j.strokes.length !== j.medians.length) { bad('strokes/' + c + '.json 內容不對'); return; }
  HW.addStd(c, j.medians); ink[c] = HW.std[c];
});
var chars = Object.keys(ink), pairs = [], wrong = [], mess = [], i, k;

// 2. 寫對的字
chars.forEach(function (c) { for (k = 0; k < 4; k++) pairs.push([c, c, 0.3 + k * 0.2]); });
rate('寫對卻不過', pairs, function (x) { return !passed(HW.check(kid(ink[x[0]], x[2]), x[1], { also: HW.g1 })); }, 3);

// 3. 寫成別的生字、亂畫
chars.forEach(function (c, a) { for (k = 1; k <= 8; k++) wrong.push([c, chars[(a + k * 9) % chars.length]]); });
rate('寫成別的字卻過了', wrong, function (x) { return passed(HW.check(kid(ink[x[0]], 0.5), x[1], { also: HW.g1 })); }, 6);
for (i = 0; i < 300; i++) mess.push(['亂畫', chars[i % chars.length]]);
rate('亂畫卻過了', mess, function (x) {
  var s = [], n = 1 + Math.floor(rnd() * 7), a, b; for (a = 0; a < n; a++) { var st = [[rnd() * 100, rnd() * 100]], L = 3 + Math.floor(rnd() * 9); for (b = 0; b < L; b++) st.push([rnd() * 100, rnd() * 100]); s.push(st); }
  return passed(HW.check(s, x[1], { also: HW.g1 }));
}, 2);

// 4. 數字、注音：HW.SYM 是範本，「x,y x,y|…」一筆一段
function sym(c) { return HW.SYM[c][0].split('|').map(function (t) { return t.trim().split(/\s+/).map(function (q) { return q.split(',').map(Number); }); }); }
[['數字', '0123456789'.split('')], ['注音', Object.keys(HW.SYM).filter(function (c) { return /[ㄅ-ㄩ]/.test(c); })]].forEach(function (t) {
  var right = [], other = []; t[1].forEach(function (a, i) { t[1].forEach(function (b, j) { if (a === b) right.push([a, b]); else if (t[1].length < 12 || (i * 3 + j) % 6 === 0) other.push([a, b]); }); }); right = right.concat(right, right);
  rate(t[0] + '寫對卻不過', right, function (x) { return !passed(HW.check(kid(sym(x[0]), 0.5), x[1])); }, 0);
  rate(t[0] + '寫錯卻過了', other, function (x) { return passed(HW.check(kid(sym(x[0]), 0.5), x[1])); }, Math.ceil(other.length * 0.01));
});

// 注音拼成一個音節（直的寫，聲調在右邊）
var TONE = { 'ˊ': '0,14 13,0', 'ˇ': '0,1 6,12 14,0', 'ˋ': '0,0 13,14' }, SWAP_Z = { 'ㄒ': 'ㄕ', 'ㄕ': 'ㄙ', 'ㄤ': 'ㄢ', 'ㄢ': 'ㄤ', 'ㄥ': 'ㄣ', 'ㄣ': 'ㄥ', 'ㄓ': 'ㄗ', 'ㄌ': 'ㄋ', 'ㄅ': 'ㄆ', 'ㄏ': 'ㄈ', 'ㄐ': 'ㄑ', 'ㄑ': 'ㄐ' };
var SYL = 'ㄑㄧㄤˊ ㄒㄧㄝˋ ㄒㄧㄚˋ ㄒㄩㄥ ㄧˊ ㄌㄧㄤˇ ㄓㄨㄥ ㄕㄨˋ ㄅㄧㄠˇ ㄍㄨㄢ ㄐㄩㄢˋ ㄏㄨㄥˊ ㄒㄧㄡ ㄑㄧㄣ'.split(' '), sOk = [], sNo = [];
function parts(z) { return [z.replace(/[ˊˇˋ]/g, '').split(''), (z.match(/[ˊˇˋ]/) || [''])[0]]; }
function syl(z) {
  var p = parts(z), n = p[0].length, h = 92 / Math.max(n, 2), c = Math.min(h, 32) * 0.7, out = [], top = 4 + h * (n === 1 ? 0.5 : n - 1);
  p[0].forEach(function (x, i) { var y = 6 + h * (n === 1 ? 0.5 : i); kid(sym(x), 0.4).forEach(function (s) { out.push(s.map(function (q) { return [8 + q[0] * c / 100, y + q[1] * c / 100]; })); }); });
  if (p[1]) out.push(TONE[p[1]].split(' ').map(function (q) { q = q.split(','); return [37 + +q[0] + g() * 0.6, top + 3 + +q[1] + g() * 0.6]; })); return out;
}
SYL.forEach(function (z) {
  var p = parts(z), b = p[0], t = p[1]; for (k = 0; k < 8; k++) sOk.push([z, z]);
  b.forEach(function (c, j) { if (b.length > 1) sNo.push([b.filter(function (_, m) { return m !== j; }).join('') + t, z]); if (SWAP_Z[c]) sNo.push([b.map(function (x, m) { return m === j ? SWAP_Z[c] : x; }).join('') + t, z]); });
  ['', 'ˊ', 'ˇ', 'ˋ'].forEach(function (x) { if (x !== t) sNo.push([b.join('') + x, z]); });
});
rate('注音拼起來寫對卻不過', sOk, function (x) { return HW.check(syl(x[0]), x[1]).v !== 'ok'; }, 1);
rate('注音拼起來寫錯卻過了', sNo.concat(sNo, sNo), function (x) { return passed(HW.check(syl(x[0]), x[1])); }, 1);

// 5. 孩子常寫的數字寫法（台灣的 7 左邊有一小勾、9 分兩筆寫…），都要認得出來；圈的部分先用 24 邊形畫好
function round(cx, cy, rx, ry) { var o = []; for (var a = 0; a <= 24; a++) o.push(Math.round(cx + rx * Math.cos(-a * Math.PI / 12)) + ',' + Math.round(cy + ry * Math.sin(-a * Math.PI / 12))); return o.join(' '); }
var WAYS = [
  ['1', '斜斜的', '60,10 42,90'], ['1', '有帽子', '36,26 52,10 52,90'], ['2', '底線平平的', '24,26 34,12 56,8 74,22 70,44 40,72 26,88 80,88'], ['3', '上面平平的', '24,12 72,12 46,42 70,52 74,72 56,92 22,84'],
  ['4', '開口，兩筆', '38,10 22,58 82,58|62,30 62,92'], ['4', '一筆寫完', '64,92 64,8 20,64 86,64'], ['5', '帽子最後寫', '34,12 30,46 56,42 74,60 66,86 40,92 24,82|34,12 76,12'], ['6', '背直直的', '34,8 30,40 28,66 36,86 56,90 72,76 66,56 46,52 30,64'],
  ['7', '左邊有勾，腳斜斜的', '24,34 24,12 76,12 48,90'], ['7', '左邊有勾，腳直直的', '24,32 24,12 74,12 72,90'], ['7', '中間有一橫', '22,14 78,14 46,90|34,52 72,52'],
  ['9', '圈圈加一直線（兩筆）', round(46, 30, 22, 20) + '|68,12 68,92'], ['9', '一筆寫完', round(47, 32, 22, 21) + ' 69,36 62,90'], ['0', '圓圓的', round(50, 50, 28, 40)]
];
function draw(way) { return way[2].split('|').map(function (s) { return s.split(' ').map(function (q) { return q.split(',').map(Number); }); }); }
WAYS.forEach(function (way) { var l = []; for (i = 0; i < 40; i++) l.push([way[0], 0.4 + (i % 3) * 0.2]); rate('數字 ' + way[0] + '（' + way[1] + '）寫對卻不過', l, function (x) { return HW.check(kid(draw(way), x[1]), x[0]).v !== 'ok'; }, 4); });
var many = []; for (i = 0; i < 300; i++) { var num = ''; while (num.length < 2 + i % 3) num += WAYS[Math.floor(rnd() * WAYS.length)][0]; many.push([num]); }
function row(num, gap) { var x = 0, out = []; num.split('').forEach(function (d) { var l = WAYS.filter(function (y) { return y[0] === d; }), st = kid(draw(l[Math.floor(rnd() * l.length)]), 0.5), b = HW.bbox(st); st.forEach(function (s) { out.push(s.map(function (p) { return [x + p[0] - b[0], p[1]]; })); }); x += b[2] - b[0] + (gap == null ? 8 + rnd() * 18 : gap + g() * 3); }); return out; } // gap：兩個數字中間空多少（字高是 100），負的是疊在一起
rate('好幾位的數字寫對卻不過', many, function (x) { return HW.check(row(x[0]), x[0]).v !== 'ok'; }, 15);
rate('好幾位的數字錯一位卻過了', many, function (x) { var j = Math.floor(rnd() * x[0].length), e = x[0].slice(0, j) + (+x[0][j] + 1 + Math.floor(rnd() * 8)) % 10 + x[0].slice(j + 1); return HW.check(row(x[0]), e).v === 'ok'; }, 6);

/* 直式的格子小，孩子常常寫得黏在一起（793 的 7 碰到 9）：寫對的不能算錯，寫錯的也不能混過去 */
[[5, '很近', 3], [0, '碰到', 6], [-6, '疊到一點', 9]].forEach(function (w) {
  rate('好幾位的數字' + w[1] + '，寫對卻不過', many, function (x) { return HW.check(row(x[0], w[0]), x[0]).v !== 'ok'; }, w[2]);
  rate('好幾位的數字' + w[1] + '，錯一位卻過了', many, function (x) { var j = Math.floor(rnd() * x[0].length), e = x[0].slice(0, j) + (+x[0][j] + 1 + Math.floor(rnd() * 8)) % 10 + x[0].slice(j + 1); return HW.check(row(x[0], w[0]), e).v === 'ok'; }, 3);
});

// 6. 四年級的字（字形用 hw-data.js，標準筆順用 strokes/）
var ctx4 = vm.createContext({ console: console, Math: Math }), std4 = {}; ctx4.window = ctx4; // hw-data.js 直接用 HW，要和瀏覽器一樣
['hw.js', 'hw-data.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx4, { filename: f }); });
var H4 = ctx4.HW, SWAP = ['褐被', '縫絕', '縫給', '轎蜻', '俯彷', '龐寵', '穫稜', '續締', '捐掘', '傍傅', '丈大', '丈太', '嫩漱', '塑朔', '墨黑', '架駕', '既即', '載戴'], PART = '架塑褐振碎嫁載轎墨龐穫縫'.split('');
SWAP.map(function (x) { return x[0]; }).concat(PART).forEach(function (c) { if (std4[c]) return; H4.addStd(c, JSON.parse(fs.readFileSync(path.join(DIR, 'strokes', c + '.json'), 'utf8')).medians); std4[c] = H4.std[c]; });
var swap = [], right4 = [], part = []; SWAP.forEach(function (x) { for (k = 0; k < 6; k++) swap.push([x[1], x[0]]); }); Object.keys(std4).forEach(function (c) { for (k = 0; k < 4; k++) right4.push([c, c, 0.3 + k * 0.2]); PART.indexOf(c) >= 0 && [0, 1].forEach(function (e) { for (k = 0; k < 3; k++) part.push([c, e ? '少了後面' : '少了前面']); }); });
function some(x) { var s = std4[x[0]], n = Math.round(s.length * 0.4); return kid(x[1] === '少了後面' ? s.slice(0, s.length - n) : s.slice(n), 0.4); }
rate('四年級寫對卻不過', right4, function (x) { return H4.check(kid(std4[x[0]], x[2]), x[1]).v !== 'ok'; }, 2);
rate('四年級寫成別的字卻過了', swap, function (x) { return passed(H4.check(kid(H4.strokesOf(x[0]), 0.4), x[1])); }, 0);
rate('四年級說錯寫成哪個字', swap, function (x) { var r = H4.check(kid(H4.strokesOf(x[0]), 0.4), x[1]); return r.v === 'other' && r.as !== x[0]; }, 3);
rate('只寫了一塊卻過了', part, function (x) { var r = H4.check(some(x), x[0]); return passed(r) && !r.poor; }, 0);
rate('只寫了一塊，說不出少了什麼', part, function (x) { var r = H4.check(some(x), x[0]); return !r.part && r.v !== 'other'; }, 4);
var less = []; Object.keys(std4).forEach(function (c) { var n = std4[c].length; if (n > 5) for (k = 0; k < 5; k++) less.push([c, Math.floor(rnd() * n)]); });
function gone(x) { return H4.check(kid(std4[x[0]].filter(function (s, i) { return i !== x[1]; }), 0.4), x[0]); }
rate('少了一筆卻過了', less, function (x) { return gone(x).v === 'ok'; }, Math.ceil(less.length * 0.04));
rate('少了一筆，說錯是哪一筆', less, function (x) { var r = gone(x); return r.v === 'almost' && r.miss.join() !== String(x[1]); }, Math.ceil(less.length * 0.05));

if (problems.length) { console.log('\n有 ' + problems.length + ' 個問題：'); problems.forEach(function (p) { console.log('  ✗ ' + p); }); process.exit(1); }
console.log('✓ 手寫批改檢查通過（' + chars.length + ' 個生字）');
