/* =====================================================================
   手寫批改（全部在這台裝置上算，不連網路、不存孩子的筆跡到外面）
   做法：我們知道「應該寫什麼」，所以不是從幾千個字裡猜，而是把孩子寫的字拿去跟
   「正確的字」和「長得像的字」比，看最像哪一個。
     1. 先把筆畫拉成一樣大小（寫大寫小、寫歪一點沒關係）
     2. 看每個位置有哪些方向的線，算出整體像不像
     3. 再把筆畫一筆一筆配對，找出少了哪一筆、多了哪一筆
   看得懂才下判斷；看不清楚就回 'unsure'，讓孩子自己核對，不要冤枉他。
   字形資料：hw-data.js（由 Make Me a Hanzi／文鼎字型整理，授權見 ARPHICPL.TXT）
   ===================================================================== */
(function (root) {
  'use strict';
  var HW = {}, PI = Math.PI;

  /* ---------- 小工具 ---------- */
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
  function len(st) { var s = 0; for (var i = 1; i < st.length; i++) s += dist(st[i], st[i - 1]); return s; }
  // 等距離重新取點：回傳 n 個點
  function resampleN(st, n) {
    var L = len(st), out = [st[0].slice(0, 2)], i, step, acc = 0, prev = st[0], k = 1;
    if (L < 1e-6 || st.length < 2) { for (i = 1; i < n; i++) out.push(st[0].slice(0, 2)); return out; }
    step = L / (n - 1); i = 1;
    while (k < n - 1 && i < st.length) {
      var d = dist(prev, st[i]);
      if (acc + d >= step) { var t = (step - acc) / d; prev = [prev[0] + (st[i][0] - prev[0]) * t, prev[1] + (st[i][1] - prev[1]) * t]; out.push(prev); acc = 0; k++; }
      else { acc += d; prev = st[i]; i++; }
    }
    while (out.length < n) out.push(st[st.length - 1].slice(0, 2));
    return out;
  }
  function bbox(sts) {
    var b = [1e9, 1e9, -1e9, -1e9];
    sts.forEach(function (s) { s.forEach(function (p) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; }); });
    return b;
  }
  HW.bbox = bbox; HW.len = len; HW.resampleN = resampleN;

  /* ---------- 1. 拉成一樣大小 ---------- */
  var BINS = 32;
  function warp(den, blend) { // den：每一格有多少線；回傳 0..1 → 0..1 的對應（一半線性、一半照線的疏密）
    var i, sum = 0, cum = [0];
    for (i = 0; i < BINS; i++) sum += den[i];
    var eps = sum / BINS * 0.35 + 1e-6, tot = sum + eps * BINS, c = 0;
    for (i = 0; i < BINS; i++) { c += (den[i] + eps) / tot; cum.push(c); }
    return function (u) { u = u < 0 ? 0 : u > 1 ? 1 : u; var f = u * BINS, k = Math.min(BINS - 1, Math.floor(f)), v = cum[k] + (cum[k + 1] - cum[k]) * (f - k); return u * (1 - blend) + v * blend; };
  }
  function normalize(sts, blend) {
    if (blend === undefined) blend = 0.6;
    var b = bbox(sts), w = b[2] - b[0], h = b[3] - b[1], size = Math.max(w, h, 1e-3), dx = [], dy = [], i;
    for (i = 0; i < BINS; i++) { dx.push(0); dy.push(0); }
    var W = Math.max(w, size * 0.02), H = Math.max(h, size * 0.02), dn = [];
    sts.forEach(function (s) {
      var n = Math.max(2, Math.ceil(len(s) / size * 40) + 1), r = resampleN(s, n); dn.push(r);
      for (var k = 1; k < r.length; k++) {
        var ax = Math.abs(r[k][0] - r[k - 1][0]) / size, ay = Math.abs(r[k][1] - r[k - 1][1]) / size;
        var bx = Math.min(BINS - 1, Math.max(0, Math.floor(((r[k][0] + r[k - 1][0]) / 2 - b[0]) / W * BINS))), by = Math.min(BINS - 1, Math.max(0, Math.floor(((r[k][1] + r[k - 1][1]) / 2 - b[1]) / H * BINS)));
        dx[bx] += ay; dy[by] += ax; // 直的線決定左右怎麼排，橫的線決定上下怎麼排
      }
    });
    var thinX = w < size * 0.22, thinY = h < size * 0.22;
    var fx = thinX ? null : warp(dx, blend), fy = thinY ? null : warp(dy, blend);
    // 瘦的、扁的字保留一點原來的樣子
    var ax = Math.pow(Math.min(1, w / Math.max(h, 1e-3)), 0.45), ay = Math.pow(Math.min(1, h / Math.max(w, 1e-3)), 0.45);
    var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    function map(p) {
      var x = fx ? 0.5 + (fx((p[0] - b[0]) / W) - 0.5) * ax : 0.5 + (p[0] - cx) / size;
      var y = fy ? 0.5 + (fy((p[1] - b[1]) / H) - 0.5) * ay : 0.5 + (p[1] - cy) / size;
      return [x, y];
    }
    return dn.map(function (s) { return s.map(map); });
  }
  HW.normalize = normalize;

  /* ---------- 2. 方向圖 ---------- */
  var GRID = 8, DIR = 8, FN = GRID * GRID * DIR, REV = 0.35; // REV：反方向寫也算一部分
  function feature(ns) {
    var f = new Float32Array(FN), i, k;
    ns.forEach(function (s) {
      for (k = 1; k < s.length; k++) {
        var x0 = s[k - 1][0], y0 = s[k - 1][1], ddx = s[k][0] - x0, ddy = s[k][1] - y0, L = Math.sqrt(ddx * ddx + ddy * ddy); if (L < 1e-6) continue;
        var a = Math.atan2(ddy, ddx) / (2 * PI) * DIR; if (a < 0) a += DIR; var a0 = Math.floor(a) % DIR, wa = a - Math.floor(a), a1 = (a0 + 1) % DIR;
        var gx = (x0 + ddx / 2) * GRID - 0.5, gy = (y0 + ddy / 2) * GRID - 0.5, ix = Math.floor(gx), iy = Math.floor(gy);
        for (var jy = iy - 1; jy <= iy + 2; jy++) { if (jy < 0 || jy >= GRID) continue; var wy = Math.exp(-(jy - gy) * (jy - gy) / 0.98);
          for (var jx = ix - 1; jx <= ix + 2; jx++) { if (jx < 0 || jx >= GRID) continue; var ww = wy * Math.exp(-(jx - gx) * (jx - gx) / 0.98) * L, o = (jy * GRID + jx) * DIR;
            f[o + a0] += ww * (1 - wa); f[o + a1] += ww * wa; f[o + (a0 + 4) % DIR] += ww * (1 - wa) * REV; f[o + (a1 + 4) % DIR] += ww * wa * REV; } }
      }
    });
    var ss = 0; for (i = 0; i < FN; i++) { f[i] = Math.sqrt(f[i]); ss += f[i] * f[i]; }
    ss = Math.sqrt(ss) || 1; for (i = 0; i < FN; i++) f[i] /= ss;
    return f;
  }
  HW.feature = feature;
  function dot(a, b) { var s = 0; for (var i = 0; i < FN; i++) s += a[i] * b[i]; return s; }
  HW.dot = dot;

  /* ---------- 3. 一筆一筆配對 ---------- */
  var K = 7;
  function pts(ns) { return ns.map(function (s) { var L = len(s); return { p: resampleN(s, K), L: L }; }); }
  function sCost(a, b) { // 兩筆差多少（0＝一樣）
    var s = 0, r = 0, i;
    for (i = 0; i < K; i++) { s += dist(a.p[i], b.p[i]); r += dist(a.p[i], b.p[K - 1 - i]); }
    s /= K; r = r / K + 0.05; var base = Math.min(s, r);
    // 方向
    var u = r < s ? [a.p[0][0] - a.p[K - 1][0], a.p[0][1] - a.p[K - 1][1]] : [a.p[K - 1][0] - a.p[0][0], a.p[K - 1][1] - a.p[0][1]], v = [b.p[K - 1][0] - b.p[0][0], b.p[K - 1][1] - b.p[0][1]];
    var nu = Math.sqrt(u[0] * u[0] + u[1] * u[1]), nv = Math.sqrt(v[0] * v[0] + v[1] * v[1]), ang = 0;
    if (nu > 0.05 && nv > 0.05) ang = (1 - (u[0] * v[0] + u[1] * v[1]) / (nu * nv)) * Math.min(1, Math.min(nu, nv) / 0.2);
    return base + 0.09 * ang + 0.12 * Math.abs(a.L - b.L);
  }
  function lone(a) { return 0.13 + 0.30 * Math.min(1, a.L); } // 少一筆或多一筆要扣多少
  // 匈牙利演算法（方陣，最小總和）
  function hungarian(c) {
    var n = c.length, u = [], v = [], p = [], way = [], i, j;
    for (i = 0; i <= n; i++) { u.push(0); v.push(0); p.push(0); way.push(0); }
    for (i = 1; i <= n; i++) {
      p[0] = i; var j0 = 0, minv = [], used = [];
      for (j = 0; j <= n; j++) { minv.push(1e9); used.push(false); }
      do {
        used[j0] = true; var i0 = p[j0], d = 1e9, j1 = 0;
        for (j = 1; j <= n; j++) if (!used[j]) { var cur = c[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < d) { d = minv[j]; j1 = j; } }
        for (j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else minv[j] -= d;
        j0 = j1;
      } while (p[j0] !== 0);
      do { var j2 = way[j0]; p[j0] = p[j2]; j0 = j2; } while (j0);
    }
    var ans = []; for (j = 1; j <= n; j++) ans[p[j] - 1] = j - 1; return ans; // 第 i 列配到第幾欄
  }
  function joinPts(a, b) { return { p: resampleN(a.p.concat(b.p), K), L: a.L + b.L + dist(a.p[K - 1], b.p[0]) }; }
  // 連筆：孩子把兩筆連著寫，配對前先拆開
  function unjoin(U, T) {
    if (U.length >= T.length) return U;
    var out = [], need = T.length - U.length;
    U.forEach(function (u) {
      var best1 = 1e9, best2 = 1e9, bi = -1, i;
      for (i = 0; i < T.length; i++) best1 = Math.min(best1, sCost(u, T[i]));
      if (need > 0) for (i = 0; i + 1 < T.length; i++) { var c = sCost(u, joinPts(T[i], T[i + 1])); if (c < best2) { best2 = c; bi = i; } }
      if (bi >= 0 && best2 < 0.11 && best2 < best1 - 0.05) {
        var a = T[bi], b = T[bi + 1], tot = a.L + b.L + dist(a.p[K - 1], b.p[0]), c1 = a.L / tot, c2 = (tot - b.L) / tot, fine = resampleN(u.p, 41);
        var k1 = Math.max(1, Math.round(c1 * 40)), k2 = Math.min(39, Math.round(c2 * 40)); if (k2 < k1) k2 = k1;
        var s1 = fine.slice(0, k1 + 1), s2 = fine.slice(k2); out.push({ p: resampleN(s1, K), L: len(s1) }, { p: resampleN(s2, K), L: len(s2) }); need--;
      } else out.push(u);
    });
    return out;
  }
  function match(U0, T) {
    var U = unjoin(U0, T), n = Math.max(U.length, T.length), c = [], i, j;
    for (i = 0; i < n; i++) { c.push([]); for (j = 0; j < n; j++) c[i].push(i < U.length && j < T.length ? Math.min(sCost(U[i], T[j]), lone(U[i]) + lone(T[j])) : i < U.length ? lone(U[i]) : j < T.length ? lone(T[j]) : 0); }
    var a = hungarian(c), sum = 0, miss = [], extra = [], worst = 0, tl = 0;
    for (i = 0; i < n; i++) {
      j = a[i]; sum += c[i][j];
      if (i < U.length && j < T.length) { if (c[i][j] >= lone(U[i]) + lone(T[j]) - 1e-9) { miss.push(j); extra.push(i); } else worst = Math.max(worst, c[i][j]); }
      else if (i < U.length) extra.push(i); else if (j < T.length) miss.push(j);
    }
    T.forEach(function (t) { tl += 0.12 + 0.25 * t.L; });
    return { cost: sum / Math.max(0.2, tl), raw: sum, miss: miss, extra: extra, worst: worst, nu: U.length };
  }
  HW.match = function (a, b) { return match(pts(a), pts(b)); };
  HW.pair = match; // 已經用 HW.prepare 算好的筆畫
  /* 兩個很像的字二選一：孩子的每一筆，比較像 a 字的那一筆還是 b 字的那一筆，差多少全部加起來（兩個字一樣的筆畫會互相抵消，只剩不一樣的地方）。
     回傳 >0 比較像 a，<0 比較像 b */
  HW.versus = function (prep, a, b) {
    function cost(ch) { var m = 1e9; tpl(ch).forEach(function (t) { m = Math.min(m, match(prep.p, t.p).raw); }); return m; }
    return cost(b) - cost(a);
  };

  /* ---------- 字形資料 ---------- */
  var AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', IDX = {};
  for (var q = 0; q < 64; q++) IDX[AB[q]] = q;
  HW.decode = function (s) { return s.split(' ').map(function (t) { var o = []; for (var i = 0; i + 1 < t.length; i += 2) o.push([IDX[t[i]] / 63 * 100, IDX[t[i + 1]] / 63 * 100]); return o; }); };
  HW.encode = function (sts) { return sts.map(function (s) { return s.map(function (p) { return AB[Math.max(0, Math.min(63, Math.round(p[0] / 100 * 63)))] + AB[Math.max(0, Math.min(63, Math.round(p[1] / 100 * 63)))]; }).join(''); }).join(' '); };
  var DATA = {}, TPL = {};
  HW.addData = function (o) { Object.keys(o).forEach(function (k) { DATA[k] = o[k]; delete TPL[k]; }); };
  // 樣子可以不只一種寫法：DATA[字] = '編碼' 或 ['編碼', '編碼']
  function tpl(ch) {
    if (TPL[ch]) return TPL[ch];
    var d = DATA[ch]; if (!d) return null;
    return (TPL[ch] = [].concat(d).map(function (e) { var st = typeof e === 'string' ? HW.decode(e) : e, ns = normalize(st); return { st: st, f: feature(ns), p: pts(ns) }; }));
  }
  HW.tpl = tpl; HW.has = function (ch) { return !!DATA[ch]; };
  HW.strokesOf = function (ch) { var t = tpl(ch); return t ? t[0].st : null; };
  HW.chars = function () { return Object.keys(DATA); };
  HW.featOf = function (ch) { var d = [].concat(DATA[ch])[0]; return feature(normalize(typeof d === 'string' ? HW.decode(d) : d)); }; // 只算整體的樣子，不留在記憶體
  HW.addShape = function (name, variants) { DATA[name] = variants; delete TPL[name]; };

  /* 跟一個字比：sim 整體像不像（0~1）、cost 筆畫差多少（越小越好）、s 合起來的分數 */
  var WC = 0.16;
  function compare(F, P, ch) {
    var ts = tpl(ch), best = null; if (!ts) return null;
    ts.forEach(function (t, i) { var sim = dot(F, t.f), m = match(P, t.p), s = sim - WC * Math.min(1.6, m.cost); if (!best || s > best.s) best = { ch: ch, sim: sim, cost: m.cost, s: s, miss: m.miss, extra: m.extra, v: i }; });
    return best;
  }
  HW.prepare = function (strokes) { var ns = normalize(strokes); return { f: feature(ns), p: pts(ns), n: strokes.length }; };
  HW.compare = function (prep, ch) { return compare(prep.f, prep.p, ch); };
  HW.rank = function (strokes, cands) {
    var pr = HW.prepare(strokes);
    return cands.map(function (c) { return compare(pr.f, pr.p, c); }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
  };
  // 去掉不小心碰到的小點（除非整個字只有這些）
  HW.clean = function (strokes) {
    var s = strokes.filter(function (x) { return x && x.length; }); if (!s.length) return s;
    var b = bbox(s), size = Math.max(b[2] - b[0], b[3] - b[1]);
    return s;
  };
  root.HW = HW;
})(typeof window !== 'undefined' ? window : this);

/* 第二段：數字、算式、注音（一個一個符號切開來讀）＋最後的判斷規則。會接在 hw.js 後面 */
(function (root) {
  'use strict';
  var HW = root.HW, PI = Math.PI;
  /* ---------- 符號的樣子（自己畫的折線，0~100） ---------- */
  var S = {
    '0': ['50,6 24,18 13,50 24,82 50,94 76,82 87,50 76,18 52,6', '50,8 76,20 86,50 74,84 48,94 22,80 14,48 26,18 50,8'],
    '1': ['50,6 50,94', '30,28 52,6 52,94', '62,6 40,94', '40,6 60,94', '30,26 52,6 52,92|28,92 76,92', '36,20 52,6 52,93|36,93 68,93'],
    '2': ['18,28 32,9 56,6 78,18 78,38 58,60 34,76 14,93|14,93 88,92', '18,28 32,9 56,6 78,20 76,42 48,68 14,93 88,92', '20,24 50,6 78,24 60,56 26,84 16,90 26,80 46,86 88,92'],
    '3': ['18,18 42,6 70,12 78,30 62,45 40,48 66,52 84,70 74,88 46,95 16,84', '18,8 78,8 44,42 74,52 84,72 68,90 40,95 16,84'],
    '4': ['54,6 14,64 88,64|66,38 66,95', '22,10 18,58 88,56|66,8 66,95', '66,95 66,6 14,64 90,64'],
    '5': ['30,9 24,46 52,40 78,54 82,74 64,92 38,95 16,84|30,9 82,9', '80,9 30,9 24,46 52,40 78,54 82,74 64,92 38,95 16,84'],
    '6': ['72,6 42,26 21,56 22,80 45,95 72,88 80,68 62,52 38,56 22,72', '60,5 30,34 18,66 34,92 62,93 78,74 62,56 34,60 20,72'],
    '7': ['16,10 84,10 58,48 42,95', '18,12 18,30|18,10 82,10 82,28 60,56 52,95', '16,10 84,10 58,48 42,95|34,50 76,50', '18,34 18,10 80,10 50,95', '20,34 20,10 78,10 78,95', '18,34 30,12 60,8 82,26 74,54 52,95', '28,32 28,10 70,10 70,95', '26,30 28,8 74,12 64,95', '24,34 22,12 70,8 78,94', '20,10 76,10 74,95'],
    '8': ['72,20 50,7 28,20 32,40 62,54 80,74 62,93 36,93 20,76 36,56 66,40 73,20', '50,48 28,30 32,12 52,6 72,14 72,32 50,48 24,68 26,88 50,95 76,88 76,66 50,48', '50,6 28,24 50,46 72,24 50,6|50,46 22,70 50,95 80,70 50,46'],
    '9': ['78,30 60,8 34,11 22,32 36,50 62,48 78,30 76,60 60,95', '76,26 54,7 28,18 26,40 48,52 74,38 78,20 78,95', '76,30 58,8 32,10 20,30 34,50 60,48 76,30|78,8 78,95'],
    '+': ['10,50 90,50|50,10 50,90'], '-': ['8,50 92,50'], '×': ['18,16 82,84|82,16 18,84'], '÷': ['8,50 92,50|50,20 52,24|50,76 52,80'], '=': ['8,34 92,34|8,66 92,66'], '(': ['64,4 40,26 33,50 40,74 64,96'], ')': ['36,4 60,26 67,50 60,74 36,96'],
    'ㄅ': ['28,4 12,32 88,24 72,94 46,78', '28,4 12,32|12,32 88,24 72,94 46,78'],
    'ㄆ': ['32,4 14,36|24,28 72,22 50,60 8,94|24,48 88,94', '32,4 14,36|24,28 72,22 50,60 8,94|30,50 66,76', '32,4 14,36 72,24 50,60 8,94|24,48 88,94'],
    'ㄇ': ['12,12 18,92|12,12 88,8 82,92', '12,12 18,92|12,12 88,8 82,92 70,84', '18,92 12,12 88,8 82,92'],
    'ㄈ': ['12,14 88,8|14,14 14,70 26,88 90,86', '88,8 14,14 14,70 26,88 90,86', '14,14 88,8|16,14 16,88 90,88', '10,8 90,14|14,8 18,88 92,92', '12,10 90,10|16,10 10,86 90,80'],
    'ㄉ': ['26,4 12,34 92,24 74,94 46,78|50,28 38,62 8,94', '26,4 12,34|12,34 92,24 74,94 46,78|50,28 38,62 8,94', '12,28 90,24 74,94 48,80|48,26 38,62 8,94'],
    'ㄌ': ['26,8 14,38 92,28 76,94 46,78|58,2 44,56 6,96', '26,8 14,38|14,38 92,28 76,94 46,78|58,2 44,56 6,96', '10,36 90,28 74,94 46,80|52,2 42,56 6,96'],
    'ㄊ': ['8,38 92,28|50,4 20,82 78,70|62,54 92,90', '8,38 92,28|50,4 20,82 78,70 |70,60 90,88'],
    'ㄋ': ['16,12 74,6 36,40 78,38 62,94 32,76', '16,12 74,6 40,42|36,42 78,38 62,94 32,76'],
    'ㄍ': ['38,6 10,48 40,94|82,6 54,48 84,94'],
    'ㄎ': ['6,14 94,8|40,12 28,46 80,40 62,94 38,78', '6,14 94,8|40,12 28,46|28,46 80,40 62,94 38,78'],
    'ㄏ': ['14,12 94,6|22,12 20,58 4,96', '94,6 20,12 20,58 4,96', '10,6 94,14|18,8 16,56 6,94', '10,10 94,10|20,10 24,54 16,96', '8,10 94,10|14,10 12,60 4,94'],
    'ㄐ': ['24,8 26,60 70,44|72,4 74,96', '24,8 20,56 70,46|72,4 74,96'],
    'ㄑ': ['72,4 22,48 76,96'],
    'ㄒ': ['4,12 96,8|50,10 50,94', '4,6 96,14|50,10 50,94', '4,10 96,10|50,10 58,94', '4,10 96,10|50,10 40,94', '4,6 96,14|50,10 38,94', '4,16 96,4|52,10 62,94'],
    'ㄓ': ['18,20 20,58 80,48|48,4 50,84|78,16 80,50|4,90 96,82', '48,4 50,84|18,20 20,58 80,48|78,16 80,50|4,90 96,82', '18,20 20,58 80,48 78,16|48,4 50,84|4,90 96,82'],
    'ㄔ': ['64,4 14,38|80,26 8,72|52,50 52,96', '58,4 20,34|68,26 12,66|46,48 46,96'],
    'ㄕ': ['12,10 90,6 82,42|24,44 82,38|24,42 20,66 4,96', '12,10 90,6 82,42|22,42 82,38|22,10 20,62 4,96', '20,10 84,8 82,42|20,42 82,40|20,10 18,62 4,96'],
    'ㄖ': ['14,10 16,92|14,10 86,6 84,90|36,34 64,58|16,88 84,86', '14,10 16,92|14,10 86,6 84,90|40,48 62,54|16,88 84,86', '14,10 16,92|14,10 86,6 84,90|24,50 76,50|16,88 84,86', '14,10 16,90 84,88|14,10 86,6 84,90|36,34 64,58'],
    'ㄗ': ['10,12 88,6 76,52 56,46|36,12 36,96', '10,12 88,6 76,56|36,12 36,96'],
    'ㄘ': ['6,24 94,16|44,2 28,50 80,42 62,96', '6,24 94,16|44,2 28,50 80,42 64,94 48,84', '6,24 94,16|44,2 28,50|28,50 80,42 62,96'],
    'ㄙ': ['50,6 8,90 80,74|62,48 92,94', '50,6 10,88 78,78|66,54 90,92'],
    'ㄧ': ['4,52 96,48'],
    'ㄨ': ['80,8 54,52 6,92|20,22 90,88', '80,8 14,92|18,10 86,92'],
    'ㄩ': ['12,16 18,88 84,74|84,10 84,90', '14,12 14,86 86,86|86,12 86,90', '14,12 14,86 86,86 86,12'],
    'ㄚ': ['16,10 46,46|84,4 46,46|46,46 46,96', '16,10 46,46 84,4|46,46 46,96', '84,4 46,46 46,96|16,10 46,46'],
    'ㄛ': ['8,14 92,8|50,10 48,38 24,50 14,74 38,94 84,74', '8,14 92,8|50,10 48,40 26,48 16,72 36,92 88,86'],
    'ㄜ': ['8,28 92,22|44,2 44,46 22,56 14,76 38,95 84,78', '8,28 92,22|44,2 44,48 24,56 16,76 36,93 88,88'],
    'ㄝ': ['4,38 96,28|66,6 62,60|28,10 30,78 44,90 88,88', '4,38 96,28|28,10 30,78 44,90 88,88|66,6 62,60', '4,38 96,28|66,6 66,62|30,8 30,90 88,88'],
    'ㄞ': ['8,14 92,8|26,24 16,50 84,42 62,96|54,10 42,58 8,96', '8,14 92,8|54,10 42,58 8,96|26,24 16,50 84,42 62,96', '8,14 92,8|24,14 16,46 84,40 64,94 50,84|52,12 42,56 8,96'],
    'ㄟ': ['4,42 36,8 96,86', '4,16 34,10 40,56 62,82 94,90', '4,36 34,14 60,56 94,88'],
    'ㄠ': ['44,4 18,34 48,34|70,18 14,86 78,70|62,54 92,94', '44,4 18,34 56,28 14,86 78,72|64,56 92,94'],
    'ㄡ': ['12,14 78,6 50,56 6,94|22,30 92,88', '12,14 78,6 50,56 6,94|22,40 88,90'],
    'ㄢ': ['10,14 84,6 70,40|26,14 20,46 88,38 60,96', '10,14 84,6 70,40|26,14 20,46|20,46 88,38 60,96', '10,12 78,6 26,46 86,38 64,94'],
    'ㄣ': ['16,4 14,54 90,34 62,96', '26,4 14,46 86,38 64,94', '22,4 14,50 88,38 66,94 50,84'],
    'ㄤ': ['8,32 88,24|46,4 40,52 6,94|52,28 54,78 66,90 94,86', '8,32 88,24|46,4 40,52 6,94|54,28 54,88 90,88 92,72'],
    'ㄥ': ['54,4 10,90 94,84', '58,4 12,92 90,88'],
    'ㄦ': ['30,12 26,58 6,94|62,4 62,80 74,92 96,88', '32,10 30,56 8,94|66,8 66,88 94,86 94,70']
  };
  function parse(v) { return v.split('|').map(function (s) { return s.trim().split(/\s+/).map(function (p) { return p.split(',').map(Number); }); }); }
  Object.keys(S).forEach(function (k) { HW.addShape(k, S[k].map(parse)); });
  HW.SYM = S;
  var DIG = '0123456789'.split(''), OPS = ['+', '-', '×', '÷', '='], ZY = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ'.split('');
  HW.ZY = ZY;
  var IDX_Z = {}, MED = { 'ㄧ': /[ㄚㄛㄝㄞㄠㄡㄢㄣㄤㄥ]/, 'ㄨ': /[ㄚㄛㄞㄟㄢㄣㄤㄥ]/, 'ㄩ': /[ㄝㄢㄣㄥ]/ };
  ZY.forEach(function (c, i) { IDX_Z[c] = i; });

  /* 一組筆畫最像哪些符號（分數越高越像） */
  function symScores(strokes, alpha, keep) {
    var pr = HW.prepare(strokes), a = [], b = HW.bbox(strokes), w = b[2] - b[0], h = b[3] - b[1], i;
    alpha.forEach(function (c) { var t = HW.tpl(c), m = 0; t.forEach(function (v) { m = Math.max(m, HW.dot(pr.f, v.f)); }); a.push([c, m]); });
    a.sort(function (x, y) { return y[1] - x[1]; });
    var out = {};
    if (alpha === ZY) keep += 3;
    for (i = 0; i < a.length; i++) if (i < keep) out[a[i][0]] = HW.compare(pr, a[i][0]).s;
    return out;
  }
  /* 把筆畫切成一個一個符號。units：先把一定要在一起的筆畫合起來（重疊很多的）；再用動態規劃找最好的切法 */
  var TOUCH = 0.07, BASE = 0.70;
  function reader(strokes, alpha, dir, maxPer, want) {
    var n = strokes.length, B = strokes.map(function (s) { return HW.bbox([s]); }), all = HW.bbox(strokes), size = Math.max(all[2] - all[0], all[3] - all[1], 1), ax = dir === 'v' ? 1 : 0;
    var ord = strokes.map(function (_, i) { return i; });
    // 照位置排（同一個字的筆畫會重疊，順序不影響）
    ord.sort(function (i, j) { return (B[i][ax] + B[i][ax + 2]) - (B[j][ax] + B[j][ax + 2]); });
    var cross = dir === 'v' ? all[2] - all[0] : all[3] - all[1]; cross = Math.max(cross, 1);
    var cache = {};
    function grp(i, k) { // 從 i 開始拿 k 筆
      var key = i + ',' + k; if (cache[key]) return cache[key];
      var idx = ord.slice(i, i + k).sort(function (a, b) { return a - b; }), st = idx.map(function (x) { return strokes[x]; }), b = HW.bbox(st), sc = symScores(st, alpha, 7);
      if (alpha.indexOf('÷') >= 0) signs(idx, sc); if (dir === 'h' && k > 1) Object.keys(sc).forEach(function (c) { sc[c] -= loose(idx, c, sc[c]); });
      // 和其他筆畫重疊太多（或別的細筆畫落在這一組中間），表示切錯了
      var pen = 0, cut = idx.some(function (x) { for (var j = 0; j < n; j++) if (idx.indexOf(j) < 0 && (X(x, j) || tail(x) === j || tail(j) === x)) return true; return false; }) ? 0.45 : 0, wd = b[ax + 2] - b[ax]; for (var j = 0; j < n; j++) if (idx.indexOf(j) < 0) {
        var wj = B[j][ax + 2] - B[j][ax], ov = Math.min(b[ax + 2], B[j][ax + 2]) - Math.max(b[ax], B[j][ax]), sm = Math.min(wd, wj);
        if (sm > cross * 0.12) { if (ov > 0) pen = Math.max(pen, ov / sm); }
        else { var thin = wd < wj ? b : B[j], fat = wd < wj ? B[j] : b, c0 = (thin[ax] + thin[ax + 2]) / 2, fw = fat[ax + 2] - fat[ax]; if (fw > cross * 0.12 && c0 > fat[ax] + fw * 0.15 && c0 < fat[ax + 2] - fw * 0.10) pen = 1; }
      }
      return (cache[key] = { b: b, st: st, sc: sc, pen: cut + (pen > 0.45 ? 0.25 * Math.min(1, pen) : 0) + (idx.some(function (x) { for (var j = 0; j < n; j++) if (idx.indexOf(j) < 0 && touch(x, j)) return true; return false; }) ? TOUCH : 0), k: k });
    }
    // 算式：＋ × 的兩筆在中間交叉，一定是同一個符號；一條橫線上下有小點就是 ÷
    function X(i, j) {
      if (dir !== 'h' || alpha.indexOf('÷') < 0) return false; var a = B[i], b = B[j], z = Math.max(a[2] - a[0], a[3] - a[1], b[2] - b[0], b[3] - b[1]); if (Math.min(Math.max(a[2] - a[0], a[3] - a[1]), Math.max(b[2] - b[0], b[3] - b[1])) < z * 0.4) return false;
      return Math.abs(a[0] + a[2] - b[0] - b[2]) / 2 < z * 0.26 && Math.abs(a[1] + a[3] - b[1] - b[3]) / 2 < z * 0.26 && !!(i > j ? near[i][j] : near[j][i]);
    }
    // 圈圈在上半部、右邊緊貼著一條長長的直線：是分兩筆寫的 9，不是 0 和 1
    function nine(i, j) {
      if (dir !== 'h') return false; var a = B[i], b = B[j], aw = a[2] - a[0], ah = a[3] - a[1], bw = b[2] - b[0], bh = b[3] - b[1], s = strokes[i], e = s[s.length - 1], z = Math.max(aw, ah, 1);
      if (bh < cross * 0.6 || bw > bh * 0.45 || ah > bh * 0.72 || ah < bh * 0.25 || aw < ah * 0.5 || a[3] > b[3] - bh * 0.25 || a[1] > b[1] + bh * 0.3) return false;
      return Math.sqrt((s[0][0] - e[0]) * (s[0][0] - e[0]) + (s[0][1] - e[1]) * (s[0][1] - e[1])) < z * 0.5 && HW.len(s) > z * 2 && Math.abs((b[0] + b[2]) / 2 - a[2]) < aw * 0.35;
    }
    // 拿掉那條直線，剩下的還是一個完整的 c：那條直線是另一個數字 1，不是 c 的一筆（91 不是 9、61 不是 6）
    var less = {}, bare = {}; function loose(idx, c, s) {
      if (!/[0-9]/.test(c)) return 0; return idx.some(function (x) {
        var b = B[x], h = b[3] - b[1], w = b[2] - b[0], key, a; if (h < cross * 0.55 || w > h * 0.42 || HW.len(strokes[x]) > h * 1.4) return false; a = idx.filter(function (y) { return y !== x; }); if (a.some(function (y) { return tail(y) === x; })) return false;
        key = a.join(); if (!bare[key]) bare[key] = HW.prepare(a.map(function (y) { return strokes[y]; })); a = key; key += '=' + c; if (less[key] === undefined) less[key] = HW.compare(bare[a], c).s; return less[key] > 0.72 && less[key] >= s - 0.01;
      }) ? 0.35 : 0;
    }
    // 圈圈的尾巴只有一條：下一筆就是的話就是它，不然找最近的（91 有兩條直線，另一條是 1）；下面還有一個圈的是 8，沒有尾巴
    var tails = []; function tail(i) {
      if (tails[i] !== undefined) return tails[i]; var a = B[i], best = -1, d = 1e9, j, e; if (i < 0 || i >= n) return -1;
      for (j = 0; j < n; j++) if (j !== i && B[j][2] - B[j][0] > (a[2] - a[0]) * 0.6 && B[j][3] > a[3] + (a[3] - a[1]) * 0.4 && B[j][1] > a[1] + (a[3] - a[1]) * 0.4 && Math.abs(B[j][0] + B[j][2] - a[0] - a[2]) / 2 < (a[2] - a[0]) * 0.4) return (tails[i] = -1);
      if (i + 1 < n && nine(i, i + 1)) best = i + 1; else for (j = 0; j < n; j++) if (j !== i && nine(i, j)) { e = Math.abs((B[j][0] + B[j][2]) / 2 - a[2]); if (e < d) { d = e; best = j; } } return (tails[i] = best);
    }
    function signs(idx, sc) {
      if (idx.length === 2 && X(idx[0], idx[1])) { // 兩筆在中間交叉：一橫一直是 ＋，兩條斜線是 ×
        var P = idx.map(function (x) { var s = strokes[x], a = s[0], b = s[s.length - 1], L = HW.len(s) || 1, d = Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); return d / L < 0.86 ? -1 : Math.atan2(Math.abs(b[1] - a[1]), Math.abs(b[0] - a[0])) * 180 / PI; }), lo = Math.min(P[0], P[1]), hi = Math.max(P[0], P[1]);
        if (lo >= 0) { var c = lo < 24 && hi > 62 ? '+' : lo > 22 && hi < 74 ? '×' : ''; if (c) { Object.keys(sc).forEach(function (k) { if (k !== c) sc[k] -= 0.3; }); sc[c] = Math.max(sc[c] || 0, 0.93); return; } }
      }
      var bar = [], dot = [], els = 0; idx.forEach(function (x) { var b = B[x], w = b[2] - b[0], h = b[3] - b[1]; if (Math.max(w, h) < cross * 0.24) dot.push(b); else if (w > h * 2) bar.push(b); else els++; });
      if (bar.length === 1 && dot.length && !els) { var L = bar[0], m = (L[1] + L[3]) / 2, up = false, dn = false; dot.forEach(function (d) { var x = (d[0] + d[2]) / 2, y = (d[1] + d[3]) / 2; if (x < L[0] || x > L[2]) return; if (y < m) up = true; else dn = true; }); if (up || dn) { delete sc['-']; delete sc['=']; delete sc['+']; delete sc['7']; sc['÷'] = Math.max(sc['÷'] || 0, up && dn ? 0.95 : 0.8); } }
      if (bar.length === 2 && !dot.length && !els) { delete sc['-']; }
      if (bar.length === 1 && dot.length === 0 && !els) { delete sc['÷']; delete sc['=']; }
    }
    // 筆畫碰在一起的，通常是同一個符號
    var near = []; strokes.forEach(function (a, i) { near.push([]); strokes.forEach(function (c, j) { if (j >= i) { near[i].push(0); return; } var ra = HW.resampleN(a, 14), rc = HW.resampleN(c, 14), m = 1e9; ra.forEach(function (p) { rc.forEach(function (q) { var x = p[0] - q[0], y = p[1] - q[1], d = x * x + y * y; if (d < m) m = d; }); }); near[i].push(Math.sqrt(m) < (dir === 'v' ? cross : size / Math.max(1, n / 1.5)) * 0.07 ? 1 : 0); }); });
    function touch(i, j) { return i > j ? near[i][j] : near[j][i]; }
    function shape(c, b, st) { // 大小對不對得上（橫線、點、直線這種要看大小）
      var w = (b[2] - b[0]) / cross, h = (b[3] - b[1]) / cross;
      if (dir === 'h') {
        if (c === '1') return h < 0.4 ? -0.5 : w > h * 0.7 ? -0.35 : w > h * 0.42 && st && st.length === 1 && HW.len(st[0]) > Math.sqrt(w * w + h * h) * cross * 1.14 ? -0.14 : 0.02; // 一筆寫的 1 不會又寬又有轉彎（那是 7）
        if (c === '7' && w < h * 0.34) return (h < 0.35 ? -0.3 : 0) - 0.14; // 上面那一橫太短，是有帽子的 1
        if (c === '-') return h > w * 0.45 ? -0.5 : 0.02;
        if (/[0-9]/.test(c)) return h < 0.35 ? -0.3 : 0;
      } else {
        var bw = b[2] - b[0], bh = b[3] - b[1];
        if (c === 'ㄧ') return bh > bw * 0.45 || w < 0.3 ? -0.5 : 0.02;
        if (bw < bh * 0.2 || bh < bw * 0.2) return -0.3; // 只有一條線，不會是別的注音
      }
      return 0;
    }
    // best[i][st]：前 i 筆的最好讀法。注音有順序：聲母(1) → 介音(2) → 韻母(3)，各最多一個；數字沒有這個限制（st 都是 0）
    var zy = dir === 'v', best = [], i, k, q, st, NS = zy ? 4 : 1;
    function cls(c) { return !zy ? 0 : IDX_Z[c] <= 20 ? 1 : IDX_Z[c] <= 23 ? 2 : 3; }
    function follow(st, pc, c) { if (!zy) return true; var k2 = cls(c); if (k2 <= st) return false; if (k2 === 3 && st === 2 && MED[pc] && !MED[pc].test(c)) return false; if (k2 === 3 && pc && st === 1 && /[ㄐㄑㄒ]/.test(pc)) return false; if (c === 'ㄨ' && /[ㄐㄑㄒ]/.test(pc || '')) return false; if (c === 'ㄧ' && /[ㄍㄎㄏㄓㄔㄕㄖㄗㄘㄙㄈ]/.test(pc || '')) return false; if (c === 'ㄩ' && pc && !/[ㄋㄌㄐㄑㄒ]/.test(pc)) return false; return true; }
    for (i = 0; i <= n; i++) { best.push([]); for (st = 0; st < NS; st++) best[i].push(null); }
    best[0][0] = { s: 0, t: '', g: [] };
    for (i = 1; i <= n; i++) for (k = 1; k <= Math.min(maxPer, i); k++) for (st = 0; st < NS; st++) {
      var pv = best[i - k][st]; if (!pv) continue; var G = grp(i - k, k), pc = pv.g.length ? pv.g[pv.g.length - 1].c : '';
      Object.keys(G.sc).forEach(function (c) {
        if (!follow(st, pc, c)) return; var ns = cls(c), v = pv.s + (G.sc[c] + shape(c, G.b, G.st) - G.pen - BASE) * Math.pow(k, 0.7);
        if (!best[i][ns] || v > best[i][ns].s) best[i][ns] = { s: v, t: pv.t + c, g: pv.g.concat([{ c: c, s: G.sc[c] + shape(c, G.b, G.st), b: G.b, k: k }]) };
      });
    }
    var r = null; for (st = 0; st < NS; st++) if (best[n][st] && (!r || best[n][st].s > r.s)) r = best[n][st];
    r = r || { s: -9, t: '', g: [] };
    // 一定要讀成 want 的話，最好可以幾分
    function force(want) {
      var W = want.split ? want.split('') : want, m = W.length, tb = []; for (i = 0; i <= n; i++) { tb.push([]); for (k = 0; k <= m; k++) tb[i].push(null); } tb[0][0] = { s: 0, g: [] };
      for (i = 1; i <= n; i++) for (q = 1; q <= m; q++) for (k = 1; k <= Math.min(maxPer, i); k++) {
        var p2 = tb[i - k][q - 1]; if (!p2) continue; var G2 = grp(i - k, k), c2 = W[q - 1], s0 = G2.sc[c2];
        if (s0 === undefined) { if (alpha.indexOf(c2) < 0) continue; s0 = HW.compare(HW.prepare(G2.st), c2).s; if (dir === 'h' && k > 1) s0 -= loose(ord.slice(i - k, i).sort(function (a, b) { return a - b; }), c2, s0); G2.sc[c2] = s0; }
        var v2 = p2.s + (s0 + shape(c2, G2.b, G2.st) - G2.pen - BASE) * Math.pow(k, 0.7);
        if (!tb[i][q] || v2 > tb[i][q].s) tb[i][q] = { s: v2, g: p2.g.concat([{ c: c2, s: s0 + shape(c2, G2.b, G2.st), b: G2.b, k: k }]) };
      }
      return tb[n][m];
    }
    /* 照寫的先後切：孩子都是寫完一個數字才寫下一個。切開以後，每一段最像的剛好是答案的那個數字、一個比一個靠右，就是寫對了；靠得再近、黏在一起也沒關係 */
    function steps(want) {
      var m = want.length, memo = {};
      function part(i, k) { var key = i + ',' + k, st, b, sc, top = -9; if (memo[key]) return memo[key]; st = strokes.slice(i, i + k); b = HW.bbox(st); sc = symScores(st, alpha, 5); Object.keys(sc).forEach(function (c) { sc[c] += shape(c, b, st) - (k > 1 ? loose(st.map(function (_, z) { return i + z; }), c, sc[c]) : 0); top = Math.max(top, sc[c]); }); return (memo[key] = { b: b, sc: sc, top: top }); }
      function go(i, q, pb) {
        if (q === m) return i === n; if (n - i < m - q) return false;
        for (var k = 1; k <= Math.min(maxPer, n - i); k++) {
          var p = part(i, k), b = p.b, s = p.sc[want[q]]; if (s === undefined || s < 0.72 || s < p.top - 0.02 || tail(i + k - 1) === i + k) continue;
          if (pb && !((b[0] + b[2]) / 2 > pb[0] + (pb[2] - pb[0]) * 0.78 && (pb[0] + pb[2]) / 2 < b[0] + (b[2] - b[0]) * 0.22)) continue;
          if (go(i + k, q + 1, b)) return true;
        }
        return false;
      }
      return go(0, 0, null);
    }
    return { t: r.t, s: r.s, g: r.g, want: want ? force(want) : null, force: force, steps: steps };
  }
  HW._reader = reader;
  // 小數點：很小的一點，先拿出來
  function takeDots(strokes) {
    var all = HW.bbox(strokes), h = Math.max(all[3] - all[1], 1), dots = [], rest = [];
    strokes.forEach(function (s) { var b = HW.bbox([s]), d = Math.max(b[2] - b[0], b[3] - b[1]); if (d < h * 0.2 && (b[1] + b[3]) / 2 > all[1] + h * 0.62) dots.push(b); else rest.push(s); });
    return { dots: dots, rest: rest };
  }
  /* 讀一個數字。want 是答案（字串），會比「讀成答案」和「讀成別的」哪個比較像 */
  HW.readNumber = function (strokes, want, ops) {
    strokes = strokes.filter(function (s) { return s.length; }); if (!strokes.length) return { t: '', v: 'blank' };
    var d = takeDots(strokes); if (!d.rest.length) return { t: '', v: 'unsure' };
    var alpha = ops ? DIG.concat(OPS) : DIG, wn = want === undefined ? null : String(want).replace(/[.,\s]/g, '');
    var r = reader(d.rest, alpha, 'h', 3, wn), txt = r.t, g = r.g;
    function withDot(t, g) { if (!d.dots.length) return t; var x = (d.dots[0][0] + d.dots[0][2]) / 2, k = 0; g.forEach(function (o) { if ((o.b[0] + o.b[2]) / 2 < x) k++; }); return t.slice(0, k) + '.' + t.slice(k); }
    var out = { t: withDot(txt, g), s: r.s, min: Math.min.apply(null, g.map(function (o) { return o.s; }).concat([1])) };
    if (wn !== null) {
      var f = r.want, gap = f ? f.s - r.s : -9, fmin = f ? Math.min.apply(null, f.g.map(function (o) { return o.s; })) : -9;
      var dotOk = f && withDot(wn, f.g) === String(want).replace(/[,\s]/g, '');
      out.gap = gap; out.fmin = fmin;
      if (f && gap > -0.03 && fmin > 0.50 && dotOk) out.v = 'ok';
      else if (out.min > 0.55 && r.g.length && (gap < -0.06 || !dotOk)) out.v = 'other';
      else out.v = 'unsure';
      if (out.v !== 'ok' && dotOk && !ops && r.steps(wn)) { out.v = 'ok'; out.gap = 0; }
    }
    return out;
  };
  /* ---------- 算式：寫在一大塊空白裡，可以寫成一行、分成兩三行，旁邊還可以有直式 ---------- */
  var EXP = DIG.concat(OPS), PAR = EXP.concat(['(', ')']);
  /* 切成一行一行（同一行裡隔很遠的再切開）→ [[筆畫…], …] */
  HW.lines = function (strokes) {
    var L = strokes.filter(function (s) { return s.length; }).map(function (s) { var b = HW.bbox([s]); return { s: s, b: b, h: b[3] - b[1], w: b[2] - b[0], y: (b[1] + b[3]) / 2 }; }), hs = L.map(function (o) { return o.h; }).sort(function (a, b) { return b - a; }); if (!L.length) return [];
    var H = Math.max(hs[Math.floor(hs.length * 0.3)], hs[0] * 0.35, (hs[2] || 0) * 0.7 /* 5÷5=1：高的只有三筆 */, 1), rows = []; L = L.filter(function (o) { return !(o.w > H * 2.6 && o.h < H * 0.5); }); // 直式的橫線不算
    L.filter(function (o) { return o.h > H * 0.5; }).sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { var r = rows[rows.length - 1]; if (r && o.y - r.y < H * 0.62) { r.l.push(o); r.y = r.l.reduce(function (a, x) { return a + x.y; }, 0) / r.l.length; } else rows.push({ y: o.y, l: [o] }); });
    if (!rows.length) return [L.map(function (o) { return o.s; })];
    L.filter(function (o) { return o.h <= H * 0.5; }).forEach(function (o) {
      var e = [o.s[0], o.s[o.s.length - 1]], home = rows.filter(function (r) { return r.l.some(function (q) { return [q.s[0], q.s[q.s.length - 1]].some(function (a) { return e.some(function (c) { return Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) < H * 0.16; }); }); }); })[0]; if (home) { home.l.push(o); return; } // 頭尾碰在一起的（2 的底線、5 的帽子）跟著那一行
      rows.sort(function (a, b) { return Math.abs(a.y - o.y) - Math.abs(b.y - o.y); })[0].l.push(o); });
    var out = []; rows.sort(function (a, b) { return a.y - b.y; }).forEach(function (r) {
      var g = [], c = [], end = -1e9, i, j; r.l.sort(function (a, b) { return a.b[0] - b.b[0]; }).forEach(function (o) { if (c.length && o.b[0] - end > H * 0.8) { g.push(c); c = []; } c.push(o); end = Math.max(end, o.b[2]); }); g.push(c);
      out.push(r.l); if (g.length > 1 && g.length < 9) for (i = 0; i < g.length; i++) for (j = i; j < g.length; j++) if ((i || j < g.length - 1) && out.length < 24) { c = [].concat.apply([], g.slice(i, j + 1)); if (c.length > 3) out.push(c); } // 旁邊有直式：連續的幾段都試試看
    });
    return out.map(function (c) { return strokes.filter(function (s) { return c.some(function (o) { return o.s === s; }); }); });
  };
  /* 小數點拿掉（÷ 的兩個點、短橫線留著） */
  function noDots(st) {
    var b = HW.bbox(st), h = Math.max(b[3] - b[1], 1), B = st.map(function (s) { return HW.bbox([s]); });
    return st.filter(function (s, i) { var a = B[i], x = (a[0] + a[2]) / 2; if (Math.max(a[2] - a[0], a[3] - a[1]) >= h * 0.2 || (a[1] + a[3]) / 2 < b[1] + h * 0.55) return true; return B.some(function (c, j) { return j !== i && c[2] - c[0] > (c[3] - c[1]) * 2.2 && c[2] - c[0] < h * 1.3 && x > c[0] && x < c[2]; }); });
  }
  /* 算算看：'200-(28+38)' → 134；不是算式回 NaN */
  HW.calc = function (t) {
    var i = 0, bad = false; function num() { if (t[i] === '(') { i++; var v = sum(); if (t[i] !== ')') bad = true; i++; return v; } var m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) { bad = true; return NaN; } i += m[0].length; return +m[0]; }
    function mul() { var v = num(), o; while (!bad && (t[i] === '×' || t[i] === '÷')) { o = t[i++]; var w = num(); v = o === '×' ? v * w : v / w; } return v; }
    function sum() { var v = mul(), o; while (!bad && (t[i] === '+' || t[i] === '-')) { o = t[i++]; var w = mul(); v = o === '+' ? v + w : v - w; } return v; }
    if (!/[+\-×÷]/.test(t)) return NaN; var r = sum(); return bad || i < t.length ? NaN : Math.round(r * 1e6) / 1e6;
  };
  /* 批改算式。x：{ wants: ['38×3-38', …] 這樣寫都算對（不含小數點也行）, part: 只列了其中一步的寫法, nums: 題目裡的數字, ans: 答案 }
     回傳 { v:'blank'｜'ok'｜'other' 看起來是別的算式（as）｜'none' 沒有看到算式（只有數字、亂畫）｜'unsure' 有列式，但看不太清楚（like：有多像對的，越接近 0 越像）, as, at：as 的小數點是準的, g：有多像 }
     字寫得開，一行會被切成好幾段，讀到的可能只有半截（54+）。所以不是只看讀到什麼：再拿題目的數字兩兩加減乘除去比，像對的還是像別的 */
  HW.checkExpr = function (strokes, x) {
    strokes = (strokes || []).filter(function (s) { return s && s.length; }); if (!strokes.length) return { v: 'blank', as: '' }; if (strokes.length < 3 || strokes.length > 90) return { v: strokes.length < 3 ? 'none' : 'unsure', as: '' };
    var al = x.wants.some(function (w) { return w.indexOf('(') >= 0; }) ? PAR : EXP, bare = function (w) { return w.replace(/\./g, ''); }, W = x.wants.map(bare), best = null, full = null, fg = 0, rows = [], gR = -9, gW = -9, said = null, wrong = null, eq = '';
    function low(f) { return Math.min.apply(null, f.g.map(function (o) { return o.s; })); }
    /* 讀到的數字都沒有小數點（1446）：換回題目的數字（14.46）再算 */
    if (!x.pt) { x.pt = {}; (x.nums || []).concat(x.wants.join(' ').match(/\d+(\.\d+)?/g) || []).forEach(function (n) { if (n.indexOf('.') > 0) x.pt[bare(n)] = n; }); }
    function val(p) { return HW.calc(p.replace(/\d+/g, function (d) { return x.pt[d] || d; })); }
    HW.lines(strokes).forEach(function (st) {
      st = noDots(st); if (st.length < 3 || st.length > 40) return; var R = reader(st, al, 'h', 3), t = R.t.replace(/--/g, '='), mn = R.g.length ? R.g.reduce(function (a, o) { return a + o.s; }, 0) / R.g.length : 0;
      W.forEach(function (w) { if (full || w.length > st.length + 2) return; var f = R.force(w); if (!f) return; var g = f.s - R.s, m = low(f); if (g > -0.1 - 0.025 * w.length && m > 0.4) { full = w; fg = g; } gR = Math.max(gR, g / w.length); });
      if (!full) t.split('=').forEach(function (p) { if (W.indexOf(p) >= 0) full = p; else if ((HW.calc(p) === x.ans || val(p) === x.ans) && p.length > eq.length) eq = p; });
      var op = /\d[+\-×÷]\(?\d/.test(t), e = t.split('=')[0]; if (!best || (op && !best.op) || (op === best.op && mn > best.mn)) best = { t: t, op: op, mn: mn };
      if (op && mn > 0.6 && !isNaN(HW.calc(e)) && (!said || t.length > said.n)) said = { as: e, n: t.length, mn: mn }; // 讀得出一整行別的算式
      rows.push({ R: R, n: st.length });
    });
    if (!full && eq && !(said && said.as.length > eq.length && HW.calc(said.as) !== x.ans && val(said.as) !== x.ans)) full = eq; // 沒列在 wants 裡的寫法，算出來剛好是答案也算對；但是 94-14=80 切一半的 94-1 不算
    if (full) return { v: 'ok', as: full, g: fg }; if (!best) return { v: 'none', as: '' };
    // 題目的數字（還有做到一半的數字）兩兩加減乘除，去掉算對的、只列一步的
    if (x.nums) {
      if (!x.no) { var ns = x.nums.concat((x.wants.concat(x.part || []).join(' ').match(/\d+(\.\d+)?/g) || [])).filter(function (n, i, l) { return l.indexOf(n) === i && n !== String(x.ans); }).slice(0, 7), ok = W.concat((x.part || []).map(bare)); x.no = []; ns.forEach(function (a) { ns.forEach(function (b) { if (a === b) return; '+-×÷'.split('').forEach(function (o) { var e = a + o + b, v = Math.round(HW.calc(e) * 1000) / 1000; if (!(v > 0) || v === x.ans || ok.indexOf(bare(e)) >= 0) return; x.no.push([bare(e), e]); if (String(v).length < 7) x.no.push([bare(e + '=' + v), e]); }); }); }); }
      rows.forEach(function (r) { x.no.forEach(function (z) { var w = z[0]; if (w.length > r.n + 2 || r.n > w.length * 2.4 + 2) return; var f = r.R.force(w); if (!f) return; var g = (f.s - r.R.s) / w.length; if (g > gW) { gW = g; wrong = { as: z[1], m: low(f) }; } }); });
    }
    if (said && x.no) x.no.some(function (z) { if (z[0] === said.as) { said.as = z[1]; said.at = true; return true; } });
    if (wrong && gW > -0.05 && wrong.m > 0.4 && gW > gR + 0.01) return { v: 'other', as: wrong.as, at: true };
    if (said && gR < -0.12) return { v: 'other', as: said.as, at: said.at };
    if (!best.op && !(wrong && gW > gR) || best.mn < 0.55) return { v: 'none', as: best.t };
    return { v: said && said.mn > 0.72 ? 'other' : 'unsure', as: said ? said.as : best.t.split('=')[0], like: gR };
  };
  /* 讀注音（直的寫，聲調在右邊或上面）。want 例：'ㄏㄨˋ' */
  function toneOf(s, col) { // 一筆看是哪個聲調
    var b = HW.bbox([s]), w = b[2] - b[0], h = b[3] - b[1], n = s.length, a = s[0], z = s[n - 1], sz = Math.max(w, h);
    if (sz < col * 0.17) return ['˙', 0.9];
    var lo = 0, i; for (i = 0; i < n; i++) if (s[i][1] > s[lo][1]) lo = i;
    var dip1 = s[lo][1] - a[1], dip2 = s[lo][1] - z[1];
    if (dip1 > sz * 0.22 && dip2 > sz * 0.22 && Math.abs(z[0] - a[0]) > sz * 0.3) return ['ˇ', 0.95];
    var L = a[0] <= z[0] ? [a, z] : [z, a], dx = L[1][0] - L[0][0], dy = L[1][1] - L[0][1], ang = Math.atan2(dy, dx) * 180 / PI; // 從左到右
    if (ang < -14 && ang > -86) return ['ˊ', 0.95]; if (ang > 14 && ang < 86) return ['ˋ', 0.95];
    if (Math.abs(ang) <= 14) return ['', 0.5]; return ['ˋ', 0.55];
  }
  /* 孩子會寫混的注音（樣子像，或念起來像） */
  var LIKE_Z = {}; 'ㄅㄆㄉ ㄆㄅㄈ ㄇㄋ ㄈㄏㄆ ㄉㄊㄌ ㄊㄉ ㄋㄌ ㄌㄋㄖ ㄍㄎㄑ ㄎㄍ ㄏㄈ ㄐㄑㄓ ㄑㄐㄒ ㄒㄕㄙ ㄓㄗㄐ ㄔㄘㄓ ㄕㄙㄒ ㄖㄌㄙ ㄗㄓㄕ ㄘㄔㄗ ㄙㄕㄒ ㄧㄨㄩ ㄨㄩㄧ ㄩㄨㄧ ㄚㄛ ㄛㄜㄡ ㄜㄛㄡ ㄝㄟㄞ ㄞㄟㄝ ㄟㄞㄝ ㄠㄡ ㄡㄛㄠ ㄢㄤㄣ ㄣㄥㄢ ㄤㄢㄥ ㄥㄣㄤ ㄦㄜ'.split(' ').forEach(function (x) { LIKE_Z[x[0]] = x.slice(1); });
  HW.readZhuyin = function (strokes, want) {
    strokes = strokes.filter(function (s) { return s.length; }); if (!strokes.length) return { t: '', v: 'blank' };
    var all = HW.bbox(strokes), H = Math.max(all[3] - all[1], 1), W0 = Math.max(all[2] - all[0], 1), res = [], wt = want ? (want.match(/[ˊˇˋ˙]/) || [''])[0] : null, wb = want ? want.replace(/[ˊˇˋ˙]/g, '') : null;
    // 哪一筆是聲調：試「沒有聲調」和「每一筆可能是聲調」的切法
    function tryTone(ti) {
      var body = strokes.filter(function (_, i) { return i !== ti; }); if (!body.length) return;
      var b = HW.bbox(body), col = Math.max(b[2] - b[0], (b[3] - b[1]) / 3, 1), tone = '', ts = 0;
      if (ti >= 0) {
        var tb = HW.bbox([strokes[ti]]), tx = (tb[0] + tb[2]) / 2, ty = (tb[1] + tb[3]) / 2, tk = toneOf(strokes[ti], col), right = tb[0] > b[2] - col * 0.18 && ty > b[1] - col * (b[3] - b[1] < col * 0.3 ? 0.7 : 0.2) /* 只有一個 ㄧ 的時候，聲調本來就會比那一橫高 */, top = ty < b[1] + col * 0.05 && Math.max(tb[2] - tb[0], tb[3] - tb[1]) < col * 0.3;
        if (tk[0] === '˙' ? !(top || right) : !right) return; if (!tk[0]) return;
        tone = tk[0]; ts = 0.10 * tk[1];
        if (Math.max(tb[2] - tb[0], tb[3] - tb[1]) > col * 1.15) ts -= 0.2;
      }
      var r = reader(body, ZY, 'v', 5, wb); res.push({ t: r.t + tone, tone: tone, force: r.force, s: r.s + ts, g: r.g, want: r.want && tone === wt ? { s: r.want.s + ts, g: r.want.g } : null });
    }
    tryTone(-1);
    // 只有靠右邊、或最上面的小筆畫才可能是聲調
    strokes.forEach(function (s, i) { var b = HW.bbox([s]); if (strokes.length > 1 && ((b[0] + b[2]) / 2 > all[0] + W0 * 0.55 || (b[3] < all[1] + H * 0.25 && Math.max(b[2] - b[0], b[3] - b[1]) < W0 * 0.35))) tryTone(i); });
    res.sort(function (a, b) { return b.s - a.s; });
    var top = res[0], out = { t: top.t, s: top.s, min: Math.min.apply(null, top.g.map(function (o) { return o.s; }).concat([1])) };
    if (want) {
      var f = null; res.forEach(function (x) { if (x.want && (!f || x.want.s > f.s)) f = x.want; });
      var fmin = f ? Math.min.apply(null, f.g.map(function (o) { return o.s; })) : -9; out.gap = f ? f.s - top.s : -9; out.fmin = fmin;
      out.v = f && out.gap > -0.03 && fmin > 0.50 ? 'ok' : (out.min > 0.60 || (out.min > 0.42 && top.t.replace(/[ˊˇˋ˙]/g, '') === wb)) && out.gap < -0.06 ? 'other' : 'unsure'; // 符號都對、只有聲調不同：直接說聲調不一樣
      /* 少寫一個音（ㄑㄧㄤˊ 寫成 ㄑㄤˊ，ㄤ 上面那一橫會被看成 ㄧ）、寫成很像的音（ㄕㄧㄚˋ 拼不出來，只會變成看不清楚）：有一個音不太像的時候，照這幾種錯法再讀一次，像很多就是寫錯 */
      if (f && (out.v === 'ok' || out.v === 'unsure') && fmin < 0.8) {
        var hy = [], hb = fmin + 0.1; wb.split('').forEach(function (c, i) { var a = wb.slice(0, i), z = wb.slice(i + 1); if (wb.length > 1) hy.push(a + z); (LIKE_Z[c] || '').split('').forEach(function (k) { hy.push(a + k + z); }); });
        hy.forEach(function (h) { res.forEach(function (x) { if (x.tone !== wt) return; var y = x.force(h), m = y ? Math.min.apply(null, y.g.map(function (o) { return o.s; })) : -9; if (m > hb) { hb = m; out.v = 'other'; out.t = h + wt; } }); });
      }
    }
    return out;
  };
})(typeof window !== 'undefined' ? window : this);

