/* ======================================================================
   一年級國語 第一課〈拍拍手〉（康軒版一上）── 這一課的資料和遊戲
   共用的功能（注音、念出來、描寫板、選擇題、排句子、紀錄）都在 ../../g1.js。

   做新的一課：複製這個資料夾，改 PAGE_ID、下面的資料（生字、語詞、句子、題目），
   再到 g1/pages.js 加一筆。「方向」那一段是這一課才有的遊戲，別的課可以整段拿掉。

   資料來源：生字的注音、部首、筆畫、語詞是照課本／自修列的；
   說明、例句、題目都是自己寫的（不照抄自修）。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$;
var PAGE_ID = "chinese-l1";                 /* 紀錄存在 localStorage 的 g1:page:chinese-l1 */
var page = G1.page(PAGE_ID);

/* ---------------- 資料 ---------------- */

/* 生字 9 個：c 字、zy 注音、bs 部首、tot 總筆畫、words 語詞、tip 小提醒（自己寫的）、note 給大人看的小字
   （bsN 部首筆畫、ex 部首以外的筆畫：畫面上沒有用到，留著給以後的題目用） */
var CHARS = [
  { c: "拍", zy: "ㄆㄞ", bs: "手(ㄕㄡˇ)", bsN: 4, ex: 5, tot: 8,
    words: ["拍(ㄆㄞ)打(ㄉㄚˇ)", "節(ㄐㄧㄝˊ)拍(ㄆㄞ)", "拍(ㄆㄞ)手(ㄕㄡˇ)"],
    tip: "拍(ㄆㄞ)手(ㄕㄡˇ)要(ㄧㄠˋ)用(ㄩㄥˋ)手(ㄕㄡˇ)，所(ㄙㄨㄛˇ)以(ㄧˇ)「拍(ㄆㄞ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)「手(ㄕㄡˇ)」。",
    note: "給大人：「手」當部首寫在字的左邊時，寫成「扌」。" },
  { c: "手", zy: "ㄕㄡˇ", bs: "手(ㄕㄡˇ)", bsN: 4, ex: 0, tot: 4,
    words: ["手(ㄕㄡˇ)指(ㄓˇ)", "牽(ㄑㄧㄢ)手(ㄕㄡˇ)", "手(ㄕㄡˇ)套(ㄊㄠˋ)"],
    tip: "「手(ㄕㄡˇ)」像(ㄒㄧㄤˋ)一(ㄧˋ)隻(ㄓ)張(ㄓㄤ)開(ㄎㄞ)的(˙ㄉㄜ)手(ㄕㄡˇ)。" },
  { c: "左", zy: "ㄗㄨㄛˇ", bs: "工(ㄍㄨㄥ)", bsN: 3, ex: 2, tot: 5,
    words: ["左(ㄗㄨㄛˇ)手(ㄕㄡˇ)", "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "左(ㄗㄨㄛˇ)右(ㄧㄡˋ)"],
    tip: "「左(ㄗㄨㄛˇ)」的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)是(ㄕˋ)「工(ㄍㄨㄥ)」。" },
  { c: "右", zy: "ㄧㄡˋ", bs: "口(ㄎㄡˇ)", bsN: 3, ex: 2, tot: 5,
    words: ["左(ㄗㄨㄛˇ)右(ㄧㄡˋ)", "右(ㄧㄡˋ)方(ㄈㄤ)", "右(ㄧㄡˋ)手(ㄕㄡˇ)"],
    tip: "「右(ㄧㄡˋ)」的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)是(ㄕˋ)「口(ㄎㄡˇ)」。" },
  { c: "你", zy: "ㄋㄧˇ", bs: "人(ㄖㄣˊ)", bsN: 2, ex: 5, tot: 7,
    words: ["你(ㄋㄧˇ)我(ㄨㄛˇ)", "你(ㄋㄧˇ)們(˙ㄇㄣ)"],
    note: "給大人：「人」當部首寫在字的左邊時，寫成「亻」。" },
  { c: "他", zy: "ㄊㄚ", bs: "人(ㄖㄣˊ)", bsN: 2, ex: 3, tot: 5,
    words: ["他(ㄊㄚ)人(ㄖㄣˊ)", "他(ㄊㄚ)們(˙ㄇㄣ)"],
    note: "給大人：「人」當部首寫在字的左邊時，寫成「亻」。" },
  { c: "也", zy: "ㄧㄝˇ", bs: "乙(ㄧˇ)", bsN: 1, ex: 2, tot: 3,
    words: ["也(ㄧㄝˇ)是(ㄕˋ)", "也(ㄧㄝˇ)許(ㄒㄩˇ)"],
    tip: "你(ㄋㄧˇ)拍(ㄆㄞ)手(ㄕㄡˇ)，我(ㄨㄛˇ)「也(ㄧㄝˇ)」拍(ㄆㄞ)手(ㄕㄡˇ)：我(ㄨㄛˇ)們(˙ㄇㄣ)做(ㄗㄨㄛˋ)一(ㄧˊ)樣(ㄧㄤˋ)的(˙ㄉㄜ)事(ㄕˋ)。" },
  { c: "上", zy: "ㄕㄤˋ", bs: "一(ㄧ)", bsN: 1, ex: 2, tot: 3,
    words: ["樓(ㄌㄡˊ)上(ㄕㄤˋ)", "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)"] },
  { c: "下", zy: "ㄒㄧㄚˋ", bs: "一(ㄧ)", bsN: 1, ex: 2, tot: 3,
    words: ["下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)", "地(ㄉㄧˋ)下(ㄒㄧㄚˋ)"] }
];

/* 聽音選字：say 是念出來的提示，opts 第一個是正確答案，另外兩個是長得像或這一課的其他字 */
var LISTEN = [
  { say: "拍手的拍", zy: "ㄆㄞ", opts: ["拍(ㄆㄞ)", "怕(ㄆㄚˋ)", "伯(ㄅㄛˊ)"], tip: "拍(ㄆㄞ)手(ㄕㄡˇ)的(˙ㄉㄜ)「拍(ㄆㄞ)」。" },
  { say: "拍手的手", zy: "ㄕㄡˇ", opts: ["手(ㄕㄡˇ)", "毛(ㄇㄠˊ)", "上(ㄕㄤˋ)"], tip: "拍(ㄆㄞ)手(ㄕㄡˇ)的(˙ㄉㄜ)「手(ㄕㄡˇ)」。" },
  { say: "左邊的左", zy: "ㄗㄨㄛˇ", opts: ["左(ㄗㄨㄛˇ)", "右(ㄧㄡˋ)", "在(ㄗㄞˋ)"], tip: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)「左(ㄗㄨㄛˇ)」。" },
  { say: "右邊的右", zy: "ㄧㄡˋ", opts: ["右(ㄧㄡˋ)", "左(ㄗㄨㄛˇ)", "石(ㄕˊ)"], tip: "右(ㄧㄡˋ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)「右(ㄧㄡˋ)」。" },
  { say: "你好的你", zy: "ㄋㄧˇ", opts: ["你(ㄋㄧˇ)", "他(ㄊㄚ)", "也(ㄧㄝˇ)"], tip: "你(ㄋㄧˇ)好(ㄏㄠˇ)的(˙ㄉㄜ)「你(ㄋㄧˇ)」。" },
  { say: "他們的他", zy: "ㄊㄚ", opts: ["他(ㄊㄚ)", "也(ㄧㄝˇ)", "池(ㄔˊ)"], tip: "他(ㄊㄚ)們(˙ㄇㄣ)的(˙ㄉㄜ)「他(ㄊㄚ)」。" },
  { say: "也是的也", zy: "ㄧㄝˇ", opts: ["也(ㄧㄝˇ)", "他(ㄊㄚ)", "上(ㄕㄤˋ)"], tip: "也(ㄧㄝˇ)是(ㄕˋ)的(˙ㄉㄜ)「也(ㄧㄝˇ)」。" },
  { say: "上面的上", zy: "ㄕㄤˋ", opts: ["上(ㄕㄤˋ)", "下(ㄒㄧㄚˋ)", "也(ㄧㄝˇ)"], tip: "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)「上(ㄕㄤˋ)」。" },
  { say: "下面的下", zy: "ㄒㄧㄚˋ", opts: ["下(ㄒㄧㄚˋ)", "上(ㄕㄤˋ)", "右(ㄧㄡˋ)"], tip: "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)「下(ㄒㄧㄚˋ)」。" }
];
var LISTEN_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";

/* 有「拍」的語詞（圖＋語詞＋一句自己寫的說明） */
var PAI_WORDS = [
  { e: "👏", w: "拍(ㄆㄞ)手(ㄕㄡˇ)", m: "兩(ㄌㄧㄤˇ)隻(ㄓ)手(ㄕㄡˇ)拍(ㄆㄞ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)" },
  { e: "🏀", w: "拍(ㄆㄞ)球(ㄑㄧㄡˊ)", m: "用(ㄩㄥˋ)手(ㄕㄡˇ)拍(ㄆㄞ)皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)" },
  { e: "📷", w: "拍(ㄆㄞ)照(ㄓㄠˋ)", m: "用(ㄩㄥˋ)相(ㄒㄧㄤˋ)機(ㄐㄧ)照(ㄓㄠˋ)相(ㄒㄧㄤˋ)" },
  { e: "🥁", w: "拍(ㄆㄞ)打(ㄉㄚˇ)", m: "用(ㄩㄥˋ)手(ㄕㄡˇ)打(ㄉㄚˇ)，像(ㄒㄧㄤˋ)打(ㄉㄚˇ)鼓(ㄍㄨˇ)" },
  { e: "🏸", w: "球(ㄑㄧㄡˊ)拍(ㄆㄞ)", m: "打(ㄉㄚˇ)球(ㄑㄧㄡˊ)用(ㄩㄥˋ)的(˙ㄉㄜ)拍(ㄆㄞ)子(˙ㄗ)" }
];

/* 看圖選語詞：opts 第一個是正確答案 */
var PIC_Q = "這(ㄓㄜˋ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？";
var PIC_WORDS = [
  { pic: "👏", opts: ["拍(ㄆㄞ)手(ㄕㄡˇ)", "拍(ㄆㄞ)球(ㄑㄧㄡˊ)", "拍(ㄆㄞ)照(ㄓㄠˋ)"] },
  { pic: "🏀", opts: ["拍(ㄆㄞ)球(ㄑㄧㄡˊ)", "球(ㄑㄧㄡˊ)拍(ㄆㄞ)", "拍(ㄆㄞ)手(ㄕㄡˇ)"] },
  { pic: "📷", opts: ["拍(ㄆㄞ)照(ㄓㄠˋ)", "拍(ㄆㄞ)打(ㄉㄚˇ)", "拍(ㄆㄞ)手(ㄕㄡˇ)"] },
  { pic: "🏸", opts: ["球(ㄑㄧㄡˊ)拍(ㄆㄞ)", "拍(ㄆㄞ)球(ㄑㄧㄡˊ)", "拍(ㄆㄞ)照(ㄓㄠˋ)"] },
  { pic: "👫", opts: ["牽(ㄑㄧㄢ)手(ㄕㄡˇ)", "拍(ㄆㄞ)手(ㄕㄡˇ)", "手(ㄕㄡˇ)指(ㄓˇ)"] },
  { pic: "☝️", opts: ["手(ㄕㄡˇ)指(ㄓˇ)", "牽(ㄑㄧㄢ)手(ㄕㄡˇ)", "左(ㄗㄨㄛˇ)手(ㄕㄡˇ)"] }
];
var PIC_DIRS = [
  { pic: "⬆️", opts: ["上(ㄕㄤˋ)面(ㄇㄧㄢˋ)", "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)", "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)"] },
  { pic: "⬇️", opts: ["下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)", "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)"] },
  { pic: "⬅️", opts: ["左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)", "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)"] },
  { pic: "➡️", opts: ["右(ㄧㄡˋ)邊(ㄅㄧㄢ)", "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)"] }
];

/* 句型「誰＋做什麼事」：例句和排句子的題目（句子都是自己造的） */
var PAT_EG = ["我(ㄨㄛˇ)拍(ㄆㄞ)手(ㄕㄡˇ)。", "妹(ㄇㄟˋ)妹(˙ㄇㄟ)畫(ㄏㄨㄚˋ)圖(ㄊㄨˊ)。"];
var ORDER_LABELS = ["誰(ㄕㄟˊ)", "做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)事(ㄕˋ)"];
var ORDER = [
  { pic: "👦🏀", parts: ["哥(ㄍㄜ)哥(˙ㄍㄜ)", "拍(ㄆㄞ)球(ㄑㄧㄡˊ)"], extra: ["拍(ㄆㄞ)照(ㄓㄠˋ)"] },
  { pic: "👧📷", parts: ["姐(ㄐㄧㄝˇ)姐(˙ㄐㄧㄝ)", "拍(ㄆㄞ)照(ㄓㄠˋ)"], extra: ["拍(ㄆㄞ)球(ㄑㄧㄡˊ)"] },
  { pic: "👵👏", parts: ["奶(ㄋㄞˇ)奶(˙ㄋㄞ)", "拍(ㄆㄞ)手(ㄕㄡˇ)"], extra: ["唱(ㄔㄤˋ)歌(ㄍㄜ)"] },
  { pic: "🐕💨", parts: ["小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", "跑(ㄆㄠˇ)步(ㄅㄨˋ)"], extra: ["畫(ㄏㄨㄚˋ)圖(ㄊㄨˊ)"] },
  { pic: "🐦🎵", parts: ["小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", "唱(ㄔㄤˋ)歌(ㄍㄜ)"], extra: ["跑(ㄆㄠˇ)步(ㄅㄨˋ)"] },
  { pic: "👨🍽️", parts: ["爸(ㄅㄚˋ)爸(˙ㄅㄚ)", "洗(ㄒㄧˇ)碗(ㄨㄢˇ)"], extra: ["拍(ㄆㄞ)手(ㄕㄡˇ)"] }
];

/* 照樣說一說：和「拍拍手」「拍一拍」一樣的說法 */
var ALIKE = [
  { head: "拍(ㄆㄞ)拍(ㄆㄞ)手(ㄕㄡˇ)", list: ["👏 拍(ㄆㄞ)拍(ㄆㄞ)手(ㄕㄡˇ)", "🙂 點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)頭(ㄊㄡˊ)", "👋 揮(ㄏㄨㄟ)揮(ㄏㄨㄟ)手(ㄕㄡˇ)", "🦶 踏(ㄊㄚˋ)踏(ㄊㄚˋ)腳(ㄐㄧㄠˇ)"] },
  { head: "拍(ㄆㄞ)一(ㄧˋ)拍(ㄆㄞ)", list: ["👏 拍(ㄆㄞ)一(ㄧˋ)拍(ㄆㄞ)", "💭 想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)", "🐸 跳(ㄊㄧㄠˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)", "👀 看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)"] }
];

/* 方向：上、下、左、右 */
var DIRS = {
  up:    { e: "⬆️", t: "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)" },
  down:  { e: "⬇️", t: "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)" },
  left:  { e: "⬅️", t: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)" },
  right: { e: "➡️", t: "右(ㄧㄡˋ)邊(ㄅㄧㄢ)" }
};
var DIR_KEYS = ["up", "down", "left", "right"];
var CLAP_TAIL = "拍(ㄆㄞ)一(ㄧˋ)拍(ㄆㄞ)！";
var CLAP_INTRO = "聽(ㄊㄧㄥ)口(ㄎㄡˇ)令(ㄌㄧㄥˋ)，點(ㄉㄧㄢˇ)那(ㄋㄚˋ)一(ㄧˋ)邊(ㄅㄧㄢ)的(˙ㄉㄜ) 👏。";
var HERE = "在(ㄗㄞˋ)這(ㄓㄜˋ)裡(ㄌㄧˇ)！";
var ANIMALS = [
  { e: "🐦", t: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)" },
  { e: "🐟", t: "小(ㄒㄧㄠˇ)魚(ㄩˊ)" },
  { e: "🐸", t: "青(ㄑㄧㄥ)蛙(ㄨㄚ)" },
  { e: "🐝", t: "蜜(ㄇㄧˋ)蜂(ㄈㄥ)" }
];
var TREE = "大(ㄉㄚˋ)樹(ㄕㄨˋ)";

/* 小測驗 8 題（自己出的題目）。opts 第一個是正確答案，畫面上會洗牌。 */
var QUIZ = [
  { q: "這(ㄓㄜˋ)一(ㄧˊ)課(ㄎㄜˋ)，大(ㄉㄚˋ)家(ㄐㄧㄚ)一(ㄧˋ)起(ㄑㄧˇ)玩(ㄨㄢˊ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["拍(ㄆㄞ)手(ㄕㄡˇ)遊(ㄧㄡˊ)戲(ㄒㄧˋ)", "捉(ㄓㄨㄛ)迷(ㄇㄧˊ)藏(ㄘㄤˊ)", "溜(ㄌㄧㄡ)滑(ㄏㄨㄚˊ)梯(ㄊㄧ)"],
    tip: "大(ㄉㄚˋ)家(ㄐㄧㄚ)一(ㄧˋ)起(ㄑㄧˇ)拍(ㄆㄞ)拍(ㄆㄞ)手(ㄕㄡˇ)。" },
  { q: LISTEN_Q, say: "左邊的左。是哪一個字？", bare: true, autoSay: true, zyHint: "ㄗㄨㄛˇ",
    opts: ["左(ㄗㄨㄛˇ)", "右(ㄧㄡˋ)", "在(ㄗㄞˋ)"],
    tip: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)「左(ㄗㄨㄛˇ)」。" },
  { q: "「拍(ㄆㄞ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
    opts: ["手(ㄕㄡˇ)", "人(ㄖㄣˊ)", "口(ㄎㄡˇ)"],
    tip: "拍(ㄆㄞ)手(ㄕㄡˇ)要(ㄧㄠˋ)用(ㄩㄥˋ)手(ㄕㄡˇ)，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ)「手(ㄕㄡˇ)」部(ㄅㄨˋ)。" },
  { pic: "📷", q: "用(ㄩㄥˋ)相(ㄒㄧㄤˋ)機(ㄐㄧ)可(ㄎㄜˇ)以(ㄧˇ)做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["拍(ㄆㄞ)照(ㄓㄠˋ)", "拍(ㄆㄞ)球(ㄑㄧㄡˊ)", "拍(ㄆㄞ)手(ㄕㄡˇ)"] },
  { pic: '<span class="dir-pic"><span></span><span></span><span></span><span>🐱</span><span class="mid">🏠</span><span></span><span></span><span></span><span></span></span>',
    q: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)在(ㄗㄞˋ)房(ㄈㄤˊ)子(˙ㄗ)的(˙ㄉㄜ)哪(ㄋㄚˇ)一(ㄧˋ)邊(ㄅㄧㄢ)？",
    opts: ["左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)", "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)"],
    tip: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)在(ㄗㄞˋ)房(ㄈㄤˊ)子(˙ㄗ)的(˙ㄉㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)句(ㄐㄩˋ)子(˙ㄗ)是(ㄕˋ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)？",
    opts: ["妹(ㄇㄟˋ)妹(˙ㄇㄟ)拍(ㄆㄞ)球(ㄑㄧㄡˊ)。", "拍(ㄆㄞ)球(ㄑㄧㄡˊ)妹(ㄇㄟˋ)妹(˙ㄇㄟ)。", "球(ㄑㄧㄡˊ)拍(ㄆㄞ)妹(ㄇㄟˋ)妹(˙ㄇㄟ)。"],
    tip: "先(ㄒㄧㄢ)說(ㄕㄨㄛ)誰(ㄕㄟˊ)，再(ㄗㄞˋ)說(ㄕㄨㄛ)做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)事(ㄕˋ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)和(ㄏㄢˋ)「拍(ㄆㄞ)一(ㄧˋ)拍(ㄆㄞ)」很(ㄏㄣˇ)像(ㄒㄧㄤˋ)？",
    opts: ["想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)", "想(ㄒㄧㄤˇ)媽(ㄇㄚ)媽(˙ㄇㄚ)", "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)玩(ㄨㄢˊ)"],
    tip: "拍(ㄆㄞ)一(ㄧˋ)拍(ㄆㄞ)、想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)，中(ㄓㄨㄥ)間(ㄐㄧㄢ)都(ㄉㄡ)有(ㄧㄡˇ)「一(ㄧ)」。" },
  { q: "「你(ㄋㄧˇ)拍(ㄆㄞ)手(ㄕㄡˇ)，他(ㄊㄚ)⬜拍(ㄆㄞ)。」⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？",
    say: "你拍手，他，什麼，拍。空格裡要放哪一個字？",
    opts: ["也(ㄧㄝˇ)", "上(ㄕㄤˋ)", "下(ㄒㄧㄚˋ)"],
    tip: "你(ㄋㄧˇ)拍(ㄆㄞ)手(ㄕㄡˇ)，他(ㄊㄚ)也(ㄧㄝˇ)拍(ㄆㄞ)。" },
  { q: "這(ㄓㄜˋ)些(ㄒㄧㄝ)字(ㄗˋ)裡(ㄌㄧˇ)，哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)有(ㄧㄡˇ)「ㄆㄞ」的(˙ㄉㄜ)音(ㄧㄣ)？",
    opts: ["拍(ㄆㄞ)", "手(ㄕㄡˇ)", "他(ㄊㄚ)"], tip: "拍(ㄆㄞ)手(ㄕㄡˇ)的(˙ㄉㄜ)「拍(ㄆㄞ)」。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)是(ㄕˋ)第(ㄉㄧˋ)三(ㄙㄢ)聲(ㄕㄥ)？",
    opts: ["你(ㄋㄧˇ)", "拍(ㄆㄞ)", "他(ㄊㄚ)"], tip: "你(ㄋㄧˇ)好(ㄏㄠˇ)的(˙ㄉㄜ)「你(ㄋㄧˇ)」是(ㄕˋ)三(ㄙㄢ)聲(ㄕㄥ)。" }
];


