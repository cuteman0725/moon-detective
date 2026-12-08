/* ======================================================================
   一年級數學 第 6 單元「30 以內的數」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（花片、十格板、數字鍵盤、物品和量詞）。
   做法照範本單元 ../unit7/、../unit8/；這個單元沒有算式，所以沒有用 G1M.fill／G1M.drill，
   改用這個檔自己的「一輪題目」（下面的 round()）。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 6）：
     數都在 0～30；數數、讀、寫；多 1、少 1；按照順序（順著數、倒著數）；序數到第 30；
     比大小只說「□ 比 □ 大／小」，不用 ＞＜＝；沒有加減算式。
     聚 10 只用課本的說法：「10 個裝一盤」「10 枝、10 枝綑成一束」「圈起來」；沒有「十位、個位」「幾個十幾個一」。
   用詞照課本：「數一數」「多 1 個」「少 1 個」「先把 10 個圈起來」「再往上數」「按照順序填填看」
             「排在第 □ 個」「前面」「後面」「□ 比 □ 大」「□ 比 □ 小」「比較多」「比較少」「夠不夠」。
   情境、句子、題目都是自己寫的（不照抄自修），不放人名。

   這個檔分兩半：
     上半：資料和出題（不碰畫面，node 也能跑：var U6 = require("./g1/math/unit6/app.js")，測試腳本用）。
     下半：畫面（瀏覽器才會執行）。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
if (!G1M && typeof require === "function") G1M = require("../math.js");     /* node 測試用 */
var PAGE_ID = "math-u6";                    /* 紀錄存在 localStorage 的 g1:page:math-u6 */
var MAX = 30;                               /* 這個單元最大的數 */
var rand = G1M.rand, pickOne = G1M.pickOne, shuffle = G1M.shuffle;

/* ======================== 上半：資料和出題 ======================== */

/* 把句子裡的 {n} {mw}… 換掉（{0} {1} 是要填的格子，留著給作答那一行用） */
function fmt(s, map) { return s.replace(/\{(\w+)\}/g, function (m0, k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m0; }); }
/* lo～hi 之間 n 個不一樣的數 */
function pickN(lo, hi, n) { var a = [], k; for (k = lo; k <= hi; k++) a.push(k); return shuffle(a).slice(0, n); }

/* 固定的字（都有注音） */
var T = {
  /* 數數 */
  countQ: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}{name}？",
  ring10: "⭕ 把(ㄅㄚˇ) 10 {mw}圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)",
  countA: "答(ㄉㄚˊ)：有(ㄧㄡˇ) {0} {mw}{name}",
  countOk: "有(ㄧㄡˇ) {n} {mw}{name}。",
  countDemo1: "先(ㄒㄧㄢ)把(ㄅㄚˇ) 10 {mw}圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)，再(ㄗㄞˋ)往(ㄨㄤˇ)上(ㄕㄤˋ)數(ㄕㄨˇ)：",
  countDemo2: "10 {mw}、10 {mw}圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)，再(ㄗㄞˋ)數(ㄕㄨˇ)數(ㄕㄨˇ)看(ㄎㄢˋ)：",
  /* 畫○ */
  buildQ: "畫(ㄏㄨㄚˋ)出(ㄔㄨ) {n} 個(˙ㄍㄜ)○。",
  fixQ: "要(ㄧㄠˋ)有(ㄧㄡˇ) {n} 個(˙ㄍㄜ)○。多(ㄉㄨㄛ)的(˙ㄉㄜ)擦(ㄘㄚ)掉(ㄉㄧㄠˋ)，不(ㄅㄨˊ)夠(ㄍㄡˋ)的(˙ㄉㄜ)補(ㄅㄨˇ)上(ㄕㄤˋ)。",
  buildOk: "{n} 個(˙ㄍㄜ)○是(ㄕˋ)這(ㄓㄜˋ)樣(ㄧㄤˋ)：{seq}。",
  add1: "➕ 畫(ㄏㄨㄚˋ) 1 個(˙ㄍㄜ)",
  add10: "➕ 畫(ㄏㄨㄚˋ)一(ㄧˋ)排(ㄆㄞˊ)<small>（10 個(˙ㄍㄜ)）</small>",
  del1: "🧽 擦(ㄘㄚ)掉(ㄉㄧㄠˋ) 1 個(˙ㄍㄜ)",
  /* 多 1、少 1 */
  plusQ: "有(ㄧㄡˇ) {a} {mw}{name}，多(ㄉㄨㄛ) 1 {mw}，共(ㄍㄨㄥˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}{name}？",
  plusA: "答(ㄉㄚˊ)：共(ㄍㄨㄥˋ)有(ㄧㄡˇ) {0} {mw}{name}",
  plusOk: "多(ㄉㄨㄛ) 1 {mw}，共(ㄍㄨㄥˋ)有(ㄧㄡˇ) {n} {mw}{name}。",
  minusQ: "有(ㄧㄡˇ) {a} {mw}{name}，{verb} 1 {mw}，剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ){mw}{name}？",
  minusA: "答(ㄉㄚˊ)：剩(ㄕㄥˋ)下(ㄒㄧㄚˋ) {0} {mw}{name}",
  minusOk: "{verb} 1 {mw}，剩(ㄕㄥˋ)下(ㄒㄧㄚˋ) {n} {mw}{name}。",
  stepPlus: "多(ㄉㄨㄛ) 1 {mw}",
  stepMinus: "少(ㄕㄠˇ) 1 {mw}",
  /* 按照順序 */
  seqF: "順(ㄕㄨㄣˋ)著(˙ㄓㄜ)數(ㄕㄨˇ)，按(ㄢˋ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)填(ㄊㄧㄢˊ)填(ㄊㄧㄢˊ)看(ㄎㄢˋ)。",
  seqB: "倒(ㄉㄠˋ)著(˙ㄓㄜ)數(ㄕㄨˇ)，按(ㄢˋ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)填(ㄊㄧㄢˊ)填(ㄊㄧㄢˊ)看(ㄎㄢˋ)。",
  seqDemoF: "順(ㄕㄨㄣˋ)著(˙ㄓㄜ)數(ㄕㄨˇ)，每(ㄇㄟˇ)次(ㄘˋ)多(ㄉㄨㄛ) 1：",
  seqDemoB: "倒(ㄉㄠˋ)著(˙ㄓㄜ)數(ㄕㄨˇ)，每(ㄇㄟˇ)次(ㄘˋ)少(ㄕㄠˇ) 1：",
  /* 比大小 */
  bigQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)大(ㄉㄚˋ)？",
  smallQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)小(ㄒㄧㄠˇ)？",
  maxQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)最(ㄗㄨㄟˋ)大(ㄉㄚˋ)？",
  minQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)最(ㄗㄨㄟˋ)小(ㄒㄧㄠˇ)？",
  isBig: "{x} 比(ㄅㄧˇ) {y} 大(ㄉㄚˋ)。",
  isSmall: "{x} 比(ㄅㄧˇ) {y} 小(ㄒㄧㄠˇ)。",
  isMax: "{x} 最(ㄗㄨㄟˋ)大(ㄉㄚˋ)。",
  isMin: "{x} 最(ㄗㄨㄟˋ)小(ㄒㄧㄠˇ)。",
  isMore: "{x} 顆(ㄎㄜ)比(ㄅㄧˇ) {y} 顆(ㄎㄜ)多(ㄉㄨㄛ)。",
  isLess: "{x} 顆(ㄎㄜ)比(ㄅㄧˇ) {y} 顆(ㄎㄜ)少(ㄕㄠˇ)。",
  cmpDemo: "從(ㄘㄨㄥˊ) 1 開(ㄎㄞ)始(ㄕˇ)數(ㄕㄨˇ)，{s} 比(ㄅㄧˇ) {b} 先(ㄒㄧㄢ)數(ㄕㄨˇ)到(ㄉㄠˋ)，所(ㄙㄨㄛˇ)以(ㄧˇ) {s} 比(ㄅㄧˇ)較(ㄐㄧㄠˋ)小(ㄒㄧㄠˇ)，{b} 比(ㄅㄧˇ)較(ㄐㄧㄠˋ)大(ㄉㄚˋ)。",
  maxDemo: "從(ㄘㄨㄥˊ) 1 開(ㄎㄞ)始(ㄕˇ)數(ㄕㄨˇ)，最(ㄗㄨㄟˋ)先(ㄒㄧㄢ)數(ㄕㄨˇ)到(ㄉㄠˋ)的(˙ㄉㄜ) {s} 最(ㄗㄨㄟˋ)小(ㄒㄧㄠˇ)，最(ㄗㄨㄟˋ)後(ㄏㄡˋ)數(ㄕㄨˇ)到(ㄉㄠˋ)的(˙ㄉㄜ) {b} 最(ㄗㄨㄟˋ)大(ㄉㄚˋ)。",
  judgeQ: "這(ㄓㄜˋ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)對(ㄉㄨㄟˋ)不(ㄅㄨˊ)對(ㄉㄨㄟˋ)？",
  yes: "⭕ 對(ㄉㄨㄟˋ)",
  no: "❌ 不(ㄅㄨˊ)對(ㄉㄨㄟˋ)",
  judgeYes: "對(ㄉㄨㄟˋ)！",
  judgeNo: "不(ㄅㄨˊ)對(ㄉㄨㄟˋ)。",
  /* 夠不夠 */
  enoughQ: "有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)和(ㄏㄢˋ) {b} {mw}{name}。一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)拿(ㄋㄚˊ) 1 {mw}，{name}夠(ㄍㄡˋ)不(ㄅㄨˊ)夠(ㄍㄡˋ)？",
  enough: "夠(ㄍㄡˋ)",
  notEnough: "不(ㄅㄨˊ)夠(ㄍㄡˋ)",
  enoughYes: "{b} 比(ㄅㄧˇ) {a} 大(ㄉㄚˋ)，{name}夠(ㄍㄡˋ)。",
  enoughNo: "{b} 比(ㄅㄧˇ) {a} 小(ㄒㄧㄠˇ)，{name}不(ㄅㄨˊ)夠(ㄍㄡˋ)。",
  enoughSame: "一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)，{name}剛(ㄍㄤ)好(ㄏㄠˇ)夠(ㄍㄡˋ)。",
  pairDemo: "一(ㄧˊ)個(˙ㄍㄜ)對(ㄉㄨㄟˋ)一(ㄧˊ)個(˙ㄍㄜ)連(ㄌㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)：",
  /* 排在第幾個 */
  front: "前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)",
  back: "後(ㄏㄡˋ)面(ㄇㄧㄢˋ)",
  ordTapQ: "把(ㄅㄚˇ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)的(˙ㄉㄜ){name}點(ㄉㄧㄢˇ)出(ㄔㄨ)來(ㄌㄞˊ)。",
  ordTapOk: "這(ㄓㄜˋ)一(ㄧˋ)隻(ㄓ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。",
  ordPosQ: "{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？",
  ordPosA: "答(ㄉㄚˊ)：排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {0} 個(˙ㄍㄜ)",
  ordPosOk: "{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。",
  ordBeforeQ: "{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。牠(ㄊㄚ)的(˙ㄉㄜ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ){name}？",
  ordBeforeA: "答(ㄉㄚˊ)：前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ) {0} 隻(ㄓ){name}",
  ordBeforeOk: "{name2}的(˙ㄉㄜ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ) {k} 隻(ㄓ){name}。",
  ordSelfTip: "{name2}自(ㄗˋ)己(ㄐㄧˇ)不(ㄅㄨˊ)算(ㄙㄨㄢˋ)。",
  ordAfterQ: "{name2}的(˙ㄉㄜ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ){name}？",
  ordAfterA: "答(ㄉㄚˊ)：後(ㄏㄡˋ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ) {0} 隻(ㄓ){name}",
  ordAfterOk: "{name2}的(˙ㄉㄜ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ) {k} 隻(ㄓ){name}。",
  ordFromQ: "{name2}的(˙ㄉㄜ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)排(ㄆㄞˊ)了(˙ㄌㄜ) {k} 隻(ㄓ){name}，{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？",
  ordFromOk: "前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)排(ㄆㄞˊ)了(˙ㄌㄜ) {k} 隻(ㄓ)，{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。",
  ordNextQ: "{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。排(ㄆㄞˊ)在(ㄗㄞˋ)牠(ㄊㄚ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˋ)隻(ㄓ)，是(ㄕˋ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？",
  ordPrevQ: "{name2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。排(ㄆㄞˊ)在(ㄗㄞˋ)牠(ㄊㄚ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˋ)隻(ㄓ)，是(ㄕˋ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？",
  ordNextOk: "後(ㄏㄡˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˋ)隻(ㄓ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {r} 個(˙ㄍㄜ)。",
  ordPrevOk: "前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˋ)隻(ㄓ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {r} 個(˙ㄍㄜ)。",
  ordFirstQ: "{n1}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {a} 個(˙ㄍㄜ)，{n2}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {b} 個(˙ㄍㄜ)。誰(ㄕㄟˊ)先(ㄒㄧㄢ)上(ㄕㄤˋ)車(ㄔㄜ)？",
  ordFirstOk: "{s} 比(ㄅㄧˇ) {b} 先(ㄒㄧㄢ)數(ㄕㄨˇ)到(ㄉㄠˋ)，{who}先(ㄒㄧㄢ)上(ㄕㄤˋ)車(ㄔㄜ)。",
  ordFirstDemo: "從(ㄘㄨㄥˊ) 1 開(ㄎㄞ)始(ㄕˇ)數(ㄕㄨˇ)，{s} 比(ㄅㄧˇ) {b} 先(ㄒㄧㄢ)數(ㄕㄨˇ)到(ㄉㄠˋ)：",
  /* 從左邊數、從右邊數 */
  left: "左(ㄗㄨㄛˇ)",
  right: "右(ㄧㄡˋ)",
  fromL: "從(ㄘㄨㄥˊ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)數(ㄕㄨˇ)起(ㄑㄧˇ)，",
  fromR: "從(ㄘㄨㄥˊ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)數(ㄕㄨˇ)起(ㄑㄧˇ)，",
  lrWhoQ: "{from}第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)是(ㄕˋ)誰(ㄕㄟˊ)？點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)。",
  lrWhoOk: "{from}第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)是(ㄕˋ){name}。",
  lrPosQ: "{from}{name}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？",
  lrPosOk: "{from}{name}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。"
};

