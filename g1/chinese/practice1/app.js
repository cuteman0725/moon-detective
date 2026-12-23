/* ======================================================================
   一年級國語「加強練習（一）」── 第一課〈拍拍手〉（康軒版一上）學完以後常見的弱點
   共用的功能（注音、念出來、分頁、紀錄、進度條、做完的畫面）都在 ../../g1.js。

   五個練習（每個都是：隨機抽題、選項洗牌、答錯不扣分、馬上顯示並念出正確答案和原因）：
   1. 選對的字    PICK   同音字（手／首）和長得像的字（拍／白、左／右、也／他）
   2. 找一找注音  FIND   哪一個字的注音裡有（或沒有）某個符號
   3. 左手右手    HANDS  小動物面對或背對我們，東西在牠的哪一隻手（對應關係集中在 whichHand）
   4. 看清楚題目  CARE   題目有沒有「不」，答案不一樣
   5. 誰＋做什麼  WHO    看圖，先選「誰」，再選「做什麼」，組成一個句子

   資料來源：題目、句子、說明都是自己寫的（不照抄課本、評量、考卷）。
   「找一找注音」的字和注音，照第一到六課生字表（和 ../lesson1～6/app.js 的 CHARS 一樣）。
   不寫任何人名：人物只用弟弟、妹妹、哥哥、姐姐、爸爸、媽媽、老師、同學、小狗、小貓。

   測試：網址加 ?selftest 才會多一個 window.__p1Test（題庫、whichHand、現在出的是哪一題），
   平常不會出現。
   ====================================================================== */
