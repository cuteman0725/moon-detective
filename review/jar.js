/* =====================================================================
   全家罐：四年級和一年級各自做完一天，就往同一個罐子加一格；裝滿換爸媽設定的全家獎勵。
   - 兩個孩子年級不同，所以是「一起裝滿」，不是互相比。
   - 只讀紀錄、不寫紀錄：
       四年級：studyReviewV1 的 days[天].fin（今天的複習做完的日子）或 days[天].pa（認真寫完一張字怪考卷的日子），一天最多一格
       一年級：g1:days（g1.js 記的「哪幾天有做完活動」）
   - 設定由爸媽在「今天的複習」的設定裡填，存在 studyReviewV1 的 jar = { goal 幾格, name 獎勵, d0 從哪一天開始算 }。
     沒有設定就不顯示。
   - 根目錄選擇頁和 review/ 都載入這個檔；不連到外面。
   ===================================================================== */
(function (root) {
  'use strict';
  function dayNum(d) { d = d || new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function read(key) { try { return JSON.parse(root.localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
  var GOALS = [10, 20, 30];
  /* 回傳 null（沒設定）或 { goal, name, a 四年級幾格, b 一年級幾格, n 合計（不超過 goal）, full } */
  function state(st) {
    st = st || read('studyReviewV1');
    var J = st && st.jar;
    if (!J || GOALS.indexOf(J.goal) < 0 || typeof J.d0 !== 'number') return null;
    var a = 0, b = 0, k, m;
    for (k in (st.days || {})) if (+k >= J.d0 && st.days[k] && (st.days[k].fin || st.days[k].pa)) a++;
    var g1 = read('g1:days');
    if (g1 && typeof g1 === 'object') for (k in g1) { m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k); if (m && g1[k] && dayNum(new Date(+m[1], +m[2] - 1, +m[3])) >= J.d0) b++; }
    return { goal: J.goal, name: String(J.name || '').slice(0, 20), a: a, b: b, n: Math.min(J.goal, a + b), full: a + b >= J.goal };
  }
  function html(st) {
    var s = state(st); if (!s) return '';
    var dots = '', i, fa = Math.min(s.a, s.goal), fb = Math.min(s.b, s.goal - fa);
    for (i = 0; i < s.goal; i++) dots += '<i class="' + (i < fa ? 'a' : i < fa + fb ? 'b' : '') + '"></i>';
    return '<div class="jar' + (s.full ? ' full' : '') + '"><b class="jt">🫙 全家罐　' + s.n + ' / ' + s.goal + '</b>'
      + '<div class="jdots" role="img" aria-label="全家罐裝了 ' + s.n + ' 格，共 ' + s.goal + ' 格">' + dots + '</div>'
      + '<p class="jl"><span class="ja">● 瑄瑄 ' + s.a + ' 格</span>　<span class="jb">● 霈霈 ' + s.b + ' 格</span></p>'
      + '<p class="jr">' + (s.full ? '🎉 裝滿了！' + (s.name ? '全家獎勵：<b>' + esc(s.name) + '</b>' : '去跟爸媽說！') : '每個人做完一天就加一格。再 <b>' + (s.goal - s.n) + '</b> 格就滿了' + (s.name ? '：<b>' + esc(s.name) + '</b>' : '') + '。') + '</p></div>';
  }
  var CSS = '.jar{margin:12px 0 0;padding:12px 14px;border-radius:18px;background:#fffaf0;border:3px solid #ffd27a;text-align:left}'
    + '.jar.full{background:linear-gradient(135deg,#fff7d6,#e3f8ec)}.jar .jt{display:block;font-size:20px}'
    + '.jar .jdots{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px;margin:8px 0;max-width:420px}'
    + '.jar .jdots i{display:block;aspect-ratio:1;border-radius:50%;background:#efe9da}.jar .jdots i.a{background:#4d96ff}.jar .jdots i.b{background:#2a9d8f}'
    + '.jar p{margin:4px 0 0;font-size:16px;line-height:1.5}.jar .ja{color:#1d5fc4;font-weight:700}.jar .jb{color:#1c7268;font-weight:700}';
  function mount(el, st) {
    if (!el) return;
    var h = html(st);
    if (h && !root.document.getElementById('jarCss')) { var s = root.document.createElement('style'); s.id = 'jarCss'; s.textContent = CSS; root.document.head.appendChild(s); }
    el.innerHTML = h; el.hidden = !h;
  }
  root.FAMILY_JAR = { GOALS: GOALS, state: state, html: html, mount: mount, dayNum: dayNum };
})(typeof window !== 'undefined' ? window : this);
