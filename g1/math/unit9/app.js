/* ======================================================================
   一年級數學 第 9 單元「幾點鐘」（康軒版一上）── 這個單元的資料和遊戲
   共用的功能在 ../../g1.js（注音、念出來、紀錄、分頁）和 ../math.js（鐘面 G1M.clock、數字鍵盤）。
   做法照範本單元 ../unit7/、../unit8/；這個單元沒有算式，所以沒有用 G1M.fill／G1M.drill，
   改用這個檔自己的「一輪題目」（下面的 round()，和第 6 單元同一套寫法）。

   出題範圍（docs/g1/math-notes.md 的 A-3、單元 9）：
     只有整點和半點（1～12 點鐘、1～12 點半）；沒有幾點幾分、沒有時間計算、不考數字鐘（7:00 這種寫法不出現）。
     時刻一律用 { h: 1～12, m: 0 或 30 } 表示，鐘面都用 G1M.clock 畫（長針藍色、短針紅色；半點時短針在兩個數字正中間）。
   用詞照課本：「長針」「短針」「鐘面」「□ 點鐘」「□ 點半」「上午、中午、下午、晚上」「撥撥看」
     整點：「短針指著 □，長針指著 12，是 □ 點鐘。」
     半點：「短針指在 □ 和 □ 的中間，長針指著 6，是 □ 點半。」「從 □ 點鐘開始，長針走了半圈」
   常錯的地方：把半點讀成下一個數的半（短針在 4 和 5 中間說成 5 點半）→ 選項裡都放了這個陷阱，答完會說明。
   情境、句子、題目都是自己寫的（不照抄自修），不放人名。

   這個檔分兩半：
     上半：資料和出題（不碰畫面，node 也能跑：var U9 = require("./g1/math/unit9/app.js")，測試腳本用）。
     下半：畫面（瀏覽器才會執行）。
   ====================================================================== */
(function (root) {
"use strict";
var G1 = root.G1, G1M = root.G1M;
if (!G1M && typeof require === "function") G1M = require("../math.js");     /* node 測試用 */
var PAGE_ID = "math-u9";                    /* 紀錄存在 localStorage 的 g1:page:math-u9 */
var rand = G1M.rand, pickOne = G1M.pickOne, shuffle = G1M.shuffle;

/* ======================== 上半：資料和出題 ======================== */

function fmt(s, map) { return s.replace(/\{(\w+)\}/g, function (m0, k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m0; }); }
function pickN(lo, hi, n) { var a = [], k; for (k = lo; k <= hi; k++) a.push(k); return shuffle(a).slice(0, n); }

/* 固定的字（都有注音）。時刻的數字用阿拉伯數字，不用注音。 */
var T = {
  oclock: " 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)",
  half: " 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)",
  per: { am: "上(ㄕㄤˋ)午(ㄨˇ)", noon: "中(ㄓㄨㄥ)午(ㄨˇ)", pm: "下(ㄒㄧㄚˋ)午(ㄨˇ)", night: "晚(ㄨㄢˇ)上(ㄕㄤˋ)" },
  long: "長(ㄔㄤˊ)針(ㄓㄣ)",
  short: "短(ㄉㄨㄢˇ)針(ㄓㄣ)",
  /* 報讀的句型（課本） */
  hourSent: "短(ㄉㄨㄢˇ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) {h}，長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 12，是(ㄕˋ) {h} 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)。",
  halfSent: "短(ㄉㄨㄢˇ)針(ㄓㄣ)指(ㄓˇ)在(ㄗㄞˋ) {h} 和(ㄏㄢˋ) {n} 的(˙ㄉㄜ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)，長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 6，是(ㄕˋ) {h} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)。",
  hourTpl: "短(ㄉㄨㄢˇ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) {0}，<br>長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) {1}，<br>是(ㄕˋ) {2} 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)。",
  halfTpl: "短(ㄉㄨㄢˇ)針(ㄓㄣ)指(ㄓˇ)在(ㄗㄞˋ) {0} 和(ㄏㄢˋ) {1} 的(˙ㄉㄜ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)，<br>長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) {2}，<br>是(ㄕˋ) {3} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)。",
  fromSent: "從(ㄘㄨㄥˊ) {h} 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)開(ㄎㄞ)始(ㄕˇ)，長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)了(˙ㄌㄜ)半(ㄅㄢˋ)圈(ㄑㄩㄢ)，指(ㄓˇ)著(˙ㄓㄜ) 6；短(ㄉㄨㄢˇ)針(ㄓㄣ)指(ㄓˇ)在(ㄗㄞˋ) {h} 和(ㄏㄢˋ) {n} 的(˙ㄉㄜ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)，是(ㄕˋ) {h} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)。",
  hourDemo: "看(ㄎㄢˋ)紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)短(ㄉㄨㄢˇ)針(ㄓㄣ)：短(ㄉㄨㄢˇ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) {h}，長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 12，就(ㄐㄧㄡˋ)是(ㄕˋ) {h} 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)。",
  trapTip: "短(ㄉㄨㄢˇ)針(ㄓㄣ)還(ㄏㄞˊ)沒(ㄇㄟˊ)走(ㄗㄡˇ)到(ㄉㄠˋ) {n}，所(ㄙㄨㄛˇ)以(ㄧˇ)不(ㄅㄨˊ)是(ㄕˋ) {n} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)。",
  /* 題目 */
  readHourQ: "是(ㄕˋ)幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)？",
  readQ: "時(ㄕˊ)鐘(ㄓㄨㄥ)上(ㄕㄤˋ)是(ㄕˋ)幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)？",
  readTwoQ: "是(ㄕˋ) {x}，還(ㄏㄞˊ)是(ㄕˋ) {y}？",
  fillQ: "看(ㄎㄢˋ)時(ㄕˊ)鐘(ㄓㄨㄥ)，填(ㄊㄧㄢˊ)填(ㄊㄧㄢˊ)看(ㄎㄢˋ)。",
  pickQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)是(ㄕˋ) {t}？",
  setQ: "撥(ㄅㄛ)撥(ㄅㄛ)看(ㄎㄢˋ)：把(ㄅㄚˇ)時(ㄕˊ)鐘(ㄓㄨㄥ)撥(ㄅㄛ)到(ㄉㄠˋ) {t}。",
  fwd: "往(ㄨㄤˇ)前(ㄑㄧㄢˊ)撥(ㄅㄛ) ▶",
  back: "◀ 往(ㄨㄤˇ)回(ㄏㄨㄟˊ)撥(ㄅㄛ)",
  brokenQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)壞(ㄏㄨㄞˋ)掉(ㄉㄧㄠˋ)了(˙ㄌㄜ)？",
  brokenA: "長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 6 的(˙ㄉㄜ)時(ㄕˊ)候(ㄏㄡˋ)，短(ㄉㄨㄢˇ)針(ㄓㄣ)要(ㄧㄠˋ)指(ㄓˇ)在(ㄗㄞˋ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)數(ㄕㄨˋ)字(ㄗˋ)的(˙ㄉㄜ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)。這(ㄓㄜˋ)個(˙ㄍㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)的(˙ㄉㄜ)短(ㄉㄨㄢˇ)針(ㄓㄣ)卻(ㄑㄩㄝˋ)正(ㄓㄥˋ)對(ㄉㄨㄟˋ)著(˙ㄓㄜ) {h}，壞(ㄏㄨㄞˋ)掉(ㄉㄧㄠˋ)了(˙ㄌㄜ)。",
  brokenB: "長(ㄔㄤˊ)針(ㄓㄣ)指(ㄓˇ)著(˙ㄓㄜ) 12 的(˙ㄉㄜ)時(ㄕˊ)候(ㄏㄡˋ)，短(ㄉㄨㄢˇ)針(ㄓㄣ)要(ㄧㄠˋ)正(ㄓㄥˋ)對(ㄉㄨㄟˋ)著(˙ㄓㄜ)一(ㄧˊ)個(˙ㄍㄜ)數(ㄕㄨˋ)字(ㄗˋ)。這(ㄓㄜˋ)個(˙ㄍㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)的(˙ㄉㄜ)短(ㄉㄨㄢˇ)針(ㄓㄣ)卻(ㄑㄩㄝˋ)在(ㄗㄞˋ) {h} 和(ㄏㄢˋ) {n} 的(˙ㄉㄜ)中(ㄓㄨㄥ)間(ㄐㄧㄢ)，壞(ㄏㄨㄞˋ)掉(ㄉㄧㄠˋ)了(˙ㄌㄜ)。",
  /* 一天 */
  ampmQ: "{act}，是(ㄕˋ){p1}還(ㄏㄞˊ)是(ㄕˋ){p2}？",
  ampmOk: "{act}，是(ㄕˋ){per}{t}。",
  dayQ: "按(ㄢˋ)照(ㄓㄠˋ)發(ㄈㄚ)生(ㄕㄥ)的(˙ㄉㄜ)先(ㄒㄧㄢ)後(ㄏㄡˋ)順(ㄕㄨㄣˋ)序(ㄒㄩˋ)，從(ㄘㄨㄥˊ)最(ㄗㄨㄟˋ)早(ㄗㄠˇ)的(˙ㄉㄜ)開(ㄎㄞ)始(ㄕˇ)點(ㄉㄧㄢˇ)。",
  firstQ: "哪(ㄋㄚˇ)一(ㄧˊ)件(ㄐㄧㄢˋ)事(ㄕˋ)情(ㄑㄧㄥˊ)先(ㄒㄧㄢ)做(ㄗㄨㄛˋ)？",
  longQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)花(ㄏㄨㄚ)的(˙ㄉㄜ)時(ㄕˊ)間(ㄐㄧㄢ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)？",
  shortQ: "哪(ㄋㄚˇ)一(ㄧˊ)個(˙ㄍㄜ)花(ㄏㄨㄚ)的(˙ㄉㄜ)時(ㄕˊ)間(ㄐㄧㄢ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)短(ㄉㄨㄢˇ)？",
  longOk: "{x}花(ㄏㄨㄚ)的(˙ㄉㄜ)時(ㄕˊ)間(ㄐㄧㄢ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)長(ㄔㄤˊ)。",
  shortOk: "{x}花(ㄏㄨㄚ)的(˙ㄉㄜ)時(ㄕˊ)間(ㄐㄧㄢ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)短(ㄉㄨㄢˇ)。",
  brokenFix: "修(ㄒㄧㄡ)好(ㄏㄠˇ)以(ㄧˇ)後(ㄏㄡˋ)："
};

