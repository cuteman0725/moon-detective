/* ======================================================================
   一年級數學 第 5 單元「方盒、圓罐、球」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（數字鍵盤、回饋框、小工具）。
   做法和第 3 單元（../unit3/）一樣：「一輪題目」（round）那一段是同一段，多了「點圖上的一個」（ANS.pick）和「放進三個盤子」（ANS.bin）。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 5）：
     **立體不用數學名稱**：只說「盒子、罐子、球」和「平平的面、彎彎的面」（數學名稱二年級才教）。
     有平平的面 → 容易堆疊；有彎彎的面 → 容易滾動（罐子兩種面都有）。
     **平面圖形用正式名稱，只有四種**：正方形、長方形、三角形、圓形。圖形轉了方向還是原來的圖形。
     數圖形的個數：每一種 0～9 個，問的那一種 1～9 個（10 以內）。沒有計算。
     檔案中間把出題的函式交給 node 測試用。
   用詞照課本：「平平的面」「彎彎的面」「只有平平的面」「只有彎彎的面」「有平平的面，也有彎彎的面」「方方的」「圓圓的」
             「容易堆疊」「不容易堆疊」「容易滾動」「不容易滾動」「堆得又高又穩」「可以印出什麼圖形」「看起來是 □ 形的」「有 □ 個圓形」。
   圖都是這裡畫的行內 SVG（盒子、罐子、球、四種圖形、拼貼畫）；顏色只是裝飾，每次都不一樣，答案不靠顏色。
   題目是自己寫的（不照抄自修），不放人名。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
var PAGE_ID = "math-u5";                    /* 紀錄存在 localStorage 的 g1:page:math-u5 */

/* ---------------- 資料 ---------------- */

function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
function sayOf(t) { return G1.plain(t); }

/* 常用的字 */
var FLAT = "平(ㄆㄧㄥˊ)平(ㄆㄧㄥˊ)的(˙ㄉㄜ)面(ㄇㄧㄢˋ)", CURV = "彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)面(ㄇㄧㄢˋ)";
var ONLY = "只(ㄓˇ)有(ㄧㄡˇ)", HAS = "有(ㄧㄡˇ)", ALSO = "也(ㄧㄝˇ)有(ㄧㄡˇ)", NOHAS = "沒(ㄇㄟˊ)有(ㄧㄡˇ)";
var EASY = "容(ㄖㄨㄥˊ)易(ㄧˋ)", HARD = "不(ㄅㄨˋ)容(ㄖㄨㄥˊ)易(ㄧˋ)", STACK = "堆(ㄉㄨㄟ)疊(ㄉㄧㄝˊ)", ROLL = "滾(ㄍㄨㄣˇ)動(ㄉㄨㄥˋ)";
var WHICH = "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)", TAP = "點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)。";
var BOX = "盒(ㄏㄜˊ)子(˙ㄗ)", CAN = "罐(ㄍㄨㄢˋ)子(˙ㄗ)", BALL = "球(ㄑㄧㄡˊ)";

/* 三類（不用數學名稱）。text 是認識那一頁的說明。 */
var KIND_IDS = ["box", "can", "ball"];
var KINDS = {
  box:  { name: BOX,  flat: true,  curve: false, text: BOX + "：方(ㄈㄤ)方(ㄈㄤ)的(˙ㄉㄜ)，" + ONLY + FLAT + "。" },
  can:  { name: CAN,  flat: true,  curve: true,  text: CAN + "：圓(ㄩㄢˊ)圓(ㄩㄢˊ)的(˙ㄉㄜ)，" + HAS + FLAT + "，" + ALSO + CURV + "。" },
  ball: { name: BALL, flat: false, curve: true,  text: BALL + "：圓(ㄩㄢˊ)圓(ㄩㄢˊ)的(˙ㄉㄜ)，" + ONLY + CURV + "。" }
};
/* 四種平面圖形（正式名稱） */
var SHAPE_IDS = ["sq", "rect", "tri", "circ"];
var SHAPES = {
  sq:   { name: "正(ㄓㄥˋ)方(ㄈㄤ)形(ㄒㄧㄥˊ)" },
  rect: { name: "長(ㄔㄤˊ)方(ㄈㄤ)形(ㄒㄧㄥˊ)" },
  tri:  { name: "三(ㄙㄢ)角(ㄐㄧㄠˇ)形(ㄒㄧㄥˊ)" },
  circ: { name: "圓(ㄩㄢˊ)形(ㄒㄧㄥˊ)" }
};

/* 東西。kind 哪一類；face 畫斜線的那一面可以印出什麼圖形（球沒有平平的面，不寫）；
   box／can／ball 是畫圖用的尺寸（都畫在 100 × 100 裡）；noStack：三角形盒子躺著的時候上面是尖的，堆疊、滾動的題目不用它。 */
var OBJ = {
  gift:      { kind: "box", name: "禮(ㄌㄧˇ)物(ㄨˋ)盒(ㄏㄜˊ)", face: "sq", box: { x: 18, y: 40, w: 48, h: 48, d: 20, c: ["#ff8fab", "#ffc2d1", "#e56b8c"] } },
  block:     { kind: "box", name: "積(ㄐㄧ)木(ㄇㄨˋ)", face: "sq", box: { x: 20, y: 38, w: 46, h: 46, d: 20, c: ["#ffd166", "#ffe9a8", "#e0a93b"] } },
  tissue:    { kind: "box", name: "面(ㄇㄧㄢˋ)紙(ㄓˇ)盒(ㄏㄜˊ)", face: "rect", box: { x: 8, y: 52, w: 60, h: 28, d: 26, c: ["#9bd0f5", "#cfe8fb", "#6fb0de"] } },
  cookiebox: { kind: "box", name: "餅(ㄅㄧㄥˇ)乾(ㄍㄢ)盒(ㄏㄜˊ)", face: "rect", box: { x: 26, y: 20, w: 40, h: 66, d: 14, c: ["#f4a259", "#f9c998", "#d07f35"] } },
  pencilbox: { kind: "box", name: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)盒(ㄏㄜˊ)", face: "rect", box: { x: 6, y: 56, w: 72, h: 20, d: 18, c: ["#b9a5f0", "#dcd2f8", "#8f78d6"] } },
  tri:       { kind: "box", name: "三(ㄙㄢ)角(ㄐㄧㄠˇ)形(ㄒㄧㄥˊ)盒(ㄏㄜˊ)子(˙ㄗ)", face: "tri", noStack: true },
  can:       { kind: "can", name: "罐(ㄍㄨㄢˋ)頭(˙ㄊㄡ)", face: "circ", can: { cx: 50, y: 34, rx: 30, ry: 9, h: 44, c: ["#cfd6dd", "#eef1f4"] } },
  tea:       { kind: "can", name: "茶(ㄔㄚˊ)葉(ㄧㄝˋ)罐(ㄍㄨㄢˋ)", face: "circ", can: { cx: 50, y: 18, rx: 20, ry: 6, h: 66, c: ["#52b788", "#b7e4c7"] } },
  tin:       { kind: "can", name: "餅(ㄅㄧㄥˇ)乾(ㄍㄢ)罐(ㄍㄨㄢˋ)", face: "circ", can: { cx: 50, y: 48, rx: 38, ry: 11, h: 26, c: ["#4d96ff", "#cfe2ff"] } },
  drink:     { kind: "can", name: "飲(ㄧㄣˇ)料(ㄌㄧㄠˋ)罐(ㄍㄨㄢˋ)", face: "circ", can: { cx: 50, y: 20, rx: 17, ry: 5, h: 64, c: ["#ff9f1c", "#eef1f4"] } },
  basket:    { kind: "ball", name: "籃(ㄌㄢˊ)球(ㄑㄧㄡˊ)", ball: { r: 36, c: "#f08c2e" } },
  beach:     { kind: "ball", name: "皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)", ball: { r: 33, c: "#ffffff" } },
  marble:    { kind: "ball", name: "彈(ㄉㄢˋ)珠(ㄓㄨ)", ball: { r: 18, c: "#7bdff2" } },
  tennis:    { kind: "ball", name: "網(ㄨㄤˇ)球(ㄑㄧㄡˊ)", ball: { r: 26, c: "#d9ed4f" } },
  soccer:    { kind: "ball", name: "足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", ball: { r: 32, c: "#ffffff" } }
};
var OBJ_IDS = Object.keys(OBJ);
function idsOf(kind, forMove) { return OBJ_IDS.filter(function (id) { return OBJ[id].kind === kind && !(forMove && OBJ[id].noStack); }); }

/* 放在哪一類 */
var Q_KIND = "{name}要(ㄧㄠˋ)放(ㄈㄤˋ)在(ㄗㄞˋ)哪(ㄋㄚˇ)一(ㄧˊ)類(ㄌㄟˋ)？";
var FB_KIND = "{name}要(ㄧㄠˋ)放(ㄈㄤˋ)在(ㄗㄞˋ)「{kind}」這(ㄓㄜˋ)一(ㄧˊ)類(ㄌㄟˋ)。";

