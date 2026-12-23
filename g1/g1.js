/* ======================================================================
   g1.js ── 一年級共用程式（每一頁都引用這個檔和 g1.css）
   用法和範例看 g1/README.md；第一個範本頁是 g1/chinese/lesson1/。

   全部掛在 window.G1 底下：
   0. 小工具      G1.$  G1.each  G1.esc  G1.shuffle  G1.pick
   1. 注音        G1.zy(文字)  G1.zyCol(注音)  G1.zyAll(元素)  G1.stripZy  G1.textOf
   2. 念出來      G1.say(文字)  G1.plain(文字)  G1.sayBtn(文字)  G1.canSpeak()  G1.stop()
   3. 紀錄和星星   G1.store  G1.page(頁面代號)  G1.stars()  G1.showStars()  G1.pageInfo()
   4. 回饋        G1.beep  G1.burst  G1.fb  G1.toast
   5. 分頁        G1.tabs()
   6. 描寫板      G1.pad(元素, 設定)
   7. 活動        G1.quiz(選擇題)  G1.order(排句子)  G1.progHTML  G1.finishPanel
                 G1.fixGame(改錯字)  G1.fillGame(選詞填空)
   8. 國語生字卡   G1.charCards(設定)
   9. 紀錄頁      G1.record(元素, page, 設定)
   10. 檢查工具    G1.missing()  找出畫面上沒有注音的國字

   規則：
   ・給孩子看的中文都要有注音，寫法是「我(ㄨㄛˇ)們(˙ㄇㄣ)拍(ㄆㄞ)手(ㄕㄡˇ)」。
   ・localStorage 的鍵一律用「g1:」開頭（G1.store 會自動加），絕對不碰四年級的鍵。
   ・答錯不扣分，而且馬上告訴孩子正確答案。
   ====================================================================== */
