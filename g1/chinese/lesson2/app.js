/* ======================================================================
   一年級國語 第二課〈這是誰的〉（康軒版一上）── 這一課的資料和遊戲
   共用的功能（注音、念出來、描寫板、選擇題、排句子、紀錄）都在 ../../g1.js。
   做法和第一課一樣；「誰的」那一段（這是誰的／我的你的他的／分一分）是這一課才有的遊戲。

   資料來源：生字的注音、部首、筆畫、語詞是照課本／自修的生字表列的；
   說明、例句、題目都是自己寫的（不照抄自修）。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$;
var PAGE_ID = "chinese-l2";                 /* 紀錄存在 localStorage 的 g1:page:chinese-l2 */
var page = G1.page(PAGE_ID);

/* ---------------- 資料 ---------------- */

/* 生字 11 個：c 字、zy 注音、bs 部首、tot 總筆畫、words 語詞、tip 小提醒（自己寫的）、note 給大人看的小字
   （bsN 部首筆畫、ex 部首以外的筆畫：畫面上沒有用到，留著給以後的題目用） */
var CHARS = [
  { c: "這", zy: "ㄓㄜˋ", bs: "辵(ㄔㄨㄛˋ)", bsN: 7, ex: 7, tot: 11,
    words: ["這(ㄓㄜˋ)裡(ㄌㄧˇ)", "這(ㄓㄜˋ)個(˙ㄍㄜ)"],
    tip: "很(ㄏㄣˇ)近(ㄐㄧㄣˋ)的(˙ㄉㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)，說(ㄕㄨㄛ)「這(ㄓㄜˋ)個(˙ㄍㄜ)」。",
    note: "給大人：「辵」當部首時寫成「辶」；部首筆畫算 7 畫是用本字「辵」算的，整個字是 11 畫。" },
  { c: "是", zy: "ㄕˋ", bs: "日(ㄖˋ)", bsN: 4, ex: 5, tot: 9,
    words: ["不(ㄅㄨˊ)是(ㄕˋ)", "但(ㄉㄢˋ)是(ㄕˋ)"],
    tip: "「是(ㄕˋ)」的(˙ㄉㄜ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)是(ㄕˋ)「日(ㄖˋ)」。" },
  { c: "誰", zy: "ㄕㄟˊ", bs: "言(ㄧㄢˊ)", bsN: 7, ex: 8, tot: 15,
    words: ["是(ㄕˋ)誰(ㄕㄟˊ)", "誰(ㄕㄟˊ)的(˙ㄉㄜ)"],
    tip: "不(ㄅㄨˋ)知(ㄓ)道(ㄉㄠˋ)是(ㄕˋ)哪(ㄋㄚˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)，就(ㄐㄧㄡˋ)問(ㄨㄣˋ)「是(ㄕˋ)誰(ㄕㄟˊ)？」" },
  { c: "的", zy: "˙ㄉㄜ", bs: "白(ㄅㄞˊ)", bsN: 5, ex: 3, tot: 8,
    words: ["我(ㄨㄛˇ)的(˙ㄉㄜ)", "你(ㄋㄧˇ)的(˙ㄉㄜ)"],
    tip: "「的(˙ㄉㄜ)」要(ㄧㄠˋ)念(ㄋㄧㄢˋ)得(˙ㄉㄜ)輕(ㄑㄧㄥ)輕(ㄑㄧㄥ)的(˙ㄉㄜ)、短(ㄉㄨㄢˇ)短(ㄉㄨㄢˇ)的(˙ㄉㄜ)。" },
  { c: "我", zy: "ㄨㄛˇ", bs: "戈(ㄍㄜ)", bsN: 4, ex: 3, tot: 7,
    words: ["我(ㄨㄛˇ)們(˙ㄇㄣ)", "自(ㄗˋ)我(ㄨㄛˇ)"] },
  { c: "分", zy: "ㄈㄣ", bs: "刀(ㄉㄠ)", bsN: 2, ex: 2, tot: 4,
    words: ["分(ㄈㄣ)配(ㄆㄟˋ)", "平(ㄆㄧㄥˊ)分(ㄈㄣ)"],
    tip: "用(ㄩㄥˋ)刀(ㄉㄠ)子(˙ㄗ)切(ㄑㄧㄝ)開(ㄎㄞ)，就(ㄐㄧㄡˋ)可(ㄎㄜˇ)以(ㄧˇ)「分(ㄈㄣ)」，所(ㄙㄨㄛˇ)以(ㄧˇ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)是(ㄕˋ)「刀(ㄉㄠ)」。" },
  { c: "好", zy: "ㄏㄠˇ", bs: "女(ㄋㄩˇ)", bsN: 3, ex: 3, tot: 6,
    words: ["穿(ㄔㄨㄢ)好(ㄏㄠˇ)衣(ㄧ)服(ㄈㄨˊ)"],
    tip: "「分(ㄈㄣ)好(ㄏㄠˇ)了(˙ㄌㄜ)」是(ㄕˋ)說(ㄕㄨㄛ)：分(ㄈㄣ)完(ㄨㄢˊ)了(˙ㄌㄜ)。" },
  { c: "了", zy: "˙ㄌㄜ", bs: "亅(ㄐㄩㄝˊ)", bsN: 1, ex: 1, tot: 2,
    words: ["快(ㄎㄨㄞˋ)了(˙ㄌㄜ)", "好(ㄏㄠˇ)了(˙ㄌㄜ)"],
    tip: "「了(˙ㄌㄜ)」只(ㄓˇ)有(ㄧㄡˇ)兩(ㄌㄧㄤˇ)畫(ㄏㄨㄚˋ)，也(ㄧㄝˇ)要(ㄧㄠˋ)念(ㄋㄧㄢˋ)得(˙ㄉㄜ)輕(ㄑㄧㄥ)輕(ㄑㄧㄥ)的(˙ㄉㄜ)。" },
  { c: "啊", zy: "ㄚ", bs: "口(ㄎㄡˇ)", bsN: 3, ex: 8, tot: 11,
    words: ["啊(ㄚ)！真(ㄓㄣ)美(ㄇㄟˇ)呀(˙ㄧㄚ)！"],
    tip: "嚇(ㄒㄧㄚˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)的(˙ㄉㄜ)時(ㄕˊ)候(ㄏㄡˋ)，嘴(ㄗㄨㄟˇ)巴(˙ㄅㄚ)張(ㄓㄤ)開(ㄎㄞ)說(ㄕㄨㄛ)「啊(ㄚ)！」，所(ㄙㄨㄛˇ)以(ㄧˇ)有(ㄧㄡˇ)「口(ㄎㄡˇ)」。" },
  { c: "多", zy: "ㄉㄨㄛ", bs: "夕(ㄒㄧˋ)", bsN: 3, ex: 3, tot: 6,
    words: ["多(ㄉㄨㄛ)少(ㄕㄠˇ)", "許(ㄒㄩˇ)多(ㄉㄨㄛ)"],
    tip: "「多(ㄉㄨㄛ)」是(ㄕˋ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)一(ㄧˊ)個(˙ㄍㄜ)「夕(ㄒㄧˋ)」，下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)也(ㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)「夕(ㄒㄧˋ)」。" },
  { c: "個", zy: "˙ㄍㄜ", bs: "人(ㄖㄣˊ)", bsN: 2, ex: 8, tot: 10,
    words: ["這(ㄓㄜˋ)個(˙ㄍㄜ)", "某(ㄇㄡˇ)個(˙ㄍㄜ)"],
    tip: "「一(ㄧˊ)個(˙ㄍㄜ)、這(ㄓㄜˋ)個(˙ㄍㄜ)」的(˙ㄉㄜ)「個(˙ㄍㄜ)」，要(ㄧㄠˋ)念(ㄋㄧㄢˋ)得(˙ㄉㄜ)輕(ㄑㄧㄥ)輕(ㄑㄧㄥ)的(˙ㄉㄜ)。",
    note: "給大人：課本生字表的注音印的是（ㄍㄜˋ）；課文和這裡的語詞都念輕聲 ˙ㄍㄜ，「個人、個子」才念 ㄍㄜˋ。「人」當部首寫在左邊時，寫成「亻」。" }
];

