/* =====================================================================
   寫完一張回到桌上（外掛，接在 one.js 後面；樣子在 desk1.css，class 都是 d1 開頭）
     桌上由上到下：① 今天的成果：剛剛的考卷縮圖和分數、今天寫對的隊員站一排　② 一顆大按鈕，只說最值得做的那一件（job()）
                   ③ 明天會發生什麼（都是本來就有的事：誰寄信、漫畫第幾集、期末考計畫）　④ 小小的「我還想玩」打開抽屜
     大按鈕的順序：寫到一半的 → 剛剛那張還沒救完、還沒打頭目（owe.js，救完馬上演漫畫，不能寫成「明天」）→ 還有人被小偷綁著 → 新的漫畫沒看 → 期末考計畫今天還有一張 → 今天收工（大家揮手、關燈，3 秒）
   抽屜（One.open 也是開這個）：三格「考卷」「擂台和玩法」「我的東西」，一次只開一格，一個畫面看得完。
     考卷：四科四顆大按鈕，按了國語、數學才看到有哪幾種（選單是 kinds.js 的 Kinds.into）；自然、社會只有一種，直接開始
     我的東西：先發、筆盒、名冊、瓶子、考卷夾、相簿、漫畫書、好久不見，都是原來那些按鈕，沒有另外做一份
   期末考：小日曆（leaf）貼在信的下面，點了直接開今天那一張；計畫順手存一份在 exam.fin.pl 給 g4/index.html 看（那一頁只讀不寫），從那邊來的網址是 paper/#final
   Desk1 ＝ { done(x, 首頁) 給 one.js 叫, open(首頁, 哪一格) 打開抽屜, job(x) 現在最值得做的是哪一件 }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = window.FX, $ = G.$, $$ = G.$$, el = G.el, T = window.Desk1 = {}, INK = '#2a1b3d', last = null;
  function night() { var v = G.night && G.night.v; return v || null; }
  function caught() { var v = night(); return v && v.d < G.today ? v : null; } // 被小偷綁著、今天可以救的
  function due() { return window.Story ? Story.due() : ''; }
  function fin() { var E = window.Exam, X = E && E.data; return X && X.fin && X.on && window.Final && Final.on() && E.left() >= 0 ? X.fin : null; }
  function todo(f) { var l = Final.table(f)[G.today] || []; return l.filter(function (s) { return f.e[s] && !f.e[s].days[G.today]; }); }
  /* 還沒上山（考試還有 7 天以上）的時候：桌上那一張大考卷就是計畫今天那一張，寫了就算數 */
  function planned() { var f = fin(), l = f && f.d > G.today && Exam.left() > 7 && !caught() ? todo(f) : []; return l.length ? [f, l[0]] : null; }
  T.plan = function () { var p = planned(); if (p) exam(p[0], p[1]); return !!p; };
  if (window.One) One.rule.push(function () { var p = planned(); return p ? p[1] : ''; });
  function exam(f, s) { var h = G.draft(); if (h && h.x && h.x.ex && f.e[h.s]) { Exam.use(f.e[h.s]); return Exam.go(h); } Exam.use(f.e[s]); Exam.go(); }

  /* ---------- 今天寫對的隊員：剛剛那一張的排前面 ---------- */
  G.on('end', function (x) { var l = []; ((G.cur && G.cur.joined) || []).forEach(function (m) { var k = m && m.o && m.o.k; if (k && l.indexOf(k) < 0) l.push(k); }); last = { d: G.today, l: l }; });
  function ours() {
    var l = last && last.d === G.today ? last.l : []; return G.team().filter(function (o) { return o.last === G.today && !(G.gone && G.gone(o)) && !G.napping(o); }).sort(function (a, b) { return (l.indexOf(b.k) >= 0) - (l.indexOf(a.k) >= 0) || b.lv - a.lv; });
  }
  function room() { return innerWidth < 600 ? 3 : innerWidth >= 960 && innerHeight < 860 ? 3 : 5; }
  G.on('plan', function (x) { // 上面站過的，桌上就換別人站；隊長說的話跟大按鈕是同一件事
    if (!x.did.length || x.half) return; var up = ours().slice(0, room()), k = up.map(function (o) { return o.k; }); x.up = x.up.filter(function (o) { return k.indexOf(o.k) < 0; });
    x.hi = { save: '走，去救他！', comic: '漫畫有新的一集，要看嗎？', exam: '還有力氣的話，再一張！', off: '今天打得好過癮！' }[T.job(x).k] || x.hi;
  });

  /* ---------- 最值得做的一件 ---------- */
  T.job = function (x) {
    var v = caught(), d = due(), f = fin(), l = f ? todo(f) : [];
    if (x.half) return { k: 'half', t: (G.handed(x.half) ? '看' : '接著寫') + G.SUBJ[x.half.s] + '考卷' + (G.handed(x.half) ? '幾分' : ''), s: G.handed(x.half) ? '已經交了，改到一半' : '寫到一半，字都還在', go: function () { G.start(x.half.s, x.half); } };
    if (x.owe) return { k: 'owe', t: x.owe.need ? '去救他們' : '去打頭目！', s: (x.owe.need ? '再救 ' + x.owe.need + ' 個' : '人都救回來了') + (tv() ? '，馬上演漫畫' + Story.nth() : ''), go: function () { Owe.go(); } };
    if (v && !v.open) return { k: 'save', t: '拆小偷的信', s: '看看是誰把他帶走的', go: function () { own('[data-open]'); } };
    if (v) return { k: 'save', t: '去救他！', s: '他被綁在' + G.SUBJ[v.s] + '考卷裡，很安全，明天再去也行', go: function () { G.start(v.s); } };
    if (d) return { k: 'comic', t: '看漫畫', s: d === 'ep' ? '第 ' + (Story.S.n + 1) + ' 集，看到一半換你畫' : '你來排一集特別篇', go: function () { own('.stPv'); } };
    if (l.length) return { k: 'exam', t: '再寫一張' + G.SUBJ[l[0]], s: '期末考的計畫，今天還有這一張', go: function () { exam(f, l[0]); } };
    return { k: 'off', t: '今天收工！', s: '', go: off };
  };
  function tv() { return !!window.Story && Story.S.d !== G.today && Story.S.t < Story.EP.length; } // 今天的漫畫還沒拿到
  var held = null; // 收起來的那幾顆原來的按鈕：大按鈕按了就是按它們
  function own(q) { var b = held && ($(q, held.sc) || held.pv && held.pv.matches(q) && held.pv); if (!b) return; if (q === '[data-open]') { held.sl.classList.remove('d1On'); held.box.remove(); held.sc.classList.remove('d1'); held.sc.classList.add('d1Lt'); } b.click(); if (q === '[data-open]') more(held.sc); }
  function more(sc) { // 信拆開了：接著就是「去救他」
    var v = caught(), st = $('.slip .story', sc), b; if (!v || !st) return; b = el('<button type="button" class="btn big wide d1Go"><b>去救他！</b></button>'); b.onclick = function () { F.snd('page'); G.start(v.s); }; st.appendChild(b);
  }

  /* ---------- 明天 ---------- */
  function leaf(cls) { // 撕日曆：還有幾天、今天寫什麼
    var f = fin(), n, l, w; if (!f) return ''; n = f.d - G.today; l = todo(f); w = (Final.words(f)[G.today] || []).filter(function (x) { return l.indexOf(x[0]) >= 0; })[0];
    return '<button type="button" class="d1Lf ' + (cls || '') + '" data-go="final"><i class="d1Ca"><small>' + (n ? '還有' : '就是') + '</small><b>' + (n || '今') + '</b><small>天</small></i><span><em>期末考</em>' + (cls === 'nx' ? '看大家爬到哪裡' : n === 0 ? '今天考試，加油！' : w ? '今天：<b>' + G.SUBJ[w[0]] + ' ' + w[1] + '</b>' : '今天的寫好了') + '</span><u>›</u></button>';
  }
  function next(d) {
    var v = night(), h = '', S = window.Story && Story.S, t; if (v && v.d === G.today && v.seen) t = '<b>小偷</b>會寄信來，看看猜對了沒'; else t = '<b>門後面是誰？</b>' + G.boss(G.today + 1).i.hint;
    if (!fin()) /* 有期末考計畫的時候，明天一打開是山，不是信：不先答應 */ h += '<li><i>' + G.letter(G.today + 1) + '</i><span>' + t + '</span></li>'; if (S && !d && S.n < Story.EP.length) h += '<li><i class="d1Ep">第<b>' + (S.n + 1) + '</b>集</i><span>漫畫：<b>' + Story.mk(Story.EP[S.n].z[0]) + '</b></span></li>'; return '<div class="d1Nx"><h3>明天</h3><ul>' + h + '</ul>' + leaf('nx') + '</div>';
  }

  /* ---------- 寫完一張的桌上 ---------- */
  T.done = function (x, sc) {
    var sl = $('.slip', sc), dk = $('.desk', sc), h = x.did[x.did.length - 1], l = ours(), j, box, b, d, win, n = room(); if (!sl || !dk) return; j = T.job(x); held = { sc: sc, sl: sl, pv: $('.stPv', sc) };
    sc.classList.add('d1'); sc.classList.remove('stHas'); sl.classList.remove('hs', 'yHas'); sl.classList.add('d1On');
    box = el('<div class="d1B" data-job="' + j.k + '"><div class="d1Up"><button type="button" class="d1Pp" aria-label="剛剛那張考卷，打開來看"><span class="win"><span class="tin"></span></span></button><div class="d1Me"><h2>' + (l.length ? '今天有 <b>' + l.length + '</b> 個隊員站上來！' : '今天寫好 <b>' + x.did.length + '</b> 張了') + '</h2><div class="d1Rw"></div></div></div><button type="button" class="btn big wide d1Go' + (j.k === 'off' ? ' d1Of' : '') + '" data-go="job"><b>' + j.t + '</b>' + (j.s ? '<small>' + j.s + '</small>' : '') + '</button>' + (j.k === 'owe' ? '<button type="button" class="d1Sk" data-go="off">今天先收工</button>' : '') + next(j.k === 'comic' || j.k === 'owe' && tv()) + '</div>'); sl.appendChild(box); held.box = box; if ($('.d1Sk', box)) $('.d1Sk', box).onclick = function () { F.snd('page'); off(); };
    d = h && window.Folder && Folder.doc(h); win = $('.win', box); if (d) { Folder.fit($('.tin', box), win.clientWidth, h, d); $('.d1Pp', box).onclick = function () { Folder.view(h); }; } else $('.d1Pp', box).remove();
    if (h && !h.ez) { var fs = h.now || h.score, up = fs - h.score; b = el(fs > 60 ? '<em class="d1Sc">' + fs + '<small>分</small></em>' : up > 0 ? '<em class="d1Sc lo"><small>補回</small>' + up + '<small>分！</small></em>' : '<em class="d1Sc lo no">' + fs + '<small>分</small></em>'); /* 60 分以下不釘大紅字：記得的是我救回來多少 */ if ($('.d1Pp', box)) $('.d1Pp', box).appendChild(b); }
    l.slice(0, n).forEach(function (o, i) { var e = el('<button type="button" class="d1W' + (o.kd === 'num' || o.words ? ' wd' : '') + '" aria-label="' + (o.f === 'num' ? o.n : o.ch) + '隊員">' + G.spr(o, { mood: 'happy', cls: i % 2 ? 'wave' : '' }) + '</button>'); $('.d1Rw', box).appendChild(e); e.onclick = function () { F.snd('boing'); G.card(o); }; G.anim(e, [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'translateY(0) scale(1.12,.86)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 340, delay: 140 + 110 * i, fill: 'backwards', easing: 'ease-in' }); });
    if (l.length > n) $('.d1Rw', box).appendChild(el('<em class="d1Mo">＋' + (l.length - n) + '</em>')); $('.d1Go', box).onclick = function () { F.snd('page'); j.go(); };
    b = $('.d1Lf', box); if (b) b.onclick = function () { F.snd('page'); Exam.show(); };
    b = el('<div class="d1Dw"><button type="button" data-go="drawer">我還想玩</button></div>'); b.firstChild.onclick = function () { T.open(sc); }; dk.appendChild(b);
  };

  /* ---------- 收工：大家揮手 → 趴下來睡 → 關燈。3 秒 ---------- */
  function off() {
    var l = ours().slice(0, innerWidth < 600 ? 2 : 4), e = el('<div class="d1Nt" role="dialog" aria-label="今天收工"><i class="d1Mn"></i><h2>明天見！</h2><div class="d1Rw">' + l.slice(0, Math.ceil(l.length / 2)).map(one).join('') + '<span class="d1W cp">' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</span>' + l.slice(Math.ceil(l.length / 2)).map(one).join('') + '</div><p>考卷收好了，可以關平板了。</p><button type="button" class="d1On1">開燈</button></div>'), sp;
    function one(o) { return '<span class="d1W' + (o.kd === 'num' || o.words ? ' wd' : '') + '" data-k="' + o.k + '">' + G.spr(o, { mood: 'happy', cls: 'wave' }) + '</span>'; }
    document.body.appendChild(e); sp = $$('.d1W', e); F.snd('cheer'); sp.forEach(function (s, i) { G.anim(s, [{ transform: 'none' }, { transform: 'translateY(-26px) scale(.94,1.08)', offset: 0.4 }, { transform: 'scale(1.1,.88)', offset: 0.8 }, { transform: 'none' }], { duration: 480, delay: 160 + i * 130, iterations: 2, easing: 'ease-out' }); });
    setTimeout(function () { if (!e.isConnected) return; F.snd('tick'); e.classList.add('d1Dk'); $('.cp', e).innerHTML = G.capSvg({ mood: 'sleep' }); l.forEach(function (o) { var s = sp.filter(function (z) { return z.getAttribute('data-k') === o.k; })[0]; if (s) s.innerHTML = G.nap(o); }); }, F.calm ? 500 : 2200);
    $('.d1On1', e).onclick = function () { F.snd('tick'); e.remove(); };
  }
  G.on('write', function () { var e = $('.d1Nt'); if (e) e.remove(); }); G.on('plan', function () { var e = $('.d1Nt'); if (e) e.remove(); });

  /* ---------- 抽屜 ---------- */
  var TABS = [['a', '考卷'], ['b', '擂台和玩法'], ['c', '我的東西']];
  T.open = function (sc, tab) {
    var bar, pa, pb, sl = $('.slip', sc), dk = $('.desk', sc), pv = $('.stPv', sc); F.snd('page'); if (!dk) return; $$('.bub').forEach(function (e) { e.remove(); }); $$('.d1Dw,.d1Bar,.d1T', sc).forEach(function (e) { e.remove(); }); if (held && held.box) held.box.remove(); if (sl) sl.classList.remove('d1On'); sc.classList.remove('d1', 'd1Lt', 'stHas'); sc.classList.add('d1O');
    bar = el('<div class="d1Bar" role="tablist">' + TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '<button type="button" class="d1X" aria-label="關上抽屜">關上</button></div>'); pa = el('<div class="d1T d1A"></div>'); pb = el('<div class="d1T d1P"></div>'); sc.insertBefore(pb, sc.firstChild); sc.insertBefore(pa, pb); sc.insertBefore(bar, pa); papers(pa); games(pb, sc); if (pv) sc.insertBefore(pv, dk);
    var so = $('.soon', sc); if (so) sc.insertBefore(so, dk);
    function to(k) { sc.setAttribute('data-t', k); $$('[data-tab]', bar).forEach(function (b) { var on = b.getAttribute('data-tab') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); scrollTo(0, 0); }
    $$('[data-tab]', bar).forEach(function (b) { b.onclick = function () { F.snd('page'); if (b.getAttribute('data-tab') === 'a') papers(pa); to(b.getAttribute('data-tab')); }; }); $('.d1X', bar).onclick = function () { F.snd('page'); G.home(); }; to(tab || 'a');
    if (!F.calm) G.anim(bar, [{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  };
  var say0 = G.sayAt; G.sayAt = function (e) { // 抽屜打開了，桌上的人看不到：他們晚一點才要說的話就不說
    if (e && e.isConnected && !e.getClientRects().length && $('.scene.d1O')) return el('<i></i>'); return say0.apply(this, arguments); };
  var half = G.draft;
  function papers(box) { // 四科
    var h = half(), v = caught(); box.className = 'd1T d1A'; box.innerHTML = (h ? '<button type="button" class="btn big wide d1Hf">' + (G.handed(h) ? '看' + G.SUBJ[h.s] + '考卷幾分<small>已經交了，改到一半' : '接著寫' + G.SUBJ[h.s] + '考卷<small>寫到一半，字都還在') + '</small></button>' : '') + '<div class="d1Sb">' + ['cn', 'ma', 'na', 'so'].map(function (s) {
      var n = G.team().filter(function (o) { return o.s === s && G.napping(o) && !(G.gone && G.gone(o)); }).length, p = G.store.hist.filter(function (z) { return z.s === s && !z.ez; }).pop(), k = window.Kinds && Kinds.of(s); // 睡著的先說
      return '<button type="button" class="d1S s-' + s + '" data-ds="' + s + '"><b>' + G.SUBJ[s] + '</b><small>' + (v && v.s === s ? '有人被綁在這裡' : n ? n + ' 個隊員睡在這裡' : p ? G.dayName(p.d) + ' ' + (p.now || p.score) + ' 分' : '還沒寫過') + '</small>' + (k ? '<i class="kp">' + Kinds.mini[k]() + '</i>' : '') + '</button>';
    }).join('') + '</div>';
    if (h) $('.d1Hf', box).onclick = function () { F.snd('page'); G.start(h.s, h); }; $$('.d1S', box).forEach(function (b) { b.onclick = function () { var s = b.getAttribute('data-ds'); F.snd('page'); if (window.Kinds && Kinds.into && Kinds.of(s)) kinds(box, s); else G.start(s, h && h.s === s ? h : null); }; });
  }
  function kinds(box, s) { // 這一科有哪幾種考卷
    var n = 6 - Kinds.more(), b; box.className = 'd1T d1A d1Ks s-' + s; box.innerHTML = '<div class="d1Kh"><button type="button" class="d1Bk">‹ 換一科</button><h3 class="s-' + s + '">' + G.SUBJ[s] + '</h3></div><div class="kdPi"></div>'; $('.d1Bk', box).onclick = function () { F.snd('page'); papers(box); };
    Kinds.into(box, half()); $$('.kdPi .kcs', box).forEach(function (e) { if (!$('[data-ps=' + s + ']', e)) e.remove(); }); $$('.kdPi h4, .kdPi h3', box).forEach(function (e) { e.remove(); }); b = $('.kc[data-k=big] small', box); if (b && n >= 0 && !$('.kc[data-k=big]', box).disabled) b.innerHTML += '<br>蓋了 ' + Math.min(6, n) + '／6 格';
  }
  function games(box, sc) { // 換個玩法那五盒（modes.js），再加上寫完數學會打的擂台
    var l = window.Modes ? Modes.box.filter(function (b) { try { return b.can(); } catch (e) { return false; } }) : [], pk = $('.pkNext', sc); box.innerHTML = '<div class="mdLs">' + l.map(function (b) { var n = null; try { n = b.news && b.news(); } catch (e) {} b.nw = n; return '<button type="button" class="mdBx' + (n ? ' mdN' : '') + '" data-k="' + b.k + '" style="--c:' + b.c + '"><span class="mdPic">' + b.pic() + '</span><b>' + b.n + '</b><small>' + b.s + '</small>' + (n ? '<em>' + n.t + '</em>' : '') + '</button>'; }).join('') + '</div>';
    if (pk) { var e = el('<div class="d1Pk"></div>'), t = el('<button type="button">寫一張數學，就上場</button>'); e.appendChild(pk); e.appendChild(t); box.appendChild(e); t.onclick = function () { F.snd('page'); G.start('ma', half() && half().s === 'ma' ? half() : null); }; }
    $$('.mdBx', box).forEach(function (e, i) { e.onclick = function () { F.snd('pop'); if (l[i].nw && l[i].nw.go) l[i].nw.go(); else l[i].open(); }; });
  }

  /* ---------- 期末考的小日曆 ---------- */
  G.on('home', function (x) {
    var f = fin(), sc = $('.scene', x.app), sl = sc && $('.slip', sc), b; if (f) { f.pl = Final.words(f); G.save(); }
    if (location.hash === '#final') { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} if (f && todo(f).length && f.d > G.today) { setTimeout(function () { if (G.phase === 'home') exam(f, todo(f)[0]); }, 0); return; } }
    var p = planned(), hb = sc && $('.o1H', sc); if (p && hb && hb.getAttribute('data-s') === p[1]) { hb.onclick = function () { F.snd('page'); exam(p[0], p[1]); }; hb.appendChild(el('<span class="d1Pn">期末考計畫：今天這一張</span>')); }
    if (!f || !sl || x.did.length || sc.classList.contains('xmR') || f.d <= G.today) return; b = el(leaf('')); sl.appendChild(b); b.onclick = function () { var l = todo(f); F.snd('page'); if (l.length) exam(f, l[0]); else Exam.show(); };
  });
})();
