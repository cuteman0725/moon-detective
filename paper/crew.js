/* =====================================================================
   隊員（SVG 角色）：身體就是孩子自己寫的筆跡，加上眼睛、手腳和裝備
     Crew.svg(筆跡, { lv:1～6, mood, col, box, dig, cls, still, … }) → SVG 字串
         筆跡   Pad.save() 的字串，或 pad.strokes()
         box    [寬, 高]：畫在原本的格子裡（位置和孩子寫的一模一樣，字才會像「站起來」）。不給就是一個可以放在任何地方的小人
         dig    數字：每一個數字各有兩隻腳，排成一條龍
         words  語詞有幾個字（一個字兩隻腳）
         hat    戴著帽子（應用題的單位）　board 站在滑板上（應用題的算式）　cap 隊長（胸口有星星）　patch 貼著 OK 繃
         hurt   哪裡怪怪的：few 少一筆（少一隻手）many 多一筆（那一筆紅紅的在晃）other 寫成別的字（被戴上假鬍子，as＝寫成誰）
                tone 聲調（圍巾＋走音）knot 看不清楚（打結）calc 算錯（拄拐杖）noexpr 沒算式（沒有腳）unit 沒單位（少一頂帽子）pick 號碼（拄拐杖）
         nick   掛在胸前的名牌 { i 筆跡, s 第幾種牌子 }　hold 手上拿哪一枝筆（不給就看筆跡是用哪枝筆寫的，鉛筆不拿）
         extra  [第幾筆]：多出來的那幾筆
     Crew.ghost(o)              還沒被寫出來的字（虛線的影子）
     Crew.nap(名牌, { col, patch })   睡著的隊員：整個蓋在棉被裡，只看得到眼睛和名牌（名牌放注音，不會洩題）
     Crew.eyes(筆跡, box, 動作)   寫考卷時，寫好的字偷偷睜開眼睛
     Crew.plate({ i, s })       名牌的 SVG 字串（大張的，cls 可以加）
     Crew.GEAR[1～6]            每一級的裝備 { n 名字, svg 小圖 }
     Crew.join([pad…])          好幾格的筆跡接成一條（語詞、數字和單位）
   表情：idle happy fierce worry dizzy sleep wow　動作：svg 加 class walk、wave、cheer（crew.css）
   座標：身體底部中間是 (0,0)，字的長邊縮放成 74。
   ===================================================================== */
