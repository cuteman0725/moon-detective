/* =====================================================================
   貼星星：交卷以前，自己挑「哪幾題我一定會」，貼上星星。其實在練「知道自己會不會」。

   寫   下面那條有星星貼紙。拖到題目上，或點一下星星再點題目，或直接點題號旁邊的虛線星星。貼好可以撕下來、拖到別題。
        星星都貼在紙裡面（spot）：直的題目在上面的角落，橫的題目在題號前面空出來的那一格，抓錯字卷在題號下面；
        不碰格子、題目和橡皮擦。剛在格子裡寫字的那一下子，碰到星星不算，免得寫字的時候把它撕下來。
        題目寫好了，星星會醒過來（只看有沒有寫，不看對錯）。沒貼完也能交，一張考卷最多問一次「要貼嗎？」：
        全部寫完的時候頭目探頭問；那時候看不到（手機開著放大板），交卷的時候才問
   改   改到貼星星的題目：燈暗下來、三聲鼓、全隊回頭看 →
          說中了：星星爆開，這個字用自己的筆跡使出整個螢幕的必殺技（照部首，ULT），順便打飛旁邊寫對的字怪（那幾題就不用再等一次）
          沒說中：星星掉下來，變成問號。那個字自己只說一句「哪裡怪怪的，明天先考我」（G.moan），馬上改下一題。
                  不扣分；明天這張卡排第一個考，題號旁邊會有一個「？」
        沒貼可是連對三題：「你其實會我！明天貼我，好不好？」　全部說中：合體巨人胸口多一顆星，最後一擊是流星拳
   收尾 神準紀錄：今天說中幾張、最多連續說中幾題（個人最好，只會變多）、最近七次、稱號（條件寫在上面）、
        隊長的小提示（第三天開始，從紀錄算；只給一個做法，開頭講過的就不再講一次）

   每天的星星不一樣（MODE，照第幾天來寫考卷輪）：
     tri  三張小星星　　cap  隊長也猜猜看：他照每日複習的紀錄，猜孩子會哪三題，交卷才翻開（不比輸贏）
     anti 兩張星星＋一張怕怕星（貼最沒把握的，真的卡住也算說中；沒寫的不算）　　big  一張大星星（必殺技更大、打飛更多）

   存在 paperV1 的 star：
     now   寫到一半的那一張：{ d, seed, m 哪一種, on: { 第幾題: 'g' 金 | 'p' 怕怕星 | 'b' 大星星 }, cap: [隊長猜第幾題], dare 問過要不要貼了, said 開頭講過哪個提示 }
     log[] 每張考卷：{ d, s 科目, m, st: [{ t 題型, k 哪一種星星, r 1 說中 | 0 沒說中 | 2 怕怕星卻寫對, c 字 }], cap: [隊長猜中幾題, 猜幾題], rest: { 題型: [沒貼可是寫對, 沒貼的] } }，最多 60 張
     best  最多連續說中幾題　　run  現在接到第幾題（只用來算 best，不給孩子看，也不說「斷掉」）
     ti    拿過的稱號（TITLE 的第幾個，只會往上）
   以為會、其實不會的卡，在 mon.rev 那一筆加上 sure: 1（寫對就跟著那一筆消失）。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, box = G.store.star = G.store.star || { v: 1, now: null, log: [], ti: 0 }, now = null, pick = null, drag = null, run = 0, told = false, INK = '#2a1b3d';
  var $ = G.$, $$ = G.$$, el = G.el, anim = G.anim;
  var MODE = {
    tri: { k: ['g', 'g', 'g'], t: '今天有三張星星', p: '貼在你<b>最有把握</b>的題目，說中了就放必殺技！', hi: '哪三題你一定會？<br>把星星貼上去！' },
    cap: { k: ['g', 'g', 'g'], t: '隊長也猜猜看', p: '你貼最有把握的三題。隊長也猜了三題，交卷才翻開！', hi: '你會哪三題，我猜好了！<br>先不說，換你貼。' },
    anti: { k: ['g', 'g', 'p'], t: '今天多一張怕怕星', p: '紫的貼<b>最沒把握</b>的題，真的卡住也算說中！', hi: '紫色的是怕怕星，<br>貼在你最沒把握的那一題。' },
    big: { k: ['b'], t: '今天只有一張大星星', p: '你<b>最有把握</b>的是哪一題？貼上去！', hi: '只有一張，超大！<br>貼在哪一題？' }
  }, ORDER = ['tri', 'cap', 'anti', 'big'];
  var TYPE = { zi: ['看注音寫國字', '寫完念一次注音'], yin: ['寫注音', '寫完看一下聲調'], gai: ['改錯字', '寫完再看一次'], tian: ['選字填寫', '把字放進句子念一次'], num: ['算算看', '寫完再算一次'], word: ['應用題', '算式、答案、單位都看一遍'], sel: ['選選看', '每個選項都讀完再選'], fill: ['填充題', '寫完把整句念一次'] };
  var TITLE = [null, { n: '貼星小將', c: '貼過 3 張星星' }, { n: '好眼力', h: 6 }, { n: '神準手', h: 7 }, { n: '讀心大師', h: 8 }, { n: '預言家', h: 9 }];

  /* ---------- 星星的樣子：有臉的貼紙。mood：sleep 還沒寫、awake 寫好了、wow 開牌、cry 掉下來 ---------- */
  var COL = { g: ['#ffd23e', '#fff0a8', '#e59a12'], b: ['#ffb51f', '#ffe48a', '#d9720a'], p: ['#a98bf5', '#ddd0ff', '#6a49c4'], c: ['#5fc7ff', '#d3f3ff', '#1b7db8'] };
  function star(k, mood) {
    var c = COL[k], d = 'M0 -34L10 -12L34 -9.5L16 7L21 31L0 19L-21 31L-16 7L-34 -9.5L-10 -12Z', e = '';
    if (mood === 'sleep') e = '<path d="M-13 1q4 4 8 0M5 1q4 4 8 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    else [-1, 1].forEach(function (s) { var r = mood === 'wow' ? 6.5 : 5; e += '<circle cx="' + s * 8 + '" cy="0" r="' + r + '" fill="#fff" stroke="' + INK + '" stroke-width="2.2"/><circle cx="' + s * 8 + '" cy="' + (mood === 'cry' ? 2 : 0) + '" r="2.6" fill="' + INK + '"/>'; });
    e += k === 'p' ? '<path d="M-6 12q3 -4 6 0t6 0" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/><path d="M24 -22c4 6 5 10 0 11c-5 0 -5 -5 0 -11Z" fill="#8fdcfa" stroke="' + INK + '" stroke-width="2"/>' : mood === 'wow' ? '<circle cx="0" cy="13" r="3.5" fill="#c2314c" stroke="' + INK + '" stroke-width="2"/>' : mood === 'sleep' ? '<path d="M-3 11q3 2 6 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' : mood === 'cry' ? '<path d="M-5 14q5 -6 10 0" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>' : '<path d="M-6 9q6 8 12 0Z" fill="#c2314c" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>';
    return '<svg class="sst" viewBox="-46 -46 92 90" aria-hidden="true"><g stroke-linejoin="round"><path d="' + d + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="18"/><path d="' + d + '" fill="' + c[2] + '" stroke="' + c[2] + '" stroke-width="10"/><path d="' + d + '" fill="' + c[0] + '" stroke="' + c[0] + '" stroke-width="5"/></g><path d="M-22 -8L-9 -10L-3 -23" fill="none" stroke="' + c[1] + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' + e + '</svg>';
  }
  var HOLE = '<svg class="sst sho" viewBox="-46 -46 92 90" aria-hidden="true"><path d="M0 -34L10 -12L34 -9.5L16 7L21 31L0 19L-21 31L-16 7L-34 -9.5L-10 -12Z" stroke-linejoin="round"/></svg>';
  function miss() { return '<svg class="sst" viewBox="-46 -46 92 90" aria-hidden="true"><circle r="29" fill="#e9e3f5" stroke="' + INK + '" stroke-width="5"/><text y="15" text-anchor="middle" font-size="44" font-weight="900" fill="#6a49c4">？</text></svg>'; }
  G.aceSvg = function () { return star('g', 'awake'); };

  /* ---------- 小工具 ---------- */
  function ink(q) { return Crew.join(q.it.boxes.map(function (b, i) { return b.isUnit ? null : q.pads[i]; })); }
  function inkSvg(s, o) { var l = Pad.unpack(s), b = l.length ? HW.bbox(l) : [0, 0, 100, 100], w = Math.max(16, b[2] - b[0]), h = Math.max(24, b[3] - b[1]), m = 6; return Pad.svg(l, Object.assign({ width: Math.max(1.7, Math.min(6.5, h * 0.085)) }, o)).replace(/viewBox="[^"]*"/, 'viewBox="' + [(b[0] + b[2]) / 2 - w / 2 - m, (b[1] + b[3]) / 2 - h / 2 - m, w + m * 2, h + m * 2].map(Math.round).join(' ') + '"'); } // 筆跡裁到剛剛好（很長的數字才看得清楚）
  function mine() { return !!now && !!G.cur && now.seed === G.cur.seed; } // 這一張是貼星星的考卷（同一次打開，下一張可能輪到別的花樣）
  function kinds() { return MODE[now.m].k; }
  function left() { var u = Object.keys(now.on).map(function (i) { return now.on[i]; }); return kinds().filter(function (k) { var n = u.indexOf(k); if (n < 0) return true; u.splice(n, 1); return false; }); }
  function slot(i) { return $('.stStk', G.sh.q[i].el); }
  function typ(q) { return q.it.expr || q.it.word ? 'word' : q.it.type; }
  function tag(q) { return q.it.boxes[0].k === 'num' || q.it.boxes[0].k === 'dig' ? '第 ' + (q.i + 1) + ' 題' : '「' + q.m.ch + '」'; }
  function tile(i) { var t = $$('.trk i')[i]; if (t) t.toggleAttribute('data-star', !!now.on[i]); }
  function days() { var l = 0, n = 0; box.log.forEach(function (x) { if (x.d !== l) { n++; l = x.d; } }); return n; }
  function dayNo() { var l = {}; G.store.hist.forEach(function (h) { if (h.d < G.today) l[h.d] = 1; }); return Object.keys(l).length; } // 今天是第幾個來寫考卷的日子（照這個輪）
  function hold(ms) { var t = Date.now(); return new Promise(function (r) { (function f() { if (Date.now() - t >= ms * (G.cur && G.cur.hop ? 0.02 : F.calm || G.cur && G.cur.fast ? 0.3 : 1)) r(); else setTimeout(f, 30); })(); }); }

  /* ---------- 發考卷：每一題旁邊一個虛線星星、下面一張貼紙 ---------- */
  G.on('write', function (x) {
    var old = x.half && box.now && box.now.seed === x.cur.seed ? box.now : null; pick = drag = null; run = 0; told = false; flipped = false;
    now = box.now = old || { d: G.today, seed: x.cur.seed, m: ORDER[dayNo() % ORDER.length], on: {}, cap: [] }; if (!old && now.m === 'cap') now.cap = capPick(x.sh); G.save();
    var M = MODE[now.m]; $('.head h1', x.sh.el).appendChild(el('<span class="rule"><i>' + kinds().map(function (k) { return star(k, 'awake'); }).join('') + '</i><span><b>' + M.t + '</b>' + M.p + '</span></span>'));
    x.sh.el.classList.add('stOn'); x.sh.q.forEach(function (q) { var b = el('<button type="button" class="stStk" aria-label="第 ' + (q.i + 1) + ' 題，貼星星"></button>'); b._at = spot(q); (b._at === 'st-in' || b._at === 'st-un' ? head(q) : q.el).appendChild(b); hook(b, q.i); paint(q.i); }); narrow(x.sh); if (document.fonts) document.fonts.ready.then(function () { if (x.sh.el.isConnected) narrow(x.sh); }); Pad.refit(); /* 題號讓了一格，算式的格子要重算大小 */
    var f = $('.foot'), t = el('<div class="stTray m-' + now.m + '" aria-label="星星貼紙"></div>'); f.classList.add('stFoot'); /* 不能叫 stars：先發登場（crewbook.css）用過這個名字，會讓下面那條跟著考卷捲走 */ f.insertBefore(t, $('#left')); tray(true);
    x.sh.el.addEventListener('click', function (e) { if (!pick) return; var q = qAt(e.target); if (q) { var k = pick; choose(null); put(q.i, k); } });
    if (Object.keys(now.on).length) return; var tip = dayNo() >= 2 && advice(); if (tip) now.said = tip.k;
    (function hi(n) { setTimeout(function () { if (!t.isConnected || G.phase !== 'write' || $('.pnBg') || Object.keys(now.on).length || G.blank() < G.sh.q.length) return; if ($('.bigcv')) return n < 300 ? hi(n + 1) : null; /* 大考的封面翻開以後再說 */ F.snd('boing'); var b = G.sayAt(t, tip ? '隊長：' + tip.t : M.hi, 2600); document.addEventListener('pointerdown', function () { b.remove(); }, { once: true }); }, F.calm ? 100 : 650); })(0);
  });
  /* 這一題的星星貼在哪：都在紙裡面，不在格子的正上方，也不碰橡皮擦 */
  function spot(q) {
    if (q.el.closest('.sec.v')) return q.it.type === 'yin' ? 'st-tl' : 'st-tr'; // 直的：國字的格子在左邊，星星貼右上角（注音上面）；注音的格子在右邊，就貼左上角
    if (q.it.type === 'gai' && innerWidth < 600) return 'st-lo'; // 手機的改錯字：句子要一整行，貼在左下角空的地方
    if (q.it.type === 'gai' && G.sh.el.classList.contains('k-gai')) return 'st-un'; // 作文紙很滿：貼在題號下面
    head(q).classList.add('stPad'); return 'st-in'; // 橫的：題號往右讓一格，星星貼在它前面（放在題號裡面，題目換行、字型慢一點載入，都會跟著題號走）
  }
  function head(q) { return $('.par', q.el) || $('.no', q.el); }
  /* 直式卷的算式不斷行：題號讓一格以後，長的（332 3500 ＋ 2 9979 ＝ ？）會超出那一欄 → 字縮小一點，縮到 19 還放不下才換行 */
  function narrow(sh) {
    if (sh.el.classList.contains('k-col')) $$('.q-num .txt', sh.el).forEach(function (t) {
      var q = t.closest('.q'), r = document.createRange(), z = q.getBoundingClientRect().width / (q.offsetWidth || 1) || 1, d; r.selectNodeContents(t);
      function over() { return (r.getBoundingClientRect().right - q.getBoundingClientRect().right) / z + 8; }
      if (getComputedStyle(t).whiteSpace !== 'nowrap' || (d = over()) <= 0) return;
      t.style.fontSize = Math.max(19, Math.floor(parseFloat(getComputedStyle(t).fontSize) * (1 - d / (r.getBoundingClientRect().width / z)))) + 'px'; if (over() > 0) { t.style.fontSize = ''; t.style.whiteSpace = 'normal'; }
    });
  }
  function qAt(e) { var d = e && e.closest && e.closest('.q'); return d ? G.sh.q.filter(function (q) { return q.el === d; })[0] : null; }
  function paint(i, mood) {
    var b = slot(i), k = now.on[i], q = G.sh.q[i], rv = q.rev && q.rev.sure; b.className = 'stStk ' + b._at + (k ? ' on k-' + k : rv ? ' sure' : '');
    b.innerHTML = k ? star(k, mood || (G.sh.done(q) ? 'awake' : 'sleep')) : HOLE + (rv ? '<em>？</em>' : ''); b.style.setProperty('--r', (i * 37 % 21) - 10 + 'deg'); tile(i);
  }
  function tray(hop) {
    var t = $('.stTray'); if (!t) return; var l = left(); t.innerHTML = kinds().map(function (k) { var n = l.indexOf(k), on = n >= 0; if (on) l.splice(n, 1); return on ? '<button type="button" class="ts k-' + k + '" data-k="' + k + '" aria-label="' + (k === 'p' ? '怕怕星' : '星星') + '">' + star(k, 'awake') + '</button>' : '<span class="ts gone k-' + k + '">' + HOLE + '</span>'; }).join('');
    $$('button', t).forEach(function (b, i) { b.addEventListener('pointerdown', function (e) { grab(e, b, b.getAttribute('data-k'), null); }); b.onclick = function (e) { if (e.detail === 0) choose(b); }; if (hop) anim(b, [{ transform: 'translateY(60px) rotate(-90deg)' }, { transform: 'translateY(-16px) rotate(12deg)', offset: 0.6 }, { transform: 'none' }], { duration: 460, delay: 200 + i * 110, fill: 'backwards', easing: 'ease-out' }); });
  }
  function choose(b) { // 點一下星星：拿起來，再點題目
    $$('.ts.up').forEach(function (x) { x.classList.remove('up'); }); pick = b ? b.getAttribute('data-k') : null; if (b) { b.classList.add('up'); F.snd('peel'); G.cheer(pick === 'p' ? '點最沒把握的題' : '點一題貼上去！', ['wave', 'happy']); } G.sh.el.classList.toggle('picking', !!pick);
  }
  var inkAt = 0; ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function (e) { if (e.target.classList && e.target.classList.contains('pad')) inkAt = Date.now(); }, true); });
  function hook(b, i) {
    b.addEventListener('pointerdown', function (e) { b._hot = 0; if (Date.now() - inkAt < 700) { b._hot = 1; return; } /* 剛剛還在寫字：是手滑碰到的 */ if (now.on[i] && !G.sh.locked) grab(e, b, now.on[i], i); });
    b.onclick = function (e) { if (b._hot) { b._hot = 0; return; } if (pick || G.sh.locked) return; e.stopPropagation(); if (now.on[i]) { if (e.detail === 0) peel(i); return; } var l = left(); if (l.length) put(i, l[0]); else { $$('.stStk.on').forEach(function (s) { F.shake(s, 5); }); F.snd('squeak'); G.cheer('用完了，撕一張來！', ['wave', 'happy']); } };
  }
  /* 拿起星星：移動＝拖著走，沒移動＝點一下（桌上的拿起來、貼好的撕下來） */
  function grab(e, b, k, from) {
    if (drag || G.sh.locked || (e.button || 0) > 0) return; var x0 = e.clientX, y0 = e.clientY, up = e.pointerType === 'touch' ? 34 : 6, gh = null, aim = null, last = [x0, y0], armed = false, id = e.pointerId; drag = true;
    function clear() { if (aim) aim.el.classList.remove('aim'); aim = null; }
    function move(v) {
      if (v.pointerId !== id) return; last = [v.clientX, v.clientY]; if (!gh) { if (Math.abs(last[0] - x0) + Math.abs(last[1] - y0) < 9) return; choose(null); gh = el('<div class="gst">' + star(k, 'wow') + '</div>'); document.body.appendChild(gh); b.classList.add('lift'); document.body.classList.add('stDrag'); F.snd('peel'); scroll(); }
      gh.style.transform = 'translate(' + (last[0] - 32) + 'px,' + (last[1] - 32 - up) + 'px) rotate(' + Math.max(-20, Math.min(20, (last[0] - x0) / 8)) + 'deg)'; find();
    }
    function near() { /* 放在兩題中間、放到邊邊，也算最近的那一題 */ var b = null, m = 90, x = last[0], y = last[1] - up, f = $('.foot'); if (f && last[1] > f.getBoundingClientRect().top) return null; (G.sh.part || G.sh.q).forEach(function (q) { var r = q.el.getBoundingClientRect(); if (!r.width) return; var d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (d < m) { m = d; b = q; } }); return b; }
    function find() { var q = qAt(document.elementFromPoint(last[0], last[1] - up)) || qAt(document.elementFromPoint(last[0], last[1])) || near(); if (q === aim) return; clear(); if (q) { aim = q; q.el.classList.add('aim'); F.snd('tick'); } }
    function scroll() { if (!gh) return; var f = $('.foot'), h = innerHeight - (f ? f.offsetHeight : 90), y = last[1]; if (y < h - 90) armed = true; if (armed) { var d = y < 120 ? -9 : y > h - 46 && y < h + 20 ? 9 : 0; if (d) { scrollBy(0, d); find(); } } requestAnimationFrame(scroll); }
    function end(v) {
      if (v.pointerId !== id) return; ['pointermove', 'pointerup', 'pointercancel'].forEach(function (n) { document.removeEventListener(n, n === 'pointermove' ? move : end); }); drag = null; document.body.classList.remove('stDrag'); b._hot = 1; if (!G.sh || G.phase !== 'write') { if (gh) gh.remove(); return; }
      if (!gh) { if (v.type === 'pointercancel') return; if (from == null) choose(b.classList.contains('up') ? null : b); else if (!pick) peel(from); else { var pk = pick; choose(null); put(from, pk); } return; }
      var q = v.type === 'pointerup' ? aim : null, at = gh.getBoundingClientRect(); clear(); gh.remove(); gh = null; b.classList.remove('lift');
      if (q) { if (from != null && from !== q.i) { delete now.on[from]; paint(from); } if (from === q.i) { slap(q.i); return; } put(q.i, k, [at.left + 32, at.top + 32]); } else if (from != null) peel(from, [at.left + 32, at.top + 32]); else { F.snd('boing'); /* 沒貼到，自己跳回盒子裡 */ F.fly(el('<div style="width:52px">' + star(k, 'wow') + '</div>'), [at.left + 32, at.top + 32], b, { ms: 260, arc: 40, spin: -360 }).then(function () { if (b.isConnected) F.bump(b, 1.25); }); }
    }
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  }
  /* 貼上去：飛過去 → 啪 */
  async function put(i, k, at) {
    var q = G.sh.q[i], src = at || $$('.ts').filter(function (b) { return b.getAttribute('data-k') === k; })[0], from = src && F.at(src); now.on[i] = k; G.sh.o.onChange(q); var b = slot(i); tray(); paint(i);
    if (!at && from) { b.style.visibility = 'hidden'; await F.fly(el('<div style="width:52px">' + star(k, 'wow') + '</div>'), from, b, { ms: 230, arc: 60, spin: 360 }); if (!b.isConnected) return; b.style.visibility = ''; } slap(i);
    var n = left().length; G.cheer(n ? k === 'p' ? '這題有點怕怕……' : ['就是這題！', '有自信！', '好，選他！'][i % 3] : '都貼好了，看你的！', ['cheer', 'happy']);
  }
  function slap(i) {
    var b = slot(i), a = F.at(b), q = G.sh.q[i]; F.snd('slap'); anim(b.firstChild, [{ transform: 'scale(2.3) rotate(24deg)', filter: 'brightness(1.3)' }, { transform: 'scale(.78)', offset: 0.42 }, { transform: 'scale(1.16)', offset: 0.68 }, { transform: 'none' }], { duration: 330, easing: 'ease-in' });
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {} setTimeout(function () { F.burst(a[0], a[1], { n: 9, colors: ['#ffd23e', '#fff', '#ffe48a'], spread: 52, size: 7, up: 8, ms: 420 }); }, 120);
    (q.cells || []).forEach(function (c) { if (c.el && c.el.isConnected) anim(c.el.firstChild, [{ transform: 'none' }, { transform: 'scale(1.2,.72)', offset: 0.35 }, { transform: 'translateY(-10px) scale(.92,1.12)', offset: 0.65 }, { transform: 'none' }], { duration: 380, delay: 90 }); }); // 被貼到的字怪嚇一跳
  }
  /* 撕下來，飛回桌上 */
  function peel(i, at) { var b = slot(i), k = now.on[i]; if (!k) return; at = at || F.at(b); delete now.on[i]; G.sh.o.onChange(G.sh.q[i]); F.snd('peel'); paint(i); tray(); var t = $$('.ts').filter(function (x) { return x.getAttribute('data-k') === k; }).pop(); if (t) { t.style.visibility = 'hidden'; F.fly(el('<div style="width:48px">' + star(k, 'wow') + '</div>'), at, t, { ms: 260, arc: 50, spin: -200 }).then(function () { t.style.visibility = ''; F.bump(t, 1.2); }); } }

  /* 寫好一題：貼著的星星醒過來。只看有沒有寫，不看對錯 */
  G.on('wrote', function (x) {
    if (!now) return; var i = x.q.i, b = slot(i), n = left().length;
    if (now.on[i] && !x.q.woke) { x.q.woke = true; paint(i); F.snd('hug'); anim(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.35) rotate(180deg)' }, { transform: 'scale(1) rotate(360deg)' }], { duration: 420 }); G.cheer(now.on[i] === 'p' ? '怕怕星在偷看' : '必殺技，集氣中！', ['', 'fierce']); }
    var s = $('.nosy span'); if (!G.blank() && n && !now.dare && s && !$('.zoomer')) { now.dare = 1; s.innerHTML = '還有 ' + n + ' 張星星，<br>要貼嗎？'; if (window.Cage) Cage.spot(s.parentNode); $$('.ts:not(.gone)').forEach(function (t) { F.bump(t, 1.35); }); }
  });
  /* 交卷：還有星星沒貼、剛剛也沒問過，才問一次（不貼也可以交） */
  G.on('hand', function (x) {
    if (!now) return; choose(null); var n = left().length; if (!n || now.dare) return; now.dare = 1;
    if (x.p) { var q = $('p', x.p.body); if (q) q.insertAdjacentHTML('beforeend', '<br><b class="dare">還有 ' + n + ' 張星星，要貼嗎？</b>'); return; }
    F.snd('boing'); var p = Sheet.panel({ cls: 'dares', html: '<div class="face">' + Mon.svg(G.boss(G.today), 'smirk', { crown: true }) + '</div><h3>還有 ' + n + ' 張星星，要貼嗎？</h3><div class="dst">' + left().map(function (k) { return star(k, 'awake'); }).join('') + '</div><p>' + (left()[0] === 'p' ? '哪一題你最沒把握？' : '哪一題你一定會？') + '</p><div class="btns"><button type="button" class="no">回去貼</button><button type="button" class="yes">不用，交卷決戰</button></div>' });
    $('.no', p.body).onclick = function () { p.close(); var t = $('.stTray button'); if (t) choose(t); }; $('.yes', p.body).onclick = function () { p.close(); x.go(); }; return true;
  });

  /* ---------- 隊長怎麼猜：看每日複習的紀錄（盒子高、錯得少的先猜），一樣的就猜簡單的題型 ---------- */
  function capPick(sh) {
    var E = { zi: 0.5, sel: 0.3, num: 0.4, yin: 0.2, fill: 0, tian: 0.1, gai: 0, word: -0.4 };
    return sh.q.map(function (q) { var c = G.st.cards[q.it.id]; return [q.i, (c ? c.b - (c.wrong || 0) * 0.8 : 0.5) + (E[typ(q)] || 0) - (q.rev ? 3 : 0) + (q.m.h % 7) * 0.05]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3).map(function (x) { return x[0]; });
  }
  var flipped = false;
  async function flip() { // 交卷了：隊長翻牌
    flipped = true; if (!now.cap.length) return; now.cap.forEach(function (i) { var q = G.sh.q[i], at = slot(i)._at, b = el('<span class="stStk cap ' + (at === 'st-tr' ? 'st-tl' : at === 'st-tl' ? 'st-tr' : at + (now.on[i] ? ' two' : '')) + '">' + star('c', 'awake') + '</span>'); slot(i).parentNode.appendChild(b); anim(b, [{ transform: 'rotateY(180deg) scale(.3)' }, { transform: 'rotateY(0) scale(1.3)', offset: 0.7 }, { transform: 'none' }], { duration: 360 }); });
    if (G.cur.hop) return; F.snd('page'); var a = el('<div class="stFlip"><i>' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</i><b>翻牌！我猜你會這三題</b></div>'); document.body.appendChild(a); await hold(1100); a.classList.add('bye'); setTimeout(function () { a.remove(); }, 200);
  }
  function capMark(q, ok) { var b = $('.stStk.cap', q.el); if (!b) return; b.classList.add(ok ? 'hit' : 'out'); if (!ok) b.innerHTML = miss(); }

  /* ---------- 改到星星題：燈暗、三聲鼓、全隊回頭看 ---------- */
  G.on('judge', async function (x) {
    if (!now) return; var q = x.q, k = now.on[q.i], ok = x.r.v === 'ok', me = G.cur; if (!flipped) { await flip(); if (me !== G.cur) return; } if (!k) { capMark(q, ok); return; }
    me.fast0 = me.fast; me.fast = false; var b = slot(q.i), bx = q.pads[0].el.getBoundingClientRect(), s = b.getBoundingClientRect(), hit = k === 'p' ? !ok && x.r.v !== 'blank' : ok; q.hit = k === 'p' && ok ? 2 : hit ? 1 : 0; if (me.hop) { me.fast = true; capMark(q, ok); b.classList.add(q.hit ? 'hit' : 'out'); if (!q.hit) b.innerHTML = miss(); return; }
    var all = Object.keys(now.on), nth = all.filter(function (i) { return G.sh.q[i].hit != null; }).length, say = k === 'p' ? '怕怕星……真的會卡住嗎？' : k === 'b' ? '大星星！說中了嗎？' : all.length > 1 && nth === all.length ? all.filter(function (i) { return i !== String(q.i) && G.sh.q[i].hit === 1; }).length === kinds().length - 1 ? '最後一張！全部說中嗎？' : '最後一張星星！' : nth === 1 ? '星星題！說中了嗎？' : '又一張星星！';
    var bx2 = bx; q.pads.forEach(function (p) { var z = p.el.getBoundingClientRect(); if (z.bottom < innerHeight - 90) bx2 = { left: Math.min(bx2.left, z.left), right: Math.max(bx2.right, z.right), top: Math.min(bx2.top, z.top), bottom: Math.max(bx2.bottom, z.bottom) }; }); // 兩盞燈：照答案、照星星
    var cx = (bx2.left + bx2.right) / 2, cy = (bx2.top + bx2.bottom) / 2, rad = Math.max(84, Math.min(innerWidth * 0.46, Math.hypot(bx2.right - bx2.left, bx2.bottom - bx2.top) / 2 + 22)), up = Math.min(cy - rad, s.top - 14);
    var d = el('<div class="stDim"><i style="--x:' + cx + 'px;--y:' + cy + 'px;--r:' + rad + 'px;--sx:' + (s.left + s.width / 2) + 'px;--sy:' + (s.top + s.height / 2) + 'px"></i><b>' + say + '</b></div>'), sq = $('.squad'); $('b', d).style.top = (cy - rad - 62 > s.bottom + 14 ? cy - rad - 62 : up > 150 ? up - 66 : Math.min(innerHeight - 200, cy + rad + 14)) + 'px'; $$('.combo,.lvup').forEach(function (e) { e.remove(); }); document.body.appendChild(d); document.body.classList.add('dimmed'); if (sq) sq.classList.add('look'); b.innerHTML = star(k, 'wow');
    await hold(260);
    for (var i = 0; i < 3 && G.cur === me; i++) { F.snd('drum'); anim(b.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(' + (1.3 + i * 0.22) + ') rotate(' + (i % 2 ? 10 : -10) + 'deg)', offset: 0.3 }, { transform: 'scale(' + (1 + i * 0.08) + ')' }], { duration: 320 }); if (sq) $$('.sl svg', sq).forEach(function (v) { anim(v, [{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 0' }], { duration: 240 }); }); await hold(i < 2 ? 380 : 440); }
    if (sq) sq.classList.remove('look'); d.classList.add('bye'); document.body.classList.remove('dimmed'); setTimeout(function () { d.remove(); }, 220); if (G.cur !== me) return; capMark(q, ok); var a = F.at(b);
    if (k === 'p' ? !hit && ok : hit) { b.classList.add('hit'); F.snd('crown'); F.burst(a[0], a[1], { n: 20, colors: k === 'p' ? ['#a98bf5', '#ffd23e', '#fff'] : ['#ffd23e', '#fff', '#ff9f43'], spread: 170 }); anim(b.firstChild, [{ transform: 'scale(1.2)' }, { transform: 'scale(2.4) rotate(180deg)', offset: 0.5 }, { transform: 'scale(1) rotate(360deg)' }], { duration: 380 }); await hold(200); return; }
    if (hit) { b.classList.add('hit'); F.snd('coin'); F.text(a[0], a[1], '說中了！', { size: 28, color: '#6a49c4', ms: 1100 }); await hold(420); return; } // 怕怕星：早就知道會卡住
    F.snd('fall'); await anim(b.firstChild, [{ transform: 'none' }, { transform: 'rotate(-24deg) translateY(4px)', offset: 0.3 }, { transform: 'rotate(150deg) translateY(-110px)', opacity: 0.9, offset: 0.95 }, { transform: 'rotate(170deg) translateY(-118px) scale(.2)', opacity: 0 }], { duration: G.cur.fast ? 200 : 520, easing: 'ease-in' }); b.classList.add('out'); b.innerHTML = miss(); F.snd('pop'); anim(b.firstChild, [{ transform: 'scale(.2)' }, { transform: 'scale(1.3)', offset: 0.6 }, { transform: 'none' }], { duration: 240 });
  });
  G.on('won', async function (x) {
    if (!now) return; var q = x.q, k = now.on[q.i], me = G.cur, s = $$('.squad .sl')[q.i], line = '';
    if (k) { run = 0; me.fast = me.fast0 || !!me.hop; if (k === 'p') line = '你怕我不會，<br>其實你會！'; } else { G.sh.q.forEach(function (o) { if (o === q || o.swept && !o.cnt) { o.cnt = 1; if (!now.on[o.i]) run++; } }); if (q.rev && q.rev.sure) line = '上次「以為會」，<br>這次是真的會了！'; else if (run >= 3 && !told && x.run >= 3) { told = true; line = '你其實會我！<br>明天貼我，好不好？'; } }
    if (!line || !s || me.hop) return; await hold(k ? 200 : 330); if (me !== G.cur) return; $$('.lvup').forEach(function (e) { e.remove(); }); document.body.classList.add('dimmed'); F.snd('squeak'); F.bump(s, 1.3); G.sayAt(s, line, 1500); await hold(900); document.body.classList.remove('dimmed');
  });
  G.on('lost', function (x) {
    run = 0; if (!now) return; var q = x.q, k = now.on[q.i], me = G.cur, l = G.bag.rev, n; if (!k) return; me.fast = me.fast0 || !!me.hop;
    if (k !== 'p') { n = l.filter(function (r) { return r.id === q.it.id; })[0]; if (n) { n.sure = 1; l.splice(l.indexOf(n), 1); l.unshift(n); } } // 下次出題排第一個
  });
  /* 哪裡怪怪的＋明天先考我，合成一句（寫錯的字說話的時候，app.js 會來問） */
  var SAD = { few: '少一筆，手不見了……', many: '多一筆，好重喔……', knot: '我打結了，站不穩……', tone: '聲調怪怪的……', blank: '我還沒被寫出來……', calc: '差一點點就算對了……', unit: '答案對了，帽子戴錯了！', noexpr: '答案對了，滑板散掉了！', pick: '號碼好像不對……', ring: '字寫對了，圈錯地方……' };
  var moan0 = G.moan; // 別的外掛也會幫他說話（例如數字龍：是哪一位算錯）
  G.moan = function (q, r, at, kd) {
    var k = mine() && now.on[q.i], x = r.boxes && r.boxes[at], s; if (k === 'p' && kd !== 'blank') return '你早就知道我會卡住，<br>很了解自己！'; s = moan0 ? moan0(q, r, at, kd) : ''; if (!k || k === 'p') return s;
    return (s ? s : kd === 'other' && x && x.as ? '我變成<q>' + x.as + '</q>了……' : kd === 'unit' && r.noUnit ? '答案對了，帽子忘了戴！' : kd === 'noexpr' && r.x && r.x.v === 'blank' ? '答案對了，滑板忘了裝！' : SAD[kd] || '我好像怪怪的……') + '<br>明天先考我！';
  };

  /* ---------- 必殺技：整個螢幕，照部首。主角是孩子自己寫的那個字 ---------- */
  var ULT = { // [名字, 動作, 顏色]　動作：wave 大浪、fall 從天上掉下來、grow 從地上長出來、ring 一圈一圈、slash 連斬、stomp 踩下來
    water: ['滔天大浪！', 'wave', '#1673ad'], rain: ['雷雨轟炸！', 'fall', '#3d4bb0', 'bolt'], fire: ['火球流星雨！', 'fall', '#c63a12', 'fire'], wood: ['巨木破土！', 'grow', '#2f7a4b', 'tree'], grass: ['草原大爆發！', 'grow', '#4f9428', 'grass'], grain: ['飯糰滿天飛！', 'fall', '#b97a10', 'rice'], hand: ['泰山巨掌！', 'stomp', '#c4523a', 'hand'], mouth: ['超級大吼！', 'ring', '#b52c50'], eye: ['催眠光波！', 'ring', '#5333ad'],
    heart: ['愛心大風暴！', 'fall', '#c4356f', 'heart'], man: ['分身大軍！', 'fall', '#12705d', 'ink'], girl: ['蝴蝶結亂舞！', 'fall', '#b03f86', 'bow'], silk: ['天羅地網斬！', 'slash', '#7a2a88'], metal: ['斬鐵連擊！', 'slash', '#3f536b'], earth: ['山崩地裂！', 'fall', '#6b4c33', 'rock'], walk: ['光速衝刺！', 'slash', '#2a45ad'], beast: ['猛獸大腳印！', 'stomp', '#8a4a18', 'paw'], bone: ['迴力骨頭鏢！', 'fall', '#6d5a38', 'bone'], house: ['房子從天降！', 'stomp', '#a3521a', 'house'], star: ['宇宙流星群！', 'fall', '#3f309c', 'star'], num: ['數字大暴走！', 'fall', '#0f6d52', 'ink'] }, WORD = ['火箭滑板！', 'slash', '#b8501c'], MORE = [['分身大軍！', 'fall', '#7a2a5c', 'ink'], ['震天大吼！', 'ring', '#2b5aa8']]; // 應用題用滑板；同一張考卷同一招只出一次，再來就換 MORE
  function pickUlt(q, me) { var u = me.ults = me.ults || [], l = [q.it.expr ? WORD : ULT[q.m.f] || ULT.star].concat(MORE), x = l.filter(function (a) { return !u.some(function (b) { return b[0] === a[0]; }); })[0] || l[0]; u.push(x); return x; }
  function P(d, f, w) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 5) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  var ART = {
    bolt: P('M10 -44L-22 6L-3 6L-12 44L24 -10L4 -10Z', '#ffe14a'), fire: P('M0 40C-34 40 -36 4 -18 -14C-16 0 -8 0 -8 -10C-10 -28 2 -38 12 -44C8 -26 34 -12 30 14C28 32 16 40 0 40Z', '#ff7b3a') + '<path d="M0 32C-14 32 -14 14 -2 2C2 12 14 14 12 24C10 30 6 32 0 32Z" fill="#ffd23e"/>', rice: P('M0 -36Q10 -36 16 -24L36 16Q42 32 26 34L-26 34Q-42 32 -36 16L-16 -24Q-10 -36 0 -36Z', '#fff') + P('M-16 34L-16 10L16 10L16 34Z', '#2f6b45'), heart: P('M0 34C-50 0 -36 -36 -14 -32C-4 -30 0 -20 0 -16C0 -20 4 -30 14 -32C36 -36 50 0 0 34Z', '#ff74a6'), bow: P('M-6 0L-40 -24L-40 24ZM6 0L40 -24L40 24Z', '#ff8fcb') + P('M-9 -10L9 -10L9 10L-9 10Z', '#fff'), rock: P('M-36 20L-30 -20L-4 -36L28 -24L38 10L18 34L-20 34Z', '#b4926f') + '<path d="M-14 -14L4 -4L-2 14" fill="none" stroke="' + INK + '" stroke-width="4"/>',
    bone: '<g transform="rotate(30)">' + P('M-22 -8C-28 -24 -46 -14 -38 0C-46 14 -28 24 -22 8L22 8C28 24 46 14 38 0C46 -14 28 -24 22 -8Z', '#fffaf0') + '</g>', star: P('M0 -40L11 -13L40 -11L18 8L25 36L0 21L-25 36L-18 8L-40 -11L-11 -13Z', '#ffd23e'),
    tree: P('M-26 100L-18 -10L18 -10L26 100Z', '#b9824a') + P('M0 -96C-34 -96 -36 -70 -36 -66C-62 -62 -60 -26 -32 -22C-20 -6 20 -6 32 -22C60 -26 62 -62 36 -66C36 -70 34 -96 0 -96Z', '#6fc24a') + '<path d="M-6 20L-4 60M10 34L8 80" stroke="#70451c" stroke-width="5" stroke-linecap="round"/>', grass: P('M-46 100C-46 20 -60 -30 -72 -56C-34 -40 -22 10 -18 60C-18 0 -14 -60 0 -96C16 -60 18 0 18 60C24 10 36 -40 72 -56C60 -30 46 20 46 100Z', '#7cc548'),
    hand: P('M-60 60C-74 20 -92 -6 -84 -18C-72 -26 -56 -6 -48 6L-52 -66C-50 -84 -30 -84 -28 -66L-22 -14L-18 -84C-16 -100 6 -100 8 -84L10 -14L20 -74C24 -90 44 -86 42 -70L36 0L54 -40C62 -54 80 -46 74 -30C68 10 66 40 52 62Q-4 92 -60 60Z', '#ff9a7d', 6), paw: P('M0 -6C38 -6 66 34 50 58C36 76 18 62 0 62C-18 62 -36 76 -50 58C-66 34 -38 -6 0 -6Z', '#dd9355', 6) + [[-62, -14, -24], [-24, -52, -8], [24, -52, 8], [62, -14, 24]].map(function (a) { return '<ellipse cx="' + a[0] + '" cy="' + a[1] + '" rx="17" ry="24" transform="rotate(' + a[2] + ' ' + a[0] + ' ' + a[1] + ')" fill="#dd9355" stroke="' + INK + '" stroke-width="6"/>'; }).join(''), house: P('M-62 80L-62 -6L62 -6L62 80Z', '#ffecd3', 6) + P('M-86 0L0 -84L86 0Z', '#f0532d', 6) + P('M-18 80L-18 30L18 30L18 80Z', '#7a4b2a', 6) + P('M-50 14L-30 14L-30 34L-50 34ZM30 14L50 14L50 34L30 34Z', '#8fdcfa', 5)
  };
  function art(n, w) { return '<svg viewBox="-100 -100 200 200" style="display:block;width:' + w + 'px;overflow:visible">' + ART[n] + '</svg>'; }
  G.ult = function (o) {
    var q0 = o.q, k0 = mine() && now.on[q0.i]; if (!k0) return null;
    return async function (q) {
      var big = k0 === 'b', U = pickUlt(q, G.cur), W = innerWidth, H = innerHeight, own = ink(q), c1 = Mon.color(q.m), sp = function (ms) { return ms * (G.cur.fast ? 0.45 : 1); }, me = G.cur;
      var mem = G.crew.team[q.m.key] || {}, u = el('<div class="ult u-' + U[1] + (big ? ' big' : '') + '" style="--c:' + U[2] + '"><div class="rays"></div><div class="fxs back"></div><div class="uh">' + Crew.svg(own, { lv: mem.lv || 1, mood: 'fierce', col: c1, dig: q.it.boxes[0].k === 'num' || q.it.boxes[0].k === 'dig', words: mem.words, hat: !!q.it.unit, board: !!q.it.expr }) + '</div><div class="fxs"></div><h2><small>' + (big ? '大星星說中了！' : k0 === 'p' ? '原來你會！' : '說中了！') + '</small>' + U[0] + '</h2></div>');
      document.body.appendChild(u); var h = $('.uh', u), fr = $$('.fxs', u), T = $('h2', u), hh = H * (big ? 0.5 : 0.4), i, e; h.style.height = hh + 'px'; if (h.offsetWidth > W * 0.8) h.style.height = hh * W * 0.8 / h.offsetWidth + 'px'; F.snd('big');
      anim(h, [{ transform: 'translate(-50%,-50%) scale(.15)' }, { transform: 'translate(-50%,-50%) scale(1.18,1.08)', offset: 0.7 }, { transform: 'translate(-50%,-50%)' }], { duration: sp(300), easing: 'ease-out' }); anim(T, [{ transform: 'translateX(-50%) rotate(-5deg) scale(3)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-5deg) scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'translateX(-50%) rotate(-5deg)' }], { duration: sp(300), delay: sp(180), fill: 'backwards' });
      await hold(big ? 620 : 480); if (me !== G.cur) { u.remove(); return; } if (!F.calm) act(U[1]);
      await hold(big ? 900 : 640); F.snd('splat'); F.snd('big'); F.shake(u, big ? 26 : 16); u.appendChild(el('<div class="stFlash"></div>')); await hold(150);
      // 旁邊看得到、還沒改到、寫對的，一起打飛
      var n = big ? 5 : 3, f = $('.foot'), low = H - (f ? f.offsetHeight : 90), hit = 0; if (me === G.cur) G.sh.q.forEach(function (x) { if (hit >= n || x.i <= q.i || now.on[x.i] || x.swept) return; var r = x.pads[0].el.getBoundingClientRect(); if (r.top < 60 || r.bottom > low) return; if (o.take(x)) { hit++; capMark(x, true); } });
      u.classList.add('bye'); setTimeout(function () { u.remove(); }, 240); if (hit) F.text(W / 2, H * 0.4, '一次打飛 ' + (hit + 1) + ' 隻！', { size: 40, color: '#f0532d', ms: 1000 });
      function add(html, back) { e = el('<i>' + html + '</i>'); fr[back ? 0 : 1].appendChild(e); return e; }
      function act(m) {
        var ms = big ? 900 : 700, s = Math.min(W, H) * 0.01, N = big ? 22 : 15; F.snd('swish');
        if (m === 'wave') [0, 1].forEach(function (j) { e = add('<svg viewBox="0 0 400 300" preserveAspectRatio="none" style="width:' + W * 2.3 + 'px;height:' + H * (j ? 0.5 : 0.72) + 'px;display:block"><path d="M0 300L0 120C40 90 60 160 100 130S160 60 210 40S330 0 352 62C360 96 326 104 318 82C330 150 370 150 400 300Z" fill="' + (j ? '#5cc4f2' : '#2b93cf') + '" stroke="' + INK + '" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M30 170C70 150 90 200 130 170S200 120 250 80M60 230C120 200 150 250 220 200S290 160 310 130" fill="none" stroke="#fff" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>', !j); e.style.cssText = 'left:0;bottom:-10px'; anim(e, [{ transform: 'translateX(-100%)' }, { transform: 'translateX(' + (-W * (j ? 0.9 : 0.7)) + 'px)' }], { duration: ms, fill: 'forwards', easing: 'ease-out' }); }), anim(h, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-62%,-74%) rotate(-12deg)', offset: 0.5 }, { transform: 'translate(-34%,-58%) rotate(10deg) scale(1.15)' }], { duration: ms, fill: 'forwards' });
        if (m === 'fall') { for (i = 0; i < N; i++) { var z = s * (12 + i * 7 % 13), x = W * ((i * 0.618) % 1) * 1.25; e = add(U[3] === 'ink' ? '<span style="display:block;width:' + z * 1.3 + 'px;background:#fffdf4;border:3.5px solid ' + INK + ';border-radius:' + z * 0.24 + 'px;padding:' + z * 0.1 + 'px">' + inkSvg(own, { color: i % 3 ? INK : c1 }).replace('<svg', '<svg style="display:block;width:100%;height:auto"') + '</span>' : art(U[3], z * 1.9), i % 3 === 0); anim(e, [{ transform: 'translate(' + x + 'px,' + -H * 0.35 + 'px) rotate(' + i * 40 + 'deg)' }, { transform: 'translate(' + (x - W * 0.32) + 'px,' + H * 1.1 + 'px) rotate(' + (i * 40 - 320) + 'deg)' }], { duration: ms * 0.72, delay: i * ms * 0.03, fill: 'both', easing: 'ease-in' }); } anim(h, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-58%) scale(1.1)', offset: 0.4 }, { transform: 'translate(-50%,-46%) scale(1.05,.94)' }], { duration: ms, fill: 'forwards' }); }
        if (m === 'grow') for (i = 0; i < 7; i++) { e = add(art(U[3], s * (42 + i % 3 * 13)), i % 2); e.style.cssText = 'left:' + (W * (i + 0.5) / 7 - s * 28) + 'px;bottom:-' + s * 4 + 'px'; anim(e, [{ transform: 'translateY(110%) scale(.6)' }, { transform: 'translateY(-12%) scale(1.05,1.15)', offset: 0.7 }, { transform: 'none' }], { duration: ms * 0.55, delay: Math.abs(3 - i) * ms * 0.1, fill: 'backwards', easing: 'ease-out' }); }
        if (m === 'grow') anim(h, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-80%) rotate(-8deg)', offset: 0.55 }, { transform: 'translate(-50%,-66%)' }], { duration: ms, fill: 'forwards' });
        if (m === 'ring') { for (i = 0; i < 6; i++) { e = add('<svg viewBox="-100 -100 200 200" style="display:block;width:' + W * 0.5 + 'px;overflow:visible"><circle r="92" fill="none" stroke="' + INK + '" stroke-width="17"/><circle r="92" fill="none" stroke="' + (i % 2 ? '#ffd23e' : '#fff') + '" stroke-width="9"/></svg>', true); e.style.cssText = 'left:' + W * 0.25 + 'px;top:' + (H * 0.54 - W * 0.25) + 'px'; anim(e, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(' + (H / W * 2.4 + 1) + ')', opacity: 0.9 }], { duration: ms * 0.75, delay: i * ms * 0.09, fill: 'both', easing: 'ease-in' }); } anim(h, [0, 1, 2, 3, 4, 5, 6].map(function (z) { return { transform: 'translate(-50%,-50%) scale(' + (1 + (z % 2 ? 0.2 : 0.06)) + ') rotate(' + (z % 2 ? 4 : -4) + 'deg)' }; }), { duration: ms }); }
        if (m === 'slash') { [[-24, 0.3], [20, 0.52], [-9, 0.7], [32, 0.45]].forEach(function (a, j) { e = add('<svg viewBox="0 0 400 40" preserveAspectRatio="none" style="display:block;width:' + Math.hypot(W, H) * 1.2 + 'px;height:' + s * 22 + 'px"><path d="M0 20L300 5L400 20L300 35Z" fill="' + (j % 2 ? '#ffd23e' : '#fff') + '" stroke="' + INK + '" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>', j === 0); e.style.cssText = 'left:50%;top:' + a[1] * 100 + '%'; anim(e, [{ transform: 'translate(-50%,-50%) rotate(' + a[0] + 'deg) translateX(-110%)' }, { transform: 'translate(-50%,-50%) rotate(' + a[0] + 'deg)', offset: 0.6 }, { transform: 'translate(-50%,-50%) rotate(' + a[0] + 'deg) scaleY(.3)' }], { duration: ms * 0.42, delay: j * ms * 0.17, fill: 'both', easing: 'ease-out' }); setTimeout(function () { F.snd('swish'); }, sp(j * ms * 0.17)); }); anim(h, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-110%,-90%) rotate(-24deg)' }, { transform: 'translate(20%,-20%) rotate(20deg)' }, { transform: 'translate(-100%,-10%) rotate(-14deg)' }, { transform: 'translate(-50%,-50%) scale(1.25)' }], { duration: ms }); }
        if (m === 'stomp') { e = add(art(U[3], s * 92)); e.style.cssText = 'left:' + (W / 2 - s * 46) + 'px;top:' + (H * 0.72 - s * 60) + 'px'; anim(e, [{ transform: 'translateY(' + -H * 1.3 + 'px) rotate(-12deg)' }, { transform: 'translateY(' + -H * 0.95 + 'px) rotate(-12deg)', offset: 0.4, easing: 'ease-in' }, { transform: 'scale(1.15,.8)', offset: 0.86 }, { transform: 'none' }], { duration: ms * 0.92, fill: 'backwards' }); anim(h, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-100%) scale(.9)', offset: 0.5 }, { transform: 'translate(-50%,-94%) scale(.8)' }], { duration: ms, fill: 'forwards' }); }
      }
    };
  };
  function hits() { return Object.keys(now.on).filter(function (i) { return G.sh.q[i].hit === 1; }).length; }
  G.ace = function () { return mine() && !!G.sh && hits() === kinds().length; };

  /* ---------- 記下來 ---------- */
  G.on('score', function () {
    if (!now) return; var e = { d: G.today, s: G.cur.s, m: now.m, st: [], rest: {} }; G.sh.q.forEach(function (q) { var k = now.on[q.i], t = typ(q), ok = q.res.v === 'ok'; if (k) e.st.push({ t: t, k: k, r: q.hit, c: q.m.f === 'num' ? '' : q.m.ch }); else { var r = e.rest[t] = e.rest[t] || [0, 0]; r[1]++; if (ok) r[0]++; } });
    if (now.cap.length) e.cap = [now.cap.filter(function (i) { return G.sh.q[i].res.v === 'ok'; }).length, now.cap.length]; if (box.best == null) { box.run = box.best = 0; box.log.forEach(function (o) { chain(o.st); }); } var b0 = box.best; chain(e.st); now.nb = box.best > b0 && box.best > 1; // 以前的紀錄也算進來
    box.log.push(e); if (box.log.length > 60) box.log.shift(); box.now = null; now.up = grow(); G.save();
  });
  /* 最多連續說中幾題：照題目的順序接下去，可以跨好幾張考卷。紀錄只會變多 */
  function chain(l) { l.forEach(function (s) { if (s.r === 1) box.best = Math.max(box.best, ++box.run); else if (s.r === 0 && s.k !== 'p') box.run = 0; }); }
  function all() { var l = []; box.log.forEach(function (e) { e.st.forEach(function (s) { if (s.r !== 2) l.push(s); }); }); return l; } // 怕怕星卻寫對：不算準也不算不準
  function last10() { var l = all().slice(-10); return [l.filter(function (s) { return s.r === 1; }).length, l.length]; }
  function grow() { var t = box.ti || 0, r = last10(), n = all().length, up = t; if (n >= 3) up = Math.max(up, 1); if (r[1] >= 10) TITLE.forEach(function (x, i) { if (x && x.h && r[0] >= x.h) up = Math.max(up, i); }); box.ti = up; return up > t; }
  /* 隊長的小提示：從這一科的紀錄算，只給一個做法，不唸貼幾次中幾次。
     貼了常常沒說中的題型 → 寫完先看哪裡；很少貼、可是都寫對的題型 → 其實會，可以貼。end＝收尾的時候說的 */
  function advice(end) {
    var T = {}, R = {}, best = null, n = 0, h = 0; box.log.forEach(function (e) { if (e.s !== G.cur.s) return; e.st.forEach(function (s) { if (s.r !== 2) { n++; if (s.r) h++; } if (s.k === 'p' || s.r === 2) return; var t = T[s.t] = T[s.t] || [0, 0]; t[1]++; if (s.r) t[0]++; }); Object.keys(e.rest).forEach(function (k) { var r = R[k] = R[k] || [0, 0]; r[0] += e.rest[k][0]; r[1] += e.rest[k][1]; }); });
    Object.keys(T).forEach(function (k) { var t = T[k], m = t[1] - t[0]; if (m >= 2 && t[0] / t[1] < 0.7 && (!best || t[0] / t[1] < best[1])) best = [k, t[0] / t[1]]; }); if (best) return { k: 'T' + best[0], t: '「' + TYPE[best[0]][0] + '」' + TYPE[best[0]][1] + '，再貼星星！' };
    Object.keys(R).forEach(function (k) { var r = R[k], v = r[0] / r[1]; if (r[1] >= 5 && v >= 0.85 && (!T[k] || T[k][1] < 3) && (!best || v > best[1])) best = [k, v]; }); if (best) return { k: 'R' + best[0], t: '「' + TYPE[best[0]][0] + '」其實你都會，' + (end ? '下次' : '今天') + '貼貼看！' };
    return n >= 4 ? h / n >= 0.8 ? { k: 'ok', t: '你很清楚自己會什麼！' } : { k: 'look', t: '貼以前，先把那一題再看一次。' } : null;
  }

  /* ---------- 收尾：神準紀錄 ---------- */
  G.on('end', function (x) {
    if (!now || !box.log.length) return; var e = box.log[box.log.length - 1], n = kinds().length, h = hits(), used = Object.keys(now.on), q = G.sh.q, C = ['零', '一', '兩', '三'], free = q.filter(function (o) { return !now.on[o.i] && o.res.v === 'ok'; }), bad = used.filter(function (i) { return q[i].hit === 0 && now.on[i] !== 'p'; }), html, r = last10(), nx = TITLE[(box.ti || 0) + 1], tip = days() >= 3 && advice(true); if (tip && tip.k === now.said) tip = null; // 開頭講過的就不再唸
    function face(o) { return '<i class="ik">' + inkSvg(ink(o)) + '</i>'; }
    html = '<div class="aimc"><h3>神準紀錄</h3>'; if (used.length) html += '<div class="stGot">' + used.map(function (i) { var o = q[i], k = now.on[i]; return '<span class="g' + o.hit + '"><u>' + (o.hit ? star(k, 'awake') : miss()) + '</u>' + face(o) + '<small>' + (k === 'p' ? ['沒寫，不算', '說中會卡住', '其實你會！'] : ['明天先考', '說中了'])[o.hit] + '</small></span>'; }).join('') + '</div>';
    html += '<p class="say">' + (!used.length ? '今天沒有貼星星。下次挑一題最有把握的，貼貼看！' : G.ace() ? '<b>' + (n > 1 ? C[n] + '張全部說中！' : '大星星說中了！') + '</b>你很清楚自己會什麼。' : (h ? '貼了' + C[used.length] + '張，說中 <b>' + h + '</b> 張。' : '這次沒說中，沒關係。') + (bad.length ? '掉下來的那' + (bad.length > 1 ? '幾' : '一') + '題，明天第一個考，一下就會！' : '')) + '</p>';
    if (box.best > 1) html += '<p class="stBest"><i>' + star('g', 'wow') + star('g', 'wow') + star('g', 'wow') + '</i>最多連續說中 <b>' + box.best + '</b> 題' + (now.nb ? '<em>新紀錄！</em>' : '') + '</p>';
    if (e.cap) html += '<p class="stVs"><i>' + G.capSvg({ mood: e.cap[0] === e.cap[1] ? 'wow' : 'happy' }) + '</i><span>' + (e.cap[0] ? '隊長猜你會的 ' + e.cap[1] + ' 題，你寫對 <b>' + e.cap[0] + '</b> 題！' : '隊長這次都猜錯了，他說下次會更準！') + '</span></p>';
    if (free.length) html += '<p class="free">沒貼，其實也會：' + free.slice(0, 4).map(face).join('') + '<span>明天貼他們，好不好？</span></p>';
    var L = box.log.slice(-7); if (L.length > 1) html += '<div class="past" role="img" aria-label="最近幾次說中幾張">' + L.map(function (a, i) { return '<span class="' + (i === L.length - 1 ? 'td' : '') + '"><u>' + (a.st.length ? a.st.map(function (s) { return s.r ? star(s.k, 'awake') : miss(); }).join('') : '<b>－</b>') + '</u><small>' + (i === L.length - 1 ? '這次' : G.dayName(a.d)) + '</small></span>'; }).join('') + '</div>';
    html += '<p class="ttl2">' + (box.ti ? '稱號 <b class="' + (now.up ? 'new' : '') + '">' + TITLE[box.ti].n + '</b>' : '') + (nx ? '<small>' + (nx.h ? '最近 10 張說中 ' + nx.h + ' 張，就是「' + nx.n + '」（現在 ' + r[0] + ' 張）' : '貼滿 3 張星星，就是「' + nx.n + '」（現在 ' + all().length + ' 張）') + '</small>' : '<small>最高的稱號！最近 10 張說中 ' + r[0] + ' 張</small>') + '</p>';
    if (tip) html += '<p class="cape1"><i>' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</i><span>' + tip.t + '</span></p>'; html += '</div>';
    var at = $('.heal', x.loot) || $('.tomo', x.loot); x.loot.insertBefore(el(html), at);
  });
  G.hooks.end.unshift(G.hooks.end.pop()); // 排到最前面：收尾的外掛一個一個輪流，進化（evolve.js）要演好幾秒，等它演完才放上去，孩子看到一半畫面會往下跳
})();