(function (root) {
"use strict";
var $ = G1.$, T = G1.T;
var PAGE_ID = "chinese-p1";                 /* 紀錄存在 localStorage 的 g1:page:chinese-p1 */
var page = G1.page(PAGE_ID);

/* ---------------- 資料 ---------------- */

/* 1. 選對的字（16 題，每次抽 7 題）
   pic 圖；parts 語詞或短句，null 是空格；opts 第一個是正確答案（畫面上會洗牌）；why 答完以後的說明。
   有別的選項和正確答案同音（手／首）時，🔊 會念整個語詞；都不同音時，空格念成「什麼」，才不會把答案念出來。 */
var PICK_Q = "空(ㄎㄨㄥˋ)格(ㄍㄜˊ)裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";
var SO_HAND = "，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ)「手(ㄕㄡˇ)」。";
var PICK = [
  { pic: "📱", parts: [null, "機(ㄐㄧ)"], opts: ["手(ㄕㄡˇ)", "首(ㄕㄡˇ)", "毛(ㄇㄠˊ)"],
    why: "手(ㄕㄡˇ)機(ㄐㄧ)是(ㄕˋ)拿(ㄋㄚˊ)在(ㄗㄞˋ)手(ㄕㄡˇ)上(ㄕㄤˋ)的(˙ㄉㄜ)" + SO_HAND },
  { pic: "👏", parts: ["拍(ㄆㄞ)", null], opts: ["手(ㄕㄡˇ)", "首(ㄕㄡˇ)", "毛(ㄇㄠˊ)"],
    why: "拍(ㄆㄞ)手(ㄕㄡˇ)是(ㄕˋ)兩(ㄌㄧㄤˇ)隻(ㄓ)手(ㄕㄡˇ)拍(ㄆㄞ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)" + SO_HAND },
  { pic: "🎵", parts: ["打(ㄉㄚˇ)", null, "子(˙ㄗ)"], opts: ["拍(ㄆㄞ)", "手(ㄕㄡˇ)", "白(ㄅㄞˊ)"],
    why: "打(ㄉㄚˇ)拍(ㄆㄞ)子(˙ㄗ)的(˙ㄉㄜ)「拍(ㄆㄞ)」，和(ㄏㄢˋ)拍(ㄆㄞ)手(ㄕㄡˇ)的(˙ㄉㄜ)「拍(ㄆㄞ)」是(ㄕˋ)同(ㄊㄨㄥˊ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)。" },
  { pic: "🙋", parts: ["我(ㄨㄛˇ)", null, "是(ㄕˋ)。"], opts: ["也(ㄧㄝˇ)", "他(ㄊㄚ)"],
    why: "「我(ㄨㄛˇ)也(ㄧㄝˇ)是(ㄕˋ)」是(ㄕˋ)說(ㄕㄨㄛ)：我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)一(ㄧˊ)樣(ㄧㄤˋ)。「他(ㄊㄚ)」是(ㄕˋ)說(ㄕㄨㄛ)別(ㄅㄧㄝˊ)人(ㄖㄣˊ)。" },
  { pic: "🤔", parts: [null, "想(ㄒㄧㄤˇ)想(ㄒㄧㄤˇ)，右(ㄧㄡˋ)想(ㄒㄧㄤˇ)想(ㄒㄧㄤˇ)"], opts: ["左(ㄗㄨㄛˇ)", "右(ㄧㄡˋ)", "上(ㄕㄤˋ)"],
    why: "「左(ㄗㄨㄛˇ)」和(ㄏㄢˋ)「右(ㄧㄡˋ)」是(ㄕˋ)一(ㄧˊ)對(ㄉㄨㄟˋ)：左(ㄗㄨㄛˇ)想(ㄒㄧㄤˇ)想(ㄒㄧㄤˇ)，右(ㄧㄡˋ)想(ㄒㄧㄤˇ)想(ㄒㄧㄤˇ)。" },
  { pic: "🧼", parts: ["洗(ㄒㄧˇ)", null], opts: ["手(ㄕㄡˇ)", "首(ㄕㄡˇ)", "毛(ㄇㄠˊ)"],
    why: "用(ㄩㄥˋ)水(ㄕㄨㄟˇ)把(ㄅㄚˇ)手(ㄕㄡˇ)洗(ㄒㄧˇ)乾(ㄍㄢ)淨(ㄐㄧㄥˋ)" + SO_HAND },
  { pic: "🧤", parts: [null, "套(ㄊㄠˋ)"], opts: ["手(ㄕㄡˇ)", "首(ㄕㄡˇ)", "毛(ㄇㄠˊ)"],
    why: "手(ㄕㄡˇ)套(ㄊㄠˋ)是(ㄕˋ)戴(ㄉㄞˋ)在(ㄗㄞˋ)手(ㄕㄡˇ)上(ㄕㄤˋ)的(˙ㄉㄜ)" + SO_HAND },
  { pic: "🏀", parts: ["我(ㄨㄛˇ)用(ㄩㄥˋ)手(ㄕㄡˇ)", null, "球(ㄑㄧㄡˊ)。"], opts: ["拍(ㄆㄞ)", "怕(ㄆㄚˋ)", "白(ㄅㄞˊ)"],
    why: "拍(ㄆㄞ)球(ㄑㄧㄡˊ)要(ㄧㄠˋ)用(ㄩㄥˋ)手(ㄕㄡˇ)。「怕(ㄆㄚˋ)」是(ㄕˋ)害(ㄏㄞˋ)怕(ㄆㄚˋ)的(˙ㄉㄜ)怕(ㄆㄚˋ)。" },
  { pic: "⬅️", parts: [null, "邊(ㄅㄧㄢ)"], opts: ["左(ㄗㄨㄛˇ)", "右(ㄧㄡˋ)", "在(ㄗㄞˋ)"],
    why: "箭(ㄐㄧㄢˋ)頭(ㄊㄡˊ)指(ㄓˇ)著(˙ㄓㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)。「左(ㄗㄨㄛˇ)」的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)是(ㄕˋ)「工(ㄍㄨㄥ)」。" },
  { pic: "➡️", parts: [null, "邊(ㄅㄧㄢ)"], opts: ["右(ㄧㄡˋ)", "左(ㄗㄨㄛˇ)", "石(ㄕˊ)"],
    why: "箭(ㄐㄧㄢˋ)頭(ㄊㄡˊ)指(ㄓˇ)著(˙ㄓㄜ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)。「右(ㄧㄡˋ)」的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)是(ㄕˋ)「口(ㄎㄡˇ)」。" },
  { pic: "🙌", parts: ["你(ㄋㄧˇ)", null, "來(ㄌㄞˊ)玩(ㄨㄢˊ)吧(˙ㄅㄚ)！"], opts: ["也(ㄧㄝˇ)", "他(ㄊㄚ)"],
    why: "大(ㄉㄚˋ)家(ㄐㄧㄚ)都(ㄉㄡ)來(ㄌㄞˊ)玩(ㄨㄢˊ)，你(ㄋㄧˇ)「也(ㄧㄝˇ)」來(ㄌㄞˊ)。" },
  { pic: "⬆️", parts: [null, "面(ㄇㄧㄢˋ)"], opts: ["上(ㄕㄤˋ)", "下(ㄒㄧㄚˋ)", "土(ㄊㄨˇ)"],
    why: "箭(ㄐㄧㄢˋ)頭(ㄊㄡˊ)指(ㄓˇ)著(˙ㄓㄜ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ)「上(ㄕㄤˋ)」。" },
  { pic: "⬇️", parts: [null, "面(ㄇㄧㄢˋ)"], opts: ["下(ㄒㄧㄚˋ)", "上(ㄕㄤˋ)", "不(ㄅㄨˋ)"],
    why: "箭(ㄐㄧㄢˋ)頭(ㄊㄡˊ)指(ㄓˇ)著(˙ㄓㄜ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ)「下(ㄒㄧㄚˋ)」。" },
  { pic: "👫", parts: ["牽(ㄑㄧㄢ)", null], opts: ["手(ㄕㄡˇ)", "毛(ㄇㄠˊ)", "首(ㄕㄡˇ)"],
    why: "手(ㄕㄡˇ)拉(ㄌㄚ)著(˙ㄓㄜ)手(ㄕㄡˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)牽(ㄑㄧㄢ)手(ㄕㄡˇ)。「毛(ㄇㄠˊ)」是(ㄕˋ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)身(ㄕㄣ)上(ㄕㄤˋ)的(˙ㄉㄜ)毛(ㄇㄠˊ)。" },
  { pic: "👦👧", parts: [null, "們(˙ㄇㄣ)在(ㄗㄞˋ)玩(ㄨㄢˊ)。"], opts: ["他(ㄊㄚ)", "也(ㄧㄝˇ)"],
    why: "「他(ㄊㄚ)們(˙ㄇㄣ)」是(ㄕˋ)說(ㄕㄨㄛ)別(ㄅㄧㄝˊ)人(ㄖㄣˊ)。「他(ㄊㄚ)」比(ㄅㄧˇ)「也(ㄧㄝˇ)」多(ㄉㄨㄛ)了(˙ㄌㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)「人(ㄖㄣˊ)」。" },
  { pic: "🎤", parts: ["唱(ㄔㄤˋ)一(ㄧˋ)", null, "歌(ㄍㄜ)"], opts: ["首(ㄕㄡˇ)", "手(ㄕㄡˇ)", "百(ㄅㄞˇ)"],
    why: "歌(ㄍㄜ)是(ㄕˋ)一(ㄧˋ)首(ㄕㄡˇ)、兩(ㄌㄧㄤˇ)首(ㄕㄡˇ)這(ㄓㄜˋ)樣(ㄧㄤˋ)數(ㄕㄨˇ)的(˙ㄉㄜ)，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ)「首(ㄕㄡˇ)」。" }
];

/* 2. 找一找注音（20 題，每次抽 7 題：5 題「有」＋2 題「沒有」，每一題找的符號都不一樣）
   CH 是這個練習會用到的字和注音（第一到六課的生字）。
   一題：s 要找的符號、o 選項（第一個是正確答案）、neg: true 是問「沒有」。
   「有」的題目：只有第一個字的注音裡有這個符號；「沒有」的題目：只有第一個字沒有。 */
var CH = {
  "拍": "ㄆㄞ", "手": "ㄕㄡˇ", "左": "ㄗㄨㄛˇ", "右": "ㄧㄡˋ", "你": "ㄋㄧˇ", "他": "ㄊㄚ", "也": "ㄧㄝˇ", "上": "ㄕㄤˋ", "下": "ㄒㄧㄚˋ",
  "這": "ㄓㄜˋ", "誰": "ㄕㄟˊ", "我": "ㄨㄛˇ", "分": "ㄈㄣ", "好": "ㄏㄠˇ", "多": "ㄉㄨㄛ",
  "千": "ㄑㄧㄢ", "玩": "ㄨㄢˊ", "陪": "ㄆㄟˊ", "高": "ㄍㄠ", "山": "ㄕㄢ", "到": "ㄉㄠˋ", "大": "ㄉㄚˋ", "海": "ㄏㄞˇ", "朋": "ㄆㄥˊ",
  "小": "ㄒㄧㄠˇ", "課": "ㄎㄜˋ", "人": "ㄖㄣˊ", "拉": "ㄌㄚ", "看": "ㄎㄢˋ", "找": "ㄓㄠˇ", "青": "ㄑㄧㄥ", "開": "ㄎㄞ", "心": "ㄒㄧㄣ",
  "比": "ㄅㄧˇ", "門": "ㄇㄣˊ", "早": "ㄗㄠˇ", "晚": "ㄨㄢˇ", "王": "ㄨㄤˊ",
  "長": "ㄔㄤˊ", "白": "ㄅㄞˊ", "花": "ㄏㄨㄚ", "紅": "ㄏㄨㄥˊ", "走": "ㄗㄡˇ", "說": "ㄕㄨㄛ", "頭": "ㄊㄡˊ", "那": "ㄋㄚˋ"
};
var FIND = [
  { s: "ㄧ", o: ["你", "他", "上", "手"] },
  { s: "ㄧ", o: ["下", "大", "拉", "那"] },
  { s: "ㄨ", o: ["我", "手", "好", "海"] },
  { s: "ㄨ", o: ["花", "大", "拉", "高"] },
  { s: "ㄚ", o: ["大", "到", "多", "頭"] },
  { s: "ㄠ", o: ["高", "走", "手", "頭"] },
  { s: "ㄡ", o: ["走", "早", "找", "好"] },
  { s: "ㄢ", o: ["山", "上", "長", "王"] },
  { s: "ㄤ", o: ["王", "玩", "晚", "看"] },
  { s: "ㄞ", o: ["白", "陪", "誰", "比"] },
  { s: "ㄟ", o: ["陪", "拍", "開", "朋"] },
  { s: "ㄣ", o: ["人", "朋", "青", "紅"] },
  { s: "ㄥ", o: ["青", "心", "分", "門"] },
  { s: "ㄛ", o: ["多", "課", "這", "大"] },
  { s: "ㄜ", o: ["課", "說", "左", "我"] },
  { s: "ㄧ", neg: true, o: ["上", "右", "也", "你"] },
  { s: "ㄨ", neg: true, o: ["他", "我", "左", "花"] },
  { s: "ㄚ", neg: true, o: ["高", "他", "拉", "下"] },
  { s: "ㄠ", neg: true, o: ["手", "好", "早", "小"] },
  { s: "ㄢ", neg: true, o: ["長", "山", "看", "千"] }
];
/* 🔊 念符號：語音不會念注音符號，所以送一個念起來一樣的國字。沒有合適國字的符號（ㄠ ㄤ ㄟ ㄥ ㄛ ㄜ）就只說「這個符號」。 */
var SYM_SAY = { "ㄧ": "衣", "ㄨ": "屋", "ㄚ": "啊", "ㄢ": "安", "ㄞ": "哀", "ㄡ": "歐", "ㄣ": "恩" };
var FIND_HEAD = "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)的(˙ㄉㄜ)注(ㄓㄨˋ)音(ㄧㄣ)裡(ㄌㄧˇ)";
var FIND_HAS = "有(ㄧㄡˇ)", FIND_NO = "沒(ㄇㄟˊ)有(ㄧㄡˇ)";
var FIND_OF = "的(˙ㄉㄜ)注(ㄓㄨˋ)音(ㄧㄣ)裡(ㄌㄧˇ)";
var FIND_OTHERS = "，別(ㄅㄧㄝˊ)的(˙ㄉㄜ)字(ㄗˋ)都(ㄉㄡ)有(ㄧㄡˇ)。";

/* 3. 左手右手
   小動物（行內 SVG）有時面對我們、有時背對我們，一隻手舉起來拿著東西。
   每次 8 題：「面對／背對」×「東西在畫面左邊／右邊」四種各 2 題，動物和東西隨機。 */
var ANIMALS = {
  rabbit: { t: "小(ㄒㄧㄠˇ)兔(ㄊㄨˋ)子(˙ㄗ)", fill: "#fffaf3", line: "#7a6652", belly: "#ffe3e8", nose: "#e5637c" },
  bear:   { t: "小(ㄒㄧㄠˇ)熊(ㄒㄩㄥˊ)", fill: "#c98a55", line: "#6b4423", belly: "#ecc9a3", nose: "#4a2c17" },
  cat:    { t: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", fill: "#f7b955", line: "#8a5a00", belly: "#fde6b8", nose: "#e5637c" }
};
/* 東西：畫的時候 (0,0) 是手的位置，東西往上長 */
var ITEMS = {
  carrot: { t: "紅(ㄏㄨㄥˊ)蘿(ㄌㄨㄛˊ)蔔(˙ㄅㄛ)",
    svg: '<path d="M-6 -60 Q-15 -74 -11 -84 M0 -60 Q-1 -78 2 -88 M6 -60 Q15 -74 12 -84" fill="none" stroke="#3a9d4a" stroke-width="6" stroke-linecap="round"/>' +
         '<path d="M-13 -57 Q0 -67 13 -57 L3 4 Q0 9 -3 4 Z" fill="#ff8a1f" stroke="#b85c00" stroke-width="3" stroke-linejoin="round"/>' +
         '<path d="M-8 -42 h8 M-1 -27 h6" fill="none" stroke="#b85c00" stroke-width="2.5" stroke-linecap="round"/>' },
  balloon: { t: "氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)",
    svg: '<path d="M0 0 Q7 -18 0 -36" fill="none" stroke="#666" stroke-width="2.5"/><path d="M-5 -33 L5 -33 L0 -41 Z" fill="#2a62c4"/>' +
         '<ellipse cx="0" cy="-62" rx="20" ry="24" fill="#4d96ff" stroke="#2a62c4" stroke-width="3"/><ellipse cx="-7" cy="-70" rx="4" ry="7" fill="#fff" opacity=".6"/>' },
  apple: { t: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)",
    svg: '<path d="M0 -44 Q2 -54 8 -57" fill="none" stroke="#6b4423" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="13" cy="-52" rx="8" ry="4" transform="rotate(-25 13 -52)" fill="#3a9d4a"/>' +
         '<circle cx="0" cy="-26" r="20" fill="#e63946" stroke="#9d1c28" stroke-width="3"/><ellipse cx="-7" cy="-33" rx="4" ry="6" fill="#fff" opacity=".5"/>' },
  flower: { t: "花(ㄏㄨㄚ)",
    svg: '<path d="M0 0 L0 -46" fill="none" stroke="#3a9d4a" stroke-width="5" stroke-linecap="round"/><ellipse cx="9" cy="-24" rx="9" ry="4" transform="rotate(-30 9 -24)" fill="#3a9d4a"/>' +
         '<g fill="#ff6b9a" stroke="#c93b6c" stroke-width="2"><circle cx="0" cy="-74" r="10"/><circle cx="14" cy="-64" r="10"/><circle cx="9" cy="-47" r="10"/><circle cx="-9" cy="-47" r="10"/><circle cx="-14" cy="-64" r="10"/></g>' +
         '<circle cx="0" cy="-60" r="9" fill="#ffd166" stroke="#c98a00" stroke-width="2"/>' }
};
var FACINGS = ["front", "back"], SIDES = ["L", "R"];
var HAND = { left: "左(ㄗㄨㄛˇ)手(ㄕㄡˇ)", right: "右(ㄧㄡˋ)手(ㄕㄡˇ)" };
var HAND_Q = "在(ㄗㄞˋ)牠(ㄊㄚ)的(˙ㄉㄜ)哪(ㄋㄚˇ)一(ㄧˋ)隻(ㄓ)手(ㄕㄡˇ)？";
var HINT_FRONT = "面(ㄇㄧㄢˋ)對(ㄉㄨㄟˋ)我(ㄨㄛˇ)們(˙ㄇㄣ)，看(ㄎㄢˋ)得(˙ㄉㄜ)到(ㄉㄠˋ)臉(ㄌㄧㄢˇ)。";
var HINT_BACK = "背(ㄅㄟˋ)對(ㄉㄨㄟˋ)我(ㄨㄛˇ)們(˙ㄇㄣ)，看(ㄎㄢˋ)得(˙ㄉㄜ)到(ㄉㄠˋ)尾(ㄨㄟˇ)巴(˙ㄅㄚ)。";
var WHY_BACK = "牠(ㄊㄚ)背(ㄅㄟˋ)對(ㄉㄨㄟˋ)我(ㄨㄛˇ)們(˙ㄇㄣ)，方(ㄈㄤ)向(ㄒㄧㄤˋ)和(ㄏㄢˋ)我(ㄨㄛˇ)們(˙ㄇㄣ)一(ㄧˊ)樣(ㄧㄤˋ)。";
var WHY_FRONT = "牠(ㄊㄚ)面(ㄇㄧㄢˋ)對(ㄉㄨㄟˋ)我(ㄨㄛˇ)們(˙ㄇㄣ)，左(ㄗㄨㄛˇ)右(ㄧㄡˋ)和(ㄏㄢˋ)我(ㄨㄛˇ)們(˙ㄇㄣ)相(ㄒㄧㄤ)反(ㄈㄢˇ)，可(ㄎㄜˇ)以(ㄧˇ)轉(ㄓㄨㄢˇ)過(ㄍㄨㄛˋ)身(ㄕㄣ)想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)。";

/* 4. 看清楚題目（16 題：8 題有「不」、8 題沒有；每次各抽 4 題）
   q 題目，[[ ]] 包起來的字會用紅框標出來（有 [[ ]] 的就是否定題）；
   o 選項 [圖, 字]，第一個是正確答案；why 答完以後的說明。 */
var WHICH = "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)";
var NOT_IS = "[[不(ㄅㄨˊ)是(ㄕˋ)]]", NOT_CAN = "[[不(ㄅㄨˋ)可(ㄎㄜˇ)以(ㄧˇ)]]";
var IN_CLASS = "在(ㄗㄞˋ)教(ㄐㄧㄠˋ)室(ㄕˋ)裡(ㄌㄧˇ)，哪(ㄋㄚˇ)一(ㄧˊ)件(ㄐㄧㄢˋ)事(ㄕˋ)";
var WHEN = "什(ㄕㄣˊ)麼(˙ㄇㄜ)時(ㄕˊ)候(ㄏㄡˋ)", CLAP = "拍(ㄆㄞ)手(ㄕㄡˇ)？";
var O = {
  apple: ["🍎", "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)"], carrot: ["🥕", "紅(ㄏㄨㄥˊ)蘿(ㄌㄨㄛˊ)蔔(˙ㄅㄛ)"], bread: ["🍞", "麵(ㄇㄧㄢˋ)包(ㄅㄠ)"],
  fish: ["🐟", "魚(ㄩˊ)"], banana: ["🍌", "香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)"], grape: ["🍇", "葡(ㄆㄨˊ)萄(˙ㄊㄠ)"],
  dog: ["🐶", "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)"], cat: ["🐱", "小(ㄒㄧㄠˇ)貓(ㄇㄠ)"], bird: ["🐦", "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)"],
  car: ["🚗", "車(ㄔㄜ)子(˙ㄗ)"], tree: ["🌳", "大(ㄉㄚˋ)樹(ㄕㄨˋ)"], pencil: ["✏️", "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)"],
  turtle: ["🐢", "烏(ㄨ)龜(ㄍㄨㄟ)"], pig: ["🐷", "小(ㄒㄧㄠˇ)豬(ㄓㄨ)"], butterfly: ["🦋", "蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)"], bee: ["🐝", "蜜(ㄇㄧˋ)蜂(ㄈㄥ)"],
  shoe: ["👟", "鞋(ㄒㄧㄝˊ)子(˙ㄗ)"], ball: ["⚽", "球(ㄑㄧㄡˊ)"], rice: ["🍚", "白(ㄅㄞˊ)飯(ㄈㄢˋ)"],
  bus: ["🚌", "公(ㄍㄨㄥ)車(ㄔㄜ)"], book: ["📖", "書(ㄕㄨ)"], house: ["🏠", "房(ㄈㄤˊ)子(˙ㄗ)"], plane: ["✈️", "飛(ㄈㄟ)機(ㄐㄧ)"],
  raise: ["🙋", "舉(ㄐㄩˇ)手(ㄕㄡˇ)"], run: ["🏃", "跑(ㄆㄠˇ)來(ㄌㄞˊ)跑(ㄆㄠˇ)去(ㄑㄩˋ)"], noisy: ["📢", "大(ㄉㄚˋ)聲(ㄕㄥ)吵(ㄔㄠˇ)鬧(ㄋㄠˋ)"],
  read: ["📖", "看(ㄎㄢˋ)書(ㄕㄨ)"], write: ["✏️", "寫(ㄒㄧㄝˇ)字(ㄗˋ)"],
  sleeping: ["😴", "弟(ㄉㄧˋ)弟(˙ㄉㄧ)在(ㄗㄞˋ)睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)"],
  sang: ["🎤", "同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)唱(ㄔㄤˋ)完(ㄨㄢˊ)歌(ㄍㄜ)了(˙ㄌㄜ)"],
  first: ["🏅", "哥(ㄍㄜ)哥(˙ㄍㄜ)跑(ㄆㄠˇ)第(ㄉㄧˋ)一(ㄧ)名(ㄇㄧㄥˊ)"],
  first2: ["🏅", "妹(ㄇㄟˋ)妹(˙ㄇㄟ)得(ㄉㄜˊ)第(ㄉㄧˋ)一(ㄧ)名(ㄇㄧㄥˊ)"],
  talking: ["🗣️", "老(ㄌㄠˇ)師(ㄕ)在(ㄗㄞˋ)說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)"],
  crying: ["😭", "妹(ㄇㄟˋ)妹(˙ㄇㄟ)在(ㄗㄞˋ)哭(ㄎㄨ)"],
  danced: ["💃", "同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)跳(ㄊㄧㄠˋ)完(ㄨㄢˊ)舞(ㄨˇ)了(˙ㄌㄜ)"]
};
var CARE = [
  { q: WHICH + "是(ㄕˋ)水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)？", o: [O.apple, O.carrot, O.bread],
    why: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)是(ㄕˋ)水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)。" },
  { q: WHICH + NOT_IS + "水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)？", o: [O.fish, O.banana, O.grape],
    why: "魚(ㄩˊ)不(ㄅㄨˊ)是(ㄕˋ)水(ㄕㄨㄟˇ)果(ㄍㄨㄛˇ)，香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)和(ㄏㄢˋ)葡(ㄆㄨˊ)萄(˙ㄊㄠ)才(ㄘㄞˊ)是(ㄕˋ)。" },
  { q: WHICH + "是(ㄕˋ)動(ㄉㄨㄥˋ)物(ㄨˋ)？", o: [O.dog, O.car, O.tree],
    why: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)是(ㄕˋ)動(ㄉㄨㄥˋ)物(ㄨˋ)。" },
  { q: WHICH + NOT_IS + "動(ㄉㄨㄥˋ)物(ㄨˋ)？", o: [O.pencil, O.cat, O.bird],
    why: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)不(ㄅㄨˊ)是(ㄕˋ)動(ㄉㄨㄥˋ)物(ㄨˋ)，小(ㄒㄧㄠˇ)貓(ㄇㄠ)和(ㄏㄢˋ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)才(ㄘㄞˊ)是(ㄕˋ)。" },
  { q: WHICH + "會(ㄏㄨㄟˋ)飛(ㄈㄟ)？", o: [O.bird, O.fish, O.turtle],
    why: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)有(ㄧㄡˇ)翅(ㄔˋ)膀(ㄅㄤˇ)，會(ㄏㄨㄟˋ)飛(ㄈㄟ)。" },
  { q: WHICH + "[[不(ㄅㄨˊ)會(ㄏㄨㄟˋ)]]飛(ㄈㄟ)？", o: [O.pig, O.butterfly, O.bee],
    why: "小(ㄒㄧㄠˇ)豬(ㄓㄨ)沒(ㄇㄟˊ)有(ㄧㄡˇ)翅(ㄔˋ)膀(ㄅㄤˇ)，不(ㄅㄨˊ)會(ㄏㄨㄟˋ)飛(ㄈㄟ)。" },
  { q: WHICH + "可(ㄎㄜˇ)以(ㄧˇ)吃(ㄔ)？", o: [O.bread, O.shoe, O.pencil],
    why: "麵(ㄇㄧㄢˋ)包(ㄅㄠ)可(ㄎㄜˇ)以(ㄧˇ)吃(ㄔ)。" },
  { q: WHICH + NOT_CAN + "吃(ㄔ)？", o: [O.ball, O.rice, O.banana],
    why: "球(ㄑㄧㄡˊ)是(ㄕˋ)拿(ㄋㄚˊ)來(ㄌㄞˊ)玩(ㄨㄢˊ)的(˙ㄉㄜ)，不(ㄅㄨˋ)可(ㄎㄜˇ)以(ㄧˇ)吃(ㄔ)。" },
  { q: WHICH + "是(ㄕˋ)交(ㄐㄧㄠ)通(ㄊㄨㄥ)工(ㄍㄨㄥ)具(ㄐㄩˋ)？", o: [O.bus, O.book, O.apple],
    why: "公(ㄍㄨㄥ)車(ㄔㄜ)可(ㄎㄜˇ)以(ㄧˇ)載(ㄗㄞˋ)人(ㄖㄣˊ)，是(ㄕˋ)交(ㄐㄧㄠ)通(ㄊㄨㄥ)工(ㄍㄨㄥ)具(ㄐㄩˋ)。" },
  { q: WHICH + NOT_IS + "交(ㄐㄧㄠ)通(ㄊㄨㄥ)工(ㄍㄨㄥ)具(ㄐㄩˋ)？", o: [O.house, O.car, O.plane],
    why: "房(ㄈㄤˊ)子(˙ㄗ)不(ㄅㄨˊ)會(ㄏㄨㄟˋ)載(ㄗㄞˋ)人(ㄖㄣˊ)，不(ㄅㄨˊ)是(ㄕˋ)交(ㄐㄧㄠ)通(ㄊㄨㄥ)工(ㄍㄨㄥ)具(ㄐㄩˋ)。" },
  { q: IN_CLASS + "可(ㄎㄜˇ)以(ㄧˇ)做(ㄗㄨㄛˋ)？", o: [O.raise, O.run, O.noisy],
    why: "想(ㄒㄧㄤˇ)說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)，可(ㄎㄜˇ)以(ㄧˇ)先(ㄒㄧㄢ)舉(ㄐㄩˇ)手(ㄕㄡˇ)。" },
  { q: IN_CLASS + NOT_CAN + "做(ㄗㄨㄛˋ)？", o: [O.run, O.read, O.write],
    why: "在(ㄗㄞˋ)教(ㄐㄧㄠˋ)室(ㄕˋ)跑(ㄆㄠˇ)來(ㄌㄞˊ)跑(ㄆㄠˇ)去(ㄑㄩˋ)很(ㄏㄣˇ)危(ㄨㄟˊ)險(ㄒㄧㄢˇ)，不(ㄅㄨˋ)可(ㄎㄜˇ)以(ㄧˇ)。" },
  { q: WHEN + "[[不(ㄅㄨˋ)應(ㄧㄥ)該(ㄍㄞ)]]" + CLAP, o: [O.sleeping, O.sang, O.first],
    why: "弟(ㄉㄧˋ)弟(˙ㄉㄧ)在(ㄗㄞˋ)睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)，拍(ㄆㄞ)手(ㄕㄡˇ)會(ㄏㄨㄟˋ)吵(ㄔㄠˇ)到(ㄉㄠˋ)他(ㄊㄚ)。" },
  { q: WHEN + "應(ㄧㄥ)該(ㄍㄞ)" + CLAP, o: [O.sang, O.talking, O.crying],
    why: "同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)唱(ㄔㄤˋ)完(ㄨㄢˊ)歌(ㄍㄜ)，拍(ㄆㄞ)手(ㄕㄡˇ)是(ㄕˋ)說(ㄕㄨㄛ)「你(ㄋㄧˇ)好(ㄏㄠˇ)棒(ㄅㄤˋ)」。" },
  { q: WHEN + "[[不(ㄅㄨˋ)應(ㄧㄥ)該(ㄍㄞ)]]" + CLAP, o: [O.talking, O.danced, O.first2],
    why: "老(ㄌㄠˇ)師(ㄕ)在(ㄗㄞˋ)說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)，要(ㄧㄠˋ)安(ㄢ)靜(ㄐㄧㄥˋ)聽(ㄊㄧㄥ)。" },
  { q: WHICH + "住(ㄓㄨˋ)在(ㄗㄞˋ)水(ㄕㄨㄟˇ)裡(ㄌㄧˇ)？", o: [O.fish, O.dog, O.bird],
    why: "魚(ㄩˊ)住(ㄓㄨˋ)在(ㄗㄞˋ)水(ㄕㄨㄟˇ)裡(ㄌㄧˇ)。" }
];
var CARE_SEE = "題(ㄊㄧˊ)目(ㄇㄨˋ)裡(ㄌㄧˇ)有(ㄧㄡˇ)「", CARE_SEE2 = "」，要(ㄧㄠˋ)看(ㄎㄢˋ)清(ㄑㄧㄥ)楚(˙ㄔㄨ)。";

/* 5. 誰＋做什麼（12 組，每次抽 6 組）
   pic 圖；who 誰、act 做什麼；whoAlt、actAlt 另外兩個選項；hint 答錯「做什麼」時的提示。
   「誰」的另外兩個選項一定和圖差很多（例如圖是男生，就不會同時出現弟弟和哥哥）。 */
var P = {
  didi: "弟(ㄉㄧˋ)弟(˙ㄉㄧ)", meimei: "妹(ㄇㄟˋ)妹(˙ㄇㄟ)", gege: "哥(ㄍㄜ)哥(˙ㄍㄜ)", jiejie: "姐(ㄐㄧㄝˇ)姐(˙ㄐㄧㄝ)",
  baba: "爸(ㄅㄚˋ)爸(˙ㄅㄚ)", mama: "媽(ㄇㄚ)媽(˙ㄇㄚ)", laoshi: "老(ㄌㄠˇ)師(ㄕ)", tongxue: "同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)",
  dog: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", cat: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)"
};
var A = {
  ball: "拍(ㄆㄞ)球(ㄑㄧㄡˊ)", clap: "拍(ㄆㄞ)手(ㄕㄡˇ)", draw: "畫(ㄏㄨㄚˋ)圖(ㄊㄨˊ)", sing: "唱(ㄔㄤˋ)歌(ㄍㄜ)", cook: "煮(ㄓㄨˇ)飯(ㄈㄢˋ)",
  wash: "洗(ㄒㄧˇ)手(ㄕㄡˇ)", read: "看(ㄎㄢˋ)書(ㄕㄨ)", run: "跑(ㄆㄠˇ)步(ㄅㄨˋ)", sleep: "睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)", drink: "喝(ㄏㄜ)水(ㄕㄨㄟˇ)",
  eat: "吃(ㄔ)飯(ㄈㄢˋ)", write: "寫(ㄒㄧㄝˇ)字(ㄗˋ)", school: "上(ㄕㄤˋ)學(ㄒㄩㄝˊ)", drive: "開(ㄎㄞ)車(ㄔㄜ)"
};
var IN_PIC = "圖(ㄊㄨˊ)裡(ㄌㄧˇ)有(ㄧㄡˇ)";
var WHO = [
  { pic: "👦🏀", who: P.didi, act: A.ball, whoAlt: [P.meimei, P.dog], actAlt: [A.clap, A.draw], hint: IN_PIC + "球(ㄑㄧㄡˊ)。" },
  { pic: "👧🖍️", who: P.meimei, act: A.draw, whoAlt: [P.didi, P.cat], actAlt: [A.sing, A.ball], hint: IN_PIC + "蠟(ㄌㄚˋ)筆(ㄅㄧˇ)。" },
  { pic: "👨🍳", who: P.baba, act: A.cook, whoAlt: [P.mama, P.dog], actAlt: [A.wash, A.read], hint: IN_PIC + "鍋(ㄍㄨㄛ)子(˙ㄗ)。" },
  { pic: "👩📖", who: P.mama, act: A.read, whoAlt: [P.baba, P.cat], actAlt: [A.sing, A.run], hint: IN_PIC + "書(ㄕㄨ)。" },
  { pic: "🐕💨", who: P.dog, act: A.run, whoAlt: [P.cat, P.didi], actAlt: [A.sleep, A.drink], hint: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)跑(ㄆㄠˇ)得(˙ㄉㄜ)很(ㄏㄣˇ)快(ㄎㄨㄞˋ)。" },
  { pic: "🐱💤", who: P.cat, act: A.sleep, whoAlt: [P.dog, P.meimei], actAlt: [A.run, A.eat], hint: IN_PIC + "睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)的(˙ㄉㄜ)記(ㄐㄧˋ)號(ㄏㄠˋ)。" },
  { pic: "👦🎤", who: P.gege, act: A.sing, whoAlt: [P.jiejie, P.dog], actAlt: [A.draw, A.wash], hint: IN_PIC + "麥(ㄇㄞˋ)克(ㄎㄜˋ)風(ㄈㄥ)。" },
  { pic: "👧✏️", who: P.jiejie, act: A.write, whoAlt: [P.gege, P.cat], actAlt: [A.sing, A.ball], hint: IN_PIC + "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)。" },
  { pic: "👩‍🏫👏", who: P.laoshi, act: A.clap, whoAlt: [P.didi, P.dog], actAlt: [A.ball, A.drive], hint: "圖(ㄊㄨˊ)裡(ㄌㄧˇ)的(˙ㄉㄜ)手(ㄕㄡˇ)在(ㄗㄞˋ)拍(ㄆㄞ)。" },
  { pic: "🧒🎒", who: P.tongxue, act: A.school, whoAlt: [P.dog, P.cat], actAlt: [A.sleep, A.cook], hint: IN_PIC + "書(ㄕㄨ)包(ㄅㄠ)。" },
  { pic: "🐶💧", who: P.dog, act: A.drink, whoAlt: [P.cat, P.gege], actAlt: [A.sing, A.draw], hint: IN_PIC + "水(ㄕㄨㄟˇ)。" },
  { pic: "👨🚗", who: P.baba, act: A.drive, whoAlt: [P.mama, P.didi], actAlt: [A.cook, A.read], hint: IN_PIC + "車(ㄔㄜ)子(˙ㄗ)。" }
];
var WHO_LABELS = ["誰(ㄕㄟˊ)", "做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)"];
var WHO_Q = ["先(ㄒㄧㄢ)選(ㄒㄩㄢˇ)：是(ㄕˋ)誰(ㄕㄟˊ)？", "再(ㄗㄞˋ)選(ㄒㄩㄢˇ)：做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？"];
var WHO_IS = "圖(ㄊㄨˊ)裡(ㄌㄧˇ)是(ㄕˋ)";

/* 紀錄分頁要列出來的活動（id 是 page.finish 用的活動代號，tab 是它在哪一個分頁） */
var ACTS = [
  { id: "pickchar", tab: "p-pick", name: "選(ㄒㄩㄢˇ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)字(ㄗˋ)" },
  { id: "findzy", tab: "p-find", name: "找(ㄓㄠˇ)一(ㄧˋ)找(ㄓㄠˇ)注(ㄓㄨˋ)音(ㄧㄣ)" },
  { id: "hands", tab: "p-hand", name: "左(ㄗㄨㄛˇ)手(ㄕㄡˇ)右(ㄧㄡˋ)手(ㄕㄡˇ)" },
  { id: "careful", tab: "p-care", name: "看(ㄎㄢˋ)清(ㄑㄧㄥ)楚(˙ㄔㄨ)題(ㄊㄧˊ)目(ㄇㄨˋ)" },
  { id: "whodo", tab: "p-who", name: "誰(ㄕㄟˊ)＋做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)" }
];

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-rec" && redrawRec) redrawRec(); } });
/* 做過的練習，分頁上打勾 */
function marks() { ACTS.forEach(function (a) { tabs.setDone(a.tab, page.isDone(a.id)); }); }

/* ---------------- 共用的小工具 ---------------- */
var NOW = {}, START = {};      /* 給 ?selftest 用：每個練習「現在出的是哪一題」「用整個題庫開始」 */

function charZy(c) { return c + "(" + CH[c] + ")"; }                         /* "你" → "你(ㄋㄧˇ)" */
function zyOf(text) { var m = /[(（]([^)）]+)[)）]/.exec(text); return m ? m[1] : ""; }   /* "你(ㄋㄧˇ)" → "ㄋㄧˇ" */
function hasSym(zy, sym) { return String(zy).indexOf(sym) >= 0; }           /* 注音裡有沒有這個符號 */
function symBadge(sym) { return '<span class="p1-sym">' + G1.zyCol(sym) + "</span>"; }
/* 回饋框：和 G1.fb 一樣，只是 🔊 可以另外指定要念的字（畫面上有注音符號或圖的時候用） */
function showFb(el, kind, text, sayText) {
  G1.fb(el, kind, text);
  var b = el.querySelector(".g1-say");
  if (b && sayText) b.setAttribute("data-say", G1.plain(sayText));
}
function optHTML(o, k) {
  return '<button type="button" class="g1-opt" data-k="' + k + '">' + (o.e ? '<span class="p1-emo">' + o.e + "</span>" : "") + "<span>" + G1.zy(o.t) + "</span></button>";
}
function nextHTML(last) {
  return '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + G1.zy(last ? T.seeResult : T.next) + "</button></div>";
}
function markOpts(host, a, k) {       /* 答完：正確的變綠、選錯的變黃、其他變淡，全部不能再按 */
  G1.each(host.querySelectorAll(".g1-opt"), function (b) {
    var bk = +b.getAttribute("data-k");
    b.classList.add(bk === a ? "ok" : bk === k ? "try" : "g1-dim");
    b.disabled = true;
  });
}

