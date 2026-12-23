/* 寫字考卷的紀錄怎麼看：app.js 和一年級首頁的大牌子（banner.js）共用這一份，兩邊才會一樣。只讀，不寫。
     G1P.day()        今天是第幾天（用這台裝置的日期）
     G1P.days(st)     一共寫過幾天（不用連續）
     G1P.capLv(n)     寫過 n 天的時候，隊長有幾樣東西（頭帶、披風、拳套、盔甲、閃電靴、皇冠）
     G1P.due(st, t)   今天要考的舊字，畫面上他們都在睡覺（只看得到注音，不能先看到答案）：快忘記的先排，最多 5 個；
                      不到 2 個就拿最久沒寫的補（算數考卷那天有 1 個就好，其他格留給還沒寫過的字）。今天的考卷一定全部都會考到，寫對就醒來
     G1P.epNo(st, t)  今天還沒看的是第幾集小漫畫（0 開始；今天看過了、或是全部看完了就是 -1），G1P.epName(n) 是「第幾集」，
                      G1P.SOON[n] 是那一集的小圖（在桌上和一年級首頁就看得到，所以圖裡不能有國字）
     G1P.kind(st)     下一張考卷是哪一種：zi 國語、su 算數，輪流（看 kinds.js）。算數考卷只有三格國字，那天最多兩個在睡覺（上次寫錯、偷看過的有三個就考三個）
     G1P.asleep(st, t)  現在畫面上誰在睡覺：今天寫完就都醒著；寫到一半的時候，是那一張考卷裡還沒改到的 */
