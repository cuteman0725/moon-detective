/* =====================================================================
   數字擂台：寫一個答案，出一拳。救完字以後、大怪王沒來的那幾天玩一小段（50 秒左右）。
     畫面     小字怪站在擂台上，頭上五顆星。下面只有一題、一個很大的格子。
     出拳     停筆以後拳頭慢慢握緊 2 秒才打；還在寫就等他，寫錯可以擦掉重寫，點拳頭馬上打（steps.js 的 fist）
     寫對     隊長或今天寫的朋友就跳出去揍一拳，拳套上是孩子自己寫的數字；小字怪頭上的星星掉一顆，飛進那一題的小卡片。
              五拳一拳比一拳誇張：直拳 → 打到轉圈 → 打到天上再掉下來 → 大家一起連打 → 大家推著大拳頭，慢動作打飛
     寫錯     小字怪閃開、吐舌頭，題目變成一顆一顆可以點的東西（減法會先被小字怪吃掉幾個），自己點、點一個念一個數字，數完再寫一次。
              不會輸、沒有倒數、不說「錯了」。又寫錯就再數一次、描一次，一定打得到
     看不懂   亂畫、看不清楚：請他再寫一次，不算錯。左右寫反：算他對，看一次怎麼寫
   題目（pick）：算錯過的（st.redo，和考卷共用同一份）→ 還不熟的（星星不到四顆，最久沒打的先）→ 熟的複習一題。
     一天最多加兩題新的（第一天全部都是新的），正在練的有 10 題就先不加，同一題過一兩天就會再碰到，星星才長得出來。
     只有 10 以內的加減；第四天起才有 5＋0、5－5 這種，沒有 0＋0、0－0
   圖越來越少（level）：對過 0、1 天看得到圖；對過 2、3 天圖變淡（點一下會變清楚）；對過 4 天只剩算式（旁邊有一個箱子，打開就有圖）。
     算錯過的，下次圖會回來，星星不會少
   存在 g1:paper：
     sum = { '3+4': { s 幾顆星（對過幾天，最多 4）, d 上次寫對是哪一天, w 上次算錯是哪一天, h 1＝下次圖要清楚 } }　考卷上的算式也記在這裡（app.js 的 record 會呼叫 G1Ring.note）
     redo 算錯的，考卷和擂台共用：隔天以後寫對才拿掉
     draft.rg = { q 五題, i 打到第幾拳, up 今天長星星的 }　中途離開，回來接著打
   app.js 只呼叫 G1Ring.play(w, 考卷, 工具)；工具（K）是 app.js 裡共用的小函式。樣子在 ring.css。
   ===================================================================== */
