/* ======================================================================
   一年級國語 第三課〈秋千〉（康軒版一上）── 這一課的資料和遊戲
   共用的功能（注音、念出來、描寫板、選擇題、排句子、紀錄）都在 ../../g1.js。
   做法和第一課一樣；「上下」那一段（盪秋千／填上還是下）和生字分頁的「拼字」是這一課才有的。

   資料來源：生字的注音、部首、筆畫、語詞是照課本／自修的生字表列的；
   說明、例句、題目都是自己寫的（不照抄自修）。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$;
var PAGE_ID = "chinese-l3";                 /* 紀錄存在 localStorage 的 g1:page:chinese-l3 */
var page = G1.page(PAGE_ID);

/* 秋千的小圖（沒有秋千的 emoji，所以自己畫一個行內 SVG） */
var SWING = '<svg class="sw-ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 60 L20 6 H44 L56 60" fill="none" stroke="#2a9d8f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M26 6 V42 M38 6 V42" stroke="#8a6d3b" stroke-width="2.5"/><rect x="21" y="41" width="22" height="6" rx="3" fill="#e76f51"/></svg>';

/* ---------------- 資料 ---------------- */

/* 生字 14 個：c 字、zy 注音、bs 部首、tot 總筆畫、words 語詞、tip 小提醒（自己寫的）、note 給大人看的小字
   （bsN 部首筆畫、ex 部首以外的筆畫：畫面上沒有用到，留著給以後的題目用） */
var CHARS = [
  { c: "秋", zy: "ㄑㄧㄡ", bs: "禾(ㄏㄜˊ)", bsN: 5, ex: 4, tot: 9,
    words: ["秋(ㄑㄧㄡ)天(ㄊㄧㄢ)", "秋(ㄑㄧㄡ)風(ㄈㄥ)"],
    tip: "「秋(ㄑㄧㄡ)」的(˙ㄉㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)是(ㄕˋ)「禾(ㄏㄜˊ)」，右(ㄧㄡˋ)邊(ㄅㄧㄢ)是(ㄕˋ)「火(ㄏㄨㄛˇ)」。" },
  { c: "千", zy: "ㄑㄧㄢ", bs: "十(ㄕˊ)", bsN: 2, ex: 1, tot: 3,
    words: ["秋(ㄑㄧㄡ)千(ㄑㄧㄢ)", "千(ㄑㄧㄢ)萬(ㄨㄢˋ)"],
    tip: "「十(ㄕˊ)」的(˙ㄉㄜ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)加(ㄐㄧㄚ)一(ㄧˋ)撇(ㄆㄧㄝˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)「千(ㄑㄧㄢ)」。" },
  { c: "和", zy: "ㄏㄢˋ", bs: "口(ㄎㄡˇ)", bsN: 3, ex: 5, tot: 8,
    words: ["我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)"],
    tip: "「我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)」是(ㄕˋ)說(ㄕㄨㄛ)：我(ㄨㄛˇ)們(˙ㄇㄣ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)。",
    note: "給大人：「和」是多音字。這一課（我和你）念 ㄏㄢˋ；「和平、和氣」念 ㄏㄜˊ。" },
  { c: "玩", zy: "ㄨㄢˊ", bs: "玉(ㄩˋ)", bsN: 5, ex: 4, tot: 8,
    words: ["玩(ㄨㄢˊ)耍(ㄕㄨㄚˇ)", "玩(ㄨㄢˊ)樂(ㄌㄜˋ)"],
    note: "給大人：「玉」當部首寫在左邊時，看起來像「王」（最後一筆往右上挑）；部首筆畫算 5 畫是用本字「玉」算的，整個字是 8 畫。" },
  { c: "陪", zy: "ㄆㄟˊ", bs: "阜(ㄈㄨˋ)", bsN: 8, ex: 8, tot: 11,
    words: ["陪(ㄆㄟˊ)伴(ㄅㄢˋ)", "陪(ㄆㄟˊ)同(ㄊㄨㄥˊ)"],
    tip: "有(ㄧㄡˇ)人(ㄖㄣˊ)「陪(ㄆㄟˊ)」，就(ㄐㄧㄡˋ)不(ㄅㄨˊ)會(ㄏㄨㄟˋ)孤(ㄍㄨ)單(ㄉㄢ)。",
    note: "給大人：「阜」當部首寫在左邊時，寫成「阝」；部首筆畫算 8 畫是用本字「阜」算的，整個字是 11 畫。" },
  { c: "高", zy: "ㄍㄠ", bs: "高(ㄍㄠ)", bsN: 10, ex: 0, tot: 10,
    words: ["高(ㄍㄠ)大(ㄉㄚˋ)", "高(ㄍㄠ)度(ㄉㄨˋ)"],
    tip: "「高(ㄍㄠ)」像(ㄒㄧㄤˋ)一(ㄧˊ)棟(ㄉㄨㄥˋ)高(ㄍㄠ)高(ㄍㄠ)的(˙ㄉㄜ)樓(ㄌㄡˊ)房(ㄈㄤˊ)。" },
  { c: "山", zy: "ㄕㄢ", bs: "山(ㄕㄢ)", bsN: 3, ex: 0, tot: 3,
    words: ["爬(ㄆㄚˊ)山(ㄕㄢ)", "山(ㄕㄢ)洞(ㄉㄨㄥˋ)"],
    tip: "「山(ㄕㄢ)」像(ㄒㄧㄤˋ)三(ㄙㄢ)座(ㄗㄨㄛˋ)連(ㄌㄧㄢˊ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)的(˙ㄉㄜ)山(ㄕㄢ)，中(ㄓㄨㄥ)間(ㄐㄧㄢ)最(ㄗㄨㄟˋ)高(ㄍㄠ)。" },
  { c: "到", zy: "ㄉㄠˋ", bs: "刀(ㄉㄠ)", bsN: 2, ex: 6, tot: 8,
    words: ["到(ㄉㄠˋ)處(ㄔㄨˋ)", "遲(ㄔˊ)到(ㄉㄠˋ)"],
    note: "給大人：「刀」當部首寫在右邊時，寫成「刂」。" },
  { c: "大", zy: "ㄉㄚˋ", bs: "大(ㄉㄚˋ)", bsN: 3, ex: 0, tot: 3,
    words: ["大(ㄉㄚˋ)小(ㄒㄧㄠˇ)", "大(ㄉㄚˋ)家(ㄐㄧㄚ)"],
    tip: "一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)把(ㄅㄚˇ)手(ㄕㄡˇ)張(ㄓㄤ)開(ㄎㄞ)，就(ㄐㄧㄡˋ)像(ㄒㄧㄤˋ)「大(ㄉㄚˋ)」。" },
  { c: "海", zy: "ㄏㄞˇ", bs: "水(ㄕㄨㄟˇ)", bsN: 4, ex: 7, tot: 10,
    words: ["海(ㄏㄞˇ)洋(ㄧㄤˊ)", "海(ㄏㄞˇ)浪(ㄌㄤˋ)"],
    tip: "海(ㄏㄞˇ)裡(ㄌㄧˇ)有(ㄧㄡˇ)很(ㄏㄣˇ)多(ㄉㄨㄛ)水(ㄕㄨㄟˇ)，所(ㄙㄨㄛˇ)以(ㄧˇ)「海(ㄏㄞˇ)」的(˙ㄉㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)有(ㄧㄡˇ)三(ㄙㄢ)點(ㄉㄧㄢˇ)水(ㄕㄨㄟˇ)。",
    note: "給大人：「水」當部首寫在左邊時，寫成「氵」；部首筆畫算 4 畫是用本字「水」算的，整個字是 10 畫。" },
  { c: "朋", zy: "ㄆㄥˊ", bs: "月(ㄩㄝˋ)", bsN: 4, ex: 4, tot: 8,
    words: ["朋(ㄆㄥˊ)友(ㄧㄡˇ)", "親(ㄑㄧㄣ)朋(ㄆㄥˊ)好(ㄏㄠˇ)友(ㄧㄡˇ)"],
    tip: "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)「月(ㄩㄝˋ)」站(ㄓㄢˋ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)「朋(ㄆㄥˊ)」。" },
  { c: "友", zy: "ㄧㄡˇ", bs: "又(ㄧㄡˋ)", bsN: 2, ex: 2, tot: 4,
    words: ["校(ㄒㄧㄠˋ)友(ㄧㄡˇ)", "友(ㄧㄡˇ)人(ㄖㄣˊ)"],
    tip: "「友(ㄧㄡˇ)」的(˙ㄉㄜ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)是(ㄕˋ)「又(ㄧㄡˋ)」。" },
  { c: "們", zy: "˙ㄇㄣ", bs: "人(ㄖㄣˊ)", bsN: 2, ex: 8, tot: 10,
    words: ["你(ㄋㄧˇ)們(˙ㄇㄣ)", "他(ㄊㄚ)們(˙ㄇㄣ)"],
    tip: "「我(ㄨㄛˇ)們(˙ㄇㄣ)、你(ㄋㄧˇ)們(˙ㄇㄣ)、他(ㄊㄚ)們(˙ㄇㄣ)」都(ㄉㄡ)不(ㄅㄨˋ)只(ㄓˇ)一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)。「們(˙ㄇㄣ)」要(ㄧㄠˋ)念(ㄋㄧㄢˋ)得(˙ㄉㄜ)輕(ㄑㄧㄥ)輕(ㄑㄧㄥ)的(˙ㄉㄜ)。",
    note: "給大人：「人」當部首寫在左邊時，寫成「亻」。" },
  { c: "起", zy: "ㄑㄧˇ", bs: "走(ㄗㄡˇ)", bsN: 7, ex: 3, tot: 10,
    words: ["一(ㄧˋ)起(ㄑㄧˇ)", "起(ㄑㄧˇ)先(ㄒㄧㄢ)"],
    tip: "「起(ㄑㄧˇ)」的(˙ㄉㄜ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)，上(ㄕㄤˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)口(ㄎㄡˇ)要(ㄧㄠˋ)關(ㄍㄨㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)。",
    note: "給大人：右邊是「巳」（上面封口），不要寫成「己」。" }
];

