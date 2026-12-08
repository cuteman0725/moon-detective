/* ======================================================================
   一年級國語 第五課〈比一比〉（康軒版一上）── 這一課的資料和遊戲
   共用的功能（注音、念出來、描寫板、選擇題、排句子、紀錄）都在 ../../g1.js。
   做法照第一課的範本（../lesson1/app.js）；「比較」分頁是這一課才有的遊戲。

   資料來源：生字的注音、部首、筆畫、語詞是照課本／自修列的；
   說明、例句、題目都是自己寫的（不照抄自修）。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$;
var PAGE_ID = "chinese-l5";                 /* 紀錄存在 localStorage 的 g1:page:chinese-l5 */
var page = G1.page(PAGE_ID);

/* ---------------- 小圖（行內 SVG／CSS，不用外部圖片） ---------------- */
/* 房子和小朋友：inside=true 人在門裡，false 人在門外 */
function housePic(inside) {
  return '<svg class="l5-svg" viewBox="0 0 120 70" aria-hidden="true">' +
    '<path d="M6 36 L40 8 L74 36 Z" fill="#ffd166" stroke="#b5651d" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="13" y="36" width="54" height="30" fill="#fff6dc" stroke="#b5651d" stroke-width="3"/>' +
    '<rect x="55" y="42" width="12" height="24" fill="#b5651d"/>' +
    '<path d="M2 67 H118" stroke="#7cb518" stroke-width="3" stroke-linecap="round"/>' +
    '<text x="' + (inside ? 33 : 95) + '" y="62" font-size="24" text-anchor="middle">🧒</text></svg>';
}
/* 盒子和小貓：inside=true 貓在盒子裡面，false 貓在盒子外面 */
function boxPic(inside) {
  return '<svg class="l5-svg" viewBox="0 0 120 70" aria-hidden="true">' +
    '<text x="' + (inside ? 42 : 98) + '" y="' + (inside ? 40 : 62) + '" font-size="26" text-anchor="middle">🐱</text>' +
    '<path d="M12 30 V66 H72 V30" fill="#f3d19c" fill-opacity=".85" stroke="#9c6b30" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M2 67 H118" stroke="#7cb518" stroke-width="3" stroke-linecap="round"/></svg>';
}
function barPic(kind) { return '<span class="l5-bars ' + kind + '" aria-hidden="true"><i></i></span>'; }
/* 一筆：點、撇、橫 */
var STROKES = {
  dot:  { svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 11 Q24 16 26 28"/></svg>', t: "一(ㄧˋ)點(ㄉㄧㄢˇ)" },
  pie:  { svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M29 7 Q25 24 10 33"/></svg>', t: "一(ㄧˋ)撇(ㄆㄧㄝˇ)" },
  heng: { svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 20 H34"/></svg>', t: "一(ㄧˋ)橫(ㄏㄥˊ)" }
};
/* 題目上面的圖：「王 ＋ 一點」 */
function plusPic(from, stroke) {
  var s = STROKES[stroke];
  return '<span class="l5-plus"><span class="l5-big">' + G1.zy(from) + '</span><span class="l5-op">＋</span><span class="l5-stroke">' + s.svg + "<span>" + G1.zy(s.t) + "</span></span></span>";
}

/* ---------------- 資料 ---------------- */

/* 生字 14 個：c 字、zy 注音、bs 部首、tot 總筆畫、words 語詞（照自修的生字表和語詞表）、tip 小提醒（自己寫的）、note 給大人看的小字 */
var CHARS = [
  { c: "比", zy: "ㄅㄧˇ", bs: "比(ㄅㄧˇ)", tot: 4,
    words: ["比(ㄅㄧˇ)較(ㄐㄧㄠˋ)", "比(ㄅㄧˇ)賽(ㄙㄞˋ)"],
    tip: "「比(ㄅㄧˇ)」像(ㄒㄧㄤˋ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)站(ㄓㄢˋ)在(ㄗㄞˋ)一(ㄧˋ)起(ㄑㄧˇ)比(ㄅㄧˇ)高(ㄍㄠ)。" },
  { c: "門", zy: "ㄇㄣˊ", bs: "門(ㄇㄣˊ)", tot: 8,
    words: ["房(ㄈㄤˊ)門(ㄇㄣˊ)", "出(ㄔㄨ)門(ㄇㄣˊ)", "門(ㄇㄣˊ)外(ㄨㄞˋ)"],
    tip: "「門(ㄇㄣˊ)」像(ㄒㄧㄤˋ)左(ㄗㄨㄛˇ)右(ㄧㄡˋ)兩(ㄌㄧㄤˇ)扇(ㄕㄢˋ)門(ㄇㄣˊ)。" },
  { c: "裡", zy: "ㄌㄧˇ", bs: "衣(ㄧ)", tot: 12,
    words: ["裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)", "裡(ㄌㄧˇ)頭(˙ㄊㄡ)"],
    note: "給大人：「衣」當部首寫在字的左邊時，寫成「衤」。總筆畫照自修列 12 畫。" },
  { c: "外", zy: "ㄨㄞˋ", bs: "夕(ㄒㄧˋ)", tot: 5,
    words: ["外(ㄨㄞˋ)面(ㄇㄧㄢˋ)", "室(ㄕˋ)外(ㄨㄞˋ)"],
    tip: "「裡(ㄌㄧˇ)」和(ㄏㄢˋ)「外(ㄨㄞˋ)」的(˙ㄉㄜ)意(ㄧˋ)思(˙ㄙ)相(ㄒㄧㄤ)反(ㄈㄢˇ)。" },
  { c: "有", zy: "ㄧㄡˇ", bs: "月(ㄩㄝˋ)", tot: 6,
    words: ["沒(ㄇㄟˊ)有(ㄧㄡˇ)", "有(ㄧㄡˇ)效(ㄒㄧㄠˋ)"] },
  { c: "什", zy: "ㄕㄣˊ", bs: "人(ㄖㄣˊ)", tot: 4,
    words: ["什(ㄕㄣˊ)麼(˙ㄇㄜ)", "為(ㄨㄟˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)"],
    note: "給大人：「人」當部首寫在字的左邊時，寫成「亻」。" },
  { c: "麼", zy: "˙ㄇㄜ", bs: "麻(ㄇㄚˊ)", tot: 14,
    words: ["多(ㄉㄨㄛ)麼(˙ㄇㄜ)", "那(ㄋㄚˋ)麼(˙ㄇㄜ)"],
    tip: "「什(ㄕㄣˊ)麼(˙ㄇㄜ)」的(˙ㄉㄜ)「麼(˙ㄇㄜ)」要(ㄧㄠˋ)念(ㄋㄧㄢˋ)得(˙ㄉㄜ)輕(ㄑㄧㄥ)輕(ㄑㄧㄥ)的(˙ㄉㄜ)。" },
  { c: "不", zy: "ㄅㄨˋ", bs: "一(ㄧ)", tot: 4,
    words: ["不(ㄅㄨˊ)是(ㄕˋ)", "不(ㄅㄨˊ)會(ㄏㄨㄟˋ)", "不(ㄅㄨˋ)同(ㄊㄨㄥˊ)"] },
  { c: "同", zy: "ㄊㄨㄥˊ", bs: "口(ㄎㄡˇ)", tot: 6,
    words: ["相(ㄒㄧㄤ)同(ㄊㄨㄥˊ)", "等(ㄉㄥˇ)同(ㄊㄨㄥˊ)", "不(ㄅㄨˋ)同(ㄊㄨㄥˊ)"] },
  { c: "早", zy: "ㄗㄠˇ", bs: "日(ㄖˋ)", tot: 6,
    words: ["早(ㄗㄠˇ)晨(ㄔㄣˊ)", "清(ㄑㄧㄥ)早(ㄗㄠˇ)", "早(ㄗㄠˇ)上(ㄕㄤˋ)"],
    tip: "「早(ㄗㄠˇ)」和(ㄏㄢˋ)「晚(ㄨㄢˇ)」都(ㄉㄡ)有(ㄧㄡˇ)「日(ㄖˋ)」，「日(ㄖˋ)」就(ㄐㄧㄡˋ)是(ㄕˋ)太(ㄊㄞˋ)陽(ㄧㄤˊ)。" },
  { c: "晚", zy: "ㄨㄢˇ", bs: "日(ㄖˋ)", tot: 11,
    words: ["夜(ㄧㄝˋ)晚(ㄨㄢˇ)", "昨(ㄗㄨㄛˊ)晚(ㄨㄢˇ)", "晚(ㄨㄢˇ)上(ㄕㄤˋ)"] },
  { c: "王", zy: "ㄨㄤˊ", bs: "玉(ㄩˋ)", tot: 4,
    words: ["國(ㄍㄨㄛˊ)王(ㄨㄤˊ)", "王(ㄨㄤˊ)后(ㄏㄡˋ)", "王(ㄨㄤˊ)子(ㄗˇ)"],
    note: "給大人：自修列「王」的部首是「玉」。" },
  { c: "主", zy: "ㄓㄨˇ", bs: "丶(ㄓㄨˇ)", tot: 5,
    words: ["君(ㄐㄩㄣ)主(ㄓㄨˇ)", "車(ㄔㄜ)主(ㄓㄨˇ)", "主(ㄓㄨˇ)人(ㄖㄣˊ)"],
    tip: "「王(ㄨㄤˊ)」的(˙ㄉㄜ)頭(ㄊㄡˊ)上(ㄕㄤˋ)多(ㄉㄨㄛ)一(ㄧˋ)點(ㄉㄧㄢˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)「主(ㄓㄨˇ)」。" },
  { c: "又", zy: "ㄧㄡˋ", bs: "又(ㄧㄡˋ)", tot: 2,
    words: ["又(ㄧㄡˋ)是(ㄕˋ)", "看(ㄎㄢˋ)了(˙ㄌㄜ)又(ㄧㄡˋ)看(ㄎㄢˋ)"] }
];

/* 聽音選字：say 是念出來的提示，opts 第一個是正確答案，另外兩個是長得像或這一課的其他字 */
var LISTEN = [
  { say: "比賽的比", zy: "ㄅㄧˇ", opts: ["比(ㄅㄧˇ)", "北(ㄅㄟˇ)", "化(ㄏㄨㄚˋ)"], tip: "比(ㄅㄧˇ)賽(ㄙㄞˋ)的(˙ㄉㄜ)「比(ㄅㄧˇ)」。" },
  { say: "房門的門", zy: "ㄇㄣˊ", opts: ["門(ㄇㄣˊ)", "們(˙ㄇㄣ)", "問(ㄨㄣˋ)"], tip: "房(ㄈㄤˊ)門(ㄇㄣˊ)的(˙ㄉㄜ)「門(ㄇㄣˊ)」。" },
  { say: "裡面的裡", zy: "ㄌㄧˇ", opts: ["裡(ㄌㄧˇ)", "外(ㄨㄞˋ)", "神(ㄕㄣˊ)"], tip: "裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)「裡(ㄌㄧˇ)」。" },
  { say: "外面的外", zy: "ㄨㄞˋ", opts: ["外(ㄨㄞˋ)", "多(ㄉㄨㄛ)", "名(ㄇㄧㄥˊ)"], tip: "外(ㄨㄞˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)「外(ㄨㄞˋ)」。" },
  { say: "沒有的有", zy: "ㄧㄡˇ", opts: ["有(ㄧㄡˇ)", "月(ㄩㄝˋ)", "左(ㄗㄨㄛˇ)"], tip: "沒(ㄇㄟˊ)有(ㄧㄡˇ)的(˙ㄉㄜ)「有(ㄧㄡˇ)」。" },
  { say: "什麼的什", zy: "ㄕㄣˊ", opts: ["什(ㄕㄣˊ)", "他(ㄊㄚ)", "十(ㄕˊ)"], tip: "什(ㄕㄣˊ)麼(˙ㄇㄜ)的(˙ㄉㄜ)「什(ㄕㄣˊ)」。" },
  { say: "什麼的麼", zy: "˙ㄇㄜ", opts: ["麼(˙ㄇㄜ)", "麻(ㄇㄚˊ)", "同(ㄊㄨㄥˊ)"], tip: "什(ㄕㄣˊ)麼(˙ㄇㄜ)的(˙ㄉㄜ)「麼(˙ㄇㄜ)」。" },
  { say: "不同的不", zy: "ㄅㄨˋ", opts: ["不(ㄅㄨˋ)", "木(ㄇㄨˋ)", "下(ㄒㄧㄚˋ)"], tip: "不(ㄅㄨˋ)同(ㄊㄨㄥˊ)的(˙ㄉㄜ)「不(ㄅㄨˋ)」。" },
  { say: "相同的同", zy: "ㄊㄨㄥˊ", opts: ["同(ㄊㄨㄥˊ)", "回(ㄏㄨㄟˊ)", "向(ㄒㄧㄤˋ)"], tip: "相(ㄒㄧㄤ)同(ㄊㄨㄥˊ)的(˙ㄉㄜ)「同(ㄊㄨㄥˊ)」。" },
  { say: "早上的早", zy: "ㄗㄠˇ", opts: ["早(ㄗㄠˇ)", "日(ㄖˋ)", "草(ㄘㄠˇ)"], tip: "早(ㄗㄠˇ)上(ㄕㄤˋ)的(˙ㄉㄜ)「早(ㄗㄠˇ)」。" },
  { say: "晚上的晚", zy: "ㄨㄢˇ", opts: ["晚(ㄨㄢˇ)", "早(ㄗㄠˇ)", "明(ㄇㄧㄥˊ)"], tip: "晚(ㄨㄢˇ)上(ㄕㄤˋ)的(˙ㄉㄜ)「晚(ㄨㄢˇ)」。" },
  { say: "國王的王", zy: "ㄨㄤˊ", opts: ["王(ㄨㄤˊ)", "主(ㄓㄨˇ)", "玉(ㄩˋ)"], tip: "國(ㄍㄨㄛˊ)王(ㄨㄤˊ)的(˙ㄉㄜ)「王(ㄨㄤˊ)」。" },
  { say: "主人的主", zy: "ㄓㄨˇ", opts: ["主(ㄓㄨˇ)", "王(ㄨㄤˊ)", "住(ㄓㄨˋ)"], tip: "主(ㄓㄨˇ)人(ㄖㄣˊ)的(˙ㄉㄜ)「主(ㄓㄨˇ)」。" },
  { say: "看了又看的又", zy: "ㄧㄡˋ", opts: ["又(ㄧㄡˋ)", "叉(ㄔㄚ)", "文(ㄨㄣˊ)"], tip: "看(ㄎㄢˋ)了(˙ㄌㄜ)又(ㄧㄡˋ)看(ㄎㄢˋ)的(˙ㄉㄜ)「又(ㄧㄡˋ)」。" }
];
var LISTEN_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";

/* 課文分頁「哪裡不同？」的四張卡（說明是自己寫的） */
var DIFF = [
  { p: housePic(true) + housePic(false), w: "門(ㄇㄣˊ)裡(ㄌㄧˇ)門(ㄇㄣˊ)外(ㄨㄞˋ)", m: "一(ㄧˊ)個(˙ㄍㄜ)在(ㄗㄞˋ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)，一(ㄧˊ)個(˙ㄍㄜ)在(ㄗㄞˋ)外(ㄨㄞˋ)面(ㄇㄧㄢˋ)" },
  { p: "🌅🌙", w: "早(ㄗㄠˇ)上(ㄕㄤˋ)晚(ㄨㄢˇ)上(ㄕㄤˋ)", m: "一(ㄧˊ)個(˙ㄍㄜ)天(ㄊㄧㄢ)亮(ㄌㄧㄤˋ)，一(ㄧˊ)個(˙ㄍㄜ)天(ㄊㄧㄢ)黑(ㄏㄟ)" },
  { p: "⛰️", w: "上(ㄕㄤˋ)山(ㄕㄢ)山(ㄕㄢ)上(ㄕㄤˋ)", m: "「上(ㄕㄤˋ)山(ㄕㄢ)」是(ㄕˋ)往(ㄨㄤˇ)山(ㄕㄢ)上(ㄕㄤˋ)走(ㄗㄡˇ)，「山(ㄕㄢ)上(ㄕㄤˋ)」是(ㄕˋ)山(ㄕㄢ)的(˙ㄉㄜ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)" },
  { p: '<span class="l5-two">' + G1.zy("王(ㄨㄤˊ)主(ㄓㄨˇ)") + "</span>", w: "王(ㄨㄤˊ)和(ㄏㄢˋ)主(ㄓㄨˇ)", m: "「主(ㄓㄨˇ)」的(˙ㄉㄜ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)多(ㄉㄨㄛ)了(˙ㄌㄜ)一(ㄧˋ)點(ㄉㄧㄢˇ)" }
];

/* 重要語詞（圖＋語詞＋一句自己寫的說明） */
var WORD_CARDS = [
  { e: housePic(false), w: "門(ㄇㄣˊ)外(ㄨㄞˋ)", m: "走(ㄗㄡˇ)出(ㄔㄨ)門(ㄇㄣˊ)，就(ㄐㄧㄡˋ)到(ㄉㄠˋ)門(ㄇㄣˊ)外(ㄨㄞˋ)" },
  { e: "❓", w: "什(ㄕㄣˊ)麼(˙ㄇㄜ)", m: "不(ㄅㄨˋ)知(ㄓ)道(ㄉㄠˋ)的(˙ㄉㄜ)時(ㄕˊ)候(ㄏㄡˋ)用(ㄩㄥˋ)來(ㄌㄞˊ)問(ㄨㄣˋ)" },
  { e: "🍎🍌", w: "不(ㄅㄨˋ)同(ㄊㄨㄥˊ)", m: "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)" },
  { e: "🌅", w: "早(ㄗㄠˇ)上(ㄕㄤˋ)", m: "天(ㄊㄧㄢ)亮(ㄌㄧㄤˋ)了(˙ㄌㄜ)，要(ㄧㄠˋ)起(ㄑㄧˇ)床(ㄔㄨㄤˊ)了(˙ㄌㄜ)" },
  { e: "🌙", w: "晚(ㄨㄢˇ)上(ㄕㄤˋ)", m: "天(ㄊㄧㄢ)黑(ㄏㄟ)了(˙ㄌㄜ)，要(ㄧㄠˋ)睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)了(˙ㄌㄜ)" },
  { e: "🤴", w: "王(ㄨㄤˊ)子(ㄗˇ)", m: "國(ㄍㄨㄛˊ)王(ㄨㄤˊ)的(˙ㄉㄜ)孩(ㄏㄞˊ)子(˙ㄗ)" },
  { e: "👦🐶", w: "主(ㄓㄨˇ)人(ㄖㄣˊ)", m: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)最(ㄗㄨㄟˋ)聽(ㄊㄧㄥ)主(ㄓㄨˇ)人(ㄖㄣˊ)的(˙ㄉㄜ)話(ㄏㄨㄚˋ)" }
];

/* 看圖選語詞：opts 第一個是正確答案 */
var PIC_Q = "這(ㄓㄜˋ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？";
var PIC_WORDS = [
  { pic: "🌅", opts: ["早(ㄗㄠˇ)上(ㄕㄤˋ)", "晚(ㄨㄢˇ)上(ㄕㄤˋ)", "門(ㄇㄣˊ)外(ㄨㄞˋ)"] },
  { pic: "🌙", opts: ["晚(ㄨㄢˇ)上(ㄕㄤˋ)", "早(ㄗㄠˇ)上(ㄕㄤˋ)", "主(ㄓㄨˇ)人(ㄖㄣˊ)"] },
  { pic: "🤴", opts: ["王(ㄨㄤˊ)子(ㄗˇ)", "主(ㄓㄨˇ)人(ㄖㄣˊ)", "門(ㄇㄣˊ)外(ㄨㄞˋ)"] },
  { pic: "👦🐶", opts: ["主(ㄓㄨˇ)人(ㄖㄣˊ)", "王(ㄨㄤˊ)子(ㄗˇ)", "早(ㄗㄠˇ)上(ㄕㄤˋ)"] },
  { pic: housePic(false), opts: ["門(ㄇㄣˊ)外(ㄨㄞˋ)", "門(ㄇㄣˊ)裡(ㄌㄧˇ)", "晚(ㄨㄢˇ)上(ㄕㄤˋ)"] },
  { pic: housePic(true), opts: ["門(ㄇㄣˊ)裡(ㄌㄧˇ)", "門(ㄇㄣˊ)外(ㄨㄞˋ)", "王(ㄨㄤˊ)子(ㄗˇ)"] },
  { pic: "🍎🍌", opts: ["不(ㄅㄨˋ)同(ㄊㄨㄥˊ)", "相(ㄒㄧㄤ)同(ㄊㄨㄥˊ)", "什(ㄕㄣˊ)麼(˙ㄇㄜ)"] },
  { pic: "🍎🍎", opts: ["相(ㄒㄧㄤ)同(ㄊㄨㄥˊ)", "不(ㄅㄨˋ)同(ㄊㄨㄥˊ)", "沒(ㄇㄟˊ)有(ㄧㄡˇ)"] },
  { pic: "🏆", opts: ["比(ㄅㄧˇ)賽(ㄙㄞˋ)", "比(ㄅㄧˇ)較(ㄐㄧㄠˋ)", "出(ㄔㄨ)門(ㄇㄣˊ)"] },
  { pic: boxPic(true), opts: ["裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)", "外(ㄨㄞˋ)面(ㄇㄧㄢˋ)", "早(ㄗㄠˇ)晨(ㄔㄣˊ)"] }
];

/* 句型「……什麼……」：例句和排句子的題目（句子都是自己造的） */
var PAT_KINDS = ["🧑 什(ㄕㄣˊ)麼(˙ㄇㄜ)人(ㄖㄣˊ)", "🏃 做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)", "🏫 什(ㄕㄣˊ)麼(˙ㄇㄜ)地(ㄉㄧˋ)方(ㄈㄤ)", "⏰ 什(ㄕㄣˊ)麼(˙ㄇㄜ)時(ㄕˊ)候(ㄏㄡˋ)"];
var PAT_EG = ["你(ㄋㄧˇ)在(ㄗㄞˋ)畫(ㄏㄨㄚˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？", "晚(ㄨㄢˇ)上(ㄕㄤˋ)要(ㄧㄠˋ)吃(ㄔ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？"];
var ORDER_Q = "看(ㄎㄢˋ)圖(ㄊㄨˊ)，排(ㄆㄞˊ)出(ㄔㄨ)問(ㄨㄣˋ)句(ㄐㄩˋ)。";
var ORDER = [
  { pic: "🎁❓", end: "？", parts: ["盒(ㄏㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)", "有(ㄧㄡˇ)", "什(ㄕㄣˊ)麼(˙ㄇㄜ)"], extra: ["晚(ㄨㄢˇ)上(ㄕㄤˋ)"] },
  { pic: "👧🖍️❓", end: "？", parts: ["妹(ㄇㄟˋ)妹(˙ㄇㄟ)", "在(ㄗㄞˋ)畫(ㄏㄨㄚˋ)", "什(ㄕㄣˊ)麼(˙ㄇㄜ)"], extra: ["門(ㄇㄣˊ)外(ㄨㄞˋ)"] },
  { pic: "🐶🍽️❓", end: "？", parts: ["小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", "愛(ㄞˋ)吃(ㄔ)", "什(ㄕㄣˊ)麼(˙ㄇㄜ)"], extra: ["早(ㄗㄠˇ)上(ㄕㄤˋ)"] },
  { pic: "🚪👂❓", end: "？", parts: ["門(ㄇㄣˊ)外(ㄨㄞˋ)", "有(ㄧㄡˇ)", "什(ㄕㄣˊ)麼(˙ㄇㄜ)聲(ㄕㄥ)音(ㄧㄣ)"], extra: ["王(ㄨㄤˊ)子(ㄗˇ)"] },
  { pic: "👦🌙❓", end: "？", parts: ["哥(ㄍㄜ)哥(˙ㄍㄜ)", "晚(ㄨㄢˇ)上(ㄕㄤˋ)", "做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)"], extra: ["不(ㄅㄨˋ)同(ㄊㄨㄥˊ)"] },
  { pic: "👉❓", end: "？", parts: ["這(ㄓㄜˋ)", "是(ㄕˋ)", "什(ㄕㄣˊ)麼(˙ㄇㄜ)字(ㄗˋ)"], extra: ["比(ㄅㄧˇ)賽(ㄙㄞˋ)"] }
];

/* 照樣說一說：「○一○」和「門裡門外」這種說法 */
var ALIKE = [
  ["🔍 比(ㄅㄧˇ)一(ㄧˋ)比(ㄅㄧˇ)", "🍚 吃(ㄔ)一(ㄧˋ)吃(ㄔ)", "💭 想(ㄒㄧㄤˇ)一(ㄧˋ)想(ㄒㄧㄤˇ)", "🐸 跳(ㄊㄧㄠˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)", "👂 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)", "🖍️ 畫(ㄏㄨㄚˋ)一(ㄧˊ)畫(ㄏㄨㄚˋ)"],
  ["🚪 門(ㄇㄣˊ)裡(ㄌㄧˇ)門(ㄇㄣˊ)外(ㄨㄞˋ)", "🏠 屋(ㄨ)前(ㄑㄧㄢˊ)屋(ㄨ)後(ㄏㄡˋ)", "🏢 樓(ㄌㄡˊ)上(ㄕㄤˋ)樓(ㄌㄡˊ)下(ㄒㄧㄚˋ)", "🌳 樹(ㄕㄨˋ)上(ㄕㄤˋ)樹(ㄕㄨˋ)下(ㄒㄧㄚˋ)"]
];

/* 相反詞配對：一組三對，每一對 [左邊, 右邊]。p 圖、t 語詞。
   玩一次兩組：先從 OPP_A 抽一組（位置、時間），再從 OPP_B 抽一組。同一組裡不放會混在一起的語詞。 */
var OPP_A = [
  [ [{ p: housePic(true), t: "門(ㄇㄣˊ)裡(ㄌㄧˇ)" }, { p: housePic(false), t: "門(ㄇㄣˊ)外(ㄨㄞˋ)" }],
    [{ p: "🌅", t: "早(ㄗㄠˇ)上(ㄕㄤˋ)" }, { p: "🌙", t: "晚(ㄨㄢˇ)上(ㄕㄤˋ)" }],
    [{ p: "⛰️⬆️", t: "上(ㄕㄤˋ)山(ㄕㄢ)" }, { p: "⛰️⬇️", t: "下(ㄒㄧㄚˋ)山(ㄕㄢ)" }] ],
  [ [{ p: boxPic(true), t: "裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)" }, { p: boxPic(false), t: "外(ㄨㄞˋ)面(ㄇㄧㄢˋ)" }],
    [{ p: "🏢⬆️", t: "樓(ㄌㄡˊ)上(ㄕㄤˋ)" }, { p: "🏢⬇️", t: "樓(ㄌㄡˊ)下(ㄒㄧㄚˋ)" }],
    [{ p: "🍎🍎", t: "相(ㄒㄧㄤ)同(ㄊㄨㄥˊ)" }, { p: "🍎🍌", t: "不(ㄅㄨˋ)同(ㄊㄨㄥˊ)" }] ]
];
var OPP_B = [
  [ [{ p: "🐘", t: "大(ㄉㄚˋ)" }, { p: "🐜", t: "小(ㄒㄧㄠˇ)" }],
    [{ p: "🍓🍓🍓🍓", t: "多(ㄉㄨㄛ)" }, { p: "🍓", t: "少(ㄕㄠˇ)" }],
    [{ p: "⚫", t: "黑(ㄏㄟ)色(ㄙㄜˋ)" }, { p: "⚪", t: "白(ㄅㄞˊ)色(ㄙㄜˋ)" }] ],
  [ [{ p: barPic("long"), t: "長(ㄔㄤˊ)" }, { p: barPic("short"), t: "短(ㄉㄨㄢˇ)" }],
    [{ p: "🦒", t: "高(ㄍㄠ)" }, { p: "🐧", t: "矮(ㄞˇ)" }],
    [{ p: "🍽️🍰", t: "有(ㄧㄡˇ)" }, { p: "🍽️", t: "沒(ㄇㄟˊ)有(ㄧㄡˇ)" }] ]
];
var OPP_INTRO = "點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)，再(ㄗㄞˋ)點(ㄉㄧㄢˇ)另(ㄌㄧㄥˋ)一(ㄧˋ)邊(ㄅㄧㄢ)和(ㄏㄢˋ)它(ㄊㄚ)相(ㄒㄧㄤ)反(ㄈㄢˇ)的(˙ㄉㄜ)語(ㄩˇ)詞(ㄘˊ)。";
var OPP_AND = "和(ㄏㄢˋ)", OPP_ARE = "相(ㄒㄧㄤ)反(ㄈㄢˇ)。", OPP_IS = "的(˙ㄉㄜ)相(ㄒㄧㄤ)反(ㄈㄢˇ)是(ㄕˋ)";
var NEXT_SET = "下(ㄒㄧㄚˋ)一(ㄧˋ)組(ㄗㄨˇ) ➜";

/* 加一筆，變新字：from 原來的字、st 加哪一筆、opts 第一個是正確答案 */
var ADD_TAIL = "變(ㄅㄧㄢˋ)成(ㄔㄥˊ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？", ADD_MORE = "多(ㄉㄨㄛ)了(˙ㄌㄜ)", ADD_IS = "就(ㄐㄧㄡˋ)是(ㄕˋ)";
var ADD = [
  { from: "王(ㄨㄤˊ)", st: "dot", opts: ["主(ㄓㄨˇ)", "土(ㄊㄨˇ)", "五(ㄨˇ)"] },
  { from: "十(ㄕˊ)", st: "pie", opts: ["千(ㄑㄧㄢ)", "干(ㄍㄢ)", "土(ㄊㄨˇ)"] },
  { from: "了(˙ㄌㄜ)", st: "heng", opts: ["子(ㄗˇ)", "小(ㄒㄧㄠˇ)", "字(ㄗˋ)"] },
  { from: "人(ㄖㄣˊ)", st: "heng", opts: ["大(ㄉㄚˋ)", "天(ㄊㄧㄢ)", "太(ㄊㄞˋ)"] },
  { from: "土(ㄊㄨˇ)", st: "heng", opts: ["王(ㄨㄤˊ)", "主(ㄓㄨˇ)", "上(ㄕㄤˋ)"] },
  { from: "口(ㄎㄡˇ)", st: "heng", opts: ["日(ㄖˋ)", "白(ㄅㄞˊ)", "回(ㄏㄨㄟˊ)"] },
  { from: "日(ㄖˋ)", st: "pie", opts: ["白(ㄅㄞˊ)", "目(ㄇㄨˋ)", "早(ㄗㄠˇ)"] },
  { from: "木(ㄇㄨˋ)", st: "pie", opts: ["禾(ㄏㄜˊ)", "本(ㄅㄣˇ)", "米(ㄇㄧˇ)"] }
];
function addItem(x) {
  var st = STROKES[x.st].t;
  return { pic: plusPic(x.from, x.st), opts: x.opts,
    q: "「" + x.from + "」" + ADD_MORE + st + "，" + ADD_TAIL,
    tip: "「" + x.from + "」" + ADD_MORE + st + "，" + ADD_IS + "「" + x.opts[0] + "」。" };
}

/* 誰比較……：兩個選項，第一個是正確答案。選項上面是圖（<b class="l5-oe">）。 */
function oe(e, t, many) { return '<b class="l5-oe' + (many ? " many" : "") + '">' + e + "</b>" + t; }
var CMP = [
  { q: "誰(ㄕㄟˊ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)大(ㄉㄚˋ)？",
    opts: [oe("🐘", "大(ㄉㄚˋ)象(ㄒㄧㄤˋ)"), oe("🐭", "老(ㄌㄠˇ)鼠(ㄕㄨˇ)")],
    tip: "大(ㄉㄚˋ)象(ㄒㄧㄤˋ)比(ㄅㄧˇ)老(ㄌㄠˇ)鼠(ㄕㄨˇ)大(ㄉㄚˋ)。" },
  { q: "誰(ㄕㄟˊ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)小(ㄒㄧㄠˇ)？",
    opts: [oe("🐜", "螞(ㄇㄚˇ)蟻(ㄧˇ)"), oe("🐕", "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)")],
    tip: "螞(ㄇㄚˇ)蟻(ㄧˇ)比(ㄅㄧˇ)小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)小(ㄒㄧㄠˇ)。" },
  { q: "誰(ㄕㄟˊ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)高(ㄍㄠ)？",
    opts: [oe("🦒", "長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)"), oe("🐧", "企(ㄑㄧˋ)鵝(ㄜˊ)")],
    tip: "長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)比(ㄅㄧˇ)企(ㄑㄧˋ)鵝(ㄜˊ)高(ㄍㄠ)。" },
  { q: "誰(ㄕㄟˊ)跑(ㄆㄠˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)快(ㄎㄨㄞˋ)？",
    opts: [oe("🐇", "兔(ㄊㄨˋ)子(˙ㄗ)"), oe("🐢", "烏(ㄨ)龜(ㄍㄨㄟ)")],
    tip: "兔(ㄊㄨˋ)子(˙ㄗ)跑(ㄆㄠˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)烏(ㄨ)龜(ㄍㄨㄟ)快(ㄎㄨㄞˋ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)？",
    opts: [oe("🚆", "火(ㄏㄨㄛˇ)車(ㄔㄜ)"), oe("🚗", "汽(ㄑㄧˋ)車(ㄔㄜ)")],
    tip: "火(ㄏㄨㄛˇ)車(ㄔㄜ)比(ㄅㄧˇ)汽(ㄑㄧˋ)車(ㄔㄜ)長(ㄔㄤˊ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˋ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)多(ㄉㄨㄛ)？",
    opts: [oe("🍎🍎🍎🍎🍎", "五(ㄨˇ)顆(ㄎㄜ)", true), oe("🍎🍎", "兩(ㄌㄧㄤˇ)顆(ㄎㄜ)", true)],
    tip: "五(ㄨˇ)顆(ㄎㄜ)比(ㄅㄧˇ)兩(ㄌㄧㄤˇ)顆(ㄎㄜ)多(ㄉㄨㄛ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˋ)邊(ㄅㄧㄢ)的(˙ㄉㄜ)餅(ㄅㄧㄥˇ)乾(ㄍㄢ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)少(ㄕㄠˇ)？",
    opts: [oe("🍪", "一(ㄧˊ)塊(ㄎㄨㄞˋ)", true), oe("🍪🍪🍪🍪", "四(ㄙˋ)塊(ㄎㄨㄞˋ)", true)],
    tip: "一(ㄧˊ)塊(ㄎㄨㄞˋ)比(ㄅㄧˇ)四(ㄙˋ)塊(ㄎㄨㄞˋ)少(ㄕㄠˇ)。" }
];

/* 小測驗 8 題（自己出的題目）。opts 第一個是正確答案，畫面上會洗牌。 */
var QUIZ = [
  { pic: "🌙⭐", q: "天(ㄊㄧㄢ)黑(ㄏㄟ)了(˙ㄌㄜ)，天(ㄊㄧㄢ)上(ㄕㄤˋ)有(ㄧㄡˇ)星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)。這(ㄓㄜˋ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)時(ㄕˊ)候(ㄏㄡˋ)？",
    opts: ["晚(ㄨㄢˇ)上(ㄕㄤˋ)", "早(ㄗㄠˇ)上(ㄕㄤˋ)", "門(ㄇㄣˊ)外(ㄨㄞˋ)"] },
  { q: LISTEN_Q, say: "國王的王。是哪一個字？", bare: true, autoSay: true, zyHint: "ㄨㄤˊ",
    opts: ["王(ㄨㄤˊ)", "主(ㄓㄨˇ)", "玉(ㄩˋ)"],
    tip: "國(ㄍㄨㄛˊ)王(ㄨㄤˊ)的(˙ㄉㄜ)「王(ㄨㄤˊ)」。" },
  { q: "「晚(ㄨㄢˇ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
    opts: ["日(ㄖˋ)", "月(ㄩㄝˋ)", "口(ㄎㄡˇ)"],
    tip: "「早(ㄗㄠˇ)」和(ㄏㄢˋ)「晚(ㄨㄢˇ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)都(ㄉㄡ)是(ㄕˋ)「日(ㄖˋ)」。" },
  addItem(ADD[0]),
  { pic: boxPic(true), q: "「裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)」的(˙ㄉㄜ)相(ㄒㄧㄤ)反(ㄈㄢˇ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
    opts: ["外(ㄨㄞˋ)面(ㄇㄧㄢˋ)", "上(ㄕㄤˋ)面(ㄇㄧㄢˋ)", "下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)"],
    tip: "「裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)」和(ㄏㄢˋ)「外(ㄨㄞˋ)面(ㄇㄧㄢˋ)」相(ㄒㄧㄤ)反(ㄈㄢˇ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ)問(ㄨㄣˋ)句(ㄐㄩˋ)？",
    opts: ["你(ㄋㄧˇ)在(ㄗㄞˋ)看(ㄎㄢˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？", "我(ㄨㄛˇ)在(ㄗㄞˋ)看(ㄎㄢˋ)書(ㄕㄨ)。", "書(ㄕㄨ)很(ㄏㄣˇ)好(ㄏㄠˇ)看(ㄎㄢˋ)。"],
    tip: "有(ㄧㄡˇ)「什(ㄕㄣˊ)麼(˙ㄇㄜ)」和(ㄏㄢˋ)問(ㄨㄣˋ)號(ㄏㄠˋ)「？」，是(ㄕˋ)問(ㄨㄣˋ)句(ㄐㄩˋ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)和(ㄏㄢˋ)「比(ㄅㄧˇ)一(ㄧˋ)比(ㄅㄧˇ)」很(ㄏㄣˇ)像(ㄒㄧㄤˋ)？",
    opts: ["跳(ㄊㄧㄠˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)", "跳(ㄊㄧㄠˋ)舞(ㄨˇ)", "跳(ㄊㄧㄠˋ)高(ㄍㄠ)"],
    tip: "比(ㄅㄧˇ)一(ㄧˋ)比(ㄅㄧˇ)、跳(ㄊㄧㄠˋ)一(ㄧˊ)跳(ㄊㄧㄠˋ)，中(ㄓㄨㄥ)間(ㄐㄧㄢ)都(ㄉㄡ)有(ㄧㄡˇ)「一(ㄧ)」。" },
  { pic: "🐘🐭", q: "「大(ㄉㄚˋ)象(ㄒㄧㄤˋ)⬜老(ㄌㄠˇ)鼠(ㄕㄨˇ)大(ㄉㄚˋ)。」⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？",
    say: "大象，什麼，老鼠大。格子裡要放哪一個字？",
    opts: ["比(ㄅㄧˇ)", "北(ㄅㄟˇ)", "不(ㄅㄨˋ)"],
    tip: "大(ㄉㄚˋ)象(ㄒㄧㄤˋ)比(ㄅㄧˇ)老(ㄌㄠˇ)鼠(ㄕㄨˇ)大(ㄉㄚˋ)。" }
,
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)有(ㄧㄡˇ)「ㄣ」的(˙ㄉㄜ)音(ㄧㄣ)？", opts: [
  "什(ㄕㄣˊ)",
  "門(ㄇㄣˊ)",
  "王(ㄨㄤˊ)"
], tip: "什(ㄕㄣˊ)麼(˙ㄇㄜ)的(˙ㄉㄜ)「什(ㄕㄣˊ)」。" },
  { q: "「晚(ㄨㄢˇ)上(ㄕㄤˋ)」的(˙ㄉㄜ)「晚(ㄨㄢˇ)」是(ㄕˋ)第(ㄉㄧˋ)三(ㄙㄢ)聲(ㄕㄥ)嗎(˙ㄇㄚ)？", opts: [
  "是(ㄕˋ)",
  "不(ㄅㄨˋ)是(ㄕˋ)",
  "是(ㄕˋ)一(ㄧ)聲(ㄕㄥ)"
], tip: "晚(ㄨㄢˇ)上(ㄕㄤˋ)的(˙ㄉㄜ)「晚(ㄨㄢˇ)」是(ㄕˋ)三(ㄙㄢ)聲(ㄕㄥ)。" }
];