(function (root) {
"use strict";
var doc = root.document;
var G1 = root.G1 = {};
G1.version = 1;

/* ---------- 0. 小工具 ---------- */
function $(id) { return typeof id === "string" ? doc.getElementById(id) : id; }
G1.$ = $;
G1.each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
G1.esc = function (s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
};
G1.shuffle = function (a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
G1.pick = function (a, n) { return G1.shuffle(a).slice(0, n); };

/* ---------- 1. 注音 ----------
   寫法：國字後面用括號寫注音，例如「我(ㄨㄛˇ)們(˙ㄇㄣ)拍(ㄆㄞ)手(ㄕㄡˇ)」。
   ・一聲不用寫聲調；二、三、四聲的 ˊ ˇ ˋ 寫在注音的最後面；輕聲的 ˙ 寫在注音的最前面。
   ・標點、數字、emoji 不用寫注音。
   ・G1.zy() 會把它排成課本那樣：注音直排在字的右邊，聲調在最後一個符號的右上角，輕聲的點在最上面。 */
var ZY_CHARS = "ㄅ-ㄯ";                 /* ㄅ～ㄩ */
var ZY_TONES = "ˊˇˋ˙";      /* ˊ ˇ ˋ ˙ */
var RE_ANNOT = new RegExp("([\\u3400-\\u9FFF\\uF900-\\uFAFF\\u3007])[(（]([" + ZY_CHARS + ZY_TONES + "]+)[)）]", "g");
/* 同上，但是連前面的上引號、後面的標點一起抓：標點要和字黏在一起，才不會自己跑到下一行的開頭 */
var RE_ANNOT_P = new RegExp("([「『（《〈]*)([\\u3400-\\u9FFF\\uF900-\\uFAFF\\u3007])[(（]([" + ZY_CHARS + ZY_TONES + "]+)[)）]([，。、！？；：」』）》〉…]*)", "g");
var RE_ANNOT_ONLY = new RegExp("[(（][" + ZY_CHARS + ZY_TONES + "]+[)）]", "g");
var RE_ZY_ANY = new RegExp("[" + ZY_CHARS + ZY_TONES + "]", "g");
var RE_HAN = /[㐀-鿿豈-﫿〇]/;
/* 聲調用 SVG 畫，不靠字型，每一台平板位置都一樣 */
var TONE_SVG = {
  "ˊ": '<svg class="g1-tone" viewBox="0 0 10 10"><path d="M2.6 8 L7.4 2"/></svg>',
  "ˇ": '<svg class="g1-tone" viewBox="0 0 10 10"><path d="M1.4 2.8 L5 7.6 L8.6 2.8"/></svg>',
  "ˋ": '<svg class="g1-tone" viewBox="0 0 10 10"><path d="M2.6 2 L7.4 8"/></svg>'
};

/* 一個字的注音 → 直排的那一小條。例：G1.zyCol("ㄕㄡˇ")、G1.zyCol("˙ㄇㄣ") */
G1.zyCol = function (z) {
  z = String(z);
  var light = z.indexOf("˙") >= 0;
  var m = z.match(/[ˊˇˋ]/), tone = m ? m[0] : "";
  var syms = z.replace(/[ˊˇˋ˙]/g, "").split("");
  var h = '<span class="g1-zy" aria-hidden="true">';
  if (light) h += '<i class="g1-dot"></i>';
  for (var i = 0; i < syms.length; i++) {
    var yi = syms[i] === "ㄧ";            /* ㄧ：直排要寫成橫的，用 CSS 畫 */
    h += "<i" + (yi ? ' class="g1-yi"' : "") + ">" + (yi ? "" : syms[i]) + (i === syms.length - 1 && tone ? TONE_SVG[tone] : "") + "</i>";
  }
  return h + "</span>";
};

/* 把「字(注音)」的文字變成 HTML。文字裡可以夾 HTML 標籤（標籤裡面不會被動到）。 */
G1.zy = function (text) {
  return String(text == null ? "" : text).split(/(<[^>]*>)/).map(function (part) {
    if (part.charAt(0) === "<") return part;
    return part.replace(RE_ANNOT_P, function (_, open, c, z, close) {
      var h = '<span class="g1-zc"><span class="g1-zh">' + c + "</span>" + G1.zyCol(z) + "</span>";
      return open || close ? '<span class="g1-nb">' + open + h + close + "</span>" : h;
    });
  }).join("");
};

/* 只把括號裡的注音拿掉（留下國字、標點、emoji）。例：「拍(ㄆㄞ)手(ㄕㄡˇ)」→「拍手」 */
G1.stripZy = function (text) { return String(text == null ? "" : text).replace(RE_ANNOT_ONLY, ""); };

/* 把頁面上有 data-zy 的元素轉成有注音的樣子（g1.js 載入時會自動做一次；動態加的內容請直接用 G1.zy）。 */
G1.zyAll = function (rootEl) {
  rootEl = rootEl || doc.body;
  if (!rootEl) return;
  var hosts = rootEl.querySelectorAll ? rootEl.querySelectorAll("[data-zy]") : [];
  var list = Array.prototype.slice.call(hosts);
  if (rootEl.hasAttribute && rootEl.hasAttribute("data-zy")) list.unshift(rootEl);
  list.forEach(function (host) {
    var walker = doc.createTreeWalker(host, 4 /* 文字節點 */, null, false), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var t = node.nodeValue;
      RE_ANNOT.lastIndex = 0;
      if (!RE_ANNOT.test(t)) return;
      var p = node.parentNode;
      if (!p || (p.closest && p.closest(".g1-zc"))) return;
      var tmp = doc.createElement("span");
      tmp.innerHTML = G1.zy(G1.esc(t));
      while (tmp.firstChild) p.insertBefore(tmp.firstChild, node);
      p.removeChild(node);
    });
  });
};

/* 一個元素裡「看得到的字」（不含注音、不含 🔊 按鈕）。給念出來和檢查用。 */
G1.textOf = function (el) {
  el = $(el);
  if (!el) return "";
  var c = el.cloneNode(true);
  G1.each(c.querySelectorAll(".g1-zy,.g1-say,[data-nosay],script,style"), function (x) { x.parentNode.removeChild(x); });
  return c.textContent.replace(/\s+/g, " ").trim();
};

/* ---------- 2. 念出來 ----------
   用瀏覽器內建的 speechSynthesis（zh-TW）。沒有語音的裝置：按 🔊 不會壞，只會跳出一行提醒。
   送去念的文字一定先經過 G1.plain()：注音、括號、HTML 標籤、emoji 都會拿掉。 */
var RE_EMOJI = /[\uD83C-\uD83E][\uDC00-\uDFFF]|[←-⇿⌀-⏿①-⓿■-➿⬀-⯿️‍⃣]/g;
G1.plain = function (text) {
  return String(text == null ? "" : text)
    .replace(/<[^>]*>/g, " ")
    .replace(RE_ANNOT_ONLY, "")
    .replace(RE_ZY_ANY, "")
    .replace(RE_EMOJI, " ")
    .replace(/[＿_]{2,}/g, "什麼")
    .replace(/[➜→＋+]/g, "，")
    .replace(/\s+/g, " ")
    .replace(/^[\s，、。]+/, "")
    .trim();
};
G1.canSpeak = function () {
  return !!(root.speechSynthesis && root.SpeechSynthesisUtterance);
};
function findVoice() {
  try {
    var vs = root.speechSynthesis.getVoices() || [], i, l, second = null;
    for (i = 0; i < vs.length; i++) {
      l = String(vs[i].lang || "").replace(/_/g, "-").toLowerCase();
      if (l === "zh-tw" || l.indexOf("zh-hant-tw") === 0 || l === "cmn-hant-tw") return vs[i];
      if (!second && (l === "zh-cn" || l === "zh" || l.indexOf("cmn") === 0 || l.indexOf("zh-hans") === 0)) second = vs[i];
    }
    return second;      /* 沒有臺灣的聲音才用其他華語聲音；粵語（zh-HK）不用 */
  } catch (e) { return null; }
}
var warnedNoSpeech = false;
G1.lastSaid = "";
/* G1.say("拍(ㄆㄞ)手(ㄕㄡˇ)") → 念「拍手」。有念出去回傳 true。 */
G1.say = function (text, opt) {
  var t = G1.plain(text);
  if (!t) return false;
  G1.lastSaid = t;
  if (!G1.canSpeak()) {
    if (!warnedNoSpeech) { warnedNoSpeech = true; G1.toast("這(ㄓㄜˋ)台(ㄊㄞˊ)平(ㄆㄧㄥˊ)板(ㄅㄢˇ)不(ㄅㄨˊ)會(ㄏㄨㄟˋ)念(ㄋㄧㄢˋ)，請(ㄑㄧㄥˇ)大(ㄉㄚˋ)人(ㄖㄣˊ)念(ㄋㄧㄢˋ)給(ㄍㄟˇ)你(ㄋㄧˇ)聽(ㄊㄧㄥ)。"); }
    return false;
  }
  try {
    var ss = root.speechSynthesis, u = new root.SpeechSynthesisUtterance(t), v = findVoice();
    u.lang = "zh-TW";
    u.rate = (opt && opt.rate) || 0.8;       /* 念慢一點，一年級比較聽得清楚 */
    if (v) u.voice = v;
    ss.cancel();
    ss.speak(u);
    return true;
  } catch (e) { return false; }
};
G1.stop = function () { try { if (G1.canSpeak()) root.speechSynthesis.cancel(); } catch (e) {} };
/* 做一個 🔊 按鈕的 HTML。按了會念 text（可以直接放有注音的文字）。 */
G1.sayBtn = function (text, label) {
  return '<button type="button" class="g1-say" data-say="' + G1.esc(G1.plain(text)) + '" aria-label="' + G1.esc(label || "念出來") + '">🔊</button>';
};
/* 整頁通用：任何元素加上 data-say="要念的字" 或 data-say-el="某個元素的 id"，按了就會念。 */
function onSayClick(e) {
  var t = e.target, b = t && t.closest ? t.closest("[data-say],[data-say-el]") : null;
  if (!b) return;
  if (b.hasAttribute("data-say-el")) G1.say(G1.textOf(b.getAttribute("data-say-el")));
  else G1.say(b.getAttribute("data-say"));
}

/* ---------- 3. 紀錄和星星 ----------
   localStorage 的鍵：
     g1:page:<頁面代號>   一頁一筆，例如 g1:page:chinese-l1
                         內容 {v:1, stars:這一頁的星星, acts:{活動代號:{n:做過幾次, best:最多對幾題, total:共幾題, last:日期}}, marks:{分類:{項目:1}}}
   一年級的星星總數 = 所有 g1:page:* 的 stars 加起來（G1.stars()），所以「清除這一頁紀錄」只會少掉這一頁的星星。
   G1.store 會自動加上「g1:」，不會讀寫到四年級的鍵。 */
var PREFIX = "g1:";
var mem = {};        /* localStorage 不能用的時候（例如無痕模式），先記在記憶體，頁面還是能用 */
G1.store = {
  key: function (name) { name = String(name); return name.indexOf(PREFIX) === 0 ? name : PREFIX + name; },
  get: function (name, dflt) {
    var k = this.key(name), raw = null;
    try { raw = root.localStorage.getItem(k); } catch (e) {}
    if (raw == null && Object.prototype.hasOwnProperty.call(mem, k)) raw = mem[k];     /* 存不進 localStorage 的，從記憶體拿 */
    if (raw == null) return dflt;
    try { return JSON.parse(raw); } catch (e2) { return dflt; }
  },
  set: function (name, val) {
    var k = this.key(name), s = JSON.stringify(val);
    mem[k] = s;
    try { root.localStorage.setItem(k, s); } catch (e) {}
  },
  remove: function (name) {
    var k = this.key(name);
    delete mem[k];
    try { root.localStorage.removeItem(k); } catch (e) {}
  },
  /* 所有一年級的鍵（只列 g1: 開頭的） */
  keys: function () {
    var out = Object.keys(mem), i, k;
    try { for (i = 0; i < root.localStorage.length; i++) { k = root.localStorage.key(i); if (k && k.indexOf(PREFIX) === 0 && out.indexOf(k) < 0) out.push(k); } }
    catch (e) {}
    return out;
  }
};
/* g1:days ＝ 哪幾天有做完活動 { "2026-12-11": 做完幾次 }。給根目錄選擇頁的「全家罐」算格子用；只留最近 120 天。 */
function logDay() {
  var d = G1.store.get("days", null), t = today(), ks;
  if (!d || typeof d !== "object") d = {};
  d[t] = (d[t] || 0) + 1;
  ks = Object.keys(d).sort();
  while (ks.length > 120) delete d[ks.shift()];
  G1.store.set("days", d);
}
function today() { var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
function cleanPageData(o) {
  var d = { v: 1, stars: 0, acts: {}, marks: {} };
  if (o && typeof o === "object") {
    if (typeof o.stars === "number" && isFinite(o.stars) && o.stars > 0) d.stars = Math.floor(o.stars);
    if (o.acts && typeof o.acts === "object") d.acts = o.acts;
    if (o.marks && typeof o.marks === "object") d.marks = o.marks;
  }
  return d;
}
function Page(id) {
  this.id = String(id);
  this.key = "page:" + this.id;
  this.data = cleanPageData(G1.store.get(this.key, null));
}
Page.prototype.save = function () { G1.store.set(this.key, this.data); };
/* 加星星。el 是星星要從哪個元素噴出來（可以不給）。 */
Page.prototype.addStars = function (n, el) {
  n = Math.floor(n);
  if (!(n > 0)) return;
  this.data.stars += n;
  this.save();
  G1.showStars(true);
  if (el) G1.burst(el);
};
/* 記下「這個活動做完一次」。right／total 是答對幾題／共幾題（沒有題目的活動可以不給）。 */
Page.prototype.finish = function (act, right, total) {
  var a = this.data.acts[act] || { n: 0, best: 0, total: 0 };
  a.n = (a.n || 0) + 1;
  if (typeof right === "number") a.best = Math.max(a.best || 0, right);
  if (typeof total === "number") a.total = total;
  a.last = today();
  this.data.acts[act] = a;
  this.save();
  logDay();
};
Page.prototype.isDone = function (act) { return !!this.data.acts[act]; };
/* 做記號，例如 page.mark("wrote","拍") 記下「拍」寫過了。第一次記回傳 true。 */
Page.prototype.mark = function (group, key) {
  var g = this.data.marks[group] || (this.data.marks[group] = {});
  if (g[key]) return false;
  g[key] = 1;
  this.save();
  return true;
};
Page.prototype.has = function (group, key) { var g = this.data.marks[group]; return !!(g && g[key]); };
Page.prototype.count = function (group) { var g = this.data.marks[group]; return g ? Object.keys(g).length : 0; };
/* 清除這一頁的紀錄（只刪這一頁自己的鍵） */
Page.prototype.clear = function () {
  G1.store.remove(this.key);
  this.data = cleanPageData(null);
  G1.showStars();
};
/* 每一頁開頭呼叫一次：var page = G1.page("chinese-l1"); */
G1.page = function (id) { return new Page(id); };
/* 只看某一頁的紀錄（目錄頁用），不會寫入任何東西 */
G1.pageInfo = function (id) { return cleanPageData(G1.store.get("page:" + id, null)); };
/* 一年級的星星總數 */
G1.stars = function () {
  var sum = 0;
  G1.store.keys().forEach(function (k) {
    if (k.indexOf(PREFIX + "page:") !== 0) return;
    sum += cleanPageData(G1.store.get(k, null)).stars;
  });
  return sum;
};
/* 把畫面上所有 data-g1-stars 的元素更新成現在的星星總數 */
G1.showStars = function (pop) {
  var n = G1.stars();
  G1.each(doc.querySelectorAll("[data-g1-stars]"), function (el) {
    el.textContent = n;
    var badge = el.closest ? el.closest(".g1-stars") : null;
    if (pop && badge) { badge.classList.remove("g1-pop"); void badge.offsetWidth; badge.classList.add("g1-pop"); }
  });
};

/* ---------- 4. 回饋 ---------- */
var actx = null;
/* 短短的提示音：good=true 是「叮咚」，false 是低低的一聲（不刺耳） */
G1.beep = function (good) {
  try {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    actx = actx || new AC();
    (good ? [660, 880] : [300]).forEach(function (f, i) {
      var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + i * 0.08;
      o.frequency.value = f; o.type = "triangle";
      g.gain.setValueAtTime(0.08, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 0.22);
    });
  } catch (e) {}
};
/* 星星從 el 噴出來 */
G1.burst = function (el) {
  el = $(el);
  if (!el || !el.getBoundingClientRect) return;
  var r = el.getBoundingClientRect();
  for (var i = 0; i < 6; i++) {
    var s = doc.createElement("div");
    s.className = "g1-burst";
    s.textContent = ["⭐", "✨", "🌟"][i % 3];
    s.style.left = (r.left + r.width / 2 - 16) + "px";
    s.style.top = (r.top + 10) + "px";
    s.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    s.style.setProperty("--dy", (-60 - Math.random() * 120) + "px");
    doc.body.appendChild(s);
    setTimeout(function (x) { return function () { if (x.parentNode) x.parentNode.removeChild(x); }; }(s), 1200);
  }
};
/* 在回饋框顯示一句話。kind："good"（答對）、"try"（告訴他答案）、"info"（提醒）。
   text 是有注音的文字；會自動附一個 🔊。kind 給空字串就是把回饋框收起來。 */
G1.fb = function (el, kind, text) {
  el = $(el);
  if (!el) return;
  if (!kind) { el.className = "g1-fb"; el.innerHTML = ""; return; }
  el.className = "g1-fb show " + kind;
  el.innerHTML = '<div class="g1-fbt">' + G1.zy(text) + "</div>" + G1.sayBtn(text);
};
/* 畫面下方跳出一行字，幾秒後自己消失 */
G1.toast = function (text) {
  if (!doc.body) return;
  var t = doc.createElement("div");
  t.className = "g1-toast";
  t.setAttribute("role", "status");
  t.innerHTML = G1.zy(text);
  doc.body.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4500);
};

/* 介面上固定會用到的字（都有注音）。要改說法改這裡。 */
var T = G1.T = {
  start: "▶ 開(ㄎㄞ)始(ㄕˇ)",
  next: "下(ㄒㄧㄚˋ)一(ㄧˋ)題(ㄊㄧˊ) ➜",
  seeResult: "看(ㄎㄢˋ)星(ㄒㄧㄥ)星(˙ㄒㄧㄥ) 🎉",
  again: "🔄 再(ㄗㄞˋ)玩(ㄨㄢˊ)一(ㄧˊ)次(ㄘˋ)",
  right: "✅ 答(ㄉㄚˊ)對(ㄉㄨㄟˋ)了(˙ㄌㄜ)！",
  answerIs: "💡 答(ㄉㄚˊ)案(ㄢˋ)是(ㄕˋ)",
  finished: "🎉 做(ㄗㄨㄛˋ)完(ㄨㄢˊ)了(˙ㄌㄜ)！",
  rightN: "答(ㄉㄚˊ)對(ㄉㄨㄟˋ) {r} 題(ㄊㄧˊ)，",
  starsN: "得(ㄉㄜˊ)到(ㄉㄠˋ) {n} 顆(ㄎㄜ)星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)！",
  allRight: "全(ㄑㄩㄢˊ)部(ㄅㄨˋ)答(ㄉㄚˊ)對(ㄉㄨㄟˋ)，好(ㄏㄠˇ)棒(ㄅㄤˋ)！",
  seeZy: "👀 看(ㄎㄢˋ)注(ㄓㄨˋ)音(ㄧㄣ)",
  orderQ: "看(ㄎㄢˋ)圖(ㄊㄨˊ)，排(ㄆㄞˊ)出(ㄔㄨ)句(ㄐㄩˋ)子(˙ㄗ)。",
  putHere: "💡 這(ㄓㄜˋ)一(ㄧˋ)格(ㄍㄜˊ)要(ㄧㄠˋ)放(ㄈㄤˋ)",
  erase: "🧽 擦(ㄘㄚ)掉(ㄉㄧㄠˋ)",
  wrote: "✅ 寫(ㄒㄧㄝˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)",
  seeOrder: "🎬 看(ㄎㄢˋ)筆(ㄅㄧˇ)順(ㄕㄨㄣˋ)",
  notSame: "和(ㄏㄢˋ)淡(ㄉㄢˋ)淡(ㄉㄢˋ)的(˙ㄉㄜ)字(ㄗˋ)不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)喔(˙ㄛ)。再(ㄗㄞˋ)描(ㄇㄧㄠˊ)一(ㄧˊ)次(ㄘˋ)！",
  missOne: "快(ㄎㄨㄞˋ)好(ㄏㄠˇ)了(˙ㄌㄜ)！紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)的(˙ㄉㄜ)那(ㄋㄚˋ)一(ㄧˋ)筆(ㄅㄧˇ)，有(ㄧㄡˇ)沒(ㄇㄟˊ)有(ㄧㄡˇ)寫(ㄒㄧㄝˇ)到(ㄉㄠˋ)？",
  askAdult: "沒(ㄇㄟˊ)關(ㄍㄨㄢ)係(ㄒㄧˋ)，請(ㄑㄧㄥˇ)大(ㄉㄚˋ)人(ㄖㄣˊ)陪(ㄆㄟˊ)你(ㄋㄧˇ)看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)，再(ㄗㄞˋ)慢(ㄇㄢˋ)慢(ㄇㄢˋ)描(ㄇㄧㄠˊ)。",
  tryMem: "🙈 不(ㄅㄨˊ)看(ㄎㄢˋ)，自(ㄗˋ)己(ㄐㄧˇ)寫(ㄒㄧㄝˇ)",
  memDo: "字(ㄗˋ)藏(ㄘㄤˊ)起(ㄑㄧˇ)來(ㄌㄞˊ)了(˙ㄌㄜ)！自(ㄗˋ)己(ㄐㄧˇ)寫(ㄒㄧㄝˇ)寫(ㄒㄧㄝˇ)看(ㄎㄢˋ)。",
  memOk: "🌟 不(ㄅㄨˊ)看(ㄎㄢˋ)也(ㄧㄝˇ)會(ㄏㄨㄟˋ)寫(ㄒㄧㄝˇ)，好(ㄏㄠˇ)厲(ㄌㄧˋ)害(ㄏㄞˋ)！",
  memNo: "看(ㄎㄢˋ)清(ㄑㄧㄥ)楚(ㄔㄨˇ)這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)，再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)。",
  traceFirst: "先(ㄒㄧㄢ)用(ㄩㄥˋ)手(ㄕㄡˇ)指(ㄓˇ)描(ㄇㄧㄠˊ)一(ㄧˋ)描(ㄇㄧㄠˊ)！",
  wroteOk: "👍 寫(ㄒㄧㄝˇ)得(˙ㄉㄜ)很(ㄏㄣˇ)棒(ㄅㄤˋ)！",
  nextChar: "下(ㄒㄧㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ) ➜",
  allWrote: "🎉 每(ㄇㄟˇ)個(˙ㄍㄜ)字(ㄗˋ)都(ㄉㄡ)寫(ㄒㄧㄝˇ)過(ㄍㄨㄛˋ)了(˙ㄌㄜ)！",
  bushou: "部(ㄅㄨˋ)首(ㄕㄡˇ)",
  strokes: "筆(ㄅㄧˇ)畫(ㄏㄨㄚˋ)",
  strokesN: "<b>{n}</b> 畫(ㄏㄨㄚˋ)",
  words: "語(ㄩˇ)詞(ㄘˊ)",
  sayIt: "🔊 念(ㄋㄧㄢˋ)一(ㄧˊ)念(ㄋㄧㄢˋ)",
  goWrite: "✏️ 寫(ㄒㄧㄝˇ)一(ㄧˋ)寫(ㄒㄧㄝˇ)",
  traceTitle: "✏️ 描(ㄇㄧㄠˊ)一(ㄧˋ)描(ㄇㄧㄠˊ)，寫(ㄒㄧㄝˇ)一(ㄧˋ)寫(ㄒㄧㄝˇ)",
  pageStars: "這(ㄓㄜˋ)一(ㄧˊ)頁(ㄧㄝˋ)的(˙ㄉㄜ)星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)",
  allStars: "一(ㄧ)年(ㄋㄧㄢˊ)級(ㄐㄧˊ)全(ㄑㄩㄢˊ)部(ㄅㄨˋ)的(˙ㄉㄜ)星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)",
  timesN: "做(ㄗㄨㄛˋ)過(ㄍㄨㄛˋ) {n} 次(ㄘˋ)",
  bestN: "最(ㄗㄨㄟˋ)多(ㄉㄨㄛ)對(ㄉㄨㄟˋ) {r} 題(ㄊㄧˊ)",
  notYet: "還(ㄏㄞˊ)沒(ㄇㄟˊ)做(ㄗㄨㄛˋ)",
  clearPage: "🗑️ 清(ㄑㄧㄥ)除(ㄔㄨˊ)這(ㄓㄜˋ)一(ㄧˊ)頁(ㄧㄝˋ)紀(ㄐㄧˋ)錄(ㄌㄨˋ)",
  clearAsk: "真(ㄓㄣ)的(˙ㄉㄜ)要(ㄧㄠˋ)清(ㄑㄧㄥ)除(ㄔㄨˊ)嗎(˙ㄇㄚ)？這(ㄓㄜˋ)一(ㄧˊ)頁(ㄧㄝˋ)的(˙ㄉㄜ)星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)也(ㄧㄝˇ)會(ㄏㄨㄟˋ)不(ㄅㄨˊ)見(ㄐㄧㄢˋ)。",
  clearYes: "要(ㄧㄠˋ)清(ㄑㄧㄥ)除(ㄔㄨˊ)",
  clearNo: "不(ㄅㄨˊ)要(ㄧㄠˋ)",
  cleared: "清(ㄑㄧㄥ)除(ㄔㄨˊ)好(ㄏㄠˇ)了(˙ㄌㄜ)。"
};
function fill(s, map) { return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }

/* ---------- 5. 分頁 ----------
   HTML： <section class="g1-page" id="p-read">…</section>（每個分頁一個）
          <nav class="g1-tabs"><button data-tab="p-read">…</button>…</nav>
   用法： var tabs = G1.tabs({ onShow: function (id) { … } });
          tabs.go("p-quiz")  切到某一頁；tabs.setDone("p-quiz", true)  在分頁上打勾 */
G1.tabs = function (opt) {
  opt = opt || {};
  var nav = $(opt.nav) || doc.querySelector(".g1-tabs");
  if (!nav) return null;
  var btns = nav.querySelectorAll("button[data-tab]");
  function go(id, first) {
    if (!$(id)) return;
    G1.each(btns, function (b) { var on = b.getAttribute("data-tab") === id; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
    G1.each(doc.querySelectorAll("section.g1-page"), function (s) { s.classList.toggle("active", s.id === id); });
    if (!first) { G1.stop(); root.scrollTo(0, 0); try { root.history.replaceState(null, "", "#" + id); } catch (e) {} }
    if (opt.onShow) opt.onShow(id);
  }
  G1.each(btns, function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-tab")); }); });
  doc.body.classList.add("g1-has-tabs");
  var want = (root.location.hash || "").slice(1);
  go(want && $(want) && $(want).classList.contains("g1-page") ? want : btns[0].getAttribute("data-tab"), true);
  return {
    go: go,
    setDone: function (id, done) { G1.each(btns, function (b) { if (b.getAttribute("data-tab") === id) b.classList.toggle("done", !!done); }); }
  };
};

/* ---------- 6. 描寫板 ----------
   用法： var pad = G1.pad("padBox", { char: "拍", page: page, onDone: function (字, api) { … } });
          pad.setChar("手")  換一個字（會順便擦乾淨）；pad.setChar("一", "ㄧ")  範字和要寫的不一樣時，第二個是「要寫的」
          pad.clear()  擦掉；pad.say(種類, 文字)  在描寫板下面顯示一句回饋
   畫面：田字格裡有淡淡的範字，孩子用手指（或滑鼠、觸控筆）照著描；下面有「擦掉」「看筆順」（國字才有）和「寫好了」。
   按「寫好了」：
     ・幾乎沒寫 → 先請他描一描；亂畫、寫成別的字 → 請他再描一次，不算完成；少一筆 → 用紅色播那一筆，請他補上
     ・看不太清楚的時候算他對（不冤枉孩子）；同一個字錯三次，就播筆順、請大人陪他看
     ・描對以後可以按「不看，自己寫」：範字藏起來，寫對了記在 marks.mem，第一次多得 1 顆星（要給 page）
   批改用 handwriting/（全部在這台裝置上算，不會傳出去）；那個資料夾載入失敗的時候不批改，照舊算完成。 */
var HW_DIR = ((doc.currentScript && doc.currentScript.src) || "").replace(/[^\/]*$/, "") + "../handwriting/", hwLoad = null;
function loadHW() {
  function js(f) { return new Promise(function (ok, no) { var s = doc.createElement("script"); s.src = HW_DIR + f; s.onload = ok; s.onerror = no; doc.head.appendChild(s); }); }
  return hwLoad || (hwLoad = js("hw.js").then(function () { return js("hw-g1.js"); }).then(function () { return root.HW; }, function () { return null; }));
}
G1.loadHW = loadHW;   /* 上面的小草地（buddy.js）和手寫數字（math/ink.js）也要用，只載入一次 */
G1.pad = function (host, opt) {
  host = $(host); opt = opt || {};
  var ch = opt.char || "", want = opt.want || ch, ink = 0, S = [], finger = null, last = null, penAt = 0, palmAt = 0, minInk = opt.minInk || 200, hw = null, fails = 0, warned = false, hidden = false, stale = false, GHOST = "#d5e9e1";
  host.innerHTML = '<div class="g1-pad"><div class="g1-pad-box"><div class="g1-pad-ghost" data-nozy aria-hidden="true"></div>' +
    '<canvas width="600" height="600" role="img" aria-label="描寫板"></canvas></div>' +
    '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-gray g1-pad-clear">' + G1.zy(T.erase) + "</button>" +
    '<button type="button" class="g1-btn g1-org g1-pad-order g1-hidden">' + G1.zy(T.seeOrder) + "</button>" +
    '<button type="button" class="g1-btn g1-pad-done">' + G1.zy(T.wrote) + "</button></div>" +
    '<div class="g1-fb" aria-live="polite"></div></div>';
  var box = host.querySelector(".g1-pad-box"), ghost = host.querySelector(".g1-pad-ghost"), cv = host.querySelector("canvas"), fb = host.querySelector(".g1-fb"), ob = host.querySelector(".g1-pad-order"), ctx = null;
  try { ctx = cv.getContext("2d"); } catch (e) {}
  /* 範字：有教育部的字形就用它（每一台平板都一樣），沒有就用字型 */
  function std() { return hw && hw.strokeData[want]; }
  function drawGhost() {
    if (std()) hw.order(ghost, want, { back: GHOST, only: true }); else if (RE_HAN.test(ghost.textContent) || !ghost.firstElementChild) ghost.textContent = ch;
    ob.classList.toggle("g1-hidden", !std());
  }
  function load() {
    var c = want; loadHW().then(function (h) { hw = h; if (h && RE_HAN.test(c)) return h.loadStd(c); }).then(function () { if (c === want && std()) drawGhost(); });
  }
  function show(on) { hidden = !on; box.classList.toggle("g1-mem", hidden); doc.body.setAttribute("data-g1mem", hidden ? want : ""); /* 不看著寫的時候，草地上剛好有這個字就先蓋起來（buddy.js） */ }
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
  function pen() { ctx.strokeStyle = ctx.fillStyle = "#2b2d42"; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round"; }
  function clear() { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); ink = 0; S = []; warned = stale = false; G1.fb(fb, ""); }
  function redraw() {
    ctx.clearRect(0, 0, cv.width, cv.height); pen();
    S.forEach(function (s) { ctx.beginPath(); ctx.arc(s[0][0] * 6, s[0][1] * 6, 13, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); s.forEach(function (p, i) { ctx[i ? "lineTo" : "moveTo"](p[0] * 6, p[1] * 6); }); ctx.stroke(); });
  }
  cv.addEventListener("pointerdown", function (e) {
    var now = Date.now(), touch = e.pointerType === "touch";
    if (!ctx || (touch && (now - penAt < 8000 || Math.max(e.width || 0, e.height || 0) > 90))) return;   /* 正在用觸控筆，或是碰到的面積很大：那是手掌，不算 */
    if (e.pointerType === "pen") { penAt = now; if (palmAt && now - palmAt < 1500) { S.pop(); finger = null; redraw(); } palmAt = 0; }   /* 手掌常常比筆尖先碰到：剛剛那一下拿掉 */
    if (finger !== null) return;                               /* 已經有一根手指在寫，另一根手指碰到不算 */
    if (stale) { stale = false; ctx.clearRect(0, 0, cv.width, cv.height); ink = 0; S = []; }   /* 剛剛被退回來的，下一筆落下就自動擦掉，不會和舊的線疊在一起 */
    palmAt = touch ? now : 0; finger = e.pointerId; last = pos(e); S.push([[last.x / 6, last.y / 6]]);
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    pen(); ctx.beginPath(); ctx.arc(last.x, last.y, 13, 0, Math.PI * 2); ctx.fill(); ink += 6;   /* 點一下也有一個點（寫「丶」用） */
    e.preventDefault();
  });
  cv.addEventListener("pointermove", function (e) {
    if (e.pointerId !== finger || !ctx) return;
    var p = pos(e);
    pen(); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ink += Math.abs(p.x - last.x) + Math.abs(p.y - last.y);
    S[S.length - 1].push([p.x / 6, p.y / 6]); last = p; e.preventDefault();
  });
  function up(e) { if (e.pointerId === finger) finger = null; }
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  host.querySelector(".g1-pad-clear").addEventListener("click", clear);
  ob.addEventListener("click", function () { clear(); show(true); if (std()) hw.order(ghost, want, { back: GHOST, color: "#2a9d8f", speed: 0.8 }); });
  var api = {
    el: host,
    setChar: function (c, w) { ch = c; want = w || c; fails = 0; ghost.textContent = c; ob.classList.add("g1-hidden"); show(true); clear(); drawGhost(); load(); },
    clear: clear,
    ink: function () { return ink; },
    strokes: function () { return S; },
    say: function (kind, text) { G1.fb(fb, kind, text); },
    fbEl: fb
  };
  /* 「不看，自己寫」 */
  function memBtn() {
    var b = doc.createElement("button"); b.type = "button"; b.className = "g1-btn g1-pink g1-padmem"; b.innerHTML = G1.zy(T.tryMem);
    b.addEventListener("click", function () { keep = fb.querySelector(".g1-btn:not(.g1-padmem)") || keep; clear(); show(false); G1.fb(fb, "info", T.memDo); G1.say(T.memDo); });
    fb.appendChild(b);
  }
  var keep = null;                                              /* 「下一個字」按鈕：不看著寫完以後再放回來 */
  function pass() {
    G1.beep(true); fails = 0;
    if (hidden) {
      show(true); drawGhost(); if (opt.page && opt.page.mark("mem", want)) opt.page.addStars(1, host.querySelector(".g1-pad-done"));
      G1.fb(fb, "good", T.memOk); G1.say(T.memOk); if (keep) fb.appendChild(keep); return;
    }
    keep = null; if (opt.onDone) opt.onDone(ch, api); else G1.fb(fb, "good", T.wroteOk);
    if (hw && fb.classList.contains("good")) memBtn();
  }
  host.querySelector(".g1-pad-done").addEventListener("click", function () {
    if (ink < minInk) { G1.beep(false); G1.fb(fb, "info", hidden ? T.memDo : T.traceFirst); return; }
    loadHW().then(function (h) {
      hw = h; var r = h ? h.check(S, want, { also: h.g1 }) : { v: "ok" };   /* also：同一冊的別的字也拿來比 */
      if (r.v === "almost" && r.miss.length && !warned) {       /* 好像少一筆：把那一筆用紅色播出來，補上去就好；再按一次「寫好了」就算對 */
        warned = true; G1.beep(false); show(true); hw.order(ghost, want, { back: GHOST, hi: r.miss, only: true, speed: 0.7 }); G1.fb(fb, "info", T.missOne); G1.say(T.missOne); return;
      }
      if (r.v !== "other" && !r.poor) return pass();
      fails++; stale = true; G1.beep(false); var msg = fails >= 3 ? T.askAdult : hidden ? T.memNo : T.notSame, mem = hidden;
      show(true); if (fails >= 3 && std()) hw.order(ghost, want, { back: GHOST, color: "#2a9d8f", speed: 0.8 }); else drawGhost();
      G1.fb(fb, "try", msg); G1.say(msg); if (mem) memBtn();
    });
  });
  ghost.textContent = ch; load();
  return api;
};

/* ---------- 7. 活動 ----------
   自己寫小遊戲的時候，也可以用這兩個：
   G1.progHTML(題目陣列, 現在第幾題)  最上面那排進度小格子（每一題的 ok 是 true 就綠色、false 就黃色）
   G1.finishPanel(元素, 答對, 總題數, 星星, 再玩一次的函式)  做完的畫面 */
function progHTML(list, cur) {
  var h = '<div class="g1-prog" aria-hidden="true">';
  for (var k = 0; k < list.length; k++) h += '<i class="' + (k < cur ? (list[k].ok ? "ok" : "try") : k === cur ? "cur" : "") + '"></i>';
  return h + "</div>";
}
/* 做完的畫面：答對幾題、得到幾顆星、再玩一次 */
function showFinish(host, right, total, stars, onAgain) {
  host.innerHTML = '<div class="g1-done">' + G1.zy(T.finished) + "<br>" + G1.zy(fill(T.rightN, { r: right })) + G1.zy(fill(T.starsN, { n: stars })) +
    (right === total ? "<br>" + G1.zy(T.allRight) : "") + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-pink g1-again">' + G1.zy(T.again) + "</button></div>";
  host.querySelector(".g1-again").addEventListener("click", onAgain);
}
G1.progHTML = progHTML;
G1.finishPanel = showFinish;

/* 7-1 選擇題 ─────────────────────────────────────────────
   G1.quiz(元素, 題目陣列或「回傳題目陣列的函式」, 設定)
   一題的寫法：
     { q:    "題目（有注音）",
       opts: ["正確答案", "別的選項", "別的選項"],   ← 正確答案寫第一個，畫面上會自動洗牌
       a:    0,          ← 正確答案是 opts 的第幾個（從 0 算）。不寫就是 0
       pic:  "👏",       ← 題目上面的圖（emoji 或行內 SVG 的 HTML），可以不寫
       tip:  "答完以後的說明（有注音）", 可以不寫
       say:  "🔊 要念的字（不寫就念題目）；後面會接著念選項",
       bare: true,       ← 選項只顯示國字、不顯示注音（聽音選字用）；答完才把注音補上
       zyHint: "ㄕㄡˇ",   ← bare 題聽不到聲音時，可以按「看注音」看這個
       sayOpts: false    ← 🔊 不要把選項也念出來 }
   設定： { page: G1.page(…), id: "quiz"（紀錄用的活動代號）, intro: "開始前的說明", autoSay: true（每題自動念）,
           bonus: 1（做完再加幾顆星，預設 1）, onDone: function (答對, 總題數) {} }
   規則：答對一題 1 顆星；答錯不扣分，馬上顯示（而且念出）正確答案。 */
G1.quiz = function (host, items, opt) {
  host = $(host); opt = opt || {};
  var page = opt.page, list = [], i = 0, right = 0, locked = false;
  function prep(src) {
    var idx = src.opts.map(function (_, k) { return k; });
    if (!src.fixed) idx = G1.shuffle(idx);
    return { src: src, opts: idx.map(function (k) { return src.opts[k]; }), a: idx.indexOf(src.a || 0), ok: null };
  }
  function sayText(it) {
    var s = it.src, t = G1.plain(s.say || s.q);
    if (!s.bare && s.sayOpts !== false && opt.sayOpts !== false) t += "。" + it.opts.map(G1.plain).join("，") + "。";   /* 選項也念出來 */
    return t;
  }
  function intro() {
    host.innerHTML = '<div class="g1-qt" style="text-align:center">' + G1.zy(opt.intro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + G1.zy(T.start) + "</button></div>";
    host.querySelector(".g1-start").addEventListener("click", begin);
  }
  function begin() {
    var src = typeof items === "function" ? items() : items;
    list = src.map(prep); i = 0; right = 0;
    draw();
  }
  function draw() {
    var it = list[i], s = it.src, h = progHTML(list, i);
    locked = false;
    if (s.char) h += '<div class="g1-qpic"><span class="g1-bigzh" data-nozy>' + G1.esc(s.char) + "</span></div>";
    else if (s.pic) h += '<div class="g1-qpic" data-nozy>' + s.pic + "</div>";
    h += '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(s.q) + '</div><button type="button" class="g1-say g1-qsay" aria-label="念題目">🔊</button></div>';
    if (s.bare && s.zyHint) h += '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-white g1-zyshow">' + G1.zy(T.seeZy) + '</button></div><div class="g1-zyhint g1-hidden">' + G1.zyCol(s.zyHint) + "</div>";
    h += '<div class="g1-opts' + (s.bare ? " g1-bare" : "") + (s.zyOnly ? " g1-zyonly" : "") + (s.cols ? " g1-cols" + s.cols : "") + '">';
    it.opts.forEach(function (o, k) {
      h += '<button type="button" class="g1-opt" data-k="' + k + '"' + (s.bare || s.zyOnly ? " data-nozy" : "") + ">" +
        (s.zyOnly ? G1.zyCol(o) : s.bare ? G1.esc(G1.stripZy(o)) : G1.zy(o)) + "</button>";
    });
    h += '</div><div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(i < list.length - 1 ? T.next : T.seeResult) + "</button></div>";
    host.innerHTML = h;
    host.querySelector(".g1-qsay").addEventListener("click", function () { G1.say(sayText(it)); });
    var zs = host.querySelector(".g1-zyshow");
    if (zs) {
      var showHint = function () { host.querySelector(".g1-zyhint").classList.remove("g1-hidden"); zs.classList.add("g1-hidden"); };
      zs.addEventListener("click", showHint);
      if (!G1.canSpeak()) showHint();          /* 沒有語音的裝置：直接給注音，題目一樣可以做 */
    }
    G1.each(host.querySelectorAll(".g1-opt"), function (b) { b.addEventListener("click", function () { pick(+b.getAttribute("data-k"), b); }); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
    if (opt.autoSay || s.autoSay) G1.say(sayText(it));
  }
  function pick(k, btn) {
    if (locked) return;
    locked = true;
    var it = list[i], s = it.src, ok = k === it.a, ans = it.opts[it.a];
    it.ok = ok;
    G1.each(host.querySelectorAll(".g1-opt"), function (b) {
      var bk = +b.getAttribute("data-k");
      if (s.bare) { b.innerHTML = G1.zy(it.opts[bk]); b.removeAttribute("data-nozy"); }   /* 答完把注音補上 */
      if (bk === it.a) b.classList.add("ok");
      else if (bk === k) b.classList.add("try");
      else b.classList.add("g1-dim");
      b.disabled = true;
    });
    var zs = host.querySelector(".g1-zyshow"); if (zs) zs.classList.add("g1-hidden");
    var fb = host.querySelector(".g1-fb");
    if (ok) {
      right++; G1.beep(true);
      if (page) page.addStars(1, btn);
      G1.fb(fb, "good", T.right + (s.tip ? " " + s.tip : ""));
    } else {
      G1.beep(false);
      G1.fb(fb, "try", T.answerIs + "「" + ans + "」。" + (s.tip ? " " + s.tip : ""));
      if (opt.sayAnswer !== false) G1.say("答案是，" + G1.plain(ans) + "。");
    }
    host.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    if (page) { page.addStars(bonus, host); if (opt.id) page.finish(opt.id, right, list.length); }
    showFinish(host, right, list.length, right + bonus, begin);
    if (opt.onDone) opt.onDone(right, list.length);
  }
  if (opt.intro) intro(); else begin();
  return { restart: opt.intro ? intro : begin };
};

/* 7-1b 改錯字：點句子裡的錯字，再選正確的字。一輪 { parts: ["字(注音)", ...], wrong: 第幾個(0起), opts: ["正確", ...] } */
G1.fixGame = function (host, items, opt) {
  host = $(host); opt = opt || {};
  var page = opt.page, list = [], i = 0, right = 0, phase = "pick";
  function plainParts(p) { return p.map(function (x) { return G1.stripZy(x); }).join(""); }
  function begin() {
    list = (typeof items === "function" ? items() : items).slice();
    i = 0; right = 0;
    draw();
  }
  function draw() {
    phase = "pick";
    var it = list[i];
    host.innerHTML = G1.progHTML(list, i) +
      '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(opt.q || "句(ㄐㄩˋ)子(˙ㄗ)裡(ㄌㄧˇ)有(ㄧㄡˇ)一(ㄧˊ)個(˙ㄍㄜ)錯(ㄘㄨㄛˋ)字(ㄗˋ)，點(ㄉㄧㄢˇ)出(ㄔㄨ)來(ㄌㄞˊ)！") + "</div>" +
      G1.sayBtn(plainParts(it.parts), "念句子") + "</div>" +
      '<div class="g1-fixsent">' + it.parts.map(function (p, k) {
        var plain = G1.stripZy(p), onlyPunc = !/[\u4e00-\u9fff]/.test(plain);
        return '<button type="button" class="g1-fixch" data-k="' + k + '"' + (onlyPunc ? " data-nozy" : "") + ">" +
          (onlyPunc ? G1.esc(plain) : G1.zy(p)) + "</button>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>';
    G1.each(host.querySelectorAll(".g1-fixch"), function (b) {
      b.addEventListener("click", function () { onPick(+b.getAttribute("data-k"), b); });
    });
    if (opt.autoSay !== false) G1.say(plainParts(it.parts));
  }
  function onPick(k, btn) {
    if (phase !== "pick") return;
    var it = list[i], fb = host.querySelector(".g1-fb");
    if (k === it.wrong) {
      phase = "fix";
      G1.beep(true);
      btn.classList.add("bad");
      G1.each(host.querySelectorAll(".g1-fixch"), function (b) { b.disabled = true; });
      host.insertAdjacentHTML("beforeend",
        '<div class="g1-qt" style="text-align:center;margin-top:8px">' + G1.zy("選(ㄒㄩㄢˇ)出(ㄔㄨ)正(ㄓㄥˋ)確(ㄑㄩㄝˋ)的(˙ㄉㄜ)字(ㄗˋ)：") + "</div>" +
        '<div class="g1-opts g1-cols2">' + G1.shuffle(it.opts.slice()).map(function (o) {
          var c = G1.stripZy(o);
          return '<button type="button" class="g1-opt g1-fixopt" data-c="' + G1.esc(c) + '">' + G1.zy(o) + "</button>";
        }).join("") + "</div>");
      G1.each(host.querySelectorAll(".g1-fixopt"), function (b) {
        b.addEventListener("click", function () { onFix(b); });
      });
    } else {
      G1.beep(false);
      btn.classList.remove("try"); void btn.offsetWidth; btn.classList.add("try");
      G1.fb(fb, "try", "💡 " + (opt.hint || "再(ㄗㄞˋ)找(ㄓㄠˇ)找(ㄓㄠˇ)，哪(ㄋㄚˇ)個(˙ㄍㄜ)字(ㄗˋ)不(ㄅㄨˊ)對(ㄉㄨㄟˋ)？"));
    }
  }
  function onFix(btn) {
    if (phase !== "fix") return;
    phase = "done";
    var it = list[i], fb = host.querySelector(".g1-fb"), ans = G1.stripZy(it.opts[0]), pick = btn.getAttribute("data-c"), ok = pick === ans;
    G1.each(host.querySelectorAll(".g1-fixopt"), function (b) {
      b.disabled = true;
      if (b.getAttribute("data-c") === ans) b.classList.add("ok");
      else if (b === btn && !ok) b.classList.add("try");
      else b.classList.add("g1-dim");
    });
    if (ok) {
      right++; G1.beep(true); page && page.addStars(1, btn);
      G1.fb(fb, "good", G1.T.right);
    } else {
      G1.beep(false);
      G1.fb(fb, "try", G1.T.answerIs + "「" + it.opts[0] + "」。");
      G1.say("答案是，" + G1.plain(it.opts[0]));
    }
    host.insertAdjacentHTML("beforeend",
      '<div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next">' +
      G1.zy(i < list.length - 1 ? G1.T.next : G1.T.seeResult) + "</button></div>");
    host.querySelector(".g1-next").addEventListener("click", function () {
      i++; if (i < list.length) draw(); else finish();
    });
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    if (page) { page.addStars(bonus, host); if (opt.id) page.finish(opt.id, right, list.length); }
    G1.finishPanel(host, right, list.length, right + bonus, begin);
    if (opt.onDone) opt.onDone(right, list.length);
  }
  if (opt.intro) {
    host.innerHTML = '<div class="g1-qt" style="text-align:center">' + G1.zy(opt.intro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + G1.zy(G1.T.start) + "</button></div>";
    host.querySelector(".g1-start").addEventListener("click", begin);
  } else begin();
  return { restart: begin };
};

/* 7-1c 選詞填空：點語詞 chip 填入空格。{ lines: [{ chunks: ["前", null, "後"], ans: 語詞索引 }, ...], pool: ["語(ㄩ)詞", ...] } */
G1.fillGame = function (host, data, opt) {
  host = $(host); opt = opt || {};
  var page = opt.page, lines = data.lines, pool = data.pool, li = 0, bi = 0, right = 0, picks = [];
  function begin() { li = 0; bi = 0; right = 0; picks = []; draw(); }
  function curLine() { return lines[li]; }
  function blankCount(line) { return line.chunks.filter(function (c) { return c === null; }).length; }
  function draw() {
    var line = curLine(), used = {};
    picks.forEach(function (p) { if (p.li === li) used[p.wi] = true; });
    host.innerHTML = G1.progHTML(lines, li) +
      '<div class="g1-fillpool g1-chips">' + pool.map(function (w, wi) {
        var off = used[wi];
        return '<button type="button" class="g1-chip g1-fillw' + (off ? " off" : "") + '" data-wi="' + wi + '"' + (off ? " disabled" : "") + ">" + G1.zy(w) + "</button>";
      }).join("") + "</div>" +
      '<div class="g1-fillsent">' + line.chunks.map(function (c, ci) {
        if (c !== null) return '<span class="g1-fillt">' + G1.zy(c) + "</span>";
        var filled = picks.filter(function (p) { return p.li === li && p.ci === ci; })[0];
        return '<span class="g1-fillblank' + (filled ? " ok" : "") + '" data-ci="' + ci + '">' +
          (filled ? G1.zy(pool[filled.wi]) : "＿＿") + "</span>";
      }).join("") + '</div><div class="g1-fb" aria-live="polite"></div>';
    G1.each(host.querySelectorAll(".g1-fillw"), function (b) {
      b.addEventListener("click", function () { place(+b.getAttribute("data-wi")); });
    });
  }
  function nextBlank() {
    var line = curLine(), bi = 0;
    for (var ci = 0; ci < line.chunks.length; ci++) {
      if (line.chunks[ci] !== null) continue;
      if (!picks.some(function (p) { return p.li === li && p.ci === ci; })) return { ci: ci, bi: bi };
      bi++;
    }
    return null;
  }
  function place(wi) {
    var line = curLine(), nb = nextBlank(), fb = host.querySelector(".g1-fb");
    if (!nb) return;
    if (wi !== line.ans[nb.bi]) {
      G1.beep(false);
      G1.fb(fb, "try", "💡 " + (opt.tryMsg || "試(ㄕˋ)試(ㄕˋ)別(ㄅㄧㄝˊ)的(˙ㄉㄜ)語(ㄩˇ)詞(ㄘˊ)！"));
      return;
    }
    G1.beep(true);
    picks.push({ li: li, ci: nb.ci, wi: wi });
    var btn = host.querySelector('.g1-fillw[data-wi="' + wi + '"]');
    if (page && btn) page.addStars(1, btn);
    if (picks.filter(function (p) { return p.li === li; }).length >= blankCount(line)) {
      right++;
      if (li < lines.length - 1) {
        G1.fb(fb, "good", G1.T.right);
        setTimeout(function () { li++; draw(); }, 600);
      } else finish();
    } else draw();
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    if (page) { page.addStars(bonus, host); if (opt.id) page.finish(opt.id, right, lines.length); }
    G1.finishPanel(host, right, lines.length, right + bonus, begin);
    if (opt.onDone) opt.onDone(right, lines.length);
  }
  if (opt.intro) {
    host.innerHTML = '<div class="g1-qt" style="text-align:center">' + G1.zy(opt.intro) + '</div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-start">' + G1.zy(G1.T.start) + "</button></div>";
    host.querySelector(".g1-start").addEventListener("click", begin);
  } else begin();
  return { restart: begin };
};

/* 7-2 排句子 ─────────────────────────────────────────────
   G1.order(元素, 題目陣列或函式, 設定)
   一題的寫法：
     { pic:   "👦🏀",                                   ← 圖，可以不寫
       parts: ["哥(ㄍㄜ)哥(˙ㄍㄜ)", "拍(ㄆㄞ)球(ㄑㄧㄡˊ)"],  ← 照正確順序寫
       extra: ["拍(ㄆㄞ)照(ㄓㄠˋ)"],                       ← 多出來、用不到的語詞（可以不寫）
       end:   "。" }                                      ← 句尾的標點（不寫就是句號）
   設定： { page, id, q: "題目的說明（有注音）", labels: ["誰(ㄕㄟˊ)", "做(ㄗㄨㄛˋ)什(ㄕㄣˊ)麼(˙ㄇㄜ)事(ㄕˋ)"]（每一格下面的小字）, onDone }
   玩法：照順序點語詞。點錯不扣分，會馬上說這一格要放哪一個（正確的那個會亮起來）。 */
G1.order = function (host, items, opt) {
  host = $(host); opt = opt || {};
  var page = opt.page, list = [], i = 0, right = 0, step = 0, errs = 0, labels = opt.labels || [];
  function begin() {
    var src = typeof items === "function" ? items() : items;
    list = src.map(function (s) { return { src: s, ok: null }; }); i = 0; right = 0;
    draw();
  }
  function draw() {
    var it = list[i], s = it.src, q = s.q || opt.q || T.orderQ;
    step = 0; errs = 0;
    var words = G1.shuffle(s.parts.map(function (t, k) { return { t: t, k: k }; }).concat((s.extra || []).map(function (t) { return { t: t, k: -1 }; })));
    var h = progHTML(list, i);
    if (s.pic) h += '<div class="g1-qpic" data-nozy>' + s.pic + "</div>";
    h += '<div class="g1-qrow"><div class="g1-qt">' + G1.zy(q) + "</div>" + G1.sayBtn(q, "念題目") + "</div>";
    h += '<div class="g1-slots">' + s.parts.map(function (_, k) {
      return '<div class="g1-slot' + (k === 0 ? " cur" : "") + '"><b>？</b>' + (labels[k] ? "<span>" + G1.zy(labels[k]) + "</span>" : "") + "</div>";
    }).join("") + "</div>";
    h += '<div class="g1-pool">' + words.map(function (w) { return '<button type="button" class="g1-word" data-k="' + w.k + '">' + G1.zy(w.t) + "</button>"; }).join("") + "</div>";
    h += '<div class="g1-fb" aria-live="polite"></div><div class="g1-btns g1-cen"><button type="button" class="g1-btn g1-org g1-next g1-hidden">' +
      G1.zy(i < list.length - 1 ? T.next : T.seeResult) + "</button></div>";
    host.innerHTML = h;
    G1.each(host.querySelectorAll(".g1-word"), function (b) { b.addEventListener("click", function () { tap(b); }); });
    host.querySelector(".g1-next").addEventListener("click", function () { i++; if (i < list.length) draw(); else finish(); });
  }
  function tap(b) {
    var it = list[i], s = it.src, k = +b.getAttribute("data-k"), fb = host.querySelector(".g1-fb");
    if (step >= s.parts.length || b.classList.contains("used")) return;
    var slots = host.querySelectorAll(".g1-slot");
    if (k === step) {
      G1.beep(true);
      slots[step].querySelector("b").innerHTML = G1.zy(s.parts[step]);
      slots[step].classList.remove("cur"); slots[step].classList.add("ok");
      b.classList.add("used"); b.classList.remove("g1-glow");
      step++;
      if (step < s.parts.length) { slots[step].classList.add("cur"); G1.fb(fb, ""); G1.say(s.parts[step - 1]); }
      else complete();
    } else {
      errs++; G1.beep(false);
      b.classList.remove("try"); void b.offsetWidth; b.classList.add("try");
      var need = host.querySelector('.g1-word[data-k="' + step + '"]');
      if (need) need.classList.add("g1-glow");
      G1.fb(fb, "try", T.putHere + "「" + s.parts[step] + "」。");
      G1.say("這一格要放，" + G1.plain(s.parts[step]));
    }
  }
  function complete() {
    var it = list[i], s = it.src, sentence = s.parts.join("") + (s.end || "。");
    it.ok = errs === 0;
    G1.each(host.querySelectorAll(".g1-word"), function (b) { b.disabled = true; });
    if (it.ok) { right++; if (page) page.addStars(1, host.querySelector(".g1-slots")); }
    G1.fb(host.querySelector(".g1-fb"), "good", "✅ " + sentence);
    G1.say(sentence);
    host.querySelector(".g1-next").classList.remove("g1-hidden");
  }
  function finish() {
    var bonus = opt.bonus == null ? 1 : opt.bonus;
    if (page) { page.addStars(bonus, host); if (opt.id) page.finish(opt.id, right, list.length); }
    showFinish(host, right, list.length, right + bonus, begin);
    if (opt.onDone) opt.onDone(right, list.length);
  }
  begin();
  return { restart: begin };
};

/* ---------- 8. 國語生字卡 ----------
   G1.charCards({ grid: 元素, card: 元素, pad: 元素, chars: 生字陣列, page: G1.page(…), onChange: function () {} })
   一個生字的寫法：
     { c: "拍", zy: "ㄆㄞ", bs: "手(ㄕㄡˇ)", tot: 8,          ← 字、注音、部首（有注音）、總筆畫
       words: ["拍(ㄆㄞ)打(ㄉㄚˇ)", "節(ㄐㄧㄝˊ)拍(ㄆㄞ)"],   ← 語詞 2～3 個（有注音）
       tip: "小提醒（有注音），可以不寫",
       note: "給大人看的小字，可以不寫" }
   設定裡加 strokeLink: false 可以把卡片下面「筆順資料：教育部」那一行拿掉（頁面上別的地方要有標示才可以拿掉）。
   畫面：上面一排生字按鈕 → 點一個字出現生字卡（字、注音、部首、筆畫、語詞，都可以按了念）→ 下面的描寫板換成這個字。
   紀錄：看過的字記在 marks.seen、寫過的字記在 marks.wrote；每個字第一次寫好得 1 顆星。 */
var STROKE_URL = "https://stroke-order.learningweb.moe.edu.tw/searchW.jsp?WORD=";   /* 和四年級頁面用的一樣；只是連結，不會自動載入 */
G1.charCards = function (cfg) {
  var chars = cfg.chars, page = cfg.page, grid = $(cfg.grid), card = $(cfg.card), cur = chars[0], pad;
  function by(c) { for (var k = 0; k < chars.length; k++) if (chars[k].c === c) return chars[k]; return chars[0]; }
  function drawGrid() {
    grid.innerHTML = chars.map(function (ch) {
      var cls = (page && page.has("seen", ch.c) ? "seen " : "") + (page && page.has("wrote", ch.c) ? "wrote " : "") + (ch.c === cur.c ? "on" : "");
      return '<button type="button" data-c="' + ch.c + '" class="' + cls + '" aria-label="' + ch.c + '">' + G1.zy(ch.c + "(" + ch.zy + ")") + "</button>";
    }).join("");
    G1.each(grid.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { show(by(b.getAttribute("data-c")), true); }); });
  }
  function show(ch, tapped) {
    cur = ch;
    if (tapped) {
      if (page) page.mark("seen", ch.c);
      // 輕聲的字（的、了、們、個）單獨念會被念成本音，改念第一個語詞；也可以在資料裡用 sayAs 指定要念什麼
      G1.say(ch.sayAs || (/^˙/.test(ch.zy || "") && ch.words && ch.words[0] ? ch.words[0] : ch.c));
    }
    var sayAll = ch.c + "。" + ch.words.map(G1.plain).join("，") + "。";
    card.innerHTML = '<div class="g1-cdet"><div class="g1-bigwrap"><div class="g1-bigc" data-nozy>' + ch.c + '</div><div class="g1-bigzy">' + G1.zyCol(ch.zy) + "</div></div>" +
      '<div class="g1-cinfo">' +
      '<div class="g1-row"><span class="g1-lab">' + G1.zy(T.bushou) + "</span><b>" + G1.zy(ch.bs) + "</b></div>" +
      '<div class="g1-row"><span class="g1-lab">' + G1.zy(T.strokes) + "</span><span>" + G1.zy(fill(T.strokesN, { n: ch.tot })) + "</span></div>" +
      '<div class="g1-row"><span class="g1-lab">' + G1.zy(T.words) + '</span><span class="g1-chips">' +
      ch.words.map(function (w) { return '<button type="button" class="g1-chip" data-say="' + G1.esc(G1.plain(w)) + '">' + G1.zy(w) + "</button>"; }).join("") + "</span></div>" +
      '<div class="g1-btns"><button type="button" class="g1-btn g1-org" data-say="' + G1.esc(sayAll) + '">' + G1.zy(T.sayIt) + "</button>" + (cfg.pad ? '<button type="button" class="g1-btn g1-topad">' + G1.zy(T.goWrite) + "</button>" : "") + "</div>" +
      "</div></div>" +
      (ch.tip ? '<div class="g1-tip g1-sayrow"><div>💡 ' + G1.zy(ch.tip) + "</div>" + G1.sayBtn(ch.tip) + "</div>" : "") +
      (ch.note ? '<p class="g1-adult">' + ch.note + "</p>" : "") +
      (cfg.strokeLink === false ? "" : '<p class="g1-adult">筆順資料：<a href="' + STROKE_URL + encodeURIComponent(ch.c) + '" target="_blank" rel="noopener">中華民國教育部《國字標準字體筆順學習網》</a>（按描寫板下面的「看筆順」就會播）</p>');
    var to = card.querySelector(".g1-topad"); if (to) to.addEventListener("click", function () { var b = $(cfg.pad).querySelector(".g1-pad-box") || $(cfg.pad), bar = doc.querySelector(".bdYard") || doc.querySelector(".g1-top"), top = b.getBoundingClientRect().top + root.pageYOffset - (bar ? bar.getBoundingClientRect().bottom : 0) - 12; root.scrollTo({ top: Math.max(0, top), behavior: "smooth" }); });   /* 描寫板在下面，按了就到 */
    if (pad) pad.setChar(ch.c);
    drawGrid();
    if (cfg.onChange) cfg.onChange(ch);
  }
  function wrote(c, api) {
    if (page) page.mark("seen", c);
    var first = page ? page.mark("wrote", c) : false, n = page ? page.count("wrote") : 0, idx = chars.indexOf(by(c));
    if (first && page) {
      page.addStars(1, api.el.querySelector(".g1-pad-done"));
      if (n === chars.length) page.finish("wrote", n, n);
    }
    var all = page && n >= chars.length;
    api.say("good", T.wroteOk + (all ? " " + T.allWrote : ""));
    if (idx < chars.length - 1) {
      var nb = doc.createElement("button");
      nb.type = "button"; nb.className = "g1-btn g1-org g1-padnext"; nb.innerHTML = G1.zy(T.nextChar);
      nb.addEventListener("click", function () { show(chars[idx + 1], true); if (grid.scrollIntoView) grid.scrollIntoView({ block: "start" }); });
      api.fbEl.appendChild(nb);
    }
    drawGrid();
    if (cfg.onChange) cfg.onChange(cur);
  }
  if (cfg.pad) pad = G1.pad(cfg.pad, { char: cur.c, page: page, onDone: wrote });
  /* 一打開就顯示的第一個字：孩子按了卡片上的任何按鈕（念一念、語詞）也算看過 */
  card.addEventListener("click", function (e) {
    if (page && e.target.closest && e.target.closest("button") && page.mark("seen", cur.c)) { drawGrid(); if (cfg.onChange) cfg.onChange(cur); }
  });
  show(cur, false);
  return { show: function (c) { show(by(c), false); }, redraw: function () { show(cur, false); } };
};

/* ---------- 9. 紀錄頁 ----------
   G1.record(元素, page, { acts:  [{ id: "quiz", name: "小(ㄒㄧㄠˇ)測(ㄘㄜˋ)驗(ㄧㄢˋ)" }, …],      ← 活動（page.finish 記的）
                          marks: [{ group: "wrote", name: "寫(ㄒㄧㄝˇ)過(ㄍㄨㄛˋ)的(˙ㄉㄜ)字(ㄗˋ)", total: 9 }], ← 記號（page.mark 記的）
                          onClear: function () {} })   ← 清除以後要重畫什麼
   會畫出：這一頁的星星、一年級全部的星星、每個活動做過幾次、「清除這一頁紀錄」（會先再問一次）。
   回傳的函式可以再呼叫，用來重畫（切到紀錄分頁的時候呼叫一次）。 */
G1.record = function (host, page, cfg) {
  host = $(host); cfg = cfg || {};
  function draw(msg) {
    var d = page.data, h = '<div class="g1-statgrid"><div class="g1-stat"><b>⭐ ' + d.stars + "</b>" + G1.zy(T.pageStars) + '</div><div class="g1-stat"><b>⭐ ' + G1.stars() + "</b>" + G1.zy(T.allStars) + "</div></div>";
    h += '<ul class="g1-reclist">';
    (cfg.marks || []).forEach(function (m) {
      var n = page.count(m.group);
      h += "<li><span>" + (n >= m.total ? "✅" : "⬜") + '</span><span class="g1-recname">' + G1.zy(m.name) + '</span><span class="g1-recval">' + n + " / " + m.total + "</span></li>";
    });
    (cfg.acts || []).forEach(function (a) {
      var r = d.acts[a.id];
      h += "<li><span>" + (r ? "✅" : "⬜") + '</span><span class="g1-recname">' + G1.zy(a.name) + '</span><span class="g1-recval">' +
        (r ? G1.zy(fill(T.timesN, { n: r.n })) + (r.total ? "　" + G1.zy(fill(T.bestN, { r: r.best })) : "") : G1.zy(T.notYet)) + "</span></li>";
    });
    h += '</ul><div class="g1-btns"><button type="button" class="g1-btn g1-gray g1-rec-clear">' + G1.zy(T.clearPage) + "</button></div>" +
      '<div class="g1-confirm g1-hidden"><div>' + G1.zy(T.clearAsk) + '</div><div class="g1-btns"><button type="button" class="g1-btn g1-pink g1-rec-yes">' + G1.zy(T.clearYes) +
      '</button><button type="button" class="g1-btn g1-rec-no">' + G1.zy(T.clearNo) + "</button></div></div>" +
      '<div class="g1-fb' + (msg ? " show info" : "") + '">' + (msg ? '<div class="g1-fbt">' + G1.zy(msg) + "</div>" : "") + "</div>";
    host.innerHTML = h;
    var box = host.querySelector(".g1-confirm");
    host.querySelector(".g1-rec-clear").addEventListener("click", function () { box.classList.remove("g1-hidden"); });
    host.querySelector(".g1-rec-no").addEventListener("click", function () { box.classList.add("g1-hidden"); });
    host.querySelector(".g1-rec-yes").addEventListener("click", function () {
      page.clear();
      if (cfg.onClear) cfg.onClear();
      draw(T.cleared);
    });
  }
  draw();
  return function () { draw(); };
};

/* ---------- 10. 檢查工具 ----------
   G1.missing() 回傳畫面上「沒有注音的國字」清單（陣列）。做新的一頁時，在瀏覽器主控台打 G1.missing() 檢查，要是空的才對。
   不檢查的地方：.g1-adult（給大人看的小字）、有 data-nozy 的元素（例如描寫板的範字、聽音選字的選項）。 */
G1.missing = function (rootEl) {
  rootEl = rootEl || doc.body;
  var out = [], walker = doc.createTreeWalker(rootEl, 4, null, false), n;
  while ((n = walker.nextNode())) {
    var t = n.nodeValue, p = n.parentNode;
    if (!RE_HAN.test(t) || !p || !p.closest) continue;
    if (p.closest("script,style,noscript,title,.g1-zy,.g1-adult,[data-nozy]")) continue;
    if (p.classList.contains("g1-zh")) continue;
    out.push(t.trim());
  }
  return out;
};

/* ---------- 開機：轉注音、顯示星星、接上 🔊 ---------- */
function init() {
  if (!doc.body) return;
  G1.zyAll(doc.body);                 /* 可以重複做：已經轉好的不會再轉 */
  doc.documentElement.classList.add("g1-ready");
  G1.showStars();
  if (init.done) return;
  init.done = true;
  doc.addEventListener("click", onSayClick);
  /* 有些瀏覽器的聲音清單是晚一點才載好的，先叫一次讓它開始準備 */
  try { if (G1.canSpeak()) root.speechSynthesis.getVoices(); } catch (e) {}
  /* 別的分頁（例如同一台平板開兩個視窗）改了紀錄，這邊的星星也跟著更新 */
  root.addEventListener("storage", function (e) { if (!e.key || e.key.indexOf(PREFIX) === 0) G1.showStars(); });
  /* 離開頁面就不要再念了 */
  root.addEventListener("pagehide", G1.stop);
}
if (doc) {
  if (doc.body) init();
  doc.addEventListener("DOMContentLoaded", init);
}
})(typeof window !== "undefined" ? window : this);
