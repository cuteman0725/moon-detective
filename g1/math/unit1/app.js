/* ======================================================================
   一年級數學 第 1 單元「10 以內的數」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁、描寫板）和 ../math.js（花片、十格板、用 emoji 排一堆、數字鍵盤）。
   做法和第 7、8 單元（../unit7/、../unit8/）一樣；照 ../README.md「怎麼加一個單元」的步驟做的。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 1）：
     只有 0～10；只數、讀、寫、畫○表示數量；**沒有計算、沒有比大小**（比多少是第 3 單元）。
     數字都是下面「出題」那一段抽的（只會抽到 0～10），檔案最後面把出題的函式交給 node 測試用。
   用詞照課本：「數一數」「有幾隻？」「有 □ 隻…」「讀作」「畫出一樣多的○」「把不夠的畫○補上」
             「沒有…，記作 0」「0 讀作零」「都可以用數字「□」表示它們的數量」。
   情境、圖、題目都是自己寫的（不照抄自修），不放人名。

   這個單元的題目不是算式，G1M.fill／G1M.drill（只能出「a ＋ b ＝ c」）用不上，
   所以下面自己寫了一個小的「一輪題目」（round）；第 3、4 單元也用同一段。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
var PAGE_ID = "math-u1";                    /* 紀錄存在 localStorage 的 g1:page:math-u1 */

/* ---------------- 資料 ---------------- */

/* 把句子裡的 {n} {mw}… 換掉 */
function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
/* 要念出來的字：「○」念成「圈圈」（課本叫「畫○」「畫圈圈」） */
function sayOf(t) { return G1.plain(String(t).replace(/○/g, "圈圈")); }

/* 可以拿來數的東西（圖、名稱、量詞都在 G1M.THINGS，量詞已經配對好） */
var KINDS = ["bird", "frog", "dog", "cat", "rabbit", "butterfly", "apple", "orange", "berry", "candy", "egg", "ball",
             "flower", "fish", "car", "pencil", "book", "balloon", "cake", "cookie", "banana"];
/* 放東西的地方（認識 0 用：空的盤子才看得出「沒有」） */
var PLACES = [
  { id: "plate", ico: "🍽️", name: "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)", unit: "盤(ㄆㄢˊ)", things: ["apple", "orange", "berry", "cookie", "cake", "banana", "egg", "candy"] },
  { id: "basket", ico: "🧺", name: "籃(ㄌㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)", unit: "籃(ㄌㄢˊ)", things: ["apple", "orange", "ball", "egg", "flower", "banana"] },
  { id: "box", ico: "📦", name: "盒(ㄏㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)", unit: "盒(ㄏㄜˊ)", things: ["pencil", "book", "ball", "candy", "car", "balloon"] }
];
function placeOf(id) { for (var k = 0; k < PLACES.length; k++) if (PLACES[k].id === id) return PLACES[k]; return PLACES[0]; }

var HAVE = "有(ㄧㄡˇ)";
var COUNT_Q = "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}{name}？";
var COUNT_FB = "有(ㄧㄡˇ) {n} {mw}{name}。";
var PLACE_Q = "{place}有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}{name}？";
var PLACE_FB = "{place}有(ㄧㄡˇ) {n} {mw}{name}。";
var PLACE_FB0 = "{place}沒(ㄇㄟˊ)有(ㄧㄡˇ){name}，記(ㄐㄧˋ)作(ㄗㄨㄛˋ) 0。";
var DRAW_NUM_Q = "畫(ㄏㄨㄚˋ) {n} 個(˙ㄍㄜ)○。";
var DRAW_NUM_FB = "{n} 要(ㄧㄠˋ)畫(ㄏㄨㄚˋ) {n} 個(˙ㄍㄜ)○。";
var DRAW_SAME_Q = "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，畫(ㄏㄨㄚˋ)出(ㄔㄨ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)的(˙ㄉㄜ)○。";
var DRAW_SAME_FB = "有(ㄧㄡˇ) {n} {mw}{name}，要(ㄧㄠˋ)畫(ㄏㄨㄚˋ) {n} 個(˙ㄍㄜ)○。";
var DRAW_MORE_Q = "要(ㄧㄠˋ)有(ㄧㄡˇ) {n} 個(˙ㄍㄜ)○，把(ㄅㄚˇ)不(ㄅㄨˊ)夠(ㄍㄡˋ)的(˙ㄉㄜ)畫(ㄏㄨㄚˋ)○補(ㄅㄨˇ)上(ㄕㄤˋ)。";
var DRAW_MORE_FB = "補(ㄅㄨˇ)到(ㄉㄠˋ)有(ㄧㄡˇ) {n} 個(˙ㄍㄜ)○。";
var PICK_Q = "哪(ㄋㄚˇ)一(ㄧˋ){unit}有(ㄧㄡˇ) {n} {mw}{name}？";
var PICK_FB = "這(ㄓㄜˋ)一(ㄧˋ){unit}有(ㄧㄡˇ) {n} {mw}{name}。";

