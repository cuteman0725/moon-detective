/* =====================================================================
   一年級每一頁上面的小草地（G1Buddy）：孩子在「寫字考卷」自己寫的字站在上面，陪他做國語、數學的練習。樣子在 buddy.css（class 都是 bd 加大寫開頭）。
     站誰     隊長「人」，再加最近寫的 1～3 個字；今天考卷還要考的字在睡覺（只看得到注音，不能先看到答案）。還沒寫過字、紀錄看不懂，就站一顆小字怪蛋。
     答對     輪流跳出去打右邊的小字怪一拳　答錯：歪頭說「看一看」（正確答案已經出來了），不罵、不扣東西
     做完     一個小活動做完（畫面出現 .g1-done）：小字怪飛走，大家跳舞，「再玩一次」旁邊多一顆大按鈕「回草地」（回一年級首頁）
     點他     念出他是哪一個字
     描寫板「不看，自己寫」的時候（body 有 data-g1mem），如果剛好站著那個字，就先蓋上棉被
   怎麼知道答對答錯：每一頁答完都會呼叫 G1.beep(true／false)，這裡把它包一層，所以各課、各單元的程式都不用改。
   放法：g1.js 下面一行 <script src="…/buddy.js">（還有 g1.css 下面一行 buddy.css）。角色的檔案（../paper/crew.js…）由這裡自己載入，載不到就只站一顆蛋。
   只讀 g1:paper，不寫任何東西。
   首頁的「今天練習這些」也用：<i data-bd-who="0"></i> 會站上第 0 個朋友（G1Buddy.fill）。
   ===================================================================== */