(function (root) {
  'use strict';
  var C = {}, INK = '#2a1b3d', SKIN = '#fff8e6';
  function p(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function c(x, y, r, f, s, w, x2) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 3) + '"' : '') + (x2 || '') + '/>'; }
  function n(v) { return Math.round(v * 10) / 10; }
  function at(x, y) { return ' style="transform-origin:' + n(x) + 'px ' + n(y) + 'px"'; }

  /* ---------- 量身材：縮放、找腳的位置、找眼睛的位置（盡量不蓋到筆畫） ---------- */
  function measure(st, o) {
    var b = root.HW.bbox(st), w = Math.max(4, b[2] - b[0]), h = Math.max(4, b[3] - b[1]), s = o.dig || o.words > 1 ? Math.min(50 / h, 150 / w) : 74 / Math.max(w, h, 24), cx = (b[0] + b[2]) / 2, G = [], P;
    P = st.map(function (q) { return q.map(function (a) { return [(a[0] - cx) * s, (a[1] - b[3]) * s]; }); });
    var g = { P: P, s: s, cx: cx, by: b[3], hw: Math.max(12, w * s / 2), hh: Math.max(22, h * s), dots: [] };
    P.forEach(function (q) { for (var i = 0; i < q.length; i++) { g.dots.push(q[i]); if (!i) continue; var a = q[i - 1], z = q[i], L = Math.sqrt((z[0] - a[0]) * (z[0] - a[0]) + (z[1] - a[1]) * (z[1] - a[1])), k; for (k = 3; k < L; k += 3) g.dots.push([a[0] + (z[0] - a[0]) * k / L, a[1] + (z[1] - a[1]) * k / L]); } });
    /* 短短的筆畫（點）被臉蓋住就看不見了，找眼睛的位置時算重一點 */
    var tiny = []; P.forEach(function (q) { var b = root.HW.bbox([q]); if (Math.max(b[2] - b[0], b[3] - b[1]) < 24) tiny = tiny.concat(q); });
    if (o.dig) { // 一個數字一組（筆畫左右有重疊的是同一個數字）
      P.forEach(function (q) { var l = 1e9, r = -1e9; q.forEach(function (a) { l = Math.min(l, a[0]); r = Math.max(r, a[0]); }); if (r - l < 3 && G.length) return; var hit = G.filter(function (x) { return l < x[1] - 2 && r > x[0] + 2; }); hit.forEach(function (x) { l = Math.min(l, x[0]); r = Math.max(r, x[1]); }); G = G.filter(function (x) { return hit.indexOf(x) < 0; }); G.push([l, r]); });
      G.sort(function (a, z) { return a[0] - z[0]; });
    }
    if (o.words > 1) for (var z0 = 0; z0 < o.words; z0++) G.push([-g.hw + g.hw * 2 * z0 / o.words, -g.hw + g.hw * 2 * (z0 + 1) / o.words]); // 語詞：一個字一組
    g.legs = G.length > 1 ? [].concat.apply([], G.map(function (x) { var m = (x[0] + x[1]) / 2, d = Math.min(6, Math.max(4, (x[1] - x[0]) / 4)); return [m - d, m + d]; })) : [-Math.min(13, g.hw * 0.5), Math.min(13, g.hw * 0.5)];
    var head = G.length > 1 ? G[0] : [-g.hw, g.hw], R = g.R = Math.max(6, Math.min(9.5, Math.min(g.hh, G.length > 1 ? 60 : g.hw * 2.1) * 0.135)), mid = (head[0] + head[1]) / 2, best = null;
    [0.2, 0.28, 0.36, 0.44, 0.52, 0.6].forEach(function (fy) { [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].forEach(function (fx) { var x = mid + fx * (head[1] - head[0]), y = -g.hh * (1 - fy), v = Math.abs(fx) * 9 + Math.abs(fy - 0.3) * 14; function hit(d, w) { [-1, 1].forEach(function (k) { var dx = d[0] - x - k * R * 1.12, dy = d[1] - y; if (dx * dx + dy * dy < R * R * 1.1) v += w; }); if (Math.abs(d[0] - x) < 7 && Math.abs(d[1] - y - R - 6) < 5) v += w * 0.6; } g.dots.forEach(function (d) { hit(d, 1); }); tiny.forEach(function (d) { hit(d, 6); }); if (!best || v < best[0]) best = [v, x, y]; }); });
    g.ex = best[1]; g.ey = best[2]; g.top = 0; g.dots.forEach(function (d) { if (Math.abs(d[0] - g.ex) < 20) g.top = Math.min(g.top, d[1]); }); if (g.top > -g.hh * 0.55) g.top = -g.hh; g.top = Math.min(g.top, g.ey - R - 3); return g;
  }

  /* ---------- 臉 ---------- */
  function face(x, y, R, m) {
    var d = R * 1.12, h = '';
    [-1, 1].forEach(function (k) {
      var X = x + k * d, r = m === 'wow' ? R * 1.15 : R;
      if (m === 'happy' || m === 'sleep') { h += c(X, y, r, '#fff', INK, 2.6); h += m === 'happy' ? p('M' + n(X - r * 0.55) + ' ' + n(y + 1.5) + 'Q' + n(X) + ' ' + n(y - r * 0.95) + ' ' + n(X + r * 0.55) + ' ' + n(y + 1.5), 0, INK, 3) : p('M' + n(X - r * 0.6) + ' ' + n(y) + 'Q' + n(X) + ' ' + n(y + r * 0.8) + ' ' + n(X + r * 0.6) + ' ' + n(y), 0, INK, 2.8); return; }
      if (m === 'dizzy') { h += c(X, y, r, '#fff', INK, 2.6) + '<g class="spin"' + at(X, y) + '>' + p('M' + n(X) + ' ' + n(y) + 'q2 -3 4 0t-4 4.4t-6 -3t4 -7.4', 0, INK, 2) + '</g>'; return; }
      h += '<g class="ce"' + at(X, y) + '>' + c(X, y, r, '#fff', INK, 2.6) + '<g class="cp">' + c(X + (m === 'fierce' ? 1.5 : 0), y + (m === 'worry' ? 1 : 0), r * (m === 'wow' ? 0.36 : 0.52), INK) + c(X - r * 0.16, y - r * 0.18, r * 0.17, '#fff') + '</g></g>';
      if (m === 'fierce') h += p('M' + n(X + k * r * 1.1) + ' ' + n(y - r * 1.25) + 'L' + n(X - k * r * 0.8) + ' ' + n(y - r * 0.6), 0, INK, 4);
      if (m === 'worry') h += p('M' + n(X + k * r) + ' ' + n(y - r * 0.95) + 'L' + n(X - k * r * 0.5) + ' ' + n(y - r * 1.5), 0, INK, 3);
    });
    var my = y + R + 5, q = { happy: 'M-5 -1Q0 8 5 -1Z', fierce: 'M-5 1L5 1', worry: 'M-5 2Q-2.5 -2 0 1T5 0', dizzy: 'M-5 1Q-2 -3 0 1T5 1', wow: 'M-3 0a3 3.6 0 1 0 6 0a3 3.6 0 1 0 -6 0Z', sleep: 'M-2 1Q0 3 2 1', idle: 'M-4.5 0Q0 5 4.5 0' }[m];
    return h + '<g transform="translate(' + n(x) + ' ' + n(my) + ')">' + p(q, m === 'happy' || m === 'wow' ? '#c2314c' : 0, SKIN, 7.5) + p(q, m === 'happy' || m === 'wow' ? '#c2314c' : 0, INK, 2.8) + '</g>';
  }
  var BOLT = 'M3 -13L-7 2L-1 2L-4 13L7 -3L1 -3Z', STAR = 'M0 -7L2 -2.2L7 -2L3 1.4L4.4 6.6L0 3.6L-4.4 6.6L-3 1.4L-7 -2L-2 -2.2Z';
  C.CROWN = p('M-17 1L-20 -16L-9 -9L0 -20L9 -9L20 -16L17 1Z', '#ffd23e', INK, 3.4) + p('M-15 -3L15 -3', 0, '#e59a12', 3) + c(0, -9, 3, '#ff4f6d', INK, 2);
  function helmet(col) { return p('M-2 -15C-8 -28 8 -34 20 -24C12 -24 8 -20 4 -13Z', '#f0532d', INK, 3) + p('M-19 3C-19 -20 19 -20 19 3Z', '#dfe8f1', INK, 3.4) + p('M-19 3L19 3', 0, INK, 6) + p('M-17 3L17 3', 0, '#9fb2c6', 3) + p('M-11 -6Q-8 -11 -3 -12', 0, '#fff', 2.6); }
  function hat() { return p('M-26 3Q0 11 26 3Q18 -3 16 -4C14 -22 -14 -22 -16 -4Q-18 -3 -26 3Z', '#ffd23e', INK, 3.2) + p('M-16 -4Q0 3 16 -4', 0, '#e8372c', 3.6); }
  C.board = function () { return '<g class="bdr">' + p('M-46 14Q-40 20 -32 20L32 20Q40 20 46 14', 0, INK, 9) + p('M-46 14Q-40 20 -32 20L32 20Q40 20 46 14', 0, '#ff7f6a', 4.4) + c(-24, 28, 5.5, '#ffd23e', INK, 3) + c(24, 28, 5.5, '#ffd23e', INK, 3) + '</g>'; };

  /* ---------- 名牌、手上的筆 ---------- */
  var PLATE = [ // 四種牌子：木牌、布條、星星牌、雲朵牌。中間都是 -30～30 × -13～13 可以寫字
    { h: p('M-32 -14L32 -14Q36 -14 36 -10L36 10Q36 14 32 14L-32 14Q-36 14 -36 10L-36 -10Q-36 -14 -32 -14Z', '#f6d9a4', INK, 3) + p('M-33 8Q-10 5 8 9T33 7', 0, '#d9a862', 2) },
    { h: p('M-44 -9L-30 -9L-30 13L-44 13L-38 2Z', '#c2314c', INK, 2.6) + p('M44 -9L30 -9L30 13L44 13L38 2Z', '#c2314c', INK, 2.6) + p('M-34 -14L34 -14L34 11L-34 11Z', '#ffe1dc', INK, 3) },
    { h: p('M0 -15L34 -15L44 0L34 15L-34 15L-44 0L-34 -15Z', '#ffe58a', INK, 3) + c(-37, 0, 2.6, '#e59a12') + c(37, 0, 2.6, '#e59a12') },
    { h: p('M-30 13C-44 13 -45 -5 -33 -6C-34 -18 -17 -20 -12 -13C-7 -21 9 -21 13 -13C19 -20 34 -17 32 -6C45 -5 44 13 30 13Z', '#dff2ff', INK, 3) }];
  function inkIn(t, W, H, w) { // 把筆跡縮放到 W×H 裡面（中心在 0,0）
    var st = root.Pad.unpack(t); if (!st.length) return ''; var b = root.HW.bbox(st), s = Math.min(W / Math.max(8, b[2] - b[0]), H / Math.max(8, b[3] - b[1])), pen = root.Pens ? root.Pens.split(t).pen : 'p';
    return '<g fill="none" stroke="#23262f" stroke-width="' + n(w / s) + '" stroke-linecap="round" stroke-linejoin="round" transform="scale(' + s.toFixed(3) + ') translate(' + n(-(b[0] + b[2]) / 2) + ' ' + n(-(b[1] + b[3]) / 2) + ')">' + (pen !== 'p' ? root.Pens.paths(pen, st, w / s) : st.map(function (q) { return '<path d="' + root.Pad.path(q) + '"/>'; }).join('')) + '</g>';
  }
  function plate(t) { return PLATE[(t.s || 0) % 4].h + inkIn(t.i, 58, 21, 2.9); }
  C.plate = function (t, cls) { return '<svg class="nplate ' + (cls || '') + '" viewBox="-47 -21 94 40" aria-hidden="true">' + plate(t) + '</svg>'; };
  C.inkIn = inkIn;
  function held(id, x, y) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(200)"><g class="pn1">' + root.Pens.icon(id).replace('<svg ', '<svg x="-14" y="-24" width="28" height="58" ') + '</g></g>'; }

  /* ---------- 整個人 ---------- */
  function build(st, o) {
    var g = measure(st, o), lv = o.lv || 0, hw = g.hw, hh = g.hh, col = o.col || '#6d5bd0', hu = o.hurt || '', m = o.mood || 'idle', h = '', sy = -hh * 0.44, top = g.top, xs = typeof o.extra === 'string' ? o.extra : '' /* extra 是字串＝名牌（Game.plate()），畫在胸前 */, ex = xs || !o.extra ? [] : o.extra, noLeg = hu === 'noexpr';
    if (lv >= 6) h += '<g class="aura">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return '<path transform="translate(0 ' + n(-hh / 2) + ') rotate(' + i * 30 + ')" d="M-7 -' + n(hh * 0.5) + 'L0 -' + n(hh * 0.5 + 34) + 'L7 -' + n(hh * 0.5) + 'Z" fill="#ffd23e" opacity=".75"/>'; }).join('') + '</g>';
    if (lv >= 2 && !noLeg) h += '<g class="cape"' + at(0, -hh * 0.7) + '>' + p('M' + n(-hw * 0.5) + ' ' + n(-hh * 0.74) + 'C' + n(-hw - 8) + ' ' + n(-hh * 0.4) + ' ' + n(-hw - 17) + ' -6 ' + n(-hw - 13) + ' 7Q' + n(-hw * 0.5) + ' 0 0 7Q' + n(hw * 0.5) + ' 0 ' + n(hw + 13) + ' 7C' + n(hw + 17) + ' -6 ' + n(hw + 8) + ' ' + n(-hh * 0.4) + ' ' + n(hw * 0.5) + ' ' + n(-hh * 0.74) + 'Z', col, INK, 3.4) + '</g>';
    // 腳
    if (!noLeg) g.legs.forEach(function (x, i) { var k = x < 0 ? -1 : 1, z = g.legs.length > 2 ? 0.75 : 1; var y0 = g.dots.reduce(function (v, d) { return Math.abs(d[0] - x) < 7 ? Math.max(v, d[1]) : v; }, -hh * 0.6) - 3; h += '<g class="lg ' + (i % 2 ? 'b' : 'a') + '"' + at(x, y0) + '>' + p('M' + n(x) + ' ' + n(y0) + 'L' + n(x) + ' 11', 0, INK, 5.5 * z) + (lv >= 5 ? p('M' + n(x - 5) + ' 4L' + n(x + 5) + ' 4L' + n(x + 5) + ' 10Q' + n(x + k * 3 + 9) + ' 11 ' + n(x + k * 3 + 8) + ' 17L' + n(x - 6 + k * 2) + ' 17Z', '#ffd23e', INK, 2.8) : '<ellipse cx="' + n(x + k * 2) + '" cy="13" rx="' + 7.5 * z + '" ry="' + 4.8 * z + '" fill="' + (lv >= 4 ? '#c9d5e2' : col) + '" stroke="' + INK + '" stroke-width="2.8"/>') + '</g>'; });
    // 手
    [-1, 1].forEach(function (k) {
      var X = k * (hw - 2), hx = k * (hw + 12), hy = sy + (k > 0 ? -11 : 7); if (hu === 'few' && k > 0) { h += c(hx + 2, hy, 8, 'none', '#e5383b', 2.6, ' stroke-dasharray="4 5"'); return; }
      var wp = k > 0 && !hu && root.Pens ? o.hold || o.pen : ''; h += '<g class="ar ' + (k < 0 ? 'l' : 'r') + '"' + at(X, sy) + '>' + (wp ? held(wp, hx, hy) : '') + p('M' + n(X) + ' ' + n(sy) + 'Q' + n(k * (hw + 8)) + ' ' + n(sy + 4) + ' ' + n(hx) + ' ' + n(hy), 0, INK, 5.5) + (lv >= 3 ? c(hx + k * 2, hy, 9, '#e8372c', INK, 3) + p('M' + n(hx - k * 1) + ' ' + n(hy - 4) + 'q' + k * 4 + ' -3 ' + k * 6 + ' 1', 0, '#ff9b80', 2.4) : c(hx, hy, 5.6, SKIN, INK, 2.8)) + '</g>';
    });
    // 身體：貼紙一樣的白邊，裡面是孩子的字
    var body = g.P.map(function (q) { return root.Pad.path(q); }), all = body.filter(function (x, i) { return ex.indexOf(i) < 0; }).join('');
    h += '<g class="bd">' + p(all, 0, INK, 17) + p(all, 0, SKIN, 11.5); g.P.forEach(function (q, i) { if (ex.indexOf(i) < 0) h += o.pen ? '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.4">' + root.Pens.one(o.pen, q, i, 5.4) + '</g>' : p(body[i], 0, o.ink || '#23262f', 5.4, ' data-i="' + i + '"'); });
    ex.forEach(function (i) { if (!body[i]) return; var a = g.P[i][0]; h += '<g class="xt"' + at(a[0], a[1]) + '>' + p(body[i], 0, INK, 14) + p(body[i], 0, '#ffd9d4', 9.5) + p(body[i], 0, '#e5383b', 5.4, ' data-i="' + i + '"') + '</g>'; });
    h += '</g>';
    if (lv >= 4) [-1, 1].forEach(function (k) { var X = k * (hw + 1); h += p('M' + n(X - 9) + ' ' + n(sy + 4) + 'C' + n(X - 9) + ' ' + n(sy - 12) + ' ' + n(X + 9) + ' ' + n(sy - 12) + ' ' + n(X + 9) + ' ' + n(sy + 4) + 'Z', '#dfe8f1', INK, 2.8); });
    if (o.cap) h += '<g transform="translate(' + n(hw * 0.62) + ' ' + n(-hh * 0.26) + ') scale(1.15)">' + p(STAR, '#ffd23e', INK, 2.4) + '</g>';
    if (o.patch) h += '<g transform="translate(' + n(-hw * 0.55) + ' ' + n(-hh * 0.22) + ') rotate(-24)"><rect x="-11" y="-5" width="22" height="10" rx="5" fill="#ffdcb0" stroke="' + INK + '" stroke-width="2.4"/><rect x="-4" y="-5" width="8" height="10" fill="#f3b77e"/></g>';
    /* 頭帶綁在臉的上面、筆畫的下面：孩子最常看的就是這張臉，字要看得完整 */
    if (lv && lv < 4 && !(o.hat && lv < 4)) { var by = Math.min(top + 3, g.ey - g.R - 6), bw = Math.min(hw, 21) + 2, on = g.dots.filter(function (d) { return Math.abs(d[0] - g.ex) < bw && Math.abs(d[1] - by) < 8; }); if (on.length > 6) by = Math.min.apply(null, on.map(function (d) { return d[1]; })) - 9; h += '<g class="band">' + p('M' + n(g.ex + bw - 2) + ' ' + n(by) + 'q12 -7 17 1M' + n(g.ex + bw - 2) + ' ' + n(by + 1) + 'q10 2 12 10', 0, INK, 7) + p('M' + n(g.ex + bw - 2) + ' ' + n(by) + 'q12 -7 17 1M' + n(g.ex + bw - 2) + ' ' + n(by + 1) + 'q10 2 12 10', 0, '#e8372c', 3) + p('M' + n(g.ex - bw) + ' ' + n(by) + 'Q' + n(g.ex) + ' ' + n(by - 5) + ' ' + n(g.ex + bw) + ' ' + n(by), 0, INK, 9.4) + p('M' + n(g.ex - bw) + ' ' + n(by) + 'Q' + n(g.ex) + ' ' + n(by - 5) + ' ' + n(g.ex + bw) + ' ' + n(by), 0, '#e8372c', 4.8) + '</g>'; g.P.forEach(function (q, i) { var b = root.HW.bbox([q]); if (ex.indexOf(i) < 0 && b[1] < by + 7 && b[3] > by - 9) h += o.pen ? '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.4">' + root.Pens.one(o.pen, q, i, 5.4) + '</g>' : p(body[i], 0, o.ink || '#23262f', 5.4); }); }
    h += '<g class="fc">' + face(g.ex, g.ey, g.R, m) + '</g>';
    if ((xs || o.nick) && !hu) h += '<g class="ntag"' + at(0, -14) + '>' + p('M-20 -11L-12 -24M20 -11L12 -24', 0, INK, 2.6) + '<g transform="translate(0 1) scale(.8)">' + (xs || plate(o.nick)) + '</g></g>';
    // 頭上
    var T = '<g transform="translate(' + n(g.ex) + ' ' + n(top - 3) + ')' + (o.dig ? ' scale(.8)' : '') + '">'; if (lv >= 6) h += T + C.CROWN + '</g>'; else if (o.hat) h += T + '<g class="hat">' + hat() + '</g></g>'; else if (lv >= 4) h += T + helmet() + '</g>';
    if (lv === 5) h += '<g class="zap" transform="translate(' + n(-hw - 14) + ' ' + n(-hh * 0.86) + ') scale(.8)">' + p(BOLT, '#ffd23e', INK, 3) + '</g><g class="zap z2" transform="translate(' + n(hw + 17) + ' ' + n(-hh * 0.95) + ') scale(.62) rotate(18)">' + p(BOLT, '#ffd23e', INK, 3.4) + '</g>';
    if (o.board) h += C.board();
    if (C.more) h += C.more(o, g, sy, top) || ''; /* 多穿一件（紙盔甲，print.js）：要知道頭和手在哪裡，只能在這裡加 */
    // 哪裡怪怪的
    if (hu === 'few' || hu === 'calc' || hu === 'pick') { var X = -hw - 15; h += '<g class="crutch">' + p('M' + n(X - 7) + ' ' + n(sy - 4) + 'L' + n(X + 8) + ' ' + n(sy - 4) + 'M' + n(X) + ' ' + n(sy - 4) + 'L' + n(X) + ' 17', 0, INK, 8) + p('M' + n(X - 7) + ' ' + n(sy - 4) + 'L' + n(X + 8) + ' ' + n(sy - 4) + 'M' + n(X) + ' ' + n(sy - 4) + 'L' + n(X) + ' 17', 0, '#d79a5b', 3.6) + '</g>'; }
    if (hu === 'calc' || hu === 'pick') h += '<g transform="translate(' + n(g.ex + g.R * 2.5) + ' ' + n(g.ey - 10) + ') rotate(20)"><rect x="-10" y="-4.5" width="20" height="9" rx="4.5" fill="#ffdcb0" stroke="' + INK + '" stroke-width="2.4"/></g>';
    if (hu === 'other') h += '<g class="fake" transform="translate(' + n(g.ex) + ' ' + n(g.ey) + ')">' + c(-g.R * 1.12, 0, g.R + 3, 'rgba(120,200,255,.35)', INK, 3.4) + c(g.R * 1.12, 0, g.R + 3, 'rgba(120,200,255,.35)', INK, 3.4) + p('M-3 2Q0 -2 3 2', 0, INK, 3) + '<ellipse cx="0" cy="' + n(g.R + 1) + '" rx="5" ry="6" fill="#ffb39a" stroke="' + INK + '" stroke-width="2.6"/>' + p('M0 ' + n(g.R + 7) + 'C-6 ' + n(g.R + 2) + ' -18 ' + n(g.R + 4) + ' -19 ' + n(g.R + 14) + 'C-12 ' + n(g.R + 11) + ' -6 ' + n(g.R + 16) + ' 0 ' + n(g.R + 11) + 'C6 ' + n(g.R + 16) + ' 12 ' + n(g.R + 11) + ' 19 ' + n(g.R + 14) + 'C18 ' + n(g.R + 4) + ' 6 ' + n(g.R + 2) + ' 0 ' + n(g.R + 7) + 'Z', '#7a4b2a', INK, 2.6) + '</g>';
    if (hu === 'tone') h += p('M' + n(-Math.min(hw, 26)) + ' ' + n(-hh * 0.2) + 'Q0 ' + n(-hh * 0.1) + ' ' + n(Math.min(hw, 26)) + ' ' + n(-hh * 0.2) + 'l3 17', 0, INK, 11) + p('M' + n(-Math.min(hw, 26)) + ' ' + n(-hh * 0.2) + 'Q0 ' + n(-hh * 0.1) + ' ' + n(Math.min(hw, 26)) + ' ' + n(-hh * 0.2) + 'l3 17', 0, '#5fc7ff', 6) + '<g class="note1" transform="translate(' + n(hw + 14) + ' ' + n(-hh) + ')">' + p('M0 8L0 -9Q7 -8 8 -1', 0, INK, 3.4) + c(-3.4, 9, 4.4, INK) + p('M-10 -8L10 14', 0, '#e5383b', 3.4) + '</g>';
    if (hu === 'knot') h += '<g class="yarn">' + [0, 1, 2].map(function (i) { return p('M' + n(-hw - 6) + ' ' + n(-hh * (0.2 + i * 0.2)) + 'C' + n(-hw * 0.4) + ' ' + n(-hh * (0.5 + i * 0.16)) + ' ' + n(hw * 0.4) + ' ' + n(-hh * (0.02 + i * 0.16)) + ' ' + n(hw + 6) + ' ' + n(-hh * (0.3 + i * 0.18)), 0, INK, 6) + p('M' + n(-hw - 6) + ' ' + n(-hh * (0.2 + i * 0.2)) + 'C' + n(-hw * 0.4) + ' ' + n(-hh * (0.5 + i * 0.16)) + ' ' + n(hw * 0.4) + ' ' + n(-hh * (0.02 + i * 0.16)) + ' ' + n(hw + 6) + ' ' + n(-hh * (0.3 + i * 0.18)), 0, ['#ff8fb5', '#ffd23e', '#8fdcfa'][i], 3); }).join('') + '</g>';
    if (hu === 'unit') h += '<g transform="translate(' + n(g.ex) + ' ' + n(top - 5) + ')"><path d="M-26 3Q0 11 26 3Q18 -3 16 -4C14 -22 -14 -22 -16 -4Q-18 -3 -26 3Z" fill="rgba(255,255,255,.6)" stroke="#e5383b" stroke-width="2.8" stroke-dasharray="5 5"/></g>';
    if (hu && hu !== 'other') h += p('M' + n(g.ex + g.R * 2.3) + ' ' + n(g.ey - 4) + 'c4 6 5 10 0 11c-5 0 -5 -5 0 -11Z', '#8fdcfa', INK, 2, ' class="swt"');
    if (m === 'sleep') h += '<text class="czz" x="' + n(hw + 4) + '" y="' + n(-hh) + '" font-size="19" font-weight="900" fill="#fff" stroke="' + INK + '" stroke-width="4" paint-order="stroke">z</text>';
    return { h: h, g: g };
  }
  function wrap(h, vb, o, ar) { return '<svg class="cw m-' + (o.mood || 'idle') + (o.cls ? ' ' + o.cls : '') + (o.still ? ' still' : '') + '" viewBox="' + vb.map(n).join(' ') + '" style="' + (o.box ? 'position:absolute;inset:0;width:100%;height:100%' : 'aspect-ratio:' + n(vb[2]) + '/' + n(vb[3])) + ';--cd:-' + ((o.seed || 0) % 30) / 10 + 's" aria-hidden="true"><g class="cb0">' + h + '</g></svg>'; }
  C.svg = function (ink, o) {
    o = o || {}; if (typeof ink === 'string' && ink[0] === '!' && root.Pens && !o.ink) { o = Object.assign({}, o); o.pen = root.Pens.split(ink).pen; if (o.pen === 'p') o.pen = ''; } var st = typeof ink === 'string' ? root.Pad.unpack(ink) : ink; if (!st || !st.length) return C.ghost(o); var x = build(st, o), g = x.g, W, H;
    if (o.box) return wrap('<g transform="translate(' + n(g.cx) + ' ' + n(g.by) + ') scale(' + (1 / g.s).toFixed(3) + ')">' + x.h + '</g>', [0, 0, o.box[0], o.box[1]], o);
    W = Math.max(g.hw, 30) + 25; H = Math.max(g.hh, 56) + (o.lv >= 4 || o.hat ? 34 : 20); if (o.lv >= 6) { W += 6; H += 6; } return wrap(x.h, [-W, -H, W * 2, H + (o.board ? 36 : 20)], o);
  };
  C.ghost = function (o) {
    o = Object.assign({ mood: 'worry' }, o); var h = p('M-26 -4C-34 -30 -28 -64 0 -66C28 -64 34 -30 26 -4Z', 'rgba(255,255,255,.82)', '#8b7fb0', 3.6, ' stroke-dasharray="7 7"') + p('M-10 -2L-10 10M10 -2L10 10', 0, '#8b7fb0', 4.5, ' stroke-dasharray="4 6"') + '<g class="fc">' + face(0, -40, 9, o.mood) + '</g>'; h = '<g class="gh">' + h + '</g>';
    return o.box ? wrap('<g transform="translate(' + o.box[0] / 2 + ' ' + n(o.box[1] * 0.86) + ')">' + h + '</g>', [0, 0, o.box[0], o.box[1]], o) : wrap(h, [-52, -78, 104, 98], o);
  };
  C.nap = function (tag, o) {
    o = Object.assign({ mood: 'sleep' }, o); var col = o.col || '#7a69e0', k = String(tag || '？'), fs = k.length > 3 ? 13 : k.length > 1 ? 16 : 20;
    var h = p('M-20 -46C-20 -74 20 -74 20 -46Z', SKIN, INK, 3.4) + p('M-21 -52C-20 -70 4 -76 14 -72C24 -68 34 -60 38 -48C28 -56 22 -58 18 -52Q0 -58 -21 -52Z', col, INK, 3.2) + c(38, -46, 5, '#fff', INK, 2.6) + '<g class="fc">' + face(0, -42, 7.5, 'sleep') + '</g>'
      + '<g class="blk">' + p('M-44 14C-48 -18 -34 -32 0 -32C34 -32 48 -18 44 14Z', col, INK, 3.8) + p('M-38 -14Q0 -28 38 -14', 0, '#fff', 5, ' opacity=".8"') + '<rect x="-' + n(8 + k.length * fs * 0.4) + '" y="-10" width="' + n(16 + k.length * fs * 0.8) + '" height="20" rx="6" fill="#fffdf4" stroke="' + INK + '" stroke-width="2.6"/><text x="0" y="' + n(fs * 0.34) + '" text-anchor="middle" font-size="' + fs * 0.82 + '" font-weight="700" fill="' + INK + '">' + k + '</text></g>' + (o.patch ? '<g transform="translate(-30 -8) rotate(-30)"><rect x="-10" y="-4.5" width="20" height="9" rx="4.5" fill="#ffdcb0" stroke="' + INK + '" stroke-width="2.4"/></g>' : '')
      + '<text class="czz" x="26" y="-66" font-size="20" font-weight="900" fill="#fff" stroke="' + INK + '" stroke-width="4" paint-order="stroke">z</text>';
    return wrap(h, [-54, -90, 108, 110], o);
  };
  /* 寫好的字偷偷睜開眼睛（只加眼睛和手腳，筆跡完全不動，寫字才不會跑掉） */
  C.eyes = function (st, box, act, col) {
    var o = {}, g = measure(st, o), sy = -g.hh * 0.44, L = -g.hw - 2, R = g.hw + 2, m = ['idle', 'happy', 'wow', 'sleep', 'idle', 'fierce'][act % 6];
    var h = g.legs.map(function (x, i) { return '<g class="lg ' + (i % 2 ? 'b' : 'a') + '"' + at(x, 0) + '>' + p('M' + n(x) + ' 2l0 9l' + (x < 0 ? -5 : 5) + ' 0', 0, INK, 4) + '</g>'; }).join('') + '<g class="ar l"' + at(L, sy) + '>' + p('M' + n(L) + ' ' + n(sy) + 'l-9 6', 0, INK, 4) + c(L - 11, sy + 7, 4.5, col || SKIN, INK, 2.4) + '</g><g class="ar r"' + at(R, sy) + '>' + p('M' + n(R) + ' ' + n(sy) + 'l9 -8', 0, INK, 4) + c(R + 11, sy - 10, 4.5, col || SKIN, INK, 2.4) + '</g><g class="fc">' + face(g.ex, g.ey, g.R, m) + '</g>' + (m === 'sleep' ? '<text class="czz" x="' + n(g.hw) + '" y="' + n(-g.hh * 0.8) + '" font-size="18" font-weight="900" fill="#7a69e0">z</text>' : '');
    return wrap('<g transform="translate(' + n(g.cx) + ' ' + n(g.by) + ') scale(' + (1 / g.s).toFixed(3) + ')">' + h + '</g>', [0, 0, box[0], box[1]], { box: box, mood: m, cls: 'peek a' + act % 6 });
  };
  C.join = function (pads) {
    var l = pads.filter(function (q) { return q && !q.empty(); }), x = 0, out = []; if (l.length === 1) return l[0].save();
    l.forEach(function (q) { var s = q.strokes(), b = root.HW.bbox(s), k = 40 / Math.max(b[3] - b[1], b[2] - b[0], 10); s.forEach(function (t) { out.push(t.map(function (a) { return [x + (a[0] - b[0]) * k, 5 + (a[1] - b[1]) * k]; })); }); x += (b[2] - b[0]) * k + 8; });
    var z = Math.min(1, 100 / Math.max(1, x)); return (l[0].pen ? '!' + l[0].pen : '') + root.Pad.pack(out.map(function (t) { return t.map(function (a) { return [a[0] * z, a[1] * z]; }); }), true);
  };
  C.FAKE = '<svg viewBox="-32 -16 64 50" style="display:block;width:100%">' + c(-11, 0, 11, '#bfe6ff', INK, 3.4) + c(11, 0, 11, '#bfe6ff', INK, 3.4) + '<ellipse cx="0" cy="10" rx="5" ry="6" fill="#ffb39a" stroke="' + INK + '" stroke-width="2.6"/>' + p('M0 16C-6 11 -18 13 -19 23C-12 20 -6 25 0 20C6 25 12 20 19 23C18 13 6 11 0 16Z', '#7a4b2a', INK, 2.6) + '</svg>'; // 假鬍子（被拿掉的時候飛出去）
  function ico(h) { return '<svg viewBox="-24 -24 48 48" aria-hidden="true">' + h + '</svg>'; }
  C.GEAR = [null,
    { n: '頭帶', svg: ico(p('M10 0q12 -7 12 4M10 1q8 4 8 12', 0, INK, 7) + p('M10 0q12 -7 12 4M10 1q8 4 8 12', 0, '#e8372c', 3.2) + p('M-20 0Q-4 -7 12 0', 0, INK, 13) + p('M-20 0Q-4 -7 12 0', 0, '#e8372c', 7.5)) },
    { n: '披風', svg: ico(p('M-9 -18C-16 -4 -20 8 -19 18Q-9 12 0 18Q9 12 19 18C20 8 16 -4 9 -18Z', '#7a69e0', INK, 3.4) + c(0, -16, 4, '#ffd23e', INK, 2.6)) },
    { n: '拳套', svg: ico(p('M-9 10C-22 -2 -14 -20 2 -19C18 -18 22 -4 12 8L10 18L-9 18Z', '#e8372c', INK, 3.4) + p('M-9 11L11 11', 0, INK, 3) + p('M-9 -8Q-4 -13 3 -12', 0, '#ff9b80', 3)) },
    { n: '盔甲', svg: ico('<g transform="translate(0 8) scale(1.02)">' + helmet() + '</g>') },
    { n: '閃電靴', svg: ico(p('M-12 -18L4 -18L4 2Q19 4 18 16L-12 16Z', '#ffd23e', INK, 3.4) + '<g transform="translate(-4 -5) scale(.62)">' + p(BOLT, '#fff', INK, 4) + '</g>') },
    { n: '發光皇冠', svg: ico('<g transform="translate(0 11) scale(1.05)">' + C.CROWN + '</g>') }];
  root.Crew = C;
})(window);