/* 認識（學一學） */
var LEARN_PICK = "👆 點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)字(ㄗˋ)看(ㄎㄢˋ)看(ㄎㄢˋ)！";
var LEARN_READ = "{n} 讀(ㄉㄨˊ)作(ㄗㄨㄛˋ)「{zh}」。";
var LEARN_SAME = "{n} {mw}{name}、{n} 個(˙ㄍㄜ)花(ㄏㄨㄚ)片(ㄆㄧㄢˋ)，都(ㄉㄡ)可(ㄎㄜˇ)以(ㄧˇ)用(ㄩㄥˋ)數(ㄕㄨˋ)字(ㄗˋ)「{n}」表(ㄅㄧㄠˇ)示(ㄕˋ)它(ㄊㄚ)們(˙ㄇㄣ)的(˙ㄉㄜ)數(ㄕㄨˋ)量(ㄌㄧㄤˋ)。";
var LEARN_ZERO = "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)沒(ㄇㄟˊ)有(ㄧㄡˇ)東(ㄉㄨㄥ)西(˙ㄒㄧ)，記(ㄐㄧˋ)作(ㄗㄨㄛˋ) 0。";
var LEARN_ZERO_TIP = "一(ㄧˊ)個(˙ㄍㄜ)都(ㄉㄡ)沒(ㄇㄟˊ)有(ㄧㄡˇ)，就(ㄐㄧㄡˋ)用(ㄩㄥˋ)數(ㄕㄨˋ)字(ㄗˋ)「0」表(ㄅㄧㄠˇ)示(ㄕˋ)。";

/* 寫數字 */
var WRITE_NEXT = "下(ㄒㄧㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)字(ㄗˋ) ➜";
var WRITE_ALL = "🎉 0 到(ㄉㄠˋ) 10 都(ㄉㄡ)寫(ㄒㄧㄝˇ)過(ㄍㄨㄛˋ)了(˙ㄌㄜ)！";

/* 認識 0：有到沒有（用手指一個一個點掉）。one 是「一片一片」這種說法（「一」的變調跟著量詞走，所以直接寫好） */
var GONE = [
  { thing: "cookie", one: "一(ㄧˊ)片(ㄆㄧㄢˋ)一(ㄧˊ)片(ㄆㄧㄢˋ)", verb: "吃(ㄔ)掉(ㄉㄧㄠˋ)", done: "吃(ㄔ)完(ㄨㄢˊ)了(˙ㄌㄜ)" },
  { thing: "berry", one: "一(ㄧˋ)顆(ㄎㄜ)一(ㄧˋ)顆(ㄎㄜ)", verb: "吃(ㄔ)掉(ㄉㄧㄠˋ)", done: "吃(ㄔ)完(ㄨㄢˊ)了(˙ㄌㄜ)" },
  { thing: "banana", one: "一(ㄧˋ)根(ㄍㄣ)一(ㄧˋ)根(ㄍㄣ)", verb: "吃(ㄔ)掉(ㄉㄧㄠˋ)", done: "吃(ㄔ)完(ㄨㄢˊ)了(˙ㄌㄜ)" }
];
var GONE_DO = "用(ㄩㄥˋ)手(ㄕㄡˇ)指(ㄓˇ)點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)，把(ㄅㄚˇ){name}{one}{verb}。";
var GONE_NOW = "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) <b>{n}</b> {mw}{name}";
var GONE_AFTER = "{name}{done}，盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)沒(ㄇㄟˊ)有(ㄧㄡˇ){name}，記(ㄐㄧˋ)作(ㄗㄨㄛˋ) 0。0 讀(ㄉㄨˊ)作(ㄗㄨㄛˋ)「零(ㄌㄧㄥˊ)」。";

/* 配對遊戲 */
var MATCH_N = 5;                               /* 一次配幾對 */
var MATCH_INTRO = "幫(ㄅㄤ)數(ㄕㄨˋ)字(ㄗˋ)找(ㄓㄠˇ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)的(˙ㄉㄜ)圖(ㄊㄨˊ)！";
var MATCH_Q = "先(ㄒㄧㄢ)點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)字(ㄗˋ)，再(ㄗㄞˋ)點(ㄉㄧㄢˇ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)的(˙ㄉㄜ)圖(ㄊㄨˊ)。";
var MATCH_OK = "有(ㄧㄡˇ) {n} {mw}{name}。";
var MATCH_OK0 = "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)沒(ㄇㄟˊ)有(ㄧㄡˇ)東(ㄉㄨㄥ)西(˙ㄒㄧ)，是(ㄕˋ) 0。";
var MATCH_HINT = "{n} 要(ㄧㄠˋ)找(ㄓㄠˇ)有(ㄧㄡˇ) {n} {mw}{name}的(˙ㄉㄜ)圖(ㄊㄨˊ)。";
var MATCH_HINT0 = "0 要(ㄧㄠˋ)找(ㄓㄠˇ)空(ㄎㄨㄥ)的(˙ㄉㄜ)盤(ㄆㄢˊ)子(˙ㄗ)。";

