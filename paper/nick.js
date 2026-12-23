/* =====================================================================
   隊長的名牌（外掛）：隊長舉著一塊空白木牌：「我還沒有名字，你幫我寫一個？」孩子手寫 1～3 個字（什麼字都可以，也可以畫圖），以後就掛在他身上
   什麼時候來   寫過 4 天以後，有一天在首頁舉牌子（按他就可以寫）。沒理他的話，隔幾天再舉一次，總共兩次；打開過、按「先不取」就不再問。隊員名冊隨時可以寫、可以改（crewbook.js 的「取綽號」）
   掛在哪裡     首頁、收尾、漫畫、名片。很小的時候（名冊的一格、寫考卷時下面那條）不畫，免得擋住字
   隊員         升到 3 級也會來要一塊，一天最多一個（規則在 rota.js 最後一行）
   Game.plate()   隊長的名牌 → 可以放進 Crew.svg(…, { extra }) 的 SVG 字串；還沒有名牌就是空字串
   存在 paperV1 的 crewbook：nick.cap ＝ { i 筆跡, s 第幾種牌子, d 哪天寫的 }（只存筆跡，不會傳出去）、nkAsk ＝ { d 最近哪天舉的, n 舉過幾天 }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, $ = G.$, B = G.store.crewbook, BLANK = { i: '', s: 0 }, ask = false, back = null, nick0 = G.nick, seat0 = G.seat;
  G.plate = function () { var t = B.nick.cap; return t && t.i ? Crew.plate(t).replace(/^<svg[^>]*>|<\/svg>$/g, '') : ''; }; /* 位置、大小由 crew.js 決定 */
  G.nick = function (k) { return nick0(k) || (k === 'cap' && ask && G.phase === 'home' ? BLANK : null); }; /* 舉著空白的牌子 */
  function days() { var o = {}; G.store.hist.forEach(function (h) { o[h.d] = 1; }); return Object.keys(o).length; }
  function want(x) { /* 今天要不要舉牌子：隊長手上沒有別的東西、今天沒有別的新鮮事 */
    var a = B.nkAsk || { d: 0, n: 0 }, par = G.store.par || {}; if (B.nick.cap || B.ask.cap || x.half || days() < 4 || par.last === G.today || document.body.classList.contains('cpDay') || G.capStay && G.capStay()) return false;
    if (a.d === G.today) return true; if (a.n >= 2 || a.n && G.today - a.d < 4) return false; /* 沒理他：隔幾天再舉一次就好 */ back = a; B.nkAsk = { d: G.today, n: a.n + 1 }; G.save(); return true;
  }
  /* 旁邊的位子今天有話要說（隊員被抓走、戰帖來了）：牌子改天再舉，不要兩件事擠在一起 */
  G.seat = function () { var r = seat0 && seat0(); if (r && r.hi && ask) { ask = false; if (back) { B.nkAsk = back; back = null; G.save(); } } return r || null; };
  G.on('plan', function (x) { back = null; ask = !!G.crew.cap && want(x); if (ask) x.hi = '我還沒有名字，<br>你幫我寫一個？'; });
  G.on('home', function (x) {
    var c = $('.wk.capt', x.app), t0; $('.scene', x.app).classList.toggle('nkAsk', ask); if (!c || !ask) return; t0 = c.onclick;
    c.onclick = async function (e) { if (!ask) return t0.call(c, e); F.snd('boing'); ask = false; if (!await G.naming(null)) { if (c.isConnected) { c.innerHTML = G.capSvg({ mood: 'happy' }); $('.scene', x.app).classList.remove('nkAsk'); G.sayAt(c, '好！想到了，<br>再到名冊幫我寫。', 1900); } return; }
      if (!c.isConnected) return; $('.scene', x.app).classList.remove('nkAsk'); c.innerHTML = G.capSvg({ mood: 'happy', cls: 'cheer' }); F.bump(c, 1.12); G.sayAt(c, '這是我的名字！', 1900); };
  });
})();