/* 聽音選字：say 是念出來的提示，opts 第一個是正確答案，另外兩個是長得像或這一課的其他字 */
var LISTEN = [
  { say: "秋天的秋", zy: "ㄑㄧㄡ", opts: ["秋(ㄑㄧㄡ)", "和(ㄏㄢˋ)", "火(ㄏㄨㄛˇ)"], tip: "秋(ㄑㄧㄡ)天(ㄊㄧㄢ)的(˙ㄉㄜ)「秋(ㄑㄧㄡ)」。" },
  { say: "秋千的千", zy: "ㄑㄧㄢ", opts: ["千(ㄑㄧㄢ)", "干(ㄍㄢ)", "十(ㄕˊ)"], tip: "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)的(˙ㄉㄜ)「千(ㄑㄧㄢ)」。" },
  { say: "我和你，中間的那個字，和", zy: "ㄏㄢˋ", opts: ["和(ㄏㄢˋ)", "秋(ㄑㄧㄡ)", "知(ㄓ)"], tip: "「我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)」的(˙ㄉㄜ)「和(ㄏㄢˋ)」。" },
  { say: "好玩的玩", zy: "ㄨㄢˊ", opts: ["玩(ㄨㄢˊ)", "元(ㄩㄢˊ)", "王(ㄨㄤˊ)"], tip: "好(ㄏㄠˇ)玩(ㄨㄢˊ)的(˙ㄉㄜ)「玩(ㄨㄢˊ)」。" },
  { say: "陪我玩的陪", zy: "ㄆㄟˊ", opts: ["陪(ㄆㄟˊ)", "倍(ㄅㄟˋ)", "部(ㄅㄨˋ)"], tip: "陪(ㄆㄟˊ)我(ㄨㄛˇ)玩(ㄨㄢˊ)的(˙ㄉㄜ)「陪(ㄆㄟˊ)」。" },
  { say: "高山的高", zy: "ㄍㄠ", opts: ["高(ㄍㄠ)", "同(ㄊㄨㄥˊ)", "山(ㄕㄢ)"], tip: "高(ㄍㄠ)山(ㄕㄢ)的(˙ㄉㄜ)「高(ㄍㄠ)」。" },
  { say: "爬山的山", zy: "ㄕㄢ", opts: ["山(ㄕㄢ)", "出(ㄔㄨ)", "上(ㄕㄤˋ)"], tip: "爬(ㄆㄚˊ)山(ㄕㄢ)的(˙ㄉㄜ)「山(ㄕㄢ)」。" },
  { say: "遲到的到", zy: "ㄉㄠˋ", opts: ["到(ㄉㄠˋ)", "至(ㄓˋ)", "利(ㄌㄧˋ)"], tip: "遲(ㄔˊ)到(ㄉㄠˋ)的(˙ㄉㄜ)「到(ㄉㄠˋ)」。" },
  { say: "大小的大", zy: "ㄉㄚˋ", opts: ["大(ㄉㄚˋ)", "太(ㄊㄞˋ)", "犬(ㄑㄩㄢˇ)"], tip: "大(ㄉㄚˋ)小(ㄒㄧㄠˇ)的(˙ㄉㄜ)「大(ㄉㄚˋ)」。" },
  { say: "大海的海", zy: "ㄏㄞˇ", opts: ["海(ㄏㄞˇ)", "每(ㄇㄟˇ)", "河(ㄏㄜˊ)"], tip: "大(ㄉㄚˋ)海(ㄏㄞˇ)的(˙ㄉㄜ)「海(ㄏㄞˇ)」。" },
  { say: "朋友的朋", zy: "ㄆㄥˊ", opts: ["朋(ㄆㄥˊ)", "明(ㄇㄧㄥˊ)", "月(ㄩㄝˋ)"], tip: "朋(ㄆㄥˊ)友(ㄧㄡˇ)的(˙ㄉㄜ)「朋(ㄆㄥˊ)」。" },
  { say: "朋友的友", zy: "ㄧㄡˇ", opts: ["友(ㄧㄡˇ)", "左(ㄗㄨㄛˇ)", "反(ㄈㄢˇ)"], tip: "朋(ㄆㄥˊ)友(ㄧㄡˇ)的(˙ㄉㄜ)「友(ㄧㄡˇ)」。" },
  { say: "我們的們", zy: "˙ㄇㄣ", opts: ["們(˙ㄇㄣ)", "門(ㄇㄣˊ)", "他(ㄊㄚ)"], tip: "我(ㄨㄛˇ)們(˙ㄇㄣ)的(˙ㄉㄜ)「們(˙ㄇㄣ)」。" },
  { say: "一起的起", zy: "ㄑㄧˇ", opts: ["起(ㄑㄧˇ)", "走(ㄗㄡˇ)", "超(ㄔㄠ)"], tip: "一(ㄧˋ)起(ㄑㄧˇ)的(˙ㄉㄜ)「起(ㄑㄧˇ)」。" }
];
var LISTEN_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";

