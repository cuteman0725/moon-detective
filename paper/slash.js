/* =====================================================================
   一筆一招（外掛）：國語的手寫擂台。頭目舉著注音牌衝過來，孩子在大格子裡默寫那個字
     一筆＝一招  收筆的那一下，那一筆就從格子裡飛出去打他：橫＝橫砍、豎＝劈下去、撇＝甩刀、捺＝掃腿、點＝小炸彈、有轉折＝迴旋、往上挑＝上撩。
               他被打退一步、停格一下，聲音一筆比一筆高；筆長招式就大。動作和聲音在收筆的時候一次排好（不等計時器），所以平板忙的時候也對得上
               這一筆和標準筆順接得上（同一個方向、差不多的位置）就比較帥，接不上只是小小一下。不說對錯，也不給看答案
     寫對       孩子自己寫的字站起來，補一記重擊，頭目少一格血，馬上換下一題
     寫成別的字  頭目把那個字接住、給它戴上假鬍子，說「這是『翠』」→ 馬上看一次筆順、蓋起來再寫；第二次還錯，再看一次；第三次還錯就照著描。寫對還是打中（力道小、不算連打）
     亂畫、看不清楚  請他再寫一次，不算錯
     停筆想      不催、沒有倒數。筆畫還差很多就一直等（4 秒後格子旁邊多一顆「寫好了」，按不按都可以）
     最後一個    最難的那個字：頭目撲上來蓋住整個台子。寫對就是「一字斬」：慢動作，整個畫面被切成兩半
     結尾       用孩子的筆跡，把每個字的連招快速重播一次（點一下就跳過）
   考哪些字（Slash.list）：上次在擂台沒打中的、今天考卷寫錯又救回來的（改錯字、拼字、聽寫錯的也算）先出 → 快忘記的（到期的，頭目戴著睡帽出場，寫對就掀掉）→ 前幾天學的。一場 7 個，同一場不重複；還埋在土裡的字不出
   什麼時候出現：國語考卷收尾輪到擂台的時候（punch.js 叫 Slash.fin）、首頁「換個玩法」裡的一格（Slash.open，一天最多三場；一天的第一場快忘記的字先出）。沒有 3 個字可以出就不出現
   招式、最長連打（一筆算一下，寫對才算進去）、破紀錄的演出都在 ring.js
   紀錄：一個字一天只記一次，照 Paper.record 的規則（今天考卷已經記過的、還沒到期就寫對的，都不會再加）。第一次就寫對記 ok，寫錯過或看過筆順記 fail
   存在 Game.store.slash＝{ n 打完幾場, d 哪一天, t 那天出過的字 }（其他欄位寫在 ring.js）。另外寫對的筆跡用 Sheet.store.addInk 收進原本的 ink，睡著的隊員照原本的規則醒來
   給別的檔案用：
     Slash.fin(cur, sh) → Promise   收尾打一場（字不夠就馬上結束）
     Slash.open()                   從首頁打一場
     Slash.ready()                  現在有沒有字可以打　　Slash.due() 有幾個快忘記的
     Slash.list(sh 或 null, 幾個)    這一場出哪些字
     Slash.kind(一筆)               'heng' 橫 'shu' 豎 'pie' 撇 'na' 捺 'dian' 點 'zhe' 轉折 'ti' 挑
     Slash._now()                   試玩、自動檢查用
   樣式在 slash.css（class 都是 zs 開頭）。放在 modes.js 前面。
   ===================================================================== */
