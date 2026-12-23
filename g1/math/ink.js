/* =====================================================================
   數學的「題目」用手寫：一格一格把數字寫出來，不用按鍵盤（G1Ink）。樣子在 ink.css（class 都是 ik 加大寫開頭）。
   用法：G1M.drill／G1M.fill 的設定加 ink: true，並在頁面 math.js 下面載入這個檔案。亮起來的格子要寫什麼，就寫在下面的大格子裡：
     ・停筆 1 秒多（像 1 的等久一點，可能是 10）自己飛進亮著的格子，或是按「寫好了」；不說對錯，全部寫完按「好了」才改。
     ・飛進去的是他自己寫的字；寫對的會長出手腳站起來，寫錯的換成正確的數，角落留著他寫的那個（劃掉）。點格子可以重寫。
     ・🧽 點一下退一筆，按住全部擦掉。
     ・亂畫、看不懂不會填進去，請他再寫一次；同一格三次都看不懂，下面多一排數字鍵可以按。加號、減號還是按按鈕。
   辨認用四年級的批改引擎（../../handwriting，由 buddy.js 一起載入）；標準和「寫字考卷」一樣（numOk 是從 paper/app.js 抄來的，那邊改了這裡也要改）。
   引擎載不到就用原來的鍵盤。不存任何東西。
   ===================================================================== */