/* 拼字：左邊＋右邊＝一個字。l 左邊（畫面上的樣子；「氵」「亻」是偏旁，沒有注音）、ln 左邊怎麼念、r 右邊（正確答案）、c 拼出來的字、w 語詞、others 另外兩個選項 */
var JOIN = [
  { l: "禾(ㄏㄜˊ)", ln: "禾(ㄏㄜˊ)", r: "火(ㄏㄨㄛˇ)", c: "秋(ㄑㄧㄡ)", w: "秋(ㄑㄧㄡ)天(ㄊㄧㄢ)", others: ["每(ㄇㄟˇ)", "月(ㄩㄝˋ)"] },
  { l: "氵", ln: "三(ㄙㄢ)點(ㄉㄧㄢˇ)水(ㄕㄨㄟˇ)", r: "每(ㄇㄟˇ)", c: "海(ㄏㄞˇ)", w: "大(ㄉㄚˋ)海(ㄏㄞˇ)", others: ["火(ㄏㄨㄛˇ)", "子(ㄗˇ)"] },
  { l: "月(ㄩㄝˋ)", ln: "月(ㄩㄝˋ)", r: "月(ㄩㄝˋ)", c: "朋(ㄆㄥˊ)", w: "朋(ㄆㄥˊ)友(ㄧㄡˇ)", others: ["口(ㄎㄡˇ)", "門(ㄇㄣˊ)"] },
  { l: "女(ㄋㄩˇ)", ln: "女(ㄋㄩˇ)", r: "子(ㄗˇ)", c: "好(ㄏㄠˇ)", w: "好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", others: ["火(ㄏㄨㄛˇ)", "每(ㄇㄟˇ)"] },
  { l: "亻", ln: "人(ㄖㄣˊ)", r: "門(ㄇㄣˊ)", c: "們(˙ㄇㄣ)", w: "我(ㄨㄛˇ)們(˙ㄇㄣ)", others: ["月(ㄩㄝˋ)", "子(ㄗˇ)"] },
  { l: "禾(ㄏㄜˊ)", ln: "禾(ㄏㄜˊ)", r: "口(ㄎㄡˇ)", c: "和(ㄏㄢˋ)", w: "我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)", others: ["火(ㄏㄨㄛˇ)", "門(ㄇㄣˊ)"] }
];
var JOIN_Q = "要(ㄧㄠˋ)拼(ㄆㄧㄣ)成(ㄔㄥˊ)「{c}」，右(ㄧㄡˋ)邊(ㄅㄧㄢ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？";
var JOIN_INTRO = "看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)，把(ㄅㄚˇ)字(ㄗˋ)拼(ㄆㄧㄣ)起(ㄑㄧˇ)來(ㄌㄞˊ)。";
var DE = "的(˙ㄉㄜ)";
function joinQ(x) {
  var bare = G1.stripZy(x.c);
  return { pic: '<span class="join"><b>' + G1.zy(x.l) + '</b>＋<b class="q">？</b>＝<b class="t">' + G1.zy(x.c) + "</b></span>",
    q: JOIN_Q.replace("{c}", x.c), say: "要拼成" + G1.plain(x.w) + "的" + bare + "，右邊要放哪一個？",
    opts: [x.r].concat(x.others),
    tip: x.ln + "＋" + x.r + "＝" + x.c + "。" + x.w + DE + "「" + x.c + "」。" };
}

/* 語詞小卡（圖＋語詞＋一句自己寫的說明） */
var WORDS = [
  { e: SWING, w: "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)", m: "可(ㄎㄜˇ)以(ㄧˇ)坐(ㄗㄨㄛˋ)著(˙ㄓㄜ)盪(ㄉㄤˋ)來(ㄌㄞˊ)盪(ㄉㄤˋ)去(ㄑㄩˋ)" },
  { e: "⛰️", w: "高(ㄍㄠ)山(ㄕㄢ)", m: "很(ㄏㄣˇ)高(ㄍㄠ)的(˙ㄉㄜ)山(ㄕㄢ)" },
  { e: "🌊", w: "大(ㄉㄚˋ)海(ㄏㄞˇ)", m: "好(ㄏㄠˇ)大(ㄉㄚˋ)好(ㄏㄠˇ)大(ㄉㄚˋ)的(˙ㄉㄜ)海(ㄏㄞˇ)" },
  { e: "👫", w: "朋(ㄆㄥˊ)友(ㄧㄡˇ)", m: "常(ㄔㄤˊ)常(ㄔㄤˊ)一(ㄧˋ)起(ㄑㄧˇ)玩(ㄨㄢˊ)的(˙ㄉㄜ)人(ㄖㄣˊ)" },
  { e: "👨‍👩‍👧", w: "我(ㄨㄛˇ)們(˙ㄇㄣ)", m: "我(ㄨㄛˇ)，還(ㄏㄞˊ)有(ㄧㄡˇ)別(ㄅㄧㄝˊ)人(ㄖㄣˊ)" },
  { e: "🤝", w: "一(ㄧˋ)起(ㄑㄧˇ)", m: "大(ㄉㄚˋ)家(ㄐㄧㄚ)做(ㄗㄨㄛˋ)同(ㄊㄨㄥˊ)一(ㄧˊ)件(ㄐㄧㄢˋ)事(ㄕˋ)" }
];

