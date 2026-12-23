/* =====================================================================
   可以寫字的格子（一個格子一張畫布）
     var p = Pad.make(格子元素, { ink:'#23262f', onStart, onStroke, onIdle, idle:700 });
     p.strokes()     拿去批改的筆畫（0~100 的座標，長邊是 100）
     p.check('戶')   批改這一格（看 HW.check）
     p.clear() p.undo() p.lock(true) p.empty() p.count()
     p.later(700)    等一下再擦掉；他等不及先寫了，就馬上擦掉舊的、留住新的
     p.save()        存成短短的字串（一個字大約 100 個字元），p.load(字串) 再畫回來
     Pad.svg(字串或筆畫, { size, color, width, cls })  把孩子的筆跡變成 SVG（可以放大、上色、做動畫）
   手掌誤觸：看到觸控筆以後，手指碰到就不理（手掌比筆尖先碰到的那一下也會拿掉）；兩個地方同時碰，只認先碰到的；可是先碰到的那個沒有動、後來的比較小或比較上面，先碰到的就是手掌，換成後來的這個；用手指寫時，比平常大很多的一片（手掌）不算。
     Pad.seen.touch / Pad.seen.pen   這次打開以後，看過手指／觸控筆（Sheet.make 用來決定格子要不要放大）
   ===================================================================== */