/* ---------- 時刻 ---------- */
function tm(h, m) { return { h: h, m: m || 0 }; }
function nextH(h) { return h % 12 + 1; }                 /* 12 的下一個是 1 */
function prevH(h) { return (h + 10) % 12 + 1; }
function label(t) { return t.h + (t.m ? T.half : T.oclock); }            /* 畫面上的字：「3 點半」（有注音） */
function sayTime(t) { return t.h + (t.m ? "點半" : "點鐘"); }              /* 念出來的字（數字交給語音念，2 點鐘才會念成「兩點鐘」） */
function mins(t) { return (t.h % 12) * 60 + t.m; }                        /* 從 12 點鐘算起過了幾分（只在程式裡用，不給孩子看） */
function fromMins(x) { x = ((x % 720) + 720) % 720; return tm(Math.floor(x / 60) || 12, x % 60); }
function sent(t) { return fmt(t.m ? T.halfSent : T.hourSent, { h: t.h, n: nextH(t.h) }); }
function sentSay(t) {
  return t.m ? "短針指在" + t.h + "和" + nextH(t.h) + "的中間，長針指著6，是" + sayTime(t) + "。" : "短針指著" + t.h + "，長針指著12，是" + sayTime(t) + "。";
}
/* 鐘面。設定和 G1M.clock 一樣（small、shade） */
function clock(t, o) { return G1M.clock(t.h, t.m, o); }
/* 壞掉的時鐘（課本「找出壞掉的時鐘」）。kind "A"：長針指著 6，短針卻正對著 h；"B"：長針指著 12，短針卻在 h 和下一個數的中間。
   G1M.clock 畫不出這種鐘，所以先畫一個沒有指針的鐘面，再自己補兩根針（樣子和 G1M.clock 的一樣）。 */
function brokenClock(h, kind, o) {
  var R = Math.PI / 180, hd = (h % 12) * 30 + (kind === "B" ? 15 : 0), md = kind === "B" ? 0 : 180, opt = { hands: false }, k;
  for (k in (o || {})) opt[k] = o[k];
  function end(deg, r) { return 'x2="' + (100 + r * Math.sin(deg * R)).toFixed(1) + '" y2="' + (100 - r * Math.cos(deg * R)).toFixed(1) + '"'; }
  var hands = '<line class="g1m-hh" x1="100" y1="100" ' + end(hd, 40) + ' stroke="#e03131" stroke-width="8" stroke-linecap="round"/>' +
              '<line class="g1m-mh" x1="100" y1="100" ' + end(md, 70) + ' stroke="#1d6fd8" stroke-width="5" stroke-linecap="round"/>';
  return G1M.clock(h, 0, opt).replace('<circle cx="100" cy="100" r="6"', hands + '<circle cx="100" cy="100" r="6"');
}
/* 答錯時演給他看的圖 */
function demoFor(t) {
  if (t.m) return '<span class="u9-pair">' + clock(tm(t.h, 0), { small: true }) + "<b>➜</b>" + clock(t, { small: true, shade: true }) + "</span><br>" + fmt(T.fromSent, { h: t.h, n: nextH(t.h) });
  return '<span class="u9-hl-short">' + clock(t, { small: true }) + "</span><br>" + fmt(T.hourDemo, { h: t.h });
}

/* ---------- 出題 ----------
   每一題都帶一個 fact（這一題原始的時刻），測試腳本會用它自己再算一次答案，和題目裡的答案比對。
   題目的寫法（給下半的 round() 用）：
     type  "choice" 選一個／"num" 用鍵盤填數／"set" 撥鐘／"order" 照先後順序點
     q 題目、pic 圖、okH 正確答案的一句話、okSay 念出來的字、demo 答錯時演給他看的圖、tip 小提醒 */

/* 看鐘選幾點。style：
     "hour" 只有「□ 點鐘」的選項（整點分頁）
     "two"  半點二選一：「h 點半」和「下一個數 點半」（自修的題型；常錯的陷阱）
     "mix"  整點、半點混在一起，三個選項 */
