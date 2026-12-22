/* 每日複習題庫（review/bank.js）的檢查。不用安裝任何東西：
     node tests/check-bank.js                     檢查現在的題庫
     node tests/check-bank.js --base 舊的bank.js   另外和舊版比：舊卡的 id 不能不見（改了要在 RENAMED 補對照）
     node tests/check-bank.js --runs 2000          出題函式每個多跑幾次（預設 300 次）
   有問題會列出來，並且用非 0 結束（GitHub 上的檢查會變紅）。 */
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..');
var args = process.argv.slice(2);
function opt(name, d) { var i = args.indexOf(name); return i >= 0 ? args[i + 1] : d; }
var RUNS = +opt('--runs', 300), BASE = opt('--base', '');

function load(file) {
  var w = {};
  return new Function('window', 'self', fs.readFileSync(file, 'utf8') + ';return (typeof REVIEW_BANK!=="undefined")?REVIEW_BANK:window.REVIEW_BANK;')(w, w);
}
var problems = [], seen = {};
function bad(where, why, sample) {
  var k = where + '｜' + why; seen[k] = (seen[k] || 0) + 1;
  if (seen[k] === 1) problems.push({ k: k, sample: sample });
}
function strip(s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function short(o) { return JSON.stringify(o, function (k, v) { return typeof v === 'string' && v.length > 70 ? v.slice(0, 70) + '…' : v; }).slice(0, 300); }

var B;
try { B = load(path.join(ROOT, 'review/bank.js')); }
catch (e) { console.log('✗ review/bank.js 不能執行：' + e.message); process.exit(1); }
if (!B || !B.cards || !B.cards.length) { console.log('✗ review/bank.js 沒有交出題庫（REVIEW_BANK.cards）'); process.exit(1); }

var TYPES = { write: 1, pick: 1, num: 1, spot: 1, drag: 1, spell: 1, order: 1, selfcheck: 1, stepPuzzle: 1 };
var unit = {}, byId = {};
B.units.forEach(function (u) {
  if (unit[u.k]) bad('單元 ' + u.k, '單元代號重複');
  unit[u.k] = u;
  if (!B.subjects[u.s]) bad('單元 ' + u.k, '科目代號不在 SUBJECTS 裡：' + u.s);
});

/* 1. 每張卡的基本欄位 */
B.cards.forEach(function (c) {
  var at = '卡片 ' + c.id;
  if (!c.id || typeof c.id !== 'string') { bad('卡片', '有卡片沒有 id', short(c)); return; }
  if (byId[c.id]) bad(at, 'id 重複（兩張卡同一個 id，紀錄會混在一起）');
  byId[c.id] = c;
  if (!TYPES[c.type]) bad(at, '不認得的題型：' + c.type);
  if (!unit[c.u]) bad(at, '單元代號不在 UNITS 裡：' + c.u);
  else if (unit[c.u].s !== c.s) bad(at, '卡片的科目（' + c.s + '）和單元的科目（' + unit[c.u].s + '）不一樣');
  if (c.gen && typeof B.GEN[c.gen] !== 'function') bad(at, '找不到出題函式 GEN.' + c.gen);
  if (/undefined|NaN|\[object Object\]/.test(JSON.stringify(c))) bad(at, '內容裡有 undefined／NaN', short(c));
});

/* 2. 出一題來看：選項不能重複、答案要在選項裡、欄位要齊全 */
function checkQ(c, Q) {
  var at = '卡片 ' + c.id;
  if (!Q || !Q.kind) { bad(at, '出不了題'); return; }
  if (/undefined|NaN|\[object Object\]/.test(JSON.stringify(Q))) bad(at, '題目裡有 undefined／NaN', short(Q));
  if (Q.kind === 'pick') {
    if (!Q.listen && !strip(Q.q) && !Q.img) bad(at, '沒有題目文字');
    if (!Q.opts || Q.opts.length < 2) { bad(at, '選項不到 2 個', short(Q)); return; }
    if (!(Q.a >= 0 && Q.a < Q.opts.length) || Q.a !== Math.floor(Q.a)) bad(at, '答案編號不在選項範圍裡', short(Q));
    var set = {};
    Q.opts.forEach(function (o) {
      var key = String(o).replace(/\s+/g, ' ').trim();
      if (!key) bad(at, '有空白的選項', short(Q));
      if (set[key]) bad(at, '選項重複', short(Q));
      set[key] = 1;
    });
  } else if (Q.kind === 'num') {
    if (!strip(Q.q) && !Q.img) bad(at, '沒有題目文字');
    if (!Q.fields || !Q.ans || Q.fields.length !== Q.ans.length || !Q.ans.length) { bad(at, '格子數和答案數不一樣', short(Q)); return; }
    Q.ans.forEach(function (a) { if (typeof a !== 'number' || !isFinite(a) || a < 0) bad(at, '答案不是 0 以上的數（數字鍵盤打不出來）', short(Q)); });
  } else if (Q.kind === 'spot') {
    if (!Q.parts || Q.parts.length < 2) { bad(at, '找錯題的句子沒有分段', short(Q)); return; }
    if (!(Q.bad >= 0 && Q.bad < Q.parts.length)) bad(at, '找錯題的答案不在範圍裡', short(Q));
    if (!strip(Q.fix)) bad(at, '找錯題沒有寫正確的寫法');
  } else if (Q.kind === 'drag') {
    var slots = {};
    (Q.slots || []).forEach(function (s) { if (slots[s.id]) bad(at, '拖曳題的格子 id 重複', short(Q.slots)); slots[s.id] = 1; });
    var items = {}, need = 0;
    (Q.items || []).forEach(function (x) {
      if (items[x.id]) bad(at, '拖曳題的牌子 id 重複');
      items[x.id] = 1;
      if (x.slot) { need++; if (!slots[x.slot]) bad(at, '拖曳題的牌子要放到不存在的格子：' + x.slot); }
    });
    if (Q.mode !== 'baskets') { var took = {}; (Q.items || []).forEach(function (x) { if (!x.slot) return; if (took[x.slot]) bad(at, '有兩張牌子要放到同一個格子（一個格子只能放一張）：' + x.slot); took[x.slot] = 1; }); }
    if (Q.mode === 'board') (Q.slots || []).forEach(function (s) { if (!(s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100)) bad(at, '格子的位置跑到板子外面', short(s)); });
    if (!need) bad(at, '拖曳題沒有要放的牌子');
    if (Q.need != null && Q.need !== need) bad(at, 'need（' + Q.need + '）和要放的牌子數（' + need + '）不一樣');
  } else if (Q.kind === 'selfcheck') {
    if (!strip(Q.q)) bad(at, '沒有題目文字');
    if (!Q.ans || !Q.ans.length) bad(at, '自己對答案的題目沒有參考答案');
  } else if (Q.kind === 'spell') {
    if (!/^[a-z]+(-[a-z]+)*$/.test(Q.w || '')) bad(at, '拼字題的單字只能是小寫英文字母（可以有連字號）：' + Q.w);
  } else if (Q.kind === 'order') {
    if (!Q.sent || Q.words.length < 2) bad(at, '排句子的句子太短');
    else {
      var key = Q.words.slice().sort().join('|');
      (Q.alts || []).forEach(function (x) {
        if (x === Q.sent) bad(at, '「其他也算對的排法」裡有一個和原句一樣');
        if (x.split(' ').sort().join('|') !== key) bad(at, '「其他也算對的排法」用的積木和原句不一樣：' + x);
      });
      if (Q.zh && !Q.pat) bad(at, '句型積木沒有寫是哪一個句型');
    }
  } else if (Q.kind === 'stepPuzzle') {
    if (!Q.expr || !Q.lines || Q.lines.length < 3) bad(at, '步驟拼圖的遞等式行數太少', short(Q));
    else if (!Q.distractor) bad(at, '步驟拼圖沒有錯誤中間步驟', short(Q));
    else if (Q.lines.indexOf(Q.distractor) >= 0) bad(at, '錯誤中間步驟和正確行重複了', short(Q));
    else if (!Q.tiles || Q.tiles.length !== Q.lines.length + 1) bad(at, '步驟拼圖的積木數不對（正確行＋1 張干擾）', short(Q));
    else {
      var have = {};
      Q.tiles.forEach(function (t) { have[t] = (have[t] || 0) + 1; });
      Q.lines.concat([Q.distractor]).forEach(function (t) {
        if (!have[t]) bad(at, '積木裡缺少正確行或干擾步驟：' + t);
        else have[t]--;
      });
    }
  }
}
B.cards.forEach(function (c) {
  if (!TYPES[c.type] || (c.gen && typeof B.GEN[c.gen] !== 'function')) return;
  var n = c.gen ? RUNS : (c.listen || c.type === 'spell' || c.type === 'order') ? 5 : 1;
  for (var i = 0; i < n; i++) {
    var Q;
    try { Q = B.make(c); } catch (e) { bad('卡片 ' + c.id, '出題時丟出錯誤：' + e.message); break; }
    checkQ(c, Q);
  }
  if (c.type === 'write' && (!c.c || !c.zy || !c.w)) bad('卡片 ' + c.id, '寫國字的卡要有 c（字）、zy（注音）、w（語詞）');
  if (c.type === 'pick' && !c.gen && !c.listen && !c.ex) bad('卡片 ' + c.id, '選擇題沒有寫答錯時的說明（ex）');
});

/* 3. 換過 id 的對照表：舊 id 不能還在用，新 id 要找得到卡 */
Object.keys(B.renamed || {}).forEach(function (old) {
  var to = B.renamed[old], hop = 0;
  if (byId[old]) bad('RENAMED ' + old, '舊 id 現在還是一張卡（孩子的紀錄會被搬走）');
  while (B.renamed[to] && hop++ < 5) to = B.renamed[to];
  if (!byId[to]) bad('RENAMED ' + old, '對照到的新 id 找不到卡：' + to);
});

/* 3b.「一定先複習」的清單（MUST）裡的 id 都要找得到卡 */
(B.mustIds || []).forEach(function (id) { if (!byId[id]) bad('MUST ' + id, '清單裡的 id 找不到卡（卡片改名或刪掉了？）'); });

/* 3c. 升級題（拼出答案，卡片的 bd）：字卡要拼得出答案、答案要和選擇題的答案一樣；不改成升級題的清單（NO_BUILD）裡的 id 都要找得到卡 */
(B.noBuild || []).forEach(function (id) { if (!byId[id]) bad('NO_BUILD ' + id, '清單裡的 id 找不到卡（卡片改名或刪掉了？）'); else if (byId[id].bd) bad('NO_BUILD ' + id, '在清單裡，卻還是被當成升級題'); });
var nBuild = 0;
B.cards.forEach(function (c) {
  if (!c.bd) return;
  nBuild++;
  if (c.type !== 'pick' || c.gen || c.listen) { bad('升級題 ' + c.id, '只有固定題目的選擇題可以當升級題'); return; }
  for (var k = 0; k < 20; k++) {
    var Q = B.make(c), t = Q.bd;
    if (!t || !t.w || !t.tiles) { bad('升級題 ' + c.id, '出題時沒有附字卡（Q.bd）'); return; }
    if (t.w !== strip(Q.opts[Q.a])) { bad('升級題 ' + c.id, '要拼的答案和選擇題的答案不一樣', t.w + ' ≠ ' + Q.opts[Q.a]); return; }
    var pool = t.tiles.slice(), miss = t.w.split('').some(function (ch) { var i = pool.indexOf(ch); if (i < 0) return true; pool.splice(i, 1); return false; });
    if (miss) { bad('升級題 ' + c.id, '字卡拼不出答案', t.w + ' ← ' + t.tiles.join('')); return; }
    if (t.tiles.length < t.w.length + 2 || t.tiles.length > 10) { bad('升級題 ' + c.id, '字卡太少（一看就知道）或太多（超過 10 張）', t.tiles.join('')); return; }
    if (t.tiles.some(function (x) { return x.length !== 1; })) { bad('升級題 ' + c.id, '字卡要一張一個字', t.tiles.join('')); return; }
  }
});

/* 4. 魔王塔用到的卡都要找得到 */
(B.tower || []).forEach(function (t) {
  (t.parts || []).forEach(function (p) {
    p[2].forEach(function (ref) {
      var ok = ref.slice(-1) === '*'
        ? B.cards.some(function (c) { return c.u === t.k && c.id.indexOf(ref.slice(0, -1)) === 0; })
        : (byId[ref] || B.cards.some(function (c) { return c.u === t.k && c.id.indexOf(ref + ':') === 0; }));
      if (!ok) bad('魔王塔 ' + t.k, '「' + p[0] + '」找不到卡：' + ref);
    });
  });
  if (t.mix) Object.keys(t.mix).forEach(function (k) { if (!unit[k]) bad('魔王塔 ' + t.k, 'mix 裡的單元不存在：' + k); });
});

/* 5. 和舊版比：舊卡的 id 不能不見 */
var cmp = '';
if (BASE) {
  var A = null;
  try { A = load(BASE); } catch (e) { console.log('（舊版題庫不能執行，跳過新舊比對：' + e.message + '）'); }
  if (A) {
    var gone = A.cards.filter(function (c) {
      var to = c.id, hop = 0;
      while (!byId[to] && B.renamed[to] && hop++ < 5) to = B.renamed[to];
      return !byId[to];
    });
    gone.forEach(function (c) { bad('舊卡 ' + c.id, 'id 不見了。孩子在這張卡的複習紀錄會斷掉；如果是改了題目，請在 bank.js 的 RENAMED 補「舊 id → 新 id」', strip(c.q || c.label || '').slice(0, 60)); });
    var oldIds = {}; A.cards.forEach(function (c) { oldIds[c.id] = 1; });
    var added = B.cards.filter(function (c) { return !oldIds[c.id]; }).length;
    cmp = '；和舊版比：新增 ' + added + ' 張、不見 ' + gone.length + ' 張';
  }
}

var per = {}; B.cards.forEach(function (c) { per[c.s] = (per[c.s] || 0) + 1; });
var sum = Object.keys(B.subjects).map(function (s) { return B.subjects[s].name + ' ' + (per[s] || 0); }).join('、');
console.log('題庫共 ' + B.cards.length + ' 張卡（' + sum + '），出題函式各跑 ' + RUNS + ' 次' + cmp);
console.log('其中 ' + nBuild + ' 張選擇題答對過以後會變成升級題（不給選項，用字卡拼出答案）');
if (problems.length) {
  console.log('\n✗ 找到 ' + problems.length + ' 種問題：');
  problems.slice(0, 60).forEach(function (p) { console.log(' - ' + p.k + (seen[p.k] > 1 ? '（' + seen[p.k] + ' 次）' : '') + (p.sample ? '\n     例：' + p.sample : '')); });
  if (problems.length > 60) console.log(' …還有 ' + (problems.length - 60) + ' 種');
  process.exit(1);
}
console.log('✓ 題庫檢查通過');