/* ---------------- 這一頁自己的選擇題 ----------------
   比 G1.quiz 多幾件事：題目可以放標出來的字和行內 SVG、答錯時把「原因」也念出來、答完可以改畫面（填空格、標符號）。
   choiceGame(元素, { id: 活動代號, make: function (all) { return 題目陣列; } })   all 是 true 的時候回傳整個題庫（測試用）
   一題：{ pic: 圖的 HTML, hint: 圖下面的小提示（有注音）, show: 大字的 HTML, q: 題目（有注音，可以夾 HTML 標籤）,
           say: 🔊 念的字（不寫就念題目）, sayOpts: true 選項也念出來,
           opts: [{ t: "有注音的字", e: "圖" }], a: 正確的是第幾個（不寫就是 0）, fixed: true 選項不洗牌, cols: 幾欄, big: true 選項放大,
           why: 原因（有注音）, whySay: 念原因時用的字, after: function (元素) {} 答完以後改畫面, meta: 給測試看的資料 }
   規則：答對一題 1 顆星，做完再加 1 顆；答錯不扣分，馬上顯示並念出正確答案和原因。 */
function choiceGame(host, opt) {
  host = $(host);
  var list = [], i = 0, right = 0, locked = false;
  function prep(src) {
    var idx = src.opts.map(function (_, k) { return k; });
    if (!src.fixed) idx = G1.shuffle(idx);
    return { src: src, opts: idx.map(function (k) { return src.opts[k]; }), a: idx.indexOf(src.a || 0), ok: null };
  }
  function begin(all) {
    list = opt.make(all === true).map(prep); i = 0; right = 0;
    draw();
  }
  function sayText(it) {
    var s = it.src, t = G1.plain(s.say || s.q);
    if (s.sayOpts) t += "。" + it.opts.map(function (o) { return G1.plain(o.t); }).join("，") + "。";
    return t;
  }
  function draw() {
    var it = list[i], s = it.src, h = G1.progHTML(list, i);
    locked = false;
    if (s.pic) h += '<div class="g1-qpic p1-pic">' + s.pic + "</div>";
    if (s.hint) h += '<div class="p1-hint">' + G1.zy(s.hint) + "</div>";
    if (s.show) h += '<div class="p1-show">' + s.show + "</div>";
    h += '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(s.q) + '</div><button type="button" class="g1-say p1-qsay" aria-label="念題目">🔊</button></div>';
    h += '<div class="g1-opts' + (s.cols ? " p1-c" + s.cols : "") + (s.big ? " p1-big" : "") + '">' + it.opts.map(optHTML).join("") + "</div>";
    h += '<div class="g1-fb" aria-live="polite"></div>' + nextHTML(i >= list.length - 1);
    host.innerHTML = h;
    host.querySelector(".p1-qsay").addEventListener("click", function () { G1.say(sayText(it)); });
    G1.each(host.querySelectorAll(".g1-opt"), function (b) { b.addEventListener("click", function () { pick(+b.getAttribute("data-k"), b); }); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
  }
  function pick(k, btn) {
    if (locked) return;
    locked = true;
    var it = list[i], s = it.src, ok = k === it.a, ans = it.opts[it.a], fb = host.querySelector(".g1-fb");
    var why = s.why || "", whySay = G1.plain(s.whySay || why);
    it.ok = ok;
    markOpts(host, it.a, k);
    if (s.after) s.after(host);
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, btn);
      showFb(fb, "good", T.right + (why ? " " + why : ""), "答對了！" + whySay);
    } else {
      var said = "答案是，" + G1.plain(ans.t) + "。" + whySay;
      G1.beep(false);
      showFb(fb, "try", T.answerIs + "「" + ans.t + "」。" + (why ? " " + why : ""), said);
      G1.say(said);                                  /* 答錯：把正確答案和原因念出來 */
    }
    host.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, host);
    page.finish(opt.id, right, list.length);
    G1.finishPanel(host, right, list.length, right + 1, begin);
    marks();
  }
  NOW[opt.id] = function () {
    if (!list.length || i >= list.length) return null;
    var it = list[i];
    return { i: i, n: list.length, a: it.a, opts: it.opts.map(function (o) { return o.t; }), q: it.src.q, meta: it.src.meta || null, answered: locked };
  };
  START[opt.id] = function () { begin(true); };
  begin();
}