function genRead(m, style, h) {
  if (h == null) h = rand(1, 12);
  var t = tm(h, m), n = nextH(h), opts, wrong, q = T.readQ;
  if (!m && style === "hour") {
    wrong = shuffle([tm(n, 0), tm(prevH(h), 0)].concat(h === 12 || n === 12 || prevH(h) === 12 ? [] : [tm(12, 0)])).slice(0, 2);      /* 12 點鐘：把長針當成短針 */
    q = T.readHourQ;
  } else if (!m) {
    wrong = [tm(h, 30), h === 12 ? tm(n, 0) : tm(12, 0)];
  } else if (style === "two") {
    wrong = [tm(n, 30)];
  } else {
    wrong = [tm(n, 30), h === 6 ? tm(h, 0) : pickOne([tm(h, 0), tm(6, 0)])];                       /* 6 點鐘：把長針當成短針 */
  }
  opts = shuffle([t].concat(wrong));
  if (style === "two") q = fmt(T.readTwoQ, { x: label(opts[0]), y: label(opts[1]) });
  return { type: "choice", fact: { k: "read", t: t, style: style }, q: q, pic: clock(t), opts: opts.map(label), a: opts.indexOf(t),
    okH: sent(t), okSay: sentSay(t), tip: m ? fmt(T.trapTip, { n: n }) : "", demo: demoFor(t) };
}
/* 看鐘填句子：短針指著（指在哪兩個數的中間）、長針指著幾、是幾點 */
function genFill(m, h) {
  if (h == null) h = rand(1, 12);
  var t = tm(h, m), n = nextH(h);
  return { type: "num", max: 12, fact: { k: "fill", t: t }, q: T.fillQ, pic: clock(t), tpl: m ? T.halfTpl : T.hourTpl, lineCls: "u9-sentence",
    ans: m ? [h, n, 6, h] : [h, 12, h], swap: m ? [0, 1] : null,          /* 「3 和 4 的中間」填成「4 和 3」也算對 */
    okH: sent(t), okSay: sentSay(t), demo: demoFor(t) };
}
/* 聽時刻選鐘面：三個鐘面選一個。半點的陷阱：短針在「前一個數」和這個數中間的那個鐘。 */
function genPick(m, h) {
  if (h == null) h = rand(1, 12);
  var t = tm(h, m), wrong = m ? [tm(prevH(h), 30), tm(h, 0)] : [tm(h, 30), tm(pickOne([nextH(h), prevH(h)]), 0)];
  var opts = shuffle([t].concat(wrong));
  return { type: "choice", fact: { k: "pick", t: t, opts: opts }, q: fmt(T.pickQ, { t: label(t) }), say: "哪一個時鐘是" + sayTime(t) + "？",
    opts: opts.map(function (x) { return clock(x); }), optCls: "u9-clockopts", a: opts.indexOf(t),
    okH: sent(t), okSay: sentSay(t), demo: demoFor(t) };
}
/* 壞掉的時鐘：兩個好的（一個整點、一個半點）加一個壞的 */
function genBroken(kind, h) {
  if (!kind) kind = pickOne(["A", "B"]);
  if (h == null) h = rand(1, 12);
  var hs = pickN(1, 12, 2), goods = [tm(hs[0], 0), tm(hs[1], 30)];
  var opts = shuffle([{ bad: true }, { t: goods[0] }, { t: goods[1] }]), a = -1;
  opts.forEach(function (o, k) { if (o.bad) a = k; });
  return { type: "choice", fact: { k: "broken", kind: kind, h: h, goods: goods }, q: T.brokenQ,
    opts: opts.map(function (o) { return o.bad ? brokenClock(h, kind) : clock(o.t); }), optCls: "u9-clockopts", a: a,
    okH: fmt(kind === "A" ? T.brokenA : T.brokenB, { h: h, n: nextH(h) }),
    demo: '<span class="u9-pair">' + brokenClock(h, kind, { small: true }) + "<b>➜</b>" + clock(tm(h, kind === "A" ? 30 : 0), { small: true }) + "</span><br>" + T.brokenFix + sent(tm(h, kind === "A" ? 30 : 0)) };
}
/* 撥鐘：把時鐘撥到 t。step 60＝按一下長針走一圈（整點分頁），30＝按一下長針走半圈。開始的時刻和答案差 1～3 下。 */
function genSet(m, step, h) {
  if (h == null) h = rand(1, 12);
  var t = tm(h, m), start = fromMins(mins(t) + step * pickOne([-3, -2, -1, 1, 2, 3]));
  return { type: "set", fact: { k: "set", t: t, start: start, step: step }, target: t, start: start, step: step,
    q: fmt(T.setQ, { t: label(t) }), say: "撥撥看，把時鐘撥到" + sayTime(t) + "。", okH: sent(t), okSay: sentSay(t) };
}

/* 認識鐘面（固定的題目） */
var KNOW = [
  { q: "紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)針(ㄓㄣ)？", hl: "short", opts: [T.short, T.long], ok: "紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)是(ㄕˋ)短(ㄉㄨㄢˇ)針(ㄓㄣ)。" },
  { q: "藍(ㄌㄢˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)是(ㄕˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)針(ㄓㄣ)？", hl: "long", opts: [T.long, T.short], ok: "藍(ㄌㄢˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)是(ㄕˋ)長(ㄔㄤˊ)針(ㄓㄣ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˋ)根(ㄍㄣ)針(ㄓㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)快(ㄎㄨㄞˋ)？", hl: "long", opts: [T.long, T.short], ok: "長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)快(ㄎㄨㄞˋ)。" },
  { q: "哪(ㄋㄚˇ)一(ㄧˋ)根(ㄍㄣ)針(ㄓㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)慢(ㄇㄢˋ)？", hl: "short", opts: [T.short, T.long], ok: "短(ㄉㄨㄢˇ)針(ㄓㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)慢(ㄇㄢˋ)。" },
  { q: "鐘(ㄓㄨㄥ)面(ㄇㄧㄢˋ)上(ㄕㄤˋ)最(ㄗㄨㄟˋ)大(ㄉㄚˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)字(ㄗˋ)是(ㄕˋ)多(ㄉㄨㄛ)少(ㄕㄠˇ)？", hl: "num", opts: ["12", "10", "6"], ok: "鐘(ㄓㄨㄥ)面(ㄇㄧㄢˋ)上(ㄕㄤˋ)的(˙ㄉㄜ)數(ㄕㄨˋ)字(ㄗˋ)從(ㄘㄨㄥˊ) 1 到(ㄉㄠˋ) 12，最(ㄗㄨㄟˋ)大(ㄉㄚˋ)的(˙ㄉㄜ)是(ㄕˋ) 12。" }
];
/* 固定題庫的選擇題：正確答案寫第一個，這裡洗牌 */
function fixedChoice(q, opts, okH, pic, fact, demo) {
  var idx = shuffle(opts.map(function (_, k) { return k; }));
  return { type: "choice", fact: fact, q: q, pic: pic, opts: idx.map(function (k) { return opts[k]; }), a: idx.indexOf(0), okH: okH, demo: demo };
}
function knowItems() {
  var h = pickOne([2, 4, 8, 10]);
  return shuffle(KNOW).map(function (x) {
    return fixedChoice(x.q, x.opts, x.ok, clock(tm(h, 0)), { k: "know", t: tm(h, 0) }, '<span class="u9-hl-' + x.hl + '">' + clock(tm(h, 0), { small: true }) + "</span>");
  });
}

