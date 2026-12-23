/* =====================================================================
   老師也會看錯（外掛）：同一格一直被說不對的時候，孩子可以說「我寫對了啦！」。樣子在 trust.css，class 都是 tr 開頭加大寫。
     什麼時候出現   在大格子（訂正、直式、再寫一次、教徒弟）重寫：國字、注音第 3 次還是不對，數字第 2 次還是不對，格子下面就有一顆小按鈕（一動筆就收起來）
                    「重寫」才算一次；寫到一半停下來、接著寫，不算
     國字、注音     你寫的 ↔ 正確的，自己比一比。「一樣」→ 老師道歉、算他對；「不一樣」→ 再寫。第 5 次以後多一個「先這樣，明天再寫」，不會卡在同一格出不去
     數字           不能把答案給他看：請他按出「你寫的是多少」。按出來是對的 → 老師道歉、算他對；不是 → 再算一次
     記住他的寫法   只有老師「看不清楚」（不是看成別的字）的國字、注音，才把他的寫法記起來，下次長得像這樣就看得懂
   原本批改的分數不會變，那張卡也還是記成不熟，明天會再考一次。
   存在 paperV1 的 trust：{ 字: 筆跡 }（最多 24 個）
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
    if (due(w)) setTimeout(function () { offer(me, w); }, 760); return r;
  };
  Pad.prototype.clear = function () { this.trWant = ''; return clr.apply(this, arguments); };
  Pad.make = function (e, o) { var p = mk.apply(this, arguments); if (o && o.want) setTimeout(function () { var w = key(o.want); if (due(w)) offer(p, w); }, 60); return p; };
  function full(p, w) { var l = !isNum(w) && HW.strokesOf && w.length === 1 && HW.strokesOf(w); return !l || p.count() >= l.length * 0.6; } // 還沒寫完，不算一次
  function same(a, b) { var x = HW.prepare(a), y = HW.prepare(b); return a.length === b.length && HW.dot(x.f, y.f) > 0.94 && HW.pair(x.p, y.p).cost < 0.32; }

  function offer(p, w) {
    if (!big(p) || p.locked || !due(w) || $('.trB', p.el)) return; var b = el('<button type="button" class="trB">我寫對了啦！</button>'); p.el.appendChild(b); F.snd('pop');
    G.anim(b, [{ transform: 'translateX(-50%) scale(.3)' }, { transform: 'translateX(-50%) scale(1.12)' }, { transform: 'translateX(-50%)' }], { duration: 220 }); b.onclick = function (e) { e.stopPropagation(); open(p, w); }; p.cv.addEventListener('pointerdown', function () { b.remove(); }, { once: true }); /* 決定再寫一次：收起來，不要擋到筆 */
  }
  function cap(mood) { return '<div class="face trF">' + G.capSvg({ mood: mood, still: true }) + '</div>'; }
  function open(p, w) {
    var h = H[w]; if (!h || $('.trP')) return; if (!p.empty() && !p.locked) h.ink = p.save(true); var num = isNum(w), zy = !num && /[ㄅ-ㄩ]/.test(w), pn = S.panel({ cls: 'trP', close: true }), as = h.r && h.r.v === 'other' && h.r.as !== w ? h.r.as : '', t = '', B = pn.body;
    var mine = '<figure><div class="cb">' + Pad.svg(h.ink, { size: 150, width: 5 }) + '</div><figcaption>你寫的</figcaption></figure>'; F.snd('huh');
    if (num) {
      B.innerHTML = cap('wow') + '<h3>咦，老師看錯了嗎？</h3><div class="cmp">' + mine + '<figure><div class="cb trN"></div><figcaption>按出你寫的數字</figcaption></figure></div><div class="trK">' + '1234567890.'.split('').map(function (c) { return '<button type="button">' + c + '</button>'; }).join('') + '</div><p class="msg" aria-live="polite">' + (as ? '老師看成 ' + as + ' 了。' : '老師看不太懂。') + '</p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">好了</button></div>';
      G.$$('.trK button', B).forEach(function (b) { b.onclick = function () { if (t.length < 7) t += b.textContent; show(); F.snd('tick'); }; }); $('.clr', B).onclick = function () { t = ''; show(); };
      $('.yes', B).onclick = function () { if (!t) { $('.msg', B).textContent = '先按出你寫的數字。'; return; } if (t === w) return sorry(p, w, pn); $('.msg', B).textContent = t + ' 不是這一題的答案，再算一次！'; F.snd('bad'); setTimeout(pn.close, F.calm ? 500 : 1300); }; return;
    }
    B.innerHTML = cap('wow') + '<h3>咦，老師看錯了嗎？</h3><p class="msg">' + (as ? '老師看成「' + as + '」了。' : h.r && h.r.miss && h.r.miss.length ? '老師覺得少了 ' + h.r.miss.length + ' 筆（紅色的）。' : '老師看不太懂。') + '自己比一比：</p><div class="cmp">' + mine + '<figure><div class="cb std"></div><figcaption>正確的</figcaption></figure></div><div class="btns same"><button type="button" class="no">不一樣，我再寫</button><button type="button" class="yes">一樣！</button></div>' + (h.n >= 5 ? '<p><button type="button" class="trS">先這樣，明天再寫</button></p>' : '');
    var std = $('.std', B), s = $('.trS', B); if (zy) std.innerHTML = '<span class="bigKai zyBig">' + P.zyHTML(w) + '</span>'; else P.strokeOrder(std, w, { size: 150, hi: h.r && h.r.miss, speed: 2.6 });
    $('.no', B).onclick = pn.close; if (s) s.onclick = function () { take(p, w, pn); }; $('.yes', B).onclick = function () { if (h.r && h.r.v !== 'other' && !h.r.far && !h.r.part && !h.r.sure) keep(w, h.ink); sorry(p, w, pn); };
    function show() { $('.trN', B).textContent = t; }
  }
  function keep(w, ink) { D[w] = Pad.pack(Pad.unpack(ink)); var l = Object.keys(D); if (l.length > 24) delete D[l[0]]; G.save(); }
  function sorry(p, w, pn) { F.snd('up'); F.text(innerWidth / 2, innerHeight * 0.3, '對不起，是老師看錯了！', { size: 30, color: '#2ba35a', ms: 1500 }); take(p, w, pn); }
  function take(p, w, pn) { // 算他對：把剛剛寫的放回格子裡，替他按「寫好了」
    var ink = H[w].ink, b = $('.trB', p.el); pn.close(); delete H[w]; if (!p.cv.isConnected) return; if (b) b.remove(); p.load(ink); p.el.classList.add('has'); p.trWant = w;
    setTimeout(function () { var y; if (!p.cv.isConnected || p.locked) return; if (p.o.onIdle) p.o.onIdle(p); if (p.locked || !p.cv.isConnected) return; y = p.el.closest('.pn'); y = y && G.$$('.btns .yes', y).pop(); if (y) y.click(); }, F.calm ? 60 : 420);
  }
  window.Trust = { H: H, D: D };
})();