/* 數字配對：國字 ↔ 阿拉伯數字 */
var NM_N = 5;
var NM_INTRO = "把(ㄅㄚˇ)國(ㄍㄨㄛˊ)字(ㄗˋ)和(ㄏㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)字(ㄗˋ)配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˊ)對(ㄉㄨㄟˋ)！";
var NM_Q = "先(ㄒㄧㄢ)點(ㄉㄧㄢˇ)國(ㄍㄨㄛˊ)字(ㄗˋ)或(ㄏㄨㄛˋ)數(ㄕㄨˋ)字(ㄗˋ)，再(ㄗㄞˋ)點(ㄉㄧㄢˇ)配(ㄆㄟˋ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)。";
var NM_OK = "{zh} 是(ㄕˋ)數(ㄕㄨˋ)字(ㄗˋ) {n}。";
var NM_HINT = "「{zh}」要(ㄧㄠˋ)配(ㄆㄟˋ)數(ㄕㄨˋ)字(ㄗˋ) {n}。";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [
    { group: "seen", name: "認(ㄖㄣˋ)識(ㄕˋ)數(ㄕㄨˋ)字(ㄗˋ)", total: 11 },
    { group: "wrote", name: "寫(ㄒㄧㄝˇ)數(ㄕㄨˋ)字(ㄗˋ)", total: 11 }
  ],
  acts: [
    { id: "count", name: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)" },
    { id: "draw", name: "畫(ㄏㄨㄚˋ)○" },
    { id: "zero", name: "認(ㄖㄣˋ)識(ㄕˋ) 0" },
    { id: "game", name: "找(ㄓㄠˇ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)" },
    { id: "numMatch", name: "數(ㄕㄨˋ)字(ㄗˋ)配(ㄆㄟˋ)對(ㄉㄨㄟˋ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 出題（都只會抽到 0～10；這一段不碰畫面，node 也可以跑） ---------------- */

/* lo～hi 裡面抽 n 個不一樣的數 */
function distinct(lo, hi, n) { var a = [], k; for (k = lo; k <= hi; k++) a.push(k); return G1M.shuffle(a).slice(0, n); }
/* 抽 n 種不一樣的東西 */
function kinds(n, from) { return G1M.shuffle(from || KINDS).slice(0, n); }
/* 盤子、籃子、盒子：裡面放 inner（空的也看得到） */
function tray(pl, inner) { return '<span class="u1-tray u1-' + pl.id + '"><span class="u1-trayico">' + pl.ico + "</span>" + inner + "</span>"; }
/* 2 排 × 5 格，上排先滿：n 個○，下面寫 1、2、3…（答完以後示範用） */
function circles(n, pre) {
  var h = '<span class="u1-grid u1-show" aria-hidden="true">', k;
  for (k = 0; k < 10; k++) h += '<span class="u1-cell' + (k < n ? " on" : "") + (k < (pre || 0) ? " fix" : "") + '">' + (k < n ? "<i></i><small>" + (k + 1) + "</small>" : "") + "</span>";
  return h + "</span>";
}

/* 看圖數一數：n 個東西（可以點，點一個標一個數），用鍵盤填「有 □ 隻…」 */
function countItem(n, id) {
  var t = G1M.THINGS[id], map = { n: n, mw: t.mw, name: t.name };
  return { kind: "count", type: "num", n: n, thing: id, ans: n,
           pic: G1M.things(t.e, n, { tap: true }), q: fmt(COUNT_Q, map), row: [HAVE, t.mw + t.name], fb: fmt(COUNT_FB, map),
           setup: countTap, reveal: countReveal };
}
/* 盤子裡有幾個（有 0） */
function placeItem(n, plId, id) {
  var pl = placeOf(plId), t = G1M.THINGS[id], map = { n: n, mw: t.mw, name: t.name, place: pl.name };
  return { kind: "place", type: "num", n: n, thing: id, place: plId, ans: n,
           pic: tray(pl, G1M.things(t.e, n, { nums: true, hideNums: true })), q: fmt(PLACE_Q, map), row: [HAVE, t.mw + t.name],
           fb: fmt(n === 0 ? PLACE_FB0 : PLACE_FB, map), reveal: showNums };
}
/* 畫○：mode "num" 看數字畫、"same" 看圖畫一樣多、"more" 已經有 pre 個，補到 n 個 */
function drawItem(mode, n, pre, id) {
  var t = id ? G1M.THINGS[id] : null, map = { n: n, mw: t ? t.mw : "", name: t ? t.name : "" };
  return { kind: "draw", type: "grid", mode: mode, n: n, pre: mode === "more" ? pre : 0, thing: id || null, ans: n,
           pic: mode === "same" ? G1M.things(t.e, n, { nums: true, hideNums: true }) : '<span class="u1-big">' + n + "</span>",
           q: fmt(mode === "same" ? DRAW_SAME_Q : mode === "more" ? DRAW_MORE_Q : DRAW_NUM_Q, map),
           fb: fmt(mode === "same" ? DRAW_SAME_FB : mode === "more" ? DRAW_MORE_FB : DRAW_NUM_FB, map),
           reveal: showNums };
}
/* 三盤選一盤：哪一盤有 n 個（另外兩盤是 n 附近的數，三盤都不一樣） */
function pickItem(n, plId, id) {
  var pl = placeOf(plId), t = G1M.THINGS[id], map = { n: n, mw: t.mw, name: t.name, unit: pl.unit };
  var near = [n - 2, n - 1, n + 1, n + 2].filter(function (v) { return v >= 0 && v <= 10; });
  var vals = G1M.shuffle([n].concat(G1M.shuffle(near).slice(0, 2)));
  return { kind: "pick", type: "opts", n: n, thing: id, place: plId, ans: n, optCls: "u1-pickopts",
           opts: vals.map(function (v) { return { v: v, h: tray(pl, G1M.things(t.e, v, { nums: true, hideNums: true })) }; }),
           q: fmt(PICK_Q, map), fb: fmt(PICK_FB, map), reveal: showNums };
}

var GEN = {
  /* 數數：6 題，1～5 抽 3 個、6～10 抽 3 個，東西都不一樣 */
  count: function () {
    var ns = G1M.shuffle(distinct(1, 5, 3).concat(distinct(6, 10, 3))), ks = kinds(6);
    return ns.map(function (n, k) { return countItem(n, ks[k]); });
  },
  /* 畫○：3 題看數字畫、2 題看圖畫一樣多、1 題補○ */
  draw: function () {
    var ns = distinct(1, 10, 5), ks = kinds(2), t = G1M.rand(3, 10);
    return G1M.shuffle([
      drawItem("num", ns[0]), drawItem("num", ns[1]), drawItem("num", ns[2]),
      drawItem("same", ns[3], 0, ks[0]), drawItem("same", ns[4], 0, ks[1]),
      drawItem("more", t, G1M.rand(1, t - 1))
    ]);
  },
  /* 認識 0：5 題，其中 2 題是 0 個，另外 3 題是 1～5 個 */
  zero: function () {
    var ns = G1M.shuffle([0, 0].concat(distinct(1, 5, 3)));
    return ns.map(function (n) { var pl = G1M.pickOne(PLACES); return placeItem(n, pl.id, G1M.pickOne(pl.things)); });
  },
  /* 配對遊戲：MATCH_N 個不一樣的數（偶爾有 0），每個數配一種東西 */
  match: function () {
    var ns = distinct(1, 10, MATCH_N), ks = kinds(MATCH_N);
    if (Math.random() < 0.3) ns[0] = 0;
    return G1M.shuffle(ns.map(function (n, k) { return { n: n, thing: ks[k] }; }));
  },
  /* 小測驗 10 題：3 題數一數、1 題盤子裡有幾個（0 個）、2 題看數字畫○、1 題補○、3 題哪一盤有 n 個 */
  quiz: function () {
    var ns = distinct(1, 10, 3), ks = kinds(3), ds = distinct(1, 10, 2), t = G1M.rand(3, 10), ps = distinct(1, 9, 3), out = [], k, pl;
    for (k = 0; k < 3; k++) out.push(countItem(ns[k], ks[k]));
    pl = G1M.pickOne(PLACES); out.push(placeItem(0, pl.id, G1M.pickOne(pl.things)));
    out.push(drawItem("num", ds[0]), drawItem("num", ds[1]), drawItem("more", t, G1M.rand(1, t - 1)));
    for (k = 0; k < 3; k++) { pl = G1M.pickOne(PLACES); out.push(pickItem(ps[k], pl.id, G1M.pickOne(pl.things))); }
    return out;
  }
};
GEN.countItem = countItem; GEN.placeItem = placeItem; GEN.drawItem = drawItem; GEN.pickItem = pickItem;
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
  tabs.setDone("p-learn", page.count("seen") >= 11);
  tabs.setDone("p-count", page.isDone("count"));
  tabs.setDone("p-write", page.count("wrote") >= 11);
  tabs.setDone("p-draw", page.isDone("draw"));
  tabs.setDone("p-zero", page.has("demo", "zero") && page.isDone("zero"));
  tabs.setDone("p-game", page.isDone("game") && page.isDone("numMatch"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 一句話＋🔊 */
function sayRow(text) { return '<div class="g1-sayrow"><p>' + zy(text) + '</p><button type="button" class="g1-say" data-say="' + G1.esc(sayOf(text)) + '" aria-label="念出來">🔊</button></div>'; }

/* ---------------- 一輪題目（round）----------------
   round(元素, 回傳題目陣列的函式, { page, id 活動代號, bonus 做完再加幾顆星, intro 開始前的說明, autoSay, onDone })
   一題的寫法： { pic 圖（HTML）, q 題目（有注音）, say 🔊 念的字（不寫就念 q）,
                 type 怎麼回答（ANS 裡的名字）："num" 用數字鍵盤填一個數／"opts" 選一個／這個單元自己加的 "grid" 畫○,
                 ans 正確答案, fb 答完顯示（並念出來）的正確答案（有注音）, fbSay 念的字（不寫就念 fb）,
                 demo 答錯的時候下面多顯示的示範（HTML）, setup(host, s) 題目畫好以後要做的事, reveal(host, s, 對不對) 答完以後在圖上演給他看 }
   規則和 G1M.drill 一樣：答對一題 1 顆星；答錯不扣分，馬上顯示並念出正確答案。 */
var ANS = {};
/* 用數字鍵盤填一個數。s.row = [前面的字, 後面的字]，例如「有 □ 隻小鳥」 */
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

/* ---------------- 這個單元自己的回答方式和示範 ---------------- */

/* 數一數的時候可以點東西：點一個，下面標一個數（1、2、3…），並念出來。只是幫忙數，不算作答。 */
function countTap(host) {
  var k = 0;
  G1.each(host.querySelectorAll(".rq-pic button.g1m-th"), function (b) {
    b.addEventListener("click", function () {
      if (b.classList.contains("left")) return;
      k++; b.classList.add("left");
      var sm = document.createElement("small"); sm.textContent = k; b.appendChild(sm);
      G1.say(G1M.numSay(k));
    });
  });
}
/* 答完：每一個都標上 1、2、3…，可以再數一次 */
function countReveal(host) {
  G1.each(host.querySelectorAll(".rq-pic button.g1m-th"), function (b, k) {
    var sm = b.querySelector("small") || b.appendChild(document.createElement("small"));
    sm.textContent = k + 1; b.classList.add("left"); b.disabled = true;
  });
}
/* 答完：把圖上先藏起來的 1、2、3… 顯示出來 */
function showNums(host) {
  G1.each(host.querySelectorAll(".rq-pic .g1m-hidenum, .rq-ans .g1m-hidenum"), function (p) { p.classList.remove("g1m-hidenum"); });
}
/* 畫○：2 排 × 5 格，點一格出現一個○，再點一次擦掉；畫好按「好了」。只看個數對不對，畫在哪一格都可以。
   補○的題目：前面 pre 個已經畫好（灰色，不能擦）。答完會排成「上排先滿」的樣子，並寫上 1、2、3…。 */
ANS.grid = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), h = '<div class="u1-grid">', k, locked = false;
  for (k = 0; k < 10; k++) h += '<button type="button" class="u1-cell' + (k < s.pre ? " on fix" : "") + '" data-i="' + k + '"' + (k < s.pre ? " disabled" : "") + ' aria-label="格子"><i></i></button>';
  area.innerHTML = h + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org rq-ok">' + zy(G1M.T.ok) + "</button></div>";
  var ok = area.querySelector(".rq-ok");
  G1.each(area.querySelectorAll(".u1-cell"), function (b) {
    b.addEventListener("click", function () { if (!locked && !b.classList.contains("fix")) b.classList.toggle("on"); });
  });
  ok.addEventListener("click", function () {
    if (locked) return;
    locked = true;
    var good = area.querySelectorAll(".u1-cell.on").length === s.ans;
    G1.each(area.querySelectorAll(".u1-cell"), function (b, n) {
      b.disabled = true; b.classList.toggle("on", n < s.ans);
      b.innerHTML = n < s.ans ? "<i></i><small>" + (n + 1) + "</small>" : "<i></i>";
    });
    area.querySelector(".u1-grid").classList.add(good ? "ok" : "try");
    ok.classList.add("g1-hidden");
    done(good);
  });
};

/* ---------------- 認識：0～10 的數字卡 ----------------
   點一個數字：大大的數字、讀法、那麼多個東西（下面標 1、2、3…）、那麼多個花片。每個數字第一次看得 1 顆星。 */
var redrawLearn;
(function learn() {
  var grid = $("numGrid"), card = $("numCard"), cur = -1, order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
  function drawGrid() {
    grid.innerHTML = order.map(function (n) {
      return '<button type="button" class="u1-num' + (page.has("seen", "n" + n) ? " seen" : "") + (n === cur ? " on" : "") + '" data-n="' + n + '">' + n + "</button>";
    }).join("");
  }
  function show(n, btn) {
    var t = G1M.THINGS[G1M.pickOne(KINDS)], map = { n: n, mw: t.mw, name: t.name, zh: G1M.numZy(n) }, read = fmt(LEARN_READ, map), have, h;
    cur = n;
    h = '<div class="u1-bigrow"><span class="u1-big">' + n + "</span>" + sayRow(read) + "</div>";
    if (n === 0) {
      have = LEARN_ZERO;
      h += '<div class="g1m-stage">' + tray(PLACES[0], "") + "</div>" + sayRow(have) + '<div class="g1m-stage">' + G1M.tenFrame(0) + "</div>" +
        '<div class="g1-tip">' + sayRow("💡 " + LEARN_ZERO_TIP) + "</div>";
    } else {
      have = fmt(COUNT_FB, map);
      h += '<div class="g1m-stage">' + G1M.things(t.e, n, { nums: true, anim: true }) + "</div>" + sayRow(have) +
        '<div class="g1m-stage">' + G1M.tenFrame(n) + "</div>" + '<div class="g1-tip">' + sayRow("💡 " + fmt(LEARN_SAME, map)) + "</div>";
    }
    card.innerHTML = h;
    G1.say(sayOf(read + have));
    if (page.mark("seen", "n" + n)) { page.addStars(1, btn); marks(); }
    drawGrid();
  }
  grid.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".u1-num") : null;
    if (b) show(+b.getAttribute("data-n"), b);
  });
  card.innerHTML = '<p class="g1m-center">' + zy(LEARN_PICK) + "</p>";
  drawGrid();
  redrawLearn = function () { cur = -1; card.innerHTML = '<p class="g1m-center">' + zy(LEARN_PICK) + "</p>"; drawGrid(); };
})();

