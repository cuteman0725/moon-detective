/* =====================================================================
   老實的小卡（給爸媽）：小卡最上面一個燈號、一句白話、一句可以對孩子說的話。很累的時候只看這三樣就夠了。
     綠燈「認真寫，寫了 9 分鐘，70→81 分」；黃燈「數學 3 分鐘交卷，2 格亂塗，訂正沒做」，旁邊放那幾格的筆跡。
     規則和句子在 glance.js（選人那一頁用同一份）。沒有紅燈，不罵孩子。
     「說一句」只說今天真的發生的事；黃燈就換成「我陪你」的一句話，「今晚一件事」也換成陪他開始。
     「還不熟」亂塗的那幾題不算（不知道他會不會）；一定留一個位子給數學：哪一種題、錯在哪一步、換了數字的一題讓爸媽問。
     孩子自己打開的那一面（Tonight.kid）和紙條正面都不會出現這些；要按「給大人看」。
   怎麼算
     分鐘   從第一筆到交卷。畫面切走、超過 3 分鐘沒有碰螢幕，都不算（當作離開了）。正面改完翻到背面，中間改考卷的時間也不算
     亂塗   Paper.mess：批改說看不出是什麼字、也不是只寫一半（poor）的格子，或同一筆來回塗（Paper.zig）；醜的字、寫成別的字都不算。爸媽看得到筆跡，可以自己判斷
     訂正   寫錯幾題、自己訂正好幾題；按了「明天再救」也只寫訂正做到哪裡
   從選人那一頁的「看他的小卡」進來（網址 #grown）：先打開小卡，關掉就回到那一頁。
   存在 paperV1 的 tonight.days[].p[].hn = { ms 寫了多久（毫秒，0＝沒有記到）, c 幾格, sc 亂塗幾格, bc 空白幾格, pic [[筆跡, 哪一種格子]]（最多 3 格）,
                      a 交卷幾分, b 訂正以後幾分（考前 5 題不打分數，沒有 a、b）, bad 寫錯幾題, fx 訂正好幾題 }，.no[].sc＝那一題是亂塗的
             寫到一半的時間在 draft.x.hn = { ms }，關掉再接著寫會累加
   給 tonight.js 用：Honest.note(那一筆, 考卷, 那一天)、head(那一天, 說一句)、more(那一天, 那一張)、say(那一天)、todo(那一天)、pick(還不熟的)、math(題)。樣子在 honest.css，class 都是 hn 開頭
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, P = window.Paper, S = window.SRS, Gl = window.Glance, $ = G.$, AWAY = 18e4, last = 0, me = null /* 正在寫、或剛交的那一張 */;

  /* ---------- 記：寫了多久 ---------- */
  function clock() { var x = G.cur && (G.cur.x = G.cur.x || {}); return x ? x.hn = x.hn || { ms: 0 } : null; }
  function tick(first) { var t = Date.now(), c = clock(); if (last && c && t > last && t - last < AWAY) c.ms += t - last; if (last || first) last = t; }
  document.addEventListener('pointerdown', function (e) { if (G.phase === 'write' && G.sh) tick(!!(e.target && e.target.tagName === 'CANVAS')); }, true); // 第一筆才開始算
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (last && G.phase === 'write') tick(); last = 0; } });
  G.on('write', function () { last = 0; }); (G.hooks.grade = G.hooks.grade || []).unshift(function () { if (last) tick(); last = 0; });

  /* ---------- 記：每一格、訂正 ---------- */
  var mess = P.mess; // 亂塗：和考卷上同一個規則（paper.js）
  function note(p, sh, x) {
    var h = me = p.hn = { ms: Math.round((clock() || { ms: 0 }).ms), c: 0, sc: 0, bc: 0, pic: [], bad: 0, fx: 0 }, ez = G.cur && G.cur.x && G.cur.x.ex && G.cur.x.ex.m === 'easy', last1 = G.store.hist[G.store.hist.length - 1]; if (!ez && last1) h.a = h.b = last1.score;
    sh.q.forEach(function (q) {
      var bad = false; q.it.boxes.forEach(function (b, i) { if (b.isUnit) return; var r = q.res.boxes[i]; h.c++; if (r && r.v === 'blank') h.bc++; if (mess(r, q.pads[i]) && q.res.v !== 'ok') { h.sc++; bad = true; if (h.pic.length < 3 && q.pads[i]) h.pic.push([q.pads[i].save(), b.k]); } });
      if (q.res.v !== 'ok') h.bad++; if (bad) x.no.forEach(function (n) { if (n.id === q.it.id) n.sc = 1; });
    });
    if (window.Read && Read.each) Read.each().forEach(function (t) { // 造詞、短文、排順序也算（造句請爸媽看，不算格數）
      if (t.r.pts < t.max) h.bad++; if (t.k !== 'make') t.pads.forEach(function (p, i) { h.c++; if (p.empty()) h.bc++; else if (t.mz[i]) { h.sc++; if (h.pic.length < 3) h.pic.push([p.save(), t.k === 'word' ? 'han' : 'dig']); } });
    });
  }
  G.on('write', function () { me = null; });
  function one() { if (!me || !G.sh) return; me.fx++; if (me.a != null && G.sh.now > me.b) me.b = G.sh.now; } G.hooks.saved.unshift(one); G.on('rdfix', one); // 排最前面：tonight.js 接著就會存

  /* ---------- 說 ---------- */
  function turn(x, l) { return l[((x.d % l.length) + l.length) % l.length]; }
  function low(x) { var v = Gl.day(x); return v && v.y ? Gl.sj(v.p[0]) : ''; } // 黃燈的是哪一科
  function say(x) { var s = low(x); return s ? turn(x, [s + '那張，我陪你寫第一題好不好？', '今天是不是累了？明天寫' + s + '，我坐旁邊陪你。', s + '那張哪一題最卡？我們一起看那一題就好。', '明天的' + s + '，你寫一題、我寫一題，好不好？']) : ''; }
  function todo(x) { var s = low(x); return s ? turn(x, ['下次他打開' + s + '，坐到旁邊，<b>陪他寫完第一題</b>就可以走開。', '不用重寫這一張。先問一句：<b>「哪一題看不懂？」</b>只看那一題。', '明天早一點寫，不要等到想睡。<b>前 3 分鐘陪他</b>，後面他自己來。', '請他挑一題最想先寫的，<b>你念題目，他動筆</b>。']) : ''; }
  function left(x) { return (x.p || []).some(function (p) { return p.hn && p.hn.fx < p.hn.bad; }) || (x.no || []).some(function (n) { return !n.f; }); } // 還有沒訂正的
  function full(x) { return (x.p || []).every(function (p) { return !p.hn || !p.hn.sc && !p.hn.bc; }); } // 每一格都有好好寫
  function ink(a) { // 框貼著筆跡
    var st = Pad.unpack(a[0]), b, w, h, s; if (!st.length) return ''; b = HW.bbox(st); w = Math.max(20, b[2] - b[0]) + 10; h = Math.max(20, b[3] - b[1]) + 10; s = Math.max(w * .72, h);
    return '<i><svg viewBox="' + [(b[0] + b[2] - w) / 2, (b[1] + b[3] - s) / 2, w, s].map(function (n) { return n.toFixed(1); }).join(' ') + '" aria-label="那一格的筆跡"><g fill="none" stroke="#4a4458" stroke-width="' + (Math.max(w, s) * .035).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round">' + st.map(function (q) { return '<path d="' + Pad.path(q) + '"/>'; }).join('') + '</g></svg></i>';
  }
  function head(x, pr) {
    var v = Gl.day(x), pic = []; if (v) x.p.forEach(function (p) { if (p.hn) pic = pic.concat(p.hn.pic); }); pic = pic.slice(0, 3).map(ink).join(''); pr = pr ? pr.replace(/「/g, '『').replace(/」/g, '』') : ''; if (!v && !pr) return '';
    return '<div class="hnTop' + (v ? v.y ? ' hnY' : ' hnG' : '') + '">' + (v ? '<div class="hnA"><span class="hnL">' + Gl.lamp(v.y) + '</span><p>' + v.t.replace(/[^，；。]+[，；。]?/g, '<span>$&</span>') + '</p>' + (pic ? '<span class="hnP">' + pic + '<small>這幾格</small></span>' : '') + '</div>' : '') + (pr ? '<div class="hnS"><b>說一句</b><p>「' + pr + '」</p></div>' : '') + '</div>';
  }

  function more(x, p) { var v = Gl.day(x), m; if (!p.hn || !v || !v.y && x.p.length < 2) return ''; m = [Gl.mins(p.hn.ms), Gl.pts(p.hn)].filter(Boolean).join('，'); return m ? '（' + m + '）' : ''; } // 燈號那一句沒有說到的：這一張幾分鐘、幾分

  /* ---------- 還不熟：數學也要有 ---------- */
  function pick(l) { var a = l.slice(0, 3), m = l.filter(function (n) { return n.s === 'ma'; })[0]; if (m && a.indexOf(m) < 0) a[a.length - 1] = m; return a; }
  function seeded(n, f) { var r0 = Math.random, s = n >>> 0; Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = r0; } }
  function hash(s) { for (var h = 7, i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function flat(h) { return String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/(\d) (?=\d{4})/g, '$1').trim(); }
  /* 同一種題、換了數字的一題 { q, a }：要念得出來的，有圖、太長的不要 */
  function again(n, d) {
    var c = G.bankCard(n.id); if (!c || c.type !== 'num') return null;
    return seeded(hash(n.id + d), function () {
      for (var i = 0, it, q, mb; i < 30; i++) {
        try { it = P.item(c, 'num'); } catch (e) { return null; } if (!it || it.type !== 'num') continue; q = flat(it.q); if (/<(svg|table|img)/.test(it.q) || q.length > 64 || q === n.t || /[甲乙□圖表]/.test(q)) continue; mb = it.boxes.filter(function (b) { return !b.isUnit; });
        return { q: q.replace(/\s*＝\s*？$/, ''), a: mb.map(function (b, k) { return (b.pre ? b.pre.replace('餘數', '餘').trim() + ' ' : '') + b.want + (b.unit || !k && it.unit || ''); }).join('　') };
      } return null;
    });
  }
  /* 數學的一條：哪一種題 → 他這一題怎麼了 → 換個數字問他 */
  function math(n, d, why, ex) {
    var z = again(n, d); return '<div class="hnM"><b class="hnK">' + (n.lb || '數學') + '</b>' + (why ? '<b class="hnW">' + why + '</b>' : '') + '<p class="hnE">' + ex + '</p>' + (z ? '<p class="hnQ"><b>換個數字問他</b><span>' + z.q + '</span><em>答案 ' + z.a + '</em></p>' : '') + '</div>';
  }

  /* ---------- 從選人那一頁進來：先給大人看小卡，關掉就回去 ---------- */
  var came = location.hash === '#grown'; if (came) { history.replaceState(history.state, '', location.pathname + location.search); (G.hooks.before = G.hooks.before || []).unshift(function () {
    if (!came || !window.Tonight || !Tonight.data.days.length) return; came = false; Tonight.card(0);
    return new Promise(function () { var t = setInterval(function () { if ($('.tnBg') || $('.pnBg') || $('.prBg')) return; clearInterval(t); location.replace('../#grown'); }, 250); }); // 只換一頁裡的東西（前一張、設定）的時候，中間沒有空檔
  }); }

  /* 回來接著救（owe.js）：訂正要記在那一張上，不是記在新的一張 */
  function back(h) { var T = window.Tonight, x = T && T.data.days[T.data.days.length - 1]; me = x && x.d === h.d && x.p.filter(function (p) { return p.s === h.s && p.hn && p.hn.a === h.score; }).pop(); me = me ? me.hn : null; }
  window.Honest = { back: back, note: note, head: head, more: more, say: say, todo: todo, left: left, full: full, pick: pick, math: math, again: again };
})();