(function (root) {
  'use strict';
  var K = {}, D = document, G1 = root.G1, G1M = root.G1M;
  var T = { how: '用(ㄩㄥˋ)手(ㄕㄡˇ)寫(ㄒㄧㄝˇ)！', done: '寫(ㄒㄧㄝˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)', huh: '看(ㄎㄢˋ)不(ㄅㄨˋ)清(ㄑㄧㄥ)楚(ㄔㄨˇ)，再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！', flip: '數(ㄕㄨˋ)字(ㄗˋ)轉(ㄓㄨㄢˇ)錯(ㄘㄨㄛˋ)邊(ㄅㄧㄢ)了(˙ㄌㄜ)，再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！' };
  /* ---------- 是哪個數字 ---------- */
  function len(p) { var s = 0, i; for (i = 1; i < p.length; i++) s += Math.sqrt(Math.pow(p[i][0] - p[i - 1][0], 2) + Math.pow(p[i][1] - p[i - 1][1], 2)); return s; }
  function resample(p, n) { var L = len(p), o = [p[0]], i = 1, a = p[0], left = L / (n - 1), need = left, d; if (L < 0.01) { while (o.length < n) o.push(p[0]); return o; } while (o.length < n && i < p.length) { d = Math.sqrt(Math.pow(p[i][0] - a[0], 2) + Math.pow(p[i][1] - a[1], 2)); if (d >= need && d > 0) { a = [a[0] + (p[i][0] - a[0]) * need / d, a[1] + (p[i][1] - a[1]) * need / d]; o.push(a); need = left; } else { need -= d; a = p[i]; i++; } } while (o.length < n) o.push(p[p.length - 1]); return o; }
  function sharp(S) { var n = 0; S.forEach(function (s) { var p = resample(s, 14), i, d; for (i = 1; i < 13; i++) { d = Math.abs(Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) - Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0])); if (d > Math.PI) d = 2 * Math.PI - d; if (d > 1.9) n++; } }); return n; }
  function one(S, want, r) {
    r = r || root.HW.check(S, want); var n = want.length, b = root.HW.bbox(S), z = [Math.max(1, b[2] - b[0]), Math.max(1, b[3] - b[1])], bend, ink = S.reduce(function (a, s) { return a + len(s); }, 0);
    if (!(r.v === 'ok' || r.v === 'unsure' && !r.poor && (!r.as || r.as === want))) return false;
    bend = S.some(function (s) { var a = s[0], c = s[s.length - 1]; return len(s) > 1.09 * Math.max(6, Math.sqrt(Math.pow(c[0] - a[0], 2) + Math.pow(c[1] - a[1], 2))); });
    return S.length <= 2 * n + 1 && ink / Math.max(z[0], z[1]) <= 4.4 * (n > 1 ? 1.3 : 1) && z[1] / z[0] >= (n > 1 ? 0.4 : 0.6) && sharp(S) <= 2 * n && (bend || /^1+$/.test(want) || /[47]/.test(want) && S.length > n);
  }
  /* first：先看是不是這幾個（正確答案）；都不像再看 0～max。回傳數字，或 'flip'、''（看不懂） */
  K.read = function (S, first, max) {
    var l = first.map(String), i, m; for (i = 0; i <= max; i++) if (l.indexOf(String(i)) < 0) l.push(String(i));
    var R = [], ink = S.reduce(function (a, s) { return a + len(s); }, 0), b = root.HW.bbox(S), rough = S.length > 5 || sharp(S) > 4 || ink > 6 * Math.max(b[2] - b[0], b[3] - b[1], 8); if (rough) return ''; /* 亂畫一團：不用一個一個比 */
    for (i = 0; i < l.length; i++) { R[i] = root.HW.check(S, l[i]); if (R[i].v === 'ok' && one(S, l[i], R[i])) return +l[i]; } for (i = 0; i < l.length; i++) if (one(S, l[i], R[i])) return +l[i];
    m = S.map(function (s) { return s.map(function (p) { return [100 - p[0], p[1]]; }); }); for (i = 0; i < l.length; i++) if (/^[2345679]$/.test(l[i]) && one(m, l[i])) return 'flip'; return '';
  };
  /* ---------- 手寫的格子：用起來和 G1M.keypad 一樣 { setMode, hide } ---------- */
  /* opt：max、onPick(數字, 筆跡)、onOp、full() 都填好了沒、first() 現在這一格的正確答案 */
  K.pad = function (host, opt) {
    var mode = 'num', dead = false, pad, late, fails = 0, keys, box, msg, ok, stale = false;
    function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
    function build() {
      if (dead) return; clearTimeout(late); if (pad) pad.off(); pad = null; host.onclick = null; if (mode === 'op') { keys = G1M.keypad(host, { max: opt.max, onOp: opt.onOp }); keys.setMode('op'); return; }
      host.innerHTML = '<div class="ikW"><button type="button" class="ikB ikR" aria-label="退一筆，按住全部擦掉">🧽</button><div class="ikP"></div><button type="button" class="g1-btn g1-org ikB ikO" disabled>' + G1.zy(T.done) + '</button></div><div class="ikM">✏️ ' + G1.zy(T.how) + '</div><div class="ikK"></div>';
      box = host.querySelector('.ikP'); msg = host.querySelector('.ikM'); ok = host.querySelector('.ikO');
      pad = root.Pad.make(box, { want: opt.first().join('|'), ink: '#23262f', lw: 2 + box.offsetWidth * 0.032, idle: 1100, label: '寫數字的格子',
        onDown: function (me, cur) { clearTimeout(late); if (stale) { stale = false; me.S = [cur]; me.draw(); /* 看不懂的那次擦掉，只留剛落下的這一筆 */ } }, onStroke: function () { ok.disabled = false; msg.innerHTML = '✏️ ' + G1.zy(T.how); }, onIdle: function (me) { if (dead || !pad || me !== pad || pad.empty()) return; /* 已經飛進去的那一格 */ var n = K.read(pad.strokes(), opt.first(), opt.max); if (n === '' || n === 'flip') return; /* 還沒寫完或看不懂：等他按「寫好了」 */ late = setTimeout(go, n === 1 ? 1000 : 100); } });
      rub(host.querySelector('.ikR')); ok.onclick = go; if (fails > 2) more(); setTimeout(function () { if (!msg.isConnected) return; var tb = D.querySelector('.g1-tabs'), yd = D.querySelector('.bdYard') || D.querySelector('.g1-top'), low = tb && tb.getBoundingClientRect().top > innerHeight / 2 ? tb.getBoundingClientRect().top : innerHeight, d = msg.getBoundingClientRect().bottom + 10 - low; if (d > 0 || (yd && box.getBoundingClientRect().top < yd.getBoundingClientRect().bottom + 6)) scrollBy(0, d); /* 上面也不要被草地蓋住 */ }, 60); /* 整個大格子都要看得到，不要被下面的分頁蓋住 */
    }
    function rub(b) { var t, held = false; function off() { clearTimeout(t); b.classList.remove('ikH'); } b.onpointerdown = function () { held = false; off(); b.classList.add('ikH'); t = setTimeout(function () { off(); held = true; wipe(true); }, 600); }; b.onpointerup = b.onpointerleave = b.onpointercancel = off; b.oncontextmenu = function () { return false; }; b.onclick = function () { off(); if (held) held = false; else wipe(stale); }; }
    function wipe(all) { clearTimeout(late); if (!pad || pad.locked) return; if (all) { stale = false; pad.clear(); } else if (!pad.empty()) pad.undo(); ok.disabled = pad.empty(); }
    function more() { keys = G1M.keypad(host.querySelector('.ikK'), { max: opt.max, onPick: function (n) { fails = 0; clearTimeout(late); opt.onPick(n, ''); if (dead || mode !== 'num') return; if (opt.full && opt.full()) { mode = 'full'; host.innerHTML = ''; } else build(); } }); }
    function go() {
      clearTimeout(late); if (dead || !pad || pad.empty() || pad.locked) return; var n = K.read(pad.strokes(), opt.first(), opt.max), ink;
      if (n === '' || n === 'flip') { stale = true; ok.disabled = true; msg.innerHTML = G1.zy(T[n || 'huh']); G1.say(T[n || 'huh']); box.classList.remove('ikS'); void box.offsetWidth; box.classList.add('ikS'); if (++fails > 2) more(); return; }
      fails = 0; ink = pad.save(true); pad.lock(); opt.onPick(n, ink); if (dead || mode !== 'num') return; if (opt.full && opt.full()) { mode = 'full'; pad.off(); pad = null; host.innerHTML = ''; } /* 都寫好了：格子收起來，等他按「好了」；點格子可以重寫 */ else build();
    }
    if (root.HW && root.Pad) build(); else { host.innerHTML = '<div class="ikP ikWait"></div>'; root.G1Buddy.ready.then(function () { build(); }, function () { if (!dead) { keys = G1M.keypad(host, opt); keys.setMode(mode); } }); }
    return { el: host, digits: false, setMode: function (m) { m = m === 'op' ? 'op' : 'num'; if (m === mode) { if (keys && !pad && mode === 'num' && !(root.HW && root.Pad)) keys.setMode(m); return; } mode = m; if (root.HW && root.Pad) build(); else if (keys) keys.setMode(m); }, hide: function () { dead = true; clearTimeout(late); if (pad) pad.off(); host.innerHTML = ''; host.onclick = null; } };
  };
  /* 格子裡放他寫的；站起來 */
  K.show = function (box, ink) { box.innerHTML = root.Pad.svg(ink, { width: 9, pad: 8, color: '#23262f' }); box.classList.add('ikI'); };
  K.stand = function (box, ink) { if (!root.Crew) return; box.innerHTML = root.Crew.svg(ink, { dig: true, lv: 1, mood: 'happy', cls: 'cheer', col: '#3fa7f5' }); box.classList.add('ikU'); };
  /* 寫錯的：格子換成正確的數，角落留著他寫的 */
  K.was = function (box, ink) { box.insertAdjacentHTML('beforeend', '<i class="ikX" aria-hidden="true">' + root.Pad.svg(ink, { width: 12, pad: 8, color: '#8a5a00' }) + '</i>'); };
  root.G1Ink = K;
})(window);
