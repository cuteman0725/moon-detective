/* ======================================================================
   一年級數學 第 4 單元「分與合」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（花片、十格板、10 格長條、分合圖、數字鍵盤、出題工具）。
   做法和第 7、8 單元（../unit7/、../unit8/）一樣；「一輪題目」（round）那一段和第 1 單元（../unit1/）是同一段。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 4）：
     總數 2～10（分一分、合一合是 2～9，10 放在「湊 10」）；部分可以是 0，但是課本淡化處理，所以很少出。
     **這個單元不寫算式：畫面上和念出來的字都沒有加號、減號、等號，也不說「加」「減」**，
     只用「□ 可以分成 □ 和 □」「□ 和 □ 合起來是 □」和分合圖（分：上面 1 格、下面 2 格；合：上面 2 格、下面 1 格）。
     兩個部分都是用 G1M.makeSet／G1M.poolAdd 抽的（先把「合起來不超過 10 的兩個數」全部列出來再抽，抽不到範圍外的）；
     這裡只拿它抽出來的兩個數，不顯示算式。檔案中間把出題的函式交給 node 測試用。
   用詞照課本：「分成兩堆，可以怎麼分？」「□ 可以分成 □ 和 □」「□ 個和 □ 個合起來是 □ 個」「合起來有幾個？」。
   情境、圖、題目都是自己寫的（不照抄自修），不放人名。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
var PAGE_ID = "math-u4";                    /* 紀錄存在 localStorage 的 g1:page:math-u4 */

/* ---------------- 資料 ---------------- */

function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
/* 要念出來的字：「○」念成「圈圈」 */
function sayOf(t) { return G1.plain(String(t).replace(/○/g, "圈圈")); }

/* 可以分、可以合的東西（圖、名稱、量詞都在 G1M.THINGS） */
var KINDS = ["apple", "orange", "berry", "candy", "egg", "ball", "cookie", "balloon", "cake", "flower", "banana", "book"];
/* 蓋起來的東西（放得進杯子的） */
var HIDE_KINDS = ["candy", "ball", "egg", "berry", "cookie", "orange"];

var CAN = "可(ㄎㄜˇ)以(ㄧˇ)分(ㄈㄣ)成(ㄔㄥˊ)", AND = "和(ㄏㄢˋ)", IS = "合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ)", HOW = "多(ㄉㄨㄛ)少(ㄕㄠˇ)";
var SPLIT_FB = "{s} " + CAN + " {a} " + AND + " {b}。";
var JOIN_NUM_FB = "{a} " + AND + " {b} " + IS + " {s}。";
var JOIN_Q = "合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}{name}？";
var JOIN_FB = "{a} {mw}" + AND + " {b} {mw}" + IS + " {s} {mw}{name}。";
var PART_Q = "兩(ㄌㄧㄤˇ)盤(ㄆㄢˊ)合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)有(ㄧㄡˇ) {s} {mw}{name}，蓋(ㄍㄞˋ)住(ㄓㄨˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˋ)盤(ㄆㄢˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}？";
var HIDE_Q = "一(ㄧˊ)共(ㄍㄨㄥˋ)有(ㄧㄡˇ) {s} {mw}{name}，看(ㄎㄢˋ)得(˙ㄉㄜ)到(ㄉㄠˋ) {a} {mw}，蓋(ㄍㄞˋ)住(ㄓㄨˋ)了(˙ㄌㄜ)幾(ㄐㄧˇ){mw}？";
var HIDE_PRE = "蓋(ㄍㄞˋ)住(ㄓㄨˋ)了(˙ㄌㄜ)";
var HIDE_FB = "{s} " + CAN + " {a} " + AND + " {b}，蓋(ㄍㄞˋ)住(ㄓㄨˋ)了(˙ㄌㄜ) {b} {mw}。";
var HIDE_INTRO = "杯(ㄅㄟ)子(˙ㄗ)蓋(ㄍㄞˋ)住(ㄓㄨˋ)了(˙ㄌㄜ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？看(ㄎㄢˋ)看(ㄎㄢˋ)外(ㄨㄞˋ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)，猜(ㄘㄞ)猜(ㄘㄞ)看(ㄎㄢˋ)！";
var DEMO_T = "用(ㄩㄥˋ)花(ㄏㄨㄚ)片(ㄆㄧㄢˋ)排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)：";

