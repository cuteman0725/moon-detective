/* ======================================================================
   一年級數學 第 2 單元「比長短」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（回饋框、小工具）。
   做法和第 3 單元（../unit3/）一樣：「一輪題目」（round）那一段是同一段，多了「點圖上的一個」（ANS.pick）。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 2）：
     **不用數字量長度、沒有單位**（沒有公分、沒有「幾格長」）；一次比 2～3 個（兩個用「比較…」，三個用「最…」）；
     長短、高矮、厚薄；一端對齊才能比；直線和曲線（彎彎的要拉直再比）。
     相等的情況只出「一樣長」（課本只確認有這個說法；沒有「一樣高」「一樣厚」）。
     長度都是下面「出題」那一段抽的：短的不超過長的 82%（看得出來），最短的不小於最長的四成（不會差太多）；
     檔案中間把出題的函式交給 node 測試用。
   用詞照課本：「比較長／比較短」「最長／最短」「一樣長」「比較高／比較矮」「最高／最矮」「比較厚／比較薄」「最厚／最薄」
             「對齊一端再比」「拉直」「站直」「像這樣直直的線，叫作直線」「像這樣彎曲的線，叫作曲線」「起點」「終點」「最近」「最遠」「從高到矮」。
   圖都是這裡畫的行內 SVG（鉛筆、吸管、彩帶、繩子、樹、大樓、小朋友、書、蛋糕、三明治、線、路）；
   顏色只是裝飾，答案都用「上面／中間／下面」「左邊／中間／右邊」說，不靠顏色。題目是自己寫的（不照抄自修），不放人名。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
var PAGE_ID = "math-u2";                    /* 紀錄存在 localStorage 的 g1:page:math-u2 */

/* ---------------- 資料 ---------------- */

function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
function sayOf(t) { return G1.plain(t); }

/* 位置的說法：橫著放的東西一排一排往下排（上面、中間、下面）；直立的、平放的東西左右排（左邊、中間、右邊） */
var POS_V = { 2: ["上(ㄕㄤˋ)面(ㄇㄧㄢˋ)", "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)"],
              3: ["上(ㄕㄤˋ)面(ㄇㄧㄢˋ)", "中(ㄓㄨㄥ)間(ㄐㄧㄢ)", "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)"] };
