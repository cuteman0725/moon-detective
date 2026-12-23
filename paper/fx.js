/* =====================================================================
   聲音和動畫的小工具（不用外部檔案）
     FX.snd('write'|'tick'|'circle'|'stamp'|'pop'|'coin'|'up'|'bad'|'hit'|'big'|'page'|'win'|'magic')
     FX.snd('squeak'|'hug'|'wake'|'chomp'|'gulp'|'boing'|'splat'|'cork'|'crown'|'swish')   字怪的聲音
     FX.snd('knock'|'aha'|'huh'|'pencil')   徒弟的聲音：敲門、恍然大悟、咦、鉛筆抄字
     FX.snd('drum'|'slap'|'peel'|'fall')   星星：鼓聲、貼上去、撕下來、掉下來
     FX.snd('honk'|'fart')    叭（頭目的鼻子）、噗（棉被）
     FX.combo(n)              第 n 連擊的音（一個比一個高）
     FX.mute([true/false])    開關聲音（會記住，記在 paperSound；別的頁面要用自己的鍵，就在載入這個檔以前先寫 window.FX_KEY = '…'）
     FX.burst(x, y, { n, colors, emoji, spread, size, up })   碎片噴出來（x、y 是螢幕座標）
     FX.at(el)                這個東西的中心座標 [x, y]
     FX.fly(node, 從哪, 到哪, { ms, arc, scale, spin }) → Promise   東西飛過去（從哪、到哪可以是元素或 [x,y]）
     FX.shake(el, 幅度) FX.bump(el) FX.text(x, y, 文字, { color, size })   抖一下、彈一下、浮起來的字
     FX.count(el, 從, 到, 毫秒)  數字跑上去
     FX.wait(毫秒) → Promise
   ===================================================================== */