/* cross C1–C6 */

var ZY_PICK_Q = "這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)要(ㄧㄠˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)注(ㄓㄨˋ)音(ㄧㄣ)？";
var ZY_ALT = {
  比: [
    "ㄅㄧˋ",
    "ㄅㄧˊ"
  ],
  門: [
    "ㄇㄣˇ",
    "ㄇㄣˋ"
  ],
  裡: [
    "ㄌㄧˇ",
    "ㄌㄧˊ"
  ],
  外: [
    "ㄨㄞˋ",
    "ㄨㄞˊ"
  ],
  有: [
    "ㄧㄡ",
    "ㄧㄡˋ"
  ],
  什: [
    "ㄕˊ",
    "ㄕˋ"
  ],
  麼: [
    "ㄇㄜˊ",
    "ㄇㄛˊ"
  ],
  不: [
    "ㄅㄨˊ",
    "ㄅㄨˇ"
  ],
  同: [
    "ㄊㄨㄥˋ",
    "ㄊㄨㄥˊ"
  ],
  早: [
    "ㄗㄠˇ",
    "ㄗㄠˋ"
  ],
  晚: [
    "ㄨㄢˇ",
    "ㄨㄢˋ"
  ],
  王: [
    "ㄨㄤˊ",
    "ㄨㄤˇ"
  ],
  主: [
    "ㄓㄨˇ",
    "ㄓㄨˊ"
  ],
  又: [
    "ㄧㄡˋ",
    "ㄧㄡˇ"
  ]
};
var FIX_ROUNDS = [
  {
    parts: [
      "門(ㄇㄣˊ)",
      "裡(ㄌㄧˇ)",
      "很(ㄏㄣˇ)",
      "安(ㄢ)",
      "靜(ㄐㄧㄥˋ)"
    ],
    wrong: 1,
    opts: [
      "裡(ㄌㄧˇ)",
      "外(ㄨㄞˋ)",
      "同(ㄊㄨㄥˊ)"
    ]
  },
  {
    parts: [
      "早(ㄗㄠˇ)",
      "上(ㄕㄤˋ)",
      "和(ㄏㄢˋ)",
      "晚(ㄨㄢˇ)",
      "上(ㄕㄤˋ)",
      "不(ㄅㄨˋ)",
      "同(ㄊㄨㄥˊ)"
    ],
    wrong: 4,
    opts: [
      "晚(ㄨㄢˇ)",
      "早(ㄗㄠˇ)",
      "王(ㄨㄤˊ)"
    ]
  },
  {
    parts: [
      "王(ㄨㄤˊ)",
      "子(ㄗˇ)",
      "和(ㄏㄢˋ)",
      "主(ㄓㄨˇ)",
      "人(ㄖㄣˊ)",
      "不(ㄅㄨˋ)",
      "同(ㄊㄨㄥˊ)"
    ],
    wrong: 0,
    opts: [
      "王(ㄨㄤˊ)",
      "主(ㄓㄨˇ)",
      "又(ㄧㄡˋ)"
    ]
  },
  {
    parts: [
      "比(ㄅㄧˇ)",
      "一(ㄧˇ)",
      "比(ㄅㄧˇ)",
      "，",
      "哪(ㄋㄚˇ)",
      "裡(ㄌㄧˇ)",
      "不(ㄅㄨˋ)",
      "同(ㄊㄨㄥˊ)"
    ],
    wrong: 1,
    opts: [
      "比(ㄅㄧˇ)",
      "北(ㄅㄟˇ)",
      "門(ㄇㄣˊ)"
    ]
  },
  {
    parts: [
      "有(ㄧㄡˇ)",
      "什(ㄕㄣˊ)",
      "麼(˙ㄇㄜ)",
      "不(ㄅㄨˋ)",
      "同(ㄊㄨㄥˊ)",
      "？"
    ],
    wrong: 2,
    opts: [
      "麼(˙ㄇㄜ)",
      "麻(ㄇㄚˊ)",
      "同(ㄊㄨㄥˊ)"
    ]
  }
];
var FILL_DATA = { pool: [
  "門(ㄇㄣˊ)裡(ㄌㄧˇ)",
  "門(ㄇㄣˊ)外(ㄨㄞˋ)",
  "早(ㄗㄠˇ)上(ㄕㄤˋ)",
  "晚(ㄨㄢˇ)上(ㄕㄤˋ)",
  "比(ㄅㄧˇ)一(ㄧˋ)比(ㄅㄧˇ)",
  "什(ㄕㄣˊ)麼(˙ㄇㄜ)"
], lines: [
  {
    chunks: [
      "出(ㄔㄨ)",
      "門(ㄇㄣˊ)，就(ㄐㄧㄡˋ)到(ㄉㄠˋ)",
      null
    ],
    ans: [
      1
    ]
  },
  {
    chunks: [
      null,
      "，",
      "太(ㄊㄞˋ)",
      "陽(ㄧㄤˊ)",
      "出(ㄔㄨ)",
      "來(ㄌㄞˊ)了(˙ㄌㄜ)"
    ],
    ans: [
      2
    ]
  },
  {
    chunks: [
      "天(ㄊㄧㄢ)",
      "黑(ㄏㄟ)了(˙ㄌㄜ)，是(ㄕˋ)",
      null
    ],
    ans: [
      3
    ]
  },
  {
    chunks: [
      "你(ㄋㄧˇ)的(˙ㄉㄜ)",
      null,
      "和(ㄏㄢˋ)",
      "我(ㄨㄛˇ)",
      "的(˙ㄉㄜ)",
      "不(ㄅㄨˋ)",
      "同(ㄊㄨㄥˊ)"
    ],
    ans: [
      4
    ]
  },
  {
    chunks: [
      "你(ㄋㄧˇ)在(ㄗㄞˋ)",
      null,
      "？"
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
    { id: "opp", name: "相(ㄒㄧㄤ)反(ㄈㄢˇ)詞(ㄘˊ)配(ㄆㄟˋ)對(ㄉㄨㄟˋ)" },
    { id: "addstroke", name: "加(ㄐㄧㄚ)一(ㄧˋ)筆(ㄅㄧˇ)，變(ㄅㄧㄢˋ)新(ㄒㄧㄣ)字(ㄗˋ)" },
    { id: "cmp", name: "誰(ㄕㄟˊ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)" },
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
  tabs.setDone("p-cmp", page.isDone("opp") && page.isDone("addstroke") && page.isDone("cmp"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
function picCard(pic, w, m) {
  return '<button type="button" class="g1-pic" data-say="' + G1.esc(G1.plain(w + "。" + m)) + '"><span class="g1-emo">' + pic + "</span><span>" + G1.zy(w) + "</span><small>" + G1.zy(m) + "</small></button>";
}
function chips(list, speaker) {
  return list.map(function (s) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(s)) + '">' + (speaker ? "🔊 " : "") + G1.zy(s) + "</button>"; }).join("");
}

/* ---------------- 課文 ---------------- */
$("diffPics").innerHTML = DIFF.map(function (x) { return picCard(x.p, x.w, x.m); }).join("");

/* ---------------- 生字 ---------------- */
var cards = G1.charCards({ grid: "charGrid", card: "charCard", pad: "charPad", chars: CHARS, page: page, onChange: marks });
G1.quiz("listenBox", function () {
  return G1.pick(LISTEN, 7).map(function (x) {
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
$("wordCards").innerHTML = WORD_CARDS.map(function (x) { return picCard(x.e, x.w, x.m); }).join("");
G1.quiz("picBox", function () {
  return G1.pick(PIC_WORDS, 6).map(function (x) { return { pic: x.pic, q: PIC_Q, opts: x.opts }; });
}, { page: page, id: "picword", onDone: marks });

/* ---------------- 句子 ---------------- */
$("patKinds").innerHTML = chips(PAT_KINDS);
$("patEg").innerHTML = chips(PAT_EG, true);
G1.order("orderBox", ORDER, { page: page, id: "order", q: ORDER_Q, onDone: marks });
$("alikeBox").innerHTML = ALIKE.map(function (g) { return '<div class="g1-chips">' + chips(g) + "</div>"; }).join("");

/* ---------------- 比較（這一課才有） ---------------- */
/* 1. 相反詞配對：左邊三個、右邊三個。點一個（會念），再點另一邊和它相反的。
      配錯不扣分：馬上說出正確的那一個，而且讓它亮起來。 */
(function oppGame() {
  var box = $("oppBox"), sets, r, right, done, total, prog, sel, missed, deck, btns;
  function begin() {
    sets = [G1.pick(OPP_A, 1)[0], G1.pick(OPP_B, 1)[0]];
    total = sets[0].length + sets[1].length;
    prog = [];
    for (var k = 0; k < total; k++) prog.push({ ok: null });
    r = 0; right = 0; done = 0;
    draw();
  }
  function draw() {
    var set = sets[r];
    sel = null; missed = {};
    var L = G1.shuffle(set.map(function (p, k) { return { k: k, side: 0, d: p[0] }; }));
    var R = G1.shuffle(set.map(function (p, k) { return { k: k, side: 1, d: p[1] }; }));
    deck = L.concat(R);
    deck.forEach(function (c, idx) { c.i = idx; c.done = false; });
    function cardHTML(c) { return '<button type="button" class="l5-card" data-i="' + c.i + '"><span class="l5-pic">' + c.d.p + "</span><span>" + G1.zy(c.d.t) + "</span></button>"; }
    box.innerHTML = G1.progHTML(prog, done) +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(OPP_INTRO) + "</div>" + G1.sayBtn(OPP_INTRO, "念說明") + "</div>" +
      '<div class="l5-board"><div class="l5-col">' + L.map(cardHTML).join("") + '</div><div class="l5-col">' + R.map(cardHTML).join("") + "</div></div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(r < sets.length - 1 ? NEXT_SET : G1.T.seeResult) + "</button></div>";
    btns = box.querySelectorAll(".l5-card");
    G1.each(btns, function (b) { b.addEventListener("click", function () { tap(+b.getAttribute("data-i")); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { r++; if (r < sets.length) draw(); else finish(); });
  }
  function partner(c) { for (var k = 0; k < deck.length; k++) if (deck[k].k === c.k && deck[k].side !== c.side) return deck[k]; return null; }
  function clearGlow() { G1.each(btns, function (b) { b.classList.remove("glow"); }); }
  function tap(i) {
    var c = deck[i], b = btns[i], fb = box.querySelector(".g1-fb");
    if (c.done) return;
    if (!sel || sel.side === c.side) {            /* 選一個（或同一邊換一個） */
      if (sel) btns[sel.i].classList.remove("sel");
      clearGlow();
      sel = c;
      b.classList.add("sel");
      G1.fb(fb, "");
      G1.say(c.d.t);
      return;
    }
    if (sel.k === c.k) {                           /* 配對了 */
      var a = sel.side === 0 ? sel : c, z = sel.side === 0 ? c : sel, first = !missed[c.k];
      [a, z].forEach(function (x) { x.done = true; var e = btns[x.i]; e.classList.remove("sel", "glow", "try"); e.classList.add("ok"); e.disabled = true; });
      sel = null;
      G1.beep(true);
      prog[done].ok = first;
      done++;
      if (first) { right++; page.addStars(1, b); }
      box.querySelector(".g1-prog").outerHTML = G1.progHTML(prog, done);
      var msg = "「" + a.d.t + "」" + OPP_AND + "「" + z.d.t + "」" + OPP_ARE;
      G1.fb(fb, "good", "✅ " + msg);
      G1.say(msg);
      if (deck.every(function (x) { return x.done; })) box.querySelector(".g1-next").classList.remove("g1-hidden");
    } else {                                       /* 配錯：告訴他正確的那一個 */
      var p = partner(sel), tip = "「" + sel.d.t + "」" + OPP_IS + "「" + p.d.t + "」。";
      missed[sel.k] = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      clearGlow();
      btns[p.i].classList.add("glow");
      G1.fb(fb, "try", "💡 " + tip);
      G1.say(tip);
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("opp", right, total);
    G1.finishPanel(box, right, total, right + 1, begin);
    marks();
  }
  begin();
})();

/* 2. 加一筆，變新字（用共用的選擇題；題目上面的圖是「王 ＋ 一點」） */
G1.quiz("addBox", function () { return G1.pick(ADD, 6).map(addItem); }, { page: page, id: "addstroke", onDone: marks });

/* 3. 誰比較……（用共用的選擇題，兩個選項） */
G1.quiz("cmpBox", function () {
  return G1.pick(CMP, 6).map(function (x) { return { q: x.q, opts: x.opts, tip: x.tip, cols: 2 }; });
}, { page: page, id: "cmp", onDone: marks });

/* ---------------- 小測驗 ---------------- */
G1.quiz("quizBox", QUIZ, { page: page, id: "quiz", bonus: 2, onDone: marks });

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, {
  marks: REC.marks, acts: REC.acts,
  onClear: function () { cards.redraw(); marks(); }
});
marks();
})();
