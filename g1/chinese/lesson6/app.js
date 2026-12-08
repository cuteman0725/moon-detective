/* ======================================================================
   一年級國語 第六課〈小路〉（康軒版一上）── 這一課的資料和遊戲
   共用的功能（注音、念出來、描寫板、選擇題、排句子、紀錄）都在 ../../g1.js。
   做法照第一課的範本（../lesson1/app.js）；「開花」分頁是這一課才有的遊戲。

   資料來源：生字的注音、部首、筆畫、語詞是照課本／自修列的；
   說明、例句、題目都是自己寫的（不照抄自修）。
   ====================================================================== */
(function () {
"use strict";
var $ = G1.$;
var PAGE_ID = "chinese-l6";                 /* 紀錄存在 localStorage 的 g1:page:chinese-l6 */
var page = G1.page(PAGE_ID);

/* ---------------- 小圖（行內 SVG，不用外部圖片） ---------------- */
/* 草地上彎彎的小路，兩旁有小白花和小紅花 */
var PATH_PIC = '<svg class="l6-svg" viewBox="0 0 120 70" aria-hidden="true">' +
  '<rect width="120" height="70" rx="10" fill="#bfe8b0"/>' +
  '<path d="M-6 60 C28 58 34 38 60 36 S92 20 126 12" fill="none" stroke="#f1dfa8" stroke-width="13" stroke-linecap="round"/>' +
  '<g fill="#fff" stroke="#e0a800" stroke-width="1.5"><circle cx="20" cy="40" r="4"/><circle cx="52" cy="20" r="4"/><circle cx="86" cy="46" r="4"/><circle cx="104" cy="36" r="4"/></g>' +
  '<g fill="#e63946"><circle cx="34" cy="26" r="4"/><circle cx="64" cy="56" r="4"/><circle cx="80" cy="12" r="4"/><circle cx="40" cy="62" r="4"/></g></svg>';
/* 小白花、小紅花：emoji 的花每一台平板顏色不一樣（有的 🌼 是黃的），所以自己畫。c 給 "r" 是紅花，其他是白花 */
function flower(c) {
  var red = c === "r", h = '<svg class="l6-fl" viewBox="0 0 40 40" aria-hidden="true"><g fill="' + (red ? "#e63946" : "#fff") + '" stroke="' + (red ? "#a61e2b" : "#b99a3a") + '" stroke-width="1.6">';
  for (var k = 0; k < 6; k++) {
    var a = Math.PI / 3 * k - Math.PI / 2;
    h += '<circle cx="' + (20 + 11.5 * Math.cos(a)).toFixed(1) + '" cy="' + (20 + 11.5 * Math.sin(a)).toFixed(1) + '" r="7.6"/>';
  }
  return h + '</g><circle cx="20" cy="20" r="6.2" fill="#ffc300" stroke="#b8860b" stroke-width="1.2"/></svg>';
}
var WHITE = flower("w"), RED = flower("r");
/* 一條線的兩頭：其中一頭亮起來 */
var END_PIC = '<svg class="l6-svg" viewBox="0 0 120 70" aria-hidden="true">' +
  '<path d="M16 35 H104" stroke="#d9b86c" stroke-width="10" stroke-linecap="round"/>' +
  '<circle cx="16" cy="35" r="11" fill="#ff6b9a"/><circle cx="104" cy="35" r="9" fill="#fff" stroke="#d9b86c" stroke-width="4"/></svg>';

/* ---------------- 資料 ---------------- */

/* 生字 13 個：c 字、zy 注音、bs 部首、tot 總筆畫、words 語詞（照自修的生字表和語詞表）、tip 小提醒（自己寫的）、note 給大人看的小字 */
var CHARS = [
  { c: "路", zy: "ㄌㄨˋ", bs: "足(ㄗㄨˊ)", tot: 13,
    words: ["馬(ㄇㄚˇ)路(ㄌㄨˋ)", "道(ㄉㄠˋ)路(ㄌㄨˋ)", "小(ㄒㄧㄠˇ)路(ㄌㄨˋ)"],
    tip: "走(ㄗㄡˇ)路(ㄌㄨˋ)要(ㄧㄠˋ)用(ㄩㄥˋ)腳(ㄐㄧㄠˇ)。「足(ㄗㄨˊ)」就(ㄐㄧㄡˋ)是(ㄕˋ)腳(ㄐㄧㄠˇ)，所(ㄙㄨㄛˇ)以(ㄧˇ)「路(ㄌㄨˋ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)「足(ㄗㄨˊ)」。" },
  { c: "長", zy: "ㄔㄤˊ", bs: "長(ㄔㄤˊ)", tot: 8,
    words: ["長(ㄔㄤˊ)跑(ㄆㄠˇ)", "長(ㄔㄤˊ)程(ㄔㄥˊ)"],
    tip: "很(ㄏㄣˇ)長(ㄔㄤˊ)的(˙ㄉㄜ)「長(ㄔㄤˊ)」；長(ㄓㄤˇ)大(ㄉㄚˋ)的(˙ㄉㄜ)「長(ㄓㄤˇ)」，念(ㄋㄧㄢˋ)法(ㄈㄚˇ)不(ㄅㄨˋ)同(ㄊㄨㄥˊ)。",
    note: "給大人：「長」是多音字（ㄔㄤˊ 長短、長頸鹿／ㄓㄤˇ 長大、生長），「開花」分頁有練習。" },
  { c: "白", zy: "ㄅㄞˊ", bs: "白(ㄅㄞˊ)", tot: 5,
    words: ["白(ㄅㄞˊ)紙(ㄓˇ)", "白(ㄅㄞˊ)雲(ㄩㄣˊ)", "白(ㄅㄞˊ)花(ㄏㄨㄚ)"],
    tip: "「日(ㄖˋ)」的(˙ㄉㄜ)上(ㄕㄤˋ)面(ㄇㄧㄢˋ)多(ㄉㄨㄛ)一(ㄧˋ)撇(ㄆㄧㄝˇ)，就(ㄐㄧㄡˋ)是(ㄕˋ)「白(ㄅㄞˊ)」。" },
  { c: "花", zy: "ㄏㄨㄚ", bs: "艸(ㄘㄠˇ)", tot: 8,
    words: ["花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)", "花(ㄏㄨㄚ)香(ㄒㄧㄤ)"],
    note: "給大人：「艸」當部首寫在字的上面時，寫成「艹」。" },
  { c: "紅", zy: "ㄏㄨㄥˊ", bs: "糸(ㄇㄧˋ)", tot: 9,
    words: ["紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)", "紅(ㄏㄨㄥˊ)豆(ㄉㄡˋ)", "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)"],
    note: "給大人：「糸」當部首寫在字的左邊時，寫成「糹」。" },
  { c: "走", zy: "ㄗㄡˇ", bs: "走(ㄗㄡˇ)", tot: 7,
    words: ["走(ㄗㄡˇ)路(ㄌㄨˋ)", "行(ㄒㄧㄥˊ)走(ㄗㄡˇ)"] },
  { c: "在", zy: "ㄗㄞˋ", bs: "土(ㄊㄨˇ)", tot: 6,
    words: ["在(ㄗㄞˋ)家(ㄐㄧㄚ)", "現(ㄒㄧㄢˋ)在(ㄗㄞˋ)"],
    tip: "「在(ㄗㄞˋ)」的(˙ㄉㄜ)裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)是(ㄕˋ)「土(ㄊㄨˇ)」。" },
  { c: "向", zy: "ㄒㄧㄤˋ", bs: "口(ㄎㄡˇ)", tot: 6,
    words: ["向(ㄒㄧㄤˋ)上(ㄕㄤˋ)", "向(ㄒㄧㄤˋ)前(ㄑㄧㄢˊ)看(ㄎㄢˋ)"] },
  { c: "說", zy: "ㄕㄨㄛ", bs: "言(ㄧㄢˊ)", tot: 14,
    words: ["說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)", "說(ㄕㄨㄛ)謊(ㄏㄨㄤˇ)"],
    tip: "「說(ㄕㄨㄛ)」和(ㄏㄢˋ)「話(ㄏㄨㄚˋ)」的(˙ㄉㄜ)左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)都(ㄉㄡ)是(ㄕˋ)「言(ㄧㄢˊ)」。" },
  { c: "朵", zy: "ㄉㄨㄛˇ", bs: "木(ㄇㄨˋ)", tot: 6,
    words: ["花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)", "雲(ㄩㄣˊ)朵(ㄉㄨㄛˇ)"],
    tip: "一(ㄧˋ)朵(ㄉㄨㄛˇ)花(ㄏㄨㄚ)、一(ㄧˋ)朵(ㄉㄨㄛˇ)雲(ㄩㄣˊ)，都(ㄉㄡ)用(ㄩㄥˋ)「朵(ㄉㄨㄛˇ)」。" },
  { c: "從", zy: "ㄘㄨㄥˊ", bs: "彳(ㄔˋ)", tot: 11,
    words: ["從(ㄘㄨㄥˊ)來(ㄌㄞˊ)", "從(ㄘㄨㄥˊ)此(ㄘˇ)"] },
  { c: "頭", zy: "ㄊㄡˊ", bs: "頁(ㄧㄝˋ)", tot: 16,
    words: ["開(ㄎㄞ)頭(ㄊㄡˊ)", "源(ㄩㄢˊ)頭(ㄊㄡˊ)", "一(ㄧˋ)頭(ㄊㄡˊ)"] },
  { c: "那", zy: "ㄋㄚˋ", bs: "邑(ㄧˋ)", tot: 7,
    words: ["那(ㄋㄚˋ)天(ㄊㄧㄢ)", "那(ㄋㄚˋ)些(ㄒㄧㄝ)"],
    tip: "近(ㄐㄧㄣˋ)的(˙ㄉㄜ)用(ㄩㄥˋ)「這(ㄓㄜˋ)」，遠(ㄩㄢˇ)的(˙ㄉㄜ)用(ㄩㄥˋ)「那(ㄋㄚˋ)」。",
    note: "給大人：「邑」當部首寫在字的右邊時，寫成「阝」。" }
];

/* 聽音選字：say 是念出來的提示，opts 第一個是正確答案，另外兩個是長得像或這一課的其他字 */
var LISTEN = [
  { say: "馬路的路", zy: "ㄌㄨˋ", opts: ["路(ㄌㄨˋ)", "跑(ㄆㄠˇ)", "跳(ㄊㄧㄠˋ)"], tip: "馬(ㄇㄚˇ)路(ㄌㄨˋ)的(˙ㄉㄜ)「路(ㄌㄨˋ)」。" },
  { say: "很長的長", zy: "ㄔㄤˊ", opts: ["長(ㄔㄤˊ)", "高(ㄍㄠ)", "馬(ㄇㄚˇ)"], tip: "很(ㄏㄣˇ)長(ㄔㄤˊ)的(˙ㄉㄜ)「長(ㄔㄤˊ)」。" },
  { say: "白色的白", zy: "ㄅㄞˊ", opts: ["白(ㄅㄞˊ)", "日(ㄖˋ)", "自(ㄗˋ)"], tip: "白(ㄅㄞˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)「白(ㄅㄞˊ)」。" },
  { say: "花朵的花", zy: "ㄏㄨㄚ", opts: ["花(ㄏㄨㄚ)", "草(ㄘㄠˇ)", "化(ㄏㄨㄚˋ)"], tip: "花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)的(˙ㄉㄜ)「花(ㄏㄨㄚ)」。" },
  { say: "紅色的紅", zy: "ㄏㄨㄥˊ", opts: ["紅(ㄏㄨㄥˊ)", "綠(ㄌㄩˋ)", "江(ㄐㄧㄤ)"], tip: "紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)「紅(ㄏㄨㄥˊ)」。" },
  { say: "走路的走", zy: "ㄗㄡˇ", opts: ["走(ㄗㄡˇ)", "起(ㄑㄧˇ)", "足(ㄗㄨˊ)"], tip: "走(ㄗㄡˇ)路(ㄌㄨˋ)的(˙ㄉㄜ)「走(ㄗㄡˇ)」。" },
  { say: "現在的在", zy: "ㄗㄞˋ", opts: ["在(ㄗㄞˋ)", "左(ㄗㄨㄛˇ)", "右(ㄧㄡˋ)"], tip: "現(ㄒㄧㄢˋ)在(ㄗㄞˋ)的(˙ㄉㄜ)「在(ㄗㄞˋ)」。" },
  { say: "向前看的向", zy: "ㄒㄧㄤˋ", opts: ["向(ㄒㄧㄤˋ)", "同(ㄊㄨㄥˊ)", "回(ㄏㄨㄟˊ)"], tip: "向(ㄒㄧㄤˋ)前(ㄑㄧㄢˊ)看(ㄎㄢˋ)的(˙ㄉㄜ)「向(ㄒㄧㄤˋ)」。" },
  { say: "說話的說", zy: "ㄕㄨㄛ", opts: ["說(ㄕㄨㄛ)", "話(ㄏㄨㄚˋ)", "誰(ㄕㄟˊ)"], tip: "說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)的(˙ㄉㄜ)「說(ㄕㄨㄛ)」。" },
  { say: "花朵的朵", zy: "ㄉㄨㄛˇ", opts: ["朵(ㄉㄨㄛˇ)", "木(ㄇㄨˋ)", "本(ㄅㄣˇ)"], tip: "花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)的(˙ㄉㄜ)「朵(ㄉㄨㄛˇ)」。" },
  { say: "從來的從", zy: "ㄘㄨㄥˊ", opts: ["從(ㄘㄨㄥˊ)", "很(ㄏㄣˇ)", "後(ㄏㄡˋ)"], tip: "從(ㄘㄨㄥˊ)來(ㄌㄞˊ)的(˙ㄉㄜ)「從(ㄘㄨㄥˊ)」。" },
  { say: "開頭的頭", zy: "ㄊㄡˊ", opts: ["頭(ㄊㄡˊ)", "頁(ㄧㄝˋ)", "題(ㄊㄧˊ)"], tip: "開(ㄎㄞ)頭(ㄊㄡˊ)的(˙ㄉㄜ)「頭(ㄊㄡˊ)」。" },
  { say: "那些的那", zy: "ㄋㄚˋ", opts: ["那(ㄋㄚˋ)", "哪(ㄋㄚˇ)", "都(ㄉㄡ)"], tip: "那(ㄋㄚˋ)些(ㄒㄧㄝ)的(˙ㄉㄜ)「那(ㄋㄚˋ)」。" }
];
var LISTEN_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)？";

/* 重要語詞（圖＋語詞＋一句自己寫的說明） */
var WORD_CARDS = [
  { e: PATH_PIC, w: "小(ㄒㄧㄠˇ)路(ㄌㄨˋ)", m: "比(ㄅㄧˇ)馬(ㄇㄚˇ)路(ㄌㄨˋ)小(ㄒㄧㄠˇ)的(˙ㄉㄜ)路(ㄌㄨˋ)" },
  { e: WHITE, w: "白(ㄅㄞˊ)花(ㄏㄨㄚ)", m: "白(ㄅㄞˊ)白(ㄅㄞˊ)的(˙ㄉㄜ)花(ㄏㄨㄚ)" },
  { e: RED, w: "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", m: "紅(ㄏㄨㄥˊ)紅(ㄏㄨㄥˊ)的(˙ㄉㄜ)花(ㄏㄨㄚ)" },
  { e: END_PIC, w: "一(ㄧˋ)頭(ㄊㄡˊ)", m: "路(ㄌㄨˋ)有(ㄧㄡˇ)兩(ㄌㄧㄤˇ)頭(ㄊㄡˊ)：這(ㄓㄜˋ)一(ㄧˋ)頭(ㄊㄡˊ)和(ㄏㄢˋ)那(ㄋㄚˋ)一(ㄧˋ)頭(ㄊㄡˊ)" },
  { e: "🛣️", w: "馬(ㄇㄚˇ)路(ㄌㄨˋ)", m: "車(ㄔㄜ)子(˙ㄗ)走(ㄗㄡˇ)的(˙ㄉㄜ)大(ㄉㄚˋ)路(ㄌㄨˋ)" },
  { e: "🚶", w: "走(ㄗㄡˇ)路(ㄌㄨˋ)", m: "用(ㄩㄥˋ)腳(ㄐㄧㄠˇ)一(ㄧˊ)步(ㄅㄨˋ)一(ㄧˊ)步(ㄅㄨˋ)走(ㄗㄡˇ)" }
];

/* 看圖選語詞：opts 第一個是正確答案 */
var PIC_Q = "這(ㄓㄜˋ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)？";
var PIC_WORDS = [
  { pic: WHITE, opts: ["白(ㄅㄞˊ)花(ㄏㄨㄚ)", "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", "白(ㄅㄞˊ)雲(ㄩㄣˊ)"] },
  { pic: RED, opts: ["紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", "白(ㄅㄞˊ)花(ㄏㄨㄚ)", "紅(ㄏㄨㄥˊ)豆(ㄉㄡˋ)"] },
  { pic: "☁️", opts: ["白(ㄅㄞˊ)雲(ㄩㄣˊ)", "白(ㄅㄞˊ)紙(ㄓˇ)", "白(ㄅㄞˊ)花(ㄏㄨㄚ)"] },
  { pic: "🛣️", opts: ["馬(ㄇㄚˇ)路(ㄌㄨˋ)", "小(ㄒㄧㄠˇ)路(ㄌㄨˋ)", "走(ㄗㄡˇ)路(ㄌㄨˋ)"] },
  { pic: PATH_PIC, opts: ["小(ㄒㄧㄠˇ)路(ㄌㄨˋ)", "馬(ㄇㄚˇ)路(ㄌㄨˋ)", "白(ㄅㄞˊ)紙(ㄓˇ)"] },
  { pic: "🚶", opts: ["走(ㄗㄡˇ)路(ㄌㄨˋ)", "馬(ㄇㄚˇ)路(ㄌㄨˋ)", "說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)"] },
  { pic: "🗣️", opts: ["說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)", "走(ㄗㄡˇ)路(ㄌㄨˋ)", "花(ㄏㄨㄚ)香(ㄒㄧㄤ)"] },
  { pic: "📄", opts: ["白(ㄅㄞˊ)紙(ㄓˇ)", "白(ㄅㄞˊ)雲(ㄩㄣˊ)", "紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)"] },
  { pic: "🔴", opts: ["紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)", "白(ㄅㄞˊ)色(ㄙㄜˋ)", "花(ㄏㄨㄚ)香(ㄒㄧㄤ)"] },
  { pic: "⬆️", opts: ["向(ㄒㄧㄤˋ)上(ㄕㄤˋ)", "現(ㄒㄧㄢˋ)在(ㄗㄞˋ)", "走(ㄗㄡˇ)路(ㄌㄨˋ)"] }
];

/* 句型「……也……」：例句和排句子的題目（句子都是自己造的） */
var PAT_EG = ["我(ㄨㄛˇ)會(ㄏㄨㄟˋ)唱(ㄔㄤˋ)歌(ㄍㄜ)，也(ㄧㄝˇ)會(ㄏㄨㄟˋ)跳(ㄊㄧㄠˋ)舞(ㄨˇ)。", "爸(ㄅㄚˋ)爸(˙ㄅㄚ)在(ㄗㄞˋ)笑(ㄒㄧㄠˋ)，媽(ㄇㄚ)媽(˙ㄇㄚ)也(ㄧㄝˇ)在(ㄗㄞˋ)笑(ㄒㄧㄠˋ)。"];
var ORDER_TAIL = "，後(ㄏㄡˋ)面(ㄇㄧㄢˋ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)說(ㄕㄨㄛ)？";
var ORDER_LABELS = ["誰(ㄕㄟˊ)", "也(ㄧㄝˇ)", "怎(ㄗㄣˇ)麼(˙ㄇㄜ)樣(ㄧㄤˋ)"];
/* lead 是前半句（放在題目裡），parts 是要排的後半句 */
var ORDER = [
  { pic: "🐦🦋", lead: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)會(ㄏㄨㄟˋ)飛(ㄈㄟ)", parts: ["蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)", "也(ㄧㄝˇ)", "會(ㄏㄨㄟˋ)飛(ㄈㄟ)"], extra: ["會(ㄏㄨㄟˋ)游(ㄧㄡˊ)泳(ㄩㄥˇ)"] },
  { pic: "👦👧📖", lead: "哥(ㄍㄜ)哥(˙ㄍㄜ)在(ㄗㄞˋ)看(ㄎㄢˋ)書(ㄕㄨ)", parts: ["姐(ㄐㄧㄝˇ)姐(˙ㄐㄧㄝ)", "也(ㄧㄝˇ)", "在(ㄗㄞˋ)看(ㄎㄢˋ)書(ㄕㄨ)"], extra: ["在(ㄗㄞˋ)走(ㄗㄡˇ)路(ㄌㄨˋ)"] },
  { pic: WHITE + RED, lead: "白(ㄅㄞˊ)花(ㄏㄨㄚ)開(ㄎㄞ)了(˙ㄌㄜ)", parts: ["紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", "也(ㄧㄝˇ)", "開(ㄎㄞ)了(˙ㄌㄜ)"], extra: ["走(ㄗㄡˇ)了(˙ㄌㄜ)"] },
  { pic: "🐟🐸", lead: "小(ㄒㄧㄠˇ)魚(ㄩˊ)會(ㄏㄨㄟˋ)游(ㄧㄡˊ)泳(ㄩㄥˇ)", parts: ["青(ㄑㄧㄥ)蛙(ㄨㄚ)", "也(ㄧㄝˇ)", "會(ㄏㄨㄟˋ)游(ㄧㄡˊ)泳(ㄩㄥˇ)"], extra: ["會(ㄏㄨㄟˋ)說(ㄕㄨㄛ)話(ㄏㄨㄚˋ)"] },
  { pic: "🍎🍌", lead: "我(ㄨㄛˇ)愛(ㄞˋ)吃(ㄔ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", parts: ["我(ㄨㄛˇ)", "也(ㄧㄝˇ)", "愛(ㄞˋ)吃(ㄔ)香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)"], extra: ["愛(ㄞˋ)走(ㄗㄡˇ)路(ㄌㄨˋ)"] },
  { pic: "🧒👋", lead: "我(ㄨㄛˇ)向(ㄒㄧㄤˋ)老(ㄌㄠˇ)師(ㄕ)說(ㄕㄨㄛ)早(ㄗㄠˇ)", parts: ["我(ㄨㄛˇ)", "也(ㄧㄝˇ)", "向(ㄒㄧㄤˋ)同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)說(ㄕㄨㄛ)早(ㄗㄠˇ)"], extra: ["白(ㄅㄞˊ)雲(ㄩㄣˊ)"] }
];