/* 看圖選語詞：opts 第一個是正確答案；沒有寫 q 的就用 PIC_Q */
var PIC_Q = "這(ㄓㄜˋ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？";
var PIC_WORDS = [
  { pic: SWING, opts: ["秋(ㄑㄧㄡ)千(ㄑㄧㄢ)", "高(ㄍㄠ)山(ㄕㄢ)", "大(ㄉㄚˋ)海(ㄏㄞˇ)"] },
  { pic: "⛰️", opts: ["高(ㄍㄠ)山(ㄕㄢ)", "大(ㄉㄚˋ)海(ㄏㄞˇ)", "山(ㄕㄢ)洞(ㄉㄨㄥˋ)"] },
  { pic: "🌊", opts: ["大(ㄉㄚˋ)海(ㄏㄞˇ)", "高(ㄍㄠ)山(ㄕㄢ)", "秋(ㄑㄧㄡ)天(ㄊㄧㄢ)"] },
  { pic: "🍂", opts: ["秋(ㄑㄧㄡ)天(ㄊㄧㄢ)", "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)", "海(ㄏㄞˇ)浪(ㄌㄤˋ)"] },
  { pic: "👫", opts: ["朋(ㄆㄥˊ)友(ㄧㄡˇ)", "大(ㄉㄚˋ)小(ㄒㄧㄠˇ)", "到(ㄉㄠˋ)處(ㄔㄨˋ)"] },
  { pic: "🥾⛰️", opts: ["爬(ㄆㄚˊ)山(ㄕㄢ)", "山(ㄕㄢ)洞(ㄉㄨㄥˋ)", "遲(ㄔˊ)到(ㄉㄠˋ)"] },
  { pic: "⏰🏃", q: "太(ㄊㄞˋ)晚(ㄨㄢˇ)到(ㄉㄠˋ)學(ㄒㄩㄝˊ)校(ㄒㄧㄠˋ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？",
    opts: ["遲(ㄔˊ)到(ㄉㄠˋ)", "到(ㄉㄠˋ)處(ㄔㄨˋ)", "陪(ㄆㄟˊ)伴(ㄅㄢˋ)"] },
  { pic: "🐘🐭", q: "大(ㄉㄚˋ)象(ㄒㄧㄤˋ)很(ㄏㄣˇ)大(ㄉㄚˋ)，老(ㄌㄠˇ)鼠(ㄕㄨˇ)很(ㄏㄣˇ)小(ㄒㄧㄠˇ)。是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？",
    opts: ["大(ㄉㄚˋ)小(ㄒㄧㄠˇ)", "朋(ㄆㄥˊ)友(ㄧㄡˇ)", "秋(ㄑㄧㄡ)天(ㄊㄧㄢ)"] }
];

/* 照樣說一說：「上＋地方」和「好＋人或事」 */
var ALIKE = [
  ["⛰️ 上(ㄕㄤˋ)高(ㄍㄠ)山(ㄕㄢ)", "🚌 上(ㄕㄤˋ)公(ㄍㄨㄥ)車(ㄔㄜ)", "🚂 上(ㄕㄤˋ)火(ㄏㄨㄛˇ)車(ㄔㄜ)", "🏫 上(ㄕㄤˋ)二(ㄦˋ)樓(ㄌㄡˊ)"],
  ["👫 好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", "☀️ 好(ㄏㄠˇ)天(ㄊㄧㄢ)氣(ㄑㄧˋ)", "🏡 好(ㄏㄠˇ)鄰(ㄌㄧㄣˊ)居(ㄐㄩ)", "🧹 好(ㄏㄠˇ)幫(ㄅㄤ)手(ㄕㄡˇ)"]
];

/* 課文分頁：你喜歡和誰一起玩？ */
var PLAY = [
  { e: SWING, t: "盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)" },
  { e: "⚽", t: "踢(ㄊㄧ)球(ㄑㄧㄡˊ)" },
  { e: "🎨", t: "畫(ㄏㄨㄚˋ)圖(ㄊㄨˊ)" },
  { e: "🧩", t: "玩(ㄨㄢˊ)拼(ㄆㄧㄣ)圖(ㄊㄨˊ)" }
];

/* 句型「……一起……」：例句和排句子的題目（句子都是自己造的） */
var PAT_EG = ["我(ㄨㄛˇ)和(ㄏㄢˋ)弟(ㄉㄧˋ)弟(˙ㄉㄧ)一(ㄧˋ)起(ㄑㄧˇ)唱(ㄔㄤˋ)歌(ㄍㄜ)。", "大(ㄉㄚˋ)家(ㄐㄧㄚ)一(ㄧˋ)起(ㄑㄧˇ)吃(ㄔ)午(ㄨˇ)餐(ㄘㄢ)。"];
var ORDER_LABELS = ["誰(ㄕㄟˊ)", "", "做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)事(ㄕˋ)"];
var TOGETHER = "一(ㄧˋ)起(ㄑㄧˇ)";
var ORDER = [
  { pic: "👧🧒🎈", parts: ["我(ㄨㄛˇ)和(ㄏㄢˋ)妹(ㄇㄟˋ)妹(˙ㄇㄟ)", TOGETHER, "玩(ㄨㄢˊ)氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)"], extra: ["高(ㄍㄠ)山(ㄕㄢ)"] },
  { pic: "🐶🐱💨", parts: ["小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)和(ㄏㄢˋ)小(ㄒㄧㄠˇ)貓(ㄇㄠ)", TOGETHER, "跑(ㄆㄠˇ)步(ㄅㄨˋ)"], extra: ["大(ㄉㄚˋ)海(ㄏㄞˇ)"] },
  { pic: "👨‍👩‍👧🍚", parts: ["我(ㄨㄛˇ)們(˙ㄇㄣ)", TOGETHER, "吃(ㄔ)飯(ㄈㄢˋ)"], extra: ["秋(ㄑㄧㄡ)千(ㄑㄧㄢ)"] },
  { pic: "🧒👦⚽", parts: ["我(ㄨㄛˇ)和(ㄏㄢˋ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", TOGETHER, "踢(ㄊㄧ)球(ㄑㄧㄡˊ)"], extra: ["海(ㄏㄞˇ)浪(ㄌㄤˋ)"] },
  { pic: "🐦🐸🎵", parts: ["小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)和(ㄏㄢˋ)青(ㄑㄧㄥ)蛙(ㄨㄚ)", TOGETHER, "唱(ㄔㄤˋ)歌(ㄍㄜ)"], extra: ["山(ㄕㄢ)洞(ㄉㄨㄥˋ)"] },
  { pic: "👵👧📖", parts: ["奶(ㄋㄞˇ)奶(˙ㄋㄞ)和(ㄏㄢˋ)我(ㄨㄛˇ)", TOGETHER, "看(ㄎㄢˋ)書(ㄕㄨ)"], extra: ["秋(ㄑㄧㄡ)天(ㄊㄧㄢ)"] }
];

/* 誰陪我？（按了會念） */
var PEI = [
  "👨 爸(ㄅㄚˋ)爸(˙ㄅㄚ)陪(ㄆㄟˊ)我(ㄨㄛˇ)打(ㄉㄚˇ)球(ㄑㄧㄡˊ)。",
  "👧 姐(ㄐㄧㄝˇ)姐(˙ㄐㄧㄝ)陪(ㄆㄟˊ)我(ㄨㄛˇ)畫(ㄏㄨㄚˋ)圖(ㄊㄨˊ)。",
  "🐕 小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)陪(ㄆㄟˊ)我(ㄨㄛˇ)散(ㄙㄢˋ)步(ㄅㄨˋ)。"
];