/* 數數用的東西（圖、名稱、量詞都從 G1M.THINGS 拿，量詞才會配對） */
var COUNT_THINGS = ["candy", "cookie", "cake", "balloon", "berry", "sticker", "egg", "apple", "orange", "flower", "book", "ball"];
var EAT = "吃(ㄔ)掉(ㄉㄧㄠˋ)", TAKE = "拿(ㄋㄚˊ)走(ㄗㄡˇ)";
var LESS_THINGS = [
  { id: "cookie", verb: EAT }, { id: "cake", verb: EAT }, { id: "berry", verb: EAT }, { id: "candy", verb: EAT },
  { id: "sticker", verb: TAKE }, { id: "egg", verb: TAKE }, { id: "book", verb: TAKE }, { id: "ball", verb: TAKE }
];
var ENOUGH_THINGS = ["candy", "cookie", "balloon", "apple", "sticker", "book"];
/* 排隊的動物：e／name 是大家，e2／name2 是要找的那一隻 */
var QUEUES = [
  { e: "🐥", name: "小(ㄒㄧㄠˇ)雞(ㄐㄧ)", e2: "🐰", name2: "小(ㄒㄧㄠˇ)兔(ㄊㄨˋ)子(˙ㄗ)" },
  { e: "🐧", name: "企(ㄑㄧˋ)鵝(ㄜˊ)", e2: "🐻", name2: "小(ㄒㄧㄠˇ)熊(ㄒㄩㄥˊ)" }
];
/* 排一排（從左邊數、從右邊數）的動物 */
var ANIMALS = [
  { e: "🐶", name: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)" }, { e: "🐱", name: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)" }, { e: "🐰", name: "兔(ㄊㄨˋ)子(˙ㄗ)" },
  { e: "🐸", name: "青(ㄑㄧㄥ)蛙(ㄨㄚ)" }, { e: "🐷", name: "小(ㄒㄧㄠˇ)豬(ㄓㄨ)" }, { e: "🐵", name: "猴(ㄏㄡˊ)子(˙ㄗ)" },
  { e: "🐼", name: "貓(ㄇㄠ)熊(ㄒㄩㄥˊ)" }, { e: "🐯", name: "老(ㄌㄠˇ)虎(ㄏㄨˇ)" }
];

/* ---------- 畫圖（都回傳 HTML；圖裡的國字有注音，顯示以前會經過 G1.zy） ---------- */

/* 一堆東西，10 個一盤（兩排、一排 5 個）。設定：ring 把滿 10 個的那一盤圈起來、nums 下面寫 1、2、3…、anim 一個一個跳出來 */
function tens(e, n, o) {
  o = o || {};
  var h = '<span class="g1m-things u6-tens' + (o.ring ? " u6-ring" : "") + (o.anim ? " g1m-anim" : "") + '" aria-hidden="true">', g, k, cnt, idx = 0;
  for (g = 0; g * 10 < n; g++) {
    cnt = Math.min(10, n - g * 10);
    h += '<span class="g1m-grp u6-tray' + (cnt === 10 ? " u6-full" : "") + '" style="--row:5">';
    for (k = 0; k < cnt; k++, idx++) h += '<span class="g1m-th" style="--i:' + idx + '"><span>' + e + "</span>" + (o.nums ? "<small>" + (idx + 1) + "</small>" : "") + "</span>";
    h += "</span>";
  }
  return h + "</span>";
}
/* 先十個十個數，再一個一個接下去：23 → 「10、20、21、22、23」（課本的數法） */
function countOn(n) {
  var a = [], t = Math.floor(n / 10), k;
  if (n < 10) { for (k = 1; k <= n; k++) a.push(k); return a; }
  for (k = 1; k <= t; k++) a.push(k * 10);
  for (k = t * 10 + 1; k <= n; k++) a.push(k);
  return a;
}
/* 1～30 的數字表（一排 10 個）。hi：{ 13: "a", 18: "b" } 這幾個數塗顏色（a 黃色、b 藍色）；有 0 的時候最前面多一格 0 */
function strip30(hi) {
  var h = '<span class="u6-strip" aria-hidden="true">', k;
  if (hi[0]) h += '<i class="' + hi[0] + ' u6-zero">0</i>';
  for (k = 1; k <= MAX; k++) h += '<i class="' + (hi[k] || "") + '">' + k + "</i>";
  return h + "</span>";
}
/* 兩排圈圈一個對一個（每 5 個留一個空隙），多出來的有黃色的底。lines: false 先不畫連線 */
function pairs(a, b, o) {
  o = o || {};
  var n = Math.max(a, b), lo = Math.min(a, b), k, s;
  function x(k) { return 12 + k * 10 + Math.floor(k / 5) * 5; }
  s = '<svg class="u6-pairs" viewBox="0 0 ' + (x(MAX - 1) + 12) + ' 48" role="img" aria-label="一個對一個">';
  for (k = lo; k < n; k++) s += '<rect x="' + (x(k) - 5) + '" y="' + (a > b ? 5 : 29) + '" width="10" height="14" rx="3" fill="#ffe08a"/>';
  if (o.lines !== false) for (k = 0; k < lo; k++) s += '<line x1="' + x(k) + '" y1="17" x2="' + x(k) + '" y2="31" stroke="#2b2d42" stroke-width="1.2"/>';
  for (k = 0; k < a; k++) s += '<circle cx="' + x(k) + '" cy="12" r="4" fill="#ff6b6b" stroke="#2b2d42" stroke-width=".8"/>';
  for (k = 0; k < b; k++) s += '<circle cx="' + x(k) + '" cy="36" r="4" fill="#4d96ff" stroke="#2b2d42" stroke-width=".8"/>';
  return s + "</svg>";
}
/* 排隊（最前面是公車）。設定：e 大家的圖、e2＋special 第幾個（從 0 算）換成另一隻、tap 每一隻都可以點、
   nums 每一隻下面都寫第幾個（不寫就只標第 1 個和 5、10、15…）、hi 第幾個（從 0 算）亮起來 */
