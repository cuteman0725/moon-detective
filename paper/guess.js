/* =====================================================================
   先射一箭（外掛，只有數學考卷，一張只有一題；大考卷兩題）：先憑感覺把箭射到數線上「大概在這裡」，再認真算。
     挑哪一題：第一大題的第 1 題算得出數線就用它，不然找第一題應用題（U.pick）。
   寫的時候  題目旁邊有一條數線。手指按住 → 左右對準、往下拉弓 → 放開（只點一下也可以），可以重射。不射也能寫。不說準不準
             寫了直式，箭尾會裝上火箭燃料（有寫才有，不看對錯）
   幫自己抓錯  停筆以後，自己寫的答案和自己射的箭差很多（例如少一個 0）→ 箭搖一搖、數線上畫出兩個位置、隊長小聲問要不要再看一次。
             只拿孩子自己的兩個答案比，和正確答案無關；差不多就說「和你猜的差不多」（不等於對）。看不清楚的字不說
   批改      正確答案變成靶心落在數線上：正中紅心（差 4.5 步以內，數線全長是 100 步）、很近（11）、差一點（22，而且不能差超過一倍）。除法射對幾位數就是正中紅心
             很近以上又算對 → 箭變成火箭把字怪射穿（Moves 的 'rocket'）；很近以上可是算錯 → 告訴他感覺是對的
   收尾      一行小小的神射手：這一箭準不準、好箭再幾枝換弓（3、10、25、50 枝）。不算平均、不和上次比

     Guess.spec(it) → null 或 { top, ticks:[[位置 0～1, 字]], zones, pos(數) → 0～1, val(位置) → 差不多的數, say(數), ans }
       ＋－×  數線只看題目裡的數字（a、b 進位以後能到多大），所以看數線猜不出答案
       ÷      分成「幾、幾十、幾百」三段（或「幾十、幾百、幾千」），每一段一樣寬：先想商是幾位數
       四則和應用題  從幾種好讀的長度挑一種（用題目算的，每次都一樣，不抽籤）
       不出現的：選擇題、角度、看圖表讀數字、換單位、答案不到 15 的整數、兩個答案以上（除法的商和餘數除外）
     Guess.far(spec, 箭, 寫的數) → true  差很多
   存在 paperV1 的 guess = { hit 很近以上的箭一共幾枝, n 一共射了幾枝, caught 自己抓到錯幾次, log: [[哪天, 幾枝, 平均離靶心幾步, 紅心幾枝]] 最多 30 筆,
                             cur: { k 這張考卷的種子, s: { 第幾題: [位置, 有沒有燃料] } } 寫到一半用的 }
   ===================================================================== */
