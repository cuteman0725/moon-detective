/* =====================================================================
   每天發下來的考卷種類不一樣（外掛，樣子在 kinds.css）
     國語  mix 小月考、gai 抓錯字卷、listen 聽寫卷、book 生字簿、quiz 小考卷；數學  mix 小月考、col 直式卷、word 應用題卷、quiz 小考卷
     第一張（還沒有寫過這一科）一定是「小月考」：每題 10 分、10 題，15 分鐘內寫得完
             國語：看注音寫國字 4、改錯字 2、造詞 1、讀短文 3；數學：直式 4、選擇 4、應用題 2。寫完才接著輪抓錯字卷、直式卷……，輪完一圈又回到小月考
             sec＝成績表上按「只練這一大題」發的那一張（mix.js），不算在輪流裡。自然、社會平常是 quiz，也可以自己選 big 大考卷（23 題）
     一科一科照順序輪（不是抽的）：接在這一科上一次寫的那一種後面。每寫完 6 張，發一次 big 大考卷（兩張 A4、20 題左右，可以分好幾天寫）
     首頁的科目按鈕上看得到今天是哪一種；自然、社會旁邊那一格可以自己換一種（picker），也看得到大考卷蓋了幾格

   寫的時候每一種怎麼玩（一題 10 分左右，錯一格最多扣 10 分左右）
     gai     頭目抄了一張作文紙。點錯字＝用紅筆圈起來，拉一條線到旁邊的格子，寫上對的字。圈對、字寫錯：給一半的分數
             紅筆是孩子的；老師不拿筆，用蓋章（stamp）：大拇指＝改對了、眼睛＝圈對了、放大鏡＝再找找、星星＝救回來
     listen  頭目拿大聲公念，寫好一題自動念下一題。大聲公一直都在，可以重念。按「給我注音」「給我選項」不扣分，這一題算「看過提示」（每日複習只當作再確認一次）
             這台平板沒有中文聲音、聲音關著：不會輪到聽寫卷。寫到一半才沒聲音：注音大大印在格子旁邊，一直留著（x.nov）
     book    生字簿：一行一個字，左邊睡著一個字，用蓋板蓋著。先自己寫：寫對了，蓋板掀開，他自己醒來跟你擊掌，不用描
             想不起來，點一下蓋板：看一眼、描一次（一筆一筆把他叫醒），開始自己寫就又蓋起來。這一題算「看過提示」
             看得出寫成別的字、少一筆多一筆：蓋板輕輕問一句「好像不太一樣」，不說哪裡錯；看不清楚就不說。沒寫完也可以交卷
             每日複習裡已經很熟的（盒子 4 以上）、寫過而且從來沒錯過的：蓋板是紫色的「直接挑戰」。自己寫的時候，頭目會從蓋板旁邊偷看，筆一碰到就縮回去
             寫對的字，交卷以後和上次的筆跡疊在一起看，說一句算出來的話（tell）
     col     方格紙，每題都要寫直式（沒寫扣一半，補寫就拿回來）；答案錯、有寫直式只扣 10 分；橫橫的一筆會自動變成用尺畫的線
     word    4 題（昨天寫錯的要加進來時是 3 題），多一塊畫圖區（不計分）；畫好的圖會睜開眼睛，最後跟著巨人一起撞頭目
     big     有封面、分兩頁；寫完有獎狀，隊長在上面蓋章，之後在「隊員名冊」可以再看
   最後打飛頭目以前的那一下（KO），每一種都不一樣。

   出題只用 Paper.build、Paper.item：先用 build 選出是哪幾張卡，再把清單（卡片 id、題型、分數）存起來，用同一個種子重新出題。
   所以寫到一半、隔天再打開，考卷還是同一張。昨天寫錯的卡，如果這一種考卷沒有那個題型，會在最後多一大題。

   別的檔案可以用：
     Kinds.label(hist 的一筆)      那一張叫什麼（抓錯字卷、國語小考卷、數學第二次大考……）
     Kinds.still(hist 的一筆, doc, 考卷)   以前的考卷要照當天那一種印：回傳 { sheet: 給 Sheet.make 的樣子, done(sh, 睡著的題目) }（folder.js 用）
     Kinds.of(科目) 今天是哪一種　Kinds.more() 再寫幾張有大考　Kinds.pick(科目, 種類)　Kinds.hear() 現在能不能念

   存在 paperV1：
     kinds.pick   自己換的 { d 哪天, s 科目, k 哪一種, n 今天第幾張 }　kinds.v 這台上次會不會念中文　kinds.sq 首頁蓋到第幾格
     kinds.at     上一次大考是寫完第幾張的時候　kinds.no 考過幾次大考　kinds.big 寫到一半的大考卷（和 draft 一樣的格式）
     kinds.cert[] 獎狀 { no 第幾次, d 哪天, s 科目, n 幾題, a 分數, b 訂正以後, ink 最漂亮的字 }
     draft.k、draft.l、draft.x   哪一種、題目清單 [{ t 題型, w, c, p, i: [[卡片 id, 幾分, 1＝直接挑戰]] }]、自己的東西
       x = { hint 看過提示的題目, nov 聽不到聲音, tr 描的字 { k 筆跡, l 哪幾筆亮了, on 描到醒了 }, pk 生字簿翻開看過的那幾行, draw 畫的圖 }
     hist[].k 那一張是哪一種　hist[].bn 第幾次大考　papers[] 多了 tr 描的字、dr 畫的圖
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, P = Paper, F = FX, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', SKIN = '#fff8e6', CN = '一二三四五六七八九十'.split('');
  var K = G.store.kinds = G.store.kinds || { at: G.store.hist.length, no: 0, cert: [] }, EVERY = 6;
  var TURN = { cn: ['mix', 'gai', 'listen', 'book', 'quiz'], ma: ['mix', 'col', 'word', 'quiz'], na: ['quiz'], so: ['quiz'] }; /* 小月考放第一個；自然、社會也可以選大考卷 */
  var INFO = {
    gai: { n: '抓錯字卷', d: '頭目抄錯好多字' }, listen: { n: '聽寫卷', d: '頭目拿大聲公念' }, book: { n: '生字簿', d: '把睡著的字叫醒' }, quiz: { n: '小考卷', d: '每種題目都有' },
    col: { n: '直式卷', d: '方格紙，還有尺' }, word: { n: '應用題卷', d: '題目少，先畫圖' }, big: { n: '大考卷', d: '寫完有獎狀' }, mix: { n: '小月考', d: '像月考，短短的' }, sec: { n: '練一大題', d: '只練這一種' }
  };
  function plain(h) { return P.plain(h).replace(/&nbsp;/g, ' '); }
  function kind() { return G.cur && G.cur.kind; }
  function boss() { return G.boss(G.today); }
  function nth(n) { return '第' + (CN[n - 1] || n) + '次大考'; }
  function pt(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

  /* ---------- 小圖：每一種考卷縮小的樣子、大聲公、尺 ---------- */
  function page(bg, h) { return '<svg viewBox="-3 -3 90 110" aria-hidden="true">' + pt('M2 2H82V102H2Z', bg, 5) + h + '</svg>'; }
  function lines(y0, y1, st, c, x0, x1) { var d = ''; for (var y = y0; y <= y1; y += st) d += 'M' + (x0 || 12) + ' ' + y + 'H' + (x1 || 72); return pt(d, 0, 3, c); }
  var HORN = '<svg viewBox="-2 0 118 84" aria-hidden="true">' + pt('M24 50l7 27h15l-6 -25', '#c9382c', 5) + pt('M6 31H32L78 8V74L32 52H6Z', '#ffd23e', 5) + '<ellipse cx="78" cy="41" rx="9" ry="33" fill="#f0532d" stroke="' + INK + '" stroke-width="5"/><g class="wv">' + pt('M95 27q9 14 0 28', 0, 5) + pt('M106 18q14 23 0 46', 0, 5) + '</g></svg>';
  var RULER = '<svg viewBox="0 0 300 44" aria-hidden="true">' + pt('M4 4H296V40H4Z', '#ffe48a', 5) + (function () { var d = ''; for (var i = 1; i < 24; i++) d += 'M' + (i * 12 + 4) + ' 6v' + (i % 5 ? 9 : 17); return pt(d, 0, 3); })() + '</svg>';
  var BL = '<svg class="bl" viewBox="0 0 100 24" aria-hidden="true"><ellipse cx="17" cy="12" rx="13" ry="9" fill="#ff2020"/><ellipse cx="83" cy="12" rx="13" ry="9" fill="#ff2020"/></svg>'; // 臉紅
  var MINI = {
    mix: function () { return page('#fffdf7', lines(14, 14, 9, INK, 26, 58) + pt('M12 26h13v13h-13ZM30 26h13v13h-13ZM48 26h13v13h-13Z', '#fff', 2.5) + lines(50, 50, 9, '#b9b2a3') + '<g font-family="PaperKai,serif" font-size="17" font-weight="700" fill="' + INK + '"><text x="12" y="73">①</text><text x="40" y="73">②</text></g>' + lines(84, 93, 9, '#b9b2a3')); }, sec: function () { return MINI.quiz(); },
    quiz: function () { return page('#fffdf7', lines(16, 16, 9, INK, 10, 46) + pt('M56 9H75V24H56Z', '#fff', 2.5) + lines(34, 34, 9, '#b9b2a3') + pt('M12 42h15v15h-15ZM33 42h15v15h-15ZM54 42h15v15h-15Z', '#fff', 2.5) + lines(68, 92, 12, '#b9b2a3')); },
    gai: function () { var d = '', i; for (i = 0; i < 6; i++) d += 'M10 ' + (22 + i * 13) + 'H74'; for (i = 0; i < 6; i++) d += 'M' + (10 + i * 12.8) + ' 22V87'; return page('#f8fff4', lines(12, 12, 9, INK, 26, 58) + pt(d, 0, 1.8, '#7dbd90') + pt('M38 44c-10 -3 -16 3 -14 9c2 8 18 8 20 0c1 -6 -4 -10 -11 -8', 0, 3.6, '#d92b2b') + pt('M46 56q12 14 14 20M56 78l6 6l12 -16', 0, 3.6, '#d92b2b')); },
    listen: function () { return page('#fff7dc', '<g transform="translate(13 8) scale(.52)">' + pt('M6 31H32L78 8V74L32 52H6Z', '#ffd23e', 7) + pt('M95 27q9 14 0 28M106 18q14 23 0 46', 0, 7) + '</g>' + pt('M12 58h17v17h-17ZM34 58h17v17h-17ZM56 58h17v17h-17ZM12 80h17v14h-17ZM34 80h17v14h-17Z', '#fff', 2.5)); },
    book: function () { return '<svg viewBox="-3 -3 90 110" aria-hidden="true">' + pt('M2 2H82V102H2Z', '#35b8a0', 5) + pt('M2 2H14V102H2Z', '#12705d', 5) + pt('M24 16H72V56H24Z', '#fff', 3.5) + '<text x="48" y="43" font-size="21" text-anchor="middle" font-family="PaperKai,serif" font-weight="700" fill="' + INK + '">生字</text>' + pt('M28 72H70M28 86H70', 0, 3, '#d0f8ed') + '</svg>'; },
    col: function () { var d = '', i; for (i = 0; i < 8; i++) d += 'M4 ' + (12 + i * 12) + 'H80M' + (4 + i * 11) + ' 4V100'; return page('#fbfeff', pt(d, 0, 1.2, '#a9d3ea') + '<g font-family="PaperKai,serif" font-size="25" font-weight="700" fill="' + INK + '"><text x="36" y="36">38</text><text x="16" y="60">×</text><text x="50" y="60">6</text><text x="24" y="92">228</text></g>' + pt('M12 67H74', 0, 4)); },
    word: function () { return page('#fffdf7', lines(15, 25, 10, '#b9b2a3') + pt('M11 34H73V72H11Z', '#fff', 2.5) + '<circle cx="28" cy="55" r="9" fill="#ff7f6a" stroke="' + INK + '" stroke-width="3"/><circle cx="50" cy="55" r="9" fill="#ff7f6a" stroke="' + INK + '" stroke-width="3"/>' + pt('M28 46l3 -6M50 46l3 -6', 0, 3) + '<text x="11" y="94" font-size="18" font-family="PaperKai,serif" font-weight="700" fill="' + INK + '">答：</text>' + pt('M48 94H73', 0, 3)); },
    big: function () { return '<svg viewBox="-3 -3 90 110" aria-hidden="true">' + pt('M12 8H84V104H12Z', '#efe6cf', 5) + pt('M2 2H72V96H2Z', '#fffdf7', 5) + lines(14, 14, 9, INK, 12, 62) + '<g transform="rotate(-9 38 52)">' + pt('M14 32H62V72H14Z', '#fff', 4, '#d92b2b') + '<text x="38" y="60" font-size="22" text-anchor="middle" font-family="PaperKai,serif" font-weight="700" fill="#d92b2b">大考</text></g>' + lines(84, 84, 9, '#b9b2a3', 12, 62) + '</svg>'; }
  };

  /* ---------- 這台平板會不會念中文 ----------
     can：null 還在等（有的平板，聲音清單要等一下才列得出來）、true 會、false 不會。晚一點才列出來也算（voiceschanged） */
  var can = null, asked = [];
  function voices() { try { return speechSynthesis.getVoices().filter(function (v) { return /^(zh|cmn)/i.test(v.lang) && !/hk|yue/i.test(v.lang); }); } catch (e) { return []; } }
  function know(v) { if (can === v) return; can = v; K.v = v; asked.splice(0).forEach(function (f) { f(v); }); fresh(); }
  function look() { if (voices().length) know(true); }
  function hear() { return !F.mute() && (can === null ? K.v === true : can); } // 還不知道的時候，照上次在這台的結果
  function canHear(f) { if (F.mute()) f(false); else if (can === null) asked.push(f); else f(can); }
  if (!window.speechSynthesis) can = false; else {
    try { speechSynthesis.addEventListener('voiceschanged', look); } catch (e) { speechSynthesis.onvoiceschanged = look; }
    (function wait(n) { look(); if (can) return; if (n > 15) return know(false); setTimeout(function () { wait(n + 1); }, 250); })(0);
  }
  if ($('#snd')) $('#snd').addEventListener('click', function () { setTimeout(function () { fresh(); if (kind() === 'listen' && G.phase === 'write' && G.sh.sound) G.sh.sound(); }, 0); }); // 右上角的聲音開關

  /* ---------- 今天是哪一種 ---------- */
  function today(s) { return G.store.hist.filter(function (h) { return h.d === G.today && h.s === s; }).length; }
  function more() { return Math.max(0, EVERY - G.store.hist.slice(K.at).filter(function (h) { return !h.lz; }).length); } // 再寫幾張就有大考
  /* 輪流：接在這一科上一次寫的那一種後面。聽寫卷要念得出來才輪得到，不然直接換下一種 */
  function turn(s) {
    var l = TURN[s], h = G.store.hist, n = -1, i; for (i = h.length - 1; i >= 0 && n < 0; i--) if (h[i].s === s) n = l.indexOf(h[i].k); /* 練一大題、自己出的不在表裡，就再往前找 */ if (l.length < 2) return l[0];
    var w = window.Spice && Spice.kind(s); if (w && l.indexOf(w) >= 0 && l.indexOf(w) !== n && (w !== 'listen' || hear())) return w; /* 今天想發的那一種先（spice.js 的表），上一張剛寫過就照輪流 */
    for (i = 0; i < l.length; i++) { n = (n + 1) % l.length; if (l[n] !== 'listen' || hear()) return l[n]; } return l[0];
  }
  function kindOf(s) { if (!TURN[s]) return null; var p = K.pick; if (p && p.d === G.today && p.s === s && p.n === today(s)) return p.k; if (K.big) return K.big.s === s ? 'big' : turn(s); return more() || TURN[s].length < 2 /* 自然、社會的大考卷要自己選 */ ? turn(s) : 'big'; }
  function name(k) { return k === 'big' ? nth(K.no + 1) : INFO[k].n; }
  /* 以前寫的那一張叫什麼 */
  function label(h) {
    var s = P.SUBJ[h.s], n = h.bn, c; if (h.k === 'mix') return s + '小月考'; if (h.k !== 'big') return h.k && h.k !== 'quiz' && INFO[h.k] ? INFO[h.k].n : s + '小考卷';
    if (!n) { c = K.cert.filter(function (x) { return x.d === h.d && x.s === h.s; }).pop(); n = c && c.no; } return s + (n ? nth(n) : '大考');
  }

  /* ---------- 出題 ---------- */
  function plan(k, s, o) {
    var l = { gai: [{ type: 'gai', n: 10, pts: 10 }], listen: [{ type: 'zi', n: 7, pts: 10 }, { type: 'tian', n: 3, pts: 10 }], book: [{ type: 'zi', n: 10, pts: 10 }], col: [{ type: 'num', n: 6, pts: 10, word: false, calc: 'v' }, { type: 'sel', n: 4, pts: 10 }], word: [{ type: 'num', n: 4, pts: 25, word: true }], /* 一題不超過 10 分（應用題卷 4 題例外） */
      mix: s === 'cn' ? [{ type: 'zi', n: 4, pts: 10 }, { type: 'gai', n: 2, pts: 10 }] : [{ type: 'num', n: 4, pts: 10, word: false, calc: 'v' }, { type: 'sel', n: 4, pts: 10 }, { type: 'num', n: 2, pts: 10, word: true }], sec: k === 'sec' && Mix.plan(),
      big: s === 'cn' ? [{ type: 'zi', n: 8, pts: 4 }, { type: 'yin', n: 3, pts: 4 }, { type: 'gai', n: 5, pts: 6 }, { type: 'tian', n: 4, pts: 6 }] : s !== 'ma' ? [{ type: 'fill', n: 8, pts: 5 }, { type: 'sel', n: 15, pts: 4 }] /* 自然、社會 23 題 */ : [{ type: 'num', n: 8, pts: 5, word: false }, { type: 'num', n: 4, pts: 9, word: true }, { type: 'sel', n: 6, pts: 4 }] }[k], ex = {}, m = 0, z, must = [];
    if (!l) return o.plan; // 小考卷：和原來一樣
    // 昨天寫錯的：這一種沒有那個題型，就在最後多一大題，讓睡著的隊員今天就能叫醒。前面的題目少幾題，整張還是差不多長
    // 一張最多加 4 題：考壞的隔天，考卷不能變長。其他的繼續睡，下一張再叫
    if (k === 'sec') { l.must = o.first.map(function (f) { return f.id; }); return l; } /* 只練這一種，不加別的 */
    o.first.forEach(function (f) {
      var t = f.as, it = t === 'num' && P.item(G.bankCard(f.id), 'num'), key = t; if (it) key += it.word ? 'w' : it.calc ? 'c' : 'x'; if (l.some(function (p) { return p.type === t && (!it || (p.word === undefined || p.word === !!it.word) && (p.calc === undefined || fits(it, p.calc))); })) { must.push(f.id); return; } if (m > (k === 'word' ? 1 /* 應用題一題要寫比較久：最多加 2 題 */ : 3)) return;
      if (!ex[key]) { ex[key] = { type: t, n: 0, pts: 9, x: 1 }; if (it) { ex[key].word = !!it.word; if (!it.word) ex[key].calc = k === 'col' && !!it.calc && !fits(it, 'v') || !!it.calc; } } if (ex[key].n < 3) { ex[key].n++; m++; must.push(f.id); }
    });
    if (m && k !== 'big' && k !== 'word') { z = l[0]; z.n -= k === 'book' ? Math.min(2, Math.ceil(m / 2)) : Math.min(k === 'col' || k === 'mix' ? 2 : 3, m); if (k === 'book' || k === 'col' || k === 'mix') z.pts = Math.min(10, Math.floor((100 - m * 9 - l.slice(1).reduce(function (a, p) { return a + p.n * p.pts; }, 0)) / z.n)); }
    if (m && k === 'word') { l[0].n = 3; l[0].pts = Math.floor((100 - m * 9) / 3); } // 有加的時候應用題 3 題，整張最多 5 題
    l = l.concat(Object.keys(ex).map(function (x) { return ex[x]; })); l.must = must; return l;
  }
  /* 排一張：多加的大題先挑（主要的題目就不會印到要考的字），再排回後面。一定要考的還是少了，就換個種子再排（app.js 本來就會，這裡也要） */
  function lay(k, o, pl, seed) {
    var ex = (pl || []).filter(function (p) { return p.x; }), own = (pl || []).filter(function (p) { return !p.x; }), must = pl && pl.must || o.first.map(function (f) { return f.id; }), first = k === 'book' ? pickBook(o, pl[0].n) : o.first, best, b, p, ord, z, n, l, j;
    for (z = 0; z < 9 && b !== 0; z++) {
      ord = ex.length && z % 2 === 0 ? ex.concat(own) : pl; P.first = first; p = P.build(o.st, o.s, ord, o.today, seed + 7919 * z); P.first = null;
      n = must.filter(function (id) { return !p.items.some(function (x) { return x.id === id; }); }).length; if (!best || n < b) { best = p; best.ord = ord; b = n; }
    }
    if (best.ord !== pl) { // 先挑的大題排回後面。自己的大題在最後面，從後面往前認（看題型，不看配分，P.build 可能會改配分）
      l = best.secs; j = l.length; for (z = own.length - 1; z >= 0 && j; z--) if (mine(own[z], l[j - 1])) j--;
      even(l.slice(j), l.slice(0, j)); best.secs = l.slice(j).concat(l.slice(0, j));
    }
    return best;
  }
  function mine(p, s) { return p.type === s.type && p.word === s.word && (p.calc !== 'v' || s.items.every(function (it) { return window.Vert && Vert.parse(it); })); }
  /* 湊 100 分差的那幾分，P.build 是從最後一題開始補的；換了順序，就搬給多加的題目，一題最多 1 分，自己的大題才會每題一樣多 */
  function even(own, ex) {
    var l = [].concat.apply([], ex.map(function (s) { return s.items; })); own.forEach(function (s) { var a = s.items[0].pts; s.items.forEach(function (x) { var d = x.pts - a, y; if (Math.abs(d) === 1 && l.length && l[l.length - 1].pts + d > 0) { y = l.pop(); y.pts += d; x.pts = a; } }); });
  }
  function fits(it, c) { return c === undefined || (c === 'v' ? one(it) : !!it.calc === c); }
  function one(it) { var v = window.Vert && Vert.parse(it); return !!v && !(v.op === '÷' && +v.a < +v.b); } // 'v'＝一定可以寫成一個直式的
  /* 生字簿要練哪幾個字：昨天寫錯的、最不熟的先來；很熟、又輪到要複習的，放一兩個（直接挑戰） */
  function pickBook(o, n) {
    var C = o.st.cards, w = o.first.filter(function (x) { return x.as === 'zi'; }), id = w.map(function (x) { return x.id; }), all = Object.keys(C).filter(function (i) { var c = G.bankCard(i); return c && c.type === 'write' && c.s === 'cn' && id.indexOf(i) < 0; }), hot, weak;
    hot = all.filter(function (i) { return C[i].b >= 4 && C[i].due <= o.today; }).sort(function (a, b) { return C[a].due - C[b].due || C[a].last - C[b].last; }).slice(0, 2);
    weak = all.filter(function (i) { return hot.indexOf(i) < 0; }).sort(function (a, b) { var x = C[a], y = C[b]; return (x.due > o.today) - (y.due > o.today) || x.b - y.b || (y.ng || 0) - (x.ng || 0) || x.last - y.last; }).slice(0, 14);
    function as(i) { return { id: i, as: 'zi' }; } var k = Math.max(0, n - w.length - hot.length); if (w.length > n - 1) hot = [];
    return w.concat(weak.slice(0, k).map(as), hot.map(as), weak.slice(k).map(as), o.first.filter(function (x) { return x.as !== 'zi'; }));
  }
  function seeded(seed, f) { var r0 = Math.random, s = seed >>> 0; Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = r0; } }
  /* 清單 → 考卷。同一個種子出來的數字、選項順序都一樣 */
  function rebuild(s, k, list, seed) {
    var all = [], secs = list.map(function (sec, si) {
      var items = sec.i.map(function (x, n) { var c = G.bankCard(x[0]), it = null, z; for (z = 0; c && z < 40; z++) { it = seeded(seed + si * 977 + n * 131 + z * 7, function () { return P.item(c, sec.t, x[3] /* 第幾句 */); }); if (it && it.type === sec.t && (sec.t !== 'num' || !!it.word === !!sec.w && fits(it, sec.c))) break; it = null; } if (it) { it.pts = x[1]; if (k === 'book' && !si) { it.go = !!x[2]; it.boxes = it.boxes.slice(0, 1); } all.push(it); /* 生字簿：「鬧哄哄」也只寫一格 */ } return it; }).filter(Boolean);
      return dress(k, { type: sec.t, items: items, pts: sec.p, word: sec.w, bank: list[0].z && Mix.tidy(items, seed), /* 選項的順序、填充的語詞框，再打開都一樣 */ calc: sec.c }, si, si > 0 && sec.t === 'num' && !sec.w && list.slice(0, si).some(function (y) { return y.t === 'num' && !y.w; }) /* 前面已經有一大題計算了 */);
    }).filter(function (x) { return x.items.length; });
    if (list[0] && list[0].z) Mix.spread(all, seed); /* 答案的號碼平均打散。以前寫到一半的沒有 z，照原來的順序 */
    return { s: s, secs: secs, items: all, total: 100, seed: seed };
  }
  function dress(k, sec, si, dup) { var h = HEAD[k] && HEAD[k](sec) || k !== 'mine' && sec.type === 'num' && !sec.word && sec.items.some(function (x) { return x.calc && Vert.parse(x); }) && ['算算看', '算出答案，寫在格子裡。有框框的要寫直式（沒寫，扣一半）。']; if (dup) h = ['再算一次', '上次寫錯的，再算一次' + (h ? '。有框框的要寫直式（沒寫，扣一半）。' : '，答案寫在格子裡。')]; if (h) sec.head = h; if (k === 'book' && !si) sec.flat = true; return sec; } // 大題的標題。生字簿不要排成直的
  var HEAD = {
    gai: function (s) { return s.type === 'gai' && ['抓錯字', '把錯字圈起來，旁邊寫上對的字。圈對就有一半的分數。']; }, listen: function (s) { return s.type === 'zi' ? ['聽寫語詞', '聽他念，把空格的字寫出來。'] : s.type === 'tian' && ['聽寫句子', '聽完一整句，寫出少掉的字。']; },
    book: function (s) { return s.type === 'zi' && ['一行一個字', '先自己寫。想不起來，點開來描一次，再自己寫。']; }, col: function (s) { return s.type === 'num' && !s.word && s.items.every(function (x) { return x.calc; }) && ['直式計算', '在框框裡寫直式（沒寫直式，扣一半）。']; }
  };
  /* app.js 要開始寫一張考卷的時候叫的 */
  G.paper = function (o) {
    if (!TURN[o.s]) return null; var h = o.half, k = h ? h.k : kindOf(o.s), seed, list, pl, pp, C = o.st.cards; if (h && !h.l) return null; // 以前寫到一半的考卷：照原來的方法還原
    if (!h && k === 'big' && K.big && K.big.s === o.s) h = K.big; seed = h ? h.seed : o.seed; list = h && h.l;
    if (!list) {
      if (k === 'sec') o = Object.assign({}, o, { first: Mix.first() }); if (window.Read) Read.deal(k, o); /* 國語小考卷、大考卷多一兩個新大題（短文、造詞……），原來的少幾題 */ pl = plan(k, o.s, o); if (window.Read) pl = Read.trim(pl); pp = window.Read ? Read.hush(function () { return lay(k, o, pl, seed); }) /* 短文裡印著的字不考 */ : lay(k, o, pl, seed); seed = pp.seed;
      list = pp.secs.map(function (s) { return { t: s.type, w: s.word, p: s.pts, i: s.items.map(function (x) { return [x.id, x.pts]; }) }; });
      if (k === 'col' || k === 'mix' || k === 'sec' && Mix.plan()[0].calc) pp.secs.forEach(function (s, i) { if (s.type === 'num' && !s.word) list[i].c = !i && s.items.every(function (x) { return fits(x, 'v'); }) ? 'v' : !!s.items[0].calc; });
      if (k === 'book' && list[0].t === 'zi') list[0].i = mix(list[0].i, function (x) { var c = C[x[0]]; return c && (c.b >= 4 || c.ok > 0 && !c.ng) && !o.first.some(function (f) { return f.id === x[0]; }); });
    }
    if (window.Lines && o.s === 'cn') Lines.pin(list, o.st, !!h); /* 這張考卷用哪一句，記在清單裡，隔天再開也一樣 */
if (!h && window.Read) Read.fit(list); /* 分數重新分，全部加起來還是 100 */ if (!h && list[0]) list[0].z = 1;
    var n = name(k), sj = P.SUBJ[o.s];
    return { k: k, seed: seed, list: list, half: h, title: k === 'big' || k === 'mix' ? sj + n : k === 'sec' ? Mix.name() : n, paper: rebuild(o.s, k, list, seed), sheet: Object.assign({ cls: 'k-' + k }, SHEET[k] ? SHEET[k](sj, n) : {}) };
  };
  /* 直接挑戰的字插在中間（第 3 個、最後一個），不要兩個連在一起 */
  function mix(l, hot) { var a = l.filter(function (x) { return !hot(x); }), b = l.filter(hot), o = []; if (!a.length) return b.map(function (x) { return [x[0], x[1], 1]; }); a.forEach(function (x, i) { o.push(x); if (i % 2 && b.length) { x = b.shift(); o.push([x[0], x[1], 1]); } }); return o.concat(b.map(function (x) { return [x[0], x[1], 1]; })); }

  /* ---------- 每一種考卷長什麼樣子 ---------- */
  var ASIDE = ['抄得真好！', '這句最美！', '不用檢查啦！', '手好痠喔。', '我抄了三遍。', '好餓喔……', '完美！', '老師會哭吧？'];
  function nb() { return [].map.call(arguments, function (t) { return '<span class="kdNb">' + t + '</span>'; }).join(''); } // 要換行就整句換
  var SHEET = {
    quiz: function () { return {}; },
    mix: function (sj) { return { cls: 'k-quiz k-mix', title: '四年級' + sj + '小月考', sub: '和月考一樣，每一種都有。' }; }, sec: function (sj) { return { cls: 'k-quiz k-sec', title: Mix.name() || sj + '練一大題', sub: Mix.sub() }; },
    gai: function () { return { title: '我最愛的句子', sub: '四年怪班　' + boss().n, html: function (it, no, sec) {
      if (it.type !== 'gai') return ''; var ban = sec.items.map(function (x) { return x.ans + x.wrong; }).join(''), as = ASIDE.filter(function (t) { return !t.split('').some(function (c) { return ban.indexOf(c) >= 0; }); }), t = as.length ? as[(no - 1) % as.length] : '';
      return '<span class="no">' + no + '</span><span class="ms">' + it.parts.map(function (c, i) { return '<button type="button" class="ch gc" data-g="' + i + '" style="--n:' + c.length + ';--r:' + ((c.charCodeAt(0) + i * 5) % 9 - 4) + 'deg">' + c + '</button>'; }).join('') + '<span class="ch pu">。</span><em>' + t + '</em></span><span class="row fixRow"><span class="box han" data-b="0"></span></span><svg class="ldl" aria-hidden="true"></svg>';
    } }; },
    listen: function (sj) { return { title: '四年級' + sj + '聽寫', sub: nb('豎起耳朵！', '沒聽清楚，再按一次大聲公。'), html: function (it, no) {
      var horn = '<button type="button" class="hear" aria-label="再聽一次">' + HORN + '</button>', give = function (t) { return '<button type="button" class="zyb"><b>' + t + '</b><i>看過提示</i></button>'; };
      if (it.type === 'zi') return P.html(it, no).replace('<span class="col">', horn + '<span class="col">') + give('給我注音');
      if (it.type === 'tian') return P.html(it, no).replace(/空格是哪一個字？?/, '').replace('<span class="txt">', horn + '<span class="txt">') + give('給我選項'); return '';
    } }; },
    /* 生字簿的一行：語詞、注音、上次寫的 ／ 描的格子（一開始蓋著）、中間（重播筆順、頭目偷看、擊掌）、自己寫的格子 */
    book: function () { return { title: '生字簿', sub: nb('先自己寫，', '寫對他就自己醒來'), html: function (it, no) {
      if (it.type !== 'zi') return ''; return '<span class="kdLb"><span class="no">' + no + '</span>' + it.text.split('').map(function (c) { return c === it.c ? '<u></u>' : c; }).join('') + '<small>（' + it.zy + '）</small></span><span class="kdBk kdOn' + (it.go ? ' kdGo' : '') + '"><span class="kdTr"><i class="kdGl">' + it.c + '</i></span><span class="kdGp"><button type="button" class="kdRe">筆順</button></span>' + it.boxes.map(function (b, i) { return '<span class="box han" data-b="' + i + '"></span>'; }).join('')
        + '<button type="button" class="kdCv">' + (it.go ? '<b>直接挑戰</b><small>他跟你很熟，<br>一定會！</small>' : '<b>先自己寫</b><small>想不起來？<br>點一下看</small>') + '<i class="kdZz">z<u>Z</u></i>' + '</button></span>';
    } }; },
    col: function (sj) { return { title: '四年級' + sj + '直式練習', sub: '線要直，位值要對齊。橫線不用怕歪，尺會幫你！' }; },
    word: function (sj) { return { title: '四年級' + sj + '應用題', sub: '看不懂的時候，先畫圖！', html: function (it, no) { return it.word ? P.html(it, no).replace('<span class="work"', '<span class="draw"><em>畫圖區（不計分，隨便畫）</em></span><span class="work"') : ''; } }; },
    big: function (sj, n) { return { title: '四年級' + sj + n, sub: '一共兩張。寫不完沒關係，明天再接著寫。' }; }
  };

  /* ---------- 開始寫：每一種自己的佈置和玩法 ---------- */
  G.on('write', function (o) {
    var k = kind(), sh = o.sh; if (!k) return; document.body.setAttribute('data-kind', k); var note = $('.note', sh.el); if (note && k !== 'quiz' && k !== 'big' && k !== 'mix' && !sh.q.some(function (q) { return q.rev; })) note.remove();
    ['judge', 'sure'].forEach(function (n) { var f = sh[n]; sh[n] = function (q) { if (q.nap) cover(q, false, true); var r = f.apply(sh, arguments); fair(q, r); return r; }; }); var w = PLAY[k] && PLAY[k](sh, G.cur.x, o.half); if (k === 'big') return w;
  });
  /* 這一題要不要寫直式：有方格的計算題，每一種考卷都一樣（自己出的考卷，分數是孩子配的，不管） */
  function column(q) { var it = q.it; return !!(it.type === 'num' && !it.word && it.calc && q.work && kind() !== 'mine' && (kind() === 'col' || Vert.parse(it))); }
  /* 這一題給幾分：錯一格不要扣太多；看過提示的，只當作再確認一次 */
  function fair(q, r) {
    var k = kind(), it = q.it, x = G.cur.x || {}, bad = r.v === 'wrong' || r.v === 'blank', p, n, w;
    if (k === 'mine') { if (it.type === 'num' && !it.expr && r.v === 'wrong' && r.boxes.length > 1) r.pts = Math.floor(r.max * r.boxes.filter(function (b) { return b.v === 'ok'; }).length / r.boxes.length); return; } /* 分數是孩子自己配的，錯了就照他配的扣（有兩格答案的，對一格給一半） */
    if (k === 'gai' && it.type === 'gai' && bad && q.pick !== null && q.pick === it.bad) { r.pts = Math.floor(r.max / 2); r.hit = true; } // 圈對了，字寫錯：一半
    if (k === 'listen' && r.v === 'ok' && x.hint && x.hint[q.i]) r.self = true;
    if (k === 'book' && q.nap) { if (bad) r.pts = q.nap.tr ? Math.max(0, r.max - most(r.max)) : 0; if (r.v === 'ok' && x.pk && x.pk[q.i]) r.self = true; } // 有描過的，留幾分給他。沒描、又沒寫對，就沒有分
    if (column(q) && (bad || r.v === 'ok' || r.v === 'part')) { // 有寫直式、答案錯：扣 10 分（兩格的，一格扣 5 分）。答案對、沒寫直式：扣一半（考的就是直式；補寫全部拿回來）。答案錯又看不到直式，就沒有分（以前亂寫也有 5 分）
      w = Vert.shown(q); n = r.boxes.filter(function (b) { return b.v !== 'ok'; }).length; r.pts = !w && (r.v === 'blank' || n === r.boxes.length) ? 0 : Math.max(0, r.max - (r.v === 'ok' ? 0 : Math.round(most(r.max) * n / r.boxes.length)) - (w ? 0 : Math.floor(r.max / 2))); r.bare = !w;
    }
    else if (it.type === 'num' && (bad || r.v === 'part')) { // 其他算的題目：算式、每一格答案、單位各算各的，錯一樣最多扣 10 分。沒寫答案、也沒有對的算式，就沒有分
      p = P.parts(it); w = !!(r.x && r.x.ok); n = r.boxes.filter(function (b, i) { return !it.boxes[i].isUnit; }); n = n.filter(function (b) { return b.v !== 'ok'; }).length / n.length || 1;
      r.pts = r.v === 'blank' && !w ? 0 : Math.max(0, r.max - (it.expr && !w ? Math.min(10, p.expr) : 0) - (r.unitOk ? 0 : Math.min(5 /* 小錯最多扣 5 分 */, p.unit)) - (bad ? Math.round(n * Math.min(10, p.ans)) : 0));
    }
  }
  function most(m) { return Math.min(10, Math.ceil(m * 0.7)); } /* 一題 10 分以後，有寫直式、有描過的還是留 3 分給他 */
  function host(sh, h) { var e = el('<div class="host">' + Mon.svg(boss(), 'smirk', { crown: true }) + (h || '') + '</div>'); $('.head', sh.el).appendChild(e); return e; }
  function seen(e) { var r = e.getBoundingClientRect(); return r.bottom > 70 && r.top < innerHeight - 90; }

  /* ---------- 抓錯字卷：紅筆是孩子的，老師用蓋章 ---------- */
  var STP = {
    ok: ['改對了', pt('M-13 -1h7v15h-7zM-6 1c4 -3 5 -8 5 -14c5 -2 8 2 6 9h8c4 0 5 4 3 6c2 2 1 5 -1 6c1 2 0 5 -2 5c0 2 -2 3 -4 3h-9l-6 -3', '#fff', 2.4, '#1c6b45')], hit: ['圈對了', pt('M-16 1Q0 -15 16 1Q0 17 -16 1Z', '#fff', 2.4, '#8a5200') + '<circle cy="1" r="5.6" fill="#8a5200"/>'],
    part: ['字寫對', pt('M-15 1l9 10L15 -12', 0, 7, '#8a5200') + pt('M-15 1l9 10L15 -12', 0, 3.6, '#fff')], ask: ['等一下', '<text class="kdQ" y="9">？</text>'],
    no: ['再找找', '<circle cx="-3" cy="-3" r="9.5" fill="#fff" stroke="#453a8a" stroke-width="3.4"/>' + pt('M4 4L14 14', 0, 5, '#453a8a')], fix: ['救回來', pt('M0 -15L4.6 -5L15.5 -4L7.2 3.2L9.8 14L0 8L-9.8 14L-7.2 3.2L-15.5 -4L-4.6 -5Z', '#fff', 2.4, '#1d4fa8')], best: ['最漂亮', [0, 72, 144, 216, 288].map(function (a) { return '<circle cy="-9.5" r="6.4" fill="#fff" stroke="#8f2458" stroke-width="2.2" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="4.6" fill="#ffd23e" stroke="#8f2458" stroke-width="2.2"/>']
  };
  function stamp(q, k, quiet) {
    if (q.it.type !== 'gai') return; var h = $('.fixRow', q.el), e = h && $('.kdStp', h); if (!h) return; if (e) e.remove(); e = el('<i class="kdStp kds-' + k + '" aria-label="' + STP[k][0] + '"><svg viewBox="-34 -34 68 68" aria-hidden="true"><circle r="31.5"/><circle r="27.5"/><g transform="translate(0 -6)">' + STP[k][1] + '</g><text y="21">' + STP[k][0] + '</text></svg></i>'); h.appendChild(e);
    if (!quiet) { F.snd('stamp'); G.anim(e, [{ transform: 'rotate(8deg) scale(2)', opacity: 0 }, { transform: 'rotate(-9deg) scale(.9)', opacity: 1 }, { transform: 'rotate(-9deg)' }], { duration: 200 }); }
  }
  function sort(r) { return r.v === 'ok' || r.v === 'part' ? r.v : r.v === 'unsure' || r.v === 'almost' ? 'ask' : r.pts > 0 ? 'hit' : 'no'; } // 蓋哪一顆章
  /* 圈起來的字 → 旁邊的格子，拉一條紅線（以前的考卷縮小了，要除回來） */
  function lead(q, live) {
    var s = $('.ldl', q.el), g = q.pick == null ? null : $('.gc[data-g="' + q.pick + '"]', q.el), bx = $('.box', q.el); if (!s) return; if (!g || !bx) { s.innerHTML = ''; return; } var r = q.el.getBoundingClientRect(), k = r.width / (q.el.offsetWidth || 1) || 1, a = g.getBoundingClientRect(), b = bx.getBoundingClientRect(), x1 = (a.left + a.width / 2 - r.left) / k, y1 = (a.bottom - r.top) / k + 3, x2 = (b.left - r.left) / k - 4, y2 = (b.top - r.top + b.height * 0.7) / k;
    s.innerHTML = '<path pathLength="100" class="' + (live && !F.calm ? 'go' : '') + '" d="M' + x1.toFixed(0) + ' ' + y1.toFixed(0) + 'C' + x1.toFixed(0) + ' ' + (y1 + 26).toFixed(0) + ' ' + (x2 - 60).toFixed(0) + ' ' + y2.toFixed(0) + ' ' + x2.toFixed(0) + ' ' + y2.toFixed(0) + '"/>';
  }
  /* 聽寫卷：字怪肚子裡的字就是注音，還沒給注音以前先蓋成「？」 */
  function belly(q, on) {
    if (q.it.type !== 'zi') return; q.cells.concat(q.zc || []).forEach(function (c) { if (!c || !c.m) return; if (!on && c.m.belly !== '？') { c.m.zy = c.m.belly; c.m.belly = '？'; } else if (on && c.m.zy) c.m.belly = c.m.zy;
      var t = $('.mbt', c.el), n = c.m.belly.length; if (t) { t.textContent = c.m.belly; t.setAttribute('font-size', n <= 1 ? 27 : n === 2 ? 22 : n === 3 ? 18 : 14); } });
  }

  var PLAY = {
    /* 抓錯字：圈起來 → 紅線拉到旁邊的格子；頭目臉紅。批改用蓋章 */
    gai: function (sh) {
      var h = host(sh, BL), l = sh.q.filter(function (q) { return q.it.type === 'gai'; }), say = 0, SAY = ['咦？有嗎？', '我查過字典耶！', '你、你確定？', '不要看那裡！', '好丟臉……', '我只是手滑！', '嗚，臉好燙。'], mark = sh.mark, fixed = sh.fixed, praise = sh.praise;
      l.forEach(function (q) { q.pads.forEach(function (p) { p.ink = '#d3302f'; p.draw(); }); });
      sh.mark = function (q, r, m) { mark(q, r, m); stamp(q, sort(r || q.res), m && m.quiet); }; sh.fixed = function (q, ink) { fixed(q, ink); stamp(q, 'fix', true); }; sh.praise = function (q, quiet) { if (q.it.type !== 'gai') return praise(q, quiet); q.el.classList.add('best'); stamp(q, 'best', quiet); };
      function red(live) { var n = l.filter(function (q) { return q.pick != null; }).length / l.length; h.style.setProperty('--b', n.toFixed(2)); Mon.mood(h, n > 0.8 ? 'scared' : n > 0.4 ? 'angry' : 'smirk'); if (live && seen(h)) F.shake(h, 3); }
      l.forEach(function (q) { lead(q); $$('.gc', q.el).forEach(function (g) { g.addEventListener('click', function () { if (sh.locked) return; lead(q, true); red(true); if (q.pick != null && !F.calm && seen(h)) G.sayAt(h, SAY[say++ % SAY.length], 1000); }); }); }); red();
      var rz = function () { if (!sh.el.isConnected) { removeEventListener('resize', rz); return; } setTimeout(function () { l.forEach(function (q) { lead(q); }); }, 160); }; addEventListener('resize', rz);
    },
    /* 聽寫：頭目拿大聲公念。寫好一題，自動念下一題 */
    listen: function (sh, x, half) {
      x.hint = x.hint || {}; var h = host(sh, '<i class="hn">' + HORN + '</i>'), me = G.cur;
      function here() { return G.cur === me && G.phase === 'write' && sh.el.isConnected; }
      function give(q) { q.el.classList.add('sz'); belly(q, true); }
      sh.q.forEach(function (q) { var b = $('.hear', q.el), z = $('.zyb', q.el); belly(q, false); if (x.hint[q.i]) give(q); if (b) b.onclick = function () { read(q); }; if (z) z.onclick = function () { hint(q); }; });
      function hint(q) { if (sh.locked || x.hint[q.i]) return; x.hint[q.i] = 1; give(q); $$('.zoomer').forEach(function (e) { e.classList.remove('nozy'); }); F.snd('page'); G.keep(); }
      function read(q) {
        var b = $('.hear', q.el), l, t; if (!here()) return; if (F.mute() || can === false) { silent(); G.sayAt($('.zoomer .hear') || b, F.mute() ? '聲音關著，按右上角打開' : '這台不會念，看注音寫', 1600); return; }
        sh.at = q; sh.q.forEach(function (y) { y.el.classList.toggle('now', y === q); }); t = words(q.it); l = [b, h, $('.zoomer .hear')].filter(Boolean); l.forEach(function (e) { e.classList.add('talk'); }); if (seen(h)) Mon.mood(h, 'chew');
        voice('第 ' + (q.i + 1) + ' 題，' + t + (t.length < 9 ? '。' + t : ''), function (good) { l.forEach(function (e) { e.classList.remove('talk'); }); if (!here()) return; Mon.mood(h, 'smirk'); if (!good) silent(); });
      }
      /* 聽不到聲音：注音全部印出來，之後就一直留著 */
      function silent() { if (x.nov) return; x.nov = 1; print(); G.keep(); }
      function print() { sh.q.forEach(function (q) { belly(q, true); }); sh.el.classList.add('novoice'); $$('.zoomer').forEach(function (e) { e.classList.remove('nozy'); }); $('.head small', sh.el).innerHTML = nb('沒聲音也沒關係，', '看注音寫就好。'); }
      function next(q0) { return sh.blank().filter(function (y) { return words(y.it) && (!q0 || y.i > q0.i); })[0]; }
      sh.read = read; sh.hint = hint; sh.next = next; sh.sound = function () { if (!here()) return; if (F.mute()) return silent(); var q = sh.at && !sh.done(sh.at) ? sh.at : next(); if (q && can) read(q); };
      if (x.nov) print(); else if (can === null && !F.mute()) G.sayAt(h, '嗯哼，我先清清喉嚨……', 1600);
      canHear(function (ok) { if (!here()) return; if (!ok) return silent(); var q = next(); if (!q) return; G.sayAt(h, half ? '我接著念！' : '注意聽，我開始念！', 1100); setTimeout(function () { if (here() && !q.adv && !sh.at) read(q); }, 1000); });
    },
    /* 生字簿：先自己寫 → 寫對，左邊的自己醒來；想不起來才翻開來描（把睡著的字一筆一筆叫醒） */
    book: function (sh, x) {
      var me = G.cur, l = sh.q.filter(function (q) { return $('.kdBk', q.el); }), lock = sh.lock; x.tr = x.tr || {}; x.pk = x.pk || {};
      l.forEach(function (q) { tuck(sh, q, x); });
      if (sh.zoom) { // 手機：這兩格夠大，直接寫在考卷上，不用放大
        sh.lock = function (on) { lock(on); free(); }; free();
        l.forEach(function (q) { q.el.addEventListener('click', function (e) { if (e.target.closest('.box') && !e.target.closest('.rub')) e.stopPropagation(); }, true); });
      }
      function free() { if (!sh.locked) l.forEach(function (q) { var p = q.pads[0]; p.lock(false); p.el.classList.remove('tapme'); if (q.nap.pad) q.nap.pad.lock(false); }); }
      P.loadStd(l.map(function (q) { return q.it.c; })).then(function () { if (G.cur !== me) return; l.forEach(function (q) { ready(q); own(q); }); });
    },
    /* 直式：橫橫的一筆，換成用尺畫的線 */
    col: function (sh) {
      soon(sh); var rz = function () { if (sh.el.isConnected) tidy(sh); else removeEventListener('resize', rz); }; addEventListener('resize', rz);
      sh.q.forEach(function (q) {
        if (!q.work || !q.it.calc) return; var was = q.work.o.onStroke; q.work.o.onStroke = function (p, n, st) { if (window.Quiet && Quiet.on()) return was(p, n, st); /* 安靜考的時候，尺不幫忙 */
          var s = p.S[p.S.length - 1]; if (s && s.length > 3) { var a = s[0], b = s[s.length - 1], dx = Math.abs(b[0] - a[0]), lo = 1e9, hi = -1e9; s.forEach(function (z) { lo = Math.min(lo, z[1]); hi = Math.max(hi, z[1]); });
            if (dx > Math.max(56, p.w * 0.17) && hi - lo < dx * 0.2) { var y = (lo + hi) / 2, l = Math.min(a[0], b[0]), t = b[2]; p.S[p.S.length - 1] = [[l, y, 0], [l + dx / 2, y, 0], [l + dx, y, t]]; p.draw(); ruler(q.work.el, l + dx / 2, y, dx); } } was(p, n, st); };
      });
      function ruler(e, x, y, w) { F.snd('tick'); if (F.calm) return; var r = el('<i class="rul" style="left:' + x + 'px;top:' + y + 'px;width:' + (w + 46) + 'px">' + RULER + '</i>'); e.appendChild(r); G.anim(r, [{ transform: 'translate(-50%,60px) rotate(9deg)', opacity: 0 }, { transform: 'translate(-50%,3px)', opacity: 1, offset: 0.4 }, { transform: 'translate(-50%,3px)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,40px)', opacity: 0 }], { duration: 520 }).then(function () { r.remove(); }); }
    },
    /* 應用題：畫圖區。畫好的圖會睜開眼睛 */
    word: function (sh, x) {
      x.draw = x.draw || {}; sh.q.forEach(function (q) {
        var e = $('.draw', q.el), act = q.i; if (!e) return; var p = Pad.make(e, { label: '畫圖區', work: true, lw: 3.2, idle: 1300, onStart: gone, onDown: gone, onStroke: function () { e.classList.add('has'); F.snd('write'); x.draw[q.i] = p.save(); if (sh.o.onChange) sh.o.onChange(q); }, onIdle: function () { sv(); wake(); }, onClear: function () { e.classList.remove('has'); gone(); sv(); } }); sh.rub(e, p, q); if (x.draw[q.i]) { p.load(x.draw[q.i]); e.classList.add('has'); } q.draw = p;
        function sv() { x.draw[q.i] = p.save(); if (G.phase === 'write') G.keep(); } function gone() { $$('.peek', e).forEach(function (z) { z.remove(); }); }
        function wake() { gone(); if (p.count() < 3) return; var k = 100 / Math.max(p.w, p.h), z = el(Crew.eyes(p.strokes(), [p.w * k, p.h * k], [0, 1, 2, 4][act++ % 4])); e.appendChild(z); F.snd('squeak'); setTimeout(function () { z.remove(); }, 1300); }
      });
    },
    /* 大考：第二頁、封面 */
    big: function (sh, x, half) {
      var cut = sh.paper.s === 'cn' ? 2 : 1, /* 自然、社會也是 1：填充一頁、選擇一頁 */ s = sh.paper.secs[cut], n = CN[K.no] || K.no + 1; if (s) sh.el.insertBefore(el('<div class="pgcut"><span>第 1 頁　還有一張</span><span>第 2 頁</span></div>'), s.el); sh.el.appendChild(el('<i class="seal">大考</i>'));
      if (x.hd) return; if (sh.blank().length < sh.q.length) { if (half && half.d !== G.today) G.sayAt($('.fcap'), '上次寫到一半的，<br>還有 ' + sh.blank().length + ' 題！', 2200); return; }
      var c = el('<div class="bigcv"><div class="cvp"><p>四年級' + P.SUBJ[sh.paper.s] + '</p><h2>第' + n + '次<br>大考</h2><span class="cvc">' + G.capSvg({ mood: 'fierce' }) + '</span><p class="s">兩張考卷，' + sh.q.length + ' 題，寫完有獎狀。<br>可以寫到一半，明天再接著寫。</p><div class="btns"><button type="button" class="no">今天先寫小的</button><button type="button" class="yes" data-next>翻開考卷</button></div></div></div>'); $('#app').appendChild(c); F.snd('stamp'); G.anim(c.firstChild, [{ transform: 'translateY(40px) rotate(-4deg) scale(1.15)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
      var open, wait = new Promise(function (ok) { open = ok; }); $('.yes', c).onclick = function () { F.snd('page'); c.classList.add('bye'); G.keep(); setTimeout(function () { c.remove(); if (G.phase === 'write' && G.sh === sh) open(); }, F.calm ? 0 : 420); }; $('.no', c).onclick = function () { var s = sh.paper.s; pick(s, turn(s)); G.home(); };
      return wait; // 翻開以後，排在後面的玩法才開始（一次只演一件事）
    }
  };

  /* ---------- 生字簿：描到哪一筆，那一筆就醒過來 ----------
     q.nap = { go 直接挑戰（不用描）, on 醒了（tr 描到醒的，或 me 自己寫對的）, m 標準的每一筆（格子裡的座標 0～100）, lit 哪幾筆亮了, own 畫布上的每一筆有沒有對到, pad 描的畫布, el 描的格子, bk 這一行, old 上次的筆跡 } */
  function need(q) { var T = q.nap; return Math.max(1, Math.ceil((T.m ? T.m.length : q.it.card && q.it.card.tot || 6) * 0.66)); } // 自己寫的那一格，寫了幾筆才算寫好（不看對錯）
  function tuck(sh, q, x) {
    var b = $('.kdBk', q.el), e = $('.kdTr', b), me = q.pads[0], T = q.nap = { go: !!q.it.go, on: false, m: null, lit: [], own: [], miss: 0, peeps: 0, el: e, bk: b, x: x }, t = x.tr[q.i], p, was = me.o.onDown, wst = me.o.onStroke, wcl = me.o.onClear; if (Array.isArray(t)) t = { k: t[0], on: !!t[0] }; // 以前的存法
    T.save = function () { if (!T.pad) return; x.tr[q.i] = { k: T.pad.save(true), l: T.on && !T.tr ? [] : T.lit.slice(), on: !!T.tr }; if (G.phase === 'write') G.keep(); };
    if (!T.go) {
      p = T.pad = Pad.make(e, { want: q.it.c, k: 'han', label: '描的格子', big: true, idle: 500, onDown: function () { clearTimeout(T.t); clearTimeout(T.lk); e.classList.remove('kdMs'); e.classList.add('kdDn'); }, onStroke: function () { e.classList.add('has'); F.snd('write'); clearTimeout(T.t); T.t = setTimeout(function () { e.classList.remove('kdDn'); }, 260); feed(sh, q, true); }, onIdle: function () { late(q); T.save(); lack(q); }, onClear: function () { e.classList.remove('has'); T.was = { lit: T.lit, own: T.own, on: T.on, tr: T.tr }; T.lit = T.lit.map(function () { return 0; }); T.own = []; T.on = T.tr = false; T.miss = T.bad = 0; both(q); pose(q); T.save(); } });
      sh.rub(e, p, q); $('.rub', e).addEventListener('click', function () { if (p.empty() || !T.was) return; Object.assign(T, T.was); T.was = null; both(q); pose(q); T.save(); }); // 按 ↩ 拿回來
      if (t && t.k) { p.load(t.k); e.classList.add('has'); T.own = p.S.map(function () { return 1; }); T.lit = t.l || []; T.on = T.tr = !!t.on; }
    }
    me.o.onDown = function (a, s) { clearTimeout(T.nt); if (!T.me) cover(q, true); duck(q); if (was) was(a, s); }; me.o.onStroke = function (a, n, s) { clearTimeout(T.pt); T.pt = setTimeout(function () { peep(q); }, 680); if (wst) wst(a, n, s); }; me.o.onClear = function (a) { var h = $('.kdHi', b); if (h) h.remove(); clearTimeout(T.nt); T.peeps = 0; T.me = false; if (T.on && !T.tr) { T.on = false; T.lit = T.lit.map(function () { return 0; }); pose(q); } cover(q, true, true); if (wcl) wcl(a); }; // 擦掉重寫：蓋板先蓋回去
    $('.kdCv', b).onclick = function () { if (sh.locked) return; cover(q, false); if (!T.me && !x.pk[q.i]) { x.pk[q.i] = 1; G.keep(); } if (!T.go && !T.on && !sh.kdC) { sh.kdC = 1; G.sayAt(e, '描一次，把他叫醒！', 1500); } }; $('.kdRe', b).onclick = function () { play(q); };
    T.old = before(q.it.id, q.it.c); if (T.old) b.appendChild(el('<i class="kdOl"><small>上次</small>' + Pad.svg(T.old[1], { width: 6, color: '#7fb2e6' }) + '</i>'));
    var rb = $('.rub', me.el); if (rb) rb.addEventListener('click', function () { own(q); });
  }
  /* 標準的筆畫載入了：換成一筆一筆的字，算好眼睛要放哪裡 */
  function ready(q) {
    var T = q.nap, c = q.it.c, j = P.STD[c], d, best = null; if (!j || !HW.std[c]) { T.none = true; if (T.pad && !T.pad.empty()) feed(G.sh, q, true); return; }
    T.m = HW.std[c].map(function (s) { return s.map(function (a) { return [10 + a[0] * 0.8, 10 + a[1] * 0.8]; }); }); if (T.lit.length !== T.m.length) T.lit = T.m.map(function () { return T.on ? 1 : 0; });
    $('.kdGl', T.el).remove(); T.el.insertBefore(el('<svg class="kdG" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)">' + j.strokes.map(function (s) { return '<path d="' + s + '"/>'; }).join('') + '</g></svg>'), T.el.firstChild);
    d = [].concat.apply([], T.m.map(function (s) { return HW.resampleN(s, 14); })); T.b = HW.bbox(T.m);
    [0.3, 0.4, 0.5, 0.6, 0.7].forEach(function (fx) { [0.22, 0.3, 0.38, 0.46, 0.54].forEach(function (fy) { var X = T.b[0] + (T.b[2] - T.b[0]) * fx, Y = T.b[1] + (T.b[3] - T.b[1]) * fy, v = Math.abs(fx - 0.5) * 9 + Math.abs(fy - 0.34) * 12; d.forEach(function (a) { [-1, 1].forEach(function (k) { if (Math.pow(a[0] - X - k * 7.6, 2) + Math.pow(a[1] - Y, 2) < 52) v += 1; }); }); if (!best || v < best[0]) best = [v, X, Y]; }); });
    T.ex = Math.max(20, Math.min(80, best[1])); T.ey = Math.max(16, best[2]); T.top = d.reduce(function (m, a) { return Math.abs(a[0] - T.ex) < 14 ? Math.min(m, a[1]) : m; }, 60); if (T.pad && T.own.length < T.pad.S.length) feed(G.sh, q, true); pose(q);
  }
  /* 兩筆差多遠：各取 12 點，一點對一點 */
  function gap(a, b) { var x = HW.resampleN(a, 12), y = HW.resampleN(b, 12), s = 0, i; for (i = 0; i < 12; i++) s += Math.sqrt(Math.pow(x[i][0] - y[i][0], 2) + Math.pow(x[i][1] - y[i][1], 2)); return s / 12; }
  function mid(s) { var x = 0, y = 0; s.forEach(function (a) { x += a[0] / s.length; y += a[1] / s.length; }); return [x, y]; }
  /* 這一筆描到了第幾筆。連在一起寫的（2～4 筆）也算；不一定要照順序，可是下一筆優先 */
  function hit(T, u) {
    var n = T.m.length, nx = T.lit.indexOf(0), U = HW.len(u), best = null, i, k, s, L, v, a, b;
    for (i = 0; i < n; i++) for (s = [], k = 1; k <= 4 && i + k <= n && !T.lit[i + k - 1]; k++) {
      s = s.concat(T.m[i + k - 1]); L = HW.len(s); if (k === 1 && L < 22) { a = mid(u); b = mid(s); v = U > 44 ? 99 : Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2)); } else v = u.length < 2 || U < L * 0.55 || U > L * 1.7 + 6 ? 99 : gap(u, s);
      v += (k > 1 ? 2 : 0) - (i === nx ? 2 : 0); if (v < 15 && (!best || v < best.v)) best = { v: v, i: i, k: k }; /* 寫歪一點也算描到（原來 12） */
    } return best;
  }
  /* 只描到一半（沒有離開還沒亮的筆畫）：先留著，和下一筆接起來看 */
  function half(T, u) { var p = HW.resampleN(u, 10); return HW.len(u) > 5 && T.m.some(function (s, i) { if (T.lit[i]) return false; var r = HW.resampleN(s, 24); return p.every(function (a) { return r.some(function (b) { return Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) < 90; }); }); }); }
  function near(s, u) { var L = HW.len(s), U = HW.len(u), a = mid(s), b = mid(u); return U < L * 2.2 + 12 && U > L * 0.35 && Math.abs(a[0] - b[0]) < 20 && Math.abs(a[1] - b[1]) < 20; } // 和要描的那一筆差不多長、差不多位置
  function feed(sh, q, live) {
    var T = q.nap, p = T.pad, n = 0, i, all, u, h, out = false; if (!p || T.on) return; if (!T.m) { if (T.none && p.count() >= need(q)) traced(q, live); return; } // 沒有標準筆畫的字：數筆數就好
    if (p.S.length - T.own.length > 2 && HW.check(p.strokes(), q.it.c).v === 'ok') { T.own = p.S.map(function () { return 1; }); return traced(q, live); }
    while (T.own.length < p.S.length) {
      i = T.own.length; all = p.strokes(); u = all[i]; h = T.lit.indexOf(0) < 0 ? { i: 0, k: 0 } : hit(T, u); if (!h && i && !T.own[i - 1]) h = hit(T, all[i - 1].concat(u)) || i > 1 && !T.own[i - 2] && hit(T, all[i - 2].concat(all[i - 1], u));
      if (!h && !T.m[T.lit.indexOf(0)]) h = { i: 0, k: 0 }; if (!h && ++T.miss > 2 && near(T.m[T.lit.indexOf(0)], u)) h = { i: T.lit.indexOf(0), k: 1 }; // 描了三次都差一點點：算他描到了，不要卡住。亂塗一團的不算
      if (!h && live && HW.len(u) > 230 && !T.bad) { T.bad = 1; G.sayAt(T.el, '頭好暈……<br>一筆一筆慢慢來', 1700); }
      if (h) { T.own.push(1); T.miss = 0; for (u = h.i; u < h.i + h.k; u++) T.lit[u] = 1; n++; continue; } if (half(T, u) && !hit(T, u.slice().reverse())) { T.own.push(0); continue; }
      p.S.splice(i, 1); out = true; if (live) fade(sh, q, u);
    }
    if (out) p.draw(); if (n && live) F.combo(T.lit.filter(Boolean).length - 1); if (T.lit.indexOf(0) < 0) traced(q, live); else pose(q, live);
  }
  function traced(q, live) { q.nap.tr = true; awake(q, live); } // 描到醒的（自己寫對而醒來的，看 own）
  function late(q) { var T = q.nap; if (T.on || !T.m || T.pad.count() < T.m.length * 0.8 || HW.check(T.pad.strokes(), q.it.c).v !== 'ok') return; traced(q, true); } // 整個字都描對了，只是有一兩筆沒有對準
  /* 停下來了還沒醒：還沒描到的那幾筆變成紅色，其他的先淡掉，筆一碰到就恢復。now＝按了「去叫醒他」，馬上標出來 */
  function lack(q, now) {
    var T = q && q.nap; if (!T || T.go || T.on || !T.m || !T.pad) return; clearTimeout(T.lk); T.lk = setTimeout(function () {
      var l = T.lit.filter(function (x) { return !x; }).length; if (T.on || !l || !T.el.isConnected || T.el.classList.contains('kdDn') || T.pad.empty() || !now && l > Math.max(3, T.m.length * 0.34)) return;
      T.el.classList.add('kdMs'); F.snd('huh'); G.sayAt(T.el, '紅色的還沒描到', 1500);
    }, now ? 420 : 1100);
  }
  function awake(q, live) {
    var T = q.nap; T.on = true; clearTimeout(T.lk); T.el.classList.remove('kdMs'); T.lit = (T.m || [1]).map(function () { return 1; }); T.el.classList.remove('kdDn'); pose(q); T.save(); both(q, live);
    if (live) { F.snd('wake'); G.anim(T.el, [{ transform: 'none' }, { transform: 'scale(1.06,.9)' }, { transform: 'translateY(-12px) scale(.95,1.08)' }, { transform: 'scale(1.05,.94)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
  }
  /* 沒有描到他：那一筆淡掉。寫反了就告訴他從哪裡開始 */
  function fade(sh, q, u) {
    var T = q.nap, back = hit(T, u.slice().reverse()), e = el('<span class="kdFd">' + Pad.svg([u], { box: [100, 100], width: 3.4, color: '#a79fb8' }) + '</span>'); T.el.appendChild(e); G.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 480 }).then(function () { e.remove(); });
    if (back && !sh.kdA) { sh.kdA = 1; G.sayAt(T.el, '從小圓點開始描', 1500); } else if (!back && !sh.kdB) { sh.kdB = 1; G.sayAt(T.el, '描在他身上，他才會醒', 1500); }
  }
  /* 臉和手腳：睡著 → 睜一隻眼 → 伸一隻手 → 兩隻眼睛 → 全醒。筆一碰到就先躲起來，不擋住要描的地方 */
  function pose(q, live) {
    var T = q.nap, e = T.el, n, k, f, s, L, a, i, o; if (!T.m) { e.classList.toggle('kdUp', T.on); return; }
    n = T.lit.filter(Boolean).length / T.m.length; k = T.go ? 4 : T.on ? 4 : n >= 0.75 ? 3 : n >= 0.5 ? 2 : n >= 0.25 ? 1 : 0; e.classList.toggle('kdUp', T.on); $$('.kdG path', e).forEach(function (p, j) { p.classList.toggle('on', T.go || !!T.lit[j]); });
    o = $('.kdA', e); if (o) o.remove(); i = T.lit.indexOf(0); if (!T.go && !T.on && i >= 0) { // 下一筆從哪裡開始、往哪邊走
      s = T.m[i]; L = HW.len(s); a = HW.resampleN(s, 21); f = a.slice(0, Math.max(3, Math.min(21, Math.round(20 * Math.min(1, 24 / L)) + 1))); s = f[f.length - 1]; o = f[f.length - 3] || f[0]; L = Math.atan2(s[1] - o[1], s[0] - o[0]) * 57.3;
      e.appendChild(el('<svg class="kdA" viewBox="0 0 100 100" aria-hidden="true"><path d="' + Pad.path(f) + '"/><path class="hd" transform="translate(' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ') rotate(' + L.toFixed(0) + ')" d="M-5 -4.6L3.4 0L-5 4.6Z"/><circle cx="' + f[0][0].toFixed(1) + '" cy="' + f[0][1].toFixed(1) + '" r="4.2"/></svg>'));
    }
    if (T.k === k && !(T.go && T.on)) return; T.k = k; f = $('.kdF', e); if (f) f.remove(); if (T.go && !T.on) return; f = el(face(T, k, Mon.color(q.m))); e.appendChild(f); if (live && k) { F.snd('squeak'); G.anim(f, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'none' }], { duration: 180 }); }
  }
  function face(T, k, col) {
    var X = T.ex, Y = T.ey, R = 6.6, d = R * 1.13, b = T.b, sy = (b[1] + b[3]) / 2 + 4, h = '', n = function (v) { return v.toFixed(1); };
    function ball(x, y) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="4.8" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2.2"/>'; }
    if (k > 3) [-9, 9].forEach(function (v) { var x = (b[0] + b[2]) / 2 + v; h += pt('M' + n(x) + ' ' + n(b[3] - 2) + 'V' + n(b[3] + 8), 0, 3.6) + '<ellipse cx="' + n(x + (v < 0 ? -2 : 2)) + '" cy="' + n(b[3] + 9) + '" rx="5.4" ry="3.4" fill="' + col + '" stroke="' + INK + '" stroke-width="2.2"/>'; });
    if (k > 1) h += pt('M' + n(b[2] - 2) + ' ' + n(sy) + 'Q' + n(b[2] + 6) + ' ' + n(sy + 2) + ' ' + n(b[2] + 9) + ' ' + n(sy - 9), 0, 3.6) + ball(b[2] + 9.5, sy - 11); if (k > 3) h += pt('M' + n(b[0] + 2) + ' ' + n(sy) + 'Q' + n(b[0] - 6) + ' ' + n(sy + 2) + ' ' + n(b[0] - 9) + ' ' + n(sy - 9), 0, 3.6) + ball(b[0] - 9.5, sy - 11);
    if (k < 4) h += '<g transform="translate(' + n(X) + ' ' + n(Math.max(4, Math.min(T.top, Y - R) - 1)) + ') scale(.56)">' + pt('M-24 2C-22 -20 6 -26 18 -20C30 -14 38 -4 40 8C30 -2 24 -2 21 3Q0 -5 -24 2Z', col, 4) + '<circle cx="40" cy="11" r="6" fill="#fff" stroke="' + INK + '" stroke-width="3.6"/></g>'; // 睡帽
    [-1, 1].forEach(function (s) { var x = X + s * d, open = k > 2 || k > 0 && s < 0; h += '<circle cx="' + n(x) + '" cy="' + n(Y) + '" r="' + R + '" fill="#fff" stroke="' + INK + '" stroke-width="2.2"/>' + (open ? '<circle cx="' + n(x + 1.4) + '" cy="' + n(Y) + '" r="3.4" fill="' + INK + '"/><circle cx="' + n(x + 0.4) + '" cy="' + n(Y - 1.3) + '" r="1.2" fill="#fff"/>' : pt('M' + n(x - 4) + ' ' + n(Y) + 'q4 4.6 8 0', 0, 2.3)); });
    h += '<g transform="translate(' + n(X) + ' ' + n(Y + R + 4) + ') scale(.82)">' + (k > 3 ? pt('M-6 -1Q0 9 6 -1Z', '#c2314c', 2.6) : k > 1 ? pt('M-4.5 0Q0 5 4.5 0', 0, 2.8) : pt('M-2.4 1Q0 3.4 2.4 1', 0, 2.8)) + '</g>'; if (!k) h += '<g class="kdZ"><text x="' + n(X + 19) + '" y="' + n(Y - 9) + '" font-size="13">z</text><text x="' + n(X + 28) + '" y="' + n(Y - 18) + '" font-size="10">z</text></g>';
    return '<svg class="kdF" viewBox="0 0 100 100" aria-hidden="true">' + h + '</svg>';
  }
  function play(q) { var T = q.nap, c = q.it.c, e = $('.kdSo', T.el), n; if (!P.STD[c]) return; if (e) e.remove(); e = el('<span class="kdSo"></span>'); T.el.appendChild(e); F.snd('page'); n = P.strokeOrder(e, c, { size: Math.round(T.el.clientWidth * 0.8), speed: 1.3 }); clearTimeout(T.so); T.so = setTimeout(function () { e.remove(); }, F.calm ? 1200 : n * 1000 + 700); }
  /* 蓋起來、打開。quiet＝批改的時候打開來對答案，不出聲 */
  function cover(q, on, quiet) { var b = q.nap.bk; if (b.classList.contains('kdOn') === on) return; if (on && q.nap.x.pk[q.i]) $('.kdCv', b).innerHTML = '<b>蓋起來了</b><small>忘記了？<br>再看一眼</small>'; b.classList.toggle('kdOn', on); if (!on) duck(q); if (!quiet) F.snd('page'); var s = $('.kdSo', b); if (s) s.remove(); }
  /* 自己寫的時候，頭目從蓋板旁邊偷看；筆一碰到、被點到就縮回去 */
  function peep(q) {
    var T = q.nap, b = T.bk, e = T.pk; if (G.phase !== 'write' || !b.isConnected || !b.classList.contains('kdOn') || T.peeps > 3 || q.pads[0].count() >= (T.m ? T.m.length : 9) * 0.9) return;
    if (!e) { e = T.pk = el('<button type="button" class="kdPk" tabindex="-1" aria-label="偷看的頭目">' + Mon.svg(boss(), 'smirk', { still: true }) + '</button>'); $('.kdGp', b).appendChild(e); e.onclick = function () { duck(q, true); }; void e.offsetWidth; } Mon.mood(e, 'smirk'); e.classList.add('kdPp'); T.peeps++;
  }
  function duck(q, tap) { var T = q.nap, e = T.pk; clearTimeout(T.pt); if (!e || !e.classList.contains('kdPp')) return; Mon.mood(e, 'scared'); e.classList.remove('kdPp'); F.snd('squeak'); if (tap) G.sayAt($('.kdGp', T.bk), '哎呀，被抓到了！', 900); }
  /* 自己寫的那一格停筆了：寫對，蓋板掀開，睡在左邊的那個字自己醒來，兩個人擊掌（不用描）。寫成別的字、少一筆多一筆：蓋板輕輕問一句 */
  function own(q, live) {
    var T = q.nap, p = q.pads[0], v; clearTimeout(T.nt); if (p.empty() || !T.m && !T.none) { T.me = false; return both(q, live); }
    v = T.none ? { v: p.count() >= need(q) ? 'ok' : '' } : p.check(q.it.c); T.me = v.v === 'ok'; if (T.me) { cover(q, false, !live); if (!T.on) awake(q, live); else both(q, live); return; } both(q, live);
    if (live && p.count() >= (T.m ? T.m.length : 9) - 1 && (v.v === 'other' || v.v === 'almost')) T.nt = setTimeout(function () { ask(q); }, 1500); // 停了一下還是這樣，才問
  }
  function ask(q) {
    var T = q.nap, b = T.bk, c = $('.kdCv', b); if (T.me || (T.asked || 0) > 1 || !b.isConnected || !b.classList.contains('kdOn') || G.phase !== 'write' || G.sh.locked) return; T.asked = (T.asked || 0) + 1; c.innerHTML = '<b>咦？</b><small>好像不太一樣，<br>點一下看看</small>'; F.snd('huh'); F.shake(c, 5);
  }
  /* 自己寫對了才擊掌；擦掉就放下手 */
  function both(q, live) { var h = $('.kdHi', q.nap.bk); if (q.nap.me) clap(q, live); else if (h) h.remove(); }
  function clap(q, live) {
    var b = q.nap.bk, g = $('.kdGp', b), e; if ($('.kdHi', g)) return; duck(q); function hand(s) { return '<g class="' + (s < 0 ? 'hl' : 'hr') + '" transform="translate(' + (32 + s * 8) + ' 26) scale(' + -s + ' 1)">' + pt('M-24 14L-6 3', 0, 6.4) + pt('M-7 6C-10 -2 -7 -12 -2 -12C1 -15 5 -14 5 -11C9 -11 9 -7 8 -4C9 4 4 10 -1 10Q-5 10 -7 6Z', SKIN, 3) + '</g>'; }
    e = el('<svg class="kdHi" viewBox="0 0 64 52" aria-hidden="true"><g class="hs">' + pt('M32 1V8M20 3l4 6M44 3l-4 6', 0, 3.6, '#f09a1a') + '</g>' + hand(-1) + hand(1) + '</svg>'); g.appendChild(e); if (!live || F.calm) return; F.snd('swish'); var hs = $('.hs', e); hs.style.opacity = 0;
    [['hl', -26], ['hr', 26]].forEach(function (a) { var h = $('.' + a[0], e); G.anim(h.firstChild.parentNode, [{ translate: a[1] + 'px 10px', opacity: 0 }, { translate: a[1] * 0.8 + 'px 4px', opacity: 1, offset: 0.3 }, { translate: '0 0', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.6)' }); });
    setTimeout(function () { hs.style.opacity = ''; if (!e.isConnected) return; F.snd('slap'); G.anim(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }], { duration: 260 }); }, 290);
  }

  /* ---------- 和上次的自己比一比（一定要算過才能說） ---------- */
  function before(id, c) { return (G.store.ink[id] || []).filter(function (a) { return a[0] < G.today && a[1]; }).reverse().filter(function (a) { try { return HW.check(Pad.unpack(a[1]), c).v === 'ok'; } catch (e) { return false; } })[0] || null; } // 上次寫對的那一次（寫錯的不拿出來）
  function fit(st) { var b = HW.bbox(st), s = 100 / Math.max(b[2] - b[0], b[3] - b[1], 1), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; return st.map(function (u) { return u.map(function (a) { return [(a[0] - x) * s, (a[1] - y) * s]; }); }); }
  function ang(s) { var a = s[0], z = s[s.length - 1]; return Math.atan2(z[1] - a[1], z[0] - a[0]) * 57.3; }
  function avg(l) { return l.reduce(function (a, b) { return a + b; }, 0) / l.length; }
  /* 直的每一筆歪幾度、橫的每一筆斜幾度、離中間多遠、多大。筆數一樣就照筆順一筆對一筆，不一樣才找最近的 */
  function shape(st, std) {
    var a = fit(st), S = fit(std), b = HW.bbox(st), used = {}, v = {}, h = {}, same = a.length === S.length && S.every(function (s, i) { return a[i].length > 1 && gap(a[i], s) < 25; }), to = S.map(function (s, i) {
      var x = null; if (same) return i; a.forEach(function (u, j) { var d = used[j] || u.length < 2 ? 99 : gap(u, s); if (d < 15 && (!x || d < x[0])) x = [d, j]; }); if (x) used[x[1]] = 1; return x ? x[1] : -1;
    });
    S.forEach(function (s, i) { var g = ang(s), vt = Math.abs(g - 90) < 7, hz = Math.abs(g) < 12, L = HW.len(s), p = s[0], z = s[s.length - 1]; if (to[i] >= 0 && (vt || hz) && L >= 26 && Math.sqrt(Math.pow(z[0] - p[0], 2) + Math.pow(z[1] - p[1], 2)) >= L * 0.94) (vt ? v : h)[i] = ang(st[to[i]]) - (vt ? 90 : 0); });
    return { all: to.map(function (j) { return j < 0 ? null : a[j]; }), v: v, h: h, c: Math.sqrt(Math.pow((b[0] + b[2]) / 2 - 50, 2) + Math.pow((b[1] + b[3]) / 2 - 50, 2)), s: Math.max(b[2] - b[0], b[3] - b[1]) };
  }
  /* 兩個字疊起來，平均差多遠（0～100 的座標）。對得到的筆畫太少就不比 */
  function apart(a, b) { var d = []; a.all.forEach(function (s, i) { if (s && b.all[i]) d.push(gap(s, b.all[i])); }); return d.length < Math.max(1, a.all.length * 0.7) ? 99 : avg(d); }
  /* 有進步就說哪裡進步（最明顯的那一個，兩次都對得到的筆畫才拿來比）；都差不多，說一樣穩；其他的不說好壞，只說上次是哪一天 */
  var NEAR = 5; // 疊起來平均差不到 5（格子寬 100）才可以說一樣穩
  function tell(a, b, d) {
    var l = [[a.c - b.c, 6, b.c < 10 && '這次寫在正中間'], [Math.abs(a.s - 72) - Math.abs(b.s - 72), 12, '這次大小剛剛好']], best = null, V = two('v'), H = two('h'), v0 = V.map(function (x) { return Math.abs(x[0]); }), v1 = V.map(function (x) { return Math.abs(x[1]); });
    function two(k) { return Object.keys(a[k]).filter(function (i) { return b[k][i] !== undefined; }).map(function (i) { return [a[k][i], b[k][i]]; }); } function wob(n) { var m = avg(H.map(function (x) { return x[n]; })); return Math.sqrt(avg(H.map(function (x) { return (x[n] - m) * (x[n] - m); }))); }
    if (V.length) l.push([avg(v0) - avg(v1), 2.5, avg(v1) < 10 && v0.filter(function (x, i) { return v1[i] < x; }).length > V.length / 2 && '這次站得比較直']); if (H.length > 1) l.push([wob(0) - wob(1), 2.5, '橫的這次更整齊']);
    l.forEach(function (x) { var g = x[0] / x[1]; if (g >= 1 && x[2] && (!best || g > best.g)) best = { g: g, t: x[2] }; }); if (best) return best; if (apart(a, b) < NEAR && l.every(function (x) { return Math.abs(x[0]) < x[1]; })) return { g: 0.5, t: '和上次一樣穩' }; return { g: 0, t: '上次是 ' + date(d) };
  }
  function versus(q) { // 寫對了：上次的（淡藍色）墊在這次的下面
    var T = q.nap, o = T.old, std = HW.std[q.it.c], p = q.pads[0], a, b, m, n, e; if (!o || !std || T.say || p.empty()) return; a = Pad.unpack(o[1]); b = p.strokes(); T.say = tell(shape(a, std), shape(b, std), o[0]); m = HW.bbox(a); n = HW.bbox(b);
    m = [(n[0] + n[2] - m[0] - m[2]) / 2, (n[1] + n[3] - m[1] - m[3]) / 2]; T.under = a.map(function (s) { return s.map(function (z) { return [z[0] + m[0], z[1] + m[1]]; }); }); p.el.insertBefore(el('<span class="kdUn">' + Pad.svg(T.under, { box: [100, 100], width: 6.5, color: '#a9d0f5' }) + '</span>'), p.el.firstChild);
    e = $('.kdOl', T.bk); if (e) e.remove(); T.bk.appendChild(el('<i class="kdSay' + (T.say.g >= 1 ? ' g' : '') + '">' + T.say.t + '</i>'));
  }

  /* ---------- 念給他聽 ---------- */
  function words(it) { return it.type === 'zi' ? it.text : it.type === 'tian' ? plain(it.q).replace(/空格是哪一個字？?/, '').replace(/[「」]/g, '').replace(/＿+/, it.ans) : ''; }
  function voice(t, done) { // 念不出來（2.5 秒還沒開始）→ done(false)
    var over = false, began = false, end = function (ok) { if (over) return; over = true; done(ok); }; try { var u = new SpeechSynthesisUtterance(t), v = voices(); u.lang = 'zh-TW'; u.rate = 0.75; u.voice = v.filter(function (x) { return /tw/i.test(x.lang); })[0] || v[0] || null; u.onstart = function () { began = true; }; u.onend = function () { end(true); }; u.onerror = function (e) { end(began || /interrupted|canceled/.test(e.error)); }; voice.u = u; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(function () { if (!began) end(voice.u !== u); }, 2500); setTimeout(function () { end(true); }, 9000); } catch (e) { end(false); }
  }

  G.on('wrote', function (o) {
    var k = kind(), q = o.q, sh = G.sh, me = G.cur; if (q.nap) own(q, true); if (k !== 'listen' || !sh.read || !hear() || q.adv || !words(q.it)) return; q.adv = true;
    (function wait(n, t) { var c = q.pads[0].count(); setTimeout(function () { if (G.cur !== me || G.phase !== 'write') return; var z = q.pads[0].count(); if (z !== c) return wait(n, 900); if (z < (q.it.card.tot || 6) * 0.6 && !n) return wait(1, 2600); var b = hear() && sh.next(q); if (b && b !== sh.at && !$('.zoomer')) sh.read(b); }, t); })(0, 500); // 還在寫就等他，寫完才念下一題
  });
  G.on('zoom', function (o) { // 手機放大寫的板子
    var k = kind(), q = o.q, z = o.box.closest('.pnBg'), pr = $('.pr', z), sh = G.sh, x = G.cur.x, h, b; if (!z) return; if (k === 'book') z.classList.add('kdBz'); if (q.nap) cover(q, true);
    if (q.it.type === 'gai' && pr) pr.innerHTML = q.pick == null ? q.it.parts.join('') + '<small class="tipz">先在考卷上圈出錯字</small>' : q.it.parts.map(function (c, i) { return i === q.pick ? '<span class="hot2 cir">' + c + '</span>' : c; }).join(''); // 不能告訴他錯在哪一格
    if (k !== 'listen' || !words(q.it) || !pr) return; h = x.hint[q.i]; z.classList.toggle('nozy', !h && !x.nov); b = el('<span class="zear"><button type="button" class="hear" aria-label="再聽一次">' + HORN + '</button>' + (q.it.type === 'zi' && !h && !x.nov ? '<button type="button" class="zyb"><b>給我注音</b></button>' : '') + '</span>'); pr.parentNode.insertBefore(b, pr);
    $('.hear', b).onclick = function () { sh.read(q); }; if ($('.zyb', b)) $('.zyb', b).onclick = function () { sh.hint(q); this.style.visibility = 'hidden'; }; q.adv = true; if (!sh.done(q) && hear()) sh.read(q);
  });
  G.on('keep', function (o) { if (o.draft.k === 'big') K.big = Object.assign({}, o.draft); });

  /* ---------- 交卷以後 ---------- */
  function bare() { if (kind() === 'listen') G.sh.q.forEach(function (q) { belly(q, true); }); } // 開始批改就不用蓋了
  G.on('lost', bare);
  G.on('won', function (o) {
    bare(); var k = kind(), q = o.q, m = $('.minus', q.el); if (m && !m.childElementCount && q.res && q.res.bare) m.insertAdjacentHTML('beforeend', '<small>' + ({ '': '沒寫直式', flat: '寫成橫式了' }[Vert.look(q)] || '直式看不到數字') + '</small>');
    if (q.nap && q.res && q.res.v === 'ok') versus(q);
    if (k === 'big' && G.cur.joined.length > 5) G.cur.fast = true; // 大考題目多，後面打快一點
  });
  G.on('score', function (o) {
    var h = G.store.hist[G.store.hist.length - 1], k = kind(), x = G.cur.x || {}, d; try { speechSynthesis.cancel(); } catch (e) {} if (!h || !k) return; h.k = k;
    if (k === 'big') { K.no++; if (!h.lz) K.at = G.store.hist.length; K.big = null; h.bn = K.no; if (!h.lz) K.cert.push({ no: K.no, d: G.today, s: h.s, n: h.n, a: o.got, b: o.got, ink: '' }); }
    d = window.Folder && Folder.doc(h); if (d && (k === 'book' || k === 'word')) { // 描的字、畫的圖，也跟著考卷收進考卷夾
      if (k === 'book') { d.tr = {}; Object.keys(x.tr || {}).forEach(function (i) { var t = x.tr[i]; if (t && t.k) d.tr[i] = Pad.pack(Pad.unpack(t.k)); }); } else d.dr = Object.assign({}, x.draw); Folder.keep(h, d);
    } G.save();
  });
  /* 答案對、可是沒寫直式的，改完以後可以補寫，扣掉的分數全部還他。考卷上那一題有按鈕，收尾也說一聲 */
  function owed() { return G.sh ? G.sh.q.filter(function (q) { return q.res && q.res.v === 'ok' && q.res.bare && !q.paid; }) : []; }
  function owe() { owed().forEach(function (q) { if ($('.kdPay', q.el)) return; var b = el('<button type="button" class="kdPay">補寫直式<b>＋' + (q.res.max - q.res.pts) + ' 分</b></button>'); q.work.el.insertAdjacentElement('afterend', b); b.onclick = function () { pay(q); }; }); }
  function pay(q) {
    var sh = G.sh, p, w, pad, tip, done = false, near = 0; if (q.paid || !sh) return; F.snd('page');
    p = Sheet.panel({ cls: 'kdPy', close: true, html: '<h3>補寫直式</h3><div class="qx">' + q.it.q + '</div><span class="work grid kdPw"><em>直式寫在這裡</em></span><p class="tip">先把題目的兩個數字抄下來，再算一次。</p><div class="btns"><button type="button" class="no">擦掉</button><button type="button" class="yes">寫好了</button></div>' }); w = $('.kdPw', p.body); tip = $('.tip', p.body);
    pad = Pad.make(w, { work: true, lw: 2.6, label: '補寫直式的地方', onStart: function () { w.classList.add('has'); }, onStroke: function () { F.snd('write'); } });
    $('.no', p.body).onclick = function () { pad.clear(); w.classList.remove('has'); F.snd('swish'); };
    $('.yes', p.body).onclick = function () {
      if (done) return; if (!Vert.shown({ it: q.it, work: pad })) { tip.textContent = { '': '還沒寫喔。', flat: /÷/.test(q.it.q) ? '這是橫式。直式要把商寫在上面，再一步一步往下算。' : '這是橫式。直式要一個數字寫一行，上下對齊。' }[Vert.look({ it: q.it, work: pad })] || '還看不到題目的兩個數字，寫清楚一點就好。'; F.snd('huh'); F.shake(w, 7); return; }
      if (!near && !HW.lines(pad.strokes()).some(function (l) { return HW.check(l, String(q.it.boxes[0].want), { fast: true }).v === 'ok'; })) { near = 1; tip.innerHTML = '算到最後，要看得到 <b>' + q.it.boxes[0].want + '</b> 喔。'; F.snd('huh'); return; } /* 答案那一行也要寫；字太醜認不出來的，第二次就讓他過 */ done = true; pad.lock();
      var g = q.res.max - q.res.pts, h = G.store.hist[G.store.hist.length - 1], m = $('.minus', q.el), d, b = $('.kdPay', q.el), n = $('.tmN'); w.insertAdjacentHTML('beforeend', Sheet.pen('tick', { style: 'right:14px;top:12px;width:60px;height:60px' })); F.snd('tick'); tip.textContent = '這樣老師就看得懂了！'; q.paid = true; q.back = g; if (sh.now == null) { sh.first = sh.q.reduce(function (a, x) { return a + (x.res ? x.res.pts : 0); }, 0); sh.now = sh.first; } sh.now += g;
      q.work.ink = '#2563c9'; q.work.load(pad.save()); q.work.el.classList.add('has'); if (b) b.remove(); if (m) { m.classList.add('got'); m.insertAdjacentHTML('beforeend', '<em>＋' + g + '</em>'); } h.now = sh.now; d = window.Folder && Folder.doc(h); if (d) { d.work[q.i] = pad.save(); Folder.keep(h, d); } G.save();
      setTimeout(function () { p.close(); if (G.sh !== sh) return; sh.rescore(sh.first, sh.now, '#2563c9'); if (n && n.isConnected) { n.textContent = sh.now; F.bump(n, 1.3); var up = n.nextElementSibling, lb = n.previousElementSibling; if (up) up.innerHTML = '<s>' + sh.first + '</s> 補回 ' + (sh.now - sh.first) + ' 分'; if (lb) lb.textContent = '訂正以後'; } if (!$('.bar .ttl') || G.phase === 'end' || G.phase === 'fix') G.bar(sh.first + ' → ' + sh.now + ' 分', true); F.snd('up'); G.sayAt(n && n.isConnected ? n : q.el, '補回 ' + g + ' 分！', 1200); chip(); }, F.calm ? 200 : 760);
    };
  }
  function chip() { var t = $('.tmTop'), l = owed(), b = $('.kdOwe'), g = l.reduce(function (a, q) { return a + q.res.max - q.res.pts; }, 0); if (b) b.remove(); if (!t || !l.length) return; b = el('<button type="button" class="kdOwe">補寫 ' + l.length + ' 題的直式，拿回 <b>' + g + ' 分</b></button>'); b.onclick = function () { pay(owed()[0]); }; t.insertBefore(b, $('.tmMore', t)); }
  G.on('call', owe); G.on('end', function () { owe(); chip(); });
  /* 生字簿的收尾：上次的（淡藍色）和這次的疊在一起，一次最多三個 */
  G.on('end', function (o) {
    if (kind() !== 'book' || !o.loot) return; var l = G.sh.q.filter(function (q) { return q.nap && q.nap.say && q.nap.say.g > 0; }).sort(function (a, b) { return b.nap.say.g - a.nap.say.g; }).slice(0, 3); if (!l.length) return;
    var at = $('.sum', o.loot), e = el('<div class="kdCp"><h3>和上次的自己<br>比一比<small>淡藍色是上次寫的</small></h3><div>' + l.map(function (q) { return '<figure><span>' + Pad.svg(q.nap.under, { box: [100, 100], width: 7, color: '#a9d0f5' }) + Pad.svg(q.pads[0].strokes(), { box: [100, 100], width: 4.6, color: '#33384a' }) + '</span><figcaption>' + q.nap.say.t + '</figcaption></figure>'; }).join('') + '</div></div>'); if (at) at.insertAdjacentElement('afterend', e); else o.loot.insertBefore(e, o.loot.firstChild);
  });
  G.hooks.end.unshift(G.hooks.end.pop()); // 排到最前面：收尾的外掛是一個一個輪流等的，進化動畫要演好幾秒，排在後面會太晚出現、整頁往下跳
  /* 頭目手上拿的東西、最後一下 */
  G.king = function (e) { var k = kind(); if (k === 'listen') e.appendChild(el('<i class="kh horn">' + HORN + '</i>')); };
  function put(fx, h, x, y, w) { var e = el('<i class="kop" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px">' + h + '</i>'); fx.appendChild(e); return e; }
  var KO = {
    listen: async function (o, x, y, w) { var h = $('.kh', o.K); if (h) h.remove(); o.title('塞回去！'); var e = put(o.fx, HORN, x - w * 1.1, y - w * 0.9, w * 0.8); F.snd('swish'); await G.anim(e, [{ transform: 'translate(-50%,-50%) rotate(-200deg) scale(1.3)' }, { transform: 'translate(' + (w * 1.1 - w * 0.4) + 'px,' + (w * 0.9 - w * 0.36) + 'px) rotate(0deg) scale(.7)' }], { duration: 320 * o.v, fill: 'forwards', easing: 'ease-in' }); F.snd('gulp'); Mon.mood(o.K, 'scared'); G.anim(o.K.firstChild, [{ transform: 'none' }, { transform: 'scale(1.35,.9)' }, { transform: 'scale(1.2,1.2)' }], { duration: 260, fill: 'forwards' }); G.sayAt(o.K, '唔唔唔——！', 700); await F.wait(420 * o.v); e.remove(); },
    gai: async function (o, x, y, w) { o.title('圈起來！'); F.snd('circle'); var e = put(o.fx, Sheet.pen('circle'), x, y, w * 1.35); e.classList.add('ring2'); o.K.insertAdjacentHTML('beforeend', BL); G.sayAt(o.K, '我回去訂正啦！', 800); await F.wait(560 * o.v); e.remove(); },
    book: async function (o, x, y, w) { o.title('字塔壓頂！'); var l = G.sh.q.filter(function (q) { return q.res && q.res.v === 'ok' && !q.pads[0].empty(); }).slice(0, 5), z = w * 0.5; Mon.mood(o.K, 'scared'); l.forEach(function (q, i) { var e = put(o.fx, '<span class="tile">' + Pad.svg(q.pads[0].save(), { width: 7 }) + '</span>', x, y - w * 0.12 - i * z * 0.92, z); G.anim(e, [{ transform: 'translate(-50%,' + -innerHeight + 'px) rotate(' + (i % 2 ? -30 : 30) + 'deg)' }, { transform: 'translate(-50%,-50%) rotate(' + (i % 2 ? -3 : 3) + 'deg)' }], { duration: 240, delay: i * 95 * o.v, fill: 'backwards', easing: 'ease-in' }).then(function () { F.snd('stamp'); F.shake(o.K, 6); }); }); await F.wait((260 + l.length * 95) * o.v); G.anim(o.K.firstChild, [{ transform: 'none' }, { transform: 'scale(1.3,.35)' }], { duration: 110, fill: 'forwards' }); F.snd('splat'); await F.wait(260 * o.v); $$('.kop', o.fx).forEach(function (e) { e.remove(); }); },
    col: async function (o, x, y, w) { o.title('大尺一揮！'); var e = put(o.fx, RULER, x, y, w * 2.4); await G.anim(e, [{ transform: 'translate(-50%,-300%) rotate(-70deg)' }, { transform: 'translate(-50%,-60%) rotate(4deg)' }], { duration: 300 * o.v, fill: 'forwards', easing: 'ease-in' }); F.snd('splat'); F.shake(o.fx, 10); G.anim(o.K.firstChild, [{ transform: 'none' }, { transform: 'scale(1.45,.2)' }], { duration: 90, fill: 'forwards' }); await F.wait(330 * o.v); e.remove(); },
    word: async function (o, x, y, w) { var d = G.cur.x.draw || {}, b = Object.keys(d).map(function (i) { return d[i]; }).sort(function (a, c) { return c.length - a.length; })[0], has = b && b.length > 40, e = put(o.fx, has ? '<span class="dood">' + Crew.svg(b, { lv: 1, mood: 'fierce' }) + '</span>' : '<span class="ansb">答：飛走了！</span>', x - w * 0.2, y, w * 1.1); o.title(has ? '你畫的也來了！' : '答：飛走了！'); F.snd('boing'); await G.anim(e, [{ transform: 'translate(-' + innerWidth + 'px,-160%) rotate(-40deg)' }, { transform: 'translate(-60%,-50%) rotate(8deg) scale(1.2)' }], { duration: 420 * o.v, fill: 'forwards', easing: 'ease-in' }); F.snd('hit'); F.burst(x, y, { n: 16, spread: 140 }); await F.wait(260 * o.v); e.remove(); },
    big: async function (o, x, y, w) { o.title('考卷飛機！'); var e = put(o.fx, '<svg viewBox="0 0 140 80">' + pt('M4 40L136 8L78 74L58 50Z', '#fffdf7', 5) + pt('M136 8L58 50L54 72L70 62', '#e8dcc0', 5) + pt('M40 40l34 -9M48 45l34 -14', 0, 3, '#b9b2a3') + '</svg>', x, y + w * 0.3, w * 1.5); F.snd('swish'); await G.anim(e, [{ transform: 'translate(-' + innerWidth + 'px,120%) rotate(12deg)' }, { transform: 'translate(-50%,-10%)' }], { duration: 460 * o.v, fill: 'forwards', easing: 'ease-out' }); F.snd('hit'); await F.wait(160 * o.v); G.anim(e, [{ transform: 'translate(-50%,-10%)' }, { transform: 'translate(20%,-700%) rotate(-18deg) scale(.3)' }], { duration: 700, fill: 'forwards' }); }
  };
  G.on('ko', async function (o) { var f = KO[kind()]; if (!f) return; o.v = F.calm ? 0.3 : o.fast ? 0.4 : 1; var a = F.at(o.K); await f(o, a[0], a[1], o.K.offsetWidth); });

  /* ---------- 獎狀 ---------- */
  function date(d) { var t = new Date(d * 864e5); return (t.getUTCMonth() + 1) + ' 月 ' + t.getUTCDate() + ' 日'; }
  function cert(c, cls) { return '<div class="kdCert ' + (cls || '') + '"><div class="ci"><h3>獎　狀</h3><p>四年級' + P.SUBJ[c.s] + '　第' + (CN[c.no - 1] || c.no) + '次大考</p><p class="cs"><b>' + c.a + '</b> 分' + (c.b > c.a ? '　訂正以後 <b class="b">' + c.b + '</b> 分' : '') + '</p><p>' + c.n + ' 題，一題一題自己寫完，<br>' + (c.b > c.a ? '錯的也全部救回來了。' : '每一題都站起來了。') + '</p>' + (c.ink ? '<p class="cb1">寫得最漂亮的字<i>' + Pad.svg(c.ink, { width: 5 }) + '</i></p>' : '') + '<div class="cf"><span>' + date(c.d) + '</span><span>隊長</span><i class="chop">' + Pad.svg(G.crew.cap ? G.crew.cap.ink : '', { width: 9, color: '#fff' }) + '</i></div></div></div>'; }
  G.on('end', function (o) {
    if (kind() !== 'big') return; var c = K.cert[K.cert.length - 1]; if (!c || c.no !== K.no) return; c.b = G.sh.now || G.cur.score; if (G.cur.best) c.ink = G.cur.best.ink; G.save();
    var e = el(cert(c, 'new')); o.loot.insertBefore(e, o.loot.firstChild); o.loot.insertBefore(el('<p class="certT">獎狀收在「隊員名冊」，隨時可以翻出來看。</p>'), e.nextSibling); var s = $('.chop', e); s.style.visibility = 'hidden';
    setTimeout(async function () { if (!s.isConnected) return; var cap = el('<i class="stmp">' + G.capSvg({ mood: 'fierce' }) + '</i>'); s.parentNode.appendChild(cap); await G.anim(cap, [{ transform: 'translate(-90px,-190px) rotate(-20deg)' }, { transform: 'translate(0,-210px)', offset: 0.45 }, { transform: 'translate(0,0) scale(1.1,.8)' }], { duration: 620, easing: 'ease-in' }); if (!s.isConnected) return; s.style.visibility = ''; F.snd('stamp'); F.shake(e, 8); var a = F.at(s); F.burst(a[0], a[1], { n: 14, colors: ['#d92b2b', '#ffd23e'], spread: 90 }); await G.anim(cap, [{ transform: 'none' }, { transform: 'translate(-110px,-40px)' }], { duration: 300, fill: 'forwards' }); cap.classList.add('ok'); }, F.calm ? 60 : 700);
  });
  G.hooks.end.unshift(G.hooks.end.pop()); // 一樣排到最前面
  G.on('roster', function (o) {
    if (o.page !== 'team' || !K.cert.length) return; var b = el('<div class="certs"><h2>獎狀<small>點一下，拿出來看</small></h2><div>' + K.cert.slice().reverse().map(function (c, i) { return '<button type="button" data-i="' + i + '"><b>第' + (CN[c.no - 1] || c.no) + '次大考</b>' + P.SUBJ[c.s] + '　' + c.b + ' 分</button>'; }).join('') + '</div></div>'), cc = $('.capcard', o.book); cc.parentNode.insertBefore(b, cc.nextSibling);
    $$('button', b).forEach(function (x) { x.onclick = function () { F.snd('page'); var p = Sheet.panel({ close: true, html: cert(K.cert[K.cert.length - 1 - x.getAttribute('data-i')]) }); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); }; });
  });

  /* ---------- 以前的考卷（考卷夾、昨天的考卷）：照當天那一種印 ---------- */
  function still(h, d, paper) {
    var k = h.k && SHEET[h.k] && h.k !== 'mix' && h.k !== 'sec' /* 樣子和小考卷一樣 */ ? h.k : 'quiz', s = P.SUBJ[h.s], look = SHEET[k](s, h.bn ? nth(h.bn) : ''), o = { cls: 'k-' + k, title: h.k === 'mix' || h.k === 'sec' ? '四年級' + label(h) : k === 'quiz' ? '' : k === 'big' ? '四年級' + label(h) : label(h), html: look.html };
    paper.secs.forEach(function (x, i) { dress(k, x, i); });
    return { sheet: o, done: function (sh, live) {
      live = live || []; sh.q.forEach(function (q) {
        var i = q.i, r = d.res[i], b, t; if (k === 'gai' && q.it.type === 'gai') { lead(q); if (live.indexOf(i) < 0 && !d.woke[i]) stamp(q, d.fix[i] ? 'fix' : i === d.best ? 'best' : sort(r), true); t = $('.jia', q.el); if (t) t.remove(); }
        if (k === 'book' && (b = $('.kdBk', q.el))) { b.classList.remove('kdOn'); if (q.it.boxes.length > 1) b.classList.add('kd2'); if (live.indexOf(i) >= 0) b.classList.add('kdOn', 'kdHd'); else { t = d.tr && d.tr[i]; if (t) $('.kdTr', b).insertAdjacentHTML('beforeend', Pad.svg(t, { cls: 'was', color: '#6d6480', width: 3, box: [100, 100] })); else if (!d.tr) $('.kdTr', b).classList.add('kdPl'); } }
        if (k === 'word' && (b = $('.draw', q.el)) && d.dr && d.dr[i]) { b.classList.add('has'); b.insertAdjacentHTML('beforeend', Pad.svg(d.dr[i], { cls: 'was', color: '#3a3f4b', width: 0.55, box: [100, b.offsetHeight / b.offsetWidth * 100 || 30] })); }
      }); if (k === 'col') soon(sh);
    } };
  }
  function soon(sh) { var n = 0; (function go() { if (sh.el.isConnected && sh.el.offsetWidth) { tidy(sh); if (document.fonts) document.fonts.ready.then(function () { if (sh.el.isConnected) tidy(sh); }); } else if (n++ < 60) setTimeout(go, 20); })(); } // 貼上畫面以後才量得到寬度；字型載入以後再量一次
  /* 直式卷：算式一行放得下就不斷行，放不下就縮小、換行，不能被切掉。文字題（「在 978 1561 裡……」）一題一行 */
  function tidy(sh) {
    sh.paper.secs.forEach(function (s) { var l = $$('.q-num', s.el); s.el.classList.toggle('kdOne', !l.length || l.some(function (e) { return !$('.work', e) || /[\u4e00-\u9fff]{3}/.test($('.txt', e).textContent); })); });
    $$('.q-num .txt', sh.el).forEach(function (t) {
      var q = t.closest('.q'), r = document.createRange(), over = function () { var k = q.getBoundingClientRect(), z = k.width / (q.offsetWidth || 1) || 1; return (r.getBoundingClientRect().right - k.right) / z + 8; }, d, w; t.classList.remove('kdWr'); t.style.fontSize = ''; r.selectNodeContents(t); if (t.closest('.kdOne')) return;
      if ((d = over()) > 0) { w = parseFloat(getComputedStyle(t).fontSize); t.style.fontSize = Math.max(21, Math.floor(w * (1 - d / (r.getBoundingClientRect().width / (q.getBoundingClientRect().width / (q.offsetWidth || 1) || 1))))) + 'px'; if (over() > 0) { t.style.fontSize = ''; t.classList.add('kdWr'); } }
    });
    $$('.q-num .ansRow', sh.el).forEach(function (e) { var l = [].map.call(e.children, function (c) { return c.classList.contains('box') ? 'b' : 'l'; }).join(''); e.classList.toggle('kdAb', /^l(lb){2,}$/.test(l)); }); // 答：商 □ 餘 □ → 上下對齊
  }

  /* ---------- 首頁：今天是哪一種、自己換一種、大考卷蓋了幾格 ---------- */
  var at = null, menu = null; // 現在的首頁、打開著的選單
  function pick(s, k) { K.pick = { d: G.today, s: s, k: k, n: today(s) }; G.save(); }
  function kindNow(s, half) { var h = half && half.s === s; return { h: !!h, k: h ? half.k || 'quiz' : kindOf(s) }; }
  G.on('home', function (o) {
    document.body.removeAttribute('data-kind'); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} at = o; menu = null;
    var hb = $('[data-go=half]', o.app); if (hb && o.half && o.half.k && !G.handed(o.half)) hb.firstChild.nodeValue = '接著寫' + (o.half.k === 'big' ? '大考卷' : o.half.k === 'quiz' ? P.SUBJ[o.half.s] + '小考卷' : (INFO[o.half.k] || INFO.quiz).n);
    var sb = $('.subs', o.app), y = $('.yOne', o.app), lk; if (!sb) return; // 桌上還擺著昨天的考卷：先叫醒他們，還沒有要選考卷
    sb.classList.add('kdSubs'); sb.appendChild(swap(o)); if (o.small) $$('.sub.small small', sb).forEach(function (e) { e.textContent = e.textContent.replace(/個答案$/, '題'); }); if (y) { lk = $('.yLk', y); lk.insertAdjacentElement('beforebegin', el('<div class="kdRw"></div>')); $('.kdRw', y).appendChild(lk); $('.kdRw', y).appendChild(swap(o)); } paint();
  });
  function fresh() { // 聲音打開、關掉，或是現在才知道會不會念：首頁和選單跟著換
    if (at && at.app.isConnected && $('.subs', at.app)) paint(); if (menu && menu.body.isConnected) fill();
  }
  function paint() {
    var o = at, y = $('.yOne .sub1', o.app), p = K.pick; if (p && p.k === 'listen' && p.d === G.today && !hear() && (can !== null || F.mute())) { K.pick = null; G.save(); } // 選了聽寫卷，可是聲音關掉了
    ['cn', 'ma'].concat(['na', 'so'].filter(function (s) { return kindNow(s, o.half).k === 'big'; })).forEach(function (s) {
      var b = $('.sub.s-' + s, o.app), w = kindNow(s, o.half), k = w.k, sm = b && $('small', b), i = b && $('.kp', b), zz; if (!b) return; if (b.kd0 === undefined) b.kd0 = sm.textContent; zz = b.classList.contains('ncell') ? (o.small ? '他在這裡！' : b.kd0) : /睡/.test(b.kd0) ? '有隊員在睡覺' : '';
      b.classList.add('hask'); b.classList.toggle('kdBg', k === 'big'); sm.innerHTML = '<u>' + name(k) + '</u>' + (w.h || k === 'big' && K.big ? G.handed(w.h ? o.half : K.big) ? '改到一半' : '寫到一半' : zz || '<span>' + INFO[k].d + '</span>'); if (i) i.remove(); b.insertAdjacentHTML('beforeend', '<i class="kp">' + MINI[k]() + '</i>'); b.setAttribute('aria-label', P.SUBJ[s] + '　' + name(k));
    });
    if (y) { var s = y.getAttribute('data-one'), k = kindNow(s, o.half).k; if (TURN[s]) { y.classList.add('kdYs'); y.innerHTML = '<span>寫今天的' + P.SUBJ[s] + '考卷<small>' + name(k) + '</small></span><i class="kp">' + MINI[k]() + '</i>'; } }
  }
  /* 「換一種考卷」：旁邊一張灰色的小大考卷，每寫完一張蓋一格，六格都蓋了就換成彩色的 */
  function swap(o) {
    var n = Math.min(EVERY, EVERY - more()), ripe = n >= EVERY || !!K.big, i, h = '', b, c; if (K.big) n = EVERY; for (i = 0; i < EVERY; i++) h += '<i' + (i < n ? ' class="on"' : '') + '></i>';
    b = el('<button type="button" class="kdSw' + (ripe ? ' kdFul' : '') + '" aria-label="換一種考卷。' + (K.big ? '大考卷寫到一半' : ripe ? '有大考卷可以寫' : '大考卷蓋了 ' + n + ' 格，一共 6 格') + '"><b>換一種<br>考卷</b><span class="kdBx"><i class="kdBp">' + MINI.big() + '</i><span class="kdSq">' + h + '</span></span></button>'); b.onclick = function () { picker(o.half); };
    if (n > (K.sq || 0) && !K.big) { c = $$('.kdSq i', b)[n - 1]; if (!F.calm) { c.classList.add('kdNew'); setTimeout(function () { if (c.isConnected && c.getClientRects().length) F.snd('stamp'); }, 820); } } setTimeout(function () { if (K.sq !== n) { K.sq = n; G.save(); } }, 0); return b;
  }
  function picker(half) { F.snd('page'); menu = Sheet.panel({ cls: 'pick', close: true, html: '<div class="kdPi"></div>' }); menu.half = half; menu.el.addEventListener('click', function (e) { if (e.target === menu.el) menu.close(); }); fill(); }
  function fill() {
    var half = menu.half, m = more(), nov = can === false ? '這台不會念' : F.mute() ? '先打開聲音' : hear() ? '' : '再等一下', h = '<h3>今天想寫哪一種？</h3>' + (half ? '<p class="pkn">「' + (half.k === 'big' ? '大考卷' : (INFO[half.k] || INFO.quiz).n) + '」寫到一半，' + (half.k === 'big' ? '換別張也沒關係，會幫你留著。' : '換別張就會收走喔。') + '</p>' : '');
    ['cn', 'ma', 'na', 'so'].forEach(function (s) { /* 自然、社會也有大考卷 */
      var t = kindOf(s); h += '<h4 class="s-' + s + '">' + P.SUBJ[s] + '</h4><div class="kcs">' + TURN[s].concat('big').map(function (k) {
        var hf = half && half.s === s && (half.k || 'quiz') === k || k === 'big' && K.big && K.big.s === s, why = k === 'big' && !hf ? K.big ? '另一科寫一半' : '' /* 大考卷不鎖了，想考就選；每 6 張發一次照舊 */ : k === 'listen' && !hf ? nov : '';
        return '<button type="button" class="kc' + (why ? ' no1' : '') + '" data-ps="' + s + '" data-k="' + k + '"' + (why ? ' disabled' : '') + '>' + (hf ? '<em>寫一半</em>' : t === k ? '<em>今天</em>' : '') + '<i>' + MINI[k]() + '</i><b>' + INFO[k].n + '</b><small>' + (why || INFO[k].d) + '</small></button>';
      }).join('') + '</div>';
    });
    $('.kdPi', menu.body).innerHTML = h; $$('.kc', menu.body).forEach(function (b) { b.onclick = function () { var s = b.getAttribute('data-ps'), k = b.getAttribute('data-k'); if (b.disabled) return; if (half && half.s === s && (half.k || 'quiz') === k) return G.start(s, half); pick(s, k); G.start(s); }; });
  }
  window.Kinds = { into: function (e, half) { menu = { body: e, half: half, close: function () {} }; fill(); } /* 把選單放進抽屜裡（desk1.js） */, need: column, info: INFO, mini: MINI /* maker.js 要加一種「自己出的考卷」的小圖 */, of: kindOf, more: more, pick: pick, label: label, still: still, hear: hear, can: function () { return can; } };
})();
