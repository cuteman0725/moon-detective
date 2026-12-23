/* =====================================================================
   合體密碼（外掛）：全部救完、合體以前，巨人還少了拳頭和腳。把剛剛救回來的字不看答案再寫一次（出題在 recall.js，最多 2 個）：
     寫一筆，巨人的拳頭就長一筆；寫對了「喀」一聲卡進去，巨人大一圈、亮一點，頭目就更怕一點。
     數學：剛剛算錯的那一題，換一組數字再算一次（只算 1 題）。
     沒有字可以再寫的日子（沒寫錯、或只錯了不適合再寫的題目）：隊長考你一個名冊裡最久沒寫的字，他蓋著棉被站在拳頭的位置。
   一次就全部寫對 → Game.cur.power = true → 收尾變成完全體（evolve.js）。沒有字可以考（剛開始玩）的時候，滿分就算。
   Game.cur.code＝{ 巨人的第幾格: 隊員 }，收尾的巨人用同一組拳頭和腳。隊長考的字寫對，也算「隔幾天還記得」；到期的會記進每日複習，沒到期的不記。
   樣式在 code.css。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, E = window.Evo, $ = G.$, el = G.el, me0 = null, MAX = 2;
  G.on('ready', async function (x) {
    var cur = G.cur, sh = G.sh, l, quiz = false; if (me0 === cur) return; l = Recall.list(sh, MAX); if (!l.length) l = again(sh); if (!l.length) { l = ask(sh); quiz = true; } if (!l.length) { cur.power = !!x.perfect; await F.wait(F.calm ? 20 : x.perfect ? 800 : 200); return; }
    me0 = cur; await F.wait(F.calm ? 900 : x.perfect ? 800 : 450); if (G.cur !== cur || G.phase === 'home') return; G.$$('.lvup,.bub').forEach(function (z) { z.remove(); });
    var out = await play(l, sh, quiz); if (G.cur !== cur || !out || out.length < l.length) return; cur.power = out.every(function (r) { return r.ok; }); if (quiz) woke(l[0], out[0]);
  });
  /* 數學：算錯的那一題換數字再算一次 */
  function again(sh) {
    var q = sh.q.filter(function (q) { return q.fixed && q.it.type === 'num' && !q.it.expr && q.it.boxes.length === 1; })[0], it = q && Paper.item(q.it.card, 'num'); return it && it.boxes.length === 1 && !it.expr ? [{ it: it, m: q.m, mem: q.mem }] : [];
  }
  /* 隊長考你：名冊裡最久沒寫的國字（醒著的先考，睡著的留給考卷）；名冊還沒有舊隊員，就從每日複習寫過的字裡找 */
  function ask(sh) {
    var st = G.st, d = G.today, on = sh.q.map(function (q) { return q.it.id; }), own = {}, l; G.team().forEach(function (o) { own[o.id] = o; });
    l = REVIEW_BANK.cards.filter(function (c) { var r = st.cards[c.id]; return c.type === 'write' && r && r.last < d && on.indexOf(c.id) < 0 && SRS.unitOn(st, c.u, c.later) && !(Paper.skip && Paper.skip(c)) /* 還埋著的字，隊長也不考 */; }).map(function (c) { var o = own[c.id], r = st.cards[c.id]; return { c: c, o: o, last: Math.max(r.last, o ? o.last : 0), k: (o ? 0 : 2) + (r.due <= d ? 1 : 0) }; }).filter(function (z) { return z.last < d; }).sort(function (a, b) { return a.k - b.k || a.last - b.last; });
    for (var i = 0; i < l.length; i++) { var it = Paper.item(l[i].c, 'zi'); if (!it || it.boxes.length !== 1) continue; Paper.loadStd([it.c]); var m = Mon.of(it, 0), o = l[i].o; return [{ it: it, m: m, mem: o || { k: m.key, id: it.id, s: 'cn', ch: it.c, n: it.c, f: m.f, col: m.col, kd: 'han', d: d, lv: Math.min(6, st.cards[it.id].b) }, own: !!o, gap: d - l[i].last, quiz: true }]; } return [];
  }
  /* 隊長考的字寫對了 */
  function woke(q, r) {
    if (!r.ok) return; var o = q.mem, from = o.lv; E.far(o, q.gap); if (q.own) { o.ink = r.ink; o.last = G.today; } Paper.record(G.st, q.it, 'ok', false, G.today); if (q.own) { o.lv = Math.max(o.lv, Math.min(6, G.st.cards[q.it.id].b)); G.cur.joined.push({ o: o, from: from, to: o.lv, fresh: false }); } Sheet.store.addInk(q.it.id, G.today, r.ink); G.save();
  }
  function hole(i) { return E.HOLE[i]; }
  async function play(rc, sh, quiz) {
    var u = Math.max(22, Math.min(innerWidth * 0.1, (innerHeight - 62 - (innerWidth < 560 ? 440 : 480)) * 0.148)), T = E.theme(G.today), rest = [], done = G.cur.code = {}, n = rc.length, busy = false; sh.q.forEach(function (q) { if (q.mem && rc.every(function (r) { return r.mem !== q.mem; }) && rest.indexOf(q.mem) < 0) rest.push(q.mem); });
    function size(s0, k) { $('.robo', s0).style.setProperty('--g', (0.8 + 0.3 * k / n).toFixed(3)); $('.robo', s0).style.setProperty('--l', (0.6 + 0.4 * k / n).toFixed(2)); }
    function slot() { return $('.codeTop .now'); }
    function empty(q) { return quiz ? G.nap(q.mem) : ''; }
    var out = await Recall.run(rc, {
      title: function (q, i) { return quiz ? '隊長考你<small>' + E.moons(q.gap, 7) + q.gap + ' 天沒寫，還記得嗎？</small>' : '合體密碼' + (n > 1 ? '　' + (i + 1) + '／' + n : '') + '<small>' + (q.it.type === 'num' ? '換個數字，再算一次' : '不看答案，再寫一次') + '</small>'; },
      stage: function (pn, q, i) {
        var s0 = el('<div class="codeTop" style="--gc:' + T.c + '"><div class="robo">' + E.giant(u, { t: T, at: done, hole: rc.map(function (z, k) { return hole(k); }).slice(i), rest: rest }) + '</div><div class="codeK k' + Math.min(2, Math.floor(i / n * 3)) + '">' + Mon.svg(G.boss(G.today), i ? 'scared' : 'smirk', { crown: true }) + '</div></div>'); pn.el.insertBefore(s0, pn.el.firstChild); pn.st0 = s0; pn.el.classList.add('codeBg'); if (i) pn.el.classList.add('nx'); G.$$('.mvn').forEach(function (z) { z.remove(); }); size(s0, i); busy = false; Promise.resolve().then(function () { $('.robo', s0).style.setProperty('--fit', Math.min(1, s0.clientHeight / (u * 7)).toFixed(3)); }); // 題目長的時候（數學）上面比較矮，巨人跟著縮小
        var s = $('[data-k="' + hole(i) + '"]', s0); s.classList.add('now'); s.innerHTML = empty(q) || '';
      },
      onStroke: function (q) { // 寫一筆，拳頭就長一筆
        var p = Pad.list().filter(function (x) { return x.o.label === '再寫一次的格子' && !x.empty(); })[0], s = slot(); if (!p || !s || busy) return; s.classList.add('grow'); s.innerHTML = Crew.svg(p.save(), { col: Mon.color(q.m), dig: q.it.type === 'num', mood: 'wow', lv: 0 }); G.anim(s.firstChild, [{ transform: 'scale(.88,1.14)' }, { transform: 'scale(1.1,.92)' }, { transform: 'none' }], { duration: 200 });
      },
      onMiss: function (q) { // 卡不進去，掉下來
        var s = slot(), v = s && s.firstChild; if (!v) return; if (!F.calm) F.fly(el('<div style="height:' + s.offsetHeight + 'px">' + s.innerHTML + '</div>'), s, [F.at(s)[0] + 30, innerHeight * 0.5], { ms: 420, arc: 40, spin: 160 }); s.classList.remove('grow'); s.innerHTML = empty(q) || ''; F.shake($('.codeTop .robo'), 6);
      },
      onOk: async function (q, box, pn, ink) {
        var s0 = pn.st0, s = slot(), i = rc.indexOf(q), o = Object.assign({}, q.mem, { ink: ink, lv: Math.max(1, q.mem.lv || 1) }), last = i === n - 1, all = last && rc.every(function (r) { return r.again === 'ok'; }), k = $('.codeK', s0); busy = true; if (!s) return; done[hole(i)] = o;
        F.snd('up'); var f = el('<div style="height:' + box.offsetHeight * 0.8 + 'px">' + Crew.svg(ink, { col: Mon.color(q.m), dig: q.it.type === 'num', mood: 'fierce', lv: 1 }) + '</div>'); await F.fly(f, box, s, { ms: F.calm ? 10 : 290, arc: 90, scale: 0.4, spin: 360 }); if (!s.isConnected) return;
        s.className = 'in'; s.innerHTML = G.spr(o, { mood: 'happy', still: true }); F.snd('cork'); F.snd('stamp'); F.combo(i * 2 + 2); var c = F.at(s); F.burst(c[0], c[1], { n: 16, spread: 110, colors: [T.c, T.c2, '#fff'] }); size(s0, i + 1); F.shake(s0, 7); G.shoutName('喀！', [c[0], c[1] + 40], 60); if (k) { Mon.mood(k, 'scared'); k.className = 'codeK k' + Math.min(2, Math.floor((i + 1) / n * 3)); } await F.wait(F.calm ? 80 : 240);
        if (all) { F.snd('crown'); s0.classList.add('all'); await F.wait(F.calm ? 80 : 240); }
      }
    }); G.$$('.mvn').forEach(function (z) { z.remove(); }); return out;
  }
})();
