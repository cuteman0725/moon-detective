/* 「寫考卷」（paper/）出題和批改的檢查。不用安裝任何東西，大約 1 分鐘：
     node tests/check-paper.js
   1. 每一科用不同的進度、不同的種子出很多張考卷：題數夠、總分 100、沒有 undefined、選項不重複、
      要考的字沒有印在同一張考卷的別的地方
   2. 題庫裡每一張卡要寫的國字，都有字形和筆順檔（沒抽到的卡也看）
   3. 寫對的字會判對，空白、亂畫、寫成別的字不會過
   有問題會列出來，並且用非 0 結束。 */
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = path.join(__dirname, '..'), PAPER = path.join(ROOT, 'paper'), HAND = path.join(ROOT, 'handwriting');
var problems = [], N = +(process.argv[2] || 10); // 每一科、每一種進度各出幾張
function bad(s) { if (problems.indexOf(s) < 0) problems.push(s); }

/* 沒有瀏覽器也能載入：只給程式需要的那幾樣 */
var ls = {}, win = { addEventListener: function () {} };
win.localStorage = { getItem: function (k) { return k in ls ? ls[k] : null; }, setItem: function (k, v) { ls[k] = String(v); }, removeItem: function (k) { delete ls[k]; } };
win.document = { createElement: function () { return { style: {}, getContext: function () { return null; } }; }, addEventListener: function () {}, querySelector: function () { return null; } }; win.navigator = {};
var ctx = vm.createContext({ window: win, document: win.document, localStorage: win.localStorage, navigator: {}, console: console, setTimeout: setTimeout, clearTimeout: clearTimeout, fetch: function () { return Promise.reject(); } });
[path.join(ROOT, 'review/srs.js'), path.join(ROOT, 'review/bank.js'), path.join(HAND, 'hw.js'), path.join(HAND, 'hw-data.js'), path.join(PAPER, 'paper.js')].forEach(function (f) {
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); Object.keys(win).forEach(function (k) { if (!(k in ctx)) ctx[k] = win[k]; });
});
var P = win.Paper, SRS = win.SRS, HW = win.HW, BANK = win.REVIEW_BANK;

/* 固定種子的亂數 */
var seed = 7; function rnd() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
/* 三種進度：第一次用、用了一陣子、錯很多 */
function progress(kind) {
  ls = {}; var st = SRS.load(), d0 = SRS.dayNum(), d; if (!kind) return st;
  for (d = 12; d > 0; d--) BANK.cards.filter(function () { return rnd() < 0.02 * kind; }).forEach(function (c) { SRS.grade(st, c, rnd() < 0.75 / kind ? 'ok' : 'fail', d0 - d); });
  return st;
}
function strip(h) { return String(h).replace(/<[^>]+>/g, ''); }

