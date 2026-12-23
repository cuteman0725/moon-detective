/* =====================================================================
   明天的信：頭目逃走以前掉了一封信（收尾畫面），隔天第一眼就是那封信在桌上跳，按一下撕開，新的頭目從裡面跳出來。
   存在 paperV1 的 crew.mail＝拆到哪一天的信。沒有寫過考卷就沒有信。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, crew = G.crew;
  /* 收尾畫面「明天」那一塊 */
  G.tomorrow = function () {
    return '<button type="button" class="mail" aria-label="明天的信">' + G.letter(G.today + 1) + '<span>頭目逃走前，掉了一封信。<br><b>' + G.boss(G.today + 1).i.hint + '</b><br><small>明天在桌上等你拆</small></span></button>';
  };
  G.on('end', function () { var m = G.$('.mail'); if (m) m.onclick = function () { F.snd('wake'); F.shake(G.$('.letter', m), 10); G.sayAt(m.firstChild, '還不能拆，明天見！', 1300); }; });
  /* 隔天的首頁 */
  G.on('home', function (x) {
    if (x.did.length || x.owe /* 還有人等著救，先不拆信 */ || !x.prev || crew.mail === G.today || G.night && G.night.v) return; /* 有人被抓走的時候，信是小偷寄的（night.js） */ var b = G.$('.cast .lead', x.app), s = G.$('.slip .story', x.app), old = s.innerHTML, busy = false; if (!b) return;
    b.classList.add('env'); b.setAttribute('aria-label', '拆信'); b.innerHTML = G.letter(G.today); s.innerHTML = '<h2>' + (G.today - x.prev.d === 1 ? '昨天的信到了！' : '有一封信在等你！') + '</h2><p>' + x.lead.i.hint + '<br>按一下，拆開看看是誰。</p>';
    var hop = setInterval(function () { if (!b.isConnected || busy) { clearInterval(hop); return; } if (!F.calm && !G.$('.pnBg')) G.anim(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: 0.2 }, { transform: 'translateY(-16px) rotate(-6deg)', offset: 0.5 }, { transform: 'rotate(4deg)', offset: 0.75 }, { transform: 'none' }], { duration: 520 }); }, 1500);
    b.onclick = async function () {
      if (busy) return; busy = true; crew.mail = G.today; G.save(); var a = F.at(b), l = b.firstChild; F.snd('wake'); F.shake(b, 12); await F.wait(F.calm ? 60 : 420); if (!b.isConnected) return;
      F.snd('page'); F.burst(a[0], a[1], { n: 14, colors: ['#fff6dc', '#e8372c', '#f2dfb0'], spread: 130 }); G.anim(l, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3,.2) rotate(8deg)', opacity: 0 }], { duration: 200 });
      await F.wait(F.calm ? 40 : 160); if (!b.isConnected) return; b.classList.remove('env'); b.innerHTML = Mon.svg(x.lead, 'smirk', { crown: true }); b.setAttribute('aria-label', x.lead.n); F.snd('boing');
      G.anim(b.firstChild, [{ transform: 'translateY(30px) scale(.2)' }, { transform: 'translateY(-70px) scale(1.1,1.25) rotate(-8deg)', offset: 0.45 }, { transform: 'scale(1.25,.8)', offset: 0.8 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
      s.innerHTML = old; G.anim(s, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); await F.wait(F.calm ? 60 : 420); if (!b.isConnected) return; G.sayAt(b, x.lead.i.cry + '<br>我是' + x.lead.n + '！', 2200);
      b.onclick = function () { F.snd('boing'); G.sayAt(b, '我是' + x.lead.n + '！<br>字很好吃！', 1700); };
    };
  });
})();
