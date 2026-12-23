/* =====================================================================
   幫字戴注音帽子（看國字，寫注音）：國字那一天的考卷多一大題「寫注音」。
   怎麼玩
     寫   左邊站著一個光頭的字，右邊一條直直的注音格，自己寫「ㄕ」「ㄡ」，聲調也要寫（寫在最後一個音的右上角）。
          寫的時候不說對錯。題目不會念出這個字怎麼念；按「看一下」會示範一次、念一次（隔天就先考這個字）。
     交卷 寫對：他寫的注音變成一頂帽子，跳到那個字的頭上，然後去打小字怪。寫錯：帽子歪掉、滑下來。
     訂正 圈出是哪一個音（或聲調）不對、少了什麼 → 念給他聽，鉛筆一個音一個音寫一次 → 他描一次 → 淡淡的注音躲起來，自己再寫一次。
          描的時候不管筆順，只看寫得像不像（描三次還不像就先用範本的，明天再考）。
   考哪些字（G1Zhu.LV、NO）
     只考 data.js 那 74 個字裡、已經教到的課。破音字、變調、輕聲的字不考（NO）。
     順序：1 一個聲符＋一個韻符（手 ㄕㄡˇ）→ 2 沒有聲符、或只有一個符號（我、是）→ 3 三拼（小 ㄒㄧㄠˇ）；同一種照課次。
     一張考卷考過的國字、題目語詞裡看得到注音的字，都不會同一張考注音（pick 的 ban），不然答案就在旁邊。
   批改（judge）：自己把筆畫一個音一個音讀（read），再參考 handwriting/hw.js 的 HW.check；寫成別的注音、少一個符號、少聲調、聲調錯都不算對。
     回傳 { v: ok｜sym 有一個音不對｜more 多一個音｜less 少一個音｜tone 聲調錯｜notone 少聲調｜knot 看不懂｜blank, as 看成什麼, at 第幾個符號（聲調是 -1）, bx 要圈的地方 }
   存在 g1:paper 的 zhu（和國字的 team 分開記）：{ 字: { b 盒子 1～5, due 哪天再考, last, n 考過幾次, ink 最後一次的筆跡, hurt 上次寫錯, pk 上次偷看 } }
     寫對隔 1、2、4、7、14 天再考；寫錯、偷看過的隔天先考。
   題目 q = { k:'zhu', c 國字, w 注音 }；筆跡 q.ink 存成整個格子（100×100）的座標：左邊一半站著字，右邊 48～100 是注音格。
   給 app.js 用：is、judge、model、pick、record、ask、cell、exam、win、hurt、stand、rescue、quiet；樣子在 zhu.css（class 都是 zh 加大寫開頭）。
   ===================================================================== */
