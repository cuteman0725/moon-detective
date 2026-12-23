/* =====================================================================
   考卷夾：寫過的考卷都留著（自己的字、紅筆、分數、哪幾個圈後來變成勾），最多 12 張
     Folder.pack(sh)               剛改好的考卷 → 存起來的內容 doc
     Folder.doc(h)                 hist 的一筆 → doc（沒有存就是 null）　　Folder.keep(h, doc) 存回去
     Folder.still(元素, h, doc, { live:[第幾題] })   把存起來的考卷畫出來，回傳 sh。live＝紅圈裡要睡人的題目：只有紅圈，人自己放
     Folder.open(doc)              紅圈還在的題目（第幾題）　Folder.sum(doc) 現在幾分　Folder.lost(doc, i) 這一題還差幾分　Folder.where(doc, i) 錯的是第幾格
     Folder.mark(t)                紅筆記號（SVG 字串）：t＝0 是圈、1 是勾，中間可以慢慢變過去（Folder.turn(svg, 毫秒)）
     Folder.art(張數)              資料夾的樣子，張數越多越厚　　Folder.view(h) 打開一張　Folder.page() 考卷夾那一頁
   首頁：桌上多一個考卷夾；剛交卷就 100 分的考卷會釘在牆上（最近兩張）。
   存在 paperV1：hist 多了 pk（考卷的鍵）、no（第幾張）、pin（釘上牆了）；考卷的內容在 papers[k] ＝
     { p 題目（Paper.freeze）, ink[題][格] 筆跡, rt[題][格] 格子寬÷高, work[題] 算式, wr[題] 計算區高÷寬, pick[題] 圈了第幾個字, res[題] { v, pts, max, ring, boxes },
       fix{ 題: { k: { 格: 筆跡 }, w } } 當天訂正, woke{ 題: { d 哪天, ok 第一次就寫對, k: [筆跡] 或沒有 } } 隔天叫醒（圈變成勾）, best 畫雙圈的題, seal 印章是第幾種 }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, S = Sheet, store = G.store, K = window.Folder = {}, MAX = 12, el = G.el, $ = G.$, $$ = G.$$;
  function r2(x) { return Math.round(x * 100) / 100; }
  K.pack = function (sh) {
    var b = sh.best(); return { p: P.freeze(sh.paper), ink: sh.q.map(function (q) { return q.pads.map(function (p) { return p.save(); }); }), rt: sh.q.map(function (q) { return q.pads.map(function (p) { return r2(p.w / p.h); }); }),
      work: sh.q.map(function (q) { return q.work ? q.work.save() : ''; }), wr: sh.q.map(function (q) { return q.work ? r2(q.work.h / q.work.w) : 0; }), pick: sh.q.map(function (q) { return q.pick; }),
      res: sh.q.map(function (q) { var r = q.res; return { v: r.v, pts: r.pts, max: r.max, ring: r.ring, unitOk: r.unitOk, x: r.x ? { ok: r.x.ok } : undefined, boxes: r.boxes.map(function (b) { return { v: b.v }; }) }; }), fix: {}, woke: {}, best: b ? b.i : -1 };
  };
  K.doc = function (h) { return h && h.pk ? S.store.sheet(h.pk) : null; };
  K.keep = function (h, d) { S.store.put(h.pk, d); };
  K.list = function () { return store.hist.filter(function (h) { return h.pk; }); };
  K.open = function (d) { return d ? d.res.map(function (r, i) { return i; }).filter(function (i) { return d.res[i].v !== 'ok' && !d.woke[i]; }) : []; };
  K.lost = function (d, i) { var r = d.res[i], n = r.max - r.pts; return r.v === 'ok' || d.woke[i] ? 0 : d.fix[i] ? n - Math.ceil(n / 2) : n; };
  K.sum = function (d) { return d.res.reduce(function (a, r, i) { return a + r.max - K.lost(d, i); }, 0) + (window.Read ? Read.sum(d) : 0) /* 短文那幾大題的分數 */; };
  K.where = function (d, i) { return Math.max(0, d.res[i].boxes.findIndex(function (b) { return b.v !== 'ok'; })); };
  K.day = function (d) { var x = new Date(d * 864e5); return (x.getUTCMonth() + 1) + ' 月 ' + x.getUTCDate() + ' 日'; };

  /* ---------- 存 ---------- */
  G.on('score', K.now = function () { // app.js 一打好分數就先收一次（分數還在演就離開，回來也救得到人）
    var h = store.hist[store.hist.length - 1], l; if (!h || h.pk || !G.sh) return; h.no = store.hist.length; h.pk = h.d + '-' + h.no; K.keep(h, K.pack(G.sh)); l = K.list(); while (l.length > MAX) S.store.drop(l.shift().pk); /* 考卷的鍵是 pk（k 是哪一種考卷） */ G.save();
  });
  G.on('saved', function (x) { // 訂正的字也留著
    var h = store.hist[store.hist.length - 1], d = K.doc(h), q = x.q, k = {}; if (!d) return; if (q.badBox >= 0) { if (q.fixInks) Object.keys(q.fixInks).forEach(function (n) { k[n] = q.fixInks[n]; }); else k[q.badBox || 0] = q.pads[q.badBox || 0].save(); } d.fix[q.i] = { k: k, w: q.fixWork || '' }; K.keep(h, d);
  });

  /* ---------- 紅圈和紅勾是同一筆：點對點變過去 ---------- */
  var RING = 'M62 6 C28 -2 3 22 5 52 C7 84 36 100 64 93 C92 85 102 54 91 30 C82 12 60 3 40 12', TICK = 'M24 54 C32 62 37 71 42 80 C50 58 65 36 88 20', pt = null;
  function pts(d) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), i, o = [], L; e.setAttribute('d', d); L = e.getTotalLength(); for (i = 0; i <= 36; i++) { var a = e.getPointAtLength(L * i / 36); o.push([a.x, a.y]); } return o; }
  function mid(t) { if (!pt) pt = [pts(RING), pts(TICK)]; return Pad.path(pt[0].map(function (a, i) { var b = pt[1][i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; })); }
  K.mark = function (t) { return '<svg class="yMk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="' + mid(t) + '"/></svg>'; };
  K.turn = function (svg, ms) { var p = svg.querySelector('path'); if (F.calm) { p.setAttribute('d', mid(1)); return Promise.resolve(); } return new Promise(function (ok) { var t0 = performance.now(); (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)), z = k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2; p.setAttribute('d', mid(z)); if (k < 1) requestAnimationFrame(f); else ok(); })(t0); }); };

  /* ---------- 重新畫出來 ---------- */
  K.still = function (host, h, d, o) {
    o = o || {}; var live = o.live || [], col = {}, ink = d.ink.map(function (a, i) {
      if (live.indexOf(i) >= 0) return a; var w = d.woke[i], f = d.fix[i], k = w && w.k || null; if (!k && !(f && f.k)) return a; col[i] = {}; return a.map(function (x, n) { var y = k ? k[n] : f.k[n]; if (y) { col[i][n] = '#2563c9'; return y; } return x; });
    }), work = d.work.map(function (w, i) { return live.indexOf(i) < 0 && d.fix[i] && d.fix[i].w || w; });
    var pp = P.thaw(d.p), kd = window.Kinds && Kinds.still ? Kinds.still(h, d, pp) : { sheet: {} }; /* 標題、大題、樣子都照當天那一種考卷（kinds.js） */
    var sh = S.make(host, pp, Object.assign({}, kd.sheet, { sub: '第 ' + h.no + ' 張　' + K.day(h.d), zoom: false, still: { ink: ink, rt: d.rt, work: work, wr: d.wr, pick: d.pick, col: col } }));
    sh.q.forEach(function (q) {
      var i = q.i, r = d.res[i], b = q.el.querySelector('.box[data-b="' + K.where(d, i) + '"]')
 || q.el.querySelector('.box') || q.el; /* 生字簿以前一個字存兩格 */ /* 生字簿一題有兩格，考卷夾只畫一格；錯在第二格就圈看得到的那一格，不然隔天的首頁會整片空白 */
      if (live.indexOf(i) >= 0) { b.insertAdjacentHTML('beforeend', K.mark(0)); q.el.classList.add('live'); q.bx = b; return; } if (d.woke[i]) { b.insertAdjacentHTML('beforeend', K.mark(1)); q.el.classList.add('woke'); q.bx = b; return; }
      sh.mark(q, r, { quiet: true }); if (d.fix[i]) { q.el.classList.add('fixed'); q.bx = b; $$('.p-circle,.p-half', q.el).forEach(function (c) { c.classList.add('soft'); }); b.insertAdjacentHTML('beforeend', S.pen('tick', { style: 'right:-14px;bottom:-12px;width:40px;height:40px' })); }
    });
    if (window.Read) Read.still(sh, d); if (window.Quiet) Quiet.still(sh, h); /* 短文那幾大題、安靜考用了幾分鐘也印出來 */
    if (d.best >= 0 && sh.q[d.best]) sh.praise(sh.q[d.best], true); if (h.ez) { /* 前一晚那 5 題不打分數 */ } else if (h.now && h.now !== h.score) sh.rescore(h.score, h.now, h.now > 60 ? '#d92b2b' : '#2563c9'); else sh.setScore(h.score); if (kd.done) kd.done(sh, live); if (d.seal != null) sh.el.appendChild(el('<div class="ySeal">' + K.seal(d.seal) + '</div>')); if (G.buried) sh.q.forEach(function (q) { if (G.buried(q.el.textContent + q.it.boxes.map(function (b) { return b.k === 'han' ? b.want : ''; }).join(''))) q.el.classList.add('cpHid'); }); /* 舊考卷上，還埋著的字那一題先用土蓋住 */ return sh;
  };
  /* 縮小放進一個框框裡：W 是考卷畫多寬。回傳 { sh, k 縮小幾倍, H 縮小以後多高 } */
  K.fit = function (tin, w, h, d, o) { var W = innerWidth < 600 ? 560 : 780, k = w / W, sh; tin.style.width = W + 'px'; tin.style.transform = 'scale(' + k + ')'; sh = K.still(tin, h, d, o); return { sh: sh, k: k, W: W, H: sh.el.offsetHeight * k }; };

  /* 印章：四種，照日期輪流 */
  K.SEALS = ['圈圈變勾', '起床成功', '精神飽滿', '大家早安'];
  K.seal = function (n) {
    n = n % 4; var t = K.SEALS[n], c = '#d92b2b', fr = n === 0 ? '<circle cx="75" cy="75" r="68" stroke-width="7"/><circle cx="75" cy="75" r="58" stroke-width="2.5"/>' : n === 1 ? '<rect x="9" y="9" width="132" height="132" rx="12" stroke-width="8"/><rect x="20" y="20" width="110" height="110" rx="6" stroke-width="2.5"/>'
      : n === 2 ? '<path stroke-width="6.5" d="' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = Math.PI * 2 * i / 8 - 0.39, b = a + Math.PI / 4; return (i ? '' : 'M' + r2(75 + 56 * Math.cos(a)) + ' ' + r2(75 + 56 * Math.sin(a))) + 'A23 23 0 0 1 ' + r2(75 + 56 * Math.cos(b)) + ' ' + r2(75 + 56 * Math.sin(b)); }).join('') + 'Z"/><circle cx="75" cy="75" r="52" stroke-width="2.5"/>'
      : '<path stroke-width="6.5" stroke-linejoin="round" d="' + Array.apply(null, Array(24)).map(function (x, i) { var a = Math.PI * i / 12, r = i % 2 ? 60 : 71; return (i ? 'L' : 'M') + r2(75 + r * Math.cos(a)) + ' ' + r2(75 + r * Math.sin(a)); }).join('') + 'Z"/><circle cx="75" cy="75" r="53" stroke-width="2.5"/>';
    return '<svg class="sealS" viewBox="0 0 150 150" aria-label="' + t + '"><g fill="none" stroke="' + c + '">' + fr + '</g><g fill="' + c + '" text-anchor="middle" font-weight="700" font-family="PaperKai,BiauKai,serif" font-size="41"><text x="75" y="70">' + t.slice(0, 2) + '</text><text x="75" y="113">' + t.slice(2) + '</text></g></svg>';
  };
  /* 資料夾：裡面幾張就有幾張紙露出來，越多越厚 */
  K.art = function (n) {
    n = Math.min(MAX, n); var i, h = '', t = n * 2.4; for (i = 0; i < n; i++) h += '<rect x="' + r2(17 + i % 3 * 2.4 + i * 0.5) + '" y="' + r2(27 - t * (n - i) / Math.max(1, n) - 3) + '" width="82" height="60" rx="2" transform="rotate(' + [-2, 1.5, -0.6, 2.4][i % 4] + ' 60 60)" fill="' + (i % 2 ? '#fffdf4' : '#f3ecd9') + '"/>';
    return '<svg class="foldS" viewBox="0 -8 122 116" aria-hidden="true"><g stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"><path d="M8 ' + r2(26 - t * 0.5) + 'q0 -7 7 -7h26l9 9h54q8 0 8 8V96H8Z" fill="#c96f2e"/><g stroke-width="2.4">' + h + '</g><path d="M4 ' + r2(46 - t * 0.25) + 'h114l-7 50q-1 6 -7 6H18q-6 0 -7 -6Z" fill="#f2a65a"/></g><path d="M40 66l9 10L78 52" transform="translate(0 6)" fill="none" stroke="#d92b2b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };

  /* ---------- 首頁：桌上的考卷夾、牆上的 100 分 ---------- */
  G.on('home', function (x) {
    var pk = $('.plank', x.app), n = K.list().length, b; if (!pk) return; b = el('<button type="button" class="fd" data-go="fold" aria-label="考卷夾"><i>' + K.art(n) + '</i><span><b>考卷夾</b><small>' + (n ? n + ' 張' : '還是空的') + '</small></span></button>'); pk.classList.add('p3'); pk.appendChild(b); b.onclick = K.page; wall(x);
  });
  function wall(x) {
    var l = K.list().filter(function (h) { return h.score === 100; }).slice(x.small ? -1 : -2); if (!l.length) return; var sc = $('.scene', x.app), i0 = l.length - 1;
    l.reverse().forEach(function (h, i) {
      var d = K.doc(h); if (!d) return; var e = el('<button type="button" class="pin1 n' + i + '" aria-label="100 分的考卷"><span class="win"><span class="tin"></span></span><b class="hun"></b><i class="tack"></i></button>'); sc.appendChild(e); K.fit($('.tin', e), $('.win', e).clientWidth || 130, h, d); S.penNum($('.hun', e), 100, { size: x.small ? 30 : 56 }); e.onclick = function () { K.view(h); };
      if (h.pin) return; h.pin = G.today; G.save(); e.classList.add('new'); var tk = $('.tack', e); tk.style.opacity = 0; setTimeout(async function () { // 新的一張：啪，貼上去，釘起來
        if (!e.isConnected) return; F.snd('page'); await G.anim(e, [{ transform: 'translate(' + (innerWidth / 2 - e.offsetLeft - e.offsetWidth / 2) + 'px,' + innerHeight * 0.34 + 'px) scale(2.6) rotate(8deg)', opacity: 0 }, { transform: 'translate(' + (innerWidth / 2 - e.offsetLeft - e.offsetWidth / 2) * 0.9 + 'px,' + innerHeight * 0.3 + 'px) scale(2.4) rotate(-4deg)', opacity: 1, offset: 0.4 }, { transform: 'rotate(-5deg)', opacity: 1 }], { duration: 900, easing: 'ease-in-out' });
        if (!e.isConnected) return; tk.style.opacity = ''; G.anim(tk, [{ transform: 'translateY(-60px) scale(2)' }, { transform: 'none' }], { duration: 130, easing: 'ease-in' }); await F.wait(130); F.snd('stamp'); F.shake(e, 5); var a = F.at(tk); F.burst(a[0], a[1], { n: 12, spread: 90 });
      }, F.calm ? 0 : 350); if (F.calm) return; e.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 350 });
    });
  }

  /* ---------- 翻以前的考卷 ---------- */
  function what(h) { return window.Kinds && Kinds.label ? Kinds.label(h) : P.SUBJ[h.s] + '考卷'; } /* 那一張叫什麼 */
  function turned(d) { return Object.keys(d.woke).length; }
  K.page = function () {
    G.clean(); G.go('home'); G.deep(); G.bar('考卷夾', true); F.snd('page'); var l = K.list().slice().reverse(), app = document.querySelector('#app'), i = 0;
    app.innerHTML = '<div class="book fbk"><div class="fTop"><i>' + K.art(l.length) + '</i><p><b>考卷夾</b>' + (l.length ? '收了 ' + l.length + ' 張，點一張打開來看' : '') + '</p></div>' + (l.length ? '<div class="fGrid">' + l.map(function (h) { var d = K.doc(h), t = d ? turned(d) : 0; return d ? '<button type="button" class="fc1" data-k="' + h.pk + '" aria-label="' + K.day(h.d) + what(h) + ' ' + (h.now || h.score) + ' 分"><span class="win"><span class="tin"></span></span><span class="cap"><b>' + K.day(h.d) + '</b> ' + what(h) + (t ? '<i>' + Array.apply(null, Array(Math.min(5, t))).map(function () { return K.mark(1); }).join('') + '</i>' : '') + '</span></button>' : ''; }).join('') + '</div>' + (l.length >= MAX ? '<p class="more">最多放 12 張，再來就換掉最舊的。</p>' : '') : '<div class="slip empty"><h2>還沒有考卷</h2><p>寫完一張，就會收進來。</p></div>') + '</div>';
    var c = $$('.fc1', app); c.forEach(function (e) { e.onclick = function () { K.view(l.filter(function (h) { return h.pk === e.getAttribute('data-k'); })[0]); }; });
    (function next() { var e = c[i++]; if (!e || !e.isConnected) return; var h = l.filter(function (x) { return x.pk === e.getAttribute('data-k'); })[0]; K.fit($('.tin', e), $('.win', e).clientWidth, h, K.doc(h)); requestAnimationFrame(next); })();
  };
  K.view = function (h) {
    var d = K.doc(h), l = K.list(), n = l.indexOf(h), app = document.querySelector('#app'), v, sh; if (!d) return; G.clean(); G.go('home'); G.deep(); G.bar(K.day(h.d) + '　' + what(h), true); F.snd('page');
    app.innerHTML = '<div class="fview away"><span class="tin"></span></div>'; v = $('.fview', app); sh = K.fit($('.tin', v), v.clientWidth, h, d); v.style.height = sh.H + 24 + 'px';
    sh.sh.q.forEach(function (q) { // 變成勾的那幾題：點一下，看當時的字和現在的字
      if (!q.bx) return; var i = q.i, b = K.where(d, i), a = d.ink[i][b], w = d.woke[i], z = w && w.k && w.k[b] || d.fix[i] && d.fix[i].k && d.fix[i].k[b]; if (!z) return; q.el.classList.add('tapq'); q.el.onclick = function () { F.snd('boing'); F.bump(q.bx, 1.1); G.sayAt(q.bx, '<span class="yBa">' + (a ? Pad.svg(a, { width: 6, color: '#8b8497' }) : '沒寫') + '<em>→</em>' + Pad.svg(z, { width: 6, color: '#2563c9' }) + '</span>', 2400); };
    });
    var f = G.foot('<button type="button" class="btn" data-n="-1"' + (n > 0 ? '' : ' disabled') + '>上一張</button><button type="button" class="btn big" data-n="0">考卷夾</button><button type="button" class="btn" data-n="1"' + (n < l.length - 1 ? '' : ' disabled') + '>下一張</button>'); $$('button', f).forEach(function (b) { b.onclick = function () { var m = +b.getAttribute('data-n'); if (m) K.view(l[n + m]); else K.page(); }; });
  };
})();
