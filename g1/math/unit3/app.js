/* ======================================================================
   一年級數學 第 3 單元「排順序、比多少」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（用 emoji 排一堆、一對一比較圖、數字鍵盤）。
   做法和第 7、8 單元（../unit7/、../unit8/）一樣；「一輪題目」（round）那一段和第 1 單元（../unit1/）是同一段。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 3）：
     10 以內；隊伍最多 10 個；序數第 1～第 10（從前面、後面、左邊、右邊數起）；沒有計算。
     比多少兩邊都不超過 10，**只問哪一種比較多／比較少、一樣多、夠不夠，不問多幾個**（那是第 8 單元）；不用 ＞ ＜ ＝。
     數字都是下面「出題」那一段抽的；檔案中間把出題的函式交給 node 測試用。
   用詞照課本：「按照順序填填看」「□ 的前 1 個／後 1 個要排幾號」「從左邊數起」「從右邊數起」「從前面數起」「從後面數起」
             「排在第 □ 個」「把第 □ 輛車圈起來」「把前面 □ 輛車圈起來」「排在…前面的有 □ 隻動物」
             「一個人拿 1 個，…夠不夠？（夠，不夠）」「哪一種比較多？」「比較少」「一樣多」「左邊比較多、右邊比較多」。
   情境、圖、題目都是自己寫的（不照抄自修），不放人名。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
var PAGE_ID = "math-u3";                    /* 紀錄存在 localStorage 的 g1:page:math-u3 */

/* ---------------- 資料 ---------------- */

function fmt(s, map) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
function sayOf(t) { return G1.plain(t); }

/* 排隊的動物（都是正面的臉，看不出面向哪一邊；哪邊是前面看圖上的標籤） */
var ANIMALS = [
  { e: "🐶", name: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)" }, { e: "🐱", name: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)" }, { e: "🐰", name: "兔(ㄊㄨˋ)子(˙ㄗ)" },
  { e: "🐻", name: "小(ㄒㄧㄠˇ)熊(ㄒㄩㄥˊ)" }, { e: "🐼", name: "貓(ㄇㄠ)熊(ㄒㄩㄥˊ)" }, { e: "🐸", name: "青(ㄑㄧㄥ)蛙(ㄨㄚ)" },
  { e: "🐷", name: "小(ㄒㄧㄠˇ)豬(ㄓㄨ)" }, { e: "🐵", name: "猴(ㄏㄡˊ)子(˙ㄗ)" }, { e: "🐯", name: "老(ㄌㄠˇ)虎(ㄏㄨˇ)" },
  { e: "🦁", name: "獅(ㄕ)子(˙ㄗ)" }, { e: "🐮", name: "小(ㄒㄧㄠˇ)牛(ㄋㄧㄡˊ)" }, { e: "🐭", name: "老(ㄌㄠˇ)鼠(ㄕㄨˇ)" }
];
/* 從哪一邊數起。ends 是圖上兩頭的標籤（左邊那一頭、右邊那一頭）；fromLeft＝從圖的左邊那一頭開始數。
   前後的圖：前面固定畫在左邊那一頭（有旗子）。 */
var LR = ["左(ㄗㄨㄛˇ)", "右(ㄧㄡˋ)"], FB = ["🚩前(ㄑㄧㄢˊ)", "後(ㄏㄡˋ)"], UD = ["上(ㄕㄤˋ)", "下(ㄒㄧㄚˋ)"];
var DIRS = {
  left:  { ends: LR, fromLeft: true,  vert: false, text: "從(ㄘㄨㄥˊ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)數(ㄕㄨˇ)起(ㄑㄧˇ)" },
  right: { ends: LR, fromLeft: false, vert: false, text: "從(ㄘㄨㄥˊ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)數(ㄕㄨˇ)起(ㄑㄧˇ)" },
  front: { ends: FB, fromLeft: true,  vert: false, text: "從(ㄘㄨㄥˊ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)數(ㄕㄨˇ)起(ㄑㄧˇ)" },
  back:  { ends: FB, fromLeft: false, vert: false, text: "從(ㄘㄨㄥˊ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)數(ㄕㄨˇ)起(ㄑㄧˇ)" },
  up:    { ends: UD, fromLeft: true,  vert: true,  text: "從(ㄕㄨㄥˊ)上(ㄕㄤˋ)往(ㄨㄤˇ)下(ㄒㄧㄚˋ)數(ㄕㄨˇ)" },
  down:  { ends: UD, fromLeft: false, vert: true,  text: "從(ㄘㄨㄥˊ)下(ㄒㄧㄚˋ)往(ㄨㄤˇ)上(ㄕㄤˋ)數(ㄕㄨˇ)" }
};
var DIR_IDS = ["left", "right", "front", "back", "up", "down"];

var WHO_Q = "{dir}，排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)的(˙ㄉㄜ)是(ㄕˋ)誰(ㄕㄟˊ)？點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)看(ㄎㄢˋ)。";
var WHO_FB = "{dir}，排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)的(˙ㄉㄜ)是(ㄕˋ){e}{name}。";
var NTH_Q = "{dir}，{e}{name}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？";
var NTH_ROW = ["排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)", "個(˙ㄍㄜ)"];
var NTH_FB = "{dir}，{e}{name}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。";

/* 第幾個 和 幾個：一排一樣的東西（量詞照 G1M.THINGS） */
var ROW_THINGS = ["car", "flower", "apple", "book", "balloon", "cake", "fish", "cookie"];
var FIRST_LAB = "⬆ 第(ㄉㄧˋ) 1 {mw}";
var CIRCLE_NTH_Q = "把(ㄅㄚˇ)第(ㄉㄧˋ) {p} {mw}{name}圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)。";
var CIRCLE_NTH_FB = "第(ㄉㄧˋ) {p} {mw}，只(ㄓˇ)圈(ㄑㄩㄢ) 1 {mw}。";
var CIRCLE_FIRST_Q = "把(ㄅㄚˇ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ) {p} {mw}{name}圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)。";
var CIRCLE_FIRST_FB = "前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ) {p} {mw}，要(ㄧㄠˋ)圈(ㄑㄩㄢ) {p} {mw}。";
var AROUND_Q = { front: "排(ㄆㄞˊ)在(ㄗㄞˋ){e}{name}前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)？",
                 back: "排(ㄆㄞˊ)在(ㄗㄞˋ){e}{name}後(ㄏㄡˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)有(ㄧㄡˇ)幾(ㄐㄧˇ)隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)？" };
