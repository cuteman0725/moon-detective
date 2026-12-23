/* =====================================================================
   把考卷畫出來、可以寫、可以改（paper.js 出題和批改，這裡是紙和筆）
     var sh = Sheet.make(元素, 考卷, { title, sub, onWrite(q), onChange(q), zoom:'auto'|true|false, score:true })
       sh.q[i] = { i, it, el, pads, pick, res }     每一題（it 是題目，看 paper.js）
       sh.blank()                 還沒寫的題目
       sh.judge(q)                批改一題 → { v, pts, … }（還沒畫紅筆）
       sh.mark(q, res)            在題目上畫紅筆（勾、圈、半對、問號）
       sh.setScore(86)            右上角用紅筆寫分數（一筆一筆寫、下面畫兩條線）
       sh.regain(q)               訂正好一題：補回扣掉的一半，舊分數劃掉、用藍筆寫新的（sh.first 原來的、sh.now 現在的）
       sh.best() / sh.praise(q)   最漂亮的國字是哪一題 / 畫雙圈寫「佳」
       sh.lock(true)              不能再寫
       sh.dump() / sh.restore(d)  存草稿、還原
       別的樣子的考卷：o.cls、o.html(題目, 第幾題, 大題)（回傳空的就用 P.html）、o.less(q) 這一題少拿幾分；大題可以有 head:[標題, 說明]、flat 不要排成直的。sh.rub(格子, pad, q) 加橡皮擦
       Sheet.make 還可以掛：onTouch(q, 第幾格, pad) 筆尖碰到格子、onWipe(q, 第幾格) 擦掉了、onWork(q, pad) 在算式或計算區寫了一筆、onZoom(q, 第幾格, 大格子元素, 大 pad) 放大寫的板子打開了
       以前的考卷：Sheet.make(元素, P.thaw(p), { still: { ink 筆跡[題][格], rt 格子寬÷高, work 算式, wr 計算區高÷寬, pick 圈了第幾個字, col 換顏色 } })   用存起來的筆跡印出來，不能寫
       sh.mark(q, r, { quiet: true })  直接出現，沒有聲音和動畫（看以前的考卷）      sh.rescore(原來, 現在, 顏色)  舊分數劃掉、寫新的
     Sheet.redo(sh, q, { title }) → Promise(批改結果)   看不清楚的（unsure、almost）：先請孩子再寫一次，還是看不清楚才讓他自己比。整張改完以後才叫，不要中途打斷
     Sheet.ask(q, res, { title }) → Promise(true/false)      讓孩子自己比（redo 會用到，通常不用自己叫）
     Sheet.fix(q, res, { title }) → Promise({ tries, ink })   訂正：看哪裡不對 → 看筆順 → 蓋起來自己再寫一次
       應用題只有單位寫錯時，只重寫單位、不用再算一次。訂正可以加演出：{ stage(pn) 板子打開、onStep('look'|'again', 板子內容, res)、onStroke()、onMiss(res)、win(格子元素, 筆跡, 板子) → Promise（寫對以後的動畫，做完才關板子） }
     Sheet.panel({ cls, html, close }) → { el, body, close() }    從下面升上來的白板
     Sheet.pen('tick'|'circle'|'half'|'ask'|'cross')           紅筆的記號（SVG 字串）
     Sheet.store.load() / save()   考卷自己的紀錄（鍵：paperV1），不會動到每日複習的紀錄
     Sheet.store.sheet(k) / put(k, 內容) / drop(k)   一張考卷的內容，存在 papers[k]（裝不下就先丟最舊的一張）
   ===================================================================== */