/* 摸摸看：面、滾動、堆疊。want 要找哪一類；others 另外兩個選項是哪幾類；show 答完把哪一種面亮起來；move 答完演哪一種 */
var FEEL = {
  flat:      { q: WHICH + ONLY + FLAT + "？", want: ["box"], others: ["can", "ball"], fb: "{name}" + ONLY + FLAT + "。", show: "flat" },
  curve:     { q: WHICH + ONLY + CURV + "？", want: ["ball"], others: ["box", "can"], fb: "{name}" + ONLY + CURV + "。", show: "curve" },
  both:      { q: WHICH + HAS + FLAT + "，" + ALSO + CURV + "？", want: ["can"], others: ["box", "ball"], fb: "{name}" + HAS + FLAT + "，" + ALSO + CURV + "。", show: "both" },
  roll:      { q: WHICH + EASY + ROLL + "？", want: ["can", "ball"], others: ["box", "box"], fb: "{name}" + HAS + CURV + "，" + EASY + ROLL + "。", move: "roll" },
  noroll:    { q: WHICH + HARD + ROLL + "？", want: ["box"], others: ["can", "ball"], fb: "{name}" + ONLY + FLAT + "，" + HARD + ROLL + "。", move: "roll" },
  stack:     { q: WHICH + EASY + STACK + "？", want: ["box", "can"], others: ["ball", "ball"], fb: "{name}" + HAS + FLAT + "，" + EASY + STACK + "。", move: "stack" },
  nostack:   { q: WHICH + HARD + STACK + "？", want: ["ball"], others: ["box", "can"], fb: "{name}" + ONLY + CURV + "，" + HARD + STACK + "。", move: "stack" },
  rollstack: { q: WHICH + EASY + STACK + "，也(ㄧㄝˇ)" + EASY + ROLL + "？", want: ["can"], others: ["box", "ball"],
               fb: "{name}" + HAS + FLAT + "，" + ALSO + CURV + "，" + EASY + STACK + "，也(ㄧㄝˇ)" + EASY + ROLL + "。", show: "both" }
};
/* 滾滾看、堆堆看（學一學）的說明 */
var MOVE_TEXT = {
  roll:  { box: BOX + ONLY + FLAT + "，" + HARD + ROLL + "。", can: CAN + HAS + CURV + "，" + EASY + ROLL + "。", ball: BALL + ONLY + CURV + "，" + EASY + ROLL + "。" },
  stack: { box: BOX + HAS + FLAT + "，" + EASY + STACK + "。", can: CAN + HAS + FLAT + "，" + EASY + STACK + "。", ball: BALL + ONLY + CURV + "，" + HARD + STACK + "。" }
};
var MOVE_ASK = "選(ㄒㄩㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)，再(ㄗㄞˋ)按(ㄢˋ)「滾(ㄍㄨㄣˇ)滾(ㄍㄨㄣˇ)看(ㄎㄢˋ)」或(ㄏㄨㄛˋ)「堆(ㄉㄨㄟ)堆(ㄉㄨㄟ)看(ㄎㄢˋ)」。";
var MOVE_BTN = { roll: "▶ 滾(ㄍㄨㄣˇ)滾(ㄍㄨㄣˇ)看(ㄎㄢˋ)", stack: "▶ 堆(ㄉㄨㄟ)堆(ㄉㄨㄟ)看(ㄎㄢˋ)" };
var FACES_Q = "哪(ㄋㄚˇ)些(ㄒㄧㄝ)面(ㄇㄧㄢˋ)是(ㄕˋ)平(ㄆㄧㄥˊ)平(ㄆㄧㄥˊ)的(˙ㄉㄜ)？哪(ㄋㄚˇ)些(ㄒㄧㄝ)面(ㄇㄧㄢˋ)是(ㄕˋ)彎(ㄨㄢ)彎(ㄨㄢ)的(˙ㄉㄜ)？按(ㄢˋ)按(ㄢˋ)看(ㄎㄢˋ)。";
var FACES_BTN = { flat: "▶ " + FLAT, curve: "▶ " + CURV };
var FACES_TEXT = { flat: BOX + "和(ㄏㄢˋ)" + CAN + HAS + FLAT + "，" + BALL + NOHAS + FLAT + "。",
                   curve: CAN + "和(ㄏㄢˋ)" + BALL + HAS + CURV + "，" + BOX + NOHAS + CURV + "。" };

/* 圖形 */
var OPT_SHAPES = SHAPE_IDS.map(function (t) { return { v: t, h: SHAPES[t].name }; });
var Q_STAMP = "{name}畫(ㄏㄨㄚˋ)斜(ㄒㄧㄝˊ)線(ㄒㄧㄢˋ)的(˙ㄉㄜ)面(ㄇㄧㄢˋ)，可(ㄎㄜˇ)以(ㄧˇ)印(ㄧㄣˋ)出(ㄔㄨ)什(ㄕㄣˊ)麼(˙ㄇㄜ)圖(ㄊㄨˊ)形(ㄒㄧㄥˊ)？";
var FB_STAMP = "{name}畫(ㄏㄨㄚˋ)斜(ㄒㄧㄝˊ)線(ㄒㄧㄢˋ)的(˙ㄉㄜ)面(ㄇㄧㄢˋ)，可(ㄎㄜˇ)以(ㄧˇ)印(ㄧㄣˋ)出(ㄔㄨ){shape}。";
var STAMP_ASK = "點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)，把(ㄅㄚˇ)畫(ㄏㄨㄚˋ)斜(ㄒㄧㄝˊ)線(ㄒㄧㄢˋ)的(˙ㄉㄜ)面(ㄇㄧㄢˋ)印(ㄧㄣˋ)在(ㄗㄞˋ)紙(ㄓˇ)上(ㄕㄤˋ)。";
var Q_NAME = "這(ㄓㄜˋ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)圖(ㄊㄨˊ)形(ㄒㄧㄥˊ)？";
var FB_NAME = "這(ㄓㄜˋ)是(ㄕˋ){shape}。";
var FB_TURN = "這(ㄓㄜˋ)是(ㄕˋ){shape}。轉(ㄓㄨㄢˇ)了(˙ㄌㄜ)方(ㄈㄤ)向(ㄒㄧㄤˋ)，還(ㄏㄞˊ)是(ㄕˋ){shape}。";
var Q_PICKSHAPE = "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ){shape}？" + TAP;
var FB_PICKSHAPE = "亮(ㄌㄧㄤˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)的(˙ㄉㄜ)這(ㄓㄜˋ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ){shape}。";
var Q_LIFE = "{name}看(ㄎㄢˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)形(ㄒㄧㄥˊ)狀(ㄓㄨㄤˋ)？";
var FB_LIFE = "{name}看(ㄎㄢˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)是(ㄕˋ){shape}的(˙ㄉㄜ)。";
/* 生活裡的東西（固定的題庫） */
var LIFE = [
  { id: "clock", name: "時(ㄕˊ)鐘(ㄓㄨㄥ)", shape: "circ" },
  { id: "plate", name: "盤(ㄆㄢˊ)子(˙ㄗ)", shape: "circ" },
  { id: "door", name: "門(ㄇㄣˊ)", shape: "rect" },
  { id: "cover", name: "書(ㄕㄨ)的(˙ㄉㄜ)封(ㄈㄥ)面(ㄇㄧㄢˋ)", shape: "rect" },
  { id: "paper", name: "色(ㄙㄜˋ)紙(ㄓˇ)", shape: "sq" },
  { id: "window", name: "窗(ㄔㄨㄤ)戶(ㄏㄨˋ)", shape: "sq" },
  { id: "flag", name: "旗(ㄑㄧˊ)子(˙ㄗ)", shape: "tri" },
  { id: "roof", name: "屋(ㄨ)頂(ㄉㄧㄥˇ)", shape: "tri" }
];

/* 數圖形 */
var Q_COUNT = "圖(ㄊㄨˊ)裡(ㄌㄧˇ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ){shape}？數(ㄕㄨˇ)數(ㄕㄨˇ)看(ㄎㄢˋ)。";
var COUNT_ROW = ["有(ㄧㄡˇ)", "個(˙ㄍㄜ){shape}"];
var FB_COUNT = "有(ㄧㄡˇ) {n} 個(˙ㄍㄜ){shape}。";