/* 照樣說一說：「疊字＋的」「動作＋在＋地方」「一○又一○」 */
var ALIKE = [
  ["🌿 長(ㄔㄤˊ)長(ㄔㄤˊ)的(˙ㄉㄜ)小(ㄒㄧㄠˇ)路(ㄌㄨˋ)", WHITE + " 小(ㄒㄧㄠˇ)小(ㄒㄧㄠˇ)的(˙ㄉㄜ)白(ㄅㄞˊ)花(ㄏㄨㄚ)", "🌳 高(ㄍㄠ)高(ㄍㄠ)的(˙ㄉㄜ)樹(ㄕㄨˋ)", "🍎 紅(ㄏㄨㄥˊ)紅(ㄏㄨㄥˊ)的(˙ㄉㄜ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)"],
  ["🚶 走(ㄗㄡˇ)在(ㄗㄞˋ)小(ㄒㄧㄠˇ)路(ㄌㄨˋ)上(ㄕㄤˋ)", "🐦 停(ㄊㄧㄥˊ)在(ㄗㄞˋ)樹(ㄕㄨˋ)上(ㄕㄤˋ)", "🛏️ 躺(ㄊㄤˇ)在(ㄗㄞˋ)床(ㄔㄨㄤˊ)上(ㄕㄤˋ)", "🐟 游(ㄧㄡˊ)在(ㄗㄞˋ)水(ㄕㄨㄟˇ)裡(ㄌㄧˇ)"],
  [RED + " 一(ㄧˋ)朵(ㄉㄨㄛˇ)又(ㄧㄡˋ)一(ㄧˋ)朵(ㄉㄨㄛˇ)的(˙ㄉㄜ)花(ㄏㄨㄚ)", "🦋 一(ㄧˋ)隻(ㄓ)又(ㄧㄡˋ)一(ㄧˋ)隻(ㄓ)的(˙ㄉㄜ)蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)", "📚 一(ㄧˋ)本(ㄅㄣˇ)又(ㄧㄡˋ)一(ㄧˋ)本(ㄅㄣˇ)的(˙ㄉㄜ)書(ㄕㄨ)"]
];

