/* =====================================================================
   頭目搞鬼：每天的考卷都被當天的頭目動過手腳，一打開就想伸手去弄。七個頭目，七種搞鬼（照 Game.boss 輪）：
     打嗝 hic   考卷一直「嗝」地跳，按住不放，越按越不跳（用點的也行，三四下就過）　　鼻涕 snot  一大坨鼻涕，擦掉七成，剩下的自己滑掉
     臭襪 sock  三隻臭襪子蓋住題目，彈飛               賴床 lamp  把燈弄壞，先用手指照出他躲在哪；之後筆尖寫到哪亮到哪，寫完一大題開一盞燈
     尖叫 yell  考卷被吼到皺成一團，拉四個角           貪吃 bite  滿紙餅乾屑，掃掉；得分那一角被吃了，寫分數的時候才吐回來
     迷路 maze  考卷撕成四片，拖回去拼好
   一天三次：
     開場 open()     5～8 秒弄完（下面那條有進度，快好了會自己收尾），「啪！」變回乾淨的考卷，頭目在標題旁邊跳腳。按「跳過」直接結束；放著不理，15 秒他自己覺得無聊
                     弄好的時候手指常常還在紙上：先擋著（guard），等手指都離開、安靜半秒才能寫，下一下才不會畫進格子裡
                     大考有封面，不搗蛋
     中途 mid()      寫完第二大題，他伸一隻手進來。拍掉它，或 3 秒後他自己縮回去。只從沒有「還沒寫的題目」的地方伸出來，一捲動就縮回去
     決戰 PAY[k]()   合體巨人的最後一擊換成他今天用的東西（app.js 的 'payback'）
   開場用的東西都放在 .prk 裡（蓋在考卷上面，弄完整個拿掉），考卷只有開場的時候會被縮放、旋轉；開始寫以後格子不會動、也不會被蓋住。
   存在 paperV1 的 prank：{ s 這張考卷的 seed, o 開場弄完了, m 中途來過了 }。接著寫同一張，就不會再搞一次。
   給自動檢查用：__paperTest.start 是「直接開始寫」，不演開場；__paperTest.prank('snot') 指定今天用哪一招（從首頁按科目才會演開場）；__paperTest.clean() 直接弄好
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, INK = '#2a1b3d', PI = Math.PI;
  var KIND = { '打嗝大王': 'hic', '鼻涕大王': 'snot', '臭襪大王': 'sock', '賴床大王': 'lamp', '尖叫大王': 'yell', '貪吃大王': 'bite', '迷路大王': 'maze' }, force = '', quiet = false, now = null;
  /* do 要做什麼、say 頭目得意的時候說的、mad 被弄好以後說的 */
  var TXT = {
    hic: { t: '按住不要放！', say: '嗝！停不下來～', mad: '嗝……被你按住了！' }, snot: { t: '用手指擦掉！', say: '哈啾！送你的～', mad: '那是我的鼻涕！' }, sock: { t: '把襪子彈飛！', say: '借我晾一下～', mad: '別丟！會更臭！' },
    lamp: { t: '他躲在哪？用手指照！', say: '關燈，睡覺～', mad: '好刺眼！' }, yell: { t: '抓住四個角，往外拉！', say: '啊啊啊啊——', mad: '啊——不准拉平！' }, bite: { t: '把餅乾屑掃掉！', say: '這一角好好吃～', mad: '我還沒吃完耶！' }, maze: { t: '把考卷拼回去！', say: '咦？我拿反了？', mad: '你怎麼拼得回來！' }
  };
  var ALL = ['hic', 'snot', 'sock', 'lamp', 'yell', 'bite', 'maze'];
  function kind() { /* 和上一次搗蛋一樣的話，換下一招（上一次的記在 prank.k） */ if (force) return force; var k = KIND[G.boss(G.today).n] || 'hic', r = G.store.prank || {}; if (r.k && G.cur && r.s === G.cur.seed) return r.k; return r.k === k ? ALL[(ALL.indexOf(k) + 1) % ALL.length] : k; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function svg(vb, h, c) { return '<svg class="' + (c || '') + '" viewBox="' + vb + '" aria-hidden="true">' + h + '</svg>'; }

  /* ---------- 道具 ---------- */
  var SOCK = [['#ff8a5c', '#ffd9c4'], ['#6fc3ff', '#e2f4ff'], ['#b98cff', '#efe4ff']];
  var ART = {
    sock: function (i) { var c = SOCK[(i || 0) % 3], b = 'M62 14L132 14L132 118Q132 136 118 150L84 186Q58 206 34 186Q14 164 38 142L62 116Z'; return svg('0 -34 160 244', '<g class="pkStk" fill="none" stroke="#8fb83a" stroke-width="6" stroke-linecap="round"><path d="M48 -2q-9 -8 0 -15t0 -13"/><path d="M98 -2q-9 -8 0 -15t0 -13"/><path d="M146 40q-9 -8 0 -15t0 -13"/></g>' + pa(b, c[1], 6) + '<clipPath id="skc' + i + '"><path d="' + b + '"/></clipPath><g clip-path="url(#skc' + i + ')" fill="' + c[0] + '"><path d="M50 44H140V64H50ZM50 82H140V102H50Z"/><circle cx="128" cy="140" r="26"/><circle cx="36" cy="180" r="30"/></g>' + pa(b, 0, 6) + pa('M56 8Q56 2 62 2H132Q138 2 138 8V26Q138 32 132 32H62Q56 32 56 26Z', c[0], 6) + pa('M74 8V26M90 8V26M106 8V26M122 8V26', 0, 3) + pa('M44 160Q52 144 68 152Q78 162 66 172Q50 180 44 160Z', '#ffcfae', 5) + '<path d="M50 162Q54 155 62 157" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="118" r="8" fill="#6d7f2a" opacity=".35"/><circle cx="82" cy="72" r="6" fill="#6d7f2a" opacity=".35"/>'); },
    tissue: svg('0 0 120 110', pa('M14 60L24 26L46 32L60 8L78 28L104 22L100 52L114 74L88 84L78 102L54 90L28 98L30 76Z', '#fff', 5) + pa('M40 50L58 62L52 78M66 38L74 56L92 58', 0, 3, '#c9c3d8') + '<path d="M44 58q14 -14 30 -2q10 14 -8 20q-24 6 -22 -18Z" fill="#a5d84e"/>'),
    hand: svg('0 0 100 120', pa('M38 116Q14 92 10 72Q8 62 17 62Q24 63 30 76L30 20Q30 10 39 10Q48 10 48 20L48 50Q50 44 57 45Q65 46 65 53Q68 48 75 50Q82 52 82 59Q90 56 92 66Q94 92 80 116Z', '#ffe3c9', 6)),
    print: svg('0 0 100 100', '<g fill="#ffc93c" opacity=".9"><ellipse cx="50" cy="66" rx="24" ry="22"/><ellipse cx="20" cy="52" rx="8" ry="14" transform="rotate(-38 20 52)"/><ellipse cx="34" cy="26" rx="7.5" ry="16" transform="rotate(-12 34 26)"/><ellipse cx="51" cy="20" rx="7.5" ry="17"/><ellipse cx="68" cy="25" rx="7.5" ry="16" transform="rotate(12 68 25)"/><ellipse cx="82" cy="40" rx="6.5" ry="13" transform="rotate(26 82 40)"/></g>'),
    cookie: svg('0 0 120 120', pa('M62 8C92 6 114 30 112 60C110 92 88 112 58 112C28 112 8 90 8 60C8 48 12 36 20 27Q30 36 40 27Q50 20 46 10Q54 8 62 8Z', '#d99a4e', 6) + '<g fill="#5b3218"><circle cx="72" cy="36" r="8"/><circle cx="42" cy="58" r="7"/><circle cx="84" cy="66" r="9"/><circle cx="56" cy="88" r="8"/><circle cx="26" cy="76" r="5"/></g><path d="M66 18Q92 20 100 44" fill="none" stroke="#f3c98a" stroke-width="6" stroke-linecap="round"/>'),
    rag: svg('0 0 150 110', pa('M12 26Q40 8 74 22Q110 34 138 14Q132 50 142 92Q110 78 78 92Q44 106 10 88Q20 56 12 26Z', '#8fd3f5', 6) + pa('M34 18L30 94M62 20L58 96M96 26L98 86M122 24L126 84', 0, 5, '#fff') + '<path d="M50 44q22 -18 44 0q14 24 -14 28q-40 4 -30 -28Z" fill="#a5d84e"/>'),
    torch: svg('0 0 150 80', pa('M8 26H74V54H8Z', '#e8372c', 6) + pa('M74 24L104 6H128V74H104L74 56Z', '#ffd23e', 6) + pa('M128 6V74', 0, 9, '#fffbe0') + pa('M30 26V54M50 26V54', 0, 4) + pa('M36 20H50V26H36Z', '#fff', 4)),
    can: svg('0 0 80 110', pa('M14 16H66L72 26V90L64 102H16L8 90V26Z', '#ea5c78', 5) + '<path d="M8 44q32 18 64 0v24q-32 18 -64 0Z" fill="#fff"/>' + pa('M30 12h16', 0, 5) + '<circle cx="24" cy="4" r="5" fill="#8fdcfa"/><circle cx="50" cy="-6" r="7" fill="#8fdcfa"/>'),
    drop: svg('0 0 90 110', pa('M46 8C50 34 82 50 80 78C78 98 62 104 46 104C28 104 12 96 12 76C12 50 44 36 46 8Z', '#a5d84e', 5) + '<ellipse cx="32" cy="70" rx="6" ry="12" fill="#fff" opacity=".8"/>'),
    cord: svg('0 0 80 120', pa('M40 0V34', 0, 5) + pa('M26 34H54L60 50H20Z', '#9fb2c6', 5) + pa('M20 50Q4 72 24 90H56Q76 72 60 50Z', '#ffe48a', 5) + pa('M30 62L50 80M50 62L30 80', 0, 5, '#c98a10')),
    horn: svg('0 0 120 100', pa('M112 36L56 30L16 8V88L56 68L112 62Z', '#8a97e6', 5) + pa('M16 8V88', 0, 8, '#ffd23e') + pa('M70 68V90H86V66', '#ffd23e', 5)),
    sign: svg('0 0 100 110', pa('M46 50H56V108H46Z', '#b9824a', 5) + pa('M4 30L24 10H90V50H24Z', '#5fd3a8', 5) + pa('M76 30H30M42 20L30 30L42 40', 0, 5, '#fff')),
    ball: svg('0 0 130 124', pa('M20 30L44 8L74 14L100 6L120 38L112 66L124 92L96 116L64 108L34 120L10 92L18 62Z', '#fffdf4', 6) + pa('M20 30L52 40L44 8M52 40L74 14M52 40L70 66L120 38M70 66L112 66M70 66L64 108M70 66L18 62M64 108L96 86L124 92M34 120L42 88L10 92', 0, 3, '#b9b2c8') + '<path d="M52 40L70 66L18 62ZM64 108L96 86L70 66Z" fill="#e4dfee" opacity=".8"/>')
  };
  /* 頭目偷偷伸進來的手（手指捏著今天的道具）。畫成從右邊伸進來 */
  function arm(col, k) { return svg('0 0 300 120', pa('M300 66Q220 88 140 62', 0, 46) + pa('M300 66Q220 88 140 62', 0, 36, col) + pa('M150 34C126 22 104 30 100 50C82 44 70 52 78 62C68 68 74 80 86 78C84 90 100 94 110 86C126 98 152 92 156 74Z', col, 5) + pa('M100 50Q110 54 112 62M86 78Q98 76 104 70', 0, 4)) + '<span class="pp">' + ({ hic: ART.can, snot: ART.drop, sock: ART.sock(0), lamp: ART.cord, yell: ART.horn, bite: ART.cookie, maze: ART.sign })[k] + '</span>'; }

  /* 漫畫字：嗝！啪！ */
  function pow(t, x, y, z, c, ms) {
    var e = G.el('<b class="pow" style="font-size:' + z + 'px;color:' + (c || '#ffd23e') + '">' + t + '</b>'); F.layer().appendChild(e); var h = e.offsetWidth / 2 + 8; e.style.left = clamp(x, h, innerWidth - h) + 'px'; e.style.top = Math.max(y, 90) + 'px'; ms = ms || 620; setTimeout(function () { e.remove(); }, ms);
    G.anim(e, [{ transform: 'translate(-50%,-50%) rotate(-9deg) scale(.3)' }, { transform: 'translate(-50%,-50%) rotate(-6deg) scale(1.25)', offset: 0.2 }, { transform: 'translate(-50%,-50%) rotate(-6deg) scale(1)', offset: 0.35 }, { transform: 'translate(-50%,-50%) rotate(-6deg) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%,-70%) rotate(-6deg)', opacity: 0 }], { duration: ms });
  }

  /* =================================================================
     開場
     ================================================================= */
  function open(M) {
    var top = Math.max(0, G.$('.bar').getBoundingClientRect().bottom), f = G.$('.foot'), bot = f ? f.getBoundingClientRect().top : innerHeight, sheet = G.sh.el, t = TXT[M.k];
    var o = G.el('<div class="prk k-' + M.k + '" style="top:' + top + 'px;height:' + (bot - top) + 'px"><div class="prkF"' + (/hic|lamp|bite/.test(M.k) ? ' role="button" aria-label="考卷：' + t.t + '"' : '') + '></div><div class="prkB"><span>' + t.say + '</span><i>' + Mon.svg(M.b, 'smirk', { crown: true }) + '</i></div><div class="prkT"><span class="prkG"><u></u></span><b>' + t.t + '</b><button type="button" class="prkX" aria-label="跳過，直接弄好">跳過</button></div><span class="prkH">' + (M.k === 'hic' ? ART.ring : '') + ART.hand + '</span></div>');
    G.$('#app').appendChild(o); sheet.classList.add('prkBz'); var S = { o: o, f: G.$('.prkF', o), sheet: sheet, small: innerWidth < 600, W: innerWidth, H: bot - top, top: top, boss: G.$('.prkB i', o), M: M, over: false }, h = START[M.k](S) || {}, down = S.down = {}, t0 = Date.now(); S.quiet = t0;
    S.rect = function () { var r = sheet.getBoundingClientRect(); return { x: r.left, y: r.top - top, w: r.width, h: Math.min(r.bottom, bot) - r.top }; };
    S.p = function (v) { G.$('.prkT u', o).style.transform = 'scaleX(' + clamp(v, 0, 1) + ')'; };
    S.say = function (x) { var b = G.$('.prkT b', o); if (b && b.textContent !== x) b.textContent = x; }; // 做到一半換一句：還有幾個、快好了
    S.on = function () { return !S.over && o.isConnected; };
    S.mood = function (m) { Mon.mood(S.boss, m); };
    S.at = function () { var a = F.at(S.boss); return [a[0], a[1]]; };
    S.win = function (fast) { if (S.on()) win(S, h, fast); };
    if (h.go) h.go();
    function pt(e) { return { x: e.clientX, y: e.clientY - top, cx: e.clientX, cy: e.clientY, id: e.pointerId, t: Date.now(), el: e.target }; }
    o.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.prkX') || (e.button || 0) > 0) return; e.preventDefault(); try { o.setPointerCapture(e.pointerId); } catch (x) {} var p = pt(e); down[p.id] = { p: p, l: p, far: 0 }; S.quiet = t0 = Date.now(); if (S.over) return; /* 已經弄好了，還在擦、還在按：吃掉，不要畫進格子 */ o.classList.add('hot'); if (h.down) h.down(p, p.id);
    });
    o.addEventListener('pointermove', function (e) { var d = down[e.pointerId]; if (!d || S.over) return; var p = pt(e); d.far = Math.max(d.far, Math.hypot(p.x - d.p.x, p.y - d.p.y)); t0 = Date.now(); if (h.move) h.move(p, d.l, p.id); d.l = p; });
    function up(e) {
      var d = down[e.pointerId]; if (!d) return; delete down[e.pointerId]; S.quiet = Date.now(); if (S.over) return; var p = pt(e), tp = d.far < 14 && p.t - d.p.t < 260; if (h.up) h.up(p, d, tp);
    }
    o.addEventListener('pointerup', up); o.addEventListener('pointercancel', up); o.addEventListener('contextmenu', function (e) { e.preventDefault(); }); /* 按很久，平板會跳出選單 */ o.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false }); G.$('.prkX', o).onclick = function () { S.win(true); };
    S.scroll = function () { if (scrollY > 60) S.win(true); }; setTimeout(function () { if (S.on()) window.addEventListener('scroll', S.scroll, { passive: true }); }, 400); // 已經捲到下面要寫了，就別擋著
    S.iv = setInterval(function () { if (!o.isConnected) { stop(S); return; } if (!S.over && Date.now() - t0 > 15000) S.win(true); }, 500); now = S;
  }
  function stop(S) { clearInterval(S.iv); clearInterval(S.tick); window.removeEventListener('scroll', S.scroll); if (now === S) now = null; }
  /* 弄好的那一下，手指還在紙上（一直按、一直擦）。先擋著，等手指都離開、安靜半秒，才碰得到格子；手還沒放開就提醒他（最多擋 5 秒，手掌靠著也不會卡住） */
  function guard(S) {
    var o = S.o, t0 = S.quiet = Date.now(), b = G.$('.prkT b', o); S.p(1); function see() { if (Object.keys(S.down).length && !o.classList.contains('prkUp')) { b.textContent = '好了！放開手，開始寫'; o.classList.add('prkUp'); } } see();
    return new Promise(function (ok) { var iv = setInterval(function () { var n = Date.now(); see(); if (o.isConnected && n - t0 < 5000 && (Object.keys(S.down).length || n - S.quiet < 500)) return; clearInterval(iv); o.classList.add('prkGo'); o.classList.remove('prkUp'); ok(); }, 50); });
  }
  /* 弄好了：啪！考卷變乾淨，手一放開就可以寫；頭目在標題旁邊跳腳（碰得穿、不擋格子） */
  async function win(S, h, fast) {
    S.over = true; S.o.classList.add('off'); S.o.classList.remove('hot'); stop(S); note('o'); var free = guard(S); if (h.end) await h.end(fast); if (!S.o.isConnected) return;
    var s = S.sheet, r = S.rect ? S.rect() : null, cx = innerWidth / 2, cy = S.top + S.H * 0.4; s.style.cssText = ''; s.classList.remove('prkO', 'prkBz'); S.f.remove(); F.snd('stamp'); F.snd('hit'); pow('啪！', cx, cy, S.small ? 84 : 128, '#fff', 560);
    G.anim(s, [{ transform: 'scale(1.045)', filter: 'brightness(1.3)' }, { transform: 'scale(.992)' }, { transform: 'none', filter: 'none' }], { duration: 260, easing: 'ease-out' }); [0.12, 0.5, 0.88].forEach(function (k) { F.burst(r.x + r.w * k, cy, { n: 9, spread: 190, colors: ['#ffd23e', '#fff', '#ff7f6a', '#8fdcfa'] }); });
    var B = G.$('.prkB', S.o), i = S.boss; i.style.cssText = ''; Mon.mood(i, 'angry'); G.$('span', B).innerHTML = TXT[S.M.k].mad; B.classList.add('mad'); setTimeout(function () { if (S.o.isConnected) F.snd('up'); }, 90); if (LIT[S.M.k]) LIT[S.M.k](S.M, true);
    Pad.refit(); await F.wait(F.calm ? 900 : 1500); B.classList.add('bye'); await F.wait(280); await free; S.o.remove();
  }
  function rec() { var r = G.store.prank; if (!r || !G.cur || r.s !== G.cur.seed) { var k = kind(); r = G.store.prank = { s: G.cur && G.cur.seed, k: k }; } return r; }
  function note(k) { rec()[k] = 1; G.save(); }

  var START = {
    /* 打嗝：每 0.9 秒跳一下。按住：考卷在手底下越跳越小，他憋氣越憋越鼓，兩秒半以後打出一個大嗝。點一下也算進度（一下約三成），三四下就過 */
    hic: function (S) {
      var held = 0, t = 0, last = 0, next = 350, sq = 0, ck = 0, mark = G.el('<span class="prkP1"><i></i>' + ART.print + '</span>'), z = 0, hide; S.f.appendChild(mark);
      function jump(k) {
        var a = S.at(), d = z++ % 2 ? 1 : -1; F.snd('boing'); F.snd('hit'); pow('嗝！', a[0] - (S.small ? 78 : 130), a[1] + 24, (S.small ? 44 : 66) * k, '#ffd23e'); S.mood('chomp'); setTimeout(function () { if (S.on() && !held) S.mood('smirk'); }, 330);
        G.anim(S.sheet, [{ transform: 'none' }, { transform: 'translateY(9px) scale(1.012,.985)', offset: 0.14 }, { transform: 'translateY(' + -58 * k + 'px) rotate(' + d * 2.4 * k + 'deg) scale(.985,1.012)', offset: 0.44 }, { transform: 'translateY(6px) scale(1.01,.99)', offset: 0.78 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
        G.anim(S.boss, [{ transform: 'none' }, { transform: 'scale(1.25,.7)', offset: 0.14 }, { transform: 'translateY(-26px) scale(.9,1.2)', offset: 0.44 }, { transform: 'scale(1.1,.9)', offset: 0.78 }, { transform: 'none' }], { duration: 520 });
      }
      return {
        go: function () {
          last = Date.now(); S.tick = setInterval(function () {
            if (!S.on()) return; var n = Date.now(), dt = Math.min(80, n - last); last = n;
            if (held) {
              t += dt / 2500; ck += dt; S.p(t); var q = Math.pow(1 - Math.min(1, t), 1.4), y = -40 * q * Math.abs(Math.sin(ck / 170)); /* 越按越不跳 */ S.sheet.style.transform = F.calm ? '' : 'translate(' + ((Math.random() - 0.5) * q * 9).toFixed(1) + 'px,' + (6 + y).toFixed(1) + 'px) rotate(' + (Math.sin(ck / 340) * q * 1.6).toFixed(2) + 'deg) scale(.985)'; S.boss.style.transform = 'scale(' + (1 + t * 0.5).toFixed(3) + ',' + (1 + t * 0.28).toFixed(3) + ')';
              mark.style.setProperty('--p', t * 360 + 'deg'); sq += dt; if (sq > 420 - t * 220) { sq = 0; F.snd('squeak'); F.bump(mark.lastChild, 1.12); } if (t >= 1) S.win();
            } else { next -= dt; if (next <= 0) { next = 900; jump(1 - t * 0.6); } }
          }, 32);
        },
        down: function (p) { held++; clearTimeout(hide); S.say('對！不要放！'); mark.style.left = p.x + 'px'; mark.style.top = p.y + 'px'; mark.classList.add('on'); S.sheet.getAnimations().forEach(function (a) { a.cancel(); }); F.snd('stamp'); S.mood('hug'); sq = 0; },
        up: function (p, d) { var tp = d.far < 40 && p.t - d.p.t < 450; held = Math.max(0, held - 1); if (tp) t += 0.27; mark.style.setProperty('--p', Math.min(1, t) * 360 + 'deg'); S.p(t); if (t >= 1) return S.win(); if (held) return; hide = setTimeout(function () { mark.classList.remove('on'); }, 420); S.say(t > 0.5 ? '快好了，再按住！' : '再按住，不要放！'); S.sheet.style.transform = ''; S.boss.style.transform = ''; next = tp ? 520 : 260; S.mood('smirk'); },
        end: async function (fast) { mark.remove(); if (fast) return; var a = S.at(); S.sheet.style.transform = ''; S.mood('chomp'); F.snd('big'); F.snd('gulp'); pow('嗝～～！', a[0] - 160, a[1] + 60, S.small ? 62 : 108, '#ffd23e', 700); F.shake(S.sheet, 9); await G.anim(S.boss, [{ transform: 'scale(1.5,1.28)' }, { transform: 'scale(1.7,1.4)', offset: 0.2 }, { transform: 'translate(-24px,-10px) scale(.6,1.3) rotate(-20deg)', offset: 0.6 }, { transform: 'none' }], { duration: 480 }); }
      };
    },
    /* 鼻涕：一張畫布，手指擦到哪、透明到哪；擦掉七成，剩下的自己整片滑下去 */
    snot: function (S) {
      var c = document.createElement('canvas'), g, R = S.small ? 50 : 74, r, cells = [], n0, W, H, lx, tis = G.el('<span class="prkS">' + ART.tissue + '</span>'), run = 0, si = 0; c.setAttribute('aria-label', '鼻涕，用手指擦掉'); c.className = 'goo';
      function path(off) { // 上面黏在考卷頂端，下面一條一條長短不一
        var L = [0.62, 0.86, 0.5, 0.74, 0.95, 0.6, 0.8], n = S.small ? 5 : 7, w = r.w * 0.94 / n, x = r.x + r.w * 0.03, y0 = r.y + 6 + off, i, e, a; g.beginPath(); g.moveTo(x, y0 + 30); g.quadraticCurveTo(x, y0, x + 40, y0); g.lineTo(x + w * n - 40, y0); g.quadraticCurveTo(x + w * n, y0, x + w * n, y0 + 30);
        for (i = n - 1; i >= 0; i--) { e = r.h * L[i] * 0.86 + off; a = r.h * 0.36 + off; g.bezierCurveTo(x + w * (i + 1), a, x + w * (i + 0.9), e, x + w * (i + 0.5), e); g.bezierCurveTo(x + w * (i + 0.1), e, x + w * (i + 0.16), a + 12, x + w * i, i ? a - 8 : y0 + 40); } g.closePath();
      }
      function rub(a, b) {
        g.globalCompositeOperation = 'destination-out'; g.lineWidth = R * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + 0.1, b.y); g.stroke(); var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
        cells = cells.filter(function (q) { var k = clamp(((q[0] - a.x) * dx + (q[1] - a.y) * dy) / L, 0, 1), x = a.x + dx * k - q[0], y = a.y + dy * k - q[1]; return x * x + y * y > R * R; }); var v = 1 - cells.length / n0; S.p(v / 0.7); if (v > 0.12) S.say(v > 0.42 ? '快好了！' : '對！繼續擦！'); if (v >= 0.7) S.win();
      }
      function wipe(p, l) { tis.style.left = p.x + 'px'; tis.style.top = p.y + 'px'; tis.style.transform = 'translate(-50%,-50%) rotate(' + clamp((p.x - l.x) * 1.6, -30, 30).toFixed(0) + 'deg)'; run += Math.hypot(p.x - l.x, p.y - l.y); if (run > 110) { run = 0; F.snd(si++ % 3 ? 'swish' : 'squeak'); if (si % 2) F.burst(p.cx, p.cy, { n: 4, colors: ['#a5d84e', '#c9ec86', '#7fb52f'], spread: 60, size: 13, ms: 600 }); } rub(l, p); }
      return {
        go: function () {
          r = S.rect(); W = c.width = S.W; H = c.height = S.H; S.f.appendChild(c); S.f.appendChild(tis); g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, H), i, y, x; gr.addColorStop(0, 'rgba(196,232,120,.95)'); gr.addColorStop(1, 'rgba(142,201,62,.95)'); path(0); g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.save(); path(0); g.clip(); g.lineWidth = 22; g.strokeStyle = 'rgba(96,150,30,.4)'; path(-6); g.stroke();
          g.fillStyle = 'rgba(255,255,255,.75)'; for (i = 0; i < 16; i++) { g.beginPath(); g.ellipse(r.x + r.w * ((i * 0.37 + 0.09) % 0.9 + 0.04), r.y + r.h * ((i * 0.23) % 0.52 + 0.05), 6 + i % 4 * 4, 12 + i % 3 * 9, 0.2, 0, 7); g.fill(); } g.strokeStyle = 'rgba(74,120,20,.5)'; g.lineWidth = 4; for (i = 0; i < 7; i++) { g.beginPath(); g.arc(r.x + r.w * ((i * 0.29 + 0.14) % 0.9), r.y + r.h * ((i * 0.17 + 0.1) % 0.44), 9 + i % 3 * 6, 0, 7); g.stroke(); } g.restore();
          path(0); for (y = 12; y < H; y += 24) for (x = 12; x < W; x += 24) if (g.isPointInPath(x, y)) cells.push([x, y]); n0 = cells.length || 1; F.snd('splat'); G.anim(c, [{ transform: 'translateY(-70%) scaleY(.4)' }, { transform: 'scaleY(1.08)', offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' }); setTimeout(function () { S.mood('scared'); F.shake(S.sheet, 6); }, 380);
        },
        down: function (p) { tis.classList.add('on'); wipe(p, p); }, move: wipe, up: function () { tis.classList.remove('on'); },
        end: async function () { tis.remove(); F.snd('splat'); await G.anim(c, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(16px) scaleY(1.05)', offset: 0.25 }, { transform: 'translateY(' + S.H + 'px) scaleY(1.2)', opacity: 0.8 }], { duration: 380, easing: 'ease-in' }); }
      };
    },
    /* 臭襪：拖著甩出去，或用手指一彈。彈中頭目，襪子會掛在他頭上 */
    sock: function (S) {
      var l = [], z = 5;
      function fling(k, vx, vy) {
        if (k.off) return; k.off = true; var v = Math.hypot(vx, vy) || 1, a = S.at(), me = F.at(k.e), bx = a[0] - me[0], by = a[1] - me[1], hit = (vx * bx + vy * by) / (v * Math.hypot(bx, by)) > 0.95, D = S.W + S.H; F.snd('swish'); F.snd('boing'); F.burst(me[0], me[1], { n: 8, colors: ['#8fb83a', '#c9ec86', '#dfe8b0'], spread: 120 });
        var to = hit ? 'translate(' + (k.x + bx) + 'px,' + (k.y + by + 6) + 'px) rotate(200deg) scale(.5)' : 'translate(' + (k.x + vx / v * D) + 'px,' + (k.y + vy / v * D) + 'px) rotate(' + (vx < 0 ? -720 : 720) + 'deg)', n = l.filter(function (q) { return !q.off; }).length; S.p(1 - n / 3); if (n) S.say('還有 ' + n + ' 隻！');
        G.anim(k.e, [{ transform: k.e.style.transform }, { transform: to }], { duration: hit ? 300 : 520, easing: hit ? 'ease-in' : 'ease-out' }).then(function () { k.e.remove(); if (hit && S.o.isConnected && !G.$('.onHead', S.boss)) { F.snd('splat'); S.boss.appendChild(G.el('<span class="onHead">' + ART.sock(k.i) + '</span>')); S.mood('scared'); F.shake(S.boss, 10); } }); if (F.calm) k.e.remove(); if (!n) setTimeout(function () { S.win(); }, F.calm ? 0 : 330);
      }
      function put(k, r) { k.e.style.transform = 'translate(' + k.x + 'px,' + k.y + 'px) rotate(' + r + 'deg)'; }
      return {
        go: function () {
          var r = S.rect(), w = S.small ? 148 : 252, A = S.small ? [[0.3, 0.3, -16], [0.72, 0.42, 10], [0.4, 0.68, 24]] : [[0.22, 0.35, -16], [0.72, 0.42, 9], [0.42, 0.7, 26]]; S.solid = 0;
          A.forEach(function (a, i) { var e = G.el('<button type="button" class="sk" style="width:' + w + 'px;left:' + (r.x + r.w * a[0] - w / 2) + 'px;top:' + (r.y + r.h * a[1] - w * 0.7) + 'px" aria-label="第 ' + (i + 1) + ' 隻臭襪子">' + ART.sock(i) + '</button>'), k = { e: e, x: 0, y: 0, a: a[2], i: i }; e._k = k; S.f.appendChild(e); l.push(k); put(k, k.a); G.anim(e, [{ transform: 'translate(40px,-' + S.H + 'px) rotate(200deg)' }, { transform: 'rotate(' + (k.a + 10) + 'deg) scale(1.12,.86)', offset: 0.8 }, { transform: 'rotate(' + k.a + 'deg)' }], { duration: 420, delay: i * 130, fill: 'backwards', easing: 'ease-in' }); setTimeout(function () { if (S.on()) F.snd('splat'); }, 330 + i * 130); });
        },
        down: function (p, id) { var b = document.elementsFromPoint(p.cx, p.cy).map(function (e) { return e.closest && e.closest('.sk'); }).filter(Boolean)[0]; if (!b || b._k.off) return; var k = p.k = b._k; k.id = id; k.vx = k.vy = 0; k.t = p.t; b.style.zIndex = z++; b.classList.add('up'); F.snd('squeak'); },
        move: function (p, q, id) { var k = l.filter(function (x) { return x.id === id && !x.off; })[0]; if (!k) return; var dt = Math.max(8, p.t - k.t), dx = p.x - q.x, dy = p.y - q.y; k.t = p.t; k.vx = k.vx * 0.5 + dx / dt * 0.5; k.vy = k.vy * 0.5 + dy / dt * 0.5; k.x += dx; k.y += dy; put(k, k.a + clamp(k.vx * 22, -50, 50)); },
        up: function (p, d, tp) { var k = d.p.k; if (!k) return; k.id = null; k.e.classList.remove('up'); var c = F.at(k.e); if (tp) return fling(k, (c[0] - p.cx) || 1, c[1] - p.cy - 60); if (p.t - k.t > 90) k.vx = k.vy = 0; if (Math.hypot(k.vx, k.vy) > 0.25) fling(k, k.vx, k.vy); else if (Math.hypot(k.x, k.y) > 55 /* 拖一點點也甩得掉 */) fling(k, k.x, k.y); else { F.snd('squeak'); put(k, k.a); G.anim(k.e.firstChild, [{ transform: 'scale(1.1,.85)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], { duration: 260 }); } },
        end: function (fast) { if (fast) l.forEach(function (k) { if (!k.off) fling(k, k.a < 0 ? -1 : 1, -0.6); }); return F.wait(fast && !F.calm ? 260 : 0); }
      };
    },
    /* 賴床：關燈躲起來睡覺，聽得到打呼（Z）。手指照到他，他就醒了 */
    lamp: function (S) {
      var dk = G.el('<div class="prkD"><i></i></div>'), at = null, b = null, spot = null, hit = 0;
      function light(p) { if (!spot) return; at = p; dk.firstChild.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; dk.classList.add('on'); }
      return {
        go: function () {
          G.$('.prkB', S.o).appendChild(G.el('<em class="cord">' + ART.cord + '</em>')); setTimeout(function () {
            if (!S.on()) return; F.snd('cork'); F.snd('stamp'); G.$('.cord', S.o).remove(); S.f.appendChild(dk); G.$('.prkB', S.o).classList.add('hid'); S.o.classList.add('dark'); var A = [[0.24, 0.6], [0.66, 0.74], [0.38, 0.36], [0.76, 0.5]][(G.cur.seed || 0) % 4], r = S.rect(); spot = { x: r.x + r.w * A[0], y: r.y + r.h * A[1] };
            b = G.el('<span class="pkZz" style="left:' + spot.x + 'px;top:' + spot.y + 'px">' + Mon.svg(S.M.b, 'sleep', { crown: true }) + '</span>'); S.f.insertBefore(b, dk); S.f.appendChild(G.el('<span class="zt" style="left:' + (spot.x + 40) + 'px;top:' + (spot.y - 90) + 'px"><i>Z</i><i>z</i><i>z</i></span>'));
            var n = 0; S.tick = setInterval(function () { if (!S.on()) return; if (n++ % 12 === 3) F.snd('hug'); if (at && Math.hypot(at.x - spot.x, at.y - spot.y) < (S.small ? 78 : 112)) { if (++hit === 1) { S.say('找到了！照住他！'); Mon.mood(b, 'scared'); F.snd('wake'); F.shake(b, 6); } S.p(hit / 5); if (hit > 4) S.win(); } else if (hit) { hit = 0; Mon.mood(b, 'sleep'); S.p(0); S.say(TXT.lamp.t); } }, 90);
          }, F.calm ? 200 : 750);
        },
        down: light, move: light,
        end: async function (fast) { S.f.querySelectorAll('.zt').forEach(function (x) { x.remove(); }); var c = G.$('.cord', S.o); if (c) c.remove(); if (b && !fast) { Mon.mood(b, 'scared'); F.snd('squeak'); await G.anim(b, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-90%) scale(.85,1.25)' }, { transform: 'translate(' + (innerWidth - spot.x - 90) + 'px,' + -spot.y + 'px) scale(.7) rotate(300deg)' }], { duration: 420, easing: 'ease-in' }); } S.o.classList.remove('dark'); G.$('.prkB', S.o).classList.remove('hid'); }
      };
    },
    /* 尖叫：考卷皺成一團。四個角各拉一下，拉到底就黏住 */
    yell: function (S) {
      var p = [0, 0, 0, 0], shown = [0, 0, 0, 0], r, w, h, k = [], fa, rnd = [0.5, 0.95, 0.2, 0.75, 0.35, 0.85, 0.1, 0.6, 0.9, 0.3, 0.7, 0.15], sgn = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      function sum(a) { return (a[0] + a[1] + a[2] + a[3]) / 4; }
      function geo(i, a) { var s = 0.5 + sum(a) * 0.5, rot = (1 - sum(a)) * -0.16, q = 0.8 + a[i] * 0.2, x = sgn[i][0] * w / 2 * q * s, y = sgn[i][1] * h / 2 * q * s; return [r.x + w / 2 + x * Math.cos(rot) - y * Math.sin(rot), r.y + h / 2 + x * Math.sin(rot) + y * Math.cos(rot)]; }
      function draw(a) {
        var m = sum(a), pts = [], i, j, q, t, A, B, d; for (i = 0; i < 4; i++) { j = (i + 1) % 4; q = 0.8 + a[i] * 0.2; t = 0.8 + a[j] * 0.2; A = [w / 2 * (1 + sgn[i][0] * q), h / 2 * (1 + sgn[i][1] * q)]; B = [w / 2 * (1 + sgn[j][0] * t), h / 2 * (1 + sgn[j][1] * t)]; pts.push(A); for (d = 1; d < 6; d++) { var e = (rnd[(i * 5 + d) % 12] - 0.2) * (1 - (a[i] + a[j]) / 2) * 74, x = A[0] + (B[0] - A[0]) * d / 6, y = A[1] + (B[1] - A[1]) * d / 6; pts.push(i % 2 ? [x - sgn[i][0] * e, y] : [x, y - sgn[i][1] * e]); } }
        S.sheet.style.transform = 'rotate(' + ((1 - m) * -0.16 * 180 / PI).toFixed(2) + 'deg) scale(' + (0.5 + m * 0.5).toFixed(3) + ')'; S.sheet.style.clipPath = 'polygon(' + pts.map(function (z) { return z[0].toFixed(0) + 'px ' + z[1].toFixed(0) + 'px'; }).join(',') + ')'; fa.style.opacity = 1 - m; k.forEach(function (e, i) { var g = geo(i, a); e.style.transform = 'translate(' + g[0] + 'px,' + g[1] + 'px)'; });
      }
      function set(i, v) { v = clamp(v, 0, 1); if (v > 0.55) v = 1; if (v === 1 && p[i] < 1) { var lf = p.filter(function (x) { return x < 1; }).length - 1; if (lf) S.say('還有 ' + lf + ' 個角！'); k[i].classList.add('ok'); k[i]._id = null; F.combo(p.filter(function (x) { return x === 1; }).length * 2); F.snd('stamp'); var g = geo(i, p); F.burst(g[0], g[1] + S.top, { n: 8, spread: 80, colors: ['#fff', '#ffd23e'] }); F.shake(S.boss, 8); } p[i] = Math.max(p[i], v); S.p(sum(p)); }
      return {
        go: function () {
          r = S.rect(); w = r.w; h = r.h; S.sheet.style.transformOrigin = w / 2 + 'px ' + h / 2 + 'px'; var i, a = [], c = 6, R = 7, x, y, H = ''; for (y = 0; y <= R; y++) for (x = 0; x <= c; x++) a.push([w * (x + (x % c && y % R ? rnd[(x * 5 + y * 3) % 12] - 0.5 : 0) * 0.9) / c, h * (y + (x % c && y % R ? rnd[(x * 3 + y * 7) % 12] - 0.5 : 0) * 0.9) / R]);
          for (y = 0; y < R; y++) for (x = 0; x < c; x++) { i = y * (c + 1) + x; [[i, i + 1, i + c + 1], [i + 1, i + c + 2, i + c + 1]].forEach(function (t, z) { var v = rnd[(i * 5 + z * 7) % 12]; H += '<path d="M' + t.map(function (n) { return a[n][0].toFixed(0) + ' ' + a[n][1].toFixed(0); }).join('L') + 'Z" fill="' + (v > 0.55 ? '#3d2c66' : '#fff') + '" fill-opacity="' + (v > 0.55 ? (v - 0.45) * 0.8 : 0.1 + v * 0.5).toFixed(2) + '" stroke="#5b4a86" stroke-opacity=".45" stroke-width="2"/>'; }); }
          fa = G.el('<svg class="prkC" viewBox="0 0 ' + w + ' ' + h + '" style="width:' + w + 'px;height:' + h + 'px">' + H + '</svg>'); S.sheet.appendChild(fa); for (i = 0; i < 4; i++) { k[i] = G.el('<button type="button" class="kn" aria-label="考卷的第 ' + (i + 1) + ' 個角"><i>' + ART.arrow + '</i></button>'); k[i].firstChild.style.rotate = [-135, -45, 45, 135][i] + 'deg'; k[i]._i = i; S.f.appendChild(k[i]); }
          S.mood('chomp'); F.snd('big'); var at = S.at(); pow('啊啊啊！', at[0] - 180, at[1] + 60, S.small ? 56 : 96, '#c9b8ff', 700); shown = [1, 1, 1, 1]; draw(shown); var t0 = Date.now(), go = true;
          (function loop() { if (!S.on()) return; var e = Math.min(1, (Date.now() - t0) / 380); if (go) { shown = shown.map(function () { return F.calm ? 0 : 1 - e * e; }); if (e >= 1) go = false; } else { var mv = false; shown = shown.map(function (v, i) { if (Math.abs(p[i] - v) > 0.002) { mv = true; return v + (p[i] - v) * 0.4; } return p[i]; }); if (!mv && sum(p) === 1) { S.win(); return; } } draw(shown); requestAnimationFrame(loop); })();
        },
        down: function (q, id) { var b, best = 130; k.forEach(function (e, i) { var g = geo(i, shown), d = Math.hypot(g[0] - q.x, g[1] - q.y); if (p[i] < 1 && d < best) { best = d; b = i; } }); if (b == null) return; q.i = b; k[b]._id = id; F.snd('page'); S.mood('scared'); },
        move: function (q, l, id) { k.forEach(function (e, i) { if (e._id !== id) return; var d = (q.x - l.x) * sgn[i][0] / (w * 0.34) + (q.y - l.y) * sgn[i][1] / (h * 0.34); if (Math.random() < 0.12) F.snd('page'); set(i, p[i] + d * 0.95); }); },
        up: function (q, d, tp) { var i = d.p.i; if (i == null) return; k[i]._id = null; if (tp) set(i, 1); },
        end: function () { if (fa) fa.remove(); }
      };
    },
    /* 貪吃：餅乾屑，手指掃過去就飛走 */
    bite: function (S) {
      var l = [], n0, sn = 0;
      function sweep(p, q) {
        var R = S.small ? 54 : 80, dx = p.x - q.x, dy = p.y - q.y, v = Math.hypot(dx, dy), c = 0; l = l.filter(function (k) {
          var t = clamp(((k.x - q.x) * dx + (k.y - q.y) * dy) / (v * v || 1), 0, 1), x = k.x - q.x - dx * t, y = k.y - q.y - dy * t; if (Math.hypot(x, y) > R + k.r * 0.4) return true; c++; var a = v > 2 ? Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9 : Math.atan2(y, x), D = 260 + Math.random() * 260;
          G.anim(k.e, [{ transform: 'none', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * D * 0.7 + 'px,' + (Math.sin(a) * D * 0.7 - 50) + 'px) rotate(300deg)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + Math.cos(a) * D + 'px,' + (Math.sin(a) * D + 160) + 'px) rotate(560deg)', opacity: 0 }], { duration: 480, easing: 'ease-out' }).then(function () { k.e.remove(); }); return false;
        }); if (c) { F.snd(sn++ % 2 ? 'swish' : 'pop'); var v = (1 - l.length / n0) / 0.76; S.p(v); if (v > 0.6) S.say('快好了！'); if (v >= 1) S.win(); }
      }
      return {
        go: function () {
          var r = S.rect(), n = S.small ? 24 : 34, i, z, k; S.mood('chew'); F.snd('chomp'); for (i = 0; i < n; i++) { z = i % 9 === 4 ? (S.small ? 84 : 124) : 24 + (i * 7) % 5 * 9; k = { x: r.x + r.w * (0.06 + 0.88 * ((i * 0.7549 + 0.13) % 1)), y: r.y + r.h * (0.17 + 0.76 * ((i * 0.5698 + 0.07) % 1)), r: z / 2 }; k.e = G.el('<span class="pkCr" style="left:' + (k.x - z / 2) + 'px;top:' + (k.y - z / 2) + 'px;width:' + z + 'px;rotate:' + i * 67 % 360 + 'deg">' + (z > 80 ? ART.cookie : ART.crumb(i)) + '</span>'); S.f.appendChild(k.e); l.push(k); G.anim(k.e, [{ transform: 'translate(' + (S.W * 0.9 - k.x) + 'px,' + -k.y + 'px) scale(.2)' }, { transform: 'none' }], { duration: 300 + i * 9, delay: 120, fill: 'backwards', easing: 'ease-out' }); } n0 = n;
          if (!F.calm) S.tick = setInterval(function () { if (S.on()) { F.snd('chomp'); F.bump(S.boss, 1.12); } }, 1700);
        },
        down: function (p) { sweep(p, p); }, move: sweep, end: function (fast) { if (l.length) F.snd('swish'); return Promise.all(l.map(function (k) { return G.anim(k.e, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-' + S.W + 'px,-60px) rotate(-400deg)', opacity: 0 }], { duration: 280, easing: 'ease-in' }); })); }
      };
    },
    /* 迷路：撕成四片。拖回去，離家越近轉得越正，靠近了就吸過去 */
    maze: function (S) {
      var r, l = [], z = 10;
      function put(k) { k.e.style.transform = 'translate(' + k.x.toFixed(1) + 'px,' + k.y.toFixed(1) + 'px) rotate(' + k.a.toFixed(1) + 'deg) scale(' + k.s.toFixed(3) + ')'; }
      function home(k) { k.ok = true; k.id = null; k.x = k.y = k.a = 0; k.s = 1; k.e.classList.add('ok'); k.e.style.zIndex = 1; k.e.classList.remove('up'); put(k); var n = l.filter(function (q) { return q.ok; }).length, c = [r.x + k.cx, r.y + k.cy + S.top]; F.snd('stamp'); F.combo(n * 2); F.burst(c[0], c[1], { n: 10, spread: 120, colors: ['#fff', '#ffd23e'] }); F.shake(S.boss, 7); S.p(n / 4); if (n < 4) S.say('還有 ' + (4 - n) + ' 片！'); if (n === 4) setTimeout(function () { S.win(); }, F.calm ? 0 : 200); }
      return {
        go: function () {
          r = S.rect(); var w = r.w, h = r.h, mx = w * 0.52, my = h * 0.47, j = [0, 16, -12, 14, -9, 11, 0]; function edge(a, b) { return j.map(function (d, i) { var t = i / 6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return a[0] === b[0] ? [x + d, y] : [x, y + d]; }); }
          var C = [mx, my], up = edge([mx, 0], C), dn = edge(C, [mx, h]), lf = edge([0, my], C), rt = edge(C, [w, my]), rv = function (a) { return a.slice().reverse(); }, P = [[[0, 0]].concat(up, rv(lf)), [[w, 0]].concat(rv(rt), rv(up)), [[w, h]].concat(rv(dn), rt), [[0, h]].concat(lf, dn)], T = [[0.66, 0.62, 158], [0.3, 0.72, -28], [0.32, 0.27, 34], [0.7, 0.24, -152]], bk = G.el('<svg class="slot" viewBox="0 0 ' + w + ' ' + h + '" style="left:' + r.x + 'px;top:' + r.y + 'px;width:' + w + 'px;height:' + h + 'px">' + P.map(function (q) { return '<path d="M' + q.map(function (v) { return v.map(Math.round).join(' '); }).join('L') + 'Z"/>'; }).join('') + '</svg>'), base = S.sheet.cloneNode(true); S.f.appendChild(bk);
          base.querySelectorAll('canvas,.rub').forEach(function (c) { c.remove(); }); [].slice.call(base.children).forEach(function (c, i) { if (S.sheet.children[i].offsetTop > h) c.remove(); }); base.style.cssText = 'margin:0;max-width:none;width:' + w + 'px;height:' + h + 'px;overflow:hidden;box-shadow:none;pointer-events:none'; base.querySelectorAll('svg.mon').forEach(function (m) { m.classList.add('still'); });
          P.forEach(function (q, i) {
            var cx = [mx / 2, (w + mx) / 2, (w + mx) / 2, mx / 2][i], cy = [my / 2, my / 2, (h + my) / 2, (h + my) / 2][i], e = G.el('<div class="pc" style="left:' + r.x + 'px;top:' + r.y + 'px;width:' + w + 'px;height:' + h + 'px;transform-origin:' + cx + 'px ' + cy + 'px"><div role="button" aria-label="第 ' + (i + 1) + ' 片考卷" style="clip-path:polygon(' + q.map(function (v) { return v[0].toFixed(0) + 'px ' + v[1].toFixed(0) + 'px'; }).join(',') + ')"></div></div>'), k = { e: e, cx: cx, cy: cy, x: w * T[i][0] - cx, y: h * T[i][1] - cy, a: T[i][2], a0: T[i][2], s: 0.62 }; k.d0 = Math.hypot(k.x, k.y); e.firstChild.appendChild(i < 3 ? base.cloneNode(true) : base); e._k = k; e.style.zIndex = z++; S.f.appendChild(e); l.push(k); put(k); G.anim(e, [{ transform: 'none' }, { transform: 'translate(' + (i % 3 ? 14 : -14) + 'px,' + (i < 2 ? -14 : 14) + 'px)', offset: 0.35 }, { transform: e.style.transform }], { duration: 560, easing: 'ease-in-out' });
          }); S.sheet.classList.add('prkO'); F.snd('page'); F.snd('hit'); F.snd('swish');
        },
        down: function (p, id) { var e = p.el.closest && p.el.closest('.pc'); if (!e || e._k.ok) return; var k = p.k = e._k; k.id = id; e.style.zIndex = z++; e.classList.add('up'); F.snd('page'); },
        move: function (p, q, id) { l.forEach(function (k) { if (k.id !== id || k.ok) return; k.x += p.x - q.x; k.y += p.y - q.y; var d = clamp(Math.hypot(k.x, k.y) / k.d0, 0, 1); k.a = k.a0 * d; k.s = 1 - 0.38 * d; put(k); if (Math.hypot(k.x, k.y) < (S.small ? 72 : 120)) home(k); }); },
        up: function (p, d, tp) { var k = d.p.k; if (!k || k.ok) return; k.id = null; k.e.classList.remove('up'); if (tp) { if (k.tp) return home(k); k.tp = 1; k.x *= 0.45; k.y *= 0.45; k.a *= 0.3; k.a0 *= 0.3; k.s = 0.82; put(k); F.snd('swish'); } else if (Math.hypot(k.x, k.y) < (S.small ? 110 : 190)) home(k); else F.snd('page'); },
        end: function (fast) { if (fast) l.forEach(function (k) { if (!k.ok) { k.x = k.y = k.a = 0; k.s = 1; put(k); } }); }
      };
    }
  };
  ART.ring = '<svg class="prkR" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="b" cx="60" cy="60" r="50" transform="rotate(-90 60 60)"/></svg>';
  ART.arrow = svg('0 0 60 60', pa('M12 30H46M32 14L48 30L32 46', 0, 13) + pa('M12 30H46M32 14L48 30L32 46', 0, 6, '#ffd23e'));
  ART.crumb = function (i) { return svg('0 0 40 40', pa(['M8 14L20 5L33 12L35 27L22 35L7 28Z', 'M6 20L16 6L31 9L34 24L24 34L10 32Z', 'M10 8L28 6L35 20L26 34L9 30L5 18Z'][i % 3], ['#d99a4e', '#e8b26a', '#c9843a'][i % 3], 4) + '<circle cx="' + (17 + i % 3 * 3) + '" cy="20" r="4" fill="#5b3218"/>'); };

  /* =================================================================
     留在考卷上的：缺一角（貪吃）、筆尖的光（賴床）
     ================================================================= */
  function bitten() {
    var s = G.sh.el, b = G.$('.scoreBox', s); if (!b) return; var W = s.offsetWidth - 8 - (b.offsetLeft - 16), H = b.offsetTop + b.offsetHeight + 9, n = 4, d = 'M0 0', i; for (i = 0; i < n; i++) d += 'Q' + (W * (i / n * 0.3 - 0.07)).toFixed(0) + ' ' + (H * (i + 0.62) / n).toFixed(0) + ' ' + (W * (i + 1) / n * 0.3).toFixed(0) + ' ' + (H * (0.22 + (i + 1) / n * 0.62)).toFixed(0); for (i = 0; i < n; i++) d += 'Q' + (W * (0.3 + 0.7 * (i + 0.4) / n)).toFixed(0) + ' ' + (H * 1.08).toFixed(0) + ' ' + (W * (0.3 + 0.7 * (i + 1) / n)).toFixed(0) + ' ' + (H * (i === n - 1 ? 0.98 : 0.86)).toFixed(0);
    s.appendChild(G.el('<svg class="prkBite" viewBox="0 0 ' + W + ' ' + H + '" style="width:' + W + 'px;height:' + H + 'px"><path d="' + d + 'V-6H0Z" fill="#261d42"/><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/></svg>'));
  }
  G.on('score', async function () { // 分數沒地方寫：頭目被打到吐出來，黏回去
    var c = G.$('.prkBite'), me = G.cur; if (!c) return; var b = G.$('.scoreBox', G.sh.el), W = c.clientWidth, H = c.clientHeight, k = G.el('<div class="nosy prkSpit"><i>' + Mon.svg(G.boss(G.today), 'hug', { crown: true }) + '</i></div>'); document.body.appendChild(k); F.snd('gulp');
    await G.anim(k.firstChild, [{ transform: 'none' }, { transform: 'scale(1.3,.8)' }, { transform: 'scale(.85,1.2)' }, { transform: 'scale(1.35,.85)' }, { transform: 'none' }], { duration: 520 }); if (G.cur !== me || !c.isConnected) { k.remove(); return; } Mon.mood(k, 'chomp'); F.snd('splat'); pow('噗！', innerWidth * 0.5, 150, innerWidth < 600 ? 54 : 84, '#fff', 520);
    var n = G.el('<div style="width:' + W + 'px;height:' + H + 'px;background:#fffdf7;border:4px solid ' + INK + ';border-radius:8px 0 0 60px;box-sizing:border-box;padding:12% 12% 22% 20%"><div class="bitS">得分</div></div>'); await F.fly(n, k.firstChild, c, { ms: 360, arc: 40, from: 0.2, spin: 360 }); k.classList.add('bye'); setTimeout(function () { k.remove(); }, 260); if (!c.isConnected) return; c.remove(); F.snd('stamp'); F.bump(b, 1.12); b.appendChild(G.el('<i class="pkTape"></i>')); b.appendChild(G.el('<i class="pkTape b"></i>')); await F.wait(F.calm ? 60 : 200);
  });

  /* 考卷分成幾塊（標題、每一大題），一塊一片黑。筆尖附近的那幾塊才會跟著算光，其他的只是一片淡淡的黑，寫字不會變鈍 */
  var dark = null;
  function lampOn(s) { return s.items.length && G.sh.q.filter(function (q) { return G.sh.paper.secs[q.sec] === s; }).every(function (q) { return q.pads.every(function (p) { return !p.empty(); }); }); }
  function dim(M) {
    var sh = G.sh, secs = sh.paper.secs; if (dark) dark.off(); dark = { l: secs.map(function (s) { return { s: s, e: G.el('<i class="dk"><i></i></i>') }; }), x: 0, y: 0, raf: 0 }; dark.l.unshift({ e: G.el('<i class="dk"><i></i></i>') }); var D0 = dark, R = innerWidth < 600 ? 250 : 340;
    function lay() { D0.l.forEach(function (d, i) { var a = i ? d.s.el.offsetTop - 6 : 0, n = D0.l[i + 1], b = n ? n.s.el.offsetTop - 6 : sh.el.clientHeight; d.t = a; d.h = b - a; d.e.style.top = a + 'px'; d.e.style.height = d.h + 'px'; }); move(); }
    function move() { D0.raf = 0; D0.l.forEach(function (d) { var y = D0.y - d.t, near = y > -R && y < d.h + R; d.e.classList.toggle('near', near); if (near) d.e.firstChild.style.transform = 'translate(' + D0.x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)'; }); }
    function to(e) { if (!D0.l.length || e.type === 'pointermove' && !e.buttons && e.pointerType !== 'mouse') return; var r = sh.el.getBoundingClientRect(); if (e.clientY > innerHeight - 90 || e.target.closest && e.target.closest('.pnBg')) return; D0.x = e.clientX - r.left - 4; D0.y = e.clientY - r.top - 4; if (!D0.raf) D0.raf = requestAnimationFrame(move); }
    D0.off = function () { document.removeEventListener('pointermove', to); document.removeEventListener('pointerdown', to); window.removeEventListener('resize', lay); if (dark === D0) dark = null; };
    D0.check = function (say) { var some = D0.l.some(function (d) { return d.s && !lampOn(d.s); }); /* 每一大題都亮了，標題那塊也要亮 */ D0.l = D0.l.filter(function (d) { if (d.s ? !lampOn(d.s) : some) return true; d.e.classList.add('lit'); setTimeout(function () { d.e.remove(); }, 500); if (say && d.s) { var h = G.$('h2', d.s.el), b = G.el('<i class="pkBulb">' + ART.bulb + '</i>'); h.appendChild(b); F.snd('cork'); F.snd('magic'); var a = F.at(b); F.burst(a[0], a[1], { n: 10, colors: ['#ffe48a', '#ffd23e', '#fff'], spread: 90 }); } return false; }); };
    D0.l.forEach(function (d) { sh.el.appendChild(d.e); }); var b0 = sh.q[0].pads[0].el.getBoundingClientRect(), r0 = sh.el.getBoundingClientRect(), nx = sh.q.filter(function (q) { return !sh.done(q); })[0]; if (nx) b0 = nx.pads[0].el.getBoundingClientRect(); D0.x = b0.left - r0.left + b0.width / 2; D0.y = b0.top - r0.top + b0.height / 2; D0.check(false); lay(); if (!G.$('.nsos', sh.el)) /* 有人等著被救：那一行字要留著 */ G.$('.head h1 small', sh.el).textContent = '燈壞了，筆尖會發亮！';
    document.addEventListener('pointermove', to, { passive: true }); document.addEventListener('pointerdown', to, { passive: true }); window.addEventListener('resize', lay);
  }
  ART.bulb = svg('0 0 60 70', pa('M30 5C46 5 55 17 53 30C52 40 43 44 42 52H18C17 44 8 40 7 30C5 17 14 5 30 5Z', '#ffe14d', 5) + pa('M20 60H40', 0, 7, '#6d6480') + '<path d="M20 26Q22 16 31 15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>');
  var KEEP = { bite: bitten }, LIT = { lamp: dim }; // KEEP：考卷一畫好就在；LIT：開場弄完才開始

  /* =================================================================
     中途：伸一隻手進來
     ================================================================= */
  /* 筆停下來多久了 */
  var pen = 0, press = false; ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function (e) { if (n === 'pointermove' && !e.buttons) return; if (n !== 'pointermove') press = n === 'pointerdown'; pen = Date.now(); }, { passive: true, capture: true }); });
  function still(ms) { return !press && Date.now() - pen > ms; }
  function begun() { return press || G.sh.q.some(function (q) { return q.pads.some(function (p) { return !p.empty(); }); }); } // 已經動筆了
  /* 找一塊空的地方：不能碰到任何一格，也不能碰到還沒寫完的題目 */
  function place(w, h) {
    var z = G.$('.zoomer:not(.bye) .pn'); if (z) { var zt = z.getBoundingClientRect().top - h - 14; return zt > 50 ? { y: zt, left: false } : null; } // 手機放大寫：從板子上面伸出來
    var f = G.$('.foot').getBoundingClientRect().top - h - 8, t = G.$('.bar').getBoundingClientRect().bottom + 8, L = G.sh.q.map(function (q) { var r = q.el.getBoundingClientRect(); return { a: r.left - 8, b: r.right + 8, c: r.top - 18, d: r.bottom + 40, no: !q.pads.every(function (p) { return !p.empty(); }) }; }).concat(G.$$('.sheet .box').map(function (b) { var r = b.getBoundingClientRect(); return { a: r.left - 6, b: r.right + 6, c: r.top - 10, d: r.bottom + 10, no: true }; })), best = null, y, s;
    for (y = t; y <= f; y += 16) for (s = 0; s < 2; s++) { var x = s ? 0 : innerWidth - w, bad = false, c = Math.abs(y - innerHeight * 0.42) / 6 + s * 8; L.forEach(function (r) { if (r.a < x + w && r.b > x && r.c < y + h && r.d > y) { if (r.no) bad = true; c += 60; } }); if (!bad && (!best || c < best.c)) best = { c: c, y: y, left: !!s }; }
    return best;
  }
  function peep(M, t, mood) { G.$$('.nosy').forEach(function (x) { x.remove(); }); var b = G.el('<div class="nosy' + (G.$('.zoomer') ? ' zz1' : '') + '"><span>' + t + '</span><i>' + Mon.svg(M.b, mood, { crown: true }) + '</i></div>'); document.body.appendChild(b); setTimeout(function () { b.classList.add('bye'); setTimeout(function () { b.remove(); }, 260); }, 1700); }
  var due = 0;
  function mid(M) { // 等筆停下來才伸手；一直在寫，這一張就算了
    if (due) return; var me = G.cur, n = 0; due = setInterval(function () { if (G.cur !== me || G.phase !== 'write' || ++n > 50) { clearInterval(due); due = 0; return; } if (!still(900) || G.$('.pnBg,.cgCur')) return; clearInterval(due); due = 0; reach(M); }, 250);
  }
  function reach(M) {
    var small = innerWidth < 600, w = small ? 190 : 280, h = w * 0.42, at = place(w, h); if (!at) return; note('m'); G.$$('.nosy').forEach(function (x) { x.remove(); }); var me = G.cur, over = false;
    var e = G.el('<button type="button" class="prkA' + (at.left ? ' l' : '') + '" aria-label="拍掉頭目的手" style="top:' + at.y + 'px;width:' + w + 'px;height:' + h + 'px"><span class="am">' + arm(Mon.color(M.b), M.k) + '</span></button>'), a = e.firstChild, d = at.left ? -1 : 1; if (G.$('.zoomer')) e.classList.add('zz1'); G.$('#app').appendChild(e); F.snd('wake');
    function T(x, r) { return 'translateX(' + x * d + '%) rotate(' + (r || 0) + 'deg)'; } G.anim(e, [{ transform: T(100) }, { transform: T(58), offset: 0.12 }, { transform: T(66), offset: 0.2 }, { transform: T(0, -3), offset: 0.34 }, { transform: T(6, 5), offset: 0.48 }, { transform: T(0, -4), offset: 0.62 }, { transform: T(5, 4), offset: 0.76 }, { transform: T(0, -2), offset: 0.9 }, { transform: T(8) }], { duration: 3000, easing: 'ease-in-out' });
    function away(hit) {
      if (over) return; over = true; clearTimeout(tm); window.removeEventListener('scroll', sc); document.removeEventListener('pointerdown', busy, true); e.style.pointerEvents = 'none'; if (!e.isConnected || G.cur !== me || G.phase !== 'write') { e.remove(); return; } e.getAnimations().forEach(function (x) { x.cancel(); });
      if (hit) { var c = F.at(e), q = G.$('.pp', e), bx = e.getBoundingClientRect(), sd = G.el('<i class="prkSd" style="left:' + bx.left + 'px;top:' + bx.top + 'px;width:' + bx.width + 'px;height:' + bx.height + 'px"></i>'); /* 連拍兩下，第二下不要畫進底下寫好的格子 */ document.body.appendChild(sd); sd.onpointerdown = function (v) { v.preventDefault(); }; setTimeout(function () { sd.remove(); }, 700); F.snd('hit'); F.snd('splat'); pow('啪！', c[0] - d * w * 0.1, c[1] - 14, small ? 50 : 74, '#fff', 520); F.burst(c[0], c[1], { n: 14, spread: 130, colors: ['#ffd23e', '#fff', '#ff7f6a'] }); a.classList.add('red'); G.anim(q, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-60px,-90px) rotate(-260deg)', opacity: 1, offset: 0.5 }, { transform: 'translate(-110px,160px) rotate(-520deg)', opacity: 0 }], { duration: 620 }).then(function () { q.remove(); }); peep(M, '好痛！', 'scared'); } else F.snd('swish');
      G.anim(e, hit ? [{ transform: T(0) + ' scale(1.05,.6)' }, { transform: T(4, 10) + ' scale(1.1)', offset: 0.35 }, { transform: T(125, -8) }] : [{ transform: T(4) }, { transform: T(-4), offset: 0.3 }, { transform: T(125) }], { duration: hit ? 420 : 320, easing: 'ease-in' }).then(function () { e.remove(); });
    }
    function busy(v) { if (!e.contains(v.target)) away(false); } document.addEventListener('pointerdown', busy, true); // 孩子又開始寫了：馬上縮回去
    function sc() { if (!G.$('.zoomer')) away(false); } window.addEventListener('scroll', sc, { passive: true }); e.addEventListener('pointerdown', function (x) { x.preventDefault(); away(true); }); e.onclick = function () { away(true); }; var tm = setTimeout(function () { away(false); }, 3000);
  }

  /* =================================================================
     決戰：他今天用的東西，還給他。戴在他身上一起飛走（K 是頭目，道具放進 K 裡面）
     ================================================================= */
  function onto(K, h, c) { var e = G.el('<span class="pb ' + (c || '') + '">' + h + '</span>'); K.appendChild(e); return e; }
  async function toss(x, h, w, spin) { // 巨人丟過去
    var n = G.el('<div class="tossed" style="width:' + w + 'px">' + h + '</div>'), a = F.at(x.G), b = F.at(x.K); a[1] -= innerHeight * 0.2; a[0] += innerWidth * 0.12; x.fx.appendChild(n); F.snd('swish'); G.anim(x.G, [{ transform: 'none' }, { transform: 'rotate(-13deg)', offset: 0.4 }, { transform: 'rotate(15deg) scale(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    await G.anim(n, [{ transform: 'translate(' + a[0] + 'px,' + a[1] + 'px) translate(-50%,-50%) scale(.3)' }, { transform: 'translate(' + (a[0] + (b[0] - a[0]) * 0.5) + 'px,' + (Math.min(a[1], b[1]) - innerHeight * 0.13) + 'px) translate(-50%,-50%) scale(1.25) rotate(' + spin * 0.6 + 'deg)', offset: 0.55, easing: 'ease-in' }, { transform: 'translate(' + b[0] + 'px,' + b[1] + 'px) translate(-50%,-50%) rotate(' + spin + 'deg)' }], { duration: 460, delay: 120, fill: 'backwards', easing: 'ease-out' }); n.remove(); F.snd('splat'); F.shake(x.K, 12);
  }
  var PAY = {
    hic: async function (x) { x.title('按住你！'); var dx = F.at(x.K)[0] - F.at(x.G)[0], K = x.K; F.snd('swish'); await G.anim(x.G, [{ transform: 'none' }, { transform: 'translate(' + dx * 0.7 + 'px,' + -innerHeight * 0.34 + 'px) scale(1.05)', offset: 0.6, easing: 'ease-in' }, { transform: 'translate(' + dx + 'px,' + -innerHeight * 0.05 + 'px) scale(1.1,.9)' }], { duration: 420, fill: 'forwards' }); F.snd('big'); F.shake(x.fx, 12); Mon.mood(K, 'hug'); G.anim(K, [{ transform: 'scale(1.35,.4)' }, { transform: 'scale(1.3,.5)' }, { transform: 'scale(1.42,.42)' }, { transform: 'scale(1.3,.55)' }, { transform: 'scale(1.45,.44)' }, { transform: 'scale(1.6,.9)' }], { duration: 520, fill: 'forwards' }); await x.w(520); F.snd('gulp'); },
    snot: async function (x) { x.title('抹布還你！'); await toss(x, ART.rag, x.K.offsetWidth * 0.95, 30); Mon.mood(x.K, 'hug'); onto(x.K, svg('0 0 120 60', '<path d="M10 28Q30 4 58 14Q92 2 108 24Q118 48 92 46Q84 60 76 46Q58 54 50 46Q44 62 36 46Q8 50 10 28Z" fill="#a5d84e" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><ellipse cx="40" cy="22" rx="9" ry="4" fill="#fff" opacity=".7"/>'), 'smear'); var r = onto(x.K, ART.rag, 'rag'); [0, 170, 340].forEach(function (t) { setTimeout(function () { F.snd('swish'); }, t); }); await G.anim(r, [{ transform: 'translateX(-30%) rotate(-14deg)' }, { transform: 'translateX(30%) rotate(14deg)' }, { transform: 'translateX(-30%) rotate(-14deg)' }, { transform: 'translateX(34%) rotate(16deg)' }], { duration: 520 }); r.remove(); await x.w(120); },
    sock: async function (x) { x.title('襪子還你！'); await toss(x, ART.sock(0), x.K.offsetWidth * 0.7, 540); Mon.mood(x.K, 'scared'); onto(x.K, ART.sock(0), 'hat'); F.burst(F.at(x.K)[0], F.at(x.K)[1], { n: 10, colors: ['#8fb83a', '#c9ec86'], spread: 120 }); G.anim(x.K, [{ transform: 'none' }, { transform: 'translateX(-26px) rotate(-14deg)' }, { transform: 'translateX(18px) rotate(12deg)' }, { transform: 'translateX(-14px) rotate(-10deg)' }, { transform: 'none' }], { duration: 560 }); await x.w(560); },
    lamp: async function (x) { x.title('起床啦！'); var a = F.at(x.G), b = F.at(x.K), w = innerWidth * 0.26, e = G.el('<div class="torch" style="width:' + w + 'px;left:' + (a[0] + innerWidth * 0.1) + 'px;top:' + (b[1] - w * 0.3) + 'px"><i></i>' + ART.torch + '</div>'); x.fx.appendChild(e); F.snd('boing'); Mon.mood(x.K, 'sleep'); await G.anim(e, [{ transform: 'translateY(' + innerHeight * 0.5 + 'px) rotate(-90deg)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); await x.w(120); e.classList.add('on'); F.snd('cork'); F.snd('magic'); x.K.classList.add('glare'); Mon.mood(x.K, 'hit'); G.anim(x.K, [0, -1, 1, -1, 1, -1, 1, 0].map(function (k) { return { transform: 'translateX(' + k * 7 + 'px) scale(.94,1.04)' }; }), { duration: 480 }); await x.w(560); e.remove(); },
    yell: async function (x) { x.title('揉成一團！'); await toss(x, ART.ball, x.K.offsetWidth * 0.9, 400); onto(x.K, ART.ball, 'ball'); for (var i = 0; i < 3; i++) { F.snd('page'); G.anim(x.K, [{ transform: 'scale(1.08)' }, { transform: i % 2 ? 'scale(1.14,.74) rotate(-9deg)' : 'scale(.76,1.12) rotate(9deg)' }, { transform: 'none' }], { duration: 180 }); await x.w(170); } },
    bite: async function (x) { x.title('讓你吃個夠！'); Mon.mood(x.K, 'chomp'); await toss(x, ART.cookie, x.K.offsetWidth * 0.95, 360); onto(x.K, ART.cookie, 'ck'); F.snd('chomp'); F.snd('gulp'); F.burst(F.at(x.K)[0], F.at(x.K)[1], { n: 14, colors: ['#d99a4e', '#5b3218', '#f3c98a'], spread: 140 }); G.anim(x.K, [{ transform: 'none' }, { transform: 'scale(1.2,.92)' }, { transform: 'scale(1.12,1.02)' }, { transform: 'scale(1.38,1.1)' }], { duration: 480, fill: 'forwards' }); await x.w(480); },
    maze: async function (x) { x.title('轉暈你！'); await toss(x, ART.sign, x.K.offsetWidth * 0.7, 720); Mon.mood(x.K, 'hit'); onto(x.K, ART.sign, 'sg'); [0, 200, 400].forEach(function (t) { setTimeout(function () { F.snd('swish'); }, t); }); await G.anim(x.K, [{ transform: 'none' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }, { transform: 'scaleX(-1) rotate(8deg)' }, { transform: 'scaleX(1) rotate(-8deg)' }, { transform: 'scaleX(-1)' }, { transform: 'none' }], { duration: 620 }); if (F.calm) await x.w(300); }
  };
  var off = false; // 大考：有封面、兩張考卷，已經夠熱鬧了，不搗蛋
  G.on('payback', async function (x) { if (off) return; await PAY[kind()](x); return true; });

  /* ---------- 接上去 ---------- */
  G.on('write', function (x) {
    var r = rec(), M = { b: G.boss(G.today), k: kind(), s: G.cur.seed }, q = quiet; quiet = false; now = null; if (dark) dark.off(); off = G.cur.kind === 'big' || !!G.$('.bigcv') || !!(G.cur.x && G.cur.x.ex); /* 考前卷也不搗蛋 */ if (off) { note('o'); note('m'); return; } if (KEEP[M.k]) KEEP[M.k](M); if (q || begun()) note('o'); if (r.o) { if (LIT[M.k]) LIT[M.k](M); } else open(M);
  });
  G.on('wrote', function (x) {
    if (off) return; if (dark && dark.check) dark.check(true); var sh = G.sh, s = sh.paper.secs, n = s.filter(lampOn).length, d = sh.q.filter(sh.done).length, k = sh.q.length; /* 只有一大題的考卷：寫到一半的時候 */ if ((s.length > 1 ? n >= Math.min(2, s.length - 1) && n < s.length : d >= k / 2 && d < k) && !rec().m) mid({ b: G.boss(G.today), k: kind() });
  });
  G.on('home', function () { quiet = false; if (now) stop(now); if (dark) dark.off(); });
  /* 自動檢查 */
  var T = window.__paperTest, st0 = T.start; T.start = function (s, half) { quiet = true; st0(s, half); }; /* write、home 的時候才關掉：write 要等前面的外掛，不會馬上輪到 */ T.prank = function (k) { force = k || ''; }; T.clean = function () { if (now) now.win(true); };
})();