/* 先後（哪一件事情先做）和長短（哪一個花的時間比較長）：答案靠生活經驗，不用程式隨機出，用固定的題庫（差別都很明顯） */
var FIRST = [
  { a: "🧦 穿(ㄔㄨㄢ)襪(ㄨㄚˋ)子(˙ㄗ)", b: "👟 穿(ㄔㄨㄢ)鞋(ㄒㄧㄝˊ)子(˙ㄗ)", ok: "先(ㄒㄧㄢ)穿(ㄔㄨㄢ)襪(ㄨㄚˋ)子(˙ㄗ)，再(ㄗㄞˋ)穿(ㄔㄨㄢ)鞋(ㄒㄧㄝˊ)子(˙ㄗ)。" },
  { a: "🥚 打(ㄉㄚˇ)蛋(ㄉㄢˋ)", b: "🍳 煎(ㄐㄧㄢ)蛋(ㄉㄢˋ)", ok: "先(ㄒㄧㄢ)打(ㄉㄚˇ)蛋(ㄉㄢˋ)，再(ㄗㄞˋ)煎(ㄐㄧㄢ)蛋(ㄉㄢˋ)。" },
  { a: "🍚 煮(ㄓㄨˇ)飯(ㄈㄢˋ)", b: "😋 吃(ㄔ)飯(ㄈㄢˋ)", ok: "先(ㄒㄧㄢ)煮(ㄓㄨˇ)飯(ㄈㄢˋ)，再(ㄗㄞˋ)吃(ㄔ)飯(ㄈㄢˋ)。" },
  { a: "🧃 倒(ㄉㄠˋ)果(ㄍㄨㄛˇ)汁(ㄓ)", b: "😊 喝(ㄏㄜ)果(ㄍㄨㄛˇ)汁(ㄓ)", ok: "先(ㄒㄧㄢ)倒(ㄉㄠˋ)果(ㄍㄨㄛˇ)汁(ㄓ)，再(ㄗㄞˋ)喝(ㄏㄜ)果(ㄍㄨㄛˇ)汁(ㄓ)。" },
  { a: "🛏️ 起(ㄑㄧˇ)床(ㄔㄨㄤˊ)", b: "🏫 上(ㄕㄤˋ)學(ㄒㄩㄝˊ)", ok: "先(ㄒㄧㄢ)起(ㄑㄧˇ)床(ㄔㄨㄤˊ)，再(ㄗㄞˋ)上(ㄕㄤˋ)學(ㄒㄩㄝˊ)。" }
];
var LONG = [
  { long: "😴 晚(ㄨㄢˇ)上(ㄕㄤˋ)睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)", short: "🚰 洗(ㄒㄧˇ)一(ㄧˊ)次(ㄘˋ)手(ㄕㄡˇ)" },
  { long: "🍽️ 吃(ㄔ)一(ㄧˊ)頓(ㄉㄨㄣˋ)飯(ㄈㄢˋ)", short: "🥛 喝(ㄏㄜ)一(ㄧˋ)口(ㄎㄡˇ)水(ㄕㄨㄟˇ)" },
  { long: "🎬 看(ㄎㄢˋ)一(ㄧˊ)部(ㄅㄨˋ)電(ㄉㄧㄢˋ)影(ㄧㄥˇ)", short: "👏 拍(ㄆㄞ)一(ㄧˊ)下(ㄒㄧㄚˋ)手(ㄕㄡˇ)" },
  { long: "📄 寫(ㄒㄧㄝˇ)一(ㄧˋ)張(ㄓㄤ)功(ㄍㄨㄥ)課(ㄎㄜˋ)", short: "✏️ 寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)" },
  { long: "🏫 在(ㄗㄞˋ)學(ㄒㄩㄝˊ)校(ㄒㄧㄠˋ)上(ㄕㄤˋ)一(ㄧˋ)天(ㄊㄧㄢ)課(ㄎㄜˋ)", short: "🎒 背(ㄅㄟ)起(ㄑㄧˇ)書(ㄕㄨ)包(ㄅㄠ)" }
];
function noEmoji(s) { return s.replace(/^\S+\s/, ""); }
function emojiOf(s) { return s.split(" ")[0]; }
function firstItems() {
  var out = shuffle(FIRST).slice(0, 3).map(function (x) { return fixedChoice(T.firstQ, [x.a, x.b], x.ok, "", { k: "fixed" }, '<span class="u9-then">' + emojiOf(x.a) + "<b>➜</b>" + emojiOf(x.b) + "</span>"); });
  shuffle(LONG).slice(0, 3).forEach(function (x, k) {
    var wantShort = k === 2;
    out.push(fixedChoice(wantShort ? T.shortQ : T.longQ, wantShort ? [x.short, x.long] : [x.long, x.short],
      fmt(wantShort ? T.shortOk : T.longOk, { x: "「" + noEmoji(wantShort ? x.short : x.long) + "」" }), "", { k: "fixed" },
      '<span class="u9-bars"><span>' + emojiOf(x.long) + '<i class="l"></i></span><span>' + emojiOf(x.short) + '<i class="s"></i></span></span>'));
  });
  return shuffle(out);
}

/* 一天的作息（自己編的；每一件事只配整點或半點，而且照這個順序排下來時間一定是越來越晚）
   e 圖（☀️ 白天、🌙 晚上）、act 做什麼、per 時段、times 可以配的時刻 */
var DAY = [
  { e: "☀️🛏️", act: "起(ㄑㄧˇ)床(ㄔㄨㄤˊ)", per: "am", times: [[6, 0], [6, 30]] },
  { e: "☀️🥪", act: "吃(ㄔ)早(ㄗㄠˇ)餐(ㄘㄢ)", per: "am", times: [[7, 0], [7, 30]] },
  { e: "☀️🏫", act: "在(ㄗㄞˋ)學(ㄒㄩㄝˊ)校(ㄒㄧㄠˋ)上(ㄕㄤˋ)課(ㄎㄜˋ)", per: "am", times: [[8, 30], [9, 0], [10, 0], [10, 30]] },
  { e: "☀️🍱", act: "吃(ㄔ)午(ㄨˇ)餐(ㄘㄢ)", per: "noon", times: [[12, 0]] },
  { e: "☀️⚽", act: "在(ㄗㄞˋ)公(ㄍㄨㄥ)園(ㄩㄢˊ)玩(ㄨㄢˊ)球(ㄑㄧㄡˊ)", per: "pm", times: [[3, 0], [3, 30], [4, 0]] },
  { e: "☀️✏️", act: "寫(ㄒㄧㄝˇ)功(ㄍㄨㄥ)課(ㄎㄜˋ)", per: "pm", times: [[4, 30], [5, 0]] },
  { e: "🌙🍚", act: "吃(ㄔ)晚(ㄨㄢˇ)餐(ㄘㄢ)", per: "night", times: [[6, 0], [6, 30], [7, 0]] },
  { e: "🌙🛁", act: "洗(ㄒㄧˇ)澡(ㄗㄠˇ)", per: "night", times: [[7, 30], [8, 0]] },
  { e: "🌙😴", act: "上(ㄕㄤˋ)床(ㄔㄨㄤˊ)睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)", per: "night", times: [[9, 0], [9, 30], [10, 0]] }
];
var PER_ORDER = ["am", "noon", "pm", "night"];
var OTHER_PER = { am: "night", night: "am", pm: "am", noon: "night" };        /* 另一個選項：同一個鐘面，換一個時段 */
function dayTime(ev) { var x = pickOne(ev.times); return tm(x[0], x[1]); }
/* 上午還是晚上：情境圖＋鐘面，選「上午 9 點鐘」還是「晚上 9 點鐘」 */
function genAmpm(evIdx) {
  if (evIdx == null) evIdx = rand(0, DAY.length - 1);
  var ev = DAY[evIdx], t = dayTime(ev), other = OTHER_PER[ev.per];
  var two = [ev.per, other].sort(function (x, y) { return PER_ORDER.indexOf(x) - PER_ORDER.indexOf(y); });      /* 選項照「上午、中午、下午、晚上」的順序排 */
  return { type: "choice", fact: { k: "ampm", ev: evIdx, t: t, per: ev.per },
    q: fmt(T.ampmQ, { act: ev.act, p1: T.per[two[0]], p2: T.per[two[1]] }),
    pic: '<span class="g1m-scene">' + ev.e + "</span>" + clock(t, { small: true }),
    opts: two.map(function (p) { return T.per[p] + " " + label(t); }), a: two.indexOf(ev.per),
    okH: fmt(T.ampmOk, { act: ev.act, per: T.per[ev.per], t: " " + label(t) }),
    demo: '<span class="g1m-scene">' + ev.e + '</span><span class="u9-dayline">' + PER_ORDER.map(function (p) {
      return '<span' + (p === ev.per ? ' class="on"' : "") + ">" + (p === "night" ? "🌙 " : "☀️ ") + T.per[p] + "</span>";
    }).join("") + "</span>" };
}
function ampmItems() { return pickN(0, DAY.length - 1, 6).map(genAmpm); }
/* 排一排一天：抽 3 件事，照先後順序點。cards 是畫面上的順序（洗過牌），order 是正確的順序（cards 的第幾張）。 */
function genDay() {
  var idx = pickN(0, DAY.length - 1, 3).sort(function (x, y) { return x - y; });
  var sorted = idx.map(function (k) { return { ev: k, e: DAY[k].e, act: DAY[k].act, per: DAY[k].per, t: dayTime(DAY[k]) }; });
  var cards = shuffle(sorted);
  return { type: "order", fact: { k: "day", cards: cards.map(function (c) { return { per: c.per, t: c.t }; }) },
    q: T.dayQ, cards: cards, order: sorted.map(function (c) { return cards.indexOf(c); }),
    okH: sorted.map(function (c) { return T.per[c.per] + " " + label(c.t); }).join(" ➜ ") + "。",
    okSay: sorted.map(function (c) { return stripZy(T.per[c.per]) + sayTime(c.t); }).join("，") + "。" };
}
function stripZy(s) { return String(s).replace(/[(（][ㄅ-ㄯˊˇˋ˙]+[)）]/g, ""); }
function dayItems() { return [genDay(), genDay(), genDay(), genDay()]; }