/* 聽音選字：say 是念出來的提示，opts 第一個是正確答案，另外兩個是長得像或這一課的其他字 */
var LISTEN = [
  { say: "這裡的這", zy: "ㄓㄜˋ", opts: ["這(ㄓㄜˋ)", "誰(ㄕㄟˊ)", "道(ㄉㄠˋ)"], tip: "這(ㄓㄜˋ)裡(ㄌㄧˇ)的(˙ㄉㄜ)「這(ㄓㄜˋ)」。" },
  { say: "不是的是", zy: "ㄕˋ", opts: ["是(ㄕˋ)", "最(ㄗㄨㄟˋ)", "日(ㄖˋ)"], tip: "不(ㄅㄨˊ)是(ㄕˋ)的(˙ㄉㄜ)「是(ㄕˋ)」。" },
  { say: "是誰的誰", zy: "ㄕㄟˊ", opts: ["誰(ㄕㄟˊ)", "這(ㄓㄜˋ)", "說(ㄕㄨㄛ)"], tip: "是(ㄕˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)「誰(ㄕㄟˊ)」。" },
  { say: "你的、我的，最後面的那個字，的", zy: "˙ㄉㄜ", opts: ["的(˙ㄉㄜ)", "拍(ㄆㄞ)", "白(ㄅㄞˊ)"], tip: "我(ㄨㄛˇ)的(˙ㄉㄜ)、你(ㄋㄧˇ)的(˙ㄉㄜ)，後(ㄏㄡˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)「的(˙ㄉㄜ)」。" },
  { say: "我們的我", zy: "ㄨㄛˇ", opts: ["我(ㄨㄛˇ)", "找(ㄓㄠˇ)", "你(ㄋㄧˇ)"], tip: "我(ㄨㄛˇ)們(˙ㄇㄣ)的(˙ㄉㄜ)「我(ㄨㄛˇ)」。" },
  { say: "平分的分", zy: "ㄈㄣ", opts: ["分(ㄈㄣ)", "八(ㄅㄚ)", "多(ㄉㄨㄛ)"], tip: "平(ㄆㄧㄥˊ)分(ㄈㄣ)的(˙ㄉㄜ)「分(ㄈㄣ)」。" },
  { say: "好朋友的好", zy: "ㄏㄠˇ", opts: ["好(ㄏㄠˇ)", "她(ㄊㄚ)", "了(˙ㄌㄜ)"], tip: "好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)的(˙ㄉㄜ)「好(ㄏㄠˇ)」。" },
  { say: "好了的了", zy: "˙ㄌㄜ", opts: ["了(˙ㄌㄜ)", "子(ㄗˇ)", "好(ㄏㄠˇ)"], tip: "好(ㄏㄠˇ)了(˙ㄌㄜ)的(˙ㄉㄜ)「了(˙ㄌㄜ)」。" },
  { say: "啊！真美呀！最前面的那個字，啊", zy: "ㄚ", opts: ["啊(ㄚ)", "可(ㄎㄜˇ)", "口(ㄎㄡˇ)"], tip: "「啊(ㄚ)！真(ㄓㄣ)美(ㄇㄟˇ)呀(˙ㄧㄚ)！」的(˙ㄉㄜ)「啊(ㄚ)」。" },
  { say: "多少的多", zy: "ㄉㄨㄛ", opts: ["多(ㄉㄨㄛ)", "名(ㄇㄧㄥˊ)", "分(ㄈㄣ)"], tip: "多(ㄉㄨㄛ)少(ㄕㄠˇ)的(˙ㄉㄜ)「多(ㄉㄨㄛ)」。" },
  { say: "一個的個", zy: "˙ㄍㄜ", opts: ["個(˙ㄍㄜ)", "們(˙ㄇㄣ)", "他(ㄊㄚ)"], tip: "一(ㄧˊ)個(˙ㄍㄜ)的(˙ㄉㄜ)「個(˙ㄍㄜ)」。" }
];
var LISTEN_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";

/* 語詞小卡（圖＋語詞＋一句自己寫的說明） */
var CANDY = '<span class="many">🍬🍬🍬🍬<br>🍬🍬🍬🍬</span>';
var WORDS = [
  { e: "🍎", w: "一(ㄧˊ)個(˙ㄍㄜ)", m: "只(ㄓˇ)有(ㄧㄡˇ)一(ㄧˊ)個(˙ㄍㄜ)" },
  { e: CANDY, w: "許(ㄒㄩˇ)多(ㄉㄨㄛ)", m: "很(ㄏㄣˇ)多(ㄉㄨㄛ)很(ㄏㄣˇ)多(ㄉㄨㄛ)" },
  { e: "⚖️", w: "平(ㄆㄧㄥˊ)分(ㄈㄣ)", m: "每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)" },
  { e: "🚪", w: "是(ㄕˋ)誰(ㄕㄟˊ)", m: "想(ㄒㄧㄤˇ)知(ㄓ)道(ㄉㄠˋ)是(ㄕˋ)哪(ㄋㄚˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)" },
  { e: "📍", w: "這(ㄓㄜˋ)裡(ㄌㄧˇ)", m: "離(ㄌㄧˊ)我(ㄨㄛˇ)很(ㄏㄣˇ)近(ㄐㄧㄣˋ)的(˙ㄉㄜ)地(ㄉㄧˋ)方(ㄈㄤ)" },
  { e: "👕", w: "穿(ㄔㄨㄢ)好(ㄏㄠˇ)衣(ㄧ)服(ㄈㄨˊ)", m: "衣(ㄧ)服(ㄈㄨˊ)穿(ㄔㄨㄢ)在(ㄗㄞˋ)身(ㄕㄣ)上(ㄕㄤˋ)了(˙ㄌㄜ)" }
];

