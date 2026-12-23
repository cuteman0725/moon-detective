/* ======================================================================
   一年級數學 第 8 單元「10 以內的減法」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（花片、數字鍵盤、算式填空、出題）。
   做法和第 7 單元（../unit7/）一樣；照 ../README.md「怎麼加一個單元」的步驟複製。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 8）：
     被減數 ≤ 10、0 ≤ 減數 ≤ 被減數（差 ≥ 0）、有減 0、同數相減、只有橫式、沒有退位。
     「加加減減」夾的加法題和第 7 單元一樣：和 ≤ 10。
     題目的數字都是 G1M.makeSet／G1M.genSub／G1M.genAdd 抽的（只會抽到範圍內的），而且 G1M.fill 會再檢查一次。
   用詞照課本：「拿走」「吃掉」「飛走」「跳走」「借走」「還剩下」「比…多幾」「比…少幾」「還有幾…沒…」
             「算式」「答：剩下 □ 隻…」「答：（誰）多 □ 顆」（答要有量詞）。
   情境、句子、題目都是自己寫的（不照抄自修），不放人名。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$, zy = G1.zy;
var PAGE_ID = "math-u8";                    /* 紀錄存在 localStorage 的 g1:page:math-u8 */
var page = G1.page(PAGE_ID);

/* ---------------- 資料 ---------------- */

/* 把句子裡的 {a} {b} {c} {mw}… 換掉 */
function fmt(s, map) { return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }

var LEFT = "剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)";

/* 拿走型：e 圖、name 名稱、mw 量詞、verb 動作、q 題目 */
var TAKE = [
  { e: "🍪", name: "餅(ㄅㄧㄥˇ)乾(ㄍㄢ)", mw: "片(ㄆㄧㄢˋ)", verb: "吃(ㄔ)掉(ㄉㄧㄠˋ)",
    q: "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)，吃(ㄔ)掉(ㄉㄧㄠˋ) {b} 片(ㄆㄧㄢˋ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)？" },
  { e: "🐦", name: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", mw: "隻(ㄓ)", verb: "飛(ㄈㄟ)走(ㄗㄡˇ)",
    q: "樹(ㄕㄨˋ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)，飛(ㄈㄟ)走(ㄗㄡˇ) {b} 隻(ㄓ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)？" },
  { e: "🐸", name: "青(ㄑㄧㄥ)蛙(ㄨㄚ)", mw: "隻(ㄓ)", verb: "跳(ㄊㄧㄠˋ)走(ㄗㄡˇ)",
    q: "葉(ㄧㄝˋ)子(˙ㄗ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)，跳(ㄊㄧㄠˋ)走(ㄗㄡˇ) {b} 隻(ㄓ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)？" },
  { e: "🍎", name: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", mw: "顆(ㄎㄜ)", verb: "拿(ㄋㄚˊ)走(ㄗㄡˇ)",
    q: "籃(ㄌㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)，拿(ㄋㄚˊ)走(ㄗㄡˇ) {b} 顆(ㄎㄜ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)？" },
  { e: "📕", name: "書(ㄕㄨ)", mw: "本(ㄅㄣˇ)", verb: "借(ㄐㄧㄝˋ)走(ㄗㄡˇ)",
    q: "書(ㄕㄨ)架(ㄐㄧㄚˋ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 本(ㄅㄣˇ)書(ㄕㄨ)，借(ㄐㄧㄝˋ)走(ㄗㄡˇ) {b} 本(ㄅㄣˇ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)本(ㄅㄣˇ)書(ㄕㄨ)？" },
  { e: "🎈", name: "氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", mw: "個(˙ㄍㄜ)", verb: "飛(ㄈㄟ)走(ㄗㄡˇ)",
    q: "手(ㄕㄡˇ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)，飛(ㄈㄟ)走(ㄗㄡˇ) {b} 個(˙ㄍㄜ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)？" }
];
var TAKE_DO = "用(ㄩㄥˋ)手(ㄕㄡˇ)指(ㄓˇ)點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)，{verb} {b} {mw}。";
var TAKE_COUNT = "{verb}了(˙ㄌㄜ)";
var TAKE_AFTER = "原(ㄩㄢˊ)來(ㄌㄞˊ)有(ㄧㄡˇ) {a} {mw}，{verb} {b} {mw}，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ) {c} {mw}。";
var PIC_Q = "還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ){mw}？用(ㄩㄥˋ)算(ㄙㄨㄢˋ)式(ㄕˋ)記(ㄐㄧˋ)記(ㄐㄧˋ)看(ㄎㄢˋ)。";

