/* ======================================================================
   一年級國語 第四課〈大個子，小個子〉（康軒版一上）── 這一課的資料和遊戲
   共用的功能（注音、念出來、描寫板、選擇題、排句子、紀錄）都在 ../../g1.js。
   做法照第一課的範本頁（../lesson1/）。「量詞」那一段（青蛙跳荷葉）是這一課才有的遊戲。

   資料來源：生字的注音、部首、筆畫、語詞是照課本／自修列的；
   說明、例句、題目都是自己寫的（不照抄自修）。
   注音照課本的標法：個子 ㄍㄜˋ ˙ㄗ、兩個人／一個 ˙ㄍㄜ、一隻 ㄧˋ ㄓ、一個 ㄧˊ ˙ㄍㄜ、一起 ㄧˋ ㄑㄧˇ。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$;
var PAGE_ID = "chinese-l4";                 /* 紀錄存在 localStorage 的 g1:page:chinese-l4 */
var page = G1.page(PAGE_ID);

/* ---------------- 資料 ---------------- */

/* 生字 13 個：c 字、zy 注音、bs 部首、tot 總筆畫、words 語詞、tip 小提醒（自己寫的）、note 給大人看的小字
   （bsN 部首筆畫、ex 部首以外的筆畫：畫面上沒有用到，留著給以後的題目用） */
var CHARS = [
  { c: "子", zy: "˙ㄗ", bs: "子(ㄗˇ)", bsN: 3, ex: 0, tot: 3,
    words: ["孩(ㄏㄞˊ)子(˙ㄗ)", "車(ㄔㄜ)子(˙ㄗ)", "個(ㄍㄜˋ)子(˙ㄗ)"],
    tip: "這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)有(ㄧㄡˇ)兩(ㄌㄧㄤˇ)種(ㄓㄨㄥˇ)讀(ㄉㄨˊ)音(ㄧㄣ)：孩(ㄏㄞˊ)子(˙ㄗ)、親(ㄑㄧㄣ)子(ㄗˇ)。",
    note: "給大人：課文「個子」的「子」讀輕聲；「親子、父子」的「子」讀三聲。" },
  { c: "小", zy: "ㄒㄧㄠˇ", bs: "小(ㄒㄧㄠˇ)", bsN: 3, ex: 0, tot: 3,
    words: ["大(ㄉㄚˋ)小(ㄒㄧㄠˇ)", "小(ㄒㄧㄠˇ)孩(ㄏㄞˊ)"],
    tip: "「小(ㄒㄧㄠˇ)」和(ㄏㄢˋ)「大(ㄉㄚˋ)」的(˙ㄉㄜ)意(ㄧˋ)思(˙ㄙ)相(ㄒㄧㄤ)反(ㄈㄢˇ)。" },
  { c: "課", zy: "ㄎㄜˋ", bs: "言(ㄧㄢˊ)", bsN: 7, ex: 8, tot: 15,
    words: ["下(ㄒㄧㄚˋ)課(ㄎㄜˋ)", "課(ㄎㄜˋ)本(ㄅㄣˇ)", "上(ㄕㄤˋ)課(ㄎㄜˋ)"],
    tip: "「課(ㄎㄜˋ)」的(˙ㄉㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)是(ㄕˋ)「言(ㄧㄢˊ)」。" },
  { c: "兩", zy: "ㄌㄧㄤˇ", bs: "入(ㄖㄨˋ)", bsN: 2, ex: 6, tot: 8,
    words: ["兩(ㄌㄧㄤˇ)邊(ㄅㄧㄢ)", "兩(ㄌㄧㄤˇ)人(ㄖㄣˊ)"],
    tip: "「兩(ㄌㄧㄤˇ)」的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)有(ㄧㄡˇ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)「入(ㄖㄨˋ)」。" },
  { c: "人", zy: "ㄖㄣˊ", bs: "人(ㄖㄣˊ)", bsN: 2, ex: 0, tot: 2,
    words: ["人(ㄖㄣˊ)類(ㄌㄟˋ)", "大(ㄉㄚˋ)人(ㄖㄣˊ)"],
    tip: "「人(ㄖㄣˊ)」像(ㄒㄧㄤˋ)一(ㄧˊ)個(˙ㄍㄜ)站(ㄓㄢˋ)著(˙ㄓㄜ)的(˙ㄉㄜ)人(ㄖㄣˊ)。",
    note: "給大人：「人」當部首寫在字的左邊時，寫成「亻」，例如：你、他、們、個。" },
  { c: "拉", zy: "ㄌㄚ", bs: "手(ㄕㄡˇ)", bsN: 4, ex: 5, tot: 8,
    words: ["拉(ㄌㄚ)扯(ㄔㄜˇ)", "拉(ㄌㄚ)車(ㄔㄜ)", "拉(ㄌㄚ)手(ㄕㄡˇ)"],
    tip: "拉(ㄌㄚ)東(ㄉㄨㄥ)西(˙ㄒㄧ)要(ㄧㄠˋ)用(ㄩㄥˋ)手(ㄕㄡˇ)，所(ㄙㄨㄛˇ)以(ㄧˇ)「拉(ㄌㄚ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)「手(ㄕㄡˇ)」。",
    note: "給大人：「手」當部首寫在字的左邊時，寫成「扌」。" },
  { c: "看", zy: "ㄎㄢˋ", bs: "目(ㄇㄨˋ)", bsN: 5, ex: 4, tot: 9,
    words: ["看(ㄎㄢˋ)見(ㄐㄧㄢˋ)", "收(ㄕㄡ)看(ㄎㄢˋ)"],
    tip: "這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)有(ㄧㄡˇ)兩(ㄌㄧㄤˇ)種(ㄓㄨㄥˇ)讀(ㄉㄨˊ)音(ㄧㄣ)：看(ㄎㄢˋ)見(ㄐㄧㄢˋ)、看(ㄎㄢ)家(ㄐㄧㄚ)。",
    note: "給大人：「看見、看出」讀四聲；「看家、看門」（守著的意思）讀一聲。" },
  { c: "找", zy: "ㄓㄠˇ", bs: "手(ㄕㄡˇ)", bsN: 4, ex: 4, tot: 7,
    words: ["找(ㄓㄠˇ)到(ㄉㄠˋ)", "找(ㄓㄠˇ)尋(ㄒㄩㄣˊ)"],
    tip: "「找(ㄓㄠˇ)」和(ㄏㄢˋ)「我(ㄨㄛˇ)」長(ㄓㄤˇ)得(˙ㄉㄜ)很(ㄏㄣˇ)像(ㄒㄧㄤˋ)，要(ㄧㄠˋ)看(ㄎㄢˋ)仔(ㄗˇ)細(ㄒㄧˋ)！",
    note: "給大人：「手」當部首寫在字的左邊時，寫成「扌」。" },
  { c: "隻", zy: "ㄓ", bs: "隹(ㄓㄨㄟ)", bsN: 8, ex: 2, tot: 10,
    words: ["兩(ㄌㄧㄤˇ)隻(ㄓ)兔(ㄊㄨˋ)子(˙ㄗ)", "一(ㄧˋ)隻(ㄓ)"],
    tip: "數(ㄕㄨˇ)小(ㄒㄧㄠˇ)動(ㄉㄨㄥˋ)物(ㄨˋ)的(˙ㄉㄜ)時(ㄕˊ)候(ㄏㄡˋ)用(ㄩㄥˋ)「隻(ㄓ)」：一(ㄧˋ)隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)。" },
  { c: "青", zy: "ㄑㄧㄥ", bs: "青(ㄑㄧㄥ)", bsN: 8, ex: 0, tot: 8,
    words: ["青(ㄑㄧㄥ)草(ㄘㄠˇ)", "青(ㄑㄧㄥ)翠(ㄘㄨㄟˋ)"],
    tip: "青(ㄑㄧㄥ)草(ㄘㄠˇ)是(ㄕˋ)綠(ㄌㄩˋ)色(ㄙㄜˋ)的(˙ㄉㄜ)。" },
  { c: "蛙", zy: "ㄨㄚ", bs: "虫(ㄏㄨㄟˇ)", bsN: 6, ex: 6, tot: 12,
    words: ["樹(ㄕㄨˋ)蛙(ㄨㄚ)", "蛙(ㄨㄚ)鳴(ㄇㄧㄥˊ)", "青(ㄑㄧㄥ)蛙(ㄨㄚ)"],
    tip: "「蛙(ㄨㄚ)」的(˙ㄉㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)是(ㄕˋ)「虫(ㄏㄨㄟˇ)」。" },
  { c: "開", zy: "ㄎㄞ", bs: "門(ㄇㄣˊ)", bsN: 8, ex: 4, tot: 12,
    words: ["開(ㄎㄞ)懷(ㄏㄨㄞˊ)", "開(ㄎㄞ)花(ㄏㄨㄚ)"],
    tip: "「開(ㄎㄞ)」的(˙ㄉㄜ)外(ㄨㄞˋ)面(ㄇㄧㄢˋ)是(ㄕˋ)「門(ㄇㄣˊ)」，開(ㄎㄞ)門(ㄇㄣˊ)的(˙ㄉㄜ)開(ㄎㄞ)。" },
  { c: "心", zy: "ㄒㄧㄣ", bs: "心(ㄒㄧㄣ)", bsN: 4, ex: 0, tot: 4,
    words: ["心(ㄒㄧㄣ)情(ㄑㄧㄥˊ)", "傷(ㄕㄤ)心(ㄒㄧㄣ)", "開(ㄎㄞ)心(ㄒㄧㄣ)"],
    tip: "開(ㄎㄞ)心(ㄒㄧㄣ)就(ㄐㄧㄡˋ)是(ㄕˋ)很(ㄏㄣˇ)快(ㄎㄨㄞˋ)樂(ㄌㄜˋ)。" }
];