/* 學一學 */
var SPLIT_LEARN_Q = "把(ㄅㄚˇ) {s} {mw}{name}分(ㄈㄣ)成(ㄔㄥˊ)兩(ㄌㄧㄤˇ)堆(ㄉㄨㄟ)，可(ㄎㄜˇ)以(ㄧˇ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)分(ㄈㄣ)？";
var SPLIT_GO = "▶ 分(ㄈㄣ)分(ㄈㄣ)看(ㄎㄢˋ)", SPLIT_AGAIN = "🔀 再(ㄗㄞˋ)分(ㄈㄣ)一(ㄧˊ)次(ㄘˋ)";
var JOIN_LEARN_Q = "{a} {mw}" + AND + " {b} {mw}，合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ)幾(ㄐㄧˇ){mw}{name}？";
var JOIN_GO = "▶ 合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)";
var MOVE_DO = "👉 用(ㄩㄥˋ)手(ㄕㄡˇ)指(ㄓˇ)點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)，把(ㄅㄚˇ){name}搬(ㄅㄢ)到(ㄉㄠˋ)另(ㄌㄧㄥˋ)一(ㄧˋ)邊(ㄅㄧㄢ)。";
var TEN_DO = "👉 點(ㄉㄧㄢˇ)一(ㄧˋ)格(ㄍㄜˊ)，看(ㄎㄢˋ)看(ㄎㄢˋ) 10 可(ㄎㄜˇ)以(ㄧˇ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)分(ㄈㄣ)。";