/* 比較型：e1／e2 圖、n1／n2 名稱、mw 量詞（兩種東西的量詞要一樣） */
var CMP = [
  { e1: "🍎", e2: "🍊", n1: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", n2: "橘(ㄐㄩˊ)子(˙ㄗ)", mw: "顆(ㄎㄜ)" },
  { e1: "🐶", e2: "🐱", n1: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", n2: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", mw: "隻(ㄓ)" },
  { e1: "🌹", e2: "🌼", n1: "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", n2: "黃(ㄏㄨㄤˊ)花(ㄏㄨㄚ)", mw: "朵(ㄉㄨㄛˇ)" },
  { e1: "🏀", e2: "⚽", n1: "籃(ㄌㄢˊ)球(ㄑㄧㄡˊ)", n2: "足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", mw: "顆(ㄎㄜ)" },
  { e1: "✏️", e2: "🖍️", n1: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", n2: "蠟(ㄌㄚˋ)筆(ㄅㄧˇ)", mw: "枝(ㄓ)" },
  { e1: "🚗", e2: "🚌", n1: "汽(ㄑㄧˋ)車(ㄔㄜ)", n2: "公(ㄍㄨㄥ)車(ㄔㄜ)", mw: "輛(ㄌㄧㄤˋ)" }
];
/* {big} 是比較多的那一種，{small} 是比較少的那一種 */
var CMP_HAVE = "有(ㄧㄡˇ) {a} {mw}{big}和(ㄏㄢˋ) {b} {mw}{small}，";
var CMP_MORE_Q = "{big}比(ㄅㄧˇ){small}多(ㄉㄨㄛ)幾(ㄐㄧˇ){mw}？";
var CMP_LESS_Q = "{small}比(ㄅㄧˇ){big}少(ㄕㄠˇ)幾(ㄐㄧˇ){mw}？";
var CMP_GO = "▶ 一(ㄧˊ)個(˙ㄍㄜ)對(ㄉㄨㄟˋ)一(ㄧˊ)個(˙ㄍㄜ)連(ㄌㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)";
var CMP_AFTER = "{big}比(ㄅㄧˇ){small}多(ㄉㄨㄛ) {c} {mw}，{small}比(ㄅㄧˇ){big}少(ㄕㄠˇ) {c} {mw}。";
var MORE = "多(ㄉㄨㄛ)", LESS = "少(ㄕㄠˇ)";

/* 減 0、全部拿走（同數相減） */
var ZERO_Q = "樹(ㄕㄨˋ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)，都(ㄉㄡ)沒(ㄇㄟˊ)有(ㄧㄡˇ)飛(ㄈㄟ)走(ㄗㄡˇ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)？";
var ZERO_AFTER = "都(ㄉㄡ)沒(ㄇㄟˊ)有(ㄧㄡˇ)飛(ㄈㄟ)走(ㄗㄡˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)飛(ㄈㄟ)走(ㄗㄡˇ) 0 隻(ㄓ)。還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ) {a} 隻(ㄓ)。";
var SAME_Q = "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 顆(ㄎㄜ)草(ㄘㄠˇ)莓(ㄇㄟˊ)，{a} 顆(ㄎㄜ)都(ㄉㄡ)吃(ㄔ)掉(ㄉㄧㄠˋ)了(˙ㄌㄜ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)顆(ㄎㄜ)草(ㄘㄠˇ)莓(ㄇㄟˊ)？";
var SAME_AFTER = "全(ㄑㄩㄢˊ)部(ㄅㄨˋ)吃(ㄔ)掉(ㄉㄧㄠˋ)了(˙ㄌㄜ)，沒(ㄇㄟˊ)有(ㄧㄡˇ)了(˙ㄌㄜ)，就(ㄐㄧㄡˋ)是(ㄕˋ) 0 顆(ㄎㄜ)。";
var SEE_GO = "▶ 看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)";
var EAT_GO = "▶ 全(ㄑㄩㄢˊ)部(ㄅㄨˋ)吃(ㄔ)掉(ㄉㄧㄠˋ)";

/* 文字題（自己寫的情境）。kind：
     "take" 拿走型、"cmp" 比較型（多幾／少幾）、"part" 部分量未知（還有幾個沒…）、"add" 加法（變多）、
     "zero" 減 0、"same" 全部拿走
   op 算式的符號、pic 小圖、q 題目、pre／unit「答：{pre} □ {unit}」、tip 答完以後的一句話 */
var TIP_LESS = "變(ㄅㄧㄢˋ)少(ㄕㄠˇ)了(˙ㄌㄜ)，用(ㄩㄥˋ)減(ㄐㄧㄢˇ)法(ㄈㄚˇ)。";
var TIP_MORE = "變(ㄅㄧㄢˋ)多(ㄉㄨㄛ)了(˙ㄌㄜ)，用(ㄩㄥˋ)加(ㄐㄧㄚ)法(ㄈㄚˇ)。";
var TIP_CMP = "比(ㄅㄧˇ)多(ㄉㄨㄛ)、比(ㄅㄧˇ)少(ㄕㄠˇ)，都(ㄉㄡ)用(ㄩㄥˋ)減(ㄐㄧㄢˇ)法(ㄈㄚˇ)。";
var TIP_PART = "全(ㄑㄩㄢˊ)部(ㄅㄨˋ)的(˙ㄉㄜ)減(ㄐㄧㄢˇ)掉(ㄉㄧㄠˋ)做(ㄗㄨㄛˋ)好(ㄏㄠˇ)的(˙ㄉㄜ)，就(ㄐㄧㄡˋ)是(ㄕˋ)還(ㄏㄞˊ)沒(ㄇㄟˊ)做(ㄗㄨㄛˋ)的(˙ㄉㄜ)。";
var WORD = [
  { kind: "take", op: "-", pic: "🍪", pre: LEFT, unit: "片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)", tip: TIP_LESS, q: TAKE[0].q },
  { kind: "take", op: "-", pic: "🐦🌳", pre: LEFT, unit: "隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", tip: TIP_LESS, q: TAKE[1].q },
  { kind: "take", op: "-", pic: "🐸🍃", pre: LEFT, unit: "隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)", tip: TIP_LESS, q: TAKE[2].q },
  { kind: "take", op: "-", pic: "📚", pre: LEFT, unit: "本(ㄅㄣˇ)書(ㄕㄨ)", tip: TIP_LESS, q: TAKE[4].q },
  { kind: "take", op: "-", pic: "🎈", pre: LEFT, unit: "個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", tip: TIP_LESS, q: TAKE[5].q },
  { kind: "cmp", op: "-", pic: "🍎🍊", pre: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)多(ㄉㄨㄛ)", unit: "顆(ㄎㄜ)", tip: TIP_CMP,
    q: "有(ㄧㄡˇ) {a} 顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)和(ㄏㄢˋ) {b} 顆(ㄎㄜ)橘(ㄐㄩˊ)子(˙ㄗ)，蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)比(ㄅㄧˇ)橘(ㄐㄩˊ)子(˙ㄗ)多(ㄉㄨㄛ)幾(ㄐㄧˇ)顆(ㄎㄜ)？" },
  { kind: "cmp", op: "-", pic: "🐶🐱", pre: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)少(ㄕㄠˇ)", unit: "隻(ㄓ)", tip: TIP_CMP,
    q: "有(ㄧㄡˇ) {a} 隻(ㄓ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)和(ㄏㄢˋ) {b} 隻(ㄓ)小(ㄒㄧㄠˇ)貓(ㄇㄠ)，小(ㄒㄧㄠˇ)貓(ㄇㄠ)比(ㄅㄧˇ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)少(ㄕㄠˇ)幾(ㄐㄧˇ)隻(ㄓ)？" },
  { kind: "cmp", op: "-", pic: "🌹🌼", pre: "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)多(ㄉㄨㄛ)", unit: "朵(ㄉㄨㄛˇ)", tip: TIP_CMP,
    q: "花(ㄏㄨㄚ)園(ㄩㄢˊ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 朵(ㄉㄨㄛˇ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)和(ㄏㄢˋ) {b} 朵(ㄉㄨㄛˇ)黃(ㄏㄨㄤˊ)花(ㄏㄨㄚ)，紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)比(ㄅㄧˇ)黃(ㄏㄨㄤˊ)花(ㄏㄨㄚ)多(ㄉㄨㄛ)幾(ㄐㄧˇ)朵(ㄉㄨㄛˇ)？" },
  { kind: "part", op: "-", pic: "🥚🍳", pre: "還(ㄏㄞˊ)有(ㄧㄡˇ)", unit: "顆(ㄎㄜ)沒(ㄇㄟˊ)煮(ㄓㄨˇ)", tip: TIP_PART,
    q: "盒(ㄏㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 顆(ㄎㄜ)蛋(ㄉㄢˋ)，已(ㄧˇ)經(ㄐㄧㄥ)煮(ㄓㄨˇ)了(˙ㄌㄜ) {b} 顆(ㄎㄜ)，還(ㄏㄞˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ)顆(ㄎㄜ)沒(ㄇㄟˊ)煮(ㄓㄨˇ)？" },
  { kind: "part", op: "-", pic: "🧒🚰", pre: "還(ㄏㄞˊ)有(ㄧㄡˇ)", unit: "個(˙ㄍㄜ)沒(ㄇㄟˊ)洗(ㄒㄧˇ)", tip: TIP_PART,
    q: "{a} 個(˙ㄍㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)排(ㄆㄞˊ)隊(ㄉㄨㄟˋ)洗(ㄒㄧˇ)手(ㄕㄡˇ)，已(ㄧˇ)經(ㄐㄧㄥ)洗(ㄒㄧˇ)好(ㄏㄠˇ) {b} 個(˙ㄍㄜ)，還(ㄏㄞˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)沒(ㄇㄟˊ)洗(ㄒㄧˇ)？" },
  { kind: "add", op: "+", pic: "🍙🍽️", pre: "有(ㄧㄡˇ)", unit: "個(˙ㄍㄜ)飯(ㄈㄢˋ)糰(ㄊㄨㄢˊ)", tip: TIP_MORE,
    q: "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)飯(ㄈㄢˋ)糰(ㄊㄨㄢˊ)，再(ㄗㄞˋ)放(ㄈㄤˋ)上(ㄕㄤˋ) {b} 個(˙ㄍㄜ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)飯(ㄈㄢˋ)糰(ㄊㄨㄢˊ)？" },
  { kind: "add", op: "+", pic: "🚗", pre: "有(ㄧㄡˇ)", unit: "輛(ㄌㄧㄤˋ)車(ㄔㄜ)子(˙ㄗ)", tip: TIP_MORE,
    q: "停(ㄊㄧㄥˊ)車(ㄔㄜ)場(ㄔㄤˇ)有(ㄧㄡˇ) {a} 輛(ㄌㄧㄤˋ)車(ㄔㄜ)子(˙ㄗ)，又(ㄧㄡˋ)開(ㄎㄞ)來(ㄌㄞˊ) {b} 輛(ㄌㄧㄤˋ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)輛(ㄌㄧㄤˋ)車(ㄔㄜ)子(˙ㄗ)？" },
  { kind: "zero", op: "-", pic: "🐟", pre: LEFT, unit: "條(ㄊㄧㄠˊ)魚(ㄩˊ)",
    q: "水(ㄕㄨㄟˇ)池(ㄔˊ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 條(ㄊㄧㄠˊ)魚(ㄩˊ)，都(ㄉㄡ)沒(ㄇㄟˊ)有(ㄧㄡˇ)游(ㄧㄡˊ)走(ㄗㄡˇ)，還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)條(ㄊㄧㄠˊ)魚(ㄩˊ)？",
    tip: "沒(ㄇㄟˊ)有(ㄧㄡˇ)游(ㄧㄡˊ)走(ㄗㄡˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)減(ㄐㄧㄢˇ) 0。" },
  { kind: "same", op: "-", pic: "🍓", pre: LEFT, unit: "顆(ㄎㄜ)草(ㄘㄠˇ)莓(ㄇㄟˊ)", q: SAME_Q,
    tip: "全(ㄑㄩㄢˊ)部(ㄅㄨˋ)吃(ㄔ)掉(ㄉㄧㄠˋ)，就(ㄐㄧㄡˋ)沒(ㄇㄟˊ)有(ㄧㄡˇ)了(˙ㄌㄜ)。" }
];
var WORD_INTRO = "聽(ㄊㄧㄥ)題(ㄊㄧˊ)目(ㄇㄨˋ)，想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)：要(ㄧㄠˋ)用(ㄩㄥˋ)加(ㄐㄧㄚ)法(ㄈㄚˇ)還(ㄏㄞˊ)是(ㄕˋ)減(ㄐㄧㄢˇ)法(ㄈㄚˇ)？";