function queue(L, o) {
  var tag = o.tap ? "button" : "span", k;
  var h = '<span class="u6-queue"><span class="u6-front">🚌<small>⬅ ' + T.front + '</small></span><span class="u6-qgrid">';
  for (k = 0; k < L; k++) {
    h += "<" + tag + (o.tap ? ' type="button" data-tap="' + k + '"' : "") + ' class="u6-q' + (k === o.hi ? " u6-hi" : "") + (k === o.special ? " u6-sp" : "") + '"><span>' +
      (k === o.special ? o.e2 : o.e) + "</span><small>" + (o.nums || k === 0 || (k + 1) % 5 === 0 ? k + 1 : "") + "</small></" + tag + ">";
  }
  return h + "</span></span>";
}
/* 排一排，兩頭標「左」「右」。設定：tap 可以點、nums "L"／"R" 從哪一邊開始寫 1、2、3…、hi 第幾個（從 0 算）亮起來 */
function row(list, o) {
  o = o || {};
  var tag = o.tap ? "button" : "span", L = list.length, k;
  var h = '<span class="u6-rowwrap"><span class="u6-sides"><b>' + T.left + "</b><b>" + T.right + '</b></span><span class="u6-rowgrid" style="--n:' + L + '">';
  for (k = 0; k < L; k++) {
    h += "<" + tag + (o.tap ? ' type="button" data-tap="' + k + '"' : "") + ' class="u6-q' + (k === o.hi ? " u6-hi" : "") + '"><span>' + list[k].e + "</span><small>" +
      (o.nums === "L" ? k + 1 : o.nums === "R" ? L - k : "") + "</small></" + tag + ">";
  }
  return h + "</span></span>";
}
/* 「17 ➜ 18」中間寫「多 1 顆」 */
function stepPic(a, n, label) { return '<span class="u6-step"><b>' + a + "</b><i>" + label + " ➜</i><b>" + n + "</b></span>"; }

/* ---------- 出題 ----------
   每一題都帶一個 fact（這一題原始的數），測試腳本會用它自己再算一次答案，和題目裡的答案比對。
   題目的寫法（給下半的 round() 用）：
     type  "num" 用鍵盤填數／"choice" 選一個／"tap" 點圖裡的一個／"build" 畫○
     q 題目、say 🔊 念的字（不寫就念 q）、pic 圖、okH 正確答案的一句話、okSay 念出來的字、demo 答錯時演給他看的圖、tip 小提醒
     num：tpl 作答那一行（{0} {1} 是格子）、ans 每一格的答案、max 鍵盤最大的數
     choice：opts 選項、a 正確的是第幾個（從 0 算）
     tap：a 正確的是圖裡第幾個（從 0 算） */

/* 數一數：11～30 */
function genCount(n) {
  if (n == null) n = rand(11, MAX);
  var t = G1M.thing(pickOne(COUNT_THINGS)), m = { n: n, mw: t.mw, name: t.name };
  return { type: "num", max: MAX, fact: { k: "count", n: n },
    q: fmt(T.countQ, m), pic: tens(t.e, n), help: { label: fmt(T.ring10, m), cls: "u6-ring" },
    tpl: fmt(T.countA, m), ans: [n], okH: fmt(T.countOk, m),
    demo: fmt(n < 20 ? T.countDemo1 : T.countDemo2, m) + "<br>" + tens(t.e, n, { ring: true, nums: true, anim: true }) + '<div class="u6-seq">' + countOn(n).join("、") + "</div>" };
}
/* 一輪數一數：十幾 2 題、二十幾 3 題、剛好 20 或 30 一題 */
function countItems() {
  return shuffle(pickN(11, 19, 2).concat(pickN(21, 29, 3), [pickOne([20, 30])])).map(genCount);
}
/* 畫○：畫出 n 個（11～30）。adjust=true：已經畫了幾個，多的擦掉、不夠的補上 */
function genBuild(adjust, n) {
  if (n == null) n = rand(11, MAX);
  var start = 0;
  if (adjust) { do { start = n + pickOne([-3, -2, -1, 1, 2, 3]); } while (start < 1 || start > MAX); }
  var seq = countOn(n).join("、");
  return { type: "build", fact: { k: "build", n: n, start: start }, target: n, start: start,
    q: fmt(adjust ? T.fixQ : T.buildQ, { n: n }), say: adjust ? "要有" + n + "個圈圈。多的擦掉，不夠的補上。" : "畫出" + n + "個圈圈。",
    okH: fmt(T.buildOk, { n: n, seq: seq }), okSay: n + "個圈圈，" + seq + "。" };
}
function buildItems() { var ns = pickN(11, MAX, 5); return shuffle([genBuild(false, ns[0]), genBuild(false, ns[1]), genBuild(false, ns[2]), genBuild(true, ns[3]), genBuild(true, ns[4])]); }

/* 多 1（dir=1）、少 1（dir=-1）。結果都在 0～30。 */
function genMore(dir, a) {
  var t, verb = "", m;
  if (dir > 0) { if (a == null) a = pickOne([rand(9, 29), rand(11, 29), 19, 29]); t = G1M.thing(pickOne(COUNT_THINGS)); }
  else { if (a == null) a = pickOne([rand(11, MAX), rand(11, MAX), 20, 30, 21]); var lt = pickOne(LESS_THINGS); t = G1M.thing(lt.id); verb = lt.verb; }
  m = { a: a, n: a + dir, mw: t.mw, name: t.name, verb: verb };
  return { type: "num", max: MAX, fact: { k: "more", a: a, dir: dir },
    q: fmt(dir > 0 ? T.plusQ : T.minusQ, m), pic: tens(t.e, a), tpl: fmt(dir > 0 ? T.plusA : T.minusA, m), ans: [a + dir],
    okH: fmt(dir > 0 ? T.plusOk : T.minusOk, m),
    demo: stepPic(a, a + dir, fmt(dir > 0 ? T.stepPlus : T.stepMinus, m)) + "<br>" + tens(t.e, a + dir, { nums: true }) };
}
function moreItems() {
  var p = shuffle(pickN(10, 28, 2).concat([pickOne([19, 29])])), q = shuffle(pickN(12, 29, 2).concat([pickOne([20, 30])]));
  return shuffle(p.map(function (a) { return genMore(1, a); }).concat(q.map(function (a) { return genMore(-1, a); })));
}
/* 按照順序填填看：連續 5 個數，順著數（dir=1）或倒著數（dir=-1），挖掉 2 格。s 是第一個數。 */
function genSeq(dir, s) {
  if (s == null) s = dir > 0 ? (Math.random() < 0.15 ? rand(0, 6) : rand(7, MAX - 4)) : (Math.random() < 0.15 ? rand(4, 10) : rand(11, MAX));
  s = dir > 0 ? Math.max(0, Math.min(MAX - 4, s)) : Math.max(4, Math.min(MAX, s));      /* 5 個數都要在 0～30 裡面 */
  var seq = [0, 1, 2, 3, 4].map(function (k) { return s + dir * k; });
  var bl = shuffle([1, 2, 3, 4]).slice(0, 2).sort(function (x, y) { return x - y; }), hi = {}, j = 0;
  var tpl = '<span class="u6-loco">🚂</span>' + seq.map(function (v, k) { return bl.indexOf(k) >= 0 ? "{" + (j++) + "}" : '<span class="u6-car">' + v + "</span>"; }).join("");
  seq.forEach(function (v) { hi[v] = "a"; });
  return { type: "num", max: MAX, fact: { k: "seq", seq: seq, blanks: bl, dir: dir },
    q: dir > 0 ? T.seqF : T.seqB, tpl: tpl, lineCls: "u6-train", ans: bl.map(function (k) { return seq[k]; }),
    okH: seq.join("、") + "。", okSay: seq.join("，") + "。",
    demo: (dir > 0 ? T.seqDemoF : T.seqDemoB) + "<br>" + strip30(hi) };
}
function seqItems() {
  var f = pickN(7, MAX - 4, 2).concat([pickOne([17, 18, 26])]), b = pickN(11, MAX, 2).concat([pickOne([21, 22, 30])]);
  return shuffle(f.map(function (s) { return genSeq(1, s); }).concat(b.map(function (s) { return genSeq(-1, s); })));
}

