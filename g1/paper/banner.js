/* 一年級首頁最上面的大牌子：孩子自己寫的朋友站在草地上招手，按了就去寫考卷。
   放法：<div id="paperBanner"></div>，再載入 ../handwriting/hw.js、../paper/pad.js、../paper/crew.js、paper/state.js 和這個檔（外觀在 banner.css）。
   今天要考的字在睡覺，只看得到注音（不能在這裡先看到答案）。
   只讀 g1:paper（app.js 記的），不寫任何東西。紀錄看不懂的時候就當作還沒玩過。 */
(function () {
  'use strict';
  var box = document.getElementById('paperBanner'); if (!box || !window.G1 || !window.Crew || !window.G1P) return;
  var T = {
    name: '寫(ㄒㄧㄝˇ)字(ㄗˋ)考(ㄎㄠˇ)卷(ㄐㄩㄢˋ)',
    first: '寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)，他(ㄊㄚ)會(ㄏㄨㄟˋ)站(ㄓㄢˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)！',
    hi: '小(ㄒㄧㄠˇ)字(ㄗˋ)怪(ㄍㄨㄞˋ)又(ㄧㄡˋ)來(ㄌㄞˊ)了(˙ㄌㄜ)！',
    nap: '有(ㄧㄡˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)睡(ㄕㄨㄟˋ)著(ㄓㄠˊ)了(˙ㄌㄜ)！',
    half: '還(ㄏㄞˊ)沒(ㄇㄟˊ)寫(ㄒㄧㄝˇ)完(ㄨㄢˊ)，接(ㄐㄧㄝ)著(˙ㄓㄜ)寫(ㄒㄧㄝˇ)！',
    did: '今(ㄐㄧㄣ)天(ㄊㄧㄢ)寫(ㄒㄧㄝˇ)完(ㄨㄢˊ)了(˙ㄌㄜ)！'
  };
  var MAN = '52,10 51,28 44,52 30,74 10,92|49,40 58,58 74,77 94,90', COL = ['#ff7a59', '#3fa7f5', '#2fb985', '#9b6bf2', '#ff5f93', '#f2a11f']; // 還沒玩過：先站一個「人」
  function hash(s) { var h = 7, i; s = String(s); for (i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) >>> 0; return h; }
  function strokes(s) { return s.split('|').map(function (q) { return q.split(' ').map(function (a) { return a.split(',').map(Number); }); }); }
  var t = G1P.day(), st = G1.store.get('paper', null), ep = -1, pals = [], naps = [], text = T.first, fin = false, cap = strokes(MAN), lv = 1, zme = false;
  try {
    if (st && st.v === 1 && st.cap && st.cap.ink) {
      cap = st.cap.ink; lv = G1P.capLv(G1P.days(st)); naps = G1P.asleep(st, t); zme = naps.some(function (o) { return o.k === '人'; });
      pals = Object.keys(st.team || {}).map(function (k) { return st.team[k]; }).filter(function (o) { return o && o.k !== '人' && o.ink; });
      pals.forEach(function (o) { o.nap = naps.indexOf(o) >= 0; }); pals.sort(function (a, b) { return (b.nap ? 1 : 0) - (a.nap ? 1 : 0) || b.last - a.last; });
      var half = st.draft && st.draft.d === t; ep = G1P.epNo(st, t); /* 今天還沒看的那一集小漫畫 */ fin = (st.hist || []).some(function (x) { return x.d === t; }) && !half; text = half ? T.half : fin ? T.did : naps.length ? T.nap : T.hi;
    }
    var max = innerWidth < 600 ? 2 : 6, h = '<span class="pf me">' + (zme ? Crew.nap('ㄖㄣˊ', { col: '#ff7a59' }) : Crew.svg(cap, { cap: true, col: '#ff7a59', lv: lv, mood: 'happy', cls: fin ? 'cheer' : 'wave' })) + '</span>';
    pals.slice(0, max).forEach(function (o, i) { var c = COL[hash(o.k) % COL.length]; h += '<span class="pf">' + (o.nap ? Crew.nap(o.zy || '', { col: c, seed: hash(o.k) }) : Crew.svg(o.ink, { lv: o.lv, col: c, dig: !!o.num, seed: hash(o.k), mood: i % 2 ? 'idle' : 'happy', cls: fin ? 'cheer' : '' })) + '</span>'; });
    box.innerHTML = '<a class="pbn' + (pals.length ? '' : ' solo') + (ep < 0 ? '' : ' hasep') + '" href="paper/" aria-label="寫字考卷">' + (ep < 0 ? '<i class="sun"></i>' : '<span class="tv">' + G1P.SOON[ep] + '</span>') + '<span class="tx"><b>' + G1.zy(T.name) + '</b><small>' + (fin ? '✅ ' : '') + text.replace(/，(?=.)/g, '$&|').split('|').map(function (x) { return '<span class="nb">' + G1.zy(x) + '</span>'; }).join('') + '</small></span><span class="row">' + h + '</span><span class="gob">➜</span></a>';
  } catch (e) { box.innerHTML = '<a class="pbn solo" href="paper/"><span class="tx"><b>' + G1.zy(T.name) + '</b></span><span class="gob">➜</span></a>'; }
})();
