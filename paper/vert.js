/* =====================================================================
   直式救援（外掛）：計算題算錯，訂正的時候把直式排出來，看得到是哪一位錯，只重算那一位；
   錯的地方都補好，再把答案整個寫一次（接回 Sheet.fix 原本的步驟）。

     加、減、小數加減、乘以一位數   一位一位對：只重算錯的那幾位（從右邊開始）
     乘以兩位數                     三層：× 個位、× 十位、加起來
     除法                           從第一個錯的商開始：商幾 → 剩多少 → 下一位
   第一次只問，不提示；寫錯才說「借走 1」「進 1」是怎麼來的。
     Vert.parse(it)            → { op, a, b, ans, rem } 或 null（不是單純的計算題）
     Vert.steps(v, 寫成的答案)  → [{ ask, sub, want, hint, at:[列, 欄], wide }]
     Vert.shown(q)             這一題旁邊有沒有真的列出直式（亂寫一兩個數字、橫著寫一行都不算）；Vert.look(q)＝寫的是什麼
     Vert.on = function (時機, x)      別的外掛要跟著演（dragon.js）：'start' 直式畫好了、'good' 補好一格（x.s 哪一步、x.ink 筆跡）、'again' 全部補好
   進位＝小數字從這一位跳到前一位頭上；借位＝從前一位切一塊「10」過來，前一位劃掉、寫剩多少（和紙上的寫法一樣）。
   寫錯第一次時，也會演一次「後面進來的」「被借走的」當提示。每個動作不到半秒。
   只接 Sheet.fix 的 onStep，不改 sheet.js。樣式在 vert.css。
   ===================================================================== */