(function (root) {
  'use strict';
  var P = root.Paper, HW = root.HW, Pad = root.Pad, FX = root.FX, S = {}, D = document;
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  S.el = el;
  var PEN = {
    tick: ['M8 50 C18 60 26 74 33 88 C44 58 66 28 95 8'], half: ['M8 50 C18 60 26 74 33 88 C44 58 66 28 95 8', 'M52 34 C62 46 70 56 82 66'], cross: ['M16 14 C40 40 62 64 86 88', 'M84 12 C62 36 38 62 14 90'],
    circle: ['M62 6 C28 -2 3 22 5 52 C7 84 36 100 64 93 C92 85 102 54 91 30 C82 12 60 3 40 12'], ask: ['M26 30 C28 8 74 4 76 32 C78 52 50 50 50 72', 'M50 90 L51 92']
  };
  S.pen = function (k, o) { o = o || {}; return '<svg class="pen p-' + k + '" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="' + (o.style || 'left:0;top:0;width:100%;height:100%') + '">' + PEN[k].map(function (d, i) { return '<path vector-effect="non-scaling-stroke" d="' + d + '" style="animation-delay:' + (i * 0.2) + 's"/>'; }).join('') + '</svg>'; };
  /* 用紅筆寫數字（分數） */
  S.penNum = function (e, n, o) {
    o = o || {}; var h = '', x = 0, t = 0, c = o.color || '#d92b2b', H = o.size || 58; String(n).split('').forEach(function (d) { if (!HW.SYM[d]) return; var v = HW.SYM[d][0].split('|'); v.forEach(function (s) { var p = s.trim().split(/\s+/).map(function (q) { q = q.split(','); return [x + q[0] * 0.62, +q[1]]; }), L = HW.len(p) * 1.3 + 8, du = 0.12 + L / 900; h += '<path d="' + Pad.path(p) + '" style="stroke-dasharray:' + L.toFixed(0) + ';stroke-dashoffset:' + L.toFixed(0) + ';animation:oDraw ' + du.toFixed(2) + 's ' + t.toFixed(2) + 's linear forwards"/>'; t += du + 0.05; }); x += 72; });
    var w = Math.max(60, x); [112, 124].forEach(function (y) { h += '<path d="M-6 ' + (y + 3) + 'L' + (w + 2) + ' ' + y + '" style="stroke-dasharray:' + (w + 20) + ';stroke-dashoffset:' + (w + 20) + ';animation:oDraw .16s ' + t.toFixed(2) + 's linear forwards"/>'; t += 0.18; });
    e.innerHTML = '<svg viewBox="-12 -4 ' + (w + 24) + ' 136" height="' + Math.round(H * 1.36) + '" style="max-width:100%;overflow:visible" role="img" aria-label="' + n + ' 分"><g fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' + h + '</g></svg>'; return t * 1000;
  };

  S.make = function (host, paper, o) {
    o = o || {}; var sh = { paper: paper, o: o, q: [], el: el('div', 'sheet' + (o.cls ? ' ' + o.cls : '')) }, d = sh.el, no = 0, small = root.innerWidth < 600, still = o.still || null;
    sh.zoom = o.zoom === undefined || o.zoom === 'auto' ? small : !!o.zoom;
    var hs = S.store.load(); if (Pad.seen.pen) hs.pen = 1; D.documentElement.classList.toggle('finger', !small && !!Pad.seen.touch && !hs.pen); // 用手指寫（沒看過觸控筆）：格子放大
    d.innerHTML = '<div class="head"><h1>' + (o.title || '四年級' + P.SUBJ[paper.s] + '小考') + '<small>' + (o.sub || '') + '</small></h1>' + (o.score === false ? '' : '<div class="scoreBox"><span>得分</span><b class="score"></b></div>') + '</div>';
    paper.secs.forEach(function (sec, si) {
      var t = sec.head || P.SEC[sec.word ? 'word' : sec.type], v = (sec.type === 'zi' || sec.type === 'yin') && !sec.flat, sum = sec.items.reduce(function (a, x) { return a + x.pts; }, 0), same = sec.items.every(function (x) { return x.pts === sec.items[0].pts; });
      var s = el('section', 'sec ' + (v ? 'v' : 'h') + ' t-' + (sec.word ? 'word' : sec.type), '<h2>' + (paper.secs.length > 1 ? P.NO[si] + '、' : '') + t[0] + '<small>：' + t[1] + '（' + (same ? '每題 ' + sec.items[0].pts + ' 分，' : '') + '共 ' + sum + ' 分）</small></h2>'), box = el('div', 'items'); if (sec.bank) s.appendChild(el('div', 'wbank', sec.bank.map(function (w) { return '<span>' + w + '</span>'; }).join(''))); s.appendChild(box);
      sec.items.forEach(function (it, k) { var q = { i: no++, it: it, sec: si, pads: [], pick: null, res: null, el: el('div', 'q q-' + it.type, o.html && o.html(it, k + 1, sec) || P.html(it, k + 1)) }; box.appendChild(q.el); sh.q.push(q); }); d.appendChild(s); sec.el = s;
    });
    host.appendChild(d);
    function changed(q) { if (o.onChange) o.onChange(q); }
    /* 以前的考卷：把存起來的筆跡印上去 */
    function frozen(q) {
      var ink = still.ink[q.i] || [], rt = still.rt[q.i] || [], w = q.el.querySelector('[data-work]'), k = still.work[q.i], r = still.wr && still.wr[q.i] || 0.23; q.pick = still.pick ? still.pick[q.i] : null; q.el.classList.add('marked');
      Array.prototype.forEach.call(q.el.querySelectorAll('.box[data-b]'), function (b) { var i = +b.getAttribute('data-b'); if (ink[i]) S.print(b, ink[i], rt[i], still.col && still.col[q.i] && still.col[q.i][i]); });
      if (w && k) { // 計算區的高度跟著筆跡：寫到哪裡，框就到哪裡
        var hi = 0; Pad.unpack(k).forEach(function (s) { s.forEach(function (a) { hi = Math.max(hi, a[1]); }); }); hi = Math.max(12, hi + 4); w.classList.add('has'); w.style.height = 'auto'; w.style.aspectRatio = '100 / ' + hi.toFixed(1);
        w.insertAdjacentHTML('beforeend', Pad.svg(k, { cls: 'was', color: '#3a3f4b', width: 0.55, box: [100, hi] }));
      } ring(q);
    }
    if (still) { sh.locked = true; d.classList.add('locked', 'old'); }
    sh.q.forEach(function (q) {
      var it = q.it; if (still) return frozen(q);
      Array.prototype.forEach.call(q.el.querySelectorAll('.box[data-b]'), function (b) {
        var i = +b.getAttribute('data-b'), bx = it.boxes[i];
        var pad = Pad.make(b, { want: bx.want, k: bx.k, also: bx.also, label: '第 ' + (q.i + 1) + ' 題的格子', idle: o.idle || 800,
          onDown: function (p) { if (o.onTouch) o.onTouch(q, i, p); },
          onStroke: function (p, n, st) { b.classList.add('has'); FX.snd('write'); if (o.onWrite) o.onWrite(q, i, p, st); changed(q); }, onIdle: function (p) { if (o.onIdle) o.onIdle(q, i, p); }, onClear: function () { b.classList.remove('has'); if (o.onWipe) o.onWipe(q, i); changed(q); } });
        pad.q = q; q.pads[i] = pad; rub(b, pad, q); if (sh.zoom) { pad.lock(true); pad.cv.style.touchAction = 'manipulation'; b.classList.add('tapme'); b.addEventListener('click', function (e) { if (sh.locked || e.target.closest('.rub')) return; S.zoom(sh, q, i); }); }
      });
      var w = q.el.querySelector('[data-work]'); if (w) { q.work = Pad.make(w, { label: it.expr ? '算式' : '計算區', work: true, expr: it.expr, lw: 3, onStroke: function () { w.classList.add('has'); FX.snd('write'); if (o.onWork) o.onWork(q, q.work); changed(q); }, onClear: function () { w.classList.remove('has'); } }); rub(w, q.work, q); }
      Array.prototype.forEach.call(q.el.querySelectorAll('.gc'), function (g) { var i = +g.getAttribute('data-g'); g._bad = i === it.bad; g.onclick = function () { if (sh.locked) return; q.pick = q.pick === i ? null : i; ring(q); FX.snd('circle'); changed(q); }; });
    });
    /* 橡皮擦放在格子外面的右上方（不能蓋到格子，不然從右上角起筆的字會按到）；擦掉以後 5 秒內可以按 ↩ 拿回來 */
    function rub(b, pad, q) {
      var r = el('button', 'rub', '<i>🧽</i>'), old = '', t = null, was = pad.o.onStart; r.type = 'button'; r.setAttribute('aria-label', '擦掉');
      function back(on) { clearTimeout(t); r.firstChild.textContent = on ? '↩' : '🧽'; r.setAttribute('aria-label', on ? '拿回來' : '擦掉'); b.classList.toggle('undo', on); if (on) t = setTimeout(function () { back(false); }, 5000); else old = ''; }
      pad.o.onStart = function (p) { if (old) back(false); if (was) was(p); };
      r.onclick = function (e) { e.stopPropagation(); if (pad.locked && !sh.zoom || sh.locked) return; FX.snd('page'); if (old) { pad.load(old); b.classList.add('has'); back(false); changed(q); return; } old = b.nbInk || pad.save(); b.nbInk = ''; pad.clear(); back(!!old); }; b.appendChild(r);
      pad.nbKeep = function (ink) { b.nbInk = ink || ''; if (ink && pad.empty()) { old = ink; back(true); } }; /* 點一下退一筆、按住整格擦掉都在 nib.js；退到沒有了，↩ 拿回來的是整個字 */
    }
    function ring(q) { Array.prototype.forEach.call(q.el.querySelectorAll('.gc'), function (g) { var s = g.querySelector('.ring'), on = +g.getAttribute('data-g') === q.pick; if (s && !on) s.remove(); if (on && !s) g.insertAdjacentHTML('beforeend', S.pen('circle', { style: '' }).replace('pen p-circle', 'ring')); }); }
    sh.ring = ring; sh.rub = rub;
    sh.done = function (q) { var n = 0; return q.it.boxes.every(function (b, i) { var p = !b.isUnit && q.pads[i]; if (p && !p.empty()) { n++; return !p.nbNo; } /* 半個字、亂塗的（nib.js）不算寫好 */ return true; }) && n > 0; };
    /* sh.part＝考卷現在這一面的題目（沒有就是整張） */ sh.blank = function () { return (sh.part || sh.q).filter(function (q) { return !sh.done(q); }); };
    sh.judge = function (q) { var r = P.judge(q.it, q.pads, q.work); r.boxes.forEach(function (b, i) { if (P.mess(b, q.pads[i])) b.mess = true; }); /* 亂塗的那一格 */ if (q.it.type === 'gai' && r.v === 'ok' && q.pick !== null && q.pick !== q.it.bad) { r.v = 'part'; r.ring = true; } r.max = q.it.pts || 0; r.pts = cut(q, points(q.it, r)); q.res = r; return r; };
    function cut(q, p) { return p && o.less ? Math.max(0, p - o.less(q)) : p; } // 這一題要少拿幾分（看過注音、沒寫直式）
    function points(it, r) { // 應用題：算式、答案、單位分開給分；其他題目全對全拿、半對一半
      var f = it.pts || 0, p; if (!it.expr) return r.v === 'ok' ? f : r.v === 'part' ? Math.floor(f / 2) : 0;
      p = P.parts(it); return (r.x && r.x.ok ? p.expr : r.x && r.x.v === 'step' ? Math.floor(p.expr / 2) : 0) + (r.v === 'ok' || r.v === 'part' ? p.ans + (r.unitOk ? p.unit : 0) : 0);
    }
    sh.sure = function (q, yes) { var r = q.res; r.v = !yes ? 'wrong' : r.x && !r.x.ok || r.unitOk === false ? 'part' : 'ok'; r.self = yes; r.pts = cut(q, points(q.it, r)); return r; }; // 孩子自己核對以後
    sh.mark = function (q, r, m) {
      q.el.classList.toggle('quiet', !!(m && m.quiet)); r = r || q.res; q.el.classList.add('marked', 'm-' + r.v); unmark(q); var k = r.v === 'ok' ? 'tick' : r.v === 'part' ? 'half' : r.v === 'unsure' || r.v === 'almost' ? 'ask' : 'circle', main = q.el.querySelector('.box[data-b="0"]'), i, b;
      if (k === 'circle') { r.boxes.forEach(function (x, n) { if (x.v === 'ok' && r.v !== 'blank') { b = !q.it.boxes[n].isUnit && q.el.querySelector('.box[data-b="' + n + '"]'); if (b) b.insertAdjacentHTML('beforeend', S.pen('tick', { style: 'right:-14px;top:-12px;width:50px;height:50px' })); return; } b = q.el.querySelector('.box[data-b="' + n + '"]'); if (b) b.insertAdjacentHTML('beforeend', S.pen('circle', { style: 'left:-9%;top:-9%;width:118%;height:118%' })); }); }
      else {
        b = main; if (k === 'half' && r.unitOk === false) { k = 'tick'; r.boxes.forEach(function (x, n) { var e = q.it.boxes[n].isUnit && x.v !== 'ok' && q.el.querySelector('.box[data-b="' + n + '"]'); if (e) e.insertAdjacentHTML('beforeend', S.pen('circle', { style: 'left:-9%;top:-9%;width:118%;height:118%' })); }); } // 只有單位不對
        if (q.it.type === 'fill' && k !== 'ask') r.boxes.forEach(function (x, n) { var e = q.el.querySelector('.box[data-b="' + n + '"]'); if (!e) return; if (x.v === 'ok') b = e; else e.insertAdjacentHTML('beforeend', S.pen('circle', { style: 'left:-9%;top:-9%;width:118%;height:118%' })); }); // 語詞：勾打在最後一個寫對的字上，寫錯的字圈起來
        b.insertAdjacentHTML('beforeend', S.pen(k, { style: k === 'ask' ? 'right:-8px;top:-10px;width:44px;height:52px' : q.it.type === 'num' ? 'right:-14px;top:-12px;width:60px;height:60px' : 'left:18%;top:6%;width:92%;height:88%' })); }
      if (q.it.expr && r.x && k !== 'ask' && q.work) q.work.el.insertAdjacentHTML('beforeend', S.pen(r.x.ok ? 'tick' : 'circle', { style: r.x.ok ? 'right:10px;top:8px;width:46px;height:46px' : around(q.work) }) + '<b class="gain">' + (r.x.ok ? '＋' + P.parts(q.it).expr : r.x.v === 'step' ? '＋' + Math.floor(P.parts(q.it).expr / 2) : '') + '</b>');
      if (r.max && r.pts < r.max && k !== 'ask') (q.el.closest('.sec.v') && q.el.querySelector('.cell') || q.el).insertAdjacentHTML('beforeend', '<span class="minus">－' + (r.max - r.pts) + due(q, r) + '</span>');
      if (!m || !m.quiet) FX.snd(k === 'tick' || k === 'half' ? 'tick' : 'circle');
    };
    /* 扣在哪裡：答案對、分數卻少了的時候，扣分後面寫一小行（沒寫算式 6、漏單位 3） */
    function due(q, r) {
      var it = q.it, l = [], n = r.max - r.pts, u = 0; if (r.v !== 'part') return ''; if (r.ring) return '<small>圈錯地方</small>'; if (!it.expr) return '';
      if (r.unitOk === false) { u = r.x && r.x.ok ? n : Math.min(5, P.parts(it).unit, n - 1); l.push([r.boxes.every(function (b, i) { return !it.boxes[i].isUnit || b.v === 'blank'; }) ? '漏單位' : '單位不對', u]); }
      if (r.x && !r.x.ok) l.unshift([r.x.v === 'blank' ? '沒寫算式' : r.x.v === 'step' ? '算式少一步' : r.x.v === 'none' ? '看不到算式' : '算式不對', n - u]);
      return l.length ? '<small>' + l.map(function (x) { return x[0] + (l.length > 1 ? ' ' + x[1] : ''); }).join('、') + '</small>' : '';
    }
    function around(p) { // 圈住孩子寫的算式（沒寫就圈「算式」兩個字）
      if (p.empty()) return 'left:2px;top:2px;width:74px;height:42px'; var K = Math.max(p.w, p.h) / 100, a = [1e9, 1e9, -1e9, -1e9]; p.strokes().forEach(function (s) { s.forEach(function (o) { a = [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[0]), Math.max(a[3], o[1])]; }); });
      var l = Math.max(0, a[0] * K - 14), t = Math.max(0, a[1] * K - 10); return 'left:' + l.toFixed(0) + 'px;top:' + t.toFixed(0) + 'px;width:' + Math.min(p.w - l, (a[2] - a[0]) * K + 30).toFixed(0) + 'px;height:' + Math.min(p.h - t, (a[3] - a[1]) * K + 22).toFixed(0) + 'px';
    }
    function unmark(q) { Array.prototype.forEach.call(q.el.querySelectorAll('.pen,.minus,.gain'), function (x) { x.remove(); }); } sh.unmark = unmark;
    /* 訂正好了：格子裡換成訂正的字（藍色），旁邊補一個小紅勾 */
    sh.fixed = function (q, ink) { q.fixed = true; q.el.classList.add('fixed'); if (q.fixWork && q.work) { q.work.ink = '#2563c9'; q.work.load(q.fixWork); q.work.el.classList.add('has'); var wc = q.work.el.querySelector('.p-circle'); if (wc) wc.classList.add('soft'); q.work.el.insertAdjacentHTML('beforeend', S.pen('tick', { style: 'right:10px;bottom:8px;width:40px;height:40px' })); if (q.badBox < 0) return; } var b = q.el.querySelector('.box[data-b="' + (q.badBox || 0) + '"]'), p = q.pads[q.badBox || 0]; if (q.fixInks) Object.keys(q.fixInks).forEach(function (n) { var x = q.pads[n]; if (!x) return; x.old = x.save(); x.ink = '#2563c9'; x.load(q.fixInks[n]); x.el.classList.add('has'); }); else if (ink && p) { p.old = p.save(); p.ink = '#2563c9'; p.load(ink); } var c = b.querySelector('.p-circle,.p-ask,.p-half'); if (c) c.classList.add('soft'); b.insertAdjacentHTML('beforeend', S.pen('tick', { style: 'right:-14px;bottom:-12px;width:40px;height:40px' })); };
    /* 最漂亮的國字：回傳那一題（沒有寫對的國字就是 null）。sh.praise(q)：紅筆畫雙圈、寫「佳」 */
    sh.best = function () { var b = null, v = 0; sh.q.forEach(function (q) { var r = q.res && q.res.v === 'ok' && !q.res.self && q.it.type !== 'fill' && q.res.boxes[0]; if (!r || q.it.boxes[0].k !== 'han' || window.Nib && Nib.tiny(q.pads[0]) /* 寫得很小的不選 */) return; var s = r.sim - (r.cost || 0) * 0.12 + Math.min(16, q.pads[0].count()) * 0.0035; if (s > v) { v = s; b = q; } }); return b; };
    sh.praise = function (q, quiet) { var b = q.el.querySelector('.box[data-b="0"]'); q.el.classList.add('best'); if (quiet) q.el.classList.add('quiet'); unmark(q); b.insertAdjacentHTML('beforeend', '<span class="jia"><svg class="pen" viewBox="0 0 100 100"><path vector-effect="non-scaling-stroke" d="M60 4 C26 -3 2 22 4 52 C6 84 36 99 64 94 C94 86 102 54 91 29 C82 10 58 1 36 13"/><path vector-effect="non-scaling-stroke" style="animation-delay:.3s" d="M62 13 C32 6 12 27 13 53 C15 78 38 90 62 85 C85 79 92 54 84 34 C76 18 58 11 40 20"/></svg><svg class="pen jw" viewBox="0 0 104 100">' + ['M30 6C26 22 17 37 5 49', 'M21 34L21 95', 'M46 22L90 18', 'M67 5L67 45', 'M38 47L97 43', 'M46 67L90 64', 'M67 50L67 90', 'M35 93L99 89'].map(function (d, i) { return '<path vector-effect="non-scaling-stroke" style="animation-delay:' + (0.62 + i * 0.07).toFixed(2) + 's" d="' + d + '"/>'; }).join('') + '</svg></span>'); if (!quiet) FX.snd('circle'); };
    /* 訂正好一題，補回扣掉的分數的一半：舊分數變小劃掉，用藍筆寫新的分數。回傳補了幾分 */
    sh.regain = function (q) {
      var s = d.querySelector('.score'), g = Math.ceil((q.res.max - q.res.pts) / 2); if (!s || !g || q.back) return 0; q.back = g; if (sh.now == null) { sh.first = sh.q.reduce(function (a, x) { return a + (x.res ? x.res.pts : 0); }, 0); sh.now = sh.first; } sh.now += g;
      sh.rescore(sh.first, sh.now, '#2563c9'); var m = q.el.querySelector('.minus'); if (m) { m.classList.add('got'); m.insertAdjacentHTML('beforeend', '<em>＋' + g + '</em>'); } return g;
    };
    sh.rescore = function (a, b, c) { var s = d.querySelector('.score'), n = el('span', 'nowN'); if (!s) return 0; s.innerHTML = '<i class="was">' + a + '</i>'; s.appendChild(n); return S.penNum(n, b, { size: small ? 34 : 46, color: c }); };
    /* 直的題目排不下一行的時候，兩行排得一樣多（不要一題自己掉到下一行） */
    sh.balance = function () { paper.secs.forEach(function (sec) { var bx = sec.el.querySelector('.items'), l = [].slice.call(bx.children).filter(function (x) { return x.classList.contains('q'); }), n = l.length, w = 0; if (!sec.el.classList.contains('v')) return; l.forEach(function (x) { x.style.flex = '0 0 auto'; w = Math.max(w, x.offsetWidth); }); l.forEach(function (x) { x.style.flex = ''; }); if (!w || !bx.clientWidth) return; var m = Math.max(1, Math.floor((bx.clientWidth + 2) / (w + 2))); if (n <= m || m < 2) return; var c = Math.ceil(n / Math.ceil(n / m)); l.forEach(function (x) { x.style.flex = '0 0 calc(' + (100 / c).toFixed(3) + '% - 2px)'; }); }); };
    sh.balance(); var rz = function () { if (d.isConnected) sh.balance(); else root.removeEventListener('resize', rz); }; root.addEventListener('resize', rz);
    sh.setScore = function (n) { var s = d.querySelector('.score'), low = n <= 60; /* 60 分以下不要大紅字 */ return s ? S.penNum(s, n, { size: (small ? 40 : 54) * (low ? 0.72 : 1), color: low ? '#2f3a5f' : '' }) : 0; };
    sh.lock = function (on) { sh.locked = on !== false; d.classList.toggle('locked', sh.locked); Pad.list().forEach(function (p) { if (d.contains(p.cv)) { p.lock(sh.locked || sh.zoom && !p.o.work); if (sh.zoom) p.cv.style.touchAction = 'manipulation'; } }); };
    sh.dump = function () { return sh.q.map(function (q) { return { id: q.it.id, a: String(q.it.ans), k: q.pads.map(function (p) { return p.save(true); }), w: q.work ? q.work.save() : '', p: q.pick }; }); };
    sh.restore = function (a) { (a || []).forEach(function (x, i) { var q = sh.q[i]; if (!q || q.it.id !== x.id || String(q.it.ans) !== x.a) return; x.k.forEach(function (s, n) { if (s && q.pads[n]) { q.pads[n].load(s); q.pads[n].el.classList.add('has'); } }); if (x.w && q.work) { q.work.load(x.w); q.work.el.classList.add('has'); } q.pick = x.p; ring(q); }); };
    sh.off = function () { Pad.list().forEach(function (p) { if (d.contains(p.cv)) p.off(); }); d.remove(); };
    if (!still) { if (HW.warm) setTimeout(HW.warm, 900); root.__sheet = sh; } return sh;
  };
  /* 把筆跡印在格子裡（和當初寫的位置一樣） */
  S.print = function (b, ink, rt, color) { rt = rt || 1; b.insertAdjacentHTML('beforeend', Pad.svg(ink, { cls: 'was', color: color || '#33384a', width: Math.max(1.4, 3.6 * Math.min(rt, 1 / rt)), box: rt >= 1 ? [100, 100 / rt] : [100 * rt, 100] })); };

  /* ---------- 從下面升上來的白板 ---------- */
  S.panel = function (o) {
    o = o || {}; var bg = el('div', 'pnBg' + (o.cls ? ' ' + o.cls : '')), w = el('div', 'pn'); w.setAttribute('role', 'dialog'); w.innerHTML = '<div class="pnBody"></div>'; bg.appendChild(w); D.body.appendChild(bg); var body = w.firstChild; if (o.html) body.innerHTML = o.html; D.documentElement.classList.add('noScroll');
    var p = { el: bg, body: body, close: function () { Pad.list().forEach(function (x) { if (bg.contains(x.cv)) x.off(); }); bg.classList.add('bye'); setTimeout(function () { bg.remove(); if (!D.querySelector('.pnBg')) D.documentElement.classList.remove('noScroll'); }, 180); if (o.onClose) o.onClose(); } };
    if (o.close) { var x = el('button', 'pnX', '✕'); x.type = 'button'; x.setAttribute('aria-label', '關掉'); x.onclick = p.close; w.appendChild(x); } return p;
  };
  /* 這一格的題目（放在大格子旁邊的提示） */
  S.prompt = function (it, bi, hide) {
    if (it.type === 'zi') return '<div class="pr col">' + it.text.split('').map(function (c) { return c === it.c ? '<span class="cell"><span class="hole">' + (hide === false ? c : '') + '</span>' + P.zyHTML(it.zy) + '</span>' : '<span class="ch">' + c + '</span>'; }).join('') + '</div>';
    if (it.type === 'yin') return '<div class="pr col">' + it.text.split('').map(function (c) { return '<span class="ch' + (c === it.c ? ' hot2' : '') + '">' + c + '</span>'; }).join('') + '</div>';
    if (it.type === 'gai') return '<div class="pr txt">' + it.parts.map(function (c, i) { return i === it.bad ? '<span class="hole in"></span>' : c; }).join('') + '</div>';
    if (it.type === 'tian') return '<div class="pr txt">' + it.q.replace(/<span class="blank">＿+<\/span>|＿+/, '<span class="hole in"></span>') + '</div>';
    if (it.type === 'fill') return '<div class="pr txt">' + it.q + '</div>';
    return '<div class="pr txt">' + it.q + (it.type === 'num' && it.boxes.length > 1 && it.boxes[bi] && (it.boxes[bi].pre || it.boxes[bi].unit) ? '<span class="which">' + it.boxes[bi].pre + '<i></i>' + it.boxes[bi].unit + '</span>' : '') + (it.opts ? '<span class="opts">' + it.opts.map(function (x, i) { return '<span class="op"><b>' + '①②③④'[i] + '</b>' + x + '</span>'; }).join('') + '</span>' : '') + '</div>';
  };
  /* 放大寫（手機、或打開「放大寫」時）：在大格子寫，小格子會跟著出現 */
  S.zoom = function (sh, q, bi) {
    var list = []; (sh.part || sh.q).forEach(function (x) { x.pads.forEach(function (p, i) { list.push([x, i]); }); }); var at = list.findIndex(function (x) { return x[0] === q && x[1] === bi; }), pn = S.panel({ cls: 'zoomer', close: true }), pad;
    function show() {
      var x = list[at], it = x[0].it, sm = x[0].pads[x[1]], b = it.boxes[x[1]]; if (pad) pad.off();
      pn.body.innerHTML = '<div class="zTop">' + (b.isUnit ? '<div class="pr txt">答案的單位</div>' : S.prompt(it, x[1])) + '<div class="box big ' + b.k + '"></div></div><div class="zBtn"><button type="button" data-z="p"' + (at ? '' : ' disabled') + '>上一格</button><button type="button" data-z="u">退一筆</button><button type="button" data-z="c">擦掉</button><button type="button" class="go" data-z="n">' + (at < list.length - 1 ? '下一格' : '寫完了') + '</button></div>';
      pad = Pad.make(pn.body.querySelector('.box.big'), { want: b.want, k: b.k, also: b.also, big: true, label: '放大的格子', onDown: function () { if (sh.o.onTouch) sh.o.onTouch(x[0], x[1], sm); }, onStroke: sync, onClear: function () { sync(); if (sh.o.onWipe) sh.o.onWipe(x[0], x[1]); }, onIdle: function () { if (sh.o.onIdle) sh.o.onIdle(x[0], x[1], sm); } }); if (!sm.empty()) pad.load(sm.save()); show.sync = sync; if (sh.o.onZoom) sh.o.onZoom(x[0], x[1], pad.el, pad);
      x[0].el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      function sync() { sm.load(pad.save(true)); sm.el.classList.toggle('has', !pad.empty()); FX.snd('write'); if (sh.o.onWrite && !pad.empty()) sh.o.onWrite(x[0], x[1], sm); if (sh.o.onChange) sh.o.onChange(x[0]); }
    }
    pn.body.addEventListener('click', function (e) { var z = e.target.getAttribute && e.target.getAttribute('data-z'); if (!z) return; if (z === 'u') { pad.undo(); if (!pad.empty()) show.sync(); } else if (z === 'c') pad.clear(); else if (z === 'p') { at--; show(); } else if (at < list.length - 1) { at++; show(); } else pn.close(); }); show(); return pn;
  };
  function strokesHTML(ink, res, sz) { var st = Pad.unpack(ink), h = Pad.svg(st, { size: sz, width: 4 }); (res && res.extra || []).forEach(function (i) { h = h.replace('data-i="' + i + '"', 'data-i="' + i + '" stroke="#e5484d"'); }); return h; }
  /* 老師看不清楚：問孩子（只有「看不清楚」和「好像少一筆」才會問；亂畫的不問，直接圈起來） */
  S.ask = function (q, res, o) {
    var i = res.boxes.findIndex(function (b, n) { return b.v !== 'ok' && !q.it.boxes[n].isUnit; }); if (i < 0) i = 0; var r = res.boxes[i], b = q.it.boxes[i]; q.badBox = i;
    if (r.poor || r.v === 'other') { return Promise.resolve(false); }
    return new Promise(function (ok) {
      var pn = S.panel({ cls: 'asker' }), han = b.k === 'han', few = r.miss && r.miss.length, many = r.extra && r.extra.length, n = few ? '右邊<b>紅色的這一筆</b>，你有寫嗎？' : many ? '你寫的字裡，<b>紅色這一筆</b>是多的嗎？' : '跟正確的比一比，<b>一樣</b>嗎？';
      pn.body.innerHTML = (o && o.title || '') + '<h3>' + n + '</h3><div class="cmp"><figure><div class="cb">' + strokesHTML(q.pads[i].save(), r, 150) + '</div><figcaption>你寫的</figcaption></figure><figure><div class="cb std"></div><figcaption>正確的</figcaption></figure></div><div class="btns same"><button type="button" class="no">' + (few ? '沒有，少寫了' : many ? '是多的' : '不一樣') + '</button><button type="button" class="yes">' + (few ? '有，我寫了' : many ? '不是，我沒多寫' : '一樣') + '</button></div>';
      var std = pn.body.querySelector('.std'); if (han) P.strokeOrder(std, b.want, { size: 150, hi: r.miss, speed: 2.2 }); else std.innerHTML = '<span class="bigKai' + (b.k === 'zy' ? ' zyBig' : '') + '">' + (b.k === 'zy' ? P.zyHTML(b.want) : b.want) + '</span>';
      pn.body.querySelector('.yes').onclick = function () { pn.close(); ok(true); }; pn.body.querySelector('.no').onclick = function () { pn.close(); ok(false); };
    });
  };
  /* 看不清楚的題目：全部改完以後才問。先請孩子再寫一次（不給看答案、也不說對錯），還是看不清楚才讓他自己比。
     回傳 Promise(批改結果)：q 的格子已經換成新寫的字，分數也算好了。o：{ title 板子上面放的東西, onStroke() } */
  S.redo = function (sh, q, o) {
    o = o || {}; var r = q.res, bad = []; r.boxes.forEach(function (x, n) { if ((x.v === 'unsure' || x.v === 'almost') && !x.poor && !q.it.boxes[n].isUnit) bad.push(n); }); if (!bad.length) return Promise.resolve(sh.sure(q, false));
    return new Promise(function (ok) {
      var it = q.it, pn = S.panel({ cls: 'redo' }), ps = {}, sn = bad.length === 1 && window.Nib && Nib.seen ? Nib.seen(q.pads[bad[0]], it.boxes[bad[0]], r.boxes[bad[0]]) : '';
      pn.body.innerHTML = (o.title || '') + '<h3>' + (sn ? '老師看起來有點像「' + sn + '」，<br>再寫一次給老師看' : '這' + (bad.length > 1 ? '幾格' : '一格') + '看不太清楚，再寫一次給老師看') + '</h3><div class="zTop">' + S.prompt(it, bad[0]) + '<div class="many">' + bad.map(function (n) { return '<div class="box big ' + (bad.length > 1 ? 'mini ' : '') + it.boxes[n].k + '" data-n="' + n + '"></div>'; }).join('') + '</div></div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>';
      var m = pn.body.querySelector('.msg'); bad.forEach(function (n) { var x = it.boxes[n]; ps[n] = Pad.make(pn.body.querySelector('[data-n="' + n + '"]'), { want: x.want, k: x.k, also: x.also, big: true, label: '再寫一次的格子', onStroke: function () { FX.snd('write'); m.textContent = ''; if (o.onStroke) o.onStroke(); } }); });
      pn.body.querySelector('.clr').onclick = function () { bad.forEach(function (n) { ps[n].clear(); }); };
      pn.body.querySelector('.yes').onclick = function () {
        if (bad.some(function (n) { return ps[n].empty(); })) { m.textContent = '先寫在格子裡喔。'; return; } bad.forEach(function (n) { q.pads[n].load(ps[n].save(true)); q.pads[n].el.classList.add('has'); }); pn.close(); var r2 = sh.judge(q);
        if (r2.v !== 'unsure' && r2.v !== 'almost') return ok(r2); S.ask(q, r2, o).then(function (y) { ok(sh.sure(q, y)); });
      };
    });
  };
  /* 訂正應用題：算式、答案、單位，哪裡不對就重寫哪裡，都在同一張板子上。第一次只提示，第二次才給看算式。
     已經對的先印好，只留錯的那幾格。算式算對、只是答案抄錯（res.copy）：只重抄答案 */
  function fixWord(q, res, o) {
    var it = q.it, X = !res.x.ok, C = !!res.copy, bad = [], tries = 0, blur = 0, pn = S.panel({ cls: 'fixer word' + (o.cls ? ' ' + o.cls : '') }); res.boxes.forEach(function (x, n) { if (x.v !== 'ok') bad.push(n); }); var uo = bad.length > 0 && bad.every(function (n) { return it.boxes[n].isUnit; }), U = !X && uo || C; /* U：不用再算一次（只有單位不對、只是抄錯） */ q.badBox = bad.length ? bad[0] : -1; q.fixWork = null; q.fixInks = null;
    function hook(k) { return o[k] ? o[k].apply(null, [].slice.call(arguments, 1)) : null; } hook('stage', pn);
    function row() { // 答：＿＿ 公升
      if (!bad.length) return ''; return '<div class="many"><span class="lab">答：</span>' + it.boxes.map(function (b, n) {
        var no = bad.indexOf(n) >= 0, w = b.unit ? '<span class="lab">' + b.unit + '</span>' : ''; if (!no) return b.isUnit ? '<div class="box big mini han given"><span class="bigKai">' + b.want + '</span></div>' : '<span class="lab gvN">' + b.want + '</span>' + w;
        return '<div class="box big mini ' + b.k + '" data-n="' + n + '">' + (b.isUnit ? '<em class="uTag">單位</em>' : '') + '</div>' + w; }).join('') + '</div>';
    }
    return new Promise(function (ok) {
      function look(msg, again) {
        pn.body.innerHTML = '<h3>' + (o.title || '訂正') + '</h3><p class="why">' + msg + '</p><div class="qx">' + S.prompt(it, 0) + '</div>' + (again && !C ? '<p class="tip big">' + it.ex + '</p>' : X ? '<p class="tip">先想一想：題目問的是什麼？要先算哪一步？</p>' : '') + '<div class="btns"><button type="button" class="yes">' + (C ? '重抄一次' : again ? '看懂了，蓋起來自己寫' : X && !bad.length ? '把算式補上去' : U ? '把單位寫對' : X && uo ? '寫算式，補單位' : '再算一次') + '</button></div>';
        pn.body.querySelector('.yes').onclick = write; hook('onStep', 'look', pn.body, null);
      }
      function write() {
        pn.body.innerHTML = '<h3>' + (X ? '寫算式' + (uo ? '，補上單位' : bad.length ? '，再寫答案' : '') : C ? '看著算式，把答案抄對' : U ? '把單位寫對' : '再算一次') + '</h3><div class="zTop multi">' + (C ? '<div class="pr txt cpEx">' + it.expr.show.replace(/＝\s*([\d.]+)\s*$/, '＝ <b>$1</b>') + '</div>' : S.prompt(it, 0)) + (U ? '' : '<div class="work' + (X ? ' expr' : '') + '"><em>' + (X ? '算式' : '計算區') + '</em></div>') + row() + '</div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">全部擦掉</button><button type="button" class="yes">寫好了</button></div>';
        var m = pn.body.querySelector('.msg'), ps = {}, w = U ? null : Pad.make(pn.body.querySelector('.work'), { work: true, expr: X ? it.expr : null, lw: 3.4, label: X ? '算式' : '計算區', onStroke: st }), done = false; function st() { FX.snd('write'); m.textContent = ''; hook('onStroke'); }
        bad.forEach(function (n) { var b = it.boxes[n]; ps[n] = Pad.make(pn.body.querySelector('[data-n="' + n + '"]'), { want: b.want, k: b.k, also: b.also, big: true, label: b.isUnit ? '單位' : '答案', onStroke: st }); }); hook('onStep', 'again', pn.body);
        pn.body.querySelector('.clr').onclick = function () { if (w) w.clear(); bad.forEach(function (n) { ps[n].clear(); }); };
        pn.body.querySelector('.yes').onclick = function () {
          if (done) return; if (X && w.empty()) { m.textContent = '算式還沒寫喔。'; return; } if (bad.some(function (n) { return ps[n].empty(); })) { m.textContent = uo ? '單位還沒寫喔。' : bad.length > 1 ? '答案和單位都要寫喔。' : '答案還沒寫喔。'; return; }
          var x = X ? HW.checkExpr(w.strokes(), it.expr) : null; if (x && x.v === 'unsure' && !blur++) { FX.snd('huh'); FX.shake(w.el, 6); w.clear(); m.textContent = '算式看不清楚。寫大一點、一個一個分開，再寫一次。'; return; }
          tries++; var rs = it.boxes.map(function (b, n) { return ps[n] ? ps[n].check(b.want, { also: b.also }) : { v: 'ok' }; }), no = bad.filter(function (n) { var r = rs[n]; return !(r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries >= 2); }), xo = !x || x.v === 'ok' || x.v === 'unsure' && x.like > -0.15;
          if (xo && !no.length) { done = true; var inks = {}; bad.forEach(function (n) { ps[n].lock(true); ps[n].setInk('#2563c9'); inks[n] = ps[n].save(); }); if (w) { w.lock(true); w.setInk('#2563c9'); } q.fixWork = X ? w.save() : null; q.fixInks = bad.length ? inks : null; m.textContent = '寫對了！'; var ink = bad.length ? inks[bad[0]] : q.fixWork, box = bad.length ? ps[bad[0]].el : w.el;
            Promise.resolve(o.win ? o.win(box, ink, pn) : new Promise(function (r) { FX.snd('up'); var c = FX.at(box); FX.burst(c[0], c[1], { n: 14 }); setTimeout(r, 620); })).then(function () { pn.close(); ok({ tries: tries, ink: ink, inks: q.fixInks, work: q.fixWork }); }); return; }
          FX.snd('bad'); hook('onMiss', no.length ? rs[no[0]] : x); var ansNo = no.some(function (n) { return !it.boxes[n].isUnit; }), t = ansNo && !C && it.dg && it.dg([+(rs[0].as || NaN)]), half = !xo && it.expr.part && it.expr.part.length && HW.checkExpr(w.strokes(), { wants: it.expr.part, ans: NaN }).v === 'ok';
          var why = !xo ? (ansNo ? '' : bad.length ? '答案對了。' : '') + (half ? '這一步列對了！還有一步，也要寫出來。' : x.v === 'none' ? '沒有看到算式，要有數字，也要有 ＋ － × ÷。' : x.as && (x.at || !/\./.test(it.expr.show)) ? '你列的是 <b>' + P.pretty(x.as) + '</b>。這樣算出來的，是題目問的「' + (it.unit ? '幾' + it.unit : '答案') + '」嗎？' : '算式不太對，再對對看題目。') : C ? '算式算出來是 <b>' + it.boxes[0].want + '</b>，看著它再抄一次。' : ansNo ? '算式' + (X ? '對了' : '沒問題') + '，是算的時候算錯了。' : '單位再看一次：題目問的是「幾' + it.unit + '」。'; look(why + (t ? '<br>' + t : ''), !half && (tries >= 2 || !xo));
        };
      }
      var why = P.why(it, res), t = res.v === 'wrong' && !C && it.dg && it.dg([+(res.boxes[0].as || NaN)]); look(why + (t ? '<br>' + t : ''));
    });
  }
  /* 訂正一題。國字、注音：看哪裡不對＋筆順 → 蓋起來再寫；數學：看提示 → 再算；選擇題：看解說 → 再寫號碼 */
  S.fix = function (q, res, o) {
    o = o || {}; res = res || q.res; q.fixWork = null; if (q.it.expr && res.x) return fixWord(q, res, o); var it = q.it, i = Math.max(0, res.boxes.findIndex(function (b) { return b.v !== 'ok'; })), b = it.boxes[i], tries = 0, pn = S.panel({ cls: 'fixer' + (o.cls ? ' ' + o.cls : '') }); q.badBox = i; function hook(k) { return o[k] ? o[k].apply(null, [].slice.call(arguments, 1)) : null; } hook('stage', pn); var ink0 = q.pads[i] ? q.pads[i].save() : '', write = b.k === 'han' || b.k === 'zy';
    if (res.v === 'part' && res.ring) i = 0;
    var bad = []; res.boxes.forEach(function (x, n) { if (x.v !== 'ok') bad.push(n); }); if (!bad.length) bad = [i]; var multi = bad.length > 1, word = it.boxes.every(function (x) { return x.k === 'han'; }) && it.boxes.length > 1; // 錯好幾格：每一格都重寫
    return new Promise(function (ok) {
      function finish(ink, inks) { q.fixInks = inks || null; if (o.win) { Promise.resolve(o.win(pn.body.querySelector('.box.big:not(.given)'), ink, pn)).then(function () { pn.close(); ok({ tries: tries, ink: ink, inks: inks }); }); return; } FX.snd('up'); var c = FX.at(pn.body.querySelector('.box.big') || pn.body); FX.burst(c[0], c[1], { n: 14 }); setTimeout(function () { pn.close(); ok({ tries: tries, ink: ink, inks: inks }); }, 620); }
      function look(msg, r) {
        var h = '<h3>' + (o.title || '訂正') + '</h3><p class="why">' + msg + '</p>'; if (it.type === 'fill') h += '<div class="qx">' + S.prompt(it, i) + '</div>'; if (word) h += '<p class="bigWord">' + it.boxes.map(function (x, n) { return '<b' + (bad.indexOf(n) >= 0 ? ' class="hot2"' : '') + '>' + x.want + '</b>'; }).join('') + '</p>';
        if (write) h += '<div class="cmp">' + (ink0 ? '<figure><div class="cb">' + strokesHTML(ink0, r, 150) + '</div><figcaption>你寫的</figcaption></figure>' : '') + '<figure><button type="button" class="cb std" aria-label="再看一次筆順"></button><figcaption>' + (b.k === 'han' ? '看筆順（點一下重播）' : '正確的') + '</figcaption></figure></div>' + (b.k === 'han' && it.ex && msg.indexOf(it.ex) < 0 ? '<p class="tip">' + it.ex + '</p>' : '') + '<div class="btns"><button type="button" class="yes">看懂了，蓋起來自己寫</button></div>';
        else h += '<div class="qx">' + S.prompt(it, i) + '</div><div class="btns"><button type="button" class="yes">' + (b.k === 'num' ? '再算一次' : '再寫一次') + '</button></div>';
        pn.body.innerHTML = h; var std = pn.body.querySelector('.std');
        if (std && b.k === 'han') { var play = function () { P.strokeOrder(std, b.want, { size: 150, hi: r && r.miss }); }; play(); std.onclick = play; } else if (std) std.innerHTML = '<span class="bigKai zyBig">' + P.zyHTML(b.want) + '</span>';
        pn.body.querySelector('.yes').onclick = again; hook('onStep', 'look', pn.body, r);
      }
      function again() {
        if (multi) return againAll();
        pn.body.innerHTML = '<h3>' + (write ? '蓋起來了，自己寫一次' : b.k === 'num' ? '再算一次' : '把正確的號碼寫上去') + '</h3><div class="zTop">' + S.prompt(it, i) + (b.k === 'num' ? '<div class="work"><em>計算區</em></div>' : '') + '<div class="box big ' + b.k + '"></div></div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>';
        var m = pn.body.querySelector('.msg'), w = pn.body.querySelector('.work'); if (w) Pad.make(w, { work: true, lw: 3, label: '計算區' }); var pad = Pad.make(pn.body.querySelector('.box.big'), { want: b.want, k: b.k, also: b.also, big: true, label: '訂正的格子', onStroke: function () { FX.snd('write'); m.textContent = ''; hook('onStroke'); } }); hook('onStep', 'again', pn.body);
        pn.body.querySelector('.clr').onclick = function () { pad.clear(); };
        pn.body.querySelector('.yes').onclick = function () {
          if (pad.locked) return; if (pad.empty()) { m.textContent = '先寫在格子裡喔。'; return; } var r = pad.check(b.want, { also: b.also }); tries++;
          if (r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries >= 2) { pad.lock(true); pad.setInk('#2563c9'); m.textContent = '寫對了！'; finish(pad.save()); return; }
          FX.snd('bad'); ink0 = pad.save(); if (b.k === 'han') P.diff(pad, b.want, r); hook('onMiss', r); var why = P.why(it, { v: 'wrong', boxes: it.boxes.map(function (x, n) { return n === i ? r : { v: 'ok' }; }) });
          if (b.k === 'num' && it.dg) { var t = it.dg([+(r.as || NaN)]); if (t) why += '<br>' + t; }
          look(tries >= 2 && !write ? why + '<br>' + it.ex : why, r);
        };
      }
      /* 好幾格一起重寫 */
      function againAll() {
        pn.body.innerHTML = '<h3>' + (word ? '蓋起來了，把空格寫完' : '再寫一次') + '</h3><div class="zTop multi">' + S.prompt(it, i) + (it.type === 'num' ? '<div class="work"><em>計算區</em></div>' : '') + '<div class="many">' + it.boxes.map(function (x, n) { if (bad.indexOf(n) < 0) return word ? '<div class="box big mini han given"><span class="bigKai">' + x.want + '</span></div>' : ''; return (x.pre ? '<span class="lab">' + x.pre + '</span>' : '') + '<div class="box big mini ' + x.k + '" data-n="' + n + '"></div>' + (x.unit ? '<span class="lab">' + x.unit + '</span>' : ''); }).join('') + '</div></div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">全部擦掉</button><button type="button" class="yes">寫好了</button></div>';
        var m = pn.body.querySelector('.msg'), w = pn.body.querySelector('.work'), ps = {}; if (w) Pad.make(w, { work: true, lw: 3, label: '計算區' });
        Array.prototype.forEach.call(pn.body.querySelectorAll('.box.mini[data-n]'), function (e) { var n = +e.getAttribute('data-n'), x = it.boxes[n]; ps[n] = Pad.make(e, { want: x.want, k: x.k, also: x.also, big: true, label: '訂正的格子', onStroke: function () { FX.snd('write'); m.textContent = ''; hook('onStroke'); } }); }); hook('onStep', 'again', pn.body);
        pn.body.querySelector('.clr').onclick = function () { bad.forEach(function (n) { ps[n].clear(); }); };
        pn.body.querySelector('.yes').onclick = function () {
          if (bad.some(function (n) { return ps[n].empty(); })) { m.textContent = '每一格都要寫喔。'; return; } tries++; var rs = it.boxes.map(function (x, n) { return ps[n] ? ps[n].check(x.want, { also: x.also }) : { v: 'ok' }; });
          var no = bad.filter(function (n) { var r = rs[n]; return !(r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries >= 2); });
          if (!no.length) { var inks = {}; bad.forEach(function (n) { ps[n].lock(true); ps[n].setInk('#2563c9'); inks[n] = ps[n].save(); }); m.textContent = '寫對了！'; finish(inks[bad[0]], inks); return; }
          FX.snd('bad'); hook('onMiss', rs[no[0]]); ink0 = ps[no[0]].save(); b = it.boxes[no[0]]; write = b.k === 'han' || b.k === 'zy'; var why = P.why(it, { v: 'wrong', boxes: rs });
          if (b.k === 'num' && it.dg) { var t = it.dg(it.boxes.filter(function (x) { return x.k === 'num'; }).map(function (x, n) { return +(rs[n] && rs[n].as || (rs[n] && rs[n].v === 'ok' ? x.want : NaN)); })); if (t) why += '<br>' + t; }
          look(tries >= 2 && !write ? why + '<br>' + it.ex : why, rs[no[0]]);
        };
      }
      var why = P.why(it, res); if (res.v === 'part' && res.ring) why = '字寫對了，可是圈錯地方了：錯的字是「<b>' + it.wrong + '</b>」。'; if (it.type === 'num' && it.dg) { var v = res.boxes.map(function (x) { return +(x.as || NaN); }), t = it.dg(v); if (t) why += '<br>' + t; } if (it.type === 'sel' || it.type === 'tian' || it.type === 'gai') why += '<br>' + it.ex;
      look(why, res.boxes[i]);
    });
  };
  /* 考卷自己的紀錄：成績、筆跡。ink[卡片 id]＝[[日期, 筆跡], …]（最多留第一次和最近兩次） */
  S.store = {
    KEY: 'paperV1', d: null, load: function () { if (this.d) return this.d; var x = null; try { x = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) {} if (!x || x.v !== 1) x = { v: 1, hist: [], ink: {} }; x.hist = x.hist || []; x.ink = x.ink || {}; return (this.d = x); },
    save: function () { var n = 0, l; while (n++ < 30) { try { localStorage.setItem(this.KEY, JSON.stringify(this.d)); return true; } catch (e) { l = (this.d || {}).papers || {}; l = Object.keys(l).filter(function (k) { return l[k]; })[0]; if (!l) return false; this.drop(l); } } return false; }, // 裝不下就先丟最舊的一張考卷
    sheet: function (k) { var p = this.load().papers; return k && p && p[k] || null; },
    drop: function (k) { var d = this.load(); if (d.papers) delete d.papers[k]; d.hist.forEach(function (h) { if (h.pk === k) delete h.pk; }); },
    put: function (k, v) { var d = this.load(); (d.papers = d.papers || {})[k] = v; return this.save(); },
    addInk: function (id, day, ink) { if (!ink) return; var d = this.load(), l = d.ink[id] = d.ink[id] || []; if (l.length && l[l.length - 1][0] === day) l.pop(); l.push([day, ink]); while (l.length > 3) l.splice(1, 1); }
  };
  root.Sheet = S;
})(window);
