/* =====================================================================
   筆的絕招：字是用哪枝筆寫的，站起來就會那枝筆的招（要先載入 moves.js 和 pens.js）
   Moves.pick(等級, { …, pen: 筆的代號 }) 會和等級的招式輪流出；Moves.run 用法一樣
   ===================================================================== */
(function (root) {
  'use strict';
  var M = root.Moves, F = root.FX, N = root.Pens; if (!M || !N) return;
  var INK = '#2a1b3d', NAME = { b: '潑墨！', m: '大合奏！', n: '霓虹雷射！', c: '粉筆彈！', r: '彩虹滑梯！', f: '大火球！', g: '黃金流星！' };
  Object.keys(NAME).forEach(function (k) { M.LIST['pen_' + k] = { n: NAME[k], only: 'pen' }; });
  var pick = M.pick, run = M.run;
  M.pick = function (lv, o) { o = o || {}; var w = o.pen || (o.ink ? N.split(o.ink).pen : ''), k = 'pen_' + w; return w && M.LIST[k] && (o.last || []).slice(-1)[0] !== k ? k : pick.call(M, lv, o); };

  function go(e, fr, ms, o) { if (!e || F.calm) return Promise.resolve(); var a = e.animate(fr, Object.assign({ duration: ms, easing: 'ease-out', fill: 'forwards' }, o)); return new Promise(function (r) { a.onfinish = r; setTimeout(r, ms + ((o || {}).delay || 0) + 80); }); }
  function prop(h, x, y, w, ms) { if (F.calm) return null; var e = document.createElement('div'); e.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;margin:-' + w / 2 + 'px 0 0 -' + w / 2 + 'px'; e.innerHTML = h; F.layer().appendChild(e); setTimeout(function () { e.remove(); }, ms); return e; }
  function svg(vb, h) { return '<svg viewBox="' + vb + '" style="display:block;width:100%;overflow:visible">' + h + '</svg>'; }
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var A0 = {
    ball: svg('0 0 100 100', pa('M50 96C20 96 8 74 14 52C18 38 28 36 28 20C42 26 44 34 46 42C54 30 54 16 48 4C76 14 92 40 88 62C85 84 72 96 50 96Z', '#e8372c', 5) + pa('M50 90C32 90 26 74 34 60C40 66 44 62 46 54C62 60 74 90 50 90Z', '#ffc428', 0, 'none')),
    blot: svg('0 0 100 100', '<path d="M50 14C60 2 70 12 66 22C82 14 92 24 82 36C98 40 98 54 84 56C96 70 84 80 72 74C72 92 58 96 52 82C42 98 26 92 30 76C14 82 6 68 18 58C2 52 6 36 20 38C10 22 24 12 36 22C38 6 46 4 50 14Z" fill="#1b1c22"/><circle cx="10" cy="20" r="5" fill="#1b1c22"/><circle cx="93" cy="84" r="6" fill="#1b1c22"/><path d="M34 40Q40 30 52 32" stroke="#5b5f70" stroke-width="5" fill="none" stroke-linecap="round"/>'),
    brush: svg('0 0 60 160', pa('M22 6h16v84h-16z', '#8a4b2a', 5) + pa('M16 88h28c4 22-4 42-14 62-10-20-18-40-14-62z', '#1b1c22', 5)),
    note: function (c) { return svg('0 0 60 70', pa('M24 52V12L52 6V44', 0, 11) + pa('M24 52V12L52 6V44', 0, 5, c) + '<ellipse cx="16" cy="54" rx="11" ry="9" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/><ellipse cx="44" cy="46" rx="11" ry="9" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>'); },
    chalk: svg('0 0 80 30', '<rect x="4" y="4" width="72" height="22" rx="7" fill="#f4f8ff" stroke="' + INK + '" stroke-width="5"/>'),
    puff: svg('0 0 100 100', '<g fill="#fff" stroke="#b9c9e2" stroke-width="3"><circle cx="30" cy="56" r="22"/><circle cx="68" cy="58" r="24"/><circle cx="50" cy="36" r="24"/><circle cx="50" cy="66" r="20"/></g>'),
    star: svg('0 0 100 100', pa('M50 4l13 31 33 3-25 22 8 33-29-18-29 18 8-33L4 38l33-3z', '#ffd23e', 6) + pa('M50 22l7 18', 0, 6, '#fff6c8'))
  };
  function T(x, y, r, a, b) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (r || 0) + 'deg) scale(' + (a == null ? 1 : a) + ',' + (b == null ? a == null ? 1 : a : b) + ')'; }
  M.run = async function (name, A, B, o) {
    if (name.slice(0, 4) !== 'pen_' || F.calm) return run.call(M, name, A, B, o); o = o || {};
    var p = name[4], a = F.at(A), b = F.at(B), x = b[0] - a[0], y = b[1] - a[1], d = x < 0 ? -1 : 1, w = Math.max(60, Math.min(150, A.getBoundingClientRect().height)), k = o.k || 1, e, i, L = Math.sqrt(x * x + y * y), an = Math.atan2(y, x) * 180 / Math.PI;
    if (L < w * 0.9) { x = d * w * 0.9; L = Math.sqrt(x * x + y * y); a = [b[0] - x, b[1] - y]; } // 站在同一格裡：先退後一步再出招
    var back = [{ transform: 'none' }, { transform: T(-d * w * 0.24, 0, -d * 10, 1.06, 0.94), offset: 0.45 }, { transform: T(d * w * 0.12, 0, d * 12, 1.1) }];
    if (p === 'f') { // 大火球：越滾越大
      F.noise(0, 0.34 * k, 700, 0.5, 0.5); go(A, back, 330 * k); e = prop(A0.ball, a[0], a[1], w * 0.95, 560 * k); go(e, [{ transform: 'rotate(' + (an - 90) + 'deg) scale(.15)' }, { transform: 'rotate(' + (an - 90) + 'deg) scale(.75)', offset: 0.42, easing: 'ease-in' }, { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (an - 90) + 'deg) scale(1.25)' }], 430 * k); await F.wait(410 * k); F.burst(b[0], b[1], { n: 12, colors: ['#ffc428', '#f67816', '#e8372c'], spread: w * 0.9, size: 12 }); F.snd('big'); return { out: 'zap' };
    }
    if (p === 'b') { // 潑墨：大毛筆一甩，墨水潑滿臉
      F.snd('swish'); go(A, back, 340 * k); e = prop(A0.brush, a[0] + d * w * 0.3, a[1] - w * 0.4, w * 0.42, 480 * k); if (e) e.style.transformOrigin = '50% 10%'; go(e, [{ transform: 'rotate(' + d * 110 + 'deg)' }, { transform: 'rotate(' + d * 130 + 'deg)', offset: 0.35, easing: 'ease-in' }, { transform: 'rotate(' + -d * 60 + 'deg)' }], 340 * k); await F.wait(230 * k); for (i = 0; i < 4; i++) { var q = prop('<i style="display:block;aspect-ratio:1;border-radius:50% 50% 50% 0;background:#1b1c22"></i>', a[0] + d * w * 0.4, a[1] - w * 0.2, 10 + i * 5, 260 * k); go(q, [{ transform: 'none' }, { transform: 'translate(' + (x - d * w * 0.4 + (i - 1.5) * 16) + 'px,' + (y + w * 0.2 + (i % 2 ? -12 : 12)) + 'px) scale(1.3)' }], 170 * k, { easing: 'ease-in' }); }
      await F.wait(165 * k); F.snd('splat'); e = prop(A0.blot, b[0], b[1], w * 1.5, 640); go(e, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.16 }, { transform: 'scale(1)', opacity: 1, offset: 0.7 }, { transform: 'scale(1) translateY(12px)', opacity: 0 }], 630); return { out: 'flat' };
    }
    if (p === 'm') { // 大合奏：一顆一顆音符打過去，最後一顆最大
      var C = ['#2f6fed', '#1f9d8b', '#7a4be0', '#d9468f', '#ffb020'], SC = [523, 659, 784, 1047, 1319]; go(A, [0, 1, 2, 3, 4, 5].map(function (i) { return { transform: T(0, i % 2 ? -w * 0.12 : 0, i % 2 ? d * 9 : -d * 9, i % 2 ? 0.95 : 1.05, i % 2 ? 1.07 : 0.94) }; }), 560 * k);
      C.forEach(function (c, i) { setTimeout(function () { F.tone(SC[i], 0, 0.3, 'triangle', 0.16); F.tone(SC[i] / 2, 0, 0.24, 'sine', 0.1); var q = prop(A0.note(c), a[0], a[1], w * (i === 4 ? 0.95 : 0.5), 300 * k); go(q, [{ transform: 'scale(.3)' }, { transform: 'translate(' + x * 0.5 + 'px,' + (y * 0.5 - w * (i % 2 ? 0.7 : 0.35)) + 'px) rotate(' + d * 14 + 'deg)', offset: 0.5 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1.15)' }], 260 * k, { easing: 'linear' }); setTimeout(function () { F.shake(B, 4 + i); }, 230 * k); }, i * 95 * k); }); await F.wait((4 * 95 + 250) * k); [1047, 1319, 1568].forEach(function (f) { F.tone(f, 0, 0.5, 'triangle', 0.09); }); return { out: 'spin' };
    }
    if (p === 'n') { // 霓虹雷射：三道不同顏色的光疊在一起
      F.tone(180, 0, 0.3 * k, 'sawtooth', 0.09, 880); await go(A, [{ transform: 'none' }, { transform: T(-d * w * 0.16, w * 0.04, -d * 8, 1.1, 0.88) }], 220 * k); F.tone(1400, 0, 0.3 * k, 'sawtooth', 0.1, 260); F.snd('big');
      ['#ff2fae', '#8a4bff', '#2f9bff'].forEach(function (c, i) { var len = L + w * 0.7, q = prop('<i style="display:block;height:' + w * 0.09 + 'px;border-radius:99px;background:#fff;box-shadow:0 0 0 ' + w * 0.04 + 'px ' + c + ',0 0 ' + w * 0.2 + 'px ' + w * 0.06 + 'px ' + c + '"></i>', a[0], a[1], len, 400 * k), r = an + (i - 1) * 16; if (!q) return; q.style.marginLeft = '0'; q.style.marginTop = -w * 0.06 + (i - 1) * w * 0.17 + 'px'; q.style.transformOrigin = '0 50%'; go(q, [{ transform: 'rotate(' + r + 'deg) scale(0,.3)' }, { transform: 'rotate(' + (an + (i - 1) * 2) + 'deg) scale(1,1)', offset: 0.35 }, { transform: 'rotate(' + an + 'deg) scale(1,1.3)', offset: 0.75 }, { transform: 'rotate(' + an + 'deg) scale(1,0)' }], 380 * k); }); await F.wait(170 * k); return { out: 'zap' };
    }
    if (p === 'c') { // 粉筆彈：連丟三枝，打出一團粉
      for (i = 0; i < 3; i++) (function (i) { setTimeout(function () { F.snd('swish'); go(A, [{ transform: T(-d * w * 0.1, 0, -d * 16) }, { transform: T(d * w * 0.08, 0, d * 12) }], 120 * k); var q = prop(A0.chalk, a[0], a[1] - w * 0.1, w * 0.42, 210 * k); go(q, [{ transform: 'rotate(' + an + 'deg)' }, { transform: 'translate(' + x + 'px,' + (y + (i - 1) * w * 0.16) + 'px) rotate(' + (an + d * 540) + 'deg)' }], 190 * k, { easing: 'linear' }); setTimeout(function () { F.noise(0, 0.05, 1900, 1.2, 0.5); F.shake(B, 6); var z = prop(A0.puff, b[0] + (i - 1) * w * 0.24, b[1] + (i - 1) * w * 0.12, w * 0.7, 480); go(z, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 0.95, offset: 0.35 }, { transform: 'scale(1.5) translateY(-10px)', opacity: 0 }], 460); }, 185 * k); }, i * 130 * k); })(i); await F.wait((2 * 130 + 190) * k); return { out: 'up' };
    }
    if (p === 'r') { // 彩虹滑梯：畫出一道彩虹，順著滑下去撞飛
      var R = Math.max(w * 0.7, Math.abs(x) * 0.5 + w * 0.3), cx = a[0] + x / 2, cy = (a[1] + b[1]) / 2 + w * 0.2; e = prop(svg('0 0 200 110', ['#e5383b', '#ff9f1c', '#ffd93d', '#2fb765', '#2f6fed', '#7a4be0'].map(function (c, i) { var r = 94 - i * 8; return '<path d="M' + (100 - r) + ' 104A' + r + ' ' + r + ' 0 0 1 ' + (100 + r) + ' 104" fill="none" stroke="' + c + '" stroke-width="8.6" pathLength="1" stroke-dasharray="1"/>'; }).join('')), cx, cy, R * 2.2, 760 * k); if (e) { e.style.marginTop = -R * 1.2 + 'px'; if (d < 0) e.firstChild.style.transform = 'scaleX(-1)'; Array.prototype.forEach.call(e.querySelectorAll('path'), function (z, i) { z.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 230 * k, delay: i * 12, fill: 'both', easing: 'ease-out' }); }); go(e, [{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 750 * k); }
      [523, 587, 659, 784, 880, 1047].forEach(function (f, i) { F.tone(f, i * 0.045 * k, 0.16, 'triangle', 0.1); }); await F.wait(150 * k); var fr = []; for (i = 0; i <= 8; i++) { var t = i / 8; fr.push({ transform: T(x * t, y * t - Math.sin(t * Math.PI) * (R * 1.12 + w * 0.2), d * (t * 60 - 30), 1.04) }); } F.snd('swish'); await go(A, fr, 400 * k, { easing: 'ease-in' }); return { out: 'spin' };
    }
    /* 黃金流星：往上一指，一顆大星星掉下來 */
    F.snd('magic'); go(A, [{ transform: 'none' }, { transform: T(0, w * 0.06, 0, 1.12, 0.84), offset: 0.3 }, { transform: T(0, -w * 0.22, d * 8, 0.96, 1.12) }], 300 * k); for (i = 0; i < 5; i++) (function (i) { setTimeout(function () { F.tone(1568 + i * 260, 0, 0.14, 'sine', 0.07); var u = b[0] + (i - 2) * w * 0.34, q = prop(A0.star, u - d * w * 1.1, b[1] - w * 2.3, w * (i === 4 ? 1.15 : 0.36), 400 * k); go(q, [{ transform: 'rotate(0deg)', opacity: 0.4 }, { transform: 'translate(' + (d * w * 1.1 + (i === 4 ? -2 * w * 0.34 : 0)) + 'px,' + w * 2.25 + 'px) rotate(' + d * 400 + 'deg)', opacity: 1 }], 250 * k, { easing: 'ease-in' }); }, 130 * k + i * 70 * k); })(i); await F.wait((130 + 4 * 70 + 245) * k); F.snd('big'); F.burst(b[0], b[1], { n: 14, colors: ['#ffd23e', '#fff6c8', '#e3ac25'], spread: w }); return { out: 'flat' };
  };
})(window);