/* 小路開花：看圖，選一個放進「⬜的○○」。e 圖、n 東西的名字、opts 第一個是正確答案。 */
var DE = "的(˙ㄉㄜ)";
/* 疊字（○○的） */
var DIE = [
  { e: "🍎", n: "蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", opts: ["紅(ㄏㄨㄥˊ)紅(ㄏㄨㄥˊ)", "藍(ㄌㄢˊ)藍(ㄌㄢˊ)", "長(ㄔㄤˊ)長(ㄔㄤˊ)"] },
  { e: "🌊", n: "大(ㄉㄚˋ)海(ㄏㄞˇ)", opts: ["藍(ㄌㄢˊ)藍(ㄌㄢˊ)", "紅(ㄏㄨㄥˊ)紅(ㄏㄨㄥˊ)", "小(ㄒㄧㄠˇ)小(ㄒㄧㄠˇ)"] },
  { e: "🚆", n: "火(ㄏㄨㄛˇ)車(ㄔㄜ)", opts: ["長(ㄔㄤˊ)長(ㄔㄤˊ)", "圓(ㄩㄢˊ)圓(ㄩㄢˊ)", "甜(ㄊㄧㄢˊ)甜(ㄊㄧㄢˊ)"] },
  { e: "⛄", n: "雪(ㄒㄩㄝˇ)人(ㄖㄣˊ)", opts: ["白(ㄅㄞˊ)白(ㄅㄞˊ)", "黑(ㄏㄟ)黑(ㄏㄟ)", "長(ㄔㄤˊ)長(ㄔㄤˊ)"] },
  { e: "🌳", n: "大(ㄉㄚˋ)樹(ㄕㄨˋ)", opts: ["高(ㄍㄠ)高(ㄍㄠ)", "甜(ㄊㄧㄢˊ)甜(ㄊㄧㄢˊ)", "紅(ㄏㄨㄥˊ)紅(ㄏㄨㄥˊ)"] },
  { e: "🍌", n: "香(ㄒㄧㄤ)蕉(ㄐㄧㄠ)", opts: ["彎(ㄨㄢ)彎(ㄨㄢ)", "圓(ㄩㄢˊ)圓(ㄩㄢˊ)", "藍(ㄌㄢˊ)藍(ㄌㄢˊ)"] },
  { e: "⚽", n: "皮(ㄆㄧˊ)球(ㄑㄧㄡˊ)", opts: ["圓(ㄩㄢˊ)圓(ㄩㄢˊ)", "長(ㄔㄤˊ)長(ㄔㄤˊ)", "彎(ㄨㄢ)彎(ㄨㄢ)"] },
  { e: "🌱", n: "小(ㄒㄧㄠˇ)草(ㄘㄠˇ)", opts: ["綠(ㄌㄩˋ)綠(ㄌㄩˋ)", "紅(ㄏㄨㄥˊ)紅(ㄏㄨㄥˊ)", "白(ㄅㄞˊ)白(ㄅㄞˊ)"] },
  { e: "🐜", n: "螞(ㄇㄚˇ)蟻(ㄧˇ)", opts: ["小(ㄒㄧㄠˇ)小(ㄒㄧㄠˇ)", "高(ㄍㄠ)高(ㄍㄠ)", "藍(ㄌㄢˊ)藍(ㄌㄢˊ)"] },
  { e: "🍬", n: "糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)", opts: ["甜(ㄊㄧㄢˊ)甜(ㄊㄧㄢˊ)", "高(ㄍㄠ)高(ㄍㄠ)", "彎(ㄨㄢ)彎(ㄨㄢ)"] }
];
/* 一○又一○（表示很多）。「一」後面是四聲或輕聲的「個」念 ㄧˊ，其他念 ㄧˋ。 */
var MW = {
  "朵": "一(ㄧˋ)朵(ㄉㄨㄛˇ)又(ㄧㄡˋ)一(ㄧˋ)朵(ㄉㄨㄛˇ)",
  "隻": "一(ㄧˋ)隻(ㄓ)又(ㄧㄡˋ)一(ㄧˋ)隻(ㄓ)",
  "本": "一(ㄧˋ)本(ㄅㄣˇ)又(ㄧㄡˋ)一(ㄧˋ)本(ㄅㄣˇ)",
  "枝": "一(ㄧˋ)枝(ㄓ)又(ㄧㄡˋ)一(ㄧˋ)枝(ㄓ)",
  "張": "一(ㄧˋ)張(ㄓㄤ)又(ㄧㄡˋ)一(ㄧˋ)張(ㄓㄤ)",
  "個": "一(ㄧˊ)個(˙ㄍㄜ)又(ㄧㄡˋ)一(ㄧˊ)個(˙ㄍㄜ)",
  "輛": "一(ㄧˊ)輛(ㄌㄧㄤˋ)又(ㄧㄡˋ)一(ㄧˊ)輛(ㄌㄧㄤˋ)"
};
var LIANG = [
  { e: WHITE + RED + WHITE + RED, n: "小(ㄒㄧㄠˇ)花(ㄏㄨㄚ)", mw: ["朵", "隻", "本"] },
  { e: "🦋🦋🦋🦋", n: "蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)", mw: ["隻", "朵", "枝"] },
  { e: "📕📗📘📙", n: "書(ㄕㄨ)", mw: ["本", "朵", "隻"] },
  { e: "✏️✏️✏️✏️", n: "鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)", mw: ["枝", "本", "張"] },
  { e: "🧒👧👦🧒", n: "小(ㄒㄧㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", mw: ["個", "朵", "本"] },
  { e: "☁️☁️☁️☁️", n: "白(ㄅㄞˊ)雲(ㄩㄣˊ)", mw: ["朵", "枝", "張"] },
  { e: "🚗🚙🚕🚗", n: "車(ㄔㄜ)子(˙ㄗ)", mw: ["輛", "隻", "朵"] },
  { e: "🐦🐦🐦🐦", n: "小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", mw: ["隻", "本", "輛"] },
  { e: "📄📄📄📄", n: "白(ㄅㄞˊ)紙(ㄓˇ)", mw: ["張", "隻", "朵"] }
];
var BLOOM_Q = "選(ㄒㄩㄢˇ)一(ㄧˋ)選(ㄒㄩㄢˇ)，放(ㄈㄤˋ)進(ㄐㄧㄣˋ)格(ㄍㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)。";
var BLOOM_HERE = "👈 這(ㄓㄜˋ)一(ㄧˋ)頭(ㄊㄡˊ)", BLOOM_THERE = "那(ㄋㄚˋ)一(ㄧˋ)頭(ㄊㄡˊ) 👉";
var BLOOM_END = WHITE + RED + " 花(ㄏㄨㄚ)從(ㄘㄨㄥˊ)這(ㄓㄜˋ)一(ㄧˋ)頭(ㄊㄡˊ)開(ㄎㄞ)到(ㄉㄠˋ)那(ㄋㄚˋ)一(ㄧˋ)頭(ㄊㄡˊ)了(˙ㄌㄜ)！";