/* ---------------- 數數 ---------------- */
round("countBox", GEN.count, { page: page, id: "count", onDone: marks });

/* ---------------- 寫數：在描寫板上描 0～10 ----------------
   描寫板是 G1.pad；淡淡的範字換成自己畫的數字（行內 SVG），紅點是每一筆開始的地方。每個數字第一次寫好得 1 顆星。 */
var DIGITS = {
  0: { d: ["M50 14 C24 14 16 44 16 70 C16 98 24 126 50 126 C76 126 84 98 84 70 C84 44 76 14 50 14"], p: [[50, 14]] },
  1: { d: ["M50 14 L50 126"], p: [[50, 14]] },
  2: { d: ["M22 42 C22 8 78 8 78 42 C78 64 46 92 20 126 L82 126"], p: [[22, 42]] },
  3: { d: ["M24 30 C34 8 78 10 78 40 C78 60 58 68 44 68 C62 68 82 78 82 98 C82 130 34 134 20 108"], p: [[24, 30]] },
  4: { d: ["M62 14 L18 94 L86 94", "M66 48 L66 126"], p: [[62, 14], [66, 48]] },
  5: { d: ["M30 14 L26 64 C44 50 82 54 82 90 C82 128 38 134 20 110", "M34 14 L80 14"], p: [[29, 24], [44, 14]] },
  6: { d: ["M70 16 C42 30 20 64 20 94 C20 134 80 134 80 96 C80 62 30 62 21 92"], p: [[70, 16]] },
  7: { d: ["M20 18 L82 18 L46 126"], p: [[20, 18]] },
  8: { d: ["M74 38 C74 8 26 8 26 38 C26 62 78 70 78 98 C78 132 22 132 22 98 C22 70 74 62 74 38"], p: [[74, 38]] },
  9: { d: ["M78 44 C72 6 22 10 22 46 C22 80 72 80 78 44 L74 126"], p: [[78, 44]] }
};
/* 一個數字（0～10）的範字 SVG */
function digitSvg(n) {
  var ds = String(n).split(""), w = 100 * ds.length, s = '<svg class="u1-digit" viewBox="0 0 ' + w + ' 140" aria-hidden="true">';
  ds.forEach(function (c, k) {
    var g = DIGITS[c], many = g.d.length > 1;
    s += '<g transform="translate(' + (k * 100) + ' 0)">';
    g.d.forEach(function (d) { s += '<path d="' + d + '" fill="none" stroke="#cfe6dc" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'; });
    g.p.forEach(function (p, j) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#e03131"/>' +
        (many ? '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="800" fill="#fff">' + (j + 1) + "</text>" : "");
    });
    s += "</g>";
  });
  return s + "</svg>";
}
var redrawWrite;
(function write() {
  var grid = $("writeGrid"), cur = 1, pad;
  function drawGrid() {
    var h = "", n;
    for (n = 0; n <= 10; n++) h += '<button type="button" class="u1-num' + (page.has("wrote", "n" + n) ? " wrote" : "") + (n === cur ? " on" : "") + '" data-n="' + n + '">' + n + "</button>";
    grid.innerHTML = h;
  }
  function show(n, speak) {
    cur = n;
    pad.setChar(String(n));
    pad.el.querySelector(".g1-pad-ghost").innerHTML = digitSvg(n);      /* 範字換成自己畫的（有起筆的紅點） */
    drawGrid();
    if (speak) G1.say(G1M.numSay(n));
  }
  function wrote(ch, api) {
    var n = +ch, first = page.mark("wrote", "n" + n), cnt = page.count("wrote"), all = cnt >= 11;
    if (first) {
      page.addStars(1, api.el.querySelector(".g1-pad-done"));
      if (all) page.finish("write", 11, 11);
    }
    api.say("good", G1.T.wroteOk + (all ? " " + WRITE_ALL : ""));
    G1.say(G1M.numSay(n));
    if (n < 10) {
      var nb = document.createElement("button");
      nb.type = "button"; nb.className = "g1-btn g1-org u1-padnext"; nb.innerHTML = zy(WRITE_NEXT);
      nb.addEventListener("click", function () { show(n + 1, true); });
      api.fbEl.appendChild(nb);
    }
    drawGrid(); marks();
  }
  pad = G1.pad("padBox", { char: "1", onDone: wrote });
  grid.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".u1-num") : null;
    if (b) show(+b.getAttribute("data-n"), true);
  });
  show(1, false);
  redrawWrite = function () { show(1, false); };
})();

