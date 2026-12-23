/* =====================================================================
   用看的就懂（外掛）：寫錯的那一刻，泡泡裡直接畫哪裡怪；第一次遇到的玩法，隊長的手先做一次給孩子看。
     1 哪裡怪  Game.draw(題, 批改, 第幾格, 哪裡錯) → 泡泡裡的圖：
               寫成別的字「駕 → 架」；少一筆、多一筆是孩子自己寫的那個字，貼一張「少 1 筆」；聲調掉下來，那裡剩一個問號；
               少了單位是一頂空的帽子；沒寫算式是散掉的滑板。圖旁邊最多幾個字。
               「少的是哪一筆、是第幾聲」不畫出來，訂正的時候自己找（spot.js）。
               算錯（dragon.js 會說是哪一位）、選錯號碼、圈錯地方、貼了怕怕星的，用說的比較清楚：回傳空的，照原本說話。
     2 示範    抓錯字：一張空的小紙條示範「圈起來 → 旁邊寫對的」；貼星星：手把星星拖到題目旁邊；訂正的拼圖：手把一塊拖上去。
               每一種只示範一次，孩子自己做過就不演；手指一碰就收起來，碰不到、也不會演出答案。
     3 用拖的  訂正的拼圖和飛鏢，拖上去放開也算（本來只能點）。拖回來放開＝不選。
   存在 paperV1 的 mime = { v: 1, seen: { 哪一種示範: 1 } }。class 都是 mm 開頭（mime.css）。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = window.FX, $ = G.$, $$ = G.$$, el = G.el, Crew = window.Crew, M = window.Mime = {}, OUT = '#2a1b3d', RED = '#e0312c';
  var D = G.store.mime = G.store.mime || { v: 1, seen: {} };

  /* ---------- 小圖 ---------- */
  function svg(vb, h, c) { return '<svg class="mmI ' + (c || '') + '" viewBox="' + vb + '" aria-hidden="true">' + h + '</svg>'; }
  function ln(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + (c || OUT) + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var ARR = svg('0 0 30 26', ln('M3 13h21M16 5l9 8l-9 8')), PEN = svg('0 0 34 34', '<path d="M5 29l3-10L23 4l7 7L15 26z" fill="#ffd23e" stroke="' + OUT + '" stroke-width="4" stroke-linejoin="round"/>'),
    HAT = svg('-4 -4 88 60', '<path d="M4 46H76M16 46C14 14 24 6 40 6S66 14 64 46" fill="#fff" fill-opacity=".6" stroke="' + RED + '" stroke-width="5" stroke-dasharray="9 8" stroke-linecap="round" stroke-linejoin="round"/>', 'mmHat'),
    SKATE = svg('0 0 120 40', '<g class="a"><path d="M6 10L56 14L50 22L10 19Z" fill="#ff9c7a" stroke="' + OUT + '" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="29" r="7" fill="#fff" stroke="' + OUT + '" stroke-width="4"/></g><g class="b"><path d="M64 14L112 8L110 17L66 23Z" fill="#ff9c7a" stroke="' + OUT + '" stroke-width="4" stroke-linejoin="round"/><circle cx="96" cy="29" r="7" fill="#fff" stroke="' + OUT + '" stroke-width="4"/></g>', 'mmSk'),
    KNOT = svg('0 0 100 100', ln('M20 60C10 20 70 10 74 44S30 84 34 50S88 40 80 74', '#7a69e0', 8), 'mmKn'),
    GLOVE = '<svg class="mmG" viewBox="0 0 40 48" aria-hidden="true"><path d="M14 46C6 36 2 30 5 27C8 24 12 29 13 31L13 8C13 2 20 2 20 8L20 22C28 21 37 23 36 31C35 39 32 42 31 46Z" fill="#fff" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/></svg>';

  /* ---------- 1 哪裡怪 ---------- */
  function line(s) { return '<path d="M' + s.map(function (p) { return p[0].toFixed(0) + ' ' + p[1].toFixed(0); }).join('L') + (s.length < 2 ? 'l1 1' : '') + '" fill="none" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function mine(p) { // 孩子自己寫的那個字，縮到剛好
    var S = window.Pad.unpack(p.save(true)).filter(function (s) { return s.length; }), a = 1e9, b = 1e9, c = -1e9, d = -1e9, m; if (!S.length) return ''; S.forEach(function (s) { s.forEach(function (q) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }); }); m = Math.max(c - a, d - b, 20) / 2 + 7;
    return '<svg class="mmP" viewBox="' + ((a + c) / 2 - m).toFixed(1) + ' ' + ((b + d) / 2 - m).toFixed(1) + ' ' + (m * 2).toFixed(1) + ' ' + (m * 2).toFixed(1) + '" aria-hidden="true">' + S.map(line).join('') + '</svg>';
  }
  function tag(t) { return '<em class="mmTg">' + t + '</em>'; }
  function tone(t) { var k = 'ˊˇˋ˙'.indexOf((String(t || '').match(/[ˊˇˋ˙]/) || ['-'])[0]); return k < 0 ? '' : '<svg class="f t' + k + '" viewBox="0 0 30 30" aria-hidden="true">' + ln(['M7 24L23 6', 'M4 8L13 23L26 7', 'M7 6L23 24', 'M15 15l.1 .1'][k], RED, k === 3 ? 12 : 6.5) + '</svg>'; }
  G.draw = function (q, r, at, kd) {
    var b = q.it.boxes[at], x = r.boxes[at] || {}, p = q.pads[at], st = $('.stStk.on', q.el), n, h = ''; if (st && st.classList.contains('k-p') && kd !== 'blank') return ''; // 怕怕星說中了：那句稱讚比較重要（star.js）
    if (kd === 'other' && b.k === 'han' && x.as) h = '<span class="mmSw"><b>' + x.as + Crew.FAKE + '</b>' + ARR + '<b class="ok">' + b.want + '</b></span>';
    else if ((kd === 'few' || kd === 'many') && p) { n = (kd === 'few' ? x.miss : x.extra) || []; h = mine(p); if (h) h += tag((kd === 'few' ? '少 ' : '多 ') + (n.length || 1) + ' 筆'); }
    else if (kd === 'tone') h = '<span class="mmZy"><b>' + String(x.as || b.want).replace(/[ˊˇˋ˙]/g, '').split('').join('<br>') + '</b>' + tone(x.as) + '<i>？</i></span>' + tag('聲調');
    else if (kd === 'unit') h = HAT + tag(r.noUnit ? '少了單位' : '單位不對');
    else if (kd === 'noexpr') h = SKATE + tag(r.x && r.x.v === 'blank' ? '沒寫算式' : '算式怪怪的');
    else if (kd === 'knot') h = KNOT + tag('打結了');
    else if (kd === 'blank') h = '<span class="mmNo">？</span>' + tag('還沒寫');
    return h ? '<span class="mmPic">' + h + '</span>' + (st ? '<small class="mmTm">明天先考我！</small>' : '') : '';
  };

  /* ---------- 2 示範：隊長的手真的做一次 ---------- */
  var act = null, touched = 0; function off() { if (!act) return; var a = act; act = null; a.e.remove(); if (a.x) a.x.remove(); } M.off = off;
  document.addEventListener('pointerdown', function () { touched = Date.now(); off(); }, true);
  /* path：[[x, y], …] 畫面上的座標，指尖照著走。o = { ms, pen 拿著筆, x 要一起放上去的東西, ride 手上抓著的東西（HTML） } */
  function run(key, path, o) {
    if (act || !path.length) return; D.seen[key] = 1; G.save(); if (F.calm) return; var e = el('<div class="mmA">' + (o.ride ? '<span class="mmR">' + o.ride + '</span>' : '') + (o.pen ? PEN : GLOVE) + '</div>'), me = act = { e: e, x: o.x || null }; if (o.x) document.body.appendChild(o.x); document.body.appendChild(e); F.snd('swish');
    G.anim(e, path.map(function (p) { return { transform: 'translate(' + p[0].toFixed(0) + 'px,' + p[1].toFixed(0) + 'px)' }; }), { duration: o.ms || 1500, easing: 'ease-in-out', fill: 'both' }).then(function () { if (act !== me) return; [e, o.x].forEach(function (z) { if (z) G.anim(z, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); }); setTimeout(function () { if (act === me) off(); }, 270); });
  }
  function ctr(r) { return [r.left + r.width / 2, r.top + r.height / 2]; }
  function mix(a, b) { return [0, 1, 2, 3].map(function (i) { return [a[0] + (b[0] - a[0]) * i / 3, a[1] + (b[1] - a[1]) * i / 3 - (i % 3 ? 22 : 0)]; }); }
  function begun() { return G.sh.q.some(function (q) { return q.pads.some(function (p) { return !p.empty(); }); }); }
  /* 每 0.3 秒看一次：畫面上沒有別的東西在演、孩子也停著，才示範。done() 是真的＝孩子已經會了，以後都不用演；已經動筆了＝這張不演，下一張再說 */
  function wait(key, on, done, f) {
    if (D.seen[key]) return; var cur = G.cur, n = 0, id = setInterval(function () { if (G.cur !== cur || G.phase !== 'write' || n++ > 200 || !done() && begun()) return clearInterval(id); if (done()) { clearInterval(id); D.seen[key] = 1; G.save(); return; } if (act || document.hidden || Date.now() - touched < 900 || $('.pnBg,.cgCur,.prk,.nosy') || !on()) return; if (f() !== false) clearInterval(id); }, 300);
  }
  function circle() { // 圈錯字：示範在考卷最上面的一張小紙條上，不是真的題目
    var h = ($('.sheet .head') || G.sh.el).getBoundingClientRect(), w = 316, L = (innerWidth - w) / 2, T = Math.max(66, h.top + 6), q1 = $$('.sheet .q').filter(function (q) { return q.querySelector('.gc'); }).map(function (q) { return q.getBoundingClientRect(); }).filter(function (r) { return r.width && r.bottom > 66; })[0], ft = $('.foot'); if (q1 && q1.top < T + 108 && q1.bottom > T - 6) T = (ft ? ft.getBoundingClientRect().top : innerHeight - 90) - 118; /* 不要蓋住第 1 題 */ var c = [L + 154, T + 50]; if (h.bottom < 120) return false;
    run('circle', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var t = -1.6 - i * Math.PI / 4; return [c[0] + Math.cos(t) * 30, c[1] + Math.sin(t) * 28]; }).concat([[L + w - 66, T + 36], [L + w - 30, T + 36], [L + w - 48, T + 30], [L + w - 48, T + 70]]), { ms: 2600, pen: true, x: el('<div class="mmSl" style="left:' + L + 'px;top:' + T + 'px"><i></i><i></i><i class="no"><svg viewBox="0 0 60 60"><ellipse cx="30" cy="30" rx="27" ry="25" pathLength="1"/></svg></i><i></i><b><svg viewBox="0 0 60 60"><path pathLength="1" d="M14 20H46M30 12V48M16 46L30 28L46 46"/></svg></b></div>') });
  }
  function star() { // 貼星星：從下面的星星拖到第二題（看得到的那一題）旁邊貼星星的地方
    var a = $('.stTray .ts:not(.gone)'), f = $('.foot'), b = $$('.sheet .stStk').filter(function (s) { var r = s.getBoundingClientRect(); return r.width && r.top > 90 && r.bottom < f.getBoundingClientRect().top - 30; }).slice(0, 2).pop(); if (!a || !b) return false; run('star', mix(ctr(a.getBoundingClientRect()), ctr(b.getBoundingClientRect())), { ms: 1300, ride: a.outerHTML });
  }
  function sees() { return $$('.sheet .gc').some(function (g) { var r = g.getBoundingClientRect(); return r.width && r.top > 60 && r.bottom < innerHeight - 130; }); } // 抓錯字的句子在畫面上嗎（生字簿的在下面，不要一打開就示範）
  G.on('write', function (x) {
    if (x.half) return; if (G.sh.q.some(function (q) { return q.it.type === 'gai'; })) wait('circle', sees, function () { return !!$('.gc .ring,.gc.on,.sheet .ring'); }, circle);
    wait('star', function () { return $('.stTray .ts') && (D.seen.circle || !sees()); }, function () { return !!$('.stStk.on'); }, star);
  });
  ['grade', 'home'].forEach(function (k) { G.on(k, off); });
  /* 訂正的拼圖：第一次出現，手從盤子把一塊空白的方塊拖上去（不能拿真的選項：會被當成答案） */
  new MutationObserver(function (l) {
    if (D.seen.build || G.phase !== 'fix') return; l.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1 || !n.classList.contains('k-build')) return; var t = Date.now(); setTimeout(function () {
      var b = $$('.spT button', n), p = $('.spP', n), a, z; if (!n.isConnected || !p || !b.length || touched > t || D.seen.build) return; a = ctr($('.spT', n).getBoundingClientRect()); z = ctr(p.getBoundingClientRect()); run('build', [a, [a[0] + (z[0] - a[0]) * 0.5, a[1] + (z[1] - a[1]) * 0.5 - 24], z, [z[0], z[1] + 1]], { ms: 1700, ride: '<i class="mmBk"></i>' }); }, 800); }); });
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- 3 用拖的：拼圖、飛鏢拖上去放開也算 ---------- */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.sp .spT button, .sp .spDs button, .sp .darts button'), sp = b && b.closest('.sp'), to = sp && $('.spP, .tgt', sp), x0 = e.clientX, y0 = e.clientY, id = e.pointerId, gh = null, hit = false; if (!b || b.disabled || b.classList.contains('used') || !to || e.button > 0) return;
    function near(v) { var r = to.getBoundingClientRect(), m = 34, c = ctr(r); return v.clientX > r.left - m && v.clientX < r.right + m && v.clientY > r.top - m && v.clientY < r.bottom + m || Math.hypot(v.clientX - c[0], v.clientY - c[1]) < 0.6 * Math.hypot(x0 - c[0], y0 - c[1]); } // 往那邊丟過去，差不多就算
    function move(v) {
      if (v.pointerId !== id) return; if (!gh) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 12 || !b.isConnected) return; gh = el('<div class="mmDg" style="width:' + b.offsetWidth + 'px;height:' + b.offsetHeight + 'px">' + b.innerHTML + '</div>'); document.body.appendChild(gh); b.classList.add('mmUp'); F.snd('peel'); }
      gh.style.transform = 'translate(' + (v.clientX - b.offsetWidth / 2) + 'px,' + (v.clientY - b.offsetHeight / 2 - (v.pointerType === 'touch' ? 26 : 0)) + 'px)'; if (near(v) !== hit) { hit = !hit; to.classList.toggle('mmAim', hit); if (hit) F.snd('tick'); }
    }
    function up(v) {
      if (v.pointerId !== id) return; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); b.classList.remove('mmUp'); to.classList.remove('mmAim'); if (!gh) return; gh.remove(); D.seen.build = 1; function mute(c) { if (c.isTrusted) { c.stopPropagation(); c.preventDefault(); } } document.addEventListener('click', mute, true); setTimeout(function () { document.removeEventListener('click', mute, true); }, 60); // 放開的時候瀏覽器可能又算一次「點」
      if (v.type === 'pointerup' && near(v) && b.onclick) b.onclick(v); else F.snd('boing');
    }
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }, true);
})();