(function (root) {
  'use strict';
  var R = {}, F = root.FX, INK = '#2a1b3d', N = 5, D = document;
  var T = {
    come: '來(ㄌㄞˊ)打(ㄉㄚˇ)我(ㄨㄛˇ)呀(˙ㄧㄚ)！', how: '寫(ㄒㄧㄝˇ)答(ㄉㄚˊ)案(ㄢˋ)，打(ㄉㄚˇ)一(ㄧˋ)拳(ㄑㄩㄢˊ)！', miss: '打(ㄉㄚˇ)不(ㄅㄨˊ)到(ㄉㄠˋ)！',
    count: '點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)，數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)！', none: '一(ㄧˊ)個(˙ㄍㄜ)都(ㄉㄡ)沒(ㄇㄟˊ)有(ㄧㄡˇ)！', put: '寫(ㄒㄧㄝˇ)在(ㄗㄞˋ)格(ㄍㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)！',
    huh: '看(ㄎㄢˋ)不(ㄅㄨˋ)清(ㄑㄧㄥ)楚(ㄔㄨˇ)，再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！', flip: '算(ㄙㄨㄢˋ)對(ㄉㄨㄟˋ)了(˙ㄌㄜ)！數(ㄕㄨˋ)字(ㄗˋ)轉(ㄓㄨㄢˇ)過(ㄍㄨㄛˋ)來(ㄌㄞˊ)！',
    last: '大(ㄉㄚˋ)家(ㄐㄧㄚ)一(ㄧˋ)起(ㄑㄧˇ)！', won: '我(ㄨㄛˇ)們(˙ㄇㄣ)贏(ㄧㄥˊ)了(˙ㄌㄜ)！', stars: '星(ㄒㄧㄥ)星(˙ㄒㄧㄥ)長(ㄓㄤˇ)出(ㄔㄨ)來(ㄌㄞˊ)了(˙ㄌㄜ)！', gold: '我(ㄨㄛˇ)記(ㄐㄧˋ)住(ㄓㄨˋ)了(˙ㄌㄜ)！'
  };
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w == null ? 3.4 : w) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function ci(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w ? ' stroke="' + INK + '" stroke-width="' + w + '"' : '') + '/>'; }
  function svg(vb, h, cls) { return '<svg viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + h + '</svg>'; }

  /* ---------- 紀錄 ---------- */
  function key(m) { return m.a + m.op + m.b; }
  function rec(st, m) { return st.sum && st.sum[key(m)] || { s: 0, d: 0 }; }
  R.key = key;
  /* 記一題（考卷和擂台都用這個）。同一天只算第一次，而且那天沒有算錯過，才長一顆星。回傳有沒有長 */
  R.note = function (st, m, ok, t) {
    var S = st.sum || (st.sum = {}), k = key(m), o = S[k] || (S[k] = { s: 0, d: 0 }), up = false;
    if (ok) { if (o.d !== t && o.w !== t) { up = o.s < 4; o.s = Math.min(4, o.s + 1); delete o.h; } o.d = t; } else { o.w = t; o.h = 1; }
    st.redo = (st.redo || []).filter(function (r) { return r.n || key(r.m) !== k || ok && r.d >= t; }); // 今天才算錯的，今天又寫對，明天還是要再考一次
    if (!ok) st.redo.push({ m: { a: m.a, op: m.op, b: m.b, c: m.c }, d: t }); return up;
  };
  R.level = function (st, m) { var o = rec(st, m); return o.h || o.s < 2 ? 0 : o.s < 4 ? 1 : 2; };
  function hash(s) { var h = 7, i; s = String(s); for (i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) >>> 0; return h; }
  function mix(s) { var h = hash(s); h = Math.imul(h ^ h >>> 13, 1540483477); return ((h ^ h >>> 15) >>> 0) % 997 / 997; }
  function pool(max, zero) {
    var l = [], a, b; for (a = 0; a <= max; a++) for (b = 0; b <= max; b++) {
      if (a + b > 2 && a + b <= max && (zero || a && b)) l.push({ a: a, op: '+', b: b, c: a + b });
      if (a > 2 && b <= a && (zero || b && b < a)) l.push({ a: a, op: '-', b: b, c: a - b });
    } return l;
  }
  R.pick = function (st, t, days) {
    var S = st.sum || {}, by = {}, out = [], has = {}, hot, nw, gold, room, i, x;
    pool(10, true).forEach(function (m) { by[key(m)] = m; });
    function put(m) { if (!m || out.length >= N || has[key(m)] || !(m.a + m.b)) return; has[key(m)] = 1; out.push({ a: m.a, op: m.op, b: m.b, c: m.op === '+' ? m.a + m.b : m.a - m.b }); }
    (st.redo || []).filter(function (r) { return !r.n; }).slice().sort(function (p, q) { return p.d - q.d; }).slice(0, 2).forEach(function (r) { put(r.m); });
    hot = Object.keys(S).filter(function (k) { return by[k] && !has[k] && S[k].s < 4 && S[k].d !== t && S[k].w !== t; }).sort(function (p, q) { return S[p].d - S[q].d || S[p].s - S[q].s || hash(t + p) - hash(t + q); });
    gold = Object.keys(S).filter(function (k) { return by[k] && !has[k] && S[k].s >= 4 && S[k].d < t - 1; }).sort(function (p, q) { return S[p].d - S[q].d; });
    nw = pool(days < 2 ? 5 : days < 5 ? 8 : 10, days > 3).filter(function (m) { return !S[key(m)]; }).map(function (m) { return [Math.max(m.a, m.c) * 0.5 + mix(key(m) + '/' + t) * 3, m]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (x) { return x[1]; }); /* 新的題目：小的數先來 */
    room = hot.length >= 10 ? 0 : hot.length > 2 ? 2 : N; hot.slice(0, Math.max(0, N - out.length - room - (gold.length ? 1 : 0))).forEach(function (k) { put(by[k]); });
    [2, 1, 0].forEach(function (z) { nw.forEach(function (m) { /* 加和減輪流、答案不要一樣；挑不到再放寬 */ if (!room || out.length >= N - (gold.length ? 1 : 0) || z && out.some(function (o) { return o.c === m.c; }) || z > 1 && out.length && out[out.length - 1].op === m.op) return; var n = out.length; put(m); if (out.length > n) room--; }); });
    put(by[gold[0]]); hot.concat(gold).forEach(function (k) { put(by[k]); }); nw.forEach(put); Object.keys(by).forEach(function (k) { put(by[k]); });
    for (i = 1; i < out.length; i++) if (out[i].c === out[i - 1].c) { x = (i + 1) % out.length; if (x) { hot = out[i]; out[i] = out[x]; out[x] = hot; } } /* 同一個答案不要連著出 */
    return out;
  };

  /* ---------- 圖 ---------- */
  var STAR = 'M0 -13L3.9 -4.3L13 -3.6L6 2.6L8.2 12L0 7L-8.2 12L-6 2.6L-13 -3.6L-3.9 -4.3Z';
  function star(on, cls) { return svg('-16 -16 32 32', '<path d="' + STAR + '" fill="' + (on ? '#ffd23e' : '#fff') + '" stroke="' + (on ? INK : '#c9c2d6') + '" stroke-width="3" stroke-linejoin="round"' + (on ? '' : ' stroke-dasharray="3 3.4"') + '/>', cls || ''); }
  var THING = [ // 數的東西：蘋果、小鳥、小魚、餅乾、氣球、蘑菇
    pa('M30 18Q30 10 36 6', 0, 4) + pa('M33 12Q42 4 49 10Q41 17 33 12Z', '#6cc644', 3) + pa('M30 19C24 13 8 15 8 33C8 47 19 56 30 52C41 56 52 47 52 33C52 15 36 13 30 19Z', '#ff5a4d') + pa('M16 30q1 -7 7 -8', 0, 4, '#ffc3bb'),
    pa('M10 50l-3 6M34 52l2 5M26 52l-1 5', 0, 3.4) + pa('M46 22C46 10 28 6 21 18C9 18 3 30 8 40C14 54 40 56 46 40C50 32 48 28 46 22Z', '#ffd23e') + pa('M46 21l11 4l-10 5Z', '#ff8a3c') + pa('M12 32Q22 27 28 35Q22 46 12 40Z', '#ffb21f', 3) + ci(36, 21, 3.2, INK),
    pa('M42 30L56 17Q53 30 56 44Z', '#3f8cf0') + pa('M5 30C12 12 34 12 44 30C34 49 12 49 5 30Z', '#5fc7ff') + pa('M24 18Q29 30 24 42', 0, 3, '#fff') + ci(15, 27, 3.2, INK),
    ci(30, 30, 24, '#e0a35c', 3.4) + ci(21, 21, 4, '#7a4b2a') + ci(39, 24, 4, '#7a4b2a') + ci(25, 38, 4, '#7a4b2a') + ci(41, 40, 3.4, '#7a4b2a') + pa('M13 30q0 -8 5 -12', 0, 3, '#f6cf9a'),
    pa('M30 44Q26 50 31 58', 0, 3) + pa('M30 4C44 4 50 15 48 25C46 36 37 43 30 44C23 43 14 36 12 25C10 15 16 4 30 4Z', '#ff7fb0') + pa('M26 44h8l-4 -4Z', '#ff7fb0', 3) + pa('M20 20q1 -8 8 -9', 0, 4, '#ffd3e4'),
    pa('M20 32Q17 54 21 55H39Q43 54 40 32Z', '#fff3dc') + pa('M5 33C6 13 18 5 30 5C42 5 54 13 55 33Q30 40 5 33Z', '#e8503f') + ci(20, 20, 4.4, '#fff') + ci(38, 15, 3.6, '#fff') + ci(43, 27, 3.4, '#fff')];
  function thing(e) { return svg('0 0 60 60', THING[e % THING.length]); }
  var BOX = svg('0 0 80 70', pa('M8 26H72V64H8Z', '#e0a35c', 4) + pa('M4 14H76V28H4Z', '#f0bd7c', 4) + pa('M34 14H46V40H34Z', '#fff3dc', 3.4) + ci(30, 50, 3, INK) + ci(50, 50, 3, INK)),
    PLATE = svg('0 0 100 60', '<ellipse cx="50" cy="32" rx="46" ry="23" fill="#fff" stroke="' + INK + '" stroke-width="4"/><ellipse cx="50" cy="31" rx="30" ry="13" fill="#e9f3ff" stroke="#b9cbe4" stroke-width="3"/>');
  /* 拳套：越後面越燙。上面是孩子寫的數字 */
  function glove(n) { return svg('0 0 120 104', pa('M4 40H30V80H4Z', '#fff', 5) + pa('M26 36C28 12 54 4 80 6C106 8 116 28 114 52C112 82 94 96 66 95C46 95 28 90 26 74Z', ['#ea3b35', '#ff5a2b', '#ff7a1f', '#ff961f', '#ffb21f'][n], 6) + pa('M37 38C38 24 50 15 64 14', 0, 6, 'rgba(255,255,255,.65)') + pa('M44 76C56 86 74 84 80 76', 0, 4.5)); }
  function pow(n) { var d = '', i, k = 9 + n * 2; for (i = 0; i < k * 2; i++) { var r = i % 2 ? 26 + n * 2 : 48, a = i * Math.PI / k; d += (i ? 'L' : 'M') + (r * Math.sin(a)).toFixed(1) + ' ' + (-r * Math.cos(a)).toFixed(1); } return '<svg viewBox="-54 -54 108 108" aria-hidden="true">' + pa(d + 'Z', '#ffd23e', 4) + '<g transform="scale(.6)">' + pa(d + 'Z', '#fff', 0) + '</g>' + pa('M-7 -20L-3 4M9 -20L5 4', 0, 9, '#e5383b') + ci(-2, 16, 5, '#e5383b') + ci(4, 16, 5, '#e5383b') + '</svg>'; }
  /* 小字怪身上越來越多：腫一包、兩包、OK 繃；吐舌頭是另外一張 */
  var HURT = svg('-6 -24 132 146', '<g class="h1">' + pa('M34 30Q34 10 46 11Q58 13 54 30', '#ff9aa8', 4) + pa('M42 17l6 5M48 16l-6 7', 0, 3, '#fff') + '</g><g class="h2">' + pa('M66 28Q70 4 84 9Q95 16 86 34', '#ff7f93', 4) + '</g><g class="h3">' + pa('M20 74L42 62L47 71L25 83Z', '#ffe0b8', 3.4) + pa('M31 68l5 9', 0, 3, '#d99a62') + pa('M78 88L98 78L102 87L82 97Z', '#ffe0b8', 3.4) + '</g>', 'hurts'),
    TONGUE = svg('-6 -24 132 146', pa('M22 40Q10 30 6 40Q2 50 14 56M98 40Q110 30 114 40Q118 50 106 56', '#ffd7bd', 4) + pa('M46 76Q60 84 74 76L73 80Q74 106 60 106Q46 106 47 80Z', '#ff6f91', 4) + pa('M60 84V97', 0, 3, '#c2314c'), 'tong');
  var RING = '<svg class="rbg" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true"><g class="rp"><path d="M26 172H374L400 240H0Z" fill="#f4e6c8"/><path d="M0 232H400V240H0Z" fill="#e5484d"/></g><g class="ro">' + [58, 92, 126].map(function (y, i) { return '<path class="o" d="M30 ' + y + 'Q200 ' + (y + 5) + ' 370 ' + y + '"/><path d="M30 ' + y + 'Q200 ' + (y + 5) + ' 370 ' + y + '" stroke="' + ['#e5484d', '#fff', '#3f8cf0'][i] + '"/>'; }).join('') + '</g><g class="rp"><path d="M20 34H36V182H20Z" fill="#e5484d"/><path d="M364 34H380V182H364Z" fill="#3f8cf0"/></g></svg>';
  function eq(m, x) { return '<span class="eq"><b>' + m.a + '</b><i>' + (m.op === '+' ? '＋' : '－') + '</i><b>' + m.b + '</b><i>＝</i>' + (x == null ? '' : '<b class="an">' + x + '</b>') + '</span>'; }
  function slots(s) { var h = '', i; for (i = 0; i < 4; i++) h += star(i < s); return '<span class="sts">' + h + '</span>'; }
  function group(n, e, gone, cls) { var h = '', i; for (i = 0; i < n; i++) h += '<i class="rth' + (i >= n - gone ? ' x' : '') + '">' + thing(e) + '</i>'; return '<span class="rgp ' + (cls || '') + '" style="--n:' + (n > 4 ? 5 : Math.max(1, n)) + '">' + (h || PLATE) + '</span>'; }

  /* ---------- 打一場 ---------- */
  R.play = async function (w, dr, K) {
    var st = K.st(), t = K.day(), G = dr.rg; if (!G) { G = dr.rg = { q: R.pick(st, t, K.days()), i: 0, up: [] }; K.save(); }
    K.go('ring'); K.night(false);
    var fm = K.foeOf(dr.f + 5), team = K.team(dr).slice(0, innerWidth < 600 ? 3 : 4), busy = Promise.resolve(), tapped = null;
    var s = K.scene('ring', K.top('') + '<div class="arena">' + RING + '<div class="fans">' + [1, 2, 3, 4].map(function (i) { return '<i>' + K.foeSvg(K.foeOf(dr.f + 5 + i), i % 2 ? 'happy' : 'chew', { still: true }) + '</i>'; }).join('') + '</div>'
      + '<div class="rteam"></div><div class="rfoe"><div class="rf"><div class="ri">' + K.foeSvg(fm, 'smug') + HURT + '</div></div><div class="rst">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i < G.i ? 'gone' : '') + '">' + star(1) + '</i>'; }).join('') + '</div></div></div>'
      + '<div class="rpan"><div class="rq"><div class="rcard"></div><button type="button" class="rthings" aria-label="數一數"></button><button type="button" class="tool rub" aria-label="擦掉">🧽</button></div><div class="pp"><div class="cell"></div></div></div>');
    var A = $('.arena', s), tm = $('.rteam', s), foe = $('.rfoe', s), rf = $('.rf', s), ri = $('.ri', s), pan = $('.rpan', s), card = $('.rcard', s), th = $('.rthings', s), cell = $('.cell', s), pp = $('.pp', s), rub = $('.rub', s), stars = $$('.rst > i', s);
    team.slice().reverse().forEach(function (a) { var e = el('<span class="rt">' + Crew.svg(a[0], Object.assign({}, a[1], { mood: 'happy' })) + '</span>'); e.a = a; tm.appendChild(e); }); // 最右邊的先打
    K.refit(function () { var r = A.getBoundingClientRect(), z = Math.min(r.height * 0.74, r.width * 0.42); A.style.setProperty('--fz', z.toFixed(0) + 'px'); A.style.setProperty('--tz', Math.min(z * 0.62, r.width * 0.2).toFixed(0) + 'px'); });
    function face(e, mood, cls) { e.innerHTML = Crew.svg(e.a[0], Object.assign({}, e.a[1], { mood: mood, cls: cls || '' })); }
    function hurt(n) { ri.className = 'ri k' + n; }
    /* 等一下，點擂台就不用等 */
    function nap(ms) { return w(Promise.race([F.wait(F.calm ? Math.min(ms, 200) : ms), new Promise(function (r) { tapped = r; })])); }
    A.addEventListener('pointerdown', function () { if (tapped) tapped(); A.getAnimations && A.getAnimations({ subtree: true }).forEach(function (a) { var o = a.effect && a.effect.getTiming(); if (o && o.iterations === 1 && !a.animationName) try { a.finish(); } catch (e) {} }); });

    /* 出場 */
    hurt(G.i);
    if (!G.i) {
      K.anim(foe, [{ transform: 'translateY(-160%) rotate(-20deg)' }, { transform: 'translateY(4%) scale(1.15,.8)', offset: 0.7 }, { transform: 'none' }], { duration: 520, easing: 'ease-in' }); setTimeout(function () { if (w.on()) { F.snd('stamp'); F.shake(A, 7); } }, 380);
      stars.forEach(function (e, i) { K.anim(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.4)', offset: 0.7 }, { transform: 'none' }], { duration: 260, delay: 520 + i * 90, fill: 'backwards' }); setTimeout(function () { if (w.on()) F.combo(i * 2); }, 560 + i * 90); });
      $$('.rt', tm).forEach(function (e, i) { K.anim(e, [{ transform: 'translateX(-260%)' }, { transform: 'none' }], { duration: 420, delay: 120 + i * 70, easing: 'ease-out', fill: 'backwards' }); });
      var hi = K.bubble(foe, T.come); busy = w(K.say(T.how, 2300)).then(function () { hi.remove(); }); busy.catch(function () {});
    }
    /* 五題 */
    while (G.i < N) { await one(G.q[G.i], G.i); G.i++; K.save(); }
    await board();

    async function one(m, n) {
      var min = m.op === '-' && m.b > 0, old = min && root.G1Hand.seen(st, m, t), lv = old ? 2 : R.level(st, m), s0 = rec(st, m).s, want = String(m.c), e = hash(key(m)) % THING.length, tries = 0, muddle = 0, r, up = false, first = true, all = false;
      function pic(l, num) { // 0 清楚、1 淡淡的、2 收在箱子裡
        th.className = 'rthings l' + l; th.innerHTML = l === 2 ? BOX : m.op === '+' ? group(m.a, e, 0, 'g1') + group(m.b, e, 0, 'g2') : group(m.a, e, num ? m.b : 0); if (min) { /* 減法自己劃掉；隔天再來的先不給圖 */ th.classList.add('hdMin'); if (l === 2) th.appendChild(el('<span class="hdTip">' + G1.zy(root.G1Hand.T.pic) + '</span>')); else if (!l && !num) return root.G1Hand.cross(th, { item: '.rth', n: m.b, K: K, busy: function () { return !!$('canvas', cell) && pp.classList.contains('hdInk'); } }).then(tap); } tap(); function tap() { if (num) $$('.rth:not(.x)', th).forEach(function (x, i) { x.setAttribute('data-n', i + 1); });
        var c = 0; th.onclick = function () { if (l) return pic(0), F.snd('pop'), F.bump(th, 1.1); var L = $$('.rth:not(.x)', th), x; if (num) { num = 0; L.forEach(function (y) { y.removeAttribute('data-n'); }); } if (!L.length) return K.say(T.none); if (c >= L.length) { c = 0; L.forEach(function (y) { y.removeAttribute('data-n'); }); } x = L[c++]; x.setAttribute('data-n', c); F.bump(x, 1.3); F.snd('pop'); if (!F.mute()) G1.say(G1M.numSay(c), { rate: 1 }); }; }
      }
      card.className = 'rcard' + (s0 > 3 ? ' gold' : ''); card.innerHTML = eq(m) + slots(s0); pic(lv); if (old) setTimeout(function () { if (w.on() && th.classList.contains('l2') && !pp.classList.contains('hdInk') && n === G.i) { pic(0); F.snd('pop'); F.bump(th, 1.1); } }, 8000); K.anim(card, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 260 }); if (n) F.snd('page');
      if (n) K.say(G1M.askEq(m)); else busy.then(function () { if (first && w.on()) K.say(G1M.askEq(m)); }, function () {});
      for (;;) {
        r = await w(write(want)); first = false;
        if (r.v === 'ok') break;
        if (r.v === 'flip') { K.say(T.flip); clean(); r = { v: 'ok', ink: await w(K.trace(w, cell, want, { sp: 0.9 })) }; K.clearModel(cell); break; }
        if (r.v !== 'calc' && muddle++ < 2) { F.snd('squeak'); F.shake(cell, 6); var b = K.bubble(cell, T.huh, 2000); K.say(T.huh, 2000); await nap(500); clean(); continue; }
        /* 不是這個數字：小字怪閃開，一起數 */
        if (!tries++) { R.note(st, m, false, t); K.save(); } await dodge(); await count(m, e); pic(0, 1); clean();
        if (tries > 1) { K.say(T.put); r = { v: 'ok', ink: await w(K.trace(w, cell, want, { sp: 0.9 })) }; K.clearModel(cell); break; } K.say(T.put, 1500);
      }
      if (!tries) { up = R.note(st, m, true, t); if (up) G.up.push(key(m)); K.save(); }
      await w(busy).catch(function (x) { throw x; }); await punch(n, r.ink, m, up, s0);
    }
    function clean() { $$('canvas', cell).forEach(function (c) { c.remove(); }); }
    /* 寫一格：不搶拍。寫好自己按「出拳！」；忘了按，拳頭會慢慢握緊，過 5 秒自己打。還在寫就重新等 */
    function write(want) {
      return new Promise(function (res) {
        var pad, fist; clean(); rub.classList.remove('off');
        function end(r) { fist.end(); pp.classList.remove('hdInk'); pad.lock(); rub.classList.add('off'); r.ink = pad.save(true); res(r); }
        pad = K.newPad(cell, want, { idle: 300, onDown: function () { fist.off(); pp.classList.add('hdInk'); }, onStroke: function () { F.snd('write'); }, onIdle: function (p) { if (!p.locked) fist.on(); }, onClear: function () { fist.hide(); pp.classList.remove('hdInk'); } });
        fist = root.G1Step.fist(pan, glove(1), function () { if (w.on() && !pad.locked && !pad.empty()) end(K.judge(pad.strokes(), want)); });
        rub.onclick = function () { if (pad.locked) return; F.snd('swish'); pad.clear(); };
      });
    }
    /* 出拳 */
    async function punch(n, ink, m, up, s0) {
      var e = tm.lastElementChild, a = F.at(e), b = F.at(rf), z = rf.offsetHeight, dx = b[0] - a[0] - z * 0.5, dy = b[1] - a[1], g = el('<div class="glv">' + glove(n) + '<i>' + Pad.svg(ink, { color: '#fff', width: 10, pad: 6 }) + '</i></div>'), c, x, i;
      F.snd('swish'); clean(); G1.stop(); if (!F.mute()) G1.say(G1M.numSay(m.c), { rate: 1 });
      if (n === N - 1) return ko(n, ink, m, up, s0);
      face(e, 'fierce'); e.appendChild(g); g.style.setProperty('--g', 0.8 + n * 0.22); e.style.zIndex = 5; Mon.mood(rf, 'scared');
      await w(K.anim(e, [{ transform: 'none' }, { transform: 'translate(' + -z * 0.12 + 'px,' + z * 0.03 + 'px) rotate(-14deg) scale(1.08,.9)', offset: 0.36 }, { transform: 'translate(' + dx + 'px,' + (dy + (n === 2 ? z * 0.2 : 0)) + 'px) rotate(' + (n === 2 ? -24 : 10) + 'deg) scale(1.14)' }], { duration: 300, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }));
      /* 打中 */
      hurt(n + 1); if (F.calm) face(e, 'happy'); boom(n, b); starFly(n, up, s0, m);
      if (n === 0) { K.anim(rf, [{ transform: 'none' }, { transform: 'translateX(20%) rotate(20deg) scale(.86,1.08)', offset: 0.22 }, { transform: 'translateX(-6%) rotate(-8deg)', offset: 0.6 }, { transform: 'none' }], { duration: 560 }); x = 'angry'; }
      if (n === 1) { K.anim(rf, [{ transform: 'none' }, { transform: 'translateX(16%) scale(.12,1.06)', offset: 0.14 }, { transform: 'translateX(18%) scale(-1,1.02)', offset: 0.28 }, { transform: 'translateX(18%) scale(.12,1)', offset: 0.42 }, { transform: 'translateX(12%) scale(1)', offset: 0.56 }, { transform: 'translateX(6%) scale(-1,1)', offset: 0.72 }, { transform: 'rotate(12deg)', offset: 0.88 }, { transform: 'none' }], { duration: 860 }); x = 'scared'; }
      if (n === 2) { K.anim(rf, [{ transform: 'none' }, { transform: 'translateY(-230%) rotate(260deg) scale(.7)', offset: 0.36, easing: 'ease-in' }, { transform: 'translateY(8%) rotate(360deg) scale(1.42,.36)', offset: 0.68 }, { transform: 'translateY(8%) rotate(360deg) scale(1.42,.36)', offset: 0.82 }, { transform: 'translateY(-10%) rotate(360deg) scale(.92,1.1)', offset: 0.93 }, { transform: 'rotate(360deg)' }], { duration: 1150, easing: 'ease-out' }); setTimeout(function () { if (w.on() && !F.calm) { F.snd('splat'); F.shake(A, 12); } }, 780); x = 'hug'; }
      if (n === 3) { // 大家一起連打
        x = 'flat'; for (i = 0; i < 6 && !F.calm; i++) { c = [b[0] + (i % 2 ? -1 : 1) * z * 0.24, b[1] - z * 0.2 + (i % 3) * z * 0.17]; F.snd('hit'); F.combo(i * 2); spot(c, 1, z * 0.6); K.anim(rf, [{ transform: 'translateX(' + (i % 2 ? 9 : -9) + '%) rotate(' + (i % 2 ? 14 : -14) + 'deg)' }, { transform: 'none' }], { duration: 110 }); fist(i, c, ink); await w(F.wait(95)); }
        F.snd('big'); F.shake(A, 13); K.anim(rf, [{ transform: 'none' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'none' }], { duration: 760 });
      }
      await nap(n === 3 ? 160 : 150); // 打的人跳回去排隊，換下一個；下一題不用等小字怪站好
      face(e, 'happy'); K.anim(e, [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(' + dx * 0.4 + 'px,' + (dy - z * 0.5) + 'px) rotate(-200deg)', offset: 0.5 }, { transform: 'rotate(-360deg)' }], { duration: 420, easing: 'ease-out' }).then(function () { e.getAnimations && e.getAnimations().forEach(function (q) { q.cancel(); }); e.style.zIndex = ''; tm.insertBefore(e, tm.firstChild); });
      busy = w.ms([380, 660, 1050, 500][n]).then(function () { Mon.mood(rf, x); }); busy.catch(function () {}); await w.ms(n === 2 ? 420 : 240);
    }
    function fist(i, c, ink) { var g = el('<div class="glv out">' + glove(3) + '<i>' + Pad.svg(ink, { color: '#fff', width: 10, pad: 6 }) + '</i></div>'), d = i % 2 ? 1 : -1; g.style.transform = 'translate(-50%,-50%)'; g.style.left = c[0] - A.getBoundingClientRect().left + 'px'; g.style.top = c[1] - A.getBoundingClientRect().top + 'px'; A.appendChild(g); K.anim(g, [{ transform: 'translate(-50%,-50%) translateX(' + d * -150 + 'px) scaleX(' + d + ')', opacity: 0.6 }, { transform: 'translate(-50%,-50%) scaleX(' + d + ')', opacity: 1, offset: 0.5 }, { transform: 'translate(-50%,-50%) translateX(' + d * -90 + 'px) scaleX(' + d + ')', opacity: 0 }], { duration: 190 }).then(function () { g.remove(); }); }
    function spot(c, n, z) { var r = A.getBoundingClientRect(), p = el('<div class="pow" style="width:' + z.toFixed(0) + 'px;left:' + (c[0] - r.left) + 'px;top:' + (c[1] - r.top) + 'px">' + pow(n) + '</div>'); A.appendChild(p); K.anim(p, [{ transform: 'translate(-50%,-50%) scale(.3) rotate(-20deg)' }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(6deg)', offset: 0.3 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 0 }], { duration: 420 }).then(function () { p.remove(); }); if (F.calm) setTimeout(function () { p.remove(); }, 300); }
    function boom(n, b) { var z = rf.offsetHeight; F.snd(n > 1 ? 'big' : 'hit'); F.combo(n * 2); Mon.mood(rf, 'hit'); spot([b[0] - z * 0.16, b[1] - z * 0.06], n, z * (0.62 + n * 0.12)); F.burst(b[0], b[1], { n: 10 + n * 7, spread: 90 + n * 30, colors: [Mon.color(fm), '#ffd23e', '#fff'] }); F.shake(A, 5 + n * 3); $$('.fans > i', s).forEach(function (f, i) { K.anim(f, [{ transform: 'none' }, { transform: 'translateY(' + -(18 + n * 9) + '%)' }, { transform: 'none' }], { duration: 300, delay: i * 40 }); }); }
    /* 頭上的星星掉一顆；第一次就寫對的，飛進小卡片 */
    function starFly(n, up, s0, m) {
      var x = stars[n], a = F.at(x); x.classList.add('gone'); if (!up) return F.burst(a[0], a[1], { n: 6, spread: 60 }); var to = $$('.sts > svg', card)[s0], nd = el('<div class="fst">' + star(1) + '</div>'); if (!to) return;
      F.fly(nd, a, to, { ms: 480, arc: 60, spin: 360, scale: to.getBoundingClientRect().width / 60 }).then(function () { if (!to.isConnected) return; to.outerHTML = star(1, 'nu'); F.snd('coin'); if (s0 === 3) card.classList.add('gold'); });
    }
    /* 打不到：小字怪閃到旁邊、吐舌頭 */
    async function dodge() {
      var e = tm.lastElementChild, a = F.at(e), b = F.at(rf), z = rf.offsetHeight, dx = b[0] - a[0], q = el('<div class="tg">' + TONGUE + '</div>'); face(e, 'fierce'); F.snd('swish'); Mon.mood(rf, 'smug');
      K.anim(e, [{ transform: 'none' }, { transform: 'translate(' + dx + 'px,0) rotate(14deg)', offset: 0.42 }, { transform: 'translate(' + (dx + z * 0.3) + 'px,0) rotate(160deg) scale(.9)', offset: 0.62 }, { transform: 'translate(' + dx * 0.4 + 'px,' + -z * 0.4 + 'px) rotate(300deg)', offset: 0.82 }, { transform: 'rotate(360deg)' }], { duration: 760 }).then(function () { face(e, 'wow'); });
      await w(K.anim(rf, [{ transform: 'none' }, { transform: 'translate(34%,-16%) rotate(16deg) scale(.9,1.1)', offset: 0.35 }, { transform: 'translate(34%,0) rotate(10deg)', offset: 0.75 }, { transform: 'none' }], { duration: 640 })); ri.appendChild(q); Mon.mood(rf, 'happy'); var b1 = K.bubble(foe, T.miss, 1500); K.say(T.miss, 1000);
      [0, 130, 260, 390].forEach(function (d) { setTimeout(function () { if (w.on()) { F.noise(0, 0.1, 420, 2, 0.5); F.tone(150, 0, 0.1, 'sawtooth', 0.1, 110); } }, d); }); K.anim(rf, [0, 8, -8, 8, -8, 0].map(function (k) { return { transform: 'rotate(' + k + 'deg)' }; }), { duration: 620 }); await nap(1000); b1.remove(); setTimeout(function () { q.remove(); if (w.on()) Mon.mood(rf, 'smirk'); }, 600);
    }
    /* 一起數：自己一個一個點 */
    async function count(m, e) {
      var h = '', i, box, L, got = 0, idle, fin; function grp(n, g) { var o = '<span class="cg ' + g + '">'; for (i = 0; i < n; i++) o += '<button type="button" class="tp">' + thing(e) + '</button>'; return o + '</span>'; }
      h = m.op === '+' ? (m.a ? grp(m.a, 'g1') : '') + (m.b ? grp(m.b, 'g2') : '') : grp(m.a, 'g1'); box = el('<div class="cnt">' + eq(m, '<u></u>') + '<div class="cf">' + h + '</div></div>'); clean(); pan.appendChild(box); F.snd('pop'); L = $$('.tp', box); K.anim(box, [{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200 });
      if (m.op === '-' && m.b) { /* 不是小字怪吃掉，自己劃掉；6 秒沒有動就幫他劃一個 */ i = el('<span class="hdTip"></span>'); box.appendChild(i); await w(root.G1Hand.cross($('.cf', box), { item: '.tp', n: m.b, K: K, auto: 6000, tip: i })); i.remove(); L = L.filter(function (b) { if (b.classList.contains('hdX')) b.disabled = true; return !b.disabled; }); }
      if (!L.length) { fin = el('<button type="button" class="tp plate">' + PLATE + '</button>'); $('.cf', box).appendChild(fin); L = [fin]; }
      K.say(m.c ? T.count : T.none, 2000); fin = el('<i class="fing2">👆</i>'); box.appendChild(fin);
      function point() { clearTimeout(idle); fin.classList.remove('on'); idle = setTimeout(function () { var x = L.filter(function (b) { return !b.hasAttribute('data-n'); })[0]; if (!x || !box.isConnected) return; var r = x.getBoundingClientRect(), o = box.getBoundingClientRect(); fin.style.left = r.left - o.left + r.width * 0.5 + 'px'; fin.style.top = r.top - o.top + r.height * 0.62 + 'px'; fin.classList.add('on'); }, got ? 2600 : 700); }
      await w(new Promise(function (res) { point(); L.forEach(function (b) { b.onclick = function () { if (!b.hasAttribute('data-n')) b.setAttribute('data-n', m.c ? ++got : (got = 1, 0)); F.bump(b, 1.2); F.snd('pop'); F.combo(+b.getAttribute('data-n')); if (!F.mute()) G1.say(G1M.numSay(+b.getAttribute('data-n')), { rate: 1 }); if (got >= L.length) { clearTimeout(idle); fin.remove(); L[L.length - 1] && res(); } else point(); }; }); }));
      Mon.mood(rf, 'scared'); await nap(750); box.remove();
    }
    /* 最後一拳：大家推著大拳頭，慢動作 */
    async function ko(n, ink, m, up, s0) {
      var z = rf.offsetHeight, dim = el('<div class="rdim"></div>'), ar = A.getBoundingClientRect(), b = F.at(rf), g = el('<div class="glv mega">' + glove(4) + '<i>' + Pad.svg(ink, { color: '#fff', width: 10, pad: 6 }) + '</i><div class="push"></div></div>'), to = b[0] - ar.left - z * 0.86, y = b[1] - ar.top; s.appendChild(dim); s.classList.add('ko'); g.style.left = '0'; g.style.top = y + 'px'; A.appendChild(g);
      $('.push', g).innerHTML = team.map(function (a) { return '<span>' + Crew.svg(a[0], Object.assign({}, a[1], { mood: 'fierce', cls: 'walk' })) + '</span>'; }).join(''); tm.style.visibility = 'hidden'; Mon.mood(rf, 'scared'); F.snd('up'); K.say(T.last, 900); F.tone(110, 0, 1.1, 'triangle', 0.16, 420);
      g.style.transform = 'translate(' + to + 'px,-50%)'; await Promise.race([w(K.anim(g, [{ transform: 'translate(-420px,-50%) scale(.6)' }, { transform: 'translate(' + to * 0.42 + 'px,-50%) scale(.9)', offset: 0.34, easing: 'linear' }, { transform: 'translate(' + (to - z * 0.1) + 'px,-50%) scale(1)', offset: 0.92, easing: 'ease-in' }, { transform: 'translate(' + (to + z * 0.12) + 'px,-50%) scale(1.06)' }], { duration: 1250, easing: 'ease-out' })), nap(1500)]);
      hurt(5); Mon.mood(rf, 'flat'); F.snd('hit'); spot([b[0] - z * 0.2, b[1]], 4, z * 1.2); if (!F.calm) { K.anim(rf, [{ transform: 'none' }, { transform: 'translateX(16%) scale(.5,1.24)' }, { transform: 'translateX(18%) scale(.46,1.26)' }], { duration: 260, fill: 'forwards' }); await w(F.wait(300)); }
      dim.remove(); var fl = el('<div class="flash"></div>'); D.body.appendChild(fl); K.anim(fl, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 260 }).then(function () { fl.remove(); }); if (F.calm) fl.remove(); F.snd('big'); F.combo(11); F.burst(b[0], b[1], { n: 44, spread: 280, colors: [Mon.color(fm), '#ffd23e', '#fff', '#ff5f93'] }); F.shake(s, 14);
      rf.getAnimations && rf.getAnimations().forEach(function (q) { q.cancel(); }); K.away(rf, fm, 'spin'); starFly(n, up, s0, m); $$('.fans > i', s).forEach(function (f, i) { K.anim(f, [{ transform: 'none' }, { transform: 'translateY(-60%)' }, { transform: 'none' }], { duration: 340, iterations: 3, delay: i * 60 }); });
      K.anim(g, [{ transform: g.style.transform, opacity: 1 }, { transform: 'translate(' + (to + 60) + 'px,-60%) rotate(20deg) scale(.5)', opacity: 0 }], { duration: 360, delay: 160, fill: 'both' }).then(function () { g.remove(); }); await w.ms(420); s.classList.remove('ko'); tm.style.visibility = ''; $$('.rt', tm).forEach(function (e, i) { face(e, 'happy', i % 2 ? 'wave' : 'cheer'); }); F.snd('win'); g.remove();
    }
    /* 今天的五張小卡片：看得到誰長了星星 */
    async function board() {
      if (!foe.isConnected) return; foe.style.display = 'none'; clean(); var h = G.q.map(function (m) { var o = rec(st, m), nu = G.up.indexOf(key(m)) >= 0; return '<span class="rcard mini' + (o.s > 3 ? ' gold' : '') + '" data-s="' + (nu ? o.s - 1 : -1) + '">' + eq(m, m.c) + slots(nu ? o.s - 1 : o.s) + '</span>'; }).join(''), b, C;
      pan.className = 'rpan end'; var tt = G.up.some(function (k) { return st.sum[k].s > 3; }) ? T.gold : G.up.length ? T.stars : T.won; pan.innerHTML = '<div class="rtt">' + K.zyLine(tt) + '</div><div class="rcs">' + h + '</div><button type="button" class="go huge" data-next aria-label="往下走"><b>➜</b></button>'; tm.classList.add('mid'); b = $('.go', pan); C = $$('.mini', pan); K.refit();
      var ok = new Promise(function (r) { b.onclick = function () { F.snd('page'); r(); }; }); K.say(T.won + (tt === T.won ? '' : tt));
      (async function () { for (var i = 0; i < C.length; i++) { var k = +C[i].getAttribute('data-s'); K.anim(C[i], [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 240 }); await w.ms(140); if (k >= 0 && $$('.sts > svg', C[i])[k]) { $$('.sts > svg', C[i])[k].outerHTML = star(1, 'nu'); F.combo(i * 2); } await w.ms(90); } })().catch(function () {});
      await w(ok);
    }
  };
  root.G1Ring = R;
})(window);