var AROUND_FB = { front: "排(ㄆㄞˊ)在(ㄗㄞˋ){e}{name}前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)有(ㄧㄡˇ) {n} 隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)。",
                  back: "排(ㄆㄞˊ)在(ㄗㄞˋ){e}{name}後(ㄏㄡˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)有(ㄧㄡˇ) {n} 隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)。" };
var AROUND_ROW = ["有(ㄧㄡˇ)", "隻(ㄓ)動(ㄉㄨㄥˋ)物(ㄨˋ)"];

/* 排數字 */
var SEQ_Q = "按(ㄢˋ)照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)填(ㄊㄧㄢˊ)填(ㄊㄧㄢˊ)看(ㄎㄢˋ)，「？」是(ㄕˋ)多(ㄉㄨㄛ)少(ㄕㄠˇ)？";
var SEQ_SAY = "按照順序填填看，問號是多少？";
var NEXT_Q = { prev: "{n} 號(ㄏㄠˋ)的(˙ㄉㄜ)前(ㄑㄧㄢˊ) 1 個(˙ㄍㄜ)要(ㄧㄠˋ)排(ㄆㄞˊ)幾(ㄐㄧˇ)號(ㄏㄠˋ)？",
               next: "{n} 號(ㄏㄠˋ)的(˙ㄉㄜ)後(ㄏㄡˋ) 1 個(˙ㄍㄜ)要(ㄧㄠˋ)排(ㄆㄞˊ)幾(ㄐㄧˇ)號(ㄏㄠˋ)？" };
var NEXT_FB = { prev: "{n} 號(ㄏㄠˋ)的(˙ㄉㄜ)前(ㄑㄧㄢˊ) 1 個(˙ㄍㄜ)要(ㄧㄠˋ)排(ㄆㄞˊ) {m} 號(ㄏㄠˋ)。",
                next: "{n} 號(ㄏㄠˋ)的(˙ㄉㄜ)後(ㄏㄡˋ) 1 個(˙ㄍㄜ)要(ㄧㄠˋ)排(ㄆㄞˊ) {m} 號(ㄏㄠˋ)。" };
var NEXT_ROW = ["要(ㄧㄠˋ)排(ㄆㄞˊ)", "號(ㄏㄠˋ)"];
var TRAIN_BOTH = "{n} 號(ㄏㄠˋ)的(˙ㄉㄜ)前(ㄑㄧㄢˊ) 1 個(˙ㄍㄜ)是(ㄕˋ) {a} 號(ㄏㄠˋ)，後(ㄏㄡˋ) 1 個(˙ㄍㄜ)是(ㄕˋ) {b} 號(ㄏㄠˋ)。";
var TRAIN_FIRST = "1 號(ㄏㄠˋ)排(ㄆㄞˊ)最(ㄗㄨㄟˋ)前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ)，後(ㄏㄡˋ) 1 個(˙ㄍㄜ)是(ㄕˋ) 2 號(ㄏㄠˋ)。";
var TRAIN_LAST = "10 號(ㄏㄠˋ)排(ㄆㄞˊ)最(ㄗㄨㄟˋ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)，前(ㄑㄧㄢˊ) 1 個(˙ㄍㄜ)是(ㄕˋ) 9 號(ㄏㄠˋ)。";
var TRAIN_PICK = "👆 點(ㄉㄧㄢˇ)一(ㄧˋ)節(ㄐㄧㄝˊ)車(ㄔㄜ)廂(ㄒㄧㄤ)看(ㄎㄢˋ)看(ㄎㄢˋ)！";

