/* =====================================================================
   手感：每一次碰到螢幕都舒服。不加玩法、不多存資料，只管「碰」的那一下
     鉛筆    筆跡有粗細、起筆收筆有尖、紙的紋路會透出來（只有鉛筆和訂正的藍筆；筆盒的其他筆照 pens.js）。畫到格子裡的樣子不同，拿去批改的座標完全沒動
     沙沙聲  跟著筆的快慢走，筆一離開紙就停（要用 fx.js 的 FX.ctx、FX.out）
     擦      點橡皮擦：筆畫從最後一筆往回收、掉橡皮屑；按住橡皮擦：一筆一筆退，放開就停（按鈕在 sheet.js 的 rub）
     寫好    停筆以後，字自己動一下（伸懶腰、抖一抖、跳、歪頭、踮腳），加一個越來越高的音；不管寫對寫錯都一樣
     下一格  寫好以後下一格亮起來，看不到才捲過去。手一碰到螢幕、或自己捲過，馬上不捲。字還沒寫完就停下來想的，等他（app.js 的 half）
     按鈕    按下去凹、有「喀」一聲，放開彈一下；手指滑出按鈕一點點也算按到
     圈      改錯字的句子可以真的用手指圈（圈得歪、沒圈滿都可以）
     讓開    開始寫字，擋在格子上面的泡泡、頭目馬上讓開
   pad.js 會來叫：Pad.prototype.penDown(這一筆)、penMove(這一筆)、penUp(這一筆)
   給自己測試：window.__feel
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = window.FX, P = window.Pad.prototype, D = document, PENCIL = '#33384a';
  function now() { return Date.now(); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }

  /* ---------- 鉛筆 ---------- */
  /* 紙的紋路：每一點不是全有就是全無，疊很多次也不會變深。edge＝邊邊（洞多），core＝中間（洞少） */
  var tex = {};
  function grain(g, d, edge) {
    var k = d + (edge ? 'e' : 'c'); if (tex[k]) return tex[k]; var n = 160, c = D.createElement('canvas'), x, m, i, sd = edge ? 91 : 7; c.width = c.height = n; x = c.getContext('2d'); m = x.createImageData(n, n);
    for (i = 0; i < n * n; i++) { sd = sd + 0x6D2B79F5 | 0; var h = Math.imul(sd ^ sd >>> 15, 1 | sd); h = h + Math.imul(h ^ h >>> 7, 61 | h) ^ h; h = (h ^ h >>> 14) >>> 0; var r = h / 4294967296, v = h % 22; m.data[i * 4] = 45 + v; m.data[i * 4 + 1] = 49 + v; m.data[i * 4 + 2] = 65 + v; m.data[i * 4 + 3] = r < (edge ? 0.36 : 0.045) ? 0 : 255; }
    x.putImageData(m, 0, 0); var p = g.createPattern(c, 'repeat'); if (p.setTransform && window.DOMMatrix) try { p.setTransform(new DOMMatrix([1 / d, 0, 0, 1 / d, 0, 0])); } catch (e) {} return (tex[k] = p);
  }
  function paint(me, edge) { return me.ink === PENCIL ? grain(me.g, me.cv.width / me.w || 1, edge) : me.ink; }
  function press(s, i) { // 寫快細、寫慢粗；存起來再拿出來的（沒有時間）就差不多一樣粗
    var a = s[i - 1], b = s[i]; if (!b[2] || !a[2]) return 1; return clamp(1.24 - dist(a, b) / Math.max(1, b[2] - a[2]) * 0.52, 0.62, 1.24);
  }
  /* 筆畫多的字、紅筆：畫細一點，寫小了才不會糊成一團，自己也看得清楚每一筆 */
  function fine(me) { var c = me.o.k === 'han' && !me.o.lw && me.o.want, n = c && window.HW && HW.std && HW.std[c] ? HW.std[c].length : 0; return me.lw * (n > 15 ? 0.74 : n > 11 ? 0.84 : n > 8 ? 0.93 : 1) * (/^#[c-e]/.test(me.ink) ? 0.8 : 1); }
  function live(me, s, i) { // 正在寫的那一小段：先畫出來跟上手指，提筆的時候再整筆畫漂亮
    var g = me.g, a = s[i - 1], b = s[i], z = s[i - 2] || a; if (i === 1) { s.pw = 0.8; s.pl = 0; } s.pl += dist(a, b); s.pw = s.pw * 0.72 + press(s, i) * 0.28;
    g.strokeStyle = paint(me); g.lineCap = g.lineJoin = 'round'; g.lineWidth = fine(me) * s.pw * clamp(0.5 + s.pl / 14, 0.5, 1); g.beginPath(); g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (i === s.length - 1) g.lineTo(b[0], b[1]); g.stroke();
  }
  /* 整筆：先把線磨平（轉折的地方不磨），再切成很短的一段一段，每一段有自己的粗細 */
  function smooth(s) { return s.map(function (p, i) { var a = s[i - 1], b = s[i + 1]; if (!a || !b) return p; var ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1], c = (ux * vx + uy * vy) / (Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1); return c < 0.55 ? p : [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4, p[2]]; }); }
  function whole(me, s) {
    var g = me.g, lw = fine(me), q = smooth(s), n = q.length, o = [], w = 0.86, i, k, m, L = 0; if (n < 2) return dab(me, s[0]);
    function add(x, y, r) { var l = o[o.length - 1]; if (l) { var d = dist(l, [x, y]); if (d < 1.1) return; L += d; } o.push([x, y, r, L]); }
    add(q[0][0], q[0][1], w); for (i = 1; i < n; i++) { var a = q[i - 1], b = q[i], c = q[i + 1], e = c ? [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2] : b, f = i > 1 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a, w0 = w; w = w * 0.66 + press(s, i) * 0.34; m = Math.max(1, Math.ceil((dist(f, b) + dist(b, e)) / 3)); for (k = 1; k <= m; k++) { var t = k / m, u = 1 - t; add(u * u * f[0] + 2 * u * t * b[0] + t * t * e[0], u * u * f[1] + 2 * u * t * b[1] + t * t * e[1], w0 + (w - w0) * t); } }
    if (o.length < 2) return dab(me, s[0]);
    var z = s[n - 1], y = s[Math.max(0, n - 4)], v = z[2] && y[2] ? dist(y, z) / Math.max(1, z[2] - y[2]) : 0.3, head = Math.min(lw * 1.5, L * 0.3), tail = Math.min(lw * clamp(0.8 + v * 3.4, 0.8, 3.6), L * 0.45), end = clamp(0.72 - v * 0.7, 0.2, 0.72); // 收筆：甩出去的尖，停住的圓
    o.forEach(function (p) { p[2] = p[2] * lw / 2 * Math.min(1, 0.5 + 0.5 * p[3] / head) * Math.min(1, end + (1 - end) * (L - p[3]) / tail); });
    /* 左邊走到底、繞過筆尖、右邊走回來：只有一圈線，慢的平板也很快。轉得很急的地方補一個圓 */
    function fill(r, c) {
      var m = o.length, l = [], rr = [], i, a, b, q, d, x, y, R, px, py, turn = []; for (i = 0; i < m; i++) { a = o[Math.max(0, i - 1)]; b = o[Math.min(m - 1, i + 1)]; q = o[i]; d = dist(a, b) || 1; x = -(b[1] - a[1]) / d; y = (b[0] - a[0]) / d; R = Math.max(0.45, q[2] * r); if (i && x * px + y * py < 0.72) turn.push([q[0], q[1], R], [a[0], a[1], R]); px = x; py = y; l.push([q[0] + x * R, q[1] + y * R]); rr.push([q[0] - x * R, q[1] - y * R]); }
      g.fillStyle = c; g.beginPath(); g.moveTo(l[0][0], l[0][1]); for (i = 1; i < m; i++) g.lineTo(l[i][0], l[i][1]); q = o[m - 1]; a = Math.atan2(l[m - 1][1] - q[1], l[m - 1][0] - q[0]); g.arc(q[0], q[1], Math.max(0.45, q[2] * r), a, a - Math.PI, true); for (i = m - 1; i >= 0; i--) g.lineTo(rr[i][0], rr[i][1]); q = o[0]; a = Math.atan2(rr[0][1] - q[1], rr[0][0] - q[0]); g.arc(q[0], q[1], Math.max(0.45, q[2] * r), a, a - Math.PI, true); g.fill();
      turn.forEach(function (z) { g.beginPath(); g.arc(z[0], z[1], z[2], 0, 7); g.fill(); });
    }
    if (me.ink === PENCIL) { fill(1.16, paint(me, true)); fill(0.94, paint(me)); } else fill(1, me.ink);
  }
  function dab(me, p) { var g = me.g; g.fillStyle = paint(me); g.beginPath(); g.arc(p[0], p[1], fine(me) * 0.5, 0, 7); g.fill(); }
  function soft(me) { return !me.pen; }
  var dot0 = P.dot, seg0 = P.seg, spare = [];
  P.dot = function (p) { if (soft(this)) dab(this, p); else dot0.call(this, p); };
  P.seg = function (s, i) { if (soft(this)) live(this, s, i); else seg0.call(this, s, i); };
  function one(me, s) { if (soft(me)) return whole(me, s); s.w = 0; if (s.length < 2) return dot0.call(me, s[0]); for (var i = 1; i < s.length; i++) seg0.call(me, s, i); }
  P.draw = function () { var me = this; loose(me); if (me.wipe) { cancelAnimationFrame(me.wipe); me.wipe = 0; } me.g.clearRect(0, 0, me.w, me.h); me.S.forEach(function (s) { one(me, s); }); };
  /* 寫之前先拍一張（寫過的筆畫），提筆的時候貼回來，再畫這一筆漂亮的：不用整格重畫 */
  function loose(me) { if (me.snap) { spare.push(me.snap); me.snap = null; } }
  P.penReady = function () {
    var me = this, c, x; if (me.wipe) me.draw(); /* 還在擦的時候就下筆：馬上擦完 */ loose(me); if (!soft(me) || !me.S.length) return;
    c = me.snap = spare.pop() || D.createElement('canvas'); if (c.width !== me.cv.width || c.height !== me.cv.height) { c.width = me.cv.width; c.height = me.cv.height; } x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(me.cv, 0, 0);
  };
  P.penDown = function () { hushAll(this); if (soft(this)) hiss.on(); };
  P.penMove = function (s) { var n = s.length; if (n < 2 || !soft(this)) return; var a = s[Math.max(0, n - 4)], b = s[n - 1]; hiss.go(dist(a, b) / Math.max(6, b[2] - a[2]) * 110 / clamp(Math.min(this.w, this.h), 60, 300)); };
  P.penUp = function (s) {
    var me = this, g = me.g; hiss.off(); if (!soft(me)) return; if (!me.snap && me.S.length > 1) return me.draw();
    var k = me.cv.width / me.w, z = me.lw * 1.4, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; s.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    x0 = Math.max(0, Math.floor((x0 - z) * k)); y0 = Math.max(0, Math.floor((y0 - z) * k)); x1 = Math.min(me.cv.width, Math.ceil((x1 + z) * k)); y1 = Math.min(me.cv.height, Math.ceil((y1 + z) * k)); /* 只換掉這一筆附近的一小塊 */
    if (x1 > x0 && y1 > y0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(x0, y0, x1 - x0, y1 - y0); if (me.snap) g.drawImage(me.snap, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); g.restore(); } whole(me, s); loose(me);
  };

  /* ---------- 沙沙聲 ---------- */
  var hiss = (function () {
    var src = null, bp, gn, stopT = 0, at = 0, off = 0, buf = null;
    function make(a) { var i, c, v = 0; if (!buf) { buf = a.createBuffer(1, a.sampleRate * 1.3 | 0, a.sampleRate); c = buf.getChannelData(0); for (i = 0; i < c.length; i++) { if (i % 90 === 0) v = 0.45 + Math.random() * 0.55; c[i] = (Math.random() * 2 - 1) * v; } } src = a.createBufferSource(); src.buffer = buf; src.loop = true; bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8; bp.frequency.value = 2300; gn = a.createGain(); gn.gain.value = 0; src.connect(bp); bp.connect(gn); gn.connect(F.out()); src.start(); }
    function to(a, v, t) { gn.gain.setTargetAtTime(v, a.currentTime, t); }
    return {
      on: function () { var a = F.ctx && F.ctx(); if (!a) return; try { clearTimeout(stopT); if (!src) make(a); F.noise(0, 0.022, 3300, 1.1, 0.15); at = 0; } catch (e) {} },
      go: function (v) { var a, t = now(); if (!src || t - at < 50) return; a = F.ctx(); if (!a) return; at = t; v = clamp(v, 0, 1.6); try { to(a, v < 0.03 ? 0 : 0.03 + v * 0.115, 0.022); bp.frequency.setTargetAtTime(1700 + v * 1250, a.currentTime, 0.03); } catch (e) {} },
      off: function () { var a; if (!src) return; off = now(); a = F.ctx(); try { if (a) to(a, 0, 0.018); } catch (e) {} clearTimeout(stopT); stopT = setTimeout(function () { try { src.stop(); src.disconnect(); } catch (e) {} src = null; }, 700); }, // 不寫了就關掉，不耗電
      just: function () { return src && now() - off < 90; }
    };
  })();
  var snd = F.snd; F.snd = function (k) { if (k === 'write' && hiss.just()) return; return snd.apply(this, arguments); }; // 已經有沙沙聲了，提筆就不再多一聲

  /* ---------- 擦 ---------- */
  var rubAt = 0; D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.rub, .clr, [data-z="c"], [data-z="u"]')) rubAt = now(); }, true);
  function at(me, p) { var r = me.cv.getBoundingClientRect(); return [r.left + p[0] * r.width / me.w, r.top + p[1] * r.height / me.h]; }
  function crumbs(me, p, n) { if (F.calm || !p) return; var a = at(me, p); F.burst(a[0], a[1], { n: n, size: 5, spread: 26, up: 6, ms: 460, colors: ['#8f8a94', '#c9b3b0', '#f0a9a0'] }); }
  /* 這幾筆從最後一筆的尾巴往回收 */
  function pull(me, l, ms, noodle) {
    if (F.calm || !me.cv.isConnected || !l.length) return; var keep = me.S, len = l.map(function (s) { return s.length; }), sum = len.reduce(function (a, b) { return a + b; }, 0), t0 = performance.now(), next = 0; loose(me);
    function step(t) {
      if (me.S !== keep && me.S.length || !me.cv.isConnected) { me.wipe = 0; me.draw(); return; } var k = clamp((t - t0) / ms, 0, 1), left = Math.ceil(sum * (1 - k * k * (3 - 2 * k))), i, m; me.wipe = 0; me.g.clearRect(0, 0, me.w, me.h); me.S.forEach(function (s) { one(me, s); });
      if (!left) return; for (i = 0; i < l.length && left > 0; i++) { m = Math.min(len[i], left); left -= m; if (m < len[i] || left <= 0) { if (t > next) { next = t + 55; crumbs(me, l[i][m - 1], 2); } } if (m > 1) { var part = l[i].slice(0, m); if (noodle) part = part.map(function (p, j) { var w = Math.sin(j * 0.9 - k * 16) * me.lw * 1.7 * Math.min(1, k * 4) * Math.min(1, (m - j) / 5); return [p[0] + w, p[1] + w * 0.8]; }); /* 退一筆像吸麵條 */ one(me, part); } }
      me.wipe = requestAnimationFrame(step);
    }
    me.wipe = requestAnimationFrame(step); F.noise(0, Math.min(0.34, ms / 1000), 900, 0.7, 0.24); F.noise(0.07, Math.min(0.2, ms / 1000), 1300, 0.7, 0.16);
  }
  var clear0 = P.clear, undo0 = P.undo;
  P.clear = function () { var me = this, l = me.S; clear0.call(me); if (now() - rubAt > 60 || !l.length) return; pull(me, l, Math.min(330, 150 + l.length * 22)); if (me.q && G.sh && me.q.pads) { clearTimeout(litT); litT = setTimeout(function () { if (me.empty()) light(me.q, me.q.pads.indexOf(me), false); }, 420); } };
  D.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('.rub'); if (b) $$(':scope > .peek', b.parentNode).forEach(function (x) { x.remove(); }); }, true); // 要擦了，眼睛先閉上
  P.undo = function (slow) { var s = this.S[this.S.length - 1]; undo0.call(this); if (s && (slow || now() - rubAt < 60)) pull(this, [s], slow ? 330 : 150, slow); };

  /* ---------- 寫好一格：字自己動一下（不管寫對寫錯都一樣，跟對錯沒有關係） ---------- */
  var MOVE = [
    [{ transform: 'none' }, { transform: 'scale(1.07,.9)', offset: 0.22 }, { transform: 'scale(.93,1.13)', offset: 0.52 }, { transform: 'scale(1.03,.98)', offset: 0.78 }, { transform: 'none' }], // 伸懶腰
    [{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: 0.18 }, { transform: 'rotate(5deg)', offset: 0.4 }, { transform: 'rotate(-3deg)', offset: 0.62 }, { transform: 'rotate(1.5deg)', offset: 0.82 }, { transform: 'none' }], // 抖一抖
    [{ transform: 'none' }, { transform: 'scale(1.08,.86)', offset: 0.24 }, { transform: 'translateY(-9%) scale(.95,1.08)', offset: 0.52 }, { transform: 'scale(1.06,.93)', offset: 0.78 }, { transform: 'none' }], // 跳
    [{ transform: 'none' }, { transform: 'rotate(8deg) scale(1.03)', offset: 0.35 }, { transform: 'rotate(8deg) scale(1.03)', offset: 0.62 }, { transform: 'none' }], // 歪頭看你
    [{ transform: 'none' }, { transform: 'translateX(-4%) scale(.97,1.05)', offset: 0.25 }, { transform: 'translateX(4%) scale(.97,1.05)', offset: 0.55 }, { transform: 'none' }] // 踮腳左右看
  ], nth = 0, SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  G.stretch = function (boxes) { /* 字動一下，等他開始寫下一格才動 */ var m = MOVE[nth++ % MOVE.length]; boxes.forEach(function (b) { if (!b || !b.isConnected) return; $$(':scope > canvas.pad, :scope > .peek', b).forEach(function (e) { e.style.transformOrigin = '50% 88%'; if (!F.calm) e.animate(m, { duration: 460, easing: 'cubic-bezier(.3,.1,.3,1)' }); }); }); };
  function wake() {
    var n = Math.min(SC.length - 1, G.sh ? done().length - 1 : 0), f = 392 * Math.pow(2, SC[Math.max(0, n)] / 12); F.tone(f, 0.03, 0.2, 'triangle', 0.05); F.tone(f * 2, 0.06, 0.16, 'sine', 0.022); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  }
  function all() { return G.sh ? G.sh.part || G.sh.q : []; }
  function done() { return all().filter(function (q) { return G.sh.done(q); }); }

  /* ---------- 下一格 ---------- */
  var lit = null, litT = 0, busyAt = 0, wheelAt = 0, down = {}, roll = 0;
  function dark() { clearTimeout(litT); if (lit) lit.classList.remove('flNext'); lit = null; }
  function nextOf(q, i) { // 這一題還沒寫的格子 → 後面的題目 → 前面跳過的
    var l = [], at = 0; all().forEach(function (x) { x.pads.forEach(function (p, n) { if (x === q && n === i) at = l.length; l.push([x, p]); }); }); l = l.slice(at).concat(l.slice(0, at)); return l.filter(function (x) { return x[1].empty() && !x[1].locked || x[1].empty() && G.sh.zoom; })[0];
  }
  function light(q, i, go) {
    dark(); if (!G.sh || G.sh.locked || G.phase !== 'write' || D.querySelector('.pnBg, .prk, .bigcv, .penBg')) return; var n = q ? nextOf(q, i) : all().length ? nextOf(all()[0], 0) : null; if (!n || !n[1].el.getClientRects().length) return; lit = n[1].el; lit.classList.add('flNext'); if (go) reach(n[0].el, lit, q && q.sec !== n[0].sec ? n : null);
  }
  function idle() { return !Object.keys(down).length && now() - busyAt > 200 && now() - wheelAt > 2500; }
  function reach(qe, b, far) { // 看得到、手也順就不要動；要捲也只捲一點點。far＝下一大題，不要自己跳過去，字怪在邊邊揮手（nib.js）
    if (!far && !idle()) return; var h = G.$('.foot'), bot = innerHeight - (h ? h.offsetHeight : 90) - 46, r = b.getBoundingClientRect(), t = qe.getBoundingClientRect(), top = Math.min(r.top, Math.max(t.top, r.top - 160)); if (top > 84 && r.bottom < bot) return; if (far && window.Nib) return Nib.wave(far, function () { wheelAt = busyAt = 0; down = {}; reach(qe, b); });
    var to = clamp(scrollY + r.top + r.height / 2 - innerHeight * (r.top > 84 ? 0.62 : 0.42) /* 往下只捲到剛好，剛寫的字還看得到 */, 0, D.documentElement.scrollHeight - innerHeight), from = scrollY, t0 = performance.now(), ms = F.calm ? 1 : clamp(Math.abs(to - from) * 2.6, 600, 1300) /* 慢慢捲 */; if (Math.abs(to - from) < 8) return; cancelAnimationFrame(roll);
    (function f(t) { if (!roll && t !== t0) return; var k = clamp((t - t0) / ms, 0, 1); scrollTo(0, from + (to - from) * (1 - Math.pow(1 - k, 3))); roll = k < 1 ? requestAnimationFrame(f) : 0; })(t0);
  }
  function halt() { if (roll) cancelAnimationFrame(roll); roll = 0; }
  D.addEventListener('pointerdown', function (e) { halt(); down[e.pointerId] = 1; busyAt = now(); if (lit) { var c = e.target.classList && e.target.classList.contains('pad'); if (c) dark(); } }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { D.addEventListener(n, function (e) { delete down[e.pointerId]; busyAt = now(); }, true); });
  ['wheel', 'touchmove'].forEach(function (n) { D.addEventListener(n, function (e) { if (!(e.target.classList && e.target.classList.contains('pad'))) { wheelAt = now(); halt(); } }, { passive: true, capture: true }); });
  D.addEventListener('visibilitychange', function () { down = {}; });
  /* 寫到第 6 格：隊長說甩一甩手（一張一次，兩秒就收，不理他也可以） */
  G.on('wrote', function () {
    var c = G.cur, n = 0; if (!c || c.flRest || !G.sh || G.sh.locked) return; G.sh.q.forEach(function (q) { q.pads.forEach(function (p) { if (!p.empty()) n++; }); }); if (n < 6 || G.sh.blank().length < 2) return; c.flRest = 1;
    setTimeout(function () { var f = D.querySelector('.fcap'); if (G.cur !== c || G.phase !== 'write' || !f || !G.cheer) return; G.cheer('甩一甩手，再寫！', ['wave', 'happy']); if (!F.calm) F.shake(f, 7); }, 1300);
  });
  G.on('wrote', function (x) { wake(); var wee = window.Nib && Nib.small(x.q, x.i, x.p); /* 太小要提醒的，先不捲 */ if (x.q.zb) { $$('.zoomer .go').forEach(function (b) { b.classList.add('flGo'); }); return; } clearTimeout(litT); litT = setTimeout(function () { light(x.q, x.i, !wee); if (wee) litT = setTimeout(function () { light(x.q, x.i, true); }, 4600); }, x.p.o.k === 'num' ? 1900 : x.p.o.k === 'zy' ? 1300 : 720); }); /* 停筆 1.5 秒以後才亮下一格 */ /* 答案常常要算一位寫一位、注音常常停下來想聲調：多等一下再帶去下一格 */
  G.on('write', function () { nth = 0; dark(); (function wait(n) { litT = setTimeout(function () { if (G.phase !== 'write') return; if (D.querySelector('.prk, .bigcv, .pnBg')) return n < 200 ? wait(n + 1) : null; if (!lit) light(null, 0, false); }, 500); })(0); });
  function wr(on) { D.documentElement.classList.toggle('flW', on); } G.on('write', function () { wr(true); }); G.on('grade', function () { wr(false); dark(); }); G.on('home', function () { wr(false); dark(); });

  /* ---------- 讓開：開始寫字，擋到這一格的東西馬上走開 ---------- */
  function hushAll(me) {
    var r = null; $$('body > .bub, body > .nosy').forEach(function (b) { r = r || me.cv.getBoundingClientRect(); var z = b.getBoundingClientRect(); if (z.right < r.left - 30 || z.left > r.right + 30 || z.bottom < r.top - 30 || z.top > r.bottom + 30) return; b.classList.add('bye', 'flBye'); });
  }

  /* ---------- 按鈕 ---------- */
  var BTN = 'button, .btn, .bar a', hold = null;
  D.addEventListener('pointerdown', function (e) {
    if ((e.button || 0) > 0 || !e.target.closest) return; var b = e.target.closest(BTN); if (!b || b.disabled) return; hold = { b: b, x: e.clientX, y: e.clientY, id: e.pointerId, t: now(), hit: 0 }; b.classList.add('flDn'); F.tone(190, 0, 0.045, 'triangle', 0.075, 120); F.noise(0, 0.016, 2500, 1.2, 0.09);
  }, true);
  function free(e) {
    if (!hold || e.pointerId !== hold.id) return; var h = hold, b = h.b; hold = null; b.classList.remove('flDn'); if (e.type === 'pointercancel') return;
    if (!F.calm && b.isConnected) b.animate([{ scale: '.955' }, { scale: '1.035', offset: 0.45 }, { scale: '.992', offset: 0.75 }, { scale: '1' }], { duration: 240, easing: 'ease-out' });
    /* 手指按著滑出去一點點（26px 以內），瀏覽器不會當成按到：幫他補按 */
    if (!b.matches('.btn, .btns button, .zBtn button, .sub, .plank button, .gc') || Math.abs(e.clientX - h.x) + Math.abs(e.clientY - h.y) > 42 || now() - h.t > 1200) return; late = h; setTimeout(function () { if (late === h && !h.hit && b.isConnected && !b.disabled && b.getClientRects().length) b.click(); }, 70);
  }
  var late = null; D.addEventListener('click', function (e) { if (late) late.hit = 1; }, true); D.addEventListener('pointerup', free, true); D.addEventListener('pointercancel', free, true);

  /* ---------- 改錯字：用手指圈也可以 ---------- */
  var ring = null;
  D.addEventListener('pointerdown', function (e) { var q = G.phase === 'write' && e.target.closest && !e.target.closest('.box, .rub, .stStk') && e.target.closest('.sheet .q'); if (!q || !q.querySelector('.gc') || G.sh.locked) return; ring = { q: q, id: e.pointerId, l: [[e.clientX, e.clientY]], g: e.target.closest('.gc') }; }, true);
  D.addEventListener('pointermove', function (e) {
    if (!ring || e.pointerId !== ring.id) return; var a = ring.l[0], z = ring.l[ring.l.length - 1]; if (ring.sc) { ring.vy = ring.vy * 0.5 + (e.clientY - ring.y) / Math.max(4, now() - ring.t) * 0.5; ring.t = now(); scrollBy(0, ring.y - e.clientY); ring.y = e.clientY; return; }
    ring.l.push([e.clientX, e.clientY]); if (e.pointerType === 'touch' && Math.abs(e.clientY - a[1]) > 84 && Math.max.apply(null, ring.l.map(function (p) { return Math.abs(p[0] - a[0]); })) < 26) { ring.sc = 1; ring.y = z[1]; ring.t = now(); ring.vy = 0; wheelAt = now(); if (ring.v) ring.v.remove(); return; } /* 一直往上或往下：是要捲考卷，不是在圈 */ if (!ring.v) { if (Math.abs(e.clientX - a[0]) + Math.abs(e.clientY - a[1]) < 14) return; ring.v = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.v.setAttribute('class', 'flRing'); ring.v.innerHTML = '<path/>'; D.body.appendChild(ring.v); if (hold) { hold.b.classList.remove('flDn'); hold = null; } }
    ring.v.firstChild.setAttribute('d', 'M' + ring.l.map(function (p) { return p[0].toFixed(0) + ' ' + p[1].toFixed(0); }).join('L')); if (ring.l.length % 6 === 0) snd.call(F, 'write');
  }, { passive: true, capture: true });
  function circle(e) {
    var r = ring; if (!r || e.pointerId !== r.id) return; ring = null; if (r.sc) { var v = r.vy * 16; (function g() { if (Math.abs(v) < 0.6 || Object.keys(down).length) return; scrollBy(0, -v); v *= 0.94; requestAnimationFrame(g); })(); return; } if (!r.v) return; r.v.classList.add('bye'); setTimeout(function () { r.v.remove(); }, 240); if (e.type === 'pointercancel') return; var g = pickBy(r.l, $$('.gc', r.q)); if (!g) { F.snd('boing'); $$('.gc', r.q).slice(0, 14).forEach(function (x, i) { if (!F.calm) x.animate([{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], { duration: 240, delay: i * 22 }); }); return; }
    if (r.g === g && Math.max.apply(null, r.l.map(function (p) { return dist(p, r.l[0]); })) < 16) return; /* 只是點一下，本來就會按到 */ late = null; eat = now(); if (!g.querySelector('.ring')) g.click();
  }
  var eat = 0; D.addEventListener('click', function (e) { if (e.isTrusted && now() - eat < 150 && e.target.closest && e.target.closest('.gc')) { e.stopPropagation(); e.preventDefault(); } }, true); /* 圈完瀏覽器又送來一次「按」，會把剛圈好的拿掉 */
  /* 圈到誰：蓋到最多的那個字；一樣多就選離中間最近的 */
  function pickBy(l, gs) {
    var xs = l.map(function (p) { return p[0]; }), ys = l.map(function (p) { return p[1]; }), a = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)], cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2, best = null, bv = -1e9;
    gs.forEach(function (g) { var r = g.getBoundingClientRect(), d = Math.sqrt(Math.pow(r.left + r.width / 2 - cx, 2) + Math.pow(r.top + r.height / 2 - cy, 2)); if (d > Math.max(r.width, r.height) * 1.15) return; if (-d > bv) { bv = -d; best = g; } }); return best;
  }
  D.addEventListener('pointerup', circle, true); D.addEventListener('pointercancel', circle, true);
  window.__feel = { pickBy: pickBy, light: light, lit: function () { return lit; } };
})();
