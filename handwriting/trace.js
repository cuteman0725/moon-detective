/* 四年級課文頁的描寫板：接上批改引擎。亂畫、寫成別的字，就請他再描一次，不會說「寫好了」。
   用法：放在頁面自己的程式後面就好，頁面的程式不用改
     <script src="../../handwriting/trace.js"></script>
   頁面要有 #pad（畫布）、#ghost（淡淡的字，頁面會把字放進來）、#padClear、#padDone、#padFb。
   做的事：
     ・淡淡的字改用教育部的字形（每一台平板都一樣），多一顆「看筆順」
     ・按「寫好了」先看寫得像不像：寫對了才交給頁面原來的程式（記錄、給星星）；看不清楚的時候算他對，不冤枉孩子
     ・好像少一筆 → 那一筆用紅色寫出來，補上去就好　同一個字錯三次 → 播一次筆順
     ・描對以後可以按「不看，自己寫一次」：淡淡的字和上面的生字卡都遮起來，只留注音和語詞
     ・用觸控筆的時候，手掌碰到不算
   批改用的資料（hw-data.js）比較大，開始寫的時候才載入。載入失敗就不批改，和以前一樣。 */
(function () {
  'use strict';
  var doc = document, DIR = ((doc.currentScript && doc.currentScript.src) || '').replace(/[^\/]*$/, '');
  function $(id) { return doc.getElementById(id); }
  var cv = $('pad'), ghost = $('ghost'), done = $('padDone'), clr = $('padClear'), fb = $('padFb'), card = $('charDet'), wrap = cv && cv.parentNode;
  if (!cv || !ghost || !done || !clr || !fb || !window.PointerEvent) return;
  var ctx = cv.getContext('2d'), BACK = '#f3d3de', S = [], id = null, moved = 0, penAt = 0, palmAt = 0;   // S＝孩子寫的筆畫，座標 0～100
  var ch = ghost.textContent.trim(), core = null, data = null, through = false, busy = false, fails = 0, warned = false, hid = false;

  var css = doc.createElement('style');
  css.textContent = '.padwrap .ghost svg{width:100%;height:100%;display:block}.trHid .ghost svg{visibility:hidden}.trHid{border-style:dashed!important}.trMem .bigc{color:transparent!important}.trMem .cinfo{visibility:hidden}.trMemG button.on{color:transparent!important}#padFb .btn{margin:10px 0 2px}';
  doc.head.appendChild(css);

  function js(f) { return new Promise(function (ok, no) { var s = doc.createElement('script'); s.src = DIR + f; s.onload = ok; s.onerror = no; doc.head.appendChild(s); }); }
  function base() { return core || (core = (window.HW ? Promise.resolve() : js('hw.js')).then(function () { return window.HW; }, function () { core = null; return null; })); }            // 字形和筆順
  function full() { return data || (data = base().then(function (h) { return h && js('hw-data.js').then(function () { return h; }); }).catch(function () { data = null; return null; })); } // 批改
  function std() { var h = window.HW; return h && h.strokeData && h.strokeData[ch] ? h : null; }

  /* ---------- 淡淡的字 ---------- */
  function draw(o) { var h = std(); if (h) h.order(ghost, ch, Object.assign({ back: BACK, only: true }, o)); }
  function load() { var c = ch; base().then(function (h) { return h && h.loadStd(c); }).then(function () { if (c !== ch || !std()) return; draw(); ord.hidden = false; }); }
  new MutationObserver(function () {   // 頁面換了一個字（直接把字放進 #ghost）
    var c = ghost.textContent.trim(); if (ghost.firstElementChild || !c) return;
    ch = c; S = []; fails = 0; warned = false; mem(false); ord.hidden = true; load();
  }).observe(ghost, { childList: true, characterData: true, subtree: true });

  var ord = doc.createElement('button'); ord.type = 'button'; ord.id = 'padOrder'; ord.className = 'btn white small'; ord.textContent = '✏️ 看筆順'; ord.hidden = true;
  ord.addEventListener('click', function () { wipe(); mem(false); draw({ only: false, color: '#2a9d8f', speed: 0.8 }); });
  clr.parentNode.insertBefore(ord, clr);

  /* ---------- 記下孩子寫的筆畫（畫線是頁面原來的程式畫的） ---------- */
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; }
  function redraw() {
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.strokeStyle = '#2b2d42'; ctx.lineWidth = 16; ctx.lineCap = ctx.lineJoin = 'round'; var k = cv.width / 100;
    S.forEach(function (s) { ctx.beginPath(); s.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k); }); ctx.stroke(); });
  }
  function drop(e) { e.stopPropagation(); e.preventDefault(); }
  wrap.addEventListener('pointerdown', function (e) {
    if (e.target !== cv) return; var now = Date.now(), touch = e.pointerType === 'touch', k = cv.width / 100, p;
    if (e.pointerType === 'pen') { if (id !== null && palmAt && now - palmAt < 1500) { S.pop(); redraw(); } penAt = now; palmAt = 0; }             // 手掌比筆尖先碰到：剛剛那一下拿掉
    else if (touch && (now - penAt < 8000 || Math.max(e.width || 0, e.height || 0) > 90) || id !== null && now - moved < 1500) return drop(e);     // 手掌、第二根手指：不算
    if (touch) palmAt = now; id = e.pointerId; moved = now; p = pt(e); S.push([p]); full();
    ctx.fillStyle = '#2b2d42'; ctx.beginPath(); ctx.arc(p[0] * k, p[1] * k, 8, 0, Math.PI * 2); ctx.fill();   // 點一下也有一個點
  }, true);
  wrap.addEventListener('pointermove', function (e) { if (e.target !== cv) return; if (e.pointerId !== id) { if (id !== null) drop(e); return; } moved = Date.now(); S[S.length - 1].push(pt(e)); }, true);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { wrap.addEventListener(t, function (e) { if (e.target !== cv) return; if (e.pointerId === id) id = null; else if (id !== null) drop(e); }, true); });
  clr.addEventListener('click', function () { S = []; warned = false; });
  function wipe() { clr.click(); }
  function ink() { return S.reduce(function (a, s) { for (var i = 1; i < s.length; i++) a += Math.abs(s[i][0] - s[i - 1][0]) + Math.abs(s[i][1] - s[i - 1][1]); return a; }, 0); }

  /* ---------- 按「寫好了」 ---------- */
  function say(kind, html) { fb.className = 'fb show ' + kind; fb.innerHTML = html; }
  function mem(on) {   // 不看，自己寫：淡淡的字、上面的生字卡、生字表上的那個字都遮起來
    hid = on; wrap.classList.toggle('trHid', on); if (card) card.classList.toggle('trMem', on);
    var g = doc.querySelector('.chargrid'); if (g) g.classList.toggle('trMemG', on);
  }
  function ask() {   // 藏起來以後，還是要知道寫哪一個字：給注音和語詞，字的位置空著
    var z = card && card.querySelector('.zy'), w = card ? [].map.call(card.querySelectorAll('.chip:not(.id)'), function (e) { return e.textContent.trim(); }).filter(function (t) { return t.indexOf(ch) >= 0 && t.length < 6; }).slice(0, 2) : [];
    return '字躲起來了！' + (z ? '「<b>' + z.textContent.trim() + '</b>」' : '') + (w.length ? w.join('、').split(ch).join('（　）') + '，' : '') + '想一想，自己寫寫看！';
  }
  function memBtn(t) {
    if (!std()) return; var b = doc.createElement('button'); b.type = 'button'; b.className = 'btn purple small'; b.textContent = t || '🙈 不看，自己寫一次';
    b.addEventListener('click', function () { wipe(); draw(); mem(true); say('good', ask()); });
    fb.appendChild(doc.createElement('br')); fb.appendChild(b);
  }
  function pass() {
    fails = 0; if (hid) { mem(false); draw(); return say('good', '💮 不看也會寫「' + ch + '」！明天再自己寫一次，就真的記住了。'); }
    through = true; done.click(); through = false; memBtn();   // 交給頁面原來的程式：記錄、給星星
  }
  function judge(h, r) {
    var was = hid;
    if (r.v === 'almost' && r.miss && r.miss.length && !warned && std()) {   // 好像少一筆：把那一筆寫出來；補上去，或再按一次「寫好了」都可以
      warned = true; mem(false); draw({ hi: r.miss, speed: 0.7 }); return say('bad', '好像少了一筆（紅色的那一筆）。補上去，再按一次「寫好了」！');
    }
    if (r.v !== 'other' && !r.poor) return pass();
    fails++; mem(false); if (fails >= 3) draw({ only: false, color: '#2a9d8f', speed: 0.8 }); else draw();
    if (fails >= 3) say('bad', '先看一次筆順，再擦掉，跟著一筆一筆寫。');
    else if (r.v === 'other' && !r.poor && r.as && r.as !== ch) say('bad', '這個看起來比較像「' + r.as + '」。看看淡淡的字，哪裡不一樣？擦掉再寫一次！');
    else say('bad', was ? '還差一點點！看一下淡淡的字，擦掉再寫一次。' : '看不太出來是「' + ch + '」。擦掉，照著淡淡的字一筆一筆慢慢描！');
    if (was) memBtn('🙈 看好了，再自己寫一次');
  }
  doc.addEventListener('click', function (e) {
    if (through || !e.target.closest || !e.target.closest('#padDone')) return;
    if (ink() < 23) { if (hid) { e.stopImmediatePropagation(); say('bad', '還沒寫喔！想一想，自己寫寫看。'); } return; }   // 幾乎沒寫：頁面自己會說「先描一描」
    e.stopImmediatePropagation(); e.preventDefault(); if (busy) return; busy = true;
    var c = ch, t = setTimeout(function () { say('good', '看一下你寫的字……'); }, 300);
    full().then(function (h) { clearTimeout(t); busy = false; if (c !== ch) return; judge(h, h && h.has(c) ? h.check(S, c) : { v: 'ok' }); });
  }, true);
  load();
})();
