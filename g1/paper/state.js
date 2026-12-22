/* 寫字考卷的紀錄怎麼看：app.js 和一年級首頁的大牌子（banner.js）共用這一份，兩邊才會一樣。只讀，不寫。
     G1P.day()        今天是第幾天（用這台裝置的日期）
     G1P.days(st)     一共寫過幾天（不用連續）
     G1P.capLv(n)     寫過 n 天的時候，隊長有幾樣東西（頭帶、披風、拳套、盔甲、閃電靴、皇冠）
     G1P.due(st, t)   今天要考的舊字，畫面上他們都在睡覺（只看得到注音，不能先看到答案）：快忘記的先排，最多 5 個；
                      不到 2 個就拿最久沒寫的補。今天的考卷一定全部都會考到，寫對就醒來
     G1P.asleep(st, t)  現在畫面上誰在睡覺：今天寫完就都醒著；寫到一半的時候，是那一張考卷裡還沒改到的 */
var G1P = {
  CAPD: [0, 2, 4, 7, 11, 16],
  day: function () { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); },
  days: function (st) { var o = {}; (st.hist || []).forEach(function (h) { o[h.d] = 1; }); return Object.keys(o).length; },
  capLv: function (n) { return G1P.CAPD.filter(function (x) { return n >= x; }).length; },
  due: function (st, t) {
    var all = Object.keys(st.team || {}).map(function (k) { return st.team[k]; }).filter(function (o) { return o && !o.num && o.ink; }), now, more;
    now = all.filter(function (o) { return o.due <= t; }).sort(function (a, b) { return (b.hurt || 0) - (a.hurt || 0) || a.b - b.b || a.due - b.due; }).slice(0, 5);
    more = all.filter(function (o) { return now.indexOf(o) < 0 && o.last < t; }).sort(function (a, b) { return a.last - b.last || a.b - b.b; });
    while (now.length < 2 && more.length) now.push(more.shift());
    return now;
  },
  asleep: function (st, t) {
    var dr = st.draft && st.draft.d === t ? st.draft : null;
    if (dr) return (dr.qs || []).filter(function (q) { return q.nap && !q.r; }).map(function (q) { return st.team[q.c]; }).filter(Boolean);
    return (st.hist || []).some(function (h) { return h.d === t; }) ? [] : G1P.due(st, t);
  }
};