/* 遊戲：堆高塔 */
var GAME_INTRO = "把(ㄅㄚˇ)東(ㄉㄨㄥ)西(˙ㄒㄧ)一(ㄧˊ)個(˙ㄍㄜ)一(ㄧˊ)個(˙ㄍㄜ)堆(ㄉㄨㄟ)上(ㄕㄤˋ)去(ㄑㄩˋ)，堆(ㄉㄨㄟ)一(ㄧˊ)座(ㄗㄨㄛˋ)高(ㄍㄠ)塔(ㄊㄚˇ)！";
var GAME_Q = "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)可(ㄎㄜˇ)以(ㄧˇ)堆(ㄉㄨㄟ)上(ㄕㄤˋ)去(ㄑㄩˋ)？" + TAP;
var GAME_YES = "{name}" + HAS + FLAT + "，" + EASY + STACK + "。";
var GAME_NO = "{name}" + ONLY + CURV + "，" + HARD + STACK + "。換(ㄏㄨㄢˋ)一(ㄧˊ)個(˙ㄍㄜ)試(ㄕˋ)試(ㄕˋ)看(ㄎㄢˋ)。";
var GAME_OK = "堆(ㄉㄨㄟ)得(˙ㄉㄜ)又(ㄧㄡˋ)高(ㄍㄠ)又(ㄧㄡˋ)穩(ㄨㄣˇ)！";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 6 }],
  acts: [
    { id: "sort", name: "分(ㄈㄣ)三(ㄙㄢ)類(ㄌㄟˋ)" },
    { id: "feel", name: "摸(ㄇㄛ)摸(ㄇㄛ)看(ㄎㄢˋ)" },
    { id: "shape", name: "認(ㄖㄣˋ)識(ㄕˋ)圖(ㄊㄨˊ)形(ㄒㄧㄥˊ)" },
    { id: "find", name: "數(ㄕㄨˇ)圖(ㄊㄨˊ)形(ㄒㄧㄥˊ)" },
    { id: "game", name: "堆(ㄉㄨㄟ)高(ㄍㄠ)塔(ㄊㄚˇ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 畫圖（都回傳 HTML；不碰畫面，node 也可以跑） ----------------
   立體的東西畫在 100 × 100 裡。每一個面都有 class：ff＝平平的面、fc＝彎彎的面（「亮起來」的時候用），fs＝要畫斜線（拿來印）的那一面。 */
var zy = G1.zy;
var INK = "#2b2d42", ST = ' stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"';
var COLORS = ["#ff6b6b", "#4d96ff", "#ffc233", "#2ec4b6", "#b27aed", "#ff9f1c"];
function n1(v) { return Math.round(v * 10) / 10; }
function ri(lo, hi) { return G1M.rand(lo, hi); }
/* 斜線：每一張圖自己帶一個 pattern（代號不重複），不會因為別的分頁藏起來就畫不出來 */
var uid = 0;
function hatch() {
  var id = "u5h" + (++uid);
  return { fill: "url(#" + id + ")", def: '<defs><pattern id="' + id + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    '<rect width="7" height="7" fill="#fff"/><line x1="1.5" y1="0" x2="1.5" y2="7" stroke="' + INK + '" stroke-width="2.5"/></pattern></defs>' };
}
/* 盒子：前面是正的長方形（或正方形），上面和右邊各看到一面 */
var BOX_DECO = {
  gift: '<rect x="38" y="40" width="8" height="48" fill="#ffd166"/>',
  tissue: '<circle cx="24" cy="66" r="4" fill="#fff"/><circle cx="38" cy="66" r="4" fill="#fff"/><circle cx="52" cy="66" r="4" fill="#fff"/>',
  cookiebox: '<circle cx="46" cy="52" r="12" fill="#c68642"/><circle cx="42" cy="48" r="2" fill="#5a3a22"/><circle cx="50" cy="54" r="2" fill="#5a3a22"/><circle cx="44" cy="57" r="2" fill="#5a3a22"/>',
  pencilbox: '<rect x="38" y="62" width="8" height="8" rx="2" fill="#ffd166"/>'
};
var BOX_TOP = {
  gift: '<polygon points="38,40 58,28 66,28 46,40" fill="#ffd166"/><ellipse cx="46" cy="30" rx="7" ry="4" fill="#ffb703"' + ST + '/><ellipse cx="60" cy="30" rx="7" ry="4" fill="#ffb703"' + ST + "/>",
  tissue: '<ellipse cx="51" cy="44" rx="15" ry="4" fill="#fff"' + ST + '/><path d="M43,44 Q45,24 52,30 Q58,20 60,44Z" fill="#fff"' + ST + "/>"
};
function boxInner(id, hf) {
  var b = OBJ[id].box, x = b.x, y = b.y, w = b.w, h = b.h, dx = b.d, dy = -Math.round(b.d * 0.6);
  return '<polygon class="ff" points="' + [x, y, x + dx, y + dy, x + w + dx, y + dy, x + w, y].join(",") + '" fill="' + b.c[1] + '"' + ST + "/>" +
    '<polygon class="ff" points="' + [x + w, y, x + w + dx, y + dy, x + w + dx, y + h + dy, x + w, y + h].join(",") + '" fill="' + b.c[2] + '"' + ST + "/>" +
    '<rect class="ff fs" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (hf || b.c[0]) + '"' + ST + "/>" +
    (hf ? "" : (BOX_DECO[id] || "")) + (BOX_TOP[id] || "");
}
/* 三角形盒子：前面是三角形，右邊看到一個斜斜的面 */
function triInner(hf) {
  return '<polygon class="ff" points="62,82 88,66 63,22 37,38" fill="#3aaea0"' + ST + "/>" +
    '<polygon class="ff fs" points="12,82 62,82 37,38" fill="' + (hf || "#6fd6c8") + '"' + ST + "/>";
}
/* 罐子：上面是平平的圓，旁邊是彎彎的面 */
function band(c, y1, y2, fill, extra) {
  var x1 = c.cx - c.rx, x2 = c.cx + c.rx;
  return '<path d="M' + x1 + "," + y1 + " A" + c.rx + "," + c.ry + " 0 0 0 " + x2 + "," + y1 + " L" + x2 + "," + y2 + " A" + c.rx + "," + c.ry + " 0 0 1 " + x1 + "," + y2 + 'Z" fill="' + fill + '"' + (extra || "") + "/>";
}
var CAN_DECO = {
  can: function (c) { return band(c, 46, 68, "#e63946") + '<ellipse cx="50" cy="64" rx="11" ry="6" fill="#fff" opacity=".9"/>'; },
  tea: function (c) { return band(c, 18, 28, "#2d6a4f") + '<ellipse cx="50" cy="60" rx="7" ry="11" fill="#d8f3dc"/>'; },
  tin: function () { return '<circle cx="26" cy="68" r="4" fill="#ffd166"/><circle cx="50" cy="73" r="4" fill="#ffd166"/><circle cx="74" cy="68" r="4" fill="#ffd166"/>'; },
  drink: function (c) { return band(c, 42, 66, "#fff", ' opacity=".85"') + '<circle cx="50" cy="59" r="6" fill="#ff9f1c"/>'; }
};
function canInner(id, hf) {
  var c = OBJ[id].can, x1 = c.cx - c.rx, x2 = c.cx + c.rx, yb = c.y + c.h;
  return '<path class="fc" d="M' + x1 + "," + c.y + " L" + x1 + "," + yb + " A" + c.rx + "," + c.ry + " 0 0 0 " + x2 + "," + yb + " L" + x2 + "," + c.y + 'Z" fill="' + c.c[0] + '"' + ST + "/>" +
    CAN_DECO[id](c) + '<ellipse class="ff fs" cx="' + c.cx + '" cy="' + c.y + '" rx="' + c.rx + '" ry="' + c.ry + '" fill="' + (hf || c.c[1]) + '"' + ST + "/>" +
    (!hf && id === "drink" ? '<ellipse cx="50" cy="20" rx="5" ry="1.8" fill="#9aa5b1"/>' : "");
}
/* 球：底都在 y＝88 */
var BALL_BASE = 88;
var BALL_DECO = {
  basket: '<path d="M50,16 L50,88 M14,52 L86,52 M26,25 Q44,52 26,79 M74,25 Q56,52 74,79" fill="none" stroke="#6b3410" stroke-width="2"/>',
  beach: '<path d="M50,22 A33,33 0 0 0 50,88 Q30,55 50,22Z" fill="#ff6b6b"/><path d="M50,22 A33,33 0 0 1 50,88 Q70,55 50,22Z" fill="#4d96ff"/><path d="M50,22 Q38,55 50,88 Q62,55 50,22Z" fill="#ffd166"/>',
  marble: '<path d="M40,70 Q50,58 60,70 Q50,82 40,70Z" fill="#ff6b9a" opacity=".85"/>',
  tennis: '<path d="M30,46 Q50,62 30,78 M70,46 Q50,62 70,78" fill="none" stroke="#fff" stroke-width="3"/>',
  soccer: '<polygon points="50,44 61,52 57,65 43,65 39,52" fill="' + INK + '"/><path d="M50,44 L50,28 M61,52 L76,47 M57,65 L66,78 M43,65 L34,78 M39,52 L24,47" stroke="' + INK + '" stroke-width="2"/>'
};
function ballInner(id) {
  var b = OBJ[id].ball, cy = BALL_BASE - b.r;
  return '<circle class="fc" cx="50" cy="' + cy + '" r="' + b.r + '" fill="' + b.c + '"' + ST + "/>" + BALL_DECO[id] +
    '<circle cx="50" cy="' + cy + '" r="' + b.r + '" fill="none"' + ST + "/>" +
    '<ellipse cx="' + n1(50 - b.r * 0.38) + '" cy="' + n1(cy - b.r * 0.45) + '" rx="' + n1(b.r * 0.2) + '" ry="' + n1(b.r * 0.11) + '" fill="#fff" opacity=".75"/>';
}
function objInner(id, hf) {
  var o = OBJ[id];
  return o.box ? boxInner(id, hf) : o.can ? canInner(id, hf) : o.ball ? ballInner(id) : triInner(hf);
}
/* 一個東西的圖。o.hatch：那個平平的面畫斜線 */
function objSVG(id, o) {
  var h = o && o.hatch ? hatch() : null;
  return '<svg class="u5-obj" data-obj="' + id + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + (h ? h.def : "") + objInner(id, h && h.fill) + "</svg>";
}
/* 堆疊的時候要對齊的點：top 上面那個面的中心、bot 下面那個面的中心、low 最低的地方（放在地上用） */
function anchors(id) {
  var o = OBJ[id], b = o.box, c = o.can, r, dx, dy;
  if (b) { dx = b.d / 2; dy = -Math.round(b.d * 0.6) / 2; return { top: [b.x + b.w / 2 + dx, b.y + dy], bot: [b.x + b.w / 2 + dx, b.y + b.h + dy], low: b.y + b.h }; }
  if (c) return { top: [c.cx, c.y], bot: [c.cx, c.y + c.h], low: c.y + c.h + c.ry };
  r = o.ball ? o.ball.r : 22;
  return { top: [50, BALL_BASE - 2 * r], bot: [50, BALL_BASE], low: BALL_BASE };
}

/* 平面圖形。一個圖形：{ t 哪一種, x、y 中心, s 大小（正方形的邊、長方形短的那一邊、三角形的底、圓形的直徑）,
                         a 長方形「長邊是短邊的幾倍」／三角形「高是底的幾倍」, r 轉幾度, v 三角形的樣子（1＝直角）, c 顏色 }
   拼貼畫裡的三角形也可以直接給三個頂點：{ t: "tri", pts: [[x, y], [x, y], [x, y]] }。 */
/* 圖形「中間」的那一點（做記號、標 1、2、3 用）。三角形用三個頂點的平均，才會落在三角形裡面。local：還沒轉、還沒移的位置 */
function triLocal(sh) { var h = sh.s * sh.a; return [sh.v ? -sh.s / 6 : 0, h / 6]; }
function shapeCenter(sh) {
  var l, r;
  if (sh.pts) return [n1((sh.pts[0][0] + sh.pts[1][0] + sh.pts[2][0]) / 3), n1((sh.pts[0][1] + sh.pts[1][1] + sh.pts[2][1]) / 3)];
  if (sh.t !== "tri") return [sh.x, sh.y];
  l = triLocal(sh); r = (sh.r || 0) * Math.PI / 180;
  return [n1(sh.x + l[0] * Math.cos(r) - l[1] * Math.sin(r)), n1(sh.y + l[0] * Math.sin(r) + l[1] * Math.cos(r))];
}
function shapeEl(sh) {
  var c = shapeCenter(sh), fill = ' fill="' + (sh.c || "#fff") + '"' + ST, s = sh.s, w, h, body, l = sh.t === "tri" && !sh.pts ? triLocal(sh) : [0, 0];
  var mk = '<circle class="u5-mk" cx="' + n1(l[0]) + '" cy="' + n1(l[1]) + '" r="7" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>';
  var open = '<g class="u5-s" data-s="' + sh.t + '" data-cx="' + c[0] + '" data-cy="' + c[1] + '"';
  if (sh.pts) return open + '><polygon points="' + sh.pts.map(function (p) { return p.join(","); }).join(" ") + '"' + fill + '/><g transform="translate(' + c[0] + "," + c[1] + ')">' + mk + "</g></g>";
  if (sh.t === "sq") body = '<rect x="' + (-s / 2) + '" y="' + (-s / 2) + '" width="' + s + '" height="' + s + '"' + fill + "/>";
  else if (sh.t === "rect") { w = n1(s * sh.a); body = '<rect x="' + (-w / 2) + '" y="' + (-s / 2) + '" width="' + w + '" height="' + s + '"' + fill + "/>"; }
  else if (sh.t === "circ") body = '<circle r="' + (s / 2) + '"' + fill + "/>";
  else { h = n1(s * sh.a); body = '<polygon points="' + [-s / 2, h / 2, s / 2, h / 2, sh.v ? -s / 2 : 0, -h / 2].join(",") + '"' + fill + "/>"; }
  return open + ' transform="translate(' + sh.x + "," + sh.y + ") rotate(" + (sh.r || 0) + ')">' + body + mk + "</g>";
}
/* 一張圖（320 × 210），裡面有很多圖形 */
var SW = 320, SH = 210;
function sceneSVG(shapes) {
  return '<svg class="u5-scene" viewBox="0 0 ' + SW + " " + SH + '" aria-hidden="true" focusable="false">' + shapes.map(shapeEl).join("") + "</svg>";
}
/* 一個圖形（選項、題目用，120 × 120） */
function oneShape(sh) {
  return '<svg class="u5-shape" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + shapeEl(sh) + "</svg>";
}
function shapeIcon(t) {
  return '<svg class="u5-ico" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    shapeEl({ t: t, x: 20, y: t === "tri" ? 21 : 20, s: t === "rect" ? 18 : t === "tri" ? 32 : 30, a: t === "rect" ? 2 : 0.9, c: "#fff" }) + "</svg>";
}
/* 生活裡的東西（120 × 120） */
var LIFE_DRAW = {
  clock: function () {
    var s = '<circle cx="60" cy="60" r="50" fill="#fff" stroke="' + INK + '" stroke-width="5"/>', k, a;
    for (k = 0; k < 12; k++) { a = k * Math.PI / 6; s += '<line x1="' + n1(60 + 40 * Math.sin(a)) + '" y1="' + n1(60 - 40 * Math.cos(a)) + '" x2="' + n1(60 + 45 * Math.sin(a)) + '" y2="' + n1(60 - 45 * Math.cos(a)) + '" stroke="' + INK + '" stroke-width="3"/>'; }
    return s + '<line x1="60" y1="60" x2="60" y2="26" stroke="#4d96ff" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="60" x2="80" y2="72" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="' + INK + '"/>';
  },
  plate: function () { return '<circle cx="60" cy="60" r="50" fill="#fff"' + ST + '/><circle cx="60" cy="60" r="33" fill="#f1f5f9" stroke="#c7d0db" stroke-width="2"/>'; },
  door: function () { return '<rect x="36" y="6" width="48" height="108" fill="#c68642"' + ST + '/><rect x="43" y="14" width="34" height="38" fill="none" stroke="#8d5a2b" stroke-width="2"/><rect x="43" y="60" width="34" height="46" fill="none" stroke="#8d5a2b" stroke-width="2"/><circle cx="76" cy="62" r="3.5" fill="#ffd166"' + ST + "/>"; },
  cover: function () { return '<rect x="30" y="8" width="60" height="104" fill="#4d96ff"' + ST + '/><rect x="42" y="24" width="36" height="6" fill="#fff"/><rect x="42" y="36" width="24" height="5" fill="#fff" opacity=".8"/><circle cx="60" cy="76" r="14" fill="#ffd166"/>'; },
  paper: function () { return '<rect x="18" y="18" width="84" height="84" fill="#ff8fab"' + ST + "/>"; },
  window: function () { return '<rect x="16" y="16" width="88" height="88" fill="#cfe8fb" stroke="#8d5a2b" stroke-width="7"/><path d="M60,16 L60,104 M16,60 L104,60" stroke="#8d5a2b" stroke-width="4"/>'; },
  flag: function () { return '<line x1="26" y1="8" x2="26" y2="114" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/><polygon points="28,14 28,70 104,42" fill="#ff6b6b"' + ST + "/>"; },
  roof: function () { return '<rect x="30" y="58" width="60" height="52" fill="#f1f5f9" stroke="#c7d0db" stroke-width="2"/><rect x="52" y="80" width="16" height="30" fill="#e2e8f0" stroke="#c7d0db" stroke-width="2"/><polygon points="12,58 108,58 60,12" fill="#ff6b6b"' + ST + "/>"; }
};
function lifeSVG(id) { return '<svg class="u5-shape" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + LIFE_DRAW[id]() + "</svg>"; }

/* 題目上面的圖：一個東西＋名稱 */
function onePic(id, o) { return '<span class="u5-one">' + objSVG(id, o) + "<b>" + zy(OBJ[id].name) + "</b></span>"; }
/* 幾個東西排一排。o.tap 每一個都是按鈕 */
function picksPic(ids, o) {
  var tag = o && o.tap ? "button" : "span";
  return '<span class="u5-picks">' + ids.map(function (id, k) {
    return "<" + tag + (tag === "button" ? ' type="button"' : "") + ' class="u5-pick" data-i="' + k + '" data-obj="' + id + '">' + objSVG(id) + "<b>" + zy(OBJ[id].name) + "</b></" + tag + ">";
  }).join("") + "</span>";
}
/* 四個圖形排成 2 × 2，每一個都是按鈕 */
function shapesPic(list) {
  return '<span class="u5-picks u5-four">' + list.map(function (sh, k) {
    return '<button type="button" class="u5-pick" data-i="' + k + '">' + oneShape(sh) + "</button>";
  }).join("") + "</span>";
}

/* ---------------- 出題 ---------------- */
/* 放在哪一類。type："opts" 三個選項（小測驗）、"bin" 放進三個盤子（分類那一頁；tray 是盤子裡已經有的東西） */
function kindItem(id, tray) {
  var o = OBJ[id], map = { name: o.name, kind: KINDS[o.kind].name };
  return { kind: "kind", type: tray ? "bin" : "opts", obj: id, ans: o.kind, tray: tray, optCls: "u5-opts3",
           opts: KIND_IDS.map(function (k) { return { v: k, h: KINDS[k].name }; }),
           pic: onePic(id), q: fmt(Q_KIND, map), fb: fmt(FB_KIND, map) };
}
/* 摸摸看。mode 是 FEEL 裡的哪一種；ids 是畫面上的三個東西（照順序），裡面剛好有一個符合 */
function feelItem(mode, ids) {
  var f = FEEL[mode], ans = -1, k;
  for (k = 0; k < ids.length; k++) if (f.want.indexOf(OBJ[ids[k]].kind) >= 0) ans = k;
  return { kind: "feel", type: "pick", mode: mode, ids: ids, ans: ans, show: f.show, move: f.move,
           pic: picksPic(ids, { tap: true }), q: f.q + TAP, fb: fmt(f.fb, { name: OBJ[ids[ans]].name }), reveal: feelReveal };
}
function randFeel(mode) {
  var f = FEEL[mode], mv = !!f.move || mode === "rollstack", want = G1M.pickOne(idsOf(G1M.pickOne(f.want), mv)), ids = [want], pool, k;
  for (k = 0; k < f.others.length; k++) {
    pool = idsOf(f.others[k], mv).filter(function (id) { return ids.indexOf(id) < 0; });
    ids.push(G1M.pickOne(pool));
  }
  return feelItem(mode, G1M.shuffle(ids));
}
/* 畫斜線的面可以印出什麼圖形 */
function stampItem(id) {
  var o = OBJ[id], map = { name: o.name, shape: SHAPES[o.face].name };
  return { kind: "stamp", type: "opts", obj: id, ans: o.face, optCls: "u5-opts2",
           opts: SHAPE_IDS.map(function (t) { return { v: t, h: shapeIcon(t) + SHAPES[t].name }; }),
           pic: onePic(id, { hatch: true }), q: fmt(Q_STAMP, map), fb: fmt(FB_STAMP, map), reveal: stampReveal };
}
/* 一個圖形（題目用的大小）。r 轉幾度 */
function bigShape(t, r) {
  var c = G1M.pickOne(COLORS);
  if (t === "sq") return { t: t, x: 60, y: 60, s: 64, r: r, c: c };
  if (t === "rect") return { t: t, x: 60, y: 60, s: 40, a: G1M.pickOne([1.8, 2.2]), r: r, c: c };
  if (t === "circ") return { t: t, x: 60, y: 60, s: 76, r: 0, c: c };
  return { t: t, x: 60, y: 62, s: 76, a: G1M.pickOne([0.8, 1]), v: ri(0, 1), r: r, c: c };
}
var TURNS = { sq: [0, 45, 20], rect: [0, 90, 30], tri: [0, 180, 90, 35], circ: [0] };
function randShape(t) { return bigShape(t, G1M.pickOne(TURNS[t])); }
/* 這是什麼圖形（圖形可以是轉過的） */
function nameItem(sh) {
  var map = { shape: SHAPES[sh.t].name };
  return { kind: "name", type: "opts", shape: sh, ans: sh.t, optCls: "u5-opts2", opts: OPT_SHAPES,
           pic: oneShape(sh), q: Q_NAME, fb: fmt(sh.r ? FB_TURN : FB_NAME, map) };
}
/* 四個圖形（四種各一個），哪一個是某一種 */
function pickShapeItem(list, want) {
  var ans = list.map(function (s) { return s.t; }).indexOf(want), map = { shape: SHAPES[want].name };
  return { kind: "pickshape", type: "pick", list: list, want: want, ans: ans,
           pic: shapesPic(list), q: fmt(Q_PICKSHAPE, map), fb: fmt(FB_PICKSHAPE, map), reveal: hitReveal };
}
function randPickShape() { return pickShapeItem(G1M.shuffle(SHAPE_IDS).map(randShape), G1M.pickOne(SHAPE_IDS)); }
/* 生活裡的東西看起來是什麼形狀 */
function lifeItem(k) {
  var L = LIFE[k], map = { name: L.name, shape: SHAPES[L.shape].name };
  return { kind: "life", type: "opts", life: L.id, ans: L.shape, optCls: "u5-opts2", opts: OPT_SHAPES,
           pic: lifeSVG(L.id), q: fmt(Q_LIFE, map), fb: fmt(FB_LIFE, map) };
}
/* 數圖形：shapes 是圖上所有的圖形，ask 問哪一種有幾個 */
function countItem(shapes, ask, scene) {
  var n = shapes.filter(function (s) { return s.t === ask; }).length, map = { shape: SHAPES[ask].name, n: n };
  return { kind: "count", type: "num", shapes: shapes, ask: ask, scene: scene, ans: n,
           pic: sceneSVG(shapes), q: fmt(Q_COUNT, map), row: [COUNT_ROW[0], fmt(COUNT_ROW[1], map)], fb: fmt(FB_COUNT, map), setup: markSetup, reveal: countReveal };
}
/* 散開的圖形：畫面分成 5 × 3 格，一格最多放一個（不會疊在一起），大小、方向、顏色都隨機 */
function scatter(counts) {
  var cells = [], list = [], k;
  for (k = 0; k < 15; k++) cells.push(k);
  cells = G1M.shuffle(cells);
  SHAPE_IDS.forEach(function (t) {
    for (var j = 0; j < counts[t]; j++) {
      var cell = cells.pop(), sh = { t: t, x: 34 + 63 * (cell % 5) + ri(-3, 3), y: 35 + 70 * Math.floor(cell / 5) + ri(-4, 4), c: G1M.pickOne(COLORS) };
      if (t === "sq") { sh.s = ri(28, 36); sh.r = G1M.pickOne([0, 0, 45, 20]); }
      else if (t === "rect") { sh.s = ri(18, 22); sh.a = G1M.pickOne([1.8, 2, 2.2]); sh.r = G1M.pickOne([0, 90, 0, 90, 25, -25]); }
      else if (t === "circ") { sh.s = ri(28, 42); sh.r = 0; }
      else { sh.s = ri(32, 40); sh.a = G1M.pickOne([0.8, 0.9, 1]); sh.v = ri(0, 1); sh.r = G1M.pickOne([0, 180, 90, -90, 30]); }
      list.push(sh);
    }
  });
  return G1M.shuffle(list);
}
/* 一共 7～12 個圖形；問的那一種 2～7 個，剩下的隨便分給另外三種 */
function randScatter() {
  var total = ri(7, 12), ask = G1M.pickOne(SHAPE_IDS), n = ri(2, Math.min(7, total - 2)), counts = { sq: 0, rect: 0, tri: 0, circ: 0 }, rest = SHAPE_IDS.filter(function (t) { return t !== ask; }), k;
  counts[ask] = n;
  for (k = 0; k < total - n; k++) counts[G1M.pickOne(rest)]++;
  return countItem(scatter(counts), ask, "scatter");
}
/* 拼貼畫：房子、火箭、火車、機器人。每一張有幾個地方每次不一樣（窗戶幾個、輪子幾個…）。 */
function sq(x, y, s, r) { return { t: "sq", x: x, y: y, s: s, r: r || 0 }; }
function rc(x, y, w, h) { return w >= h ? { t: "rect", x: x, y: y, s: h, a: n1(w / h), r: 0 } : { t: "rect", x: x, y: y, s: w, a: n1(h / w), r: 90 }; }
function ci(x, y, d) { return { t: "circ", x: x, y: y, s: d, r: 0 }; }
function tp(a, b, c) { return { t: "tri", pts: [a, b, c] }; }
var COLLAGE = {
  house: function () {
    var L = [ci(40, 36, 36)], nC = ri(0, 2), nW = ri(1, 2);
    if (nC > 0) L.push(ci(104, 30, 26));
    if (nC > 1) L.push(ci(138, 36, 22));
    L.push(sq(196, 146, 96), tp([136, 98], [256, 98], [196, 46]), rc(196, 170, 24, 46), sq(170, 126, 22));
    if (nW > 1) L.push(sq(222, 126, 22));
    if (Math.random() < 0.7) L.push(rc(70, 176, 12, 34), tp([46, 160], [94, 160], [70, 104]));
    return L;
  },
  rocket: function () {
    var L = [], nWin = ri(1, 3), nF = ri(1, 3), nS = ri(0, 2), fl = [tp([134, 154], [150, 154], [142, 182]), tp([152, 154], [168, 154], [160, 186]), tp([170, 154], [186, 154], [178, 182])];
    if (Math.random() < 0.6) L.push(ci(270, 40, 40));
    if (nS > 0) L.push(sq(50, 60, 26, 20));
    if (nS > 1) L.push(sq(274, 150, 24));
    L.push(rc(160, 100, 56, 100), tp([132, 50], [188, 50], [160, 10]), tp([132, 150], [132, 112], [104, 150]), tp([188, 150], [188, 112], [216, 150]));
    [ci(160, 72, 24), ci(160, 102, 24), ci(160, 132, 24)].slice(0, nWin).forEach(function (s) { L.push(s); });
    (nF === 1 ? [fl[1]] : nF === 2 ? [fl[0], fl[2]] : fl).forEach(function (s) { L.push(s); });
    return L;
  },
  train: function () {
    var L = [], nCars = ri(1, 2), nS = ri(0, 2);
    if (nS > 0) L.push(ci(52, 80, 18));
    if (nS > 1) L.push(ci(68, 58, 24));
    L.push(rc(46, 109, 14, 26), sq(88, 100, 44), rc(70, 140, 80, 36), tp([30, 158], [30, 134], [8, 158]), ci(50, 166, 24), ci(92, 166, 24));
    L.push(sq(154, 130, 56), ci(140, 166, 22), ci(168, 166, 22));
    if (Math.random() < 0.5) L.push(tp([132, 100], [176, 100], [154, 72]));
    if (nCars > 1) L.push(sq(226, 130, 56), ci(212, 166, 22), ci(240, 166, 22));
    return L;
  },
  robot: function () {
    var L = [], nB = ri(1, 3);
    if (Math.random() < 0.6) L.push(tp([150, 22], [170, 22], [160, 4]));
    L.push(sq(160, 50, 56), ci(146, 46, 14), ci(174, 46, 14), rc(160, 108, 100, 60), rc(98, 108, 16, 52), rc(222, 108, 16, 52));
    [ci(136, 108, 16), ci(160, 108, 16), ci(184, 108, 16)].slice(0, nB).forEach(function (s) { L.push(s); });
    L.push(rc(140, 158, 18, 40), rc(180, 158, 18, 40), sq(140, 190, 24), sq(180, 190, 24));
    return L;
  }
};
var COLLAGE_IDS = Object.keys(COLLAGE);
function randCollage(id) {
  id = id || G1M.pickOne(COLLAGE_IDS);
  var cs = G1M.shuffle(COLORS), shapes = COLLAGE[id]().map(function (s, k) { s.c = cs[k % cs.length]; return s; });
  var has = SHAPE_IDS.filter(function (t) { return shapes.some(function (s) { return s.t === t; }); });
  return countItem(shapes, G1M.pickOne(has), id);
}

var GEN = {
  /* 分三類：8 個東西（每一類至少 2 個），一個一個放進盤子 */
  sort: function () {
    var tray = { box: [], can: [], ball: [] }, ids = [];
    KIND_IDS.forEach(function (k) { G1M.shuffle(idsOf(k)).slice(0, 2).forEach(function (id) { ids.push(id); }); });
    G1M.shuffle(OBJ_IDS.filter(function (id) { return ids.indexOf(id) < 0; })).slice(0, 2).forEach(function (id) { ids.push(id); });
    return G1M.shuffle(ids).map(function (id) { return kindItem(id, tray); });
  },
  /* 摸摸看：6 題。三種面各 1 題、滾動 1 題、堆疊 1 題、又容易堆疊又容易滾動 1 題 */
  feel: function () {
    return G1M.shuffle(["flat", "curve", "both", G1M.pickOne(["roll", "noroll"]), G1M.pickOne(["stack", "nostack"]), "rollstack"].map(randFeel));
  },
  /* 圖形：6 題。印出什麼圖形 2 題、這是什麼圖形 2 題、哪一個是 1 題、生活裡的東西 1 題 */
  shape: function () {
    var faces = G1M.shuffle(SHAPE_IDS), ts = G1M.shuffle(SHAPE_IDS);
    return G1M.shuffle([randStamp(faces[0]), randStamp(faces[1]), nameItem(randShape(ts[0])), nameItem(bigShape(ts[1], G1M.pickOne(TURNS[ts[1]].slice(1)) || 0)),
                        randPickShape(), lifeItem(ri(0, LIFE.length - 1))]);
  },
  /* 數圖形：5 題。散開的 3 題、拼貼畫 2 題（兩張不一樣的） */
  find: function () {
    var cs = G1M.shuffle(COLLAGE_IDS);
    return [randScatter(), randCollage(cs[0]), randScatter(), randCollage(cs[1]), randScatter()];
  },
  /* 遊戲：堆高塔 5 層。每一層給三個東西，裡面有 1～2 顆球（堆不上去），其他是盒子、罐子 */
  game: function () {
    var steps = [], k, nb, balls, others;
    for (k = 0; k < 5; k++) {
      nb = ri(1, 2);
      balls = G1M.shuffle(idsOf("ball")).slice(0, nb);
      others = G1M.shuffle(idsOf("box", true).concat(idsOf("can", true))).slice(0, 3 - nb);
      steps.push({ ids: G1M.shuffle(balls.concat(others)) });
    }
    return steps;
  },
  /* 小測驗 10 題：放在哪一類 2、摸摸看 3、圖形 3、數圖形 2 */
  quiz: function () {
    var ks = G1M.shuffle(KIND_IDS), ms = G1M.shuffle(["flat", "curve", "both"]);
    return [kindItem(G1M.pickOne(idsOf(ks[0]))), kindItem(G1M.pickOne(idsOf(ks[1]))),
            randFeel(ms[0]), randFeel(G1M.pickOne(["roll", "noroll", "stack", "nostack"])), randFeel("rollstack"),
            randStamp(G1M.pickOne(SHAPE_IDS)), nameItem(randShape(G1M.pickOne(SHAPE_IDS))), Math.random() < 0.5 ? lifeItem(ri(0, LIFE.length - 1)) : randPickShape(),
            randScatter(), randCollage()];
  }
};
/* 印出某一種圖形的東西 */
function randStamp(face) { return stampItem(G1M.pickOne(OBJ_IDS.filter(function (id) { return OBJ[id].face === face; }))); }
GEN.kindItem = kindItem; GEN.feelItem = feelItem; GEN.stampItem = stampItem; GEN.nameItem = nameItem; GEN.pickShapeItem = pickShapeItem; GEN.lifeItem = lifeItem; GEN.countItem = countItem;
GEN.randScatter = randScatter; GEN.randCollage = randCollage; GEN.randFeel = randFeel;
GEN.OBJ = OBJ; GEN.KINDS = KINDS; GEN.SHAPES = SHAPES; GEN.LIFE = LIFE; GEN.FEEL = FEEL; GEN.COLLAGE_IDS = COLLAGE_IDS; GEN.objSVG = objSVG; GEN.anchors = anchors;
GEN.TEXT = [KINDS.box.text, KINDS.can.text, KINDS.ball.text, MOVE_ASK, MOVE_BTN.roll, MOVE_BTN.stack, FACES_Q, FACES_BTN.flat, FACES_BTN.curve, FACES_TEXT.flat, FACES_TEXT.curve,
            STAMP_ASK, GAME_INTRO, GAME_Q, GAME_YES, GAME_NO, GAME_OK].concat(Object.keys(MOVE_TEXT.roll).map(function (k) { return MOVE_TEXT.roll[k]; }), Object.keys(MOVE_TEXT.stack).map(function (k) { return MOVE_TEXT.stack[k]; }));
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
  tabs.setDone("p-learn", page.has("seen", "t-box") && page.has("seen", "t-can") && page.has("seen", "t-ball"));
  tabs.setDone("p-sort", page.isDone("sort"));
  tabs.setDone("p-feel", page.has("seen", "faces") && page.has("seen", "move") && page.isDone("feel"));
  tabs.setDone("p-shape", page.has("seen", "stamp") && page.isDone("shape"));
  tabs.setDone("p-find", page.isDone("find"));
  tabs.setDone("p-game", page.isDone("game"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 學一學看完一個：第一次得 1 顆星 */
function seen(key, el) { if (page.mark("seen", key)) { page.addStars(1, el); marks(); } }
/* 一句話＋🔊 */
function sayRow(text) { return '<div class="g1-sayrow"><p>' + zy(text) + '</p><button type="button" class="g1-say" data-say="' + G1.esc(sayOf(text)) + '" aria-label="念出來">🔊</button></div>'; }

/* ---------------- 演給他看：滾滾看、堆堆看 ---------------- */
/* 一小段動畫：ms 多久、step(0～1) 每一格要做的事。沒有 requestAnimationFrame 就直接跳到最後。 */
function anim(ms, step) {
  var raf = root.requestAnimationFrame, t0 = null;
  if (!raf) { step(1); return; }
  raf(function tick(now) {
    if (t0 === null) t0 = now;
    var t = Math.min(1, (now - t0) / ms);
    step(t);
    if (t < 1) raf(tick);
  });
}
function ease(t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
/* 把一個東西畫在舞台上：它的 (ax, ay) 這一點放在舞台的 (X, Y)，縮小成 s 倍，轉 rot 度 */
function place(X, Y, s, ax, ay, rot) { return "translate(" + n1(X) + "," + n1(Y) + ")" + (rot ? " rotate(" + n1(rot) + ")" : "") + " scale(" + s + ") translate(" + (-ax) + "," + (-ay) + ")"; }
/* （小小的彈珠也看得清楚：球不管原來多大，演的時候都畫成差不多大。）
   滾滾看：把東西放在斜坡上。球和罐子會滾下去（罐子躺著，從旁邊看是圓的）；盒子只會晃一下，留在原地。 */
function stageRoll(el, id) {
  var o = OBJ[id], s = o.ball ? n1(15 / o.ball.r * 100) / 100 : 0.42, th = Math.atan2(84, 280), deg = th * 180 / Math.PI, len = Math.sqrt(280 * 280 + 84 * 84), nx = Math.sin(th), ny = -Math.cos(th);
  var R = o.ball ? o.ball.r * s : 15, body, c, b, u0 = 0.07, u1 = 0.86;
  function P(u) { return [10 + 280 * u, 56 + 84 * u]; }
  if (o.ball) body = '<g class="u5-mv">' + objInner(id) + "</g>";
  else if (o.can) {
    c = o.can.c;
    body = '<g class="u5-mv2"><circle cx="10" cy="-6" r="' + R + '" fill="' + c[0] + '"' + ST + "/>" +
      '<g class="u5-mv"><circle r="' + R + '" fill="' + c[1] + '"' + ST + '/><circle r="' + n1(R * 0.62) + '" fill="none" stroke="' + c[0] + '" stroke-width="3"/><path d="M0,0 L0,' + (-R) + '" stroke="' + INK + '" stroke-width="2"/><circle cx="' + n1(R * 0.55) + '" cy="0" r="2" fill="' + INK + '"/></g></g>';
  } else body = '<g class="u5-mv">' + objInner(id) + "</g>";
  el.innerHTML = '<svg class="u5-stage" viewBox="0 0 300 150" aria-hidden="true" focusable="false"><polygon points="10,56 290,140 10,140" fill="#e0b97d" stroke="#8a6a3c" stroke-width="2"/>' +
    '<line x1="0" y1="141" x2="300" y2="141" stroke="#8a6a3c" stroke-width="3"/>' + body + "</svg>";
  var mv = el.querySelector(".u5-mv"), mv2 = el.querySelector(".u5-mv2");
  function setBall(u) {
    var p = P(u), cx = p[0] + R * nx, cy = p[1] + R * ny, rot = (u - u0) * len / R * 180 / Math.PI;
    if (o.ball) mv.setAttribute("transform", place(cx, cy, s, 50, BALL_BASE - o.ball.r, rot));
    else { mv2.setAttribute("transform", "translate(" + n1(cx) + "," + n1(cy) + ")"); mv.setAttribute("transform", "rotate(" + n1(rot) + ")"); }
  }
  if (o.ball || o.can) { setBall(u0); anim(1700, function (t) { setBall(u0 + (u1 - u0) * t * t); }); }
  else {
    b = o.box;
    c = P(0.12);
    mv.setAttribute("transform", place(c[0], c[1], s, b.x, b.y + b.h, deg));
    anim(900, function (t) { mv.setAttribute("transform", place(c[0], c[1], s, b.x, b.y + b.h, deg + (t < 1 ? 2.5 * Math.sin(t * Math.PI * 4) * (1 - t) : 0))); });
  }
}
/* 堆堆看：兩個一樣的東西疊起來。盒子、罐子放得穩；球放上去會滾下來。 */
function stageStack(el, id) {
  var o = OBJ[id], s = o.ball ? Math.min(1, n1(21.6 / o.ball.r * 100) / 100) : 0.6, a = anchors(id), X = 150, GY = 150, by = GY - (a.low - a.bot[1]) * s;          /* 下面那一個：bot 這一點放在 (X, by) */
  var ty = by - (a.bot[1] - a.top[1]) * s, R = o.ball ? o.ball.r * s : 0;                                      /* 上面那一個：bot 這一點要落在下面那個的 top */
  el.innerHTML = '<svg class="u5-stage" viewBox="0 0 300 170" aria-hidden="true" focusable="false"><line x1="0" y1="' + (GY + 1) + '" x2="300" y2="' + (GY + 1) + '" stroke="#8a6a3c" stroke-width="3"/>' +
    '<g transform="' + place(X, by, s, a.bot[0], a.bot[1]) + '">' + objInner(id) + '</g><g class="u5-mv">' + objInner(id) + "</g></svg>";
  var mv = el.querySelector(".u5-mv");
  function set(x, y, rot) { mv.setAttribute("transform", o.ball ? place(x, y - R, s, 50, BALL_BASE - o.ball.r, rot) : place(x, y, s, a.bot[0], a.bot[1])); }
  set(X, ty - 90, 0);
  if (!o.ball) { anim(800, function (t) { set(X, ty - 90 * (1 - ease(t)) - (t > 0.8 && t < 1 ? 3 * Math.sin((t - 0.8) * 5 * Math.PI) : 0), 0); }); return; }
  anim(2000, function (t) {                             /* 球：掉下來 → 沿著下面那顆球滾下去 → 掉到地上滾遠 */
    var ang, x, y, d;
    if (t < 0.35) { set(X, ty - 90 * (1 - ease(t / 0.35)), 0); return; }
    if (t < 0.75) { ang = (t - 0.35) / 0.4 * Math.PI / 2; x = X + 2 * R * Math.sin(ang); y = (by - R) - 2 * R * Math.cos(ang) + R; set(x, y, ang * 2 * 180 / Math.PI); return; }
    d = (t - 0.75) / 0.25;
    set(X + 2 * R + 40 * d, GY, 180 + d * 40 / R * 180 / Math.PI);
  });
}

/* ---------------- 一輪題目（round）── 和第 1、3 單元同一段 ----------------
   round(元素, 回傳題目陣列的函式, { page, id 活動代號, bonus 做完再加幾顆星, intro 開始前的說明, autoSay, onDone })
   一題的寫法： { pic 圖（HTML）, q 題目（有注音）, say 🔊 念的字（不寫就念 q）,
                 type 怎麼回答（ANS 裡的名字）："num" 用數字鍵盤填一個數／"opts" 選一個／這個單元自己加的 "pick" 點圖上的一個、"bin" 放進三個盤子,
                 ans 正確答案, fb 答完顯示（並念出來）的正確答案（有注音）, fbSay 念的字（不寫就念 fb）,
                 demo 答錯的時候下面多顯示的示範（HTML）, setup(host, s) 題目畫好以後要做的事, reveal(host, s, 對不對) 答完以後在圖上演給他看 }
   規則和 G1M.drill 一樣：答對一題 1 顆星；答錯不扣分，馬上顯示並念出正確答案。 */
var ANS = {};
/* 用數字鍵盤填一個數。s.row = [前面的字, 後面的字]，例如「有 □ 個圓形」 */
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
/* 點圖上的一個（每一個都是一顆按鈕）。s.ans 是第幾個（從 0 算） */
ANS.pick = function (host, s, done) {
  var locked = false;
  G1.each(host.querySelectorAll(".rq-pic button[data-i]"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      var ok = +b.getAttribute("data-i") === s.ans;
      if (!ok) b.classList.add("try");
      done(ok);
    });
  });
};
/* 放進三個盤子（盒子、罐子、球）。s.tray 是這一輪共用的：盤子裡已經放了哪些東西；答完，這一個會放進正確的盤子。 */
function mini(id) { return '<i class="u5-mini">' + objSVG(id) + "</i>"; }
ANS.bin = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), locked = false;
  area.innerHTML = '<div class="u5-bins">' + KIND_IDS.map(function (k) {
    return '<button type="button" class="u5-bin" data-k="' + k + '"><b>' + zy(KINDS[k].name) + '</b><span class="u5-tray">' + s.tray[k].map(mini).join("") + "</span></button>";
  }).join("") + "</div>";
  G1.each(area.querySelectorAll(".u5-bin"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      var k = b.getAttribute("data-k"), right = area.querySelector('.u5-bin[data-k="' + s.ans + '"]');
      G1.each(area.querySelectorAll(".u5-bin"), function (x) { x.disabled = true; x.classList.add(x === right ? "ok" : x === b ? "try" : "g1-dim"); });
      s.tray[s.ans].push(s.obj);
      right.querySelector(".u5-tray").insertAdjacentHTML("beforeend", mini(s.obj));
      done(k === s.ans);
    });
  });
};
/* 答完：正確的那一個亮起來 */
function hitReveal(host, s) {
  G1.each(host.querySelectorAll(".rq-pic button[data-i]"), function (b) { b.disabled = true; if (+b.getAttribute("data-i") === s.ans) b.classList.add("hit"); });
}
/* 摸摸看答完：正確的亮起來；問面的題目把平平的面、彎彎的面描出來；問滾動、堆疊的題目在下面演一次 */
function feelReveal(host, s) {
  var pic = host.querySelector(".rq-pic"), demo = host.querySelector(".rq-demo");
  hitReveal(host, s);
  if (s.show === "flat" || s.show === "both") pic.classList.add("u5-showflat");
  if (s.show === "curve" || s.show === "both") pic.classList.add("u5-showcurve");
  if (s.move) {
    demo.innerHTML = '<div class="g1m-demobox"></div>';
    (s.move === "roll" ? stageRoll : stageStack)(demo.firstChild, s.ids[s.ans]);
  }
}
/* 印出什麼圖形答完：在下面把那個面印出來 */
function facePrint(id) {
  var o = OBJ[id], b = o.box, sh;
  if (o.face === "circ") sh = { t: "circ", x: 60, y: 60, s: Math.min(96, o.can.rx * 2 + 30) };
  else if (o.face === "tri") sh = { t: "tri", x: 60, y: 62, s: 62, a: 0.88 };
  else if (o.face === "sq") sh = { t: "sq", x: 60, y: 60, s: b.w + 16 };
  else sh = b.w >= b.h ? { t: "rect", x: 60, y: 60, s: b.h + 8, a: n1(b.w / b.h), r: 0 } : { t: "rect", x: 60, y: 60, s: b.w + 8, a: n1(b.h / b.w), r: 90 };
  sh.c = "#cfe8fb";
  return '<span class="u5-print">' + objSVG(id, { hatch: true }) + "<b>➜</b>" + '<span class="u5-ink">' + oneShape(sh) + "</span><b>" + zy(SHAPES[o.face].name) + "</b></span>";
}
function stampReveal(host, s) { host.querySelector(".rq-demo").innerHTML = '<div class="g1m-demobox">' + facePrint(s.obj) + "</div>"; }
/* 數圖形：可以先點圖形做記號（點一下出現白色的圓點，再點一下拿掉） */
function markSetup(host) {
  var svgEl = host.querySelector(".rq-pic .u5-scene");
  svgEl.addEventListener("click", function (e) {
    var g = e.target && e.target.closest ? e.target.closest(".u5-s") : null;
    if (g && !svgEl.classList.contains("u5-done")) g.classList.toggle("mk");
  });
}
/* 數圖形答完：問的那一種一個一個標上 1、2、3…，其他的變淡 */
function countReveal(host, s) {
  var svgEl = host.querySelector(".rq-pic .u5-scene"), n = 0, extra = "";
  svgEl.classList.add("u5-done");
  G1.each(svgEl.querySelectorAll(".u5-s"), function (g) {
    g.classList.remove("mk");
    if (g.getAttribute("data-s") !== s.ask) { g.classList.add("u5-dim"); return; }
    n++;
    extra += '<g class="u5-n" transform="translate(' + g.getAttribute("data-cx") + "," + g.getAttribute("data-cy") + ')"><circle r="9" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '<text y="1" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="' + INK + '">' + n + "</text></g>";
  });
  svgEl.insertAdjacentHTML("beforeend", extra);
}