/* ---------------- 畫圈 ---------------- */
round("drawBox", GEN.draw, { page: page, id: "draw", onDone: marks });

/* ---------------- 認 0：有到沒有（孩子自己用手指一個一個點掉） ----------------
   盤子裡有 3～5 個東西，點一個少一個，下面的數字跟著變；點到沒有，就出現「記作 0」。第一次做完得 1 顆星。 */
(function gone() {
  var box = $("goneBox");
  function draw() {
    var g = G1M.pickOne(GONE), t = G1M.THINGS[g.thing], n = G1M.rand(3, 5), left = n;
    var map = { name: t.name, mw: t.mw, one: g.one, verb: g.verb, done: g.done };
    function now() { map.n = left; return zy(fmt(GONE_NOW, map)); }
    box.innerHTML = sayRow("👉 " + fmt(GONE_DO, map)) +
      '<div class="g1m-stage">' + tray(PLACES[0], G1M.things(t.e, n, { tap: true })) + "</div>" +
      '<div class="u1-now">' + now() + '</div><div class="u1-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white u1-new">' + zy(G1M.T.change) + "</button></div>";
    box.querySelector(".u1-new").addEventListener("click", draw);
    G1.each(box.querySelectorAll("button.g1m-th"), function (b) {
      b.addEventListener("click", function () {
        if (b.classList.contains("gone")) return;
        b.classList.add("gone"); b.disabled = true; left--;
        box.querySelector(".u1-now").innerHTML = now();
        if (left > 0) { G1.say(G1M.numSay(left)); return; }
        box.querySelector(".u1-out").innerHTML = '<div class="u1-bigrow"><span class="u1-big">0</span></div>' + sayRow(fmt(GONE_AFTER, map));
        G1.beep(true);
        G1.say(sayOf(fmt(GONE_AFTER, map)));
        if (page.mark("demo", "zero")) { page.addStars(1, box.querySelector(".u1-big")); marks(); }
        G1M.reveal(box.querySelector(".u1-new"));
      });
    });
  }
  draw();
})();
round("zeroBox", GEN.zero, { page: page, id: "zero", onDone: marks });