var POS_H = { 2: ["左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)"],
              3: ["左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "中(ㄓㄨㄥ)間(ㄐㄧㄢ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)"] };

/* 問法：dim 比什麼（len 長短、tall 高矮、thick 厚薄）；max2／min2 是兩個東西的「比較…」，max3／min3 是三個東西的「最…」 */
var WHAT = {
  len:   { max2: "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)", min2: "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)短(ㄉㄨㄢˇ)", max3: "最(ㄗㄨㄟˋ)長(ㄔㄤˊ)", min3: "最(ㄗㄨㄟˋ)短(ㄉㄨㄢˇ)" },
  tall:  { max2: "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)高(ㄍㄠ)", min2: "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)矮(ㄞˇ)", max3: "最(ㄗㄨㄟˋ)高(ㄍㄠ)", min3: "最(ㄗㄨㄟˋ)矮(ㄞˇ)" },
  thick: { max2: "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)厚(ㄏㄡˋ)", min2: "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)薄(ㄅㄛˊ)", max3: "最(ㄗㄨㄟˋ)厚(ㄏㄡˋ)", min3: "最(ㄗㄨㄟˋ)薄(ㄅㄛˊ)" }
};
/* 東西：name 名稱、which「哪一枝」（「一」的變調跟著量詞）、two「兩枝」 */
var THINGS = {
  pencil:   { dim: "len", name: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", which: "哪(ㄋㄚˇ)一(ㄧˋ)枝(ㄓ)", two: "兩(ㄌㄧㄤˇ)枝(ㄓ)" },
  straw:    { dim: "len", name: "吸(ㄒㄧ)管(ㄍㄨㄢˇ)", which: "哪(ㄋㄚˇ)一(ㄧˋ)枝(ㄓ)", two: "兩(ㄌㄧㄤˇ)枝(ㄓ)" },
  ribbon:   { dim: "len", name: "彩(ㄘㄞˇ)帶(ㄉㄞˋ)", which: "哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)", two: "兩(ㄌㄧㄤˇ)條(ㄊㄧㄠˊ)" },
  rope:     { dim: "len", name: "繩(ㄕㄥˊ)子(˙ㄗ)", which: "哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)", two: "兩(ㄌㄧㄤˇ)條(ㄊㄧㄠˊ)" },
  tree:     { dim: "tall", name: "樹(ㄕㄨˋ)", which: "哪(ㄋㄚˇ)一(ㄧˋ)棵(ㄎㄜ)" },
  building: { dim: "tall", name: "大(ㄉㄚˋ)樓(ㄌㄡˊ)", which: "哪(ㄋㄚˇ)一(ㄧˊ)棟(ㄉㄨㄥˋ)" },
  kid:      { dim: "tall", name: "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)" },
  book:     { dim: "thick", name: "書(ㄕㄨ)", which: "哪(ㄋㄚˇ)一(ㄧˋ)本(ㄅㄣˇ)" },
  cake:     { dim: "thick", name: "蛋(ㄉㄢˋ)糕(ㄍㄠ)", which: "哪(ㄋㄚˇ)一(ㄧˊ)塊(ㄎㄨㄞˋ)" },
  sandwich: { dim: "thick", name: "三(ㄙㄢ)明(ㄇㄧㄥˊ)治(ㄓˋ)", which: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)" }
};
var LEN_THINGS = ["pencil", "straw", "ribbon", "rope"], TALL_THINGS = ["tree", "building", "kid"], THICK_THINGS = ["book", "cake", "sandwich"];

var TAP = "點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)。";
var Q_WHICH = "{which}{name}{what}？" + TAP;
var Q_WHO = "誰(ㄕㄟˊ){what}？" + TAP;
var FB_POS = "{pos}的(˙ㄉㄜ){name}{what}。";
var ALIGN_FIRST = "把(ㄅㄚˇ)一(ㄧˋ)端(ㄉㄨㄢ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)再(ㄗㄞˋ)比(ㄅㄧˇ)，";
var SAME = "一(ㄧˊ)樣(ㄧㄤˋ)長(ㄔㄤˊ)";
var FB_SAME = "{two}{name}一(ㄧˊ)樣(ㄧㄤˋ)長(ㄔㄤˊ)。";
var ALIGN_BTN = "↔ 對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)一(ㄧˋ)端(ㄉㄨㄢ)";
var Q_MID = "把(ㄅㄚˇ)最(ㄗㄨㄟˋ)厚(ㄏㄡˋ)的(˙ㄉㄜ)和(ㄏㄢˋ)最(ㄗㄨㄟˋ)薄(ㄅㄛˊ)的(˙ㄉㄜ)書(ㄕㄨ)拿(ㄋㄚˊ)走(ㄗㄡˇ)，剩(ㄕㄥˋ)下(ㄒㄧㄚˋ)哪(ㄋㄚˇ)一(ㄧˋ)本(ㄅㄣˇ)？" + TAP;
var FB_MID = "{a}的(˙ㄉㄜ)書(ㄕㄨ)最(ㄗㄨㄟˋ)厚(ㄏㄡˋ)，{b}的(˙ㄉㄜ)書(ㄕㄨ)最(ㄗㄨㄟˋ)薄(ㄅㄛˊ)，剩(ㄕㄥˋ)下(ㄒㄧㄚˋ){pos}的(˙ㄉㄜ)書(ㄕㄨ)。";

/* 可以比嗎？ */
var CAN = "可(ㄎㄜˇ)以(ㄧˇ)", CANNOT = "不(ㄅㄨˋ)可(ㄎㄜˇ)以(ㄧˇ)";
var Q_CAN_LEN = "這(ㄓㄜˋ)樣(ㄧㄤˋ)可(ㄎㄜˇ)以(ㄧˇ)比(ㄅㄧˇ)長(ㄔㄤˊ)短(ㄉㄨㄢˇ)嗎(˙ㄇㄚ)？";
var Q_CAN_TALL = "這(ㄓㄜˋ)樣(ㄧㄤˋ)可(ㄎㄜˇ)以(ㄧˇ)比(ㄅㄧˇ)高(ㄍㄠ)矮(ㄞˇ)嗎(˙ㄇㄚ)？";
var FB_CAN = {
  ok:   CAN + "。一(ㄧˋ)端(ㄉㄨㄢ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)了(˙ㄌㄜ)，可(ㄎㄜˇ)以(ㄧˇ)比(ㄅㄧˇ)。",
  off:  CANNOT + "。沒(ㄇㄟˊ)有(ㄧㄡˇ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)，要(ㄧㄠˋ)先(ㄒㄧㄢ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)一(ㄧˋ)端(ㄉㄨㄢ)再(ㄗㄞˋ)比(ㄅㄧˇ)。",
  hid:  CANNOT + "。有(ㄧㄡˇ)一(ㄧˋ)端(ㄉㄨㄢ)被(ㄅㄟˋ)擋(ㄉㄤˇ)住(ㄓㄨˋ)了(˙ㄌㄜ)，看(ㄎㄢˋ)不(ㄅㄨˊ)到(ㄉㄠˋ)。",
  tok:  CAN + "。都(ㄉㄡ)站(ㄓㄢˋ)直(ㄓˊ)，也(ㄧㄝˇ)都(ㄉㄡ)站(ㄓㄢˋ)在(ㄗㄞˋ)地(ㄉㄧˋ)上(ㄕㄤˋ)，可(ㄎㄜˇ)以(ㄧˇ)比(ㄅㄧˇ)。",
  box:  CANNOT + "。有(ㄧㄡˇ)人(ㄖㄣˊ)站(ㄓㄢˋ)在(ㄗㄞˋ)箱(ㄒㄧㄤ)子(˙ㄗ)上(ㄕㄤˋ)，要(ㄧㄠˋ)都(ㄉㄡ)站(ㄓㄢˋ)在(ㄗㄞˋ)地(ㄉㄧˋ)上(ㄕㄤˋ)再(ㄗㄞˋ)比(ㄅㄧˇ)。",
  bend: CANNOT + "。有(ㄧㄡˇ)人(ㄖㄣˊ)沒(ㄇㄟˊ)有(ㄧㄡˇ)站(ㄓㄢˋ)直(ㄓˊ)，要(ㄧㄠˋ)站(ㄓㄢˋ)直(ㄓˊ)再(ㄗㄞˋ)比(ㄅㄧˇ)。"
};

/* 直線和曲線 */
var STRAIGHT = "直(ㄓˊ)線(ㄒㄧㄢˋ)", CURVE = "曲(ㄑㄩ)線(ㄒㄧㄢˋ)";
var DEF_STRAIGHT = "像(ㄒㄧㄤˋ)這(ㄓㄜˋ)樣(ㄧㄤˋ)直(ㄓˊ)直(ㄓˊ)的(˙ㄉㄜ)線(ㄒㄧㄢˋ)，叫(ㄐㄧㄠˋ)作(ㄗㄨㄛˋ)直(ㄓˊ)線(ㄒㄧㄢˋ)。";
var DEF_CURVE = "像(ㄒㄧㄤˋ)這(ㄓㄜˋ)樣(ㄧㄤˋ)彎(ㄨㄢ)曲(ㄑㄩ)的(˙ㄉㄜ)線(ㄒㄧㄢˋ)，叫(ㄐㄧㄠˋ)作(ㄗㄨㄛˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)。";
var Q_IS = "這(ㄓㄜˋ)條(ㄊㄧㄠˊ)線(ㄒㄧㄢˋ)是(ㄕˋ)直(ㄓˊ)線(ㄒㄧㄢˋ)，還(ㄏㄞˊ)是(ㄕˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)？";
var FB_IS = { s: STRAIGHT + "。直(ㄓˊ)直(ㄓˊ)的(˙ㄉㄜ)線(ㄒㄧㄢˋ)，叫(ㄐㄧㄠˋ)作(ㄗㄨㄛˋ)直(ㄓˊ)線(ㄒㄧㄢˋ)。",
              c: CURVE + "。彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)線(ㄒㄧㄢˋ)，叫(ㄐㄧㄠˋ)作(ㄗㄨㄛˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)。" };
var Q_FIND = { s: "哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)是(ㄕˋ)直(ㄓˊ)線(ㄒㄧㄢˋ)？" + TAP, c: "哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)是(ㄕˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)？" + TAP };
var FB_FIND = { s: "{pos}那(ㄋㄚˋ)一(ㄧˋ)條(ㄊㄧㄠˊ)直(ㄓˊ)直(ㄓˊ)的(˙ㄉㄜ)，是(ㄕˋ)直(ㄓˊ)線(ㄒㄧㄢˋ)。",
                c: "{pos}那(ㄋㄚˋ)一(ㄧˋ)條(ㄊㄧㄠˊ)彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)，是(ㄕˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)。" };
var Q_ROPE = "哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)繩(ㄕㄥˊ)子(˙ㄗ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)？可(ㄎㄜˇ)以(ㄧˇ)先(ㄒㄧㄢ)拉(ㄌㄚ)直(ㄓˊ)再(ㄗㄞˋ)比(ㄅㄧˇ)。";
var FB_ROPE = "把(ㄅㄚˇ)彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)繩(ㄕㄥˊ)子(˙ㄗ)拉(ㄌㄚ)直(ㄓˊ)再(ㄗㄞˋ)比(ㄅㄧˇ)，{pos}的(˙ㄉㄜ)繩(ㄕㄥˊ)子(˙ㄗ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)。";
var PULL_BTN = "↔ 拉(ㄌㄚ)直(ㄓˊ)";
var ROAD_ENDS = ["🚩起(ㄑㄧˇ)點(ㄉㄧㄢˇ)", "終(ㄓㄨㄥ)點(ㄉㄧㄢˇ)🏁"];
var Q_ROAD = { near: "從(ㄘㄨㄥˊ)起(ㄑㄧˇ)點(ㄉㄧㄢˇ)到(ㄉㄠˋ)終(ㄓㄨㄥ)點(ㄉㄧㄢˇ)，哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)路(ㄌㄨˋ)最(ㄗㄨㄟˋ)近(ㄐㄧㄣˋ)？" + TAP,
               far: "從(ㄘㄨㄥˊ)起(ㄑㄧˇ)點(ㄉㄧㄢˇ)到(ㄉㄠˋ)終(ㄓㄨㄥ)點(ㄉㄧㄢˇ)，哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)路(ㄌㄨˋ)最(ㄗㄨㄟˋ)遠(ㄩㄢˇ)？" + TAP };
var FB_ROAD = { near: "{pos}那(ㄋㄚˋ)一(ㄧˋ)條(ㄊㄧㄠˊ)路(ㄌㄨˋ)直(ㄓˊ)直(ㄓˊ)的(˙ㄉㄜ)，最(ㄗㄨㄟˋ)近(ㄐㄧㄣˋ)。",
                far: "把(ㄅㄚˇ)路(ㄌㄨˋ)拉(ㄌㄚ)直(ㄓˊ)比(ㄅㄧˇ)比(ㄅㄧˇ)看(ㄎㄢˋ)，{pos}那(ㄋㄚˋ)一(ㄧˋ)條(ㄊㄧㄠˊ)路(ㄌㄨˋ)最(ㄗㄨㄟˋ)長(ㄔㄤˊ)，所(ㄙㄨㄛˇ)以(ㄧˇ)最(ㄗㄨㄟˋ)遠(ㄩㄢˇ)。" };

/* 學一學 */
var LEARN_ALIGN_Q = "哪(ㄋㄚˇ)一(ㄧˋ)枝(ㄓ)鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)？先(ㄒㄧㄢ)把(ㄅㄚˇ)一(ㄧˋ)端(ㄉㄨㄢ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)，再(ㄗㄞˋ)比(ㄅㄧˇ)另(ㄌㄧㄥˋ)一(ㄧˋ)端(ㄉㄨㄢ)。";
var LEARN_ALIGN_GO = "▶ 對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)一(ㄧˋ)端(ㄉㄨㄢ)";
var LEARN_ALIGN_AFTER = "一(ㄧˋ)端(ㄉㄨㄢ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)了(˙ㄌㄜ)！{a}的(˙ㄉㄜ)鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)，{b}的(˙ㄉㄜ)鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)短(ㄉㄨㄢˇ)。";
var LEARN_STAND_Q = "誰(ㄕㄟˊ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)高(ㄍㄠ)？有(ㄧㄡˇ)人(ㄖㄣˊ)站(ㄓㄢˋ)在(ㄗㄞˋ)箱(ㄒㄧㄤ)子(˙ㄗ)上(ㄕㄤˋ)，這(ㄓㄜˋ)樣(ㄧㄤˋ)不(ㄅㄨˋ)可(ㄎㄜˇ)以(ㄧˇ)比(ㄅㄧˇ)。";
var LEARN_STAND_GO = "▶ 都(ㄉㄡ)站(ㄓㄢˋ)在(ㄗㄞˋ)地(ㄉㄧˋ)上(ㄕㄤˋ)";
var LEARN_STAND_AFTER = "都(ㄉㄡ)站(ㄓㄢˋ)直(ㄓˊ)，也(ㄧㄝˇ)都(ㄉㄡ)站(ㄓㄢˋ)在(ㄗㄞˋ)地(ㄉㄧˋ)上(ㄕㄤˋ)了(˙ㄌㄜ)！{a}的(˙ㄉㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)高(ㄍㄠ)，{b}的(˙ㄉㄜ)小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)矮(ㄞˇ)。";
var LEARN_FLAT_Q = "哪(ㄋㄚˇ)一(ㄧˋ)本(ㄅㄣˇ)書(ㄕㄨ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)厚(ㄏㄡˋ)？一(ㄧˋ)本(ㄅㄣˇ)放(ㄈㄤˋ)在(ㄗㄞˋ)箱(ㄒㄧㄤ)子(˙ㄗ)上(ㄕㄤˋ)，不(ㄅㄨˋ)好(ㄏㄠˇ)比(ㄅㄧˇ)。";
var LEARN_FLAT_GO = "▶ 平(ㄆㄧㄥˊ)放(ㄈㄤˋ)在(ㄗㄞˋ)桌(ㄓㄨㄛ)上(ㄕㄤˋ)";
var LEARN_FLAT_AFTER = "都(ㄉㄡ)平(ㄆㄧㄥˊ)放(ㄈㄤˋ)在(ㄗㄞˋ)桌(ㄓㄨㄛ)上(ㄕㄤˋ)了(˙ㄌㄜ)！{a}的(˙ㄉㄜ)書(ㄕㄨ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)厚(ㄏㄡˋ)，{b}的(˙ㄉㄜ)書(ㄕㄨ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)薄(ㄅㄛˊ)。";
var LEARN_ROPE_Q = "哪(ㄋㄚˇ)一(ㄧˋ)條(ㄊㄧㄠˊ)繩(ㄕㄥˊ)子(˙ㄗ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)？彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)繩(ㄕㄥˊ)子(˙ㄗ)，要(ㄧㄠˋ)先(ㄒㄧㄢ)拉(ㄌㄚ)直(ㄓˊ)再(ㄗㄞˋ)比(ㄅㄧˇ)。";
var LEARN_ROPE_GO = "▶ 拉(ㄌㄚ)直(ㄓˊ)";
var LEARN_ROPE_AFTER = "拉(ㄌㄚ)直(ㄓˊ)了(˙ㄌㄜ)！{a}的(˙ㄉㄜ)繩(ㄕㄥˊ)子(˙ㄗ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)，{b}的(˙ㄉㄜ)繩(ㄕㄥˊ)子(˙ㄗ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)短(ㄉㄨㄢˇ)。";

/* 遊戲：照順序點 */
var GAME_INTRO = "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)：從(ㄘㄨㄥˊ)短(ㄉㄨㄢˇ)到(ㄉㄠˋ)長(ㄔㄤˊ)、從(ㄘㄨㄥˊ)高(ㄍㄠ)到(ㄉㄠˋ)矮(ㄞˇ)，排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)！";
var GAME_Q = {
  len_asc:   "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)：從(ㄘㄨㄥˊ)短(ㄉㄨㄢˇ)到(ㄉㄠˋ)長(ㄔㄤˊ)。",
  len_desc:  "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)：從(ㄘㄨㄥˊ)長(ㄔㄤˊ)到(ㄉㄠˋ)短(ㄉㄨㄢˇ)。",
  tall_asc:  "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)：從(ㄘㄨㄥˊ)矮(ㄞˇ)到(ㄉㄠˋ)高(ㄍㄠ)。",
  tall_desc: "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)：從(ㄘㄨㄥˊ)高(ㄍㄠ)到(ㄉㄠˋ)矮(ㄞˇ)。"
};
var GAME_NOTE = "沒(ㄇㄟˊ)有(ㄧㄡˇ)對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)，可(ㄎㄜˇ)以(ㄧˇ)先(ㄒㄧㄢ)按(ㄢˋ)「對(ㄉㄨㄟˋ)齊(ㄑㄧˊ)一(ㄧˋ)端(ㄉㄨㄢ)」。";
var GAME_HINT = "先(ㄒㄧㄢ)點(ㄉㄧㄢˇ)亮(ㄌㄧㄤˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)。";
var GAME_OK = "排(ㄆㄞˊ)好(ㄏㄠˇ)了(˙ㄌㄜ)！";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 5 }],
  acts: [
    { id: "can", name: "可(ㄎㄜˇ)以(ㄧˇ)比(ㄅㄧˇ)嗎(˙ㄇㄚ)" },
    { id: "len", name: "比(ㄅㄧˇ)長(ㄔㄤˊ)短(ㄉㄨㄢˇ)" },
    { id: "tall", name: "比(ㄅㄧˇ)高(ㄍㄠ)矮(ㄞˇ)" },
    { id: "thick", name: "比(ㄅㄧˇ)厚(ㄏㄡˋ)薄(ㄅㄛˊ)" },
    { id: "line", name: "直(ㄓˊ)線(ㄒㄧㄢˋ)和(ㄏㄢˋ)曲(ㄑㄩ)線(ㄒㄧㄢˋ)" },
    { id: "game", name: "排(ㄆㄞˊ)排(ㄆㄞˊ)看(ㄎㄢˋ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 畫圖（都回傳 HTML；不碰畫面，node 也可以跑） ----------------
   橫著放的東西：一個東西一排，畫在 320 × 36 的格子裡。x＝16 有一條直的虛線（對齊用的基準線），東西最長 280。
   直立的東西：一個一欄，100 × 190，地面在 y＝180，最高 168。
   平放的東西（比厚薄）：一個一欄，100 × 80，桌面在 y＝70，最厚 60。
   每個東西外面包一層 <g class="u2-it">：沒對齊的先用 transform 移開，「對齊」的時候移回來（有動畫）。 */
var zy = G1.zy;
var VW = 320, BASE = 16, MAXL = 280, GROUND = 180, MAXH = 168, TABLE = 70, MAXT = 60;
var COLORS = ["#ff6b6b", "#4d96ff", "#ffc233", "#2ec4b6", "#b27aed", "#ff9f1c"];
var GREENS = ["#52b788", "#74c69d", "#40916c"];
var INK = "#2b2d42";
function colors(n, list) { return G1M.shuffle(list || COLORS).slice(0, n); }
function svg(w, h, inner) { return '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true" focusable="false">' + inner + "</svg>"; }
function n1(v) { return Math.round(v * 10) / 10; }

/* 四種橫著放的東西：左端在 x＝0，右端在 x＝L，高 24 */
var DRAW_LEN = {
  pencil: function (L, c) {
    return '<rect x="0" y="5" width="10" height="14" rx="3" fill="#ff9aa2"/><rect x="10" y="5" width="6" height="14" fill="#c0c4cc"/>' +
      '<rect x="16" y="5" width="' + (L - 34) + '" height="14" fill="' + c + '"/><rect x="16" y="8" width="' + (L - 34) + '" height="3" fill="#fff" opacity=".45"/>' +
      '<polygon points="' + (L - 18) + ",5 " + L + ",12 " + (L - 18) + ',19" fill="#f3d9a4"/><polygon points="' + (L - 6) + ",9.7 " + L + ",12 " + (L - 6) + ',14.3" fill="' + INK + '"/>';
  },
  straw: function (L, c) {
    return '<line x1="5" y1="12" x2="' + (L - 5) + '" y2="12" stroke="' + c + '" stroke-width="10" stroke-linecap="round"/>' +
      '<line x1="8" y1="12" x2="' + (L - 8) + '" y2="12" stroke="#fff" stroke-width="10" stroke-dasharray="3 9" opacity=".5"/>';
  },
  ribbon: function (L, c) {
    return '<polygon points="0,4 ' + L + ",4 " + (L - 9) + ",12 " + L + ',20 0,20" fill="' + c + '"/><line x1="0" y1="8" x2="' + (L - 6) + '" y2="8" stroke="#fff" stroke-width="2" opacity=".5"/>';
  },
  rope: function (L) {
    return '<line x1="4" y1="12" x2="' + (L - 4) + '" y2="12" stroke="#b08050" stroke-width="8" stroke-linecap="round"/>' +
      '<line x1="6" y1="12" x2="' + (L - 6) + '" y2="12" stroke="#7a5230" stroke-width="8" stroke-dasharray="2 6" opacity=".55"/>';
  }
};
/* 一排的外框：tap 可以點（按鈕）還是只給看（span） */
function rowTag(k, tap, attrs, inner) {
  return (tap ? '<button type="button"' : "<span") + ' class="u2-row" data-i="' + k + '"' + attrs + ">" + inner + (tap ? "</button>" : "</span>");
}
function baseLine(h) { return '<line class="u2-base" x1="' + BASE + '" y1="0" x2="' + BASE + '" y2="' + h + '" stroke="#e8590c" stroke-width="2" stroke-dasharray="4 3"/>'; }
/* 橫著放的東西。rows：[{ len 長度, off 左端離基準線多遠 }]；o.tap 可以點；o.cover 左邊被擋住 */
function rowsPic(thing, rows, o) {
  o = o || {};
  var cs = o.colors || colors(rows.length), h = '<span class="u2-rows' + (o.tap ? "" : " u2-still") + '">';
  rows.forEach(function (r, k) {
    h += rowTag(k, o.tap, ' data-len="' + r.len + '" data-off="' + r.off + '"', svg(VW, 36,
      baseLine(36) + '<g class="u2-it"' + (r.off ? ' data-fix="1" style="transform:translate(' + r.off + 'px,0px)"' : "") + '><g transform="translate(' + BASE + ',6)">' + DRAW_LEN[thing](r.len, cs[k]) + "</g></g>" +
      (o.cover ? '<rect class="u2-prop" x="0" y="0" width="84" height="36" fill="#c9b28a"/><line class="u2-prop" x1="84" y1="0" x2="84" y2="36" stroke="#8a744e" stroke-width="3"/>' : "")));
  });
  return h + "</span>";
}

/* 三種直立的東西：腳在地面（y＝180），頭頂在 y＝180－h */
function kid(h, c, bend) {
  var s = n1(h) / 100;
  return '<g transform="translate(50,' + GROUND + ") scale(" + s + ')">' +
    '<rect x="-10" y="-30" width="8" height="28" rx="3" fill="#4a5a8a"/><rect x="2" y="-30" width="8" height="28" rx="3" fill="#4a5a8a"/>' +
    '<ellipse cx="-7" cy="-2" rx="7" ry="3" fill="' + INK + '"/><ellipse cx="7" cy="-2" rx="7" ry="3" fill="' + INK + '"/>' +
    '<g class="u2-up"' + (bend ? ' data-bend="' + bend + '" transform="rotate(' + bend + ' 0 -30)"' : "") + ">" +
    '<path d="M-13,-56 L-21,-36 M13,-56 L21,-36" stroke="' + c + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<rect x="-13" y="-62" width="26" height="36" rx="8" fill="' + c + '"/>' +
    '<circle cx="-21" cy="-34" r="4" fill="#ffd9b3"/><circle cx="21" cy="-34" r="4" fill="#ffd9b3"/>' +
    '<circle cx="0" cy="-80" r="20" fill="#ffd9b3"/><path d="M-20,-80 A20,20 0 0 1 20,-80 Q12,-93 0,-90 Q-12,-93 -20,-80Z" fill="#5a3a22"/>' +
    '<circle cx="-7" cy="-78" r="2.2" fill="' + INK + '"/><circle cx="7" cy="-78" r="2.2" fill="' + INK + '"/>' +
    '<path d="M-6,-70 Q0,-65 6,-70" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/></g></g>';
}
var DRAW_TALL = {
  tree: function (h, c) {
    var ry = n1(h * 0.36), rx = n1(Math.min(40, 20 + h * 0.12));
    return '<rect x="44" y="' + n1(GROUND - h * 0.5) + '" width="12" height="' + n1(h * 0.5) + '" fill="#8d5a2b"/>' +
      '<ellipse cx="50" cy="' + n1(GROUND - h + ry) + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>';
  },
  building: function (h, c) {
    var top = GROUND - h, floors = Math.floor((h - 26) / 20), s = '<rect x="24" y="' + top + '" width="52" height="' + h + '" fill="' + c + '"/><rect x="22" y="' + top + '" width="56" height="5" fill="' + INK + '" opacity=".35"/>', f, x;
    for (f = 0; f < floors; f++) for (x = 30; x <= 58; x += 14) s += '<rect x="' + x + '" y="' + (top + 10 + f * 20) + '" width="10" height="11" fill="#fff8dc"/>';
    return s + '<rect x="44" y="' + (GROUND - 13) + '" width="12" height="13" fill="#6b4f3a"/>';
  },
  kid: function (h, c, col) { return kid(h, c, col.bend); }
};
function colTag(k, tap, attrs, inner) {
  return (tap ? '<button type="button"' : "<span") + ' class="u2-col" data-i="' + k + '"' + attrs + ">" + inner + (tap ? "</button>" : "</span>");
}
/* 直立的東西。cols：[{ h 高度, box 站在多高的箱子上（沒有就不寫）, bend 彎腰幾度 }]；o.tap 可以點 */
function colsPic(thing, cols, o) {
  o = o || {};
  var cs = o.colors || colors(cols.length, thing === "tree" ? GREENS : COLORS), h = '<span class="u2-cols u2-n' + cols.length + (o.tap ? "" : " u2-still") + '">';
  cols.forEach(function (c, k) {
    h += colTag(k, o.tap, ' data-h="' + c.h + '"', svg(100, 190,
      '<rect x="-2" y="' + GROUND + '" width="104" height="10" fill="#c9a57a"/>' +
      (c.box ? '<rect class="u2-prop" x="26" y="' + (GROUND - c.box) + '" width="48" height="' + c.box + '" fill="#e0b97d" stroke="#8a6a3c" stroke-width="2"/>' : "") +
      '<g class="u2-it"' + (c.box ? ' data-fix="1" style="transform:translate(0px,' + (-c.box) + 'px)"' : "") + ">" + DRAW_TALL[thing](c.h, cs[k], c) + "</g>"));
  });
  return h + "</span>";
}

/* 三種平放的東西：放在桌面（y＝70），厚度 t，寬度 w（寬度和答案沒有關係，故意不一樣） */
var DRAW_THICK = {
  book: function (t, w, c) {
    var x = n1(50 - w / 2), y = TABLE - t, s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + t + '" rx="3" fill="' + c + '"/>' +
      '<rect x="' + (x + 7) + '" y="' + (y + 3) + '" width="' + (w - 8) + '" height="' + (t - 6) + '" fill="#fffdf2"/>', k;
    for (k = y + 6; k < TABLE - 5; k += 4) s += '<line x1="' + (x + 9) + '" y1="' + k + '" x2="' + (x + w - 2) + '" y2="' + k + '" stroke="#c8c2ad" stroke-width="1"/>';
    return s;
  },
  cake: function (t, w, c) {
    var x = n1(50 - w / 2), y = TABLE - t, top = n1(t * 0.24);
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + t + '" rx="2" fill="#ffe29a"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + top + '" rx="2" fill="' + c + '"/>' +
      '<rect x="' + x + '" y="' + n1(y + top + (t - top) / 2 - 1) + '" width="' + w + '" height="2" fill="#fff"/>';
  },
  sandwich: function (t, w) {
    var x = n1(50 - w / 2), y = TABLE - t, f = n1((t - 14) / 3);
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="7" rx="3" fill="#f1c27d"/>' +
      '<rect x="' + (x - 2) + '" y="' + (y + 7) + '" width="' + (w + 4) + '" height="' + f + '" fill="#7bc86c"/>' +
      '<rect x="' + x + '" y="' + n1(y + 7 + f) + '" width="' + w + '" height="' + f + '" fill="#ff9aa2"/>' +
      '<rect x="' + (x - 1) + '" y="' + n1(y + 7 + 2 * f) + '" width="' + (w + 2) + '" height="' + n1(t - 14 - 2 * f) + '" fill="#ffd166"/>' +
      '<rect x="' + x + '" y="' + (TABLE - 7) + '" width="' + w + '" height="7" rx="3" fill="#f1c27d"/>';
  }
};
/* 平放的東西。cols：[{ t 厚度, w 寬度, lift 墊高多少（學一學用） }] */
function thickPic(thing, cols, o) {
  o = o || {};
  var cs = o.colors || colors(cols.length), h = '<span class="u2-cols u2-flat u2-n' + cols.length + (o.tap ? "" : " u2-still") + '">';
  cols.forEach(function (c, k) {
    h += colTag(k, o.tap, ' data-t="' + c.t + '"', svg(100, 80,
      '<rect x="-2" y="' + TABLE + '" width="104" height="10" fill="#c9a57a"/>' +
      (c.lift ? '<rect class="u2-prop" x="12" y="' + (TABLE - c.lift) + '" width="76" height="' + c.lift + '" fill="#e0b97d" stroke="#8a6a3c" stroke-width="2"/>' : "") +
      '<g class="u2-it"' + (c.lift ? ' data-fix="1" style="transform:translate(0px,' + (-c.lift) + 'px)"' : "") + ">" + DRAW_THICK[thing](c.t, c.w, cs[k]) + "</g>"));
  });
  return h + "</span>";
}

/* 線。直線是兩個點連起來（可以斜斜的）；曲線有弧形、波浪、繞一圈。都畫在 320 × 70 裡。 */
var STRAIGHTS = [[24, 35, 296, 35], [30, 58, 290, 12], [30, 12, 290, 58], [70, 35, 250, 35], [40, 50, 280, 24], [40, 20, 280, 46]];
var CURVES = [
  "M24,56 Q160,-24 296,56",
  "M24,14 Q160,94 296,14",
  "M24,35 C58,-5 92,-5 126,35 S194,75 228,35 S262,-5 296,35",
  "M24,14 C150,14 170,56 296,56",
  "M24,46 C90,46 132,8 170,22 C202,34 178,62 152,48 C124,32 210,6 296,22",
  "M24,35 C46,5 68,5 90,35 S134,65 156,35 S200,5 222,35 S266,65 296,35"
];
/* 一條線的 path。shape："s" 直線、"c" 曲線；v 第幾種樣子 */
function lineD(shape, v) { var p = STRAIGHTS[v]; return shape === "s" ? "M" + p[0] + "," + p[1] + " L" + p[2] + "," + p[3] : CURVES[v]; }
function linePath(shape, v, c) { return '<path class="u2-ln" data-shape="' + shape + '" d="' + lineD(shape, v) + '" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'; }
/* 一條線（只給看） */
function onePic(ln) { return '<span class="u2-rows u2-still"><span class="u2-row">' + svg(VW, 70, linePath(ln.shape, ln.v, colors(1)[0])) + "</span></span>"; }
/* 幾條線，一條一排，可以點 */
function linesPic(lines) {
  var cs = colors(lines.length);
  return '<span class="u2-rows">' + lines.map(function (ln, k) { return rowTag(k, true, "", svg(VW, 70, linePath(ln.shape, ln.v, cs[k]))); }).join("") + "</span>";
}

/* 彎彎的繩子、彎彎的路：波浪線。A 波的高度、k 有幾個波、span 兩端的距離（直的時候 A＝0）。
   真正的長度（拉直以後的長度）是照畫出來的那條折線一小段一小段加起來的，所以「拉直」的動畫前後一樣長。 */
function wavePts(A, k, span) {
  var pts = [], n = A ? Math.max(8, Math.round(span / 2)) : 1, i;
  for (i = 0; i <= n; i++) pts.push([span * i / n, A * Math.sin(2 * Math.PI * k * i / n)]);
  return pts;
}
function ptsLen(pts) {
  var s = 0, i, dx, dy;
  for (i = 1; i < pts.length; i++) { dx = pts[i][0] - pts[i - 1][0]; dy = pts[i][1] - pts[i - 1][1]; s += Math.sqrt(dx * dx + dy * dy); }
  return s;
}
function waveLen(A, k, span) { return ptsLen(wavePts(A, k, span)); }
function ptsD(pts, x0, y0) { return "M" + pts.map(function (p) { return n1(x0 + p[0]) + "," + n1(y0 + p[1]); }).join(" L"); }
/* 長度是 L 的繩子，波的高度是 A 的時候，兩端的距離是多少（拉直的動畫用） */
function spanFor(A, k, L) {
  var lo = 1, hi = L, mid, i;
  for (i = 0; i < 24; i++) { mid = (lo + hi) / 2; if (waveLen(A, k, mid) > L) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
/* 一條一排的繩子或路。rows：[{ A, k, span, len 拉直以後的長度 }]；o.road 畫成路（兩頭有起點、終點的虛線） */
function wavesPic(rows, o) {
  o = o || {};
  var h = "";
  if (o.road) h += '<span class="u2-ends" style="--end:' + n1((BASE + o.road) / VW * 100) + '%"><b>' + zy(ROAD_ENDS[0]) + "</b><b>" + zy(ROAD_ENDS[1]) + "</b></span>";
  h += '<span class="u2-rows' + (o.tap ? "" : " u2-still") + '">';
  rows.forEach(function (r, k) {
    var d = ptsD(wavePts(r.A, r.k, r.span), BASE, 22), data = ' data-a="' + r.A + '" data-k="' + r.k + '" data-len="' + n1(r.len) + '"', wave = r.A ? " u2-wave" : "";
    h += rowTag(k, o.tap, ' data-len="' + n1(r.len) + '" data-span="' + r.span + '"', svg(VW, 44,
      baseLine(44) + (o.road ? '<line class="u2-base" x1="' + (BASE + o.road) + '" y1="0" x2="' + (BASE + o.road) + '" y2="44" stroke="#e8590c" stroke-width="2" stroke-dasharray="4 3"/>' : "") +
      '<g class="u2-it">' + (o.road
        ? '<path class="u2-rd' + wave + '"' + data + ' d="' + d + '" fill="none" stroke="#8d99ae" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path class="' + wave.slice(1) + '"' + data + ' d="' + d + '" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>'
        : '<path class="u2-rd' + wave + '"' + data + ' d="' + d + '" fill="none" stroke="#b08050" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path class="' + wave.slice(1) + '"' + data + ' d="' + d + '" fill="none" stroke="#7a5230" stroke-width="7" stroke-dasharray="2 6" opacity=".5"/>') + "</g>"));
  });
  return h + "</span>";
}

/* ---------------- 出題（長度都是這裡抽的） ---------------- */
function ri(lo, hi) { return G1M.rand(lo, hi); }
function rf(lo, hi) { return lo + Math.random() * (hi - lo); }
/* n 個大小（由大到小）。最大的在 top[0]～top[1] 之間，後面每一個是前一個的 lo～hi 倍（hi ≤ 0.8：差得夠多，看得出來） */
function sizes(n, top, lo, hi) {
  var a = [ri(top[0], top[1])], k;
  for (k = 1; k < n; k++) a.push(Math.round(a[k - 1] * rf(lo, hi)));
  return a;
}
function posOf(n, dim) { return (dim === "len" ? POS_V : POS_H)[n]; }
/* 最大（或最小）的是第幾個 */
function best(vals, ask) {
  var b = 0, k;
  for (k = 1; k < vals.length; k++) if (ask === "max" ? vals[k] > vals[b] : vals[k] < vals[b]) b = k;
  return b;
}

/* 比長短。rows：[{ len, off }]（照畫面由上到下）；ask "max" 問長的、"min" 問短的。兩個一樣長的時候答案是「一樣長」。
   兩個東西的題目下面都有「一樣長」的按鈕；沒對齊的題目多一個「對齊一端」的按鈕。 */
function lenItem(thing, rows, ask) {
  var t = THINGS[thing], n = rows.length, vals = rows.map(function (r) { return r.len; }), same = n === 2 && vals[0] === vals[1];
  var off = rows.some(function (r) { return r.off !== 0; }), ans = same ? "same" : best(vals, ask);
  var map = { which: t.which, name: t.name, two: t.two, what: WHAT.len[ask + n], pos: same ? "" : POS_V[n][ans] };
  return { kind: "len", type: "pick", thing: thing, rows: rows, ask: ask, ans: ans, aligned: !off,
           pic: rowsPic(thing, rows, { tap: true }), q: fmt(Q_WHICH, map), fb: (off ? ALIGN_FIRST : "") + fmt(same ? FB_SAME : FB_POS, map),
           same: n === 2 ? SAME : null, tool: off ? { label: ALIGN_BTN, run: fix } : null, reveal: pickReveal };
}
/* 比高矮。cols：[{ h }]（由左到右）。小朋友問「誰…？」 */
function tallItem(thing, cols, ask) {
  var t = THINGS[thing], n = cols.length, ans = best(cols.map(function (c) { return c.h; }), ask);
  var map = { which: t.which, name: t.name, what: WHAT.tall[ask + n], pos: POS_H[n][ans] };
  return { kind: "tall", type: "pick", thing: thing, cols: cols, ask: ask, ans: ans,
           pic: colsPic(thing, cols, { tap: true }), q: fmt(thing === "kid" ? Q_WHO : Q_WHICH, map), fb: fmt(FB_POS, map), reveal: pickReveal };
}
/* 比厚薄。cols：[{ t, w }]（由左到右） */
function thickItem(thing, cols, ask) {
  var t = THINGS[thing], n = cols.length, ans = best(cols.map(function (c) { return c.t; }), ask);
  var map = { which: t.which, name: t.name, what: WHAT.thick[ask + n], pos: POS_H[n][ans] };
  return { kind: "thick", type: "pick", thing: thing, cols: cols, ask: ask, ans: ans,
           pic: thickPic(thing, cols, { tap: true }), q: fmt(Q_WHICH, map), fb: fmt(FB_POS, map), reveal: pickReveal };
}
/* 三本書，把最厚的和最薄的拿走，剩下哪一本 */
function midItem(cols) {
  var ts = cols.map(function (c) { return c.t; }), hi = best(ts, "max"), lo = best(ts, "min"), ans = 3 - hi - lo;
  return { kind: "mid", type: "pick", thing: "book", cols: cols, ans: ans, gone: [hi, lo],
           pic: thickPic("book", cols, { tap: true }), q: Q_MID, fb: fmt(FB_MID, { a: POS_H[3][hi], b: POS_H[3][lo], pos: POS_H[3][ans] }), reveal: pickReveal };
}
/* 這樣可以比長短嗎？mode："ok" 一端對齊了、"off" 沒對齊、"hid" 有一端被擋住 */
function canLenItem(thing, rows, mode) {
  return { kind: "canlen", type: "opts", thing: thing, rows: rows, mode: mode, ans: mode === "ok", optCls: "u2-opts2",
           opts: [{ v: true, h: CAN }, { v: false, h: CANNOT }],
           pic: rowsPic(thing, rows, { cover: mode === "hid" }), q: Q_CAN_LEN, fb: FB_CAN[mode], reveal: fix };
}
/* 這樣可以比高矮嗎？mode："ok" 都站直站在地上、"box" 有人站在箱子上、"bend" 有人彎腰 */
function canTallItem(cols, mode) {
  return { kind: "cantall", type: "opts", thing: "kid", cols: cols, mode: mode, ans: mode === "ok", optCls: "u2-opts2",
           opts: [{ v: true, h: CAN }, { v: false, h: CANNOT }],
           pic: colsPic("kid", cols, {}), q: Q_CAN_TALL, fb: FB_CAN[mode === "ok" ? "tok" : mode], reveal: fix };
}
/* 這條線是直線還是曲線 */
function isItem(shape, v) {
  return { kind: "is", type: "opts", line: { shape: shape, v: v }, ans: shape, optCls: "u2-opts2",
           opts: [{ v: "s", h: STRAIGHT }, { v: "c", h: CURVE }], pic: onePic({ shape: shape, v: v }), q: Q_IS, fb: FB_IS[shape] };
}
/* 三條線裡面，哪一條是直線（或曲線）。lines：[{ shape, v }]，只有一條是 want 那一種 */
function findItem(lines, want) {
  var ans = lines.map(function (l) { return l.shape; }).indexOf(want);
  return { kind: "find", type: "pick", lines: lines, want: want, ans: ans,
           pic: linesPic(lines), q: Q_FIND[want], fb: fmt(FB_FIND[want], { pos: POS_V[3][ans] }), reveal: pickReveal };
}
/* 兩條繩子（一條直的、一條彎的），哪一條比較長。rows：[{ A, k, span, len }] */
function ropeItem(rows) {
  var ans = best(rows.map(function (r) { return r.len; }), "max");
  return { kind: "rope", type: "pick", rows: rows, ans: ans,
           pic: wavesPic(rows, { tap: true }), q: Q_ROPE, fb: fmt(FB_ROPE, { pos: POS_V[2][ans] }),
           tool: { label: PULL_BTN, run: fix }, reveal: pickReveal };
}
/* 三條路，起點和終點都一樣，哪一條最近（最遠）。rows：[{ A, k, span, len }]，只有一條是直的 */
function roadItem(rows, ask) {
  var ans = best(rows.map(function (r) { return r.len; }), ask === "near" ? "min" : "max");
  return { kind: "road", type: "pick", rows: rows, ask: ask, ans: ans, span: rows[0].span,
           pic: wavesPic(rows, { tap: true, road: rows[0].span }), q: Q_ROAD[ask], fb: fmt(FB_ROAD[ask], { pos: POS_V[3][ans] }), reveal: pickReveal };
}

/* --- 抽數字 --- */
/* 對齊的 2 或 3 個長度 */
function alignedRows(n) {
  var ls = G1M.shuffle(n === 2 ? sizes(2, [190, 270], 0.58, 0.8) : sizes(3, [230, 275], 0.68, 0.8));
  return ls.map(function (l) { return { len: l, off: 0 }; });
}
/* 沒對齊的兩個。多半是「短的那一個右邊比較凸出去」（只看右邊會上當），有時候是長的往右移 */
function offRows() {
  var ls = sizes(2, [180, 245], 0.55, 0.75), L = ls[0], S = ls[1], d = ri(8, 24), offL, offS;
  if (Math.random() < 0.65) { offL = ri(0, MAXL - L - d); offS = offL + L + d - S; }
  else { offL = ri(24, MAXL - L); offS = Math.random() < 0.5 ? 0 : ri(0, Math.max(0, offL - 20)); }
  return G1M.shuffle([{ len: L, off: offL }, { len: S, off: offS }]);
}
/* 一樣長的兩個，沒對齊 */
function sameRows() {
  var L = ri(150, 220), d = ri(30, MAXL - L);
  return G1M.shuffle([{ len: L, off: 0 }, { len: L, off: d }]);
}
/* 沒對齊的三個（遊戲用）：每一個左端的位置都不一樣 */
function offRows3() {
  var ls = G1M.shuffle(sizes(3, [230, 262], 0.66, 0.76)), offs, k, ok;
  do {
    offs = ls.map(function (l) { return ri(0, MAXL - l); });
    ok = Math.abs(offs[0] - offs[1]) >= 10 || Math.abs(offs[1] - offs[2]) >= 10;
  } while (!ok);
  for (k = 0; k < 3; k++) ls[k] = { len: ls[k], off: offs[k] };
  return ls;
}
/* 一端被擋住的兩個或三個（左端在擋板後面，看不到） */
function hidRows(n) { return alignedRows(n).map(function (r) { r.off = ri(0, Math.min(40, MAXL - r.len)); return r; }); }
function randLen(n, ask) { return lenItem(G1M.pickOne(LEN_THINGS), alignedRows(n), ask); }
function randLenOff(ask) { return lenItem(G1M.pickOne(LEN_THINGS), offRows(), ask); }
function randLenSame() { return lenItem(G1M.pickOne(LEN_THINGS), sameRows(), G1M.pickOne(["max", "min"])); }
function randCanLen(mode) {
  var thing = G1M.pickOne(LEN_THINGS), n = ri(2, 3);
  return canLenItem(thing, mode === "ok" ? alignedRows(n) : mode === "off" ? offRows() : hidRows(n), mode);
}
function tallCols(n) {
  var hs = G1M.shuffle(n === 2 ? sizes(2, [130, MAXH], 0.58, 0.8) : sizes(3, [150, MAXH], 0.7, 0.8));
  return hs.map(function (h) { return { h: h }; });
}
function randTall(n, ask, thing) { return tallItem(thing || G1M.pickOne(TALL_THINGS), tallCols(n), ask); }
/* 兩個小朋友。box：矮的那一個站在箱子上，頭頂反而比較高；bend：高的那一個彎腰（往中間彎，人也畫小一點，才不會彎到框的外面） */
function kidCols(mode) {
  var hs = mode === "bend" ? sizes(2, [112, 130], 0.62, 0.8) : sizes(2, [125, 152], 0.62, 0.8), tall = { h: hs[0] }, short = { h: hs[1] }, cols;
  if (mode === "box") short.box = hs[0] - hs[1] + ri(6, 14);
  cols = G1M.shuffle([tall, short]);
  if (mode === "bend") tall.bend = cols[0] === tall ? 45 : -45;
  return cols;
}
function randCanTall(mode) { return canTallItem(kidCols(mode), mode); }
function thickCols(n) {
  var ts = G1M.shuffle(n === 2 ? sizes(2, [44, MAXT], 0.45, 0.7) : sizes(3, [52, MAXT], 0.64, 0.74));
  return ts.map(function (t) { return { t: t, w: ri(28, 46) * 2 }; });
}
function randThick(n, ask, thing) { return thickItem(thing || G1M.pickOne(THICK_THINGS), thickCols(n), ask); }
function randMid() { return midItem(thickCols(3)); }
function randIs(shape) { return isItem(shape, ri(0, (shape === "s" ? STRAIGHTS : CURVES).length - 1)); }
function randFind(want) {
  var other = want === "s" ? "c" : "s", pool = other === "s" ? STRAIGHTS : CURVES, vs = G1M.shuffle(pool.map(function (_, k) { return k; })).slice(0, 2);
  return findItem(G1M.shuffle([{ shape: want, v: ri(0, (want === "s" ? STRAIGHTS : CURVES).length - 1) }, { shape: other, v: vs[0] }, { shape: other, v: vs[1] }]), want);
}
/* 一條彎的線：兩端的距離 span、波的高度 A、有 k 個波；len 是拉直以後的長度 */
function wavy(span, A, k) { return { A: A, k: k, span: span, len: waveLen(A, k, span) }; }
/* 彎彎的繩子：波長大約 40（拉直以後大約是兩端距離的 1.4 倍） */
function wavyRope(span) { return wavy(span, 9, Math.max(1, Math.round(span / 40))); }
function straight(len) { return { A: 0, k: 0, span: len, len: len }; }
/* 兩條繩子：一半的題目彎的比較長（常常兩端都對齊），一半直的比較長。拉直以後短的不超過長的 82%。 */
function ropeRows() {
  var w, s, r;
  for (;;) {
    if (Math.random() < 0.5) {                       /* 彎的比較長 */
      w = wavyRope(ri(12, 19) * 10);
      s = straight(Math.random() < 0.6 ? w.span : Math.round(w.len * rf(0.62, 0.8)));
    } else {                                          /* 直的比較長 */
      s = straight(ri(220, 276));
      w = wavyRope(Math.round(s.len * rf(0.42, 0.56) / 10) * 10);
    }
    r = Math.min(w.len, s.len) / Math.max(w.len, s.len);
    if (r <= 0.82 && r >= 0.5 && w.len <= MAXL && s.len <= MAXL) return G1M.shuffle([w, s]);
  }
}
function randRope() { return ropeItem(ropeRows()); }
/* 三條路：直的、有一點彎的（3 個波）、很彎的（4 個比較高的波）。
   拉直以後：直的 < 有一點彎的 < 很彎的，短的都不超過長的 82%，最長的也畫得下。 */
function roadRows() {
  var span = ri(14, 16) * 10;
  return G1M.shuffle([straight(span), wavy(span, 9, 3), wavy(span, 12, 4)]);
}
function randRoad(ask) { return roadItem(roadRows(), ask); }

var GEN = {
  /* 可以比嗎：5 題（2 題對齊了、2 題沒對齊、1 題被擋住） */
  can: function () { return G1M.shuffle(["ok", "ok", "off", "off", "hid"].map(randCanLen)); },
  /* 比長短：6 題。對齊的兩個 2 題、三個 2 題；沒對齊的 2 題（其中偶爾有一題一樣長） */
  len: function () {
    return G1M.shuffle([randLen(2, "max"), randLen(2, "min"), randLen(3, "max"), randLen(3, "min"),
                        randLenOff("max"), Math.random() < 0.4 ? randLenSame() : randLenOff("min")]);
  },
  /* 比高矮：6 題。兩個 2 題、三個 2 題、可以比嗎 2 題（一題可以、一題不可以） */
  tall: function () {
    var th = G1M.shuffle(TALL_THINGS);
    return G1M.shuffle([randTall(2, "max", th[0]), randTall(2, "min", th[1]), randTall(3, "max", th[2]), randTall(3, "min", th[0]),
                        randCanTall(G1M.pickOne(["box", "bend"])), randCanTall(G1M.pickOne(["ok", "box", "bend"]))]);
  },
  /* 比厚薄：6 題。兩個 2 題、三個 3 題、拿走最厚和最薄 1 題 */
  thick: function () {
    var th = G1M.shuffle(THICK_THINGS);
    return G1M.shuffle([randThick(2, "max", th[0]), randThick(2, "min", th[1]), randThick(3, "max", th[2]), randThick(3, "min", th[0]),
                        randThick(3, G1M.pickOne(["max", "min"]), th[1])]).concat([randMid()]);
  },
  /* 直線和曲線：6 題。是直線還是曲線 2 題、找出直線（曲線）2 題、繩子 1 題、路 1 題 */
  line: function () {
    return [randIs("s"), randIs("c"), randFind("s"), randFind("c"), randRope(), randRoad(G1M.pickOne(["near", "far"]))];
  },
  /* 遊戲：照順序點。三關：對齊的鉛筆（或吸管）從短到長、樹（或大樓、小朋友）從高到矮、沒對齊的彩帶（或繩子）從長到短 */
  game: function () {
    return [
      { dim: "len", thing: G1M.pickOne(["pencil", "straw"]), dir: "asc", rows: alignedRows(3) },
      { dim: "tall", thing: G1M.pickOne(TALL_THINGS), dir: G1M.pickOne(["desc", "desc", "asc"]), rows: tallCols(3) },
      { dim: "len", thing: G1M.pickOne(["ribbon", "rope"]), dir: "desc", rows: offRows3() }
    ];
  },
  /* 小測驗 10 題：可以比嗎 2（長短、高矮各 1）、長短 3（兩個、三個、沒對齊）、高矮 1、厚薄 2、線 2 */
  quiz: function () {
    var mm = function () { return G1M.pickOne(["max", "min"]); };
    return [randCanLen(G1M.pickOne(["ok", "off", "hid"])), randLen(2, mm()), randLen(3, mm()), Math.random() < 0.25 ? randLenSame() : randLenOff(mm()),
            randTall(3, mm()), randCanTall(G1M.pickOne(["ok", "box", "bend"])), randThick(2, mm()), Math.random() < 0.5 ? randMid() : randThick(3, mm()),
            Math.random() < 0.5 ? randIs(G1M.pickOne(["s", "c"])) : randFind(G1M.pickOne(["s", "c"])),
            Math.random() < 0.5 ? randRope() : randRoad(G1M.pickOne(["near", "far"]))];
  }
};
GEN.lenItem = lenItem; GEN.tallItem = tallItem; GEN.thickItem = thickItem; GEN.midItem = midItem; GEN.canLenItem = canLenItem; GEN.canTallItem = canTallItem;
GEN.isItem = isItem; GEN.findItem = findItem; GEN.ropeItem = ropeItem; GEN.roadItem = roadItem;
GEN.THINGS = THINGS; GEN.STRAIGHTS = STRAIGHTS; GEN.CURVES = CURVES; GEN.waveLen = waveLen; GEN.spanFor = spanFor; GEN.lineD = lineD;
GEN.TEXT = [GAME_INTRO, GAME_NOTE, GAME_HINT, GAME_OK, GAME_Q.len_asc, GAME_Q.len_desc, GAME_Q.tall_asc, GAME_Q.tall_desc, DEF_STRAIGHT, DEF_CURVE,
            LEARN_ALIGN_Q, LEARN_ALIGN_GO, LEARN_ALIGN_AFTER, LEARN_STAND_Q, LEARN_STAND_GO, LEARN_STAND_AFTER, LEARN_FLAT_Q, LEARN_FLAT_GO, LEARN_FLAT_AFTER,
            LEARN_ROPE_Q, LEARN_ROPE_GO, LEARN_ROPE_AFTER];
if (typeof module !== "undefined" && module.exports) module.exports = GEN;      /* 給 node 的測試腳本用 */
if (!root.document) return;

/* ====================== 從這裡開始是畫面 ====================== */
var $ = G1.$;
var page = G1.page(PAGE_ID);

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-quiz" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-learn", page.has("seen", "align") && page.isDone("can"));
  tabs.setDone("p-len", page.isDone("len"));
  tabs.setDone("p-tall", page.has("seen", "stand") && page.isDone("tall"));
  tabs.setDone("p-thick", page.has("seen", "flat") && page.isDone("thick"));
  tabs.setDone("p-line", page.has("seen", "line") && page.has("seen", "rope") && page.isDone("line"));
  tabs.setDone("p-game", page.isDone("game"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 學一學看完一個：第一次得 1 顆星 */
function seen(key, el) { if (page.mark("seen", key)) { page.addStars(1, el); marks(); } }
/* 一句話＋🔊 */
function sayRow(text) { return '<div class="g1-sayrow"><p>' + zy(text) + '</p><button type="button" class="g1-say" data-say="' + G1.esc(sayOf(text)) + '" aria-label="念出來">🔊</button></div>'; }

/* ---------------- 演給他看：對齊、站到地上、拉直 ---------------- */
/* 一小段動畫：ms 多久、step(0～1) 每一格要做的事。沒有 requestAnimationFrame 就直接跳到最後。 */
function anim(ms, step) {
  var raf = root.requestAnimationFrame, t0 = null;
  if (!raf) { step(1); return; }
  raf(function tick(now) {
    if (t0 === null) t0 = now;
    var t = Math.min(1, (now - t0) / ms);
    step(t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
    if (t < 1) raf(tick);
  });
}
/* 把圖上的東西擺好再比：沒對齊的移到基準線、站在箱子上的站到地上（擋住的板子、箱子拿掉）、彎腰的站直、彎彎的繩子拉直 */
function fix(host) {
  G1.each(host.querySelectorAll(".u2-it[data-fix]"), function (g) { g.style.transform = "translate(0px,0px)"; g.removeAttribute("data-fix"); });
  G1.each(host.querySelectorAll(".u2-prop"), function (p) { p.style.opacity = "0"; });
  G1.each(host.querySelectorAll(".u2-up[data-bend]"), function (g) {
    var a = +g.getAttribute("data-bend");
    g.removeAttribute("data-bend");
    anim(800, function (t) { g.setAttribute("transform", "rotate(" + n1(a * (1 - t)) + " 0 -30)"); });
  });
  var waves = host.querySelectorAll(".u2-wave[data-a]");
  G1.each(waves, function (p) {
    var A = +p.getAttribute("data-a"), k = +p.getAttribute("data-k"), L = +p.getAttribute("data-len");
    p.removeAttribute("data-a");
    anim(1000, function (t) {
      var a = A * (1 - t);
      p.setAttribute("d", ptsD(wavePts(a, k, a < 0.05 ? L : spanFor(a, k, L)), BASE, 22));
    });
  });
}

/* ---------------- 一輪題目（round）── 和第 1、3 單元同一段 ----------------
   round(元素, 回傳題目陣列的函式, { page, id 活動代號, bonus 做完再加幾顆星, intro 開始前的說明, autoSay, onDone })
   一題的寫法： { pic 圖（HTML）, q 題目（有注音）, say 🔊 念的字（不寫就念 q）,
                 type 怎麼回答（ANS 裡的名字）："opts" 選一個／這個單元自己加的 "pick" 點圖上的一個,
                 ans 正確答案, fb 答完顯示（並念出來）的正確答案（有注音）, fbSay 念的字（不寫就念 fb）,
                 demo 答錯的時候下面多顯示的示範（HTML）, setup(host, s) 題目畫好以後要做的事, reveal(host, s, 對不對) 答完以後在圖上演給他看 }
   規則和 G1M.drill 一樣：答對一題 1 顆星；答錯不扣分，馬上顯示並念出正確答案。 */
var ANS = {};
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

/* ---------------- 這個單元自己的回答方式 ---------------- */
/* 點圖上的一個（每一個東西都是一顆按鈕）。s.ans 是第幾個（從 0 算），或是 "same"（一樣長）。
   s.same 有寫：圖的下面多一顆「一樣長」；s.tool 有寫：多一顆工具按鈕（對齊一端、拉直），按了只是幫忙把圖擺好，不算回答。 */
ANS.pick = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), locked = false, h = "";
  if (s.tool) h += '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white rq-tool">' + zy(s.tool.label) + "</button></div>";
  if (s.same) h += '<div class="g1-opts u2-opts1"><button type="button" class="g1-opt rq-same">' + zy(s.same) + "</button></div>";
  area.innerHTML = h;
  var tool = area.querySelector(".rq-tool"), same = area.querySelector(".rq-same");
  if (tool) tool.addEventListener("click", function () { s.tool.run(host, s); tool.disabled = true; });
  function end(v, el) {
    if (locked) return;
    locked = true;
    if (v !== s.ans) el.classList.add("try");
    done(v === s.ans);
  }
  G1.each(host.querySelectorAll(".rq-pic button[data-i]"), function (b) { b.addEventListener("click", function () { end(+b.getAttribute("data-i"), b); }); });
  if (same) same.addEventListener("click", function () { end("same", same); });
};
/* 答完：正確的那一個亮起來（一樣長就是下面那顆按鈕亮起來），再把圖擺好（對齊、拉直）給他看 */
function pickReveal(host, s) {
  var tool = host.querySelector(".rq-tool"), same = host.querySelector(".rq-same");
  G1.each(host.querySelectorAll(".rq-pic button[data-i]"), function (b) {
    var k = +b.getAttribute("data-i");
    b.disabled = true;
    if (k === s.ans) b.classList.add("hit");
    if (s.gone && s.gone.indexOf(k) >= 0) b.classList.add("u2-gone");
  });
  if (tool) tool.classList.add("g1-hidden");
  if (same) { same.disabled = true; if (s.ans === "same") same.classList.add("ok"); else if (!same.classList.contains("try")) same.classList.add("g1-dim"); }
  fix(host);
}

/* ---------------- 學一學：按按鈕就演給你看的卡片（和第 3 單元同一段） ----------------
   make() 每次回傳一個新的例子： { text 題目, pic 圖, btns: [{ label 按鈕上的字, run(box) 按下去要做的事（回傳要顯示並念出來的一句話） }] } */
function demoCard(boxId, key, make) {
  var box = $(boxId);
  function draw() {
    var cur = make(), used = {};
    box.innerHTML = sayRow(cur.text) + '<div class="g1m-stage u2-stage">' + cur.pic + '</div><div class="u2-out"></div>' +
      '<div class="g1-btns g1-cen">' + cur.btns.map(function (b, k) { return '<button type="button" class="g1-btn g1-org u2-go" data-k="' + k + '">' + zy(b.label) + "</button>"; }).join("") +
      '<button type="button" class="g1-btn g1-white u2-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    G1.each(box.querySelectorAll(".u2-go"), function (b) {
      b.addEventListener("click", function () {
        var k = +b.getAttribute("data-k"), text = cur.btns[k].run(box);
        box.querySelector(".u2-out").innerHTML = sayRow(text);
        G1.say(sayOf(text));
        used[k] = 1;
        if (Object.keys(used).length === cur.btns.length) { box.querySelector(".u2-new").classList.remove("g1-hidden"); seen(key, b); }
      });
    });
    box.querySelector(".u2-new").addEventListener("click", draw);
  }
  draw();
}
/* 兩個東西裡面比較大的、比較小的是第幾個 → 位置的說法 */
function bigSmall(vals, pos) { var b = vals[0] > vals[1] ? 0 : 1; return { a: pos[b], b: pos[1 - b] }; }

/* 認識：兩枝沒對齊的鉛筆，按「對齊一端」 */
demoCard("alignBox", "align", function () {
  var rows = offRows();
  return { text: LEARN_ALIGN_Q, pic: rowsPic("pencil", rows, {}),
           btns: [{ label: LEARN_ALIGN_GO, run: function (box) { fix(box); return fmt(LEARN_ALIGN_AFTER, bigSmall([rows[0].len, rows[1].len], POS_V[2])); } }] };
});
round("canBox", GEN.can, { page: page, id: "can", onDone: marks });

/* 長短 */
round("lenBox", GEN.len, { page: page, id: "len", onDone: marks });

/* 高矮：矮的站在箱子上，看起來比較高 */
demoCard("standBox", "stand", function () {
  var cols = kidCols("box");
  return { text: LEARN_STAND_Q, pic: colsPic("kid", cols, {}),
           btns: [{ label: LEARN_STAND_GO, run: function (box) { fix(box); return fmt(LEARN_STAND_AFTER, bigSmall([cols[0].h, cols[1].h], POS_H[2])); } }] };
});
round("tallBox", GEN.tall, { page: page, id: "tall", onDone: marks });

/* 厚薄：薄的那一本放在箱子上，看起來比較高 */
demoCard("flatBox", "flat", function () {
  var cols = thickCols(2), thin = cols[0].t < cols[1].t ? 0 : 1;
  cols[thin].lift = Math.min(TABLE - cols[thin].t - 4, cols[1 - thin].t - cols[thin].t + ri(4, 8));
  return { text: LEARN_FLAT_Q, pic: thickPic("book", cols, {}),
           btns: [{ label: LEARN_FLAT_GO, run: function (box) { fix(box); return fmt(LEARN_FLAT_AFTER, bigSmall([cols[0].t, cols[1].t], POS_H[2])); } }] };
});
round("thickBox", GEN.thick, { page: page, id: "thick", onDone: marks });

/* 直曲：點一下直線、曲線，念出課本的說法 */
(function lineCards() {
  var box = $("lineBox"), tapped = {};
  box.innerHTML = '<div class="u2-kinds">' + [["s", 0, STRAIGHT, DEF_STRAIGHT], ["c", 2, CURVE, DEF_CURVE]].map(function (d) {
    return '<button type="button" class="u2-kind" data-k="' + d[0] + '">' + svg(VW, 70, linePath(d[0], d[1], d[0] === "s" ? "#4d96ff" : "#ff6b6b")) + "<b>" + zy(d[2]) + "</b></button>";
  }).join("") + '</div><div class="u2-out"></div>';
  G1.each(box.querySelectorAll(".u2-kind"), function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-k"), text = k === "s" ? DEF_STRAIGHT : DEF_CURVE;
      G1.each(box.querySelectorAll(".u2-kind"), function (x) { x.classList.toggle("on", x === b); });
      box.querySelector(".u2-out").innerHTML = sayRow(text);
      G1.say(sayOf(text));
      tapped[k] = 1;
      if (tapped.s && tapped.c) seen("line", b);
    });
  });
})();
/* 直曲：一條直的、一條彎的繩子，按「拉直」 */
demoCard("ropeBox", "rope", function () {
  var rows = ropeRows();
  return { text: LEARN_ROPE_Q, pic: wavesPic(rows, {}),
           btns: [{ label: LEARN_ROPE_GO, run: function (box) { fix(box); return fmt(LEARN_ROPE_AFTER, bigSmall([rows[0].len, rows[1].len], POS_V[2])); } }] };
});
round("lineDrill", GEN.line, { page: page, id: "line", onDone: marks });

