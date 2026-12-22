/* =====================================================================
   字怪考卷：考卷上的空格，是被「字怪」吃掉的字。把字寫回去，把牠擠出格子。

   一張考卷怎麼玩（phase）
     home   昨晚字怪溜進考卷。昨天寫錯的那幾隻貼著 OK 繃，趴在考卷上緣等著報仇
     write  每個格子蹲一隻字怪。筆尖一碰牠就縮到左上角發抖（.shy），每一筆擠牠一下，
            停筆以後整個格子變成牠的手抱著那個字（.hugged，眼睛亂轉）。全程不透露對錯
     grade  交卷決戰：紅筆一題一題改。寫對＝孩子的字戴上拳套把字怪打進瓶子（連擊、音越來越高）；
            寫錯＝字怪把不一樣的那幾筆嚼掉，變胖坐在格子裡。按一下畫面可以加快
     fix    最後反擊：一隻一隻面對面，看清楚哪幾筆不對 → 蓋起來自己寫 → 打扁、裝瓶（流程在 Sheet.fix，演出在 duel()）
     end    考卷上面多一排戰利品：今天抓到的瓶子、昨天和今天的字、明天誰會回來

   存了什麼（都在 Sheet.store 的 paperV1 裡，不動 st.cards）
     hist、ink、draft     和基本版一樣。draft 多一個 f＝出題時指定要先出的卡（還原同一張考卷要用）
     mon.book[key]        字怪圖鑑：{ 字怪的長相欄位（看 Mon.of）, id 卡片, d 第一次抓到, last 最近寫對, t 第一次就寫對幾天, ink 寫對的筆跡, crown 馴服那天, hurt 是訂正才抓到的 }
                          隔天以後同一個字又寫對 → crown（戴皇冠）。寫錯不會被拿走
     mon.rev[]            報仇名單：{ id, s 科目, as 題型, m 長相, d 哪天寫錯, n 錯幾次, ink 寫錯的筆跡, bi 第幾格 }。隔天出題一定先出；寫對就拿掉
   長相在 mon.js（部首＝顏色和特徵、筆畫＝大小），動作在 mon.css。
   ===================================================================== */