/* 比多少：兩種東西（量詞一樣）。不用靠顏色分辨的東西。 */
var PAIRS = [
  { e1: "🍎", e2: "🍊", n1: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", n2: "橘(ㄐㄩˊ)子(˙ㄗ)", mw: "顆(ㄎㄜ)" },
  { e1: "🐶", e2: "🐱", n1: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", n2: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", mw: "隻(ㄓ)" },
  { e1: "🏀", e2: "⚽", n1: "籃(ㄌㄢˊ)球(ㄑㄧㄡˊ)", n2: "足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", mw: "顆(ㄎㄜ)" },
  { e1: "✏️", e2: "🖍️", n1: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", n2: "蠟(ㄌㄚˋ)筆(ㄅㄧˇ)", mw: "枝(ㄓ)" },
  { e1: "🚗", e2: "🚌", n1: "汽(ㄑㄧˋ)車(ㄔㄜ)", n2: "公(ㄍㄨㄥ)車(ㄔㄜ)", mw: "輛(ㄌㄧㄤˋ)" },
  { e1: "🐸", e2: "🐰", n1: "青(ㄑㄧㄥ)蛙(ㄨㄚ)", n2: "兔(ㄊㄨˋ)子(˙ㄗ)", mw: "隻(ㄓ)" },
  { e1: "🍓", e2: "🍋", n1: "草(ㄘㄠˇ)莓(ㄇㄟˊ)", n2: "檸(ㄋㄧㄥˊ)檬(ㄇㄥˊ)", mw: "顆(ㄎㄜ)" }
];
var SAME = "一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)";
var MORE = "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)", LESS = "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)少(ㄕㄠˇ)";
var CMP_Q = { more: "哪(ㄋㄚˇ)一(ㄧˋ)種(ㄓㄨㄥˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)？", less: "哪(ㄋㄚˇ)一(ㄧˋ)種(ㄓㄨㄥˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)少(ㄕㄠˇ)？" };
var CMP_FB = "{n1}有(ㄧㄡˇ) {a} {mw}，{n2}有(ㄧㄡˇ) {b} {mw}，{who}{what}。";
var CMP_FB_SAME = "{n1}和(ㄏㄢˋ){n2}都(ㄉㄡ)有(ㄧㄡˇ) {a} {mw}，一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)。";
var CMP_LEARN_Q = "{n1}和(ㄏㄢˋ){n2}，哪(ㄋㄚˇ)一(ㄧˋ)種(ㄓㄨㄥˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)？";
var CMP_LEARN_AFTER = "{n1}有(ㄧㄡˇ) {a} {mw}，{n2}有(ㄧㄡˇ) {b} {mw}。{big}比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)，{small}比(ㄅㄧˇ)較(ㄐㄧㄠˋ)少(ㄕㄠˇ)。";
var CMP_GO = "▶ 一(ㄧˊ)個(˙ㄍㄜ)對(ㄉㄨㄟˋ)一(ㄧˊ)個(˙ㄍㄜ)連(ㄌㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)";
/* 排得鬆、排得擠：哪一邊比較多 */
var LOOSE_THINGS = ["bird", "frog", "butterfly", "fish", "flower", "apple", "candy", "ball"];
var SIDE = { L: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", R: "右(ㄧㄡˋ)邊(ㄅㄧㄢ)" };
var LOOSE_Q = "哪(ㄋㄚˇ)一(ㄧˋ)邊(ㄅㄧㄢ)的(˙ㄉㄜ){name}比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)？";
var LOOSE_FB = "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)有(ㄧㄡˇ) {a} {mw}，右(ㄧㄡˋ)邊(ㄅㄧㄢ)有(ㄧㄡˇ) {b} {mw}，{who}比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)。";
var LOOSE_FB_SAME = "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)和(ㄏㄢˋ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)都(ㄉㄡ)有(ㄧㄡˇ) {a} {mw}，一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)。";

/* 夠不夠：who 誰（圖、名稱、量詞）、item 東西、q 題目 */
var YES = "夠(ㄍㄡˋ)", NO = "不(ㄅㄨˊ)夠(ㄍㄡˋ)";
var PERSON = "人(ㄖㄣˊ)", GE = "個(˙ㄍㄜ)", ZHI = "隻(ㄓ)";
var ASK = "夠(ㄍㄡˋ)不(ㄅㄨˊ)夠(ㄍㄡˋ)？";
var SCENES = [
  { we: "🧒", wn: PERSON, wmw: GE, ie: "🧁", iname: "蛋(ㄉㄢˋ)糕(ㄍㄠ)", imw: "個(˙ㄍㄜ)",
    q: "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)拿(ㄋㄚˊ) 1 個(˙ㄍㄜ)蛋(ㄉㄢˋ)糕(ㄍㄠ)，蛋(ㄉㄢˋ)糕(ㄍㄠ)" + ASK },
  { we: "🧒", wn: PERSON, wmw: GE, ie: "🎈", iname: "氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", imw: "個(˙ㄍㄜ)",
    q: "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)拿(ㄋㄚˊ) 1 個(˙ㄍㄜ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)，氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)" + ASK },
  { we: "🧒", wn: PERSON, wmw: GE, ie: "✏️", iname: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", imw: "枝(ㄓ)",
    q: "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)拿(ㄋㄚˊ) 1 枝(ㄓ)鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)，鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)" + ASK },
  { we: "🧒", wn: PERSON, wmw: GE, ie: "📕", iname: "書(ㄕㄨ)", imw: "本(ㄅㄣˇ)",
    q: "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)看(ㄎㄢˋ) 1 本(ㄅㄣˇ)書(ㄕㄨ)，書(ㄕㄨ)" + ASK },
  { we: "🐵", wn: "猴(ㄏㄡˊ)子(˙ㄗ)", wmw: ZHI, ie: "🍌", iname: "香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)", imw: "根(ㄍㄣ)",
    q: "一(ㄧˋ)隻(ㄓ)猴(ㄏㄡˊ)子(˙ㄗ)吃(ㄔ) 1 根(ㄍㄣ)香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)，香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)" + ASK },
  { we: "🐱", wn: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", wmw: ZHI, ie: "🐟", iname: "魚(ㄩˊ)", imw: "條(ㄊㄧㄠˊ)",
    q: "一(ㄧˋ)隻(ㄓ)小(ㄒㄧㄠˇ)貓(ㄇㄠ)吃(ㄔ) 1 條(ㄊㄧㄠˊ)魚(ㄩˊ)，魚(ㄩˊ)" + ASK }
];
var ENOUGH_FB = "{a} {wmw}{wn}、{b} {imw}{iname}，{iname}{yn}。";
var ENOUGH_GO = "▶ 一(ㄧˊ)個(˙ㄍㄜ)對(ㄉㄨㄟˋ)一(ㄧˊ)個(˙ㄍㄜ)分(ㄈㄣ)分(ㄈㄣ)看(ㄎㄢˋ)";

/* 學一學 */
var LEARN_NTH = "{dir}，{e}{name}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ) {p} 個(˙ㄍㄜ)。";
var LEARN_NTH_Q = "{e}{name}排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？從(ㄘㄨㄥˊ)哪(ㄋㄚˇ)一(ㄧˋ)邊(ㄅㄧㄢ)開(ㄎㄞ)始(ㄕˇ)數(ㄕㄨˇ)，答(ㄉㄚˊ)案(ㄢˋ)不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)。";
var LEARN_MANY_Q = "「第(ㄉㄧˋ) {p} {mw}」和(ㄏㄢˋ)「前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ) {p} {mw}」一(ㄧˊ)樣(ㄧㄤˋ)嗎(˙ㄇㄚ)？按(ㄢˋ)按(ㄢˋ)看(ㄎㄢˋ)。";
var LEARN_MANY_NTH = "第(ㄉㄧˋ) {p} {mw}";
var LEARN_MANY_FIRST = "前(ㄑㄧㄢˊ)面(ㄇㄧㄢˋ) {p} {mw}";

/* 遊戲：照順序點 */
var GAME_INTRO = "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)，從(ㄘㄨㄥˊ)小(ㄒㄧㄠˇ)的(˙ㄉㄜ)數(ㄕㄨˋ)點(ㄉㄧㄢˇ)到(ㄉㄠˋ)大(ㄉㄚˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)！";
var GAME_Q = "從(ㄘㄨㄥˊ) {a} 開(ㄎㄞ)始(ㄕˇ)，照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)到(ㄉㄠˋ) {b}。";
var GAME_HINT = "{a} 的(˙ㄉㄜ)後(ㄏㄡˋ) 1 個(˙ㄍㄜ)是(ㄕˋ) {b}。";
var GAME_HINT0 = "從(ㄘㄨㄥˊ) {b} 開(ㄎㄞ)始(ㄕˇ)點(ㄉㄧㄢˇ)。";
var GAME_OK = "排(ㄆㄞˊ)好(ㄏㄠˇ)了(˙ㄌㄜ)！";

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 5 }],
  acts: [
    { id: "seq", name: "排(ㄆㄞˊ)數(ㄕㄨˋ)字(ㄗˋ)" },
    { id: "nth", name: "排(ㄆㄞˊ)在(ㄗㄞˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)" },
    { id: "many", name: "第(ㄉㄧˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)和(ㄏㄢˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)" },
    { id: "cmp", name: "比(ㄅㄧˇ)多(ㄉㄨㄛ)少(ㄕㄠˇ)" },
    { id: "enough", name: "夠(ㄍㄡˋ)不(ㄅㄨˊ)夠(ㄍㄡˋ)" },
    { id: "game", name: "照(ㄓㄠˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)點(ㄉㄧㄢˇ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 畫圖（都回傳 HTML；不碰畫面，node 也可以跑） ---------------- */
var zy = G1.zy;
/* 一排東西。es 每一個的圖；o.ends 兩頭的標籤；o.tap 每一個都可以點；o.mark 第幾個（從 0 算）先標出來；o.first 最左邊下面的「第 1 個」 */
function line(es, o) {
  o = o || {};
  var tag = o.tap ? "button" : "span", k, h;
  if (o.vert) {
    h = '<span class="u3-linewrap u3-vert">';
    if (o.ends) h += '<span class="u3-ends u3-vend"><b>' + zy(o.ends[0]) + "</b></span>";
    h += '<span class="u3-vline' + (o.tap ? " u3-tap" : "") + '">';
    es.forEach(function (e, i) {
      h += "<" + tag + (o.tap ? ' type="button"' : "") + ' class="u3-it' + (o.mark === i ? " mark" : "") + '" data-i="' + i + '"><span>' + e + "</span><small></small></" + tag + ">";
    });
    h += "</span>";
    if (o.ends) h += '<span class="u3-ends u3-vend"><b>' + zy(o.ends[1]) + "</b></span>";
    if (o.first) h += '<span class="u3-first">' + zy(o.first) + "</span>";
    return h + "</span>";
  }
  h = '<span class="u3-linewrap">';
  if (o.ends) h += '<span class="u3-ends"><b>' + zy(o.ends[0]) + "</b><b>" + zy(o.ends[1]) + "</b></span>";
  h += '<span class="u3-line' + (o.tap ? " u3-tap" : "") + '" style="--n:' + es.length + '">';
  es.forEach(function (e, i) {
    h += "<" + tag + (o.tap ? ' type="button"' : "") + ' class="u3-it' + (o.mark === i ? " mark" : "") + '" data-i="' + i + '"><span>' + e + "</span><small></small></" + tag + ">";
  });
  h += "</span>";
  if (o.first) h += '<span class="u3-first">' + zy(o.first) + "</span>";
  return h + "</span>";
}
/* 數字火車：nums 每一節的數；blank 那一節先寫「？」；hi 那一節塗顏色 */
function train(nums, blank, hi) {
  return '<span class="u3-train" aria-hidden="true"><span class="u3-loco">🚂</span>' + nums.map(function (n) {
    return '<b class="u3-car' + (n === blank ? " q" : "") + (n === hi ? " hi" : "") + '" data-n="' + n + '">' + (n === blank ? "？" : n) + "</b>";
  }).join("") + "</span>";
}
/* 兩個框：左邊 a 個、右邊 b 個；loose 那一邊排得鬆（"L" 或 "R"） */
function twoBoxes(e, a, b, loose) {
  function box(side, n) {
    var isLoose = side === loose;
    return '<span class="u3-side"><b class="u3-sidelab">' + zy(SIDE[side]) + '</b><span class="u3-box ' + (isLoose ? "u3-loose" : "u3-tight") + '">' +
      G1M.things(e, n, { row: isLoose ? 3 : 5, nums: true, hideNums: true }) + "</span></span>";
  }
  return '<span class="u3-two">' + box("L", a) + box("R", b) + "</span>";
}

/* ---------------- 出題（都只會抽到範圍內的數） ---------------- */
function distinct(lo, hi, n) { var a = [], k; for (k = lo; k <= hi; k++) a.push(k); return G1M.shuffle(a).slice(0, n); }
function animals(L) { return G1M.shuffle(ANIMALS).slice(0, L); }

/* 點出「從某一邊數起第 p 個是誰」。L 隊伍有幾個（5～8，手指才點得到）、p 第幾個、dir 從哪一邊 */
function whoItem(L, p, dir) {
  var as = animals(L), d = DIRS[dir], idx = d.fromLeft ? p - 1 : L - p, t = as[idx], map = { dir: d.text, p: p, e: t.e, name: t.name };
  return { kind: "who", type: "tap", L: L, p: p, dir: dir, ans: idx, names: as.map(function (a) { return a.e; }),
           pic: line(as.map(function (a) { return a.e; }), { ends: d.ends, tap: true, vert: d.vert }),
           q: fmt(WHO_Q, map), fb: fmt(WHO_FB, map), reveal: ordReveal };
}
/* 某一隻動物（圖上先標出來）從某一邊數起排在第幾個。L 5～10、idx 牠在圖上從左邊算第幾個（從 0 算） */
function nthItem(L, idx, dir) {
  var as = animals(L), d = DIRS[dir], p = d.fromLeft ? idx + 1 : L - idx, t = as[idx], map = { dir: d.text, p: p, e: t.e, name: t.name };
  return { kind: "nth", type: "num", L: L, idx: idx, dir: dir, ans: p,
           pic: line(as.map(function (a) { return a.e; }), { ends: d.ends, mark: idx, vert: d.vert }),
           q: fmt(NTH_Q, map), row: NTH_ROW, fb: fmt(NTH_FB, map), reveal: ordReveal };
}
/* 圈起來：mode "nth" 圈第 p 個（1 個）、"first" 圈前面 p 個（p 個）。一排 L 個一樣的東西，最左邊是第 1 個。 */
function circleItem(L, p, mode, id) {
  var t = G1M.THINGS[id], map = { p: p, mw: t.mw, name: t.name }, es = [], ans = [], k;
  for (k = 0; k < L; k++) es.push(t.e);
  if (mode === "nth") ans = [p - 1]; else for (k = 0; k < p; k++) ans.push(k);
  return { kind: "circle", type: "set", L: L, p: p, mode: mode, thing: id, ans: ans,
           pic: line(es, { tap: true, first: fmt(FIRST_LAB, map) }),
           q: fmt(mode === "nth" ? CIRCLE_NTH_Q : CIRCLE_FIRST_Q, map), fb: fmt(mode === "nth" ? CIRCLE_NTH_FB : CIRCLE_FIRST_FB, map),
           reveal: setReveal };
}
/* 排在某一隻動物前面／後面的有幾隻。前面在圖的左邊那一頭。 */
function aroundItem(L, idx, side) {
  var as = animals(L), t = as[idx], n = side === "front" ? idx : L - 1 - idx, map = { e: t.e, name: t.name, n: n };
  return { kind: "around", type: "num", L: L, idx: idx, side: side, ans: n,
           pic: line(as.map(function (a) { return a.e; }), { ends: FB, mark: idx }),
           q: fmt(AROUND_Q[side], map), row: AROUND_ROW, fb: fmt(AROUND_FB[side], map), reveal: aroundReveal };
}
/* 按照順序填：連續 5 個數（start～start＋4，都在 1～10），第 j 個（從 0 算）是空格 */
function seqItem(start, j) {
  var nums = [start, start + 1, start + 2, start + 3, start + 4], ans = nums[j];
  return { kind: "seq", type: "num", start: start, j: j, nums: nums, ans: ans,
           pic: train(nums, ans), q: SEQ_Q, say: SEQ_SAY, fb: nums.join("、") + "。", reveal: trainReveal };
}
/* n 號的前 1 個／後 1 個要排幾號（n 是 2～9，答案在 1～10） */
function nextItem(n, which) {
  var m = which === "prev" ? n - 1 : n + 1, map = { n: n, m: m };
  return { kind: "next", type: "num", n: n, which: which, ans: m,
           pic: train([n - 1, n, n + 1], m, n), q: fmt(NEXT_Q[which], map), row: NEXT_ROW, fb: fmt(NEXT_FB[which], map), reveal: trainReveal };
}
/* 兩種東西比多少。ask "more" 哪一種比較多／"less" 哪一種比較少；兩邊一樣多的時候答案是「一樣多」 */
function cmpItem(a, b, pairIdx, ask) {
  var pr = PAIRS[pairIdx], ans = a === b ? "same" : ((a > b) === (ask === "more") ? "1" : "2");
  var map = { a: a, b: b, n1: pr.n1, n2: pr.n2, mw: pr.mw, who: ans === "1" ? pr.n1 : pr.n2, what: ask === "more" ? MORE : LESS };
  return { kind: "cmp", type: "opts", a: a, b: b, pair: pairIdx, ask: ask, ans: ans, optCls: "u3-opts3",
           opts: [{ v: "1", h: pr.e1 + pr.n1 }, { v: "2", h: pr.e2 + pr.n2 }, { v: "same", h: SAME }],
           pic: G1M.compare(a, b, { e1: pr.e1, e2: pr.e2, lines: false, mark: false }),
           q: CMP_Q[ask], fb: fmt(a === b ? CMP_FB_SAME : CMP_FB, map), reveal: cmpReveal };
}
/* 排得鬆和排得擠的兩堆：左邊 a 個、右邊 b 個，loose 那一邊排得鬆。哪一邊比較多？ */
function looseItem(a, b, loose, id) {
  var t = G1M.THINGS[id], ans = a === b ? "same" : a > b ? "L" : "R", map = { a: a, b: b, mw: t.mw, name: t.name, who: SIDE[ans] };
  return { kind: "loose", type: "opts", a: a, b: b, loose: loose, thing: id, ans: ans, optCls: "u3-opts3",
           opts: [{ v: "L", h: SIDE.L + MORE }, { v: "R", h: SIDE.R + MORE }, { v: "same", h: SAME }],
           pic: twoBoxes(t.e, a, b, loose), q: fmt(LOOSE_Q, map), fb: fmt(a === b ? LOOSE_FB_SAME : LOOSE_FB, map),
           demo: G1M.compare(a, b, { e1: t.e, e2: t.e, lab1: zy(LR[0]), lab2: zy(LR[1]), anim: true }), reveal: showNums };
}
/* 夠不夠：a 個人（或動物）、b 個東西，一個拿 1 個。b 不比 a 少就是夠。 */
function enoughItem(a, b, sceneIdx) {
  var sc = SCENES[sceneIdx], ans = b >= a, map = { a: a, b: b, wmw: sc.wmw, wn: sc.wn, imw: sc.imw, iname: sc.iname, yn: ans ? YES : NO };
  return { kind: "enough", type: "opts", a: a, b: b, scene: sceneIdx, ans: ans, optCls: "u3-opts2",
           opts: [{ v: true, h: YES }, { v: false, h: NO }],
           pic: G1M.compare(a, b, { e1: sc.we, e2: sc.ie, lines: false, mark: false }),
           q: sc.q, fb: fmt(ENOUGH_FB, map), reveal: cmpReveal };
}

/* 抽一組「第幾個是誰」的數字 */
function randWho(dir) { var L = G1M.rand(5, 8); return whoItem(L, G1M.rand(2, L - 1), dir); }
function randNth(dir) { var L = G1M.rand(5, 10); return nthItem(L, G1M.rand(0, L - 1), dir); }
/* 一對：同一排、同一個 p，一題圈「第 p 個」、一題圈「前面 p 個」 */
function randCirclePair(firstMode) {
  var L = G1M.rand(5, 8), p = G1M.rand(2, L - 1), id = G1M.pickOne(ROW_THINGS), other = firstMode === "nth" ? "first" : "nth";
  return [circleItem(L, p, firstMode, id), circleItem(L, p, other, id)];
}
function randAround(side) { var L = G1M.rand(5, 10); return aroundItem(L, G1M.rand(1, L - 2), side); }
/* 兩個不一樣的數（差 1～3）；big 在前面 */
function twoNums(lo, hi) { var d = G1M.rand(1, 3), small = G1M.rand(lo, hi - d); return [small + d, small]; }
function randCmp(ask, same) {
  var ns = twoNums(1, 10), flip = Math.random() < 0.5, a, b;
  if (same) { a = b = G1M.rand(2, 10); } else { a = flip ? ns[1] : ns[0]; b = flip ? ns[0] : ns[1]; }
  return cmpItem(a, b, G1M.rand(0, PAIRS.length - 1), ask);
}
/* 鬆的那一邊 3～7 個；擠的那一邊多半比較多，有時候一樣多或比較少 */
function randLoose() {
  var r = Math.random(), lo = G1M.rand(3, 7), ti = r < 0.6 ? G1M.rand(lo + 1, Math.min(10, lo + 3)) : r < 0.8 ? lo : G1M.rand(Math.max(2, lo - 2), lo - 1);
  var side = Math.random() < 0.5 ? "L" : "R";
  return looseItem(side === "L" ? lo : ti, side === "L" ? ti : lo, side, G1M.pickOne(LOOSE_THINGS));
}
/* kind："yes" 夠（東西比較多）、"just" 剛好夠（一樣多）、"no" 不夠 */
function randEnough(kind, sceneIdx) {
  var a, b, ns = twoNums(2, 10);
  if (kind === "just") { a = b = G1M.rand(2, 10); } else if (kind === "yes") { a = ns[1]; b = ns[0]; } else { a = ns[0]; b = ns[1]; }
  return enoughItem(a, b, sceneIdx == null ? G1M.rand(0, SCENES.length - 1) : sceneIdx);
}

var GEN = {
  /* 排數字：3 題按照順序填、3 題前 1 個／後 1 個 */
  seq: function () {
    var starts = distinct(1, 6, 3), ns = distinct(2, 9, 3), out = [];
    starts.forEach(function (s) { out.push(seqItem(s, G1M.rand(0, 4))); });
    ns.forEach(function (n, k) { out.push(nextItem(n, k === 0 ? "prev" : k === 1 ? "next" : G1M.pickOne(["prev", "next"]))); });
    return G1M.shuffle(out);
  },
  /* 排在第幾個：6 題，四個方向都會出現；3 題點出是誰、3 題填第幾個 */
  nth: function () {
    var dirs = G1M.shuffle(DIR_IDS.concat(["up", "down"])).slice(0, 6);
    return dirs.map(function (d, k) { return k % 2 ? randNth(d) : randWho(d); });
  },
  /* 第幾個和幾個：兩對（第 p 個／前面 p 個）＋前面有幾隻、後面有幾隻 */
  many: function () {
    var p1 = randCirclePair("nth"), p2 = randCirclePair("first");
    return [p1[0], p1[1], randAround("front"), p2[0], p2[1], randAround("back")];
  },
  /* 比多少：2 題比較多、2 題比較少（其中偶爾有一題一樣多）、2 題排得鬆和排得擠 */
  cmp: function () {
    var same = Math.random() < 0.3 ? G1M.rand(0, 3) : -1;
    return G1M.shuffle([randCmp("more", same === 0), randCmp("more", same === 1), randCmp("less", same === 2), randCmp("less", same === 3), randLoose(), randLoose()]);
  },
  /* 夠不夠：6 題，3 題不夠、2 題夠、1 題剛好夠；情境不重複 */
  enough: function () {
    var sc = distinct(0, SCENES.length - 1, 6);
    return G1M.shuffle(["no", "no", "no", "yes", "yes", "just"].map(function (k, n) { return randEnough(k, sc[n]); }));
  },
  /* 遊戲：照順序點。三關：1～5、1～10、從 2～5 的某個數點到 10 */
  game: function () {
    var k = G1M.rand(2, 5);
    return [[1, 5], [1, 10], [k, 10]].map(function (r) {
      var nums = [], n; for (n = r[0]; n <= r[1]; n++) nums.push(n);
      return { from: r[0], to: r[1], tiles: G1M.shuffle(nums) };
    });
  },
  /* 小測驗 10 題：排數字 2、第幾個 3、第幾個和幾個 2（一對）、比多少 2、夠不夠 1 */
  quiz: function () {
    var dirs = G1M.shuffle(DIR_IDS), pair = randCirclePair(Math.random() < 0.5 ? "nth" : "first");
    return [seqItem(G1M.rand(1, 6), G1M.rand(0, 4)), nextItem(G1M.rand(2, 9), G1M.pickOne(["prev", "next"])),
            randWho(dirs[0]), randNth(dirs[1]), randNth(dirs[2]), pair[0], pair[1],
            randCmp(G1M.pickOne(["more", "less"]), false), randLoose(), randEnough(G1M.pickOne(["no", "no", "yes", "just"]))];
  }
};
GEN.whoItem = whoItem; GEN.nthItem = nthItem; GEN.circleItem = circleItem; GEN.aroundItem = aroundItem; GEN.seqItem = seqItem; GEN.nextItem = nextItem;
GEN.cmpItem = cmpItem; GEN.looseItem = looseItem; GEN.enoughItem = enoughItem; GEN.DIRS = DIRS; GEN.PAIRS = PAIRS; GEN.SCENES = SCENES;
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
  tabs.setDone("p-learn", page.has("seen", "train") && page.isDone("seq"));
  tabs.setDone("p-nth", page.has("seen", "nth") && page.isDone("nth"));
  tabs.setDone("p-many", page.has("seen", "many") && page.isDone("many"));
  tabs.setDone("p-cmp", page.has("seen", "cmp") && page.isDone("cmp"));
  tabs.setDone("p-enough", page.has("seen", "enough") && page.isDone("enough"));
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
                 type 怎麼回答（ANS 裡的名字）："num" 用數字鍵盤填一個數／"opts" 選一個／這個單元自己加的 "tap" 點圖上的一個、"set" 圈幾個再按好了,
                 ans 正確答案, fb 答完顯示（並念出來）的正確答案（有注音）, fbSay 念的字（不寫就念 fb）,
                 demo 答錯的時候下面多顯示的示範（HTML）, setup(host, s) 題目畫好以後要做的事, reveal(host, s, 對不對) 答完以後在圖上演給他看 }
   規則和 G1M.drill 一樣：答對一題 1 顆星；答錯不扣分，馬上顯示並念出正確答案。 */
var ANS = {};
/* 用數字鍵盤填一個數。s.row = [前面的字, 後面的字]，例如「排在第 □ 個」 */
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

/* 點圖上的一個（第幾個是誰）。s.ans 是第幾個（從左邊、從 0 算） */
ANS.tap = function (host, s, done) {
  var locked = false;
  G1.each(host.querySelectorAll(".rq-pic button.u3-it"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      var ok = +b.getAttribute("data-i") === s.ans;
      if (!ok) b.classList.add("try");
      done(ok);
    });
  });
};
/* 圈幾個再按「好了」（第幾個和幾個）。s.ans 是要圈的那幾個（陣列，從 0 算）；圈得一模一樣才算對 */
ANS.set = function (host, s, done) {
  var area = host.querySelector(".rq-ans"), items = host.querySelectorAll(".rq-pic button.u3-it"), locked = false;
  area.innerHTML = '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org rq-ok" disabled>' + zy(G1M.T.ok) + "</button></div>";
  var ok = area.querySelector(".rq-ok");
  G1.each(items, function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      b.classList.toggle("on");
      ok.disabled = !host.querySelector(".rq-pic .u3-it.on");
    });
  });
  ok.addEventListener("click", function () {
    if (locked) return;
    locked = true;
    var picked = [];
    G1.each(items, function (b, k) { if (b.classList.contains("on")) picked.push(k); });
    ok.classList.add("g1-hidden");
    done(picked.join(",") === s.ans.join(","));
  });
};
/* 把圖上每一個的下面寫上數字。nums[k] 是第 k 個要寫的字（沒有就不寫）；hits 是要亮起來的那幾個 */
function label(host, nums, hits) {
  G1.each(host.querySelectorAll(".rq-pic .u3-it, .u3-stage .u3-it"), function (b, k) {
    b.querySelector("small").textContent = nums[k] == null ? "" : nums[k];
    b.classList.remove("on");
    b.classList.toggle("hit", hits.indexOf(k) >= 0);
    if (b.tagName === "BUTTON") b.disabled = true;
  });
}
/* 答完：照題目的方向，每一個下面寫第幾個（1、2、3…），答案那一個亮起來 */
function ordReveal(host, s) {
  var d = DIRS[s.dir], nums = [], k, hit = s.kind === "who" ? s.ans : s.idx;
  for (k = 0; k < s.L; k++) nums.push(d.fromLeft ? k + 1 : s.L - k);
  label(host, nums, [hit]);
}
/* 答完：把該圈的圈起來，下面寫 1、2、3… */
function setReveal(host, s) {
  var nums = [], k;
  for (k = 0; k < s.L; k++) nums.push(k + 1);
  label(host, nums, s.ans);
}
/* 答完：把前面（或後面）的那幾隻亮起來，一隻一隻標上 1、2、3… */
function aroundReveal(host, s) {
  var nums = [], hits = [], k;
  for (k = 0; k < s.L; k++) {
    if (s.side === "front" && k < s.idx) { nums[k] = k + 1; hits.push(k); }
    else if (s.side === "back" && k > s.idx) { nums[k] = k - s.idx; hits.push(k); }
    else nums[k] = null;
  }
  label(host, nums, hits);
}
/* 答完：火車上的「？」換成答案 */
function trainReveal(host, s) {
  var car = host.querySelector(".rq-pic .u3-car.q");
  if (car) { car.textContent = s.ans; car.classList.remove("q"); car.classList.add("ok"); }
}
/* 答完：兩排一個對一個連起來（多出來的有黃色的底） */
function cmpReveal(host, s) {
  var e1, e2;
  if (s.kind === "enough") { e1 = SCENES[s.scene].we; e2 = SCENES[s.scene].ie; } else { e1 = PAIRS[s.pair].e1; e2 = PAIRS[s.pair].e2; }
  host.querySelector(".rq-pic").innerHTML = G1M.compare(s.a, s.b, { e1: e1, e2: e2, anim: true });
}
/* 答完：把圖上先藏起來的 1、2、3… 顯示出來 */
function showNums(host) {
  G1.each(host.querySelectorAll(".rq-pic .g1m-hidenum"), function (p) { p.classList.remove("g1m-hidenum"); });
}

