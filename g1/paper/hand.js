/* =====================================================================
   寫字考卷的「手」（G1Hand）：格子跟著他的手變小、減法自己劃掉、寫一半休息一下。樣子在 hand.css（class 都是 hd 加大寫開頭）。
     格子     四種大小 0～3：平板 500 → 360 → 250 → 190，手機照比例（最小 150）；筆的粗細跟著格子（app.js 的 padW）。
              連續 3 格寫得清楚，就小一級，角色說「你的手變厲害了！」；糊成一團就悄悄大一級。一天最多小一級（同一張縮太快，旁邊空空的，寫起來很擠）。
              看的是「看不看得清楚」，不是對不對：寫成別的字、算錯，寫得清楚也算，所以不會洩漏考卷的對錯。
              新的字先在大一級的格子寫；注音那一條和兩位數最多小一級；描紅、訂正都用大格。
     小小的   整個字不到格子的 35%（注音 22%）：按「寫好了」的時候就請他在虛線框裡寫大一點（一格一次、一張最多三次，不說對錯）；還是小就收，算對，但是沒有小紅花
     橡皮擦   🧽 點一下退一筆，按住全部擦掉
     減法     圖先畫出全部，自己用手指劃掉（點一個倒一個，也可以一次劃過去），再寫剩幾個。
              隔天同一題再來，先不給圖；想了 8 秒還沒寫，或是按「給我看圖」才出來
     休息     6 格以上的考卷，寫完第 4 格休息一下：點角色會打小字怪、跳舞；可以按「等一下再寫」，下次從這裡接著（state.js 的 draft）
   存在 g1:paper 的 hand：{ z 第幾級, run 連續幾格寫得清楚, up 剛變小還沒說, d 哪一天, n 那天小了幾級 }；考卷 draft.brk 休息過了、draft.tny 說過「再大一點」了。
   以前每個字自己記的 team[字].z 不用了，留著沒關係（有的話從第 1 級開始）。
   ===================================================================== */