(function (root) {
  'use strict';
  var V = root.Vert = {}, F = root.FX, S = root.Sheet, Pad = root.Pad;
  var INT = ['個位', '十位', '百位', '千位', '萬位', '十萬位', '百萬位', '千萬位', '億位'], DEC = ['十分位', '百分位', '千分位'];
  V.place = function (p) { return p >= 0 ? INT[p] || '前面' : DEC[-p - 1] || '後面'; }; // 0 個位、1 十位、-1 十分位
  function plain(h) { return String(h || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ''); }

  V.parse = function (it) {
    if (!it || it.type !== 'num' || it.expr) return null; var m = /^(\d+(?:\.\d+)?)([＋－×÷])(\d+(?:\.\d+)?)＝？$/.exec(plain(it.q)); if (!m) return null;
    var op = m[2], a = m[1], b = m[3], sw = op === '×' && a.length === 1 && b.length > 1 && (b = [a, a = b][0]), // 6 × 15：直式寫成 15 × 6
      dot = (a + b).indexOf('.') >= 0, w = it.boxes.map(function (x) { return x.want; }); if (dot && (op === '×' || op === '÷')) return null;
    if (op === '×') { if (b.length > 2 || a.length < b.length) return null; } else if (op === '÷') { if (b.length > 2 || w.length !== 2) return null; } else if (w.length !== 1) return null;
    return { op: op, a: a, b: b, ans: w[0], rem: w[1] };
  };
  /* 旁邊寫的是什麼：'' 沒寫、'ok' 直式、'flat' 橫式（題目的兩個數字寫在同一行，或上下沒有對著）、'none' 看不出題目的數字。
     字很醜也算；一行裡數字和除號連在一起也算。亂塗、只抄一個數不算。
     以前橫著寫一行也算有直式 */
  V.look = function (q) {
    var w = q && q.work, HW = root.HW, st = w ? w.strokes().filter(function (s) { return s.length; }) : [], n = st.length, key, nums, R = [], div = /÷/.test(plain(q.it.q)), at, fine = 0, long, v; if (!n) return ''; if (n < 3) return 'none';
    key = st.reduce(function (a, s) { return (a * 31 + s.length * 7 + Math.round(s[0][0] * 3 + s[0][1] * 5)) % 1000003; }, n); if (q._shown && q._shown[0] === key) return q._shown[1]; // 同樣的筆畫不用再看一次
    st = st.filter(function (s) { return !root.Paper.zig(s); }); nums = (plain(q.it.q).match(/\d+(?:\.\d+)?/g) || []).slice(0, 2);
    (st.length < 3 ? [] : HW.lines(st)).forEach(function (l) { // R：一行一個（l 筆畫、t 讀出來的數字、p 這一行裡連續的幾段）
      var r = R.filter(function (x) { return x.l.indexOf(l[0]) >= 0; })[0], a, d; if (r) { r.p.push(l); return; } a = HW.readNumber(l); d = a.t.replace(/[1.]/g, '').length; if (a.t && a.min > 0.6 && a.s / a.t.length > 0.1) fine += d; /* fine：看得清楚的數字有幾個（1 不算，一撇就是 1） */ R.push({ l: l, t: a.t, b: HW.bbox(l), p: [l] }); });
    at = nums.map(function (z) { return R.filter(function (r) { return z.length > 1 && r.t.indexOf(z) >= 0 || r.p.some(function (l) { return HW.check(l, z, { fast: true }).v === 'ok'; }); }); });
    function over(a, b) { return Math.min(a.b[2], b.b[2]) - Math.max(a.b[0], b.b[0]) > Math.min(a.b[2] - a.b[0], b.b[2] - b.b[0]) * 0.15; }
    long = nums.join('').replace(/\./g, '').length; function much(r) { return r.t.replace('.', '').length >= long; } function flat(r) { return !div && much(r); }
    if (at[0].length && at[1] && at[1].length) v = div ? R.length > 1 ? 'ok' : 'flat' : at[0].some(function (a) { return at[1].some(function (b) { return a !== b && over(a, b); }); }) ? 'ok' : 'flat';
    else { var one = at[0].length ? 0 : 1, l1 = at[one] || []; if (l1.length && nums[one].length > 1) v = R.length > 1 ? l1.every(flat) ? 'flat' : 'ok' : l1.every(much) ? 'flat' : 'none'; else v = fine >= Math.max(3, Math.ceil(long * 0.6)) ? R.length > 1 ? 'ok' : 'flat' : 'none'; }
    q._shown = [key, v]; return v;
  };
  V.shown = function (q) { return V.look(q) === 'ok'; };
  /* 對齊小數點：[整數和小數接在一起的字串, 小數幾位]，後面補 0 */
  function al(x, d) { var p = x.split('.'), f = p[1] || ''; while (f.length < d) f += '0'; return p[0] + f; }
  function dl(x) { return (x.split('.')[1] || '').length; }

  /* 一位一位算（加、減、乘以一位數）。回傳從右到左每一位：{ d 這一位的答案, sub 問什麼, hint, up 進位或借位 } */
  function columns(v) {
    var d = Math.max(dl(v.a), dl(v.b)), A = al(v.a, d), B = v.op === '×' ? v.b : al(v.b, d), n = Math.max(A.length, v.op === '×' ? 0 : B.length), out = [], c = 0, i;
    for (i = 0; i < n || (c && v.op !== '－'); i++) {
      var x = A[A.length - 1 - i], y = v.op === '×' ? B : B[B.length - 1 - i], a = +(x || 0), b = +(y || 0), o = { up: 0 }, s;
      if (v.op === '＋') { s = a + b + c; o.sub = i < n ? (x === undefined ? '' : a) + (x !== undefined && y !== undefined ? ' ＋ ' : '') + (y === undefined ? '' : b) + (c && (x === undefined || y === undefined) ? ' ＋ 進來的 1' : '') : ''; o.full = s > 9 ? String(s) : ''; o.hint = (o.sub ? o.sub + (c && o.sub.indexOf('進來') < 0 ? ' ＋ 進來的 1' : '') : '前面進來的 1') + (s > 9 ? ' ＝ ' + s + '，寫 ' + s % 10 + '，進 1' : o.sub ? ' ＝ ' + s : '，直接寫下來'); o.d = s % 10; o.up = s > 9 ? 1 : 0; o.tip = c ? '別忘了，後面有進 1。' : '再加一次看看。'; }
      else if (v.op === '×') { s = a * b + c; o.full = s > 9 ? String(s) : ''; o.sub = i < n ? a + ' × ' + b : ''; o.hint = i < n ? a + ' × ' + b + (c ? ' ＋ 進來的 ' + c : '') + ' ＝ ' + s + (s > 9 ? '，寫 ' + s % 10 + (i < n - 1 ? '，進 ' + Math.floor(s / 10) : '，' + Math.floor(s / 10) + ' 寫在前一格') : '') : '進來的 ' + c + '，直接寫下來'; o.d = s % 10; o.up = Math.floor(s / 10); o.tip = c ? '別忘了，後面進來 ' + c + '。' : '再想一次九九乘法。'; }
      else { var z = a - c, t = z < b ? z + 10 : z; o.sub = y === undefined ? a + (c ? ' － 借走的 1' : '') : a + ' － ' + b; o.hint = (c ? (a ? a + ' 被借走 1，剩 ' + (a - 1) : '0 被借走 1，先跟前面借，變成 9') : '') + (z < b && (a || !c) ? (c ? '；' : '') + (c ? a - 1 : a) + ' 不夠減 ' + b + '，跟前面借 1，變 ' + t : '') + (c || z < b ? '。' : '') + t + ' － ' + b + ' ＝ ' + (t - b); o.d = t - b; o.up = z < b ? 1 : 0; o.tip = c && z < b ? '後面借走了 1，而且這一位也不夠減，要再跟前面借。' : c ? '後面借走了 1，這一位要少 1。' : z < b ? '不夠減，要先跟前面借 1。' : '再減一次看看。'; }
      if (i && i < n && y !== undefined && x !== undefined) o.nb = v.op === '－' ? '後面有沒有跟它借 1？' : v.op === '×' ? '後面有沒有進位過來？' : '後面有沒有進 1 過來？'; // 不能只寫「9 － 0」，好像沒有借走過。每一位都問，所以不會洩漏答案
      o.name = i < d ? DEC[d - 1 - i] : INT[i - d]; o.c = i; out.push(o); c = o.up;
    }
    return { d: d, A: A, B: B, cols: out };
  }
  /* 直式要畫幾列：[[符號, 數字字串, 小數幾位, 種類]]。種類 '' 題目、'ans' 答案、'mid' 中間 */
  V.steps = function (v, as) {
    var o = { rows: [], steps: [], d: 0, wrong: [] }, ok = v.ans, i;
    if (v.op === '÷') return divide(v, as, o);
    if (v.op === '×' && v.b.length === 2) {
      var p1 = String(+v.a * +v.b[1]), p2 = String(+v.a * +v.b[0] * 10); o.rows = [['', v.a, ''], ['×', v.b, ''], ['', p1, 'mid'], ['＋', p2, 'mid'], ['', ok, 'ans']];
      if (+v.b[1]) o.steps.push({ ask: '第一層', sub: v.a + ' × ' + v.b[1], want: p1, at: 2, tip: '從個位開始乘，進位要記得加。', hint: v.a + ' × ' + v.b[1] + ' ＝ ' + p1 }); else o.rows.splice(2, 1);
      o.steps.push({ ask: '第二層', sub: v.a + ' × ' + v.b[0] + '0', want: p2, at: o.rows.length - 2, tip: v.b[0] + ' 在十位，是 ' + v.b[0] + '0，後面要有一個 0。', hint: v.a + ' × ' + v.b[0] + '0 ＝ ' + p2 }); if (+v.b[1]) o.steps.push({ ask: '加起來', sub: p1 + ' ＋ ' + p2, want: ok, at: 4, tip: '個位對個位、十位對十位，再加一次。', hint: p1 + ' ＋ ' + p2 + ' ＝ ' + ok }); else o.steps[0].at = o.rows.length - 1, o.rows.splice(o.rows.length - 2, 1), o.rows[2] = ['', ok, 'ans'], o.steps[0].at = 2;
      o.steps.forEach(function (s) { s.wide = true; }); return o;
    }
    var k = columns(v), R = al(ok, k.d), W = as && /^[\d.]+$/.test(as) ? al(as, k.d) : ''; if (W && dl(as) > k.d) W = ''; o.d = k.d; o.rows = [['', k.A, '', dl(v.a)], [v.op, k.B, '', dl(v.b)], ['', R, 'ans', k.d]]; o.cols = k.cols; o.as = W && Math.abs(W.length - R.length) < 2 ? W : '';
    for (i = 0; i < R.length; i++) { var c = k.cols[i]; if (!c) break; if (o.as && o.as[o.as.length - 1 - i] === R[R.length - 1 - i]) continue; o.wrong.push(i); o.steps.push({ ask: c.name, sub: c.sub, want: R[R.length - 1 - i], hint: c.hint, tip: c.tip, full: c.full, up: c.up, nb: c.nb, at: 2, c: i }); }
    if (o.as && !o.steps.length) { o.as = ''; o.steps = []; o.wrong = []; for (i = 0; i < R.length; i++) { o.wrong.push(i); o.steps.push({ ask: k.cols[i].name, sub: k.cols[i].sub, want: R[R.length - 1 - i], hint: k.cols[i].hint, tip: k.cols[i].tip, full: k.cols[i].full, up: k.cols[i].up, nb: k.cols[i].nb, at: 2, c: i }); } } // 位數多寫了或小數點放錯
    o.more = o.as && o.as.length > R.length; // 前面多寫了一位（7.59 ＋ 2.15 寫成 10.74）
    return o;
  };
  function divide(v, as, o) {
    var cur = 0, b = +v.b, q = '', i, on = false, bad = -1; o.div = true; o.lines = [];
    if (as && as.length === v.ans.length) for (i = 0; i < as.length; i++) if (as[i] !== v.ans[i]) { bad = i; break; }
    for (i = 0; i < v.a.length; i++) {
      cur = cur * 10 + +v.a[i]; if (!on && cur < b && i < v.a.length - 1) continue; on = true; var t = Math.floor(cur / b), r = cur - t * b, n = q.length; q += t;
      var L = { cur: cur, t: t, m: t * b, r: r, i: i, n: n, done: bad > n || (bad < 0 && as === v.ans && i < v.a.length - 1) }; o.lines.push(L); if (L.done) { cur = r; continue; }
      if (as === v.ans) { L.qok = true; o.steps.push(t ? { ask: '剩多少？', sub: cur + ' － ' + t * b, want: String(r), tip: '商都對了，只有剩下的不對。用 ' + cur + ' 減 ' + t * b + ' 再算一次。', hint: cur + ' － ' + t * b + ' ＝ ' + r + '，要比 ' + b + ' 小', L: L, k: 'r' } : { ask: '剩多少？', sub: cur + ' 不夠除以 ' + b, want: String(r), tip: '不夠除，商寫 0，剩下的就是原來那個數。', hint: '剩下的就是 ' + r, L: L, k: 'r' }); cur = r; continue; } /* 商都對、只有餘數錯：只算最後一步 */
      o.steps.push({ ask: '商幾？', sub: cur + ' ÷ ' + b, want: String(t), tip: t ? b + ' 乘以幾，最接近 ' + cur + '，又不超過？' : cur + ' 裡面放得下 ' + b + ' 嗎？', hint: t ? b + ' × ' + t + ' ＝ ' + t * b + (t < 9 ? '；' + b + ' × ' + (t + 1) + ' ＝ ' + (t + 1) * b + ' 就超過了' : '') : cur + ' 比 ' + b + ' 小，商 0 也要寫', L: L, k: 'q' });
      if (t) o.steps.push({ ask: '剩多少？', sub: cur + ' － ' + t * b, want: String(r), tip: '用 ' + cur + ' 減 ' + t * b + '，剩下的要比 ' + b + ' 小。', hint: cur + ' － ' + t * b + ' ＝ ' + r + (r >= b ? '' : '，要比 ' + b + ' 小'), L: L, k: 'r' }); cur = r;
    }
    return o;
  }

  /* ---------- 畫直式 ---------- */
  function draw(v, o) {
    if (o.div) return drawDiv(v, o); var w = Math.max.apply(null, o.rows.map(function (r) { return r[1].length; }).concat(o.as ? o.as.length : 0)), dot = o.d ? w - o.d - 1 : -1, h = '';
    o.rows.forEach(function (r, y) {
      var t = r[1], ans = r[2] === 'ans', mid = r[2] === 'mid', cells = ''; if (y === 2) h += '<i class="ln"></i>'; if (ans && y === 4) h += '<i class="ln"></i>';
      for (var x = 0; x < w; x++) { var c = w - 1 - x, ch = t[t.length - 1 - c], g = '', cl = ''; if (ch !== undefined) { var pad0 = !ans && r[3] !== undefined && c < o.d - r[3]; if (ans || mid) { if (ans && o.as) { var mine = o.as[o.as.length - 1 - c]; g = o.wrong.indexOf(c) < 0 ? ch : mine === undefined ? '' : '<s>' + mine + '</s>'; cl = o.wrong.indexOf(c) < 0 ? 'ok' : 'no'; } else cl = 'no'; } else { g = ch; if (pad0) cl = 'z'; } } else if (ans && o.as && o.as[o.as.length - 1 - c] !== undefined) { g = '<s>' + o.as[o.as.length - 1 - c] + '</s>'; cl = 'ex'; } cells += '<b class="' + cl + (x === dot ? ' dot' : '') + '" data-y="' + y + '" data-c="' + c + '">' + g + '</b>'; }
      h += '<div class="r"><em>' + r[0] + '</em>' + cells + '</div>';
    });
    return '<div class="vt" style="--w:' + w + '">' + h + '</div>';
  }
  V.draw = draw; /* 找碴（spot.js）要先把整個直式排出來，讓孩子自己找哪一位怪怪的 */
  function drawDiv(v, o) {
    var w = v.a.length, h = '', q = v.ans, off = w - q.length; function row(end, t, cl, k) { var s = ''; for (var x = 0; x < w; x++) { var j = x - (end - t.length + 1); s += '<b class="' + (j >= 0 && j < t.length ? cl : '') + '" data-k="' + (j >= 0 && j < t.length ? k + '-' + j : '') + '">' + (j >= 0 && j < t.length && cl !== 'no' ? t[j] : '') + '</b>'; } return s; }
    h += '<div class="r q"><em></em>' + v.a.split('').map(function (z, x) { var n = x - off, L = o.lines[n]; return '<b class="' + (n < 0 ? '' : L && (L.done || L.qok) ? 'ok' : 'no') + '" data-k="q' + n + '">' + (L && (L.done || L.qok) ? L.t : '') + '</b>'; }).join('') + '</div><div class="r top"><em>' + v.b + '</em>' + v.a.split('').map(function (z) { return '<b>' + z + '</b>'; }).join('') + '</div>';
    /* 一層一層往下寫：減掉多少、剩多少，剩下的後面把下一位拿下來（data-d＝算到第幾步才拿）。不夠除的那一步（商 0）不用寫 0 那一列，只是再拿一位 */
    o.lines.forEach(function (L, n) {
      if (!L.t) return; var k = n + 1, z = o.lines.length - 1, last = o.lines[z], tail = n < z && !last.t && !last.done && last.qok && o.lines.slice(n + 1).every(function (x) { return !x.t; }), c = ''; while (k < z && !o.lines[k].t) k++;
      if (tail) c = row(last.i, String(last.r), 'no', 'r' + z); // 最後一步不夠除：剩下的整個自己寫
      else { var zero = L.done && !L.r && n < z; c = row(L.i, zero ? '' : String(L.r), L.done ? 'ok' : 'no', 'r' + n); if (n < z) { c = c.split('</b>').slice(0, L.i + 1).join('</b>') + '</b>'; for (var x = L.i + 1; x < w; x++) c += x <= o.lines[k].i ? '<b class="dn" data-d="' + (n + x - L.i) + '"' + (o.lines[n + x - L.i].done ? '' : ' hidden') + '>' + v.a[x] + '</b>' : '<b></b>'; } }
      h += '<div class="r vs" data-l="' + n + 'm"' + (L.done ? '' : ' hidden') + '><em></em>' + row(L.i, String(L.m), 'm', 'm' + n) + '</div><div class="r vs" data-l="' + n + 'r"' + (L.done ? '' : ' hidden') + '><em></em>' + c + '</div>';
    });
    return '<div class="vt div' + (o.lines.filter(function (L) { return L.t; }).length > 2 ? ' tall' : '') + '" style="--w:' + w + '">' + h + '</div>';
  }

  /* ---------- 動手：一次亮一格，寫對就飛進去 ---------- */
  V.play = function (body, it, res, done) {
    var v = V.parse(it), as = res && res.boxes && res.boxes[0] && !res.boxes[0].mess ? res.boxes[0].v === 'ok' ? it.boxes[0].want : res.boxes[0].as || '' : '', o = V.steps(v, as), i = 0, tries = 0, bads = 0, late = 0, pad = null, over = false, qx = body.querySelector('.qx'), yes = body.querySelector('.yes'), why = body.querySelector('.why'); if (!o.steps.length) return false;
    var one = o.as && o.wrong.length && o.wrong.length < 4 && o.wrong.length < v.ans.replace('.', '').length; if (why && one) why.innerHTML = (o.more ? '最前面多寫了一位。' : '') + '<b>' + o.wrong.slice().reverse().map(function (c) { return o.cols[c].name; }).join('、') + '</b>不對' + (o.more ? '，' : '，其他都對了。只要') + '重算' + (o.wrong.length > 1 ? '這幾位' : '這一位') + '！'; else if (why && !o.div) why.innerHTML = o.steps[0].wide ? '一層一層算，每一層都對，答案就對。' : '從右邊開始，一位一位再算一次。'; else if (why && o.div) why.innerHTML = as === v.ans ? '<b>商都對了</b>，只有餘數不對。只要再算最後一步！' : o.lines[0].done ? '前面都對，從這一步再算一次。' : '一步一步來：商幾 → 剩多少 → 拿下一位。';
    if (qx) qx.style.display = 'none'; yes.style.display = 'none'; var box = document.createElement('div'); box.className = 'vtBox'; box.innerHTML = draw(v, o) + '<div class="vtAsk"><p></p><div class="box big num"></div><div class="btns"><button type="button" class="clr">擦掉</button></div></div><p class="msg" aria-live="polite"></p>'; body.insertBefore(box, yes.parentNode); var ask = box.querySelector('.vtAsk p'), cell = box.querySelector('.box.big'), msg = box.querySelector('.msg'), clr = box.querySelector('.clr');
    function tell(k, x) { if (V.on) V.on(k, Object.assign({ v: v, o: o, it: it, res: res, body: body }, x)); }
    /* 進位、借位：c＝哪一位送出去的 */
    var seen = {}, lent = {}, got = {}; function top(c) { return box.querySelector('[data-y="0"][data-c="' + c + '"]'); }
    function small(c, t, cut) { var x = top(c), u; if (!x) return; u = x.querySelector('u'); if (!u) { u = document.createElement('u'); x.appendChild(u); } u.textContent = t; x.classList.toggle('cut', !!cut); if (F) F.bump(x, 1.2); }
    function left(c) { var A = o.rows[0][1], a = +(A[A.length - 1 - c] || 0) - (lent[c] || 0) + (got[c] ? 10 : 0); small(c, a, true); }
    async function carry(c) {
      if (c < 0 || o.div || !o.cols || !o.cols[c] || !o.cols[c].up || !o.cols[c + 1] || seen[c]) return; seen[c] = 1; var up = top(c + 1), e = document.createElement('div'), n = o.cols[c].up; if (!up) return;
      if (v.op === '－') { var A = o.rows[0][1]; if (A[A.length - 2 - c] === '0') await carry(c + 1); if (!box.isConnected) return; lent[c + 1] = 1; left(c + 1); e.className = 'vtMeat'; e.textContent = '10'; if (F) F.snd('chomp'); if (F && !F.calm) await F.fly(e, up, top(c), { ms: 380, arc: 34 }); if (!box.isConnected) return; got[c] = 1; left(c); if (F) F.snd('pop'); return; }
      e.className = 'vtHop'; e.innerHTML = '<b>' + n + '</b>'; var a = F ? F.at(up) : [0, 0]; if (F) F.snd('boing'); if (F && !F.calm) await F.fly(e, box.querySelector('[data-y="2"][data-c="' + c + '"]') || up, [a[0], a[1] - 26], { ms: 400, arc: 46 }); if (box.isConnected) small(c + 1, n);
    }
    function spots(s) { if (o.div) return s.k === 'q' ? [box.querySelector('[data-k="q' + s.L.n + '"]')] : [].slice.call(box.querySelectorAll('[data-k^="r' + s.L.n + '-"]')); if (s.wide) return [].slice.call(box.querySelectorAll('[data-y="' + s.at + '"].no')); return [box.querySelector('[data-y="2"][data-c="' + s.c + '"]')]; }
    function hot(s, on) { [].forEach.call(box.querySelectorAll('.hot'), function (x) { x.classList.remove('hot'); }); if (!on) return; spots(s).forEach(function (x) { if (x) x.classList.add('hot'); }); if (!o.div && !s.wide) [0, 1].forEach(function (y) { var x = box.querySelector('[data-y="' + y + '"][data-c="' + (y && v.op === '×' ? 0 : s.c) + '"]'); if (x) x.classList.add('hot'); }); }
    function next() {
      if (i >= o.steps.length) { over = true; hot(null, false); [].forEach.call(box.querySelectorAll('.ex'), function (x) { x.innerHTML = ''; }); if (F) F.snd('up'); setTimeout(function () { if (body.isConnected && done) done(); }, F && F.calm ? 200 : 560); return; } tries = 0; bads = 0; late = 0; var s = o.steps[i]; hot(s, true); if (o.div && s.k === 'r') { var m = box.querySelector('[data-l="' + s.L.n + 'm"]'), r = box.querySelector('[data-l="' + s.L.n + 'r"]'); if (m) m.hidden = false; if (r) r.hidden = false; }
      if (o.div) [].forEach.call(box.querySelectorAll('.dn[hidden]'), function (x) { if (+x.getAttribute('data-d') <= s.L.n) { x.hidden = false; x.classList.add('drop'); } });
      ask.innerHTML = '<b>' + s.ask + '</b>' + (s.sub ? '<span>' + s.sub + '</span>' : '') + (s.nb ? '<small>' + s.nb + '</small>' : ''); msg.textContent = ''; cell.classList.toggle('wide', s.want.length > 2); mk(s);
    }
    function mk(s) {
      cell.innerHTML = ''; pad = Pad.make(cell, { want: s.want, k: 'num', big: true, idle: s.want.length > 2 ? 900 : 480, label: '直式的格子', onStroke: function () { if (F) F.snd('write'); }, onIdle: function () { look(s, false); } });
    }
    function look(s, push) {
      if (over || !pad || pad.locked || pad.empty()) return; var r = pad.check(s.want, {}), tr = r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries >= 2; if (!tr && r.v !== 'other' && !push && pad.count() < s.want.length) return; // 還沒寫完，再等一下
      if (tr) { good(s); return; }
      if (s.full && r.v === 'other' && !push && !late && r.as === s.full[0]) { late = 1; var p0 = pad; setTimeout(function () { if (p0 === pad) look(s, true); }, 1000); return; } // 「10」才寫了 1，再等一下
      late = 0; if (s.full && r.as === s.full) { var p1 = pad; if (F) F.snd('tick'); msg.innerHTML = '對，是 ' + s.full + '！這一格只寫 <b>' + s.want + '</b>，' + s.up + ' 要進到前一位。'; p1.later(1300, function () { return p1 === pad && !p1.locked; }); return; } // 整個和都寫了：算對了，只是還沒拆開
      tries++; if (r.v === 'other' && r.as) bads++; if (F) { F.snd('bad'); F.shake(cell, 6); } msg.innerHTML = bads > 1 || tries > 3 ? s.hint : r.v === 'other' && r.as ? '你寫 ' + r.as + '。' + s.tip : '看不太清楚，再寫一次。'; if (r.v === 'other' && !s.wide && s.c > 0) carry(s.c - 1); var p = pad; p.later(650, function () { return p === pad && !p.locked; });
    }
    async function good(s) {
      pad.lock(true); pad.setInk('#2563c9'); if (F) F.snd('coin'); var ink = pad.save(), sp = spots(s).filter(Boolean), svg = Pad.svg(ink, { width: 7, color: '#2563c9' }), to = sp[Math.floor((sp.length - 1) / 2)]; i++;
      if (F && !F.calm && to) { var e = document.createElement('div'); e.style.width = cell.offsetWidth * 0.6 + 'px'; e.innerHTML = svg; await F.fly(e, cell, to, { ms: 300, arc: 46, scale: 0.4 }); } if (!body.isConnected) return;
      if (sp.length === 1) { sp[0].innerHTML = svg; sp[0].className = 'fixed'; } else sp.forEach(function (x, k) { x.textContent = s.want[k] || ''; x.className = 'fixed'; }); if (F && to) F.bump(to, 1.25);
      tell('good', { s: s, ink: ink, left: o.steps.length - i }); if (!o.div && !s.wide) { await carry(s.c - 1); await carry(s.c); if (!body.isConnected) return; } next();
    }
    clr.onclick = function () { if (pad && !pad.locked) pad.clear(); }; tell('start', {}); next(); return true;
  };

  /* ---------- 接到訂正：看錯在哪裡那一步換成直式 ---------- */
  if (S && S.fix) {
    var fix = S.fix;
    S.fix = function (q, res, o) {
      if (!V.parse(q.it)) return fix.call(S, q, res, o); var o2 = Object.assign({}, o || {}), old = o2.onStep, first = true, on = false, rr = res || q.res;
      o2.onStep = function (k, body, x) { if (old) old.apply(null, arguments); if (k === 'again' && on) { on = false; var w = body.querySelector('.work'), h = body.querySelector('h3'); if (w) w.style.display = 'none'; if (h) h.textContent = V.on ? '補好了！' : '補好了！把答案整個寫一次'; if (V.on) V.on('again', { it: q.it, body: body }); } if (k !== 'look' || !first) return; first = false; var y = body.querySelector('.yes'); if (V.play(body, q.it, rr, function () { y.click(); })) on = true; };
      return fix.call(S, q, res, o2);
    };
  }
})(window);
