/* =====================================================================
   數字龍（外掛）：一個數字一節身體。算錯了，看得到是「哪一位」錯，把那一節接回去就好。
     寫的時候  計算題的直式區印好位值（個、十、百…，小數有小數點那條線），一格一個數字；答案寫在右邊，考卷短很多。
               數學卷至少會有兩題直式計算（Game.want，照日期輪流加減、乘除）
     批改      紅筆只圈錯的那一個字，其他位數各打一個小勾，下面寫「十位怪怪的」。切不準、錯太多，就照原本的圈整個。
               龍只掉錯的那一節，在地上滾；其他節還撐著喊「我們沒錯啦！」。寫了直式的，腳下多一塊板子、直式旁邊蓋「有算式」（不加分）
     訂正      直式（vert.js）每補好一位，那一節就喀一聲接回去。全部接好＝答案已經在那裡了，不用再抄一次（還是會用 pad.check 批改，看不清楚才請孩子寫）
               最後甩尾巴把字怪打飛：＋ 尾巴越接越長、－ 低低掃過去、× 三條尾巴、÷ 上下夾擊
     長大      3 位數以上、或同一種題目對過 2 天 → 長角；5 位數以上、或對過 3 天 → 長翅膀；兩樣都有 → 金色翅膀。照條件，不抽，也不會變回去
   Dragon.info(q, r)  → { g 每個數字的筆畫和範圍, bad 錯的是第幾個字, name '十位' } 或 null（沒把握）
   Dragon.split(筆畫, 讀成什麼) → 每個數字一組；Dragon.grow(幾位數, 對過幾天) → { horn, wing, gold }
   沒有多存資料：對過幾天看 crew.team[key].t。換掉的函式：Crew.svg、Moves.pick、Moves.run、Paper.html、Sheet.fix、Game.want（都會先叫原本的）
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, V = Vert, D = window.Dragon = {}, INK = '#2a1b3d', SKIN = '#fff8e6', DIG = '0123456789'.split(''), now = null, fix = null;
  function n1(v) { return Math.round(v * 10) / 10; }
  function pa(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function op(it) { var v = V.parse(it), m; if (v) return v.op; m = /[＋－×÷]/.exec(it.expr ? it.expr.show || '' : Paper.plain(it.q)); return m ? m[0] : '＋'; }

  /* ---------- 哪一位錯 ---------- */
  /* 照批改讀出來的數字，把筆畫切成一個字一組。切不乾淨就回傳 null */
  D.split = function (st, as) {
    st = st.filter(function (s) { return s.length; }); if (!st.length) return null; var all = HW.bbox(st), h = Math.max(all[3] - all[1], 1), dot = null, rest = [], w = String(as).replace(/\./g, ''), B, ord, r, at = 0, g, i;
    st.forEach(function (s) { var b = HW.bbox([s]); if (Math.max(b[2] - b[0], b[3] - b[1]) < h * 0.2 && (b[1] + b[3]) / 2 > all[1] + h * 0.62) dot = s; else rest.push(s); });
    if (!rest.length || !w) return null; r = HW._reader(rest, DIG, 'h', 3, w).want; if (!r || r.g.length !== w.length || r.g.some(function (x) { return x.s < 0.5; })) return null;
    B = rest.map(function (s) { return HW.bbox([s]); }); ord = rest.map(function (z, k) { return k; }).sort(function (a, b) { return B[a][0] + B[a][2] - B[b][0] - B[b][2]; });
    g = r.g.map(function (x) { var l = ord.slice(at, at + x.k).sort(function (a, b) { return a - b; }).map(function (k) { return rest[k]; }); at += x.k; return { d: x.c, st: l, b: HW.bbox(l) }; });
    for (i = 1; i < g.length; i++) { var a = g[i - 1].b, z = g[i].b; if (a[2] > (z[0] + z[2]) / 2 || z[0] < (a[0] + a[2]) / 2) return null; } return { g: g, dot: dot };
  };
  D.info = function (q, r) {
    if (r._dg !== undefined) return r._dg; r._dg = null; var b = q.it.boxes[0], x = r.boxes[0], as, want, A, W, s, bad = [], ok, i; if (!b || b.k !== 'num' || x.v !== 'other' || !x.as || x.mess || !(V.parse(q.it) || q.it.calc && !q.it.word || r.x && r.x.ok) || !q.pads[0]) return null;
    as = String(x.as); want = String(b.want); if (as.replace('.', '') === want.replace('.', '')) return (r._dg = { dot: true, name: '小數點', g: [], bad: [] }); A = as.split('.'); W = want.split('.'); if (A[0].length !== W[0].length || (A[1] || '').length !== (W[1] || '').length) return null;
    A = A.join(''); W = W.join(''); for (i = 0; i < A.length; i++) if (A[i] !== W[i]) bad.push(i); ok = A.length - bad.length; if (!ok || bad.length > 2 && ok < bad.length) return null; s = D.split(q.pads[0].strokes(), as); if (!s) return null;
    return (r._dg = { g: s.g, bad: bad, name: bad.map(function (k) { return V.place(as.split('.')[0].length - 1 - k); }).slice(0, 2).join('、') + (bad.length > 2 ? '…' : '') });
  };

  /* ---------- 紅筆：只圈那一位 ---------- */
  function wrote(q) { return !!(q.work && !q.it.expr && V.shown(q)); }
  function mark(q, r) {
    if (r.v === 'unsure' || r.v === 'almost') return; if (wrote(q) && !G.$('.dgHas', q.el)) q.work.el.insertAdjacentHTML('beforeend', '<b class="gain dgHas">有算式</b>'); if (r.v !== 'wrong') return;
    var f = D.info(q, r), p = q.pads[0], b = p && p.el, k, h = ''; if (!f) return; if (f.dot) { b.insertAdjacentHTML('beforeend', '<b class="gain dgN" style="left:50%">小數點放錯位置了</b>'); return; }
    k = Math.max(p.w, p.h) / 100; G.$$('.p-circle', b).forEach(function (x) { x.remove(); }); f.g.forEach(function (g, i) {
      var l = g.b[0] * k, t = g.b[1] * k, w = (g.b[2] - g.b[0]) * k, H = (g.b[3] - g.b[1]) * k, no = f.bad.indexOf(i) >= 0, W = Math.max(34, w + 20); h += no ? Sheet.pen('circle', { style: 'left:' + n1(l + w / 2 - W / 2) + 'px;top:' + n1(t - 10) + 'px;width:' + n1(W) + 'px;height:' + n1(H + 20) + 'px' }).replace('class="pen', 'class="dgP pen') : Sheet.pen('tick', { style: 'left:' + n1(l + w / 2 + 1) + 'px;top:' + n1(t - 15) + 'px;width:22px;height:20px' }).replace('class="pen', 'class="dgP dgT pen'); });
    var c = f.g[f.bad[0]].b, mid = (c[0] + c[2]) / 2 * k; h += '<b class="gain dgN" style="left:' + n1(Math.max(46, Math.min(p.w - 46, mid))) + 'px">' + f.name + '怪怪的</b>'; b.insertAdjacentHTML('beforeend', h);
  }
  G.on('write', function (x) { var sh = x.sh, m0 = sh.mark; sh.mark = function (q, r, m) { m0.call(sh, q, r, m); mark(q, r || q.res); }; now = fix = null; });
  G.on('grade', function () { now = null; });
  G.on('fight', function (x) { now = { q: x.q, r: x.r, info: x.r.v === 'wrong' ? D.info(x.q, x.r) : null }; });
  G.on('won', function (x) { // 對的天數剛好到了：長出東西
    var o = x.m, n; if (!o || o.kd !== 'num') return; n = String(x.q.it.boxes[0].want).replace('.', '').length; if (n < 2 || x.q.dgUp || x.q.b0 === undefined) return; var a = D.grow(n, o.t - 1), b = D.grow(n, o.t), t = b.gold && !a.gold ? '翅膀變金色了！' : b.wing && !a.wing ? '長翅膀了！' : b.horn && !a.horn ? '長角了！' : ''; x.q.dgUp = 1; if (!t || o.t < 2) return; var c = F.at(x.q.pads[0].el); F.snd('crown'); F.text(c[0], c[1], '對了 ' + o.t + ' 天，' + t, { size: 26, color: '#c9760a', ms: 1200 });
  });

  /* ---------- 龍長什麼樣子（座標和 crew.js 一樣：底部中間是 0,0） ---------- */
  D.grow = function (n, t) { return { horn: n >= 3 || t >= 2, wing: n >= 5 || t >= 3, gold: n >= 5 && t >= 3 || t >= 6 }; };
  function days(ink) { if (typeof ink === 'string') { var o = G.team().filter(function (x) { return x.ink === ink; })[0]; return o ? o.t : 1; } var c = now && G.crew.team[now.q.m.key]; return c ? c.t : 1; }
  function ball(a, hh, col, x) { var m = (a[0] + a[1]) / 2, w = Math.max(15, (a[1] - a[0]) / 2 + 9), t = -hh - 9, z = Math.min(w, 18); return '<rect x="' + n1(m - w) + '" y="' + n1(t) + '" width="' + n1(w * 2) + '" height="' + n1(hh + 14) + '" rx="' + n1(z) + '" fill="' + col + '" stroke="' + INK + '" stroke-width="3.4"' + (x || '') + '/>' + (x ? '' : pa('M' + n1(m - w * 0.6) + ' ' + n1(t + 6) + 'Q' + n1(m) + ' ' + n1(t + 2) + ' ' + n1(m + w * 0.6) + ' ' + n1(t + 6), 0, 'rgba(255,255,255,.6)', 3.4)); }
  function tail(x, hh, col) { return '<g class="dgTail" style="transform-origin:' + n1(x) + 'px -8px">' + pa('M' + n1(x - 6) + ' -20C' + n1(x + 16) + ' -4 ' + n1(x + 24) + ' -10 ' + n1(x + 23) + ' -30L' + n1(x + 31) + ' -30C' + n1(x + 36) + ' 0 ' + n1(x + 12) + ' 10 ' + n1(x - 6) + ' 2Z', col, INK, 3.2) + pa('M' + n1(x + 15) + ' -27L' + n1(x + 28) + ' -47L' + n1(x + 40) + ' -27Q' + n1(x + 28) + ' -34 ' + n1(x + 15) + ' -27Z', '#ffd23e', INK, 3) + '</g>'; }
  function wings(hh, g) { var c = g.gold ? '#ffd23e' : '#bdf0ff', y = -hh, d = 'M8 ' + n1(y + 6) + 'C10 ' + n1(y - 22) + ' 30 ' + n1(y - 40) + ' 58 ' + n1(y - 36) + 'C50 ' + n1(y - 30) + ' 52 ' + n1(y - 20) + ' 47 ' + n1(y - 14) + 'C40 ' + n1(y - 18) + ' 35 ' + n1(y - 12) + ' 33 ' + n1(y - 4) + 'C26 ' + n1(y - 8) + ' 22 ' + n1(y) + ' 22 ' + n1(y + 8) + 'Z', x = pa(d, c, INK, 3.2) + pa('M14 ' + n1(y) + 'Q26 ' + n1(y - 24) + ' 50 ' + n1(y - 32) + 'M20 ' + n1(y - 4) + 'L40 ' + n1(y - 16), 0, 'rgba(42,27,61,.4)', 2.4); return '<g class="dgWing" style="transform-origin:0 ' + n1(y + 6) + 'px">' + x + '<g transform="scale(-1 1)">' + x + '</g></g>'; }
  function horns(a, hh, gold) { var m = (a[0] + a[1]) / 2, w = Math.max(9, (a[1] - a[0]) / 2 + 2), y = -hh - 6; return [-1, 1].map(function (k) { return pa('M' + n1(m + k * (w - 6)) + ' ' + n1(y) + 'Q' + n1(m + k * (w + 1)) + ' ' + n1(y - 10) + ' ' + n1(m + k * (w - 2)) + ' ' + n1(y - 20) + 'Q' + n1(m + k * (w + 11)) + ' ' + n1(y - 12) + ' ' + n1(m + k * (w + 5)) + ' ' + n1(y + 3) + 'Z', gold ? '#ffd23e' : '#fff3cf', INK, 3); }).join(''); }
  function snout(a, hh, col) { var x = a[0] - 11, y = -hh * 0.3; return pa('M' + n1(x - 5) + ' ' + n1(y - 4) + 'q-12 -4 -14 -14M' + n1(x - 4) + ' ' + n1(y + 6) + 'q-12 4 -17 -2', 0, INK, 2.8) + '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="13" ry="10.5" fill="' + col + '" stroke="' + INK + '" stroke-width="3.2"/><circle cx="' + n1(x - 6) + '" cy="' + n1(y - 3) + '" r="1.9" fill="' + INK + '"/><circle cx="' + n1(x) + '" cy="' + n1(y - 4) + '" r="1.9" fill="' + INK + '"/>'; }
  function spikes(G0, hh) { return G0.slice(1).map(function (a) { var m = (a[0] + a[1]) / 2, y = -hh - 7; return pa('M' + n1(m - 8) + ' ' + n1(y) + 'L' + n1(m + 2) + ' ' + n1(y - 13) + 'L' + n1(m + 8) + ' ' + n1(y) + 'Z', '#ffd23e', INK, 2.8); }).join(''); }
  function plank(hw) { return pa('M' + n1(-hw - 16) + ' 17L' + n1(hw + 16) + ' 17L' + n1(hw + 11) + ' 26L' + n1(-hw - 11) + ' 26Z', '#d9a862', INK, 3) + pa('M' + n1(-hw - 2) + ' 21.5L' + n1(hw + 2) + ' 21.5', 0, '#b9824a', 2); }
  function scaled(st) { var b = HW.bbox(st), w = Math.max(4, b[2] - b[0]), h = Math.max(4, b[3] - b[1]), s = Math.min(50 / h, 150 / w), cx = (b[0] + b[2]) / 2; return { s: s, cx: cx, by: b[3], hw: Math.max(12, w * s / 2), hh: Math.max(22, h * s), f: function (l) { return l.map(function (q) { return q.map(function (a) { return [(a[0] - cx) * s, (a[1] - b[3]) * s]; }); }); } }; }
  function groups(P) { var g = []; P.forEach(function (q) { var l = 1e9, r = -1e9; q.forEach(function (a) { l = Math.min(l, a[0]); r = Math.max(r, a[0]); }); if (r - l < 3 && g.length) { var y = q.map(function (a) { return a[1]; }), H = Math.max.apply(null, y) - Math.min.apply(null, y); if (H < 14) return; } var hit = g.filter(function (x) { return l < x[1] - 2 && r > x[0] + 2; }); hit.forEach(function (x) { l = Math.min(l, x[0]); r = Math.max(r, x[1]); }); g = g.filter(function (x) { return hit.indexOf(x) < 0; }); g.push([l, r]); }); return g.sort(function (a, b) { return a[0] - b[0]; }); }
  /* 完整的龍：原本的隊員（裝備都在）加上身體、尾巴、角、翅膀 */
  function whole(h, ink, o) {
    var st = typeof ink === 'string' ? Pad.unpack(ink) : ink; if (!st || !st.length) return h; var m = scaled(st), g = groups(m.f(st)); if (g.length < 2) return h; var gr = D.grow(g.length, days(ink)), col = o.col || '#6d5bd0', u, i, at;
    u = (gr.wing ? wings(m.hh, gr) : '') + tail(m.hw + 8, m.hh, col) + (gr.horn ? horns(g[0], m.hh, gr.gold) : '') + (g.length > 2 ? spikes(g, m.hh) : ''); for (i = g.length - 1; i >= 0; i--) u += ball(g[i], m.hh, col); u += snout(g[0], m.hh, col); if (o.box && now && wrote(now.q)) u += plank(m.hw);
    // 臉搬到第一節的頭頂上（不要蓋到孩子寫的數字），頭上的裝備跟著往上
    i = h.indexOf('<g class="fc">'); if (i >= 0) { var e = i, dp = 0, re = /<g\b|<\/g>/g, t; re.lastIndex = i; while ((t = re.exec(h))) { dp += t[0] === '</g>' ? -1 : 1; if (!dp) { e = re.lastIndex; break; } } h = h.slice(0, i) + '<g class="fc">' + eyes((g[0][0] + g[0][1]) / 2, -m.hh - 11, o.mood) + '</g>' + h.slice(e); }
    h = h.replace('<g class="band">', '<g class="band" transform="translate(0 -23)">').replace(/translate\((\S+) (\S+)\) scale\(\.8\)">(?=<g class="hat"|<path d="M-17 1L|<path d="M-2 -15C)/, function (z, x, y) { return 'translate(' + x + ' ' + (y - 19) + ') scale(.8)">'; });
    at = h.indexOf('<g class="lg'); if (at < 0) at = h.indexOf('<g class="ar'); if (at < 0) return h; h = h.slice(0, at) + u + h.slice(at); if (o.box) return h;
    return h.replace(/viewBox="([^"]+)" style="aspect-ratio:[^;"]+/, function (z, v) { v = v.split(' ').map(Number); v[2] += 20; v[0] -= 2; var up = gr.wing ? 24 : 16; v[1] -= up; v[3] += up; return 'data-dg="1" viewBox="' + v.map(n1).join(' ') + '" style="aspect-ratio:' + n1(v[2]) + '/' + n1(v[3]); });
  }
  /* 一節一節分開的龍。l：[{ a [左, 右], p 筆畫（已經縮放好）, st 'ok'|'bad'|'gap'|'in' 剛接上, blue }] */
  function eyes(m, y, mood) { return [-1, 1].map(function (k) { var x = m + k * 7; return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="6.6" fill="#fff" stroke="' + INK + '" stroke-width="2.6"/>' + (mood === 'happy' || mood === 'sleep' ? pa('M' + n1(x - 3.4) + ' ' + n1(y + 1.4) + 'q3.4 ' + (mood === 'happy' ? -5 : 4) + ' 6.8 0', 0, INK, 2.6) : mood === 'bad' ? pa('M' + n1(x - 3) + ' ' + n1(y - 3) + 'l6 6m0 -6l-6 6', 0, INK, 2.2) : '<circle cx="' + n1(x + 1) + '" cy="' + n1(y) + '" r="3.2" fill="' + INK + '"/>') + (mood === 'fierce' ? pa('M' + n1(x + k * 6.5) + ' ' + n1(y - 8) + 'L' + n1(x - k * 4.5) + ' ' + n1(y - 4), 0, INK, 3.4) : ''); }).join(''); }
  function apart(l, m, o) {
    var h = '', last = l.length - 1, hw = m.hw, low = ''; l.slice().reverse().forEach(function (s, z) {
      var i = last - z, c = (s.a[0] + s.a[1]) / 2, on = s.st !== 'gap', out = s.st === 'bad' || !on, col = s.st === 'bad' ? '#ff9c8a' : o.col, x = ''; if (out) h += ball(s.a, m.hh, 'rgba(255,255,255,.35)', ' stroke-dasharray="5 6" opacity=".75"'); if (!on) { h += '<text x="' + n1(c) + '" y="' + n1(-m.hh * 0.28) + '" text-anchor="middle" font-size="30" font-weight="900" fill="#e5383b">？</text>'; return; }
      if (i === last) x += tail(s.a[1] + 6, m.hh, col); if (!i && o.grow.horn) x += horns(s.a, m.hh); [-6, 6].forEach(function (k) { x += pa('M' + n1(c + k) + ' 2L' + n1(c + k) + ' 11', 0, INK, 5) + '<ellipse cx="' + n1(c + k * 1.2) + '" cy="13" rx="6" ry="4" fill="' + col + '" stroke="' + INK + '" stroke-width="2.6"/>'; });
      x += ball(s.a, m.hh, col); if (!i) x += snout(s.a, m.hh, col); var d = s.p.map(function (q) { return Pad.path(q); }).join(''); x += pa(d, 0, INK, 15) + pa(d, 0, SKIN, 10.5) + pa(d, 0, s.blue ? '#2563c9' : '#23262f', 5.4) + eyes(c, -m.hh - 10, s.st); x = '<g class="sg ' + s.st + '" style="--i:' + i + '">' + x + '</g>'; if (s.st === 'bad') low += x; else h += x;
    }); h += low; // 掉下來的在最前面
    if (o.dot != null) h += '<circle cx="' + n1(o.dot) + '" cy="0" r="4.4" fill="' + INK + '" stroke="' + SKIN + '" stroke-width="2.4"/>'; if (o.plank) h += plank(hw);
    if (o.box) return '<svg class="cw m-idle dgB' + (o.set ? ' set' : '') + '" viewBox="0 0 ' + n1(o.box[0]) + ' ' + n1(o.box[1]) + '" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><g class="cb0"><g transform="translate(' + n1(m.cx) + ' ' + n1(m.by) + ') scale(' + (1 / m.s).toFixed(3) + ')">' + h + '</g></g></svg>';
    var W = hw + 34, H = m.hh + 34, big = Math.min(100, 540 / l.length); return '<svg class="cw m-idle dgB' + (o.set ? ' set' : '') + '" viewBox="' + [-W, -H, W * 2 + 14, H + 34].map(n1).join(' ') + '" style="aspect-ratio:' + n1(W * 2 + 14) + '/' + n1(H + 34) + ';height:' + n1(big) + '%;margin-top:' + n1((100 - big) * 0.5) + '%" aria-hidden="true"><g class="cb0">' + h + '</g></svg>';
  }
  function broken(q, f, o) { var st = q.pads[0].strokes(), m = scaled(st), l = f.g.map(function (g, i) { var P = m.f(g.st), b = HW.bbox(P); return { a: [b[0], b[2]], p: P, st: f.bad.indexOf(i) >= 0 ? 'bad' : 'ok' }; }), n = l.length; return apart(l, m, { col: o.col, box: o.box, plank: wrote(q), grow: D.grow(n, 1), set: !o.box }); }
  var svg0 = Crew.svg; Crew.svg = function (ink, o) {
    if (!o || !o.dig || o.words > 1) return svg0(ink, o); var s = o.box ? now : fix; if (o.hurt === 'calc' && s && s.info && s.info.g.length > 1) return broken(s.q, s.info, o); var h = svg0(ink, o); return o.hurt ? h : whole(h, ink, o);
  };

  /* ---------- 訂正：補好一位，接回一節 ---------- */
  var A0 = { '＋': 'dgAdd', '－': 'dgSub', '×': 'dgMul', '÷': 'dgDiv' };
  function calm(a, b) { return F.calm ? a : b; }
  function far(q, r) { return !!q.it.expr && !(window.Mark && Mark.digit && Mark.digit(q, r || q.res)); } // 應用題不是接直式救援的（算式不對、要分兩步算）：不說「哪一位掉了」，等一下不是那樣救
  var moan0 = G.moan; G.moan = function (q, r, at, kd) { var f = kd === 'calc' && !at && D.info(q, r); if (!f || f.dot || far(q, r)) return moan0 ? moan0(q, r, at, kd) : ''; setTimeout(function () { F.snd('squeak'); }, 300); return '我們沒錯啦！<br>是<b>' + f.name + '</b>掉下來了。'; };
  G.on('face', function (x) { if (!x.ok && now && now.info && now.info.g.length && !F.calm) { setTimeout(function () { F.snd('cork'); }, 620); setTimeout(function () { F.snd('splat'); }, 860); } });
  G.cure = function (q) {
    var f, v = V.parse(q.it); if (q.kd !== 'calc' && !(q.kd === 'blank' && v)) return null; f = q.bad ? null : D.info(q, q.res); if (f && (f.dot || far(q, q.res))) f = null;
    return { t: f && v ? '把掉下來的接回去' : q.kd === 'blank' ? '把龍算出來' : '再算一次', look: f && v ? '只有<b>' + f.name + '</b>掉了，算對就接回去！' : v ? '算對一位，我就長一節！' : f ? '算式是對的，是<b>' + f.name + '</b>怪怪的。' : '是哪一步怪怪的？', write: v ? '身體接好了，站穩！' : '你算，我準備甩尾！', mv: A0[op(q.it)], end: '接好了！看我甩尾！' };
  };
  function sym(d) { return HW.SYM[d][0].split('|').map(function (s) { return s.trim().split(/\s+/).map(function (p) { return p.split(',').map(Number); }); }); }
  function norm(st, w) { var b = HW.bbox(st), h = Math.max(b[3] - b[1], 6), s = Math.min(46 / h, 40 / Math.max(b[2] - b[0], 4)); return st.map(function (q) { return q.map(function (p) { return [(p[0] - b[0]) * s, (p[1] - b[1]) * s]; }); }); }
  /* 每一節排成一排。回傳 { l 給 apart 用的, m, all 全部的筆畫（有小數點） } */
  function line(R) {
    var x = 0, l = [], dot = null; R.segs.forEach(function (s, i) { if (i === R.int) { dot = x + 3; x += 15; } var P = s.st === 'gap' ? null : norm(s.ink || sym(s.d)), w = P ? HW.bbox(P)[2] : 24, h = P ? HW.bbox(P)[3] : 46, dy = 46 - h; w = Math.max(w, 6); l.push({ x: x, w: w, P: P && P.map(function (q) { return q.map(function (p) { return [p[0] + x, p[1] + dy]; }); }), s: s }); x += w + 17; }); x -= 17;
    return { l: l.map(function (z) { return { a: [z.x - x / 2, z.x + z.w - x / 2], p: z.P && z.P.map(function (q) { return q.map(function (p) { return [p[0] - x / 2, p[1] - 46]; }); }), st: z.s.st, blue: z.s.blue }; }), m: { hh: 46, hw: x / 2 }, dot: dot == null ? null : dot - x / 2, all: function () { var o = []; l.forEach(function (z) { o = o.concat(z.P); }); if (dot != null) o.push([[dot - 1, 42], [dot + 2, 46], [dot - 1, 47]]); return { st: o, w: x, h: 47 }; } };
  }
  function draw(R) { var y = line(R); R.me.innerHTML = apart(y.l, y.m, { col: Mon.color(R.q.m), dot: y.dot, set: true, grow: D.grow(R.segs.length, 1) }); }
  function say(R, t) { var e = R.talk; if (!e) return; e.innerHTML = t; F.bump(e, 1.06); }
  V.on = function (k, x) {
    if (!fix || fix.q.it !== x.it) return; var R = fix;
    if (k === 'start') {
      var pn = x.body.parentNode, w = String(x.v.ans), c, f = R.info, sp = f && f.g.length ? f : null, as = x.res && x.res.boxes[0].as || ''; R.v = x.v; R.o = x.o; R.me = pn.querySelector('.stage .me'); R.talk = pn.querySelector('.stage .talk'); R.int = w.indexOf('.') > 0 ? w.indexOf('.') : -1; R.off = x.o.d ? x.o.d - (w.split('.')[1] || '').length : 0; R.lead = !R.q.bad && !!R.me;
      R.segs = w.replace('.', '').split('').map(function (d, i, a) { c = a.length - 1 - i + R.off; var ok = R.q.bad ? true : x.o.div ? x.o.lines[i].done : x.o.steps[0].wide ? !!sp && sp.bad.indexOf(i) < 0 : !!x.o.as && x.o.wrong.indexOf(c) < 0, g = sp && sp.g[i]; if (R.q.bad) { var z = D.split(R.q.pads[0].strokes(), w); g = z && z.g[i]; } return { d: d, st: ok ? 'ok' : g && sp.bad.indexOf(i) >= 0 ? 'bad' : 'gap', ink: g ? g.st : null }; });
      if (R.lead) draw(R); return;
    }
    if (k === 'good') {
      var s = x.s, st = Pad.unpack(x.ink), hit = [], n = R.segs.length, z2; if (s.k === 'r') { R.rem = st; } else if (s.k === 'q') { if (R.segs[s.L.n]) { R.segs[s.L.n].ink = st; hit.push(R.segs[s.L.n]); } if (!s.L.r && !s.L.t) R.rem = null; }
      else if (s.wide) { if (s.want === R.v.ans) { z2 = D.split(st, s.want); R.segs.forEach(function (g, i) { if (z2) g.ink = z2.g[i].st; else g.ink = null; if (g.st !== 'ok' || z2) hit.push(g); }); } else say(R, s.ask + '對了！'); } else { var g1 = R.segs[n - 1 - (s.c - R.off)]; if (g1) { g1.ink = st; hit.push(g1); } }
      if (!hit.length) return; hit.forEach(function (g) { g.st = 'in'; g.blue = 1; }); var lf = R.segs.filter(function (g) { return g.st === 'bad' || g.st === 'gap'; }).length; F.snd('cork'); setTimeout(function () { F.snd('stamp'); }, calm(0, 150)); if (R.lead) { draw(R); hit.forEach(function (g) { g.st = 'ok'; }); say(R, '喀！' + (s.wide ? '全部' : s.k ? '這一節' : s.ask) + '接好了！' + (lf ? '<br>還有 ' + lf + ' 節' : '')); }
      return;
    }
    /* 全部接好了：答案已經在那裡，直接放進格子批改 */
    if (k === 'again' && R.segs) setTimeout(function () {
      if (!x.body.isConnected) return; var l = Pad.list().filter(function (p) { return x.body.contains(p.cv) && !p.o.work; }), yes = x.body.querySelector('.yes'), ok = l.length > 0;
      l.forEach(function (p) { var i = p.el.hasAttribute('data-n') ? +p.el.getAttribute('data-n') : R.q.badBox || 0, a = null, K, s, W = 100 * p.w / Math.max(p.w, p.h), H = 100 * p.h / Math.max(p.w, p.h); if (!p.empty()) { ok = false; return; } if (!i && R.segs.every(function (g) { return g.st === 'ok' || g.st === 'in'; })) a = line(R).all(); else if (i && R.rem) { s = norm(R.rem); var b = HW.bbox(R.rem), q = 46 / Math.max(6, b[3] - b[1]); a = { st: R.rem.map(function (z) { return z.map(function (c) { return [(c[0] - b[0]) * q, (c[1] - b[1]) * q]; }); }), w: (b[2] - b[0]) * q, h: 46 }; }
        if (a) { K = Math.min(W * 0.86 / Math.max(a.w, 10), H * 0.7 / a.h); p.load(Pad.pack(a.st.map(function (z) { return z.map(function (c) { return [(W - a.w * K) / 2 + c[0] * K, (H - a.h * K) / 2 + c[1] * K]; }); }), true)); p.setInk('#2563c9'); p.el.classList.add('has'); if (p.check(p.o.want).v !== 'ok') { p.clear(); p.setInk('#33384a'); a = null; } } if (!a) ok = false; });
      var h = x.body.querySelector('h3'); if (!ok || !yes) { if (h) h.textContent = '補好了！把答案整個寫一次'; return; } if (h) h.textContent = '接好了！'; x.body.classList.add('dgDone'); setTimeout(function () { if (x.body.isConnected) yes.click(); }, calm(120, 200));
    }, 30);
  };
  var fix0 = Sheet.fix; Sheet.fix = function (q, res, o) { fix = { q: q, info: q.bad ? null : D.info(q, res || q.res) }; if (fix.info && fix.info.dot) fix.info = null; return fix0.call(Sheet, q, res, o); };

  /* ---------- 甩尾巴：四種 ---------- */
  Object.assign(Moves.LIST, { dgAdd: { n: '接長甩尾！', only: 'dragon' }, dgSub: { n: '掃堂尾！', only: 'dragon' }, dgMul: { n: '三倍甩尾！', only: 'dragon' }, dgDiv: { n: '上下夾擊！', only: 'dragon' } });
  var pick0 = Moves.pick, run0 = Moves.run;
  Moves.pick = function (lv, o) { if (o && o.num && !o.board && now && G.phase === 'grade' && !$pn() && String(now.q.it.boxes[0].want).length > 1 && now.q.it.boxes[0].k === 'num') { var m = A0[op(now.q.it)]; if ((o.last || []).slice(-1)[0] !== m) return m; } return pick0(lv, o); };
  function $pn() { return !!document.querySelector('.pnBg'); }
  function go(e, fr, ms, o) { if (!e || F.calm) return Promise.resolve(); var a = e.animate(fr, Object.assign({ duration: ms, easing: 'ease-out', fill: 'forwards' }, o)); return new Promise(function (r) { a.onfinish = r; setTimeout(r, ms + ((o || {}).delay || 0) + 80); }); }
  function whip(x, y, len, w, d, col, seg) { // 一條大尾巴，根部在 x,y
    var e = document.createElement('div'), h = '', i, n = seg || 5; for (i = 0; i < n; i++) h += '<ellipse cx="' + n1(14 + i * 128 / n) + '" cy="30" rx="' + n1(150 / n * 0.72) + '" ry="' + n1(20 - i * 9 / n) + '" fill="' + col + '" stroke="' + INK + '" stroke-width="4"/>'; h += pa('M136 30L150 8L196 30L150 52Z', '#ffd23e', INK, 4);
    e.style.cssText = 'position:absolute;left:' + x + 'px;top:' + (y - w / 2) + 'px;width:' + len + 'px;height:' + w + 'px;transform-origin:0 50%'; e.innerHTML = '<svg viewBox="0 0 200 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible">' + h + '</svg>'; F.layer().appendChild(e); setTimeout(function () { e.remove(); }, 1500); return e;
  }
  Moves.run = async function (name, A, B, o) {
    if (['dgAdd', 'dgSub', 'dgMul', 'dgDiv'].indexOf(name) < 0) return run0.apply(this, arguments); if (F.calm) { F.snd('hit'); return { out: 'up' }; }
    var a = F.at(A), b = F.at(B), k = (o || {}).k || 1, d = b[0] < a[0] ? -1 : 1, X = b[0] - a[0], Y = b[1] - a[1], q = (fix && $pn() ? fix.q : now ? now.q : null), col = q ? Mon.color(q.m) : '#6d5bd0', L = Math.max(120, Math.sqrt(X * X + Y * Y) + 34), base = Math.atan2(Y, X) * 180 / Math.PI, w = 58;
    function rot(e, l, ms, ot) { return go(e, l.map(function (z) { return { transform: 'rotate(' + n1(base + d * z[0]) + 'deg) scale(' + z[1] + ',' + (z[2] || 1) + ')', opacity: z[4] == null ? 1 : z[4], offset: z[3] }; }), ms, ot); }
    function bye(l) { l.forEach(function (e) { go(e, [{ opacity: 1 }, { opacity: 0 }], 130); setTimeout(function () { e.remove(); }, 160); }); }
    function lean(ms) { return go(A, [{ transform: 'none' }, { transform: 'translate(' + -d * 16 + 'px,4px) rotate(' + -d * 12 + 'deg) scale(1.06,.92)', offset: 0.55, easing: 'ease-in' }, { transform: 'translate(' + d * 20 + 'px,-6px) rotate(' + d * 12 + 'deg) scale(1.1)' }], ms); }
    var t, l;
    if (name === 'dgAdd') { t = whip(a[0], a[1], L, w, d, col, 6); lean(560 * k); [0, 1, 2].forEach(function (i) { setTimeout(function () { F.snd('pop'); }, i * 110 * k); }); await rot(t, [[-70, 0.3], [-76, 0.55, 1.1, 0.2], [-78, 0.55, 1, 0.3], [-82, 0.85, 1.1, 0.42], [-86, 1.15, 1, 0.66], [0, 1]], 560 * k, { easing: 'ease-in' }); F.snd('stamp'); setTimeout(function () { bye([t]); }, 150); return { out: 'flat' }; }
    if (name === 'dgSub') { t = whip(a[0], a[1] + 10, L, w * 0.8, d, col, 5); F.snd('swish'); go(A, [{ transform: 'none' }, { transform: 'translateY(8px) scale(1.12,.8)', offset: 0.4 }, { transform: 'rotate(' + -d * 360 + 'deg)' }], 460 * k); await rot(t, [[150, 0.5, 0.7], [100, 0.9, 1, 0.45], [0, 1.02]], 420 * k, { easing: 'ease-in' }); F.snd('swish'); setTimeout(function () { bye([t]); }, 110); return { out: 'spin' }; }
    if (name === 'dgMul') { l = [-50, -80, -110].map(function (z, i) { return whip(a[0], a[1], L, w * 0.85, d, col, 5); }); lean(420 * k); l.forEach(function (e, i) { e.style.opacity = 0; rot(e, [[-40, 0.2, 1, 0, 0], [-60 - i * 28, 1, 1, 0.45, 1], [i * 5 - 5, 1]], 420 * k, { delay: i * 95 * k, easing: 'ease-in' }); setTimeout(function () { F.snd('hit'); F.shake(B, 6 + i * 3); }, (400 + i * 95) * k); }); await F.wait(620 * k); setTimeout(function () { bye(l); }, 120); return { out: 'up' }; }
    l = [whip(a[0], a[1], L, w * 0.8, d, col, 5), whip(a[0], a[1], L, w * 0.8, d, col, 5)]; F.snd('swish'); lean(460 * k); rot(l[1], [[10, 0.3], [70, 1.05, 1, 0.55], [7, 1]], 460 * k, { easing: 'ease-in' }); await rot(l[0], [[-10, 0.3], [-70, 1.05, 1, 0.55], [-7, 1]], 460 * k, { easing: 'ease-in' }); F.snd('stamp'); setTimeout(function () { bye(l); }, 160); return { out: 'flat' };
  };

  /* ---------- 直式區：印好位值 ---------- */
  var S1 = ['個', '十', '百', '千', '萬', '十萬', '百萬', '千萬', '億'], S2 = ['十分', '百分', '千分'];
  /* 慢慢放手：這種題目 0＝沒對過（位值、小數點的線都印好）、1＝對過一天（只剩格子）、2＝對過兩天（空白框，自己對齊）。上次寫錯、還在睡的，再從頭印 */
  function step(it) { var o = G.crew.team['n:' + it.id]; return !o || G.napping(o) ? 0 : Math.min(2, o.t || 0); }
  function cols(v, known) {
    var l = [], i, a = v.a.split('.'), b = v.b.split('.'), d = Math.max((a[1] || '').length, (b[1] || '').length), n = v.op === '×' ? v.a.length + v.b.length : v.op === '÷' ? v.a.length : Math.max(a[0].length, b[0].length) + 1; for (i = n - 1; i >= 0; i--) l.push('<s><u>' + (S1[i] || '') + '</u></s>'); for (i = 0; i < d; i++) l.push('<s' + (i ? '' : ' class="dp"') + '><u>' + S2[i] + '</u></s>'); if (v.op === '÷') l.unshift('<s class="dv"></s>', '<s class="dv"></s>'); return '<i class="pvs' + (known ? ' bare' : '') + '" style="--n:' + l.length + '">' + l.join('') + '</i>';
  }
  var html0 = Paper.html; Paper.html = function (it, no) {
    var h = html0(it, no), v = it.type === 'num' && it.calc && !it.word && V.parse(it), at, z, s; if (!v) return h; at = h.indexOf('<span class="work grid"'); if (at < 0) return h; s = step(it); z = h.slice(at).replace('</em></span>', '</em>' + (s > 1 ? '<i class="pvN">這種你會了，自己對齊！</i>' : cols(v, s)) + '</span>').replace('class="work grid"', 'class="work grid pv' + (s > 1 ? ' pvO' : '') + (v.op === '÷' || v.op === '×' && v.b.length > 1 ? ' tall' : '') + '"'); return h.slice(0, at) + '<span class="calc' + (it.boxes.length > 1 ? ' two' : '') + '">' + z + '</span>';
  };

  /* 數學卷至少兩題直式計算（加減一題、乘除一題，照日期換），不夠才補 */
  var AS = ['ma:addsub', 'ma:decSub', 'ma:decAdd'], MD = ['ma:mul41', 'ma:div41', 'ma:mul22', 'ma:div22', 'ma:mul32', 'ma:div32'], want0 = G.want;
  G.want = function (s) {
    var l = want0 ? want0(s) : []; if (s !== 'ma') return l; var n = Daily.papers(), d = G.today, add = [], have = G.back('ma').concat(l).map(function (r) { return r.id; });
    [AS, MD].forEach(function (g) { if (g.some(function (x) { return have.indexOf(x) >= 0; })) return; for (var i = 0, c; i < g.length; i++) { c = G.bankCard(g[(d + n + i) % g.length]); if (c && SRS.unitOn(G.st, c.u, c.later)) { add.push({ id: c.id, as: 'num' }); return; } } });
    var mine = l.filter(function (x) { return AS.concat(MD).indexOf(x.id) >= 0; }); return add.concat(mine, l.filter(function (x) { return mine.indexOf(x) < 0; }));
  };

  /* 名片：什麼時候會再長大 */
  G.on('card', function (x) { var o = x.o, t; if (o.kd !== 'num') return; var n = groups(Pad.unpack(o.ink)).length; if (n < 2) return; var g = D.grow(n, o.t); t = !g.horn ? '這種題目再對 1 天，龍就長角。' : !g.wing ? '這種題目再對 ' + (3 - o.t) + ' 天，龍就長翅膀。' : g.gold ? '' : '再對 ' + ((n >= 5 ? 3 : 6) - o.t) + ' 天，翅膀變金色。'; var e = G.$('.tip', x.p.body); if (e && t) e.insertAdjacentHTML('beforeend', '<br>' + t); });
})();