var han = {}, papers = 0, wants = [];
[0, 1, 2].forEach(function (kind) {
  var st = progress(kind);
  Object.keys(P.PLAN).forEach(function (s) {
    for (var i = 1; i <= N; i++) {
      var where = P.SUBJ[s] + '（進度 ' + kind + '、種子 ' + i + '）', p; try { p = P.build(st, s, null, undefined, i * 31 + kind); } catch (e) { bad(where + ' 出題出錯：' + e.message); continue; }
      papers++; var need = P.PLAN[s].reduce(function (a, x) { return a + x.n; }, 0), sum = p.items.reduce(function (a, x) { return a + x.pts; }, 0), ids = {};
      if (p.items.length < need) bad(where + ' 只有 ' + p.items.length + ' 題，應該要有 ' + need + ' 題');
      if (sum !== 100) bad(where + ' 總分是 ' + sum);
      p.items.forEach(function (it, k) {
        var h = P.html(it, k + 1), me = where + ' 第 ' + (k + 1) + ' 題（' + it.id + '）';
        if (ids[it.id]) bad(me + ' 同一張卷子考了兩次'); ids[it.id] = 1;
        if (/undefined|NaN|\[object/.test(h + it.ans)) bad(me + ' 題目裡有 undefined 或 NaN');
        if (!it.boxes.length || it.pts <= 0) bad(me + ' 沒有格子或沒有配分');
        if (it.opts && it.opts.some(function (o, n) { return it.opts.indexOf(o) !== n; })) bad(me + ' 選項重複');
        it.boxes.forEach(function (b) { if (b.want === undefined || b.want === '' || /NaN|undefined/.test(b.want)) bad(me + ' 有格子沒有答案'); if (b.k === 'han') han[b.want] = me; else if (wants.length < 400) wants.push([b.k, b.want]); });
      });
    }
  });
});
var seen = Object.keys(han).length;
BANK.cards.forEach(function (c) { [undefined, 'fill'].forEach(function (w) { var it = P.item(c, w); if (it) it.boxes.forEach(function (b) { if (b.k === 'han' && !han[b.want]) han[b.want] = c.id; }); }); }); // 沒抽到的卡也要檢查
console.log('出了 ' + papers + ' 張考卷，考到的國字有 ' + seen + ' 個；整個題庫要寫的國字有 ' + Object.keys(han).length + ' 個');

/* 字形、筆順檔；寫對要過，寫錯、亂畫不能過 */
var chars = Object.keys(han), std = {}, no = 0, leak = 0, mess = 0;
chars.forEach(function (c) {
  if (!HW.has(c)) bad('「' + c + '」沒有字形，不能批改（' + han[c] + '）');
  try { std[c] = JSON.parse(fs.readFileSync(path.join(HAND, 'strokes', c + '.json'), 'utf8')).medians; HW.addStd(c, std[c]); } catch (e) { bad('「' + c + '」沒有筆順檔（' + han[c] + '）'); }
});
function judge(ink, want) { var it = { type: 'zi', boxes: [{ k: 'han', want: want }] }; return P.judge(it, [{ check: function (w, o) { return HW.check(ink, w, o); } }]); }
function pass(r) { return r.v === 'ok' || r.v === 'part'; }
chars.forEach(function (c, i) {
  if (!std[c]) return; var ink = HW.std[c], other = chars[(i * 7 + 13) % chars.length], s = [], a, b;
  if (!pass(judge(ink, c))) { no++; if (no < 4) console.log('  標準字形「' + c + '」沒有判對：' + judge(ink, c).v); }
  if (other !== c && std[other] && pass(judge(HW.std[other], c))) { leak++; bad('寫「' + other + '」被當成「' + c + '」'); }
  for (a = 0; a < 5; a++) { var st = []; for (b = 0; b < 7; b++) st.push([rnd() * 100, rnd() * 100]); s.push(st); } if (pass(judge(s, c))) mess++;
  if (judge([], c).v !== 'blank') bad('空白的格子沒有判成空白');
});
if (no > chars.length * 0.02) bad('標準字形有 ' + no + ' / ' + chars.length + ' 個沒有判對'); if (mess) bad('亂畫有 ' + mess + ' / ' + chars.length + ' 個過關');
console.log('寫對沒過 ' + no + '、寫別的字過關 ' + leak + '、亂畫過關 ' + mess + '（共 ' + chars.length + ' 個字）');
/* 數字和注音 */
function sym(c) { return HW.SYM[c] ? HW.SYM[c][0].split('|').map(function (t) { return t.trim().split(/\s+/).map(function (q) { return q.split(',').map(Number); }); }) : null; }
wants.filter(function (x) { return x[0] === 'dig'; }).slice(0, 40).forEach(function (x) { var r = HW.check(sym(x[1]), x[1]), w = HW.check(sym(x[1] === '1' ? '2' : '1'), x[1]); if (r.v !== 'ok') bad('寫 ' + x[1] + ' 沒有判對'); if (w.v === 'ok') bad('寫錯號碼卻過了'); });

if (problems.length) { console.log('\n有 ' + problems.length + ' 個問題：'); problems.slice(0, 30).forEach(function (p) { console.log('  ✗ ' + p); }); process.exit(1); }
console.log('✓ 考卷檢查通過');