/* 聽音選字：say 是念出來的提示，opts 第一個是正確答案，另外兩個是長得像的字（子了、小少、課棵、兩雨、人入、拉位、找我）或這一課的其他字 */
var LISTEN = [
  { say: "孩子的子", zy: "˙ㄗ", opts: ["子(˙ㄗ)", "了(˙ㄌㄜ)", "小(ㄒㄧㄠˇ)"], tip: "孩(ㄏㄞˊ)子(˙ㄗ)的(˙ㄉㄜ)「子(˙ㄗ)」。" },
  { say: "大小的小", zy: "ㄒㄧㄠˇ", opts: ["小(ㄒㄧㄠˇ)", "少(ㄕㄠˇ)", "心(ㄒㄧㄣ)"], tip: "大(ㄉㄚˋ)小(ㄒㄧㄠˇ)的(˙ㄉㄜ)「小(ㄒㄧㄠˇ)」。" },
  { say: "上課的課", zy: "ㄎㄜˋ", opts: ["課(ㄎㄜˋ)", "棵(ㄎㄜ)", "誰(ㄕㄟˊ)"], tip: "上(ㄕㄤˋ)課(ㄎㄜˋ)的(˙ㄉㄜ)「課(ㄎㄜˋ)」。" },
  { say: "兩個人的兩", zy: "ㄌㄧㄤˇ", opts: ["兩(ㄌㄧㄤˇ)", "雨(ㄩˇ)", "門(ㄇㄣˊ)"], tip: "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)的(˙ㄉㄜ)「兩(ㄌㄧㄤˇ)」。" },
  { say: "大人的人", zy: "ㄖㄣˊ", opts: ["人(ㄖㄣˊ)", "入(ㄖㄨˋ)", "大(ㄉㄚˋ)"], tip: "大(ㄉㄚˋ)人(ㄖㄣˊ)的(˙ㄉㄜ)「人(ㄖㄣˊ)」。" },
  { say: "手拉手的拉", zy: "ㄌㄚ", opts: ["拉(ㄌㄚ)", "位(ㄨㄟˋ)", "拍(ㄆㄞ)"], tip: "手(ㄕㄡˇ)拉(ㄌㄚ)手(ㄕㄡˇ)的(˙ㄉㄜ)「拉(ㄌㄚ)」。" },
  { say: "看見的看", zy: "ㄎㄢˋ", opts: ["看(ㄎㄢˋ)", "青(ㄑㄧㄥ)", "找(ㄓㄠˇ)"], tip: "看(ㄎㄢˋ)見(ㄐㄧㄢˋ)的(˙ㄉㄜ)「看(ㄎㄢˋ)」。" },
  { say: "找到的找", zy: "ㄓㄠˇ", opts: ["找(ㄓㄠˇ)", "我(ㄨㄛˇ)", "拉(ㄌㄚ)"], tip: "找(ㄓㄠˇ)到(ㄉㄠˋ)的(˙ㄉㄜ)「找(ㄓㄠˇ)」。" },
  { say: "一隻青蛙的隻", zy: "ㄓ", opts: ["隻(ㄓ)", "誰(ㄕㄟˊ)", "蛙(ㄨㄚ)"], tip: "一(ㄧˋ)隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)的(˙ㄉㄜ)「隻(ㄓ)」。" },
  { say: "青蛙的青", zy: "ㄑㄧㄥ", opts: ["青(ㄑㄧㄥ)", "看(ㄎㄢˋ)", "月(ㄩㄝˋ)"], tip: "青(ㄑㄧㄥ)蛙(ㄨㄚ)的(˙ㄉㄜ)「青(ㄑㄧㄥ)」。" },
  { say: "青蛙的蛙", zy: "ㄨㄚ", opts: ["蛙(ㄨㄚ)", "蝶(ㄉㄧㄝˊ)", "青(ㄑㄧㄥ)"], tip: "青(ㄑㄧㄥ)蛙(ㄨㄚ)的(˙ㄉㄜ)「蛙(ㄨㄚ)」。" },
  { say: "開心的開", zy: "ㄎㄞ", opts: ["開(ㄎㄞ)", "門(ㄇㄣˊ)", "們(˙ㄇㄣ)"], tip: "開(ㄎㄞ)心(ㄒㄧㄣ)的(˙ㄉㄜ)「開(ㄎㄞ)」。" },
  { say: "開心的心", zy: "ㄒㄧㄣ", opts: ["心(ㄒㄧㄣ)", "小(ㄒㄧㄠˇ)", "也(ㄧㄝˇ)"], tip: "開(ㄎㄞ)心(ㄒㄧㄣ)的(˙ㄉㄜ)「心(ㄒㄧㄣ)」。" }
];
var LISTEN_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";

