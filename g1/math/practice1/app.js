/* ======================================================================
   一年級數學「加強練習（一）」── 把幾種容易錯的題型集中練習。這一頁的資料、出題和遊戲都在這個檔。
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（出題工具、花片、一對一比多少、數字鍵盤、算式填空）。
   寫法照範本單元：../unit7/（加法）、../unit8/（減法、比較型）、../unit2/（一輪題目 round、點圖作答）。

   五個分頁（每一個都是一輪 6 題，做完有「再玩一次」）：
     1. 加減 0   a＋0、0＋a、a－0、a－a：按數字回答（G1M.drill）。
     2. 答案     給一個目標數和 4 個算式，把答案等於目標數的都點起來，再按「選好了」。答對的算式裡一定有一個加 0（或減 0）。
     3. 一樣     兩個算式的答案一不一樣（大約一半一樣）。答完兩邊的答案都會顯示出來。
     4. 多少     比較型（多幾個／少幾個：同一組數字兩種問法都會出）和部分型（全部裡的一部分）混著出。只按答案，答完顯示算式。
     5. 讀題     先看清楚題目要找什麼：4 條線裡找直線（或曲線）；三個小朋友（有一個站在箱子上）誰最高（或最矮）。

   出題範圍（和 ../README.md 一樣）：加法兩個加數 0～10、和 ≤ 10；減法被減數 ≤ 10、差 ≥ 0；只有橫式；
     沒有 ＞＜＝ 比較符號、沒有「十位、個位」。算式都是從 G1M.poolAdd／G1M.poolSub／G1M.makeSet 裡挑的（挑不到範圍外的）。
   題目、情境都是自己寫的（不是把考卷搬上來），不放人名。圖只用 emoji 和這裡畫的行內 SVG；答案不靠顏色。
   檔案中間把出題的函式交給 node 測試用（module.exports）；後半段才是畫面。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
var PAGE_ID = "math-p1";                    /* 紀錄存在 localStorage 的 g1:page:math-p1 */

/* ---------------- 小工具 ---------------- */
var zy = G1.zy;
function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
function sayOf(t) { return G1.plain(t); }
function ri(lo, hi) { return G1M.rand(lo, hi); }
function rf(lo, hi) { return lo + Math.random() * (hi - lo); }
/* 算式的樣子和讀法（不含答案）：「7 ＋ 1」「七加一」 */
function eqFace(q) { return q.a + " " + G1M.SYM[q.op] + " " + q.b; }
function readFace(q) { return G1M.numSay(q.a) + (q.op === "-" ? "減" : "加") + G1M.numSay(q.b); }
function keyOf(q) { return q.a + q.op + q.b; }
function eqSpan(t) { return '<span class="g1m-fbeq">' + t + "</span>"; }
function copyQ(q) { return { a: q.a, b: q.b, op: q.op, c: G1M.calc(q) }; }
/* 範圍內所有的加法（或減法）算式 */
function poolOf(op) { return op === "-" ? G1M.poolSub({}) : G1M.poolAdd({}); }
/* 加 0、0 加、減 0 */
function isZero(q) { return q.op === "+" ? (q.a === 0 || q.b === 0) : q.b === 0; }
/* 算式小卡裡面的字：上面是算式，下面是「＝ ？」；答完換成「＝ 8」 */
function eqCard(q, shown) { return '<span class="p1-face">' + eqFace(q) + '</span><span class="p1-res">＝ ' + (shown ? q.c : "？") + "</span>"; }

/* ---------------- 資料（給孩子看的字都有注音） ---------------- */
var T_OK = "✅ 選(ㄒㄩㄢˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)";
var T_SECOND = "👍 這(ㄓㄜˋ)次(ㄘˋ)找(ㄓㄠˇ)對(ㄉㄨㄟˋ)了(˙ㄌㄜ)！";
var YES = "一(ㄧˊ)樣(ㄧㄤˋ)", NO = "不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)";      /* 「不」後面的「一」讀二聲，所以「不」還是四聲（和 unit7、unit8 一樣） */
var AND = "和(ㄏㄢˋ)";

/* 1. 加 0、減 0。0＋0、0－0 偶爾出一題（G1M 的出題工具平常不出）；不要的話把 ZERO_ZERO 改成 false。 */
var ZERO_ZERO = false;
var ZERO_TIP = {
  add0: "加(ㄐㄧㄚ) 0，沒(ㄇㄟˊ)有(ㄧㄡˇ)變(ㄅㄧㄢˋ)多(ㄉㄨㄛ)，數(ㄕㄨˋ)量(ㄌㄧㄤˋ)不(ㄅㄨˊ)變(ㄅㄧㄢˋ)。",
  sub0: "減(ㄐㄧㄢˇ) 0，沒(ㄇㄟˊ)有(ㄧㄡˇ)拿(ㄋㄚˊ)走(ㄗㄡˇ)，數(ㄕㄨˋ)量(ㄌㄧㄤˋ)不(ㄅㄨˊ)變(ㄅㄧㄢˋ)。",
  same: "全(ㄑㄩㄢˊ)部(ㄅㄨˋ)拿(ㄋㄚˊ)走(ㄗㄡˇ)，就(ㄐㄧㄡˋ)剩(ㄕㄥˋ) 0。",
  zz:   "本(ㄅㄣˇ)來(ㄌㄞˊ)就(ㄐㄧㄡˋ)沒(ㄇㄟˊ)有(ㄧㄡˇ)，還(ㄏㄞˊ)是(ㄕˋ) 0。"
};

/* 2. 答案是幾 */
var TARGET_Q = "哪(ㄋㄚˇ)些(ㄒㄧㄝ)算(ㄙㄨㄢˋ)式(ㄕˋ)的(˙ㄉㄜ)答(ㄉㄚˊ)案(ㄢˋ)是(ㄕˋ) {t}？都(ㄉㄡ)點(ㄉㄧㄢˇ)起(ㄑㄧˇ)來(ㄌㄞˊ)，再(ㄗㄞˋ)按(ㄢˋ)「選(ㄒㄩㄢˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)」。";
var TARGET_CORE = "答(ㄉㄚˊ)案(ㄢˋ)是(ㄕˋ) {t} 的(˙ㄉㄜ)有(ㄧㄡˇ) {k} 個(˙ㄍㄜ)。";
var TARGET_ZERO = { "+": "{eq}：加(ㄐㄧㄚ) 0，數(ㄕㄨˋ)量(ㄌㄧㄤˋ)不(ㄅㄨˊ)變(ㄅㄧㄢˋ)。",
                    "-": "{eq}：減(ㄐㄧㄢˇ) 0，數(ㄕㄨˋ)量(ㄌㄧㄤˋ)不(ㄅㄨˊ)變(ㄅㄧㄢˋ)。" };
