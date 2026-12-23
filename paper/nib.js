/* =====================================================================
   寫字的分寸（nib.js、nib.css，class 用 nb 開頭）
     半個字   筆畫明顯不夠就停筆：他在想。字怪只在格子角落問「還有嗎？」，不扛走、不減題數、不捲動（Nib.settle 回傳 false）
              只看筆畫數和「像不像一個完整的字」，不看對錯：寫成別的字、筆畫差不多，照樣算寫好
     亂塗     停筆 2 秒，字怪在格子裡頭暈轉圈說「我變毛線球了」。不算寫好；下一筆直接從頭寫
     橡皮擦   點一下退一筆（那一筆像麵條被吸回去），按住 0.6 秒整格擦掉（有一圈在長）。所有的 🧽、「擦掉」都一樣；第一次用教一句
     太小     國字比格子的四成還小：1.5 秒以後字怪變成縮小版、格子裡浮出七成大的框。一張最多 2 格，可以不理。重寫大了就咻地長大
              交卷時還是不到格子的三成：先當作「看不太清楚」，全部改完以後請他在大格子寫大一次，寫大了照樣滿分（一張最多 3 格，不會因此算錯）
              訂正寫對、可是太小：算救回來，請他在框框裡再寫大一次。最多請三次，第三次格子裡有淡淡的字可以描
     下一格   在下一大題、又不在畫面裡：字怪在畫面邊緣揮手，點他才捲過去（feel.js 來叫 Nib.wave）
   app.js 來叫：Nib.busy(q, 第幾格, pad) 寫了一筆、Nib.settle(q, i, p) 停筆了（true＝這一格寫好了）、Nib.reset(q, i, p) 擦掉了、
     Nib.leave(p) 去寫別格了、Nib.all() 交卷以前全部看一次、Nib.bad(q) 這一題還有空的、半個、亂塗的格子、Nib.here(q) 捲過去等他、Nib.small(q, i, p) 太小要不要提醒、Nib.seen(pad, 格子, 批改結果) 看不清楚的時候，老師看起來像哪個字
   pad.nbNo＝true：這一格寫了、但還不算寫好（sheet.js 的 sh.done 會看）；pad.nbV：'ok'、'half'、'mess'
   存：Game.store.nib = { rub: 教過橡皮擦了 }；考卷草稿的 x.nbS＝這一張提醒過幾次太小
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = window.FX, P = window.Paper, HW = window.HW, S = window.Sheet, PP = Pad.prototype, D = document, N = window.Nib = {}, zq = null, el = G.el, anim = G.anim;
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function now() { return Date.now(); }
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
  function wide(st) { var b = HW.bbox(st); return Math.max(b[2] - b[0], b[3] - b[1]); }
  function std(p) { return p.o.k === 'han' && HW.std && HW.std[p.o.want] || null; }

  /* ---------- 這一格寫到哪裡了 ---------- */
  function turns(s, u) { // 一筆裡急轉彎幾次（真的國字一筆很少超過一次）
    var d = Math.max(4, u * 0.1), l = [s[0]], n = 0, i, a, c; s.forEach(function (p) { if (dist(p, l[l.length - 1]) >= d) l.push(p); });
    for (i = 2; i < l.length; i++) { a = [l[i - 1][0] - l[i - 2][0], l[i - 1][1] - l[i - 2][1]]; c = [l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]]; if ((a[0] * c[0] + a[1] * c[1]) / (dist(l[i - 1], l[i - 2]) * dist(l[i], l[i - 1]) || 1) < -0.3) n++; } return n;
  }
  function yarn(st, han) { // 一看就是亂塗：來回塗、繞圈圈
    if (st.some(P.zig)) return true; var n = st.length, t = 0, loop = 0, big = Math.max(10, wide(st)); st.forEach(function (s) { var w = wide([s]), L = HW.len(s); t += turns(s, w); if (w > 22 && L > w * 5.5) loop += 2; else if (L > w * 2.9 && L > big * 2) loop++; });
    return loop >= 2 || (han ? t >= 3 && t >= n * 0.9 : t >= 5 && t >= n * 2);
  }
  /* 「架」那一格寫了「召」：和「加」很像，看起來像只寫了一塊。從全部認得的字裡找，筆數一樣、又放在格子中間，就是寫完了（寫成哪個字，交卷才說） */
  function whole(p, st, b, mid) {
    if (st.length < 3 || !mid || Math.max(b[2] - b[0], b[3] - b[1]) < 50 || !HW.guess || !HW.prepare) return false; var pr = HW.prepare(st), e = HW.compare(pr, p.o.want);
    return HW.guess(pr, 8).some(function (c) { var T = HW.std[c] || HW.strokesOf && HW.strokesOf(c), x; if (c === p.o.want || !T || T.length !== st.length) return false; x = HW.compare(pr, c); return x.sim > 0.9 && x.cost < 0.5 && x.s > e.s + 0.01; });
  }
  function look(p) {
    var st = p.strokes(), n = st.length, s = std(p), k = p.o.k, r; if (!n) return ''; if (p.o.work) return 'ok';
    if (k === 'num' || k === 'dig') { r = p.check(p.o.want, { also: p.o.also }); return r.v === 'ok' ? (st.some(P.zig) ? 'mess' : 'ok') : P.mess(r, p) || r.v !== 'other' && yarn(st) ? 'mess' : 'ok'; } /* 數字先讀讀看：讀得出來、墨水也正常，就不是亂塗（八位數的筆畫小，光看轉彎會冤枉人） */
    if (yarn(st, k === 'han')) return 'mess'; if (k !== 'han' || !s) { r = p.check(p.o.want, { also: p.o.also }); return P.mess(r, p) ? 'mess' : 'ok'; }
    var T = s.length; r = p.check(p.o.want, { also: p.o.also, fast: true }); if (r.v === 'ok') return 'ok';
    var b = HW.bbox(st), W = p.w * 100 / Math.max(p.w, p.h), H = p.h * 100 / Math.max(p.w, p.h), mid = Math.abs((b[0] + b[2]) / 2 - W / 2) < 14 && Math.abs((b[1] + b[3]) / 2 - H / 2) < 14;
    if (n < T * 0.6) { // 寫的是另一個比較簡單、可是完整的字（在格子中間、夠大）：算寫好；只寫了一邊：還沒
      if (n < 3 || !mid || Math.min(b[2] - b[0], b[3] - b[1]) < 38) return whole(p, st, b, mid) ? 'ok' : 'half';
      r = p.check(p.o.want, { also: p.o.also }); return r.v === 'ok' || r.v === 'other' || whole(p, st, b, mid) ? 'ok' : 'half';
    }
    if (r.v === 'other' || r.v === 'almost' && T - n < 3 || r.v === 'unsure' && !r.poor && T - n < 3) return 'ok';
    r = p.check(p.o.want, { also: p.o.also }); if (r.v === 'ok' || r.v === 'other') return 'ok'; if (T - n >= 3) return whole(p, st, b, mid) ? 'ok' : 'half'; return r.far && !r.part ? 'mess' : 'ok';
  }
  function see(p) { if (p.empty()) { p.nbNo = false; p.nbV = ''; p.nbN = 0; return ''; } if (p.nbN !== p.count() || !p.nbV) { p.nbV = look(p); p.nbN = p.count(); } p.nbNo = p.nbV !== 'ok'; return p.nbV; }
  N.look = look; N.see = see;
  N.busy = function (q, i, p) { hush(p); clearTimeout(p.nbT); if (p.nbV !== 'ok') p.nbNo = true; p.nbN = -1; if (q.zb) p.nbT = setTimeout(function () { quiet(q, i, p); }, 1300); };
  /* 不聲不響再看一次（退了一筆、放大板上擦過） */
  function quiet(q, i, p) { if (!G.sh || G.sh.locked || G.phase !== 'write' || p.nbN === p.count()) return; see(p); G.sync(); G.left(); }
  N.settle = function (q, i, p) {
    clearTimeout(p.nbT); var v = see(p), n = p.count(); if (v === 'ok') { grown(q, i, p); return true; } p.held = false;
    p.nbT = setTimeout(function () {
      if (!G.sh || G.sh.locked || G.phase !== 'write' || p.count() !== n || $$('.pnBg:not(.zoomer):not(.bye)').length) return; var c = q.zb ? q.zc : q.cells[i], h = q.zb || p.el;
      if (v === 'mess') { p.nbNew = 1; if (c) c.set('nbYarn'); say(h, '我變毛線球了，<br>一筆一筆寫！', 3200); F.snd('boing'); return; }
      p.nbA = (p.nbA || 0) + 1; if (p.nbA > 2) return; if (c) { c.set('shy'); anim(c.el.firstChild, [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-8deg)', offset: 0.3 }, { transform: 'translateY(-9px) rotate(8deg)', offset: 0.65 }, { transform: 'none' }], { duration: 700 }); } say(h, '還有嗎？', 2400); F.snd('squeak');
    }, v === 'mess' ? 1150 : 1700); return false;
  };
  N.reset = function (q, i, p) { hush(p); clearTimeout(p.nbT); p.nbNo = false; p.nbV = ''; p.nbN = 0; p.nbNew = 0; if (!p.nbSm) unframe(q, i); };
  /* 去寫別格了：差幾筆可是大致是一個字的，就讓他過（不要一直追著問） */
  N.leave = function (q, i, p) { hush(p); clearTimeout(p.nbT); var s = std(p); if (p.empty() || !s) return; if (see(p) === 'half' && p.count() >= s.length * 0.6) { p.nbV = 'ok'; p.nbNo = false; return true; } return false; };
  function part() { return G.sh ? G.sh.part || G.sh.q : []; }
  N.all = function () { part().forEach(function (q) { q.pads.forEach(function (p) { clearTimeout(p.nbT); hush(p); see(p); }); }); };
  N.bad = function (q) { return q.pads.filter(function (p, i) { return p.nbNo && !q.it.boxes[i].isUnit; }).length > 0; };
  G.on('write', function (o) { // 接著寫的：以前寫到一半、亂塗的格子，一格一格慢慢看
    var l = []; zq = null; o.sh.q.forEach(function (q) { q.pads.forEach(function (p) { if (!p.empty()) l.push(p); }); }); if (!l.length) return;
    (function go() { setTimeout(function () { if (G.sh !== o.sh || G.phase !== 'write') return; var p = l.shift(); if (p) { see(p); return go(); } G.sync(); G.left(); }, 90); })();
  });
  G.on('zoom', function (o) { zq = o; if (o.q.pads[o.i].nbV === 'mess' && o.q.zc) o.q.zc.set('nbYarn'); });
  G.on('saved', function () { $$('.nbCan').forEach(function (e) { e.remove(); }); }); /* 救了一題，分數會換成新的 */
  G.on('grade', function () { $$('.nbSay,.nbFr,.nbWave').forEach(function (e) { e.remove(); }); });

  /* 話貼在格子外面（上面），跟著考卷走，碰得穿；一寫就不見 */
  function say(h, t, ms, pic) {
    if (!h || !h.isConnected) return; $$('.nbSay').forEach(function (e) { e.remove(); }); var e = el('<span class="nbSay' + (pic ? ' nbPic' : '') + '">' + (pic || '') + '<b>' + t + '</b></span>'), r = h.getBoundingClientRect(), x; h.appendChild(e);
    x = Math.min(0, innerWidth - 10 - r.left - 6 - e.offsetWidth); e.style.left = Math.max(10 - r.left, 6 + x) + 'px'; place(e, h, r); anim(e, [{ scale: '.4', opacity: 0 }, { scale: '1.08', opacity: 1 }, { scale: '1' }], { duration: 200 }); setTimeout(function () { e.remove(); }, ms || 2400); return e;
  }
  /* 先放上面；會壓到別的格子就換左邊、右邊、下面 */
  function place(e, h, r) {
    var W = e.offsetWidth, H = e.offsetHeight, bs = $$('.box, .work', h.closest('.sheet, .pnBg') || D.body).filter(function (b) { return b !== h && b.getClientRects().length; }).map(function (b) { return b.getBoundingClientRect(); }), f = G.$('.foot'), low = f ? f.getBoundingClientRect().top : innerHeight, z = e.getBoundingClientRect(), y = r.top + r.height / 2 - H / 2;
    [['', z.left, r.top - 13 - H], ['nbL', r.left - 16 - W, y], ['nbR', r.right + 16, y], ['nbDn', z.left, r.bottom + 13]].some(function (c) { if (c[1] < 6 || c[1] + W > innerWidth - 6 || c[2] < 62 || c[2] + H > low || bs.some(function (b) { return b.right > c[1] && b.left < c[1] + W && b.bottom > c[2] && b.top < c[2] + H; })) return false; if (c[0]) { e.classList.add(c[0]); if (c[0] !== 'nbDn') e.style.left = ''; } return true; });
  }
  N.say = say;
  function hush() { $$('.nbSay').forEach(function (e) { e.remove(); }); }

  /* ---------- 亂塗的、太小的：下一筆就從頭寫 ---------- */
  function padAt(t) { return Pad.list().filter(function (p) { return p.cv === t; })[0]; }
  D.addEventListener('pointerdown', function (e) {
    if (!e.target.classList || !e.target.classList.contains('pad')) return; $$('.nbWave').forEach(function (x) { x.remove(); }); var p = padAt(e.target), s = p; if (!p || p.locked || p.o.work) return; if (!p.q && zq && zq.q.zb === p.el) s = zq.q.pads[zq.i]; if (!s || !s.nbNew || p.empty()) return;
    if (e.pointerType === 'pen' || e.isPrimary !== false) { var S0 = p.S, was = [s.nbN, s.nbV, s.nbNo]; s.nbNew = 0; p.S = []; p.draw(); s.nbV = ''; s.nbN = -1; s.nbNo = true; setTimeout(function () { if (!p.S.length) { p.S = S0; p.draw(); s.nbNew = 1; s.nbN = was[0]; s.nbV = was[1]; s.nbNo = was[2]; } }, 0); } /* 手掌碰到不算：拿回來 */
  }, true);

  /* ---------- 太小 ---------- */
  function tiny(p, k) { // 本來就小、扁的字（一、二、口、日……）不管
    var s = std(p), b, w, h; if (!s || p.empty()) return false; b = HW.bbox(s); w = b[2] - b[0]; h = b[3] - b[1]; if (Math.min(w, h) < 42 || Math.max(w, h) < 66) return false; return wide(p.strokes()) * Math.max(p.w, p.h) / 100 < Math.min(p.w, p.h) * (k || 0.4);
  }
  N.tiny = tiny;
  function frame(h, on) { $$('.nbFr', h).forEach(function (e) { e.remove(); }); if (on) h.insertBefore(el('<i class="nbFr"></i>'), h.firstChild); }
  function unframe(q, i) { [q.pads[i] && q.pads[i].el, q.zb].forEach(function (h) { if (h) frame(h, false); }); }
  N.small = function (q, i, p) { // 回傳 true＝等一下要提醒，先不要捲走
    var x = G.cur && G.cur.x; if (!x || p.nbSm || !tiny(p) || (x.nbS || 0) >= 2 || D.body.hasAttribute('data-quiet')) return false; var n = p.count(), c = G.cur; clearTimeout(p.nbT);
    p.nbT = setTimeout(function () { if (G.cur !== c || G.phase !== 'write' || G.sh.locked || p.count() !== n || p.nbOff || $$('.pnBg:not(.zoomer):not(.bye)').length) return; x.nbS = (x.nbS || 0) + 1; p.nbSm = 1; p.nbNew = 1; var h = q.zb || p.el; frame(h, true); say(h, '我好小！再寫大一點，<br>我就長大', 4200, '<i class="nbMini">' + Mon.svg(q.cells[i].veil || q.cells[i].m, 'scared', { still: true, belly: '' }) + '</i>'); F.snd('squeak'); }, 700); p.nbOff = 0; return true;
  };
  function grown(q, i, p) {
    if (p.nbSm !== 1) return; var h = q.zb || p.el; if (tiny(p, 0.45)) { p.nbNew = 0; return; } p.nbSm = 2; p.nbNew = 0; unframe(q, i);
    var e = say(h, '我長大了！', 1900, '<i class="nbMini">' + Mon.svg(q.cells[i].veil || q.cells[i].m, 'happy', { still: true, belly: '' }) + '</i>'); if (!e) return; F.snd('up'); anim(e.firstChild, [{ transform: 'scale(.3)' }, { transform: 'scale(1.9,2.2)', offset: 0.45 }, { transform: 'scale(1.5,1.3)', offset: 0.7 }, { transform: 'scale(1.5)' }], { duration: 520, fill: 'forwards' });
  }

  /* ---------- 橡皮擦：點一下退一筆，按住整格 ---------- */
  var SEL = '.rub, .clr, .pkRub, .zsRub, .durub, .msRub', hold = null, tapAt = 0, pass = false, eat = 0, kept = typeof WeakMap === 'function' ? new WeakMap() : null;
  function lastAt(p) { var s = p.S[p.S.length - 1]; return s && s[s.length - 1][2] || 1; }
  function padOf(b) {
    var l = Pad.list(), h = b.parentNode, r; if (b.classList.contains('rub')) return l.filter(function (p) { return p.el === h; })[0]; r = b.closest('.pnBg, .pnch, [role=dialog], .duq, .slip') || D.body; if (b.classList.contains('zsRub') || b.classList.contains('pkRub')) r = b.closest('[role=dialog]') || b.parentNode.parentNode;
    return l.filter(function (p) { return r.contains(p.cv) && !p.locked && !p.empty(); }).sort(function (a, c) { return lastAt(c) - lastAt(a); })[0];
  }
  function canRub(b, p) { return p && !p.empty() && !(b.classList.contains('rub') && (h2(b) || G.sh && G.sh.locked && G.sh.el.contains(b) || p.locked && !(G.sh && G.sh.zoom))); }
  function h2(b) { return b.parentNode.classList.contains('undo'); } // 現在是 ↩
  function drop() { if (!hold) return; clearTimeout(hold.t); if (hold.e) hold.e.remove(); hold.b.classList.remove('nbHold'); hold = null; }
  D.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest(SEL)) e.preventDefault(); });
  D.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest(SEL), p; drop(); if (!b || b.disabled || (e.button || 0) > 0) return; tapAt = now(); p = padOf(b); if (!canRub(b, p)) return; var r = b.getBoundingClientRect(), z = 74, i = el('<svg class="nbRing" viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="32" pathLength="100"/></svg>');
    i.style.left = r.left + r.width / 2 - z / 2 + 'px'; i.style.top = r.top + r.height / 2 - z / 2 + 'px'; hold = { b: b, id: e.pointerId, x: e.clientX, y: e.clientY, e: null, t: 0 }; var h = hold;
    h.t = setTimeout(function () { if (hold !== h) return; D.body.appendChild(h.e = i); h.t = setTimeout(function () { if (hold !== h) return; drop(); eat = now(); pass = true; if (p.nbKeep) p.nbKeep(kept && kept.get(p)); try { b.click(); } finally { pass = false; } F.snd('swish'); taught(); eat = now() + 900; }, 430); }, 170);
  }, true);
  D.addEventListener('pointermove', function (e) { if (hold && e.pointerId === hold.id && Math.abs(e.clientX - hold.x) + Math.abs(e.clientY - hold.y) > 34) drop(); }, { passive: true, capture: true });
  ['pointerup', 'pointercancel'].forEach(function (n) { D.addEventListener(n, function (e) { if (hold && e.pointerId === hold.id) drop(); }, true); });
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(SEL), p; if (!b || pass) return; if (eat > now()) { eat = 0; e.stopImmediatePropagation(); e.preventDefault(); return; } /* 剛剛已經整格擦掉了，放開手不要再退 */
    if (!e.isTrusted && now() - tapAt > 1500) return; /* 程式按的：照原本的整格擦掉 */ p = padOf(b); if (p && p.q && b.classList.contains('rub') && h2(b)) setTimeout(function () { var q = p.q; p.nbN = -1; if (q.el.isConnected && !p.o.work) { p.held = true; quiet(q, 0, p); } }, 30); /* ↩ 拿回來了：再看一次是不是寫好的 */ if (!canRub(b, p)) return; e.stopImmediatePropagation(); e.preventDefault(); back(b, p);
  }, true);
  function back(b, p) {
    if (kept && !kept.get(p)) kept.set(p, p.save(true)); var all = kept && kept.get(p); p.undo(true); if (p.o.onBack) p.o.onBack(p); if (p.empty()) { if (p.nbKeep) p.nbKeep(all); if (p.o.onEmpty) p.o.onEmpty(p); }
    if (p.q && !p.o.work) { var q = p.q, i = q.pads.indexOf(p); if (i >= 0) { if (!p.empty()) { p.held = p.nbV === 'ok'; unframe(q, i); p.nbNew = 0; p.nbN = -1; clearTimeout(p.nbT); p.nbT = setTimeout(function () { quiet(q, i, p); }, 900); } } if (q.el.isConnected && p.q.pads && G.sh && G.phase === 'write') G.left(); }
    teach(b, p);
  }
  D.addEventListener('pointerdown', function (e) { if (kept && e.target.classList && e.target.classList.contains('pad')) { var p = padAt(e.target); if (p) kept.delete(p); } }, true);
  function rec() { return G.store.nib = G.store.nib || {}; }
  function taught() { var r = rec(); if (r.rub !== 2) { r.rub = 2; G.save(); } }
  function teach(b, p) { // 第一次用：教一句（會按住以後就不再說）
    var r = rec(), e, z; if (r.rub) return; r.rub = 1; G.save(); e = el('<div class="nbTip">退一筆了！<b>按住</b>，整格擦掉</div>'); D.body.appendChild(e); z = b.getBoundingClientRect(); e.style.left = Math.max(10, Math.min(innerWidth - e.offsetWidth - 10, z.left + z.width / 2 - e.offsetWidth / 2)) + 'px'; var pr = p.el.getBoundingClientRect(), tp = z.top - e.offsetHeight - 12; e.style.top = (tp > 66 && (tp > pr.bottom || tp + e.offsetHeight < pr.top) ? tp : z.bottom + 12) + 'px'; /* 不要蓋住剛剛那個字 */ setTimeout(function () { e.remove(); }, 3200); D.addEventListener('pointerdown', function f(x) { if (x.target.classList && x.target.classList.contains('pad')) { e.remove(); D.removeEventListener('pointerdown', f, true); } }, true);
  }
  /* 沒有橡皮擦的格子（開場的「小」）加一個 */
  N.rub = function (bx, pad) { var b = el('<button type="button" class="rub nbHi" aria-label="退一筆，按住全部擦掉"><i>🧽</i></button>'), s = pad.o.onStroke; pad.o.onStroke = function () { bx.classList.add('has'); if (s) s.apply(null, arguments); }; pad.o.onClear = function () { bx.classList.remove('has'); }; b.onclick = function (e) { e.stopPropagation(); if (!pad.locked) pad.clear(); }; bx.appendChild(b); };

  /* ---------- 下一大題不在畫面裡：在邊緣揮手，點他才過去 ---------- */
  N.wave = function (n, go) {
    $$('.nbWave').forEach(function (x) { x.remove(); }); var q = n[0], i = Math.max(0, q.pads.indexOf(n[1])), r = n[1].el.getBoundingClientRect(), up = r.top < 84, f = G.$('.foot'), c = q.cells[i], b = el('<button type="button" class="nbWave' + (up ? ' nbUp' : '') + '" aria-label="到下一大題"><i>' + Mon.svg(c.veil || c.m, 'idle', { belly: '' }) + '</i><b>' + (up ? '上面還有 ▲' : '下面還有 ▼') + '</b></button>'); D.body.appendChild(b); if (up) b.style.top = '70px'; else b.style.bottom = (f ? f.offsetHeight : 90) + 10 + 'px';
    var W = b.offsetWidth, z = b.getBoundingClientRect(), bs = part().reduce(function (l, x) { return l.concat(x.pads.map(function (p) { return p.el.getBoundingClientRect(); })); }, []).filter(function (o) { return o.width && o.bottom > z.top - 8 && o.top < z.bottom + 8; }), L = [innerWidth - W - 14, 14, (innerWidth - W) / 2].filter(function (x) { return !bs.some(function (o) { return o.right > x - 6 && o.left < x + W + 6; }); })[0]; if (L === undefined) { b.classList.add('nbTi'); W = b.offsetWidth; L = [innerWidth - W - 14, 14, (innerWidth - W) / 2].filter(function (x) { return !bs.some(function (o) { return o.right > x - 6 && o.left < x + W + 6; }); })[0]; if (L === undefined) L = innerWidth - W - 14; } /* 哪邊都會壓到格子：縮短 */ b.style.left = L + 'px';
    anim(b, [{ translate: '0 ' + (up ? -90 : 90) + 'px' }, { translate: '0 ' + (up ? 8 : -8) + 'px', offset: 0.7 }, { translate: '0 0' }], { duration: 320 }); if (!F.calm) b.firstChild.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }], { duration: 330, iterations: 9, direction: 'alternate', easing: 'ease-in-out' }); F.snd('squeak'); b.onclick = function () { b.remove(); go(); };
  };
  D.addEventListener('scroll', function () { var b = D.querySelector('.nbWave'), l = b && D.querySelector('.box.flNext'), r; if (!l) return; r = l.getBoundingClientRect(); if (r.top > 70 && r.bottom < innerHeight - 90) b.remove(); }, { passive: true });
  ['home', 'grade'].forEach(function (k) { G.on(k, function () { $$('.nbWave,.nbTip').forEach(function (x) { x.remove(); }); }); });

  /* ---------- 交卷視窗的「再試一格」：捲過去，字怪在那裡等 ---------- */
  N.here = function (q) {
    $$('.nbWave,.nbSay').forEach(function (x) { x.remove(); });
    var i = Math.max(0, q.pads.findIndex(function (p, n) { return (p.empty() || p.nbNo) && !q.it.boxes[n].isUnit; })), p = q.pads[i], c = q.cells[i], r = p.el.getBoundingClientRect(), n = 0, y0 = -1; p.el.scrollIntoView({ block: 'center', behavior: F.calm ? 'auto' : 'smooth' });
    (function wait() { setTimeout(function () { if (G.phase !== 'write' || !p.el.isConnected) return; if (scrollY !== y0 && n++ < 24) { y0 = scrollY; return wait(); } p.nbA = 0; if (p.nbV === 'mess') p.nbNew = 1; c.set(p.empty() ? 'sit' : p.nbV === 'mess' ? 'nbYarn' : 'shy'); say(p.el, p.empty() ? '我在這裡！' : p.nbV === 'mess' ? '從頭寫一次就好！' : '還有嗎？', 3600); anim(c.el.firstChild, [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 600 }); F.snd('squeak'); }, 110); })();
  };

  /* ---------- 交卷：寫對了，可是小到看不清楚 ---------- */
  /* 淡淡的虛線字，照著描 */
  function ghost(h, c) { var s = HW.std && HW.std[c]; if (!s || G.$('.nbGh', h)) return; var B = HW.bbox(s), k = 72 / Math.max(B[2] - B[0], B[3] - B[1], 1), x = 50 - (B[0] + B[2]) / 2 * k, y = 50 - (B[1] + B[3]) / 2 * k; h.insertBefore(el('<svg class="nbGh" viewBox="0 0 100 100" aria-hidden="true">' + s.map(function (t) { return '<path d="' + Pad.path(t.map(function (p) { return [p[0] * k + x, p[1] * k + y]; })) + '"/>'; }).join('') + '</svg>'), h.firstChild); }
  G.on('write', function (o) {
    var sh = o.sh, j0 = sh.judge, n = 0; sh.judge = function (q) {
      var r = j0.call(sh, q), l; if (r.v !== 'ok' || q.nbBig || G.phase !== 'grade') return r; l = q.pads.map(function (p, i) { return !q.it.boxes[i].isUnit && tiny(p, 0.3) ? i : -1; }).filter(function (i) { return i >= 0; });
      if (!l.length || !q.nbWee && n >= 3) return r; if (!q.nbWee) { q.nbWee = 1; n++; } l.forEach(function (i) { r.boxes[i].wee = 1; }); r.v = 'unsure'; return r;
    };
  });
  var redo = S.redo; S.redo = function (sh, q, o) {
    var l = []; q.res.boxes.forEach(function (x, i) { if (x.wee) l.push(i); }); if (!l.length) return redo.call(S, sh, q, o); o = o || {};
    return new Promise(function (ok) {
      var it = q.it, pn = S.panel({ cls: 'redo' }), ps = {}, t = 0, B = pn.body, m;
      B.innerHTML = (o.title || '') + '<h3>這' + (l.length > 1 ? '幾個字' : '個字') + '太小了，老師看不清楚</h3><div class="zTop">' + S.prompt(it, l[0]) + '<div class="many">' + l.map(function (i) { return '<div class="box big ' + (l.length > 1 ? 'mini ' : '') + it.boxes[i].k + '" data-n="' + i + '"></div>'; }).join('') + '</div></div><p class="msg" aria-live="polite">寫滿框框，分數照樣給你！</p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>'; m = G.$('.msg', B);
      l.forEach(function (i) { var x = it.boxes[i], b = G.$('[data-n="' + i + '"]', B); ps[i] = Pad.make(b, { want: x.want, k: x.k, also: x.also, big: true, label: '再寫一次的格子', onStroke: function () { F.snd('write'); m.textContent = ''; } }); frame(b, true); });
      G.$('.clr', B).onclick = function () { l.forEach(function (i) { ps[i].clear(); }); };
      G.$('.yes', B).onclick = function () {
        if (l.some(function (i) { return ps[i].empty(); })) { m.textContent = '先寫在格子裡喔。'; return; }
        var no = l.filter(function (i) { return tiny(ps[i], 0.4) || ps[i].check(it.boxes[i].want, { also: it.boxes[i].also }).v !== 'ok'; }), sm = no.some(function (i) { return tiny(ps[i], 0.4); });
        if (no.length && ++t < 3) { m.textContent = t > 1 ? '照著淡淡的字，再寫一次就好。' : sm ? '還是有點小，寫到虛線框那麼大！' : '這次看不太清楚，一筆一筆再寫一次。'; no.forEach(function (i) { ps[i].clear(); if (t > 1) ghost(ps[i].el, it.boxes[i].want); }); F.snd('squeak'); return; }
        l.forEach(function (i) { if (no.indexOf(i) >= 0) return; q.pads[i].load(ps[i].save(true)); q.pads[i].el.classList.add('has'); }); q.nbBig = 1; pn.close(); ok(sh.judge(q)); // 還是寫不大：用他原來的字，不算錯
      };
    });
  };
  /* 看不清楚的時候，老師看起來像哪個字（和答案一樣就不說，那是在報答案） */
  N.seen = function (p, b, r) {
    if (b.k === 'han') { try { var pr = HW.prepare(p.strokes()), e = HW.compare(pr, b.want), z = HW.guess(pr, 8).map(function (c) { return [c, HW.compare(pr, c)]; }).filter(function (x) { return x[1]; }).sort(function (x, y) { return y[1].s - x[1].s; })[0]; return z && z[0] !== b.want && (!e || z[1].s > e.s + 0.01) ? z[0] : ''; } catch (x) { return ''; } }
    if (b.k === 'num' || b.k === 'dig') return r && r.as && String(r.as) !== String(b.want) ? r.as : ''; return '';
  };

  /* ---------- 訂正：寫對了，可是太小 → 在框框裡再寫大一次才歸隊 ---------- */
  var fix = S.fix; S.fix = function (q, res, o) {
    var o2 = Object.assign({}, o || {}), win = o2.win, big = ''; if (!win) return fix.call(S, q, res, o2);
    o2.win = async function (b, ink, pn) { var p = b && Pad.list().filter(function (x) { return x.el === b; })[0]; if (p && tiny(p)) { big = await grow(p, pn); if (big) ink = big; } return win.call(this, b, ink, pn); };
    return fix.call(S, q, res, o2).then(function (r) { if (big && r) { r.ink = big; if (r.inks) r.inks[Math.max(0, q.badBox || 0)] = big; } return r; });
  };
  function grow(p, pn) {
    return new Promise(function (ok) {
      var S0 = p.S, ink0 = p.ink, b = p.el, h = G.$('h3', pn.body), m = G.$('.msg', pn.body), y = G.$('.yes', pn.body), idle = p.o.onIdle, down = p.o.onStart, t = 0, end = false, c = G.cur || {}, lim = c.nbG ? 2 : 3, nth = 0; F.snd('up'); if (h) h.textContent = '寫對了！再寫大一次，他就長大'; if (m) m.textContent = '寫滿框框';
      p.lock(false); p.S = []; p.ink = '#33384a'; p.draw(); frame(b, true); F.bump(b, 1.04);
      function stop(e) { var x = e.target.closest && e.target.closest('.yes'); if (!x || end) return; e.stopImmediatePropagation(); e.preventDefault(); done(); }
      function done() { // 最多請三次（這張已經請到第三次過的，後面只請兩次）；寫對又變大的，才換成新的字
        if (end) return; var r = p.empty() ? { v: '' } : p.check(p.o.want, { also: p.o.also }), good = r.v === 'ok' && wide(p.strokes()) * Math.max(p.w, p.h) / 100 > Math.min(p.w, p.h) * 0.4; if (!good && ++nth < lim) { if (m) m.textContent = nth > 1 ? '照著淡淡的字，再寫一次就好。' : r.v && r.v !== 'ok' ? '這次看不太清楚，一筆一筆再寫一次。' : '還是有點小，寫到虛線框那麼大！'; if (nth > 1) { c.nbG = 1; ghost(b, p.o.want); } p.S = []; p.draw(); F.snd('squeak'); return; } if (G.$('.nbGh', b)) G.$('.nbGh', b).remove(); end = true; clearInterval(t); pn.body.removeEventListener('click', stop, true); p.o.onIdle = idle; p.o.onStart = down; frame(b, false); if (!good) p.S = S0; p.lock(true); p.setInk('#2563c9'); if (m) m.textContent = good ? '長大了！' : '寫對了！'; if (good) { F.snd('swish'); if (!F.calm) b.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 300 }); } ok(good ? p.save() : '');
      }
      pn.body.addEventListener('click', stop, true); t = setInterval(function () { if (!b.isConnected) { clearInterval(t); end = true; ok(''); return; } var s = p.S[p.S.length - 1], n = std(p); if (s && n && p.count() >= n.length && now() - lastAt(p) > 1100) done(); }, 250);
    });
  }
})();
