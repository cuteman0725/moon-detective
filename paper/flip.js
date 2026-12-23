/* =====================================================================
   考卷有正面和背面（外掛）：正面寫完先打一仗，隊伍把考卷翻過去，背面坐著今天的頭目。

     正面   國字、注音（數學：計算、選擇；自然社會：填充）→「交正面」：馬上改，寫對的字入隊。不說分數，寫錯的站在旁邊等
     翻面   入隊的字自己動手，每次的方法不一樣（WAYS，照寫過幾張考卷輪流，不是抽的）：
              吹翻、拉繩子、頭目自己不小心翻過去、折成紙飛機飛一圈再攤開（紙上會留下摺痕）。前兩次慢慢演，第三次以後快一倍（store.flipN 翻過幾次）
     背面   改錯字、選字（數學：應用題；自然社會：選擇）。淡淡透出正面的字跡。
            正面寫錯的在左上角「等你來救」的小框裡揮手（寫完一題，他們就跳一下；點他們會說「不急，我等你！」），不用一直掛在心上
            第幾個入隊，決定他站在哪一題、怎麼幫忙（JOB）：推開字怪的手、按住紙、扛橡皮擦、打燈、搧風。每寫一筆他就跟著做一下
            其他人在上面推頭目；寫完一題，墨水球就丟到頭目身上（只看有沒有寫，不看對錯）
            小幫手和他說的話都不能蓋到字、格子、橡皮擦（solid），找不到空的地方就不站、不說；手一碰到考卷，話就收起來
     決戰   「交背面決戰」：寫對一題，頭目就被往紙邊推一步，全對就掉下去
     分數   翻回正面，正面幾分＋背面幾分，加起來才是這張考卷的分數。訂正時要哪一面就自動翻到哪一面；
            訂正、收尾的時候，考卷最下面可以自己翻面看
   總題數、配分、一百分都和原本一樣（Paper.build 出一整張，這裡只決定哪一大題印在哪一面）。只有一面有題目的時候，就照原本的玩法。

   存在 draft.flip（寫到一半才有，交卷就沒了）：{ way 第幾種翻法, undo 正面的卡片改以前的進度（還原同一張考卷用）, res 正面每一題的批改結果, kd,
     later 看不清楚先放著的是第幾題, got・n・healed・joined 和 cur 裡的一樣（隊員、字怪只存 key）}
   用到的時機：write、wrote、see、side、won、score、end（app.js 開頭有寫）。樣式在 flip.css。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = window.FX, S = window.Sheet, P = window.Paper, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', B = document.body;
  function f() { return G.cur && G.cur.flip; }
  function backSec(s, subj) { return s.type === 'num' ? !!s.word : s.type === 'sel' ? subj !== 'ma' : s.type === 'gai' || s.type === 'tian'; }
  function sum(l) { return l.reduce(function (a, q) { return a + (q.res ? q.res.pts : 0); }, 0); }
  function ms(n) { return n * (F.calm ? 0.1 : G.cur && G.cur.fast ? 0.4 : f() && f().hasty ? 0.44 : 0.84); }
  function wait(n) { return F.wait(ms(n)); }
  /* 動畫：停在最後一格，下一段接著演（中間不會閃一下） */
  function mv(e, fr, n, ease) { if (F.calm || !e || !e.isConnected) return Promise.resolve(); var t = ms(n), a = e.animate(fr, { duration: t, easing: ease || 'ease-in-out', fill: 'forwards' }), o = e._mv; e._mv = a; if (o) o.cancel(); return new Promise(function (r) { a.onfinish = r; setTimeout(r, t + 700); }); }
  function still(e) { if (e && e._mv) { e._mv.cancel(); e._mv = null; } }
  function boss() { return G.boss(G.today); }

  /* ---------- 印在兩面 ---------- */
  G.on('write', function (x) {
    var sh = x.sh, cur = x.cur, s = cur.s, A = [], Q = []; B.removeAttribute('data-side'); B.classList.remove('flipping'); sh.paper.secs.forEach(function (z) { z.el.classList.add(backSec(z, s) ? 'pgB' : 'pgA'); }); sh.q.forEach(function (q) { (backSec(sh.paper.secs[q.sec], s) ? Q : A).push(q); });
    if (!A.length || !Q.length) return; var d = sh.el, old = x.half && x.half.flip, me = cur.flip = { a: A, b: Q, side: 0, undo: {}, way: G.store.hist.length % WAYS.length, buds: $('.foot .buds') };
    A.forEach(function (q) { var c = G.st.cards[q.it.id]; me.undo[q.it.id] = c ? JSON.parse(JSON.stringify(c)) : null; });
    var head = $('.head', d), note = head.nextElementSibling; if (note && note.classList.contains('note')) note.classList.add('pgA');
    head.classList.add('pgA'); head.insertAdjacentElement('afterend', el('<div class="bkHead pgB"><b class="bkT">四年級' + P.SUBJ[s] + '小考<small>背面</small></b><span class="bkTalk"></span><div class="bkRow"><span class="bkMates"></span><span class="bkBoss">' + Mon.svg(boss(), 'smirk', { crown: true }) + '</span></div></div>'));
    d.appendChild(el('<div class="pgEnd pgA"><span class="ear"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M0 0L120 90H0Z" fill="#33285c"/><g class="eyes"><circle cx="24" cy="60" r="12" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="53" cy="66" r="12" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="28" cy="57" r="5" fill="' + INK + '"/><circle cx="57" cy="63" r="5" fill="' + INK + '"/></g><path d="M0 0L120 90L104 12Q58 26 0 0Z" fill="#efe6d0" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/></svg></span><span>背面還有 ' + Q.length + ' 題，正面寫完再翻面</span></div>'));
    d.appendChild(el('<div class="pgEnd pgB"><span>第 2 面，共 2 面</span></div>')); d.appendChild(el('<button type="button" class="turnBtn"><b>↻</b> <span></span></button>')); $('.turnBtn', d).onclick = function () { if (f() && !f().busy && !$('.pnBg') && (G.phase === 'fix' || G.phase === 'end')) quick(1 - f().side); };
    // 跟著筆畫幫忙：接在考卷原本的時機後面
    var w0 = sh.o.onWrite, c0 = sh.o.onWipe, z0 = sh.o.onZoom; sh.o.onWrite = function (q, i, p, k) { w0(q, i, p, k); help(q, 'write'); }; sh.o.onWipe = function (q, i) { c0(q, i); help(q, 'wipe'); }; sh.o.onZoom = function (q, i, b, p) { z0(q, i, b, p); zoomHelp(q); };
    d.classList.add('two', 'halfway'); cur.k = 0.55;
    if (old) { resume(old); show(1); begin(true); } else show(0);
  });
  /* 現在是哪一面：題目、下面那一條、按鈕、標題 */
  function show(n) {
    var me = f(), sh = G.sh; me.side = n; sh.el.setAttribute('data-side', n ? 'b' : 'a'); B.setAttribute('data-side', n ? 'b' : 'a'); $('.turnBtn span', sh.el).textContent = n ? '翻回正面' : '翻到背面';
    if (G.phase === 'write' || G.phase === 'grade') sh.part = n ? me.b : me.a; if (!me.busy) Pad.refit(); /* 正在翻的時候紙是斜的，量出來的大小不對，翻完才重算 */ sh.balance(); if (G.phase === 'write') deckOf();
  }
  function deckOf() {
    var me = f(), sh = G.sh, h = $('#hand'), t = $$('.trk i'); if (!h) return; h.textContent = !me.side ? '交正面' : innerWidth < 500 ? '交卷決戰' : '交背面決戰'; /* 手機要塞得進一排 */ sh.q.forEach(function (q) { if (t[q.i]) t[q.i].style.display = sh.part.indexOf(q) < 0 ? 'none' : ''; }); G.left();
    G.bar(P.SUBJ[G.cur.s] + '考卷 ' + (me.side ? '背面' : '正面'), true); G.cur.face = !me.side ? '改正面！' : innerWidth < 500 ? '改背面！' : '背面決戰！'; G.cur.skip = me.side ? '跳到分數' : '直接翻面';
  }
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { var me = f(); if (me && me.side && G.sh && G.phase === 'write') place(); }, 260); });

  /* ---------- 正面改完：存起來 → 翻面 → 寫背面 ---------- */
  G.on('side', async function (x) {
    var me = f(), cur = G.cur, sh = G.sh; if (!me) return; $$('.combo,.bub').forEach(function (e) { e.remove(); }); if (me.side) return;
    me.busy = true; delete cur.x.hd; /* 背面還沒交 */ SRS.save(G.st); cur.keep = { flip: { way: me.way, undo: me.undo, res: me.a.map(function (q) { return q.res; }), later: x.later.map(function (q) { return me.a.indexOf(q); }), got: cur.got.map(function (o) { return o.key; }), n: cur.n, healed: cur.healed, joined: cur.joined.map(function (m) { return { k: m.o.k, from: m.from, to: m.to, fresh: m.fresh }; }) } }; G.keep();
    cur.fast = false; me.no = G.store.flipN = (G.store.flipN || 0) + 1; G.save(); me.hasty = me.no > 2 || cur.hop; if (window.Tempo) Tempo.land(); cur.hop = false; await turnOver(); me.hasty = false; if (cur !== G.cur || !sh.el.isConnected) return true; me.busy = false; B.classList.remove('flipping'); begin(false); return true;
  });
  function begin(quiet) { // 背面可以寫了
    var cur = G.cur, sh = G.sh, me = f(); G.go('write'); sh.lock(false); sh.part = me.b; $('.squad') && ($('.squad').innerHTML = ''); G.deck(); var ft = $('.foot'); if (window.Pens) Pens.button(ft).classList.add('tall'); if (me.buds) ft.appendChild(me.buds); /* 下面那一條重畫了：筆盒、先發隊員放回去 */ G.sync(); deckOf(); setTimeout(function () { var h = $('#hand'); if (h && cur === G.cur && G.phase === 'write') h.setAttribute('data-next', ''); }, 700); cur.k = 0.62; cur.top = $('.bkHead', sh.el).offsetHeight + 72; place(quiet); bench(quiet);
  }
  /* 寫到背面離開，再回來：把正面改好的樣子擺回去（不重演、不重算） */
  function resume(o) {
    var me = f(), cur = G.cur, sh = G.sh, snd = F.snd; me.way = o.way; me.undo = o.undo; cur.keep = { flip: o }; F.snd = function () {};
    try {
      me.a.forEach(function (q, i) { var r = o.res[i]; if (!r) return; q.res = r; if (r.v === 'ok') { q.mem = G.crew.team[q.m.key]; q.cells.forEach(function (c) { c.off(); }); sh.mark(q, r); } else if (o.later.indexOf(i) >= 0) sh.mark(q, r); else G.hurt(q, r); });
    } finally { F.snd = snd; }
    cur.later = o.later.map(function (i) { return me.a[i]; }); cur.sum = sum(me.a.filter(function (q) { return cur.later.indexOf(q) < 0; })); cur.n = o.n; cur.healed = o.healed; cur.got = o.got.map(function (k) { return G.bag.book[k]; }).filter(Boolean); cur.joined = o.joined.map(function (m) { return Object.assign({}, m, { o: G.crew.team[m.k] }); }).filter(function (m) { return m.o; }); thru();
  }
  /* 背面透出來的正面：左右相反、很淡。格子是白的，不會透進去 */
  function thru() {
    var d = G.sh.el, o = d.getBoundingClientRect(), W = d.offsetWidth, H = d.offsetHeight, h = ''; $$('.thru', d).forEach(function (e) { e.remove(); });
    $$('.pgA .ch, .pgA h2, .head.pgA h1', d).forEach(function (e) { var r = e.getBoundingClientRect(), z = parseFloat(getComputedStyle(e).fontSize); if (r.width) h += '<text x="' + (r.left - o.left).toFixed(0) + '" y="' + (r.top - o.top + r.height / 2 + z * 0.36).toFixed(0) + '" font-size="' + z + '">' + (e.firstChild ? e.firstChild.textContent.replace(/[<&]/g, '') : '') + '</text>'; });
    f().a.forEach(function (q) { q.pads.forEach(function (p, i) { if (p.empty()) return; var r = p.el.getBoundingClientRect(), k = Math.max(p.w, p.h) / 100; h += '<g transform="translate(' + (r.left - o.left).toFixed(0) + ' ' + (r.top - o.top).toFixed(0) + ') scale(' + k.toFixed(3) + ')" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">' + p.strokes().map(function (s) { return '<path d="' + Pad.path(s) + '"/>'; }).join('') + (q.res && q.res.v === 'ok' && !i ? '<path stroke="#d92b2b" d="M28 54C36 64 44 78 50 90C60 60 84 32 108 14"/>' : '') + '</g>'; }); });
    d.insertBefore(el('<div class="thru pgB"><svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><g transform="translate(' + W + ' 0) scale(-1 1)" fill="' + INK + '">' + h + '</g></svg></div>'), d.firstChild);
  }

  /* ---------- 翻面 ---------- */
  function R(a, x) { return 'perspective(1500px) ' + (x || '') + ' ' + a; }
  function edge(ax) { // 紙翻到側面的那一瞬間：看得到紙的厚度
    var r = G.sh.el.getBoundingClientRect(), t = Math.max(66, r.top), e = el('<i class="fpEdge ' + ax + '"></i>'); e.style.cssText = ax === 'x' ? 'left:' + r.left + 'px;width:' + r.width + 'px;top:' + (innerHeight * 0.45 - 6) + 'px' : 'left:' + (r.left + r.width / 2 - 6) + 'px;top:' + t + 'px;height:' + (innerHeight - t) + 'px'; B.appendChild(e); setTimeout(function () { e.remove(); }, F.calm ? 0 : 90);
  }
  function origin() { var d = G.sh.el; d.style.transformOrigin = '50% ' + (innerHeight * 0.45 - d.getBoundingClientRect().top).toFixed(0) + 'px'; }
  async function swap(ax, n) { edge(ax); show(n); await F.wait(F.calm ? 0 : 50); }
  /* 快快翻（公布分數、訂正、自己翻來看） */
  async function quick(n) {
    var me = f(), d = G.sh.el; if (me.side === n || me.busy) return; me.busy = true; origin(); F.snd('page'); await mv(d, [{ transform: R('rotateY(0deg)') }, { transform: R('rotateY(' + (n ? 88 : -88) + 'deg)') }], 150, 'ease-in'); if (!d.isConnected) return;
    show(n); edge('y'); scrollTo(0, 0); origin(); await mv(d, [{ transform: R('rotateY(' + (n ? -88 : 88) + 'deg)') }, { transform: R('rotateY(0deg)') }], 180, 'ease-out'); still(d); d.style.transformOrigin = ''; Pad.refit(); me.busy = false;
  }
  G.on('see', async function (x) { var me = f(); if (!me || !x.e || !x.e.closest) return; var n = x.e.closest('.pgB') ? 1 : x.e.closest('.pgA') ? 0 : me.side; if (n !== me.side) await quick(n); });

  /* 大家跳到前面，一起把考卷翻過去 */
  async function turnOver() {
    var me = f(), cur = G.cur, d = G.sh.el, small = innerWidth < 600, seen = [], J = cur.joined.filter(function (m) { if (seen.indexOf(m.o) >= 0) return false; seen.push(m.o); return true; }).map(function (m) { return m.o; }), ft = $('.foot'), y = ft ? ft.offsetHeight : 90, H = small ? 74 : 104;
    $$('.lvup,.mvn').forEach(function (e) { e.remove(); }); $('.bkBoss', d).style.visibility = 'hidden'; scrollTo({ top: 0, behavior: F.calm ? 'auto' : 'smooth' });
    B.classList.add('flipping'); var st = el('<div class="fpStage"><h2>' + (J.length ? J.length + (cur.s === 'cn' ? ' 個字入隊！' : ' 個隊員入隊！') : '正面寫完了！') + '<small>來，翻面！</small></h2></div>'); B.appendChild(st); function gone() { return cur !== G.cur || !d.isConnected; }
    mv($('h2', st), [{ transform: 'translateX(-50%) rotate(-3deg) scale(2)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-3deg) scale(.95)', opacity: 1, offset: 0.7 }, { transform: 'translateX(-50%) rotate(-3deg)', opacity: 1 }], 260); F.snd('up');
    var act = [null].concat(J.slice(0, small ? 4 : 6)).map(function (o, i, a) {
      var e = el('<span class="fpA" style="bottom:' + (y - 6) + 'px;height:' + (o && (o.words || o.kd === 'num') ? H * 0.72 : H) + 'px;left:' + (innerWidth * (small ? 0.1 : 0.07) + i * Math.min(innerWidth * 0.15, 104)).toFixed(0) + 'px"></span>'), t = { o: o, e: e, draw: function (mood, cls) { e.innerHTML = o ? G.spr(o, { mood: mood, cls: cls, board: false }) : G.capSvg({ mood: mood, cls: cls }); } }; t.draw('happy', ''); st.appendChild(e);
      mv(e, [{ transform: 'translate(-50%,' + H * 0.9 + 'px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-46px) scale(.95,1.1)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,0)', opacity: 1 }], 300 + i * 40, 'ease-out'); return t;
    });
    function all(k, fr, n, ease) { return Promise.all(act.map(function (t, i) { return mv(t.e, fr(i, t), n + i * (k || 0), ease); })); }
    var seats = $$('.squad .sl'); setTimeout(function () { seats.forEach(function (s) { s.style.opacity = 0; }); }, 120); await wait(460); if (gone()) { st.remove(); return; }
    mv($('h2', st), [{ opacity: 1 }, { opacity: 0 }], 160); thru(); origin();
    await WAYS[me.way]({ st: st, act: act, d: d, all: all, gone: gone, small: small, y: y }); if (gone()) { st.remove(); return; }
    still(d); d.style.transformOrigin = ''; if (me.side !== 1) show(1); Pad.refit(); F.snd('stamp'); F.shake(d, 7); var r = d.getBoundingClientRect(), by = Math.min(innerHeight - y - 14, r.bottom); [r.left + 30, r.right - 30].forEach(function (x) { F.burst(x, by, { n: 8, colors: ['#fffdf7', '#d8cba8', '#fff'], spread: 90, ms: 600 }); }); act.forEach(function (t) { t.pos = F.at(t.e); }); me.from = act; setTimeout(function () { st.remove(); }, F.calm ? 0 : 60);
  }
  function txt(t, x, y) { G.shoutName(t, [x, y], 40); }
  var T0 = 'translate(-50%,0) ';
  var WAYS = [
    /* 一、用力吹：吸一大口氣，呼—— */
    async function (z) {
      z.act.forEach(function (t) { t.draw('wow', ''); }); F.snd('up'); await z.all(0, function () { return [{ transform: T0 + 'scale(1)' }, { transform: T0 + 'scale(.9,1.1) rotate(-6deg)', offset: 0.3 }, { transform: T0 + 'scale(1.42,1.16) rotate(-12deg)' }]; }, 430, 'ease-out'); if (z.gone()) return;
      txt('呼～！', innerWidth * 0.42, innerHeight * 0.4); F.snd('swish'); setTimeout(function () { F.snd('swish'); }, 160); z.act.forEach(function (t) { t.draw('fierce', ''); });
      var w = el('<svg class="fpWind" viewBox="0 0 820 400" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#bfe6fa" stroke-width="9" stroke-linecap="round">' + [[60, 330, 0], [20, 250, 60], [120, 180, 120], [40, 110, 170], [160, 300, 200]].map(function (a) { return '<path pathLength="100" style="animation-delay:' + a[2] + 'ms" d="M' + a[0] + ' ' + a[1] + 'C' + (a[0] + 220) + ' ' + (a[1] - 60) + ' ' + (a[0] + 360) + ' ' + (a[1] + 40) + ' ' + (a[0] + 560) + ' ' + (a[1] - 40) + 'q70 -44 40 -76q-34 -20 -46 14"/>'; }).join('') + '</g></svg>'); z.st.appendChild(w);
      z.all(0, function () { return [{ transform: T0 + 'scale(1.42,1.16) rotate(-12deg)' }, { transform: T0 + 'scale(.9,.94) rotate(16deg)', offset: 0.35 }, { transform: T0 + 'scale(.86,.92) rotate(14deg)', offset: 0.8 }, { transform: T0 + 'scale(1)' }]; }, 1050);
      await mv(z.d, [{ transform: R('rotateY(0deg)') }, { transform: R('rotateY(16deg) skewY(1.4deg)'), offset: 0.3 }, { transform: R('rotateY(9deg) skewY(-1.2deg)'), offset: 0.5 }, { transform: R('rotateY(28deg) skewY(1deg)'), offset: 0.72 }, { transform: R('rotateY(88deg)', 'translate(30px,-26px)') }], 680, 'ease-in'); if (z.gone()) return; F.snd('page'); await swap('y', 1);
      await mv(z.d, [{ transform: R('rotateY(-88deg)', 'translate(30px,-26px)') }, { transform: R('rotateY(12deg)', 'translate(0,-14px)'), offset: 0.7 }, { transform: R('rotateY(0deg)') }], 420, 'ease-out');
    },
    /* 二、拉繩子：嘿——咻！嘿——咻！ */
    async function (z) {
      var rope = el('<svg class="fpRope" width="' + innerWidth + '" height="' + innerHeight + '" aria-hidden="true"><path class="o"/><path class="i"/><g class="clip"><rect x="-13" y="-26" width="26" height="46" rx="7" fill="#e0a35c" stroke="' + INK + '" stroke-width="4"/><path d="M-13 -6H13" stroke="' + INK + '" stroke-width="4"/></g></svg>'), on = true, last = z.act[z.act.length - 1].e; z.st.insertBefore(rope, z.act[0].e); z.act.forEach(function (t) { t.draw('fierce', ''); });
      (function tick() { if (!on || !rope.isConnected) return; var r = z.d.getBoundingClientRect(), b = last.getBoundingClientRect(), a0 = z.act[0].e.getBoundingClientRect(), x = r.right - 16, y = innerHeight * 0.45, bx = b.right - 4, by = b.top + b.height * 0.55, d = 'M' + a0.left + ' ' + (by + 8) + 'L' + bx + ' ' + by + 'Q' + (bx + x) / 2 + ' ' + ((by + y) / 2 + 20) + ' ' + x + ' ' + y; $$('path.o,path.i', rope).forEach(function (p) { p.setAttribute('d', d); }); $('.clip', rope).setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(-40)'); requestAnimationFrame(tick); })();
      F.snd('cork'); await wait(140); var A = [[0, 30, 22], [22, 62, 52], [52, 88, 88]], W = ['嘿！', '咻！', '嘿咻！'], i;
      for (i = 0; i < 3; i++) { if (z.gone()) return; txt(W[i], innerWidth * (0.24 + i * 0.26), innerHeight * (0.66 - i * 0.05)); F.snd(i === 2 ? 'big' : 'gulp'); z.all(0, function () { return [{ transform: T0 + 'rotate(0deg)' }, { transform: T0 + 'translateX(-26px) rotate(-24deg)', offset: 0.45 }, { transform: T0 + 'translateX(-14px) rotate(-10deg)' }]; }, 330); await mv(z.d, [{ transform: R('rotateY(' + -A[i][0] + 'deg)') }, { transform: R('rotateY(' + -A[i][1] + 'deg)'), offset: 0.6 }, { transform: R('rotateY(' + -A[i][2] + 'deg)') }], 330, 'ease-out'); }
      if (z.gone()) return; on = false; rope.remove(); F.snd('page'); await swap('y', 1); z.all(18, function () { return [{ transform: T0 + 'translateX(-14px) rotate(-10deg)' }, { transform: T0 + 'translateX(-30px) rotate(-80deg)', offset: 0.5 }, { transform: T0 + 'rotate(0deg)' }]; }, 420); // 太用力，全部跌倒
      await mv(z.d, [{ transform: R('rotateY(88deg)') }, { transform: R('rotateY(-10deg)'), offset: 0.7 }, { transform: R('rotateY(0deg)') }], 400, 'ease-out');
    },
    /* 三、頭目爬上來偷看，自己翻過去了 */
    async function (z) {
      var H = z.small ? 104 : 168, k = el('<span class="fpKing" style="width:' + H + 'px;left:58%;top:' + (z.small ? 76 : 92) + 'px">' + Mon.svg(boss(), 'chew', { crown: true }) + '</span>'); z.st.appendChild(k); F.snd('boing'); await mv(k, [{ transform: 'translateY(-300px)' }, { transform: 'translateY(0) scale(1.14,.82)', offset: 0.72 }, { transform: 'none' }], 300, 'ease-in'); if (z.gone()) return; F.snd('stamp'); z.act.forEach(function (t) { t.draw('wow', ''); });
      mv(z.d, [{ transform: R('rotateX(0deg)') }, { transform: R('rotateX(-7deg)') }], 260, 'ease-out'); G.sayAt(k, '背面有沒有好吃的' + (G.cur.s === 'cn' ? '字' : '答案') + '？', 760); await wait(520); if (z.gone()) return; F.snd('squeak');
      mv(k, [{ transform: 'none' }, { transform: 'translateY(26px) rotate(13deg)', offset: 0.4 }, { transform: 'translateY(14px) rotate(-9deg)', offset: 0.65 }, { transform: 'translateY(70px) rotate(34deg)' }], 420); await mv(z.d, [{ transform: R('rotateX(-7deg)') }, { transform: R('rotateX(-20deg)'), offset: 0.4 }, { transform: R('rotateX(-10deg)'), offset: 0.65 }, { transform: R('rotateX(-34deg)') }], 420); if (z.gone()) return;
      Mon.mood(k, 'scared'); txt('哎呀！', innerWidth * 0.5, innerHeight * 0.34); F.snd('swish'); mv(k, [{ transform: 'translateY(70px) rotate(34deg)' }, { transform: 'translateY(' + innerHeight * 0.44 + 'px) rotate(200deg) scale(1.15)' }], 280, 'ease-in'); await mv(z.d, [{ transform: R('rotateX(-34deg)') }, { transform: R('rotateX(-88deg)') }], 240, 'ease-in'); if (z.gone()) return; F.snd('page'); k.style.zIndex = -1; await swap('x', 1);
      mv(k, [{ transform: 'translateY(' + innerHeight * 0.44 + 'px) rotate(200deg) scale(1.15)' }, { transform: 'translateY(-10px) rotate(360deg) scale(.8)' }], 380, 'ease-out'); z.all(26, function () { return [{ transform: T0 }, { transform: T0 + 'translateY(-40px)' }, { transform: T0 + 'translateY(0)' }]; }, 340); z.act.forEach(function (t) { t.draw('happy', 'cheer'); });
      await mv(z.d, [{ transform: R('rotateX(88deg)') }, { transform: R('rotateX(-9deg)'), offset: 0.7 }, { transform: R('rotateX(0deg)') }], 400, 'ease-out');
    },
    /* 四、對折、變紙飛機，飛一圈再攤開（紙上留下摺痕） */
    async function (z) {
      var cx = innerWidth / 2, cy = innerHeight * 0.45, W = Math.min(innerWidth * 0.5, 380); F.snd('page'); await mv(z.d, [{ transform: R('rotateY(0deg)') }, { transform: R('rotateY(0deg) scale(.46,.92)') }], 230, 'ease-in'); if (z.gone()) return; F.snd('page'); await mv(z.d, [{ transform: R('rotateY(0deg) scale(.46,.92)') }, { transform: R('rotateY(0deg) scale(.44,.2) rotate(-14deg)') }], 220, 'ease-in'); if (z.gone()) return;
      z.d.style.visibility = 'hidden'; show(1); z.d.classList.add('crease'); var p = el('<span class="fpPlane" style="width:' + W + 'px"><svg viewBox="0 0 200 110" aria-hidden="true"><g stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"><path d="M6 46L196 20L92 74Z" fill="#fffdf7"/><path d="M92 74L196 20L104 106Z" fill="#e3d9bf"/><path d="M6 46L196 20L70 62L62 92Z" fill="#f6eed9"/></g><path d="M40 47l34 -5M52 53l26 -5" stroke="#b9b2a3" stroke-width="3"/></svg></span>'), rid = z.act.slice(0, 3); z.st.appendChild(p); F.snd('magic');
      rid.forEach(function (t, i) { t.e.style.visibility = 'hidden'; var e = el('<i style="left:' + (24 + i * 17) + '%;height:' + (z.small ? 46 : 70) + 'px">' + (t.o ? G.spr(t.o, { mood: 'happy', cls: 'cheer', board: false }) : G.capSvg({ mood: 'happy', cls: 'wave' })) + '</i>'); p.appendChild(e); }); z.act.slice(3).forEach(function (t) { t.draw('wow', 'wave'); });
      var K = [], i, a, x, y; for (i = 0; i <= 16; i++) { a = i / 16 * Math.PI * 2; x = cx + Math.sin(a) * innerWidth * 0.34; y = cy - Math.sin(a * 2) * innerHeight * 0.17; K.push({ transform: 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px) translate(-50%,-50%) scale(' + (Math.cos(a) >= 0 ? 1 : -1) * Math.max(0.35, Math.abs(Math.cos(a))).toFixed(2) + ',' + (1 - 0.25 * Math.sin(a / 2)).toFixed(2) + ') rotate(' + (-16 * Math.cos(a * 2)).toFixed(0) + 'deg)' }); } txt('起飛！', cx, innerHeight * 0.24); F.snd('swish'); setTimeout(function () { F.snd('swish'); }, 500);
      await mv(p, K, 1150, 'linear'); if (z.gone()) return; p.remove(); rid.forEach(function (t) { t.e.style.visibility = ''; }); z.d.style.visibility = ''; F.snd('boing'); await mv(z.d, [{ transform: R('rotateY(0deg) scale(.44,.2) rotate(-14deg)') }, { transform: R('rotateY(0deg) scale(.5,.94) rotate(3deg)'), offset: 0.42 }, { transform: R('rotateY(0deg) scale(1.03,1.02)'), offset: 0.8 }, { transform: R('rotateY(0deg) scale(1)') }], 400, 'ease-out');
    }
  ];

  /* ---------- 背面：隊員在旁邊幫忙 ---------- */
  function g(d, f2, w) { return '<path d="' + d + '" fill="' + f2 + '" stroke="' + INK + '" stroke-width="' + (w || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  var JOB = [ // 第幾個入隊 → 做什麼。say：站好的時候說一次
    { k: 'push', say: '牠的手，我推開！', art: g('M0 31H28V39H0Z', '#c98f57') + g('M26 20q0 -10 10 -10h8q14 0 14 18t-14 18h-8q-10 0 -10 -10Z', '#ff7f6a') + g('M36 12q-10 -10 2 -12t10 12', '#ff7f6a') },
    { k: 'hold', say: '紙，我按住！', art: g('M30 34L26 60', '#ddd', 5) + g('M14 6h34l-6 9v11l12 9H8l12 -9V15Z', '#e8372c') },
    { k: 'rub', say: '橡皮擦，我扛！', art: g('M4 14H60V42H4Z', '#fff') + g('M4 14H36V42H4Z', '#5ab0ea') + '<path d="M12 22H28" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
    { k: 'lamp', say: '燈，我來打！', art: '<path d="M34 22L64 4V56L34 38Z" fill="#ffe27a" opacity=".85"/>' + g('M2 23H24L34 17V43L24 37H2Z', '#7a69e0') },
    { k: 'fan', say: '墨水，我搧乾！', art: g('M30 58L6 22Q30 -6 56 22Z', '#ffd23e') + '<path d="M30 56L18 14M30 56L30 9M30 56L43 14" stroke="' + INK + '" stroke-width="3"/>' + g('M30 58L30 46', '#8a5a2c', 6) }
  ];
  function art(j) { return '<svg class="prop p-' + JOB[j].k + '" viewBox="-3 -8 70 72" aria-hidden="true">' + JOB[j].art + '</svg>'; }
  function crew() { var seen = []; return G.cur.joined.filter(function (m) { if (seen.indexOf(m.o) >= 0) return false; seen.push(m.o); return true; }).map(function (m) { return m.o; }); }
  function body(o, x) { return o ? G.spr(o, Object.assign({ board: false }, x)) : G.capSvg(x); }
  /* 不能蓋到的地方：題目的字、格子和旁邊的橡皮擦 */
  function solid() {
    var d = G.sh.el, no = [], w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), r = document.createRange(), n; function add(c, a) { if (c.width) no.push([c.left - a[0], c.top - a[1], c.right + a[2], c.bottom + a[3]]); }
    while ((n = w.nextNode())) { if (!n.textContent.trim() || n.parentNode.closest('svg,.rub,.hp,.hpSay,.bkHead,.thru,.fin')) continue; r.selectNodeContents(n); Array.prototype.forEach.call(r.getClientRects(), function (c) { add(c, [3, -5, 3, -5]); }); }
    f().b.forEach(function (q) { q.pads.concat(q.work ? [q.work] : []).forEach(function (p) { var c = p.el.getBoundingClientRect(); if (!c.width) return; if (p === q.work) add(c, [14, 34, 0, 2]); else { add(c, [14, 10, 8, 10]); no.push([c.right - 24, c.top - 38, c.right + 34, c.top + 10]); } /* 右上角是橡皮擦 */ }); }); $$('.sec svg', d).forEach(function (s) { if (!s.closest('.box,.hp')) add(s.getBoundingClientRect(), [0, 0, 0, 0]); }); return no;
  }
  function hits(no, x, y, X, Y) { return no.some(function (c) { return x < c[2] && X > c[0] && y < c[3] && Y > c[1]; }); }
  /* 站在空的地方 */
  function room(q, wide, no) { // wide＝他的身體寬是高的幾倍（數字、語詞比較寬），旁邊再留道具的位子
    var o = q.el.getBoundingClientRect(), bx = q.pads[0].el.getBoundingClientRect(), H, x, k, best, y;
    for (H = innerWidth < 600 ? 50 : 76; H >= 30; H -= 5) {
      var W = H * (wide + 0.62); best = null; for (y = o.bottom - 1; y >= bx.bottom - 4 && y > o.bottom - 40; y -= 13) for (x = o.left + 2; x + W <= o.right - 2; x += 8) { if (hits(no, x, y - H, x + W, y)) continue; k = Math.abs(x + W / 2 - (bx.left + bx.width / 2)) + (o.bottom - y); if (!best || k < best.k) best = { k: k, x: x - o.left, y: y - o.top, H: H, W: W, left: x + W / 2 > bx.left + bx.width / 2 }; }
      if (best) return best;
    }
    return null;
  }
  /* 每個人就定位。quiet＝不演（回來接著寫、轉平板） */
  async function place(quiet) {
    var me = f(), cur = G.cur, sh = G.sh, J = crew(), n = me.b.length, from = me.from || [], small = innerWidth < 600, C = J.slice(0, n), rest = J.slice(n, n + (waits().length ? small ? 1 : 2 : small ? 3 : 4)) /* 左邊要留給「等你來救」 */, no, cap = true; if (quiet === undefined) quiet = true; me.from = null; $$('.hp,.hpSay', sh.el).forEach(function (e) { e.remove(); }); no = solid(); if (C.length < n) C.push(null); // 人不夠，隊長自己來
    var mates = $('.bkMates', sh.el); mates.innerHTML = (rest.length ? rest : C.indexOf(null) < 0 ? [null] : []).map(function (o) { return '<i' + (o && (o.words || o.kd === 'num') ? ' class="wide"' : '') + '>' + body(o, { mood: 'fierce', cls: 'push' }) + '</i>'; }).join('');
    function fat(o) { var vb = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)/.exec(body(o, { mood: 'happy' })) || [0, 1, 1]; return Math.max(0.8, vb[1] / vb[2]); }
    me.b.forEach(function (q, i) { q.hp = null; if (C[i] === undefined) return; var r = room(q, fat(C[i]), no), j = i % JOB.length; if (!r && C[i] && cap && C.indexOf(null) < 0 && (r = room(q, fat(null), no))) { C[i] = null; cap = false; } /* 太胖站不下，換隊長來 */ q.job = j; q.help = C[i]; if (!r) return; q.hp = el('<span class="hp j-' + JOB[j].k + (r.left ? ' hpR' : '') + '" style="left:' + r.x.toFixed(0) + 'px;top:' + (r.y - r.H).toFixed(0) + 'px;width:' + r.W.toFixed(0) + 'px;height:' + r.H.toFixed(0) + 'px"><i class="hb">' + body(C[i], { mood: 'happy' }) + '</i>' + art(j) + '</span>'); q.el.appendChild(q.hp); });
    me.b.forEach(function (q) { if (q.hp && q.job === 0) q.el.classList.add('pushed'); if (q.hp && q.job === 3) q.el.classList.add('lit'); }); if (Alive.tick) Alive.tick(); $('.bkBoss', sh.el).style.visibility = ''; talk(quiet ? '' : '背面是我的地盤！', 1900);
    if (quiet || F.calm) return; var bs = $('.bkBoss', sh.el); F.snd('boing'); mv(bs, [{ transform: 'translateY(-150px) scale(.9,1.2)' }, { transform: 'scale(1.2,.78)', offset: 0.7 }, { transform: 'none' }], 380, 'ease-in').then(function () { still(bs); });
    sh.el.addEventListener('pointerdown', hush, { capture: true, passive: true, once: true }); var H = innerHeight - $('.foot').offsetHeight, V = me.b.filter(function (q) { return q.hp && q.hp.getBoundingClientRect().bottom < H; }); // 開始寫了，話就收起來
    me.b.forEach(function (q, i) { // 從下面跳到自己的位子，一個一個說自己做什麼（不擋寫字）。第三次以後只有一個人說
      if (V.indexOf(q) < 0) return; var e = q.hp, a = from[i + 1] || from[0], z = e.getBoundingClientRect(), tk = me.no < 3 || q === V[me.no % V.length]; e.style.visibility = 'hidden'; var node = el('<div style="height:' + z.height + 'px">' + body(q.help, { mood: 'happy', cls: 'walk' }) + '</div>'), fr = a && a.pos || [innerWidth * (0.1 + i * 0.13), innerHeight - 120];
      setTimeout(function () { if (cur !== G.cur || !e.isConnected) return; F.fly(node, fr, [z.left + z.width / 2, z.top + z.height / 2], { ms: 430, arc: 120 }).then(function () { if (!e.isConnected) return; e.style.visibility = ''; F.snd('pop'); act(q, 'write'); if (tk && !me.hush) say(q, JOB[q.job].say, no); }); }, i * 170);
    });
  }
  function hush() { var me = f(); if (me) me.hush = true; $$('.hpSay').forEach(function (e) { e.remove(); }); }
  /* 他說的話：放在他旁邊空的地方，最靠近的那一個；沒有空位就不說。說完就收起來 */
  function say(q, t, no) {
    var s = el('<b class="hpSay">' + t + '</b>'); q.el.appendChild(s); var o = q.el.getBoundingClientRect(), D = G.sh.el.getBoundingClientRect(), h = q.hp.getBoundingClientRect(), w = s.offsetWidth, H = s.offsetHeight, best, x, y, k, bot = innerHeight - $('.foot').offsetHeight - 4;
    no = no.map(function (c) { return [c[0] - 2, c[1] - 5, c[2] + 2, c[3] + 5]; }).concat($$('.hp,.hpSay', G.sh.el).filter(function (e) { return e !== s; }).map(function (e) { var c = e.getBoundingClientRect(); return [c.left + 3, c.top + 3, c.right - 3, c.bottom - 3]; }));
    for (y = h.top - H - 38; y < h.bottom; y += 5) for (x = h.left - w - 6; x <= h.right + 6; x += 6) { if (x < D.left + 6 || x + w > D.right - 6 || y < 66 || y + H > bot || hits(no, x, y, x + w, y + H)) continue; k = Math.abs(x + w / 2 - h.left - h.width / 2) + Math.abs(h.top - 3 - y - H) * 1.5; if (!best || k < best[0]) best = [k, x, y]; }
    if (!best) { s.remove(); return; } s.style.left = best[1] - o.left + 'px'; s.style.top = best[2] - o.top + 'px'; G.anim(s, [{ transform: 'scale(.3)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 200 }); setTimeout(function () { s.remove(); }, 1350);
  }
  /* ---------- 等你來救：正面寫錯的在左上角等，讓他知道等一下就可以救 ---------- */
  function waits() { return f().a.filter(function (q) { return q.res && q.res.v !== 'ok' && q.ptPad && G.cur.later.indexOf(q) < 0; }); }
  function sick(q, cls) { var p = q.ptPad, t = q.kd; return Crew.svg(p.empty() ? '' : p.save(), Object.assign(G.look1(q, q.pads.indexOf(p)), { lv: 0, hurt: t, mood: t === 'knot' ? 'dizzy' : cls ? 'happy' : 'worry', extra: t === 'many' ? q.res.boxes[q.bad].extra : [], board: !!(q.res.x && q.res.x.ok), cls: cls, still: !cls })); }
  function bench(quiet) {
    var me = f(), h = $('.bkHead', G.sh.el), l = waits(), n = Math.min(4, l.length), mt = $('.bkMates', h), lim = (mt.firstChild ? mt : $('.bkBoss', h)).offsetLeft - 8, small = innerWidth < 600, b, I, no = 0; $$('.bkWait', h).forEach(function (e) { e.remove(); }); me.wait = null; if (!l.length) return;
    for (; n > 0; n--) { b = el('<button type="button" class="bkWait"><span class="bkWt"></span>' + l.slice(0, n).map(function (q) { return '<i>' + sick(q) + '</i>'; }).join('') + (l.length > n ? '<em>＋' + (l.length - n) + '</em>' : '') + '</button>'); h.appendChild(b); tell(); if (n < 2 || b.offsetWidth <= lim) break; b.remove(); } // 站得下幾個就幾個
    I = $$('i', b); me.wait = { hop: hop };
    function tell(k) { k = k === 2 ? 2 : G.blank() ? 0 : 1; $('.bkWt', b).innerHTML = small ? '<b>' + ['等你<br>來救', '快輪<br>到我了', '不急，<br>我等你'][k] + '</b>' : '<b>' + ['等你來救', '快輪到我了', '不急！'][k] + '</b><small>' + ['寫完背面再來', '交卷就來救我', '我在這裡等你'][k] + '</small>'; }
    function wave(i, t) { var e = I[i % I.length], q = l[i % I.length]; if (!e || F.calm) return; e.innerHTML = sick(q, 'wave'); G.anim(e, [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'translateY(-6px) rotate(-5deg)' }, { transform: 'none' }], { duration: 620 }); clearTimeout(e._t); e._t = setTimeout(function () { e.innerHTML = sick(q); }, t); }
    function hop() { tell(); wave(no++, 1300); }
    b.onclick = function () { I.forEach(function (e, i) { wave(i, 1500); }); F.snd('pop'); tell(2); clearTimeout(b._t); b._t = setTimeout(tell, 1700); };
    if (quiet || F.calm) return; b.style.visibility = 'hidden'; setTimeout(function () { if (!b.isConnected || !f()) return; b.style.visibility = ''; F.snd('pop'); G.anim(b, [{ transform: 'scale(.3)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 }); I.forEach(function (e, i) { G.anim(e, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-14%)', offset: 0.7 }, { transform: 'none' }], { duration: 300, delay: 160 + i * 110, fill: 'backwards' }).then(function () { wave(i, 1900); }); }); }, 620);
  }
  /* 寫一筆、擦掉：他跟著做一下（只動一下就停，寫字才不會卡） */
  function act(q, how, host) {
    var e = host || q.hp; if (!e || F.calm) return; var p = $('.prop', e), b = $('.hb', e), k = JOB[q.job].k; if (!p || !b) return;
    if (how === 'wipe') { G.anim(p, [{ transform: 'none' }, { transform: 'rotate(-26deg) scale(1.3)' }, { transform: 'rotate(26deg) scale(1.3)' }, { transform: 'rotate(-18deg) scale(1.2)' }, { transform: 'none' }], { duration: 420 }); if (k === 'rub') { var a = F.at(p); F.burst(a[0], a[1], { n: 6, colors: ['#8b8497', '#ddd', '#5ab0ea'], spread: 50, size: 7, ms: 420 }); } return; }
    G.anim(p, { push: [{ transform: 'none' }, { transform: 'translateX(12px) scale(1.12)' }, { transform: 'none' }], hold: [{ transform: 'translateY(-14px)' }, { transform: 'translateY(3px) scale(1.12,.84)' }, { transform: 'none' }], rub: [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-10deg)' }, { transform: 'none' }], lamp: [{ transform: 'none', opacity: 0.5 }, { transform: 'rotate(-7deg)', opacity: 1 }, { transform: 'none' }], fan: [{ transform: 'none' }, { transform: 'rotate(26deg)' }, { transform: 'rotate(-26deg)' }, { transform: 'rotate(20deg)' }, { transform: 'none' }] }[k], { duration: k === 'fan' ? 360 : 230 });
    G.anim(b, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'translateY(-5px) scale(.95,1.07)' }, { transform: 'none' }], { duration: 240 });
  }
  function help(q, how) { var me = f(); if (!me || !me.side || G.phase !== 'write') return; act(q, how, $('.zoomer .hpZ') || null); }
  /* 手機放大寫的時候，他站在板子上面 */
  function zoomHelp(q) { var me = f(), z = $('.zoomer:not(.bye)'); if (!z) return; $$('.hpZ', z).forEach(function (e) { e.remove(); }); if (!me || !me.side || q.job === undefined) return; var e = el('<span class="hp hpZ j-' + JOB[q.job].k + '"><i class="hb">' + body(q.help, { mood: 'happy' }) + '</i>' + art(q.job) + '</span>'); z.appendChild(e); e.style.bottom = $('.pn', z).offsetHeight - 5 + 'px'; }
  function talk(t, n) { var e = G.sh && $('.bkTalk', G.sh.el); if (!e) return; e.textContent = t; e.classList.toggle('on', !!t); clearTimeout(talk.t); if (t) { G.anim(e, [{ transform: 'scale(.4)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 200 }); if (n) talk.t = setTimeout(function () { e.classList.remove('on'); }, n); } }
  /* 寫完一題：墨水球丟頭目。只看有沒有寫，不管對錯 */
  var OW = ['嘿！誰丟的？', '我的新衣服！', '不要再寫了啦！', '我看不到了……', '先、先別交卷！'];
  G.on('wrote', function (x) {
    var me = f(), sh = G.sh, q = x.q; if (!me || !me.side || q.ball || !sh.done(q)) return; q.ball = true; var no = me.balls = (me.balls || 0) + 1, bs = $('.bkBoss', sh.el), r = bs.getBoundingClientRect(), src = q.hp || q.pads[0].el; if (q.hp) act(q, 'wipe'); if (me.wait) setTimeout(function () { if (me === f() && me.wait) me.wait.hop(); }, 700); if (me.no && me.buds) { var bd = $$('span', me.buds)[no % $$('span', me.buds).length]; if (bd) setTimeout(function () { F.bump(bd, 1.25); }, 420); } /* 先發隊員在決戰的時候已經交給別人管了，這裡自己動 */
    function splat() { if (!bs.isConnected) return; var c = ['#4a5fd0', '#e8557a', '#2fa07a', '#e0902a', '#7a55cf'][no % 5], a = [[30, 34], [62, 58], [44, 66], [70, 30], [20, 60]][no % 5]; bs.appendChild(el('<svg class="spl" style="left:' + a[0] + '%;top:' + a[1] + '%" viewBox="0 0 60 60" aria-hidden="true"><path fill="' + c + '" d="M30 8q6 8 14 5q8 0 5 9q-2 6 6 10q3 7 -6 8q-7 0 -8 7q-4 8 -10 1q-4 -5 -11 -1q-8 1 -7 -8q1 -6 -6 -9q-4 -7 5 -8q7 -1 6 -8q3 -9 12 -6Z"/><circle cx="52" cy="50" r="4" fill="' + c + '"/><circle cx="8" cy="12" r="3.5" fill="' + c + '"/></svg>')); Mon.mood(bs, no % 2 ? 'angry' : 'scared'); F.shake(bs, 8); talk(OW[sh.blank().length ? Math.min(3, no - 1) : 4], 2200); if (r.bottom > 0) F.snd('splat'); }
    if (r.bottom < 70 || $('.zoomer') || F.calm) return splat(); setTimeout(function () { if (!src.isConnected) return; F.snd('swish'); F.fly(el('<div class="ink1"></div>'), src, bs, { ms: 480, arc: 110, spin: 300 }).then(splat); }, 260);
  });

  /* ---------- 背面決戰：寫對一題，頭目被往紙邊推一步 ---------- */
  function row() { var sh = G.sh, b = $('.bkBoss', sh.el), m = $('.bkMates', sh.el), w = $('.bkRow', sh.el).offsetWidth; return { b: b, m: m, max: w - b.offsetLeft - b.offsetWidth * 0.55 }; }
  G.on('won', function () {
    var me = f(); if (!me || !me.side || G.phase !== 'grade') return; var o = row(), n = me.hits = (me.hits || 0) + 1, x = o.max * n / me.b.length, x0 = o.max * (n - 1) / me.b.length; o.b.style.translate = x + 'px 0'; o.m.style.translate = x + 'px 0'; talk('', 0); Mon.mood(o.b, n === me.b.length ? 'scared' : 'hit'); F.snd('boing');
    G.anim(o.b, [{ translate: x0 + 'px 0', transform: 'none' }, { translate: x + 14 + 'px 0', transform: 'rotate(16deg) scale(.9,1.08)', offset: 0.5 }, { translate: x + 'px 0', transform: 'none' }], { duration: 340 }); G.anim(o.m, [{ translate: x0 + 'px 0' }, { translate: x0 + 'px 0', offset: 0.2 }, { translate: x + 'px 0' }], { duration: 380 }); if (n === me.b.length) o.b.style.rotate = '14deg'; });
  G.on('lost', function () { var me = f(); if (me && me.side && G.phase === 'grade') Mon.mood($('.bkBoss', G.sh.el), 'smirk'); });

  /* ---------- 分數一次揭曉：正面＋背面 ---------- */
  G.on('score', async function (x) {
    var me = f(), cur = G.cur, sh = G.sh; if (!me) return; var top = sh.best(); if (top && me.b.indexOf(top) >= 0) { await G.star(); await wait(260); if (cur !== G.cur || !sh.el.isConnected) return true; } /* 最漂亮的字在背面：趁還沒翻過去先畫雙圈 */ var o = row(), a = sum(me.a), b = sum(me.b); function gone() { return cur !== G.cur || !sh.el.isConnected; }
    if (me.side && me.hits === me.b.length) { talk('啊——', 700); F.snd('gulp'); await mv(o.b, [{ transform: 'none' }, { transform: 'translate(30px,-26px) rotate(40deg)', offset: 0.35 }, { transform: 'translate(190px,' + innerHeight * 0.6 + 'px) rotate(260deg)' }], 460, 'ease-in'); o.b.style.visibility = 'hidden'; still(o.b); if (gone()) return true; }
    cur.top = 0; sh.el.classList.remove('halfway'); await quick(0); if (gone()) return true; var h = $('.head', sh.el), s = $('.score', sh.el); $$('.ab', h).forEach(function (e) { e.remove(); }); h.appendChild(el('<div class="ab"><i>正面 <b>' + a + '</b></i><em>＋</em><i>背面 <b>' + b + '</b></i></div>')); var t = $$('.ab > *', h); t.forEach(function (e) { e.style.opacity = 0; }); function pop(e, snd) { e.style.opacity = 1; F.snd(snd); G.anim(e, [{ transform: 'rotate(-4deg) scale(2.2)', opacity: 0 }, { transform: 'rotate(-4deg) scale(.92)', opacity: 1 }, { transform: 'none' }], { duration: 220 }); }
    pop(t[0], 'stamp'); s.innerHTML = '<span class="cnt">' + a + '</span>'; await wait(300); if (gone()) return true; pop(t[1], 'pop'); pop(t[2], 'stamp'); await wait(180); if (gone()) return true;
    var c = $('.cnt', s), i, st = Math.max(1, Math.min(8, b)); for (i = 1; i <= st && b; i++) { c.textContent = Math.round(a + b * i / st); F.combo(i); await F.wait(F.calm ? 0 : 38); if (gone()) return true; } F.bump(s, 1.25); await wait(90); if (gone()) return true; await F.wait(sh.setScore(x.got)); F.snd('stamp'); return true;
  });
  G.on('end', function () { var me = f(); if (me && me.side) show(0); });
})();