/* 各個活動的題目 */
function hourItems() {
  var hs = pickN(1, 12, 6);
  return shuffle([genRead(0, "hour", hs[0]), genRead(0, "hour", hs[1]), genRead(0, "hour", hs[2]), genFill(0, hs[3]), genFill(0, hs[4]), genPick(0, hs[5])]);
}
function hourSetItems() { return pickN(1, 12, 4).map(function (h) { return genSet(0, 60, h); }); }
function halfItems() {
  var hs = pickN(1, 11, 5);
  return shuffle([genRead(30, "two", hs[0]), genRead(30, "two", hs[1]), genRead(30, "two", 12), genFill(30, hs[2]), genPick(30, hs[3]), genPick(30, hs[4])]);
}
function halfSetItems() { return pickN(1, 12, 4).map(function (h) { return genSet(30, 30, h); }); }
function mixItems() {
  var hs = pickN(1, 12, 6);
  return shuffle([genRead(0, "mix", hs[0]), genRead(0, "mix", hs[1]), genRead(30, "mix", hs[2]), genRead(30, "mix", hs[3]),
    genPick(30, hs[4]), genPick(0, hs[5]), genBroken("A"), genBroken("B")]);
}
/* 小測驗 10 題 */
function quizItems() {
  var hs = pickN(1, 12, 8);
  return [genRead(0, "mix", hs[0]), genRead(30, "two", hs[1]), genRead(30, "mix", hs[2]), genFill(0, hs[3]), genFill(30, hs[4]),
    genPick(30, hs[5]), genSet(0, 60, hs[6]), genSet(30, 30, hs[7]), genBroken(), genAmpm()];
}
/* 配對遊戲：4 個鐘面配 4 張時刻卡。一定有「h 點半、下一個數 點半、下一個數 點鐘」這一組容易弄錯的。 */
function genMatch(h) {
  if (h == null) h = rand(1, 12);
  var n = nextH(h), list = [tm(h, 30), tm(n, 30), tm(n, 0)], x;
  do { x = tm(rand(1, 12), pickOne([0, 30])); } while (list.some(function (t) { return t.h === x.h && t.m === x.m; }));
  list.push(x);
  return list;
}

var API = {
  T: T, DAY: DAY, KNOW: KNOW, FIRST: FIRST, LONG: LONG, tm: tm, nextH: nextH, prevH: prevH, mins: mins, fromMins: fromMins, label: label, clock: clock, brokenClock: brokenClock,
  genRead: genRead, genFill: genFill, genPick: genPick, genBroken: genBroken, genSet: genSet, genAmpm: genAmpm, genDay: genDay, genMatch: genMatch,
  knowItems: knowItems, firstItems: firstItems, ampmItems: ampmItems, dayItems: dayItems, hourItems: hourItems, hourSetItems: hourSetItems,
  halfItems: halfItems, halfSetItems: halfSetItems, mixItems: mixItems, quizItems: quizItems
};
if (typeof module !== "undefined" && module.exports) module.exports = API;      /* 給 node 的測試腳本用 */
if (!root.document || !G1) return;

/* ======================== 下半：畫面 ======================== */
var $ = G1.$, zy = G1.zy;
var page = G1.page(PAGE_ID);

/* 介面上的字 */
var UI = {
  partNum: "數(ㄕㄨˋ)字(ㄗˋ)",
  partNumText: "鐘(ㄓㄨㄥ)面(ㄇㄧㄢˋ)上(ㄕㄤˋ)有(ㄧㄡˇ)數(ㄕㄨˋ)字(ㄗˋ) 1、2、3…12。",
  partNumSay: "鐘面上有數字，1、2、3，一直到12。",
  partLongText: "藍(ㄌㄢˊ)色(ㄙㄜˋ)、長(ㄔㄤˊ)長(ㄔㄤˊ)的(˙ㄉㄜ)是(ㄕˋ)長(ㄔㄤˊ)針(ㄓㄣ)。",
  partShortText: "紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)、短(ㄉㄨㄢˇ)短(ㄉㄨㄢˇ)的(˙ㄉㄜ)是(ㄕˋ)短(ㄉㄨㄢˇ)針(ㄓㄣ)。",
  partHint: "點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)下(ㄒㄧㄚˋ)面(ㄇㄧㄢˋ)的(˙ㄉㄜ)按(ㄢˋ)鈕(ㄋㄧㄡˇ)，看(ㄎㄢˋ)看(ㄎㄢˋ)鐘(ㄓㄨㄥ)面(ㄇㄧㄢˋ)上(ㄕㄤˋ)有(ㄧㄡˇ)什(ㄕㄣˊ)麼(˙ㄇㄜ)。",
  fastQ: "長(ㄔㄤˊ)針(ㄓㄣ)和(ㄏㄢˋ)短(ㄉㄨㄢˇ)針(ㄓㄣ)，哪(ㄋㄚˇ)一(ㄧˋ)根(ㄍㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)快(ㄎㄨㄞˋ)？",
  fastGo: "▶ 長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)一(ㄧˋ)圈(ㄑㄩㄢ)",
  fastAfter: "長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)了(˙ㄌㄜ)一(ㄧˋ)圈(ㄑㄩㄢ)，短(ㄉㄨㄢˇ)針(ㄓㄣ)才(ㄘㄞˊ)從(ㄘㄨㄥˊ) {h} 走(ㄗㄡˇ)到(ㄉㄠˋ) {n}。長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)快(ㄎㄨㄞˋ)，短(ㄉㄨㄢˇ)針(ㄓㄣ)走(ㄗㄡˇ)得(˙ㄉㄜ)比(ㄅㄧˇ)較(ㄐㄧㄠˋ)慢(ㄇㄢˋ)。",
  seeGo: "▶ 看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)",
  halfQ: "從(ㄘㄨㄥˊ) {h} 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)開(ㄎㄞ)始(ㄕˇ)，長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)半(ㄅㄢˋ)圈(ㄑㄩㄢ)，會(ㄏㄨㄟˋ)是(ㄕˋ)幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)？",
  halfGo: "▶ 長(ㄔㄤˊ)針(ㄓㄣ)走(ㄗㄡˇ)半(ㄅㄢˋ)圈(ㄑㄩㄢ)",
  trapQ: "是(ㄕˋ) {h} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)，還(ㄏㄞˊ)是(ㄕˋ) {n} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)？讓(ㄖㄤˋ)長(ㄔㄤˊ)針(ㄓㄣ)再(ㄗㄞˋ)走(ㄗㄡˇ)半(ㄅㄢˋ)圈(ㄑㄩㄢ)看(ㄎㄢˋ)看(ㄎㄢˋ)。",
  trapGo: "▶ 再(ㄗㄞˋ)走(ㄗㄡˇ)半(ㄅㄢˋ)圈(ㄑㄩㄢ)",
  trapAfter: "長(ㄔㄤˊ)針(ㄓㄣ)再(ㄗㄞˋ)走(ㄗㄡˇ)半(ㄅㄢˋ)圈(ㄑㄩㄢ)，才(ㄘㄞˊ)是(ㄕˋ) {n} 點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)。所(ㄙㄨㄛˇ)以(ㄧˇ)剛(ㄍㄤ)才(ㄘㄞˊ)是(ㄕˋ) {h} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)，不(ㄅㄨˊ)是(ㄕˋ) {n} 點(ㄉㄧㄢˇ)半(ㄅㄢˋ)。",
  matchIntro: "把(ㄅㄚˇ)時(ㄕˊ)鐘(ㄓㄨㄥ)和(ㄏㄢˋ)一(ㄧˊ)樣(ㄧㄤˋ)的(˙ㄉㄜ)時(ㄕˊ)間(ㄐㄧㄢ)配(ㄆㄟˋ)成(ㄔㄥˊ)一(ㄧˊ)對(ㄉㄨㄟˋ)！",
  matchQ: "點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)，再(ㄗㄞˋ)點(ㄉㄧㄢˇ)它(ㄊㄚ)的(˙ㄉㄜ)時(ㄕˊ)間(ㄐㄧㄢ)。",
  matchHint: "這(ㄓㄜˋ)個(˙ㄍㄜ)時(ㄕˊ)鐘(ㄓㄨㄥ)："
};

