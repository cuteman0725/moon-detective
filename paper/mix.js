/* =====================================================================
   像月考的那幾件事（樣子在 mix.css，class 都是 mx 開頭。題目在 kinds.js、read.js、exam.js 出，這裡只放共用的）
   1. 選擇題的號碼打散  Mix.spread(題目, 種子)：①②③④ 輪流用，同一個號碼不超過四成、不會連續三題一樣。同一個種子排出來都一樣，
      所以寫到一半再打開，選項的順序不會變。考卷清單上有記號 z 才做（以前寫到一半的照舊）
   2. 填充題的格子  每一題都印一樣多格（paper.js 的 gh＝多印幾格，class mxG）。多出來的格子也可以寫，寫了就算多寫字；沒寫的，交卷以後收掉
   3. 哪一大題扣了幾分  收尾頁的一張小表，按一下就發「只練那一大題」的一張（種類 sec，不算在輪流裡）
   4. 造詞寫了詞庫沒有的詞  先不給分 → 訂正時換一個試試：詞庫有的，分數全部拿回來；還是沒有的，先拿一半，寫在給爸媽的小卡上，
      爸媽按「可以」才補滿，按「不是」就停在那裡
   存在 paperV1 的 mix = { sec: 最近一次練的那一大題 { s 科目, t 題型, w 應用題, c 直式, rd 短文那幾種, n 名字, ids 寫錯的卡 },
                            ask: [{ k 哪一張＋哪一題, d 哪天, c 要用哪個字, ink [兩格的筆跡], m 滿分, g 已經拿到幾分 }]（最多留 12 個） }
     hist[].wi 這一張的編號（給 ask 找）　draft.x.gx = { '第幾題-第幾格': 多出來的格子寫了什麼 }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, P = window.Paper, F = window.FX, $ = G.$, $$ = G.$$, el = G.el, M = window.Mix = {}, store = G.store.mix = G.store.mix || {};
  store.ask = store.ask || [];

  /* ---------- 1. 號碼打散 ---------- */
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  M.spread = function (items, seed) {
    M.tidy(items, seed); var l = items.filter(function (it) { return it.type === 'sel' && it.opts && it.opts.length > 1; }), r = rnd((seed || 1) ^ 0x3c6ef), cap = Math.max(1, Math.floor(l.length * 0.4)), best = null, z, n; if (l.length < 2) return items;
    function stay(it) { return it.opts.indexOf('＞') >= 0; } // ＞＜＝ 的順序固定，不換
    function deck() { var a = [0, 1, 2, 3], i, j, t; for (i = 3; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    for (z = 0; z < 300 && (!best || best.c); z++) {
      var d = [], o = l.map(function (it) { var i, x; if (stay(it)) return it.a; if (d.length < 2) d = d.concat(deck()); for (i = 0; i < d.length; i++) if (d[i] < it.opts.length) { x = d[i]; d.splice(i, 1); return x; } return Math.floor(r() * it.opts.length); }), c = 0, cnt = [0, 0, 0, 0];
      o.forEach(function (x, i) { cnt[x]++; if (i > 1 && o[i - 1] === x && o[i - 2] === x) c += 5; }); cnt.forEach(function (x) { c += Math.max(0, x - cap); }); if (!best || c < best.c) best = { c: c, o: o };
    }
    l.forEach(function (it, i) { n = best.o[i]; if (n === it.a) return; var o = it.opts.slice(), t = o[n]; o[n] = o[it.a]; o[it.a] = t; it.opts = o; it.a = n; it.ans = String(n + 1); it.boxes = [Object.assign({}, it.boxes[0], { want: it.ans })]; }); return items;
  };

  /* 選項先照文字和種子排好。Chrome 有時候同一個種子亂數會多抽一兩次（題庫的字卡是用亂數排序的），選項的順序就跟著變，寫到一半再打開會不一樣 */
  function hash(t) { for (var h = 2166136261, i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h ^ (h >>> 13)) >>> 0; }
  function byHash(l, seed) { return l.map(function (x) { return [hash(x + '#' + seed), x]; }).sort(function (a, b) { return a[0] - b[0] || (a[1] < b[1] ? -1 : 1); }).map(function (x) { return x[1]; }); }
  M.tidy = function (items, seed) { // 有填充題的話，回傳語詞框
    items.forEach(function (it) { if (!it.opts || it.opts.indexOf('＞') >= 0 || it.type !== 'sel' && it.type !== 'fill') return; var key = it.opts[it.a]; it.opts = byHash(it.opts, seed + it.id); it.a = it.opts.indexOf(key); if (it.type === 'sel') { it.ans = String(it.a + 1); it.boxes = [Object.assign({}, it.boxes[0], { want: it.ans })]; } });
    return items.length && items[0].type === 'fill' ? P.bankOf(items, function (l) { return byHash(l, seed); }) : null;
  };

  /* 造詞格子的示範詞：挑兩個字都有筆順檔的，先載進來，少寫一筆才看得出來（字頭＋詞；沒寫的用詞庫第一個） */
  var EG = {}; '季季節 漫漫長 迎迎面 汽汽水 菜菜色 齒口齒 餐中餐 濃濃煙 蓮蓮子 酸酸痛 存生存 靠投靠 支支架 淺淺水 針針線 縫縫合 領領隊 頑頑強 曲曲子 翻翻開 困困境 佩佩戴 捐捐血 護守護 層層次 育體育 索鋼索 念念書 麵麵條 嚇嚇人 板地板 促促進 碎碎步 者老者 偶人偶 巧靈巧 塑塑身 繞繞路 衝衝動 雷雷電 牌牌子 豐豐收 擾擾人 羞羞人 強強大 初初次 丟丟球'.split(' ').forEach(function (x) { EG[x[0]] = x.slice(1); });
  /* 詞庫裡這些字，字形檔（hw-data.js）沒有、或太簡單容易看錯，要先載入筆順檔才認得。加新的詞以後要重新量一次 */
  var NEED = '刊畫丰妝賓脊替兌下上芹韭榨餚智啟郁子立胃澀干坑灸駝佔冥刁癬歪蜷乏倦脫紓薦役犯冠撼懾毀日半苛咫千煤瞻靄硝癮飼項眩瞪誦叨糰擀籌貶佈驅唬昏督嚼愚勁匠劈巨匾腴愧恥辱赧逞';
  M.eg = function (c, w) { w = EG[c] || w; var l = window.ReadData && ReadData.WORD[c] || [], o = w.split(''); (Array.isArray(l) ? l.join('') : String(l)).split('').forEach(function (x) { if (NEED.indexOf(x) >= 0 && o.indexOf(x) < 0) o.push(x); }); P.loadStd(o); return w; };

  /* 造詞：看不清楚（unsure）、但是也不像別的字，就算寫對。上、山、十寫得好好的也常常看不清楚；「月」不會因此當成「用」 */
  M.sure = function (st, w, r) {
    if (r.v !== 'unsure' || r.poor || !HW.has(w)) return false;
    var pr = HW.prepare(st), me = HW.compare(pr, w); if (!me) return false; function sc(x) { return x.sim - x.cost * 0.1; }
    return !HW.guess(pr, 12).some(function (x) { if (x === w) return false; var c = HW.compare(pr, x); return c && sc(c) > sc(me) || HW.check(st, x).v === 'ok'; });
  };

  /* ---------- 2. 填充題多印的格子 ---------- */
  var ghosts = [];
  G.on('write', function (o) {
    var sh = o.sh, x = o.cur.x; ghosts = []; if (!$('.mxG', sh.el)) return; x.gx = x.gx || {};
    sh.q.forEach(function (q) {
      $$('.mxG', q.el).forEach(function (b, i) {
        var key = q.i + '-' + i, p = Pad.make(b, { k: 'han', label: '第 ' + (q.i + 1) + ' 題的格子', idle: 700, onStroke: function () { b.classList.add('has'); F.snd('write'); keep(); }, onIdle: keep, onClear: function () { b.classList.remove('has'); keep(); } }), c = q.cells && q.cells[q.cells.length - 1], m;
        function keep() { if (sh.locked) return; if (p.empty()) delete x.gx[key]; else x.gx[key] = p.save(); if (sh.o.onChange) sh.o.onChange(null); }
        if (c) { m = c.el.cloneNode(true); m.className = 'cm sit'; b.style.setProperty('--mc', c.box.style.getPropertyValue('--mc')); b.insertBefore(m, b.firstChild); } // 一樣坐著一隻字怪，看不出是多的
        sh.rub(b, p, { it: { boxes: [] }, pads: [p] }); if (x.gx[key]) { p.load(x.gx[key]); b.classList.add('has'); } ghosts.push({ q: q, b: b, p: p, sh: sh });
      });
    });
    var lock0 = sh.lock; sh.lock = function (on) { lock0.call(sh, on); ghosts.forEach(function (g) { if (g.sh === sh) g.p.lock(sh.locked); }); }; if (sh.zoom) ghosts.forEach(function (g) { g.p.lock(false); }); // 手機上這幾格直接寫
    var j0 = sh.judge; sh.judge = function (q) {
      var r = j0.call(sh, q); if (r.v === 'blank' || !ghosts.some(function (g) { return g.q === q && !g.p.empty(); })) return r; r.v = 'wrong'; r.pts = 0; r.mxMore = true; r.typo = false; return r;
    };
  });
  G.on('grade', function () { ghosts.forEach(function (g) { g.p.lock(true); if (g.p.empty()) g.b.remove(); else { var m = $('.cm', g.b); if (m) m.remove(); g.b.insertAdjacentHTML('beforeend', Sheet.pen('circle', { style: 'left:-9%;top:-9%;width:118%;height:118%' })); } }); ghosts = ghosts.filter(function (g) { return !g.p.empty(); }); });
  G.hooks.grade.unshift(G.hooks.grade.pop());
  var why0 = P.why; P.why = function (it, res) { return res.mxMore ? '多寫了字喔。答案只有 ' + it.boxes.length + ' 個字。' : why0(it, res); };

  /* ---------- 3. 哪一大題扣了幾分 ---------- */
  var RD = { text: '讀短文', sort: '排順序', word: '造詞', make: '照樣造句' }, RDN = { text: ['text', 'text'], sort: ['sort', 'sort'], word: ['word5'], make: ['make', 'make'] };
  var EXTRA = { text: '4 個國字暖身，再讀兩篇短文。', sort: '5 個國字暖身，再排兩次順序。', word: '5 個國字暖身，再造 5 個詞。', make: '8 個國字暖身，再造兩句。' };
  M.plan = function () {
    var o = store.sec; if (!o) return [{ type: 'zi', n: 10, pts: 10 }]; if (o.rd) return [{ type: 'zi', n: o.rd === 'text' ? 4 : o.rd === 'make' ? 8 : 5, pts: 10 }];
    var p = { type: o.t, n: o.w ? 4 : 10, pts: o.w ? 25 : 10 }; if (o.t === 'num') { p.word = !!o.w; if (!o.w) p.calc = o.c ? 'v' : undefined; if (!o.c) delete p.calc; } return [p];
  };
  M.first = function () { var o = store.sec; return o && !o.rd ? (o.ids || []).filter(function (i) { return G.bankCard(i); }).map(function (i) { return { id: i, as: o.t }; }) : []; };
  M.rd = function () { var o = store.sec; return o && o.rd ? RDN[o.rd] : null; };
  M.name = function () { return store.sec ? '練' + store.sec.n : ''; };
  M.sub = function () { var o = store.sec; return o && o.rd ? EXTRA[o.rd] : '只有這一種題目。'; };
  function go(o) { store.sec = o; Kinds.pick(o.s, 'sec'); G.save(); F.snd('page'); G.start(o.s); }
  function table() { // 每一大題：名字、扣幾分、要怎麼練
    var c = G.cur, sh = G.sh, l = [];
    sh.paper.secs.forEach(function (s, i) {
      var q = sh.q.filter(function (x) { return x.sec === i && x.res; }), no = q.filter(function (x) { return x.res.pts < x.res.max; }), t = s.type === 'lost' ? 'zi' : s.type; if (!q.length) return;
      l.push({ n: (s.head || P.SEC[s.word ? 'word' : s.type])[0], m: q.reduce(function (a, x) { return a + x.res.max; }, 0), g: q.reduce(function (a, x) { return a + x.res.pts; }, 0), o: { s: c.s, t: t, w: s.word ? 1 : 0, c: t === 'num' && !s.word && q.every(function (x) { return x.it.calc && window.Vert && Vert.parse(x.it); }) ? 1 : 0, ids: no.map(function (x) { return x.it.id; }).slice(0, 6) } });
    });
    var rd = c.x && c.x.rd; if (rd && rd.r) rd.s.forEach(function (s, si) { var k = Object.keys(rd.r).filter(function (x) { return x.indexOf(si + '-') === 0; }); if (k.length) l.push({ n: RD[s.k], m: k.reduce(function (a, x) { return a + rd.r[x].max; }, 0), g: k.reduce(function (a, x) { return a + rd.r[x].pts; }, 0), o: { s: 'cn', rd: s.k } }); });
    l.forEach(function (x, i) { x.i = i; x.o.n = x.n; }); return l;
  }
  G.on('end', function () { var d = window.Tonight && Tonight.data.days, x = d && d[d.length - 1], p = x && x.d === G.today && x.p[x.p.length - 1], h = p && p.hn; if (h && h.b != null && G.sh && G.sh.now > h.b) { h.b = G.sh.now; G.save(); } }); // 小卡上的分數：造詞、短文訂正回來的也要算
  G.on('end', function (o) {
    var c = G.cur; if (!c || !G.sh || !o.loot || c.kind === 'mine' || c.pr || c.x && c.x.ex && c.x.ex.m === 'easy') return; var l = table(), bad = l.filter(function (x) { return x.g < x.m; }), ok = l.filter(function (x) { return x.g >= x.m; }); if (!bad.length) return;
    var e = el('<section class="mxT"><h3>哪一大題扣了分？<small>按一下，只練那一大題</small></h3><div>' + bad.map(function (x) { return '<button type="button" data-mxi="' + x.i + '"><b>' + (l.length > 1 ? P.NO[x.i] + '、' : '') + x.n + '</b><span class="mxN">－' + (x.m - x.g) + '</span><small>' + x.m + ' 分拿到 ' + x.g + '</small><i aria-hidden="true">›</i></button>'; }).join('') + '</div>' + (ok.length ? '<p>' + ok.map(function (x) { return P.NO[x.i] + '、' + x.n; }).join('　') + '：全對！</p>' : '') + '</section>');
    o.loot.parentNode.insertBefore(e, o.loot); $$('[data-mxi]', e).forEach(function (b) { b.onclick = function () { if (e.mxGo) return; e.mxGo = 1; go(l[+b.getAttribute('data-mxi')].o); }; });
  });

  /* ---------- 4. 造詞：詞庫沒有的詞 ---------- */
  M.again = function (t, r, list, judge, reink, good, head) { // 換一個試試。回傳 'full' 全部拿回來、true 拿回一半
    var c = t.s.c[t.i], pn = Sheet.panel({ cls: 'rdFx' }), n = 0; r.cp = 0;
    return new Promise(function (ok) {
      write(false);
      function write(seen) {
        pn.body.innerHTML = head('用「' + c + '」再造一個詞') + (seen ? '' : '<div class="mxW"><small>剛剛寫的</small>' + ink(t.pads.map(function (p) { return p.save(); })) + '</div>') + '<div class="rdPr rdBig"><span class="box big mini han"></span><span class="box big mini han"></span></div><p class="msg" aria-live="polite">' + (seen ? '' : r.w) + '</p><div class="btns"><button type="button" class="clr">擦掉</button>' + (seen ? '' : '<button type="button" class="no">想不到，給我看</button>') + '<button type="button" class="yes">寫好了</button></div>';
        var msg = $('.msg', pn.body), p = $$('.rdBig .box', pn.body).map(function (b, i) { return Pad.make(b, { want: list[0][i], k: 'han', big: true, label: '訂正的格子', onStroke: function () { F.snd('write'); msg.textContent = ''; } }); });
        $('.clr', pn.body).onclick = function () { p.forEach(function (x) { x.clear(); }); };
        if (!seen) $('.no', pn.body).onclick = show;
        $('.yes', pn.body).onclick = function () {
          if (p[0].locked) return; var v = judge(c, p); if (v.v === 'blank') { msg.textContent = '兩格都要寫喔。'; return; }
          if (v.v === 'ok') { done(); r.cp = seen && !r.own ? 1 : 0; msg.textContent = seen ? '寫對了！' : '有這個詞！分數全部拿回來。'; return good(pn, $('.rdBig', pn.body), ok, seen ? true : 'full'); }
          if (v.v === 'see' && !seen) { r.own = t.pads.concat(p).map(function (x) { return x.save(); }); F.snd('huh'); return show(true); } /* 亂寫兩個字也會走到這裡：不能直接給分。他寫的先留給爸媽看，分數要自己寫對一個詞才拿一半 */
          F.snd('bad'); msg.textContent = v.v === 'see' ? '照剛剛看到的詞寫寫看。' : v.w; if (++n > 1 && !seen) msg.textContent = '可以按「想不到，給我看」。';
        };
        function done() { p.forEach(function (x, i) { x.lock(true); x.setInk('#2563c9'); reink(t, i, x.save(true)); }); }
      }
      function show(own) { pn.body.innerHTML = head('「' + c + '」可以這樣用') + (own === true ? '<p class="rdQq">這個詞我也沒聽過，留給爸媽看。<br>先挑一個記起來。</p>' : '') + '<div class="rdWl">' + list.slice(0, 3).map(function (w) { return '<b>' + w + '</b>'; }).join('') + '</div><div class="btns"><button type="button" class="yes">蓋起來，自己寫一個</button></div>'; $('.yes', pn.body).onclick = function () { write(true); }; }
    });
  };
  function ink(l) { return '<span class="mxI">' + l.map(function (k) { return '<i>' + Pad.svg(k, { box: [100, 100], width: 6, color: '#33384a' }) + '</i>'; }).join('') + '</span>'; }
  /* 記下來：剛批改完（拿到 0 分）記一次，訂正以後再更新 */
  M.word = function (t, r, h) {
    if (!h) return; h.wi = h.wi || G.today + '-' + G.store.hist.length; var k = h.wi + '/' + t.key, got = (r.pts || 0) + (r.back || 0), a = store.ask.filter(function (x) { return x.k === k; })[0]; store.ask = store.ask.filter(function (x) { return x !== a; });
    if (got < t.max && !r.cp) store.ask.push({ k: k, d: G.today, c: t.s.c[t.i], ink: r.own /* 兩次寫的都留著 */ || t.pads.map(function (p) { return p.save(); }), m: t.max, g: got }); store.ask = store.ask.slice(-12); G.save();
  };
  var said = null; // 剛剛按了哪一個：小卡重畫的時候還看得到那一句
  M.ask = function (d) { // 小卡上的一格
    var l = store.ask.filter(function (x) { return x.d === d; }).slice(-3), s = said ? '<div class="mxA"><span>' + said + '</span></div>' : ''; if (!l.length) return s;
    return s + l.map(function (x) { return '<div class="mxA" data-mxk="' + x.k + '"><span>用「<b>' + x.c + '</b>」造詞</span>' + ink(x.ink) + '<button type="button" class="mxY">可以，補 ' + (x.m - x.g) + ' 分</button><button type="button" class="mxX">不是</button></div>'; }).join('') + '<p class="tnMo">詞庫裡沒有這個詞，請您看一下。</p>';
  };
  M.tap = function (e, redo) {
    $$('.mxA[data-mxk]', e).forEach(function (b) {
      var k = b.getAttribute('data-mxk'); function end(t) { store.ask = store.ask.filter(function (x) { return x.k !== k; }); G.save(); if (redo) { said = t; redo(); said = null; return; } /* 上面的分數也要跟著變 */ b.innerHTML = '<span>' + t + '</span>'; var m = !$('.mxY', e) && $('.tnMx .tnMo', e); if (m) m.remove(); }
      $('.mxX', b).onclick = function () { F.snd('pop'); end('好，分數不變。可以陪他想一個別的詞。'); };
      $('.mxY', b).onclick = function () {
        var x = store.ask.filter(function (y) { return y.k === k; })[0], h, was, add, d, r, sh = G.sh; if (!x) return; add = x.m - x.g; h = G.store.hist.filter(function (y) { return k.indexOf(y.wi + '/') === 0; })[0];
        if (h) { was = h.now || h.score; h.now = was + add; d = window.Read && Read.doc && Read.doc(h); r = d && d.rd && d.rd.r && d.rd.r[k.split('/')[1]]; if (r) { r.back = (r.back || 0) + add; r.v = 'fixed'; Folder.keep(h, d); }
          if (window.Tonight) Tonight.data.days.forEach(function (y) { if (y.d === x.d) y.p.forEach(function (p) { if (p.hn && p.hn.b === was) p.hn.b = h.now; }); });
          if (sh && G.phase === 'end' && h === G.store.hist[G.store.hist.length - 1]) { if (sh.now == null) sh.first = h.score; sh.now = h.now; sh.rescore(sh.first, sh.now, '#2563c9'); G.bar(sh.first + ' → ' + sh.now + ' 分', true); var n = $('.tmN'); if (n) n.textContent = sh.now; } }
        F.snd('stamp'); end('補回 ' + add + ' 分了！');
      };
    });
  };
})();
