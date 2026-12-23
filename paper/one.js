/* =====================================================================
   一次一件事（外掛）：今天還沒寫考卷的時候，桌上只有一件事、一顆大按鈕
     信還沒拆 → 拆信　　信裡有事、膠囊長大了 → 那件事自己的大按鈕　　寫到一半 → 接著寫　　都沒有 → 今天的那一張考卷（看得到誰睡在裡面）
   其他的（別科、別種考卷、換個玩法、漫畫書、好久不見、筆盒、先發、名冊……）都收在桌子的抽屜裡：「我想自己選」，打開就是原來的首頁。
   寫完一張回到桌上，抽屜本來就開著，只把四科收成一顆「再寫一張」。考前作戰室有自己的首頁，這裡不管。
   今天推薦哪一科（One.pick）：外掛說的（One.rule）→ 有人被綁在那一科 → 昨天寫錯、今天會回來的那一科 → 每五張有一張自然或社會 → 國語、數學輪流。
     同一科最多連兩張。推薦的那張就是原來首頁上那顆科目按鈕（.sub）搬過來放大，所以抬頭、小圖、籠子都是同一份
   One ＝ { pick() 今天哪一科, rule 先問誰（外掛可以加函式，回傳科目）, start() 直接打開今天那張, open() 打開抽屜 }
   放在會動首頁的外掛後面。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, $ = G.$, $$ = G.$$, el = G.el, One = window.One = { rule: [] }, now = null; // now＝現在這個首頁收起來的東西
  function hist() { return G.store.hist; }
  function other(s) { return s === 'cn' ? 'ma' : 'cn'; }
  One.pick = function () {
    var h = hist(), l = h.slice(-2), last = h[h.length - 1], i, r = '', q; for (i = 0; i < One.rule.length && !r; i++) { try { r = One.rule[i]() || ''; } catch (e) { r = ''; } } if (r) return r; if (last && last.lz && last.d === G.today) return last.s; /* 剛剛那張沒打贏：同一科再來 */
    q = $('.sub.ncell[data-s]') || $('.sub.xmHot[data-s]'); /* xmHot＝考完以後，先練卡住的那一題 */ if (q) return q.getAttribute('data-s'); if (!last) return 'cn';
    if (h.length > 4 && h.slice(-4).every(function (x) { return x.s === 'cn' || x.s === 'ma'; })) { r = ['na', 'so'].map(function (s) { var d = -1; h.forEach(function (x, j) { if (x.s === s) d = j; }); return [d, s]; }).sort(function (a, b) { return a[0] - b[0]; })[0][1]; if ($('.sub[data-s=' + r + ']')) return r; }
    r = l.length > 1 && l[0].s === l[1].s ? l[0].s : ''; /* 這一科連兩張了：換別科 */ if (G.back(last.s).length && last.s !== r) return last.s; q = ['cn', 'ma', 'na', 'so'].filter(function (s) { return s !== r && G.back(s).length; })[0]; return q || (last.s === 'cn' || last.s === 'ma' ? other(last.s) : 'cn');
  };
  /* 四年級首頁說「去叫醒他們」，網址會帶著 #cn、#ma……：今天還沒寫以前就推薦那一科 */
  var ask = (/^#(cn|ma|na|so)$/.exec(location.hash) || [])[1] || ''; if (ask) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
  One.rule.push(function () { return ask && !hist().some(function (h) { return h.d === G.today; }) ? ask : ''; });
  One.start = function () { var E = window.Exam, b = $('.o1H'); if (!b && window.Desk1 && Desk1.plan()) return; /* 期末考計畫今天那一張 */ if (!b && E && E.data.on && E.left() > 0) return G.home(); /* 快考試了：回到山上，從那裡出發 */ if (b) b.click(); else G.start(One.pick()); };

  /* ---------- 今天的那一張 ---------- */
  function hero(x, s) { // 把那一科的按鈕搬過來放大；裡面多一排睡著的隊員和「開始寫」
    var b = $('.sub[data-s=' + s + ']', x.app), z = x.naps.filter(function (o) { return o.s === s; }), n = z.length, big = innerWidth >= 700, box; if (!b) return null;
    now.at = b.nextSibling; now.par = b.parentNode; now.hero = b; b.classList.add('o1H'); b.classList.toggle('small', false); now.sm = s === 'na' || s === 'so';
    box = el('<div class="o1B"></div>'); box.appendChild(b);
    if (n) b.appendChild(el('<span class="o1Z">' + z.slice(0, big ? 4 : 3).map(function (o) { return '<i>' + G.nap(o) + '</i>'; }).join('') + '<em>' + (n > (big ? 4 : 3) ? '還有 ' + (n - (big ? 4 : 3)) + ' 個，' : '') + '睡在這張考卷裡</em></span>'));
    b.appendChild(el('<span class="o1S">開始寫</span>')); return box;
  }
  function back1() { var b = now.hero; if (!b) return; $$('.o1Z,.o1S', b).forEach(function (e) { e.remove(); }); b.classList.remove('o1H'); if (now.sm) b.classList.add('small'); now.par.insertBefore(b, now.at && now.at.parentNode === now.par ? now.at : null); }
  /* 漫畫：寫完才看得到的那一集，先說一句。上次那集還沒看的話，按了就演 */
  function tease() {
    var p = now.pv, t = p && $('.stPt b', p), k = p && $('.stPt small', p), nw = p && p.classList.contains('stNew'), b; if (!t) return null;
    b = el('<button type="button" data-go="tease" class="o1T' + (nw ? ' o1N' : '') + '"><i>' + (nw ? '▶' : '🔒') + '</i><span>' + (nw ? '上次的漫畫還沒看：' : '寫完、救完這張，就演' /* 要救完才演 */ + (/第/.test(k.textContent) ? k.textContent.replace(/^.*・\s*/, '') : '特別篇') + '：') + '<b>' + t.innerHTML + '</b></span></button>');
    b.onclick = function () { if (nw) return p.onclick(); F.snd('squeak'); G.anim($('i', b), [{ transform: 'none' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(14deg)' }, { transform: 'none' }], { duration: 300 }); }; return b;
  }

  /* ---------- 現在輪到哪一件 ---------- */
  function stage(x) {
    var sc = now.sc, sl = now.sl, st = $('.story', sl), env = $('.cast .who.env', sc), own = st && $('.btn', st), k = now.wait ? 'wait' : own ? 'own' : env ? 'env' : x.half ? 'half' : 'go', was = sc.getAttribute('data-o1'), e;
    if (k === was) return; sc.setAttribute('data-o1', k); if (k !== 'go' || !now.box) return; e = now.box;
    if (was && !F.calm) { G.anim(e, [{ transform: 'translateY(46px) scale(.94)', opacity: 0 }, { transform: 'translateY(-7px) scale(1.02)', opacity: 1, offset: 0.65 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); F.snd('page'); }
  }
  G.on('home', function (x) {
    now = null; var sc = $('.scene', x.app), sl = sc && $('.slip', sc), dk = sc && $('.desk', sc), sb, y, s, b, o; if (!sc || !dk || sc.classList.contains('xmR') || document.body.classList.contains('xmRs') || $('.xmRest,.xmRoom', sc)) return;
    sb = $('.subs', sc); if (x.did.length) return done(x, sc, sb); if (!sb && !sc.classList.contains('yS')) return;
    now = { sc: sc, sl: sl, pv: $('.stPv', sc), so: sl && $('.soon', sl), st: sc.classList.contains('stHas'), y: y = $('.yOne', sc) };
    /* 漫畫的大橫幅、「好久不見」拿下來（開抽屜再放回去）：招牌才有位子 */
    if (now.pv) { now.pv0 = now.pv.nextSibling; now.pv.remove(); } sc.classList.remove('stHas'); if (now.so) { now.so0 = now.so.nextSibling; now.so.remove(); sl.classList.remove('hs'); }
    if (sl) {
      s = y ? y.getAttribute('data-one') || ($('[data-one]', y) || sc).getAttribute('data-one') : ''; if (y) { now.yv = sb.style.display; sb.style.display = ''; } s = $('.sub.ncell', sc) ? $('.sub.ncell', sc).getAttribute('data-s') : s || One.pick();
      now.box = hero(x, s); if (now.box) sb.parentNode.insertBefore(now.box, sb); b = tease(); if (b && now.box) now.box.appendChild(b);
      if ($('.cast .who.env', sc) && !$('.story .btn', sl)) { b = el('<button type="button" class="btn big wide ready o1O" data-go="open">拆信</button>'); b.onclick = function () { var e = $('.cast .who.env', sc); if (!e || now && now.wait) return; now.wait = 1; stage(x); e.onclick(); }; sb.parentNode.insertBefore(b, sb); }
      o = new MutationObserver(function () { if (!sc.isConnected || !now || now.sc !== sc) return o.disconnect(); if ($('.cast .who.env', sc) || $('.cast .who.torn', sc)) return; if (now.t) return; now.wait = 1; stage(x); now.t = setTimeout(function () { if (!now || now.sc !== sc) return; now.wait = 0; stage(x); }, F.calm ? 200 : $('.npair', sl) ? 3900 : 1500); }); /* npair＝小偷的線索和他身上的擺在一起：留時間看清楚差在哪裡 */ /* 信拆開：頭目先跳出來講話，考卷再滑進來 */
      if ($('.cast .who.env', sc)) o.observe($('.cast', sc), { attributes: true, subtree: true, attributeFilter: ['class'] });
    }
    sc.classList.add('o1'); if (!hist().length) sc.classList.add('o1F'); b = el('<div class="o1D"><button type="button" data-go="drawer"><b>我想自己選</b><small>別科、別種考卷、我的東西</small></button></div>'); b.firstChild.onclick = One.open; dk.appendChild(b); now.dr = b; if (sl) stage(x); else sc.setAttribute('data-o1', 'yS');
  });
  /* 打開抽屜：全部放回原來的位置 */
  One.open = function () {
    var n = now, sc; if (!n || !n.sc.isConnected) return; sc = n.sc; F.snd('page'); back1(); if (n.box) n.box.remove(); $$('.o1O', sc).forEach(function (e) { e.remove(); }); n.dr.remove(); sc.classList.remove('o1', 'o1F'); sc.removeAttribute('data-o1');
    if (n.pv) sc.insertBefore(n.pv, n.pv0 && n.pv0.parentNode === sc ? n.pv0 : sc.firstChild); if (n.st) sc.classList.add('stHas'); if (n.so) { n.sl.insertBefore(n.so, n.so0 && n.so0.parentNode === n.sl ? n.so0 : null); n.sl.classList.add('hs'); } if (n.y) n.y.remove();
    sc.classList.add('o1P'); now = null; if (window.Desk1) return Desk1.open(sc); /* 三格抽屜 */ if (!F.calm) $$('.shelf,.plank,.subs', sc).forEach(function (e, i) { G.anim(e, [{ transform: 'translateY(' + (e.classList.contains('subs') ? 26 : -40) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 50, fill: 'backwards', easing: 'cubic-bezier(.2,1.3,.4,1)' }); });
  };
  /* 今天寫過了：四科收成一顆「再寫一張」 */
  function done(x, sc, sb) { if (window.Desk1 && sb && !$('.yOne', sc)) return Desk1.done(x, sc); /* 寫完一張也是一次一件事（desk1.js） */
    if (!sb || x.half || $('.yOne', sc)) return; var b = el('<button type="button" class="btn big wide o1M" data-go="more">再寫一張</button>'); sb.classList.add('o1Hd'); sb.parentNode.insertBefore(b, sb);
    b.onclick = function () { F.snd('page'); b.remove(); sb.classList.remove('o1Hd'); G.anim(sb, [{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' }); };
  }
})();
