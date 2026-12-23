/* ======================================================================
   math.js ── 一年級數學共用元件（每個數學單元都引用：g1.js → math.js → 自己的 app.js）
   樣式在 math.css。用法和範例看 g1/math/README.md；範本單元是 unit7/（加法）和 unit8/（減法）。

   全部掛在 window.G1M 底下：
   1. 數字和算式的讀法   G1M.numZy(7)  G1M.numSay(7)  G1M.eqText(題)  G1M.readEq(題)  G1M.readEqZy(題)  G1M.askEq(題, 空格)
   2. 隨機出題          G1M.genAdd(設定)  G1M.genSub(設定)  G1M.makeSet(清單)  G1M.poolAdd  G1M.poolSub  G1M.valid(題)
   3. 物品和量詞        G1M.THINGS  G1M.thing(代號)
   4. 畫圖（都回傳 HTML） G1M.dots 花片  G1M.tenFrame 十格板  G1M.strip 10 格長條  G1M.things 用 emoji 排一堆
                       G1M.compare 一對一比多少  G1M.clock 鐘面  G1M.bond 分合圖
   5. 數字鍵盤          G1M.keypad(元素, 設定)
   6. 算式填空          G1M.fill(元素, 題, 設定)      一題（算式＋「答」＋鍵盤）
                       G1M.drill(元素, 題目, 設定)   一輪（進度條、回饋、答錯用花片示範、星星、紀錄）
   7. 回饋和示範        G1M.fb  G1M.sayBtn  G1M.demo(題)  G1M.eqShow(題)  G1M.reveal(元素)

   「題」的寫法： { a: 3, b: 4, op: "+" }（op 是 "+" 或 "-"；答案會自己算，不用寫）

   規則（一上全冊）：
   ・只有橫式；加法的和不超過 10、減法的被減數不超過 10、差不小於 0；沒有進位、退位、直式、＞＜ 符號。
     G1M.fill／G1M.drill 一開始就會用 G1M.valid() 檢查，超出範圍的題目會直接丟出錯誤，不會出現在畫面上。
   ・不用系統鍵盤：數字都用畫面上的大按鈕填。
   ・算式裡的數字和符號（＋ － ＝）不用注音；中文一樣要有注音，寫法和 g1.js 一樣：「加(ㄐㄧㄚ)法(ㄈㄚˇ)」。
   ・要念出來的算式用 G1M.readEq()（「三加四等於七」），不要把「3＋4＝7」直接丟給 G1.say（符號念不出來）。
   ====================================================================== */
