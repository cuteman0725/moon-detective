/* =====================================================================
   期末考（考前作戰室 exam.js 的加大版；樣子在 final.css，class 都是 fn 開頭）
     便條紙「要考試了嗎？」→ 最上面「期末考」→ 月曆上點一天（最遠 35 天）→ 四科一起，不考的可以拿掉；範圍先幫他勾好（後半本已經教過的；還沒核對過學校的範圍，所以寫「不對再改」）
     首頁  還是那座山，一次只爬一科：今天輪到哪一科就是那一科的山。科目旁邊是這個星期的七格，點下去是整張月曆
     月曆  每天一格，寫那天做什麼（國語 8 字、數學 1 張）。做完蓋章；沒做的日子就空著，不補、不歸零、也不會排到後面去
     怎麼排 照日期算出來的，不看有沒有做完，所以永遠不會「越欠越多」：
            考前 8 天以前：一天 1 科（星期六 2 科），國語、數學多一點（ROUND）
            考前 7 天：國語模擬卷、考前 6 天：數學模擬卷（12～14 題，練過的和還沒練的都有）。考前 5 天社會、考前 4 天自然（22 題左右）
            考前 5～2 天：一天 2 科　前一天：只有一科 5 題，不打分數，做小抄（exam.js 原來的）　當天、考完：exam.js 原來的
     今天有兩科的：寫完第一科就算今天夠了，想寫第二科自己按
   怎麼接在 exam.js 上：每一科都是一份和 X.on 一樣的紀錄，X.on 指到今天那一科，所以山、出題、升一層全部用原來的。
     exam.js 只多了幾個「有期末考就問 Final」的地方
   存在 paperV1 的 exam.fin = { d 哪一天考, at 哪天設的, s:[考哪幾科], e:{ 科目: 和 exam.on 一樣的一份 }, log:{ 哪天:[寫了哪幾科] } }；
     exam.finOld = 剛按「沒有要考了」的那一次（z 哪天取消，三天內再設會接回來）。沒有 fin 就是原來選一科的考試
   給 exam.js 用：Final.mock() 今天是不是模擬卷、Final.prac() 這一科還有幾次、Final.plan() 後面會練到幾個、Final.dress(山) 換上月曆、Final.tab(面板) 設定面板上的入口、Final.bye() 收尾說明天做什麼
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = window.FX, E = window.Exam, X = E.data, B = window.REVIEW_BANK, $ = G.$, $$ = G.$$, el = G.el, ALL = ['cn', 'ma', 'na', 'so'], ROUND = ['cn', 'ma', 'na', 'cn', 'so', 'ma', 'cn', 'na', 'ma', 'so'], MAX = 35, WD = '日一二三四五六';
  function day() { return SRS.dayNum(); }
  function wd(t) { return ((t + 4) % 7 + 7) % 7; }
  function md(t) { var d = new Date(t * 864e5); return [d.getUTCMonth() + 1, d.getUTCDate()]; }
  function fin() { return X.fin && X.on ? X.fin : null; }
  if (X.fin && X.on && X.fin.e[X.on.s]) X.on = X.fin.e[X.on.s]; // 存檔裡是兩份一樣的，讀回來接成同一份

  /* ---------- 哪一天做什麼 ---------- */
  function table(f) { // { 哪天: [科目] }
    var o = {}, r = ROUND.filter(function (s) { return f.s.indexOf(s) >= 0; }), i = 0, t, n, k, l; function next() { return r[i++ % r.length]; }
    for (t = f.at; t < f.d; t++) {
      n = f.d - t; if (n === 1) { o[t] = [f.s.indexOf('cn') >= 0 ? 'cn' : f.s.indexOf('ma') >= 0 ? 'ma' : f.s[0]]; continue; }
      if (n === 7 && f.s.indexOf('cn') >= 0) { o[t] = ['cn']; continue; } if (n === 6 && f.s.indexOf('ma') >= 0) { o[t] = ['ma']; continue; } if (n === 5 && f.s.indexOf('so') >= 0) { o[t] = ['so']; continue; } if (n === 4 && f.s.indexOf('na') >= 0) { o[t] = ['na']; continue; }
      l = [next()]; if (n < 7 || wd(t) === 6) for (k = 0; k < 3 && l.length < 2; k++) { var s = next(); if (l.indexOf(s) < 0) l.push(s); } o[t] = l;
    } return o;
  }
  function mockOn(f, t, s) { var n = f.d - t; return n === 7 && s === 'cn' || n === 6 && s === 'ma' || n === 5 && s === 'so' || n === 4 && s === 'na'; }
  function daysOf(f, s, from) { var T = table(f), n = 0, t; for (t = from; t < f.d - 1; t++) if (T[t] && T[t].indexOf(s) >= 0) n++; return n; }
  function fresh(e) { return e.ks.filter(function (t) { return !e.g[t.k] && e.res[t.k] == null; }).length; } // 還沒練過的
  /* 月曆上的字：國語寫幾個字，其他寫一張 */
  function words(f) {
    var T = table(f), o = {}, left = f.e.cn ? fresh(f.e.cn) : 0, now = day(), t; for (t = f.at; t < f.d; t++) o[t] = (T[t] || []).map(function (s) {
      var n = f.d - t, k; if (n === 1) return [s, '5 題']; if (mockOn(f, t, s)) return [s, innerWidth < 600 ? '模擬' : '模擬卷', 1]; if (s !== 'cn') return [s, '1 張']; k = t < now ? 8 : Math.min(8, left); if (t >= now) left -= k; return [s, k > 2 ? k + ' 字' : '1 張'];
    }); return o;
  }
  function did(f, t) { return f.log[t] || []; }

  /* 今天爬哪一科的山：寫到一半的 → 剛寫完的留著（讓他看字走上去）→ 還沒寫的第一科 */
  function pickOne() {
    var f = X.fin, t = day(), l, s, h; if (!f) return; if (!X.on) { delete X.fin; G.save(); return; } l = table(f)[t] || [ALL.filter(function (s) { return f.e[s]; })[0]]; h = G.store.draft; if (h && h.d === t && h.x && h.x.ex && f.e[h.s]) s = h.s; else if (l.indexOf(X.on.s) >= 0 && f.e[X.on.s] === X.on && X.on.days[t]) s = X.on.s; else s = l.filter(function (k) { return !f.e[k].days[t]; })[0] || l[0];
    if (f.e[s] !== X.on) E.use(f.e[s]);
  }
  G.hooks.before.unshift(pickOne); pickOne();
  G.hooks.score.unshift(function () { var f = fin(), c = G.cur; if (!f || !c.x || !c.x.ex) return; var l = f.log[day()] = did(f, day()); if (l.indexOf(c.s) < 0) l.push(c.s); });

  /* ---------- 月曆 ---------- */
  var STAMP = '<svg class="fnSt" viewBox="0 0 60 60" aria-label="寫好了"><circle cx="30" cy="30" r="25" fill="none" stroke="#d8432b" stroke-width="6"/><path d="M18 31l9 9l16 -20" fill="none" stroke="#d8432b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function cell(f, W, t, small) {
    var now = day(), d = md(t), l = did(f, t), exam = t === f.d, w = t >= now && t < f.d ? W[t] || [] : l.map(function (s) { return [s, '']; });
    return '<div class="fnD' + (t === now ? ' fnNow' : '') + (exam ? ' fnEx' : '') + (t < now ? ' fnPast' : '') + (l.length ? ' fnOk' : '') + '"><time>' + (small ? WD[wd(t)] : d[1] === 1 || t === f.at ? d[0] + '/' + d[1] : d[1]) + '</time>' + (exam ? '<strong>考試</strong>' : w.map(function (x) { var ok = l.indexOf(x[0]) >= 0; return '<span class="fnS s-' + x[0] + (ok ? ' fnDn' : '') + '"><b>' + G.SUBJ[x[0]][0] + '<i>' + G.SUBJ[x[0]][1] + '</i></b>' + (ok ? STAMP : '<small>' + x[1] + '</small>') + '</span>'; }).join('')) + '</div>';
  }
  function month(f) { var W = words(f), a = f.at - wd(f.at), z = f.d + 6 - wd(f.d), h = '', t; for (t = 0; t < 7; t++) h += '<em>' + WD[t] + '</em>'; for (t = a; t <= z; t++) h += t < f.at || t > f.d ? '<div class="fnD fnNo"></div>' : cell(f, W, t); return '<div class="fnCal">' + h + '</div>'; }
  function week(f) { var W = words(f), t = day(), a = Math.min(t, f.d - 6), h = ''; a = Math.max(a, t - 6); for (var i = 0; i < 7; i++) h += a + i > f.d ? '<div class="fnD fnNo"></div>' : cell(f, W, a + i, true); return h; }
  function calendar() {
    var f = fin(); if (!f) return; var n = f.d - day(), c = Object.keys(f.log).length, p = Sheet.panel({ cls: 'fnP', close: true, html: '<h3>期末考，還有 ' + n + ' 天</h3><p class="fnSub">' + (c ? '蓋了 ' + c + ' 個章。' : '寫完一張就蓋一個章。') + '沒寫的日子空著就好，不用補。</p>' + month(f) + '<div class="btns"><button type="button" class="no">改日期和範圍</button><button type="button" class="yes">知道了</button></div>' }); F.snd('page');
    $('.yes', p.body).onclick = function () { p.close(); }; $('.no', p.body).onclick = function () { p.close(); setup(); };
  }

  /* ---------- 首頁那座山：換上這個星期的七格 ---------- */
  function dress(h) {
    var f = fin(), e = X.on, t = day(), n, L, nx, w, d, ok; if (!f) return; n = f.d - t; d = md(f.d); L = table(f)[t] || []; nx = L.filter(function (s) { return !f.e[s].days[t]; })[0];
    $('.xmT1 h2', h).textContent = '期末考　' + (n === 1 ? '明天' : d[0] + ' 月 ' + d[1] + ' 日'); $('.xmT1 p', h).innerHTML = e.days[t] ? '<b class="fnTg s-' + e.s + '" style="margin-left:0">' + G.SUBJ[e.s] + '</b>寫好了，蓋章！' : n === 1 ? '今晚寫 5 題就好，早點睡' : '今天爬<b class="fnTg s-' + e.s + '">' + G.SUBJ[e.s] + '</b>的山' + (mockOn(f, t, e.s) ? '，寫模擬卷！' : '');
    w = el('<button type="button" class="fnW" aria-label="打開月曆">' + week(f) + '</button>'); w.onclick = calendar; $('.xmWay', h).remove(); $('.xmTop', h).insertAdjacentElement('afterend', w); $('.xmEd', h).onclick = calendar; $('.xmEd', h).setAttribute('aria-label', '打開月曆');
    ok = $('.xmOk', h); if (ok) { var m = $('.xmMore', ok); if (m) m.remove(); if (nx) { m = el('<button type="button" class="btn fnNx">還想寫' + G.SUBJ[nx] + '</button>'); m.onclick = function () { F.snd('page'); E.use(f.e[nx]); G.home(); }; ok.appendChild(m); } }
  }
  /* 後面會練到幾個（給大人看的那一行、「後面還有幾批」用） */
  function plan(dl, quota, rest) { var f = fin(), s = X.on.s, k = daysOf(f, s, day() + 1), sum = dl ? dl.n || 0 : 0, far = 0, q, r = rest; while (k-- > 0) { q = quota(s, r, 4, k + 1); r -= q; sum += q; if (q) far++; } return { o: [], sum: sum, rest: r, far: far }; }
  function bye() { var f = fin(), t = day() + 1, w = words(f)[t]; return t >= f.d ? '' : '明天' + (w && w.length ? '爬' + w.map(function (x) { return G.SUBJ[x[0]] + (x[2] ? '（模擬卷）' : ''); }).join('、') + '的山！' : '見！') + '<br>月曆蓋好今天的章了。'; }

  /* ---------- 設期末考 ---------- */
  function scope(s) { // 後半本教過的
    var us = B.units.filter(function (u) { return u.s === s && !/^cnq/.test(u.k) && !u.later; }).map(function (u) { return u.k; }); return us.slice(Math.floor(us.length / 2));
  }
  function nm(k) { var u = B.units.filter(function (x) { return x.k === k; })[0], m = /^(第\s*[\d一二三四五六七八九十]+\s*(?:課|單元))\s*(.*)$/.exec(u.name); return { a: m ? m[1].replace(/\s/g, '') : '', b: m ? m[2] : u.name.replace(/（.*）/, ''), later: u.later }; }
  function some(l) { if (!l.length) return '還沒選'; var a = l.map(nm), x = a[0].a; return x && a.every(function (o) { return o.a; }) ? '第 ' + a.map(function (o) { return o.a.replace(/第|課|單元/g, ''); }).join('、') + (/課/.test(x) ? ' 課' : ' 單元') : a[0].b + (a.length > 1 ? ' … ' + a[a.length - 1].b + '（' + a.length + ' 個）' : ''); }
  function setup() {
    var was = X.fin || (X.finOld && day() - X.finOld.z < 4 ? X.finOld : null), edit = !!X.fin, t = day(), d = edit ? was.d : 0, on = {}, U = {}, p, a = t - wd(t), h = '', i, z = t + MAX; ALL.forEach(function (s) { on[s] = !was || was.s.indexOf(s) >= 0; U[s] = was && was.e[s] ? was.e[s].u.slice() : scope(s); });
    for (i = 0; i < 7; i++) h += '<em>' + WD[i] + '</em>'; for (i = a; i <= z + 6 - wd(z); i++) h += i <= t || i > z ? '<span class="fnO">' + (i === t ? '今天' : '') + '</span>' : '<button type="button" data-d="' + i + '">' + (md(i)[1] === 1 || i === t + 1 ? '<small>' + md(i)[0] + '月</small>' : '') + md(i)[1] + '</button>';
    p = Sheet.panel({ cls: 'fnP fnSet', close: true, html: '<h3>' + (edit ? '改一下期末考' : '期末考') + '</h3><div class="fnA"><h4>哪一天開始考？</h4><div class="fnPk">' + h + '</div><h4>考哪幾科？<small>範圍先幫你勾好，不對再改</small></h4><div class="fnL">' + ALL.map(function (s) { return '<div class="fnR" data-r="' + s + '"><button type="button" class="fnTk s-' + s + '" data-s="' + s + '">' + G.SUBJ[s] + '</button><span></span><button type="button" class="fnEd" data-e="' + s + '">改</button></div>'; }).join('') + '</div></div><div class="fnB"></div><div class="btns"><button type="button" class="no">' + (edit ? '沒有要考了' : '先不要') + '</button><button type="button" class="yes">' + (edit ? '改好了！' : '貼上去！') + '</button></div>' });
    var A = $('.fnA', p.body), Q = $('.fnB', p.body), no = $('.no', p.body), yes = $('.yes', p.body), at = '';
    function ready() { return d > t && ALL.some(function (s) { return on[s]; }) && ALL.every(function (s) { return !on[s] || U[s].length; }); }
    function draw() {
      $$('[data-d]', A).forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-d') === d); }); ALL.forEach(function (s) { var r = $('[data-r=' + s + ']', A); r.classList.toggle('on', on[s]); $('span', r).textContent = on[s] ? some(U[s]) : '不考'; $('.fnEd', r).disabled = !on[s]; });
      A.hidden = !!at; Q.hidden = !at; no.hidden = !!at; yes.textContent = at ? '好了' : edit ? '改好了！' : d ? '貼上去！' : '先選日期'; yes.disabled = at ? !U[at].length : !ready();
    }
    function units(s) { at = s; Q.innerHTML = '<h4>' + G.SUBJ[s] + '考哪裡？</h4><div class="fnU">' + B.units.filter(function (u) { return u.s === s; }).map(function (u) { var n = nm(u.k); return '<button type="button" data-u="' + u.k + '" class="' + (U[s].indexOf(u.k) >= 0 ? 'on' : '') + '"><i></i><span>' + (n.a ? '<b>' + n.a + '</b>' : '') + n.b + (n.later ? '<small>還沒教</small>' : '') + '</span></button>'; }).join('') + '</div>'; $$('[data-u]', Q).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-u'), i = U[s].indexOf(k); F.snd('pencil'); if (i < 0) U[s].push(k); else U[s].splice(i, 1); b.classList.toggle('on', i < 0); draw(); }; }); draw(); }
    $$('[data-d]', A).forEach(function (b) { b.onclick = function () { F.snd('tick'); d = +b.getAttribute('data-d'); draw(); }; }); $$('[data-s]', A).forEach(function (b) { b.onclick = function () { var s = b.getAttribute('data-s'); F.snd('tick'); on[s] = !on[s]; draw(); }; }); $$('[data-e]', A).forEach(function (b) { b.onclick = function () { F.snd('page'); units(b.getAttribute('data-e')); }; }); draw();
    no.onclick = function () { p.close(); if (!edit) return; X.finOld = X.fin; X.finOld.z = t; delete X.fin; X.on = null; E.use(null); G.save(); E.sync(); G.home(); };
    yes.onclick = function () { if (at) { at = ''; F.snd('pop'); draw(); return; } if (!ready()) return; put(was, d, ALL.filter(function (s) { return on[s]; }), U); F.snd('stamp'); p.close(); G.home(); };
  }
  function put(was, d, l, U) {
    var t = day(), one = [X.on, X.old].filter(function (o) { return o && !X.fin; }), f = { d: d, at: was ? was.at : t, s: l, e: was ? Object.assign({}, was.e) : {}, log: was ? was.log : {} }; if (f.at >= d) f.at = t;
    l.forEach(function (s) {
      var o = was && was.e[s] || one.filter(function (x) { return x.s === s; })[0], u = B.units.filter(function (x) { return U[s].indexOf(x.k) >= 0; }).map(function (x) { return x.k; }), n = { s: s, d: d, u: u, at: o ? o.at : t, ks: [], res: o && o.res || {}, g: o && o.g || {}, ms: o && o.ms || {}, days: o && o.days || {}, bt: o ? o.bt : null, ev: o ? o.ev : null, seen: o && o.u.join() === u.join() ? o.seen : null, card: null };
      if (o && o.d === d) { n.card = o.card; n.cd = o.cd; n.fam = o.fam; } n.mx = s === 'cn' ? Math.max(24, Math.min(96, daysOf(f, s, t) * 8)) : 0; n.ks = E.wall(n); f.e[s] = n;
    });
    X.fin = f; delete X.finOld; delete X.old; X.on = f.e[l[0]]; E.use(X.on); pickOne(); G.save(); E.sync();
  }
  /* 原本那個面板（選一科、7 天內）最上面的入口 */
  function tab(p) { var b = el('<button type="button" class="fnGo"><b>期末考</b><span>四科一起，最遠一個月後</span><i>›</i></button>'); $('h3', p.body).insertAdjacentElement('afterend', b); b.onclick = function () { F.snd('page'); p.close(); setup(); }; }

  setTimeout(E.sync, 0); /* exam.js 比這個檔先載入，那時候還不知道是期末考 */
  window.Final = { on: function () { return !!fin(); }, mock: function () { var f = fin(); return !!f && mockOn(f, day(), X.on.s) && !X.on.days[day()]; }, prac: function () { return Math.max(1, daysOf(fin(), X.on.s, day())); }, plan: plan, dress: dress, tab: tab, bye: bye, setup: setup, calendar: calendar, table: table, put: put, words: words /* 小日曆要用 */ };
})();
