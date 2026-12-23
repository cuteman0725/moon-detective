/* =====================================================================
   今晚誰來偷字：收尾留下一個懸念，隔天打開就揭曉，在考卷上把他救回來（圖在 thief.js、樣子在 night.css）
   一輪怎麼走（一天一次）
     1 關燈   收尾按「回桌上」→ 桌燈喀一聲熄掉、大家打呼 → 小偷來了（四種偷法照次數輪流：大手、釣竿、紙箱、吸管；第 7 次是大魔王自己來）
              → 摸錯東西、打噴嚏、撞到桌子 → 抓走一個隊員（先抓今天寫錯才救回來的，再來是明天到期的）。點一下加快
     2 猜     小偷掉了一樣東西（五種照次數輪流），三隻頭目三選一，用手指圈起來（點一下也可以）。只說「明天揭曉！」
     3 隔天   桌上他的位子空著，只剩名牌（注音）。昨天的信就是小偷寄的 → 拆開揭曉是誰、線索在哪裡、他被關在哪一科
     4 考卷   他被綁在今天考卷的那一格（那張卡一定會出）。寫對 → 用手指劃斷繩子 → 一招平常看不到的招式把小偷打飛；寫錯就在訂正時救出來
     5 照片   每救回一個，小偷就掉下一塊撕破的照片，7 塊拼成大魔王的真面目。第 7 次是大決戰：
              這一季救回來的人一個一個把他的裝備打掉，最後孩子親手畫一圈，大家沿著他畫的線衝上去。之後換下一季（兩隻輪流）
   晚幾天才來也一樣：小偷一直是同一隻，人一直都在，寫到那一科就救得到。
   存在 paperV1 的 night：
     back   總共救回幾個（÷7 是第幾季，餘數是這一季拼好幾塊；也用來輪流決定偷法、線索、招式）
     v      現在被抓走的 { k 隊員, id 卡片, s 科目, as 題型, w 是應用題, tag 名牌, d 哪天被抓, t 小偷是 BOSS 第幾隻（-1＝大魔王）, l 三隻嫌犯, g 猜第幾個, seen 晚上演過了, open 信拆過了 }
     got    今天救回來的 { d, n 第幾個 }　last 上一個小偷　crew 這一季救回來的 [隊員 key]　won 抓到的大魔王 [{ s 第幾季, d }]
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, T = window.Thief, F = FX, S = Sheet, P = Paper, $ = G.$, $$ = G.$$, el = G.el, N = G.store.night = G.store.night || { v: null, back: 0, got: null, last: null, crew: [], won: [] }, on = null; // on＝現在正在演的畫面
  G.night = N;
  function season() { return Math.floor(N.back / 7) % 2; }
  function step() { return N.back % 7; }
  function kind() { return T.KIND[N.back % 5]; }
  function big() { return N.v && N.v.t < 0; }
  function thief() { return big() ? T.KING[season()] : G.BOSS[N.v.t]; }
  function thiefMon() { return G.boss(G.today); }
  function mon(i) { var b = G.BOSS[i]; return Object.assign(Mon.extra('大', b.f, 16), { n: b.n, belly: b.ch, sz: 1, h: i * 11 + 4 }); }
  function sign(v) { return v.tag === '？' ? '你的隊員' : v.tag === '數' ? '「數字龍」' : '「<span class="ntag">' + v.tag + '</span>」'; }
  function member(v) { return G.crew.team[v.k]; }
  function hot() { return N.v && N.v.d < G.today; } // 可以救了

  /* ---------- 今天晚上抓誰、小偷是誰 ---------- */
  function plan() {
    if (N.v || !G.cur || !G.sh || G.today === N.lastDay) return; var t = G.today, st = G.st, l = G.sh.q.filter(function (q) { return q.mem && G.crew.team[q.mem.k] && q.mem.wk !== t && !(G.buried && G.buried(q.mem)) /* 埋在土裡的、今天剛挖出來的，小偷抓不到 */; }); if (!l.length) return;
    function score(q) { var o = q.mem, r = st.cards[q.it.id]; return (o.hurt === t && q.fixed ? 8 : 0) + (r && r.due <= t + 1 ? 4 : 0) + (q.it.type === 'zi' ? 1.5 : 0) + (o.kd === 'dig' ? -3 : 0) + (o.k === N.lastK ? -60 : N.crew.indexOf(o.k) >= 0 ? -30 : 0) - q.i * 0.01; }
    l.sort(function (a, b) { return score(b) - score(a); }); var q = l[0], c = G.bankCard(q.it.id), i = G.BOSS.length, k = G.turn(t + 1); while (k === N.last || k === G.turn(t)) k = (k + 1) % i;
    N.v = { k: q.mem.k, id: q.it.id, s: G.cur.s, as: q.it.type, w: !!q.it.word, d: t, t: step() === 6 ? -1 : k, tag: q.it.type === 'yin' ? q.it.c : q.it.type === 'zi' && c ? c.zy : q.it.type === 'num' ? '數' : '？' }; // 考注音的，名牌寫國字；考國字的，名牌寫注音：都不會洩題
    if (N.v.t >= 0) N.v.l = T.trio(k, N.back); N.lastDay = t; G.save();
  }
  G.chief = function (d) { if (d !== G.today) return null; if (hot()) return big() ? T.KING[season()] : N.v.t; if (N.got && N.got.d === d) return N.got.t < 0 ? T.KING[N.got.s] : N.got.t; return null; };
  G.gone = function (o) { return !!N.v && o.k === N.v.k && (hot() || N.v.seen); };

  /* ---------- 考卷一定要出到他；同一天再寫一張的時候，他已經被抓走了，不會出 ---------- */
  G.first = function (s, l) { return hot() && N.v.s === s ? [{ id: N.v.id, as: N.v.as }].concat(l.filter(function (x) { return x.id !== N.v.id; })) : l; };
  var cards0 = P.cards, build0 = P.build;
  P.cards = function () { var l = cards0.apply(this, arguments); return N.v && N.v.d === G.today && N.v.seen ? l.filter(function (c) { return c.id !== N.v.id; }) : l; };
  P.build = function (st, s, plan0, d, seed) {
    var p = build0.apply(this, arguments), v = N.v, order, a, i; if (!v || !(P.first || []).some(function (x) { return x.id === v.id; }) || p.items.some(function (x) { return x.id === v.id; })) return p;
    order = plan0 || P.PLAN[s]; i = order.findIndex(function (x) { return x.type === v.as && (x.word === undefined || x.word === v.w); }); if (i < 0) return p; // 和前面的題目撞到字：先出他那一大題，再把大題排回原來的順序
    a = [order[i]].concat(order.filter(function (x, k) { return k !== i; })); p = build0(st, s, a, d, seed); function at(x) { return order.findIndex(function (y) { return y.type === x.type && y.word === x.word; }); } p.secs.sort(function (x, y) { return at(x) - at(y); }); p.items = [].concat.apply([], p.secs.map(function (x) { return x.items; })); return p;
  };

  /* ---------- 舞台：全螢幕的演出。點一下加快；按上一頁離開就收掉 ---------- */
  function Stage(cls, html) {
    var me = { fast: false, rate: 1.4, l: [], el: el('<div class="' + cls + '">' + html + '</div>') }; document.body.appendChild(me.el); document.documentElement.classList.add('noScroll'); on = me;
    me.gone = function () { return !me.el.isConnected; };
    me.hurry = function () { me.fast = true; me.l.forEach(function (a) { try { a.playbackRate = 3.2; } catch (e) {} }); };
    me.w = async function (ms) { var t = 0; while (t < ms && !me.gone()) { await F.wait(40); t += F.calm ? 200 : me.fast ? 130 : 40 * me.rate; } };
    me.a = function (e, fr, o) { // 動畫（做完會停在最後一格）
      if (!e || me.gone()) return Promise.resolve(); if (typeof o === 'number') o = { duration: o }; o = Object.assign({ fill: 'forwards', easing: 'ease-in-out' }, o); if (F.calm) { o.duration = 1; o.delay = 0; } var a = e.animate(fr, o); a.playbackRate = me.fast ? 3.2 : me.rate; me.l.push(a);
      return new Promise(function (r) { a.onfinish = r; setTimeout(r, (o.duration * (o.iterations || 1) + (o.delay || 0)) + 160); }).then(function () { me.l = me.l.filter(function (x) { return x !== a; }); });
    };
    me.cap = function (t, cls2) { var c = $('.ncap', me.el); if (!c) return; c.className = 'ncap ' + (cls2 || ''); c.innerHTML = t; if (t) me.a(c, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.05)' }, { opacity: 1, transform: 'translateX(-50%)' }], 240); };
    me.yell = function (t, x, y, s) { var n = el('<b class="nyell" style="left:' + x + 'px;top:' + y + 'px;font-size:' + s + 'px">' + t + '</b>'); ($('.nroom', me.el) || me.el).appendChild(n); me.a(n, [{ transform: 'translate(-50%,-50%) scale(.3) rotate(-12deg)' }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(-6deg)', offset: 0.3 }, { transform: 'translate(-50%,-50%) rotate(-6deg)', offset: 0.75 }, { transform: 'translate(-50%,-50%) rotate(-6deg)', opacity: 0 }], 800).then(function () { n.remove(); }); };
    me.skip = function () { // 跳過：幾十倍快、不出聲，畫面先蓋起來
      if (me.jump) return; me.jump = true; me.rate = 40; me.fast = false; F.hush = true; me.el.classList.add('skip'); me.l.forEach(function (a) { try { a.playbackRate = 40; } catch (e) {} }); setTimeout(function () { F.hush = false; }, 1600);
    };
    me.btn = function (t, f) { var b = el('<button type="button" class="nskip">' + t + '</button>'); b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); b.onclick = f; me.el.appendChild(b); return b; }; // 右上角的按鈕：不想看就跳過
    me.end = async function () { if (!me.gone()) { await me.a(me.el, [{ opacity: 1 }, { opacity: 0 }], 200); me.el.remove(); } if (on === me) on = null; if (!$('.pnBg')) document.documentElement.classList.remove('noScroll'); };
    return me;
  }
  function drop() { if (!on) return false; on.el.remove(); on = null; document.documentElement.classList.remove('noScroll'); return true; }
  /* 會動的東西：記得自己在哪裡，go 從現在的位置走過去 */
  function Actor(sg, html, w, ax, ay, under) {
    var R = $('.nroom', sg.el) || sg.el, e = el('<div class="nact" style="width:' + w + 'px;margin:' + -ay * w + 'px 0 0 ' + -ax * w + 'px;transform-origin:' + ax * w + 'px ' + ay * w + 'px">' + html + '</div>'), p = [0, 0, 0, 1, 1]; if (under) { e.classList.add('back'); R.insertBefore(e, under); } else R.appendChild(e);
    function t(q) { return 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) rotate(' + q[2] + 'deg) scale(' + q[3] + ',' + q[4] + ')'; }
    return { el: e, at: function () { return p; }, set: function (x, y, r, s) { p = [x, y, r || 0, s || 1, s || 1]; e.style.transform = t(p); }, off: function () { e.remove(); },
      go: function (x, y, ms, o) { o = o || {}; var q = [x, y, o.r || 0, o.sx || o.s || 1, o.sy || o.s || 1], f = [{ transform: t(p) }]; (o.via || []).forEach(function (v) { f.push({ transform: t([v[0], v[1], v[2] || 0, v[3] || 1, v[4] || v[3] || 1]) }); }); f.push({ transform: t(q) }); p = q; e.style.transform = t(q); return sg.a(e, f, { duration: ms, easing: o.ease || 'ease-in-out', delay: o.delay || 0, fill: 'none' }); } };
  }

  /* ---------- 1 關燈，小偷來了 ---------- */
  var QUILT = ['#e8793f', '#4a8cf0', '#4bb58a', '#b06fd8', '#e8a62e', '#e0607f'];
  function quilt(i) { var c = QUILT[i % 6]; return '<svg class="qlt" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M5 57C-2 26 14 8 50 8C86 8 102 26 95 57Z" fill="' + c + '" stroke="#2a1b3d" stroke-width="5"/><path d="M13 25Q50 6 87 25" fill="none" stroke="#fff" stroke-width="7" opacity=".85"/><path d="M34 40l8 8M42 40l-8 8M62 42l8 8M70 42l-8 8" stroke="#fff" stroke-width="3.6" opacity=".6"/></svg>'; }
  function sleepers(n, prop) {
    var v = N.v, l = [], o; function add(x) { if (x && x.k !== v.k && !(G.buried && G.buried(x)) /* 睡在土裡的不在床上 */ && l.indexOf(x) < 0 && l.length < n) l.push(x); } if (G.cur) (G.cur.joined || []).forEach(function (m) { if (!m.o.words) add(m.o); }); G.team().sort(function (a, b) { return b.last - a.last; }).forEach(add); o = member(v); l = [null].concat(l); l.splice(Math.max(1, l.length - 1), 0, o);
    return l.map(function (m, i) { var wide = m && (m.kd === 'num' || m.words); return '<span class="nsl' + (m === o ? ' vic' : '') + (wide ? ' wide' : '') + '" style="--i:' + i + '"><i>' + (m ? G.spr(m, { mood: 'sleep', still: true }) : G.capSvg({ mood: 'sleep', still: true })) + '</i>' + quilt(i) + '<em class="zz">z</em></span>' + (m === o ? prop : ''); }).join('');
  }
  async function play() {
    var v = N.v; if (!v || on) return; if (v.seen) return plane(); var small = innerWidth < 600, king = big(), sn = season(), way = king ? 'king' : ['hand', 'rod', 'box', 'hose'][N.back % 4], prop = { hand: 'cactus', rod: 'sock', box: 'duck', hose: 'duck', king: 'cactus' }[way];
    var sg = Stage('nightS lit s' + sn, '<div class="nroom"><i class="nwin"><u></u></i><i class="nray"></i><h2 class="ncap"></h2><span class="nlamp">' + T.lamp(false) + '</span><i class="ncone"></i><i class="ndesk"></i><div class="nrow">' + sleepers(small ? 2 : 3, '<span class="nprop">' + T.prop(prop) + '</span>') + '</div></div><div class="nlow"></div>'), N1 = sg.el, R = $('.nroom', N1), a = sg.a, w = sg.w;
    function tap(e) { if (!e.target.closest('.nlow') && !sg.jump) sg.hurry(); } N1.addEventListener('pointerdown', tap); var sk = sg.btn('跳過', function () { if (sg.bye) sg.bye(); else sg.skip(); });
    var W = R.clientWidth, H = R.clientHeight, vic = $('.vic', N1), body = $('i', vic), pr = $('.nprop', N1), all = $$('.nsl', N1), hw = Math.max(180, Math.min(360, W * 0.44));
    function mid(e, fy) { var r = e.getBoundingClientRect(), b = R.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height * (fy == null ? 0.5 : fy)]; }
    var V = mid(vic, 0.42), Q = mid(pr, 0.4), cap = $('.nsl', N1), C = mid(cap, 0.2), deskY = mid($('.nrow', N1), 1)[1];
    function hop(e, h, d) { return a(e, [{ transform: 'none' }, { transform: 'translateY(' + -(h || 40) + 'px) rotate(' + (d || 0) + 'deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'none' }], 380); }
    function quake(p) { F.shake(R, p || 12); all.forEach(function (e, i) { hop(e, 26 + i % 3 * 10, i % 2 ? 6 : -6); }); hop(pr, 34, 10); }
    async function achoo(x, y) { sg.yell('哈……', x, y, small ? 34 : 48); F.snd('wake'); await w(520); sg.yell('哈啾！', Math.min(W * 0.7, x), y - 10, small ? 62 : 104); F.snd('big'); quake(14); await w(560); }
    function awake() { body.innerHTML = G.spr(member(v), { mood: 'wow' }); var z = $('.zz', vic); if (z) z.remove(); }
    function empty() { body.style.visibility = 'hidden'; vic.classList.add('nhole'); }
    /* 把他抱走：從原位沿著路線飛出去 */
    function away(dx, dy, ms, o) { o = o || {}; return a(body, [{ transform: 'none' }].concat(o.via || []).concat([{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (o.r || 0) + 'deg) scale(' + (o.s || 1) + ')' }]), { duration: ms, easing: o.ease || 'ease-in' }).then(empty); }
    var ACT = {
      hand: async function () { // 大手：摸到仙人掌 → 打噴嚏 → 撞到桌子 → 抓走
        var m = Actor(sg, T.hand(), hw, 0.12, 0.42), i; m.set(W + hw * 0.4, Q[1] - 40); F.snd('wake'); await m.go(Q[0] + 26, Q[1] - 46, 780); for (i = 0; i < 2; i++) { F.snd('squeak'); await m.go(Q[0] + 18, Q[1] - 14, 130); await m.go(Q[0] + 26, Q[1] - 46, 130); }
        F.snd('bad'); sg.yell('噢！', Q[0] - 10, Q[1] - 130, small ? 48 : 74); await m.go(Q[0] + 60, Q[1] - 170, 160, { r: 24 }); await m.go(Q[0] + 54, Q[1] - 160, 380, { r: 18, via: [[Q[0] + 70, Q[1] - 170, 30], [Q[0] + 44, Q[1] - 160, 12]] }); if (sg.gone()) return;
        await achoo(W * 0.62, H * 0.32); await m.go(W - hw * 0.25, deskY - 6, 200, { r: -8, ease: 'ease-in' }); F.snd('stamp'); sg.yell('叩！', W - hw * 0.5, deskY - 120, small ? 40 : 60); F.shake(R, 9); await w(420); if (sg.gone()) return;
        for (i = 0; i < 4; i++) { F.snd('squeak'); await m.go(W - (W - V[0] - 20) * (i + 1) / 4, V[1] - (i % 2 ? 18 : 40), 150); } awake(); await w(300); m.el.innerHTML = T.hand(true); F.snd('chomp'); m.go(V[0] - 12, V[1], 90); await w(220); F.snd('swish'); away(W, -20, 560, { r: 12 }); await m.go(V[0] - 12 + W, V[1] - 20, 560, { ease: 'ease-in' }); m.off();
      },
      rod: async function () { // 釣竿：釣到臭襪子 → 甩到隊長頭上 → 釣走
        var z = Math.max(74, W * 0.11), m = Actor(sg, T.prop('hook'), z, 0.16, 0.7), s; m.set(Q[0], -60); F.snd('wake'); await m.go(Q[0] - 6, Q[1] - 34, 700); await m.go(Q[0], Q[1] + 6, 220); F.snd('chomp'); pr.style.visibility = 'hidden'; s = Actor(sg, T.prop('sock'), pr.offsetWidth, 0.5, 0.3); s.set(Q[0], Q[1]); s.go(Q[0], H * 0.3, 420); await m.go(Q[0], H * 0.3 - 8, 420); await w(200);
        sg.yell('好臭！', W * 0.62, H * 0.2, small ? 44 : 70); F.snd('bad'); await m.go(Q[0], H * 0.3 - 8, 420, { via: [[Q[0] - 26, H * 0.3, 14], [Q[0] + 26, H * 0.3, -14]] }); if (sg.gone()) return; F.snd('swish'); m.go(Q[0] - 60, H * 0.14, 300, { r: 20 }); await s.go(C[0] + 6, C[1] - 4, 460, { via: [[(Q[0] + C[0]) / 2, H * 0.06, -300]], r: -372, ease: 'linear' }); F.snd('splat'); hop(cap, 20, -8); await w(260); if (sg.gone()) return;
        await achoo(W * 0.6, H * 0.26); await m.go(V[0], V[1] - 70, 520); awake(); await w(260); F.snd('chomp'); await m.go(V[0] - 4, V[1] - 24, 140); await m.go(V[0], V[1] - 42, 420, { via: [[V[0] + 14, V[1] - 44, 8], [V[0] - 14, V[1] - 44, -8]] }); F.snd('swish'); away(0, -H * 1.1, 520, { via: [{ transform: 'translateY(16px) scale(1.1,.8)', offset: 0.25 }], r: 20 }); await m.go(V[0], V[1] - 42 - H * 1.1, 520, { via: [[V[0], V[1] - 26]], ease: 'ease-in' }); m.off();
      },
      box: async function () { // 長腳的紙箱：踩到小鴨 → 裝死 → 蓋住他走掉
        var z = Math.max(118, W * 0.19), m = Actor(sg, T.prop('box'), z, 0.5, 1.05), i, y = deskY - 2, n; m.set(W + z, y); m.el.classList.add('walk'); n = small ? 4 : 5; for (i = 0; i < n; i++) { F.snd('squeak'); await m.go(W + z * 0.6 - (W + z * 0.6 - Q[0] - z * 0.3) * (i + 1) / n, y - (i % 2 ? 6 : 0), 170, { r: i % 2 ? 4 : -4 }); }
        F.snd('squeak'); sg.yell('呱！', Q[0] - 20, Q[1] - 110, small ? 56 : 88); a(pr, [{ transform: 'none' }, { transform: 'scale(1.3,.3)' }, { transform: 'none' }], 300); await m.go(Q[0] + z * 0.3, y, 460, { via: [[Q[0] + z * 0.34, y - 110, 12]], ease: 'ease-out' }); m.el.classList.remove('walk'); m.el.classList.add('nShut'); sg.cap('……我是箱子。'); await w(900); if (sg.gone()) return;
        sg.cap(''); m.el.classList.remove('nShut'); await achoo(W * 0.6, H * 0.3); m.el.classList.add('walk'); for (i = 0; i < 3; i++) { F.snd('squeak'); await m.go(Q[0] + z * 0.3 + (V[0] + 6 - Q[0] - z * 0.3) * (i + 1) / 3, y - (i < 2 ? 60 : 130), 190, { r: i % 2 ? 5 : -5 }); } awake(); await w(320); F.snd('stamp'); await m.go(V[0], y + 2, 120, { ease: 'ease-in' }); F.shake(R, 7); empty(); await m.go(V[0], y + 2, 200, { via: [[V[0], y + 2, 0, 1.12, 0.86]] }); F.snd('swish'); await m.go(W + z * 1.4, y, 900, { via: [[V[0] + W * 0.12, y - 10, 5], [V[0] + W * 0.24, y, -5], [V[0] + W * 0.36, y - 10, 5]], ease: 'ease-in' }); m.off();
      },
      hose: async function () { // 吸塵器：吸到小鴨塞住 → 噗一聲噴到隊長頭上 → 吸走
        var z = Math.max(104, W * 0.17), m = Actor(sg, T.prop('hose'), z, 0.12, 0.5), s; m.set(W + z, V[1]); F.snd('wake'); await m.go(Q[0] + 54, Q[1] - 6, 620); F.snd('page'); all.forEach(function (e, i) { a(e, [{ transform: 'none' }, { transform: 'skewX(-14deg)' }, { transform: 'skewX(-9deg)' }, { transform: 'none' }], 900); }); a(pr, [{ transform: 'none' }, { transform: 'translateX(20px) scale(1.2,.8)', offset: 0.5 }, { transform: 'translate(60px,0) scale(.3)' }], 420).then(function () { pr.style.visibility = 'hidden'; }); await w(460); F.snd('gulp'); await m.go(Q[0] + 58, Q[1] - 6, 420, { via: [[Q[0] + 50, Q[1] - 12, 3, 1.16, 1.3], [Q[0] + 62, Q[1], -3, 1, 1]] });
        sg.yell('呱……', Q[0] - 30, Q[1] - 110, small ? 36 : 54); F.snd('squeak'); await w(560); if (sg.gone()) return; F.snd('splat'); sg.yell('噗！', Q[0] - 40, Q[1] - 120, small ? 58 : 92); s = Actor(sg, T.prop('duck'), pr.offsetWidth, 0.5, 0.9); s.set(Q[0], Q[1]); m.go(Q[0] + 100, Q[1] - 6, 160, { r: 6 }); await s.go(C[0], C[1] - 4, 560, { via: [[(Q[0] + C[0]) / 2, H * 0.08, -360]], r: -720, ease: 'linear' }); F.snd('squeak'); hop(cap, 18, 8); quake(8); await w(420); if (sg.gone()) return;
        await achoo(W * 0.62, H * 0.3); await m.go(V[0] + 96, V[1], 420); awake(); await w(300); F.snd('page'); away(92, 0, 700, { via: [{ transform: 'translateX(-10px) skewX(10deg)', offset: 0.2 }, { transform: 'translateX(24px) scale(1.6,.6)', offset: 0.6 }], s: 0.15 }); await w(700); F.snd('gulp'); await m.go(V[0] + 96, V[1], 260, { via: [[V[0] + 90, V[1], 0, 1.3, 1.3]] }); F.snd('swish'); await m.go(W + z * 1.4, V[1] - 30, 420, { ease: 'ease-in' }); m.off();
      },
      king: async function () { // 第 7 次：大魔王自己來。影子把月亮遮住，兩隻手一起伸過來
        var z = Math.min(W * 1.15, 900), m = Actor(sg, '<span class="shade">' + T.KING[sn].svg() + '</span>', z, 0.5, 0.52, $('.nlamp', N1)), g1, g2, y = V[1] - 30; m.set(W * 0.56, deskY + z * 0.4); F.snd('big'); $('.nwin', N1).classList.add('out'); await m.go(W * 0.56, deskY - z * 0.02, 1500); F.shake(R, 8); await w(260); if (sg.gone()) return; await achoo(W * 0.5, H * 0.2);
        g1 = Actor(sg, '<span class="nFlip">' + T.glove() + '</span>', z * 0.2, 0.5, 0.5); g2 = Actor(sg, T.glove(), z * 0.2, 0.5, 0.5); g1.set(-z * 0.2, y); g2.set(W + z * 0.2, y); awake(); F.snd('wake'); g1.go(V[0] - z * 0.13, y, 560); await g2.go(V[0] + z * 0.13, y, 560); F.snd('chomp'); g1.go(V[0] - z * 0.09, y, 100); await g2.go(V[0] + z * 0.09, y, 100); sg.cap('明天，我親自等你。', 'say'); a(body, [{ transform: 'none' }, { transform: 'translateY(' + -H * 0.2 + 'px)' }], { duration: 600, easing: 'ease-in-out' }); g1.go(V[0] - z * 0.09, y - H * 0.2, 600); await g2.go(V[0] + z * 0.09, y - H * 0.2, 600); await w(900); if (sg.gone()) return; F.snd('swish'); body.style.visibility = 'hidden'; g1.off(); g2.off(); await m.go(W * 0.56, deskY + z * 0.5, 520, { ease: 'ease-in' }); m.off(); $('.nwin', N1).classList.remove('out'); sg.cap('');
      }
    };
    if (N.back > 3 && !king) sg.rate = 1.6; // 四種偷法都看過了，演快一點
    // 喀
    await w(F.calm ? 200 : N.back ? 360 : 620); if (sg.gone()) return; F.snd('cork'); N1.classList.remove('lit'); await w(160); N1.classList.add('lit'); await w(90); N1.classList.remove('lit'); F.snd('cork'); sg.cap('呼……呼……', 'soft'); F.snd('hug'); await w(N.back ? 600 : 1150); if (sg.gone()) return; sg.cap('');
    try { await ACT[way](); } catch (e) { empty(); } if (sg.gone()) return; empty(); await w(260);
    sk.textContent = '先睡了'; var g0 = await guess(sg, V, deskY, king); sk.remove(); if (sg.gone() || g0 == null) return; v.seen = true; if (g0 === 'bye') { G.save(); return sg.end(); } v.g = g0; G.save(); await w(F.calm ? 500 : 1500); if (sg.gone()) return; await sg.end();
  }

  /* 今天寫別科、還沒去救他的晚上：他折了一架紙飛機飛回來 */
  async function plane() {
    var v = N.v; if (!hot() || v.p === G.today) return; v.p = G.today; G.save(); var sg = Stage('nightS lit s' + season(), '<div class="nroom"><i class="nwin"><u></u></i><i class="nray"></i><h2 class="ncap"></h2><span class="nlamp">' + T.lamp(false) + '</span><i class="ncone"></i><i class="ndesk"></i><div class="nrow">' + sleepers(innerWidth < 600 ? 2 : 3, '') + '</div></div>'), N1 = sg.el, w = sg.w; N1.addEventListener('pointerdown', sg.hurry); sg.btn('跳過', function () { sg.end(); }); var vic = $('.vic', N1); $('i', vic).style.visibility = 'hidden'; vic.classList.add('nhole');
    await w(420); if (sg.gone()) return; F.snd('cork'); N1.classList.remove('lit'); await w(500); var R = $('.nroom', N1), W = R.clientWidth, H = R.clientHeight, m = Actor(sg, '<svg viewBox="0 0 100 60"><path d="M4 6L96 28L30 56L34 34Z" fill="#fffdf4" stroke="#2a1b3d" stroke-width="4.5" stroke-linejoin="round"/><path d="M34 34L96 28" stroke="#2a1b3d" stroke-width="3.6"/></svg>', Math.max(84, W * 0.13), 0.5, 0.5), n; m.set(W * 0.86, H * 0.16, 170, 0.3); F.snd('swish');
    await m.go(W * 0.44, H * 0.46, 1500, { via: [[W * 0.5, H * 0.24, 175, 0.6], [W * 0.14, H * 0.3, 60, 0.9], [W * 0.3, H * 0.44, -10, 1.2]], r: 4, s: 1.4 }); if (sg.gone()) return; F.snd('page'); m.off(); n = Actor(sg, '<div class="nnote"><span class="ncg">' + T.tied(v.tag).draw('scared') + '</span><b>我在' + G.SUBJ[v.s] + '考卷裡，<br>等你喔！</b></div>', Math.min(W * 0.88, 560), 0.5, 0.5); n.set(W * 0.5, H * 0.4, -3, 0.3); await n.go(W * 0.5, H * 0.4, 260, { via: [[W * 0.5, H * 0.4, 2, 1.12]], r: -3 }); await w(1900); await sg.end();
  }

  /* ---------- 2 猜是誰：用手指圈起來 ---------- */
  function guess(sg, V, deskY, king) {
    return new Promise(function (ok) {
      sg.el.classList.remove('skip'); sg.rate = 1; F.hush = false; sg.bye = function () { if (done) return; done = true; clearInterval(tmr); F.snd('page'); ok('bye'); }; // 先睡了：不猜也可以
      var v = N.v, k = kind(), low = $('.nlow', sg.el), K = T.KING[season()], tmr = setInterval(function () { if (sg.gone()) { clearInterval(tmr); ok(null); } }, 400), q = king ? null : T.looks(v.t), done = false;
      if (king) low.classList.add('kq'); low.innerHTML = (king ? '<div class="nclue big">' + T.board(season(), 6) + '</div><p class="nq"><b>大魔王是誰？</b>照片只差一塊了<br><em>把他圈起來</em></p>' : '<div class="nclue">' + k.clue(q) + '</div><p class="nq"><b>小偷掉了' + k.n + '！</b>看他們的' + k.at + '<br><em>把小偷圈起來</em></p>')
        + '<div class="nsus">' + (king ? K.opts.map(function (o) { return '<button type="button" class="nsu k" data-n="' + T.OPTN[o] + '">' + T.opt(o) + '<b>' + T.OPTN[o] + '</b></button>'; }) : v.l.map(function (i) { return '<button type="button" class="nsu" data-n="' + G.BOSS[i].n + '"><span class="nface">' + Mon.svg(mon(i), 'smirk', { crown: true }) + '</span><span class="nown">' + k.own(T.looks(i), Mon.color(mon(i))) + '</span><b>' + G.BOSS[i].n + '</b></button>'; })).join('') + '</div><svg class="nink" aria-hidden="true"><path/></svg><p class="nok" aria-live="polite"></p>';
      if (!king) { var c = Actor(sg, k.clue(q), Math.max(70, innerWidth * 0.1), 0.5, 0.9); c.set(V[0], -80); F.snd('swish'); c.go(V[0], deskY - 4, 520, { via: [[V[0], deskY - 4, 200], [V[0], deskY - 60, 280], [V[0], deskY - 4, 340]], r: 360, ease: 'linear' }); setTimeout(function () { F.snd('stamp'); }, 200); }
      var rm = $('.nroom', sg.el); rm.style.setProperty('--up', Math.max(0, low.offsetHeight - $('.ndesk', sg.el).offsetHeight + 40) + 'px'); setTimeout(function () { low.classList.add('up'); rm.classList.add('ask'); F.snd('page'); }, F.calm ? 10 : king ? 100 : 700); sg.fast = false;
      var pts = null, ink = $('.nink', low), pa = ink.firstChild, sus = $$('.nsu', low);
      function xy(e) { var r = low.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
      function near(x, y) { var b = null; sus.forEach(function (s, i) { var r = s.getBoundingClientRect(), o = low.getBoundingClientRect(), d = Math.pow(r.left - o.left + r.width / 2 - x, 2) + Math.pow(r.top - o.top + r.height / 2 - y, 2); if (!b || d < b[0]) b = [d, i, r]; }); return b; }
      function pick(i, own) {
        if (done) return; done = true; clearInterval(tmr); var s = sus[i]; F.snd('circle'); s.classList.add('on'); sus.forEach(function (x) { if (x !== s) x.classList.add('off'); }); if (!own) { pa.setAttribute('d', ''); s.insertAdjacentHTML('beforeend', S.pen('circle', { style: 'left:-5%;top:-5%;width:110%;height:110%' })); }
        setTimeout(function () { if (sg.gone()) return; F.snd('stamp'); $('.nok', low).innerHTML = '明天揭曉！'; $('.nok', low).classList.add('on'); }, F.calm ? 10 : 420); ok(king ? i : v.l[i]);
      }
      low.addEventListener('pointerdown', function (e) { if (done || !low.classList.contains('up')) return; pts = [xy(e)]; try { low.setPointerCapture(e.pointerId); } catch (x) {} });
      low.addEventListener('pointermove', function (e) { if (!pts || done) return; pts.push(xy(e)); pa.setAttribute('d', Pad.path(pts)); if (pts.length % 5 === 0) F.snd('write'); });
      low.addEventListener('pointerup', function (e) { if (!pts || done) return; var l = pts, L = 0, x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0, i, b; pts = null; l.forEach(function (p, i) { if (i) L += Math.abs(p[0] - l[i - 1][0]) + Math.abs(p[1] - l[i - 1][1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); b = near((x0 + x1) / 2, (y0 + y1) / 2); i = sus[b[1]].getBoundingClientRect(); var r = low.getBoundingClientRect(); if ((y0 + y1) / 2 < i.top - r.top - 60) { pa.setAttribute('d', ''); F.snd('boing'); sus.forEach(function (s, k) { G.anim(s, [{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 260, delay: k * 70 }); }); /* 圈到空的地方，三個人跳一下：「在這裡！」 */ return; } pick(b[1], L > i.width * 1.2); });
      sus.forEach(function (s, i) { s.onclick = function () { if (low.classList.contains('up')) pick(i); }; });
    });
  }
  G.on('leave', play); // 按「回桌上」
  G.on('before', async function () { if (drop() && N.v && !N.v.seen) { N.v.seen = true; G.save(); return; } if (N.v && !N.v.seen && N.v.d === G.today && G.phase !== 'write') await play(); }); // 沒按「回桌上」就離開收尾的，首頁打開以前補演；演到一半按上一頁就收掉

  /* ---------- 收尾畫面「明天」那一塊：大魔王的照片 ---------- */
  G.tomorrow = function () {
    if (!window.Daily || Daily.on('night')) plan(); var got = N.got && N.got.d === G.today ? N.got : null, sn = got ? got.s : season(), n = got ? got.n + 1 : step(), K = T.KING[sn], tease = N.v && N.v.d === G.today && !N.v.seen, h = '', t;
    if (got || n) { t = got ? n === 7 ? '<b>真面目：' + K.real + '！</b>大魔王抓到了' : '<b>小偷掉下一塊照片！</b>' + ['這是誰的照片？', '嗯……兩塊了，看不太出來', '好像有顏色了，像什麼？', '越來越像……？', '你是不是猜到了？', '只差最後一塊！'][n - 1] : '<b>大魔王的照片</b>' + n + '／7'; h = '<button type="button" class="nbd">' + T.board(sn, n, { fresh: got ? n - 1 : -1 }) + '<span>' + t + '</span></button>'; }
    if (hot()) h += '<p class="nst">' + sign(N.v) + '還在' + G.SUBJ[N.v.s] + '考卷裡吃點心，哪天去救都可以。</p>';
    if (tease) h += '<p class="nst fl"><i>' + T.lamp(false) + '</i>桌燈怎麼一閃一閃的？</p>'; return h;
  };
  G.on('end', function (x) { var b = $('.nbd', x.loot); if (b) b.onclick = function () { F.snd('pop'); F.bump($('.pzb', b), 1.06); }; });

  /* ---------- 3 隔天：空位、小偷的信 ---------- */
  G.seat = function () {
    var v = N.v; if (!v || !(hot() || v.seen)) return null;
    return { html: T.empty(v.tag), label: '空著的位子', hi: hot() ? v.open ? '走，去救他！' : '他不見了！' : '我守在這裡，明天見。', tap: function (e) { F.snd('squeak'); G.sayAt(e, hot() ? '他在' + G.SUBJ[v.s] + '考卷裡等你！' : '他很安全！<br>明天就知道是誰。', 1900); } };
  };
  function caged(v, slim) { return '<p class="nin">' + (slim ? '' : '<span class="ncg">' + T.tied(v.tag).draw('scared') + '</span>') + '<span>他被綁在<b>' + G.SUBJ[v.s] + '考卷</b>裡。' + (slim ? '' : '<br>') + '寫對，繩子就斷！</span></p>'; }
  /* 揭曉：線索和小偷身上的擺在一起 */
  function truth(v) {
    if (v.t < 0) { var K = T.KING[season()]; return '<h2>' + K.n + '來了！</h2><p class="npair"><span class="nk7">' + T.board(season(), 6) + '</span></p>'; }
    var k = kind(), q = T.looks(v.t), hit = v.g === v.t, nm = G.BOSS[v.t].n; return '<h2>' + (v.g == null ? '小偷是「' + nm + '」！' : hit ? '猜對了，是「' + nm + '」！' : '是「' + nm + '」！') + '</h2><p class="npair"><span>' + k.clue(q) + '</span><i>＝</i><span class="me2">' + k.own(q, Mon.color(mon(v.t))) + '</span>' + (hit || v.g == null ? '' : '<i class="ne">≠</i><span class="me3">' + k.own(T.looks(v.g), Mon.color(mon(v.g))) + '</span>') + '<small>' + (hit ? '眼睛好利！' : v.g == null ? '線索在這裡：<br>' + k.at + '一模一樣' : '右邊是你圈的' + G.BOSS[v.g].n + '，<br>看出差在哪裡了嗎？') + '</small></p>';
  }
  G.on('home', function (x) {
    var v = N.v, s = $('.slip .story', x.app), b = $('.cast .lead', x.app), busy = false, sub; if (!v) return;
    if (!hot()) { if (v.seen) s.innerHTML = '<h2>' + sign(v) + '去玩捉迷藏了！</h2><p>他很安全，還帶了點心。<br>' + (v.g == null ? '小偷會寄信來，明天揭曉。' : '你圈的是「' + (v.t < 0 ? T.OPTN[T.KING[season()].opts[v.g]] : G.BOSS[v.g].n) + '」，明天揭曉。') + '</p>'; return; }
    sub = $('.sub[data-s=' + v.s + ']', x.app); if (sub) { sub.classList.add('ncell'); sub.insertAdjacentHTML('beforeend', '<i class="nbars">' + T.tied(v.tag).draw('scared', { still: true }) + '</i>'); $('small', sub).textContent = '他被綁在這裡！'; } if (!b) { if (!x.did.length) return; if (!v.open) { s.innerHTML = '<h2>小偷的信還沒拆</h2><p>想看看是誰嗎？</p><button type="button" class="btn big wide" data-open>拆信</button>'; $('[data-open]', s).onclick = function () { v.open = true; G.save(); F.snd('page'); s.innerHTML = truth(v) + caged(v, true); G.anim(s, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); }; return; } s.innerHTML = '<h2>' + sign(v) + '還在等你</h2>' + caged(v).replace('寫對，繩子就斷！', '他很安全，哪天去救都可以。'); return; }
    if (v.open) { s.innerHTML = '<h2>去救' + sign(v) + '！</h2>' + caged(v); return; }
    b.classList.add('env'); b.setAttribute('aria-label', '拆信'); b.innerHTML = G.letter(G.today); s.innerHTML = '<h2>小偷寄信來了！</h2><p>' + x.lead.i.hint + '<br>按一下，拆開看看是誰。</p>';
    var hop = setInterval(function () { if (!b.isConnected || busy) { clearInterval(hop); return; } if (!F.calm && !$('.pnBg')) G.anim(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: 0.2 }, { transform: 'translateY(-16px) rotate(-6deg)', offset: 0.5 }, { transform: 'rotate(4deg)', offset: 0.75 }, { transform: 'none' }], { duration: 520 }); }, 1500);
    b.onclick = async function () {
      if (busy) return; busy = true; v.open = true; G.save(); var a = F.at(b), l = b.firstChild, hit = v.t < 0 ? v.g === T.KING[season()].a : v.g === v.t, c = $('.wk.capt', x.app); F.snd('wake'); F.shake(b, 12); await F.wait(F.calm ? 60 : 380); if (!b.isConnected) return;
      F.snd('page'); F.burst(a[0], a[1], { n: 14, colors: ['#fff6dc', '#e8372c', '#f2dfb0'], spread: 130 }); G.anim(l, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3,.2) rotate(8deg)', opacity: 0 }], { duration: 200 }); await F.wait(F.calm ? 40 : 160); if (!b.isConnected) return;
      b.classList.remove('env'); b.innerHTML = Mon.svg(x.lead, hit ? 'scared' : 'smirk', { crown: true }); b.setAttribute('aria-label', x.lead.n); F.snd('boing'); G.anim(b.firstChild, [{ transform: 'translateY(30px) scale(.2)' }, { transform: 'translateY(-70px) scale(1.1,1.25) rotate(-8deg)', offset: 0.45 }, { transform: 'scale(1.25,.8)', offset: 0.8 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
      var so = $('.slip .soon', x.app); if (so) { so.remove(); $('.slip', x.app).classList.remove('hs'); }
      s.innerHTML = truth(v) + caged(v, true); G.anim(s, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); if (v.g != null && v.t >= 0) { if (hit) { F.snd('win'); $('h2', s).classList.add('nhit'); } var m2 = $('.me2', s); if (m2) m2.insertAdjacentHTML('beforeend', S.pen('circle', { style: 'left:-8%;top:-8%;width:116%;height:116%' })); }
      await F.wait(F.calm ? 60 : 480); if (!b.isConnected || $('.pnBg')) return; G.sayAt(b, v.t < 0 ? '哼，照片差一塊，<br>你不知道我是誰！' : v.g == null ? '沒錯，就是我！' : hit ? '可惡，被看出來了！' : '嘿嘿，猜錯了吧！', 1700); await F.wait(1800); if (!b.isConnected || G.phase !== 'home' || $('.pnBg') || !c) return;
      F.snd('up'); G.anim(c.firstChild, [{ transform: 'none' }, { transform: 'translateY(-30px) scale(.94,1.08)', offset: 0.5 }, { transform: 'none' }], { duration: 420 }); G.sayAt(c, v.t < 0 ? '大決戰！大家一起上！' : hit ? '我就說是他嘛！' : '沒關係，去救他！', 1800);
      b.onclick = function () { F.snd('boing'); G.sayAt(b, hit ? '你怎麼看出來的……' : '人在我這裡！', 1500); };
    };
  });
  G.on('roster', function (x) { // 名冊最下面：大魔王的照片
    var n = step(), h = ''; if (x.page !== 'team') return; if (N.v && (hot() || N.v.seen)) h += '<p class="more nst2">' + sign(N.v) + '在' + G.SUBJ[N.v.s] + '考卷裡等你，哪天去救都可以。</p>'; if (n || N.won.length) h += '<div class="nalb">' + N.won.slice(-4).map(function (w) { return '<figure>' + T.board(w.s, 7) + '<figcaption>抓到' + T.KING[w.s].real + '了</figcaption></figure>'; }).join('') + (n ? '<figure>' + T.board(season(), n) + '<figcaption>大魔王的照片 ' + n + '／7</figcaption></figure>' : '') + '</div>'; if (h) x.book.insertAdjacentHTML('beforeend', h);
  });

  /* ---------- 4 考卷上：他被綁在格子裡 ---------- */
  G.on('write', function (x) {
    if (!hot() || N.v.s !== x.cur.s) return; var v = N.v, q = x.sh.q.filter(function (q) { return q.it.id === v.id; })[0], t = v.tag, i = 0, c, b; if (!q) { q = x.sh.q[0]; t = '？'; } q.captive = true; q.quiet = true; c = q.cells[i]; c.veil = T.tied(t); c.st = ''; c.rest = 'scared'; c.el.innerHTML = Mon.svg(c.veil, 'scared'); b = q.pads[i]; c.set(b.empty() ? 'sit' : 'hug'); b.el.classList.add('ntied'); b.el.insertAdjacentHTML('beforeend', '<i class="nframe"></i>');
    var sm = $('.head h1 small', x.sh.el); if (sm) { q.sm0 = sm.textContent; sm.innerHTML = '<b class="nsos">有人被綁在' + (x.sh.paper.secs.length > 1 ? '第' + P.NO[q.sec] + '大題' : '考卷裡') + '，寫對就能救他！</b>'; }
  });
  G.on('fight', async function (x) { if (x.q.captive && x.r.v === 'ok') { var f = G.cur.fast; if (window.Tempo) Tempo.rate(1); /* 自己有自己的快慢；上一個先跑完 */ await F.wait(F.calm ? 40 : 420); await rescue(x.q); G.cur.fast = f; } });
  G.on('saved', async function (x) { if (x.q.captive && hot()) { await F.wait(F.calm ? 40 : 620); await rescue(x.q); } });

  /* 他救出來了：先記好，再演。劃斷繩子 → 特別招式 → 小偷飛走，掉下一塊照片 */
  var TRICK = ['甩飛你！', '繩子彈弓！', '分身術！', '筆畫飛彈！', '超大印章！'];
  async function rescue(q) {
    var v = N.v, th = thiefMon(), k7 = big(), sn = season(), n = step(), mv = N.back % 5, me = G.cur, ink = Crew.join(q.it.boxes.map(function (b, i) { return b.isUnit ? null : q.pads[i]; })), look = G.look1(q, 0), o0 = member(v), lv = Math.max(1, o0 ? o0.lv : 1); q.captive = false; q.quiet = false; $$('.nframe', q.el).forEach(function (e) { e.remove(); }); var sm = $('.nsos', G.sh.el); if (sm) sm.outerHTML = q.sm0;
    N.got = { d: G.today, n: n, s: sn, t: v.t }; N.last = v.t; N.lastK = v.k; N.crew = n ? N.crew.concat([v.k]) : [v.k]; N.back++; N.v = null; if (k7) N.fin = { s: sn, d: G.today }; G.save();
    if (!ink || !ink.length) ink = o0 && o0.ink; if (!ink || me.hop) return; /* 按了「跳到分數」：救到了、照片也拿到了，只是不演 */ function hero(o) { return Crew.svg(ink, Object.assign({}, look, { lv: lv }, o)); }
    /* 考卷改到一半，救人要快 */ var sg = Stage('snapS', '<i class="nrays"></i><h2 class="ncap"></h2><i class="nfloor"></i>'), E = sg.el , sgr = sg.rate = 2.3, a = sg.a, w = sg.w, W = innerWidth, H = innerHeight, z = Math.min(280, W * 0.35, H * 0.27), y = H * 0.79, X = W * 0.27, X2 = W * 0.74;
    var h = Actor(sg, '<div class="nhero" style="height:' + z + 'px">' + hero({ mood: 'worry' }) + '</div>', z, 0.5, 0.92), t = Actor(sg, '<div>' + Mon.svg(th, 'smirk', { crown: true }) + '</div>', z * 1.15, 0.5, 1); h.set(X, y); t.set(X2, y); $('.nhero', E).insertAdjacentHTML('beforeend', '<svg class="nropes" viewBox="0 0 120 120" aria-hidden="true"><g class="l">' + T.rope('M2 44Q30 54 60 52') + T.rope('M0 78Q30 90 60 86') + '</g><g class="r">' + T.rope('M60 52Q92 50 118 40') + T.rope('M60 86Q92 84 120 74') + '</g></svg>'); var hr = $('.nhero', E), wd = hr.firstChild.getBoundingClientRect().width, k = Math.min(1, z * 1.42 / wd); hr.style.height = z * k + 'px'; h.el.style.transformOrigin = z / 2 + 'px ' + z * k * 0.92 + 'px'; h.el.style.marginTop = -z * k * 0.92 + 'px'; hr.style.setProperty('--rw', Math.max(z * 0.9, wd * k) + 'px'); // 很長的數字要縮小，才不會跑到畫面外面

    F.snd('up'); a(h.el.firstChild, [{ transform: 'translateY(60px) scale(.4)' }, { transform: 'translateY(-14px) scale(1.06)' }, { transform: 'none' }], 300); a(t.el.firstChild, [{ transform: 'translateX(160px)' }, { transform: 'none' }], 300); sg.cap('用手指劃斷繩子！'); var hint = el('<i class="nswipe" style="left:' + X + 'px;top:' + (y - z * 0.45) + 'px;width:' + z * 1.5 + 'px"></i>'); E.appendChild(hint);
    await slash(sg, h, E); if (sg.gone()) return; hint.remove(); sg.cap(''); F.snd('hit'); F.snd('swish'); a($('.nropes .l', E), [{ transform: 'none', opacity: 1 }, { transform: 'translate(-60px,50px) rotate(-70deg)', opacity: 0 }], 380); a($('.nropes .r', E), [{ transform: 'none', opacity: 1 }, { transform: 'translate(60px,40px) rotate(80deg)', opacity: 0 }], 380); var p = F.at(h.el); F.burst(p[0], p[1], { n: 14, colors: ['#e2b36b', '#ffd23e', '#fff'], spread: 130 });
    function face(m, c) { var s = $('.nhero > svg:first-child', E); if (s) s.outerHTML = hero({ mood: m, cls: c }); } face('fierce'); Mon.mood(t.el, 'scared'); sg.a(h.el.firstChild, [{ transform: 'none' }, { transform: 'scale(1.16,1.2)' }, { transform: 'none' }], 260); await w(260); if (sg.gone()) return; sg.fast = false; sg.cap(TRICK[mv], 'mv'); F.snd('magic'); await w(260); await trick[mv](sg, h, t, { z: z, k: k, X: X, X2: X2, y: y, W: W, H: H, ink: ink, col: look.col, face: face }); if (sg.gone()) return;
    // 打飛
    sg.cap('');     var c2 = F.at(t.el); F.snd('hit'); F.snd('splat'); F.shake(E, 14); F.burst(c2[0], c2[1], { n: 22, spread: 200 }); Mon.mood(t.el, 'hit'); await t.go(W * 0.94, H * 0.1, 560, { via: [[X2 + W * 0.06, H * 0.4, 300, 0.7]], r: 900, s: 0.05, ease: 'ease-out' }); t.off(); F.snd('coin'); F.burst(W * 0.92, H * 0.11, { n: 7, colors: ['#ffd23e', '#fff'], spread: 46 }); face('happy', 'cheer'); h.go(X, y, 260, { via: [[(X + h.at()[0]) / 2, y - 30]] });
    if (!k7) { var pc = Actor(sg, T.piece(sn, n), Math.min(W * 0.5, 320), 0.5, 0.5); pc.set(W * 0.86, H * 0.12, 0, 0.3); F.snd('page'); await pc.go(W * 0.64, H * 0.44, 620, { via: [[W * 0.6, H * 0.22, 40, 0.6], [W * 0.76, H * 0.32, -30, 0.8]], r: -6 }); F.snd('stamp'); sg.cap('掉下一塊照片！' + (n + 1) + '／7'); await w(1000); } else { sg.cap('歸隊！'); await w(600); }
    if (G.cur === me) await sg.end(); else drop();
  }
  /* 等孩子劃一下（往哪個方向都可以）；兩秒多沒動，他就自己掙開 */
  function slash(sg, h, E) {
    return new Promise(function (ok) {
      var pts = null, len = 0, done = false, tr = el('<svg class="nslash" aria-hidden="true"><path/></svg>'), t0 = setTimeout(function () { fin(); }, F.calm ? 300 : 2600); E.appendChild(tr); function fin() { if (done) return; done = true; clearTimeout(t0); E.removeEventListener('pointerdown', dn); E.removeEventListener('pointermove', mv); E.removeEventListener('pointerup', up); setTimeout(function () { tr.remove(); }, 260); ok(); }
      function dn(e) { e.stopPropagation(); pts = [[e.clientX, e.clientY]]; pts.x = e.clientX; pts.y = e.clientY; F.shake(h.el.firstChild, 5); F.snd('squeak'); } function mv(e) { if (!pts) return; pts.push([e.clientX, e.clientY]); if (pts.length > 14) pts.shift(); tr.firstChild.setAttribute('d', Pad.path(pts)); var a = pts[0], b = pts[pts.length - 1]; /* 慢慢劃、彎彎劃也算，看劃了多長 */ len += Math.abs(e.clientX - pts.x) + Math.abs(e.clientY - pts.y); pts.x = e.clientX; pts.y = e.clientY; if (len > 80 || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 60) fin(); } function up() { if (pts && !done) { F.snd('boing'); F.shake(h.el.firstChild, 9); tr.firstChild.setAttribute('d', ''); } pts = null; }
      E.addEventListener('pointerdown', dn); E.addEventListener('pointermove', mv); E.addEventListener('pointerup', up);
    });
  }
  /* 平常看不到的特別招式，照次數輪流 */
  var trick = [
    async function (sg, h, t, o) { // 用剛剛綁他的繩子把小偷甩起來
      var cx = o.W * 0.45, L = o.X2 - cx, R = o.W * 0.33, r, i, via = [], ln = [], cy = o.y - o.z * 0.4; await h.go(cx, o.y, 200, { via: [[(o.X + cx) / 2, o.y - 40, 10]] }); r = el('<i class="nline" style="left:' + cx + 'px;top:' + cy + 'px;width:' + L + 'px"></i>'); sg.el.appendChild(r); F.snd('swish'); await sg.a(r, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 150); Mon.mood(t.el, 'hit');
      for (i = 1; i < 32; i++) { var q = i / 32, g = q * q * Math.PI * 4, z = L + (R - L) * q, x = Math.cos(g) * z, y = -Math.sin(g) * Math.min(z, o.H * 0.24) * 0.9 - (1 - Math.cos(g)) * 22; via.push([cx + x, o.y + y, -g * 57]); ln.push({ transform: 'rotate(' + (Math.atan2(y - o.z * 0.1, x) * 57.3 + (x < 0 && y - o.z * 0.1 < 0 ? 0 : 0)).toFixed(1) + 'deg) scaleX(' + (Math.sqrt(x * x + y * y) / L).toFixed(3) + ')' }); }
      for (i = 1; i < ln.length; i++) { var p0 = parseFloat(ln[i - 1].transform.slice(7)), p1 = parseFloat(ln[i].transform.slice(7)); while (p1 - p0 > 180) p1 -= 360; while (p0 - p1 > 180) p1 += 360; ln[i].transform = ln[i].transform.replace(/rotate\([^)]*\)/, 'rotate(' + p1 + 'deg)'); } // 角度要接得起來，不然線會倒著轉
      for (i = 0; i < 3; i++) setTimeout(function () { F.snd('swish'); }, 260 + i * 260); sg.a(r, ln, { duration: 1050, easing: 'linear' }); h.go(cx, o.y, 1050, { via: [[cx, o.y, -8, 1.05, 0.95], [cx, o.y, 8, 0.95, 1.05], [cx, o.y, -10, 1.05, 0.95], [cx, o.y, 10, 1, 1]] }); await t.go(o.X2, o.y - 60, 1050, { via: via, ease: 'linear' }); r.remove();
    },
    async function (sg, h, t, o) { // 繩子變成彈弓
      var s = el('<svg class="nsling" aria-hidden="true"><path/><path/><path/></svg>'), pa = s.children, x = o.X + o.z * 0.5, y0 = o.y - o.z * 1.05, y1 = o.y + 4; sg.el.appendChild(s); function band(p) { var d = 'M' + x + ' ' + y0 + 'L' + p + ' ' + (o.y - o.z * 0.45) + 'L' + x + ' ' + y1; [].forEach.call(pa, function (e) { e.setAttribute('d', d); }); } band(x); F.snd('squeak'); var pull = Math.min(o.X - 20, o.z * 0.9), i; h.go(o.X - pull * 0.7, o.y, 520, { sx: 0.74, sy: 1.12 }); for (i = 0; i <= 13; i++) { band(x - (pull * 0.7 + o.z * 0.7) * i / 13); await F.wait(F.calm ? 1 : sg.fast ? 12 : 38); } F.snd('big'); band(x + 20); setTimeout(function () { band(x); }, 90); await h.go(o.X2 - o.z * 0.2, o.y - 10, 170, { r: 90, sx: 1.2, sy: 0.9, ease: 'ease-in' }); h.go(o.X, o.y, 460, { via: [[o.W * 0.55, o.y - o.z * 1.6, -180]], r: -360 }); setTimeout(function () { s.remove(); }, 260);
    },
    async function (sg, h, t, o) { // 變成一大群自己
      var l = [], i, n = 12; for (i = 0; i < n; i++) { var g = Math.PI * (0.06 + 0.88 * i / (n - 1)), c = Actor(sg, '<div class="nhero" style="height:' + o.z * 0.52 * o.k + 'px">' + Crew.svg(o.ink, { col: o.col, lv: 1, mood: 'fierce', still: true }) + '</div>', o.z * 0.52, 0.5, 0.92); c.set(o.X, o.y, 0, 0.3); l.push(c); c.p = [o.W / 2 - Math.cos(g) * o.W * 0.42, o.y - o.z * 1.1 - Math.sin(g) * o.H * 0.28]; (function (c, i) { setTimeout(function () { F.combo(i); }, i * 34); c.go(c.p[0], c.p[1], 300, { delay: i * 34, ease: 'ease-out' }); })(c, i); }
      await sg.w(300 + n * 34 + 160); if (sg.gone()) return; await Promise.all(l.map(function (c, i) { return c.go(o.X2 + (i % 3 - 1) * 24, o.y - 20 - i % 4 * 22, 190, { delay: i * 46, r: 180, ease: 'ease-in' }).then(function () { F.snd('hit'); F.shake(t.el.firstChild, 9); c.go(o.X2 - 60 + i * 12, o.H + 160, 420, { r: 500, ease: 'ease-in' }).then(c.off); }); }));
    },
    async function (sg, h, t, o) { // 一筆一筆射出去，再飛回來組好
      var st = Pad.unpack(o.ink), bx = HW.bbox(st), k = o.z * 0.62 / Math.max(bx[2] - bx[0], bx[3] - bx[1], 10), l = st.map(function (s) { var e = el('<svg class="nmis" aria-hidden="true"><path d="' + Pad.path(s.map(function (p) { return [(p[0] - (bx[0] + bx[2]) / 2) * k, (p[1] - (bx[1] + bx[3]) / 2) * k]; })) + '"/><path d="' + Pad.path(s.map(function (p) { return [(p[0] - (bx[0] + bx[2]) / 2) * k, (p[1] - (bx[1] + bx[3]) / 2) * k]; })) + '"/></svg>'); e.style.cssText = 'left:' + o.X + 'px;top:' + (o.y - o.z * 0.5) + 'px'; return e; }), bd = $('.nhero .bd', sg.el), gap = Math.min(120, 900 / l.length); l.forEach(function (e) { sg.el.appendChild(e); }); if (bd) bd.style.opacity = 0; var dx = o.X2 - o.X;
      await Promise.all(l.map(function (e, i) { var up = i % 2 ? -1 : 1; return sg.a(e, [{ transform: 'none' }, { transform: 'translate(-26px,0) scale(.9)', offset: 0.3, easing: 'ease-in' }, { transform: 'translate(' + dx * 0.5 + 'px,' + up * -70 + 'px) rotate(200deg)', offset: 0.65 }, { transform: 'translate(' + dx + 'px,0) rotate(360deg)' }], { duration: 440, delay: i * gap }).then(function () { F.snd('hit'); F.combo(i); F.shake(t.el.firstChild, 9); Mon.mood(t.el, 'hit'); return sg.a(e, [{ transform: 'translate(' + dx + 'px,0) rotate(360deg)' }, { transform: 'translate(' + dx * 0.5 + 'px,-170px) rotate(180deg)' }, { transform: 'none' }], 380); }); })); l.forEach(function (e) { e.remove(); }); if (bd) bd.style.opacity = 1; F.snd('stamp');
    },
    async function (sg, h, t, o) { // 變得超大，把自己印在小偷臉上
      h.el.style.zIndex = 5; F.snd('up'); await h.go(o.X2, o.H * 0.36, 460, { s: 1.9, ease: 'ease-out' }); await sg.w(140); await h.go(o.X2, o.y + 14, 170, { s: 2.3, ease: 'ease-in' }); F.snd('big'); F.snd('stamp'); F.shake(sg.el, 16); Mon.mood(t.el, 'flat'); t.go(o.X2, o.y, 60, { sx: 1.3, sy: 0.3 }); await sg.w(260); await h.go(o.X, o.y, 360, { via: [[o.W * 0.5, o.H * 0.3, -160, 1.3]], r: -360 }); t.el.firstChild.insertAdjacentHTML('beforeend', '<span class="nstamp">' + Pad.svg(o.ink, { width: 9, color: '#e8372c' }) + '</span>'); F.snd('boing'); await t.go(o.X2, o.y, 220, { sx: 1, sy: 1.1 }); await sg.w(480);
    }
  ];

  /* ---------- 5 第 7 次：大決戰 ---------- */
  G.on('finale', async function () {
    var f = N.fin; if (!f || f.d !== G.today) return false; N.fin = null; N.won.push({ s: f.s, d: f.d }); G.save(); await F.wait(F.calm ? 50 : 700); if (!G.cur) return false; var K = T.KING[f.s], me = G.cur, crew = N.crew.map(function (k) { return G.crew.team[k]; }).filter(Boolean), l = [null].concat(crew), sg = Stage('warS s' + f.s, '<i class="nrays"></i><i class="nfloor"></i><h2 class="ncap"></h2>'), E = sg.el, a = sg.a, w = sg.w, W = innerWidth, H = innerHeight, z = Math.min(W * 1.5, 1000, H * 0.95), u = Math.min(130, W * 0.2, H * 0.13), y = H * 0.9, X = W * 0.5, Y = H * 0.76, i;
    while (l.length < 8) { var t0 = G.team().filter(function (o) { return l.indexOf(o) < 0; })[0]; if (!t0) break; l.push(t0); } function tap() { sg.hurry(); } E.addEventListener('pointerdown', tap);
    var B = Actor(sg, K.svg(), z, 0.5, 0.52), bs = B.el; B.set(X, Y + z * 0.6); F.snd('big'); sg.cap('大決戰！', 'mv'); await B.go(X, Y, 760, { ease: 'ease-out' }); F.shake(E, 14); await w(420); if (sg.gone()) return false; sg.cap('');
    var hs = l.map(function (o, i) { var n = l.length, h = Actor(sg, '<div class="nhero" style="height:' + u + 'px">' + (o ? G.spr(o, { mood: 'fierce', board: false }) : G.capSvg({ mood: 'fierce' })) + '</div>', u, 0.5, 0.92); h.x = W * (0.07 + 0.86 * i / Math.max(1, n - 1)); h.y = y + (i % 2 ? 16 : -6); h.set(h.x, H + u); h.go(h.x, h.y, 300, { delay: i * 50, ease: 'ease-out' }); return h; }); F.snd('boing'); await w(300 + l.length * 50); if (sg.gone()) return false;
    for (i = 0; i < K.GEAR.length; i++) { // 一個人打掉一件裝備
      var g = $('[data-g=' + K.GEAR[i].g + ']', bs), h = hs[i % hs.length], r, s = i % 2 ? -1 : 1; if (!g) continue; r = F.at(g); if (r[0] < 20 || r[0] > W - 20) r[0] = Math.max(40, Math.min(W - 40, r[0])); F.snd('swish'); await h.go(r[0], r[1] + u * 0.4, 230, { via: [[(h.x + r[0]) / 2, Math.min(r[1], h.y) - 60, s * 180]], r: s * 360, ease: 'ease-in' }); if (sg.gone()) return false; F.snd('hit'); F.combo(i + 1); F.burst(r[0], r[1], { n: 9, spread: 90 }); F.shake(bs.firstChild, 9);
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%'; a(g, [{ transform: 'none' }, { transform: 'translate(' + s * 60 + 'px,-80px) rotate(' + s * 90 + 'deg)', offset: 0.3 }, { transform: 'translate(' + s * 160 + 'px,340px) rotate(' + s * 420 + 'deg)', opacity: 0 }], { duration: 800, easing: 'ease-in' }); h.go(h.x, h.y, 330, { via: [[(h.x + r[0]) / 2, r[1] - 30, s * -90]], ease: 'ease-in' }); await w(110);
    }
    await w(300); if (sg.gone()) return false; sg.cap('最後一擊，換你！<small>用手指把他圈起來</small>'); E.removeEventListener('pointerdown', tap); sg.fast = false; B.go(X, Y, 900, { via: [[X - 12, Y], [X + 12, Y], [X - 12, Y], [X + 12, Y]] }); var C = F.at($('.bface', bs)), pts = await loop(sg, C, Math.min(W * 0.4, z * 0.2)); if (sg.gone()) return false; sg.cap('');
    // 大家沿著孩子畫的線衝上去
    F.snd('magic'); await Promise.all(hs.map(function (h, i) { return h.go(C[0], C[1] + u * 0.4, 1000, { delay: i * 70, via: pts.map(function (p, k) { return [p[0], p[1] + u * 0.4, k * 30, 0.8]; }), s: 0.5, ease: 'linear' }); })); if (sg.gone()) return false;
    F.snd('big'); F.snd('hit'); F.shake(E, 20); F.burst(C[0], C[1], { n: 40, spread: 320 }); var fl = el('<i class="nflash"></i>'); E.appendChild(fl); $$('.nslash', E).forEach(function (e) { e.remove(); }); B.go(W * 1.1, -H * 0.3, 700, { r: 160, ease: 'ease-in' }); a(fl, [{ opacity: 1 }, { opacity: 0 }], 420).then(function () { fl.remove(); });
    hs.forEach(function (h, i) { h.el.firstChild.innerHTML = l[i] ? G.spr(l[i], { mood: 'happy', cls: 'cheer', board: false }) : G.capSvg({ mood: 'happy', cls: 'cheer' }); h.go(h.x, h.y, 420, { ease: 'ease-out' }); }); var rl = Actor(sg, K.face(), Math.min(W * (f.s ? 0.5 : 0.34), f.s ? 330 : 230), 0.5, 1); rl.set(X, H * 0.74, 0, 0.1); await rl.go(X, H * 0.74, 520, { via: [[X, H * 0.6, 0, 1.15, 1.2], [X, H * 0.74, 0, 1.2, 0.8]] }); F.snd('boing'); if (sg.gone()) return false;
    sg.cap('真面目是……' + K.real + '！'); F.snd('win'); await w(1500); sg.cap(K.t1, 'say'); await w(1600); sg.cap(K.t2, 'say'); rl.go(X, H * 0.74, 420, { via: [[X, H * 0.7]] }); await w(1700); if (sg.gone()) return false;
    if (G.cur === me) await sg.end(); return true;
  });
  /* 等孩子畫一圈：回傳他畫的線（太短、沒畫就幫他繞一圈） */
  function loop(sg, C, r) {
    return new Promise(function (ok) {
      var E = sg.el, pts = null, tr = el('<svg class="nslash red" aria-hidden="true"><path/></svg>'), gh = el('<i class="nguide" style="left:' + C[0] + 'px;top:' + C[1] + 'px;width:' + r * 2.1 + 'px;height:' + r * 1.7 + 'px"></i>'), done = false, t0 = setTimeout(function () { fin(null); }, F.calm ? 600 : 6500); E.appendChild(gh); E.appendChild(tr);
      function fin(l) { if (done) return; done = true; clearTimeout(t0); gh.remove(); E.removeEventListener('pointerdown', dn); E.removeEventListener('pointermove', mv); E.removeEventListener('pointerup', up); var i, o = []; if (!l) { l = []; for (i = 0; i <= 28; i++) l.push([C[0] + Math.sin(i / 28 * 6.3) * r, C[1] - Math.cos(i / 28 * 6.3) * r * 0.8]); tr.firstChild.setAttribute('d', Pad.path(l)); } for (i = 0; i < 16; i++) o.push(l[Math.floor(i / 15 * (l.length - 1))]); ok(o); }
      function dn(e) { pts = [[e.clientX, e.clientY]]; clearTimeout(t0); } function mv(e) { if (!pts) return; pts.push([e.clientX, e.clientY]); tr.firstChild.setAttribute('d', Pad.path(pts)); if (pts.length % 4 === 0) F.snd('write'); } function up() { var l = pts, L = 0; pts = null; if (!l) return; l.forEach(function (p, i) { if (i) L += Math.abs(p[0] - l[i - 1][0]) + Math.abs(p[1] - l[i - 1][1]); }); if (L > r * 1.3) { F.snd('circle'); fin(l); } else { F.snd('boing'); G.anim(gh, [{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], { duration: 320 }); /* 太短了，圈的地方跳一下給他看 */ tr.firstChild.setAttribute('d', ''); t0 = setTimeout(function () { fin(null); }, 5000); } }
      E.addEventListener('pointerdown', dn); E.addEventListener('pointermove', mv); E.addEventListener('pointerup', up);
    });
  }
  window.__night = { N: N, play: play, plan: plan }; // 自己測試用
})();
