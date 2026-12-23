/* ======================================================================
   一年級數學 第 7 單元「10 以內的加法」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（花片、數字鍵盤、算式填空、出題）。
   這是數學的範本單元；做其他單元的時候，照 ../README.md「怎麼加一個單元」的步驟複製。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 7）：
     兩個加數 0～10、和 ≤ 10、有加 0、只有橫式、沒有進位。
     題目的數字都是 G1M.makeSet／G1M.genAdd 抽的（只會抽到範圍內的），而且 G1M.fill 會再檢查一次。
   用詞照課本：「合起來」「一共」「全部」「共有」「又…」「再…」「現在有」「算式」「答：□ 顆…」（答要有量詞）。
   情境、句子、題目都是自己寫的（不照抄自修），不放人名。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$, zy = G1.zy;
var PAGE_ID = "math-u7";                    /* 紀錄存在 localStorage 的 g1:page:math-u7 */
var page = G1.page(PAGE_ID);

/* ---------------- 資料 ---------------- */

/* 把句子裡的 {a} {b} {c} {mw} 換掉 */
function fmt(s, map) { return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }

/* 兩種東西合起來（併加）：e1／e2 圖、n1／n2 名稱、mw 量詞（兩種東西的量詞要一樣）、all 合起來叫什麼 */
var JOIN = [
  { e1: "🌹", e2: "🌼", n1: "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", n2: "黃(ㄏㄨㄤˊ)花(ㄏㄨㄚ)", mw: "朵(ㄉㄨㄛˇ)", all: "花(ㄏㄨㄚ)" },
  { e1: "🍎", e2: "🍊", n1: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", n2: "橘(ㄐㄩˊ)子(˙ㄗ)", mw: "顆(ㄎㄜ)", all: "水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)" },
  { e1: "🐶", e2: "🐱", n1: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", n2: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", mw: "隻(ㄓ)", all: "動(ㄉㄨㄥˋ)物(ㄨˋ)" },
  { e1: "🚗", e2: "🚌", n1: "汽(ㄑㄧˋ)車(ㄔㄜ)", n2: "公(ㄍㄨㄥ)車(ㄔㄜ)", mw: "輛(ㄌㄧㄤˋ)", all: "車(ㄔㄜ)子(˙ㄗ)" },
  { e1: "⚽", e2: "🏀", n1: "足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", n2: "籃(ㄌㄢˊ)球(ㄑㄧㄡˊ)", mw: "顆(ㄎㄜ)", all: "球(ㄑㄧㄡˊ)" },
  { e1: "✏️", e2: "🖍️", n1: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", n2: "蠟(ㄌㄚˋ)筆(ㄅㄧˇ)", mw: "枝(ㄓ)", all: "筆(ㄅㄧˇ)" }
];
var JOIN_Q = "有(ㄧㄡˇ) {a} {mw}{n1}和(ㄏㄢˋ) {b} {mw}{n2}，合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ){mw}{all}？";
var JOIN_AFTER = "{a} {mw}和(ㄏㄢˋ) {b} {mw}，合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ) {c} {mw}。";
var JOIN_GO = "▶ 合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)";

/* 原來有，又來了（添加）：e 圖、q 題目、go 按鈕上的字、mw 量詞 */
var MORE = [
  { e: "🐦", mw: "隻(ㄓ)", go: "▶ 飛(ㄈㄟ)過(ㄍㄨㄛˋ)來(ㄌㄞˊ)",
    q: "樹(ㄕㄨˋ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)，又(ㄧㄡˋ)飛(ㄈㄟ)來(ㄌㄞˊ) {b} 隻(ㄓ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)？" },
  { e: "🚗", mw: "輛(ㄌㄧㄤˋ)", go: "▶ 開(ㄎㄞ)過(ㄍㄨㄛˋ)來(ㄌㄞˊ)",
    q: "停(ㄊㄧㄥˊ)車(ㄔㄜ)場(ㄔㄤˇ)有(ㄧㄡˇ) {a} 輛(ㄌㄧㄤˋ)車(ㄔㄜ)子(˙ㄗ)，又(ㄧㄡˋ)開(ㄎㄞ)來(ㄌㄞˊ) {b} 輛(ㄌㄧㄤˋ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)輛(ㄌㄧㄤˋ)車(ㄔㄜ)子(˙ㄗ)？" },
  { e: "🧒", mw: "個(˙ㄍㄜ)", go: "▶ 走(ㄗㄡˇ)過(ㄍㄨㄛˋ)來(ㄌㄞˊ)",
    q: "有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)在(ㄗㄞˋ)玩(ㄨㄢˊ)，又(ㄧㄡˋ)來(ㄌㄞˊ)了(˙ㄌㄜ) {b} 個(˙ㄍㄜ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)？" },
  { e: "🐟", mw: "條(ㄊㄧㄠˊ)", go: "▶ 放(ㄈㄤˋ)進(ㄐㄧㄣˋ)去(ㄑㄩˋ)",
    q: "魚(ㄩˊ)缸(ㄍㄤ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 條(ㄊㄧㄠˊ)魚(ㄩˊ)，又(ㄧㄡˋ)放(ㄈㄤˋ)進(ㄐㄧㄣˋ) {b} 條(ㄊㄧㄠˊ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)條(ㄊㄧㄠˊ)魚(ㄩˊ)？" }
];
var MORE_AFTER = "原(ㄩㄢˊ)來(ㄌㄞˊ)有(ㄧㄡˇ) {a} {mw}，又(ㄧㄡˋ)來(ㄌㄞˊ)了(˙ㄌㄜ) {b} {mw}，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ) {c} {mw}。";

/* 往上數 */
var ON_Q = "先(ㄒㄧㄢ)記(ㄐㄧˋ)住(ㄓㄨˋ) {a}，再(ㄗㄞˋ)往(ㄨㄤˇ)上(ㄕㄤˋ)數(ㄕㄨˇ) {b} 個(˙ㄍㄜ)。";
var ON_GO = "▶ 往(ㄨㄤˇ)上(ㄕㄤˋ)數(ㄕㄨˇ)";
var ON_AFTER = "從(ㄘㄨㄥˊ) {a} 往(ㄨㄤˇ)上(ㄕㄤˋ)數(ㄕㄨˇ)：{list}。";

/* 0 的加法：丟球（課本的記錄表：第一次丟進／第二次丟進／共丟進） */
var ZERO_Q = "第(ㄉㄧˋ)一(ㄧ)次(ㄘˋ)丟(ㄉㄧㄡ)進(ㄐㄧㄣˋ) {a} 顆(ㄎㄜ)球(ㄑㄧㄡˊ)，第(ㄉㄧˋ)二(ㄦˋ)次(ㄘˋ)丟(ㄉㄧㄡ)進(ㄐㄧㄣˋ) {b} 顆(ㄎㄜ)，共(ㄍㄨㄥˋ)丟(ㄉㄧㄡ)進(ㄐㄧㄣˋ)幾(ㄐㄧˇ)顆(ㄎㄜ)球(ㄑㄧㄡˊ)？";
var ZERO_AFTER = "沒(ㄇㄟˊ)有(ㄧㄡˇ)丟(ㄉㄧㄡ)進(ㄐㄧㄣˋ)，就(ㄐㄧㄡˋ)是(ㄕˋ) 0 顆(ㄎㄜ)。共(ㄍㄨㄥˋ)丟(ㄉㄧㄡ)進(ㄐㄧㄣˋ) {c} 顆(ㄎㄜ)。";
var ZERO_PIC_Q = "兩(ㄌㄧㄤˇ)盤(ㄆㄢˊ)合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ)顆(ㄎㄜ)草(ㄘㄠˇ)莓(ㄇㄟˊ)？";

/* 看圖寫算式的題目（課本的說法） */
var PIC_Q = "合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ)多(ㄉㄨㄛ)少(ㄕㄠˇ)？用(ㄩㄥˋ)算(ㄙㄨㄢˋ)式(ㄕˋ)記(ㄐㄧˋ)記(ㄐㄧˋ)看(ㄎㄢˋ)。";

/* 文字題（自己寫的情境）。kind："join" 併加（兩種東西合起來）、"more" 添加（原來有，又來了）、"zero" 有 0
   q 題目（{a} {b} 會換成數字）、pic 題目上面的小圖、unit「答：□ …」後面的字（一定要有量詞） */
var WORD = [
  { kind: "join", pic: "🍎🍊", unit: "顆(ㄎㄜ)水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)",
    q: "桌(ㄓㄨㄛ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)和(ㄏㄢˋ) {b} 顆(ㄎㄜ)橘(ㄐㄩˊ)子(˙ㄗ)，合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)有(ㄧㄡˇ)幾(ㄐㄧˇ)顆(ㄎㄜ)水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)？" },
  { kind: "join", pic: "🌹🌼", unit: "朵(ㄉㄨㄛˇ)花(ㄏㄨㄚ)",
    q: "花(ㄏㄨㄚ)瓶(ㄆㄧㄥˊ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 朵(ㄉㄨㄛˇ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)和(ㄏㄢˋ) {b} 朵(ㄉㄨㄛˇ)黃(ㄏㄨㄤˊ)花(ㄏㄨㄚ)，一(ㄧˊ)共(ㄍㄨㄥˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)朵(ㄉㄨㄛˇ)花(ㄏㄨㄚ)？" },
  { kind: "join", pic: "✏️🖍️", unit: "枝(ㄓ)筆(ㄅㄧˇ)",
    q: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)盒(ㄏㄜˊ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 枝(ㄓ)鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)和(ㄏㄢˋ) {b} 枝(ㄓ)蠟(ㄌㄚˋ)筆(ㄅㄧˇ)，全(ㄑㄩㄢˊ)部(ㄅㄨˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)枝(ㄓ)筆(ㄅㄧˇ)？" },
  { kind: "join", pic: "🐶🐱", unit: "隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)",
    q: "院(ㄩㄢˋ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 隻(ㄓ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)和(ㄏㄢˋ) {b} 隻(ㄓ)小(ㄒㄧㄠˇ)貓(ㄇㄠ)，共(ㄍㄨㄥˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)？" },
  { kind: "more", pic: "🐦🌳", unit: "隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)",
    q: "樹(ㄕㄨˋ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)，又(ㄧㄡˋ)飛(ㄈㄟ)來(ㄌㄞˊ) {b} 隻(ㄓ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)？" },
  { kind: "more", pic: "🍪🍽️", unit: "片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)",
    q: "盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ) {a} 片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)，再(ㄗㄞˋ)放(ㄈㄤˋ)上(ㄕㄤˋ) {b} 片(ㄆㄧㄢˋ)，盤(ㄆㄢˊ)子(˙ㄗ)裡(ㄌㄧˇ)共(ㄍㄨㄥˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)？" },
  { kind: "more", pic: "📚", unit: "本(ㄅㄣˇ)書(ㄕㄨ)",
    q: "書(ㄕㄨ)架(ㄐㄧㄚˋ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 本(ㄅㄣˇ)書(ㄕㄨ)，又(ㄧㄡˋ)放(ㄈㄤˋ)上(ㄕㄤˋ) {b} 本(ㄅㄣˇ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)本(ㄅㄣˇ)書(ㄕㄨ)？" },
  { kind: "more", pic: "🚌", unit: "個(˙ㄍㄜ)人(ㄖㄣˊ)",
    q: "公(ㄍㄨㄥ)車(ㄔㄜ)上(ㄕㄤˋ)有(ㄧㄡˇ) {a} 個(˙ㄍㄜ)人(ㄖㄣˊ)，又(ㄧㄡˋ)上(ㄕㄤˋ)來(ㄌㄞˊ) {b} 個(˙ㄍㄜ)人(ㄖㄣˊ)，現(ㄒㄧㄢˋ)在(ㄗㄞˋ)車(ㄔㄜ)上(ㄕㄤˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)？" },
  { kind: "zero", pic: "⚽🧺", unit: "顆(ㄎㄜ)球(ㄑㄧㄡˊ)", q: ZERO_Q }
];
var WORD_INTRO = "聽(ㄊㄧㄥ)題(ㄊㄧˊ)目(ㄇㄨˋ)，填(ㄊㄧㄢˊ)出(ㄔㄨ)算(ㄙㄨㄢˋ)式(ㄕˋ)和(ㄏㄢˋ)答(ㄉㄚˊ)案(ㄢˋ)。";

/* 湊 10 遊戲 */
var TEN_PAIRS = [[0, 10], [1, 9], [2, 8], [3, 7], [4, 6], [5, 5]];
var TEN_N = 5;                                  /* 一次玩幾對 */
var TEN_INTRO = "找(ㄓㄠˇ)出(ㄔㄨ)合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ) 10 的(˙ㄉㄜ)兩(ㄌㄧㄤˇ)張(ㄓㄤ)卡(ㄎㄚˇ)片(ㄆㄧㄢˋ)，點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)！";
var TEN_Q = "哪(ㄋㄚˇ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)數(ㄕㄨˋ)合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ) 10？";
var TEN_HINT = "💡 {a} 和(ㄏㄢˋ) {b} 合(ㄏㄜˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ) 10。";

/* 算式配對（答案相同的加法） */
var SS_N = 5;
var SS_INTRO = "點(ㄉㄧㄢˇ)兩(ㄌㄧㄤˇ)張(ㄓㄤ)答(ㄉㄚˊ)案(ㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)的(˙ㄉㄜ)算(ㄙㄨㄢˋ)式(ㄕˋ)，配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˊ)對(ㄉㄨㄟˋ)！";
var SS_Q = "哪(ㄋㄚˇ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)加(ㄐㄧㄚ)法(ㄈㄚˇ)算(ㄙㄨㄢˋ)式(ㄕˋ)的(˙ㄉㄜ)答(ㄉㄚˊ)案(ㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)？";
var SS_TRY = "不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)喔(ㄛ)！{e1} 和(ㄏㄢˋ) {e2}。";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 4 }],
  acts: [
    { id: "pic", name: "看(ㄎㄢˋ)圖(ㄊㄨˊ)寫(ㄒㄧㄝˇ)算(ㄙㄨㄢˋ)式(ㄕˋ)" },
    { id: "zero", name: "加(ㄐㄧㄚ) 0 練(ㄌㄧㄢˋ)習(ㄒㄧˊ)" },
    { id: "calc", name: "算(ㄙㄨㄢˋ)算(ㄙㄨㄢˋ)看(ㄎㄢˋ)" },
    { id: "word", name: "用(ㄩㄥˋ)算(ㄙㄨㄢˋ)式(ㄕˋ)記(ㄐㄧˋ)記(ㄐㄧˋ)看(ㄎㄢˋ)" },
    { id: "game", name: "湊(ㄘㄡˋ) 10 配(ㄆㄟˋ)對(ㄉㄨㄟˋ)" },
    { id: "sameSum", name: "算(ㄙㄨㄢˋ)式(ㄕˋ)配(ㄆㄟˋ)對(ㄉㄨㄟˋ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-quiz" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-learn", page.has("seen", "join") && page.has("seen", "more") && page.has("seen", "on"));
  tabs.setDone("p-pic", page.isDone("pic"));
  tabs.setDone("p-zero", page.has("seen", "zero") && page.isDone("zero"));
  tabs.setDone("p-calc", page.isDone("calc"));
  tabs.setDone("p-word", page.isDone("word"));
  tabs.setDone("p-game", page.isDone("game") && page.isDone("sameSum"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}

/* ---------------- 學一學：一張「按一下就演給你看」的卡片 ----------------
   make() 每次回傳一個新的例子：
     { a, b, text 題目（有注音）, pic 圖（HTML）, go 按鈕上的字, after 演完以後的一句話, run 按下去的時候要做的事（可以不寫） }
   第一次看完得 1 顆星（記在 marks.seen）。 */
function learnCard(boxId, key, make) {
  var box = $(boxId);
  function draw() {
    var cur = make(), q = { a: cur.a, b: cur.b, op: "+" };
    box.innerHTML = '<div class="g1-sayrow"><p>' + zy(cur.text) + "</p>" + G1.sayBtn(cur.text) + "</div>" +
      '<div class="g1m-stage">' + cur.pic + '</div><div class="u7-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u7-go">' + zy(cur.go) + '</button>' +
      '<button type="button" class="g1-btn g1-white u7-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var go = box.querySelector(".u7-go"), again = box.querySelector(".u7-new");
    go.addEventListener("click", function () {
      var pic = box.querySelector(".g1m-things,.g1m-dots");
      if (pic) { pic.classList.remove("g1m-wait"); pic.classList.add("g1m-joined"); pic.classList.remove("g1m-hidenum"); }
      if (cur.run) cur.run(box);
      box.querySelector(".u7-out").innerHTML = G1M.eqShow(q) + '<div class="g1-sayrow"><p>' + zy(cur.after) + "</p>" + G1.sayBtn(cur.after) + "</div>";
      G1.say(G1M.readEq(q) + "。");
      go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
      if (page.mark("seen", key)) { page.addStars(1, go); marks(); }
    });
    again.addEventListener("click", draw);
  }
  draw();
}

/* 合起來（併加） */
learnCard("joinBox", "join", function () {
  var t = G1M.pickOne(JOIN), q = G1M.genAdd({ zero: false, minSum: 3 });
  var map = { a: q.a, b: q.b, c: q.c, mw: t.mw, n1: t.n1, n2: t.n2, all: t.all };
  return { a: q.a, b: q.b, text: fmt(JOIN_Q, map), go: JOIN_GO, after: fmt(JOIN_AFTER, map),
           pic: G1M.things(t.e1, q.a, { n2: q.b, emoji2: t.e2, block: true, nums: true, hideNums: true }) };
});

/* 又來了（添加）：第二堆一開始藏起來，按了才進來 */
learnCard("moreBox", "more", function () {
  var t = G1M.pickOne(MORE), q = G1M.genAdd({ zero: false, minSum: 3 });
  var map = { a: q.a, b: q.b, c: q.c, mw: t.mw };
  return { a: q.a, b: q.b, text: fmt(t.q, map), go: t.go, after: fmt(MORE_AFTER, map),
           pic: G1M.things(t.e, q.a, { n2: q.b, block: true, nums: true, hideNums: true, cls: "g1m-wait" }) };
});

/* 往上數：第一堆只標總數，第二堆的數字一個一個出現 */
learnCard("onBox", "on", function () {
  var b = G1M.rand(1, 3), a = G1M.rand(4, 10 - b), list = [], k;
  for (k = 1; k <= b; k++) list.push(a + k);
  return {
    a: a, b: b, text: fmt(ON_Q, { a: a, b: b }), go: ON_GO, after: fmt(ON_AFTER, { a: a, list: list.join("、") }),
    pic: '<span class="u7-on"><span class="u7-first">' + G1M.dots(a, { block: true }) + "<b>" + a + "</b></span>" +
         G1M.dots(b, { color: "blue", nums: true, start: a + 1, hideNums: true, block: true }) + "</span>",
    run: function (box) {
      var cells = box.querySelectorAll(".g1m-hidenum .g1m-cell");
      G1.each(cells, function (c, n) {
        setTimeout(function () { c.querySelector("small").style.opacity = 1; c.classList.add("hop"); }, 350 * (n + 1));
      });
    }
  };
});

/* 0 的加法：丟球，有一次沒有丟進 */
learnCard("zeroBox", "zero", function () {
  var n = G1M.rand(1, 9), first = Math.random() < 0.5, a = first ? n : 0, b = first ? 0 : n;
  return { a: a, b: b, text: fmt(ZERO_Q, { a: a, b: b }), go: JOIN_GO, after: fmt(ZERO_AFTER, { c: n }),
           pic: G1M.things("⚽", a, { n2: b, block: true, nums: true, hideNums: true }) };
});

/* ---------------- 看圖寫算式 ---------------- */
function picItem(q, t) {
  return { a: q.a, b: q.b, op: "+", blank: ["a", "b", "c"], q: PIC_Q,
           pic: G1M.things(t.e1, q.a, { n2: q.b, emoji2: t.e2, block: true }) };
}
function picItems(n) {
  var ts = G1.pick(JOIN, n);
  return G1M.makeSet([{ n: n, zero: false, minSum: 3 }]).map(function (q, k) { return picItem(q, ts[k % ts.length]); });
}
G1M.drill("picBox", function () { return picItems(4); }, { page: page, id: "pic", ink: true, onDone: marks });   /* 用寫的，一題三格，所以只有 4 題 */

/* ---------------- 0 的加法練習 ----------------
   6 題都有 0：單數題看圖（兩個盤子，有一盤是空的）自己寫整個算式，雙數題只填答案。 */
G1M.drill("zeroDrill", function () {
  return G1M.makeSet([{ n: 6, zero: true }]).map(function (q, k) {
    if (k % 2) return { a: q.a, b: q.b, op: "+" };
    return { a: q.a, b: q.b, op: "+", blank: ["a", "b", "c"], q: ZERO_PIC_Q, pic: G1M.things("🍓", q.a, { n2: q.b, block: true }) };
  });
}, { page: page, id: "zero", onDone: marks });

/* ---------------- 算算看 ---------------- */
/* 同數相加的小卡：1＋1 到 5＋5，按了會用花片排給你看 */
(function sameCards() {
  var host = $("sameCards"), out = $("sameOut"), h = "", n;
  for (n = 1; n <= 5; n++) h += '<button type="button" class="g1m-card" data-n="' + n + '">' + n + " ＋ " + n + "</button>";
  host.innerHTML = h;
  host.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".g1m-card") : null;
    if (!b) return;
    var k = +b.getAttribute("data-n"), q = { a: k, b: k, op: "+" };
    G1.each(host.querySelectorAll(".g1m-card"), function (x) { x.classList.toggle("on", x === b); });
    out.innerHTML = '<div class="g1m-stage">' + G1M.dots(k, { n2: k, block: true, anim: true }) + "</div>" + G1M.eqShow(q);
    G1.say(G1M.readEq(q) + "。");
  });
})();
/* 一輪 8 題：1 題加 0、2 題同數相加、2 題和是 10、3 題一般 */
G1M.drill("calcBox", function () {
  return G1M.makeSet([
    { n: 1, zero: true },
    { n: 2, same: true, zero: false },
    { n: 2, sum: 10, zero: false, same: false },
    { n: 3, zero: false, same: false, maxSum: 9 }
  ]);
}, { page: page, id: "calc", onDone: marks });