/* ---------------- 認識：數字火車（1～10 的順序、前 1 個、後 1 個） ---------------- */
(function trainCard() {
  var box = $("trainBox"), nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  function draw(n) {
    var text = n == null ? TRAIN_PICK : n === 1 ? TRAIN_FIRST : n === 10 ? TRAIN_LAST : fmt(TRAIN_BOTH, { n: n, a: n - 1, b: n + 1 });
    box.innerHTML = '<div class="u3-trainbtns"><span class="u3-loco">🚂</span>' + nums.map(function (k) {
      return '<button type="button" class="u3-car' + (k === n ? " hi" : n != null && Math.abs(k - n) === 1 ? " near" : "") + '" data-n="' + k + '">' + k + "</button>";
    }).join("") + "</div>" + (n == null ? '<p class="g1m-center">' + zy(text) + "</p>" : sayRow(text));
    if (n != null) G1.say(sayOf(text));
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button.u3-car") : null;
    if (!b) return;
    draw(+b.getAttribute("data-n"));
    seen("train", box.querySelector(".u3-car.hi"));
  });
  draw(null);
})();
round("seqBox", GEN.seq, { page: page, id: "seq", onDone: marks });

/* ---------------- 學一學：按按鈕就演給你看的卡片 ----------------
   make() 每次回傳一個新的例子： { text 題目, pic 圖, btns: [{ label 按鈕上的字, run(box) 按下去要做的事（回傳要顯示並念出來的一句話） }] }
   每個按鈕都按過，就記下看過了（第一次得 1 顆星），並出現「換一題」。 */
