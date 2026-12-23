/* =====================================================================
   看題目的螢光筆（外掛，數學的應用題）：先看懂再算。

     寫的時候   手指直接在題目的字上畫過去，就留下螢光（壓在字下面）；數字、關鍵詞點一下也可以。從畫過的字開始再畫一次＝擦掉。
                畫到數字：馬上跳出一顆彈珠，滾到算式格子上面排好。
                畫到關鍵詞（一共、還剩、重疊……）：那個詞當場跳一下，今天第一次就變成小怪跳進寶盒（不到 0.6 秒，不擋寫字）。
                畫到「問什麼」那一句：隊長戴上眼鏡念一次。畫到別的字也沒關係，不說畫得對不對，也不幫忙畫。
                畫超過題目的一半：螢光筆沒水（變淡、彈珠變灰、不再有獎勵），可以整題擦掉重畫；擦到一半以下就恢復。
                沒畫也沒關係，不催、不笑。第一次才教怎麼畫，之後只留一支小小的螢光筆（點它會再教一次）。
     交卷       頭目怕螢光筆：畫到重點又答對，畫過的字連成閃電，彈珠跟著飛出去打頭目（「好刺眼！」）。
     訂正       算式不對    線段圖一拍一拍畫出來：先畫題目給的，再接上、切掉、分成幾份，最後才是問號；兩步的題目按一下才畫下一步。
                            題目裡用得到的數字和長條同一個顏色，長短照真的數字比例。
                只列了一步  先畫他列對的那一步，再問「還要再做什麼？」。
                只是算錯    接直式救援（vert.js）一位一位算。兩步的題目先把中間那一步算出來，哪一步錯就救哪一步；
                            訂正時又算錯，也是直接接直式。
     寶盒       12 隻：還沒遇到的是影子＋一句提示，會動的影子就躲在這張考卷裡。遇過的點一下，看它遇過哪一題。
                說明只教「先畫圖」，不教「看到一共就用加的」。

   存在 paperV1 的 mark：
     n              畫過幾題（0＝還沒教過怎麼畫）
     draft          { k 哪張考卷（cur.seed）, m: { 第幾題: [第幾個字, …] }, big 這張考卷慶祝過新朋友了 }，寫到一半離開再回來還在
     box[關鍵詞]    { d 第一次哪天, last 最近哪天, n 幾天, q: [[哪天, 題目], …] 最多 3 題 }

   可以拿來用的：
     Mark.tree(it)        算式 → { op, a, b } 的樹（題目沒有的中間數會換回原來的算式），看不懂回傳 null
     Mark.steps(it)       → [{ k:'chain'|'times'|'split'|'by'|'gap', …, v 答案, r '？'或'①' }]，畫不出來回傳 null
     Mark.from(it, 算式)  只列了一步 → { mine: [他列的那一步], rest: [還要做的] }，對不起來回傳 null
     Mark.say(步驟, 上色)           → [一拍一句的說明]
     Mark.draw(步驟, 上色函式, 寬)   → 線段圖的 SVG（--i 是第幾拍，和 Mark.say 對得起來）
     Mark.tell(q, res)    → [一句一句的說明]
     Mark.digit(q, res)   這一題按「再算一次」會不會直接接直式（算式對、只有一步、只是算錯）
   ===================================================================== */