(function (root) {
  'use strict';
  var H = {}, F = root.FX, G1 = root.G1, D = document, WAIT = 8000;
  var T = {
    up: '你(ㄋㄧˇ)的(˙ㄉㄜ)手(ㄕㄡˇ)變(ㄅㄧㄢˋ)厲(ㄌㄧˋ)害(ㄏㄞˋ)了(˙ㄌㄜ)！', small: '我(ㄨㄛˇ)好(ㄏㄠˇ)小(ㄒㄧㄠˇ)，再(ㄗㄞˋ)大(ㄉㄚˋ)一(ㄧˋ)點(ㄉㄧㄢˇ)！',
    left: '剩(ㄕㄥˋ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？', pic: '給(ㄍㄟˇ)我(ㄨㄛˇ)看(ㄎㄢˋ)圖(ㄊㄨˊ)', half: '寫(ㄒㄧㄝˇ)一(ㄧˊ)半(ㄅㄢˋ)了(˙ㄌㄜ)！點(ㄉㄧㄢˇ)點(ㄉㄧㄢˇ)我(ㄨㄛˇ)！',
    more: '再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)', later: '等(ㄉㄥˇ)一(ㄧˊ)下(ㄒㄧㄚˋ)再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)'
  };
  H.T = T;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function cut(n) { return '劃(ㄏㄨㄚˋ)掉(ㄉㄧㄠˋ) ' + n + ' 個(˙ㄍㄜ)'; }
  function sayCut(n) { return n === 2 ? '劃(ㄏㄨㄚˋ)掉(ㄉㄧㄠˋ)兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)' : cut(n); }

  /* 披風的小圖是紫色的，可是隊長穿起來是他自己的顏色：小圖跟著換 */
  H.gear = function (i, col) { return root.Crew.GEAR[i].svg.replace('#7a69e0', col || '#ff7a59'); };

  /* ---------- 格子大小 ---------- */
  function get(st) { var h = st.hand; if (!h || typeof h !== 'object') h = st.hand = { z: Object.keys(st.team || {}).some(function (k) { return st.team[k] && st.team[k].z > 0; }) ? 1 : 0, run: 0 }; h.z = Math.max(0, Math.min(3, h.z | 0)); return h; }
  function big(S) { var b = root.HW.bbox(S); return [b[2] - b[0], b[3] - b[1]]; }
  /* 寫好一格記一次。v 是 judge() 的結果，只拿來看「看不看得懂」 */
  H.note = function (st, q, S, v, t) {
    var h = get(st), b = big(S), m = Math.max(b[0], b[1]); if (!S.length || v === 'blank') return;
    if (v === 'knot') { h.run = 0; if (h.z) h.z--; h.up = 0; return; }
    if (v === 'few' || v === 'many' || m < (q.k === 'zhu' ? 22 : 35) || b[0] > 96 && b[1] > 96) return; // 說不準、太小、擠到邊邊：不算，也不歸零
    if (h.d !== t) { h.d = t; h.n = 0; } if (++h.run >= 3 && h.z < 3 && h.n < 1) { h.z++; h.n++; h.run = 0; h.up = 1; }
  };
  /* 開始寫一格以前：格子變成現在的大小；剛變小的那一次，看得到它變小 */
  H.cell = async function (w, K, U, q, k) {
    var h = get(K.st()), most = q.k === 'zhu' || /^\d\d/.test(k) ? 1 : 3, z = Math.min(most, q.k === 'new' ? Math.max(0, h.z - 1) : h.z), was = h.up ? Math.min(most, h.z - 1) : z, a, b;
    function set(n) { U.pp.className = U.pp.className.replace(/\s*(stZ1|hdZ\d)/g, '') + (n ? ' stZ1 hdZ' + n : ''); } set(was); if (was >= z) { set(z); return; }
    h.up = 0; K.save(); a = U.cell.offsetWidth; await w.ms(420); set(z); b = K.st().draft && leak(T.up, K.st().draft) ? null : K.bubble(U.who, T.up); F.snd('magic'); K.anim(U.cell, [{ transform: 'scale(' + (a / U.cell.offsetWidth).toFixed(3) + ')' }, { transform: 'scale(.93)', offset: 0.7 }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' }); K.sparkle(U.cell);
    await w(Promise.all([K.say(T.up, 2400), F.wait(F.calm ? 300 : 1300)])); if (b) b.remove();
  };
  function mini(S, q) { var b = big(S); return Math.max(b[0], b[1]) < (q.k === 'zhu' ? 22 : 35); }
  /* 按「寫好了」的時候：太小就擦掉，請他寫大一點。回傳 true＝還不能走 */
  H.big = function (K, U, q, dr) {
    var once = false; return function (pad) {
      var b; if (once || (dr.big || 0) >= 3 || !mini(pad.strokes(), q)) return false; once = true; dr.big = (dr.big || 0) + 1; K.save(); if (!$('.hdFr', U.cell)) U.cell.appendChild(el('<i class="hdFr" aria-hidden="true"></i>'));
      F.snd('squeak'); F.shake(U.cell, 5); pad.clear(); b = leak(T.small, dr) ? null : K.bubble(U.cell, T.small, 2600); K.say(T.small, 2600); return true;
    };
  };
  /* 🧽 點一下退一筆，按住全部擦掉。get() 回傳現在的格子 */
  H.rub = function (b, get) {
    var t, held = false; function off() { clearTimeout(t); b.classList.remove('hdHd'); } function ready() { var p = get(); return p && !p.locked && !p.empty() ? p : null; }
    b.onpointerdown = function () { held = false; off(); if (!ready()) return; b.classList.add('hdHd'); t = setTimeout(function () { var p = ready(); off(); held = true; if (p) { F.snd('swish'); p.clear(); } }, 600); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = off; b.oncontextmenu = function () { return false; };
    b.onclick = function () { var p = ready(); off(); if (held) { held = false; return; } if (p) { F.snd('tick'); p.undo(); } };
  };
  H.tiny = function (q) { var S = root.Pad.unpack(q.ink); if (!S.length) return false; var b = big(S); return Math.max(b[0], b[1]) < (q.k === 'zhu' ? 22 : 35); };
  /* 交卷的時候，寫得小小的那一格：沒有小紅花，他自己說 */
  H.small = async function (w, K, at) { var dr = K.st().draft, b; if (!dr || dr.tny) return; dr.tny = 1; b = K.bubble(at, T.small); await w(Promise.all([K.say(T.small, 2600), F.wait(1100)])); b.remove(); };

  /* ---------- 減法：自己劃掉 ---------- */
  /* box 裡面的 o.item 一個一個可以點、可以劃過去；劃掉 o.n 個就完成。o.auto 毫秒沒有動，就自己劃一個（訂正用，不會卡住）；0 是馬上劃完 */
  H.cross = function (box, o) {
    var L = $$(o.item, box), n = 0, on = null, id, tip = o.tip || box.appendChild(el('<span class="hdTip"></span>')), end, p = new Promise(function (r) { end = r; });
    function label() { tip.innerHTML = G1.zy(n < o.n ? cut(o.n) : T.left); }
    function arm() { clearTimeout(id); if (o.auto) id = setTimeout(function () { if (!box.isConnected) return; var x = L.filter(function (e) { return !e.classList.contains('hdX'); }); topple(x[x.length - 1]); }, n ? Math.min(o.auto, 1600) : o.auto); }
    function topple(x) {
      if (!x || n >= o.n || x.classList.contains('hdX')) return; n++; x.classList.add('x', 'hdX'); F.snd(n % 2 ? 'squeak' : 'pop');
      if (x.animate && !F.calm) x.animate([{ transform: 'none', opacity: 1 }, { transform: 'rotate(-14deg) scale(1.15)', opacity: 1, offset: 0.25 }, { transform: 'rotate(96deg)', opacity: 0.8, offset: 0.7 }, { transform: 'rotate(78deg) scale(.86)' }], { duration: 380, easing: 'ease-in' });
      if (n < o.n) return arm(); clearTimeout(id); label(); box.onpointerdown = box.onpointermove = box.onpointerup = box.onpointercancel = null; box.classList.remove('hdCut'); if (o.auto !== 0) o.K.say(T.left, 1500); setTimeout(end, o.auto === 0 ? 0 : 380);
    }
    function near(e, far) { var b = null, m = far ? 1 : 0.62; L.forEach(function (x) { var r = x.getBoundingClientRect(), z = Math.max(r.width, r.height), d = Math.sqrt(Math.pow(e.clientX - r.left - r.width / 2, 2) + Math.pow(e.clientY - r.top - r.height / 2, 2)); if (d < z * m && (!b || d < b[1])) b = [x, d]; }); return b && b[0]; }
    label(); if (o.fit) o.fit(); /* 多了一塊牌子，太寬就縮小 */ if (!o.n) { setTimeout(end, 0); return p; } if (o.auto === 0) { while (n < o.n) topple(L[L.length - 1 - n]); return p; }
    box.classList.add('hdCut'); box.onclick = null; box.onpointerdown = function (e) { on = e.pointerId; clearTimeout(o.hush); topple(near(e, 1)); e.preventDefault(); }; box.onpointermove = function (e) { if (on === e.pointerId) topple(near(e)); }; box.onpointerup = box.onpointercancel = function () { on = null; };
    o.hush = setTimeout(function () { if (!n && box.isConnected && !(o.busy && o.busy())) o.K.say(sayCut(o.n), 1500); }, o.auto ? 60 : 2800); arm(); return p;
  };
  /* 這一題以前（不是今天）算過了 */
  H.seen = function (st, m, t) { var o = st.sum && st.sum[m.a + m.op + m.b]; return !!(o && (o.d && o.d < t || o.w && o.w < t)); };
  /* 考卷上算式的圖。counter 是 app.js 的（點一下數一個） */
  H.things = function (w, K, U, q, counter) {
    var box = $('.things', U.q), m = q.m, html; if (!box) return;
    function tap() { var c = counter(box); box.onclick = function () { c.one(); }; }
    function busy() { return U.pad && !U.pad.empty(); }
    function open() { if (m.op === '-' && !q.t) H.cross(box, { item: '.th', n: m.b, K: K, busy: busy, fit: U.fit }).then(tap); else tap(); }
    if (q.t || !H.seen(K.st(), m, K.day())) return open();
    html = box.innerHTML; box.classList.add('hdShut'); box.innerHTML = '<span class="hdPic">🖼️ ' + G1.zy(T.pic) + '</span>'; U.fit();
    function show() { if (!html) return; box.innerHTML = html; html = ''; box.classList.remove('hdShut'); U.fit(); F.snd('pop'); F.bump(box, 1.08); setTimeout(open, 60); }
    box.onclick = show; setTimeout(function () { if (w.on() && box.isConnected && !busy()) show(); }, WAIT);
  };
  /* 訂正算式以前：減法先劃掉（算錯的自己劃，數字轉錯邊的不用） */
  H.ready = function (w, K, U, q, self) { var box = $('.things', U.q); if (!box || q.t || q.m.op !== '-') return Promise.resolve(); return H.cross(box, { item: '.th', n: q.m.b, K: K, fit: U.fit, auto: self ? 5000 : 0 }); };

  /* ---------- 寫一半，休息一下 ---------- */
  function leak(t, dr) { var s = G1.stripZy(t); return dr.qs.slice(dr.i).some(function (q) { return q.c && s.indexOf(q.c) >= 0; }); } // 等一下還要考的字，不能印在按鈕上
  H.rest = async function (w, K, dr, who) {
    if (dr.brk || dr.i !== 4 || dr.qs.length < 6 || dr.qs[4].p > 0) return; dr.brk = 1; K.save(); K.night(false); G1.stop();
    var s = K.scene('hdRest', K.top('') + '<div class="hdYard"><button type="button" class="hdMe" aria-label="點點我">' + who + '</button><div class="hdFo"></div><i class="hdFg">👆</i></div><div class="hdBt"><button type="button" class="go white hdLt" aria-label="等一下再寫"><b>⏸</b>' + (leak(T.later, dr) ? '' : '<span>' + G1.zy(T.later) + '</span>') + '</button><button type="button" class="go huge hdGo" data-next aria-label="再寫"><b>✏️</b>' + (leak(T.more, dr) ? '' : '<span>' + G1.zy(T.more) + '</span>') + '<b>➜</b></button></div>'),
      bt = $('.hdBt', s), me = $('.hdMe', s), fo = $('.hdFo', s), fg = $('.hdFg', s), n = 0, m, busy = true, b;
    function next() { m = K.foeOf(dr.f + 11 + n); fo.getAnimations && fo.getAnimations().forEach(function (a) { a.cancel(); }); fo.style.cssText = ''; fo.innerHTML = K.foeSvg(m, 'smirk'); return K.anim(fo, [{ transform: 'translateY(110%) scale(.5)' }, { transform: 'translateY(-10%)', offset: 0.7 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); }
    bt.classList.add('off'); setTimeout(function () { bt.classList.remove('off'); }, 900); /* 先看到他出來，按鈕再出現 */
    $('.hdLt', s).onclick = function () { F.snd('page'); K.home(); };
    K.anim(me, [{ transform: 'translateX(-120%)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); next(); F.snd('squeak'); if (!leak(T.half, dr)) b = K.bubble(me, T.half); K.say(T.half, 2400).then(function () { if (b) b.remove(); }); busy = false; fg.classList.add('on');
    me.onclick = async function () { // 點一下打一拳，再點一下跳舞
      if (busy || !w.on()) return; busy = true; fg.classList.remove('on'); if (b) b.remove();
      try { if (n++ % 2 === 0) { root.Mon.mood(fo, 'scared'); await K.hit(w, me.firstElementChild, fo, m, { lv: 1 + n, seed: dr.f + n, run: n }); await w.ms(420); await w(next()); }
        else { F.snd('boing'); [0, 160, 320, 480].forEach(function (d, i) { setTimeout(function () { if (w.on()) F.combo(i * 2 + n); }, d); }); root.Mon.mood(fo, 'happy'); K.anim(fo, [{ transform: 'none' }, { transform: 'rotate(-10deg) translateY(-8%)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], { duration: 760 }); await w(K.anim(me, [{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-14deg)' }, { transform: 'rotate(12deg) scale(1.06,.9)' }, { transform: 'translateY(-22%) rotate(360deg)' }, { transform: 'rotate(360deg) scale(1.1,.86)' }, { transform: 'rotate(360deg)' }], { duration: 820, easing: 'ease-in-out' })); } } catch (e) { return; }
      busy = false;
    };
    await w(new Promise(function (r) { $('.hdGo', s).onclick = function () { F.snd('page'); r(); }; }));
  };
  root.G1Hand = H;
})(window);
