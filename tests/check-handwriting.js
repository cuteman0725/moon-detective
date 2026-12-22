/* 手寫批改的檢查。不用安裝任何東西，幾秒就跑完：
     node tests/check-handwriting.js
   用教育部的筆順檔當作「孩子寫的字」（加上歪斜、抖動、大小不一），看批改準不準：
   1. 一年級每個生字的資料都在：字形、筆順檔
   2. 寫對的字不能被判錯
   3. 寫成別的生字、亂畫，不能過
   4. 數字、注音也一樣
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

if (problems.length) { console.log('\n有 ' + problems.length + ' 個問題：'); problems.forEach(function (p) { console.log('  ✗ ' + p); }); process.exit(1); }
console.log('✓ 手寫批改檢查通過（' + chars.length + ' 個生字）');