/* 可以怎麼分（把一個數的分法一個一個排出來） */
var WAYS_PICK = "選(ㄒㄩㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)，把(ㄅㄚˇ)它(ㄊㄚ)的(˙ㄉㄜ)分(ㄈㄣ)法(ㄈㄚˇ)都(ㄉㄡ)找(ㄓㄠˇ)出(ㄔㄨ)來(ㄌㄞˊ)！";
var WAYS_Q = "{s} 可(ㄎㄜˇ)以(ㄧˇ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)分(ㄈㄣ)？照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)填(ㄊㄧㄢˊ)填(ㄊㄧㄢˊ)看(ㄎㄢˋ)。";
var WAYS_TIP = "💡 前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)多(ㄉㄨㄛ) 1，後(ㄏㄡˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)就(ㄐㄧㄡˋ)少(ㄕㄠˇ) 1。";
var WAYS_ZERO = "{s} 也(ㄧㄝˇ)" + CAN + " 0 " + AND + " {s}。";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 4 }],
  acts: [
    { id: "split", name: "分(ㄈㄣ)一(ㄧˋ)分(ㄈㄣ)" },
    { id: "join", name: "合(ㄏㄜˊ)一(ㄧˋ)合(ㄏㄜˊ)" },
    { id: "ways", name: "可(ㄎㄜˇ)以(ㄧˇ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)分(ㄈㄣ)" },
    { id: "ten", name: "10 的(˙ㄉㄜ)分(ㄈㄣ)與(ㄩˇ)合(ㄏㄜˊ)" },
    { id: "game", name: "蓋(ㄍㄞˋ)住(ㄓㄨˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 畫圖（都回傳 HTML；不碰畫面，node 也可以跑） ---------------- */
/* 分合圖。v = { whole, a, b }；dir "split" 分（上 1 下 2）／"join" 合（上 2 下 1）；blank 空格；done=true 把空格填上答案 */
function bond(v, dir, blank, done) {
  var fill = {};
  if (done && blank) fill[blank] = v[blank];
  return G1M.bond(v, { dir: dir === "join" ? "join" : undefined, blank: blank || undefined, fill: fill });
}
/* 蓋住的杯子（裡面有幾個先不畫，答完才打開） */
function cup() { return '<span class="u4-cup"><b>？</b></span>'; }
/* 答錯的示範：兩種顏色的花片，下面寫 1、2、3… */
function chips(a, b) { return "<p>" + G1.zy(DEMO_T) + "</p>" + G1M.dots(a, { n2: b, nums: true, anim: true, block: true }); }

/* ---------------- 出題（都只會抽到範圍內的數） ----------------
   每一題都有： s 總數、a 和 b 兩個部分（a 和 b 合起來是 s）、blank 空格是哪一個（"a"／"b"／"whole"）、ans 空格的答案。 */

/* 「s 可以分成 a 和 b」的句子，blank 那一格是空格 → 題目、填空那一行、答案 */
function splitText(s, a, b, blank) {
  var q = "{s} " + CAN + (blank === "a" ? HOW : " {a} ") + AND + (blank === "b" ? HOW : " {b}") + "？";
  return { q: fmt(q, { s: s, a: a, b: b }), fb: fmt(SPLIT_FB, { s: s, a: a, b: b }),
           row: blank === "a" ? [s + " " + CAN, AND + " " + b] : [s + " " + CAN + " " + a + " " + AND, ""] };
}
/* 「a 和 b 合起來是 s」的句子 */
function joinText(s, a, b, blank) {
  var q = (blank === "a" ? HOW : "{a} ") + AND + (blank === "b" ? HOW : " {b} ") + IS + (blank === "whole" ? HOW : " {s}") + "？";
  return { q: fmt(q, { s: s, a: a, b: b }), fb: fmt(JOIN_NUM_FB, { s: s, a: a, b: b }),
           row: blank === "a" ? ["", AND + " " + b + " " + IS + " " + s] : blank === "b" ? [a + " " + AND, IS + " " + s] : [a + " " + AND + " " + b + " " + IS, ""] };
}
function base(kind, s, a, b, blank, dir) {
  return { kind: kind, type: "num", s: s, a: a, b: b, blank: blank, dir: dir, ans: blank === "whole" ? s : blank === "a" ? a : b, reveal: bondReveal };
}
function mix(it, more) { for (var k in more) if (Object.prototype.hasOwnProperty.call(more, k)) it[k] = more[k]; return it; }

/* 分：看兩種顏色的花片（a 個紅的、b 個藍的），填「s 可以分成 a 和 □」和分合圖 */
function splitPicItem(a, b, blank) {
  var s = a + b, t = splitText(s, a, b, blank);
  return mix(base("splitPic", s, a, b, blank, "split"), { pic: G1M.dots(a, { n2: b }) + bond({ whole: s, a: a, b: b }, "split", blank), q: t.q, row: t.row, fb: t.fb });
}
/* 分：只有分合圖 */
function splitBondItem(a, b, blank) {
  var s = a + b, t = splitText(s, a, b, blank);
  return mix(base("splitBond", s, a, b, blank, "split"), { pic: bond({ whole: s, a: a, b: b }, "split", blank), q: t.q, row: t.row, fb: t.fb, demo: chips(a, b) });
}
/* 合：兩盤東西，合起來有幾個 */
function joinPicItem(a, b, id) {
  var s = a + b, t = G1M.THINGS[id], map = { s: s, a: a, b: b, mw: t.mw, name: t.name };
  return mix(base("joinPic", s, a, b, "whole", "join"), { thing: id,
    pic: G1M.things(t.e, a, { n2: b, block: true, nums: true, hideNums: true }) + bond({ whole: s, a: a, b: b }, "join", "whole"),
    q: fmt(JOIN_Q, map), row: [a + " " + t.mw + AND + " " + b + " " + t.mw + IS, t.mw + t.name], fb: fmt(JOIN_FB, map) });
}
/* 合：一盤看得到（a 個）、一盤蓋住，合起來是 s 個，蓋住的那一盤有幾個 */
function joinPartItem(a, b, id) {
  var s = a + b, t = G1M.THINGS[id], map = { s: s, a: a, b: b, mw: t.mw, name: t.name };
  return mix(base("joinPart", s, a, b, "b", "join"), { thing: id,
    pic: '<span class="u4-hide">' + G1M.things(t.e, a, { block: true }) + cup() + "</span>" + bond({ whole: s, a: a, b: b }, "join", "b"),
    q: fmt(PART_Q, map), row: [a + " " + t.mw + AND, t.mw + IS + " " + s + " " + t.mw + t.name], fb: fmt(JOIN_FB, map), demo: chips(a, b) });
}
/* 合：只有分合圖 */
function joinBondItem(a, b, blank) {
  var s = a + b, t = joinText(s, a, b, blank);
  return mix(base("joinBond", s, a, b, blank, "join"), { pic: bond({ whole: s, a: a, b: b }, "join", blank), q: t.q, row: t.row, fb: t.fb, demo: chips(a, b) });
}
/* 10 的分與合。form："strip" 10 格長條塗兩種顏色（分）／"frame" 十格板放了 a 個，再放幾個就是 10 個（合）／"split"、"join" 只有分合圖 */
function tenItem(a, form, blank) {
  var b = 10 - a, v = { whole: 10, a: a, b: b }, t;
  if (form === "strip") { t = splitText(10, a, b, "b"); return mix(base("tenStrip", 10, a, b, "b", "split"), { pic: G1M.strip(a, b) + bond(v, "split", "b"), q: t.q, row: t.row, fb: t.fb }); }
  if (form === "frame") { t = joinText(10, a, b, "b"); return mix(base("tenFrame", 10, a, b, "b", "join"), { pic: G1M.tenFrame(a) + bond(v, "join", "b"), q: t.q, row: t.row, fb: t.fb, reveal: frameReveal }); }
  t = form === "join" ? joinText(10, a, b, blank) : splitText(10, a, b, blank);
  return mix(base(form === "join" ? "tenJoin" : "tenSplit", 10, a, b, blank, form), { pic: bond(v, form, blank), q: t.q, row: t.row, fb: t.fb, demo: chips(a, b) });
}
/* 蓋住幾個：一共 s 個，看得到 a 個，杯子蓋住 b 個 */
function hideItem(a, b, id) {
  var s = a + b, t = G1M.THINGS[id], map = { s: s, a: a, b: b, mw: t.mw, name: t.name };
  return mix(base("hide", s, a, b, "b", "split"), { thing: id,
    pic: '<span class="u4-hide">' + G1M.things(t.e, a) + cup() + "</span>", q: fmt(HIDE_Q, map), row: [HIDE_PRE, t.mw], fb: fmt(HIDE_FB, map),
    demo: chips(a, b), reveal: hideReveal });
}
/* 抽 n 組「兩個部分都不是 0」的數，合起來在 lo～hi 之間（用 G1M.makeSet：先列出全部再抽，不會重複） */
function pairs(n, lo, hi) { return G1M.makeSet([{ n: n, zero: false, minSum: lo, maxSum: hi }]); }
/* 有 0 的一組（合起來在 lo～hi 之間）。課本淡化處理，所以只偶爾出一題 */
function zeroPair(lo, hi) { return G1M.pickOne(G1M.poolAdd({ zero: true, minSum: lo, maxSum: hi })); }
function kinds(n, from) { return G1M.shuffle(from || KINDS).slice(0, n); }

var GEN = {
  /* 分一分 6 題（總數 3～9）：3 題看花片、3 題只有分合圖；偶爾（大約四次有一次）其中一題的一堆是 0 */
  split: function () {
    var ps = pairs(6, 3, 9), out, z;
    out = [splitPicItem(ps[0].a, ps[0].b, "b"), splitPicItem(ps[1].a, ps[1].b, "b"), splitPicItem(ps[2].a, ps[2].b, "a"),
           splitBondItem(ps[3].a, ps[3].b, "b"), splitBondItem(ps[4].a, ps[4].b, "a"), splitBondItem(ps[5].a, ps[5].b, "b")];
    if (Math.random() < 0.25) { z = zeroPair(2, 9); out[5] = splitBondItem(z.a, z.b, z.a === 0 ? "a" : "b"); }
    return G1M.shuffle(out);
  },
  /* 合一合 6 題（合起來 2～9）：3 題兩盤合起來、2 題蓋住一盤、1 題只有分合圖 */
  join: function () {
    var ps = pairs(6, 2, 9), ks = kinds(5);
    return G1M.shuffle([joinPicItem(ps[0].a, ps[0].b, ks[0]), joinPicItem(ps[1].a, ps[1].b, ks[1]), joinPicItem(ps[2].a, ps[2].b, ks[2]),
                        joinPartItem(ps[3].a, ps[3].b, ks[3]), joinPartItem(ps[4].a, ps[4].b, ks[4]),
                        joinBondItem(ps[5].a, ps[5].b, G1M.pickOne(["whole", "a", "b"]))]);
  },
  /* 可以怎麼分：s 的分法，照順序從「1 和幾」排到「幾和 1」（s 是 3～10；例如 5：1 和 4、2 和 3、3 和 2、4 和 1） */
  ways: function (s) {
    var out = [], a;
    for (a = 1; a < s; a++) out.push({ kind: "ways", s: s, a: a, b: s - a, blank: "b", ans: s - a });
    return out;
  },
  /* 湊 10 的 6 題：2 題長條、2 題十格板、2 題分合圖（一題分、一題合）；偶爾有一題是 0 和 10 */
  ten: function () {
    var ps = G1M.makeSet([{ n: 6, sum: 10, zero: false }]), out;
    out = [tenItem(ps[0].a, "strip"), tenItem(ps[1].a, "strip"), tenItem(ps[2].a, "frame"), tenItem(ps[3].a, "frame"),
           tenItem(ps[4].a, "split", G1M.pickOne(["a", "b"])), tenItem(ps[5].a, "join", G1M.pickOne(["a", "b"]))];
    if (Math.random() < 0.12) out[4] = tenItem(10, "split", "b");
    return G1M.shuffle(out);
  },
  /* 遊戲：蓋住幾個，6 題（一共 4～10 個，看得到的和蓋住的都至少 1 個） */
  game: function () {
    var ps = pairs(6, 4, 10), ks = kinds(6, HIDE_KINDS);
    return ps.map(function (p, k) { return hideItem(p.a, p.b, ks[k]); });
  },
  /* 小測驗 10 題：分 3（2 題看花片、1 題分合圖）、合 3（2 題兩盤合起來、1 題蓋住一盤）、10 的分與合 2、蓋住幾個 2 */
  quiz: function () {
    var ps = pairs(6, 3, 9), ts = G1M.makeSet([{ n: 2, sum: 10, zero: false }]), hs = pairs(2, 5, 10), ks = kinds(3), hk = kinds(2, HIDE_KINDS);
    return [splitPicItem(ps[0].a, ps[0].b, "b"), splitPicItem(ps[1].a, ps[1].b, "a"), splitBondItem(ps[2].a, ps[2].b, G1M.pickOne(["a", "b"])),
            joinPicItem(ps[3].a, ps[3].b, ks[0]), joinPicItem(ps[4].a, ps[4].b, ks[1]), joinPartItem(ps[5].a, ps[5].b, ks[2]),
            tenItem(ts[0].a, "strip"), tenItem(ts[1].a, "frame"),
            hideItem(hs[0].a, hs[0].b, hk[0]), hideItem(hs[1].a, hs[1].b, hk[1])];
  }
};
GEN.splitPicItem = splitPicItem; GEN.splitBondItem = splitBondItem; GEN.joinPicItem = joinPicItem; GEN.joinPartItem = joinPartItem;
GEN.joinBondItem = joinBondItem; GEN.tenItem = tenItem; GEN.hideItem = hideItem;
if (typeof module !== "undefined" && module.exports) module.exports = GEN;      /* 給 node 的測試腳本用 */
if (!root.document) return;

/* ====================== 從這裡開始是畫面 ====================== */
var $ = G1.$, zy = G1.zy;
var page = G1.page(PAGE_ID);

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-quiz" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-learn", page.has("seen", "split") && page.has("seen", "join"));
  tabs.setDone("p-split", page.has("seen", "move") && page.isDone("split"));
  tabs.setDone("p-join", page.isDone("join"));
  tabs.setDone("p-ways", page.isDone("ways"));
  tabs.setDone("p-ten", page.has("seen", "ten") && page.isDone("ten"));
  tabs.setDone("p-game", page.isDone("game"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 學一學看完一個：第一次得 1 顆星 */
function seen(key, el) { if (page.mark("seen", key)) { page.addStars(1, el); marks(); } }
/* 一句話＋🔊 */
function sayRow(text) { return '<div class="g1-sayrow"><p>' + zy(text) + '</p><button type="button" class="g1-say" data-say="' + G1.esc(sayOf(text)) + '" aria-label="念出來">🔊</button></div>'; }

/* ---------------- 一輪題目（round）── 和第 1 單元同一段 ----------------
   round(元素, 回傳題目陣列的函式, { page, id 活動代號, bonus 做完再加幾顆星, intro 開始前的說明, autoSay, onDone })
   一題的寫法： { pic 圖（HTML）, q 題目（有注音）, say 🔊 念的字（不寫就念 q）,
                 type 怎麼回答（ANS 裡的名字）："num" 用數字鍵盤填一個數／"opts" 選一個,
                 ans 正確答案, fb 答完顯示（並念出來）的正確答案（有注音）, fbSay 念的字（不寫就念 fb）,
                 demo 答錯的時候下面多顯示的示範（HTML）, setup(host, s) 題目畫好以後要做的事, reveal(host, s, 對不對) 答完以後在圖上演給他看 }
   規則和 G1M.drill 一樣：答對一題 1 顆星；答錯不扣分，馬上顯示並念出正確答案。 */
var ANS = {};
/* 用數字鍵盤填一個數。s.row = [前面的字, 後面的字]，例如「7 可以分成 3 和 □」 */
ANS.num = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), row = s.row || ["", ""], kp;
  area.innerHTML = '<div class="g1m-ans">' + (row[0] ? "<span>" + zy(row[0]) + "</span>" : "") + '<span class="g1m-box cur"></span>' +
    (row[1] ? "<span>" + zy(row[1]) + "</span>" : "") + '</div><div class="rq-keys"></div>';
  var box = area.querySelector(".g1m-box");
  kp = G1M.keypad(area.querySelector(".rq-keys"), { max: 10, onPick: function (v) {
    var ok = v === s.ans;
    box.textContent = s.ans; box.classList.remove("cur"); box.classList.add(ok ? "ok" : "try");     /* 答錯：格子變黃色，換成正確的數 */
    kp.hide(); done(ok);
  } });
};
/* 選一個。s.opts = [{ h 按鈕上的字或圖, v 值 }]，s.ans 是正確的值 */
ANS.opts = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), locked = false;
  area.innerHTML = '<div class="g1-opts' + (s.optCls ? " " + s.optCls : "") + '">' + s.opts.map(function (o, k) {
    return '<button type="button" class="g1-opt" data-k="' + k + '">' + zy(o.h) + "</button>";
  }).join("") + "</div>";
  G1.each(area.querySelectorAll(".g1-opt"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      G1.each(area.querySelectorAll(".g1-opt"), function (x) {
        x.classList.add(s.opts[+x.getAttribute("data-k")].v === s.ans ? "ok" : x === b ? "try" : "g1-dim"); x.disabled = true;
      });
      done(s.opts[+b.getAttribute("data-k")].v === s.ans);
    });
  });
};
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
    if (s.setup) s.setup(host, s);
    ANS[s.type](host, s, answered);
    if (opt.autoSay) G1.say(say);
  }
  function answered(ok) {
    var it = list[i], s = it.s, fb = host.querySelector(".g1-fb"), say = s.fbSay || sayOf(s.fb);
    if (it.ok !== null) return;
    it.ok = !!ok;
    if (ok) {
      right++; G1.beep(true);
      if (opt.page) opt.page.addStars(1, host.querySelector(".rq-ans"));
      G1M.fb(fb, "good", zy(G1.T.right + " " + s.fb), say);
      G1.say(say);
    } else {
      G1.beep(false);
      G1M.fb(fb, "try", zy(G1.T.answerIs + " " + s.fb), "答案是，" + say);
      G1.say("答案是，" + say);
      if (s.demo) host.querySelector(".rq-demo").innerHTML = '<div class="g1m-demobox">' + s.demo + "</div>";
    }
    if (s.reveal) s.reveal(host, s, !!ok);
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

/* ---------------- 這個單元自己的示範 ---------------- */

/* 答完：把分合圖的空格填上答案；圖上先藏起來的 1、2、3… 顯示出來；蓋住的那一盤打開 */
function bondReveal(host, s) {
  var pic = host.querySelector(".rq-pic"), old = pic.querySelector(".g1m-bond"), tmp, nums = pic.querySelector(".g1m-hidenum"), c = pic.querySelector(".u4-cup");
  if (old) {
    tmp = document.createElement("span");
    tmp.innerHTML = bond({ whole: s.s, a: s.a, b: s.b }, s.dir, s.blank, true);
    old.parentNode.replaceChild(tmp.firstChild, old);
  }
  if (nums) nums.classList.remove("g1m-hidenum");
  if (c && s.thing) { c.classList.add("open"); c.innerHTML = G1M.things(G1M.THINGS[s.thing].e, s.b, { anim: true }); }
}
/* 十格板：把後來放的 b 個用藍色補上 */
function frameReveal(host, s) {
  var f = host.querySelector(".rq-pic .g1m-tens"), tmp;
  if (f) { tmp = document.createElement("span"); tmp.innerHTML = G1M.tenFrame(s.a, { n2: s.b }); f.parentNode.replaceChild(tmp.firstChild, f); }
  bondReveal(host, s);
}
/* 蓋住幾個：杯子打開，旁邊補上分合圖 */
function hideReveal(host, s) {
  bondReveal(host, s);
  host.querySelector(".rq-pic").insertAdjacentHTML("beforeend", bond({ whole: s.s, a: s.a, b: s.b }, "split"));
}

/* ---------------- 認識 1：分一分（按一下，把一堆分成兩堆；再按一次，換一種分法） ---------------- */
(function splitCard() {
  var box = $("splitBox"), s, t, a;
  function fresh() { s = G1M.rand(4, 8); t = G1M.THINGS[G1M.pickOne(KINDS)]; a = null; draw(); }
  function draw() {
    var text = fmt(SPLIT_LEARN_Q, { s: s, mw: t.mw, name: t.name }), after = a == null ? "" : fmt(SPLIT_FB, { s: s, a: a, b: s - a });
    box.innerHTML = sayRow(text) + '<div class="g1m-stage">' + (a == null ? G1M.things(t.e, s) : G1M.things(t.e, a, { n2: s - a, block: true })) + "</div>" +
      (a == null ? "" : '<div class="g1m-stage">' + bond({ whole: s, a: a, b: s - a }, "split") + "</div>" + sayRow(after)) +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u4-go">' + zy(a == null ? SPLIT_GO : SPLIT_AGAIN) + "</button>" +
      '<button type="button" class="g1-btn g1-white u4-new' + (a == null ? " g1-hidden" : "") + '">' + zy(G1M.T.change) + "</button></div>";
    box.querySelector(".u4-go").addEventListener("click", function () {
      var others = [], k;
      for (k = 1; k < s; k++) if (k !== a) others.push(k);
      a = G1M.pickOne(others);
      draw();
      G1.say(sayOf(fmt(SPLIT_FB, { s: s, a: a, b: s - a })));
      seen("split", box.querySelector(".u4-go"));
    });
    box.querySelector(".u4-new").addEventListener("click", fresh);
  }
  fresh();
})();

/* ---------------- 認識 2：合一合（兩堆靠在一起，一個一個數） ---------------- */
(function joinCard() {
  var box = $("joinBox");
  function draw() {
    var p = pairs(1, 3, 9)[0], t = G1M.THINGS[G1M.pickOne(KINDS)], map = { s: p.c, a: p.a, b: p.b, mw: t.mw, name: t.name };
    box.innerHTML = sayRow(fmt(JOIN_LEARN_Q, map)) + '<div class="g1m-stage">' + G1M.things(t.e, p.a, { n2: p.b, block: true, nums: true, hideNums: true }) + '</div><div class="u4-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u4-go">' + zy(JOIN_GO) + "</button>" +
      '<button type="button" class="g1-btn g1-white u4-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var go = box.querySelector(".u4-go"), again = box.querySelector(".u4-new");
    go.addEventListener("click", function () {
      var pic = box.querySelector(".g1m-things");
      pic.classList.add("g1m-joined"); pic.classList.remove("g1m-hidenum");
      box.querySelector(".u4-out").innerHTML = '<div class="g1m-stage">' + bond({ whole: p.c, a: p.a, b: p.b }, "join") + "</div>" + sayRow(fmt(JOIN_FB, map));
      G1.say(sayOf(fmt(JOIN_FB, map)));
      go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
      seen("join", go);
    });
    again.addEventListener("click", draw);
  }
  draw();
})();

/* ---------------- 分分 1：自己分（點一個東西，它就搬到另一邊；分合圖和句子跟著變） ---------------- */
(function moveCard() {
  var box = $("moveBox");
  function draw() {
    var s = G1M.rand(4, 9), t = G1M.THINGS[G1M.pickOne(KINDS)], h = "", k;
    for (k = 0; k < s; k++) h += '<button type="button" class="g1m-th"><span>' + t.e + "</span></button>";
    box.innerHTML = sayRow(fmt(SPLIT_LEARN_Q, { s: s, mw: t.mw, name: t.name })) + sayRow(fmt(MOVE_DO, { name: t.name })) +
      '<div class="u4-trays"><span class="g1m-things g1m-tap u4-pile" data-side="L">' + h + '</span><span class="g1m-things g1m-tap u4-pile" data-side="R"></span></div>' +
      '<div class="g1m-stage u4-live"></div><div class="u4-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white u4-new">' + zy(G1M.T.change) + "</button></div>";
    var L = box.querySelector('[data-side="L"]'), R = box.querySelector('[data-side="R"]');
    function show(speak) {
      var a = L.children.length, b = R.children.length, text = fmt(SPLIT_FB, { s: s, a: a, b: b });
      box.querySelector(".u4-live").innerHTML = bond({ whole: s, a: a, b: b }, "split");
      box.querySelector(".u4-out").innerHTML = sayRow(text);
      if (speak) G1.say(sayOf(text));
    }
    G1.each(box.querySelectorAll("button.g1m-th"), function (b) {
      b.addEventListener("click", function () {
        (b.parentNode === L ? R : L).appendChild(b);
        show(true);
        seen("move", b);
      });
    });
    box.querySelector(".u4-new").addEventListener("click", draw);
    show(false);
  }
  draw();
})();
round("splitDrill", GEN.split, { page: page, id: "split", onDone: marks });

/* ---------------- 合合 ---------------- */
round("joinDrill", GEN.join, { page: page, id: "join", onDone: marks });

/* ---------------- 分法：可以怎麼分（一個數的分法，照順序一個一個填） ----------------
   先選一個數（3～9）。每一行是一種分法：左邊是兩種顏色的花片，右邊填「s 可以分成 a 和 □」。
   填完一行，下一行馬上接在下面，所以可以看出「前面多 1，後面就少 1」。答對一行 1 顆星；答錯不扣分，格子變黃色並換成正確的數。 */
(function waysGame() {
  var box = $("waysBox"), rows, i, right, s;
  function pick() {
    var h = "", n;
    for (n = 3; n <= 9; n++) h += '<button type="button" class="g1m-card u4-pick" data-n="' + n + '">' + n + "</button>";
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(WAYS_PICK) + '</div><div class="u4-picks">' + h + "</div>";
    G1.each(box.querySelectorAll(".u4-pick"), function (b) { b.addEventListener("click", function () { begin(+b.getAttribute("data-n")); }); });
  }
  function begin(n) {
    s = n; rows = GEN.ways(s).map(function (r) { r.ok = null; return r; }); i = 0; right = 0;
    var text = fmt(WAYS_Q, { s: s });
    box.innerHTML = '<div class="u4-wprog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(text) + "</div>" + G1.sayBtn(text, "念題目") + "</div>" +
      '<div class="u4-ways"></div><div class="u4-wkeys rq-ans"></div><div class="u4-wend"></div>';
    row();
  }
  function row() {
    var r = rows[i], list = box.querySelector(".u4-ways"), kp;
    box.querySelector(".u4-wprog").innerHTML = G1.progHTML(rows, i);
    list.insertAdjacentHTML("beforeend", '<div class="u4-way">' + G1M.dots(r.a, { n2: r.b }) +
      '<span class="g1m-ans"><span>' + zy(r.s + " " + CAN + " " + r.a + " " + AND) + '</span><span class="g1m-box cur"></span></span></div>');
    var cur = list.lastChild, cell = cur.querySelector(".g1m-box");
    kp = G1M.keypad(box.querySelector(".u4-wkeys"), { max: 10, onPick: function (v) {
      var ok = v === r.ans, text = fmt(SPLIT_FB, r);
      r.ok = ok; kp.hide();
      cell.textContent = r.ans; cell.classList.remove("cur"); cell.classList.add(ok ? "ok" : "try");
      G1.beep(ok);
      if (ok) { right++; page.addStars(1, cell); }
      G1.say((ok ? "" : "答案是，") + sayOf(text));
      i++;
      if (i < rows.length) row(); else end();
    } });
    G1M.reveal(box.querySelector(".u4-wkeys"));
  }
  function end() {
    box.querySelector(".u4-wprog").innerHTML = G1.progHTML(rows, rows.length);
    box.querySelector(".u4-wend").innerHTML = '<div class="g1-tip">' + sayRow(WAYS_TIP) + sayRow(fmt(WAYS_ZERO, { s: s })) + "</div>" +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next">' + zy(G1.T.seeResult) + "</button></div>";
    box.querySelector(".g1-next").addEventListener("click", function () {
      page.addStars(1, box);
      page.finish("ways", right, rows.length);
      G1.finishPanel(box, right, rows.length, right + 1, pick);
      marks();
    });
    G1M.reveal(box.querySelector(".g1-next"));
  }
  pick();
})();

/* ---------------- 湊 10：10 格長條，點第幾格就分在那裡 ---------------- */
(function tenCard() {
  var box = $("tenBox");
  function draw(a) {
    var h = "", k, text = a == null ? "" : fmt(SPLIT_FB, { s: 10, a: a, b: 10 - a });
    for (k = 1; k <= 10; k++) h += '<button type="button" class="u4-cell' + (a == null ? "" : k <= a ? " c-red" : " c-blue") + '" data-k="' + k + '" aria-label="第 ' + k + ' 格"></button>';
    box.innerHTML = sayRow(TEN_DO) + '<div class="u4-strip">' + h + "</div>" +
      (a == null ? "" : '<div class="g1m-stage">' + bond({ whole: 10, a: a, b: 10 - a }, "split") + "</div>" + sayRow(text));
    if (a != null) G1.say(sayOf(text));
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".u4-cell") : null;
    if (!b) return;
    draw(+b.getAttribute("data-k"));
    seen("ten", box.querySelector(".u4-strip"));
  });
  draw(null);
})();
round("tenDrill", GEN.ten, { page: page, id: "ten", onDone: marks });

/* ---------------- 遊戲：蓋住幾個 ---------------- */
round("gameBox", GEN.game, { page: page, id: "game", intro: HIDE_INTRO, autoSay: true, onDone: marks });

/* ---------------- 小測驗 10 題 ---------------- */
round("quizBox", GEN.quiz, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: marks });
marks();
})(typeof window !== "undefined" ? window : globalThis);