function demoCard(boxId, key, make) {
  var box = $(boxId);
  function draw() {
    var cur = make(), used = {};
    box.innerHTML = sayRow(cur.text) + '<div class="g1m-stage u3-stage">' + cur.pic + '</div><div class="u3-out"></div>' +
      '<div class="g1-btns g1-cen">' + cur.btns.map(function (b, k) { return '<button type="button" class="g1-btn g1-org u3-go" data-k="' + k + '">' + zy(b.label) + "</button>"; }).join("") +
      '<button type="button" class="g1-btn g1-white u3-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    G1.each(box.querySelectorAll(".u3-go"), function (b) {
      b.addEventListener("click", function () {
        var k = +b.getAttribute("data-k"), text = cur.btns[k].run(box);
        box.querySelector(".u3-out").innerHTML = sayRow(text);
        G1.say(sayOf(text));
        used[k] = 1;
        if (Object.keys(used).length === cur.btns.length) { box.querySelector(".u3-new").classList.remove("g1-hidden"); seen(key, b); }
      });
    });
    box.querySelector(".u3-new").addEventListener("click", draw);
  }
  draw();
}

/* 排在第幾個：同一隻動物，從前面數和從後面數，第幾個不一樣 */
demoCard("nthBox", "nth", function () {
  var L = 6, as = animals(L), idx = G1M.pickOne([1, 3, 4]), t = as[idx];
  function btn(dir) {
    var d = DIRS[dir], p = d.fromLeft ? idx + 1 : L - idx;
    return { label: "▶ " + d.text, run: function (box) { ordReveal(box, { dir: dir, L: L, idx: idx, kind: "nth" }); return fmt(LEARN_NTH, { dir: d.text, e: t.e, name: t.name, p: p }); } };
  }
  return { text: fmt(LEARN_NTH_Q, { e: t.e, name: t.name }), pic: line(as.map(function (a) { return a.e; }), { ends: FB, mark: idx }), btns: [btn("front"), btn("back")] };
});
round("nthDrill", GEN.nth, { page: page, id: "nth", onDone: marks });

