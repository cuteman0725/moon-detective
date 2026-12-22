/* =====================================================================
   輪流動（省電、寫字不卡）：桌上、考卷上有很多字怪和隊員，全部一直眨眼、呼吸，舊一點的平板會卡，寫字會跟不上。
   改成一次只有幾隻在動，每隔一下換別隻；其他先站著不動（.rest，樣式在 alive.css）。
   只管首頁和寫考卷的時候；批改、決戰、訂正不管。正在演戲的（發抖、走路、被擠、睜眼睛）也不管。
   剛畫出來的都會動，下一輪才休息，所以這個檔案壞掉也只是比較耗電。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, live = [], app = document.querySelector('#app');
  function busy(s) { return /\b(m-(scared|hit|wow|cry)|walk|cheer|peek|fight)\b/.test(s.getAttribute('class') || '') || !!(s.parentNode && s.parentNode.closest && s.parentNode.closest('.peek, .walk')); }
  function tick() {
    if (document.hidden || !app) return; var on = G.phase === 'home' || G.phase === 'write', H = window.innerHeight, seen = [], l = [].slice.call(app.querySelectorAll('svg.mon, svg.cw'));
    if (!on) { app.querySelectorAll('.rest').forEach(function (s) { s.classList.remove('rest'); }); live = []; return; }
    l.forEach(function (s) { if (busy(s)) { s.classList.remove('rest'); return; } var r = s.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < H) seen.push(s); else s.classList.add('rest'); });
    var n = G.phase === 'write' ? 4 : 6; live = live.filter(function (s) { return seen.indexOf(s) >= 0; }); if (live.length >= n) live.splice(0, 2); var pool = seen.filter(function (s) { return live.indexOf(s) < 0; });
    while (live.length < n && pool.length) live.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); seen.forEach(function (s) { s.classList.toggle('rest', live.indexOf(s) < 0); });
  }
  setInterval(tick, 1500); window.Alive = { tick: tick };
})();