/* 這一課的重要語詞（圖＋語詞＋一句自己寫的說明） */
var KEY_WORDS = [
  { e: "📏", w: "個(ㄍㄜˋ)子(˙ㄗ)", m: "人(ㄖㄣˊ)長(ㄓㄤˇ)得(˙ㄉㄜ)高(ㄍㄠ)或(ㄏㄨㄛˋ)矮(ㄞˇ)" },
  { e: "🏫", w: "上(ㄕㄤˋ)課(ㄎㄜˋ)", m: "在(ㄗㄞˋ)教(ㄐㄧㄠˋ)室(ㄕˋ)裡(ㄌㄧˇ)學(ㄒㄩㄝˊ)東(ㄉㄨㄥ)西(˙ㄒㄧ)" },
  { e: "🤝", w: "手(ㄕㄡˇ)拉(ㄌㄚ)手(ㄕㄡˇ)", m: "你(ㄋㄧˇ)牽(ㄑㄧㄢ)我(ㄨㄛˇ)，我(ㄨㄛˇ)牽(ㄑㄧㄢ)你(ㄋㄧˇ)" },
  { e: "🐸", w: "青(ㄑㄧㄥ)蛙(ㄨㄚ)", m: "會(ㄏㄨㄟˋ)跳(ㄊㄧㄠˋ)，住(ㄓㄨˋ)在(ㄗㄞˋ)水(ㄕㄨㄟˇ)邊(ㄅㄧㄢ)" },
  { e: "🔍", w: "找(ㄓㄠˇ)到(ㄉㄠˋ)", m: "找(ㄓㄠˇ)了(˙ㄌㄜ)以(ㄧˇ)後(ㄏㄡˋ)，看(ㄎㄢˋ)見(ㄐㄧㄢˋ)了(˙ㄌㄜ)" },
  { e: "😄", w: "開(ㄎㄞ)心(ㄒㄧㄣ)", m: "很(ㄏㄣˇ)快(ㄎㄨㄞˋ)樂(ㄌㄜˋ)" }
];

/* 看圖選語詞：opts 第一個是正確答案 */
var PIC_Q = "這(ㄓㄜˋ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？";
var PIC_WORDS = [
  { pic: "🐸", opts: ["青(ㄑㄧㄥ)蛙(ㄨㄚ)", "青(ㄑㄧㄥ)草(ㄘㄠˇ)", "兔(ㄊㄨˋ)子(˙ㄗ)"] },
  { pic: "😄", opts: ["開(ㄎㄞ)心(ㄒㄧㄣ)", "傷(ㄕㄤ)心(ㄒㄧㄣ)", "開(ㄎㄞ)花(ㄏㄨㄚ)"] },
  { pic: "😢", opts: ["傷(ㄕㄤ)心(ㄒㄧㄣ)", "開(ㄎㄞ)心(ㄒㄧㄣ)", "小(ㄒㄧㄠˇ)孩(ㄏㄞˊ)"] },
  { pic: "🌱", opts: ["青(ㄑㄧㄥ)草(ㄘㄠˇ)", "青(ㄑㄧㄥ)蛙(ㄨㄚ)", "車(ㄔㄜ)子(˙ㄗ)"] },
  { pic: "🌸", opts: ["開(ㄎㄞ)花(ㄏㄨㄚ)", "開(ㄎㄞ)心(ㄒㄧㄣ)", "青(ㄑㄧㄥ)草(ㄘㄠˇ)"] },
  { pic: "📕", opts: ["課(ㄎㄜˋ)本(ㄅㄣˇ)", "下(ㄒㄧㄚˋ)課(ㄎㄜˋ)", "孩(ㄏㄞˊ)子(˙ㄗ)"] },
  { pic: "🚗", opts: ["車(ㄔㄜ)子(˙ㄗ)", "孩(ㄏㄞˊ)子(˙ㄗ)", "兔(ㄊㄨˋ)子(˙ㄗ)"] },
  { pic: "🐰", opts: ["兔(ㄊㄨˋ)子(˙ㄗ)", "車(ㄔㄜ)子(˙ㄗ)", "青(ㄑㄧㄥ)蛙(ㄨㄚ)"] },
  { pic: "👫", opts: ["兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)", "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)", "三(ㄙㄢ)個(˙ㄍㄜ)人(ㄖㄣˊ)"] }
];

/* 比一比：「找」和「我」（各兩個語詞，按了會念） */
var CMP = [
  { c: "找(ㄓㄠˇ)", words: ["找(ㄓㄠˇ)到(ㄉㄠˋ)", "找(ㄓㄠˇ)一(ㄧˋ)找(ㄓㄠˇ)"] },
  { c: "我(ㄨㄛˇ)", words: ["我(ㄨㄛˇ)們(˙ㄇㄣ)", "我(ㄨㄛˇ)的(˙ㄉㄜ)"] }
];

