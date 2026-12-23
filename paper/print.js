/* =====================================================================
   印一張（真的 A4 考卷，用鉛筆寫；寫完回來，隊長抽考 5 題）。給大人用的工具，考試前、週末用。樣子在 print.css。
   入口：Print.open()（現在放在「給爸媽」那一頁下面，之後也會放進「換個玩法」）。首頁沒有自己的按鈕。
         Print.news() → { t: '寫完了？', n: 幾張 }：有印了還沒抽考的；沒有就是 null
   怎麼玩
     1. 印一張：選一科 → 頭目把考卷塞進印表機，自己也被捲進去，印在考卷角落（線稿，寫完可以塗顏色）→ 按「印出來」（window.print，A4 直式）
        第 1 頁是考卷（姓名欄空白、大題、配分、平板編號），第 2 頁是給大人的答案（可以選不要印，之後也可以只印答案）
     2. 孩子用鉛筆寫在紙上，大人照答案頁改。紙上對幾題，平板不管，也不會問
     3. 寫完回來：挑剛剛那一張的編號 → 紙翻過去蓋著 → 隊長從那一張抽 5 題（先抽他容易錯的），在平板上再寫一次
        就是一張 5 題的小考卷：平板自己改，走平常的決戰和訂正。分數是這 5 題的分數，隊員也只有這 5 題寫對的。**沒有自己按「對」的地方**
     4. 收尾：合體巨人戴紙帽、射紙飛機；這 5 題寫對的隊員從這裡開始穿紙盔甲
   紙盔甲：抽考寫對的隊員、抽考那天的隊長才有（紙帽＋紙盾），以後在桌上、名冊、合體都看得到。

   怎麼接進原本的流程（app.js 沒有改）
     Game.paper 換成從印過的那一張抽出來的 5 題，其他照舊。這張考卷上不出花樣（搗蛋、星星、翻面）和收尾前的大場面，因為孩子已經寫完一整張紙了
     抽到一半離開：和平常的考卷一樣可以接著寫（題目從 list 裡那一張拿，抽哪 5 題記在 pk）。抽考以前寫到一半的平板考卷先放在 hold，考完還回去
   存在 paperV1 的 print = {
     no      印到第幾張（平板編號）
     list[]  還沒抽考的，最多 3 張 { no, s 科目, d 哪天印的, p 整張題目（P.thaw 看得懂，多留算式和解說）, pk 抽到第幾題 [5 個] }
     hold    抽考以前，平板上寫到一半的那一張草稿（和 store.draft 一樣的東西），考完就還回去
     wear    { 隊員 key: 哪天拿到紙盔甲 }　　typed { 隊員 key: 1 } 以前身體是印刷字的隊員（現在不會再有新的）　　cap 隊長哪天戴紙帽
     ans     1＝不要印答案那一頁 }
     以前有的 how（'nb'＝抄在作業本上）、at、m 不用了：打開的時候 how 是 'nb' 的直接收掉，印的那幾張留著，改成抽考。
   hist[].k = 'print'。
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, P = Paper, S = Sheet, F = FX, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', CN = '一二三四五六七八九十'.split('');
  var D = G.store.print = G.store.print || { no: 0, list: [], wear: {}, typed: {} }, now = null; // now＝等一下要抽考的那一張
  D.list = (D.list || []).filter(function (r) { return r.how !== 'nb'; }); D.list.forEach(function (r) { delete r.how; delete r.at; delete r.m; delete r.t1; }); // 以前抄在作業本上的收掉，自己按對錯的紀錄也不要了
  function no3(n) { return ('00' + n).slice(-3); }
  function pt(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

  /* ---------- 出題：跟著今天的考卷種類換比重 ---------- */
  function T(type, n, pts, x) { return Object.assign({ type: type, n: n, pts: pts }, x); }
  var W0 = { word: false }, W1 = { word: true }, V = { word: false, calc: 'v' }; // V＝可以寫直式的
  var PLAN = {
    cn: { quiz: [T('zi', 8, 5), T('yin', 4, 4), T('gai', 4, 6), T('tian', 2, 10)], gai: [T('zi', 7, 5), T('yin', 3, 4), T('gai', 6, 7), T('tian', 1, 11)], book: [T('zi', 10, 6), T('yin', 3, 5), T('gai', 3, 8)] },
    ma: { quiz: [T('num', 4, 13, V), T('num', 2, 17, W1), T('sel', 1, 14)], col: [T('num', 6, 14, V), T('num', 1, 16, W1)], word: [T('num', 2, 12, V), T('num', 4, 19, W1)] },
    na: { quiz: [T('fill', 5, 12), T('sel', 5, 8)] }, so: { quiz: [T('fill', 5, 12), T('sel', 5, 8)] }
  };
  function build(s) {
    var pl = PLAN[s], k = window.Kinds && Kinds.of(s), st = SRS.load(), seed = Math.floor(Math.random() * 1e9) + 1; P.first = G.back(s).map(function (r) { return { id: r.id, as: r.as }; });
    pl = pl[k] || pl.quiz; try { var pp = P.build(st, s, pl, SRS.dayNum(), seed); if (s === 'ma' && pp.items.length < pl.reduce(function (a, x) { return a + x.n; }, 0)) pp = P.build(st, s, [T('num', pl[0].n, pl[0].pts, W0)].concat(pl.slice(1)), SRS.dayNum(), seed); return pp; /* 能寫直式的不夠，就放別的計算題 */ } finally { P.first = null; }
  }
  /* 整張題目存起來：過幾天再改，題目還是一模一樣（卡片和函式不存，拿出來再接回去） */
  function pack(pp) { return { s: pp.s, secs: pp.secs.map(function (c) { return { type: c.type, word: c.word, pts: c.pts, bank: c.bank || undefined, items: c.items.map(function (it) { var o = Object.assign({}, it); delete o.card; delete o.Q; delete o.dg; return o; }) }; }) }; }
  function issue(s, how, pp) { // how 只剩 'a4'，不用存
    var r = { no: ++D.no, s: s, d: SRS.dayNum(), p: pack(pp) }; D.list.push(r); while (D.list.length > 3) D.list.shift(); G.save(); return r;
  }
  /* 收掉要按兩次：寫好的紙還沒抽考，不小心碰一下就沒了太可惜 */
  function sure(b) { if (b._y) return false; b._y = 1; b.textContent = D.list.length > 1 ? D.list.length + ' 張都收掉？' : '真的要收掉？'; F.bump(b, 1.08); return true; }
  function drop(r) { D.list = D.list.filter(function (x) { return x !== r; }); G.save(); }
  function all(r) { return r.p.secs.reduce(function (a, c) { return a.concat(c.items.map(function (it) { return { it: it, sec: c }; })); }, []); }

  /* ---------- 印在紙上的樣子 ---------- */
  var SEC = {
    zi: ['看注音寫國字', '把國字寫在格子裡'], yin: ['寫注音', '幫框起來的字寫注音，不要忘了聲調'], gai: ['改錯字', '圈出錯字，把正確的字寫在格子裡'], tian: ['選字填寫', '選出正確的字，寫在格子裡'],
    sel: ['選選看', '把正確的號碼寫在括號裡'], fill: ['填充題', '從框框裡選出正確的語詞'], num: ['算算看', '在空白的地方寫直式'], word: ['應用題', '算式、答案、單位都要寫']
  };
  function line(it) { // 線稿：黑白印也清楚，孩子可以塗顏色
    return it.replace(/fill="(#[0-9a-f]{3,6})"/gi, function (m, c) { return dark(c) ? 'fill="#111"' : 'fill="#fff"'; }).replace(/stroke="(#[0-9a-f]{3,6})"/gi, function (m, c) { return dark(c) ? 'stroke="#111"' : 'stroke="#aaa"'; });
  }
  function dark(c) { c = c.slice(1); if (c.length === 3) c = c.replace(/./g, '$&$&'); return parseInt(c.slice(0, 2), 16) + parseInt(c.slice(2, 4), 16) + parseInt(c.slice(4, 6), 16) < 210; }
  function q4(it, n) {
    var no = '<b class="prNo">' + n + '.</b>', hit = false;
    if (it.type === 'zi') return '<div class="prQ prV">' + no + it.text.split('').map(function (c) { return c === it.c ? '<span class="prC"><i class="prB"></i>' + P.zyHTML(it.zy) + '</span>' : '<span class="prCh">' + c + '</span>'; }).join('') + '</div>';
    if (it.type === 'yin') return '<div class="prQ prV">' + no + it.text.split('').map(function (c) { if (c === it.c && !hit) { hit = true; return '<span class="prC"><span class="prCh prHot">' + c + '</span><i class="prB prZ"></i></span>'; } return '<span class="prCh">' + c + '</span>'; }).join('') + '</div>';
    if (it.type === 'gai') return '<div class="prQ prH prGai">' + no + '<span class="prT">' + it.parts.join('') + '</span><i class="prB"></i></div>';
    if (it.type === 'tian') return '<div class="prQ prH">' + no + '<span class="prT">' + it.q.replace(/<span class="blank">＿+<\/span>|＿+/, '<i class="prB"></i>') + '　（' + it.opts.join('・') + '）</span></div>';
    if (it.type === 'sel') return '<div class="prQ prH"><span class="prPar">（　　）</span>' + no + '<span class="prT">' + it.q + '<span class="prOp">' + it.opts.map(function (o, i) { return '<span>' + '①②③④'[i] + ' ' + o + '</span>'; }).join('') + '</span></span></div>';
    if (it.type === 'fill') return '<div class="prQ prH">' + no + '<span class="prT">' + it.q + '</span><span class="prBs">' + it.boxes.map(function () { return '<i class="prB"></i>'; }).join('') + '</span></div>';
    return '<div class="prQ prN' + (it.word ? ' prW' : '') + (it.word || it.calc ? '' : ' prFlat') + '"><div>' + no + '<span class="prT">' + it.q + '</span></div><div class="prWk">' + (it.word ? '<em>算式</em>' : '') + '</div><div class="prAn">答：' + it.boxes.filter(function (b) { return !b.isUnit; }).map(function (b) { return (b.pre || '') + '<u></u>' + (b.unit || ''); }).join('') + (it.unit ? '<small>（要寫單位）</small>' : '') + '</div></div>';
  }
  function ans(it) { return it.type === 'sel' ? '①②③④'[it.a] : it.type === 'gai' ? it.wrong + '→' + it.ans : it.expr ? it.expr.show + '，答 ' + it.boxes[0].want + ' ' + (it.unit || it.boxes[0].unit || '') : it.type === 'num' ? it.boxes.map(function (b) { return (b.pre || '') + b.want + (b.unit || ''); }).join('、') : it.ans; }
  function heads(secs, f) { return secs.map(function (c, i) { var h = SEC[c.word ? 'word' : c.type], sum = c.items.reduce(function (a, x) { return a + x.pts; }, 0), same = c.items.every(function (x) { return x.pts === c.items[0].pts; }); return f(c, CN[i] + '、' + h[0], h[1], (same ? '每題 ' + c.items[0].pts + ' 分，' : '') + '共 ' + sum + ' 分'); }).join(''); }
  function pages(r, lead, key) { // key：只印答案那一頁
    var sj = P.SUBJ[r.s], b = Object.assign({}, lead);
    var one = '<section class="prPage"><div class="prIn"><header class="prHd"><div class="prTt"><h1>四年級' + sj + '考卷</h1><p>姓名：<u></u>日期：<s></s>月<s></s>日</p></div><div class="prSc"><span>得分</span></div></header>'
      + heads(r.p.secs, function (c, t, d, pts) { return '<div class="prSec prS-' + (c.word ? 'word' : c.type) + '"><h2>' + t + '<small>：' + d + '。（' + pts + '）</small></h2>' + (c.bank ? '<div class="prBank">' + c.bank.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' : '') + '<div class="prIt" style="--c:' + (c.items.length > 8 ? Math.ceil(c.items.length / 2) : 8) + '">' + c.items.map(function (it, i) { return q4(it, i + 1); }).join('') + '</div></div>'; })
      + '</div><footer class="prFt"><p><b>平板編號 ' + no3(r.no) + '</b><br>寫完，打開平板按「給爸媽」，<br>隊長在裡面等著抽考 5 題。</p><q>可惡，我被印在紙上了！<br>寫完，幫我塗顏色。</q><i>' + line(Mon.svg(b, 'angry', { crown: true, still: true, belly: '' })) + '</i></footer></section>';
    var two = '<section class="prPage prKey"><h1>給大人：答案 <small>' + sj + '　平板編號 ' + no3(r.no) + '</small></h1><p>這一頁先收起來，不要讓孩子看到。</p>'
      + heads(r.p.secs, function (c, t) { return '<h2>' + t + '</h2><ol class="' + (c.word ? 'prLong' : '') + '">' + c.items.map(function (it, i) { return '<li><span>' + (i + 1) + '.</span> ' + ans(it) + '</li>'; }).join('') + '</ol>'; })
      + '<div class="prHow"><h2>怎麼改</h2><p>1. 孩子寫完，大人拿紅筆照這一頁改。改到幾分，平板不會問。</p><p>2. 再請他打開平板，按首頁左上角「給爸媽」→「紙考卷寫完了？」，把紙翻過去蓋著。</p><p>3. 隊長從這一張抽 5 題，在平板上再寫一次，平板自己改；寫錯的會帶他訂正。</p></div></section>';
    return key ? two : one + (D.ans ? '' : two);
  }
  /* 字和格子放大到剛好一頁（太長就縮小），一定要剛好一頁 */
  function lay(host) {
    var pg = $('.prPage', host), inn = $('.prIn', host), max = 1016, h, z = 1.75, n = 0; if (!inn) return; inn.style.transition = 'none'; /* 有開「減少動態效果」的時候，過場會讓量到的高度慢半拍 */ inn.style.zoom = z; /* 先放大，一直縮到剛好一頁：格子越大越好寫 */
    while (n++ < 40 && (h = inn.getBoundingClientRect().height + $('.prFt', host).offsetHeight) > max) { z -= 0.03; inn.style.zoom = z.toFixed(2); } pg.setAttribute('data-z', z.toFixed(2));
  }
  function paper(r, key) { // 放進看不到的地方，只有列印的時候出現
    var a = $('#prA4'); if (a) a.remove(); a = el('<div id="prA4"></div>'); a.innerHTML = pages(r, G.boss(r.d), key); document.body.appendChild(a); a.className = 'prMeasure'; lay(a); a.className = ''; return a;
  }
  function print(r, key) { var a = paper(r, key), t = a.textContent; F.snd('page'); function go() { window.print(); } var f = document.fonts && document.fonts.load ? document.fonts.load('700 20px PaperKai', t.slice(0, 200)) : Promise.resolve(); return Promise.race([f, F.wait(1500)]).then(function () { a.className = 'prMeasure'; lay(a); a.className = ''; go(); }, go); }
  /* ---------- 印表機 ---------- */
  function printer(cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 240 150" aria-hidden="true">' + pt('M52 44L62 8H178L188 44Z', '#cfc3f2', 6) + pt('M74 40L80 18H160L166 40Z', '#fffdf7', 4) + pt('M18 60Q18 42 36 42H204Q222 42 222 60V120Q222 136 206 136H34Q18 136 18 120Z', '#8a78d8', 6) + pt('M34 58H206', 0, 5, '#b8aaf0') + '<circle cx="190" cy="76" r="8" fill="#5fd4a8" stroke="' + INK + '" stroke-width="4"/><circle cx="166" cy="76" r="8" fill="#ffc93c" stroke="' + INK + '" stroke-width="4"/>' + pt('M40 104H200V116H40Z', INK, 4) + '</svg>'; }
  var PAGE = '<svg viewBox="0 0 60 80" aria-hidden="true">' + pt('M4 4H56V76H4Z', '#fffdf7', 5) + pt('M13 16H40', 0, 4) + pt('M12 28h10v10h-10ZM26 28h10v10h-10ZM40 28h8v10h-8Z', '#fff', 2.4) + pt('M12 50H48M12 60H38', 0, 3, '#b9b2a3') + '</svg>';

  /* ---------- 入口：沒有等著抽考的就直接去印；有就先問寫完了沒 ---------- */
  G.on('home', function () { now = null; mates(); });
  function news() { return D.list.length ? { t: '寫完了？', n: D.list.length } : null; }
  function open() { F.snd('page'); if (!D.list.length) room(); else if (D.list.length > 1) pick(); else ready(D.list[0]); }
  function tail(p) { $('.prNew', p.body).onclick = function () { p.close(); room(); }; $('.prBin', p.body).onclick = function () { if (sure(this)) return; D.list = []; G.save(); p.close(); G.home(); }; }
  var TAIL = '<button type="button" class="prLk prNew">印一張新的</button><button type="button" class="prLk prBin">不寫了，收掉</button>';
  function pick() {
    var p = S.panel({ close: true, cls: 'prPick', html: '<h3>哪一張寫完了？</h3><div class="prRows">' + D.list.slice().reverse().map(function (r) { return '<button type="button" class="prRow" data-r="' + r.no + '"><i>' + PAGE + '<em>' + no3(r.no) + '</em></i><b>' + P.SUBJ[r.s] + '<small>' + G.dayName(r.d) + '印的</small></b><span>寫完了</span></button>'; }).join('') + '</div>' + TAIL.replace('不寫了，', '這 ' + D.list.length + ' 張都不寫了，') });
    $$('.prRow', p.body).forEach(function (b) { b.onclick = function () { var r = D.list.filter(function (z) { return z.no === +b.getAttribute('data-r'); })[0]; if (!r) return; p.close(); ready(r); }; }); tail(p);
  }
  /* 抽考以前：看一眼編號對不對，把紙蓋起來 */
  function ready(r) {
    var p = S.panel({ close: true, cls: 'prPick', html: '<div class="prSet"><i>' + PAGE + '<em>' + no3(r.no) + '</em></i><span class="prCp">' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</span></div><h3>寫完了？隊長抽考 5 題！</h3><p>紙的下面，編號是 <b>' + no3(r.no) + '</b> 嗎？<br>是的話，把紙<b>翻過去蓋著</b>，再寫一次。</p><div class="btns"><button type="button" class="no">還沒寫完</button><button type="button" class="yes">蓋好了，開始！</button></div><div class="prMo">' + (D.list.length > 1 ? '' : TAIL) + '<button type="button" class="prLk prRe">再印一次</button><button type="button" class="prLk prKe">給大人：只印答案</button></div>' });
    if (D.list.length < 2) tail(p); $('.no', p.body).onclick = function () { p.close(); }; $('.yes', p.body).onclick = function () { p.close(); mark(r); }; $('.prRe', p.body).onclick = function () { print(r); }; $('.prKe', p.body).onclick = function () { print(r, 1); };
  }

  /* ---------- 印表機房：選科目 → 頭目塞考卷，自己也被捲進去 ---------- */
  function room() {
    G.clean(); G.go('home'); G.deep(); G.bar('印一張考卷', true); var b = G.boss(G.today), app = $('#app'), busy = false;
    app.innerHTML = '<div class="prRoom"><div class="prSay"><b>用真的鉛筆寫！</b><span>寫完回來，隊長抽考 5 題，隊員會穿<u>紙盔甲</u>。</span></div><div class="prStage"><div class="prBoss">' + Mon.svg(b, 'smirk', { crown: true }) + '</div><div class="prMach">' + printer() + '</div><div class="prSlot"><div class="prOut"></div></div></div><div class="prSubs">' + ['cn', 'ma', 'na', 'so'].map(function (s) { return '<button type="button" class="sub s-' + s + '" data-p="' + s + '"><b>' + P.SUBJ[s] + '</b></button>'; }).join('') + '</div></div>'; scrollTo(0, 0);
    var R = $('.prRoom', app), boss = $('.prBoss', R), mach = $('.prMach', R); G.anim(boss, [{ transform: 'translateY(-160px)' }, { transform: 'scale(1.15,.8)', offset: 0.8 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' }).then(function () { if (boss.isConnected) G.sayAt(boss, '要印哪一科？我幫你塞！', 2200); });
    $$('[data-p]', R).forEach(function (x) { x.onclick = async function () {
      if (busy) return; busy = true; var s = x.getAttribute('data-p'), pp = build(s), tmp = { no: D.no + 1, s: s, d: G.today, p: pack(pp) }; $$('.bub').forEach(function (z) { z.remove(); }); $('.prSubs', R).classList.add('off'); R.classList.add('busy');
      function gone() { return !R.isConnected; }
      F.snd('page'); boss.innerHTML = Mon.svg(b, 'chew', { crown: true }) + '<i class="prHold">' + PAGE + '</i>'; await G.anim(boss, [{ transform: 'none' }, { transform: 'translateY(-46px) rotate(-6deg)', offset: 0.5 }, { transform: 'translateY(6px) scale(1.1,.86)' }], { duration: 420 }); if (gone()) return;
      Mon.mood(boss, 'scared'); F.snd('chomp'); G.sayAt(boss, '咦？牠咬住我了——', 900); F.shake(mach, 8); await F.wait(F.calm ? 100 : 520); if (gone()) return; F.snd('swish');
      await G.anim(boss, [{ transform: 'none' }, { transform: 'scale(.7,1.2) rotate(8deg)', offset: 0.4 }, { transform: 'translateY(110px) scale(.18,1.1)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); if (gone()) return; boss.style.visibility = 'hidden'; $$('.bub').forEach(function (z) { z.remove(); }); F.snd('gulp'); R.classList.add('chew');
      var out = $('.prOut', R); out.innerHTML = pages(tmp, b); lay(out); var k = out.parentNode.clientWidth / 718, H = $('.prPage', out).offsetHeight * k; out.style.transform = 'scale(' + k.toFixed(4) + ')'; out.parentNode.style.height = Math.ceil(H) + 'px';
      var tk = setInterval(function () { if (gone() || !R.classList.contains('chew')) return clearInterval(tk); F.snd('squeak'); }, 170); await G.anim(out.parentNode, [0, 1, 2, 3, 4, 5].map(function (i) { return { height: Math.round(H * i / 5) + 'px', easing: 'cubic-bezier(.3,0,.2,1)' }; }), { duration: 1000 }); if (gone()) return; R.classList.remove('chew', 'busy'); F.snd('stamp');
      var ln = $('.prFt i', out); F.bump(ln, 1.6); R.classList.add('done');
      $('.prSay', R).innerHTML = '<b>牠把自己印進去了！</b><span>' + P.SUBJ[s] + '　平板編號 ' + no3(tmp.no) + '</span>'; $('.prSubs', R).outerHTML = '<div class="prDo"><button type="button" class="btn big ready" id="prGo">印出來</button><p>給爸媽：A4 直式。<label><input type="checkbox" id="prAns"' + (D.ans ? '' : ' checked') + '> 第 2 頁印答案</label></p></div>';
      $('#prAns').onchange = function () { D.ans = this.checked ? 0 : 1; G.save(); };
      $('#prGo').onclick = async function () { var r = issue(s, 'a4', pp); await print(r); if (gone()) return; F.snd('up'); $('.prDo', R).innerHTML = '<button type="button" class="btn big ready" id="prOk">印好了，去寫！</button><button type="button" class="btn" id="prRe">再印一次</button><p>寫完回來，按首頁左上角「給爸媽」，<br>再按「紙考卷寫完了？」。平板會記得這一張。</p>'; $('#prRe').onclick = function () { print(r); }; $('#prOk').onclick = function () { G.home(); }; };
    }; });
  }
  /* ---------- 隊長抽考 5 題 ---------- */
  /* 先抽這孩子容易錯的：昨天寫錯的 → 以前錯過的 → 還不熟的。同一大題最多 3 題，應用題最多 2 題 */
  function choose(r) {
    if (r.pk && r.pk.length) return r.pk; var C = SRS.load().cards, rev = {}, n = {}, l, o = []; G.bag.rev.forEach(function (x) { rev[x.id] = 1; });
    l = all(r).map(function (x, i) { var c = C[x.it.id]; return { i: i, t: x.sec.word ? 'word' : x.it.type, k: (rev[x.it.id] ? 60 : 0) + (c ? Math.min(5, c.ng || 0) * 8 + Math.max(0, 4 - (c.b || 0)) * 3 : 10) + (i * 37 + r.no * 53) % 11 / 2 }; }).sort(function (a, b) { return b.k - a.k; });
    l.forEach(function (x) { if (o.length < 5 && (n[x.t] || 0) < (x.t === 'word' ? 2 : 3)) { n[x.t] = (n[x.t] || 0) + 1; o.push(x.i); } }); l.forEach(function (x) { if (o.length < 5 && o.indexOf(x.i) < 0) o.push(x.i); });
    r.pk = o.sort(function (a, b) { return a - b; }); G.save(); return r.pk;
  }
  function five(r) {
    var pp = P.thaw(r.p), pk = choose(r), k = 0, pts = Math.floor(100 / pk.length); pp.secs.forEach(function (c) { c.items = c.items.filter(function () { return pk.indexOf(k++) >= 0; }); c.pts = pts; c.items.forEach(function (it) { it.pts = pts; it.card = it.card || G.bankCard(it.id); }); });
    pp.secs = pp.secs.filter(function (c) { return c.items.length; }); pp.items = pp.secs.reduce(function (a, c) { return a.concat(c.items); }, []); return pp;
  }
  function find(no, s) { return D.list.filter(function (r) { return r.no === no && r.s === s; })[0] || null; }
  function mark(r) {
    var d = G.store.draft, on = d && d.d === G.today; if (on && d.k === 'print' && d.seed === r.no) return G.start(r.s, d); // 抽考寫到一半：接著寫
    D.hold = on && d.k !== 'print' ? d : D.hold && D.hold.d === G.today ? D.hold : null; now = r; G.start(r.s, null);
  }
  var paper0 = G.paper; G.paper = function (o) {
    var h = o.half, r = now; now = null; if (h) r = h.k === 'print' ? find(h.seed, h.s) : null; if (!r) return paper0 ? paper0(o) : null;
    return { k: 'print', seed: r.no, list: null, half: h, title: '隊長抽考', paper: five(r), sheet: { cls: 'prSheet', title: '隊長抽考 5 題', sub: P.SUBJ[r.s] + '　平板編號 ' + no3(r.no) } };
  };
  (G.hooks.write = G.hooks.write || []).unshift(function (x) { // 排最前面：先說好這張不出花樣
    var me = x.cur; if (me.kind !== 'print') return; me.pr = find(me.seed, me.s) || { no: me.seed, s: me.s }; me.turns = { paper: '', fin: '' }; if (!x.half) G.cheer('紙蓋好了嗎？開始！', ['wave', 'happy']);
  });
  G.on('won', function (x) {
    var o = x.q.mem || G.crew.team[x.q.m.key]; if (!o) return; if (D.typed && D.typed[o.k]) { delete D.typed[o.k]; o.ink0 = o.ink; G.save(); } // 以前身體是印刷字的：寫對一次就換成自己的筆跡
    if (G.cur.pr) { D.wear[o.k] = G.today; G.save(); } // 收尾合體的時候才穿上去
  });
  G.on('saved', function (x) { var o = G.cur.pr && x.u && x.u.o; if (o) { D.wear[o.k] = G.today; if (D.typed) delete D.typed[o.k]; } });

  /* ---------- 紙盔甲 ---------- */
  var ON = {}; function mates() { ON = {}; Object.keys(D.wear).forEach(function (k) { var o = G.crew.team[k]; if (o && o.ink) ON[o.ink] = 1; }); if (D.cap === G.today && G.crew.cap) ON[G.crew.cap.ink] = 1; }
  function hat(s) { return '<g transform="scale(' + s + ')">' + pt('M-30 6L-20 -6L0 -27L20 -6L30 6Q0 -4 -30 6Z', '#fffdf7', 3.4) + pt('M-20 -6Q0 -14 20 -6', 0, 2.4, '#b9b2a3') + pt('M-5 -14L-1 -9L7 -19', 0, 3.4, '#e5383b') + '</g>'; }
  function shield(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') rotate(-9) scale(' + s + ')">' + pt('M-13 -15H13V9L0 19L-13 9Z', '#fffdf7', 3.4) + pt('M-8 -9H8M-8 -3H8', 0, 2, '#b9b2a3') + pt('M-6 5L-1 10L8 -1', 0, 3.4, '#e5383b') + '</g>'; }
  var svg0 = Crew.svg; Crew.svg = function (ink, o) { if (!(o && (o.hurt || o.paper))) { if (typeof ink === 'string' && ON[ink]) o = Object.assign({ paper: 1 }, o); } return svg0.call(Crew, ink, o); };
  Crew.more = function (o, g, sy, top) { if (!o.paper || o.hurt) return ''; var up = o.lv >= 6 ? 15 : o.lv >= 4 || o.hat ? 17 : 5; return '<g class="prHat" transform="translate(' + g.ex.toFixed(1) + ' ' + (top - up).toFixed(1) + ') rotate(-5)">' + hat(o.dig ? 0.7 : 0.86) + '</g>' + shield((-g.hw - 13).toFixed(1), (sy + 6).toFixed(1), 0.92); };

  /* ---------- 收尾：紙盔甲巨人，射紙飛機 ---------- */
  var PLANE = '<svg viewBox="0 0 120 80" aria-hidden="true">' + pt('M4 34L116 6L52 74L44 48Z', '#fffdf7', 5) + pt('M116 6L44 48L30 27Z', '#e9e2d0', 5) + pt('M60 40L70 34M56 52L66 44', 0, 3, '#e5383b') + '</svg>';
  G.on('giant', function (x) {
    if (!G.cur.pr) return; D.cap = G.today; mates(); var u = x.u; setTimeout(function () {
      if (!x.giant.isConnected) return; F.snd('page'); var h = el('<b class="prGH" style="width:' + u * 3 + 'px;left:' + -u * 1.5 + 'px;top:' + -u * 5.75 + 'px"><svg viewBox="-34 -32 68 42">' + hat(1) + '</svg></b>'), s = el('<b class="prGH" style="width:' + u * 1.9 + 'px;left:' + -u * 3.2 + 'px;top:' + -u * 2.5 + 'px"><svg viewBox="-20 -20 40 44">' + shield(0, 0, 1) + '</svg></b>'); x.giant.appendChild(h); x.giant.appendChild(s);
      G.anim(h, [{ transform: 'translateY(-300px) rotate(200deg)' }, { transform: 'scale(1.2,.8)', offset: 0.8 }, { transform: 'none' }], { duration: 380 }); G.anim(s, [{ transform: 'translateX(-300px) rotate(-200deg)' }, { transform: 'none' }], { duration: 380 });
    }, F.calm ? 0 : x.at + 40);
  });
  G.on('ready', async function () { if (G.cur.pr) await F.wait(F.calm ? 60 : 600); }); // 「最漂亮的字」看完再合體
  G.on('payback', async function (x) {
    if (!G.cur.pr) return; x.title('紙飛機，發射！'); var g = F.at(x.G), k = F.at(x.K), i, l = [], u = Math.min(innerWidth, 800) * 0.13; F.snd('swish');
    for (i = 0; i < 5; i++) { var n = el('<div style="width:' + u + 'px">' + PLANE + '</div>'); (function (n, i) { l.push(F.wait(F.calm ? 0 : i * 90).then(function () { if (!x.fx.isConnected) return; F.snd('swish'); return F.fly(n, [g[0] - 60, g[1] - innerHeight * (0.12 + 0.05 * i)], k, { ms: 420, arc: 60 + i * 26, scale: 0.8 }).then(function () { F.snd('hit'); F.burst(k[0], k[1], { n: 6, colors: ['#fff', '#e5383b'], spread: 90 }); F.shake(x.K, 8); }); })); })(n, i); }
    await Promise.all(l); if (!x.fx.isConnected) return true; F.snd('up'); await F.fly(el('<div style="width:' + u * 3.4 + 'px">' + PLANE + '</div>'), [g[0], g[1] - innerHeight * 0.3], k, { ms: F.calm ? 60 : 460, arc: 90, scale: 1 }); return true;
  });
  G.on('score', function () { // 抽考改完了：這一張收起來；抽考以前寫到一半的平板考卷還給他
    var r = G.cur.pr, h = G.store.hist[G.store.hist.length - 1]; if (!r) return; if (h) h.k = 'print'; drop(r); if (D.hold && D.hold.d === G.today) G.store.draft = D.hold; delete D.hold; G.save();
  });
  if (window.Kinds && Kinds.info) { Kinds.info.print = { n: '隊長抽考', d: '紙考卷寫完，抽 5 題' }; Kinds.mini.print = Kinds.mini.quiz; } // 抽考寫到一半的時候，首頁那一科也要有小圖
  window.Print = { open: open, news: news };
  window.PrintPaper = { room: room, build: build, issue: issue, paper: paper, mark: mark, choose: choose, data: D };
})();
