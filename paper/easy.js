/* =====================================================================
   剛剛好（外掛）：錯很多的那一天，也玩得下去、玩得開心。五件事，畫面都在 easy.css：

     1. 今天救 3 個（G.pick）：錯 4 題以上，先救最容易救的 3 個（少一筆、單位、聲調……分數寫在 EASY），其他人蓋棉被「我們明天再來」。
        3 個裡面選擇題最多 1 題：要動筆的（直式、寫字）先練，不然全部點一點就救完了
        救完 3 個（enough）自己選：去打頭目，或點一個睡著的「再救一個」。每一個怎麼救，還是原來的（CURE、dragon.js、trap.js、mark.js）
     2. 出題會自己調整（P.cards、G.first）：看這一科最近的分數（level）
          一張低於 60（或錯超過一半）→ 1：每一大題第一題一定是他會的，昨天寫錯的最多回來 4 個
          連兩張低於 60 → 2：會的更多、先不出新的、寫錯的最多回來 3 個；考到 88 分以上就退一級。孩子看不到，也不會說
     3. 卡住了（nudge）：國語同一格 15 秒、數學 40 秒沒動筆，隊長小聲說「先跳過」，或「看第一筆」（一張 3 次，HELP）。點隊長也會出來
        用過提示又寫對：照樣入隊、照樣有分數，每日複習只當「再確認一次」（r.self），明天一定再考（store.easy.again）
     4. 批改（G.order、G.brisk）：錯 3 題以上，同一大題裡對的和錯的交錯；第一個寫錯的照原本演，後面的只站起來、不一個一個說話，
        分數出來以後大家一起出場喊「幫幫我們！」（call），一個畫面演完
     5. 收尾（end）看進步：錯了幾天、今天寫對的字排在最前面；分數低於 70 或錯 5 題以上，分數牌小、入隊人數大；明天再救的也睡在團體照裡
   沒有多一段收尾：call 換掉「一個一個連續說話」，enough 換掉第 4 個以後的訂正，收尾的進步用原來「上次沒寫好」那一塊。

   app.js 配合它的地方：Game.order(題目) 批改的順序、Game.brisk(題) → true 這一題寫錯快快帶過、Game.pick(寫錯的) → 今天先救哪幾個（其他的標 q.rest）、
     時機 call { bad, btn } 要去救人了、時機 enough 救完了（回傳 true＝還要再救）
   存在 paperV1：
     easy.again  用過提示才寫對的卡 [{ id, as, s, d }]：明天先考，自己寫對就拿掉
     easy.soon   團體照裡寫「明天」的那兩張卡：下一張一定先出（寫「下次」的慢慢回來）
     draft.x.es  { n 這張用了幾次提示, on: { 第幾題: 第幾格 } }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, P = Paper, F = FX, $ = G.$, $$ = G.$$, el = G.el, MAX = 3, HELP = 3, store = G.store, D = store.easy = store.easy || { again: [] };

  /* ---------- 2. 出題：寫到 80 分左右剛剛好 ---------- */
  function level(s) { var low = 0, lv = 0; store.hist.filter(function (h) { return h.s === s; }).slice(-10).forEach(function (h) { if (h.score < 60 || h.bad && h.bad.length * 2 > h.n) { low++; lv = low > 1 ? 2 : Math.max(lv, 1); } else { low = 0; if (h.score >= 88) lv = Math.max(0, lv - 1); } }); return lv; }
  function okCh(c) { var m = /<b>(.+?)<\/b>/.exec(c.fix || ''); return m ? m[1] : c.fix; } // 改錯字這張卡，對的字是哪一個
  var PAT = ['', 'EFENEF', 'EFEEFE'], cards0 = P.cards, first0 = G.first; // E 他會的、F 上次寫錯的、N 還不熟的和新的
  P.cards = function (st, s) {
    var l = cards0.apply(this, arguments), lv = level(s), f = (P.first || []).map(function (x) { return x.id; }), b = { E: [], F: [], N: [] }, o = [], i = 0, w = {}, kn = {}; if (!lv) return l; if (s === 'cn') REVIEW_BANK.cards.forEach(function (c) { var r = c.type === 'write' && st.cards[c.id]; if (r && r.b > 1 && r.res !== 'fail') kn[c.c] = 1; }); /* 會寫的字：改錯字考到它，也算他會的 */
    l.forEach(function (c) { var r = st.cards[c.id]; w[c.id] = r || c.type === 'spot' && kn[okCh(c)] ? -Math.min(4, r ? r.b : 2) + Math.random() * 3 : 20 + (c.tot || 10) / 4 + Math.random() * 2; b[f.indexOf(c.id) >= 0 ? 'F' : (r ? r.b > 0 && r.res !== 'fail' && r.res !== 'hard' : c.type === 'spot' && kn[okCh(c)]) ? 'E' : 'N'].push(c); });
    ['E', 'N'].forEach(function (k) { b[k].sort(function (x, y) { return w[x.id] - w[y.id]; }); });
    while (o.length < l.length) { var k = PAT[lv][i++ % 6]; k = b[k].length ? k : b.E.length ? 'E' : b.F.length ? 'F' : 'N'; o.push(b[k].shift()); } return o;
  };
  G.first = function (s, l) {
    if (first0) l = first0(s, l); var lv = level(s), T = G.crew.team, V = G.night && G.night.v, add = D.again.filter(function (x) { return x.s === s && x.d < G.today && !l.some(function (y) { return y.id === x.id; }); }).slice(0, 2).map(function (x) { return { id: x.id, as: x.as }; });
    if (lv) { // 考壞的隔天，不能整張都是昨天錯的。被抓走的隊員、數學說好要出的排前面，再來是說好「明天」的那兩個、昨天救回來的（最可能寫對）
      var saved = {}; Object.keys(T).forEach(function (k) { saved[T[k].id] = 1; }); function key(x) { return V && V.id === x.id ? 0 : x.tr ? 1 : (D.soon || []).indexOf(x.id) >= 0 ? 2 : saved[x.id] ? 3 : 4; } l = l.map(function (x, i) { return [key(x), i, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }).slice(0, lv > 1 ? 3 : 4);
    } return l.concat(add);
  };

  /* ---------- 4. 批改：對的、錯的交錯 ---------- */
  G.order = function (L) {
    var sec = {}, o = [], n = 0, c = G.cur; L.forEach(function (q) { var v = P.judge(q.it, q.pads, q.work).v, bad = v !== 'ok' && v !== 'unsure' && v !== 'almost' || q.it.type === 'gai' && q.pick !== null && q.pick !== q.it.bad, s = sec[q.sec] = sec[q.sec] || [[], []]; if (bad) n++; s[bad ? 1 : 0].push(q); });
    c.esN = (c.esN || 0) + n; if (n < 3) return L;
    Object.keys(sec).forEach(function (k) { var a = sec[k][0], b = sec[k][1], was = false; while (a.length || b.length) { was = !(a.length && (was || !b.length || a.length > b.length)); o.push((was ? b : a).shift()); } }); return o;
  };
  G.brisk = function () { var c = G.cur; return c.esQ = c.esN > 2 && (c.esF = (c.esF || 0) + 1) > 1; };

  /* ---------- 1. 今天先救誰 ---------- */
  var EASY = { unit: 1, tone: 1.2, few: 1.4, many: 1.6, ring: 1.8, pick: 2.5, other: 3, knot: 3.6, calc: 4, noexpr: 4.6, blank: 5 };
  var WHY = { unit: '只差單位', tone: '只差聲調', few: '只少一筆', many: '只多一筆', ring: '圈錯地方', pick: '換個號碼', other: '卸掉變裝', knot: '解開打結', calc: '再算一次', noexpr: '補上算式', blank: '還沒寫' };
  function rank(q) { return (q.captive || q.cgH /* 關在籠子裡的那一個（cage.js） */ ? 0 : EASY[q.kd] || 4) + ((q.it.card && q.it.card.tot) || 8) / 40 + (q.it.expr ? 1 : 0); } // 被小偷抓走的那一個一定先救
  G.pick = function (bad) {
    if (bad.length <= MAX || G.cur.esGo) return bad; var l = G.three(bad, MAX); bad.forEach(function (q) { if (l.indexOf(q) < 0) q.rest = true; });
    return l.sort(function (a, b) { return a.i - b.i; });
  };
  /* 挑 n 個：容易救的先，可是選擇題最多一題（要動筆的不夠才補） */
  G.three = function (bad, n) {
    var l = bad.slice().sort(function (a, b) { return rank(a) - rank(b) || a.i - b.i; }), o = [], k = 0; function tap(q) { return q.it.type === 'sel' && !q.captive && !q.cgH; }
    l.forEach(function (q) { if (o.length < n && !(tap(q) && k++)) o.push(q); }); l.forEach(function (q) { if (o.length < n && o.indexOf(q) < 0) o.push(q); }); return o;
  };
  function wait(n) { return F.wait(F.calm ? n * 0.3 : n); }
  function rests() { return G.sh ? G.sh.q.filter(function (q) { return q.rest && !q.fixed; }).sort(function (a, b) { return rank(a) - rank(b); }) : []; }
  function tag(q) { var it = q.it; return it.type === 'zi' ? it.zy : it.type === 'yin' ? it.c : it.type === 'gai' ? it.wrong : '？'; } // 只寫題目上看得到的，不寫答案
  function nap(q) { return Crew.nap(tag(q), { col: Mon.color(q.m), patch: true, seed: q.i * 5 }); }
  function sick(q, cls) { var p = q.ptPad, t = q.kd, v = G.cur.s === 'ma' && !q.tucked && q.pt && q.pt.querySelector('svg.dgB'); if (v) return v.outerHTML.replace('dgB', 'dgB set'); /* 數字龍：錯的那一節掉在旁邊，和考卷上一樣 */ return Crew.svg(p.empty() ? '' : p.save(), Object.assign(G.look1(q, q.pads.indexOf(p)), { lv: 0, hurt: t, mood: t === 'knot' || t === 'other' ? 'dizzy' : 'worry', extra: t === 'many' ? q.res.boxes[q.bad].extra : [], board: !!(q.res.x && q.res.x.ok), cls: cls || '' })); }
  /* 考卷上，明天再救的先蓋好棉被 */
  function tuck(q) { if (!q.pt || q.tucked) return; q.tucked = true; if (q.fat) { q.fat.off(); q.fat = null; } var h = el('<span class="hero pt esNap">' + nap(q) + '</span>'); q.pt.replaceWith(h); q.pt = h; }

  /* 整個畫面的舞台：站在考卷前面，下面那一條（按鈕）還在 */
  function scene(cls) {
    $$('.esAll').forEach(function (x) { x.remove(); }); $$('.bub,.cgSign').forEach(function (x) { x.remove(); }); F.layer().innerHTML = ''; var f = $('.foot'), e = el('<div class="esAll ' + cls + '"><i class="esRay"></i><i class="esFl"></i><h2></h2></div>'), me = G.cur; e.style.top = $('.bar').offsetHeight + 'px'; e.style.bottom = (f ? f.offsetHeight : 0) + 'px'; document.body.appendChild(e); document.documentElement.classList.add('noScroll');
    var s = { el: e, W: e.clientWidth, H: e.clientHeight, gone: function () { return !e.isConnected || G.cur !== me; } };
    s.off = function () { e.remove(); if (!$('.pnBg')) document.documentElement.classList.remove('noScroll'); };
    s.say = function (t) { var h = $('h2', e); h.innerHTML = t; G.anim(h, [{ transform: 'translateX(-50%) rotate(-3deg) scale(1.9)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-3deg) scale(.94)', opacity: 1 }, { transform: 'translateX(-50%) rotate(-3deg)' }], { duration: 260, easing: 'ease-out' }); };
    s.put = function (html, x, y, z, c) { var m = el('<span class="esM ' + (c || '') + '">' + html + '</span>'); s.to(m, x, y, z); e.appendChild(m); return m; };
    s.to = function (m, x, y, z) { m.style.left = x.toFixed(0) + 'px'; m.style.top = y.toFixed(0) + 'px'; m.style.width = m.style.height = z.toFixed(0) + 'px'; }; return s;
  }
  /* n 個人排成幾排，中心在 y（0～1）、高 h（0～1） */
  function grid(s, n, y, h, big) { var c = 1, z = 0, v = -1e9, k, r, t, u; for (k = 1; k <= n; k++) { r = Math.ceil(n / k); t = Math.min(s.W * 0.94 / k, s.H * h / r, big); u = t - (k * r - n) * 7 + k * 2; if (u > v) { v = u; z = t; c = k; } } r = Math.ceil(n / c); return { z: z, at: function (i) { var row = Math.floor(i / c), m = row === r - 1 ? n - c * (r - 1) : c, w = Math.min(z * 1.25, s.W * 0.94 / c); return [s.W / 2 + (i % c - (m - 1) / 2) * w, s.H * y + (row - (r - 1) / 2) * Math.min(z * 1.1, s.H * h / r)]; } }; }

  /* 寫錯的一起出場：「幫幫我們！」→ 三個走到前面，其他人蓋棉被 */
  G.on('call', async function (o) {
    if (G.cur.esGo) { G.cur.esGo = 0; o.btn.click(); return; } if (G.cur.score < 60) G.bar('救援隊出動！', true); /* 分數已經寫在考卷上了，不用一直掛著 */ var go = o.bad, zz = rests(), all = go.concat(zz).sort(function (a, b) { return a.i - b.i; }), c0 = G.cur; if (all.length < 3) return;
    if (!F.calm) { await F.wait(950); if (G.cur !== c0) return; if (!o.btn.isConnected || G.phase !== 'fix') { zz.forEach(tuck); return; } } /* 分數先看清楚。這時候就按了「去救」的，不用再演一次 */
    var s = scene('esCall'), g = grid(s, all.length, 0.6, 0.6, 170), M = {}, i, b = o.btn; b.addEventListener('click', s.off);
    all.forEach(function (q, i) { var a = g.at(i), m = M[q.i] = s.put('<i>' + sick(q, i % 2 ? 'wave' : '') + '</i>', a[0], a[1], g.z, q.it.boxes[0].k === 'num' ? 'esNum' : ''); m.style.setProperty('--d', -i * 0.13 + 's'); m.classList.add('esHop'); G.anim(m.firstChild, [{ transform: 'translateY(' + s.H * 0.6 + 'px) scale(.6)' }, { transform: 'translateY(-26px) scale(1.08)', offset: 0.75 }, { transform: 'none' }], { duration: 380, delay: i * 55, fill: 'backwards', easing: 'ease-out' }); setTimeout(function () { if (!s.gone()) F.snd('squeak'); }, i * 55 + 200); });
    zz.forEach(tuck); await wait(260); if (s.gone()) return; s.say('幫幫我們！'); F.snd('wake'); F.shake($('h2', s.el), 8);
    await wait(zz.length ? 1250 : 900); if (s.gone()) return;
    if (!zz.length) { s.say('一個一個來！'); go.forEach(function (q) { label(M[q.i], q); }); return; }
    var A = grid(s, go.length, 0.45, 0.4, 230), B = grid(s, zz.length, 0.86, 0.17, 104);
    s.say('今天先救 ' + go.length + ' 個！'); F.snd('swish');
    zz.forEach(function (q, i) { var m = M[q.i], a = B.at(i); m.classList.remove('esHop'); m.classList.add('esBk'); s.to(m, a[0], a[1], B.z); setTimeout(function () { if (!m.isConnected) return; m.firstChild.innerHTML = nap(q); F.snd('cork'); F.bump(m.firstChild, 1.2); }, F.calm ? 0 : 330 + i * 70); });
    go.forEach(function (q, i) { var a = A.at(i); s.to(M[q.i], a[0], a[1], A.z); M[q.i].classList.add('esFr'); }); await wait(460); if (s.gone()) return; go.forEach(function (q) { label(M[q.i], q); }); F.snd('stamp');
    await wait(330); if (s.gone()) return; talk(s, B, '我們明天再來！');
  });
  function label(m, q) { if (!m || !m.isConnected) return; var b = el('<b class="esWhy">' + (q.captive ? '被綁住了' : WHY[q.kd] || '差一點') + '</b>'); m.appendChild(b); G.anim(b, [{ transform: 'translateX(-50%) scale(.3)' }, { transform: 'translateX(-50%) scale(1.15)' }, { transform: 'translateX(-50%)' }], { duration: 220 }); }
  function talk(s, B, t) { var a = B.at(0), b = el('<div class="esSay">' + t + '</div>'); s.el.appendChild(b); b.style.left = s.W / 2 + 'px'; b.style.top = a[1] - B.z / 2 - 10 + 'px'; G.anim(b, [{ transform: 'translate(-50%,-100%) scale(.4)' }, { transform: 'translate(-50%,-100%) scale(1.08)' }, { transform: 'translate(-50%,-100%)' }], { duration: 240 }); }

  /* 今天的救完了：去打頭目，或自己點一個再救 */
  G.on('enough', function () {
    var zz = rests(), sh = G.sh, rt = $('.foot .rt'); if (!zz.length || !rt) return; var ok = sh.q.filter(function (q) { return q.fixed && q.mem; }), s = scene('esDone'), A = grid(s, ok.length, 0.34, 0.3, 190), B = grid(s, zz.length, 0.76, 0.26, 150); $('.foot').classList.add('call'); G.bar(sh.now ? sh.first + ' → ' + sh.now + ' 分' : G.cur.score + ' 分', true);
    s.say('救回 ' + ok.length + ' 個！'); F.snd('win'); ok.forEach(function (q, i) { var a = A.at(i), m = s.put('<i>' + G.spr(q.mem, { mood: 'happy', cls: 'cheer' }) + '</i>', a[0], a[1], A.z); G.anim(m.firstChild, [{ transform: 'translateY(40px) scale(.4)' }, { transform: 'translateY(-24px) scale(1.1)' }, { transform: 'none' }], { duration: 320, delay: i * 70, fill: 'backwards' }); });
    return new Promise(function (done) {
      function more(q) { if (s.gone()) return; q.rest = false; G.cur.esGo = 1; rt.innerHTML = ''; F.snd('wake'); s.off(); done(true); }
      zz.forEach(function (q, i) { var a = B.at(i), m = el('<button type="button" class="esM esBk" aria-label="再救這一個"><i>' + nap(q) + '</i></button>'); s.to(m, a[0], a[1], B.z); s.el.appendChild(m); m.onclick = function () { more(q); }; });
      setTimeout(function () { if (!s.gone()) talk(s, B, '我們明天再來，你先休息！<small>想現在救？點他一下</small>'); }, F.calm ? 60 : 420);
      var wm = window.Read && Read.left ? Read.left() : 0; rt.innerHTML = '<button type="button" class="btn big ready" id="esGo" data-next>' + (wm ? '再 ' + wm + ' 題，打頭目！' : '去打頭目！') + '</button>'; $('#esGo').onclick = function () { rt.innerHTML = ''; s.off(); done(false); };
    });
  });
  function sweep() { $$('.esAll,.esTip').forEach(function (e) { e.remove(); }); }
  G.on('plan', sweep);

  /* ---------- 3. 卡住了：隊長小聲說 ---------- */
  var at = 0, last = null, tick = 0;
  document.addEventListener('pointerdown', function (e) {
    at = Date.now(); if (G.phase !== 'write' || !G.sh || !e.target.closest) return; var b = e.target.closest('.esTip'), c = e.target.closest('.fcap'); if (b) return; if (e.target.closest('.box,.work,.zBtn')) hide();
    var q = e.target.closest('.q') && G.sh.q.filter(function (x) { return x.el.contains(e.target); })[0]; if (q) last = q; if (c) nudge(true);
  }, true);
  document.addEventListener('pointerup', function () { at = Date.now(); }, true);
  function hide() { $$('.esTip').forEach(function (e) { e.remove(); }); }
  function shown(q) { var r = q.el.getBoundingClientRect(); return r.width && r.bottom > 80 && r.top < innerHeight - 100; }
  /* 現在卡在哪一題：正在寫的 → 下一題空的 → 畫面上第一個空的 */
  function stuck() { var z = G.sh.q.filter(function (q) { return q.zb && q.zb.isConnected; })[0], l = G.sh.blank(); if (z) return l.indexOf(z) >= 0 ? z : null; if (last && l.indexOf(last) >= 0 && shown(last)) return last; return l.filter(function (q) { return shown(q) && (!last || q.i > last.i); })[0] || l.filter(shown)[0] || null; }
  function kindOf(q) { var k = q.it.boxes[0].k; return q.it.expr ? 'word' : k; }
  var ASK = { han: '看第一筆', zy: '看第一個音', num: '看一個數字', word: '看用什麼算', dig: '刪掉一個' };
  function busy() { return document.hidden || $('.pnBg:not(.zoomer):not(.bye)') || G.sh.locked || document.body.classList.contains('flipping'); }
  function es() { var x = G.cur.x; return x.es = x.es || { n: 0, on: {} }; }
  function nudge(ask) {
    var q = stuck(), X = es(), c, e, z, r, f = $('.foot'); if (!q || busy()) { if (ask) G.cheer('我在這裡！'); return; } if (!ask && (q.esAsk || X.on[q.i] !== undefined)) return; q.esAsk = 1; hide(); c = X.on[q.i] === undefined && X.n < HELP; z = $('.zoomer:not(.bye)');
    var nx = G.sh.blank().length > 1; e = el('<div class="esTip' + (z ? ' esUp' : '') + '"><span class="esCp">' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</span><p>' + (nx ? '先跳過，<br>等一下再回來' : '慢慢來，<br>我陪你') + '</p>' + (nx && !z ? '<button type="button" class="esSk">下一題</button>' : '') + (c ? '<button type="button" class="esLk">' + ASK[kindOf(q)] + '<i>' + '●●●'.slice(0, HELP - X.n) + '<u>' + '●●●'.slice(0, X.n) + '</u></i></button>' : '') + '</div>'); document.body.appendChild(e);
    if (!z) { r = q.el.getBoundingClientRect(); e.style.bottom = f.offsetHeight + 12 + 'px'; if (r.bottom > e.getBoundingClientRect().top - 6) { e.classList.add('esUp'); e.style.bottom = ''; } } q.pads.forEach(function (p) { p.el.classList.add('esRing'); setTimeout(function () { p.el.classList.remove('esRing'); }, 2600); }); F.snd('squeak');
    G.anim(e, [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 220 }); setTimeout(function () { e.remove(); }, 14000);
    if ($('.esSk', e)) $('.esSk', e).onclick = function () { hide(); var l = G.sh.blank(), n = l.filter(function (x) { return x.i > q.i; })[0] || l.filter(function (x) { return x !== q; })[0]; if (!n) return; last = n; F.snd('page'); n.el.scrollIntoView({ block: 'center', behavior: F.calm ? 'auto' : 'smooth' }); n.pads.forEach(function (p) { p.el.classList.add('esRing'); setTimeout(function () { p.el.classList.remove('esRing'); }, 2600); }); };
    if ($('.esLk', e)) $('.esLk', e).onclick = function () { hide(); var b = q.pads.findIndex(function (p) { return p.empty(); }); X.n++; X.on[q.i] = Math.max(0, b); F.snd('magic'); help(q, true); G.keep(); };
  }
  /* 提示：放在格子裡（筆跡下面）或貼在格子邊邊，不會動到格子 */
  function help(q) {
    var i = es().on[q.i], it = q.it, b = it.boxes[i] || it.boxes[0], k = kindOf(q), hosts = [q.pads[i] && q.pads[i].el, q.zb].filter(Boolean), w = b.want, t = ''; hosts.forEach(function (h) { $$('.esH,.esTag', h).forEach(function (x) { x.remove(); }); });
    if (q.cells && q.cells[i]) q.cells[i].set('shy'); if (q.zc) q.zc.set('shy'); /* 字怪讓到旁邊 */ if (k === 'han') { P.loadStd([w]).then(function () { var j = P.STD[w]; if (!j) return; hosts.forEach(function (h) { var m = j.medians[0], z = 'esc' + q.i + (h === q.zb ? 'z' : ''); h.insertAdjacentHTML('beforeend', '<svg class="esH" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)"><clipPath id="' + z + '"><path d="' + j.strokes[0] + '"/></clipPath><path clip-path="url(#' + z + ')" d="M' + m.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + '" fill="none" stroke="#ff8a1f" stroke-width="190" stroke-linecap="round" pathLength="100"/></g></svg>'); }); }); return; }
    if (k === 'dig') { var a = +w - 1, l = $$('.opts > *', q.el), n = l.length && (a + 1 + q.i % Math.max(1, l.length - 1)) % l.length; if (l[n] && n !== a) l[n].classList.add('esNo'); return; }
    if (k === 'word') t = '用 ' + (it.expr.show.split('＝')[0].match(/[＋－×÷]/g) || ['＋']).filter(function (x, i, l) { return l.indexOf(x) === i; }).join(' 和 '); else if (k === 'zy') t = w.replace(/^˙/, '')[0] + ' 開頭'; else t = w.length < 2 ? '是一位數' : /÷/.test(it.q) ? '最前面是 ' + w[0] : (/\./.test(w) ? '最後一位' : '個位') + '是 ' + w.slice(-1);
    hosts.forEach(function (h) { var e = el('<b class="esTag">' + t + '</b>'); h.appendChild(e); G.anim(e, [{ transform: 'scale(.3)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 220 }); });
  }
  G.on('write', function (o) {
    var me = o.cur, sh = o.sh, j0 = sh.judge; me.x = me.x || {}; at = Date.now(); last = null; clearInterval(tick); Object.keys(es().on).forEach(function (i) { if (sh.q[i]) help(sh.q[i]); });
    sh.judge = function (q) { var r = j0(q); if (es().on[q.i] !== undefined && r.v === 'ok') r.self = true; return r; }; // 有人起頭才寫對：當作再確認一次
    tick = setInterval(function () { if (G.cur !== me || G.phase !== 'write') { clearInterval(tick); hide(); return; } if (busy() || $('.esTip')) { if (busy()) at = Date.now(); return; } if (Date.now() - at > (me.s === 'ma' ? 40000 : 15000)) { at = Date.now(); nudge(); } }, 1000);
  });
  G.on('zoom', function (o) { if (G.cur.x && G.cur.x.es && es().on[o.q.i] === o.i) help(o.q); hide(); });
  G.on('grade', hide);
  G.on('won', async function (o) {
    var q = o.q, l = D.again, s = $$('.squad .sl')[q.i]; if (es().on[q.i] === undefined) { D.again = l.filter(function (x) { return x.id !== q.it.id; }); return; }
    D.again = l.filter(function (x) { return x.id !== q.it.id; }).concat([{ id: q.it.id, as: q.it.type, s: G.cur.s, d: G.today }]).slice(-6); G.save(); await G.pace(260); if (s && s.isConnected) { $$('.lvup').forEach(function (x) { x.remove(); }); G.sayAt(s, '有隊長幫我起頭，<br>明天我自己站！', 1300); } await G.pace(620);
  });

  /* ---------- 5. 收尾：看進步 ---------- */
  G.on('end', function (o) {
    var L = o.loot, sh = G.sh, c = G.cur, seen = [], n, up, low = c.score < 70 || c.esN > 4, hl = $('.heal', L), ph = $('.crowd', L), zz = rests(), sum = $('.sum', L); if (!L) return; c.joined.forEach(function (m) { if (seen.indexOf(m.o) < 0) seen.push(m.o); }); n = seen.length;
    up = sh.q.filter(function (q) { return q.res.v === 'ok' && (q.rev || c.joined.some(function (m) { return m.o === q.mem && m.fresh; })); }).length; // 以前不會、今天一次就寫對的
    if (low && n) { L.classList.add('esLow'); $('h2', L).innerHTML = '<b>' + n + '</b>個隊員出動！'; if (!$('.up', L)) $('h2', L).insertAdjacentHTML('afterend', '<p class="up"><b>' + c.score + '</b> 分</p>'); }
    var fx = sh.q.filter(function (q) { return q.fixed; }).length, say = [up ? '今天多會了 <b>' + up + '</b> 個' + (c.s === 'cn' ? '字' : '題目') : '', fx ? '救回 <b>' + fx + '</b> 個' : ''].filter(Boolean).join('，');
    if (sum && say && (low || hl && up > 1)) sum.innerHTML = say;
    if (zz.length && ph) zz.slice(0, 6).forEach(function (q, i) { ph.insertBefore(el('<span class="pm esPm" style="--i:' + (n + i) + '"><em class="u">' + (i < 2 ? '明天' : '下次') + '</em>' + nap(q) + '</span>'), $('.capt', ph)); });
    if (zz.length) { D.soon = zz.slice(0, 2).map(function (q) { return q.it.id; }); G.save(); }
    var best = sh.q.filter(function (q) { return q.rev && q.res.v === 'ok'; }).sort(function (a, b) { return b.rev.n - a.rev.n; })[0]; if (!hl) return;
    if (best) { var ch = best.m.f === 'num' ? best.m.n.replace(/怪$/, '') : best.m.ch; $('h3', hl).innerHTML = '「' + ch + '」' + (best.rev.n > 1 ? '錯了 <b>' + best.rev.n + '</b> 天，' : G.dayName(best.rev.d) + '寫錯，') + '今天寫對了！'; }
    hl.classList.add('esHeal'); (sum || $('h2', L)).insertAdjacentElement('afterend', hl);
  });
  window.Easy = { level: level, nudge: nudge };
})();