/* ---------------- 1. 選對的字 ---------------- */
function pickQ(x) {
  var same = x.opts.filter(function (o) { return zyOf(o) === zyOf(x.opts[0]); }).length > 1;      /* 有沒有和答案同音的 */
  var full = x.parts.map(function (p) { return p === null ? x.opts[0] : p; }).join("");
  var gap = x.parts.map(function (p) { return p === null ? "，什麼，" : G1.plain(p); }).join("");
  return {
    pic: x.pic,
    show: x.parts.map(function (p) { return p === null ? '<span class="p1-blank">？</span>' : G1.zy(p); }).join(""),
    q: PICK_Q,
    say: (same ? G1.plain(full) : gap).replace(/[，。！？]+$/, "") + "。空格裡要放哪一個字？",
    opts: x.opts.map(function (o) { return { t: o }; }),
    cols: x.opts.length, big: true,
    why: x.why,
    after: function (host) {                          /* 答完：把正確的字填進空格 */
      var b = host.querySelector(".p1-blank");
      if (b) { b.innerHTML = G1.zy(x.opts[0]); b.classList.add("ok"); }
    },
    meta: { full: full }
  };
}
choiceGame("pickBox", { id: "pickchar", make: function (all) { return (all ? PICK : G1.pick(PICK, 7)).map(pickQ); } });