/* 兩個不一樣的數（1～30）；一半的機會兩個數很接近 */
function twoNums() {
  var a = rand(1, MAX), b;
  do { b = Math.random() < 0.5 ? a + rand(-5, 5) : rand(1, MAX); } while (b === a || b < 1 || b > MAX);
  return [a, b];
}
/* 比大小：ask "big"／"small"（兩個數），"max"／"min"（三個數） */
function genCmp(ask) {
  var three = ask === "max" || ask === "min", nums = three ? pickN(1, MAX, 3) : twoNums();
  var big = Math.max.apply(null, nums), small = Math.min.apply(null, nums), ans = ask === "big" || ask === "max" ? big : small, hi = {};
  nums.forEach(function (v) { hi[v] = v === ans ? "a" : "b"; });
  return { type: "choice", fact: { k: "cmp", nums: nums, ask: ask },
    q: T[ask + "Q"], opts: nums.map(String), a: nums.indexOf(ans), optCls: "u6-numopts",
    okH: fmt(ask === "big" ? T.isBig : ask === "small" ? T.isSmall : ask === "max" ? T.isMax : T.isMin, { x: ans, y: ask === "big" ? small : big }),
    demo: fmt(three ? T.maxDemo : T.cmpDemo, { s: small, b: big }) + "<br>" + strip30(hi) };
}
/* 這句話對不對：「19 比 23 大。」「19 顆比 23 顆多。」 */
function genJudge() {
  var ab = twoNums(), a = ab[0], b = ab[1], word = pickOne(["big", "small", "more", "less"]);
  var up = word === "big" || word === "more", qty = word === "more" || word === "less", truth = up ? a > b : a < b;
  var stmt = fmt(T[{ big: "isBig", small: "isSmall", more: "isMore", less: "isLess" }[word]], { x: a, y: b });
  var fix = fmt(T[qty ? (a > b ? "isMore" : "isLess") : (a > b ? "isBig" : "isSmall")], { x: a, y: b }), hi = {};
  hi[a] = "a"; hi[b] = "b";
  return { type: "choice", fact: { k: "judge", a: a, b: b, word: word },
    q: T.judgeQ, sayExtra: stmt, pic: '<span class="u6-stmt">' + stmt + "</span>", opts: [T.yes, T.no], a: truth ? 0 : 1,
    okH: truth ? T.judgeYes + stmt : T.judgeNo + fix,
    demo: fmt(T.cmpDemo, { s: Math.min(a, b), b: Math.max(a, b) }) + "<br>" + strip30(hi) };
}
function cmpItems() { return shuffle([genCmp("big"), genCmp("big"), genCmp("small"), genCmp("small"), genCmp(pickOne(["max", "min"])), genJudge(), genJudge()]); }
/* 夠不夠：a 個小朋友、b 個東西，一個人拿 1 個 */
function genEnough(same) {
  var a = rand(11, MAX), b, t = G1M.thing(pickOne(ENOUGH_THINGS)), m;
  if (same) b = a; else do { b = a + rand(-4, 4); } while (b === a || b < 1 || b > MAX);
  m = { a: a, b: b, mw: t.mw, name: t.name };
  return { type: "choice", fact: { k: "enough", kids: a, items: b },
    q: fmt(T.enoughQ, m), pic: '<span class="u6-two"><span>🧒 ' + a + "</span><span>" + t.e + " " + b + "</span></span>",
    opts: [T.enough, T.notEnough], a: b >= a ? 0 : 1,
    okH: fmt(b === a ? T.enoughSame : b > a ? T.enoughYes : T.enoughNo, m),
    demo: T.pairDemo + '<span class="u6-two"><span>🧒 ' + a + "</span><span>" + t.e + " " + b + "</span></span>" + pairs(a, b) };
}
function enoughItems() { return shuffle([genEnough(), genEnough(), genEnough(), genEnough(), genEnough(Math.random() < 0.5)]); }

/* 排在第幾個。kind：
     "tap" 把排在第 p 個的點出來、"pos" 牠排在第幾個、"before" 前面有幾隻、"after" 後面有幾隻、
     "from" 前面排了 k 隻，排在第幾個、"next"／"prev" 後面／前面的那一隻排在第幾個、"first" 誰先上車 */
function genOrd(kind) {
  var th = pickOne(QUEUES), L = rand(18, MAX), p, k, m, o;
  if (kind === "first") {
    var two = shuffle(ANIMALS).slice(0, 2), ab = twoNums(), s = Math.min(ab[0], ab[1]), bg = Math.max(ab[0], ab[1]), w = ab[0] < ab[1] ? 0 : 1, fh = {};
    fh[s] = "a"; fh[bg] = "b";
    return { type: "choice", fact: { k: "ordFirst", a: ab[0], b: ab[1] },
      q: fmt(T.ordFirstQ, { n1: two[0].name, n2: two[1].name, a: ab[0], b: ab[1] }),
      opts: [two[0].e + " " + two[0].name, two[1].e + " " + two[1].name], a: w,
      okH: fmt(T.ordFirstOk, { s: s, b: bg, who: two[w].name }), demo: fmt(T.ordFirstDemo, { s: s, b: bg }) + "<br>" + strip30(fh) };
  }
  m = { name: th.name, name2: th.name2 };
  if (kind === "tap") {
    p = rand(6, L); m.p = p;
    return { type: "tap", fact: { k: "ordTap", L: L, p: p }, q: fmt(T.ordTapQ, m), pic: queue(L, { e: th.e, tap: true }), a: p - 1,
      okH: fmt(T.ordTapOk, m), demo: queue(L, { e: th.e, nums: true, hi: p - 1 }) };
  }
  if (kind === "from") {
    k = rand(5, MAX - 1); p = k + 1; L = Math.min(MAX, p + rand(0, 3)); m.k = k; m.p = p;
    return { type: "num", max: MAX, fact: { k: "ordFrom", L: L, before: k }, q: fmt(T.ordFromQ, m), pic: queue(L, { e: th.e, e2: th.e2, special: p - 1 }),
      tpl: T.ordPosA, ans: [p], okH: fmt(T.ordFromOk, m), demo: queue(L, { e: th.e, e2: th.e2, special: p - 1, nums: true, hi: p - 1 }) };
  }
  p = kind === "next" || kind === "after" ? rand(6, L - 1) : rand(6, L);
  m.p = p;
  o = { type: "num", max: MAX, pic: queue(L, { e: th.e, e2: th.e2, special: p - 1 }) };
  if (kind === "pos") { o.fact = { k: "ordPos", L: L, p: p }; o.q = fmt(T.ordPosQ, m); o.tpl = T.ordPosA; o.ans = [p]; o.okH = fmt(T.ordPosOk, m); o.hi = p - 1; }
  if (kind === "before") { m.k = p - 1; o.fact = { k: "ordBefore", L: L, p: p }; o.q = fmt(T.ordBeforeQ, m); o.tpl = fmt(T.ordBeforeA, m); o.ans = [p - 1]; o.okH = fmt(T.ordBeforeOk, m); o.tip = fmt(T.ordSelfTip, m); o.hi = p - 1; }
  if (kind === "after") { m.k = L - p; o.fact = { k: "ordAfter", L: L, p: p }; o.q = fmt(T.ordAfterQ, m); o.tpl = fmt(T.ordAfterA, m); o.ans = [L - p]; o.okH = fmt(T.ordAfterOk, m); o.tip = fmt(T.ordSelfTip, m); o.hi = p - 1; }
  if (kind === "next") { m.r = p + 1; o.fact = { k: "ordNext", L: L, p: p, d: 1 }; o.q = fmt(T.ordNextQ, m); o.tpl = T.ordPosA; o.ans = [p + 1]; o.okH = fmt(T.ordNextOk, m); o.hi = p; }
  if (kind === "prev") { m.r = p - 1; o.fact = { k: "ordNext", L: L, p: p, d: -1 }; o.q = fmt(T.ordPrevQ, m); o.tpl = T.ordPosA; o.ans = [p - 1]; o.okH = fmt(T.ordPrevOk, m); o.hi = p - 2; }
  o.demo = queue(L, { e: th.e, e2: th.e2, special: p - 1, nums: true, hi: o.hi });
  delete o.hi;
  return o;
}
function ordItems() { return shuffle(["tap", "pos", "before", pickOne(["after", "from"]), pickOne(["next", "prev"]), "first"]).map(genOrd); }

/* 從左邊數、從右邊數（一排 5～7 隻，都不一樣）。kind："who" 第 p 個是誰（用點的）、"pos" 牠排在第幾個 */
function genLR(kind, side) {
  var L = rand(5, 7), list = shuffle(ANIMALS).slice(0, L), p, idx, m;
  if (!side) side = pickOne(["L", "R"]);
  do { p = rand(1, L); } while (p === L + 1 - p);            /* 正中間那一隻從兩邊數都一樣，不出 */
  idx = side === "L" ? p - 1 : L - p;
  m = { from: side === "L" ? T.fromL : T.fromR, p: p, name: list[idx].name };
  if (kind === "who") {
    return { type: "tap", fact: { k: "lrWho", L: L, p: p, side: side }, q: fmt(T.lrWhoQ, m), pic: row(list, { tap: true }), a: idx,
      okH: fmt(T.lrWhoOk, m), demo: row(list, { nums: side, hi: idx }) };
  }
  return { type: "num", max: 10, fact: { k: "lrPos", L: L, idx: idx, side: side }, q: fmt(T.lrPosQ, m), pic: row(list, { hi: idx }),
    tpl: T.ordPosA, ans: [p], okH: fmt(T.lrPosOk, m), demo: row(list, { nums: side, hi: idx }) };
}
function lrItems() { return shuffle([genLR("who", "L"), genLR("who", "R"), genLR("who"), genLR("pos", "L"), genLR("pos", "R")]); }