/* ---------------- 文字題 ---------------- */
/* 抽 n 題：併加、添加輪流出；withZero=true 的時候最後一題換成有 0 的 */
function wordItems(n, withZero) {
  var join = G1.shuffle(WORD.filter(function (w) { return w.kind === "join"; }));
  var more = G1.shuffle(WORD.filter(function (w) { return w.kind === "more"; }));
  var zero = WORD.filter(function (w) { return w.kind === "zero"; });
  var nums = G1M.makeSet([{ n: n, zero: false, minSum: 3 }]), out = [], k, w, q;
  for (k = 0; k < n; k++) {
    w = k % 2 ? more[(k >> 1) % more.length] : join[(k >> 1) % join.length];
    q = nums[k];
    if (withZero && k === n - 1) { w = zero[0]; q = G1M.genAdd({ zero: true }); }
    out.push({ a: q.a, b: q.b, op: "+", blank: ["a", "b", "c"], q: fmt(w.q, { a: q.a, b: q.b }), autoSay: true,
               pic: '<span class="g1m-scene">' + w.pic + "</span>", ans: { unit: w.unit } });
  }
  return G1.shuffle(out);
}
G1M.drill("wordBox", function () { return wordItems(5, true); }, { page: page, id: "word", ink: true, intro: WORD_INTRO, autoSay: true, onDone: marks });