var TARGET_ZERO_SAY = { "+": "加零，數量不變。", "-": "減零，數量不變。" };
/* 第一次沒選對的提示：漏選（miss）、多選（extra）分開說 */
var TARGET_HINT = {
  miss:  "還(ㄏㄞˊ)有(ㄧㄡˇ) {m} 個(˙ㄍㄜ)也(ㄧㄝˇ)是(ㄕˋ) {t}，再(ㄗㄞˋ)找(ㄓㄠˇ)找(ㄓㄠˇ)看(ㄎㄢˋ)。",
  extra: "你(ㄋㄧˇ)選(ㄒㄩㄢˇ)的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)，有(ㄧㄡˇ) {x} 個(˙ㄍㄜ)不(ㄅㄨˊ)是(ㄕˋ) {t}，再(ㄗㄞˋ)算(ㄙㄨㄢˋ)算(ㄙㄨㄢˋ)看(ㄎㄢˋ)。",
  both:  "你(ㄋㄧˇ)選(ㄒㄩㄢˇ)的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)，有(ㄧㄡˇ) {x} 個(˙ㄍㄜ)不(ㄅㄨˊ)是(ㄕˋ) {t}；還(ㄏㄞˊ)有(ㄧㄡˇ) {m} 個(˙ㄍㄜ)是(ㄕˋ) {t} 的(˙ㄉㄜ)沒(ㄇㄟˊ)選(ㄒㄩㄢˇ)到(ㄉㄠˋ)。再(ㄗㄞˋ)找(ㄓㄠˇ)找(ㄓㄠˇ)看(ㄎㄢˋ)。",
  zero: { "+": "想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)：加(ㄐㄧㄚ) 0，數(ㄕㄨˋ)量(ㄌㄧㄤˋ)會(ㄏㄨㄟˋ)變(ㄅㄧㄢˋ)嗎(˙ㄇㄚ)？",
          "-": "想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)：減(ㄐㄧㄢˇ) 0，數(ㄕㄨˋ)量(ㄌㄧㄤˋ)會(ㄏㄨㄟˋ)變(ㄅㄧㄢˋ)嗎(˙ㄇㄚ)？" }
};

/* 3. 一樣嗎 */
var SAME_Q = "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)算(ㄙㄨㄢˋ)式(ㄕˋ)的(˙ㄉㄜ)答(ㄉㄚˊ)案(ㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)嗎(˙ㄇㄚ)？";
var SAME_CORE = {
  y: "{e1}，{e2}，答(ㄉㄚˊ)案(ㄢˋ)都(ㄉㄡ)是(ㄕˋ) {c1}，" + YES + "。",
  n: "{e1}，{e2}，一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ) {c1}，一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ) {c2}，" + NO + "。"
};
var SAME_DEMO = "用(ㄩㄥˋ)花(ㄏㄨㄚ)片(ㄆㄧㄢˋ)排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)：上(ㄕㄤˋ)面(ㄇㄧㄢˋ) {c1} 個(˙ㄍㄜ)，下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ) {c2} 個(˙ㄍㄜ)。";

/* 4. 多幾個、少幾個（比較型）：e1／e2 圖、n1／n2 名稱、mw 量詞（兩種東西的量詞要一樣）。
      emoji 的顏色各平台不一樣，所以只挑「形狀就不一樣」的東西，名稱裡也不提顏色。 */
