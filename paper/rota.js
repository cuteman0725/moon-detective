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
  // 收尾前的大場面，一張考卷只出一種：數學一定是擂台；國語這一科一張合體密碼、一張擂台輪流；自然、社會是合體密碼。一開始寫就說定（中間重新整理也不會變）
  D.can.code = function () { var c = G.cur, s = c && c.s; return !!c && s !== 'ma' && (s !== 'cn' || !(G.store.hist.filter(function (h) { return h.s === 'cn'; }).length % 2)); };
  D.can.punch = function () { var c = G.cur, s = c && c.s; return s === 'ma' || s === 'cn' && !D.can.code(); };
  ['code', 'punch', 'pen', 'photo', 'nick'].forEach(function (k) { var f = D.can[k]; D.can[k] = function (tm) { return !(window.Story && Story.fresh && Story.fresh()) && f.call(D, tm); }; }); /* 有新的一集漫畫的那張考卷，漫畫就是收尾；擂台、密碼、打完的獎勵先休息，寫第二張或漫畫演完了照舊輪流 */
  G.on('write', function () { D.turn('fin'); });
  /* 綽號一天最多問一個（今天已經問過的、隊長剛寫過名牌的，都算） */ var nick0 = D.can.nick; D.can.nick = function () { var a = G.store.crewbook.ask; return !Object.keys(a).some(function (k) { return a[k] === G.today; }) && nick0(); };
})();