/* ---------------- 遊戲：湊 10 配對（這個單元才有） ----------------
   畫面：10 張數字卡（5 對，每一對合起來是 10）。點第一張，上面的 10 格長條會塗出那個數；再點另一張。
   配對：兩張卡片變綠色收起來，念出算式，得 1 顆星。
   配錯：不扣分，馬上說「3 和 7 合起來是 10」，正確的那張會亮起來；再點它一樣可以配對（這一對不給星）。 */
(function tenGame() {
  var box = $("gameBox"), cards, first, right, made, missed, prog;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(TEN_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="tenStart">' + zy(G1.T.start) + "</button></div>";
    $("tenStart").addEventListener("click", begin);
  }
  function begin() {
    cards = [];
    G1.pick(TEN_PAIRS, TEN_N).forEach(function (p) { cards.push({ n: p[0], done: false }, { n: p[1], done: false }); });
    cards = G1.shuffle(cards);
    first = -1; right = 0; made = 0; missed = false;
    prog = []; for (var k = 0; k < TEN_N; k++) prog.push({ ok: null });
    box.innerHTML = '<div class="ten-prog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(TEN_Q) + "</div>" + G1.sayBtn(TEN_Q, "念題目") + "</div>" +
      '<div class="ten-strip">' + G1M.strip(0) + '</div><div class="ten-cards">' + cards.map(function (c, k) {
        return '<button type="button" class="g1m-card" data-k="' + k + '">' + c.n + "</button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".g1m-card"), function (b) { b.addEventListener("click", function () { tap(+b.getAttribute("data-k")); }); });
    box.querySelector(".g1-next").addEventListener("click", finish);
    showProg();
  }
  function showProg() { box.querySelector(".ten-prog").innerHTML = G1.progHTML(prog, made); }
  function btn(k) { return box.querySelector('.g1m-card[data-k="' + k + '"]'); }
  function strip(a, b) { box.querySelector(".ten-strip").innerHTML = G1M.strip(a, b); }
  function tap(k) {
    var fb = box.querySelector(".g1-fb"), a, b, q, partner, j;
    if (cards[k].done) return;
    if (first < 0) {                                    /* 第一張 */
      first = k; btn(k).classList.add("on");
      strip(cards[k].n); G1M.fb(fb, "");
      return;
    }
    if (k === first) { btn(k).classList.remove("on"); first = -1; strip(0); return; }     /* 再點一次：放下 */
    a = cards[first].n; b = cards[k].n;
    if (a + b === 10) {
      q = { a: a, b: b, op: "+" };
      cards[first].done = cards[k].done = true;
      [first, k].forEach(function (x) { var c = btn(x); c.classList.remove("on", "g1m-glow"); c.classList.add("ok"); c.disabled = true; });
      strip(a, b);
      G1.beep(true);
      prog[made].ok = !missed;
      if (!missed) { right++; page.addStars(1, btn(k)); }
      made++; first = -1; missed = false;
      G1M.fb(fb, "good", "✅ " + '<span class="g1m-fbeq">' + G1M.eqText(q) + "</span>", G1M.readEq(q) + "。");
      G1.say(G1M.readEq(q) + "。");
      showProg();
      if (made === TEN_N) { box.querySelector(".g1-next").classList.remove("g1-hidden"); G1M.reveal(box.querySelector(".g1-next")); }
    } else {
      missed = true;
      G1.beep(false);
      btn(k).classList.remove("try"); void btn(k).offsetWidth; btn(k).classList.add("try");
      partner = -1;
      for (j = 0; j < cards.length; j++) if (j !== first && !cards[j].done && cards[j].n === 10 - a) { partner = j; break; }
      if (partner >= 0) btn(partner).classList.add("g1m-glow");                           /* 正確的那張亮起來 */
      G1M.fb(fb, "try", zy(fmt(TEN_HINT, { a: a, b: 10 - a })), G1M.numSay(a) + "和" + G1M.numSay(10 - a) + "合起來是十。");
      G1.say(G1M.numSay(a) + "和" + G1M.numSay(10 - a) + "合起來是十。");
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("game", right, TEN_N);
    G1.finishPanel(box, right, TEN_N, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 遊戲：算式配對（答案相同） ---------------- */
/* 配對卡只顯示算式本身，不印出答案（不改 G1M.eqText，回饋仍可用完整算式） */
function eqFace(q) { return q.a + " " + G1M.SYM[q.op] + " " + q.b; }
function pickSameSumCards(n) {
  var by = {}, c, pool = G1M.poolAdd({}), out = [], sums = [], k, pair;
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
(function sameSumGame() {
  var box = $("sameSumBox"), cards, first, right, made, missed, prog;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(SS_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="ssStart">' + zy(G1.T.start) + "</button></div>";
    $("ssStart").addEventListener("click", begin);
  }
  function begin() {
    var pack = pickSameSumCards(SS_N);
    cards = pack.cards;
    first = -1; right = 0; made = 0; missed = false;
    prog = []; for (var k = 0; k < pack.n; k++) prog.push({ ok: null });
    box.innerHTML = '<div class="ss-prog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(SS_Q) + "</div>" + G1.sayBtn(SS_Q, "念題目") + "</div>" +
      '<div class="ss-cards">' + cards.map(function (c, k) {
        return '<button type="button" class="g1m-card ss-card" data-k="' + k + '"><span class="g1m-fbeq">' + eqFace(c.q) + "</span></button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".ss-card"), function (b) { b.addEventListener("click", function () { tap(+b.getAttribute("data-k")); }); });
    box.querySelector(".g1-next").addEventListener("click", finish);
    showProg();
  }
  function showProg() { box.querySelector(".ss-prog").innerHTML = G1.progHTML(prog, made); }
  function btn(k) { return box.querySelector('.ss-card[data-k="' + k + '"]'); }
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
      if (made === SS_N) { box.querySelector(".g1-next").classList.remove("g1-hidden"); G1M.reveal(box.querySelector(".g1-next")); }
    } else {
      missed = true;
      G1.beep(false);
      btn(k).classList.remove("try"); void btn(k).offsetWidth; btn(k).classList.add("try");
      partner = -1;
      for (j = 0; j < cards.length; j++) if (j !== first && !cards[j].done && cards[j].c === a.c && (cards[j].q.a !== a.q.a || cards[j].q.b !== a.q.b)) { partner = j; break; }
      if (partner >= 0) btn(partner).classList.add("g1m-glow");
      var html = fmt(SS_TRY, { e1: G1M.eqText(a.q), e2: G1M.eqText(b.q) });
      G1M.fb(fb, "try", "💡 " + zy(html), G1M.readEq(a.q) + "，" + G1M.readEq(b.q) + "。");
      G1.say(G1M.readEq(a.q) + "，" + G1M.readEq(b.q) + "。");
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("sameSum", right, SS_N);
    G1.finishPanel(box, right, SS_N, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 小測驗 10 題 ----------------
   3 題看圖寫算式、5 題算算看（加 0、同數相加、和是 10 各 1 題）、2 題文字題。數字每次隨機，都在範圍內。 */
G1M.drill("quizBox", function () {
  var calc = G1M.makeSet([
    { n: 1, zero: true },
    { n: 1, same: true, zero: false },
    { n: 1, sum: 10, zero: false, same: false },
    { n: 2, zero: false, same: false, maxSum: 9 }
  ]).map(function (q) { return { a: q.a, b: q.b, op: "+" }; });
  return picItems(3).concat(calc, wordItems(2, false));
}, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: marks });
marks();
})();