var CMP = [
  { e1: "🍎", e2: "🍊", n1: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", n2: "橘(ㄐㄩˊ)子(˙ㄗ)", mw: "顆(ㄎㄜ)" },
  { e1: "🐶", e2: "🐱", n1: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", n2: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", mw: "隻(ㄓ)" },
  { e1: "🏀", e2: "⚽", n1: "籃(ㄌㄢˊ)球(ㄑㄧㄡˊ)", n2: "足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", mw: "顆(ㄎㄜ)" },
  { e1: "🚗", e2: "🚌", n1: "汽(ㄑㄧˋ)車(ㄔㄜ)", n2: "公(ㄍㄨㄥ)車(ㄔㄜ)", mw: "輛(ㄌㄧㄤˋ)" },
  { e1: "🐰", e2: "🐸", n1: "兔(ㄊㄨˋ)子(˙ㄗ)", n2: "青(ㄑㄧㄥ)蛙(ㄨㄚ)", mw: "隻(ㄓ)" },
  { e1: "🐦", e2: "🦋", n1: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", n2: "蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)", mw: "隻(ㄓ)" },
  { e1: "✏️", e2: "🖍️", n1: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", n2: "蠟(ㄌㄚˋ)筆(ㄅㄧˇ)", mw: "枝(ㄓ)" }
];
/* {big} 是比較多的那一種，{small} 是比較少的那一種 */
var CMP_Q = {
  more: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，{big}比(ㄅㄧˇ){small}多(ㄉㄨㄛ)幾(ㄐㄧˇ){mw}？",
  less: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，{small}比(ㄅㄧˇ){big}少(ㄕㄠˇ)幾(ㄐㄧˇ){mw}？"
};
var CMP_AFTER = "{big}比(ㄅㄧˇ){small}多(ㄉㄨㄛ) {c} {mw}，{small}比(ㄅㄧˇ){big}少(ㄕㄠˇ) {c} {mw}。";
var CMP_DEMO = "一(ㄧˊ)個(˙ㄍㄜ)對(ㄉㄨㄟˋ)一(ㄧˊ)個(˙ㄍㄜ)連(ㄌㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)，沒(ㄇㄟˊ)有(ㄧㄡˇ)連(ㄌㄧㄢˊ)到(ㄉㄠˋ)的(˙ㄉㄜ)就(ㄐㄧㄡˋ)是(ㄕˋ)多(ㄉㄨㄛ)出(ㄔㄨ)來(ㄌㄞˊ)的(˙ㄉㄜ)：有(ㄧㄡˇ) {c} {mw}。";

/* 4. 全部裡的一部分（部分型）：place 地方、all 全部叫什麼、mw 量詞、n1／n2 兩部分的名稱、e1／e2 圖、pic 題目上面的小圖。
      other：true 的時候題目會多說一句「其他的都是…」（大人和小孩、男生和女生本來就是兩種，不用說）。 */
var PART = [
  { place: "公(ㄍㄨㄥ)園(ㄩㄢˊ)裡(ㄌㄧˇ)", all: "人(ㄖㄣˊ)", mw: "個(˙ㄍㄜ)", pic: "🌳👨🧒",
    n1: "大(ㄉㄚˋ)人(ㄖㄣˊ)", n2: "小(ㄒㄧㄠˇ)孩(ㄏㄞˊ)", e1: "👨", e2: "🧒", other: false },
  { place: "教(ㄐㄧㄠˋ)室(ㄕˋ)裡(ㄌㄧˇ)", all: "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", mw: "個(˙ㄍㄜ)", pic: "🏫👦👧",
    n1: "男(ㄋㄢˊ)生(ㄕㄥ)", n2: "女(ㄋㄩˇ)生(ㄕㄥ)", e1: "👦", e2: "👧", other: false },
  { place: "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)", all: "水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)", mw: "顆(ㄎㄜ)", pic: "🍽️🍎🍊",
    n1: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", n2: "橘(ㄐㄩˊ)子(˙ㄗ)", e1: "🍎", e2: "🍊", other: true },
  { place: "停(ㄊㄧㄥˊ)車(ㄔㄜ)場(ㄔㄤˇ)", all: "車(ㄔㄜ)子(˙ㄗ)", mw: "輛(ㄌㄧㄤˋ)", pic: "🅿️🚗🚌",
    n1: "汽(ㄑㄧˋ)車(ㄔㄜ)", n2: "公(ㄍㄨㄥ)車(ㄔㄜ)", e1: "🚗", e2: "🚌", other: true },
  { place: "筆(ㄅㄧˇ)筒(ㄊㄨㄥˇ)裡(ㄌㄧˇ)", all: "筆(ㄅㄧˇ)", mw: "枝(ㄓ)", pic: "✏️🖍️",
    n1: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", n2: "蠟(ㄌㄚˋ)筆(ㄅㄧˇ)", e1: "✏️", e2: "🖍️", other: true },
  { place: "草(ㄘㄠˇ)地(ㄉㄧˋ)上(ㄕㄤˋ)", all: "動(ㄉㄨㄥˋ)物(ㄨˋ)", mw: "隻(ㄓ)", pic: "🌿🐶🐱",
    n1: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", n2: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", e1: "🐶", e2: "🐱", other: true },
  { place: "籃(ㄌㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)", all: "球(ㄑㄧㄡˊ)", mw: "顆(ㄎㄜ)", pic: "🧺🏀⚽",
    n1: "籃(ㄌㄢˊ)球(ㄑㄧㄡˊ)", n2: "足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", e1: "🏀", e2: "⚽", other: true }
];
/* {n1} 是題目告訴你的那一部分，{n2} 是要找的那一部分 */
var PART_Q = "{place}有(ㄧㄡˇ) {a} {mw}{all}，{b} {mw}是(ㄕˋ){n1}，{n2}有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}？";
var PART_Q_OTHER = "{place}有(ㄧㄡˇ) {a} {mw}{all}，{b} {mw}是(ㄕˋ){n1}，其(ㄑㄧˊ)他(ㄊㄚ)的(˙ㄉㄜ)都(ㄉㄡ)是(ㄕˋ){n2}。{n2}有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}？";
var PART_AFTER = "{n2}有(ㄧㄡˇ) {c} {mw}。";
var PART_HINT = "先(ㄒㄧㄢ)找(ㄓㄠˇ)全(ㄑㄩㄢˊ)部(ㄅㄨˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}，再(ㄗㄞˋ)拿(ㄋㄚˊ)掉(ㄉㄧㄠˋ)知(ㄓ)道(ㄉㄠˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˊ)部(ㄅㄨˋ)分(ㄈㄣˋ)。";
var PART_DEMO = "全(ㄑㄩㄢˊ)部(ㄅㄨˋ) {a} {mw}，拿(ㄋㄚˊ)掉(ㄉㄧㄠˋ) {b} {mw}{n1}，剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)的(˙ㄉㄜ) {c} {mw}就(ㄐㄧㄡˋ)是(ㄕˋ){n2}。";
var WORD_INTRO = "聽(ㄊㄧㄥ)題(ㄊㄧˊ)目(ㄇㄨˋ)，想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)，再(ㄗㄞˋ)點(ㄉㄧㄢˇ)答(ㄉㄚˊ)案(ㄢˋ)。";

/* 5. 看清楚題目：直線和曲線 */
var KIND = { s: "直(ㄓˊ)線(ㄒㄧㄢˋ)", c: "曲(ㄑㄩ)線(ㄒㄧㄢˋ)" };
/* 題目裡最要緊的那個詞包在 <b class="p1-key"> 裡，答完會塗上顏色 */
var LINE_Q = "是(ㄕˋ)<b class=\"p1-key\">{K}</b>的(˙ㄉㄜ)都(ㄉㄡ)點(ㄉㄧㄢˇ)一(ㄧˊ)下(ㄒㄧㄚˋ)，再(ㄗㄞˋ)按(ㄢˋ)「選(ㄒㄩㄢˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)」。";
var LINE_CORE = "亮(ㄌㄧㄤˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)的(˙ㄉㄜ) {n} 條(ㄊㄧㄠˊ)是(ㄕˋ){K}。";
var LINE_DEF = { s: "直(ㄓˊ)直(ㄓˊ)的(˙ㄉㄜ)線(ㄒㄧㄢˋ)是(ㄕˋ)直(ㄓˊ)線(ㄒㄧㄢˋ)，斜(ㄒㄧㄝˊ)斜(ㄒㄧㄝˊ)的(˙ㄉㄜ)也(ㄧㄝˇ)算(ㄙㄨㄢˋ)。",
                 c: "彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)線(ㄒㄧㄢˋ)是(ㄕˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)。" };
var LINE_HINT = {
  miss:  "還(ㄏㄞˊ)有(ㄧㄡˇ) {m} 條(ㄊㄧㄠˊ)也(ㄧㄝˇ)是(ㄕˋ){K}，再(ㄗㄞˋ)找(ㄓㄠˇ)找(ㄓㄠˇ)看(ㄎㄢˋ)。",
  extra: "你(ㄋㄧˇ)選(ㄒㄩㄢˇ)的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)，有(ㄧㄡˇ) {x} 條(ㄊㄧㄠˊ)不(ㄅㄨˊ)是(ㄕˋ){K}，再(ㄗㄞˋ)看(ㄎㄢˋ)看(ㄎㄢˋ)。",
  both:  "你(ㄋㄧˇ)選(ㄒㄩㄢˇ)的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)，有(ㄧㄡˇ) {x} 條(ㄊㄧㄠˊ)不(ㄅㄨˊ)是(ㄕˋ){K}；還(ㄏㄞˊ)有(ㄧㄡˇ) {m} 條(ㄊㄧㄠˊ){K}沒(ㄇㄟˊ)選(ㄒㄩㄢˇ)到(ㄉㄠˋ)。再(ㄗㄞˋ)找(ㄓㄠˇ)找(ㄓㄠˇ)看(ㄎㄢˋ)。",
  /* 選到的剛好全部是另一種：多半是題目沒看清楚 */
  flip:  "題(ㄊㄧˊ)目(ㄇㄨˋ)要(ㄧㄠˋ)找(ㄓㄠˇ)的(˙ㄉㄜ)是(ㄕˋ){K}，不(ㄅㄨˊ)是(ㄕˋ){O}喔(ㄛ)！再(ㄗㄞˋ)看(ㄎㄢˋ)一(ㄧˊ)次(ㄘˋ)題(ㄊㄧˊ)目(ㄇㄨˋ)。"
};

/* 5. 看清楚題目：比高矮（三個小朋友由左到右排，有一個站在箱子上） */
var POS = ["左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "中(ㄓㄨㄥ)間(ㄐㄧㄢ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)"];
var TALL_WHAT = { max: "最(ㄗㄨㄟˋ)高(ㄍㄠ)", min: "最(ㄗㄨㄟˋ)矮(ㄞˇ)" };
var TALL_Q = "誰(ㄕㄟˊ)<b class=\"p1-key\">{what}？</b>點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)。";
var TALL_CORE = "{pos}的(˙ㄉㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ){what}。要(ㄧㄠˋ)從(ㄘㄨㄥˊ)腳(ㄐㄧㄠˇ)底(ㄉㄧˇ)量(ㄌㄧㄤˊ)到(ㄉㄠˋ)頭(ㄊㄡˊ)頂(ㄉㄧㄥˇ)，箱(ㄒㄧㄤ)子(˙ㄗ)不(ㄅㄨˊ)算(ㄙㄨㄢˋ)。";
var TALL_DEMO = {
  max: "把(ㄅㄚˇ)每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)「腳(ㄐㄧㄠˇ)底(ㄉㄧˇ)到(ㄉㄠˋ)頭(ㄊㄡˊ)頂(ㄉㄧㄥˇ)」的(˙ㄉㄜ)線(ㄒㄧㄢˋ)排(ㄆㄞˊ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)比(ㄅㄧˇ)：線(ㄒㄧㄢˋ)最(ㄗㄨㄟˋ)長(ㄔㄤˊ)的(˙ㄉㄜ)最(ㄗㄨㄟˋ)高(ㄍㄠ)。",
  min: "把(ㄅㄚˇ)每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)「腳(ㄐㄧㄠˇ)底(ㄉㄧˇ)到(ㄉㄠˋ)頭(ㄊㄡˊ)頂(ㄉㄧㄥˇ)」的(˙ㄉㄜ)線(ㄒㄧㄢˋ)排(ㄆㄞˊ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)比(ㄅㄧˇ)：線(ㄒㄧㄢˋ)最(ㄗㄨㄟˋ)短(ㄉㄨㄢˇ)的(˙ㄉㄜ)最(ㄗㄨㄟˋ)矮(ㄞˇ)。"
};

/* 紀錄要列出來的活動 */
var REC = {
  acts: [
    { id: "zero", name: "加(ㄐㄧㄚ) 0、減(ㄐㄧㄢˇ) 0" },
    { id: "target", name: "答(ㄉㄚˊ)案(ㄢˋ)是(ㄕˋ)幾(ㄐㄧˇ)" },
    { id: "same", name: "一(ㄧˊ)樣(ㄧㄤˋ)嗎(˙ㄇㄚ)" },
    { id: "word", name: "多(ㄉㄨㄛ)幾(ㄐㄧˇ)個(˙ㄍㄜ)、少(ㄕㄠˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)" },
    { id: "read", name: "看(ㄎㄢˋ)清(ㄑㄧㄥ)楚(˙ㄔㄨ)題(ㄊㄧˊ)目(ㄇㄨˋ)" }
  ]
};

/* ---------------- 畫圖（都回傳 HTML；不碰畫面，node 也可以跑） ---------------- */
var COLORS = ["#ff6b6b", "#4d96ff", "#ffc233", "#2ec4b6", "#b27aed", "#ff9f1c"];
var INK = "#2b2d42";
function colors(n) { return G1M.shuffle(COLORS).slice(0, n); }
function n1(v) { return Math.round(v * 10) / 10; }

/* 線：畫在 160 × 90 裡。直線是兩個點連起來（平的、斜的、直的、短的都有）；曲線有弧形、波浪、繞圈。 */
var STRAIGHTS = [[16, 45, 144, 45], [20, 74, 140, 16], [20, 16, 140, 74], [80, 10, 80, 80], [46, 45, 114, 45], [24, 62, 136, 28], [58, 12, 102, 78]];
var CURVES = [
  "M16,70 Q80,-6 144,70",
  "M16,20 Q80,96 144,20",
  "M16,45 C38,5 60,5 80,45 S122,85 144,45",
  "M20,16 C120,16 40,74 140,74",
  "M16,62 C60,62 96,16 112,36 C124,52 96,68 84,50 C72,30 118,18 144,30",
  "M16,45 C28,15 44,15 56,45 S84,75 96,45 S124,15 144,45",
  "M112,12 C40,12 40,78 112,78",
  "M16,62 Q80,14 144,62"
];
function lineD(shape, v) { var p = STRAIGHTS[v]; return shape === "s" ? "M" + p[0] + "," + p[1] + " L" + p[2] + "," + p[3] : CURVES[v]; }
function lineSvg(shape, v, c) {
  return '<svg viewBox="0 0 160 90" aria-hidden="true" focusable="false"><path d="' + lineD(shape, v) + '" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

/* 小朋友：腳在 (0,0)，身高 100 的時候頭頂在 y＝－100；照身高等比例放大縮小 */
function kid(h, c) {
  return '<g transform="scale(' + n1(h) / 100 + ')">' +
    '<rect x="-10" y="-30" width="8" height="28" rx="3" fill="#4a5a8a"/><rect x="2" y="-30" width="8" height="28" rx="3" fill="#4a5a8a"/>' +
    '<ellipse cx="-7" cy="-2" rx="7" ry="3" fill="' + INK + '"/><ellipse cx="7" cy="-2" rx="7" ry="3" fill="' + INK + '"/>' +
    '<path d="M-13,-56 L-20,-36 M13,-56 L20,-36" stroke="' + c + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<rect x="-13" y="-62" width="26" height="36" rx="8" fill="' + c + '"/>' +
    '<circle cx="-20" cy="-34" r="4" fill="#ffd9b3"/><circle cx="20" cy="-34" r="4" fill="#ffd9b3"/>' +
    '<circle cx="0" cy="-80" r="20" fill="#ffd9b3"/><path d="M-20,-80 A20,20 0 0 1 20,-80 Q12,-93 0,-90 Q-12,-93 -20,-80Z" fill="#5a3a22"/>' +
    '<circle cx="-7" cy="-78" r="2.2" fill="' + INK + '"/><circle cx="7" cy="-78" r="2.2" fill="' + INK + '"/>' +
    '<path d="M-6,-70 Q0,-65 6,-70" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
}
/* 比高矮的圖：一個人一欄（100 × 188，地面在 y＝176）。cols：[{ h 身高, box 站在多高的箱子上 }]。
   每個人右邊有一條「腳底到頭頂」的線（.p1-bar），一開始看不到，答完才出現。 */
var GROUND = 176, TALL_VH = 188, TALL_MAX = 164;
function tallPic(cols, cs) {
  return '<span class="p1-cols">' + cols.map(function (p, k) {
    var box = p.box || 0, feet = GROUND - box, top = feet - p.h, x = 90;
    return '<button type="button" class="p1-col" data-i="' + k + '"><svg viewBox="0 0 100 ' + TALL_VH + '" aria-hidden="true" focusable="false">' +
      '<rect x="-2" y="' + GROUND + '" width="104" height="12" fill="#c9a57a"/>' +
      (box ? '<rect x="18" y="' + feet + '" width="56" height="' + box + '" fill="#e0b97d" stroke="#8a6a3c" stroke-width="2"/>' +
             '<path d="M18,' + feet + " L74," + GROUND + " M74," + feet + " L18," + GROUND + '" stroke="#8a6a3c" stroke-width="1.5" opacity=".45"/>' : "") +
      '<g transform="translate(46,' + feet + ')">' + kid(p.h, cs[k]) + "</g>" +
      '<g class="p1-bar" stroke="#e8590c" stroke-width="4" stroke-linecap="round"><line x1="' + x + '" y1="' + feet + '" x2="' + x + '" y2="' + top + '"/>' +
      '<line x1="' + (x - 7) + '" y1="' + feet + '" x2="' + (x + 7) + '" y2="' + feet + '"/><line x1="' + (x - 7) + '" y1="' + top + '" x2="' + (x + 7) + '" y2="' + top + '"/></g>' +
      "</svg></button>";
  }).join("") + "</span>";
}
/* 答錯的時候：把三條「腳底到頭頂」的線排在同一條地面上比 */
function tallBars(cols, cs, ans) {
  return '<span class="p1-bars">' + cols.map(function (p, k) {
    return '<span class="p1-barcol' + (k === ans ? " hit" : "") + '"><i style="height:' + Math.round(p.h * 0.7) + "px;background:" + cs[k] + '"></i><small>' + zy(POS[k]) + "</small></span>";
  }).join("") + "</span>";
}

/* ---------------- 出題（算式都是從 G1M 的題庫裡挑的） ---------------- */

/* 1. 加 0、減 0：一輪 6 題＝ a＋0、0＋a 各 1 題、a－0 兩題、a－a 兩題；六題的 a 都不一樣（1～10）。
      大約三輪有一輪，其中一題換成 0＋0 或 0－0。每一題都是 G1M.drill 的題（按數字回答）。 */
function zeroItem(q, kind) {
  var it = copyQ(q);
  it.kind = kind; it.tip = ZERO_TIP[kind];
  if (kind === "zz") it.demo = false;          /* 0 個花片排不出來，只說那一句話 */
  return it;
}
function zeroSet() {
  var ns = G1M.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6);
  var add = G1M.poolAdd({ zero: true }), sub0 = G1M.poolSub({ zero: true }), same = G1M.poolSub({ same: true });
  function find(pool, a, b) { return pool.filter(function (q) { return q.a === a && q.b === b; })[0]; }
  var out = [
    zeroItem(find(add, ns[0], 0), "add0"), zeroItem(find(add, 0, ns[1]), "add0"),
    zeroItem(find(sub0, ns[2], 0), "sub0"), zeroItem(find(sub0, ns[3], 0), "sub0"),
    zeroItem(find(same, ns[4], ns[4]), "same"), zeroItem(find(same, ns[5], ns[5]), "same")
  ];
  if (ZERO_ZERO && Math.random() < 0.3) out[G1M.pickOne([3, 5])] = zeroItem({ a: 0, b: 0, op: G1M.pickOne(["+", "-"]) }, "zz");
  return G1M.shuffle(out);
}

/* 2. 答案是幾：目標數 t、4 個同一種（都是加法或都是減法）的算式，其中 2～3 個的答案是 t。
      答對的算式裡一定有一個加 0（t＋0 或 0＋t）或減 0（t－0）。
      其他的算式答案是 t－1 或 t＋1；有一半的題目會放一個「陷阱」：(t－1)＋0、(t＋1)－0、t－t（以為加 0、減 0 會變的話就會選到）。 */
function targetItem(t, op) {
  var full = poolOf(op), good = full.filter(function (q) { return q.c === t; });
  var zeros = good.filter(isZero), plain = good.filter(function (q) { return !isZero(q); });
  var k = Math.min(G1M.pickOne([2, 3]), 1 + plain.length), need = 4 - k;
  var zq = G1M.pickOne(zeros), right = [zq].concat(G1M.shuffle(plain).slice(0, k - 1)), wrong = [];
  var trap = full.filter(function (q) { return op === "+" ? (isZero(q) && q.c === t - 1) : ((q.b === 0 && q.c === t + 1) || (q.a === t && q.b === t)); });
  var near = full.filter(function (q) { return Math.abs(q.c - t) === 1 && !isZero(q); });
  if (trap.length && Math.random() < 0.5) wrong.push(G1M.pickOne(trap));
  G1M.shuffle(near).forEach(function (q) { if (wrong.length < need) wrong.push(q); });
  var cards = G1M.shuffle(right.map(function (q) { return { q: copyQ(q), good: true }; }).concat(wrong.map(function (q) { return { q: copyQ(q), good: false }; })));
  cards.forEach(function (c) { c.html = eqCard(c.q, false); c.after = eqCard(c.q, true); c.say = readFace(c.q); });
  var zeroEq = copyQ(zq), q = fmt(TARGET_Q, { t: t });
  return {
    kind: "target", type: "multi", t: t, op: op, cards: cards, zero: zeroEq, cardsCls: "p1-cards", cardCls: "g1m-card",
    pic: '<span class="p1-target">' + t + "</span>", q: q,
    say: "哪些算式的答案是" + G1M.numSay(t) + "？都點起來，再按選好了。" + cards.map(function (c) { return c.say; }).join("，") + "。",
    core: fmt(TARGET_CORE, { t: t, k: k }) + "<br>" + fmt(TARGET_ZERO[op], { eq: eqSpan(G1M.eqText(zeroEq)) }),
    coreSay: "答案是" + G1M.numSay(t) + "的有" + G1M.numSay(k) + "個：" + cards.filter(function (c) { return c.good; }).map(function (c) { return c.say; }).join("、") + "。" +
             G1M.readEq(zeroEq) + "。" + TARGET_ZERO_SAY[op],
    /* 第一次沒選對：missed 漏了幾個、extra 多選幾個、picked 每一張有沒有選 */
    hint: function (missed, extra, picked) {
      var map = { m: missed, x: extra, t: t }, text = fmt(missed && extra ? TARGET_HINT.both : missed ? TARGET_HINT.miss : TARGET_HINT.extra, map);
      var zeroMissed = cards.some(function (c, n) { return c.good && isZero(c.q) && !picked[n]; });
      if (zeroMissed) text += TARGET_HINT.zero[op];
      return { t: text, say: sayOf(text) };
    }
  };
}
function targetSet() {
  var add = G1M.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3), sub = G1M.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);     /* 減法的目標數到 9：答案是 10 的減法只有 10－0 */
  return G1M.shuffle(add.map(function (t) { return targetItem(t, "+"); }).concat(sub.map(function (t) { return targetItem(t, "-"); })));
}

/* 3. 一樣嗎：兩個不一樣的算式。same＝true 答案一樣；false 答案差 1 或 2。ops："++" 兩個加法、"--" 兩個減法、"+-" 一加一減。 */
function sameItem(same, ops) {
  var p1 = poolOf(ops.charAt(0)), p2 = poolOf(ops.charAt(1)), q1, q2, cand, t;
  /* 有 0 的算式少抽一點（四次有三次先從沒有 0 的裡面抽），不然一半的題目都有 0 */
  function soft(list) { var nz = list.filter(function (q) { return !isZero(q); }); return G1M.pickOne(nz.length && Math.random() < 0.75 ? nz : list); }
  do {
    q1 = soft(p1);
    cand = p2.filter(function (q) { var d = Math.abs(q.c - q1.c); return same ? (d === 0 && keyOf(q) !== keyOf(q1)) : (d === 1 || d === 2); });
  } while (!cand.length);
  q1 = copyQ(q1); q2 = copyQ(soft(cand));
  if (Math.random() < 0.5) { t = q1; q1 = q2; q2 = t; }
  var map = { e1: eqSpan(G1M.eqText(q1)), e2: eqSpan(G1M.eqText(q2)), c1: q1.c, c2: q2.c };
  return {
    kind: "same", type: "two", q1: q1, q2: q2, ans: same, opts: [{ v: true, h: YES }, { v: false, h: NO }],
    pic: '<span class="p1-pair"><span class="p1-eq">' + eqCard(q1, false) + '</span><span class="p1-and">' + zy(AND) + '</span><span class="p1-eq">' + eqCard(q2, false) + "</span></span>",
    q: SAME_Q, say: readFace(q1) + "，和，" + readFace(q2) + "。" + sayOf(SAME_Q),
    ansZy: "「" + (same ? YES : NO) + "」", ansSay: same ? "一樣" : "不一樣",
    core: fmt(SAME_CORE[same ? "y" : "n"], map),
    coreSay: G1M.readEq(q1) + "，" + G1M.readEq(q2) + "。" + (same ? "答案都是" + G1M.numSay(q1.c) + "，一樣。" : "一個是" + G1M.numSay(q1.c) + "，一個是" + G1M.numSay(q2.c) + "，不一樣。"),
    demo: "<p>" + zy(fmt(SAME_DEMO, map)) + "</p>" + G1M.compare(q1.c, q2.c, { anim: true })
  };
}
function sameSet() {
  var flags = G1M.shuffle([true, true, true, false, false, false]), ops = G1M.shuffle(["++", "++", "++", "--", "--", "+-"]);
  return flags.map(function (f, k) { return sameItem(f, ops[k]); });
}

/* 4. 比較型。p：{ t 東西, q 算式（a 多的、b 少的、c 差）, flip 多的那一排在下面 }；ask："more" 問多幾個、"less" 問少幾個。
      圖是兩排一對一對齊的 emoji（還沒連線、還沒標）；答完換成有連線、多出來的有黃色底的圖。 */
function cmpItem(p, ask) {
  var t = p.t, q = p.q, map = { big: t.n1, small: t.n2, mw: t.mw, c: q.c };
  function pic(o) {
    return p.flip ? G1M.compare(q.b, q.a, { e1: t.e2, e2: t.e1, lines: o.lines, mark: o.mark, anim: o.anim, ghost: o.ghost })
                  : G1M.compare(q.a, q.b, { e1: t.e1, e2: t.e2, lines: o.lines, mark: o.mark, anim: o.anim, ghost: o.ghost });
  }
  var after = fmt(CMP_AFTER, map), marked = pic({ anim: true, ghost: ask === "less" });
  return {
    kind: "cmp", type: "num", thing: t, eq: q, ask: ask, flip: p.flip, ans: q.c,
    pic: pic({ lines: false, mark: false }), picAfter: marked, q: fmt(CMP_Q[ask], map),
    ansZy: String(q.c), ansSay: G1M.numSay(q.c),
    core: eqSpan(G1M.eqText(q)) + "<br>" + after, coreSay: G1M.readEq(q) + "。" + sayOf(after),
    demo: "<p>" + zy(fmt(CMP_DEMO, map)) + "</p>" + marked
  };
}
/* 4. 部分型。w：PART 裡的一個情境；q：算式（a 全部、b 知道的那一部分、c 要找的那一部分）；swap：兩部分對調（知道的是 n2，要找的是 n1）。 */
function partItem(w, q, swap) {
  var map = { place: w.place, all: w.all, mw: w.mw, a: q.a, b: q.b, c: q.c, n1: swap ? w.n2 : w.n1, n2: swap ? w.n1 : w.n2 };
  var e1 = swap ? w.e2 : w.e1, e2 = swap ? w.e1 : w.e2, after = fmt(PART_AFTER, map);
  return {
    kind: "part", type: "num", scene: w, eq: q, swap: !!swap, ans: q.c,
    pic: '<span class="g1m-scene">' + w.pic + "</span>", q: fmt(w.other ? PART_Q_OTHER : PART_Q, map),
    ansZy: String(q.c), ansSay: G1M.numSay(q.c),
    core: eqSpan(G1M.eqText(q)) + "<br>" + after, coreSay: G1M.readEq(q) + "。" + sayOf(after),
    demo: "<p>" + zy(fmt(PART_HINT, map)) + "</p>" + G1M.things(e1, q.b, { n2: q.c, emoji2: e2, block: true }) + "<p>" + zy(fmt(PART_DEMO, map)) + "</p>"
  };
}
/* 一輪 6 題：兩組比較（每一組的數字都用「多幾個」和「少幾個」各問一次，中間隔著別的題目）＋兩題部分型。
   數字都是 G1M.makeSet 抽的減法（被減數 3～10、減數不是 0、差不是 0）。 */
function wordSet() {
  var ts = G1M.shuffle(CMP).slice(0, 2), ws = G1M.shuffle(PART).slice(0, 2);
  var nums = G1M.makeSet([{ n: 4, op: "-", zero: false, same: false, minA: 3 }]);
  var A = { t: ts[0], q: nums[0], flip: Math.random() < 0.5 }, B = { t: ts[1], q: nums[1], flip: Math.random() < 0.5 };
  var first = Math.random() < 0.5 ? ["more", "less"] : ["less", "more"];
  return [cmpItem(A, first[0]), partItem(ws[0], nums[2], Math.random() < 0.5), cmpItem(B, first[1]),
          cmpItem(A, first[1]), partItem(ws[1], nums[3], Math.random() < 0.5), cmpItem(B, first[0])];
}

/* 5. 直線和曲線：4 條線，want（"s" 直線／"c" 曲線）那一種有 1～3 條，要全部點起來。 */
function lineItem(want) {
  var other = want === "s" ? "c" : "s", k = G1M.pickOne([1, 2, 2, 3]), cs = colors(4);
  function some(shape, n) {
    var all = (shape === "s" ? STRAIGHTS : CURVES).map(function (_, v) { return v; });
    return G1M.shuffle(all).slice(0, n).map(function (v) { return { shape: shape, v: v, good: shape === want }; });
  }
  var cards = G1M.shuffle(some(want, k).concat(some(other, 4 - k)));
  cards.forEach(function (c, n) { c.html = lineSvg(c.shape, c.v, cs[n]); });
  var map = { K: KIND[want], O: KIND[other], n: k };
  return {
    kind: "line", type: "multi", want: want, cards: cards, cardsCls: "p1-lines", cardCls: "p1-line",
    q: fmt(LINE_Q, map), core: fmt(LINE_CORE, map) + LINE_DEF[want], coreSay: sayOf(fmt(LINE_CORE, map) + LINE_DEF[want]),
    hint: function (missed, extra, picked) {
      var m = { m: missed, x: extra, K: KIND[want], O: KIND[other] };
      var flip = missed === k && extra > 0 && cards.every(function (c, n) { return c.good ? !picked[n] : true; });
      var text = fmt(flip ? LINE_HINT.flip : missed && extra ? LINE_HINT.both : missed ? LINE_HINT.miss : LINE_HINT.extra, m);
      return { t: text, say: sayOf(text) };
    }
  };
}
/* 5. 比高矮：三個小朋友（身高差得夠多），有一個站在箱子上。ask："max" 誰最高／"min" 誰最矮。
      八成的題目有陷阱：問最高的時候，比較矮的人站上箱子以後頭頂變成最高；問最矮的時候，最矮的人站上箱子，頭頂就不是最低的。
      其他兩成箱子上的人剛好就是答案（不然孩子會學到「站在箱子上的一定不是」）。三個人的頭頂位置至少差 8，不會看不出來。 */
function tallCols(ask) {
  var hs, who, box, cols, tops, trap, k, ok;
  for (;;) {
    hs = [ri(112, 128)];
    hs.push(Math.round(hs[0] * rf(0.78, 0.86)));
    hs.push(Math.round(hs[1] * rf(0.78, 0.86)));                    /* hs：最高、中間、最矮 */
    trap = Math.random() < 0.8;
    if (ask === "max") { who = trap ? G1M.pickOne([1, 2]) : 0; box = trap ? hs[0] - hs[who] + ri(10, 22) : ri(14, 30); }
    else { who = trap ? 2 : G1M.pickOne([0, 1]); box = trap ? hs[1] - hs[2] + ri(10, 22) : ri(14, 30); }
    cols = hs.map(function (h, n) { return n === who ? { h: h, box: box } : { h: h }; });
    tops = cols.map(function (c) { return c.h + (c.box || 0); });
    ok = Math.max.apply(null, tops) <= TALL_MAX;
    for (k = 0; k < 3; k++) if (Math.abs(tops[k] - tops[(k + 1) % 3]) < 8) ok = false;
    if (ok) return G1M.shuffle(cols);
  }
}
function tallItem(ask) {
  var cols = tallCols(ask), cs = colors(3), ans = 0, k;
  for (k = 1; k < 3; k++) if (ask === "max" ? cols[k].h > cols[ans].h : cols[k].h < cols[ans].h) ans = k;
  var map = { pos: POS[ans], what: TALL_WHAT[ask] };
  return {
    kind: "tall", type: "pick", ask: ask, cols: cols, ans: ans,
    pic: tallPic(cols, cs), q: fmt(TALL_Q, map), core: fmt(TALL_CORE, map), coreSay: sayOf(fmt(TALL_CORE, map)),
    demo: "<p>" + zy(TALL_DEMO[ask]) + "</p>" + tallBars(cols, cs, ans)
  };
}
/* 一輪 6 題：3 題線（直線、曲線至少各一題）＋ 3 題高矮（最高、最矮至少各一題），混著出 */
function readSet() {
  var pick = function (a, b) { return G1M.pickOne([a, b]); };
  return G1M.shuffle([lineItem("s"), lineItem("c"), lineItem(pick("s", "c")), tallItem("max"), tallItem("min"), tallItem(pick("max", "min"))]);
}

var GEN = { zero: zeroSet, target: targetSet, same: sameSet, word: wordSet, read: readSet };
GEN.targetItem = targetItem; GEN.sameItem = sameItem; GEN.cmpItem = cmpItem; GEN.partItem = partItem; GEN.lineItem = lineItem; GEN.tallItem = tallItem;
GEN.isZero = isZero; GEN.CMP = CMP; GEN.PART = PART; GEN.STRAIGHTS = STRAIGHTS; GEN.CURVES = CURVES;
GEN.TEXT = [T_OK, T_SECOND, YES, NO, AND, WORD_INTRO].concat(REC.acts.map(function (a) { return a.name; }), Object.keys(ZERO_TIP).map(function (k) { return ZERO_TIP[k]; }));
if (typeof module !== "undefined" && module.exports) module.exports = GEN;      /* 給 node 的測試腳本用 */
if (!root.document) return;

/* ====================== 從這裡開始是畫面 ====================== */
var $ = G1.$;
var page = G1.page(PAGE_ID);

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-read" && redrawRec) redrawRec(); } });
/* 一個分頁的活動做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-zero", page.isDone("zero"));
  tabs.setDone("p-target", page.isDone("target"));
  tabs.setDone("p-same", page.isDone("same"));
  tabs.setDone("p-word", page.isDone("word"));
  tabs.setDone("p-read", page.isDone("read"));
}

/* ---------------- 一輪題目（round）── 和 ../unit2/app.js 同一段，多了「第二次才選對」 ----------------
   round(元素, 回傳題目陣列的函式, { page, id 活動代號, bonus 做完再加幾顆星, intro 開始前的說明, autoSay, onDone })
   一題的寫法： { pic 圖（HTML）, q 題目（有注音）, say 🔊 念的字（不寫就念 q）,
                 type 怎麼回答（ANS 裡的名字）："num" 按數字／"two" 兩顆大按鈕／"multi" 把對的都點起來再按「選好了」／"pick" 點圖上的一個,
                 ans 正確答案, core 答完顯示的說明（有注音，可以夾算式）, coreSay 念出來的字（算式要先換成讀法）,
                 ansZy／ansSay 答錯的時候接在「答案是」後面的字（可以不寫）,
                 demo 答錯的時候下面多顯示的示範（HTML）, reveal(host, s) 答完以後在圖上演給他看 }
   ANS 做完會回報："first"（第一次就對：1 顆星）、"second"（提示以後才對：不給星）、"fail"（告訴他答案）。答錯不扣分。 */
var ANS = {};
function round(host, make, opt) {
  host = $(host); opt = opt || {};
  var list = [], i = 0, right = 0;
  function begin() { list = make().map(function (s) { return { s: s, ok: null }; }); i = 0; right = 0; draw(); }
  function intro() {
    host.innerHTML = '<div class="g1-qt g1m-center">' + zy(opt.intro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + zy(G1.T.start) + "</button></div>";
    host.querySelector(".g1-start").addEventListener("click", begin);
  }
  function draw() {
    var s = list[i].s, say = s.say || sayOf(s.q);
    host.innerHTML = G1.progHTML(list, i) + (s.pic ? '<div class="g1m-pic rq-pic">' + s.pic + "</div>" : "") +
      '<div class="g1-qrow"><div class="g1-qt">' + zy(s.q) + '</div><button type="button" class="g1-say" data-say="' + G1.esc(say) + '" aria-label="念題目">🔊</button></div>' +
      '<div class="rq-ans"></div><div class="g1-fb" aria-live="polite"></div><div class="rq-demo"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    ANS[s.type](host, s, answered);
    if (opt.autoSay) G1.say(say);
  }
  function answered(mode) {
    var it = list[i], s = it.s, fb = host.querySelector(".g1-fb"), say;
    if (it.ok !== null) return;
    it.ok = mode === "first";
    if (mode === "fail") {
      G1.beep(false);
      say = (s.ansSay ? "答案是，" + s.ansSay + "。" : "") + s.coreSay;
      G1M.fb(fb, "try", (s.ansZy ? zy(G1.T.answerIs + " " + s.ansZy + "。") : "💡") + " " + zy(s.core), say);
      if (s.demo) host.querySelector(".rq-demo").innerHTML = '<div class="g1m-demobox">' + s.demo + "</div>";
    } else {
      G1.beep(true);
      if (it.ok) { right++; if (opt.page) opt.page.addStars(1, host.querySelector(".rq-ans")); }
      say = s.coreSay;
      G1M.fb(fb, "good", zy(it.ok ? G1.T.right : T_SECOND) + " " + zy(s.core), say);
    }
    G1.say(say);
    keyOn(host);
    if (s.reveal) s.reveal(host, s, mode);
    host.querySelector(".g1-next").classList.remove("g1-hidden");
    G1M.reveal(host.querySelector(".g1-next"));
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    if (opt.page) { opt.page.addStars(bonus, host); if (opt.id) opt.page.finish(opt.id, right, list.length); }
    G1.finishPanel(host, right, list.length, right + bonus, begin);
    if (opt.onDone) opt.onDone(right, list.length);
  }
  if (opt.intro) intro(); else begin();
  return { restart: opt.intro ? intro : begin };
}
/* 把題目裡最要緊的那個詞塗上顏色（答完、或提示「再看一次題目」的時候） */
function keyOn(host) { G1.each(host.querySelectorAll(".g1-qt .p1-key"), function (b) { b.classList.add("on"); }); }

/* 按數字（0～10 的數字鍵盤，和 G1M.fill 用的是同一個）。s.ans 是正確的數。
   答完鍵盤留著：正確的那一顆變綠色，按錯的那一顆變黃色。 */
ANS.num = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), locked = false;
  area.innerHTML = '<div class="p1-keys"></div>';
  G1M.keypad(area.firstChild, {
    max: 10,
    onPick: function (n) {
      if (locked) return;
      locked = true;
      G1.each(area.querySelectorAll(".g1m-key"), function (b) {
        var v = +b.getAttribute("data-n");
        b.disabled = true;
        b.classList.add(v === s.ans ? "ok" : v === n ? "p1-miss" : "p1-dim");
      });
      done(n === s.ans ? "first" : "fail");
    }
  });
};
/* 兩顆大按鈕。s.opts = [{ h 按鈕上的字, v 值 }]，s.ans 是正確的值 */
ANS.two = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), locked = false;
  area.innerHTML = '<div class="g1-opts p1-two">' + s.opts.map(function (o, k) {
    return '<button type="button" class="g1-opt" data-k="' + k + '">' + zy(o.h) + "</button>";
  }).join("") + "</div>";
  G1.each(area.querySelectorAll(".g1-opt"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      G1.each(area.querySelectorAll(".g1-opt"), function (x) {
        x.classList.add(s.opts[+x.getAttribute("data-k")].v === s.ans ? "ok" : x === b ? "try" : "g1-dim"); x.disabled = true;
      });
      done(s.opts[+b.getAttribute("data-k")].v === s.ans ? "first" : "fail");
    });
  });
};
/* 把對的都點起來，再按「選好了」。s.cards = [{ html 卡片上的東西, good 是不是對的, after 答完換成的東西, say 點起來的時候念的字 }]
   第一次沒選對：只說漏了幾個、多選了幾個（s.hint），可以再改一次；第二次還是不對，就把答案標出來。
   答完：對的卡片變綠色，選錯的變黃色，其他的變淡。 */