/* ── 這一課才有的遊戲的資料 ── */
var UP = "上(ㄕㄤˋ)", DOWN = "下(ㄒㄧㄚˋ)";
/* 1. 盪秋千：聽「我」想去哪裡，按「上」或「下」。d 方向、t 想做什麼、w 那個東西、ok 答對時說的話 */
var SWINGS = [
  { d: "up", t: "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)去(ㄑㄩˋ)高(ㄍㄠ)山(ㄕㄢ)", w: "高(ㄍㄠ)山(ㄕㄢ)", ok: "上(ㄕㄤˋ)高(ㄍㄠ)山(ㄕㄢ)！" },
  { d: "up", t: "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)摸(ㄇㄛ)白(ㄅㄞˊ)雲(ㄩㄣˊ)", w: "白(ㄅㄞˊ)雲(ㄩㄣˊ)", ok: "往(ㄨㄤˇ)上(ㄕㄤˋ)盪(ㄉㄤˋ)，摸(ㄇㄛ)到(ㄉㄠˋ)白(ㄅㄞˊ)雲(ㄩㄣˊ)了(˙ㄌㄜ)！" },
  { d: "up", t: "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)找(ㄓㄠˇ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", w: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", ok: "往(ㄨㄤˇ)上(ㄕㄤˋ)盪(ㄉㄤˋ)，找(ㄓㄠˇ)到(ㄉㄠˋ)小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)了(˙ㄌㄜ)！" },
  { d: "down", t: "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)去(ㄑㄩˋ)大(ㄉㄚˋ)海(ㄏㄞˇ)", w: "大(ㄉㄚˋ)海(ㄏㄞˇ)", ok: "下(ㄒㄧㄚˋ)來(ㄌㄞˊ)，到(ㄉㄠˋ)大(ㄉㄚˋ)海(ㄏㄞˇ)！" },
  { d: "down", t: "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)看(ㄎㄢˋ)小(ㄒㄧㄠˇ)魚(ㄩˊ)", w: "小(ㄒㄧㄠˇ)魚(ㄩˊ)", ok: "往(ㄨㄤˇ)下(ㄒㄧㄚˋ)盪(ㄉㄤˋ)，看(ㄎㄢˋ)到(ㄉㄠˋ)小(ㄒㄧㄠˇ)魚(ㄩˊ)了(˙ㄌㄜ)！" },
  { d: "down", t: "我(ㄨㄛˇ)想(ㄒㄧㄤˇ)找(ㄓㄠˇ)海(ㄏㄞˇ)豚(ㄊㄨㄣˊ)", w: "海(ㄏㄞˇ)豚(ㄊㄨㄣˊ)", ok: "往(ㄨㄤˇ)下(ㄒㄧㄚˋ)盪(ㄉㄤˋ)，找(ㄓㄠˇ)到(ㄉㄠˋ)海(ㄏㄞˇ)豚(ㄊㄨㄣˊ)了(˙ㄌㄜ)！" }
];
var SW_CALL = "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)，";
var SW_ASK = "要(ㄧㄠˋ)往(ㄨㄤˇ)上(ㄕㄤˋ)，還(ㄏㄞˊ)是(ㄕˋ)往(ㄨㄤˇ)下(ㄒㄧㄚˋ)？";
var SW_INTRO = "看(ㄎㄢˋ)圖(ㄊㄨˊ)，聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)想(ㄒㄧㄤˇ)去(ㄑㄩˋ)哪(ㄋㄚˇ)裡(ㄌㄧˇ)，再(ㄗㄞˋ)按(ㄢˋ)「上(ㄕㄤˋ)」或(ㄏㄨㄛˋ)「下(ㄒㄧㄚˋ)」，幫(ㄅㄤ)忙(ㄇㄤˊ)盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)。";
var SW_HINT = {
  up: "在(ㄗㄞˋ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)，要(ㄧㄠˋ)按(ㄢˋ)「上(ㄕㄤˋ)」。",
  down: "在(ㄗㄞˋ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)，要(ㄧㄠˋ)按(ㄢˋ)「下(ㄒㄧㄚˋ)」。"
};
/* 盪秋千的圖：左上是高山（有白雲、小鳥），下面是大海（有小魚、海豚），秋千掛在右邊的樹上。
   .sw-arm 是會轉的那一段（繩子、坐板、小朋友）；.sw-scene 加上 up／down 就會盪上去／盪下來。 */
var SW_SVG = '<svg viewBox="0 0 320 230" role="img" aria-label="盪秋千的圖"><rect width="320" height="230" fill="#dff3ff"/>' +
  '<path d="M96 180 q14 -10 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V230 H96 Z" fill="#5db7f0"/>' +
  '<path d="M-10 230 L58 40 L150 230 Z" fill="#7cc48b"/><path d="M58 40 L43 82 L55 74 L64 86 L76 78 Z" fill="#fff"/>' +
  '<text x="8" y="34" font-size="26">☁️</text><text x="84" y="44" font-size="20">🐦</text>' +
  '<text x="150" y="222" font-size="22">🐟</text><text x="228" y="224" font-size="26">🐬</text>' +
  '<ellipse cx="296" cy="186" rx="30" ry="9" fill="#e8d08a"/><rect x="288" y="16" width="15" height="170" rx="6" fill="#9c6b3f"/>' +
  '<path d="M296 22 H186" stroke="#9c6b3f" stroke-width="9" stroke-linecap="round"/>' +
  '<circle cx="296" cy="12" r="26" fill="#4caf6a"/><circle cx="266" cy="8" r="17" fill="#5fbf7a"/>' +
  '<g class="sw-arm"><path d="M192 22 V142 M208 22 V142" stroke="#8a6d3b" stroke-width="3"/><text x="200" y="140" font-size="34" text-anchor="middle">🧒</text>' +
  '<rect x="181" y="140" width="38" height="8" rx="4" fill="#e76f51"/></g></svg>';

/* 2. 填「上」還是「下」：pos 是說位置的（圖是上下疊起來的兩樣東西），act 是說動作的。a 正確答案：0 上、1 下 */
function ud(top, bottom) { return '<span class="ud"><span>' + top + "</span><span>" + bottom + "</span></span>"; }
var UD_POS = [
  { pic: ud("🐦", "🌳"), q: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)在(ㄗㄞˋ)樹(ㄕㄨˋ)⬜。", a: 0 },
  { pic: ud("🌳", "🐕"), q: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)在(ㄗㄞˋ)樹(ㄕㄨˋ)⬜。", a: 1 },
  { pic: ud("🐱", "🛏️"), q: "小(ㄒㄧㄠˇ)貓(ㄇㄠ)在(ㄗㄞˋ)床(ㄔㄨㄤˊ)⬜。", a: 0 },
  { pic: ud("🛏️", "⚽"), q: "皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)在(ㄗㄞˋ)床(ㄔㄨㄤˊ)⬜。", a: 1 },
  { pic: ud("☁️", "⛰️"), q: "白(ㄅㄞˊ)雲(ㄩㄣˊ)在(ㄗㄞˋ)山(ㄕㄢ)⬜。", a: 0 },
  { pic: ud("🌉", "⛵"), q: "小(ㄒㄧㄠˇ)船(ㄔㄨㄢˊ)在(ㄗㄞˋ)橋(ㄑㄧㄠˊ)⬜。", a: 1 }
];
var UD_ACT = [
  { pic: "🚌", q: "公(ㄍㄨㄥ)車(ㄔㄜ)來(ㄌㄞˊ)了(˙ㄌㄜ)，大(ㄉㄚˋ)家(ㄐㄧㄚ)排(ㄆㄞˊ)隊(ㄉㄨㄟˋ)⬜車(ㄔㄜ)。", a: 0 },
  { pic: "🚌🏫", q: "學(ㄒㄩㄝˊ)校(ㄒㄧㄠˋ)到(ㄉㄠˋ)了(˙ㄌㄜ)，我(ㄨㄛˇ)們(˙ㄇㄣ)要(ㄧㄠˋ)⬜車(ㄔㄜ)了(˙ㄌㄜ)。", a: 1 },
  { pic: "🌧️☂️", q: "⬜雨(ㄩˇ)了(˙ㄌㄜ)，快(ㄎㄨㄞˋ)把(ㄅㄚˇ)雨(ㄩˇ)傘(ㄙㄢˇ)打(ㄉㄚˇ)開(ㄎㄞ)！", a: 1 },
  { pic: "🌇", q: "太(ㄊㄞˋ)陽(ㄧㄤˊ)⬜山(ㄕㄢ)了(˙ㄌㄜ)，天(ㄊㄧㄢ)要(ㄧㄠˋ)黑(ㄏㄟ)了(˙ㄌㄜ)。", a: 1 },
  { pic: "🥾⛰️", q: "我(ㄨㄛˇ)們(˙ㄇㄣ)一(ㄧˋ)起(ㄑㄧˇ)爬(ㄆㄚˊ)⬜高(ㄍㄠ)山(ㄕㄢ)。", a: 0 },
  { pic: "🔔🏃", q: "⬜課(ㄎㄜˋ)了(˙ㄌㄜ)，大(ㄉㄚˋ)家(ㄐㄧㄚ)到(ㄉㄠˋ)外(ㄨㄞˋ)面(ㄇㄧㄢˋ)玩(ㄨㄢˊ)。", a: 1 }
];
var UD_ASK = "⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";
var UD_INTRO = "看(ㄎㄢˋ)圖(ㄊㄨˊ)，念(ㄋㄧㄢˋ)句(ㄐㄩˋ)子(˙ㄗ)，選(ㄒㄩㄢˇ)「上(ㄕㄤˋ)」或(ㄏㄨㄛˋ)「下(ㄒㄧㄚˋ)」。";
function udQ(x) {
  return { pic: x.pic, fixed: true, cols: 2, a: x.a,
    q: "「" + x.q + "」" + UD_ASK,
    say: G1.plain(x.q.replace("⬜", "，什麼，")) + "空格裡要放哪一個字？",
    opts: [UP, DOWN],
    tip: x.q.replace("⬜", x.a === 0 ? UP : DOWN) };
}