function zyOpts(correct, listed) {
  var body = correct.replace(/[ˊˇˋ˙]/g, "");
  var seen = {}, out = [];
  function add(z) { if (!z || seen[z]) return; seen[z] = 1; out.push(z); }
  add(correct);
  (listed || []).forEach(function (z) { if (out.length < 3) add(z); });
  ["ˊ", "ˇ", "ˋ", ""].forEach(function (t) { if (out.length < 3) add(body + t); });
  if (out.length < 3) add("˙" + body);
  return out.slice(0, 3);
}

var ZY_PICK_Q = "這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)要(ㄧㄠˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)注(ㄓㄨˋ)音(ㄧㄣ)？";
var ZY_ALT = { "拍": ["ㄆㄚˋ", "ㄆㄞˇ"], "手": ["ㄕㄡ", "ㄕㄡˋ"], "左": ["ㄗㄨㄛ", "ㄗㄨㄛˋ"], "右": ["ㄧㄡ", "ㄧㄡˇ"], "你": ["ㄋㄧ", "ㄋㄧˋ"], "他": ["ㄊㄚˊ", "ㄊㄚˋ"], "也": ["ㄧㄝ", "ㄧㄝˋ"], "上": ["ㄕㄤ", "ㄕㄤˇ"], "下": ["ㄒㄧㄚ", "ㄒㄧㄚˊ"] };
var FIX_ROUNDS = [
  /* 句子裡只有標出的字是錯的；改完要通順 */
  { parts: ["你(ㄋㄧˇ)", "怕(ㄆㄚˋ)", "手(ㄕㄡˇ)", "，", "他(ㄊㄚ)", "也(ㄧㄝˇ)", "拍(ㄆㄞ)"], wrong: 1, opts: ["拍(ㄆㄞ)", "怕(ㄆㄚˋ)", "伯(ㄅㄛˊ)"] },
  { parts: ["你(ㄋㄧˇ)", "伯(ㄅㄛˊ)", "手(ㄕㄡˇ)", "，", "我(ㄨㄛˇ)", "也(ㄧㄝˇ)", "拍(ㄆㄞ)"], wrong: 1, opts: ["拍(ㄆㄞ)", "伯(ㄅㄛˊ)", "怕(ㄆㄚˋ)"] },
  { parts: ["他(ㄊㄚ)", "也(ㄧㄝˇ)", "怕(ㄆㄚˋ)", "手(ㄕㄡˇ)"], wrong: 2, opts: ["拍(ㄆㄞ)", "怕(ㄆㄚˋ)", "伯(ㄅㄛˊ)"] },
  { parts: ["你(ㄋㄧˇ)", "拍(ㄆㄞ)", "手(ㄕㄡˇ)", "，", "他(ㄊㄚ)", "也(ㄧㄝˇ)", "伯(ㄅㄛˊ)"], wrong: 6, opts: ["拍(ㄆㄞ)", "伯(ㄅㄛˊ)", "怕(ㄆㄚˋ)"] },
  { parts: ["我(ㄨㄛˇ)", "用(ㄩㄥˋ)", "在(ㄗㄞˋ)", "手(ㄕㄡˇ)", "拍(ㄆㄞ)", "球(ㄑㄧㄡˊ)"], wrong: 2, opts: ["左(ㄗㄨㄛˇ)", "在(ㄗㄞˋ)", "也(ㄧㄝˇ)"] }
];
var FILL_DATA = {
  pool: ["拍(ㄆㄞ)手(ㄕㄡˇ)", "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)", "右(ㄧㄡˋ)邊(ㄅㄧㄢ)", "一(ㄧˋ)起(ㄑㄧˇ)", "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)", "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)"],
  lines: [
    { chunks: ["大(ㄉㄚˋ)家(ㄐㄧㄚ)", null, "玩(ㄨㄢˊ)球(ㄑㄧㄡˊ)"], ans: [3] },
    { chunks: ["你(ㄋㄧˇ)在(ㄗㄞˋ)", null, "拍(ㄆㄞ)手(ㄕㄡˇ)"], ans: [1] },
    { chunks: ["我(ㄨㄛˇ)的(˙ㄉㄜ)手(ㄕㄡˇ)在(ㄗㄞˋ)", null], ans: [2] },
    { chunks: ["你(ㄋㄧˇ)拍(ㄆㄞ)手(ㄕㄡˇ)，他(ㄊㄚ)們(˙ㄇㄣ)", null, "拍(ㄆㄞ)手(ㄕㄡˇ)"], ans: [3] },
    { chunks: ["球(ㄑㄧㄡˊ)在(ㄗㄞˋ)桌(ㄓㄨㄛ)子(˙ㄗ)", null], ans: [5] }
  ]
};

