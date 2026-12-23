/* =====================================================================
   筆盒：不同的筆，筆跡和聲音都不一樣（接在 pad.js、fx.js、paper.js 後面）
     Pens.LIST            全部的筆 { id, n 名字, need 寫對幾個不同的字（題）才拿到, say 一句話 }
     Pens.cur()           現在用哪一枝（id）；Pens.pick(id) 換筆
     Pens.count()         寫對過幾個不同的字（題）；Pens.next() 下一枝筆 { p, left 還差幾個 }
     Pens.button(el)      在 el 裡放一個筆盒按鈕（按下去打開筆盒）
     Pens.news()          剛剛拿到、還沒看過的筆（[]）；Pens.reveal(p) → Promise  打開新筆的畫面，可以試寫
     Pens.icon(id)        筆的圖（SVG 字串）　Pens.hue(id) 這枝筆的顏色（合體巨人、筆盒用）
     Pens.fill(id, 0～1)  還沒拿到的筆：剪影，從下面慢慢長出顏色　Pens.hint(p) 名字先露一個字（剩 3 個以內就全部說）
     換筆的時候 document 會收到 'penpick' 事件
     Pens.one(筆, 一筆, 第幾筆, 粗細)、Pens.paths(筆, 筆畫, 粗細)   → SVG 的 <path>；Pens.split(存起來的字串) → { pen, t }；Pens.color(筆) 主色
   拿到筆的規則是固定的：寫對的「不同的字（題）」越多，筆越多；不抽獎、不會不見。
   筆跡存起來的時候，最前面多一個「!筆的代號」，之後畫出來（圖鑑、活起來的字）就是那枝筆的樣子。
   訂正用的藍筆、紅筆不會變（Pad 有指定 ink 的時候不套用）。
   存在 paperV1 的 pens：{ cur, ok: { 題號: 1 }, seen: [看過的筆] }
   ===================================================================== */
