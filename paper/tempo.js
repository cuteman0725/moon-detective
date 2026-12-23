/* =====================================================================
   節奏：不是新玩法，只管「多快、停多久、什麼時候換孩子動手」。放在 app.js 後面、其他外掛前面。
     Tempo.rate(2)      現在演得多快（1＝平常）。FX.wait 和 element.animate 都照這個跑，演到一半改也算數，所以所有外掛不用改
     Tempo.show(true)   正在演（孩子沒事做）：點一下畫面，眼前這一段馬上演完（剛開始的 0.6 秒不算，免得交卷連點兩下就跳過）
     Tempo.hop(字)      標題列放一顆「跳到分數」；按了以後一路超快、不出聲（jump），寫分數以前恢復（land）。每一題照樣算、照樣記，只是不演
     Tempo.hit(1～3)    打中的那一下：聲音、震動、停格同一瞬間，停完才抖、才噴碎片（1 輕、2 平常、3 最後一擊）→ Promise
     Tempo.scroll(y)    捲過去，捲完才往下演（瀏覽器自己的 smooth 不知道什麼時候到）
     Tempo.strike(fx, K) 合體以後孩子自己打三拳：前兩拳頭目一次比一次扁，第三拳就是最後一擊（5 秒沒按、打到一半停手，就自己打完）→ Promise
     Tempo.card(…)      收尾第一眼：分數、今天最厲害的字、明天會怎樣、今天新來的隊員、「再來一張」。其他的收在下面，按了才看
     Tempo.later(函式)  收在下面的東西要演的：打開才演
   批改的快慢（app.js 的 grade）：第一題完整演 → 中間一題比一題快 → 最後一個寫對的慢動作。
   「再來一張」＝換一科（國語 ↔ 數學），種類照 kinds.js 輪；這樣開的考卷不出「頭目搗蛋」，一打開就能寫。漫畫、信、晚上的事都還留著，回桌上才演。
   沒有多存任何資料。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, W0 = F.wait, el = G.el, $ = G.$, rate = 1, boost = 1, frozen = false, on = false, waits = [], live = [], bt = 0, t0 = 0, hop = null, T = window.Tempo = {};
  function now() { return performance.now(); }
  function speed() { return frozen ? 0 : rate * boost; }
  /* ---------- 等待：記得還剩多少，快慢一改就重新算 ---------- */
  function arm(w) { clearTimeout(w.t); w.at = now(); w.v = speed(); if (w.v) w.t = setTimeout(function () { waits.splice(waits.indexOf(w), 1); w.r(); }, Math.max(0, w.left / w.v)); }
  F.wait = function (ms) { return new Promise(function (r) { var w = { left: +ms || 0, r: r }; waits.push(w); arm(w); }); };
  function retime() {
    var v = speed(); waits.slice().forEach(function (w) { w.left -= (now() - w.at) * w.v; arm(w); });
    live = live.filter(function (a) { return a.playState === 'running' || a.playState === 'paused'; }); live.forEach(function (a) { try { if (!v) a.pause(); else { a.playbackRate = v; if (a.playState === 'paused') a.play(); } } catch (e) {} });
  }
  var A0 = Element.prototype.animate; Element.prototype.animate = function (f, o) { var a = A0.call(this, f, o), v; if (!on && speed() === 1 || o && o.iterations > 1) return a; /* 寫字的時候完全不插手 */ v = speed(); try { if (v) a.playbackRate = v; else a.pause(); } catch (e) {} live.push(a); if (live.length > 160) live = live.filter(function (x) { return x.playState === 'running' || x.playState === 'paused'; }); return a; };
  T.rate = function (v) { if (v == null) return rate; if (v !== rate) { rate = v; retime(); } return v; };
  T.show = function (v) { on = !!v; if (on) t0 = now(); else { T.land(); rate = 1; boost = 1; clearTimeout(bt); retime(); } };
  T.beat = function () { if (!hop && boost !== 1) { boost = 1; clearTimeout(bt); retime(); } }; // 下一段要演了：剛剛那一下的加速到這裡為止
  T.skip = function () { if (hop) return; boost = 9; retime(); clearTimeout(bt); bt = setTimeout(T.beat, 420); };
  document.addEventListener('pointerdown', function (e) { var t = e.target; if (T.aim || on && now() - t0 < 600) return; if (t.closest && (on && !t.closest('button,a,input,.xmF') || t.closest('.pkStage'))) T.skip(); }, true);

  /* ---------- 跳到分數：標題列的按鈕 ---------- */
  T.hop = function (txt) { $$('.tmHop').forEach(function (b) { b.remove(); }); if (!txt) return; var b = el('<button type="button" class="tmHop">' + txt + '<i>▸▸</i></button>'); $('.bar').insertBefore(b, $('#snd')); b.onclick = T.jump; };
  T.jump = function () { var c = G.cur; if (hop || !on || !c) return; hop = { hush: F.hush, calm: F.calm }; c.hop = c.fast = true; F.hush = F.calm = true; T.last(false); T.hop(''); boost = 40; clearTimeout(bt); retime(); };
  T.land = function () { T.hop(''); if (!hop) return; F.hush = hop.hush; F.calm = hop.calm; hop = null; boost = 1; if (G.cur) G.cur.fast = false; retime(); $$('body > .bub,.lvup,.mvn').forEach(function (e) { e.remove(); }); };

  /* ---------- 打中：聲音、震動、停格對在一起 ---------- */
  T.hit = function (p) {
    if (!p) return Promise.resolve(); try { if (navigator.vibrate && !F.mute()) navigator.vibrate(p > 2 ? [45, 25, 70] : p > 1 ? 22 : 10); } catch (e) {} if (F.calm || boost > 1) return Promise.resolve();
    if (p > 2) { var f = el('<i class="tmFlash"></i>'); document.body.appendChild(f); setTimeout(function () { f.remove(); }, 170); }
    frozen = true; retime(); return W0([0, 34, 60, 130][p]).then(function () { frozen = false; retime(); });
  };
  T.scroll = function (y, ms) {
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); var a = scrollY, d = y - a, t0 = now(); if (F.calm || Math.abs(d) < 4) { scrollTo(0, y); return Promise.resolve(); } ms = ms / Math.max(1, speed() || 1);
    return new Promise(function (r) { (function f() { var k = Math.min(1, (now() - t0) / ms), e = 1 - Math.pow(1 - k, 3); scrollTo(0, a + d * e); if (k < 1) requestAnimationFrame(f); else r(); })(); setTimeout(r, ms + 120); });
  };
  /* 最後一個寫對的：四周暗下來、鼓聲，慢慢打 */
  T.last = function (v) { var e = $('.tmLast'); if (e) e.remove(); if (v && !F.calm) { document.body.appendChild(el('<div class="tmLast"></div>')); F.snd('drum'); } };

  /* ---------- 合體：最後三拳，孩子自己打 ---------- */
  T.strike = function (fx, K) {
    var b = el('<button type="button" class="tmHit" data-next aria-label="打！"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3l11 17 19-9-1 21 20 5-14 16 14 16-20 5 1 21-19-9-11 17-11-17-19 9 1-21-20-5 14-16L1 37l20-5-1-21 19 9z" fill="#ffd23e" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M29 47q0-9 8-9 1-7 9-6 4-5 10-1 8-2 9 6 7 2 6 10v11q0 13-15 13h-9q-18 0-18-15z" fill="#fff" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M38 39v11M47 33v15M57 33v15M30 56q9 5 18-1" fill="none" stroke="#2a1b3d" stroke-width="3.5" stroke-linecap="round"/></svg><b>打！</b><em><u></u><u></u><u></u></em></button>'), was = rate, tx = $('b', b), pip = $$('u', b), gi = $('.giant', fx), kv = $('svg', K), n = 0, sec = 0, late = 0, done = false, t, beat;
    T.beat(); T.aim = true; fx.appendChild(b); T.rate(1); fx.classList.add('tmAim'); F.snd('hug'); Mon.mood(K, 'scared'); if (kv) { kv.style.transformOrigin = '50% 96%'; kv.style.transition = 'scale .12s cubic-bezier(.3,1.8,.5,1)'; }
    return new Promise(function (ok) {
      function tap(e) { // 點哪裡都算，不用對準。同一下的 pointerdown 和 click 只算一次
        if (e.type === 'click') { if (now() - late < 700) return; } else late = now(); e.preventDefault(); e.stopPropagation(); if (done) return; punch(); if (!done) { clearTimeout(t); t = setTimeout(rest, 800); }
      }
      function rest() { if (done || !b.isConnected) return; punch(); if (!done) setTimeout(rest, F.calm ? 60 : 190); } // 沒按、打到一半停手：巨人自己打完
      function punch() {
        n++; if (pip[n - 1]) pip[n - 1].className = 'on'; F.snd('slap'); try { if (navigator.vibrate && !F.mute()) navigator.vibrate(n > 2 ? 30 : 16); } catch (x) {} if (n > 2) return end();
        var a = F.at(K), sx = n > 1 ? 'flat' : 'hit'; F.snd('hit'); F.combo(n * 3); F.burst(a[0] - 20, a[1], { n: 10 + n * 4, spread: 150, colors: ['#ffd23e', '#fff', '#ff7f6a'] }); if (kv) kv.style.scale = n > 1 ? '1.2 .68' : '1.1 .84'; Mon.mood(K, sx); K.appendChild(el('<i class="tmPl tmPl' + n + '"></i>')); /* 頭目凹下去，臉上多一塊 OK 繃 */
        G.anim(K, [{ translate: '0 0' }, { translate: '26px 0', offset: 0.25 }, { translate: '-8px 0', offset: 0.6 }, { translate: '0 0' }], { duration: 200 }); if (gi) G.anim(gi, [{ translate: '0 0', rotate: '0deg' }, { translate: innerWidth * 0.1 + 'px 0', rotate: n > 1 ? '-5deg' : '7deg', offset: 0.35 }, { translate: '0 0', rotate: '0deg' }], { duration: 190, easing: 'ease-out' });
        F.shake(fx, 8 + n * 3); tx.textContent = n > 1 ? '最後一下！' : '再一下！'; b.classList.add('go'); b.style.setProperty('--z', 1 + n * 0.12); G.anim(b.firstChild, [{ transform: 'scale(.7)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 170 });
      }
      function end() { done = true; clearTimeout(t); clearInterval(beat); setTimeout(function () { T.aim = false; }, 900); /* 連點停不下來的手指，不要把最後那一下跳過 */ fx.removeEventListener('pointerdown', tap, true); fx.classList.remove('tmAim'); b.classList.add('on'); setTimeout(function () { b.remove(); }, 130); T.rate(was); ok(); }
      b.onclick = tap; fx.addEventListener('pointerdown', tap, true); t = setTimeout(rest, F.calm ? 1500 : 5000);
      beat = setInterval(function () { if (!b.isConnected) return clearInterval(beat); if (n) return; F.snd('drum'); b.style.setProperty('--z', 1 + ++sec * 0.1); }, 1000); // 還沒按：每一秒大一點
    });
  };

  /* ---------- 收尾第一眼 ---------- */
  var wait = [], shut = false; T.later = function (f) { if (shut) wait.push(f); else f(); };
  function other(s) { return s === 'cn' ? 'ma' : 'cn'; }
  /* 今天最厲害的：隔最久還記得 → 上次寫錯今天會了 → 寫得最漂亮 → 自己救回來的 → 第一次就寫對 */
  function star(J) {
    var sv = window.Cage && Cage.saved(); if (sv) return [sv, '謝謝你救我！', '你救出來的']; /* 今天被關起來的那一個 */ var c = G.cur, q = G.sh.q, l, ok = q.filter(function (x) { return x.mem && x.res && x.res.v === 'ok'; }), k = ok.filter(function (x) { return x.gap > 1; }).sort(function (a, b) { return b.gap - a.gap; })[0]; if (k) return [k.mem, '隔 ' + k.gap + ' 天還記得'];
    k = ok.filter(function (x) { return x.rev; })[0]; if (k) return [k.mem, '上次寫錯，今天會了']; if (c.best && (k = ok.filter(function (x) { return x.it.boxes[0].want === c.best.ch; })[0])) return [k.mem, '寫得最漂亮'];
    k = q.filter(function (x) { return x.mem && x.fixed; })[0]; if (k && !ok.length) return [k.mem, '自己救回來的']; if (ok[0]) return [ok[0].mem, '第一次就' + (c.s === 'cn' ? '寫' : '做') + '對']; l = J[0]; return l ? [l.o, '今天入隊'] : null;
  }
  /* 明天真的會發生的一件事（和下面「明天」那一塊說的一樣） */
  /* 差幾題就 100 分：寫錯 1～4 個，而且都寫對真的會是 100 分，才說 */
  function gap() {
    var sh = G.sh, c = G.cur, a = sh.first == null ? c.score : sh.first, l = sh.q.filter(function (q) { return q.res && q.res.v !== 'ok'; }), d = l.reduce(function (n, q) { return n + (q.res.max || 0) - (q.res.pts || 0); }, 0), w; if (!l.length || l.length > 4 || a + d !== 100) return '';
    w = c.s === 'cn' ? l.map(function (q) { var b = q.it.boxes[0]; return b.k === 'han' ? b.want : q.m.ch; }).filter(function (x, i, t) { return x && x.length === 1 && t.indexOf(x) === i; }) : []; return '<p class="tmGap">' + (w.length === l.length ? '「' + w.join('、') + '」' : '這 ' + l.length + ' 題') + '下次一次寫對，就 <b>100</b> 分</p>';
  }
  /* 今天新來的、升級的，還有隊長的新裝備：站成一排，點了看他 */
  function news(J, cap) {
    var l = J.filter(function (m) { return m.fresh || m.to > m.from; }), max = innerWidth < 600 ? 5 : 8, f = l.filter(function (m) { return m.fresh; }).length, more = l.length - max; if (!l.length && !cap) return '';
    return '<div class="tmNew"><small>' + (f ? '新來的' : l.length ? '升級了' : '隊長') + '</small>' + l.slice(0, max).map(function (m) { return '<button type="button" class="tmP' + (m.o.kd === 'num' || m.o.words ? ' wide' : '') + '" data-i="' + J.indexOf(m) + '" aria-label="' + (m.o.f === 'num' ? m.o.n : m.o.ch) + '"><i>' + G.spr(m.o, { mood: 'happy', cls: 'cheer' }) + '</i>' + (m.fresh ? '' : '<em>Lv.' + m.to + '</em>') + '</button>'; }).join('') + (more > 0 ? '<b>＋' + more + '</b>' : '') + (cap ? '<span class="tmP tmGe"><i>' + Crew.GEAR[cap].svg + '</i><em>隊長的' + Crew.GEAR[cap].n + '</em></span>' : '') + '</div>';
  }
  function morrow(tom) { var b = G.boss(G.today + 1); return [G.letter(G.today + 1), '拆信', b.i.hint, tom.length]; }
  function fold(on) { var f = $('.foot'); if (f) f.classList.toggle('tmF', on); }
  T.card = function (x) {
    var c = G.cur, sh = G.sh, plain = !(c.kind === 'mine' || c.pr || c.x && c.x.ex && c.x.ex.m === 'easy') /* 自己出的、紙考卷、考前一天：照原本的收尾 */, s = star(x.J), m = morrow(x.tom), lz = !!G.lazy && G.lazy(), o = lz ? c.s : other(c.s), big = c.kind === 'big', a = sh.first == null ? c.score : sh.first, low = !c.perfect && (sh.now || c.score) < 70, got = sh.q.filter(function (q) { return q.fixed; }).length, e; wait = []; shut = false; if (!plain) return;
    e = el('<section class="tmTop' + (c.perfect ? ' gold' : low && s ? ' tmLow' : '') /* 分數低：先看到救回來的字，分數縮小 */ + '"><div class="tmRow"><div class="tmC tmS"><small>' + (sh.now ? '訂正以後' : '今天的分數') + '</small><b class="tmN">' + (sh.now || c.score) + '</b><i>' + (sh.now ? '<s>' + a + '</s> 補回 ' + (sh.now - a) + ' 分' : c.perfect ? '全部寫對！' : '分') + '</i></div>'
      + (s ? '<button type="button" class="tmC tmW" aria-label="' + (s[2] || '今天最厲害的') + '"><small>' + (s[2] || '今天最厲害') + '</small><span class="tmHero' + (s[0].kd === 'num' || s[0].words ? ' wide' : '') + '">' + G.spr(s[0], { mood: 'happy', cls: 'cheer' }) + '</span><i>' + (low && got ? '救回 <b>' + got + '</b> 個！' : s[1]) + '</i></button>' : '') + '<div class="tmC tmM"><small>明天</small><span class="tmL">' + m[0] + '</span><i>' + (m[3] ? '叫醒 ' + m[3] + ' 個隊員' : '桌上有一封信') + '</i></div></div>'
      + news(x.J, x.cap) + gap() + '<div class="tmBt' + (lz ? ' tmSv' : '') + '"><button type="button" class="btn big tmBy">今天收工<small>' + (lz ? '明天再打' : '明天見') + '</small></button><button type="button" class="btn big tmGo">' + (lz ? (window.Owe && Owe.now() ? '去救他們<small>還關著 ' + G.stuck() + ' 個</small>' : '再打一次<small>' + G.boss(G.today).n + '還沒走</small>') : '再來一張<small>換' + G.SUBJ[o] + '</small>') + '</button></div><button type="button" class="tmMore" aria-expanded="false">' + '看隊員和更多 ▾</button></section>');
    x.loot.parentNode.insertBefore(e, x.loot); var L = x.loot; if (!big) { shut = true; L.classList.add('tmShut'); fold(true); } else $('.tmMore', e).remove();
    $$('.tmP[data-i]').forEach(function (b, i) { b.onclick = function () { G.card(x.J[+b.getAttribute('data-i')].o); }; if (!F.calm) G.anim(b.firstChild, [{ transform: 'translateY(34px) scale(.3)' }, { transform: 'translateY(-16px) scale(1.12)', offset: 0.6 }, { transform: 'none' }], { duration: 340, delay: 260 + i * 60, fill: 'backwards', easing: 'ease-out' }); });
    if (s) $('.tmW', e).onclick = function () { G.card(s[0]); }; $('.tmL', e).onclick = function () { F.snd('wake'); F.shake($('.letter', e), 10); G.sayAt($('.tmL', e), m[2], 1700); };
    var mo = $('.tmMore', e); if (mo) mo.onclick = function () { var op = L.classList.toggle('tmShut'); mo.setAttribute('aria-expanded', !op); mo.textContent = op ? '看隊員和更多 ▾' : '收起來 ▴'; fold(op); F.snd('page'); if (op) return; shut = false; T.scroll(scrollY + L.getBoundingClientRect().top - 74, 260); wait.splice(0).forEach(function (f) { f(); }); };
    $('.tmBy', e).onclick = function () { var b = $('#ok'); if (b) b.click(); }; /* 和下面那顆「回桌上／看漫畫」是同一件事，所以下面那顆先收起來（.tmF），打開「看隊員和更多」再放回來 */
    $('.tmGo', e).onclick = function () { if (this.disabled) return; this.disabled = true; F.snd('page'); if (lz && window.Owe && Owe.now()) return Owe.go(); T.again = true; G.start(o); };
    if (!F.calm) { var n = $('.tmN', e), z = $('.tmHero', e); setTimeout(function () { F.snd('stamp'); F.bump(n, 1.3); }, 120); /* 分數直接寫好，和標題一樣，不慢慢數 */ if (z) G.anim(z, [{ transform: 'translateY(50px) scale(.3)' }, { transform: 'translateY(-14px) scale(1.12)', offset: 0.7 }, { transform: 'none' }], { duration: 380, delay: 90, fill: 'backwards', easing: 'ease-out' }); }
  };
  G.on('end', function () { var b = $('.tmBy'), ok = $('#ok'); if (b && ok && /漫畫/.test(ok.textContent)) { b.classList.add('two'); b.innerHTML = '<b>看漫畫</b><small>看到一半，換你畫</small>'; } }); // 有新的一集（story.js 改了那顆按鈕的字）
  /* 接著寫的那一張：一打開就能寫，不用先把考卷弄好 */
  G.on('write', function () { T.show(false); T.last(false); if (T.again && G.cur) { G.cur.again = true; T.again = false; } }); G.on('home', function () { T.again = false; T.show(false); T.last(false); $$('.tmHit').forEach(function (e) { e.remove(); }); T.aim = false; });
  function $$(s, e) { return G.$$(s, e); }
})();