/* ---------------- 遊戲：排排看（這個單元才有） ----------------
   三關，每一關三個東西：照順序點（從短到長、從高到矮…），點到的會標上 1、2、3。
   點錯不扣分，該點的那一個會亮起來。一關都沒有點錯得 1 顆星。 */
(function orderGame() {
  var box = $("gameBox"), boards, i, right, order, step, missed;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(GAME_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="orderStart">' + zy(G1.T.start) + "</button></div>";
    $("orderStart").addEventListener("click", begin);
  }
  function begin() { boards = GEN.game().map(function (b) { b.ok = null; return b; }); i = 0; right = 0; draw(); }
  function draw() {
    var b = boards[i], text = GAME_Q[b.dim + "_" + b.dir], vals = b.rows.map(function (r) { return b.dim === "len" ? r.len : r.h; });
    var off = b.dim === "len" && b.rows.some(function (r) { return r.off; });
    /* 該點的順序：照大小排（asc 小的先、desc 大的先） */
    order = vals.map(function (_, k) { return k; }).sort(function (x, y) { return b.dir === "asc" ? vals[x] - vals[y] : vals[y] - vals[x]; });
    step = 0; missed = false;
    box.innerHTML = G1.progHTML(boards, i) + '<div class="g1-qrow"><div class="g1-qt">' + zy(text) + (off ? "<br>" + zy(GAME_NOTE) : "") + "</div>" + G1.sayBtn(text + (off ? GAME_NOTE : ""), "念題目") + "</div>" +
      '<div class="g1m-pic u2-game">' + (b.dim === "len" ? rowsPic(b.thing, b.rows, { tap: true }) : colsPic(b.thing, b.rows, { tap: true })) + "</div>" +
      (off ? '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white rq-tool">' + zy(ALIGN_BTN) + "</button></div>" : "") +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      zy(i < boards.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".u2-game button[data-i]"), function (t) {
      t.insertAdjacentHTML("beforeend", '<b class="u2-no"></b>');
      t.addEventListener("click", function () { tap(t); });
    });
    if (off) box.querySelector(".rq-tool").addEventListener("click", function () { fix(box); this.disabled = true; });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < boards.length) draw(); else finish(); });
    G1.say(sayOf(text));
  }
  function tap(t) {
    var b = boards[i], k = +t.getAttribute("data-i"), fb = box.querySelector(".g1-fb"), need, tool;
    if (t.classList.contains("hit") || step >= order.length) return;
    if (k === order[step]) {
      step++;
      t.classList.add("hit"); t.classList.remove("u2-glow"); t.querySelector(".u2-no").textContent = step;
      G1.beep(true); G1M.fb(fb, "");
      if (step >= order.length) {                                  /* 這一關點完了 */
        b.ok = !missed;
        if (!missed) { right++; page.addStars(1, box.querySelector(".u2-game")); }
        tool = box.querySelector(".rq-tool"); if (tool) tool.classList.add("g1-hidden");
        fix(box);
        G1M.fb(fb, "good", "✅ " + zy(GAME_OK), sayOf(GAME_OK));
        G1.say(sayOf(GAME_OK));
        box.querySelector(".g1-next").classList.remove("g1-hidden");
        G1M.reveal(box.querySelector(".g1-next"));
      }
    } else {
      missed = true;
      G1.beep(false);
      t.classList.remove("try"); void t.offsetWidth; t.classList.add("try");
      need = box.querySelector('.u2-game button[data-i="' + order[step] + '"]');
      if (need) need.classList.add("u2-glow");                     /* 該點的那一個亮起來 */
      G1M.fb(fb, "try", "💡 " + zy(GAME_HINT), sayOf(GAME_HINT));
      G1.say(sayOf(GAME_HINT));
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("game", right, boards.length);
    G1.finishPanel(box, right, boards.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 小測驗 10 題 ---------------- */
round("quizBox", GEN.quiz, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: marks });
marks();
})(typeof window !== "undefined" ? window : globalThis);