(function (root) {
  'use strict';
  var F = {}, ac = null, off = false, D = document, KEY = root.FX_KEY || 'paperSound';
  try { off = localStorage.getItem(KEY) === '0'; } catch (e) {}
  var calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); F.calm = calm;
  function ctx() { if (!ac) { var A = root.AudioContext || root.webkitAudioContext; if (A) try { ac = new A(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  D.addEventListener('pointerdown', function () { if (!off) ctx(); }, { passive: true });
  F.mute = function (v) { if (v === undefined) return off; off = !!v; try { localStorage.setItem(KEY, off ? '0' : '1'); } catch (e) {} return off; };
  /* 所有聲音先經過這裡：放大一點、太大聲的壓下來（好幾個音一起響也不會破音） */
  var bus = null; function out() { if (!bus) { var g = ac.createGain(), c = ac.createDynamicsCompressor && ac.createDynamicsCompressor(); g.gain.value = 1.5; if (c) { c.threshold.value = -16; c.knee.value = 14; c.ratio.value = 5; c.attack.value = 0.002; c.release.value = 0.12; g.connect(c); c.connect(ac.destination); } else g.connect(ac.destination); bus = g; } return bus; }
  function tone(f, t, d, type, vol, to) { var a = ac, o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol || 0.12, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + d); o.connect(g); g.connect(out()); o.start(s); o.stop(s + d + 0.03); }
  var nb = null; function noise(t, d, f, q, vol) { var a = ac, i; if (!nb) { nb = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate); var c = nb.getChannelData(0); for (i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } var s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), z = a.currentTime + t; s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(vol || 0.1, z); g.gain.exponentialRampToValueAtTime(0.0001, z + d); s.connect(b); b.connect(g); g.connect(out()); s.start(z); s.stop(z + d + 0.02); }
  var SND = {
    write: function () { noise(0, 0.08, 2600 + Math.random() * 1200, 0.7, 0.17); }, tick: function () { noise(0, 0.07, 2600, 0.8, 0.28); noise(0.08, 0.14, 3400, 0.8, 0.28); tone(1180, 0.05, 0.12, 'triangle', 0.06); }, circle: function () { noise(0, 0.28, 2000, 1, 0.27); },
    stamp: function () { tone(150, 0, 0.18, 'sine', 0.4, 55); tone(460, 0, 0.08, 'triangle', 0.24, 170); noise(0, 0.08, 900, 0.7, 0.6); }, pop: function () { tone(420, 0, 0.09, 'sine', 0.14, 880); }, coin: function () { tone(988, 0, 0.07, 'square', 0.05); tone(1319, 0.07, 0.2, 'square', 0.05); }, up: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.07, 0.16, 'triangle', 0.11); }); },
    bad: function () { tone(260, 0, 0.16, 'triangle', 0.1, 200); tone(196, 0.13, 0.22, 'triangle', 0.09, 160); }, hit: function () { noise(0, 0.11, 1100, 0.5, 0.85); tone(330, 0, 0.14, 'square', 0.12, 90); tone(1050, 0, 0.05, 'triangle', 0.14, 300); }, big: function () { noise(0, 0.42, 700, 0.5, 0.95); noise(0.02, 0.2, 2600, 0.7, 0.32); tone(230, 0, 0.45, 'sawtooth', 0.18, 55); tone(660, 0.05, 0.3, 'triangle', 0.1, 1320); },
    squeak: function () { var f = 620 + Math.random() * 380; tone(f, 0, 0.07, 'sine', 0.07, f * 1.5); }, hug: function () { tone(330, 0, 0.1, 'sine', 0.09, 520); tone(520, 0.1, 0.12, 'sine', 0.07, 420); }, wake: function () { tone(300, 0, 0.12, 'triangle', 0.07, 600); tone(600, 0.1, 0.1, 'triangle', 0.05, 450); },
    chomp: function () { noise(0, 0.06, 1400, 0.7, 0.62); tone(300, 0, 0.08, 'square', 0.1, 120); noise(0.17, 0.05, 1100, 0.7, 0.45); noise(0.32, 0.05, 1200, 0.7, 0.38); }, gulp: function () { tone(240, 0, 0.16, 'triangle', 0.2, 560); tone(420, 0.15, 0.12, 'triangle', 0.13, 170); }, boing: function () { tone(180, 0, 0.22, 'triangle', 0.16, 620); tone(620, 0.1, 0.16, 'sine', 0.06, 300); },
    knock: function () { [0, 0.15].forEach(function (t) { tone(210, t, 0.09, 'sine', 0.34, 90); noise(t, 0.05, 700, 1.4, 0.5); }); }, aha: function () { tone(523, 0, 0.09, 'triangle', 0.1); tone(784, 0.08, 0.11, 'triangle', 0.1); tone(1175, 0.17, 0.24, 'triangle', 0.09); }, huh: function () { tone(330, 0, 0.1, 'triangle', 0.1, 300); tone(420, 0.12, 0.2, 'triangle', 0.1, 640); }, pencil: function () { noise(0, 0.09, 1500 + Math.random() * 500, 0.9, 0.2); },
    splat: function () { noise(0, 0.22, 600, 0.5, 0.95); tone(320, 0, 0.2, 'triangle', 0.28, 70); tone(120, 0, 0.24, 'sine', 0.3, 40); noise(0.05, 0.16, 1900, 0.7, 0.36); }, cork: function () { tone(300, 0, 0.05, 'sine', 0.25, 900); noise(0, 0.03, 1800, 1, 0.16); }, crown: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * 0.08, 0.26, 'triangle', 0.1); }); }, swish: function () { noise(0, 0.15, 2200, 0.7, 0.3); },
    honk: function () { tone(196, 0, 0.16, 'sawtooth', 0.2, 185); tone(247, 0, 0.16, 'square', 0.1, 233); tone(185, 0.2, 0.3, 'sawtooth', 0.22, 165); tone(233, 0.2, 0.3, 'square', 0.1, 208); }, fart: function () { [0, 0.07, 0.13, 0.2, 0.26, 0.33].forEach(function (t, i) { tone(112 - i * 6, t, 0.08, 'sawtooth', 0.26, 74 - i * 4); }); noise(0, 0.42, 320, 0.8, 0.3); }, /* 叭、噗 */
    drum: function () { tone(118, 0, 0.26, 'sine', 0.5, 52); noise(0, 0.07, 300, 0.7, 0.5); }, slap: function () { noise(0, 0.05, 2300, 0.6, 0.9); tone(210, 0, 0.12, 'sine', 0.42, 80); tone(1320, 0.03, 0.12, 'triangle', 0.08, 1760); }, peel: function () { noise(0, 0.16, 3000, 1.4, 0.3); tone(520, 0.05, 0.1, 'sine', 0.06, 900); }, fall: function () { tone(740, 0, 0.42, 'triangle', 0.1, 190); }, // 星星：鼓聲、啪、撕下來、掉下來
    page: function () { noise(0, 0.22, 1500, 0.6, 0.3); }, win: function () { [523, 523, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(f, [0, 0.12, 0.24, 0.36, 0.5, 0.64, 0.74, 0.88][i], i === 7 ? 0.6 : 0.16, 'triangle', 0.13); }); }, magic: function () { [880, 1175, 1480, 1760, 2093].forEach(function (f, i) { tone(f, i * 0.055, 0.24, 'sine', 0.06); }); }
  };
  F.snd = function (n) { if (off || F.hush || !SND[n] || !ctx()) return; try { SND[n](); } catch (e) {} };
  F.combo = function (n) { if (off || F.hush || !ctx()) return; var s = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], k = Math.min(s.length - 1, Math.max(0, n)); tone(440 * Math.pow(2, s[k] / 12), 0, 0.15, 'triangle', 0.12); tone(880 * Math.pow(2, s[k] / 12), 0.02, 0.12, 'sine', 0.05); };
  F.tone = function () { if (!off && !F.hush && ctx()) tone.apply(null, arguments); }; F.noise = function () { if (!off && !F.hush && ctx()) noise.apply(null, arguments); }; // 給別的檔案自己做聲音
  F.ctx = function () { return off || F.hush ? null : ctx(); }; F.out = function () { return out(); }; /* feel.js 的沙沙聲要一直響，跟著筆的快慢 */
  F.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  F.at = function (e) { if (Array.isArray(e)) return e; var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function layer() { var l = D.getElementById('fxLayer'); if (!l) { l = D.createElement('div'); l.id = 'fxLayer'; l.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9999'; D.body.appendChild(l); } return l; }
  F.layer = layer;
  F.burst = function (x, y, o) {
    if (calm) return; o = o || {}; var n = o.n || 16, l = layer(), cs = o.colors || ['#ff6b6b', '#ffd93d', '#4dc3ff', '#6bd66b', '#c58bff', '#ff9f43'];
    for (var i = 0; i < n; i++) { (function () {
      var e = D.createElement('div'), z = (o.size || 11) * (0.6 + Math.random() * 0.8), a = Math.PI * 2 * (i + Math.random()) / n, r = (o.spread || 120) * (0.45 + Math.random() * 0.75), dx = Math.cos(a) * r, dy = Math.sin(a) * r - (o.up || 40);
      if (o.emoji) { e.textContent = Array.isArray(o.emoji) ? o.emoji[i % o.emoji.length] : o.emoji; e.style.fontSize = z * 2 + 'px'; } else { e.style.width = z + 'px'; e.style.height = z * (Math.random() < 0.5 ? 1 : 0.5) + 'px'; e.style.background = cs[i % cs.length]; e.style.borderRadius = Math.random() < 0.4 ? '50%' : '2px'; }
      e.style.position = 'absolute'; e.style.left = x + 'px'; e.style.top = y + 'px'; l.appendChild(e);
      e.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + dx * 0.8 + 'px),calc(-50% + ' + dy + 'px)) rotate(' + Math.random() * 360 + 'deg) scale(1)', opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + (dy + 150) + 'px)) rotate(' + Math.random() * 720 + 'deg) scale(.7)', opacity: 0 }], { duration: (o.ms || 900) * (0.8 + Math.random() * 0.5), easing: 'cubic-bezier(.1,.8,.4,1)' }).onfinish = function () { e.remove(); };
    })(); }
  };
  F.fly = function (node, from, to, o) {
    o = o || {}; var a = F.at(from), b = F.at(to), l = layer(), ms = calm ? 10 : o.ms || 520, mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - (o.arc == null ? 80 : o.arc); node.style.position = 'absolute'; node.style.left = '0'; node.style.top = '0'; l.appendChild(node);
    function t(p, s, r) { return 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(-50%,-50%) scale(' + s + ') rotate(' + r + 'deg)'; } var fr = [], i, k, s0 = o.from || 1, s1 = o.scale == null ? 1 : o.scale, sp = o.spin || 0;
    for (i = 0; i <= 12; i++) { k = i / 12; fr.push({ transform: t([(1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * mx + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * my + k * k * b[1]], s0 + (s1 - s0) * k, sp * k) }); }
    return new Promise(function (res) { var done = false; function end() { if (done) return; done = true; node.remove(); res(); } node.animate(fr, { duration: ms, easing: o.ease || 'cubic-bezier(.45,.05,.8,.6)', fill: 'forwards' }).onfinish = end; setTimeout(end, ms + 200); });
  };
  F.shake = function (e, p) { if (calm || !e) return; p = p || 8; e.animate([0, -1, 1, -0.8, 0.8, -0.4, 0.4, 0].map(function (k) { return { transform: 'translate(' + k * p + 'px,' + (k * p * 0.4) + 'px)' }; }), { duration: 380 }); };
  F.bump = function (e, s) { if (calm || !e) return; e.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (s || 1.18) + ')' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' }); };
  F.text = function (x, y, s, o) { o = o || {}; var e = D.createElement('div'); e.textContent = s; e.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;font-weight:800;white-space:nowrap;font-size:' + (o.size || 30) + 'px;color:' + (o.color || '#e5484d') + ';text-shadow:0 2px 0 #fff,0 -2px 0 #fff,2px 0 0 #fff,-2px 0 0 #fff'; layer().appendChild(e); var hw = e.offsetWidth * 0.58 + 6; e.style.left = Math.max(hw, Math.min(root.innerWidth - hw, x)) + 'px'; /* 不要跑出螢幕 */ e.animate([{ transform: 'translate(-50%,0) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-22px) scale(1.15)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-46px) scale(1)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-70px) scale(1)', opacity: 0 }], { duration: o.ms || 1000 }).onfinish = function () { e.remove(); }; };
  F.count = function (e, a, b, ms) { if (calm || a === b) { e.textContent = b; return Promise.resolve(); } return new Promise(function (r) { var t0 = performance.now(); (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / (ms || 400))); e.textContent = Math.round(a + (b - a) * k); if (k < 1) requestAnimationFrame(f); else r(); })(t0); }); };
  root.FX = F;
})(window);