/* 「長」的兩種念法：pre＋長＋post 是一個語詞，zy 是這裡的「長」怎麼念 */
var CHANG_Q = "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)字(ㄗˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)音(ㄧㄣ)？";
var CHANG_ZY = ["ㄔㄤˊ", "ㄓㄤˇ"];
var CHANG_A = [                                   /* 念 ㄔㄤˊ */
  { e: "📏", pre: "", post: "短(ㄉㄨㄢˇ)", zy: "ㄔㄤˊ" },
  { e: "🦒", pre: "", post: "頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)", zy: "ㄔㄤˊ" },
  { e: "🏃", pre: "", post: "跑(ㄆㄠˇ)", zy: "ㄔㄤˊ" },
  { e: "🐍", pre: "很(ㄏㄣˇ)", post: "", zy: "ㄔㄤˊ" }
];
var CHANG_B = [                                   /* 念 ㄓㄤˇ */
  { e: "👶➡️🧒", pre: "", post: "大(ㄉㄚˋ)", zy: "ㄓㄤˇ" },
  { e: "🌱", pre: "生(ㄕㄥ)", post: "", zy: "ㄓㄤˇ" },
  { e: "🌱⬆️", pre: "", post: "高(ㄍㄠ)了(˙ㄌㄜ)", zy: "ㄓㄤˇ" },
  { e: "🏫", pre: "校(ㄒㄧㄠˋ)", post: "", zy: "ㄓㄤˇ" }
];