(function (root) {
"use strict";
var doc = root.document;
var G1 = root.G1;                 /* 在 node 裡測試出題工具的時候沒有 G1，出題和讀法那幾個函式還是可以用 */
var G1M = {};
G1M.version = 1;

/* ---------- 0. 小工具 ---------- */
function $(id) { return typeof id === "string" ? doc.getElementById(id) : id; }
function zy(t) { return G1 ? G1.zy(t) : String(t); }
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function stripZy(t) { return String(t).replace(/[(（][ㄅ-ㄯˊˇˋ˙]+[)）]/g, ""); }
function shuffle(a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
/* lo～hi 之間的一個整數（兩頭都算） */
G1M.rand = function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); };
G1M.shuffle = shuffle;
G1M.pickOne = function (a) { return a[Math.floor(Math.random() * a.length)]; };

/* 介面上固定會用到的字（都有注音）。用詞照課本：「算式」「答：」「讀作」。 */
var T = G1M.T = {
  eq: "算(ㄙㄨㄢˋ)式(ㄕˋ)",
  ans: "答(ㄉㄚˊ)：",
  ok: "✅ 好(ㄏㄠˇ)了(˙ㄌㄜ)",
  calc: "算(ㄙㄨㄢˋ)算(ㄙㄨㄢˋ)看(ㄎㄢˋ)！",
  redo: "剛(ㄍㄤ)剛(ㄍㄤ)寫(ㄒㄧㄝˇ)錯(ㄘㄨㄛˋ)的(˙ㄉㄜ)，再(ㄗㄞˋ)來(ㄌㄞˊ)一(ㄧˊ)次(ㄘˋ)！",
  readAs: "讀(ㄉㄨˊ)作(ㄗㄨㄛˋ)",
  demo: "用(ㄩㄥˋ)花(ㄏㄨㄚ)片(ㄆㄧㄢˋ)排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)：",
  change: "🔄 換(ㄏㄨㄢˋ)一(ㄧˋ)題(ㄊㄧˊ)"
};

/* ---------- 1. 數字和算式的讀法 ----------
   課本：數量寫阿拉伯數字，讀法寫國字（4 讀作「四」，0 讀作「零」）。
   G1M.numZy(7)  → "七(ㄑㄧ)"（有注音，給 G1.zy 用）；G1M.numSay(7) → "七"（給念出來用）。0～99 都可以。
   算式裡的「一」是數數的一，讀 ㄧ，不變調。 */
var ZH = ["零(ㄌㄧㄥˊ)", "一(ㄧ)", "二(ㄦˋ)", "三(ㄙㄢ)", "四(ㄙˋ)", "五(ㄨˇ)", "六(ㄌㄧㄡˋ)", "七(ㄑㄧ)", "八(ㄅㄚ)", "九(ㄐㄧㄡˇ)", "十(ㄕˊ)"];
G1M.numZy = function (n) {
  n = Math.floor(n);
  if (!(n >= 0 && n <= 99)) return String(n);
  if (n <= 10) return ZH[n];
  var t = Math.floor(n / 10), o = n % 10;
  return (t > 1 ? ZH[t] : "") + ZH[10] + (o ? ZH[o] : "");      /* 十一、二十、二十五 */
};
G1M.numSay = function (n) { return stripZy(G1M.numZy(n)); };

var SYM = G1M.SYM = { "+": "＋", "-": "－", "=": "＝" };          /* 畫面上用全形符號，和課本一樣 */
var OP_ZY = { "+": "加(ㄐㄧㄚ)", "-": "減(ㄐㄧㄢˇ)" };
var EQ_ZY = "等(ㄉㄥˇ)於(ㄩˊ)", HOW_MANY = "多(ㄉㄨㄛ)少(ㄕㄠˇ)";
/* 算出答案 */
G1M.calc = function (q) { return q.op === "-" ? q.a - q.b : q.a + q.b; };
/* 畫面上的算式：「3 ＋ 4 ＝ 7」 */
G1M.eqText = function (q) { return q.a + " " + SYM[q.op] + " " + q.b + " ＝ " + G1M.calc(q); };
/* 有注音的讀法：「三(ㄙㄢ)加(ㄐㄧㄚ)四(ㄙˋ)等(ㄉㄥˇ)於(ㄩˊ)七(ㄑㄧ)」。blank 給 "a"／"b"／"c"，那一格會換成「多少」。 */
G1M.readEqZy = function (q, blank) {
  function part(k, v) { return blank === k ? HOW_MANY : G1M.numZy(v); }
  return part("a", q.a) + OP_ZY[q.op] + part("b", q.b) + EQ_ZY + part("c", G1M.calc(q));
};
/* 念出來用的讀法：「三加四等於七」 */
G1M.readEq = function (q, blank) { return stripZy(G1M.readEqZy(q, blank)); };
/* 把題目念出來：「三加四等於多少？」（blank 是空格，預設是答案那一格） */
G1M.askEq = function (q, blank) { return G1M.readEq(q, blank || "c") + "？"; };

/* ---------- 2. 隨機出題 ----------
   一上的範圍（筆記 A-3）：
     加法（第 7 單元）：兩個加數 0～10，和 ≤ 10；有加 0；沒有進位。
     減法（第 8 單元）：被減數 ≤ 10，0 ≤ 減數 ≤ 被減數（差 ≥ 0）；有減 0、同數相減；沒有退位。
   做法：先把「範圍內所有的題目」列出來（G1M.poolAdd／G1M.poolSub），再從裡面抽，所以不可能抽到範圍外的題目。

   設定（都可以不寫）：
     max   最大的數（預設 10）：加法的和、減法的被減數都不會超過它
     zero  true＝一定有 0（加法：有一個加數是 0；減法：減 0）／false＝一定沒有／不寫＝都可以
     same  true＝同數（3＋3、5－5）／false＝不要同數／不寫＝都可以
     sum   加法：和一定是這個數（例如 sum: 10 就是「和是 10」）
     from  減法：被減數一定是這個數（例如 from: 10 就是「10 減幾」）
     minSum、maxSum（加法的和）、minA（減法的被減數，預設 1）
   0＋0 和 0－0 不出。 */
function want(flag, has) { return flag === true ? has : flag === false ? !has : true; }
G1M.poolAdd = function (opt) {
  opt = opt || {};
  var max = opt.max == null ? 10 : opt.max, out = [], a, b;
  for (a = 0; a <= max; a++) for (b = 0; a + b <= max; b++) {
    if (a === 0 && b === 0) continue;
    if (!want(opt.zero, a === 0 || b === 0)) continue;
    if (!want(opt.same, a === b)) continue;
    if (opt.sum != null && a + b !== opt.sum) continue;
    if (opt.minSum != null && a + b < opt.minSum) continue;
    if (opt.maxSum != null && a + b > opt.maxSum) continue;
    out.push({ a: a, b: b, op: "+", c: a + b });
  }
  return out;
};
G1M.poolSub = function (opt) {
  opt = opt || {};
  var max = opt.max == null ? 10 : opt.max, minA = Math.max(1, opt.minA || 1), out = [], a, b;
  for (a = minA; a <= max; a++) for (b = 0; b <= a; b++) {
    if (opt.from != null && a !== opt.from) continue;
    if (!want(opt.zero, b === 0)) continue;
    if (!want(opt.same, a === b)) continue;
    out.push({ a: a, b: b, op: "-", c: a - b });
  }
  return out;
};
function copyQ(q) { return { a: q.a, b: q.b, op: q.op, c: q.c }; }
/* 出一題加法。沒有指定 zero 的時候，有 0 的題目比例放低（大約兩成）。設定湊不出題目就回傳 null。 */
G1M.genAdd = function (opt) {
  opt = opt || {};
  var pool = G1M.poolAdd(opt);
  if (opt.zero == null) {
    var nz = pool.filter(function (q) { return q.a > 0 && q.b > 0; });
    if (nz.length && nz.length < pool.length && Math.random() < 0.8) pool = nz;
  }
  return pool.length ? copyQ(G1M.pickOne(pool)) : null;
};
/* 出一題減法。 */
G1M.genSub = function (opt) {
  var pool = G1M.poolSub(opt);
  return pool.length ? copyQ(G1M.pickOne(pool)) : null;
};
/* 出一輪題目（不重複）。清單裡每一項： { n: 幾題, op: "+" 或 "-"（預設 "+"）, 其他同上面的設定 }
   例：G1M.makeSet([{ n: 2, zero: true }, { n: 1, same: true }, { n: 1, sum: 10, zero: false }, { n: 4, zero: false, same: false }])
   → 8 題加法：2 題有 0、1 題同數相加、1 題和是 10、4 題一般。預設會洗牌（第二個參數給 { shuffle: false } 就照順序）。 */
G1M.makeSet = function (specs, opt) {
  opt = opt || {};
  var out = [], seen = {};
  specs.forEach(function (s) {
    var pool = shuffle(s.op === "-" ? G1M.poolSub(s) : G1M.poolAdd(s)), n = s.n == null ? 1 : s.n, got = 0, k, key;
    for (k = 0; k < pool.length && got < n; k++) {
      key = pool[k].a + pool[k].op + pool[k].b;
      if (seen[key]) continue;
      seen[key] = 1; out.push(copyQ(pool[k])); got++;
    }
    for (k = 0; got < n && pool.length; k++, got++) out.push(copyQ(pool[k % pool.length]));     /* 題目不夠多才會重複 */
  });
  return opt.shuffle === false ? out : shuffle(out);
};
/* 檢查一題有沒有在範圍內：數都是 0～max 的整數；加法的和 ≤ max；減法的差 ≥ 0。 */
G1M.valid = function (q, max) {
  max = max == null ? 10 : max;
  function ok(n) { return typeof n === "number" && isFinite(n) && n === Math.floor(n) && n >= 0 && n <= max; }
  if (!q || !ok(q.a) || !ok(q.b)) return false;
  if (q.op === "+") return q.a + q.b <= max;
  if (q.op === "-") return q.b <= q.a;
  return false;
};

/* ---------- 3. 物品和量詞 ----------
   答要有量詞，而且量詞要和東西配對（筆記 D-2）。e 圖、name 名稱（有注音）、mw 量詞（有注音）。
   「個」當量詞讀輕聲 ˙ㄍㄜ（照課本）。要加新的東西，加在這裡。 */
G1M.THINGS = {
  apple:   { e: "🍎", name: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", mw: "顆(ㄎㄜ)" },
  orange:  { e: "🍊", name: "橘(ㄐㄩˊ)子(˙ㄗ)", mw: "顆(ㄎㄜ)" },
  berry:   { e: "🍓", name: "草(ㄘㄠˇ)莓(ㄇㄟˊ)", mw: "顆(ㄎㄜ)" },
  candy:   { e: "🍬", name: "糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)", mw: "顆(ㄎㄜ)" },
  egg:     { e: "🥚", name: "蛋(ㄉㄢˋ)", mw: "顆(ㄎㄜ)" },
  ball:    { e: "⚽", name: "球(ㄑㄧㄡˊ)", mw: "顆(ㄎㄜ)" },
  flower:  { e: "🌸", name: "花(ㄏㄨㄚ)", mw: "朵(ㄉㄨㄛˇ)" },
  fish:    { e: "🐟", name: "魚(ㄩˊ)", mw: "條(ㄊㄧㄠˊ)" },
  bird:    { e: "🐦", name: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", mw: "隻(ㄓ)" },
  frog:    { e: "🐸", name: "青(ㄑㄧㄥ)蛙(ㄨㄚ)", mw: "隻(ㄓ)" },
  dog:     { e: "🐶", name: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", mw: "隻(ㄓ)" },
  cat:     { e: "🐱", name: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", mw: "隻(ㄓ)" },
  rabbit:  { e: "🐰", name: "兔(ㄊㄨˋ)子(˙ㄗ)", mw: "隻(ㄓ)" },
  butterfly: { e: "🦋", name: "蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)", mw: "隻(ㄓ)" },
  car:     { e: "🚗", name: "車(ㄔㄜ)子(˙ㄗ)", mw: "輛(ㄌㄧㄤˋ)" },
  pencil:  { e: "✏️", name: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", mw: "枝(ㄓ)" },
  book:    { e: "📕", name: "書(ㄕㄨ)", mw: "本(ㄅㄣˇ)" },
  balloon: { e: "🎈", name: "氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", mw: "個(˙ㄍㄜ)" },
  cake:    { e: "🧁", name: "蛋(ㄉㄢˋ)糕(ㄍㄠ)", mw: "個(˙ㄍㄜ)" },
  kid:     { e: "🧒", name: "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", mw: "個(˙ㄍㄜ)" },
  cookie:  { e: "🍪", name: "餅(ㄅㄧㄥˇ)乾(ㄍㄢ)", mw: "片(ㄆㄧㄢˋ)" },
  banana:  { e: "🍌", name: "香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)", mw: "根(ㄍㄣ)" },
  sticker: { e: "⭐", name: "貼(ㄊㄧㄝ)紙(ㄓˇ)", mw: "張(ㄓㄤ)" }
};
G1M.thing = function (id) { return G1M.THINGS[id]; };

/* ---------- 4. 畫圖 ----------
   都回傳一段 HTML（行內的 HTML／SVG，沒有外部資源），可以直接放進 innerHTML，或當成題目的 pic。
   圖裡面沒有國字，所以不用注音。大小跟著 CSS 的 --g1m-s 走（手機小、平板大）。 */

/* 4-1 花片／圓點
   G1M.dots(3)                              3 個紅花片
   G1M.dots(3, { n2: 4 })                   3 個紅的、4 個藍的（兩堆）
   G1M.dots(7, { cross: 2 })                7 個，最後 2 個劃掉（拿走）
   設定： color／color2（"red" "blue" "yellow" "green"）、row（一排幾個，預設 5）、
          nums: true（每個花片下面寫 1、2、3…，兩堆連著數）、block: true（每一堆放在一塊色塊上，0 個也看得到空的色塊）、
          anim: true（一個一個跳出來）、hideNums: true（數字先藏起來，之後把 g1m-hidenum 這個 class 拿掉就會出現） */
G1M.dots = function (n, opt) {
  opt = opt || {};
  var row = opt.row || 5, i = 0, num = opt.start || 1, crossFrom = n - (opt.cross || 0);
  function group(cnt, color, first) {
    var h = '<span class="g1m-grp' + (opt.block ? " g1m-block" : "") + '" style="--row:' + Math.max(1, Math.min(row, cnt)) + '">', k;
    for (k = 0; k < cnt; k++, i++) {
      h += '<span class="g1m-cell" style="--i:' + i + '"><i class="g1m-chip c-' + color + (first && k >= crossFrom ? " x" : "") + '"></i>' +
        (opt.nums ? "<small>" + (num++) + "</small>" : "") + "</span>";
    }
    return h + "</span>";
  }
  var h = '<span class="g1m-dots' + (opt.anim ? " g1m-anim" : "") + (opt.hideNums ? " g1m-hidenum" : "") + '" aria-hidden="true">' + group(n, opt.color || "red", true);
  if (opt.n2 != null) h += group(opt.n2, opt.color2 || "blue", false);
  return h + "</span>";
};

/* 4-2 十格板（2 排 × 5 格，上排先放滿；課本沒有「十格板」這個名稱，就是右邊畫○的格子）
   G1M.tenFrame(7)               7 個
   G1M.tenFrame(6, { n2: 3 })    6 個紅的、3 個藍的
   超過 10 個會自動多畫一個（第 6 單元到 30 會用到）。設定：color、color2。 */
G1M.tenFrame = function (n, opt) {
  opt = opt || {};
  var total = n + (opt.n2 || 0), frames = Math.max(1, Math.ceil(total / 10)), h = '<span class="g1m-tens" aria-hidden="true">', f, k, idx;
  for (f = 0; f < frames; f++) {
    h += '<span class="g1m-ten">';
    for (k = 0; k < 10; k++) {
      idx = f * 10 + k;
      h += '<span class="g1m-tc">' + (idx < total ? '<i class="g1m-chip c-' + (idx < n ? opt.color || "red" : opt.color2 || "blue") + '"></i>' : "") + "</span>";
    }
    h += "</span>";
  }
  return h + "</span>";
};

/* 4-3 10 格長條塗兩種顏色（和是 10）
   G1M.strip(3)        前 3 格紅色，後面空著
   G1M.strip(3, 7)     前 3 格紅色，接著 7 格藍色 */
G1M.strip = function (a, b) {
  var h = '<span class="g1m-strip" aria-hidden="true">', k;
  for (k = 0; k < 10; k++) h += '<i class="' + (k < a ? "c-red" : k < a + (b || 0) ? "c-blue" : "") + '"></i>';
  return h + "</span>";
};

/* 4-4 用 emoji 排出一堆東西
   G1M.things("🍎", 5)                              5 顆蘋果
   G1M.things("🌹", 3, { n2: 4, emoji2: "🌼" })     3 朵紅花和 4 朵黃花（兩堆）
   G1M.things("🍎", 7, { cross: 2 })                7 顆蘋果，最後 2 顆劃掉
   設定： row（一排幾個，預設 5）、block（色塊底）、nums（下面寫 1、2、3…）、hideNums、anim、
          tap: true（每一個都是可以點的按鈕，大一點；自己在外面接 click，點到的加上 class "x" 就會劃掉）、
          cls（多加的 class，例如 "g1m-wait"：第二堆先藏起來） */
G1M.things = function (emoji, n, opt) {
  opt = opt || {};
  var row = opt.row || 5, i = 0, num = 1, crossFrom = n - (opt.cross || 0), tag = opt.tap ? "button" : "span";
  function group(cnt, e, first) {
    var h = '<span class="g1m-grp' + (opt.block ? " g1m-block" : "") + '" style="--row:' + Math.max(1, Math.min(row, cnt)) + '">', k;
    for (k = 0; k < cnt; k++, i++) {
      h += "<" + tag + (opt.tap ? ' type="button"' : "") + ' class="g1m-th' + (first && k >= crossFrom ? " x" : "") + '" data-i="' + i + '" style="--i:' + i + '"><span>' + e + "</span>" +
        (opt.nums ? "<small>" + (num++) + "</small>" : "") + "</" + tag + ">";
    }
    return h + "</span>";
  }
  var h = '<span class="g1m-things' + (opt.tap ? " g1m-tap" : "") + (opt.anim ? " g1m-anim" : "") + (opt.hideNums ? " g1m-hidenum" : "") + (opt.cls ? " " + opt.cls : "") + '"' +
    (opt.tap ? "" : ' aria-hidden="true"') + ">" + group(n, emoji, true);
  if (opt.n2 != null) h += group(opt.n2, opt.emoji2 || emoji, false);
  return h + "</span>";
};

/* 4-5 一對一比多少（第 8 單元「多幾個、少幾個」的標準圖；第 3、6 單元比多少也可以用）
   G1M.compare(8, 5)                                上排 8 個紅圈、下排 5 個藍圈，一個對一個連線，多出來的 3 個有黃色的底
   G1M.compare(8, 5, { e1: "🏀", e2: "⚽" })         圈圈換成 emoji
   設定： lab1／lab2（每一排最前面的小圖）、lines: false（先不要畫連線）、anim: true（連線一條一條畫出來）、
          mark: false（不要把多出來的標出來）、ghost: true（少的那一排用虛線的圈補到一樣多，表示「少的」） */
G1M.compare = function (a, b, opt) {
  opt = opt || {};
  var n = Math.max(a, b, 1), lo = Math.min(a, b), k;
  function rowHTML(cnt, e, color, lab) {
    var h = '<span class="g1m-cmplab">' + (lab || "") + "</span>";
    for (k = 0; k < n; k++) {
      if (k < cnt) h += '<span class="g1m-cc' + (k >= lo && opt.mark !== false ? " g1m-extra" : "") + '">' + (e || '<i class="g1m-chip c-' + color + '"></i>') + "</span>";
      else h += '<span class="g1m-cc">' + (opt.ghost ? '<i class="g1m-chip g1m-ghost"></i>' : "") + "</span>";
    }
    return h;
  }
  var h = '<span class="g1m-cmp' + (opt.anim ? " g1m-anim" : "") + (opt.lines === false ? " g1m-nolines" : "") + '" style="--n:' + n + '" aria-hidden="true">' + rowHTML(a, opt.e1, "red", opt.lab1) + "<span></span>";
  for (k = 0; k < n; k++) h += "<span>" + (k < lo ? '<i class="g1m-cl" style="--i:' + k + '"></i>' : "") + "</span>";
  return h + rowHTML(b, opt.e2, "blue", opt.lab2) + "</span>";
};

/* 4-6 鐘面（第 9 單元：只有整點和半點）
   G1M.clock(3, 0)     3 點鐘；G1M.clock(3, 30)   3 點半（短針會在 3 和 4 的正中間）
   照課本：長針藍色、短針紅色；數字 1～12；沒有秒針。
   設定： shade: true（右半邊塗淡色，表示長針走了半圈）、hands: false（不畫指針）、small: true（小一點）、label（給報讀軟體的文字） */
G1M.clock = function (h, m, opt) {
  opt = opt || {};
  m = m || 0;
  var R = Math.PI / 180, k, a, r1;
  /* 從中心往 deg 度（12 點方向是 0 度，順時針）走 r 的那一點，寫成 x1="…" y1="…" 中間那一段 */
  function xy(deg, r, n) { return (100 + r * Math.sin(deg * R)).toFixed(1) + '" y' + n + '="' + (100 - r * Math.cos(deg * R)).toFixed(1); }
  var s = '<svg class="g1m-clock' + (opt.small ? " g1m-sm" : "") + '" viewBox="0 0 200 200" role="img" aria-label="' + esc(opt.label || "時鐘") + '">' +
    '<circle cx="100" cy="100" r="96" fill="#fff" stroke="#2b2d42" stroke-width="5"/>';
  if (opt.shade) s += '<path d="M100 100 L100 10 A90 90 0 0 1 100 190 Z" fill="#dbeafe"/>';
  for (k = 0; k < 60; k++) {
    a = k * 6; r1 = k % 5 === 0 ? 82 : 87;
    s += '<line x1="' + xy(a, r1, "1") + '" x2="' + xy(a, 92, "2") + '" stroke="#2b2d42" stroke-width="' + (k % 5 === 0 ? 3 : 1.2) + '"/>';
  }
  for (k = 1; k <= 12; k++) {
    s += '<text x="' + (100 + 68 * Math.sin(k * 30 * R)).toFixed(1) + '" y="' + (100 - 68 * Math.cos(k * 30 * R)).toFixed(1) + '" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="800" fill="#2b2d42">' + k + "</text>";
  }
  if (opt.hands !== false) {
    s += '<line class="g1m-hh" x1="100" y1="100" x2="' + xy((h % 12) * 30 + m * 0.5, 40, "2") + '" stroke="#e03131" stroke-width="8" stroke-linecap="round"/>' +      /* 短針：紅色 */
         '<line class="g1m-mh" x1="100" y1="100" x2="' + xy(m * 6, 70, "2") + '" stroke="#1d6fd8" stroke-width="5" stroke-linecap="round"/>';                        /* 長針：藍色 */
  }
  return s + '<circle cx="100" cy="100" r="6" fill="#2b2d42"/></svg>';
};

/* 4-7 分合圖（第 4 單元；課本沒有給名稱，就是方框加斜線的圖）
   G1M.bond({ whole: 7, a: 3, b: 4 })                          分：上面 1 個方框寫總數，下面 2 個方框寫兩部分
   G1M.bond({ whole: 7, a: 3, b: 4 }, { dir: "join" })         合：上面 2 個方框寫兩部分，下面 1 個方框寫總數
   設定： blank: "whole"／"a"／"b"（或陣列）＝這一格先不寫，畫成藍色虛線框，裡面是「？」；fill: { a: 3 }＝把孩子填的數顯示在空格裡 */
G1M.bond = function (v, opt) {
  opt = opt || {};
  var join = opt.dir === "join", blanks = [].concat(opt.blank || []), fill = opt.fill || {};
  var pos = join ? { a: [10, 6], b: [102, 6], whole: [56, 80] } : { whole: [56, 6], a: [10, 80], b: [102, 80] };
  var s = '<svg class="g1m-bond" viewBox="0 0 160 130" role="img" aria-label="' + esc(opt.label || "分合圖") + '">';
  s += join ? '<path d="M34 50 L80 80 M126 50 L80 80" stroke="#2b2d42" stroke-width="3" fill="none"/>'
            : '<path d="M80 50 L34 80 M80 50 L126 80" stroke="#2b2d42" stroke-width="3" fill="none"/>';
  ["whole", "a", "b"].forEach(function (k) {
    var p = pos[k], blank = blanks.indexOf(k) >= 0, txt = blank ? (fill[k] != null ? fill[k] : "？") : v[k];
    s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="48" height="44" rx="8" fill="' + (blank ? "#eef5ff" : "#fff") + '" stroke="' + (blank ? "#4d96ff" : "#2b2d42") + '" stroke-width="3"' + (blank ? ' stroke-dasharray="6 4"' : "") + "/>" +
      '<text x="' + (p[0] + 24) + '" y="' + (p[1] + 23) + '" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="800" fill="#2b2d42">' + esc(txt == null ? "" : txt) + "</text>";
  });
  return s + "</svg>";
};

/* ---------- 5. 數字鍵盤 ----------
   一年級不用系統鍵盤，都用畫面上的大按鈕。
   var kp = G1M.keypad(元素, { max: 10, onPick: function (n) {}, onDigit: function (d) {}, onBack: function () {}, onOk: function () {}, onOp: function (op) {} });
   ・max ≤ 10（預設 10）：0～max 一個數一顆按鈕，按了就呼叫 onPick(數)。
   ・max > 10（例如第 6 單元 max: 30）：0～9 加「⌫ 擦掉」和「✔ 好了」，按數字呼叫 onDigit(0～9)、擦掉呼叫 onBack()、好了呼叫 onOk()。
     （兩位數要怎麼組起來、有沒有超過 max，G1M.fill 已經處理好了。）
   ・kp.setMode("op")：換成「＋」「－」兩顆大按鈕（選符號用），按了呼叫 onOp("+"／"-")；kp.setMode("num") 換回數字。
   ・kp.hide()：收起來。 */
G1M.keypad = function (host, opt) {
  host = $(host); opt = opt || {};
  var max = opt.max == null ? 10 : opt.max, digits = max > 10, mode = "num";
  /* 手機一排 6 顆：0～10 的最後一顆「10」佔兩格，剛好排滿兩排 */
  function key(k) { return '<button type="button" class="g1m-key' + (!digits && k === max && (max + 1) % 6 === 5 ? " g1m-span2" : "") + '" data-n="' + k + '">' + k + "</button>"; }
  function draw() {
    var h, k;
    if (mode === "op") {
      h = '<div class="g1m-keys g1m-keys-op"><button type="button" class="g1m-key" data-op="+" aria-label="加號">＋</button><button type="button" class="g1m-key" data-op="-" aria-label="減號">－</button></div>';
    } else if (!digits) {
      h = '<div class="g1m-keys g1m-keys-pick">';
      for (k = 0; k <= max; k++) h += key(k);
      h += "</div>";
    } else {
      h = '<div class="g1m-keys g1m-keys-digit">' + [1, 2, 3, 4, 5].map(key).join("") + '<button type="button" class="g1m-key g1m-key-back" data-act="back" aria-label="擦掉">⌫</button>' +
        [6, 7, 8, 9, 0].map(key).join("") + '<button type="button" class="g1m-key g1m-key-ok" data-act="ok" aria-label="好了">✔</button></div>';
    }
    host.innerHTML = h;
  }
  host.onclick = function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".g1m-key") : null;
    if (!b || b.disabled) return;
    if (b.hasAttribute("data-op")) { if (opt.onOp) opt.onOp(b.getAttribute("data-op")); }
    else if (b.getAttribute("data-act") === "back") { if (opt.onBack) opt.onBack(); }
    else if (b.getAttribute("data-act") === "ok") { if (opt.onOk) opt.onOk(); }
    else if (digits) { if (opt.onDigit) opt.onDigit(+b.getAttribute("data-n")); }
    else if (opt.onPick) opt.onPick(+b.getAttribute("data-n"));
  };
  draw();
  return {
    el: host, digits: digits,
    setMode: function (m) { m = m === "op" ? "op" : "num"; if (m !== mode) { mode = m; draw(); } },
    hide: function () { host.innerHTML = ""; host.onclick = null; }
  };
};

/* ---------- 6. 算式填空 ----------
   6-1 一題：G1M.fill(元素, 題, 設定)
   題：
     { a: 3, b: 4, op: "+",                 ← 算式（一定要在範圍內，不然會丟出錯誤）
       blank: "c",                          ← 哪一格是空格："a"（第一個數：加數／被減數）、"b"（第二個數）、"c"（答案：和／差）、"op"（符號）
                                              可以給陣列：["a","b","c"] 是「看圖寫算式」（三個格子加一個印好的符號）；
                                              ["a","op","b","c"] 連符號也自己選（加還是減）。不寫就是 "c"。
       ans: { pre: "剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)", unit: "顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)" } }
                                            ← 有 ans 就多一行「答：剩下 □ 顆蘋果」（文字題用；unit 一定要有量詞）
   設定： { max: 10（鍵盤最大的數）, auto: true／false（填滿就自動對答案；預設：只有一個空格而且是 0～10 的鍵盤才會）,
           ink: true（用手寫，不用鍵盤；頁面要載入 ink.js，最大到 10）,
           onDone: function (對不對, { val: 孩子填的, expect: 正確的 }) {} }
   玩法：亮起來的格子是現在要填的；按數字就填進去，自動跳到下一格；點別的格子可以回去改；都填好了按「好了」。
        加法兩個加數都自己填的時候，3＋4 寫成 4＋3 也算對。
        對完答案：對的格子變綠色；錯的格子變黃色，而且換成正確的數。 */
G1M.fill = function (host, item, opt) {
  host = $(host); opt = opt || {};
  var max = opt.max == null ? 10 : opt.max;
  if (!G1M.valid(item, max)) throw new Error("G1M.fill：這一題超出範圍（0～" + max + "）：" + item.a + " " + item.op + " " + item.b);
  var blanks = [].concat(item.blank || "c");
  var order = ["a", "op", "b", "c"].filter(function (k) { return blanks.indexOf(k) >= 0; });
  if (item.ans) order.push("ans");
  var c = G1M.calc(item), expect = { a: item.a, op: item.op, b: item.b, c: c, ans: c };
  var val = {}, cur = 0, locked = false, kp, inks = {};
  var auto = opt.auto != null ? !!opt.auto : (order.length === 1 && max <= 10);
  function has(k) { return order.indexOf(k) >= 0; }
  function tok(k) {
    if (has(k)) return '<button type="button" class="g1m-box' + (k === "op" ? " g1m-opbox" : "") + '" data-k="' + k + '" aria-label="空格"></button>';
    return k === "op" ? '<span class="g1m-op">' + SYM[item.op] + "</span>" : '<span class="g1m-n">' + expect[k] + "</span>";
  }
  var h = '<div class="g1m-fill">';
  if (item.ans) h += '<div><span class="g1m-lab">' + zy(T.eq) + "</span></div>";
  h += '<div class="g1m-eq">' + tok("a") + tok("op") + tok("b") + '<span class="g1m-op">＝</span>' + tok("c") + "</div>";
  if (item.ans) {
    h += '<div class="g1m-ans"><span class="g1m-lab">' + zy(T.ans) + "</span>" + (item.ans.pre ? "<span>" + zy(item.ans.pre) + "</span>" : "") +
      '<button type="button" class="g1m-box" data-k="ans" aria-label="空格"></button>' + (item.ans.unit ? "<span>" + zy(item.ans.unit) + "</span>" : "") + "</div>";
  }
  h += '<div class="g1m-keyhost"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1m-ok' + (auto ? " g1-hidden" : "") + '" disabled>' + zy(T.ok) + "</button></div></div>";
  host.innerHTML = h;
  var okBtn = host.querySelector(".g1m-ok");
  function box(k) { return host.querySelector('.g1m-box[data-k="' + k + '"]'); }
  function show(k) { var v = val[k]; box(k).textContent = v == null ? "" : k === "op" ? SYM[v] : v; }
  function select(i) {
    cur = i;
    order.forEach(function (k, j) { box(k).classList.toggle("cur", j === i); });
    kp.setMode(order[i] === "op" ? "op" : "num");
  }
  function allFilled() { return order.every(function (k) { return val[k] != null; }); }
  function advance() {
    var j, n = order.length;
    for (j = 1; j <= n; j++) if (val[order[(cur + j) % n]] == null) { select((cur + j) % n); return; }
    if (auto) check();                 /* 都填好了 */
  }
  function put(v, ink) {
    if (locked) return;
    val[order[cur]] = v; box(order[cur]).classList.remove("ikI"); show(order[cur]);
    inks[order[cur]] = ink; if (ink) root.G1Ink.show(box(order[cur]), ink);   /* 格子裡放他自己寫的字 */
    okBtn.disabled = !allFilled();
    advance();
  }
  /* ink: true 就用手寫的大格子（ink.js），用法和鍵盤一樣 */
  kp = (opt.ink && root.G1Ink && root.G1Buddy && max <= 10 ? root.G1Ink.pad : G1M.keypad)(host.querySelector(".g1m-keyhost"), {
    full: allFilled,
    first: function () { var k = order[cur]; return item.op === "+" && has("a") && has("b") && (k === "a" || k === "b") ? [expect.a, expect.b] : k === "op" ? [] : [expect[k]]; },
    max: max,
    onPick: put,
    onOp: put,
    onDigit: function (d) {            /* 兩位數：接在後面；超過 max 就重新開始 */
      if (locked) return;
      var k = order[cur], v = val[k] == null ? d : val[k] * 10 + d;
      if (v > max || String(v).length > 2) v = d;
      val[k] = v; show(k); okBtn.disabled = !allFilled();
    },
    onBack: function () { if (locked) return; val[order[cur]] = null; show(order[cur]); okBtn.disabled = true; },
    onOk: function () { if (locked) return; if (allFilled()) check(); else if (val[order[cur]] != null) advance(); }
  });
  order.forEach(function (k, j) { box(k).addEventListener("click", function () { if (!locked) select(j); }); });
  okBtn.addEventListener("click", function () { if (allFilled()) check(); });
  function check() {
    if (locked) return;
    locked = true;
    var e = { a: expect.a, op: expect.op, b: expect.b, c: expect.c, ans: expect.ans }, ok = true;
    if (item.op === "+" && has("a") && has("b") && val.a === e.b && val.b === e.a) { e.a = val.a; e.b = val.b; }     /* 3＋4 寫成 4＋3 也對 */
    order.forEach(function (k) {
      var b = box(k), good = val[k] === e[k];
      b.classList.remove("cur"); b.classList.add(good ? "ok" : "try"); b.disabled = true;
      if (!good) { ok = false; b.classList.remove("ikI"); b.textContent = k === "op" ? SYM[e[k]] : e[k]; if (inks[k]) root.G1Ink.was(b, inks[k]); }
      else if (inks[k]) root.G1Ink.stand(b, inks[k]);   /* 寫對的站起來 */
    });
    kp.hide();
    okBtn.classList.add("g1-hidden");
    if (opt.onDone) opt.onDone(ok, { val: val, expect: e });
  }
  select(0);
  return { el: host, check: check, isLocked: function () { return locked; } };
};

/* 回饋框：和 G1.fb 一樣，但是「畫面上的字」和「念出來的字」分開給（算式的符號念不出來，要另外給讀法）。
   G1M.fb(元素, "good"／"try"／"info", 畫面上的 HTML, 念出來的字)；kind 給空字串就收起來。 */
G1M.sayBtn = function (text) { return '<button type="button" class="g1-say" data-say="' + esc(text) + '" aria-label="念出來">🔊</button>'; };
G1M.fb = function (el, kind, html, sayText) {
  el = $(el);
  if (!el) return;
  if (!kind) { el.className = "g1-fb"; el.innerHTML = ""; return; }
  el.className = "g1-fb show " + kind;
  el.innerHTML = '<div class="g1-fbt">' + html + "</div>" + (sayText ? G1M.sayBtn(sayText) : "");
};
/* 把一個元素捲到看得到的地方（只捲剛好夠的距離）。回饋和「下一題」出現在下面的時候用，孩子不用自己往下滑。
   math.css 有留下面分頁列的高度（scroll-margin-bottom），不會被分頁列蓋住。 */
G1M.reveal = function (el) {
  el = $(el);
  try { if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" }); } catch (e) {}
};
/* 答錯時的示範：用花片把正確的算式排出來（一個一個跳出來，下面寫 1、2、3…）。
   加法：兩堆花片（紅、藍）合起來數；減法：先排被減數那麼多個，把拿走的劃掉。 */
G1M.demo = function (q) {
  var pic = q.op === "-" ? G1M.dots(q.a, { cross: q.b, nums: true, anim: true })
                         : G1M.dots(q.a, { n2: q.b, nums: true, anim: true, block: true });
  return '<div class="g1m-demobox"><p>' + zy(T.demo) + "</p>" + pic + '<div class="g1m-demoeq">' + G1M.eqText(q) + "</div></div>";
};
/* 大大的算式＋「讀作『三加四等於七』」＋🔊（學一學用） */
G1M.eqShow = function (q) {
  return '<div class="g1m-eqshow"><div class="g1m-eq">' + G1M.eqText(q) + '</div><div class="g1-sayrow"><div>' + zy(T.readAs + "「" + G1M.readEqZy(q) + "」。") + "</div>" + G1M.sayBtn(G1M.readEq(q)) + "</div></div>";
};

/* 6-2 一輪：G1M.drill(元素, 題目陣列或「回傳題目陣列的函式」, 設定)
   「算算看」「看圖寫算式」「文字題」「小測驗」都用它。一題除了 G1M.fill 的寫法，還可以加：
     pic:  題目上面的圖（HTML，例如 G1M.things(…)）
     q:    題目的字（有注音）。不寫就顯示「算算看！」
     say:  🔊 念的字。不寫：有 q 就念 q；沒有 q 就念算式（「三加四等於多少？」）
     tip:  答完以後的說明（有注音），可以不寫
     demo: false＝答錯不要示範；或給一段 HTML 當示範。不寫就用花片示範（G1M.demo）
   設定： { page: G1.page(…), id: "calc"（紀錄用的活動代號）, max: 10, ink: true（用手寫）, q: 每一題共用的題目字,
           intro: "開始前的說明（有注音）"（有 intro 才會先出現「開始」按鈕）, autoSay: true（每一題自動念題目；要搭配 intro）,
           bonus: 1（做完再加幾顆星）, onDone: function (答對, 總題數) {} }
   規則：答對一題 1 顆星；答錯不扣分，馬上顯示正確的算式、念出來，並用花片示範。
         一輪做完，答錯的（最多 3 題）再來一次，全部看過一遍再寫才記得住；紀錄（對幾題）算第一次的。 */
G1M.drill = function (host, items, opt) {
  host = $(host); opt = opt || {};
  var page = opt.page, list = [], i = 0, right = 0, first = null;   /* first：第一輪的成績 [對幾題, 共幾題]，有值就是在做「再來一次」 */
  function begin() {
    var src = typeof items === "function" ? items() : items;
    list = src.map(function (s) { return { src: s, ok: null }; }); i = 0; right = 0; first = null;
    draw();
  }
  function intro() {
    host.innerHTML = '<div class="g1-qt g1m-center">' + zy(opt.intro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + zy(G1.T.start) + "</button></div>";
    host.querySelector(".g1-start").addEventListener("click", begin);
  }
  function sayText(s) {
    if (s.say) return s.say;
    if (s.q || opt.q) return G1.plain(s.q || opt.q);
    var b = [].concat(s.blank || "c");
    return G1M.askEq(s, b.length === 1 ? b[0] : "c");
  }
  function draw() {
    var it = list[i], s = it.src, q = s.q || opt.q || T.calc, h = G1.progHTML(list, i);
    if (s.pic) h += '<div class="g1m-pic">' + s.pic + "</div>";
    h += '<div class="g1-qrow"><div class="g1-qt">' + zy(q) + '</div><button type="button" class="g1-say g1m-qsay" aria-label="念題目">🔊</button></div>' +
      '<div class="g1m-fillhost"></div><div class="g1-fb" aria-live="polite"></div><div class="g1m-demohost"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    host.innerHTML = (first ? '<div class="g1-tip g1m-center">🔁 ' + zy(T.redo) + "</div>" : "") + h;
    host.querySelector(".g1m-qsay").addEventListener("click", function () { G1.say(sayText(s)); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    G1M.fill(host.querySelector(".g1m-fillhost"), s, { max: opt.max, auto: opt.auto, ink: opt.ink, onDone: answered });
    if (opt.autoSay || s.autoSay) G1.say(sayText(s));
  }
  function answered(ok, info) {
    var it = list[i], s = it.src, fb = host.querySelector(".g1-fb");
    var eq = { a: info.expect.a, b: info.expect.b, op: s.op }, read = G1M.readEq(eq);
    var eqH = '<span class="g1m-fbeq">' + G1M.eqText(eq) + "</span>";
    var ansH = s.ans ? "<br>" + zy(T.ans + (s.ans.pre || "")) + " " + G1M.calc(s) + " " + zy(s.ans.unit || "") : "";
    var ansSay = s.ans ? "答，" + G1.plain((s.ans.pre || "") + G1M.numSay(G1M.calc(s)) + (s.ans.unit || "")) + "。" : "";
    var tipH = s.tip ? "<br>" + zy(s.tip) : "", tipSay = s.tip ? G1.plain(s.tip) : "";
    it.ok = ok;
    if (ok) {
      right++; G1.beep(true);
      if (page) page.addStars(1, host.querySelector(".g1m-eq"));
      G1M.fb(fb, "good", zy(G1.T.right) + " " + eqH + ansH + tipH, read + "。" + ansSay + tipSay);
      G1.say(read + "。");
    } else {
      G1.beep(false);
      G1M.fb(fb, "try", zy(G1.T.answerIs) + " " + eqH + ansH + tipH, "答案是，" + read + "。" + ansSay + tipSay);
      G1.say("答案是，" + read + "。" + ansSay);
      if (s.demo !== false && opt.demo !== false) host.querySelector(".g1m-demohost").innerHTML = typeof s.demo === "string" ? s.demo : G1M.demo(eq);
    }
    host.querySelector(".g1-next").classList.remove("g1-hidden");
    G1M.reveal(host.querySelector(".g1-next"));
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus, bad = list.filter(function (x) { return !x.ok; }).slice(0, 3), n = list.length, all = right;
    if (first) { n = first[1]; all += first[0]; right = first[0]; }
    else if (bad.length && opt.redo !== false) { first = [right, n]; list = bad.map(function (x) { return { src: x.src, ok: null }; }); i = 0; right = 0; draw(); G1.say(T.redo); return; }
    first = null;
    if (page) { page.addStars(bonus, host); if (opt.id) page.finish(opt.id, right, n); }
    G1.finishPanel(host, right, n, all + bonus, begin);
    if (opt.onDone) opt.onDone(right, n);
  }
  if (opt.intro) intro(); else begin();
  return { restart: opt.intro ? intro : begin };
};

root.G1M = G1M;
if (typeof module !== "undefined" && module.exports) module.exports = G1M;      /* 給 node 的測試腳本用 */
})(typeof window !== "undefined" ? window : globalThis);