/* 戳氣球遊戲 */
var POP_N = 6;                                  /* 一次玩幾題 */
var POP_INTRO = "照(ㄓㄠˋ)題(ㄊㄧˊ)目(ㄇㄨˋ)戳(ㄔㄨㄛ)破(ㄆㄛˋ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)，再(ㄗㄞˋ)算(ㄙㄨㄢˋ)算(ㄙㄨㄢˋ)看(ㄎㄢˋ)還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)！";
var POP_Q = "有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)，戳(ㄔㄨㄛ)破(ㄆㄛˋ) {b} 個(˙ㄍㄜ)。";
var POP_COUNT = "戳(ㄔㄨㄛ)破(ㄆㄛˋ)了(˙ㄌㄜ)";
var POP_ASK = "還(ㄏㄞˊ)剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)？";
var POP_UNIT = "個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)";

/* 算式配對（答案相同的減法） */
var EM_N = 5;
var EM_INTRO = "點(ㄉㄧㄢˇ)兩(ㄌㄧㄤˇ)張(ㄓㄤ)答(ㄉㄚˊ)案(ㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)的(˙ㄉㄜ)減(ㄐㄧㄢˇ)法(ㄈㄚˇ)算(ㄙㄨㄢˋ)式(ㄕˋ)，配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˊ)對(ㄉㄨㄟˋ)！";
var EM_Q = "哪(ㄋㄚˇ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)減(ㄐㄧㄢˇ)法(ㄈㄚˇ)算(ㄙㄨㄢˋ)式(ㄕˋ)的(˙ㄉㄜ)答(ㄉㄚˊ)案(ㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)？";
var EM_TRY = "不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)喔(ㄛ)！{e1} 和(ㄏㄢˋ) {e2}。";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 4 }],
  acts: [
    { id: "pic", name: "看(ㄎㄢˋ)圖(ㄊㄨˊ)寫(ㄒㄧㄝˇ)算(ㄙㄨㄢˋ)式(ㄕˋ)" },
    { id: "cmp", name: "比(ㄅㄧˇ)比(ㄅㄧˇ)看(ㄎㄢˋ)" },
    { id: "calc", name: "算(ㄙㄨㄢˋ)算(ㄙㄨㄢˋ)看(ㄎㄢˋ)" },
    { id: "word", name: "用(ㄩㄥˋ)算(ㄙㄨㄢˋ)式(ㄕˋ)記(ㄐㄧˋ)記(ㄐㄧˋ)看(ㄎㄢˋ)" },
    { id: "game", name: "戳(ㄔㄨㄛ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)" },
    { id: "eqMatch", name: "算(ㄙㄨㄢˋ)式(ㄕˋ)配(ㄆㄟˋ)對(ㄉㄨㄟˋ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-quiz" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-learn", page.has("seen", "take"));
  tabs.setDone("p-pic", page.isDone("pic"));
  tabs.setDone("p-cmp", page.has("seen", "cmp") && page.isDone("cmp"));
  tabs.setDone("p-calc", page.isDone("calc"));
  tabs.setDone("p-word", page.isDone("word"));
  tabs.setDone("p-game", page.isDone("game") && page.isDone("eqMatch"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 學一學看完一個：第一次得 1 顆星 */
function seen(key, el) { if (page.mark("seen", key)) { page.addStars(1, el); marks(); } }
/* 題目＋🔊 */
function sayRow(text) { return '<div class="g1-sayrow"><p>' + zy(text) + "</p>" + G1.sayBtn(text) + "</div>"; }

/* ---------------- 學一學 1：拿走（孩子自己用手指點，拿走幾個） ----------------
   點一個，那一個就畫上斜線；拿走的數量夠了，出現減法算式和讀法。 */
(function takeDemo() {
  var box = $("takeBox");
  function draw() {
    var t = G1M.pickOne(TAKE), q = G1M.genSub({ zero: false, same: false, minA: 3 });
    var map = { a: q.a, b: q.b, c: q.c, mw: t.mw, verb: t.verb }, done = 0;
    box.innerHTML = sayRow(fmt(t.q, map)) + sayRow("👉 " + fmt(TAKE_DO, map)) +
      '<div class="u8-count">' + zy(fmt(TAKE_COUNT, map)) + " <b>0</b> / " + q.b + "</div>" +
      '<div class="g1m-stage">' + G1M.things(t.e, q.a, { tap: true }) + '</div><div class="u8-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white u8-new">' + zy(G1M.T.change) + "</button></div>";
    box.querySelector(".u8-new").addEventListener("click", draw);
    G1.each(box.querySelectorAll("button.g1m-th"), function (b) {
      b.addEventListener("click", function () {
        if (done >= q.b || b.classList.contains("x")) return;
        b.classList.add("x"); b.disabled = true; done++;
        box.querySelector(".u8-count b").textContent = done;
        if (done < q.b) return;
        G1.each(box.querySelectorAll("button.g1m-th"), function (x) { x.disabled = true; if (!x.classList.contains("x")) x.classList.add("left"); });
        box.querySelector(".u8-out").innerHTML = G1M.eqShow(q) + sayRow(fmt(TAKE_AFTER, map));
        G1.beep(true);
        G1.say(G1M.readEq(q) + "。");
        seen("take", b);
      });
    });
  }
  draw();
})();

/* ---------------- 學一學：按一下就演給你看的卡片（比較、減 0、全部拿走） ----------------
   make() 每次回傳一個新的例子： { q 算式, text 題目, pic 圖, go 按鈕上的字, after 演完以後的一句話, run 按下去要做的事 } */
function learnCard(boxId, key, make) {
  var box = $(boxId);
  function draw() {
    var cur = make();
    box.innerHTML = sayRow(cur.text) + '<div class="g1m-stage">' + cur.pic + '</div><div class="u8-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u8-go">' + zy(cur.go) + "</button>" +
      '<button type="button" class="g1-btn g1-white u8-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var go = box.querySelector(".u8-go"), again = box.querySelector(".u8-new");
    go.addEventListener("click", function () {
      if (cur.run) cur.run(box);
      box.querySelector(".u8-out").innerHTML = G1M.eqShow(cur.q) + sayRow(cur.after);
      G1.say(G1M.readEq(cur.q) + "。");
      go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
      seen(key, go);
    });
    again.addEventListener("click", draw);
  }
  draw();
}

/* 比較：兩排一個對一個連起來，沒有連到的就是多的 */
learnCard("cmpBox", "cmp", function () {
  var t = G1M.pickOne(CMP), q = G1M.genSub({ zero: false, same: false, minA: 3 });
  var map = { a: q.a, b: q.b, c: q.c, mw: t.mw, big: t.n1, small: t.n2 };
  return {
    q: q, text: fmt(CMP_HAVE + CMP_MORE_Q, map), go: CMP_GO, after: fmt(CMP_AFTER, map),
    pic: G1M.compare(q.a, q.b, { e1: t.e1, e2: t.e2, lines: false, mark: false }),
    run: function (box) { box.querySelector(".g1m-stage").innerHTML = G1M.compare(q.a, q.b, { e1: t.e1, e2: t.e2, anim: true }); }
  };
});

/* 減 0：都沒有飛走 */
learnCard("zeroBox", "zero", function () {
  var q = G1M.genSub({ zero: true, minA: 2 });
  return { q: q, text: fmt(ZERO_Q, { a: q.a }), go: SEE_GO, after: fmt(ZERO_AFTER, { a: q.a }), pic: G1M.things("🐦", q.a) };
});

/* 全部拿走（同數相減）：全部畫上斜線 */
learnCard("sameBox", "same", function () {
  var q = G1M.genSub({ same: true, zero: false, minA: 2 });
  return {
    q: q, text: fmt(SAME_Q, { a: q.a }), go: EAT_GO, after: SAME_AFTER, pic: G1M.things("🍓", q.a),
    run: function (box) { G1.each(box.querySelectorAll(".g1m-th"), function (x, n) { setTimeout(function () { x.classList.add("x"); }, 120 * n); }); }
  };
});

/* ---------------- 看圖寫算式（拿走型：畫斜線的是拿走的） ---------------- */
function picItem(q, t) {
  return { a: q.a, b: q.b, op: "-", blank: ["a", "b", "c"], q: fmt(PIC_Q, { mw: t.mw }),
           pic: G1M.things(t.e, q.a, { cross: q.b }), ans: { pre: LEFT, unit: t.mw + t.name } };
}
/* n 題；withAll=true 的時候其中一題是「全部拿走」（剩下 0） */
function picItems(n, withAll) {
  var ts = G1.pick(TAKE, n), spec = [{ n: withAll ? n - 1 : n, op: "-", zero: false, same: false, minA: 3 }];
  if (withAll) spec.push({ n: 1, op: "-", same: true, zero: false, minA: 2 });
  return G1M.makeSet(spec).map(function (q, k) { return picItem(q, ts[k % ts.length]); });
}
G1M.drill("picBox", function () { return picItems(4, true); }, { page: page, id: "pic", ink: true, onDone: marks });   /* 用寫的，一題四格，所以只有 4 題 */

/* ---------------- 比比看（比較型：多幾個／少幾個） ----------------
   圖：兩排一個對一個連線，多的有黃色底。單數題問「多幾」，雙數題問「少幾」；算式都是「多的 － 少的」。 */
function cmpItem(q, t, less) {
  var flip = Math.random() < 0.5;                 /* 比較多的那一排有時候在上面、有時候在下面 */
  var map = { a: q.a, b: q.b, mw: t.mw, big: t.n1, small: t.n2 };
  return {
    a: q.a, b: q.b, op: "-", blank: ["a", "b", "c"],
    q: fmt(less ? CMP_LESS_Q : CMP_MORE_Q, map),
    pic: flip ? G1M.compare(q.b, q.a, { e1: t.e2, e2: t.e1, ghost: less }) : G1M.compare(q.a, q.b, { e1: t.e1, e2: t.e2, ghost: less }),
    ans: { pre: (less ? t.n2 + LESS : t.n1 + MORE), unit: t.mw }
  };
}
function cmpItems(n) {
  var ts = G1.pick(CMP, n);
  return G1M.makeSet([{ n: n, op: "-", zero: false, same: false, minA: 3 }]).map(function (q, k) { return cmpItem(q, ts[k % ts.length], k % 2 === 1); });
}
G1M.drill("cmpDrill", function () { return cmpItems(5); }, { page: page, id: "cmp", onDone: marks });

/* ---------------- 算算看 ----------------
   一輪 8 題：2 題減 0、2 題同數相減、2 題 10 減幾、2 題一般 */
G1M.drill("calcBox", function () {
  return G1M.makeSet([
    { n: 2, op: "-", zero: true, minA: 2 },
    { n: 2, op: "-", same: true, zero: false, minA: 2 },
    { n: 2, op: "-", from: 10, zero: false, same: false },
    { n: 2, op: "-", zero: false, same: false, max: 9, minA: 3 }
  ]);
}, { page: page, id: "calc", onDone: marks });

/* ---------------- 文字題（加加減減：符號也自己選） ---------------- */
/* 照 kind 抽數字（都在範圍內） */
function wordNums(kind) {
  if (kind === "add") return G1M.genAdd({ zero: false, minSum: 3 });
  if (kind === "zero") return G1M.genSub({ zero: true, minA: 2 });
  if (kind === "same") return G1M.genSub({ same: true, zero: false, minA: 2 });
  return G1M.genSub({ zero: false, same: false, minA: 3 });
}
function wordItem(kind) {
  var w = G1M.pickOne(WORD.filter(function (x) { return x.kind === kind; })), q = wordNums(kind);
  return { a: q.a, b: q.b, op: w.op, blank: ["a", "op", "b", "c"], q: fmt(w.q, { a: q.a, b: q.b }), autoSay: true,
           pic: '<span class="g1m-scene">' + w.pic + "</span>", ans: { pre: w.pre, unit: w.unit }, tip: w.tip };
}
/* kinds 是這一輪要出的種類；同一種出兩題的時候不要抽到同一個情境 */
function wordItems(kinds) {
  var out = [], used = {}, k, it, tries;
  for (k = 0; k < kinds.length; k++) {
    tries = 0;
    do { it = wordItem(kinds[k]); tries++; } while (used[it.pic + it.ans.unit] && tries < 20);
    used[it.pic + it.ans.unit] = 1;
    out.push(it);
  }
  return G1.shuffle(out);
}
G1M.drill("wordBox", function () {
  return wordItems(["take", "take", "cmp", "part", "add", Math.random() < 0.5 ? "zero" : "same"]);
}, { page: page, id: "word", ink: true, intro: WORD_INTRO, autoSay: true, onDone: marks });

/* ---------------- 遊戲：戳氣球（這個單元才有） ----------------
   畫面：a 個氣球。題目說「戳破 b 個」→ 用手指戳破 b 個（戳到數量夠了就不能再戳）→ 出現「a － b ＝ □」，填還剩下幾個。
   答對得 1 顆星；答錯不扣分，馬上顯示並念出正確的算式。不管對錯，剩下的氣球都會標上 1、2、3…，可以再數一次。 */
(function popGame() {
  var box = $("gameBox"), seq, i, right, cur, popped;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(POP_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="popStart">' + zy(G1.T.start) + "</button></div>";
    $("popStart").addEventListener("click", begin);
  }
  function begin() {
    seq = G1M.makeSet([{ n: POP_N - 1, op: "-", zero: false, same: false, minA: 4 }, { n: 1, op: "-", same: true, zero: false, minA: 3 }])
      .map(function (q) { return { q: q, ok: null }; });
    i = 0; right = 0;
    draw();
  }
  function draw() {
    cur = seq[i].q; popped = 0;
    var text = fmt(POP_Q, { a: cur.a, b: cur.b });
    box.innerHTML = G1.progHTML(seq, i) +
      '<div class="g1-qrow"><div class="g1-qt">' + zy(text) + "</div>" + G1.sayBtn(text, "念題目") + "</div>" +
      '<div class="u8-count">💥 ' + zy(POP_COUNT) + " <b>0</b> / " + cur.b + "</div>" +
      '<div class="g1m-stage">' + G1M.things("🎈", cur.a, { tap: true }) + "</div>" +
      '<div class="pop-ask g1-hidden"><div class="g1-qrow"><div class="g1-qt">' + zy(POP_ASK) + "</div>" + G1.sayBtn(POP_ASK, "念題目") + '</div><div class="pop-fill"></div></div>' +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      zy(i < seq.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll("button.g1m-th"), function (b) { b.addEventListener("click", function () { pop(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
    G1.say(text);
  }
  function pop(b) {
    if (popped >= cur.b || b.classList.contains("pop")) return;
    b.classList.add("pop"); b.disabled = true;
    b.querySelector("span").textContent = "💥";
    popped++;
    box.querySelector(".u8-count b").textContent = popped;
    if (popped < cur.b) return;
    G1.each(box.querySelectorAll("button.g1m-th"), function (x) { x.disabled = true; });        /* 數量夠了，不能再戳 */
    box.querySelector(".pop-ask").classList.remove("g1-hidden");
    G1M.fill(box.querySelector(".pop-fill"), { a: cur.a, b: cur.b, op: "-" }, { onDone: answered });
    G1M.reveal(box.querySelector(".g1m-fill"));
    G1.say(POP_ASK);
  }
  function answered(ok) {
    var fb = box.querySelector(".g1-fb"), read = G1M.readEq(cur), n = 0;
    var html = '<span class="g1m-fbeq">' + G1M.eqText(cur) + "</span><br>" + zy(G1M.T.ans + LEFT) + " " + cur.c + " " + zy(POP_UNIT);
    var say = read + "。答，剩下" + G1M.numSay(cur.c) + "個氣球。";
    seq[i].ok = ok;
    G1.each(box.querySelectorAll("button.g1m-th"), function (x) {                                /* 剩下的氣球標上 1、2、3… */
      if (x.classList.contains("pop")) return;
      n++; x.classList.add("left");
      var s = document.createElement("small"); s.textContent = n; x.appendChild(s);
    });
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, box.querySelector(".g1m-eq"));
      G1M.fb(fb, "good", zy(G1.T.right) + " " + html, say);
      G1.say(read + "。");
    } else {
      G1.beep(false);
      G1M.fb(fb, "try", zy(G1.T.answerIs) + " " + html, "答案是，" + say);
      G1.say("答案是，" + say);
    }
    box.querySelector(".g1-next").classList.remove("g1-hidden");
    G1M.reveal(box.querySelector(".g1-next"));
  }
  function finish() {
    page.addStars(1, box);
    page.finish("game", right, seq.length);
    G1.finishPanel(box, right, seq.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 遊戲：算式配對（減法，答案相同） ---------------- */
/* 配對卡只顯示算式本身，不印出答案（不改 G1M.eqText，回饋仍可用完整算式） */
function eqFace(q) { return q.a + " " + G1M.SYM[q.op] + " " + q.b; }
function pickEqMatchCards(n) {
  var by = {}, c, pool = G1M.poolSub({}), out = [], sums = [], pair;
  pool.forEach(function (q) {
    c = G1M.calc(q);
    if (!by[c]) by[c] = [];
    if (by[c].length < 4 && !by[c].some(function (x) { return x.a === q.a && x.b === q.b; })) by[c].push(q);
  });
  sums = G1M.shuffle(Object.keys(by).filter(function (key) { return by[key].length >= 2; })).slice(0, n);
  sums.forEach(function (key) {
    pair = G1M.shuffle(by[key]).slice(0, 2);
    out.push({ q: pair[0], c: +key, done: false }, { q: pair[1], c: +key, done: false });
  });
  return { cards: G1M.shuffle(out), n: sums.length };
}
(function eqMatchGame() {
  var box = $("eqMatchBox"), cards, first, right, made, missed, prog;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(EM_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="emStart">' + zy(G1.T.start) + "</button></div>";
    $("emStart").addEventListener("click", begin);
  }
  function begin() {
    var pack = pickEqMatchCards(EM_N);
    cards = pack.cards;
    first = -1; right = 0; made = 0; missed = false;
    prog = []; for (var k = 0; k < pack.n; k++) prog.push({ ok: null });
    box.innerHTML = '<div class="em-prog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(EM_Q) + "</div>" + G1.sayBtn(EM_Q, "念題目") + "</div>" +
      '<div class="em-cards">' + cards.map(function (c, k) {
        return '<button type="button" class="g1m-card em-card" data-k="' + k + '"><span class="g1m-fbeq">' + eqFace(c.q) + "</span></button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".em-card"), function (b) { b.addEventListener("click", function () { tap(+b.getAttribute("data-k")); }); });
    box.querySelector(".g1-next").addEventListener("click", finish);
    showProg();
  }
  function showProg() { box.querySelector(".em-prog").innerHTML = G1.progHTML(prog, made); }
  function btn(k) { return box.querySelector('.em-card[data-k="' + k + '"]'); }
  function tap(k) {
    var fb = box.querySelector(".g1-fb"), a, b, partner, j;
    if (cards[k].done) return;
    if (first < 0) { first = k; btn(k).classList.add("on"); G1M.fb(fb, ""); G1.say(G1M.readEq(cards[k].q) + "。"); return; }
    if (k === first) { btn(k).classList.remove("on"); first = -1; return; }
    a = cards[first]; b = cards[k];
    if (a.c === b.c && (a.q.a !== b.q.a || a.q.b !== b.q.b)) {
      a.done = b.done = true;
      [first, k].forEach(function (x) { var c = btn(x); c.classList.remove("on", "g1m-glow"); c.classList.add("ok"); c.disabled = true; });
      G1.beep(true);
      prog[made].ok = !missed;
      if (!missed) { right++; page.addStars(1, btn(k)); }
      made++; first = -1; missed = false;
      G1M.fb(fb, "good", "✅ " + '<span class="g1m-fbeq">' + G1M.eqText(a.q) + "</span>＝<span class=\"g1m-fbeq\">" + G1M.eqText(b.q) + "</span>", "答案都是" + G1M.numSay(a.c) + "。");
      G1.say("答案都是" + G1M.numSay(a.c) + "。");
      showProg();
      if (made === EM_N) { box.querySelector(".g1-next").classList.remove("g1-hidden"); G1M.reveal(box.querySelector(".g1-next")); }
    } else {
      missed = true;
      G1.beep(false);
      btn(k).classList.remove("try"); void btn(k).offsetWidth; btn(k).classList.add("try");
      partner = -1;
      for (j = 0; j < cards.length; j++) if (j !== first && !cards[j].done && cards[j].c === a.c && (cards[j].q.a !== a.q.a || cards[j].q.b !== a.q.b)) { partner = j; break; }
      if (partner >= 0) btn(partner).classList.add("g1m-glow");
      var html = fmt(EM_TRY, { e1: G1M.eqText(a.q), e2: G1M.eqText(b.q) });
      G1M.fb(fb, "try", "💡 " + zy(html), G1M.readEq(a.q) + "，" + G1M.readEq(b.q) + "。");
      G1.say(G1M.readEq(a.q) + "，" + G1M.readEq(b.q) + "。");
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("eqMatch", right, EM_N);
    G1.finishPanel(box, right, EM_N, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 小測驗 10 題 ----------------
   2 題看圖寫算式（拿走）、1 題比比看、4 題算算看（減 0、同數相減、10 減幾各 1 題）、3 題文字題（拿走、還有幾個沒…或比較、加法）。
   數字每次隨機，都在範圍內。 */
G1M.drill("quizBox", function () {
  var calc = G1M.makeSet([
    { n: 1, op: "-", zero: true, minA: 2 },
    { n: 1, op: "-", same: true, zero: false, minA: 2 },
    { n: 1, op: "-", from: 10, zero: false, same: false },
    { n: 1, op: "-", zero: false, same: false, max: 9, minA: 3 }
  ]);
  return picItems(2, false).concat(cmpItems(1), calc, wordItems(["take", Math.random() < 0.5 ? "part" : "cmp", "add"]));
}, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: marks });
marks();
})();