/* 小測驗 8 題（自己出的題目）。opts 第一個是正確答案，畫面上會洗牌。 */
var BLANK_TAIL = "⬜ 裡(ㄌㄧˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？";
var QUIZ = [
  { pic: PATH_PIC, q: "課(ㄎㄜˋ)文(ㄨㄣˊ)裡(ㄌㄧˇ)，小(ㄒㄧㄠˇ)路(ㄌㄨˋ)上(ㄕㄤˋ)開(ㄎㄞ)了(˙ㄌㄜ)什(ㄕㄣˊ)麼(˙ㄇㄜ)？",
    opts: ["白(ㄅㄞˊ)花(ㄏㄨㄚ)和(ㄏㄢˋ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", "白(ㄅㄞˊ)雲(ㄩㄣˊ)和(ㄏㄢˋ)紅(ㄏㄨㄥˊ)豆(ㄉㄡˋ)", "白(ㄅㄞˊ)紙(ㄓˇ)和(ㄏㄢˋ)馬(ㄇㄚˇ)路(ㄌㄨˋ)"],
    tip: "小(ㄒㄧㄠˇ)路(ㄌㄨˋ)上(ㄕㄤˋ)開(ㄎㄞ)了(˙ㄌㄜ)小(ㄒㄧㄠˇ)白(ㄅㄞˊ)花(ㄏㄨㄚ)和(ㄏㄢˋ)小(ㄒㄧㄠˇ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)。" },
  { q: LISTEN_Q, say: "花朵的朵。是哪一個字？", bare: true, autoSay: true, zyHint: "ㄉㄨㄛˇ",
    opts: ["朵(ㄉㄨㄛˇ)", "木(ㄇㄨˋ)", "本(ㄅㄣˇ)"],
    tip: "花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)的(˙ㄉㄜ)「朵(ㄉㄨㄛˇ)」。" },
  { q: "「路(ㄌㄨˋ)」的(˙ㄉㄜ)部(ㄅㄨˋ)首(ㄕㄡˇ)是(ㄕˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)？",
    opts: ["足(ㄗㄨˊ)", "口(ㄎㄡˇ)", "走(ㄗㄡˇ)"],
    tip: "走(ㄗㄡˇ)路(ㄌㄨˋ)要(ㄧㄠˋ)用(ㄩㄥˋ)腳(ㄐㄧㄠˇ)，「足(ㄗㄨˊ)」就(ㄐㄧㄡˋ)是(ㄕˋ)腳(ㄐㄧㄠˇ)。" },
  { pic: "🦋🦋🦋🦋", q: "「⬜的(˙ㄉㄜ)蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)」，" + BLANK_TAIL,
    say: "什麼，的蝴蝶。格子裡要放哪一個？",
    opts: [MW["隻"], MW["朵"], MW["本"]],
    tip: MW["隻"] + "的(˙ㄉㄜ)蝴(ㄏㄨˊ)蝶(ㄉㄧㄝˊ)。" },
  { pic: "🦒", q: "「長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)有(ㄧㄡˇ)⬜的(˙ㄉㄜ)脖(ㄅㄛˊ)子(˙ㄗ)。」" + BLANK_TAIL,
    say: "長頸鹿有，什麼，的脖子。格子裡要放哪一個？",
    opts: ["長(ㄔㄤˊ)長(ㄔㄤˊ)", "短(ㄉㄨㄢˇ)短(ㄉㄨㄢˇ)", "圓(ㄩㄢˊ)圓(ㄩㄢˊ)"],
    tip: "長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)有(ㄧㄡˇ)長(ㄔㄤˊ)長(ㄔㄤˊ)的(˙ㄉㄜ)脖(ㄅㄛˊ)子(˙ㄗ)。" },
  { pic: "👶➡️🧒", q: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)是(ㄕˋ)「一(ㄧˋ)天(ㄊㄧㄢ)一(ㄧˋ)天(ㄊㄧㄢ)變(ㄅㄧㄢˋ)高(ㄍㄠ)」的(˙ㄉㄜ)意(ㄧˋ)思(˙ㄙ)？",
    opts: ["長(ㄓㄤˇ)大(ㄉㄚˋ)", "長(ㄔㄤˊ)短(ㄉㄨㄢˇ)", "長(ㄔㄤˊ)跑(ㄆㄠˇ)"],
    tip: "長(ㄓㄤˇ)大(ㄉㄚˋ)的(˙ㄉㄜ)「長(ㄓㄤˇ)」，和(ㄏㄢˋ)長(ㄔㄤˊ)短(ㄉㄨㄢˇ)的(˙ㄉㄜ)「長(ㄔㄤˊ)」念(ㄋㄧㄢˋ)法(ㄈㄚˇ)不(ㄅㄨˋ)同(ㄊㄨㄥˊ)。" },
  { pic: "👦🎵🧒", q: "「哥(ㄍㄜ)哥(˙ㄍㄜ)愛(ㄞˋ)唱(ㄔㄤˋ)歌(ㄍㄜ)，我(ㄨㄛˇ)⬜愛(ㄞˋ)唱(ㄔㄤˋ)歌(ㄍㄜ)。」" + BLANK_TAIL,
    say: "哥哥愛唱歌，我，什麼，愛唱歌。格子裡要放哪一個？",
    opts: ["也(ㄧㄝˇ)", "在(ㄗㄞˋ)", "那(ㄋㄚˋ)"],
    tip: "哥(ㄍㄜ)哥(˙ㄍㄜ)愛(ㄞˋ)唱(ㄔㄤˋ)歌(ㄍㄜ)，我(ㄨㄛˇ)也(ㄧㄝˇ)愛(ㄞˋ)唱(ㄔㄤˋ)歌(ㄍㄜ)。" },
  { pic: "🧒　　　🌳", cols: 2, q: "大(ㄉㄚˋ)樹(ㄕㄨˋ)離(ㄌㄧˊ)我(ㄨㄛˇ)很(ㄏㄣˇ)遠(ㄩㄢˇ)，要(ㄧㄠˋ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)說(ㄕㄨㄛ)？",
    opts: ["那(ㄋㄚˋ)棵(ㄎㄜ)樹(ㄕㄨˋ)", "這(ㄓㄜˋ)棵(ㄎㄜ)樹(ㄕㄨˋ)"],
    tip: "近(ㄐㄧㄣˋ)的(˙ㄉㄜ)用(ㄩㄥˋ)「這(ㄓㄜˋ)」，遠(ㄩㄢˇ)的(˙ㄉㄜ)用(ㄩㄥˋ)「那(ㄋㄚˋ)」。" }