/* 小測驗 10 題：數一數 2、多 1 少 1 各 1、按照順序 2、比大小 2、排在第幾個 1、夠不夠或對不對 1 */
function quizItems() {
  return [genCount(rand(11, 19)), genCount(rand(21, MAX)), genMore(1), genMore(-1), genSeq(1), genSeq(-1), genCmp("big"), genCmp("small"),
    genOrd(pickOne(["pos", "before", "tap"])), Math.random() < 0.5 ? genEnough() : genJudge()];
}

/* ---------- 連連看的圖（30 個點，照 1～30 的順序連起來） ----------
   畫布是 300 × 380。相鄰兩個點至少隔 29，手指才點得到。 */
function polyPts(verts, segs) {          /* 多邊形：每一邊分成 segs[k] 段，一共 30 個點 */
  var out = [], k, j, a, b;
  for (k = 0; k < verts.length; k++) {
    a = verts[k]; b = verts[(k + 1) % verts.length];
    for (j = 0; j < segs[k]; j++) out.push([a[0] + (b[0] - a[0]) * j / segs[k], a[1] + (b[1] - a[1]) * j / segs[k]]);
  }
  return out;
}
function sunPts() {                      /* 太陽：一長一短、一圈 30 個點 */
  var out = [], k, r, ang;
  for (k = 0; k < 30; k++) { r = k % 2 ? 88 : 128; ang = k * 12 * Math.PI / 180; out.push([150 + r * Math.sin(ang), 190 - r * Math.cos(ang)]); }
  return out;
}
var SHAPES = [
  { name: "太(ㄊㄞˋ)陽(ㄧㄤˊ)", e: "☀️", fill: "#ffe066", pts: sunPts() },
  { name: "房(ㄈㄤˊ)子(˙ㄗ)", e: "🏠", fill: "#ffd6a5", pts: polyPts([[30, 360], [30, 170], [150, 28], [270, 170], [270, 360]], [6, 6, 6, 6, 6]) },
  { name: "火(ㄏㄨㄛˇ)箭(ㄐㄧㄢˋ)", e: "🚀", fill: "#cfe8ff", pts: polyPts([[150, 20], [215, 120], [215, 255], [265, 360], [35, 360], [85, 255], [85, 120]], [4, 4, 4, 6, 4, 4, 4]) }
];

var API = {
  MAX: MAX, T: T, SHAPES: SHAPES, countOn: countOn,
  genCount: genCount, genBuild: genBuild, genMore: genMore, genSeq: genSeq, genCmp: genCmp, genJudge: genJudge, genEnough: genEnough, genOrd: genOrd, genLR: genLR,
  countItems: countItems, buildItems: buildItems, moreItems: moreItems, seqItems: seqItems, cmpItems: cmpItems, enoughItems: enoughItems, ordItems: ordItems, lrItems: lrItems, quizItems: quizItems
};
if (typeof module !== "undefined" && module.exports) module.exports = API;      /* 給 node 的測試腳本用 */
if (!root.document || !G1) return;

/* ======================== 下半：畫面 ======================== */
var $ = G1.$, zy = G1.zy;
var page = G1.page(PAGE_ID);