/* 小測驗 8 題（自己出的題目）。opts 第一個是正確答案，畫面上會洗牌。 */
var QUIZ = [
  { q: "這(ㄓㄜˋ)一(ㄧˊ)課(ㄎㄜˋ)，「我(ㄨㄛˇ)」的(˙ㄉㄜ)好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)是(ㄕˋ)誰(ㄕㄟˊ)？",
    opts: ["秋(ㄑㄧㄡ)千(ㄑㄧㄢ)", "皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)", "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)"],
    tip: "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)是(ㄕˋ)「我(ㄨㄛˇ)」的(˙ㄉㄜ)好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)。" },
  { q: LISTEN_Q, say: "朋友的朋。是哪一個字？", bare: true, autoSay: true, zyHint: "ㄆㄥˊ",
    opts: ["朋(ㄆㄥˊ)", "明(ㄇㄧㄥˊ)", "月(ㄩㄝˋ)"],
    tip: "朋(ㄆㄥˊ)友(ㄧㄡˇ)的(˙ㄉㄜ)「朋(ㄆㄥˊ)」。" },
  { pic: SWING, q: "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)盪(ㄉㄤˋ)得(˙ㄉㄜ)高(ㄍㄠ)高(ㄍㄠ)的(˙ㄉㄜ)，好(ㄏㄠˇ)像(ㄒㄧㄤˋ)到(ㄉㄠˋ)了(˙ㄌㄜ)哪(ㄋㄚˇ)裡(ㄌㄧˇ)？",
    opts: ["高(ㄍㄠ)山(ㄕㄢ)", "大(ㄉㄚˋ)海(ㄏㄞˇ)", "山(ㄕㄢ)洞(ㄉㄨㄥˋ)"],
    tip: "往(ㄨㄤˇ)上(ㄕㄤˋ)盪(ㄉㄤˋ)，好(ㄏㄠˇ)像(ㄒㄧㄤˋ)上(ㄕㄤˋ)了(˙ㄌㄜ)高(ㄍㄠ)山(ㄕㄢ)。" },
  joinQ({ l: "禾(ㄏㄜˊ)", ln: "禾(ㄏㄜˊ)", r: "火(ㄏㄨㄛˇ)", c: "秋(ㄑㄧㄡ)", w: "秋(ㄑㄧㄡ)天(ㄊㄧㄢ)", others: ["口(ㄎㄡˇ)", "月(ㄩㄝˋ)"] }),
  udQ(UD_POS[2]),
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)句(ㄐㄩˋ)子(˙ㄗ)是(ㄕˋ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)？",
    opts: ["我(ㄨㄛˇ)和(ㄏㄢˋ)哥(ㄍㄜ)哥(˙ㄍㄜ)一(ㄧˋ)起(ㄑㄧˇ)跑(ㄆㄠˇ)步(ㄅㄨˋ)。", "一(ㄧˋ)起(ㄑㄧˇ)我(ㄨㄛˇ)和(ㄏㄢˋ)哥(ㄍㄜ)哥(˙ㄍㄜ)跑(ㄆㄠˇ)步(ㄅㄨˋ)。", "跑(ㄆㄠˇ)步(ㄅㄨˋ)一(ㄧˋ)起(ㄑㄧˇ)哥(ㄍㄜ)哥(˙ㄍㄜ)和(ㄏㄢˋ)我(ㄨㄛˇ)。"],
    tip: "先(ㄒㄧㄢ)說(ㄕㄨㄛ)誰(ㄕㄟˊ)和(ㄏㄢˋ)誰(ㄕㄟˊ)，再(ㄗㄞˋ)說(ㄕㄨㄛ)「一(ㄧˋ)起(ㄑㄧˇ)」做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)事(ㄕˋ)。" },
  { q: "「人(ㄖㄣˊ)山(ㄕㄢ)人(ㄖㄣˊ)海(ㄏㄞˇ)」是(ㄕˋ)說(ㄕㄨㄛ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["人(ㄖㄣˊ)很(ㄏㄣˇ)多(ㄉㄨㄛ)很(ㄏㄣˇ)多(ㄉㄨㄛ)", "山(ㄕㄢ)很(ㄏㄣˇ)高(ㄍㄠ)", "海(ㄏㄞˇ)很(ㄏㄣˇ)大(ㄉㄚˋ)"] },
  { q: "「我(ㄨㄛˇ)⬜你(ㄋㄧˇ)是(ㄕˋ)好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)。」⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？",
    say: "我，什麼，你，是好朋友。空格裡要放哪一個字？",
    opts: ["和(ㄏㄢˋ)", "的(˙ㄉㄜ)", "了(˙ㄌㄜ)"],
    tip: "我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)是(ㄕˋ)好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)。" }
,
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)有(ㄧㄡˇ)「ㄢ」的(˙ㄉㄜ)音(ㄧㄣ)？", opts: [
  "千(ㄑㄧㄢ)",
  "秋(ㄑㄧㄡ)",
  "高(ㄍㄠ)"
], tip: "千(ㄑㄧㄢ)有(ㄧㄡˇ)「ㄢ」，秋(ㄑㄧㄡ)和(ㄏㄢˋ)高(ㄍㄠ)沒(ㄇㄟˊ)有(ㄧㄡˇ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ)輕(ㄑㄧㄥ)聲(ㄕㄥ)？", opts: [
  "們(˙ㄇㄣ)",
  "秋(ㄑㄧㄡ)",
  "高(ㄍㄠ)"
], tip: "我(ㄨㄛˇ)們(˙ㄇㄣ)的(˙ㄉㄜ)「們(˙ㄇㄣ)」。" }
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
  秋: [
    "ㄑㄧㄡˊ",
    "ㄑㄧㄡˋ"
  ],
  千: [
    "ㄑㄧㄢˇ",
    "ㄑㄧㄢˋ"
  ],
  和: [
    "ㄏㄜˊ",
    "ㄏㄜˋ"
  ],
  玩: [
    "ㄨㄢˇ",
    "ㄨㄢˋ"
  ],
  陪: [
    "ㄆㄟ",
    "ㄆㄟˇ"
  ],
  高: [
    "ㄍㄠˇ",
    "ㄍㄠˋ"
  ],
  山: [
    "ㄕㄢˇ",
    "ㄕㄢˋ"
  ],
  到: [
    "ㄉㄠ",
    "ㄉㄠˇ"
  ],
  大: [
    "ㄉㄞˋ",
    "ㄉㄚˊ"
  ],
  海: [
    "ㄏㄞ",
    "ㄏㄞˋ"
  ],
  朋: [
    "ㄆㄥ",
    "ㄆㄥˇ"
  ],
  友: [
    "ㄧㄡ",
    "ㄧㄡˋ"
  ],
  們: [
    "ㄇㄣˊ",
    "ㄇㄣˇ"
  ],
  起: [
    "ㄑㄧˊ",
    "ㄑㄧˋ"
  ]
};
var ZY_PICK_EXTRA = [
  { char: "和", phrase: "我(ㄨㄛˇ)和(ㄏㄢˋ)你(ㄋㄧˇ)", zy: "ㄏㄢˋ", wrong: ["ㄏㄜˊ", "ㄏㄜˋ"] }
];
var FIX_ROUNDS = [
  { parts: ["秋(ㄑㄧㄡ)", "干(ㄍㄢ)", "是(ㄕˋ)", "我(ㄨㄛˇ)", "的(˙ㄉㄜ)", "好(ㄏㄠˇ)", "朋(ㄆㄥˊ)", "友(ㄧㄡˇ)"], wrong: 1, opts: ["千(ㄑㄧㄢ)", "干(ㄍㄢ)", "十(ㄕˊ)"] },
  { parts: ["我(ㄨㄛˇ)", "到(ㄉㄠˋ)", "大(ㄉㄚˋ)", "每(ㄇㄟˇ)", "邊(ㄅㄧㄢ)"], wrong: 3, opts: ["海(ㄏㄞˇ)", "每(ㄇㄟˇ)", "母(ㄇㄨˇ)"] },
  { parts: ["朋(ㄆㄥˊ)", "有(ㄧㄡˇ)", "一(ㄧˋ)", "起(ㄑㄧˇ)", "玩(ㄨㄢˊ)"], wrong: 1, opts: ["友(ㄧㄡˇ)", "有(ㄧㄡˇ)", "右(ㄧㄡˋ)"] },
  { parts: ["倍(ㄅㄟˋ)", "我(ㄨㄛˇ)", "上(ㄕㄤˋ)", "高(ㄍㄠ)", "山(ㄕㄢ)"], wrong: 0, opts: ["陪(ㄆㄟˊ)", "倍(ㄅㄟˋ)", "部(ㄅㄨˋ)"] },
  { parts: ["我(ㄨㄛˇ)", "門(ㄇㄣˊ)", "一(ㄧˋ)", "起(ㄑㄧˇ)", "玩(ㄨㄢˊ)"], wrong: 1, opts: ["們(˙ㄇㄣ)", "門(ㄇㄣˊ)", "朋(ㄆㄥˊ)"] }
];
var FILL_DATA = { pool: [
  "秋(ㄑㄧㄡ)千(ㄑㄧㄢ)",
  "高(ㄍㄠ)山(ㄕㄢ)",
  "大(ㄉㄚˋ)海(ㄏㄞˇ)",
  "朋(ㄆㄥˊ)友(ㄧㄡˇ)",
  "一(ㄧˋ)起(ㄑㄧˇ)",
  "陪(ㄆㄟˊ)我(ㄨㄛˇ)"
], lines: [
  { chunks: ["我(ㄨㄛˇ)和(ㄏㄢˋ)", null, "盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)"], ans: [3] },
  { chunks: ["往(ㄨㄤˇ)上(ㄕㄤˋ)盪(ㄉㄤˋ)，像(ㄒㄧㄤˋ)上(ㄕㄤˋ)了(˙ㄌㄜ)", null], ans: [1] },
  { chunks: ["盪(ㄉㄤˋ)下(ㄒㄧㄚˋ)來(ㄌㄞˊ)，像(ㄒㄧㄤˋ)到(ㄉㄠˋ)了(˙ㄌㄜ)", null], ans: [2] },
  { chunks: [null, "是(ㄕˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)"], ans: [0] },
  { chunks: ["爸(ㄅㄚˋ)爸(˙ㄅㄚ)", null, "玩(ㄨㄢˊ)球(ㄑㄧㄡˊ)"], ans: [5] }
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
    { id: "join", name: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)加(ㄐㄧㄚ)右(ㄧㄡˋ)邊(ㄅㄧㄢ)" },
    { id: "picword", name: "看(ㄎㄢˋ)圖(ㄊㄨˊ)選(ㄒㄩㄢˇ)語(ㄩˇ)詞(ㄘˊ)" },
    { id: "fill", name: "選(ㄒㄩㄢˇ)詞(ㄘˊ)填(ㄊㄧㄢˊ)空(ㄎㄨㄥˋ)" },
    { id: "order", name: "排(ㄆㄞˊ)句(ㄐㄩˋ)子(˙ㄗ)" },
    { id: "fix", name: "改(ㄍㄞˇ)錯(ㄘㄨㄛˋ)字(ㄗˋ)" },
    { id: "swing", name: "盪(ㄉㄤˋ)秋(ㄑㄧㄡ)千(ㄑㄧㄢ)" },
    { id: "updown", name: "填(ㄊㄧㄢˊ)「上(ㄕㄤˋ)」還(ㄏㄞˊ)是(ㄕˋ)「下(ㄒㄧㄚˋ)」" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-rec" && redrawRec) redrawRec(); } });
/* 一個分頁裡的活動都做過，分頁上就打勾 */
function marks() {
  tabs.setDone("p-char", page.count("wrote") >= CHARS.length && page.isDone("listen") && page.isDone("join") && page.isDone("zyPick") && page.isDone("strokes"));
  tabs.setDone("p-word", page.isDone("picword") && page.isDone("fill"));
  tabs.setDone("p-sent", page.isDone("order") && page.isDone("fix"));
  tabs.setDone("p-game", page.isDone("swing") && page.isDone("updown"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
function chip(text) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(text)) + '">' + G1.zy(text) + "</button>"; }
function picCard(x) {
  return '<button type="button" class="g1-pic" data-say="' + G1.esc(G1.plain(x.w + (x.m ? "。" + x.m : ""))) + '"><span class="g1-emo">' + x.e + "</span><span>" + G1.zy(x.w) + "</span>" + (x.m ? "<small>" + G1.zy(x.m) + "</small>" : "") + "</button>";
}

/* ---------------- 課文 ---------------- */
$("playPics").innerHTML = PLAY.map(function (x) { return picCard({ e: x.e, w: x.t }); }).join("");

/* ---------------- 生字 ---------------- */
var cards = G1.charCards({ grid: "charGrid", card: "charCard", pad: "charPad", chars: CHARS, page: page, onChange: marks });
G1.quiz("listenBox", function () {
  return G1.pick(LISTEN, 6).map(function (x) {
    return { q: LISTEN_Q, say: x.say + "。是哪一個字？", bare: true, zyHint: x.zy, opts: x.opts, tip: x.tip };
  });
}, { page: page, id: "listen", autoSay: true, onDone: marks,
     intro: "按(ㄢˋ) 🔊 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });

function zyPickList() {
  var pool = CHARS.filter(function (ch) { return ch.c !== "和"; });
  var base = G1.pick(pool, 6).map(function (ch) {
    return { char: ch.c, q: ZY_PICK_Q, zyOnly: true, say: ch.c + "。要念哪一個？", opts: zyOpts(ch.zy, ZY_ALT[ch.c]),
      tip: "「" + ch.c + "(" + ch.zy + ")」念(ㄋㄧㄢˋ)「" + ch.zy + "」。" };
  });
  return base.concat(ZY_PICK_EXTRA.map(function (x) {
    /* 被考的字不標注音（句子裡、引號裡都用 data-nozy），避免把答案寫在題目上 */
    /* 用 .g1-zc 包住（inline-flex），勿單獨用 .g1-zh（display:block 會整字換行） */
    var bare = '<span class="g1-zc" data-nozy><span class="g1-zh">' + x.char + "</span></span>";
    var shown = x.phrase.replace(new RegExp(x.char + "\\([^)]*\\)", "g"), bare);
    return { q: "「" + shown + "」裡(ㄌㄧˇ)的(˙ㄉㄜ)「" + bare + "」要(ㄧㄠˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
      char: x.char, zyOnly: true, say: "這個字要念哪一個？", opts: zyOpts(x.zy, x.wrong),
      tip: "「" + x.phrase + "」裡(ㄌㄧˇ)的(˙ㄉㄜ)「" + x.char + "(" + x.zy + ")」念(ㄋㄧㄢˋ) " + x.zy + "。" };
  }));
}
G1.quiz("zyPickBox", function () { return G1.pick(zyPickList(), 7); }, { page: page, id: "zyPick", onDone: marks,
     intro: "看(ㄎㄢˋ)大(ㄉㄚˋ)字(ㄗˋ)或(ㄏㄨㄛˋ)句(ㄐㄩˋ)子(˙ㄗ)，選(ㄒㄩㄢˇ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)注(ㄓㄨˋ)音(ㄧㄣ)。" });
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

/* 拼字（這一課的重點：左右合起來的字） */
G1.quiz("joinBox", function () { return G1.shuffle(JOIN).map(joinQ); }, { page: page, id: "join", onDone: marks, intro: JOIN_INTRO });

/* ---------------- 語詞 ---------------- */
$("wordCards").innerHTML = WORDS.map(picCard).join("");
G1.quiz("picBox", function () {
  return G1.pick(PIC_WORDS, 6).map(function (x) { return { pic: x.pic, q: x.q || PIC_Q, opts: x.opts }; });
}, { page: page, id: "picword", onDone: marks });
$("alikeBox").innerHTML = ALIKE.map(function (row) { return '<div class="g1-chips">' + row.map(chip).join("") + "</div>"; }).join("");

/* ---------------- 句子 ---------------- */
$("patEg").innerHTML = PAT_EG.map(function (s) { return chip("🔊 " + s); }).join("");
G1.order("orderBox", ORDER, { page: page, id: "order", labels: ORDER_LABELS, onDone: marks });
$("peiBox").innerHTML = PEI.map(chip).join("");

/* ---------------- 上下（這一課才有） ---------------- */
/* 1. 盪秋千：聽「我想去高山」，按「上」；「我想去大海」，按「下」。秋千會跟著盪上去或盪下來。
      按錯不扣分，會馬上說那個東西在上面還是下面，正確的按鈕會亮起來。 */
(function swingGame() {
  var box = $("swingBox"), seq, i, right, cur, missed;
  function sceneHTML() { return '<div class="sw-scene" data-nozy>' + SW_SVG + "</div>"; }
  function intro() {
    box.innerHTML = sceneHTML() + '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(SW_INTRO) + "</div>" + G1.sayBtn(SW_INTRO) + "</div>" +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + G1.zy(G1.T.start) + "</button></div>";
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() {
    seq = G1.shuffle(SWINGS).map(function (s) { return { s: s, ok: null }; });
    i = 0; right = 0;
    draw();
  }
  function cmd() { return SW_CALL + cur.s.t + "！" + SW_ASK; }
  function draw() {
    cur = seq[i]; missed = false;
    box.innerHTML = G1.progHTML(seq, i) + sceneHTML() +
      '<div class="g1-qrow"><div class="g1-qt sw-cmd">' + G1.zy(cmd()) + "</div>" + G1.sayBtn(cmd(), "念題目") + "</div>" +
      '<div class="sw-btns"><button type="button" class="sw-btn" data-d="up">⬆️ ' + G1.zy(UP) + '</button><button type="button" class="sw-btn" data-d="down">⬇️ ' + G1.zy(DOWN) + "</button></div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(i < seq.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".sw-btn"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
    G1.say(cmd());
  }
  function tap(b) {
    if (b.disabled) return;
    var d = b.getAttribute("data-d"), fb = box.querySelector(".g1-fb");
    if (d === cur.s.d) {
      G1.each(box.querySelectorAll(".sw-btn"), function (x) { x.disabled = true; });
      b.classList.remove("glow"); b.classList.add("hit");
      box.querySelector(".sw-scene").classList.add(d);           /* 秋千盪上去／盪下來 */
      G1.beep(true);
      cur.ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      G1.fb(fb, "good", "✅ " + cur.s.ok);
      G1.say(cur.s.ok);
      box.querySelector(".g1-next").classList.remove("g1-hidden");
    } else {
      var hint = cur.s.w + SW_HINT[cur.s.d];
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      box.querySelector('.sw-btn[data-d="' + cur.s.d + '"]').classList.add("glow");
      G1.fb(fb, "try", "💡 " + hint);
      G1.say(hint);
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("swing", right, seq.length);
    G1.finishPanel(box, right, seq.length, right + 1, begin);
    marks();
  }
  intro();
})();

/* 2. 填「上」還是「下」：位置 3 題＋動作 3 題，每次抽不一樣的（用共用的選擇題） */
G1.quiz("udBox", function () {
  return G1.shuffle(G1.pick(UD_POS, 3).concat(G1.pick(UD_ACT, 3))).map(udQ);
}, { page: page, id: "updown", onDone: marks, intro: UD_INTRO });

/* ---------------- 小測驗 ---------------- */
G1.quiz("quizBox", QUIZ, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, {
  marks: REC.marks, acts: REC.acts,
  onClear: function () { cards.redraw(); marks(); }
});
marks();
})();
