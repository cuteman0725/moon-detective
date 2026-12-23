/* =====================================================================
   我的隊（外掛）：這一隊是我的——自己取名字、自己挑先發、自己按快門。排在 penbox.js 後面
     先發    首頁桌子前面有三個位子：把隊員拖上去（或點位子挑人、在名片上按「當先發」）。
             寫考卷時坐在下面陪寫（每個人反應不一樣，只看有沒有寫，不看對錯）；交卷後由他們登場（四種登場照日期輪流）；合體時站在巨人最上面
             快忘記的、今天考卷會考到的先發蓋著棉被坐，不會洩題
     綽號    隊員到 Lv.3 會來請孩子取綽號（一張考卷最多一個；不想取就按「先不取」，不會再問，名片上隨時可以取或改）。
             寫什麼都可以，不批改。之後胸前掛著那塊名牌，出招時把筆跡放大丟出去
     拍照    合體以後換孩子按快門：六個地方輪流去（草地、海邊、停電、太空、山頂、舞台），大家一直在動，按下去是什麼樣子就拍成什麼樣子，可以重拍一次
     相簿    照片自己貼進去，桌上（和牆上）翻得到。後面那一排是沒出動的隊員，隊伍越大人越多；最後一頁是下一站的剪影
   存在 paperV1 的 crewbook：
     nick[隊員 key 或 'cap'] = { i 筆跡, s 第幾種牌子（0～3，看 crew.js 的 PLATE）, d 哪天取的 }
     ask[key]   哪天問過綽號（按「先不取」就不再問）
     first      [三個先發的 key]（空的是 null）
     album[]    { d 哪天, n 第幾次出動, s 科目, th 第幾個地方, t 場景當時的樣子, a: [拍到的人], b: [後面那一排的 key], c 照片下面那句話, m 隊伍幾個人 }
                a 的每個人：{ k 隊員 key（隊長沒有）, x・y・r・h 位置、角度、高（都是照片的百分比）, m 表情, w 動作, l 等級, i 筆跡, n 名牌 }。太久以前的照片只留 k，用現在的筆跡畫
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, $ = G.$, $$ = G.$$, el = G.el, anim = G.anim;
  var B = G.store.crewbook = G.store.crewbook || { v: 1, nick: {}, ask: {}, first: [null, null, null], album: [] };
  function calm(ms, c) { return F.wait(F.calm ? c || 40 : ms); }

  /* ================= 名牌 ================= */
  G.nick = function (k) { return B.nick[k] || null; };
  /* 取綽號的板子。o＝隊員，沒有給就是隊長 → Promise(有沒有取) */
  var PLEA = ['我 Lv.3 了！<br>幫我取個綽號！', '名牌還空著……<br>你想叫我什麼？', '下次出招，<br>我想喊自己的名字！', '寫什麼都可以，<br>我都喜歡！'];
  function naming(o) {
    return new Promise(function (ok) {
      var k = o ? o.k : 'cap', old = B.nick[k], style = old ? (old.s + 1) % 4 : Object.keys(B.nick).length % 4, done = false; B.ask[k] = G.today; G.save();
      var p = Sheet.panel({ cls: 'card1 nickP', html: '<div class="stage"><span class="me"></span><span class="talk">' + (old ? '換一個更酷的？' : o ? PLEA[style] : '隊長也要有綽號！') + '</span></div><div class="nBox s' + style + '"><i>寫他的綽號，1～3 個字</i></div><div class="btns"><button type="button" class="again" hidden>重寫</button><button type="button" class="yes none">' + (old ? '不改了' : '先不取') + '</button></div>' });
      var me = $('.me', p.body), box = $('.nBox', p.body), yes = $('.yes', p.body), again = $('.again', p.body), talk = $('.talk', p.body);
      function draw(n, x) { me.innerHTML = o ? G.spr(o, Object.assign({ nick: n }, x)) : G.capSvg(Object.assign({ nick: n }, x)); }
      var blank = { i: '', s: style }; draw(old || blank, { mood: 'happy', cls: 'wave' }); F.snd('up'); anim(me, [{ transform: 'translateY(120px)' }, { transform: 'translateY(-16px)', offset: 0.7 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
      var pad = Pad.make(box, { lw: 6, free: true, label: '寫綽號的牌子', onStart: function () { box.classList.add('has'); again.hidden = false; yes.classList.remove('none'); yes.textContent = '掛上去！'; talk.textContent = '喔喔喔……'; }, onStroke: function () { F.snd('write'); draw({ i: pad.save(true), s: style }, { mood: 'wow' }); anim(me.firstChild, [{ transform: 'scale(.94,1.08)' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 200 }); }, onClear: function () { box.classList.remove('has'); again.hidden = true; yes.classList.add('none'); yes.textContent = old ? '不改了' : '先不取'; draw(old || blank, { mood: 'idle' }); } });
      again.onclick = function () { F.snd('page'); pad.clear(); };
      function close(v) { if (done) return; done = true; pad.off(); p.close(); ok(v); }
      yes.onclick = async function () {
        if (yes.disabled) return; if (pad.empty()) return close(false); yes.disabled = again.hidden = true; pad.lock(); var n = B.nick[k] = { i: pad.save(true), s: style, d: G.today }; G.save();
        // 名牌飛上去、掛好、大聲喊出來
        var t = el('<div style="width:' + box.offsetWidth * 0.8 + 'px">' + Crew.plate(n) + '</div>'); box.style.visibility = 'hidden'; draw(null, { mood: 'wow' }); await F.fly(t, box, me, { ms: 380, arc: 40, scale: 0.3 }); if (!me.isConnected) return close(true);
        F.snd('stamp'); draw(n, { mood: 'happy', cls: 'cheer' }); F.shake(me, 6); var a = F.at(me); F.burst(a[0], a[1] + 30, { n: 14, spread: 110 }); talk.textContent = '這是我的名字！'; await calm(420); if (!me.isConnected) return close(true); talk.style.visibility = 'hidden'; G.yell(o || 'cap', me, [a[0] + (innerWidth - a[0]) * 0.45, a[1]], 1); await calm(900, 300); close(true);
      };
    });
  }
  /* 出招時把綽號丟出去。o＝隊員或 'cap'；A、Z＝從哪、到哪；k＝快慢 → 有喊就回傳 true（就不用再喊招式名） */
  G.yell = function (o, A, Z, k) {
    var n = B.nick[o === 'cap' ? 'cap' : o.k]; if (!n || !n.i || F.calm) return false; var a = F.at(A), z = F.at(Z), w = Math.min(230, innerWidth * 0.46), st = Pad.unpack(n.i); if (!st.length) return false;
    var b = HW.bbox(st), W = Math.max(20, b[2] - b[0]) + 16, H = Math.max(12, b[3] - b[1]) + 16, s = Math.min(w / W, w * 0.62 / H), pen = Pens.split(n.i).pen, d = st.map(Pad.path).join(''), g = function (c, x) { return '<path d="' + d + '" stroke="' + c + '" stroke-width="' + (x / s).toFixed(1) + '"/>'; }, inner = Math.max(6, Math.min(9, s * 5));
    var e = el('<div class="yell" style="width:' + W * s + 'px;height:' + H * s + 'px"><svg viewBox="' + (b[0] - 8) + ' ' + (b[1] - 8) + ' ' + W + ' ' + H + '"><g fill="none" stroke-linecap="round" stroke-linejoin="round">' + g('#2a1b3d', inner + 17) + g(pen === 'p' || pen === 'b' ? '#ffd23e' : '#fff', inner + 9) + '<g stroke="#23262f" stroke-width="' + (inner / s).toFixed(1) + '">' + Pens.paths(pen, st, inner / s) + '</g></g></svg></div>');
    var cx = Math.max(w / 2 + 6, Math.min(innerWidth - w / 2 - 6, z[0])), box = Z.getBoundingClientRect ? Z : null, cy = Math.max(110, box ? box.getBoundingClientRect().top - H * s / 2 - 4 : z[1]); /* Z 可以是畫面上的東西，也可以是 [x, y] */ if (cy < 160) cx = Math.min(cx, innerWidth - w / 2 - 104); /* 右上角留給連擊 */ if (box && box.closest('.pnBg')) { cx = (a[0] + z[0]) / 2; cy = z[1]; } // 喊在字怪頭上，不蓋住招式；名片裡喊在兩個人中間
    F.layer().appendChild(e); F.snd('up'); function T(x, y, r, q) { return 'translate(-50%,-50%) translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px) rotate(' + r + 'deg) scale(' + q + ')'; }
    e.animate([{ transform: T(a[0], a[1], 0, 0.15), opacity: 0.4 }, { transform: T(a[0] + (cx - a[0]) * 0.2, a[1] - 60, -10, 0.85), opacity: 1, offset: 0.24, easing: 'ease-in' }, { transform: T(cx, cy, 5, 1.22), offset: 0.42 }, { transform: T(cx, cy, -4, 1), offset: 0.5 }, { transform: T(cx, cy, -4, 1), opacity: 1, offset: 0.82 }, { transform: T(cx, cy - 26, -4, 1.05), opacity: 0 }], { duration: 1050 * Math.max(0.62, k || 1), fill: 'forwards', easing: 'ease-out' }).onfinish = function () { e.remove(); }; setTimeout(function () { e.remove(); }, 1500); return true;
  };

  /* ================= 先發 ================= */
  function member(k) { return k ? G.crew.team[k] || null : null; }
  G.starters = function () { return B.first.map(member).filter(Boolean); };
  /* 今天會考到的不能露臉：快忘記的、這張考卷裡有的（交卷訂正完以前） */
  function shy(o) { if (!o) return false; if ((G.phase === 'write' || G.phase === 'grade') && G.sh) { var c = (o.ch || '')[0]; if (G.sh.q.some(function (q) { return q.it.id === o.id || o.f !== 'num' && q.it.boxes.some(function (b) { return String(b.want).indexOf(c) >= 0; }); })) return true; if (G.phase === 'grade') return false; } return G.napping(o); }
  function sitter(o, x) { return shy(o) ? G.nap(o) : G.spr(o, x); }
  function seatIn(k, i) { // 坐上第 i 個位子；不給 i 就找空的，都滿了換掉最後一個
    var at = B.first.indexOf(k); if (i == null) { i = B.first.findIndex(function (x) { return !member(x); }); if (i < 0) i = 2; } if (at >= 0 && at !== i) B.first[at] = B.first[i]; B.first[i] = k; G.save(); return i;
  }
  var seats = null; // 首頁的三個位子
  function paint(i, hop) {
    var b = seats && $$('.seat', seats)[i], o = member(B.first[i]); if (!b) return; b.classList.toggle('empty', !o); b.setAttribute('aria-label', o ? '先發 ' + (i + 1) + ' 號' : '空的先發位子'); b.innerHTML = '<u>' + (i + 1) + '</u>' + (o ? '<span>' + sitter(o, { mood: hop ? 'happy' : 'idle', cls: hop ? 'cheer' : '' }) + '</span>' : '<b class="plus">＋</b>');
    if (hop) { F.snd('stamp'); F.bump(b, 1.18); setTimeout(function () { if (b.isConnected) paint(i); }, 1500); }
  }
  function sit(k, i) { var o = member(k); if (!o) return; var out = member(B.first[i == null ? -1 : i]); i = seatIn(k, i); [0, 1, 2].forEach(function (n) { paint(n, n === i); }); $$('.floor .wk').forEach(function (w) { if (B.first.indexOf(w.getAttribute('data-k')) >= 0) w.style.display = 'none'; else if (out && w.getAttribute('data-k') === out.k) w.style.display = ''; }); F.combo(i); hint(false); }
  function rise(i) { var k = B.first[i]; B.first[i] = null; G.save(); paint(i); $$('.floor .wk').forEach(function (w) { if (w.getAttribute('data-k') === k) w.style.display = ''; }); F.snd('boing'); }
  function pickFor(i) {
    var l = G.team().filter(function (o) { return !G.napping(o); }).sort(function (a, b) { return !!B.nick[b.k] - !!B.nick[a.k] || b.lv - a.lv || b.last - a.last; }).slice(0, 24), now = member(B.first[i]);
    if (!l.length) { F.snd('squeak'); G.sayAt($('.wk.capt') || seats, '先去寫考卷！寫對的字<br>會跑來坐這裡。', 2000); return; }
    var p = Sheet.panel({ close: true, cls: 'pickP', html: '<h3>誰當 ' + (i + 1) + ' 號先發？</h3><div class="picks">' + l.map(function (o) { var at = B.first.indexOf(o.k); return '<button type="button" data-k="' + o.k + '" class="' + (at === i ? 'on' : '') + (o.kd === 'num' || o.words ? ' wide' : '') + '" aria-label="' + (o.f === 'num' ? o.n : o.ch) + '">' + G.spr(o, { still: l.length > 12 }) + (at >= 0 ? '<em>' + (at + 1) + '</em>' : '') + '</button>'; }).join('') + '</div>' + (now ? '<div class="btns"><button type="button" class="rest">讓他先休息</button></div>' : '') });
    $$('[data-k]', p.body).forEach(function (b) { b.onclick = function () { p.close(); sit(b.getAttribute('data-k'), i); }; }); if (now) $('.rest', p.body).onclick = function () { p.close(); rise(i); }; p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); F.snd('page');
  }
  /* 拖：從桌上拖到位子、位子之間換、拖出去就下來 */
  function drags(scene) {
    var d = null, eat = 0; scene.addEventListener('pointerdown', function (e) { var w = e.target.closest('.floor .wk[data-k],.seat:not(.empty)'); if (!w || e.button > 0) return; var s = w.classList.contains('seat') ? $$('.seat', seats).indexOf(w) : -1; d = { w: w, s: s, k: s < 0 ? w.getAttribute('data-k') : B.first[s], x: e.clientX, y: e.clientY, id: e.pointerId }; });
    function near(e) { var best = -1, m = 150; /* 放歪一點也坐得上去 */ $$('.seat', seats).forEach(function (b, i) { var a = F.at(b), v = Math.sqrt((a[0] - e.clientX) * (a[0] - e.clientX) + (a[1] - e.clientY) * (a[1] - e.clientY)); if (v < m) { m = v; best = i; } }); return best; }
    function move(e) {
      if (!d || e.pointerId !== d.id) return; if (!scene.isConnected) return end(); if (!d.g) { if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 9) return; var o = member(d.k); if (!o) { d = null; return; } d.g = el('<div class="dragging">' + sitter(o, { mood: 'wow', cls: 'walk' }) + '</div>'); document.body.appendChild(d.g); d.w.classList.add('lifted'); seats.classList.add('drop'); $$('.bub').forEach(function (b) { b.remove(); }); F.snd('squeak'); }
      d.g.style.left = e.clientX + 'px'; d.g.style.top = e.clientY + 'px'; var n = near(e); $$('.seat', seats).forEach(function (b, i) { b.classList.toggle('over', i === n); });
    }
    function end() { if (!d) return; if (d.g) { d.g.remove(); d.w.classList.remove('lifted'); seats.classList.remove('drop'); $$('.seat', seats).forEach(function (b) { b.classList.remove('over'); }); eat = Date.now(); } var x = d; d = null; return x; }
    scene.addEventListener('pointercancel', end); scene.addEventListener('pointermove', move, { passive: true });
    function up(e) { if (!d || e.pointerId !== d.id) return; var n = near(e), x = end(); if (!x || !x.g) return; if (n >= 0) { if (n !== x.s) sit(x.k, n); else paint(n, true); } else if (x.s >= 0) rise(x.s); else F.snd('boing'); }
    document.addEventListener('pointerup', function f(e) { if (!scene.isConnected) { document.removeEventListener('pointerup', f); return; } up(e); }); document.addEventListener('pointermove', function f(e) { if (!scene.isConnected) { document.removeEventListener('pointermove', f); return; } if (d && d.g && !scene.contains(e.target)) move(e); }, { passive: true });
    scene.addEventListener('click', function (e) { if (Date.now() - eat < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  /* 還沒有先發：桌上的隊員示範一次怎麼上去 */
  var hintT = 0; function hint(on) { clearTimeout(hintT); if (!on || F.calm) return; var n = 0; (function demo() { hintT = setTimeout(async function () { var w = $$('.floor .wk[data-k]:not(.nap)').filter(function (x) { return x.style.display !== 'none'; })[0], s = seats && $('.seat.empty', seats); if (!w || !s || !s.isConnected) return; if (!$('.pnBg,.dragging,.penBg') && w.getClientRects().length && s.getClientRects().length /* 抽屜沒打開到那一格就先不示範 */) { var g = el('<div class="camDemo">' + w.innerHTML + '<svg viewBox="0 0 40 48"><path d="M14 46C6 36 2 30 5 27C8 24 12 29 13 31L13 8C13 2 20 2 20 8L20 22C28 21 37 23 36 31C35 39 32 42 31 46Z" fill="#fff" stroke="#2a1b3d" stroke-width="3" stroke-linejoin="round"/></svg></div>'); await F.fly(g, w, s, { ms: 900, arc: 30, scale: 0.9 }); if (s.isConnected) F.bump(s, 1.12); } if (++n < 3) demo(); }, n ? 4200 : 3200); })(); }

  G.on('home', function (x) {
    $$('.entry,.cam').forEach(function (e) { e.remove(); }); document.documentElement.classList.remove('noScroll');
    seats = el('<div class="seats"><b class="lab">先發<small>陪你寫、帶頭打</small></b>' + [0, 1, 2].map(function () { return '<button type="button" class="seat"></button>'; }).join('') + '</div>'); G.shelf(seats, true); [0, 1, 2].forEach(function (i) { paint(i); });
    $$('.seat', seats).forEach(function (b, i) { b.onclick = function () { F.snd('boing'); pickFor(i); }; }); drags($('.scene', x.app)); hint(!G.starters().length && x.up.length > 0);
    var n = B.album.length, a = el('<button type="button" data-go="album"><b>相簿</b><small>' + (n ? n + ' 張照片' : '還沒拍') + '</small></button>'); $('.plank', x.app).appendChild(a); a.onclick = function () { album(); };
    if (n) { var pin = el('<button type="button" class="pin" aria-label="打開相簿">' + pic(B.album[n - 1], { still: true }) + '</button>'); $('.scene', x.app).appendChild(pin); pin.onclick = function () { album(); }; }
  });

  /* ---------- 坐在下面陪寫 ---------- */
  var ACT = [ // 每個先發一種個性（位子和日期決定，三個人都不一樣）。rest＝平常的表情，go＝孩子寫好一格以後做什麼
    { rest: 'idle', go: function (e, d) { d('happy', 'cheer'); anim(e, [{ transform: 'none' }, { transform: 'translateY(-26px) scale(.92,1.1)', offset: 0.3 }, { transform: 'scale(1.1,.86)', offset: 0.55 }, { transform: 'translateY(-14px)', offset: 0.75 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); } }, // 愛跳的
    { rest: 'sleep', go: function (e, d) { d('wow'); anim(e, [{ transform: 'none' }, { transform: 'translateY(-22px) rotate(9deg)', offset: 0.25 }, { transform: 'rotate(-5deg)', offset: 0.6 }, { transform: 'none' }], { duration: 480 }); } }, // 打瞌睡，被嚇醒
    { rest: 'idle', go: function (e, d) { d('fierce'); anim(e, [{ transform: 'none' }, { transform: e.className ? 'translateY(-14px) rotateX(200deg)' : 'translateY(-30px) rotate(200deg)', offset: 0.5 }, { transform: e.className ? 'rotateX(360deg)' : 'rotate(360deg)' }], { duration: 560, easing: 'ease-out' }); } }, // 會翻跟斗
    { rest: 'happy', go: function (e, d) { d('happy', 'wave'); anim(e, [{ transform: 'none' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'none' }], { duration: 700 }); } }, // 搖來搖去
    { rest: 'idle', go: function (e, d) { d('wow', 'walk'); anim(e, [{ transform: 'none' }, { transform: 'translateX(12px)' }, { transform: 'translateX(-10px)' }, { transform: 'none' }], { duration: 640 }); } }]; // 跑來跑去
  var buds = [], turn = 0;
  G.on('write', function () {
    buds = []; turn = 0; var l = B.first.map(function (k, i) { return { o: member(k), i: i }; }).filter(function (x) { return x.o; }); if (!l.length) return; var row = el('<div class="buds"></div>'); $('.foot').appendChild(row);
    l.forEach(function (x) { var A = ACT[(x.i + G.today) % 5], e = el('<span' + (x.o.kd === 'num' || x.o.words ? ' class="wide"' : '') + '></span>'), q = shy(x.o); function d(m, c) { e.innerHTML = q ? G.nap(x.o) : G.spr(x.o, { mood: m, cls: c || '' }); } d(A.rest); row.appendChild(e); buds.push({ e: e, d: d, A: A, q: q }); });
    buds.forEach(function (b, i) { anim(b.e, [{ transform: 'translateY(70px)' }, { transform: 'translateY(-14px)', offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: 160 + i * 110, fill: 'backwards', easing: 'ease-out' }); });
  });
  G.on('wrote', function () { var b = buds[turn++ % (buds.length || 1)]; if (!b) return; setTimeout(function () { if (!b.e.isConnected) return; if (b.q) { F.shake(b.e, 4); return; } b.A.go(b.e, b.d); setTimeout(function () { if (b.e.isConnected) b.d(b.A.rest); }, 1300); }, 420); }); // 隊長先動，他們晚一點，才不會一起跳
  var seeT = 0; document.addEventListener('pointermove', function (e) { var t = Date.now(); if (!buds.length || t - seeT < 130) return; seeT = t; buds.forEach(function (b) { if (!b.e.isConnected) return; var a = F.at(b.e), x = e.clientX - a[0], y = e.clientY - a[1], d = Math.sqrt(x * x + y * y) || 1; b.e.style.setProperty('--lx', (x / d * 4.5).toFixed(1) + 'px'); b.e.style.setProperty('--ly', (y / d * 4.5).toFixed(1) + 'px'); }); }, { passive: true });

  /* ---------- 決戰開場：先發登場（四種照日期輪流，點一下加快） ---------- */
  G.on('open', async function () {
    buds = []; var l = G.starters(), me = G.cur, how = G.today % 4; if (!l.length || F.calm) return; var n = l.length, W = innerWidth, h = Math.min(190, W * 0.3), gone = function () { return G.cur !== me || !e.isConnected; };
    var e = el('<div class="entry e' + how + '" style="--h:' + h + 'px"><div class="band"></div><h2>' + '先發登場！' + '</h2><div class="stars">' + l.map(function (o) { var t = B.nick[o.k]; return '<span><i>' + sitter(o, { mood: 'fierce', nick: null }) + '</i>' + (t && !shy(o) ? Crew.plate(t) : '') + '</span>'; }).join('') + '</div></div>'); document.body.appendChild(e); F.snd('page');
    var S = $$('.stars > span', e), T = $('h2', e); anim(T, [{ transform: 'translateX(-60vw) skewX(-20deg)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); await G.pace(170); if (gone()) return;
    for (var i = 0; i < n; i++) {
      var s = S[i], f = i % 2 ? 1 : -1; s.classList.add('in'); F.snd('swish');
      var fr = [[{ transform: 'translateX(' + f * W + 'px) skewX(' + f * -24 + 'deg)' }, { transform: 'translateX(' + -f * 14 + 'px) skewX(' + f * 10 + 'deg)', offset: 0.75 }, { transform: 'none' }],
        [{ transform: 'translateY(-90vh) scale(.8,1.3)' }, { transform: 'scale(1.25,.7)', offset: 0.7 }, { transform: 'none' }],
        [{ transform: 'translateX(' + W + 'px) rotate(900deg) scale(.7)' }, { transform: 'translateX(-8px) rotate(-10deg)', offset: 0.85 }, { transform: 'none' }],
        [{ transform: 'translateY(60vh) rotate(' + f * 300 + 'deg)' }, { transform: 'translateY(-40px)', offset: 0.7 }, { transform: 'none' }]][how];
      anim(s, fr, { duration: 330, easing: 'ease-out' }); await G.pace(250); if (gone()) return; F.snd('stamp'); F.combo(i * 2); if (how === 1 || how === 3) F.shake($('.stars', e), 6);
    }
    await G.pace(620); if (gone()) return; F.snd('swish'); S.forEach(function (s, i) { anim(s, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(30px) scale(1.1,.8)', opacity: 1, offset: 0.3 }, { transform: 'translate(' + (1 - i) * 60 + 'px,60vh) scale(.4)', opacity: 1 }], { duration: 300, delay: i * 40, fill: 'forwards', easing: 'ease-in' }); }); e.classList.add('bye'); await G.pace(330); e.remove(); if (G.cur !== me) return;
    if (W >= 700) { var rt = $('.foot .rt'); if (rt) rt.innerHTML = '<span class="fans">' + l.map(function (o) { return '<i>' + sitter(o, { mood: 'happy' }) + '</i>'; }).join('') + '</span>'; } // 平板：下場以後站在旁邊加油
  });
  function fan(run, up) { var l = $$('.foot .fans i'), e = l[run % (l.length || 1)]; if (e) anim(e, up ? [{ transform: 'none' }, { transform: 'translateY(-20px) scale(.94,1.08)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
  G.on('won', function (x) { fan(x.run, true); }); G.on('lost', function (x) { fan(x.q.i, false); });
  /* 最後一個歸隊的牌子演完，才合體 */
  G.on('ready', async function () { for (var i = 0; i < 4 && $('.lvup'); i++) await F.wait(90); $$('.lvup').forEach(function (e) { e.style.display = 'none'; }); });
  /* 合體：先發最後跳上去，站在巨人的頭上和肩膀上 */
  G.on('giant', function (x) {
    setTimeout(function () { $$('.lvup,.bub').forEach(function (e) { e.style.display = 'none'; }); }, x.at - 60); // 喊「合體！」的時候畫面上只有巨人
    G.starters().forEach(function (o, i) { var P = [[0, -5.05, 1.36], [-1.32, -3.72, 1.12], [1.4, -3.78, 1.12]][i], e = el('<i class="topm" style="left:' + P[0] * x.u + 'px;top:' + P[1] * x.u + 'px;height:' + P[2] * x.u * 1.32 + 'px">' + G.spr(o, { mood: 'happy', cls: 'cheer' }) + '</i>'); x.giant.appendChild(e); if (F.calm) return; anim(e, [{ transform: 'translate(-50%,-50%) translateY(' + -innerHeight * 0.7 + 'px)' }, { transform: 'translate(-50%,-50%) scale(1.2,.76)', offset: 0.8 }, { transform: 'translate(-50%,-50%)' }], { duration: 360, delay: Math.max(0, x.at - 220 + i * 70), fill: 'backwards', easing: 'ease-in' }); });
  });

  /* ================= 拍照 ================= */
  var SKY = 'preserveAspectRatio="none" viewBox="0 0 100 100"', INK = '#2a1b3d';
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w == null ? 0.9 : w) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function ball(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (w || 0.9) + '"') + '/>'; }
  var WAVE = '<svg viewBox="0 0 60 80"><path d="M2 80C0 40 10 8 34 6C50 5 58 18 54 28C50 20 40 20 38 30C36 44 48 60 60 80Z" fill="#3aa7e0" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 76C10 46 18 20 34 15M24 78C22 56 26 40 32 32" fill="none" stroke="#bfe9ff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="10" r="3.4" fill="#fff"/><circle cx="57" cy="17" r="2.4" fill="#fff"/><circle cx="43" cy="4" r="2.4" fill="#fff"/></svg>';
  /* 六個地方，一次去一個，輪流。tick(現在幾毫秒, 每個人, 場景) 改每個人的 dx dy r 表情；場景 s 裡的東西會跟著照片存起來 */
  var PLACE = [
    { n: '草地', go: '跳最高的時候，按！', bg: '<rect width="100" height="100" fill="#8fd9f7"/>' + ball(84, 13, 7, '#ffd23e') + pa('M8 20q4 -8 11 -3q7 -4 9 4q-10 4 -20 -1Z', '#fff', 0.7) + pa('M46 12q4 -7 10 -3q7 -3 8 4q-9 3 -18 -1Z', '#fff', 0.7) + pa('M-4 46Q20 28 48 41Q76 26 104 44V104H-4Z', '#a7dc7c') + pa('M-4 66Q40 54 104 69V104H-4Z', '#7cc35c') + [[12, 90], [34, 96], [63, 93], [90, 88]].map(function (p) { return ball(p[0], p[1], 1.5, '#ffd23e', 0.5) + ball(p[0] + 4, p[1] + 3, 1.2, '#fff', 0.5); }).join(''),
      tick: function (t, l) { var c = t % 2300 / 2300; l.forEach(function (a) { var u = (c - a.x / 100 * 0.24 - 0.12) / 0.4; if (u > 0 && u < 1) { a.dy = Math.sin(u * Math.PI) * 21; a.r = (a.i % 3 - 1) * 16 * Math.sin(u * Math.PI); set(a, a.i % 4 === 2 ? 'dizzy' : a.i % 4 ? 'happy' : 'wow', 'cheer'); } }); } },
    { n: '海邊', go: '大浪來了，小心！', bg: '<rect width="100" height="100" fill="#ffd9a0"/>' + ball(22, 15, 8, '#ff8a5c') + '<rect y="26" width="100" height="24" fill="#4fbbe6"/>' + pa('M0 31h22M38 36h26M70 30h14', 0, 0.9, '#c9f0ff') + pa('M-4 43Q40 37 104 45V104H-4Z', '#ffe9b8') + pa('M82 58Q80 34 85 20', 0, 2.6) + pa('M82 58Q80 34 85 20', 0, 1.3, '#b9824a') + pa('M85 20Q70 12 64 24Q76 18 85 20Q82 6 94 6Q88 12 85 20Q98 14 102 26Q92 20 85 20Z', '#3fae6a'),
      tick: function (t, l, s) { var c = t % 3300 / 3300; s.w = +(118 - Math.max(0, c - 0.22) / 0.66 * 160).toFixed(1); l.forEach(function (a) { var d = a.x - s.w; if (d > -7 && d < 17) { var k = 1 - Math.abs(d - 5) / 12; a.dy = 7 + 9 * k; a.dx = -6 * k; a.r = -(28 + a.i % 3 * 24) * k; set(a, 'dizzy', 'cheer'); a.hit = 1; } else if (d <= -7 && d > -34) set(a, 'wow', ''); }); } },
    { n: '停電', go: '燈怎麼一直閃……', bg: '<rect width="100" height="100" fill="#ffe7b0"/>' + pa('M0 0L18 9V46L0 58M100 0L82 9V46L100 58M18 9H82M18 46H82', 0, 0.9, '#c98f4a') + '<rect x="24" y="14" width="18" height="20" fill="#26355e" stroke="' + INK + '" stroke-width=".9"/>' + pa('M33 14V34M24 24H42', 0, 0.8) + ball(37.5, 19, 2, '#ffe27a', 0) + pa('M60 15h14v17h-14Z', '#ff9c7a') + pa('M63 28l3 -8 3 5 3 -7', 0, 0.8) + pa('M-2 58L18 46H82L102 58V102H-2Z', '#d9975a') + pa('M50 0V10', 0, 1.2) + pa('M42 17Q44 9 50 9T58 17Z', '#e5383b') + ball(50, 18.5, 2.4, '#fff7c4', 0.6),
      tick: function (t, l, s) { var c = t % 2500; s.off = c > 1050 && c < 1160 || c > 1270 ? 1 : 0; if (s.off) l.forEach(function (a) { set(a, a.i % 3 === 1 ? 'worry' : 'wow', ''); }); } },
    { n: '太空', go: '大家飄走了！', bg: '<rect width="100" height="100" fill="#1b1440"/>' + [[8, 12], [23, 30], [44, 8], [61, 22], [92, 40], [12, 62], [36, 52], [71, 61], [88, 78], [27, 86], [55, 90]].map(function (p, i) { return ball(p[0], p[1], i % 3 ? 0.5 : 0.9, '#fff', 0); }).join('') + ball(82, 17, 9, '#ff9c7a') + pa('M67 22Q82 28 98 10', 0, 2.2) + pa('M67 22Q82 28 98 10', 0, 1, '#ffe27a') + ball(12, 106, 30, '#4fa8e0') + pa('M-4 84q9 -6 14 0t12 -2M6 96q8 -4 12 2', 0, 3.4, '#7bd389'),
      tick: function (t, l) { l.forEach(function (a) { a.dx = Math.sin(t / 1100 + a.i * 1.7) * 7; a.dy = 9 + Math.sin(t / 830 + a.i * 2.3) * 10; a.r = a.i % 3 === 0 ? (t / (13 + a.i) * (a.i % 2 ? 1 : -1)) % 360 : Math.sin(t / 700 + a.i) * 38; if (Math.abs(((a.r + 540) % 360) - 180) > 95) set(a, 'wow', 'walk'); }); } },
    { n: '山頂', go: '有人要打噴嚏了……', bg: '<rect width="100" height="100" fill="#bfe0ee"/>' + pa('M-4 56L20 14L34 34L52 5L80 44L92 28L104 46V104H-4Z', '#8aa0c8') + pa('M20 14l-6 11 5 -2 4 4 4 -4ZM52 5l-9 16 6 -3 5 5 5 -5 5 4Z', '#fff', 0.7) + pa('M-4 52Q50 36 104 52V104H-4Z', '#c9a56b') + pa('M90 50V24', 0, 1.6) + pa('M90 24l-13 4 13 5', '#e5383b'),
      tick: function (t, l, s) { var n = Math.floor(t / 2700), c = t % 2700 / 2700, w = l[(n * 5 + 2) % l.length]; s.p = 0; if (c < 0.42) { w.r = -34 * c; w.dy = c * 5; set(w, c > 0.2 ? 'sleep' : 'worry', ''); return; } var u = (c - 0.42) / 0.42; if (u >= 1) return; var k = Math.sin(Math.min(1, u * 1.15) * Math.PI); if (k < 0) k = 0; s.p = u < 0.45 ? 1 : 0; s.x = w.x; s.y = w.y; w.r = 28 * k; set(w, 'dizzy', ''); l.forEach(function (a) { if (a === w) return; var d = a.x - w.x || (a.i % 2 ? 4 : -4), f = 1 - Math.min(0.55, Math.abs(d) / 130); a.dx = (d < 0 ? -1 : 1) * 20 * k * f; a.dy = 16 * k * f + (a.i % 3) * 3 * k; a.r = (d < 0 ? -1 : 1) * (60 + a.i % 4 * 45) * k * f; if (k > 0.2) { set(a, a.i % 2 ? 'wow' : 'dizzy', 'cheer'); a.hit = 1; } }); } },
    { n: '舞台', go: '頭目想偷偷入鏡！', bg: '<rect width="100" height="100" fill="#4b2a6b"/>' + pa('M50 -4L16 52H84Z', '#6d44a0', 0) + pa('M-2 50H102V102H-2Z', '#b9763f') + pa('M0 62H100M0 76H100M0 90H100', 0, 0.6, '#8a5227') + pa('M-2 -2H24Q22 30 11 53H-2Z', '#c2314c') + pa('M102 -2H76Q78 30 89 53H102Z', '#c2314c') + pa('M6 0Q8 28 3 50M15 0Q15 26 8 50M94 0Q92 28 97 50M85 0Q85 26 92 50', 0, 0.8, '#8c1f38') + pa('M-2 -2H102V8Q92 16 84 8Q76 16 68 8Q59 16 50 8Q41 16 32 8Q24 16 16 8Q8 16 -2 8Z', '#e8475f'),
      tick: function (t, l, s) { var n = Math.floor(t / 2600) % 3, c = t % 2600 / 2600, k = c < 0.25 ? 0 : Math.max(0, Math.sin((c - 0.25) / 0.7 * Math.PI)); k = Math.min(1, k * 1.7); s.k = n; s.b = +(k * 100).toFixed(0); if (k > 0.25) l.forEach(function (a) { var d = a.x - [50, 22, 76][n]; if (Math.abs(d) < 24 && (n || a.row > 0)) { a.dx = (d < 0 ? -1 : 1) * 6 * k; a.r = (d < 0 ? -1 : 1) * 15 * k; set(a, 'wow', ''); } }); } }];
  function capInk() { return G.crew.cap ? G.crew.cap.ink : ''; }
  function set(a, m, w) { a.m = m; a.w = w; }
  /* 場景裡會動的東西（浪、噴嚏、偷拍的頭目），依照 s 畫出來 */
  function extras(th, s, d) {
    if (th === 1) return '<div class="xWave" style="left:' + s.w + '%">' + WAVE + '</div>'; if (th === 4) return '<div class="xPuff"' + (s.p ? ' style="left:' + s.x + '%;bottom:' + (s.y + 12) + '%"' : ' hidden') + '>哈啾！</div>';
    if (th === 5) return '<div class="xBoss k' + s.k + '" style="--b:' + s.b + '%">' + Mon.svg(G.boss(d), 'chomp', { crown: true, band: 1, still: true }) + '</div>'; return '';
  }
  function one(a) { // 照片裡的一個人
    var o = a.k ? member(a.k) : null; if (a.k && !o) return ''; if (o && G.buried && G.buried(o)) return G.nap(o); /* 相片裡，還埋著的字先蓋著被子 */ var x = { mood: a.m, cls: a.w, still: a.still, nick: a.n === undefined && a.k ? B.nick[a.k] : a.n };
    if (!o) return Crew.svg(a.i || capInk(), Object.assign(x, { lv: a.l, cap: true, col: '#f0532d', seed: 7, hold: a.p || '' })); return Crew.svg(a.i || o.ink, Object.assign(x, { lv: a.l, col: Mon.color(o), dig: o.kd === 'num' || o.kd === 'dig', words: o.words, hat: o.w && a.l < 6, seed: a.x * 3 }));
  }
  function place(a) { return 'left:' + a.x.toFixed(1) + '%;bottom:' + a.y.toFixed(1) + '%;height:' + a.h.toFixed(1) + '%;'; }
  function hill(keys) { // 後面那一排：沒出動的隊員
    var l = (keys || []).map(member).filter(function (o) { return o && !(G.buried && G.buried(o)); }); /* 還埋著的字不要站在相片後面 */ return l.map(function (o, i) { return '<span class="far" style="left:' + (50 + (i - (l.length - 1) / 2) * Math.min(12, 88 / l.length)).toFixed(1) + '%;bottom:' + (61 + (i % 2) * 2.5) + '%;height:' + (o.kd === 'num' || o.words ? 7.5 : 11) + '%">' + G.spr(o, { still: true, mood: ['happy', 'idle', 'sleep', 'happy', 'wow'][i % 5], nick: null }) + '</span>'; }).join('');
  }
  /* 一張拍好的照片 */
  function pic(r, o) {
    o = o || {}; if (r.du) return window.Duet ? Duet.pic(r) : ''; /* 兩個人的合照 */ return '<div class="ph' + (r.t.off ? ' off' : '') + '"><svg class="bg" ' + SKY + '>' + PLACE[r.th].bg + '</svg>' + hill(o.few ? [] : r.b) + r.a.map(function (a) { return '<span class="act" ' + (o.tap && a.k ? 'role="button" data-k="' + a.k + '" ' : '') + 'style="' + place(a) + 'transform:translateX(-50%) rotate(' + a.r.toFixed(0) + 'deg)">' + one(Object.assign({ still: true }, a)) + '</span>'; }).join('') + extras(r.th, r.t, r.d) + '</div>';
  }
  /* 照片下面那句話：照著真的拍到的樣子說 */
  function caption(th, l, s) {
    function n(f) { return l.filter(f).length; } var out = [], z = n(function (a) { return a.m === 'sleep'; }), up = n(function (a) { return a.dy > 7; }), over = n(function (a) { return Math.abs(((a.r + 540) % 360) - 180) > 100; }), hit = n(function (a) { return a.hit; });
    if (th === 2 && s.off) return '停電了！只拍到大家的眼睛。'; if (th === 1 && hit) out.push(hit + ' 個被大浪打到'); if (th === 4 && hit) out.push('一個噴嚏，吹飛 ' + hit + ' 個'); if (th === 5 && s.b > 45) out.push('頭目偷偷入鏡了'); if (th === 3 && over) out.push(over + ' 個頭下腳上');
    if (up && th !== 3 && out.length < 1) out.push(up > 5 ? up + ' 個一起飛起來' : up + ' 個跳起來'); if (z && out.length < 2) out.push(z + ' 個閉著眼睛'); return out.length ? out.join('，') + '！' : '好難得，每個人都有看鏡頭！';
  }
  G.on('after', async function (x) { // 合體以後：取綽號（最多一個）→ 拍照
    var me = G.cur, gone = function () { return G.cur !== me || G.phase === 'home'; }, seen = [], l = G.cur.joined.map(function (m) { return m.o; }).filter(function (o) { if (seen.indexOf(o) >= 0) return false; seen.push(o); return true; });
    var c = l.filter(function (o) { return o.lv >= 3 && !B.nick[o.k] && !B.ask[o.k]; }).sort(function (a, b) { return (B.first.indexOf(b.k) >= 0) - (B.first.indexOf(a.k) >= 0) || b.lv - a.lv || (b.kd === 'han') - (a.kd === 'han') || b.t - a.t; })[0]; if (c && (!window.Daily || Daily.turn('after') === 'nick')) { await naming(c); if (gone()) return; await calm(200); if (gone()) return; }
    if (!window.Daily || Daily.turn('after') === 'photo') await shoot(l, x.perfect);
  });
  var SHUT = '<button type="button" class="camShut" data-next aria-label="拍照"><svg viewBox="0 0 64 52"><path d="M6 14H18L23 5H41L46 14H58Q61 14 61 17V45Q61 48 58 48H6Q3 48 3 45V17Q3 14 6 14Z" fill="#fff" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="30" r="11.5" fill="#8fd9f7" stroke="#2a1b3d" stroke-width="4"/><path d="M26 28Q28 24 32 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button>';
  function shoot(crew, gold) {
    return new Promise(function (ok) {
      var me = G.cur, th = B.album.length % PLACE.length, L = PLACE[th], s = {}, l = [], pool = crew.slice(), tries = 0, live = true, t0 = 0, ran = Math.floor(G.today * 7 + G.store.hist.length * 3);
      G.starters().forEach(function (o) { if (pool.indexOf(o) < 0) pool.push(o); }); pool = pool.slice(0, 16); var N = pool.length + 1, per = N <= 4 ? N : N <= 9 ? Math.ceil(N / 2) : Math.ceil(N / 3), rows = Math.ceil(N / per), z = per * (rows - 1); pool.splice(z + Math.floor((N - z) / 2), 0, null); // 隊長站第一排中間
      pool.forEach(function (o, i) { var r = Math.floor(i / per), c = i % per, n = Math.min(per, N - r * per), wide = o && (o.kd === 'num' || o.kd === 'dig' || o.words); r = o ? r : 0; l.push({ o: o, i: i, k: o ? o.k : undefined, row: rows - 1 - Math.floor(i / per), x: 50 + (c - (n - 1) / 2) * Math.min(26, 88 / n), y: 5 + (rows - 1 - Math.floor(i / per)) * (rows > 2 ? 20 : 25), h: (o ? wide ? 14 : 19 : 21.5) * (rows > 2 ? 1 : 1.25), l: o ? o.lv : G.capLv(), n: G.nick(o ? o.k : 'cap') || null, p: o ? undefined : Pens.cur(), pi: 1050 + (i * 377) % 700, ph: (i * 613) % 1700 }); });
      /* 照每個人的寬度排：數字龍比較寬，不要疊在一起 */
      for (var z0 = 0; z0 < rows; z0++) (function (row) { var at = 0, sum; row.forEach(function (a) { var m = /aspect-ratio:([\d.]+)\/([\d.]+)/.exec(one({ k: a.k, x: 0, m: 'happy', l: a.l })); a.wd = a.h * (m ? m[1] / m[2] : 1) * 0.9; }); sum = row.reduce(function (v, a) { return v + a.wd; }, 0); if (sum > 104) row.forEach(function (a) { a.h *= 104 / sum; a.wd *= 104 / sum; }); sum = Math.min(sum, 104); var gap = row.length > 1 ? Math.max(-12, Math.min(9, (92 - sum) / (row.length - 1))) : 0, x = 50 - (sum + gap * (row.length - 1)) / 2; row.forEach(function (a) { a.x = x + a.wd / 2; x += a.wd + gap; }); })(l.filter(function (a) { return a.row === z0; }));
      var back = G.team().filter(function (o) { return pool.indexOf(o) < 0; }).sort(function (a, b) { return b.last - a.last || b.lv - a.lv; }).slice(0, 14).map(function (o) { return o.k; });
      function finder() { return '<div class="ph live"><svg class="bg" ' + SKY + '>' + L.bg + '</svg>' + hill(back) + l.map(function (a) { return '<span class="act" style="' + place(a) + '"></span>'; }).join('') + '<div class="ex"></div></div><i class="cr a"></i><i class="cr b"></i><i class="cr c"></i><i class="cr d"></i><i class="rec"></i>'; }
      var e = el('<div class="cam"><div class="camTop"><b>第 ' + (B.album.length + 1) + ' 站：' + L.n + '</b><button type="button" class="nah">先不拍</button></div><div class="polar' + (gold ? ' gold' : '') + '"><div class="find">' + finder() + '</div><p class="cap">' + L.go + '</p></div><div class="camBtns">' + SHUT + '</div></div>');
      document.body.appendChild(e); document.documentElement.classList.add('noScroll'); F.snd('page'); var ph = $('.ph', e), E = $$('.act', e), ex = $('.ex', e), exS = '', btns = $('.camBtns', e), cap = $('.cap', e), pol = $('.polar', e);
      anim(pol, [{ transform: 'translateY(40px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
      function show(a) { var key = a.m + a.w; if (a.key === key) return; a.key = key; E[a.i].innerHTML = one({ k: a.k, x: a.x, m: a.m, w: a.w, l: a.l, n: a.n, p: a.p }); }
      function step(t) {
        l.forEach(function (a) { // 每個人自己的小動作：傻笑、眨眼、揮手、跳、歪頭
          var p = (t + a.ph) / a.pi, n = Math.floor(p), u = p - n, h = (a.i * 31 + n * 17 + ran) % 10; a.dx = a.dy = a.r = a.hit = 0; if (h < 3) set(a, 'happy', ''); else if (h < 5) set(a, 'happy', 'wave'); else if (h < 7) set(a, u < 0.62 ? 'sleep' : 'idle', ''); else if (h === 7) { a.dy = Math.sin(u * Math.PI) * 10; set(a, 'wow', 'cheer'); } else if (h === 8) { a.r = Math.sin(u * Math.PI) * 24; set(a, 'idle', ''); } else set(a, u < 0.7 ? 'dizzy' : 'happy', ''); });
        L.tick(t, l, s); ph.classList.toggle('off', !!s.off); var W = ph.offsetWidth; l.forEach(function (a) { a.dx = Math.max(5 - a.x, Math.min(95 - a.x, a.dx)); show(a); E[a.i].style.transform = 'translateX(-50%) translate(' + (a.dx * W / 100).toFixed(1) + 'px,' + (-a.dy * W / 100).toFixed(1) + 'px) rotate(' + a.r.toFixed(1) + 'deg)'; });
        var k = th === 1 ? 'w' : th === 4 ? 'p' + s.p + s.x : th === 5 ? 'b' + s.k : ''; if (k !== exS) { exS = k; ex.innerHTML = extras(th, s, G.today); } if (th === 1) ex.firstChild.style.left = s.w + '%'; if (th === 5) ex.firstChild.style.setProperty('--b', s.b + '%');
      }
      function gone() { return G.cur !== me || !e.isConnected; }
      function loop(now) { if (gone()) return finish(); if (!live) return; if (!t0) t0 = now; if (!F.calm || !e._one) { e._one = 1; step(now - t0 + 500); } requestAnimationFrame(loop); }
      var over = false; function finish() { if (over) return; over = true; live = false; e.remove(); document.documentElement.classList.remove('noScroll'); ok(); }
      step(500); requestAnimationFrame(loop);
      $('.nah', e).onclick = function () { F.snd('page'); finish(); };
      $('.camShut', e).onclick = snap;
      async function snap() {
        if (!live) return; live = false; tries++; F.noise(0, 0.05, 2400, 0.8, 0.8); F.noise(0.09, 0.05, 1700, 0.8, 0.7); var txt = caption(th, l, s);
        var r = { d: G.today, n: G.store.hist.length, s: G.cur.s, th: th, t: Object.assign({}, s), m: G.team().length + 1, c: txt, b: back, a: l.map(function (a) { return { k: a.k, x: +(a.x + a.dx).toFixed(1), y: +(a.y + a.dy).toFixed(1), r: Math.round(a.r), h: a.h, m: a.m, w: a.w, l: a.l, i: a.o ? a.o.ink : capInk(), n: a.n, p: a.p }; }) };
        var fl = el('<div class="flash"></div>'); e.appendChild(fl); anim(fl, [{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 420 }).then(function () { fl.remove(); }); $('.find', e).outerHTML = '<div class="find">' + pic(r) + '</div>'; pol.classList.add('shot'); cap.textContent = txt; btns.innerHTML = ''; $('.nah', e).hidden = true; $('.camTop b', e).textContent = '喀嚓！';
        anim(pol, [{ transform: 'scale(1.04)' }, { transform: 'rotate(-3deg) scale(.96)', offset: 0.6 }, { transform: 'rotate(-2deg)' }], { duration: 380, easing: 'ease-out' }); await calm(430); if (gone()) return finish(); F.snd('stamp');
        btns.innerHTML = (tries < 2 ? '<button type="button" class="btn re">再拍一次</button>' : '') + '<button type="button" class="btn big keep" data-next>貼進相簿</button>'; if (tries < 2) $('.re', btns).onclick = again;
        $('.keep', btns).onclick = async function () { if (this.disabled) return; this.disabled = true; B.album.push(r); B.album.slice(0, -30).forEach(function (o) { o.a.forEach(function (a) { if (a.k) { delete a.i; delete a.n; } }); }); G.save(); G.cur.photo = r; F.snd('page'); await anim(pol, [{ transform: 'rotate(-2deg)' }, { transform: 'translateY(50vh) scale(.2) rotate(-24deg)' }], { duration: 300, easing: 'ease-in' }); finish(); };
      }
      function again() { // 重拍一次：把取景框放回來
        F.snd('page'); pol.classList.remove('shot'); $('.camTop b', e).textContent = '再一次！'; cap.textContent = L.go; var f = $('.find', e); f.innerHTML = finder(); ph = $('.ph', f); E = $$('.act', f); ex = $('.ex', f); exS = ''; l.forEach(function (a) { a.key = ''; });
        btns.innerHTML = SHUT; $('.camShut', btns).onclick = snap; live = true; t0 = 0; e._one = 0; requestAnimationFrame(loop);
      }
    });
  }
  /* 收尾畫面：放孩子自己拍的那一張（沒拍就是原本的團體照） */
  G.on('end', function (x) {
    var r = G.cur.photo, f = $('.photo', x.loot); if (!r || !f) return; f.classList.add('mine'); f.innerHTML = pic(r, { tap: true }) + '<figcaption>' + r.c + '<small>' + Paper.SUBJ[r.s] + '小隊　第 ' + r.n + ' 次出動</small></figcaption>';
    $$('[data-k]', f).forEach(function (b) { b.onclick = function () { G.card(member(b.getAttribute('data-k'))); }; });
  });

  /* ================= 相簿 ================= */
  function dayText(d) { var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() - (G.today - d)); return (t.getMonth() + 1) + ' 月 ' + t.getDate() + ' 日'; }
  function album(at) {
    G.clean(); G.go('home'); G.deep(); G.bar('相簿', true); F.snd('page'); var app = $('#app'), l = B.album, n = l.length, i = at == null ? Math.max(0, n - 1) : at, busy = false;
    app.innerHTML = '<div class="book album"><div class="abook"><i class="spine"></i><div class="page"></div></div><div class="camFlip"><button type="button" class="btn" data-f="-1" aria-label="前一頁">◀</button><b></b><button type="button" class="btn" data-f="1" aria-label="後一頁">▶</button></div></div>'; var page = $('.page', app);
    function html(k) { var r = l[k]; if (r && r.du && window.Duet) return Duet.page(r); /* 兩個人的合照 */ if (r) return '<h2>' + dayText(r.d) + '<small>第 ' + r.n + ' 次出動</small></h2><div class="stick"><i class="tape"></i>' + pic(r, { tap: true }) + '</div><p class="say3">' + r.c + '</p><p class="who3">' + PLACE[r.th].n + '・' + Paper.SUBJ[r.s] + '小隊・隊伍 <b>' + r.m + '</b> 個人</p>'; return '<h2>下一張<small>第 ' + (n + 1) + ' 站</small></h2><div class="stick next"><i class="tape"></i><div class="ph"><svg class="bg" ' + SKY + '>' + PLACE[n % PLACE.length].bg + '</svg><span class="q">？</span></div></div><p class="say3">下一站：' + PLACE[n % PLACE.length].n + '</p><p class="who3">寫完考卷就出發拍照</p>'; }
    function show() { page.innerHTML = html(i); $('.camFlip b', app).textContent = (i + 1) + '／' + (n + 1); $$('[data-f]', app).forEach(function (b) { b.disabled = b.getAttribute('data-f') < 0 ? i <= 0 : i >= n; }); $$('[data-k]', page).forEach(function (b) { b.onclick = function () { G.card(member(b.getAttribute('data-k'))); }; }); }
    async function flip(d) { if (busy || i + d < 0 || i + d > n) return; busy = true; F.snd('page'); await anim(page, [{ transform: 'none' }, { transform: 'perspective(1400px) rotateY(' + (d > 0 ? -88 : 88) + 'deg)' }], { duration: 170, easing: 'ease-in' }); i += d; if (!page.isConnected) return; show(); await anim(page, [{ transform: 'perspective(1400px) rotateY(' + (d > 0 ? 70 : -70) + 'deg)' }, { transform: 'none' }], { duration: 190, easing: 'ease-out' }); busy = false; }
    $$('[data-f]', app).forEach(function (b) { b.onclick = function () { flip(+b.getAttribute('data-f')); }; }); var sx = null; page.onpointerdown = function (e) { sx = e.clientX; }; page.onpointerup = function (e) { if (sx != null && Math.abs(e.clientX - sx) > 50) flip(e.clientX < sx ? 1 : -1); sx = null; }; show();
  }
  G.album = album; G.shoot = shoot; G.naming = naming; // 讓別的外掛和檢查用

  /* ================= 名片、名冊上的按鈕 ================= */
  G.on('card', function (x) {
    var b = $('.btns', x.p.body), o = x.o, on = B.first.indexOf(o.k) >= 0; if (!b) return; var home = !!(seats && seats.isConnected), s = el('<button type="button" class="st1">' + (on ? '不當先發' : '當先發') + '</button>'); b.insertBefore(s, b.firstChild);
    s.onclick = function () { var i = B.first.indexOf(o.k); if (i >= 0) { if (home) rise(i); else { B.first[i] = null; G.save(); } s.textContent = '當先發'; F.snd('boing'); return; } if (home) sit(o.k); else seatIn(o.k); F.snd('stamp'); s.textContent = '坐上 ' + (B.first.indexOf(o.k) + 1) + ' 號！'; if (home) setTimeout(x.p.close, 500); };
    if (o.lv >= 3) { var n = el('<button type="button" class="nk1">' + (B.nick[o.k] ? '改綽號' : '取綽號') + '</button>'); b.insertBefore(n, b.firstChild); n.onclick = async function () { x.p.close(); if (await naming(o)) { if (home) [0, 1, 2].forEach(function (i) { paint(i); }); $$('.wk[data-k],.tm[data-k]').forEach(function (w) { if (w.getAttribute('data-k') === o.k && w.firstElementChild) w.firstElementChild.outerHTML = G.spr(o, { mood: 'happy' }); }); } }; }
  });
  G.on('roster', function (x) { var c = $('.capcard', x.book); if (!c) return; var b = el('<button type="button" class="btn nk1">' + (B.nick.cap ? '改綽號' : '取綽號') + '</button>'); c.appendChild(b); b.onclick = async function () { if (await naming(null)) G.roster('team'); }; });
})();