/* ---------------- 2. 找一找注音 ---------------- */
function findQ(x) {
  var ans = charZy(x.o[0]), name = SYM_SAY[x.s] ? SYM_SAY[x.s] + "。" : "";
  return {
    q: FIND_HEAD + (x.neg ? '<span class="p1-no">' + FIND_NO + "</span>" : FIND_HAS) + symBadge(x.s) + "？",
    say: "哪一個字的注音裡，" + (x.neg ? "沒有" : "有") + "這個符號？" + name,
    opts: x.o.map(function (c) { return { t: charZy(c) }; }),
    cols: 2, big: true,
    why: "「" + ans + "」" + FIND_OF + (x.neg ? FIND_NO : FIND_HAS) + symBadge(x.s) + (x.neg ? FIND_OTHERS : "。"),
    whySay: x.o[0] + "的注音裡，" + (x.neg ? "沒有這個符號，別的字都有。" : "有這個符號。") + name,
    after: function (host) {                          /* 答完：把每個選項注音裡的這個符號標成紅色 */
      G1.each(host.querySelectorAll(".g1-opt .g1-zy i"), function (el) {
        var c = el.classList.contains("g1-yi") ? "ㄧ" : el.textContent.charAt(0);
        if (c === x.s) el.classList.add("p1-hit");
      });
    },
    meta: { sym: x.s, neg: !!x.neg }
  };
}
/* 每次 7 題：先抽 2 題「沒有」，再抽 5 題「有」，7 題找的符號都不一樣 */
function makeFind(all) {
  if (all) return FIND.map(findQ);
  var used = {}, out = [];
  function take(pool, n) {
    G1.shuffle(pool).forEach(function (x) { if (n > 0 && !used[x.s]) { used[x.s] = 1; out.push(x); n--; } });
  }
  take(FIND.filter(function (x) { return x.neg; }), 2);
  take(FIND.filter(function (x) { return !x.neg; }), 5);
  return G1.shuffle(out).map(findQ);
}
choiceGame("findBox", { id: "findzy", make: makeFind });