/* 句型「誰＋怎麼樣」：例句和排句子的題目（句子都是自己造的） */
var PAT_EG = ["弟(ㄉㄧˋ)弟(˙ㄉㄧ)好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)。", "小(ㄒㄧㄠˇ)貓(ㄇㄠ)真(ㄓㄣ)可(ㄎㄜˇ)愛(ㄞˋ)。"];
var ORDER_LABELS = ["誰(ㄕㄟˊ)", "怎(ㄗㄣˇ)麼(˙ㄇㄜ)樣(ㄧㄤˋ)"];
var ORDER = [
  { pic: "🐘", parts: ["大(ㄉㄚˋ)象(ㄒㄧㄤˋ)", "好(ㄏㄠˇ)大(ㄉㄚˋ)"], extra: ["好(ㄏㄠˇ)小(ㄒㄧㄠˇ)"] },
  { pic: "🐜", parts: ["螞(ㄇㄚˇ)蟻(ㄧˇ)", "好(ㄏㄠˇ)小(ㄒㄧㄠˇ)"], extra: ["好(ㄏㄠˇ)大(ㄉㄚˋ)"] },
  { pic: "🦒", parts: ["長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)", "好(ㄏㄠˇ)高(ㄍㄠ)"], extra: ["好(ㄏㄠˇ)矮(ㄞˇ)"] },
  { pic: "👧😄", parts: ["妹(ㄇㄟˋ)妹(˙ㄇㄟ)", "好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)"], extra: ["好(ㄏㄠˇ)傷(ㄕㄤ)心(ㄒㄧㄣ)"] },
  { pic: "🐢", parts: ["烏(ㄨ)龜(ㄍㄨㄟ)", "好(ㄏㄠˇ)慢(ㄇㄢˋ)"], extra: ["好(ㄏㄠˇ)快(ㄎㄨㄞˋ)"] },
  { pic: "⭐", parts: ["星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)", "好(ㄏㄠˇ)亮(ㄌㄧㄤˋ)"], extra: ["好(ㄏㄠˇ)暗(ㄢˋ)"] }
];

/* 照樣說一說：「幾＋量詞＋樣子＋東西」和「好＋心情」 */
var ALIKE = [
  { list: ["🐸 一(ㄧˋ)隻(ㄓ)大(ㄉㄚˋ)青(ㄑㄧㄥ)蛙(ㄨㄚ)", "🐦 兩(ㄌㄧㄤˇ)隻(ㄓ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", "🌹 三(ㄙㄢ)朵(ㄉㄨㄛˇ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", "🍎 四(ㄙˋ)顆(ㄎㄜ)大(ㄉㄚˋ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)"] },
  { list: ["😄 好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)", "😢 好(ㄏㄠˇ)難(ㄋㄢˊ)過(ㄍㄨㄛˋ)", "😰 好(ㄏㄠˇ)緊(ㄐㄧㄣˇ)張(ㄓㄤ)", "😠 好(ㄏㄠˇ)生(ㄕㄥ)氣(ㄑㄧˋ)"] }
];

/* 量詞（這一課才有）。t 量詞、yi 前面的「一」要標的變調（後面是四聲、輕聲的「個」→ㄧˊ；其他 →ㄧˋ） */
var MW = {
  zhi: { t: "隻(ㄓ)", yi: "一(ㄧˋ)" },
  ge:  { t: "個(˙ㄍㄜ)", yi: "一(ㄧˊ)" },
  duo: { t: "朵(ㄉㄨㄛˇ)", yi: "一(ㄧˋ)" },
  ben: { t: "本(ㄅㄣˇ)", yi: "一(ㄧˋ)" },
  pian: { t: "片(ㄆㄧㄢˋ)", yi: "一(ㄧˊ)" },
  ke:  { t: "顆(ㄎㄜ)", yi: "一(ㄧˋ)" }
};
var NUM = ["", "", "兩(ㄌㄧㄤˇ)", "三(ㄙㄢ)", "四(ㄙˋ)", "五(ㄨˇ)"];      /* 1 用 MW 裡的 yi */
/* 認識量詞的圖卡 */
var MW_CARDS = [
  { e: "🐸", w: "一(ㄧˋ)隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)", m: "小(ㄒㄧㄠˇ)動(ㄉㄨㄥˋ)物(ㄨˋ)用(ㄩㄥˋ)「隻(ㄓ)」" },
  { e: "🧒", w: "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)", m: "人(ㄖㄣˊ)用(ㄩㄥˋ)「個(˙ㄍㄜ)」" },
  { e: "🌸", w: "一(ㄧˋ)朵(ㄉㄨㄛˇ)花(ㄏㄨㄚ)", m: "花(ㄏㄨㄚ)用(ㄩㄥˋ)「朵(ㄉㄨㄛˇ)」" },
  { e: "📕", w: "一(ㄧˋ)本(ㄅㄣˇ)書(ㄕㄨ)", m: "書(ㄕㄨ)用(ㄩㄥˋ)「本(ㄅㄣˇ)」" },
  { e: "🍎", w: "一(ㄧˋ)顆(ㄎㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", m: "圓(ㄩㄢˊ)圓(ㄩㄢˊ)的(˙ㄉㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)用(ㄩㄥˋ)「顆(ㄎㄜ)」" },
  { e: "🍃", w: "一(ㄧˊ)片(ㄆㄧㄢˋ)葉(ㄧㄝˋ)子(˙ㄗ)", m: "薄(ㄅㄛˊ)薄(ㄅㄛˊ)的(˙ㄉㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)用(ㄩㄥˋ)「片(ㄆㄧㄢˋ)」" },
  { e: "🍪", w: "一(ㄧˊ)片(ㄆㄧㄢˋ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)", m: "一(ㄧˊ)片(ㄆㄧㄢˋ)一(ㄧˊ)片(ㄆㄧㄢˋ)的(˙ㄉㄜ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)" }
];
/* 青蛙跳荷葉的題目：e 圖、t 東西、m 正確的量詞、no 可以當錯誤選項的量詞
   （有些東西兩種量詞都有人說，例如「一顆蘋果／一個蘋果」，那一種就不放進 no，免得有兩個答案） */
