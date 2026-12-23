/* =====================================================================
   像學校那樣考（安靜考試）
     考卷最上面有一個小開關「像學校那樣考」。打開以後，寫的時候沒有字怪、隊員、星星、弓箭、搗蛋，也沒有人說話；直線不會幫你拉直，直式的格子也沒有格線。
     右上角有一個時鐘，只會往上數「寫了幾分鐘」；沒有倒數，時間到了也不會怎樣。交卷以後大家才一起衝出來，演原來的戲。考卷上會寫「用了幾分鐘」。
     大考卷翻開以前先問要不要安靜考。會記得上次有沒有打開。生字簿、抓錯字、聽寫卷沒有這個開關（那幾種一開始就是怪在陪你寫）。
     大考卷和安靜考的考卷，最上面有「姓名」：自動放上孩子自己寫過的名牌；還沒有名牌就自己寫，不寫也可以。
   怎麼做的：考卷上的花樣一張輪一種，由 daily.js 決定；安靜考的時候就說「沒有輪到誰」。其他的只是用 quiet.css 藏起來，交卷就拿掉。
   存什麼：cur.x.quiet（這一張有沒有打開）、cur.x.sec（寫了幾秒）、cur.x.nm（姓名的筆跡），跟著草稿存；Game.store.quiet 上次有沒有打開；歷史紀錄多了 q（安靜考的）、min（用了幾分鐘）、nm（姓名）
   別的檔案可以用：Quiet.on() 現在是不是安靜考　Quiet.still(sh, h) 舊考卷上寫「用了幾分鐘」
   ===================================================================== */
