/* =====================================================================
   考卷輪流換樣子（照順序，不抽）：寫過的天數是雙數寫國字考卷，單數寫算數考卷。順序在 state.js 的 G1P.kind（桌上誰在睡覺也看它）。
     zi 國語考卷  米白色的紙、紅色標題。一、寫國字（舊的字、新的字）　二、寫注音（zhu.js，一兩題）
     su 算數和國字考卷  淺藍色的格子紙、藍色標題，分四大題（上次注音寫錯的，會多一題寫注音）：
          一、數一數    看圖寫數字
          二、寫算式    看圖寫 □＋□＝□，一格寫一個數字。左右兩邊反過來寫也算對（看 swap）
          三、算一算    和國字考卷的算式一樣，算錯過的先考
          四、寫國字    三格：在睡覺的朋友（最多兩個），再加還沒寫過的字
   題目 q 多了：t＝'cnt'（數一數）或 'eq'（寫算式），p＝第幾格（0、1、2），w＝這一格的答案。沒有 t 的就是原來的算式。
   只有 10 以內的加法，數的東西最多 10 個。數一數寫錯的記在 redo（多一個 n:1），下次的算數考卷先考。
   app.js 呼叫：compose 出題、sec 這一格是哪一大題、say 念什麼、ask 題目那一塊、sheet 整張考卷、fit 縮到剛好一頁、swap 左右反過來。樣子在 kinds.css。
   ===================================================================== */