var THINGS = [
  { e: "🐸", t: "青(ㄑㄧㄥ)蛙(ㄨㄚ)", m: "zhi", no: ["duo", "ben", "ke", "pian"] },
  { e: "🐦", t: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", m: "zhi", no: ["duo", "ben", "ke", "pian"] },
  { e: "🐰", t: "兔(ㄊㄨˋ)子(˙ㄗ)", m: "zhi", no: ["duo", "ben", "ke", "pian"] },
  { e: "🐱", t: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", m: "zhi", no: ["duo", "ben", "ke", "pian"] },
  { e: "🧒", t: "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", m: "ge", no: ["zhi", "duo", "ben", "pian"] },
  { e: "🎒", t: "書(ㄕㄨ)包(ㄅㄠ)", m: "ge", no: ["zhi", "duo", "ben", "pian"] },
  { e: "🌸", t: "小(ㄒㄧㄠˇ)花(ㄏㄨㄚ)", m: "duo", no: ["zhi", "ben", "ke", "pian"] },
  { e: "☁️", t: "白(ㄅㄞˊ)雲(ㄩㄣˊ)", m: "duo", no: ["zhi", "ben", "ke", "pian"] },
  { e: "📕", t: "書(ㄕㄨ)", m: "ben", no: ["zhi", "duo", "ke", "pian"] },
  { e: "🍎", t: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", m: "ke", no: ["zhi", "duo", "ben", "pian"] },
  { e: "⚽", t: "皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)", m: "ke", no: ["zhi", "duo", "ben", "pian"] },
  { e: "⭐", t: "星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)", m: "ke", no: ["zhi", "duo", "ben", "pian"] },
  { e: "🍃", t: "葉(ㄧㄝˋ)子(˙ㄗ)", m: "pian", no: ["zhi", "duo", "ben", "ke"] },
  { e: "🍪", t: "餅(ㄅㄧㄥˇ)乾(ㄍㄢ)", m: "pian", no: ["zhi", "duo", "ben", "ke"] }
];
var FROG_N = 8;                                         /* 一次玩幾題 */
var FROG_INTRO = "看(ㄎㄢˋ)圖(ㄊㄨˊ)數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，點(ㄉㄧㄢˇ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)荷(ㄏㄜˊ)葉(ㄧㄝˋ)，青(ㄑㄧㄥ)蛙(ㄨㄚ)就(ㄐㄧㄡˋ)會(ㄏㄨㄟˋ)跳(ㄊㄧㄠˋ)過(ㄍㄨㄛˋ)去(ㄑㄩˋ)。";
var FROG_USE = "用(ㄩㄥˋ)";                               /* 「青蛙」用「隻」：三隻青蛙。 */

/* 小測驗 8 題（自己出的題目）。opts 第一個是正確答案，畫面上會洗牌。 */
var QUIZ = [
  { q: "大(ㄉㄚˋ)個(ㄍㄜˋ)子(˙ㄗ)和(ㄏㄢˋ)小(ㄒㄧㄠˇ)個(ㄍㄜˋ)子(˙ㄗ)在(ㄗㄞˋ)學(ㄒㄩㄝˊ)校(ㄒㄧㄠˋ)裡(ㄌㄧˇ)發(ㄈㄚ)現(ㄒㄧㄢˋ)了(˙ㄌㄜ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["青(ㄑㄧㄥ)蛙(ㄨㄚ)", "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", "兔(ㄊㄨˋ)子(˙ㄗ)"],
    tip: "他(ㄊㄚ)們(˙ㄇㄣ)發(ㄈㄚ)現(ㄒㄧㄢˋ)了(˙ㄌㄜ)青(ㄑㄧㄥ)蛙(ㄨㄚ)，好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)。" },
  { q: LISTEN_Q, say: "找到的找。是哪一個字？", bare: true, autoSay: true, zyHint: "ㄓㄠˇ",
    opts: ["找(ㄓㄠˇ)", "我(ㄨㄛˇ)", "拉(ㄌㄚ)"],
    tip: "找(ㄓㄠˇ)到(ㄉㄠˋ)的(˙ㄉㄜ)「找(ㄓㄠˇ)」。" },
  { q: "「拉(ㄌㄚ)」和(ㄏㄢˋ)「找(ㄓㄠˇ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
    opts: ["手(ㄕㄡˇ)", "人(ㄖㄣˊ)", "目(ㄇㄨˋ)"],
    tip: "拉(ㄌㄚ)和(ㄏㄢˋ)找(ㄓㄠˇ)都(ㄉㄡ)要(ㄧㄠˋ)用(ㄩㄥˋ)手(ㄕㄡˇ)，所(ㄙㄨㄛˇ)以(ㄧˇ)是(ㄕˋ)「手(ㄕㄡˇ)」部(ㄅㄨˋ)。" },
  { pic: "🐸🐸🐸", q: "三(ㄙㄢ)⬜青(ㄑㄧㄥ)蛙(ㄨㄚ)。⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？",
    say: "三，什麼，青蛙。空格裡要放哪一個字？",
    opts: ["隻(ㄓ)", "朵(ㄉㄨㄛˇ)", "本(ㄅㄣˇ)"],
    tip: "三(ㄙㄢ)隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)。" },
  { pic: "🐘🐭", q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)和(ㄏㄢˋ)「大(ㄉㄚˋ)」的(˙ㄉㄜ)意(ㄧˋ)思(˙ㄙ)相(ㄒㄧㄤ)反(ㄈㄢˇ)？",
    opts: ["小(ㄒㄧㄠˇ)", "人(ㄖㄣˊ)", "心(ㄒㄧㄣ)"],
    tip: "大(ㄉㄚˋ)象(ㄒㄧㄤˋ)很(ㄏㄣˇ)大(ㄉㄚˋ)，老(ㄌㄠˇ)鼠(ㄕㄨˇ)很(ㄏㄣˇ)小(ㄒㄧㄠˇ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)句(ㄐㄩˋ)子(˙ㄗ)是(ㄕˋ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)？",
    opts: ["青(ㄑㄧㄥ)蛙(ㄨㄚ)好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)。", "好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)青(ㄑㄧㄥ)蛙(ㄨㄚ)。", "開(ㄎㄞ)青(ㄑㄧㄥ)蛙(ㄨㄚ)好(ㄏㄠˇ)心(ㄒㄧㄣ)。"],
    tip: "先(ㄒㄧㄢ)說(ㄕㄨㄛ)誰(ㄕㄟˊ)，再(ㄗㄞˋ)說(ㄕㄨㄛ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)樣(ㄧㄤˋ)。" },
  { pic: "😄", q: "「開(ㄎㄞ)心(ㄒㄧㄣ)」是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)意(ㄧˋ)思(˙ㄙ)？",
    opts: ["很(ㄏㄣˇ)快(ㄎㄨㄞˋ)樂(ㄌㄜˋ)", "很(ㄏㄣˇ)生(ㄕㄥ)氣(ㄑㄧˋ)", "很(ㄏㄣˇ)想(ㄒㄧㄤˇ)睡(ㄕㄨㄟˋ)"] },
  { q: "一(ㄧˊ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)說(ㄕㄨㄛ)完(ㄨㄢˊ)了(˙ㄌㄜ)，後(ㄏㄡˋ)面(ㄇㄧㄢˋ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
    opts: ["。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "？ 問(ㄨㄣˋ)號(ㄏㄠˋ)"],
    tip: "話(ㄏㄨㄚˋ)說(ㄕㄨㄛ)完(ㄨㄢˊ)了(˙ㄌㄜ)，用(ㄩㄥˋ)句(ㄐㄩˋ)號(ㄏㄠˋ)。" }
,
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)有(ㄧㄡˇ)「ㄨㄚ」的(˙ㄉㄜ)音(ㄧㄣ)？", opts: [
  "蛙(ㄨㄚ)",
  "青(ㄑㄧㄥ)",
  "開(ㄎㄞ)"
], tip: "青(ㄑㄧㄥ)蛙(ㄨㄚ)的(˙ㄉㄜ)「蛙(ㄨㄚ)」。" },
  { q: "「兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)」的(˙ㄉㄜ)「兩(ㄌㄧㄤˇ)」是(ㄕˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)聲(ㄕㄥ)？", opts: [
  "第(ㄉㄧˋ)三(ㄙㄢ)聲(ㄕㄥ)",
  "第(ㄉㄧˋ)四(ㄙˋ)聲(ㄕㄥ)",
  "第(ㄉㄧˋ)二(ㄦˋ)聲(ㄕㄥ)"
], tip: "兩(ㄌㄧㄤˇ)是(ㄕˋ)三(ㄙㄢ)聲(ㄕㄥ)。" }
];