(function (root) {
  'use strict';
  var penAt = 0, live = [], tip = { n: 0, avg: 0 };
  Pad.seen = {}; root.addEventListener('pointerdown', function (e) { if (e.pointerType) Pad.seen[e.pointerType] = 1; }, true);
  function palm(e) { // 先記住這台平板上「手指碰到」平常有多大，之後大很多的就是手掌
    if (e.pointerType !== 'touch') return false; var z = Math.max(e.width || 0, e.height || 0); if (tip.n >= 4 && z > 56 && z > tip.avg * 2.2) return true; tip.avg = (tip.avg * tip.n + z) / (tip.n + 1); if (tip.n < 40) tip.n++; return false;
  }
  function now() { return +new Date(); }
  function Pad(el, o) {
    o = o || {}; var me = this; me.el = el; me.o = o; me.S = []; me.locked = false; me.ink = o.ink || '#33384a'; me.pen = o.pen && o.pen !== 'p' ? o.pen : ''; // pen：筆盒裡的筆（pens.js），空的就是鉛筆
    var cv = me.cv = document.createElement('canvas'); cv.className = 'pad'; cv.setAttribute('aria-label', o.label || '寫字的格子');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(cv); me.g = cv.getContext('2d'); me.fit();
    var cur = null, id = null, timer = null, seen = 0 /* 上一次有動靜 */, hand = [0, 0, 0] /* 先碰到的在哪裡、多大 */;
    /* 用手指寫：手掌先碰到、還沒動，手指才下來 → 拿掉手掌那一下，改認手指（回傳 true）。手指本來就在寫，手掌後來才放下去的不理 */
    function swap(e) {
      if (e.pointerType !== 'touch' || !cur.touch || e.pointerId === id) return false; var a = cur[0], z = Math.max(e.width || 0, e.height || 0), go = cur.some(function (p) { return Math.abs(p[0] - a[0]) + Math.abs(p[1] - a[1]) > 12; }), size = hand[2] > 3 && z > 3 ? hand[2] / z : 1; if (go || !(size > 1.5 || size > 0.67 && e.clientY < hand[1] - 14)) return false;
      me.S = me.S.filter(function (s) { return s !== cur; }); cur = null; id = null; if (me.snap) me.snap = null; me.draw(); return true;
    }
    function far(p) { return !o.over && (p[0] < me.w * -0.06 || p[0] > me.w * 1.06 || p[1] < me.h * -0.06 || p[1] > me.h * 1.06); } // 手滑出格子：外面那一段不算（over: true 的例外，像拜師的打勾可以畫到外面）
    var rc = null, rt = 0; function rect() { var t = now(); if (!rc || t - rt > 200) { rc = cv.getBoundingClientRect(); rt = t; } return rc; } /* 寫一筆的時候格子不會動：每 0.2 秒量一次就好，慢的平板才跟得上 */
    function at(e) { var r = rect(); if (o.turn) return [(r.right - e.clientX) / r.width * me.w, (r.bottom - e.clientY) / r.height * me.h, now()]; /* 坐對面的那一半轉了 180 度 */ return [(e.clientX - r.left) / r.width * me.w, (e.clientY - r.top) / r.height * me.h, now()]; }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen' && !me.locked) { if (now() - penAt > 8000) live.forEach(function (p) { p.palmOff(); }); penAt = now(); } // 手掌常常比筆尖先碰到：剛剛那一下拿掉
      if (cur && now() - seen > 1500) up({ pointerId: id }); // 提筆的事件沒有收到（切走、手滑出去）：先收掉，不然後面都寫不進去
      if (me.locked || cur && !swap(e) || (e.button || 0) > 0) return;
      if (e.pointerType === 'touch' && now() - penAt < 8000 || palm(e)) return; // 用筆的時候，手掌碰到不算
      e.preventDefault(); id = e.pointerId; seen = now(); hand = [e.clientX, e.clientY, Math.max(e.width || 0, e.height || 0)]; try { cv.setPointerCapture(id); } catch (x) {}
      clearTimeout(timer); if (me.lt) me.lt[1](true); rc = null; cur = [at(e)]; cur.touch = e.pointerType === 'touch'; if (!me.S.length && !o.ink && !o.pen && root.Pens) { me.pen = root.Pens.cur(); if (me.pen === 'p') me.pen = ''; } if (!me.S.length && o.onStart) o.onStart(me); if (me.penReady) me.penReady(); /* 下筆以前先拍一張（feel.js） */ me.S.push(cur); me.dot(cur[0]); if (me.penDown) me.penDown(cur); if (me.pen) root.Pens.down(me, cur);
      if (o.onDown) o.onDown(me, cur);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur || e.pointerId !== id) return; seen = now(); if (e.pointerType === 'pen') penAt = now();
      var l = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!l.length) l = [e];
      l.forEach(function (x) { var p = at(x), q = cur[cur.length - 1]; if (far(p) || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1.2) return; cur.push(p); me.seg(cur, cur.length - 1); }); if (me.pen) root.Pens.move(me, cur); if (me.penMove) me.penMove(cur); /* 沙沙聲跟著快慢 */
      if (o.onMove) o.onMove(me, cur);
    });
    function up(e) {
      if (!cur || e.pointerId !== id) return; var st = cur; cur = null; id = null; if (me.penUp) me.penUp(st); /* 收筆 */ if (me.pen && root.Pens.up(me, st)) root.Pens.quiet(); // 有自己聲音的筆，就不放鉛筆聲
      if (o.onStroke) o.onStroke(me, me.S.length - 1, st);
      clearTimeout(timer); if (o.onIdle) timer = setTimeout(function () { if (!cur && me.S.length) { if (me.pen) root.Pens.idle(me); o.onIdle(me); } }, o.idle || 700);
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    me.palmOff = function () { // 把 1.5 秒內用手碰出來的筆畫拿掉（那是手掌，不是字）
      var t = now(), n = me.S.length; if (cur && cur.touch) { cur = null; id = null; } me.S = me.S.filter(function (s) { return !(s.touch && t - s[0][2] < 1500); });
      if (me.S.length !== n) { me.draw(); if (!me.S.length) { clearTimeout(timer); if (o.onClear) o.onClear(me); } }
    };
    live.push(me);
  }
  var P = Pad.prototype;
  P.fit = function () { // 轉向或改大小以後，重新對齊
    if (this.w && !this.el.getClientRects().length) return; /* 在考卷的另一面，看不到的時候不要重算 */ var r = this.el.getBoundingClientRect(), w = Math.max(10, r.width), h = Math.max(10, r.height), d = Math.min(3, root.devicePixelRatio || 1), W = this.w, H = this.h;
    if (W && (Math.abs(W - w) > 1 || Math.abs(H - h) > 1)) this.S.forEach(function (s) { s.forEach(function (p) { p[0] = p[0] / W * w; p[1] = p[1] / H * h; }); });
    this.w = w; this.h = h; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.g.setTransform(d, 0, 0, d, 0, 0); this.lw = this.o.lw || Math.max(2.6, Math.min(8, Math.min(w, h) * (this.o.big ? 0.03 : 0.036))); this.draw();
  };
  function width(me, s, i) { // 寫快細、寫慢粗，像鉛筆
    var a = s[i - 1], b = s[i], dt = Math.max(1, (b[2] || 0) - (a[2] || 0)), v = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])) / dt;
    var k = b[2] ? Math.max(0.72, 1.18 - v * 0.42) : 1, pw = s.w || me.lw; s.w = pw * 0.7 + me.lw * k * 0.3; return s.w;
  }
  P.dot = function (p) { var g = this.g; if (this.pen && root.Pens) return root.Pens.dot(g, this, p); g.fillStyle = this.ink; g.beginPath(); g.arc(p[0], p[1], this.lw * 0.5, 0, 7); g.fill(); };
  P.seg = function (s, i) {
    if (this.pen && root.Pens) return root.Pens.seg(this.g, this, s, i);
    var g = this.g, a = s[i - 1], b = s[i], z = s[i - 2] || a; g.strokeStyle = this.ink; g.lineWidth = width(this, s, i); g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.stroke();
    if (i === s.length - 1) { g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.lineTo(b[0], b[1]); g.stroke(); }
  };
  P.draw = function () { var me = this; me.g.clearRect(0, 0, me.w, me.h); me.S.forEach(function (s) { s.w = 0; if (s.length < 2) return me.dot(s[0]); for (var i = 1; i < s.length; i++) me.seg(s, i); }); };
  P.clear = function () { this.S = []; this.draw(); if (this.o.onClear) this.o.onClear(this); };
  /* 等一下再擦掉（先讓他看一眼剛剛寫的）。等的時候又動筆了：馬上擦掉舊的，新寫的留著。ok() 不成立就不擦；then(true)＝是他自己又動筆 */
  P.later = function (ms, ok, then) { var me = this; clearTimeout((me.lt || [])[0]); function go(pen) { if (!me.lt) return; clearTimeout(me.lt[0]); me.lt = null; if (ok && !ok()) return; if (!me.locked) me.clear(); if (then) then(pen); } me.lt = [setTimeout(function () { go(false); }, ms), go]; };
  P.undo = function () { this.S.pop(); this.draw(); if (!this.S.length && this.o.onClear) this.o.onClear(this); };
  P.lock = function (on) { this.locked = on !== false; this.cv.style.cursor = this.locked ? 'default' : 'crosshair'; this.cv.style.touchAction = this.locked ? 'auto' : 'none'; };
  P.setInk = function (c) { this.ink = c; this.draw(); };
  P.empty = function () { return !this.S.length; };
  P.count = function () { return this.S.length; };
  P.strokes = function () { var k = 100 / Math.max(this.w, this.h); return this.S.map(function (s) { return s.map(function (p) { return [p[0] * k, p[1] * k]; }); }); };
  P.check = function (want, opt) { return root.HW.check(this.strokes(), want, opt); };
  P.save = function (fine) { var t = Pad.pack(this.strokes(), fine || this.o.work); return t && this.pen ? '!' + this.pen + t : t; }; // fine＝細的存法（還要拿來批改的）
  P.load = function (str) { if (!this.o.ink) this.pen = String(str || '')[0] === '!' && root.Pens ? root.Pens.split(str).pen : ''; var k = Math.max(this.w, this.h) / 100; this.S = Pad.unpack(str).map(function (s) { return s.map(function (p) { return [p[0] * k, p[1] * k]; }); }); this.draw(); };
  P.off = function () { var i = live.indexOf(this); if (i >= 0) live.splice(i, 1); if (this.cv.parentNode) this.cv.parentNode.removeChild(this.cv); };

  function simp(p, e) {
    if (p.length < 3) return p; var a = p[0], b = p[p.length - 1], L = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])), m = 0, k = 0, i, d;
    for (i = 1; i < p.length - 1; i++) { d = L < 0.01 ? Math.sqrt((p[i][0] - a[0]) * (p[i][0] - a[0]) + (p[i][1] - a[1]) * (p[i][1] - a[1])) : Math.abs((b[1] - a[1]) * p[i][0] - (b[0] - a[0]) * p[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > m) { m = d; k = i; } }
    return m > e ? simp(p.slice(0, k + 1), e).slice(0, -1).concat(simp(p.slice(k), e)) : [a, b];
  }
  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  /* 計算區很寬，用細一點的格式存（開頭是 ~，一個座標兩個字），不然存起來再拿出來字會破掉 */
  function two(v) { v = Math.max(0, Math.min(4095, Math.round(v * 40.95))); return A[v >> 6] + A[v & 63]; }
  Pad.pack = function (st, fine) { if (fine) return st.length ? '~' + st.map(function (s) { return simp(s, 0.1).map(function (p) { return two(p[0]) + two(p[1]); }).join(''); }).join('.') : ''; return st.map(function (s) { return simp(s, 0.9).map(function (p) { return A[Math.max(0, Math.min(63, Math.round(p[0] * 0.63)))] + A[Math.max(0, Math.min(63, Math.round(p[1] * 0.63)))]; }).join(''); }).join('.'); };
  Pad.unpack = function (t) { t = String(t || ''); if (t[0] === '!') t = t.slice(2); // 筆的代號先拿掉
    if (t[0] === '~') return t.slice(1).split('.').filter(Boolean).map(function (s) { var o = []; for (var i = 0; i + 3 < s.length; i += 4) o.push([(A.indexOf(s[i]) * 64 + A.indexOf(s[i + 1])) / 40.95, (A.indexOf(s[i + 2]) * 64 + A.indexOf(s[i + 3])) / 40.95]); return o; }); return t.split('.').filter(Boolean).map(function (s) { var o = []; for (var i = 0; i + 1 < s.length; i += 2) o.push([A.indexOf(s[i]) / 0.63, A.indexOf(s[i + 1]) / 0.63]); return o; }); };
  // 平滑的 SVG 路徑
  Pad.path = function (s) { if (s.length < 2) return 'M' + s[0][0].toFixed(1) + ' ' + s[0][1].toFixed(1) + 'l.1 .1'; var d = 'M' + s[0][0].toFixed(1) + ' ' + s[0][1].toFixed(1); for (var i = 1; i < s.length - 1; i++) d += 'Q' + s[i][0].toFixed(1) + ' ' + s[i][1].toFixed(1) + ' ' + ((s[i][0] + s[i + 1][0]) / 2).toFixed(1) + ' ' + ((s[i][1] + s[i + 1][1]) / 2).toFixed(1); var z = s[s.length - 1]; return d + 'L' + z[0].toFixed(1) + ' ' + z[1].toFixed(1); };
  Pad.svg = function (st, o) {
    o = o || {}; var pen = !o.color && typeof st === 'string' && st[0] === '!' && root.Pens ? root.Pens.split(st).pen : ''; if (typeof st === 'string') st = Pad.unpack(st); if (!st.length) return '';
    var b = root.HW ? root.HW.bbox(st) : [0, 0, 100, 100], pad = o.pad == null ? 8 : o.pad, w = b[2] - b[0] + pad * 2, h = b[3] - b[1] + pad * 2, m = o.box ? null : Math.max(w, h, 20), vb = o.box ? '0 0 ' + (o.box[0] || 100) + ' ' + (o.box[1] || 100) : (b[0] - pad - (m - w) / 2).toFixed(1) + ' ' + (b[1] - pad - (m - h) / 2).toFixed(1) + ' ' + m.toFixed(1) + ' ' + m.toFixed(1);
    return '<svg class="' + (o.cls || 'ink') + '" viewBox="' + vb + '"' + (o.size ? ' width="' + o.size + '" height="' + o.size + '"' : '') + ' aria-hidden="true"><g fill="none" stroke="' + (o.color || 'currentColor') + '" stroke-width="' + (o.width || 5) + '" stroke-linecap="round" stroke-linejoin="round">' + (pen ? root.Pens.paths(pen, st, o.width || 5) : st.map(function (s, i) { return '<path data-i="' + i + '" d="' + Pad.path(s) + '"/>'; }).join('')) + '</g></svg>';
  };
  Pad.make = function (el, o) { return new Pad(el, o); };
  Pad.list = function () { return live.filter(function (p) { return p.cv.isConnected; }); }; // 現在畫面上所有的格子
  Pad.refit = function () { live.forEach(function (p) { if (p.cv.isConnected) p.fit(); }); };
  var rt; root.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(Pad.refit, 120); });
  root.Pad = Pad;
})(window);
