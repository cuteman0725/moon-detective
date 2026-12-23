/* =====================================================================
   考大人（外掛）：頭目下戰帖「你敢考大人嗎？」→ 孩子挑 3 題 → 大人（或頭目）寫 → 孩子拿紅筆改 → 不看答案寫一次，教他寫錯的字
   整段 4 分鐘以內，孩子自己動手不到 2 分鐘。偶爾才來，不催、不會不見
   什麼時候出現
     寫過 3 天以後，桌上站著一個紅信封（頭目躲在後面）。之後至少隔 4 天、又寫了 2 天，才會再來一次
     想考隨時可以考：桌上的考卷夾 → 「換我出考卷」。沒考完的也在那裡，舊的沒改完一樣可以出新的（最多放 3 張）
   怎麼玩
     1 出考卷  一頁做完：挑 3 題（自己寫對過的字）、選一條考場規則、蓋自己的章
     2 考誰    大人按自己的稱呼就開始；旁邊一樣大的是頭目，考他也一樣好玩，故事照樣走
     3 寫      大人：隊長監考，會提醒規則，不說對錯。頭目：自己寫給你看，七個頭目七種歪字，錯 1～2 題（少一撇、寫成很像的字、忘記進位）
     4 改      紅筆畫勾、畫圈，孩子自己的字就是標準答案；漏掉的隊長說「再看一眼」。同一頁接著算分數（一題 30 分，寫名字送 10 分）、蓋評語
     5 教他    寫錯的（最多 2 題），不看答案寫一次給他看。全對的話換他考你一題：每次至少有一個字是自己想出來寫的
               一次就寫對記 ok（還沒到期的只算多練一次），看了答案才會記 fail（明天再考），都走 Paper.record
     6 成績    分數只留在考卷夾裡；首頁桌上只站一塊牌子「我考過媽媽了！」和孩子的章，兩天後收起來
   以後還有什麼：考過 1、2、3、5、8 次升職（實習老師 → 校長），每升一次多一個印章、講桌上多一樣東西；考場規則每考一次多一條。照次數，不看有沒有連續
   不洩漏：還埋在膠囊裡的字（Game.buried）、今天考卷要考的字，都不會拿出來挑
   存在 paperV1 的 par ＝ { n 考過幾次, last 上次出考卷是哪天, inv 還沒打開的戰帖 { d 哪天來的, b 哪個頭目, s 哪天先看到 }, wt 位子有人、從哪天開始等, q [還沒考完的], log [最近 6 次] }
     q 的一張 ＝ { d, u 上次動到是哪天, p 題目（Paper.freeze）, key[題][格] 孩子的筆跡, hard[題] 孩子也錯過, id[題] 是哪一張卡, rule 第幾條規則, b 頭目編號, st 'wait'|'write'|'mark'|'stamp'|'teach', who '媽媽' 或頭目編號,
                  w 寫到一半（sh.dump）, left 還有幾題沒寫, ink[題][格]・rt・pick 考生寫的, v[題] { v:'ok'|'bad'|'any', t 哪裡怪, h 小人哪裡怪 }, m[題] 孩子畫的 'v'|'o', sc 分數, stp 評語, tea [教好的題] }
     log 的一次 ＝ { d, who, sc, st 評語, id 考了哪 3 題（下次先出沒考過的）, ink[3 題的字], bad[3 題錯在哪], t [教了哪些字], say 他說的話, sn 首頁的牌子哪天開始站 }
   和漫畫接起來：考完放一筆 { d, who, say, ink, bad, id } 到 Story.guest，下一集請他客串（沒有漫畫也沒關係）
   Game.duel ＝ { open() 出考卷, data, pool, due, where(c) }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, S = Sheet, $ = G.$, $$ = G.$$, el = G.el, anim = G.anim, RED = '#dc2f2f', store = G.store, app = document.querySelector('#app'), sh = null, tick = 0, C = null;
  var N = 3, PT = 30, FREE = 10, KEEP = 6, OPEN = 3, ADULT = ['媽媽', '爸爸', '阿公', '阿嬤', '哥哥姊姊', '其他大人'];
  var D = store.par = store.par || { n: 0, last: 0, q: [], log: [] }; D.q = D.q || [];
  function save() { if (C) C.u = G.today; G.save(); }
  function wait(ms) { return F.wait(F.calm ? Math.min(ms, 120) : ms); }

  /* ---------- 會慢慢變多的東西 ---------- */
  var RULE = [ /* 考場規則：t 寫在考卷上，寫到第 at 題的時候隊長說 s；考頭目的話，頭目回 b */
    { t: '第 2 題要用左手寫', at: 1, s: '第 2 題！<br>換左手寫！', b: '左手？<br>我的左手在拿點心！' }, { t: '寫的時候不可以笑', at: 1, s: '你剛剛<br>是不是笑了？', b: '噗……<br>我、我沒有！' }, { t: '每寫完一題，要喊「報告老師」', at: 1, s: '有沒有喊<br>「報告老師」？', b: '報告！報告！<br>報告報告報告！' },
    { t: '第 3 題要閉一隻眼睛寫', at: 2, s: '閉一隻眼睛！<br>我有在看喔。', b: '閉一隻……<br>啊，全部都黑了！' }, { t: '寫的時候要嘟嘴', at: 1, s: '嘴巴有沒有<br>嘟起來？', b: '嘟——嘟——<br>嘴巴好痠喔！' }, { t: '講話只能用蚊子的聲音', at: 1, s: '（小小聲）<br>你講話太大聲了。', b: '嗡——嗡——<br>這樣可以嗎？' },
    { t: '第 2 題要站起來寫', at: 1, s: '第 2 題<br>站起來寫！', b: '我本來就站著！<br>是我比較矮！' }, { t: '每寫一題，要換一隻手', at: 1, s: '換手！', b: '我手太短，<br>換腳可以嗎？' }, { t: '寫完要學一種動物叫', at: 2, s: '最後一題了，<br>動物想好了嗎？', b: '喵——<br>不對，我是大王！' }, { t: '第 3 題要憋氣寫', at: 2, s: '吸——<br>憋住，寫！', b: '唔……唔……<br>噗哈！不行了！' }];
  var RANK = [{ n: 1, t: '實習老師' }, { n: 2, t: '小老師' }, { n: 3, t: '級任老師' }, { n: 5, t: '主任' }, { n: 8, t: '校長' }];
  var STAMP = [{ t: '再加油', c: '#d9622b', r: 0 }, { t: '寫得真好', c: '#dc2f2f', r: 0 }, { t: '下次不要緊張', c: '#2563c9', r: 0 }, { t: '有偷練喔', c: '#8a3fd1', r: 2 }, { t: '去喝口水', c: '#1b8ca8', r: 3 }, { t: '本校之光', c: '#c98a10', r: 4 }, { t: '校長請吃糖', c: '#d9468f', r: 5 }];
  var PROP = [ /* 升職以後，講桌上多一樣東西 */
    '<path d="M4 34h26v-20H4zM10 14q7 -12 14 0" fill="#ffd23e"/><path d="M11 24h12" />', '<path d="M4 20h20v7a9 9 0 0 1 -20 0zM24 22l8 -5" fill="#8fd4ff"/><circle cx="13" cy="26" r="3" fill="#fff"/>', '<path d="M17 14c-14 -8 -18 20 0 22c18 -2 14 -30 0 -22zM17 13q0 -7 6 -9" fill="#ff6b5e"/>', '<path d="M5 14h20v14q0 8 -10 8t-10 -8zM25 18q8 0 6 7t-7 5M11 9q-3 -3 0 -6M19 9q-3 -3 0 -6" fill="#eafabf"/>', '<path d="M8 4h18v10q0 10 -9 10t-9 -10zM8 7q-7 0 -5 6t6 4M26 7q7 0 5 6t-6 4M17 24v7M9 36h16v-5H9z" fill="#ffd23e"/>'];
  /* 七個頭目七種歪字：r 歪幾度、k 往旁邊斜多少、a 抖多大、f 抖多快、j 每一筆跑掉多少、s 多大、w 多粗、t 每一筆的尾巴往下流、c 顏色 */
  var HAND = [
    { r: -5, k: 0.12, a: 0.9, f: 3, j: 4.4, s: 0.9, w: 5, c: '#a24d10' }, /* 打嗝：一嗝，下一筆就跳開 */
    { r: 4, k: 0, a: 1.2, f: 2, j: 1.4, s: 0.88, w: 5.6, t: 11, c: '#2c7a52' }, /* 鼻涕：每一筆都往下流 */
    { r: 10, k: 0.36, a: 0.9, f: 3, j: 1.8, s: 0.86, w: 5, c: '#5b4a8c' }, /* 臭襪：斜一邊 */
    { r: 20, k: -0.06, a: 0.8, f: 2, j: 1.8, s: 0.8, w: 4.6, c: '#47607d' }, /* 賴床：快要躺平 */
    { r: -2, k: 0, a: 2.2, f: 12, j: 1, s: 0.96, w: 4, c: '#b3261e' }, /* 尖叫：抖抖抖 */
    { r: 4, k: 0.05, a: 0.9, f: 2, j: 2, s: 0.92, w: 8, c: '#6b3d1e' }, /* 貪吃：胖到快黏在一起 */
    { r: -9, k: -0.2, a: 1.9, f: 2, j: 1.5, s: 0.92, w: 4.6, c: '#1f6a80' }]; /* 迷路：走得彎來彎去 */
  function rank(n) { var k = 0; RANK.forEach(function (r, i) { if (n >= r.n) k = i + 1; }); return k; } /* 0＝還沒當過老師 */
  function title(n) { return RANK[Math.max(0, rank(n) - 1)].t; }
  function rules() { var m = Math.min(RULE.length, 3 + D.n); return D.n ? [m - 1, (D.n * 2) % (m - 1), (D.n * 2 + 1) % (m - 1)] : [0, 1, 2]; } /* 最新的一條一定在，另外兩條輪流 */
  function isBoss(w) { return typeof w === 'number'; }
  function who(w) { return isBoss(w) ? G.bossAt(w).n : w === '其他大人' ? '大人' : w; }
  function days() { var o = []; store.hist.forEach(function (h) { if (o.indexOf(h.d) < 0) o.push(h.d); }); return o; }
  function loser() { var l = days(); return l.length ? G.turn(l[l.length - 1]) : 0; } /* 上次被打跑的頭目：不服氣，回來下戰帖 */

  /* ---------- 小圖 ---------- */
  function seal(sz) { return '<i class="duSeal" style="--z:' + (sz || 64) + 'px">' + Pad.svg(G.crew.cap.ink, { width: 9, color: '#fff' }) + '</i>'; }
  function env(x) { return '<svg class="duE" viewBox="0 0 200 136" aria-hidden="true"><path d="M6 10H194V130H6Z" fill="#e8483a" stroke="#2a1b3d" stroke-width="7" stroke-linejoin="round"/><path d="M8 128L78 66M192 128L122 66" stroke="#b22a22" stroke-width="5"/><path d="M7 11L100 84L193 11Z" fill="#ff6b57" stroke="#2a1b3d" stroke-width="7" stroke-linejoin="round"/>' + (x || '') + '</svg>'; }
  function stampHTML(i) { var s = STAMP[i]; return '<span class="duStp" style="--c:' + s.c + '"><i>' + Pad.svg(G.crew.cap.ink, { width: 8, color: s.c }) + '</i><b>' + s.t + '</b></span>'; }
  function inks(l, num, col) { return l.map(function (k) { return num ? Pupil.svg(k, 'num', { color: col }) : Pad.svg(k, { width: 6, color: col }); }).join(''); } /* 孩子的筆跡：數字很寬，分開畫 */
  function face(b, mood) { return Mon.svg(G.bossAt(b), mood || 'idle'); }
  /* 考生的字也會長出手腳：寫對的揮手，寫錯的少一隻手、戴假鬍子 */
  function mini(ink, bad, i) { var b = ink && HW.bbox(Pad.unpack(ink)); return b ? '<span class="duMi">' + Crew.svg(ink, { lv: 1, dig: b[2] - b[0] > (b[3] - b[1]) * 1.4, col: ['#5b7fd6', '#4aa583', '#c9803a', '#a06cd5', '#5a6b7d'][i % 5], mood: bad ? 'worry' : 'happy', cls: bad ? '' : i % 2 ? 'wave' : 'cheer', hurt: bad || undefined, seed: i * 7 + 3 }) + '</span>' : ''; }

  /* ---------- 頭目的歪字 ---------- */
  function scrawl(ink, b, seed, num, big) {
    var h = HAND[b % 7], st = Pad.unpack(ink), s = (seed * 7919 + 13) >>> 0, bb, cx, cy, m = num ? 0.42 : big ? 1.35 : 1, a = (h.r * (num ? 0.35 : big ? 1.25 : 1) + (rnd() - 0.5) * 7) * Math.PI / 180, z = h.s * (0.92 + rnd() * 0.14), ox = (rnd() - 0.5) * 7, oy = (rnd() - 0.5) * 6; if (!st.length) return ink;
    function rnd() { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) % 10000 / 10000; } bb = HW.bbox(st); cx = (bb[0] + bb[2]) / 2; cy = (bb[1] + bb[3]) / 2; if (num) { ox = oy = 0; z = 0.94; }
    return Pad.pack(st.map(function (q) {
      var L = HW.len(q), n = Math.max(3, Math.min(26, Math.round(L / 4))), p = HW.resampleN(q, n), dx = (rnd() - 0.5) * 2 * h.j * m, dy = (rnd() - 0.5) * 2 * h.j * m, ph = rnd() * 6.3, amp = h.a * m * Math.min(1, L / 26);
      return p.map(function (o, i) {
        var u = i / (n - 1), t = p[Math.min(n - 1, i + 1)], e = p[Math.max(0, i - 1)], tx = t[0] - e[0], ty = t[1] - e[1], l = Math.sqrt(tx * tx + ty * ty) || 1, w = Math.sin(ph + u * 6.283 * h.f * Math.max(0.5, L / 60)) * amp, x = o[0] - ty / l * w + dx - cx, y = o[1] + tx / l * w + dy - cy;
        if (h.t && !num /* 0 流鼻涕會變成 6 */ && u > 0.72) y += Math.pow((u - 0.72) / 0.28, 2) * h.t * m * Math.min(1, L / 30); x += -h.k * y; return [Math.max(1, Math.min(99, cx + ox + (x * Math.cos(a) - y * Math.sin(a)) * z)), Math.max(1, Math.min(99, cy + oy + (x * Math.sin(a) + y * Math.cos(a)) * z))];
      });
    }), true);
  }
  /* 考生寫的字，畫出來的樣子：大人的照原樣，頭目的加上他的歪字（存的是還沒弄歪的，比較省） */
  function drawn(c) {
    if (!isBoss(c.who)) return { ink: c.ink, rt: c.rt, pick: c.pick, work: [] }; var at = RULE[c.rule].at;
    return { rt: c.rt, pick: c.pick, work: [], col: c.ink.map(function (a) { return a.map(function () { return HAND[c.who % 7].c; }); }), ink: c.ink.map(function (a, k) { return a.map(function (x, j) { return scrawl(x, c.who, c.d + k * 31 + j * 5, c.rt[k][j] > 1.5, k === at); }); }) };
  }

  /* ---------- 場地：黑板前面，隊長坐在講桌後面（b＝旁邊站著哪個頭目） ---------- */
  function room(cls, name, inner) { off(); G.clean(); G.go('home'); G.deep(); G.bar(name, true); app.innerHTML = '<div class="duR away ' + cls + '">' + inner + '</div>'; F.snd('page'); return app.firstChild; }
  function desk(mood, b) { var k = rank(D.n); return '<div class="duT"><span class="duCap">' + G.capSvg({ mood: mood || 'happy', cls: 'wave', hold: '' }) + '</span><span class="duTalk" aria-live="polite"></span>' + (b == null ? '' : '<span class="duFoe">' + face(b, 'smirk') + '</span>') + '<div class="duTb"><em>' + (k ? title(D.n) : '老師') + '</em><span>' + PROP.slice(0, k).map(function (x) { return '<svg viewBox="0 0 36 40"><g stroke="#2a1b3d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">' + x + '</g></svg>'; }).join('') + '</span></div></div>'; }
  function bub(t, foe) { var e = $('.duTalk', app); if (!e) return; e.classList.toggle('duRt', !!foe); e.innerHTML = t; anim(e, [{ transform: 'scale(.75)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 200 }); }
  function say(t, mood, cls) { var c = $('.duCap', app); bub(t); if (c && mood) { c.innerHTML = G.capSvg({ mood: mood, cls: cls || '', hold: '' }); anim(c.firstChild, [{ transform: 'none' }, { transform: 'translateY(-12px) scale(.94,1.08)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); } }
  function foe(t, mood) { var c = $('.duFoe', app); if (!c) return; bub(t, true); if (mood) Mon.mood(c, mood); anim(c.firstChild, [{ transform: 'none' }, { transform: 'translateY(-10px) scale(.94,1.08)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
  function tray(h) { var t = $('.duTray', app); if (!t) { t = el('<div class="duTray"></div>'); app.firstChild.appendChild(t); } t.innerHTML = h; anim(t, [{ transform: 'translateY(60px)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); return t; }
  function off() { clearInterval(tick); if (sh) { sh.off(); sh = null; } Teach.penOff(); $$('.duFly').forEach(function (x) { x.remove(); }); }

  function deep(id) { return !!(G.buried && id && G.buried(id)); }
  function held(c) { return (c.id || []).some(deep); } /* 考卷裡有字後來被埋進時光膠囊：等它長大再改，也不說是哪個字 */
  /* 還沒考完的考卷走到哪裡了。桌上、考卷夾、打開以後都用這一份，三個地方說法才會一樣 */
  function where(c) {
    var w = c.who == null ? '' : who(c.who), n; if (held(c)) return { t: w ? w + '的考卷' : '考卷出好了', s: '有個字還埋在土裡，等它長大', g: '等一下' }; if (c.st === 'write') { n = c.left == null ? N : c.left; return { t: w + '的考卷', s: n ? '還有 ' + n + ' 題沒寫' : '寫好了，還沒交', g: '請' + w + '寫完' }; }
    if (c.st === 'mark') { n = N - (c.m || []).filter(Boolean).length; return { t: w + '的考卷', s: n ? '還有 ' + n + ' 題沒改' : '改好了，還沒打分數', g: '拿紅筆改' }; } if (c.st === 'stamp') return { t: w + '的考卷', s: '改好了，還沒打分數', g: '打分數' };
    if (c.st === 'teach') { n = lessons(c).length - (c.tea || []).length; return { t: w + '的考卷', s: n > 0 ? '還有 ' + n + ' 題要教他' : '教完了', g: '去教他' }; } return { t: '考卷出好了', s: '還沒決定考誰', g: '選考誰' };
  }
  function resume(c) { C = c; if (c.st === 'write') write(); else if (c.st === 'mark' || c.st === 'stamp') mark(true); else if (c.st === 'teach') lesson(); else cover(); }

  /* =================================================================
     1. 出考卷：挑 3 題、選規則、蓋章，都在同一頁
     ================================================================= */
  function clean1(it) { /* 給考生寫的題目：算式、單位先印好，只要寫答案 */
    var o = Object.assign({}, it); delete o.expr; if (it.type === 'zi') { o.boxes = it.text.split('').filter(function (c) { return c === it.c; }).map(function (c) { return { k: 'han', want: c }; }); return o.boxes.length === 1 ? o : null; }
    if (it.type === 'gai' || it.type === 'tian' || it.type === 'lost') return o; if (it.type === 'fill') return it.boxes.length < 4 ? o : null;
    if (it.type === 'num') { var b = it.boxes.filter(function (x) { return !x.isUnit; }); if (b.length !== 1 || /<svg|<img|<table/.test(it.q) || P.plain(it.q).length > 56) return null; o.boxes = [Object.assign({}, b[0], { unit: b[0].unit || it.unit || '' })]; delete o.unit; o.word = false; return o; } return null;
  }
  function printed(it) { return P.plain(it.type === 'zi' ? it.text.split(it.c).join('') : it.type === 'gai' ? it.parts.filter(function (x, i) { return i !== it.bad; }).join('') : (it.q || '') + (it.type === 'tian' ? '' : (it.opts || []).join(''))); }
  function pool() { /* 自己寫對過的題目：今天的、最近考卷上的、隊員。快忘記的（今天要考的）和埋在土裡的不拿出來 */
    var out = [], seen = {}, st = G.st || SRS.load(), shown = '', asked = '', used = [].concat.apply([], D.log.map(function (o) { return o.id || []; }).concat(D.q.map(function (c) { return c.id || []; })));
    function add(it, ink, hard, d) {
      it = it && ink && ink[0] && clean1(it); if (!it || seen[it.ans]) return; var r = st.cards[it.id], w = printed(it), h = it.boxes.filter(function (b) { return b.k === 'han'; }).map(function (b) { return b.want; }).join('');
      if (r && r.due <= G.today && d < G.today || G.buried && (G.buried(it.id) || G.buried(h + w + (it.opts || []).join('') + (it.parts || []).join('')))) return;
      if (h.split('').some(function (c) { return shown.indexOf(c) >= 0 || asked.indexOf(c) >= 0; }) || asked.split('').some(function (c) { return w.indexOf(c) >= 0; })) return; /* 要考的字不能印在別題上 */
      seen[it.ans] = 1; shown += w; asked += h; out.push({ it: it, ink: ink.slice(0, it.boxes.length), hard: hard || r && r.ng ? 1 : 0, d: d, old: used.indexOf(it.id) >= 0 ? 1 : 0 });
    }
    Folder.list().slice(-5).reverse().forEach(function (h) {
      var d = Folder.doc(h), n = 0; if (!d) return; P.thaw(d.p).items.forEach(function (it, i) { var r = d.res[i], fx = d.fix[i], ok = r.v === 'ok', ink = (d.ink[i] || []).slice(); if (!ok && !fx || h.d < G.today && n > 3) return; if (fx && fx.k) Object.keys(fx.k).forEach(function (k) { ink[k] = fx.k[k]; }); n++; add(it, ink, !ok, h.d); });
    });
    G.team().filter(function (o) { return o.kd === 'han' && (o.ch || '').length === 1 && !G.napping(o); }).sort(function (a, b) { return b.last - a.last || a.lv - b.lv; }).slice(0, 14).forEach(function (o) { var c = G.bankCard(o.id); if (c && c.type === 'write' && out.length < 12) add(P.item(c, 'zi'), [o.ink], false, o.last); });
    return out.sort(function (a, b) { return a.old - b.old || b.hard - a.hard || b.d - a.d; }).slice(0, 8); /* 沒考過大人的、自己也錯過的排前面：最值得再寫一次 */
  }
  function due() { /* 今天可以收到戰帖嗎 */
    if (D.inv || !G.crew.cap || D.q.length >= OPEN) return false; var l = days(), at = D.last || 0;
    return (at ? G.today - at >= 4 && l.filter(function (d) { return d > at; }).length >= 2 : l.length >= 3) && pool().length >= N;
  }
  function name(it) { var t = P.plain(it.q || '').replace(/&nbsp;|\s/g, ''); return it.type === 'num' ? t.slice(0, 9) + (t.length > 9 ? '…' : '') : it.type === 'zi' ? it.text : it.type === 'gai' ? '改錯字' : it.type === 'fill' ? '填空' : it.type === 'lost' ? '同一個字' : '選字'; }
  function pick() {
    C = null; var l = pool(), on = [], rl = rules(), rule = rl[0], b = D.inv ? D.inv.b : null, done = false; if (l.length < N) return Folder.page();
    var r = room('duP', '換我出考卷', desk('happy', b) + '<div class="duPk">' + l.map(function (x, i) { var num = x.it.type === 'num'; return '<button type="button" class="duTl" data-i="' + i + '" aria-label="' + x.it.ans + '"><i>' + inks(x.ink, num, '#23262f') + '</i><small>' + name(x.it) + '</small>' + (x.hard ? '<em>我也錯過</em>' : '') + '</button>'; }).join('') + '</div>'
      + '<div class="duSh"><h2>給大人的考卷</h2><div class="duSl">' + [1, 2, 3].map(function () { return '<span></span>'; }).join('') + '</div><div class="duLw"><b>考場規則</b>' + rl.map(function (x, k) { return '<button type="button" data-r="' + x + '">' + (D.n && !k && D.n + 3 <= RULE.length ? '<em>新</em>' : '') + RULE[x].t + '</button>'; }).join('') + '</div></div>');
    var sl = $$('.duSl span', r), hs = $('.duSh', r), t = tray('<button type="button" class="duHit" id="duGo">' + seal(54) + '<b></b></button>'), go = $('#duGo', t);
    function paint(k) {
      sl.forEach(function (s, i) { var x = l[on[i]]; s.classList.toggle('on', !!x); s.innerHTML = '<small>' + (i + 1) + '</small>' + (x ? inks(x.ink, x.it.type === 'num', '#23262f') : ''); }); $$('.duTl', r).forEach(function (x, i) { x.classList.toggle('on', on.indexOf(i) >= 0); });
      $$('.duLw button', r).forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-r') === rule); }); go.classList.toggle('ready', on.length === N); $('b', go).textContent = on.length < N ? '還要挑 ' + (N - on.length) + ' 題' : '蓋章，寄出去！'; if (k >= 0) F.bump(sl[k], 1.14);
    }
    paint(); if (b != null) foe('你敢考<b>大人</b>嗎？'); else say('挑 3 題你會的，<br><b>看他會不會！</b>', 'happy', 'cheer');
    $$('.duTl', r).forEach(function (x, i) { x.onclick = function () { /* 點多快都收得到：先放進去，飛過去的動畫另外演 */
      if (done) return; var k = on.indexOf(i); if (k >= 0) { on.splice(k, 1); F.snd('peel'); paint(); return; } if (on.length >= N) { F.snd('huh'); F.shake($('.duSl', r), 5); say('已經 3 題了，<br>點一下可以拿掉。', 'wow'); return; }
      on.push(i); k = on.length - 1; F.snd('pop'); F.fly(el('<div class="duFly">' + $('i', x).innerHTML + '</div>'), x, sl[k], { ms: 220, arc: 40, scale: 0.8 }); paint(k); if (on.length === 1) say(b != null ? '不要怕，<br>再挑 2 題！' : '這題好！<br>再挑 2 題。', 'happy'); else if (on.length === N) say('選一條規則，<br><b>蓋上你的章！</b>', 'wow', 'cheer');
    }; });
    $$('.duLw button', r).forEach(function (x) { x.onclick = function () { if (done) return; rule = +x.getAttribute('data-r'); F.snd('circle'); paint(); F.bump(x, 1.05); }; });
    go.onclick = async function () { /* 蓋章 → 摺起來 → 裝進信封 */
      if (done) return; if (on.length < N) { F.snd('huh'); F.shake($('.duPk', r), 4); say('還要挑 <b>' + (N - on.length) + ' 題</b>。', 'wow'); return; } done = true; make(on.map(function (i) { return l[i]; }), rule, b == null ? loser() : b); t.classList.add('bye');
      var s = el('<i class="duPut">' + seal(96) + '</i>'); hs.appendChild(s); F.snd('swish'); await anim(s, [{ transform: 'translateY(160px) scale(1.8)', opacity: 0.4 }, { transform: 'translateY(-30px) scale(1.5)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 300, easing: 'ease-in' }); F.snd('stamp'); F.snd('big'); F.shake(hs, 8); var a = F.at(s); F.burst(a[0], a[1], { n: 14, colors: ['#e8483a', '#ffd23e', '#fff'], spread: 120 }); await wait(380); if (!r.isConnected) return;
      F.snd('page'); await anim(hs, [{ transform: 'none' }, { transform: 'scale(.6,.1)', opacity: 0.2 }], { duration: 200, fill: 'forwards' }); if (r.isConnected) cover();
    };
  }
  var HEAD = { zi: ['看注音寫國字', '寫在格子裡'], gai: ['改錯字', '圈出錯字，再寫對的字'], tian: ['選字填寫', '選對的字寫進格子'], fill: ['填空題', '把答案寫在格子裡'], num: ['算算看', '算出答案'] };
  function make(l, rule, b) {
    var secs = []; ['zi', 'gai', 'tian', 'fill', 'num'].forEach(function (t) { var x = l.filter(function (y) { return y.it.type === t; }); if (x.length) secs.push({ type: t, pts: PT, items: x.map(function (y) { y.it.pts = PT; return y.it; }), src: x }); }); var all = [].concat.apply([], secs.map(function (s) { return s.src; }));
    C = { d: G.today, p: P.freeze({ s: 'cn', secs: secs }), key: all.map(function (x) { return x.ink; }), hard: all.map(function (x) { return x.hard; }), id: all.map(function (x) { return x.it.id; }), rule: rule, b: b, st: 'wait' }; D.q.push(C); D.last = G.today; delete D.inv; save();
  }
  function lay(host, p, o) { var s = Sheet.make(host, p, o); if ($('.sec.v', s.el) && $('.sec.h', s.el)) s.el.classList.add('duCol'); return s; } /* 直的題目放右邊、橫的放左邊，3 題一眼看完 */
  function paper() { var p = P.thaw(C.p); p.secs.forEach(function (s) { s.head = HEAD[s.type]; }); P.loadStd(P.charsOf(p)); return p; }

  /* =================================================================
     2. 考誰：大人和頭目一樣大
     ================================================================= */
  function cover() {
    var b = C.b, r = room('duC', '考誰呢？', '<div class="duCv">' + env() + seal(44) + '<div><h2>給大人的考卷</h2><p>考場規則：<b>' + RULE[C.rule].t + '</b></p></div></div><div class="duTwo"><div class="duWho"><h3>考大人<small>把平板拿給他，請他自己按</small></h3><div>' + ADULT.map(function (x) { return '<button type="button" data-w="' + x + '">我是' + who(x) + '</button>'; }).join('') + '</div></div><button type="button" class="duBo" data-next><h3>考頭目<small>他躲在信封後面偷看</small></h3><i>' + face(b, 'smirk') + '</i><span>我閉著眼睛<br>都會寫！</span><b>考' + G.bossAt(b).n + '</b></button></div><button type="button" class="duLt">先放著，晚一點再考</button>');
    anim($('.duCv', r), [{ transform: 'translateY(-60px) rotate(-4deg)', opacity: 0 }, { transform: 'translateY(6px) rotate(1deg)', opacity: 1 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    $$('[data-w]', r).forEach(function (x) { x.onclick = function () { C.who = x.getAttribute('data-w'); C.st = 'write'; save(); write(); }; }); $('.duBo', r).onclick = function () { C.who = b; save(); F.snd('boing'); ghost(); }; $('.duLt', r).onclick = function () { F.snd('page'); G.home(); };
  }

  /* =================================================================
     3. 大人寫，隊長監考
     ================================================================= */
  function sub() { return '考生：' + who(C.who) + (isBoss(C.who) ? '（他說他也是大人）' : '（名字會寫，先送 ' + FREE + ' 分）') + '<br>考場規則：' + RULE[C.rule].t; }
  function write() {
    var c = C, w = who(c.who), again = !!c.w, r = room('duW', w + '的考卷', desk('fierce') + '<div class="duHo"></div>'), at = Date.now(), n = 0, asks = 0, said = false, idle = 0, seen = {}, R = RULE[c.rule], LN = ['坐好，<br>背挺直。', '慢慢寫，<br>不要緊張。', '腳不要抖。', '寫好了<br>要檢查喔。', '旁邊的人<br>不可以幫忙！'];
    sh = lay($('.duHo', r), paper(), { title: '大人小考', sub: sub(), idle: 900, onWrite: function (q) { at = Date.now(); if (!said && !seen[q.i] && Object.keys(seen).length === R.at) { said = true; say(R.s, 'wow'); } else if (!n) say('眼睛不要<br>亂看喔！', 'fierce'); n++; seen[q.i] = 1; }, onIdle: function () { at = Date.now(); if (sh && !sh.blank().length && said) say(LN[D.n % 5], 'happy'); }, onChange: function () { c.w = sh.dump(); c.left = sh.blank().length; save(); left(); } });
    if (again) sh.restore(c.w); say(again ? w + '，請回座位。<br><b>' + where(c).s + '</b>' : '考試開始！<br>不可以看課本。', 'fierce'); F.snd('knock');
    tray('<button type="button" class="btn" id="duAsk">舉手問老師</button><span id="duLf"></span><button type="button" class="btn big" id="duOk">交卷</button>');
    function left() { var k = sh ? sh.blank().length : 0, e = $('#duLf'); if (e) { e.textContent = k ? '還有 ' + k + ' 題' : '寫完了！'; $('#duOk').classList.toggle('ready', !k); } } left();
    $('#duAsk').onclick = function () { /* 舉手：第一次不行，第二次老師心軟 */
      asks++; F.snd('huh'); at = Date.now(); if (asks === 1) return say('考試的時候<br>不能問！', 'fierce'); var q = sh.blank()[0], b = q && q.it.boxes[0]; if (!q) return say('都寫完了，<br>還問！', 'fierce'); var std = b.k === 'han' && P.STD[b.want]; say(std ? '好啦……第 ' + (q.i + 1) + ' 題<br><b>有 ' + std.medians.length + ' 畫</b>。' : '好啦……第 ' + (q.i + 1) + ' 題<br>' + (b.k === 'num' ? '<b>要排直式</b>。' : '再念一次題目。'), 'happy');
    };
    tick = setInterval(function () { if (!r.isConnected || $('.pnBg')) return; if (Date.now() - at > 11000 && idle < 3) { at = Date.now(); say(['忘記了嗎？<br>我也忘過。', '想不起來<br>可以先跳過。', '老師在旁邊<br>偷笑。'][idle++], 'happy'); } }, 1500);
    var sure = false; $('#duOk').onclick = function () {
      if (sh.blank().length && !sure) { sure = true; say('還有空白，<br>真的要交？', 'wow'); F.snd('huh'); return; } clearInterval(tick);
      c.ink = sh.q.map(function (q) { return q.pads.map(function (p) { return p.save(); }); }); c.rt = sh.q.map(function (q) { return q.pads.map(function (p) { return +(p.w / p.h).toFixed(2); }); }); c.pick = sh.q.map(function (q) { return q.pick; }); c.v = sh.q.map(verdict); c.st = 'mark'; delete c.w; delete c.left; save(); F.snd('page'); over();
    };
  }
  function verdict(q) { var v = see(q), k = q.res.boxes.findIndex(function (x) { return x.v !== 'ok'; }); if (k > 0) v.at = k; return v; } /* at＝寫錯的是第幾格 */
  function see(q) { /* 系統先看好，不說出來；看不清楚的（any）讓孩子決定 */
    var r = sh.judge(q), b = r.boxes.filter(function (x) { return x.v !== 'ok'; })[0], num = q.it.type === 'num'; if (r.v === 'ok') return { v: 'ok' }; if (r.v === 'blank') return { v: 'bad', t: '這題空白', h: 'few' }; if (r.ring) return { v: 'bad', t: '圈錯字了', h: 'other' };
    if (r.v === 'unsure' && !(b && b.poor)) return { v: 'any' }; if (num) return { v: 'bad', t: '再算一次看看', h: 'calc' }; if (r.v === 'almost') return b.miss && b.miss.length ? { v: 'bad', t: '少了一點', h: 'few' } : { v: 'bad', t: '好像多了一筆', h: 'many' };
    return { v: 'bad', t: b && b.as ? '好像是別的字' : '跟你的字比比看', h: 'other', as: b && b.as };
  }
  function over() { /* 大人剛交卷：把平板還給孩子。只有這時候才有這一頁，中途回來會直接接著改 */
    var r = room('duV', '考完了', '<div class="duCv">' + desk('happy') + '<h2>時間到！手離開桌子！</h2><p class="duRed">把平板還給老師</p><button type="button" class="btn big" data-next>我是老師，我來改</button></div>'); say('考卷收回來了！', 'happy', 'cheer'); F.snd('win'); $('[data-next]', r).onclick = function () { mark(); };
  }

  /* 考頭目：他一題一題寫給你看，故意錯 1～2 題 */
  function cheat(p) { /* 先決定哪一題會錯、錯成什麼（一開始就存好，中途離開也不會變） */
    var c = C, sd = c.d + c.who + D.n, want = 1 + (sd % 3 === 0 ? 1 : 0), ord = [0, 1, 2].map(function (i) { return (i + sd) % N; }).sort(function (a, b) { return (c.hard[b] || 0) - (c.hard[a] || 0); }), n = 0; c.ink = []; c.rt = []; c.v = []; c.pick = [];
    p.items.forEach(function (it, k) { c.v[k] = { v: 'ok' }; c.pick[k] = it.type === 'gai' ? it.bad : null; c.ink[k] = it.boxes.map(function (b) { return b.k === 'num' ? squeeze(Pupil.numInk(b.want), 2.4) : Pupil.hanInk(b.want, -1).ink; }); c.rt[k] = it.boxes.map(function (b) { return b.k === 'num' ? 2.4 : 1; }); });
    ord.forEach(function (k, z) { /* 孩子自己也錯過的那一題，頭目最容易錯：看得出來就是真的會了 */
      if (n >= want) return; var it = p.items[k], j, x, s; if (it.type === 'num') { s = Pupil.slip(P.plain(it.q).replace(/&nbsp;|\s/g, '')); if (!s) return; c.ink[k][0] = squeeze(Pupil.numInk(String(s.v)), 2.4); c.v[k] = { v: 'bad', t: '再算一次看看', h: 'calc' }; n++; return; }
      if (it.type === 'gai' && it.wrong) { x = Pupil.hanInk(it.wrong, -1); if (Pad.unpack(x.ink).length) { c.ink[k][0] = x.ink; c.v[k] = { v: 'bad', t: '他把錯字又抄一次', h: 'other', as: it.wrong }; n++; return; } }
      if (it.type === 'tian') { s = (it.opts || []).filter(function (o) { return o !== it.ans && HW.has(o); })[0]; if (s) { c.ink[k][0] = Pupil.hanInk(s, -1).ink; c.v[k] = { v: 'bad', t: '好像是別的字', h: 'other', as: s }; n++; return; } }
      for (j = 0; j < it.boxes.length; j++) { x = Pupil.badHan(it.boxes[j].want, (sd + z) % 2 ? 'twin' : 'miss', sd); if (!x || !Pad.unpack(x.ink).length) continue; c.ink[k][j] = x.ink; c.v[k] = x.bad.how === 'twin' ? { v: 'bad', t: '好像是別的字', h: 'other', as: x.bad.as } : x.bad.how === 'more' ? { v: 'bad', t: '好像多了一筆', h: 'many' } : { v: 'bad', t: '好像少了一筆', h: 'few' }; c.v[k].at = j; n++; return; }
    });
  }
  async function ghost() {
    var c = C, w = c.who, p = paper(), R = RULE[c.rule], r = room('duG', who(w) + '的考卷', desk('fierce', w) + '<div class="duHo duBs" style="--iw:' + HAND[w % 7].w + '"></div>'), fast = false, i, d, tg = $('.duFoe', r); r.addEventListener('pointerdown', function () { fast = true; });
    function nap(ms) { return new Promise(function (ok) { var t0 = Date.now(); (function f() { if (Date.now() - t0 >= (fast || F.calm ? Math.min(ms, 220) : ms)) ok(); else setTimeout(f, 40); })(); }); }
    foe('這麼簡單？<br>看我的！'); F.snd('boing'); await Promise.race([P.loadStd(P.charsOf(p)), wait(1500)]); if (!r.isConnected) return; cheat(p); c.st = 'mark'; save(); d = drawn(c);
    sh = lay($('.duHo', r), p, { title: '大人小考', sub: sub(), still: { ink: [], rt: [], work: [] } }); await nap(650);
    for (i = 0; i < p.items.length; i++) { /* 一筆一筆寫出來 */
      if (!r.isConnected) return; if (i === R.at) { say(R.s, 'fierce'); F.snd('knock'); await nap(1050); if (!r.isConnected) return; foe(R.b, 'scared'); F.snd('boing'); await nap(900); if (!r.isConnected) return; }
      var q = sh.q[i], bad = c.v[i].v === 'bad'; Mon.mood(tg, 'chew'); if (q.el.getBoundingClientRect().bottom > innerHeight - 90) q.el.scrollIntoView({ block: 'center' }); if (c.pick[i] !== null) { q.pick = c.pick[i]; sh.ring(q); }
      $$('.box[data-b]', q.el).forEach(function (bx, j) { Sheet.print(bx, d.ink[i][j], d.rt[i][j], HAND[w % 7].c); var ps = $$('.was path', bx); if (!F.calm) ps.forEach(function (z, y) { z.setAttribute('pathLength', 1); z.style.strokeDasharray = 1; z.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 90, delay: y * (fast ? 14 : 40), fill: 'backwards' }); }); });
      F.snd('pencil'); if (i !== R.at) foe(bad ? Pupil.say(w, 'hide') : ['隨便寫寫！', '寫字好累……', '最後一題！'][i], 'chew'); await nap(bad ? 900 : 620); F.snd('pencil');
    }
    if (!r.isConnected) return; foe('寫好了！<br><b>一百分對不對？</b>', 'smug'); F.snd('knock'); tray('<button type="button" class="btn big" data-next>拿紅筆，我來改</button>'); $('.duTray [data-next]', r).onclick = function () { mark(); };
  }
  function squeeze(ink, rt) { var st = Pad.unpack(ink), b = HW.bbox(st), W = 100, H = 100 / rt, k = Math.min(W * 0.8 / Math.max(1, b[2] - b[0]), H * 0.72 / Math.max(1, b[3] - b[1])), x = (W - (b[2] - b[0]) * k) / 2, y = (H - (b[3] - b[1]) * k) / 2; return Pad.pack(st.map(function (s) { return s.map(function (p) { return [(p[0] - b[0]) * k + x, (p[1] - b[1]) * k + y]; }); }), true); }

  /* =================================================================
     4. 孩子拿紅筆改 → 分數 → 評語（同一頁）
     ================================================================= */
  function mark(back) { /* back＝離開過再回來：先說清楚是誰的考卷、還剩幾題 */
    var c = C, bs = isBoss(c.who), w = who(c.who), r = room('duM', '改' + w + '的考卷', desk('happy', bs ? c.who : null) + '<div class="duHo' + (bs ? ' duBs" style="--iw:' + HAND[c.who % 7].w : '') + '"></div>'), m = [], round = 0, lock = false, p = paper(), miss = 0, roll = 0; p.items.forEach(function (it) { it.calc = false; });
    sh = lay($('.duHo', r), p, { title: '大人小考', sub: sub(), still: drawn(c) }); say(back ? w + '的考卷，<br><b>' + where(c).s + '</b>。' : '對的畫勾，<br>錯的畫圈！', 'happy', 'cheer');
    sh.q.forEach(function (q, i) {
      var key = el('<span class="duKey"><small>老師的字</small>' + inks(c.key[i], q.it.type === 'num', '#2563c9') + '</span>'), row = $('.ansRow,.fixRow', q.el); (row || q.el).appendChild(key); if (!c.ink[i].some(Boolean)) $('.box[data-b="0"]', q.el).insertAdjacentHTML('beforeend', '<i class="duNo">空白</i>');
      var ov = el('<span class="duOv" role="button" aria-label="第 ' + (i + 1) + ' 題，畫勾或畫圈"><svg><g></g></svg></span>'), st = [], cur = null, path = null, t = 0; q.el.appendChild(ov); q.el.classList.add('duQ');
      function at(e) { var b = ov.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
      ov.addEventListener('pointerdown', function (e) { if (lock || cur || (e.button || 0) > 0) return; e.preventDefault(); clearTimeout(t); clearTimeout(roll); try { ov.setPointerCapture(e.pointerId); } catch (x) {} cur = [at(e)]; path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); $('g', ov).appendChild(path); path.setAttribute('d', Pad.path(cur)); Teach.penAt(e.clientX, e.clientY); });
      ov.addEventListener('pointermove', function (e) { if (!cur) return; cur.push(at(e)); path.setAttribute('d', Pad.path(cur)); Teach.penAt(e.clientX, e.clientY); });
      function up() { if (!cur) return; st.push(cur); cur = null; Teach.penOff(); F.snd('write'); var k = Teach.read(st), ms = Teach.mess(st); t = setTimeout(function () { $('g', ov).innerHTML = ''; st = []; if (ms) { F.snd('huh'); say('看不懂你畫的。<br>打一個勾，或圈一圈！', 'wow'); return; } /* 亂塗不算改 */ put(i, k.dot ? m[i] === 'o' ? 'v' : 'o' : k.k === 'tick' ? 'v' : 'o'); }, k.sure || k.dot ? 90 : 420); } ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
    });
    function put(i, k, sys, quiet) { /* 紅筆記號 */
      var q = sh.q[i], b = $('.box[data-b="0"]', q.el), dn = $('#duDn'); if (!q.el.isConnected) return; $$('.duMk', q.el).forEach(function (x) { x.remove(); }); m[i] = k; q.el.classList.remove('duLook'); b.insertAdjacentHTML('beforeend', '<span class="duMk">' + S.pen(k === 'v' ? 'tick' : 'circle', { style: k === 'v' ? 'left:14%;top:4%;width:92%;height:88%' : 'left:-10%;top:-10%;width:120%;height:120%' }) + '</span>'); if (!quiet) F.snd(k === 'v' ? 'tick' : 'circle'); c.m = m; if (sys) return; save(); var n = m.filter(Boolean).length, nx = sh.q.filter(function (x) { return !m[x.i]; })[0];
      clearTimeout(roll); if (nx && nx.i > i) roll = setTimeout(function () { if (!nx.el.isConnected || lock) return; var rc = nx.el.getBoundingClientRect(); if (rc.bottom > innerHeight - 100) window.scrollBy({ top: rc.bottom - innerHeight + 130, behavior: F.calm ? 'auto' : 'smooth' }); }, 700); if (dn) dn.classList.toggle('ready', n === sh.q.length); if (n === 1 && !round) say(k === 'v' ? '有老師的<br>架式喔！' : '抓到了？', 'happy');
    }
    if (c.m) c.m.slice().forEach(function (k, i) { if (k) put(i, k, true, true); }); /* 改到一半離開：記號還在 */
    if (c.st === 'stamp') { lock = true; score(); return; }
    tray('<span class="duTip"><i>' + S.pen('tick', { style: '' }) + '</i>對<i>' + S.pen('circle', { style: '' }) + '</i>錯<small>直接畫在題目上</small></span><button type="button" class="btn big" id="duDn">改好了</button>'); $('#duDn').onclick = check; $('#duDn').classList.toggle('ready', m.filter(Boolean).length === N);
    function wrongs() { return c.v.map(function (v, i) { return v.v === 'any' || v.v === 'ok' && m[i] === 'v' || v.v === 'bad' && m[i] === 'o' ? -1 : i; }).filter(function (i) { return i >= 0; }); }
    async function check() {
      if (lock) return; var no = sh.q.filter(function (q) { return !m[q.i]; }), x, i; if (no.length) { F.snd('huh'); say('第 ' + no.map(function (q) { return q.i + 1; }).join('、') + ' 題<br>還沒改喔。', 'wow'); no[0].el.scrollIntoView({ block: 'center', behavior: F.calm ? 'auto' : 'smooth' }); no.forEach(function (q) { F.shake(q.el, 4); }); return; }
      x = wrongs(); if (x.length && !round++) { miss = x.length; i = x[0]; F.snd('huh'); x.forEach(function (k) { sh.q[k].el.classList.add('duLook'); }); sh.q[i].el.scrollIntoView({ block: 'center', behavior: F.calm ? 'auto' : 'smooth' }); say(x.length > 1 ? '第 ' + x.map(function (k) { return k + 1; }).join('、') + ' 題<br>再看一眼？' : '第 ' + (i + 1) + ' 題再看一眼？<br><b>' + (c.v[i].v === 'ok' ? '好像寫對了喔。' : c.v[i].t + '。') + '</b>', 'wow'); return; }
      lock = true; $('#duDn').disabled = true; for (i = 0; i < x.length; i++) { sh.q[x[i]].el.scrollIntoView({ block: 'center' }); say('第 ' + (x[i] + 1) + ' 題我來：<br><b>' + (c.v[x[i]].v === 'ok' ? '這題他寫對了。' : c.v[x[i]].t + '。') + '</b>', 'happy'); put(x[i], c.v[x[i]].v === 'ok' ? 'v' : 'o', true); await wait(1200); if (!r.isConnected) return; }
      c.m = m.slice(); c.v.forEach(function (v, k) { if (v.v === 'any') { v.v = m[k] === 'v' ? 'ok' : 'bad'; v.t = '老師說不行'; v.h = 'knot'; } }); c.st = 'stamp'; save();
      if (!x.length) { F.snd('up'); var a = F.at($('.duCap', r)); F.burst(a[0], a[1], { n: 18, spread: 150 }); if (bs && c.v.some(function (v) { return v.v === 'bad'; })) foe('啊！<br><b>被你抓到了！</b>', 'scared'); else say(miss ? '找到了！<br><b>老師好厲害！</b>' : '全部改對！<br><b>老師好厲害！</b>', 'happy', 'cheer'); await wait(900); if (!r.isConnected) return; } score();
    }
    /* 分數：一題 30 分、名字送 10 分，自己加。寫對了，評語章就亮起來，都在同一條 */
    function score() {
      var ok = c.v.filter(function (v) { return v.v === 'ok'; }).length, want = ok * PT + FREE, bad = 0, k0 = rank(D.n), l = STAMP.map(function (s, i) { return i; }).filter(function (i) { return STAMP[i].r <= k0; }).slice(-5), end = c.sc != null; window.scrollTo({ top: 0, behavior: F.calm ? 'auto' : 'smooth' });
      var t = tray('<div class="duSc"><span class="duTip">幾分？<small>一題 ' + PT + ' 分，名字 ' + FREE + ' 分</small></span><div class="box num duSb"></div></div><div class="duSts' + (l.length > 3 ? ' many' : '') + '">' + l.map(function (i) { return '<button type="button" data-s="' + i + '" aria-label="' + STAMP[i].t + '" disabled>' + (STAMP[i].r && STAMP[i].r === k0 ? '<em>新</em>' : '') + stampHTML(i) + '</button>'; }).join('') + '</div>'), bx = $('.duSb', t), put1 = false; if (c.sc != null) { sh.setScore(c.sc); return lit(); }
      say(ok + ' 題打勾，<br><b>他考幾分？</b>', 'happy'); var pd = Pad.make(bx, { ink: RED, want: String(want), k: 'num', lw: 6, idle: 850, label: '寫分數的格子', onStroke: function () { F.snd('write'); }, onIdle: function () {
        if (end) return; var v = pd.check(String(want)); if (v.v === 'ok') return good(pd.save(true), pd.w / pd.h); bad++; if (bad > 2) return good(''); F.snd('huh'); F.shake(bx, 5); say(ok + ' 個 ' + PT + ' 分，<br>再加名字 ' + FREE + ' 分……', 'wow'); setTimeout(function () { if (!end) pd.clear(); }, 700); } });
      async function good(ink, rt) { if (end) return; end = true; pd.lock(true); var s = $('.score', sh.el); if (ink) { F.fly(el('<div class="duFly" style="width:120px">' + Pad.svg(ink, { color: RED, width: 6 }) + '</div>'), bx, s, { ms: 340, arc: 60, scale: 0.7 }); await wait(330); if (!r.isConnected) return; s.innerHTML = Pad.svg(ink, { color: RED, width: 4, box: [100, 100 / rt], cls: 'duSi' }); } else await wait(sh.setScore(want)); F.snd('stamp'); F.bump(s, 1.3); c.sc = want; save(); lit(); }
      function lit() { $('.duSc', t).classList.add('ok'); $$('[data-s]', t).forEach(function (b, i) { b.disabled = false; anim(b, [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 260, delay: i * 60 }); }); say((c.sc === 100 ? '一百分！<br>' : c.sc >= 70 ? '差一點點！<br>' : '他也會忘字！<br>') + '<b>蓋一個評語給他。</b>', 'happy', 'cheer'); }
      $$('[data-s]', t).forEach(function (b) { b.onclick = async function () { if (put1) return; put1 = true; c.stp = +b.getAttribute('data-s'); c.st = 'teach'; save(); t.classList.add('bye'); var e = el('<div class="duOn">' + stampHTML(c.stp) + '</div>'); sh.el.appendChild(e); F.snd('swish'); await anim(e, [{ transform: 'rotate(-12deg) scale(3)', opacity: 0 }, { transform: 'rotate(-12deg) scale(.92)', opacity: 1 }, { transform: 'rotate(-12deg)' }], { duration: 240, easing: 'ease-in' }); F.snd('stamp'); F.snd('big'); F.shake(sh.el, 7); await wait(750); if (window.Maker && r.isConnected) await Maker.beat(c); /* 「考倒了！」的大場面（maker.js），演完再進「教他」 */ if (r.isConnected) lesson(); }; });
    }
  }

  /* =================================================================
     5. 教他：不看答案寫一次給他看（這一次算你複習過）。全對的話，換他考你一題
     ================================================================= */
  function lessons(c) { var l = c.v.map(function (v, i) { return i; }).filter(function (i) { return c.v[i].v === 'bad'; }).slice(0, 2); return l.length ? l : [Math.max(0, c.hard.indexOf(1))]; }
  async function lesson() {
    var c = C, p = paper(), l = lessons(c), swap = c.v.every(function (v) { return v.v !== 'bad'; }), r = room('duV', who(c.who) + '的考卷', '<div class="duCv">' + desk('happy', isBoss(c.who) ? c.who : null) + '<h2>' + (swap ? '全對！換他考你' : '教' + who(c.who) + '寫字') + '</h2><p>' + (swap ? '一題就好，不看答案寫寫看' : '不看答案，寫一次給他看') + '</p><button type="button" class="btn big" id="duTe">開始教</button></div>'), i; c.tea = c.tea || [];
    if (swap) $('#duTe').textContent = '來吧！'; $('#duTe').onclick = run; run();
    async function run() { for (i = 0; i < l.length; i++) { if (c.tea.indexOf(l[i]) >= 0) continue; if (await teach1(p.items[l[i]], l[i], i, l.length, swap) !== 'ok') return; if (!r.isConnected || C !== c) return; } finish(); }
  }
  function teach1(it, i, nth, all, swap) {
    return new Promise(function (over) {
      var c = C, bn = c.v[i].at || 0, bx = it.boxes[bn], tries = 0, end = false, seen = false, w = c.who, bad = c.v[i], boss = isBoss(w), out = '', f1 = boss ? '<span class="duBig">' + face(w, swap ? 'smug' : 'scared') + '</span>' : '<span class="duMiB">' + (c.ink[i][bn] ? mini(c.ink[i][bn], bad.h, i) : '<b>？</b>') + '</span>';
      var pn = Sheet.panel({ cls: 'duL', close: true, onClose: function () { over(out || 'stop'); }, html: '<div class="duTo">' + f1 + '<span class="duTalk"></span></div><h3>' + (all > 1 ? '第 ' + (nth + 1) + ' 題　' : '') + (swap ? '你會寫嗎？' : '寫一次給他看') + '</h3><div class="duLs' + (bx.k === 'num' ? ' duNum' : '') + '"><div class="duPr">' + (it.type === 'num' ? '<div class="pr txt">' + it.q + '</div>' : S.prompt(it, bn)) + (it.type === 'fill' && it.boxes.length > 1 ? '<div class="duWd">' + it.boxes.map(function (b, j) { return j === bn ? '<i class="on"></i>' : '<i>' + inks([c.key[i][j]], false, '#2a1b3d') + '</i>'; }).join('') + '</div>' : '') + '</div><div class="box big ' + (bx.k === 'num' ? 'num' : 'han') + '"></div></div><p class="msg">不看答案，自己想</p><div class="btns"><button type="button" class="yes" hidden>換下一題</button></div>' });
      function talk(t) { var e = $('.duTalk', pn.body); e.innerHTML = t; anim(e, [{ transform: 'scale(.75)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 200 }); }
      talk(swap ? '換我考老師！<br>這題你會嗎？' : boss ? '老師，<br>這個怎麼寫？' : bad.as ? '我寫成「' + bad.as + '」了？<br>老師教我！' : '這個怎麼寫？<br>老師教我！'); F.snd('huh'); var box = $('.box.big', pn.body), msg = $('.msg', pn.body);
      var pd = Pad.make(box, { want: bx.want, k: bx.k, also: bx.also, big: true, idle: 750, label: '寫給他看的格子', onStroke: function () { F.snd('write'); }, onIdle: look });
      function look() {
        if (end) return; var v = pd.check(bx.want, { also: bx.also }); if (v.v === 'ok') return good(); tries++; seen = true; F.snd('huh'); F.shake(box, 5); msg.textContent = tries > 2 ? '照著描一次給他看' : '一起看清楚，再蓋起來寫一次'; pd.lock(true);
        setTimeout(function () { if (end || !box.isConnected) return; pd.clear(); box.insertAdjacentHTML('beforeend', '<span class="duAns' + (tries > 2 ? ' keep' : '') + '">' + bx.want + '</span>'); setTimeout(function () { if (end || !box.isConnected) return; if (tries < 3) $$('.duAns', box).forEach(function (x) { x.remove(); }); pd.lock(false); }, tries > 2 ? 200 : 1700); }, 600);
      }
      async function good() {
        end = true; pd.lock(true); out = 'ok'; c.tea.push(i); var card = it.card, b = $('.yes', pn.body); if (card && (seen || it.boxes.length === 1) /* 語詞只寫了其中一個字，不算整張卡都會 */ && !(seen && it.type === 'num') && !(G.bag.rev || []).some(function (x) { return x.id === it.id; })) { P.record(G.st, it, seen ? 'fail' : 'ok', false, G.today); SRS.save(G.st); } save();
        F.snd('up'); box.classList.add('duGd'); msg.textContent = seen ? '寫好了！明天我再考你一次。' : swap ? '你也會！平手！' : '教別人，自己記最久！'; var a = F.at(box); F.burst(a[0], a[1], { n: 14, spread: 150 }); await wait(380); if (!pn.el.isConnected) return;
        var t = $('.duBig,.duMiB', pn.body); t.innerHTML = boss ? face(w, 'happy') : mini(pd.save(), '', 1); F.snd('aha'); anim(t, [{ transform: 'none' }, { transform: 'translateY(-26px) scale(.92,1.1)' }, { transform: 'scale(1.1,.86)' }, { transform: 'none' }], { duration: 420 }); talk(swap ? '老師真的會！<br><b>我服了！</b>' : '原來是這樣！<br><b>謝謝老師！</b>'); b.textContent = nth + 1 < all ? '換下一題' : '下課！'; b.hidden = false;
      }
      $('.yes', pn.body).onclick = function () { pn.close(); };
    });
  }

  /* =================================================================
     6. 成績：收進考卷夾。首頁只站一塊牌子，不寫分數
     ================================================================= */
  function finish() {
    var c = C, n0 = rank(D.n), one, k, it = c && P.thaw(c.p).items, g; if (!c) return; one = { d: G.today, who: c.who, sc: c.sc, st: c.stp, id: c.id, ink: c.ink.map(function (x, i) { var j = c.v[i].at || 0, z = x[j] || ''; return thin(isBoss(c.who) ? scrawl(z, c.who, c.d + i * 31 + j * 5, c.rt[i][j] > 1.5) : z); }), bad: c.v.map(function (v) { return v.v === 'bad' ? v.h || 'other' : ''; }), t: c.v.some(function (v) { return v.v === 'bad'; }) ? (c.tea || []).map(function (i) { return it[i].ans; }) : [] };
    one.say = !one.bad.some(Boolean) ? '我三題都寫對喔！' : one.t.length ? '老師教我，我會寫了！' : '老師，再考我一次！'; D.n++; D.log.push(one); while (D.log.length > KEEP) D.log.shift(); D.q = D.q.filter(function (x) { return x !== c; }); C = null; save();
    k = one.bad.findIndex(Boolean); if (k < 0) k = 0; g = { d: G.today, who: c.who, say: one.say, ink: one.ink[k], bad: !!one.bad[k], id: (c.id || [])[k], ch: String((it[k] || {}).ans || '') }; if (window.Story) (Story.guest = Story.guest || []).push(g); G.save(); /* 漫畫下一集請他客串 */
    var up = rank(D.n) > n0, r = room('duF', '成績出來了', desk('happy') + memo(one, true) + (up ? ladder(true) : '') + '<div class="duTray"><button type="button" class="btn big" data-next>收進考卷夾</button></div>'); say(!one.bad.some(Boolean) ? '全對！<br><b>下次出更難的！</b>' : one.t.length ? '你教會他<br><b>' + taught(one) + '</b>！' : '他很努力了。', 'happy', 'cheer'); F.snd('win'); if (up) setTimeout(function () { if (!r.isConnected) return; F.snd('crown'); var e = $('.duLd .now', r), a = e && F.at(e); if (a) F.burst(a[0], a[1], { n: 16, spread: 120 }); }, F.calm ? 50 : 800);
    $('.duTray [data-next]', r).onclick = async function () { this.disabled = true; F.snd('swish'); await anim($('.duMe', r), [{ transform: 'rotate(-1.5deg)' }, { transform: 'scale(1.05) rotate(3deg)', offset: 0.2 }, { transform: 'translateY(60vh) rotate(-10deg) scale(.2)', opacity: 0.6 }], { duration: 420, easing: 'ease-in' }); G.home(); };
  }
  function thin(t) { return t ? Pad.pack(Pad.unpack(t)) : ''; } /* 存成短的，一個字大約 100 個字元 */
  function taught(o) { var h = o.t.filter(function (t) { return !/\d/.test(t); }), n = o.t.length - h.length; return (h.length ? '「' + h.join('」「') + '」' : '') + (n ? (h.length ? '和 ' : ' ') + n + ' 題數學' : ''); }
  function memo(o, big) { return '<div class="duMe' + (big ? ' big' : '') + '"><i class="duPi"></i><h3>' + who(o.who) + '小考</h3><p class="duSco">' + o.sc + '<small>分</small></p><p class="duTe">老師：<i>' + Pad.svg(G.crew.cap.ink, { width: 8 }) + '</i></p>' + (o.st != null ? stampHTML(o.st) : '') + '<div class="duCr">' + o.ink.map(function (k, i) { return deep((o.id || [])[i]) ? '<span class="duMi duZz">？</span>' : mini(k, o.bad[i], i); }).join('') + '</div></div>'; }
  /* 老師的路：走到哪裡、下一個是什麼 */
  function ladder(up) { var k = rank(D.n), nx = RANK[k], s = nx && STAMP.filter(function (x) { return x.r === k + 1; })[0]; return '<div class="duLd">' + (up ? '<h3>升職！<b>' + RANK[k - 1].t + '</b></h3>' : '') + '<ol>' + RANK.map(function (x, i) { return '<li class="' + (i + 1 < k ? 'on' : i + 1 === k ? 'on now' : i === k ? 'nx' : '') + '"><i>' + (i <= k ? '<svg viewBox="0 0 36 40"><g stroke="#2a1b3d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">' + PROP[i] + '</g></svg>' : '？') + '</i><small>' + (i <= k ? x.t : '？？') + '</small></li>'; }).join('') + '</ol>' + (nx ? '<p>再考 ' + (nx.n - D.n) + ' 次當<b>' + nx.t + '</b>' + (s ? '，多一個印章' : '') + '。</p>' : '<p>最高級！全校都歸你管。</p>') + '</div>'; }

  /* ---------- 考卷夾裡的一格：想考隨時可以考、沒考完的、考過的 ---------- */
  function mine() {
    var ok = pool().length >= N, full = D.q.length >= OPEN; if (!ok && !D.q.length && !D.log.length && !D.inv) return '';
    return '<div class="duBk">' + D.q.slice().reverse().map(function (c) { var s = where(c); return '<button type="button" class="duCd" data-q="' + D.q.indexOf(c) + '"' + (held(c) ? ' disabled' : '') + '><i class="duPg">' + (isBoss(c.who) ? face(c.who, 'smirk') : '') + '</i><span><b>' + s.t + '</b><small>' + s.s + '</small></span><em>' + s.g + '</em></button>'; }).join('')
      + '<button type="button" class="duCd duNew"' + (full || !ok ? ' disabled' : '') + '>' + env() + '<span><b>換我出考卷</b><small>' + (full ? '先改完一張，再出新的' : ok ? '挑 3 題，考大人、考頭目' : '先寫一張考卷，就有題目可以出') + '</small></span><em>出考卷</em></button>' + (D.log.length ? '<details class="duDt"><summary>我考過的人<small>' + (rank(D.n) ? title(D.n) + '，' : '') + '考過 ' + D.n + ' 次</small></summary>' + ladder() + '<div class="duGr">' + D.log.slice().reverse().map(function (o) { return '<div>' + memo(o) + '<small>' + G.dayName(o.d) + (o.t && o.t.length && !(o.id || []).some(deep) ? '，教了' + taught(o) : '') + '</small></div>'; }).join('') + '</div></details>' : '') + '</div>';
  }
  var page0 = Folder.page; Folder.page = function () {
    page0(); var t = $('.fbk .fTop', app), h = t && G.crew.cap && mine(); if (!h) return; t.insertAdjacentHTML('afterend', h); $$('.duCd[data-q]', app).forEach(function (b) { b.onclick = function () { F.snd('page'); resume(D.q[+b.getAttribute('data-q')]); }; }); if ($('.duNew', app)) $('.duNew', app).onclick = pick;
  };
  function album() { Folder.page(); var d = $('.duDt', app); if (d) d.open = true; }

  /* ---------- 桌上站著的紅信封／沒改完的考卷／「我考過媽媽了！」（有人被小偷抓走的那幾天，位子先讓給他） ---------- */
  function top() { var c = D.q.filter(function (x) { return !held(x); }).pop(), o = D.log[D.log.length - 1]; return D.inv ? { k: 'inv' } /* 新的戰帖先站出來；舊的沒改完，在考卷夾裡等 */ : c ? { k: 'q', c: c } : o && (!o.sn || G.today - o.sn <= 1) && G.today - o.d <= 7 ? { k: 'me', o: o } : null; /* 牌子站兩天，從第一次看到開始算 */ }
  var seat0 = G.seat; G.seat = function () {
    var r = seat0 && seat0(), t, s, b; if (r || G.phase !== 'home' || !G.crew.cap) return r || null; t = top(); if (!t) return null;
    if (t.k === 'inv') { b = D.inv.b; if (!D.inv.s) { D.inv.s = G.today; G.save(); } return { label: '紅信封：' + G.bossAt(b).n + '的戰帖', hi: D.inv.s === G.today && !document.body.classList.contains('cpDay') ? '<b>' + G.bossAt(b).n + '下戰帖！</b>' : '', html: '<span class="duSt duIv"><i>' + face(b, 'smirk') + '</i>' + env() + '<b>戰帖</b><u>你敢考大人嗎？</u></span>', tap: function (e) { if (pool().length < N) return G.sayAt(e, '先寫一張考卷，<br>就有題目可以出了！', 2200); pick(); } }; }
    if (t.k === 'q') { s = where(t.c); return { label: s.t + '，' + s.s, html: '<span class="duSt duPp">' + (isBoss(t.c.who) ? '<i>' + face(t.c.who, 'smirk') + '</i>' : '') + '<span><b>' + s.t + '</b><small>' + s.s + '</small></span></span>', tap: function () { resume(t.c); } }; }
    if (!t.o.sn) { t.o.sn = G.today; G.save(); }
    return { label: '我考過' + who(t.o.who) + '了', html: '<span class="duSt duOk2"><span><b>我考過<br>' + who(t.o.who) + '了！</b>' + seal(30) + '</span></span>', tap: album };
  };
  G.on('plan', function (x) {
    off(); if (x.half || !due()) return; if (seat0 && seat0()) { D.wt = D.wt || G.today; if (G.today - D.wt < 3) return; } /* 桌上的位子有人（隊員被小偷抓走那幾天）：晚一兩天再來 */
    D.inv = { d: G.today, b: loser() }; delete D.wt; G.save();
  });
  G.on('home', function (x) { var f = $('.fd i', x.app), e = $('.floor .duSt', x.app); if (f && (D.inv || D.q.length)) f.insertAdjacentHTML('beforeend', '<span class="duCn">' + env() + '</span>'); if (e) e.parentNode.classList.add('duWk'); });
  G.duel = { open: pick, resume: resume, data: D, pool: pool, due: due, where: where, hand: scrawl, clean: clean1, from: function (l) { make(l, rules()[0], loser()); cover(); } /* 「我來出題」挑好的 3 題直接拿來考人，l＝[{ it 題目（先過 clean）, ink 老師的字, hard }]，跳過出題那一步 */ };
})();
