/* =====================================================================
   昨天的考卷：隔天第一眼就是那張真的考卷，寫錯的隊員睡在自己的紅圈裡。叫醒他們，紅圈就一筆變成紅勾（接在 folder.js 後面）
     收尾（leave）  按「回桌上」：今天救回來的隊員走回自己的紅圈，蓋棉被睡覺（一次最多 3 個）
     首頁（plan、home）  昨天的考卷攤在桌上 → 叫醒他們 → 考卷收進考卷夾 → 才輪到今天的信、今天的考卷（只有一個按鈕）
     叫醒（wake）   考卷放大，一次照亮一個紅圈。同一張卡換一種問法（Yester.other(題目, 第幾種)），不給看答案。每寫一筆，睡覺的他就有反應（不管對錯都有）
                    第一次就寫對：記進每日複習、升級，今天的考卷不再出這張卡（P.skip）。寫錯：看一次筆順再寫，也會醒，可是今天的考卷還會再考
     決戰（grade）  剛醒來的隊員第一個衝出去（一天一次）。考卷左邊的分數條一題一題往上爬，旗子是「上次的你」（同一科上一張剛交卷的分數）；
                    超過的那一刻才有反應，沒超過就不說
   每天不一樣（照日期輪流）：睡法 5 種（STYLE）、印章 4 種（Folder.SEALS）、分數條 4 種（.meter 的 k0～k3）、衝出去的招式跟著隊員的等級換
   存在 paperV1：
     yester       { d 哪天叫醒的, ids 第一次就寫對的卡（和那個字）, mates 醒來的隊員 key, heal 昨天和今天的筆跡（收尾要看）, run 決戰衝過了 }
     hist[].wd    這張考卷哪天叫醒過了（不會再擺出來）
     crew.team[key].wk   哪天被叫醒的（那天不算在睡覺）
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, K = window.Folder, S = Sheet, store = G.store, el = G.el, $ = G.$, $$ = G.$$, INK = '#2a1b3d', bed0 = null, away = 0, run = 0;
  var Y = store.yester = store.yester || { d: 0 };
  function fresh() { if (Y.d !== G.today) Y = store.yester = { d: G.today, ids: [], mates: [], heal: [], run: 0 }; return Y; }
  function woke() { return Y.d === G.today && !!Y.mates && Y.mates.length > 0; }
  P.skip = function (c) { return Y.d === SRS.dayNum() && !!Y.ids && (Y.ids.indexOf(c.id) >= 0 || Y.ids.indexOf('字' + (c.type === 'write' ? c.c : c.type === 'spot' ? c.fix : '')) >= 0); }; // 同一個字換一張卡也不再考
  function what(h) { return window.Kinds && Kinds.label ? Kinds.label(h) : '考卷'; } /* 那一張是哪一種考卷（kinds.js） */
  function hist0() { return store.hist[store.hist.length - 1]; }
  function mine(q, d) { return Mon.of(q.it, 0); }

  /* 今天要叫醒誰：最近那一天的考卷裡，紅圈最多的那一張 */
  function sleepers(d) { // 最多 3 個；應用題寫很久，算兩個
    var left = 3 - Object.keys(d.woke).length, all = d.p.secs.reduce(function (a, s) { return a.concat(s.items); }, []), o = [], n = 0; K.open(d).forEach(function (i) { if (G.buried && G.buried(all[i].boxes[0].k === 'han' ? String(all[i].boxes[0].want) : all[i].id)) return; /* 埋進土裡的字，挖出來那天再考 */ var w = all[i].expr ? 2 : 1; if (o.length < left && (!o.length || n + w <= 3)) { o.push(i); n += w; } }); return o;
  }
  function pend(x) {
    if (x.did.length || x.half || x.first || away === G.today) return null; var l = store.hist.filter(function (h) { return h.d < G.today; }), D = l.length ? l[l.length - 1].d : 0, b = null;
    l.forEach(function (h) { var d = h.d === D && h.pk && !h.wd && K.doc(h), s = d ? sleepers(d) : []; if (s.length && (!b || s.length >= b.live.length)) b = { h: h, d: d, live: s }; }); return b;
  }

  /* ---------- 睡法：五種，照日期輪流。poke(n) 每寫一筆、wake() 醒來 ---------- */
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w || 3.4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function quilt(c, y) { return '<svg class="yQt" viewBox="0 0 100 100" preserveAspectRatio="none">' + pa('M-9 106C-14 ' + (y + 22) + ' 0 ' + (y + 4) + ' 14 ' + (y + 2) + 'Q50 ' + (y - 7) + ' 86 ' + (y + 2) + 'C100 ' + (y + 4) + ' 114 ' + (y + 22) + ' 109 106Q50 114 -9 106Z', c, 3.6) + pa('M2 ' + (y + 15) + 'Q50 ' + (y + 4) + ' 98 ' + (y + 15), 0, 5, '#fff') + pa('M16 ' + (y + 28) + 'l9 8M25 ' + (y + 28) + 'l-9 8M72 ' + (y + 30) + 'l9 8M81 ' + (y + 30) + 'l-9 8', 0, 3, 'rgba(255,255,255,.75)') + '</svg>'; }
  var CAP = '<svg class="yCap" viewBox="0 0 70 46">' + pa('M6 36C8 12 34 0 48 10C58 14 64 24 64 32C56 24 50 22 46 28Q28 24 6 36Z', '#7fb8ff') + pa('M4 38Q26 26 48 32', 0, 9) + pa('M4 38Q26 26 48 32', 0, 4.4, '#fff') + '<circle cx="64" cy="35" r="5.5" fill="#fff" stroke="' + INK + '" stroke-width="3"/></svg>';
  var ART = {
    bubble: '<i class="yBb"></i>', balloon: '<svg class="yBal" viewBox="0 0 60 130">' + pa('M30 58Q22 86 32 104T28 130', 0, 3) + pa('M30 4C48 4 56 18 54 32C52 46 38 56 30 56C22 56 8 46 6 32C4 18 12 4 30 4Z', '#ff7f6a') + pa('M25 57h10l-3 6h-4Z', '#ff7f6a', 3) + pa('M17 20Q20 12 27 11', 0, 4, '#fff') + '</svg>',
    clock: '<svg class="yClk" viewBox="0 0 70 74">' + pa('M12 18a10 10 0 1 1 16 -9M58 18a10 10 0 1 0 -16 -9', '#ffd23e') + pa('M18 62l-7 9M52 62l7 9', 0, 5) + '<circle cx="35" cy="40" r="27" fill="#ff7f6a" stroke="' + INK + '" stroke-width="3.6"/><circle cx="35" cy="40" r="19" fill="#fffdf4" stroke="' + INK + '" stroke-width="3"/><g class="hd">' + pa('M35 40V26', 0, 4) + '</g>' + pa('M35 40h9', 0, 4) + '</svg>',
    sheep: '<svg class="ySh" viewBox="0 0 80 64">' + pa('M22 46v12M34 48v11M50 48v11M60 46v12', 0, 5) + pa('M18 44C6 42 6 28 16 26C14 12 32 8 38 14C46 6 62 10 62 20C74 22 74 40 62 44C54 52 28 52 18 44Z', '#fffdf4') + pa('M58 20C68 14 78 20 76 32C74 42 62 42 58 34Z', '#6f6786') + '<circle cx="68" cy="27" r="2.6" fill="#fff"/></svg>'
  };
  function go(e, fr, ms, o) { return G.anim(e, fr, Object.assign({ duration: ms, easing: 'ease-out' }, o)); }
  var STYLE = [
    { art: function (c) { return quilt(c, 62) + ART.bubble; }, poke: function (b, n) { var e = $('.yBb', b.zz), z = 1 + (n % 9) * 0.17; e.style.setProperty('--z', z.toFixed(2)); if (n % 9 === 8) { var a = F.at(e); F.burst(a[0], a[1], { n: 5, colors: ['#bfe8ff', '#fff'], spread: 34 }); F.snd('pop'); } }, wake: async function (b) { var e = $('.yBb', b.zz), a; e.style.setProperty('--z', '3'); await F.wait(F.calm ? 0 : 170); a = F.at(e); F.snd('pop'); F.burst(a[0], a[1], { n: 10, colors: ['#bfe8ff', '#fff', '#8fdcfa'], spread: 80 }); e.remove(); } },
    { art: function (c) { return quilt(c, 40) + CAP; }, poke: function (b, n) { var y = [0, 9, 17, 25, 6][n % 5], q = $('.yQt', b.zz); q.style.transform = 'translateY(' + y + '%) rotate(' + (n % 2 ? 3 : -2) + 'deg)'; if (n % 5 === 4) F.snd('swish'); }, wake: function (b) { var q = $('.yQt', b.zz), p = $('.yCap', b.zz); F.snd('swish'); go(p, [{ transform: 'none' }, { transform: 'translate(40px,-90px) rotate(200deg)', opacity: 0 }], 420, { fill: 'forwards' }); go(q, [{ transform: 'translateY(20%)' }, { transform: 'translate(-90%,-120%) rotate(-160deg) scale(.6)', opacity: 0 }], 420, { fill: 'forwards' }); return F.wait(F.calm ? 0 : 230); } },
    { art: function (c) { return quilt(c, 66) + ART.balloon; }, poke: function (b, n) { var y = Math.min(16, (n % 10) * 2); b.hero.style.setProperty('--up', (y - 8) + '%'); go($('.yBal', b.zz), [{ transform: 'rotate(0)' }, { transform: 'rotate(' + (n % 2 ? 14 : -14) + 'deg)' }, { transform: 'rotate(0)' }], 420); }, wake: async function (b) { var e = $('.yBal', b.zz), a = F.at(e); await go(e, [{ transform: 'none' }, { transform: 'scale(1.35)' }], 150); F.snd('hit'); F.burst(a[0], a[1] - 14, { n: 12, colors: ['#ff7f6a', '#ffd9d4'], spread: 90 }); e.remove(); go(b.hero, [{ transform: 'translateY(-14%)' }, { transform: 'translateY(6%) scale(1.15,.8)' }, { transform: 'none' }], 240); await F.wait(F.calm ? 0 : 140); } },
    { art: function (c) { return quilt(c, 62) + ART.clock; }, poke: function (b, n) { var h = $('.hd', b.zz); h.style.transform = 'rotate(' + n * 40 + 'deg)'; go($('.yClk', b.zz), [{ transform: 'none' }, { transform: 'rotate(' + (n % 2 ? 12 : -12) + 'deg) scale(1.08)' }, { transform: 'none' }], 200); F.snd('squeak'); }, wake: async function (b) { var e = $('.yClk', b.zz); [0, 110, 220].forEach(function (t) { setTimeout(function () { F.snd('coin'); }, t); }); await go(e, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return { transform: 'rotate(' + (i % 2 ? 20 : -20) + 'deg) scale(1.3)' }; }), 380); go(e, [{ transform: 'none' }, { transform: 'translate(50px,-120px) rotate(300deg)', opacity: 0 }], 380, { fill: 'forwards' }); } },
    { art: function (c) { return quilt(c, 62) + ART.sheep; }, poke: function (b, n) { var e = $('.ySh', b.zz), l = n % 2; go(e, [{ transform: 'translate(' + (l ? -40 : 230) + '%,0) scaleX(' + (l ? 1 : -1) + ')' }, { transform: 'translate(95%,-190%) scaleX(' + (l ? 1 : -1) + ') rotate(' + (l ? -8 : 8) + 'deg)' }, { transform: 'translate(' + (l ? 230 : -40) + '%,0) scaleX(' + (l ? 1 : -1) + ')' }], 420, { easing: 'ease-in-out', fill: 'forwards' }); }, wake: async function (b) { var e = $('.ySh', b.zz), i, c; for (i = 0; i < 4; i++) { c = e.cloneNode(true); b.zz.appendChild(c); go(c, [{ transform: 'translate(-420%,' + i * 14 + '%)' }, { transform: 'translate(80%,-150%)' }, { transform: 'translate(560%,' + i * 14 + '%)' }], 520, { delay: i * 70, fill: 'both', easing: 'linear' }); } e.remove(); F.snd('squeak'); setTimeout(function () { F.snd('squeak'); }, 120); await F.wait(F.calm ? 0 : 420); } }
  ];
  /* 把一個人放進他的紅圈睡覺 */
  function bed(sh, i, d, day) {
    var q = sh.q[i], bi = K.where(d, i), b = q.bx || q.el.querySelector('.box[data-b="' + bi + '"]'), ink = d.ink[i][bi], rt = d.rt[i][bi] || 1, m = Mon.of(q.it, 0), k = q.it.boxes[bi].k, s = STYLE[day % 5], o = { box: rt >= 1 ? [100, 100 / rt] : [100 * rt, 100], mood: 'sleep', col: Mon.color(m), dig: k === 'num' || k === 'dig', seed: i * 5 }, me = { i: i, q: q, box: b, key: m.key, m: m, s: s, n: 0 };
    $$('.yWas', b).forEach(function (x) { x.style.visibility = 'hidden'; }); me.hero = el('<span class="yHe">' + (ink ? Crew.svg(ink, o) : Crew.ghost(o)) + '</span>'); me.zz = el('<span class="yZz s' + day % 5 + '">' + s.art(Mon.color(m)) + '</span>'); b.appendChild(me.hero); b.appendChild(me.zz); b.classList.add('yIn1'); return me;
  }

  /* ---------- 首頁 ---------- */
  G.on('plan', function (x) {
    run = 0;
    var p = x.pend = pend(x), k; if (p) { k = p.live.map(function (i) { return p.d.p.secs.reduce(function (a, s) { return a.concat(s.items); }, [])[i].id; }); x.naps = x.naps.filter(function (o) { return k.indexOf(o.id) < 0; }); x.up = x.up.filter(function (o) { return k.indexOf(o.id) < 0; }); x.hi = x.small ? '' : '噓……' + (k.length > 1 ? '他們' : '他') + '在考卷上睡著了。'; return; }
    x.one = woke() && !x.did.length && !x.half; if (!x.one) return; k = Y.mates; x.up = x.up.slice().sort(function (a, b) { return (k.indexOf(b.k) >= 0) - (k.indexOf(a.k) >= 0); });
    x.hi = x.naps.length ? '先醒 ' + k.length + ' 個，出發！' : '都醒了，出發！'; x.story = '<h2>「' + x.lead.n + '」溜進今天的考卷了</h2><p>剛睡醒的' + (k.length > 1 ? '這 ' + k.length + ' 個' : '這一個') + '，等一下第一個衝！</p>';
  });
  G.on('home', function (x) {
    bed0 = null; var sc = $('.scene', x.app), w; if (x.pend) return desk(x, x.pend); if (x.one) one(x); // 今天寫過了：考卷攤在紙條上，睡在裡面的明天再叫
    var h = hist0(), d = x.did.length && !x.half && K.doc(h), s = d ? sleepers(d) : []; if (!s.length) return; w = el('<button type="button" class="yMini" aria-label="今天的考卷"><span class="win"><span class="tin"></span></span></button>'); $('.slip', sc).classList.add('yHas'); $('.slip .story', sc).appendChild(w);
    var win = $('.win', w), f = K.fit($('.tin', w), win.clientWidth, h, d, { live: s }), l = s.map(function (i) { return bed(f.sh, i, d, G.today + 1); }), a = l[0].box.getBoundingClientRect(), t = win.getBoundingClientRect(), y = Math.max(0, Math.min(f.H - t.height, a.top - t.top - t.height * 0.4)); if (y > 0) $('.tin', w).style.transform = 'translateY(' + -y + 'px) scale(' + f.k + ')'; w.onclick = function () { F.snd('squeak'); G.sayAt(w, '呼……明天再叫我。', 1600); };
  });
  /* 只有一個按鈕：今天該寫哪一科。他們還會再出現的那一科先；同一科連寫兩張了就換另一科 */
  function one(x) {
    var l = store.hist.slice(-2), last = l[l.length - 1].s, s = G.back(last).length ? last : l.length > 1 && l[0].s === last ? (last === 'cn' ? 'ma' : 'cn') : last, sb = $('.subs', x.app), b = el('<div class="yOne"><button type="button" class="btn big wide sub1 s-' + s + '" data-one="' + s + '">寫今天的' + P.SUBJ[s] + '考卷</button><button type="button" class="yLk">換一科</button></div>'); sb.style.display = 'none'; sb.parentNode.insertBefore(b, sb);
    $('.sub1', b).onclick = function () { F.snd('page'); G.start(s); }; $('.yLk', b).onclick = function () { F.snd('page'); b.remove(); sb.style.display = ''; };
    // 先拆信，按鈕才跳出來（一直沒拆，6 秒後也會出來）
    var env = $('.env', x.app); if (!env || F.calm) return; b.style.display = 'none';
    function show(ms) { setTimeout(function () { if (!b.isConnected || !b.style.display) return; b.style.display = ''; F.snd('pop'); $('.sub1', b).classList.add('ready'); go(b, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], 260); }, ms); }
    env.addEventListener('click', function () { show(1000); }); show(6000);
  }
  function desk(x, p) {
    var sc = $('.scene', x.app), dk = $('.desk', sc), n = p.live.length, when = G.dayName(p.h.d); $$('.logo,.cast,.slip,.pin1', sc).forEach(function (e) { e.remove(); }); sc.classList.add('yS');
    var bx = el('<div class="yTop"><button type="button" class="yPap" aria-label="叫醒睡著的隊員"><span class="win"><span class="tin"></span></span><b class="yTag">' + when + '的' + what(p.h) + '</b></button><div class="yGo"><button type="button" class="btn big ready" data-go="wake">叫醒' + (n > 1 ? '他們' : '他') + '</button><button type="button" class="yLk" data-go="late">先寫今天的考卷</button></div></div>'); sc.insertBefore(bx, dk);
    var pap = $('.yPap', bx), win = $('.win', bx), tin = $('.tin', bx), f, k, H, V, w;
    f = K.fit(tin, 100, p.h, p.d, { live: p.live }); H = f.H / f.k; size();
    function size() { var beside = dk.offsetLeft > bx.offsetLeft + 200, room = innerHeight - bx.getBoundingClientRect().top - scrollY - (beside ? 0 : dk.offsetHeight) - $('.yGo', bx).offsetHeight - (x.small ? 34 : beside ? 64 : 52); k = Math.max(x.small ? 0.58 : 0.74, Math.min(x.small ? 0.66 : 0.86, room / H)); w = Math.min(f.W * k, sc.clientWidth - 16); k = w / f.W; V = Math.max(x.small ? 200 : 250, Math.min(H * k, room)); tin.style.transform = 'scale(' + k + ')'; win.style.width = w + 'px'; win.style.height = V + 'px'; }
    bed0 = p.live.map(function (i) { return bed(f.sh, i, p.d, G.today); }); setTimeout(function () { if (!win.isConnected) return; size(); pan(win, tin, k, H * k, V); }, 0); F.snd('hug'); // 等桌上的架子都放好，再量一次還剩多高
    pap.onclick = $('[data-go=wake]', bx).onclick = function () { wake(p, tin.getBoundingClientRect(), k); }; $('[data-go=late]', bx).onclick = function () { F.snd('page'); away = G.today; G.home(); };
    if (!F.calm) go(pap, [{ transform: 'translateY(-60px) rotate(-7deg)', opacity: 0 }, { transform: 'translateY(6px) rotate(-.4deg)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-1.2deg)' }], 420);
  }
  /* 考卷比桌子長：先看分數，再慢慢往下，每個睡覺的都看得到 */
  function pan(win, tin, k, H, V) {
    if (H - V < 24) return; var t = win.getBoundingClientRect().top, ys = bed0.map(function (b) { var r = b.box.getBoundingClientRect(); return Math.max(0, Math.min(H - V, r.top + r.height / 2 - t - V * 0.52)); }).filter(function (y, i, l) { return !l.slice(0, i).some(function (z) { return Math.abs(z - y) < 60; }); }), n = 0; tin.style.transition = 'transform .9s ease-in-out';
    setTimeout(function next() { if (!tin.isConnected) return; tin.style.transform = 'translateY(' + -ys[n % ys.length] + 'px) scale(' + k + ')'; n++; if (ys.length > 1 && !F.calm) setTimeout(next, 2900); }, F.calm ? 0 : 1500);
  }

  /* ---------- 整個畫面的考卷：可以把鏡頭移到某一個紅圈 ---------- */
  function stage(host, h, d, live, day, from, k0) {
    var top = $('.bar').offsetHeight, W, H, HH, T = {}, s, w = el('<div class="yw away" style="top:' + top + 'px"><span class="tin"></span><i class="yVeil"></i><div class="yLed"></div><div class="ySc"><b></b><span>' + live.map(function () { return K.mark(0); }).join('') + '</span></div><div class="ySlip"><div class="yIn"></div></div></div>'); host.appendChild(w); T.w = w; T.tin = $('.tin', w); T.slip = $('.ySlip', w); T.led = $('.yLed', w);
    s = K.fit(T.tin, 100, h, d, { live: live }); T.sh = s.sh; W = s.W; HH = s.H / s.k; H = w.clientHeight; T.at = {}; live.forEach(function (i) { var q = T.sh.q[i], a = q.bx.getBoundingClientRect(), t = T.tin.getBoundingClientRect(); T.at[i] = [(a.left + a.width / 2 - t.left) / s.k, (a.top + a.height / 2 - t.top) / s.k, a.width / s.k, a.height / s.k]; }); T.beds = live.map(function (i) { $$('.yWas', T.sh.q[i].el).forEach(function (e) { e.style.visibility = 'hidden'; }); return bed(T.sh, i, d, day); }); // 同一題的其他格也先蓋起來，才不會看到答案
    function put(x, y, k, ms) { T.tin.style.transition = ms && !F.calm ? 'transform ' + ms + 'ms cubic-bezier(.5,0,.2,1)' : 'none'; T.tin.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')'; T.k = k; return F.wait(F.calm ? 0 : ms || 0); }
    T.fit = function (ms, rm) { var k = Math.min((H - (rm || 120)) / HH, (w.clientWidth - 24) / W); T.w.classList.remove('dim'); return put((w.clientWidth - W * k) / 2, 14, k, ms); };
    T.look = function (i, ms) { var a = T.at[i], free = H - T.slip.offsetHeight, sz = Math.max(a[2], a[3]), k = Math.min(2, Math.max(0.8, (free * 0.58) / sz)), cy = free * 0.5; T.w.style.setProperty('--cy', cy.toFixed(0) + 'px'); T.w.style.setProperty('--r', (sz * k * 0.74 + 14).toFixed(0) + 'px'); T.w.classList.add('dim'); return put(w.clientWidth / 2 - a[0] * k, cy - a[1] * k, k, ms); };
    if (from) put(from.left, from.top - top, k0, 0); else T.fit(0); void w.offsetHeight; T.H = H; return T;
  }

  /* ---------- 同一張卡，換一種問法 ---------- */
  function other(it, n) {
    var c = it.card || G.bankCard(it.id), o = null, w, t, m, tw; if (!c) return null;
    function word(t0) { var x = P.item(c, it.type === 'yin' ? 'yin' : 'zi'), l; if (!x) return null; l = (c.w || []).filter(function (z) { return z !== t0 && z.length > 1 && z.length < 6 && z.split(c.c).length === 2; }).sort(function (a, b) { return b.length - a.length; }); if (l.length && !/[士式振]/.test(c.c)) { x.text = l[0]; x.boxes = x.boxes.slice(0, 1); } return x; }
    function blank(tx, ans, wr) { return { type: 'tian', q: tx, opts: SRS.shuffle([ans].concat(wr)), ans: ans, boxes: [{ k: 'han', want: ans, also: wr }], ex: it.ex || c.ex || '' }; }
    if (c.type === 'write') { if (it.type === 'zi') o = P.item(c, n % 2 ? 'tian' : 'gai'); if (it.type === 'yin' || !o) o = word(it.text || ''); }
    else if (c.type === 'spot') { o = P.item(c); if (o && o.parts.filter(function (z) { return z === '＿'; }).length === 0) { w = o.parts.slice(); w[o.bad] = '＿'; tw = (window.Twins ? Twins.of(o.ans) : '').split('').filter(function (z) { return z !== o.wrong; }).slice(0, 1); o = blank(w.join(''), o.ans, [o.wrong].concat(tw)); } }
    else if (it.type === 'tian') { // 把錯的字放進空格，變成改錯字
      o = P.item(c, 'tian'); t = o && P.plain(o.q).replace(/＿+/g, '＿'); m = t && (/「([^「」]*＿[^「」]*)」/.exec(t) || !/空格|哪一?個|選/.test(t) && [0, t]); if (m && m[1].split('＿').length === 2 && m[1].length > 2 && m[1].length < 16) { w = m[1].replace(/[。，！？]+$/, ''); tw = o.opts.filter(function (z) { return z !== o.ans; })[0]; o = { type: 'gai', parts: w.replace('＿', tw).split(''), bad: w.indexOf('＿'), wrong: tw, ans: o.ans, boxes: [{ k: 'han', want: o.ans, also: o.opts.filter(function (z) { return z !== o.ans; }) }], ex: o.ex }; }
    } else o = P.item(c, it.type);
    if (!o) o = P.item(c, it.type) || Object.assign({}, it); return Object.assign(o, { id: it.id, card: c, u: it.u, label: it.label, pts: 10 });
  }
  window.Yester = { other: other, has: function (tm) { if (!tm) return !!pend({ did: [] }); var h = hist0(), d = h && h.d === G.today && K.doc(h); return !!d && sleepers(d).length > 0; } }; // has：今天（或明天）有沒有人可以叫醒
  var TXT = { zi: '看注音，寫國字', yin: '寫出紅色字的注音', gai: '圈出錯字，寫出對的字', tian: '選對的字，寫進去', fill: '把答案寫出來', sel: '寫上對的號碼', num: '算算看' };

  /* ---------- 叫醒他們 ---------- */
  async function wake(p, from, k0) {
    if (run) return; run = 1; var h = p.h, d = p.d, live = p.live, app = document.querySelector('#app'), T, i, ok, num, fast = false, got = 0; fresh(); G.clean(); G.go('home'); G.deep(); G.bar(G.dayName(h.d) + '的' + what(h), true); G.save(); F.snd('page');
    try {
      T = stage(app, h, d, live, G.today, from, k0); num = $('.ySc b', T.w); num.textContent = K.sum(d);
      for (i = 0; i < live.length; i++) { ok = await one1(T.beds[i], i); if (gone()) return; if (ok) got++; }
      // 全部變成勾：蓋章、收進考卷夾
      T.w.addEventListener('pointerdown', function () { fast = true; }); T.w.classList.remove('up'); T.fit(520); await wt(540); if (gone()) return;
      if (h.now > h.score) { T.sh.el.classList.add('again'); $('.ySc', T.w).style.display = 'none'; T.sh.rescore(h.score, h.now, '#d92b2b'); await wt(520); if (gone()) return; }
      h.wd = G.today; if (got) { d.seal = G.today % 4; $$('.yLed span', T.w).forEach(function (s, n) { go(s, [{ transform: 'none' }, { transform: 'translateY(-40px) scale(.92,1.1)' }, { transform: 'scale(1.12,.85)' }, { transform: 'none' }], 460, { delay: n * 90 }); }); await stamp(T, d.seal, wt); if (gone()) return; } K.keep(h, d); G.save();
      await file(T, wt); if (gone()) return;
    } finally { run = 0; }
    G.home();
    function gone() { return !T.w.isConnected; }
    function wt(ms) { return F.wait(ms * (F.calm ? 0.3 : fast ? 0.35 : 1)); }

    async function one1(b, n) {
      var it0 = b.q.it, it = other(it0, G.today + n), box = $('.yIn', T.slip), ms, q, soft = 0, miss = 0, me;
      if (!it) return false; P.loadStd(P.charsOf({ items: [it] }));
      return new Promise(function (done) {
        function ask(again) {
          if (gone()) return done(false); if (ms) ms.off(); var bank = it.type === 'fill' && it.opts ? it.opts.map(P.plain).filter(function (x) { return x.length < 9; }) : null, busy = false;
          box.innerHTML = '<p class="yT">' + (again && again !== 'soft' ? '蓋起來了，再寫一次' : TXT[it.type]) + '</p><div class="yQ"></div><p class="msg" aria-live="polite">' + (again === 'soft' ? '有一點看不清楚，再寫一次' : '') + '</p><div class="btns"><button type="button" class="yes" data-next>寫好了</button></div>' + (miss > 2 ? '<button type="button" class="yLk">讓他再睡一下</button>' : '');
          ms = S.make($('.yQ', box), { s: h.s, secs: [{ type: it.type, items: [it], pts: 10, word: !!it.word, bank: bank }], items: [it], total: 10 }, { score: false, zoom: false, cls: 'yOneQ' + (it.boxes.length > 1 ? ' two' : ''), onWrite: function () { b.n++; b.s.poke(b, b.n); go(b.hero.firstChild, [{ transform: 'none' }, { transform: 'scale(1.06,.93)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], 240); $('.msg', box).textContent = ''; } }); q = ms.q[0]; T.w.classList.add('up'); T.look(b.i, 520);
          if ($('.yLk', box)) $('.yLk', box).onclick = function () { ms.off(); F.snd('hug'); done(false); };
          $('.yes', box).onclick = function () {
            if (busy) return; if (q.pads.some(function (p, i) { return p.empty(); })) { $('.msg', box).textContent = '還有格子沒寫喔。'; F.shake(q.pads.filter(function (p) { return p.empty(); })[0].el, 5); return; }
            var r = ms.judge(q), dim = (r.v === 'almost' || r.v === 'unsure') && !r.boxes.some(function (x) { return x.poor; }); if (dim && !soft && !miss) { soft = 1; F.snd('gulp'); ask('soft'); return; }
            busy = true; ms.lock(); if (r.v === 'ok' || dim && miss > 0) good(!miss); else bad(r);
          };
        }
        function bad(r) { // 看一次筆順（或提示），再寫
          miss++; F.snd('gulp'); go(b.hero, [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], 460); var at = Math.max(0, r.boxes.findIndex(function (x) { return x.v !== 'ok'; })), bx = it.boxes[at], x = r.boxes[at], wr = bx.k === 'han' || bx.k === 'zy', ink = q.pads[at] && q.pads[at].save(), why; if (bx.k === 'han') P.diff(q.pads[at], bx.want, x); why = r.ring ? '字寫對了！錯字是「' + it.wrong + '」，圈錯地方了。' : P.why(it, r);
          box.innerHTML = '<p class="yT">' + why + '</p>' + (wr && !r.ring ? '<div class="cmp"><figure><div class="cb">' + (ink ? Pad.svg(ink, { size: 130, width: 4 }) : '') + '</div><figcaption>你寫的</figcaption></figure><figure><button type="button" class="cb std" aria-label="再看一次筆順"></button><figcaption>正確的</figcaption></figure></div>' : r.ring ? '' : '<p class="yEx">' + (it.ex || '') + '</p>') + '<div class="btns"><button type="button" class="yes" data-next>蓋起來，自己寫</button></div>';
          var s = $('.std', box), play = function () { P.strokeOrder(s, bx.want, { size: 140, hi: x.miss, speed: 1.5 }); }; if (s) { if (bx.k === 'han') { P.loadStd([bx.want]).then(play); s.onclick = play; } else s.innerHTML = '<span class="bigKai zyBig">' + P.zyHTML(bx.want) + '</span>'; } ms.off(); ms = null; T.look(b.i, 300); $('.yes', box).onclick = function () { ask(true); };
        }
        async function good(first) {
          var pads = q.pads, inks = pads.map(function (p) { return p.save(); }), ink = Crew.join(it.boxes.map(function (x, i) { return x.isUnit ? null : pads[i]; }).filter(Boolean)), same = !it0.expr && it0.type !== 'num' && it0.type !== 'sel' && String(it.ans) === String(it0.ans), old = d.ink[b.i][K.where(d, b.i)], o, lv0; pads.forEach(function (p) { p.setInk('#2563c9'); });
          o = G.crew.team[b.key]; lv0 = o ? o.lv : 0; if (first) learn(it, b, ink); else if (!o) G.recruit({ it: it, m: b.m, s: h.s }, ink, false); o = G.crew.team[b.key]; if (o) o.wk = G.today;
          d.woke[b.i] = { d: G.today, ok: first ? 1 : 0, k: same ? inks : null }; h.now = K.sum(d); if (Y.mates.indexOf(b.key) < 0) Y.mates.push(b.key); if (it.boxes[0].k !== 'num' || first) Y.heal.push({ key: b.key, old: old, now: inks[0], d: h.d, k: it.boxes[0].k }); K.keep(h, d); G.save();
          // 吵醒 → 圈一筆變成勾 → 伸懶腰 → 跳出考卷
          await b.s.wake(b); if (gone()) return done(true); F.snd('tick'); K.turn($('.yMk', b.box), 330); K.turn($$('.ySc svg', T.w)[n], 330); $$('.ySc svg', T.w)[n].classList.add('on'); G.anim($$('.ySc svg', T.w)[n], [{ transform: 'none' }, { transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 360 });
          if (same) inks.forEach(function (k, i) { var e = b.q.el.querySelector('.box[data-b="' + i + '"]'), w0 = e && $('.yWas', e); if (w0) w0.remove(); if (e) S.print(e, k, d.rt[b.i][i], '#2563c9'); }); else $$('.yWas', b.q.el).forEach(function (z) { z.style.visibility = ''; });
          me = el('<span class="yUp">' + (o ? G.spr(o, { mood: 'wow' }) : '') + '</span>'); b.hero.remove(); $$('.yQt', b.zz).forEach(function (z) { go(z, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(70%) scale(1.1,.4)', opacity: 0 }], 260, { fill: 'forwards' }); }); b.box.appendChild(me); G.speak(o && o.f !== 'num' && it.type !== 'yin' ? G.word(o) : ''); go(me, [{ transform: 'translate(-50%,-50%) scale(1.2,.6)' }, { transform: 'translate(-50%,-56%) scale(.82,1.42)', offset: 0.45 }, { transform: 'translate(-50%,-56%) scale(.84,1.36) rotate(4deg)', offset: 0.7 }, { transform: 'translate(-50%,-50%)' }], 560); F.snd('wake');
          var to = h.now, fr = +num.textContent; F.count(num, fr, to, 520); for (var c = 0; c < 4 && to > fr; c++) setTimeout(function () { F.snd('coin'); }, c * 120); G.anim(num, [{ transform: 'none' }, { transform: 'scale(1.45)' }, { transform: 'none' }], { duration: 560 }); await F.wait(F.calm ? 200 : 600); if (gone()) return done(true); b.zz.remove();
          var up = o && o.lv > lv0 && lv0, a = me.getBoundingClientRect(), slot = el('<span>' + (o ? G.spr(o, { mood: 'happy', cls: 'cheer' }) : '') + (up ? '<em>Lv.' + o.lv + '</em>' : '') + '</span>'), f = el('<div style="height:' + a.height + 'px">' + (o ? G.spr(o, { mood: 'happy' }) : '') + '</div>'); slot.style.visibility = 'hidden'; T.led.appendChild(slot); F.snd('boing'); me.remove(); F.fly(f, [a.left + a.width / 2, a.top + a.height / 2], slot, { ms: 440, arc: 110, scale: slot.offsetHeight / a.height }).then(function () { slot.style.visibility = ''; F.snd(up ? 'crown' : 'stamp'); if (slot.isConnected) go(slot, [{ transform: 'scale(1.2,.7)' }, { transform: 'none' }], 200); }); await F.wait(F.calm ? 60 : 300); ms.off(); done(true);
        }
        ask();
      });
    }
  }
  /* 第一次就寫對：記一次每日複習、升級、從「還要再考」拿掉 */
  function learn(it, b, ink) {
    var st = G.st, bk = G.bag.book[b.key], o; P.record(st, it, 'ok', false, G.today); SRS.save(st); if (it.boxes[0].k === 'han' && !it.boxes[0].isUnit && it.type !== 'fill') S.store.addInk(it.id, G.today, ink); G.recruit({ it: it, m: b.m, s: it.card.s }, ink, true); G.bag.rev = G.bag.rev.filter(function (r) { return r.id !== it.id; });
    if (bk && bk.last !== G.today) { if (bk.d < G.today && !bk.crown) bk.crown = G.today; bk.t++; bk.last = G.today; } if (Y.ids.indexOf(it.id) < 0) Y.ids.push(it.id); if (it.boxes[0].k === 'han' && it.boxes.length === 1) Y.ids.push('字' + it.boxes[0].want);
  }
  async function stamp(T, n, wt) {
    var w = T.w, big = el('<div class="yBig">' + K.seal(n) + '</div>'); w.appendChild(big); F.snd('swish'); await go(big, [{ transform: 'translate(-50%,-50%) scale(3.4) rotate(26deg)', opacity: 0 }, { transform: 'translate(-50%,-54%) scale(1.3) rotate(2deg)', opacity: 1, offset: 0.55 }, { transform: 'translate(-50%,-50%) rotate(-10deg)', opacity: 1 }], 420, { easing: 'cubic-bezier(.5,0,.9,.5)' }); if (!w.isConnected) return;
    F.snd('stamp'); F.snd('big'); F.shake(T.tin.firstChild, 12); var a = F.at(big); F.burst(a[0], a[1], { n: 34, spread: 260 }); F.snd('win'); await wt(950); if (!w.isConnected) return; var t = T.tin.getBoundingClientRect(), b = big.getBoundingClientRect(); big.remove(); // 印章留在考卷上
    var s = el('<div class="ySeal">' + K.seal(n) + '</div>'); s.style.cssText = 'right:auto;left:' + (b.left + b.width / 2 - t.left) / T.k + 'px;top:' + (b.top + b.height / 2 - t.top) / T.k + 'px;width:' + 240 / T.k + 'px;transform:translate(-50%,-50%) rotate(-10deg)'; T.sh.el.appendChild(s);
  }
  /* 收進考卷夾 */
  async function file(T, wt) {
    var n = K.list().length, f = el('<div class="yFd">' + K.art(n - 1) + '</div>'); $('.ySc', T.w).style.display = 'none'; T.w.appendChild(f); F.snd('hug'); await go(f, [{ transform: 'translate(-50%,130%)' }, { transform: 'translate(-50%,-8%)', offset: 0.7 }, { transform: 'translate(-50%,0)' }], 300); if (!T.w.isConnected) return;
    var a = F.at(f), t = T.tin.getBoundingClientRect(), y = T.w.getBoundingClientRect(), k = T.k * 0.2; F.snd('page'); T.tin.style.transition = F.calm ? 'none' : 'transform .5s cubic-bezier(.5,-.2,.8,.6), opacity .1s .42s'; T.tin.style.transform = 'translate(' + (a[0] - t.width * 0.1).toFixed(0) + 'px,' + (a[1] - y.top - t.height * 0.1).toFixed(0) + 'px) scale(' + k + ') rotate(4deg)'; T.tin.style.opacity = 0; await F.wait(F.calm ? 20 : 500); if (!T.w.isConnected) return;
    f.innerHTML = K.art(n); F.snd('stamp'); go(f, [{ transform: 'translate(-50%,0) scale(1.16,.84)' }, { transform: 'translate(-50%,-10%) scale(.95,1.08)' }, { transform: 'translate(-50%,0)' }], 320); await wt(420);
  }

  /* ---------- 收尾：救回來的隊員回到自己的紅圈睡覺 ---------- */
  G.on('leave', async function () {
    var h = hist0(), d = K.doc(h), s = d ? sleepers(d) : []; if (!s.length || h.d !== G.today || F.calm) return; var top = document.createElement('div'), fast = false, T, i; scrollTo(0, 0); document.body.appendChild(top); top.className = 'yOut'; T = stage(top, h, d, s, G.today + 1); $('.ySc', T.w).remove(); T.slip.remove(); T.w.addEventListener('pointerdown', function () { fast = true; }); F.snd('page');
    var cap = el('<div class="ySay"></div>'); T.w.appendChild(cap); T.beds.forEach(function (b) { b.hero.style.opacity = b.zz.style.opacity = 0; }); T.fit(0, 150); await F.wait(260); function gone() { return !T.w.isConnected || G.phase !== 'end'; }
    for (i = 0; i < T.beds.length; i++) { var b = T.beds[i], o = G.crew.team[b.key], z = b.box.getBoundingClientRect().height * 1.15, n = el('<div style="height:' + Math.max(64, z) + 'px">' + (o ? G.spr(o, { cls: 'walk', mood: 'sleep' }) : '') + '</div>'); F.snd('boing'); await F.fly(n, [innerWidth * (0.25 + i * 0.25), innerHeight + 60], b.box, { ms: fast ? 200 : 460, arc: 40, scale: z / Math.max(64, z) }); if (gone()) break; b.hero.style.opacity = b.zz.style.opacity = ''; F.snd('hug'); go(b.zz, [{ transform: 'translateY(-60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200); }
    if (!gone()) { cap.textContent = '先睡一下……明天叫醒' + (s.length > 1 ? '我們' : '我') + '！'; cap.classList.add('on'); F.snd('wake'); for (i = 0; i < 16 && !fast; i++) await F.wait(100); } top.remove();
  });

  /* ---------- 今天的考卷：收尾要看的字、便利貼、分數條 ---------- */
  G.on('write', function (x) {
    if (!woke() || store.hist.some(function (h) { return h.d === G.today; })) return; x.cur.healed = Y.heal.slice(0, 3); // 收尾「昨天 → 今天」也放暖身的字
    var n = x.sh.q.filter(function (q) { return q.rev; }).length, t = $('.note span', x.sh.el); if (n && t) t.innerHTML = '<b>又見面了！</b>貼著 OK 繃的那 ' + n + ' 格，這次自己寫。';
  });
  G.on('grade', async function (x) { var me = G.cur; await charge(); if (me !== G.cur || !G.sh) return; meter(x.foot); });
  /* 剛睡醒的第一個衝：畫面中間切進來，把探頭的頭目撞飛 */
  async function charge() {
    var l = woke() && !Y.run ? Y.mates.map(function (k) { return G.crew.team[k]; }).filter(Boolean).slice(0, 3) : []; if (!l.length) return; Y.run = 1; G.save(); if (F.calm) return; var me = G.cur, w = function (ms) { return F.wait(ms * (me.fast ? 0.5 : 1)); }, b = G.boss(G.today), e = el('<div class="yChg"><i></i><h2>剛睡醒的，先衝！</h2><div class="run">' + l.map(function (o) { return '<span>' + G.spr(o, { cls: 'walk', mood: 'fierce' }) + '</span>'; }).join('') + '</div><div class="bs">' + Mon.svg(b, 'smirk', { crown: true }) + '</div></div>'), bs = $('.bs', e), m = $$('.run span', e); document.body.appendChild(e); function gone() { return !e.isConnected || me !== G.cur; }
    F.snd('swish'); m.forEach(function (s, i) { go(s, [{ transform: 'translateX(-' + (innerWidth * 0.5 + 60) + 'px)' }, { transform: 'none' }], 420, { delay: i * 90, fill: 'backwards' }); }); await w(640); if (gone()) return e.remove(); Mon.mood(bs, 'scared'); var o = l[0], mv = Moves.pick(o.lv, { last: [], seed: G.today + l.length }), r = await Moves.run(mv, m[0], bs, { k: 0.8 }); if (gone()) return e.remove();
    var a = F.at(bs); F.snd('hit'); F.snd('splat'); F.shake(e, 12); F.burst(a[0], a[1], { n: 18, spread: 150, colors: ['#ffd23e', '#fff', '#ff7f6a'] }); Mon.mood(bs, 'hit'); m.slice(1).forEach(function (s) { go(s, [{ transform: 'none' }, { transform: 'translate(40px,-34px) rotate(16deg)' }, { transform: 'none' }], 300); }); await go(bs, [{ transform: 'none' }, { transform: 'translate(120px,-160px) rotate(420deg) scale(.7)' }, { transform: 'translate(' + innerWidth * 0.5 + 'px,-60vh) rotate(900deg) scale(.2)' }], 560, { fill: 'forwards', easing: 'linear' }); await w(120); go(e, [{ opacity: 1 }, { opacity: 0 }], 160, { fill: 'forwards' }).then(function () { e.remove(); }); await w(160);
  }
  /* 分數條：同一科上一張剛交卷的分數插著一面旗子 */
  var M = null;
  function meter(f) {
    var h = store.hist.filter(function (h) { return h.s === G.cur.s; }).pop(), top = $('.bar').offsetHeight + 12, e = el('<div class="meter k' + G.today % 4 + '" style="top:' + top + 'px;bottom:' + (f.offsetHeight + 12) + 'px"><div class="tb"><u></u></div>' + (h ? '<b class="you" style="bottom:' + h.score + '%"><span>上次的你</span><i></i></b>' : '') + '<span class="rd">' + G.capSvg({ mood: 'happy', cls: 'walk' }) + '</span></div>'); $$('.meter').forEach(function (x) { x.remove(); }); document.body.appendChild(e); M = { e: e, n: 0, best: h ? h.score : null, cur: G.cur }; go(e, [{ transform: 'translateX(-60px)' }, { transform: 'none' }], 220);
  }
  async function climb(q) {
    if (!M || M.cur !== G.cur || !M.e.isConnected) return; var me = M, a = me.n, b = me.n = Math.min(100, a + (q.res.pts || 0)); if (b === a) return; me.e.style.setProperty('--v', b); F.bump($('.rd', me.e), 1.2); if (me.best == null || a > me.best || b <= me.best || me.over) return; me.over = true;
    // 超過上次的自己：先等招式名和升級的牌子演完
    for (var i = 0; i < 15 && $('.lvup,.mvn'); i++) await F.wait(100); if (!me.e.isConnected || me.cur !== G.cur) return; var fl = $('.you', me.e), p = F.at($('.rd', me.e)), t = el('<div class="yOver">超過上次的你！</div>'); $$('.combo').forEach(function (c) { c.style.visibility = 'hidden'; }); document.body.appendChild(t); t.style.top = Math.max(80, Math.min(innerHeight - 260, p[1] - 30)) + 'px'; F.snd('crown'); F.burst(p[0] + 10, p[1], { n: 22, spread: 170 }); $('.rd', me.e).innerHTML = G.capSvg({ mood: 'happy', cls: 'cheer' }); go($('.rd', me.e), [{ transform: 'none' }, { transform: 'translateY(-46px) rotate(-180deg)' }, { transform: 'translateY(-46px) rotate(-360deg)' }, { transform: 'rotate(-360deg)' }], 640); go(fl, [{ transform: 'none' }, { transform: 'translate(20px,-30px) rotate(50deg)' }, { transform: 'translate(60px,70vh) rotate(200deg)' }], 700, { fill: 'forwards' }); go(t, [{ transform: 'translateX(-110%) rotate(-3deg)' }, { transform: 'translateX(10px) rotate(-3deg)', offset: 0.7 }, { transform: 'rotate(-3deg)' }], 260); me.e.classList.add('over');
    await F.wait(me.cur.fast ? 650 : 1050); $$('.combo').forEach(function (c) { c.style.visibility = ''; }); go(t, [{ opacity: 1 }, { opacity: 0 }], 160, { fill: 'forwards' }).then(function () { t.remove(); });
  }
  G.on('won', function (x) { var k = x.q.m.key, l = G.cur.healed; if (l.some(function (h) { return h.m && h.m.key === k; })) G.cur.healed = l.filter(function (h) { return h.m || h.key !== k; }); return climb(x.q); }); // 考卷上又寫對一次的，收尾只放一次
  G.on('lost', function (x) { return climb(x.q); });
  G.on('score', function () { if (!M) return; var e = M.e; M = null; e.classList.add('bye'); setTimeout(function () { e.remove(); }, 300); });
  G.on('plan', function () { $$('.meter,.yOver,.yChg,.yOut').forEach(function (e) { e.remove(); }); });
})();