/* ---------------- 3. 左手右手 ---------------- */
/* 東西在牠的哪一隻手？全部的對應關係都在這裡：
     facing     "front" 面對我們（看得到臉）／"back" 背對我們（看得到尾巴）
     screenSide "L" 東西在畫面的左邊／"R" 在畫面的右邊
   背對我們 → 方向和我們一樣：畫面左邊就是牠的左手。
   面對我們 → 左右和我們相反：畫面左邊是牠的右手。
   回傳 "left" 或 "right"。 */
function whichHand(facing, screenSide) {
  if (facing === "back") return screenSide === "L" ? "left" : "right";
  return screenSide === "L" ? "right" : "left";
}
/* 畫一隻站著的小動物。舉起來拿東西的那隻手在畫面的 side 那一邊。 */
function animalSVG(kind, facing, side, itemKey) {
  var an = ANIMALS[kind], front = facing === "front", L = side === "L";
  var hx = L ? 40 : 200, hy = 104;                    /* 拿東西的那隻手的位置 */
  var st = ' stroke="' + an.line + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  var body = ' fill="' + an.fill + '"' + st;
  function limb(x1, y1, x2, y2) {                      /* 手臂：一條粗粗的圓頭線，外面包一圈深色 */
    var d = ' d="M' + x1 + " " + y1 + " L" + x2 + " " + y2 + '" fill="none" stroke-linecap="round"';
    return "<path" + d + ' stroke="' + an.line + '" stroke-width="32"/><path' + d + ' stroke="' + an.fill + '" stroke-width="24"/>';
  }
  var s = '<svg viewBox="0 0 240 250" role="img" data-facing="' + facing + '" data-side="' + side + '" aria-label="' +
    G1.esc(G1.plain(an.t + (front ? "面對我們" : "背對我們") + "，一隻手拿著" + ITEMS[itemKey].t)) + '">';
  s += '<ellipse cx="120" cy="239" rx="80" ry="8" fill="rgba(0,0,0,.1)"/>';
  /* 腳、兩隻手（一隻舉起來，一隻放下）、身體 */
  s += '<ellipse cx="96" cy="229" rx="24" ry="12"' + body + '/><ellipse cx="144" cy="229" rx="24" ry="12"' + body + "/>";
  s += limb(L ? 84 : 156, 148, hx, hy) + limb(L ? 156 : 84, 148, L ? 184 : 56, 192);
  s += '<ellipse cx="120" cy="172" rx="54" ry="58"' + body + "/>";
  if (front) s += '<ellipse cx="120" cy="180" rx="32" ry="36" fill="' + an.belly + '"/>';
  else if (kind === "rabbit") s += '<circle cx="120" cy="210" r="16" fill="#fff"' + st + "/>";
  else if (kind === "bear") s += '<circle cx="120" cy="212" r="11" fill="#a8693a"' + st + "/>";
  else s += '<path d="M120 216 C150 210 150 180 128 172 C112 166 112 150 126 144" fill="none" stroke="' + an.line + '" stroke-width="18" stroke-linecap="round"/>' +
            '<path d="M120 216 C150 210 150 180 128 172 C112 166 112 150 126 144" fill="none" stroke="#e39a25" stroke-width="10" stroke-linecap="round"/>';
  /* 耳朵（在頭的後面）、頭 */
  if (kind === "rabbit") {
    s += '<ellipse cx="98" cy="36" rx="13" ry="33" transform="rotate(-8 98 36)"' + body + '/><ellipse cx="142" cy="36" rx="13" ry="33" transform="rotate(8 142 36)"' + body + "/>";
    if (front) s += '<ellipse cx="98" cy="38" rx="5" ry="22" transform="rotate(-8 98 38)" fill="#ffc2cf"/><ellipse cx="142" cy="38" rx="5" ry="22" transform="rotate(8 142 38)" fill="#ffc2cf"/>';
  } else if (kind === "bear") {
    s += '<circle cx="84" cy="48" r="17"' + body + '/><circle cx="156" cy="48" r="17"' + body + "/>";
    if (front) s += '<circle cx="84" cy="48" r="8" fill="' + an.belly + '"/><circle cx="156" cy="48" r="8" fill="' + an.belly + '"/>';
  } else {
    s += '<path d="M78 66 L84 24 L114 46 Z"' + body + '/><path d="M162 66 L156 24 L126 46 Z"' + body + "/>";
    if (front) s += '<path d="M86 54 L89 36 L102 46 Z" fill="#ffc2cf"/><path d="M154 54 L151 36 L138 46 Z" fill="#ffc2cf"/>';
  }
  s += '<circle cx="120" cy="84" r="46"' + body + "/>";
  if (front) {                                         /* 面對我們才看得到臉 */
    s += '<circle cx="93" cy="98" r="8" fill="#ff9eb5" opacity=".7"/><circle cx="147" cy="98" r="8" fill="#ff9eb5" opacity=".7"/>' +
      '<circle cx="104" cy="80" r="6" fill="#2b2d42"/><circle cx="136" cy="80" r="6" fill="#2b2d42"/><circle cx="106" cy="78" r="2" fill="#fff"/><circle cx="138" cy="78" r="2" fill="#fff"/>' +
      '<ellipse cx="120" cy="93" rx="6" ry="4" fill="' + an.nose + '"/>' +
      '<path d="M120 97 Q113 107 105 100 M120 97 Q127 107 135 100" fill="none" stroke="' + an.line + '" stroke-width="3" stroke-linecap="round"/>';
  }
  /* 東西，和握住它的手掌 */
  s += '<g transform="translate(' + hx + " " + hy + ')">' + ITEMS[itemKey].svg + "</g>";
  s += '<circle cx="' + hx + '" cy="' + hy + '" r="13"' + body + "/>";
  return s + "</svg>";
}
function handQ(kind, facing, side, itemKey) {
  var an = ANIMALS[kind], front = facing === "front", hand = whichHand(facing, side);
  return {
    pic: '<div class="p1-animal">' + animalSVG(kind, facing, side, itemKey) + "</div>",
    hint: (front ? "🙂 " : "🐾 ") + an.t + (front ? HINT_FRONT : HINT_BACK),
    q: ITEMS[itemKey].t + HAND_Q,
    say: G1.plain(an.t + (front ? HINT_FRONT : HINT_BACK) + ITEMS[itemKey].t + HAND_Q),
    sayOpts: true,
    opts: [{ t: HAND.left }, { t: HAND.right }],     /* 左手在左邊、右手在右邊，不洗牌（按鈕的位置不要再讓孩子多想一次） */
    fixed: true, a: hand === "left" ? 0 : 1, cols: 2,
    why: front ? WHY_FRONT : WHY_BACK,                /* 說明教的是方法 */
    meta: { kind: kind, facing: facing, side: side, item: itemKey, hand: hand }
  };
}
function makeHands(all) {
  var kinds = Object.keys(ANIMALS), items = Object.keys(ITEMS), out = [];
  FACINGS.forEach(function (f) {
    SIDES.forEach(function (sd) {
      if (all) kinds.forEach(function (k) { items.forEach(function (it) { out.push(handQ(k, f, sd, it)); }); });
      else for (var n = 0; n < 2; n++) out.push(handQ(G1.pick(kinds, 1)[0], f, sd, G1.pick(items, 1)[0]));
    });
  });
  return all ? out : G1.shuffle(out);
}
choiceGame("handBox", { id: "hands", make: makeHands });

