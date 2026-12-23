/* =====================================================================
   今天要救誰（外掛，樣子在 cage.css，字首 cg）：每張考卷，頭目都關走一個字。動筆以前就知道「寫對哪一題就能救他」。沒有新的題目，也沒有多存資料。
     開場   從首頁按科目：紅布幕拉上，頭目推著他出來。點一下就拉開；不點，2.6 秒自己開。
            頭目搗蛋、大考封面、接著寫的考卷，本來就有自己的開頭，不拉布幕；「再來一張」只有籠子掉下來，不用等
     誰被關 被小偷綁走的 → 上次寫錯的 → 快忘記的隊員 → 最後面的一題。只說第幾題和注音，不說答案、不說對錯
     怎麼關 籠子、冰塊、泡泡糖輪流（第幾個寫考卷的日子），開場的話也跟著換
     寫字   他關在下面那一排、自己那一題的位子上；那一題的題號有黃圈
     批改   第一題先改寫對的；他那一題寫對的話最後才改（tempo.js 的慢動作），籠子當場炸開。寫錯的話，訂正時第一個救他（easy.js 的 rank 看 q.cgH）
     收尾   「謝謝你救我！」（tempo.js 的 card 來問 Cage.saved()）
     首頁   寫完第一張，另一科也關了一個：要去救嗎？（不去也可以，寫完兩張就說明天見）
     偷看   寫完一大題，頭目探頭換成六種小短劇（SKIT，一張最多兩次）；探頭的位置會避開格子和題目（spot）
   考卷一直是亮的：不變暗、不閃。Cage.now() 現在關著誰（給測試看）
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, D = window.Daily, $ = G.$, $$ = G.$$, el = G.el, B = document.body, INK = '#2a1b3d', T = window.Cage = {};
  function nth(d) { var n = 0, l = 0; G.store.hist.forEach(function (h) { if (h.d < d && h.d !== l) { n++; l = h.d; } }); return n + 1; } // d 是第幾個來寫的日子
  function wrote() { return G.store.hist.filter(function (h) { return h.d === G.today; }).length; }

  /* ---------- 誰被關 ---------- */
  var hero = null, tapped = false, last = null; // hero＝{ q 那一題, how 為什麼是他, kd 怎麼關, o 隊員, free 出來了 }
  function pick(sh) {
    var l = sh.q.slice().reverse(), T = G.team(), k = G.cur.kind; if (k === 'mine' || G.cur.pr || G.cur.x && G.cur.x.ex) return null; /* 自己出的、印出來的、考前卷：各有各的演法 */
    function find(f) { return l.filter(f)[0]; } function mate(q) { return T.filter(function (o) { return o.id === q.it.id; })[0]; }
    var a = find(function (q) { return q.captive; }), b = a || find(function (q) { return q.rev; }), c = b || find(function (q) { var o = mate(q); return o && G.napping(o); }), q = c || l[0]; if (!q) return null;
    q.cgH = true; return { sh: sh, q: q, how: a ? 'night' : b ? 'rev' : c ? 'nap' : '', kd: a ? 'cage' : ['cage', 'ice', 'gum'][(nth(G.today) - 1 + wrote()) % 3], tag: q.it.type === 'zi' && q.it.card && q.it.card.zy ? q.it.card.zy : '？' };
  }
  T.now = function () { return hero && !hero.free ? hero : null; };
  T.saved = function () { return hero && hero.free && hero.sh === G.sh && hero.q.mem || null; };
  function who(x) { return hero.how === 'night' && hero.q.cells[0].m.draw ? Mon.svg(hero.q.cells[0].m, 'scared', { still: true }) : Crew.nap(hero.tag, Object.assign({ col: hero.q.m && !hero.q.cells[0].veil ? Mon.color(hero.q.m) : '#7a69e0', seed: hero.q.i * 3 }, x)); }
  var BOX = {
    cage: '<path d="M50 2v8" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M8 24Q50 0 92 24V30H8Z" fill="#ffc93c" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M14 30V88M32 30V88M50 30V88M68 30V88M86 30V88" stroke="' + INK + '" stroke-width="9"/><path d="M14 30V88M32 30V88M50 30V88M68 30V88M86 30V88" stroke="#c9d2e6" stroke-width="4.5"/><path d="M6 86H94V97H6Z" fill="#ffc93c" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>',
    ice: '<path d="M8 20L26 5H86L95 16V84L78 96H10L5 88Z" fill="#a9e2fb" fill-opacity=".5" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M8 20H78L95 16M78 20V96" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M17 34L31 26M17 50L45 33M60 84L70 77M48 86L52 83" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M20 96l4 10l5 -10M52 96l3 7l4 -7" fill="#a9e2fb" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>',
    gum: '<path d="M50 4C80 4 97 25 96 51C95 79 77 95 50 95S5 79 4 51C3 25 20 4 50 4Z" fill="#ff8fb8" fill-opacity=".45" stroke="' + INK + '" stroke-width="5"/><path d="M17 44Q20 22 40 15" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="19" cy="59" r="4" fill="#fff"/><path d="M22 90Q16 101 8 97M76 91Q84 102 93 96M50 95V103" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/><path d="M22 90Q16 101 8 97M76 91Q84 102 93 96M50 95V103" fill="none" stroke="#ff8fb8" stroke-width="5" stroke-linecap="round"/>'
  }, BIT = { cage: ['#ffd23e', '#fff', '#c9d2e6'], ice: ['#a9e2fb', '#fff', '#5cc4f4'], gum: ['#ff8fb8', '#fff', '#ffc3d9'] };
  function bars() { return '<svg class="cgBar" viewBox="0 0 100 100" aria-hidden="true">' + BOX[hero.kd] + '</svg>'; }
  function cage() { return '<u class="cgBox"><i>' + who() + '</i>' + bars() + '</u>'; }
  var CN = '一二三四五六七八'.split('');
  function where(q) { var sh = G.sh, n = sh.q.filter(function (x) { return x.sec === q.sec && x.i <= q.i; }).length; return (sh.paper.secs.length > 1 ? '第' + CN[q.sec] + '大題的' : '') + '第 ' + n + ' 題'; }
  function gone() { $$('.cgPin').forEach(function (e) { e.remove(); }); }
  /* 放在下面那一排、他那一題的位子上（寫的時候是小格子，決戰是隊員的座位），不碰考卷 */
  function place() {
    gone(); if (!hero || hero.free || G.sh !== hero.sh) return; var bx = $('.trk') || $('.squad'), t = bx && (bx.classList.contains('trk') ? $$('.trk i') : $$('.squad .sl'))[hero.q.i]; if (!t || !t.offsetWidth) return;
    var tk = bx.classList.contains('trk'), e = el('<u class="cgPin' + (tk ? ' cgSm' : '') + '">' + (tk ? bars() : '<i>' + who({ still: true }) + '</i>' + bars()) + '</u>'), w = tk ? t.offsetWidth + 8 : Math.min(54, t.offsetHeight * 0.92); bx.style.position = 'relative'; bx.appendChild(e); e.style.cssText = 'width:' + w + 'px;left:' + (t.offsetLeft + t.offsetWidth / 2 - w / 2) + 'px;top:' + (t.offsetTop + t.offsetHeight / 2 - w / 2 - (tk ? 0 : 1)) + 'px';
  }
  function sign(t) { $$('.cgSign').forEach(function (e) { e.remove(); }); var e = el('<b class="cgSign">' + t + '</b>'); B.appendChild(e); G.anim(e, [{ transform: 'translateX(-50%) rotate(-6deg) scale(2.3)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-6deg) scale(.94)', opacity: 1, offset: 0.2 }, { transform: 'translateX(-50%) rotate(-6deg)', opacity: 1, offset: 0.8 }, { transform: 'translateX(-50%) rotate(-6deg) translateY(-14px)', opacity: 0 }], { duration: 1050 }).then(function () { e.remove(); }); if (F.calm) setTimeout(function () { e.remove(); }, 900); }
  /* 炸開：碎片往四邊飛，畫面邊邊亮一下金色 */
  function burst() {
    if (!hero || hero.free) return; hero.free = true; var e = $('.cgPin'), a, i, k = hero.kd; hero.q.el.classList.remove('cgQ'); if (!e) return; a = F.at(e); e.remove(); F.snd(k === 'gum' ? 'pop' : 'hit'); F.snd('crown'); F.burst(a[0], a[1], { n: 18, spread: 120, up: 90, colors: BIT[k] });
    for (i = 0; i < 5 && !F.calm; i++) (function (j) { var s = el('<i class="cgRod cg-' + k + '"></i>'); F.layer().appendChild(s); s.style.left = a[0] + (j - 2) * 9 + 'px'; s.style.top = a[1] + 'px'; G.anim(s, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(' + (j - 2) * 46 + 'px,-' + (110 + j % 2 * 40) + 'px) rotate(' + (j - 2) * 200 + 'deg)', offset: 0.5 }, { transform: 'translate(' + (j - 2) * 78 + 'px,60px) rotate(' + (j - 2) * 420 + 'deg)', opacity: 0 }], { duration: 760, easing: 'ease-out' }).then(function () { s.remove(); }); })(i);
    if (!F.calm) { var g = el('<i class="cgGold"></i>'); B.appendChild(g); setTimeout(function () { g.remove(); }, 700); }
    if (hero.how !== 'night' || G.phase === 'fix') sign('逃出來了！'); // 被小偷綁走的，night.js 自己有一場
  }

  /* ---------- 開場：紅布幕 ---------- */
  var SAY = {
    night: { cage: '他被綁在這張考卷裡！' },
    rev: { cage: '「上次那個字」，<br>被他關起來了！', ice: '「上次那個字」，<br>被他冰起來了！', gum: '「上次那個字」，<br>被泡泡糖黏住了！' },
    nap: { cage: '有人在睡覺，<br>被他關進籠子了！', ice: '有人睡到一半，<br>被他冰起來了！', gum: '有人在睡覺，<br>被泡泡糖黏住了！' },
    '': { cage: '有一個字，<br>被他關進籠子了！', ice: '有一個字，<br>被他冰起來了！', gum: '有一個字，<br>被泡泡糖黏住了！' }
  }, CRY = { night: ['快來救我！'], rev: ['我在等你！', '這次你一定行！', '你記得我吧？'], nap: ['呼……好冷喔……', 'Zzz……咦？'], '': ['救命啊！', '這裡好擠！', '放我出去！'] };
  function curtain() {
    var b = G.boss(G.today), cry = CRY[hero.how], c = el('<div class="cgCur" role="button" aria-label="開始寫"><i class="cgDr cgL"></i><i class="cgDr cgR"></i><i class="cgTop"></i><div class="cgSpot"></div><div class="cgShow"><span class="cgBoss">' + Mon.svg(b, 'smirk', { crown: true }) + '</span><span class="cgHold"><em>' + cry[nth(G.today) % cry.length] + '</em>' + cage() + '</span></div><div class="cgTx"><small>' + b.n + '</small><h2>' + (SAY[hero.how][hero.kd] || SAY[hero.how].cage) + '</h2><p>寫對<b>' + where(hero.q) + '</b>，救他出來</p><strong>點一下，開始寫</strong></div></div>'), me = G.cur, open = false, H, W; B.appendChild(c); F.snd('drum');
    H = $('.cgHold', c); W = $('.cgBoss', c); G.anim(W, [{ transform: 'translateX(-90vw)' }, { transform: 'translateX(16px) rotate(6deg)', offset: 0.75 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); G.anim(H, [{ transform: 'translateX(-120vw) rotate(-14deg)' }, { transform: 'translateX(-10px) rotate(8deg)', offset: 0.8 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }).then(function () { if (!c.isConnected || open) return; F.snd('stamp'); F.shake(H, 7); });
    setTimeout(function () { if (!open && c.isConnected && !F.calm) { F.snd('squeak'); F.shake($('.cgBox', H), 6); } }, 1150);
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); go(); }); c.onclick = go; var tm = setTimeout(go, F.calm ? 1500 : 2600);
    function go() {
      if (open) return; open = true; clearTimeout(tm); if (G.cur !== me || G.phase !== 'write') { c.remove(); return; } c.classList.add('cgOpen'); F.snd('page'); toPin(F.at(H), H.offsetWidth); H.style.visibility = 'hidden';
      G.anim(W, [{ transform: 'none' }, { transform: 'translate(' + innerWidth * 0.7 + 'px,-40px) rotate(20deg)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); setTimeout(function () { c.style.pointerEvents = 'none'; }, 220); /* 擋住這一下，手指不會畫進格子裡 */ setTimeout(function () { c.remove(); }, F.calm ? 60 : 340);
    }
  }
  function toPin(a, w) { var pin = $('.cgPin'), k = el('<div style="width:' + w + 'px">' + cage() + '</div>'); if (pin) pin.style.visibility = 'hidden'; F.fly(k, a, pin || [innerWidth / 2, innerHeight], { ms: 420, arc: 70, scale: 0.28, spin: 360 }).then(function () { if (pin) { pin.style.visibility = ''; F.snd('stamp'); F.bump(pin, 1.7); } }); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.sub[data-s], .sub1, .yAlt [data-s]')) { tapped = true; setTimeout(function () { tapped = false; }, 700); } }, true); // 從首頁自己按科目才拉布幕（自動檢查直接開始寫）

  /* ---------- 寫到一半的小短劇（一張最多兩次，每天換） ---------- */
  var CROWN = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M5 40L2 12L17 24L30 4L43 24L58 12L55 40Z" fill="#ffc93c" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/></svg>';
  function peep(t, h, c) { $$('.nosy').forEach(function (x) { x.remove(); }); var b = el('<div class="nosy cgBeat ' + (c || '') + ($('.zoomer') ? ' zz1' : '') + '"><span>' + t + '</span><i>' + h + '</i></div>'); B.appendChild(b); setTimeout(function () { b.classList.add('bye'); setTimeout(function () { b.remove(); }, 260); }, 2000); return b; }
  function king(m) { return Mon.svg(G.boss(G.today), m, { crown: true }); }
  var SKIT = [
    function () { var b = peep('你怎麼寫這麼快！', Mon.svg(G.boss(G.today), 'scared', {}) + '<em class="cgCr">' + CROWN + '</em>', 'cgCrown'); setTimeout(function () { if (b.isConnected) F.snd('coin'); }, 620); },
    function () { var b = peep('咚咚！我聽到你在寫字了！', cage(), 'cgKnock'); F.snd('knock'); setTimeout(function () { if (b.isConnected) { F.snd('knock'); F.shake($('.cgBox', b), 7); } }, 700); },
    function () { peep('我才沒有在偷看……', king('idle'), 'cgUp'); F.snd('squeak'); },
    function () { var b = peep('喂！我還沒看完——', king('angry') + '<em class="cgPull">' + G.capSvg({ mood: 'fierce', cls: 'walk' }) + '</em>', 'cgDrag'); setTimeout(function () { if (b.isConnected) F.snd('swish'); }, 1050); },
    function () { var b = peep('喀！好硬……', king('chomp') + '<em class="cgPcl"><svg viewBox="0 0 80 24"><path d="M4 5H56L76 12L56 19H4Z" fill="#ffc93c" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M4 5H14V19H4Z" fill="#ff8aa0" stroke="' + INK + '" stroke-width="4"/></svg></em>', 'cgBite'); F.snd('chomp'); setTimeout(function () { if (b.isConnected) { Mon.mood($('i', b), 'dizzy'); F.snd('huh'); } }, 700); }
  ];
  /* app.js 每寫完一大題會問一次：回傳 true＝這次由我演（或不演） */
  Game.nosy = function (done) {
    if (done || !hero) return false; var c = G.cur, k = c.cgN = (c.cgN || 0) + 1, n = nth(G.today) - 1 + wrote(); if (k > (D && D.turn('paper') === 'prank' ? 1 : 2)) return true; SKIT[(n * 2 + k - 1) % SKIT.length](); return true;
  };
  /* 探頭的位置：右邊從上到下找一個不擋格子、不擋題目的地方；都會擋就選擋最少的 */
  function spot(b) {
    if (G.phase !== 'write' || b.classList.contains('prkSpit') || $('.zoomer')) return; var w = b.offsetWidth, h = b.offsetHeight, f = $('.foot'), low = (f ? f.getBoundingClientRect().top : innerHeight) - h + 6, L = [], y, best = 1e9, at = null, x0 = innerWidth - w - 12;
    $$('.sheet .box, .sheet .q, .sheet .scoreBox').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width && r.right > x0 && r.bottom > 40 && r.top < innerHeight) L.push([r, e.classList.contains('q') ? 0.3 : e.classList.contains('has') ? 2 : 6]); }); // 還沒寫的格子最不能擋
    for (y = 62; y <= low; y += 22) { var s = 0; L.forEach(function (z) { var r = z[0], a = Math.min(r.right, x0 + w) - Math.max(r.left, x0), d = Math.min(r.bottom, y + h) - Math.max(r.top, y); if (a > 0 && d > 0) s += a * d * z[1]; }); if (s < best - 40) { best = s; at = y; } } if (at !== null) b.style.top = at + 'px';
  }
  new MutationObserver(function (l) { l.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.classList && n.classList.contains('nosy')) spot(n); }); }); }).observe(B, { childList: true });
  var again = 0; addEventListener('scroll', function () { clearTimeout(again); again = setTimeout(function () { $$('.nosy:not(.bye)').forEach(function (b) { b.style.transition = 'top .18s, transform .24s, opacity .24s'; spot(b); }); }, 90); }, { passive: true }); // 寫完一題，考卷會自己往下捲：捲完再找一次位置

  /* ---------- 接上去 ---------- */
  G.on('write', function (x) {
    var turn = D ? D.turn('paper') : '', c = G.cur; $$('.cgCur').forEach(function (e) { e.remove(); }); hero = turn === 'cage' || G.night && G.night.v && G.night.v.d < G.today && G.night.v.s === c.s ? pick(x.sh) : null; /* 一張考卷一種玩法 */ if (!hero) return; hero.q.el.classList.add('cgQ'); place(); setTimeout(place, 60);
    if (x.half) { tapped = false; return; } if (tapped && !$('.bigcv') && turn !== 'prank') curtain(); else if (c.again && !F.calm) setTimeout(function () { if (G.cur !== c || G.phase !== 'write' || !$('.cgPin')) return; toPin([innerWidth / 2, 40], 130); var f = $('.fcap'); if (f) G.sayAt(f, '這張也關了一個！', 1500); }, 260); tapped = false;
  });
  G.on('wrote', function () { // 只有一大題的考卷：寫到一半也有一次
    place(); var sh = G.sh, n = sh.q.filter(sh.done).length; if (!hero || sh.paper.secs.length > 1 || G.cur.cgN || n < sh.q.length / 2 || n === sh.q.length) return; Game.nosy(false);
  });
  /* 改的順序：照考卷。只有兩種時候動一下：第一題就錯，先改一題對的；他寫對了就壓軸 */
  var order0 = G.order; G.order = function (L) {
    var l = order0 ? order0(L).slice() : L.slice(), h = hero && hero.q, ok; function bad(q) { var v = Paper.judge(q.it, q.pads, q.work).v; return v !== 'ok' || q.it.type === 'gai' && q.pick !== null && q.pick !== q.it.bad; } if (!hero) return l;
    ok = l.filter(function (q) { return !bad(q); }); if (ok.length < 2) return l; if (ok.indexOf(l[0]) < 0 && ok[0] !== h) { l.splice(l.indexOf(ok[0]), 1); l.unshift(ok[0]); }
    if (h && ok.indexOf(h) >= 0 && l.indexOf(h) >= 0) { l.splice(l.indexOf(h), 1); l.push(h); } return l;
  };
  G.on('grade', function () { place(); });
  G.on('won', function (x) { if (hero && x.q === hero.q) { burst(); if (!G.cur.fast) return F.wait(F.calm ? 40 : 260); } });
  if (G.deck) { var deck0 = G.deck; G.deck = function () { deck0(); place(); }; } // 翻到背面
  G.on('call', function () { place(); });
  G.on('saved', function (x) { if (hero && x.q === hero.q) burst(); });
  G.on('end', function () { gone(); });
  G.on('plan', function (x) {
    hero = null; $$('.cgSign,.cgCur').forEach(function (e) { e.remove(); }); if (x.half) return; var l = x.did, o = l.length === 1 ? { cn: 'ma', ma: 'cn' }[l[0].s] : '';
    if (l.length) { if (o && /明天見！/.test(x.story)) x.story = '<h2>今天打贏了 1 場</h2><p>「' + x.lead.n + '」逃去' + G.SUBJ[o] + '考卷，<br>又關了一個字。要去救嗎？<br>明天再來也可以！</p>'; return; }
    if (/今天來的是|帶頭的是/.test(x.story)) x.story = '<h2>' + (x.prev ? '' : '小心！') + '「' + x.lead.n + '」來了！</h2><p>' + (x.prev ? '他又把字吃掉了。選一科，把字救回來！' : '他把字吃掉了。<br>把字寫對，字就變成你的隊員！' /* 不是每張都有人被關 */) + '</p>';
  });
  T.burst = burst; T.spot = spot;
})();