var G1P = {
  CAPD: [0, 2, 4, 7, 11, 16],
  day: function () { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); },
  days: function (st) { var o = {}; (st.hist || []).forEach(function (h) { o[h.d] = 1; }); return Object.keys(o).length; },
  capLv: function (n) { return G1P.CAPD.filter(function (x) { return n >= x; }).length; },
  kind: function (st) { return G1P.days(st) % 2 ? 'su' : 'zi'; },
  due: function (st, t) {
    var su = G1P.kind(st) === 'su', most = su ? 2 : 5, all = Object.keys(st.team || {}).map(function (k) { return st.team[k]; }).filter(function (o) { return o && !o.num && o.ink; }), now, more;
    /* 算數那天只考兩個，偷看過的（pk）和寫錯的（hurt）要排前面，才不會隔天沒考到 */
    function bad(o) { return o.hurt || o.pk ? 1 : 0; } now = all.filter(function (o) { return o.due <= t; }); if (su && now.filter(bad).length > 2) most = 3;
    now = now.sort(function (a, b) { return bad(b) - bad(a) || a.b - b.b || a.due - b.due; }).slice(0, most);
    more = all.filter(function (o) { return now.indexOf(o) < 0 && o.last < t; }).sort(function (a, b) { return a.last - b.last || a.b - b.b; });
    while (now.length < (su ? 1 : 2) && more.length) now.push(more.shift());
    return now;
  },
  draft: function (st, t) { var r = st.draft; return r && (r.d === t || r.s === 'write' && r.i > 0 && t > r.d && t - r.d < 8) ? r : null; }, /* 寫到一半的考卷，一個禮拜以內都可以接著寫 */
  asleep: function (st, t) {
    var dr = G1P.draft(st, t);
    if (dr) return (dr.qs || []).filter(function (q) { return q.nap && !q.r; }).map(function (q) { return st.team[q.c]; }).filter(Boolean);
    return (st.hist || []).some(function (h) { return h.d === t; }) ? [] : G1P.due(st, t);
  },
  epNo: function (st, t) { var c = st.comic; return c && (c.d === t || c.n >= G1P.SOON.length) ? -1 : c ? c.n : 0; },
  epName: function (n) { return '第(ㄉㄧˋ)' + ['一(ㄧ)', '二(ㄦˋ)', '三(ㄙㄢ)', '四(ㄙˋ)', '五(ㄨˇ)', '六(ㄌㄧㄡˋ)', '七(ㄑㄧ)', '八(ㄅㄚ)', '九(ㄐㄧㄡˇ)', '十(ㄕˊ)'][n] + '集(ㄐㄧˊ)'; }
};
/* 小漫畫十集的小圖：上一集最後的「咦？」，看了會想知道後來怎麼了 */
G1P.SOON = (function () {
  var I = '#2a1b3d';
  function p(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || I) + '" stroke-width="' + (w == null ? 3 : w) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function eye(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/><circle cx="' + (x + 1) + '" cy="' + y + '" r="' + r * 0.5 + '" fill="' + I + '"/>'; }
  function two(x, y, r) { return eye(x, y, r) + eye(x + r * 2.3, y, r); }
  function mon(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + p('M6 14L2 -2L18 8M42 14L46 -2L30 8', c, 4) + p('M24 6C44 6 50 20 48 38C47 54 38 58 24 58C10 58 1 54 0 38C-2 20 4 6 24 6Z', c, 4) + two(15, 26, 7) + '</g>'; }
  var W = '<path d="M-2 -2H122V86H-2Z" fill="', sq = 'q4 -7 8 0t8 0', G = '#b7a6e8';
  return [
    W + '#cdeeff"/>' + p('M-2 66H122V90H-2Z', '#7fca6a') + p('M66 26C46 38 48 70 62 70H92C106 70 106 38 88 26Z', '#e0a35c') + p('M66 26H88', 0, 5) + p('M62 48' + sq + 'M80 60' + sq) + mon(16, 26, 0.8, G),
    W + '#1d1233"/>' + two(20, 28, 7) + two(62, 56, 9) + two(30, 62, 5) + two(56, 20, 5),
    W + '#f6e2bd"/>' + p('M12 30Q34 20 54 32Q74 20 96 30V70Q74 60 54 72Q34 60 12 70Z', '#fff') + p('M54 32V72'),
    W + '#f6e2bd"/>' + mon(30, 20, 1, G) + p('M42 50q-7 9 0 12q7 -3 0 -12M66 50q-7 9 0 12q7 -3 0 -12', '#8fd6ff', 2.4),
    W + '#f6e2bd"/>' + p('M50 14L100 24L92 62L42 52Z', '#fff') + p('M58 28' + sq + 'M56 40' + sq) + mon(14, 30, 0.86, G),
    W + '#cdeeff"/>' + p('M22 18H86V68H22Z', '#fff') + p('M30 32' + sq + 'M52 32' + sq + 'M30 46' + sq) + p('M66 50c-6 -6 -11 -1 -8 3l8 8l8 -8c3 -4 -2 -9 -8 -3Z', '#ff6f91', 2.4),
    W + '#5fb9ef"/>' + p('M-2 26q10 -8 20 0t20 0t20 0t20 0t20 0t20 0t20 0M-2 50q10 -8 20 0t20 0t20 0t20 0t20 0t20 0t20 0M-2 74q10 -8 20 0t20 0t20 0t20 0t20 0t20 0t20 0', 0, 4, '#a8defc') + p('M20 40' + sq + 'M50 62' + sq + 'M66 34' + sq, 0, 4),
    W + '#2f2b63"/><circle cx="52" cy="42" r="25" fill="#4b4785" stroke="' + I + '" stroke-width="3"/><circle cx="14" cy="16" r="2.4" fill="#fff3c2"/><circle cx="96" cy="66" r="2.4" fill="#fff3c2"/><circle cx="18" cy="66" r="2" fill="#fff3c2"/>',
    W + '#ffe680"/>' + p('M18 88V46L10 14L34 30Q54 22 74 30L98 14L90 46V88Z', '#1d1233', 0) + two(42, 52, 7),
    W + '#a9e08a"/>' + p('M-2 88V50Q12 30 28 46Q44 24 62 44Q80 26 94 46Q110 32 122 50V88Z', '#4f9d52') + two(16, 60, 6) + two(48, 64, 7) + two(84, 60, 6)
  ].map(function (h, i) { return '<svg class="ep" viewBox="0 0 120 84" aria-hidden="true">' + h + '<g transform="translate(94 6)">' + p('M3 9C3 -2 19 -2 18 9C17 16 11 16 11 22M11 30v.1', 0, 9) + p('M3 9C3 -2 19 -2 18 9C17 16 11 16 11 22M11 30v.1', 0, 4.6, i === 8 ? '#fff' : '#ffd23e') + '</g>' + p('M1.5 1.5H118.5V82.5H1.5Z') + '</svg>'; });
})();