/* 紀錄要列出來的活動 */
var REC = {
  marks: [{ group: "seen", name: "學(ㄒㄩㄝˊ)一(ㄧˋ)學(ㄒㄩㄝˊ)", total: 5 }],
  acts: [
    { id: "know", name: "認(ㄖㄣˋ)識(ㄕˋ)時(ㄕˊ)鐘(ㄓㄨㄥ)" },
    { id: "hour", name: "幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)" },
    { id: "hourSet", name: "撥(ㄅㄛ)到(ㄉㄠˋ)幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)" },
    { id: "half", name: "幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)半(ㄅㄢˋ)" },
    { id: "halfSet", name: "撥(ㄅㄛ)到(ㄉㄠˋ)幾(ㄐㄧˇ)點(ㄉㄧㄢˇ)半(ㄅㄢˋ)" },
    { id: "mix", name: "點(ㄉㄧㄢˇ)鐘(ㄓㄨㄥ)還(ㄏㄞˊ)是(ㄕˋ)點(ㄉㄧㄢˇ)半(ㄅㄢˋ)" },
    { id: "first", name: "先(ㄒㄧㄢ)後(ㄏㄡˋ)和(ㄏㄢˋ)長(ㄔㄤˊ)短(ㄉㄨㄢˇ)" },
    { id: "ampm", name: "上(ㄕㄤˋ)午(ㄨˇ)還(ㄏㄞˊ)是(ㄕˋ)晚(ㄨㄢˇ)上(ㄕㄤˋ)" },
    { id: "day", name: "排(ㄆㄞˊ)一(ㄧˋ)排(ㄆㄞˊ)一(ㄧˋ)天(ㄊㄧㄢ)" },
    { id: "game", name: "時(ㄕˊ)鐘(ㄓㄨㄥ)配(ㄆㄟˋ)對(ㄉㄨㄟˋ)" },
    { id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }
  ]
};

/* ---------------- 分頁 ---------------- */
var redrawRec = null;
var tabs = G1.tabs({ onShow: function (id) { if (id === "p-quiz" && redrawRec) redrawRec(); } });
function marks() {
  tabs.setDone("p-learn", page.has("seen", "parts") && page.isDone("know"));
  tabs.setDone("p-hour", page.isDone("hour") && page.isDone("hourSet"));
  tabs.setDone("p-half", page.isDone("half") && page.isDone("halfSet"));
  tabs.setDone("p-mix", page.isDone("mix"));
  tabs.setDone("p-day", page.isDone("ampm") && page.isDone("day"));
  tabs.setDone("p-game", page.isDone("game"));
  tabs.setDone("p-quiz", page.isDone("quiz"));
}
function seen(key, el) { if (page.mark("seen", key)) { page.addStars(1, el); marks(); } }
function sayRow(text, say) { return '<div class="g1-sayrow"><p>' + zy(text) + "</p>" + (say ? G1M.sayBtn(say) : G1.sayBtn(text)) + "</div>"; }

/* ---------------- 會動的鐘 ----------------
   moveClock(元素, 從幾分, 到幾分, 花多久, 做完以後) ：指針慢慢走過去（長針走、短針跟著慢慢走）。
   「幾分」是從 12 點鐘算起的分鐘數，只有程式裡用；停下來的地方一定是整點或半點。 */