,
  { q: "「向(ㄒㄧㄤˋ)花(ㄏㄨㄚ)兒(˙ㄦ)問(ㄨㄣˋ)好(ㄏㄠˇ)」的(˙ㄉㄜ)「向(ㄒㄧㄤˋ)」是(ㄕˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)聲(ㄕㄥ)？", opts: [
  "第(ㄉㄧˋ)四(ㄙˋ)聲(ㄕㄥ)",
  "第(ㄉㄧˋ)一(ㄧ)聲(ㄕㄥ)",
  "輕(ㄑㄧㄥ)聲(ㄕㄥ)"
], tip: "向(ㄒㄧㄤˋ)是(ㄕˋ)四(ㄙˋ)聲(ㄕㄥ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˊ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)句(ㄐㄩˋ)尾(ㄨㄟˇ)要(ㄧㄠˋ)放(ㄈㄤˋ)句(ㄐㄩˋ)號(ㄏㄠˋ)？", opts: [
  "我(ㄨㄛˇ)喜(ㄒㄧˇ)歡(ㄏㄨㄢ)小(ㄒㄧㄠˇ)路(ㄌㄨˋ)。",
  "你(ㄋㄧˇ)喜(ㄒㄧˇ)歡(ㄏㄨㄢ)什(ㄕㄣˊ)麼(˙ㄇㄜ)花(ㄏㄨㄚ)",
  "向(ㄒㄧㄤˋ)花(ㄏㄨㄚ)說(ㄕㄨㄛ)早(ㄗㄠˇ)"
], tip: "話(ㄏㄨㄚˋ)說(ㄕㄨㄛ)完(ㄨㄢˊ)用(ㄩㄥˋ)句(ㄐㄩˋ)號(ㄏㄠˋ)。" }
];

/* cross C1–C6 */

