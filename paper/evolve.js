/* =====================================================================
   隔很久還記得（外掛）：這個遊戲裡最爽的事，不是今天寫對，是「好幾天沒寫，還寫得出來」。
     快忘記的人  首頁：今天誰快要忘記了（蓋著棉被，只看得到注音）→ 寫對會變成什麼（剪影）。秀出來的人今天的考卷一定會考（Game.want）
     進化        升到 Lv.3、Lv.5、Lv.6，而且是隔了幾天還記得 → 一次性的進化畫面（約 1.7 秒，點一下跳過）：
                 上次寫的字 → 中間過了幾個晚上（月亮）→ 剪影發光 → 長出新裝備 → 喊新招式。
                 四種演法（蛋、旋風、打雷、打鐵）照日期輪流；一張考卷最多演兩次，其他的在收尾的團體照裡一起變
     冒牌貨      改錯字：冒牌字戴著假鬍子混進句子裡。寫的時候，孩子圈哪個字，哪個字就被貼上鬍子（圈錯也一樣，不透露對錯）；
                 交卷以後真的冒牌字才從句子裡跳出來，正牌隊員扯掉他的鬍子，孩子的筆跡補回句子裡
     完全體      合體密碼（code.js）一次全對 → Game.cur.power → 收尾換成完全體：巨人長出翅膀，孩子自己畫一筆把招式放出去。
                 火焰、海浪、雷電、星星四種，照日期輪流（顏色、翅膀、招式、頭目怎麼飛走都不一樣），集到的徽章會留著
     名冊        「最久隔幾天還記得」（亮的月亮）、下一次要隔幾天（虛線的月亮）；記最久的三個站在月亮台上
   存了什麼：隊員 far＝最久隔幾天還寫對（crew.team[key].far）；Game.store.evo＝{ full: { 0～3 哪一種完全體: 哪天拿到 } }
   給 code.js 用的：Evo.theme(哪天)、Evo.giant(格子大小, 隊員…)、Evo.moons(幾天)、Evo.far(隊員, 幾天)
   樣式在 evolve.css。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', LV = [3, 5, 6], E = window.Evo = {}, bag = G.store.evo = G.store.evo || { full: {} };
  function pa(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function svg(vb, h, c) { return '<svg class="' + (c || '') + '" viewBox="' + vb + '" aria-hidden="true">' + h + '</svg>'; }
  function calm(a, b) { return F.calm ? a : b; }
  function pop(e, ms) { return G.anim(e, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: ms || 260, easing: 'ease-out' }); }

  /* ---------- 月亮：一個月亮＝過了一個晚上 ---------- */
  var MOON = 'M4 -11A11.5 11.5 0 1 0 11 5A9 9 0 0 1 4 -11Z';
  E.moon = function (n, cls) { return '<span class="moonN ' + (cls || '') + '">' + svg('-14 -14 28 28', pa(MOON, 'currentColor', INK, 2.4)) + (n ? '<b>' + n + '</b>' : '') + '</span>'; };
  E.moons = function (n, max) { var h = '', i; for (i = 0; i < Math.min(n, max || 7); i++) h += '<i style="--i:' + i + '">' + svg('-14 -14 28 28', pa(MOON, '#ffd23e', INK, 2.6)) + '</i>'; return '<span class="moons">' + h + '</span>'; };
  E.far = function (o, gap) { if (o && gap > (o.far || 0)) { o.far = gap; G.save(); return true; } return false; };

  /* ---------- 四種完全體（照日期輪流） ---------- */
  var TH = [
    { n: '火焰', c: '#ff6a2b', c2: '#ffd23e', mv: '太陽火球！', wing: 'M.5 -2.5C1.3 -4.2 2.5 -4 2.9 -5.6C3.7 -4.9 3.5 -4.3 3.9 -3.8C4.4 -4.2 4.5 -4.7 4.5 -5.1C5.5 -3.7 5.2 -2.7 4.5 -1.9C4.8 -1.9 5.1 -2 5.3 -2.3C5 -.8 3.3 -.3 .7 -1.1Z', ico: 'M0 -20C6 -12 16 -6 14 6C13 15 6 19 0 19C-6 19 -14 15 -14 5C-14 -1 -9 -4 -8 -10C-4 -7 -3 -4 -3 -2C1 -7 2 -13 0 -20Z' },
    { n: '海浪', c: '#1fa2ea', c2: '#bdf0ff', mv: '海嘯大浪！', wing: 'M.5 -.8C2 -.5 3.1 -1.4 3.2 -2.8C3.3 -4.3 4.5 -5.2 5.7 -4.5C5 -4.5 4.6 -3.8 5 -3.3C5.4 -2.8 5.9 -3 6 -3.4C6.2 -1.2 4 .7 .7 .2Z', ico: 'M-19 12C-14 12 -12 6 -11 0C-9 -12 4 -18 14 -10C7 -11 3 -6 6 -1C8 3 13 2 15 -1C17 8 10 14 2 14L-19 14Z' },
    { n: '雷電', c: '#7a4bff', c2: '#ffe14d', mv: '閃電長槍！', wing: 'M.5 -2.3L2.5 -4.9L2.7 -3.8L4.4 -5.5L4 -3.9L5.7 -4.3L3.9 -2.3L5 -2.1L.7 -.8Z', ico: 'M5 -20L-13 3L-2 3L-7 20L14 -5L2 -5Z' },
    { n: '星星', c: '#ff6fc1', c2: '#fff0a8', mv: '巨人彈指！', wing: 'M.5 -2.2C1 -5 4.3 -6 5 -4.3C5.4 -3.1 4.2 -2.3 3.4 -2.1C4.8 -1.9 4.9 -.4 3.8 0C2.6 .4 1 -.6 .5 -1.6Z', ico: 'M0 -20L5.6 -6.6L20 -5.6L9 3.8L12.4 18L0 10.4L-12.4 18L-9 3.8L-20 -5.6L-5.6 -6.6Z' }];
  TH.forEach(function (t, i) { t.k = i; });
  E.theme = function (d) { return TH[((d % 4) + 4) % 4]; };
  E.icon = function (t, cls) { return svg('-24 -24 48 48', pa(t.ico, t.c, INK, 3.4) + (t.k === 1 ? '' : pa(t.ico, t.c2, 0, 0, ' transform="translate(0 2) scale(.5)"')), cls); };
  /* 集到的完全體徽章 */
  function forms(now) { var tom = E.theme(G.today + 1).k; return '<div class="forms" aria-label="完全體徽章">' + TH.map(function (t) { var on = bag.full[t.k] !== undefined; return '<span class="' + (on ? 'on' : '') + (now && bag.full[t.k] === G.today ? ' new' : '') + (now && t.k === tom ? ' tom' : '') + '" style="--c:' + t.c + '"><i>' + E.icon(t) + '</i><small>' + (now && t.k === tom ? '明天' : on ? t.n : '？') + '</small></span>'; }).join('') + '</div>' + (now ? '<p class="formsT">' + ((G.cur && G.cur.turns || {}).fin === 'punch' ? '每一拳都一次打中' : '合體密碼寫對') + '，就變身成完全體。一天一種，集滿四種！</p>' : ''); }

  /* ---------- 巨人：頭、身體、腿、手、拳頭、腳（和 app.js 的合體同一個姿勢） ---------- */
  var POSE = [[0, -3.42, 1.4], [-0.56, -2.3, 1], [0.56, -2.3, 1], [-0.66, -0.42, 1], [0.66, -0.42, 1], [-1.6, -2.5, 1], [1.6, -2.62, 1], [2.6, -3.15, 1.4], [-2.55, -1.85, 1.4], [-0.52, -1.36, 1], [0.52, -1.36, 1], [-1, 0.45, 1.25], [1, 0.45, 1.25]];
  E.HOLE = [7, 8, 11, 12]; // 合體密碼補的地方：右拳、左拳、兩隻腳
  function part(m, x) { x = Object.assign({ mood: 'happy', still: true }, x, { board: false }); return m ? G.spr(m, x) : G.capSvg(x); }
  E.part = part;
  /* o：{ t 哪一種, at: { 第幾格: 隊員 }（合體密碼補上的）, hole: [還空著的格子], rest: [其他隊員], full 長翅膀 } */
  E.giant = function (u, o) {
    var t = o.t, k = 0, at = o.at || {}, hole = o.hole || [], W = pa(t.wing, t.c, INK, 0.2) + pa(t.wing, t.c2, 0, 0, ' transform="translate(.9 -.7) scale(.62)"');
    return '<div class="giant" style="--u:' + u.toFixed(1) + 'px;--gc:' + t.c + '"><svg class="hull" viewBox="-4 -5 8 7"><g class="wing">' + W + '<g transform="scale(-1 1)">' + W + '</g></g><g fill="none" stroke-linecap="round" stroke-linejoin="round">' + [[INK, 0.2], ['var(--gc)', 0]].map(function (z) { return '<path style="stroke:' + z[0] + '" stroke-width="' + (1.2 + z[1]) + '" d="M-.55 -1.3L-1 .5M.55 -1.3L1 .5M0 -2.3L-1.7 -2.45L-2.5 -1.85M0 -2.3L1.7 -2.55L2.55 -3.15"/><path style="stroke:' + z[0] + '" stroke-width="' + (2 + z[1]) + '" d="M0 -2.2L0 -1.4"/><path style="stroke:' + z[0] + '" stroke-width="' + (1.7 + z[1]) + '" d="M0 -3.45l0 .01"/>'; }).join('') + '</g></svg>'
      + POSE.map(function (z, i) { var h = hole.indexOf(i) >= 0, m = i ? at[i] || (h || !o.rest.length ? null : o.rest[k++ % o.rest.length]) : null; return i && !m && !h ? '' : '<span data-k="' + i + '" class="' + (h ? 'gap2' : '') + '" style="left:' + z[0] * u + 'px;top:' + z[1] * u + 'px;height:' + z[2] * u * (m && (m.kd === 'num' || m.words) && i !== 7 ? 0.95 : 1.32) + 'px;z-index:' + (i ? at[i] || h ? 3 : 2 : 4) + '">' + (h ? '' : part(m, o.full && !i ? { lv: 6 } : {})) + '</span>'; }).join('') + '</div>';
  };

  /* =====================================================================  首頁：快忘記的人  ===================================================================== */
  /* 今天快忘記的卡，寫對會長出新裝備的排前面（會進化的最前面，再來是隔最久的）。挑寫字、計算的卡，還有已經是隊員的卡，一科最多 2 張 */
  var AS = { spot: 'gai', pick: { cn: 'tian', ma: 'sel' } };
  function due(s) {
    var st = G.st, d = G.today, own = {}; G.team().forEach(function (o) { own[o.id] = o; }); if (!st) return [];
    return REVIEW_BANK.cards.filter(function (c) { var r = st.cards[c.id]; return r && c.s === s && (c.type === 'write' || c.type === 'num' || own[c.id] && AS[c.type]) && r.due <= d && r.last < d && SRS.unitOn(st, c.u, c.later); }).map(function (c) {
      var r = st.cards[c.id], o = own[c.id], to = Math.min(6, r.b + 1), as = c.type === 'num' ? 'num' : c.type === 'write' ? Twins.turn(st, c, d) : AS[c.type][s] || AS[c.type]; return { id: c.id, as: as, c: c, o: o, s: s, to: to, gap: d - r.last, up: to > (o ? o.lv : 0), evo: LV.indexOf(to) >= 0 && d - r.last > 1 && to > (o ? o.lv : r.b) };
    }).filter(function (x) { return x.up; }).sort(function (a, b) { return b.evo - a.evo || b.to - a.to || b.gap - a.gap; });
  }
  /* 真的排得進今天考卷的才算數（畫面上說會來，就一定會來） */
  function soon(s) {
    var rv = G.back(s).map(function (r) { return { id: r.id, as: r.as }; }), l = due(s).slice(0, 6), pick = [], i, x, f, paper;
    for (i = 0; i < l.length && pick.length < 2; i++) { x = l[i]; if (rv.some(function (r) { return r.id === x.id; })) { x.rev = true; pick.push(x); continue; } f = rv.concat(pick.filter(function (p) { return !p.rev; }), x); paper = G.make(s, f, 4242 + G.today); if (paper.items.some(function (it) { return it.id === x.id; }) && pick.every(function (p) { return paper.items.some(function (it) { return it.id === p.id; }); })) pick.push(x); }
    return pick;
  }
  G.want = function (s) { return soon(s).filter(function (x) { return !x.rev; }).map(function (x) { return { id: x.id, as: x.as }; }); };
  /* 剪影：不是那個字的形狀（不能洩題），只看得到會長出什麼裝備 */
  var BLOB = [[[30, 8], [70, 8]], [[14, 24], [86, 24]], [[7, 42], [93, 42]], [[8, 60], [92, 60]], [[15, 78], [85, 78]], [[30, 92], [70, 92]]];
  function blob(id) { var n = [].reduce.call(id, function (a, c) { return a + c.charCodeAt(0); }, 0), w = [1, 0.72, 0.86][n % 3], t = [0, 0, 1][n % 3]; return BLOB.map(function (s, i) { var k = t ? 0.6 + i * 0.09 : w; return s.map(function (p) { return [50 + (p[0] - 50) * k, p[1]]; }); }); } // 三種身材，才不會每個都一樣
  /* 臉上的字一樣的題目（好幾張卡都是「萬」）算同一個：最近一次寫到牠是哪一天。4 天前才寫過，就不能說 10 天沒見；5 天以上才算好久 */
  var TAG = {}; function tag(c) { if (!TAG[c.id]) { var it = null, m = null; try { it = Paper.item(c, c.type === 'num' ? 'num' : 'zi'); m = it && Mon.of(it, 0); } catch (e) {} TAG[c.id] = c.s + (m && (m.belly || m.ch) || c.id); } return TAG[c.id]; }
  function met(z) { var t = tag(z.c), l = G.today - z.gap; REVIEW_BANK.cards.forEach(function (c) { var r = G.st.cards[c.id]; if (r && r.last > l && c.type === z.c.type && c.s === z.c.s && tag(c) === t) l = r.last; }); if (z.o && z.o.last > l) l = z.o.last; return G.today - l; }
  function long(l) { var own = []; return l.filter(function (z) { z.gap = met(z); var t = tag(z.c); if (z.gap < 5 || own.indexOf(t) >= 0) return false; own.push(t); return true; }); }
  G.on('home', function (x) {
    if (x.did.length || x.half || x.first && !Object.keys(G.st.cards).length) return; var cn = long(soon('cn')), ma = long(soon('ma')), n = x.small ? 2 : 3, l = (ma.length ? cn.slice(0, n - 1).concat(ma) : cn).slice(0, n), slip = $('.slip', x.app), at = $('.slip .story', x.app); if (!l.length || !at) return;
    var ev = l.every(function (z) { return z.evo; });
    var box = el('<div class="soon"><h3>好久不見！<b>寫對就' + (ev ? '進化' : '有新裝備') + '</b></h3><div class="soonRow">' + l.map(function (z, i) {
      var it = !z.o && Paper.item(z.c, z.c.type === 'num' ? 'num' : 'zi'), m = z.o || Object.assign({ id: z.id, k: z.id, d: 0 }, it ? Mon.of(it, 0) : { f: 'star' }); m = Object.assign({}, m, { id: z.id });
      return '<button type="button" class="sn' + (z.evo ? ' ev' : '') + '" style="--i:' + i + '" aria-label="' + z.gap + ' 天沒寫，寫對就升到 ' + z.to + ' 級"><span class="sj s-' + z.s + '">' + Paper.SUBJ[z.s] + '</span><span class="za">' + G.nap(m) + '</span><em></em><span class="zb2">' + Crew.svg(blob(z.id), { lv: z.to, col: '#000', still: true }) + '<b>？</b></span><small>' + E.moons(z.gap, x.small ? 4 : 6) + z.gap + ' 天沒見</small></button>';
    }).join('') + '</div></div>'); slip.classList.add('hs'); at.insertAdjacentElement('afterend', box);
    $$('.sn', box).forEach(function (b, i) { b.onclick = function () { var z = l[i]; F.snd('wake'); F.shake($('.za', b), 6); G.anim($('.zb2', b), [{ transform: 'none' }, { transform: 'scale(1.22) rotate(-6deg)' }, { transform: 'none' }], { duration: 420 }); G.sayAt($('.za', b), '呼……' + Paper.SUBJ[z.s] + '考卷寫對我，<br>我就長出' + Crew.GEAR[z.to].n + '！', 2200); }; });
  });

  /* =====================================================================  冒牌貨  ===================================================================== */
  function x0(cx, cy, r) { return pa('M' + (cx - r) + ' ' + (cy - r) + 'L' + (cx + r) + ' ' + (cy + r) + 'M' + (cx + r) + ' ' + (cy - r) + 'L' + (cx - r) + ' ' + (cy + r), 0, INK, 4); }
  function stache(a) { return '<g transform="translate(60 60) rotate(' + (a || 0) + ')">' + pa('M0 7C-8 -1 -26 1 -28 17C-18 12 -9 19 0 12C9 19 18 12 28 17C26 1 8 -1 0 7Z', '#7a4b2a', INK, 3.4) + '</g>'; }
  function fkFace(m) {
    if (m === 'hit' || m === 'flat' || m === 'sleep' || m === 'happy') return '<circle cx="45" cy="42" r="12" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="75" cy="42" r="12" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' + x0(45, 42, 5) + x0(75, 42, 5) + '<ellipse cx="60" cy="66" rx="6" ry="7" fill="#c2314c" stroke="' + INK + '" stroke-width="3"/>';
    var s = m === 'scared', px = s ? 0 : 4; return [45, 75].map(function (X) { return '<circle cx="' + X + '" cy="42" r="14" fill="#bfe6ff" stroke="' + INK + '" stroke-width="4"/><g class="mpup"><circle cx="' + (X + px) + '" cy="43" r="' + (s ? 3.4 : 5.4) + '" fill="' + INK + '"/></g>' + (s ? '' : pa('M' + (X - 13) + ' ' + (X < 60 ? 24 : 29) + 'L' + (X + 13) + ' ' + (X < 60 ? 29 : 24), 0, INK, 4.5)); }).join('') + '<ellipse cx="60" cy="54" rx="6.5" ry="8" fill="#ffb39a" stroke="' + INK + '" stroke-width="3"/>' + stache(s ? 16 : 0) + (s ? pa('M99 20c5 8 6 13 0 14c-6 0 -6 -6 0 -14Z', '#8fdcfa', INK, 2.4, ' class="msweat"') : '');
  }
  function fkSvg(s, m, o) {
    var t = function (w, c) { return '<text x="60" y="92" text-anchor="middle" font-size="96" fill="' + (w ? c : INK) + '"' + (w ? ' stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"' : '') + '>' + s.fake + '</text>'; };
    return '<svg class="mon fk m-' + m + (o.still ? ' still' : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="-6 -24 132 146" data-m="' + m + '" aria-hidden="true"><g class="mb">' + pa('M16 74C4 76 0 88 8 94M104 74C116 72 122 60 114 54', 0, INK, 8) + pa('M42 96L40 112L32 112M78 96L80 112L88 112', 0, INK, 7) + t(24, INK) + t(15, '#dccff7') + t(0) + '<g class="mf">' + fkFace(m) + '</g></g></svg>';
  }
  E.fake = function (ch, m) { return fkSvg({ fake: ch }, m || 'smirk', {}); };
  /* 有 fake 的字怪＝冒牌字。表情變成被打中的時候，假鬍子飛出去 */
  var svg0 = Mon.svg, mood0 = Mon.mood;
  Mon.svg = function (s, m, o) { return s && s.fake ? fkSvg(s, m || 'idle', o || {}) : svg0(s, m, o); };
  Mon.mood = function (e, m) {
    var v = e && (e.matches && e.matches('svg.mon') ? e : e.querySelector('svg.mon')); if (!v || !v.classList.contains('fk')) return mood0(e, m); var was = v.getAttribute('data-m'); if (was === m) return;
    if ((m === 'hit' || m === 'flat') && was !== 'hit' && was !== 'flat' && !v.hasAttribute('data-off')) off(v); $('.mf', v).innerHTML = fkFace(m); v.classList.remove('m-' + was); v.classList.add('m-' + m); v.setAttribute('data-m', m);
  };
  function off(v, to) { var a = F.at(v), w = v.getBoundingClientRect().width; v.setAttribute('data-off', 1); F.snd('squeak'); return F.fly(el('<div style="width:' + Math.max(44, w * 0.62) + 'px">' + Crew.FAKE + '</div>'), a, to || [a[0] + (a[0] > innerWidth / 2 ? -150 : 150), a[1] - 150], { ms: 640, arc: 90, spin: 620, scale: 0.8, ease: 'ease-out' }); }

  /* 考卷上：每個句子都有可能，圈了誰就幫誰貼鬍子 */
  G.on('write', function (x) {
    x.sh.paper.secs.forEach(function (sec) {
      var gai = sec.type === 'gai'; if (!gai && sec.type !== 'tian') return; $('.items', sec.el).insertAdjacentHTML('beforebegin', '<div class="impo"><span>' + [0, 1, 2].slice(0, gai ? 3 : 2).map(function () { return E.fake('？', 'smirk'); }).join('') + '</span><b>' + (gai ? '冒牌字混進來了，把他圈出來！' : '只有一個是正牌，別被騙了！') + '</b></div>');
    });
    x.sh.q.forEach(function (q) { if (q.it.type !== 'gai') return; $$('.gc', q.el).forEach(function (g) { g.addEventListener('click', function () { if (!x.sh.locked) tags(q, true); }); }); tags(q); });
  });
  function tags(q, act) { // 圈到的字貼上鬍子：先大大貼一下，再縮到旁邊，不擋字
    $$('.gc', q.el).forEach(function (g) { var on = +g.getAttribute('data-g') === q.pick, t = $('.stk', g); if (!on && t) t.remove(); if (on && !t) { t = el('<span class="stk">' + Crew.FAKE + '</span>'); g.appendChild(t); if (act) { F.snd('squeak'); G.anim(t, [{ transform: 'translate(0,-46px) scale(2.6) rotate(-30deg)', opacity: 0 }, { transform: 'translate(0,0) scale(2.2)', opacity: 1, offset: 0.35 }, { transform: 'translate(0,0) scale(2.2)', offset: 0.65 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); } } });
  }
  function badG(q) { return $('.gc[data-g="' + q.it.bad + '"]', q.el); }
  /* 交卷：冒牌字自己從句子裡跳出來 */
  G.on('face', async function (x) {
    var q = x.q, it = q.it, c = q.cells[0], ch, g, r; if (it.type !== 'gai' && it.type !== 'tian' || !c) return;
    if (it.type === 'gai') ch = it.wrong; else { r = q.res.boxes[0]; ch = r.as && r.as !== it.ans && it.opts.indexOf(r.as) >= 0 ? r.as : it.opts.filter(function (o) { return o !== it.ans; })[0]; } if (!ch) return; c.m = Object.assign({}, c.m, { fake: ch });
    g = it.type === 'gai' && badG(q); if (!g || g.classList.contains('hole3')) return; var n = el('<div class="fkfly">' + ch + '</div>'), from = F.at(g), cp = $('.stk', g); if (cp) cp.remove(); g.classList.add('hole3'); F.snd('boing'); if (!F.calm) { F.fly(n, from, c.el, { ms: G.cur.fast ? 120 : 240, arc: 60, scale: 1.7 }); await F.wait(G.cur.fast ? 40 : 130); }
  });
  /* 寫對、訂正好：孩子自己的字補回句子裡 */
  function heal(q, ink) { var g = q.it.type === 'gai' && badG(q); if (!g || !ink || $('.mine', g)) return; g.classList.add('hole3'); g.insertAdjacentHTML('beforeend', '<span class="mine">' + Pad.svg(ink, { width: 7, color: '#2563c9' }) + '</span>'); pop($('.mine', g), 320); $$('.stk', q.el).forEach(function (s) { s.remove(); }); }
  G.on('lost', async function (x) { // 圈錯人：被冤枉的那個把鬍子抖掉
    var q = x.q, g = q.it.type === 'gai' && q.pick !== null && q.pick !== q.it.bad && $('.gc[data-g="' + q.pick + '"]', q.el), t = g && $('.stk', g); if (!t) return; t.remove(); var a = F.at(g); F.shake(g, 6); F.fly(el('<div style="width:56px">' + Crew.FAKE + '</div>'), a, [a[0] + 60, a[1] + 120], { ms: 460, arc: 40, spin: 200, scale: 0.7 }); G.bubble(g, '我是真的啦！'); await G.pace(700); $$('.bub').forEach(function (b) { b.remove(); });
  });
  G.on('saved', function (x) { heal(x.q, x.q.pads[0].save()); });

  /* 正牌拆穿冒牌貨的三招（照日期換順序）。用完了就用平常的招式，被打中鬍子一樣會飛掉 */
  var FK = ['yank', 'mirror', 'blow'], pick0 = Moves.pick, run0 = Moves.run; Object.assign(Moves.LIST, { yank: { n: '扯鬍子！', only: 'fake' }, mirror: { n: '照妖鏡！', only: 'fake' }, blow: { n: '一口氣吹掉！', only: 'fake' } });
  Moves.pick = function (lv, o) { var n = o && o.fake ? (o.last || []).filter(function (k) { return FK.indexOf(k) >= 0; }).length : 9; return n < 3 ? FK[(n + G.today) % 3] : pick0(lv, o); };
  function go(e, fr, ms, o) { if (!e || F.calm) return Promise.resolve(); var a = e.animate(fr, Object.assign({ duration: ms, easing: 'ease-out', fill: 'forwards' }, o)); return new Promise(function (r) { a.onfinish = r; setTimeout(r, ms + 80); }); }
  function prop(h, x, y, w, ms) { var e = el('<div style="position:absolute;left:' + (x - w / 2) + 'px;top:' + (y - w / 2) + 'px;width:' + w + 'px">' + h + '</div>'); F.layer().appendChild(e); setTimeout(function () { e.remove(); }, ms); return e; }
  Moves.run = async function (name, A, B, o) {
    if (FK.indexOf(name) < 0 || F.calm) return run0.apply(this, arguments); var a = F.at(A), b = F.at(B), k = ((o || {}).k || 1) * 0.85, w = Math.max(60, Math.min(150, A.getBoundingClientRect().height)), d = b[0] < a[0] ? -1 : 1, x = b[0] - a[0] - d * w * 0.3, y = b[1] - a[1], v = $('svg.fk', B), p, T = function (X, Y, r, s) { return 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px) rotate(' + (r || 0) + 'deg) scale(' + (s || 1) + ')'; };
    if (Math.abs(x) < w * 0.25) x = d * w * 0.25;
    if (name === 'yank') { // 抓住鬍子，拉、拉、啪！
      F.snd('swish'); await go(A, [{ transform: 'none' }, { transform: T(x, y, d * 8) }], 150 * k); F.snd('squeak'); p = prop(Crew.FAKE, b[0], b[1] - w * 0.1, w * 0.62, 640 * k); if (v) { v.setAttribute('data-off', 1); $('.mf', v).innerHTML = fkFace('hit'); }
      go(p, [{ transform: 'none' }, { transform: T(-x * 0.35, 0, -d * 10, 1.25), offset: 0.3 }, { transform: T(-x * 0.2, 0, d * 6, 1.15), offset: 0.42 }, { transform: T(-x * 0.55, 0, -d * 12, 1.4), offset: 0.62, easing: 'ease-in' }, { transform: T(-x * 1.4, -w * 1.5, -d * 420, 0.7) }], 520 * k); setTimeout(function () { F.shake(B, 9); F.snd('squeak'); }, 160 * k);
      await go(A, [{ transform: T(x, y, d * 8) }, { transform: T(x * 0.55, y, -d * 14), offset: 0.3 }, { transform: T(x * 0.7, y, -d * 6), offset: 0.42 }, { transform: T(x * 0.32, y, -d * 24), offset: 0.62 }, { transform: T(x * 0.95, y - 4, d * 14, 1.12) }], 500 * k); return { out: 'spin' };
    }
    if (name === 'mirror') { // 舉起鏡子一照，偽裝就掉了
      F.snd('magic'); var m = [a[0] + d * w * 0.42, a[1] - w * 0.12]; p = prop(svg('-30 -34 60 84', pa('M0 24L0 46', 0, INK, 13) + pa('M0 24L0 46', 0, '#ffd23e', 7) + '<circle r="25" fill="#bdf0ff" stroke="' + INK + '" stroke-width="4"/><circle r="19" fill="#fff" opacity=".6"/>' + pa('M-10 -4L-2 -12M-8 6L8 -10', 0, '#fff', 4)), m[0], m[1], w * 0.55, 620 * k); pop(p, 160 * k); go(A, [{ transform: 'none' }, { transform: T(-d * w * 0.1, 0, -d * 8, 1.08) }], 200 * k); await F.wait(200 * k);
      var L = Math.sqrt(Math.pow(b[0] - m[0], 2) + Math.pow(b[1] - m[1], 2)) + w * 0.4, c = prop('', m[0], m[1], 10, 380 * k); c.style.cssText = 'position:absolute;left:' + m[0] + 'px;top:' + (m[1] - w * 0.45) + 'px;width:' + L + 'px;height:' + w * 0.9 + 'px;transform-origin:0 50%;rotate:' + Math.atan2(b[1] - m[1], b[0] - m[0]) + 'rad;background:linear-gradient(90deg,#fffbd0,#ffe14d99);clip-path:polygon(0 42%,100% 0,100% 100%,0 58%)'; go(c, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.5, offset: 0.5 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], 360 * k); F.shake(B, 8); await F.wait(230 * k); return { out: 'zap' };
    }
    F.snd('hug'); await go(A, [{ transform: 'none' }, { transform: T(-d * 6, 0, -d * 8, 1.28) }], 230 * k); F.snd('swish'); // 吸一大口氣，呼——
    [0, 1, 2].forEach(function (i) { p = prop(svg('-20 -20 40 40', '<circle cx="-6" cy="4" r="9" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="7" cy="-2" r="11" fill="#fff" stroke="' + INK + '" stroke-width="3"/><circle cx="0" cy="2" r="9" fill="#fff"/>'), a[0] + d * w * 0.35, a[1] - w * 0.1 + (i - 1) * 12, w * 0.34, 480 * k); go(p, [{ transform: 'scale(.4)', opacity: 1 }, { transform: T(x * 1.2, y, 0, 1.7), opacity: 0.1 }], 340 * k, { delay: i * 60 * k }); }); F.shake(B, 8);
    await go(A, [{ transform: T(-d * 6, 0, -d * 8, 1.28) }, { transform: T(d * 12, 0, d * 12, 0.92) }], 260 * k); return { out: 'up' };
  };

  /* =====================================================================  進化  ===================================================================== */
  function plan(q) { // 這一題是不是進化：盒子升到 3、5、6，而且隔了兩天以上
    if (q.ev !== undefined) return q.ev; var m = G.cur.joined.filter(function (j) { return j.o === q.mem; }).pop(), p = m && (m.from || q.b0); q.ev = null; if (!m || !p || p >= m.to || q.gap < 2 || LV.indexOf(m.to) < 0) return null;
    m.evo = q.ev = { o: m.o, from: p, to: m.to, gap: q.gap, was: q.was, show: (G.cur.evs = (G.cur.evs || 0) + 1) <= 1 /* 一張考卷只停下來大演一次，其他的在團體照裡變 */, n: G.cur.evs }; return q.ev;
  }
  G.evo = function (q) { var e = plan(q); return !!(e && e.show); };
  G.on('won', async function (x) {
    var q = x.q, me = G.cur, i; for (i = 0; i < 20 && !q.mem; i++) await F.wait(30); if (G.cur !== me || !q.mem) return; E.far(q.mem, q.gap); heal(q, q.pads[0].save()); var e = plan(q); if (!e || !e.show) return;
    await F.wait(calm(20, me.fast ? 200 : 480)); /* 等他跑到隊伍裡再進化 */ if (G.cur !== me) return; await show(e);
  });
  var SHOUT = { 3: ['大鐵鎚！', '升龍拳！'], 5: ['閃電！', '瞬間移動！'], 6: ['皇冠光波！', '變大！'] };
  async function show(e) {
    var o = e.o, sty = (G.today + e.n) % 4 || (e.o.kd === 'num' ? 1 : 0), done, skip = new Promise(function (r) { done = r; }), cut = false, wide = o.kd === 'num' || o.words, g = Crew.GEAR[e.to], fx = el('<div class="evo e' + sty + '"><div class="evR"></div><div class="evTop"><span class="evOld">' + (e.was && o.kd !== 'num' ? Pad.svg(e.was[1], { width: 6 }) : '<i class="cal">✓</i>') + '<small>' + e.gap + ' 天前</small></span>' + E.moons(e.gap, 8) + '<span class="evOld now">' + (o.kd !== 'num' ? Pad.svg(o.ink, { width: 6 }) : '<i class="cal">✓</i>') + '<small>今天</small></span></div><h2>隔 ' + e.gap + ' 天，還記得！</h2><div class="evC' + (wide ? ' wide' : '') + '"><div class="evMe sil">' + G.spr(o, { lv: e.from, mood: 'happy', still: true }) + '</div></div><div class="evB"><i>' + g.svg + '</i><b>Lv.' + e.to + '</b>' + g.n + '</div></div>');
    fx.onpointerdown = function (ev) { ev.stopPropagation(); cut = true; done(); }; $$('.lvup,.bub,.mvn').forEach(function (z) { z.remove(); }); document.body.appendChild(fx); var C = $('.evC', fx), M = $('.evMe', fx); function gone() { return cut || !fx.isConnected; } function w(ms) { return Promise.race([F.wait(calm(ms * 0.4, ms)), skip]); }
    F.snd('magic'); G.anim(M, [{ transform: 'translateY(40vh) scale(.2)' }, { transform: 'translateY(-16px) scale(1.06)', offset: 0.75 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); await w(e.n < 2 ? 360 : 220);
    if (!gone() && !F.calm) await Promise.race([STY[sty](C, M, w, gone), skip]);
    if (!gone()) { fx.classList.add('lit'); F.snd('big'); F.snd('crown'); M.classList.remove('sil'); M.innerHTML = G.spr(o, { lv: e.to, mood: 'happy', cls: 'cheer' }); var a = F.at(C); F.burst(a[0], a[1], { n: 22, spread: 240, colors: ['#ffd23e', '#fff', Mon.color(o)] }); G.anim(M, [{ transform: 'scale(.7)' }, { transform: 'scale(1.3,1.36)' }, { transform: 'scale(.95)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); await w(e.n < 2 ? 320 : 400); }
    if (!gone() && e.n < 2) { G.shoutName(SHOUT[e.to][(o.d + o.k.length + G.today) % 2], [innerWidth / 2, C.getBoundingClientRect().top + 24], 0); F.snd('swish'); G.anim(M, [{ transform: 'none' }, { transform: 'translateX(-20px) rotate(-12deg)', offset: 0.3 }, { transform: 'translateX(34px) rotate(12deg) scale(1.14)', offset: 0.6 }, { transform: 'none' }], { duration: 480 }); await w(520); }
    $$('.mvn').forEach(function (m) { m.remove(); }); fx.classList.add('bye'); setTimeout(function () { fx.remove(); }, 160); var s = $$('.squad .sl').filter(function (z) { return z.classList.contains('on'); }); if (s.length) F.bump(s[s.length - 1], 1.4); await F.wait(calm(10, 120));
  }
  /* 四種進化的演法 */
  var STY = [
    async function (C, M, w, gone) { // 蛋：敲三下，裂開
      var e = el('<div class="egg">' + svg('-50 -64 100 128', '<g class="t">' + pa('M-40 8C-42 -26 -20 -60 0 -60C20 -60 42 -26 40 8L26 -4L14 10L0 -4L-14 10L-26 -4Z', '#fff6dc', INK, 4) + '</g><g class="b">' + pa('M-40 8L-26 -4L-14 10L0 -4L14 10L26 -4L40 8C40 40 20 58 0 58C-20 58 -40 40 -40 8Z', '#fff6dc', INK, 4) + '</g>') + '</div>'), i; C.appendChild(e); for (i = 0; i < 3 && !gone(); i++) { F.snd('squeak'); F.shake(e, 7 + i * 5); await w(130); } if (gone()) return;
      F.snd('splat'); go($('.t', e), [{ transform: 'none' }, { transform: 'translate(20px,-90px) rotate(50deg)', opacity: 0 }], 260); go($('.b', e), [{ transform: 'none' }, { transform: 'translate(-10px,50px)', opacity: 0 }], 260); setTimeout(function () { e.remove(); }, 270);
    },
    async function (C, M, w) { // 旋風：轉成一團
      var e = el('<div class="egg">' + Moves.ART.ring + '</div>'); C.appendChild(e); F.snd('swish'); go(e, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], 480); setTimeout(function () { F.snd('swish'); }, 200); await go(M, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return { transform: 'translateY(' + -i * 5 + 'px) scaleX(' + (i % 2 ? -1 : 1) + ')' }; }), 460, { easing: 'ease-in', fill: 'none' }); e.remove();
    },
    async function (C, M, w, gone) { // 打雷：左一道、右一道
      for (var i = 0; i < 2 && !gone(); i++) { var e = el('<div class="evBolt" style="left:' + (i ? 70 : 6) + '%">' + Moves.ART.bolt + '</div>'); C.appendChild(e); F.snd('hit'); F.shake(C, 12); go(e, [{ opacity: 0, transform: 'translateY(-60px) scaleY(.4)' }, { opacity: 1, transform: 'none', offset: 0.3 }, { opacity: 0 }], 230); M.classList.toggle('neg'); await w(210); } M.classList.remove('neg');
    },
    async function (C, M, w, gone) { // 打鐵：敲兩下，火花四濺
      for (var i = 0; i < 2 && !gone(); i++) { var e = el('<div class="evHam">' + Moves.ART.hammer + '</div>'); C.appendChild(e); go(e, [{ transform: 'rotate(50deg)' }, { transform: 'rotate(66deg)', offset: 0.4, easing: 'ease-in' }, { transform: 'rotate(-34deg)' }], 200); await w(200); if (gone()) return; F.snd('stamp'); var a = F.at(M); F.burst(a[0], a[1] - 30, { n: 10, colors: ['#ffd23e', '#ff7b3a'], spread: 150 }); G.anim(M, [{ transform: 'scale(1.25,.6)' }, { transform: 'none' }], { duration: 160 }); await w(60); e.remove(); }
    }];

  /* 收尾：團體照裡標出進化的人；剛剛沒演到的，在照片裡一個一個變 */
  G.on('end', async function (x) {
    var me = G.cur, l = me.joined.filter(function (j) { return j.evo; }), i, p, e; if (me.power) { var c = $('.photo figcaption', x.loot), t = E.theme(G.today); c.insertAdjacentHTML('beforeend', '<b class="fullTag" style="--c:' + t.c + '">' + t.n + '完全體</b>'); }
    if (Object.keys(bag.full).length) $('.photo', x.loot).insertAdjacentHTML('afterend', forms(true));
    l = l.map(function (j) { var b = $$('.pm[data-k]', x.loot).filter(function (z) { return z.getAttribute('data-k') === j.o.k; })[0], g = b && $('em', b); if (!b) return null; if (!g) { b.insertAdjacentHTML('afterbegin', '<em></em>'); g = $('em', b); } g.className = 'ev'; g.innerHTML = '進化・' + j.evo.gap + ' 天'; if (!j.evo.show) { b.classList.add('sil2'); return b; } return null; }).filter(Boolean);
    if (!l.length) return; /* 收在下面的時候，打開才演 */ (window.Tempo ? Tempo.later : function (f) { f(); })(async function () { await F.wait(500); for (i = 0; i < l.length; i++) { p = l[i]; if (!p.isConnected || G.cur !== me) return; p.classList.remove('sil2'); e = F.at(p); F.snd('coin'); F.burst(e[0], e[1], { n: 10, spread: 80, colors: ['#ffd23e', '#fff'] }); pop(p, 280); await F.wait(calm(20, 360)); } });
  });

  /* =====================================================================  完全體  ===================================================================== */
  var SHOT = [
    svg('-40 -40 80 80', pa('M-34 0C-44 -14 -24 -16 -30 -30C-14 -22 -8 -36 8 -28C28 -24 36 -8 30 8C26 26 6 34 -10 28C-14 36 -28 30 -26 20C-38 22 -40 8 -34 0Z', '#ff6a2b', INK, 4) + '<circle cx="6" cy="0" r="15" fill="#ffd23e"/><circle cx="9" cy="-3" r="7" fill="#fff"/>'),
    svg('-40 -40 80 80', pa('M-38 28C-26 26 -24 6 -16 -10C-6 -32 22 -36 36 -14C24 -20 12 -12 16 0C20 10 32 8 36 2C38 20 24 30 8 30Z', '#1fa2ea', INK, 4) + pa('M-14 18C-8 2 -2 -14 14 -20', 0, '#bdf0ff', 6)),
    svg('-60 -30 120 60', pa('M-56 -6L-8 -12L-14 -1L20 -12L16 -3L56 0L8 14L14 3L-26 14L-20 3Z', '#ffe14d', INK, 4)),
    svg('-40 -40 80 80', pa('M0 -34L9 -11L34 -9L15 6L21 31L0 18L-21 31L-15 6L-34 -9L-9 -11Z', '#fff0a8', INK, 4))];
  var RING = svg('-60 -30 120 60', '<ellipse rx="52" ry="20" fill="none" stroke="' + INK + '" stroke-width="22"/><ellipse rx="52" ry="20" fill="none" stroke="#ff5c4d" stroke-width="14"/><ellipse rx="52" ry="20" fill="none" stroke="#fff" stroke-width="14" stroke-dasharray="24 24"/>'), SEA = svg('0 0 800 200', [['#1fa2ea', 90, 34, INK, 6], ['#6fd0ff', 132, 92, 0, 0]].map(function (z) { var d = 'M-20 230L-20 ' + z[1], x; for (x = -20; x < 820; x += 210) d += 'C' + (x + 60) + ' ' + z[1] + ' ' + (x + 60) + ' ' + z[2] + ' ' + (x + 120) + ' ' + z[2] + 'C' + (x + 176) + ' ' + z[2] + ' ' + (x + 150) + ' ' + z[1] + ' ' + (x + 210) + ' ' + z[1]; return pa(d + 'L820 230Z', z[0], z[3], z[4]); }).join(''), 'sea');
  G.on('finale', async function (x) {
    var me = G.cur; if (!me.power) return; var t = E.theme(G.today), b = G.boss(G.today), u = Math.min(innerWidth * 0.084, innerHeight * 0.07), seen = [], fast = false, rest, at = me.code || {};
    G.sh.q.forEach(function (q) { if (q.mem && seen.indexOf(q.mem) < 0) seen.push(q.mem); }); if (!seen.length) return; rest = seen.filter(function (o) { return !Object.keys(at).some(function (k) { return at[k].k === o.k; }); }); if (!rest.length) rest = seen;
    bag.full[t.k] = G.today; G.save();
    var fx = el('<div class="finale full th' + t.k + '"><div class="rays"></div>' + (t.k === 3 ? '<div class="bigMoon">' + svg('-14 -14 28 28', pa(MOON, '#ffe14d', INK, 1.2)) + '</div>' : '') + '<div class="ground"></div>' + E.giant(u, { t: t, at: at, rest: rest, full: true }) + '<div class="king">' + Mon.svg(b, 'smirk', { crown: true }) + '</div><svg class="evTrace"><path class="gd"/><path class="ln"/></svg><h2></h2><p class="fh"></p></div>'); document.body.appendChild(fx);
    var g = $('.giant', fx), K = $('.king', fx), T = $('h2', fx), H = $('.fh', fx), ln = $('.ln', fx), gd = $('.gd', fx); fx.style.setProperty('--c', t.c); fx.style.setProperty('--c2', t.c2);
    function gone() { return G.cur !== me || !fx.isConnected; } function w(ms) { return F.wait(ms * (F.calm ? 0.3 : fast ? 0.35 : 1)); } function title(s) { T.innerHTML = s; T.style.fontSize = innerWidth < 500 && s.length > 5 ? '44px' : ''; G.anim(T, [{ transform: 'translateX(-50%) rotate(-4deg) scale(2.2)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-4deg) scale(.94)', opacity: 1 }, { transform: 'translateX(-50%) rotate(-4deg)' }], { duration: 240, easing: 'ease-out' }); }
    fx.onpointerdown = function () { fast = true; }; if (window.Tempo) { Tempo.show(true); Tempo.rate(1.6); } title(x.perfect ? '滿分合體！' : '合體！'); F.snd('big'); G.anim(g, [{ transform: 'translateY(70vh)' }, { transform: 'translateY(-24px) scale(1.04,1.08)', offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); await w(me.code ? 260 : 500); if (gone()) return true;
    // 變身：閃一下，長出翅膀
    F.snd('crown'); F.snd('big'); fx.classList.add('lit', 'on'); Mon.mood(K, 'scared'); title(t.n + '完全體！'); var c0 = F.at($('[data-k="1"]', g) || g); F.burst(c0[0], c0[1], { n: 26, spread: 280, colors: [t.c, t.c2, '#fff'] }); G.anim(g, [{ transform: 'scale(.86)' }, { transform: 'scale(1.24)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1.08)' }], { duration: 460, easing: 'ease-out', fill: 'forwards' }); await w(700); if (gone()) return true;
    // 孩子自己畫一筆，招式就沿著那一筆飛過去；不畫也會自己發射
    var fist = F.at($('[data-k="7"]', g) || g), kb = F.at(K), pts = null, arc = 'M' + fist[0] + ' ' + fist[1] + 'Q' + (fist[0] + kb[0]) / 2 + ' ' + (Math.min(fist[1], kb[1]) - innerHeight * 0.16) + ' ' + kb[0] + ' ' + kb[1]; T.innerHTML = ''; H.textContent = '畫一筆，放招！'; gd.setAttribute('d', arc); fx.classList.add('aim'); F.snd('hug');
    var hand = el('<i class="hand">👆</i>'), HL = gd.getTotalLength(); fx.appendChild(hand); hand.animate([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { var z = gd.getPointAtLength(HL * n / 8); return { transform: 'translate(' + z.x + 'px,' + z.y + 'px)', opacity: n < 8 ? 1 : 0 }; }), { duration: 800, iterations: 4 });
    if (window.Tempo) { Tempo.beat(); Tempo.aim = true; } /* 換孩子畫，點下去不算跳過 */ pts = await new Promise(function (ok) {
      var l = null, tm = setTimeout(function () { end([]); }, calm(1500, 3200)); function end(p) { clearTimeout(tm); H.onclick = null; H.removeAttribute('data-next'); fx.onpointerdown = fx.onpointermove = fx.onpointerup = fx.onpointercancel = null; ok(p); }
      H.setAttribute('data-next', ''); H.onclick = function () { if (!l) end([]); }; // 不想畫，點一下字也會發射
      fx.onpointerdown = function (e) { e.preventDefault(); if (l) return; clearTimeout(tm); tm = setTimeout(function () { end(l || []); }, 3000); l = [[e.clientX, e.clientY]]; gd.style.display = 'none'; hand.remove(); try { fx.setPointerCapture(e.pointerId); } catch (er) {} }; fx.onpointermove = function (e) { if (!l) return; l.push([e.clientX, e.clientY]); ln.setAttribute('d', Pad.path(l)); if (l.length % 5 === 0) F.snd('write'); }; fx.onpointerup = fx.onpointercancel = function () { if (l) end(l); };
    }); if (window.Tempo) Tempo.aim = false; fast = false; if (gone()) return true; H.textContent = ''; hand.remove(); fx.classList.remove('aim'); if (pts.length < 4) { pts = []; gd.style.display = ''; ln.setAttribute('d', arc); var L = ln.getTotalLength(), i; for (i = 1; i < 16; i++) { var z = ln.getPointAtLength(L * i / 16); pts.push([z.x, z.y]); } } gd.style.display = 'none';
    pts = [fist].concat(pts.filter(function (p, n) { return n % Math.ceil(pts.length / 22) === 0; }), [kb]); title(t.mv); F.snd('swish'); F.snd('magic'); G.anim(g, [{ transform: 'scale(1.08)' }, { transform: 'scale(1.1,1) rotate(-10deg)', offset: 0.35 }, { transform: 'scale(1.16) rotate(9deg)' }, { transform: 'scale(1.08)' }], { duration: 560 });
    var sh = el('<div class="evShot">' + SHOT[t.k] + '</div>'); fx.appendChild(sh); await go(sh, pts.map(function (p, n) { var q = pts[Math.min(n + 1, pts.length - 1)], o = pts[Math.max(0, n - 1)]; return { transform: 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(-50%,-50%) rotate(' + (t.k === 0 || t.k === 3 ? n * 60 : Math.atan2(q[1] - o[1], q[0] - o[0]) * 57) + 'deg) scale(' + (0.8 + n / pts.length * 0.9) + ')' }; }), 420, { easing: 'ease-in' }); sh.remove(); ln.setAttribute('d', ''); if (gone()) return true;
    F.snd('hit'); F.snd('big'); Mon.mood(K, 'hit'); if (window.Tempo) await Tempo.hit(3); /* 停格 */ F.burst(kb[0], kb[1], { n: 30, spread: 260, colors: [t.c, t.c2, '#fff'] }); F.shake(fx, 16); Mon.mood(K, 'hit'); /* 學會奧義以後，改用奧義打飛頭目（master.js） */ if (!(G.okugi && await G.okugi({ fx: fx, G: g, K: K, title: title, w: w })) && !F.calm) await BYE[t.k](fx, K, g, w, b, gone); if (gone()) return true;
    title(x.perfect ? '一百分！' : '打飛了！'); F.snd('win'); $$('.giant span', fx).forEach(function (s) { var v = $('svg', s); if (v) { v.classList.remove('still'); v.classList.add('cheer'); } }); await w(540); if (gone()) return true; fx.classList.add('bye'); await F.wait(180); fx.remove(); return true;
  });
  /* 頭目飛走的方式，四種都不一樣 */
  var BYE = [
    async function (fx, K, g, w, b) { // 烤焦了，像漏氣的氣球亂飛
      K.classList.add('burnt'); G.sayAt(K, b.i.cry, 700); await w(400); var X = innerWidth, Y = innerHeight, s; for (s = 0; s < 4; s++) setTimeout(function () { F.snd('squeak'); }, s * 190); await go(K, [[0, 0, 1, 0], [-0.3, -0.16, 1.06, -80], [0.06, -0.36, 0.86, 60], [-0.46, -0.42, 0.62, 260], [-0.1, -0.62, 0.42, 420], [-0.7, -0.95, 0.12, 800]].map(function (p) { return { transform: 'translate(' + p[0] * X + 'px,' + p[1] * Y + 'px) scale(' + p[2] + ') rotate(' + p[3] + 'deg)' }; }), 820, { easing: 'linear' });
    },
    async function (fx, K, g, w, b) { // 海浪捲過來，坐著游泳圈漂走
      var s = el('<div class="seaW">' + SEA + '</div>'), r = el('<div class="swim">' + RING + '</div>'); fx.appendChild(s); K.appendChild(r); pop(r, 200); F.snd('splat'); G.sayAt(K, b.i.cry, 700); go(s, [{ transform: 'translate(-110%,0)' }, { transform: 'translate(-30%,0)' }], 520); await w(400); F.snd('swish'); go(s, [{ transform: 'translate(-30%,0)' }, { transform: 'translate(60%,10%)' }], 900, { easing: 'ease-in' });
      await go(K, [{ transform: 'none' }, { transform: 'translate(-12vw,-15vh) rotate(-16deg)', offset: 0.35 }, { transform: 'translate(0,-9vh) rotate(14deg)', offset: 0.6 }, { transform: 'translate(70vw,-20vh) rotate(40deg)' }], 820, { easing: 'ease-in-out' }); s.remove();
    },
    async function (fx, K, g, w, b) { // 被電成一張紙，飄走
      for (var i = 0; i < 3; i++) { K.classList.toggle('burnt'); F.snd('hit'); F.shake(K, 14); await w(110); } K.classList.remove('burnt'); Mon.mood(K, 'flat'); F.snd('splat'); await go(K, [{ transform: 'none' }, { transform: 'scale(1.35,.16)' }], 130, { easing: 'ease-in' }); G.sayAt(K, b.i.cry, 700); await w(360); F.snd('swish');
      await go(K, [[0, 0, -10], [-0.2, -0.14, 22], [0.06, -0.3, -24], [-0.26, -0.48, 24], [0.02, -0.66, -20], [-0.2, -1, 10]].map(function (p) { return { transform: 'translate(' + p[0] * innerWidth + 'px,' + p[1] * innerHeight + 'px) rotate(' + p[2] + 'deg) scale(1.35,.16)' }; }), 860, { easing: 'linear' });
    },
    async function (fx, K, g, w, b) { // 巨人變得超級大，用手指一彈，頭目掛在月亮上
      F.snd('up'); G.sayAt(K, b.i.cry, 700); go(g, [{ transform: 'scale(1.08)' }, { transform: 'scale(1.7)' }], 420); await w(460); F.snd('coin'); F.shake(fx, 10); var m = F.at($('.bigMoon', fx)), k = F.at(K); await go(K, [{ transform: 'none' }, { transform: 'translate(' + (m[0] - k[0]) + 'px,' + (m[1] - k[1]) + 'px) rotate(1080deg) scale(.36)' }], 620, { easing: 'cubic-bezier(.2,.7,.5,1)' }); F.snd('boing'); F.shake($('.bigMoon', fx), 8); Mon.mood(K, 'sleep'); go(g, [{ transform: 'scale(1.7)' }, { transform: 'scale(1.08)' }], 300); await w(260);
    }];

  /* =====================================================================  名冊、名片  ===================================================================== */
  var DAYS = [1, 2, 4, 7, 14, 30];
  G.on('roster', function (x) {
    if (x.page !== 'team') return; var l = G.team(), top = l.filter(function (o) { return o.far > 0 && !G.napping(o); }).sort(function (a, b) { return b.far - a.far || b.lv - a.lv || b.last - a.last; }).slice(0, 3), cap = $('.capcard', x.book); if (!cap) return;
    if (Object.keys(bag.full).length) cap.insertAdjacentHTML('beforeend', forms());
    if (l.length) { cap.insertAdjacentHTML('afterend', '<h2>記最久<small>' + (top.length ? '一個月亮＝一個晚上' : '隔了好幾天還寫對，就能站上月亮') + '</small></h2><div class="podium">' + [1, 0, 2].map(function (i) { var o = top[i]; return '<button type="button" class="pd p' + i + (o ? '' : ' no') + '"' + (o ? ' data-p="' + o.k + '" aria-label="最久隔 ' + o.far + ' 天還記得"' : ' disabled') + '><span class="w">' + (o ? G.spr(o, { mood: 'happy', cls: i ? 'wave' : 'cheer' }) : Crew.ghost({ mood: 'idle' })) + '</span><span class="mb2">' + svg('-50 -26 100 52', pa('M-46 -18C-40 14 -20 22 0 22C20 22 40 14 46 -18C30 -6 -30 -6 -46 -18Z', o ? '#ffd23e' : '#56488c', INK, 4)) + '<b>' + (o ? o.far + ' 天' : '？') + '</b></span></button>'; }).join('') + '</div>');
      $$('[data-p]', x.book).forEach(function (b) { b.onclick = function () { G.card(G.crew.team[b.getAttribute('data-p')]); }; }); }
    $$('.tm[data-k]', x.book).forEach(function (b) { var o = G.crew.team[b.getAttribute('data-k')], r = G.st.cards[o.id], d = $$('.pips u', b), nx = r ? Math.max(1, r.due - r.last) : 0; if (o.far) b.insertAdjacentHTML('afterbegin', '<span class="best">' + E.moon(o.far, 'on') + '</span>'); if (nx && r.b >= o.lv && o.lv < 6 && d[o.lv]) d[o.lv].outerHTML = '<u class="nx">' + E.moon(nx) + '</u>'; });
    var h = $$('h2 small', x.book).filter(function (s) { return /出招/.test(s.textContent); })[0]; if (h) h.innerHTML = E.moon(0, 'on') + '最久隔幾天還記得　' + E.moon(0, 'nxt') + '再隔幾天寫對就升級';
  });
  G.on('card', function (x) {
    var o = x.o, r = G.st.cards[o.id], h = $('h3', x.p.body), far = o.far || 0; if (!h) return; h.insertAdjacentHTML('afterend', '<div class="farRow">' + DAYS.map(function (n, i) { return E.moon(n, far >= n ? 'on' : i === DAYS.findIndex(function (z) { return z > far; }) ? 'nxt' : ''); }).join('') + '<p>' + (far ? '最久隔 <b>' + far + '</b> 天還記得' : '隔越多天還記得，月亮越亮') + '</p></div>');
    if (r && r.due > G.today && r.b >= o.lv && o.lv < 6) { var t = $('.tip', x.p.body); if (t) t.textContent = '再隔 ' + (r.due - G.today) + ' 天來考他，寫對就有' + Crew.GEAR[o.lv + 1].n + '。'; }
  });
})();