/* 第幾個和幾個：「第 4 個」只有一個，「前面 4 個」有四個 */
demoCard("manyBox", "many", function () {
  var L = 6, p = G1M.rand(3, 5), t = G1M.THINGS[G1M.pickOne(ROW_THINGS)], map = { p: p, mw: t.mw }, es = [], k;
  for (k = 0; k < L; k++) es.push(t.e);
  function btn(mode) {
    var c = circleItem(L, p, mode, "car");
    return { label: "▶ " + fmt(mode === "nth" ? LEARN_MANY_NTH : LEARN_MANY_FIRST, map), run: function (box) { setReveal(box, c); return fmt(mode === "nth" ? CIRCLE_NTH_FB : CIRCLE_FIRST_FB, map); } };
  }
  return { text: fmt(LEARN_MANY_Q, map), pic: line(es, { first: fmt(FIRST_LAB, map) }), btns: [btn("nth"), btn("first")] };
});
round("manyDrill", GEN.many, { page: page, id: "many", onDone: marks });

/* 比多少：一個對一個連起來，沒有連到的那一種比較多 */
demoCard("cmpBox", "cmp", function () {
  var pr = G1M.pickOne(PAIRS), ns = G1M.shuffle([G1M.rand(3, 6), G1M.rand(7, 10)]), a = ns[0], b = ns[1];
  var map = { a: a, b: b, n1: pr.n1, n2: pr.n2, mw: pr.mw, big: a > b ? pr.n1 : pr.n2, small: a > b ? pr.n2 : pr.n1 };
  return { text: fmt(CMP_LEARN_Q, map), pic: G1M.compare(a, b, { e1: pr.e1, e2: pr.e2, lines: false, mark: false }),
           btns: [{ label: CMP_GO, run: function (box) { box.querySelector(".u3-stage").innerHTML = G1M.compare(a, b, { e1: pr.e1, e2: pr.e2, anim: true }); return fmt(CMP_LEARN_AFTER, map); } }] };
});
round("cmpDrill", GEN.cmp, { page: page, id: "cmp", onDone: marks });