/* 紀錄分頁要列出來的活動 */
var REC = {
  marks: [
    { group: "seen", name: "看(ㄎㄢˋ)過(ㄍㄨㄛˋ)的(˙ㄉㄜ)生(ㄕㄥ)字(ㄗˋ)", total: CHARS.length },
    { group: "wrote", name: "寫(ㄒㄧㄝˇ)過(ㄍㄨㄛˋ)的(˙ㄉㄜ)生(ㄕㄥ)字(ㄗˋ)", total: CHARS.length }
  ],
  acts: [
    { id: "listen", name: "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)一(ㄧˋ)選(ㄒㄩㄢˇ)" },
    { id: "zyPick", name: "看(ㄎㄢˋ)國(ㄍㄨㄛˊ)字(ㄗˋ)選(ㄒㄩㄢˇ)注(ㄓㄨˋ)音(ㄧㄣ)" },
    { id: "strokes", name: "幾(ㄐㄧˇ)畫(ㄏㄨㄚˋ)？" },
    { id: "picword", name: "看(ㄎㄢˋ)圖(ㄊㄨˊ)選(ㄒㄩㄢˇ)語(ㄩˇ)詞(ㄘˊ)" },
    { id: "fill", name: "選(ㄒㄩㄢˇ)詞(ㄘˊ)填(ㄊㄧㄢˊ)空(ㄎㄨㄥˋ)" },
    { id: "order", name: "排(ㄆㄞˊ)句(ㄐㄩˋ)子(˙ㄗ)" },
    { id: "fix", name: "改(ㄍㄞˇ)錯(ㄘㄨㄛˋ)字(ㄗˋ)" },
    { id: "clap", name: "聽(ㄊㄧㄥ)口(ㄎㄡˇ)令(ㄌㄧㄥˋ)，拍(ㄆㄞ)一(ㄧˋ)拍(ㄆㄞ)" },
    { id: "where", name: "誰(ㄕㄟˊ)在(ㄗㄞˋ)哪(ㄋㄚˇ)裡(ㄌㄧˇ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-rec" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-char", page.count("wrote") >= CHARS.length && page.isDone("listen") && page.isDone("zyPick") && page.isDone("strokes"));
  tabs.setDone("p-word", page.isDone("picword") && page.isDone("fill"));
  tabs.setDone("p-sent", page.isDone("order") && page.isDone("fix"));
  tabs.setDone("p-dir", page.isDone("clap") && page.isDone("where"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}

/* ---------------- 生字 ---------------- */
var cards = G1.charCards({ grid: "charGrid", card: "charCard", pad: "charPad", chars: CHARS, page: page, onChange: marks });
G1.quiz("listenBox", function () {
  return G1.pick(LISTEN, 6).map(function (x) {
    return { q: LISTEN_Q, say: x.say + "。是哪一個字？", bare: true, zyHint: x.zy, opts: x.opts, tip: x.tip };
  });
}, { page: page, id: "listen", autoSay: true, onDone: marks,
     intro: "按(ㄢˋ) 🔊 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });
G1.quiz("zyPickBox", function () {
  return G1.pick(CHARS, 7).map(function (ch) {
    return { q: ZY_PICK_Q, char: ch.c, zyOnly: true, say: ch.c + "。要念哪一個？", opts: zyOpts(ch.zy, ZY_ALT[ch.c]),
      tip: "「" + ch.c + "(" + ch.zy + ")」念(ㄋㄧㄢˋ)「" + ch.zy + "」。" };
  });
}, { page: page, id: "zyPick", onDone: marks,
     intro: "看(ㄎㄢˋ)大(ㄉㄚˋ)字(ㄗˋ)，選(ㄒㄩㄢˇ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)注(ㄓㄨˋ)音(ㄧㄣ)。" });
G1.quiz("strokesBox", function () {
  return G1.pick(CHARS, 6).map(function (ch) {
    var others = G1.pick(CHARS.filter(function (x) { return x.tot !== ch.tot; }), 2);
    return { q: "「" + ch.c + "(" + ch.zy + ")」有(ㄧㄡˇ)幾(ㄐㄧˇ)畫(ㄏㄨㄚˋ)？",
      opts: [String(ch.tot)].concat(others.map(function (x) { return String(x.tot); })),
      tip: "「" + ch.c + "(" + ch.zy + ")」有(ㄧㄡˇ) " + ch.tot + " 畫(ㄏㄨㄚˋ)。" };
  });
}, { page: page, id: "strokes", onDone: marks,
     intro: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)筆(ㄅㄧˇ)畫(ㄏㄨㄚˋ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)字(ㄗˋ)。" });

/* ---------------- 語詞 ---------------- */
$("paiWords").innerHTML = PAI_WORDS.map(function (x) {
  return '<button type="button" class="g1-pic" data-say="' + G1.esc(G1.plain(x.w + "。" + x.m)) + '"><span class="g1-emo">' + x.e + "</span><span>" + G1.zy(x.w) + "</span><small>" + G1.zy(x.m) + "</small></button>";
}).join("");
G1.quiz("picBox", function () {
  /* 語詞 4 題＋方向 2 題，每次抽不一樣的 */
  return G1.shuffle(G1.pick(PIC_WORDS, 4).concat(G1.pick(PIC_DIRS, 2))).map(function (x) { return { pic: x.pic, q: PIC_Q, opts: x.opts }; });
}, { page: page, id: "picword", onDone: marks });
G1.fillGame("fillBox", FILL_DATA, { page: page, id: "fill", onDone: marks,
  intro: "點(ㄉㄧㄢˇ)語(ㄩˇ)詞(ㄘˊ)，把(ㄅㄚˇ)句(ㄐㄩˋ)子(˙ㄗ)空(ㄎㄨㄥˋ)格(ㄍㄜˊ)填(ㄊㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)。" });

/* ---------------- 句子 ---------------- */
$("patEg").innerHTML = PAT_EG.map(function (s) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(s)) + '">🔊 ' + G1.zy(s) + "</button>"; }).join("");
G1.order("orderBox", ORDER, { page: page, id: "order", labels: ORDER_LABELS, onDone: marks });
$("alikeBox").innerHTML = ALIKE.map(function (g) {
  return '<div class="g1-chips">' + g.list.map(function (w) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(w)) + '">' + G1.zy(w) + "</button>"; }).join("") + "</div>";
}).join("");
G1.fixGame("fixBox", FIX_ROUNDS, { page: page, id: "fix", onDone: marks,
  intro: "句(ㄐㄩˋ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)寫(ㄒㄧㄝˇ)錯(ㄘㄨㄛˋ)了(˙ㄌㄜ)，先(ㄒㄧㄢ)點(ㄉㄧㄢˇ)它(ㄊㄚ)，再(ㄗㄞˋ)選(ㄒㄩㄢˇ)正(ㄓㄥˋ)確(ㄑㄩㄝˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });

/* ---------------- 方向（這一課才有） ---------------- */
/* 1. 認識上下左右：四個方向各一個按鈕，按了會念 */
function dirCell(k, cls, inner) { return '<button type="button" class="dir-pad ' + cls + '" data-d="' + k + '">' + inner + "</button>"; }
function dirGrid(cell, mid) {       /* 三乘三的格子：上、左、中、右、下 */
  return "<span></span>" + cell("up") + "<span></span>" + cell("left") + '<div class="dir-mid">' + mid + "</div>" + cell("right") + "<span></span>" + cell("down") + "<span></span>";
}
$("dirMap").innerHTML = dirGrid(function (k) {
  return '<button type="button" class="dir-pad" data-say="' + G1.esc(G1.plain(DIRS[k].t)) + '"><span class="dir-emo">' + DIRS[k].e + "</span><span>" + G1.zy(DIRS[k].t) + "</span></button>";
}, "⭐");

/* 2. 聽口令拍一拍：聽「上面拍一拍」，點上面的 👏。點錯不扣分，會馬上亮出正確的那一邊。 */
(function clapGame() {
  var box = $("clapBox"), seq, i, right, cur, missed;
  function intro() {
    box.innerHTML = '<div class="g1-qt" style="text-align:center">' + G1.zy(CLAP_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="clapStart">' + G1.zy(G1.T.start) + "</button></div>";
    $("clapStart").addEventListener("click", begin);
  }
  function begin() {
    var a = G1.shuffle(DIR_KEYS), b = G1.shuffle(DIR_KEYS);
    if (b[0] === a[3]) { b.push(b.shift()); }          /* 不要連續兩次同一邊 */
    seq = a.concat(b).map(function (k) { return { d: k, ok: null }; });
    i = 0; right = 0;
    draw();
  }
  function cmd() { return DIRS[cur].t + CLAP_TAIL; }
  function draw() {
    cur = seq[i].d; missed = false;
    box.innerHTML = G1.progHTML(seq, i) +
      '<div class="g1-qrow"><div class="g1-qt dir-cmd" style="text-align:center">' + G1.zy(cmd()) + "</div>" + G1.sayBtn(cmd(), "念口令") + "</div>" +
      '<div class="dir-grid">' + dirGrid(function (k) {
        return dirCell(k, "", '<span class="dir-emo">👏</span><span class="dir-lab g1-hidden">' + G1.zy(DIRS[k].t) + "</span>");
      }, "🧒") + '</div><div class="g1-fb" aria-live="polite"></div>';
    G1.each(box.querySelectorAll(".dir-pad"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    G1.say(cmd());
  }
  function tap(b) {
    if (b.disabled) return;
    var d = b.getAttribute("data-d"), fb = box.querySelector(".g1-fb");
    if (d === cur) {
      G1.each(box.querySelectorAll(".dir-pad"), function (x) { x.disabled = true; });
      b.classList.remove("glow"); b.classList.add("hit");
      G1.beep(true);
      seq[i].ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      setTimeout(function () { i++; if (i < seq.length) draw(); else finish(); }, 750);
    } else {
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      var good = box.querySelector('.dir-pad[data-d="' + cur + '"]');
      good.classList.add("glow");
      good.querySelector(".dir-lab").classList.remove("g1-hidden");      /* 把正確那一邊的名字亮出來 */
      G1.fb(fb, "try", "💡 「" + DIRS[cur].t + "」" + HERE);
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("clap", right, seq.length);
    G1.finishPanel(box, right, seq.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* 3. 誰在哪裡：大樹在中間，四隻動物在上下左右，問其中一隻在哪裡（用共用的選擇題） */
G1.quiz("whereBox", function () {
  var pos = G1.shuffle(DIR_KEYS), at = {};
  ANIMALS.forEach(function (a, k) { at[pos[k]] = a; });
  function cell(k) { return "<span>" + (k ? at[k].e : "") + "</span>"; }
  var pic = '<span class="dir-pic">' + cell() + cell("up") + cell() + cell("left") + '<span class="mid">🌳</span>' + cell("right") + cell() + cell("down") + cell() + "</span>";
  return G1.shuffle(DIR_KEYS).map(function (k) {
    var a = at[k];
    return { pic: pic, fixed: true, cols: 2, a: DIR_KEYS.indexOf(k),
      q: a.t + "在(ㄗㄞˋ)" + TREE + "的(˙ㄉㄜ)哪(ㄋㄚˇ)裡(ㄌㄧˇ)？",
      opts: DIR_KEYS.map(function (d) { return DIRS[d].t; }),
      tip: a.t + "在(ㄗㄞˋ)" + TREE + "的(˙ㄉㄜ)" + DIRS[k].t + "。" };
  });
}, { page: page, id: "where", onDone: marks });

/* ---------------- 小測驗 ---------------- */
G1.quiz("quizBox", QUIZ, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, {
  marks: REC.marks, acts: REC.acts,
  onClear: function () { cards.redraw(); marks(); }
});
marks();
})();