/* 介面上的字 */
var UI = {
  readAs: G1M.T.readAs,
  tenQ: "有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)飯(ㄈㄢˋ)糰(ㄊㄨㄢˊ)？10 個(˙ㄍㄜ)裝(ㄓㄨㄤ)一(ㄧˋ)盤(ㄆㄢˊ)。",
  tenGo: "▶ 把(ㄅㄚˇ) 10 個(˙ㄍㄜ)圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)",
  tenAfter: "把(ㄅㄚˇ) 10 個(˙ㄍㄜ)圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)，表(ㄅㄧㄠˇ)示(ㄕˋ)一(ㄧˋ)盤(ㄆㄢˊ)。先(ㄒㄧㄢ)數(ㄕㄨˇ) 10，再(ㄗㄞˋ)往(ㄨㄤˇ)上(ㄕㄤˋ)數(ㄕㄨˇ) {r} 個(˙ㄍㄜ)：{seq}，有(ㄧㄡˇ) {n} 個(˙ㄍㄜ)飯(ㄈㄢˋ)糰(ㄊㄨㄢˊ)。",
  twoQ: "有(ㄧㄡˇ)幾(ㄐㄧˇ)枝(ㄓ)蠟(ㄌㄚˋ)筆(ㄅㄧˇ)？10 枝(ㄓ)、10 枝(ㄓ)綑(ㄎㄨㄣˇ)成(ㄔㄥˊ)一(ㄧˊ)束(ㄕㄨˋ)，再(ㄗㄞˋ)數(ㄕㄨˇ)數(ㄕㄨˇ)看(ㄎㄢˋ)。",
  twoGo: "▶ 10 枝(ㄓ)、10 枝(ㄓ)圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)",
  twoAfter: "10 枝(ㄓ)、10 枝(ㄓ)綑(ㄎㄨㄣˇ)成(ㄔㄥˊ)一(ㄧˊ)束(ㄕㄨˋ)，再(ㄗㄞˋ)數(ㄕㄨˇ)數(ㄕㄨˇ)看(ㄎㄢˋ)：{seq}，有(ㄧㄡˇ) {n} 枝(ㄓ)蠟(ㄌㄚˋ)筆(ㄅㄧˇ)。",
  chartQ: "點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)，聽(ㄊㄧㄥ)聽(ㄊㄧㄥ)看(ㄎㄢˋ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)讀(ㄉㄨˊ)。",
  moreStart: "有(ㄧㄡˇ) {n} 顆(ㄎㄜ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)。",
  morePlus: "有(ㄧㄡˇ) {a} 顆(ㄎㄜ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)，多(ㄉㄨㄛ) 1 顆(ㄎㄜ)，共(ㄍㄨㄥˋ)有(ㄧㄡˇ) {n} 顆(ㄎㄜ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)。",
  moreMinus: "有(ㄧㄡˇ) {a} 顆(ㄎㄜ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)，拿(ㄋㄚˊ)走(ㄗㄡˇ) 1 顆(ㄎㄜ)，剩(ㄕㄥˋ)下(ㄒㄧㄚˋ) {n} 顆(ㄎㄜ)糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)。",
  btnPlus: "➕ 多(ㄉㄨㄛ) 1 顆(ㄎㄜ)",
  btnMinus: "➖ 少(ㄕㄠˇ) 1 顆(ㄎㄜ)",
  cmpQ: "紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)，藍(ㄌㄢˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)有(ㄧㄡˇ) {b} 個(˙ㄍㄜ)。哪(ㄋㄚˇ)一(ㄧˋ)種(ㄓㄨㄥˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)？",
  cmpGo: "▶ 一(ㄧˊ)個(˙ㄍㄜ)對(ㄉㄨㄟˋ)一(ㄧˊ)個(˙ㄍㄜ)連(ㄌㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)",
  cmp1: "{b} 個(˙ㄍㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)，{s} 個(˙ㄍㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)少(ㄕㄠˇ)。",
  cmp2: "{b} 個(˙ㄍㄜ)比(ㄅㄧˇ) {s} 個(˙ㄍㄜ)多(ㄉㄨㄛ)，{s} 個(˙ㄍㄜ)比(ㄅㄧˇ) {b} 個(˙ㄍㄜ)少(ㄕㄠˇ)。",
  cmp3: "我(ㄨㄛˇ)們(˙ㄇㄣ)說(ㄕㄨㄛ)：{b} 比(ㄅㄧˇ) {s} 大(ㄉㄚˋ)，{s} 比(ㄅㄧˇ) {b} 小(ㄒㄧㄠˇ)。",
  ordQ: "小(ㄒㄧㄠˇ)雞(ㄐㄧ)排(ㄆㄞˊ)隊(ㄉㄨㄟˋ)上(ㄕㄤˋ)車(ㄔㄜ)。點(ㄉㄧㄢˇ)一(ㄧˋ)隻(ㄓ)小(ㄒㄧㄠˇ)雞(ㄐㄧ)，看(ㄎㄢˋ)看(ㄎㄢˋ)牠(ㄊㄚ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)。",
  ordOut: "這(ㄓㄜˋ)隻(ㄓ)小(ㄒㄧㄠˇ)雞(ㄐㄧ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。牠(ㄊㄚ)的(˙ㄉㄜ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ) {k} 隻(ㄓ)小(ㄒㄧㄠˇ)雞(ㄐㄧ)。",
  ordOut1: "這(ㄓㄜˋ)隻(ㄓ)小(ㄒㄧㄠˇ)雞(ㄐㄧ)排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) 1 個(˙ㄍㄜ)。牠(ㄊㄚ)的(˙ㄉㄜ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)沒(ㄇㄟˊ)有(ㄧㄡˇ)小(ㄒㄧㄠˇ)雞(ㄐㄧ)。",
  gameF: "從(ㄘㄨㄥˊ) 1 開(ㄎㄞ)始(ㄕˇ)，按(ㄢˋ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)，會(ㄏㄨㄟˋ)連(ㄌㄧㄢˊ)出(ㄔㄨ)什(ㄕㄣˊ)麼(˙ㄇㄜ)呢(˙ㄋㄜ)？",
  gameB: "從(ㄘㄨㄥˊ) 30 開(ㄎㄞ)始(ㄕˇ)，倒(ㄉㄠˋ)著(˙ㄓㄜ)數(ㄕㄨˇ)，按(ㄢˋ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)！",
  gameNow: "數(ㄕㄨˇ)到(ㄉㄠˋ)：",
  gameHintF: "{a} 的(˙ㄉㄜ)下(ㄒㄧㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ) {b}。",
  gameHintB: "倒(ㄉㄠˋ)著(˙ㄓㄜ)數(ㄕㄨˇ)，{a} 的(˙ㄉㄜ)下(ㄒㄧㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ) {b}。",
  gameFirstF: "從(ㄘㄨㄥˊ) 1 開(ㄎㄞ)始(ㄕˇ)。",
  gameFirstB: "從(ㄘㄨㄥˊ) 30 開(ㄎㄞ)始(ㄕˇ)。",
  gameDone: "🎉 連(ㄌㄧㄢˊ)好(ㄏㄠˇ)了(˙ㄌㄜ)！連(ㄌㄧㄢˊ)出(ㄔㄨ)來(ㄌㄞˊ)的(˙ㄉㄜ)是(ㄕˋ)「{name}」{e}",
  sortIntro: "看(ㄎㄢˋ)題(ㄊㄧˊ)目(ㄇㄨˋ)，把(ㄅㄚˇ)數(ㄕㄨˋ)字(ㄗˋ)卡(ㄎㄚˇ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)一(ㄧˊ)張(ㄓㄤ)一(ㄧˊ)張(ㄓㄤ)點(ㄉㄧㄢˇ)上(ㄕㄤˋ)去(ㄑㄩˋ)！",
  sortDesc: "由(ㄧㄡˊ)大(ㄉㄚˋ)到(ㄉㄠˋ)小(ㄒㄧㄠˇ)排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)。",
  sortAsc: "由(ㄧㄡˊ)小(ㄒㄧㄠˇ)到(ㄉㄠˋ)大(ㄉㄚˋ)排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)。",
  sortHint: "這(ㄓㄜˋ)一(ㄧˊ)格(ㄍㄜ)要(ㄧㄠˋ)放(ㄈㄤˋ) {n}。",
  sortOk: "排(ㄆㄞˊ)好(ㄏㄠˇ)了(˙ㄌㄜ)！"
};
var SORT_ROUNDS = 6;

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 6 }],
  acts: [
    { id: "count", name: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)" },
    { id: "build", name: "畫(ㄏㄨㄚˋ)○表(ㄅㄧㄠˇ)示(ㄕˋ)" },
    { id: "more", name: "多(ㄉㄨㄛ) 1、少(ㄕㄠˇ) 1" },
    { id: "seq", name: "按(ㄢˋ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)填(ㄊㄧㄢˊ)填(ㄊㄧㄢˊ)看(ㄎㄢˋ)" },
    { id: "cmp", name: "比(ㄅㄧˇ)大(ㄉㄚˋ)小(ㄒㄧㄠˇ)" },
    { id: "enough", name: "夠(ㄍㄡˋ)不(ㄅㄨˊ)夠(ㄍㄡˋ)" },
    { id: "ord", name: "排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)" },
    { id: "lr", name: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)、右(ㄧㄡˋ)邊(ㄅㄧㄢ)" },
    { id: "game", name: "連(ㄌㄧㄢˊ)連(ㄌㄧㄢˊ)看(ㄎㄢˋ)" },
    { id: "sort", name: "排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-quiz" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-learn", page.has("seen", "ten") && page.has("seen", "two"));
  tabs.setDone("p-count", page.isDone("count") && page.isDone("build"));
  tabs.setDone("p-more", page.isDone("more") && page.isDone("seq"));
  tabs.setDone("p-cmp", page.isDone("cmp") && page.isDone("enough"));
  tabs.setDone("p-ord", page.isDone("ord") && page.isDone("lr"));
  tabs.setDone("p-game", page.isDone("game") && page.isDone("sort"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 學一學看完一個：第一次得 1 顆星 */
function seen(key, el) { if (page.mark("seen", key)) { page.addStars(1, el); marks(); } }
/* 一句話＋🔊 */
function sayRow(text, say) { return '<div class="g1-sayrow"><p>' + zy(text) + "</p>" + (say ? G1M.sayBtn(say) : G1.sayBtn(text)) + "</div>"; }
/* 大大的數字＋「讀作『二十三』」＋🔊 */
function bigNum(n) {
  return '<div class="u6-big"><b>' + n + "</b><span>" + zy(UI.readAs + "「" + G1M.numZy(n) + "」") + "</span>" + G1M.sayBtn(G1M.numSay(n)) + "</div>";
}

/* ---------------- 一輪題目（這一頁自己的小引擎） ----------------
   round(元素, 回傳題目陣列的函式, { id: 紀錄用的活動代號, intro: 開始前的說明, bonus: 做完再加幾顆星 })
   和 G1M.drill 一樣：進度條、題目＋🔊、作答、回饋（答錯馬上顯示並念出正確答案、用圖演一次）、星星、紀錄、做完的畫面。
   答對一題 1 顆星；答錯不扣分。 */
var WIDGET = {};

/* 選一個 */
WIDGET.choice = function (work, s, done) {
  var locked = false, h = '<div class="g1-opts u6-opts u6-n' + s.opts.length + (s.optCls ? " " + s.optCls : "") + '">';
  s.opts.forEach(function (o, k) { h += '<button type="button" class="g1-opt" data-k="' + k + '">' + zy(o) + "</button>"; });
  work.innerHTML = h + "</div>";
  G1.each(work.querySelectorAll(".g1-opt"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      var k = +b.getAttribute("data-k");
      G1.each(work.querySelectorAll(".g1-opt"), function (x) {
        var xk = +x.getAttribute("data-k");
        x.classList.add(xk === s.a ? "ok" : xk === k ? "try" : "g1-dim");
        x.disabled = true;
      });
      done(k === s.a, b);
    });
  });
};

/* 用鍵盤填數（一格或很多格）。亮起來的格子是現在要填的；按「✔」或點別的格子換格；都填好了按「好了」。 */
WIDGET.num = function (work, s, done) {
  var max = s.max == null ? MAX : s.max, n = s.ans.length, val = [], cur = 0, locked = false, kp;
  var auto = n === 1 && max <= 10;                     /* 只有一格、0～10 的鍵盤：按了就對答案 */
  work.innerHTML = '<div class="u6-line' + (s.lineCls ? " " + s.lineCls : "") + '">' +
    zy(s.tpl).replace(/\{(\d)\}/g, function (_, k) { return '<button type="button" class="g1m-box" data-k="' + k + '" aria-label="空格"></button>'; }) +
    '</div><div class="g1m-keyhost"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u6-ok' + (auto ? " g1-hidden" : "") + '" disabled>' + zy(G1M.T.ok) + "</button></div>";
  var okBtn = work.querySelector(".u6-ok");
  function box(k) { return work.querySelector('.g1m-box[data-k="' + k + '"]'); }
  function show(k) { box(k).textContent = val[k] == null ? "" : val[k]; }
  function all() { for (var k = 0; k < n; k++) if (val[k] == null) return false; return true; }
  function select(k) { cur = k; for (var j = 0; j < n; j++) box(j).classList.toggle("cur", j === k); }
  function advance() { for (var j = 1; j <= n; j++) if (val[(cur + j) % n] == null) { select((cur + j) % n); return true; } return false; }
  function check() {
    if (locked || !all()) return;
    locked = true;
    var ok = true, k, good;
    for (k = 0; k < n; k++) {
      good = val[k] === s.ans[k];
      box(k).classList.remove("cur"); box(k).classList.add(good ? "ok" : "try"); box(k).disabled = true;
      if (!good) { ok = false; box(k).textContent = s.ans[k]; }
    }
    kp.hide(); okBtn.classList.add("g1-hidden");
    done(ok, box(0));
  }
  kp = G1M.keypad(work.querySelector(".g1m-keyhost"), {
    max: max,
    onPick: function (v) { if (locked) return; val[cur] = v; show(cur); okBtn.disabled = !all(); if (!advance() && auto) check(); },
    onDigit: function (d) {                               /* 兩位數：接在後面；超過最大的數就重新開始 */
      if (locked) return;
      var v = val[cur] == null ? d : val[cur] * 10 + d;
      if (v > max || String(v).length > 2 || val[cur] === 0) v = d;
      val[cur] = v; show(cur); okBtn.disabled = !all();
      if (v * 10 > max) advance();                        /* 後面不可能再接數字了，自動跳到下一格 */
    },
    onBack: function () { if (locked) return; val[cur] = null; show(cur); okBtn.disabled = true; },
    onOk: function () { if (locked) return; if (all()) check(); else if (val[cur] != null) advance(); }
  });
  for (var j = 0; j < n; j++) (function (j) { box(j).addEventListener("click", function () { if (!locked) select(j); }); })(j);
  okBtn.addEventListener("click", check);
  select(0);
};

/* 點圖裡的一個（排隊的動物） */
WIDGET.tap = function (work, s, done, host) {
  var btns = host.querySelectorAll(".u6-pic [data-tap]"), locked = false;
  G1.each(btns, function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      var k = +b.getAttribute("data-tap");
      G1.each(btns, function (x) {
        var xk = +x.getAttribute("data-tap");
        if (xk === s.a) x.classList.add("ok"); else if (xk === k) x.classList.add("try");
        x.disabled = true;
      });
      done(k === s.a, b);
    });
  });
};

