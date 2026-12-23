/* =====================================================================
   輪流出場（管外掛的外掛）：玩法越加越多，全部一起出場會太長、太亂，也會每天都一樣。載入時在 script 標籤上寫：
     data-daily="teach"      開場：一天一種，排隊輪流
     data-turn="paper:prank" 考卷：一張一種，排隊輪流（paper 是哪一隊，可以有好幾隊，例如 after:photo＝打完的獎勵）
     data-from="3"           慢慢打開：寫完 2 張考卷以後（第 3 張起）才出現。一次只學一件新的事
   外掛本身不用改：載入的時候用 Game.on 掛的函式，會自動看輪到誰。
     Daily.can.名字 = function (隔天的事嗎) { return 有沒有東西可以玩 }，沒有就換下一個
     Daily.on(名字)   這個外掛現在有沒有出場
   【開場】只管 GATE 那幾個時機；考卷上的、名冊裡的照樣動，因為那些要先有開場留下的東西才會出現。
     **今天還沒寫考卷，看今天輪到誰；寫完就看明天輪到誰**（收尾是在預告明天）。收尾說好的，隔天一定會演。
     Daily.today()    今天輪到的名字（'' 是沒有）　　Daily.next()  明天輪到的（第一次問的時候就說定了）
     Daily.busy.名字 = function () { return 事情演到一半了嗎 }：演到一半的（例如有人還被抓走）會一直留著，演完才換別人
   【考卷】Daily.turn('paper') 這張考卷輪到誰。寫到一半重新整理也是同一個；同一天寫第二張就換下一個。名冊（roster、card）和首頁（home）不受影響
     Daily.papers()   寫完幾張考卷
     Daily.force      試玩用：{ day: 'night', paper: 'prank' } 固定出場哪一個
   存在 crew.daily = { d 哪一天, t 那天輪到誰, n 說好隔天輪到誰, b }、crew.turn = { 隊名: { n 第幾張考卷, t 輪到誰 } }。放在 app.js 後面、其他外掛前面。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, add = G.on, list = [], from = {}, turns = {}, GATE = { before: 1, plan: 1, home: 1, open: 1, after: 1, end: 1, leave: 1 }, FREE = { home: 1, roster: 1, card: 1 }, D = window.Daily = { can: {}, busy: {}, list: list, from: from, turns: turns, force: {} };
  function wrote(d) { return G.store.hist.some(function (h) { return h.d === d; }); }
  D.papers = function () { return G.store.hist.length; };
  function ok(t, tm) { try { return !D.can[t] || D.can[t](!!tm) !== false; } catch (e) { return false; } }
  function busy() { for (var i = 0; i < list.length; i++) { try { if (D.busy[list[i]] && D.busy[list[i]]()) return list[i]; } catch (e) {} } return ''; }
  function open(t) { return !from[t] || no() >= from[t]; }
  function after(l, at, tm) { for (var i = 1, k, n = l.length; i <= n; i++) { k = l[(at + i + n) % n]; if (open(k) && ok(k, tm)) return k; } return ''; }
  function here() { return G.phase === 'home' ? null : G.cur; } // 正在寫（或剛寫完）的這一張；回到桌上就換下一張
  function no() { var c = here(); return c ? c.no = c.no || D.papers() + 1 : D.papers() + 1; } // 現在是第幾張考卷（交卷以後還是同一張）
  add('write', function () { no(); }); // 一開始寫就先記住是第幾張

  /* ---------- 開場：一天一種 ---------- */
  D.today = function () {
    if (D.force.day != null) return D.force.day; var c = G.crew, d = SRS.dayNum(), s = c.daily, t; if (!list.length || !c.cap) return ''; if (s && s.d === d && (!s.t || list.indexOf(s.t) >= 0)) return s.t;
    if (!G.store.hist.some(function (h) { return h.d < d; })) return ''; // 第一天只有考卷，不要一次出現太多東西
    t = busy(); if (!t && s && s.n && s.d < d && list.indexOf(s.n) >= 0 && ok(s.n)) t = s.n; // 昨天收尾說好的
    if (!t && s && s.t && s.d < d && !wrote(s.d) && ok(s.t)) t = s.t; // 上次輪到它，可是那天沒寫考卷：再給它一次
    if (!t) t = after(list, s ? list.indexOf(s.n || s.t) : -1); c.daily = { d: d, t: t, n: '' }; G.save(); return t;
  };
  D.next = function () {
    if (D.force.day != null) return D.force.day; var c = G.crew, d = SRS.dayNum(), s, b; if (!list.length || !c.cap) return ''; D.today(); s = c.daily; if (!s || s.d !== d) s = c.daily = { d: d, t: '', n: '' };
    b = busy(); if (b) { if (s.n !== b) { s.n = b; G.save(); } s.b = 1; return b; } if (s.b) { s.b = 0; s.n = ''; } if (s.n && ok(s.n, true)) return s.n; // b＝因為演到一半才留著的：演完了就重新排
    s.n = after(list, list.indexOf(s.t), true); G.save(); return s.n;
  };

  /* ---------- 考卷：一張一種 ---------- */
  D.turn = function (g) {
    if (D.force[g] != null) return D.force[g]; var l = turns[g] || [], c = G.crew, a = c.turn = c.turn || {}, s = a[g], n = no(), cur = here(); if (!l.length || !c.cap) return ''; if (cur && cur.turns && g in cur.turns) return cur.turns[g];
    if (!(s && s.n === n && (!s.t || l.indexOf(s.t) >= 0 && ok(s.t)))) { var w = window.Spice && Spice.turn(g); /* 今天想上的那一種先（spice.js 的表），不能玩、剛玩過就照輪流 */ s = a[g] = { n: n, t: w && l.indexOf(w) >= 0 && w !== (s && (s.t || s.p)) && open(w) && ok(w) ? w : D.pick && D.pick(g, l) !== undefined ? D.pick(g, l.filter(function (k) { return open(k) && ok(k); })) /* 這一隊自己挑（rota.js） */ : after(l, s ? l.indexOf(s.t || s.p) : -1), p: s ? s.t || s.p : '' }; if (D.took) D.took(g, a[g].t, n); G.save(); } // p＝上一個輪到的（這一張沒有東西可以玩，下次從那裡接著輪）
    if (cur) (cur.turns = cur.turns || {})[g] = s.t; return s.t;
  };
  D.on = function (t) { if (!open(t)) return false; if (list.indexOf(t) >= 0) return (wrote(SRS.dayNum()) ? D.next() : D.today()) === t; for (var g in turns) if (turns[g].indexOf(t) >= 0) return D.turn(g) === t; return true; };
  G.on = function (k, f) {
    var s = document.currentScript, t = s && s.getAttribute('data-daily'), u = s && (s.getAttribute('data-turn') || '').split(':'), n = s && +s.getAttribute('data-from') || 0, id = t || u && u[1] || (n ? s.getAttribute('src').replace(/^.*\/|\.js.*$/g, '') : ''), free;
    if (t && list.indexOf(t) < 0) list.push(t); if (u && u[1]) { turns[u[0]] = turns[u[0]] || []; if (turns[u[0]].indexOf(u[1]) < 0) turns[u[0]].push(u[1]); } if (n) from[id] = n; free = t && !GATE[k] || u && u[1] && FREE[k];
    add(k, !id ? f : function (x) { return (free ? open(id) : D.on(id)) ? f(x) : undefined; });
  };
})();
