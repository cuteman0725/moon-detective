/* =====================================================================
   換你當老師（外掛）：打輸的頭目服氣了，拿著自己寫的爛紙條來求你教（出題、筆跡、台詞在 pupil.js，樣子在 teach.css，打扮在 mon.js 的 wear）
   怎麼玩（一張紙條 3 個字，大約 40 秒）
     隔天首頁   昨天打輸的頭目抱著「昨天那封信」來敲門 → 拆信，掉出來的是他的爛紙條 → 改完，今天的頭目才從信封裡跳出來（接在 mail.js 後面）
                不想教就直接按科目去寫考卷；想多教，可以叫下一個。第一天考完回到桌上，他就會先來拜師
     改紙條     拿紅筆直接畫：對的打勾、錯的圈起來（圈、叉、劃掉、點一下都算「這裡有錯」）；其他都對就按「改好了」
                漏掉錯字：他會流汗、偷看那一格 → 汗滴在那一格上 → 那個字自己抖起來。不直接說答案
     教他寫     圈到錯的，在下面的格子寫一次正確的（系統照樣批改）→ 他照著你的筆跡一筆一筆抄 →「原來是這樣！」
     長大       20 → 45 → 70 → 100 分，四次課打扮都不一樣；100 分由你親手寫，接著是畢業典禮（幫他撥帽穗、證書上有你寫的「小」）
     名冊       多一頁「我的學生」
     決戰       畢業的學生每張考卷會跑出來幫一次忙：有字寫錯被欺負時衝出來打字怪；沒有字寫錯，就在合體時先打頭目一下
   掛在 home、end、roster、lost、king；頭目的打扮用 Game.look。紀錄在 paperV1 的 cls（格式看 pupil.js）
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, M = window.Pupil, F = FX, P = Paper, S = SRS, C = M.data(G.store), $ = G.$, $$ = G.$$, el = G.el, anim = G.anim, RED = '#dc2f2f', TITLE = { twin: '聽寫小考', drop: '哈啾小考', ma: '數學小考', yin: '注音小考' };
  function boss(i) { return G.bossAt(i); }
  function name(i) { return boss(i).n; }
  function lesson(i) { return C.pu[i] ? C.pu[i].n : 0; }
  /* 他有沒有一張改到一半的（隔天要考的字，不能從這張看到答案，就換一張新的） */
  function half(i) { var h = C.half; return h && h.r && h.i === i && h.n === lesson(i) && (h.d === G.today || h.r.every(function (x) { return !quizz(x.r.id); })) ? h : null; }
  function quizz(id) { var r = id && G.st.cards[id]; return !!r && r.due <= G.today && r.last !== G.today || !!id && G.bag.rev.some(function (v) { return v.id === id && v.d < G.today; }); }
  /* 頭目的長相：拜師以後就一直穿著徒弟的打扮。n＝第幾課（來上課時穿的是這一課的） */
  G.look = function (o, i) { var p = C.pu[i]; return p && p.n ? Object.assign(o, { wear: p.n }) : o; };
  function pic(i, mood, n, x) { return Mon.svg(boss(i), mood || 'idle', Object.assign({ wear: n === undefined ? lesson(i) : n, band: n === 0 ? 1 : 0 }, x)); }
  function hop(e, h) { return anim(e, [{ transform: 'none' }, { transform: 'scale(1.14,.8)', offset: 0.2 }, { transform: 'translateY(-' + (h || 26) + 'px) scale(.92,1.1)', offset: 0.55 }, { transform: 'scale(1.08,.9)', offset: 0.85 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
  function kiddy(n) { return '<i class="wad"><u></u><u></u><b>？</b></i>'; } /* 還沒改，不知道幾分 */ // 他手上那張紙條

  /* ---------- 紅筆 ---------- */
  var pen = null;
  function penAt(x, y) { if (!pen) { pen = el('<div id="redpen"><svg viewBox="-16 -116 32 120" aria-hidden="true"><path d="M0 0L-7 -20H7Z" fill="#f7e3c0" stroke="#2a1b3d" stroke-width="3" stroke-linejoin="round"/><path d="M0 0L-2.6 -8H2.6Z" fill="#dc2f2f"/><rect x="-9" y="-96" width="18" height="76" fill="#dc2f2f" stroke="#2a1b3d" stroke-width="3"/><rect x="-5" y="-92" width="4" height="68" fill="#f58a80"/><rect x="-10" y="-112" width="20" height="18" rx="3" fill="#fff" stroke="#2a1b3d" stroke-width="3"/></svg></div>'); document.body.appendChild(pen); } pen.style.transform = 'translate(' + x + 'px,' + y + 'px)'; pen.classList.add('on'); }
  function penOff() { if (pen) pen.classList.remove('on'); }
  /* 孩子畫的是什麼：'tick' 勾；'mark' 圈、叉、劃掉、點一下、亂畫一團（都是「這裡有錯」）。sure＝很確定，不用等下一筆 */
  function read(st) {
    var s = st[st.length - 1], b = HW.bbox([s]), w = b[2] - b[0], h = b[3] - b[1], z = Math.max(w, h), p, i, low = 0, turn = 0, a, c, d, A, E; if (st.length === 1 && z < 9) return { k: 'mark', dot: true }; if (z < 9) return { k: 'mark' };
    p = HW.resampleN(s, 28); for (i = 1; i < 28; i++) if (p[i][1] > p[low][1]) low = i; for (i = 2; i < 28; i++) { a = Math.atan2(p[i - 1][1] - p[i - 2][1], p[i - 1][0] - p[i - 2][0]); c = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]); d = c - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; turn += d; }
    A = p[0]; E = p[27]; if (Math.abs(turn) > 3.6) return { k: 'mark', sure: true };
    if (low > 1 && low < 23 && E[0] > p[low][0] && E[1] < p[low][1] - z * 0.3 && A[1] < p[low][1] - h * 0.1 && A[0] < E[0]) return { k: 'tick', sure: true };
    if (E[0] - A[0] > z * 0.2 && A[1] - E[1] > z * 0.25) { // 往右上的一撇：前面有一小筆往下＝兩筆的勾；前面是反方向的一長筆＝叉
      if (st.length > 1) { var q = st[st.length - 2], y = q[q.length - 1], over = Math.abs((q[0][0] + y[0]) / 2 - (A[0] + E[0]) / 2) < z * 0.28; return { k: over ? 'mark' : 'tick' }; } return { k: 'tick' };
    } return { k: 'mark' };
  }
  /* 亂塗一團：繞了好幾圈、來回塗滿、一堆筆畫。圈兩圈、打叉、劃掉幾道都不算 */
  function mess(st) {
    var b = HW.bbox(st), z = Math.max(b[2] - b[0], b[3] - b[1]), all = 0, tn = 0; if (z < 24) return false;
    st.forEach(function (s) { var len = 0, i, n, p, a = null, c, d, x, y; for (i = 1; i < s.length; i++) { x = s[i][0] - s[i - 1][0]; y = s[i][1] - s[i - 1][1]; len += Math.sqrt(x * x + y * y); } all += len; if (len < z * 0.3) return; n = Math.max(6, Math.min(90, Math.round(len / z * 10))); p = HW.resampleN(s, n); for (i = 1; i < n; i++) { x = p[i][0] - p[i - 1][0]; y = p[i][1] - p[i - 1][1]; if (!x && !y) continue; c = Math.atan2(y, x); if (a !== null) { d = c - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; tn += Math.abs(d); } a = c; } });
    return st.length > 5 || all > z * 8.5 || tn > 18;
  }

  /* =================================================================
     上課：一張紙條
     ================================================================= */
  function teach(i, from) {
    return new Promise(function (over) {
      var n = lesson(i), nth = M.today(C, G.today), kind = M.kind(C, G.today, nth), m = boss(i), pn, note, foe, box, fast = false, state = 'wait', rows = [], out = null, left; G.deep(); if (C.k0 === undefined) { C.k0 = G.today; kind = M.kind(C, G.today, nth); }
      pn = Sheet.panel({ cls: 'tc', close: true, onClose: function () { tidy(); over(out); }, html: '<div class="tcS"><span class="foe">' + pic(i, 'scared', n) + '</span><span class="talk" aria-live="polite"></span><i class="chalk">第 ' + (n + 1) + ' 課<br>' + (n ? '現在 <b>' + n + '</b> 級' : '拜師') + '</i></div><div class="tcN"></div><div class="tcL"></div>' });
      function tidy() { penOff(); clearInterval(left); document.removeEventListener('pointermove', eyes); }
      function dead() { return !pn.el.isConnected || pn.el.classList.contains('bye'); }
      note = $('.tcN', pn.body); foe = $('.foe', pn.body); box = $('.tcL', pn.body); foe.style.setProperty('--mc', Mon.color(m)); pn.el.addEventListener('pointerdown', function () { fast = true; });
      function W(ms) { return F.wait(ms * (F.calm ? 0.5 : fast ? 0.45 : 1)); }
      function say(t, mood) { var e = $('.talk', pn.body); e.innerHTML = t; anim(e, [{ transform: 'scale(.75)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 200 }); if (mood) Mon.mood(foe, mood); }
      function gaze(x, y) { var r = foe.getBoundingClientRect(), a = x - r.left - r.width / 2, b = y - r.top - r.height * 0.45, d = Math.sqrt(a * a + b * b) || 1; foe.style.setProperty('--lx', (a / d * 5).toFixed(1) + 'px'); foe.style.setProperty('--ly', (b / d * 5).toFixed(1) + 'px'); }
      function eyes(e) { if (state !== 'guilty') gaze(e.clientX, e.clientY); } document.addEventListener('pointermove', eyes, { passive: true });
      say(M.hi[n + 1], 'scared'); F.snd('page');
      var hf = half(i); /* 上次改到一半的，接著改 */ (hf ? Promise.resolve({ kind: hf.kind, rows: hf.r.map(function (h) { return h.r; }) }) : M.note({ st: G.st, data: C, rev: G.bag.rev, today: G.today, who: i, kind: kind, n: n + 1 })).then(function (x) { if (!dead()) lay(x); });

      /* ---------- 紙條 ---------- */
      function lay(x) {
        kind = x.kind; window.Teach.rows = x.rows; note.className = 'tcN k-' + kind; note.style.setProperty('--mc', Mon.color(m));
        note.innerHTML = '<i class="stain s' + i + '"></i><div class="tcH"><b>' + TITLE[kind] + '</b><span>姓名：<em>' + m.n + '</em></span><i class="tcPt">？</i></div><div class="tcC">' + x.rows.map(function (r, k) { return '<div class="nc" data-r="' + k + '">' + cell(r) + '</div>'; }).join('') + '</div><svg class="tcI" aria-hidden="true"></svg>';
        var svg = $('.tcI', note); svg.setAttribute('viewBox', '0 0 ' + note.clientWidth + ' ' + note.clientHeight);
        if (kind === 'drop') x.rows.forEach(function (r, k) { if (r.bad && r.bad.lost) { var e = el('<i class="tcLost" style="left:' + (kind === 'drop' ? 12 + k * 33 : 50) + '%">' + Pad.svg(r.bad.lost, { color: '#4a5060', width: 9, pad: 6 }) + '</i>'); note.appendChild(e); r.fly = e; } });
        rows = x.rows.map(function (r, k) { var e = $('[data-r="' + k + '"]', note), y = { i: k, r: r, el: e, st: [], paths: [], v: '', miss: 0, done: false }; y.pad = Pad.make(e, { work: true, over: true, ink: 'rgba(0,0,0,0)', label: '第 ' + (k + 1) + ' 個：對的打勾、錯的圈起來', onDown: function (p, s) { down(y, p, s); }, onMove: function (p, s) { ink(y, p, s); }, onStroke: function (p, a, s) { up(y, p, s); } }); return y; });
        if (hf) resume(); anim(note, [{ transform: 'translateY(-80px) scale(.3) rotate(-30deg)', opacity: 0 }, { transform: 'translateY(6px) scale(1.03) rotate(1deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); fast = false; if (hf) { say('歡迎回來！<br>我們改到這裡。', 'happy'); var q0 = rows.filter(function (y) { return !y.done && y.v === 'mark'; })[0]; if (!open().length) finish(); else if (q0) fix(q0); else mode(); } else mode(); if (!C.n && !hf) { say('老師，錯的圈起來，<br>對的打勾！', 'scared'); demo(); } /* 第一次上課 */
        left = setInterval(nudge, 1000);
      }
      /* 改到哪裡就存到哪裡。r 那一格的題目、v 打勾還是圈、m 改錯幾次、ok 好了沒、k 老師寫的字 */
      function hold() { C.half = { i: i, d: G.today, n: n, kind: kind, r: rows.map(function (y) { var o = Object.assign({}, y.r); delete o.fly; return { r: o, v: y.v, m: y.miss, ok: y.done ? 1 : 0, k: y.ink || '' }; }) }; G.save(); }
      function resume() {
        rows.forEach(function (y, k) {
          var h = hf.r[k]; y.v = h.v; y.miss = h.m; y.done = !!h.ok; y.ink = h.k; if (h.k) { $$('.nb', y.el).forEach(function (b) { b.classList.remove('bad'); }); target(y).innerHTML = M.svg(M.copy(h.k, y.r.k), y.r.k, { color: '#3a4152' }); if (y.r.fly) { y.r.fly.remove(); y.r.fly = null; } }
          if (y.done) y.el.classList.add('ok'); if (y.v) y.paths = [ring(y, y.v === 'tick' ? 'tick' : 'circle')];
        });
      }
      function cell(r) {
        var b = '<span class="nb ' + r.k + '">' + (r.ink && !(r.bad && r.bad.how === 'unit') ? M.svg(r.ink, r.k) : '') + '</span>', num = r.k === 'num' || r.bad && r.bad.how === 'unit';
        if (num) return '<span class="mq' + (r.text ? ' long' : '') + '">' + r.q + '</span><span class="tcMa"><span class="nb num">' + M.svg(r.ink, 'num') + '</span>' + (r.text ? '<span class="nb unit">' + (r.bad && r.bad.how === 'unit' ? '' : '<b>' + r.unit + '</b>') + '</span>' : r.unit ? '<b class="un">' + r.unit + '</b>' : '') + '</span>';
        return r.word.split('').map(function (c) { return c !== r.ch ? '<span class="ch">' + c + '</span>' : '<span class="cell">' + (r.k === 'zy' ? '<span class="ch hot">' + c + '</span>' + b : b + P.zyHTML(r.zy)) + '</span>'; }).join('');
      }
      function target(y) { return $(y.r.bad && y.r.bad.how === 'unit' ? '.nb.unit' : '.nb', y.el); }

      /* ---------- 改：每一筆都畫在同一張紙上，再看是哪一格的 ---------- */
      var cur = null, at0 = null, live = null, timer = null, group = null, quiet = 0;
      function pos(p, q) { var r = p.cv.getBoundingClientRect(), n0 = note.getBoundingClientRect(), k = note.clientWidth / n0.width; return [(r.left + q[0] / p.w * r.width - n0.left) * k, (r.top + q[1] / p.h * r.height - n0.top) * k]; }
      function down(y, p, s) { if (state === 'wait' || state === 'end') return; clearTimeout(timer); quiet = 0; at0 = [pos(p, s[0])]; live = document.createElementNS('http://www.w3.org/2000/svg', 'path'); $('.tcI', note).appendChild(live); ink(y, p, s); }
      function ink(y, p, s) { if (!live) return; for (var k = at0.length; k < s.length; k++) at0.push(pos(p, s[k])); live.setAttribute('d', Pad.path(at0)); var r = p.cv.getBoundingClientRect(), z = s[s.length - 1]; penAt(r.left + z[0], r.top + z[1]); }
      function up(y, p) {
        p.S = []; penOff(); if (!live) return; var s = at0, e = live, b = HW.bbox([s]), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, best = y, bd = 1e9; live = null; F.snd('write');
        rows.forEach(function (r) { var q = r.el, x = cx < q.offsetLeft ? q.offsetLeft - cx : cx > q.offsetLeft + q.offsetWidth ? cx - q.offsetLeft - q.offsetWidth : 0, d = x + (cy < q.offsetTop ? q.offsetTop - cy : cy > q.offsetTop + q.offsetHeight ? cy - q.offsetTop - q.offsetHeight : 0); if (d < bd) { bd = d; best = r; } });
        if (group && group.y !== best) judge(); if (!group) group = { y: best, st: [], el: [] }; group.st.push(s); group.el.push(e); var k = read(group.st); timer = setTimeout(judge, k.sure ? 110 : k.dot ? 260 : 460);
      }
      function wipe(l) { l.forEach(function (e) { e.style.opacity = 0; setTimeout(function () { e.remove(); }, 260); }); }
      function ring(y, k) { var t = target(y), b = t.getBoundingClientRect(), n0 = note.getBoundingClientRect(), e = el('<span class="rg">' + Sheet.pen(k) + '</span>'), g = k === 'tick' ? 4 : 13; e.style.cssText = 'left:' + (b.left - n0.left - g) + 'px;top:' + (b.top - n0.top - g) + 'px;width:' + (b.width + g * 2) + 'px;height:' + (b.height + g * 2) + 'px'; note.appendChild(e); return e; }
      function judge() {
        clearTimeout(timer); var g = group; group = null; if (!g || dead()) return; if (state === 'end') return wipe(g.el); var y = g.y, k = read(g.st), bad = y.r.bad; if (y.done || y === cur) return wipe(g.el); if (mess(g.st)) { wipe(g.el); quiet = 0; y.el.classList.add('ask'); F.snd('huh'); F.shake(foe, 5); if (!cur) { say('看不懂你畫的耶。<br>圈一個圈，或打一個勾！', 'idle'); demo(); } return; } /* 亂塗不算改 */
        if (k.dot) { wipe(g.el); g.el = [ring(y, 'mark' === k.k ? 'circle' : 'tick')]; } wipe(y.paths); y.paths = g.el; quiet = 0; y.el.classList.remove('shake', 'ask');
        tag(y, k.k === 'tick' ? '打勾' : '圈起來'); setTimeout(function () { if (state !== 'end' && C.half !== null) hold(); }, 0); C.half = {}; /* 這一下改完就存 */
        if (k.k === 'tick') {
          y.v = 'tick'; F.snd('tick'); if (bad) { y.miss++; sneaky(y); } else { y.done = true; y.el.classList.add('ok'); if (!cur) state = 'mark'; say(y.r.mine ? '老師教過我這個！<br><b>我記得！</b>' : M.say(i, 'ok'), 'happy'); hop(foe.firstChild, y.r.mine ? 40 : 18); } return next();
        }
        if (bad) { F.snd('circle'); y.v = 'mark'; if (!cur) fix(y); return; } // 正在教別的字：先記著，等一下輪到它
        y.miss++; y.v = ''; F.snd('huh'); if (y.miss > 1) { wipe(y.paths); y.paths = [ring(y, 'tick')]; y.done = true; y.v = 'tick'; say('這個真的對啦，<br>我自己打勾！', 'smug'); return next(); } say(M.say(i, 'no'), 'scared'); setTimeout(function () { if (y.v === '') { wipe(y.paths); y.paths = []; } }, 500); // 圈到對的：他委屈一下，圈圈擦掉
      }
      function tag(y, t) { var a = target(y).getBoundingClientRect(), n0 = note.getBoundingClientRect(), e = el('<b class="mkT">' + t + '</b>'); e.style.left = a.left - n0.left + a.width / 2 + 'px'; e.style.top = Math.max(4, a.top - n0.top - 30) + 'px'; note.appendChild(e); setTimeout(function () { e.remove(); }, 1100); } // 告訴孩子「我看懂你畫的是什麼」
      async function demo() { // 紅筆自己示範一次：畫在下面「錯的圈起來、對的打勾」那兩個小圖上。以前畫在他的第一格上，孩子會以為那一格就是錯的
        var l = $$('.tcHow .hx', box), b, k, q, e; if (l.length < 2 || demo.on) return; demo.on = true;
        for (k = 0; k < 2; k++) {
          await F.wait(F.calm ? 60 : k ? 260 : 620); if (dead() || live || group || state !== 'mark' || !l[k].isConnected) break; e = $('i', l[k]); e.innerHTML = Sheet.pen(k ? 'tick' : 'circle'); l[k].classList.add('dm'); b = e.getBoundingClientRect();
          for (q = 0; q <= 14 && !live && !dead(); q++) { var a = q / 14; if (k) penAt(b.left + b.width * (a < 0.35 ? 0.2 + a * 0.6 : 0.41 + (a - 0.35) * 0.75), b.top + b.height * (a < 0.35 ? 0.5 + a : 0.85 - (a - 0.35))); else penAt(b.left + b.width * (0.5 + 0.48 * Math.sin(a * 6.4)), b.top + b.height * (0.5 - 0.48 * Math.cos(a * 6.4))); await F.wait(34); }
          await F.wait(420); if (!live) penOff(); l[k].classList.remove('dm');
        } demo.on = false; if (!live) penOff();
      }
      function open() { return rows.filter(function (y) { return !y.done; }); }
      function missed() { return rows.filter(function (y) { return y.r.bad && !y.done; }); }
      function next() { var l = missed(); if (cur) return; if (!open().length) return finish(); if (open().every(function (y) { return y.v === 'tick'; }) && l.length) setTimeout(function () { if (!dead() && state === 'mark') guilty(); }, 700); }
      function sneaky(y) { var a = F.at(target(y)); if (!cur) state = 'mark'; say(M.say(i, 'hide'), 'scared'); gaze(a[0], a[1]); }
      /* 漏掉錯字：流汗、偷看那一格 → 汗滴過去 → 字自己抖起來 */
      var gn = 0, gt = 0, told = false;
      function guilty() { var y = missed()[0]; if (!y) return; state = 'guilty'; gn = gt = 0; F.snd('gulp'); say('都、都對嗎？<br>嘿嘿……', 'scared'); peekAt(y); }
      function peekAt(y) { var a = F.at(target(y)); gaze(a[0], a[1]); anim(foe.firstChild, [{ transform: 'none' }, { transform: 'translateX(' + (a[0] > innerWidth / 2 ? 9 : -9) + 'px) rotate(' + (a[0] > innerWidth / 2 ? 5 : -5) + 'deg)', offset: 0.4 }, { transform: 'none' }], { duration: 700 }); }
      function sweat(y) { var b = target(y), d = el('<div class="drip"><svg viewBox="0 0 30 40"><path d="M15 2C24 16 28 22 28 27A13 12 0 0 1 2 27C2 22 6 16 15 2Z" fill="#8fdcfa" stroke="#2a1b3d" stroke-width="3"/></svg></div>'), a = F.at(foe); F.fly(d, [a[0] + 40, a[1] - 30], b, { ms: 620, arc: 60, scale: 0.9 }).then(function () { if (dead()) return; F.snd('gulp'); y.el.classList.add('wet'); }); }
      function nudge() { // 一秒看一次：太久沒動，就給一點點提示
        if (dead()) return tidy(); if (document.hidden) return; if (state === 'guilty') { var y = missed()[0]; if (!y) return; gt++; if (gt === 3 || gt === 6) { gn++; if (gn === 1) sweat(y); else { y.el.classList.add('shake'); F.snd('squeak'); say('咦，它……<br>它自己在抖？', 'scared'); } } if (gt % 4 === 1) peekAt(y); return; }
        if (state !== 'mark' || live || group) return; quiet++; if (quiet === 5) { var o = open().filter(function (y) { return !y.v; })[0]; if (!o) next(); else { o.el.classList.add('ask'); F.snd('squeak'); say('這個呢？<br>對不對？', 'idle'); var a = F.at(o.el); gaze(a[0], a[1]); } }
      }
      function mode() { // 等孩子改：下面是怎麼改，和「改好了」
        state = 'mark'; quiet = 0; box.className = 'tcL'; box.innerHTML = '<div class="tcHow"><span class="hx"><i>' + Sheet.pen('circle') + '</i>錯的圈起來</span><span class="hx"><i>' + Sheet.pen('tick') + '</i>對的打勾</span></div><button type="button" class="btn big" data-ok>改好了</button>';
        $('[data-ok]', box).onclick = function () { if (state !== 'mark' && state !== 'guilty') return; if (group) { judge(); if (cur) return; } if (rows.every(function (y) { return !y.v; })) { rows.forEach(function (y) { y.el.classList.add('ask'); }); quiet = 0; F.snd('squeak'); say('要畫在字上面喔！<br>錯的圈、對的勾。', 'idle'); demo(); return; } var un = open().filter(function (y) { return !y.v; }); if (un.length && !told) { told = true; un.forEach(function (y) { y.el.classList.add('ask'); }); quiet = 0; F.snd('squeak'); say((un.length > 1 ? '這幾個' : '這個') + '還沒改喔！<br>也是對的嗎？', 'idle'); var ua = F.at(un[0].el); gaze(ua[0], ua[1]); return; } /* 沒改到的先問一次，再按一次才算「其他都對」 */ if (missed().length) { if (state === 'guilty') { gt = 2; nudge(); } else guilty(); return; } open().forEach(function (y, k) { setTimeout(function () { if (!dead()) { ring(y, 'tick'); F.snd('tick'); } }, k * 130); y.done = true; }); finish(); };
      }

      /* ---------- 教他寫：孩子寫一次 → 他照著抄 ---------- */
      function fix(y) {
        state = 'fix'; cur = y; var r = y.r, n1 = 0, t = null, busy = false, saw = false, unit = r.bad.how === 'unit', p; say(unit ? '啊！圈這裡？<br>少了什麼？' : M.say(i, 'bad'), 'hit'); F.shake(foe, 7); y.el.classList.add('now'); y.el.classList.remove('wet', 'shake', 'ask');
        box.className = 'tcL w'; box.innerHTML = '<div class="tq">' + (r.k === 'num' ? '<span class="sc"><em>這裡可以算</em></span>' : unit ? '<span class="fu"><b>單位</b>要寫什麼？</span>' : r.k === 'zy' ? '<span class="fz">「<b>' + r.ch + '</b>」<br>怎麼念？</span>' : '<span class="fw">' + r.word.split('').map(function (c) { return c === r.ch ? '<span class="cell"><span class="hole"></span>' + P.zyHTML(r.zy) + '</span>' : '<span class="ch">' + c + '</span>'; }).join('') + '</span>') + '</div><div class="fb"><span class="lab">寫給他看</span><div class="box red ' + r.k + '"></div></div><div class="tcFc"><button type="button" class="btn sm" data-c>擦掉</button><button type="button" class="btn sm" data-p>看一眼</button></div>';
        anim(box, [{ transform: 'translateY(26px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }); if (r.k === 'num') Pad.make($('.sc', box), { work: true, ink: '#6b6557', lw: 3, label: '計算的地方' });
        p = Pad.make($('.box.red', box), { ink: RED, want: r.want, k: r.k, also: r.bad.also, lw: r.k === 'num' ? 5 : 6, idle: 600, label: '用紅筆寫正確的給他看', onDown: function (q, s) { clearTimeout(t); tip(q, s); }, onMove: tip, onStroke: function () { penOff(); F.snd('write'); }, onIdle: look });
        P.loadStd([r.want]); function tip(q, s) { var b = q.cv.getBoundingClientRect(), z = s[s.length - 1]; penAt(b.left + z[0], b.top + z[1]); }
        function look() { if (busy || dead()) return; var bb = p.empty() ? null : HW.bbox(p.strokes()); if (r.k === 'han' && bb && Math.max(bb[2] - bb[0], bb[3] - bb[1]) < 30 && p.count() > 2) { F.snd('huh'); say('太小了，我看不到！<br>寫大一點嘛。', 'idle'); return p.clear(); } var v = p.check(r.want, { also: r.bad.also }), std = HW.strokesOf(r.want), few = r.k === 'han' && std && p.count() < std.length - 1; if (v.v === 'ok') return good(); clearTimeout(t); t = setTimeout(function () { if (!busy && !dead() && !p.empty()) wrong(v); }, few ? 1900 : 900); }
        function wrong(v) {
          n1++; if (n1 > 2 && (v.v === 'unsure' || v.v === 'almost') && !v.poor) return good(); // 看過筆順又寫了三次，只是字跡不清楚：收下
          F.snd('huh'); F.shake($('.box.red', box), 6); say(v.v === 'other' && v.as ? r.bad.as === v.as ? '這跟我寫的<br>一樣耶？' : '這是「' + v.as + '」吧？' : v.miss && v.miss.length ? '好像少一筆？<br>我也常這樣。' : v.extra && v.extra.length ? '好像多一筆？' : '我看不懂……<br>再寫一次？', 'idle'); p.later(1000, function () { return !busy && !dead(); }, function (pen) { if (!pen && n1 > 1) peek(); });
        }
        function peek() { // 看一眼（筆順跑一遍）→ 蓋起來自己寫
          var b = $('.box.red', box), v, s = 1.1; if (busy || $('.pk', b)) return; clearTimeout(t); saw = true; p.clear(); v = el('<div class="pk"></div>'); b.appendChild(v); say('我也要看！', 'happy'); if (r.k === 'han') s = P.strokeOrder(v, r.want, { size: b.clientWidth - 8, color: RED, speed: 2.2 }) || s; else v.innerHTML = '<span class="pkz">' + (r.k === 'zy' ? P.zyHTML(r.want) : r.want) + '</span>';
          setTimeout(function () { v.remove(); if (!busy && !dead()) say('蓋起來了！<br>換你寫。', 'idle'); }, s * 1000 + 600);
        }
        $('[data-c]', box).onclick = function () { if (busy) return; clearTimeout(t); p.clear(); F.snd('page'); }; $('[data-p]', box).onclick = peek;
        async function good() {
          busy = true; clearTimeout(t); p.lock(true); var ink0 = p.save(true), k = r.k, up1 = []; var cp = M.copy(ink0, k), nb = target(y), dur, st = Pad.unpack(cp); F.snd('up'); $('.tcFc', box).style.visibility = 'hidden'; $('.box.red', box).classList.add('ok'); state = 'busy'; say('等我一下，<br>我抄……', 'chew'); fast = false;
          if (saw && r.id && k === 'han' && !unit) forgot(r.id); else if (k === 'han' && !unit && window.Owe) up1 = Owe.wake(r.want, r.id, ink0, n1 ? 'hard' : 'ok'); /* 信裡寫對，正在睡的當場就醒（先寫錯一次的，記「有點難」） */ y.ink = ink0; y.done = true; y.v = 'tick'; if (k === 'han' && !unit) C.words[r.want] = { d: G.today, ink: ink0, by: i }; hold();
          // 舊的擦掉，照著孩子的筆跡一筆一筆抄
          wipe(y.paths); y.paths = []; $$('.nb', y.el).forEach(function (b) { b.classList.remove('bad'); }); var sv = nb.firstElementChild; if (sv) { F.snd('pencil'); await anim(sv, [0, 5, -5, 4, -4, 0].map(function (x, q) { return { transform: 'translateX(' + x + 'px)', opacity: 1 - q * 0.2 }; }), { duration: 260 }); sv.remove(); } if (dead()) return; if (r.fly) { var l = r.fly; r.fly = null; F.snd('swish'); F.fly(el('<div class="lost2">' + l.innerHTML + '</div>'), l, nb, { ms: 420, arc: 90, spin: 360 }); l.remove(); await W(300); if (dead()) return; }
          dur = Math.min(1.7, 0.35 + st.length * 0.13); nb.innerHTML = M.svg(cp, k, { draw: dur, color: '#3a4152' }); scribe(nb, st, k, dur); for (var s = 0; s < st.length && !F.calm; s++) setTimeout(function () { if (!dead()) F.snd('pencil'); }, dur * 1000 * s / st.length); await F.wait(F.calm ? 200 : dur * 1000 + 90); if (dead()) return;
          y.done = true; y.el.classList.remove('now'); y.el.classList.add('ok'); y.paths = [ring(y, 'tick')]; F.snd('aha'); say('<b>原來是這樣！</b><br>' + aha(r), 'happy'); hop(foe.firstChild, 44); var a = F.at(foe); F.burst(a[0], a[1] - 50, { n: 12, colors: ['#ffd23e', '#fff', Mon.color(m)], spread: 100 });
          y.ink = ink0; if (k === 'han' && !unit) { C.words[r.want] = { d: G.today, ink: ink0, by: i }; } await W(1150); if (dead()) return; if (up1.length) { await Owe.lift(box, $('.tcS', pn.body), up1, say); if (dead()) return; } p.off(); cur = null; var q = open().filter(function (z) { return z.v === 'mark'; })[0]; if (q) return fix(q); if (!open().length) return finish(); mode(); next(); quiet = 3; /* 剩下的那個很快就提醒 */
        }
      }
      function scribe(nb, st, k, dur) { // 一支鉛筆跟著筆畫跑
        if (F.calm) return; var v = nb.firstElementChild.getBoundingClientRect(), bb = k === 'num' ? HW.bbox(st) : k === 'zy' ? [0, 0, 66, 100] : [0, 0, 100, 100], e = el('<div class="tcTip"><svg viewBox="0 0 60 60"><path d="M4 56L10 38L42 6L54 18L22 50Z" fill="#ffc93c" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M4 56L10 38L22 50Z" fill="#f7e3c0" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M42 6L54 18L48 24L36 12Z" fill="#ff8fa8" stroke="#2a1b3d" stroke-width="4"/></svg></div>'), fr = [];
        st.forEach(function (s) { [s[0], s[Math.floor(s.length / 2)], s[s.length - 1]].forEach(function (q) { fr.push({ transform: 'translate(' + (v.left + (q[0] - bb[0]) / (bb[2] - bb[0] || 1) * v.width).toFixed(1) + 'px,' + (v.top + (q[1] - bb[1]) / (bb[3] - bb[1] || 1) * v.height).toFixed(1) + 'px)' }); }); }); F.layer().appendChild(e); anim(e, fr, { duration: dur * 1000, fill: 'forwards' }).then(function () { e.remove(); });
      }
      function aha(r) {
        var b = r.bad; return { twin: '「' + b.as + '」跟「' + r.want + '」<br>根本是雙胞胎！', miss: '我打噴嚏，<br>那一筆飛走了！', more: '那一點是<br>蚊子停在上面！', sound: '兩個音<br>長得好像喔。', tone: { '': '平平的，<br>不要轉彎！', 'ˊ': '聲音要往上飄！', 'ˇ': '先下去<br>再上來！', 'ˋ': '聲音要往下掉！' }[b.tone], carry: '進位的 1<br>掉到樓下了！', borrow: '我跟隔壁借了 1，<br>忘記還！', zero: '那個 0 滾到<br>桌子底下了！', order: '要從左邊<br>開始算！', unit: '沒寫單位，<br>會變成幾隻鱷魚！' }[b.how];
      }
      function forgot(id) { // 看了答案才寫得出來：明天考卷再考一次
        var c = G.bankCard(id), r = G.st.cards[id]; if (!c || !r || G.bag.rev.some(function (x) { return x.id === id; })) return; P.record(G.st, P.item(c, 'zi'), 'fail', false, G.today); S.save(G.st);
      }

      /* ---------- 打分數、下一步 ---------- */
      async function finish() {
        if (state === 'end') return; state = 'end'; clearInterval(left); fast = false; var sc = 100, nk = rows.filter(function (y) { return y.ink; }).length, um = kind === 'ma' ? ' 題' : ' 個字'; /* 三個都教會了，這張就真的是 100 分；升級另外說 */ await W(380); if (dead()) return; if (n === 3) return hundred();
        box.className = 'tcL e'; box.innerHTML = ''; F.snd('circle'); var ms = Sheet.penNum($('.tcPt', note), sc, { size: innerWidth < 600 ? 34 : 46 }); $('.tcPt', note).classList.add('on'); await F.wait(Math.min(ms, 1300)); if (dead()) return; F.snd('stamp'); commit(); say('<b>' + sc + ' 分！</b><br>' + '老師教會我 ' + nk + um + '，<br>我升到 ' + (n + 1) + ' 級了！', 'happy'); hop(foe.firstChild, 44); await W(420); if (dead()) return; steps();
      }
      function commit() {
        var p = C.pu[i] = C.pu[i] || { i: i, n: 0, d: G.today, w: [] }; p.n++; p.last = G.today; C.half = null; rows.forEach(function (y) { if (y.ink && C.words[y.r.want] && y.r.k === 'han' && p.w.indexOf(y.r.want) < 0) p.w.push(y.r.want); }); if (p.n >= 4) p.grad = G.today; C.n++; C.day = { d: G.today, n: M.today(C, G.today) + 1 }; G.save(); out = { i: i, n: p.n };
      }
      function steps() { // 他會長成什麼樣子：四個台階
        var did = from.did, more = M.today(C, G.today) < 3 && !did ? M.comer(C, G.store.hist, G.today) : -1;
        box.innerHTML = '<div class="tcGrow">' + [1, 2, 3, 4].map(function (k) { return '<span class="' + (k < n + 1 ? 'on' : k === n + 1 ? 'on now' : k === n + 2 ? 'nx' : 'no') + '"><i>' + pic(i, k === n + 1 ? 'happy' : 'idle', k, { still: k !== n + 1 }) + '</i><b>' + (k > 3 ? '畢業' : k + ' 級') + '</b></span>'; }).join('') + '</div><div class="btns">' + (more >= 0 ? '<button type="button" class="more"><i>' + pic(more, 'idle', lesson(more), { still: true }) + '</i>再教一個</button>' : '') + '<button type="button" class="yes">' + (did ? '下課！' : '下課，去考' + (window.Owe && Owe.next() ? G.SUBJ[Owe.next()] : '試')) + '</button></div>';
        var w = $('.tcGrow .now i', box); foe.innerHTML = pic(i, 'happy', n + 1); F.snd('crown'); anim(w, [{ transform: 'scale(.4) rotate(-20deg)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); say('<b>' + ['', '頭巾綁好了！', '戴眼鏡，<br>看得好清楚！', '再教我一次，<br>我就畢業了！'][n + 1] + '</b><br>' + (n === 2 ? '' : M.say(i, 'bye')), 'happy');
        $('.yes', box).onclick = function () { out.go = !did; F.snd('page'); pn.close(); }; if (more >= 0) $('.more', box).onclick = function () { out.more = more; F.snd('page'); pn.close(); };
      }
      /* 100 分：分數由老師親手寫 */
      function hundred() {
        say('全、全部都對？<br><b>幾分？你來寫！</b>', 'scared'); F.snd('huh'); box.className = 'tcL w'; box.innerHTML = '<div class="fb"><span class="lab">用紅筆寫分數</span><div class="box red num"></div></div><div class="tcFc"><button type="button" class="btn sm" data-c>擦掉</button></div>'; var k = 0, end = false, p = Pad.make($('.box.red', box), { ink: RED, want: '100', k: 'num', lw: 6, idle: 700, label: '用紅筆寫分數：3 個都對，100 分', onDown: tip, onMove: tip, onStroke: function () { penOff(); F.snd('write'); }, onIdle: function () { var v = p.check('100'); if (v.v === 'ok') return good(p.save(true)); if (p.count() < 3 && v.v !== 'other') return; k++; if (k > 2) return good(''); F.snd('huh'); F.shake($('.box.red', box), 5); say(v.as && +v.as < 100 ? '才 ' + v.as + ' 分？<br>3 個都對耶！' : '三個都對，<br>是幾分？', 'scared'); p.later(700, function () { return !end; }); } });
        function tip(q, s) { var b = q.cv.getBoundingClientRect(), z = s[s.length - 1]; penAt(b.left + z[0], b.top + z[1]); } $('[data-c]', box).onclick = function () { p.clear(); };
        async function good(v) { if (end) return; end = true; p.lock(true); var pt = $('.tcPt', note); if (v) { F.fly(el('<div style="width:120px">' + M.svg(v, 'num', { color: RED }) + '</div>'), $('.box.red', box), pt, { ms: 420, arc: 70, scale: 0.6 }); await F.wait(F.calm ? 40 : 400); if (dead()) return; pt.innerHTML = M.svg(v, 'num', { color: RED }); } else Sheet.penNum(pt, 100, { size: 40 }); pt.classList.add('on'); F.snd('stamp'); commit(); C.pu[i].sign = v || ''; G.save(); say('一、一百分！！', 'happy'); hop(foe.firstChild, 60); await W(800); if (dead()) return; await grad(i); if (!dead()) pn.close(); }
      }
    });
  }

  /* =================================================================
     畢業典禮：幫他撥帽穗 → 拋帽子 → 證書
     ================================================================= */
  function grad(i) {
    return new Promise(function (ok) {
      var p = C.pu[i], b = el('<div class="pnBg tcGd"><div class="gdS"><h2>畢業典禮</h2><div class="row"></div><div class="gdM"><i class="beam"></i><button type="button" class="star" data-next aria-label="幫他把帽穗撥過去">' + pic(i, 'scared', 4) + '</button></div><p class="gdT">按一下，幫他<b>撥帽穗</b></p><div class="cert"></div><div class="btns"><button type="button" class="yes">敬禮，下課！</button></div></div></div>'), done = false, star = $('.star', b), row = $('.row', b);
      var pals = M.list(C).filter(function (x) { return x.i !== i; }).slice(0, 2).map(function (x) { return '<span>' + pic(x.i, 'happy') + '</span>'; }).concat(['<span class="cw1">' + G.capSvg({ mood: 'happy', cls: 'cheer' }) + '</span>'], G.team().filter(function (o) { return o.kd === 'han' && !(G.buried && G.buried(o)) /* 睡在土裡的不來 */; }).sort(function (x, y) { return y.lv - x.lv; }).slice(0, 3).map(function (o) { return '<span class="cw1">' + G.spr(o, { mood: 'happy', cls: 'cheer' }) + '</span>'; })); row.innerHTML = pals.slice(0, 4).join('');
      document.body.appendChild(b); document.documentElement.classList.add('noScroll'); F.snd('win'); star.classList.add('pre'); var t = setTimeout(flip, 6000); star.onclick = flip;
      async function flip() {
        if (done || !b.isConnected) return; done = true; clearTimeout(t); star.classList.remove('pre'); star.classList.add('flip'); F.snd('swish'); await F.wait(F.calm ? 60 : 380); if (!b.isConnected) return ok(); Mon.mood(star, 'happy'); F.snd('big'); var a = F.at(star), k; F.burst(a[0], a[1] - 60, { n: 34, spread: 260 }); F.shake($('.gdS', b), 8); hop(star.firstChild, 60); $('.gdT', b).innerHTML = '<b>' + name(i) + '畢業了！</b>';
        for (k = 0; k < 5 && !F.calm; k++) toss(k); await F.wait(F.calm ? 100 : 760); if (!b.isConnected) return ok(); F.snd('stamp'); var cap = G.crew.cap;
        $('.cert', b).innerHTML = '<h3>畢業證書</h3><p>' + name(i) + '</p><p class="up">1 級 → 2 級 → 3 級 → <b>畢業</b></p><div class="cw2">' + p.w.slice(-6).map(function (w) { return C.words[w] ? '<i>' + Pad.svg(C.words[w].ink, { width: 6, color: '#33384a' }) + '</i>' : ''; }).join('') + '</div><p class="tcSg">老師 <i>' + (cap ? Pad.svg(cap.ink, { width: 7, color: RED }) : '') + '</i></p>'; $('.cert', b).classList.add('on'); await F.wait(F.calm ? 60 : 700); if (!b.isConnected) return ok(); $('.gdT', b).innerHTML = '「以後決戰，<b>我跑來幫你打！</b>」'; $('.btns', b).classList.add('on');
      }
      function toss(k) { var c = el('<div class="tcCap">' + CAP + '</div>'); $('.gdS', b).appendChild(c); c.style.left = 12 + k * 19 + '%'; anim(c, [{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translateY(-' + (220 + k % 3 * 60) + 'px) rotate(' + (k % 2 ? 300 : -260) + 'deg)', opacity: 1, offset: 0.5, easing: 'ease-in' }, { transform: 'translateY(60px) rotate(' + (k % 2 ? 560 : -520) + 'deg)', opacity: 0 }], { duration: 1200, delay: k * 60, easing: 'ease-out' }).then(function () { c.remove(); }); }
      $('.yes', b).onclick = function () { b.classList.add('bye'); setTimeout(function () { b.remove(); }, 180); F.snd('page'); ok(); };
    });
  }
  var CAP = '<svg viewBox="4 -18 112 66"><path d="M34 14L34 30C48 38 72 38 86 30L86 14Z" fill="#2f3f78" stroke="#2a1b3d" stroke-width="4.4" stroke-linejoin="round"/><path d="M60 -14L110 5L60 24L10 5Z" fill="#3f56a6" stroke="#2a1b3d" stroke-width="4.6" stroke-linejoin="round"/><path d="M60 5L100 10L100 34" fill="none" stroke="#2a1b3d" stroke-width="7"/><path d="M60 5L100 10L100 34" fill="none" stroke="#ffd23e" stroke-width="3.4"/></svg>';

  /* =================================================================
     首頁：他來敲門
     ================================================================= */
  G.on('home', function (x) {
    plank(); var did = x.did.length, i; if (!x.prev || x.first || did && window.Daily) return; /* 有排隊輪流的時候：寫完考卷就收工，他明天開場才來 */ versus(x); if (M.today(C, G.today) || x.owe /* 還有人等著救 */) return; i = M.comer(C, G.store.hist, G.today, did > 0); if (C.half && half(C.half.i)) i = C.half.i; if (i < 0) return;
    var cast = $('.cast', x.app), env = did ? null : $('.who.env', x.app), s = $('.slip .story', x.app), open = env && env.onclick, busy = false, crowd = $$('.who:not(.lead)', cast), b = el('<button type="button" class="who lead pupil" aria-label="' + name(i) + '拿著考卷">' + pic(i, 'scared', lesson(i)) + kiddy(lesson(i)) + '</button>'), n = lesson(i);
    if (!did && !env && !half(i)) return; // 信已經拆了（今天說過先不教）就不再敲門
    if (env) { crowd.forEach(function (w) { w.remove(); }); cast.insertBefore(b, env); } else { crowd.slice(1, 3).forEach(function (w) { w.remove(); }); cast.insertBefore(b, cast.children[1] || null); }
    s.innerHTML = '<h2>' + (did ? '叩叩！' + name(i) + '又來了' : '叩叩！' + name(i) + '送信來了') + '</h2><p>' + (half(i) ? '上次改到一半，他把那張拿來了。' : C.half && C.half.i === i ? '上次改到一半，他重新寫了一張。' : n ? '他現在 ' + n + ' 級，又寫了一張。' : did ? '「我服了……教我寫字好不好？」' : (function () { var h = G.store.hist.filter(function (z) { return !z.ez; }).pop(); return !h || (h.now || h.score) > 60 && !h.lk ? '他輸得好服氣，想請你教他寫字。' : '他也常常寫錯字，想請你教他。'; })()) + '</p><button type="button" class="btn big wide red" data-t>' + (half(i) ? '接著幫他改' : env ? '拆信，幫他改考卷' : '拿紅筆，幫他改考卷') + '</button>';
    (async function () { // 敲門
      for (var k = 0; k < 2; k++) { await F.wait(k ? 420 : 260); if (!b.isConnected) return; F.snd('knock'); F.shake($('.slip', x.app), 5); anim(b.firstChild, [{ transform: 'none' }, { transform: 'rotate(-9deg) translateX(-7px)' }, { transform: 'none' }], { duration: 180 }); }
      (function wave() { if (!b.isConnected || busy) return; if (!$('.pnBg')) { anim($('.wad', b), [{ transform: 'rotate(6deg)' }, { transform: 'translateY(-15px) rotate(-14deg)', offset: 0.3 }, { transform: 'translateY(-4px) rotate(13deg)', offset: 0.6 }, { transform: 'rotate(6deg)' }], { duration: 620 }); } setTimeout(wave, 2100); })();
    })();
    async function go() {
      if (busy) return; busy = true; var r = i, last = null, l, a, h0 = half(i) ? JSON.stringify(C.half) : ''; if (env) { env.classList.add('torn'); a = F.at(env); F.snd('wake'); F.shake(env, 12); await F.wait(F.calm ? 40 : 330); if (!b.isConnected) return; F.snd('page'); F.burst(a[0], a[1], { n: 12, colors: ['#fff6dc', '#f2dfb0'], spread: 110 }); await F.fly(el('<div class="fold">' + kiddy(n) + '</div>'), env, [innerWidth / 2, innerHeight * 0.4], { ms: 380, arc: 120, spin: 360, scale: 2.4 }); if (!b.isConnected) return; } else F.snd('page');
      for (;;) { r = await teach(r, { did: did }); if (!b.isConnected || G.phase !== 'home') return; if (r) last = r; if (!r || !(r.more >= 0)) break; r = r.more; await F.wait(200); if (!b.isConnected) return; }
      if (!last && half(i) && JSON.stringify(C.half) !== h0) { G.home(); return; } /* 改到一半關掉，那張還在他手上；再關一次（一個都沒改）才是今天先不教 */ if (last && last.go && window.One) { G.crew.mail = G.today; G.save(); if (window.Owe && Owe.next()) G.start(Owe.next()); /* 先考還有人在睡的那一科 */ else One.start(); return; } /* 按了「下課，去考試」就真的打開今天的考卷，不要又回到桌上 */
      if (!last && !env) { busy = false; return; } // 沒改完就關掉：他還拿著紙條在旁邊等
      if (did) { G.home(); return; } if (last) { b.innerHTML = pic(last.i, 'happy'); b.setAttribute('aria-label', name(last.i)); b.onclick = function () { F.snd('boing'); hop(b.firstChild); G.sayAt(b, '老師加油！', 1300); }; } else busy = false;
      if (env) { l = env; env = null; l.classList.remove('torn'); await open.call(l); if (!l.isConnected) return; versus(x); plank(); if (last) hop(b.firstChild, 30); }
    }
    b.onclick = go; if (env) env.onclick = go; $('[data-t]', s).onclick = go;
  });
  /* 今天的頭目剛好是你的學生：來挑戰老師 */
  function versus(x) { var p = C.pu[G.turn(G.today)], s = $('.slip .story', x.app); if (!p || x.did.length || !s || $('.vsme', s) || $('.who.env', x.app)) return; s.insertAdjacentHTML('beforeend', '<p class="vsme">' + (p.n >= 4 ? '畢業生' : '徒弟') + '要挑戰老師，他不會放水！</p>'); }
  function plank() { var q = $('.plank'), n = M.list(C).length, b; if (!q || !n) return; if (!$('.stuB', q)) { b = el('<button type="button" class="stuB"><b>我的學生</b><small></small></button>'); q.appendChild(b); q.classList.add('three'); b.onclick = function () { G.roster('team'); setTimeout(function () { var t = $('.tabs .stuT'); if (t) t.click(); }, 0); }; } $('.stuB small', q).textContent = M.grads(C).length ? M.grads(C).length + ' 個畢業' : n + ' 個徒弟'; }

  /* ---------- 收尾：說好明天誰會來（說了就一定會來） ---------- */
  G.on('end', function (x) {
    var d = G.today + 1, i = M.comer(C, G.store.hist, d), tn = M.today(C, G.today) ? -1 : M.comer(C, G.store.hist, G.today, true), m = $('.mail span', x.loot); if (i < 0) return; C.next = { d: d, i: i }; G.save();
    if (m) m.innerHTML = '<b>' + name(i) + '</b>明天會送信來。<br>' + G.boss(d).i.hint + '<br><small>明天才能拆</small>';
    if (tn >= 0) { var t = $('.tomo', x.loot), e = el('<div class="beg"><span class="pupil">' + pic(tn, 'scared', lesson(tn)) + kiddy(lesson(tn)) + '</span><p>' + (lesson(tn) ? '「我又寫了一張……」' : '「我服了！教我寫字好不好？」') + '<br><small>' + name(tn) + '在桌上等你</small></p></div>'); if (t) t.parentNode.insertBefore(e, t); }
  });

  /* ---------- 名冊多一頁：我的學生 ---------- */
  G.on('roster', function (x) {
    var tabs = $('.tabs', x.book), l = M.list(C), t = el('<button type="button" class="stuT">我的學生</button>'); if (!l.length) return; tabs.appendChild(t); tabs.classList.add('three');
    t.onclick = function () {
      F.snd('page'); G.bar('我的學生', true); $$('button', tabs).forEach(function (b) { b.classList.toggle('on', b === t); }); while (tabs.nextSibling) tabs.nextSibling.remove();
      var beat = {}; G.store.hist.forEach(function (h) { beat[G.turn(h.d)] = 1; }); var no = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return !C.pu[i]; });
      x.book.appendChild(el('<div class="studs">' + l.map(function (p) { return '<button type="button" class="stu' + (p.n >= 4 ? ' gr' : '') + '" data-i="' + p.i + '" aria-label="' + name(p.i) + '"><span class="foe">' + pic(p.i, p.n >= 4 ? 'happy' : 'idle') + '</span><span class="si"><b>' + name(p.i) + (p.n >= 4 ? '<em>畢業</em>' : '') + '</b><span class="line">' + [1, 2, 3, 4].map(function (k) { return '<u class="' + (k <= p.n ? 'on' : '') + '">' + (k > 3 ? '畢業' : k + ' 級') + '</u>'; }).join('') + '</span><span class="ws">' + (p.w.length ? p.w.slice(-6).map(function (w) { return C.words[w] ? '<i>' + (hide(w) ? '<s>？</s>' : Pad.svg(C.words[w].ink, { width: 6, color: RED })) + '</i>' : ''; }).join('') : '') + '</span></span></button>'; }).join('')
        + no.map(function (i) { return '<div class="stu no"><span class="foe">' + Mon.svg(boss(i), 'idle', { still: true, belly: '', wear: 0 }) + '</span><span class="si"><b>？？？</b><small>' + (beat[i] ? '輸給你了，在排隊' : '還沒打敗他') + '</small></span></div>'; }).join('') + '</div>'));
      $$('.stu[data-i]', x.book).forEach(function (b) { b.onclick = function () { var p = C.pu[b.getAttribute('data-i')], f = $('.foe', b); hop(f.firstChild); F.snd('boing'); G.sayAt(f, p.n >= 4 ? '決戰的時候，<br>我會跑去幫你！' : p.n > 2 ? '再教我一次，<br>我就畢業了！' : '再教我一次，<br>我就升 ' + (p.n + 1) + ' 級！', 1600); }; });
    };
    function hide(w) { if (G.buried && G.buried(w)) return true; /* 還埋著的字先遮起來 */ var d = G.today, c = REVIEW_BANK.cards.filter(function (c) { return c.type === 'write' && c.c === w; }), r; return c.some(function (k) { r = G.st.cards[k.id]; return r && r.due <= d || G.bag.rev.some(function (v) { return v.id === k.id && v.d < d; }); }); } // 今天會考的字先遮起來
  });

  /* ---------- 決戰：畢業的學生跑出來幫忙打一下（一張考卷一次，輪流來） ---------- */
  function helper(noKing) { var l = M.grads(C).filter(function (p) { return !noKing || p.i !== G.turn(G.today); }); return l.length ? l[G.store.hist.length % l.length] : null; }
  async function dash(p, to, slow) { // 衝過來 → 頭槌、甩帽子、從天而降（輪流）→ 敬禮跳走
    var k = slow, a = F.at(to), w = Math.min(150, innerWidth * 0.24), side = a[0] > innerWidth / 2 ? -1 : 1, how = G.store.hist.length % 3, e = el('<div class="aid" style="width:' + w + 'px;left:' + (a[0] + side * w * 0.84 - w / 2) + 'px;top:' + (a[1] - w * 0.62) + 'px">' + pic(p.i, 'angry', 4) + '<b>老師，我來了！</b></div>'), s, far = side * innerWidth * 0.8; F.layer().appendChild(e); s = e.firstChild; $('b', e).style.left = Math.max(-(a[0] + side * w * 0.84 - w / 2) + 8, Math.min(innerWidth - (a[0] + side * w * 0.84 - w / 2) - 176, w / 2 - 84)) + 'px'; F.snd('swish');
    await anim(s, how === 2 ? [{ transform: 'translateY(-' + (a[1] + 160) + 'px)' }, { transform: 'scale(1.16,.76)', offset: 0.86 }, { transform: 'none' }] : [{ transform: 'translateX(' + far + 'px) skewX(' + -side * 14 + 'deg)' }, { transform: 'skewX(' + side * 10 + 'deg)', offset: 0.8 }, { transform: 'none' }], { duration: 330 * k, easing: 'ease-out' }); await F.wait((F.calm ? 300 : 330) * k); if (!to.isConnected) return e.remove();
    if (how === 1) { await F.fly(el('<div style="width:84px">' + CAP + '</div>'), e, to, { ms: 260 * k, arc: 20, spin: 900 }); } else await anim(s, [{ transform: 'none' }, { transform: 'translateX(' + side * 26 + 'px) rotate(' + side * 14 + 'deg)', offset: 0.45 }, { transform: 'translateX(' + -side * w * 0.5 + 'px) rotate(' + -side * 24 + 'deg)' }], { duration: 230 * k, easing: 'ease-in' });
    if (to.isConnected) { a = F.at(to); F.snd('hit'); F.snd('big'); F.burst(a[0], a[1], { n: 16, colors: ['#ffd23e', '#fff', '#3f56a6'], spread: 130 }); Mon.mood(to, 'hit'); F.shake(to, 12); } Mon.mood(s, 'happy'); $('b', e).textContent = '畢業生' + name(p.i) + '！'; await F.wait((F.calm ? 260 : 520) * k); anim(e, [{ transform: 'none', opacity: 1 }, { transform: 'translate(' + far * 0.7 + 'px,-60px) rotate(' + side * 20 + 'deg)', opacity: 0 }], { duration: 260 * k, fill: 'forwards' }).then(function () { e.remove(); }); if (F.calm) e.remove();
  }
  G.on('lost', async function (x) { var p = helper(), me = G.cur, t = x.q.fat; if (!p || !me || me.aid || me.hop || !t || !t.el.isConnected) return; me.aid = 1; $$('.bub').forEach(function (b) { b.remove(); }); await dash(p, t.el, me.fast ? 0.6 : 1); if (t.el.isConnected) Mon.mood(t.el, 'scared'); });
  G.on('king', async function (x) { var p = helper(true), me = G.cur; if (!p || !me || me.aid) return; me.aid = 1; await dash(p, x.king, 1); });
  window.Teach = { /* 同一枝紅筆（duel.js 也在用） */ read: read, mess: mess, penAt: penAt, penOff: penOff, play: teach, grad: grad, data: C, rows: null }; // rows：現在這張紙條（自動檢查用）
})();