var ZY_PICK_Q = "這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)要(ㄧㄠˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)注(ㄓㄨˋ)音(ㄧㄣ)？";
var ZY_ALT = {
  路: [
    "ㄌㄨˋ",
    "ㄌㄨˊ"
  ],
  長: [
    "ㄓㄤˇ",
    "ㄔㄤˊ"
  ],
  白: [
    "ㄅㄞˊ",
    "ㄅㄞˇ"
  ],
  花: [
    "ㄏㄨㄚˊ",
    "ㄏㄨㄚˋ"
  ],
  紅: [
    "ㄏㄨㄥˊ",
    "ㄏㄨㄥˇ"
  ],
  走: [
    "ㄗㄡˇ",
    "ㄗㄡˋ"
  ],
  在: [
    "ㄗㄞˋ",
    "ㄗㄞˇ"
  ],
  向: [
    "ㄒㄧㄤˋ",
    "ㄒㄧㄤˊ"
  ],
  說: [
    "ㄕㄨㄛˋ",
    "ㄕㄨㄛˊ"
  ],
  朵: [
    "ㄉㄨㄛˇ",
    "ㄉㄨㄛˋ"
  ],
  從: [
    "ㄘㄨㄥˊ",
    "ㄘㄨㄥˋ"
  ],
  頭: [
    "ㄊㄡˊ",
    "ㄊㄡˇ"
  ],
  那: [
    "ㄋㄚˋ",
    "ㄋㄚˊ"
  ]
};
var FIX_ROUNDS = [
  {
    parts: [
      "我(ㄨㄛˇ)",
      "走(ㄗㄡˇ)",
      "在(ㄗㄞˋ)",
      "長(ㄔㄤˊ)",
      "長(ㄔㄤˊ)",
      "的(˙ㄉㄜ)",
      "小(ㄒㄧㄠˇ)",
      "路(ㄌㄨˋ)",
      "上(ㄕㄤˋ)"
    ],
    wrong: 3,
    opts: [
      "長(ㄔㄤˊ)",
      "常(ㄔㄤˊ)",
      "白(ㄅㄞˊ)"
    ]
  },
  {
    parts: [
      "小(ㄒㄧㄠˇ)",
      "白(ㄅㄞˊ)",
      "花(ㄏㄨㄚ)",
      "開(ㄎㄞ)",
      "在(ㄗㄞˋ)",
      "路(ㄌㄨˋ)",
      "邊(ㄅㄧㄢ)"
    ],
    wrong: 2,
    opts: [
      "白(ㄅㄞˊ)",
      "日(ㄖˋ)",
      "百(ㄅㄞˇ)"
    ]
  },
  {
    parts: [
      "我(ㄨㄛˇ)",
      "向(ㄒㄧㄤˋ)",
      "花(ㄏㄨㄚ)",
      "說(ㄕㄨㄛ)",
      "早(ㄗㄠˇ)"
    ],
    wrong: 3,
    opts: [
      "說(ㄕㄨㄛ)",
      "話(ㄏㄨㄚˋ)",
      "讀(ㄉㄨˊ)"
    ]
  },
  {
    parts: [
      "在(ㄗㄞˋ)",
      "和(ㄏㄢˋ)",
      "左(ㄗㄨㄛˇ)",
      "坐(ㄗㄨㄛˋ)",
      "在(ㄗㄞˋ)",
      "沙(ㄕㄚ)",
      "發(ㄈㄚ)",
      "上(ㄕㄤˋ)"
    ],
    wrong: 1,
    opts: [
      "在(ㄗㄞˋ)",
      "再(ㄗㄞˋ)",
      "右(ㄧㄡˋ)"
    ]
  },
  {
    parts: [
      "那(ㄋㄚˋ)",
      "裡(ㄌㄧˇ)",
      "有(ㄧㄡˇ)",
      "一(ㄧˊ)",
      "朵(ㄉㄨㄛˇ)",
      "又(ㄧㄡˋ)",
      "一(ㄧˊ)",
      "朵(ㄉㄨㄛˇ)",
      "小(ㄒㄧㄠˇ)",
      "紅(ㄏㄨㄥˊ)",
      "花(ㄏㄨㄚ)"
    ],
    wrong: 0,
    opts: [
      "那(ㄋㄚˋ)",
      "這(ㄓㄜˋ)",
      "多(ㄉㄨㄛ)"
    ]
  }
];
var FILL_DATA = { pool: [
  "小(ㄒㄧㄠˇ)路(ㄌㄨˋ)",
  "白(ㄅㄞˊ)花(ㄏㄨㄚ)",
  "紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)",
  "走(ㄗㄡˇ)路(ㄌㄨˋ)",
  "向(ㄒㄧㄤˋ)花(ㄏㄨㄚ)說(ㄕㄨㄛ)好(ㄏㄠˇ)",
  "一(ㄧˋ)朵(ㄉㄨㄛˇ)又(ㄧㄡˋ)一(ㄧˋ)朵(ㄉㄨㄛˇ)"
], lines: [
  {
    chunks: [
      "我(ㄨㄛˇ)在(ㄗㄞˋ)",
      null,
      "上(ㄕㄤˋ)"
    ],
    ans: [
      3
    ]
  },
  {
    chunks: [
      null,
      "開(ㄎㄞ)在(ㄗㄞˋ)",
      "路(ㄌㄨˋ)邊(ㄅㄧㄢ)"
    ],
    ans: [
      1
    ]
  },
  {
    chunks: [
      "我(ㄨㄛˇ)",
      null,
      "，",
      "花(ㄏㄨㄚ)兒(˙ㄦ)",
      "也(ㄧㄝˇ)",
      "在(ㄗㄞˋ)笑(ㄒㄧㄠˋ)"
    ],
    ans: [
      4
    ]
  },
  {
    chunks: [
      null,
      "的(˙ㄉㄜ)",
      "小(ㄒㄧㄠˇ)",
      "花(ㄏㄨㄚ)",
      "真(ㄓㄣ)",
      "可(ㄎㄜˇ)愛(ㄞˋ)"
    ],
    ans: [
      2
    ]
  },
  {
    chunks: [
      "從(ㄘㄨㄥˊ)",
      "這(ㄓㄜˋ)一(ㄧˊ)",
      "頭(ㄊㄡˊ)",
      "走(ㄗㄡˇ)",
      "到(ㄉㄠˋ)",
      "那(ㄋㄚˋ)",
      "一(ㄧˊ)",
      "頭(ㄊㄡˊ)"
    ],
    ans: [
      0
    ]
  }
] };
var ZY_PICK_EXTRA = [
  {
    char: "長",
    phrase: "長(ㄔㄤˊ)長(ㄔㄤˊ)的(˙ㄉㄜ)小(ㄒㄧㄠˇ)路(ㄌㄨˋ)",
    zy: "ㄔㄤˊ",
    wrong: [
      "ㄓㄤˇ",
      "ㄔㄤˇ"
    ]
  },
  {
    char: "長",
    phrase: "長(ㄓㄤˇ)大(ㄉㄚˋ)了(˙ㄌㄜ)",
    zy: "ㄓㄤˇ",
    wrong: [
      "ㄔㄤˊ",
      "ㄔㄤˇ"
    ]
  }
];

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
    { id: "bloom", name: "小(ㄒㄧㄠˇ)路(ㄌㄨˋ)開(ㄎㄞ)花(ㄏㄨㄚ)" },
    { id: "chang", name: "長(ㄔㄤˊ)和(ㄏㄢˋ)長(ㄓㄤˇ)" },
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
  tabs.setDone("p-flower", page.isDone("bloom") && page.isDone("chang"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
function chips(list, speaker) {
  return list.map(function (s) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(s)) + '">' + (speaker ? "🔊 " : "") + G1.zy(s) + "</button>"; }).join("");
}

/* ---------------- 課文 ---------------- */
/* 「這一頭，那一頭」的示範：我站在這一頭，花一路開到那一頭的大樹 */
$("demoRoad").innerHTML = "<i>🧒</i>" + [WHITE, RED, WHITE, RED, WHITE, RED].map(function (f) { return "<i>" + f + "</i>"; }).join("") + "<i>🌳</i>";

/* ---------------- 生字 ---------------- */
var cards = G1.charCards({ grid: "charGrid", card: "charCard", pad: "charPad", chars: CHARS, page: page, onChange: marks });
G1.quiz("listenBox", function () {
  return G1.pick(LISTEN, 7).map(function (x) {
    return { q: LISTEN_Q, say: x.say + "。是哪一個字？", bare: true, zyHint: x.zy, opts: x.opts, tip: x.tip };
  });
}, { page: page, id: "listen", autoSay: true, onDone: marks,
     intro: "按(ㄢˋ) 🔊 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)字(ㄗˋ)。" });