ANS.multi = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), fb = host.querySelector(".g1-fb"), sel = [], tries = 0, locked = false;
  area.innerHTML = '<div class="' + s.cardsCls + '">' + s.cards.map(function (c, k) {
    return '<button type="button" class="' + s.cardCls + ' p1-sel" data-k="' + k + '" aria-pressed="false">' + c.html + "</button>";
  }).join("") + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org p1-ok" disabled>' + zy(T_OK) + "</button></div>";
  var okBtn = area.querySelector(".p1-ok"), btns = area.querySelectorAll(".p1-sel");
  function count() { return sel.filter(function (x) { return x; }).length; }
  G1.each(btns, function (b) {
    b.addEventListener("click", function () {
      var k = +b.getAttribute("data-k");
      if (locked) return;
      sel[k] = !sel[k];
      b.classList.toggle("on", !!sel[k]); b.setAttribute("aria-pressed", sel[k] ? "true" : "false");
      okBtn.disabled = !count();
      if (sel[k] && s.cards[k].say) G1.say(s.cards[k].say);
    });
  });
  function finishUp(mode) {
    locked = true;
    okBtn.classList.add("g1-hidden");
    G1.each(btns, function (b) {
      var k = +b.getAttribute("data-k"), c = s.cards[k];
      b.disabled = true; b.classList.remove("on");
      b.classList.add(c.good ? "ok" : sel[k] ? "p1-miss" : "p1-dim");
      if (c.after) b.innerHTML = c.after;
    });
    done(mode);
  }
  okBtn.addEventListener("click", function () {
    var missed = 0, extra = 0, picked = s.cards.map(function (_, k) { return !!sel[k]; }), h;
    if (locked || !count()) return;
    s.cards.forEach(function (c, k) { if (c.good && !picked[k]) missed++; if (!c.good && picked[k]) extra++; });
    if (!missed && !extra) { finishUp(tries ? "second" : "first"); return; }
    if (tries) { finishUp("fail"); return; }
    tries = 1;
    h = s.hint(missed, extra, picked);
    G1.beep(false);
    G1M.fb(fb, "info", "💡 " + zy(h.t), h.say);
    G1.say(h.say);
    keyOn(host);
    G1M.reveal(fb);
  });
};
/* 點圖上的一個（圖上每一個東西都是一顆按鈕）。s.ans 是第幾個（從 0 算） */
ANS.pick = function (host, s, done) {
  var locked = false;
  G1.each(host.querySelectorAll(".rq-pic button[data-i]"), function (b) {
    b.addEventListener("click", function () {
      var k = +b.getAttribute("data-i");
      if (locked) return;
      locked = true;
      if (k !== s.ans) b.classList.add("try");
      done(k === s.ans ? "first" : "fail");
    });
  });
};