(function () {
  'use strict';
  var P = Paper, S = SRS, F = FX, app = document.querySelector('#app'), sh = null, st, cur = null, phase = 'home', store = Sheet.store.load(), today = S.dayNum();
  var bag = store.mon = store.mon || { v: 1, book: {}, rev: [] };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function save() { Sheet.store.save(); }
  function go(s) { phase = s; document.body.setAttribute('data-phase', s); if (s !== 'home') deep(); }
  /* 平板的「上一頁」（瀏覽器按鈕、從邊邊滑）：回到首頁，不要整個離開 */
  var skip = false; function deep() { if (!(history.state && history.state.inn)) history.pushState({ inn: 1 }, ''); }
  function shut() { $$('.pnBg').forEach(function (x) { x.parentNode.removeChild(x); }); document.documentElement.classList.remove('noScroll'); document.body.classList.remove('noScroll'); }
  window.addEventListener('popstate', function () { if (skip) { skip = false; return; } if (phase === 'grade') { deep(); return; } shut(); home(); });
  $('#snd').onclick = function () { this.textContent = F.mute(!F.mute()) ? '🔇' : '🔊'; }; $('#snd').textContent = F.mute() ? '🔇' : '🔊';
  $('.bar .home').onclick = function (e) { if (phase === 'home' && !$('.book')) return; e.preventDefault(); if (phase !== 'grade') home(); };
  function bar(t, back) { $('.bar .ttl').textContent = t; $('.bar .home').textContent = back ? '← 首頁' : '← 四年級'; }
  function foot(h) { var f = $('.foot'); if (f) f.remove(); if (h) { f = el('<div class="foot">' + h + '</div>'); document.body.appendChild(f); } return f; }
  function clean() { foot(); $$('.combo,.bub').forEach(function (x) { x.remove(); }); if (sh) { sh.off(); sh = null; } cells = []; app.innerHTML = ''; scrollTo(0, 0); }
  function anim(e, fr, o) { if (!e || F.calm) return Promise.resolve(); var a = e.animate(fr, o); return new Promise(function (r) { a.onfinish = r; setTimeout(r, (o.duration || 0) + (o.delay || 0) + 80); }); }
  function names(l) { return l.slice(0, 3).map(function (m) { return m.n; }).join('、') + (l.length > 3 ? '還有 ' + (l.length - 3) + ' 隻' : ''); }
  function books() { return Object.keys(bag.book).map(function (k) { return bag.book[k]; }); }
  function back(s) { return bag.rev.filter(function (r) { return r.d < today && (!s || r.s === s); }); } // 今天會回來報仇的
  function dayName(d) { var n = today - d; return n === 0 ? '今天' : n === 1 ? '昨天' : n === 2 ? '前天' : n + ' 天前'; }

  /* ---------- 一格一隻字怪 ---------- */
  var cells = []; // 畫面上活著的字怪（眼睛會跟著筆尖）
  function Cell(box, m, o) {
    o = o || {}; this.veil = o.veil; var sk = o.veil || m, b = box.getBoundingClientRect(), w = Math.min(b.width * 1.12, b.height * 1.0), me = this; me.box = box; me.m = m; me.n = 0; me.big = o.big;
    me.el = el('<span class="cm">' + Mon.svg(sk, me.rest = o.rest || ['idle', 'chew', 'smirk', 'idle', 'sleep', 'chew'][sk.h % 6], { band: o.band, crown: o.crown }) + '</span>');
    me.el.style.cssText = '--w:' + w.toFixed(0) + 'px;--dx:' + (-b.width / 2 + 3).toFixed(0) + 'px;--dy:' + (-b.height / 2 + 3).toFixed(0) + 'px;--k:' + ((o.big ? 70 : 38) / w).toFixed(3); box.style.setProperty('--mc', Mon.color(sk)); box.insertBefore(me.el, box.firstChild); cells.push(me); me.set('sit');
  }
  Cell.prototype.set = function (s) {
    if (this.st === s) return; this.st = s; this.el.className = 'cm ' + s; this.box.classList.toggle('hugged', s === 'hug');
    Mon.mood(this.el, { sit: this.rest, shy: 'scared', hug: 'hug', front: 'chomp', fat: 'smug' }[s]);
  };
  Cell.prototype.poke = function (n) { // 每寫一筆：擠一下
    this.set('shy'); anim(this.el.firstChild, [{ transform: 'none' }, { transform: 'translate(-5px,-4px) scale(.72,1.16) rotate(-9deg)' }, { transform: 'translate(2px,1px) scale(1.1,.9)' }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); if (n % 2) F.snd('squeak');
  };
  Cell.prototype.show = function (band) { // 交卷了：拿掉面具
    if (!this.veil) return; this.veil = null; this.el.innerHTML = Mon.svg(this.m, 'chomp', { band: band }); this.box.style.setProperty('--mc', Mon.color(this.m)); var a = F.at(this.box); F.burst(a[0], a[1], { n: 6, colors: ['#3b3352', '#6f6786'], spread: 60, ms: 500 });
  };
  Cell.prototype.off = function () { this.box.classList.remove('hugged'); this.el.remove(); cells = cells.filter(function (c) { return c !== this; }, this); };
  var lookAt = 0; document.addEventListener('pointermove', look, { passive: true }); document.addEventListener('pointerdown', look, { passive: true });
  function look(e) {
    var t = Date.now(); if (t - lookAt < 110 && e.type === 'pointermove') return; lookAt = t; var l = phase === 'home' ? $$('.cast .who').map(function (x) { return { el: x }; }) : cells;
    l.forEach(function (c) { var r = c.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * 0.45, d = Math.sqrt(x * x + y * y) || 1, k = Math.min(1, d / 60) * 4.5; c.el.style.setProperty('--lx', (x / d * k).toFixed(1) + 'px'); c.el.style.setProperty('--ly', (y / d * k).toFixed(1) + 'px'); });
  }
  /* 字怪說話：泡泡夾在畫面裡面，不會被切掉 */
  function bubble(at, txt, cls) {
    $$('.bub').forEach(function (x) { x.remove(); }); var r = at.getBoundingClientRect(), b = el('<div class="bub ' + (cls || '') + '">' + txt + '</div>'); document.body.appendChild(b);
    var w = b.offsetWidth, h = b.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), up = r.top - h - 16 > 64; b.style.left = x + 'px'; b.style.top = (up ? r.top - h - 14 : r.bottom + 16) + 'px'; b.classList.toggle('dn', !up); b.style.setProperty('--tx', Math.max(16, Math.min(w - 26, r.left + r.width / 2 - x - 8)) + 'px'); return b;
  }

  /* ---------- 首頁：昨晚的事 ---------- */
  var SUB = { cn: '吃掉 12 個字', ma: '吞掉 8 個答案', na: '吞掉 8 個答案', so: '吞掉 8 個答案' };
  var CROWD = [['河', 'water', 8], ['炒', 'fire', 8], ['快', 'heart', 7], ['釘', 'metal', 10], ['糕', 'grain', 16]]; // 首頁的群眾演員：都不是題庫會考的字，才不會洩題
  function home() {
    clean(); go('home'); if (history.state && history.state.inn) { skip = true; history.back(); } bar('字怪考卷'); st = S.load(); today = S.dayNum();
    var half = store.draft && store.draft.d === today ? store.draft : null, did = store.hist.filter(function (h) { return h.d === today; }), rv = back(), bk = books().sort(function (a, b) { return b.last - a.last; }), crowned = bk.filter(function (x) { return x.crown; }).length;
    var tom = bag.rev.filter(function (r) { return r.d === today; }), cast = rv.slice(0, 4).map(function (r, i) { return { m: hush(r, i), mood: 'angry', band: Math.min(2, r.n) }; });
    if (!rv.length) cast = tom.slice(0, 3).map(function (r) { return { m: r.m, mood: 'smirk', band: Math.min(2, r.n) }; }); // 今天打完了：正在包紮的坐在前面
    CROWD.forEach(function (c) { if (cast.length < (rv.length > 3 ? 4 : 5)) cast.push({ m: Mon.extra(c[0], c[1], c[2]), mood: ['smirk', 'chew', 'idle', 'chew', 'sleep'][cast.length] }); });
    var subs = ['cn', 'ma', 'na', 'so'].sort(function (a, b) { return !!back(b).length - !!back(a).length; }), story, h;
    if (rv.length) story = '<h2>牠們回來報仇了！</h2><p>' + (rv.length > 5 ? '好幾隻字怪' : rv.length > 1 ? rv.length + ' 隻字怪' : hush(rv[0]).n) + '貼著 OK 繃，趴在考卷上等你。<br>' + (rv.length > 5 || today - Math.max.apply(null, rv.map(function (r) { return r.d; })) > 2 ? '不用一次打完，今天先打一張就好。' : '這次一次寫對，讓牠們心服口服。') + '</p>';
    else if (did.length) story = '<h2>今天打了 ' + did.length + ' 場</h2><p>' + (tom.length ? names(tom.map(function (r) { return r.m; })) + '正在貼 OK 繃，明天會回來找你。' : '考卷上安安靜靜，一隻都不剩。') + '</p>';
    else story = '<h2>昨天晚上，一群<span class="gap"></span>溜進考卷</h2><p>牠們把字吃掉，蹲在空格裡打飽嗝。<br>拿起筆，把字寫回去，把牠們擠出來！</p>';
    h = '<div class="scene"><div class="moon"></div><h1 class="logo" aria-label="字怪考卷">' + '字怪考卷'.split('').map(function (c, i) { return '<span class="t' + i + '">' + (i === 1 ? '<i>' + Mon.svg(Mon.extra('怪', 'eye'), 'chew') + '</i>' : c) + '</span>'; }).join('') + '</h1>'
      + '<div class="cast">' + cast.map(function (x, i) { return '<button type="button" class="who w' + i + '" aria-label="' + x.m.n + '">' + Mon.svg(x.m, x.mood, { band: x.band }) + '</button>'; }).join('') + '</div>'
      + '<div class="slip"><i class="bt a"></i><i class="bt b"></i><i class="bt c"></i>' + story + (half ? '<button type="button" class="btn big wide" data-go="half">接著寫' + P.SUBJ[half.s] + '考卷<small>寫到一半，字怪還抱著字不放</small></button>' : '')
      + '<div class="subs">' + subs.map(function (s) { var n = back(s).length, last = store.hist.filter(function (x) { return x.s === s; }).pop(); return '<button type="button" class="sub s-' + s + (s === 'cn' || s === 'ma' || n ? '' : ' small') + '" data-s="' + s + '" aria-label="' + P.SUBJ[s] + '"><b>' + P.SUBJ[s] + '</b><small>' + (n ? n + ' 隻回來報仇' : last ? dayName(last.d) + ' ' + (last.now || last.score) + ' 分' : '被' + SUB[s]) + '</small></button>'; }).join('') + '</div></div>'
      + '<button type="button" class="shelf" data-go="book"><span class="jars">' + (bk.length ? bk.slice(0, innerWidth < 600 ? 3 : 4).map(function (x) { return Mon.jar(x, x.crown ? 'happy' : 'idle', { still: true, belly: x.ch, crown: !!x.crown }); }).join('') : [0, 1, 2, 3].slice(0, innerWidth < 600 ? 2 : 4).map(function () { return '<span class="jar"><i class="cork"></i><i class="glass none"></i></span>'; }).join('')) + '</span><span class="sname"><b>字怪圖鑑</b><small>' + (bk.length ? '抓到 ' + bk.length + ' 隻' + (crowned ? '，馴服 ' + crowned + ' 隻' : '') : '瓶子還是空的') + '</small></span></button></div>';
    app.innerHTML = h;
    $$('[data-s]', app).forEach(function (b) { b.onclick = function () { F.snd('page'); start(b.getAttribute('data-s')); }; });
    $$('.who', app).forEach(function (b) { b.onclick = function () { F.snd('boing'); anim(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.2,.7)', offset: 0.2 }, { transform: 'translateY(-34px) scale(.9,1.12)', offset: 0.55 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); }; });
    if (rv.length) setTimeout(function () { var w = $('.cast .w0'); if (w && phase === 'home' && !$('.book')) { $('.scene').appendChild(el('<div class="hey">' + (hush(rv[0]).belly !== '？' ? '還記得「' + hush(rv[0]).belly + '」' : '猜猜我是誰') + '？<br>我又來了！</div>')); F.snd('wake'); } }, 350);
    if (half) $('[data-go=half]').onclick = function () { start(half.s, half); };
    $('[data-go=book]').onclick = book;
  }
  /* 出題以前提到昨天的字怪，不能把答案講出來：看注音寫國字只說注音，其他都蒙面 */
  function hush(r, i) { var m = r.m, c = SRS_CARD(r.id); if (m.f === 'num') return Object.assign({}, m, { n: '數字怪', belly: '？' }); return c && c.type === 'write' && m.belly && m.belly !== '？' ? Object.assign({}, m, { n: m.belly + '怪' }) : Mon.mask(m, i || 0); }
  function SRS_CARD(id) { return REVIEW_BANK.cards.filter(function (c) { return c.id === id; })[0]; }
  function veil(q) { return q.it.type === 'zi' || q.it.type === 'yin' || q.m.f === 'num' ? null : Mon.mask(q.m, q.i); } // 長相會洩漏部首的題型：交卷以前都蒙面

  /* ---------- 寫考卷 ---------- */
  var PLAN = { cn: [{ type: 'zi', n: 5, pts: 8 }, { type: 'yin', n: 2, pts: 6 }, { type: 'gai', n: 3, pts: 8 }, { type: 'tian', n: 2, pts: 12 }] };
  function start(s, half) {
    clean(); st = S.load(); go('write'); bar(P.SUBJ[s] + '考卷', true);
    var seed = half ? half.seed : Math.floor(Math.random() * 1e9) + 1, first = half ? half.f || [] : back(s).map(function (r) { return { id: r.id, as: r.as }; }), paper;
    P.first = first; paper = P.build(st, s, PLAN[s] || null, today, seed); P.first = null; P.loadStd(P.charsOf(paper));
    cur = { s: s, seed: seed, f: first, got: [], healed: [], crowned: [] };
    sh = Sheet.make(app, paper, { sub: s === 'cn' ? '字怪把字吃掉了，把字寫回去！' : '字怪把答案吞掉了，把答案寫回去！', idle: 1000, onTouch: touch, onWrite: wrote, onIdle: hold, onWipe: wipe, onZoom: zoomed, onChange: function () { left(); keep(); } });
    if (half) sh.restore(half.w);
    sh.q.forEach(function (q) { var r = bag.rev.filter(function (x) { return x.id === q.it.id && x.d < today; })[0], bk; q.rev = r; q.cells = q.pads.map(function (p, i) { var m = Mon.of(q.it, i), v; bk = bag.book[m.key]; q.m = q.m || m; v = veil(q); return new Cell(p.el, m, { veil: v, band: r ? Math.min(2, r.n) : 0, rest: r ? 'angry' : i ? ['chew', 'idle', 'smirk', 'sleep'][(q.i + i) % 4] : '', crown: !v && !!(bk && bk.crown) }); }); });
    dress(); foot('<div class="trk">' + sh.q.map(function () { return '<i></i>'; }).join('') + '</div><span id="left"></span><button type="button" class="btn big" id="hand">交卷決戰</button>'); $('#hand').onclick = hand; sync(); left();
  }
  /* 考卷的佈置：被咬掉的邊、便利貼 */
  function dress() {
    ['a', 'b', 'c'].forEach(function (k) { sh.el.appendChild(el('<i class="bt ' + k + '"></i>')); });
    var rv = sh.q.filter(function (q) { return q.rev; }), host = $('.t-yin .items', sh.el), n = store.hist.length;
    var t = rv.length ? '<b>小心！</b>' + rv.length + ' 隻字怪回來了。找貼著 OK 繃的那幾格。' : n % 3 === 0 ? '<b>字怪怕筆尖</b>寫的時候牠會縮到旁邊，停筆就抱住字不放。誰贏？交卷才知道。' : n % 3 === 1 ? '<b>怪的長相</b>有祕密：看牠的部首！蒙面的那幾隻，交卷才看得到臉。' : '<b>寫完先別急</b>檢查一次，每一筆都在嗎？';
    var note = el('<div class="note"><span>' + t + '</span></div>'); if (host) host.appendChild(note); else if (rv.length || n < 3) $('.head', sh.el).insertAdjacentElement('afterend', note);
  }
  function keep() { store.draft = { d: today, s: cur.s, seed: cur.seed, f: cur.f, w: sh.dump() }; save(); }
  function touch(q, i, p) { [q.cells[i], q.zc].forEach(function (c) { if (c) c.set('shy'); }); if (!p.held && p.count() <= 1) F.snd('wake'); p.held = false; }
  function wrote(q, i, p) { if (q.cells) [q.cells[i], q.zc].forEach(function (c, k) { if (c) c.poke(k ? 0 : p.count()); }); }
  function hold(q, i, p) { if (p.empty() || sh.locked) return; [q.cells[i], q.zc].forEach(function (c) { if (c) c.set('hug'); }); F.snd('hug'); tile(q); left(); p.held = true; row(q); }
  /* 寫完一大題：整排字怪一起嚇一跳（只看有沒有寫完，不看對錯） */
  function row(q) {
    var l = sh.q.filter(function (x) { return x.sec === q.sec; }), s = sh.paper.secs[q.sec]; if (s.full || l.some(function (x) { return x.pads.some(function (p) { return p.empty(); }); })) return; s.full = true; F.snd('boing');
    l.forEach(function (x, k) { x.cells.forEach(function (c) { setTimeout(function () { if (!c.el.isConnected || sh.locked) return; c.set('shy'); anim(c.el.firstChild, [{ transform: 'none' }, { transform: 'scale(1.2,.7)', offset: 0.2 }, { transform: 'translateY(-26px) scale(.86,1.16) rotate(8deg)', offset: 0.5 }, { transform: 'scale(1.1,.86)', offset: 0.8 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); F.snd('squeak'); setTimeout(function () { if (!sh.locked && c.st === 'shy') c.set('hug'); }, 900); }, F.calm ? 0 : k * 90); }); });
    var h = $('h2', s.el); if (h && !$('.fin', h)) { h.appendChild(el('<i class="fin">寫完了</i>')); anim($('.fin', h), [{ transform: 'rotate(-6deg) scale(2.2)', opacity: 0 }, { transform: 'rotate(-6deg) scale(.92)', opacity: 1 }, { transform: 'rotate(-6deg) scale(1)' }], { duration: 260 }); }
  }
  function wipe(q, i) { if (!q.cells) return; [q.cells[i], q.zc].forEach(function (c) { if (c) { c.set('sit'); anim(c.el.firstChild, [{ transform: 'translateY(-14px) scale(.9,1.1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 280 }); } }); tile(q); }
  function zoomed(q, i, box) { sh.q.forEach(function (x) { if (x.zc) { x.zc.off(); x.zc = null; } }); var c = q.cells[i], svg = $('svg.mon', c.el); q.zc = new Cell(box, c.m, { big: true, veil: c.veil, rest: c.rest, band: q.rev ? Math.min(2, q.rev.n) : 0, crown: !!$('.mcrown', svg) }); if (!q.pads[i].empty()) q.zc.set('hug'); }
  function sync() { sh.q.forEach(function (q) { q.pads.forEach(function (p, i) { q.cells[i].set(p.empty() ? 'sit' : 'hug'); }); tile(q); }); }
  function tile(q) { var t = $$('.trk i')[q.i], on = sh.done(q); if (!t) return; if (t.className !== (on ? 'on' : 'off') || on) t.innerHTML = on ? Pad.svg(q.pads[0].save(), { width: 6.5 }) : Mon.svg(veil(q) || q.m, 'idle', { still: true, belly: '' }); if (on && t.className !== 'on') F.bump(t, 1.4); t.className = on ? 'on' : 'off'; }
  function left() { var n = sh.blank().length, e = $('#left'); if (!e) return; e.textContent = n ? '還有 ' + n + ' 題' : '都寫回去了！'; $('#hand').classList.toggle('ready', !n); }
  function hand() {
    sync(); var b = sh.blank(), ex = sh.q.filter(function (q) { return q.it.expr && q.work && q.work.empty(); }), all = b.concat(ex.filter(function (q) { return b.indexOf(q) < 0; })); if (!all.length) return grade();
    var p = Sheet.panel({ html: '<div class="face">' + Mon.svg(veil(all[0]) || all[0].m, 'sleep') + '</div><h3>' + (b.length ? '還有 ' + b.length + ' 隻在格子裡睡覺' : '等一下，有 ' + ex.length + ' 題還沒寫算式') + '</h3><p>' + (b.length ? '不會寫也沒關係，交卷以後會教你怎麼打牠。' : '') + (ex.length ? (b.length ? '<br>還有 ' + ex.length + ' 題應用題沒寫算式，' : '') + '算式也有分數喔，寫了才拿得到。' : '') + '</p><div class="btns"><button type="button" class="no">回去寫</button><button type="button" class="yes">交卷決戰</button></div>' });
    $('.no', p.body).onclick = function () { p.close(); all[0].el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }; $('.yes', p.body).onclick = function () { p.close(); grade(); };
  }

  /* ---------- 交卷決戰 ---------- */
  async function grade() {
    go('grade'); bar('決戰！'); sh.lock(); $$('.zoomer').forEach(function (z) { z.remove(); }); document.documentElement.classList.remove('noScroll');
    var f = foot('<span class="potWrap"><span class="jar pot"><i class="cork"></i><i class="glass none"></i></span><b id="caught">0</b></span><span class="say">紅筆來了！<small>按一下畫面可以加快</small></span>'), got = 0, i, q, r, run = 0, later = []; cur.fast = false; cur.n = 0; cur.pot = $('.pot', f);
    function hurry(e) { if (!e.target.closest || !e.target.closest('.pnBg,.bar')) cur.fast = true; } document.addEventListener('pointerdown', hurry); F.snd('page'); await F.wait(350);
    for (i = 0; i < sh.q.length; i++) {
      q = sh.q[i]; r = sh.judge(q); r.boxes.forEach(function (x, n) { if (x.v === 'other' && q.it.boxes[n].k === 'han') P.diff(q.pads[n], q.it.boxes[n].want, x); }); await see(q.el);
      if (r.v === 'unsure' || r.v === 'almost') { if (r.boxes.some(function (b) { return b.poor; })) r = sh.sure(q, false); else { sh.mark(q, r); later.push(q); await pace(420); continue; } } // 看不清楚的先放著，不要打斷決戰
      await fight(q, r);
    }
    for (i = 0; i < later.length; i++) { // 全部打完，才請孩子把看不清楚的再寫一次
      q = later[i]; await see(q.el); cur.fast = false; r = await Sheet.redo(sh, q, { title: '<div class="face">' + Mon.svg(veil(q) || q.m, 'hug') + '</div>' }); sync1(q); await F.wait(260); await fight(q, r);
    }
    async function fight(q, r) { if (r.v === 'ok') { run++; await win(q, r, run); } else { run = 0; await lose(q, r); } got += r.pts; log(q, r); }
    document.removeEventListener('pointerdown', hurry); $$('.combo').forEach(function (x) { x.remove(); }); $$('.bub').forEach(function (x) { x.remove(); });
    S.save(st); cur.score = got; store.draft = null; store.hist.push({ d: today, s: cur.s, score: got, n: sh.q.length, bad: sh.q.filter(function (q) { return q.res.v !== 'ok'; }).map(function (q) { return q.it.id; }) }); save();
    scrollTo({ top: 0, behavior: F.calm ? 'auto' : 'smooth' }); await F.wait(500); await F.wait(sh.setScore(got)); F.snd('stamp'); if (!todo().length) await parade(); await star(); result();
  }
  function pace(ms) { return F.wait(ms * (cur.fast ? 0.35 : 1)); }
  /* 捲到這一題（已經看得到就不捲，節奏才快） */
  async function see(e) { var r = e.getBoundingClientRect(); if (r.top > 130 && r.bottom < innerHeight - 110) return; scrollTo({ top: scrollY + r.top - Math.max(140, (innerHeight - r.height) * 0.3), behavior: F.calm ? 'auto' : 'smooth' }); await F.wait(F.calm ? 40 : 380); }
  function log(q, r) {
    var bi = r.v === 'ok' ? 0 : q.bad || 0, ink = q.pads[bi] ? q.pads[bi].save() : '', ok = r.v === 'ok', k = q.it.boxes[0].k; P.record(st, q.it, ok ? 'ok' : r.v === 'part' ? 'hard' : 'fail', r.self, today); if (k === 'han') Sheet.store.addInk(q.it.id, today, ink);
    if (ok) return; var o = bag.rev.filter(function (x) { return x.id === q.it.id; })[0]; if (!o) bag.rev.push(o = { id: q.it.id, s: cur.s, n: 0 }); o.m = q.m; o.as = q.it.type; if (o.d !== today) o.n++; o.d = today; o.ink = ink; o.bi = bi;
  }
  /* 記進圖鑑。first＝交卷時第一次就寫對。回傳 'new' 新抓到、'crown' 馴服、'again' 又抓到 */
  function capture(q, ink, first) {
    var o = bag.book[q.m.key], out = 'again'; if (!o) { o = bag.book[q.m.key] = Object.assign({}, q.m, { id: q.it.id, s: cur.s, d: today, t: 0, hurt: !first }); out = 'new'; }
    if (first && o.last !== today) { if (o.d < today && !o.crown) { o.crown = today; out = 'crown'; } o.t++; } if (first && o.f === 'num') { o.n = q.m.n; o.ch = q.m.ch; }
    o.last = today; o.ink = ink; o.k = q.it.boxes[0].k; delete o.belly; if (out !== 'again' || !cur.got.some(function (g) { return g.key === o.key; })) cur.got.push(o); return out;
  }
  /* 孩子的字活起來：手腳＋拳套 */
  function hero(pad, col) {
    var K = 100 / Math.max(pad.w, pad.h), W = pad.w * K, H = pad.h * K, s = pad.strokes(), b = HW.bbox(s), m = (b[1] + b[3]) / 2, y = Math.min(H - 4, b[3]), l = Math.max(4, b[0]), r = Math.min(W - 4, b[2]), c = (l + r) / 2, svg = Pad.svg(s, { box: [W, H], width: 5, color: col || '#23262f' });
    return svg.replace('</svg>', '<g fill="none" stroke="#2a1b3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="leg" d="M' + (c - 10) + ' ' + y + 'l-3 13h-7M' + (c + 10) + ' ' + y + 'l3 13h7"/><path d="M' + l + ' ' + m + 'l-9 -5M' + r + ' ' + m + 'l9 -9"/><circle cx="' + (l - 13) + '" cy="' + (m - 8) + '" r="7.5" fill="#e8372c"/><circle cx="' + (r + 13) + '" cy="' + (m - 13) + '" r="7.5" fill="#e8372c"/></g></svg>').replace('aria-hidden', 'style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden');
  }
  function combo(n) { var c = $('.combo'); if (n < 2) { if (c) c.remove(); return; } if (!c) document.body.appendChild(c = el('<div class="combo"><b></b><span>連擊</span></div>')); $('b', c).textContent = n; c.style.setProperty('--s', Math.min(1.5, 0.9 + n * 0.055)); anim(c, [{ transform: 'rotate(-8deg) scale(1.7)' }, { transform: 'rotate(-8deg) scale(.92)' }, { transform: 'rotate(-8deg) scale(1)' }], { duration: 240 }); }
  async function win(q, r, run) {
    var how = capture(q, q.pads[0].save(), true), k = cur.fast ? 0.45 : Math.max(0.62, 1.05 - run * 0.05), cl = q.cells.slice(); if (F.calm) k = 0.5;
    cl.forEach(function (c) { c.show(q.rev ? 1 : 0); c.set('front'); }); await F.wait(230 * k);
    var hs = cl.map(function (c, i) { var p = q.pads[i], h = el('<span class="hero">' + (p.empty() ? '' : hero(p)) + '</span>'); c.box.appendChild(h); p.cv.style.visibility = 'hidden'; return h; });
    hs.forEach(function (h) { anim(h, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.12,.82)', offset: 0.22 }, { transform: 'translate(-8px,-58px) rotate(-14deg) scale(1.15)', offset: 0.62, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'translate(4px,4px) rotate(6deg) scale(1.28)' }], { duration: 330 * k, easing: 'ease-out', fill: 'forwards' }); }); F.snd('swish'); await F.wait(330 * k);
    // 打中
    F.snd('hit'); F.combo(run - 1); sh.mark(q, r); combo(run); if (run > 3) F.shake(sh.el, Math.min(9, 2 + run * 0.6));
    var a = F.at(cl[0].box); F.burst(a[0], a[1], { n: Math.min(18, 7 + run), colors: [Mon.color(q.m), '#ffd23e', '#fff'], spread: 70 + run * 5 });
    hs.forEach(function (h) { anim(h, [{ transform: 'translate(4px,4px) rotate(6deg) scale(1.28)' }, { transform: 'translateY(-12px) scale(.94,1.08)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: 300, fill: 'forwards' }).then(function () { h.remove(); }); }); cl.forEach(function (c, i) { setTimeout(function () { q.pads[i].cv.style.visibility = ''; }, F.calm ? 0 : 300); });
    if (q.rev) { cur.healed.push({ m: q.m, old: q.rev.ink, now: q.pads[q.rev.bi || 0].save(), d: q.rev.d, k: q.it.boxes[0].k }); bag.rev = bag.rev.filter(function (x) { return x.id !== q.it.id; }); F.text(a[0], a[1] - 30, '報仇失敗！', { size: 34, color: '#e8372c', ms: 1200 }); }
    if (how === 'crown') { // 又寫對一次：馴服，戴上皇冠
      cur.crowned.push(q.m); var c0 = cl[0]; c0.set('tame'); Mon.mood(c0.el, 'happy'); $('.mb', c0.el).insertAdjacentHTML('beforeend', '<g transform="translate(0 6)">' + Mon.crown + '</g>'); anim($('.mcrown', c0.el), [{ transform: 'translateY(-90px)', opacity: 0 }, { transform: 'translateY(4px)', opacity: 1 }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.5,0,.9,.6)' }); F.snd('crown'); F.text(a[0], a[1] + (q.rev ? 96 : -46), q.m.n + '服了你！', { size: 28, color: '#c77d00', ms: 1100 }); await pace(720);
    }
    cl.forEach(function (c, i) { var n = el('<div style="width:' + (c.box.offsetHeight * 0.8) + 'px">' + Mon.svg(c.m, how === 'crown' ? 'happy' : 'hit', { crown: how === 'crown', still: true, band: q.rev ? 1 : 0 }) + '</div>'), from = F.at(c.el); c.off(); F.fly(n, from, cur.pot, { ms: 560, arc: how === 'crown' ? 60 : 190, scale: 0.42, spin: how === 'crown' ? 0 : (i % 2 ? -1 : 1) * 680, ease: 'linear' }).then(function () { if (i || phase !== 'grade') return; cur.n++; $('#caught').textContent = cur.n; $('.glass', cur.pot).innerHTML = Mon.svg(q.m, 'hit', { still: true, belly: '' }); F.bump(cur.pot, 1.25); }); });
    await F.wait((q.rev && how !== 'crown' ? 620 : 210) * k);
  }
  /* 字怪吃掉寫錯的字：說清楚寫成什麼 */
  function taunt(q, r) {
    var i = Math.max(0, r.boxes.findIndex(function (b) { return b.v !== 'ok'; })), x = r.boxes[i], b = q.it.boxes[i];
    if (r.v === 'blank') return '這格空空的，我先睡一下。'; if (r.ring) return '字寫對了！可是圈錯地方囉。';
    if (r.v === 'wrong' && r.x && r.x.ok) return '算式列對了！<br>可是答案我先扣住，再算一次來拿。';
    if (r.noExpr) return r.x.v === 'blank' ? '答案對了！可是沒有算式，<br>我就躲在這裡。' : '答案對了！可是算式怪怪的，<br>我就躲在這裡。';
    if (r.v === 'part') return r.typo ? '語詞選對了！有一個字寫錯，我抱走囉。' : r.noUnit ? '忘了寫單位「' + q.it.unit + '」，我鑽進來了！' : '單位不是這個，我鑽進來了！';
    if (x.miss && x.miss.length && x.v !== 'other') return '少了一筆！來找我拿。'; if (x.extra && x.extra.length && x.v !== 'other') return '多了一筆，我幫你抱走。';
    if (x.v === 'other' && x.as) return b.k === 'num' ? '你寫 ' + x.as + '，答案不是這個。<br>再來找我一次！' : b.k === 'dig' ? '不是 ' + x.as + ' 喔，再來找我一次！' : b.k === 'zy' ? '你寫的是<q>' + x.as + '</q>，<br>再來找我一次！' : (HW.same(b.want).indexOf(x.as) >= 0 ? '念起來一樣，可是<br>' : '') + '這是<q>' + x.as + '</q>，不是<q>' + b.want + '</q>！';
    return '這一格看不出是什麼字，再來找我一次！';
  }
  async function lose(q, r) {
    combo(0); var blank = r.v === 'blank', at = Math.max(0, r.boxes.findIndex(function (b) { return b.v !== 'ok'; })); if (r.ring) at = 0; q.bad = at; q.cells.forEach(function (c, i) { if (i !== at && r.boxes[i].v === 'ok') { c.set('front'); Mon.mood(c.el, 'hit'); anim(c.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(function () { c.off(); }); } });
    var c = q.cells[at], p = q.pads[at], x = r.boxes[at]; q.cells.forEach(function (c) { c.show(q.rev ? 1 : 0); }); q.fat = c; q.fm = c.m; sh.mark(q, r);
    if (!blank && !p.empty()) {
      c.set('front'); await pace(260); F.snd('chomp'); var h = el('<span class="hero">' + Pad.svg(p.strokes(), { box: [p.w * 100 / Math.max(p.w, p.h), p.h * 100 / Math.max(p.w, p.h)], width: 6, color: '#e5383b' }).replace('aria-hidden', 'style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden') + '</span>'), ex = x.extra && x.extra.length ? x.extra : null; c.box.appendChild(h);
      $$('path', h).forEach(function (e, i) { if (ex && ex.indexOf(+e.getAttribute('data-i')) < 0) { e.remove(); return; } e.style.transformBox = 'view-box'; e.style.transformOrigin = '50% 68%'; anim(e, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.12) rotate(-6deg)', opacity: 1, offset: 0.3 }, { transform: 'scale(.1) rotate(50deg)', opacity: 0.2 }], { duration: 420, delay: Math.min(i, 6) * 40, fill: 'forwards', easing: 'ease-in' }); });
      Mon.mood(c.el, 'chew'); await pace(520); h.remove(); F.snd('gulp');
    } else F.snd('gulp');
    c.set('fat'); if (blank) Mon.mood(c.el, 'sleep'); anim(c.el.firstChild, [{ transform: 'scale(.7,1.2)' }, { transform: 'scale(1.25,.85)' }, { transform: 'scale(.95,1.05)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); bubble(c.el, taunt(q, r)); await pace(blank ? 950 : 1750); $$('.bub').forEach(function (b) { b.remove(); });
  }
  function sync1(q) { q.pads.forEach(function (p, i) { if (q.cells[i]) q.cells[i].set(p.empty() ? 'sit' : 'hug'); }); }
  /* 整張寫得最漂亮的字：紅筆畫雙圈寫「佳」 */
  async function star() {
    var q = sh.best(); if (!q) return; cur.best = { ch: q.it.boxes[0].want, ink: q.pads[0].save() }; await see(q.el); await F.wait(200); sh.praise(q); await F.wait(F.calm ? 200 : 1250); var a = F.at(q.pads[0].el); F.snd('magic'); F.burst(a[0], a[1], { n: 14, colors: ['#ffd23e', '#fff', '#e8372c'], spread: 90 }); F.text(a[0], a[1] - 60, '最漂亮的字！', { size: 28, color: '#d92b2b', ms: 1300 }); await F.wait(F.calm ? 200 : 900);
  }
  /* 全對：整張考卷的字一起跳 */
  async function parade() { F.snd('win'); var a = $('.score', sh.el).getBoundingClientRect(); F.burst(a.left + a.width / 2, a.top + 40, { n: 26, spread: 190 }); sh.q.forEach(function (q, i) { q.pads.forEach(function (p) { anim(p.cv, [{ transform: 'none' }, { transform: 'translateY(-20px) scale(1.08)' }, { transform: 'none' }], { duration: 420, delay: i * 70, easing: 'ease-out' }); }); }); await F.wait(F.calm ? 100 : 1100); }

  /* ---------- 最後反擊（訂正） ---------- */
  function todo() { return sh.q.filter(function (q) { return q.res.v !== 'ok' && !q.fixed; }); }
  function result() {
    var bad = todo(); if (!bad.length) return end(); go('fix'); bar(cur.score + ' 分', true);
    foot('<span class="mini">' + bad.slice(0, 5).map(function (q) { return Mon.svg(q.fm, 'smug'); }).join('') + '</span><span class="say">' + bad.length + ' 隻還坐在格子裡</span><button type="button" class="btn big ready" id="fix">最後反擊</button>');
    $('#fix').onclick = async function () { foot(); for (var i = 0; i < bad.length; i++) { await see(bad[i].el); await duel(bad[i], i + 1, bad.length); } result(); };
  }
  async function duel(q, no, all) {
    var m = q.fm, stage, mon, say, size = 1, name = m.n; if (m.f === 'num' && q.it.type !== 'zi') name = '數字怪'; if (q.it.boxes[q.bad].isUnit) name = '單位怪';
    function talk(t) { say.textContent = t; anim(say, [{ transform: 'scale(.7)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 }); }
    function mood(k, z) { Mon.mood(mon, k); if (z) { size = z; mon.style.transform = 'scale(' + (size * 1.12).toFixed(3) + ',' + size.toFixed(3) + ')'; } }
    var han = q.it.boxes[q.bad].k === 'han' && !q.it.expr, r = await Sheet.fix(q, null, {
      cls: 'duel', title: (all > 1 ? '反擊 ' + no + '／' + all + '　' : '最後反擊　') + name,
      stage: function (pn) { stage = el('<div class="stage" style="--mc:' + Mon.color(m) + '"><span class="foe">' + Mon.svg(m, 'smug', { belly: '？', band: q.rev ? 1 : 0 }) + '</span><span class="talk"></span><span class="jar"><i class="cork"></i><i class="glass none"></i></span></div>'); pn.body.parentNode.insertBefore(stage, pn.body); mon = $('.foe', stage); say = $('.talk', stage); },
      onStep: function (k, body, x) { if (k === 'look') { mood('smug', 1); talk(!han ? '想通了嗎？再來一次！' : x && x.miss && x.miss.length ? '紅色那幾筆在我肚子裡，看清楚！' : '看清楚喔，等一下就蓋起來！'); } else { mood('hug', 0.98); talk(han ? '蓋起來了！你……記得住嗎？' : q.it.type === 'yin' ? '你……真的會念嗎？' : '你……真的會算嗎？'); } },
      onStroke: function () { mood('scared', Math.max(0.62, size - 0.03)); F.snd('squeak'); anim(mon.firstChild, [{ transform: 'none' }, { transform: 'scale(.82,1.1) rotate(-7deg)' }, { transform: 'none' }], { duration: 200 }); },
      onMiss: function () { F.shake(mon, 6); },
      win: async function (box, ink) {
        var h = el('<div style="width:' + box.offsetWidth * 0.62 + 'px;position:relative;aspect-ratio:' + box.offsetWidth + '/' + box.offsetHeight + '"></div>'), pad = Pad.list().filter(function (p) { return p.el === box; })[0]; h.innerHTML = pad ? hero(pad, '#2563c9') : ''; talk('等、等一下……'); mood('scared');
        F.snd('swish'); await F.fly(h, box, mon, { ms: 430, arc: 90, scale: 1.2, from: 1.5 }); var a = F.at(mon); F.snd('splat'); F.snd('hit'); F.burst(a[0], a[1], { n: 16, colors: [Mon.color(m), '#ffd23e', '#fff'], spread: 120 }); F.shake(stage, 9); Mon.mood(mon, 'flat'); mon.style.transform = 'scale(1.35,.2)'; talk('扁掉了……'); F.text(a[0], a[1] - 20, '打扁了！', { size: 40 }); await F.wait(F.calm ? 200 : 520);
        var n = el('<div style="width:' + mon.offsetWidth + 'px">' + '<div style="transform:scale(1.25,.3)">' + Mon.svg(m, 'flat', { still: true, belly: '' }) + '</div></div>'), pot = $('.jar', stage); mon.style.visibility = 'hidden'; await F.fly(n, mon, pot, { ms: 320, arc: 70, scale: 0.4 }); $('.glass', pot).innerHTML = Mon.svg(m, 'flat', { still: true, belly: m.ch && m.ch.length < 3 ? m.ch : '', band: 1 }); F.snd('cork'); F.bump(pot, 1.2); talk(name + '進瓶子了！'); await F.wait(F.calm ? 150 : 460);
      }
    });
    capture(q, q.badBox < 0 ? q.pads[0].save() : r.ink, false); if (q.fat) { q.fat.off(); q.fat = null; } sh.fixed(q, r.ink);
    var g = sh.regain(q), h = store.hist[store.hist.length - 1]; if (g) { h.now = sh.now; var a = F.at(q.el), sc = $('.score', sh.el), rc = sc.getBoundingClientRect(); F.snd('up'); if (rc.bottom > 60 && rc.top < innerHeight) F.bump(sc, 1.3); F.text(a[0], a[1] - 10, '補回 ' + g + ' 分', { size: 30, color: '#2563c9', ms: 1100 }); bar(sh.first + ' → ' + sh.now + ' 分', true); await F.wait(F.calm ? 150 : 650); } save();
  }

  /* ---------- 收尾：戰利品 ---------- */
  function end() {
    go('end'); bar(sh.now ? sh.first + ' → ' + sh.now + ' 分' : cur.score + ' 分', true); var bad = sh.q.filter(function (q) { return q.res.v !== 'ok'; }), got = cur.got.slice().sort(function (a, b) { return !!(b.crown === today) - !!(a.crown === today); }), rv = bag.rev.filter(function (r) { return r.d === today && r.s === cur.s; }), h;
    h = '<section class="loot"><h2>' + (bad.length ? '考卷搶回來了！' : '一隻都沒放過，滿分！') + '</h2>' + (sh.now ? '<p class="up"><s>' + sh.first + '</s><i>→</i><b>' + sh.now + '</b> 分</p>' : '') + '<p class="sum">' + (got.length ? '抓到 <b>' + got.length + '</b> 隻字怪' : '字怪都認得你了') + (cur.crowned.length ? '，其中 <b>' + cur.crowned.length + '</b> 隻戴上皇冠' : '') + (bad.length ? '，訂正打扁 <b>' + bad.length + '</b> 隻' : '') + '</p><div class="row1">' + got.map(function (o, i) { return '<figure style="--i:' + i + '">' + Mon.jar(o, o.crown === today ? 'happy' : o.hurt ? 'flat' : 'idle', { still: true, belly: o.ch, crown: !!o.crown, band: o.hurt && !o.crown ? 1 : 0 }) + '<figcaption>' + o.n + '</figcaption></figure>'; }).join('') + '</div>';
    if (cur.healed.length) h += '<div class="heal"><h3>昨天輸的，今天贏回來了</h3><div>' + cur.healed.slice(0, 4).map(function (x) { return '<span class="ba"><i>' + (x.old ? Pad.svg(x.old, { width: 5 }) : '沒寫') + '<small>' + dayName(x.d) + '</small></i><em>→</em><i class="now">' + Pad.svg(x.now, { width: 5 }) + '<small>今天</small></i></span>'; }).join('') + '</div></div>';
    if (rv.length) h += '<div class="tomo"><span class="mini">' + rv.slice(0, 4).map(function (r) { return Mon.svg(r.m, 'angry', { band: Math.min(2, r.n), belly: r.m.ch }); }).join('') + '</span><p>' + names(rv.map(function (r) { return r.m; })) + '說：<b>「明天我貼好 OK 繃再來！」</b></p></div>';
    app.insertBefore(el(h + '</section>'), sh.el); foot('<button type="button" class="btn" id="bk">看圖鑑</button><button type="button" class="btn big" id="ok">完成</button>'); $('#ok').onclick = home; $('#bk').onclick = book; scrollTo({ top: 0, behavior: 'auto' }); F.snd(bad.length ? 'win' : 'magic');
  }

  /* ---------- 字怪圖鑑 ---------- */
  function book() {
    clean(); go('home'); deep(); bar('字怪圖鑑', true); F.snd('page'); var l = books().sort(function (a, b) { return (b.last - a.last) || (b.tot - a.tot); }), cr = l.filter(function (x) { return x.crown; }), jar = l.filter(function (x) { return !x.crown; }), h = '<div class="book">';
    function card(o) { return '<button type="button" class="mc" data-k="' + o.key + '" aria-label="' + o.n + '">' + (o.crown ? '<span class="free">' + Mon.svg(o, 'happy', { still: true, crown: true, belly: o.ch }) + '</span>' : Mon.jar(o, o.hurt ? 'smirk' : 'idle', { still: true, belly: o.ch, band: o.hurt ? 1 : 0 })) + '<b>' + o.n + '</b></button>'; }
    if (!l.length) h += '<div class="slip empty"><div class="face">' + Mon.svg(Mon.extra('糕', 'grain'), 'sleep') + '</div><h2>瓶子還是空的</h2><p>去寫一張考卷，把字寫對，字怪就會被你打進瓶子裡。<br>每個字都有自己的怪，部首不一樣，長得就不一樣。</p></div>';
    if (cr.length) h += '<h2>馴服了<small>隔天又寫對一次，牠就服了你</small></h2><div class="rack crown">' + cr.map(card).join('') + '</div>';
    if (jar.length) h += '<h2>關在瓶子裡<small>改天再寫對一次，就會戴上皇冠</small></h2><div class="rack">' + jar.map(card).join('') + '</div>';
    app.innerHTML = h + '</div>'; $$('.mc', app).forEach(function (b) { b.onclick = function () { detail(bag.book[b.getAttribute('data-k')]); }; });
  }
  function detail(o) {
    var fam = Mon.FAM[o.f], inks = (store.ink[o.id] || []).slice(), t = Mon.info((o.ch || '')[0] || ''), han = o.f !== 'num'; if (o.ink && !inks.some(function (x) { return x[1] === o.ink; })) inks.push([o.last, o.ink]); F.snd('boing');
    var p = Sheet.panel({ cls: 'card1', close: true, html: '<div class="stage" style="--mc:' + fam.b + '"><span class="foe">' + Mon.svg(o, o.crown ? 'happy' : 'smirk', { belly: o.ch, crown: !!o.crown, band: o.hurt && !o.crown ? 1 : 0 }) + '</span></div><h3>' + o.n + '<small>' + fam.name + '</small></h3><p>' + fam.say + '</p><ul class="facts">' + (han && o.ch.length === 1 ? '<li>部首 <b>' + (o.bs || '？') + '</b></li><li><b>' + o.tot + '</b> 畫</li>' : '') + (o.un ? '<li>' + o.un + '</li>' : '') + (t.w.length && o.ch.length === 1 ? '<li>' + t.w.slice(0, 3).join('・') + '</li>' : '') + '<li>' + dayName(o.d) + '抓到</li>' + (o.t > 1 ? '<li>一次寫對 <b>' + o.t + '</b> 天</li>' : '') + '</ul><div class="heal"><h4>你寫的字</h4><div>' + inks.slice(-3).map(function (x) { return '<span class="ba"><i class="' + (x[1] === o.ink ? 'now' : '') + '">' + Pad.svg(x[1], { width: 5 }) + '<small>' + dayName(x[0]) + '</small></i></span>'; }).join('<em>→</em>') + '</div></div><p class="tip">' + (o.crown ? '牠現在是你的了，不會再搗蛋。' : '改天考卷上再遇到牠，一次寫對就會馴服。') + '</p>' });
    p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); });
  }

  // 給自動檢查用的：每一版都要留著
  window.__paperTest = { start: start, hand: hand, home: home, state: function () { return phase; } };
  home();
})();