/* ---------------- 遊戲：找一樣多（數字卡 ↔ 一樣多的圖） ----------------
   上面一排數字卡，下面是圖卡。先點一張（數字或圖都可以），再點和它一樣多的另一張。
   配對：兩張變綠色，念出「有 5 顆蘋果」，得 1 顆星。
   配錯：不扣分，馬上說「5 要找有 5 顆蘋果的圖」，正確的那張會亮起來、圖上標出 1、2、3…；再點它一樣可以配對（這一對不給星）。 */
(function matchGame() {
  var box = $("gameBox"), pairs, pics, first, right, made, missed, prog;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(MATCH_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="matchStart">' + zy(G1.T.start) + "</button></div>";
    $("matchStart").addEventListener("click", begin);
  }
  function begin() {
    pairs = GEN.match();
    pics = G1M.shuffle(pairs);
    first = null; right = 0; made = 0; missed = false;
    prog = pairs.map(function () { return { ok: null }; });
    var nums = pairs.map(function (p) { return p.n; }).sort(function (a, b) { return a - b; });
    box.innerHTML = '<div class="u1-mprog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(MATCH_Q) + "</div>" + G1.sayBtn(MATCH_Q, "念題目") + "</div>" +
      '<div class="u1-mnums">' + nums.map(function (n) { return '<button type="button" class="g1m-card u1-mnum" data-side="n" data-n="' + n + '">' + n + "</button>"; }).join("") + "</div>" +
      '<div class="u1-mpics">' + pics.map(function (p) {
        return '<button type="button" class="g1m-card u1-mpic" data-side="p" data-n="' + p.n + '">' + tray(PLACES[0], G1M.things(G1M.THINGS[p.thing].e, p.n, { nums: true, hideNums: true })) + "</button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".g1m-card"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", finish);
    showProg();
  }
  function showProg() { box.querySelector(".u1-mprog").innerHTML = G1.progHTML(prog, made); }
  function card(side, n) { return box.querySelector('.g1m-card[data-side="' + side + '"][data-n="' + n + '"]'); }
  function thingOf(n) { for (var k = 0; k < pairs.length; k++) if (pairs[k].n === n) return G1M.THINGS[pairs[k].thing]; return null; }
  function tap(b) {
    var fb = box.querySelector(".g1-fb"), side = b.getAttribute("data-side"), n = +b.getAttribute("data-n"), t, map, text, want, target;
    if (b.classList.contains("ok")) return;
    if (!first || first.getAttribute("data-side") === side) {            /* 第一張（或同一邊換一張） */
      if (first) first.classList.remove("on");
      if (first === b) { first = null; return; }
      first = b; b.classList.add("on"); G1M.fb(fb, "");
      return;
    }
    want = +first.getAttribute("data-n");
    t = thingOf(want); map = { n: want, mw: t.mw, name: t.name };
    if (n === want) {
      [first, b].forEach(function (c) { c.classList.remove("on", "g1m-glow"); c.classList.add("ok"); c.disabled = true; });
      showNums2(card("p", n));
      G1.beep(true);
      prog[made].ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      made++; first = null; missed = false;
      text = want === 0 ? MATCH_OK0 : fmt(MATCH_OK, map);
      G1M.fb(fb, "good", "✅ " + zy(text), sayOf(text));
      G1.say(sayOf(text));
      showProg();
      if (made === pairs.length) { box.querySelector(".g1-next").classList.remove("g1-hidden"); G1M.reveal(box.querySelector(".g1-next")); }
    } else {
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      target = card(side, want);                                         /* 正確的那張亮起來 */
      if (target) target.classList.add("g1m-glow");
      showNums2(card("p", want));
      text = want === 0 ? MATCH_HINT0 : fmt(MATCH_HINT, map);
      G1M.fb(fb, "try", "💡 " + zy(text), sayOf(text));
      G1.say(sayOf(text));
    }
  }
  function showNums2(c) { var p = c && c.querySelector(".g1m-hidenum"); if (p) p.classList.remove("g1m-hidenum"); }
  function finish() {
    page.addStars(1, box);
    page.finish("game", right, pairs.length);
    G1.finishPanel(box, right, pairs.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 遊戲：數字配對（國字 ↔ 數字） ---------------- */
(function numMatchGame() {
  var box = $("numMatchBox"), pairs, first, right, made, missed, prog;
  function zhPlain(n) { return G1.plain(G1M.numZy(n)); }
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(NM_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="nmStart">' + zy(G1.T.start) + "</button></div>";
    $("nmStart").addEventListener("click", begin);
  }
  function begin() {
    pairs = distinct(0, 10, NM_N);
    first = null; right = 0; made = 0; missed = false;
    prog = pairs.map(function () { return { ok: null }; });
    var zh = G1M.shuffle(pairs.slice());
    box.innerHTML = '<div class="u1-mprog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(NM_Q) + "</div>" + G1.sayBtn(NM_Q, "念題目") + "</div>" +
      '<div class="u1-nmzh">' + zh.map(function (n) {
        return '<button type="button" class="g1m-card u1-nmcard" data-side="z" data-n="' + n + '"><span class="u1-nmzy">' + zy(G1M.numZy(n)) + "</span>" + G1M.sayBtn(G1M.numSay(n)) + "</button>";
      }).join("") + "</div>" +
      '<div class="u1-nmnum">' + G1M.shuffle(pairs).map(function (n) {
        return '<button type="button" class="g1m-card u1-nmcard u1-nmnumbtn" data-side="d" data-n="' + n + '">' + n + "</button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".g1m-card"), function (b) { b.addEventListener("click", function (e) { if (e.target.closest(".g1-say")) return; tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", finish);
    showProg();
  }
  function showProg() { box.querySelector(".u1-mprog").innerHTML = G1.progHTML(prog, made); }
  function tap(b) {
    var fb = box.querySelector(".g1-fb"), side = b.getAttribute("data-side"), n = +b.getAttribute("data-n"), want, text, map;
    if (b.classList.contains("ok")) return;
    if (!first || first.getAttribute("data-side") === side) {
      if (first) first.classList.remove("on");
      if (first === b) { first = null; return; }
      first = b; b.classList.add("on"); G1M.fb(fb, "");
      if (side === "z") G1.say(G1M.numSay(n));
      return;
    }
    want = +first.getAttribute("data-n");
    map = { n: want, zh: zhPlain(want) };
    if (n === want) {
      [first, b].forEach(function (c) { c.classList.remove("on", "g1m-glow"); c.classList.add("ok"); c.disabled = true; });
      G1.beep(true);
      prog[made].ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      made++; first = null; missed = false;
      text = fmt(NM_OK, map);
      G1M.fb(fb, "good", "✅ " + zy(text), G1M.numSay(want) + "是數字" + want + "。");
      G1.say(G1M.numSay(want) + "是數字" + want + "。");
      showProg();
      if (made === pairs.length) { box.querySelector(".g1-next").classList.remove("g1-hidden"); G1M.reveal(box.querySelector(".g1-next")); }
    } else {
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      box.querySelectorAll('.g1m-card[data-n="' + want + '"]').forEach(function (c) { if (!c.classList.contains("ok")) c.classList.add("g1m-glow"); });
      text = fmt(NM_HINT, { n: want, zh: zhPlain(want) });
      G1M.fb(fb, "try", "💡 " + zy(text), G1M.numSay(want) + "要配數字" + want + "。");
      G1.say(G1M.numSay(want) + "要配數字" + want + "。");
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("numMatch", right, pairs.length);
    G1.finishPanel(box, right, pairs.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 小測驗 10 題 ---------------- */
round("quizBox", GEN.quiz, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: function () { marks(); redrawLearn(); redrawWrite(); } });
marks();
})(typeof window !== "undefined" ? window : globalThis);
