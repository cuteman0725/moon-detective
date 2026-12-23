/* =====================================================================
   老師也會看錯（外掛）：同一格一直被說不對的時候，孩子可以說「我寫對了啦！」。樣子在 trust.css，class 都是 tr 開頭加大寫。
     什麼時候出現   在大格子（訂正、直式、再寫一次、教徒弟）重寫：國字、注音第 3 次還是不對，數字第 2 次還是不對，格子下面就有一顆小按鈕（一動筆就收起來）
                    「重寫」才算一次；寫到一半停下來、接著寫，不算
     再寫一次  不按數字、不和正確的並排（以前畫面上看得到答案，照著按就過了）：請他在旁邊的小格子再寫一次一樣的
                    讀出來是對的 → 老師道歉、算他對；讀出來還是錯的 → 「兩次都看到 7」，照原本的訂正走；
                    真的看不清楚兩次 → 先相信他、記一筆，爸媽在小卡上看筆跡決定；亂塗的不放行。國字第 5 次以後多一個「先這樣，明天再寫」
     提示先收起來   數字第 2 次還不對的時候，題目下面的提示常常就有答案：先收成「看提示」，想看再按
     記住他的寫法   只有老師「看不清楚」（不是看成別的字）的國字、注音，才把他的寫法記起來，下次長得像這樣就看得懂
   原本批改的分數不會變，那張卡也還是記成不熟，明天會再考一次。
   存在 paperV1 的 trust：{ 字: 筆跡 }（最多 24 個）
   trustLog：[{ d 哪天, w 答案, a 第一次寫的, b 再寫一次的, k num|han|zy, v 爸媽說 1 寫對了、2 再陪他算 }]（最多 12 筆，tonight.js 的小卡列出來）
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, S = Sheet, $ = G.$, el = G.el, D = G.store.trust = G.store.trust || {}, H = {}, chk = Pad.prototype.check, clr = Pad.prototype.clear, mk = Pad.make;
  function key(w) { return String(Array.isArray(w) ? w[0] : w); }
  function isNum(w) { return /^[\d.]+$/.test(w); }
  function big(p) { return !!p.o.want && !p.o.work && !p.o.free && (p.o.big || p.el.classList.contains('red')) && p.cv.isConnected && !p.el.closest('.paper'); } // 考卷上的小格子不算
  function due(w) { return H[w] && H[w].n >= (isNum(w) ? 2 : 3); }

  Pad.prototype.check = function (want, opt) {
    var r = chk.call(this, want, opt), w = key(want), me = this, h, t; if (r.sure) r.poor = true; /* 很確定少了一筆：考卷上直接算錯 */
    if (r.v === 'blank') return r; if (this.trWant === w) return { v: 'ok', as: w, miss: [], extra: [], self: true };
    if (r.v === 'ok') { delete H[w]; return r; } if (D[w] && r.v !== 'other' && same(this.strokes(), Pad.unpack(D[w]))) return { v: 'ok', as: w, miss: [], extra: [], self: true };
    if (!big(this) || !full(this, w)) return r; h = H[w] = H[w] || { n: 0, ink: '-' }; t = this.save(true); if (t.indexOf(h.ink) !== 0) h.n++; h.ink = t; h.r = r; /* 接著剛剛的寫，不算新的一次 */
    if (due(w)) { if (isNum(w)) setTimeout(function () { tuck(me, w, r); }, 0); setTimeout(function () { offer(me, w); }, 760); } return r;
  };
  Pad.prototype.clear = function () { this.trWant = ''; return clr.apply(this, arguments); };
  Pad.make = function (e, o) { var p = mk.apply(this, arguments); if (o && o.want) setTimeout(function () { var w = key(o.want); if (due(w)) offer(p, w); }, 60); return p; };
  function full(p, w) { var l = !isNum(w) && HW.strokesOf && w.length === 1 && HW.strokesOf(w); return !l || p.count() >= l.length * 0.6; } // 還沒寫完，不算一次
  function same(a, b) { var x = HW.prepare(a), y = HW.prepare(b); return a.length === b.length && HW.dot(x.f, y.f) > 0.94 && HW.pair(x.p, y.p).cost < 0.32; }

  /* 格子下面本來就有一排按鈕（擦掉、寫好了）：放在那一排的最後面；沒有的才貼在格子下緣 */
  function bar(p) { var a = p.el.closest('.vtAsk'), y = p.el.closest('.pn'), l = a ? $('.btns', a) : y && G.$$('.btns', y).filter(function (x) { return x.getClientRects().length; }).pop(); return l || null; }
  function btn(p) { var l = bar(p); return $('.trB', p.el) || l && $('.trB', l); }
  function offer(p, w) {
    if (!big(p) || p.locked || !due(w) || btn(p)) return; var b = el('<button type="button" class="trB">我寫對了啦！</button>'); var ln = bar(p), k = ln ? '' : 'translateX(-50%) '; if (ln) { b.classList.add('trI'); ln.appendChild(b); } else p.el.appendChild(b); F.snd('pop');
    G.anim(b, [{ transform: k + 'scale(.3)' }, { transform: k + 'scale(1.12)' }, { transform: k + 'scale(1)' }], { duration: 220 }); b.onclick = function (e) { e.stopPropagation(); open(p, w); }; p.cv.addEventListener('pointerdown', function () { b.remove(); }, { once: true }); /* 決定再寫一次：收起來，不要擋到筆 */
  }
  function cap(mood) { return '<div class="face trF">' + G.capSvg({ mood: mood, still: true }) + '</div>'; }
  /* 提示裡常常就有答案（3×4＝12，寫 2）。先收起來，要看再按 */
  function msgOf(p) { var y = p.el.closest('.pn'); return y && !y.closest('.trP') ? $('.vtBox .msg', y) || $('.msg', y) : null; }
  function tuck(p, w, r) {
    var m = msgOf(p), h, b; if (!m || $('.trH', m)) return; h = m.innerHTML; if (!/＝|=/.test(h) && !new RegExp('(^|[^\\d.])' + w.replace('.', '\\.') + '([^\\d.]|$)').test(m.textContent)) return;
    m.innerHTML = (r.v === 'other' && r.as ? '我看到的是 ' + r.as + '。' : '看不太清楚。') + '<button type="button" class="trH">看提示</button>'; b = $('.trH', m); b.onclick = function () { F.snd('page'); m.innerHTML = h; var t = btn(p); if (t) t.remove(); }; m.trHint = h;
  }
  var SORRY = ['對不起！我的眼鏡戴反了！', '哎呀，剛剛有蒼蠅停在眼鏡上！', '真的耶！老師請你吃空氣糖！', '是我看錯，我自己罰站！'];
  function open(p, w) {
    var h = H[w]; if (!h || $('.trP')) return; if (!p.empty() && !p.locked) h.ink = p.save(true); var num = isNum(w), zy = !num && /[ㄅ-ㄩ]/.test(w), k = num ? 'num' : zy ? 'zy' : 'han', pn = S.panel({ cls: 'trP', close: true }), as = h.r && h.r.v === 'other' && h.r.as !== w ? h.r.as : '', fog = 0, over = false, B = pn.body, q; F.snd('huh');
    B.innerHTML = cap('wow') + '<h3>咦，老師看錯了嗎？</h3><p class="msg" aria-live="polite">' + (as ? '我剛剛看到「' + as + '」。' : '我剛剛看不太懂。') + '<br>再寫一次一樣的給我看！</p><div class="cmp"><figure><div class="cb">' + Pad.svg(h.ink, { size: 150, width: 5 }) + '</div><figcaption>剛剛寫的</figcaption></figure><figure><div class="box ' + k + ' trW"></div><figcaption>再寫一次</figcaption></figure></div><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>' + (!num && h.n >= 5 ? '<p><button type="button" class="trS">先這樣，明天再寫</button></p>' : '');
    var M = $('.msg', B), s = $('.trS', B), yes = $('.yes', B), clr1 = $('.clr', B); if (s) s.onclick = function () { take(p, w, pn); };
    q = mk($('.trW', B), { want: w, k: k, free: true, idle: 700, label: '再寫一次的格子', onStroke: function () { F.snd('write'); } }); clr1.onclick = function () { if (!over) { q.clear(); F.snd('page'); } };
    function ball(r) { return num ? q.strokes().some(P.zig) || P.blot(q.strokes(), w, r.as) : P.mess(r, q); } // 亂塗：不放行
    function tell(t) { M.innerHTML = t; F.snd('huh'); F.shake($('.trW', B), 5); }
    yes.onclick = function () {
      if (over) return pn.close(); var r; if (q.empty()) return tell('在右邊的格子，<br>再寫一次一樣的。'); r = chk.call(q, w, { also: p.o.also }); if (r.sure || r.v === 'almost') r.v = 'unsure'; if (num && as && r.v === 'unsure' && HW.readNumber(q.strokes()).t === as) { r.v = 'other'; r.as = as; } /* 兩次都讀到 7：說看到 7，不要說看不清楚 */
      if (r.v === 'ok') { over = true; if (h.r && h.r.v !== 'other' && !h.r.far && !h.r.part && !h.r.sure && !num) keep(w, h.ink); return sorry(p, w, pn, q.save(true)); }
      if (r.v === 'other' && !ball(r) && r.as) { // 讀得出來，可是不是答案
        over = true; q.lock(true); clr1.remove(); yes.textContent = num ? '一起算算看' : '一起看清楚'; M.innerHTML = (as && r.as === as ? '兩次都看到「' + as + '」。' : '這次看到「' + r.as + '」。') + '<br>' + (num ? '那我們一起算算看。' : '那我們一起看清楚。'); F.snd('boing'); $('.trF', B).innerHTML = G.capSvg({ mood: 'happy', still: true }); h.n = 0; var m = msgOf(p), t = btn(p); if (t) t.remove(); if (m && m.trHint) m.innerHTML = m.trHint; return;
      }
      if (ball(r)) { tell('這是一團線耶……<br>一筆一筆寫給我看。'); q.later(700, function () { return !over; }); return; }
      if (!num && (r.miss && r.miss.length && !r.poor || r.part)) { tell('好像還沒寫完？<br>每一筆都要在喔。'); return; }
      if (++fog < 2) { tell('還是看不清楚。<br>寫大一點、慢一點，再一次！'); q.later(900, function () { return !over; }); return; }
      over = true; var L = G.store.trustLog = G.store.trustLog || []; L.push({ d: G.today, w: w, a: h.ink, b: q.save(), k: k, v: 0 }); if (L.length > 12) L.shift(); G.save(); sorry(p, w, pn, '', '好，老師先相信你！');
    };
  }
  function keep(w, ink) { D[w] = Pad.pack(Pad.unpack(ink)); var l = Object.keys(D); if (l.length > 24) delete D[l[0]]; G.save(); }
  function sorry(p, w, pn, ink, t) { var n = G.store.trustN = (G.store.trustN || 0) + 1; F.snd('up'); F.text(innerWidth / 2, innerHeight * 0.3, t || SORRY[n % 4], { size: 30, color: '#2ba35a', ms: 1900 }); if (ink) H[w].ink = ink; take(p, w, pn); }
  function take(p, w, pn) { // 算他對：把剛剛寫的放回格子裡，替他按「寫好了」
    var ink = H[w].ink, b = btn(p); pn.close(); delete H[w]; if (!p.cv.isConnected) return; if (b) b.remove(); p.load(ink); p.el.classList.add('has'); p.trWant = w;
    setTimeout(function () { var y; if (!p.cv.isConnected || p.locked) return; if (p.o.onIdle) p.o.onIdle(p); if (p.locked || !p.cv.isConnected) return; y = p.el.closest('.pn'); y = y && G.$$('.btns .yes', y).pop(); if (y) y.click(); }, F.calm ? 60 : 420);
  }
  /* 爸媽在小卡上決定：1 他寫對了 → 國字、注音記住他的寫法；2 再陪他算 → 不記他的寫法（考卷上寫錯的那一題，本來就會再考） */
  function judge(r, v) { if (!r) return; r.v = v; r.vd = G.today; if (v === 1 && r.k !== 'num' && r.a) keep(r.w, r.a); G.save(); }
  window.Trust = { H: H, D: D, judge: judge };
})();