(function (root) {
  'use strict';
  var Z = {}, D = document, F = root.FX, INK = '#2a1b3d', LEFT = 48; // 注音格從左邊 48% 開始，寬 52%
  var T = {
    name: '寫(ㄒㄧㄝˇ)注(ㄓㄨˋ)音(ㄧㄣ)', hat: '寫(ㄒㄧㄝˇ)注(ㄓㄨˋ)音(ㄧㄣ)，戴(ㄉㄞˋ)帽(ㄇㄠˋ)子(˙ㄗ)！',
    ask: '這(ㄓㄜˋ)個(˙ㄍㄜ)字(ㄗˋ)怎(ㄗㄣˇ)麼(˙ㄇㄜ)念(ㄋㄧㄢˋ)？寫(ㄒㄧㄝˇ)注(ㄓㄨˋ)音(ㄧㄣ)，幫(ㄅㄤ)他(ㄊㄚ)戴(ㄉㄞˋ)帽(ㄇㄠˋ)子(˙ㄗ)！', // 只有念，不會出現在畫面上
    sym: '這(ㄓㄜˋ)個(˙ㄍㄜ)音(ㄧㄣ)不(ㄅㄨˊ)對(ㄉㄨㄟˋ)喔(ㄛ)！', more: '多(ㄉㄨㄛ)了(˙ㄌㄜ)一(ㄧˊ)個(˙ㄍㄜ)音(ㄧㄣ)！', less: '少(ㄕㄠˇ)了(˙ㄌㄜ)一(ㄧˊ)個(˙ㄍㄜ)音(ㄧㄣ)！',
    tone: '聲(ㄕㄥ)調(ㄉㄧㄠˋ)不(ㄅㄨˊ)對(ㄉㄨㄟˋ)喔(ㄛ)！', notone: '少(ㄕㄠˇ)了(˙ㄌㄜ)聲(ㄕㄥ)調(ㄉㄧㄠˋ)！', extratone: '這(ㄓㄜˋ)是(ㄕˋ)第(ㄉㄧˋ)一(ㄧ)聲(ㄕㄥ)，聲(ㄕㄥ)調(ㄉㄧㄠˋ)不(ㄅㄨˊ)用(ㄩㄥˋ)寫(ㄒㄧㄝˇ)！',
    knot: '看(ㄎㄢˋ)不(ㄅㄨˋ)清(ㄑㄧㄥ)楚(ㄔㄨˇ)喔(ㄛ)！', hear: '聽(ㄊㄧㄥ)一(ㄧˋ)聽(ㄊㄧㄥ)，看(ㄎㄢˋ)我(ㄨㄛˇ)寫(ㄒㄧㄝˇ)！', trace: '跟(ㄍㄣ)著(˙ㄓㄜ)描(ㄇㄧㄠˊ)一(ㄧˊ)次(ㄘˋ)！', alone: '自(ㄗˋ)己(ㄐㄧˇ)寫(ㄒㄧㄝˇ)注(ㄓㄨˋ)音(ㄧㄣ)！',
    later: '沒(ㄇㄟˊ)關(ㄍㄨㄢ)係(ㄒㄧˋ)，明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！', thx: '帽(ㄇㄠˋ)子(˙ㄗ)好(ㄏㄠˇ)帥(ㄕㄨㄞˋ)！謝(ㄒㄧㄝˋ)謝(˙ㄒㄧㄝ)你(ㄋㄧˇ)！'
  };
  Z.T = T;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function by(c) { return root.G1P_CHARS.filter(function (o) { return o.c === c; })[0]; }

  /* ---------- 注音怎麼拆 ---------- */
  var INI = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ';
  Z.is = function (k) { return /^[ㄅ-ㄩ]+[ˊˇˋ]?$/.test(String(k)); };
  Z.split = function (z) { z = String(z || ''); return { s: z.replace(/[ˊˇˋ˙]/g, '').split(''), t: (z.match(/[ˊˇˋ˙]/) || [''])[0] }; };
  /* 不考的字：為什麼 */
  Z.NO = { 和: '破音字', 長: '破音字', 好: '破音字', 分: '破音字', 那: '破音字', 啊: '破音字', 誰: '有兩種念法', 什: '破音字', 不: '會變調', 的: '輕聲', 了: '輕聲', 個: '輕聲', 們: '輕聲', 子: '輕聲', 麼: '輕聲' };
  Z.level = function (o) { var p = Z.split(o.zy).s, i = INI.indexOf(p[0]) >= 0; return p.length === 3 ? 3 : p.length === 2 && i ? 1 : 2; };

  /* ---------- 批改 ---------- */
  /* 一個音一個音讀：先拿掉右邊的聲調，剩下的筆畫照順序（寫的順序、上下位置都試）分成幾堆，每一堆看最像哪一個符號。
     試幾種猜測：符號數剛好、少一個、多一個（ㄆㄨㄥˊ、ㄕㄜˋ 是孩子常寫的），哪一種最說得通就照那一種說。
     HW.check 看一整個音節，ㄒ 和 ㄧ 靠近一點就會看成別的，所以說錯在哪裡都靠這裡 */
  var MID = 'ㄧㄨㄩ', FIN = 'ㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ', RAW = {};
  function cls(c) { return INI.indexOf(c) >= 0 ? INI : MID.indexOf(c) >= 0 ? MID : FIN; }
  /* 一堆筆畫有多像符號 c：HW.compare，和「不照疏密拉開」的比法（ㄒ 的直線凸出一點點，HW.compare 就認不得），取比較像的 */
  function like(P, N, F, c) {
    var H = root.HW, R = RAW[c] || (RAW[c] = H.tpl(c).map(function (t) { var n = H.normalize(t.st, 0); return [n, H.feature(n)]; })), s = H.compare(P, c).s;
    R.forEach(function (t) { var d = H.dot(F, t[1]); if (d - 0.02 > s) s = Math.max(s, d - 0.16 * Math.min(1.6, H.match(N, t[0]).cost)); }); return s;
  }
  function peel(S) { // 最右邊那一筆是不是聲調
    var H = root.HW, k = -1, x = -1, B, b, t, c, q, w, z, lo = 0, g; if (S.length < 2) return { B: S, t: '' };
    S.forEach(function (s, i) { var e = H.bbox([s]); if (e[0] + e[2] > x) { x = e[0] + e[2]; k = i; } }); B = S.filter(function (_, i) { return i !== k; }); q = S[k]; b = H.bbox(B); t = H.bbox([q]); c = Math.max(b[2] - b[0], (b[3] - b[1]) / 3, 1); w = Math.max(t[2] - t[0], t[3] - t[1]);
    if (t[0] < b[2] - c * 0.18 || (t[1] + t[3]) / 2 < b[1] - c * 0.6 || w < c * 0.12 || w > c * 1.15) return { B: S, t: '' };
    z = q[q.length - 1]; q.forEach(function (p, i) { if (p[1] > q[lo][1]) lo = i; }); if (q[lo][1] - q[0][1] > w * 0.22 && q[lo][1] - z[1] > w * 0.22 && Math.abs(z[0] - q[0][0]) > w * 0.3) return { B: B, t: 'ˇ' };
    g = Math.atan2(z[1] - q[0][1], z[0] - q[0][0]) * 180 / Math.PI; if (g > 90) g -= 180; if (g < -90) g += 180; return g < -14 ? { B: B, t: 'ˊ' } : g > 14 ? { B: B, t: 'ˋ' } : { B: S, t: '' };
  }
  function read(B, hyp) { // hyp：幾種猜測；每一種回傳 { s 加起來多像, min 最不像的那一堆, as 看起來是哪幾個符號, box 每一堆在哪裡 }
    var H = root.HW, out = hyp.map(function () { return null; }), memo; function mid(s) { var b = H.bbox([s]); return b[1] + b[3]; }
    function pile(O, i, j, C) { var k = i + ',' + j, m = memo[k] || (memo[k] = { P: H.prepare(O.slice(i, j)), N: H.normalize(O.slice(i, j), 0) }); if (!m.F) m.F = H.feature(m.N); if (!m[C]) { m[C] = { top: '', all: {} }; C.split('').forEach(function (c) { m[C].all[c] = like(m.P, m.N, m.F, c); if (!m[C].top || m[C].all[c] > m[C].all[m[C].top]) m[C].top = c; }); } return m[C]; }
    [B, B.slice().sort(function (a, b) { return mid(a) - mid(b); })].forEach(function (O) {
      memo = {}; hyp.forEach(function (h, x) {
        var got = {}; function go(i, g) {
          if (g === h.length) return i === O.length ? { s: 0, min: 9, as: [], box: [] } : null; var k = i + '/' + g, best = null, j, m, c, v, q; if (k in got) return got[k];
          for (j = i + 1; j <= O.length - (h.length - g - 1) && j <= i + 5; j++) { q = go(j, g + 1); if (!q) continue; m = pile(O, i, j, cls(h[g])); c = m.top; if (m.all[h[g]] > m.all[c] - 0.05) c = h[g]; v = m.all[c]; if (!best || v + q.s > best.s) best = { s: v + q.s, min: Math.min(v, q.min), as: [c].concat(q.as), box: [H.bbox(O.slice(i, j))].concat(q.box) }; }
          return (got[k] = best);
        }
        var r = go(0, 0); if (r && (!out[x] || r.s > out[x].s)) out[x] = r;
      });
    });
    return out;
  }
  Z.judge = function (S, want) {
    S = (S || []).filter(function (s) { return s.length; }); if (!S.length) return { v: 'blank' }; if (S.length > 14) return { v: 'knot' };
    var r = root.HW.check(S, want), p = Z.split(want), n = p.s.length, e = peel(S), H = [{ w: p.s, v: 'same' }], R, b = -1, m, o, i;
    if (n > 1) p.s.forEach(function (_, i) { H.push({ w: p.s.filter(function (_, j) { return j !== i; }), v: 'less', at: i }); });
    if (n === 2 && INI.indexOf(p.s[0]) >= 0 && FIN.indexOf(p.s[1]) >= 0) H.push({ w: [p.s[0], 'ㄨ', p.s[1]], v: 'more', at: 1 });
    if (n === 2 && MID.indexOf(p.s[1]) >= 0) H.push({ w: p.s.concat('ㄝ'), v: 'more', at: 2 });
    if (n === 1) H.push({ w: [p.s[0], 'ㄜ'], v: 'more', at: 1 });
    R = read(e.B, H.map(function (h) { return h.w; }));
    R.forEach(function (x, i) { if (x && (b < 0 || x.min > R[b].min + 0.1)) b = i; }); m = b < 0 ? null : R[b]; o = b < 0 ? null : H[b];
    if (e.t) { R = read(S, [p.s])[0]; if (R && (!m || R.min > m.min + 0.04)) { m = R; o = H[0]; e.t = ''; } } // 靠右邊的那一筆其實是 ㄓ、ㄐ、ㄠ 的一部分，不是聲調
    if (!m || m.min < 0.52 || m.min < 0.6 && r.v !== 'ok' && r.v !== 'other') return { v: 'knot', as: r.as }; // 看不懂
    for (i = 0; i < o.w.length && m.as[i] === o.w[i]; i++);
    function box(k) { var a = root.HW.bbox(S), c = m.box[k]; return [c[0] - a[0], c[1] - a[1], c[2] - c[0], c[3] - c[1]].map(Math.round); } // 圈哪裡：從整個筆跡的左上角算起
    function hole(k) { // 少的那一個：圈兩個音中間空空的地方（第一個就圈上面，最後一個就圈下面）
      var a = root.HW.bbox(S), B = m.box, u = k ? B[k - 1][3] : B[0][1] - 24, d = k < B.length ? B[k][1] : u + 24, c = (u + d) / 2, h = Math.max(10, Math.min(24, d - u - 2)), x = Math.min.apply(null, B.map(function (b) { return b[0]; })), z = Math.max.apply(null, B.map(function (b) { return b[2]; })), y = c - h / 2;
      if (!k && y < 2) y = 2; return [x - a[0], y + 4 - a[1], z - x, h - 8].map(Math.round);
    }
    if (o.v !== 'same') return i < o.w.length && o.v === 'less' && r.v === 'other' && m.min < 0.6 ? { v: 'knot', as: r.as } : o.v === 'more' ? { v: 'more', as: m.as.join('') + e.t, at: o.at, bx: box(o.at) } : { v: 'less', as: m.as.join('') + e.t, at: o.at, bx: hole(o.at) };
    if (i < n) return { v: 'sym', as: m.as.join('') + e.t, at: i, bx: box(i) };
    if (e.t !== p.t) return { v: !p.t ? 'extratone' : !e.t ? 'notone' : 'tone', as: m.as.join('') + e.t, at: -1 };
    return m.min < 0.6 && r.v !== 'ok' ? { v: 'knot', as: r.as } : { v: 'ok', sure: true };
  };

  /* ---------- 範本：一個一個符號排成一直排，聲調在最後一個符號的右上角 ---------- */
  var BOX = { 1: [[32, 36]], 2: [[11, 35], [53, 35]], 3: [[4, 28], [36, 28], [68, 28]] }, TONE = { 'ˊ': [[0, 9], [9, 0]], 'ˇ': [[0, 0], [5, 9], [10, 0]], 'ˋ': [[0, 0], [9, 9]] };
  /* med 每一筆、of 每一筆是第幾個符號（聲調 -1）、box 每個符號的位置 */
  Z.model = function (z) {
    var p = Z.split(z), B = BOX[p.s.length], med = [], of = [], y; p.s.forEach(function (c, i) { root.HW.SYM[c][0].split('|').forEach(function (s) { med.push(s.trim().split(/\s+/).map(function (q) { q = q.split(',').map(Number); return [5 + q[0] * 0.3, B[i][0] + q[1] * B[i][1] / 100]; })); of.push(i); }); });
    if (p.t) { y = B[p.s.length - 1][0] + 3; med.push(TONE[p.t].map(function (q) { return [39 + q[0], y + q[1]]; })); of.push(-1); }
    return { med: med, of: of, box: B, vb: '0 0 52 100', cls: 'zhMd' };
  };

  /* ---------- 今天考哪幾個 ---------- */
  /* o = { t 今天, lesson 教到第幾課, n 幾題, ban 這張考卷上看得到的字 } */
  Z.pick = function (st, o) {
    var R = st.zhu || {}, all = root.G1P_CHARS.filter(function (c) { return c.l <= o.lesson && !Z.NO[c.c] && o.ban.indexOf(c.c) < 0; }), due, nw, out = [], bad;
    due = all.filter(function (c) { return R[c.c] && R[c.c].due <= o.t; }).sort(function (a, b) { a = R[a.c]; b = R[b.c]; return (b.hurt || b.pk || 0) - (a.hurt || a.pk || 0) || a.b - b.b || a.due - b.due; }); bad = due.filter(function (c) { return R[c.c].hurt || R[c.c].pk; });
    nw = all.filter(function (c) { return !R[c.c]; }).map(function (c, i) { return [Z.level(c) * 1000 + c.l * 100 + i / 100, c]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    if (o.bad) out = bad; else out = bad.length > 1 ? bad : due.slice(0, 1).concat(nw, due.slice(1)); // 一題舊的、一題新的；上次寫錯的先
    if (!o.bad && out.length < o.n) out = out.concat(all.filter(function (c) { return out.indexOf(c) < 0; }).sort(function (a, b) { return R[a.c].last - R[b.c].last; }));
    out = out.filter(function (c, i) { return !i || c.zy !== out[0].zy && (!c.pic || c.pic !== out[0].pic); }).slice(0, o.n); /* 兩題不要同一個音、同一張圖 */ return out.map(function (c) { return { k: 'zhu', c: c.c, w: c.zy }; });
  };
  Z.record = function (st, q, ok, t) {
    var R = st.zhu || (st.zhu = {}), o = R[q.c], due = !o || o.due <= t && o.last !== t, G = [1, 2, 4, 7, 14]; if (!o) o = R[q.c] = { b: 0, d: t, due: t, n: 0 };
    if (!ok) { o.b = 0; o.due = t + 1; o.hurt = 1; } else if (q.peek) { o.b = Math.max(1, Math.min(o.b, 1)); o.due = t + 1; o.pk = 1; o.hurt = 0; } else { if (due) { o.b = Math.min(5, o.b + 1); o.due = t + G[o.b - 1]; } o.hurt = o.pk = 0; }
    o.n++; o.last = t; if (ok) o.ink = q.ink; q.lv = 0;
  };

  /* ---------- 光頭的字、帽子 ---------- */
  function body(c) { var j = root.HW.strokeData[c]; return j ? j.medians.map(function (m) { return m.map(function (p) { return [p[0] / 10.24, (900 - p[1]) / 10.24]; }); }) : []; }
  function path(s) { return root.Pad.path(s); }
  function hatSvg(ink, col) {
    var S = typeof ink === 'string' ? root.Pad.unpack(ink) : ink, b = root.HW.bbox(S), w = Math.max(8, b[2] - b[0]) + 6, h = Math.max(8, b[3] - b[1]) + 6;
    return '<svg viewBox="-4 -12 88 122" aria-hidden="true"><circle cx="40" cy="-1" r="8.5" fill="#fff" stroke="' + INK + '" stroke-width="4"/><path d="M11 92L15 16Q40 2 65 16L69 92Z" fill="' + col + '" stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"/><rect x="21" y="17" width="38" height="72" rx="7" fill="#fffefb" stroke="' + INK + '" stroke-width="3"/><path d="M2 90Q40 104 78 90Q84 100 74 104Q40 114 6 104Q-4 100 2 90Z" fill="' + col + '" stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"/>' +
      '<svg x="23" y="19" width="34" height="68" viewBox="' + [b[0] - 3, b[1] - 3, w, h].map(function (v) { return v.toFixed(1); }).join(' ') + '"><g fill="none" stroke="' + INK + '" stroke-width="' + (h / 68 * 3.6).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round">' + S.map(function (s) { return '<path d="' + path(s) + '"/>'; }).join('') + '</g></svg></svg>';
  }
  var BALD = '<svg class="zhGl" viewBox="0 0 90 60" aria-hidden="true"><path d="M20 56L24 18Q45 6 66 18L70 56" fill="none" stroke="#b7a6e8" stroke-width="4" stroke-dasharray="7 8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 24L2 16M82 24L88 16" stroke="#ffb21f" stroke-width="5" stroke-linecap="round"/></svg>';
  /* 站在格子左邊的人。o = { mood, col, hat 筆跡, cls } */
  function man(c, o) { o = o || {}; return '<span class="zhMan ' + (o.cls || '') + '">' + (o.hat ? '<span class="zhHat">' + hatSvg(o.hat, o.col || '#ff7a59') + '</span>' : BALD) + '<span class="zhB">' + root.Crew.svg(body(c), { mood: o.mood || 'idle', col: o.col, cls: o.act || '', still: o.still }) + '</span></span>'; }
  Z.man = man;
  /* 整張考卷上的一格：左邊光頭的字，右邊注音格 */
  Z.cell = function (q) { return '<i class="zhLine"></i>' + man(q.c, { mood: 'worry', still: true }); };
  Z.pic = function (q) { var o = by(q.c); return o && o.pic ? '<span class="pic">' + o.pic + '</span>' : ''; };
  Z.ask = function (q) { return '<div class="qc zhQ">' + Z.pic(q) + '<span class="zhT">' + root.G1.zy(T.hat).replace('，', '，<br>') + '</span></div>'; };
  function shift(S) { return S.map(function (s) { return s.map(function (p) { return [p[0] + LEFT, p[1]]; }); }); }
  /* 念給他聽（訂正才念）。「你好」念起來會變成 ㄋㄧˊ ㄏㄠˇ，聽到的是二聲，所以換一個詞 */
  var SAY = { 你: '你們的你', 從: '從前的從' };
  function say2(K, c, max) { return K.say((SAY[c] || by(c).say) + '。' + c + '。', max); }

  /* ---------- 寫 ---------- */
  function setCol(U, q, o) { U.el.classList.add('zhu'); U.cell.innerHTML = man(q.c, Object.assign({ mood: 'worry', still: true }, o)) + '<div class="zhCol"></div>'; var u = Object.assign({}, U); u.cell = $('.zhCol', U.cell); return u; }
  /* 按鈕上的字剛好有這個字（好、了、看、下）就拿掉，不然答案就在旁邊（寫國字的那幾格也一樣，app.js 的 stage 會叫） */
  Z.quiet = function (U, c) { [U.eye, U.next].forEach(function (b) { var s = $('span', b); if (s && s.textContent.indexOf(c) >= 0) s.style.display = 'none'; }); };
  Z.exam = async function (w, U, q, dr, K, slide) {
    var u = setCol(U, q); K.say(T.ask); await w(slide);
    q.ink = root.Pad.pack(shift(root.Pad.unpack(await w(K.solo(w, u, q.w, { alone: T.alone, big: root.G1Hand.big(K, u, q, dr), peek: function () { q.peek = 1; K.save(); say2(K, q.c); } })))), true);
  };

  /* ---------- 交卷 ---------- */
  function wear(K, m, q, col) { // 注音從格子裡飛起來，變成帽子
    var b = $('.zhB', m), bald = $('.zhGl', m), h = el('<span class="zhHat">' + hatSvg(q.ink, col) + '</span>'); if (bald) bald.remove(); m.insertBefore(h, b); F.snd('boing');
    return K.anim(h, [{ transform: 'translate(150%,20%) scale(1.15) rotate(30deg)', opacity: 0.3 }, { transform: 'translate(70%,-90%) rotate(200deg)', opacity: 1, offset: 0.55 }, { transform: 'translateY(9%) rotate(360deg) scale(1.12,.84)', offset: 0.85 }, { transform: 'rotate(360deg)' }], { duration: 620, easing: 'ease-in-out' });
  }
  Z.stand = function (K, b, q, mood) { $$('.zhMan', b).forEach(function (x) { x.remove(); }); var m = el(man(q.c, { mood: mood || 'happy', hat: q.ink, col: K.col(q.c) })), k = $('.ink', b); if (k) k.style.visibility = 'hidden'; m.classList.add('zhMid'); b.appendChild(m); return m; };
  Z.win = async function (w, K, pc, q, foe, k) {
    var b = $('.bx', pc), fo = $('.fo', b), m = $('.zhMan', b), col = K.col(q.c), st1; pc.classList.add('now'); F.snd('wake'); $('.ink', b).style.visibility = 'hidden'; await w(wear(K, m, q, col)); F.snd('stamp'); root.Mon.mood(fo, 'scared'); say2(K, q.c);
    m.classList.add('zhMid'); $('.zhB', m).innerHTML = root.Crew.svg(body(q.c), { mood: 'fierce', col: col }); await w(K.anim(m, [{ transform: 'translateX(-30%)' }, { transform: 'translateY(-8%) scale(.95,1.08)' }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }));
    await K.hit(w, m, fo, foe, { lv: 1, seed: K.hash(q.c), run: k }); await w.ms(240); if (!root.G1Hand.tiny(q)) { /* 寫得太小的沒有小紅花 */ st1 = el('<div class="flw">' + K.flower() + '</div>'); b.appendChild(st1); K.anim(st1, [{ transform: 'rotate(-30deg) scale(2.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220 }); F.snd('stamp'); }
    $('.zhB', m).innerHTML = root.Crew.svg(body(q.c), { mood: 'happy', col: col }); if (!st1) await root.G1Hand.small(w, K, b); await w.ms(420); pc.classList.remove('now');
  };
  /* 寫錯：帽子歪掉、滑下來，蓋住半邊臉 */
  Z.hurt = function (K, pc, q) { var b = $('.bx', pc), m; $$('.zhMan', b).forEach(function (x) { x.remove(); }); m = el(man(q.c, { mood: 'worry', hat: q.ink, col: '#c9c2d6', cls: 'zhBad zhMid' })); $('.ink', b).style.visibility = 'hidden'; b.appendChild(m); pc.classList.add('hurt'); K.anim($('.zhHat', m), [{ transform: 'none' }, { transform: 'rotate(-14deg)', offset: 0.2 }, { transform: 'rotate(18deg)', offset: 0.45 }, { transform: 'translate(46%,74%) rotate(48deg)' }], { duration: 760, easing: 'ease-in' }); return m; };

  /* ---------- 訂正 ---------- */
  /* 不對的是哪裡：有寫的圈他寫的，少的圈應該在的地方 */
  function spot(S, r, md) {
    var p = [], b = root.HW.bbox(S), n, h, y; if (r.bx) return [b[0] + r.bx[0] - 4, b[1] + r.bx[1] - 4, r.bx[2] + 8, r.bx[3] + 8];
    if (r.v === 'less' || r.v === 'notone' || r.v === 'knot') { if (r.v === 'knot') return [b[0] - 3, b[1] - 3, b[2] - b[0] + 6, b[3] - b[1] + 6]; md.med.forEach(function (m, i) { if (md.of[i] === r.at) p = p.concat(m); }); b = root.HW.bbox([p]); return [b[0] - 4, b[1] - 4, b[2] - b[0] + 8, b[3] - b[1] + 8]; }
    if (r.at < 0) { S.forEach(function (s) { var z = root.HW.bbox([s]); if (!p.length || z[0] + z[2] > p[0] + p[2]) p = z; }); return [p[0] - 4, p[1] - 4, p[2] - p[0] + 8, p[3] - p[1] + 8]; } // 最右邊那一筆是聲調
    n = Z.split(r.as).s.length; h = (b[3] - b[1]) / n; y = b[1] + h * Math.min(r.at, n - 1); return [b[0] - 3, y - 1, Math.min(36, b[2] - b[0]) + 6, h + 2];
  }
  /* 描一次：不管筆順，寫完整個看像不像 */
  function trace(w, K, U, u, z) {
    var m = K.showModel(u.cell, z, 'ghost'), n = m.med.length, miss = 0, pad, late, busy = false;
    return w(new Promise(function (res) {
      function nudge() { clearTimeout(late); late = setTimeout(function () { if (!w.on() || pad.locked) return; if (!pad.empty()) return again(); K.play(w, m, { only: m.med.map(function (_, i) { return i; }).slice(pad.count()), quiet: true }).then(function (ok) { if (ok) dot(); }, function () {}); }, 5200); }
      function dot() { K.hint(m, pad.count()); }
      function again() { miss++; F.snd('bad'); F.shake(U.cell, 6); pad.clear(); if (miss > 2) return end(root.Pad.pack(m.med, true)); dot(); nudge(); }
      function end(ink) { if (busy) return; busy = true; clearTimeout(late); K.halt(m); K.hint(m, -1); pad.lock(); F.snd('magic'); res(ink); }
      pad = K.newPad(u.cell, z, { idle: 900, onDown: function () { clearTimeout(late); K.halt(m); dot(); }, onStroke: function () { F.snd('write'); K.flinch(U); dot(); nudge(); }, onIdle: function () { if (pad.locked) return; if (Z.judge(pad.strokes(), z).v === 'ok') return end(pad.save(true)); if (pad.count() >= n) again(); } });
      dot(); nudge();
    }));
  }
  /* 念給他聽，鉛筆一個音一個音寫 */
  async function show(w, K, u, q) {
    var m = K.showModel(u.cell, q.w, 'demo'), P = Z.split(q.w), i, done = []; function keep(j) { var s = $('.st[data-i="' + j + '"]', m.svg); if (s) s.style.strokeDashoffset = 0; } /* 寫過的音留著 */ K.say(T.hear, 1800); await w.ms(1500); say2(K, q.c, 2600);
    for (i = 0; i <= P.s.length; i++) { var l = m.of.map(function (x, j) { return x === (i < P.s.length ? i : -1) ? j : -1; }).filter(function (x) { return x >= 0; }); if (!l.length) continue; var pl = K.play(w, m, { only: l, sp: 0.8 }); done.forEach(keep); await w(pl); l.forEach(keep); done = done.concat(l); await w.ms(260); }
    await w.ms(500); K.clearModel(u.cell);
  }
  Z.rescue = async function (w, dr, q, no, K) {
    var U = K.stage({ i: dr.qs.length, qs: dr.qs, f: dr.f, kd: dr.kd }, 'fix zhu', K.asker(), q), foe = K.foeOf(dr.f + dr.qs.indexOf(q)), S = root.Pad.unpack(q.ink).map(function (s) { return s.map(function (p) { return [p[0] - LEFT, p[1]]; }); }), md = Z.model(q.w), u, b, g, z, n, r, iv = '', tr, m, h, msg = T[q.r.v] || T.knot;
    U.foe.innerHTML = K.foeSvg(foe, 'smug'); U.ask(Z.ask(q)); F.snd('page'); u = setCol(U, q); K.anim(U.pp, [{ transform: 'translateX(110%) rotate(7deg)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,1.1,.4,1)' });
    async function look(S, r) { // 他寫的，圈起來
      z = spot(S, r, md); g = el('<svg class="md zhSee" viewBox="0 0 52 100"><g>' + S.map(function (s) { return '<path d="' + path(s) + '"/>'; }).join('') + '</g><rect x="' + z[0].toFixed(1) + '" y="' + z[1].toFixed(1) + '" width="' + z[2].toFixed(1) + '" height="' + z[3].toFixed(1) + '" rx="6"/></svg>'); u.cell.appendChild(g);
      await w.ms(420); F.snd('squeak'); b = K.bubble(U.cell, T[r.v] || T.knot); await w(K.say(T[r.v] || T.knot, 2400)); await w.ms(700); b.remove(); await w(K.anim(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 240 })); g.remove();
    }
    if (S.length) await look(S, q.r);
    await show(w, K, u, q);
    for (n = 0; n < 2 && !iv; n++) {
      K.say(T.trace); tr = await w(trace(w, K, U, u, q.w)); await w.ms(200); await root.G1Step.hide(w, K, U, tr, md.med, u.cell); K.say(T.alone);
      r = await w(K.solo(w, u, q.w, { alone: T.alone, peek: function () { say2(K, q.c); } })); h = Z.judge(root.Pad.unpack(r), q.w); if (h.v === 'ok') { iv = r; F.snd('magic'); break; }
      F.snd('bad'); $$('canvas', u.cell).forEach(function (c) { c.remove(); }); await look(root.Pad.unpack(r), h);
    }
    if (!iv) { iv = tr; m = K.bubble(U.who, T.later); await w(K.say(T.later, 2600)); m.remove(); }
    q.ink = root.Pad.pack(shift(root.Pad.unpack(iv)), true); K.save(); root.G1Step.unkeep(U);
    /* 戴上帽子，把小字怪打飛 */
    $$('canvas', U.cell).forEach(function (c) { c.remove(); }); U.show([]); m = $('.zhMan', U.cell); await w(wear(K, m, q, K.col(q.c))); F.snd('up'); K.sparkle(U.cell); $('.zhB', m).innerHTML = root.Crew.svg(body(q.c), { mood: 'happy', col: K.col(q.c), cls: 'cheer' }); K.bubble(U.cell, T.thx, 2000); await w(K.say(T.thx, 2000)); root.Mon.mood(U.foe, 'scared'); await K.hit(w, m, U.foe, foe, { mv: ['bat', 'stomp', 'disc'][no % 3], lv: 1 }); await w.ms(600);
  };
  root.G1Zhu = Z;
})(typeof window !== 'undefined' ? window : this);