/* 畫○：3 排、一排 10 個。按「畫 1 個」「畫一排（10 個）」「擦掉 1 個」，畫好了按「好了」。 */
WIDGET.build = function (work, s, done) {
  var n = s.start || 0, locked = false;
  work.innerHTML = '<div class="u6-grid"></div><div class="g1-btns g1-cen">' +
    '<button type="button" class="g1-btn g1-blue u6-add1">' + zy(T.add1) + '</button><button type="button" class="g1-btn g1-blue u6-add10">' + zy(T.add10) + "</button>" +
    '<button type="button" class="g1-btn g1-gray u6-del1">' + zy(T.del1) + '</button></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u6-ok">' + zy(G1M.T.ok) + "</button></div>";
  var grid = work.querySelector(".u6-grid"), b1 = work.querySelector(".u6-add1"), b10 = work.querySelector(".u6-add10"), bd = work.querySelector(".u6-del1"), ok = work.querySelector(".u6-ok");
  function draw(nums, cls) {
    var h = "", k;
    for (k = 0; k < MAX; k++) h += '<i class="' + (k < n ? "on" + (cls ? " " + cls : "") : "") + '">' + (nums && k < n ? "<small>" + (k + 1) + "</small>" : "") + "</i>";
    grid.innerHTML = h;
    b1.disabled = locked || n >= MAX; b10.disabled = locked || n + 10 > MAX; bd.disabled = locked || n <= 0; ok.disabled = locked || n <= 0;
  }
  b1.addEventListener("click", function () { if (!locked && n < MAX) { n++; draw(); } });
  b10.addEventListener("click", function () { if (!locked && n + 10 <= MAX) { n += 10; draw(); } });
  bd.addEventListener("click", function () { if (!locked && n > 0) { n--; draw(); } });
  ok.addEventListener("click", function () {
    if (locked || n <= 0) return;
    locked = true;
    var good = n === s.target;
    n = s.target;                                         /* 答錯：換成正確的樣子，每個○都寫上 1、2、3… */
    draw(true, good ? "ok" : "try");
    G1.each(work.querySelectorAll(".g1-btns"), function (x) { x.classList.add("g1-hidden"); });
    done(good, grid);
  });
  draw();
};