/* 答完以後在圖上演給他看 */
function sameReveal(host, s) {                     /* 兩個算式的答案都顯示出來 */
  var eqs = host.querySelectorAll(".rq-pic .p1-eq");
  if (eqs.length === 2) { eqs[0].innerHTML = eqCard(s.q1, true); eqs[1].innerHTML = eqCard(s.q2, true); }
  G1.each(eqs, function (e) { e.classList.add("p1-shown"); });
}
function cmpReveal(host, s) { host.querySelector(".rq-pic").innerHTML = s.picAfter; }      /* 一對一連線，多出來的標黃色 */
function tallReveal(host, s) {                     /* 每個人「腳底到頭頂」的線都出現，答案那一個亮起來 */
  var cols = host.querySelector(".rq-pic .p1-cols");
  if (cols) cols.classList.add("p1-show");
  G1.each(host.querySelectorAll(".rq-pic button[data-i]"), function (b) {
    b.disabled = true;
    if (+b.getAttribute("data-i") === s.ans) b.classList.add("hit");
  });
}
var REVEAL = { same: sameReveal, cmp: cmpReveal, tall: tallReveal };
function withReveal(make) { return function () { return make().map(function (s) { if (REVEAL[s.kind]) s.reveal = REVEAL[s.kind]; return s; }); }; }