(function (root) {
  'use strict';
  var D = document, G1 = root.G1, B = root.G1Buddy = {}, DIR = ((D.currentScript && D.currentScript.src) || '').replace(/[^\/]*$/, ''), INK = '#2a1b3d'; if (!G1 || !D.body) return;
  var T = {
    think: '看(ㄎㄢˋ)一(ㄧˊ)看(ㄎㄢˋ)！', back: '回(ㄏㄨㄟˊ)草(ㄘㄠˇ)地(ㄉㄧˋ)', zzz: '我(ㄨㄛˇ)在(ㄗㄞˋ)睡(ㄕㄨㄟˋ)覺(ㄐㄧㄠˋ)……',
    egg: '寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)，我(ㄨㄛˇ)就(ㄐㄧㄡˋ)出(ㄔㄨ)來(ㄌㄞˊ)！'
  };
  var EGG = '<svg class="bdEgg" viewBox="-44 -84 88 96" aria-hidden="true"><path d="M0 -78C22 -78 36 -44 36 -24C36 -2 20 8 0 8C-20 8 -36 -2 -36 -24C-36 -44 -22 -78 0 -78Z" fill="#fff3cf" stroke="' + INK + '" stroke-width="4"/><path d="M-20 -58q8 -6 14 0q-2 9 -9 8q-6 -1 -5 -8ZM14 -8q9 -5 14 1q-3 8 -10 6q-5 -2 -4 -7ZM-28 -14q7 -4 11 1q-1 8 -7 7q-5 -2 -4 -8Z" fill="#b7a6e8"/><path d="M-34 -36l9 7l9 -9l9 9l9 -9l9 9l9 -9l9 8" fill="none" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M-21 -28l5 4l9 -9l7 7l7 -7l9 9l5 -4C20 -14 12 -9 0 -9C-12 -9 -20 -14 -21 -28Z" fill="' + INK + '"/><circle cx="-8" cy="-20" r="5" fill="#fff"/><circle cx="8" cy="-20" r="5" fill="#fff"/><circle cx="-7" cy="-19" r="2.4" fill="' + INK + '"/><circle cx="9" cy="-19" r="2.4" fill="' + INK + '"/></svg>';
  var GLOVE = '<svg class="bdFist" viewBox="0 0 120 104" aria-hidden="true"><path d="M4 40H30V80H4Z" fill="#fff" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M26 36C28 12 54 4 80 6C106 8 116 28 114 52C112 82 94 96 66 95C46 95 28 90 26 74Z" fill="#ff5a2b" stroke="' + INK + '" stroke-width="7"/><path d="M37 38C38 24 50 15 64 14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/></svg>';
  var COL = ['#ff7a59', '#3fa7f5', '#2fb985', '#9b6bf2', '#ff5f93', '#f2a11f'], FOE = [['星', 'star', 9], ['草', 'grass', 9], ['快', 'heart', 7], ['河', 'water', 8], ['狗', 'beast', 8], ['眼', 'eye', 9], ['雲', 'rain', 8], ['糕', 'grain', 9]];
  function hash(s) { var h = 7, i; s = String(s); for (i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) >>> 0; return h; }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function go(e, fr, o) { var a = e && e.animate && !calm ? e.animate(fr, o) : null; return new Promise(function (r) { if (!a) return r(); a.onfinish = r; setTimeout(r, (o.duration || 0) + (o.delay || 0) + 90); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var calm = !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), yard = null, row, foe, say, list = null, nth = 0, fn = 0, m = null, busy = 0;

  /* ---------- 載入角色 ---------- */
  function js(f) { return new Promise(function (ok, no) { var s = D.createElement('script'); s.src = DIR + f; s.onload = ok; s.onerror = no; D.head.appendChild(s); }); }
  function css(f) { if (D.querySelector('link[href$="' + f.replace(/^.*\//, '') + '"]')) return; var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = DIR + f; D.head.appendChild(l); }
  function load() { css('../paper/crew.css'); css('../paper/mon.css'); return (root.HW ? Promise.resolve() : G1.loadHW()).then(function () { return root.Pad || js('../paper/pad.js'); }).then(function () { return root.Crew || js('../paper/crew.js'); }).then(function () { return root.Mon || js('../paper/mon.js'); }).then(function () { return root.G1P || js('paper/state.js'); }); }
  /* 站誰：[{ k 哪個字, ink, zy, nap, cap 隊長 }]；一個都沒有就是空的 */
  function pick() {
    try {
      var st = G1.store.get('paper', null), t = root.G1P.day(), z, out; if (!st || st.v !== 1 || !st.cap || typeof st.cap.ink !== 'string' || !root.Pad.unpack(st.cap.ink).length) return [];
      z = root.G1P.asleep(st, t).map(function (o) { return o.k; }); function ok(o) { return o && typeof o === 'object' && o.k !== '人' && !o.num && typeof o.ink === 'string' && root.Pad.unpack(o.ink).length; }
      out = Object.keys(st.team || {}).map(function (k) { return st.team[k]; }).filter(ok).sort(function (a, b) { return (z.indexOf(a.k) >= 0 ? 1 : 0) - (z.indexOf(b.k) >= 0 ? 1 : 0) || (b.last || 0) - (a.last || 0); }).slice(0, 3)
        .map(function (o) { return { k: o.k, ink: o.ink, zy: o.zy || '', lv: o.lv || 0, nap: z.indexOf(o.k) >= 0 }; });
      return [{ k: '人', cap: 1, ink: st.cap.ink, zy: 'ㄖㄣˊ', lv: root.G1P.capLv(root.G1P.days(st)), nap: z.indexOf('人') >= 0 }].concat(out);
    } catch (e) { return []; }
  }
  function col(a) { return a.cap ? COL[0] : COL[hash(a.k) % COL.length]; }
  function draw(a, mood, cls) { if (!a) return EGG; return a.nap || a.hide ? root.Crew.nap(a.zy, { col: col(a), seed: hash(a.k) }) : root.Crew.svg(a.ink, { cap: a.cap, lv: a.lv, col: col(a), mood: mood || 'idle', cls: cls || '', seed: hash(a.k) }); }
  B.fill = function (box) { // 首頁的關卡卡片
    [].forEach.call((box || D).querySelectorAll('[data-bd-who]'), function (e) { var i = +e.getAttribute('data-bd-who') || 0, L = (list || []).filter(function (a) { return !a.nap; }); if (!L.length) L = list || []; try { e.innerHTML = L.length ? draw(L[(i + 1) % L.length] /* 隊長最後才輪到 */, 'happy', e.getAttribute('data-bd-cls') || '') : EGG; } catch (x) { e.innerHTML = EGG; } });
  };

  /* ---------- 草地 ---------- */
  function build() {
    var h = D.querySelector('header.g1-top'); if (!h) return; /* 首頁有自己的大牌子 */
    yard = el('<div class="bdYard" aria-hidden="true"><div class="bdRow"></div><div class="bdSay"></div><div class="bdFoe"></div></div>'); h.parentNode.insertBefore(yard, h.nextSibling); row = yard.firstChild; say = row.nextSibling; foe = yard.lastChild; D.body.classList.add('bdOn');
    function top() { yard.style.top = h.offsetHeight - 1 + 'px'; D.documentElement.style.setProperty('--bdH', h.offsetHeight + yard.offsetHeight + 'px'); } top(); root.addEventListener('resize', top); if (root.ResizeObserver) new ResizeObserver(top).observe(h);
    seat();
  }
  function seat() {
    if (!yard) return; var L = list && list.length ? list : [null]; row.innerHTML = ''; if (innerWidth < 600) L = L.slice(0, 3);
    L.slice().reverse().forEach(function (a, i) { var b = el('<button type="button" class="bdP" tabindex="-1"></button>'); b.a = a; put(b, i % 2 ? 'idle' : 'happy'); b.onclick = function () { tap(b); }; row.appendChild(b); }); // 隊長站最右邊，離小字怪最近
    if (list && list.length) newFoe();
  }
  function put(b, mood, cls) { try { b.innerHTML = draw(b.a, mood, cls); } catch (e) { b.innerHTML = EGG; } }
  function newFoe() { if (!root.Mon) return; var f = FOE[(root.G1P.day() + fn++) % FOE.length]; m = root.Mon.extra(f[0], f[1], f[2]); foe.innerHTML = root.Mon.svg(m, 'smirk', { belly: '' }); go(foe, [{ transform: 'translateX(130%)' }, { transform: 'translateX(-8%)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
  function mood(x) { if (m && foe.firstChild) root.Mon.mood(foe, x); }
  function talk(t, ms) { say.innerHTML = G1.zy(t); say.classList.add('on'); clearTimeout(talk.t); talk.t = setTimeout(function () { say.classList.remove('on'); }, ms || 2000); }
  function tap(b) {
    var a = b.a; if (!a) { talk(T.egg, 3200); G1.say(T.egg); } else if (a.nap || a.hide) { talk(T.zzz); G1.say(T.zzz); } else G1.say(a.k);
    go(b, [{ transform: 'none' }, { transform: 'translateY(-26%) scale(.94,1.08)', offset: 0.4 }, { transform: 'scale(1.1,.88)', offset: 0.8 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  }
  /* 輪到誰：睡著的不出來 */
  function who() { var L = [].filter.call(row.children, function (b) { return !b.a || !(b.a.nap || b.a.hide); }); if (!L.length) L = [].slice.call(row.children); return L.length ? L[(L.length - 1 - nth++ % L.length + L.length) % L.length] : null; }
  async function punch() {
    if (!yard) return; var me = ++busy, b = who(), g, dx; if (!b) return; say.classList.remove('on'); yard.classList.remove('bdDance');
    if (!m) return go(b, [{ transform: 'none' }, { transform: 'translateY(-34%) rotate(-8deg)', offset: 0.35 }, { transform: 'scale(1.12,.86)', offset: 0.7 }, { transform: 'none' }], { duration: 560 }); // 蛋：高興得跳起來
    put(b, 'fierce'); g = el(GLOVE); b.appendChild(g); b.style.zIndex = 3; mood('scared'); dx = foe.getBoundingClientRect().left - b.getBoundingClientRect().right + 8;
    await go(b, [{ transform: 'none' }, { transform: 'translate(-8px,0) rotate(-12deg) scale(1.06,.92)', offset: 0.3 }, { transform: 'translate(' + dx * 0.5 + 'px,-22%) rotate(2deg)', offset: 0.65 }, { transform: 'translate(' + dx + 'px,0) rotate(8deg)' }], { duration: 380, easing: 'ease-in' });
    mood('hit'); go(foe, [{ transform: 'none' }, { transform: 'translateX(16%) rotate(18deg) scale(.86,1.1)', offset: 0.25 }, { transform: 'translateX(-6%) rotate(-10deg)', offset: 0.6 }, { transform: 'none' }], { duration: 520 }); var p = el('<i class="bdPow"></i>'); foe.appendChild(p); setTimeout(function () { p.remove(); }, 360);
    if (g.parentNode) g.remove(); put(b, 'happy', 'cheer'); await go(b, [{ transform: 'translate(' + dx + 'px,0)' }, { transform: 'translate(' + dx * 0.4 + 'px,-40%) rotate(-190deg)', offset: 0.5 }, { transform: 'rotate(-360deg)' }], { duration: 440, easing: 'ease-out' });
    b.style.zIndex = ''; await wait(500); if (me === busy) { mood(nth % 2 ? 'dizzy' : 'angry'); await wait(900); if (me === busy) { mood('smirk'); put(b, 'happy'); } }
  }
  async function think() { // 歪頭
    if (!yard) return; var me = ++busy, L = [].slice.call(row.children), b = L[L.length - 1]; yard.classList.remove('bdDance'); if (b.a) put(b, 'worry'); talk(T.think, 2200);
    L.forEach(function (x, i) { go(x, [{ transform: 'none' }, { transform: 'rotate(' + (i % 2 ? -13 : 13) + 'deg)', offset: 0.25 }, { transform: 'rotate(' + (i % 2 ? -13 : 13) + 'deg)', offset: 0.75 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' }); });
    await wait(2200); if (me === busy && b.a) put(b, 'happy');
  }
  async function dance() {
    if (!yard) return; var me = ++busy; await wait(250); if (me !== busy) return; say.classList.remove('on'); [].forEach.call(row.children, function (b, i) { put(b, 'happy', i % 2 ? 'wave' : 'cheer'); }); yard.classList.add('bdDance');
    if (m) { mood('hit'); await go(foe, [{ transform: 'none' }, { transform: 'translate(40%,-260%) rotate(540deg) scale(.4)' }], { duration: 640, easing: 'ease-in' }); foe.innerHTML = ''; m = null; }
  }
  /* 做完了：「再玩一次」旁邊多一顆大按鈕 */
  function ended(d) {
    if (d.getAttribute('data-bd')) return; d.setAttribute('data-bd', 1); var n = d.nextElementSibling, a = el('<a class="g1-btn bdBack" href="' + DIR + '">🌱 ' + G1.zy(T.back) + '</a>');
    if (!n || !n.classList.contains('g1-btns')) { n = el('<div class="g1-btns g1-cen"></div>'); d.parentNode.insertBefore(n, d.nextSibling); } n.insertBefore(a, n.firstChild); dance();
  }
  var beep = G1.beep; G1.beep = function (good) { beep.apply(G1, arguments); try { if (yard) { if (good) { if (!m && list && list.length) newFoe(); punch(); } else think(); } } catch (e) {} };

  try { build(); } catch (e) {}
  B.ready = load(); /* math/ink.js 也用：角色和手寫的檔案都載好了 */ B.ready.then(function () { list = pick(); }, function () { list = []; }).then(function () {
    seat(); B.fill();
    if (root.MutationObserver) { var due = 0; new MutationObserver(function () { if (due) return; due = 1; setTimeout(function () { due = 0; [].forEach.call(D.querySelectorAll('.g1-done:not([data-bd])'), ended); }, 30); }).observe(D.querySelector('main') || D.body, { childList: true, subtree: true });
      new MutationObserver(function () { var k = D.body.getAttribute('data-g1mem') || '', ch = false; if (!yard) return; [].forEach.call(row.children, function (b) { if (!b.a) return; var h = b.a.k === k; if (h !== !!b.a.hide) { b.a.hide = h; put(b, 'happy'); ch = true; } }); return ch; }).observe(D.body, { attributes: true, attributeFilter: ['data-g1mem'] }); }
  }).catch(function () {});
})(window);