(function (root) {
  'use strict';
  var N = {}, D = document, store = function () { var d = Sheet.store.load(), k; if (!d.pens) { d.pens = { cur: 'p', ok: {}, seen: ['p'] }; var c = root.SRS.load().cards; for (k in d.ink) if (c[k] && c[k].b > 1) d.pens.ok[k] = 1; } return d.pens; } /* 第一次有筆盒：以前寫對的也算 */, save = function () { Sheet.store.save(); };
  var LIST = N.LIST = [
    { id: 'p', n: '鉛筆', need: 0, say: '沙沙沙，最像考試。' },
    { id: 'b', n: '毛筆', need: 6, say: '寫慢會粗，寫快會細。' },
    { id: 'm', n: '音樂筆', need: 16, say: '一筆一個音，每個字都有自己的歌。' },
    { id: 'n', n: '霓虹筆', need: 32, say: '會發光。' },
    { id: 'c', n: '粉筆', need: 52, say: '像在黑板上寫字。' },
    { id: 'r', n: '彩虹筆', need: 76, say: '寫到哪裡，顏色跑到哪裡。' },
    { id: 'f', n: '火焰筆', need: 104, say: '寫越快，火越大。' },
    { id: 'g', n: '黃金筆', need: 136, say: '寫過一百三十六個字的人才有。' }
  ], BY = {}; LIST.forEach(function (p) { BY[p.id] = p; }); N.get = function (id) { return BY[id]; }; N.add = function (p) { LIST.push(p); BY[p.id] = p; }; /* 別的外掛送的筆（遺忘之王，master.js） */
  N.count = function () { return Object.keys(store().ok).length; };
  N.open = function (id) { return N.count() >= BY[id].need; };
  N.next = function () { var n = N.count(), l = LIST.filter(function (p) { return p.need > n; })[0]; return l ? { p: l, left: l.need - n } : null; };
  N.cur = function () { var s = store(); return BY[s.cur] && N.open(s.cur) ? s.cur : 'p'; };
  N.pick = function (id) { if (!BY[id] || !N.open(id)) return false; store().cur = id; save(); if (store().seen.indexOf(id) < 0) { store().seen.push(id); save(); } Array.prototype.forEach.call(D.querySelectorAll('.penBtn'), paintBtn); D.dispatchEvent(new CustomEvent('penpick', { detail: id })); return true; };
  N.hue = function (id) { return { p: '#f5b82e', b: '#4b4a5e', m: '#7a4be0', n: '#ff2fae', c: '#d5e4f8', r: '#2fb765', f: '#f0561d', g: '#e3ac25' }[id] || '#f5b82e'; };
  N.frac = function (p) { var i = LIST.indexOf(p), a = i ? LIST[i - 1].need : 0; return Math.max(0, Math.min(1, (N.count() - a) / Math.max(1, p.need - a))); };
  N.fill = function (id, k) { return '<span class="penFill"><i class="sh">' + N.icon(id) + '</i><i class="co" style="clip-path:inset(' + (94 - Math.round(88 * k)) + '% 0 0 0)">' + N.icon(id) + '</i></span>'; };
  N.hint = function (p) { return p.need - N.count() <= 3 ? p.n : p.n[0] + '？筆'; };
  N.news = function () { var s = store(); return LIST.filter(function (p) { return N.open(p.id) && s.seen.indexOf(p.id) < 0; }); };

  /* 寫對一題就記下來（同一題只算一次；要考卷上自己寫對才算，訂正不算） */
  var rec = Paper.record; Paper.record = function (st, it, res) { if (res === 'ok') { var s = store(); if (!s.ok[it.id]) { s.ok[it.id] = 1; save(); } } return rec.apply(this, arguments); };

  /* ---------- 顏色 ---------- */
  function hsl(h, s, l) { return 'hsl(' + Math.round(((h % 360) + 360) % 360) + ',' + s + '%,' + l + '%)'; }
  function mix(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  var FIRE = [[214, 36, 20], [246, 120, 22], [255, 196, 40]]; function fire(k) { k = Math.max(0, Math.min(1, k)) * 2; return k < 1 ? mix(FIRE[0], FIRE[1], k) : mix(FIRE[1], FIRE[2], k - 1); }
  function neon(i) { return 322 - (Math.max(0, i) * 34) % 136; } // 桃紅 → 紫 → 藍
  function gold(d) { return mix([168, 116, 8], [252, 206, 74], (Math.sin(d) + 1) / 2); }
  var NOTE = ['#2f6fed', '#1f9d8b', '#7a4be0', '#d9468f', '#e07b1a', '#2b9a3e']; // 音樂筆：每一筆換一個顏色

  /* ---------- 在格子裡畫（pad.js 會來叫） ---------- */
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
  function speed(a, b) { return dist(a, b) / Math.max(1, (b[2] || 0) - (a[2] || 0)); }
  function curve(g, s, i, w, c) { var a = s[i - 1], b = s[i], z = s[i - 2] || a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (i === s.length - 1) g.lineTo(b[0], b[1]); g.stroke(); }
  function brushW(me, s, i, lo, hi) { // 毛筆的粗細：慢粗快細；存起來再拿出來的（沒有時間）照筆畫的位置
    var t = s[i][2] && s[i - 1][2], k; if (t) { k = hi - speed(s[i - 1], s[i]) * 1.15; k = Math.max(lo, Math.min(hi, k)); } else { var u = i / (s.length - 1); k = (lo + hi) / 2 + (u < 0.15 ? 0.25 : u > 0.8 ? -0.45 * (u - 0.8) / 0.2 : 0); }
    s.w = (s.w || lw(me) * 1.1) * 0.72 + lw(me) * k * 0.28; return s.w;
  }
  function lw(me) { // 這枝筆在這一格要多粗：小格子、筆畫多的字細一點，每一筆才分得開
    if (me.o.big || me.o.free || me.o.lw) return me.lw; var w = me.o.want, n = w && me.o.k === 'han' && window.HW && HW.std[w] ? HW.std[w].length : 0; return me.lw * (Math.min(me.w, me.h) < 130 ? 0.84 : 1) * (n > 15 ? 0.66 : n > 11 ? 0.76 : n > 8 ? 0.88 : 1);
  }
  function run(s, i) { if (i === 1 || !s.run) s.run = 0; s.run += dist(s[i - 1], s[i]); return s.run; }
  var DRAW = {
    b: function (g, me, s, i) { curve(g, s, i, brushW(me, s, i, 0.42, 1.75), '#1b1c22'); },
    m: function (g, me, s, i) { curve(g, s, i, lw(me) * 1.05, NOTE[me.S.indexOf(s) % NOTE.length]); },
    n: function (g, me, s, i) { var j, h = neon(me.S.indexOf(s)); curve(g, s, i, lw(me) * 1.95, hsl(h, 100, 87)); for (j = Math.max(1, i - 4); j <= i; j++) curve(g, s, j, lw(me) * 0.98, hsl(h, 94, 54)); for (j = Math.max(1, i - 7); j <= i; j++) curve(g, s, j, lw(me) * 0.32, hsl(h, 100, 92)); }, // 光暈、管子、中間的亮線；新的光暈會蓋到前一小段，所以前面幾段要重畫
    c: function (g, me, s, i) { // 粉筆：一點一點的
      var a = s[i - 1], b = s[i], n = Math.max(1, Math.round(dist(a, b) / 1.5)), w = lw(me) * 1.35, k, q, sd = i * 131 + Math.round(a[0] * 7); function rnd() { sd = (sd * 16807 + 11) % 2147483647; return sd / 2147483647; } g.fillStyle = '#5b7fb5';
      for (k = 0; k < n; k++) for (q = 0; q < 7; q++) { var t = k / n, r = w * 0.5 * Math.sqrt(rnd()), an = rnd() * 6.3, z = 0.8 + rnd() * 1.2; g.globalAlpha = 0.4 + rnd() * 0.6; g.fillRect(a[0] + (b[0] - a[0]) * t + Math.cos(an) * r, a[1] + (b[1] - a[1]) * t + Math.sin(an) * r, z, z); } g.globalAlpha = 1;
    },
    r: function (g, me, s, i) { curve(g, s, i, lw(me) * 1.25, hsl(run(s, i) * 2.6 + Math.max(0, me.S.indexOf(s)) * 50, 88, 50)); },
    f: function (g, me, s, i) { var v = s[i][2] && s[i - 1][2] ? speed(s[i - 1], s[i]) : 0.4; s.hot = (s.hot || 0) * 0.7 + Math.min(1, v * 1.25) * 0.3; curve(g, s, i, lw(me) * (1.15 + s.hot * 0.5), fire(s.hot)); },
    g: function (g, me, s, i) { curve(g, s, i, lw(me) * 1.45, '#8f6206'); for (var j = Math.max(1, i - 2); j <= i; j++) curve(g, s, j, lw(me) * 0.95, gold((s.run || 0) / 9 + j)); run(s, i); }
  };
  N.dot = function (g, me, p) { var c = { b: '#1b1c22', m: NOTE[(me.S.length - 1) % NOTE.length], n: hsl(neon(me.S.length - 1), 94, 54), c: '#8fa9d0', r: hsl(0, 88, 50), f: fire(0.3), g: '#c08d14' }[me.pen] || me.ink; g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], lw(me) * (me.pen === 'b' ? 0.75 : 0.55), 0, 7); g.fill(); };
  N.seg = function (g, me, s, i) { DRAW[me.pen](g, me, s, i); };
  /* 收筆：毛筆、火焰筆甩出去的尖尾巴 */
  function tail(me, s) {
    var n = s.length; if (n < 3 || (me.pen !== 'b' && me.pen !== 'f')) return; var a = s[Math.max(0, n - 4)], b = s[n - 1], v = speed(a, b); if (!(v > 0.18)) return; var L = Math.min(lw(me) * 3.2, v * 16), d = dist(a, b) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, w = s.w || lw(me), k, g = me.g;
    g.lineCap = 'round'; g.strokeStyle = me.pen === 'b' ? '#1b1c22' : fire(0.85); for (k = 0; k < 6; k++) { g.lineWidth = Math.max(0.6, w * (1 - (k + 1) / 7)); g.beginPath(); g.moveTo(b[0] + ux * L * k / 6, b[1] + uy * L * k / 6); g.lineTo(b[0] + ux * L * (k + 1) / 6, b[1] + uy * L * (k + 1) / 6); g.stroke(); }
  }

  /* ---------- 聲音 ---------- */
  var SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36]; // 五聲音階，怎麼按都好聽
  function hz(i) { var k = i % (SC.length * 2 - 2); if (k >= SC.length) k = SC.length * 2 - 2 - k; return 392 * Math.pow(2, SC[k] / 12); }
  function bell(i, t, v) { FX.tone(hz(i), t || 0, 0.42, 'sine', v || 0.13); FX.tone(hz(i) * 2, t || 0, 0.2, 'triangle', (v || 0.13) * 0.3); }
  function drip(x, y, o) { if (!FX.calm && FX.burst) FX.burst(x, y, o); }
  N.down = function (me, s) { // 筆尖碰到紙
    var i = me.S.length - 1; if (me.pen === 'm') bell(i); if (me.pen === 'n') FX.tone(240 + i * 22, 0, 0.16, 'sawtooth', 0.035, 330 + i * 22); if (me.pen === 'g') { FX.tone(1568, 0, 0.12, 'sine', 0.05); FX.tone(2093, 0.05, 0.16, 'sine', 0.04); }
  };
  N.move = function (me, s) { // 寫的時候掉下來的火星、音符、金粉（最多每 26px 一個）
    if (FX.calm || !/[mfg]/.test(me.pen)) return; var p = s[s.length - 1], l = s.last || s[0]; if (dist(p, l) < 26) return; s.last = p; var r = me.cv.getBoundingClientRect(), x = r.left + p[0] * r.width / me.w, y = r.top + p[1] * r.height / me.h;
    if (me.pen === 'f') drip(x, y, { n: 1, size: 7, spread: 16, up: 34, ms: 460, colors: ['#ffc428', '#f67816'] }); else if (me.pen === 'g') drip(x, y, { n: 1, size: 5, spread: 14, up: 10, ms: 520, colors: ['#ffd95e', '#fff3c4'] });
  };
  N.up = function (me, s) { // 一筆寫完
    tail(me, s); var r = me.cv.getBoundingClientRect(), p = s[s.length - 1], x = r.left + p[0] * r.width / me.w, y = r.top + p[1] * r.height / me.h;
    if (me.pen === 'b') { FX.noise(0, 0.13, 1300, 0.6, 0.16); FX.tone(300, 0, 0.08, 'sine', 0.05, 210); } else if (me.pen === 'm') drip(x, y, { n: 1, size: 9, spread: 10, up: 46, ms: 700, emoji: ['♪', '♫'] });
    else if (me.pen === 'n') FX.tone(620, 0, 0.09, 'sine', 0.05, 930); else if (me.pen === 'c') { FX.noise(0, 0.05, 1900, 1.2, 0.34); FX.tone(520, 0, 0.03, 'square', 0.03); } else if (me.pen === 'r') FX.tone(660 + (me.S.length % 8) * 70, 0, 0.14, 'triangle', 0.07, 990 + (me.S.length % 8) * 70);
    else if (me.pen === 'f') { FX.noise(0, 0.2, 900, 0.5, 0.3 + Math.min(0.4, (s.hot || 0) * 0.5)); } else if (me.pen === 'g') drip(x, y, { n: 3, size: 7, spread: 26, up: 8, ms: 520, colors: ['#ffd95e', '#fff3c4', '#e9b52a'] });
    return me.pen !== 'p'; // 有自己的聲音，就不要再放鉛筆聲
  };
  N.idle = function (me) { // 寫完一個字：音樂筆把這個字從頭唱一次
    if (me.pen !== 'm' || me.sung === me.S.length) return; me.sung = me.S.length; for (var i = 0; i < Math.min(16, me.S.length); i++) bell(i, 0.12 + i * 0.075, 0.075);
  };
  /* 放鉛筆聲的時候，改放這枝筆的聲音 */
  var hushT = 0, snd = FX.snd; N.quiet = function () { hushT = +new Date(); }; FX.snd = function (k) { if (k === 'write' && +new Date() - hushT < 60) return; return snd.apply(this, arguments); };

  /* ---------- 存起來的筆跡 → SVG（圖鑑、活起來的字） ---------- */
  N.split = function (t) { t = String(t || ''); return t[0] === '!' ? { pen: BY[t[1]] ? t[1] : 'p', t: t.slice(2) } : { pen: 'p', t: t }; };
  function even(s, n) { var L = 0, i, o = [], d = [0]; for (i = 1; i < s.length; i++) { L += dist(s[i - 1], s[i]); d.push(L); } if (L < 0.5) return [s[0], [s[0][0] + 0.2, s[0][1] + 0.2]]; for (var k = 0; k <= n; k++) { var t = L * k / n; i = 1; while (i < s.length - 1 && d[i] < t) i++; var u = (t - d[i - 1]) / (d[i] - d[i - 1] || 1); o.push([s[i - 1][0] + (s[i][0] - s[i - 1][0]) * u, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * u]); } o.L = L; return o; }
  function f1(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function ribbon(s, w) { // 毛筆：有粗有細的一條
    var q = even(s, Math.max(6, Math.min(16, Math.round(s.length * 1.5)))), l = [], r = [], n = q.length - 1; q.forEach(function (p, i) { var a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], d = dist(a, b) || 1, t = i / n, h = w * (t < 0.14 ? 0.62 + t * 2.6 : t > 0.72 ? 0.86 - (t - 0.72) * 2.1 : 0.98 - Math.sin((t - 0.14) / 0.58 * Math.PI) * 0.2), nx = -(b[1] - a[1]) / d * h / 2, ny = (b[0] - a[0]) / d * h / 2; l.push([p[0] + nx, p[1] + ny]); r.unshift([p[0] - nx, p[1] - ny]); });
    return 'M' + l.concat(r).map(f1).join('L') + 'Z';
  }
  N.paths = function (pen, st, w) { return st.map(function (s, i) { return N.one(pen, s, i, w); }).join(''); };
  N.one = function (pen, s, i, w) { // 第 i 筆 → <path>（第一個有 data-i）
      var d = Pad.path(s), A = ' data-i="' + i + '" d="' + d + '"', B = ' d="' + d + '"', q, k, o;
      if (pen === 'b') return '<path data-i="' + i + '" d="' + ribbon(s, w * 1.3) + '" fill="#1b1c22" stroke="#1b1c22" stroke-width="' + (w * 0.12).toFixed(1) + '"/>';
      if (pen === 'm') return '<path' + A + ' stroke="' + NOTE[i % NOTE.length] + '"/>';
      if (pen === 'n') { k = neon(i); return '<path' + B + ' stroke="' + hsl(k, 100, 87) + '" stroke-width="' + (w * 1.9).toFixed(1) + '"/><path' + A + ' stroke="' + hsl(k, 92, 52) + '"/><path' + B + ' stroke="' + hsl(k, 100, 90) + '" stroke-width="' + (w * 0.32).toFixed(1) + '"/>'; }
      if (pen === 'c') return '<path' + A + ' stroke="#a9bddd" stroke-width="' + (w * 1.1).toFixed(1) + '"/>' + [-0.36, 0.02, 0.36].map(function (o, j) { return '<path' + B + ' transform="translate(' + (o * w * 0.8).toFixed(1) + ' ' + (o * w * 0.6).toFixed(1) + ')" stroke="#5b7fb5" stroke-width="' + (w * 0.3).toFixed(1) + '" stroke-linecap="butt" stroke-dasharray="' + ['2.2 .8 1.1 1.3', '1.4 1 3 .7', '1 .9 2.4 1.2'][j] + '"/>'; }).join('');
      if (pen === 'g') return '<path' + B + ' stroke="#8f6206" stroke-width="' + (w * 1.35).toFixed(1) + '"/><path' + A + ' stroke="#e3ac25" stroke-width="' + (w * 0.9).toFixed(1) + '"/><path' + B + ' stroke="#fff0b0" stroke-width="' + (w * 0.3).toFixed(1) + '" stroke-dasharray="7 11"/>';
      if (pen === 'r' || pen === 'f') { q = even(s, Math.max(3, Math.min(9, Math.round((Pad.len ? Pad.len(s) : 40) / 9)))); o = ''; for (k = 1; k < q.length; k++) o += '<path' + (k === 1 ? ' data-i="' + i + '"' : '') + ' d="M' + f1(q[k - 1]) + 'L' + f1(q[k]) + '" stroke="' + (pen === 'r' ? hsl(i * 50 + (k - 1) * (q.L || 40) / (q.length - 1) * 2.6 * 1.1, 88, 50) : fire(0.15 + 0.85 * (k - 1) / (q.length - 1 || 1))) + '" stroke-width="' + (w * 1.12).toFixed(1) + '"/>'; return o; }
      return '<path' + A + '/>';
  };
  N.color = function (pen) { return { b: '#1b1c22', m: NOTE[0], n: hsl(320, 92, 52), c: '#5b7fb5', r: hsl(210, 88, 50), f: fire(0.4), g: '#d29a17' }[pen] || '#33384a'; };

  /* ---------- 筆的圖 ---------- */
  var BODY = { p: ['#f5b82e', '#f7d9a8', '#33384a'], b: ['#8a4b2a', '#f3ead8', '#1b1c22'], m: ['#7a4be0', '#ffe27a', '#2f6fed'], n: ['#22263a', '#ff5fc4', '#ff2fae'], c: ['#dfe8f5', '#dfe8f5', '#8fa9d0'], r: ['#ffffff', '#ffd93d', '#e5383b'], f: ['#a3201a', '#ffb020', '#f67816'], g: ['#e3ac25', '#fff0b0', '#b07d0c'] };
  N.icon = function (id) {
    var c = BODY[id] || BODY.p, O = '#241a3d', x = '';
    if (id === 'c') return '<svg viewBox="0 0 48 100" aria-hidden="true"><rect x="13" y="16" width="22" height="70" rx="5" fill="' + c[0] + '" stroke="' + O + '" stroke-width="4"/><path d="M15 26h18" stroke="#b9c9e2" stroke-width="4"/><path d="M18 40v34M28 36v30" stroke="#c9d6ea" stroke-width="3" stroke-linecap="round"/></svg>';
    if (id === 'r') x = ['#e5383b', '#ff9f1c', '#ffd93d', '#2fb765', '#2f6fed'].map(function (k, i) { return '<rect x="14" y="' + (8 + i * 10) + '" width="20" height="10" fill="' + k + '"/>'; }).join('');
    if (id === 'm') x = '<path d="M28 18v18m0-18 6 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="25" cy="37" rx="4.4" ry="3.4" fill="#fff"/>';
    if (id === 'g') x = '<path d="M24 16l3.4 7 7.6 1-5.6 5.2 1.5 7.6L24 33l-6.9 3.8 1.5-7.6L13 24l7.6-1z" fill="#fff6d2" stroke="' + O + '" stroke-width="2" stroke-linejoin="round"/>';
    if (id === 'n') x = '<path d="M19 14v38" stroke="#ff5fc4" stroke-width="5" stroke-linecap="round"/><path d="M19 14v38" stroke="#ffd6f1" stroke-width="1.8" stroke-linecap="round"/>';
    if (id === 'f') x = '<path d="M24 14c8 9 9 14 6 20-2 5-10 6-13 1-3-6 2-9 1-14 4 2 5 5 5 8 2-3 3-8 1-15z" fill="#ffb020" stroke="#ffe08a" stroke-width="1.6"/>';
    var tip = id === 'b' ? '<path d="M13 58h22c1 14-5 26-11 38-6-12-12-24-11-38z" fill="' + c[1] + '" stroke="' + O + '" stroke-width="4" stroke-linejoin="round"/><path d="M17 76c5 3 9 3 14 0-2 8-4 13-7 19-3-6-5-11-7-19z" fill="' + c[2] + '"/>' : '<path d="M14 60h20L24 95z" fill="' + c[1] + '" stroke="' + O + '" stroke-width="4" stroke-linejoin="round"/><path d="M20.3 82h7.4L24 95z" fill="' + c[2] + '"/>';
    return '<svg viewBox="0 0 48 100" aria-hidden="true">' + tip + '<rect x="14" y="6" width="20" height="54" rx="4" fill="' + c[0] + '" stroke="' + O + '" stroke-width="4"/>' + x + (id === 'p' ? '<path d="M21 9v48" stroke="#ffd980" stroke-width="4"/><path d="M14 13h20" stroke="#f08a8a" stroke-width="10"/>' : '') + '<rect x="14" y="6" width="20" height="54" rx="4" fill="none" stroke="' + O + '" stroke-width="4"/></svg>';
  };
  /* 小小的試寫：同一個字「永」用這枝筆寫起來的樣子 */
  var DEMO = [[[46, 6], [56, 14]], [[30, 26], [52, 24], [52, 88], [42, 80]], [[12, 44], [34, 42], [14, 74]], [[82, 26], [58, 44]], [[54, 42], [68, 64], [90, 84]]];
  N.demo = function (id) { return '<svg class="penDemo" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#33384a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' + N.paths(id, DEMO, 7) + '</g></svg>'; };

  /* ---------- 筆盒的按鈕和抽屜 ---------- */
  function paintBtn(b) { b.innerHTML = N.icon(N.cur()); b.classList.toggle('new', N.news().length > 0); }
  N.button = function (el) { var b = D.createElement('button'); b.type = 'button'; b.className = 'penBtn'; b.setAttribute('aria-label', '筆盒：換一枝筆'); paintBtn(b); b.onclick = function () { N.box(); }; el.insertBefore(b, el.firstChild); return b; };
  N.box = function () {
    if (D.querySelector('.penBox')) return; var n = N.count(), nx = N.next(), bg = D.createElement('div'); bg.className = 'penBg';
    bg.innerHTML = '<div class="penBox" role="dialog" aria-label="筆盒"><div class="lid"></div><div class="row">' + LIST.map(function (p) { var ok = N.open(p.id); return '<button type="button" class="penOne' + (ok ? '' : ' no') + (p.id === N.cur() ? ' on' : '') + '" data-pen="' + p.id + '"' + (ok ? '' : ' aria-disabled="true"') + '><span class="penIc">' + (nx && nx.p === p ? N.fill(p.id, N.frac(p)) : N.icon(p.id)) + '</span><b>' + (ok ? p.n : nx && nx.p === p ? N.hint(p) : '？？？') + '</b></button>'; }).join('') + '</div><p class="say"></p></div>';
    D.body.appendChild(bg); var box = bg.firstChild, say = box.querySelector('.say'); function tell(p) { say.innerHTML = N.open(p.id) ? N.demo(p.id) + '<span>' + p.say + '</span>' : '<span>再寫對 <b>' + (p.need - n) + '</b> 個新的字，就會拿到' + (nx && nx.p === p ? N.hint(p) : '這枝筆') + '。</span>'; } tell(BY[N.cur()]);
    function shut() { if (bg.off) return; bg.off = true; bg.classList.add('bye'); setTimeout(function () { bg.remove(); }, FX.calm ? 0 : 190); }
    bg.addEventListener('pointerdown', function (e) { if (e.target === bg) { e.preventDefault(); shut(); } });
    Array.prototype.forEach.call(box.querySelectorAll('.penOne'), function (b) { b.onclick = function () { var p = BY[b.getAttribute('data-pen')]; tell(p); if (!N.open(p.id)) { FX.snd('bad'); return; } if (store().seen.indexOf(p.id) < 0) store().seen.push(p.id); N.pick(p.id); Array.prototype.forEach.call(box.querySelectorAll('.penOne'), function (x) { x.classList.toggle('on', x === b); }); FX.snd('pop'); setTimeout(shut, 620); }; });
    FX.snd('page'); return { close: shut };
  };
  /* 拿到新的筆：放到孩子手上，馬上試寫（寫什麼都可以） */
  N.reveal = function (p) {
    return new Promise(function (ok) {
      store().seen.push(p.id); save(); var bg = D.createElement('div'); bg.className = 'penBg mid'; bg.innerHTML = '<div class="penNew" role="dialog" aria-label="拿到新的筆"><small>寫對了 ' + p.need + ' 個不同的字</small><h3>拿到' + p.n + '！</h3><div class="pic">' + N.icon(p.id) + '</div><div class="try"><i>隨便寫寫看</i></div><p>' + p.say + '</p><div class="btns"><button type="button" class="btn alt" data-k="p">先用原本的</button><button type="button" class="btn yes" data-next data-k="use">以後用這枝</button></div></div>';
      D.body.appendChild(bg); var t = bg.querySelector('.try'), pad = Pad.make(t, { pen: p.id, lw: 6, free: true, onStart: function () { t.classList.add('has'); }, onIdle: function () {} }); FX.snd('crown'); var c = bg.querySelector('.pic'); if (!FX.calm) { c.animate([{ transform: 'translateY(-260px) rotate(-200deg)', opacity: 0 }, { transform: 'translateY(8px) rotate(14deg)', opacity: 1, offset: 0.7 }, { transform: 'translateY(0) rotate(10deg)' }], { duration: 720, easing: 'cubic-bezier(.2,.7,.3,1)' }); setTimeout(function () { var a = FX.at(c); FX.burst(a[0], a[1], { n: 18, colors: [N.color(p.id), '#ffd93d', '#fff'] }); }, 520); }
      Array.prototype.forEach.call(bg.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { if (b.getAttribute('data-k') === 'use') N.pick(p.id); pad.off(); bg.remove(); ok(); }; });
    });
  };
  root.Pens = N;
})(window);
