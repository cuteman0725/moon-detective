/* =====================================================================
   去救他們：交卷以後沒救完就走了，回來還找得到那一張，接著救
     打贏要看表現：40 分以下、或一半以上空白亂塗，又還沒救回三個 → 這場頭目贏了（app.js 的 lazy，存在 hist 的 lz）。不算進「今天打贏幾場」
     hist 的 lk ＝ 還關著幾個、收尾還沒走到（app.js 的 lz() 記、end() 拿掉）。0 ＝ 都救回來了，可是還沒去打頭目就離開了
   Owe.now()      今天最後一張還沒救完的：{ h 那一筆, n 還關著幾個, need 再救幾個就好, lost 頭目贏了嗎 }；沒有就是 null
   Owe.go()       打開那張考卷，直接接著救
   Owe.wake(字, 卡片 id, 筆跡, 'ok'|'hard')、Owe.lift(...)   拆信改考卷時寫對：正在睡的那個字當場醒來（teach.js 叫的）　　Owe.next() 下課以後考哪一科
   Owe.story(贏了幾場)   首頁那張紙條要寫的
   考卷用考卷夾（folder.js）存的那一份擺回來，分數、對錯照當時的，不會重新改。畫面在 owe.css，class 都是 ow 開頭
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, $ = G.$, store = G.store, O = window.Owe = {}, busy = false;
  O.now = function () {
    var d = SRS.dayNum(), l = store.hist, i, h, doc, fx; for (i = l.length - 1; i >= 0 && l[i].d === d; i--) { h = l[i]; if (h.lk === undefined || !window.Folder) continue; doc = Folder.doc(h); if (!doc) continue; fx = Object.keys(doc.fix).length; return { h: h, n: h.lk, need: Math.max(0, Math.min(h.lk, 3 - fx)), lost: !!h.lz }; } return null;
  };
  function word(o) { return o.h.s === 'cn' ? '字' : '答案'; }
  O.story = function (won) {
    var o = O.now(), b = G.boss(G.today), new1 = window.Story && Story.S.d !== G.today && Story.S.t < Story.EP.length, t, p; if (!o) return '';
    t = o.lost ? '這場「' + b.n + '」贏了' : won ? '今天打贏了 ' + won + ' 場' : '還有 ' + o.n + ' 個在等你';
    p = !o.need ? '人都救回來了，<br>就差去打頭目！' : o.lost ? '他還關著 ' + o.n + ' 個' + word(o) + '。<br>' + (o.need < o.n ? '再救 ' + o.need + ' 個，就換你贏！' : '救回來，就換你贏！') : G.SUBJ[o.h.s] + '考卷上，還關著 ' + o.n + ' 個' + word(o) + '。';
    return '<h2>' + t + '</h2><p>' + p + (new1 ? '<br><b class="owTv">' + (o.need ? '救完馬上演' : '打完馬上演') + '漫畫' + Story.nth() + '</b>' : '') + '</p><button type="button" class="btn big wide ready owGo" data-go="owe" data-next>' + (o.need ? '去救他們' : '去打頭目') + '</button>';
  };
  /* 排最後面：別的外掛也會改這張紙條，有人被關著的時候以這個為準 */
  G.on('plan', function (x) { x.owe = !x.half && O.now(); if (!x.owe) return; x.story = O.story(x.did.length); x.hi = x.owe.need ? '我們去救他們！' : '走，去打頭目！'; x.pend = x.one = null; });
  G.on('home', function (x) { var b = $('[data-go=owe]', x.app); if (b) b.onclick = function () { F.snd('page'); O.go(); }; });

  /* 考卷寫的也會算進 studyReviewV1 那天的張數：記下其中幾張是考卷的，選人那一頁的「每日複習：做了 8 張」才不會算錯（glance.js） */
  var rec = P.record; P.record = function (st, it, res, self, d) { var x = rec.apply(this, arguments), t = d === undefined ? SRS.dayNum() : d, s = G.store; if (x) { if (!s.rvp || s.rvp.d !== t) s.rvp = { d: t, n: 0 }; s.rvp.n++; } return x; };

  /* ---------- 拆信的時候寫對：正在睡的當場就醒 ---------- */
  O.wake = function (ch, id, ink, res) { // 今天到期的才算；同一天只記一次。回傳醒來的 [{ o, quilt 棉被的樣子, up 升到幾級 }]
    var st = G.st, t = G.today; return G.team().filter(function (o) { return o.kd === 'han' && !o.words && (o.id === id || o.ch === ch) && !(G.buried && G.buried(o)) && G.napping(o); }).map(function (o) {
      var c = G.bankCard(o.id), q = G.nap(o), lv = o.lv, bk = G.bag.book[o.k]; if (!c) return null; P.record(st, { id: o.id, card: c }, res, false, t); SRS.save(st); Sheet.store.addInk(o.id, t, ink); G.bag.rev = G.bag.rev.filter(function (r) { return r.id !== o.id; });
      if (res === 'ok' && o.last !== t) o.t++; o.ink = ink; o.last = o.wk = t; o.lv = Math.max(o.lv, Math.min(6, (st.cards[o.id] || {}).b || 1)); if (bk && bk.last !== t) { if (res === 'ok') { if (bk.d < t && !bk.crown) bk.crown = t; bk.t++; } bk.last = t; } G.save(); return { o: o, quilt: q, up: o.lv > lv ? o.lv : 0 };
    }).filter(Boolean);
  };
  O.lift = async function (box, top, l, say) { // 棉被掀開 → 他站起來 → 跑去旁邊
    var e = G.el('<div class="owWk">' + l.map(function (w) { return '<span class="owBd"><i class="owGt"></i><i class="owQt">' + w.quilt + '</i></span>'; }).join('') + '<b></b></div>'), T = G.$('b', e), i, n, m; function w(ms) { return F.wait(F.calm ? ms * 0.4 : ms); } box.className = 'tcL w'; box.innerHTML = ''; box.appendChild(e); T.textContent = '咦？他也聽到了……'; F.snd('squeak');
    G.$$('.owQt', e).forEach(function (q) { G.anim(q, [{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 480 }); }); await w(720); if (!e.isConnected) return;
    for (i = 0; i < l.length; i++) { n = G.$$('.owBd', e)[i]; F.snd('swish'); G.anim(G.$('.owQt', n), [{ transform: 'none', opacity: 1 }, { transform: 'translate(70px,-110px) rotate(50deg)', opacity: 0 }], { duration: 380, fill: 'forwards', easing: 'ease-out' }); if (F.calm) G.$('.owQt', n).style.display = 'none'; G.$('.owGt', n).innerHTML = G.spr(l[i].o, { mood: 'happy', cls: 'cheer' }); G.anim(G.$('.owGt', n), [{ transform: 'translateY(26px) scale(1.1,.6)' }, { transform: 'translateY(-26px) scale(.92,1.12)', offset: 0.55 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); }
    F.snd('wake'); T.innerHTML = '「' + l[0].o.ch + '」醒過來了！' + (l[0].up ? '<small>升到 Lv.' + l[0].up + '</small>' : ''); if (say) say('哇！老師寫對，<br>他就醒了！', 'happy'); await w(1700); if (!e.isConnected) return;
    m = G.$('.owMt', top) || top.appendChild(G.el('<span class="owMt"></span>')); l.forEach(function (x) { var s = G.el('<i>' + G.spr(x.o, { mood: 'happy' }) + '</i>'); m.appendChild(s); G.anim(s, [{ transform: 'translateY(40px) scale(.4)' }, { transform: 'none' }], { duration: 260 }); }); F.snd('boing'); e.remove();
  };
  /* 下課以後考哪一科：還有人在睡的先（被抓走的、快考試的，照原本的規則） */
  O.next = function () {
    var E = window.Exam, r, n = {}, b; if (!window.One || E && E.data.on && E.left() > 0) return ''; r = One.pick(); if ($('.sub.ncell[data-s]')) return r; G.team().forEach(function (o) { if (G.napping(o) && !(G.buried && G.buried(o))) n[o.s] = (n[o.s] || 0) + 1; }); if (n[r]) return r; b = Object.keys(n).sort(function (x, y) { return n[y] - n[x]; })[0]; return b && G.SUBJ[b] ? b : r;
  };

  /* ---------- 把那一張擺回來 ---------- */
  O.go = async function () {
    var o = O.now(), h, d, pp, kd, l = store.hist, i; if (busy) return; if (!o) return G.home(); h = o.h; d = Folder.doc(h); busy = true; try { if (P.loadStd) P.loadStd([]); } catch (e) {} busy = false;
    i = l.indexOf(h); if (i < l.length - 1) { l.splice(i, 1); l.push(h); } // 大家都看最後一筆：把這一張移到今天的最後
    pp = P.thaw(d.p); kd = window.Kinds && Kinds.still ? Kinds.still(h, d, pp) : { sheet: {} }; if (window.Honest && Honest.back) Honest.back(h);
    return G.again(h, pp, Object.assign({ zoom: false }, kd.sheet), function (sh, cells, seat) {
      var bad = [], team = G.crew.team; sh.el.classList.add('owSh');
      sh.restore(sh.q.map(function (q) { return { id: q.it.id, a: String(q.it.ans), k: d.ink[q.i] || [], w: d.work[q.i] || '', p: d.pick ? d.pick[q.i] : null }; }));
      sh.q.forEach(function (q) {
        var r = sh.judge(q), z = d.res[q.i], f = d.fix[q.i], ks, m; if (!z) return;
        r.v = z.v; r.pts = z.pts; r.max = z.max; if (z.ring) r.ring = z.ring; if (z.unitOk !== undefined) r.unitOk = z.unitOk; if (z.x && r.x) r.x.ok = z.x.ok; r.boxes.forEach(function (b, n) { var y = z.boxes[n] && z.boxes[n].v; if (y && y !== b.v) b.v = y; if (b.v === 'other' && q.it.boxes[n].k === 'han') P.diff(q.pads[n], q.it.boxes[n].want, b); }); q.res = r;
        q.lzM = r.v !== 'ok' && r.boxes.every(function (b, n) { return q.it.boxes[n].isUnit || b.v === 'blank' || b.mess; }); m = Mon.of(q.it, 0); q.m = m;
        if (r.v !== 'ok' && !f) { bad.push(q); return; }
        sh.mark(q, r, { quiet: true }); q.mem = team[m.key] || null; seat(q); if (r.v === 'ok') return;
        ks = Object.keys(f.k || {}); q.badBox = ks.length ? +ks[0] : -1; if (ks.length > 1) q.fixInks = f.k; if (f.w) q.fixWork = f.w; sh.fixed(q, ks.length ? f.k[ks[0]] : ''); q.back = Math.ceil((r.max - r.pts) / 2);
      });
      sh.first = h.score; if (h.now) { sh.now = h.now; sh.rescore(h.score, h.now, '#2563c9'); } else { sh.setScore(h.score); var re0 = sh.regain; sh.regain = function (q) { if (sh.now == null) { sh.first = h.score; sh.now = h.score; } return re0.call(sh, q); }; /* 造詞、短文的分數也在裡面 */ }
      bad.forEach(function (q) { cells(q); G.hurt(q, q.res); }); try { if (kd.done) kd.done(sh, bad.map(function (q) { return q.i; })); } catch (e) {}
      var fx = sh.q.filter(function (q) { return q.fixed; }).length, go; // 一天救三個就好；已經救過的也算。挑哪幾個和剛交卷的時候一樣（easy.js）
      if (bad.length + fx > 3) { go = G.three(bad, Math.max(0, 3 - fx)); bad.forEach(function (q) { if (go.indexOf(q) < 0) q.rest = true; }); }
    });
  };
})();