/* 第三段：批改一個格子。接在 hw2.js 後面 */
(function (root) {
  'use strict';
  var HW = root.HW;
  /* 長得像的字：NB[字] = '像的字連在一起'（hw-data.js） */
  var NB = {}; HW.addNear = function (o) { Object.keys(o).forEach(function (k) { NB[k] = o[k]; }); }; HW.near = function (c) { return NB[c] || ''; };
  /* 孩子真的會寫混的字（季／李、羞／差）：差一點點也要分出來 */
  var TW = {}; HW.addTwin = function (o) { Object.keys(o).forEach(function (k) { TW[k] = o[k]; }); }; HW.twin = function (c) { return TW[c] || ''; };
  /* 同音字：SAME[字] = '念起來一樣的字'；COMMON：題庫裡出現過的字。猜孩子寫了哪個字的時候，這兩種優先 */
  var SAME = {}, COMMON = ''; HW.addSame = function (o, c) { SAME = o; COMMON = c || ''; }; HW.same = function (c) { return SAME[c] || ''; };
  /* 標準字形（教育部筆順，strokes/ 裡的檔）：載入以後，正確答案就多一種樣子可以比，也才能說少了哪一筆 */
  var STD = {}; HW.std = STD;
  function lean(st, deg) { var C = Math.cos(deg * Math.PI / 180), S = Math.sin(deg * Math.PI / 180); return st.map(function (s) { var x = 0, y = 0; s.forEach(function (p) { x += p[0] / s.length; y += p[1] / s.length; }); return s.map(function (p) { return [x + (p[0] - x) * C - (p[1] - y) * S, y + (p[0] - x) * S + (p[1] - y) * C]; }); }); }
  HW.addStd = function (ch, medians) { // medians：1024 的座標、y 往上
    var st = medians.map(function (m) { return m.map(function (p) { return [p[0] / 1024 * 100, (900 - p[1]) / 1024 * 100]; }); });
    STD[ch] = st; var o = HW.has(ch) ? HW.tpl(ch).filter(function (t) { return !t.std; }).map(function (t) { return t.st; }) : [];
    if (st.length <= 4) [5, -5].forEach(function (deg) { o.push(lean(st, deg)); }); // 筆畫少的字，每一筆歪一點點看起來就差很多：歪的樣子也放進來比
    HW.addShape(ch, [st].concat(o)); HW.tpl(ch)[0].std = true;
  };
  function isHan(c) { return /[\u3400-\u9fff\uf900-\ufaff]/.test(c); }
  /* 孩子到底寫了哪個字：從全部認得的字裡找最像的。字形要先準備（HW.warm 會趁空檔一點一點做，沒做完就用到時一次做完） */
  var ALL = null, NO = null, F32 = null, FNN = 0, at = 0, LATE = []; // NO[字]＝第幾個；LATE：準備好以後才載入、或換了樣子的字
  function prep(ms) {
    if (!ALL) { ALL = HW.chars().filter(isHan); NO = {}; ALL.forEach(function (c, i) { NO[c] = i; }); FNN = HW.featOf(ALL[0]).length; F32 = new Float32Array((ALL.length + 240) * FNN); at = 0; LATE = []; }
    var t0 = Date.now(), n = 0, c, i, big; function over() { return ms && ++n % 8 === 0 && Date.now() - t0 > ms; }
    while (at < ALL.length) { F32.set(HW.featOf(ALL[at]), at * FNN); at++; if (over()) return false; }
    while (LATE.length) { c = LATE.pop(); i = NO[c]; if (i === undefined) { i = NO[c] = ALL.length; ALL.push(c); at = ALL.length; if (at * FNN > F32.length) { big = new Float32Array((at + 240) * FNN); big.set(F32); F32 = big; } } F32.set(HW.featOf(c), i * FNN); if (over()) return false; }
    return true;
  }
  var shape0 = HW.addShape; HW.addShape = function (name, l) { shape0(name, l); if (ALL && isHan(name) && LATE.indexOf(name) < 0) LATE.push(name); };
  HW.warm = function () { if (HW._warm) return; HW._warm = true; var idle = root.requestIdleCallback || function (f) { return setTimeout(f, 24); }; idle(function go(d) { if (!prep(d && d.timeRemaining ? Math.max(6, Math.min(24, d.timeRemaining() - 2)) : 10)) idle(go, { timeout: 400 }); else HW._warm = false; }, { timeout: 400 }); };
  HW.guess = function (pr, n) { // 回傳最像的 n 個字（粗看）
    prep(); var o = [], f = pr.f, i, j, s, k; for (i = 0; i < ALL.length; i++) { s = 0; k = i * FNN; for (j = 0; j < FNN; j++) s += F32[k + j] * f[j]; o.push([s, i]); }
    return o.sort(function (a, b) { return b[0] - a[0]; }).slice(0, n || 12).map(function (x) { return ALL[x[1]]; });
  };
  /* 批改一個格子。strokes：[[ [x,y], … ], …]；want：應該寫什麼（一個國字、一個注音音節、一個數字）
     回傳 { v, as, miss, extra, why }
       v＝'blank'  沒有寫
          'ok'     看得懂，寫對了
          'almost' 是這個字，但是好像少一筆或多一筆（miss：少了第幾筆，從 0 開始；extra：多了孩子的第幾筆）
          'other'  看起來是別的（as：看成什麼）
          'unsure' 看不清楚，請孩子自己核對，不要直接當成錯
                   （poor：不太像這個字，多半是亂畫；far：差太多，一定是塗鴉）
                   （'almost' 又有 sure：很確定少了，不是連筆，miss 是少掉的那幾筆。考卷上可以直接算錯；描寫的時候提醒他補上就好
                     　又有 part：少了連續兩筆以上，只寫了一塊；這時候 poor 也是 true，一定要算錯）
     want 給陣列＝這些都算對 */
  /* 只寫了一塊：孩子寫的剛好是正確的字少掉連續的一段（「架」只寫了「加」、「塑」忘了「土」）。回傳 { d 拿掉那一段以後像了多少（越大越確定）, miss 少了哪幾筆（從 0 開始）}，不是就回傳 null */
  function lost(pr, want, s0) {
    var S = STD[want], N = S ? S.length : 0, n = pr.p.length, best = null, L, a, k, f, m, s; if (N < 4 || n < 2 || n >= N) return null;
    for (L = Math.max(1, N - n - 1); L <= Math.min(N - 2, N - n + 1); L++) for (a = 0; a + L <= N; a++) {
      k = normalizeOf(S.filter(function (x, i) { return i < a || i >= a + L; })); f = HW.dot(pr.f, k.f); if (f < 0.86) continue;
      m = HW.pair(pr.p, k.p).cost; s = f - 0.16 * Math.min(1.6, m); if (m < 0.6 && (!best || s > best.s)) best = { s: s, a: a, L: L };
    }
    if (!best) return null; var o = []; for (a = 0; a < best.L; a++) o.push(best.a + a); return { d: best.s - s0, miss: o };
  }
  function normalizeOf(st) { return HW.prepare(st); }
  HW.check = function (strokes, want, opt) {
    opt = opt || {}; strokes = (strokes || []).filter(function (s) { return s && s.length; });
    if (!strokes.length) return { v: 'blank' };
    if (Array.isArray(want)) { var rs = want.map(function (w) { return HW.check(strokes, w, opt); }), od = ['ok', 'almost', 'unsure', 'other', 'blank'], b = rs[0]; rs.forEach(function (r) { if (od.indexOf(r.v) < od.indexOf(b.v)) b = r; }); return b; }
    want = String(want); var ink = 0; strokes.forEach(function (s) { ink += HW.len(s); });
    var bb = HW.bbox(strokes), size = Math.max(bb[2] - bb[0], bb[3] - bb[1]);
    if (/^[0-9.,+\-×÷=]+$/.test(want)) { var n = HW.readNumber(strokes, want, /[+\-×÷=]/.test(want)); return { v: n.v, as: n.t, gap: n.gap, poor: n.v === 'unsure' && !(n.gap > -0.15 && n.fmin > 0.35) }; }
    if (/[ㄅ-ㄩ]/.test(want)) { var z = HW.readZhuyin(strokes, want); return { v: z.v, as: z.t, gap: z.gap, poor: z.v === 'unsure' && !(z.gap > -0.15 && z.fmin > 0.35) }; }
    if (!isHan(want) || !HW.has(want)) return { v: 'unsure', as: '' };
    var pr = HW.prepare(strokes), e = HW.compare(pr, want), cand = (NB[want] || '').split('').concat(opt.also || []).filter(function (c, i, l) { return c !== want && HW.has(c) && l.indexOf(c) === i; }), o = null;
    if (!cand.length && !opt.fast) cand = HW.guess(pr, 8).filter(function (c) { return c !== want; }); // 沒有形近字表的字：從認得的字裡挑最像的來比
    if (cand.length > 18) cand = cand.map(function (c) { return [c, Math.max.apply(null, HW.tpl(c).map(function (t) { return HW.dot(pr.f, t.f); }))]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 14).map(function (x) { return x[0]; }); // 要比的字很多時，先用整體的樣子挑出最像的，再細比
    var twin = null, clear = true; cand.forEach(function (c) {
      var r = HW.compare(pr, c); if (!o || r.s > o.s) o = r; if (opt.fast || r.sim < 0.87 || r.cost > 0.62 || e.s - r.s > 0.03) return;
      var d = HW.versus(pr, want, c), tw = (TW[want] || '').indexOf(c) >= 0; if (d < 0.06) clear = false; // 很像的字：再一筆一筆二選一
      if (e.s - r.s < 0.015 && d < (tw ? -0.05 : -0.12) && (!twin || d < twin.d)) twin = { ch: c, d: d };
    });
    var gap = o ? e.s - o.s : 0.1, std = STD[want] && HW.tpl(want)[0].std, r = { as: want, gap: gap, sim: e.sim, cost: e.cost, miss: [], extra: [] };
    r = judge(); if (r.v !== 'ok' && r.v !== 'other' && !opt.fast) { // 不像正確答案：看看是不是寫成別的字（同音字、別的生字……）
      var g = null; HW.guess(pr, 18).forEach(function (c) { if (c === want || cand.indexOf(c) >= 0) return; var x = HW.compare(pr, c); x.s2 = x.s + (HW.same(want).indexOf(c) >= 0 ? 0.03 : 0) + (COMMON.indexOf(c) >= 0 ? 0.02 : 0); if (!g || x.s2 > g.s2) g = x; });
      if (g && e.s - g.s < -0.06 && g.sim > 0.87 && g.cost < 0.62) { r.v = 'other'; r.as = g.ch; r.gap = e.s - g.s; delete r.poor; delete r.far; r.miss = []; r.extra = []; }
    }
    /* 形近字表不一定齊：不太像正確答案（分數低）卻算對的，和已經判成別的字的，都從全部認得的字裡再找一次更像的 */
    if (!opt.fast && (r.v === 'other' || r.v === 'ok' && e.s < 0.885)) {
      var y = null, z = r.v === 'ok' ? e : HW.compare(pr, r.as); HW.guess(pr, 18).forEach(function (c) { if (c === want || c === r.as) return; var x = HW.compare(pr, c); if (!y || x.s > y.s) y = x; });
      var up = y && y.sim > 0.87 && y.cost < 0.62 ? y.s - z.s : 0;
      if (r.v === 'other') { if (up > (twin && r.as === twin.ch ? 0.03 : 0.012)) r.as = y.ch; }
      else if (up > 0.065) { r.v = 'other'; r.as = y.ch; r.gap = -up; } else if (up > 0.045) { r.v = 'unsure'; r.gap = -up; }
    }
    if (std && !opt.fast && (r.v === 'ok' || r.v === 'almost' || r.v === 'unsure')) { // 寫的比標準的筆數少：是連筆，還是真的少了
      var gone = lost(pr, want, e.s), few = gone && gone.miss.length;
      if (gone && gone.d > (few > 1 ? 0.025 : 0.012)) { r.v = 'almost'; r.miss = gone.miss; r.extra = []; r.sure = true; r.poor = r.part = few > 1; delete r.far; } // 很確定少了：說得出少了哪幾筆
      else if (gone && gone.d > 0.002 && r.v !== 'unsure') { r.v = 'almost'; r.miss = gone.miss; r.extra = []; } // 可能少了：問孩子
      else if (gone && gone.d < -0.004 && r.v === 'almost' && !r.extra.length) { r.v = 'ok'; r.miss = []; } // 拿掉哪一筆都更不像：每一筆都在，只是連在一起寫
    }
    return r;
    function judge() {
    if (twin) { r.v = 'other'; r.as = twin.ch; return r; }
    // 塗鴉、差太多：不像任何一個
    if (e.sim < 0.80 || e.cost > 1.05) { r.v = o && o.sim > 0.88 && o.cost < 0.55 ? 'other' : 'unsure'; r.as = r.v === 'other' ? o.ch : ''; r.poor = true; if (e.sim < 0.74 || e.cost > 1.4) r.far = true; return r; }
    if (o && gap < -0.03 && o.sim > 0.87 && o.cost < 0.62) { r.v = 'other'; r.as = o.ch; return r; }
    // 少一筆、多一筆：用標準字形的筆數來看
    if (std) {
      var m = HW.match(HW.normalize(strokes), HW.normalize(STD[want])), T = STD[want].length;
      if (m.miss.length + m.extra.length > 0 && m.miss.length + m.extra.length <= Math.max(2, T * 0.25) && gap > -0.03 && e.sim > 0.84) { r.v = 'almost'; r.miss = m.miss; r.extra = m.extra; return r; }
      if (m.miss.length + m.extra.length > Math.max(2, T * 0.25)) { r.v = 'unsure'; return r; }
    }
    if ((gap >= 0.004 || gap > -0.03 && clear) && e.sim > 0.86 && e.cost < 0.68) r.v = 'ok'; else r.v = 'unsure';
    return r;
    }
  };
})(typeof window !== 'undefined' ? window : this);

/* 第四段：標準筆順（教育部《國字標準字體筆順學習網》，檔案在 strokes/，說明看 strokes/README.md） */
(function (root) {
  'use strict';
  var HW = root.HW, got = {}, n = 0, D = root.document, me = D && D.currentScript;
  HW.base = me && me.src ? me.src.replace(/[^\/]*$/, '') : ''; // 這個檔案在哪裡，strokes/ 就在哪裡
  HW.strokeData = {};
  /* 載入一個字的筆順。載入以後批改也會用到（才說得出少了哪一筆）。找不到檔案就回傳 null，不會出錯 */
  HW.loadStd = function (ch) {
    if (got[ch]) return got[ch];
    return (got[ch] = root.fetch(HW.base + 'strokes/' + encodeURIComponent(ch) + '.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { HW.addStd(ch, j.medians); HW.strokeData[ch] = j; } return j; }).catch(function () { delete got[ch]; return null; }));
  };
  /* 播筆順：在 el 裡一筆一筆寫出來（要先 loadStd）。opt：{ color, back:底下淡淡的字的顏色, hi:[第幾筆變紅，從 0 開始], only:只播 hi 那幾筆, speed }；回傳要播幾秒 */
  HW.order = function (el, ch, opt) {
    opt = opt || {}; var j = HW.strokeData[ch], id = 'hwo' + (++n), hi = opt.hi || [], sp = opt.speed || 1, t = 0, h; if (!j) return 0;
    h = '<svg viewBox="0 0 1024 1024" class="hw-order" aria-hidden="true"><style>@keyframes hwDraw{to{stroke-dashoffset:0}}</style><g transform="scale(1,-1) translate(0,-900)">' + j.strokes.map(function (s) { return '<path d="' + s + '" fill="' + (opt.back || '#e9e4da') + '"/>'; }).join('');
    j.strokes.forEach(function (s, i) {
      if (opt.only && hi.indexOf(i) < 0) return; var m = j.medians[i], L = 160, k; for (k = 1; k < m.length; k++) L += Math.sqrt(Math.pow(m[k][0] - m[k - 1][0], 2) + Math.pow(m[k][1] - m[k - 1][1], 2));
      var du = (0.18 + L / 2600) / sp;
      h += '<clipPath id="' + id + '_' + i + '"><path d="' + s + '"/></clipPath><path clip-path="url(#' + id + '_' + i + ')" d="M' + m.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + '" fill="none" stroke="' + (hi.indexOf(i) >= 0 ? '#e5484d' : opt.color || '#23262f') + '" stroke-width="190" stroke-linecap="round" stroke-dasharray="' + L.toFixed(0) + '" stroke-dashoffset="' + L.toFixed(0) + '" style="animation:hwDraw ' + du.toFixed(2) + 's ' + t.toFixed(2) + 's linear forwards"/>';
      t += du + 0.14 / sp;
    });
    el.innerHTML = h + '</g></svg>'; return t;
  };
})(typeof window !== 'undefined' ? window : this);