function round(host, items, opt) {
  host = $(host); opt = opt || {};
  var list = [], i = 0, right = 0;
  function begin() {
    list = items().map(function (s) { return { src: s, ok: null }; }); i = 0; right = 0;
    draw();
  }
  function intro() {
    host.innerHTML = '<div class="g1-qt g1m-center">' + zy(opt.intro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + zy(G1.T.start) + "</button></div>";
    host.querySelector(".g1-start").addEventListener("click", begin);
  }
  function sayText(s) {
    var t = s.say || G1.plain(s.q);
    if (s.sayExtra) t += G1.plain(s.sayExtra);
    if (s.type === "choice") t += "。" + s.opts.map(G1.plain).join("，") + "。";      /* 選項也念出來 */
    return t;
  }
  function draw() {
    var s = list[i].src, h = G1.progHTML(list, i);
    if (s.pic) h += '<div class="g1m-pic u6-pic">' + zy(s.pic) + "</div>";
    if (s.help) h += '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white u6-help">' + zy(s.help.label) + "</button></div>";
    h += '<div class="g1-qrow"><div class="g1-qt">' + zy(s.q) + '</div><button type="button" class="g1-say u6-qsay" aria-label="念題目">🔊</button></div>' +
      '<div class="u6-work"></div><div class="g1-fb" aria-live="polite"></div><div class="u6-demo"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    host.innerHTML = h;
    host.g1mItem = s;                                        /* 現在這一題（測試腳本會讀；畫面用不到） */
    host.querySelector(".u6-qsay").addEventListener("click", function () { G1.say(sayText(s)); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    if (s.help) host.querySelector(".u6-help").addEventListener("click", function () {
      host.querySelector(".u6-pic").firstElementChild.classList.add(s.help.cls); this.disabled = true;
    });
    WIDGET[s.type](host.querySelector(".u6-work"), s, answered, host);
  }
  function answered(ok, el) {
    var it = list[i], s = it.src, fb = host.querySelector(".g1-fb");
    var okSay = s.okSay || G1.plain(s.okH), tipH = s.tip ? "<br>" + zy(s.tip) : "", tipSay = s.tip ? G1.plain(s.tip) : "";
    var help = host.querySelector(".u6-help");
    if (help) help.parentNode.classList.add("g1-hidden");
    it.ok = ok;
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, el || host);
      G1M.fb(fb, "good", zy(G1.T.right) + " " + zy(s.okH) + tipH, okSay + tipSay);
      G1.say(okSay);
    } else {
      G1.beep(false);
      G1M.fb(fb, "try", zy(G1.T.answerIs) + " " + zy(s.okH) + tipH, "答案是，" + okSay + tipSay);
      G1.say("答案是，" + okSay + tipSay);
      if (s.demo) host.querySelector(".u6-demo").innerHTML = '<div class="g1m-demobox">' + zy(s.demo) + "</div>";
    }
    host.querySelector(".g1-next").classList.remove("g1-hidden");
    G1M.reveal(host.querySelector(".g1-next"));
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    page.addStars(bonus, host);
    if (opt.id) page.finish(opt.id, right, list.length);
    G1.finishPanel(host, right, list.length, right + bonus, begin);
    marks();
  }
  if (opt.intro) intro(); else begin();
}

/* ---------------- 認識 1、2：把 10 個圈起來再數（11～19）；10 個、10 個圈起來（21～30） ---------------- */
function tenCard(boxId, key, cfg) {
  var box = $(boxId);
  function draw() {
    var n = rand(cfg.lo, cfg.hi), m = { n: n, r: n - 10, seq: countOn(n).join("、") };
    box.innerHTML = sayRow(cfg.q) + '<div class="g1m-stage">' + tens(cfg.e, n) + '</div><div class="u6-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u6-go">' + zy(cfg.go) + "</button>" +
      '<button type="button" class="g1-btn g1-white u6-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var go = box.querySelector(".u6-go"), again = box.querySelector(".u6-new");
    go.addEventListener("click", function () {
      box.querySelector(".g1m-stage").innerHTML = tens(cfg.e, n, { ring: true, nums: true, anim: true });
      box.querySelector(".u6-out").innerHTML = bigNum(n) + sayRow(fmt(cfg.after, m));
      G1.say(G1.plain(fmt(cfg.after, m)));
      go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
      seen(key, go);
    });
    again.addEventListener("click", draw);
  }
  draw();
}
tenCard("tenBox", "ten", { e: "🍙", lo: 11, hi: 19, q: UI.tenQ, go: UI.tenGo, after: UI.tenAfter });
tenCard("twoBox", "two", { e: "🖍️", lo: 21, hi: 30, q: UI.twoQ, go: UI.twoGo, after: UI.twoAfter });

/* ---------------- 認識 3：讀讀看（11～30 的數字表，點了會念，下面用格子排給你看） ---------------- */
(function chart() {
  var box = $("chartBox"), h = sayRow(UI.chartQ) + '<div class="u6-chart">', k;
  for (k = 11; k <= MAX; k++) h += '<button type="button" class="g1m-key" data-n="' + k + '">' + k + "</button>";
  box.innerHTML = h + '</div><div class="u6-out"></div>';
  G1.each(box.querySelectorAll(".g1m-key"), function (b) {
    b.addEventListener("click", function () {
      var n = +b.getAttribute("data-n");
      G1.each(box.querySelectorAll(".g1m-key"), function (x) { x.classList.toggle("on", x === b); });
      box.querySelector(".u6-out").innerHTML = bigNum(n) + '<div class="g1m-stage">' + G1M.tenFrame(n) + "</div>";
      G1.say(G1M.numSay(n));
      seen("chart", b);
    });
  });
})();

/* ---------------- 多少 1：多 1 顆、少 1 顆（自己按，數字跟著變） ---------------- */
(function moreCard() {
  var box = $("moreBox"), n = rand(12, 18);
  box.innerHTML = '<div class="g1m-stage"></div><div class="u6-out"></div><div class="g1-btns g1-cen">' +
    '<button type="button" class="g1-btn g1-blue u6-minus">' + zy(UI.btnMinus) + '</button><button type="button" class="g1-btn g1-org u6-plus">' + zy(UI.btnPlus) + "</button></div>";
  var plus = box.querySelector(".u6-plus"), minus = box.querySelector(".u6-minus");
  function draw(text) {
    box.querySelector(".g1m-stage").innerHTML = tens("🍬", n, { ring: true });
    box.querySelector(".u6-out").innerHTML = bigNum(n) + sayRow(text);
    plus.disabled = n >= MAX; minus.disabled = n <= 0;         /* 只在 0～30 裡面走 */
  }
  function step(d, btn) {
    var a = n, text;
    if (a + d < 0 || a + d > MAX) return;
    n = a + d;
    text = fmt(d > 0 ? UI.morePlus : UI.moreMinus, { a: a, n: n });
    draw(text);
    G1.say(G1.plain(text));
    seen("more", btn);
  }
  plus.addEventListener("click", function () { step(1, plus); });
  minus.addEventListener("click", function () { step(-1, minus); });
  draw(fmt(UI.moreStart, { n: n }));
})();

/* ---------------- 大小 1：比比看（一個對一個連起來 → 比較多／比較少 → 比 … 大／小） ---------------- */
(function cmpCard() {
  var box = $("cmpBox");
  function label(a, b) { return '<span class="u6-two"><span>🔴 ' + a + "</span><span>🔵 " + b + "</span></span>"; }
  function draw() {
    var ab = pickN(11, MAX, 2), a = ab[0], b = ab[1], m = { a: a, b: Math.max(a, b), s: Math.min(a, b) };
    box.innerHTML = sayRow(fmt(UI.cmpQ, { a: a, b: b })) + '<div class="g1m-stage">' + label(a, b) + pairs(a, b, { lines: false }) + '</div><div class="u6-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u6-go">' + zy(UI.cmpGo) + "</button>" +
      '<button type="button" class="g1-btn g1-white u6-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var go = box.querySelector(".u6-go"), again = box.querySelector(".u6-new");
    go.addEventListener("click", function () {
      box.querySelector(".g1m-stage").innerHTML = label(a, b) + pairs(a, b);
      box.querySelector(".u6-out").innerHTML = sayRow(fmt(UI.cmp1, m)) + sayRow(fmt(UI.cmp2, m)) + '<div class="g1-tip">' + sayRow(fmt(UI.cmp3, m)) + "</div>";
      G1.say(G1.plain(fmt(UI.cmp3, m)));
      go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
      seen("cmp", go);
    });
    again.addEventListener("click", draw);
  }
  draw();
})();

/* ---------------- 第幾 1：排隊上車（點一隻，告訴你牠排在第幾個、前面有幾隻） ---------------- */
(function ordCard() {
  var box = $("ordBox"), L = rand(22, MAX);
  box.innerHTML = sayRow(UI.ordQ) + '<div class="g1m-stage">' + zy(queue(L, { e: "🐥", tap: true })) + '</div><div class="u6-out"></div>';
  G1.each(box.querySelectorAll("[data-tap]"), function (b) {
    b.addEventListener("click", function () {
      var p = +b.getAttribute("data-tap") + 1, text = p === 1 ? UI.ordOut1 : fmt(UI.ordOut, { p: p, k: p - 1 });
      G1.each(box.querySelectorAll("[data-tap]"), function (x) {
        var xp = +x.getAttribute("data-tap") + 1;
        x.classList.toggle("u6-hi", x === b);
        x.querySelector("small").textContent = xp <= p || xp % 5 === 0 ? xp : "";      /* 從第 1 個數到牠 */
      });
      box.querySelector(".u6-out").innerHTML = sayRow(text);
      G1.say(G1.plain(text));
      seen("ord", b);
    });
  });
})();

/* ---------------- 每個活動 ---------------- */
round("countBox", countItems, { id: "count" });
round("buildBox", buildItems, { id: "build" });
round("moreDrill", moreItems, { id: "more" });
round("seqDrill", seqItems, { id: "seq" });
round("cmpDrill", cmpItems, { id: "cmp" });
round("enoughDrill", enoughItems, { id: "enough" });
round("ordDrill", ordItems, { id: "ord" });
round("lrDrill", lrItems, { id: "lr" });
round("quizBox", quizItems, { id: "quiz", bonus: 2 });

/* ---------------- 遊戲：連連看（這個單元才有） ----------------
   30 個點排成一個圖形。從 1 開始，照 1、2、3…30 的順序點（另一種玩法：從 30 倒著數到 1），點對了就連一條線。
   點錯不扣分：馬上說「7 的下一個是 8」，正確的那一個點會亮起來。每連好 10 個點得 1 顆星；全部連好，圖形會塗上顏色。 */
(function dotGame() {
  var box = $("gameBox"), plays = 0, shape, back, step, order;
  function intro() {
    back = plays % 2 === 1;                                   /* 第二次玩：倒著數 */
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(back ? UI.gameB : UI.gameF) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="dotStart">' + zy(G1.T.start) + "</button></div>";
    $("dotStart").addEventListener("click", begin);
  }
  function num(k) { return back ? MAX - k : k + 1; }          /* 第 k 步（從 0 算）要點的數 */
  function begin() {
    var text = back ? UI.gameB : UI.gameF, h, k, p;
    shape = pickOne(SHAPES.filter(function (s) { return s !== shape; }));
    order = shape.pts; step = 0;
    h = '<div class="g1-qrow"><div class="g1-qt">' + zy(text) + "</div>" + G1.sayBtn(text, "念題目") + "</div>" +
      '<div class="u6-now">' + zy(UI.gameNow) + ' <b>－</b></div><svg class="u6-board" viewBox="0 0 300 380" role="img" aria-label="連連看"><polygon class="u6-shape" points=""/><polyline points=""/>';
    for (k = 0; k < MAX; k++) {
      p = order[k];
      h += '<g class="u6-pt" data-k="' + k + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="13"/><text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '">' + num(k) + "</text></g>";
    }
    box.innerHTML = h + '</svg><div class="g1-fb" aria-live="polite"></div>';
    box.querySelector(".u6-board").addEventListener("click", tap);
    G1.say(text);
  }
  function pt(k) { return box.querySelector('.u6-pt[data-k="' + k + '"]'); }
  /* 手指點在哪裡（換算成畫布上的座標） */
  function where(e) {
    var r = box.querySelector(".u6-board").getBoundingClientRect();
    return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 380 / r.height];
  }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function tap(e) {
    if (step >= MAX) return;
    var xy = where(e), near = -1, best = 1e9, k, d, fb = box.querySelector(".g1-fb"), text;
    for (k = 0; k < MAX; k++) { d = dist(xy, order[k]); if (d < best) { best = d; near = k; } }
    if (dist(xy, order[step]) <= 24) near = step;             /* 點在正確的點附近就算對（手指比較粗） */
    else if (best > 20) return;                               /* 點在空白的地方：不理它 */
    if (near < step) return;                                  /* 連過的點：不理它 */
    if (near === step) {
      G1.beep(true);
      pt(step).classList.remove("glow"); pt(step).classList.add("done");
      step++;
      box.querySelector(".u6-board polyline").setAttribute("points", order.slice(0, step).map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
      box.querySelector(".u6-now b").textContent = num(step - 1);
      G1M.fb(fb, "");
      if (step % 10 === 0) page.addStars(1, box.querySelector(".u6-now"));
      if (step === MAX) finish();
    } else {
      G1.beep(false);
      pt(step).classList.add("glow");
      text = step === 0 ? (back ? UI.gameFirstB : UI.gameFirstF) : fmt(back ? UI.gameHintB : UI.gameHintF, { a: num(step - 1), b: num(step) });
      G1M.fb(fb, "try", zy(text), G1.plain(text));
      G1.say(G1.plain(text));
    }
  }
  function finish() {
    var text = fmt(UI.gameDone, { name: shape.name, e: shape.e }), svg = box.querySelector(".u6-board"), poly = svg.querySelector(".u6-shape");
    poly.setAttribute("points", order.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
    poly.setAttribute("fill", shape.fill);
    svg.classList.add("u6-fin");
    plays++;
    page.finish("game");                                      /* 只記做過幾次 */
    G1M.fb(box.querySelector(".g1-fb"), "");
    var d = document.createElement("div");
    d.innerHTML = '<div class="g1-done">' + zy(text) + "<br>" + zy(fmt(G1.T.starsN, { n: 3 })) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-pink g1-again">' + zy(G1.T.again) + "</button></div>";
    box.appendChild(d);
    d.querySelector(".g1-again").addEventListener("click", intro);
    G1.say(G1.plain(text));
    G1M.reveal(d.querySelector(".g1-again"));
    marks();
  }
  intro();
})();

/* ---------------- 遊戲：排排看（由大到小／由小到大） ---------------- */
(function sortGame() {
  var box = $("sortBox"), rounds, ri, right, cur;
  function makeRound() {
    var n = rand(3, 5), nums = pickN(0, MAX, n), desc = Math.random() < 0.5;
    nums.sort(function (a, b) { return a - b; });
    return { nums: nums, order: desc ? nums.slice().reverse() : nums.slice(), desc: desc, left: nums.slice() };
  }
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(UI.sortIntro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="sortStart">' + zy(G1.T.start) + "</button></div>";
    $("sortStart").addEventListener("click", begin);
  }
  function begin() {
    rounds = []; var k; for (k = 0; k < SORT_ROUNDS; k++) rounds.push({ r: makeRound(), ok: null });
    ri = 0; right = 0;
    draw();
  }
  function draw() {
    cur = rounds[ri].r;
    var text = cur.desc ? UI.sortDesc : UI.sortAsc;
    box.innerHTML = G1.progHTML(rounds, ri) + '<div class="g1-qrow"><div class="g1-qt">' + zy(text) + "</div>" + G1.sayBtn(text, "念題目") + "</div>" +
      '<div class="u6-sortrow">' + cur.order.map(function () { return '<span class="u6-sortslot"></span>'; }).join("") + "</div>" +
      '<div class="u6-sortdeck">' + shuffle(cur.left).map(function (n) {
        return '<button type="button" class="g1m-card u6-sortcard" data-n="' + n + '">' + n + "</button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(ri < SORT_ROUNDS - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".u6-sortcard"), function (b) { b.addEventListener("click", function () { pick(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { ri++; if (ri < SORT_ROUNDS) draw(); else finish(); });
    G1.say(text);
  }
  function pick(b) {
    if (b.disabled) return;
    var fb = box.querySelector(".g1-fb"), n = +b.getAttribute("data-n"), slots = box.querySelectorAll(".u6-sortslot"), filled = cur.order.length - cur.left.length, want = cur.order[filled];
    if (n === want) {
      b.disabled = true; b.classList.add("ok");
      slots[filled].textContent = n; slots[filled].classList.add("on");
      cur.left.splice(cur.left.indexOf(n), 1);
      G1.beep(true); G1M.fb(fb, ""); G1.say(G1M.numSay(n));
      if (!cur.left.length) {
        rounds[ri].ok = true; right++; page.addStars(1, b);
        G1M.fb(fb, "good", "✅ " + zy(UI.sortOk), G1.plain(UI.sortOk));
        box.querySelector(".g1-next").classList.remove("g1-hidden");
        G1M.reveal(box.querySelector(".g1-next"));
      }
    } else {
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      var hint = fmt(UI.sortHint, { n: want });
      G1M.fb(fb, "try", "💡 " + zy(hint), G1M.numSay(want) + "。");
      G1.say(G1M.numSay(want) + "。");
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("sort", right, SORT_ROUNDS);
    G1.finishPanel(box, right, SORT_ROUNDS, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: marks });
marks();
})(typeof window !== "undefined" ? window : globalThis);
