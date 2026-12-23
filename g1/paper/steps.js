/* =====================================================================
   寫考卷的時候「看得到要做什麼」（G1Step）。樣子在 steps.css（class 都是 st 加大寫開頭）。
     tab(dr, q)       這一格是哪一大題（一、寫國字……），夾在考卷左上角的牌子，寫的時候一直都在
     over(…)          整張考卷：打開先看 1.5 秒（每一格坐著一隻小字怪）→ 拉近到第一格；寫完一格拉遠，那一隻被擠到旁邊 → 再拉近到下一格。
                      點一下馬上跳過。小字怪只是被擠到旁邊，和寫得對不對沒有關係；交卷才打
     hide(…)          描完以後：淡淡的字說「換你了，我躲起來！」再閃走；孩子剛描的那一次縮小留在旁邊（有一點霧，知道還在，但是不能照著抄）
     fist(…)          數字擂台的「出拳！」大按鈕：寫好了自己按；忘了按，等 2 秒開始慢慢握緊，第 5 秒自己打；還在寫就重新來
     格子大小搬到 hand.js 了（小格子的樣子 .stZ1 還在 steps.css）。
   ===================================================================== */
(function (root) {
  'use strict';
  var P = {}, F = root.FX, D = document;
  var T = { hit: '出(ㄔㄨ)拳(ㄑㄩㄢˊ)！', hide: '換(ㄏㄨㄢˋ)你(ㄋㄧˇ)了(˙ㄌㄜ)，我(ㄨㄛˇ)躲(ㄉㄨㄛˇ)起(ㄑㄧˇ)來(ㄌㄞˊ)！' };
  P.T = T;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }

  P.tab = function (dr, q) { return '<div class="stTab' + (dr.kd === 'su' ? ' stSu' : '') + '">' + root.G1.zy(root.G1Kind.sec(dr, q)) + '</div>'; };

  /* ---------- 整張考卷，拉近、拉遠 ---------- */
  /* at：剛剛寫好第幾格（-1＝剛打開）；html 整張考卷；foe(i) 第 i 格的小字怪；fit(元素) 縮到剛好一頁 */
  P.over = async function (w, o) {
    var b = el('<div class="intro stOver"><div class="paper kd k-' + o.kd + '">' + o.html + '</div></div>'), p = b.firstChild, C, tap, tapped = false, at = o.at, fo, calm = F.calm, near;
    var hit = new Promise(function (r) { tap = r; }); b.onpointerdown = function () { tapped = true; tap(); b.getAnimations && b.getAnimations({ subtree: true }).forEach(function (a) { try { a.finish(); } catch (e) {} }); };
    function wait(ms) { return tapped ? Promise.resolve() : w(Promise.race([hit, F.wait(calm ? Math.min(ms, 700) : ms)])); }
    function go(fr, ms, ease) { if (tapped || calm) return Promise.resolve(); p.animate(fr, { duration: ms, easing: ease || 'ease-in-out', fill: 'both' }); return wait(ms); }
    D.getElementById('app').appendChild(b); o.fit(b); C = $$('.bx', p); p.style.transformOrigin = '0 0';
    C.forEach(function (c, i) { if (i >= at) c.appendChild(el('<div class="stFo' + (i === at ? ' stGo' : '') + '">' + o.foe(i) + '</div>')); });
    /* 把第 i 格放大到「寫字的格子」那麼大、那個位置 */
    function zoom(i) { var a = p.getBoundingClientRect(), c = C[i].getBoundingClientRect(), n = near || (near = o.near()), s = n[2] / c.width; return 'translate(' + (n[0] - a.left - s * (c.left - a.left)).toFixed(1) + 'px,' + (n[1] - a.top - s * (c.top - a.top)).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')'; }
    var next = at + 1 < C.length ? zoom(at + 1) : '';
    if (at < 0) {
      F.snd('page'); go([{ transform: 'translateY(-110%) rotate(-7deg)' }, { transform: 'translateY(2%) rotate(1.5deg)', offset: 0.7 }, { transform: 'none' }], 480, 'ease-out');
      await w(Promise.race([hit, Promise.all([o.say(), F.wait(1500)])])); /* 先看整張 */
    } else {
      fo = $('.stGo', p); await go([{ transform: zoom(at) }, { transform: 'none' }], 320, 'ease-out'); F.snd('squeak'); root.Mon.mood(fo, 'scared');
      if (!tapped && !calm) fo.animate([{ transform: 'none' }, { transform: 'translateY(-30%) scale(.9,1.12)', offset: 0.35 }, { transform: 'translate(64%,40%) rotate(16deg) scale(.6)' }], { duration: 430, easing: 'ease-in-out', fill: 'forwards' }); else fo.style.transform = 'translate(64%,40%) scale(.6)';
      await wait(620); F.snd('pop');
    }
    if (next) { F.snd('swish'); await go([{ transform: 'none', opacity: 1 }, { transform: next, opacity: 1, offset: 0.85 }, { transform: next, opacity: 0.6 }], 380, 'ease-in'); }
    return b; // 下一個畫面（scene）會把它換掉
  };

  /* ---------- 描完：淡淡的字說一句話再閃走 ---------- */
  /* ink 孩子剛描的；med 範字的每一筆（畫眼睛用）；cell 淡淡的字在哪裡（沒有給就是整格） */
  P.hide = async function (w, K, U, ink, med, cell) {
    cell = cell || U.cell; var W = cell.offsetWidth, H = cell.offsetHeight, box = [100 * W / Math.max(W, H), 100 * H / Math.max(W, H)], g = $('.md', cell), cv = $$('canvas', cell), y, b, k, r;
    /* 他描的縮小，放到旁邊 */
    P.unkeep(U); k = el('<div class="stKeep" aria-hidden="true">' + root.Pad.svg(ink, { width: 7, color: '#23262f', pad: 9 }) + '</div>'); r = innerWidth < 600 || innerWidth > innerHeight; (r ? $('.sp', U.el) : $('.lot', U.el)).appendChild(k); k.classList.toggle('stIn', r); U.el.classList.add('stHas');
    k.style.visibility = 'hidden'; F.snd('swish'); w(F.fly(el('<div style="width:' + W + 'px;height:' + H + 'px">' + root.Pad.svg(ink, { box: box, width: 4.6, color: '#23262f' }) + '</div>'), cell, k, { ms: 420, arc: 40, scale: k.offsetWidth / Math.max(W, H) })).then(function () { k.style.visibility = ''; F.snd('pop'); F.bump(k, 1.15); }, function () {}); cv.forEach(function (c) { c.remove(); });
    if (!g) return; g.classList.remove('on'); y = el(root.Crew.eyes(med, box, 1)); y.classList.add('md'); cell.appendChild(y); if (root.Mon) root.Mon.mood(U.foe, 'smug');
    b = K.bubble(cell, T.hide); await w(Promise.all([K.say(T.hide, 2600), F.wait(1300)])); b.remove(); F.snd('boing');
    var fr = [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-7%) scale(.94,1.06)', opacity: 1, offset: 0.25 }, { transform: 'translateX(-7%)', opacity: 1, offset: 0.4 }, { transform: 'translateX(120%) rotate(12deg)', opacity: 0 }]; K.anim(y, fr, { duration: 460, easing: 'ease-in' }); await w(K.anim(g, fr, { duration: 460, easing: 'ease-in' })); y.remove(); K.clearModel(cell); await w.ms(120);
  };
  P.unkeep = function (U) { U.el.classList.remove('stHas'); $$('.stKeep', U.el).forEach(function (k) { k.remove(); }); };

  /* ---------- 擂台的拳頭 ---------- */
  /* host 放在哪裡；glove 拳套的圖；fire() 打出去。回傳 { on() 開始握、off() 放開、end() 收起來 } */
  P.fist = function (host, glove, fire) {
    var b = el('<button type="button" class="stFist off" data-next aria-label="出拳"><i class="stGb"><svg class="stRg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/></svg><span>' + glove + '</span></i><em>' + root.G1.zy(T.hit) + '</em></button>'), id = null, S = 5000; $$('.stFist', host).forEach(function (x) { x.remove(); }); host.appendChild(b);
    function off() { clearTimeout(id); id = null; b.classList.remove('stHold'); }
    b.onclick = function () { if (b.classList.contains('off')) return; off(); fire(); };
    return { on: function () { off(); b.classList.remove('off'); void b.offsetWidth; b.classList.add('stHold'); id = setTimeout(function () { id = null; if (b.isConnected) fire(); }, S); }, off: off, hide: function () { off(); b.classList.add('off'); }, end: function () { off(); b.remove(); } };
  };
  root.G1Step = P;
})(window);