/* cross C1–C6 */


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
var ZY_ALT = {
  子: [
    "ㄗˇ",
    "ㄗˋ"
  ],
  小: [
    "ㄒㄧㄠ",
    "ㄒㄧㄠˋ"
  ],
  課: [
    "ㄎㄜ",
    "ㄎㄜˊ"
  ],
  兩: [
    "ㄌㄧㄤ",
    "ㄌㄧㄤˋ"
  ],
  人: [
    "ㄖㄣ",
    "ㄖㄣˋ"
  ],
  拉: [
    "ㄌㄚˊ",
    "ㄌㄚˋ"
  ],
  看: [
    "ㄎㄢ",
    "ㄎㄢˇ"
  ],
  找: [
    "ㄓㄠ",
    "ㄓㄠˋ"
  ],
  隻: [
    "ㄓˊ",
    "ㄓˋ"
  ],
  青: [
    "ㄑㄧㄥˊ",
    "ㄑㄧㄥˋ"
  ],
  蛙: [
    "ㄨㄚˊ",
    "ㄨㄚˋ"
  ],
  開: [
    "ㄎㄞˊ",
    "ㄎㄞˋ"
  ],
  心: [
    "ㄒㄧㄣˊ",
    "ㄒㄧㄣˋ"
  ]
};
var FIX_ROUNDS = [
  { parts: ["哥(ㄍㄜ)哥(˙ㄍㄜ)", "和(ㄏㄢˋ)", "我(ㄨㄛˇ)", "找(ㄓㄠˇ)", "拉(ㄌㄚ)", "手(ㄕㄡˇ)"], wrong: 3, opts: ["手(ㄕㄡˇ)", "找(ㄓㄠˇ)", "課(ㄎㄜˋ)"] },
  { parts: ["他(ㄊㄚ)", "在(ㄗㄞˋ)", "草(ㄘㄠˇ)", "叢(ㄘㄨㄥˊ)", "我(ㄨㄛˇ)", "青(ㄑㄧㄥ)蛙(ㄨㄚ)"], wrong: 4, opts: ["找(ㄓㄠˇ)", "我(ㄨㄛˇ)", "拉(ㄌㄚ)"] },
  { parts: ["妹(ㄇㄟˋ)妹(˙ㄇㄟ)", "看(ㄎㄢˋ)", "到(ㄉㄠˋ)", "一(ㄧˋ)", "隻(ㄓ)", "少(ㄕㄠˇ)", "青(ㄑㄧㄥ)蛙(ㄨㄚ)"], wrong: 5, opts: ["小(ㄒㄧㄠˇ)", "少(ㄕㄠˇ)", "子(˙ㄗ)"] },
  { parts: ["兩(ㄌㄧㄤˇ)", "個(˙ㄍㄜ)", "入(ㄖㄨˋ)", "一(ㄧˋ)", "起(ㄑㄧˇ)", "上(ㄕㄤˋ)", "課(ㄎㄜˋ)"], wrong: 2, opts: ["人(ㄖㄣˊ)", "入(ㄖㄨˋ)", "大(ㄉㄚˋ)"] },
  { parts: ["我(ㄨㄛˇ)", "到(ㄉㄠˋ)", "青(ㄑㄧㄥ)", "蛙(ㄨㄚ)", "，", "好(ㄏㄠˇ)", "開(ㄎㄞ)", "心(ㄒㄧㄣ)"], wrong: 1, opts: ["找(ㄓㄠˇ)", "到(ㄉㄠˋ)", "拉(ㄌㄚ)"] }
];
var FILL_DATA = { pool: [
  "青(ㄑㄧㄥ)蛙(ㄨㄚ)",
  "手(ㄕㄡˇ)拉(ㄌㄚ)手(ㄕㄡˇ)",
  "開(ㄎㄞ)心(ㄒㄧㄣ)",
  "上(ㄕㄤˋ)課(ㄎㄜˋ)",
  "找(ㄓㄠˇ)到(ㄉㄠˋ)",
  "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)"
], lines: [
  { chunks: ["找(ㄓㄠˇ)青(ㄑㄧㄥ)蛙(ㄨㄚ)時(ㄕˊ)，", "他(ㄊㄚ)們(˙ㄇㄣ)", null], ans: [1] },
  { chunks: ["找(ㄓㄠˇ)到(ㄉㄠˋ)", null, "，", "好(ㄏㄠˇ)", "開(ㄎㄞ)心(ㄒㄧㄣ)"], ans: [0] },
  { chunks: ["在(ㄗㄞˋ)草(ㄘㄠˇ)叢(ㄘㄨㄥˊ)", null, "一(ㄧˋ)隻(ㄓ)", "青(ㄑㄧㄥ)蛙(ㄨㄚ)"], ans: [4] },
  { chunks: ["鈴(ㄌㄧㄥˊ)聲(ㄕㄥ)響(ㄒㄧㄤˇ)了(˙ㄌㄜ)，", "要(ㄧㄠˋ)", null], ans: [3] },
  { chunks: ["看(ㄎㄢˋ)到(ㄉㄠˋ)青(ㄑㄧㄥ)蛙(ㄨㄚ)，", "哥(ㄍㄜ)哥(˙ㄍㄜ)和(ㄏㄢˋ)我(ㄨㄛˇ)", "好(ㄏㄠˇ)", null], ans: [2] }
] };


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
    { id: "punc", name: "標(ㄅㄧㄠ)點(ㄉㄧㄢˇ)練(ㄌㄧㄢˋ)習(ㄒㄧˊ)" },
    { id: "frog", name: "青(ㄑㄧㄥ)蛙(ㄨㄚ)跳(ㄊㄧㄠˋ)荷(ㄏㄜˊ)葉(ㄧㄝˋ)" },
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
  tabs.setDone("p-sent", page.isDone("order") && page.isDone("fix") && page.isDone("punc"));
  tabs.setDone("p-frog", page.isDone("frog"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
/* 圖＋語詞＋說明的大卡（按了會念） */
function picCards(list) {
  return list.map(function (x) {
    return '<button type="button" class="g1-pic" data-say="' + G1.esc(G1.plain(x.w + "。" + x.m)) + '"><span class="g1-emo">' + x.e + "</span><span>" + G1.zy(x.w) + "</span><small>" + G1.zy(x.m) + "</small></button>";
  }).join("");
}
function chip(w) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(w)) + '">' + G1.zy(w) + "</button>"; }