/* ---------------- 認識：盒子、罐子、球 ---------------- */
(function typeCards() {
  var box = $("typeBox"), rep = { box: "block", can: "can", ball: "basket" };
  box.innerHTML = '<div class="u5-types">' + KIND_IDS.map(function (k) {
    return '<button type="button" class="u5-type" data-k="' + k + '">' + objSVG(rep[k]) + "<b>" + zy(KINDS[k].name) + "</b></button>";
  }).join("") + '</div><div class="u5-out"></div>';
  G1.each(box.querySelectorAll(".u5-type"), function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-k"), text = KINDS[k].text;
      G1.each(box.querySelectorAll(".u5-type"), function (x) { x.classList.toggle("on", x === b); x.classList.remove("u5-showflat", "u5-showcurve"); });
      if (KINDS[k].flat) b.classList.add("u5-showflat");
      if (KINDS[k].curve) b.classList.add("u5-showcurve");
      box.querySelector(".u5-out").innerHTML = sayRow(text);
      G1.say(sayOf(text));
      seen("t-" + k, b);
    });
  });
})();
/* 認識：生活裡的東西（點一下念名稱） */
$("galleryBox").innerHTML = KIND_IDS.map(function (k) {
  return '<div class="u5-gal"><b class="u5-gallab">' + zy(KINDS[k].name) + '</b><span class="u5-galrow">' + idsOf(k).map(function (id) {
    return '<button type="button" class="u5-pick" data-say="' + G1.esc(sayOf(OBJ[id].name)) + '">' + objSVG(id) + "<b>" + zy(OBJ[id].name) + "</b></button>";
  }).join("") + "</span></div>";
}).join("");