/* 按「下一題」「再玩一次」以後，如果新的一題的開頭已經捲到畫面上面去了，就捲回來
   （上一題答錯的示範很長的時候會這樣；index.html 有留上面標題列的高度）。 */
function topOnNext(id) {
  var host = $(id);
  host.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".g1-next,.g1-again,.g1-start") : null;
    if (!b) return;
    try { if (host.getBoundingClientRect().top < 80) host.scrollIntoView({ block: "start" }); } catch (err) {}
  });
}

/* ---------------- 五個分頁 ---------------- */
/* 1. 加 0、減 0：按數字就直接對答案；答完說一句規則（tip），答錯再用花片排一次（G1M.demo） */
G1M.drill("zeroBox", GEN.zero, { page: page, id: "zero", onDone: marks });
/* 2. 答案是幾 */
round("targetBox", GEN.target, { page: page, id: "target", onDone: marks });
/* 3. 一樣嗎 */
round("sameBox", withReveal(GEN.same), { page: page, id: "same", onDone: marks });
/* 4. 多幾個、少幾個，和全部裡的一部分（題目會自動念，所以先有「開始」按鈕） */
round("wordBox", withReveal(GEN.word), { page: page, id: "word", intro: WORD_INTRO, autoSay: true, onDone: marks });
/* 5. 看清楚題目 */
round("readBox", withReveal(GEN.read), { page: page, id: "read", onDone: marks });

["zeroBox", "targetBox", "sameBox", "wordBox", "readBox"].forEach(topOnNext);

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { acts: REC.acts, onClear: marks });
marks();
})(typeof window !== "undefined" ? window : globalThis);