/* ---------------- 生字 ---------------- */
var cards = G1.charCards({ grid: "charGrid", card: "charCard", pad: "charPad", chars: CHARS, page: page, onChange: marks });
G1.quiz("listenBox", function () {
  return G1.pick(LISTEN, 6).map(function (x) {
    return { q: LISTEN_Q, say: x.say + "。是哪一個字？", bare: true, zyHint: x.zy, opts: x.opts, tip: x.tip };
  });
}, { page: page, id: "listen", autoSay: true, onDone: marks,
     intro: "按(ㄢˋ) 🔊 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });

G1.quiz("zyPickBox", function () { return G1.pick(CHARS, 7).map(function (ch) {
    return { char: ch.c, q: ZY_PICK_Q, zyOnly: true, say: ch.c + "。要念哪一個？", opts: zyOpts(ch.zy, ZY_ALT[ch.c]),
      tip: "「" + ch.c + "(" + ch.zy + ")」念(ㄋㄧㄢˋ)「" + ch.zy + "」。" };
  }); }, { page: page, id: "zyPick", onDone: marks,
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
G1.fillGame("fillBox", FILL_DATA, { page: page, id: "fill", onDone: marks,
  intro: "點(ㄉㄧㄢˇ)語(ㄩˇ)詞(ㄘˊ)，把(ㄅㄚˇ)句(ㄐㄩˋ)子(˙ㄗ)空(ㄎㄨㄥˋ)格(ㄍㄜˇ)填(ㄊㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)。" });
G1.fixGame("fixBox", FIX_ROUNDS, { page: page, id: "fix", onDone: marks,
  intro: "句(ㄐㄩˋ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)寫(ㄒㄧㄝˇ)錯(ㄘㄨㄛˋ)了(˙ㄌㄜ)，先(ㄒㄧㄢ)點(ㄉㄧㄢˇ)它(ㄊㄚ)，再(ㄗㄞˋ)選(ㄒㄩㄢˇ)正(ㄓㄥˋ)確(ㄑㄩㄝˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });
G1.quiz("puncBox", [
  { q: "你(ㄋㄧˇ)喜(ㄒㄧˇ)歡(ㄏㄨㄢ)青(ㄑㄧㄥ)蛙(ㄨㄚ)嗎(˙ㄇㄚ)⬜", opts: ["？ 問(ㄨㄣˋ)號(ㄏㄠˋ)", "。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "！ 驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)"], tip: "有(ㄧㄡˇ)「嗎(˙ㄇㄚ)」是(ㄕˋ)問(ㄨㄣˋ)句(ㄐㄩˋ)，用(ㄩㄥˋ)問(ㄨㄣˋ)號(ㄏㄠˋ)。" },
  { q: "哇(ㄨㄚ)！好(ㄏㄠˇ)多(ㄉㄨㄛ)青(ㄑㄧㄥ)蛙(ㄨㄚ)⬜", opts: ["！ 驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)", "。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "？ 問(ㄨㄣˋ)號(ㄏㄠˋ)"], tip: "「哇(ㄨㄚ)」表(ㄅㄧㄠˇ)示(ㄕˋ)驚(ㄐㄧㄥ)喜(ㄒㄧˇ)，用(ㄩㄥˋ)驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)。" },
  { q: "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)手(ㄕㄡˇ)拉(ㄌㄚ)手(ㄕㄡˇ)⬜", opts: ["。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "？ 問(ㄨㄣˋ)號(ㄏㄠˋ)", "！ 驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)"], tip: "一(ㄧˊ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)說(ㄕㄨㄛ)完(ㄨㄢˊ)用(ㄩㄥˋ)句(ㄐㄩˋ)號(ㄏㄠˋ)。" },
  { q: "你(ㄋㄧˇ)看(ㄎㄢˋ)到(ㄉㄠˋ)幾(ㄐㄧˇ)隻(ㄓ)青(ㄑㄧㄥ)蛙(ㄨㄚ)⬜", opts: ["？ 問(ㄨㄣˋ)號(ㄏㄠˋ)", "。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "！ 驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)"], tip: "這(ㄓㄜˋ)是(ㄕˋ)問(ㄨㄣˋ)句(ㄐㄩˋ)，用(ㄩㄥˋ)問(ㄨㄣˋ)號(ㄏㄠˋ)。" },
  { q: "好(ㄏㄠˇ)開(ㄎㄞ)心(ㄒㄧㄣ)⬜", opts: ["！ 驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)", "。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "？ 問(ㄨㄣˋ)號(ㄏㄠˋ)"], tip: "感(ㄍㄢˇ)嘆(ㄊㄢˋ)的(˙ㄉㄜ)話(ㄏㄨㄚˋ)用(ㄩㄥˋ)驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)。" },
  { q: "我(ㄨㄛˇ)喜(ㄒㄧˇ)歡(ㄏㄨㄢ)青(ㄑㄧㄥ)蛙(ㄨㄚ)⬜哥(ㄍㄜ)哥(˙ㄍㄜ)也(ㄧㄝˇ)喜(ㄒㄧˇ)歡(ㄏㄨㄢ)。", opts: ["， 逗(ㄉㄡˋ)號(ㄏㄠˋ)", "。 句(ㄐㄩˋ)號(ㄏㄠˋ)", "？ 問(ㄨㄣˋ)號(ㄏㄠˋ)", "！ 驚(ㄐㄧㄥ)嘆(ㄊㄢˋ)號(ㄏㄠˋ)"], tip: "話(ㄏㄨㄚˋ)還(ㄏㄞˊ)沒(ㄇㄟˊ)說(ㄕㄨㄛ)完(ㄨㄢˊ)，中(ㄓㄨㄥ)間(ㄐㄧㄢ)用(ㄩㄥˋ)逗(ㄉㄡˋ)號(ㄏㄠˋ)。" }
], { page: page, id: "punc", onDone: marks, intro: "看(ㄎㄢˋ)句(ㄐㄩˋ)子(˙ㄗ)的(˙ㄉㄜ)意(ㄧˋ)思(˙ㄙ)，選(ㄒㄩㄢˇ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)標(ㄅㄧㄠ)點(ㄉㄧㄢˇ)。" });


/* ---------------- 語詞 ---------------- */
$("keyWords").innerHTML = picCards(KEY_WORDS);
G1.quiz("picBox", function () {
  return G1.pick(PIC_WORDS, 6).map(function (x) { return { pic: x.pic, q: PIC_Q, opts: x.opts }; });      /* 每次抽 6 題 */
}, { page: page, id: "picword", onDone: marks });
$("cmpBox").innerHTML = CMP.map(function (g) {
  return '<div><div class="l4-cmpc">' + G1.zy(g.c) + "</div>" + g.words.map(chip).join("") + "</div>";
}).join("");

/* ---------------- 句子 ---------------- */
$("patEg").innerHTML = PAT_EG.map(function (s) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(s)) + '">🔊 ' + G1.zy(s) + "</button>"; }).join("");
G1.order("orderBox", ORDER, { page: page, id: "order", labels: ORDER_LABELS, onDone: marks });
$("alikeBox").innerHTML = ALIKE.map(function (g) { return '<div class="g1-chips">' + g.list.map(chip).join("") + "</div>"; }).join("");

/* ---------------- 量詞：青蛙跳荷葉（這一課才有） ----------------
   畫面：上面是幾個一樣的東西（例如三隻青蛙的圖）和「三 ❓ 青蛙」，下面的池塘有三片荷葉，每片寫一個量詞。
   點對：青蛙從石頭跳到那片荷葉上，得 1 顆星。
   點錯：不扣分，馬上顯示並念出正確的說法，正確的荷葉會亮起來；再點它，青蛙一樣會跳過去（這一題不給星）。 */
$("mwCards").innerHTML = picCards(MW_CARDS);
(function frogGame() {
  var box = $("frogBox"), seq, i, right, cur, missed, done;
  function phrase(q, blank) {       /* 「三隻青蛙」；blank=true 的時候量詞那一格先空著 */
    var m = MW[q.th.m];
    return (q.n === 1 ? m.yi : NUM[q.n]) + (blank ? "" : m.t) + q.th.t;
  }
  function makeSeq() {
    var byM = {}, first = [], rest;
    THINGS.forEach(function (t) { (byM[t.m] = byM[t.m] || []).push(t); });
    Object.keys(byM).forEach(function (k) { first.push(G1.pick(byM[k], 1)[0]); });          /* 每一種量詞至少出一題 */
    rest = G1.shuffle(THINGS.filter(function (t) { return first.indexOf(t) < 0; })).slice(0, Math.max(0, FROG_N - first.length));
    return G1.shuffle(first.concat(rest)).map(function (t) {
      var opts = G1.shuffle([t.m].concat(G1.pick(t.no, 2)));
      return { th: t, n: 1 + Math.floor(Math.random() * 5), opts: opts, ok: null };
    });
  }
  function intro() {
    box.innerHTML = '<div class="g1-qt" style="text-align:center">' + G1.zy(FROG_INTRO) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="frogStart">' + G1.zy(G1.T.start) + "</button></div>";
    $("frogStart").addEventListener("click", begin);
  }
  function begin() { seq = makeSeq(); i = 0; right = 0; draw(); }
  function askText() { var m = MW[cur.th.m]; return G1.plain(cur.n === 1 ? m.yi : NUM[cur.n]) + "，什麼，" + G1.plain(cur.th.t) + "？"; }
  function draw() {
    cur = seq[i]; missed = false; done = false;
    var m = MW[cur.th.m], things = "", k;
    for (k = 0; k < cur.n; k++) things += cur.th.e;
    box.innerHTML = G1.progHTML(seq, i) +
      '<div class="frog-things" data-nozy aria-hidden="true">' + things + "</div>" +
      '<div class="frog-ask"><div class="frog-phrase"><span>' + G1.zy(cur.n === 1 ? m.yi : NUM[cur.n]) + '</span><span class="frog-blank">❓</span><span>' + G1.zy(cur.th.t) + "</span></div>" +
      '<button type="button" class="g1-say frog-say" aria-label="念題目">🔊</button></div>' +
      '<div class="frog-pond"><div class="frog-pads">' + cur.opts.map(function (o) {
        return '<button type="button" class="frog-pad" data-m="' + o + '" aria-label="' + G1.esc(G1.plain(MW[o].t)) + '">' + G1.zy(MW[o].t) + "</button>";
      }).join("") + '</div><div class="frog-rock"></div><div class="frog-me" aria-hidden="true"><span>🐸</span></div></div>' +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(i < seq.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    var me = box.querySelector(".frog-me");
    me.style.left = "50%"; me.style.top = "calc(100% - 64px)";           /* 青蛙先坐在下面的石頭上 */
    box.querySelector(".frog-say").addEventListener("click", function () { G1.say(done ? phrase(cur) : askText()); });
    G1.each(box.querySelectorAll(".frog-pad"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
    G1.say(askText());
  }
  function jump(b) {                /* 青蛙跳到荷葉 b 的上緣 */
    var me = box.querySelector(".frog-me");
    me.classList.remove("hop"); void me.offsetWidth; me.classList.add("hop");
    me.style.left = (b.offsetLeft + b.offsetWidth / 2) + "px";
    me.style.top = (b.offsetTop + 10) + "px";
  }
  function tap(b) {
    if (done) return;
    var m = b.getAttribute("data-m"), fb = box.querySelector(".g1-fb"), full = phrase(cur);
    if (m === cur.th.m) {
      done = true;
      G1.each(box.querySelectorAll(".frog-pad"), function (x) { x.disabled = true; if (x !== b) x.classList.add("dim"); });
      b.classList.remove("glow"); b.classList.add("hit");
      jump(b);
      var blank = box.querySelector(".frog-blank");
      blank.innerHTML = G1.zy(MW[m].t); blank.classList.add("ok");
      G1.beep(true);
      cur.ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      G1.fb(fb, "good", "✅ " + full + "。");
      G1.say(full);
      box.querySelector(".g1-next").classList.remove("g1-hidden");
    } else {
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      box.querySelector('.frog-pad[data-m="' + cur.th.m + '"]').classList.add("glow");      /* 正確的荷葉亮起來 */
      G1.fb(fb, "try", "💡 " + cur.th.t + FROG_USE + "「" + MW[cur.th.m].t + "」：" + full + "。");
      G1.say(full);
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("frog", right, seq.length);
    G1.finishPanel(box, right, seq.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 小測驗 ---------------- */
G1.quiz("quizBox", QUIZ, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, {
  marks: REC.marks, acts: REC.acts,
  onClear: function () { cards.redraw(); marks(); }
});
marks();
})();