/* ---------------- 4. 看清楚題目 ---------------- */
var RE_NO = /\[\[(.+?)\]\]/;
function careQ(x) {
  var m = RE_NO.exec(x.q);
  return {
    q: x.q.replace(RE_NO, '<span class="p1-no">$1</span>'),
    sayOpts: true,
    opts: x.o.map(function (o) { return { e: o[0], t: o[1] }; }),
    why: (m ? CARE_SEE + m[1] + CARE_SEE2 : "") + x.why,
    meta: { neg: !!m }
  };
}
/* 每次 8 題：有「不」的 4 題、沒有的 4 題，順序打亂 */
function makeCare(all) {
  if (all) return CARE.map(careQ);
  var seen = {};
  function take(isNeg, n) {                           /* 同一輪不要出現兩題一樣的題目（「什麼時候不應該拍手？」有兩題） */
    return G1.shuffle(CARE).filter(function (x) {
      if (RE_NO.test(x.q) !== isNeg || seen[x.q] || n <= 0) return false;
      seen[x.q] = 1; n--;
      return true;
    });
  }
  return G1.shuffle(take(true, 4).concat(take(false, 4))).map(careQ);
}
choiceGame("careBox", { id: "careful", make: makeCare });

/* ---------------- 5. 誰＋做什麼 ----------------
   一題兩步驟：先選「誰」，再選「做什麼」。選錯不扣分，馬上把正確的放進格子裡，再做下一步。
   兩步驟都選對才算答對（得 1 顆星）；組好以後顯示整個句子，並且念出來。 */