/* ---------------- 分類：分三類 ---------------- */
round("sortBox", GEN.sort, { page: page, id: "sort", onDone: marks });

/* ---------------- 摸摸：平平的面、彎彎的面；滾滾看、堆堆看 ---------------- */
(function facesCard() {
  var box = $("facesBox"), used = {};
  function draw() {
    var ids = KIND_IDS.map(function (k) { return G1M.pickOne(idsOf(k, true)); });
    used = {};
    box.innerHTML = sayRow(FACES_Q) + '<div class="g1m-stage u5-facepic">' + picksPic(ids) + '</div><div class="u5-out"></div><div class="g1-btns g1-cen">' +
      ["flat", "curve"].map(function (m) { return '<button type="button" class="g1-btn g1-org u5-go" data-m="' + m + '">' + zy(FACES_BTN[m]) + "</button>"; }).join("") +
      '<button type="button" class="g1-btn g1-white u5-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    G1.each(box.querySelectorAll(".u5-go"), function (b) {
      b.addEventListener("click", function () {
        var m = b.getAttribute("data-m"), pic = box.querySelector(".u5-facepic");
        pic.classList.toggle("u5-showflat", m === "flat"); pic.classList.toggle("u5-showcurve", m === "curve");
        box.querySelector(".u5-out").innerHTML = sayRow(FACES_TEXT[m]);
        G1.say(sayOf(FACES_TEXT[m]));
        used[m] = 1;
        if (used.flat && used.curve) { box.querySelector(".u5-new").classList.remove("g1-hidden"); seen("faces", b); }
      });
    });
    box.querySelector(".u5-new").addEventListener("click", draw);
  }
  draw();
})();
(function moveCard() {
  var box = $("moveBox"), cur = "box", ids = {}, used = {};
  KIND_IDS.forEach(function (k) { ids[k] = G1M.pickOne(idsOf(k, true)); });
  box.innerHTML = sayRow(MOVE_ASK) + '<div class="u5-types">' + KIND_IDS.map(function (k) {
    return '<button type="button" class="u5-type' + (k === cur ? " on" : "") + '" data-k="' + k + '">' + objSVG(ids[k]) + "<b>" + zy(KINDS[k].name) + "</b></button>";
  }).join("") + '</div><div class="g1-btns g1-cen">' + ["roll", "stack"].map(function (m) {
    return '<button type="button" class="g1-btn g1-org u5-go" data-m="' + m + '">' + zy(MOVE_BTN[m]) + "</button>";
  }).join("") + '</div><div class="g1m-stage u5-movestage"></div><div class="u5-out"></div>';
  G1.each(box.querySelectorAll(".u5-type"), function (b) {
    b.addEventListener("click", function () {
      cur = b.getAttribute("data-k");
      G1.each(box.querySelectorAll(".u5-type"), function (x) { x.classList.toggle("on", x === b); });
      box.querySelector(".u5-movestage").innerHTML = ""; box.querySelector(".u5-out").innerHTML = "";
    });
  });
  G1.each(box.querySelectorAll(".u5-go"), function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-m"), text = MOVE_TEXT[m][cur];
      (m === "roll" ? stageRoll : stageStack)(box.querySelector(".u5-movestage"), ids[cur]);
      box.querySelector(".u5-out").innerHTML = sayRow(text);
      G1.say(sayOf(text));
      used[m] = 1;
      if (used.roll && used.stack) seen("move", b);
      G1M.reveal(box.querySelector(".u5-out"));
    });
  });
})();
round("feelBox", GEN.feel, { page: page, id: "feel", onDone: marks });