(function () {
  'use strict';
  if (!window.Game) return; var G = Game, F = FX, D = window.Daily, el = G.el, $ = G.$, $$ = G.$$, Q = window.Quiet = {}, tick = null, skip = false, B = document.body, OFF = { book: 1, gai: 1, listen: 1 };
  Q.on = function () { return !!(G.cur && G.cur.x && G.cur.x.quiet) && G.phase === 'write'; };
  function can(c) { return !OFF[c.kind] && !(c.x && c.x.ex && c.x.ex.m === 'easy'); }
  function put(c) { if (c.x.quiet) { B.setAttribute('data-quiet', '1'); (c.turns = c.turns || {}).paper = ''; } else B.removeAttribute('data-quiet'); }
  function mins(s) { return Math.max(1, Math.round((s || 0) / 60)); }
  var CK = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fff" stroke="#2a1b3d" stroke-width="3"/><path d="M20 6v3M20 31v3M6 20h3M31 20h3" stroke="#2a1b3d" stroke-width="2.4" stroke-linecap="round"/><path class="qzH" d="M20 20V10" stroke="#c9281e" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="2.4" fill="#2a1b3d"/></svg>';

  G.on('write', function (o) {
    var c = o.cur, sh = o.sh; if (!c.x.ex && !o.half && G.store.quiet && can(c)) c.x.quiet = 1; if (!can(c)) delete c.x.quiet; put(c); clock(c);
    if (c.kind === 'big') cover(c, sh); // 封面是 kinds.js 等一下才蓋上去的
  });
  G.hooks.write.unshift(G.hooks.write.pop());
  /* 考卷最上面那一行：姓名、開關（其他外掛都佈置好了才放） */
  G.on('write', function (o) { row(o.cur, o.sh); });
  function row(c, sh) {
    var h = $('.head', sh.el), old = $('.qzTop', sh.el), n = c.kind === 'big' || c.x.quiet, r; if (old) old.remove(); if (!h || !can(c)) return;
    r = el('<div class="qzTop">' + (n ? '<div class="qzNm"><b>姓名</b><span class="qzBx"></span></div>' : '<span></span>') + '<button type="button" class="qzSw" role="switch" aria-checked="' + !!c.x.quiet + '"><i></i>像學校那樣考</button></div>'); h.insertAdjacentElement('afterend', r); if (n) name(c, sh, $('.qzBx', r));
    $('.qzSw', r).onclick = function () { // 換了就把這張考卷重新擺一次，寫好的字都還在
      if (sh.locked) return; F.snd('page'); c.x.quiet = c.x.quiet ? 0 : 1; G.store.quiet = c.x.quiet; if (sh.part && sh.part.length < sh.q.length) { put(c); row(c, sh); G.keep(); return; } G.keep(); var y = scrollY, d = G.store.draft; skip = c.kind === 'big'; G.start(c.s, d); setTimeout(function () { scrollTo(0, y); }, 60); };
  }
  function name(c, sh, b) {
    var t = G.nick && G.nick('cap'), p; if (t && t.i) { b.innerHTML = Pad.svg(t.i, { box: [100, 40], color: '#23262f', width: 2.6 }); fit(b); c.x.nm = t.i; return; }
    p = Pad.make(b, { work: true, lw: 3, label: '姓名（不寫也可以）', onStroke: function () { b.classList.add('has'); F.snd('write'); c.x.nm = p.save(); G.keep(); } }); if (c.x.nm) { p.load(c.x.nm); b.classList.add('has'); }
  }
  function fit(b) { var s = $('svg', b), g, r; if (!s) return; try { r = s.getBBox(); if (r.width > 1 && r.height > 1) s.setAttribute('viewBox', (r.x - 3) + ' ' + (r.y - 3) + ' ' + (r.width + 6) + ' ' + (r.height + 6)); } catch (e) {} s.removeAttribute('width'); s.removeAttribute('height'); s.style.cssText = 'width:100%;height:100%'; }
  /* 右上角的時鐘：只數寫了多久。平板關起來、離開頁面的時候不數 */
  function clock(c) {
    clearInterval(tick); $$('.qzCk').forEach(function (e) { e.remove(); }); var e = el('<span class="qzCk" role="timer" aria-label="寫了幾分鐘">' + CK + '<b></b></span>'), at = 0; $('.bar').appendChild(e); show();
    function show() { var s = c.x.sec || 0; if (Math.floor(s / 60) + 1 !== at) { at = Math.floor(s / 60) + 1; $('b', e).textContent = at === 1 ? '剛開始' : (at - 1) + ' 分'; } $('.qzH', e).setAttribute('transform', 'rotate(' + s * 6 % 360 + ' 20 20)'); }
    tick = setInterval(function () { if (G.cur !== c || G.phase !== 'write') { clearInterval(tick); e.remove(); return; } if (document.hidden || $('.bigcv')) return; c.x.sec = (c.x.sec || 0) + 1; show(); }, 1000);
  }
  /* 大考卷：翻開以前先問一次 */
  function cover(c, sh) {
    var n = 0; (function wait() { var v = $('.bigcv .cvp'), b; if (!v) { if (n++ < 40 && G.cur === c) setTimeout(wait, 25); return; } if ($('.qzAsk', v)) return; if (skip) { skip = false; $('.yes', v).click(); return; } // 換開關重新擺的時候，不用再翻一次封面

      var s = $('.s', v), m = window.Read ? Read.n() : 0; if (m && s) s.innerHTML = s.innerHTML.replace(sh.q.length + ' 題', (sh.q.length + m) + ' 題'); // 短文那幾題也算
      b = el('<button type="button" class="qzSw qzAsk" role="switch" aria-checked="' + !!c.x.quiet + '"><i></i><span>像學校那樣考<small>字怪先躲起來，交卷才出來</small></span></button>'); $('.btns', v).insertAdjacentElement('beforebegin', b);
      b.onclick = function () { c.x.quiet = c.x.quiet ? 0 : 1; G.store.quiet = c.x.quiet; if (!c.x.quiet && c.turns) delete c.turns.paper; put(c); b.setAttribute('aria-checked', !!c.x.quiet); F.snd('write'); G.save(); }; })();
  }
  if (D) ['prank', 'star', 'flip'].forEach(function (k) { var f = D.can[k]; D.can[k] = function () { return !(G.cur && G.cur.x && G.cur.x.quiet) && (!f || f.apply(D, arguments)); }; });
  /* 寫的時候只留鉛筆、橡皮擦、翻紙的聲音；沒有人說話 */
  var snd0 = F.snd, KEEP = { write: 1, page: 1, circle: 1 }; F.snd = function (k) { if (Q.on() && !KEEP[k]) return; return snd0.apply(F, arguments); };
  /* 交卷前的提醒，換成老師會說的話 */
  G.on('hand', function (x) {
    if (!Q.on() || !x.p) return; var b = x.p.body, n = G.sh.blank().length, h = $('h3', b), p = $('p', b), f = $('.face', b); if (f) f.remove(); if (h && n) h.textContent = '還有 ' + n + ' 題沒寫'; if (p && n) p.textContent = '要不要再檢查一次？'; h = $('.yes', b); if (h) h.textContent = '交卷'; x.p.el.classList.add('qzPn');
  });
  G.hooks.hand.unshift(G.hooks.hand.pop());
  /* 交卷：憋了很久的大家一起衝出來 */
  G.on('grade', function (x) {
    clearInterval(tick); $$('.qzCk').forEach(function (e) { e.remove(); }); var c = G.cur; if (!c || !c.x || !c.x.quiet || !B.hasAttribute('data-quiet')) return; B.removeAttribute('data-quiet'); if (F.calm) return; B.classList.add('qzOut'); setTimeout(function () { B.classList.remove('qzOut'); }, 1100); F.snd('wake');
    var e = el('<div class="qzGo">憋好久了，衝啊！</div>'); B.appendChild(e); setTimeout(function () { e.remove(); }, 1100);
  });
  G.hooks.grade.unshift(G.hooks.grade.pop());
  if (window.Folder) { var pk0 = Folder.pack; Folder.pack = function (sh) { var d = pk0(sh), c = G.cur, h = G.store.hist[G.store.hist.length - 1]; if (c && c.x && h && sh === G.sh) { if (c.x.quiet) { h.q = 1; h.min = mins(c.x.sec); Q.still(sh, h); } if (c.x.nm && (c.kind === 'big' || c.x.quiet)) h.nm = c.x.nm; } return d; }; }
  Q.still = function (sh, h) {
    var hd = $('.head', sh.el); if (!hd) return; if (h.q && !$('.qzMin', sh.el)) hd.insertAdjacentHTML('beforeend', '<span class="qzMin">用了 ' + h.min + ' 分鐘</span>');
    if (h.nm && !$('.qzTop', sh.el)) { hd.insertAdjacentHTML('afterend', '<div class="qzTop"><div class="qzNm"><b>姓名</b><span class="qzBx">' + Pad.svg(h.nm, { box: [100, 40], color: '#23262f', width: 2.6 }) + '</span></div></div>'); fit($('.qzBx', sh.el)); }
  };
  G.on('home', function () { skip = false; B.removeAttribute('data-quiet'); clearInterval(tick); $$('.qzCk').forEach(function (e) { e.remove(); }); });
})();