(function (root) {
  'use strict';
  var K = {}, D = document, INK = '#2a1b3d';
  var T = {
    zi: '國(ㄍㄨㄛˊ)語(ㄩˇ)考(ㄎㄠˇ)卷(ㄐㄩㄢˋ)', su: '算(ㄙㄨㄢˋ)數(ㄕㄨˋ)、國(ㄍㄨㄛˊ)字(ㄗˋ)考(ㄎㄠˇ)卷(ㄐㄩㄢˋ)', /* 標題要和裡面考的一樣 */ zhu: '寫(ㄒㄧㄝˇ)注(ㄓㄨˋ)音(ㄧㄣ)',
    cnt: '數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)', eq: '寫(ㄒㄧㄝˇ)算(ㄙㄨㄢˋ)式(ㄕˋ)', sum: '算(ㄙㄨㄢˋ)一(ㄧˊ)算(ㄙㄨㄢˋ)', old: '寫(ㄒㄧㄝˇ)國(ㄍㄨㄛˊ)字(ㄗˋ)',
    n: ['一(ㄧ)、', '二(ㄦˋ)、', '三(ㄙㄢ)、', '四(ㄙˋ)、', '五(ㄨˇ)、'],
    /* 下面這幾句只有念，不會出現在畫面上（考的字不能先看到） */
    c0: '數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)，有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？', e0: '左(ㄗㄨㄛˇ)邊(ㄅㄧㄢ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？', e1: '右(ㄧㄡˋ)邊(ㄅㄧㄢ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？', e2: '一(ㄧˊ)共(ㄍㄨㄥˋ)有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？'
  };
  K.name = function (k) { return T[k || 'zi']; };
  /* 這一格是哪一大題（國字：考過的、新的都是「寫國字」） */
  function key(q) { return q.t || (q.k === 'math' ? 'sum' : q.k === 'zhu' ? 'zhu' : 'old'); }
  K.sec = function (dr, q) { var l = []; dr.qs.some(function (x) { if (l.indexOf(key(x)) < 0) l.push(key(x)); return x === q; }); return T.n[l.indexOf(key(q))] + T[key(q)]; };
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  /* 標題旁邊的插圖：國字是鉛筆和會笑的田字格（格子裡不能畫得像字，會變成先看到答案），算數是蘋果和會笑的加號 */
  var ART = {
    zi: '<svg viewBox="0 0 150 80" aria-hidden="true">' + pa('M8 10H68V70H8Z', '#fff') + pa('M38 10V70M8 40H68', 0, 3, '#f2a094') + '<circle cx="27" cy="32" r="4.5" fill="#e2574c"/><circle cx="49" cy="32" r="4.5" fill="#e2574c"/>' + pa('M22 47Q38 64 54 47', 0, 6, '#e2574c') + '<g transform="rotate(28 110 40)">' + pa('M96 6H122V56L109 74L96 56Z', '#ffc93c') + pa('M96 6V-2Q109 -8 122 -2V6Z', '#ff8fa3') + pa('M104 67L109 74L114 67Z', INK, 3) + '</g></svg>',
    su: '<svg viewBox="0 0 150 80" aria-hidden="true">' + pa('M30 20Q31 10 38 6', 0, 4) + pa('M32 20C24 12 6 16 6 38C6 56 20 68 32 63C44 68 58 56 58 38C58 16 40 12 32 20Z', '#ff5a4d') + pa('M96 8H118V29H140V51H118V72H96V51H74V29H96Z', '#ffd23e') + '<circle cx="98" cy="37" r="4" fill="' + INK + '"/><circle cx="116" cy="37" r="4" fill="' + INK + '"/>' + pa('M100 46Q107 54 114 46', 0, 4) + '</svg>'
  };
  /* 算數考卷的題目。o = { n 第幾天的種子, max 最大到多少, redo 紀錄, sum 一題算一算, old 國字（已經排好）, icons 有幾種圖, rnd(n) } */
  K.compose = function (o) {
    var qs = [], wrong = (o.redo || []).filter(function (r) { return r.n && r.d < o.t; })[0], c = wrong ? wrong.m.c : 0, a, b; o.used = o.sum.map(function (q) { return q.m.c; });
    while (!c || !wrong && o.used.indexOf(c) >= 0) c = 4 + o.rnd(Math.min(10, o.max + 2) - 3); qs.push({ k: 'math', t: 'cnt', w: String(c), m: { a: c, op: '+', b: 0, c: c }, e: o.rnd(o.icons) });
    do { a = 1 + o.rnd(5); b = 1 + o.rnd(5); } while (a + b > o.max || a + b < 3 || a === b);
    [a, b, a + b].forEach(function (n, i) { qs.push({ k: 'math', t: 'eq', p: i, w: String(n), m: { a: a, op: '+', b: b, c: a + b }, e: (qs[0].e + 3) % o.icons }); }); return qs.concat(o.sum, o.old);
  };
  K.say = function (q) { return q.t === 'cnt' ? T.c0 : T['e' + q.p]; };
  /* 題目那一塊。group(幾個, 圖, 幾個劃掉) 是 app.js 的；寫算式的時候，現在不用數的那一堆變淡（o） */
  K.ask = function (q, qs, group, icon, mini) {
    var i = qs.indexOf(q) - q.p, h; if (q.t === 'cnt') return '<div class="qm"><button type="button" class="things" aria-label="數一數">' + group(q.m.c, icon, 0) + '</button></div>';
    h = [0, 1, 2].map(function (p) { var x = qs[i + p]; return '<span class="hb' + (p === q.p ? ' now' : '') + '">' + (p < q.p && x.ink ? mini(x.ink) : '') + '</span>'; });
    return '<div class="qm"><button type="button" class="things eqt" aria-label="數一數"><span class="' + (q.p === 1 ? 'dimg' : '') + '">' + group(q.m.a, icon, 0) + '</span><span class="g2 ' + (q.p === 0 ? 'dimg' : '') + '">' + group(q.m.b, icon, 0) + '</span></button><div class="hbs">' + h[0] + '<b>＋</b>' + h[1] + '<b>＝</b>' + h[2] + '</div></div>';
  };
  /* 整張考卷：cell(q, i, 上面那一行) 是 app.js 做的一格。每一格的順序和 dr.qs 一樣 */
  K.sheet = function (dr, cell, group, icons) {
    var kd = dr.kd || 'zi', h = '<div class="ph"><i>' + ART[kd] + '</i><b>' + G1.zy(T[kd]) + '</b></div>', last = '', no = 0, sec = '', open = false, i, q, k;
    for (i = 0; i < dr.qs.length; i++) {
      q = dr.qs[i]; k = key(q); if (k !== last) { h += (open ? '</div></div>' : '') + '<div class="sec s-' + k + '"><div class="sh">' + G1.zy(T.n[no++] + T[k]) + '</div><div class="sb">'; open = true; last = k; }
      if (k === 'eq') { if (!q.p) h += '<div class="eqp"><span>' + group(q.m.a, icons[q.e], 0) + '</span><span class="g2">' + group(q.m.b, icons[q.e], 0) + '</span></div><div class="er">'; h += cell(q, i, '') + (q.p < 2 ? '<b class="sg">' + (q.p ? '＝' : '＋') + '</b>' : '</div>'); }
      else h += cell(q, i, k === 'cnt' ? group(q.m.c, icons[q.e], 0) : null);
    } return h + '</div></div>';
  };
  /* 縮到剛好一頁：格子從大到小試 */
  K.fit = function (s, foot) {
    var p = s.querySelector('.paper'), er = s.querySelector('.er'), zi = p.classList.contains('k-zi'), zs = zi ? [] : s.querySelectorAll('.s-old .pc'), small = innerWidth < 600, z = zi ? (small ? 132 : 230) : small ? 104 : 170, H = innerHeight - (small ? 66 : 72) - (foot || (small ? 100 : 134)) - 20; p.style.setProperty('--sw', Math.min(innerWidth - (small ? 16 : 40), innerWidth > innerHeight ? 1120 : 780) + 'px');
    do { p.style.setProperty('--pc', z + 'px'); z -= 4; } while (z > 44 && (p.offsetHeight > H || p.scrollWidth > p.clientWidth + 2 || er && er.scrollWidth > er.clientWidth || zs.length && zs[zs.length - 1].offsetTop > zs[0].offsetTop + 2 /* 國字要排在同一行 */));
  };
  /* 看圖寫算式，左右兩邊反過來寫也對：2＋3 寫成 3＋2，就把前兩格的答案對調 */
  K.swap = function (qs, ok) { qs.forEach(function (q, i) { var x = qs[i + 1]; if (q.t !== 'eq' || q.p || q.r || !x || q.w === x.w || ok(q.ink, q.w) || !ok(q.ink, x.w) || !ok(x.ink, q.w)) return; var y = q.w; q.w = x.w; x.w = y; }); };
  root.G1Kind = K;
})(window);