/* ---------------- 圖形：把面印下來 ---------------- */
(function stampCard() {
  var box = $("stampBox"), ids = ["block", G1M.pickOne(["cookiebox", "tissue", "pencilbox"]), "tri", G1M.pickOne(idsOf("can"))], tapped = {};
  box.innerHTML = sayRow(STAMP_ASK) + '<div class="u5-picks u5-four">' + ids.map(function (id) {
    return '<button type="button" class="u5-pick" data-obj="' + id + '">' + objSVG(id, { hatch: true }) + "<b>" + zy(OBJ[id].name) + "</b></button>";
  }).join("") + '</div><div class="g1m-stage u5-stampout"></div><div class="u5-out"></div>';
  G1.each(box.querySelectorAll(".u5-pick"), function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-obj"), text = fmt(FB_STAMP, { name: OBJ[id].name, shape: SHAPES[OBJ[id].face].name });
      G1.each(box.querySelectorAll(".u5-pick"), function (x) { x.classList.toggle("on", x === b); });
      box.querySelector(".u5-stampout").innerHTML = facePrint(id);
      box.querySelector(".u5-out").innerHTML = sayRow(text);
      G1.say(sayOf(text));
      tapped[id] = 1;
      if (Object.keys(tapped).length === ids.length) seen("stamp", b);
      G1M.reveal(box.querySelector(".u5-out"));
    });
  });
})();
round("shapeBox", GEN.shape, { page: page, id: "shape", onDone: marks });