function zyPickList() {
  var base = G1.pick(CHARS, 6).map(function (ch) {
    var alt = ZY_ALT[ch.c] || [ch.zy.replace(/[ˊˇˋ˙]/g, "") + "ˊ", ch.zy.replace(/[ˊˇˋ˙]/g, "") + "ˋ"];
    return { char: ch.c, q: ZY_PICK_Q, zyOnly: true, say: ch.c + "。要念哪一個？", opts: [ch.zy].concat(alt),
      tip: "「" + ch.c + "」念(ㄋㄧㄢˋ)「" + ch.zy + "」。" };
  });
  return base.concat(ZY_PICK_EXTRA.map(function (x) {
    return { q: "「" + x.phrase + "」裡(ㄌㄧˇ)的(˙ㄉㄜ)「" + x.char + "」要(ㄧㄠˋ)念(ㄋㄧㄢˋ)哪(ㄋㄚˇ)一(ㄧˋ)個(˙ㄍㄜ)？", char: x.char, zyOnly: true,
      say: G1.plain(x.phrase) + "。要念哪一個？", opts: [x.zy].concat(x.wrong),
      tip: "這(ㄓㄜˋ)裡(ㄌㄧˇ)的(˙ㄉㄜ)「" + x.char + "」念(ㄋㄧㄢˋ)「" + x.zy + "」。" };
  }));
}
G1.quiz("zyPickBox", function () { return G1.pick(zyPickList(), 8); }, { page: page, id: "zyPick", onDone: marks,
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
$("wordCards").innerHTML = WORD_CARDS.map(function (x) {
  return '<button type="button" class="g1-pic" data-say="' + G1.esc(G1.plain(x.w + "。" + x.m)) + '"><span class="g1-emo">' + x.e + "</span><span>" + G1.zy(x.w) + "</span><small>" + G1.zy(x.m) + "</small></button>";
}).join("");
G1.quiz("picBox", function () {
  return G1.pick(PIC_WORDS, 6).map(function (x) { return { pic: x.pic, q: PIC_Q, opts: x.opts }; });
}, { page: page, id: "picword", onDone: marks });

/* ---------------- 句子 ---------------- */
$("patEg").innerHTML = chips(PAT_EG, true);
G1.order("orderBox", ORDER.map(function (x) {
  return { pic: x.pic, q: x.lead + ORDER_TAIL, parts: x.parts, extra: x.extra };
}), { page: page, id: "order", labels: ORDER_LABELS, onDone: marks });
$("alikeBox").innerHTML = ALIKE.map(function (g) { return '<div class="g1-chips">' + chips(g) + "</div>"; }).join("");

/* ---------------- 開花（這一課才有） ---------------- */
/* 1. 小路開花：看圖，選「○○的」或「一○又一○」放進格子。
      答對，小路上開一朵花（白花、紅花輪流開）；答錯不扣分，馬上顯示並念出正確答案，那一格長出小芽。
      八題做完，花就從這一頭開到那一頭。 */
(function bloomGame() {
  var box = $("bloomBox"), list, i, right, locked;
  box.innerHTML = '<div class="l6-road" data-nozy aria-hidden="true"></div><div class="l6-ends"><span>' + G1.zy(BLOOM_HERE) + "</span><span>" + G1.zy(BLOOM_THERE) + '</span></div><div class="l6-body"></div>';
  var road = box.querySelector(".l6-road"), body = box.querySelector(".l6-body");
  function prep(e, n, opts) {
    return { e: e, n: n, ans: opts[0], opts: G1.shuffle(opts), ok: null };
  }
  function begin() {
    var a = G1.pick(DIE, 4).map(function (x) { return prep(x.e, x.n, x.opts); });
    var b = G1.pick(LIANG, 4).map(function (x) { return prep(x.e, x.n, x.mw.map(function (m) { return MW[m]; })); });
    list = G1.shuffle(a.concat(b)); i = 0; right = 0;
    draw();
  }
  function drawRoad(fresh) {
    var h = "";
    for (var k = 0; k < list.length; k++) {
      if (k < i) h += '<i class="' + (list[k].ok ? "fl" : "bud") + (fresh && k === i - 1 ? " new" : "") + '">' + (list[k].ok ? (k % 2 ? RED : WHITE) : "🌱") + "</i>";
      else if (k === i) h += '<i class="cur">🧒</i>';
      else h += "<i></i>";
    }
    road.innerHTML = h;
  }
  function phrase(it) { return it.ans + DE + it.n; }           /* 例：紅紅的蘋果 */
  function draw() {
    var it = list[i];
    locked = false;
    drawRoad(false);
    var h = '<div class="l6-pics" data-nozy>' + it.e + "</div>" +
      '<div class="l6-phrase"><span class="l6-blank">？</span><span>' + G1.zy(DE + it.n) + "</span></div>" +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(BLOOM_Q) + '</div><button type="button" class="g1-say l6-qsay" aria-label="念題目">🔊</button></div>' +
      '<div class="g1-opts">' + it.opts.map(function (o, k) { return '<button type="button" class="g1-opt" data-k="' + k + '">' + G1.zy(o) + "</button>"; }).join("") + "</div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    body.innerHTML = h;
    body.querySelector(".l6-qsay").addEventListener("click", function () {
      G1.say(G1.plain(BLOOM_Q) + "什麼，" + G1.plain(DE + it.n) + "？" + it.opts.map(G1.plain).join("，") + "。");
    });
    G1.each(body.querySelectorAll(".g1-opt"), function (b) { b.addEventListener("click", function () { pick(+b.getAttribute("data-k"), b); }); });
    body.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
  }
  function pick(k, btn) {
    if (locked) return;
    locked = true;
    var it = list[i], ok = it.opts[k] === it.ans, fb = body.querySelector(".g1-fb"), blank = body.querySelector(".l6-blank");
    it.ok = ok;
    G1.each(body.querySelectorAll(".g1-opt"), function (b) {
      var o = it.opts[+b.getAttribute("data-k")];
      if (o === it.ans) b.classList.add("ok");
      else if (b === btn) b.classList.add("try");
      else b.classList.add("g1-dim");
      b.disabled = true;
    });
    blank.innerHTML = G1.zy(it.ans);                 /* 把正確答案放進格子 */
    blank.classList.add(ok ? "ok" : "try");
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, btn);
      G1.fb(fb, "good", G1.T.right + " " + phrase(it) + "。");
      G1.say(phrase(it));
    } else {
      G1.beep(false);
      G1.fb(fb, "try", G1.T.answerIs + "「" + it.ans + "」。 " + phrase(it) + "。");
      G1.say("答案是，" + G1.plain(phrase(it)) + "。");
    }
    i++; drawRoad(true); i--;                         /* 這一格馬上開花（或長出小芽） */
    body.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    drawRoad(false);
    page.addStars(1, box);
    page.finish("bloom", right, list.length);
    G1.finishPanel(body, right, list.length, right + 1, begin);
    if (right === list.length) body.insertAdjacentHTML("afterbegin", '<div class="l6-endmsg">' + G1.zy(BLOOM_END) + "</div>");   /* 八朵都開了才說 */
    marks();
  }
  begin();
})();

/* 2. 「長」的兩種念法：看語詞、聽一聽，選紅色的「長」在這裡念 ㄔㄤˊ 還是 ㄓㄤˇ。
      答錯不扣分，馬上顯示並念出這個語詞。 */
(function changGame() {
  var box = $("changBox"), list, i, right, locked;
  function word(it) { return it.pre + "長(" + it.zy + ")" + it.post; }                    /* 有注音的完整語詞 */
  function hidden(it) {                                                                    /* 「長」的注音先蓋起來 */
    return G1.zy(it.pre) + '<span class="g1-zc l6-hot"><span class="g1-zh">長</span><span class="l6-qm" aria-hidden="true">？</span></span>' + G1.zy(it.post);
  }
  function shown(it) { return G1.zy(it.pre) + '<span class="l6-hot">' + G1.zy("長(" + it.zy + ")") + "</span>" + G1.zy(it.post); }
  function begin() {
    list = G1.shuffle(G1.pick(CHANG_A, 3).concat(G1.pick(CHANG_B, 3))).map(function (x) { return { src: x, ok: null }; });
    i = 0; right = 0;
    draw();
  }
  function draw() {
    var it = list[i].src;
    locked = false;
    box.innerHTML = G1.progHTML(list, i) +
      '<div class="g1-qpic" data-nozy>' + it.e + "</div>" +
      '<div class="l6-word"><span class="l6-w">' + hidden(it) + "</span>" + G1.sayBtn(word(it), "念語詞") + "</div>" +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(CHANG_Q) + "</div>" + G1.sayBtn(CHANG_Q, "念題目") + "</div>" +
      '<div class="l6-zyopts">' + CHANG_ZY.map(function (z) {
        return '<button type="button" class="g1-opt" data-z="' + z + '" aria-label="' + z + '">' + G1.zy("長(" + z + ")") + "</button>";
      }).join("") + "</div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".l6-zyopts .g1-opt"), function (b) { b.addEventListener("click", function () { pick(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    G1.say(word(it));
  }
  function pick(btn) {
    if (locked) return;
    locked = true;
    var it = list[i].src, ok = btn.getAttribute("data-z") === it.zy, fb = box.querySelector(".g1-fb");
    list[i].ok = ok;
    G1.each(box.querySelectorAll(".l6-zyopts .g1-opt"), function (b) {
      if (b.getAttribute("data-z") === it.zy) b.classList.add("ok");
      else if (b === btn) b.classList.add("try");
      b.disabled = true;
    });
    box.querySelector(".l6-w").innerHTML = shown(it);       /* 把注音亮出來 */
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, btn);
      G1.fb(fb, "good", G1.T.right + " " + word(it) + "。");
    } else {
      G1.beep(false);
      G1.fb(fb, "try", G1.T.answerIs + "「" + word(it) + "」。");
    }
    G1.say(word(it));
    box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box);
    page.finish("chang", right, list.length);
    G1.finishPanel(box, right, list.length, right + 1, begin);
    marks();
  }
  /* 一開始先放「開始」按鈕：按了才出題、才念，打開頁面的時候不會自己出聲 */
  box.innerHTML = '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org l6-start">' + G1.zy(G1.T.start) + "</button></div>";
  box.querySelector(".l6-start").addEventListener("click", begin);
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