(function (root) {
  'use strict';
  var G = root.Game, F = root.FX, P = root.Paper, U = root.Guess = {}, D = G.store.guess = G.store.guess || { hit: 0, n: 0, caught: 0, log: [] }, INK = '#2a1b3d';
  var BOW = [{ n: '木弓', at: 0, c: '#b9824a', d: '#8a5a2c' }, { n: '竹弓', at: 3, c: '#7fc65a', d: '#3f8a35' }, { n: '鐵弓', at: 10, c: '#a9bdd1', d: '#5b7088' }, { n: '火鳥弓', at: 25, c: '#ff7a4d', d: '#d92b2b' }, { n: '星光弓', at: 50, c: '#ffd23e', d: '#7a5cff' }];
  function lv(n) { return BOW.filter(function (b) { return b.at <= n; }).length - 1; }

  /* ---------- 數線 ---------- */
  function say(v) { // 國字的念法：42000 → 4萬2千
    v = +(+v).toFixed(2); if (v < 10000) return v >= 1000 && v % 1000 === 0 ? v / 1000 + '千' : String(v); var w = Math.floor(v / 10000), r = Math.round(v % 10000); return w + '萬' + (r ? r % 1000 ? r : r / 1000 + '千' : '');
  }
  U.say = say;
  var M = [1, 2, 3, 4, 5, 6, 8, 10], CUT = { 1: 5, 2: 4, 3: 3, 4: 4, 5: 5, 6: 3, 8: 4, 10: 5 };
  function ten(v) { return Math.pow(10, Math.floor(Math.log10(v) + 1e-9)); }
  function up(v) { var t = ten(v); return Math.ceil(v / t - 1e-9) * t; } // 進位到只剩一個數字：403258 → 50 萬
  function nice(v) { var t = ten(v), k = M.filter(function (m) { return m * t >= v - 1e-9; })[0]; return +(k * t).toFixed(4); }
  function line(top) {
    var t = ten(top), m = Math.round(top / t), n = CUT[m] || 5, i, o = { top: top, ticks: [] }, st = top / ({ 1: 20, 2: 20, 3: 30, 4: 40, 5: 25, 6: 30, 8: 40 }[m] || 20); for (i = 0; i <= n; i++) o.ticks.push([i / n, say(top * i / n)]);
    o.pos = function (v) { return v / top; }; o.val = function (p) { return Math.round(p * top / st) * st; }; return o;
  }
  function zones(hi) { // 除法：每一段多一位數
    var o = { zones: ['幾', '幾十', '幾百', '幾千'].slice(hi - 3, hi), ticks: [] }, lo = hi - 2, i; for (i = 0; i <= 3; i++) o.ticks.push([i / 3, lo + i === 1 ? '0' : say(Math.pow(10, lo + i - 1))]); function edge(k) { return lo + k === 1 ? 0 : Math.pow(10, lo + k - 1); }
    o.pos = function (v) { for (var k = 0; k < 2 && v >= edge(k + 1); k++); return (k + (v - edge(k)) / (edge(k + 1) - edge(k))) / 3; };
    o.val = function (p) { var k = Math.min(2, Math.floor(p * 3)), v = edge(k) + (p * 3 - k) * (edge(k + 1) - edge(k)), s = Math.pow(10, lo + k - 1) / (lo + k > 1 ? 2 : 1); return Math.max(1, Math.round(v / s) * s); }; return o;
  }
  U.spec = function (it) {
    if (!it || it.type !== 'num' || !it.boxes.length || /class="fq"/.test(it.q || '')) return null; var w = it.boxes[0].want, a = +w, V = root.Vert && Vert.parse(it), o, dec = /\./.test(P.plain(it.q)), q = P.plain(it.q).replace(/\s/g, ''); if (!(a > 0)) return null;
    if (V && V.op === '÷') { if (a < 10 || V.a.length < 3) return null; o = zones(Math.max(3, V.a.length - V.b.length + 1)); }
    else {
      if (it.boxes.filter(function (b) { return !b.isUnit; }).length > 1 || !dec && a < 15 || it.unit === '度' || it.u === 'ma10' || !(it.expr || it.calc && /＝？萬?$/.test(q))) return null;
      if (V) o = line(nice(V.op === '＋' ? up(+V.a) + up(+V.b) : V.op === '－' ? +V.a : up(+V.a) * up(+V.b)));
      else { var l = [], t = ten(a) / 10, h = 0, i; [t, t * 10, t * 100].forEach(function (z) { M.slice(0, 7).forEach(function (m) { var r = a / (m * z); if (r > 0.17 && r < 0.88) l.push(m * z); }); }); for (i = 0; i < q.length; i++) h = (h * 31 + q.charCodeAt(i)) % 9973; o = line(+l[h % l.length].toFixed(4)); }
      if (o.pos(a) < 0.05 || o.pos(a) > 1) return null;
    }
    o.ans = a; return o;
  };
  function times(a, b) { var r = Math.max(a, 0.001) / Math.max(b, 0.001); return r < 1 ? 1 / r : r; }
  U.far = function (o, p, v) { var x = o.val(p), r = Math.max(x, 0.001) / Math.max(v, 0.001), d = Math.abs(o.pos(v) - p); if (r < 1) r = 1 / r; return o.zones ? r >= 4 && d > 0.1 : d > 0.16 || r >= 4 && d > 0.07; };

  /* ---------- 畫 ---------- */
  function bow(n, pull, o) {
    var b = BOW[n], y = 10 + (pull || 0); o = o || {}; function st(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    var d = n < 3 ? 'M-40 12Q-34 -8 -14 -8Q0 -4 14 -8Q34 -8 40 12' : 'M-44 4Q-42 14 -36 10Q-34 -12 -14 -9Q0 -3 14 -9Q34 -12 36 10Q42 14 44 4', e = n < 3 ? 40 : 36, k = '';
    if (n === 1) k = [-26, 26].map(function (x) { return st('M' + (x - 3) + ' -8L' + (x + 3) + ' 1', b.d, 3); }).join(''); if (n === 2) k = [-24, 24].map(function (x) { return '<circle cx="' + x + '" cy="-5" r="4" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>'; }).join('');
    if (n === 3) k = [-1, 1].map(function (s) { return '<path d="M' + s * 20 + ' -9L' + s * 30 + ' -22L' + s * 32 + ' -8L' + s * 44 + ' -12L' + s * 37 + ' 2Z" fill="#ffd23e" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>'; }).join(''); if (n === 4) k = [[-26, -8], [26, -8]].map(function (c) { return star(c[0], c[1], 9, b.d); }).join('');
    return '<svg class="gzBow" viewBox="-50 -26 100 86" aria-hidden="true">' + st('M' + -e + ' 11L0 ' + y + 'L' + e + ' 11', '#6b6557', 2) + (o.arrow === false ? '' : '<g transform="translate(0 ' + (y - 44) + ')">' + arrow(o.fuel) + '</g>') + st(d, INK, 13) + st(d, b.c, 7) + k + '<path d="M-7 -7Q0 -3 7 -7" stroke="' + b.d + '" stroke-width="8" fill="none" stroke-linecap="round"/></svg>';
  }
  function star(x, y, r, c) { var s = ''; for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; s += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return '<path d="' + s + 'Z" fill="' + c + '" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>'; }
  /* 箭：箭尖在 (0, 0)，往下 44。fuel＝有寫直式，尾巴綁一節火箭 */
  function arrow(fuel) { return '<path d="M0 6V40" stroke="' + INK + '" stroke-width="6"/><path d="M0 6V40" stroke="#e9b872" stroke-width="2.6"/><path d="M0 28L-8 34V44L0 38L8 44V34Z" fill="#ff5a4d" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' + (fuel ? '<path d="M-5 17Q0 12 5 17V32H-5Z" fill="#fff" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M-5 24H5" stroke="#e8372c" stroke-width="3.4"/>' : '') + '<path d="M0 -2L-7 12L0 9L7 12Z" fill="#dfe7f2" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>'; }
  function stuck(fuel) { return '<svg viewBox="-12 -4 24 52" aria-hidden="true">' + arrow(fuel) + '</svg>'; }
  function rocket(fuel) { return '<svg viewBox="-24 -8 48 ' + (fuel ? 104 : 80) + '" style="display:block;width:100%;overflow:visible" aria-hidden="true"><g class="gzF"><path d="M-9 50Q-14 66 0 ' + (fuel ? 94 : 72) + 'Q14 66 9 50Z" fill="#ff7a2e" stroke="' + INK + '" stroke-width="3"/><path d="M-4 52Q-6 62 0 ' + (fuel ? 78 : 63) + 'Q6 62 4 52Z" fill="#ffe14d"/></g><path d="M-10 32L-22 48V56L-8 50M10 32L22 48V56L8 50" fill="#ff5a4d" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/><path d="M0 -6Q15 10 11 50H-11Q-15 10 0 -6Z" fill="#fff" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/><path d="M0 -6Q8 2 10.4 13H-10.4Q-8 2 0 -6Z" fill="#ff5a4d" stroke="' + INK + '" stroke-width="3"/><circle cx="0" cy="25" r="5.4" fill="#8fdcfa" stroke="' + INK + '" stroke-width="3"/></svg>'; }
  function eye(h) { return '<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="18" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle r="12.6" fill="#ff5a4d"/><circle r="8" fill="#fff"/><circle r="4.2" fill="#ff5a4d"/></svg>' + (h || ''); }

  function mount(q, o, first) {
    var z = q.gz = { o: o, p: null, fuel: false, d: null }, e = z.el = G.el('<div class="gz' + (o.zones ? ' zo' : '') + '" role="slider" tabindex="0" aria-label="先猜答案大概在哪裡" aria-valuemin="0" aria-valuemax="100"><div class="gzI"><div class="gzL">' + (o.zones || []).map(function (n, i) { return '<b style="left:' + i * 33.333 + '%">' + n + '</b>'; }).join('') + '</div>'
      + o.ticks.map(function (t) { return '<u style="left:' + t[0] * 100 + '%"></u><em style="left:' + t[0] * 100 + '%">' + t[1] + '</em>'; }).join('') + (o.zones ? '' : o.ticks.slice(1).map(function (t, i) { return '<u class="s" style="left:' + (t[0] + o.ticks[i][0]) * 50 + '%"></u>'; }).join('')) + '<i class="gzW">' + bow(lv(D.hit), 0) + '</i><span class="gzH">' + (first ? '先猜大概在哪裡，射一箭！' : '先猜，射一箭') + '</span></div></div>');
    q.el.classList.add('gq'); if (!q.it.word) q.el.classList.add('gq2'); G.$('.txt', q.el).insertAdjacentElement('afterend', e); if (first && !D.n) e.classList.add('demo'); z.in = G.$('.gzI', e); z.w = G.$('.gzW', e); pull(q, e); setTimeout(function () { fit(q); }, 80); if (document.fonts) document.fonts.ready.then(function () { fit(q); });
  }
  /* 數線放在算式右邊；放不下（算式太長、平板轉成直的）就換到下一行。數線上的字會疊在一起就少印幾個，頭尾一定留著 */
  function fit(q) {
    var z = q.gz, e = z && z.el, l, last, c, n, R = -1e9; if (!e || !e.isConnected || !e.offsetWidth) return;
    function rows() { var r = document.createRange(), a = []; r.selectNodeContents(G.$('.txt', q.el)); [].forEach.call(r.getClientRects(), function (b) { var y = b.top + b.height / 2; if (b.width && !a.some(function (v) { return Math.abs(v - y) < b.height * 0.6; })) a.push(y); }); return a.length; } // 算式排成幾行
    if (!q.it.word) { c = q.el.classList; c.toggle('gq2', false); n = rows(); c.toggle('gq2', true); c.toggle('gq2', rows() <= n && e.getBoundingClientRect().right <= q.el.getBoundingClientRect().right + 2); } /* 算式被擠成好幾行也算放不下 */
    l = G.$$('.gzI > em', e); if (!l.length) return; l.forEach(function (m) { m.style.visibility = ''; }); last = l[l.length - 1].getBoundingClientRect();
    l.forEach(function (m, i) { var b = m.getBoundingClientRect(); if (i && i < l.length - 1 && (b.left < R + 6 || b.right > last.left - 6)) m.style.visibility = 'hidden'; else R = b.right; });
  }
  var rz; root.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (G.sh && G.sh.q) G.sh.q.forEach(fit); }, 180); });
  function gap(z, e, l) { // 說明放在最寬的空位，不要被箭和靶擋到
    var W = z.in.clientWidth, m = [-46].concat(l.map(function (p) { return p * W; }).sort(function (a, b) { return a - b; }), W + 46), k = 0, i; for (i = 1; i < m.length - 1; i++) if (m[i + 1] - m[i] > m[k + 1] - m[k] + 1) k = i;
    e.style.left = m[k] + 22 + 'px'; e.style.right = 'auto'; e.style.width = m[k + 1] - m[k] - 44 + 'px'; e.style.textAlign = !k ? 'right' : k === m.length - 2 ? 'left' : 'center';
  }
  function put(q, land) { // 箭插在數線上
    var z = q.gz, a = G.$('.gzA', z.in); if (a) a.remove(); if (z.p === null) return; a = G.el('<i class="gzA" style="left:' + z.p * 100 + '%">' + stuck(z.fuel) + '</i>'); z.in.appendChild(a); z.el.classList.add('hasA'); z.el.classList.toggle('gzl', z.p > 0.5); G.$('.gzH', z.el).innerHTML = '<b>大概 ' + say(z.o.val(z.p)) + '</b><small>點一下可以重射</small>'; gap(z, G.$('.gzH', z.el), [z.p]); z.w.style.left = ''; z.w.innerHTML = bow(lv(D.hit), 0, { arrow: false }); z.el.setAttribute('aria-valuenow', Math.round(z.p * 100));
    if (land) { z.t = 1; G.anim(a, [{ transform: 'translateX(-50%) rotate(0)' }, { transform: 'translateX(-50%) rotate(13deg)' }, { transform: 'translateX(-50%) rotate(-10deg)' }, { transform: 'translateX(-50%) rotate(6deg)' }, { transform: 'translateX(-50%) rotate(-3deg)' }, { transform: 'translateX(-50%)' }], { duration: 420 }); } return a;
  }
  function pull(q, e) {
    var z = q.gz, id = null, y0 = 0, x = 0, dy = 0, busy = false;
    function at(ev) { var r = z.in.getBoundingClientRect(); x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); dy = ev.clientY - y0; }
    function show() { var n = Math.max(9, Math.min(30, dy + 9)); z.w.style.left = x * 100 + '%'; z.w.innerHTML = bow(lv(D.hit), n, { fuel: z.fuel }); z.aim.style.left = x * 100 + '%'; z.aim.firstChild.textContent = say(z.o.val(x)); }
    function off() { id = null; e.classList.remove('aim'); if (z.aim) z.aim.remove(); z.aim = null; }
    e.addEventListener('pointerdown', function (ev) {
      if (id !== null || busy || G.sh.locked || G.phase !== 'write') return; ev.preventDefault(); id = ev.pointerId; try { e.setPointerCapture(id); } catch (er) {} y0 = ev.clientY; at(ev); calm(q); e.classList.remove('demo'); e.classList.add('aim'); z.aim = G.el('<i class="gzP"><b></b></i>'); z.in.appendChild(z.aim); F.snd('squeak'); show();
    });
    e.addEventListener('pointermove', function (ev) { if (ev.pointerId !== id) return; at(ev); show(); });
    e.addEventListener('pointercancel', function (ev) { if (ev.pointerId === id) { off(); put(q); if (z.p === null) reset(); } });
    e.addEventListener('pointerup', function (ev) { if (ev.pointerId !== id) return; at(ev); var up = dy < -110; /* 手往上飄一點也照樣射出去 */ off(); if (up) { F.snd('boing'); if (z.p === null) reset(); else put(q); return; } fire(x); });
    e.addEventListener('keydown', function (ev) { var k = { ArrowLeft: -0.02, ArrowRight: 0.02 }[ev.key]; if (!k || G.sh.locked) return; ev.preventDefault(); z.p = Math.max(0, Math.min(1, (z.p === null ? 0.5 : z.p) + k)); keep(q); put(q); });
    function reset() { z.w.style.left = ''; z.w.innerHTML = bow(lv(D.hit), 0); }
    async function fire(p) {
      busy = true; z.w.innerHTML = bow(lv(D.hit), 30, { fuel: z.fuel }); await F.wait(F.calm ? 0 : 70); F.snd('swish'); z.w.innerHTML = bow(lv(D.hit), -3, { arrow: false }); z.p = p; keep(q); var a = put(q); z.w.style.left = p * 100 + '%';
      await G.anim(a, [{ transform: 'translate(-50%,52px) scale(1.1,1.35)' }, { transform: 'translate(-50%,-9px) scale(1,1.12)', offset: 0.8 }, { transform: 'translate(-50%,0)' }], { duration: 150, easing: 'ease-in' }); busy = false; if (!e.isConnected) return; F.snd('knock'); put(q, true); G.anim(G.$('.gzL', e), [{ transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(2px)' }, { transform: 'none' }], { duration: 200 }); var c = F.at(z.in), r = z.in.getBoundingClientRect(); F.burst(r.left + r.width * p, r.top + 30, { n: 6, colors: ['#ffd23e', '#e9b872', '#fff'], spread: 44 }); later(q);
    }
  }
  function keep(q) { D.n += q.gz.p !== null && !q.gz.t ? 1 : 0; var c = G.cur; if (!D.cur || D.cur.k !== c.seed) D.cur = { k: c.seed, s: {} }; D.cur.s[q.i] = [+q.gz.p.toFixed(3), q.gz.fuel ? 1 : 0]; q.gz.t = 1; G.save(); }

  /* ---------- 幫自己抓錯：只比孩子自己的兩個答案 ---------- */
  function mine(q) { var p = q.pads[0], r; if (!p || p.empty()) return null; r = p.check(q.it.boxes[0].want, {}); return r.v === 'ok' ? +q.it.boxes[0].want : r.v === 'other' && /^\d+(\.\d+)?$/.test(r.as || '') ? +r.as : null; }
  function calm(q) { var z = q.gz; clearTimeout(z.tm); $$('.gzM,.gzG', z.in).forEach(function (x) { x.remove(); }); z.el.classList.remove('off'); hush(); }
  function hush() { $$('.gzSay', document).forEach(function (x) { x.remove(); }); }
  function $$(s, r) { return [].slice.call(r.querySelectorAll(s)); }
  function later(q) { var z = q.gz; clearTimeout(z.tm); z.tm = setTimeout(function () { if (z.el.isConnected && !G.sh.locked) look(q); }, 750); }
  function nod(q) { // 寫的和猜的差不多：箭點點頭（只說「差不多」，不說對不對）
    var z = q.gz, a = G.$('.gzA', z.in), h = G.$('.gzH small', z.el); if (h) h.textContent = '和你猜的差不多！'; F.snd('coin'); if (a) G.anim(a, [0, 9, 0, 9, 0].map(function (d) { return { transform: 'translateX(-50%) translateY(' + d / 3 + 'px) rotate(' + d + 'deg)' }; }), { duration: 420 });
  }
  function look(q) {
    var z = q.gz, v; if (z.p === null) return; v = mine(q); if (z.asked !== undefined && v !== null && v !== z.asked) z.turned = true; if (v === null || !U.far(z.o, z.p, v)) { calm(q); if (v !== null && v !== z.nod) { z.nod = v; nod(q); } return; } z.nod = null;
    calm(q); z.asked = v; z.turned = false; var a = G.$('.gzA', z.in), to = Math.max(0, Math.min(1.03, z.o.pos(v))), l = Math.min(to, z.p), w = Math.abs(to - z.p);
    z.in.appendChild(G.el('<i class="gzG" style="left:' + l * 100 + '%;width:' + w * 100 + '%"></i>')); z.in.appendChild(G.el('<i class="gzM" style="left:' + to * 100 + '%">✏️</i>')); F.snd('huh'); G.anim(a, [0, 14, -14, 12, -12, 8, -6, 0].map(function (d) { return { transform: 'translateX(-50%) rotate(' + d + 'deg)' }; }), { duration: 620 });
    var h = '<i>' + G.capSvg({ mood: 'worry' }) + '</i><span>你射在 <b>' + say(z.o.val(z.p)) + '</b>，寫的是 <b class="w">' + say(v) + '</b>。<br>要不要再看一次？</span>', zoom = q.zb && q.zb.isConnected && q.zb.closest('.pn,.pnBg'), s = G.el('<div class="gzSay" role="status">' + h + '</div>'), row = G.$('.ansRow', q.el);
    if (zoom) { var bx = (q.zb.closest('.pn') || zoom).getBoundingClientRect(); s.classList.add('fix'); s.style.bottom = Math.max(8, innerHeight - bx.top + 8) + 'px'; document.body.appendChild(s); } else { s.classList.add(q.it.boxes.length > 1 || innerWidth < 600 ? 'ov' : 'side'); row.appendChild(s); }
    function off() { s.remove(); q.el.removeEventListener('pointerdown', off, true); } s.onclick = off; setTimeout(function () { if (s.isConnected) q.el.addEventListener('pointerdown', off, true); }, 600); setTimeout(off, 7000);
  }

  U.pick = function (sh, kind) { // 每一大題的第 1 題才挑（兩欄的版面才不會空一格）；應用題挑第一題
    var l = sh.q.filter(function (q) { return U.spec(q.it); }), c = l.filter(function (q) { var p = q.el.parentNode; return !q.it.word && p && p.firstElementChild === q.el; })[0], w = l.filter(function (q) { return q.it.word; })[0]; return (kind === 'big' ? [c, w] : kind === 'word' ? [w || c] : [c || w]).filter(Boolean);
  };
  G.on('write', function (x) {
    if (x.cur.s !== 'ma') return; var sh = x.sh, o = sh.o, n = 0, old = D.cur && D.cur.k === x.cur.seed ? D.cur.s : {}, told = false; shots = []; if (x.cur.kind === 'word' && !D.n) return; /* 還沒射過箭：應用題卷已經有畫圖、螢光筆要認識，箭等下一張數學再出來 */
    U.pick(sh, x.cur.kind).forEach(function (q) { mount(q, U.spec(q.it), !n++); if (old[q.i]) { q.gz.p = old[q.i][0]; q.gz.fuel = !!old[q.i][1]; q.gz.t = 1; put(q); } });
    function wrap(k, f) { var g = o[k]; o[k] = function (q) { if (g) g.apply(null, arguments); if (q.gz && !sh.locked) f.apply(null, arguments); }; }
    wrap('onTouch', function (q) { clearTimeout(q.gz.tm); hush(); }); wrap('onWrite', function (q) { clearTimeout(q.gz.tm); }); wrap('onIdle', function (q) { later(q); }); wrap('onWipe', function (q, i) { if (!i) calm(q); });
    wrap('onWork', function (q, w) { var z = q.gz; if (z.fuel || w.count() < 3) return; z.fuel = true; if (z.p !== null) { keep(q); put(q, true); } else z.w.innerHTML = bow(lv(D.hit), 0, { fuel: true }); if (!q.it.expr && !told) { told = true; F.snd('boing'); G.cheer('直式＝火箭燃料！', ['cheer', 'happy']); } });
  });

  /* ---------- 批改：靶心落下來 ---------- */
  var shots = [], aim = null, WORD = ['靶在這裡', '差一點', '很近！', '正中紅心！'], ZW = ['靶在這裡', '差一點', '', '位數猜對了！'];
  G.on('home', hush);
  G.on('grade', function () { hush(); G.sh.q.forEach(function (q) { if (q.gz) { calm(q); q.gz.el.classList.add('gzD'); q.gz.el.classList.remove('demo'); } }); });
  G.on('fight', async function (x) {
    var q = x.q, z = q.gz; aim = null; if (!z || z.p === null) return; var at = z.o.pos(z.o.ans), d = Math.abs(at - z.p), l = z.o.zones ? (Math.min(2, Math.floor(at * 3)) === Math.min(2, Math.floor(z.p * 3)) ? 3 : d <= 0.11 ? 1 : 0) : d <= 0.045 ? 3 : d <= 0.11 ? 2 : d <= 0.22 && times(z.o.val(z.p), z.o.ans) < 2 ? 1 : 0, xs = x.r.x && x.r.x.v, ok = x.r.boxes[0].v === 'ok', me = G.cur, own = ok && z.turned, line = own ? '自己抓到的，厲害！' : l >= 2 && !ok ? (xs === 'step' ? '感覺對，還少一步' : x.r.v !== 'blank' && (!x.q.it.expr || xs === 'ok') ? '感覺對，再算一次' : '你的感覺是對的！') : ''; shots.push({ l: l, d: d, own: own });
    var e = G.el('<i class="gzR" style="left:' + at * 100 + '%">' + eye() + '</i>'); z.in.insertBefore(e, G.$('.gzA', z.in)); F.snd('pop'); await G.anim(e, [{ transform: 'translate(-50%,-90px) scale(1.8)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.15)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,0)' }], { duration: G.cur.fast ? 120 : 240, easing: 'ease-in' }); if (me !== G.cur || !e.isConnected) return;
    var s = G.el('<span class="gzS l' + l + '"><b>' + (z.o.zones ? ZW : WORD)[l] + '</b>' + (line ? '<small>' + line + '</small>' : '') + '</span>'); z.el.classList.add('told'); G.$('.gzH', z.el).replaceWith(s); gap(z, s, [z.p, at]); F.snd(l === 3 ? 'coin' : l ? 'tick' : 'stamp'); if (l === 3) { var c = F.at(e); F.burst(c[0], c[1], { n: 12, spread: 90, colors: ['#ff5a4d', '#ffd23e', '#fff'] }); } G.anim(s.firstChild, [{ transform: 'scale(1.9)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1 }, { transform: 'none' }], { duration: 200 });
    if (line && !ok) G.anim(G.$('.gzA', z.in), [0, 10, -8, 0].map(function (r) { return { transform: 'translateX(-50%) rotate(' + r + 'deg)' }; }), { duration: 300 }); await G.pace(line ? 1250 : 420); if (me === G.cur && l >= 2 && x.r.v === 'ok') aim = q;
  });
  G.on('won', function () { aim = null; }); G.on('lost', function () { aim = null; });
  /* 箭變成火箭：借用隊員出招的位置，隊員在格子裡指揮 */
  var pick0 = Moves.pick, run0 = Moves.run; Moves.LIST.rocket = { n: '火箭射穿！', only: 'guess' };
  Moves.pick = function () { return aim ? 'rocket' : pick0.apply(this, arguments); };
  Moves.run = async function (name, A, B, o) {
    if (name !== 'rocket') return run0.apply(this, arguments); var q = aim, k = (o && o.k) || 1; if (!q || !q.cells[0] || B !== q.cells[0].el) { await F.wait(F.calm ? 0 : 560 * k); return { out: 'spin' }; }
    var z = q.gz, a = G.$('.gzA', z.in); if (F.calm || !a) { if (a) a.style.visibility = 'hidden'; return { out: 'up' }; }
    var r = a.getBoundingClientRect(), s = [r.left + r.width / 2, r.top + r.height / 2], t = F.at(B), w = z.fuel ? 46 : 34, e = G.el('<div class="gzK" style="width:' + w + 'px;margin:-' + w * 0.7 + 'px 0 0 -' + w / 2 + 'px">' + rocket(z.fuel) + '</div>'), side = s[0] > t[0] ? 1 : -1, c1 = [s[0] + side * 30, s[1] - 170], c2 = [t[0] + side * 230, t[1] - 190], fr = [], i, n = 16;
    function bz(u, j) { var v = 1 - u; return v * v * v * s[j] + 3 * v * v * u * c1[j] + 3 * v * u * u * c2[j] + u * u * u * t[j]; } function tr(u, x, y, g) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + g.toFixed(1) + 'deg)'; }
    for (i = 0; i <= n; i++) { var u = i / n, x = bz(u, 0), y = bz(u, 1), x2 = bz(Math.min(1, u + 0.03), 0), y2 = bz(Math.min(1, u + 0.03), 1), g = u >= 1 ? fr.g : Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 90; if (fr.g !== undefined) { while (g - fr.g > 180) g -= 360; while (g - fr.g < -180) g += 360; } fr.g = g; fr.push({ transform: tr(u, x, y, g) }); }
    a.style.visibility = 'hidden'; F.layer().appendChild(e); F.snd('magic'); F.snd('swish'); F.burst(s[0], s[1] + 20, { n: 8, colors: ['#ff7a2e', '#ffe14d', '#d8d2c4'], spread: 60 }); if (A.isConnected) G.anim(A, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'translateY(-8px) scale(.94,1.1)' }], { duration: 300 * k });
    await G.anim(e, fr, { duration: 640 * k, easing: 'cubic-bezier(.5,.1,.8,.6)', fill: 'forwards' }); var h = fr.g * Math.PI / 180, dx = Math.sin(h), dy = -Math.cos(h); // 穿過去，再飛一段
    G.anim(e, [{ transform: tr(1, t[0], t[1], fr.g), opacity: 1 }, { transform: tr(1, t[0] + dx * 260, t[1] + dy * 260, fr.g), opacity: 0 }], { duration: 260, fill: 'forwards' }).then(function () { e.remove(); }); if (z.fuel) { F.snd('big'); F.shake(G.sh.el, 9); F.burst(t[0], t[1], { n: 18, colors: ['#ff7a2e', '#ffe14d', '#fff'], spread: 170 }); } return { out: 'up' };
  };

  /* ---------- 收尾：神射手 ---------- */
  G.on('score', function () {
    if (!shots.length || G.cur.gz) return; var s = 0; shots.forEach(function (x) { s += x.d; }); var hit = shots.filter(function (x) { return x.l >= 2; }).length, own = shots.filter(function (x) { return x.own; }).length, last = D.log[D.log.length - 1];
    G.cur.gz = { was: lv(D.hit), last: last ? last[2] : null, avg: Math.round(s / shots.length * 100), own: own, l: shots }; D.hit += hit; D.caught += own; D.log.push([G.today, shots.length, G.cur.gz.avg, shots.filter(function (x) { return x.l === 3; }).length]); if (D.log.length > 30) D.log.shift(); delete D.cur; G.save();
  });
  G.on('end', function (x) {
    var g = G.cur && G.cur.gz; if (!g || !x.loot) return; var n = lv(D.hit), nx = BOW[n + 1], c = function (k) { return g.l.filter(function (s) { return s.l === k; }).length; }, sum = [c(3) ? '正中紅心' + (c(3) > 1 ? ' <b>' + c(3) + '</b> 箭' : '！') : '', c(2) ? '很近！' : ''].filter(Boolean).join('、');
    var h = '<div class="gzE"><div class="gzC"><div class="gzTx"><p>神射手：' + (sum || '今天射了 <b>' + g.l.length + '</b> 箭') + (g.own ? '，<em>自己抓到 ' + g.own + ' 個錯！</em>' : '') + '</p><div class="gzBw"><span class="now">' + bow(g.was, 0, { arrow: false }) + '</span><span>' + BOW[g.was].n + '</span><p class="ru">' + (nx ? '好箭再 <b>' + (nx.at - D.hit) + '</b> 枝，換' + nx.n : '最強的弓！一共 <b>' + D.hit + '</b> 枝好箭') + '</p></div></div></div></div>', e = G.el(h), at = G.$('.heal', x.loot) || G.$('.tomo', x.loot);
    x.loot.insertBefore(e, at); if (n > g.was) { var io = new IntersectionObserver(function (l) { if (!l.some(function (v) { return v.isIntersecting; })) return; io.disconnect(); setTimeout(level, F.calm ? 0 : 450); }, { threshold: 1 }); io.observe(G.$('.gzBw', e)); } // 捲到看得見才換弓
    function level() { var w = G.$('.now', e), c1; if (!w || !w.isConnected) return; w.innerHTML = bow(n, 0, { arrow: false }); w.nextElementSibling.innerHTML = '<em>換成' + BOW[n].n + '了！</em>'; G.anim(w, [{ transform: 'scale(.2) rotate(-200deg)' }, { transform: 'scale(1.35) rotate(12deg)', offset: 0.7 }, { transform: 'none' }], { duration: 520 }); c1 = F.at(w); F.snd('crown'); F.burst(c1[0], c1[1], { n: 18, spread: 110 }); }
  });

})(window);