/* ---------------- 找找：數圖形 ---------------- */
round("findBox", GEN.find, { page: page, id: "find", onDone: marks });

/* ---------------- 遊戲：堆高塔（這個單元才有） ----------------
   5 層。每一層給三個東西，點一個堆上去：盒子、罐子有平平的面，堆得上去；球只有彎彎的面，放上去會滾下來（不扣分，換一個再試）。
   一層第一次就點對得 1 顆星。 */
(function towerGame() {
  var box = $("gameBox"), steps, i, right, tower, missed, busy, S = 0.5, TW = 200, TH = 250, GY = 238;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(GAME_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="towerStart">' + zy(G1.T.start) + "</button></div>";
    $("towerStart").addEventListener("click", begin);
  }
  function begin() { steps = GEN.game().map(function (s) { s.ok = null; return s; }); i = 0; right = 0; tower = []; draw(); }
  /* 塔上每一塊的位置：每一塊的 bot 對齊下面那一塊的 top。回傳 { parts: 每一塊的 transform, top: 現在塔頂在哪裡 } */
  function layout() {
    var x = TW / 2, y = GY, parts = [];
    tower.forEach(function (id, k) {
      var a = anchors(id);
      if (k === 0) y = GY - (a.low - a.bot[1]) * S;
      parts.push({ id: id, x: x, y: y });
      y -= (a.bot[1] - a.top[1]) * S;
    });
    return { parts: parts, top: [x, y] };
  }
  function towerSVG() {
    var lay = layout();
    return '<svg class="u5-tower" viewBox="0 0 ' + TW + " " + TH + '" aria-hidden="true" focusable="false"><line x1="0" y1="' + (GY + 1) + '" x2="' + TW + '" y2="' + (GY + 1) + '" stroke="#8a6a3c" stroke-width="3"/>' +
      lay.parts.map(function (p) { var a = anchors(p.id); return '<g class="u5-part" data-obj="' + p.id + '" transform="' + place(p.x, p.y, S, a.bot[0], a.bot[1]) + '">' + objInner(p.id) + "</g>"; }).join("") + '<g class="u5-drop"></g></svg>';
  }
  function draw() {
    var st = steps[i];
    missed = false; busy = false;
    box.innerHTML = G1.progHTML(steps, i) + '<div class="u5-towerwrap">' + towerSVG() + "</div>" +
      '<div class="g1-qrow"><div class="g1-qt">' + zy(GAME_Q) + "</div>" + G1.sayBtn(GAME_Q, "念題目") + "</div>" +
      '<div class="g1m-pic u5-choices">' + picksPic(st.ids, { tap: true }) + "</div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      zy(i < steps.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".u5-choices button[data-i]"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < steps.length) draw(); else finish(); });
    if (i === 0) G1.say(sayOf(GAME_Q));
  }
  /* 一個東西從上面掉到塔頂。球：碰到塔頂以後往旁邊滾下去。 */
  function drop(id, done) {
    var lay = layout(), a = anchors(id), o = OBJ[id], g = box.querySelector(".u5-drop"), X = lay.top[0], Y = tower.length ? lay.top[1] : GY - (a.low - a.bot[1]) * S, R = o.ball ? o.ball.r * S : 0;
    g.innerHTML = objInner(id);
    function set(x, y, rot) { g.setAttribute("transform", o.ball ? place(x, y - R, S, 50, BALL_BASE - o.ball.r, rot) : place(x, y, S, a.bot[0], a.bot[1])); }
    if (!root.requestAnimationFrame) { if (o.ball) g.innerHTML = ""; else set(X, Y, 0); done(); return; }
    anim(o.ball ? 1500 : 650, function (t) {
      var d;
      if (!o.ball) { set(X, Y - 90 * (1 - ease(t)), 0); }
      else if (t < 0.4) set(X, Y - 90 * (1 - ease(t / 0.4)), 0);
      else { d = (t - 0.4) / 0.6; set(X + 70 * d, Y + (GY - Y) * d * d, d * 70 / R * 180 / Math.PI); g.setAttribute("opacity", n1(1 - d * d * d)); }
      if (t >= 1) { if (o.ball) { g.innerHTML = ""; g.removeAttribute("opacity"); } done(); }
    });
  }
  function tap(b) {
    var st = steps[i], id = st.ids[+b.getAttribute("data-i")], o = OBJ[id], fb = box.querySelector(".g1-fb"), text;
    if (busy || st.ok !== null || b.disabled) return;
    busy = true;
    if (o.kind === "ball") {                                       /* 球：放上去會滾下來 */
      missed = true; b.disabled = true; b.classList.add("try");
      text = fmt(GAME_NO, { name: o.name });
      G1.beep(false);
      G1M.fb(fb, "try", "💡 " + zy(text), sayOf(text));
      G1.say(sayOf(text));
      drop(id, function () { busy = false; });
      return;
    }
    st.ok = !missed;
    if (!missed) { right++; page.addStars(1, b); }
    b.classList.add("hit");
    G1.each(box.querySelectorAll(".u5-choices button[data-i]"), function (x) { x.disabled = true; });
    text = fmt(GAME_YES, { name: o.name }) + (i === steps.length - 1 ? GAME_OK : "");
    G1.beep(true);
    G1M.fb(fb, "good", "✅ " + zy(text), sayOf(text));
    G1.say(sayOf(text));
    drop(id, function () {
      tower.push(id);
      box.querySelector(".u5-towerwrap").innerHTML = towerSVG();
      box.querySelector(".g1-next").classList.remove("g1-hidden");
      G1M.reveal(box.querySelector(".g1-next"));
      busy = false;
    });
  }
  function finish() {
    page.addStars(1, box);
    page.finish("game", right, steps.length);
    G1.finishPanel(box, right, steps.length, right + 1, begin);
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
