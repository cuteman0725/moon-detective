/* ======================================================================
   一年級國語 首冊（注音符號）第一～九課的複習「注音符號樂園」（康軒版一上）── 這一頁的資料和遊戲
   共用的功能（注音、念出來、描寫板、紀錄、星星）都在 ../../g1.js。

   這一頁和一般的課不一樣的地方：
   ・題目和選項是「注音符號本身」，不是國字。所以選擇題是這一頁自己寫的（下面的 mcq），沒有用 G1.quiz。
   ・瀏覽器的語音（speechSynthesis）念不出單獨的注音符號，只能念國字。
     所以每一個要「聽」的音，都對應一個「送去念的國字」（下面的 SAY 表）；語詞就直接念語詞。
     聲母不能單獨念，聽力題一律用完整的音節（例如 ㄅㄚ 念「八」）。
   ・注音一律排成直排（跟首冊課本一樣，用 G1.zyCol），「ㄧ」是橫的。

   資料來源：docs/g1/chinese-notes.md 的 A 段（各課符號表、各課語詞）。題目都是程式隨機出的，沒有照抄自修。
   ====================================================================== */
(function (root) {
"use strict";
var $ = G1.$, esc = G1.esc;
var PAGE_ID = "chinese-zhuyin";             /* 紀錄存在 localStorage 的 g1:page:chinese-zhuyin */
var page = G1.page(PAGE_ID);

/* ====================================================================
   一、資料
   ==================================================================== */

/* 1. 每一課新教的符號（照課本最後的「各課符號表」）：i 聲母、f 韻母（含介音）、c 結合韻 */
var LESSONS = [null,
  { i: "ㄅㄆㄇㄉ", f: "ㄧㄠ",   c: [] },
  { i: "ㄈㄏㄓㄔ", f: "ㄨㄚㄜ", c: [] },
  { i: "ㄌㄑㄗ",   f: "ㄩㄛㄢㄤ", c: [] },
  { i: "ㄒㄕ",     f: "ㄟㄡㄦ", c: ["ㄧㄠ", "ㄨㄢ"] },
  { i: "ㄋㄍ",     f: "ㄞㄥ",   c: ["ㄧㄚ", "ㄧㄡ", "ㄧㄤ"] },
  { i: "ㄐㄙ",     f: "ㄝ",     c: ["ㄧㄝ", "ㄨㄚ", "ㄨㄛ", "ㄨㄥ"] },
  { i: "ㄊㄎ",     f: "ㄣ",     c: ["ㄧㄢ", "ㄧㄥ", "ㄨㄞ", "ㄨㄟ"] },
  { i: "ㄖㄘ",     f: "",       c: ["ㄧㄛ", "ㄨㄤ", "ㄩㄢ", "ㄩㄥ"] },
  { i: "",         f: "",       c: ["ㄧㄞ", "ㄧㄣ", "ㄨㄣ", "ㄩㄝ", "ㄩㄣ"] }
];

/* 2. 符號表的排法（照課本的注音符號表）：一列一組 */
var ROWS_I = ["ㄅㄆㄇㄈ", "ㄉㄊㄋㄌ", "ㄍㄎㄏ", "ㄐㄑㄒ", "ㄓㄔㄕㄖ", "ㄗㄘㄙ"];
var ROWS_F = ["ㄧㄨㄩ", "ㄚㄛㄜㄝ", "ㄞㄟㄠㄡ", "ㄢㄣㄤㄥ", "ㄦ"];
var ROWS_C = [["ㄧㄚ", "ㄧㄛ", "ㄧㄝ", "ㄧㄞ", "ㄧㄠ", "ㄧㄡ", "ㄧㄢ", "ㄧㄣ", "ㄧㄤ", "ㄧㄥ"],
              ["ㄨㄚ", "ㄨㄛ", "ㄨㄞ", "ㄨㄟ", "ㄨㄢ", "ㄨㄣ", "ㄨㄤ", "ㄨㄥ"],
              ["ㄩㄝ", "ㄩㄢ", "ㄩㄣ", "ㄩㄥ"]];

/* 3. 每個符號的代表語詞（都是課本裡的語詞）：[語詞, 圖]。點符號的時候念這個語詞。 */
var EX = {
  "ㄅ": ["寶(ㄅㄠˇ)寶(˙ㄅㄠ)", "👶"],     "ㄆ": ["葡(ㄆㄨˊ)萄(˙ㄊㄠ)", "🍇"],   "ㄇ": ["貓(ㄇㄠ)咪(ㄇㄧ)", "🐱"],     "ㄈ": ["房(ㄈㄤˊ)屋(ㄨ)", "🏠"],
  "ㄉ": ["稻(ㄉㄠˋ)米(ㄇㄧˇ)", "🌾"],     "ㄊ": ["兔(ㄊㄨˋ)子(˙ㄗ)", "🐰"],     "ㄋ": ["牛(ㄋㄧㄡˊ)奶(ㄋㄞˇ)", "🥛"], "ㄌ": ["梨(ㄌㄧˊ)子(˙ㄗ)", "🍐"],
  "ㄍ": ["小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", "🐶"],   "ㄎ": ["開(ㄎㄞ)心(ㄒㄧㄣ)", "😄"],   "ㄏ": ["河(ㄏㄜˊ)馬(ㄇㄚˇ)", "🦛"],
  "ㄐ": ["大(ㄉㄚˋ)公(ㄍㄨㄥ)雞(ㄐㄧ)", "🐓"], "ㄑ": ["氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", "🎈"], "ㄒ": ["西(ㄒㄧ)瓜(ㄍㄨㄚ)", "🍉"],
  "ㄓ": ["蜘(ㄓ)蛛(ㄓㄨ)", "🕷️"],         "ㄔ": ["長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)", "🦒"], "ㄕ": ["獅(ㄕ)子(˙ㄗ)", "🦁"], "ㄖ": ["日(ㄖˋ)曆(ㄌㄧˋ)", "📅"],
  "ㄗ": ["泡(ㄆㄠˋ)澡(ㄗㄠˇ)", "🛁"],     "ㄘ": ["磁(ㄘˊ)鐵(ㄊㄧㄝˇ)", "🧲"],   "ㄙ": ["掃(ㄙㄠˇ)地(ㄉㄧˋ)", "🧹"],
  "ㄧ": ["椅(ㄧˇ)子(˙ㄗ)", "🪑"],         "ㄨ": ["烏(ㄨ)龜(ㄍㄨㄟ)", "🐢"],     "ㄩ": ["玉(ㄩˋ)米(ㄇㄧˇ)", "🌽"],
  "ㄚ": ["媽(ㄇㄚ)媽(˙ㄇㄚ)", "👩"],       "ㄛ": ["菠(ㄅㄛ)菜(ㄘㄞˋ)", "🥬"],   "ㄜ": ["鱷(ㄜˋ)魚(ㄩˊ)", "🐊"],       "ㄝ": ["鞋(ㄒㄧㄝˊ)子(˙ㄗ)", "👟"],
  "ㄞ": ["大(ㄉㄚˋ)海(ㄏㄞˇ)", "🌊"],     "ㄟ": ["飛(ㄈㄟ)", "✈️"],             "ㄠ": ["麵(ㄇㄧㄢˋ)包(ㄅㄠ)", "🍞"],   "ㄡ": ["手(ㄕㄡˇ)拉(ㄌㄚ)手(ㄕㄡˇ)", "🤝"],
  "ㄢ": ["漢(ㄏㄢˋ)堡(ㄅㄠˇ)", "🍔"],     "ㄣ": ["雪(ㄒㄩㄝˇ)人(ㄖㄣˊ)", "⛄"], "ㄤ": ["糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)", "🍬"], "ㄥ": ["蜜(ㄇㄧˋ)蜂(ㄈㄥ)", "🐝"],
  "ㄦ": ["耳(ㄦˇ)朵(˙ㄉㄨㄛ)", "👂"],
  "ㄧㄚ": ["鴨(ㄧㄚ)子(˙ㄗ)", "🦆"],       "ㄧㄛ": ["哎(ㄞ)唷(ㄧㄛ)", "😣"],     "ㄧㄝ": ["葉(ㄧㄝˋ)子(˙ㄗ)", "🍃"],   "ㄧㄞ": ["山(ㄕㄢ)崖(ㄧㄞˊ)", "⛰️"],
  "ㄧㄠ": ["小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", "🐦"], "ㄧㄡ": ["好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", "👫"], "ㄧㄢ": ["表(ㄅㄧㄠˇ)演(ㄧㄢˇ)", "🎭"], "ㄧㄣ": ["金(ㄐㄧㄣ)魚(ㄩˊ)", "🐠"],
  "ㄧㄤ": ["小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)", "🐑"],   "ㄧㄥ": ["布(ㄅㄨˋ)丁(ㄉㄧㄥ)", "🍮"],
  "ㄨㄚ": ["青(ㄑㄧㄥ)蛙(ㄨㄚ)", "🐸"],     "ㄨㄛ": ["蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", "🍎"], "ㄨㄞ": ["雞(ㄐㄧ)塊(ㄎㄨㄞˋ)", "🍗"], "ㄨㄟ": ["水(ㄕㄨㄟˇ)餃(ㄐㄧㄠˇ)", "🥟"],
  "ㄨㄢ": ["玩(ㄨㄢˊ)球(ㄑㄧㄡˊ)", "⚽"],   "ㄨㄣ": ["溫(ㄨㄣ)度(ㄉㄨˋ)計(ㄐㄧˋ)", "🌡️"], "ㄨㄤ": ["皇(ㄏㄨㄤˊ)冠(ㄍㄨㄢ)", "👑"], "ㄨㄥ": ["彩(ㄘㄞˇ)虹(ㄏㄨㄥˊ)", "🌈"],
  "ㄩㄝ": ["月(ㄩㄝˋ)亮(ㄌㄧㄤˋ)", "🌙"],   "ㄩㄢ": ["菜(ㄘㄞˋ)園(ㄩㄢˊ)", "🥦"], "ㄩㄣ": ["白(ㄅㄞˊ)雲(ㄩㄣˊ)", "☁️"], "ㄩㄥ": ["游(ㄧㄡˊ)泳(ㄩㄥˇ)", "🏊"]
};

/* 4.「音 → 送去念的字」對照表（聽音選符號用）。寫法：注音:國字，用空白隔開。
   挑字的原則：常用字、只有一個常用讀音（不是破音字）、臺灣和其他地區的讀音一樣（平板沒有臺灣語音時才不會念錯）。
   找不到合適國字的音（例如 ㄧㄛ、ㄧㄞ、單獨的 ㄛ ㄝ ㄟ ㄠ ㄥ）就不放進來，不出成聽力題。
   聲調照國字的讀音寫；畫面上顯示的聲調一定和送去念的字一樣。 */
var SAY_SRC = [
  /* 第一課的符號就拼得出來的音 */
  "ㄅㄠ:包 ㄆㄠ:拋 ㄇㄠ:貓 ㄉㄠ:刀 ㄅㄧ:逼 ㄆㄧ:批 ㄇㄧ:咪 ㄉㄧ:低 ㄅㄧˇ:筆 ㄉㄧˇ:底 ㄇㄧˇ:米",
  "ㄅㄠˋ:抱 ㄆㄠˋ:砲 ㄉㄠˋ:到 ㄇㄠˋ:帽 ㄅㄠˇ:寶 ㄆㄠˇ:跑 ㄉㄠˇ:島 ㄇㄠˊ:毛 ㄆㄧˊ:皮 ㄉㄧˋ:弟 ㄇㄧˋ:蜜 ㄉㄧˊ:笛 ㄇㄧˊ:迷 ㄅㄧˊ:鼻",
  "ㄧ:衣 ㄧˊ:姨 ㄧˇ:以 ㄧˋ:意",
  /* 第二課 */
  "ㄅㄚ:八 ㄆㄚ:趴 ㄇㄚ:媽 ㄈㄚ:發 ㄉㄚ:搭 ㄏㄚ:哈 ㄓㄚ:渣 ㄔㄚ:插 ㄅㄚˋ:爸 ㄆㄚˋ:怕 ㄇㄚˋ:罵 ㄉㄚˋ:大",
  "ㄇㄚˇ:馬 ㄔㄚˊ:茶 ㄅㄚˊ:拔 ㄈㄚˊ:罰 ㄓㄚˊ:閘 ㄇㄚˊ:麻 ㄆㄚˊ:爬 ㄉㄚˊ:達",
  "ㄈㄨˊ:服 ㄏㄨˊ:壺 ㄆㄨˊ:葡 ㄓㄨ:豬 ㄔㄨ:出 ㄈㄨ:膚 ㄏㄨ:呼 ㄨ:屋 ㄨˊ:吳 ㄨˇ:五 ㄨˋ:霧",
  "ㄅㄨˋ:布 ㄉㄨˋ:杜 ㄇㄨˋ:木 ㄈㄨˋ:父 ㄓㄨˋ:住 ㄏㄨˋ:戶 ㄇㄨˇ:母 ㄏㄨˇ:虎 ㄓㄨˇ:主 ㄉㄨˇ:賭 ㄅㄨˇ:補 ㄆㄨˇ:普",
  "ㄜˊ:鵝 ㄜˋ:餓 ㄏㄜˊ:河 ㄉㄜˊ:德 ㄏㄜˋ:賀",
  /* 第三課 */
  "ㄌㄧˊ:梨 ㄌㄩˊ:驢 ㄌㄨˊ:爐 ㄑㄧˋ:氣 ㄑㄩˋ:去 ㄌㄧˋ:力 ㄌㄩˋ:律 ㄌㄨˋ:路 ㄩˊ:魚 ㄩˇ:雨 ㄩˋ:玉",
  "ㄑㄧ:七 ㄑㄧˊ:旗 ㄑㄧˇ:起 ㄑㄩˇ:取 ㄌㄩˇ:旅 ㄌㄧˇ:李 ㄌㄚ:拉 ㄌㄚˋ:辣",
  "ㄅㄢ:班 ㄅㄤ:幫 ㄅㄢˋ:半 ㄅㄤˋ:棒 ㄆㄢˋ:盼 ㄆㄤˋ:胖 ㄈㄢˊ:煩 ㄈㄤˊ:房 ㄇㄢˊ:瞞 ㄇㄤˊ:忙 ㄌㄢˊ:藍 ㄌㄤˊ:狼 ㄏㄢˊ:寒 ㄏㄤˊ:航",
  "ㄓㄢˋ:站 ㄓㄤˋ:帳 ㄗㄢˋ:讚 ㄗㄤˋ:葬 ㄓㄠˇ:找 ㄗㄠˇ:早 ㄔㄠˇ:吵 ㄗㄨ:租 ㄗㄚˊ:雜 ㄗㄠˋ:造",
  "ㄅㄛ:玻 ㄆㄛ:坡 ㄇㄛ:摸 ㄈㄛˊ:佛 ㄆㄛˊ:婆 ㄇㄛˊ:魔 ㄆㄛˋ:破 ㄇㄛˋ:墨",
  "ㄈㄢˋ:飯 ㄏㄢˋ:漢 ㄇㄢˋ:慢 ㄢ:安 ㄢˋ:暗 ㄓㄤ:張 ㄓㄢ:沾 ㄈㄤ:方 ㄈㄢ:翻 ㄉㄢˋ:蛋 ㄉㄤˋ:盪 ㄌㄠˇ:老 ㄌㄠˊ:牢",
  /* 第四課 */
  "ㄦˊ:而 ㄦˇ:耳 ㄦˋ:二 ㄓ:隻 ㄔ:吃 ㄕ:詩 ㄓˊ:直 ㄔˊ:池 ㄕˊ:時 ㄓˇ:紙 ㄔˇ:齒 ㄕˇ:史 ㄓˋ:志 ㄔˋ:翅 ㄕˋ:是",
  "ㄕㄢ:山 ㄕㄤ:傷 ㄕㄚ:沙 ㄕㄨ:書 ㄕㄨˇ:鼠 ㄕㄨˋ:樹 ㄕㄡˇ:手 ㄕㄜˊ:舌",
  "ㄈㄟ:飛 ㄏㄟ:黑 ㄅㄟ:杯 ㄇㄟˊ:梅 ㄈㄟˊ:肥 ㄆㄟˊ:陪 ㄇㄟˋ:妹 ㄅㄟˋ:貝 ㄆㄟˋ:配 ㄇㄟˇ:美 ㄅㄟˇ:北",
  "ㄕㄠ:燒 ㄕㄡ:收 ㄓㄠ:招 ㄓㄡ:週 ㄉㄡ:兜 ㄉㄡˋ:豆 ㄇㄡˊ:謀 ㄏㄡˋ:後 ㄏㄡˇ:吼 ㄗㄡˇ:走 ㄌㄡˊ:樓 ㄌㄡˋ:漏",
  "ㄒㄧ:西 ㄒㄧˇ:洗 ㄒㄧˋ:細 ㄒㄧㄠ:消 ㄑㄧㄠ:敲 ㄒㄧㄠˇ:小 ㄒㄧㄠˋ:笑 ㄑㄧㄠˊ:橋 ㄉㄧㄠ:雕 ㄉㄧㄠˋ:釣 ㄇㄧㄠˋ:廟 ㄆㄧㄠˋ:票 ㄅㄧㄠˇ:表 ㄌㄧㄠˋ:料 ㄧㄠˊ:搖 ㄧㄠˇ:咬 ㄧㄠˋ:藥",
  "ㄉㄨㄢˋ:段 ㄏㄨㄢˊ:環 ㄓㄨㄢ:專 ㄔㄨㄢ:穿 ㄏㄨㄢ:歡 ㄌㄨㄢˋ:亂 ㄨㄢ:彎 ㄨㄢˊ:玩 ㄨㄢˇ:碗 ㄨㄢˋ:萬",
  /* 第五課 */
  "ㄋㄢˊ:男 ㄋㄤˊ:囊 ㄋㄧˇ:你 ㄋㄩˇ:女 ㄋㄠˇ:腦 ㄋㄨˋ:怒 ㄋㄞˇ:奶 ㄍㄞ:該 ㄍㄢ:肝 ㄍㄤ:缸 ㄍㄠ:高 ㄍㄡ:溝 ㄍㄜ:歌 ㄍㄡˇ:狗 ㄍㄨˇ:鼓",
  "ㄞˋ:愛 ㄇㄞˋ:賣 ㄏㄞˇ:海 ㄏㄢˇ:喊 ㄌㄞˊ:來 ㄌㄟˊ:雷 ㄅㄞˊ:白 ㄅㄞˇ:百 ㄆㄞˊ:排",
  "ㄈㄥ:風 ㄉㄥ:燈 ㄉㄥˇ:等 ㄉㄤˇ:擋 ㄌㄥˇ:冷 ㄆㄥˊ:朋 ㄇㄥˋ:夢 ㄇㄥˊ:萌 ㄍㄥ:耕 ㄕㄥ:生 ㄓㄥ:爭 ㄕㄥˊ:繩",
  "ㄋㄧㄡˊ:牛 ㄌㄧㄡˊ:流 ㄑㄧㄡˊ:球 ㄋㄧㄠˇ:鳥 ㄋㄧㄡˇ:扭 ㄌㄧㄡˇ:柳 ㄒㄧㄡ:修 ㄧㄡˊ:油 ㄧㄡˇ:有 ㄧㄡˋ:右",
  "ㄧㄚ:鴨 ㄧㄚˊ:牙 ㄧㄚˇ:雅 ㄒㄧㄚ:蝦 ㄒㄧㄚˋ:下 ㄧㄤˊ:羊 ㄧㄤˇ:養 ㄒㄧㄤ:香 ㄒㄧㄤˋ:象 ㄌㄧㄤˊ:梁 ㄌㄧㄤˇ:兩 ㄌㄧㄤˋ:亮 ㄑㄧㄤˊ:牆",
  /* 第六課 */
  "ㄐㄧ:雞 ㄐㄧˇ:擠 ㄐㄧˋ:記 ㄐㄩˇ:舉 ㄐㄩˋ:句 ㄐㄩˊ:橘 ㄐㄧㄠ:交 ㄐㄧㄠˋ:叫 ㄐㄧㄡˇ:九 ㄐㄧㄡˋ:舊 ㄒㄧㄡˋ:秀 ㄐㄧㄚ:家",
  "ㄙ:絲 ㄙˋ:四 ㄗˋ:字 ㄙㄢ:三 ㄙㄤ:桑 ㄙㄡ:搜 ㄙㄨ:蘇 ㄙㄨˋ:速",
  "ㄧㄝˇ:也 ㄧㄝˋ:夜 ㄇㄧㄝˋ:滅 ㄒㄧㄝˊ:鞋 ㄒㄧㄝˇ:寫 ㄒㄧㄝˋ:謝 ㄐㄧㄝ:街 ㄐㄧㄝˇ:姐",
  "ㄨㄚ:蛙 ㄍㄨㄚ:瓜 ㄏㄨㄚ:花 ㄏㄨㄚˋ:畫 ㄨㄛ:窩 ㄨㄛˇ:我 ㄍㄨㄛ:鍋 ㄍㄨㄛˇ:果 ㄏㄨㄛˇ:火 ㄏㄨㄛˋ:貨 ㄉㄨㄛ:多 ㄉㄨㄛˇ:朵 ㄓㄨㄛ:桌 ㄗㄨㄛˇ:左",
  "ㄨㄥ:翁 ㄉㄨㄥ:東 ㄉㄨㄥˇ:懂 ㄉㄨㄥˋ:動 ㄓㄨㄥ:鐘 ㄍㄨㄥ:工 ㄏㄨㄥˊ:紅 ㄙㄨㄥˋ:送 ㄋㄨㄥˊ:農 ㄌㄨㄥˊ:龍 ㄔㄨㄥ:充",
  /* 第七課 */
  "ㄊㄚ:他 ㄊㄧ:踢 ㄊㄠ:掏 ㄊㄨˇ:土 ㄊㄨˋ:兔 ㄊㄢ:貪 ㄊㄤ:湯 ㄊㄢˋ:探 ㄊㄤˋ:燙 ㄊㄡ:偷 ㄊㄞˋ:太 ㄊㄨㄛ:拖 ㄊㄨㄥ:通 ㄊㄨㄥˋ:痛",
  "ㄎㄨˇ:苦 ㄎㄨˋ:褲 ㄎㄜ:科 ㄎㄞ:開 ㄎㄞˇ:凱 ㄍㄞˇ:改 ㄎㄠˇ:考 ㄎㄡˇ:口 ㄎㄨㄥˋ:控",
  "ㄈㄣ:芬 ㄕㄣ:深 ㄓㄣ:真 ㄍㄣ:根 ㄆㄣˊ:盆 ㄇㄣˊ:門 ㄕㄣˊ:神 ㄅㄣˇ:本 ㄈㄣˇ:粉 ㄏㄣˇ:很",
  "ㄧㄢ:煙 ㄧㄢˊ:鹽 ㄧㄢˇ:眼 ㄒㄧㄢ:先 ㄐㄧㄢ:尖 ㄑㄧㄢ:千 ㄊㄧㄢ:天 ㄊㄧㄢˊ:甜 ㄌㄧㄢˊ:連 ㄋㄧㄢˊ:年 ㄇㄧㄢˊ:棉 ㄉㄧㄢˋ:電 ㄇㄧㄢˋ:麵",
  "ㄧㄥ:英 ㄧㄥˊ:贏 ㄧㄥˇ:影 ㄒㄧㄥ:星 ㄐㄧㄥ:經 ㄑㄧㄥ:青 ㄉㄧㄥ:丁 ㄊㄧㄥ:聽 ㄅㄧㄥ:冰 ㄌㄧㄥˊ:零 ㄇㄧㄥˊ:明 ㄆㄧㄥˊ:瓶",
  "ㄨㄞ:歪 ㄨㄞˋ:外 ㄏㄨㄞˋ:壞 ㄍㄨㄞˋ:怪 ㄎㄨㄞˋ:快 ㄕㄨㄞˋ:帥",
  "ㄨㄟˊ:圍 ㄨㄟˋ:位 ㄏㄨㄟ:灰 ㄏㄨㄟˋ:惠 ㄍㄨㄟ:歸 ㄍㄨㄟˇ:鬼 ㄍㄨㄟˋ:貴 ㄎㄨㄟˋ:愧 ㄉㄨㄟ:堆 ㄉㄨㄟˋ:對 ㄊㄨㄟˋ:退 ㄓㄨㄟ:追 ㄔㄨㄟ:吹 ㄕㄨㄟˇ:水 ㄗㄨㄟˇ:嘴",
  /* 第八課 */
  "ㄖˋ:日 ㄖㄨˋ:入 ㄖㄡˋ:肉 ㄖㄜˋ:熱 ㄖㄢˊ:然 ㄖㄣˊ:人 ㄖㄤˋ:讓 ㄌㄤˋ:浪 ㄕㄤˋ:上 ㄖㄨㄢˇ:軟",
  "ㄘˋ:次 ㄘㄚ:擦 ㄘㄨ:粗 ㄘㄞˊ:才 ㄔㄞˊ:柴 ㄏㄞˊ:孩 ㄘㄢˊ:蠶 ㄔㄢˊ:蟬 ㄔㄤˊ:常 ㄘㄞˋ:菜 ㄗㄞˋ:在 ㄙㄞˋ:賽 ㄘㄞˇ:彩 ㄘㄠˇ:草 ㄘㄨㄥ:蔥 ㄘㄨㄛˋ:錯",
  "ㄨㄤˊ:王 ㄨㄤˇ:網 ㄨㄤˋ:忘 ㄏㄨㄤˊ:黃 ㄍㄨㄤ:光 ㄍㄨㄢ:關 ㄎㄨㄤˊ:狂 ㄔㄨㄤˊ:床 ㄕㄨㄤ:雙 ㄓㄨㄤ:裝",
  "ㄩㄢˊ:圓 ㄩㄢˇ:遠 ㄩㄢˋ:院 ㄑㄩㄢˊ:全 ㄒㄩㄢˇ:選 ㄐㄩㄢˇ:捲 ㄐㄧㄢˇ:剪 ㄐㄧㄤˇ:講 ㄑㄧㄢˊ:錢 ㄒㄧㄢˇ:險",
  "ㄩㄥˇ:永 ㄩㄥˋ:用 ㄒㄩㄥˊ:熊 ㄑㄩㄥˊ:窮 ㄒㄧㄥˊ:形",
  /* 第九課 */
  "ㄧㄣ:音 ㄧㄣˊ:銀 ㄧㄣˇ:引 ㄐㄧㄣ:金 ㄐㄧㄣˋ:近 ㄒㄧㄣ:心 ㄒㄧㄣˋ:信 ㄑㄧㄣ:侵 ㄑㄧㄣˊ:琴 ㄌㄧㄣˊ:林 ㄇㄧㄣˊ:民 ㄋㄧㄣˊ:您 ㄅㄧㄣ:賓 ㄆㄧㄣˇ:品",
  "ㄨㄣ:溫 ㄨㄣˊ:文 ㄨㄣˋ:問 ㄉㄨㄣ:蹲 ㄔㄨㄣ:春 ㄘㄨㄣ:村 ㄙㄨㄣ:孫 ㄏㄨㄣˊ:魂 ㄌㄨㄣˊ:輪 ㄍㄨㄣˇ:滾 ㄎㄨㄣˋ:困",
  "ㄩㄝˋ:月 ㄑㄩㄝ:缺 ㄒㄩㄝˊ:學 ㄒㄩㄝˇ:雪 ㄐㄩㄝˊ:決 ㄩㄣˊ:雲 ㄩㄣˋ:運 ㄑㄩㄣˊ:群 ㄒㄩㄣˊ:尋 ㄐㄩㄣ:軍"
];

/* 5. 語詞（看圖選拼音、拼拼看、聲調都從這裡出題）。都是課本各課的語詞。
   寫法：[語詞, 圖, 可以拿來問「聲調」的是第幾個字（從 0 算）]
   不拿來問聲調的字：兩個三聲連在一起的前一個（念起來會變二聲，例如「小鳥」的小）、
   書上標的聲調和平常念的可能不一樣的字（例如「月亮」的亮、「衣服」的服、「葡萄」的萄）。 */
var WORDS = [
  ["貓(ㄇㄠ)咪(ㄇㄧ)", "🐱", "01"], ["弟(ㄉㄧˋ)弟(˙ㄉㄧ)", "👦", "01"], ["跑(ㄆㄠˇ)", "🏃", "0"], ["筆(ㄅㄧˇ)", "✏️", "0"], ["刀(ㄉㄠ)", "🔪", "0"],
  ["皮(ㄆㄧˊ)包(ㄅㄠ)", "👛", "01"], ["毛(ㄇㄠˊ)衣(ㄧ)", "🧥", "01"], ["稻(ㄉㄠˋ)米(ㄇㄧˇ)", "🌾", "01"], ["爸(ㄅㄚˋ)爸(˙ㄅㄚ)", "👨", "01"], ["媽(ㄇㄚ)媽(˙ㄇㄚ)", "👩", "01"],
  ["寶(ㄅㄠˇ)寶(˙ㄅㄠ)", "👶", "01"], ["葡(ㄆㄨˊ)萄(˙ㄊㄠ)", "🍇", "0"], ["麵(ㄇㄧㄢˋ)包(ㄅㄠ)", "🍞", "01"], ["蘿(ㄌㄨㄛˊ)蔔(˙ㄅㄛ)", "🥕", "0"],
  ["鵝(ㄜˊ)", "🦢", "0"], ["牙(ㄧㄚˊ)齒(ㄔˇ)", "🦷", "01"], ["喝(ㄏㄜ)茶(ㄔㄚˊ)", "🍵", "01"], ["珠(ㄓㄨ)寶(ㄅㄠˇ)", "💎", "01"], ["馬(ㄇㄚˇ)車(ㄔㄜ)", "🐴", "01"],
  ["衣(ㄧ)服(ㄈㄨˊ)", "👕", "0"], ["海(ㄏㄞˇ)豚(ㄊㄨㄣˊ)", "🐬", "01"], ["蜘(ㄓ)蛛(ㄓㄨ)", "🕷️", "01"], ["長(ㄔㄤˊ)頸(ㄐㄧㄥˇ)鹿(ㄌㄨˋ)", "🦒", "012"],
  ["青(ㄑㄧㄥ)蛙(ㄨㄚ)", "🐸", "01"], ["鱷(ㄜˋ)魚(ㄩˊ)", "🐊", "01"],
  ["河(ㄏㄜˊ)馬(ㄇㄚˇ)", "🦛", "01"], ["泡(ㄆㄠˋ)澡(ㄗㄠˇ)", "🛁", "01"], ["魔(ㄇㄛˊ)法(ㄈㄚˇ)", "🎩", "01"], ["巫(ㄨ)婆(ㄆㄛˊ)", "🧙‍♀️", "01"],
  ["梨(ㄌㄧˊ)子(˙ㄗ)", "🍐", "01"], ["玉(ㄩˋ)米(ㄇㄧˇ)", "🌽", "01"], ["菠(ㄅㄛ)菜(ㄘㄞˋ)", "🥬", "01"], ["南(ㄋㄢˊ)瓜(ㄍㄨㄚ)", "🎃", "01"],
  ["洋(ㄧㄤˊ)蔥(ㄘㄨㄥ)", "🧅", "01"], ["奇(ㄑㄧˊ)異(ㄧˋ)果(ㄍㄨㄛˇ)", "🥝", "012"],
  ["椅(ㄧˇ)子(˙ㄗ)", "🪑", "01"], ["屋(ㄨ)子(˙ㄗ)", "🏡", "01"], ["魚(ㄩˊ)", "🐟", "0"], ["報(ㄅㄠˋ)紙(ㄓˇ)", "📰", "01"], ["帽(ㄇㄠˋ)子(˙ㄗ)", "👒", "01"],
  ["毛(ㄇㄠˊ)筆(ㄅㄧˇ)", "🖌️", "01"], ["蠟(ㄌㄚˋ)筆(ㄅㄧˇ)", "🖍️", "01"], ["漢(ㄏㄢˋ)堡(ㄅㄠˇ)", "🍔", "01"], ["房(ㄈㄤˊ)屋(ㄨ)", "🏠", "01"],
  ["書(ㄕㄨ)包(ㄅㄠ)", "🎒", "01"], ["手(ㄕㄡˇ)拉(ㄌㄚ)手(ㄕㄡˇ)", "🤝", "012"], ["笑(ㄒㄧㄠˋ)嘻(ㄒㄧ)嘻(ㄒㄧ)", "😆", "012"], ["企(ㄑㄧˋ)鵝(ㄜˊ)", "🐧", "1"],
  ["犀(ㄒㄧ)牛(ㄋㄧㄡˊ)", "🦏", "01"], ["獅(ㄕ)子(˙ㄗ)", "🦁", "01"], ["烏(ㄨ)龜(ㄍㄨㄟ)", "🐢", "01"], ["耳(ㄦˇ)朵(˙ㄉㄨㄛ)", "👂", "0"], ["瓢(ㄆㄧㄠˊ)蟲(ㄔㄨㄥˊ)", "🐞", "01"],
  ["飛(ㄈㄟ)", "✈️", "0"], ["好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)", "👫", "01"], ["小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)", "🐦", "1"], ["奶(ㄋㄞˇ)奶(˙ㄋㄞ)", "👵", "01"],
  ["小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", "🐶", "1"], ["玩(ㄨㄢˊ)球(ㄑㄧㄡˊ)", "⚽", "01"], ["大(ㄉㄚˋ)海(ㄏㄞˇ)", "🌊", "01"], ["蜜(ㄇㄧˋ)蜂(ㄈㄥ)", "🐝", "01"],
  ["鴨(ㄧㄚ)子(˙ㄗ)", "🦆", "01"], ["蝦(ㄒㄧㄚ)子(˙ㄗ)", "🦐", "01"], ["大(ㄉㄚˋ)象(ㄒㄧㄤˋ)", "🐘", "01"], ["小(ㄒㄧㄠˇ)羊(ㄧㄤˊ)", "🐑", "01"], ["牛(ㄋㄧㄡˊ)奶(ㄋㄞˇ)", "🥛", "01"],
  ["謝(ㄒㄧㄝˋ)謝(˙ㄒㄧㄝ)", "🙏", "01"], ["老(ㄌㄠˇ)師(ㄕ)", "👩‍🏫", "01"], ["小(ㄒㄧㄠˇ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", "🌺", "012"], ["讀(ㄉㄨˊ)書(ㄕㄨ)", "📖", "01"],
  ["畫(ㄏㄨㄚˋ)畫(ㄏㄨㄚˋ)", "🎨", "01"], ["大(ㄉㄚˋ)公(ㄍㄨㄥ)雞(ㄐㄧ)", "🐓", "012"], ["掃(ㄙㄠˇ)地(ㄉㄧˋ)", "🧹", "01"], ["葉(ㄧㄝˋ)子(˙ㄗ)", "🍃", "01"],
  ["鞋(ㄒㄧㄝˊ)子(˙ㄗ)", "👟", "01"], ["蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", "🍎", "01"], ["彩(ㄘㄞˇ)虹(ㄏㄨㄥˊ)", "🌈", "01"],
  ["氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", "🎈", "01"], ["西(ㄒㄧ)瓜(ㄍㄨㄚ)", "🍉", "01"], ["積(ㄐㄧ)木(ㄇㄨˋ)", "🧱", "01"], ["叉(ㄔㄚ)子(˙ㄗ)", "🍴", "01"],
  ["兔(ㄊㄨˋ)子(˙ㄗ)", "🐰", "01"], ["比(ㄅㄧˇ)賽(ㄙㄞˋ)", "🏁", "01"], ["睡(ㄕㄨㄟˋ)午(ㄨˇ)覺(ㄐㄧㄠˋ)", "😴", "012"], ["糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)", "🍬", "01"],
  ["布(ㄅㄨˋ)丁(ㄉㄧㄥ)", "🍮", "01"], ["雞(ㄐㄧ)塊(ㄎㄨㄞˋ)", "🍗", "01"], ["水(ㄕㄨㄟˇ)餃(ㄐㄧㄠˇ)", "🥟", "1"],
  ["黃(ㄏㄨㄤˊ)牛(ㄋㄧㄡˊ)", "🐂", "01"], ["日(ㄖˋ)曆(ㄌㄧˋ)", "📅", "01"], ["磁(ㄘˊ)鐵(ㄊㄧㄝˇ)", "🧲", "01"], ["游(ㄧㄡˊ)泳(ㄩㄥˇ)", "🏊", "01"],
  ["菜(ㄘㄞˋ)園(ㄩㄢˊ)", "🥦", "01"], ["院(ㄩㄢˋ)子(˙ㄗ)", "⛲", "01"], ["皇(ㄏㄨㄤˊ)冠(ㄍㄨㄢ)", "👑", "0"], ["貓(ㄇㄠ)熊(ㄒㄩㄥˊ)", "🐼", "01"], ["仙(ㄒㄧㄢ)人(ㄖㄣˊ)掌(ㄓㄤˇ)", "🌵", "012"],
  ["開(ㄎㄞ)心(ㄒㄧㄣ)", "😄", "01"], ["孔(ㄎㄨㄥˇ)雀(ㄑㄩㄝˋ)", "🦚", "01"], ["表(ㄅㄧㄠˇ)演(ㄧㄢˇ)", "🎭", "1"], ["月(ㄩㄝˋ)亮(ㄌㄧㄤˋ)", "🌙", "0"],
  ["白(ㄅㄞˊ)雲(ㄩㄣˊ)", "☁️", "01"], ["春(ㄔㄨㄣ)聯(ㄌㄧㄢˊ)", "🧧", "01"], ["雪(ㄒㄩㄝˇ)人(ㄖㄣˊ)", "⛄", "01"], ["金(ㄐㄧㄣ)魚(ㄩˊ)", "🐠", "01"],
  ["冰(ㄅㄧㄥ)淇(ㄑㄧˊ)淋(ㄌㄧㄣˊ)", "🍦", "012"], ["溫(ㄨㄣ)度(ㄉㄨˋ)計(ㄐㄧˋ)", "🌡️", "012"], ["放(ㄈㄤˋ)風(ㄈㄥ)箏(ㄓㄥ)", "🪁", "01"], ["敲(ㄑㄧㄠ)大(ㄉㄚˋ)鼓(ㄍㄨˇ)", "🥁", "012"],
  ["眼(ㄧㄢˇ)睛(ㄐㄧㄥ)", "👀", "0"], ["雨(ㄩˇ)傘(ㄙㄢˇ)", "☔", "1"], ["橘(ㄐㄩˊ)子(˙ㄗ)", "🍊", "01"], ["花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)", "🌸", "01"]
];

/* 6. 容易混的符號（出錯誤選項用；越前面越容易混）。聲母、韻母分開。 */
var CI = {
  "ㄅ": "ㄆㄉㄇ", "ㄆ": "ㄅㄈㄊ", "ㄇ": "ㄈㄋㄅ", "ㄈ": "ㄏㄇㄆ", "ㄉ": "ㄊㄅㄌ", "ㄊ": "ㄉㄎㄆ", "ㄋ": "ㄌㄇㄖ", "ㄌ": "ㄋㄖㄉ",
  "ㄍ": "ㄎㄏㄉ", "ㄎ": "ㄍㄏㄊ", "ㄏ": "ㄈㄎㄍ", "ㄐ": "ㄑㄒ", "ㄑ": "ㄐㄒ", "ㄒ": "ㄑㄐ",
  "ㄓ": "ㄗㄔㄕ", "ㄔ": "ㄘㄓㄕ", "ㄕ": "ㄙㄔㄓ", "ㄖ": "ㄌㄋㄓ", "ㄗ": "ㄓㄘㄙ", "ㄘ": "ㄔㄗㄙ", "ㄙ": "ㄕㄘㄗ"
};
var CF = {
  "ㄚ": ["ㄜ", "ㄛ", "ㄞ", "ㄢ"], "ㄛ": ["ㄡ", "ㄜ", "ㄚ", "ㄨ"], "ㄜ": ["ㄦ", "ㄚ", "ㄡ", "ㄨ"],
  "ㄞ": ["ㄟ", "ㄢ", "ㄚ"], "ㄟ": ["ㄞ", "ㄧㄝ", "ㄣ"], "ㄠ": ["ㄡ", "ㄤ", "ㄚ"], "ㄡ": ["ㄨㄛ", "ㄠ", "ㄛ", "ㄨ"],
  "ㄢ": ["ㄤ", "ㄞ", "ㄣ"], "ㄣ": ["ㄥ", "ㄢ", "ㄟ"], "ㄤ": ["ㄢ", "ㄥ", "ㄠ"], "ㄥ": ["ㄣ", "ㄤ", "ㄨㄥ"], "ㄦ": ["ㄜ", "ㄢ", "ㄚ"],
  "ㄧ": ["ㄩ", "ㄨ", "ㄧㄝ"], "ㄨ": ["ㄩ", "ㄡ", "ㄧ", "ㄜ"], "ㄩ": ["ㄧ", "ㄨ", "ㄩㄝ"],
  "ㄧㄚ": ["ㄧㄝ", "ㄧㄠ", "ㄧㄤ", "ㄚ"], "ㄧㄝ": ["ㄩㄝ", "ㄟ", "ㄧㄚ", "ㄧ"], "ㄧㄠ": ["ㄧㄡ", "ㄠ", "ㄧㄚ"], "ㄧㄡ": ["ㄧㄠ", "ㄡ", "ㄩ"],
  "ㄧㄢ": ["ㄧㄤ", "ㄩㄢ", "ㄧㄣ", "ㄢ"], "ㄧㄣ": ["ㄧㄥ", "ㄩㄣ", "ㄧㄢ", "ㄣ"], "ㄧㄤ": ["ㄧㄢ", "ㄧㄥ", "ㄤ"], "ㄧㄥ": ["ㄧㄣ", "ㄩㄥ", "ㄧㄤ", "ㄥ"],
  "ㄨㄚ": ["ㄨㄛ", "ㄨㄞ", "ㄚ"], "ㄨㄛ": ["ㄡ", "ㄨㄚ", "ㄨ", "ㄜ"], "ㄨㄞ": ["ㄨㄟ", "ㄨㄚ", "ㄞ"], "ㄨㄟ": ["ㄨㄞ", "ㄟ", "ㄨㄣ"],
  "ㄨㄢ": ["ㄨㄤ", "ㄢ", "ㄨㄣ"], "ㄨㄣ": ["ㄨㄥ", "ㄨㄢ", "ㄩㄣ", "ㄣ"], "ㄨㄤ": ["ㄨㄢ", "ㄤ", "ㄨㄥ"], "ㄨㄥ": ["ㄨㄣ", "ㄥ", "ㄨㄤ", "ㄩㄥ"],
  "ㄩㄝ": ["ㄩㄢ", "ㄧㄝ", "ㄩ"], "ㄩㄢ": ["ㄧㄢ", "ㄩㄝ", "ㄩㄣ"], "ㄩㄣ": ["ㄩㄥ", "ㄧㄣ", "ㄩㄢ", "ㄨㄣ"], "ㄩㄥ": ["ㄩㄣ", "ㄧㄥ", "ㄨㄥ"]
};

/* 7. 國語有的音節（不看聲調）：韻母 → 可以配的聲母。「_」是沒有聲母；第一列是 ㄓㄔㄕㄖㄗㄘㄙ 自己就是一個音。
   出錯誤選項的時候用：只出真的有的音，不會出現像「ㄈㄧ」這種拼不出來的音。
   （ㄧㄛ、ㄧㄞ 和單獨的 ㄛ ㄝ ㄟ 故意不放：念起來太接近別的音，或找不到合適的字。） */
var VTAB = {
  "": "ㄓㄔㄕㄖㄗㄘㄙ",
  "ㄚ": "_ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄗㄘㄙ", "ㄛ": "ㄅㄆㄇㄈ", "ㄜ": "_ㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ",
  "ㄞ": "_ㄅㄆㄇㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄗㄘㄙ", "ㄟ": "ㄅㄆㄇㄈㄋㄌㄍㄏ", "ㄠ": "_ㄅㄆㄇㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ",
  "ㄡ": "_ㄆㄇㄈㄉㄊㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄢ": "_ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄣ": "_ㄅㄆㄇㄈㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ",
  "ㄤ": "_ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄥ": "ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄦ": "_",
  "ㄧ": "_ㄅㄆㄇㄉㄊㄋㄌㄐㄑㄒ", "ㄧㄚ": "_ㄐㄑㄒ", "ㄧㄝ": "_ㄅㄆㄇㄉㄊㄋㄌㄐㄑㄒ", "ㄧㄠ": "_ㄅㄆㄇㄉㄊㄋㄌㄐㄑㄒ", "ㄧㄡ": "_ㄉㄋㄌㄐㄑㄒ",
  "ㄧㄢ": "_ㄅㄆㄇㄉㄊㄋㄌㄐㄑㄒ", "ㄧㄣ": "_ㄅㄆㄇㄋㄌㄐㄑㄒ", "ㄧㄤ": "_ㄋㄌㄐㄑㄒ", "ㄧㄥ": "_ㄅㄆㄇㄉㄊㄋㄌㄐㄑㄒ",
  "ㄨ": "_ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄨㄚ": "_ㄍㄎㄏㄓㄕ", "ㄨㄛ": "_ㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄨㄞ": "_ㄍㄎㄏㄕ",
  "ㄨㄟ": "_ㄉㄊㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄨㄢ": "_ㄉㄊㄋㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄨㄣ": "_ㄉㄊㄌㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙ", "ㄨㄤ": "_ㄍㄎㄏㄓㄔㄕ",
  "ㄨㄥ": "_ㄉㄊㄋㄌㄍㄎㄏㄓㄔㄖㄗㄘㄙ",
  "ㄩ": "_ㄋㄌㄐㄑㄒ", "ㄩㄝ": "_ㄋㄌㄐㄑㄒ", "ㄩㄢ": "_ㄐㄑㄒ", "ㄩㄣ": "_ㄐㄑㄒ", "ㄩㄥ": "_ㄐㄑㄒ"
};

/* 8. 畫面上固定的字（都有注音） */
var TXT = {
  kindI: "聲(ㄕㄥ)母(ㄇㄨˇ)", kindF: "韻(ㄩㄣˋ)母(ㄇㄨˇ)", kindC: "結(ㄐㄧㄝˊ)合(ㄏㄜˊ)韻(ㄩㄣˋ)",
  lessonN: "第(ㄉㄧˋ) {n} 課(ㄎㄜˋ)",
  allWrote: "🎉 每(ㄇㄟˇ)個(˙ㄍㄜ)符(ㄈㄨˊ)號(ㄏㄠˋ)都(ㄉㄡ)寫(ㄒㄧㄝˇ)過(ㄍㄨㄛˋ)了(˙ㄌㄜ)！",
  askAdult: "請(ㄑㄧㄥˇ)大(ㄉㄚˋ)人(ㄖㄣˊ)念(ㄋㄧㄢˋ)給(ㄍㄟˇ)你(ㄋㄧˇ)聽(ㄊㄧㄥ)。",
  listenIntro: "按(ㄢˋ) 🔊 聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)音(ㄧㄣ)。",
  listenQ: "聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，是(ㄕˋ)哪(ㄋㄚˇ)個(˙ㄍㄜ)音(ㄧㄣ)？",
  listenFb: "這(ㄓㄜˋ)是(ㄕˋ)「{w}」的(˙ㄉㄜ)音(ㄧㄣ)。",
  picIntro: "看(ㄎㄢˋ)圖(ㄊㄨˊ)、聽(ㄊㄧㄥ)語(ㄩˇ)詞(ㄘˊ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)「？」的(˙ㄉㄜ)音(ㄧㄣ)。",
  picQ: "「？」是(ㄕˋ)哪(ㄋㄚˇ)個(˙ㄍㄜ)音(ㄧㄣ)？",
  blendIntro: "先(ㄒㄧㄢ)選(ㄒㄩㄢˇ)聲(ㄕㄥ)母(ㄇㄨˇ)，再(ㄗㄞˋ)選(ㄒㄩㄢˇ)韻(ㄩㄣˋ)母(ㄇㄨˇ)，把(ㄅㄚˇ)音(ㄧㄣ)拼(ㄆㄧㄣ)出(ㄔㄨ)來(ㄌㄞˊ)。",
  blendQ: "拼(ㄆㄧㄣ)出(ㄔㄨ)「？」的(˙ㄉㄜ)音(ㄧㄣ)。",
  blendNeed: "💡 這(ㄓㄜˋ)裡(ㄌㄧˇ)要(ㄧㄠˋ)選(ㄒㄩㄢˇ)",
  toneIntro: "聽(ㄊㄧㄥ)語(ㄩˇ)詞(ㄘˊ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)黃(ㄏㄨㄤˊ)色(ㄙㄜˋ)格(ㄍㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)的(˙ㄉㄜ)聲(ㄕㄥ)調(ㄉㄧㄠˋ)。",
  toneQ: "黃(ㄏㄨㄤˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)音(ㄧㄣ)是(ㄕˋ)第(ㄉㄧˋ)幾(ㄐㄧˇ)聲(ㄕㄥ)？",
  toneFb: "「{c}」是(ㄕˋ){t}。",
  quizIntro: "一(ㄧˊ)共(ㄍㄨㄥˋ) 10 題(ㄊㄧˊ)，加(ㄐㄧㄚ)油(ㄧㄡˊ)！"
};
var TONE_NAME = ["", "一(ㄧ)聲(ㄕㄥ)", "二(ㄦˋ)聲(ㄕㄥ)", "三(ㄙㄢ)聲(ㄕㄥ)", "四(ㄙˋ)聲(ㄕㄥ)", "輕(ㄑㄧㄥ)聲(ㄕㄥ)"];
/* 聲調說明卡：[聲調, 示範的音, 國字（有注音）, 按了念什麼, 一句話說明] */
var TONE_CARDS = [
  [1, "ㄇㄚ", "媽(ㄇㄚ)", "媽", "平(ㄆㄧㄥˊ)平(ㄆㄧㄥˊ)的(˙ㄉㄜ)"],
  [2, "ㄇㄚˊ", "麻(ㄇㄚˊ)", "麻", "往(ㄨㄤˇ)上(ㄕㄤˋ)"],
  [3, "ㄇㄚˇ", "馬(ㄇㄚˇ)", "馬", "先(ㄒㄧㄢ)下(ㄒㄧㄚˋ)再(ㄗㄞˋ)上(ㄕㄤˋ)"],
  [4, "ㄇㄚˋ", "罵(ㄇㄚˋ)", "罵", "往(ㄨㄤˇ)下(ㄒㄧㄚˋ)"],
  [5, "˙ㄇㄚ", "媽(ㄇㄚ)媽(˙ㄇㄚ)", "媽媽", "輕(ㄑㄧㄥ)輕(ㄑㄧㄥ)的(˙ㄉㄜ)"]
];
/* 紀錄分頁要列出來的項目 */
var N_SYM = 37, N_ALL = 59;
var REC = {
  marks: [
    { group: "seen", name: "看(ㄎㄢˋ)過(ㄍㄨㄛˋ)的(˙ㄉㄜ)符(ㄈㄨˊ)號(ㄏㄠˋ)", total: N_ALL },
    { group: "wrote", name: "寫(ㄒㄧㄝˇ)過(ㄍㄨㄛˋ)的(˙ㄉㄜ)符(ㄈㄨˊ)號(ㄏㄠˋ)", total: N_SYM }
  ],
  acts: [
    { id: "listen", name: "聽(ㄊㄧㄥ)音(ㄧㄣ)選(ㄒㄩㄢˇ)符(ㄈㄨˊ)號(ㄏㄠˋ)" },
    { id: "pic", name: "看(ㄎㄢˋ)圖(ㄊㄨˊ)選(ㄒㄩㄢˇ)拼(ㄆㄧㄣ)音(ㄧㄣ)" },
    { id: "blend", name: "拼(ㄆㄧㄣ)拼(ㄆㄧㄣ)看(ㄎㄢˋ)" },
    { id: "tone", name: "聲(ㄕㄥ)調(ㄉㄧㄠˋ)" },
    { id: "sent", name: "讀(ㄉㄨˊ)句(ㄐㄩˋ)子(˙ㄗ)" },
    { id: "find", name: "哪(ㄋㄚˇ)些(ㄒㄧㄝ)圖(ㄊㄨˊ)有(ㄧㄡˇ)這(ㄓㄜˋ)個(˙ㄍㄜ)音(ㄧㄣ)" },
    { id: "pair", name: "兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)音(ㄧㄣ)配(ㄆㄟˋ)成(ㄔㄥˊ)詞(ㄘˊ)" },
    { id: "half", name: "前(ㄑㄧㄢˊ)半(ㄅㄢˋ)句(ㄐㄩˋ)接(ㄐㄧㄝ)後(ㄏㄡˋ)半(ㄅㄢˋ)句(ㄐㄩˋ)" },
    { id: "blank", name: "句(ㄐㄩˋ)子(˙ㄗ)裡(ㄌㄧˇ)缺(ㄑㄩㄝ)的(˙ㄉㄜ)音(ㄧㄣ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};
var N_LISTEN = 8, N_PIC = 6, N_BLEND = 6, N_TONE = 8;       /* 每個活動一次幾題 */
var N_SENT = 6, N_FIND = 5, N_PAIR = 5, N_HALF = 5, N_BLANK = 6;

/* 9. 句子題（Z1／Z4）：pic 圖、ok 正確句子（純注音字串用空格隔開音節）、bad 錯的句子、L 最晚用到第幾課、blank 挖空的是第幾個音節（從 0 算，給 Z4）
   句子用首冊語詞自編，不是測驗卷原文。音節寫法和 SAY／WORDS 一致。 */
var SENT = [
  { pic: "🐱🏃", ok: "ㄇㄠ ㄇㄧ ㄆㄠˇ", bad: ["ㄜˊ ㄅㄠˇ ˙ㄅㄠ ㄆㄠˇ", "ㄨ ㄍㄨㄟ ㄆㄠˇ"], L: 1, blank: 2 },
  { pic: "🦢👶", ok: "ㄜˊ ㄅㄠˇ ˙ㄅㄠ ㄏㄚ ㄏㄚ ㄏㄚ", bad: ["ㄇㄠ ㄇㄧ ㄏㄚ ㄏㄚ ㄏㄚ", "ㄏㄜˊ ㄇㄚˇ ㄏㄚ ㄏㄚ ㄏㄚ"], L: 2, blank: 0 },
  { pic: "🦛🛁", ok: "ㄏㄜˊ ㄇㄚˇ ㄧㄠˋ ㄑㄩˋ ㄆㄠˋ ㄗㄠˇ", bad: ["ㄏㄜˊ ㄌㄧˊ ㄧㄠˋ ㄑㄩˋ ㄆㄠˋ ㄗㄠˇ", "ㄜˊ ㄇㄚ ˙ㄇㄚ ㄧㄠˋ ㄑㄩˋ ㄆㄠˋ ㄗㄠˇ"], L: 3, blank: 0 },
  { pic: "🎒😄", ok: "ㄅㄟ ˙ㄓㄜ ㄕㄨ ㄅㄠ ㄒㄧㄠˋ ㄒㄧ ㄒㄧ", bad: ["ㄅㄟ ˙ㄓㄜ ㄌㄨㄛˊ ˙ㄅㄛ ㄒㄧㄠˋ ㄒㄧ ㄒㄧ", "ㄕㄡˇ ㄌㄚ ㄕㄡˇ ㄒㄧㄠˋ ㄒㄧ ㄒㄧ"], L: 4, blank: 2 },
  { pic: "👫🛝", ok: "ㄏㄠˇ ㄆㄥˊ ㄧㄡˇ ㄧˋ ㄑㄧˇ ㄨㄢˊ ㄑㄧㄠˋ ㄑㄧㄠˋ ㄅㄢˇ", bad: ["ㄏㄠˇ ㄆㄥˊ ㄧㄡˇ ㄧˋ ㄑㄧˇ ㄉㄨˊ ㄕㄨ", "ㄒㄧㄠˇ ㄋㄧㄠˇ ㄧˋ ㄑㄧˇ ㄨㄢˊ ㄑㄧㄠˋ ㄑㄧㄠˋ ㄅㄢˇ"], L: 5, blank: 1 },
  { pic: "🌺🙏", ok: "ㄙㄨㄥˋ ㄧˋ ㄉㄨㄛˇ ㄒㄧㄠˇ ㄏㄨㄥˊ ㄏㄨㄚ ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ", bad: ["ㄙㄨㄥˋ ㄧˋ ㄓ ㄒㄧㄠˇ ㄍㄡˇ ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ", "ㄙㄨㄥˋ ㄧˋ ㄉㄨㄛˇ ㄌㄨㄛˊ ˙ㄅㄛ ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ"], L: 6, blank: 5 },
  { pic: "🐢🐰🏁", ok: "ㄨ ㄍㄨㄟ ㄏㄢˋ ㄊㄨˋ ˙ㄗ ㄅㄧˇ ㄙㄞˋ", bad: ["ㄨ ㄍㄨㄟ ㄏㄢˋ ㄒㄧㄠˇ ㄍㄡˇ ㄅㄧˇ ㄙㄞˋ", "ㄏㄨㄤˊ ㄋㄧㄡˊ ㄏㄢˋ ㄊㄨˋ ˙ㄗ ㄅㄧˇ ㄙㄞˋ"], L: 7, blank: 3 },
  { pic: "🥕🐘", ok: "ㄉㄚˋ ㄒㄧㄤˋ ㄅㄚˊ ㄌㄨㄛˊ ˙ㄅㄛ", bad: ["ㄊㄨˋ ˙ㄗ ㄅㄚˊ ㄌㄨㄛˊ ˙ㄅㄛ", "ㄉㄚˋ ㄒㄧㄤˋ ㄅㄚˊ ㄏㄨㄤˊ ㄋㄧㄡˊ"], L: 8, blank: 0 },
  { pic: "🦚🎭", ok: "ㄎㄨㄥˇ ㄑㄩㄝˋ ㄗㄞˋ ㄅㄧㄠˇ ㄧㄢˇ", bad: ["ㄎㄨㄥˇ ㄑㄩㄝˋ ㄗㄞˋ ㄉㄨˊ ㄕㄨ", "ㄒㄧㄠˇ ㄧㄤˊ ㄗㄞˋ ㄅㄧㄠˇ ㄧㄢˇ"], L: 9, blank: 0 },
  { pic: "🐶🥛", ok: "ㄒㄧㄠˇ ㄍㄡˇ ㄏㄜ ㄋㄧㄡˊ ㄋㄞˇ", bad: ["ㄒㄧㄠˇ ㄍㄡˇ ㄏㄜ ㄔㄚˊ", "ㄒㄧㄠˇ ㄋㄧㄠˇ ㄏㄜ ㄋㄧㄡˊ ㄋㄞˇ"], L: 5, blank: 3 },
  { pic: "🍎🌈", ok: "ㄆㄧㄥˊ ㄍㄨㄛˇ ㄏㄢˋ ㄘㄞˇ ㄏㄨㄥˊ", bad: ["ㄆㄧㄥˊ ㄍㄨㄛˇ ㄏㄢˋ ㄌㄨㄛˊ ˙ㄅㄛ", "ㄩˋ ㄇㄧˇ ㄏㄢˋ ㄘㄞˇ ㄏㄨㄥˊ"], L: 6, blank: 3 },
  { pic: "🌙☁️", ok: "ㄩㄝˋ ㄌㄧㄤˋ ㄏㄢˋ ㄅㄞˊ ㄩㄣˊ", bad: ["ㄩㄝˋ ㄌㄧㄤˋ ㄏㄢˋ ㄌㄧˋ ㄓ", "ㄊㄤˊ ㄍㄨㄛˇ ㄏㄢˋ ㄅㄞˊ ㄩㄣˊ"], L: 9, blank: 4 }
];
/* Z2：題目符號 → 含這個符號的語詞（從 EX／WORDS），再配幾個不含的當干擾 */
var FIND_SYMS = [
  { sym: "ㄛ", L: 3 }, { sym: "ㄢ", L: 3 }, { sym: "ㄤ", L: 3 },
  { sym: "ㄈ", L: 2 }, { sym: "ㄨ", L: 2 }, { sym: "ㄩ", L: 3 },
  { sym: "ㄐ", L: 6 }, { sym: "ㄩㄝ", L: 9 }, { sym: "ㄨㄣ", L: 9 }, { sym: "ㄩㄣ", L: 9 }
];
/* Z3：兩個音節的語詞（左邊第一音、右邊第二音） */
var PAIR_WORDS = [
  ["貓(ㄇㄠ)咪(ㄇㄧ)", "🐱"], ["皮(ㄆㄧˊ)包(ㄅㄠ)", "👛"], ["毛(ㄇㄠˊ)衣(ㄧ)", "🧥"], ["稻(ㄉㄠˋ)米(ㄇㄧˇ)", "🌾"],
  ["河(ㄏㄜˊ)馬(ㄇㄚˇ)", "🦛"], ["泡(ㄆㄠˋ)澡(ㄗㄠˇ)", "🛁"], ["書(ㄕㄨ)包(ㄅㄠ)", "🎒"], ["耳(ㄦˇ)朵(˙ㄉㄨㄛ)", "👂"],
  ["小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)", "🐶"], ["大(ㄉㄚˋ)海(ㄏㄞˇ)", "🌊"], ["蜜(ㄇㄧˋ)蜂(ㄈㄥ)", "🐝"], ["讀(ㄉㄨˊ)書(ㄕㄨ)", "📖"],
  ["蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", "🍎"], ["氣(ㄑㄧˋ)球(ㄑㄧㄡˊ)", "🎈"], ["西(ㄒㄧ)瓜(ㄍㄨㄚ)", "🍉"], ["糖(ㄊㄤˊ)果(ㄍㄨㄛˇ)", "🍬"],
  ["日(ㄖˋ)曆(ㄌㄧˋ)", "📅"], ["磁(ㄘˊ)鐵(ㄊㄧㄝˇ)", "🧲"], ["游(ㄧㄡˊ)泳(ㄩㄥˇ)", "🏊"], ["菜(ㄘㄞˋ)園(ㄩㄢˊ)", "🥦"],
  ["開(ㄎㄞ)心(ㄒㄧㄣ)", "😄"], ["金(ㄐㄧㄣ)魚(ㄩˊ)", "🐠"], ["白(ㄅㄞˊ)雲(ㄩㄣˊ)", "☁️"], ["花(ㄏㄨㄚ)朵(ㄉㄨㄛˇ)", "🌸"]
];
/* Z1 前半句接後半句：a 前半、b 後半（給孩子看的中文＋注音）、pic 圖、say 念整句、L 最晚課次。
   自編，不照抄測驗卷。前半多半停在「把＋受詞」後，後半是專屬結果，避免主語＋任意動作可互換。 */
var HALF_SENTS = [
  /* 1～3 */
  { a: "弟(ㄉㄧˋ)弟(˙ㄉㄧ)把(ㄅㄚˇ)筆(ㄅㄧˇ)蓋(ㄍㄞˋ)", b: "轉(ㄓㄨㄢˇ)緊(ㄐㄧㄣˇ)收(ㄕㄡ)進(ㄐㄧㄣˋ)筆(ㄅㄧˇ)袋(ㄉㄞˋ)", pic: "👦🖊️", say: "弟弟把筆蓋轉緊收進筆袋", L: 1 },
  { a: "鵝(ㄜˊ)寶(ㄅㄠˇ)寶(˙ㄅㄠ)把(ㄅㄚˇ)白(ㄅㄞˊ)翅(ㄔˋ)膀(ㄅㄤˇ)", b: "拍(ㄆㄞ)得(˙ㄉㄜ)水(ㄕㄨㄟˇ)花(ㄏㄨㄚ)四(ㄙˋ)處(ㄔㄨˋ)飛(ㄈㄟ)", pic: "🦢💦", say: "鵝寶寶把白翅膀拍得水花四處飛", L: 2 },
  { a: "河(ㄏㄜˊ)馬(ㄇㄚˇ)把(ㄅㄚˇ)大(ㄉㄚˋ)嘴(ㄗㄨㄟˇ)巴(˙ㄅㄚ)", b: "張(ㄓㄤ)成(ㄔㄥˊ)一(ㄧˊ)個(˙ㄍㄜ)山(ㄕㄢ)洞(ㄉㄨㄥˋ)", pic: "🦛😮", say: "河馬把大嘴巴張成一個山洞", L: 3 },
  /* 4～6 */
  { a: "媽(ㄇㄚ)媽(˙ㄇㄚ)把(ㄅㄚˇ)新(ㄒㄧㄣ)書(ㄕㄨ)包(ㄅㄠ)", b: "塞(ㄙㄞ)滿(ㄇㄢˇ)課(ㄎㄜˋ)本(ㄅㄣˇ)和(ㄏㄢˋ)筆(ㄅㄧˇ)", pic: "🎒📚", say: "媽媽把新書包塞滿課本和筆", L: 4 },
  { a: "小(ㄒㄧㄠˇ)狗(ㄍㄡˇ)把(ㄅㄚˇ)整(ㄓㄥˇ)碗(ㄨㄢˇ)牛(ㄋㄧㄡˊ)奶(ㄋㄞˇ)", b: "舔(ㄊㄧㄢˇ)得(˙ㄉㄜ)乾(ㄍㄢ)乾(ㄍㄢ)淨(ㄐㄧㄥˋ)淨(ㄐㄧㄥˋ)", pic: "🐶🥛", say: "小狗把整碗牛奶舔得乾乾淨淨", L: 5 },
  { a: "好(ㄏㄠˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)把(ㄅㄚˇ)那(ㄋㄚˋ)顆(ㄎㄜ)足(ㄗㄨˊ)球(ㄑㄧㄡˊ)", b: "射(ㄕㄜˋ)進(ㄐㄧㄣˋ)球(ㄑㄧㄡˊ)門(ㄇㄣˊ)網(ㄨㄤˇ)裡(ㄌㄧˇ)", pic: "⚽🥅", say: "好朋友把那顆足球射進球門網裡", L: 5 },
  { a: "卡(ㄎㄚˇ)片(ㄆㄧㄢˋ)上(ㄕㄤˋ)我(ㄨㄛˇ)畫(ㄏㄨㄚˋ)了(˙ㄌㄜ)", b: "一(ㄧˋ)朵(ㄉㄨㄛˇ)香(ㄒㄧㄤ)香(ㄒㄧㄤ)的(˙ㄉㄜ)小(ㄒㄧㄠˇ)紅(ㄏㄨㄥˊ)花(ㄏㄨㄚ)", pic: "🎴🌺", say: "卡片上我畫了一朵香香的小紅花", L: 6 },
  { a: "大(ㄉㄚˋ)風(ㄈㄥ)把(ㄅㄚˇ)樹(ㄕㄨˋ)上(ㄕㄤˋ)蘋(ㄆㄧㄥˊ)果(ㄍㄨㄛˇ)", b: "吹(ㄔㄨㄟ)得(˙ㄉㄜ)掉(ㄉㄧㄠˋ)了(˙ㄌㄜ)一(ㄧˋ)地(ㄉㄧˋ)", pic: "🌬️🍎", say: "大風把樹上蘋果吹得掉了一地", L: 6 },
  /* 7～9 */
  { a: "烏(ㄨ)龜(ㄍㄨㄟ)和(ㄏㄢˋ)兔(ㄊㄨˋ)子(˙ㄗ)把(ㄅㄚˇ)比(ㄅㄧˇ)賽(ㄙㄞˋ)日(ㄖˋ)", b: "訂(ㄉㄧㄥˋ)在(ㄗㄞˋ)明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)清(ㄑㄧㄥ)早(ㄗㄠˇ)", pic: "🐢🐰🏁", say: "烏龜和兔子把比賽日訂在明天清早", L: 7 },
  { a: "大(ㄉㄚˋ)象(ㄒㄧㄤˋ)鼻(ㄅㄧˊ)子(˙ㄗ)捲(ㄐㄩㄢˇ)著(˙ㄓㄜ)蘿(ㄌㄨㄛˊ)蔔(˙ㄅㄛ)", b: "用(ㄩㄥˋ)力(ㄌㄧˋ)往(ㄨㄤˇ)上(ㄕㄤˋ)拔(ㄅㄚˊ)", pic: "🐘🥕", say: "大象鼻子捲著蘿蔔用力往上拔", L: 8 },
  { a: "孔(ㄎㄨㄥˇ)雀(ㄑㄩㄝˋ)把(ㄅㄚˇ)五(ㄨˇ)彩(ㄘㄞˇ)尾(ㄨㄟˇ)羽(ㄩˇ)", b: "一(ㄧˋ)根(ㄍㄣ)一(ㄧˋ)根(ㄍㄣ)立(ㄌㄧˋ)成(ㄔㄥˊ)圓(ㄩㄢˊ)屏(ㄆㄧㄥˊ)", pic: "🦚", say: "孔雀把五彩尾羽一根一根立成圓屏", L: 9 },
  { a: "月(ㄩㄝˋ)亮(ㄌㄧㄤˋ)把(ㄅㄚˇ)黑(ㄏㄟ)夜(ㄧㄝˋ)的(˙ㄉㄜ)天(ㄊㄧㄢ)空(ㄎㄨㄥ)", b: "染(ㄖㄢˇ)上(ㄕㄤˋ)銀(ㄧㄣˊ)銀(ㄧㄣˊ)的(˙ㄉㄜ)光(ㄍㄨㄤ)", pic: "🌙✨", say: "月亮把黑夜的天空染上銀銀的光", L: 9 },
  { a: "雪(ㄒㄩㄝˇ)人(ㄖㄣˊ)把(ㄅㄚˇ)紅(ㄏㄨㄥˊ)圍(ㄨㄟˊ)巾(ㄐㄧㄣ)", b: "圍(ㄨㄟˊ)在(ㄗㄞˋ)自(ㄗˋ)己(ㄐㄧˇ)脖(ㄅㄛˊ)子(˙ㄗ)上(ㄕㄤˋ)", pic: "⛄🧣", say: "雪人把紅圍巾圍在自己脖子上", L: 9 }
];
var TXT_SENT = {
  sentIntro: "看(ㄎㄢˋ)圖(ㄊㄨˊ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)對(ㄉㄨㄟˋ)的(˙ㄉㄜ)句(ㄐㄩˋ)子(˙ㄗ)。",
  sentQ: "哪(ㄋㄚˇ)一(ㄧˊ)句(ㄐㄩˋ)和(ㄏㄢˋ)圖(ㄊㄨˊ)一(ㄧˊ)樣(ㄧㄤˋ)？",
  findIntro: "題(ㄊㄧˊ)目(ㄇㄨˋ)有(ㄧㄡˇ)一(ㄧˊ)個(˙ㄍㄜ)符(ㄈㄨˊ)號(ㄏㄠˋ)，點(ㄉㄧㄢˇ)出(ㄔㄨ)所(ㄙㄨㄛˇ)有(ㄧㄡˇ)含(ㄏㄢˊ)這(ㄓㄜˋ)個(˙ㄍㄜ)音(ㄧㄣ)的(˙ㄉㄜ)圖(ㄊㄨˊ)，再(ㄗㄞˋ)按(ㄢˋ)「好(ㄏㄠˇ)了(˙ㄌㄜ)」。",
  findQ: "哪(ㄋㄚˇ)些(ㄒㄧㄝ)圖(ㄊㄨˊ)有(ㄧㄡˇ)這(ㄓㄜˋ)個(˙ㄍㄜ)音(ㄧㄣ)？",
  findDone: "好(ㄏㄠˇ)了(˙ㄌㄜ)",
  pairIntro: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)音(ㄧㄣ)，右(ㄧㄡˋ)邊(ㄅㄧㄢ)點(ㄉㄧㄢˇ)另(ㄌㄧㄥˋ)一(ㄧˊ)個(˙ㄍㄜ)，配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˊ)個(˙ㄍㄜ)語(ㄩˇ)詞(ㄘˊ)。",
  pairQ: "把(ㄅㄚˇ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)音(ㄧㄣ)配(ㄆㄟˋ)成(ㄔㄥˊ)語(ㄩˇ)詞(ㄘˊ)。",
  halfIntro: "左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)點(ㄉㄧㄢˇ)前(ㄑㄧㄢˊ)半(ㄅㄢˋ)句(ㄐㄩˋ)，右(ㄧㄡˋ)邊(ㄅㄧㄢ)點(ㄉㄧㄢˇ)後(ㄏㄡˋ)半(ㄅㄢˋ)句(ㄐㄩˋ)，配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˋ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)。",
  halfQ: "把(ㄅㄚˇ)前(ㄑㄧㄢˊ)半(ㄅㄢˋ)句(ㄐㄩˋ)和(ㄏㄢˋ)後(ㄏㄡˋ)半(ㄅㄢˋ)句(ㄐㄩˋ)配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˋ)句(ㄐㄩˋ)話(ㄏㄨㄚˋ)。",
  blankIntro: "看(ㄎㄢˋ)圖(ㄊㄨˊ)，選(ㄒㄩㄢˇ)出(ㄔㄨ)句(ㄐㄩˋ)子(˙ㄗ)裡(ㄌㄧˇ)缺(ㄑㄩㄝ)的(˙ㄉㄜ)音(ㄧㄣ)。",
  blankQ: "「？」是(ㄕˋ)哪(ㄋㄚˇ)個(˙ㄍㄜ)音(ㄧㄣ)？"
};

/* ====================================================================
   二、把資料整理成好用的樣子
   ==================================================================== */
var INIT = ROWS_I.join("");
var LV = {};                 /* 符號（或結合韻）→ 第幾課教的 */
var KIND = {};               /* 符號 → "I" 聲母、"F" 韻母、"C" 結合韻 */
(function () {
  for (var n = 1; n < LESSONS.length; n++) {
    var L = LESSONS[n];
    L.i.split("").forEach(function (s) { LV[s] = n; KIND[s] = "I"; });
    L.f.split("").forEach(function (s) { LV[s] = n; KIND[s] = "F"; });
    L.c.forEach(function (s) { LV[s] = n; KIND[s] = "C"; });
  }
})();
var VALID = {};              /* 有這個音節嗎（不看聲調） */
Object.keys(VTAB).forEach(function (f) {
  VTAB[f].split("").forEach(function (i) { VALID[(i === "_" ? "" : i) + f] = 1; });
});
var TONE_MARK = ["", "", "ˊ", "ˇ", "ˋ", "˙"];
/* 把一個音拆開：ㄇㄠˊ → { body:"ㄇㄠ", i:"ㄇ", f:"ㄠ", tone:2 }；輕聲是 5 */
function parse(z) {
  var tone = z.indexOf("˙") >= 0 ? 5 : z.indexOf("ˊ") >= 0 ? 2 : z.indexOf("ˇ") >= 0 ? 3 : z.indexOf("ˋ") >= 0 ? 4 : 1;
  var body = z.replace(/[ˊˇˋ˙]/g, ""), i = INIT.indexOf(body.charAt(0)) >= 0 ? body.charAt(0) : "";
  return { z: z, body: body, i: i, f: body.slice(i.length), tone: tone };
}
function withTone(body, tone) { return tone === 5 ? "˙" + body : body + TONE_MARK[tone]; }
/* 這個音用到的符號，最晚是第幾課教的（結合韻算一個單位） */
function lessonOf(body) {
  var p = parse(body);
  return Math.max(p.i ? LV[p.i] : 0, p.f ? LV[p.f] : 0);
}
var SAY = {};                /* 音 → 送去念的字 */
var SAY_LIST = [];           /* [{ z, ch, body, tone, L }] */
SAY_SRC.join(" ").split(/\s+/).forEach(function (t) {
  if (!t) return;
  var k = t.split(":"), p = parse(k[0]);
  SAY[k[0]] = k[1];
  SAY_LIST.push({ z: k[0], ch: k[1], body: p.body, tone: p.tone, L: lessonOf(p.body) });
});
/* 語詞：拆成一個字一個字 */
var RE_ZC = /([㐀-鿿])\(([^)]+)\)/g;
function wordOf(src) {
  var chars = [], m, L = 0;
  RE_ZC.lastIndex = 0;
  while ((m = RE_ZC.exec(src[0]))) { var p = parse(m[2]); p.c = m[1]; chars.push(p); L = Math.max(L, lessonOf(p.body)); }
  return { w: src[0], e: src[1], t: (src[2] || "").split("").map(Number), chars: chars, plain: G1.plain(src[0]), L: L };
}
var WLIST = WORDS.map(wordOf);

/* ---------- 範圍 ---------- */
var RANGE = [1, 9];
function inRange(L) { return L >= RANGE[0] && L <= RANGE[1]; }
function symOn(s) { return inRange(LV[s]); }

/* ====================================================================
   三、出題
   ==================================================================== */
/* 幫一個音找 n 個「容易混」的錯誤選項（不看聲調的音）。一定是真的有的音，而且只用範圍裡學過的符號。 */
function distract(body, n) {
  var p = parse(body), out = [], seen = {};
  seen[body] = 1;
  function add(b) {
    if (out.length >= n || seen[b] || !VALID[b] || !(lessonOf(b) <= RANGE[1])) return;
    seen[b] = 1; out.push(b);
  }
  var ci = p.i ? (CI[p.i] || "").split("") : [], cf = p.f ? (CF[p.f] || []) : [];
  var A = ci.map(function (c) { return c + p.f; }), B = cf.map(function (c) { return p.i + c; });
  var first = Math.random() < 0.5 ? A : B, second = first === A ? B : A;
  /* 先放最容易混的那一個，再放同一種（都換聲母或都換韻母）的，不夠才換另一種 */
  add(first[0]);
  G1.shuffle(first.slice(1)).forEach(add);
  add(second[0]);
  G1.shuffle(second.slice(1)).forEach(add);
  ci.forEach(function (c) { cf.forEach(function (d) { add(c + d); }); });
  if (out.length < n) G1.shuffle(INIT.split("")).forEach(function (c) { add(c + p.f); });
  if (out.length < n) G1.shuffle(Object.keys(VTAB)).forEach(function (f) { add(p.i + f); });
  return out;
}
/* 一個音的選項：正確的＋2～3 個容易混的，聲調都一樣。回傳 { opts:[有聲調的音], a:正確的是第幾個 } */
function sylOptions(body, tone) {
  var d = distract(body, 3), n = d.length >= 3 && Math.random() < 0.35 ? 3 : 2;
  var all = G1.shuffle([body].concat(d.slice(0, n)));
  return { opts: all.map(function (b) { return withTone(b, tone); }), a: all.indexOf(body) };
}
function optHTML(o) { return o.opts.map(function (z) { return col(z); }); }

/* 聽音選符號：念一個字，選它的音 */
function makeListen(n) {
  var pool = SAY_LIST.filter(function (x) { return inRange(x.L); });
  return G1.pick(pool, n).map(function (x) {
    var o = sylOptions(x.body, x.tone);
    return { kind: "listen", key: x.z, q: TXT.listenQ, say: x.ch + "。" + x.ch + "。", peek: x.ch,
      opts: optHTML(o), optZ: o.opts, a: o.a, cls: "zy-opts n" + o.opts.length,
      ans: col(x.z), ansSay: x.ch, fb: TXT.listenFb.replace("{w}", x.ch + "(" + x.z + ")") };
  });
}
/* 一排音：語詞的注音，第 k 個字換成別的東西 */
function showRow(w, k, html) {
  return w.chars.map(function (c, j) { return j === k ? html : col(c.z); }).join("");
}
/* 看圖選拼音：看圖、聽語詞，選出「？」那個字的音 */
function makePic(n) {
  var pool = WLIST.filter(function (w) { return inRange(w.L); });
  return G1.pick(pool, n).map(function (w) {
    var k = Math.floor(Math.random() * w.chars.length), c = w.chars[k], o = sylOptions(c.body, c.tone);
    return { kind: "pic", key: w.plain + k, pic: w.e, show: showRow(w, k, '<span class="zy-blank zy-fill">？</span>'), q: TXT.picQ, say: w.plain, peek: w.plain,
      opts: optHTML(o), optZ: o.opts, a: o.a, cls: "zy-opts n" + o.opts.length,
      ans: col(c.z), fill: col(c.z), ansSay: w.plain, fb: w.e + " " + w.w + "。" };
  });
}
/* 聲調：聽語詞，選黃色格子裡那個字的聲調 */
function toneAsk(c) {
  return '<span class="zy-s zy-ask zy-fill">' + G1.zyCol(c.body) + '<b class="zy-q">？</b></span>';
}
function makeTone(n) {
  var pool = [];
  WLIST.forEach(function (w) { if (inRange(w.L)) w.t.forEach(function (k) { pool.push({ w: w, k: k }); }); });
  /* 五種聲調盡量都出現：先每一種抽一題，再隨機補滿；同一個語詞只出一次 */
  var picked = [], used = {};
  function take(x) { if (picked.length < n && !used[x.w.plain]) { used[x.w.plain] = 1; picked.push(x); } }
  pool = G1.shuffle(pool);
  [1, 2, 3, 4, 5].forEach(function (t) { for (var j = 0; j < pool.length; j++) if (pool[j].w.chars[pool[j].k].tone === t && !used[pool[j].w.plain]) { take(pool[j]); break; } });
  pool.forEach(take);
  return G1.shuffle(picked).map(function (x) {
    var w = x.w, c = w.chars[x.k];
    return { kind: "tone", key: w.plain + x.k, pic: w.e, show: showRow(w, x.k, toneAsk(c)), q: TXT.toneQ, say: w.plain, peek: w.plain,
      opts: [1, 2, 3, 4, 5].map(function (t) { return TM[t] + "<span>" + G1.zy(TONE_NAME[t]) + "</span>"; }), a: c.tone - 1, cls: "zy-tones",
      ans: G1.zy(TONE_NAME[c.tone]), fill: '<span class="zy-s zy-ask">' + G1.zyCol(c.z) + "</span>", ansSay: G1.plain(TONE_NAME[c.tone]) + "。" + w.plain,
      fb: w.e + " " + w.w + "。" + TXT.toneFb.replace("{c}", c.c + "(" + c.z + ")").replace("{t}", TONE_NAME[c.tone]) };
  });
}
/* 拼拼看：聲母＋韻母（結合韻算一個）。只出「有聲母也有韻母」的字。 */
function symOptions(right, cands, all) {
  var out = [right];
  function add(s) { if (out.length < 3 && out.indexOf(s) < 0 && LV[s] <= RANGE[1]) out.push(s); }
  cands.forEach(add);
  G1.shuffle(all).forEach(add);
  return G1.shuffle(out);
}
function makeBlend(n) {
  var pool = [];
  WLIST.forEach(function (w) { if (inRange(w.L)) w.chars.forEach(function (c, k) { if (c.i && c.f) pool.push({ w: w, k: k }); }); });
  var picked = [], used = {};
  G1.shuffle(pool).forEach(function (x) { if (picked.length < n && !used[x.w.plain]) { used[x.w.plain] = 1; picked.push(x); } });
  var allF = Object.keys(LV).filter(function (s) { return KIND[s] !== "I"; });
  return picked.map(function (x) {
    var c = x.w.chars[x.k];
    return { w: x.w, k: x.k, c: c, ok: null,
      optI: symOptions(c.i, (CI[c.i] || "").split(""), INIT.split("")),
      optF: symOptions(c.f, CF[c.f] || [], allF) };
  });
}
/* 小測驗：聽音 4 題＋看圖選拼音 3 題＋聲調 3 題，混在一起 */
function makeQuiz() { return G1.shuffle(makeListen(4).concat(makePic(3), makeTone(3))); }

/* ---- Z1～Z4 出題 ---- */
function sylCols(spaceSep) {
  return spaceSep.split(/\s+/).map(function (z) { return col(z); }).join("");
}
function makeSent(n) {
  var pool = SENT.filter(function (s) { return inRange(s.L); });
  return G1.pick(pool, Math.min(n, pool.length)).map(function (s) {
    var opts = G1.shuffle([s.ok].concat(s.bad.slice(0, 2)));
    return { pic: s.pic, ok: s.ok, opts: opts, a: opts.indexOf(s.ok), say: s.ok.replace(/\s+/g, ""), L: s.L };
  });
}
/* 語詞有沒有「這個符號」：只看聲母／韻母（或結合韻）整段相相等，避免 ㄛ 誤判進 ㄨㄛ */
function wordHasSym(w, sym) {
  return w.chars.some(function (c) { return c.i === sym || c.f === sym; });
}
function makeFind(n) {
  var pool = FIND_SYMS.filter(function (x) { return inRange(x.L) && LV[x.sym] <= RANGE[1]; });
  return G1.pick(pool, Math.min(n, pool.length)).map(function (x) {
    var yes = WLIST.filter(function (w) { return inRange(w.L) && wordHasSym(w, x.sym); });
    var no = WLIST.filter(function (w) { return inRange(w.L) && !wordHasSym(w, x.sym); });
    var picks = G1.pick(yes, Math.min(3, yes.length)).concat(G1.pick(no, Math.min(3, no.length)));
    picks = G1.shuffle(picks).slice(0, 6);
    var ans = {};
    picks.forEach(function (w, i) { if (wordHasSym(w, x.sym)) ans[i] = 1; });
    return { sym: x.sym, items: picks, ans: ans, say: (EX[x.sym] || ["", ""])[0] };
  });
}
function makePair(n) {
  var pool = PAIR_WORDS.map(wordOf).filter(function (w) { return w.chars.length === 2 && inRange(w.L); });
  var picked = G1.pick(pool, Math.min(n, pool.length));
  var rights = picked.map(function (w) { return w.chars[1].z; });
  var extra = WLIST.filter(function (w) { return w.chars.length >= 2 && inRange(w.L); });
  G1.shuffle(extra).forEach(function (w) {
    var z = w.chars[1].z;
    if (rights.indexOf(z) < 0 && rights.length < n + 2) rights.push(z);
  });
  return {
    left: picked.map(function (w) { return { z: w.chars[0].z, w: w }; }),
    right: G1.shuffle(rights.slice(0, Math.max(picked.length + 1, Math.min(rights.length, picked.length + 2)))),
    map: picked.reduce(function (m, w) { m[w.chars[0].z] = w; return m; }, {})
  };
}
function makeHalf(n) {
  var pool = HALF_SENTS.filter(function (s) { return inRange(s.L); });
  var picked = G1.pick(pool, Math.min(n, pool.length));
  var rights = picked.map(function (s) { return s.b; });
  G1.shuffle(pool).forEach(function (s) {
    if (rights.indexOf(s.b) < 0 && rights.length < picked.length + 2) rights.push(s.b);
  });
  return {
    left: picked.map(function (s) { return { a: s.a, s: s }; }),
    right: G1.shuffle(rights.slice(0, Math.max(picked.length + 1, Math.min(rights.length, picked.length + 2)))),
    map: picked.reduce(function (m, s) { m[s.a] = s; return m; }, {})
  };
}
function makeBlank(n) {
  var pool = SENT.filter(function (s) { return inRange(s.L); });
  return G1.pick(pool, Math.min(n, pool.length)).map(function (s) {
    var parts = s.ok.split(/\s+/), k = Math.min(s.blank, parts.length - 1), need = parts[k], p = parse(need);
    var o = sylOptions(p.body, p.tone);
    return { pic: s.pic, parts: parts, k: k, need: need, opts: o.opts, a: o.a, say: s.ok.replace(/\s+/g, "") };
  });
}

/* ====================================================================
   四、畫面上的小零件
   ==================================================================== */
/* 一個音（或一個符號）→ 直排的注音。solo=true 是沒有聲調的單一符號（左右不用留聲調的位置）。 */
function col(z, solo) { return '<span class="zy-s' + (solo ? " zy-solo" : "") + '">' + G1.zyCol(z) + "</span>"; }
/* 聲調符號的小圖（一聲不用寫，畫一個空的虛線框） */
var TM = ["",
  '<svg class="zy-tm" viewBox="0 0 10 10" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1.5"/></svg>',
  '<svg class="zy-tm" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.6 8 L7.4 2"/></svg>',
  '<svg class="zy-tm" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.4 2.8 L5 7.6 L8.6 2.8"/></svg>',
  '<svg class="zy-tm" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.6 2 L7.4 8"/></svg>',
  '<svg class="zy-tm" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="1.7"/></svg>'];
/* 回饋框：html 是要顯示的內容，sayText 是 🔊 要念的字 */
function fbShow(el, kind, html, sayText) {
  el.className = "g1-fb show " + kind;
  el.innerHTML = '<div class="g1-fbt">' + html + "</div>" + (sayText ? '<button type="button" class="g1-say" data-say="' + esc(G1.plain(sayText)) + '" aria-label="念出來">🔊</button>' : "");
}
/* 答案的小框（放在回饋那一句話裡）：「💡 答案是 [ㄇㄠ]」 */
function ansBox(lead, html) { return '<span class="zy-fbrow"><span>' + lead + '</span><span class="zy-fbans">' + html + "</span></span> "; }
/* 題目最上面：圖＋那一排音 */
function headHTML(pic, show) {
  if (!pic && !show) return "";
  return '<div class="zy-head">' + (pic ? '<span class="zy-pic" data-nozy>' + pic + "</span>" : "") + (show ? '<div class="zy-show">' + show + "</div>" : "") + "</div>";
}
/* 題目那一列：題目、👀（看字）、🔊（再聽一次）；下面是「看字」打開以後的框。
   「看字」：聽不清楚、或這台裝置沒有語音的時候，把送去念的國字顯示出來，請大人念。 */
function qrowHTML(q, peek) {
  return '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(q) + '</div><button type="button" class="zy-round zy-peek" aria-label="看字">👀</button>' +
    '<button type="button" class="g1-say zy-qsay" aria-label="再聽一次">🔊</button></div>' +
    '<div class="zy-peekbox g1-hidden"><b data-nozy>' + esc(peek) + "</b><span>" + G1.zy(TXT.askAdult) + "</span></div>";
}
function wirePeek(host) {
  var b = host.querySelector(".zy-peek"), box = host.querySelector(".zy-peekbox");
  if (!b) return;
  function open() { box.classList.remove("g1-hidden"); b.classList.add("g1-hidden"); }
  b.addEventListener("click", open);
  if (!G1.canSpeak()) open();              /* 沒有語音的裝置：直接顯示，題目一樣可以做 */
}
function introHTML(text) {
  return '<div class="g1-sayrow"><div class="g1-qt" style="text-align:center">' + G1.zy(text) + "</div>" + G1.sayBtn(text) + "</div>" +
    '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + G1.zy(G1.T.start) + "</button></div>";
}
function nextHTML(last) {
  return '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + G1.zy(last ? G1.T.seeResult : G1.T.next) + "</button></div>";
}

/* ---------- 這一頁自己的選擇題（選項是注音，不是國字，所以不用 G1.quiz） ----------
   mcq(元素, 出題的函式, { id, intro, bonus, onDone })
   一題的寫法：{ pic 圖, show 題目上面那一排音(HTML), q 題目(有注音), say 要念的字, peek 「看字」顯示的國字,
                opts [選項的 HTML], a 正確的是第幾個, cls 選項的排法, ans 正確答案(HTML), fill 答完以後「？」要換成什麼(HTML),
                ansSay 答錯時念的字, fb 答完的說明(有注音) }
   規則和 G1.quiz 一樣：答對一題 1 顆星；答錯不扣分，馬上顯示並念出正確答案。 */
function mcq(host, make, opt) {
  host = $(host); opt = opt || {};
  var list = [], i = 0, right = 0, locked = false;
  function intro() {
    setBusy(opt.id, false);
    host.innerHTML = introHTML(opt.intro);
    host.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() { list = make(); i = 0; right = 0; setBusy(opt.id, true); draw(); }
  function draw() {
    var it = list[i], h = G1.progHTML(list, i);
    locked = false;
    h += headHTML(it.pic, it.show) + qrowHTML(it.q, it.peek);
    h += '<div class="g1-opts ' + it.cls + '">' + it.opts.map(function (o, k) {
      return '<button type="button" class="g1-opt" data-k="' + k + '"' + (it.optZ ? ' data-z="' + it.optZ[k] + '" aria-label="' + it.optZ[k] + '"' : "") + ">" + o + "</button>";
    }).join("") + "</div>" + nextHTML(i === list.length - 1);
    host.innerHTML = h;
    host.setAttribute("data-kind", it.kind || "");
    host.querySelector(".zy-qsay").addEventListener("click", function () { G1.say(it.say); });
    wirePeek(host);
    G1.each(host.querySelectorAll(".g1-opt"), function (b) { b.addEventListener("click", function () { pick(+b.getAttribute("data-k"), b); }); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    G1.say(it.say);
  }
  function pick(k, btn) {
    if (locked) return;
    locked = true;
    var it = list[i], ok = k === it.a, fb = host.querySelector(".g1-fb");
    it.ok = ok;
    G1.each(host.querySelectorAll(".g1-opt"), function (b) {
      var bk = +b.getAttribute("data-k");
      b.classList.add(bk === it.a ? "ok" : bk === k ? "try" : "g1-dim");
      b.disabled = true;
    });
    var blank = host.querySelector(".zy-fill");
    if (blank && it.fill) blank.outerHTML = it.fill;          /* 把「？」換成正確的音 */
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, btn);
      fbShow(fb, "good", G1.zy(G1.T.right + " " + it.fb), it.ansSay);
    } else {
      G1.beep(false);
      fbShow(fb, "try", ansBox(G1.zy(G1.T.answerIs), it.ans) + G1.zy(it.fb), it.ansSay);
      G1.say("答案是，" + it.ansSay + "。");
    }
    host.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    page.addStars(bonus, host);
    page.finish(opt.id, right, list.length);
    setBusy(opt.id, false);
    G1.finishPanel(host, right, list.length, right + bonus, begin);
    if (opt.onDone) opt.onDone(right, list.length);
  }
  intro();
  return { restart: intro };
}

/* ====================================================================
   五、分頁
   ==================================================================== */
var redrawRec = null, curTab = "", busy = {};
/* 選課次的那一列：紀錄分頁不用；活動做到一半也先收起來（不小心按到會重來，而且手機畫面才放得下題目） */
var ACT_TAB = { listen: "p-listen", pic: "p-spell", blend: "p-spell", tone: "p-tone", sent: "p-sent", find: "p-sent", pair: "p-sent", half: "p-sent", blank: "p-sent", quiz: "p-quiz" };
function showRangeBar() {
  var hide = curTab === "p-rec";
  Object.keys(busy).forEach(function (id) { if (busy[id] && ACT_TAB[id] === curTab) hide = true; });
  $("rangeBar").classList.toggle("g1-hidden", hide);
}
function setBusy(id, on) { busy[id] = !!on; showRangeBar(); }
var tabs = G1.tabs({ onShow: function (id) {
  curTab = id;
  showRangeBar();
  $("symCard").classList.toggle("g1-hidden", id !== "p-sym");       /* 符號的小卡固定在畫面下面，只有「符號」分頁看得到 */
  if (id === "p-rec" && redrawRec) redrawRec();
} });
function marks() {
  tabs.setDone("p-sym", page.count("wrote") >= N_SYM);
  tabs.setDone("p-listen", page.isDone("listen"));
  tabs.setDone("p-spell", page.isDone("pic") && page.isDone("blend"));
  tabs.setDone("p-tone", page.isDone("tone"));
  tabs.setDone("p-sent", page.isDone("sent") && page.isDone("find") && page.isDone("pair") && page.isDone("half") && page.isDone("blank"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}

/* ---------------- 分頁一：認符號 ---------------- */
var curSym = "ㄅ", padSym = "ㄅ", pad = null;
function symBtn(s) {
  var cls = "zy-sym" + (s === curSym ? " on" : "") + (symOn(s) ? "" : " off") + (page.has("seen", s) ? " seen" : "") + (page.has("wrote", s) ? " wrote" : "");
  return '<button type="button" class="' + cls + '" data-s="' + s + '" aria-label="' + s + '">' + col(s, true) + "</button>";
}
function drawTable() {
  $("tblI").innerHTML = ROWS_I.map(function (r, k) { return '<div class="zy-trow zy-c' + (k + 1) + '">' + r.split("").map(symBtn).join("") + "</div>"; }).join("");
  $("tblF").innerHTML = ROWS_F.map(function (r, k) { return '<div class="zy-trow zy-c' + ((k + 2) % 6 + 1) + '">' + r.split("").map(symBtn).join("") + "</div>"; }).join("");
  $("tblC").innerHTML = ROWS_C.map(function (r, k) { return '<div class="zy-trow c5 zy-c' + (k + 4) + '">' + r.map(symBtn).join("") + "</div>"; }).join("");
}
/* 把語詞的注音裡，這個符號出現的地方標成紅色 */
function hilite(el, sym) {
  G1.each(el.querySelectorAll(".g1-zy"), function (c) {
    var is = Array.prototype.filter.call(c.children, function (x) { return !x.classList.contains("g1-dot"); });
    var s = is.map(function (x) { return x.classList.contains("g1-yi") ? "ㄧ" : x.textContent.charAt(0); }).join("");
    for (var k = s.indexOf(sym); k >= 0; k = s.indexOf(sym, k + 1)) for (var j = 0; j < sym.length; j++) is[k + j].classList.add("zy-hit");
  });
}
function ghostOf(s) { return s === "ㄧ" ? "一" : s; }         /* 描寫板的範字：ㄧ 直排要寫成橫的 */
function showSym(s, tapped) {
  curSym = s;
  var ex = EX[s], kind = KIND[s], single = kind !== "C";
  if (tapped) { page.mark("seen", s); G1.say(ex[0]); }
  $("symCard").innerHTML = '<div class="zy-det"><div class="zy-big' + (single ? "" : " two") + '">' + col(s, true) + "</div>" +
    '<div class="zy-info"><div class="zy-meta"><span class="g1-lab">' + G1.zy(kind === "I" ? TXT.kindI : kind === "F" ? TXT.kindF : TXT.kindC) + "</span><span>" + G1.zy(TXT.lessonN.replace("{n}", LV[s])) + "</span></div>" +
    '<button type="button" class="g1-chip zy-wordchip" data-say="' + esc(G1.plain(ex[0])) + '"><span class="zy-emo" data-nozy>🔊' + ex[1] + "</span>" + G1.zy(ex[0]) + "</button></div>" +
    (single ? '<button type="button" class="zy-round zy-write" aria-label="寫一寫">✏️</button>' : "") + "</div>";
  hilite($("symCard").querySelector(".zy-wordchip"), s);
  var wb = $("symCard").querySelector(".zy-write");
  if (wb) wb.addEventListener("click", function () {         /* 捲到描寫板 */
    var r = $("padCard").getBoundingClientRect();
    root.scrollTo(0, Math.max(0, r.top + (root.pageYOffset || 0) - 8));
  });
  if (single && pad && padSym !== s) { padSym = s; pad.setChar(ghostOf(s)); }
  drawTable();
  marks();
}
function wroteSym(_, api) {
  var s = padSym, first = page.mark("wrote", s);
  page.mark("seen", s);
  if (first) {
    page.addStars(1, api.el.querySelector(".g1-pad-done"));
    if (page.count("wrote") === N_SYM) page.finish("wrote", N_SYM, N_SYM);
  }
  api.say("good", G1.T.wroteOk + (page.count("wrote") >= N_SYM ? " " + TXT.allWrote : ""));
  drawTable();
  marks();
}
pad = G1.pad("symPad", { char: ghostOf(padSym), onDone: wroteSym });
["tblI", "tblF", "tblC"].forEach(function (id) {
  $(id).addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".zy-sym") : null;
    if (b) showSym(b.getAttribute("data-s"), true);
  });
});
/* 一打開就顯示的第一個符號：按了小卡上的按鈕也算看過 */
$("symCard").addEventListener("click", function (e) {
  if (e.target.closest && e.target.closest("button") && page.mark("seen", curSym)) drawTable();
});
showSym(curSym, false);
/* 小卡固定在分頁列的正上方（分頁列的高度每台裝置不太一樣，所以用量的） */
function placeCard() {
  var nav = document.querySelector(".g1-tabs");
  if (nav && nav.offsetHeight) $("symCard").style.bottom = (nav.offsetHeight + 6) + "px";
}
placeCard();
root.addEventListener("resize", placeCard);

/* ---------------- 分頁二：聽音選符號 ---------------- */
var actListen = mcq("listenBox", function () { return makeListen(N_LISTEN); }, { id: "listen", intro: TXT.listenIntro, onDone: marks });

/* ---------------- 分頁三：拼拼看 ---------------- */
var actPic = mcq("picBox", function () { return makePic(N_PIC); }, { id: "pic", intro: TXT.picIntro, onDone: marks });

/* 拼拼看（這一頁才有的小遊戲）：
   畫面：圖＋語詞的注音（要拼的那個字是「？」），下面兩排按鈕，上面一排選聲母、下面一排選韻母（或結合韻）。
   點對：那一排就固定下來。兩排都對了，「？」變成拼好的音，念一次語詞，得 1 顆星。
   點錯：不扣分，馬上說要選哪一個（正確的會亮起來）；再點它一樣可以繼續（這一題不給星）。 */
var actBlend = (function () {
  var box = $("blendBox"), seq, i, right, cur, step, missed;
  function intro() {
    setBusy("blend", false);
    box.innerHTML = introHTML(TXT.blendIntro);
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() { seq = makeBlend(N_BLEND); i = 0; right = 0; setBusy("blend", true); draw(); }
  function rowHTML(k, lab, opts) {
    return '<div class="zy-brow' + (k === 0 ? " cur" : " wait") + '" data-row="' + k + '"><span class="zy-blab">' + G1.zy(lab) + '</span><div class="zy-bopts">' +
      opts.map(function (s) { return '<button type="button" class="zy-bopt" data-s="' + s + '" aria-label="' + s + '"' + (k === 0 ? "" : " disabled") + ">" + col(s, true) + "</button>"; }).join("") + "</div></div>";
  }
  function draw() {
    cur = seq[i]; step = 0; missed = false;
    box.innerHTML = G1.progHTML(seq, i) + headHTML(cur.w.e, showRow(cur.w, cur.k, '<span class="zy-blank">？</span>')) + qrowHTML(TXT.blendQ, cur.w.plain) +
      rowHTML(0, TXT.kindI, cur.optI) + rowHTML(1, TXT.kindF, cur.optF) + nextHTML(i === seq.length - 1);
    box.querySelector(".zy-qsay").addEventListener("click", function () { G1.say(cur.w.plain); });
    wirePeek(box);
    G1.each(box.querySelectorAll(".zy-bopt"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
    G1.say(cur.w.plain);
  }
  function tap(b) {
    var row = +b.parentNode.parentNode.getAttribute("data-row"), s = b.getAttribute("data-s"), need = step === 0 ? cur.c.i : cur.c.f, fb = box.querySelector(".g1-fb");
    if (row !== step || step > 1) return;
    var rowEl = b.parentNode.parentNode;
    if (s === need) {
      G1.beep(true);
      G1.each(rowEl.querySelectorAll(".zy-bopt"), function (x) { x.disabled = true; x.classList.remove("glow"); x.classList.add(x === b ? "hit" : "dim"); });
      rowEl.classList.remove("cur");
      step++;
      if (step === 1) {
        var r2 = box.querySelector('.zy-brow[data-row="1"]');
        r2.classList.remove("wait"); r2.classList.add("cur");
        G1.each(r2.querySelectorAll(".zy-bopt"), function (x) { x.disabled = false; });
        fb.className = "g1-fb"; fb.innerHTML = "";
      } else done();
    } else {
      missed = true; G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      rowEl.querySelector('.zy-bopt[data-s="' + need + '"]').classList.add("glow");
      fbShow(fb, "try", ansBox(G1.zy(TXT.blendNeed), col(need, true)), cur.w.plain);
      G1.say(cur.w.plain);
    }
  }
  function done() {
    cur.ok = !missed;
    var blank = box.querySelector(".zy-blank");
    if (blank) blank.outerHTML = col(cur.c.z);
    if (!missed) { right++; page.addStars(1, box.querySelector(".zy-show")); }
    fbShow(box.querySelector(".g1-fb"), "good", '<span class="zy-fbrow"><span class="zy-fbans">' + col(cur.c.i, true) + '</span><span>＋</span><span class="zy-fbans">' + col(cur.c.f, true) +
      '</span><span>➜</span><span class="zy-fbans">' + col(cur.c.z) + "</span></span> " + G1.zy(cur.w.e + " " + cur.w.w + "。"), cur.w.plain);
    G1.say(cur.w.plain);
    box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box);
    page.finish("blend", right, seq.length);
    setBusy("blend", false);
    G1.finishPanel(box, right, seq.length, right + 1, begin);
    marks();
  }
  intro();
  return { restart: intro };
})();

/* ---------------- 分頁四：聲調 ---------------- */
$("toneInfo").innerHTML = TONE_CARDS.map(function (t) {
  return '<button type="button" class="zy-tcard" data-say="' + t[3] + '">' + TM[t[0]] + "<span>" + G1.zy(TONE_NAME[t[0]]) + '</span><span class="zy-tsyl">' + col(t[1]) + "</span><span>" + G1.zy(t[2]) + "</span><small>" + G1.zy(t[4]) + "</small></button>";
}).join("");
var actTone = mcq("toneBox", function () { return makeTone(N_TONE); }, { id: "tone", intro: TXT.toneIntro, onDone: marks });

/* ---------------- 分頁五：句子（Z1～Z4） ---------------- */
/* Z1 讀句子：看圖選對的注音句子 */
var actSent = (function () {
  var box = $("sentBox"), seq, i, right, cur;
  function intro() {
    setBusy("sent", false);
    box.innerHTML = introHTML(TXT_SENT.sentIntro);
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() { seq = makeSent(N_SENT); i = 0; right = 0; setBusy("sent", true); draw(); }
  function draw() {
    cur = seq[i];
    box.innerHTML = G1.progHTML(seq, i) + headHTML(cur.pic, "") +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(TXT_SENT.sentQ) + "</div>" + G1.sayBtn(TXT_SENT.sentQ) + "</div>" +
      '<div class="zy-sentopts">' + cur.opts.map(function (o, k) {
        return '<button type="button" class="zy-sentopt" data-k="' + k + '">' + sylCols(o) + "</button>";
      }).join("") + "</div>" + nextHTML(i === seq.length - 1);
    G1.each(box.querySelectorAll(".zy-sentopt"), function (b) { b.addEventListener("click", function () { tap(+b.getAttribute("data-k")); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
  }
  function tap(k) {
    if (box.querySelector(".g1-next:not(.g1-hidden)")) return;
    var fb = box.querySelector(".g1-fb"), btns = box.querySelectorAll(".zy-sentopt"), ok = k === cur.a;
    G1.each(btns, function (b, j) {
      b.disabled = true;
      if (j === cur.a) b.classList.add(ok && j === k ? "hit" : "glow");
      else if (j === k) b.classList.add("try");
      else b.classList.add("dim");
    });
    cur.ok = ok;
    if (ok) { right++; page.addStars(1, btns[k]); G1.beep(true); fbShow(fb, "good", "✅ " + sylCols(cur.ok), cur.say); }
    else { G1.beep(false); fbShow(fb, "try", ansBox(G1.zy(G1.T.answerIs), sylCols(cur.ok)), cur.say); }
    G1.say(cur.say);
    box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box); page.finish("sent", right, seq.length); setBusy("sent", false);
    G1.finishPanel(box, right, seq.length, right + 1, begin); marks();
  }
  intro();
  return { restart: intro };
})();

/* Z2 哪些圖有這個音：多選後按「好了」 */
var actFind = (function () {
  var box = $("findBox"), seq, i, right, cur, picked;
  function intro() {
    setBusy("find", false);
    box.innerHTML = introHTML(TXT_SENT.findIntro);
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() { seq = makeFind(N_FIND); i = 0; right = 0; setBusy("find", true); draw(); }
  function draw() {
    cur = seq[i]; picked = {};
    box.innerHTML = G1.progHTML(seq, i) +
      '<div class="zy-head"><span class="zy-pic" data-nozy>🔎</span><div class="zy-show">' + col(cur.sym, true) + "</div></div>" +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(TXT_SENT.findQ) + "</div>" + G1.sayBtn(TXT_SENT.findQ) + "</div>" +
      '<div class="zy-findgrid">' + cur.items.map(function (w, k) {
        return '<button type="button" class="zy-find" data-k="' + k + '"><span class="zy-pic" data-nozy>' + w.e + "</span>" + G1.zy(w.w) + "</button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-ok">' + G1.zy(TXT_SENT.findDone) + "</button>" +
      '<button type="button" class="g1-btn g1-org g1-next g1-hidden">' + G1.zy(i === seq.length - 1 ? G1.T.seeResult : G1.T.next) + "</button></div>";
    G1.each(box.querySelectorAll(".zy-find"), function (b) {
      b.addEventListener("click", function () {
        if (box.querySelector(".g1-next:not(.g1-hidden)")) return;
        var k = +b.getAttribute("data-k");
        if (picked[k]) { delete picked[k]; b.classList.remove("on"); }
        else { picked[k] = 1; b.classList.add("on"); }
      });
    });
    box.querySelector(".g1-ok").addEventListener("click", check);
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
    if (cur.say) G1.say(cur.say);
  }
  function check() {
    var fb = box.querySelector(".g1-fb"), ok = true, k, keys = Object.keys(cur.ans);
    for (k = 0; k < cur.items.length; k++) {
      var want = !!cur.ans[k], got = !!picked[k], b = box.querySelector('.zy-find[data-k="' + k + '"]');
      b.disabled = true; b.classList.remove("on");
      if (want && got) b.classList.add("hit");
      else if (want && !got) { b.classList.add("glow"); ok = false; }
      else if (!want && got) { b.classList.add("miss"); ok = false; }
      else b.classList.add("dim");
    }
    if (keys.length === 0) ok = false;
    cur.ok = ok;
    if (ok) { right++; page.addStars(1, box.querySelector(".g1-ok")); G1.beep(true); fbShow(fb, "good", "✅", cur.say); }
    else { G1.beep(false); fbShow(fb, "try", G1.zy("💡 有(ㄧㄡˇ)這(ㄓㄜˋ)個(˙ㄍㄜ)音(ㄧㄣ)的(˙ㄉㄜ)會(ㄏㄨㄟˋ)亮(ㄌㄧㄤˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)。"), cur.say); }
    box.querySelector(".g1-ok").classList.add("g1-hidden");
    box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box); page.finish("find", right, seq.length); setBusy("find", false);
    G1.finishPanel(box, right, seq.length, right + 1, begin); marks();
  }
  intro();
  return { restart: intro };
})();

/* Z3 兩個音節配成詞 */
var actPair = (function () {
  var box = $("pairBox"), board, first, right, made, missed, prog, N;
  function intro() {
    setBusy("pair", false);
    box.innerHTML = introHTML(TXT_SENT.pairIntro);
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() {
    board = makePair(N_PAIR); first = null; right = 0; made = 0; missed = false; N = board.left.length;
    prog = []; for (var k = 0; k < N; k++) prog.push({ ok: null });
    setBusy("pair", true); draw();
  }
  function draw() {
    box.innerHTML = '<div class="ten-prog">' + G1.progHTML(prog, made) + "</div>" +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(TXT_SENT.pairQ) + "</div>" + G1.sayBtn(TXT_SENT.pairQ) + "</div>" +
      '<div class="zy-pair"><div class="zy-paircol" data-side="L">' + board.left.map(function (x, k) {
        return '<button type="button" class="zy-pcard" data-side="L" data-k="' + k + '"' + (x.done ? " disabled" : "") + ">" + (x.done ? G1.zy(x.w.w) : col(x.z)) + "</button>";
      }).join("") + '</div><div class="zy-paircol" data-side="R">' + board.right.map(function (z, k) {
        return '<button type="button" class="zy-pcard" data-side="R" data-k="' + k + '"' + (board.rightDone && board.rightDone[k] ? " disabled" : "") + ">" + col(z) + "</button>";
      }).join("") + '</div></div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + G1.zy(G1.T.seeResult) + "</button></div>";
    if (!board.rightDone) board.rightDone = {};
    G1.each(box.querySelectorAll(".zy-pcard"), function (b) {
      if (b.disabled) { b.classList.add("hit", "dim"); return; }
      b.addEventListener("click", function () { tap(b.getAttribute("data-side"), +b.getAttribute("data-k")); });
    });
    box.querySelector(".g1-next").addEventListener("click", finish);
  }
  function btn(side, k) { return box.querySelector('.zy-pcard[data-side="' + side + '"][data-k="' + k + '"]'); }
  function tap(side, k) {
    var fb = box.querySelector(".g1-fb"), L, R, w;
    if (side === "L") {
      if (board.left[k].done) return;
      if (first && first.side === "L") btn("L", first.k).classList.remove("on");
      first = { side: "L", k: k }; btn("L", k).classList.add("on"); fbShow(fb, "", ""); return;
    }
    if (!first || first.side !== "L") return;
    L = board.left[first.k]; R = board.right[k]; w = board.map[L.z];
    if (!w || w.chars[1].z !== R) {
      missed = true; G1.beep(false);
      btn("R", k).classList.remove("try"); void btn("R", k).offsetWidth; btn("R", k).classList.add("try");
      fbShow(fb, "try", G1.zy("💡 再(ㄗㄞˋ)試(ㄕˋ)試(ㄕˋ)看(ㄎㄢˋ)。"), L.z);
      return;
    }
    L.done = true; board.rightDone[k] = 1;
    btn("L", first.k).classList.remove("on"); btn("L", first.k).classList.add("hit"); btn("L", first.k).disabled = true;
    btn("L", first.k).innerHTML = G1.zy(w.e + " " + w.w);
    btn("R", k).classList.add("hit", "dim"); btn("R", k).disabled = true;
    G1.beep(true);
    prog[made].ok = !missed;
    if (!missed) { right++; page.addStars(1, btn("R", k)); }
    made++; first = null; missed = false;
    fbShow(fb, "good", "✅ " + w.e + " " + G1.zy(w.w), w.plain);
    G1.say(w.plain);
    if (made === N) box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box); page.finish("pair", right, N); setBusy("pair", false);
    G1.finishPanel(box, right, N, right + 1, begin); marks();
  }
  intro();
  return { restart: intro };
})();

/* Z1 前半句接後半句 */
var actHalf = (function () {
  var box = $("halfBox"), board, first, right, made, missed, prog, N;
  function intro() {
    setBusy("half", false);
    box.innerHTML = introHTML(TXT_SENT.halfIntro);
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() {
    board = makeHalf(N_HALF); first = null; right = 0; made = 0; missed = false; N = board.left.length;
    prog = []; for (var k = 0; k < N; k++) prog.push({ ok: null });
    setBusy("half", true); draw();
  }
  function draw() {
    box.innerHTML = '<div class="ten-prog">' + G1.progHTML(prog, made) + "</div>" +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(TXT_SENT.halfQ) + "</div>" + G1.sayBtn(TXT_SENT.halfQ) + "</div>" +
      '<div class="zy-pair zy-halfpair"><div class="zy-paircol" data-side="L"><div class="zy-halflab">' + G1.zy("前(ㄑㄧㄢˊ)半(ㄅㄢˋ)句(ㄐㄩˋ)") + "</div>" + board.left.map(function (x, k) {
        return '<button type="button" class="zy-pcard zy-half" data-side="L" data-k="' + k + '"' + (x.done ? " disabled" : "") + ">" +
          (x.done ? (x.s.pic + " " + G1.zy(x.s.a + x.s.b)) : G1.zy(x.a)) + "</button>";
      }).join("") + '</div><div class="zy-paircol" data-side="R"><div class="zy-halflab">' + G1.zy("後(ㄏㄡˋ)半(ㄅㄢˋ)句(ㄐㄩˋ)") + "</div>" + board.right.map(function (t, k) {
        return '<button type="button" class="zy-pcard zy-half" data-side="R" data-k="' + k + '"' + (board.rightDone && board.rightDone[k] ? " disabled" : "") + ">" + G1.zy(t) + "</button>";
      }).join("") + '</div></div><div class="g1-fb" aria-live="polite"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + G1.zy(G1.T.seeResult) + "</button></div>";
    if (!board.rightDone) board.rightDone = {};
    G1.each(box.querySelectorAll(".zy-pcard"), function (b) {
      if (b.disabled) { b.classList.add("hit", "dim"); return; }
      b.addEventListener("click", function () { tap(b.getAttribute("data-side"), +b.getAttribute("data-k")); });
    });
    box.querySelector(".g1-next").addEventListener("click", finish);
  }
  function btn(side, k) { return box.querySelector('.zy-pcard[data-side="' + side + '"][data-k="' + k + '"]'); }
  function tap(side, k) {
    var fb = box.querySelector(".g1-fb"), L, R, s;
    if (side === "L") {
      if (board.left[k].done) return;
      if (first && first.side === "L") btn("L", first.k).classList.remove("on");
      first = { side: "L", k: k }; btn("L", k).classList.add("on"); fbShow(fb, "", ""); return;
    }
    if (!first || first.side !== "L") return;
    L = board.left[first.k]; R = board.right[k]; s = board.map[L.a];
    if (!s || s.b !== R) {
      missed = true; G1.beep(false);
      btn("R", k).classList.remove("try"); void btn("R", k).offsetWidth; btn("R", k).classList.add("try");
      fbShow(fb, "try", G1.zy("💡 再(ㄗㄞˋ)試(ㄕˋ)試(ㄕˋ)看(ㄎㄢˋ)。"), L.a);
      return;
    }
    L.done = true; board.rightDone[k] = 1;
    btn("L", first.k).classList.remove("on"); btn("L", first.k).classList.add("hit"); btn("L", first.k).disabled = true;
    btn("L", first.k).innerHTML = s.pic + " " + G1.zy(s.a + s.b);
    btn("R", k).classList.add("hit", "dim"); btn("R", k).disabled = true;
    G1.beep(true);
    prog[made].ok = !missed;
    if (!missed) { right++; page.addStars(1, btn("R", k)); }
    made++; first = null; missed = false;
    fbShow(fb, "good", "✅ " + s.pic + " " + G1.zy(s.a + s.b), s.say);
    G1.say(s.say);
    if (made === N) box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box); page.finish("half", right, N); setBusy("half", false);
    G1.finishPanel(box, right, N, right + 1, begin); marks();
  }
  intro();
  return { restart: intro };
})();

/* Z4 句子裡缺的音節 */
var actBlank = (function () {
  var box = $("blankBox"), seq, i, right, cur;
  function intro() {
    setBusy("blank", false);
    box.innerHTML = introHTML(TXT_SENT.blankIntro);
    box.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() { seq = makeBlank(N_BLANK); i = 0; right = 0; setBusy("blank", true); draw(); }
  function showParts(parts, k, fill) {
    return '<div class="zy-blankline">' + parts.map(function (z, j) {
      return j === k ? (fill || '<span class="zy-blank">？</span>') : col(z);
    }).join("") + "</div>";
  }
  function draw() {
    cur = seq[i];
    box.innerHTML = G1.progHTML(seq, i) + headHTML(cur.pic, showParts(cur.parts, cur.k)) +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(TXT_SENT.blankQ) + "</div>" + G1.sayBtn(TXT_SENT.blankQ) + "</div>" +
      '<div class="g1-opts zy-opts n' + cur.opts.length + '">' + cur.opts.map(function (z, k) {
        return '<button type="button" class="g1-opt" data-k="' + k + '">' + col(z) + "</button>";
      }).join("") + "</div>" + nextHTML(i === seq.length - 1);
    G1.each(box.querySelectorAll(".g1-opt"), function (b) { b.addEventListener("click", function () { tap(+b.getAttribute("data-k")); }); });
    box.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < seq.length) draw(); else finish(); });
  }
  function tap(k) {
    if (box.querySelector(".g1-next:not(.g1-hidden)")) return;
    var fb = box.querySelector(".g1-fb"), btns = box.querySelectorAll(".g1-opt"), ok = k === cur.a;
    G1.each(btns, function (b, j) {
      b.disabled = true;
      if (j === cur.a) b.classList.add("ok");
      else if (j === k) b.classList.add("bad");
      else b.classList.add("dim");
    });
    var show = box.querySelector(".zy-show");
    if (show) show.innerHTML = showParts(cur.parts, cur.k, col(cur.need));
    cur.ok = ok;
    if (ok) { right++; page.addStars(1, btns[k]); G1.beep(true); fbShow(fb, "good", "✅ " + col(cur.need), cur.say); }
    else { G1.beep(false); fbShow(fb, "try", ansBox(G1.zy(G1.T.answerIs), col(cur.need)), cur.say); }
    G1.say(cur.say);
    box.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    page.addStars(1, box); page.finish("blank", right, seq.length); setBusy("blank", false);
    G1.finishPanel(box, right, seq.length, right + 1, begin); marks();
  }
  intro();
  return { restart: intro };
})();

/* ---------------- 分頁六：小測驗 ---------------- */
var actQuiz = mcq("quizBox", makeQuiz, { id: "quiz", intro: TXT.quizIntro, bonus: 2, onDone: marks });

/* ---------------- 選範圍 ---------------- */
function setRange(a, b) {
  RANGE = [a, b];
  G1.each(document.querySelectorAll(".zy-rbtn"), function (x) {
    var on = x.getAttribute("data-r") === a + "-" + b;
    x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false");
  });
  G1.stop();
  drawTable();
  [actListen, actPic, actBlend, actTone, actSent, actFind, actPair, actHalf, actBlank, actQuiz].forEach(function (x) { x.restart(); });
}
G1.each(document.querySelectorAll(".zy-rbtn"), function (b) {
  b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false");
  b.addEventListener("click", function () { var r = b.getAttribute("data-r").split("-"); setRange(+r[0], +r[1]); });
});

/* ---------------- 分頁六：紀錄 ---------------- */
redrawRec = G1.record("recBox", page, {
  marks: REC.marks, acts: REC.acts,
  onClear: function () { pad.clear(); showSym(curSym, false); marks(); }
});
marks();

/* 檢查用（做測試、或家長想對照「音 → 送去念的字」的時候，在主控台看 ZHUYIN） */
root.ZHUYIN = {
  LESSONS: LESSONS, LV: LV, KIND: KIND, EX: EX, SAY: SAY, SAY_LIST: SAY_LIST, WORDS: WLIST, VALID: VALID, CI: CI, CF: CF,
  ROWS_I: ROWS_I, ROWS_F: ROWS_F, ROWS_C: ROWS_C,
  parse: parse, lessonOf: lessonOf, distract: distract,
  make: { listen: makeListen, pic: makePic, tone: makeTone, blend: makeBlend, sent: makeSent, find: makeFind, pair: makePair, half: makeHalf, blank: makeBlank, quiz: makeQuiz },
  range: function () { return RANGE.slice(); }, setRange: setRange
};
})(window);