(function (root) {
  'use strict';
  var U = root.Slash = {}, G = root.Game, Rg = root.Ring, F = root.FX, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', N = 7, live = null;

  /* ---------- 考哪些字 ---------- */
  function data() { var D = G.store.slash = G.store.slash || { n: 0, d: 0, t: [] }; if (D.d !== G.today) { D.d = G.today; D.t = []; } return D; }
  function pool() { // 學過的字（還埋著的、沒開的單元、只有一個字沒有語詞的不出）
    var st = G.st; return !st ? [] : REVIEW_BANK.cards.filter(function (c) { return c.type === 'write' && c.s === 'cn' && c.zy && st.cards[c.id] && HW.has(c.c) && SRS.unitOn(st, c.u, c.later) && !(G.buried && G.buried(c.c)) && !(Paper.skip && Paper.skip(c)); });
  }
  function pack(c, not) { // 一張卡 → 一題。not：考卷上剛出過的語詞，換一個說法
    if (c.raw) return { id: '', it: null, c: c.c, zy: c.zy, w: c.w[0], tot: (HW.strokesOf(c.c) || []).length || 8, miss: 0, huh: 0 }; /* 考卷上寫錯、可是沒有寫字卡的字 */ var it = Paper.item(c, 'zi'), w; if (!it) return null; w = (c.w || []).indexOf(it.text) < 0 && it.text !== c.tx ? it.text : (c.w || []).filter(function (x) { return x.length > 1 && x.length < 5 && x !== not && !(G.buried && G.buried(x)); }).sort(function (x, y) { return y.length - x.length; })[0] || it.text; /* 長一點的語詞比較好猜是哪個字 */ if (w.length < 2 || w.indexOf(c.c) < 0) return null;
    return { id: c.id, it: it, c: c.c, zy: c.zy, w: w, tot: (HW.strokesOf(c.c) || []).length || c.tot || 8, miss: 0, huh: 0 };
  }
  U.due = function () { return pool().filter(function (c) { var r = G.st.cards[c.id]; return r.due <= G.today && r.last < G.today; }).length; };
  U.ready = function () { return !!(G.crew && G.crew.cap) && pool().length >= 3; };
  U.list = function (sh, n) {
    n = n || N; var D = data(), st = G.st, d = G.today, on = {}, A = {}, l, out = [], seen = {}, big;
    /* 用「哪個字」來對，不用卡片 id（改錯字、拼字的卡 id 不一樣，以前就漏掉了） */
    var W = Rg.data('cn'), no = Rg.wait(W), P = pool(), raw = {}; if (sh) sh.q.forEach(function (q) { var c = q.it.card, z; if (c && c.type === 'write') on[c.id] = q.it.text; if (q.fixed && (z = Rg.han(q))) { A[z.c] = 1; if (z.zy && c && c.tx) raw[z.c] = { c: z.c, zy: z.zy, tx: c.tx }; } }); else Object.keys(W.bad || {}).forEach(function (k) { if (W.bad[k] === d) A[k] = 1; });
    var all = REVIEW_BANK.cards.filter(function (c) { return c.type === 'write' && c.s === 'cn' && c.zy; }); Object.keys(A).concat(no).forEach(function (k) { if (P.some(function (c) { return c.c === k; }) || !HW.has(k) || G.buried && G.buried(k)) return; var c = all.filter(function (x) { return x.c === k; })[0]; if (c) P.push(c); else if (raw[k] && raw[k].tx.length > 1 && raw[k].tx.length < 7 && raw[k].tx.indexOf(k) >= 0) P.push({ id: '', c: k, zy: raw[k].zy, w: [raw[k].tx], raw: 1 }); });
    l = P.map(function (c) { var r = st.cards[c.id] || { b: 1, last: d, due: d + 1 }, due = r.due <= d && r.last < d; return { c: c, r: r, nap: due, k: no.indexOf(c.c) >= 0 ? 'z' : A[c.c] ? 'a' : due ? 'b' : r.last < d ? 'c' : 'd', o: (D.t.indexOf(c.c) >= 0 ? 50 : 0) + (r.b || 0) - (r.wrong ? 0.5 : 0) + (d - r.last) * 0.01 }; });
    function of(k) { return l.filter(function (z) { return z.k === k; }).sort(function (a, b) { return a.o - b.o; }); }
    function put(z, m) { z.slice(0, m).forEach(function (x) { if (out.length >= n || seen[x.c.c]) return; var q = pack(x.c, on[x.c.id]); if (!q) return; seen[x.c.c] = 1; q.nap = x.nap; q.r = x.r; q.a = !!A[x.c.c]; if (no.indexOf(x.c.c) >= 0) q.back = Math.floor(W.no[x.c.c]); out.push(q); }); }
    var a = of('a'), b = of('b'), first = !D.t.length; put(of('z'), 3); put(a, n - 1); var head = out.length; /* 沒打中的、今天寫錯的，一定出，而且最早出來 */ put(b.filter(function (z) { return z.o < 40; }), !sh && first ? 5 : 3); put(l.filter(function (z) { return z.k !== 'd' && z.o < 40; }).sort(function (x, y) { return x.o - y.o; }), n); put(of('d').filter(function (z) { return z.o < 40; }), n); put(l.slice().sort(function (x, y) { return x.o - y.o; }), n); // 今天出過的最後才再出
    if (out.length < 3) return []; var top = out.splice(0, Math.min(head, out.length - 1)); big = out.slice().sort(function (x, y) { return y.tot + (y.r.wrong || 0) * 2 - x.tot - (x.r.wrong || 0) * 2; })[0]; out.splice(out.indexOf(big), 1);
    out = out.filter(function (q, i) { return i % 2 === 0; }).concat(out.filter(function (q, i) { return i % 2; }).reverse()); /* 救回來的、快忘記的、前幾天的錯開 */ big.big = true; return top.concat(out, big);
  };

  /* ---------- 這一筆是哪一招 ---------- */
  U.kind = function (s) {
    var L = HW.len(s), a = s[0], b = s[s.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], ch = Math.sqrt(dx * dx + dy * dy), g = Math.atan2(dy, dx) * 180 / Math.PI, i, r, dev = 0; if (L < 13) return 'dian'; if (ch < L * 0.6) return 'zhe';
    r = HW.resampleN(s, 9); for (i = 1; i < 8; i++) dev = Math.max(dev, Math.abs(dy * r[i][0] - dx * r[i][1] + b[0] * a[1] - b[1] * a[0]) / ch); if (dev > ch * 0.24) return 'zhe';
    if (g > 24 && g < 66) return L < 26 ? 'dian' : 'na'; if (g >= 66 && g <= 106) return 'shu'; if (g > 106 || g < -160) return Math.abs(g) > 174 ? 'heng' : 'pie'; return g < -22 ? 'ti' : 'heng';
  };
  /* 和標準筆順接得上嗎（可以跳過一兩筆：連筆寫的時候） */
  function flow(q, s) {
    var T = HW.std[q.c] || HW.strokesOf(q.c) || [], a = s[0], b = s[s.length - 1], L = HW.len(s), j, t, u, v, c, m; q.at = q.at || 0;
    for (j = q.at; j < Math.min(T.length, q.at + 3); j++) { t = T[j]; u = t[0]; v = t[t.length - 1]; m = HW.len(t) || 1; c = ((b[0] - a[0]) * (v[0] - u[0]) + (b[1] - a[1]) * (v[1] - u[1])) / ((Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) * (Math.hypot(v[0] - u[0], v[1] - u[1]) || 1)); if ((c > 0.62 || L < 8 && m < 25) && Math.hypot(a[0] + b[0] - u[0] - v[0], a[1] + b[1] - u[1] - v[1]) < 62 && L / m > 0.3 && L / m < 3.2) { q.at = j + 1; return true; } } q.at++; return false;
  }

  /* ---------- 圖 ---------- */
  function svg(vb, h, cls) { return '<svg viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + h + '</svg>'; }
  function p(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  var HUE = { heng: '#4fd2ff', shu: '#ffd23e', pie: '#8ff06a', na: '#ff9a3c', dian: '#ff5c4d', zhe: '#c79bff', ti: '#ff8fd0' };
  function blade(c) { return p('M-104 16Q-26 -52 104 -8Q-6 -6 -104 16Z', c, INK, 7) + p('M-74 1Q-20 -31 58 -13Q-10 -18 -74 1Z', '#fff'); }
  function star(r, R, n, f) { var d = '', i, a, q; for (i = 0; i < n * 2; i++) { a = Math.PI * i / n; q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (Math.sin(a) * q).toFixed(1) + ' ' + (-Math.cos(a) * q).toFixed(1); } return p(d + 'Z', f, INK, 6); }
  /* 打在他身上的那一下。六張先畫好放著，要用的時候只動位置，寫字才不會卡 */
  var CUT = {
    heng: blade(HUE.heng), pie: blade(HUE.pie), ti: blade(HUE.ti), shu: blade(HUE.shu),
    na: blade(HUE.na) + p('M-70 34q-16 -4 -26 8M-34 30q-10 2 -16 12M60 26q18 -2 26 10', 0, '#fff', 8),
    dian: star(44, 92, 9, HUE.dian) + star(24, 56, 8, '#ffe14d') + '<circle r="17" fill="#fff"/>',
    zhe: [0, 120, 240].map(function (r) { return '<g transform="rotate(' + r + ')">' + p('M0 -88C52 -88 88 -46 84 2C72 -36 40 -58 0 -58C-14 -58 -14 -88 0 -88Z', HUE.zhe, INK, 7) + p('M4 -80C40 -78 64 -56 74 -28', 0, '#fff', 6) + '</g>'; }).join('')
  };
  var PUFF = p('M-26 0a13 13 0 0 1 10 -20a17 17 0 0 1 32 0a13 13 0 0 1 8 22a14 14 0 0 1 -24 12a14 14 0 0 1 -26 -14Z', '#fff', INK, 6);
  var HAT = svg('0 0 100 80', p('M10 62C8 26 40 6 64 14C82 20 92 40 94 62C82 50 76 44 70 46Q42 38 10 62Z', '#7a69e0', INK, 5) + p('M24 40L38 24M44 34L58 18', 0, '#b9adff', 6) + p('M6 58Q42 34 74 48L72 62Q42 48 10 72Z', '#fff', INK, 5) + '<circle cx="93" cy="64" r="9" fill="#fff" stroke="' + INK + '" stroke-width="5"/>');
  var FLOOR = (function () { // 練習紙鋪成的台子：米字格往遠處延伸
    var h = '<path d="M0 118H400V300H0Z" fill="var(--g)"/>', i; for (i = -7; i <= 7; i++) h += p('M' + (200 + i * 14) + ' 118L' + (200 + i * 66) + ' 300', 0, 'var(--l)', 2.4, i % 2 ? ' stroke-dasharray="7 9"' : ''); [118, 130, 147, 172, 208, 258].forEach(function (y, k) { h += p('M0 ' + y + 'H400', 0, 'var(--l)', 2.4, k % 2 ? ' stroke-dasharray="7 9"' : ''); }); return h;
  })();
  function sky(k) { return ['<circle cx="200" cy="112" r="92" fill="var(--s)"/>' + p('M0 118C36 84 70 100 96 76C120 96 140 88 150 118M260 118C284 78 320 92 342 66C366 90 384 84 400 104V118', 'var(--m)'), '<circle cx="306" cy="52" r="34" fill="var(--s)"/>' + p('M0 118V84L30 60L66 90L104 50L150 96L190 74L236 104L286 72L330 98L372 66L400 88V118Z', 'var(--m)'), [18, 52, 86, 306, 340, 380].map(function (x, i) { return p('M' + x + ' 118V' + (i % 2 ? 6 : 18), 0, 'var(--m)', 11) + p('M' + (x - 5) + ' 40H' + (x + 5) + 'M' + (x - 5) + ' 78H' + (x + 5), 0, 'var(--s)', 2.5); }).join('')][k]; }

  function ink(S, c, w) { return Pad.svg(S, { color: c || '#fff', width: w || 9, pad: 6 }); }
  function sign(q) { var m = q.miss || q.copy ? '' : q.mv, z = Paper.zyHTML(q.zy); if (m === 'eat') z = z.replace(/<i>[ㄅ-ㄩ]<\/i>/, '<i class="rgEat">？</i>'); /* 頭目的招式 */ return '<span class="zsPz' + (q.big ? ' zsHot' : '') + (q.w.length > 6 ? ' rgLg' + Math.min(9, q.w.length) : '') + (m === 'flip' ? ' rgFlip' : '') + '"><span class="zsW">' + q.w.split('').map(function (c) { return c === q.c ? '<i class="zsQ"><em>' + (m === 'copy' ? '<s class="rgBad">' + q.fake + '</s>' : '') + '</em>' + z + '</i>' : '<b>' + c + '</b>'; }).join('') + '</span></span>'; }

  /* ---------- 開打。o：{ list, boss, fin 收尾的那一場, over(打完了沒, 有沒有全部一次寫對) } ---------- */
  function bout(o) {
    var D = data(), list = o.list, n = list.length, i = 0, q, boss = o.boss, busy = true, ended = false, down = false, late = 0, wait0 = 0, step = 0, hits = 0, inks = [], clean = 0, hats = 0, total = 0, nice = 0, fast = null, mt = 0, look = o.look, W = Rg.data('cn'), mv = Rg.move('cn'), top0 = W.top, bank = W.run, best = 0, broke = false, nerv = false, lost = [], saved = [], ball = null, paid = false;
    /* 這一場的招式，最多三題（ring.js） */
    function dress(z) { if (z.mv) return; if (mv.k === 'copy') z.fake = (root.Twins ? Twins.of(z.c) : '')[0] || list.filter(function (y) { return y.c !== z.c; })[0].c; if (mv.k === 'eat' && z.zy.replace(/[ˊˇˋ˙]/g, '').length < 2) return; if (mv.k === 'flip' && z.w.length > 4) { var c = z.it && z.it.card, w = (c && c.w || []).filter(function (t) { return t.length < 5 && t.length > 1 && t.indexOf(z.c) >= 0; })[0]; if (w) z.w = w; } z.mv = mv.k; }
    [1, 3, 5].forEach(function (j) { if (list[j] && !list[j].big) dress(list[j]); }); list.forEach(function (z) { if (!list.some(function (y) { return y.mv; })) dress(z); }); /* 預告過的招式一定會出現 */
    function pay() { if (!paid) { paid = true; Rg.add('cn'); } }
    var bg = el('<div class="zsBout zsL' + look + '" role="dialog" aria-label="一筆一招"><div class="zsStage">' + svg('0 0 400 300', sky(look) + FLOOR, 'zsBg" preserveAspectRatio="none') + '<div class="zsHp"><b>' + boss.n + '</b>' + list.map(function () { return '<i></i>'; }).join('') + '</div>' + Rg.tag('cn') + '<div class="zsSign"></div><div class="zsB"><i class="zsSh"></i><div class="zsIn">' + Mon.svg(boss, 'angry', { crown: true }) + '<span class="zsHat">' + HAT + '</span></div></div><div class="zsHit">' + Object.keys(CUT).map(function (k) { return '<i data-c="' + k + '">' + svg('-110 -110 220 220', CUT[k]) + '</i>'; }).join('') + '<i data-c="puff">' + svg('-110 -110 220 220', PUFF) + '</i></div><b class="zsRun"></b></div>'
      + '<div class="zsDesk"><p class="zsTip"></p><div class="zsMid"><div class="zsBox"><i class="zsX"></i></div><button type="button" class="zsRub" aria-label="擦掉">🧽</button><button type="button" class="zsOk" hidden>寫好了</button></div><div class="zsEnd"><button type="button" class="zsNo">想不起來</button><button type="button" class="zsSkip" data-next>不打了</button></div></div><div class="zsAir"></div></div>');
    bg.style.top = $('.bar').getBoundingClientRect().height + 'px'; document.body.appendChild(bg); document.documentElement.classList.add('noScroll'); document.body.classList.add('zsOn');
    var st = $('.zsStage', bg), B = $('.zsB', bg), I = $('.zsIn', bg), H = $('.zsHit', bg), sg = $('.zsSign', bg), run = $('.zsRun', bg), tip = $('.zsTip', bg), box = $('.zsBox', bg), okb = $('.zsOk', bg), air = $('.zsAir', bg), desk = $('.zsDesk', bg), cells = $$('.zsHp i', bg), hat = $('.zsHat', bg), cut = {}, pad, cur0 = G.cur; $$('i', H).forEach(function (e) { cut[e.getAttribute('data-c')] = e; });
    function alive() { return !ended && bg.isConnected; }
    function play(e, fr, op) { if (F.calm || !e) return null; return e.animate(fr, op); }
    function done(e, fr, op) { return G.anim(e, fr, op); }
    var watch = setInterval(function () { if (o.fin && (G.cur !== cur0 || G.phase === 'home')) close(); }, 150);
    function close(all) { if (ended) return; ended = true; live = null; if (hits >= n / 2) pay(); G.save();  clearInterval(watch); clearTimeout(late); clearTimeout(wait0); clearTimeout(mt); pad.off(); document.documentElement.classList.remove('noScroll'); document.body.classList.remove('zsOn'); try { speechSynthesis.cancel(); } catch (e) {} bg.classList.add('zsBye'); $$('.zsHalf').forEach(function (h) { h.remove(); }); setTimeout(function () { bg.remove(); }, F.calm ? 10 : 160); o.over(all); }
    live = close;

    pad = Pad.make(box, { want: list[0].c, k: 'han', big: true, idle: 350, label: '默寫的格子', onDown: function () { down = true; clearTimeout(late); clearTimeout(wait0); okb.hidden = true; }, onStart: function () { box.classList.add('has'); hush(); tip.textContent = ''; }, onStroke: function (me, k) { down = false; hit(me.strokes()[k], k); }, onIdle: function () { judge(0); } });
    pad.o.onBack = function () { clearTimeout(late); clearTimeout(wait0); okb.hidden = true; q.at = Math.max(0, q.at - 1); step = Math.max(0, step - 1); run.textContent = ''; back(step); if (pad.empty()) box.classList.remove('has'); }; /* 橡皮擦退一筆 */ $('.zsRub', bg).onclick = function () { if (busy || pad.empty()) return; wipe(); F.snd('swish'); }; $('.zsSkip', bg).onclick = function () { close(); }; okb.onclick = function () { okb.hidden = true; judge(9); }; $('.zsNo', bg).onclick = function () { if (!busy) { oops(); q.miss = Math.max(1, q.miss); log(false); show(); } };
    function oops() { bank = W.run = 0; nerv = false; Rg.sweat(I, false); if (ball) { Rg.splat(ball, st); ball = null; } if (!q.miss && !q.copy) { lost.push(q); W.no[q.c] = G.today; Rg.trim(W.no); } } /* 斷了從 0 開始，紀錄不會少 */
    function count(k) { run.innerHTML = k > 1 ? k + '<small>連</small>' : ''; }
    function wipe() { count(bank); clearTimeout(late); clearTimeout(wait0); pad.clear(); box.classList.remove('has'); okb.hidden = true; q.at = 0; step = 0; back(0); }

    /* ---------- 頭目 ---------- */
    function back(k) { B.style.transform = 'translateX(-50%) scale(' + (1 - Math.min(k, 9) * 0.034).toFixed(3) + ')'; } // 一筆退一步：越退越遠
    function mood(m, ms) { Mon.mood(I, m); clearTimeout(mt); if (ms) mt = setTimeout(function () { if (alive() && hits < n) Mon.mood(I, face()); }, ms); }
    function face() { return nerv ? 'scared' : hits > n * 0.65 ? 'scared' : hits > n * 0.3 ? 'angry' : 'smirk'; }
    function hush() { $$('.zsSay', bg).forEach(function (b) { b.remove(); }); }
    function say(t, ms) { hush(); var b = el('<div class="zsSay">' + t + '</div>'); st.appendChild(b); done(b, [{ transform: 'translateX(-50%) scale(.4)' }, { transform: 'translateX(-50%) scale(1.1)' }, { transform: 'translateX(-50%)' }], { duration: 170 }); setTimeout(function () { b.remove(); }, ms); }
    function note(t) { tip.textContent = t; play(tip, [{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 200 }); }

    /* 出題：衝過來、把牌子舉起來。牌子一出來就可以寫 */
    function ask(again) {
      q = list[i]; q.at = 0; step = 0; busy = false; down = false; pad.o.want = q.c; pad.lock(false); pad.clear(); box.classList.remove('has'); okb.hidden = true; count(bank); back(0); if (ball) { ball.remove(); ball = null; } bg.classList.toggle('rgUp', q.mv === 'flip' && !q.miss && !q.copy); bg.classList.toggle('zsLast', !!q.big); hat.style.display = q.nap ? '' : 'none'; mood(q.nap ? 'sleep' : q.big ? 'angry' : face()); D.t.indexOf(q.c) < 0 && D.t.push(q.c); G.save();
      sg.innerHTML = sign(q); note(again ? '再來一次！' : q.big ? '最後一個！' : q.mv ? mv.tip : q.back && q.back < G.today ? G.dayName(q.back) + '沒打中的字，先打他！' : q.a ? '今天考卷上寫錯的字！' : q.nap ? '快忘記的字！寫對就拿掉睡帽' : i ? '' : bank > 1 ? '接著上次的 ' + bank + ' 連打！' : '寫一筆，打他一下！'); if (q.mv === 'snow' && !again && !q.miss) ball = Rg.ball(st, I); setTimeout(function () { if (alive() && list[i] === q) G.speak(q.w); }, i ? 200 : 380);
      play(sg, [{ transform: 'translateX(-50%) translateY(60px) scale(.3)', opacity: 0 }, { transform: 'translateX(-50%) scale(1.1)', opacity: 1, offset: 0.65 }, { transform: 'translateX(-50%)' }], { duration: 230, easing: 'ease-out' });
      if (again) return; if (q.big) { F.snd('drum'); setTimeout(function () { if (alive()) { F.snd('stamp'); F.shake(st, 12); } }, F.calm ? 0 : 230); play(I, [{ transform: 'translateY(-10%) scale(.3)' }, { transform: 'translateY(-46%) scale(.8)', offset: 0.5 }, { transform: 'scale(1.16,.86)', offset: 0.8 }, { transform: 'none' }], { duration: 330, easing: 'ease-in' }); }
      else { F.snd('boing'); play(I, [{ transform: 'translateY(-26%) scale(.2)' }, { transform: 'translateY(-34%) scale(.6)', offset: 0.45 }, { transform: 'scale(1.18,.82)', offset: 0.8 }, { transform: 'none' }], { duration: 270, easing: 'ease-in' }); }
    }

    /* ---------- 一筆一招 ---------- */
    var SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24, 26, 28];
    function pose(k, z, r) { // 被打到的樣子：第一格先停住（停格），再彈回來
      var a = { heng: 'translateX(' + 15 * z + '%) rotate(' + 13 * z + 'deg) scale(.88,1.08)', pie: 'translateX(' + -13 * z + '%) rotate(' + -15 * z + 'deg) scale(.9,1.08)', shu: 'scale(' + (1 + 0.26 * z) + ',' + (1 - 0.34 * z) + ')', na: 'translate(' + 6 * z + '%,' + -7 * z + '%) rotate(' + -26 * z + 'deg)', dian: 'translateY(' + -17 * z + '%) scale(1.1,.94)', zhe: 'scaleX(' + (1 - 1.7 * z).toFixed(2) + ')', ti: 'translateY(' + -20 * z + '%) rotate(' + 11 * z + 'deg) scale(.9,1.12)' }[k];
      return [{ transform: a, easing: 'steps(1,end)' }, { transform: a, offset: 0.24, easing: 'ease-out' }, { transform: k === 'shu' ? 'scale(.93,1.08)' : 'rotate(' + (r % 2 ? 4 : -4) * z + 'deg) scale(1.04,.97)', offset: 0.68 }, { transform: 'none' }];
    }
    function hit(s, k, quick) { // s：這一筆（0～100），k：這個字的第幾筆。quick：結尾的重播
      if (!s || !alive() || busy && !quick) return; var t = U.kind(s), good = quick || flow(q, s), L = HW.len(s), z = Math.min(1.5, 0.62 + L / 95) * (good ? 1 : 0.55), fly = F.calm ? 0 : quick ? 40 : 85, a = box.getBoundingClientRect(), r0 = bg.getBoundingClientRect(), b = I.getBoundingClientRect(), u = a.width / 100, m = s[s.length >> 1], x0 = a.left - r0.left, y0 = a.top - r0.top, mx = (s[0][0] + s[s.length - 1][0]) / 2, my = (s[0][1] + s[s.length - 1][1]) / 2, tx, ty, w, e, v, g; if (!quick) { step++; total++; if (good) nice++; }
      if (t === 'zhe' || t === 'dian') { mx = m[0]; my = m[1]; } tx = b.left - r0.left + b.width * (0.5 + (k % 3 - 1) * 0.09) - x0 - mx * u; ty = b.top - r0.top + b.height * 0.56 - y0 - my * u; g = Math.atan2(s[s.length - 1][1] - s[0][1], s[s.length - 1][0] - s[0][0]) * 180 / Math.PI;
      /* 1. 那一筆自己離開紙，飛過去 */
      e = document.createElement('i'); e.className = 'zsFly'; e.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + a.width + 'px;height:' + a.width + 'px;transform-origin:' + mx * u + 'px ' + my * u + 'px'; e.innerHTML = '<svg viewBox="0 0 100 100"><path d="' + Pad.path(s.length > 24 ? s.filter(function (q0, j) { return j % 2 === 0 || j === s.length - 1; }) : s) + '" stroke="' + INK + '" stroke-width="' + (good ? 14 : 9) + '"/><path d="' + Pad.path(s) + '" stroke="' + HUE[t] + '" stroke-width="' + (good ? 9.5 : 5) + '"/>' + (good ? '<path d="' + Pad.path(s) + '" stroke="#fff" stroke-width="3.6"/>' : '') + '</svg>';
      if (!F.calm) { air.appendChild(e); v = e.animate([{ transform: 'scale(1.12)', opacity: 1 }, { transform: 'translate(' + tx + 'px,' + ty + 'px) rotate(' + (t === 'zhe' ? 300 : t === 'pie' ? -200 : t === 'dian' ? 160 : 0) + 'deg) scale(' + (good ? 0.85 : 0.5) + ')', opacity: 1 }], { duration: fly, easing: 'cubic-bezier(.3,.2,.9,.7)', fill: 'forwards' }); v.onfinish = function () { e.remove(); }; setTimeout(function () { e.remove(); }, fly + 260); }
      /* 2. 打在他身上（用延遲排好，和飛過去的那一下對齊） */
      w = cut[good ? t : 'puff']; var wz = b.width * (good ? 1.45 : 1) * z; w.style.left = b.left - r0.left + b.width * (0.5 + (k % 3 - 1) * 0.09) - wz / 2 + 'px'; w.style.top = b.top - r0.top + b.height * (t === 'na' ? 0.78 : 0.55) - wz / 2 + 'px'; w.style.width = wz + 'px'; w.style.rotate = good && t !== 'dian' && t !== 'zhe' ? (t === 'na' ? g * 0.3 : g).toFixed(0) + 'deg' : '0deg';
      play(w, t === 'dian' || t === 'zhe' || !good ? [{ transform: 'scale(.5) rotate(0)', opacity: 1 }, { transform: 'scale(1) rotate(' + (t === 'zhe' ? 150 : 14) + 'deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(1.15) rotate(' + (t === 'zhe' ? 380 : 26) + 'deg)', opacity: 0 }] : [{ transform: 'translateX(-34%) scale(.3,1.5)', opacity: 1 }, { transform: 'scale(1.15,1.1)', opacity: 1, offset: 0.28 }, { transform: 'translateX(5%) scale(1.2,.9)', opacity: 1, offset: 0.55 }, { transform: 'translateX(26%) scale(1.1,.05)', opacity: 0 }], { duration: quick ? 130 : 260, delay: fly, easing: 'ease-out' });
      if (B.zsA) B.zsA.cancel(); B.zsA = play(I, pose(t, good ? Math.min(1.15, 0.5 + z * 0.5) : 0.3, k), { duration: quick ? 110 : 250, delay: fly }); if (!quick) { B.style.transitionDelay = fly + 'ms'; back(step); } mood('hit', quick ? 0 : 620);
      /* 3. 聲音：揮出去、打到。一筆比一筆高 */
      var h = SCALE[Math.min(SCALE.length - 1, quick ? k % 12 : k)], f = 311 * Math.pow(2, h / 12), at = fly / 1000, vo = good ? 1 : 0.42; if (!quick) F.noise(0, 0.1, { heng: 2400, pie: 3000, ti: 3400, shu: 1500, na: 1300, dian: 800, zhe: 2000 }[t], 0.8, 0.3 * vo);
      F.noise(at, t === 'dian' ? 0.2 : 0.09, t === 'dian' ? 480 : 1000, 0.5, 0.75 * vo); F.tone(t === 'shu' ? 170 : 240, at, 0.12, 'square', 0.1 * vo, 70); F.tone(f, at, 0.15, 'triangle', 0.16 * vo, t === 'zhe' ? f * 1.12 : 0); if (good && L > 45) F.tone(f * 2, at + 0.02, 0.12, 'sine', 0.06);
      if (quick) return; try { if (navigator.vibrate && !F.mute()) navigator.vibrate(good ? 12 : 5); } catch (x) {}
      if (bank + step > 1) { count(bank + step); play(run, [{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 140, delay: fly }); } if (good && L > 60) play(st, [{ transform: 'none' }, { transform: 'translate(4px,3px)' }, { transform: 'translate(-3px,-2px)' }, { transform: 'none' }], { duration: 120, delay: fly });
      if (pad.count() >= Math.max(5, q.tot)) { clearTimeout(late); late = setTimeout(function () { if (!down) judge(-1); }, 130); } // 筆畫夠了：先看一眼，寫對了就不用等停筆
    }

    /* ---------- 寫完了嗎 ---------- */
    function judge(k) {
      if (busy || down || !alive() || pad.empty()) return; clearTimeout(late); clearTimeout(wait0); var c = pad.count(), few = c < q.tot * 0.7, less = c < q.tot, r = pad.check(q.c), soft = (r.v === 'almost' || r.v === 'unsure') && !r.poor && !r.part && !few;
      if (r.v === 'ok' || q.copy > 2 && soft || q.copy && soft && q.huh > 1) return win(); if (k < 0) { late = setTimeout(function () { judge(0); }, 500); return; }
      if (k < 9 && few) { wait0 = setTimeout(function () { if (alive() && !busy && !pad.empty()) okb.hidden = false; }, 3200); return; } // 還差很多筆：他在想，一直等
      if (!k) { late = setTimeout(function () { judge(1); }, less ? 2600 : 850); return; }
      if (r.v === 'other' && r.as) return miss(r.as); q.huh++; if (q.huh > 2 && !q.copy) { q.huh = 0; oops(); q.miss = Math.max(1, q.miss); log(false); return show(); } F.snd('huh'); play(I, [{ transform: 'none' }, { transform: 'rotate(-13deg) scale(1.1,.92)' }, { transform: 'rotate(-10deg)' }, { transform: 'none' }], { duration: 520 }); say(r.poor || r.v === 'blank' ? '這什麼？我看不懂！' : '咦？看不清楚！', 1300); var ex = r.miss && r.miss.length === 1 && !r.part; wipe(); note(ex ? '好像少一筆，再寫一次' : '看不清楚，慢慢寫一次');
    }
    /* 記到每日複習：一個字一天一次，用 Paper.record 的規則 */
    function log(ok, S) {
      if (q.log || !q.it) return; q.log = true; var r = G.st.cards[q.id], od = r && r.last, m; if (r && r.last === G.today) return; var res = Paper.record(G.st, q.it, ok ? 'ok' : 'fail', false, G.today); if (ok && S) { Sheet.store.addInk(q.id, G.today, S); m = G.team().filter(function (x) { return x.id === q.id; })[0]; if (m) { var from = m.lv, rec = G.st.cards[q.id]; if (root.Evo && Evo.far) Evo.far(m, G.today - Math.max(od || 0, m.last || 0)); m.ink = S; m.last = G.today; m.lv = Math.max(m.lv, Math.min(6, rec.b)); if (o.fin && res && G.cur && G.cur.joined) G.cur.joined.push({ o: m, from: from, to: m.lv, fresh: false }); } } G.save();
    }
    /* 寫成別的字：他接住、戴上假鬍子，說這是哪個字 */
    async function miss(as) {
      busy = true; pad.lock(true); oops(); q.miss++; log(false); var S = pad.save(), c = el('<div class="zsGot">' + ink(S, INK, 8) + '<span>' + Crew.FAKE + '</span></div>'); st.appendChild(c); pad.clear(); box.classList.remove('has'); okb.hidden = true; F.snd('swish'); mood('smug'); run.textContent = ''; back(0);
      play(c, [{ transform: 'translate(-50%,190%) scale(1.5)' }, { transform: 'translate(-50%,-10%) scale(1.06)', offset: 0.75 }, { transform: 'translate(-50%,0)' }], { duration: 220, easing: 'ease-out' }); play($('span', c), [{ transform: 'translate(-50%,-160%) rotate(-50deg)', opacity: 0 }, { transform: 'translate(-50%,-160%) rotate(-50deg)', opacity: 1, offset: 0.1 }, { transform: 'translate(-50%,-50%) scale(1.2)', offset: 0.8 }, { transform: 'translate(-50%,-50%)' }], { duration: 240, delay: 230, fill: 'backwards' });
      setTimeout(function () { if (!alive()) return; F.snd('boing'); say('這是「' + as + '」', 1700); }, F.calm ? 0 : 240); await F.wait(1950); if (!alive()) return; play(c, [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-160%,120%) rotate(-160deg) scale(.5)', opacity: 0 }], { duration: 200, easing: 'ease-in' }); setTimeout(function () { c.remove(); }, F.calm ? 0 : 190);
      return show(as); /* 第一次寫錯就看一次筆順，不用再猜一次 */
    }
    /* 看一次筆順，蓋起來再寫；第三次還錯，留著淡淡的字照著描 */
    async function show(as) {
      busy = true; hush(); pad.lock(true); pad.clear(); box.classList.remove('has'); okb.hidden = true; run.textContent = ''; back(0); mood('smirk'); note(as ? '你寫的是「' + as + '」，看一次「' + q.zy + '」怎麼寫' : '看一次怎麼寫'); q.copy = (q.copy || 0) + 1; q.huh = 0; $$('.zsShow', box).forEach(function (e) { e.remove(); }); var v = el('<div class="zsShow"></div>'), t, z; box.appendChild(v); await Paper.loadStd([q.c]); if (!alive()) return; t = Paper.strokeOrder(v, q.c, { size: Math.round(box.clientWidth * 0.94), speed: 2.1 }) || 0.9; await F.wait(Math.min(5200, t * 1000) + 420); if (!alive()) return;
      if (q.copy > 2) { v.classList.add('zsPale'); } else { z = el('<i class="zsLid"></i>'); box.appendChild(z); F.snd('page'); await done(z, [{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 200, easing: 'ease-in' }); v.remove(); await F.wait(F.calm ? 0 : 160); if (!alive()) return; done(z, [{ transform: 'none' }, { transform: 'translateY(100%)', opacity: 0 }], { duration: 170 }).then(function () { z.remove(); }); }
      if (!alive()) return; ask(true); note(q.copy > 2 ? '照著描一次' : '蓋起來了，換你！');
    }

    /* ---------- 寫對：整個字站起來補一記重擊 ---------- */
    function win() {
      busy = true; hush(); note(''); okb.hidden = true; var good = !q.miss && !q.copy, was = bank; q.soft = !good; if (good) { clean++; bank += Math.min(step, q.tot + 1); W.run = bank; best = Math.max(best, bank); if (bank > W.top) W.top = bank; if (W.no[q.c]) Rg.beat(W, q.c); if (q.a) saved.push(q.c); q.gag = !broke && top0 >= 10 && bank > top0; if (bank > top0) broke = true; q.nerv = !nerv && Rg.near('cn', bank, top0); nerv = Rg.near('cn', bank, top0); } if (ball) { Rg.bounce(ball, I); ball = null; } if (!q.log) log(!q.miss && !q.copy, pad.save()); var S = pad.save(), z = q; inks.push({ S: S, c: q.c, soft: q.soft }); hits++; $$('.zsShow', box).forEach(function (e) { e.remove(); }); if (q.big) { pad.lock(true); return big(S); }
      var a = box.getBoundingClientRect(), r0 = bg.getBoundingClientRect(), b = I.getBoundingClientRect(), wd = Math.min(a.width * 0.86, 330) * (z.soft ? 0.7 : 1), e = el('<div class="zsMan" style="width:' + wd + 'px;left:' + (a.left - r0.left + a.width / 2) + 'px;top:' + (a.top - r0.top + a.height / 2) + 'px">' + Crew.svg(S, { col: Mon.color(boss), mood: 'fierce', lv: 3, still: true }) + '</div>'), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * 0.5 - a.top - a.height / 2;
      pad.clear(); pad.lock(true); box.classList.remove('has'); count(bank); if (z.soft) note('打中！'); if (!F.calm) air.appendChild(e); F.snd('up'); var T1 = F.calm ? 0 : 330;
      play(e, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) translateY(16px) scale(1.12,.84)', offset: 0.3 }, { transform: 'translate(-50%,-50%) translateY(16px) scale(1.12,.84)', offset: 0.42 }, { transform: 'translate(-50%,-50%) translate(' + dx * 0.9 + 'px,' + dy + 'px) rotate(-14deg) scale(.86)' }], { duration: T1, easing: 'ease-in', fill: 'forwards' });
      setTimeout(function () { if (!alive()) return e.remove(); boom(z, S, e, dx); }, T1);
    }
    function boom(z, S, e, dx) {
      var b = I.getBoundingClientRect(), c = [b.left + b.width / 2, b.top + b.height / 2]; F.snd('hit'); if (!z.soft) { F.snd('splat'); F.combo(hits + 1); } mood('hit', 700); try { if (navigator.vibrate && !F.mute()) navigator.vibrate(28); } catch (x) {} stamp(hits - 1, S); bg.classList.remove('zsWh'); if (!z.soft) { void bg.offsetWidth; bg.classList.add('zsWh'); } F.shake(st, z.soft ? 5 : 13); spark(c);
      play(e, [{ transform: 'translate(-50%,-50%) translate(' + dx * 0.9 + 'px,' + (c[1] - F.at(box)[1]) + 'px) rotate(-14deg) scale(.86)', opacity: 1 }, { transform: 'translate(-50%,-50%) translate(' + dx * 0.9 + 'px,' + (c[1] - F.at(box)[1]) + 'px) rotate(-10deg) scale(.9)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-50%) translate(' + (dx * 0.9 - 150) + 'px,' + (c[1] - F.at(box)[1] - 60) + 'px) rotate(-60deg) scale(.4)', opacity: 0 }], { duration: 330, fill: 'forwards' }); setTimeout(function () { e.remove(); }, 330);
      if (z.nap) { hats++; toss(b); hat.style.display = 'none'; F.snd('cork'); }
      if (B.zsA) B.zsA.cancel(); play(I, [{ transform: 'translateX(12%) rotate(20deg) scale(.8,1.14)', easing: 'steps(1,end)' }, { transform: 'translateX(12%) rotate(20deg) scale(.8,1.14)', offset: 0.22, easing: 'ease-out' }, { transform: 'translate(26%,-58%) rotate(520deg) scale(.16)' }], { duration: 330, fill: 'forwards' }); play(sg, [{ transform: 'translateX(-50%)', opacity: 1 }, { transform: 'translateX(-120%) translateY(-50%) rotate(-70deg)', opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
      setTimeout(function () { if (!alive()) return; I.getAnimations && I.getAnimations().concat(sg.getAnimations()).forEach(function (x) { x.cancel(); }); if (z.gag) { sg.innerHTML = ''; bg.classList.remove('rgUp'); Rg.gag({ s: 'cn', I: I, st: st, run: bank, title: function (t) { title(t); $('.zsT', st).classList.add('rgTt'); }, say: say, mood: function (m) { clearTimeout(mt); Mon.mood(I, m); } }).then(function () { if (!alive()) return; hush(); i++; ask(); }); return; } i++; ask(); Rg.sweat(I, nerv); if (z.nerv && !(q && q.mv)) note('他緊張了！快破紀錄了！'); }, F.calm ? 0 : 340);
    }
    /* 碎片和飛走的睡帽放在自己這一層（首頁的小東西還在 fxLayer 上走動，這裡先蓋住） */
    function spark(c) {
      if (F.calm) return; var r0 = bg.getBoundingClientRect(), i0; for (i0 = 0; i0 < 12; i0++) { (function (e, dx, dy) { e.className = 'zsBit'; e.style.cssText = 'left:' + (c[0] - r0.left) + 'px;top:' + (c[1] - r0.top) + 'px;background:' + ['#fff', '#ffd23e', Mon.color(boss), '#ff7f6a'][i0 % 4]; air.appendChild(e); e.animate([{ transform: 'scale(.5)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(200deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'translate(' + dx * 1.2 + 'px,' + (dy + 130) + 'px) rotate(420deg) scale(.6)', opacity: 0 }], { duration: 560 + i0 % 3 * 90, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards' }).onfinish = function () { e.remove(); }; })(document.createElement('i'), Math.cos(i0 * 0.524) * (120 + i0 % 3 * 50), Math.sin(i0 * 0.524) * (120 + i0 % 3 * 50) - 40); }
    }
    function toss(b) { if (F.calm) return; var r0 = bg.getBoundingClientRect(), e = el('<div class="zsToss" style="width:' + b.width * 0.8 + 'px;left:' + (b.left - r0.left + b.width * 0.1) + 'px;top:' + (b.top - r0.top - b.height * 0.1) + 'px">' + HAT + '</div>'); air.appendChild(e); done(e, [{ transform: 'none' }, { transform: 'translate(28vw,-90px) rotate(220deg)', offset: 0.35, easing: 'ease-in' }, { transform: 'translate(46vw,90vh) rotate(560deg)' }], { duration: 780, easing: 'ease-out' }).then(function () { e.remove(); }); }
    function stamp(k, S) { var c = cells[k]; if (!c) return; c.className = 'zsOff'; c.innerHTML = ink(S, INK, 9); play(c, [{ transform: 'scale(1.8)' }, { transform: 'none' }], { duration: 200 }); }

    /* ---------- 一字斬：孩子寫的字變成一刀，整個畫面被切成兩半 ---------- */
    async function big(S) {
      var a = F.at(box), r0 = bg.getBoundingClientRect(), wd = Math.min(innerWidth, innerHeight) * 0.6, e = el('<div class="zsOne" style="width:' + wd + 'px">' + ink(S, INK, 16) + ink(S, '#fff', 8) + '</div>'), h1, h2, ln; run.textContent = ''; clearTimeout(mt); Mon.mood(I, 'scared'); bg.classList.remove('zsWh'); bg.classList.add('zsDim'); pad.clear(); pad.lock(true); bg.appendChild(e); F.snd('drum'); setTimeout(function () { F.snd('drum'); }, 260);
      await done(e, [{ transform: 'translate(-50%,-50%) translate(' + (a[0] - r0.left - r0.width / 2) + 'px,' + (a[1] - r0.top - r0.height / 2) + 'px) scale(.55)' }, { transform: 'translate(-50%,-50%) scale(1.06)', offset: 0.55, easing: 'linear' }, { transform: 'translate(-50%,-50%) scale(1.16)' }], { duration: 760, easing: 'cubic-bezier(.2,.9,.3,1)' }); if (!alive()) return; if (F.calm) await F.wait(500);
      F.noise(0, 0.3, 3600, 0.8, 0.6); F.tone(1900, 0, 0.5, 'sine', 0.1, 700); ln = el('<i class="zsLine"></i>'); await done(e, [{ transform: 'translate(-50%,-50%) scale(1.16)' }, { transform: 'translate(-50%,-50%) rotate(-14deg) scale(3.4,.02)' }], { duration: 90, easing: 'ease-in' }); e.remove(); if (!alive()) return; bg.classList.remove('zsDim'); bg.appendChild(ln); await done(ln, [{ transform: 'rotate(var(--rz)) scaleX(0)' }, { transform: 'rotate(var(--rz)) scaleX(1)' }], { duration: 80 }); if (!alive()) return; await F.wait(F.calm ? 100 : 430); if (!alive()) return; // 切下去以後，先安靜一下
      h1 = bg.cloneNode(true); h2 = bg.cloneNode(true); [h1, h2].forEach(function (h, k) { h.className += ' zsHalf zsH' + k; h.removeAttribute('role'); $$('button', h).forEach(function (x) { x.removeAttribute('data-next'); }); }); ln.remove(); stamp(n - 1, S); bg.classList.add('zsKo'); Mon.mood(I, 'hit'); sg.innerHTML = ''; hat.style.display = 'none'; if (q.nap) hats++; document.body.appendChild(h1); document.body.appendChild(h2);
      F.snd('big'); F.snd('splat'); try { if (navigator.vibrate && !F.mute()) navigator.vibrate([45, 25, 80]); } catch (x) {} title('一字斬！'); desk.style.height = desk.offsetHeight + 'px'; desk.innerHTML = '';
      await Promise.all([[h1, -1], [h2, 1]].map(function (x) { return done(x[0], [{ transform: 'none' }, { transform: 'translate(' + x[1] * 26 + 'px,' + x[1] * 22 + 'px) rotate(' + x[1] * 0.6 + 'deg)', offset: 0.5, easing: 'ease-in' }, { transform: 'translate(' + x[1] * 90 + 'px,' + x[1] * 105 + '%) rotate(' + x[1] * 9 + 'deg)' }], { duration: 1050, easing: 'cubic-bezier(.1,.8,.4,1)' }); })); h1.remove(); h2.remove(); if (!alive()) return; F.snd('stamp'); F.shake(st, 10); end();
    }
    function title(t) { $$('.zsT', bg).forEach(function (x) { x.remove(); }); var e = el('<h2 class="zsT">' + t + '</h2>'); st.appendChild(e); play(e, [{ transform: 'translateX(-50%) rotate(-4deg) scale(2)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-4deg) scale(.94)', opacity: 1 }, { transform: 'translateX(-50%) rotate(-4deg)' }], { duration: 230 }); }

    /* ---------- 結尾：每個字的連招重播一次 ---------- */
    async function end() {
      D.n++; pay(); G.save(); Rg.sweat(I, false); var all = clean === n, last = !o.fin && Rg.zz('cn'); if (all && o.fin && G.cur && G.cur.power == null) G.cur.power = true; // 每個字都一次寫對：收尾的巨人是完全體（和擂台一樣）
      desk.classList.add('zsFin'); desk.innerHTML = '<div class="zsRe"><div class="zsBox zsMini"></div><p class="zsTip">點一下跳過</p></div><div class="zsSum"><div class="zsInks">' + inks.map(function () { return '<i></i>'; }).join('') + '</div></div>'; box = $('.zsMini', desk); var row = $$('.zsInks i', desk), hop = false, j, k, s; function skip() { hop = true; } bg.addEventListener('pointerdown', skip); await F.wait(F.calm ? 0 : 200);
      for (j = 0; j < inks.length; j++) { if (!alive()) return; s = Pad.unpack(inks[j].S); box.innerHTML = '<svg viewBox="0 0 100 100">' + s.map(function (x) { return '<path d="' + Pad.path(x) + '"/>'; }).join('') + '</svg>'; var ps = $$('path', box); for (k = 0; k < s.length && !hop && !F.calm; k++) { ps[k].style.opacity = 1; hit(s[k], k, true); await F.wait(Math.max(34, 62 - j * 5)); if (!alive()) return; } row[j].innerHTML = ink(inks[j].S, INK, 8); if (!hop && !F.calm) { play(row[j], [{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 160 }); F.combo(j + 2); await F.wait(110); } }
      bg.removeEventListener('pointerdown', skip); if (!alive()) return; Mon.mood(I, 'hit'); title('打倒了！'); F.snd('win'); $('.zsRe', desk).remove();
      var b = el('<div class="zsWrap"><p class="zsNum"><b>' + n + '</b>個字<b>' + total + '</b>招</p>' + Rg.score('cn', best, broke, !top0) + '<p class="zsMore">' + (saved.length ? '今天寫錯過的「' + saved.slice(0, 4).join('、') + '」' + (saved.length > 4 ? '……' : '') + '，這次一次就寫對！' : all ? '每個字都一次寫對！' : hats ? '拿掉 ' + hats + ' 頂睡帽！' : '') + '</p>' + Rg.list(lost.map(function (z) { return z.w.replace(z.c, '<em>' + z.c + '</em>'); })) + (last ? Rg.bye : '') + Rg.next('cn') + '<div class="zsGo">' + (o.fin ? '<button type="button" class="btn big ready yes" data-next>全員合體，打飛牠！</button>' : last ? '<button type="button" class="btn big ready yes" data-next>明天見</button>' : '<button type="button" class="btn zsBk">回桌上</button><button type="button" class="btn big ready yes" data-next>再打一場</button>') + '</div></div>'); $('.zsSum', desk).appendChild(b); if (last) { $$('.zsT', bg).forEach(function (x) { x.remove(); }); bg.classList.remove('zsKo'); Rg.night(I, boss); } done(b, [{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180 });
      await F.wait(F.calm ? 0 : 260); if (!alive()) return; $('.yes', b).onclick = function () { close(o.fin ? all : last ? '' : 'more'); }; if ($('.zsBk', b)) $('.zsBk', b).onclick = function () { close(all); };
    }
    U._now = function () { return { c: q && q.c, w: q && q.w, i: i, n: n, busy: busy, big: !!(q && q.big), nap: !!(q && q.nap), bank: bank, top0: top0, mv: q && q.mv || '', lost: lost.map(function (z) { return z.c; }), miss: q && q.miss, copy: q && q.copy, hits: hits, step: step, total: total, nice: nice, list: list.map(function (z) { return z.c; }) }; };
    ask();
  }

  function warm(l) { HW.warm(); if (Paper.loadStd) Paper.loadStd(l.map(function (q) { return q.c; })); }
  U.fin = async function (cur, sh) {
    var l = U.list(sh, N); if (!l.length) return; warm(l); await F.wait(F.calm ? 20 : 90); if (G.cur !== cur || G.phase === 'home') return; if (root.Tempo) Tempo.show(false); /* 前面演到一半的加速到這裡為止 */ $$('.lvup,.bub,.mvn').forEach(function (z) { z.remove(); });
    await new Promise(function (r) { bout({ fin: true, list: l, boss: G.boss(G.today), look: data().n % 3, over: r }); });
  };
  U.open = function () {
    if (Rg.zz('cn')) return Rg.sleep('cn', Rg.boss('cn')); /* 一天三場 */ var l = U.list(null, N), k = data().n; if (!l.length) return; warm(l); G.deep(); if (!busyDay.on) busyDay();
    bout({ list: l, boss: G.bossAt((G.today + k) % G.BOSS.length), look: k % 3, over: function (v) { if (v === 'more') setTimeout(U.open, 170); else if (!U.gone) G.home(); } });
  };
  /* 首頁打到一半跨過半夜，不要重新整理 */
  function busyDay() { busyDay.on = true; var f = root.NEWDAY_BUSY; root.NEWDAY_BUSY = function (nd) { return !!live || !!(f && f(nd)); }; }
  G.on('home', function () { if (live) { U.gone = true; live(); U.gone = false; } }); // 平板的「上一頁」
  U.pic = function () { HW.warm(); /* 櫃子打開就先把批改的字模準備好，開打時才不會卡 */ return '<i class="zsPicA">' + Mon.svg(Rg.boss('cn'), Rg.zz('cn') ? 'sleep' : 'hit', { crown: true, still: true }) + '</i>' + (Rg.zz('cn') ? '' : '<i class="zsPicB">' + svg('-110 -60 220 120', blade(HUE.heng)) + '</i>'); };
})(window);