(function (root) {
  'use strict';
  var G = root.Game, F = root.FX, S = root.Sheet, P = root.Paper, V = root.Vert, Pad = root.Pad, M = root.Mark = {}, D = document;
  var box = G.store.mark = G.store.mark || { n: 0, draft: null, box: {} };
  var COL = ['#f0623f', '#2b8fe0', '#2ba562', '#a35be0', '#d9820c', '#d8468f', '#1a9c9c', '#7a7f8c'], OUT = '#2a1b3d', RO = '①②③④', OP = { '+': '＋', '-': '－', '×': '×', '÷': '÷' };
  function el(h) { return G.el(h); }
  function rnd(v) { return Math.round(v * 1000) / 1000; }
  function no(t) { var i = RO.indexOf(t); return t && i >= 0 ? String(i + 1) : t; } // ① 畫成圓圈裡的 1
  function able(it) { return !!(it && it.expr && it.expr.show && !/[＋－×÷]/.test(P.plain(it.q))); } // 是一段話的應用題（不是「5 公里－2000 公尺」那種）

  /* ---------- 把題目切成一個一個可以畫的字（一個數字算一個） ---------- */
  function cut(e) {
    var w = D.createTreeWalker(e, NodeFilter.SHOW_TEXT), l = [], out = [], n; while ((n = w.nextNode())) if (!n.parentElement.closest('svg,.which')) l.push(n);
    l.forEach(function (t) {
      var f = D.createDocumentFragment(), blk = t.parentElement.closest('td,th,caption,p,.txt'); (t.data.match(/\d+(?:\.\d+)?|\s+|[^\s\d]/g) || []).forEach(function (c) { if (/^\s/.test(c)) { f.appendChild(D.createTextNode(c)); return; } var s = D.createElement('span'); s.className = 'tk'; s.textContent = c; f.appendChild(s); out.push({ e: s, t: c, num: /^\d/.test(c), blk: blk, i: out.length }); });
      t.parentNode.replaceChild(f, t);
    });
    var k = 0; out.forEach(function (x) { if (x.num) x.c = k++; }); return out;
  }
  /* 「問什麼」那一句：最後一個問號往前，到逗號、句號為止 */
  function ask(tk) { var z = -1, i; tk.forEach(function (x, n) { if (x.t === '？') z = n; }); if (z < 1) return null; for (i = z - 1; i >= 0; i--) if (tk[i].blk !== tk[z].blk || /[，。：、；？」]/.test(tk[i].t) && !(tk[i].t === '，' && !/幾|多少/.test(text(tk, i + 1, z)))) break; return z - i > 2 ? [i + 1, z] : null; }
  function text(tk, a, b) { return tk.slice(a, b + 1).map(function (x) { return x.t; }).join(''); }
  function near(l, x) { return l.indexOf(x) >= 0; }

  /* ---------- 算式 → 一步一步 ---------- */
  function parse(t) {
    t = t.replace(/\s/g, '').replace(/＋/g, '+').replace(/－/g, '-').replace(/（/g, '(').replace(/）/g, ')'); var i = 0, bad = false;
    function atom() { if (t[i] === '(') { i++; var v = add(); i++; return v; } var m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) { bad = true; i = 99; return { v: 0 }; } i += m[0].length; return { v: +m[0], s: m[0] }; }
    function two(ops, f) { var a = f(); while (!bad && ops.indexOf(t[i]) >= 0 && t[i]) { var o = t[i++]; a = { op: o, a: a, b: f() }; } return a; }
    function mul() { return two('×÷', atom); } function add() { return two('+-', mul); } var r = add(); return bad || i < t.length ? null : r;
  }
  function val(n) { if (!n.op) return n.v; var a = val(n.a), b = val(n.b); return rnd(n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '×' ? a * b : a / b); }
  function nums(it) { return (it.q.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) || []).map(Number); }
  M.tree = function (it) {
    var T = nums(it), svg = /<svg/.test(it.q), main = it.expr.show.split('＝')[0].replace(/\s/g, ''), ex = P.plain(it.ex).replace(/[（(][^\d（()）]{1,4}[)）]|°C?/g, '').replace(/\s/g, ''), root0 = parse(main), bad = false; if (!root0) return null;
    function sub(n, deep) { // 題目沒有這個數字：看解說裡是怎麼算出來的
      if (n.op) return { op: n.op, a: sub(n.a, deep), b: sub(n.b, deep) }; if (near(T, n.v)) return n; var m = null, r = /([\d.]+(?:[＋－×÷][\d.]+)+)＝([\d.]+)/g, x; if (!deep) while ((x = r.exec(ex))) { if (parseFloat(x[2]) === n.v && x[1] !== main && !m) m = parse(x[1]); }
      if (m && val(m) === n.v) return sub(m, true); if (!svg && n.v > 4 && n.v !== 90 && n.v !== 180) bad = true; return n;
    }
    var t = sub(root0, false); return bad || Math.abs(val(t) - it.expr.ans) > 1e-6 ? null : t;
  };
  /* 樹 → 一步一步。from：前面已經有幾步；end：最後一步的代號（沒給就是「？」） */
  function build(t, it, from, end) {
    var q = P.plain(it.q), out = [], bad = false; if (!t || !t.op) return null;
    function each(n) { return new RegExp('每[^，。？\\d]{0,7}' + String(n).replace('.', '\\.') + '(?![\\d.])').test(q); } // 「每 4 個裝一盒」：除下去是問有幾份
    function go(n) {
      if (!n.op) return { v: n.v, t: n.s, ro: n.ro, cnt: n.cnt }; var s, a, b, l;
      if (n.op === '+' || n.op === '-') { l = []; (function flat(x, sg) { if ((x.op === '+' || x.op === '-') && sg > 0) { flat(x.a, 1); l.push([x.op === '+' ? 1 : -1, x.b]); } else l.push([sg, x]); })(n, 1); l = l.map(function (x) { return [x[0], go(x[1])]; }); l = l.filter(function (x) { return x[0] > 0; }).concat(l.filter(function (x) { return x[0] < 0; })); s = { k: 'chain', l: l, v: val(n) }; }
      else { a = go(n.a); b = go(n.b); if (n.op === '×') { if (a.cnt || (b.v > 60 || b.v % 1) && a.v <= 60 && a.v > 1 && !(a.v % 1)) { l = a; a = b; b = l; } s = { k: 'times', u: a, n: b, v: val(n) }; } else s = each(b.v) ? { k: 'by', a: a, u: b, v: val(n), cnt: true } : { k: 'split', a: a, n: b, v: val(n) }; l = s.k === 'by' ? s.v : s.n.v; if (l > 60 || l < 2 || Math.abs(l - Math.round(l)) > 1e-9) bad = true; }
      out.push(s); s.r = n === t ? end || '？' : RO[from + out.length - 1]; return { v: s.v, t: s.r, cnt: s.cnt, ro: true };
    }
    go(t); var z = out[out.length - 1], qs = (/[^，。：]*？/.exec(q.slice(Math.max(q.lastIndexOf('，'), q.lastIndexOf('。')) + 1)) || [q])[0]; if (!end && z.k === 'chain' && z.l.length === 2 && z.l[1][0] < 0 && /相差|比.{1,9}(多|少|便宜|貴|重|輕|高|矮|長|短|大|小|遠|近|快|慢)/.test(qs) && !/原來/.test(qs)) z.k = 'gap';
    return bad || from + out.length > 3 || out.some(function (s) { return !(s.v > 0); }) ? null : out;
  }
  M.steps = function (it) { if (!able(it)) return null; if (it._ms === undefined) it._ms = build(M.tree(it), it, 0); return it._ms; };
  /* 孩子寫的那一條算式（辨認的時候小數點先拿掉了，這裡找回來） */
  function mine(it, as) { if (!as) return null; var z = (it.expr.wants || []).concat(it.expr.part || []).filter(function (w) { return w.replace(/\./g, '') === as; })[0] || as; return parse(z.split('=')[0]); }
  function plus(n) { return n.op === '+' || n.op === '-'; }
  function key(n) { if (!n.op) return String(n.v); var a = key(n.a), b = key(n.b), t; if ((n.op === '+' || n.op === '×') && a > b) { t = a; a = b; b = t; } return '(' + a + n.op + b + ')'; }
  function terms(n, sg) { return plus(n) ? terms(n.a, sg).concat(terms(n.b, n.op === '-' ? -sg : sg)) : [[sg, n]]; }
  M.from = function (it, as) {
    var T = able(it) && M.tree(it), h = T && mine(it, as), a, hk, leaf = { ro: true }, hit = null, R; if (!h || !h.op) return null; hk = key(h);
    R = (function rep(n) { if (!n.op || hit) return n; if (n !== T && key(n) === hk) { hit = n; return leaf; } var x = rep(n.a), y = rep(n.b); return { op: n.op, a: x, b: y }; })(T); // 他寫 3×26，題目是 26 的 3 倍：圖照題目的意思畫
    a = build(hit || h, it, 0, 'x'); if (!a) return null; a[a.length - 1].r = leaf.s = RO[a.length - 1]; leaf.v = val(h); leaf.cnt = a[a.length - 1].cnt;
    if (!hit && plus(h)) R = (function rep(n) { // 一長串加減裡面的其中幾項：58－18－18 先算了 18＋18
      if (!n.op || hit) return n; if (!plus(n)) return { op: n.op, a: rep(n.a), b: rep(n.b) }; var l = terms(n, 1), w = [1, -1].map(function (sg) { var left = l.slice(), all = terms(h, sg).every(function (x) { var i = left.findIndex(function (y) { return y[0] === x[0] && key(y[1]) === key(x[1]); }); if (i < 0) return false; left.splice(i, 1); return true; }); return all && left.length ? [[sg, leaf]].concat(left) : null; }).filter(Boolean)[0]; if (!w) return { op: n.op, a: rep(n.a), b: rep(n.b) };
      hit = h; w = w.filter(function (x) { return x[0] > 0; }).concat(w.filter(function (x) { return x[0] < 0; })); if (w[0][0] < 0) { hit = null; return n; } return w.slice(1).reduce(function (t, x) { return { op: x[0] > 0 ? '+' : '-', a: t, b: x[1] }; }, w[0][1]);
    })(T);
    var b = hit && Math.abs(val(R) - it.expr.ans) < 1e-6 && build(R, it, a.length); return b ? { mine: a, rest: b } : null;
  };
  /* 有些題目的算式裡有題目沒給的數（17.97－16.27）：只列了前面那一步，批改也要認得出來 */
  function parts(it) {
    var x = it.expr, t = !x.part || x.part.length ? null : M.tree(it), l = []; if (!t || !t.op) return; function s(n) { return n.op ? '(' + s(n.a) + n.op + s(n.b) + ')' : n.s; }
    (function go(n) { if (!n.op) return; if (n !== t) [[n.a, n.b]].concat(n.op === '+' || n.op === '×' ? [[n.b, n.a]] : []).forEach(function (p) { var w = (plus(n) ? s(p[0]).replace(/^\((.*)\)$/, '$1') : s(p[0])) + n.op + s(p[1]); if (x.wants.indexOf(w) < 0 && val(n) !== x.ans) l.push(w, w + '=' + val(n)); }); go(n.a); go(n.b); })(t); x.part = l;
  }

  /* 這一步在做什麼：一拍一句，和圖一起出現 */
  M.say = function (s, col) {
    function b(x) { return x.ro ? '<em>' + no(x.t) + '</em>' : '<b' + (col ? ' style="color:' + col(x) + '"' : '') + '>' + x.t + '</b>'; } var q = '<em' + (s.r === '？' ? ' class="mkQm"' : '') + '>' + no(s.r) + '</em>';
    if (s.k === 'gap') return ['先畫 ' + b(s.l[0][1]), '下面畫 ' + b(s.l[1][1]), '多出來的這一段是 ' + q];
    if (s.k === 'times') return ['一份是 ' + b(s.u), s.n.ro ? '有 ' + b(s.n) + ' 份，接起來' : '一樣長的，接成 <b>' + s.n.t + '</b> 份', '全部是 ' + q];
    if (s.k === 'split') return ['先畫 ' + b(s.a), '切成一樣長的 ' + (s.n.ro ? b(s.n) : '<b>' + s.n.t + '</b>') + ' 份', '一份是 ' + q];
    if (s.k === 'by') return ['先畫 ' + b(s.a), '每 ' + b(s.u) + ' 切一份', '切出 ' + q + ' 份'];
    return ['先畫 ' + b(s.l[0][1])].concat(s.l.slice(1).map(function (x) { return (x[0] > 0 ? '接上 ' : '切掉 ') + b(x[1]); }), [(s.l[s.l.length - 1][0] < 0 ? '留下來的是 ' : '全部是 ') + q]);
  };
  M.max = function (s) { return s.k === 'chain' ? s.l.reduce(function (a, x) { return x[0] > 0 ? a + x[1].v : a; }, 0) : s.k === 'gap' ? Math.max(s.l[0][1].v, s.l[1][1].v) : s.k === 'times' ? s.v : s.a.v; };
  /* 畫一步。col(數字物件) → 顏色；max：整條線代表多少（好幾步要用同一把尺的時候） */
  var uid = 0;
  M.draw = function (s, col, W, max) {
    var pad = 14, L = W - pad * 2, K = L / (max || M.max(s)), y = 34, H = 42, h = '', n = 0, ht = 130, i, id = 'mkhx' + (++uid) /* 斜線花紋：每張圖一個代號，前一張收起來的時候才不會跟著不見 */; function X(v) { return pad + v * K; }
    function an(d) { return ' style="--i:' + (n + (d || 0)).toFixed(2) + '"'; } // 第幾拍
    function tw(t) { return RO.indexOf(t) >= 0 ? 40 : String(t).length * 13 + 10; }
    function lab(x, yy, t, c, cl) { return '<text x="' + x.toFixed(1) + '" y="' + yy + '" class="' + (cl || '') + '" fill="' + (c || OUT) + '">' + t + '</text>'; }
    function tag(x, yy, t, pre, post) { x = Math.max(18, Math.min(W - 18, x)); return (pre ? lab(x - 21, yy + 8, pre, OUT, 'e') : '') + '<g class="tg"><circle cx="' + x.toFixed(1) + '" cy="' + yy + '" r="17" fill="' + (t === '？' ? '#ffd23e' : '#fff') + '" stroke="' + OUT + '" stroke-width="3"/>' + lab(x, yy + 8, no(t)) + '</g>' + (post ? lab(x + 21, yy + 8, post, OUT, 's') : ''); }
    function put(x, yy, t, c) { return RO.indexOf(t) >= 0 ? tag(x, yy - 9, t) : lab(x, yy, t, c); }
    function seg(a, b, yy, hh, t, c, cl, d) { var w = Math.max(2, (b - a) * K), z = tw(t), inn = z < w; return '<g class="sg ' + (cl || '') + '"' + an(d) + '><rect x="' + X(a).toFixed(1) + '" y="' + yy + '" width="' + w.toFixed(1) + '" height="' + hh + '" rx="' + Math.min(7, w / 3).toFixed(1) + '" fill="' + c + '"/>' + (t === '' ? '' : put(Math.max(pad + z / 2 - 5, Math.min(W - pad - z / 2 + 5, X(a) + w / 2)), inn ? yy + hh / 2 + 9 : s.k === 'by' ? yy + hh + 25 : yy - 9, t, inn ? '#fff' : c)) + '</g>'; }
    function brace(a, b, yy, t, up) { var x1 = X(a) + 1, x2 = X(b) - 1, m = (x1 + x2) / 2, d = up ? -9 : 9, r = Math.min(8, Math.abs(x2 - x1) / 4), q = t === '？' || RO.indexOf(t) >= 0; return '<g class="br' + (q ? ' mkA' : '') + '"' + an() + '><path d="M' + x1 + ' ' + yy + 'q0 ' + d + ' ' + r + ' ' + d + 'H' + (m - r) + 'q' + r + ' 0 ' + r + ' ' + d + 'q0 ' + -d + ' ' + r + ' ' + -d + 'H' + (x2 - r) + 'q' + r + ' 0 ' + r + ' ' + -d + '" fill="none" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/>' + (q ? tag(m, yy + d * 2 + (up ? -15 : 17), t) : lab(Math.max(40, Math.min(W - 40, m)), yy + d * 2 + (up ? -5 : 21), t)) + '</g>'; }
    function lines(N, u) { var d = '', k; for (k = 1; k < N; k++) d += 'M' + X(u * k).toFixed(1) + ' ' + y + 'v' + H; return '<path d="' + d + '" stroke="#fffdf7" stroke-width="' + (u * K > 14 ? 4 : 2) + '"/>'; }
    var low = s.k === 'chain' && s.l.some(function (x) { return x[0] > 0 && tw(x[1].t) >= x[1].v * K; }); // 有一段太短，數字要寫在上面
    var mix = s.k === 'chain' && s.l.length > 2 && s.l[1][0] > 0 && s.l[s.l.length - 1][0] < 0; // 又接上又切掉：分兩排，上面接起來、下面切掉
    if (mix) {
      var sum = M.max(s), e2 = sum, a2 = 0; y = 28; s.l.forEach(function (x) { var v = x[1].v; if (x[0] > 0) { h += seg(a2, a2 + v, y, 38, x[1].t, col(x[1])); a2 += v; } else { e2 -= v; h += '<g class="cut"' + an() + '><rect x="' + X(e2).toFixed(1) + '" y="' + (y + 46) + '" width="' + (v * K).toFixed(1) + '" height="38" rx="5" fill="url(#' + id + ')" stroke="' + col(x[1]) + '" stroke-width="2.5" stroke-dasharray="6 5"/>' + (v * K > 60 ? '<rect x="' + (X(e2 + v / 2) - 32) + '" y="' + (y + 52) + '" width="64" height="26" rx="8" fill="#fffdf7"/>' : '') + put(Math.min(W - 34, X(e2 + v / 2)), v * K > 60 ? y + 73 : y + 108, x[1].t, col(x[1])) + '</g>'; } n++; });
      h += '<g class="br mkA"' + an() + '><rect x="' + X(0) + '" y="' + (y + 46) + '" width="' + (e2 * K).toFixed(1) + '" height="38" rx="5" fill="#fff6c9" stroke="' + OUT + '" stroke-width="2.5"/>' + tag(X(e2 / 2), e2 * K > 40 ? y + 65 : y + 105, s.r) + '</g>'; ht = y + (e2 * K > 40 && s.l.every(function (x) { return x[0] > 0 || x[1].v * K > 60; }) ? 92 : 126);
    } else if (s.k === 'chain') {
      var at = 0, one = s.l[1][0] < 0, dn = one ? s.l[0][1].ro ? 26 : 14 : low ? 4 : -20; y += dn; ht += dn; if (one) h += brace(0, s.l[0][1].v, y - 6, s.l[0][1].t, true); s.l.forEach(function (x) { var v = x[1].v, c = col(x[1]); if (x[0] > 0) { h += seg(at, at + v, y, H, one ? '' : x[1].t, c); at += v; } else { at -= v; var w = v * K, z = tw(x[1].t), cx = X(at) + w / 2; h += '<g class="cut"' + an() + '><rect class="hol" x="' + X(at).toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + H + '" fill="#fffdf7"/><g class="off"><rect x="' + X(at).toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + H + '" rx="5" fill="url(#' + id + ')" stroke="' + c + '" stroke-width="2.5" stroke-dasharray="6 5"/><path d="M' + X(at).toFixed(1) + ' ' + (y - 7) + 'v' + (H + 14) + '" stroke="' + OUT + '" stroke-width="3" stroke-dasharray="5 5"/></g>' + (z < w && RO.indexOf(x[1].t) < 0 ? '<rect x="' + (cx - z / 2).toFixed(1) + '" y="' + (y + 7) + '" width="' + z + '" height="28" rx="8" fill="#fffdf7"/>' : '') + put(Math.max(pad + z / 2, Math.min(W - pad - z / 2 + 6, cx)), z < w ? y + H / 2 + 9 : y + H + 28, x[1].t, c) + '</g>'; } n++; });
      h += brace(0, at, y + H + 5, s.r);
    } else if (s.k === 'gap') {
      var a = s.l[0][1], b = s.l[1][1], far = (a.v - b.v) * K > 40; y = 8; h += seg(0, a.v, y, 38, a.t, col(a)); n++; h += seg(0, b.v, y + 46, 38, b.t, col(b)); n++; h += '<g class="br mkA"' + an() + '><rect x="' + X(b.v).toFixed(1) + '" y="' + (y + 46) + '" width="' + ((a.v - b.v) * K).toFixed(1) + '" height="38" rx="5" fill="#fff6c9" stroke="' + OUT + '" stroke-width="2.5" stroke-dasharray="6 5"/>' + tag(X((a.v + b.v) / 2), far ? y + 65 : y + 104, s.r) + '</g>'; ht = far ? 100 : 134;
    } else if (s.k === 'times') {
      var N = Math.round(s.n.v), u = s.u.v, c0 = col(s.u), few = N <= 8, fit = u * K > tw(s.u.t), g = ''; y = s.n.ro ? 40 : fit ? 12 : 36;
      for (i = 0; i < N; i++) { if (!i) { h += seg(0, u, y, H, s.u.t, c0); n = 1; } else if (few) h += seg(u * i, u * i + u, y, H, fit ? s.u.t : '', c0, i % 2 ? 'alt' : '', (i - 1) / N * 0.8); else g += '<rect class="' + (i % 2 ? 'alt' : '') + '" x="' + X(u * i).toFixed(2) + '" y="' + y + '" width="' + Math.max(1.2, u * K - 0.8).toFixed(2) + '" height="' + H + '" fill="' + c0 + '"/>'; }
      if (g) h += '<g class="sg"' + an() + '>' + g + '</g>'; if (s.n.ro) h += '<g class="br"' + an() + '>' + tag(W - 70, 19, s.n.t, '有', '份') + '</g>'; n = 2; h += brace(0, s.v, y + H + 5, s.r); ht = y + 96;
    } else { // 平分成幾份、每幾個一份
      var N2 = Math.round(s.k === 'by' ? s.v : s.n.v), u2 = s.k === 'by' ? s.u.v : s.v, w3 = u2 * K, m3 = X(u2 / 2); y = s.a.ro ? 62 : 48; h += brace(0, s.a.v, y - 6, s.a.t, true) + seg(0, s.a.v, y, H, '', col(s.a)); n = 1;
      if (s.k === 'by') { h += '<g class="br"' + an() + '>' + lines(N2, u2) + '</g>' + seg(0, u2, y, H, s.u.t, col(s.u), '', 0.2); n = 2; h += '<g class="br mkA"' + an() + '>' + tag(W / 2, y + H + 26, s.r, '切出', '份') + '</g>'; }
      else { h += '<g class="br"' + an() + '>' + lines(N2, u2) + lab(W / 2 + 20, y + H + 32, '平分成 ' + s.n.t + ' 份') + '</g>'; n = 2; h += '<g class="br mkA"' + an() + '><rect x="' + X(0) + '" y="' + (y - 1) + '" width="' + w3.toFixed(1) + '" height="' + (H + 2) + '" rx="6" fill="#ffd23e" stroke="' + OUT + '" stroke-width="3.5"/>' + (w3 > 38 ? tag(m3, y + H / 2, s.r) : '<path d="M' + m3 + ' ' + (y + H + 3) + 'v8" stroke="' + OUT + '" stroke-width="3"/>' + tag(m3, y + H + 26, s.r)) + '</g>'; } ht = y + 92;
    }
    return '<svg class="bars" viewBox="0 0 ' + W + ' ' + ht + '" style="--n:' + n + '" role="img" aria-label="線段圖"><defs><pattern id="' + id + '" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fffdf7"/><rect width="3" height="9" fill="#d9d0be"/></pattern></defs>' + h + '</svg>';
  };

  /* ---------- 小圖：螢光筆、彈珠、眼鏡 ---------- */
  var PEN = '<svg viewBox="0 0 74 40" aria-hidden="true"><path d="M20 9h40q10 0 10 11t-10 11H20z" fill="#ffd400" stroke="' + OUT + '" stroke-width="4"/><path d="M52 9v22" stroke="' + OUT + '" stroke-width="3.5"/><path d="M20 9L9 15v10l11 6z" fill="#fff3a6" stroke="' + OUT + '" stroke-width="4" stroke-linejoin="round"/><path d="M9 15l-6 3v7l6 0z" fill="#f2e500" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="17" r="2.8" fill="' + OUT + '"/><circle cx="43" cy="17" r="2.8" fill="' + OUT + '"/><path d="M34 23q4 4 7 0" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var GLASS = '<svg class="mkGl" viewBox="0 0 80 34" aria-hidden="true"><g fill="rgba(190,235,255,.45)" stroke="' + OUT + '" stroke-width="5"><circle cx="20" cy="17" r="13"/><circle cx="60" cy="17" r="13"/></g><path d="M33 15q7-6 14 0" fill="none" stroke="' + OUT + '" stroke-width="5"/><path d="M13 12l6-4M53 12l6-4" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>';
  function ball(t, c, n) { return '<button type="button" class="mkMb" data-n="' + n + '" style="--c:' + c + '" aria-label="' + t + '"><i>' + t + '</i></button>'; }
  function colOf(tk) { return function (x) { if (x.ro) return '#8a7fb0'; var t = tk.filter(function (k) { return k.num && +k.t === x.v; })[0]; return t ? COL[t.c % COL.length] : '#8a8f9c'; }; }
  function hop(l, h, ms) { if (F.calm) return; l.forEach(function (x, i) { x.e.animate([{ top: '0px' }, { top: -h + 'px', offset: 0.4 }, { top: h * 0.25 + 'px', offset: 0.75 }, { top: '0px' }], { duration: ms || 300, delay: i * 30, easing: 'ease-out' }); }); } // 字是排在行裡的，不能用 transform，用 top 才會真的跳

  /* ---------- 考卷畫好了：在應用題裝上螢光筆 ---------- */
  G.on('write', function (x) {
    var l = x.sh.q.filter(function (q) { return able(q.it) && q.work; }); if (!l.length) return; x.sh.el.classList.add('mkOn'); if (!box.draft || box.draft.k !== x.cur.seed) box.draft = { k: x.cur.seed, m: {} };
    l.forEach(function (q, n) {
      parts(q.it); var e = G.$('.txt', q.el), m = q.mk = { q: q, tk: cut(e), on: {}, el: e, said: false }; m.ask = ask(m.tk); m.kw = kws(m.tk); m.cap = Math.max(12, Math.floor(m.tk.filter(function (t) { return !PUN.test(t.t); }).length / 2));
      m.tray = el('<div class="mkTray"><button type="button" class="mkPen" aria-label="怎麼畫重點">' + PEN + '</button><span class="mkHint">頭目怕螢光筆！在題目上畫重點</span><span class="mkBalls"></span><span class="mkDryT">重點太多，就不是重點了，挑幾個就好</span><button type="button" class="mkWipe">擦掉重畫</button></div>'); q.work.el.insertAdjacentElement('beforebegin', m.tray); // 一開始就佔好位子，寫的時候格子不會動
      (box.draft.m[q.i] || []).forEach(function (i) { if (m.tk[i]) { m.on[i] = 1; m.tk[i].e.classList.add('hl'); } }); m.kw.forEach(function (w) { w.hit = whole(m, w); }); ends(m); balls(m, true); wet(m, true); m.said = askOn(m); wire(m); m.tray.classList.toggle('new', !n && !box.n);
      G.$('.mkPen', m.tray).onclick = function () { F.snd('boing'); m.tray.classList.add('new'); clearTimeout(m.tt); m.tt = setTimeout(function () { m.tray.classList.remove('new'); }, 4000); sweep(m); }; G.$('.mkWipe', m.tray).onclick = function () { wipe(m); }; if (!n && !box.n) demo(m);
    });
    var h = G.$('h2', x.sh.paper.secs[l[0].sec].el); lay = function () { if (!h || !h.isConnected || G.$('.mkBox', h)) return; var b = el('<button type="button" class="mkBox" aria-label="關鍵詞寶盒">' + chest(false) + '<b></b></button>'); h.appendChild(b); b.onclick = function () { M.open(); }; cnt(); }; if (found()) lay();
  });
  var lay = null; // 把寶盒放到大題旁邊：還沒收過關鍵詞的孩子，畫到第一個才出現
  function keep(m) { box.draft.m[m.q.i] = Object.keys(m.on).map(Number); if (G.sh.o.onChange) G.sh.o.onChange(m.q); G.save(); } // onChange：考卷的草稿一起存，只畫了重點就離開也還在
  function ends(m) { m.tk.forEach(function (x, i) { var a = m.on[i], p = m.on[i - 1] && m.tk[i - 1].blk === x.blk, n = m.on[i + 1] && m.tk[i + 1].blk === x.blk; x.e.classList.toggle('h0', !!a && !p); x.e.classList.toggle('h1', !!a && !n); }); }
  function askOn(m) { if (!m.ask) return false; var n = 0, i; for (i = m.ask[0]; i <= m.ask[1]; i++) if (m.on[i]) n++; return n >= Math.max(3, (m.ask[1] - m.ask[0]) * 0.45); }
  function balls(m, quick) {
    var bx = G.$('.mkBalls', m.tray); if (quick) m.tk.forEach(function (x) { if (x.num && m.on[x.i]) bx.insertAdjacentHTML('beforeend', ball(x.t, COL[x.c % COL.length], x.i)); }); m.tray.classList.toggle('has', Object.keys(m.on).length > 0);
    G.$$('.mkMb', bx).forEach(function (b) { b.onclick = function () { var x = m.tk[+b.getAttribute('data-n')]; F.snd('boing'); F.bump(b, 1.3); if (x) hop([x], 14, 360); }; });
  }
  /* 畫太多：螢光筆沒水 */
  var PUN = /^[，。？！：、；「」（）()．.％%]$/;
  function wet(m, quiet) { var n = m.tk.filter(function (x, i) { return m.on[i] && !PUN.test(x.t); }).length, d = n > m.cap; if (d === !!m.dry) return; m.dry = d; m.tray.classList.toggle('dry', d); m.el.classList.toggle('mkDry', d); if (quiet) return; F.snd(d ? 'gulp' : 'pop'); if (!d) F.bump(G.$('.mkPen', m.tray), 1.3); }
  function wipe(m) { m.tk.forEach(function (x) { x.e.classList.remove('hl'); }); m.on = {}; m.kw.forEach(function (w) { w.hit = false; }); G.$('.mkBalls', m.tray).innerHTML = ''; m.said = false; ends(m); wet(m); m.tray.classList.remove('has'); F.snd('swish'); keep(m); }
  /* 第一次：螢光筆自己在題目前面比劃一下（不會留下顏色） */
  function demo(m) { if (F.calm || !root.IntersectionObserver) return; var ob = new IntersectionObserver(function (s) { if (!s[0].isIntersecting) return; ob.disconnect(); setTimeout(function () { if (m.el.isConnected && !box.n) sweep(m); }, 350); }, { threshold: 0.8 }); ob.observe(m.el); }
  function sweep(m) {
    if (F.calm) return; var a = m.tk[0].e.getBoundingClientRect(), p = G.$('.mkPen', m.tray), r = p.getBoundingClientRect(), g = el('<span class="mkNib">' + PEN + '</span>'); D.body.appendChild(g); var y = a.top + a.height * 0.5 - 20, t = function (x, yy, o) { return { transform: 'translate(' + x + 'px,' + yy + 'px) rotate(' + (o || 0) + 'deg)' }; }; m.el.classList.add('sweep');
    G.anim(g, [t(r.left, r.top), Object.assign(t(a.left, y, 40), { offset: 0.3 }), Object.assign(t(a.left + Math.min(260, m.el.offsetWidth * 0.6 || 200), y, 40), { offset: 0.75 }), t(r.left, r.top)], { duration: 1700, easing: 'ease-in-out' }).then(function () { g.remove(); m.el.classList.remove('sweep'); });
  }

  /* ---------- 畫 ---------- */
  function wire(m) {
    var e = m.el, st = null; e.classList.add('mkz');
    function hit(x, y) { var b = null, bd = 1e9; st.r.forEach(function (r) { if (x < r.l - 2 || x > r.r + 2) return; var d = Math.abs(y - r.y); if (d < r.h * 0.85 && d < bd) { bd = d; b = r; } }); return b; }
    function paint(r) {
      if (!r || st.done[r.i]) return; st.done[r.i] = 1; if (st.rub ? !m.on[r.i] : m.on[r.i] || m.dry) return; var x = m.tk[r.i]; if (st.rub) delete m.on[r.i]; else m.on[r.i] = 1; x.e.classList.toggle('hl', !st.rub); st.ch++; ends(m); if (st.ch % 2) F.snd('write'); wet(m); if (m.dry && st.nib) st.nib.classList.add('rub');
      if (x.num) (st.rub ? drop : pop)(m, x); else if (!st.rub) hop([x], 3, 140);
      m.kw.forEach(function (w) { if (!whole(m, w)) w.hit = false; else if (!w.hit && !st.rub && !m.dry) { w.hit = true; if (st.ch > 12) st.wait.push(w); else fire(m, w); } }); // 一筆塗得很長：先等他畫完，看是不是塗太多
    }
    function line(x, y) { var n = Math.max(1, Math.ceil(Math.hypot(x - st.x, y - st.y) / 7)), i; for (i = 1; i <= n; i++) paint(hit(st.x + (x - st.x) * i / n, st.y + (y - st.y) * i / n)); st.x = x; st.y = y; }
    e.addEventListener('pointerdown', function (ev) {
      if (st || (ev.button || 0) > 0 || !G.sh || G.sh.locked || G.phase !== 'write') return; st = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, sy: scrollY, done: {}, ch: 0, go: false, r: [], wait: [] };
      m.tk.forEach(function (x) { var r = x.e.getBoundingClientRect(); if (r.width) st.r.push({ i: x.i, l: r.left, r: r.right, y: r.top + r.height / 2, h: r.height }); }); var h = hit(st.x, st.y); st.h0 = h; st.rub = !!(h && m.on[h.i]);
    });
    e.addEventListener('pointermove', function (ev) {
      if (!st || ev.pointerId !== st.id) return; if (!st.go) { if (Math.abs(ev.clientX - st.x0) < 6) return; st.go = true; try { e.setPointerCapture(st.id); } catch (z) {} st.nib = el('<span class="mkNib' + (st.rub || m.dry ? ' rub' : '') + '">' + PEN + '</span>'); D.body.appendChild(st.nib); m.tray.classList.add('out'); if (m.dry && !st.rub) { F.snd('squeak'); F.shake(m.tray, 5); } paint(st.h0); }
      var l = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev]; (l.length ? l : [ev]).forEach(function (z) { line(z.clientX, z.clientY); }); st.nib.style.transform = 'translate(' + ev.clientX + 'px,' + (ev.clientY - 22) + 'px) rotate(-32deg)';
    });
    function fin(ev) {
      if (!st || ev.pointerId !== st.id) return; var s = st, a, b, w;
      if (!s.go && ev.type === 'pointerup' && s.h0 && Math.abs(ev.clientY - s.y) < 8) { // 點一下：數字、關鍵詞點了就算；點畫過的地方＝擦掉那一段
        a = b = s.h0.i; w = m.kw.filter(function (k) { return k.a <= a && a <= k.b; })[0]; if (s.rub && !m.tk[a].num) { while (m.on[a - 1]) a--; while (m.on[b + 1]) b++; } else if (!s.rub && !m.tk[a].num) { if (w) { a = w.a; b = w.b; } else b = a - 1; } for (; a <= b; a++) paint({ i: a });
      }
      s.wait.forEach(function (k, i) { if (m.dry) k.hit = false; else setTimeout(function () { fire(m, k); }, i * 140); }); st = null; if (s.nib) s.nib.remove(); m.tray.classList.remove('out'); if (s.ch) after(m, s.rub);
    }
    e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
  }
  function pop(m, x) { // 「噗」一聲，彈珠滾到算式格子上面
    var bx = G.$('.mkBalls', m.tray), t = el(ball(x.t, COL[x.c % COL.length], x.i)), n = G.$$('.mkMb', bx).filter(function (b) { return +b.getAttribute('data-n') > x.i; })[0]; F.snd('pop'); m.tray.classList.add('has'); bx.insertBefore(t, n || null); balls(m); if (F.calm) return; t.style.visibility = 'hidden'; F.fly(el('<div class="mkMb fly" style="--c:' + COL[x.c % COL.length] + '"><i>' + x.t + '</i></div>'), x.e, t, { ms: 480, arc: 54, scale: 1, spin: 360 }).then(function () { t.style.visibility = ''; F.snd('coin'); F.bump(t, 1.25); });
  }
  function drop(m, x) { var b = G.$('.mkMb[data-n="' + x.i + '"]', m.tray); if (!b) return; F.snd('gulp'); G.anim(b, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(16px) scale(.3)', opacity: 0 }], { duration: 160 }).then(function () { b.remove(); }); }
  function after(m, rub) {
    keep(m); m.tray.classList.toggle('has', Object.keys(m.on).length > 0); if (rub) { if (!askOn(m)) m.said = false; return; } if (!m.cnt) { m.cnt = 1; if (!box.n++) G.$$('.mkTray.new').forEach(function (t) { t.classList.remove('new'); }); G.save(); }
    if (!m.said && !m.dry && askOn(m)) { m.said = true; setTimeout(function () { if (m.el.isConnected && G.phase === 'write') read(m); }, Date.now() - (m.fly || 0) < 700 ? 640 : 0); } // 小怪先跳完，隊長再念
  }
  function read(m) { // 隊長戴眼鏡，念題目問什麼
    var c = G.$('.fcap'), t = text(m.tk, m.ask[0], m.ask[1]); if (!c) return; clearTimeout(read.t); c.innerHTML = G.capSvg({ mood: 'wow' }) + GLASS; F.snd('aha'); G.anim(G.$('.mkGl', c), [{ transform: 'translateY(-46px) rotate(-20deg)' }, { transform: 'translateY(4px)' }, { transform: 'none' }], { duration: 300 }); G.speak(t); G.sayAt(c, '題目問：<b class="mkQ">' + t + '</b>', 2600); read.t = setTimeout(function () { if (c.isConnected && G.$('.mkGl', c)) c.innerHTML = G.capSvg(); }, 2700);
  }

  /* ---------- 關鍵詞寶盒 ---------- */
  var EYE = function (x, y, d) { d = d || 9; return '<g fill="#fff" stroke="' + OUT + '" stroke-width="2.5"><circle cx="' + (x - d) + '" cy="' + y + '" r="6.5"/><circle cx="' + (x + d) + '" cy="' + y + '" r="6.5"/></g><g fill="' + OUT + '"><circle cx="' + (x - d + 1) + '" cy="' + (y + 1) + '" r="3"/><circle cx="' + (x + d + 1) + '" cy="' + (y + 1) + '" r="3"/></g><path d="M' + (x - 5) + ' ' + (y + 10) + 'q5 5 10 0" fill="none" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/>'; };
  var KW = [ // [代號, 名字, 找法, 說明（只教先畫圖，不教「看到就用加的」）, 圖, 眼睛, 眼睛, 影子下面的提示, 哪裡會看到]
    ['sum', '一共', /一共|合起來|總共|全部/, '先畫圖：全部是多少？知道哪一段？', '<path d="M36 22a22 22 0 0 0-22 26a22 22 0 0 0 36 14a22 22 0 0 0 36-14a22 22 0 0 0-36-20a22 22 0 0 0-14-6z" fill="#ff8a5c"/><path d="M50 30v30M43 38h14M43 50h14" stroke-width="3"/>', 50, 72, '合起來的時候', '把東西合起來的時候'],
    ['left', '還剩', /還剩|剩下/, '先畫一整條，拿走一段，看留下來的那一段。', '<path d="M80 34a34 34 0 1 1-26-20q-3 11 7 13q0 10 10 9q3 5 9-2z" fill="#e9a94e"/><path d="M30 62h.1M62 66h.1M26 44h.1M46 24h.1" stroke-width="7" stroke-linecap="round"/>', 46, 44, '用掉一些以後', '用掉一些、吃掉一些以後'],
    ['each', '每', /每/, '一份一份一樣多。先找：一份是多少？有幾份？', '<rect x="16" y="62" width="68" height="18" rx="7" fill="#3aa0f0"/><rect x="16" y="44" width="68" height="18" rx="7" fill="#62b8f8"/><rect x="16" y="12" width="68" height="32" rx="9" fill="#8fd0ff"/>', 50, 24, '一份一份一樣多', '一盒、一瓶、一個人都一樣多的時候'],
    ['share', '平分', /平分|一樣多/, '一整條，切成一樣長的幾段。', '<path d="M46 50V16a34 34 0 1 0 34 34z" fill="#ff7f9d"/><path d="M56 40V8a32 32 0 0 1 32 32z" fill="#ffd0db"/><path d="M46 50L22 74" stroke-width="3"/>', 34, 44, '分東西的時候', '把東西分給大家的時候'],
    ['gap', '相差', /相差/, '兩條排在一起，看多出來的那一段。', '<rect x="12" y="10" width="38" height="74" rx="8" fill="#37b36b"/><rect x="54" y="46" width="34" height="38" rx="8" fill="#a5e3bd"/><path d="M72 12v26M66 18l6-7l6 7M66 32l6 7l6-7" fill="none" stroke-width="3.5"/>', 31, 30, '兩個數比一比', '兩個數排在一起比的時候'],
    ['times', '幾倍', /倍/, '先畫一份，再接上一樣長的。', '<rect x="46" y="12" width="42" height="42" rx="9" fill="#e4c8ff"/><rect x="32" y="24" width="42" height="42" rx="9" fill="#c99af5"/><rect x="14" y="38" width="46" height="46" rx="10" fill="#b067e6"/>', 37, 56, '一樣長接好幾條', '一樣長的，一條接一條的時候'],
    ['back', '找回', /找回/, '付的錢是一整條，先切掉買東西的那一段。', '<circle cx="50" cy="50" r="30" fill="#ffc93c"/><path d="M14 40a38 38 0 0 1 66-14M82 10v18H64" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', 50, 48, '拿大張的錢付', '拿大張的錢去買東西的時候'],
    ['old', '原來', /原來|原價/, '還沒變以前的。先畫圖：後來變長，還是變短？', '<circle cx="50" cy="52" r="32" fill="#8fb0ff"/><path d="M50 6v14M38 6h24" stroke-width="6" stroke-linecap="round"/><path d="M28 40l-10 -2M72 40l10-2" stroke-width="3"/>', 50, 50, '還沒變以前', '講到還沒變以前的時候'],
    ['cheap', '便宜', /便宜|折價|特價|可以省/, '先畫本來的價錢，再看少了哪一段。', '<path d="M12 46L46 12h36q6 0 6 6v34L52 86q-4 4-8 0L12 54q-4-4 0-8z" fill="#ff6b57"/><circle cx="76" cy="24" r="6" fill="#fffdf7"/>', 46, 46, '花比較少錢', '買東西花比較少錢的時候'],
    ['cmp', '比…多', /比([^，。？\s便]{1,7}?)(多|少|高|長|大|重|遠|短|矮|小|輕|貴|快)/, '先看清楚誰比較多，再把兩條排在一起畫。', '<path d="M36 8L66 42H52V84H20V42H6z" fill="#22b3a4"/><path d="M77 88L60 66H69V44H85V66H94z" fill="#9a8cf0"/>', 36, 42, '誰多、誰少', '兩個人比誰多、誰少的時候'],
    ['lap', '重疊', /重疊|全長/, '疊在一起的那一段，兩條上面都有它。先畫圖。', '<rect x="6" y="26" width="58" height="36" rx="7" fill="#ffc94d"/><rect x="38" y="38" width="56" height="36" rx="7" fill="#6cc0f5"/><rect x="38" y="38" width="26" height="24" fill="#7ed08f"/>', 34, 42, '黏在一起的時候', '兩條黏在一起、插在一起的時候'],
    ['round', '周長', /周長/, '繞一圈，每一條邊都接起來。', '<path d="M50 12L88 80H12z" fill="#f7d9a8" stroke-width="9" stroke="#b8732a"/><path d="M50 12L88 80H12z" fill="none" stroke-width="3" stroke-dasharray="7 7"/>', 50, 56, '繞圖形一圈', '繞著圖形走一圈的時候']
  ];
  function gem(k, off) { return '<svg class="gem' + (off ? ' off' : '') + '" viewBox="0 0 100 96" aria-hidden="true"><g stroke="' + OUT + '" stroke-width="4.5" stroke-linejoin="round">' + k[4] + '</g>' + (off ? '' : EYE(k[5], k[6])) + '</svg>'; }
  function chest(open) { return '<svg viewBox="0 0 60 50" aria-hidden="true"><g stroke="' + OUT + '" stroke-width="4" stroke-linejoin="round"><path class="lid" d="M6 22q0-16 14-16h20q14 0 14 16z" fill="#c9762f"/><path d="M6 22h48v20q0 4-4 4H10q-4 0-4-4z" fill="#e2913f"/><rect x="24" y="17" width="12" height="14" rx="3" fill="#ffd23e"/></g></svg>'; }
  function found() { return KW.filter(function (k) { return box.box[k[0]]; }).length; }
  function cnt() { G.$$('.mkBox b').forEach(function (b) { b.textContent = found() + '／' + KW.length; }); }
  /* 題目裡有哪些關鍵詞：a～b 第幾個字到第幾個字，nd 一定要畫到的字（「比甲班多」只要畫到頭尾） */
  function kws(tk) {
    var all = '', pos = [], l = []; tk.forEach(function (x) { for (var j = 0; j < x.t.length; j++) pos.push(x.i); all += x.t; });
    KW.forEach(function (k) { var r = new RegExp(k[2].source, 'g'), x; while ((x = r.exec(all))) { var a = pos[x.index], b = pos[x.index + x[0].length - 1], nd = [], i; for (i = a; i <= b; i++) if (!x[1] || i === a || i === b) nd.push(i); l.push({ k: k, a: a, b: b, nd: nd, t: x[1] ? '比…' + x[2] : x[0], hit: false }); } }); return l;
  }
  function whole(m, w) { return w.nd.every(function (i) { return m.on[i]; }); }
  /* 畫到關鍵詞：當場跳一下；今天第一次，變成小怪跳進寶盒 */
  function fire(m, w) {
    var k = w.k, o = box.box[k[0]], fresh = !o; if (!m.el.isConnected || !G.sh || G.sh.locked) return; hop(m.tk.slice(w.a, w.b + 1), 12, 320); w.hit = true; if (o && o.last === G.today) { F.snd('boing'); return; }
    if (!o) o = box.box[k[0]] = { d: G.today, n: 0, q: [] }; o.last = G.today; o.n++; o.q = [[G.today, brief(m)]].concat(o.q).slice(0, 3); G.save(); m.fly = Date.now(); if (lay) lay(); stow(k, m.tk[w.a].e, w.t, fresh);
  }
  function brief(m) { var t = '', b = null; m.tk.forEach(function (x) { if (x.blk && x.blk.closest('table')) return; if (b && b !== x.blk) t += ' '; b = x.blk; t += x.num ? ' ' + x.t + ' ' : x.t; }); return t.replace(/^看[^：]*：/, '').trim().slice(0, 90); }
  function stow(k, from, t, fresh) {
    var r = from.getBoundingClientRect(), b = G.$('.mkBox:not(.mkTmp)'), c = b && b.getBoundingClientRect(), big = fresh && !box.draft.big, tmp = null; if (big) box.draft.big = 1;
    if (!c || c.top < 58 || c.bottom > innerHeight - 90) { tmp = b = G.$('.mkTmp') || D.body.appendChild(el('<div class="mkBox mkTmp" aria-hidden="true">' + chest(false) + '<b></b></div>')); clearTimeout(stow.t); G.$('b', b).textContent = found() - (fresh ? 1 : 0) + '／' + KW.length; c = b.getBoundingClientRect(); } // 寶盒捲到外面了：先在右上角放一個
    var g = el('<div class="mkGot">' + gem(k) + '<span>' + t + (fresh ? '<small>新</small>' : '') + '</span></div>'); D.body.appendChild(g); var x = Math.max(8, Math.min(r.left - 20, innerWidth - g.offsetWidth - 10)), y = Math.max(62, r.top - 72); g.style.left = x + 'px'; g.style.top = y + 'px'; F.snd(fresh ? 'magic' : 'squeak'); b.classList.add('open');
    function land() { g.remove(); if (b.isConnected) { b.classList.remove('open'); F.snd('cork'); F.bump(b, 1.3); } cnt(); if (big) party(k, b); if (tmp) stow.t = setTimeout(function () { tmp.remove(); }, 1300); }
    if (F.calm) { setTimeout(land, 550); return; } var dx = c.left + 23 - x - 32, dy = c.top + 20 - y - 32;
    g.animate([{ transform: 'translateY(50px) scale(.25)', easing: 'cubic-bezier(.2,.9,.3,1.3)' }, { transform: 'none', offset: 0.3 }, { transform: 'none', offset: 0.5, easing: 'ease-in' }, { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 46) + 'px) scale(.75) rotate(-10deg)', offset: 0.76 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2) rotate(20deg)' }], { duration: 580, fill: 'forwards' }); setTimeout(land, 585);
  }
  function party(k, b) { // 一張考卷最多一次大的
    var e = el('<div class="mkNew"><i>' + gem(k) + '</i><p><small>新朋友！</small><b>' + k[1] + '</b></p></div>'), a = F.at(b); D.body.appendChild(e); F.snd('up'); if (!F.calm) { F.burst(a[0], a[1], { n: 18, spread: 120, colors: ['#ffd23e', '#ff7f9d', '#62b8f8', '#fff'] }); G.anim(e, [{ transform: 'translateY(-90px) scale(.6)' }, { transform: 'translateY(8px) scale(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 300 }); }
    if (G.phase === 'write') G.cheer('新朋友「' + k[1] + '」', ['cheer', 'happy']); setTimeout(function () { G.anim(e, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 200 }).then(function () { e.remove(); }); }, 1400);
  }
  M.open = function () {
    F.snd('page'); var here = {}; if (G.sh && G.phase === 'write') G.sh.q.forEach(function (q) { if (q.mk) q.mk.kw.forEach(function (w) { if (!box.box[w.k[0]]) here[w.k[0]] = 1; }); }); var any = Object.keys(here).length;
    var p = S.panel({ cls: 'mkBook', close: true, html: '<h3>關鍵詞寶盒 <small>' + found() + '／' + KW.length + '</small></h3><p class="mkSub">' + (any ? '會動的影子，就躲在這張考卷的題目裡' : '在題目上畫到，就會跳進來') + '</p><div class="mkGrid">' + KW.map(function (k, i) { var o = box.box[k[0]]; return '<button type="button" data-k="' + i + '" class="' + (o ? '' : 'off') + (here[k[0]] ? ' here' : '') + '" aria-label="' + (o ? k[1] : '影子：' + k[7]) + '">' + gem(k, !o) + (o ? '<b>' + k[1] + '</b>' : '<small>' + k[7] + '</small>') + '</button>'; }).join('') + '</div><div class="mkCard" aria-live="polite"></div>' }), c = G.$('.mkCard', p.body);
    G.$$('[data-k]', p.body).forEach(function (b) { b.onclick = function () { var k = KW[+b.getAttribute('data-k')], o = box.box[k[0]]; G.$$('.sel', p.body).forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); F.snd(o ? 'boing' : 'huh'); F.bump(b, 1.1); c.innerHTML = o ? '<p class="mkMean"><b>' + k[1] + '</b>' + k[3] + '</p>' + o.q.map(function (x) { return '<p class="mkMet"><small>' + G.dayName(x[0]) + '</small>' + x[1].replace(new RegExp(k[2].source, 'g'), '<mark>$&</mark>') + '</p>'; }).join('') : '<p class="mkMean"><b>？</b>' + k[8] + '會看到它。</p>'; if (o) G.speak(k[1].replace('…', '')); }; });
    var f = G.$('.here', p.body) || G.$('[data-k]:not(.off)', p.body) || G.$('[data-k]', p.body); f.click(); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); });
  };
  G.on('roster', function (x) { if (x.page !== 'team' || !x.book || !Object.keys(box.box).length) return; var c = G.$('.capcard', x.book), b = el('<button type="button" class="mkBox big" aria-label="關鍵詞寶盒">' + chest(false) + '<b></b></button>'); if (c) { c.appendChild(b); b.onclick = function () { M.open(); }; cnt(); } });

  /* ---------- 批改：答對，畫過的字連成閃電，彈珠一起打頭目 ---------- */
  var OUCH = ['好刺眼！', '被你看穿了！', '不要看題目啦！', '重點都被你抓到……'], hits = 0;
  function runs(m) { var l = [], c = null; m.tk.forEach(function (x, i) { if (!m.on[i]) { c = null; return; } var r = x.e.getBoundingClientRect(), y = r.top + r.height / 2; if (c && Math.abs(c.y - y) < 12) c.r = r.right; else l.push(c = { l: r.left, r: r.right, y: y }); }); return l; }
  function bolt(p) { var o = 'M' + p[0][0].toFixed(0) + ' ' + p[0][1].toFixed(0), i, k; for (i = 1; i < p.length; i++) { var a = p[i - 1], b = p[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(2, Math.min(9, Math.round(d / 34))); for (k = 1; k < n; k++) { var j = (k % 2 ? 1 : -1) * Math.min(13, d * 0.12) * (0.6 + (k * 7 % 5) / 6); o += 'L' + (a[0] + (b[0] - a[0]) * k / n - (b[1] - a[1]) / d * j).toFixed(0) + ' ' + (a[1] + (b[1] - a[1]) * k / n + (b[0] - a[0]) / d * j).toFixed(0); } o += 'L' + b[0].toFixed(0) + ' ' + b[1].toFixed(0); } return o; }
  // 閃電從最下面一行往上，彎來彎去走到頭目
  function useful(m) { var t = M.tree(m.q.it), l = []; (function leaf(n) { if (!n) return; if (n.op) { leaf(n.a); leaf(n.b); } else l.push(n.v); })(t); return !m.dry && (askOn(m) || m.kw.some(function (w) { return whole(m, w); }) || m.tk.some(function (x) { return x.num && m.on[x.i] && (!t || near(l, +x.t)); })); }
  G.on('won', async function (x) {
    var m = x.q.mk; if (!m || !G.sh || G.cur.hop || !useful(m)) return; var fast = G.cur.fast, k = fast ? 0.5 : 1, R = runs(m).filter(function (r) { return r.y > 60 && r.y < innerHeight; }); if (!R.length) return; G.$$('.combo').forEach(function (c) { c.style.visibility = 'hidden'; });
    var b = el('<div class="mkBoss"><i>' + Mon.svg(G.boss(G.today), 'smirk', { crown: true }) + '</i></div>'); D.body.appendChild(b); F.snd('wake'); m.el.classList.add('lit'); G.anim(b, [{ transform: 'translateY(-150px)' }, { transform: 'translateY(8px)' }, { transform: 'none' }], { duration: 260 * k }); await F.wait(F.calm ? 80 : 300 * k); if (!b.isConnected || !m.el.isConnected) { b.remove(); return; }
    var t = F.at(b), pts = []; var ln = []; R.forEach(function (r) { var z = ln[ln.length - 1]; if (z && Math.abs(z[0].y - r.y) < 12) z.push(r); else ln.push([r]); }); ln.map(function (z, i) { return i % 2 ? z.slice().reverse().map(function (r) { return [[r.r, r.y], [r.l, r.y]]; }) : z.map(function (r) { return [[r.l, r.y], [r.r, r.y]]; }); }).reverse().forEach(function (z) { z.forEach(function (x) { pts.push(x[0], x[1]); }); }); pts.push(t); var d = bolt(pts), v = el('<svg class="mkBolt" viewBox="0 0 ' + innerWidth + ' ' + innerHeight + '" aria-hidden="true"><path d="' + d + '" class="g" pathLength="100"/><path d="' + d + '" class="c" pathLength="100"/></svg>'); D.body.appendChild(v); F.snd('big'); await F.wait(F.calm ? 160 : 240 * k);
    b.classList.add('zap'); Mon.mood(b, 'hit'); F.shake(b, 14); F.burst(t[0], t[1], { n: 16, colors: ['#fff36b', '#fff', '#ffb300'], spread: 130 }); var bs = G.$$('.mkMb', m.tray); if (!F.calm) bs.forEach(function (e, i) { setTimeout(function () { if (!e.isConnected || !b.isConnected) return; var c = el('<div class="mkMb fly" style="' + e.getAttribute('style') + '">' + e.innerHTML + '</div>'); F.fly(c, e, t, { ms: 260, arc: 40, scale: 1.15, spin: 540 }).then(function () { if (!b.isConnected) return; F.snd('hit'); F.shake(b, 9); F.burst(t[0], t[1], { n: 6, colors: [COL[i % 8], '#fff'], spread: 80 }); }); }, i * 95 * k); });
    var s = el('<span>' + OUCH[hits++ % OUCH.length] + '</span>'); b.appendChild(s); await F.wait(F.calm ? 400 : (420 + bs.length * 95 + 260) * k); v.remove(); m.el.classList.remove('lit'); G.$$('.combo').forEach(function (c) { c.style.visibility = ''; }); await G.anim(b, [{ transform: 'none' }, { transform: 'translate(60px,-190px) rotate(40deg)' }], { duration: 260 * k, easing: 'ease-in' }); b.remove();
  });
  G.on('grade', function () { box.draft = null; });

  /* ---------- 訂正：用自己畫的說明 ---------- */
  var WD = { '+': '加起來', '-': '拿來減', '×': '乘起來', '÷': '拿來除' };
  function flip(t, as) { // 最後一步用錯運算：剛好只有一種說得通才說
    if (!t.op) return ''; var a = val(t.a), b = val(t.b), hit = ''; '+-×÷'.split('').forEach(function (o) { if (o === t.op || !b) return; var v = rnd(o === '+' ? a + b : o === '-' ? Math.abs(a - b) : o === '×' ? a * b : a / b); if (v === as) hit += o; }); return hit.length === 1 ? hit : '';
  }
  M.tell = function (q, res) {
    var m = q.mk, it = q.it, t = able(it) && M.tree(it), out = []; if (!t || !m) return out; m.miss = []; var as = res.boxes[0] && res.boxes[0].v === 'other' ? +res.boxes[0].as : NaN, need = [], qs = m.ask ? text(m.tk, m.ask[0], m.ask[1] - 1) : '';
    var w = /還剩|剩下|找回|相差|一共|合起來/.exec(qs), dg = !isNaN(as) && it.dg && it.dg([as]), f = !isNaN(as) && as !== it.expr.ans && !dg && !near(nums(it), as) ? flip(t, as) : '', two = t.a.op || t.b.op;
    if (f && qs) out.push('題目問「<b>' + (w ? w[0] : qs) + '</b>」，' + (two ? '你最後一步<b>用' + WD[f][0].replace('拿', f === '-' ? '減' : '除') + '的</b>。' : '你算成把它們<b>' + WD[f] + '</b>了。'));
    (function leaf(n) { if (n.op) { leaf(n.a); leaf(n.b); } else need.push(n.v); })(t); if (m.dry) return out; var got = m.tk.filter(function (x) { return x.num && m.on[x.i]; }), miss = m.tk.filter(function (x) { return x.num && near(need, +x.t) && !m.on[x.i] && !got.some(function (g) { return +g.t === +x.t; }); }), seen = {}; miss = miss.filter(function (x) { if (seen[x.t]) return false; seen[x.t] = 1; return m.tk.filter(function (z) { return z.num && z.t === x.t; }).length === 1; }); miss = got.length && !res.x.ok ? miss : []; m.miss = miss;
    function chip(x) { return '<i class="mkN" style="--c:' + COL[x.c % COL.length] + '">' + x.t + '</i>'; }
    if (got.length && miss.length && !res.x.ok) out.push('你畫了 ' + got.slice(0, 4).map(chip).join('和') + '，題目還有' + (miss.length > 1 ? ' ' : '一個 ') + miss.slice(0, 3).map(chip).join('和') + ' 沒畫到。');
    if (!f && !got.length && Object.keys(m.on).length && !res.x.ok) out.push('題目裡的數字，一個都還沒畫到。'); return out;
  };
  /* 訂正板上的題目：自己畫的螢光照樣在，用得到的數字塗上和長條一樣的顏色 */
  function dye(q, e) {
    if (!e) return []; var tk = cut(e), m = q.mk, t = M.tree(q.it), l = []; (function leaf(n) { if (!n) return; if (n.op) { leaf(n.a); leaf(n.b); } else l.push(n.v); })(t);
    if (m && m.tk.length === tk.length) { tk.forEach(function (x, i) { if (m.on[i]) x.e.classList.add('hl'); }); if (m.dry) e.classList.add('mkDry'); (m.miss || []).forEach(function (x) { tk[x.i].e.classList.add('miss'); }); ends({ tk: tk, on: m.on }); }
    tk.forEach(function (x) { if (!x.num || !near(l, +x.t)) return; x.e.classList.add('mkC'); x.e.style.setProperty('--c', COL[x.c % COL.length]); }); return tk;
  }
  /* 算式不對：線段圖一拍一拍畫。st.step＝只列了一步；again＝又錯了一次（解說已經打開，圖一次全部畫好） */
  function show(q, res, body, again) {
    var it = q.it, yes = G.$('.yes', body), go = yes.onclick, end = yes.textContent, why = G.$('.why', body), tip = G.$('.tip:not(.big)', body), big = G.$('.tip.big', body), one = !again && res.x.v === 'step' ? M.from(it, res.x.as) : null, l = one ? one.mine.concat(one.rest) : M.steps(it), my = one ? one.mine.length : 0, i = 0;
    if (!again && res.x.v !== 'step') { var say = M.tell(q, res); if (!say.length && l && res.v !== 'blank') say = ['先看圖，再想一次算式要怎麼列。']; say.forEach(function (t) { why.insertAdjacentHTML('afterend', '<p class="why mkWhy">' + t + '</p>'); }); } var tk = dye(q, G.$('.qx .txt', body)); if (!l) return; if (tip) tip.style.display = 'none';
    var col = colOf(tk), W = innerWidth < 600 ? 336 : 620, mx = l.map(M.max), top = Math.max.apply(null, mx), same = Math.min.apply(null, mx.map(function (v, k) { return Math.min(v, l[k].k === 'times' ? l[k].u.v * 2 : v); })) > top * 0.3, bx = el('<div class="mkFig' + (again ? ' still' : '') + '"></div>'); (big || yes.parentNode).insertAdjacentElement('beforebegin', bx);
    function add(s, k) { var hd = my ? k < my ? '這一步你列對了！' : k === my ? '還要再做什麼？' : '' : l.length > 1 ? '第 ' + (k + 1) + ' 步' : ''; bx.insertAdjacentHTML('beforeend', '<div class="mkStep">' + (hd ? '<p class="mkHd' + (k < my ? ' ok' : '') + '">' + hd + '</p>' : '') + '<p class="mkCap">' + M.say(s, col).map(function (t, n) { return '<span style="--i:' + n + '">' + t + '</span>'; }).join('') + '</p>' + M.draw(s, col, W, same ? top : 0) + '</div>'); }
    if (again) { l.forEach(add); return; }
    function next() { var last = i === l.length - 1; [].forEach.call(bx.children, function (z) { z.classList.add('old'); }); add(l[i], i); i++; F.snd('page'); reach(yes, i < 2); yes.textContent = last ? '看懂了，蓋起來自己寫' : '下一步'; yes.onclick = last ? go : next; }
    body.classList.add('mkFx'); next();
  }
  /* 按鈕要看得到；第一段圖如果要捲很多才看得到按鈕，就先不捲，讓他從題目看起 */
  function reach(yes, first) { setTimeout(function () { var p = yes.closest('.pn'); if (!p) return; var over = yes.getBoundingClientRect().bottom + 14 - Math.min(innerHeight, p.getBoundingClientRect().bottom); if (over > 0 && !(first && over > 150)) p.scrollBy({ top: over, behavior: F.calm ? 'auto' : 'smooth' }); }, 40); }

  /* 算式對，只是算錯：一步一步算，哪一步錯就用直式救哪一步 */
  function fmt(n) { return n.op ? String(val(n)) : n.s; }
  function two(n) { return fmt(n.a) + ' ' + OP[n.op] + ' ' + fmt(n.b); }
  function str(n, cur) { // 算到哪裡了：算好的換成數字，現在要算的那一小段畫起來
    if (!n.op || n.done) return fmt(n); function w(c, r) { var h = str(c, cur), p = c.op && !c.done && (!plus(n) && plus(c) || r && (n.op === '-' && plus(c) || n.op === '÷')); return p ? '（' + h + '）' : h; }
    var h = w(n.a) + ' ' + OP[n.op] + ' ' + w(n.b, true); return n === cur ? '<u>' + h + '</u>' : h;
  }
  function synth(n, want) { if (!V || !V.play || n.op === '÷' && val(n) % 1) return null; var x = { type: 'num', q: fmt(n.a) + OP[n.op] + fmt(n.b) + '＝？', boxes: [{ want: String(want) }].concat(n.op === '÷' ? [{ want: '0' }] : []) }; return V.parse(x) ? x : null; } // 直式救援看得懂的樣子
  /* 按「再算一次」會不會直接接直式（只重算錯的那幾位）：dragon.js 用這個決定能不能說「把掉下來的接回去」 */
  M.digit = function (q, res) { var r = res || q.res, t = r && r.x && r.x.ok && r.boxes[0].v === 'other' && able(q.it) && own(q.it, r.x.as); return !!(t && t.op && !t.a.op && !t.b.op && synth(t, q.it.boxes[0].want)); };
  function own(it, as) { // 照他自己列的算法；看不懂就照題庫的
    var t = mine(it, as), T = nums(it), ok = !!(t && t.op) && Math.abs(val(t) - it.expr.ans) < 1e-6; if (ok) (function leaf(n) { if (n.op) { leaf(n.a); leaf(n.b); } else if (!near(T, n.v) && n.v > 4 && n.v !== 90 && n.v !== 180) ok = false; })(t); return ok ? t : M.tree(it) || parse(it.expr.show.split('＝')[0]);
  }
  function calc(q, x, as, body, st) {
    var it = q.it, t = own(it, x && x.as), l = [], yes = G.$('.yes', body), back = yes.onclick, why = G.$('.why', body), qx = G.$('.qx', body), k = 0, slip = false, bx = null; if (!t || !t.op) return false; (function go(n) { if (n.op) { go(n.a); go(n.b); l.push(n); } })(t); var fin = l[l.length - 1];
    if (l.length === 1 && !synth(fin, it.boxes[0].want) || !l.every(function (n) { return val(n) > 0; })) return false; G.$$('.tip', body).forEach(function (e) { e.style.display = 'none'; }); /* 解說裡有答案，先收起來 */ if (st.ok) l.slice(0, -1).forEach(function (n) { n.done = true; k++; }); dye(q, G.$('.qx .txt', body));
    function line(n) { if (bx) bx.remove(); G.$$('.vtBox', body).forEach(function (e) { e.remove(); }); bx = el('<div class="mkCalc"><p class="mkEx">' + str(t, n) + '</p></div>'); why.insertAdjacentElement('afterend', bx); }
    function last() { // 最後一步：拿他寫的答案一位一位對
      st.ok = true; st.left = l.length > 1 ? str(t, null) : ''; var v = synth(fin, it.boxes[0].want); if (slip || !v) { back(); return; } line(fin); if (!V.play(body, v, { boxes: [{ v: as ? 'other' : 'blank', as: as || '' }] }, back)) back();
    }
    function ask() {
      if (k >= l.length - 1) return last(); var n = l[k], want = fmt(n), tries = 0, p, msg; line(n); qx.style.display = yes.style.display = ''; yes.textContent = '寫好了';
      bx.insertAdjacentHTML('beforeend', '<div class="mkRow"><p>' + (k ? '再算 ' : '先算 ') + '<b>' + two(n) + '</b> ＝</p><div class="box big num mkIn"></div></div><p class="msg" aria-live="polite"></p>'); qx.insertAdjacentElement('afterend', bx); msg = G.$('.msg', bx); reach(yes, true);
      p = Pad.make(G.$('.mkIn', bx), { want: want, k: 'num', big: true, idle: 800, label: '這一步算出來是多少', onStroke: function () { F.snd('write'); msg.textContent = ''; }, onIdle: function () { if (!p.locked && p.check(want, {}).v === 'ok') good(); } });
      function good() { p.lock(true); p.setInk('#2563c9'); F.snd('coin'); n.done = true; k++; setTimeout(function () { if (body.isConnected && bx.isConnected) ask(); }, F.calm ? 150 : 520); }
      yes.onclick = function () {
        if (p.locked) return; if (p.empty()) { msg.textContent = '先把這一步算出來。'; return; } var r = p.check(want, {}); if (r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries) { good(); return; } tries++; F.snd('bad');
        if (r.v !== 'other') { msg.textContent = '看不太清楚，再寫一次。'; p.clear(); return; } var v = synth(n, want); slip = true; // 找到了，是這一步算錯
        if (v) { line(n); if (V.play(body, v, { boxes: [{ v: 'other', as: r.as }] }, function () { n.done = true; k++; why.innerHTML = '這一步補好了！'; ask(); })) return; ask(); return; } if (tries > 1) msg.innerHTML = two(n) + ' ＝ <b>' + want + '</b>，寫下來再往下算。'; else msg.textContent = '再算一次看看。'; p.clear();
      };
    }
    body.classList.add('mkFx'); ask(); return true;
  }
  /* 接到訂正（Sheet.fix 的應用題）：看錯在哪裡那一步換成上面兩種 */
  var fix = S.fix; S.fix = function (q, res, o) {
    if (!able(q.it) || (res || q.res || {}).copy /* 只是抄錯，不用重算 */) return fix.call(S, q, res, o); var r = res || q.res, o2 = Object.assign({}, o || {}), old = o2.onStep, miss = o2.onMiss, n = 0, was = null, st = {}; if (!r || !r.x) return fix.call(S, q, res, o);
    o2.onMiss = function (x) { was = x; return miss ? miss.apply(null, arguments) : null; };
    o2.onStep = function (k, body) {
      if (old) old.apply(null, arguments); if (k !== 'look') { dye(q, G.$('.pr.txt', body)); if (st.left && k === 'again' && G.$('.work', body)) G.$('.work', body).insertAdjacentHTML('beforebegin', '<p class="mkEx mkLeft">算到這裡：' + st.left + '</p>'); st.left = ''; return; }
      n++; var w = (G.$('.why', body) || {}).textContent || '', slip = n < 2 ? r.x.ok && r.boxes[0].v !== 'ok' : /算的時候算錯/.test(w), form = n < 2 ? !r.x.ok : /算式不太對|沒有看到算式/.test(w), as = n < 2 ? r.boxes[0].v === 'other' ? r.boxes[0].as : '' : was && was.v === 'other' ? was.as : '';
      if (slip && calc(q, n < 2 ? r.x : null, as, body, st)) return; if (form) show(q, r, body, n > 1); else dye(q, G.$('.qx .txt', body));
    }; return fix.call(S, q, res, o2);
  };
})(window);