var noMotion = false;
try { noMotion = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
function drawClock(el, x, o) { x = ((x % 720) + 720) % 720; el.innerHTML = G1M.clock(Math.floor(x / 60), x % 60, o); }
function moveClock(el, from, to, ms, done, o) {
  var t0 = Date.now();
  if (el._timer) clearTimeout(el._timer);
  if (noMotion) ms = 0;
  (function tick() {
    var p = ms ? Math.min(1, (Date.now() - t0) / ms) : 1;
    drawClock(el, from + (to - from) * p, p >= 1 ? o : null);
    if (p < 1) el._timer = setTimeout(tick, 16); else { el._timer = null; if (done) done(); }
  })();
}

/* ---------------- 一輪題目（這一頁自己的小引擎，和第 6 單元同一套寫法） ---------------- */
var WIDGET = {};

/* 選一個（選項可以是字，也可以是鐘面） */
WIDGET.choice = function (work, s, done) {
  var locked = false, h = '<div class="g1-opts u9-opts u9-n' + s.opts.length + (s.optCls ? " " + s.optCls : "") + '">';
  s.opts.forEach(function (o, k) { h += '<button type="button" class="g1-opt" data-k="' + k + '">' + zy(o) + "</button>"; });
  work.innerHTML = h + "</div>";
  G1.each(work.querySelectorAll(".g1-opt"), function (b) {
    b.addEventListener("click", function () {
      if (locked) return;
      locked = true;
      var k = +b.getAttribute("data-k");
      G1.each(work.querySelectorAll(".g1-opt"), function (x) {
        var xk = +x.getAttribute("data-k");
        x.classList.add(xk === s.a ? "ok" : xk === k ? "try" : "g1-dim");
        x.disabled = true;
      });
      done(k === s.a, b);
    });
  });
};

/* 用鍵盤填數（一格或很多格）。亮起來的格子是現在要填的；按「✔」或點別的格子換格；都填好了按「好了」。 */
WIDGET.num = function (work, s, done) {
  var max = s.max == null ? 12 : s.max, n = s.ans.length, val = [], cur = 0, locked = false, kp;
  var auto = n === 1 && max <= 10;
  work.innerHTML = '<div class="u9-line' + (s.lineCls ? " " + s.lineCls : "") + '">' +
    zy(s.tpl).replace(/\{(\d)\}/g, function (_, k) { return '<button type="button" class="g1m-box" data-k="' + k + '" aria-label="空格"></button>'; }) +
    '</div><div class="g1m-keyhost"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u9-ok' + (auto ? " g1-hidden" : "") + '" disabled>' + zy(G1M.T.ok) + "</button></div>";
  var okBtn = work.querySelector(".u9-ok");
  function box(k) { return work.querySelector('.g1m-box[data-k="' + k + '"]'); }
  function show(k) { box(k).textContent = val[k] == null ? "" : val[k]; }
  function all() { for (var k = 0; k < n; k++) if (val[k] == null) return false; return true; }
  function select(k) { cur = k; for (var j = 0; j < n; j++) box(j).classList.toggle("cur", j === k); }
  function advance() { for (var j = 1; j <= n; j++) if (val[(cur + j) % n] == null) { select((cur + j) % n); return true; } return false; }
  function check() {
    if (locked || !all()) return;
    locked = true;
    var exp = s.ans.slice(), ok = true, k, good, a, b;
    if (s.swap) { a = s.swap[0]; b = s.swap[1]; if (val[a] === exp[b] && val[b] === exp[a]) { exp[a] = val[a]; exp[b] = val[b]; } }    /* 兩格對調也算對 */
    for (k = 0; k < n; k++) {
      good = val[k] === exp[k];
      box(k).classList.remove("cur"); box(k).classList.add(good ? "ok" : "try"); box(k).disabled = true;
      if (!good) { ok = false; box(k).textContent = exp[k]; }
    }
    kp.hide(); okBtn.classList.add("g1-hidden");
    done(ok, box(0));
  }
  kp = G1M.keypad(work.querySelector(".g1m-keyhost"), {
    max: max,
    onPick: function (v) { if (locked) return; val[cur] = v; show(cur); okBtn.disabled = !all(); if (!advance() && auto) check(); },
    onDigit: function (d) {                               /* 兩位數：接在後面；超過最大的數就重新開始 */
      if (locked) return;
      var v = val[cur] == null ? d : val[cur] * 10 + d;
      if (v > max || String(v).length > 2 || val[cur] === 0) v = d;
      val[cur] = v; show(cur); okBtn.disabled = !all();
      if (v * 10 > max) advance();                        /* 後面不可能再接數字了，自動跳到下一格 */
    },
    onBack: function () { if (locked) return; val[cur] = null; show(cur); okBtn.disabled = true; },
    onOk: function () { if (locked) return; if (all()) check(); else if (val[cur] != null) advance(); }
  });
  for (var j = 0; j < n; j++) (function (j) { box(j).addEventListener("click", function () { if (!locked) select(j); }); })(j);
  okBtn.addEventListener("click", check);
  select(0);
};

/* 撥鐘：「往前撥」「往回撥」，一下走一圈（整點）或半圈（半點）；撥好了按「好了」。答錯：時鐘自己走到正確的地方。 */
WIDGET.set = function (work, s, done) {
  var cur = mins(s.start), shown = cur, locked = false, goal = mins(s.target);
  work.innerHTML = '<div class="u9-setclock"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-blue u9-back">' + zy(T.back) + "</button>" +
    '<button type="button" class="g1-btn g1-blue u9-fwd">' + zy(T.fwd) + '</button></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u9-ok">' + zy(G1M.T.ok) + "</button></div>";
  var el = work.querySelector(".u9-setclock");
  function go(d) {
    if (locked) return;
    var from = shown;
    cur += d * s.step; shown = cur;
    moveClock(el, from, cur, s.step === 60 ? 420 : 260);
  }
  work.querySelector(".u9-back").addEventListener("click", function () { go(-1); });
  work.querySelector(".u9-fwd").addEventListener("click", function () { go(1); });
  work.querySelector(".u9-ok").addEventListener("click", function () {
    if (locked) return;
    locked = true;
    var now = ((cur % 720) + 720) % 720, good = now === goal, d = goal - now;
    G1.each(work.querySelectorAll(".g1-btns"), function (x) { x.classList.add("g1-hidden"); });
    el.classList.add(good ? "ok" : "try");
    if (!good) { if (d > 360) d -= 720; if (d < -360) d += 720; moveClock(el, now, now + d, 700, null, s.target.m ? { shade: true } : null); }
    else drawClock(el, goal, s.target.m ? { shade: true } : null);
    done(good, el);
  });
  drawClock(el, cur);
};

/* 照先後順序點（排一排一天）。點錯不扣分，正確的那一張會亮起來；全部一次就點對才算答對。 */
WIDGET.order = function (work, s, done) {
  var step = 0, errs = 0, n = s.cards.length;
  work.innerHTML = '<div class="u9-day">' + s.cards.map(function (c, k) {
    return '<button type="button" class="u9-daycard" data-k="' + k + '"><i class="u9-badge"></i><span class="u9-scene">' + c.e + "</span><span>" + zy(T.per[c.per]) + "</span>" + clock(c.t, { small: true }) + "</button>";
  }).join("") + "</div>";
  function card(k) { return work.querySelector('.u9-daycard[data-k="' + k + '"]'); }
  G1.each(work.querySelectorAll(".u9-daycard"), function (b) {
    b.addEventListener("click", function () {
      var k = +b.getAttribute("data-k");
      if (step >= n || b.classList.contains("ok")) return;
      if (k === s.order[step]) {
        G1.beep(true);
        b.classList.remove("glow", "try"); b.classList.add("ok"); b.disabled = true;
        b.querySelector(".u9-badge").textContent = step + 1;
        step++;
        if (step === n) done(errs === 0, b);
      } else {
        errs++; G1.beep(false);
        b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
        card(s.order[step]).classList.add("glow");
      }
    });
  });
};

function round(host, items, opt) {
  host = $(host); opt = opt || {};
  var list = [], i = 0, right = 0;
  function begin() {
    list = items().map(function (s) { return { src: s, ok: null }; }); i = 0; right = 0;
    draw();
  }
  function sayText(s) {
    var t = s.say || G1.plain(s.q), o;
    if (s.type === "choice") { o = s.opts.map(G1.plain).filter(function (x) { return x; }); if (o.length) t += "。" + o.join("，") + "。"; }     /* 選項是字的時候也念出來 */
    return t;
  }
  function draw() {
    var s = list[i].src, h = G1.progHTML(list, i);
    if (s.pic) h += '<div class="g1m-pic u9-pic">' + zy(s.pic) + "</div>";
    h += '<div class="g1-qrow"><div class="g1-qt">' + zy(s.q) + '</div><button type="button" class="g1-say u9-qsay" aria-label="念題目">🔊</button></div>' +
      '<div class="u9-work"></div><div class="g1-fb" aria-live="polite"></div><div class="u9-demo"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>";
    host.innerHTML = h;
    host.g1mItem = s;                                        /* 現在這一題（測試腳本會讀；畫面用不到） */
    host.querySelector(".u9-qsay").addEventListener("click", function () { G1.say(sayText(s)); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    WIDGET[s.type](host.querySelector(".u9-work"), s, answered, host);
  }
  function answered(ok, el) {
    var it = list[i], s = it.src, fb = host.querySelector(".g1-fb");
    var okSay = s.okSay || G1.plain(s.okH), tipH = s.tip && !ok ? "<br>" + zy(s.tip) : "", tipSay = s.tip && !ok ? G1.plain(s.tip) : "";
    it.ok = ok;
    if (ok) {
      right++; G1.beep(true);
      page.addStars(1, el || host);
      G1M.fb(fb, "good", zy(G1.T.right) + " " + zy(s.okH), okSay);
      G1.say(okSay);
    } else {
      G1.beep(false);
      G1M.fb(fb, "try", zy(G1.T.answerIs) + " " + zy(s.okH) + tipH, "答案是，" + okSay + tipSay);
      G1.say("答案是，" + okSay + tipSay);
      if (s.demo) host.querySelector(".u9-demo").innerHTML = '<div class="g1m-demobox">' + zy(s.demo) + "</div>";
    }
    host.querySelector(".g1-next").classList.remove("g1-hidden");
    G1M.reveal(host.querySelector(".g1-next"));
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    page.addStars(bonus, host);
    if (opt.id) page.finish(opt.id, right, list.length);
    G1.finishPanel(host, right, list.length, right + bonus, begin);
    marks();
  }
  begin();
}

/* ---------------- 認識 1：鐘面上有什麼（數字、長針、短針） ---------------- */
(function partsCard() {
  var box = $("partsBox");
  var PARTS = [
    { id: "num", label: '<i class="u9-dot u9-dnum"></i>' + UI.partNum, text: UI.partNumText, say: UI.partNumSay },
    { id: "long", label: '<i class="u9-dot u9-dlong"></i>' + T.long, text: UI.partLongText },
    { id: "short", label: '<i class="u9-dot u9-dshort"></i>' + T.short, text: UI.partShortText }
  ];
  box.innerHTML = sayRow(UI.partHint) + '<div class="g1m-stage u9-parts">' + clock(tm(4, 0)) + '</div><div class="g1-chips g1-cen">' +
    PARTS.map(function (p) { return '<button type="button" class="g1-chip" data-p="' + p.id + '">' + zy(p.label) + "</button>"; }).join("") + '</div><div class="u9-out"></div>';
  G1.each(box.querySelectorAll(".g1-chip"), function (b) {
    b.addEventListener("click", function () {
      var p = PARTS.filter(function (x) { return x.id === b.getAttribute("data-p"); })[0];
      box.querySelector(".u9-parts").className = "g1m-stage u9-parts u9-hl-" + p.id;
      box.querySelector(".u9-out").innerHTML = sayRow(p.text, p.say);
      G1.say(p.say || G1.plain(p.text));
      seen("parts", b);
    });
  });
})();

/* ---------------- 學一學：按一下，時鐘走給你看（長針走一圈、長針走半圈、再走半圈） ----------------
   make() 每次回傳一個新的例子： { q 一開始的問題, from／to 從幾點走到幾點, left 左邊留一個不動的鐘（可以不給）, ms 走多久, shade 走完右半邊塗色, after 走完以後的話 } */
function walkCard(boxId, key, goLabel, make) {
  var box = $(boxId);
  function draw() {
    var c = make();
    box.innerHTML = sayRow(c.q) + '<div class="g1m-stage u9-pair">' + (c.left ? clock(c.left) + "<b>➜</b>" : "") + '<span class="u9-walk"></span></div><div class="u9-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u9-go">' + zy(goLabel) + "</button>" +
      '<button type="button" class="g1-btn g1-white u9-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var el = box.querySelector(".u9-walk"), go = box.querySelector(".u9-go"), again = box.querySelector(".u9-new"), a = mins(c.from), b = mins(c.to);
    if (b < a) b += 720;                                    /* 12 點半再走半圈是 1 點鐘：往前走，不是倒回去 */
    drawClock(el, a);
    go.addEventListener("click", function () {
      go.disabled = true;
      moveClock(el, a, b, c.ms, function () {
        box.querySelector(".u9-out").innerHTML = sayRow(c.after);
        G1.say(G1.plain(c.after));
        go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
        seen(key, again);
      }, c.shade ? { shade: true } : null);
    });
    again.addEventListener("click", draw);
  }
  draw();
}
/* 認識 2：長針走一圈，短針才走一格 */
walkCard("fastBox", "fast", UI.fastGo, function () {
  var h = rand(1, 12), n = nextH(h);
  return { q: UI.fastQ, from: tm(h, 0), to: tm(n, 0), ms: 2600, after: fmt(UI.fastAfter, { h: h, n: n }) };
});
/* 整點：看一看（短針指著幾、長針指著 12） */
(function hourCard() {
  var box = $("hourBox");
  function draw() {
    var t = tm(rand(1, 12), 0);
    box.innerHTML = sayRow(T.readHourQ) + '<div class="g1m-stage">' + clock(t) + '</div><div class="u9-out"></div>' +
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org u9-go">' + zy(UI.seeGo) + "</button>" +
      '<button type="button" class="g1-btn g1-white u9-new g1-hidden">' + zy(G1M.T.change) + "</button></div>";
    var go = box.querySelector(".u9-go"), again = box.querySelector(".u9-new");
    go.addEventListener("click", function () {
      box.querySelector(".u9-out").innerHTML = '<div class="u9-big">' + zy(label(t)) + "</div>" + sayRow(sent(t), sentSay(t));
      G1.say(sentSay(t));
      go.classList.add("g1-hidden"); again.classList.remove("g1-hidden");
      seen("hour", go);
    });
    again.addEventListener("click", draw);
  }
  draw();
})();
/* 半點：從整點開始，長針走了半圈 */
walkCard("halfBox", "half", UI.halfGo, function () {
  var h = rand(1, 12);
  return { q: fmt(UI.halfQ, { h: h }), left: tm(h, 0), from: tm(h, 0), to: tm(h, 30), ms: 1500, shade: true, after: fmt(T.fromSent, { h: h, n: nextH(h) }) };
});
/* 分辨：是 4 點半還是 5 點半？再走半圈看看 */
walkCard("trapBox", "trap", UI.trapGo, function () {
  var h = rand(1, 12), n = nextH(h);
  return { q: fmt(UI.trapQ, { h: h, n: n }), left: tm(h, 30), from: tm(h, 30), to: tm(n, 0), ms: 1500, after: fmt(UI.trapAfter, { h: h, n: n }) };
});

/* ---------------- 每個活動 ---------------- */
round("knowBox", knowItems, { id: "know" });
round("hourDrill", hourItems, { id: "hour" });
round("hourSet", hourSetItems, { id: "hourSet" });
round("halfDrill", halfItems, { id: "half" });
round("halfSet", halfSetItems, { id: "halfSet" });
round("mixDrill", mixItems, { id: "mix" });
round("firstBox", firstItems, { id: "first" });
round("ampmBox", ampmItems, { id: "ampm" });
round("dayBox", dayItems, { id: "day" });
round("quizBox", quizItems, { id: "quiz", bonus: 2 });

/* ---------------- 遊戲：時鐘配對（這個單元才有） ----------------
   上面 4 個鐘面，下面 4 張時刻卡（「□ 點鐘」「□ 點半」）。點一個鐘、再點一張卡（先點卡再點鐘也可以）。
   配對：兩個都變綠色，念出時刻，得 1 顆星。配錯：不扣分，馬上說這個鐘是幾點，正確的那張卡會亮起來（這一對不給星）。 */
(function matchGame() {
  var box = $("gameBox"), N = 4, times, cards, pick, right, made, missed, prog;
  function intro() {
    box.innerHTML = '<div class="g1-qt g1m-center">' + zy(UI.matchIntro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org" id="matchStart">' + zy(G1.T.start) + "</button></div>";
    $("matchStart").addEventListener("click", begin);
  }
  function begin() {
    var k;
    times = shuffle(genMatch());                              /* 鐘面的順序 */
    cards = shuffle(times.map(function (_, k) { return k; }));  /* 卡片的順序：cards[j] 是第幾個鐘的時刻 */
    pick = null; right = 0; made = 0; missed = false;
    prog = []; for (k = 0; k < N; k++) prog.push({ ok: null });
    box.innerHTML = '<div class="u9-mprog"></div><div class="g1-qrow"><div class="g1-qt">' + zy(UI.matchQ) + "</div>" + G1.sayBtn(UI.matchQ, "念題目") + "</div>" +
      '<div class="u9-mclocks">' + times.map(function (t, k) { return '<button type="button" class="u9-mclock" data-c="' + k + '" aria-label="時鐘">' + clock(t) + "</button>"; }).join("") + "</div>" +
      '<div class="u9-mcards">' + cards.map(function (c, j) { return '<button type="button" class="g1m-card" data-t="' + c + '">' + zy(label(times[c])) + "</button>"; }).join("") + "</div>" +
      '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' + zy(G1.T.seeResult) + "</button></div>";
    G1.each(box.querySelectorAll(".u9-mclock"), function (b) { b.addEventListener("click", function () { tap("c", +b.getAttribute("data-c"), b); }); });
    G1.each(box.querySelectorAll(".g1m-card"), function (b) { b.addEventListener("click", function () { tap("t", +b.getAttribute("data-t"), b); }); });
    box.querySelector(".g1-next").addEventListener("click", finish);
    showProg();
  }
  function showProg() { box.querySelector(".u9-mprog").innerHTML = G1.progHTML(prog, made); }
  function clockBtn(k) { return box.querySelector('.u9-mclock[data-c="' + k + '"]'); }
  function cardBtn(k) { return box.querySelector('.g1m-card[data-t="' + k + '"]'); }
  function tap(kind, k, b) {
    var fb = box.querySelector(".g1-fb"), c, t, text;
    if (b.classList.contains("ok")) return;
    if (!pick || pick.kind === kind) {                       /* 第一個，或是換一個同一種的 */
      if (pick) pick.b.classList.remove("on");
      if (pick && pick.b === b) { pick = null; return; }     /* 再點一次：放下 */
      pick = { kind: kind, k: k, b: b }; b.classList.add("on"); G1M.fb(fb, "");
      return;
    }
    c = kind === "c" ? k : pick.k;                           /* 哪一個鐘 */
    t = kind === "t" ? k : pick.k;                           /* 哪一張卡（卡上是第 t 個鐘的時刻） */
    if (c === t) {
      [clockBtn(c), cardBtn(c)].forEach(function (x) { x.classList.remove("on", "g1m-glow", "glow"); x.classList.add("ok"); x.disabled = true; });
      G1.beep(true);
      prog[made].ok = !missed;
      if (!missed) { right++; page.addStars(1, b); }
      made++; pick = null; missed = false;
      G1M.fb(fb, "good", "✅ " + zy(sent(times[c])), sentSay(times[c]));
      G1.say(sentSay(times[c]));
      showProg();
      if (made === N) { box.querySelector(".g1-next").classList.remove("g1-hidden"); G1M.reveal(box.querySelector(".g1-next")); }
    } else {
      missed = true;
      G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      c = pick.kind === "c" ? pick.k : c;                    /* 以先點的那一個為準；先點的是卡，就看剛剛點的鐘 */
      if (pick.kind === "c") cardBtn(c).classList.add("g1m-glow");
      text = UI.matchHint + sent(times[c]);
      G1M.fb(fb, "try", zy(text), "這個時鐘，" + sentSay(times[c]));
      G1.say("這個時鐘，" + sentSay(times[c]));
      if (pick.kind === "t") { pick.b.classList.remove("on"); pick = { kind: "c", k: c, b: clockBtn(c) }; clockBtn(c).classList.add("on"); cardBtn(c).classList.add("g1m-glow"); }
    }
  }
  function finish() {
    page.addStars(1, box);
    page.finish("game", right, N);
    G1.finishPanel(box, right, N, right + 1, begin);
    marks();
  }
  intro();
})();

/* ---------------- 紀錄 ---------------- */
redrawRec = G1.record("recBox", page, { marks: REC.marks, acts: REC.acts, onClear: marks });
marks();
})(typeof window !== "undefined" ? window : globalThis);
