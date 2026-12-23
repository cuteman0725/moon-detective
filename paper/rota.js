/* 每天輪流的開場，什麼時候有東西可以玩（規則在 daily.js） */
(function () {
  'use strict';
  var G = window.Game, D = window.Daily;
  D.turns.after = ['pen', 'photo', 'nick']; D.can.pen = function () { return !!Pens.news()[0]; }; D.can.photo = function () { return !D.from.crewbook || D.papers() >= D.from.crewbook; }; D.can.nick = function () { var b = G.store.crewbook; return G.team().some(function (o) { return o.lv >= 3 && o.last === G.today && !b.nick[o.k] && !b.ask[o.k]; }); }; // 打完的獎勵：一張考卷只出一種
  D.busy.night = function () { return !!G.night.v && G.today - G.night.v.d < 3; }; D.can.night = function (tm) { return tm || !!G.night.v; }; // 有人還被抓走，這兩天先去救他；一直沒寫到那一科就先換別的（他會等，輪到的時候再說）
  D.can.yester = function (tm) { return Yester.has(tm); }; // 昨天的考卷要有紅圈
  D.can.teach = function (tm) { var C = Teach.data; return tm ? Pupil.comer(C, G.store.hist, G.today + 1) >= 0 : !Pupil.today(C, G.today) && Pupil.comer(C, G.store.hist, G.today) >= 0; }; // 有頭目要來拜師
  // 考卷上的花樣：一張考卷輪一種。頭目自己抄的、自己念的那兩種，一開始就是他的戲，不用再搗蛋；大考有封面要翻，也不搗蛋；翻面只有題型多的考卷才翻得起來
  D.can.prank = function () { var k = G.cur && G.cur.kind; return !(G.cur && G.cur.again) /* 「再來一張」一打開就要能寫 */ && k !== 'gai' && k !== 'listen' && k !== 'big'; }; D.can.star = function () { return true; }; D.can.flip = function () { var k = G.cur && G.cur.kind; return !k || k === 'quiz'; };
  /* 一張考卷最多一個特別玩法，規則都在這裡（D.turn('paper') 說今天這張輪到誰，其他的完全不出現）。
       trap 通緝令和腳印　star 星星　prank 搗蛋　mark 螢光筆　guess 射箭　flip 翻背面　cage 有人被關起來（布幕）　wake 便利貼「叫醒隊員」
     抓錯字、聽寫本身就是玩法，什麼都不加；生字簿只會被搗蛋。有人被小偷綁在這張考卷裡：那一件就是今天的玩法，別的都不加。
     挑最久沒出現的那一種；搗蛋至少隔兩張（大約三、四張一次），所以排的時候算早一點。存在 crew.pl ＝ { 名字: 上次是第幾張 } */
  D.turns.paper = ['cage', 'star', 'trap', 'prank', 'mark', 'guess', 'flip', 'wake'];
  var pl = G.crew.pl = G.crew.pl || {}, can0 = { prank: D.can.prank, star: D.can.star, flip: D.can.flip };
  function plain() { var c = G.cur, k = c && c.kind, v = G.night && G.night.v; return !c || k === 'gai' || k === 'listen' || !!(v && v.d < G.today && v.s === c.s); }
  function qs(f) { return !!(G.sh && G.sh.q.some(f)); }
  function num() { return G.cur && G.cur.s === 'ma' && G.cur.kind !== 'mine'; }
  D.can.star = function () { return !plain() && G.cur.kind !== 'book' && can0.star(); };
  D.can.flip = function () { return !plain() && can0.flip(); };
  D.can.prank = function () { var n = G.cur && G.cur.no || D.papers() + 1; return !plain() && can0.prank() && (pl.prank === undefined || pl.prank >= n || n - pl.prank >= 3); };
  D.can.trap = function () { return !plain() && num() && !!window.Trap && Trap.ready(); };
  D.can.mark = function () { return !plain() && num() && qs(function (q) { return q.it.expr && q.work && !!q.it.word; }); };
  D.can.guess = function () { return !plain() && num() && !!G.sh && Guess.pick(G.sh, G.cur.kind).length > 0; };
  D.can.cage = function () { return !plain() && G.cur.kind !== 'book' && G.cur.kind !== 'mine'; };
  D.can.wake = function () { return !plain() && G.cur.kind !== 'book' && qs(function (q) { return q.rev; }); };
  D.pick = function (g, l) { if (g !== 'paper') return undefined; var at = function (k) { return pl[k] === undefined ? -99 : pl[k] - (k === 'prank' ? 2 : 0); }; return l.slice().sort(function (a, b) { return at(a) - at(b) || D.turns.paper.indexOf(a) - D.turns.paper.indexOf(b); })[0] || ''; };
  D.took = function (g, t, n) { if (g === 'paper' && t) pl[t] = n; };
  G.on('write', function (x) { // 便利貼、冒牌字的牌子：不是今天的玩法就拿掉（紅圈、OK 繃的字怪照舊）
    var t = D.turn('paper'), e = G.$('.note', x.sh.el); if (e && t !== 'wake') e.remove(); G.$$('.impo', x.sh.el).forEach(function (i) { i.remove(); });
  });
  // 收尾前的大場面，一張考卷只出一種：數學一定是擂台；國語這一科一張合體密碼、一張擂台輪流；自然、社會是合體密碼。一開始寫就說定（中間重新整理也不會變）
  D.can.code = function () { var c = G.cur, s = c && c.s; return !!c && s !== 'ma' && (s !== 'cn' || !(G.store.hist.filter(function (h) { return h.s === 'cn'; }).length % 2)); };
  D.can.punch = function () { var c = G.cur, s = c && c.s; return s === 'ma' || s === 'cn' && !D.can.code(); };
  ['code', 'punch', 'pen', 'photo', 'nick'].forEach(function (k) { var f = D.can[k]; D.can[k] = function (tm) { return !(window.Story && Story.fresh && Story.fresh()) && f.call(D, tm); }; }); /* 有新的一集漫畫的那張考卷，漫畫就是收尾；擂台、密碼、打完的獎勵先休息，寫第二張或漫畫演完了照舊輪流 */
  G.on('write', function () { D.turn('fin'); });
  /* 綽號一天最多問一個（今天已經問過的、隊長剛寫過名牌的，都算） */ var nick0 = D.can.nick; D.can.nick = function () { var a = G.store.crewbook.ask; return !Object.keys(a).some(function (k) { return a[k] === G.today; }) && nick0(); };
})();