(function whoGame() {
  var box = $("whoBox"), list = [], i = 0, right = 0, step = 0, miss = false, locked = false, opts = [], a = 0;
  function begin(all) {
    list = (all === true ? WHO.slice() : G1.pick(WHO, 6)).map(function (s) { return { src: s, ok: null }; });
    i = 0; right = 0;
    draw();
  }
  function draw() {
    var s = list[i].src;
    step = 0; miss = false;
    box.innerHTML = G1.progHTML(list, i) + '<div class="g1-qpic">' + s.pic + "</div>" +
      '<div class="g1-slots">' + WHO_LABELS.map(function (lab, k) {
        return '<div class="g1-slot' + (k === 0 ? " cur" : "") + '"><b>？</b><span>' + G1.zy(lab) + "</span></div>";
      }).join("") + '</div><div class="p1-step"></div><div class="g1-fb" aria-live="polite"></div>' + nextHTML(i >= list.length - 1);
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    drawStep();
  }
  function drawStep() {
    var s = list[i].src, good = step === 0 ? s.who : s.act, q = WHO_Q[step];
    opts = G1.shuffle([good].concat(step === 0 ? s.whoAlt : s.actAlt));
    a = opts.indexOf(good);
    locked = false;
    var el = box.querySelector(".p1-step");
    el.innerHTML = '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(q) + '</div><button type="button" class="g1-say p1-qsay" aria-label="念題目">🔊</button></div>' +
      '<div class="g1-opts p1-c3">' + opts.map(function (o, k) { return optHTML({ t: o }, k); }).join("") + "</div>";
    el.querySelector(".p1-qsay").addEventListener("click", function () { G1.say(G1.plain(q) + "。" + opts.map(G1.plain).join("，") + "。"); });
    G1.each(el.querySelectorAll(".g1-opt"), function (b) { b.addEventListener("click", function () { pick(+b.getAttribute("data-k"), b); }); });
  }
  function pick(k, btn) {
    if (locked) return;
    locked = true;
    var it = list[i], s = it.src, ok = k === a, good = opts[a], fb = box.querySelector(".g1-fb"), slots = box.querySelectorAll(".g1-slot");
    if (!ok) miss = true;
    G1.beep(ok);
    slots[step].querySelector("b").innerHTML = G1.zy(good);          /* 正確的放進格子 */
    slots[step].classList.remove("cur"); slots[step].classList.add("ok");
    if (step === 0) {
      var whoWhy = WHO_IS + s.who + "。";
      if (ok) showFb(fb, "good", T.right);
      else { showFb(fb, "try", T.answerIs + "「" + good + "」。 " + whoWhy); G1.say("答案是，" + G1.plain(good) + "。" + G1.plain(whoWhy)); }
      step = 1; slots[1].classList.add("cur");
      drawStep();                                                     /* 換成「做什麼」的選項 */
      return;
    }
    var sentence = s.who + s.act + "。";
    markOpts(box, a, k);
    it.ok = !miss;
    if (it.ok) { right++; page.addStars(1, btn); }
    if (ok) showFb(fb, "good", "✅ " + sentence);
    else showFb(fb, "try", T.answerIs + "「" + good + "」。 " + s.hint + " " + sentence);
    G1.say((ok ? "" : "答案是，" + G1.plain(good) + "。" + G1.plain(s.hint)) + G1.plain(sentence));   /* 把整個句子念出來 */
    box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box);
    page.finish("whodo", right, list.length);
    G1.finishPanel(box, right, list.length, right + 1, begin);
    marks();
  }
  NOW.whodo = function () {
    if (!list.length || i >= list.length) return null;
    var s = list[i].src;
    return { i: i, n: list.length, step: step, a: a, opts: opts.slice(), meta: { pic: s.pic, who: s.who, act: s.act }, answered: locked };
  };
  START.whodo = function () { begin(true); };
  begin();
})();

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { acts: ACTS, onClear: marks });
marks();

/* ---------------- 測試用（網址加 ?selftest 才有；平常不會出現） ----------------
   bank：五個練習的題庫；whichHand、hasSym：判斷用的函式；now(活動代號)：現在出的是哪一題、正確的是第幾個選項；
   startAll(活動代號)：用整個題庫重新開始那個練習（每一題都出一次）。 */
if (/[?&]selftest\b/.test(root.location.search)) {
  root.__p1Test = {
    pageId: PAGE_ID,
    bank: { pickchar: PICK, findzy: FIND, chars: CH, animals: ANIMALS, items: ITEMS, careful: CARE, whodo: WHO },
    whichHand: whichHand, hasSym: hasSym,
    now: function (id) { return NOW[id] ? NOW[id]() : null; },
    startAll: function (id) { if (START[id]) START[id](); }
  };
}
})(typeof window !== "undefined" ? window : this);
