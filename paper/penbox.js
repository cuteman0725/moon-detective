/* =====================================================================
   筆盒（外掛）：自己的筆，到處都看得到。筆的樣子和規則在 pens.js、絕招在 penmoves.js
     首頁    桌子前面就是筆盒：有哪些筆、下一枝是誰（剪影從下面長出顏色）、還差幾個字；按一下就換，隊長馬上把它拿在手上
     寫      筆尖上有一枝自己的筆跟著手指跑（觸控筆不用畫）；下面那條的邊也換成這枝筆的樣子
     決戰    隊員手上拿著寫他的那枝筆（crew.js 的 hold）；合體巨人是今天用過的筆的顏色，手上舉著那枝筆
     收尾    下一枝筆的剪影今天長高了多少
   沒有多存資料（都是 pens.js 的 pens）
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, was = 0;
  function theme() { document.body.setAttribute('data-pen', Pens.cur()); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }

  /* ---------- 首頁的筆盒 ---------- */
  /* 桌子前面的架子：先發位子和筆盒放在一起（crewbook.js 也會用） */
  G.shelf = function (part, first) { var d = G.$('.desk'), s = G.$('.shelf', d); if (!s) { s = G.el('<div class="shelf"></div>'); d.insertBefore(s, G.$('.plank', d)); d.classList.add('shelved'); } s.insertBefore(part, first ? s.firstChild : null); return part; };
  function trayNote(t, html) { var p = G.$('.trayNote', t); p.innerHTML = html; G.anim(p, [{ transform: 'translateY(4px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 180 }); }
  function nextNote() { var nx = Pens.next(); return nx ? (Pens.count() ? '下一枝：' : '') + '再寫對 <b>' + nx.left + '</b> 個新的字 → ' + Pens.hint(nx.p) : '八枝筆都是你的了！'; }
  function tray() {
    var nx = Pens.next(), t = G.el('<div class="tray"><b class="lab">我的筆盒</b><div class="trayRow">' + Pens.LIST.map(function (p) { var ok = Pens.open(p.id), n = nx && nx.p === p; return '<button type="button" class="tp' + (ok ? '' : n ? ' nx' : ' no') + '" data-pen="' + p.id + '" aria-label="' + (ok ? p.n : '還沒拿到的筆') + '">' + (n ? Pens.fill(p.id, Pens.frac(p)) : Pens.icon(p.id)) + '</button>'; }).join('') + '</div><p class="trayNote"></p></div>');
    function mark() { each(t.querySelectorAll('.tp'), function (b) { var id = b.getAttribute('data-pen'); b.classList.toggle('on', id === Pens.cur()); b.classList.toggle('new', Pens.news().some(function (p) { return p.id === id; })); }); }
    each(t.querySelectorAll('.tp'), function (b) { b.onclick = function () {
      var p = Pens.get(b.getAttribute('data-pen')), c; if (!Pens.open(p.id)) { F.snd('squeak'); F.shake(b, 5); trayNote(t, '再寫對 <b>' + (p.need - Pens.count()) + '</b> 個新的字，' + (nx.p === p ? '就拿到' + Pens.hint(p) + '！' : '他才會現身')); return; }
      Pens.pick(p.id); mark(); F.snd('pop'); trayNote(t, '<b>' + p.n + '</b>　' + p.say); G.anim(b, [{ translate: '0 0' }, { translate: '0 -26px', rotate: '14deg', offset: 0.5 }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' });
      c = G.$('.wk.capt'); if (!c) return; var fly = G.el('<div class="penFly">' + Pens.icon(p.id) + '</div>'); F.fly(fly, b, c, { ms: 360, arc: 60, scale: 0.8, spin: 360 }).then(function () { if (!c.isConnected) return; c.innerHTML = G.capSvg({ mood: 'happy', cls: 'cheer' }); F.bump(c, 1.12); F.snd('up'); });
    }; }); G.shelf(t); mark(); trayNote(t, nextNote());
  }

  /* ---------- 寫字的時候：筆跟著手指跑 ---------- */
  var tip = null, hideT = 0, on = null;
  function follow(e) { if (!tip) return; tip.style.transform = 'translate(' + e.clientX.toFixed(1) + 'px,' + e.clientY.toFixed(1) + 'px)'; }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'pen' || F.calm || !e.target.classList || !e.target.classList.contains('pad')) return; var p = Pad.list().filter(function (x) { return x.cv === e.target; })[0]; if (!p || p.locked || p.o.ink || Math.max(e.width || 0, e.height || 0) > 56) return;
    var id = p.o.pen || (p.empty() ? Pens.cur() : p.pen) || 'p'; if (!tip) { tip = G.el('<div class="penTip"><i></i></div>'); document.body.appendChild(tip); } if (tip.getAttribute('data-id') !== id) { tip.setAttribute('data-id', id); tip.firstChild.innerHTML = Pens.icon(id); }
    on = e.pointerId; clearTimeout(hideT); follow(e); tip.className = 'penTip down';
  }, true);
  document.addEventListener('pointermove', function (e) { if (on === e.pointerId) follow(e); }, { capture: true, passive: true });
  function lift(e) { if (on !== e.pointerId) return; on = null; tip.className = 'penTip up'; hideT = setTimeout(function () { tip.className = 'penTip'; }, 420); }
  document.addEventListener('pointerup', lift, true); document.addEventListener('pointercancel', lift, true);

  /* ---------- 掛上去 ---------- */
  theme();
  document.addEventListener('penpick', function () { theme(); var c = G.$('.foot .fcap'); if (c) { c.innerHTML = G.capSvg({ mood: 'happy', cls: 'cheer' }); F.bump(c, 1.2); } });
  G.on('home', function () { theme(); tray(); });
  G.on('write', function () { was = Pens.count(); var b = Pens.button(G.$('.foot')); b.classList.add('tall'); });
  /* 合體巨人：身體是今天用過的筆的顏色（用過好幾枝就混在一起），手上舉著今天最常用的那一枝 */
  G.on('giant', function (x) {
    var n = {}, l, st; G.sh.q.forEach(function (q) { q.pads.forEach(function (p) { if (!p.empty()) { var k = p.pen || 'p'; n[k] = (n[k] || 0) + 1; } }); }); l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); if (!l.length) return;
    st = [].concat.apply([], l.slice(0, 4).map(function (k) { return k === 'r' ? ['#e5383b', '#ff9f1c', '#ffd93d', '#2fb765', '#2f6fed'] : k === 'f' ? ['#e8372c', '#ffb020'] : k === 'n' ? ['#ff2fae', '#6a5bff'] : k === 'g' ? ['#c98a10', '#ffe27a', '#e3ac25'] : [Pens.hue(k)]; }));
    x.hull.insertAdjacentHTML('afterbegin', '<defs><linearGradient id="gpen" gradientUnits="userSpaceOnUse" x1="-2.6" y1="-3.6" x2="2.6" y2="0.6">' + st.map(function (c, i) { return '<stop offset="' + (st.length > 1 ? i / (st.length - 1) : 0) + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient></defs>');
    each(x.hull.querySelectorAll('path'), function (p, i) { if (i > 2) p.setAttribute('stroke', 'url(#gpen)'); });
    var g = G.el('<i class="gpen" style="left:' + 2.75 * x.u + 'px;top:' + -4.5 * x.u + 'px;height:' + 3.6 * x.u + 'px">' + Pens.icon(l[0]) + '</i>'); x.giant.insertBefore(g, x.giant.children[1] || null); G.anim(g, [{ transform: 'translate(-50%,-50%) rotate(-160deg) scale(0)' }, { transform: 'translate(-50%,-50%) rotate(-160deg) scale(0)', offset: 0.7 }, { transform: 'translate(-50%,-50%) rotate(226deg) scale(1.3)', offset: 0.9 }, { transform: 'translate(-50%,-50%) rotate(206deg)' }], { duration: x.at + 260 });
  });
  G.on('after', async function () { var np = Pens.news()[0]; if (np && (!window.Daily || Daily.turn('after') === 'pen')) await Pens.reveal(np); });
  /* 收尾：剪影今天長高了 */
  G.on('end', function (x) {
    var nx = Pens.next(), add = Pens.count() - was; if (!nx || !x.loot) return; var i = Pens.LIST.indexOf(nx.p), a = Pens.LIST[i - 1].need, old = Math.max(0, (was - a) / (nx.p.need - a)), e = G.el('<div class="penGrow">' + Pens.fill(nx.p.id, add > 0 ? Math.min(old, Pens.frac(nx.p)) : Pens.frac(nx.p)) + '<p>' + (add > 0 ? '今天多了 <b>' + add + '</b> 個新的字。<br>' : '') + '再 <b>' + nx.left + '</b> 個，' + Pens.hint(nx.p) + '就是你的！</p></div>');
    x.loot.insertBefore(e, G.$('.heal', x.loot) || G.$('.tomo', x.loot)); setTimeout(function () { var c = G.$('.co', e); if (c) c.style.clipPath = 'inset(' + (94 - Math.round(88 * Pens.frac(nx.p))) + '% 0 0 0)'; }, 700);
  });
})();