/* 夠不夠：一個對一個分分看 */
demoCard("enoughBox", "enough", function () {
  var it = randEnough(G1M.pickOne(["no", "no", "yes"])), sc = SCENES[it.scene];
  return { text: sc.q, pic: it.pic,
           btns: [{ label: ENOUGH_GO, run: function (box) { box.querySelector(".u3-stage").innerHTML = G1M.compare(it.a, it.b, { e1: sc.we, e2: sc.ie, anim: true }); return it.fb; } }] };
});
round("enoughDrill", GEN.enough, { page: page, id: "enough", onDone: marks });

/* ---------------- 遊戲：照順序點氣球（這個單元才有） ----------------
   三關：1～5、1～10、從某個數到 10。照順序點，點對的氣球會排到上面的火車上。
   點錯不扣分，馬上說「3 的後 1 個是 4」，正確的那一顆會亮起來。一關都沒有點錯得 1 顆星。 */
(function orderGame() {
  var box = $("gameBox"), boards, i, right, next, missed;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(GAME_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="orderStart">' + zy(G1.T.start) + "</button></div>";
    $("orderStart").addEventListener("click", begin);
  }
  function begin() { boards = GEN.game().map(function (b) { b.ok = null; return b; }); i = 0; right = 0; draw(); }
  function draw() {
    var b = boards[i], text = fmt(GAME_Q, { a: b.from, b: b.to });
    next = b.from; missed = false;
    box.innerHTML = G1.progHTML(boards, i) + '<div class="g1-qrow"><div class="g1-qt">' + zy(text) + "</div>" + G1.sayBtn(text, "念題目") + "</div>" +
      '<div class="u3-train u3-done"><span class="u3-loco">🚂</span></div>' +
      '<div class="u3-tiles">' + b.tiles.map(function (n) { return '<button type="button" class="u3-tile" data-n="' + n + '"><span>🎈</span><b>' + n + "</b></button>"; }).join("") + "</div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      zy(i < boards.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".u3-tile"), function (t) { t.addEventListener("click", function () { tap(t); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < boards.length) draw(); else finish(); });
    G1.say(sayOf(text));
  }
  function tap(t) {
    var b = boards[i], n = +t.getAttribute("data-n"), fb = box.querySelector(".g1-fb"), text, need;
    if (t.classList.contains("used") || next > b.to) return;
    if (n === next) {
      t.classList.add("used"); t.classList.remove("g1m-glow"); t.disabled = true;
      box.querySelector(".u3-done").insertAdjacentHTML("beforeend", '<b class="u3-car ok">' + n + "</b>");
      G1.beep(true); G1.say(G1M.numSay(n)); G1M.fb(fb, "");
      next++;
      if (next > b.to) {                                        /* 這一關點完了 */
        b.ok = !missed;
        if (!missed) { right++; page.addStars(1, box.querySelector(".u3-done")); }
        G1M.fb(fb, "good", "✅ " + zy(GAME_OK), sayOf(GAME_OK));
        box.querySelector(".g1-next").classList.remove("g1-hidden");
        G1M.reveal(box.querySelector(".g1-next"));
      }
    } else {
      missed = true;
      G1.beep(false);
      t.classList.remove("try"); void t.offsetWidth; t.classList.add("try");
      need = box.querySelector('.u3-tile[data-n="' + next + '"]');
      if (need) need.classList.add("g1m-glow");                 /* 正確的那一顆亮起來 */
      text = next === b.from ? fmt(GAME_HINT0, { b: next }) : fmt(GAME_HINT, { a: next - 1, b: next });
      G1M.fb(fb, "try", "💡 " + zy(text), sayOf(text));
      G1.say(sayOf(text));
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