/* 看圖選語詞：opts 第一個是正確答案；沒有寫 q 的就用 PIC_Q */
var PIC_Q = "這(ㄓㄜˋ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？";
var PIC_WORDS = [
  { pic: "🍎", opts: ["一(ㄧˊ)個(˙ㄍㄜ)", "三(ㄙㄢ)個(˙ㄍㄜ)", "許(ㄒㄩˇ)多(ㄉㄨㄛ)"] },
  { pic: "🍎🍎🍎", opts: ["三(ㄙㄢ)個(˙ㄍㄜ)", "一(ㄧˊ)個(˙ㄍㄜ)", "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)"] },
  { pic: CANDY, opts: ["許(ㄒㄩˇ)多(ㄉㄨㄛ)", "一(ㄧˊ)個(˙ㄍㄜ)", "是(ㄕˋ)誰(ㄕㄟˊ)"] },
  { pic: '<span class="many">🧒🍪🍪　👧🍪🍪</span>', q: "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)的(˙ㄉㄜ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？",
    opts: ["平(ㄆㄧㄥˊ)分(ㄈㄣ)", "許(ㄒㄩˇ)多(ㄉㄨㄛ)", "但(ㄉㄢˋ)是(ㄕˋ)"] },
  { pic: "🚪👂", q: "有(ㄧㄡˇ)人(ㄖㄣˊ)敲(ㄑㄧㄠ)門(ㄇㄣˊ)，你(ㄋㄧˇ)會(ㄏㄨㄟˋ)問(ㄨㄣˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["是(ㄕˋ)誰(ㄕㄟˊ)？", "多(ㄉㄨㄛ)少(ㄕㄠˇ)？", "好(ㄏㄠˇ)了(˙ㄌㄜ)！"] },
  { pic: "🧢❓", q: "不(ㄅㄨˋ)知(ㄓ)道(ㄉㄠˋ)帽(ㄇㄠˋ)子(˙ㄗ)是(ㄕˋ)哪(ㄋㄚˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)的(˙ㄉㄜ)，你(ㄋㄧˇ)會(ㄏㄨㄟˋ)問(ㄨㄣˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["這(ㄓㄜˋ)是(ㄕˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)？", "這(ㄓㄜˋ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)。", "分(ㄈㄣ)好(ㄏㄠˇ)了(˙ㄌㄜ)。"] },
  { pic: '<span class="many">🍰 ➜ 🧒👧👦</span>', q: "把(ㄅㄚˇ)東(ㄉㄨㄥ)西(˙ㄒㄧ)分(ㄈㄣ)給(ㄍㄟˇ)大(ㄉㄚˋ)家(ㄐㄧㄚ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？",
    opts: ["分(ㄈㄣ)配(ㄆㄟˋ)", "自(ㄗˋ)我(ㄨㄛˇ)", "這(ㄓㄜˋ)裡(ㄌㄧˇ)"] }
];

/* 「我的、你的、他的」＋人或東西 */
var DE_WORDS = [
  "🧢 我(ㄨㄛˇ)的(˙ㄉㄜ)帽(ㄇㄠˋ)子(˙ㄗ)", "📕 你(ㄋㄧˇ)的(˙ㄉㄜ)書(ㄕㄨ)", "🚲 他(ㄊㄚ)的(˙ㄉㄜ)腳(ㄐㄧㄠˇ)踏(ㄊㄚˋ)車(ㄔㄜ)",
  "👦 我(ㄨㄛˇ)的(˙ㄉㄜ)哥(ㄍㄜ)哥(˙ㄍㄜ)", "👧 你(ㄋㄧˇ)的(˙ㄉㄜ)妹(ㄇㄟˋ)妹(˙ㄇㄟ)", "👴 他(ㄊㄚ)的(˙ㄉㄜ)爺(ㄧㄝˊ)爺(˙ㄧㄝ)"
];

/* 句型「……是……」：例句和排句子的題目（句子都是自己造的） */
var PAT_EG = ["這(ㄓㄜˋ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)帽(ㄇㄠˋ)子(˙ㄗ)。", "他(ㄊㄚ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)弟(ㄉㄧˋ)弟(˙ㄉㄧ)。", "這(ㄓㄜˋ)裡(ㄌㄧˇ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)家(ㄐㄧㄚ)。"];
var ORDER = [
  { pic: "🎒", parts: ["這(ㄓㄜˋ)", "是(ㄕˋ)", "我(ㄨㄛˇ)的(˙ㄉㄜ)書(ㄕㄨ)包(ㄅㄠ)"], extra: ["多(ㄉㄨㄛ)少(ㄕㄠˇ)"] },
  { pic: "👦", parts: ["他(ㄊㄚ)", "是(ㄕˋ)", "我(ㄨㄛˇ)的(˙ㄉㄜ)哥(ㄍㄜ)哥(˙ㄍㄜ)"], extra: ["分(ㄈㄣ)好(ㄏㄠˇ)"] },
  { pic: "🐶", parts: ["這(ㄓㄜˋ)", "是(ㄕˋ)", "你(ㄋㄧˇ)的(˙ㄉㄜ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)"], extra: ["許(ㄒㄩˇ)多(ㄉㄨㄛ)"] },
  { pic: "🌳⛲", parts: ["這(ㄓㄜˋ)裡(ㄌㄧˇ)", "是(ㄕˋ)", "公(ㄍㄨㄥ)園(ㄩㄢˊ)"], extra: ["誰(ㄕㄟˊ)的(˙ㄉㄜ)"] },
  { pic: "👩‍🏫", parts: ["媽(ㄇㄚ)媽(˙ㄇㄚ)", "是(ㄕˋ)", "老(ㄌㄠˇ)師(ㄕ)"], extra: ["一(ㄧˊ)個(˙ㄍㄜ)"] },
  { pic: "🚲", parts: ["那(ㄋㄚˋ)", "是(ㄕˋ)", "他(ㄊㄚ)的(˙ㄉㄜ)腳(ㄐㄧㄠˇ)踏(ㄊㄚˋ)車(ㄔㄜ)"], extra: ["好(ㄏㄠˇ)了(˙ㄌㄜ)"] }
];

/* 問一問，答一答（按了會念；大人和孩子可以一人一句） */
var ASK = [
  { q: "這(ㄓㄜˋ)是(ㄕˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)？", a: "這(ㄓㄜˋ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)。" },
  { q: "他(ㄊㄚ)是(ㄕˋ)誰(ㄕㄟˊ)？", a: "他(ㄊㄚ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)鄰(ㄌㄧㄣˊ)居(ㄐㄩ)。" },
  { q: "這(ㄓㄜˋ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？", a: "這(ㄓㄜˋ)是(ㄕˋ)我(ㄨㄛˇ)畫(ㄏㄨㄚˋ)的(˙ㄉㄜ)圖(ㄊㄨˊ)。" }
];

/* ── 這一課才有的遊戲的資料 ── */
/* 1. 這是誰的？：東西和牠的主人（we 主人的圖、who 主人、ie 東西的圖、item 東西） */
var OWNERS = [
  { we: "🐰", who: "兔(ㄊㄨˋ)子(˙ㄗ)", ie: "🥕", item: "紅(ㄏㄨㄥˊ)蘿(ㄌㄨㄛˊ)蔔(˙ㄅㄛ)" },
  { we: "🐶", who: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", ie: "🦴", item: "骨(ㄍㄨˇ)頭(˙ㄊㄡ)" },
  { we: "🐵", who: "猴(ㄏㄡˊ)子(˙ㄗ)", ie: "🍌", item: "香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)" },
  { we: "🐱", who: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)", ie: "🐟", item: "魚(ㄩˊ)" },
  { we: "🐼", who: "貓(ㄇㄠ)熊(ㄒㄩㄥˊ)", ie: "🎋", item: "竹(ㄓㄨˊ)子(˙ㄗ)" },
  { we: "🐭", who: "老(ㄌㄠˇ)鼠(ㄕㄨˇ)", ie: "🧀", item: "起(ㄑㄧˇ)司(ㄙ)" },
  { we: "🐿️", who: "松(ㄙㄨㄥ)鼠(ㄕㄨˇ)", ie: "🌰", item: "栗(ㄌㄧˋ)子(˙ㄗ)" },
  { we: "🐔", who: "母(ㄇㄨˇ)雞(ㄐㄧ)", ie: "🥚", item: "雞(ㄐㄧ)蛋(ㄉㄢˋ)" }
];
var WHOSE_INTRO = "看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)東(ㄉㄨㄥ)西(˙ㄒㄧ)，點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)它(ㄊㄚ)的(˙ㄉㄜ)主(ㄓㄨˇ)人(ㄖㄣˊ)。";
var THIS_IS = "這(ㄓㄜˋ)是(ㄕˋ)";
var WHOSE = "誰(ㄕㄟˊ)的(˙ㄉㄜ)";
var DE = "的(˙ㄉㄜ)";

/* 2. 我的、你的、他的：三個人，每個人有一樣東西 */
var WHO3 = [
  { t: "我(ㄨㄛˇ)", e: "🙋" },
  { t: "你(ㄋㄧˇ)", e: "🧒" },
  { t: "他(ㄊㄚ)", e: "👦" }
];
var THINGS = [
  { e: "🎈", t: "氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)" },
  { e: "⚽", t: "皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)" },
  { e: "📕", t: "書(ㄕㄨ)" },
  { e: "🧢", t: "帽(ㄇㄠˋ)子(˙ㄗ)" },
  { e: "🍎", t: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)" },
  { e: "☂️", t: "雨(ㄩˇ)傘(ㄙㄢˇ)" },
  { e: "🎒", t: "書(ㄕㄨ)包(ㄅㄠ)" }
];
var MINE_INTRO = "看(ㄎㄢˋ)圖(ㄊㄨˊ)，東(ㄉㄨㄥ)西(˙ㄒㄧ)在(ㄗㄞˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)，就(ㄐㄧㄡˋ)是(ㄕˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)。";
/* 畫出「我、你、他」各拿一樣東西的小圖 */
function scene(items) {
  return '<span class="pp">' + WHO3.map(function (w, k) {
    return '<span class="pp-c"><span>' + G1.zy(w.t) + '</span><span class="pp-e">' + w.e + '</span><span class="pp-e">' + items[k].e + "</span></span>";
  }).join("") + "</span>";
}
/* 做一題「這是誰的○○？」：items 是三樣東西（照我、你、他的順序），k 是問第幾樣 */
function mineQ(items, k) {
  return { pic: scene(items), fixed: true, a: k,
    q: items[k].e + " " + THIS_IS + WHOSE + items[k].t + "？",
    opts: WHO3.map(function (w) { return w.t + DE; }),
    tip: THIS_IS + WHO3[k].t + DE + items[k].t + "。" };
}

/* 3. 分一分：把東西平分給我、你、他。第三回合會多一個（和課文的情形一樣，但是句子是自己寫的）。 */
var SHARE = [
  { e: "🍪", n: 6, t: "餅(ㄅㄧㄥˇ)乾(ㄍㄢ)" },
  { e: "🍓", n: 9, t: "草(ㄘㄠˇ)莓(ㄇㄟˊ)" },
  { e: "🧱", n: 10, t: "積(ㄐㄧ)木(ㄇㄨˋ)" }
];
var NUM = ["", "一", "二", "三", "四", "五"];
var SHARE_INTRO = "把(ㄅㄚˇ)東(ㄉㄨㄥ)西(˙ㄒㄧ)分(ㄈㄣ)給(ㄍㄟˇ)三(ㄙㄢ)個(˙ㄍㄜ)人(ㄖㄣˊ)，每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)要(ㄧㄠˋ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)。";
var SHARE_HOW = "點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)，就(ㄐㄧㄡˋ)分(ㄈㄣ)給(ㄍㄟˇ)他(ㄊㄚ)一(ㄧˊ)個(˙ㄍㄜ)。";
var SHARE_Q = "把(ㄅㄚˇ){t}平(ㄆㄧㄥˊ)分(ㄈㄣ)給(ㄍㄟˇ)三(ㄙㄢ)個(˙ㄍㄜ)人(ㄖㄣˊ)。";
var SHARE_FULL = "已(ㄧˇ)經(ㄐㄧㄥ)有(ㄧㄡˇ) {n} 個(˙ㄍㄜ)了(˙ㄌㄜ)，分(ㄈㄣ)給(ㄍㄟˇ)別(ㄅㄧㄝˊ)人(ㄖㄣˊ)吧(˙ㄅㄚ)！";
var SHARE_DONE = "✅ 分(ㄈㄣ)好(ㄏㄠˇ)了(˙ㄌㄜ)！每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)都(ㄉㄡ)有(ㄧㄡˇ) {n} 個(˙ㄍㄜ)，一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)。";
var SHARE_EXTRA = "😮 啊(ㄚ)！還(ㄏㄞˊ)多(ㄉㄨㄛ)一(ㄧˊ)個(˙ㄍㄜ)，要(ㄧㄠˋ)給(ㄍㄟˇ)誰(ㄕㄟˊ)呢(˙ㄋㄜ)？";
var SHARE_ASK = "多(ㄉㄨㄛ)的(˙ㄉㄜ)這(ㄓㄜˋ)一(ㄧˊ)個(˙ㄍㄜ)，你(ㄋㄧˇ)想(ㄒㄧㄤˇ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)辦(ㄅㄢˋ)？";
var SHARE_IDEAS = ["🤝 大(ㄉㄚˋ)家(ㄐㄧㄚ)一(ㄧˋ)起(ㄑㄧˇ)玩(ㄨㄢˊ)", "🔄 輪(ㄌㄨㄣˊ)流(ㄌㄧㄡˊ)玩(ㄨㄢˊ)", "🎁 送(ㄙㄨㄥˋ)給(ㄍㄟˇ)別(ㄅㄧㄝˊ)人(ㄖㄣˊ)"];
var SHARE_GOOD = "👍 好(ㄏㄠˇ)主(ㄓㄨˇ)意(ㄧˋ)！";

/* 小測驗 8 題（自己出的題目）。opts 第一個是正確答案，畫面上會洗牌。 */
var QUIZ = [
  { pic: "🧱", q: "積(ㄐㄧ)木(ㄇㄨˋ)分(ㄈㄣ)好(ㄏㄠˇ)了(˙ㄌㄜ)以(ㄧˇ)後(ㄏㄡˋ)，發(ㄈㄚ)現(ㄒㄧㄢˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)事(ㄕˋ)？",
    opts: ["多(ㄉㄨㄛ)了(˙ㄌㄜ)一(ㄧˊ)個(˙ㄍㄜ)", "少(ㄕㄠˇ)了(˙ㄌㄜ)一(ㄧˊ)個(˙ㄍㄜ)", "剛(ㄍㄤ)剛(ㄍㄤ)好(ㄏㄠˇ)"],
    tip: "分(ㄈㄣ)好(ㄏㄠˇ)了(˙ㄌㄜ)，還(ㄏㄞˊ)多(ㄉㄨㄛ)一(ㄧˊ)個(˙ㄍㄜ)。" },
  { q: LISTEN_Q, say: "是誰的誰。是哪一個字？", bare: true, autoSay: true, zyHint: "ㄕㄟˊ",
    opts: ["誰(ㄕㄟˊ)", "這(ㄓㄜˋ)", "說(ㄕㄨㄛ)"],
    tip: "是(ㄕˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)「誰(ㄕㄟˊ)」。" },
  { q: "「的(˙ㄉㄜ)」和(ㄏㄢˋ)「拍(ㄆㄞ)」裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)，都(ㄉㄡ)有(ㄧㄡˇ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？",
    say: "我的的「的」，和拍手的「拍」，裡面都有哪一個字？",
    opts: ["白(ㄅㄞˊ)", "日(ㄖˋ)", "口(ㄎㄡˇ)"],
    tip: "「的(˙ㄉㄜ)」和(ㄏㄢˋ)「拍(ㄆㄞ)」都(ㄉㄡ)有(ㄧㄡˇ)「白(ㄅㄞˊ)」。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)，要(ㄧㄠˋ)用(ㄩㄥˋ)嚇(ㄒㄧㄚˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)的(˙ㄉㄜ)聲(ㄕㄥ)音(ㄧㄣ)念(ㄋㄧㄢˋ)？",
    opts: ["啊(ㄚ)！好(ㄏㄠˇ)大(ㄉㄚˋ)的(˙ㄉㄜ)蟲(ㄔㄨㄥˊ)！", "我(ㄨㄛˇ)吃(ㄔ)飯(ㄈㄢˋ)了(˙ㄌㄜ)。", "這(ㄓㄜˋ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)書(ㄕㄨ)。"],
    tip: "有(ㄧㄡˇ)「啊(ㄚ)！」的(˙ㄉㄜ)句(ㄐㄩˋ)子(˙ㄗ)，要(ㄧㄠˋ)念(ㄋㄧㄢˋ)出(ㄔㄨ)嚇(ㄒㄧㄚˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)的(˙ㄉㄜ)感(ㄍㄢˇ)覺(ㄐㄩㄝˊ)。" },
  mineQ([THINGS[0], THINGS[1], THINGS[2]], 1),
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)句(ㄐㄩˋ)子(˙ㄗ)是(ㄕˋ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)？",
    opts: ["這(ㄓㄜˋ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)書(ㄕㄨ)包(ㄅㄠ)。", "是(ㄕˋ)這(ㄓㄜˋ)書(ㄕㄨ)包(ㄅㄠ)我(ㄨㄛˇ)的(˙ㄉㄜ)。", "我(ㄨㄛˇ)的(˙ㄉㄜ)是(ㄕˋ)這(ㄓㄜˋ)書(ㄕㄨ)包(ㄅㄠ)。"],
    tip: "「這(ㄓㄜˋ)是(ㄕˋ)」的(˙ㄉㄜ)後(ㄏㄡˋ)面(ㄇㄧㄢˋ)，接(ㄐㄧㄝ)著(˙ㄓㄜ)說(ㄕㄨㄛ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)。" },
  { q: "「⬜是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)弟(ㄉㄧˋ)弟(˙ㄉㄧ)。」⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？",
    say: "什麼，是我的弟弟。空格裡要放哪一個字？",
    opts: ["他(ㄊㄚ)", "的(˙ㄉㄜ)", "了(˙ㄌㄜ)"],
    tip: "他(ㄊㄚ)是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)弟(ㄉㄧˋ)弟(˙ㄉㄧ)。" },
  { pic: "⚖️", q: "「平(ㄆㄧㄥˊ)分(ㄈㄣ)」是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)意(ㄧˋ)思(˙ㄙ)？",
    opts: ["每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)分(ㄈㄣ)到(ㄉㄠˋ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)", "全(ㄑㄩㄢˊ)部(ㄅㄨˋ)給(ㄍㄟˇ)一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)", "不(ㄅㄨˋ)分(ㄈㄣ)給(ㄍㄟˇ)別(ㄅㄧㄝˊ)人(ㄖㄣˊ)"] }
,
  { q: "這(ㄓㄜˋ)些(ㄒㄧㄝ)字(ㄗˋ)裡(ㄌㄧˇ)，哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)有(ㄧㄡˇ)「ㄚ」的(˙ㄉㄜ)音(ㄧㄣ)？", opts: [
  "啊(ㄚ)",
  "是(ㄕˋ)",
  "分(ㄈㄣ)"
], tip: "「啊(ㄚ)！」的(˙ㄉㄜ)「啊(ㄚ)」。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)是(ㄕˋ)第(ㄉㄧˋ)四(ㄙˋ)聲(ㄕㄥ)？", opts: [
  "是(ㄕˋ)",
  "的(˙ㄉㄜ)",
  "了(˙ㄌㄜ)"
], tip: "不(ㄅㄨˊ)是(ㄕˋ)的(˙ㄉㄜ)「是(ㄕˋ)」是(ㄕˋ)四(ㄙˋ)聲(ㄕㄥ)。" }
];

/* cross C1–C6 */

var ZY_PICK_Q = "這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)要(ㄧㄠˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)注(ㄓㄨˋ)音(ㄧㄣ)？";
var ZY_ALT = {
  這: [
    "ㄓㄜ",
    "ㄓㄜˊ"
  ],
  是: [
    "ㄕ",
    "ㄕˊ"
  ],
  誰: [
    "ㄕㄟ",
    "ㄕㄟˇ"
  ],
  的: [
    "ㄉㄧˊ",
    "ㄉㄧˋ"
  ],
  我: [
    "ㄨㄛ",
    "ㄨㄛˋ"
  ],
  分: [
    "ㄈㄣˋ",
    "ㄈㄣˊ"
  ],
  好: [
    "ㄏㄠˋ",
    "ㄏㄠ"
  ],
  了: [
    "ㄌㄧㄠˇ",
    "ㄌㄜˊ"
  ],
  啊: [
    "ㄧㄚ",
    "ㄚˊ"
  ],
  多: [
    "ㄉㄨㄛˇ",
    "ㄉㄨㄛˊ"
  ],
  個: [
    "ㄍㄜˊ",
    "ㄍㄜˇ"
  ]
};
var FIX_ROUNDS = [
  {
    parts: [
      "這(ㄓㄜˋ)",
      "是(ㄕˋ)",
      "我(ㄨㄛˇ)",
      "的(˙ㄉㄜ)",
      "書(ㄕㄨ)包(ㄅㄠ)"
    ],
    wrong: 2,
    opts: [
      "我(ㄨㄛˇ)",
      "找(ㄓㄠˇ)",
      "你(ㄋㄧˇ)"
    ]
  },
  {
    parts: [
      "不(ㄅㄨˊ)",
      "是(ㄕˋ)",
      "你(ㄋㄧˇ)",
      "的(˙ㄉㄜ)",
      "筆(ㄅㄧˇ)"
    ],
    wrong: 1,
    opts: [
      "是(ㄕˋ)",
      "最(ㄗㄨㄟˋ)",
      "好(ㄏㄠˇ)"
    ]
  },
  {
    parts: [
      "分(ㄈㄣ)",
      "好(ㄏㄠˇ)",
      "了(˙ㄌㄜ)",
      "，",
      "多(ㄉㄨㄛ)",
      "一(ㄧˊ)",
      "個(˙ㄍㄜ)"
    ],
    wrong: 5,
    opts: [
      "個(˙ㄍㄜ)",
      "了(˙ㄌㄜ)",
      "的(˙ㄉㄜ)"
    ]
  },
  {
    parts: [
      "啊(ㄚ)",
      "！",
      "好(ㄏㄠˇ)",
      "多(ㄉㄨㄛ)",
      "糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)"
    ],
    wrong: 0,
    opts: [
      "啊(ㄚ)",
      "可(ㄎㄜˇ)",
      "多(ㄉㄨㄛ)"
    ]
  },
  {
    parts: [
      "這(ㄓㄜˋ)",
      "是(ㄕˋ)",
      "誰(ㄕㄟˊ)",
      "的(˙ㄉㄜ)",
      "雨(ㄩˇ)",
      "傘(ㄙㄢˇ)"
    ],
    wrong: 3,
    opts: [
      "的(˙ㄉㄜ)",
      "拍(ㄆㄞ)",
      "白(ㄅㄞˊ)"
    ]
  }
];
var FILL_DATA = { pool: [
  "這(ㄓㄜˋ)是(ㄕˋ)",
  "是(ㄕˋ)誰(ㄕㄟˊ)",
  "一(ㄧˊ)個(˙ㄍㄜ)",
  "平(ㄆㄧㄥˊ)分(ㄈㄣ)",
  "多(ㄉㄨㄛ)了(˙ㄌㄜ)",
  "你(ㄋㄧˇ)的(˙ㄉㄜ)"
], lines: [
  {
    chunks: [
      null,
      "我(ㄨㄛˇ)的(˙ㄉㄜ)書(ㄕㄨ)包(ㄅㄠ)"
    ],
    ans: [
      0
    ]
  },
  {
    chunks: [
      "門(ㄇㄣˊ)外(ㄨㄞˋ)有(ㄧㄡˇ)人(ㄖㄣˊ)，",
      null,
      "？"
    ],
    ans: [
      1
    ]
  },
  {
    chunks: [
      "分(ㄈㄣ)完(ㄨㄢˊ)積(ㄐㄧ)木(ㄇㄨˋ)，",
      null,
      "一(ㄧˊ)個(˙ㄍㄜ)"
    ],
    ans: [
      4
    ]
  },
  {
    chunks: [
      null,
      "，",
      "每(ㄇㄟˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)一(ㄧˊ)樣(ㄧㄤˋ)多(ㄉㄨㄛ)"
    ],
    ans: [
      3
    ]
  },
  {
    chunks: [
      "這(ㄓㄜˋ)",
      null,
      "帽(ㄇㄠˋ)子(˙ㄗ)"
    ],
    ans: [
      5
    ]
  }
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
    { id: "whose", name: "這(ㄓㄜˋ)是(ㄕˋ)誰(ㄕㄟˊ)的(˙ㄉㄜ)" },
    { id: "mine", name: "我(ㄨㄛˇ)的(˙ㄉㄜ)、你(ㄋㄧˇ)的(˙ㄉㄜ)、他(ㄊㄚ)的(˙ㄉㄜ)" },
    { id: "share", name: "分(ㄈㄣ)一(ㄧˋ)分(ㄈㄣ)" },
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
  tabs.setDone("p-game", page.isDone("whose") && page.isDone("mine") && page.isDone("share"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
function fill(s, map) { return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }
function chip(text, cls) { return '<button type="button" class="g1-chip' + (cls ? " " + cls : "") + '" data-say="' + G1.esc(G1.plain(text)) + '">' + G1.zy(text) + "</button>"; }
/* 小遊戲共用：開始前的說明＋「開始」按鈕 */
function introPanel(box, text, onStart) {
  box.innerHTML = '<div class="g1-qt" style="text-align:center">' + G1.zy(text) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + G1.zy(G1.T.start) + "</button></div>";
  box.querySelector(".g1-start").addEventListener("click", onStart);
}
/* 小遊戲共用：回饋框＋「下一題」按鈕（一開始藏起來） */
function nextHTML(last) {
  return '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + G1.zy(last ? G1.T.seeResult : G1.T.next) + "</button></div>";
}

/* ---------------- 生字 ---------------- */
var cards = G1.charCards({ grid: "charGrid", card: "charCard", pad: "charPad", chars: CHARS, page: page, onChange: marks });
G1.quiz("listenBox", function () {
  return G1.pick(LISTEN, 6).map(function (x) {
    return { q: LISTEN_Q, say: x.say + "。是哪一個字？", bare: true, zyHint: x.zy, opts: x.opts, tip: x.tip };
  });
}, { page: page, id: "listen", autoSay: true, onDone: marks,
     intro: "按(ㄢˋ) 🔊 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });

G1.quiz("zyPickBox", function () { return G1.pick(CHARS, 7).map(function (ch) {
    var alt = ZY_ALT[ch.c] || [ch.zy.replace(/[ˊˇˋ˙]/g, "") + "ˊ", ch.zy.replace(/[ˊˇˋ˙]/g, "") + "ˋ"];
    return { char: ch.c, q: ZY_PICK_Q, zyOnly: true, say: ch.c + "。要念哪一個？", opts: [ch.zy].concat(alt),
      tip: "「" + ch.c + "」念(ㄋㄧㄢˋ)「" + ch.zy + "」。" };
  }); }, { page: page, id: "zyPick", onDone: marks,
     intro: "看(ㄎㄢˋ)大(ㄉㄚˋ)字(ㄗˋ)，選(ㄒㄩㄢˇ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)注(ㄓㄨˋ)音(ㄧㄣ)。" });
G1.quiz("strokesBox", function () {
  return G1.pick(CHARS, 6).map(function (ch) {
    var others = G1.pick(CHARS.filter(function (x) { return x.tot !== ch.tot; }), 2);
    return { q: "「" + ch.c + "(" + ch.zy + ")」有(ㄧㄡˇ)幾(ㄐㄧˇ)畫(ㄏㄨㄚˋ)？",
      opts: [String(ch.tot)].concat(others.map(function (x) { return String(x.tot); })),
      tip: "「" + ch.c + "」有(ㄧㄡˇ) " + ch.tot + " 畫(ㄏㄨㄚˋ)。" };
  });
}, { page: page, id: "strokes", onDone: marks,
     intro: "數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)筆(ㄅㄧˇ)畫(ㄏㄨㄚˋ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)字(ㄗˋ)。" });
G1.fillGame("fillBox", FILL_DATA, { page: page, id: "fill", onDone: marks,
  intro: "點(ㄉㄧㄢˇ)語(ㄩˇ)詞(ㄘˊ)，把(ㄅㄚˇ)句(ㄐㄩˋ)子(˙ㄗ)空(ㄎㄨㄥˋ)格(ㄍㄜˇ)填(ㄊㄧㄢˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)。" });
G1.fixGame("fixBox", FIX_ROUNDS, { page: page, id: "fix", onDone: marks,
  intro: "句(ㄐㄩˋ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)寫(ㄒㄧㄝˇ)錯(ㄘㄨㄛˋ)了(˙ㄌㄜ)，先(ㄒㄧㄢ)點(ㄉㄧㄢˇ)它(ㄊㄚ)，再(ㄗㄞˋ)選(ㄒㄩㄢˇ)正(ㄓㄥˋ)確(ㄑㄩㄝˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });


/* ---------------- 語詞 ---------------- */
$("wordCards").innerHTML = WORDS.map(function (x) {
  return '<button type="button" class="g1-pic" data-say="' + G1.esc(G1.plain(x.w + "。" + x.m)) + '"><span class="g1-emo">' + x.e + "</span><span>" + G1.zy(x.w) + "</span><small>" + G1.zy(x.m) + "</small></button>";
}).join("");
G1.quiz("picBox", function () {
  return G1.pick(PIC_WORDS, 6).map(function (x) { return { pic: x.pic, q: x.q || PIC_Q, opts: x.opts }; });
}, { page: page, id: "picword", onDone: marks });
$("deWords").innerHTML = DE_WORDS.map(function (w) { return chip(w); }).join("");

/* ---------------- 句子 ---------------- */
$("patEg").innerHTML = PAT_EG.map(function (s) { return chip("🔊 " + s); }).join("");
G1.order("orderBox", ORDER, { page: page, id: "order", onDone: marks });
$("askBox").innerHTML = ASK.map(function (x) {
  return '<div class="ask-row">' + chip("❓ " + x.q) + chip("💬 " + x.a, "ans") + "</div>";
}).join("");

/* ---------------- 誰的（這一課才有） ---------------- */
/* 1. 這是誰的？：看東西，點牠的主人。點錯不扣分，會馬上亮出正確的主人、念出答案。 */
(function whoseGame() {
  var box = $("whoseBox"), seq, i, right, cur, missed;
  function begin() {
    seq = G1.pick(OWNERS, 6).map(function (o) {
      var others = G1.pick(OWNERS.filter(function (x) { return x !== o; }), 2);
      return { o: o, opts: G1.shuffle([o].concat(others)), ok: null };
    });
    i = 0; right = 0;
    draw();
  }
  function ask() { return THIS_IS + WHOSE + cur.o.item + "？"; }
  function answer() { return THIS_IS + cur.o.who + DE + cur.o.item + "。"; }
  function draw() {
    cur = seq[i]; missed = false;
    box.innerHTML = G1.progHTML(seq, i) + '<div class="who-item" data-nozy>' + cur.o.ie + "</div>" +
      '<div class="g1-qrow"><div class="g1-qt" style="text-align:center">' + G1.zy(ask()) + "</div>" + G1.sayBtn(ask(), "念題目") + "</div>" +
      '<div class="who-row">' + cur.opts.map(function (o, k) {
        return '<button type="button" class="who-btn" data-k="' + k + '"><span class="who-emo">' + o.we + "</span><span>" + G1.zy(o.who) + "</span></button>";
      }).join("") + "</div>" + nextHTML(i === seq.length - 1);
    G1.each(box.querySelectorAll(".who-btn"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
    G1.say(ask());
  }
  function tap(b) {
    if (b.disabled) return;
    var o = cur.opts[+b.getAttribute("data-k")], fb = box.querySelector(".g1-fb");
    if (o === cur.o) {
      G1.each(box.querySelectorAll(".who-btn"), function (x) { x.disabled = true; });
      b.classList.remove("glow"); b.classList.add("hit");
      G1.beep(true);
      cur.ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      G1.fb(fb, "good", "✅ " + answer());
      G1.say(answer());
      box.querySelector(".g1-next").classList.remove("g1-hidden");
    } else {
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      box.querySelector('.who-btn[data-k="' + cur.opts.indexOf(cur.o) + '"]').classList.add("glow");   /* 把正確的主人亮出來 */
      G1.fb(fb, "try", "💡 " + answer());
      G1.say(answer());
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("whose", right, seq.length);
    G1.finishPanel(box, right, seq.length, right + 1, begin);
    marks();
  }
  introPanel(box, WHOSE_INTRO, begin);
})();

/* 2. 我的、你的、他的：圖上三個人各有一樣東西，問其中一樣是誰的（用共用的選擇題） */
G1.quiz("mineBox", function () {
  var out = [], ask = G1.shuffle([0, 1, 2]).concat(G1.shuffle([0, 1, 2]));
  ask.forEach(function (k) { out.push(mineQ(G1.pick(THINGS, 3), k)); });
  return out;
}, { page: page, id: "mine", onDone: marks, intro: MINE_INTRO });

/* 3. 分一分：點一個人就分給他一個，每個人要一樣多。
      點到已經分夠的人不扣分，只會提醒「分給別人吧」。第三回合會多一個，怎麼辦都可以（沒有標準答案）。 */
(function shareGame() {
  var box = $("shareBox"), rounds, r, got, left, per, over;
  function rep(e, n) { var s = ""; for (var k = 0; k < n; k++) s += e; return s; }
  function begin() {
    rounds = SHARE.map(function (s) { return { s: s, ok: null }; });
    r = 0;
    round();
  }
  function prompt() { return fill(SHARE_Q, { t: rounds[r].s.t }) + SHARE_HOW; }
  function round() {
    var s = rounds[r].s;
    got = [0, 0, 0]; left = s.n; per = Math.floor(s.n / 3); over = false;
    box.innerHTML = G1.progHTML(rounds, r) +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(prompt()) + "</div>" + G1.sayBtn(prompt(), "念題目") + "</div>" +
      '<div class="sh-pile" data-nozy></div><div class="who-row">' + WHO3.map(function (w, k) {
        return '<button type="button" class="who-btn sh-kid" data-k="' + k + '"><span class="who-emo">' + w.e + "</span><span>" + G1.zy(w.t) + '</span><span class="sh-got" data-nozy></span><span class="sh-n">0</span></button>';
      }).join("") + "</div>" + '<div class="g1-fb" aria-live="polite"></div><div class="sh-after"></div>';
    G1.each(box.querySelectorAll(".sh-kid"), function (b) { b.addEventListener("click", function () { give(+b.getAttribute("data-k")); }); });
    show();
    G1.say(prompt());
  }
  function show() {
    var s = rounds[r].s;
    box.querySelector(".sh-pile").textContent = rep(s.e, left);
    G1.each(box.querySelectorAll(".sh-kid"), function (b, k) {
      b.querySelector(".sh-got").textContent = rep(s.e, got[k]);
      b.querySelector(".sh-n").textContent = got[k];
      b.classList.toggle("full", got[k] >= per);
      b.classList.remove("glow");
    });
  }
  function give(k) {
    if (over) return;
    var fb = box.querySelector(".g1-fb"), btns = box.querySelectorAll(".sh-kid");
    if (got[k] >= per) {          /* 這個人已經分夠了：提醒分給別人，還沒分夠的人亮起來 */
      var msg = "「" + WHO3[k].t + "」" + fill(SHARE_FULL, { n: per });
      G1.beep(false);
      btns[k].classList.remove("try"); void btns[k].offsetWidth; btns[k].classList.add("try");
      G1.each(btns, function (b, j) { b.classList.toggle("glow", got[j] < per); });
      G1.fb(fb, "info", "💡 " + msg);
      G1.say(msg);
      return;
    }
    got[k]++; left--;
    G1.beep(true);
    show();
    G1.fb(fb, "");
    if (got[0] >= per && got[1] >= per && got[2] >= per) { allGiven(); return; }
    G1.say(got[k] >= per ? NUM[got[k]] + "。" + G1.plain(THIS_IS + WHO3[k].t + DE) + "。" : NUM[got[k]]);
  }
  function allGiven() {
    var fb = box.querySelector(".g1-fb"), after = box.querySelector(".sh-after");
    over = true;
    G1.each(box.querySelectorAll(".sh-kid"), function (b) { b.disabled = true; });
    if (left === 0) { roundDone(fill(SHARE_DONE, { n: per })); return; }
    /* 多了一個：問孩子想怎麼辦，選哪一個都好 */
    G1.fb(fb, "info", SHARE_EXTRA);
    G1.say(SHARE_EXTRA);
    after.innerHTML = '<div class="g1-qrow sh-ideas"><div class="g1-qt">' + G1.zy(SHARE_ASK) + "</div>" + G1.sayBtn(SHARE_ASK + SHARE_IDEAS.join("，"), "念題目") + "</div>" +
      '<div class="g1-opts">' + SHARE_IDEAS.map(function (t, k) { return '<button type="button" class="g1-opt" data-k="' + k + '">' + G1.zy(t) + "</button>"; }).join("") + "</div>";
    G1.each(after.querySelectorAll(".g1-opt"), function (b) {
      b.addEventListener("click", function () {
        G1.each(after.querySelectorAll(".g1-opt"), function (x) { x.disabled = true; if (x !== b) x.classList.add("g1-dim"); });
        b.classList.add("ok");
        roundDone(SHARE_GOOD + " " + SHARE_IDEAS[+b.getAttribute("data-k")] + "。", b);
      });
    });
  }
  function roundDone(msg, from) {
    var fb = box.querySelector(".g1-fb"), after = box.querySelector(".sh-after"), last = r === rounds.length - 1;
    rounds[r].ok = true;
    G1.beep(true);
    page.addStars(1, from || box.querySelector(".sh-pile"));
    G1.fb(fb, "good", msg);
    G1.say(msg);
    var nb = document.createElement("div");
    nb.className = "g1-btns g1-cen";
    nb.innerHTML = '<button type="button" class="g1-btn g1-org g1-next">' + G1.zy(last ? G1.T.seeResult : G1.T.next) + "</button>";
    after.appendChild(nb);
    nb.querySelector(".g1-next").addEventListener("click", function () { r++; if (r < rounds.length) round(); else finish(); });
  }
  function finish() {
    page.addStars(1, box);
    page.finish("share", rounds.length, rounds.length);
    G1.finishPanel(box, rounds.length, rounds.length, rounds.length + 1, begin);
    marks();
  }
  introPanel(box, SHARE_INTRO, begin);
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
