/* =====================================================================
   今天的複習：題庫
   - 每張卡有固定的 id（不要改 id，改了孩子的進度就對不上）。
   - s：科目；u：單元（爸媽可以在設定裡關掉還沒教的單元）。
   - type：write（看注音寫國字，自己對答案）、num（填數字，自動改）、pick（先想再選，自動改）。
   - 數學卡每次出不同的數字，練的是「這一型題目」。
   - 內容都對照孩子的課本；課外補充不要放進來。說明文件：docs/learning-design.md
   ===================================================================== */
(function (root) {
  'use strict';
  var SUBJECTS = {
    cn: { name: '國語', icon: '📖', color: '#ff6b9a', bg: '#ffe6ef' },
    ma: { name: '數學', icon: '🔢', color: '#ff9f1c', bg: '#fff1d6' },
    na: { name: '自然', icon: '🔬', color: '#4d96ff', bg: '#e6f0ff' },
    so: { name: '社會', icon: '🗺️', color: '#2a9d8f', bg: '#d8f3dc' },
    en: { name: '英語', icon: '🔤', color: '#9b5de5', bg: '#f3e8ff' }
  };
  var UNITS = [
    { k: 'cn1', s: 'cn', name: '第 1 課 窗口邊的臺灣欒樹', href: 'chinese/lesson1-luan-tree/' },
    { k: 'cn2', s: 'cn', name: '第 2 課 奶奶的排骨粥', href: 'chinese/lesson2-pork-congee/' },
    { k: 'cn3', s: 'cn', name: '第 3 課 充滿希望的五味屋', href: 'chinese/lesson3-wuwei-house/' },
    { k: 'cn4', s: 'cn', name: '第 4 課 玉山之歌', href: 'chinese/lesson4-yushan-song/' },
    { k: 'cn5', s: 'cn', name: '第 5 課 高舉臺灣之光', href: 'chinese/lesson5-taiwan-light/' },
    { k: 'cn6', s: 'cn', name: '第 6 課 臺灣的驕傲', href: 'chinese/lesson6-taiwan-pride/' },
    { k: 'cn7', s: 'cn', name: '第 7 課 到此「藝」遊', href: 'chinese/lesson7-art-tour/' },
    { k: 'cn8', s: 'cn', name: '第 8 課 四季的頭髮', href: 'chinese/lesson8-seasons-hair/' },
    // 第 9 課：2026/12/01 的評量她已經寫完綜合練習，表示學校教到了，拿掉 later（預設出題；不想出可以在「給爸媽」關掉）
    { k: 'cn9', s: 'cn', name: '第 9 課 阿白觀察記', href: 'chinese/lesson9-birding/' },
    // 第 10 課：2026/12/04 的作業已經在寫第 10 課的生字，拿掉 later（2026/12/10）
    { k: 'cn10', s: 'cn', name: '第 10 課 老鼠嫁女兒', href: 'chinese/lesson10-mouse-wedding/' },
    // 第 11、12 課：2027/01/01 爸媽說學期的課都教到最後了，拿掉 later（預設出題；不想出可以在「給爸媽」關掉）
    { k: 'cn11', s: 'cn', name: '第 11 課 豆粥婆婆', href: 'chinese/lesson11-porridge-grandma/' },
    { k: 'cn12', s: 'cn', name: '第 12 課 戴斗笠的地藏', href: 'chinese/lesson12-jizo-hats/' },
    { k: 'cnq', s: 'cn', name: '考卷錯題（第 5～8 課）', href: 'review/' },
    { k: 'cnq2', s: 'cn', name: '評量錯題（第 7～9 課）', href: 'review/' },
    { k: 'cnq3', s: 'cn', name: '作業和小考錯題（12 月）', href: 'review/' },
    { k: 'ma1', s: 'ma', name: '一億以內的數', href: 'math/big-numbers/' },
    { k: 'ma2', s: 'ma', name: '整數的乘法', href: 'math/multiplication/' },
    { k: 'ma3', s: 'ma', name: '角度', href: 'math/angles/' },
    { k: 'ma4', s: 'ma', name: '整數的除法', href: 'math/division/' },
    { k: 'ma5', s: 'ma', name: '公里', href: 'math/kilometers/' },
    { k: 'ma6', s: 'ma', name: '三角形', href: 'math/triangles/' },
    // later：學校還沒教的單元，預設關掉，爸媽在「給爸媽」打勾才出題
    { k: 'ma7', s: 'ma', name: '小數', href: 'math/decimals/' }, // 2026/12/01 的評量她已經寫完第 7 單元，拿掉 later
    { k: 'ma8', s: 'ma', name: '整數四則計算', href: 'math/mixed-ops/' }, // 2026/12/01～12/09 的習作和活動單都在寫四則計算，拿掉 later（2026/12/10）
    { k: 'ma9', s: 'ma', name: '分數', href: 'math/fractions/' }, // 2027/01/01 爸媽說學期的課都教到最後了，拿掉 later
    { k: 'ma10', s: 'ma', name: '統計圖', href: 'math/charts/' }, // 同上（2027/01/01）
    { k: 'na1', s: 'na', name: '第一單元 閃亮的天空', href: 'nature/moon-detective/#lesson1' },
    { k: 'na2', s: 'na', name: '第二單元 水域環境', href: 'nature/moon-detective/#lesson2' },
    { k: 'na3', s: 'na', name: '第三單元 物質變變變', href: 'nature/matter-changes/' },
    // 第四單元：2026/12/08 已經寫了第四單元的評量，拿掉 later（2026/12/10）
    { k: 'na4', s: 'na', name: '第四單元 聲光世界真有趣', href: 'nature/sound-light/' },
    { k: 'so1', s: 'so', name: '閱讀生活中的地圖', href: 'social/reading-maps/' },
    { k: 'so2', s: 'so', name: '善用地圖好生活', href: 'social/map-life/' },
    { k: 'so3', s: 'so', name: '高低起伏的地形', href: 'social/landforms/' },
    { k: 'so4', s: 'so', name: '千變萬化的氣候', href: 'social/climate/' },
    { k: 'so5', s: 'so', name: '家鄉的人口組成', href: 'social/population/' },
    { k: 'so6', s: 'so', name: '人口變化與發展', href: 'social/population-change/' },
    // 第四單元（so7～so9）和 5-1（so10）：2026/12/08～12/09 的作業和考卷已經寫到，拿掉 later（2026/12/10）。5-2、5-3（so11、so12）：2027/01/01 爸媽說學期的課都教到最後了，拿掉 later。探究與實作（so13）還沒確認，先留著 later。
    { k: 'so7', s: 'so', name: '家鄉的多元飲食文化', href: 'social/multicultural/' },
    { k: 'so8', s: 'so', name: '家鄉的多元服飾', href: 'social/multicultural/' },
    { k: 'so9', s: 'so', name: '家鄉的多元語言與命名', href: 'social/multicultural/' },
    { k: 'so10', s: 'so', name: '家鄉的傳統節慶', href: 'social/festivals/' },
    { k: 'so11', s: 'so', name: '家鄉的現代節日', href: 'social/festivals/' },
    { k: 'so12', s: 'so', name: '家鄉的生命禮俗', href: 'social/festivals/' },
    { k: 'so13', s: 'so', name: '家鄉故事導覽員（探究與實作）', href: 'social/hometown-stories/', later: true },
    { k: 'en1', s: 'en', name: 'Unit 1 The Big Wind', href: 'english/lesson1-big-wind/' },
    { k: 'en2', s: 'en', name: 'Unit 2 Going Back Home', href: 'english/lesson2-going-back-home/' },
    { k: 'en3', s: 'en', name: 'Unit 3 Be Honest', href: 'english/lesson3-be-honest/' },
    { k: 'en4', s: 'en', name: 'Unit 4 Earthquake Drill', href: 'english/lesson4-earthquake-drill/' },
    // later：萬聖節是文化單元，預設關掉，爸媽在「給爸媽」打勾才出題
    { k: 'en5', s: 'en', name: 'Culture & Festivals: Halloween', href: 'english/halloween/', later: true }
  ];

  /* ---------------- 小工具 ---------------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function grp(n) { var s = String(n); return s.length <= 4 ? s : s.slice(0, s.length - 4) + ' ' + s.slice(-4); } // 萬位分開，跟數學頁一樣
  var CN = '零一二三四五六七八九', U4 = ['', '十', '百', '千'];
  function read4(n, lead) {
    var s = '', zero = false, started = false;
    for (var i = 3; i >= 0; i--) {
      var d = Math.floor(n / Math.pow(10, i)) % 10;
      if (d === 0) { if (started) zero = true; continue; }
      if (zero) { s += '零'; zero = false; }
      s += (i === 1 && d === 1 && !started && lead) ? '十' : CN[d] + U4[i];
      started = true;
    }
    return s;
  }
  function readNum(n) { // 一億以內的數字讀法（跟數學頁一樣）
    if (n === 0) return '零';
    var hi = Math.floor(n / 1e4), lo = n % 1e4, s = '';
    if (hi > 0) s = read4(hi, true) + '萬';
    if (lo > 0) { if (hi > 0 && lo < 1000) s += '零'; s += read4(lo, hi === 0); }
    return s;
  }
  function bigNum(len, zp) { var s = String(ri(1, 9)); for (var i = 1; i < len; i++) s += Math.random() < zp ? '0' : String(ri(1, 9)); return +s; }
  var PLACE = ['個', '十', '百', '千', '萬', '十萬', '百萬', '千萬'];
  /* 縣市地圖卡的分區。vb＝要看的範圍（social/map-life/tw-shapes.js 的座標，整張是 0 0 400 545）；
     每個縣市後面兩個數字是「名牌」放的位置；第三個是 1 的，名牌放在旁邊的海上，畫面會拉一條線指到縣市（縣市太小放不下） */
  var TW_REG = {
    north: { name: '北部', vb: [185, 12, 195, 165], list: [['基隆市', 352, 30, 1], ['臺北市', 262, 32, 1], ['新北市', 318, 92], ['桃園市', 262, 72], ['新竹市', 207, 92, 1], ['新竹縣', 258, 116], ['宜蘭縣', 322, 135]],
      ex: '基隆市、臺北市、新北市在最北邊（新北市把臺北市包在裡面）；往西南是桃園市、新竹縣和新竹市；宜蘭縣在東北邊、面向太平洋。' },
    mid: { name: '中部', vb: [100, 102, 200, 205], list: [['苗栗縣', 217, 142], ['臺中市', 215, 183], ['彰化縣', 160, 223], ['南投縣', 228, 244], ['雲林縣', 140, 262]],
      ex: '由北到南是苗栗縣、臺中市、彰化縣、雲林縣；南投縣在裡面，是臺灣唯一不靠海的縣。' },
    south: { name: '南部', vb: [78, 272, 215, 250], list: [['嘉義市', 105, 292, 1], ['嘉義縣', 195, 302], ['臺南市', 137, 349], ['高雄市', 200, 357], ['屏東縣', 182, 414]],
      ex: '由北到南是嘉義縣（嘉義市被它包在裡面）、臺南市、高雄市，最南邊是屏東縣。' },
    east: { name: '東部和離島', vb: [0, 0, 400, 545], tall: true, list: [['連江縣', 165, 33, 1], ['金門縣', 165, 87, 1], ['澎湖縣', 62, 232, 1], ['花蓮縣', 338, 280, 1], ['臺東縣', 322, 400, 1]],
      ex: '花蓮縣和臺東縣在東部，花蓮在北、臺東在南。澎湖縣在臺灣西邊的海上；金門縣和連江縣（馬祖）離臺灣比較遠，地圖把它們放在左上角的小框框裡。' }
  };

  /* 月相小圖：e＝太陽和月亮的角度（0 看不到、90 右半亮、180 圓、270 左半亮） */
  function moonSVG(e, size) {
    var r = 40, k = ((e % 360) + 360) % 360, rx = Math.abs(Math.cos(k * Math.PI / 180)) * r, lit = '';
    if (k > 2 && k < 358) {
      if (Math.abs(k - 180) < 2) lit = '<circle r="' + r + '" fill="#FFD95A"/>';
      else if (k < 180) lit = '<path d="M0 ' + (-r) + ' A' + r + ' ' + r + ' 0 0 1 0 ' + r + ' A' + rx.toFixed(1) + ' ' + r + ' 0 0 ' + (k < 90 ? 0 : 1) + ' 0 ' + (-r) + 'Z" fill="#FFD95A"/>';
      else lit = '<path d="M0 ' + (-r) + ' A' + r + ' ' + r + ' 0 0 0 0 ' + r + ' A' + rx.toFixed(1) + ' ' + r + ' 0 0 ' + (k < 270 ? 0 : 1) + ' 0 ' + (-r) + 'Z" fill="#FFD95A"/>';
    }
    return '<svg viewBox="-50 -50 100 100" width="' + size + '" height="' + size + '" role="img" aria-label="月亮的樣子"><rect x="-50" y="-50" width="100" height="100" rx="14" fill="#1E2A4A"/><circle r="' + r + '" fill="#3A4466"/>' + lit + '<circle r="' + r + '" fill="none" stroke="#56618A" stroke-width="1.5"/></svg>';
  }

  /* ---------------- 數學：每次出不同的數字 ----------------
     填數字：{ q, fields:[{pre, unit}], ans:[數字...], ex, dg(答案陣列) → 可能錯在哪（猜不出來就回空字串）, viz → 送出後把答案演出來（角度、公里、除法） }
     選擇題：{ kind:'pick', q, opts, a, ex }
     找錯題：{ kind:'spot', q, parts:[...], bad:錯的那一格, block:是否一行一行排, fix, ex } */
  function p10(x) { return x >= 10 && /^10+$/.test(String(x)); } // 10、100、1000……
  var GEN = {
    /* 國語：看國字選注音。每次從這一課的生字抽一個字，放在課文的語詞裡問；錯的選項是換聲調、或換成容易混的聲母／韻母 */
    zhuyin: function (card) {
      var list = CHARS.filter(function (c) { return c.l === card.l; }), c = pick(list), zy = c.zy;
      var TN = { '': '一聲', 'ˊ': '二聲', 'ˇ': '三聲', 'ˋ': '四聲', '˙': '輕聲' }, base = zy.replace(/[ˊˇˋ˙]/g, ''), tone = (zy.match(/[ˊˇˋ˙]/) || [''])[0];
      var show = function (b, t) { return (t === '˙' ? '˙' + b : b + t) + '（' + TN[t] + '）'; };
      var SW = { 'ㄓ': 'ㄗ', 'ㄗ': 'ㄓ', 'ㄔ': 'ㄘ', 'ㄘ': 'ㄔ', 'ㄕ': 'ㄙ', 'ㄙ': 'ㄕ', 'ㄣ': 'ㄥ', 'ㄥ': 'ㄣ', 'ㄢ': 'ㄤ', 'ㄤ': 'ㄢ', 'ㄋ': 'ㄌ', 'ㄌ': 'ㄋ', 'ㄈ': 'ㄏ', 'ㄏ': 'ㄈ' };
      var others = ['', 'ˊ', 'ˇ', 'ˋ'].filter(function (t) { return t !== tone; }).sort(function () { return Math.random() - .5; });
      var sw = '', i; for (i = 0; i < base.length; i++) if (SW[base[i]]) { sw = base.slice(0, i) + SW[base[i]] + base.slice(i + 1); break; }
      var opts = [show(base, tone), show(base, others[0]), sw ? show(sw, tone) : show(base, others[1])];
      var word = c.w[0].indexOf(c.c) >= 0 ? c.w[0] : c.c;
      return { kind: 'pick', q: '「' + word.replace(c.c, '<b>' + c.c + '</b>') + '」的「<b>' + c.c + '</b>」注音是哪一個？', opts: opts, a: 0, ex: '「' + word + '」的「' + c.c + '」念 <b>' + opts[0] + '</b>。' };
    },
    /* 國語第 8 課〈四季的頭髮〉：哪一種風找到哪一個季節的頭髮（課文的順序是夏、秋、冬、春） */
    seasonWind: function () {
      var P = [['夏天', '南風'], ['秋天', '西風'], ['冬天', '北風'], ['春天', '東風']];
      return { kind: 'drag', mode: 'baskets', cols: 4, q: '〈四季的頭髮〉裡，是哪一種風幫忙找到每個季節的頭髮？把風放到對的季節。',
        slots: P.map(function (x) { return { id: x[0], label: x[0] }; }),
        items: P.map(function (x, i) { return { id: i + 1, html: x[1], slot: x[0] }; }).sort(function () { return Math.random() - .5; }), need: 4,
        ex: '課文照夏、秋、冬、春的順序寫：<b>南風</b>找到夏天的頭髮，<b>西風</b>找到秋天的，<b>北風</b>找到冬天的，<b>東風</b>找到春天的。' };
    },
    /* 國語第 10 課：部首配對（字和部首配對） */
    radicalMatch10: function () {
      var P = [['伍', '人部'], ['隊', '阜部（阝）'], ['眾', '目部'], ['丟', '一部']];   // 照生字表；「初」的部首還沒對過課本，先不放
      var slots = [{ id: '人部', label: '人部' }, { id: '阜部（阝）', label: '阜部（阝）' }, { id: '目部', label: '目部' }, { id: '一部', label: '一部' }];
      return { kind: 'drag', mode: 'baskets', cols: 4, q: '〈老鼠嫁女兒〉：把每個字拖到正確的部首。',
        slots: slots,
        items: P.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 4,
        ex: '<b>伍</b>是人部，<b>隊</b>是阜部（阝），<b>眾</b>是目部（上面的「罒」是橫著寫的目），<b>丟</b>是一部。' };
    },
    /* 全等圖形連連看（拖曳配對） */
    congMatch: function () {
      var tri1 = '<svg width="50" height="45" viewBox="0 0 50 45"><polygon points="25,5 45,40 5,40" fill="#ff6b9a" stroke="#2b2d42" stroke-width="2"/></svg>';
      var tri2 = '<svg width="50" height="45" viewBox="0 0 50 45"><polygon points="25,40 5,5 45,5" fill="#ff6b9a" stroke="#2b2d42" stroke-width="2"/></svg>';
      var rect1 = '<svg width="55" height="35" viewBox="0 0 55 35"><rect x="5" y="5" width="45" height="25" fill="#4d96ff" stroke="#2b2d42" stroke-width="2"/></svg>';
      var rect2 = '<svg width="35" height="55" viewBox="0 0 35 55"><rect x="5" y="5" width="25" height="45" fill="#4d96ff" stroke="#2b2d42" stroke-width="2"/></svg>';
      var arrow1 = '<svg width="60" height="40" viewBox="0 0 60 40"><polygon points="40,5 50,20 40,35 10,35 10,5" fill="#2fb36d" stroke="#2b2d42" stroke-width="2"/></svg>';
      var arrow2 = '<svg width="60" height="40" viewBox="0 0 60 40"><polygon points="20,5 10,20 20,35 50,35 50,5" fill="#2fb36d" stroke="#2b2d42" stroke-width="2"/></svg>';
      var shapes = [[tri1, tri2], [rect1, rect2], [arrow1, arrow2]];
      var sel = M8shuffle(shapes);
      return { kind: 'drag', mode: 'baskets', cols: 3, q: '把全等的圖形配對（全等是形狀、大小完全一樣）。',
        slots: sel.map(function (x, i) { return { id: 'shape' + i, label: x[0] }; }),
        items: M8shuffle(sel.map(function (x, i) { return { id: i + 1, html: x[1], slot: 'shape' + i, svg: true }; })), need: 3,
        ex: '<b>全等</b>是形狀、大小完全一樣。圖形可能旋轉或翻轉，只要形狀和大小一樣就是全等。' };
    },
    /* 分數一樣大配對（拖曳配對） */
    fracMatch: function () {
      var pairs = [[2, 1, 2], [3, 1, 2], [4, 2, 1], [5, 2, 3], [6, 3, 2]];
      var sel = M8shuffle(pairs).slice(0, 3);
      var items = [];
      sel.forEach(function (p, i) {
        var d = p[0], n = p[1], w = p[2];
        items.push([mx(w, n, d), fq(w * d + n, d), 'f' + i, w + ' 個 ' + d + '/' + d + ' 是 ' + (w * d) + '/' + d + '，再加 ' + n + '/' + d + ' 是 ' + (w * d + n) + '/' + d]);
      });
      return { kind: 'drag', mode: 'baskets', cols: 3, q: '把一樣大的分數配對（帶分數和假分數可能一樣大）。',
        slots: items.map(function (x) { return { id: x[2], label: x[0] }; }),
        items: items.map(function (x, i) { return { id: i + 1, html: x[1], slot: x[2], svg: true }; }).sort(function () { return Math.random() - .5; }), need: 3,
        ex: '帶分數可以換成假分數再比：' + items.map(function (x) { return x[3]; }).join('；') + '。' };
    },
    /* 三條折線圖看圖題（甲、乙、丙三條線） */
    threeLineRead: function () {
      var names = ['甲', '乙', '丙'], cols = ['#ff6b9a', '#4d96ff', '#2fb36d'];
      var vals, g3 = 0;
      do { vals = [[2 * ri(5, 7), 2 * ri(6, 9), 2 * ri(4, 7), 2 * ri(7, 10)], [2 * ri(4, 6), 2 * ri(5, 8), 2 * ri(6, 9), 2 * ri(5, 7)], [2 * ri(3, 5), 2 * ri(4, 6), 2 * ri(5, 7), 2 * ri(8, 11)]]; g3++; }   // 都是偶數：每個點都落在格線上
      while (g3 < 60 && (vals[0][3] === vals[1][3] || vals[0][3] === vals[2][3] || vals[1][3] === vals[2][3]));   // 最後一次三班都不一樣，才不會有兩個答案
      var W = 320, H = 245, L = 60, R = 300, T = 30, B = 190, step = 2, max = 24;
      var px = function (i) { return L + (R - L) * i / 3; }, py = function (v) { return B - (B - T) * v / max; };
      var xLabels = ['第一次', '第二次', '第三次', '第四次'];
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:min(' + W + 'px,90vw)"><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#2b2d42" stroke-width="2"/><line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#2b2d42" stroke-width="2"/>';
      for (var i = 0; i <= max / step; i++) { var v = i * step, y = py(v); svg += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + R + '" y2="' + y.toFixed(1) + '" stroke="' + (v % 4 === 0 ? '#cfcadf' : '#ece9f4') + '" stroke-width="1"/>'; if (v % 4 === 0) svg += '<text x="' + (L - 5) + '" y="' + (y + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="#555">' + v + '</text>'; }
      for (var k = 0; k < 4; k++) svg += '<line x1="' + px(k).toFixed(1) + '" y1="' + T + '" x2="' + px(k).toFixed(1) + '" y2="' + B + '" stroke="#ece9f4" stroke-width="1"/><text x="' + px(k).toFixed(1) + '" y="' + (B + 18) + '" font-size="11" text-anchor="middle" fill="#555">' + xLabels[k] + '</text>';
      var yPos = [py(vals[0][3]), py(vals[1][3]), py(vals[2][3])].sort(function (a, b) { return a - b; });
      for (var dy = 1; dy < yPos.length; dy++) { if (yPos[dy] - yPos[dy - 1] < 16) yPos[dy] = yPos[dy - 1] + 16; }
      var yMap = {}; [0, 1, 2].forEach(function (j) { yMap[j] = yPos[[0, 1, 2].sort(function (a, b) { return py(vals[a][3]) - py(vals[b][3]); }).indexOf(j)]; });
      for (var j = 0; j < 3; j++) { var pts = ''; for (var k = 0; k < 4; k++) pts += (k > 0 ? ' L' : 'M') + px(k).toFixed(1) + ' ' + py(vals[j][k]).toFixed(1); svg += '<path d="' + pts + '" fill="none" stroke="' + cols[j] + '" stroke-width="2.5"/>'; for (var k2 = 0; k2 < 4; k2++) svg += '<circle cx="' + px(k2).toFixed(1) + '" cy="' + py(vals[j][k2]).toFixed(1) + '" r="3.5" fill="' + cols[j] + '"/>'; svg += '<text x="' + (px(3) + 10) + '" y="' + (yMap[j] + 4).toFixed(1) + '" font-size="13" font-weight="800" fill="' + cols[j] + '">' + names[j] + '</text>'; }
      svg += '<text x="10" y="20" font-size="12" fill="#2b2d42" font-weight="800">人數</text></svg>';
      var qType = ri(0, 2);
      if (qType === 0) {
        var maxClass = vals[0][3] > vals[1][3] ? (vals[0][3] > vals[2][3] ? 0 : 2) : (vals[1][3] > vals[2][3] ? 1 : 2);
        return { kind: 'pick', img: svg, q: '下面是甲、乙、丙三個班級的「60 分以上人數」折線圖。哪一班 60 分以上的人數<b>最多</b>？',
          opts: [names[maxClass] + ' 班', names[(maxClass + 1) % 3] + ' 班', names[(maxClass + 2) % 3] + ' 班'], a: 0,
          ex: '看最右邊的點：<b>' + names[maxClass] + ' 班</b>有 ' + vals[maxClass][3] + ' 人，最多。' };
      } else {
        var cls = ri(0, 2), above = vals[cls].filter(function (v) { return v >= 16; }).length;
        return { q: '下面是甲、乙、丙三個班級的「60 分以上人數」折線圖。<b>' + names[cls] + ' 班</b>有幾次是 <b>16 人以上</b>（剛好 16 人也算）？一格是 2 人。', img: svg,
          fields: [{ unit: '次' }], ans: [above],
          ex: names[cls] + ' 班四次調查的人數分別是 ' + vals[cls].join('、') + ' 人。其中 16 人以上的有 <b>' + above + '</b> 次。' };
      }
    },
    /* 疊起來的長條圖（上下堆疊） */
    stackedBarRead: function () {
      var items = [['硬幣', ['1 元', '5 元', '10 元'], ['個', '個', '個']], ['文具', ['鉛筆', '橡皮擦', '尺'], ['枝', '個', '把']], ['點心', ['餅乾', '糖果', '巧克力'], ['顆', '顆', '顆']]];
      var it = items[ri(0, items.length - 1)], names = ['小華', '小明', '小美'];
      var data = [[ri(2, 5), ri(1, 4), ri(3, 6)], [ri(1, 3), ri(2, 5), ri(1, 4)], [ri(2, 4), ri(1, 3), ri(2, 5)]];
      var cols = ['#ff6b9a', '#ffd700', '#4d96ff'], colNames = ['粉紅色', '黃色', '藍色'];
      var W = 320, H = 240, L = 50, R = 300, T = 30, B = 190, max = 15, bw = 60;
      var py = function (v) { return B - (B - T) * v / max; };
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:min(' + W + 'px,90vw)"><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#2b2d42" stroke-width="2"/><line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#2b2d42" stroke-width="2"/>';
      for (var i = 0; i <= max; i++) { var y = py(i); svg += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + R + '" y2="' + y.toFixed(1) + '" stroke="' + (i % 2 === 0 ? '#cfcadf' : '#ece9f4') + '" stroke-width="1"/>'; if (i % 2 === 0) svg += '<text x="' + (L - 5) + '" y="' + (y + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="#555">' + i + '</text>'; }
      for (var j = 0; j < 3; j++) {
        var x = L + 30 + j * 80, cum = 0;
        for (var k = 0; k < 3; k++) { var h = data[k][j], y0 = py(cum + h), y1 = py(cum); svg += '<rect x="' + x + '" y="' + y0.toFixed(1) + '" width="' + bw + '" height="' + (y1 - y0).toFixed(1) + '" fill="' + cols[k] + '" stroke="#2b2d42" stroke-width="1" fill-opacity=".82"/>'; cum += h; }
        svg += '<text x="' + (x + bw / 2) + '" y="' + (B + 16) + '" font-size="12" text-anchor="middle" fill="#2b2d42" font-weight="800">' + names[j] + '</text>';
      }
      var legX = L + 30;
      for (var k = 0; k < 3; k++) svg += '<rect x="' + (legX + k * 70) + '" y="6" width="12" height="12" fill="' + cols[k] + '" stroke="#2b2d42"/><text x="' + (legX + k * 70 + 16) + '" y="16" font-size="11" fill="#2b2d42">' + it[1][k] + '</text>';
      svg += '<text x="10" y="20" font-size="12" fill="#2b2d42" font-weight="800">數量</text></svg>';
      var qType = ri(0, 1);
      if (qType === 0) {
        var okI = [0, 1, 2].filter(function (i) { var r = data[i], m = Math.max(r[0], r[1], r[2]); return r.filter(function (v) { return v === m; }).length === 1; });
        if (!okI.length) return GEN.stackedBarRead();   // 三種東西都有人平手：重出一題
        var itm = okI[ri(0, okI.length - 1)], maxP = data[itm].indexOf(Math.max(data[itm][0], data[itm][1], data[itm][2]));
        return { kind: 'pick', img: svg, q: '下面是三個人的' + it[0] + '數量統計圖（上下疊起來）。誰的<b>' + it[1][itm] + '</b>最多？',
          opts: [names[maxP], names[(maxP + 1) % 3], names[(maxP + 2) % 3]], a: 0,
          ex: '看' + it[1][itm] + '那一層（' + colNames[itm] + '）：<b>' + names[maxP] + '</b>有 ' + data[itm][maxP] + ' ' + it[2][itm] + '，最多。' };
      } else {
        var per = ri(0, 2), tot = data[0][per] + data[1][per] + data[2][per];
        return { q: '下面是三個人的' + it[0] + '數量統計圖（上下疊起來）。<b>' + names[per] + '</b>三種加起來一共有幾個？一格是 1 個。', img: svg,
          fields: [{ unit: '個' }], ans: [tot],
          ex: names[per] + '有 ' + it[1][0] + ' ' + data[0][per] + ' ' + it[2][0] + '、' + it[1][1] + ' ' + data[1][per] + ' ' + it[2][1] + '、' + it[1][2] + ' ' + data[2][per] + ' ' + it[2][2] + '，全部加起來是 ' + data[0][per] + ' ＋ ' + data[1][per] + ' ＋ ' + data[2][per] + ' ＝ <b>' + tot + ' 個</b>。' };
      }
    },
    /* 等腰三角形：給一個底角，問另一個底角（不用 180°） */
    isoAngle3: function () {
      var base = ri(20, 70);
      return { q: '等腰三角形的兩個<b>底角</b>一樣大。如果<b>其中一個底角</b>是 <b>' + base + '°</b>，請問<b>另一個底角</b>是幾度？',
        fields: [{ unit: '度' }], ans: [base],
        ex: '等腰三角形的兩個底角一樣大。一個底角是 ' + base + '°，另一個底角也是 <b>' + base + '°</b>。' };
    },
    /* 圓上三點連三角形：用畫好的圖選（真三角形 vs 不是或沒用圓上的點） */
    circleTriangle: function () {
      var cx = 90, cy = 90, r = 60;
      var angles = [[0, 100, 200], [30, 150, 270]][ri(0, 1)];
      var pts = angles.map(function (a) {
        var rad = (a - 90) * Math.PI / 180;
        return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
      });
      var correct = '<svg viewBox="0 0 180 180" width="150" height="150" style="max-width:min(150px,45vw)"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#4d96ff" stroke-width="2"/>';
      pts.forEach(function (p) { correct += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#ff6b9a"/>'; });
      correct += '<polygon points="' + pts[0][0] + ',' + pts[0][1] + ' ' + pts[1][0] + ',' + pts[1][1] + ' ' + pts[2][0] + ',' + pts[2][1] + '" fill="none" stroke="#2b2d42" stroke-width="2.5"/></svg>';
      var wrong1 = '<svg viewBox="0 0 180 180" width="150" height="150" style="max-width:min(150px,45vw)"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#4d96ff" stroke-width="2"/><circle cx="30" cy="90" r="4" fill="#ff6b9a"/><circle cx="' + cx + '" cy="30" r="4" fill="#ff6b9a"/><circle cx="150" cy="90" r="4" fill="#ff6b9a"/><line x1="30" y1="90" x2="' + cx + '" y2="30" stroke="#2b2d42" stroke-width="2.5"/><line x1="' + cx + '" y1="30" x2="150" y2="90" stroke="#2b2d42" stroke-width="2.5"/></svg>';
      var wrong2 = '<svg viewBox="0 0 180 180" width="150" height="150" style="max-width:min(150px,45vw)"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#4d96ff" stroke-width="2"/><circle cx="' + (cx - 30) + '" cy="' + (cy - 20) + '" r="4" fill="#ff6b9a"/><circle cx="' + (cx + 30) + '" cy="' + (cy - 20) + '" r="4" fill="#ff6b9a"/><circle cx="' + cx + '" cy="' + (cy + 40) + '" r="4" fill="#ff6b9a"/><polygon points="' + (cx - 30) + ',' + (cy - 20) + ' ' + (cx + 30) + ',' + (cy - 20) + ' ' + cx + ',' + (cy + 40) + '" fill="none" stroke="#2b2d42" stroke-width="2.5"/></svg>';
      return { kind: 'pick', q: '圓周上的<b>任意三個點</b>都可以連成三角形。下面哪一張圖是用圓周上的三個點連成的三角形？',
        opts: [correct, wrong1, wrong2], a: 0,
        ex: '答案是<b>三個頂點都在圓周上、而且三條邊都連起來</b>的那一張圖。有的圖只連了兩條邊，有的圖三個點不在圓周上。' };
    },
    /* 畫等腰或正三角形：選擇題（問要量幾度、畫幾公分） */
    drawIsoEqui: function () {
      var t = ri(0, 1), len = ri(3, 7);
      if (t === 0) {
        return { kind: 'pick', q: '要畫一個腰長 <b>' + len + ' 公分</b>的等腰三角形。先畫出一條 ' + len + ' 公分的邊當作腰，接下來要怎麼做？',
          opts: ['用量角器量出一個角，沿著角的另一邊再畫 ' + len + ' 公分，把兩個端點連起來',
                 '再畫一條 ' + len + ' 公分的邊，角度隨便量都可以',
                 '直接用尺量 60°，再畫 ' + len + ' 公分'],
          a: 0,
          ex: '等腰三角形的兩條腰一樣長。先畫一條腰（' + len + ' 公分），用量角器量一個角，沿著角的另一邊再畫 ' + len + ' 公分（另一條腰），最後把兩個端點連起來就是底邊。角度可以自己決定（不要太小或太大）。'
        };
      } else {
        return { kind: 'pick', q: '要畫一個邊長 <b>' + len + ' 公分</b>的正三角形。先畫出一條 ' + len + ' 公分的邊，接下來要怎麼做？',
          opts: ['用量角器在一端量出 60° 的角，沿著角的另一邊畫 ' + len + ' 公分，把兩個端點連起來',
                 '用量角器在一端量出 90° 的角，沿著角的另一邊畫 ' + len + ' 公分',
                 '再畫兩條 ' + len + ' 公分的邊，角度隨便都可以'],
          a: 0,
          ex: '正三角形三條邊一樣長，三個角都是 60°。① 畫一條 ' + len + ' 公分的邊 ② 用量角器量出 <b>60°</b> 的角 ③ 沿著角的另一邊畫 ' + len + ' 公分 ④ 把兩個端點連起來。'
        };
      }
    },
    /* 七巧板：正方形版本（7 塊：5 個三角形、1 正方形、1 平行四邊形） */
    tangram: function () {
      var svg = '<svg viewBox="0 0 220 220" width="220" height="220" style="max-width:min(220px,70vw)"><polygon points="10,10 190,10 100,100" fill="#ff6b9a" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/><polygon points="10,10 10,190 100,100" fill="#ffa500" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/><polygon points="190,10 190,100 145,55" fill="#ffd700" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/><polygon points="100,100 145,55 190,100 145,145" fill="#4d96ff" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/><polygon points="100,100 145,145 55,145" fill="#2fb36d" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/><polygon points="55,145 145,145 100,190 10,190" fill="#2a9d8f" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/><polygon points="190,100 190,190 100,190" fill="#9b5de5" stroke="#2b2d42" stroke-width="2" stroke-linejoin="round"/></svg>';
      // 七塊：大三角形 2（粉紅、橘）、中三角形 1（紫）、小三角形 2（黃、綠）、正方形 1（藍）、平行四邊形 1（青綠）
      var questions = [
        ['三角形', 5, '七巧板有 <b>5 個</b>三角形（2 個大、1 個中、2 個小），都是等腰直角三角形。'],
        ['正方形', 1, '七巧板有 <b>1 個</b>正方形（藍色那塊）。'],
        ['平行四邊形', 1, '七巧板有 <b>1 個</b>平行四邊形（青綠色那塊）。']
      ];
      var q = questions[ri(0, questions.length - 1)];
      var opts, aIdx;
      if (q[0] === '三角形') {
        opts = ['4 個', '5 個', '6 個'];
        aIdx = 1;
      } else if (q[0] === '正方形' || q[0] === '平行四邊形') {
        opts = ['0 個', '1 個', '2 個'];
        aIdx = 1;
      } else {
        opts = ['6 塊', '7 塊', '8 塊'];
        aIdx = 1;
      }
      return { kind: 'pick', img: svg, q: '下面是一副七巧板（正方形拼成）。七巧板裡有幾個<b>' + q[0] + '</b>？',
        opts: opts, a: aIdx,
        ex: q[2]
      };
    },
    /* 竹竿重疊：已知接好的全長和重疊長度，求其中一根 */
    bambooOverlap: function () {
      var total, overlap, left, right;
      for (var t = 0; t < 50; t++) {
        total = ri(400, 600);
        overlap = ri(50, Math.min(90, Math.floor(total / 4)));
        left = ri(Math.max(overlap + 20, 180), Math.min(240, total - overlap - 20));
        right = total - left + overlap;
        if (right > overlap && left > overlap && right < total && left < total) break;
      }
      var scale = 0.6, leftPx = left * scale, overlapPx = overlap * scale, rightPx = right * scale, totalPx = total * scale;
      var svg = '<svg viewBox="0 0 ' + (totalPx + 20) + ' 85" width="' + Math.min(360, totalPx + 20) + '" height="85" style="max-width:min(' + Math.floor(totalPx + 20) + 'px,90vw);height:auto"><rect x="10" y="18" width="' + leftPx + '" height="14" fill="#d4a574" stroke="#8b5a3c" stroke-width="2"/><rect x="' + (10 + leftPx - overlapPx) + '" y="55" width="' + rightPx + '" height="14" fill="#b8956a" stroke="#8b5a3c" stroke-width="2"/><text x="' + (10 + leftPx / 2) + '" y="15" text-anchor="middle" font-size="12" fill="#2b2d42">左 ' + left + 'cm</text><text x="' + (10 + leftPx - overlapPx + rightPx / 2) + '" y="82" text-anchor="middle" font-size="12" fill="#2b2d42">右 ？cm</text><line x1="' + (10 + leftPx - overlapPx) + '" y1="39" x2="' + (10 + leftPx) + '" y2="39" stroke="#e5484d" stroke-width="2.5"/><text x="' + (10 + leftPx - overlapPx / 2) + '" y="45" text-anchor="middle" font-size="11" fill="#e5484d" font-weight="800">重疊 ' + overlap + 'cm</text></svg>';
      return { q: '兩根竹竿接在一起，接好後全長是 <b>' + total + ' 公分</b>，重疊的部分是 <b>' + overlap + ' 公分</b>。如果左邊那根竹竿是 <b>' + left + ' 公分</b>，右邊那根竹竿是幾公分？', img: svg,
        fields: [{ unit: '公分' }], ans: [right],
        ex: '接好的全長 ＝ 左邊 ＋ 右邊 － 重疊。所以右邊 ＝ 全長 － 左邊 ＋ 重疊 ＝ ' + total + ' － ' + left + ' ＋ ' + overlap + ' ＝ <b>' + right + ' 公分</b>。',
        dg: function (v) {
          if (v[0] === total - left) return '不要忘了加上重疊的部分。重疊的那一段在兩根竹竿都算了。';
          if (v[0] === total - left - overlap) return '重疊的部分要「加」，不是減。';
          return '';
        }
      };
    },
    /* 分數畫斜線：選擇題（給分數，選正確的圖） */
    fractionShade: function () {
      var n = ri(1, 5), d = ri(n + 1, 6), boxes = d;
      if (ri(0, 1) === 1) { var w = ri(1, 2); n = w * d + ri(1, d - 1); boxes = Math.ceil(n / d) * d; }
      var ans = [], opts = [];
      for (var i = 0; i < boxes; i++) ans.push(i < n ? 1 : 0);
      opts.push(ans.slice());
      var wrong1 = ans.slice(); var idx1 = ri(0, boxes - 2); if (idx1 >= n - 1) idx1++;   // 不挑第 n 格：挑到的話會和下面「少畫一格」的選項一模一樣
      wrong1[idx1] = wrong1[idx1] ? 0 : 1; opts.push(wrong1);
      var wrong2 = []; for (var i = 0; i < boxes; i++) wrong2.push(i < n - 1 ? 1 : 0); opts.push(wrong2);
      var sz = Math.min(50, Math.floor(320 / d));
      var optHTML = opts.map(function (o, idx) {
        var rows = Math.ceil(o.length / d), svg = '';
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < d; c++) {
            var i = r * d + c;
            if (i < o.length) {
              svg += '<rect x="' + (c * sz) + '" y="' + (r * sz) + '" width="' + (sz - 1) + '" height="' + (sz - 1) + '" fill="#fff" stroke="#666"/>';
              if (o[i] === 1) svg += '<line x1="' + (c * sz) + '" y1="' + (r * sz) + '" x2="' + ((c + 1) * sz - 1) + '" y2="' + ((r + 1) * sz - 1) + '" stroke="#ffa500" stroke-width="2"/>';
            }
          }
        }
        return '<svg width="' + (d * sz) + '" height="' + (rows * sz) + '" viewBox="0 0 ' + (d * sz) + ' ' + (rows * sz) + '" style="max-width:min(' + (d * sz) + 'px,90vw);height:auto;display:inline-block;margin:5px">' + svg + '</svg>';
      });
      return { kind: 'pick', q: '一排 ' + d + ' 格是 1。下面哪一張圖畫斜線的部分是 ' + mx(n > d ? Math.floor(n / d) : 0, n % d, d) + '？',
        opts: optHTML, a: 0,
        ex: '一排平分成 ' + d + ' 格，1 格是 ' + '1/' + d + '。' + (n > d ? Math.floor(n / d) + ' 排全部畫滿，下一排再畫 ' + (n % d) + ' 格。' : '') + '總共要畫 <b>' + n + '</b> 格斜線。'
      };
    },
    /* 文字寫的分數比大小 */
    fractionTextCompare: function () {
      var d = ri(5, 12), n1, n2, rel = ri(0, 2);
      if (rel === 2) { n1 = n2 = ri(1, d * 2); }
      else { n1 = ri(1, d * 2); n2 = ri(1, d * 2); while (n1 === n2) n2 = ri(1, d * 2); if (rel === 0 && n1 < n2) { var tmp = n1; n1 = n2; n2 = tmp; } else if (rel === 1 && n1 > n2) { var tmp = n1; n1 = n2; n2 = tmp; } }
      var txt = readNum(d) + '分之' + readNum(n1);
      var num = fq(n2, d);
      var ans = n1 > n2 ? '＞' : n1 < n2 ? '＜' : '＝';
      var aIdx = ans === '＞' ? 0 : ans === '＜' ? 1 : 2;
      return { kind: 'pick', q: '比大小：「<b>' + txt + '</b>」 □ ' + num,
        opts: ['＞', '＜', '＝'], a: aIdx,
        ex: '「' + txt + '」寫成數字是 ' + fq(n1, d) + '。分母一樣，分子 ' + n1 + ' ' + ans + ' ' + n2 + '，所以答案是 <b>' + ans + '</b>。'
      };
    },
    /* 兩個倍數比大小 */
    multipleCompare: function () {
      var small = ri(150, 250), big = ri(400, 600), n1 = ri(5, 9), n2 = ri(2, 4);
      var total1 = n1 * small, total2 = n2 * big;
      var ans = total1 > total2 ? '小瓶' : total1 < total2 ? '大瓶' : '一樣多';
      return { kind: 'pick', q: '小瓶果汁一瓶 <b>' + small + ' 毫升</b>，大瓶果汁一瓶 <b>' + big + ' 毫升</b>。<b>' + n1 + ' 瓶</b>小瓶和 <b>' + n2 + ' 瓶</b>大瓶，哪一個比較多？',
        opts: ['小瓶', '大瓶', '一樣多'], a: ans === '小瓶' ? 0 : ans === '大瓶' ? 1 : 2,
        ex: '小瓶：' + n1 + ' × ' + small + ' ＝ ' + total1 + ' 毫升；大瓶：' + n2 + ' × ' + big + ' ＝ ' + total2 + ' 毫升。<b>' + ans + '</b>。'
      };
    },
    /* 橫軸代表什麼：選擇題 */
    chartAxisX: function () {
      var types = [['最喜歡的水果', '人數', '水果種類', ['蘋果', '香蕉', '芒果'], [8, 12, 5]], ['上學方式', '人數', '交通方式', ['走路', '騎車', '坐車'], [15, 6, 9]], ['喜歡的運動', '人數', '運動項目', ['籃球', '跑步', '游泳'], [10, 7, 13]]];
      var t = types[ri(0, types.length - 1)];
      var svg = '<svg viewBox="0 0 280 180" width="280" height="180" style="max-width:min(280px,90vw)"><line x1="40" y1="140" x2="260" y2="140" stroke="#666" stroke-width="2"/><line x1="40" y1="30" x2="40" y2="140" stroke="#666" stroke-width="2"/>';
      for (var i = 0; i < 3; i++) {
        var x = 70 + i * 70, h = t[4][i] * 6;
        svg += '<rect x="' + (x - 20) + '" y="' + (140 - h) + '" width="40" height="' + h + '" fill="#4d96ff" stroke="#2b2d42"/><text x="' + x + '" y="155" text-anchor="middle" font-size="13" fill="#2b2d42">' + t[3][i] + '</text>';
      }
      svg += '<text x="150" y="172" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2d42">' + t[2] + '</text><text x="15" y="85" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2d42" transform="rotate(-90 15 85)">' + t[1] + '</text></svg>';
      return { kind: 'pick', img: svg, q: '下面是「' + t[0] + '」統計圖。<b>橫軸</b>代表什麼？',
        opts: [t[2], t[1], '圖的名稱'], a: 0,
        ex: '橫軸（左右方向）代表<b>' + t[2] + '</b>，縱軸（上下方向）代表' + t[1] + '。圖的名稱寫在圖的下方或上方。'
      };
    },
    /* 國語：部首和筆畫。每次從這一課的生字抽一個字，問「部首是哪一個」或「總共幾畫」（資料是生字表的 bs、tot）。
       部首的錯選項寫在 CN_B（這個字裡看得到、容易弄錯的部件）；CN_B 沒有列的字只問筆畫。筆畫的錯選項是差 1、2 畫。 */
    bushou: function (card) {
      var list = CHARS.filter(function (c) { return c.l === card.l; }), c = pick(list), w = CN_B[c.c];
      var word = c.w[0].indexOf(c.c) >= 0 ? c.w[0] : c.c, bf = w && w[2] ? '（在這個字裡寫成「' + w[2] + '」）' : '';
      if (w && Math.random() < .5) {
        return { kind: 'pick', q: '「<b>' + c.c + '</b>」的部首是哪一個？', opts: [c.bs + '部', w[0] + '部', w[1] + '部'], a: 0,
          ex: '「' + word + '」的「' + c.c + '」是 <b>' + c.bs + '</b>部' + bf + '，總共 ' + c.tot + ' 畫。' };
      }
      var d = [c.tot - 2, c.tot - 1, c.tot + 1, c.tot + 2].filter(function (n) { return n > 0; }).sort(function () { return Math.random() - .5; });
      return { kind: 'pick', q: '「<b>' + c.c + '</b>」總共幾畫？', opts: [c.tot + ' 畫', d[0] + ' 畫', d[1] + ' 畫'], a: 0,
        ex: '「' + word + '」的「' + c.c + '」總共 <b>' + c.tot + '</b> 畫' + (w ? '，部首是' + c.bs + '部' + bf : '') + '。寫的時候一筆一筆數數看。' };
    },
    place: function () {
      var n, s, k, d;
      for (var t = 0; t < 100; t++) { n = bigNum(ri(7, 8), .3); s = String(n); k = ri(0, s.length - 2); d = s[k]; if (d !== '0' && s.split(d).length === 2) break; }
      var pos = s.length - 1 - k, v = +d * Math.pow(10, pos);
      return { q: '在 <b class="num">' + grp(n) + '</b> 裡，數字 <b>' + d + '</b> 代表多少？', fields: [{ pre: '', unit: '' }], ans: [v], viz: { t: 'place', n: n, pos: pos, d: +d },
        ex: d + ' 在<b>' + PLACE[pos] + '位</b>，代表 ' + d + ' 個' + (PLACE[pos] === '個' ? '一' : PLACE[pos]) + '，也就是 <b>' + grp(v) + '</b>。',
        dg: function (x) { x = x[0]; if (x === +d) return '數字 ' + d + ' 不只代表 ' + d + '，要看它在哪一位。'; if (x === v * 10 || x * 10 === v) return '位數數錯了一位：從個位往左數，個、十、百、千、萬、十萬、百萬、千萬。'; return ''; } };
    },
    write: function () {
      var n = bigNum(ri(7, 8), .35), hi = Math.floor(n / 1e4), lo = n % 1e4;
      return { q: '把「<b>' + readNum(n) + '</b>」寫成數字。', fields: [{ pre: '', unit: '' }], ans: [n], viz: { t: 'write', n: n },
        ex: readNum(hi) + '萬 → ' + hi + ' 萬；' + (lo ? readNum(lo).replace(/^零/, '') + ' → ' + String(lo).padStart(4, '0') : '後面四位都是 0') + '。合起來是 <b>' + grp(n) + '</b>。',
        dg: function (x) { var a = String(x[0]).length, b = String(n).length; if (a < b) return '位數不夠：「萬」後面一定要有 4 位，讀到「零」或沒有讀出來的位要補 0。'; if (a > b) return '位數太多了：「萬」後面只有千、百、十、個 4 位。'; return ''; } };
    },
    addsub: function () {
      var a = bigNum(ri(6, 7), .2), b = bigNum(ri(5, 6), .2), plus = Math.random() < .5;
      if (!plus && b > a) { var t = a; a = b; b = t; }
      var ans = plus ? a + b : a - b;
      return { q: '<b class="num">' + grp(a) + ' ' + (plus ? '＋' : '－') + ' ' + grp(b) + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans],
        ex: '用直式，個位對齊再' + (plus ? '加，滿十要進位' : '減，不夠減要借位') + '。答案是 <b>' + grp(ans) + '</b>。',
        dg: function (x) { x = x[0]; if (x === (plus ? a - b : a + b)) return '看清楚是「' + (plus ? '＋' : '－') + '」喔。'; var df = Math.abs(x - ans); if (p10(df)) return '答案差了 ' + df + '，可能是有一位的' + (plus ? '進位' : '借位') + '漏掉了。'; return ''; } };
    },
    seq: function () {
      // 課本 p.7：連續加 1000、加 10000……（一億以內的數）
      var st = pick([1000, 1000, 10000, 10000, 100000, 1000000]), dir = Math.random() < .7 ? 1 : -1, base;
      do { base = ri(12, 95) * st + (Math.random() < .5 ? 0 : ri(1, 9) * st / 10) + (st <= 10000 ? ri(0, 9) * 100 : 0); if (dir < 0) base += st * 5; } while (base < 10000 || base + st * 5 >= 1e8);
      var arr = []; for (var i = 0; i < 5; i++) arr.push(base + dir * st * i);
      var p = ri(1, 4);
      return { q: '依序' + (dir > 0 ? '加' : '減') + '下去，□ 是多少？<div class="seq">' + arr.map(function (x, i) { return i === p ? '<span class="blank">□</span>' : grp(x); }).join('、') + '</div>', fields: [{ pre: '□ ＝', unit: '' }], ans: [arr[p]], viz: { t: 'seq', arr: arr, p: p },
        ex: '每次' + (dir > 0 ? '多' : '少') + ' ' + grp(st) + '（' + readNum(st) + '），所以 □ 是 <b>' + grp(arr[p]) + '</b>。',
        dg: function (x) { x = x[0]; if (x === arr[p - 1] - dir * st) return '看清楚數字是越來越' + (dir > 0 ? '大' : '小') + '喔。'; var df = Math.abs(x - arr[p - 1]); if (df && df !== st && p10(df)) return '每次' + (dir > 0 ? '多' : '少') + '的是 ' + grp(st) + '，不是 ' + grp(df) + '：看清楚是哪一位在變。'; if (df !== st) return '先算出相鄰兩個數差多少，□ 就是前一個數' + (dir > 0 ? '加' : '減') + '這麼多。'; return ''; } };
    },
    /* 位值合成（課本 p.9、p.13：「4 個萬、0 個千、9 個百……合起來」，有時順序打亂） */
    compose: function () {
      var n = bigNum(ri(5, 8), .3), s0 = String(n), items = [];
      for (var i = 0; i < s0.length; i++) { var d = +s0[i], pos = s0.length - 1 - i; if (d) items.push(d + ' 個' + (pos === 0 ? '一' : PLACE[pos])); }
      if (items.length > 2 && Math.random() < .35) items = items.slice().sort(function () { return Math.random() - .5; });
      var txt = items.length > 1 ? items.slice(0, -1).join('、') + '和 ' + items[items.length - 1] : items[0];
      return { q: '<b>' + txt + '</b>合起來是多少？', fields: [{ pre: '', unit: '' }], ans: [n],
        ex: '把每一位放到定位板上，沒有提到的位寫 0：<b>' + grp(n) + '</b>。',
        dg: function (x) { x = x[0]; if (String(x).length < s0.length) return '位數不夠：沒有提到的位要寫 0，不能跳過。'; if (String(x).length > s0.length) return '位數太多了：看最大的是哪一位（' + PLACE[s0.length - 1] + '位），它就是最左邊的那一位。'; return '一位一位對：幾個千萬就寫在千萬位，幾個萬就寫在萬位。'; } };
    },
    /* 萬為單位（課本 p.15～16、素養吧） */
    wan: function () {
      var t = ri(0, 2), a, b, ans;
      if (t === 0) { a = ri(120, 980); b = ri(15, a - 20); ans = a - b; return { q: '<b class="num">' + a + '萬 － ' + b + '萬</b> ＝ ？萬', fields: [{ pre: '', unit: '萬' }], ans: [ans], ex: '用「萬」當單位算：' + a + ' － ' + b + ' ＝ ' + ans + '，答案是 <b>' + ans + '萬</b>（' + grp(ans * 1e4) + '）。', dg: function (x) { return x[0] === a + b ? '看清楚是減法。' : ''; } }; }
      if (t === 1) { a = ri(120, 700); b = ri(30, 290); ans = a + b; return { q: '<b class="num">' + a + '萬 ＋ ' + b + '萬</b> ＝ ？萬', fields: [{ pre: '', unit: '萬' }], ans: [ans], ex: '用「萬」當單位算：' + a + ' ＋ ' + b + ' ＝ ' + ans + '，答案是 <b>' + ans + '萬</b>（' + grp(ans * 1e4) + '）。', dg: function (x) { return x[0] === a - b ? '看清楚是加法。' : ''; } }; }
      a = ri(12, 980) * 1e4;
      return { q: '<b class="num">' + grp(a) + '</b> 是幾個萬？', fields: [{ pre: '', unit: '個萬' }], ans: [a / 1e4], ex: '把後面 4 位（千、百、十、個）遮起來，前面就是幾個萬：<b>' + (a / 1e4) + ' 個萬</b>，也可以寫成 ' + (a / 1e4) + '萬。', dg: function (x) { x = x[0]; if (x === a / 1e3 || x === a / 1e5) return '「萬」後面一定有 4 位，從個位往左數 4 位再看。'; return ''; } };
    },
    mul41: function () {
      var a = Math.random() < .45 ? ri(1, 9) * 1000 + ri(0, 9) * 10 + ri(1, 9) : ri(1001, 9999), b = ri(2, 9), ans = a * b;
      return { q: '<b class="num">' + a + ' × ' + b + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans],
        ex: '從個位開始乘，' + b + ' 分別乘個位、十位、百位、千位，滿十要進位。答案是 <b>' + ans + '</b>。',
        dg: function (x) { x = x[0]; var df = Math.abs(x - ans); if (String(x).length < String(ans).length) return '位數少了，檢查有沒有漏乘一位（中間是 0 的那一位也要寫 0）。'; if (df && df % 10 === 0 && df < ans) return '答案差了 ' + df + '，可能是有一位忘了加上進位。'; return ''; } };
    },
    mul32: function () {
      var a = ri(101, 999), b = ri(12, 98); if (b % 10 === 0) b++;
      var u = b % 10, tn = Math.floor(b / 10), p1 = a * u, p2 = a * tn, ans = a * b;
      return { q: '<b class="num">' + a + ' × ' + b + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans],
        ex: a + ' × ' + u + ' ＝ ' + p1 + '；' + a + ' × ' + tn + '0 ＝ ' + (p2 * 10) + '（第二行往左移一位）。' + p1 + ' ＋ ' + (p2 * 10) + ' ＝ <b>' + ans + '</b>。',
        dg: function (x) { x = x[0]; if (x === p1 + p2) return '第二行是乘「' + tn + '0」，要往左移一位（後面補 0）再加起來。'; if (x === p1 || x === p2 * 10 || x === p2) return '兩行都乘完以後，要加起來才是答案。'; if (p10(Math.abs(x - ans))) return '兩行加起來的時候，可能漏了進位。'; return ''; } };
    },
    mul22: function () {
      var a = Math.random() < .4 ? ri(3, 9) : ri(13, 97), b = ri(13, 97); if (b % 10 === 0) b++;
      return mulTwo(a, b);
    },
    mul42: function () {
      var a = Math.random() < .3 ? ri(1, 9) * 1000 + ri(0, 9) * 10 + ri(1, 9) : ri(1001, 9999), b = Math.random() < .2 ? ri(2, 9) * 10 : ri(12, 98); if (b % 10 === 0 && b % 100 !== 0 && Math.random() < .5) b++;
      return mulTwo(a, b);
    },
    quick: function () {
      var t = ri(0, 3), a, b;
      if (t === 0) { a = ri(1, 9) * Math.pow(10, ri(1, 3)); b = ri(2, 9); }
      else if (t === 1) { a = ri(2, 9); b = ri(2, 9) * 10; }
      else if (t === 2) { a = ri(2, 9) * 10; b = ri(2, 9) * 10; }
      else { a = ri(11, 49); if (a % 10 === 0) a++; b = ri(2, 9) * 10; }
      var za = String(a).match(/0*$/)[0].length, zb = String(b).match(/0*$/)[0].length, ca = a / Math.pow(10, za), cb = b / Math.pow(10, zb), ans = a * b;
      return { q: '補 0 快算：<b class="num">' + a + ' × ' + b + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans], viz: { t: 'zero', a: a, b: b, ca: ca, cb: cb, za: za, zb: zb },
        ex: '先算 ' + ca + ' × ' + cb + ' ＝ ' + (ca * cb) + '，再在後面補 <b>' + (za + zb) + ' 個 0</b> → <b>' + ans + '</b>。',
        dg: function (x) { x = x[0]; if (x === ca * cb) return '別忘了在後面補 0：一共要補 ' + (za + zb) + ' 個。'; if (x * 10 === ans) return '少補了一個 0：兩個數後面一共有 ' + (za + zb) + ' 個 0。'; if (x === ans * 10) return '多補了一個 0：兩個數後面一共只有 ' + (za + zb) + ' 個 0。'; return ''; } };
    },
    angle: function () {
      var t = ri(0, 3), a;
      if (t === 0) { a = ri(4, 32) * 5; return { q: '一條直線（平角）被分成兩個角，一個角是 <b>' + a + '°</b>，另一個角是幾度？', fields: [{ pre: '', unit: '度' }], ans: [180 - a], viz: { t: 'line', base: 180, a: a }, ex: '平角是 180°，180° － ' + a + '° ＝ <b>' + (180 - a) + '°</b>。',
        dg: function (x) { x = x[0]; if (x === 90 - a) return '一條直線是平角 180°，不是直角 90°。'; if (x === 360 - a) return '一條直線是平角 180°，不是周角 360°。'; return ''; } }; }
      if (t === 1) { a = ri(2, 16) * 5; return { q: '一個直角被分成兩個角，一個角是 <b>' + a + '°</b>，另一個角是幾度？', fields: [{ pre: '', unit: '度' }], ans: [90 - a], viz: { t: 'line', base: 90, a: a }, ex: '直角是 90°，90° － ' + a + '° ＝ <b>' + (90 - a) + '°</b>。',
        dg: function (x) { x = x[0]; if (x === 180 - a) return '這題是直角 90°，不是平角 180°。'; return ''; } }; }
      if (t === 2) {
        var P = pick([[45, 30], [60, 30], [60, 45], [90, 30], [90, 45], [90, 60], [45, 60], [30, 45], [30, 60], [45, 90]]), sub = Math.random() < .4 && P[0] > P[1], A = P[0], Bv = P[1];
        return { q: '用兩塊三角板拼角：∠A 是 <b>' + A + '°</b>，∠B 是 <b>' + Bv + '°</b>。' + (sub ? '∠A 和 ∠B <b>相差</b>幾度？' : '∠A 和 ∠B <b>合起來</b>是幾度？'), fields: [{ pre: '', unit: '度' }], ans: [sub ? A - Bv : A + Bv],
          ex: sub ? '相差用減法：' + A + '° － ' + Bv + '° ＝ <b>' + (A - Bv) + '°</b>。' : '合起來用加法：' + A + '° ＋ ' + Bv + '° ＝ <b>' + (A + Bv) + '°</b>。',
          dg: function (x) { x = x[0]; if (sub && x === A + Bv) return '「相差」要用減法。'; if (!sub && x === Math.abs(A - Bv)) return '「合起來」要用加法。'; return ''; } };
      }
      var steps = pick([1, 2, 3, 4, 5, 6, 8, 9]), from = ri(1, 12), ccw = Math.random() < .4, to = ccw ? (((from - steps) % 12) + 12) % 12 || 12 : ((from % 12) + steps) % 12 || 12, dir = ccw ? '逆時針' : '順時針';
      return { q: '鐘面上，指針從 <b>' + from + '</b> ' + dir + '轉到 <b>' + to + '</b>，轉了幾度？', fields: [{ pre: '', unit: '度' }], ans: [steps * 30], viz: { t: 'clock', from: from, to: to, ccw: ccw },
        ex: '鐘面上相鄰兩個數字之間是 1 大格，1 大格是 30°。' + dir + '轉了 ' + steps + ' 大格，30° × ' + steps + ' ＝ <b>' + (steps * 30) + '°</b>。',
        dg: function (x) { x = x[0]; if (x === steps) return '轉了 ' + steps + ' 大格，每一大格是 30°，要算 30° × ' + steps + '。'; if (x === (12 - steps) * 30) return '是「' + dir + '」：' + (ccw ? '和時鐘指針轉的方向相反' : '照時鐘指針轉的方向') + '，從 ' + from + ' 轉到 ' + to + '。'; return ''; } };
    },
    /* 量角器讀數：看圖判斷要讀內圈還是外圈（課本 p.32～35：外圈從左到右 0～180，內圈從右到左 0～180） */
    protractor: function () {
      var inner = Math.random() < .5, d = pick([10, 20, 30, 40, 50, 60, 70, 80, 100, 110, 120, 130, 140, 150, 160, 170]);
      var other = 180 - d, near = d + 10;
      if (near > 170 || near === other) near = d - 10;
      var ring = inner ? '內圈' : '外圈', side = inner ? '右邊' : '左邊';
      return { kind: 'pick', q: '用量角器量這個角，它是幾度？<div class="qimg">' + protSVG(inner, d) + '</div>',
        opts: [d + '°', other + '°', near + '°'], a: 0,
        ex: '角的一邊對齊<b>' + side + '的 0</b>，那是<b>' + ring + '刻度</b>的 0，所以順著' + ring + '讀：<b>' + d + '°</b>。' + other + '° 是另一圈的數字，兩圈加起來是 180。' };
    },
    /* 角度分類 */
    angleKind: function () {
      var types = [
        { name: '銳角', range: [5, 85], def: '小於 90°' },
        { name: '直角', deg: 90, def: '等於 90°' },
        { name: '鈍角', range: [95, 175], def: '大於 90°、小於 180°' },
        { name: '平角', deg: 180, def: '等於 180°（一條直線）' },
        { name: '周角', deg: 360, def: '等於 360°（轉一整圈）' }
      ];
      var t = pick(types), d = t.deg || ri(t.range[0] / 5, t.range[1] / 5) * 5;
      var opts = ['銳角', '直角', '鈍角', '平角', '周角'];
      return { kind: 'pick', q: '有一個角是 <b>' + d + '°</b>，它是什麼角？', opts: opts, a: opts.indexOf(t.name),
        ex: d + '° ' + t.def + '，是<b>' + t.name + '</b>。' };
    },
    /* 順時針與逆時針 */
    clockDir: function () {
      var ccw = Math.random() < .5, steps = pick([2, 3, 4, 6]), from = ri(1, 12);
      var to = ccw ? (((from - steps) % 12) + 12) % 12 || 12 : ((from % 12) + steps) % 12 || 12;
      var dir = ccw ? '逆時針' : '順時針', wrongDir = ccw ? '順時針' : '逆時針';
      var wrongTo = ccw ? ((from % 12) + steps) % 12 || 12 : (((from - steps) % 12) + 12) % 12 || 12;
      return { kind: 'pick', q: '鐘面上，指針從 <b>' + from + '</b> ' + dir + '轉 <b>' + (steps * 30) + '°</b>，會轉到哪裡？',
        opts: [to].concat([wrongTo, from, (to % 12) + 1, ((to + 10) % 12) + 1].filter(function (x, k, arr) { return x !== to && arr.indexOf(x) === k; }).slice(0, 2)).map(String), a: 0,
        ex: dir + (ccw ? '是和時鐘指針相反的方向' : '是照時鐘指針的方向') + '。從 ' + from + ' ' + dir + '轉 ' + steps + ' 格（' + (steps * 30) + '°），到 <b>' + to + '</b>。' };
    },
    /* 拖曳：角度分類籃子 */
    angleSort: function () {
      var mk = function (k) {
        if (k === '銳角') return ri(2, 17) * 5;
        if (k === '直角') return 90;
        if (k === '鈍角') return ri(19, 35) * 5;
        if (k === '平角') return 180;
        return 360;
      };
      var kinds = ['銳角', '直角', '鈍角', '平角'].sort(function () { return Math.random() - .5; }).slice(0, 3);
      kinds.push(pick(kinds));
      return { kind: 'drag', mode: 'baskets', q: '看角度，把它們放進正確的籃子。',
        slots: [{ id: '銳角', label: '銳角（小於 90°）' }, { id: '直角', label: '直角（90°）' }, { id: '鈍角', label: '鈍角（大於 90°、小於 180°）' }, { id: '平角', label: '平角（180°）' }],
        items: kinds.map(function (k, i) { return { id: i + 1, deg: mk(k), slot: k }; }), need: 4,
        ex: '銳角小於 90°、直角是 90°、鈍角大於 90° 又小於 180°、平角是 180°。' };
    },
    div41: function () {
      var d, Q, R, N;
      for (var t = 0; t < 200; t++) { d = ri(2, 9); Q = ri(Math.ceil(1000 / d), Math.floor(9999 / d)); R = Math.random() < .3 ? 0 : ri(1, d - 1); N = d * Q + R; if (N >= 1000 && N <= 9999) break; }
      return { q: '<b class="num">' + N + ' ÷ ' + d + '</b> ＝ ？', fields: [{ pre: '商', unit: '' }, { pre: '餘數', unit: '' }], ans: [Q, R], viz: { t: 'div', N: N, d: d },
        ex: '商是 <b>' + Q + '</b>，餘數是 <b>' + R + '</b>。驗算：' + d + ' × ' + Q + (R ? ' ＋ ' + R : '') + ' ＝ ' + N + '。餘數要比除數 ' + d + ' 小。', dg: divDiag(N, d, Q, R) };
    },
    div32: function () {
      var d, Q, R, N;
      for (var t = 0; t < 200; t++) { d = Math.random() < .25 ? ri(2, 9) * 10 : ri(12, 98); if (d % 10 === 0 && d > 90) continue; Q = ri(2, Math.floor(999 / d)); R = Math.random() < .3 ? 0 : ri(1, d - 1); N = d * Q + R; if (N >= 100 && N <= 999) break; }
      return { q: '<b class="num">' + N + ' ÷ ' + d + '</b> ＝ ？', fields: [{ pre: '商', unit: '' }, { pre: '餘數', unit: '' }], ans: [Q, R], viz: { t: 'div', N: N, d: d },
        ex: '商是 <b>' + Q + '</b>，餘數是 <b>' + R + '</b>。驗算：' + d + ' × ' + Q + (R ? ' ＋ ' + R : '') + ' ＝ ' + N + '。', dg: divDiag(N, d, Q, R) };
    },
    div22: function () {
      // 課本活動 2：二位數÷整十、二位數÷二位數，被除數比除數小時商是 0
      var d, Q, R, N;
      for (var t = 0; t < 200; t++) {
        d = Math.random() < .3 ? ri(2, 5) * 10 : ri(11, 58);
        if (Math.random() < .12) { N = ri(10, d - 1); Q = 0; R = N; break; }
        Q = ri(1, Math.floor(99 / d)); R = Math.random() < .25 ? 0 : ri(1, d - 1); N = d * Q + R; if (N >= 20 && N <= 99) break;
      }
      return { q: '<b class="num">' + N + ' ÷ ' + d + '</b> ＝ ？', fields: [{ pre: '商', unit: '' }, { pre: '餘數', unit: '' }], ans: [Q, R], viz: { t: 'div', N: N, d: d },
        ex: Q === 0 ? N + ' 比 ' + d + ' 小，一個都分不到，商記 <b>0</b>，餘數就是 <b>' + N + '</b>。' : '把除數 ' + d + ' 想成接近的整十來估商。商是 <b>' + Q + '</b>，餘數是 <b>' + R + '</b>。驗算：' + d + ' × ' + Q + (R ? ' ＋ ' + R : '') + ' ＝ ' + N + '。',
        dg: function (v) { if (Q === 0 && v[0] !== 0) return '被除數 ' + N + ' 比除數 ' + d + ' 小，一個都分不到，商是 0。'; return divDiag(N, d, Q, R)(v); } };
    },
    div42: function () {
      // 課本活動 4：四位數÷二位數，商三位數，商中間可能有 0
      var d, Q, R, N, z = Math.random() < .35;
      for (var t = 0; t < 400; t++) { d = Math.random() < .2 ? ri(2, 9) * 10 : ri(12, 98); if (d % 10 === 0 && d > 90) continue; Q = ri(Math.ceil(1000 / d), Math.floor(9999 / d)); if (Q < 100 || Q > 999) continue; if (z && String(Q)[1] !== '0') continue; R = Math.random() < .25 ? 0 : ri(1, d - 1); N = d * Q + R; if (N >= 1000 && N <= 9999) break; }
      return { q: '<b class="num">' + N + ' ÷ ' + d + '</b> ＝ ？', fields: [{ pre: '商', unit: '' }, { pre: '餘數', unit: '' }], ans: [Q, R], viz: { t: 'div', N: N, d: d },
        ex: '商是 <b>' + Q + '</b>，餘數是 <b>' + R + '</b>。' + (String(Q)[1] === '0' ? '十位不夠分，要在商的十位記 0。' : '') + '驗算：' + d + ' × ' + Q + (R ? ' ＋ ' + R : '') + ' ＝ ' + N + '。', dg: divDiag(N, d, Q, R) };
    },
    km1: function () {
      var km = ri(1, 15), m = pick([0, ri(1, 9), ri(1, 9) * 10, ri(11, 99), ri(101, 999), ri(1, 9) * 100]);
      var ans = km * 1000 + m;
      if (!m) return { q: '<b class="num">' + km + ' 公里</b> ＝ ？ 公尺', fields: [{ pre: '', unit: '公尺' }], ans: [ans], viz: { t: 'road', total: ans }, ex: '1 公里 ＝ 1000 公尺，' + km + ' 公里 ＝ <b>' + ans + ' 公尺</b>。', dg: function (x) { x = x[0]; if (x === km * 100 || x === km * 10000) return '1 公里是 1000 公尺，後面有 3 個 0。'; return ''; } };
      return { q: '<b class="num">' + km + ' 公里 ' + m + ' 公尺</b> ＝ ？ 公尺', fields: [{ pre: '', unit: '公尺' }], ans: [ans], viz: { t: 'road', total: ans },
        ex: '1 公里 ＝ 1000 公尺。' + km + ' 公里 ＝ ' + (km * 1000) + ' 公尺，再加 ' + m + ' 公尺 ＝ <b>' + ans + ' 公尺</b>。' + (m < 100 ? '小心：' + m + ' 公尺要放在個位' + (m < 10 ? '' : '和十位') + '，前面補 0。' : ''),
        dg: function (x) { x = x[0]; if (m < 100 && x === +(String(km) + String(m))) return m + ' 公尺不能直接接在 ' + km + ' 後面：公尺要寫成 3 位，' + m + ' 要寫成 ' + String(m).padStart(3, '0') + '。'; if (x === km * 1000) return '別忘了再加上 ' + m + ' 公尺。'; if (x === km * 100 + m || x === km * 10000 + m) return '1 公里是 1000 公尺。'; return ''; } };
    },
    km2: function () {
      var km = ri(1, 15), m = pick([0, ri(1, 9) * 10, ri(11, 99), ri(101, 999)]), tot = km * 1000 + m;
      if (!m) return { q: '<b class="num">' + tot + ' 公尺</b> ＝ ？ 公里', fields: [{ pre: '', unit: '公里' }], ans: [km], viz: { t: 'road', total: tot }, ex: '每 1000 公尺是 1 公里：' + tot + ' 公尺 ＝ <b>' + km + ' 公里</b>。', dg: function (v) { if (v[0] === tot / 100 || v[0] === tot / 10) return '每 1000 公尺才是 1 公里，要把後面 3 個 0 拿掉。'; return ''; } };
      return { q: '<b class="num">' + tot + ' 公尺</b> ＝ ？ 公里 ？ 公尺', fields: [{ pre: '', unit: '公里' }, { pre: '', unit: '公尺' }], ans: [km, m], viz: { t: 'road', total: tot },
        ex: '每 1000 公尺是 1 公里：' + tot + ' 公尺 ＝ <b>' + km + ' 公里 ' + m + ' 公尺</b>。',
        dg: function (v) { if (v[0] === Math.floor(tot / 100) || v[0] === Math.floor(tot / 10000)) return '每 1000 公尺才是 1 公里。'; if (v[0] === km && v[1] !== m) return '公里對了！公尺是 ' + tot + ' 扣掉 ' + (km * 1000) + '。'; if (v[1] >= 1000) return '公尺滿 1000 就要換成 1 公里，公尺那格不會超過 999。'; return ''; } };
    },
    km3: function () {
      var t = ri(0, 3), plus, ak, am, bk, bm, tot;
      if (t === 3) { // 課本 p.68：2 公里 150 公尺 － 1500 公尺 ＝ ？ 公尺
        do { ak = ri(2, 6); am = pick([ri(0, 9) * 10, ri(100, 900)]); bm = ri(11, 29) * 100 + pick([0, 0, ri(1, 9) * 10]); tot = ak * 1000 + am - bm; } while (tot < 100 || tot >= 1000 * ak);
        return { q: '<b class="num">' + ak + ' 公里 ' + am + ' 公尺 － ' + bm + ' 公尺</b> ＝ ？ 公尺', fields: [{ pre: '', unit: '公尺' }], ans: [tot], viz: { t: 'road', total: tot },
          ex: '先都換成公尺：' + ak + ' 公里 ' + am + ' 公尺 ＝ ' + (ak * 1000 + am) + ' 公尺，' + (ak * 1000 + am) + ' － ' + bm + ' ＝ <b>' + tot + ' 公尺</b>。',
          dg: function (v) { if (v[0] === am - bm + ak * 100 || v[0] === Math.abs(am - bm)) return '先把 ' + ak + ' 公里 ' + am + ' 公尺換成公尺（' + (ak * 1000 + am) + '），再減。'; return ''; } };
      }
      do {
        plus = Math.random() < .5; ak = ri(2, 12); am = t === 2 ? ri(0, 99) : ri(100, 950); bk = t === 1 ? 0 : ri(1, ak - 1); bm = ri(100, 950);
        tot = plus ? ak * 1000 + am + bk * 1000 + bm : ak * 1000 + am - (bk * 1000 + bm);
      } while (tot < 1000);
      var k = Math.floor(tot / 1000), m = tot % 1000, B = (bk ? bk + ' 公里 ' : '') + bm + ' 公尺';
      return { q: '<b class="num">' + ak + ' 公里 ' + am + ' 公尺 ' + (plus ? '＋' : '－') + ' ' + B + '</b> ＝ ？', fields: [{ pre: '', unit: '公里' }, { pre: '', unit: '公尺' }], ans: [k, m], viz: { t: 'road', total: tot },
        ex: (plus ? '公尺加公尺，滿 1000 公尺進 1 公里' : '公尺減公尺，不夠減就借 1 公里 ＝ 1000 公尺') + '。也可以先都換成公尺再算。答案是 <b>' + k + ' 公里 ' + m + ' 公尺</b>。',
        dg: function (v) {
          if (v[1] >= 1000) return '公尺滿 1000，要進位成 1 公里。';
          if (!plus && am < bm && v[1] === bm - am) return '公尺不可以倒過來用 ' + bm + ' － ' + am + '：上面不夠減，要先跟公里借 1（＝1000 公尺）。';
          if (v[1] === m && v[0] === k + 1 && !plus) return '公尺不夠減時，向公里借了 1，公里要少 1。';
          if (v[1] === m && v[0] === k - 1 && plus) return '公尺加起來滿 1000 進位了，公里要多 1。';
          return '';
        } };
    },
    triAngle: function () {
      var t = ri(0, 2), a, b, c;
      if (t === 0) { a = 90; b = ri(4, 14) * 5; c = 90 - b; }
      else if (t === 1) { a = ri(19, 28) * 5; b = ri(3, Math.floor((180 - a) / 5) - 3) * 5; c = 180 - a - b; }
      else { for (var g = 0; g < 50; g++) { a = ri(9, 17) * 5; b = ri(9, 17) * 5; c = 180 - a - b; if (c < 90 && c > 0) break; } }
      var arr = [a, b, c].sort(function () { return Math.random() - .5; });
      var names = ['直角三角形', '鈍角三角形', '銳角三角形'];
      return { kind: 'pick', q: '一個三角形的三個角是 <b>' + arr.join('°、') + '°</b>，依「角」來分，它是什麼三角形？', opts: names, a: t,
        ex: t === 0 ? '有一個角是 90°（直角），是<b>直角三角形</b>。' : t === 1 ? '有一個角比 90° 大（鈍角），是<b>鈍角三角形</b>。' : '三個角都比 90° 小（銳角），是<b>銳角三角形</b>。' };
    },
    triSide: function () {
      var opts = ['正三角形', '等腰三角形', '三條邊不一樣長的三角形'], r = Math.random(), x, y, z;
      if (r < .3) { x = ri(3, 12); return { kind: 'pick', q: '三角形的三條邊都是 <b>' + x + ' 公分</b>，依「邊」來分，它是什麼三角形？', opts: opts, a: 0, ex: '三條邊都一樣長，是<b>正三角形</b>（也叫做等邊三角形），3 個角也都是 60°。' }; }
      if (r < .7) { x = ri(4, 12); do { y = ri(2, 2 * x - 1); } while (y === x); return { kind: 'pick', q: '三角形的三條邊是 <b>' + x + '、' + x + '、' + y + ' 公分</b>，依「邊」來分，它是什麼三角形？', opts: opts, a: 1, ex: '有 2 條邊一樣長，是<b>等腰三角形</b>。一樣長的兩條邊叫做腰，另一條叫做底邊。' }; }
      do { x = ri(3, 12); y = ri(3, 12); z = ri(3, 12); } while (x === y || y === z || x === z || x + y <= z || y + z <= x || x + z <= y);
      return { kind: 'pick', q: '三角形的三條邊是 <b>' + x + '、' + y + '、' + z + ' 公分</b>，依「邊」來分，它是什麼三角形？', opts: opts, a: 2, ex: '三條邊都不一樣長，是<b>三條邊不一樣長的三角形</b>。' };
    },
    triIso: function () {
      // 等腰三角形：兩個腰一樣長、兩個底角一樣大（課本活動 2）
      if (Math.random() < .5) { var L = ri(4, 12), B; do { B = ri(3, Math.min(12, 2 * L - 2)); } while (B === L);
        return { q: '等腰三角形 ABC 的一個腰是 <b>' + L + ' 公分</b>，底邊是 <b>' + B + ' 公分</b>。另一個腰是幾公分？', fields: [{ pre: '', unit: '公分' }], ans: [L], ex: '等腰三角形兩個<b>腰</b>一樣長，另一個腰也是 <b>' + L + ' 公分</b>。', dg: function (x) { return x[0] === B ? '底邊和腰不一樣：一樣長的是兩個腰。' : ''; } }; }
      var x = ri(6, 16) * 5; if (x === 60) x = 65;
      return { q: '等腰三角形的一個<b>底角</b>是 <b>' + x + '°</b>，另一個底角是幾度？', fields: [{ pre: '', unit: '度' }], ans: [x], ex: '等腰三角形的兩個<b>底角</b>一樣大，另一個底角也是 <b>' + x + '°</b>。', dg: function (v) { return v[0] === 180 - 2 * x ? '你算的是頂角。題目問的是另一個底角，兩個底角一樣大。' : ''; } };
    },
    triEqui: function () {
      var t = ri(0, 2), x = ri(3, 15);
      if (t === 0) return { q: '正三角形的每一個角是幾度？', fields: [{ pre: '', unit: '度' }], ans: [60], ex: '正三角形的 3 條邊一樣長，3 個角也一樣大，<b>都是 60°</b>。', dg: function (v) { return v[0] === 90 ? '正三角形沒有直角，每個角都是 60°。' : ''; } };
      if (t === 1) return { q: '正三角形的一條邊是 <b>' + x + ' 公分</b>，三條邊合起來（周長）是幾公分？', fields: [{ pre: '', unit: '公分' }], ans: [3 * x], ex: '正三角形 3 條邊一樣長：' + x + ' × 3 ＝ <b>' + (3 * x) + ' 公分</b>。', dg: function (v) { return v[0] === 2 * x ? '正三角形有 3 條邊，要乘 3。' : ''; } };
      return { q: '用一條 <b>' + (3 * x) + ' 公分</b>的繩子，剛好圍成一個正三角形。一條邊是幾公分？', fields: [{ pre: '', unit: '公分' }], ans: [x], ex: '3 條邊一樣長：' + (3 * x) + ' ÷ 3 ＝ <b>' + x + ' 公分</b>。', dg: function (v) { return v[0] === 3 * x * 3 ? '繩子是 3 條邊合起來的長度，要除以 3。' : ''; } };
    },
    /* 考卷錯題：看圖判斷銳角、直角、鈍角三角形（課本活動 3：用三角板的直角比比看）。
       在最大的角上畫橘色虛線表示直角，比比看那個角比直角大還是小。 */
    triLook: function () {
      var r = Math.random(), t = r < .4 ? 1 : r < .75 ? 2 : 0, th, be, c;
      if (t === 0) { th = 90; be = pick([30, 35, 40, 45, 50, 55, 60]); }
      else if (t === 1) { c = pick([[100, 50], [105, 45], [110, 40], [100, 30], [120, 35], [130, 25], [105, 25]]); th = c[0]; be = c[1]; }
      else { c = pick([[80, 75], [75, 70], [80, 60], [70, 65], [78, 78], [75, 60]]); th = c[0]; be = c[1]; }
      var names = ['直角三角形', '鈍角三角形', '銳角三角形'];
      return { kind: 'pick', q: '用<b>三角板的直角</b>比比看：橘色虛線和它旁邊的邊夾成直角。依「角」來分，這是什麼三角形？<div class="qimg">' + triLookSVG(th, be, pick([0, 35, 90, 150, 205, 270, 320]), Math.random() < .5) + '</div>',
        opts: names, a: t,
        ex: t === 0 ? '最大的角和三角板的直角一樣大（邊和虛線疊在一起），是直角。有 1 個直角的三角形是<b>直角三角形</b>。'
          : t === 1 ? '最大的角比三角板的直角（虛線）還大，是鈍角。有 1 個鈍角的三角形是<b>鈍角三角形</b>。'
          : '最大的角比三角板的直角（虛線）小，連最大的角都是銳角，所以 3 個角都是銳角，是<b>銳角三角形</b>。' };
    },
    /* 考卷錯題：畫正三角形的步驟（課本活動 4：畫邊 → 量角器量 60° → 另一邊畫一樣長 → 連起來） */
    equiDraw: function () {
      var L = ri(2, 8);
      return { q: '要畫一個邊長 <b>' + L + ' 公分</b>的正三角形。先畫出一條 ' + L + ' 公分的邊，接下來：用量角器在一端量出幾度的角？再沿著這個角的另一邊畫幾公分？',
        fields: [{ pre: '量出', unit: '度' }, { pre: '另一邊畫', unit: '公分' }], ans: [60, L],
        ex: '正三角形 3 條邊一樣長，3 個角都是 60°。① 畫一條 ' + L + ' 公分的邊 ② 用量角器量出 <b>60°</b> 的角 ③ 沿著角的另一邊畫 <b>' + L + ' 公分</b> ④ 把兩個端點連起來。畫完用直尺量第三條邊，也要是 ' + L + ' 公分。',
        dg: function (v) {
          if (v[0] === L && v[1] === 60) return '兩格寫反了：前面是角度（60 度），後面是長度（' + L + ' 公分）。';
          if (v[0] === 90) return '90° 是直角。正三角形的每個角都是 60°。';
          if (v[0] !== 60) return '正三角形的 3 個角一樣大，每個角都是 60°。';
          if (v[1] !== L) return '正三角形的 3 條邊一樣長，另一邊也要畫 ' + L + ' 公分。';
          return '';
        } };
    },
    /* 考卷錯題：找錯小偵探——畫正三角形，第一個錯的是哪一步？ */
    spotEqui: function () {
      var L = ri(3, 7), e = ri(0, 2), bad = pick([90, 45, 30]);
      var parts = ['① 用直尺畫出一條長 ' + L + ' 公分的邊', '② 用量角器在邊的一端量出 60° 的角', '③ 用直尺沿著這個角的另一邊，畫出長 ' + L + ' 公分的邊', '④ 把兩個端點連起來'], fix;
      if (e === 0) { parts[1] = '② 用量角器在邊的一端量出 ' + bad + '° 的角'; fix = '② 正三角形的每個角都是 <b>60°</b>，要量出 60° 的角，不是 ' + bad + '°。'; }
      else if (e === 1) { parts[2] = '③ 用直尺沿著這個角的另一邊，畫出長 ' + (L + 1) + ' 公分的邊'; fix = '③ 正三角形的 3 條邊一樣長，另一邊也要畫 <b>' + L + ' 公分</b>。'; }
      else { parts[2] = '③ 另一邊不用量，用看的畫到差不多的地方'; fix = '③ 另一邊一定要用直尺量出 <b>' + L + ' 公分</b>，不能用看的。'; }
      return { kind: 'spot', block: true, q: '小明要畫邊長 <b>' + L + ' 公分</b>的正三角形。他第一個錯的是哪一步？', parts: parts, bad: e === 0 ? 1 : 2, fix: fix,
        ex: '畫完要檢查：用直尺量第三條邊，也是 ' + L + ' 公分才對。' };
    },
    /* 找錯小偵探：小明的算法裡，第一個錯在哪一步？ */
    spotMul: function () {
      var a = ri(101, 999), b = ri(12, 98); if (b % 10 === 0) b++;
      var u = b % 10, tn = Math.floor(b / 10), p1 = a * u, p2 = a * tn * 10, q1 = p1, q2 = p2, s;
      var carries = []; String(a).split('').reverse().reduce(function (c, ch, i) { var x = +ch * u + c; if (x >= 10) carries.push(Math.floor(x / 10) * Math.pow(10, i + 1)); return Math.floor(x / 10); }, 0);
      var e = ri(carries.length ? 0 : 1, 2);
      if (e === 0) q1 = p1 - pick(carries.filter(function (v) { return v < p1; }).concat([carries[0]])); // 漏加一個進位
      if (e === 1) q2 = a * tn; // 第二行沒有往左移
      s = q1 + q2; if (e === 2) s = p1 + p2 + pick([-1, 1]) * pick([100, 1000]);
      if (q1 <= 0 || s <= 0) return GEN.spotMul();
      var parts = ['① ' + a + ' × ' + u + ' ＝ ' + q1, '② ' + a + ' × ' + tn + '0 ＝ ' + q2, '③ ' + q1 + ' ＋ ' + q2 + ' ＝ ' + s];
      var fix = ['① ' + a + ' × ' + u + ' ＝ ' + p1 + '（有一位的進位漏加了）', '② ' + a + ' × ' + tn + '0 ＝ ' + p2 + '（乘十位要往左移一位，後面補 0）', '③ ' + p1 + ' ＋ ' + p2 + ' ＝ ' + (p1 + p2)][e];
      return { kind: 'spot', block: true, q: '小明算 <b class="num">' + a + ' × ' + b + '</b>，他第一個算錯的是哪一步？', parts: parts, bad: e, fix: fix, ex: '正確答案是 <b>' + (a * b) + '</b>。' };
    },
    spotKm: function () {
      var km = ri(2, 15), m = pick([ri(1, 9) * 10, ri(11, 99), ri(101, 999)]), ans = km * 1000 + m, e = ri(0, 1), w1 = km * 1000, w3 = ans;
      if (e === 0) { w1 = km * 100; w3 = w1 + m; }
      else w3 = m < 100 ? +(String(km) + String(m)) : ans + 100;
      var parts = ['① ' + km + ' 公里 ＝ ' + w1 + ' 公尺', '② ' + w1 + ' 公尺 ＋ ' + m + ' 公尺', '③ ＝ ' + w3 + ' 公尺'];
      var fix = e === 0 ? '① ' + km + ' 公里 ＝ ' + (km * 1000) + ' 公尺（1 公里 ＝ 1000 公尺）' : '③ ＝ ' + ans + ' 公尺（' + (km * 1000) + ' ＋ ' + m + '）';
      return { kind: 'spot', block: true, q: '小明把 <b class="num">' + km + ' 公里 ' + m + ' 公尺</b> 換成公尺，他第一個算錯的是哪一步？', parts: parts, bad: e === 0 ? 0 : 2, fix: fix, ex: '正確答案是 <b>' + ans + ' 公尺</b>。' };
    },
    spotAngle: function () {
      var a = ri(4, 16) * 5, e = ri(0, 1), base = e === 0 ? 90 : 180, res = base - a;
      if (e === 1) res = 180 - a + pick([-10, 10]);
      var parts = ['① 一條直線是平角，平角是 ' + base + '°', '② 另一個角 ＝ ' + base + '° － ' + a + '°', '③ ＝ ' + res + '°'];
      var fix = e === 0 ? '① 平角是 180°（90° 是直角）' : '③ 180° － ' + a + '° ＝ ' + (180 - a) + '°';
      return { kind: 'spot', block: true, q: '一條直線被分成兩個角，一個是 <b>' + a + '°</b>。小明算另一個角，他第一個錯的是哪一步？', parts: parts, bad: e === 0 ? 0 : 2, fix: fix, ex: '另一個角是 <b>' + (180 - a) + '°</b>。' };
    },
    spotBig: function () {
      var n, hi, lo;
      do { n = bigNum(ri(7, 8), .35); hi = Math.floor(n / 1e4); lo = n % 1e4; } while (!lo || (lo >= 1000 && readNum(lo).indexOf('零') < 0));
      var e = ri(0, 1), wl = String(lo).padStart(4, '0'), wn = String(n);
      if (e === 0) { wl = lo < 1000 ? String(lo) : String(lo).replace(/(\d)0/, '$1'); wn = String(hi) + wl; } // 常見錯誤：萬後面沒補滿 4 位，或把「零」漏掉
      else wn = String(hi) + String(lo);
      if (e === 1 && wn === String(n)) return GEN.spotBig();
      var loTxt = (lo < 1000 ? '零' : '') + readNum(lo).replace(/^零/, '');
      var parts = ['① 「' + readNum(hi) + '萬」→ ' + hi + ' 萬', '② 「' + loTxt + '」→ ' + wl, '③ 合起來 → ' + grp(+wn)];
      var fix = e === 0 ? '② 「' + loTxt + '」要寫成 ' + String(lo).padStart(4, '0') + '（萬後面一定有 4 位，沒有的位補 0）' : '③ 合起來是 ' + grp(n) + '（萬後面要有 4 位：' + String(lo).padStart(4, '0') + '）';
      return { kind: 'spot', block: true, q: '小明把「<b>' + readNum(n) + '</b>」寫成數字，他第一個錯的是哪一步？', parts: parts, bad: e === 0 ? 1 : 2, fix: fix, ex: '正確答案是 <b>' + grp(n) + '</b>。' };
    },
    /* 拖曳：國語部件拼字 */
    parts: function (card) {
      var pool = PARTS.filter(function (p) { return p[1] !== card.c; }), wa = pool.filter(function (p) { return p[3] !== card.a; }).sort(function () { return Math.random() - .5; })[0], wb = pool.filter(function (p) { return p[4] !== card.b; }).sort(function () { return Math.random() - .5; })[0];
      var k = card.tx ? card.tx.indexOf(card.c) : -1;
      return { kind: 'drag', mode: 'char', lay: card.lay, q: '看注音，用部件拼出國字：' + (k >= 0 ? '<span class="dsent">' + card.tx.slice(0, k) + '<b>（' + card.zy + '）</b>' + card.tx.slice(k + 1) + '</span>' : '<b>' + card.zy + '</b>'),
        slots: card.lay === 'lr' ? [{ id: 'a', label: '左' }, { id: 'b', label: '右' }] : [{ id: 'a', label: '上' }, { id: 'b', label: '下' }],
        items: [{ id: 1, html: card.a, slot: 'a' }, { id: 2, html: card.b, slot: 'b' }, { id: 3, html: wa[3], slot: '' }, { id: 4, html: wb[4], slot: '' }].sort(function () { return Math.random() - .5; }),
        need: 2, done: '<span class="dbig">' + card.c + '</span>　' + card.zy, ex: '「' + card.c + '」是' + (card.lay === 'lr' ? '左邊「' + card.a + '」、右邊「' + card.b + '」' : '上面「' + card.a + '」、下面「' + card.b + '」') + '。' };
    },
    /* 拖曳：魚的身體構造（課本 2-3 的圖示名稱），每次放 4 個 */
    fishParts: function () {
      var P = [['口', 9, 52], ['鰓蓋', 30, 50], ['背鰭', 47, 12], ['尾鰭', 91, 50], ['臀鰭', 66, 84], ['胸鰭', 38, 66], ['腹鰭', 50, 86]];
      var pick4 = P.slice().sort(function () { return Math.random() - .5; }).slice(0, 4);
      return { kind: 'drag', mode: 'board', board: 'fish', q: '把名稱拖到魚身上正確的位置（也可以先點名稱，再點位置）。',
        slots: pick4.map(function (p) { return { id: p[0], x: p[1], y: p[2] }; }), items: pick4.map(function (p, i) { return { id: i + 1, html: p[0], slot: p[0] }; }).sort(function () { return Math.random() - .5; }),
        need: 4, ex: '魚用鰓呼吸：口張開、鰓蓋閉合，水由口進入魚鰓。魚透過鰭擺動游泳，身上有背鰭、尾鰭、臀鰭、胸鰭、腹鰭。' };
    },
    /* 拖曳：水生植物放到池塘裡正確的地方 */
    pondPlants: function () {
      var fl = pick(['布袋蓮', '大萍']);
      return { kind: 'drag', mode: 'board', board: 'pond', q: '把植物拖到池塘裡它生長的地方。',
        slots: [{ id: 't', x: 14, y: 30, w: 24, label: '挺水性：葉挺出水面' }, { id: 'f', x: 40, y: 49, w: 24, label: '浮葉性：葉片平貼水面，根在土裡' }, { id: 'p', x: 66, y: 49, w: 24, label: '漂浮性：浮在水面，根漂著' }, { id: 's', x: 78, y: 78, w: 22, label: '沉水性：整株在水面下' }],
        items: [{ id: 1, html: '蓮', slot: 't' }, { id: 2, html: '睡蓮', slot: 'f' }, { id: 3, html: fl, slot: 'p' }, { id: 4, html: '水蘊草', slot: 's' }].sort(function () { return Math.random() - .5; }),
        need: 4, ex: '蓮是挺水性、睡蓮是浮葉性、' + fl + '是漂浮性、水蘊草是沉水性。' };
    },
    /* 拖曳：三角形分類籃子 */
    triSort: function () {
      var mk = function (t) { var a, b, c; if (t === 0) { a = 90; b = ri(5, 12) * 5; c = 90 - b; } else if (t === 1) { a = ri(20, 26) * 5; b = ri(4, Math.floor((180 - a) / 5) - 4) * 5; c = 180 - a - b; } else { do { a = ri(10, 17) * 5; b = ri(10, 17) * 5; c = 180 - a - b; } while (c >= 90 || c < 30); } return [a, b, c]; };
      var types = [0, 1, 2].sort(function () { return Math.random() - .5; }); types.push(ri(0, 2));
      return { kind: 'drag', mode: 'baskets', q: '看三個角的度數，把三角形放進正確的籃子。',
        slots: [{ id: '2', label: '銳角三角形' }, { id: '0', label: '直角三角形' }, { id: '1', label: '鈍角三角形' }],
        items: types.map(function (t, i) { return { id: i + 1, tri: mk(t), slot: String(t) }; }), need: 4,
        ex: '有一個直角（90°）是直角三角形；有一個鈍角（比 90° 大）是鈍角三角形；三個角都是銳角（比 90° 小）是銳角三角形。' };
    },
    /* 自然：看月相猜農曆 */
    moon: function () {
      var P = [[40, '初三、初四'], [90, '初七、初八'], [180, '十五、十六'], [270, '廿二、廿三']], i = ri(0, 3);
      var ang = {}; P.forEach(function (p) { ang[p[1]] = p[0]; });
      return { kind: 'pick', img: moonSVG(P[i][0], 120), q: '看到這樣的月亮，大約是農曆哪幾天？', opts: P.map(function (p) { return p[1]; }), a: i, wi: { t: 'moon', ang: ang },
        ex: ['初三、初四是彎彎的鐮刀月，右邊亮。', '初七、初八是上弦月，右半邊亮。', '十五、十六月亮最圓，課本叫做「望」。', '廿二、廿三是下弦月，左半邊亮。'][i] };
    },
    /* 自然：這種生物住在哪一種水域？ */
    water: function () {
      var W = [['水田', ['泥鰍', '石田螺', '浮萍', '水稻'], ['海龜', '小丑魚', '海藻']], ['生態池', ['香蒲', '布袋蓮', '褐樹蛙', '蓋斑鬥魚'], ['海龜', '小丑魚', '海藻']],
        ['河川', ['苦花魚', '拉氏清溪蟹', '臺灣水龍'], ['海龜', '小丑魚', '水稻']], ['海洋', ['海龜', '小丑魚', '海藻'], ['泥鰍', '石田螺', '水稻', '苦花魚', '香蒲']]];
      var w = pick(W), right = pick(w[1]), opts = [right].concat(w[2].slice().sort(function () { return Math.random() - .5; }).slice(0, 2));
      return { kind: 'pick', q: '課本到<b>' + w[0] + '</b>調查時，看到了下面哪一種生物？', opts: opts, a: 0, ex: '課本在' + w[0] + '看到：' + w[1].join('、') + '。' };
    },
    /* ===== 第 7 單元 小數（課本 p.85～98） ===== */
    decGrid: function () {
      var k = pick([ri(1, 9), ri(1, 9) * 10, ri(11, 99), ri(11, 99), ri(11, 99)]), whole = Math.random() < .15, h = k + (whole ? 100 : 0);
      var pic = (whole ? gridSVG(100, 110) + ' ' : '') + gridSVG(k, 110);
      return decQ('一張正方形色紙平分成 100 格，塗色的部分是幾張？<div class="qimg">' + pic + '</div>', h, '張',
        '1 格是 1/100 張，也就是 <b>0.01 張</b>。' + (whole ? '1 整張再加 ' : '') + k + ' 格是 ' + k + ' 個 0.01，' + (whole ? '合起來是 ' : '是 ') + '<b>' + fmtD(h) + ' 張</b>。',
        function (r, x) { if (x === k || x === h) return '1 格是 0.01 張：' + k + ' 格是 ' + k + ' 個 0.01，要寫成小數。'; if (k < 10 && r === k * 10) return k + ' 格是 ' + k + ' 個 0.01，是 0.0' + k + '；0.' + k + ' 要塗 ' + (k * 10) + ' 格（' + k + ' 整條）。'; if (r === Math.floor(k / 10) * 10 + (whole ? 100 : 0) && k % 10) return '別忘了零散的 ' + (k % 10) + ' 格，每格是 0.01。'; return ''; });
    },
    decBuild: function () {
      var a = Math.random() < .15 ? ri(10, 20) : ri(0, 9), b = Math.random() < .25 ? 0 : ri(1, 9), c = Math.random() < .3 ? ri(10, 19) : ri(1, 9), h = a * 100 + b * 10 + c;
      var parts = []; if (a) parts.push(a + ' 個 1'); if (b) parts.push(b + ' 個 0.1'); parts.push(c + ' 個 0.01');
      return decQ('<b>' + (parts.length > 1 ? parts.slice(0, -1).join('、') + ' 和 ' + parts[parts.length - 1] : parts[0]) + '</b> 合起來是多少？', h, '',
        (c >= 10 ? c + ' 個 0.01 是 ' + fmtD(c) + '：10 個 0.01 換成 1 個 0.1。' : '') + '1 記在個位、0.1 記在十分位、0.01 記在百分位，合起來是 <b>' + fmtD(h) + '</b>。',
        function (r, x) { if (c >= 10 && r === a * 100 + b * 10 + c % 10) return '十分位忘了加上換來的 1 個 0.1（10 個 0.01 ＝ 0.1）。'; if (!b && c < 10 && r === a * 100 + c * 10) return '沒有 0.1 的時候，十分位要寫 0：' + fmtD(h) + '。'; if (c >= 10 && String(x).indexOf(String(c)) > 0) return c + ' 個 0.01 是 ' + fmtD(c) + '，不能直接把 ' + c + ' 接在後面。'; return ''; });
    },
    decSplit: function () {
      var a = ri(1, 20), b = Math.random() < .3 ? 0 : ri(1, 9), c = Math.random() < .3 ? 0 : ri(1, 9); if (!b && !c) c = ri(1, 9);
      var h = a * 100 + b * 10 + c, rev = Math.random() < .3;
      var f = rev ? [{ pre: '', unit: '個 0.01' }, { pre: '', unit: '個 0.1' }, { pre: '', unit: '個 1' }] : [{ pre: '', unit: '個 1' }, { pre: '', unit: '個 0.1' }, { pre: '', unit: '個 0.01' }];
      var ans = rev ? [c, b, a] : [a, b, c];
      return { q: '<b class="num">' + fmtD(h) + '</b> 是幾個' + (rev ? ' 0.01、幾個 0.1 和幾個 1' : ' 1、幾個 0.1 和幾個 0.01') + ' 合起來的？', fields: f, ans: ans,
        ex: fmtD(h) + '：個位是 ' + a + '、十分位是 ' + b + '、百分位是 ' + c + '，所以是 ' + a + ' 個 1、' + b + ' 個 0.1 和 ' + c + ' 個 0.01。',
        dg: function (v) { if (rev && v[0] === a && v[2] === c) return '看清楚每一格問的是 0.01、0.1 還是 1：這一題的順序是倒過來的。'; if (!c && (rev ? v[0] : v[2]) === b) return fmtD(h) + ' 的百分位是 0，所以有 0 個 0.01；' + b + ' 是 0.1 的個數。'; if (!b && (rev ? v[1] : v[1]) === c) return '十分位是 0，' + c + ' 在百分位，是 ' + c + ' 個 0.01。'; return ''; } };
    },
    decCount: function () {
      if (Math.random() < .5) { var n = pick([ri(1, 99), ri(1, 9) * 10, 100]);
        return decQ('<b>' + n + ' 個 0.01</b> 合起來是多少？', n, '', n + ' 個 0.01 是 <b>' + fmtD(n) + '</b>' + (n % 10 === 0 ? '（' + (n / 10) + ' 個 0.1' + (n === 100 ? '，就是 1' : '') + '）' : '') + '。',
          function (r, x) { if (x === n) return '是 ' + n + ' 個 0.01，要寫成小數。'; if (n % 10 === 0 && r === n / 10) return '10 個 0.01 是 0.1，' + n + ' 個 0.01 是 ' + (n / 10) + ' 個 0.1，就是 ' + fmtD(n) + '。'; return ''; }); }
      var m = pick([ri(1, 99), ri(1, 9) * 10]);
      return { q: '<b class="num">' + fmtD(m) + '</b> 是幾個 0.01？', fields: [{ pre: '', unit: '個' }], ans: [m], ex: fmtD(m) + ' 是 <b>' + m + ' 個 0.01</b>' + (m % 10 === 0 ? '（' + (m / 10) + ' 整條，每條 10 格）' : '') + '。',
        dg: function (v) { if (m % 10 === 0 && v[0] === m / 10) return fmtD(m) + ' 是 ' + (m / 10) + ' 個 0.1，也就是 ' + m + ' 個 0.01。'; return ''; } };
    },
    // 作業錯題（2026/12）：題目問「幾個 0.1」，要填的是個數，不是把小數再寫一次
    decTenths: function () {
      var n = pick([ri(2, 9), ri(2, 9), ri(11, 29)]), v = (n / 10).toFixed(2), q, how = '';
      if (Math.random() < .5) q = '<b class="num">' + v + '</b> 是幾個 0.1？';
      else { var b = ri(1, 9), big = ((n * 10 + b) / 100).toFixed(2); q = '<b class="num">' + big + ' － 0.0' + b + '</b> 的答案，是幾個 0.1？'; how = big + ' － 0.0' + b + ' ＝ ' + v + '。'; }
      return { q: q, fields: [{ pre: '', unit: '個 0.1' }], ans: [n],
        ex: how + v + ' 和 ' + fmtD(n * 10) + ' 一樣大，是 <b>' + n + ' 個 0.1</b>。題目問「幾個」，要填個數 ' + n + '，不是填 ' + fmtD(n * 10) + '。',
        dg: function (x) { if (x[0] === n * 10) return n * 10 + ' 是「幾個 0.01」。題目問的是幾個 0.1。'; return ''; } };
    },
    decPlace: function () {
      var d; do { d = [ri(1, 9), ri(0, 9), ri(1, 9), ri(1, 9)]; } while (new Set(d).size < 4);
      var h = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], k = ri(0, 3), nm = ['十位', '個位', '十分位', '百分位'][k];
      return { q: '<b class="num">' + fmtD(h) + '</b> 的<b>' + nm + '</b>數字是多少？', fields: [{ pre: '', unit: '' }], ans: [d[k]],
        ex: '小數點左邊是個位、十位；右邊第 1 位是十分位、第 2 位是百分位。' + fmtD(h) + ' 的' + nm + '是 <b>' + d[k] + '</b>。',
        dg: function (v) { var i = d.indexOf(v[0]); if (i < 0) return ''; if (k === 2 && i === 0) return '十位在小數點左邊第 2 位，十分位在小數點右邊第 1 位。'; if (k === 3 && i === 2) return '百分位是小數點右邊第 2 位，記的是有幾個 0.01。'; if (k === 1 && i === 0) return '個位緊貼在小數點的左邊。'; return '一位一位數：十位、個位、小數點、十分位、百分位。'; } };
    },
    decRead: function () {
      var w = pick([ri(1, 9), ri(10, 99), 0]), f = pick([ri(1, 9), ri(1, 9) * 10, ri(11, 99), ri(1, 9)]), h = w * 100 + f; if (f % 10 === 0 && Math.random() < .5) h = w * 100 + ri(1, 9);
      var s = fmtD(h), dec = s.split('.')[1] || '';
      if (Math.random() < .5) {
        var right = readD(h), opts = [right], wr = [];
        if (dec.length === 2 && dec[0] !== '0') wr.push(readNum(w) + '點' + readNum(+dec)); // 小數部分當整數讀
        if (w >= 10) wr.push(String(w).split('').map(function (c) { return DIG[+c]; }).join('') + '點' + dec.split('').map(function (c) { return DIG[+c]; }).join(''));
        if (dec.indexOf('0') === 0) wr.push(readNum(w) + '點' + DIG[+dec[1]]);
        wr.push(readNum(w) + '點' + dec.split('').reverse().map(function (c) { return DIG[+c]; }).join(''));
        wr.forEach(function (x) { if (opts.indexOf(x) < 0 && opts.length < 3) opts.push(x); });
        if (opts.length < 2) return GEN.decRead();
        return { kind: 'pick', q: '<b class="num">' + s + '</b> 怎麼讀？', opts: opts, a: 0, ex: '整數部分照平常讀，小數點讀「點」，小數點後面<b>一個數字一個數字</b>讀，0 讀「零」：' + s + ' 讀作<b>' + right + '</b>。' };
      }
      var opts2 = [s], alt = [];
      if (dec.length === 2 && dec[0] === '0') { alt.push(w + '.' + dec[1]); alt.push(String(w * 10) + '.' + dec[1]); }
      alt.push(fmtD(h * 10 > 9999 ? h + 1 : h * 10)); alt.push(String(w) + String(dec));
      alt.forEach(function (x) { if (opts2.indexOf(x) < 0 && opts2.length < 3 && x !== s) opts2.push(x); });
      return { kind: 'pick', q: '「<b>' + readD(h) + '</b>」要怎麼寫？', opts: opts2, a: 0, ex: '「點」前面是整數部分，「點」後面一個字是一位：' + readD(h) + ' 寫成 <b>' + s + '</b>。' };
    },
    decCm: function () {
      var t = ri(0, 2), cm, ex, q;
      if (t === 0) { cm = pick([ri(1, 9), ri(1, 9) * 10, ri(11, 99)]); q = '<b>' + cm + ' 公分</b> ＝ ？ 公尺'; }
      else if (t === 1) { cm = ri(101, 300); q = '<b>' + cm + ' 公分</b> ＝ ？ 公尺'; }
      else { var a = ri(1, 3), b = Math.random() < .35 ? ri(1, 9) : ri(11, 99); cm = a * 100 + b; q = '<b>' + a + ' 公尺 ' + b + ' 公分</b> ＝ ？ 公尺'; }
      return decQ(q, cm, '公尺', '1 公分 ＝ 0.01 公尺。' + cm + ' 公分是 ' + cm + ' 個 0.01 公尺，就是 <b>' + fmtD(cm) + ' 公尺</b>。',
        function (r, x) { if (x === cm) return '題目問的是公尺：1 公分是 0.01 公尺。'; var b = cm % 100; if (b < 10 && r === Math.floor(cm / 100) * 100 + b * 10) return b + ' 公分是 0.0' + b + ' 公尺，要寫在百分位。'; if (r * 10 === cm) return '100 公分才是 1 公尺：' + cm + ' 公分是 ' + fmtD(cm) + ' 公尺。'; return ''; });
    },
    decM: function () {
      var h = pick([ri(101, 399), ri(11, 39) * 10]), a = Math.floor(h / 100), b = h % 100;
      if (Math.random() < .3) { var s = pick([ri(1, 9) * 10, ri(11, 99), ri(1, 9)]); return { q: '<b>' + fmtD(s) + ' 公尺</b> ＝ ？ 公分', fields: [{ pre: '', unit: '公分' }], ans: [s], ex: fmtD(s) + ' 公尺是 ' + s + ' 個 0.01 公尺，就是 <b>' + s + ' 公分</b>。', dg: function (v) { return s % 10 === 0 && v[0] === s / 10 ? fmtD(s) + ' 公尺是 ' + s + ' 個 0.01 公尺，所以是 ' + s + ' 公分。' : ''; } }; }
      return { q: '<b>' + fmtD(h) + ' 公尺</b> ＝ ？ 公尺 ？ 公分', fields: [{ pre: '', unit: '公尺' }, { pre: '', unit: '公分' }], ans: [a, b],
        ex: '個位的 ' + a + ' 是 ' + a + ' 公尺；小數部分是 ' + b + ' 個 0.01 公尺，就是 ' + b + ' 公分。答案是 <b>' + a + ' 公尺 ' + b + ' 公分</b>。',
        dg: function (v) { if (b % 10 === 0 && v[1] === b / 10) return '十分位的 ' + (b / 10) + ' 是 ' + (b / 10) + ' 個 0.1 公尺，就是 ' + b + ' 公分。'; if (b < 10 && v[1] === b * 10) return '百分位的 ' + b + ' 是 ' + b + ' 個 0.01 公尺，就是 ' + b + ' 公分。'; return ''; } };
    },
    decCmp: function () {
      var t = ri(0, 4), A, B, sa, sb;
      if (t === 0) { var w = ri(0, 9), x = ri(1, 9); A = w * 100 + x * 10; B = w * 100 + (x - 1) * 10 + ri(1, 9); if (x === 1) B = w * 100 + ri(1, 9); }
      else if (t === 1) { var d = [ri(1, 9), ri(1, 9), ri(1, 9)]; A = d[0] * 1000 + d[1] * 100 + d[2] * 10; B = d[0] * 100 + d[1] * 10 + d[2]; }
      else if (t === 2) { A = ri(10, 12) * 100 + ri(1, 9) * 10; B = ri(8, 9) * 100 + ri(50, 99); }
      else if (t === 3) { A = ri(1, 20) * 100 + ri(1, 9) * 10; B = A; }
      else { A = ri(1, 9) * 100 + ri(1, 9); B = Math.floor(A / 100) * 100 + (A % 100) * 10; if (Math.random() < .4) B = A; }
      if (Math.random() < .5) { var tt = A; A = B; B = tt; }
      sa = t === 3 && Math.random() < .5 ? fmtD(A) + '0' : (t === 4 && Math.random() < .5 ? readD(A) : fmtD(A)); sb = fmtD(B);
      if (t === 3 && sa === fmtD(A) && A % 10 === 0) sa = fmtD(A) + '0';
      var a = A > B ? 0 : A < B ? 1 : 2;
      var p2s = function (x) { return Math.floor(x / 100) + '.' + ('0' + x % 100).slice(-2); };
      var why = t === 0 ? '位數不一樣時，在後面補 0 再比：' + p2s(A) + ' 和 ' + p2s(B) + '，比百分之幾就看得出來。'
        : t === 1 ? '數字一樣，但小數點的位置不一樣：' + fmtD(Math.max(A, B)) + ' 的整數部分比較大。'
          : t === 2 ? '先比整數部分：' + Math.floor(Math.max(A, B) / 100) + ' 比 ' + Math.floor(Math.min(A, B) / 100) + ' 大，後面的小數就不用比了。'
            : t === 3 ? '末位的 0 可以省略：' + sa + ' 和 ' + sb + ' 一樣大。' : '把國字讀法先寫成數字再比。';
      return { kind: 'pick', q: '在 □ 裡填 ＞、＜ 或 ＝：<div class="q2"><b class="num">' + sa + '</b> □ <b class="num">' + sb + '</b></div>', opts: ['＞', '＜', '＝'], a: a, ex: '先比整數部分，再比十分位，再比百分位。' + why };
    },
    decSeq: function () {
      var st = Math.random() < .8 ? 1 : 10, dir = Math.random() < .7 ? 1 : -1, cross = Math.random() < .5, base;
      if (st === 1) base = cross ? pick([ri(0, 9) * 10 + 7, ri(1, 3) * 100 - 3]) + (dir < 0 ? 6 : 0) : ri(1, 290);
      else base = ri(1, 25) * 10 + (Math.random() < .5 ? ri(1, 9) : 0);
      if (dir < 0) base += st * 5;
      var arr = []; for (var i = 0; i < 5; i++) arr.push(base + dir * st * i);
      if (arr.some(function (x) { return x <= 0; })) return GEN.decSeq();
      var p = ri(1, 4); if (cross) { for (var j = 1; j < 5; j++) if (arr[j] % 10 === 0) { p = j; break; } }
      return decQ('依序' + (dir > 0 ? '加' : '減') + '下去，□ 是多少？<div class="seq">' + arr.map(function (x, i) { return i === p ? '<span class="blank">□</span>' : fmtD(x); }).join('、') + '</div>', arr[p], '',
        '每次' + (dir > 0 ? '多' : '少') + ' ' + fmtD(st) + '，所以 □ 是 <b>' + fmtD(arr[p]) + '</b>。' + (arr[p] % 10 === 0 ? '（末位的 0 可以省略）' : ''),
        function (r, x) { if (dir > 0 && r < arr[p - 1]) return fmtD(arr[p - 1]) + ' 再多 ' + fmtD(st) + '，是 ' + fmtD(arr[p]) + '：' + (arr[p] % 100 === 0 ? '100 個 0.01 就是 1。' : '10 個 0.01 就是 0.1。'); if (dir < 0 && r > arr[p - 1]) return '數字越來越小喔，' + fmtD(arr[p - 1]) + ' 少 ' + fmtD(st) + ' 是 ' + fmtD(arr[p]) + '。'; return '先算相鄰兩個數差多少。'; });
    },
    decAdd: function () {
      var t = ri(0, 4), a, b;
      if (t === 0) { a = ri(101, 899); b = ri(101, 899); }
      else if (t === 1) { a = ri(1, 9) * 100 + ri(1, 9) * 10; b = ri(101, 999); }
      else if (t === 2) { a = ri(11, 99); b = ri(2, 20) * 100; }
      else if (t === 3) { a = ri(101, 899); b = (Math.ceil(a / 100) + ri(0, 3)) * 100 - a; if (b < 11) b += 100; }
      else { a = ri(1, 9) * 100 + ri(1, 9) * 10; b = ri(10, 20) * 100 + ri(11, 99); }
      if (a % 100 === 0 && b % 100 === 0) return GEN.decAdd();
      if (Math.random() < .5) { var t2 = a; a = b; b = t2; }
      var h = a + b, sa = fmtD(a), sb = fmtD(b);
      var rightAlign = function (x, y) { var dx = sx(x), dy = sx(y), m = Math.max(dx, dy); return Math.round((x / Math.pow(10, 2 - dx) + y / Math.pow(10, 2 - dy)) * Math.pow(10, 2 - m)); }; // 末位對齊的錯誤
      function sx(x) { var s = fmtD(x); return s.indexOf('.') < 0 ? 0 : s.split('.')[1].length; }
      var wrong = sx(a) !== sx(b) ? rightAlign(a, b) : -1;
      return decQ('<b class="num">' + sa + ' ＋ ' + sb + '</b> ＝ ？', h, '', '直式要<b>小數點對齊</b>（' + (sx(a) === 0 || sx(b) === 0 ? '整數的個位對齊個位' : '同一位對齊') + '），從百分位開始加，滿 10 要進 1。答案是 <b>' + fmtD(h) + '</b>' + (h % 10 === 0 && h % 100 ? '（末位的 0 可以省略）' : '') + '。',
        function (r) { if (r === wrong) return '直式要小數點對齊，不是最後一位對齊：' + (sx(a) < sx(b) ? sa : sb) + ' 的位要對齊另一個數的同一位。'; if (r === h - 10 || r === h - 100) return '有一位加起來滿 10，要進 1 到左邊那一位。'; return ''; });
    },
    decSub: function () {
      var t = ri(0, 4), a, b;
      if (t === 0) { b = ri(101, 499); a = b + ri(101, 399); }
      else if (t === 1) { a = ri(3, 9) * 100 + ri(0, 4) * 10 + ri(0, 4); b = ri(101, a - 50); }
      else if (t === 2) { a = ri(3, 9) * 100 + ri(1, 9) * 10; b = ri(101, a - 11); if (b % 10 === 0) b++; }
      else if (t === 3) { a = ri(3, 20) * 100; b = ri(101, a - 11); }
      else { a = ri(10, 19) * 100 + ri(11, 99); b = ri(101, 999); }
      if (b >= a || (a % 100 === 0 && b % 100 === 0) || b % 10 === 0 && t === 3) return GEN.decSub();
      var h = a - b, sa = fmtD(a), sb = fmtD(b);
      // 大減小：每一位都用大的減小的
      var da = ('000' + a).slice(-4).split('').map(Number), db = ('000' + b).slice(-4).split('').map(Number), big = +da.map(function (x, i) { return Math.abs(x - db[i]); }).join('');
      return decQ('<b class="num">' + sa + ' － ' + sb + '</b> ＝ ？', h, '', '直式小數點對齊' + (t >= 2 ? '，缺的位先補 0（' + sa + ' 想成 ' + (a % 100 === 0 ? sa + '.00' : sa + '0') + '）' : '') + '，從百分位開始減，不夠減就向左邊借 1，換成 10 個。答案是 <b>' + fmtD(h) + '</b>。',
        function (r) { if (r === big && big !== h) return '不夠減的時候不能倒過來減，要向左邊那一位借 1，換成 10 個再減。'; if (r === h + 10 || r === h + 100 || r === h + 110) return '借給右邊以後，這一位要少 1，可以劃斜線寫上新的數。'; return ''; });
    },
    decWord: function () {
      var t = ri(0, 3), a = ri(101, 599), b = ri(51, 399), it = pick(['緞帶', '彩帶', '繩子']), u = '公尺', h, q, ex, wrongOp;
      if (t === 0) { q = '一條' + it + '剪掉 <b>' + fmtD(b) + ' ' + u + '</b> 以後，還剩 <b>' + fmtD(a) + ' ' + u + '</b>。原來長幾公尺？'; h = a + b; wrongOp = Math.abs(a - b); ex = '剪掉的加上剩下的，才是原來的長度：' + fmtD(b) + ' ＋ ' + fmtD(a) + ' ＝ <b>' + fmtD(h) + ' 公尺</b>。'; }
      else if (t === 1) { var w = pick(['糯米', '麵粉', '綠豆']); u = '公斤'; q = '媽媽用了 <b>' + fmtD(a) + ' 公斤</b>的' + w + '，又用了 <b>' + fmtD(b) + ' 公斤</b>，一共用了幾公斤？'; h = a + b; wrongOp = Math.abs(a - b); ex = '合起來用加法：' + fmtD(a) + ' ＋ ' + fmtD(b) + ' ＝ <b>' + fmtD(h) + ' 公斤</b>。'; }
      else if (t === 2) { u = '公尺'; var x = ri(101, 299), y = x + ri(11, 99); q = '跳遠比賽，第一個人跳 <b>' + fmtD(y) + ' 公尺</b>，第二個人跳 <b>' + fmtD(x) + ' 公尺</b>，兩人相差幾公尺？'; h = y - x; wrongOp = x + y; ex = '相差用減法，大的減小的：' + fmtD(y) + ' － ' + fmtD(x) + ' ＝ <b>' + fmtD(h) + ' 公尺</b>。'; }
      else { u = '公升'; var tot = ri(150, 450), dr = ri(51, tot - 21); q = '一瓶果汁有 <b>' + fmtD(tot) + ' 公升</b>，喝掉 <b>' + fmtD(dr) + ' 公升</b>，還剩幾公升？'; h = tot - dr; wrongOp = tot + dr; ex = '還剩多少用減法：' + fmtD(tot) + ' － ' + fmtD(dr) + ' ＝ <b>' + fmtD(h) + ' 公升</b>。'; }
      return decQ(q, h, u, ex, function (r) { if (r === wrongOp) return t === 0 ? '剪掉的加上剩下的，才是原來的長度，要用加法。' : t === 1 ? '合起來要用加法。' : '這一題要用減法。'; return ''; });
    },
    spotDecAdd: function () {
      var a, b; do { a = ri(101, 899); b = ri(101, 899); } while (a % 10 + b % 10 < 10 || Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 + 1 < 10 || a % 10 === 0 || b % 10 === 0);
      var h = a + b, e = ri(0, 2), s = function (x) { return fmtD(x); };
      var p1 = a % 10 + b % 10, p2 = Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 + 1, p3 = Math.floor(a / 100) + Math.floor(b / 100) + 1;
      var steps = ['① 小數點對齊寫好直式', '② 百分位 ' + (a % 10) + ' ＋ ' + (b % 10) + ' ＝ ' + p1 + '，寫 ' + (p1 % 10) + '，進 1', '③ 十分位 ' + (Math.floor(a / 10) % 10) + ' ＋ ' + (Math.floor(b / 10) % 10) + ' ＋ 1 ＝ ' + p2 + '，寫 ' + (p2 % 10) + '，進 1', '④ 個位 ' + Math.floor(a / 100) + ' ＋ ' + Math.floor(b / 100) + ' ＋ 1 ＝ ' + p3, '⑤ 答案 ' + s(h)];
      var fix;
      if (e === 0) { steps[2] = '③ 十分位 ' + (Math.floor(a / 10) % 10) + ' ＋ ' + (Math.floor(b / 10) % 10) + ' ＝ ' + (p2 - 1) + '，寫 ' + ((p2 - 1) % 10); fix = '③ 十分位要加上百分位進來的 1：＝ ' + p2 + '，寫 ' + (p2 % 10) + '，進 1'; }
      else if (e === 1) { steps[4] = '⑤ 答案 ' + (p3 * 10 + Math.floor((h % 100) / 10)) + '.' + (h % 10); fix = '⑤ 答案的小數點要和上面對齊點下來：' + s(h); }
      else { steps[0] = '① 兩個數靠右邊寫好直式（' + s(a) + ' 和 ' + s(b) + '）'; e = -1; }
      if (e === -1) return GEN.spotDecAdd();
      return { kind: 'spot', block: true, q: '小明用直式算 <b class="num">' + s(a) + ' ＋ ' + s(b) + '</b>，他第一個錯的是哪一步？', parts: steps, bad: e === 0 ? 2 : 4, fix: fix, ex: '正確答案是 <b>' + s(h) + '</b>。' };
    },
    spotDecSub: function () {
      var a = ri(3, 9) * 100 + ri(1, 9) * 10, b = ri(101, a - 20); if (b % 10 === 0) b++;
      var h = a - b, e = ri(0, 1), s = fmtD;
      var steps = ['① ' + s(a) + ' 補 0，寫成 ' + s(a) + '0', '② 百分位 0 不夠減 ' + (b % 10) + '，向十分位借 1：10 － ' + (b % 10) + ' ＝ ' + (10 - b % 10), '③ 再算十分位和個位', '④ 答案 ' + s(h)];
      var fix;
      if (e === 0) { steps[1] = '② 百分位 ' + (b % 10) + ' － 0 ＝ ' + (b % 10) + '（大的減小的）'; fix = '② 0 不夠減 ' + (b % 10) + '，要向十分位借 1，10 － ' + (b % 10) + ' ＝ ' + (10 - b % 10) + '，不能倒過來減'; }
      else { steps[0] = '① ' + s(a) + ' 補 0，寫成 ' + Math.floor(a / 100) + '.0' + ((a % 100) / 10); fix = '① 0 要補在最後面：' + s(a) + '0（十分位的數字不能動）'; }
      return { kind: 'spot', block: true, q: '小明用直式算 <b class="num">' + s(a) + ' － ' + s(b) + '</b>，他第一個錯的是哪一步？', parts: steps, bad: e === 0 ? 1 : 0, fix: fix, ex: '正確答案是 <b>' + s(h) + '</b>。' };
    },
    /* ---- 第 7 單元補充題型：照單元卷常見的出法自己出題（數字每次都換） ---- */
    decName: function () {
      var NM = ['十位', '個位', '十分位', '百分位'], t = ri(0, 2);
      if (t === 0) {
        var P = ['小數點<b>左邊第 2 位</b>', '小數點<b>左邊第 1 位</b>', '小數點<b>右邊第 1 位</b>', '小數點<b>右邊第 2 位</b>'], i = pick([0, 1, 2, 2, 3, 3]);
        return { kind: 'pick', q: P[i] + '，位名是什麼？', opts: NM, a: i, ex: '從小數點往左是個位、十位；往右第 1 位是<b>十分位</b>，第 2 位是<b>百分位</b>。' };
      }
      if (t === 1) {
        var V = [['0.1', 2], ['0.01', 3], ['1', 1]], v = pick(V);
        return { kind: 'pick', q: '有幾個 <b class="num">' + v[0] + '</b>，要記在哪一位？', opts: NM.slice(1), a: v[1] - 1, ex: '幾個 1 記在個位，幾個 0.1 記在十分位，幾個 0.01 記在百分位。' };
      }
      var d; do { d = [ri(1, 9), ri(1, 9), ri(1, 9), ri(1, 9)]; } while (new Set(d).size < 4);
      var h = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], k = pick([0, 1, 2, 2, 3, 3]);
      return { kind: 'pick', q: '<b class="num">' + fmtD(h) + '</b> 裡的「<b>' + d[k] + '</b>」在哪一位？', opts: NM, a: k, ex: fmtD(h) + '：' + d[0] + ' 在十位、' + d[1] + ' 在個位、' + d[2] + ' 在十分位、' + d[3] + ' 在百分位。' };
    },
    decLongest: function () {
      var w = ri(2, 9), x, y; do { x = ri(1, 9); y = ri(1, 9); } while (x === y);
      var vals = [w * 100 + x * 10 + y, w * 100 + y * 10 + x, w * 100 + y, w * 100 + x];
      var fm = [0, 1, 1, 2].sort(function () { return Math.random() - .5; }), long = Math.random() < .6;
      var show = function (v, f) { return f === 0 ? v + ' 公分' : f === 1 ? fmtD(v) + ' 公尺' : Math.floor(v / 100) + ' 公尺 ' + (v % 100) + ' 公分'; };
      var opts = vals.map(function (v, i) { return show(v, fm[i]); }), best = long ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
      return { kind: 'pick', q: '下面哪一個長度<b>最' + (long ? '長' : '短') + '</b>？', opts: opts, a: vals.indexOf(best),
        ex: '單位不一樣不能直接比，先全部換成公分：' + vals.map(function (v, i) { return opts[i] + (fm[i] === 0 ? '' : ' ＝ ' + v + ' 公分'); }).join('、') + '。最' + (long ? '長' : '短') + '的是 <b>' + opts[vals.indexOf(best)] + '</b>。' };
    },
    decAlign: function () {
      var a = ri(1, 9) * 10 + ri(1, 9), b = ri(10, 29) * 100 + ri(11, 99); if (b % 10 === 0) b += ri(1, 9);
      var sa = fmtD(a * 10), sb = fmtD(b), sub = Math.random() < .4, op = sub ? '－' : '＋';
      // 上面放長的那個數，下面放短的；shift＝短的數往右移幾格
      var row = function (s, shift) { var out = []; for (var i = 0; i < 5; i++) out.push(s[i - shift] || ''); return out; };
      var form = function (shift) { return vform(sb.split(''), row(sa, shift), null, op); };
      return { kind: 'pick', q: '用直式算 <b class="num">' + sb + ' ' + op + ' ' + sa + '</b>，哪一個排對了？', opts: [form(1), form(2), form(0)], a: 0, ansText: '綠色框的那一個',
        ex: '小數的直式要<b>小數點對齊</b>，這樣個位對個位、十分位對十分位。不是靠最右邊對齊，也不是靠最左邊對齊。' };
    },
    decFill: function () {
      var t = ri(0, 3), w = pick([ri(1, 9), ri(10, 30)]), x = ri(2, 7), l = ri(1, 9), r = ri(1, 9), ok = [], d, q, why;
      var L = w + '.' + x + l, box = '<span class="blank">□</span>';
      if (t === 0) { q = L + ' ＞ ' + w + '.' + box + r; for (d = 0; d <= 9; d++) if (d < x || (d === x && l > r)) ok.push(d);
        why = '□ 比 ' + x + ' 小，右邊就比較小，可以。□ 是 ' + x + ' 的時候再比百分位：' + l + (l > r ? ' 比 ' + r + ' 大，也可以' : l === r ? ' 和 ' + r + ' 一樣，兩個數一樣大，不行' : ' 比 ' + r + ' 小，不行') + '。'; }
      else if (t === 1) { q = L + ' ＜ ' + w + '.' + box + r; for (d = 0; d <= 9; d++) if (d > x || (d === x && l < r)) ok.push(d);
        why = '□ 比 ' + x + ' 大，右邊就比較大，可以。□ 是 ' + x + ' 的時候再比百分位：' + l + (l < r ? ' 比 ' + r + ' 小，也可以' : l === r ? ' 和 ' + r + ' 一樣，兩個數一樣大，不行' : ' 比 ' + r + ' 大，不行') + '。'; }
      else if (t === 2) { q = L + ' ＜ ' + w + '.' + box; for (d = x + 1; d <= 9; d++) ok.push(d);
        why = '右邊只有一位小數，想成 ' + w + '.' + box + '0。□ 是 ' + x + ' 的時候是 ' + w + '.' + x + '0，比 ' + L + ' 小，不行；所以 □ 要比 ' + x + ' 大。'; }
      else { q = L + ' ＞ ' + w + '.' + box; for (d = 0; d <= x; d++) ok.push(d);
        why = '右邊只有一位小數，想成 ' + w + '.' + box + '0。□ 是 ' + x + ' 的時候是 ' + w + '.' + x + '0，比 ' + L + ' 小，可以；所以 □ 可以是 ' + x + ' 或比 ' + x + ' 小的數字。'; }
      var has = ok.indexOf(x) >= 0, alt = has ? ok.filter(function (v) { return v !== x; }) : ok.concat([x]).sort(function (m, n) { return m - n; });
      var rest = []; for (d = 0; d <= 9; d++) if (ok.indexOf(d) < 0) rest.push(d);
      var s = function (a) { return a.join('、'); };
      return { kind: 'pick', q: '□ 裡可以填 0～9 的哪些數字？<div class="q2"><b class="num">' + q + '</b></div>', opts: [s(ok), s(alt), s(rest)], a: 0,
        ex: '整數部分一樣，就從十分位開始比。' + why + '答案是 <b>' + s(ok) + '</b>。' };
    },
    decOrder: function () {
      var p, q; do { p = ri(1, 9); q = ri(1, 9); } while (p === q);
      var all = [p * 100 + q * 10, q * 100 + p, p * 100 + q, q * 10 + p, q * 100 + p * 10, p * 10 + q].sort(function () { return Math.random() - .5; }).slice(0, 4);
      var big = Math.random() < .6, sorted = all.slice().sort(function (a, b) { return big ? b - a : a - b; });
      var lab = big ? ['最大', '第 2 大', '第 3 大', '最小'] : ['最小', '第 2 小', '第 3 小', '最大'];
      var one = all.filter(function (v) { return v % 10 === 0; })[0];
      return { kind: 'drag', mode: 'baskets', cols: 4, q: '把這四個數<b>由' + (big ? '大到小' : '小到大') + '</b>排好。',
        slots: lab.map(function (x, i) { return { id: 'p' + i, label: x }; }),
        items: all.map(function (v, i) { return { id: i + 1, html: fmtD(v), slot: 'p' + sorted.indexOf(v) }; }), need: 4,
        done: sorted.map(fmtD).join(big ? ' ＞ ' : ' ＜ '),
        ex: '先比整數部分，整數部分一樣再比十分位，十分位一樣再比百分位。位數不一樣時，可以在後面補 0 再比' + (one ? '（例如 ' + fmtD(one) + ' 想成 ' + fmtD(one) + '0）' : '') + '。' };
    },
    decVert: function () {
      var add = Math.random() < .5, a, b, h;
      if (add) { a = ri(101, 899); b = ri(101, 899); h = a + b; } else { a = ri(301, 999); b = ri(101, a - 101); h = a - b; }
      if (a % 10 === 0 && b % 10 === 0) return GEN.decVert();
      var n = Math.max(String(a).length, String(b).length, String(h).length, 3);
      var dg = function (x) { var s = String(x); while (s.length < 3) s = '0' + s; while (s.length < n) s = ' ' + s; return s.split(''); };
      var R = [dg(a), dg(b), dg(h)];
      // 兩個空格放在不同的位（每一位只有一個不知道的數字，答案才會只有一個）：加法是「加數一格、和一格」；減法是「減數兩格」或「減數一格、差一格」
      var cols = [n - 1, n - 2, n - 3].sort(function () { return Math.random() - .5; }), two = !add && Math.random() < .5;
      var blanks = two ? [[1, Math.min(cols[0], cols[1])], [1, Math.max(cols[0], cols[1])]] : [[1, cols[0]], [2, cols[1]]];
      var ans = blanks.map(function (p) { return +R[p[0]][p[1]]; }), names = ['甲', '乙'];
      var cells = R.map(function (row, ri2) { var out = row.map(function (ch, ci) { var k = -1; blanks.forEach(function (p, j) { if (p[0] === ri2 && p[1] === ci) k = j; }); return k >= 0 ? names[k] : (ch === ' ' ? '' : ch); }); out.splice(n - 2, 0, '.'); return out; });
      var full = fmtD(a) + (add ? ' ＋ ' : ' － ') + fmtD(b) + ' ＝ ' + fmtD(h);
      // 忘了進位／借位時會填出來的數字
      var carryless = blanks.map(function (p) {
        var c = p[1], A = +R[0][c] || 0, Bv = +R[1][c] || 0, H = +R[2][c] || 0;
        if (p[0] === 1) return add ? (H - A + 10) % 10 : (A - H + 10) % 10;
        return add ? (A + Bv) % 10 : (A - Bv + 10) % 10;
      });
      return { q: '直式裡的<b>甲</b>和<b>乙</b>各是哪一個數字？<div class="qimg">' + vform(cells[0], cells[1], cells[2], add ? '＋' : '－') + '</div>', fields: [{ pre: '甲 ＝', unit: '', sm: true }, { pre: '乙 ＝', unit: '', sm: true }], ans: ans,
        ex: '從最右邊的百分位開始，一位一位想。完整的直式是 <b class="num">' + full + '</b>。',
        dg: function (v) { for (var j = 0; j < 2; j++) if (v[j] !== ans[j] && v[j] === carryless[j]) return names[j] + '這一位要注意' + (add ? '右邊進上來的 1' : '有沒有被右邊借走 1') + '。'; return v[0] === ans[1] && v[1] === ans[0] ? '甲和乙填反了，看清楚哪一格是甲、哪一格是乙。' : ''; } };
    },
    decWord2: function () {
      var t = ri(0, 6), h, q, ex, u, trap, tip, trap2 = -1;
      if (t === 0) { var a0 = ri(120, 160), d0 = ri(6, 28); u = '公尺'; h = a0 - d0; trap = a0 + d0;
        q = '哥哥的身高是 <b>' + fmtD(a0) + ' 公尺</b>，哥哥比妹妹高 <b>' + fmtD(d0) + ' 公尺</b>。妹妹的身高是幾公尺？';
        ex = '哥哥比較高，妹妹比較矮，所以用減的：' + fmtD(a0) + ' － ' + fmtD(d0) + ' ＝ <b>' + fmtD(h) + ' 公尺</b>。'; tip = '「哥哥比妹妹高」，所以妹妹比哥哥矮，要用減法。'; }
      else if (t === 1) { var tot = ri(180, 450), ad = ri(15, 95); if (ad % 10 === 0) ad += 5; u = '公升'; h = tot - ad; trap = tot + ad;
        q = '媽媽在豆漿裡加了 <b>' + fmtD(ad) + ' 公升</b>的糖水，攪拌後一共有 <b>' + fmtD(tot) + ' 公升</b>。原來的豆漿有幾公升？';
        ex = '一共的量裡面，已經包含加進去的糖水，要把它減掉：' + fmtD(tot) + ' － ' + fmtD(ad) + ' ＝ <b>' + fmtD(h) + ' 公升</b>。'; tip = fmtD(tot) + ' 公升已經是加完以後的量，原來的要比它少。'; }
      else if (t === 2) { var r2 = ri(26, 59) * 10, d2 = ri(55, 195); if (d2 % 10 === 0) d2 += 5; u = '公尺'; var bl = r2 - d2; h = r2 + bl; trap = bl;
        q = '紅緞帶長 <b>' + fmtD(r2) + ' 公尺</b>，藍緞帶比紅緞帶短 <b>' + fmtD(d2) + ' 公尺</b>。兩條緞帶合起來長幾公尺？';
        ex = '先算藍緞帶：' + fmtD(r2) + ' － ' + fmtD(d2) + ' ＝ ' + fmtD(bl) + '（公尺）。再合起來：' + fmtD(r2) + ' ＋ ' + fmtD(bl) + ' ＝ <b>' + fmtD(h) + ' 公尺</b>。'; tip = fmtD(bl) + ' 公尺只是藍緞帶的長度，題目問的是兩條合起來。'; }
      else if (t === 3) { var k3 = ri(11, 39) * 10, x3 = ri(2 * k3 + 150, 2 * k3 + 900), wrongSum = x3; u = ''; h = x3 - 2 * k3; trap = x3 - k3; if (x3 % 10 === 0) { wrongSum = x3 + 5; h += 5; trap += 5; }
        q = '小安算數學時，把「某數<b>減</b> ' + fmtD(k3) + '」看成「某數<b>加</b> ' + fmtD(k3) + '」，算出來是 <b>' + fmtD(wrongSum) + '</b>。正確的答案應該是多少？';
        ex = '先找出某數：' + fmtD(wrongSum) + ' － ' + fmtD(k3) + ' ＝ ' + fmtD(trap) + '。再照題目減一次：' + fmtD(trap) + ' － ' + fmtD(k3) + ' ＝ <b>' + fmtD(h) + '</b>。'; tip = fmtD(trap) + ' 是「某數」，還要再減一次 ' + fmtD(k3) + ' 才是正確的答案。'; }
      else if (t === 4) { var p4 = ri(820, 1560), q4 = ri(620, 1350), ov = ri(45, 195); u = '公分'; h = ov; var all4 = p4 + q4 - ov; trap = p4 + q4;
        var W = 280, s4 = W / all4, x2 = (p4 - ov) * s4;
        var fig = '<svg viewBox="0 0 300 64" width="300" height="64" aria-hidden="true"><rect x="10" y="14" width="' + (p4 * s4).toFixed(1) + '" height="16" fill="#ffd166" stroke="#c98a00" stroke-width="1.5"/><rect x="' + (10 + x2).toFixed(1) + '" y="26" width="' + (q4 * s4).toFixed(1) + '" height="16" fill="#a8d8ff" stroke="#3a7bd5" stroke-width="1.5" opacity=".9"/>'
          + '<path d="M10 52 H' + (10 + W) + '" stroke="#555" stroke-width="1.5"/><path d="M10 47 V57 M' + (10 + W) + ' 47 V57" stroke="#555" stroke-width="1.5"/><text x="150" y="63" text-anchor="middle" font-size="11" fill="#333">全長 ' + fmtD(all4) + ' 公分</text><text x="' + (10 + x2 + ov * s4 / 2).toFixed(1) + '" y="11" text-anchor="middle" font-size="11" fill="#c2362a">？</text></svg>';
        q = '把一條長 <b>' + fmtD(p4) + ' 公分</b>的黃紙條，和一條長 <b>' + fmtD(q4) + ' 公分</b>的藍紙條黏在一起，黏好後全長 <b>' + fmtD(all4) + ' 公分</b>。重疊（黏住）的地方是幾公分？<div class="qimg">' + fig + '</div>';
        ex = '兩條直接加起來是 ' + fmtD(p4) + ' ＋ ' + fmtD(q4) + ' ＝ ' + fmtD(p4 + q4) + '（公分），比黏好的全長多出來的，就是重疊的地方：' + fmtD(p4 + q4) + ' － ' + fmtD(all4) + ' ＝ <b>' + fmtD(h) + ' 公分</b>。'; tip = fmtD(p4 + q4) + ' 公分是兩條加起來的長度，還要減掉黏好後的全長。'; }
      else if (t === 6) { var p6 = ri(105, 185), q6 = ri(30, 75), o6 = ri(12, 28); u = '公尺'; h = p6 + q6 - o6; trap = p6 + q6 + o6; trap2 = p6 + q6;
        q = '掃把的握桿長 <b>' + fmtD(p6) + ' 公尺</b>，刷頭長 <b>' + fmtD(q6) + ' 公尺</b>。把握桿插進刷頭裡，有 <b>' + fmtD(o6) + ' 公尺</b>重疊在一起。接好以後，掃把全長幾公尺？';
        ex = '兩段直接加起來是 ' + fmtD(p6) + ' ＋ ' + fmtD(q6) + ' ＝ ' + fmtD(p6 + q6) + '（公尺），重疊的地方被算了兩次，要減掉一次：' + fmtD(p6 + q6) + ' － ' + fmtD(o6) + ' ＝ <b>' + fmtD(h) + ' 公尺</b>。'; tip = '重疊的地方要<b>減掉</b>：兩段接在一起會變短，不是再加上去。'; }
      else { var cap = ri(2, 5) * 100, got = ri(105, cap - 15); if (got % 10 === 0) got += 4; u = '公升'; h = cap - got; trap = cap + got;
        q = '水桶裝滿是 <b>' + fmtD(cap) + ' 公升</b>，現在已經裝了 <b>' + fmtD(got) + ' 公升</b>。再倒進幾公升的水，就剛好裝滿？';
        ex = '還差多少用減法，' + fmtD(cap) + ' 想成 ' + fmtD(cap) + '.00：' + fmtD(cap) + ' － ' + fmtD(got) + ' ＝ <b>' + fmtD(h) + ' 公升</b>。'; tip = '問「還差多少才裝滿」，要用減法。'; }
      return decQ(q, h, u, ex, function (r) { return r === trap || r === trap2 ? tip : ''; });
    },
    decTable: function () {
      var S = pick([['四種水果的重量', '公斤', '重', [['西瓜', 280, 520], ['鳳梨', 120, 240], ['哈密瓜', 150, 290], ['木瓜', 60, 140]]],
        ['四個人立定跳遠的成績', '公尺', '遠', [['小安', 95, 185], ['小宇', 95, 185], ['小晴', 95, 185], ['小杰', 95, 185]]],
        ['四瓶飲料的容量', '公升', '多', [['牛奶', 90, 200], ['豆漿', 45, 150], ['果汁', 30, 125], ['紅茶', 55, 190]]]]);
      var vals, tries = 0; do { vals = S[3].map(function (x) { return ri(x[1], x[2]); }); tries++; } while ((new Set(vals).size < 4 || vals.every(function (v) { return v % 10 === 0; })) && tries < 50);
      var names = S[3].map(function (x) { return x[0]; }), u = S[1];
      var tab = '<table class="qtab"><caption>' + S[0] + '</caption><tr>' + names.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr><tr>' + vals.map(function (v) { return '<td>' + fmtD(v) + '</td>'; }).join('') + '</tr></table><p class="qnote">（單位：' + u + '）</p>';
      var iMax = vals.indexOf(Math.max.apply(null, vals)), iMin = vals.indexOf(Math.min.apply(null, vals)), t = ri(0, 2), i = ri(0, 3), j; do { j = ri(0, 3); } while (j === i);
      var hi = vals[i] > vals[j] ? i : j, lo = hi === i ? j : i, h, q, ex, trap;
      if (t === 0) { h = vals[iMax] - vals[iMin]; trap = vals[iMax] + vals[iMin]; q = '最' + S[2] + '的和最' + (S[2] === '重' ? '輕' : S[2] === '遠' ? '近' : '少') + '的，相差幾' + u + '？';
        ex = '最' + S[2] + '的是' + names[iMax] + '（' + fmtD(vals[iMax]) + '），另一個是' + names[iMin] + '（' + fmtD(vals[iMin]) + '）：' + fmtD(vals[iMax]) + ' － ' + fmtD(vals[iMin]) + ' ＝ <b>' + fmtD(h) + ' ' + u + '</b>。'; }
      else if (t === 1) { h = vals[hi] - vals[lo]; trap = vals[hi] + vals[lo]; q = names[hi] + '比' + names[lo] + (S[2] === '重' ? '重' : S[2] === '遠' ? '多跳' : '多') + '幾' + u + '？';
        ex = '比多少用減法：' + fmtD(vals[hi]) + ' － ' + fmtD(vals[lo]) + ' ＝ <b>' + fmtD(h) + ' ' + u + '</b>。'; }
      else { h = vals[i] + vals[j]; trap = Math.abs(vals[i] - vals[j]); q = names[i] + '和' + names[j] + (S[2] === '遠' ? '的成績' : '') + '合起來是幾' + u + '？';
        ex = '合起來用加法：' + fmtD(vals[i]) + ' ＋ ' + fmtD(vals[j]) + ' ＝ <b>' + fmtD(h) + ' ' + u + '</b>。'; }
      return decQ('看表格回答：' + tab + q, h, u, ex, function (r) { return r === trap ? (t === 2 ? '「合起來」要用加法。' : '「相差」「比……多」要用減法。') : ''; });
    },
    /* ===== 2026/12 評量錯題補的題型（第 6 單元全等和等腰、第 7 單元定位板）：題目自己出，不是評量原題 ===== */
    /* 全等圖形：疊在一起能完全重疊才是全等。轉個方向、翻面還是全等；形狀一樣但大小不同不是 */
    congJudge: function () {
      var t = pick([0, 0, 1, 2, 2, 3, 4]), a = pick([[40, 60, 80], [35, 65, 80], [40, 50, 90], [30, 50, 100]]), A = triPts(a), Bp, ans, why;
      if (t === 0) { Bp = moveTri(A, pick([70, 110, 160, 200, 250]), false); ans = 0; why = '右邊只是把左邊的三角形<b>轉了方向</b>，形狀和大小都沒變，疊在一起可以完全重疊，所以是全等。'; }
      else if (t === 1) { Bp = moveTri(A, pick([0, 90, 180]), true); ans = 0; why = '右邊是把左邊的三角形<b>翻面</b>，形狀和大小都沒變，疊在一起可以完全重疊，所以是全等。'; }
      else if (t === 2) { Bp = moveTri(A, pick([0, 0, 180]), false).map(function (p) { return [p[0] * .6, p[1] * .6]; }); ans = 1; why = '兩個三角形形狀一樣，但是<b>一大一小</b>，疊在一起不能完全重疊，所以不是全等。'; }
      else if (t === 3) { A = [[0, 0], [1, 0], [1, 1], [0, 1]]; Bp = A.map(function (p) { return [p[0] * .62, p[1] * .62]; }); ans = 1; why = '兩個都是正方形，形狀一樣，但是<b>一大一小</b>，疊在一起不能完全重疊，所以不是全等。'; }
      else { var b; do { b = pick([[40, 60, 80], [35, 55, 90], [30, 50, 100], [60, 60, 60]]); } while (b[0] === a[0] && b[2] === a[2]); Bp = moveTri(triPts(b), pick([0, 180]), false); ans = 2; why = '兩個三角形的<b>形狀不一樣</b>（角的大小不同），疊在一起不能完全重疊，所以不是全等。'; }
      return { kind: 'pick', q: '下面這兩個圖形是不是<b>全等</b>？<div class="qimg">' + triPair([{ pts: A, cap: '甲' }, { pts: Bp, cap: '乙' }]) + '</div>',
        opts: ['全等：疊在一起可以完全重疊', '不全等：形狀一樣，但是大小不同', '不全等：形狀不一樣'], a: ans, ex: why + '全等要「形狀一樣、大小也一樣」。' };
    },
    /* 全等三角形的對應頂點、對應角、對應邊：看角的大小找對應；邊要用兩個頂點來說 */
    congCorr: function () {
      var a = pick([[40, 60, 80], [35, 65, 80], [45, 60, 75], [40, 50, 90], [35, 55, 90], [40, 45, 95]]).slice().sort(function () { return Math.random() - .5; });
      var A = triPts(a), Bp = moveTri(A, pick([60, 100, 150, 180, 210, 260]), Math.random() < .5);
      var N1 = ['A', 'B', 'C'], N2 = ['ㄅ', 'ㄆ', 'ㄇ'], perm = [0, 1, 2].sort(function () { return Math.random() - .5; });
      // 甲的第 i 個頂點，對應到乙的 N2[perm[i]]；畫乙的時候把名字和角度照這個對應放上去
      var names2 = [], i; for (i = 0; i < 3; i++) names2[i] = N2[perm[i]];
      var fig = '<div class="qimg">' + triPair([{ pts: A, names: N1, ang: a, cap: '甲' }, { pts: Bp, names: names2, ang: a, cap: '乙' }]) + '</div>';
      var t = ri(0, 2), k = ri(0, 2), k2 = (k + 1 + ri(0, 1)) % 3, side = function (x, y) { return [x, y].sort(function (m, n) { return N2.indexOf(m) - N2.indexOf(n); }).join(''); };
      var head = '甲和乙是<b>全等</b>三角形（角的度數寫在圖上）。' + fig, tip = '全等三角形疊在一起時，重疊的頂點是對應頂點，重疊的角是對應角，重疊的邊是對應邊。先看角的大小：一樣大的角互相對應。';
      if (t === 0) return { kind: 'pick', q: head + '頂點 <b>' + N1[k] + '</b> 的對應頂點是哪一個？', opts: N2.slice(), a: perm[k], ex: tip + '頂點 ' + N1[k] + ' 的角是 ' + a[k] + '°，乙裡面 ' + a[k] + '° 的頂點是 <b>' + names2[k] + '</b>。對應頂點要寫<b>另一個三角形</b>的頂點。' };
      if (t === 1) return { kind: 'pick', q: head + '<b>∠' + N1[k] + '</b> 的對應角是哪一個？', opts: N2.map(function (x) { return '∠' + x; }), a: perm[k], ex: tip + '∠' + N1[k] + ' 是 ' + a[k] + '°，乙裡面一樣大的角是 <b>∠' + names2[k] + '</b>。寫角的時候，前面要加「∠」。' };
      var opts = ['ㄅㄆ', 'ㄆㄇ', 'ㄅㄇ'], right = side(names2[k], names2[k2]);
      return { kind: 'pick', q: head + '邊 <b>' + [N1[k], N1[k2]].sort().join('') + '</b> 的對應邊是哪一條？', opts: opts, a: opts.indexOf(right),
        ex: tip + N1[k] + ' 對應 ' + names2[k] + '、' + N1[k2] + ' 對應 ' + names2[k2] + '，所以邊 ' + [N1[k], N1[k2]].sort().join('') + ' 的對應邊是 <b>' + right + '</b>。邊要用<b>兩個頂點</b>來寫，不能只寫一個字母。' };
    },
    /* 等腰三角形的部位名稱：兩條一樣長的邊叫「腰」，另一條叫「底邊」；兩腰夾的角是「頂角」，底邊兩端的角是「底角」 */
    isoParts: function () {
      var k = ri(0, 3), rot = pick([0, 0, 90, 180, 270]), ap = pick([40, 50, 70, 90]), h = Math.min(90, 45 / Math.tan(ap / 2 * Math.PI / 180)), w = h * Math.tan(ap / 2 * Math.PI / 180);
      var P = [[0, -h * .6], [-w, h * .4], [w, h * .4]].map(function (p) { var r = rot * Math.PI / 180; return [80 + p[0] * Math.cos(r) - p[1] * Math.sin(r), 62 + p[0] * Math.sin(r) + p[1] * Math.cos(r)]; });
      var f = function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }, mid = function (p, q, s) { return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]; };
      var wedge = function (v, p, q) { var a1 = mid(v, p, 22 / Math.hypot(p[0] - v[0], p[1] - v[1])), a2 = mid(v, q, 22 / Math.hypot(q[0] - v[0], q[1] - v[1])); return '<path d="M' + f(v) + ' L' + f(a1) + ' L' + f(a2) + 'Z" fill="#e5484d"/>'; };
      var tick = function (p, q) { var m = mid(p, q, .5), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy); return '<path d="M' + (m[0] - dy / d * 5).toFixed(1) + ' ' + (m[1] + dx / d * 5).toFixed(1) + ' L' + (m[0] + dy / d * 5).toFixed(1) + ' ' + (m[1] - dx / d * 5).toFixed(1) + '" stroke="#2b2d42" stroke-width="2"/>'; };
      var red = k === 0 ? wedge(P[0], P[1], P[2]) : k === 1 ? wedge(P[1], P[0], P[2]) : k === 2 ? '<path d="M' + f(P[0]) + ' L' + f(P[2]) + '" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/>' : '<path d="M' + f(P[1]) + ' L' + f(P[2]) + '" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/>';
      var svg = '<svg viewBox="0 0 160 124" width="176" height="136" aria-hidden="true"><polygon points="' + P.map(f).join(' ') + '" fill="#fff3d6" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/>' + red + tick(P[0], P[1]) + tick(P[0], P[2]) + '</svg>';
      var NM = ['頂角', '底角', '腰', '底邊'];
      return { kind: 'pick', q: '這是等腰三角形（畫小短線的兩條邊一樣長）。<b>紅色</b>的地方叫做什麼？<div class="qimg">' + svg + '</div>', opts: NM, a: k,
        ex: '一樣長的兩條邊叫<b>腰</b>，另一條叫<b>底邊</b>；兩條腰夾的角是<b>頂角</b>，底邊兩端的角是<b>底角</b>（兩個底角一樣大）。三角形轉了方向，名稱還是照「哪兩條邊一樣長」來看，不是看哪個角在上面。' };
    },
    isoRight: function () {
      var t = ri(0, 3);
      if (t === 0) return { kind: 'pick', q: '有一個角是直角，而且有兩條邊一樣長的三角形，叫做什麼？', opts: ['等腰直角三角形', '正三角形', '鈍角三角形'], a: 0, ex: '有直角是「直角三角形」，兩邊一樣長是「等腰三角形」，兩個都符合就叫<b>等腰直角三角形</b>。' };
      if (t === 1) return { kind: 'pick', q: '等腰直角三角形的頂角是 90°，它的一個<b>底角</b>是幾度？', opts: ['45°', '60°', '90°'], a: 0, ex: '等腰直角三角形就是三角板裡 45°、45°、90° 的那一塊：90° 的是頂角，兩個底角一樣大，都是 <b>45°</b>。' };
      if (t === 2) return { kind: 'pick', q: '一副三角板有兩塊。哪一塊是<b>等腰直角三角形</b>？', opts: ['角是 45°、45°、90° 的那一塊', '角是 30°、60°、90° 的那一塊', '兩塊都是'], a: 0, ex: '45°、45°、90° 那一塊有兩個角一樣大，所以有兩條邊一樣長，是等腰直角三角形。30°、60°、90° 那一塊三條邊都不一樣長。' };
      return { kind: 'pick', q: '三角形甲乙丙，甲乙 ＝ 甲丙，∠甲 ＝ 90°。這是什麼三角形？', opts: ['等腰直角三角形', '正三角形', '等腰銳角三角形'], a: 0, ex: '兩條邊一樣長是等腰三角形，又有一個 90° 的角，所以是<b>等腰直角三角形</b>。' };
    },
    /* 對摺剪紙：靠摺線的角攤開後變成兩倍 */
    foldCut: function () {
      var a = pick([20, 25, 30, 30, 35, 40, 50]), b = 90 - a, hgt = 86, w = hgt * Math.tan(a * Math.PI / 180), x0 = 50;
      var svg = '<svg viewBox="0 0 220 124" width="220" height="124" aria-hidden="true"><rect x="' + x0 + '" y="8" width="' + Math.max(w + 40, 86).toFixed(0) + '" height="108" fill="#fff8e6" stroke="#d9c489" stroke-width="1.5"/>'
        + '<path d="M' + x0 + ' 4 V120" stroke="#3a7bd5" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (x0 - 6) + '" y="64" text-anchor="end" font-size="11" fill="#3a7bd5">摺線</text>'
        + '<path d="M' + x0 + ' 18 L' + (x0 + w).toFixed(1) + ' ' + (18 + hgt) + ' L' + x0 + ' ' + (18 + hgt) + '" fill="#ffe0e0" stroke="#e5484d" stroke-width="2.5" stroke-linejoin="round"/>'
        + '<text x="' + (x0 + 26 * Math.tan(a * Math.PI / 180) + 6).toFixed(1) + '" y="42" font-size="11" font-weight="800" fill="#c2362a">' + a + '°</text>'
        + '<text x="' + (x0 + w + 5).toFixed(1) + '" y="' + (18 + hgt - 2) + '" font-size="11" font-weight="800" fill="#c2362a">' + b + '°</text><path d="M' + x0 + ' ' + (18 + hgt - 9) + ' h9 v9" fill="none" stroke="#333" stroke-width="1.2"/></svg>';
      return { q: '色紙對摺以後，沿著<b>紅線</b>剪下一個直角三角形（藍色虛線是摺線）。這個直角三角形另外兩個角是 ' + a + '°（靠摺線）和 ' + b + '°。把剪下來的紙<b>攤開</b>，會是一個等腰三角形。<div class="qimg">' + svg + '</div>它的頂角和底角各是幾度？',
        fields: [{ pre: '頂角', unit: '度', sm: true }, { pre: '底角', unit: '度', sm: true }], ans: [2 * a, b],
        ex: '攤開以後，摺線兩邊各有一個 ' + a + '° 的角合在一起，所以頂角是 ' + a + ' × 2 ＝ <b>' + (2 * a) + '°</b>；不靠摺線的那個角沒有變，就是底角 <b>' + b + '°</b>（左右各一個）。' + (a === 30 ? '三個角都是 60°，所以攤開是<b>正三角形</b>。' : ''),
        dg: function (v) { if (v[0] === a) return '靠摺線的角攤開後會變成兩倍：摺線兩邊各有一個 ' + a + '°。'; if (v[1] === a || v[1] === 2 * a) return '底角是不靠摺線的那個角，攤開後大小不變：' + b + '°。'; return ''; } };
    },
    /* 等腰三角形的周長：兩條腰一樣長。求周長、求底邊、求一條腰 */
    isoPerim: function () {
      var leg = ri(5, 30), base; do { base = ri(4, 40); } while (base >= 2 * leg - 1 || base === leg);
      var per = 2 * leg + base, t = ri(0, 2);
      if (t === 0) return { q: '等腰三角形的腰長 <b>' + leg + ' 公分</b>，底邊長 <b>' + base + ' 公分</b>。它的周長是幾公分？', fields: [{ pre: '', unit: '公分' }], ans: [per],
        ex: '等腰三角形有<b>兩條</b>一樣長的腰：' + leg + ' ＋ ' + leg + ' ＋ ' + base + ' ＝ <b>' + per + ' 公分</b>。', dg: function (v) { return v[0] === leg + base ? '腰有兩條，要算兩次：' + leg + ' ＋ ' + leg + ' ＋ ' + base + '。' : ''; } };
      if (t === 1) return { q: '等腰三角形的周長是 <b>' + per + ' 公分</b>，一條腰長 <b>' + leg + ' 公分</b>。底邊長幾公分？', fields: [{ pre: '', unit: '公分' }], ans: [base],
        ex: '周長減掉兩條腰，剩下的就是底邊：' + per + ' － ' + leg + ' － ' + leg + ' ＝ <b>' + base + ' 公分</b>。', dg: function (v) { return v[0] === per - leg ? '腰有兩條，兩條都要減掉：' + per + ' － ' + leg + ' － ' + leg + '。' : ''; } };
      return { q: '等腰三角形的周長是 <b>' + per + ' 公分</b>，底邊長 <b>' + base + ' 公分</b>。一條腰長幾公分？', fields: [{ pre: '', unit: '公分' }], ans: [leg],
        ex: '周長減掉底邊，剩下的是兩條腰合起來的長度：' + per + ' － ' + base + ' ＝ ' + (2 * leg) + '；兩條腰一樣長，' + (2 * leg) + ' ÷ 2 ＝ <b>' + leg + ' 公分</b>。', dg: function (v) { return v[0] === per - base ? (per - base) + ' 公分是兩條腰合起來的長度，還要 ÷ 2。' : ''; } };
    },
    /* 找錯：答案沒有寫完整（°、∠、單位、邊要寫兩個頂點）。她的觀念是對的，常常是這些地方被扣分 */
    spotFormat: function () {
      var V = [
        [['量一量，正三角形的每一個角都是', '60', '。'], 1, '角度後面要寫「°」：<b>60°</b>（60 度）。只寫 60，看不出是 60 度還是 60 公分。'],
        [['甲和乙全等，∠A 的對應角是', 'ㄅ', '。'], 1, '寫角的時候前面要加「∠」：<b>∠ㄅ</b>。只寫 ㄅ 是頂點，不是角。'],
        [['甲和乙全等，邊 AB 的對應邊是', 'ㄅ', '。'], 1, '邊要用<b>兩個頂點</b>來寫，例如 <b>ㄅㄆ</b>。只寫一個字母是頂點，不是邊。'],
        [['一瓶果汁有 1.8 公升，喝掉 0.96 公升，還剩幾公升？', '1.8 － 0.96 ＝ 0.84', '答：0.84'], 2, '答案要寫單位：<b>答：0.84 公升</b>。'],
        [['等腰三角形 ABC，AB ＝ AC。', '頂角是 ∠A。', '底角是 B 和 C。'], 2, '角前面要加「∠」：底角是 <b>∠B 和 ∠C</b>。'],
        [['兩條繩子共長幾公尺？', '2.35 ＋ 1.8 ＝ 4.15', '答：4.15'], 2, '答案要寫單位：<b>答：4.15 公尺</b>。'],
        [['畫一個直角三角形，並標出直角。', '畫好三條邊，其中兩條互相垂直。', '直角的地方沒有畫記號就交卷了。'], 2, '題目說「標出直角」，要在直角的地方畫上<b>直角記號（∟）</b>。寫完要回頭看題目要求了什麼。']
      ], v = pick(V);
      return { kind: 'spot', block: true, q: '小明的觀念都對，但是有一個地方<b>沒寫完整</b>，會被扣分。是哪裡？', parts: v[0], bad: v[1], fix: v[2], ex: '寫完答案檢查三件事：角度有沒有「°」、角有沒有「∠」、應用題的答有沒有單位。' };
    },
    /* 定位板猜小數：□ 可以填 0～9，最大、最小的二位小數是多少；十分位是 0 的時候是 0 個 0.1 */
    decPuzzle: function () {
      var w = ri(1, 9), h = ri(1, 9), big = Math.random() < .5, val = w * 100 + (big ? 90 : 0) + h;
      return { q: '<b class="num">' + w + '.<span class="blank">□</span>' + h + '</b> 是一個二位小數，□ 可以填 0～9 的任何一個數字。<br>這個小數<b>最' + (big ? '大' : '小') + '</b>是多少？',
        fields: [{ pre: '最' + (big ? '大' : '小') + '是', unit: '' }], ans: [val / 100], dec: true,
        ex: '要讓這個數最' + (big ? '大，□ 填最大的 9' : '小，□ 填最小的 0') + '，所以是 <b>' + fmtD(val) + '</b>。□ 在十分位，表示有 <b>' + (big ? 9 : 0) + ' 個 0.1</b>' + (big ? '' : '（十分位是 0，就是 0 個 0.1，但是這個 0 不能省略）') + '。',
        dg: function (v) { if (v[0] === (big ? 9 : 0) || v[0] === h || v[0] === w) return '題目問的是「這個小數」是多少，要把整個數寫出來，例如 ' + fmtD(val) + '，不是只寫 □ 裡的數字。'; if (Math.round(v[0] * 100) === w * 100 + (big ? 0 : 90) + h) return '看清楚題目問的是最' + (big ? '大' : '小') + '。'; return ''; } };
    },
    decBetween: function () {
      var a = ri(2, 5), b = a + ri(2, 3), h = ri(1, 9), ok = [], d; for (d = a; d < b; d++) ok.push(d);
      var s = function (x) { return x.join('、'); };
      return { kind: 'pick', q: '<b class="num">0.<span class="blank">□</span>' + h + '</b> 比 0.' + a + ' 大，又比 0.' + b + ' 小。□ 可以填哪些數字？', opts: [s(ok), s(ok.slice(1)), s(ok.concat([b]))], a: 0,
        ex: '把 0.' + a + ' 想成 0.' + a + '0、0.' + b + ' 想成 0.' + b + '0。□ 填 ' + a + ' 的時候是 0.' + a + h + '，比 0.' + a + '0 大，<b>可以</b>；□ 填 ' + b + ' 的時候是 0.' + b + h + '，比 0.' + b + '0 大，不行。所以是 <b>' + s(ok) + '</b>。題目問的是「數字」，寫 ' + ok[0] + '，不是寫 0.' + ok[0] + '。' };
    },
    /* ===== 第 8 單元 整數四則計算（課本 p.99～114）：有括號先算括號；只有加減或只有乘除，由左往右；混合時先乘除後加減 ===== */
    ordAS: function () {
      var t = ri(0, 5), a, b, c, e, ans, lr, msg;
      for (var g = 0; g < 100; g++) {
        a = ri(30, 99); b = ri(5, 60); c = ri(5, 60); if (Math.random() < .2) b = ri(2, 9);
        if (t === 0) { e = a + ' ＋ ' + b + ' ＋ ' + c; ans = a + b + c; lr = -1; }
        else if (t === 1) { e = a + ' － ' + b + ' ＋ ' + c; ans = a - b + c; lr = a - (b + c); }
        else if (t === 2) { e = a + ' － ' + b + ' － ' + c; ans = a - b - c; lr = a - (b - c); }
        else if (t === 3) { a = Math.random() < .3 ? 100 : a; e = a + ' － (' + b + ' ＋ ' + c + ')'; ans = a - (b + c); lr = a - b + c; }
        else if (t === 4) { if (b < c) { var x = b; b = c; c = x; } e = a + ' － (' + b + ' － ' + c + ')'; ans = a - (b - c); lr = a - b - c; }
        else { if (b < c) { var y = b; b = c; c = y; } e = a + ' ＋ ' + b + ' － ' + c; ans = a + b - c; lr = -1; }
        if (ans >= 0 && a - b >= 0 && (lr < 0 || lr !== ans) && b !== c) break;
      }
      msg = t === 1 || t === 2 ? '沒有括號、只有加和減，要<b>由左往右</b>一步一步算：先算 ' + a + ' － ' + b + '。' : t >= 3 && t <= 4 ? '有括號要<b>先算括號裡的</b>。' : '只有加和減，由左往右一步一步算。';
      return { q: '<b class="num">' + e + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans], ex: msg + '答案是 <b>' + ans + '</b>。',
        dg: function (v) { if (lr >= 0 && v[0] === lr) return t >= 3 ? '括號裡的要先算，不能由左往右直接算。' : '沒有括號時要由左往右算，不能先算右邊。'; if (Math.abs(v[0] - ans) === 10 || Math.abs(v[0] - ans) === 100) return '直式加減時，進位或借位漏了。'; return ''; } };
    },
    ordMD: function () {
      var t = ri(0, 4), a, b, c, e, ans, lr;
      for (var g = 0; g < 200; g++) {
        b = pick([ri(2, 9), ri(11, 25)]); c = pick([ri(2, 9), ri(11, 15)]);
        if (t === 0) { a = ri(3, 40) * c; e = a + ' × ' + b + ' ÷ ' + c; ans = a * b / c; lr = (b % c === 0) ? a * (b / c) : -1; }
        else if (t === 1) { var q = ri(2, 30); a = q * b; e = a + ' ÷ ' + b + ' × ' + c; ans = q * c; lr = a % (b * c) === 0 ? a / (b * c) : -1; }
        else if (t === 2) { var q2 = ri(2, 20); a = q2 * b * c; e = a + ' ÷ ' + b + ' ÷ ' + c; ans = q2; lr = b % c === 0 && a % (b / c) === 0 ? a / (b / c) : -1; }
        else if (t === 3) { var q3 = ri(2, 20); a = q3 * b * c; e = a + ' ÷ (' + b + ' × ' + c + ')'; ans = q3; lr = a / b * c; }
        else { var k = ri(2, 9); b = c * k; var q4 = ri(2, 40); a = q4 * k; e = a + ' ÷ (' + b + ' ÷ ' + c + ')'; ans = q4; lr = a % b === 0 ? a / b / c : -1; if (lr !== -1 && lr % 1) lr = -1; }
        if (a <= 999 && ans <= 1000 && ans === Math.round(ans) && b !== c && a !== b && lr !== ans) break;
      }
      return { q: '<b class="num">' + e + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans],
        ex: (t <= 2 ? '只有乘和除，沒有括號，要<b>由左往右</b>算。' : '有括號要<b>先算括號裡的</b>。') + '答案是 <b>' + ans + '</b>。',
        dg: function (v) { if (lr >= 0 && v[0] === lr) return t <= 2 ? '沒有括號，乘除也要由左往右：先算左邊的那一步。' : '括號裡要先算，再用 ' + a + ' 去除。'; return ''; } };
    },
    ordMix: function () {
      var t = ri(0, 7), a, b, c, e, ans, lr;
      for (var g = 0; g < 200; g++) {
        if (t <= 3) { b = pick([ri(12, 99), ri(101, 249)]); c = ri(2, 9); } else { c = ri(2, 9); b = c * ri(4, 60); }
        a = pick([ri(20, 99), ri(101, 300), 100, 500, 1000]);
        var p = t <= 3 ? b * c : b / c;
        // 減法的題目要夠減（以前偶爾會試 200 次都不夠減，就出了負數的答案）
        if ((t === 3 || t === 7) && a >= p) a = ri(1, p - 1);
        if ((t === 1 || t === 5) && a <= p) a = p + ri(1, 200);
        if (t === 0) { e = a + ' ＋ ' + b + ' × ' + c; ans = a + p; lr = (a + b) * c; }
        else if (t === 1) { e = a + ' － ' + b + ' × ' + c; ans = a - p; lr = (a - b) * c; }
        else if (t === 2) { e = b + ' × ' + c + ' ＋ ' + a; ans = p + a; lr = b * (c + a); }
        else if (t === 3) { e = b + ' × ' + c + ' － ' + a; ans = p - a; lr = b * (c - a); }
        else if (t === 4) { e = a + ' ＋ ' + b + ' ÷ ' + c; ans = a + p; lr = (a + b) % c ? -1 : (a + b) / c; }
        else if (t === 5) { e = a + ' － ' + b + ' ÷ ' + c; ans = a - p; lr = (a - b) % c || a < b ? -1 : (a - b) / c; }
        else if (t === 6) { e = b + ' ÷ ' + c + ' ＋ ' + a; ans = p + a; lr = -1; }
        else { e = b + ' ÷ ' + c + ' － ' + a; ans = p - a; lr = -1; }
        if (ans > 0 && ans <= 2000 && lr !== ans) break;
      }
      return { q: '<b class="num">' + e + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans],
        ex: '加、減和' + (t <= 3 ? '乘' : '除') + '混在一起，要<b>先算' + (t <= 3 ? '乘' : '除') + '的部分</b>（' + (t <= 3 ? b + ' × ' + c + ' ＝ ' + p : b + ' ÷ ' + c + ' ＝ ' + p) + '），再算加、減。答案是 <b>' + ans + '</b>。',
        dg: function (v) { if (lr >= 0 && v[0] === lr) return '不能由左往右直接算：加減乘除混在一起時，× 和 ÷ 先算！'; return ''; } };
    },
    ordMixP: function () {
      var t = ri(0, 5), a, b, c, e, ans, np, inner;
      for (var g = 0; g < 300; g++) {
        a = ri(12, 99); b = ri(3, 60); c = ri(2, 9);
        if (t === 0) { inner = a + b; e = '(' + a + ' ＋ ' + b + ') × ' + c; ans = inner * c; np = a + b * c; }
        else if (t === 1) { if (a <= b) continue; inner = a - b; e = '(' + a + ' － ' + b + ') × ' + c; ans = inner * c; np = a - b * c; }
        else if (t === 2) { inner = a + b; if (inner % c) continue; e = '(' + a + ' ＋ ' + b + ') ÷ ' + c; ans = inner / c; np = b % c ? -1 : a + b / c; }
        else if (t === 3) { if (a <= b) continue; inner = a - b; if (inner % c) continue; e = '(' + a + ' － ' + b + ') ÷ ' + c; ans = inner / c; np = b % c ? -1 : a - b / c; }
        else if (t === 4) { var s = ri(5, 40), x = ri(2, s - 2); inner = s; b = x; c = s - x; a = s * ri(2, 20); e = a + ' ÷ (' + b + ' ＋ ' + c + ')'; ans = a / s; np = a % b ? -1 : a / b + c; }
        else { var d = ri(2, 30), y = ri(3, 40); inner = d; b = y + d; c = y; a = d * ri(2, 25); e = a + ' ÷ (' + b + ' － ' + c + ')'; ans = a / d; np = a % b ? -1 : a / b - c; }
        if (ans > 0 && ans <= 2000 && np !== ans && (np < 0 || np === Math.round(np))) break;
      }
      return { q: '<b class="num">' + e + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans], ex: '有括號就<b>先算括號裡的</b>：括號裡是 ' + inner + '，再算下一步。答案是 <b>' + ans + '</b>。',
        dg: function (v) { if (np >= 0 && v[0] === np) return '有括號就先算括號裡的，這時候加法（減法）也要先算。'; if (v[0] === inner) return '括號算完還要再' + (t <= 1 ? '乘' : '除') + '喔。'; return ''; } };
    },
    ordSteps: function () {
      var Q = Math.random() < .5 ? GEN.ordMix() : GEN.ordMixP(), e = Q.q.replace(/<[^>]+>/g, '').replace(' ＝ ？', '');
      var m = e.match(/\(([^)]+)\)/), first, firstV;
      if (m) { first = m[1]; } else { var mm = e.match(/(\d+) ([×÷]) (\d+)/); first = mm[0]; }
      firstV = Function('return ' + first.replace(/×/g, '*').replace(/÷/g, '/').replace(/＋/g, '+').replace(/－/g, '-'))();
      var rest = e.replace(m ? '(' + first + ')' : first, String(firstV));
      var wrongFirst = -1, mw = e.replace(/[()]/g, '').match(/^(\d+) ([＋－×÷]) (\d+)/);
      if (mw) { var w = Function('return ' + mw[0].replace(/×/g, '*').replace(/÷/g, '/').replace(/＋/g, '+').replace(/－/g, '-'))(); if (w !== firstV) wrongFirst = w; }
      return { q: '用遞等式一步一步算：<div class="q2"><b class="num">' + e + '</b></div>先算的那一步是多少？最後答案是多少？', fields: [{ pre: '先算的 ＝', unit: '' }, { pre: '答案 ＝', unit: '' }], ans: [firstV, Q.ans[0]],
        ex: '<div class="steps">' + e + '<br>＝ ' + rest + '<br>＝ <b>' + Q.ans[0] + '</b></div>' + (m ? '有括號，先算括號裡的 ' + first + '。' : '先算 ' + first + '（先乘除後加減）。'),
        dg: function (v) { if (v[0] === wrongFirst) return '先算的應該是 ' + first + '，不是最左邊那一段。'; if (v[0] === firstV && v[1] !== Q.ans[0]) return '第一步對了！第二步再算一次：' + rest + '。'; return ''; } };
    },
    ordFirst: function () {
      var Q = pick([GEN.ordMix, GEN.ordMixP, GEN.ordAS, GEN.ordMD])(), e = Q.q.replace(/<[^>]+>/g, '').replace(' ＝ ？', '');
      var toks = e.replace(/[()]/g, '').split(' '), segs = [];
      for (var i = 0; i + 2 < toks.length; i += 2) segs.push(toks[i] + ' ' + toks[i + 1] + ' ' + toks[i + 2]);
      var m = e.match(/\(([^)]+)\)/), right;
      if (m) right = m[1]; else if (/[×÷]/.test(e) && /[＋－]/.test(e)) right = segs.filter(function (s) { return /[×÷]/.test(s); })[0]; else right = segs[0];
      var a = segs.indexOf(right); if (a < 0 || segs.length < 2) return GEN.ordFirst();
      var why = m ? '有括號，先算括號裡的。' : /[×÷]/.test(e) && /[＋－]/.test(e) ? '加減乘除混在一起，先乘除後加減。' : '只有加減（或只有乘除），由左往右算。';
      return { kind: 'pick', q: '這個算式要<b>先算哪一段</b>？<div class="q2"><b class="num">' + e + '</b></div>', opts: segs, a: a, ex: why + '所以先算 <b>' + right + '</b>。' };
    },
    ordSame: function () {
      var a = ri(20, 90), b = ri(4, 12), c = ri(2, 6), t = ri(0, 11), X, Y, same;
      var S = [[a + ' ＋ (' + b + ' × ' + c + ')', a + ' ＋ ' + b + ' × ' + c, 1], [(a + b * c) + ' － (' + (b * c) + ' ÷ ' + c + ')', (a + b * c) + ' － ' + (b * c) + ' ÷ ' + c, 1], ['(' + a + ' × ' + b + ') × ' + c, a + ' × ' + b + ' × ' + c, 1], ['(' + (a + b + c) + ' － ' + b + ') － ' + c, (a + b + c) + ' － ' + b + ' － ' + c, 1],
        ['(' + (a * c) + ' × ' + b + ') ÷ ' + c, (a * c) + ' × ' + b + ' ÷ ' + c, 1], [(a + b + c) + ' － (' + b + ' ＋ ' + c + ')', (a + b + c) + ' － ' + b + ' ＋ ' + c, 0], [(a + b) + ' － (' + b + ' － ' + c + ')', (a + b) + ' － ' + b + ' － ' + c, 0], [(a * b * c) + ' ÷ (' + b + ' × ' + c + ')', (a * b * c) + ' ÷ ' + b + ' × ' + c, 0],
        ['(' + a + ' ＋ ' + b + ') × ' + c, a + ' ＋ ' + b + ' × ' + c, 0], [a + ' × (' + b + ' ＋ ' + c + ')', a + ' × ' + b + ' ＋ ' + c, 0], [(a * (b + c)) + ' ÷ (' + b + ' ＋ ' + c + ')', (a * (b + c)) + ' ÷ ' + b + ' ＋ ' + c, 0], ['(' + (a + b * c) + ' － ' + b + ') ÷ ' + c, (a + b * c) + ' － ' + b + ' ÷ ' + c, 0]][t];
      X = S[0]; Y = S[1]; same = S[2];
      return { kind: 'pick', q: '不用計算，下面兩個算式的答案<b>相同嗎</b>？<div class="q2"><b class="num">' + X + '</b><br><b class="num">' + Y + '</b></div>', opts: ['相同', '不同'], a: same ? 0 : 1,
        ex: same ? '把括號拿掉以後，括號裡那一段<b>本來就會先算</b>，所以答案一樣。' : '把括號拿掉以後，先算的部分就變了，所以答案<b>不一樣</b>。' };
    },
    ordWrite: function () {
      var T = story8(), opts = [T.right].concat(T.wrong.slice(0, 2));
      return { kind: 'pick', q: T.q + '<br>把問題用<b>一個算式</b>記下來，下面哪一個是對的？', opts: opts, a: 0, ex: '可以寫成 <b>' + T.right + '</b>' + (T.alt ? '（也可以寫成 ' + T.alt + '）' : '') + '，答案是 ' + T.ans + ' ' + T.unit + '。' + (T.note || '') };
    },
    // 作業錯題（2026/12）：答案算對了，但是第一行的算式沒有列完整、列反了，或是括號裡用錯數字
    ordOneLine: function () {
      var t = ri(0, 2), q, right, wrong, ex;
      if (t === 0) {
        var a = ri(30, 90), b = ri(12, 60), c; do { c = ri(5, 40); } while (c === b);
        q = '池塘裡原來有 ' + a + ' 隻鴨子，又游來 ' + b + ' 隻，後來游走 ' + c + ' 隻。現在池塘裡有幾隻鴨子？';
        right = a + ' ＋ ' + b + ' － ' + c; wrong = [a + ' ＋ ' + b, a + ' － ' + b + ' ＋ ' + c];
        ex = '三個數都要寫進同一個算式：<b>' + right + '</b> ＝ ' + (a + b) + ' － ' + c + ' ＝ ' + (a + b - c) + '（隻）。只寫「' + a + ' ＋ ' + b + '」是只做了第一步。';
      } else if (t === 1) {
        var n = ri(2, 5), u = ri(12, 40) * 10, T = u * n, P = u + ri(5, 40) * 10;
        q = n + ' 盒芒果一共 ' + T + ' 元，1 盒草莓 ' + P + ' 元。1 盒芒果比 1 盒草莓便宜多少元？';
        right = P + ' － (' + T + ' ÷ ' + n + ')'; wrong = ['(' + T + ' ÷ ' + n + ') － ' + P, '(' + P + ' － ' + T + ') ÷ ' + n];
        ex = '先算 1 盒芒果：' + T + ' ÷ ' + n + ' ＝ ' + u + ' 元。問「便宜多少」，要用<b>貴的減便宜的</b>：<b>' + right + '</b> ＝ ' + P + ' － ' + u + ' ＝ ' + (P - u) + '（元）。寫成 (' + T + ' ÷ ' + n + ') － ' + P + ' 是小的減大的，不夠減。';
      } else {
        var p = ri(12, 45), k = ri(2, 4), M = p * k < 100 ? 100 : 200;
        q = '一個飯糰 ' + p + ' 元，買 ' + k + ' 個，付 ' + M + ' 元，可以找回多少元？';
        right = M + ' － (' + p + ' × ' + k + ')'; wrong = [M + ' － (' + p + ' × ' + p + ')', '(' + M + ' － ' + p + ') × ' + k];
        ex = '先算 ' + k + ' 個飯糰的錢：' + p + ' × ' + k + ' ＝ ' + (p * k) + ' 元，再用付的錢去減：<b>' + right + '</b> ＝ ' + M + ' － ' + (p * k) + ' ＝ ' + (M - p * k) + '（元）。括號裡要乘「買幾個」的 ' + k + '，不是把價錢乘兩次。';
      }
      return { kind: 'pick', q: q + '<br>把問題用<b>一個算式</b>記下來，下面哪一個是對的？', opts: [right].concat(wrong), a: 0, ex: ex };
    },
    ordWord: function () {
      var T = story8();
      return { q: T.q, fields: [{ pre: '', unit: T.unit }], ans: [T.ans], ex: '列成一個算式：<b>' + T.right + '</b> ＝ ' + T.ans + '。' + (T.note || ''),
        dg: function (v) { if (v[0] === T.mid) return '這是第一步的答案，題目還要再算一步。'; if (T.wv && T.wv.indexOf(v[0]) >= 0) return T.wtip; return ''; } };
    },
    ordPuzzle: function () {
      var a = ri(2, 9), b = ri(1, 8), c = ri(1, 6), OPS = ['＋', '－', '×', '÷'], all = [];
      var f = function (x, o, y) { if (x === null || y === null) return null; var r = o === '＋' ? x + y : o === '－' ? x - y : o === '×' ? x * y : (y && x % y === 0 ? x / y : null); return r !== null && r >= 0 ? r : null; };
      OPS.forEach(function (o1) { OPS.forEach(function (o2) {
        var p1 = (o2 === '×' || o2 === '÷') && (o1 === '＋' || o1 === '－') ? f(a, o1, f(b, o2, c)) : f(f(a, o1, b), o2, c);
        all.push([a + ' ' + o1 + ' ' + b + ' ' + o2 + ' ' + c, p1]);
        all.push(['(' + a + ' ' + o1 + ' ' + b + ') ' + o2 + ' ' + c, f(f(a, o1, b), o2, c)]);
        all.push([a + ' ' + o1 + ' (' + b + ' ' + o2 + ' ' + c + ')', f(a, o1, f(b, o2, c))]);
      }); });
      all = all.filter(function (x) { return x[1] !== null && x[1] <= 30; });
      var vals = {}; all.forEach(function (x) { (vals[x[1]] = vals[x[1]] || []).push(x[0]); });
      var ks = Object.keys(vals); if (ks.length < 4) return GEN.ordPuzzle();
      var tg = +pick(ks), right = pick(vals[tg]), others = M8shuffle(all.filter(function (x) { return x[1] !== tg; })).slice(0, 2);
      return { kind: 'pick', q: '在 <b>' + a + '　' + b + '　' + c + '</b> 中間填入符號（可以加括號），讓答案是 <b>' + tg + '</b>。下面哪一個是對的？', opts: [right].concat(others.map(function (x) { return x[0]; })), a: 0,
        ex: right + ' ＝ ' + tg + '。答案不只一種：' + vals[tg].slice(0, 4).join('、') + (vals[tg].length > 4 ? '……' : '') + '。其他選項：' + others.map(function (x) { return x[0] + ' ＝ ' + x[1]; }).join('；') + '。' };
    },
    spotOrd: function () {
      var t = ri(0, 2), a, b, c, parts, bad, fix, ans;
      if (t === 0) { do { a = ri(60, 99); b = ri(12, 40); c = ri(12, 40); } while (a - b - c < 0); ans = a - b + c; parts = ['① ' + a + ' － ' + b + ' ＋ ' + c, '② ＝ ' + a + ' － ' + (b + c), '③ ＝ ' + (a - b - c)]; bad = 1; fix = '② ＝ ' + (a - b) + ' ＋ ' + c + '（沒有括號，由左往右先算 ' + a + ' － ' + b + '）'; }
      else if (t === 1) { a = ri(30, 99); b = ri(11, 25); c = ri(3, 9); ans = a + b * c; parts = ['① ' + a + ' ＋ ' + b + ' × ' + c, '② ＝ ' + (a + b) + ' × ' + c, '③ ＝ ' + ((a + b) * c)]; bad = 1; fix = '② ＝ ' + a + ' ＋ ' + (b * c) + '（先算 ' + b + ' × ' + c + '）'; }
      else { do { b = ri(2, 9); c = ri(2, 9); a = (b + c) * ri(2, 12); } while (a % b); ans = a / (b + c); parts = ['① ' + a + ' ÷ (' + b + ' ＋ ' + c + ')', '② ＝ ' + (a / b) + ' ＋ ' + c, '③ ＝ ' + (a / b + c)]; bad = 1; fix = '② ＝ ' + a + ' ÷ ' + (b + c) + '（先算括號）'; }
      if (Math.random() < .35) { // 第二步對了，最後一步算錯
        var mid2 = t === 0 ? (a - b) + ' ＋ ' + c : t === 1 ? a + ' ＋ ' + (b * c) : a + ' ÷ ' + (b + c), wv = ans + (ans > 10 ? pick([-10, 10]) : pick([1, 2]));
        parts = [parts[0], '② ＝ ' + mid2, '③ ＝ ' + wv]; bad = 2; fix = '③ ＝ ' + ans + '（' + mid2 + ' 再算一次）';
      }
      return { kind: 'spot', block: true, q: '小明用遞等式算下面的題目，他第一個錯的是哪一步？', parts: parts, bad: bad, fix: fix, ex: '正確答案是 <b>' + ans + '</b>。' };
    },
    /* ===== 第 9 單元 分數（課本 p.115～130） ===== */
    fracPic: function () {
      var d = ri(3, 10), k = ri(1, 3), r = ri(1, d - 1), tot = k * d + r, imp = Math.random() < .5, it = pick([['條紙條', '條'], ['張色紙', '張'], ['盒雞蛋糕', '盒']]);
      return fracQ('每' + it[1] + '平分成 ' + d + ' 份，塗色的部分是幾' + it[1] + '？用<b>' + (imp ? '假分數' : '帶分數') + '</b>表示。<div class="qimg">' + fracBars(k, r, d, it[1]) + '</div>', tot, d, it[1],
        '整' + it[1] + '的有 ' + k + ' ' + it[1] + '，最後一' + it[1] + '塗了 ' + r + ' 份：帶分數是 ' + mx(k, r, d) + '；一共 ' + tot + ' 個 ' + fq(1, d) + '，假分數是 ' + fq(tot, d) + '。',
        function (x, v) { if (v.length === 2 && v[1] === tot) return '整' + it[1] + '的已經變成整數了，分子只數最後那一' + it[1] + '塗了幾份。'; if (imp && x === r) return '整' + it[1] + '的也要算進去：一' + it[1] + '有 ' + d + ' 份，' + k + ' ' + it[1] + '是 ' + (k * d) + ' 份。'; return ''; }, imp);
    },
    fracKind: function () {
      var d = ri(2, 15), t = ri(0, 3), n, show, a;
      if (t === 0) { n = ri(1, d - 1); show = fq(n, d); a = 0; }
      else if (t === 1) { n = ri(d + 1, 3 * d); show = fq(n, d); a = 1; }
      else if (t === 2) { show = fq(d, d); a = 1; }
      else { show = mx(ri(1, 5), ri(1, d - 1), d); a = 2; }
      return { kind: 'pick', q: show + ' 是什麼分數？', opts: ['真分數', '假分數', '帶分數'], a: a,
        ex: ['分子比分母小，是<b>真分數</b>，比 1 小。', '分子比分母大，是<b>假分數</b>，比 1 大。', '分子和分母一樣大，也是<b>假分數</b>，它剛好等於 1。', '用整數和真分數合在一起，是<b>帶分數</b>，比 1 大。'][t] };
    },
    mixToImp: function () {
      var d = ri(2, 16), w = ri(1, 9), n = ri(1, d - 1), N = d * w + n, int = Math.random() < .25;
      if (int) return { q: '<b>' + w + '</b> ＝ ？', fields: [{ fr: 'n', den: d }], ans: [d * w], ansText: fq(d * w, d), ex: '1 ＝ ' + fq(d, d) + '，' + w + ' 個 1 就是 ' + d + ' × ' + w + ' ＝ ' + (d * w) + ' 個 ' + fq(1, d) + '：' + w + ' ＝ ' + fq(d * w, d) + '。', dg: function (v) { return v[0] === w + d || v[0] === w ? '1 ＝ ' + fq(d, d) + '，' + w + ' 個 1 就是 ' + d + ' × ' + w + ' 個 ' + fq(1, d) + '。' : ''; } };
      return { q: mx(w, n, d) + ' ＝ ？', fields: [{ fr: 'n', den: d }], ans: [N], ansText: fq(N, d), ex: '分母 × 整數 ＋ 分子：' + d + ' × ' + w + ' ＋ ' + n + ' ＝ ' + N + '，分母不變，' + mx(w, n, d) + ' ＝ ' + fq(N, d) + '。',
        dg: function (v) { v = v[0]; if (v === w + n) return '1 個整數裡有 ' + d + ' 個 ' + fq(1, d) + '，要先算 ' + d + ' × ' + w + '。'; if (v === d * w) return '整數換好了，別忘了再加上分子 ' + n + '。'; if (v === w * n + d) return '是「分母 × 整數 ＋ 分子」：' + d + ' × ' + w + ' ＋ ' + n + '。'; return ''; } };
    },
    impToMix: function () {
      var d = ri(2, 16), w = ri(1, 8), n = Math.random() < .2 ? 0 : ri(1, d - 1), N = w * d + n;
      if (N <= d) { w = 2; N = 2 * d + n; }
      return fracQ(fq(N, d) + ' ＝ ？（用帶分數或整數回答）', N, d, '', N + ' ÷ ' + d + ' ＝ ' + w + (n ? '…' + n : '') + '，商是整數部分，' + (n ? '餘數是分子，分母不變：' + fq(N, d) + ' ＝ ' + mx(w, n, d) : '剛好分完，答案是整數 ' + w) + '。',
        function (x, v) { if (v.length === 2 && v[0] === n && v[1] === w) return N + ' ÷ ' + d + ' 的商是整數部分，餘數才是分子。'; if (v.length === 2 && v[0] === 1 && v[1] === N - d) return '還可以再合成整個的喔！用除法一次找出有幾個整數。'; return ''; });
    },
    fracCmp: function () {
      var d = ri(3, 15), t = ri(0, 3), A, B, sa, sb;
      if (t === 0) { var w = ri(1, 6), n = ri(1, d - 1); A = w * d + n; B = A + pick([-2, -1, 0, 1, 2]); if (B <= d) B = A; sa = mx(w, n, d); sb = fq(B, d); }
      else if (t === 1) { var w1 = ri(1, 5), n1 = ri(Math.ceil(d / 2), d - 1), n2 = ri(1, Math.floor(d / 2)); A = w1 * d + n1; B = (w1 + 1) * d + n2; sa = mx(w1, n1, d); sb = mx(w1 + 1, n2, d); }
      else if (t === 2) { var k = ri(2, 8); A = k * d + pick([-1, 0, 1]) * ri(1, d - 1); B = k * d; sa = fq(A, d); sb = String(k); }
      else { A = ri(d + 1, 5 * d); B = A + pick([-3, -1, 1, 3]); if (B <= d) B = A + 2; sa = fq(A, d); sb = fq(B, d); }
      if (Math.random() < .5) { var tt = A; A = B; B = tt; var ts = sa; sa = sb; sb = ts; }
      return { kind: 'pick', q: '在 □ 裡填 ＞、＜ 或 ＝：<div class="q2">' + sa + ' □ ' + sb + '</div>', opts: ['＞', '＜', '＝'], a: A > B ? 0 : A < B ? 1 : 2,
        ex: '換成同一種形式再比：左邊是 ' + fq(A, d) + '（' + mx(Math.floor(A / d), A % d, d) + '），右邊是 ' + fq(B, d) + '（' + mx(Math.floor(B / d), B % d, d) + '）。帶分數可以先比整數。' };
    },
    fracAdd: function () {
      var d = ri(3, 16), a, b; do { a = ri(1, 2 * d); b = ri(1, 2 * d); } while (a + b <= d || a + b > 4 * d);
      return fracQ(fq(a, d) + ' ＋ ' + fq(b, d) + ' ＝ ？（用帶分數或整數回答）', a + b, d, '', a + ' 個 ' + fq(1, d) + ' 加 ' + b + ' 個 ' + fq(1, d) + '，是 ' + (a + b) + ' 個 ' + fq(1, d) + '：' + fq(a + b, d) + ' ＝ ' + mx(Math.floor((a + b) / d), (a + b) % d, d) + '。<b>分母不變，分子相加</b>。',
        function (x, v) { if (v.length === 1 && v[0] === a + b) return '題目要用帶分數回答，用除法把整數找出來。'; return ''; });
    },
    fracAddMix: function () {
      var d = ri(3, 16), t = ri(0, 2), w1 = ri(1, 6), n1 = ri(1, d - 1), A = w1 * d + n1, B, sb;
      if (t === 0) { var w2 = ri(1, 5), n2 = ri(Math.max(1, d - n1), d - 1); B = w2 * d + n2; sb = mx(w2, n2, d); }
      else if (t === 1) { B = ri(d + 1, 3 * d); sb = fq(B, d); }
      else { var k = ri(2, 9); B = k * d; sb = String(k); }
      var tot = A + B;
      return fracQ(mx(w1, n1, d) + ' ＋ ' + sb + ' ＝ ？（用帶分數或整數回答）', tot, d, '', '整數加整數，分數加分數，分數部分滿 ' + d + ' 份就換成 1 個整數（像 3 又 7/5 要記成 4 又 2/5）。也可以都換成假分數再加。答案是 ' + mx(Math.floor(tot / d), tot % d, d) + '。',
        function (x, v) { if (v.length === 2 && v[0] * d + v[1] === tot - d) return '分數部分滿 ' + d + ' 份時，合成 1 個，整數要多 1。'; return ''; });
    },
    fracSub: function () {
      var d = ri(3, 15), t = ri(0, 2), n = Math.random() < .5 ? ri(2, 9) : 1, A, B, sb;
      if (t === 0) { n = 1; B = ri(1, d - 1); sb = fq(B, d); }
      else if (t === 1) { n = ri(2, 9); B = ri(1, d - 1); sb = fq(B, d); }
      else { n = ri(3, 9); var w = ri(1, n - 1); B = w * d + ri(1, d - 1); sb = mx(w, B % d, d); }
      A = n * d; var tot = A - B;
      return fracQ(n + ' － ' + sb + ' ＝ ？', tot, d, '', '把 ' + (n === 1 ? '1 換成 ' + fq(d, d) : n + ' 換成 ' + mx(n - 1, d, d) + '（從 ' + n + ' 拿 1 換成 ' + fq(d, d) + '）') + '再減，或都換成假分數：' + fq(A, d) + ' － ' + fq(B, d) + ' ＝ ' + fq(tot, d) + ' ＝ ' + mx(Math.floor(tot / d), tot % d, d) + '。',
        function (x, v) { var bw = Math.floor(B / d), bn = B % d; if (v.length === 2 && v[0] === n - bw && v[1] === bn) return '分數部分不能照抄：要從整數借 1 換成 ' + fq(d, d) + '，再減分數。'; if (x === tot + d) return '借走 1 個整數，整數部分要少 1。'; return ''; });
    },
    fracSubB: function () {
      var d = ri(4, 16), a = ri(3, 9), c = ri(1, a - 1), b = ri(1, d - 2), e = ri(b + 1, d - 1), A = a * d + b, Bv = c * d + e, tot = A - Bv;
      return fracQ(mx(a, b, d) + ' － ' + mx(c, e, d) + ' ＝ ？', tot, d, '', b + '/' + d + ' 不夠減 ' + e + '/' + d + '：從整數 ' + a + ' 拿 1 換成 ' + fq(d, d) + '，' + mx(a, b, d) + ' 就變成 ' + (a - 1) + ' 又 ' + (b + d) + '/' + d + '，再減。答案是 ' + mx(Math.floor(tot / d), tot % d, d) + '。',
        function (x, v) { if (v.length === 2 && v[0] === a - c && v[1] === e - b) return '上面的分子比較小不夠減，不能倒過來減，要從整數借 1 換成 ' + fq(d, d) + '。'; if (x === tot + d) return '借走 1 個整數，整數部分要少 1。'; if (d !== 10 && v.length === 2 && v[1] === b + 10 - e) return '1 要換成 ' + fq(d, d) + '，分母是幾就換成幾分之幾，不是 10。'; return ''; });
    },
    fracMul: function () {
      var d = ri(3, 15), b = ri(1, 2 * d), n = ri(2, 9); if (b === d) b++;
      var tot = b * n;
      return fracQ(fq(b, d) + ' × ' + n + ' ＝ ？（用帶分數或整數回答）', tot, d, '', fq(b, d) + ' 是 ' + b + ' 個 ' + fq(1, d) + '，它的 ' + n + ' 倍是 ' + b + ' × ' + n + ' ＝ ' + tot + ' 個 ' + fq(1, d) + '。<b>分子 × 整數，分母不變</b>：' + fq(tot, d) + (tot >= d ? ' ＝ ' + mx(Math.floor(tot / d), tot % d, d) : '') + '。',
        function (x, v) { if (x === b + n) return '是 ' + n + ' 倍，要乘不是加。'; if (v.length === 1 && v[0] === tot && tot > d) return '題目要用帶分數回答，用除法把整數找出來。'; return ''; });
    },
    fracMulMix: function () {
      var d = ri(3, 12), w = ri(1, 4), n0 = ri(1, d - 1), k = ri(2, 6), tot = (w * d + n0) * k;
      return fracQ(mx(w, n0, d) + ' × ' + k + ' ＝ ？（用帶分數或整數回答）', tot, d, '', '先換成假分數：' + fq(w * d + n0, d) + ' × ' + k + ' ＝ ' + fq(tot, d) + '；或整數和分數分開乘：' + w + ' × ' + k + ' ＋ ' + fq(n0, d) + ' × ' + k + '。答案是 ' + mx(Math.floor(tot / d), tot % d, d) + '。',
        function (x, v) { if (x === w * k * d + n0) return '分數部分也要乘 ' + k + ' 喔。'; if (x === w * d + n0 * k) return '整數 ' + w + ' 也要乘 ' + k + '。'; return ''; });
    },
    fracWord: function () {
      var t = ri(0, 3), d = ri(4, 12), A, B, tot, q, unit;
      if (t === 0) { unit = '公升'; A = ri(d + 1, 3 * d); B = ri(d + 1, 3 * d); tot = A + B; q = '一瓶優酪乳喝掉 ' + mx(Math.floor(A / d), A % d, d) + ' 公升，還剩 ' + fq(B, d) + ' 公升，原來有幾公升？'; }
      else if (t === 1) { unit = '公斤'; var n = ri(3, 8); A = n * d; B = ri(d + 1, (n - 1) * d - 1); tot = A - B; q = '一把樂器連盒子重 ' + n + ' 公斤，盒子重 ' + mx(Math.floor(B / d), B % d, d) + ' 公斤，樂器重幾公斤？'; }
      else if (t === 2) { unit = '公升'; var each = ri(d + 1, 2 * d), k = ri(2, 6); tot = each * k; q = '一瓶果汁有 ' + mx(Math.floor(each / d), each % d, d) + ' 公升，' + k + ' 瓶一共有幾公升？'; }
      else { unit = '公斤'; A = ri(2 * d + 1, 5 * d); B = ri(d + 1, A - 1); tot = A - B; q = '上午採了 ' + mx(Math.floor(B / d), B % d, d) + ' 公斤草莓，一天一共採了 ' + mx(Math.floor(A / d), A % d, d) + ' 公斤，下午採了幾公斤？'; }
      if (tot <= 0) return GEN.fracWord();
      return fracQ(q, tot, d, unit, ['用掉的加上剩下的，才是原來的。', '全部的重量減掉盒子，才是裡面東西的重量。', '每瓶的量 × 瓶數，分子 × 整數，分母不變。', '一天的減掉上午的，就是下午的。'][t] + '答案是 ' + mx(Math.floor(tot / d), tot % d, d) + ' ' + unit + '。',
        function (x) { if (t === 0 && x === Math.abs(A - B)) return '用掉的加上剩下的，才是原來的。'; if ((t === 1 || t === 3) && x === A + B) return '要用減法喔。'; return ''; });
    },
    spotFrac: function () {
      var t = ri(0, 3), d = ri(4, 12), parts, bad, fix, ans;
      if (t === 0) { var w = ri(2, 6), n = ri(1, d - 1), N = d * w + n; ans = fq(N, d); bad = 1; parts = ['① 分母不變，還是 ' + d, '② 分子 ＝ ' + d + ' ＋ ' + w + ' ＋ ' + n + ' ＝ ' + (d + w + n), '③ ' + mxT(w, n, d) + ' ＝ ' + (d + w + n) + '/' + d]; fix = '② 分子 ＝ 分母 × 整數 ＋ 分子 ＝ ' + d + ' × ' + w + ' ＋ ' + n + ' ＝ ' + N;
        if (Math.random() < .4) { bad = 0; parts = ['① 分母變成 ' + d + ' × ' + w + ' ＝ ' + (d * w), '② 分子 ＝ ' + d + ' × ' + w + ' ＋ ' + n + ' ＝ ' + N, '③ ' + mxT(w, n, d) + ' ＝ ' + N + '/' + (d * w)]; fix = '① 分母不變，還是 ' + d; }
        return { kind: 'spot', block: true, q: '小明把 ' + mx(w, n, d) + ' 換成假分數，他第一個錯的是哪一步？', parts: parts, bad: bad, fix: fix, ex: '正確答案是 ' + ans + '。' }; }
      if (t === 1) { var w1 = ri(2, 6), n1 = ri(1, d - 1); if (w1 === n1) n1 = n1 > 1 ? n1 - 1 : n1 + 1; var N1 = w1 * d + n1; parts = ['① ' + N1 + ' ÷ ' + d + ' ＝ ' + w1 + '…' + n1, '② 商 ' + w1 + ' 當分子，餘數 ' + n1 + ' 當整數', '③ ' + N1 + '/' + d + ' ＝ ' + mxT(n1, w1, d)]; var bd1 = 1, fx1 = '② 商 ' + w1 + ' 是整數部分，餘數 ' + n1 + ' 是分子';
        if (w1 > 1 && Math.random() < .4) { parts = ['① ' + N1 + ' ÷ ' + d + ' ＝ ' + (w1 - 1) + '…' + (n1 + d), '② 商 ' + (w1 - 1) + ' 是整數，餘數 ' + (n1 + d) + ' 是分子', '③ ' + N1 + '/' + d + ' ＝ ' + mxT(w1 - 1, n1 + d, d)]; bd1 = 0; fx1 = '① 餘數 ' + (n1 + d) + ' 比除數 ' + d + ' 大，商還可以再大：' + N1 + ' ÷ ' + d + ' ＝ ' + w1 + '…' + n1; }
        return { kind: 'spot', block: true, q: '小明把 ' + fq(N1, d) + ' 換成帶分數，他第一個錯的是哪一步？', parts: parts, bad: bd1, fix: fx1, ex: '正確答案是 ' + mx(w1, n1, d) + '。' }; }
      if (t === 2) { var a = ri(1, 5), b = ri(1, 4), n2 = ri(2, d - 1), e = ri(d - n2 + 1, d - 1), s = n2 + e; parts = ['① 整數 ' + a + ' ＋ ' + b + ' ＝ ' + (a + b), '② 分數 ' + n2 + '/' + d + ' ＋ ' + e + '/' + d + ' ＝ ' + s + '/' + (d * 2), '③ 合起來是 ' + (a + b) + ' 又 ' + s + '/' + (d * 2)]; var bd2 = 1, fx2 = '② 分母不變，分子相加：' + n2 + '/' + d + ' ＋ ' + e + '/' + d + ' ＝ ' + s + '/' + d;
        if (Math.random() < .45) { parts = ['① 整數 ' + a + ' ＋ ' + b + ' ＝ ' + (a + b), '② 分數 ' + n2 + '/' + d + ' ＋ ' + e + '/' + d + ' ＝ ' + s + '/' + d, '③ 答案是 ' + (a + b) + ' 又 ' + s + '/' + d]; bd2 = 2; fx2 = '③ ' + (a + b) + ' 又 ' + s + '/' + d + ' 的分數部分比分母大，要記成 ' + (a + b + 1) + ' 又 ' + (s - d) + '/' + d; }
        return { kind: 'spot', block: true, q: '小明算 ' + mx(a, n2, d) + ' ＋ ' + mx(b, e, d) + '，他第一個錯的是哪一步？', parts: parts, bad: bd2, fix: fx2, ex: '正確答案是 ' + mx(a + b + 1, s - d, d) + '。' }; }
      var A = ri(4, 8), bb = ri(1, d - 3), C = ri(1, A - 2), ee = ri(bb + 1, d - 1), tot = (A * d + bb) - (C * d + ee);
      parts = ['① ' + bb + '/' + d + ' 不夠減 ' + ee + '/' + d + '，從 ' + A + ' 借 1', '② ' + mxT(A, bb, d) + ' ＝ ' + A + ' 又 ' + (bb + d) + '/' + d, '③ 再減 ' + mxT(C, ee, d)];
      var bd3 = 1; if (Math.random() < .4) { parts = [parts[0], '② ' + mxT(A, bb, d) + ' ＝ ' + (A - 1) + ' 又 ' + (bb + d) + '/' + d, '③ 再減 ' + mxT(C, ee, d) + '，答案是 ' + mxT(A - 1 - C, ee - bb, d)]; bd3 = 2; }
      if (bd3 === 2) return { kind: 'spot', block: true, q: '小明算 ' + mx(A, bb, d) + ' － ' + mx(C, ee, d) + '，他第一個錯的是哪一步？', parts: parts, bad: 2, fix: '③ ' + (bb + d) + '/' + d + ' － ' + ee + '/' + d + ' ＝ ' + (bb + d - ee) + '/' + d + '，答案是 ' + mxT(Math.floor(tot / d), tot % d, d), ex: '正確答案是 ' + mx(Math.floor(tot / d), tot % d, d) + '。' };
      return { kind: 'spot', block: true, q: '小明算 ' + mx(A, bb, d) + ' － ' + mx(C, ee, d) + '，他第一個錯的是哪一步？', parts: parts, bad: 1, fix: '② 借走 1 以後整數要少 1：' + mxT(A, bb, d) + ' ＝ ' + (A - 1) + ' 又 ' + (bb + d) + '/' + d, ex: '正確答案是 ' + mx(Math.floor(tot / d), tot % d, d) + '。' };
    },
    /* ===== 第 10 單元 統計圖（課本 p.131～145）：4上 只「讀」折線圖，會畫的只有長條圖 ===== */
    picRead: function () {
      var big = pick([10, 100, 1000]), half = Math.random() < .6, small = half ? big / 2 : big / 10, it = pick([['🚗', '🚙', '汽車', '輛'], ['🥛', '🧃', '牛奶', '瓶'], ['✏️', '🖊️', '原子筆', '枝'], ['🍎', '🍏', '蘋果', '顆']]);
      var names = M8shuffle(['紅色', '藍色', '黃色', '綠色', '白色']).slice(0, 4), rows = names.map(function (nm) { return [nm, ri(1, 5), half ? ri(0, 1) : ri(0, 6)]; });
      var k = ri(0, 3), r = rows[k], ans = r[1] * big + r[2] * small;
      return { q: '看圖示統計圖，<b>' + r[0] + '</b>的' + it[2] + '有多少' + it[3] + '？<div class="qimg">' + pictoHTML(rows, big + ' ' + it[3], small + ' ' + it[3], it[0], it[1], '上週' + it[2] + '銷售數量統計圖') + '</div>', fields: [{ pre: '', unit: it[3] }], ans: [ans],
        ex: '先看說明：大圖案 ' + it[0] + ' 表示 ' + big + '，小圖案 ' + it[1] + ' 表示 ' + small + '。' + r[1] + ' 個大的是 ' + (r[1] * big) + (r[2] ? '，' + r[2] + ' 個小的是 ' + (r[2] * small) : '') + '，合起來是 <b>' + ans + ' ' + it[3] + '</b>。',
        dg: function (v) { v = v[0]; if (v === r[1] + r[2]) return '每個大圖案代表 ' + big + '，不是 1 喔！'; if (v === (r[1] + r[2]) * big) return '小圖案只代表 ' + small + '，不是 ' + big + '。'; if (!half && v === r[1] * big + r[2] * big / 2) return '看說明框：這次小圖案代表 ' + small + '，不是一半。'; return ''; } };
    },
    picMake: function () {
      var big = pick([10, 100]), small = big / 2, nb = ri(1, 5), ns = 1, val = nb * big + small;
      var right = nb + ' 個大圖案、1 個小圖案', w = [nb + ' 個大圖案、5 個小圖案', (nb + 1) + ' 個大圖案', nb + ' 個大圖案'];
      return { kind: 'pick', q: '大圖案表示 <b>' + big + '</b>，小圖案表示 <b>' + small + '</b>。要表示 <b>' + val + '</b>，該怎麼畫？', opts: [right].concat(M8shuffle(w).slice(0, 2)), a: 0,
        ex: val + ' ＝ ' + (nb * big) + ' ＋ ' + small + '：' + nb + ' 個大圖案再加 1 個小圖案。1 個小圖案就代表 ' + small + '，不是 5 個。' };
    },
    barRead: function () {
      var half = Math.random() < .35, step = half ? pick([2, 10]) : pick([1, 2, 5, 10]), B = barChart({ step: step, half: half }), k = ri(0, B.vals.length - 1), v = B.vals[k], isHalf = v % step !== 0;
      return { q: '看長條圖，<b>' + B.C.cats[k] + '</b>有多少' + B.C.info[3] + '？<div class="qimg">' + B.svg + '</div>', fields: [{ pre: '', unit: B.C.info[3] }], ans: [v],
        ex: '縱軸每一小格表示 ' + step + ' ' + B.C.info[3] + '。' + B.C.cats[k] + '的長條' + (isHalf ? '停在 ' + (v - step / 2) + ' 和 ' + (v + step / 2) + ' 的正中間，所以是 ' : '到 ') + '<b>' + v + '</b>。',
        dg: function (x) { x = x[0]; if (step > 1 && x === Math.round(v / step)) return '先看每一格代表多少（' + step + '），再數。'; if (isHalf && (x === v - step / 2 || x === v + step / 2)) return '停在兩條線中間，是兩個數的正中間。'; if (Math.abs(x - v) === step) return '從長條頂端畫一條橫線到縱軸，看它碰到哪一條。'; return ''; } };
    },
    scaleUnit: function () {
      var lab = pick([5, 10, 20, 50, 100]), sm = pick([2, 5, 10].filter(function (s) { return lab % s === 0 && lab / s >= 1; })), each = lab / sm;
      if (each < 1 || each % 1) return GEN.scaleUnit();
      var B = barSVG({ cats: ['甲', '乙', '丙'], vals: [lab, lab * 2, lab * 1.5].map(function (x) { return Math.round(x / each) * each; }), step: each, per: sm, grids: sm * 3, yName: '人數(人)', xName: '組別', title: '各組人數長條圖' });
      return { q: '這張長條圖的縱軸，<b>每一小格</b>表示幾人？<div class="qimg">' + B + '</div>', fields: [{ pre: '', unit: '人' }], ans: [each],
        ex: '數字每 ' + lab + ' 標一次，兩個數字之間分成 ' + sm + ' 小格：' + lab + ' ÷ ' + sm + ' ＝ <b>' + each + '</b>，每一小格表示 ' + each + ' 人。',
        dg: function (v) { if (v[0] === lab) return '題目問的是「小格」：數數兩個數字之間被分成幾格。'; if (v[0] === sm) return '要用大格的數除以格數：' + lab + ' ÷ ' + sm + '。'; return ''; } };
    },
    barMaxMin: function () {
      var t = ri(0, 2), B = barChart({ step: pick([1, 2, 5]), pair: t === 2 }), mxv = Math.max.apply(null, B.vals), mnv = Math.min.apply(null, B.vals);
      if (t === 2) { var pr = null; for (var i = 0; i < B.vals.length && !pr; i++) for (var j = i + 1; j < B.vals.length; j++) if (B.vals[i] === B.vals[j]) { pr = [i, j]; break; } if (!pr) return GEN.barMaxMin();
        var right = B.C.cats[pr[0]] + '和' + B.C.cats[pr[1]], ws = []; for (var a = 0; a < B.vals.length && ws.length < 2; a++) for (var b = a + 1; b < B.vals.length && ws.length < 2; b++) if (B.vals[a] !== B.vals[b]) ws.push(B.C.cats[a] + '和' + B.C.cats[b]);
        return { kind: 'pick', q: '哪兩種一樣多？<div class="qimg">' + B.svg + '</div>', opts: [right].concat(ws), a: 0, ex: right + '的長條一樣高，都是 ' + B.vals[pr[0]] + ' ' + B.C.info[3] + '。' }; }
      var tg = t === 0 ? mxv : mnv, k = B.vals.indexOf(tg), opts = B.C.cats.slice(), a = k;
      return { kind: 'pick', q: '哪一種<b>' + (t === 0 ? '最多' : '最少') + '</b>？<div class="qimg">' + B.svg + '</div>', opts: opts, a: a, ex: '找' + (t === 0 ? '最高' : '最矮') + '的那一條：<b>' + B.C.cats[k] + '</b>，' + tg + ' ' + B.C.info[3] + '。' };
    },
    barCalc: function () {
      var B = barChart({ step: pick([1, 2, 5]), n: 4 }), t = ri(0, 1), u = B.C.info[3];
      if (t === 0) { var i = B.vals.indexOf(Math.max.apply(null, B.vals)), j = B.vals.indexOf(Math.min.apply(null, B.vals)); var d = B.vals[i] - B.vals[j];
        return { q: '<b>' + B.C.cats[i] + '</b>比<b>' + B.C.cats[j] + '</b>多幾' + u + '？<div class="qimg">' + B.svg + '</div>', fields: [{ pre: '', unit: u }], ans: [d], ex: B.C.cats[i] + ' ' + B.vals[i] + '，' + B.C.cats[j] + ' ' + B.vals[j] + '：「比……多幾」用大的減小的，' + B.vals[i] + ' － ' + B.vals[j] + ' ＝ <b>' + d + '</b>。', dg: function (v) { return v[0] === B.vals[i] + B.vals[j] ? '「比……多幾」要用大的減小的。' : ''; } }; }
      var s = B.vals.reduce(function (a, b) { return a + b; }, 0);
      return { q: '每人只投 1 票，這' + (u === '人' ? '班一共有幾人' : '些一共有幾' + u) + '？<div class="qimg">' + B.svg + '</div>', fields: [{ pre: '', unit: u }], ans: [s], ex: '把每一條都加起來：' + B.vals.join(' ＋ ') + ' ＝ <b>' + s + '</b>。', dg: function (v) { return B.vals.some(function (x) { return v[0] === s - x; }) ? '每一條都要加進去喔，一共有 ' + B.vals.length + ' 種。' : ''; } };
    },
    barHoriz: function () {
      var B = barChart({ step: 2, per: 5, horiz: true, half: true, n: 4 });
      if (Math.random() < .4) return { kind: 'pick', q: '這是橫式長條圖，<b>縱軸</b>表示什麼？<div class="qimg">' + B.svg + '</div>', opts: [B.C.info[1], B.C.info[2], '標題'], a: 0, ex: '長條橫著畫的時候，數量在<b>橫軸</b>，縱軸寫的是' + B.C.info[1] + '。' };
      var k = ri(0, 3), v = B.vals[k];
      return { q: '看橫式長條圖，<b>' + B.C.cats[k] + '</b>有多少' + B.C.info[3] + '？<div class="qimg">' + B.svg + '</div>', fields: [{ pre: '', unit: B.C.info[3] }], ans: [v], ex: '橫軸每一小格表示 2 ' + B.C.info[3] + '，' + B.C.cats[k] + '的長條到 <b>' + v + '</b>' + (v % 2 ? '（在 ' + (v - 1) + ' 和 ' + (v + 1) + ' 的正中間）' : '') + '。',
        dg: function (x) { x = x[0]; if (x === Math.round(v / 2)) return '橫軸每一小格代表 2，先看清楚再數。'; if (v % 2 && Math.abs(x - v) === 1) return '停在兩條線中間，是兩個數的正中間。'; return ''; } };
    },
    barDraw: function () {
      var step = pick([2, 5, 10]), cells = ri(3, 10) + (step !== 5 && Math.random() < .3 ? .5 : 0), v = Math.round(cells * step), it = pick([['兔子', '隻'], ['金魚', '隻'], ['西瓜', '顆'], ['跳繩的人', '人']]);
      return { q: '統計表寫<b>' + it[0] + ' ' + v + ' ' + it[1] + '</b>，長條圖的縱軸每一格表示 <b>' + step + ' ' + it[1] + '</b>，' + it[0] + '的長條要畫幾格？', fields: [{ pre: '', unit: '格' }], ans: [v / step], dec: v % step !== 0,
        ex: v + ' ÷ ' + step + ' ＝ ' + (v / step) + '，要畫 <b>' + (v / step) + ' 格</b>' + (v % step ? '（' + Math.floor(v / step) + ' 格半）' : '') + '。',
        dg: function (x) { if (x[0] === v) return '每格代表 ' + step + '，要算 ' + v + ' 裡有幾個 ' + step + '。'; if (x[0] === v * step) return '要用除的：' + v + ' ÷ ' + step + '。'; return ''; } };
    },
    scalePick: function () {
      var mxv = ri(8, 95), g = ri(8, 12), opts = [1, 2, 5, 10], ok = opts.filter(function (s) { return s * g >= mxv; });
      if (!ok.length || ok[0] === 1 && Math.random() < .7) return GEN.scalePick();
      var a = opts.indexOf(ok[0]);
      return { kind: 'pick', q: '統計表裡最大的數是 <b>' + mxv + '</b>，縱軸只有 <b>' + g + ' 格</b>。每格表示多少，才畫得下而且長條最高？', opts: opts.map(function (s) { return '每格 ' + s; }), a: a,
        ex: '每格 ' + ok[0] + ' 時，' + g + ' 格最多到 ' + (ok[0] * g) + '，畫得下 ' + mxv + '；' + (a > 0 ? '每格 ' + opts[a - 1] + ' 只到 ' + (opts[a - 1] * g) + '，畫不下。' : '') + '比 ' + ok[0] + ' 大也畫得下，但長條會太矮。' };
    },
    lineRead: function () {
      var t = ri(0, 1), n = ri(5, 7), cats, vals = [], base = 0, step, per, yN, xN, ti, u;
      if (t === 0) { var h0 = ri(6, 8); cats = []; for (var i = 0; i < n; i++) cats.push((h0 + i * 2) + ''); var v0 = ri(12, 20); for (var j = 0; j < n; j++) { v0 += j ? pick([-3, -2, -1, 0, 1, 2, 3, 4]) : 0; vals.push(Math.max(5, Math.min(34, v0))); } step = 1; per = 5; yN = '氣溫(°C)'; xN = '時刻(時)'; ti = '某日氣溫紀錄折線圖'; u = '°C'; }
      else { cats = []; for (var a = 0; a < n; a++) cats.push((5 + a) + ''); var hh = ri(108, 118); for (var b = 0; b < n; b++) { hh += b ? ri(3, 7) : 0; vals.push(hh); } base = Math.floor((vals[0] - 3) / 5) * 5; step = 1; per = 5; yN = '身高(公分)'; xN = '年齡(歲)'; ti = '某同學每年身高紀錄折線圖'; u = '公分'; }
      var mxv = Math.max.apply(null, vals), g = Math.ceil((mxv - base) / 5) * 5 + 5;
      var svg = lineSVG({ cats: cats, vals: vals, step: step, per: per, grids: g, base: base, yName: yN, xName: xN, title: ti }), k = ri(0, n - 1);
      return { q: '看折線圖，<b>' + cats[k] + (t ? ' 歲' : ' 時') + '</b>是多少' + u + '？<div class="qimg">' + svg + '</div>', fields: [{ pre: '', unit: u }], ans: [vals[k]],
        ex: '在橫軸找到 ' + cats[k] + (t ? ' 歲' : ' 時') + '，往上直直對到點，再往左看縱軸：<b>' + vals[k] + ' ' + u + '</b>。' + (base ? '縱軸的 ≈ 表示 0 到 ' + base + ' 省略了，要從標好的刻度開始讀。' : ''),
        dg: function (x) { x = x[0]; if (base && x === vals[k] - base) return '≈ 表示中間省略了，要從標好的刻度 ' + base + ' 開始讀，不能從 0 開始數格子。'; if (vals.indexOf(x) >= 0 && x !== vals[k]) return '先在橫軸找到 ' + cats[k] + '，往上直直對到點。'; return ''; } };
    },
    lineTrend: function () {
      var n = 6, cats = [], vals = [], v = ri(14, 20);
      for (var i = 0; i < n; i++) { cats.push((7 + i * 2) + ''); if (i) v += pick([-3, -2, 0, 2, 3, 4, 5]); vals.push(Math.max(8, v)); }
      var diffs = vals.slice(1).map(function (x, i) { return x - vals[i]; }), t = ri(0, 1);
      var svg = lineSVG({ cats: cats, vals: vals, step: 1, per: 5, grids: Math.ceil(Math.max.apply(null, vals) / 5) * 5 + 5, yName: '氣溫(°C)', xName: '時刻(時)', title: '某日氣溫紀錄折線圖' });
      if (t === 0) { var k = ri(0, n - 2), d = diffs[k], a = d > 0 ? 0 : d < 0 ? 1 : 2;
        return { kind: 'pick', q: '從 <b>' + cats[k] + ' 時</b>到 <b>' + cats[k + 1] + ' 時</b>，氣溫是上升、下降還是不變？<div class="qimg">' + svg + '</div>', opts: ['上升', '下降', '不變'], a: a, ex: vals[k] + '°C → ' + vals[k + 1] + '°C：連線' + ['往上，氣溫上升', '往下，氣溫下降', '是平的，氣溫不變'][a] + '。' }; }
      var big = Math.max.apply(null, diffs); if (big <= 0 || diffs.filter(function (x) { return x === big; }).length > 1) return GEN.lineTrend();
      var kk = diffs.indexOf(big), opts = diffs.map(function (_, i) { return cats[i] + ' 時到 ' + cats[i + 1] + ' 時'; }), a2 = kk, pickIdx = M8shuffle(opts.map(function (_, i) { return i; }).filter(function (i) { return i !== kk; })).slice(0, 2).concat([kk]).sort(function (x, y) { return x - y; });
      return { kind: 'pick', q: '哪兩個時刻之間，氣溫<b>上升最多</b>？<div class="qimg">' + svg + '</div>', opts: pickIdx.map(function (i) { return opts[i]; }), a: pickIdx.indexOf(kk), ex: '看哪一段線往上最陡：' + opts[kk] + '，上升 ' + big + '°C。上升最多是指兩個點之間差最多，不是最高的點。' };
    },
    unitRead: function () {
      var n = 5, cats = [], vals = [], v = ri(150, 210);
      for (var i = 0; i < n; i++) { cats.push((108 + i) + ''); if (i) v += pick([-9, -6, -4, 3, 5, 8]); vals.push(v); }
      var base = Math.floor((Math.min.apply(null, vals) - 6) / 10) * 10, g = Math.ceil((Math.max.apply(null, vals) - base) / 10) * 10 + 5, k = ri(0, n - 1);
      var svg = lineSVG({ cats: cats, vals: vals, step: 1, per: 10, grids: g, base: base, yName: '人數(千人)', xName: '年度(年)', title: '某市新生兒人數折線圖' });
      return { q: '看折線圖，民國 <b>' + cats[k] + ' 年</b>的新生兒有幾人？<div class="qimg">' + svg + '</div>', fields: [{ pre: '', unit: '人' }], ans: [vals[k] * 1000],
        ex: '縱軸的單位是「千人」：讀到 ' + vals[k] + ' 千人，' + vals[k] + ' × 1000 ＝ <b>' + (vals[k] * 1000) + ' 人</b>。',
        dg: function (x) { x = x[0]; if (x === vals[k]) return '單位是「千人」，' + vals[k] + ' 千人是 ' + (vals[k] * 1000) + ' 人。'; if (x === vals[k] * 100 || x === vals[k] * 10000) return '1 千 ＝ 1000，後面有 3 個 0。'; return ''; } };
    },
    twoSeries: function () {
      var C = pickCats(4), a = C.cats.map(function () { return ri(3, 12); }), b = C.cats.map(function () { return ri(3, 12); }), t = ri(0, 2);
      var svg = barSVG({ cats: C.cats, vals: a, vals2: b, step: 1, per: 2, grids: 14, yName: '人數(人)', xName: C.info[1], title: '甲、乙兩班' + C.info[0] + '人數長條圖', legend: ['甲班', '乙班'], labels: true });
      if (t === 0) { var k = ri(0, 3); return { q: '兩班合起來，喜歡<b>' + C.cats[k] + '</b>的有幾人？<div class="qimg">' + svg + '</div>', fields: [{ pre: '', unit: '人' }], ans: [a[k] + b[k]], ex: '先看色塊說明：藍色是甲班、黃色是乙班。' + a[k] + ' ＋ ' + b[k] + ' ＝ <b>' + (a[k] + b[k]) + ' 人</b>。', dg: function (v) { return v[0] === a[k] || v[0] === b[k] ? '兩班都要算：兩條加起來。' : ''; } }; }
      if (t === 1) { var d = a.map(function (x, i) { return Math.abs(x - b[i]); }), m = Math.max.apply(null, d); if (d.filter(function (x) { return x === m; }).length > 1 || !m) return GEN.twoSeries(); var kk = d.indexOf(m);
        return { kind: 'pick', q: '哪一種兩班<b>差最多</b>？<div class="qimg">' + svg + '</div>', opts: C.cats.slice(), a: kk, ex: C.cats[kk] + '：' + a[kk] + ' 和 ' + b[kk] + '，差 ' + m + ' 人，是差最多的。' }; }
      var sa = a.reduce(function (x, y) { return x + y; }), sb = b.reduce(function (x, y) { return x + y; }); if (sa === sb) return GEN.twoSeries();
      return { q: '把每一種加起來，甲班和乙班的人數<b>相差</b>幾人？<div class="qimg">' + svg + '</div>', fields: [{ pre: '相差', unit: '人' }], ans: [Math.abs(sa - sb)], ex: '甲班 ' + a.join(' ＋ ') + ' ＝ ' + sa + ' 人，乙班 ' + b.join(' ＋ ') + ' ＝ ' + sb + ' 人，' + (sa > sb ? '甲' : '乙') + '班多 <b>' + Math.abs(sa - sb) + ' 人</b>。' };
    },
    /* ===== 2026/12 講義式評量（第 8～10 單元）有、題庫原本沒有的題型：題目都是自己出的（數字、情境、人名都換過），不是評量原題 ===== */
    // --- 第 8 單元：價目表情境題、倍數、誰比誰多（要反推）、折價和特價、先扣掉再求單價、選算式再算、連續題 ---
    priceTable: function () {
      var T = price8();
      return { kind: 'pick', q: '看價目表回答：' + T.tab + T.q + '<br>把問題用<b>一個算式</b>記下來，下面哪一個是對的？', opts: [T.right].concat(T.wrong), a: 0,
        ex: '可以寫成 <b>' + T.right + '</b>' + (T.alt ? '（也可以寫成 ' + T.alt + '）' : '') + '，答案是 ' + T.ans + ' 元。' + T.note };
    },
    priceCalc: function () { var T = price8(); return word8(T, '看價目表回答：' + T.tab + T.q); },
    ordTimes: function () { return word8(story8b('times')); },
    ordReverse: function () { return word8(story8b('rev')); },
    ordSale: function () { return word8(story8b('sale')); },
    ordUnitPrice: function () { return word8(story8b('unit')); },
    ordChoose: function () {
      var r = Math.random(), T = r < .3 ? story8() : r < .5 ? price8() : story8b();
      var w = M8shuffle(T.wrong).filter(function (x) { return calc8(x) !== T.ans; })[0];
      if (!w) return GEN.ordChoose();
      var pos = ri(0, 1), two = pos ? [w, T.right] : [T.right, w];
      return { q: (T.tab ? '看價目表回答：' + T.tab : '') + T.q + '<br>① <b class="num">' + two[0] + '</b><br>② <b class="num">' + two[1] + '</b><br>哪一個算式是對的（填 1 或 2）？再算出答案。',
        fields: [{ pre: '對的是', unit: '', sm: true }, { pre: '答案', unit: T.unit, sm: true }], ans: [pos + 1, T.ans], ansText: '第 ' + (pos + 1) + ' 個算式，答案 ' + T.ans + ' ' + T.unit,
        ex: '第 ' + (pos + 1) + ' 個算式是對的：<b>' + T.right + '</b> ＝ ' + T.ans + '。' + (T.note || ''),
        dg: function (v) {
          if (v[0] !== pos + 1) return '再讀一次題目，想想哪一步要先算，那一步在算式裡是不是真的會先算。';
          if (v[1] === T.mid) return '算式選對了！不過這是第一步的答案，題目還要再算一步。';
          return '算式選對了！答案再算一次：' + T.right + '。';
        } };
    },
    ordChain: function () {
      var S = pick([['蘋果', '水梨', '顆'], ['饅頭', '肉包', '個'], ['綠茶', '奶茶', '杯'], ['鉛筆', '原子筆', '枝']]), u = S[2], a, n, m, p, g = 0;
      do { a = ri(10, 30); n = ri(3, 9); m = ri(2, n - 1); p = a * n / m; g++; } while ((p % 1 || p > 60) && g < 500);
      if (p % 1 || p > 60) { a = 12; n = 6; m = 4; p = 18; }
      var k = ri(2, 5), tot = a + p * k;
      return { q: S[0] + '一' + u + ' <b>' + a + ' 元</b>。買 <b>' + n + ' ' + u + '</b>' + S[0] + '的錢，剛好可以買 <b>' + m + ' ' + u + '</b>' + S[1] + '。<br>(1) 一' + u + S[1] + '幾元？<br>(2) 接 (1)，買 1 ' + u + S[0] + '和 <b>' + k + ' ' + u + '</b>' + S[1] + '，一共要多少元？',
        fields: [{ pre: '(1)', unit: '元', sm: true }, { pre: '(2)', unit: '元', sm: true }], ans: [p, tot],
        ex: '(1) 先算 ' + n + ' ' + u + S[0] + '的錢，再平分成 ' + m + ' ' + u + S[1] + '：' + a + ' × ' + n + ' ÷ ' + m + ' ＝ ' + (a * n) + ' ÷ ' + m + ' ＝ <b>' + p + '</b>（元）。<br>(2) 用 (1) 的答案：' + a + ' ＋ ' + p + ' × ' + k + ' ＝ ' + a + ' ＋ ' + (p * k) + ' ＝ <b>' + tot + '</b>（元）。',
        dg: function (v) {
          if (v[0] !== p) {
            if (v[0] === a * n) return '(1) ' + (a * n) + ' 元是 ' + n + ' ' + u + S[0] + '的錢，還要平分成 ' + m + ' ' + u + S[1] + '。';
            if (v[1] === a + v[0] * k) return '(2) 的算法是對的，可是 (1) 算錯了，(2) 就跟著錯。(1) 要先算 ' + a + ' × ' + n + '，再 ÷ ' + m + '。';
            return '(1) 先算 ' + n + ' ' + u + S[0] + '一共多少元（' + a + ' × ' + n + '），再 ÷ ' + m + '。';
          }
          if (v[1] === (a + p) * k) return '(1) 對了！(2) 只有' + S[1] + '買 ' + k + ' ' + u + '：先算 ' + p + ' × ' + k + '，再加 ' + a + '。';
          if (v[1] === p * k) return '(1) 對了！(2) 還要加上 1 ' + u + S[0] + '的 ' + a + ' 元。';
          return '(1) 對了！(2) 再算一次：' + a + ' ＋ ' + p + ' × ' + k + '。';
        } };
    },
    // --- 第 9 單元：讀法和寫法、幾個幾分之一、分類、排大小、量杯、帶分數加假分數、兩步驟應用題 ---
    fracRead: function () {
      var d = ri(3, 15), t = ri(0, 2), R = readNum, w, n, g = 0;
      do { w = ri(1, 9); n = ri(1, d - 1); g++; } while ((w === n || w === d) && g < 80);
      var rd = R(w) + '又' + R(d) + '分之' + R(n);
      if (t === 0) return { kind: 'pick', q: mx(w, n, d) + ' 要怎麼讀？', opts: [rd, R(w) + '又' + R(n) + '分之' + R(d), R(d) + '分之' + R(n) + '又' + R(w)], a: 0,
        ex: '帶分數先讀整數，再讀「又」；分數的部分<b>先讀分母、再讀分子</b>。所以讀作「' + rd + '」。' };
      if (t === 1) return { kind: 'pick', q: '「' + rd + '」寫成分數是哪一個？', opts: [mx(w, n, d), mx(w, d, n), mx(n, w, d)], a: 0,
        ex: '「又」前面的 ' + w + ' 是整數；「' + R(d) + '分之' + R(n) + '」先讀的是分母：分母是 ' + d + '、分子是 ' + n + '。寫成 ' + mx(w, n, d) + '。' };
      var imp = Math.random() < .55, N = imp ? ri(d + 1, 3 * d) : ri(2, d - 1), k1 = imp ? '假分數' : '真分數', k2 = imp ? '真分數' : '假分數';
      return { kind: 'pick', q: '「' + R(d) + '分之' + R(N) + '」是哪一個分數？它是哪一種分數？', opts: [fq(N, d) + '，' + k1, fq(d, N) + '，' + k2, fq(N, d) + '，' + k2, fq(d, N) + '，' + k1], a: 0,
        ex: '「' + R(d) + '分之' + R(N) + '」先讀的是<b>分母</b>：分母是 ' + d + '、分子是 ' + N + '，寫成 ' + fq(N, d) + '。分子比分母' + (imp ? '大' : '小') + '，是<b>' + k1 + '</b>。' };
    },
    fracUnits: function () {
      var d = ri(3, 12), r = Math.random(), w = ri(1, 6), n = ri(1, d - 1), N = w * d + n;
      if (r < .5) { var imp = r < .15; if (!imp && Math.random() < .2) N = (w + 1) * d;
        return fracQ('<b>' + N + ' 個</b> ' + fq(1, d) + ' 合起來是多少？（用' + (imp ? '假分數' : '帶分數或整數') + '回答）', N, d, '',
          N + ' 個 ' + fq(1, d) + ' 是 ' + fq(N, d) + (imp ? '：幾個 ' + fq(1, d) + '，分子就是幾。' : '。每 ' + d + ' 個 ' + fq(1, d) + ' 合成 1：' + N + ' ÷ ' + d + ' ＝ ' + Math.floor(N / d) + (N % d ? '…' + (N % d) : '') + '，所以是 ' + mx(Math.floor(N / d), N % d, d) + '。'),
          function (x, v) { if (!imp && v.length === 2 && v[1] === N) return '分子寫 ' + N + ' 的話是假分數 ' + fq(N, d) + '，前面不能再寫整數。每 ' + d + ' 個 ' + fq(1, d) + ' 合成 1，用除法找整數。'; return ''; }, imp); }
      if (r < .85) return { q: mx(w, n, d) + ' 是幾個 ' + fq(1, d) + '？', fields: [{ pre: '', unit: '個' }], ans: [N],
        ex: '1 是 ' + d + ' 個 ' + fq(1, d) + '，' + w + ' 就是 ' + d + ' × ' + w + ' ＝ ' + (d * w) + ' 個；再加上分子的 ' + n + ' 個：' + (d * w) + ' ＋ ' + n + ' ＝ <b>' + N + ' 個</b>（也就是 ' + fq(N, d) + '）。',
        dg: function (v) { v = v[0]; if (v === n) return '整數 ' + w + ' 也要換：1 是 ' + d + ' 個 ' + fq(1, d) + '。'; if (v === w + n) return '1 是 ' + d + ' 個 ' + fq(1, d) + '，整數 ' + w + ' 要先算 ' + d + ' × ' + w + '。'; if (v === d * w) return '整數換好了，別忘了再加上分子的 ' + n + ' 個。'; return ''; } };
      w = ri(2, 9);
      return { q: '<b>' + w + '</b> 是幾個 ' + fq(1, d) + '？', fields: [{ pre: '', unit: '個' }], ans: [w * d],
        ex: '1 是 ' + d + ' 個 ' + fq(1, d) + '（' + fq(d, d) + ' ＝ 1），' + w + ' 就是 ' + d + ' × ' + w + ' ＝ <b>' + (w * d) + ' 個</b>。',
        dg: function (v) { v = v[0]; if (v === w || v === d) return '1 是 ' + d + ' 個 ' + fq(1, d) + '，' + w + ' 個 1 要算 ' + d + ' × ' + w + '。'; if (v === w + d) return '要用乘的：' + d + ' × ' + w + '。'; return ''; } };
    },
    fracSort: function () {
      var d = ri(4, 12), kinds = M8shuffle([0, 1, 2, pick([0, 1]), pick([1, 2]), pick([0, 1, 2])]), one = Math.random() < .55, seen = {}, list = [], cnt = [0, 0, 0], names = [[], [], []];
      if (one) kinds[kinds.indexOf(1)] = 3; // 分子和分母一樣大，也是假分數
      kinds.forEach(function (kd) {
        var key, html, g = 0, a, b;
        do { g++;
          if (kd === 3) { key = 'e'; html = fq(d, d); }
          else if (kd === 0) { a = ri(1, d - 1); key = 'p' + a; html = fq(a, d); }
          else if (kd === 2) { a = ri(1, 5); b = ri(1, d - 1); key = 'm' + a + '_' + b; html = mx(a, b, d); }
          else { a = ri(d + 1, 4 * d); key = 'i' + a; html = fq(a, d); }
        } while (seen[key] && g < 80);
        seen[key] = 1; list.push(html); var c = kd === 3 ? 1 : kd; cnt[c]++; names[c].push(html);
      });
      return { q: '下面有 6 個分數。<b>真</b>分數、<b>假</b>分數、<b>帶</b>分數各有幾個？<div class="q2">' + list.join('　') + '</div>',
        fields: [{ pre: '真', unit: '', sm: true }, { pre: '假', unit: '', sm: true }, { pre: '帶', unit: '', sm: true }], ans: cnt, ansText: '真分數 ' + cnt[0] + ' 個，假分數 ' + cnt[1] + ' 個，帶分數 ' + cnt[2] + ' 個',
        ex: '真分數（分子比分母小）有 ' + cnt[0] + ' 個：' + names[0].join('、') + '。<br>假分數（分子比分母大，或和分母一樣大）有 ' + cnt[1] + ' 個：' + names[1].join('、') + '。<br>帶分數（整數和真分數合在一起）有 ' + cnt[2] + ' 個：' + names[2].join('、') + '。',
        dg: function (v) {
          if (v[0] + v[1] + v[2] !== 6) return '一共有 6 個分數，每一個都要分到其中一種，三格加起來要是 6。';
          if (one && v[0] === cnt[0] + 1 && v[1] === cnt[1] - 1) return fq(d, d) + ' 的分子和分母一樣大，剛好等於 1，它是<b>假分數</b>，不是真分數。';
          if (v[0] === cnt[0]) return '帶分數前面有整數；假分數沒有整數，只是分子比分母大（或一樣大）。';
          return '真分數的分子比分母小。一個一個看分子和分母誰比較大。';
        } };
    },
    fracRank: function () {
      var d = ri(4, 12), w = ri(1, 3), asc = Math.random() < .6, sign = asc ? ' ＜ ' : ' ＞ ', H = function (x) { return x.h; }, items, right, w1, w2, ok, g = 0;
      do { g++;
        var W = w + ri(0, 1), n = ri(1, d - 1), vB = ri(Math.max(d + 1, (w - 1) * d + 1), (w + 2) * d), vC = ri(Math.max(2, (w - 1) * d + 1), (w + 2) * d), W2 = w + ri(0, 2), W3 = w + ri(0, 1), n3 = ri(1, d - 1);
        items = [{ v: W * d + n, h: mx(W, n, d), key: n }, { v: vB, h: fq(vB, d), key: vB }, { v: vC, h: vC + ' 個 ' + fq(1, d), key: vC }, Math.random() < .5 ? { v: W2 * d, h: String(W2), key: W2 } : { v: W3 * d + n3, h: mx(W3, n3, d), key: n3 }];
        var sorted = items.slice().sort(function (p, q) { return asc ? p.v - q.v : q.v - p.v; });
        right = sorted.map(H).join(sign); w1 = sorted.slice().reverse().map(H).join(sign);
        w2 = items.slice().sort(function (p, q) { return (asc ? p.key - q.key : q.key - p.key) || p.v - q.v; }).map(H).join(sign); // 只看分子（或個數）來比
        if (w2 === right || w2 === w1) { var sw = sorted.slice(), z = ri(0, 2), tmp = sw[z]; sw[z] = sw[z + 1]; sw[z + 1] = tmp; w2 = sw.map(H).join(sign); }
        ok = new Set(items.map(function (x) { return x.v; })).size === 4 && new Set([right, w1, w2]).size === 3;
      } while (!ok && g < 300);
      if (!ok) return GEN.fracRank();
      return { kind: 'pick', q: '把下面 4 個數<b>' + (asc ? '由小到大' : '由大到小') + '</b>排，哪一個是對的？<div class="q2">' + M8shuffle(items).map(H).join('　') + '</div>', opts: [right, w1, w2], a: 0,
        ex: '都換成假分數（幾個 ' + fq(1, d) + '）再比：' + items.map(function (x) { return x.h === fq(x.v, d) ? x.h : x.h + ' ＝ ' + fq(x.v, d); }).join('、') + '。分母一樣，分子大的就比較大。題目要' + (asc ? '由小到大' : '由大到小') + '排：<b>' + right + '</b>。' };
    },
    fracCup: function () {
      var d = pick([4, 5, 6, 8, 10]), k = ri(1, 3), r = ri(1, d - 1), tot = k * d + r, imp = Math.random() < .5;
      if (Math.random() < .45) return fracQ('每個量杯都平分成 <b>' + d + ' 格</b>，裝滿是 1 杯。下面一共有幾杯水？用<b>' + (imp ? '假分數' : '帶分數') + '</b>表示。<div class="qimg">' + cupSVG(k, r, d, k + 1) + '</div>', tot, d, '杯',
        '裝滿的有 ' + k + ' 杯，最後一杯裝了 ' + r + ' 格（每格是 ' + fq(1, d) + ' 杯）：帶分數是 ' + mx(k, r, d) + ' 杯；一共 ' + d + ' × ' + k + ' ＋ ' + r + ' ＝ ' + tot + ' 格，假分數是 ' + fq(tot, d) + ' 杯。',
        function (x, v) { if (v.length === 2 && v[1] === tot) return '裝滿的已經寫成整數了，分子只數最後一杯裝了幾格。'; if (imp && x === r) return '裝滿的也要算進去：1 杯有 ' + d + ' 格，' + k + ' 杯是 ' + (k * d) + ' 格。'; if (x === k * d + (d - r)) return '數的是有水的格子，不是空的格子。'; return ''; }, imp);
      return { q: '要量出 ' + (imp ? fq(tot, d) : mx(k, r, d)) + ' 杯水。每個量杯都平分成 <b>' + d + ' 格</b>（裝滿是 1 杯），要先裝滿幾杯，最後一杯再裝幾格？<div class="qimg">' + cupSVG(0, 0, d, 4) + '</div>',
        fields: [{ pre: '裝滿', unit: '杯', sm: true }, { pre: '再裝', unit: '格', sm: true }], ans: [k, r],
        ex: (imp ? '先換成帶分數：' + tot + ' ÷ ' + d + ' ＝ ' + k + '…' + r + '，' + fq(tot, d) + ' ＝ ' + mx(k, r, d) + '。' : '') + '整數 ' + k + ' 就是裝滿 <b>' + k + ' 杯</b>；' + fq(r, d) + ' 杯是把 1 杯平分成 ' + d + ' 格裡的 <b>' + r + ' 格</b>。',
        dg: function (v) {
          if (v[0] * d + v[1] === tot) return '水量對了，可是滿 ' + d + ' 格就是 1 杯，要算在「裝滿」的杯數裡。';
          if (v[0] === r && v[1] === k) return '兩格填反了：整數是裝滿的杯數，分子是最後一杯的格數。';
          if (imp && v[1] === tot) return fq(tot, d) + ' 是 ' + tot + ' 格，每 ' + d + ' 格裝滿 1 杯：用 ' + tot + ' ÷ ' + d + ' 找出裝滿幾杯。';
          if (imp) return '先把 ' + fq(tot, d) + ' 換成帶分數：' + tot + ' ÷ ' + d + ' 的商是整數，餘數是分子。';
          return '';
        } };
    },
    fracAddImp: function () {
      var d = ri(3, 12), w1 = ri(1, 6), n1 = ri(1, d - 1), A = w1 * d + n1, B; do { B = ri(d + 1, 3 * d); } while (B % d === 0);
      var tot = A + B, sa = mx(w1, n1, d), sb = fq(B, d), bm = mx(Math.floor(B / d), B % d, d), flip = Math.random() < .5;
      return fracQ((flip ? sb + ' ＋ ' + sa : sa + ' ＋ ' + sb) + ' ＝ ？（用帶分數或整數回答）', tot, d, '',
        '先換成同一種：' + sb + ' ＝ ' + bm + '，再整數加整數、分數加分數（滿 ' + d + ' 份要換成 1）；也可以都換成假分數：' + fq(A, d) + ' ＋ ' + fq(B, d) + ' ＝ ' + fq(tot, d) + '。答案是 ' + mx(Math.floor(tot / d), tot % d, d) + '。',
        function (x, v) { if (x === tot - d) return '分數部分滿 ' + d + ' 份時，要換成 1，整數要多 1。'; if (v.length === 2 && v[0] === w1 && v[1] >= d) return '假分數 ' + sb + ' 裡面還藏著整數（' + sb + ' ＝ ' + bm + '），要換出來加到整數。'; return ''; });
    },
    fracWord2: function () {
      var t = ri(0, 5), d = ri(3, 10), M = function (v) { return mx(Math.floor(v / d), v % d, d); }, R = function (lo, hi) { var v, g = 0; do { v = ri(lo, hi); } while (v % d === 0 && g++ < 60); return v; }, nm = M8shuffle(KID8), A, K, n, tot, q, unit, ex, dg; // R：不要剛好是整數
      if (t === 0) { unit = '公里'; A = R(d + 2, 4 * d); K = R(1, Math.min(A - 1, d + 2)); tot = 2 * A - K;
        q = nm[0] + '昨天跑了 ' + M(A) + ' 公里，昨天比今天<b>多跑</b> ' + M(K) + ' 公里。兩天一共跑了幾公里？';
        ex = '昨天比今天多，所以今天比較少：' + M(A) + ' － ' + M(K) + ' ＝ ' + M(A - K) + '（公里）。兩天一共：' + M(A) + ' ＋ ' + M(A - K) + ' ＝ <b>' + M(tot) + ' 公里</b>。';
        dg = function (x) { if (x === A - K) return '這只是今天跑的，題目問的是兩天一共。'; if (x === 2 * A + K || x === A + K) return '「昨天比今天多」，所以今天比較<b>少</b>：今天是 ' + M(A) + ' － ' + M(K) + '。'; return ''; }; }
      else if (t === 1) { unit = '公升'; A = R(d + 1, 2 * d + 2); K = ri(1, d - 1); tot = 2 * A + K;
        q = nm[0] + '今天喝了 ' + M(A) + ' 公升的水，' + nm[1] + '比' + nm[0] + '<b>多喝</b> ' + M(K) + ' 公升。兩人一共喝了幾公升？';
        ex = '先算' + nm[1] + '：' + M(A) + ' ＋ ' + M(K) + ' ＝ ' + M(A + K) + '（公升）。兩人一共：' + M(A) + ' ＋ ' + M(A + K) + ' ＝ <b>' + M(tot) + ' 公升</b>。';
        dg = function (x) { if (x === A + K) return '這只是' + nm[1] + '喝的，題目問的是兩人一共。'; if (x === 2 * A - K) return nm[1] + '比' + nm[0] + '「多」，要用加的。'; return ''; }; }
      else if (t === 2) { unit = '公尺'; K = ri(2, d - 1); n = ri(2, 5); var L = Math.max(3, Math.floor(K * n / d) + ri(1, 4)); tot = L * d - K * n;
        q = '一條緞帶長 <b>' + L + ' 公尺</b>。做一個蝴蝶結要用 ' + fq(K, d) + ' 公尺，做了 <b>' + n + ' 個</b>以後，緞帶還剩幾公尺？';
        ex = '先算用掉的：' + fq(K, d) + ' × ' + n + ' ＝ ' + fq(K * n, d) + ' ＝ ' + M(K * n) + '（公尺）。再算剩下的：' + L + ' － ' + M(K * n) + ' ＝ <b>' + M(tot) + ' 公尺</b>。';
        dg = function (x) { if (x === K * n) return '這是用掉的，題目問的是「還剩」多少。'; if (x === L * d - K) return '做了 ' + n + ' 個，要先算 ' + n + ' 個一共用掉多少。'; return ''; }; }
      else if (t === 3) { unit = '公升'; A = ri(d + 1, 2 * d - 1); n = ri(2, 5); K = R(2, 2 * d - 1); tot = A * n - K;
        q = '一瓶果汁有 ' + M(A) + ' 公升。買了 <b>' + n + ' 瓶</b>，喝掉 ' + M(K) + ' 公升以後，還剩幾公升？';
        ex = '先算一共有多少：' + M(A) + ' × ' + n + ' ＝ ' + fq(A * n, d) + ' ＝ ' + M(A * n) + '（公升）。再減掉喝掉的：' + M(A * n) + ' － ' + M(K) + ' ＝ <b>' + M(tot) + ' 公升</b>。';
        dg = function (x) { if (x === A * n) return '這是 ' + n + ' 瓶一共有的，還要減掉喝掉的。'; if (x === A - K) return '買了 ' + n + ' 瓶，要先算 ' + n + ' 瓶一共有多少。'; return ''; }; }
      else if (t === 4) { unit = '公里'; A = R(2, 2 * d - 1); K = ri(1, d - 1); tot = (A + K) * 7;
        q = nm[0] + '每天早上跑 ' + M(A) + ' 公里，傍晚再跑 ' + M(K) + ' 公里。每天都這樣跑，<b>一星期</b>一共跑幾公里？';
        ex = '一天跑 ' + M(A) + ' ＋ ' + M(K) + ' ＝ ' + M(A + K) + '（公里）。一星期有 <b>7 天</b>：' + M(A + K) + ' × 7 ＝ ' + fq(tot, d) + ' ＝ <b>' + M(tot) + ' 公里</b>。';
        dg = function (x) { if (x === A + K) return '這是一天跑的。題目問一星期，一星期有 7 天。'; if (x === (A + K) * 5 || x === (A + K) * 6) return '一星期有 7 天，每天都跑。'; if (x === A * 7 + K || x === A + K * 7) return '早上和傍晚都是每天跑：先算一天一共跑多少，再 × 7。'; return ''; }; }
      else { unit = '公尺'; A = R(2 * d + 1, 5 * d); K = R(d + 1, A - 1); tot = (A + K) * 2;
        q = '長方形菜園的長是 ' + M(A) + ' 公尺，寬是 ' + M(K) + ' 公尺。沿著菜園的邊走一圈，是幾公尺？';
        ex = '走一圈是周長，長方形有 2 個長、2 個寬：長 ＋ 寬 ＝ ' + M(A) + ' ＋ ' + M(K) + ' ＝ ' + M(A + K) + '（公尺），再 × 2 ＝ <b>' + M(tot) + ' 公尺</b>。';
        dg = function (x) { if (x === A + K) return '這只有 1 個長和 1 個寬，走一圈有 2 個長、2 個寬。'; if (x === A * 2 + K || x === A + K * 2) return '長和寬都各有 2 個。'; return ''; }; }
      return fracQ(q, tot, d, unit, ex, dg);
    },
    // --- 第 10 單元：兩條折線、看圖判斷說法（有的圖上看不出來）、上升下降最多的一段、持續上升和沒有變化、省略符號、長條圖少寫了什麼 ---
    twoLineRead: function () {
      var kind = ri(0, 1), D = twoLine10(kind), n = D.cats.length, t = ri(0, 2), k = ri(0, n - 1), s = ri(0, 1), img = '<div class="qimg">' + D.svg + '</div>';
      var key = '先看圖例：紅色圓點的線是' + D.nm[0] + '，綠色三角形的線是' + D.nm[1] + '。', bn = D.base ? '縱軸有 ≈，要從標好的刻度 ' + D.base + ' 開始讀。' : '';
      if (t === 0) { var val = (s ? D.b : D.a)[k], oth = (s ? D.a : D.b)[k];
        return { q: '看折線圖，<b>' + D.lab(k) + '</b>' + (kind ? '，<b>' + D.nm[s] + '</b>的氣溫' : '的<b>' + D.nm[s] + '</b>') + '是幾度？' + img, fields: [{ pre: '', unit: '°C' }], ans: [val],
          ex: key + '在橫軸找到' + spc(D.lab(k)) + '，往上對到' + (s ? '綠色三角形' : '紅色圓點') + '，再往左看縱軸：<b>' + val + '°C</b>。' + bn,
          dg: function (v) { v = v[0]; if (v === oth && oth !== val) return key + '題目問的是' + D.nm[s] + '。'; if (D.base && v === val - D.base) return '≈ 表示中間省略了，要從標好的刻度 ' + D.base + ' 開始讀，不能從 0 開始數格子。'; if ((s ? D.b : D.a).indexOf(v) >= 0) return '先在橫軸找到' + spc(D.lab(k)) + '，再往上直直對到點。'; return ''; } }; }
      if (t === 1) { for (var g = 0; g < 30 && D.a[k] === D.b[k]; g++) k = ri(0, n - 1); if (D.a[k] === D.b[k]) return GEN.twoLineRead();
        var hi = Math.max(D.a[k], D.b[k]), lo = Math.min(D.a[k], D.b[k]);
        return { q: '看折線圖，<b>' + D.lab(k) + '</b>' + (kind ? '甲地和乙地的氣溫' : '的最高氣溫和最低氣溫') + '<b>相差</b>幾度？' + img, fields: [{ pre: '相差', unit: '°C' }], ans: [hi - lo],
          ex: key + D.lab(k) + '：' + D.nm[0] + ' ' + D.a[k] + '°C，' + D.nm[1] + ' ' + D.b[k] + '°C。相差用大的減小的：' + hi + ' － ' + lo + ' ＝ <b>' + (hi - lo) + '°C</b>。',
          dg: function (v) { v = v[0]; if (v === hi + lo) return '「相差」要用大的減小的。'; if (v === hi || v === lo) return '這是其中一條線的讀數，還要和另一條線比：' + hi + ' － ' + lo + '。'; return ''; } }; }
      var top = Math.max.apply(null, D.a), bot = Math.min.apply(null, D.b);
      return { q: '看折線圖，' + (kind ? '這 6 個月裡，' : '這一星期裡，') + '<b>' + D.nm[0] + '</b>最高是幾度？<b>' + D.nm[1] + '</b>最低是幾度？' + img, fields: [{ pre: kind ? '甲地' : '最高', unit: '°C', sm: true }, { pre: kind ? '乙地' : '最低', unit: '°C', sm: true }], ans: [top, bot], ansText: D.nm[0] + '最高 ' + top + '°C，' + D.nm[1] + '最低 ' + bot + '°C',
        ex: key + '紅色的線最高的點是 <b>' + top + '°C</b>（' + D.lab(D.a.indexOf(top)) + '）；綠色的線最低的點是 <b>' + bot + '°C</b>（' + D.lab(D.b.indexOf(bot)) + '）。' + bn,
        dg: function (v) { if (v[0] === Math.max.apply(null, D.b) || v[1] === Math.min.apply(null, D.a)) return key + '兩條線不要看錯。'; if (D.base && (v[0] === top - D.base || v[1] === bot - D.base)) return '≈ 表示中間省略了，要從標好的刻度 ' + D.base + ' 開始讀。'; return ''; } };
    },
    twoLineCmp: function () {
      for (var g = 0; g < 80; g++) {
        var kind = ri(0, 1), D = twoLine10(kind), n = D.cats.length, t = ri(0, 2), img = '<div class="qimg">' + D.svg + '</div>', i, j, s = ri(0, 1), arr = s ? D.b : D.a, idx;
        var others = function (kk, m) { var r = []; for (var q = 0; q < n; q++) if (q !== kk) r.push(q); return M8shuffle(r).slice(0, m).concat([kk]).sort(function (x, y) { return x - y; }); };
        if (t === 0) { // 兩條線相差最多
          var dif = D.a.map(function (x, q) { return Math.abs(x - D.b[q]); }), m = Math.max.apply(null, dif); if (dif.filter(function (x) { return x === m; }).length !== 1) continue;
          var kk = dif.indexOf(m); idx = others(kk, 3);
          return { kind: 'pick', q: (kind ? '哪一個月，甲地和乙地的氣溫' : '哪一天的最高氣溫和最低氣溫') + '<b>相差最多</b>？' + img, opts: idx.map(D.lab), a: idx.indexOf(kk),
            ex: '兩個點上下離得最遠的是' + (kind ? ' ' : '') + '<b>' + D.lab(kk) + '</b>：' + Math.max(D.a[kk], D.b[kk]) + ' － ' + Math.min(D.a[kk], D.b[kk]) + ' ＝ ' + m + '（度）。' + idx.filter(function (q) { return q !== kk; }).map(function (q) { return D.lab(q) + '相差 ' + dif[q] + ' 度'; }).join('，') + '。' }; }
        if (t === 1) { // 哪兩天（哪兩個月）一樣
          var same = [], un = [], oth = s ? D.a : D.b; for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) (arr[i] === arr[j] ? same : un).push([i, j]);
          if (same.length !== 1) continue;
          var trap = un.filter(function (p) { return oth[p[0]] === oth[p[1]]; }), rest = un.filter(function (p) { return oth[p[0]] !== oth[p[1]]; });
          var ws = M8shuffle(trap).slice(0, 1).concat(M8shuffle(rest)).slice(0, 2), P = function (p) { return D.lab(p[0]) + '和' + spc(D.lab(p[1])); };
          return { kind: 'pick', q: (kind ? '哪兩個月，<b>' + D.nm[s] + '</b>的氣溫一樣？' : '哪兩天的<b>' + D.nm[s] + '</b>一樣？') + img, opts: [P(same[0])].concat(ws.map(P)), a: 0,
            ex: '看' + (s ? '綠色三角形' : '紅色圓點') + '的線（' + D.nm[s] + '）：' + P(same[0]) + '的點一樣高，都是 ' + arr[same[0][0]] + '°C。要先看圖例，兩條線不要看錯。' }; }
        if (kind === 1) { // 哪幾個月甲地比乙地高
          if (D.a.some(function (x, q) { return x === D.b[q]; })) continue;
          var up = [], dn = []; for (i = 0; i < n; i++) (D.a[i] > D.b[i] ? up : dn).push(i);
          if (!up.length || !dn.length) continue;
          var S3 = function (a3) { return a3.map(function (q) { return D.cats[q]; }).join('、') + ' 月'; }, alt = up.length > 1 ? up.slice(0, -1) : up.concat([dn[0]]).sort(function (x, y) { return x - y; });
          return { kind: 'pick', q: '哪幾個月，<b>甲地</b>的氣溫比<b>乙地</b>高？' + img, opts: [S3(up), S3(dn), S3(alt)], a: 0,
            ex: '甲地是紅色圓點的線。紅點在綠色三角形<b>上面</b>的月分，就是甲地比較高：<b>' + S3(up) + '</b>。' + S3(dn) + '是乙地比較高。' }; }
        var tg = s ? Math.min.apply(null, arr) : Math.max.apply(null, arr); if (arr.filter(function (x) { return x === tg; }).length !== 1) continue;
        var kt = arr.indexOf(tg); idx = others(kt, 3);
        return { kind: 'pick', q: '哪一天的<b>' + D.nm[s] + '</b>' + (s ? '最低' : '最高') + '？' + img, opts: idx.map(D.lab), a: idx.indexOf(kt),
          ex: '看' + (s ? '綠色三角形' : '紅色圓點') + '的線（' + D.nm[s] + '），找' + (s ? '最低' : '最高') + '的點：<b>' + D.lab(kt) + '</b>，' + tg + '°C。' };
      }
      return GEN.twoLineCmp();
    },
    chartTF: function () {
      var kind = ri(0, 1), want = pick([0, 0, 1, 1, 2]), D = kind ? libLine10() : twoLine10(0), n = D.cats.length, S = null, g = 0, L = kind ? function (q) { return D.cats[q] + ' 月'; } : D.lab;
      while (!S && g++ < 100) {
        var ty = ri(0, 3), s = kind ? 0 : ri(0, 1), arr = kind ? D.vals : (s ? D.b : D.a), nm = kind ? '借書人數' : D.nm[s], u = kind ? ' 人' : ' 度', st = kind ? 5 : 1, i = ri(0, n - 1), j = ri(0, n - 1), x;
        if (want === 2) {
          if (i === j) continue;
          x = kind ? pick([[L(i) + '借出去的書一共有 ' + (arr[i] * 2) + ' 本', '圖上畫的是借書的「人數」，沒有畫借了幾本書'], [L(i) + '借書的人，女生比男生多', '圖上只有全部的借書人數，沒有分男生和女生'], ['明年 1 月的借書人數會比 12 月多', '圖上只畫到 12 月，以後的事圖上沒有']])
            : pick([[L(i) + '下了一整天的雨', '圖上只有最高氣溫和最低氣溫，沒有畫有沒有下雨'], [L(i) + '的最高氣溫出現在下午 2 時', '圖上只有每一天的最高氣溫是幾度，沒有畫是幾時'], ['下星期一的最高氣溫是 ' + D.a[0] + ' 度', '圖上只畫這一星期，下星期的氣溫圖上沒有'], [L(i) + '的風比' + L(j) + '大', '圖上只有氣溫，沒有畫風的大小']]);
          S = { s: x[0], why: x[1] };
        } else if (ty === 0) { x = want === 0 ? arr[i] : arr[i] + st * pick([-2, -1, 1, 2]); S = { s: L(i) + '的' + nm + '是 ' + x + u, why: L(i) + '的' + nm + '是 ' + arr[i] + u };
        } else if (ty === 1) { if (i === j || arr[i] === arr[j]) continue; if ((arr[i] > arr[j]) !== (want === 0)) { x = i; i = j; j = x; }
          S = { s: L(i) + '的' + nm + '比' + spc(L(j)) + (kind ? '多' : '高'), why: L(i) + '是 ' + arr[i] + u + '，' + L(j) + '是 ' + arr[j] + u };
        } else if (ty === 2) { if (!kind && s) continue; var top = Math.max.apply(null, arr); if (arr.filter(function (v) { return v === top; }).length !== 1) continue; var kt = arr.indexOf(top); if (want === 0) i = kt; else if (i === kt) continue;
          S = { s: nm + '最' + (kind ? '多' : '高') + '的是' + spc(L(i)), why: nm + '最' + (kind ? '多' : '高') + '的是' + spc(L(kt)) + '（' + top + u + '）' };
        } else { if (i === n - 1 || arr[i] === arr[i + 1]) continue; var down = arr[i] > arr[i + 1], dv = Math.abs(arr[i] - arr[i + 1]), W = kind ? ['增加', '減少'] : ['上升', '下降'], sayDown = down, sayN = dv;
          if (want === 1) { if (Math.random() < .5) sayDown = !down; else { sayN = dv + st * pick([-1, 1, 2]); if (sayN <= 0) sayN = dv + st; } }
          S = { s: '從' + spc(L(i)) + '到' + spc(L(i + 1)) + '，' + nm + W[sayDown ? 1 : 0] + '了 ' + sayN + u, why: L(i) + '是 ' + arr[i] + u + '，' + L(i + 1) + '是 ' + arr[i + 1] + u + '，' + W[down ? 1 : 0] + '了 ' + dv + u }; }
      }
      if (!S) return GEN.chartTF();
      return { kind: 'pick', q: '看圖判斷下面這句話：<br><b>「' + S.s + '。」</b><div class="qimg">' + D.svg + '</div>', opts: ['對', '不對', '圖上看不出來'], a: want,
        ex: S.why + '，' + ['所以這句話是<b>對</b>的。', '所以這句話<b>不對</b>。', '所以<b>圖上看不出來</b>。不是圖上畫的事，就不能說它對或不對。'][want] };
    },
    lineDrop: function () {
      var kind = ri(0, 1), up = Math.random() < .4, n = 6, cats = [], vals, diffs, best, lo, hi, i, g = 0, m0 = ri(1, 7), U = kind ? '月' : '時', sc = kind ? 10 : 1, bad;
      for (i = 0; i < n; i++) cats.push(String(kind ? m0 + i : 6 + i * 2));
      do { g++; vals = [kind ? ri(32, 52) * 10 : ri(15, 24)];
        for (i = 1; i < n; i++) vals.push(vals[i - 1] + sc * pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]));
        diffs = vals.slice(1).map(function (x, q) { return x - vals[q]; }); best = up ? Math.max.apply(null, diffs) : Math.min.apply(null, diffs);
        lo = Math.min.apply(null, vals); hi = Math.max.apply(null, vals);
        bad = (kind ? lo < 210 || hi - lo > 200 : lo < 8 || hi > 33) || (up ? best <= 0 : best >= 0) || diffs.filter(function (x) { return x === best; }).length !== 1;
      } while (bad && g < 500);
      if (bad) return GEN.lineDrop();
      var base = kind ? Math.floor((lo - 10) / 50) * 50 : 0, k = diffs.indexOf(best), amt = Math.abs(best), W = kind ? ['增加', '減少'] : ['上升', '下降'], word = W[up ? 0 : 1], what = kind ? '借書人數' : '氣溫', uu = kind ? '人' : '°C';
      var svg = lineSVG(kind ? { cats: cats, vals: vals, step: 10, per: 5, grids: Math.ceil((hi - base) / 50) * 5, base: base, yName: '人數(人)', xName: '月分(月)', title: '某國小圖書館每月借書人數折線圖' }
        : { cats: cats, vals: vals, step: 1, per: 5, grids: Math.ceil(hi / 5) * 5 + 5, yName: '氣溫(°C)', xName: '時刻(時)', title: '某日氣溫紀錄折線圖' });
      var opp = up ? Math.min.apply(null, diffs) : Math.max.apply(null, diffs), oi = (up ? opp < 0 : opp > 0) ? diffs.indexOf(opp) : -1;
      return { q: '看折線圖，' + what + '<b>' + word + '最多</b>的是哪兩個' + (kind ? '月' : '時刻') + '之間？' + word + '了多少？<div class="qimg">' + svg + '</div>',
        fields: [{ pre: '從', unit: U, sm: true }, { pre: '到', unit: U, sm: true }, { pre: '這一段' + word + '了', unit: uu, sm: true }], ans: [+cats[k], +cats[k + 1], amt],
        ansText: '從 ' + cats[k] + ' ' + U + '到 ' + cats[k + 1] + ' ' + U + '，' + word + ' ' + amt + (kind ? ' 人' : '°C'),
        ex: '一段一段看：' + diffs.map(function (x, q) { return cats[q] + '→' + cats[q + 1] + ' ' + U + (x > 0 ? W[0] : W[1]) + ' ' + Math.abs(x); }).join('、') + '。' + word + '最多的是 <b>' + cats[k] + ' ' + U + '到 ' + cats[k + 1] + ' ' + U + '</b>：' + Math.max(vals[k], vals[k + 1]) + ' － ' + Math.min(vals[k], vals[k + 1]) + ' ＝ <b>' + amt + (kind ? ' 人' : '°C') + '</b>。' + (base ? '縱軸有 ≈，每一小格是 10 人，要從標好的刻度開始讀。' : ''),
        dg: function (v) {
          var q = cats.indexOf(String(v[0]));
          if (q === k && v[1] === +cats[k + 1]) return kind && v[2] * 10 === amt ? '這一段找對了！縱軸每一小格是 10 人，不是 1 人。' : '這一段找對了！' + word + '多少再算一次：' + Math.max(vals[k], vals[k + 1]) + ' － ' + Math.min(vals[k], vals[k + 1]) + '。';
          if (q < 0 || v[1] !== +cats[q + 1]) return '要找<b>相鄰</b>的兩個' + (kind ? '月' : '時刻') + '（中間只有一段線）。';
          if (q === oi) return '題目問的是「' + word + '」最多：' + word + '是線往' + (up ? '上' : '下') + '走的那幾段。';
          return word + '最多，是看哪一段線往' + (up ? '上' : '下') + '走得最多（最陡），不是看最高或最低的點。';
        } };
    },
    lineSpan: function () {
      var t = ri(0, 1), n = 7, cats = [], vals, i, g = 0, lo, hi, s, p; for (i = 0; i < n; i++) cats.push(String(6 + i * 2));
      var draw = function () { return '<div class="qimg">' + lineSVG({ cats: cats, vals: vals, step: 1, per: 5, grids: Math.ceil(hi / 5) * 5 + 5, yName: '氣溫(°C)', xName: '時刻(時)', title: '某日氣溫紀錄折線圖' }) + '</div>'; };
      if (t === 0) { // 哪一段沒有變化（可能連著兩段）
        s = ri(0, n - 2); var len = Math.random() < .3 && s + 2 <= n - 1 ? 2 : 1;
        do { g++; vals = [ri(14, 22)]; for (i = 1; i < n; i++) vals.push(i > s && i <= s + len ? vals[i - 1] : vals[i - 1] + pick([-4, -3, -2, 2, 3, 4])); lo = Math.min.apply(null, vals); hi = Math.max.apply(null, vals); } while ((lo < 8 || hi > 33) && g < 300);
        if (lo < 8 || hi > 33) return GEN.lineSpan();
        return { q: '看折線圖，氣溫<b>沒有變化</b>的是從幾時到幾時？' + draw(), fields: [{ pre: '從', unit: '時', sm: true }, { pre: '到', unit: '時', sm: true }], ans: [+cats[s], +cats[s + len]],
          ansText: '從 ' + cats[s] + ' 時到 ' + cats[s + len] + ' 時',
          ex: '沒有變化的地方，線是<b>平的</b>：' + cats[s] + ' 時到 ' + cats[s + len] + ' 時都是 ' + vals[s] + '°C。',
          dg: function (v) {
            var a = cats.indexOf(String(v[0])), b = cats.indexOf(String(v[1]));
            if (len === 2 && a >= s && b <= s + len && b === a + 1) return '這一段是平的，可是' + (a === s ? '後面' : '前面') + '還有一段也是平的，要連起來一起看。';
            if (a >= 0 && b > a && vals[a] === vals[b]) return '這兩個時刻的氣溫一樣，可是中間有變化。沒有變化是指線一直是平的。';
            if (a >= 0 && b === a + 1) return cats[a] + ' 時是 ' + vals[a] + '°C，' + cats[b] + ' 時是 ' + vals[b] + '°C，氣溫有變。找線是平的那一段。';
            return '找線是平的那一段，看它從幾時開始、到幾時結束。';
          } }; }
      var up = Math.random() < .6, sg = up ? 1 : -1; // 持續上升（下降）到幾時
      do { g++; s = ri(0, 2); p = ri(s + 2, Math.min(n - 2, s + 4)); vals = []; vals[s] = up ? ri(10, 16) : ri(24, 30);
        for (i = s + 1; i <= p; i++) vals[i] = vals[i - 1] + sg * ri(1, 4);
        vals[p + 1] = vals[p] - sg * ri(0, 3); for (i = p + 2; i < n; i++) vals[i] = vals[i - 1] + pick([-3, -2, -1, 0, 1, 2]);
        for (i = s - 1; i >= 0; i--) vals[i] = vals[i + 1] + sg * ri(i === s - 1 ? 1 : 0, 3);
        lo = Math.min.apply(null, vals); hi = Math.max.apply(null, vals);
      } while ((lo < 6 || hi > 33) && g < 300);
      if (lo < 6 || hi > 33) return GEN.lineSpan();
      var wd = up ? '上升' : '下降';
      return { q: '看折線圖，從 <b>' + cats[s] + ' 時</b>開始，氣溫<b>持續' + wd + '</b>到幾時？' + draw(), fields: [{ pre: '到', unit: '時' }], ans: [+cats[p]],
        ex: '從 ' + cats[s] + ' 時開始，線一直往' + (up ? '上' : '下') + '走到 <b>' + cats[p] + ' 時</b>（' + vals[p] + '°C）。' + cats[p] + ' 時到 ' + cats[p + 1] + ' 時' + (vals[p + 1] === vals[p] ? '線變成平的（沒有變化）' : '線變成往' + (up ? '下' : '上') + '走') + '，就不是持續' + wd + '了。',
        dg: function (v) {
          var a = cats.indexOf(String(v[0]));
          if (a > s && a < p) return cats[a] + ' 時以後，線還在繼續往' + (up ? '上' : '下') + '走，再往後看。';
          if (a > p) return cats[p] + ' 時以後，線就不是往' + (up ? '上' : '下') + '走了。「持續」是指中間沒有停、也沒有反過來。';
          return '';
        } };
    },
    waveMark: function () {
      var D = libLine10(), t = ri(0, 2), k = ri(0, 5), b = D.base, img = '<div class="qimg">' + D.svg + '</div>';
      if (t === 0) return { kind: 'pick', q: '這張折線圖的縱軸，在 0 和 ' + b + ' 中間有一個 <b>≈</b> 記號。它表示什麼？' + img, opts: ['0 到 ' + b + ' 之間的刻度省略，沒有畫出來', '0 到 ' + b + ' 之間的資料不見了', '有幾個月的借書人數是 0 人'], a: 0,
        ex: '≈ 是<b>省略符號</b>：每個月的借書人數都比 ' + b + ' 人多，0 到 ' + b + ' 之間用不到，就把這一段省略不畫。' };
      if (t === 1) return { kind: 'pick', q: '這張折線圖的縱軸有 <b>≈</b>。要讀 <b>' + D.cats[k] + ' 月</b>的借書人數，應該怎麼讀？' + img, opts: ['從標好的刻度（' + b + '、' + (b + 10) + '……）對過去讀', '從 0 開始，一格一格往上數', '先照標好的刻度讀，再減掉 ' + b], a: 0,
        ex: '有 ≈ 的時候，0 到 ' + b + ' 之間省略了，<b>不能從 0 開始數格子</b>，要從標好的刻度開始讀。' + D.cats[k] + ' 月是 <b>' + D.vals[k] + ' 人</b>，讀出來就是答案，不用再加或減。' };
      return { kind: 'pick', q: '這張折線圖<b>為什麼</b>要用 ≈ 把縱軸下面省略？' + img, opts: ['每個月都比 ' + b + ' 人多，省略下面空白的部分，變化看得比較清楚', '因為月分太多，橫軸畫不下', '因為比 ' + b + ' 人少的月分不重要，所以不畫'], a: 0,
        ex: '如果從 0 開始一格一格畫，折線會擠在上面，幾乎是平的。把下面用不到的部分用 ≈ 省略，<b>變化就看得比較清楚</b>。' };
    },
    barFinish: function () {
      var C = pickCats(4), step = pick([1, 2, 5]), per = step === 2 ? 5 : 2, vals = barData(C.cats.length, step), g = Math.ceil(Math.max.apply(null, vals) / step / per) * per + per, t = ri(0, 3);
      var yN = C.info[2] + '(' + C.info[3] + ')', xN = C.info[1], ti = C.info[0] + C.info[2] + '長條圖';
      var svg = barSVG({ cats: C.cats, vals: vals, step: step, per: per, grids: g, yName: t < 3 ? '（甲）' : yN, xName: t < 3 ? '（乙）' : xN, title: t < 3 ? '（丙）' : '某國小四年甲班' + ti }).replace(/fill="#2b2d42" font-weight="800">（/g, 'fill="#c2362a" font-weight="800">（');
      if (t < 3) return { kind: 'pick', q: '小安畫了一張長條圖，還有紅色的（甲）、（乙）、（丙）三個地方沒寫。<b>' + ['標題「' + ti + '」', '「' + yN + '」', '「' + xN + '」'][t] + '</b>要寫在哪裡？<div class="qimg">' + svg + '</div>',
        opts: ['（甲）縱軸的上面', '（乙）橫軸的右邊', '（丙）圖的正下方'], a: [2, 0, 1][t],
        ex: '照課本的畫法：<b>標題</b>寫在圖的正下方（丙）；<b>縱軸</b>表示什麼和單位（' + yN + '）寫在縱軸的上面（甲）；<b>橫軸</b>表示什麼（' + xN + '）寫在橫軸的右邊（乙）。' };
      var L = per * step, mi = ri(1, Math.min(3, g / per)), val = mi * L, prev = val - L, ws = [prev + step, prev + per, val + step, val - 1].filter(function (x, q, a) { return x !== val && x > 0 && a.indexOf(x) === q; }).slice(0, 2);
      svg = svg.replace('fill="#555">' + val + '</text>', 'fill="#c2362a" font-weight="800">？</text>');
      return { kind: 'pick', q: '小安畫長條圖，縱軸有一個數字還沒寫（紅色的 ？）。那裡要寫多少？<div class="qimg">' + svg + '</div>', opts: [String(val)].concat(ws.map(String)), a: 0,
        ex: '看已經寫好的數字：每隔 ' + per + ' 小格標一個數字，一次多 ' + L + '（0、' + L + '、' + (2 * L) + '……）。所以 ？ 是 <b>' + val + '</b>。' };
    },
    spotChart: function () {
      var t = ri(0, 2);
      if (t === 2) { var g2 = ri(9, 16); return { kind: 'spot', block: true, q: '縱軸數字每 10 標一次，中間分成 5 小格。小明讀「香蕉有幾人」，他第一個錯的是哪一步？', parts: ['① 縱軸每一小格表示 10 人', '② 香蕉的長條到第 ' + g2 + ' 小格', '③ 所以香蕉有 ' + (g2 * 10) + ' 人'], bad: 0, fix: '① 數字每 10 標一次，中間分成 5 小格，每小格是 10 ÷ 5 ＝ 2 人', ex: '香蕉有 <b>' + (g2 * 2) + ' 人</b>。' }; }
      if (t === 0) { var g = ri(9, 16), v = g * 2; return { kind: 'spot', block: true, q: '縱軸數字每 10 標一次，中間分成 5 小格。小明讀「香蕉有幾人」，他第一個錯的是哪一步？', parts: ['① 縱軸每一小格表示 2 人', '② 香蕉的長條到第 ' + g + ' 小格', '③ 所以香蕉有 ' + g + ' 人'], bad: 2, fix: '③ ' + g + ' 小格 × 2 人 ＝ ' + v + ' 人', ex: '香蕉有 <b>' + v + ' 人</b>。' }; }
      var a = ri(115, 125), b = a + ri(10, 20);
      return { kind: 'spot', block: true, q: '身高折線圖的縱軸在 0 和 110 之間有 ≈。小明算「6 歲到 9 歲長高多少」，他第一個錯的是哪一步？', parts: ['① 縱軸每小格表示 1 公分', '② 6 歲是 ' + a + ' 公分，9 歲是 ' + b + ' 公分', '③ 長高 ' + b + ' － ' + a + ' ＝ ' + (b - a + 10) + ' 公分'], bad: 2, fix: '③ ' + b + ' － ' + a + ' ＝ ' + (b - a) + ' 公分', ex: '長高了 <b>' + (b - a) + ' 公分</b>。' };
    },
    /* 自然 na2：水生動物運動方式配對 */
    animalMove: function () {
      var P = [['魚', '鰭擺動游泳'], ['蝦', '胸足步行、腹足游泳'], ['蟹', '以腳爬行和游泳'], ['石田螺', '腹足爬行'], ['蝌蚪', '尾巴左右擺動游泳'], ['紅娘華', '中後腳游泳、爬行']];
      return { kind: 'drag', mode: 'baskets', cols: 3, q: '把動物拖到正確的運動方式。',
        slots: P.map(function (x) { return { id: x[1], label: x[1] }; }),
        items: P.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '魚靠鰭；蝦用胸足步行、腹足游泳；蟹以腳爬行和游泳；石田螺用腹足；蝌蚪擺尾巴；紅娘華用中後腳游泳或爬行。' };
    },
    /* 自然 na2：呼吸構造分類 */
    breathSort: function () {
      var items = [['魚', 'gill'], ['蝦', 'gill'], ['石田螺', 'gill'], ['蝌蚪', 'gill'], ['成蛙', 'lung'], ['紅娘華', 'other']];
      return { kind: 'drag', mode: 'baskets', cols: 3, q: '把動物拖到正確的呼吸方式。',
        slots: [{ id: 'gill', label: '用鰓' }, { id: 'lung', label: '用肺' }, { id: 'other', label: '都不是（呼吸管）' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '魚、蝦、石田螺、蝌蚪用鰓；成蛙主要用肺；紅娘華用腹部末端的呼吸管。' };
    },
    /* 自然 na2：保護／破壞水域 */
    waterProtect: function () {
      var items = [['參與淨灘', 'good'], ['不過量使用清潔劑', 'good'], ['不任意捕捉水生生物', 'good'], ['在水源保護區烤肉', 'bad'], ['亂丟垃圾到河裡', 'bad'], ['任意排放廢水', 'bad']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些行為保護水域？哪些會破壞水域？',
        slots: [{ id: 'good', label: '保護水域' }, { id: 'bad', label: '破壞水域' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '淨灘、少用清潔劑、不任意捕捉是保護；烤肉戲水、亂丟垃圾、排放廢水會破壞水域。' };
    },
    /* 自然 na2：水域活動／取得資源 */
    waterUse: function () {
      var items = [['在水庫划船', 'act'], ['海邊淨灘', 'act'], ['從海水取得鹽', 'res'], ['水庫蓄水供水', 'res'], ['達悟族捕飛魚', 'res']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '把項目分成「水域活動」和「取得資源」。',
        slots: [{ id: 'act', label: '水域活動' }, { id: 'res', label: '取得資源' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 5,
        ex: '划船、淨灘是活動；取鹽、蓄水、捕飛魚是取得或利用水域資源。' };
    },
    /* 自然 na3：生活物品是否受環境／物質影響而變化 */
    matterChangeSort: function () {
      var items = [['鐵釘生鏽', 'yes'], ['冰棒融化', 'yes'], ['牛奶變酸', 'yes'], ['石頭靜靜放在桌上', 'no'], ['乾淨玻璃杯放櫃裡', 'no']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些是物質受其他物質或環境影響而產生變化？',
        slots: [{ id: 'yes', label: '有變化' }, { id: 'no', label: '幾乎沒變化' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 5,
        ex: '生鏽、融化、變酸都是受環境或其他物質影響；乾燥的玻璃和石頭放著通常看不出變化。' };
    },
    /* 自然 na3：溫度升高／降低配對 */
    tempChangePair: function () {
      var P = [['放入冰箱', '降低'], ['水加入冰塊', '降低'], ['太陽照射', '升高'], ['摩擦雙手', '升高'], ['物質燃燒', '升高']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '把方法拖到「溫度升高」或「溫度降低」。',
        slots: [{ id: '升高', label: '溫度升高' }, { id: '降低', label: '溫度降低' }],
        items: P.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 5,
        ex: '放入冰箱、加冰塊會降低；太陽照射、摩擦、燃燒會升高。' };
    },
    /* 自然 na3：酸鹼相關變化／應用分類 */
    acidAlkSort: function () {
      var items = [['紫色高麗菜泡進食醋', 'acid'], ['泡鹼粽用的鹼水', 'alk'], ['水加入冰塊降溫', 'other'], ['蠟燭燃燒', 'other']];
      return { kind: 'drag', mode: 'baskets', cols: 3, q: '哪些和酸有關？哪些和鹼有關？哪些不是？',
        slots: [{ id: 'acid', label: '和酸有關' }, { id: 'alk', label: '和鹼有關' }, { id: 'other', label: '不是酸鹼變化' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 4,
        ex: '高麗菜遇食醋是酸性變化；鹼粽用鹼水；加冰塊和燃燒是溫度變化，不是酸鹼。' };
    },
    /* 自然 na4：會不會發出聲音 */
    soundMakeSort: function () {
      var items = [['敲大鑼', 'yes'], ['拍手', 'yes'], ['吹口哨', 'yes'], ['安靜看星空', 'no'], ['遠看山景', 'no']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些現象會發出聲音？',
        slots: [{ id: 'yes', label: '會發出聲音' }, { id: 'no', label: '不會發出聲音' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 5,
        ex: '敲、拍、吹會讓物體振動而發聲；只是用眼睛看，不會發出聲音。' };
    },
    /* 自然 na4：是不是光源 */
    lightSourceSort: function () {
      var items = [['太陽', 'yes'], ['明亮的電燈', 'yes'], ['燭火', 'yes'], ['鏡子', 'no'], ['放大鏡', 'no'], ['磁鐵', 'no']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些是光源？哪些不是？',
        slots: [{ id: 'yes', label: '是光源' }, { id: 'no', label: '不是光源' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '太陽、明亮的電燈、燭火是光源；鏡子、放大鏡、磁鐵本身不會發光。' };
    },
    /* 自然 na4：反射現象 vs 其他 */
    reflectPhenSort: function () {
      var items = [['光照到鏡子', 'ref'], ['水面波光粼粼', 'ref'], ['車身反光', 'ref'], ['影子', 'other'], ['燭火自己發光', 'other']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些是光的反射現象？',
        slots: [{ id: 'ref', label: '光的反射' }, { id: 'other', label: '其他現象' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 5,
        ex: '鏡子、水面、光滑車身會反光；影子是光被阻擋，燭火是光源本身發光。' };
    },
    /* 自然 na4：利用反射的設計 */
    reflectUseSort: function () {
      var items = [['路上的反光裝置', 'yes'], ['反光板', 'yes'], ['反光背心', 'yes'], ['汽車遮陽板', 'yes'], ['汽車雨刷', 'no']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些物品利用光的反射來設計？',
        slots: [{ id: 'yes', label: '利用反射' }, { id: 'no', label: '不是利用反射' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 5,
        ex: '反光裝置、反光板、反光背心、遮陽板都利用反射；雨刷是刮掉雨水，不是靠反射。' };
    },
    /* 自然 na4：直線前進／反射配對 */
    lightLineRefPair: function () {
      var P = [['雷射筆通過煙箱', '直線前進'], ['立竿見影', '直線前進'], ['雨衣反光條', '反射'], ['汽車遮陽板', '反射']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '把現象拖到「直線前進」或「反射」。',
        slots: [{ id: '直線前進', label: '直線前進' }, { id: '反射', label: '反射' }],
        items: P.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 4,
        ex: '雷射筆、影子現象看得出光直線前進；反光條和遮陽板是利用反射。' };
    },
    /* 社會 so7：米製品／非米製品 */
    riceFoodSort: function () {
      var items = [['炒粄條', 'rice'], ['竹筒飯', 'rice'], ['碗粿', 'rice'], ['河粉', 'rice'], ['泡菜', 'other'], ['打拋豬肉', 'other']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '哪些是米製品？哪些不是？',
        slots: [{ id: 'rice', label: '米製品' }, { id: 'other', label: '不是米製品' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '炒粄條、竹筒飯、碗粿、河粉都是米製品；泡菜是醃漬食品，打拋豬肉是泰國辛香料料理。' };
    },
    /* 社會 so7：食物↔族群配對 */
    foodEthnicMatch: function () {
      var P = [['炒粄條', '客家族群'], ['竹筒飯', '原住民族'], ['碗粿', '閩南族群'], ['河粉', '越南新住民']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '把食物拖到正確的族群。',
        slots: P.map(function (x) { return { id: x[1], label: x[1] }; }),
        items: P.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 4,
        ex: '客家炒粄條、原住民族竹筒飯、閩南碗粿、越南河粉。' };
    },
    /* 社會 so10：原住民祭典／漢人節慶 */
    festTribeSort: function () {
      var items = [['清明節掃墓', 'han'], ['中秋賞月', 'han'], ['媽祖誕辰進香', 'han'], ['阿美族豐年祭', 'tribe'], ['小米播種祭', 'tribe'], ['邵族祖靈祭', 'tribe']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '分成漢人傳統節慶和原住民族祭典。',
        slots: [{ id: 'han', label: '漢人節慶' }, { id: 'tribe', label: '原住民族祭典' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '清明、中秋、媽祖誕辰是漢人節慶；豐年祭、小米播種祭、祖靈祭是原住民族祭典。' };
    },
    /* 社會 so11：現代節日分類 */
    modernFestSort: function () {
      var items = [['耶誕節', 'far'], ['潑水節', 'far'], ['國慶日', 'nation'], ['開國紀念日', 'nation'], ['阿里山櫻花季', 'local'], ['雲林國際偶戲節', 'local']];
      return { kind: 'drag', mode: 'baskets', cols: 3, q: '把節日拖到正確的類別。',
        slots: [{ id: 'far', label: '來自遠方' }, { id: 'nation', label: '國家特殊節日' }, { id: 'local', label: '地方特色節慶' }],
        items: items.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 6,
        ex: '耶誕節、潑水節來自遠方；開國紀念日、國慶日是國家特殊節日；櫻花季、偶戲節是地方特色。' };
    },
    /* 社會 so12：禮俗↔年齡配對 */
    lifeAgeMatch: function () {
      var P = [['滿月', '出生滿約一個月'], ['收涎', '出生滿四個月'], ['抓週', '出生滿一周歲'], ['鑽七娘媽亭', '滿十六歲']];
      return { kind: 'drag', mode: 'baskets', cols: 2, q: '把禮俗拖到正確的時間。',
        slots: P.map(function (x) { return { id: x[1], label: x[1] }; }),
        items: P.map(function (x, i) { return { id: i + 1, html: x[0], slot: x[1] }; }).sort(function () { return Math.random() - .5; }), need: 4,
        ex: '滿月約滿一個月、收涎滿四個月、抓週滿周歲、鑽七娘媽亭滿十六歲。' };
    },
    /* 社會 so12：漢人迎新生兒禮俗排序 */
    lifeAgeOrder: function () {
      var order = ['滿月', '收涎', '抓週', '鑽七娘媽亭'];
      var lab = ['最早', '第 2', '第 3', '最晚'];
      return { kind: 'drag', mode: 'baskets', cols: 4, q: '把漢人禮俗依年齡先後排好（由早到晚）。',
        slots: lab.map(function (x, i) { return { id: 'p' + i, label: x }; }),
        items: order.map(function (x, i) { return { id: i + 1, html: x, slot: 'p' + i }; }).sort(function () { return Math.random() - .5; }), need: 4,
        done: order.join(' → '),
        ex: '先後是：<b>滿月 → 收涎 → 抓週 → 鑽七娘媽亭</b>。' };
    },
    /* 拖曳：縣市地圖。每次從這一區挑 4 個縣市，把名稱放到地圖上；這一區沒被挑到的縣市直接寫出名字當線索 */
    twMap: function (card) {
      var R = TW_REG[card.reg], vb = R.vb, rnd = function () { return Math.random() - .5; }, tg = R.list.slice().sort(rnd).slice(0, 4), isT = {};
      tg.forEach(function (p) { isT[p[0]] = 1; });
      var pc = function (v, a, w) { return Math.round((v - a) / w * 1000) / 10; };
      return { kind: 'drag', mode: 'board', board: 'tw', tall: !!R.tall, q: '這是臺灣的<b>' + R.name + '</b>。把縣市名稱拖到地圖上正確的位置（也可以先點名稱，再點位置）。',
        map: { vb: vb, marks: R.list.map(function (p) { return { n: p[0], x: p[1], y: p[2], t: !!isT[p[0]], line: !!p[3] }; }) },
        slots: tg.map(function (p) { return { id: p[0], x: pc(p[1], vb[0], vb[2]), y: pc(p[2], vb[1], vb[3]) }; }),
        items: tg.map(function (p, i) { return { id: i + 1, html: p[0], slot: p[0] }; }).sort(rnd), need: 4, ex: R.ex };
    },
    /* 拖曳：月相照農曆日期的先後排好（只用課本教的四個：初三初四、上弦月、望、下弦月） */
    moonOrder: function () {
      var P = [[40, '初三、初四'], [90, '初七、初八（上弦月）'], [180, '十五、十六（望）'], [270, '廿二、廿三（下弦月）']];
      return { kind: 'drag', mode: 'baskets', cols: 4, q: '農曆一個月裡，月亮的樣子會慢慢變。把這四個月亮照<b>日期的先後</b>排好（從月初到月底）。',
        slots: ['最早', '第 2', '第 3', '最晚'].map(function (x, i) { return { id: 'p' + i, label: x }; }),
        items: P.map(function (p, i) { return { id: i + 1, html: moonSVG(p[0], 50), svg: true, slot: 'p' + i }; }).sort(function () { return Math.random() - .5; }), need: 4,
        done: P.map(function (p) { return '<span class="nb">' + p[1] + '</span>'; }).join(' → '),
        ex: '上半月<b>右邊</b>亮，一天比一天胖，到十五、十六最圓；下半月換<b>左邊</b>亮，一天比一天瘦。' };
    },
    /* 拖曳：把數字卡放到定位板上（看國字讀法，決定每個數字在哪一位；空的位數最後補 0） */
    placeBoard: function () {
      var len = ri(5, 8), k = Math.min(len, ri(3, 4)), ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(function () { return Math.random() - .5; }).slice(0, k);
      var pos = [], i; for (i = 0; i < len - 1; i++) pos.push(i);
      pos = pos.sort(function () { return Math.random() - .5; }).slice(0, k - 1); pos.push(len - 1); // 最高位一定有數字
      var n = 0; pos.forEach(function (p, j) { n += ds[j] * Math.pow(10, p); });
      var str = String(n), grp = len > 4 ? str.slice(0, len - 4) + ' ' + str.slice(len - 4) : str;
      var slots = []; for (i = 7; i >= 0; i--) slots.push({ id: 'd' + i, x: Math.round((6.25 + (7 - i) * 12.5) * 100) / 100, y: 68, ph: '', fill: i < len ? '0' : '' });
      return { kind: 'drag', mode: 'board', board: 'place', q: '「<b>' + readNum(n) + '</b>」寫成數字，每張數字卡要放在哪一位？把數字卡拖到定位板上。',
        slots: slots, items: pos.map(function (p, j) { return { id: j + 1, html: String(ds[j]), slot: 'd' + p }; }).sort(function () { return Math.random() - .5; }), need: k,
        done: readNum(n) + ' ＝ <b>' + grp + '</b>',
        ex: '讀法裡沒有說到的位數要補 <b>0</b>。從右邊數過來是個、十、百、千，再來是萬、十萬、百萬、千萬。' };
    },

  };
  /* ---------------- 第 10 單元 統計圖：照課本的畫法（標題在圖下方、縱軸名稱在上端、橫軸名稱在右端、只有大格標數字） ---------------- */
  var CATS10 = { fruit: ['蘋果', '葡萄', '西瓜', '香蕉', '芒果', '鳳梨'], sport: ['躲避球', '跳繩', '籃球', '游泳', '桌球', '羽球'], breakfast: ['蛋餅', '飯糰', '三明治', '蘿蔔糕', '饅頭'], pet: ['金魚', '烏龜', '兔子', '倉鼠', '小狗', '小貓'], go: ['走路', '騎腳踏車', '家人接送', '大眾運輸'], flavor: ['巧克力', '香草', '草莓', '芒果', '抹茶'] };
  var CATN10 = { fruit: ['最喜歡的水果', '種類', '人數', '人'], sport: ['最喜歡的運動', '種類', '人數', '人'], breakfast: ['最受歡迎的早餐', '種類', '人數', '人'], pet: ['養的寵物', '種類', '數量', '隻'], go: ['上學方式', '上學方式', '人數', '人'], flavor: ['喜歡的冰淇淋口味', '口味', '人數', '人'] };
  function pickCats(n) { var k = pick(Object.keys(CATS10)), c = M8shuffle(CATS10[k]).slice(0, Math.min(n, CATS10[k].length)); return { key: k, cats: c, info: CATN10[k] }; }
  // 長條圖：o = { cats, vals, step:每小格多少, per:每幾小格標一個數字, grids:小格數, yName, xName, title, horiz, vals2, legend, base }
  function barSVG(o) {
    var W = 340, H = 268, L = o.horiz ? 70 : 46, R = 326, T = 28, Bm = 206, n = o.cats.length, h = '', c1 = '#4d96ff', c2 = '#ffb703';
    var g = o.grids, step = o.step, per = o.per || 1, two = !!o.vals2;
    var pos = function (v) { return o.horiz ? L + (R - L) * v / (g * step) : Bm - (Bm - T) * v / (g * step); };
    for (var i = 0; i <= g; i++) { var major = i % per === 0, v = i * step;
      if (o.horiz) { var x = pos(v); h += '<line x1="' + x.toFixed(1) + '" y1="' + T + '" x2="' + x.toFixed(1) + '" y2="' + Bm + '" stroke="' + (major ? '#b9b4cc' : '#e6e3f0') + '" stroke-width="1"/>' + (major ? '<text x="' + x.toFixed(1) + '" y="' + (Bm + 16) + '" font-size="11" text-anchor="middle" fill="#555">' + v + '</text>' : ''); }
      else { var y = pos(v); h += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + R + '" y2="' + y.toFixed(1) + '" stroke="' + (major ? '#b9b4cc' : '#e6e3f0') + '" stroke-width="1"/>' + (major ? '<text x="' + (L - 5) + '" y="' + (y + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="#555">' + v + '</text>' : ''); } }
    var slot = ((o.horiz ? Bm - T : R - L)) / n;
    for (var j = 0; j < n; j++) {
      var cpos = (o.horiz ? T : L) + slot * (j + .5), bw = slot * (two ? .32 : .55);
      [[o.vals[j], c1, two ? -bw / 2 - 1 : 0], two ? [o.vals2[j], c2, bw / 2 + 1] : null].forEach(function (s) {
        if (!s) return; var p = pos(s[0]), mid = cpos + s[2];
        if (o.horiz) h += '<rect x="' + L + '" y="' + (mid - bw / 2).toFixed(1) + '" width="' + (p - L).toFixed(1) + '" height="' + bw.toFixed(1) + '" fill="' + s[1] + '" rx="2"/>';
        else h += '<rect x="' + (mid - bw / 2).toFixed(1) + '" y="' + p.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (Bm - p).toFixed(1) + '" fill="' + s[1] + '" rx="2"/>';
        if (o.labels) h += o.horiz ? '<text x="' + (p + 3).toFixed(1) + '" y="' + (mid + 4).toFixed(1) + '" font-size="10" fill="#333">' + s[0] + '</text>' : '<text x="' + mid.toFixed(1) + '" y="' + (p - 3).toFixed(1) + '" font-size="10" text-anchor="middle" fill="#333">' + s[0] + '</text>';
      });
      h += o.horiz ? '<text x="' + (L - 5) + '" y="' + (cpos + 4).toFixed(1) + '" font-size="12" text-anchor="end" fill="#2b2d42" font-weight="700">' + o.cats[j] + '</text>' : '<text x="' + cpos.toFixed(1) + '" y="' + (Bm + 16) + '" font-size="12" text-anchor="middle" fill="#2b2d42" font-weight="700">' + o.cats[j] + '</text>';
    }
    h += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + Bm + '" stroke="#2b2d42" stroke-width="2"/><line x1="' + L + '" y1="' + Bm + '" x2="' + R + '" y2="' + Bm + '" stroke="#2b2d42" stroke-width="2"/>';
    h += '<text x="4" y="16" font-size="12" fill="#2b2d42" font-weight="800">' + o.yName + '</text><text x="' + (W - 4) + '" y="' + (Bm + 32) + '" font-size="12" text-anchor="end" fill="#2b2d42" font-weight="800">' + o.xName + '</text>';
    if (two && o.legend) h += '<rect x="' + (W - 150) + '" y="6" width="10" height="10" fill="' + c1 + '"/><text x="' + (W - 136) + '" y="15" font-size="11">' + o.legend[0] + '</text><rect x="' + (W - 75) + '" y="6" width="10" height="10" fill="' + c2 + '"/><text x="' + (W - 61) + '" y="15" font-size="11">' + o.legend[1] + '</text>';
    h += '<text x="' + (W / 2) + '" y="' + (H - 6) + '" font-size="13" text-anchor="middle" fill="#2b2d42" font-weight="800">' + o.title + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" class="chart" role="img" aria-label="' + o.title + '">' + h + '</svg>';
  }
  // 折線圖：o = { cats, vals, step, per, grids, base:≈ 以上從幾開始, yName, xName, title, vals2, legend }
  function lineSVG(o) {
    var W = 340, H = 268, L = 46, R = 326, T = 28, Bm = 206, n = o.cats.length, h = '', base = o.base || 0, gap = base ? 16 : 0, g = o.grids, step = o.step, per = o.per || 1;
    var Y = function (v) { return Bm - gap - (Bm - gap - T) * (v - base) / (g * step); };
    for (var i = 0; i <= g; i++) { var v = base + i * step, y = Y(v), major = i % per === 0; h += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + R + '" y2="' + y.toFixed(1) + '" stroke="' + (major ? '#b9b4cc' : '#e6e3f0') + '"/>' + (major ? '<text x="' + (L - 5) + '" y="' + (y + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="#555">' + v + '</text>' : ''); }
    if (base) h += '<text x="' + (L - 5) + '" y="' + (Bm + 4) + '" font-size="11" text-anchor="end" fill="#555">0</text><path d="M' + (L - 7) + ' ' + (Bm - 5) + ' l4 -3 l6 6 l4 -3 M' + (L - 7) + ' ' + (Bm - 11) + ' l4 -3 l6 6 l4 -3" stroke="#2b2d42" stroke-width="1.6" fill="none"/>';
    var X = function (j) { return L + (R - L) * (j + .5) / n; };
    [[o.vals, '#e63946', 'c'], o.vals2 ? [o.vals2, '#2a9d8f', 't'] : null].forEach(function (s) {
      if (!s) return; var pts = s[0].map(function (v, j) { return X(j).toFixed(1) + ',' + Y(v).toFixed(1); });
      h += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + s[1] + '" stroke-width="2.5"/>';
      s[0].forEach(function (v, j) { var x = X(j), y = Y(v); h += s[2] === 'c' ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="' + s[1] + '"/>' : '<polygon points="' + x.toFixed(1) + ',' + (y - 5).toFixed(1) + ' ' + (x - 5).toFixed(1) + ',' + (y + 4).toFixed(1) + ' ' + (x + 5).toFixed(1) + ',' + (y + 4).toFixed(1) + '" fill="' + s[1] + '"/>'; });
    });
    for (var j = 0; j < n; j++) h += '<text x="' + X(j).toFixed(1) + '" y="' + (Bm + 16) + '" font-size="11.5" text-anchor="middle" fill="#2b2d42" font-weight="700">' + o.cats[j] + '</text>';
    h += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + Bm + '" stroke="#2b2d42" stroke-width="2"/><line x1="' + L + '" y1="' + Bm + '" x2="' + R + '" y2="' + Bm + '" stroke="#2b2d42" stroke-width="2"/>';
    h += '<text x="4" y="16" font-size="12" fill="#2b2d42" font-weight="800">' + o.yName + '</text><text x="' + (W - 4) + '" y="' + (Bm + 32) + '" font-size="12" text-anchor="end" fill="#2b2d42" font-weight="800">' + o.xName + '</text>';
    if (o.vals2 && o.legend) h += '<circle cx="' + (W - 145) + '" cy="11" r="4" fill="#e63946"/><text x="' + (W - 136) + '" y="15" font-size="11">' + o.legend[0] + '</text><polygon points="' + (W - 70) + ',6 ' + (W - 75) + ',15 ' + (W - 65) + ',15" fill="#2a9d8f"/><text x="' + (W - 61) + '" y="15" font-size="11">' + o.legend[1] + '</text>';
    h += '<text x="' + (W / 2) + '" y="' + (H - 6) + '" font-size="13" text-anchor="middle" fill="#2b2d42" font-weight="800">' + o.title + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" class="chart" role="img" aria-label="' + o.title + '">' + h + '</svg>';
  }
  // 圖示統計圖：大圖案、小圖案各代表多少
  function pictoHTML(rows, big, small, ib, is, title) {
    return '<div class="picto"><div class="pkey">' + ib + ' 表示 ' + big + '　' + is + ' 表示 ' + small + '</div>' + rows.map(function (r) { var s = ''; for (var i = 0; i < r[1]; i++) s += ib; for (var k = 0; k < r[2]; k++) s += '<small>' + is + '</small>'; return '<div class="prow"><b>' + r[0] + '</b><span>' + s + '</span></div>'; }).join('') + '<div class="ptitle">' + title + '</div></div>';
  }
  // 隨機一張長條圖的資料：數值落在格線或半格上，最大值、最小值只有一個
  function barData(n, step, opt) {
    opt = opt || {};
    for (var t = 0; t < 200; t++) {
      var vals = []; for (var i = 0; i < n; i++) vals.push(step * (ri(2, 9) + (opt.half && Math.random() < .3 ? .5 : 0)));
      if (opt.half) vals = vals.map(function (v) { return Math.round(v); });
      var mx_ = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
      if (vals.filter(function (v) { return v === mx_; }).length === 1 && vals.filter(function (v) { return v === mn; }).length === 1 && (!opt.pair || hasPair(vals))) return vals;
    }
    return vals;
  }
  function hasPair(v) { for (var i = 0; i < v.length; i++) for (var j = i + 1; j < v.length; j++) if (v[i] === v[j]) return true; return false; }
  function barChart(opt) {
    opt = opt || {};
    var C = pickCats(opt.n || ri(4, 5)), step = opt.step || pick([1, 2, 5, 10]), per = step === 1 ? 2 : step === 2 ? 5 : step === 5 ? 2 : 2;
    if (opt.per) per = opt.per;
    var vals = opt.vals || barData(C.cats.length, step, opt), g = Math.ceil(Math.max.apply(null, vals) / step / per) * per + per;
    var cls = opt.cls || '某國小四年甲班';
    return { C: C, vals: vals, step: step, per: per, svg: barSVG({ cats: C.cats, vals: vals, step: step, per: per, grids: g, yName: (opt.horiz ? C.info[1] : C.info[2] + '(' + C.info[3] + ')'), xName: opt.horiz ? C.info[2] + '(' + C.info[3] + ')' : C.info[1], title: cls + C.info[0] + C.info[2] + '長條圖', horiz: opt.horiz, labels: opt.labels }) };
  }
  /* ---------------- 第 9 單元 分數：答案保留原分母（4上 還沒教約分）、只有同分母 ---------------- */
  function fq(n, d) { return '<span class="fq"><b>' + n + '</b><i></i><b>' + d + '</b></span>'; }
  function mx(w, n, d) { return !n ? String(w) : w ? '<span class="mx">' + w + fq(n, d) + '</span>' : fq(n, d); }
  function mxT(w, n, d) { return !n ? String(w) : (w ? w + ' 又 ' : '') + n + '/' + d; } // 文字版（說明裡用）
  // 依答案的樣子給填答格：整數→一格；真分數→分子；帶分數→整數＋分子（分母直接顯示）
  function fracQ(q, tot, d, unit, ex, dg, imp) {
    var w = Math.floor(tot / d), n = tot % d, f, a;
    if (imp) { f = [{ fr: 'n', den: d, unit: unit || '' }]; a = [tot]; }
    else if (!n) { f = [{ pre: '', unit: unit || '' }]; a = [w]; }
    else if (!w) { f = [{ fr: 'n', den: d, unit: unit || '' }]; a = [n]; }
    else { f = [{ fr: 'w' }, { fr: 'n', den: d, unit: unit || '' }]; a = [w, n]; }
    return { q: q, fields: f, ans: a, ansText: imp ? fq(tot, d) : mx(w, n, d), ex: ex, dg: function (v) { var x = v.length === 2 ? v[0] * d + v[1] : f[0].fr === 'n' && !imp ? v[0] : imp ? v[0] : v[0] * d; return (dg && dg(x, v)) || (v.length === 2 && v[1] >= d ? '分數部分比分母大（或一樣大），要再換出整數，帶分數的分數部分要是真分數。' : ''); } };
  }
  // 分數條：k 個整個（平分成 d 份），最後一個塗 r 份
  function fracBars(k, r, d, unit) {
    var W = 260, cw = W / d, h = '', y = 0, n = k + (r ? 1 : 0);
    for (var i = 0; i < n; i++) { var full = i < k; h += '<g transform="translate(0 ' + y + ')">'; for (var j = 0; j < d; j++) h += '<rect x="' + (j * cw + 1) + '" y="1" width="' + (cw - 2) + '" height="26" rx="3" fill="' + (full || j < r ? '#ff9f1c' : '#fff') + '" stroke="#c9bff2" stroke-width="1.5"/>'; h += '</g>'; y += 34; }
    return '<svg viewBox="0 0 ' + W + ' ' + y + '" width="' + W + '" height="' + y + '" role="img" aria-label="每' + (unit || '條') + '平分成 ' + d + ' 份">' + h + '</svg>';
  }
  /* ---------------- 第 8 單元：兩步驟應用題的題目（都換過數字，答案都是正整數、除法都整除） ---------------- */
  function M8shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function story8() {
    var t = ri(0, 9), P, x, y, n, k, N, r, o, d, m, T;
    if (t === 0) { P = pick([100, 200, 500]); x = ri(12, 60); y = ri(12, 60); if (x + y >= P) y = P - x - ri(5, 9); return { q: '有 <b>' + P + ' 元</b>，買了一個 <b>' + x + ' 元</b>和一個 <b>' + y + ' 元</b>的東西，還剩多少元？', right: P + ' － (' + x + ' ＋ ' + y + ')', alt: P + ' － ' + x + ' － ' + y, wrong: [P + ' － ' + x + ' ＋ ' + y, P + ' ＋ ' + x + ' － ' + y], ans: P - x - y, mid: x + y, unit: '元', wv: [P - x + y], wtip: '買了兩樣都要扣掉：先算兩樣共花多少，用括號包起來。', note: '' }; }
    if (t === 1) { o = ri(55, 95); d = ri(8, 25); P = 100; return { q: '一盒壽司原價 <b>' + o + ' 元</b>，特價每盒便宜 <b>' + d + ' 元</b>。買一盒，付 <b>100 元</b>，會找回多少元？', right: '100 － (' + o + ' － ' + d + ')', wrong: ['100 － ' + o + ' － ' + d, '100 － ' + o + ' ＋ ' + d + ' ＋ ' + d], ans: 100 - (o - d), mid: o - d, unit: '元', wv: [100 - o - d, 100 - o], wtip: '先算一盒特價是多少錢。', note: '先算特價：' + o + ' － ' + d + ' ＝ ' + (o - d) + '。' }; }
    if (t === 2) { m = ri(25, 48); k = ri(5, 15); return { q: '合唱團的女生有 <b>' + m + ' 人</b>，男生比女生少 <b>' + k + ' 人</b>。合唱團一共有幾人？', right: m + ' ＋ (' + m + ' － ' + k + ')', wrong: [m + ' ＋ ' + k, m + ' － ' + k + ' ＋ ' + k], ans: m + m - k, mid: m - k, unit: '人', wv: [m + k, m - k], wtip: '先算男生有幾人：' + m + ' － ' + k + '，再合起來。', note: '' }; }
    if (t === 3) { n = ri(2, 4); T = n * ri(8, 60) * 5; P = Math.ceil((T / n) / 100) * 100 + pick([100, 200]); return { q: '小安有 <b>' + P + ' 元</b>。小安和家人一共 <b>' + n + ' 人</b>，合買一個 <b>' + T + ' 元</b>的禮物，每人出一樣多。小安付完自己的份，還剩多少元？', right: P + ' － ' + T + ' ÷ ' + n, wrong: ['(' + P + ' － ' + T + ') ÷ ' + n, P + ' － ' + T], ans: P - T / n, mid: T / n, unit: '元', wv: [P - T], wtip: '每人只出一部分：先算一人要出多少元。', note: '先算除法：一人出 ' + T + ' ÷ ' + n + ' ＝ ' + (T / n) + ' 元。' }; }
    if (t === 4) { k = ri(3, 8); N = k * ri(12, 40); x = ri(15, 40); return { q: '有 <b>' + N + ' 顆</b>草莓，每 <b>' + k + ' 顆</b>串成一串，每串賣 <b>' + x + ' 元</b>。全部賣完可以賣多少元？', right: N + ' ÷ ' + k + ' × ' + x, wrong: [N + ' ÷ (' + k + ' × ' + x + ')', N + ' × ' + k + ' ÷ ' + x], ans: N / k * x, mid: N / k, unit: '元', wv: [], wtip: '', note: '先算可以串成幾串：' + N + ' ÷ ' + k + ' ＝ ' + (N / k) + '。' }; }
    if (t === 5) { k = ri(4, 9); r = ri(3, 12); N = k * ri(15, 40) + r; return { q: '有 <b>' + N + ' 顆</b>雞蛋，破了 <b>' + r + ' 顆</b>，剩下的每 <b>' + k + ' 顆</b>裝一盒，可以裝幾盒？', right: '(' + N + ' － ' + r + ') ÷ ' + k, wrong: [N + ' － ' + r + ' ÷ ' + k, N + ' ÷ ' + k + ' － ' + r], ans: (N - r) / k, mid: N - r, unit: '盒', wv: [], wtip: '', note: '先算剩下幾顆，要用括號包起來。' }; }
    if (t === 6) { x = ri(18, 30); y = ri(18, 30); T = (x + y) * ri(4, 12); return { q: '甲班有 <b>' + x + ' 人</b>，乙班有 <b>' + y + ' 人</b>，<b>' + T + ' 張</b>貼紙平分給兩班的每一個人，一人分到幾張？', right: T + ' ÷ (' + x + ' ＋ ' + y + ')', wrong: [T + ' ÷ ' + x + ' ＋ ' + y, T + ' ÷ ' + x + ' ÷ ' + y], ans: T / (x + y), mid: x + y, unit: '張', wv: [], wtip: '', note: '先算兩班一共幾人。' }; }
    if (t === 7) { n = ri(2, 5); var each = ri(3, 9); T = each * 12 * n; return { q: '一打鉛筆有 12 枝，買了 <b>' + n + ' 打</b>，一共付 <b>' + T + ' 元</b>。一枝鉛筆幾元？', right: T + ' ÷ (12 × ' + n + ')', alt: T + ' ÷ ' + n + ' ÷ 12', wrong: [T + ' ÷ 12 × ' + n, T + ' × ' + n + ' ÷ 12'], ans: each, mid: 12 * n, unit: '元', wv: [T / 12 * n], wtip: '先算一共幾枝（12 × ' + n + '），或先算一打幾元，再除以 12。', note: '' }; }
    if (t === 8) { x = ri(40, 80); y = ri(15, 35); n = ri(2, 4); return { q: '動物園的成人票 <b>' + x + ' 元</b>，兒童票 <b>' + y + ' 元</b>。買 1 張成人票和 <b>' + n + ' 張</b>兒童票，一共要多少元？', right: x + ' ＋ ' + y + ' × ' + n, wrong: ['(' + x + ' ＋ ' + y + ') × ' + n, x + ' × ' + y + ' ＋ ' + n], ans: x + y * n, mid: y * n, unit: '元', wv: [(x + y) * n], wtip: '成人票只買 1 張：先算兒童票 ' + y + ' × ' + n + '，再加成人票。', note: '先乘後加，可以不加括號。' }; }
    P = pick([500, 1000]); x = ri(45, 230); n = ri(2, 4); if (x * n >= P) x = Math.floor((P - 20) / n);
    return { q: '用 <b>' + P + ' 元</b>買 <b>' + n + ' 個</b> <b>' + x + ' 元</b>的便當，會找回多少元？', right: P + ' － ' + x + ' × ' + n, wrong: ['(' + P + ' － ' + x + ') × ' + n, x + ' × ' + n + ' － ' + P], ans: P - x * n, mid: x * n, unit: '元', wv: [(P - x) * n], wtip: '先算 ' + n + ' 個便當一共多少元，再用 ' + P + ' 去減。', note: '先乘後減，可以不加括號。' };
  }
  /* ---------------- 2026/12 照講義式評量第 8～10 單元補的題型用的小工具（題目都是自己出的） ---------------- */
  var KID8 = ['小安', '小宇', '小晴', '小杰', '小樂', '小芸'];
  function calc8(e) { return Function('return ' + e.replace(/×/g, '*').replace(/÷/g, '/').replace(/＋/g, '+').replace(/－/g, '-'))(); } // 算出算式的值（檢查選項用）
  function bill8(c) { return [100, 200, 500, 1000].filter(function (p) { return p > c; })[0]; } // 付得起的最小整鈔
  // 應用題 → 填答案的題目。T.tips＝[[常見的錯答案, 提示]…]，T.mid＝第一步的答案
  function word8(T, q) {
    return { q: q || T.q, fields: [{ pre: '', unit: T.unit }], ans: [T.ans], ex: '列成一個算式：<b>' + T.right + '</b> ＝ ' + T.ans + '。' + (T.note || ''),
      dg: function (v) { for (var i = 0; i < (T.tips || []).length; i++) if (T.tips[i][0] === v[0]) return T.tips[i][1]; return v[0] === T.mid ? '這是第一步的答案，題目還要再算一步。' : ''; } };
  }
  // 價目表情境題：一張 4 樣東西的價目表，配一個兩步驟的問題。[表名, [[品名, 量詞, 最低價, 最高價]…], 價錢是不是都取 5 的倍數]
  var SHOP8 = [['文具店價目表', [['鉛筆盒', '個', 85, 150], ['彩色筆', '盒', 60, 120], ['筆記本', '本', 20, 45], ['膠水', '瓶', 15, 30], ['剪刀', '把', 35, 60]], 0],
    ['早餐店價目表', [['蛋餅', '份', 30, 45], ['三明治', '個', 25, 40], ['飯糰', '個', 30, 50], ['豆漿', '杯', 15, 25], ['奶茶', '杯', 20, 35]], 1],
    ['園遊會玩具攤價目表', [['布偶', '個', 60, 120], ['彈力球', '顆', 10, 25], ['拼圖', '盒', 80, 150], ['陀螺', '個', 30, 55], ['貼紙', '張', 5, 15]], 0],
    ['水果攤價目表', [['蘋果', '顆', 20, 35], ['水梨', '顆', 40, 60], ['鳳梨', '顆', 65, 95], ['香蕉', '串', 30, 50], ['哈密瓜', '顆', 100, 150]], 1]];
  function price8() {
    var S = pick(SHOP8), its = M8shuffle(S[1]).slice(0, 4), pr, g = 0, who = pick(KID8), t = ri(0, 4), n = ri(2, 5), o = M8shuffle([0, 1, 2, 3]), i = o[0], j = o[1], x, y, k, P, R;
    do { pr = its.map(function (z) { return S[2] ? ri(Math.ceil(z[2] / 5), Math.floor(z[3] / 5)) * 5 : ri(z[2], z[3]); }); g++; } while (new Set(pr).size < 4 && g < 200);
    var tab = '<table class="qtab"><caption>' + S[0] + '</caption><tr><th>品名</th><th>價錢</th></tr>' + its.map(function (z, q) { return '<tr><td>' + z[0] + '</td><td>1 ' + z[1] + ' ' + pr[q] + ' 元</td></tr>'; }).join('') + '</table>';
    if (t === 2) { // 幾個人合買、平分：找一組加起來可以整除的
      k = pick([2, 2, 3, 4]); var ok = [], find = function () { ok = []; for (x = 0; x < 4; x++) for (y = x + 1; y < 4; y++) if ((pr[x] + pr[y]) % k === 0) ok.push([x, y]); };
      find(); if (!ok.length) { k = 2; find(); } if (!ok.length) return price8();
      x = pick(ok); i = x[0]; j = x[1];
    }
    if (t === 4 && pr[i] < pr[j]) { x = i; i = j; j = x; }
    var a = pr[i], b = pr[j], A = its[i][0], B = its[j][0], ua = its[i][1], ub = its[j][1], na = '<b>' + A + '</b>', nb = '<b>' + B + '</b>';
    if (t === 0) { P = bill8(a + b);
      R = { q: who + '帶了 <b>' + P + ' 元</b>，買 1 ' + ua + na + '和 1 ' + ub + nb + '，還剩多少元？', right: P + ' － (' + a + ' ＋ ' + b + ')', alt: P + ' － ' + a + ' － ' + b, wrong: [P + ' － ' + a + ' ＋ ' + b, a + ' ＋ ' + b + ' － ' + P], ans: P - a - b, mid: a + b,
        tips: [[P - a + b, '兩樣都要扣掉：先算兩樣一共多少元（用括號包起來），再用 ' + P + ' 去減。'], [P - a, '還有' + B + '的 ' + b + ' 元也要扣掉。'], [P - b, '還有' + A + '的 ' + a + ' 元也要扣掉。']], note: '先算兩樣一共 ' + a + ' ＋ ' + b + ' ＝ ' + (a + b) + '（元）。' }; }
    else if (t === 1) {
      R = { q: who + '買了 <b>' + n + ' ' + ua + '</b>' + na + '和 1 ' + ub + nb + '，一共要付多少元？', right: a + ' × ' + n + ' ＋ ' + b, alt: b + ' ＋ ' + a + ' × ' + n, wrong: ['(' + a + ' ＋ ' + b + ') × ' + n, a + ' ＋ ' + b + ' × ' + n], ans: a * n + b, mid: a * n,
        tips: [[(a + b) * n, B + '只買 1 ' + ub + '：先算 ' + a + ' × ' + n + '，再加 ' + b + '。'], [a + b * n, '買 ' + n + ' ' + ua + '的是' + A + '，不是' + B + '。'], [a + b, A + '買了 ' + n + ' ' + ua + '，要先算 ' + a + ' × ' + n + '。']], note: '先乘後加，可以不加括號。' }; }
    else if (t === 2) {
      R = { q: '<b>' + k + ' 個人</b>合買 1 ' + ua + na + '和 1 ' + ub + nb + '，每個人出一樣多的錢。每個人要出多少元？', right: '(' + a + ' ＋ ' + b + ') ÷ ' + k, wrong: [a + ' ＋ ' + b + ' ÷ ' + k, a + ' ÷ ' + k + ' ＋ ' + b], ans: (a + b) / k, mid: a + b,
        tips: [[a + b, '這是兩樣一共的錢，還要平分給 ' + k + ' 個人。']], note: '先算兩樣一共 ' + a + ' ＋ ' + b + ' ＝ ' + (a + b) + '（元），要用括號包起來，再平分。' }; }
    else if (t === 3) { while (a * n >= 1000) n--; P = bill8(a * n);
      R = { q: who + '買了 <b>' + n + ' ' + ua + '</b>' + na + '，付 <b>' + P + ' 元</b>，可以找回多少元？', right: P + ' － ' + a + ' × ' + n, wrong: ['(' + P + ' － ' + a + ') × ' + n, a + ' × ' + n + ' － ' + P], ans: P - a * n, mid: a * n,
        tips: [[(P - a) * n, '先算 ' + n + ' ' + ua + '一共多少元（' + a + ' × ' + n + '），再用 ' + P + ' 去減。'], [P - a, '買了 ' + n + ' ' + ua + '，不是 1 ' + ua + '。']], note: '先乘後減，可以不加括號。' }; }
    else {
      R = { q: '買 <b>' + n + ' ' + ua + '</b>' + na + '，比買 <b>' + n + ' ' + ub + '</b>' + nb + '多付多少元？', right: '(' + a + ' － ' + b + ') × ' + n, alt: a + ' × ' + n + ' － ' + b + ' × ' + n, wrong: [a + ' － ' + b + ' × ' + n, a + ' × ' + n + ' － ' + b], ans: (a - b) * n, mid: a - b,
        tips: [[a - b, '這是各買 1 個時多付的錢，買了 ' + n + ' 個要再 × ' + n + '。'], [a * n - b, '兩種都買 ' + n + ' 個：' + B + '也要 × ' + n + '。']], note: '先算 1 個差多少元（' + a + ' － ' + b + ' ＝ ' + (a - b) + '），要用括號包起來，再 × ' + n + '。' }; }
    R.tab = tab; R.unit = '元'; return R;
  }
  // 第 8 單元評量常考、story8 沒有的兩步驟應用題：times 倍數、rev 誰比誰多（要反推）、sale 折價和特價、unit 先扣掉一樣再求單價
  function story8b(kind) {
    var nm = M8shuffle(KID8), A = nm[0], B = nm[1], C = nm[2], t, a, k, m, n, x, y, d, P, T, it, u;
    kind = kind || pick(['times', 'rev', 'sale', 'unit']);
    if (kind === 'times') {
      t = ri(0, 4);
      if (t === 0) { a = ri(12, 45); k = ri(2, 4); it = pick([['水果店', '顆', '芒果'], ['麵包店', '個', '紅豆麵包'], ['書店', '本', '故事書']]);
        return { q: it[0] + '上午賣了 <b>' + a + ' ' + it[1] + '</b>' + it[2] + '，下午賣的數量是上午的 <b>' + k + ' 倍</b>。這一天一共賣了幾' + it[1] + it[2] + '？', right: a + ' ＋ ' + a + ' × ' + k, wrong: [a + ' × ' + k, '(' + a + ' ＋ ' + a + ') × ' + k], ans: a + a * k, mid: a * k, unit: it[1],
          tips: [[a * k, '這只是下午賣的。題目問的是一整天，還要加上午的 ' + a + ' ' + it[1] + '。'], [a + k, '「' + k + ' 倍」要用乘的：下午賣了 ' + a + ' × ' + k + '。'], [a * 2 * k, '只有下午是上午的 ' + k + ' 倍：先算 ' + a + ' × ' + k + '，再加上午的。']], note: '先算下午賣的：' + a + ' × ' + k + ' ＝ ' + (a * k) + '，再加上午的 ' + a + '。' }; }
      if (t === 1) { a = ri(6, 25); k = ri(2, 4); m = ri(2, 3);
        return { q: A + '有 <b>' + a + ' 張</b>貼紙，' + B + '的貼紙是' + A + '的 <b>' + k + ' 倍</b>，' + C + '的貼紙是' + B + '的 <b>' + m + ' 倍</b>。' + C + '有幾張貼紙？', right: a + ' × ' + k + ' × ' + m, wrong: [a + ' × (' + k + ' ＋ ' + m + ')', a + ' × ' + k + ' ＋ ' + m], ans: a * k * m, mid: a * k, unit: '張',
          tips: [[a * k, '這是' + B + '的貼紙，' + C + '是' + B + '的 ' + m + ' 倍，還要再乘一次。'], [a * (k + m), '倍數的倍數要<b>連乘</b>，不是把 ' + k + ' 和 ' + m + ' 加起來。'], [a * m, C + '是' + B + '的 ' + m + ' 倍，要先算' + B + '有幾張。']], note: '先算' + B + '：' + a + ' × ' + k + ' ＝ ' + (a * k) + '，再算' + C + '。' }; }
      if (t === 2) { x = ri(15, 48); k = ri(2, 5); y = x * k; m = ri(4, x - 6);
        return { q: '黃緞帶長 <b>' + y + ' 公分</b>，黃緞帶的長度是紅緞帶的 <b>' + k + ' 倍</b>。藍緞帶比紅緞帶短 <b>' + m + ' 公分</b>，藍緞帶長幾公分？', right: y + ' ÷ ' + k + ' － ' + m, wrong: [y + ' × ' + k + ' － ' + m, y + ' ÷ ' + k + ' ＋ ' + m], ans: x - m, mid: x, unit: '公分',
          tips: [[y * k - m, '黃緞帶是紅緞帶的 ' + k + ' 倍，所以紅緞帶比較<b>短</b>：紅緞帶是 ' + y + ' ÷ ' + k + '。'], [x + m, '藍緞帶比紅緞帶「短」，要用減的。'], [x, '這是紅緞帶的長度，題目問的是藍緞帶。'], [y - m, '藍緞帶是和<b>紅</b>緞帶比，要先算紅緞帶多長。']], note: '先反推紅緞帶：' + y + ' ÷ ' + k + ' ＝ ' + x + '（公分）。' }; }
      if (t === 3) { do { a = ri(8, 12); k = ri(3, 4); } while (a * k < 30 || a * k > 45); m = ri(22, 30);
        return { q: A + '今年 <b>' + a + ' 歲</b>，媽媽的年齡是' + A + '的 <b>' + k + ' 倍</b>，奶奶比媽媽大 <b>' + m + ' 歲</b>。奶奶今年幾歲？', right: a + ' × ' + k + ' ＋ ' + m, wrong: [a + ' × (' + k + ' ＋ ' + m + ')', a + ' ＋ ' + k + ' ＋ ' + m], ans: a * k + m, mid: a * k, unit: '歲',
          tips: [[a * k, '這是媽媽的年齡，奶奶比媽媽大 ' + m + ' 歲。'], [a + m, '奶奶是和<b>媽媽</b>比，要先算媽媽幾歲：' + a + ' × ' + k + '。']], note: '先算媽媽：' + a + ' × ' + k + ' ＝ ' + (a * k) + '（歲）。' }; }
      a = ri(25, 60); k = ri(2, 4);
      return { q: '四年甲班收集了 <b>' + a + ' 個</b>瓶蓋，四年乙班收集的數量是甲班的 <b>' + k + ' 倍</b>。乙班比甲班多收集幾個瓶蓋？', right: a + ' × ' + k + ' － ' + a, wrong: [a + ' × ' + k + ' ＋ ' + a, a + ' × ' + k], ans: a * k - a, mid: a * k, unit: '個',
        tips: [[a * k, '這是乙班收集的數量。題目問的是「多幾個」，還要減掉甲班的。'], [a * k + a, '問「多幾個」要用減的，不是把兩班加起來。']], note: '先算乙班：' + a + ' × ' + k + ' ＝ ' + (a * k) + '（個），再減甲班的。' };
    }
    if (kind === 'rev') {
      it = pick([['彈珠', '顆', '有'], ['貼紙', '張', '有'], ['郵票', '張', '收集了'], ['', '元', '存了']]); u = it[1]; a = ri(60, 180); k = ri(12, 48);
      var f = pick([0, 0, 1, 1, 2, 3]), more = f === 0 || f === 3, Bv = more ? a + k : a - k, wB = more ? a - k : a + k, cmp = u === '元' ? ['少存', '多存'] : ['少', '多'], op = more ? ' ＋ ' : ' － ', wop = more ? ' － ' : ' ＋ ';
      var ph = f < 2 ? A + '比' + B + '<b>' + cmp[f] + '</b>' : B + '比' + A + '<b>' + cmp[f - 2] + '</b>';
      var tip = (f < 2 ? '再讀一次：「' + A + '比' + B + cmp[f] + '」，反過來就是' + B + '比' + A + cmp[1 - f] + '。' : B + '比' + A + cmp[f - 2] + '。') + B + '是 ' + a + op + k + '。';
      return { q: A + it[2] + ' <b>' + a + ' ' + u + '</b>' + it[0] + '，' + ph + ' <b>' + k + ' ' + u + '</b>。兩人一共' + it[2] + (u === '元' ? '多少元' : '幾' + u + it[0]) + '？', right: a + ' ＋ (' + a + op + k + ')', alt: a + ' ＋ ' + a + op + k, wrong: [a + ' ＋ (' + a + wop + k + ')', a + op + k], ans: a + Bv, mid: Bv, unit: u,
        tips: [[a + wB, tip], [wB, tip], [Bv, '這只是' + B + '的，題目問的是兩人一共。']], note: (f < 2 ? '「' + A + '比' + B + cmp[f] + '」，反過來就是' + B + '比' + A + cmp[1 - f] + '。' : '') + '先算' + B + '：' + a + op + k + ' ＝ ' + Bv + '。' };
    }
    if (kind === 'sale') {
      t = ri(0, 3);
      if (t === 0) { x = ri(25, 60); d = ri(3, 9); k = pick([2, 2, 3]); T = (x - d) * k;
        return { q: '一瓶果汁原價 <b>' + x + ' 元</b>，今天特價 <b>' + k + ' 瓶 ' + T + ' 元</b>。買特價的，每瓶比原價便宜多少元？', right: x + ' － ' + T + ' ÷ ' + k, wrong: [x + ' × ' + k + ' － ' + T, T + ' ÷ ' + k], ans: d, mid: T / k, unit: '元',
          tips: [[x * k - T, '這是 ' + k + ' 瓶一共便宜的錢，題目問的是「每瓶」便宜多少。'], [T / k, '這是特價時 1 瓶的價錢，還要和原價 ' + x + ' 元比。']], note: '先算特價 1 瓶幾元：' + T + ' ÷ ' + k + ' ＝ ' + (T / k) + '，再和原價比。先除後減，可以不加括號。' }; }
      if (t === 1) { x = ri(35, 75); y = x - ri(5, 15); n = ri(3, 8);
        return { q: '一杯奶茶原價 <b>' + x + ' 元</b>，今天特價一杯 <b>' + y + ' 元</b>。今天買 <b>' + n + ' 杯</b>，一共可以省多少元？', right: '(' + x + ' － ' + y + ') × ' + n, alt: x + ' × ' + n + ' － ' + y + ' × ' + n, wrong: [x + ' － ' + y + ' × ' + n, x + ' × ' + n + ' － ' + y], ans: (x - y) * n, mid: x - y, unit: '元',
          tips: [[x - y, '這是 1 杯省的錢，買了 ' + n + ' 杯要再 × ' + n + '。'], [x * n - y, '原價和特價都要算 ' + n + ' 杯。'], [y * n, '這是今天要付的錢，題目問的是「省」多少。']], note: '先算 1 杯省多少元（' + x + ' － ' + y + ' ＝ ' + (x - y) + '），要用括號包起來。' }; }
      if (t === 2) { x = ri(45, 95); n = ri(3, 6); d = pick(x < 65 ? [20, 30] : [20, 30, 50]);
        return { q: '一盒餅乾 <b>' + x + ' 元</b>，買 <b>' + n + ' 盒</b>。結帳時用了一張折 <b>' + d + ' 元</b>的折價券，要付多少元？', right: x + ' × ' + n + ' － ' + d, wrong: ['(' + x + ' － ' + d + ') × ' + n, x + ' × ' + n + ' ＋ ' + d], ans: x * n - d, mid: x * n, unit: '元',
          tips: [[(x - d) * n, '折價券只用一張，一共只少 ' + d + ' 元，不是每一盒都少 ' + d + ' 元。'], [x * n + d, '折價是少付錢，要用減的。'], [x * n, '還沒用折價券，要再減 ' + d + ' 元。']], note: '先算 ' + n + ' 盒一共多少元，再減折價的 ' + d + ' 元。先乘後減，可以不加括號。' }; }
      x = ri(260, 880); d = pick([30, 50, 100]); P = x - d < 500 ? 500 : 1000;
      return { q: '一雙球鞋 <b>' + x + ' 元</b>，結帳時用了一張折 <b>' + d + ' 元</b>的折價券。付 <b>' + P + ' 元</b>，可以找回多少元？', right: P + ' － (' + x + ' － ' + d + ')', wrong: [P + ' － ' + x + ' － ' + d, P + ' － ' + x], ans: P - (x - d), mid: x - d, unit: '元',
        tips: [[P - x - d, '折價是少付 ' + d + ' 元：先算折價後要付多少（' + x + ' － ' + d + '），用括號包起來。']], note: '先算折價後要付的錢：' + x + ' － ' + d + ' ＝ ' + (x - d) + '（元）。' };
    }
    t = ri(0, 2);
    if (t === 0) { n = pick([6, 12, 24]); x = ri(12, 25); y = ri(6, 18) * 10; T = n * x + y;
      it = ['一箱果汁有 <b>' + n + ' 瓶</b>。買一箱果汁和一個 <b>' + y + ' 元</b>的蛋糕，一共付了 <b>' + T + ' 元</b>。一瓶果汁幾元？', '蛋糕']; }
    else if (t === 1) { x = ri(12, 35); n = ri(3, 8); T = bill8(x * n); y = T - x * n;
      it = ['用 <b>' + T + ' 元</b>買 <b>' + n + ' 枝</b>一樣的原子筆，找回 <b>' + y + ' 元</b>。一枝原子筆幾元？', '找回']; }
    else { n = ri(3, 8); x = ri(18, 45); y = ri(60, 150); T = n * x + y;
      it = ['買 <b>' + n + ' 本</b>一樣的筆記本和一個 <b>' + y + ' 元</b>的鉛筆盒，一共付了 <b>' + T + ' 元</b>。一本筆記本幾元？', '鉛筆盒']; }
    return { q: it[0], right: '(' + T + ' － ' + y + ') ÷ ' + n, wrong: [T + ' － ' + y + ' ÷ ' + n, T + ' ÷ ' + n + ' － ' + y], ans: x, mid: T - y, unit: '元',
      tips: [[T - y, '這是' + (t === 1 ? n + ' 枝原子筆' : t === 0 ? '一箱果汁' : n + ' 本筆記本') + '一共的錢，還要 ÷ ' + n + '。']], note: '先把' + it[1] + '的 ' + y + ' 元扣掉：' + T + ' － ' + y + ' ＝ ' + (T - y) + '（元），要用括號包起來，再 ÷ ' + n + '。' };
  }
  // 量杯：每個平分成 d 格，前 k 個裝滿，下一個裝 r 格，一共畫 n 個
  function cupSVG(k, r, d, n) {
    var cw = 46, ch = 100, gap = 16, top = 10, W = n * cw + (n - 1) * gap + 8, H = ch + top + 6, h = '';
    for (var i = 0; i < n; i++) {
      var x = 4 + i * (cw + gap), f = i < k ? d : i === k ? r : 0, fh = ch * f / d;
      if (f) h += '<rect class="water" x="' + x + '" y="' + (top + ch - fh).toFixed(1) + '" width="' + cw + '" height="' + fh.toFixed(1) + '" fill="#8ecae6"/>';
      for (var j = 1; j <= d; j++) { var y = (top + ch - ch * j / d).toFixed(1); h += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + cw) + '" y2="' + y + '" stroke="#5b6b8c" stroke-width="' + (j === d ? 1.6 : 1) + '"/>'; }
      h += '<path d="M' + x + ' 2 V' + (top + ch) + ' H' + (x + cw) + ' V2" fill="none" stroke="#2b2d42" stroke-width="2.5" stroke-linejoin="round"/>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="每個量杯平分成 ' + d + ' 格">' + h + '</svg>';
  }
  // 兩條折線的圖。kind 0：一星期的最高、最低氣溫；kind 1：甲、乙兩地 1～6 月的月平均氣溫（兩條線可能交叉）
  function twoLine10(kind) {
    var a = [], b = [], cats, i, v, w, o;
    if (!kind) { cats = ['一', '二', '三', '四', '五', '六', '日']; v = ri(24, 30);
      for (i = 0; i < 7; i++) { if (i) v = Math.max(21, Math.min(34, v + pick([-3, -2, -1, 0, 1, 2, 3]))); a.push(v); b.push(v - ri(4, 9)); }
      o = { nm: ['最高氣溫', '最低氣溫'], x: '星期', title: '某地一星期最高、最低氣溫折線圖', lab: function (q) { return '星期' + cats[q]; } }; }
    else { cats = ['1', '2', '3', '4', '5', '6']; v = ri(15, 19); w = ri(9, 15);
      for (i = 0; i < 6; i++) { if (i) { v = Math.min(33, v + ri(0, 3)); w = Math.min(33, w + ri(1, 5)); } a.push(v); b.push(w); }
      o = { nm: ['甲地', '乙地'], x: '月分(月)', title: '甲、乙兩地月平均氣溫折線圖', lab: function (q) { return cats[q] + ' 月'; } }; }
    var all = a.concat(b), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), base = Math.floor((lo - 1) / 5) * 5; if (base < 10) base = 0;
    o.cats = cats; o.a = a; o.b = b; o.base = base;
    o.svg = lineSVG({ cats: cats, vals: a, vals2: b, step: 1, per: 5, grids: Math.ceil((hi - base + 1) / 5) * 5, base: base, yName: '氣溫(°C)', xName: o.x, title: o.title, legend: o.nm });
    return o;
  }
  // 一條折線（縱軸有 ≈）：某圖書館 7～12 月的借書人數，每一小格 5 人
  function spc(t) { return /^\d/.test(t) ? ' ' + t : t; } // 「1 月」接在國字後面時，前面空一格
  function libLine10() {
    var cats = ['7', '8', '9', '10', '11', '12'], vals = [], v = ri(26, 36) * 5;
    for (var i = 0; i < 6; i++) { if (i) v = Math.max(110, Math.min(195, v + 5 * pick([-4, -3, -2, -1, 1, 2, 3, 4]))); vals.push(v); }
    return { cats: cats, vals: vals, base: 100, svg: lineSVG({ cats: cats, vals: vals, step: 5, per: 2, grids: 20, base: 100, yName: '人數(人)', xName: '月分(月)', title: '某圖書館每月借書人數折線圖' }) };
  }
  /* ---------------- 第 7 單元 小數：用「幾個 0.01」的整數來算，避免小數誤差 ---------------- */
  // h：百分之幾的整數（2.34 → 234）
  function fmtD(h) { var w = Math.floor(h / 100), f = h % 100; if (!f) return String(w); return w + '.' + (f % 10 ? (f < 10 ? '0' : '') + f : String(f / 10)); }
  var DIG = '零一二三四五六七八九';
  function readD(h) { var s = fmtD(h), p = s.split('.'); return readNum(+p[0]) + (p[1] ? '點' + p[1].split('').map(function (c) { return DIG[+c]; }).join('') : ''); }
  // 百格板：k 格塗色（先一整條一整條塗，再塗零散的）
  /* 三角形和「三角板的直角」：V 是最大的角（th 度），A 的角是 be 度。在 V 畫一條橘色虛線，和 VA 夾成直角，
     讓孩子比比看最大的角比直角大還是小。rot 是整個圖轉幾度，flip 是左右翻。 */
  function triLookSVG(th, be, rot, flip) {
    var D = Math.PI / 180, ga = 180 - th - be, vb = Math.sin(be * D) / Math.sin(ga * D), len = Math.min(vb, 1.25);
    function tr(q) { var x = flip ? -q[0] : q[0], y = q[1], c = Math.cos(rot * D), n = Math.sin(rot * D); return [x * c - y * n, x * n + y * c]; }
    var V = tr([0, 0]), A = tr([1, 0]), B = tr([vb * Math.cos(th * D), vb * Math.sin(th * D)]), R = tr([0, len]);
    var xs = [V[0], A[0], B[0], R[0]], ys = [V[1], A[1], B[1], R[1]];
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var W = 300, H = 200, m = 20, k = Math.min((W - 2 * m) / (x1 - x0), (H - 2 * m) / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
    function T(q) { return ((q[0] - x0) * k + ox).toFixed(1) + ',' + (H - ((q[1] - y0) * k + oy)).toFixed(1); }
    var g = 15 / k, S1 = tr([g, 0]), S2 = tr([g, g]), S3 = tr([0, g]);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" role="img" aria-label="三角形和三角板的直角">'
      + '<path d="M' + T(V) + ' L' + T(A) + ' L' + T(B) + ' Z" fill="#eef6ff" stroke="#1d3557" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<path d="M' + T(V) + ' L' + T(R) + '" stroke="#f77f00" stroke-width="2.6" stroke-dasharray="7 5" stroke-linecap="round"/>'
      + '<path d="M' + T(S1) + ' L' + T(S2) + ' L' + T(S3) + '" fill="none" stroke="#f77f00" stroke-width="2"/>'
      + '<circle cx="' + T(V).split(',')[0] + '" cy="' + T(V).split(',')[1] + '" r="3.5" fill="#1d3557"/></svg>';
  }
  /* 量角器和一個角：inner 為 true 時，角的一邊對齊右邊（內圈）的 0；否則對齊左邊（外圈）的 0。d 是角的度數。
     外圈（黑）從左到右 0～180，內圈（紅）從右到左 0～180，和課本的量角器一樣。 */
  function protSVG(inner, d) {
    var cx = 170, cy = 168, R = 150, o = '', lab = '', k, t, up, phi = inner ? d : 180 - d, b0 = inner ? 0 : 180;
    function P(r, deg, dy) { var a = deg * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy - r * Math.sin(a) - (dy || 0)).toFixed(1); }
    function xy(r, deg, dy) { var q = P(r, deg, dy).split(','); return 'x="' + q[0] + '" y="' + q[1] + '"'; }
    var halo = ' text-anchor="middle" dominant-baseline="middle" font-weight="700" paint-order="stroke" stroke="#f4f9ff" stroke-width="3.5" stroke-linejoin="round"';
    o += '<path d="M' + P(R, 180) + ' A' + R + ' ' + R + ' 0 0 1 ' + P(R, 0) + ' Z" fill="#f4f9ff" stroke="#5b7aa5" stroke-width="2"/>';
    for (k = 0; k <= 180; k += 5) {
      t = k % 10 === 0;
      o += '<path d="M' + P(R, k) + ' L' + P(R - (t ? 11 : 6), k) + '" stroke="#5b7aa5" stroke-width="' + (t ? 1.6 : 1) + '"/>';
      if (t) {
        up = (k === 0 || k === 180) ? 9 : 0;   // 最兩邊的數字往上移一點，才不會壓在底線上
        lab += '<text ' + xy(R - 21, k, up) + ' font-size="10" fill="#1d3557"' + halo + '>' + (180 - k) + '</text>'
          + '<text ' + xy(R - 41, k, up) + ' font-size="9.5" fill="#e63946"' + halo + '>' + k + '</text>';
      }
    }
    o += '<path d="M' + P(26, 180) + ' A26 26 0 0 1 ' + P(26, 0) + '" fill="none" stroke="#5b7aa5" stroke-width="1"/>';
    // 角的兩邊（畫到量角器外面一點；先畫線、再蓋上數字，數字才不會被線擋住）、角的弧線、頂點
    o += '<path d="M' + P(R + 12, b0) + ' L' + cx + ',' + cy + ' L' + P(R + 12, phi) + '" fill="none" stroke="#f77f00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M' + P(40, Math.min(b0, phi)) + ' A40 40 0 0 0 ' + P(40, Math.max(b0, phi)) + '" fill="none" stroke="#f77f00" stroke-width="2"/>'
      + lab + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#f77f00"/>';
    return '<svg viewBox="0 0 340 184" width="340" role="img" aria-label="量角器量一個角">' + o + '</svg>';
  }
  function gridSVG(k, size, col) {
    size = size || 150; var c = size / 10, h = '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" class="grid100" role="img" aria-label="百格板塗了 ' + k + ' 格">';
    for (var i = 0; i < 100; i++) { var col_ = Math.floor(i / 10), row = i % 10; h += '<rect x="' + (col_ * c + .5) + '" y="' + (row * c + .5) + '" width="' + (c - 1) + '" height="' + (c - 1) + '" fill="' + (i < k ? (col || '#ff9f1c') : '#fff') + '" stroke="#c9bff2" stroke-width="1"/>'; }
    return h + '<rect x=".5" y=".5" width="' + (size - 1) + '" height="' + (size - 1) + '" fill="none" stroke="#7b61ff" stroke-width="2"/></svg>';
  }
  // 小數答案的診斷：拿到孩子的數字 x，正確的是 h（幾個 0.01）
  function decHint(x, h) {
    var r = Math.round(x * 100);
    if (Math.abs(x * 100 - r) > 1e-6) return '小數點後面最多寫到百分位（第 2 位）喔。';
    if (r === h * 10 || r * 10 === h) return '小數點的位置差了一位：0.1 記在十分位（小數點後第 1 位），0.01 記在百分位（第 2 位）。';
    return '';
  }
  /* 直式：top、bot、res 是一格一格的陣列（'.' 是小數點，'甲'、'乙' 是要填的空格，'' 是空白）；res 給 null 就只畫到橫線。
     用 span 排成格子（不用 table），這樣也可以放進選項按鈕裡 */
  function vform(top, bot, res, op) {
    var n = Math.max(top.length, bot.length, res ? res.length : 0);
    var padL = function (r) { r = r.slice(); while (r.length < n) r.unshift(''); return r; };
    var cell = function (x) { return '<span class="' + (x === '甲' || x === '乙' ? 'vb' : x === '.' ? 'vd' : 'vc') + '">' + (x || '&nbsp;') + '</span>'; };
    var row = function (lead, r) { return cell(lead) + padL(r).map(function (x) { return cell(x); }).join(''); };
    return '<span class="vform" style="grid-template-columns:repeat(' + (n + 1) + ',1.3em)">' + row('', top) + row(op, bot) + '<span class="vline"></span>' + (res ? row('', res) : '') + '</span>';
  }
  /* 三角形的三個頂點（照三個角的度數畫，第一條邊長 1；第 i 個頂點的角就是 a[i]）。moveTri：轉 deg 度、要不要翻面（頂點順序不變） */
  function triPts(a) { var A = a[0] * Math.PI / 180, Bg = a[1] * Math.PI / 180, C = Math.PI - A - Bg, b = Math.sin(Bg) / Math.sin(C); return [[0, 0], [1, 0], [b * Math.cos(A), -b * Math.sin(A)]]; }
  function moveTri(pts, deg, flip) { var r = deg * Math.PI / 180; return pts.map(function (p) { var x = flip ? -p[0] : p[0]; return [x * Math.cos(r) - p[1] * Math.sin(r), x * Math.sin(r) + p[1] * Math.cos(r)]; }); }
  /* 兩個圖形並排（全等用）：用同一個比例畫，大小才比得出來。list＝[{ pts, names（頂點名稱）, ang（每個頂點的角度）, cap（圖的名字） }] */
  function triPair(list) {
    var W = 150, H = 124, out = '', sc = Infinity;
    var box = function (pts) { var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }); return [Math.min.apply(null, xs), Math.max.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, ys)]; };
    list.forEach(function (t) { var b = box(t.pts); sc = Math.min(sc, 96 / (b[1] - b[0]), 70 / (b[3] - b[2])); });
    list.forEach(function (t, k) {
      var b = box(t.pts), ox = k * W + (W - (b[1] - b[0]) * sc) / 2, oy = 26 + (74 - (b[3] - b[2]) * sc) / 2;
      var P = t.pts.map(function (p) { return [ox + (p[0] - b[0]) * sc, oy + (p[1] - b[2]) * sc]; });
      var cx = P.reduce(function (m, p) { return m + p[0]; }, 0) / P.length, cy = P.reduce(function (m, p) { return m + p[1]; }, 0) / P.length;
      out += '<polygon points="' + P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="' + (k ? '#dff1ff' : '#fff3d6') + '" stroke="' + (k ? '#3a7bd5' : '#c98a00') + '" stroke-width="2" stroke-linejoin="round"/>';
      P.forEach(function (p, i) {
        var dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1, far = t.ang && t.ang[i] < 45 ? 27 : 20;
        if (t.names) out += '<text x="' + (p[0] + dx / d * 11).toFixed(1) + '" y="' + (p[1] + dy / d * 11 + 4.5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#2b2d42">' + t.names[i] + '</text>';
        if (t.ang) out += '<text x="' + (p[0] - dx / d * far).toFixed(1) + '" y="' + (p[1] - dy / d * far + 3.5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#444">' + t.ang[i] + '°</text>';
      });
      if (t.cap) out += '<text x="' + (k * W + W / 2) + '" y="13" text-anchor="middle" font-size="12" font-weight="800" fill="#666">' + t.cap + '</text>';
    });
    return '<svg viewBox="0 0 ' + (W * list.length) + ' ' + H + '" width="' + (W * list.length) + '" height="' + H + '" aria-hidden="true">' + out + '</svg>';
  }
  function decQ(q, h, unit, ex, dg) { return { q: q, fields: [{ pre: '', unit: unit || '' }], ans: [h / 100], dec: true, ex: ex, dg: function (v) { return (dg && dg(Math.round(v[0] * 100), v[0])) || decHint(v[0], h); } }; }
  /* 乘數是二位數的直式：第一行幾個一、第二行幾個十（課本 p.22～28） */
  function mulTwo(a, b) {
    var u = b % 10, tn = Math.floor(b / 10), p1 = a * u, p2 = a * tn, ans = a * b;
    var ex = u ? a + ' × ' + u + ' ＝ ' + p1 + '（個一），' + a + ' × ' + tn + ' ＝ ' + p2 + '（個十），' + p1 + ' ＋ ' + (p2 * 10) + ' ＝ <b>' + ans + '</b>。'
      : b + ' 是 ' + tn + ' 個十：' + a + ' × ' + tn + ' ＝ ' + p2 + '，再補一個 0 → <b>' + ans + '</b>。';
    return { q: '<b class="num">' + a + ' × ' + b + '</b> ＝ ？', fields: [{ pre: '', unit: '' }], ans: [ans], ex: '照算式的順序寫直式（' + a + ' 在上、' + b + ' 在下），個位對齊。' + ex,
      dg: function (x) { x = x[0]; if (u && x === p1 + p2) return '第二行是乘「' + tn + '0」，要從十位開始寫（後面補 0）再加起來。'; if (!u && x === p2) return '乘數 ' + b + ' 最右邊有 0，答案後面要補一個 0。'; if (u && (x === p1 || x === p2 * 10)) return '兩行都乘完以後，要加起來才是答案。'; if (p10(Math.abs(x - ans))) return '答案差了 ' + Math.abs(x - ans) + '，可能是有一位的進位漏掉了。'; return ''; } };
  }
  function divDiag(N, d, Q, R) {
    return function (v) {
      var q = v[0], r = v[1];
      if (r >= d) return '餘數 ' + r + ' 比除數 ' + d + ' 大（或一樣大），表示商還可以再大一點。';
      if (q * d > N) return '除數 × 商 ＝ ' + d + ' × ' + q + ' ＝ ' + (q * d) + '，比被除數 ' + N + ' 還大，商太大了，改小一點。';
      if (q === Q && r !== R) return '商對了！餘數再算一次：' + N + ' － ' + d + ' × ' + Q + '。';
      if (q * d + r !== N && Math.abs(q - Q) >= 10 && p10(Math.abs(q - Q))) return '商差了 ' + Math.abs(q - Q) + '，可能是有一位的商忘了寫（不夠除的那一位要寫 0）。';
      return '用「除數 × 商 ＋ 餘數」驗算，看看是不是 ' + N + '。';
    };
  }

  /* ---------------- 卡片 ---------------- */
  var cards = [];
  // 國語：看注音寫國字（課文句子，從各課頁面整理）
  var CHARS = [
    {"l":1,"c":"戶","zy":"ㄏㄨˋ","bs":"戶","tot":4,"w":["窗戶","門戶","家家戶戶"],"tx":"打開窗戶"},
    {"l":1,"c":"漫","zy":"ㄇㄢˋ","bs":"水","tot":14,"w":["浪漫","漫長","漫畫"],"tx":"浪漫的藝術家"},
    {"l":1,"c":"季","zy":"ㄐㄧˋ","bs":"子","tot":8,"w":["四季","季節","季風"],"tx":"展現四季不同的風采"},
    {"l":1,"c":"素","zy":"ㄙㄨˋ","bs":"糸","tot":10,"w":["素淨","樸素","素食"],"tx":"素淨的枝條"},
    {"l":1,"c":"嫩","zy":"ㄋㄣˋ","bs":"女","tot":14,"w":["嫩葉","嬌嫩","鮮嫩"],"tx":"一串串嫩葉"},
    {"l":1,"c":"繁","zy":"ㄈㄢˊ","bs":"糸","tot":17,"w":["繁華","繁多","繁忙"],"tx":"繁華墨綠"},
    {"l":1,"c":"墨","zy":"ㄇㄛˋ","bs":"黑","tot":15,"w":["墨綠","墨水","筆墨"],"tx":"繁華墨綠"},
    {"l":1,"c":"姿","zy":"ㄗ","bs":"女","tot":9,"w":["姿態","姿勢","多采多姿"],"tx":"最多采多姿的時節"},
    {"l":1,"c":"簇","zy":"ㄘㄨˋ","bs":"竹","tot":17,"w":["一簇","花團錦簇","簇新"],"tx":"一簇一簇的黃花"},
    {"l":1,"c":"週","zy":"ㄓㄡ","bs":"辵","tot":12,"w":["幾週","週末","週年"],"tx":"幾週後"},
    {"l":1,"c":"淡","zy":"ㄉㄢˋ","bs":"水","tot":11,"w":["淡紅色","平淡","冷淡"],"tx":"淡紅色的果實"},
    {"l":1,"c":"穫","zy":"ㄏㄨㄛˋ","bs":"禾","tot":19,"w":["收穫"],"tx":"收穫的季節"},
    {"l":1,"c":"迎","zy":"ㄧㄥˊ","bs":"辵","tot":8,"w":["迎接","歡迎","迎面"],"tx":"迎接又一個新的開始"},
    {"l":1,"c":"幅","zy":"ㄈㄨˊ","bs":"巾","tot":12,"w":["一幅","篇幅","幅度"],"tx":"像一幅風景畫"},
    {"l":1,"c":"伴","zy":"ㄅㄢˋ","bs":"人","tot":7,"w":["相伴","陪伴","同伴"],"tx":"靜靜相伴"},
    {"l":2,"c":"汽","zy":"ㄑㄧˋ","bs":"水","tot":7,"w":["汽車","汽水","汽油"],"tx":"被汽車撞倒"},
    {"l":2,"c":"煮","zy":"ㄓㄨˇ","bs":"火","tot":12,"w":["煮粥","煮飯","烹煮"],"tx":"為我煮了湯鮮味美的排骨粥"},
    {"l":2,"c":"骨","zy":"ㄍㄨˇ","bs":"骨","tot":10,"w":["排骨","骨頭","骨折"],"tx":"先將新鮮排骨燙過"},
    {"l":2,"c":"粥","zy":"ㄓㄡ","bs":"米","tot":12,"w":["排骨粥","八寶粥","臘八粥"],"tx":"奶奶的排骨粥"},
    {"l":2,"c":"燙","zy":"ㄊㄤˋ","bs":"火","tot":16,"w":["燙過","燙傷","滾燙"],"tx":"先將新鮮排骨燙過"},
    {"l":2,"c":"換","zy":"ㄏㄨㄢˋ","bs":"手","tot":12,"w":["換水","交換","更換"],"tx":"再換水，煮出精華"},
    {"l":2,"c":"即","zy":"ㄐㄧˊ","bs":"卩","tot":7,"w":["入口即化","即使","立即"],"tx":"煮到入口即化"},
    {"l":2,"c":"菜","zy":"ㄘㄞˋ","bs":"艸","tot":12,"w":["青菜","拿手好菜","菜園"],"tx":"最後，放入青菜"},
    {"l":2,"c":"齒","zy":"ㄔˇ","bs":"齒","tot":15,"w":["牙齒","齒輪","乳齒"],"tx":"兩排牙齒早就換成假牙"},
    {"l":2,"c":"餐","zy":"ㄘㄢ","bs":"食","tot":16,"w":["餐桌","早餐","野餐"],"tx":"奶奶餐桌上的好同伴"},
    {"l":2,"c":"矯","zy":"ㄐㄧㄠˇ","bs":"矢","tot":17,"w":["矯正","矯健","矯治"],"tx":"我做了牙齒矯正"},
    {"l":2,"c":"餓","zy":"ㄜˋ","bs":"食","tot":15,"w":["肚子餓","飢餓","挨餓"],"tx":"特別容易肚子餓"},
    {"l":2,"c":"彷","zy":"ㄈㄤˇ","bs":"彳","tot":7,"w":["彷彿"],"tx":"彷彿我又成了那個小孩"},
    {"l":2,"c":"彿","zy":"ㄈㄨˊ","bs":"彳","tot":8,"w":["彷彿"],"tx":"彷彿我又成了那個小孩"},
    {"l":2,"c":"濃","zy":"ㄋㄨㄥˊ","bs":"水","tot":16,"w":["濃濃的","濃厚","濃霧"],"tx":"濃濃的排骨粥"},
    {"l":3,"c":"蓮","zy":"ㄌㄧㄢˊ","bs":"艸","tot":15,"w":["花蓮","蓮花","蓮子"],"tx":"走出位在花蓮的豐田車站"},
    {"l":3,"c":"式","zy":"ㄕˋ","bs":"弋","tot":6,"w":["日式","方式","樣式"],"tx":"一間蘋果綠的日式建築"},
    {"l":3,"c":"士","zy":"ㄕˋ","bs":"士","tot":3,"w":["人士","士兵","士氣"],"tx":"在一群熱心人士的努力下"},
    {"l":3,"c":"拆","zy":"ㄔㄞ","bs":"手","tot":8,"w":["拆除","拆開","拆禮物"],"tx":"有間原本要被拆除的老房子"},
    {"l":3,"c":"民","zy":"ㄇㄧㄣˊ","bs":"氏","tot":5,"w":["民國","人民","居民"],"tx":"在民國九十七年開幕了"},
    {"l":3,"c":"志","zy":"ㄓˋ","bs":"心","tot":7,"w":["志工","志向","志氣"],"tx":"大學生、老師以及志工陪伴社區的孩子"},
    {"l":3,"c":"酸","zy":"ㄙㄨㄢ","bs":"酉","tot":14,"w":["酸味","酸甜","酸痛"],"tx":"體會酸、甜、苦、辣、鹹這人生五味"},
    {"l":3,"c":"辣","zy":"ㄌㄚˋ","bs":"辛","tot":14,"w":["辣椒","酸甜苦辣","麻辣"],"tx":"體會酸、甜、苦、辣、鹹這人生五味"},
    {"l":3,"c":"存","zy":"ㄘㄨㄣˊ","bs":"子","tot":6,"w":["存下來","點數存摺","存錢"],"tx":"而存下來的點數"},
    {"l":3,"c":"靠","zy":"ㄎㄠˋ","bs":"非","tot":15,"w":["靠自己","依靠","可靠"],"tx":"靠自己努力獲得機會"},
    {"l":3,"c":"獲","zy":"ㄏㄨㄛˋ","bs":"犬","tot":17,"w":["獲得","獲勝","不勞而獲"],"tx":"靠自己努力獲得機會"},
    {"l":3,"c":"態","zy":"ㄊㄞˋ","bs":"心","tot":14,"w":["態度","工作態度","姿態"],"tx":"讓孩子建立了……的工作態度"},
    {"l":3,"c":"與","zy":"ㄩˋ","bs":"臼","tot":14,"w":["參與","與會"],"tx":"人只要願意參與，事情就有『可能』"},
    {"l":3,"c":"支","zy":"ㄓ","bs":"支","tot":4,"w":["支持","支架","支付"],"tx":"從陪伴中得到支持"},
    {"l":3,"c":"未","zy":"ㄨㄟˋ","bs":"木","tot":5,"w":["未來","尚未","未必"],"tx":"讓未來充滿希望"},
    {"l":4,"c":"淺","zy":"ㄑㄧㄢˇ","bs":"水","tot":11,"w":["淺淺","深淺","淺顯"],"tx":"淺淺一彎"},
    {"l":4,"c":"搧","zy":"ㄕㄢ","bs":"手","tot":13,"w":["搧風","搧扇子"],"tx":"在山腳下喊熱搧風"},
    {"l":4,"c":"針","zy":"ㄓㄣ","bs":"金","tot":10,"w":["針葉","打針","指南針"],"tx":"細細的針葉密密"},
    {"l":4,"c":"縫","zy":"ㄈㄥˊ","bs":"糸","tot":17,"w":["縫製","縫衣服","縫補"],"tx":"在山頭上縫著暖衣"},
    {"l":4,"c":"嶼","zy":"ㄩˇ","bs":"山","tot":17,"w":["島嶼"],"tx":"訴說島嶼的故事"},
    {"l":4,"c":"峰","zy":"ㄈㄥ","bs":"山","tot":10,"w":["峰頂","山峰","高峰"],"tx":"峰頂的氣象站"},
    {"l":4,"c":"領","zy":"ㄌㄧㄥˇ","bs":"頁","tot":14,"w":["領受","帶領","領帶"],"tx":"領受太平洋第一道吹拂而來的風"},
    {"l":4,"c":"拂","zy":"ㄈㄨˊ","bs":"手","tot":8,"w":["吹拂","拂去"],"tx":"第一道吹拂而來的風"},
    {"l":4,"c":"頑","zy":"ㄨㄢˊ","bs":"頁","tot":13,"w":["頑皮","頑強"],"tx":"頑皮的風"},
    {"l":4,"c":"奏","zy":"ㄗㄡˋ","bs":"大","tot":9,"w":["吹奏","演奏","節奏"],"tx":"吹奏著多變的樂曲"},
    {"l":4,"c":"曲","zy":"ㄑㄩˇ","bs":"曰","tot":6,"w":["樂曲","歌曲","曲子"],"tx":"吹奏著多變的樂曲"},
    {"l":4,"c":"溪","zy":"ㄒㄧ","bs":"水","tot":13,"w":["小溪","溪水","溪流"],"tx":"每一條溪"},
    {"l":4,"c":"聆","zy":"ㄌㄧㄥˊ","bs":"耳","tot":11,"w":["聆聽"],"tx":"聆聽，翻唱"},
    {"l":4,"c":"翻","zy":"ㄈㄢ","bs":"羽","tot":18,"w":["翻唱","翻開","翻身"],"tx":"聆聽，翻唱玉山之歌"},
    {"l":5,"c":"困","zy":"ㄎㄨㄣˋ","bs":"口","tot":7,"w":["困難","困境","困住"],"tx":"克服種種困難"},
    {"l":5,"c":"舉","zy":"ㄐㄩˇ","bs":"臼","tot":17,"w":["舉重","舉起","舉手"],"tx":"成為舉重國手"},
    {"l":5,"c":"挑","zy":"ㄊㄧㄠˇ","bs":"手","tot":9,"w":["挑戰","挑選","挑食"],"tx":"勇於挑戰自我"},
    {"l":5,"c":"戰","zy":"ㄓㄢˋ","bs":"戈","tot":16,"w":["挑戰","作戰","戰爭"],"tx":"勇於挑戰自我"},
    {"l":5,"c":"爭","zy":"ㄓㄥ","bs":"爪","tot":8,"w":["爭光","爭取","競爭"],"tx":"努力為臺灣爭光"},
    {"l":5,"c":"佩","zy":"ㄆㄟˋ","bs":"人","tot":8,"w":["佩服","敬佩"],"tx":"讓我佩服不已"},
    {"l":5,"c":"斤","zy":"ㄐㄧㄣ","bs":"斤","tot":4,"w":["公斤","斤兩"],"tx":"體重不到六十公斤"},
    {"l":5,"c":"紀","zy":"ㄐㄧˋ","bs":"糸","tot":9,"w":["紀錄","年紀","紀念"],"tx":"打破世界紀錄"},
    {"l":5,"c":"震","zy":"ㄓㄣˋ","bs":"雨","tot":15,"w":["震驚","地震","震動"],"tx":"心中非常震驚"},
    {"l":5,"c":"竭","zy":"ㄐㄧㄝˊ","bs":"立","tot":14,"w":["竭盡全力","枯竭"],"tx":"竭盡全力"},
    {"l":5,"c":"棄","zy":"ㄑㄧˋ","bs":"木","tot":11,"w":["放棄","拋棄"],"tx":"不輕言放棄"},
    {"l":5,"c":"程","zy":"ㄔㄥˊ","bs":"禾","tot":12,"w":["過程","課程","路程"],"tx":"過程相當辛苦"},
    {"l":5,"c":"捐","zy":"ㄐㄩㄢ","bs":"手","tot":10,"w":["捐款","捐贈","捐血"],"tx":"把獎金捐給醫院"},
    {"l":5,"c":"驕","zy":"ㄐㄧㄠ","bs":"馬","tot":22,"w":["驕傲"],"tx":"令人驕傲的臺灣之光"},
    {"l":5,"c":"傲","zy":"ㄠˋ","bs":"人","tot":13,"w":["驕傲","傲慢"],"tx":"令人驕傲的臺灣之光"},
    {"l":6,"c":"尺","zy":"ㄔˇ","bs":"尸","tot":4,"w":["公尺","尺寸","直尺"],"tx":"一千九百三十九公尺"},
    {"l":6,"c":"亞","zy":"ㄧㄚˋ","bs":"二","tot":8,"w":["亞洲","亞軍"],"tx":"曾是亞洲第一長橋"},
    {"l":6,"c":"洲","zy":"ㄓㄡ","bs":"水","tot":9,"w":["亞洲","沙洲","五大洲"],"tx":"曾是亞洲第一長橋"},
    {"l":6,"c":"跨","zy":"ㄎㄨㄚˋ","bs":"足","tot":13,"w":["跨過","跨年","跨越"],"tx":"跨過濁水溪"},
    {"l":6,"c":"鋼","zy":"ㄍㄤ","bs":"金","tot":16,"w":["鋼鐵","鋼琴","鋼拱"],"tx":"不怕挑戰的鋼鐵紅龍"},
    {"l":6,"c":"護","zy":"ㄏㄨˋ","bs":"言","tot":21,"w":["保護","守護","愛護"],"tx":"接受它的保護"},
    {"l":6,"c":"層","zy":"ㄘㄥˊ","bs":"尸","tot":15,"w":["樓層","兩層樓","層次"],"tx":"約兩層樓高"},
    {"l":6,"c":"鈔","zy":"ㄔㄠ","bs":"金","tot":12,"w":["紙鈔","鈔票"],"tx":"以前發行的紙鈔"},
    {"l":6,"c":"仍","zy":"ㄖㄥˊ","bs":"人","tot":4,"w":["仍然","仍是","仍舊"],"tx":"但仍是西螺最「紅」的地標"},
    {"l":6,"c":"標","zy":"ㄅㄧㄠ","bs":"木","tot":15,"w":["地標","目標","標準"],"tx":"西螺最「紅」的地標"},
    {"l":6,"c":"融","zy":"ㄖㄨㄥˊ","bs":"虫","tot":16,"w":["金融","融化","融合"],"tx":"這座金融大樓"},
    {"l":6,"c":"仰","zy":"ㄧㄤˇ","bs":"人","tot":6,"w":["仰望","敬仰","仰頭"],"tx":"人們仰望的臺灣驕傲"},
    {"l":6,"c":"內","zy":"ㄋㄟˋ","bs":"入","tot":4,"w":["內部","室內","內容"],"tx":"大樓的內部"},
    {"l":6,"c":"俯","zy":"ㄈㄨˇ","bs":"人","tot":10,"w":["俯視","俯瞰"],"tx":"總是靜靜俯視著街道"},
    {"l":6,"c":"煙","zy":"ㄧㄢ","bs":"火","tot":13,"w":["煙火","炊煙","煙霧"],"tx":"每年跨年煙火"},
    {"l":7,"c":"育","zy":"ㄩˋ","bs":"肉","tot":7,"w":["戶外教育","教育","體育"],"tx":"終於到了戶外教育日"},
    {"l":7,"c":"晴","zy":"ㄑㄧㄥˊ","bs":"日","tot":12,"w":["晴朗","晴天","放晴"],"tx":"但我的心情很晴朗"},
    {"l":7,"c":"陶","zy":"ㄊㄠˊ","bs":"阜","tot":11,"w":["陶器","陶土","陶瓷"],"tx":"分別介紹陶器、玉石、藍染等藝術品"},
    {"l":7,"c":"目","zy":"ㄇㄨˋ","bs":"目","tot":5,"w":["目不轉睛","題目","目標"],"tx":"樣式獨特，令人目不轉睛"},
    {"l":7,"c":"芒","zy":"ㄇㄤˊ","bs":"艸","tot":7,"w":["光芒","芒果","芒草"],"tx":"清透的琉璃閃著七彩光芒"},
    {"l":7,"c":"返","zy":"ㄈㄢˇ","bs":"辵","tot":8,"w":["流連忘返","返回","往返"],"tx":"讓我流連忘返"},
    {"l":7,"c":"劇","zy":"ㄐㄩˋ","bs":"刀","tot":15,"w":["劇場","戲劇","劇本"],"tx":"我們到劇場觀賞"},
    {"l":7,"c":"斗","zy":"ㄉㄡˇ","bs":"斗","tot":4,"w":["翻跟斗","北斗七星","斗笠"],"tx":"又唱又跳、翻跟斗"},
    {"l":7,"c":"索","zy":"ㄙㄨㄛˇ","bs":"糸","tot":10,"w":["鋼索","繩索","探索"],"tx":"還有人走在細細的鋼索上"},
    {"l":7,"c":"禁","zy":"ㄐㄧㄣ","bs":"示","tot":13,"w":["不禁","禁不住"],"tx":"大家不禁為他捏一把冷汗"},
    {"l":7,"c":"渡","zy":"ㄉㄨˋ","bs":"水","tot":12,"w":["渡船頭","渡河","橫渡"],"tx":"我們到渡船頭坐木船遊河"},
    {"l":7,"c":"念","zy":"ㄋㄧㄢˋ","bs":"心","tot":8,"w":["紀念品","想念","念書"],"tx":"大家各自挑著喜歡的紀念品"},
    {"l":7,"c":"麵","zy":"ㄇㄧㄢˋ","bs":"麥","tot":20,"w":["捏麵人","麵包","麵條"],"tx":"有人買了五顏六色的捏麵人"},
    {"l":7,"c":"統","zy":"ㄊㄨㄥˇ","bs":"糸","tot":11,"w":["傳統","統一","總統"],"tx":"讓我看到許多傳統文化"},
    {"l":7,"c":"值","zy":"ㄓˊ","bs":"人","tot":10,"w":["值得","價值","值日生"],"tx":"宜蘭傳藝園區值得細細品味"},
    {"l":8,"c":"陣","zy":"ㄓㄣˋ","bs":"阜","tot":10,"w":["陣陣","一陣風","陣雨"],"tx":"響聲陣陣"},
    {"l":8,"c":"龐","zy":"ㄆㄤˊ","bs":"广","tot":19,"w":["臉龐","龐大"],"tx":"親到天空的臉龐"},
    {"l":8,"c":"挺","zy":"ㄊㄧㄥˇ","bs":"手","tot":10,"w":["挺起腰","挺直","抬頭挺胸"],"tx":"踮起腳尖，挺起腰"},
    {"l":8,"c":"披","zy":"ㄆㄧ","bs":"手","tot":8,"w":["披下來","披風","披肩"],"tx":"一披下來，就遮住天空"},
    {"l":8,"c":"絲","zy":"ㄙ","bs":"糸","tot":12,"w":["冷絲絲","絲瓜","絲線"],"tx":"冰涼涼、冷絲絲"},
    {"l":8,"c":"散","zy":"ㄙㄢˋ","bs":"攴","tot":12,"w":["一散千里","散步","散開"],"tx":"一散千里……"},
    {"l":8,"c":"嚇","zy":"ㄒㄧㄚˋ","bs":"口","tot":17,"w":["嚇一跳","驚嚇","嚇人"],"tx":"嚇得大地一下溼了眼眶"},
    {"l":8,"c":"板","zy":"ㄅㄢˇ","bs":"木","tot":8,"w":["滑雪板","黑板","木板"],"tx":"最愛滑雪板"},
    {"l":8,"c":"里","zy":"ㄌㄧˇ","bs":"里","tot":7,"w":["一散千里","公里","里長"],"tx":"一散千里……"},
    {"l":8,"c":"眶","zy":"ㄎㄨㄤ","bs":"目","tot":11,"w":["眼眶","熱淚盈眶"],"tx":"嚇得大地一下溼了眼眶"},
    {"l":8,"c":"辮","zy":"ㄅㄧㄢˋ","bs":"糸","tot":20,"w":["辮子","髮辮"],"tx":"一條一條長辮子"},
    {"l":8,"c":"乘","zy":"ㄔㄥˊ","bs":"丿","tot":10,"w":["乘著","乘客","乘法"],"tx":"乘著風搖"},
    {"l":8,"c":"踮","zy":"ㄉㄧㄢˋ","bs":"足","tot":15,"w":["踮起腳尖","踮腳"],"tx":"踮起腳尖，挺起腰"},
    {"l":9,"c":"促","zy":"ㄘㄨˋ","bs":"人","tot":9,"w":["急促","短促","催促"],"tx":"清亮而急促的叫聲"},
    {"l":9,"c":"振","zy":"ㄓㄣˋ","bs":"手","tot":10,"w":["振動","振作","振翅"],"tx":"牠快速振動微微張開的雙翅"},
    {"l":9,"c":"碎","zy":"ㄙㄨㄟˋ","bs":"石","tot":13,"w":["碎步","碎片","破碎"],"tx":"雙腳碎步走動"},
    {"l":9,"c":"者","zy":"ㄓㄜˇ","bs":"老","tot":8,"w":["舞者","作者","讀者"],"tx":"像林間的舞者"},
    {"l":9,"c":"偶","zy":"ㄡˇ","bs":"人","tot":11,"w":["求偶","偶爾","木偶"],"tx":"白頭翁的求偶季節"},
    {"l":9,"c":"褐","zy":"ㄏㄜˊ","bs":"衣","tot":14,"w":["黃褐色","褐色","深褐色"],"tx":"一個黃褐色的鳥巢"},
    {"l":9,"c":"巧","zy":"ㄑㄧㄠˇ","bs":"工","tot":5,"w":["巧克力色","巧克力","巧妙"],"tx":"帶著巧克力色斑點的蛋"},
    {"l":9,"c":"塑","zy":"ㄙㄨˋ","bs":"土","tot":13,"w":["塑膠","塑膠袋","雕塑"],"tx":"一條細長的塑膠碎片"},
    {"l":9,"c":"凶","zy":"ㄒㄩㄥ","bs":"凵","tot":4,"w":["很凶","凶猛","凶巴巴"],"tx":"阿白變得很凶"},
    {"l":9,"c":"繞","zy":"ㄖㄠˋ","bs":"糸","tot":18,"w":["繞圈","繞路","圍繞"],"tx":"一邊在空中繞圈"},
    {"l":9,"c":"衝","zy":"ㄔㄨㄥ","bs":"行","tot":15,"w":["衝下來","衝刺","衝浪"],"tx":"好像隨時要衝下來啄我"},
    {"l":9,"c":"雷","zy":"ㄌㄟˊ","bs":"雨","tot":13,"w":["雷池","打雷","雷聲"],"tx":"不敢越雷池一步"},
    {"l":9,"c":"牌","zy":"ㄆㄞˊ","bs":"片","tot":12,"w":["招牌","牌子","撲克牌"],"tx":"唱回招牌三連音"},
    {"l":9,"c":"豐","zy":"ㄈㄥ","bs":"豆","tot":18,"w":["豐滿","豐富","豐收"],"tx":"長出豐滿的羽毛"},
    {"l":9,"c":"擾","zy":"ㄖㄠˇ","bs":"手","tot":18,"w":["擾人","打擾","干擾"],"tx":"少了擾人的「鬧鐘」"},
    {"l":10,"c":"妞","zy":"ㄋㄧㄡ","bs":"女","tot":7,"w":["鼠妞","小妞"],"tx":"他的女兒鼠妞很漂亮"},
    {"l":10,"c":"郎","zy":"ㄌㄤˊ","bs":"邑","tot":9,"w":["鼠郎","新郎","牛郎"],"tx":"今晚鼠妞嫁鼠郎"},
    {"l":10,"c":"丈","zy":"ㄓㄤˋ","bs":"一","tot":3,"w":["丈夫","姑丈","姨丈"],"tx":"為了幫她找個好丈夫"},
    {"l":10,"c":"哄","zy":"ㄏㄨㄥ","bs":"口","tot":9,"w":["鬧哄哄","哄堂大笑"],"tx":"臺下鬧哄哄"},
    {"l":10,"c":"眾","zy":"ㄓㄨㄥˋ","bs":"目","tot":11,"w":["眾鼠","觀眾","眾人"],"tx":"眾鼠拍手叫好"},
    {"l":10,"c":"羞","zy":"ㄒㄧㄡ","bs":"羊","tot":11,"w":["害羞","羞答答","怕羞"],"tx":"眼睛卻害羞的看向臺下的鼠郎"},
    {"l":10,"c":"強","zy":"ㄑㄧㄤˊ","bs":"弓","tot":11,"w":["最強","強大","堅強"],"tx":"我們得找個最強的女婿才行"},
    {"l":10,"c":"嫁","zy":"ㄐㄧㄚˋ","bs":"女","tot":13,"w":["嫁給","出嫁","嫁衣"],"tx":"我們想把女兒嫁給你"},
    {"l":10,"c":"架","zy":"ㄐㄧㄚˋ","bs":"木","tot":9,"w":["招架不住","書架","衣架"],"tx":"連烏雲都招架不住呢"},
    {"l":10,"c":"初","zy":"ㄔㄨ","bs":"衣","tot":7,"w":["初三","年初","當初"],"tx":"年初三，早上床"},
    {"l":10,"c":"丟","zy":"ㄉㄧㄡ","bs":"一","tot":6,"w":["丟了","丟掉","丟球"],"tx":"我要丟了"},
    {"l":10,"c":"既","zy":"ㄐㄧˋ","bs":"无","tot":9,"w":["既然","既快又好"],"tx":"既然你們兩情相悅，就祝福你們吧"},
    {"l":10,"c":"轎","zy":"ㄐㄧㄠˋ","bs":"車","tot":19,"w":["花轎","轎子","轎車"],"tx":"隨著花轎隊伍出嫁去"},
    {"l":10,"c":"隊","zy":"ㄉㄨㄟˋ","bs":"阜","tot":12,"w":["隊伍","排隊","球隊"],"tx":"隨著花轎隊伍出嫁去"},
    {"l":10,"c":"伍","zy":"ㄨˇ","bs":"人","tot":6,"w":["隊伍","入伍","落伍"],"tx":"隨著花轎隊伍出嫁去"},
    {"l":11,"c":"婆","zy":"ㄆㄛˊ","bs":"女","tot":11,"w":["婆婆","老婆婆","外婆"],"tx":"豆粥婆婆"},
    {"l":11,"c":"頰","zy":"ㄐㄧㄚˊ","bs":"頁","tot":16,"w":["齒頰留香","臉頰"],"tx":"齒頰留香"},
    {"l":11,"c":"陰","zy":"ㄧㄣ","bs":"阜","tot":11,"w":["陰森森","陰天","陰涼"],"tx":"陰森森的虎牙"},
    {"l":11,"c":"血","zy":"ㄒㄧㄝˇ","bs":"血","tot":6,"w":["面無血色","流血","血液"],"tx":"面無血色"},
    {"l":11,"c":"哀","zy":"ㄞ","bs":"口","tot":9,"w":["苦苦哀求","悲哀","哀傷"],"tx":"苦苦哀求"},
    {"l":11,"c":"嘗","zy":"ㄔㄤˊ","bs":"口","tot":14,"w":["品嘗","嘗試","嘗一嘗"],"tx":"品嘗熱呼呼的豆粥"},
    {"l":11,"c":"蓆","zy":"ㄒㄧˊ","bs":"艸","tot":14,"w":["草蓆","涼蓆","竹蓆"],"tx":"痛得在草蓆上直跳腳"},
    {"l":11,"c":"栗","zy":"ㄌㄧˋ","bs":"木","tot":10,"w":["栗子","糖炒栗子"],"tx":"蛋和栗子"},
    {"l":11,"c":"橫","zy":"ㄏㄥˋ","bs":"木","tot":16,"w":["蠻橫","強橫"],"tx":"比我們還橫"},
    {"l":11,"c":"蟹","zy":"ㄒㄧㄝˋ","bs":"虫","tot":19,"w":["藍蟹","螃蟹"],"tx":"藍蟹們紛紛爬出水缸"},
    {"l":11,"c":"缸","zy":"ㄍㄤ","bs":"缶","tot":9,"w":["水缸","泡菜缸","魚缸"],"tx":"藍蟹們紛紛爬出水缸"},
    {"l":11,"c":"漆","zy":"ㄑㄧ","bs":"水","tot":14,"w":["黑漆漆","油漆"],"tx":"屋內黑漆漆"},
    {"l":11,"c":"黏","zy":"ㄋㄧㄢˊ","bs":"黍","tot":17,"w":["黏答答","黏土","黏貼"],"tx":"黏答答"},
    {"l":11,"c":"痛","zy":"ㄊㄨㄥˋ","bs":"疒","tot":12,"w":["好痛","頭痛","痛苦"],"tx":"痛得在草蓆上直跳腳"},
    {"l":11,"c":"拚","zy":"ㄆㄢˋ","bs":"手","tot":8,"w":["拚命","打拚"],"tx":"拚命奔逃"},
    {"l":12,"c":"貧","zy":"ㄆㄧㄣˊ","bs":"貝","tot":11,"w":["貧苦","貧窮","貧困"],"tx":"住著一對貧苦的老夫妻"},
    {"l":12,"c":"妻","zy":"ㄑㄧ","bs":"女","tot":8,"w":["夫妻","妻子"],"tx":"住著一對貧苦的老夫妻"},
    {"l":12,"c":"茫","zy":"ㄇㄤˊ","bs":"艸","tot":10,"w":["白茫茫","茫然","迷茫"],"tx":"消失在白茫茫的風雪中"},
    {"l":12,"c":"算","zy":"ㄙㄨㄢˋ","bs":"竹","tot":14,"w":["打算","計算","算術"],"tx":"打算先到山腳下的村子碰運氣"},
    {"l":12,"c":"祈","zy":"ㄑㄧˊ","bs":"示","tot":8,"w":["祈求","祈禱","祈福"],"tx":"他便向地藏祈求好運"},
    {"l":12,"c":"繼","zy":"ㄐㄧˋ","bs":"糸","tot":20,"w":["繼續","繼承"],"tx":"接著，又繼續趕路"},
    {"l":12,"c":"續","zy":"ㄒㄩˋ","bs":"糸","tot":21,"w":["繼續","連續","陸續"],"tx":"接著，又繼續趕路"},
    {"l":12,"c":"宜","zy":"ㄧˊ","bs":"宀","tot":8,"w":["便宜","適宜","宜蘭"],"tx":"便宜又耐用的斗笠"},
    {"l":12,"c":"耐","zy":"ㄋㄞˋ","bs":"而","tot":9,"w":["耐用","耐心","忍耐"],"tx":"便宜又耐用的斗笠"},
    {"l":12,"c":"離","zy":"ㄌㄧˊ","bs":"隹","tot":19,"w":["離開","距離","分離"],"tx":"老爺爺失望的離開"},
    {"l":12,"c":"傍","zy":"ㄅㄤ","bs":"人","tot":12,"w":["傍晚"],"tx":"直到傍晚，都沒賣出一頂斗笠"},
    {"l":12,"c":"隱","zy":"ㄧㄣˇ","bs":"阜","tot":17,"w":["隱約","隱藏","隱形"],"tx":"隱約聽到有人說著"},
    {"l":12,"c":"託","zy":"ㄊㄨㄛ","bs":"言","tot":10,"w":["託福","拜託","委託"],"tx":"託老爺爺的福"},
    {"l":12,"c":"納","zy":"ㄋㄚˋ","bs":"糸","tot":10,"w":["笑納","接納","容納"],"tx":"門外這些東西請笑納"},
    {"l":12,"c":"漸","zy":"ㄐㄧㄢˋ","bs":"水","tot":14,"w":["漸漸","逐漸"],"tx":"遠處漸漸消失的身影"}
  ];
  CHARS.forEach(function (c) { cards.push({ id: 'cn:' + c.c, s: 'cn', u: 'cn' + c.l, type: 'write', c: c.c, zy: c.zy, bs: c.bs, tot: c.tot, w: c.w, tx: c.tx }); });

  // 國語：改錯字。把各課頁面列的形近字放進課文句子，點出寫錯的字（「紀錄／記錄」兩種寫法都常見，不出）
  var LOOK = [
    [1,"漫","慢","浪漫的藝術家"],
    [1,"繁","緊","繁華墨綠"],
    [1,"墨","黑","繁華墨綠"],
    [1,"姿","資","最多采多姿的時節"],
    [1,"幅","福","像一幅風景畫"],
    [1,"氣","棄","家裡充滿了藝術氣息"],
    [2,"汽","氣","被汽車撞倒"],
    [2,"燙","湯","先將新鮮排骨燙過"],
    [2,"換","喚","再換水，煮出精華"],
    [2,"菜","彩","最後，放入青菜"],
    [2,"矯","橋","我做了牙齒矯正"],
    [2,"濃","農","濃濃的排骨粥"],
    [3,"式","武","一間蘋果綠的日式建築"],
    [3,"士","土","在一群熱心人士的努力下"],
    [3,"獲","穫","靠自己努力獲得機會"],
    [3,"支","友","從陪伴中得到支持"],
    [4,"淺","錢","淺淺一彎"],
    [4,"針","汁","細細的針葉密密"],
    [4,"嶼","與","訴說島嶼的故事"],
    [4,"峰","蜂","峰頂的氣象站"],
    [4,"領","頑","領受太平洋第一道吹拂而來的風"],
    [4,"頑","領","頑皮的風"],
    [5,"困","因","克服種種困難"],
    [5,"爭","掙","努力為臺灣爭光"],
    [5,"震","雲","心中非常震驚"],
    [5,"棄","氣","不輕言放棄"],
    [6,"尺","戶","一千九百三十九公尺"],
    [6,"護","獲","接受它的保護"],
    [6,"層","曾","約兩層樓高"],
    [6,"標","飄","西螺最「紅」的地標"],
    [6,"仰","迎","人們仰望的臺灣驕傲"],
    [7,"晴","睛","但我的心情很晴朗"],
    [7,"陶","淘","傳習所分別介紹陶器"],
    [7,"渡","度","我們到渡船頭坐木船遊河"],
    [7,"念","忘","挑著喜歡的紀念品"],
    [7,"值","直","值得細細品味"],
    [8,"辮","辦","一條一條長辮子"],
    [8,"眶","框","嚇得大地一下溼了眼眶"],
    [8,"披","坡","一披下來，就遮住天空"],
    [8,"乘","乖","乘著風搖"],
    [9,"褐","渴","一個黃褐色的鳥巢"],
    [9,"促","捉","清亮而急促的叫聲"],
    [9,"偶","遇","白頭翁的求偶季節"],
    [9,"碎","翠","雙腳碎步走動"],
    [10,"嫁","稼","我們想把女兒嫁給你"],
    [10,"架","駕","連烏雲都招架不住呢"],
    [10,"既","即","既然你們兩情相悅"],
    [10,"轎","驕","隨著花轎隊伍出嫁去"],
    [12,"貧","貪","住著一對貧苦的老夫妻"],
    [12,"傍","旁","直到傍晚，都沒賣出一頂斗笠"],
    [12,"隱","穩","隱約聽到有人說著"],
    [12,"宜","宣","便宜又耐用的斗笠"],
    [11,"血","皿","面無血色"],
    [11,"哀","衷","苦苦哀求"],
    [11,"嘗","當","品嘗熱呼呼的豆粥"],
    [11,"頰","峽","齒頰留香"],
    [7,"斗","抖","老爺爺要去市場賣斗笠"],
    [7,"芒","茫","琉璃閃著七彩光芒"],
    [7,"索","牽","沿著月河索橋前進"],
    [7,"返","反","太好玩了，讓我們流連忘返"],
    [7,"育","肖","這裡有許多傳統技藝的教育"],
    [8,"嚇","赫","嚇得大地一下溼了眼眶"],
    [8,"踮","店","小青草踮起腳尖"],
    [8,"板","版","滑雪板滑出長辮子"],
    [8,"陣","陳","陣陣雷聲傳過來"],
    [9,"豐","豔","羽毛變得更加豐滿"],
    [9,"振","侲","雙翅振動的樣子"],
    [9,"雷","電","尾聲像雷鳴一般"],
    [9,"褐","偈","黃褐色的羽毛好漂亮"],
    [9,"塑","朔","塑膠袋飛到樹上"],
    [10,"羞","差","鼠妞羞答答的不敢說話"],
    [10,"丟","去","垃圾不可以亂丟"],
    [10,"丈","仗","鼠爸對丈母娘說"],
    [11,"哀","衰","婆婆哀求老虎不要吃她"],
    [11,"橫","璜","蠻橫的老虎不講道理"],
    [11,"缸","扛","婆婆把豆子放進水缸"],
    [11,"蓆","席","婆婆坐在草蓆上"],
    [12,"託","托","託老爺爺的福"],
    [12,"宜","誼","這個斗笠既便宜又實用"],
    [12,"算","莧","老爺爺打算去賣斗笠"],
    [12,"祈","析","老婆婆祈求平安"],
    [12,"納","吶","請你笑納這份禮物"]
  ];
  // 換過 id 的卡：舊 id → 新 id。排程載入進度時會把舊紀錄接到新 id，孩子的進度才不會重來。
  // 改錯字卡原本的 id 是 'cnx:正確的字'，2026/11/10 改成 'cnx課次:正確的字:形近字'。
  var RENAMED = {};
  LOOK.forEach(function (x) {
    var k = x[3].indexOf(x[1]), wrong = x[3].slice(0, k) + x[2] + x[3].slice(k + 1);
    if (!RENAMED['cnx:' + x[1]]) RENAMED['cnx:' + x[1]] = 'cnx' + x[0] + ':' + x[1] + ':' + x[2];
    cards.push({ id: 'cnx' + x[0] + ':' + x[1] + ':' + x[2], s: 'cn', u: 'cn' + x[0], type: 'spot', label: '改錯字：' + x[1], q: '這句話有一個<b>錯字</b>，把它點出來。', parts: wrong.split(''), bad: k,
      fix: '「' + x[2] + '」要改成「<b>' + x[1] + '</b>」：' + x[3], ex: '「' + x[1] + '」和「' + x[2] + '」長得很像，要看清楚。' });
  });

  // 國語考卷錯題（第二次評量，第 5～8 課）：考卷上寫錯、漏字或可能被扣分的地方。這些卡標 must，一定要先複習。
  // 找漏字：[id, 題型名稱, [把句子切成幾段], 漏字的那一段, 正確寫法, 說明]
  [['mu-miss', '找漏字：目不轉睛', ['他目轉睛的', '看著', '平板，', '叫他也沒聽到。'], 0, '「目轉睛」少了「不」，要寫成「<b>目不轉睛</b>」：他目不轉睛的看著平板，叫他也沒聽到。', '目不轉睛：眼睛一動也不動，看得很專心。造句寫完要再唸一遍，檢查有沒有漏字。'],
   ['chu-miss', '找漏字：除了……更……', ['他了是班長，', '更是', '大家的', '好朋友。'], 0, '少了「除」，要寫成「<b>除了</b>是班長」：他除了是班長，更是大家的好朋友。', '「除了……更……」的「除了」和「更」都要寫出來。寫完再唸一遍。']
  ].forEach(function (x) {
    cards.push({ id: 'cnq:' + x[0], s: 'cn', u: 'cnq', type: 'spot', must: true, label: x[1], q: '這句話<b>漏了一個字</b>，漏在哪一段？把它點出來。', parts: x[2], bad: x[3], fix: x[4], ex: x[5] });
  });
  // 選擇題：[id, 題型名稱, 題目, [選項], 正確答案的位置, 說明]
  [['mu-pick', '語詞：目不轉睛', '下面哪一個語詞寫對了？', ['目不轉睛', '目不轉晴', '目轉睛'], 0, '<b>目不轉睛</b>有四個字，不能漏掉「不」。「睛」是眼睛的睛（目部），「晴」是晴天的晴（日部）。'],
   ['chu-pick', '句型：除了……更……', '用「除了……更……」造句，哪一句寫對了？', ['妹妹除了會唱歌，更會跳舞。', '妹妹除了會唱歌，會跳舞。', '妹妹了會唱歌，更會跳舞。'], 0, '「除了」和「更」兩個都要有，一個字都不能漏。'],
   ['not-fit', '題目問「不適合」', '操場上擠滿了來看表演的人。下面哪一個語詞<b>不適合</b>用來形容？', ['三三兩兩', '人山人海', '水洩不通'], 0, '題目問的是「<b>不</b>適合」。三三兩兩是人很少、零零散散；人山人海、水洩不通都是人很多。看到「不」「錯誤」，先圈起來再選。'],
   ['sansan', '語詞：三三兩兩', '「三三兩兩」是什麼意思？', ['人不多，零零散散的', '人很多，擠得走不動', '大家排成三排'], 0, '三三兩兩：三個、兩個在一起，形容人很少、零零散散。人很多要用人山人海、水洩不通。'],
   ['wanren', '語詞：萬人空巷', '「萬人空巷」是形容什麼？', ['大家都跑出來參加，非常熱鬧', '巷子裡沒有人，很冷清', '巷子很長，住了很多人'], 0, '大家都出門去看熱鬧，巷子才會空空的。所以「萬人空巷」是形容<b>人很多、很熱鬧</b>，不是冷清。'],
   ['which-wrong', '題目問「錯誤」', '黃色小鴨以前來過臺灣，這次回到高雄的愛河灣，還搭配燈會一起展出。<br>下面哪一個說法是<b>錯誤</b>的？', ['這是黃色小鴨第一次來臺灣', '這次展出的地點在愛河灣', '這次搭配燈會展出'], 0, '題目問的是「<b>錯誤</b>」的。文章說「以前來過臺灣」，所以不是第一次。另外兩句和文章一樣，是對的，不能選。'],
   ['piao', '造詞：飄', '「票」加「風」是「飄」。用「飄」造詞，哪一個是完整的語詞？', ['飄動', '飄下', '飄了'], 0, '飄動、飄揚、飄落都是完整的語詞。「飄下」「飄了」話還沒說完（要說成「飄下來」「飄走了」），造詞不要這樣寫。']
  ].forEach(function (x) {
    cards.push({ id: 'cnq:' + x[0], s: 'cn', u: 'cnq', type: 'pick', must: true, label: x[1], q: x[2], opts: x[3], ai: x[4], ex: x[5] });
  });

  // 國語評量錯題（2026/12/01 講義式評量，第 7～9 課和第二次成績考查）：她寫錯的地方，做成自己出的同類型題目（不是評量原題）。標 must。
  // 她最常錯的是：仿寫和造句（漏字、句型沒照格式）、同音字／形近字、題目問「不能」「不同」、閱讀要回文章找線索。
  [['de-miss', '找漏字：的', ['這張圖', '是全班', '最漂亮', '一張。'], 2, '少了「的」，要寫成「<b>最漂亮的</b>一張」：這張圖是全班最漂亮的一張。', '照樣寫句子的時候，「的」最容易漏掉。寫完要再念一遍。'],
   ['wulun-miss', '找漏字：無論', ['他論是跳繩，', '還是跑步，', '都', '很厲害。'], 0, '少了「無」，要寫成「<b>無論</b>是跳繩」：他無論是跳繩，還是跑步，都很厲害。', '「無論是……還是……都……」三個地方都要寫出來。寫完再念一遍。']
  ].forEach(function (x) {
    cards.push({ id: 'cnq2:' + x[0], s: 'cn', u: 'cnq2', type: 'spot', must: true, label: x[1], q: '這句話<b>漏了一個字</b>，漏在哪一段？把它點出來。', parts: x[2], bad: x[3], fix: x[4], ex: x[5] });
  });
  var SNOW = '<span class="dsent">小雪人站在院子裡等朋友。夜裡雪越下越大，一層一層蓋在他身上。早上，院子裡只剩下一座白白的小山丘。</span><br>';
  [['suo-zy', '注音：索', '「鋼<b>索</b>」的「索」注音是哪一個？', ['ㄙㄨㄛˇ（三聲）', 'ㄙㄨㄛˋ（四聲）', 'ㄙㄨㄛˊ（二聲）'], 0, '鋼索、繩索、探索的「索」都念 <b>ㄙㄨㄛˇ</b>（三聲）。'],
   ['qiao-zy', '注音：巧', '「<b>巧</b>妙」的「巧」注音是哪一個？', ['ㄑㄧㄠˇ', 'ㄎㄧㄠˇ', 'ㄑㄧㄠˊ'], 0, '巧妙、巧克力的「巧」念 <b>ㄑㄧㄠˇ</b>，聲母是ㄑ，不是ㄎ。'],
   ['jin-mean', '字義：不禁的禁', '「聽到這個笑話，大家不<b>禁</b>笑了出來。」這個「禁」是什麼意思？', ['忍住、受得住', '不准、制止', '關起來'], 0, '「不禁」是「忍不住」，這裡的「禁」念 ㄐㄧㄣ，是忍住、受得住。「禁止」的「禁」念 ㄐㄧㄣˋ，才是不准。'],
   ['sense', '題目問「不同」：感官', '下面哪一句用的<b>感官</b>，和其他兩句<b>不同</b>？', ['遠處傳來咚咚咚的鼓聲。', '街上掛滿了一個個紅燈籠。', '琉璃在燈光下閃著七彩光芒。'], 0, '紅燈籠、七彩光芒都是用眼睛看到的（視覺）；鼓聲是用耳朵聽到的（聽覺）。題目要找的是「不同」的那一句。'],
   ['youyou', '照樣寫短語', '照樣寫短語：「跟著音樂｜又唱又跳」。下面哪一個也是這樣的寫法？', ['隨著鼓聲又叫又笑', '隨著鼓聲很開心', '又叫又笑的鼓聲'], 0, '前面是「跟著什麼」，後面是「又……又……」兩個動作：隨著鼓聲｜又叫又笑。'],
   ['zui-shi', '句型：最……是……', '用「最……是……」造句，哪一句寫對了？', ['這次旅行最難忘的是坐木船遊河。', '這次旅行最難忘坐木船遊河。', '這次旅行是坐木船最遊河。'], 0, '「最」後面先說哪一方面（最難忘的、最喜歡的），「是」後面再說答案，兩個都要有。'],
   ['zuishao', '同音字：最少', '「這幅畫最＿也要一百萬元。」空格是哪一個字？', ['少', '小', '稍'], 0, '說數量、價錢「至少」要多少，用「最<b>少</b>」。「最小」是說大小。'],
   ['biyu', '照樣寫句子：比喻', '「夜晚的眼睛是天上的星星。」這句話把星星比喻成夜晚的眼睛。下面哪一句也是這種寫法？', ['春天的腳步是輕輕的微風。', '弟弟的書包是藍色的。', '開心的時光是很好的。'], 0, '這種句子是「（誰）的（東西）是（哪裡）的（東西）」：前後都是「東西」，把後面的比喻成前面的。「藍色的」「很好的」只是在形容，不是比喻。'],
   ['ban', '形近字：瓣、辮', '「櫻花的花＿一片一片飄下來。」空格是哪一個字？', ['瓣', '辮', '辦'], 0, '花<b>瓣</b>的中間是「瓜」；<b>辮</b>子的中間是「糹」；<b>辦</b>法的中間是「力」。'],
   ['xiangkuang', '同音字：相框', '「我把全家的照片放進＿框裡。」空格是哪一個字？', ['相', '像', '想'], 0, '放「相片」的框叫<b>相框</b>。「像」是好像、畫像的像。'],
   ['cheng', '同音字：搭乘', '「我們要搭＿公車去動物園。」空格是哪一個字？', ['乘', '程', '城'], 0, '<b>搭乘</b>、乘客、乘著風，都是這個「乘」。「程」是路程、行程的程。'],
   ['jinyi', '意思相近的語詞', '「頭髮」和下面哪一個語詞的意思最接近？', ['髮絲', '髮夾', '梳子'], 0, '髮絲就是一根一根的頭髮，意思相近。髮夾、梳子是用在頭髮上的東西。'],
   ['snow-why', '閱讀：回文章找答案', SNOW + '小雪人為什麼不見了？', ['被大雪蓋住了', '太陽出來，融化了', '自己走回家了'], 0, '答案要回到短文裡找：雪「一層一層蓋在他身上」，最後只剩下小山丘，所以是被雪蓋住了。短文沒有說太陽出來，不能用自己猜的。'],
   ['snow-not', '題目問「不能」', SNOW + '下面哪一個語詞<b>不能</b>用來形容等不到朋友的小雪人？', ['心滿意足', '孤單', '失望'], 0, '題目問的是「<b>不能</b>」。等不到朋友會覺得孤單、失望；心滿意足是很滿足，不適合。'],
   ['card-bird', '閱讀：看特徵再回答', '<span class="dsent">資料卡　俗名：青笛仔。特徵：眼睛周圍有一圈白色，身體是黃綠色，喜歡吃花蜜和小果實。</span><br>這張資料卡介紹的是哪一種動物？', ['綠繡眼', '青竹絲', '青蛙'], 0, '不能只看名字裡有「青」就選。看特徵：眼睛周圍一圈白、吃花蜜和果實，是小鳥<b>綠繡眼</b>。青竹絲是蛇，不吃花蜜。']
  ].forEach(function (x) {
    cards.push({ id: 'cnq2:' + x[0], s: 'cn', u: 'cnq2', type: 'pick', must: true, label: x[1], q: x[2], opts: x[3], ai: x[4], ex: x[5] });
  });

  // 作業和小考錯題（2026/11/20～12/09 的作業、隨堂測驗、第 8 課考卷）：她寫錯的字和格式，做成自己出的同類型題目（不是原題）。標 must。
  // 這一批最常錯的是：同音字和形近字（戴／載、板／版、辦／辨／辮、得／的）、漏字、沒有照題目指定的語詞或格式寫。
  [['daiyue', '改錯字：披星戴月', ['爸爸每天', '披星載月', '地工作，', '非常辛苦。'], 1, '要寫成「披星<b>戴</b>月」。', '「戴」是把東西放在頭上、身上（戴帽子）；「載」是用車、船裝東西（載貨）。披星戴月是頭上頂著星星和月亮，形容很早出門、很晚才回家。'],
   ['yangyu', '改錯字：養育', ['爸媽', '辛苦地', '養孝我們', '長大。'], 2, '要寫成「養<b>育</b>我們」。', '「養育」是照顧、教養孩子。「孝」是孝順，是孩子對長輩的心意。寫完用意思檢查一遍：爸媽對孩子是「養育」。'],
   ['guban', '改錯字：古板', ['爺爺的想法', '有點古版，', '不太喜歡', '新東西。'], 1, '要寫成「古<b>板</b>」。', '「古板」是想法守舊、不肯改變，用木板的「板」。「版」用在出版、版本、版畫。'],
   ['renao', '改錯字：熱鬧', ['過年的時候，', '街上人來人往，', '十分樂鬧。'], 2, '要寫成「<b>熱</b>鬧」。', '人很多、很有活力叫「熱鬧」。「樂」是快樂，沒有「樂鬧」這個語詞。'],
   ['de-chi', '改錯字：得', ['今天的午餐', '很好吃，', '我吃的', '很飽。'], 2, '要寫成「我吃<b>得</b>很飽」。', '動作後面接「做得怎麼樣」，用「得」：吃得很飽、跑得很快。「的」後面接東西：我的便當。']
  ].forEach(function (x) {
    cards.push({ id: 'cnq3:' + x[0], s: 'cn', u: 'cnq3', type: 'spot', must: true, label: x[1], q: '這句話有一個<b>錯字</b>，錯在哪一段？把它點出來。', parts: x[2], bad: x[3], fix: x[4], ex: x[5] });
  });
  cards.push({ id: 'cnq3:jue-miss', s: 'cn', u: 'cnq3', type: 'spot', must: true, label: '找漏字：覺得', q: '這句話<b>漏了一個字</b>，漏在哪一段？把它點出來。', parts: ['我覺', '這次的', '表演', '很精采。'], bad: 0,
    fix: '少了「得」，要寫成「我<b>覺得</b>」：我覺得這次的表演很精采。', ex: '寫完句子要從頭念一遍，漏掉的字念出來就會發現。' });
  [['dai-hat', '形近字：戴、載', '「出門前，弟弟＿上帽子。」空格是哪一個字？', ['戴', '載', '栽'], 0, '把東西放在頭上、身上，用「<b>戴</b>」：戴帽子、戴手套。「載」是用車、船裝東西；「栽」是種植物。'],
   ['zai-truck', '形近字：載、戴', '「貨車＿著滿滿的水果。」空格是哪一個字？', ['載', '戴', '裁'], 0, '用車、船裝東西，用「<b>載</b>」：載貨、載客。「戴」是戴在頭上、身上；「裁」是裁紙、裁判。'],
   ['jia', '字形：臉頰', '「冷風把妹妹的臉＿吹得紅通通的。」空格是哪一個字？', ['頰', '夾', '峽'], 0, '臉<b>頰</b>是臉的兩邊，右邊是「頁」（和頭有關的字常有頁：頭、額、頸）。「夾」是夾子；「峽」是海峽。'],
   ['mou', '字形：眼眸', '「小貓有一雙明亮的眼＿。」空格是哪一個字？', ['眸', '牟', '謀'], 0, '眼<b>眸</b>就是眼睛，所以是「目」字旁。'],
   ['li', '同音字：一日千里', '「他每天練習，進步一日千＿。」空格是哪一個字？', ['里', '裡', '理'], 0, '「一日千里」是一天能走一千里，形容進步很快。「<b>里</b>」是算距離的單位；「裡」是裡面。'],
   ['ban-zy', '形近字的注音：辦', '「<b>辦</b>法」的「辦」注音是哪一個？', ['ㄅㄢˋ', 'ㄅㄧㄢˋ', 'ㄆㄢˋ'], 0, '<b>辦</b>（中間是力）念 ㄅㄢˋ：辦法、辦理。辮子的「辮」、分辨的「辨」才念 ㄅㄧㄢˋ。'],
   ['bian-word', '形近字造詞：辨', '下面哪一個語詞寫對了？', ['分辨', '辨法', '辨子'], 0, '<b>辨</b>是分清楚：分辨、辨別。想辦法用「辦」（中間是力）；綁辮子用「辮」（中間是糹）。'],
   ['cheng-zy', '多音字：乘', '古時候把兵車很多的大國叫做「萬<b>乘</b>之國」。這個「乘」怎麼念？', ['ㄕㄥˋ', 'ㄔㄥˊ', 'ㄔㄥˇ'], 0, '「乘著風」「乘客」「乘法」念 ㄔㄥˊ。古時候算兵車有幾輛（一乘、萬乘之國）念 <b>ㄕㄥˋ</b>。'],
   ['jianjian', '照樣寫：一＋重複的量詞', '「一個個紅燈籠」是「一＋重複的量詞」的寫法。下面哪一個也是這樣寫？', ['一件件新衣服', '兩件新衣服', '一件新的衣服'], 0, '量詞要重複：一<b>件件</b>、一<b>朵朵</b>、一<b>本本</b>，表示很多、一個接一個。「兩件」只是說數量，沒有照格式。'],
   ['bude-bu', '造句要用指定的語詞', '題目要用「<b>不得不</b>」造句。哪一句有照題目的要求？', ['下大雨了，我們不得不取消野餐。', '下大雨了，我們只好取消野餐。', '下大雨了，所以我們取消野餐。'], 0, '三句的意思都通，但題目指定「不得不」。寫完要回頭看：題目要用的語詞有沒有寫進去？'],
   ['moqiang', '成語用字：臨陣磨槍', '「考試前一天才開始讀書，真是臨陣磨＿。」空格是哪一個字？', ['槍', '搶', '蒼'], 0, '「臨陣磨槍」是快上戰場了才磨兵器，比喻事情到了眼前才準備。兵器的「<b>槍</b>」是木字旁。'],
   ['pangran', '成語用字：龐然大物', '「大象走過來，真是個＿然大物。」空格是哪一個字？', ['龐', '寵', '旁'], 0, '「<b>龐</b>然大物」形容又高又大的東西。龐是「广」下面一個「龍」，和臉龐的龐是同一個字。「寵」是寵物、寵愛。'],
   ['fenfen', '字形：紛紛', '「下課鐘響，同學們＿＿走出教室。」空格是哪一個語詞？', ['紛紛', '分分', '芬芬'], 0, '一個接一個、很多的樣子叫「<b>紛紛</b>」，是糹字旁。']
  ].forEach(function (x) {
    cards.push({ id: 'cnq3:' + x[0], s: 'cn', u: 'cnq3', type: 'pick', must: true, label: x[1], q: x[2], opts: x[3], ai: x[4], ex: x[5] });
  });

  // 數學：一型一張卡
  /* 有的 GEN 同一支會出選擇題或填空（例：barHoriz、twoSeries）。載入時若只抽一次 g().kind 當 type，
     每次打開網站卡片類型會變，字怪考卷的出題池跟著變。這裡用固定種子多試幾次：能出填空就登記 num，否則用看到的 kind。 */
  function genCardType(name) {
    var g = GEN[name], r0 = Math.random, s = 2166136261, i, q, kind = null, hasNum = false;
    for (i = 0; i < name.length; i++) s = Math.imul(s ^ name.charCodeAt(i), 16777619) >>> 0;
    Math.random = function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    try {
      for (i = 0; i < 16; i++) {
        q = g();
        if (!q) continue;
        if (q.fields && q.fields.length) hasNum = true;
        else if (q.kind === 'pick' || q.kind === 'spot' || q.kind === 'drag') kind = q.kind;
      }
    } finally { Math.random = r0; }
    return hasNum ? 'num' : (kind || 'num');
  }
  [['ma1', 'place', '數字表示多少'], ['ma1', 'write', '大數寫成數字'], ['ma1', 'addsub', '大數加減'], ['ma1', 'seq', '依序加 1000、10000'], ['ma1', 'compose', '幾個萬、幾個千合起來'], ['ma1', 'wan', '用「萬」當單位'],
   ['ma2', 'mul41', '四位數 × 一位數'], ['ma2', 'mul22', '一、二位數 × 二位數'], ['ma2', 'mul32', '三位數 × 二位數'], ['ma2', 'mul42', '四位數 × 二位數'], ['ma2', 'quick', '補 0 快算'],
   ['ma3', 'angle', '角度計算'], ['ma3', 'protractor', '量角器內外圈'], ['ma3', 'angleKind', '角度分類'], ['ma3', 'clockDir', '順時針與逆時針'],
   ['ma4', 'div41', '四位數 ÷ 一位數'], ['ma4', 'div22', '二位數 ÷ 二位數'], ['ma4', 'div32', '三位數 ÷ 二位數'], ['ma4', 'div42', '四位數 ÷ 二位數'],
   ['ma5', 'km1', '公里換公尺'], ['ma5', 'km2', '公尺換公里'], ['ma5', 'km3', '公里公尺加減'],
   ['ma6', 'triAngle', '以角分類三角形'], ['ma6', 'triSide', '以邊分類三角形'], ['ma6', 'triIso', '等腰三角形'], ['ma6', 'triEqui', '正三角形'], ['ma6', 'triLook', '看圖分銳角、直角、鈍角三角形'], ['ma6', 'equiDraw', '畫正三角形的步驟'],
   ['ma7', 'decGrid', '百格板讀小數'], ['ma7', 'decBuild', '幾個 1、0.1、0.01 合起來'], ['ma7', 'decSplit', '拆成幾個 1、0.1、0.01'], ['ma7', 'decCount', '幾個 0.01'], ['ma7', 'decPlace', '十分位、百分位的數字'],
   ['ma7', 'decRead', '小數的讀法和記法'], ['ma7', 'decCm', '公分換成公尺'], ['ma7', 'decM', '公尺換成公尺公分'], ['ma7', 'decCmp', '小數比大小'], ['ma7', 'decSeq', '小數依序加減'],
   ['ma7', 'decAdd', '小數加法'], ['ma7', 'decSub', '小數減法'], ['ma7', 'decWord', '小數應用題'],
   ['ma7', 'decName', '小數的位名'], ['ma7', 'decLongest', '哪一個長度最長'], ['ma7', 'decAlign', '小數直式怎麼對齊'], ['ma7', 'decFill', '□ 可以填哪些數字'],
   ['ma7', 'decVert', '直式填空'], ['ma7', 'decWord2', '小數兩步驟應用題'], ['ma7', 'decTable', '看表格算小數'],
   ['ma6', 'congJudge', '全等圖形'], ['ma6', 'congCorr', '全等三角形的對應'], ['ma6', 'isoParts', '等腰三角形的部位名稱'], ['ma6', 'isoRight', '等腰直角三角形'], ['ma6', 'foldCut', '對摺剪出三角形'],
   ['ma6', 'spotFormat', '找錯：答案寫完整'], ['ma6', 'isoPerim', '等腰三角形的周長'], ['ma7', 'decPuzzle', '定位板猜小數'], ['ma7', 'decTenths', '幾個 0.1（填個數）'], ['ma7', 'decBetween', '□ 可以填哪些數字（兩個條件）'],
   ['ma8', 'ordAS', '加減兩步驟的併式'], ['ma8', 'ordMD', '乘除兩步驟的併式'], ['ma8', 'ordMix', '先乘除後加減'], ['ma8', 'ordMixP', '有括號先算括號'], ['ma8', 'ordSteps', '遞等式一步一步算'],
   ['ma8', 'ordFirst', '先算哪一段'], ['ma8', 'ordSame', '拿掉括號答案相同嗎'], ['ma8', 'ordWrite', '把問題用一個算式記下來'], ['ma8', 'ordOneLine', '一個算式要列完整'], ['ma8', 'ordWord', '兩步驟應用題'], ['ma8', 'ordPuzzle', '三個數字填符號'],
   ['ma9', 'fracPic', '看圖寫帶分數、假分數'], ['ma9', 'fracKind', '真分數、假分數、帶分數'], ['ma9', 'mixToImp', '帶分數換成假分數'], ['ma9', 'impToMix', '假分數換成帶分數'], ['ma9', 'fracCmp', '分數比大小'],
   ['ma9', 'fracAdd', '同分母分數相加'], ['ma9', 'fracAddMix', '帶分數加法'], ['ma9', 'fracSub', '整數減分數'], ['ma9', 'fracSubB', '帶分數減法（借 1）'], ['ma9', 'fracMul', '分數的整數倍'],
   ['ma9', 'fracMulMix', '帶分數的整數倍'], ['ma9', 'fracWord', '分數應用題'],
   ['ma10', 'picRead', '讀圖示統計圖'], ['ma10', 'picMake', '圖示要怎麼畫'], ['ma10', 'barRead', '讀長條圖'], ['ma10', 'scaleUnit', '每一小格表示多少'], ['ma10', 'barMaxMin', '長條圖最多、最少、一樣多'],
   ['ma10', 'barCalc', '從長條圖算多幾、一共'], ['ma10', 'barHoriz', '橫式長條圖'], ['ma10', 'barDraw', '長條要畫幾格'], ['ma10', 'scalePick', '刻度要怎麼定'], ['ma10', 'lineRead', '讀折線圖'],
   ['ma10', 'lineTrend', '折線上升、下降、不變'], ['ma10', 'unitRead', '單位是千人的統計圖'], ['ma10', 'twoSeries', '兩組資料的長條圖'],
   // 2026/12 照講義式評量第 8～10 單元補的題型（題目自己出）
   ['ma8', 'priceTable', '看價目表選算式'], ['ma8', 'priceCalc', '看價目表算一算'], ['ma8', 'ordTimes', '倍數的兩步驟'], ['ma8', 'ordReverse', '誰比誰多的兩步驟'], ['ma8', 'ordSale', '折價和特價'],
   ['ma8', 'ordUnitPrice', '一共多少元，求一個幾元'], ['ma8', 'ordChoose', '選算式再算答案'], ['ma8', 'ordChain', '連續題（接上一題）'],
   ['ma9', 'fracRead', '分數的讀法和寫法'], ['ma9', 'fracUnits', '幾個幾分之一'], ['ma9', 'fracSort', '分數分類數一數'], ['ma9', 'fracRank', '分數排大小'], ['ma9', 'fracCup', '量杯和分數'],
   ['ma9', 'fracAddImp', '帶分數加假分數'], ['ma9', 'fracWord2', '分數兩步驟應用題'],
   ['ma10', 'twoLineRead', '讀兩條折線的圖'], ['ma10', 'twoLineCmp', '比較兩條折線'], ['ma10', 'chartTF', '看圖判斷說法'], ['ma10', 'lineDrop', '上升、下降最多的一段'], ['ma10', 'lineSpan', '持續上升和沒有變化'],
   ['ma10', 'waveMark', '省略符號 ≈'], ['ma10', 'barFinish', '長條圖少寫了什麼'],
   // 找錯小偵探：看小明的算法，點出第一個錯的那一步
   ['ma6', 'spotEqui', '找錯：畫正三角形'], ['ma1', 'spotBig', '找錯：大數寫成數字'], ['ma2', 'spotMul', '找錯：乘法直式'], ['ma3', 'spotAngle', '找錯：平角計算'], ['ma5', 'spotKm', '找錯：公里換公尺'], ['ma7', 'spotDecAdd', '找錯：小數加法'], ['ma7', 'spotDecSub', '找錯：小數減法補 0'], ['ma8', 'spotOrd', '找錯：遞等式'], ['ma9', 'spotFrac', '找錯：分數'], ['ma10', 'spotChart', '找錯：讀統計圖']
  ].forEach(function (x) { cards.push({ id: 'ma:' + x[1], s: 'ma', u: x[0], type: genCardType(x[1]), gen: x[1], label: x[2] }); });

  // 自然：課本重點（先想再選）。n＝卡片 id 的後半；a＝正確答案；w＝其他選項
  function N(u, n, q, a, w, ex) { cards.push({ id: 'na:' + n, s: 'na', u: u, type: 'pick', q: q, a: a, w: w, ex: ex || '' }); }
  N('na1', 'sunMoon', '太陽和月亮在天空中，是怎麼移動的？', '東升西落', ['西升東落', '南升北落', '北升南落'], '太陽和月亮都是從東方升起、往西方落下。');
  N('na1', 'faceSouth', '面向南方站好，東方在你的哪一邊？', '左手邊', ['右手邊', '背後', '正前方'], '面向南方：左手邊是東，右手邊是西，背後是北。');
  N('na1', 'fist', '手臂伸直，一個拳頭的高度角大約是幾度？', '大約 10 度', ['大約 1 度', '大約 20 度', '大約 45 度'], '一個拳頭大約 10 度，疊兩個拳頭大約 20 度。');
  N('na1', 'position', '描述月亮在天空的位置，要用哪兩樣？', '方位和高度角', ['方位和月相', '高度角和月相', '顏色和大小'], '課本：利用方位和高度角描述月亮位置。');
  N('na1', 'tool', '用拳頭和用高度角觀測器量高度角，哪一個比較準確？', '高度角觀測器', ['拳頭', '兩個一樣準'], '課本：高度角觀測器測量的高度角較準確。');
  N('na1', 'phase', '月亮看起來的形狀，叫做什麼？', '月相', ['月食', '月光', '月暈'], '月亮看起來的形狀稱為月相，日期不同，月相也不同。');
  N('na1', 'cycle', '月相由缺到圓、再由圓到缺，大約需要幾天？', '29 或 30 天', ['7 天', '15 天', '365 天'], '約需 29 或 30 天，這就是月相變化的規律性。');
  N('na1', 'shuo', '農曆 1 日（初一）看到的月相，課本叫做什麼？', '朔（看不到月亮）', ['望（圓圓的）', '上弦月', '下弦月'], '初一看不見，課本叫做「朔」。');
  N('na1', 'first', '農曆 7 日或 8 日，月亮是什麼樣子？', '上弦月，右半邊亮', ['下弦月，左半邊亮', '整個圓圓的', '看不到月亮'], '初七初八月半邊：上弦月，右半邊亮。');
  N('na1', 'wang', '農曆 15 日或 16 日的月相，課本叫做什麼？', '望', ['朔', '上弦月', '下弦月'], '十五、十六月亮最圓，課本叫做「望」。');
  N('na1', 'last', '農曆 22 日或 23 日，月亮是什麼樣子？', '下弦月，左半邊亮', ['上弦月，右半邊亮', '看不到月亮', '整個圓圓的'], '廿二半夜見半圓：下弦月，左半邊亮。');
  N('na1', 'right', '上半月（農曆初一到十五），月亮亮的是哪一邊？', '右邊', ['左邊', '上面', '兩邊一樣亮'], '上半月右邊亮，一天比一天胖；下半月左邊亮，一天比一天瘦。');
  N('na1', 'song1', '課本歌謠：「初七初八月＿＿」，空格是什麼？', '半邊', ['團圓', '難見', '慢出'], '初七初八月半邊，是上弦月。');
  N('na1', 'song2', '課本歌謠：「直到十五月＿＿」，空格是什麼？', '團圓', ['半邊', '慢出', '難見'], '一天更比一天胖，直到十五月團圓。');
  N('na1', 'song3', '課本歌謠：「廿二半夜見＿＿」，空格是什麼？', '半圓', ['團圓', '難見', '慢出'], '「廿」是二十的意思。廿二是下弦月，半夜才升起。');
  N('na1', 'same', '同一個晚上，每隔一小時看月亮，哪一個「不會」改變？', '月亮的形狀（月相）', ['月亮的方位', '月亮的高度角'], '一個晚上裡，月亮的方位和高度角會變，形狀不會變。');
  N('na1', 'lunar', '農曆日期是根據什麼制定的？', '月球的運行變化', ['太陽的升起和落下', '四季的氣溫變化', '地球自己轉一圈'], '課本：農曆日期是根據月球的運行變化制定的；大月有 30 日，小月有 29 日。');
  cards.push({ id: 'na:moonPic', s: 'na', u: 'na1', type: 'pick', gen: 'moon' });

  cards.push({ id: 'na:waterLife', s: 'na', u: 'na2', type: 'pick', gen: 'water' });
  N('na2', 'flow', '河川的水流，和水田比起來怎麼樣？', '比水田湍急', ['比水田緩慢', '和水田一樣慢', '幾乎不會流動'], '水田的水流比較緩慢，河川的水流比水田湍急。');
  N('na2', 'senses', '到水域調查時，課本用哪三種感官觀察？', '視覺、聽覺、嗅覺', ['視覺、味覺、觸覺', '聽覺、味覺、嗅覺', '視覺、聽覺、味覺'], '看水的顏色、聽水流的聲音、聞有沒有臭味。不要用嘴巴嘗水喔！');
  N('na2', 'putBack', '觀察完撈起來的水生生物，要怎麼做？', '放回原來的水域環境', ['帶回家養', '放到另一條比較乾淨的河', '倒進附近的水溝'], '課本提醒：觀察完後要放回原來的水域環境。');
  N('na2', 'scope', '要觀察離岸邊比較遠的生物，要帶什麼工具？', '望遠鏡', ['放大鏡', '水盤', '溫度計'], '望遠鏡可以看離岸邊較遠的生物，例如水鳥。');
  N('na2', 'lotus', '蓮是哪一種水生植物？', '挺水性植物', ['浮葉性植物', '沉水性植物', '漂浮性植物'], '蓮的葉會挺出水面，根長在土裡。');
  N('na2', 'lily', '睡蓮是哪一種水生植物？', '浮葉性植物', ['挺水性植物', '漂浮性植物', '沉水性植物'], '睡蓮的葉片平貼水面，根長在土裡。');
  N('na2', 'hyacinth', '布袋蓮是哪一種水生植物？', '漂浮性植物', ['沉水性植物', '挺水性植物', '浮葉性植物'], '布袋蓮的根漂在水裡，會隨水流四處漂流。');
  N('na2', 'elodea', '水蘊草是哪一種水生植物？', '沉水性植物', ['浮葉性植物', '漂浮性植物', '挺水性植物'], '水蘊草莖、葉柔軟，全株長在水中，根長在土裡。');
  N('na2', 'lettuce', '大萍是哪一種水生植物？', '漂浮性植物', ['挺水性植物', '浮葉性植物', '沉水性植物'], '大萍的葉片裡有通氣組織，可以儲存空氣，幫助它漂浮。');
  N('na2', 'float', '布袋蓮為什麼能浮在水面上？', '膨大的葉柄裡有充滿空氣的通氣組織', ['根緊緊抓住水底的泥土', '葉柄又細又軟，會隨著水擺動', '葉柄裡裝滿了水'], '通氣組織充滿空氣，就像游泳圈一樣。');
  N('na2', 'aer', '植物的「通氣組織」有什麼功能？', '儲存及輸送空氣', ['吸收陽光', '儲存很多水', '抓住水底的泥土'], '課本：植物的通氣組織有儲存及輸送空氣的功能。');
  N('na2', 'petiole', '蓮的葉柄裡有中空的管道，有什麼用處？', '讓泡在水中的部位也能呼吸', ['把水底的泥土送到葉子', '讓葉子吸收更多陽光', '把多餘的水排到空中'], '中空管道讓空氣流通，泡在水中的部位也能呼吸。');
  N('na2', 'root', '我們吃的蓮藕，是蓮的哪一個部位？', '長在水面下的莖', ['根', '葉子', '葉柄'], '課本：蓮藕是生長在水面下的莖，裡面有許多通氣組織。');
  N('na2', 'lilyStem', '水位變高變低，睡蓮的葉片為什麼還能平貼在水面？', '葉柄柔軟，會伸展或彎曲', ['根會跟著水位浮上來', '葉柄又粗又硬，撐得住葉片', '葉片會自己換位置'], '睡蓮的葉柄柔軟，會隨水位高低伸展或彎曲。');
  N('na2', 'gill', '魚呼吸時，「口張開、鰓蓋閉合」，水會怎樣？', '由口進入魚鰓', ['由鰓蓋流進口中', '由口流進肺裡', '從鰓蓋流出來'], '口張開、鰓蓋閉合，水由口進入魚鰓；口閉合、鰓蓋張開，水經過魚鰓流出來。');
  N('na2', 'fin', '魚在水中靠什麼游泳？', '鰭擺動', ['腹足爬行', '腳上的蹼', '胸足步行'], '魚透過鰭擺動，在水中游泳。');
  N('na2', 'scorpion', '紅娘華用什麼呼吸？', '腹部末端的呼吸管', ['鰓', '肺'], '紅娘華以腹部末端的呼吸管呼吸，中、後腳細長，可游泳、爬行。');
  N('na2', 'shrimp', '蝦怎麼移動？', '用胸足步行、腹足游泳', ['利用腹足爬行', '擺動尾巴做 S 型游泳'], '蝦以鰓呼吸，用胸足步行、腹足游泳。');
  N('na2', 'snail', '石田螺怎麼移動？', '利用腹足爬行', ['用胸足步行', '靠鰭擺動游泳'], '石田螺以鰓呼吸，利用腹足爬行。');
  N('na2', 'frog', '蝌蚪長成青蛙後，主要用什麼呼吸？', '肺', ['鰓', '呼吸管'], '成蛙的鰓消失，主要以肺呼吸，可以跳躍及划水。');
  N('na2', 'tadpole', '蝌蚪在水中怎麼呼吸、怎麼游泳？', '用鰓呼吸，擺動尾巴游泳', ['用肺呼吸，用腳划水', '用呼吸管呼吸，用腹足爬行'], '蝌蚪用尾巴做 S 型擺動，讓身體向前推進。');
  N('na2', 'algae', '廢水或農業肥料流入水域，會發生什麼事？', '藻類大量繁殖，水中生物難以呼吸', ['藻類變少，水變得更清澈', '水中的氧氣變多，魚長得更大', '水溫下降，水生植物不再生長'], '所以農田不要過量使用肥料，廢水要先處理。');
  N('na2', 'forest', '過度開發森林，可能讓水域發生什麼事？', '土石流掩埋水生生物的棲地', ['樹根抓住泥土，水變得更清澈', '海水流進河裡，河水變成鹹的', '魚的食物變多，長得更快'], '大量的土石流入溪流中，掩埋了水生生物的棲地。');
  N('na2', 'turtle', '海龜為什麼會誤食塑膠袋？', '塑膠袋長得像水母', ['塑膠袋的顏色像沙子', '塑膠袋會發出聲音', '海龜用塑膠袋做巢'], '海洋垃圾會造成海洋生物死亡，所以要參與淨灘、減少海洋垃圾。');
  N('na2', 'protect', '下面哪一個做法可以保護水域環境？', '參與淨灘活動，減少海洋垃圾', ['在水源保護區烤肉、戲水', '洗東西時倒很多清潔劑', '把家裡養的魚放進河裡'], '還有：不任意捕捉和採集水生生物、不過量使用清潔劑。');
  N('na2', 'salt', '人們怎麼從海水中取得鹽？', '引入海水，利用太陽蒸發掉水分', ['用沙子過濾海水', '把海水放進冰箱結冰', '讓海水靜置，鹽會浮上來'], '水分蒸發後，留下海水溶解的礦物質，例如鹽。');
  N('na2', 'trace', '課本說，我們應該發揮什麼精神，讓大自然能夠喘息及恢復？', '不留下人類痕跡', ['多留下紀念品', '多開發新的景點', '多帶生物回家觀察'], '合理利用與管理水域資源，才能和大自然一起永續生存。');
  N('na2', 'tao', '達悟族人取用飛魚等魚類資源，有什麼好習慣？', '不濫捕、不浪費', ['整年都捕同一種魚', '先捕還沒長大的小魚', '捕得愈多愈好，再慢慢分'], '飛魚季時主要捕撈飛魚等洄游魚類，讓其他魚類可以繁衍後代。');
  N('na2', 'dam', '修築水庫有什麼用處？', '蓄水，維持穩定的水源', ['過濾髒水，讓水變乾淨', '擋住海水，不讓海水流進來', '讓河水流得更急，沖走泥沙'], '乾淨且充足的水是人類生存必需。');
  // —— 補題：2-2～2-4（學習卷題型自編，對照課本）——
  N('na2', 'rootNotSoil', '下面哪一種水生植物的根「不是」長在土裡？', '大萍', ['蓮', '睡蓮', '水蘊草'], '大萍是漂浮性植物，根漂在水裡；蓮、睡蓮、水蘊草的根長在土裡。');
  N('na2', 'rootNotSoil2', '大萍和布袋蓮有什麼共同點？', '都是漂浮性，根不長在土裡', ['都是挺水性，葉挺出水面', '根都長在土裡，葉平貼水面', '都是沉水性，整株在水裡'], '大萍和布袋蓮都是漂浮性植物，根漂在水裡，不會像睡蓮那樣長在土裡。');
  N('na2', 'floatVsLeaf', '浮葉性和漂浮性植物最大的差別是什麼？', '根有沒有長在土裡', ['葉子的顏色', '會不會開花', '長在淡水或海水'], '浮葉性（如睡蓮）根在土裡、葉平貼水面；漂浮性（如布袋蓮、大萍）根不在土裡。');
  N('na2', 'likeHyacinth', '和布袋蓮生長方式相似的是哪一種？', '大萍', ['蓮', '睡蓮', '水蘊草'], '布袋蓮和大萍都是漂浮性植物。');
  N('na2', 'lotusStemQ', '蓮藕是哪一種植物長在水面下的莖？', '蓮', ['睡蓮', '布袋蓮', '大萍'], '蓮藕是蓮長在水面下的莖。');
  N('na2', 'tadpoleFrogBreath', '蝌蚪和成蛙的主要呼吸構造分別是什麼？', '蝌蚪用鰓、成蛙用肺', ['都用鰓', '都用肺', '蝌蚪用肺、成蛙用鰓'], '蝌蚪用鰓；長成青蛙後鰓消失，主要以肺呼吸。');
  N('na2', 'tailFinTF', '魚往前游的時候，尾鰭是怎麼擺動的？', '左右擺動', ['上下擺動', '前後伸縮', '不會動，只靠其他的鰭'], '魚靠鰭擺動來游泳，尾鰭左右擺動可以把身體往前推。');
  N('na2', 'shrimpLungTF', '蝦和蟹用什麼呼吸？', '鰓', ['肺', '腹部末端的呼吸管'], '蝦和蟹生活在水裡，用鰓呼吸。用呼吸管的是紅娘華；青蛙長大以後才用肺。');
  N('na2', 'allTailTF', '下面哪一種水生動物，主要「不是」靠擺動尾巴來移動？', '石田螺', ['魚', '蝌蚪'], '石田螺用腹足爬行。魚擺動尾鰭、蝌蚪擺動尾巴游泳。水生動物的運動構造不一樣，有的用鰭、有的用腳或腹足。');
  N('na2', 'waterSportBest', '和水邊的陸生動物比起來，水生動物通常更擅長哪一種運動？', '游泳', ['奔跑', '跳躍', '攀爬'], '水生動物的身體構造適合在水中游泳。');
  N('na2', 'signTrash', '水域環境被破壞時，河床上常常出現什麼？', '垃圾', ['茂密的水草', '光滑的石頭', '一顆一顆透明的魚卵'], '河床有垃圾是水域被破壞的徵兆之一。');
  N('na2', 'signFoam', '水域被汙染時，水面上可能出現什麼？', '刺鼻的泡泡', ['清澈的波紋', '漂浮的落葉', '水黽划過的痕跡'], '水面有刺鼻泡泡，常表示水質不佳。');
  N('na2', 'signDead', '水域被嚴重破壞時，可能看到什麼？', '水生動物的屍體', ['更多種類的魚', '剛孵出來的蝌蚪', '清澈見底的河水'], '看到水生動物屍體，表示水域環境出了問題。');
  N('na2', 'releaseTF', '把家裡養的寵物魚隨便放進河裡或池塘（放生），可能會怎樣？', '破壞那裡原有的生態', ['讓那裡的水變得更乾淨', '幫那裡的魚增加同伴，沒有壞處'], '任意放生可能破壞原有的生態，不是保護水域的做法。');
  N('na2', 'bbqBad', '在河邊烤肉、戲水，對水域環境怎麼樣？', '可能造成汙染，不好', ['會讓魚有更多食物，很好', '水會流走，不會造成汙染', '只要不下水，就沒有影響'], '在水源或河邊烤肉、戲水可能汙染水域，要避免。');


  // 自然 第三單元 物質變變變（課本 p.78～97）。id 開頭 m1＝3-1、m2＝3-2、m3＝3-3；nature/matter-changes/ 的小測驗也讀這些卡
  // 3-1 影響物質變化的因素（p.80～84）
  N('na3', 'm1Sand', '河流中的沙、石頭為什麼會移動？', '被流水沖刷', ['被風吹起', '被太陽晒熱', '遇冷凝結'], '課本：河流中的沙、石頭會被流水沖刷而移動；塵土是被風吹起，散布在空氣中。');
  N('na3', 'm1Clear', '水裡有大量沙、石頭時會變混濁。經過一段時間後，水為什麼又恢復清澈？', '沙、石頭沉入水底', ['沙、石頭被風吹走', '沙、石頭在水裡融化', '沙、石頭浮到水面上'], '課本：經過一段時間後，沙、石頭會沉入水底，水又恢復清澈。');
  N('na3', 'm1Wave', '風吹過水面，會造成什麼現象？', '水面波動', ['水面結冰', '水溫上升', '水量變多'], '課本：風吹過水面會造成波動。');
  N('na3', 'm1Snow', '積雪為什麼會融化？', '溫度上升', ['溫度下降', '被流水沖走', '空氣變得潮溼'], '課本：積雪因溫度上升而融化。溫度是會讓物質改變的環境因素。');
  N('na3', 'm1Mist', '溫泉上方的白色水霧是什麼？', '水蒸氣遇冷凝結成的小水滴', ['被風吹起的塵土', '溫泉燒出來的煙', '溫泉裡的沙、石頭'], '課本：溫泉上方的白色水霧，是水蒸氣遇冷凝結成的小水滴。');
  N('na3', 'm1Ore', '鐵礦表面呈現紅色，可能是因為在什麼樣的環境？', '比較潮溼的環境', ['很乾燥的環境', '沒有空氣的環境', '溫度很低的環境'], '課本：鐵礦表面可能因為在較潮溼的環境而呈現紅色。');
  N('na3', 'm1Dough', '揉好的麵團經過一段時間後會膨脹變大，是因為什麼？', '發酵', ['生鏽', '凝結', '融化'], '課本：麵團中有加入酵母，會發酵，所以膨脹變大。');
  N('na3', 'm1DoughT', '麵團發酵的快慢，會受到什麼影響？', '溫度', ['麵粉的顏色', '光線的明暗', '容器的形狀'], '課本：溫度是影響酵母發酵的重要因素，會影響麵團發酵的快慢。');
  N('na3', 'm1Soy', '鹹豆漿裡面有塊狀物。是加了什麼，讓豆漿迅速產生性質變化？', '醋（酸性物質）', ['肥皂水（鹼性物質）', '冰塊'], '課本：醋是酸性物質，會讓豆漿迅速產生性質變化。');
  N('na3', 'm1Rust', '課本說，鐵在什麼樣的地方很容易氧化，形成鐵鏽？', '同時有水和空氣的地方', ['很乾燥、碰不到水的地方', '沒有空氣的地方'], '課本：鐵在同時有水和空氣的地方，會很容易氧化，形成鐵鏽。');
  N('na3', 'm1RustF', '鐵會生鏽，是受到水、溫度、空氣和什麼長時間的影響？', '酸鹼性', ['聲音', '顏色'], '課本：鐵會生鏽是因為受到水、溫度、空氣、酸鹼性長時間的影響。');
  N('na3', 'm1Fence', '戶外的鐵欄杆為什麼容易生鏽？', '容易接觸雨水', ['經常接觸高溫的爐火', '常常泡在醋裡', '常常被風吹'], '課本：戶外的鐵欄杆容易接觸雨水，所以容易生鏽。');
  N('na3', 'm1Stove', '瓦斯爐架為什麼容易生鏽？', '經常接觸高溫的爐火', ['容易接觸雨水', '常常被風吹'], '課本：瓦斯爐架經常接觸高溫的爐火，所以容易生鏽。');
  // 3-2 溫度對物質的影響（p.85～89；科學閱讀 p.94～95）
  N('na3', 'm2Up', '下面哪一個方法可以使溫度升高？', '摩擦雙手', ['把物品放入冰箱', '在水中加入冰塊', '打開電風扇吹'], '課本：太陽照射、物質燃燒和摩擦等方法可以使溫度升高。');
  N('na3', 'm2Down', '下面哪一個方法可以使溫度降低？', '在水中加入冰塊', ['太陽照射', '物質燃燒', '摩擦雙手'], '課本：將物品放入冰箱、水加入冰塊等方法可以使溫度降低。');
  N('na3', 'm2Body', '人的體溫大約是幾度？', '大約 37°C', ['大約 27°C', '大約 42°C', '大約 50°C'], '課本：人的體溫大約是 37°C。巧克力放在口袋裡，會受到體溫影響。');
  N('na3', 'm2Pack', '巧克力的包裝上，通常會註明要放在哪裡？', '陰涼、晒不到太陽的地方', ['陽光照得到的窗邊', '溫暖的廚房裡', '潮溼的水槽旁'], '課本：請置於陰涼處，避免高溫或陽光直射。溫度上升，巧克力的形態會改變。');
  N('na3', 'm2Oil', '沒吃完的滷肉放進冰箱後，浮在上面的油會怎樣？', '凝固', ['沉到肉的下面', '變成水蒸氣', '一直是液態'], '課本：放進冰箱後，浮在上面的油會凝固，再加熱後又會融化。');
  N('na3', 'm2ChocoUp', '固態巧克力受到溫度上升的影響，會變成什麼形態？', '液態', ['氣態', '還是固態，不會變'], '課本的假設：固態巧克力受溫度上升影響，會變為液態。');
  N('na3', 'm2ChocoDn', '液態（融化）的巧克力受到溫度下降的影響，會怎樣？', '變為固態', ['一直是液態', '變為氣態', '變得更稀'], '課本的假設：液態巧克力受溫度下降影響，會變為固態。');
  N('na3', 'm2Hot', '做巧克力實驗時，把裝巧克力的夾鏈袋浸入熱水。熱水的溫度大約幾度？', '約 40～50°C', ['約 0～10°C', '約 90～100°C'], '課本：熱水溫度約 40～50°C。');
  N('na3', 'm2Ice', '冰塊融化成液態後，再次放進冰箱冷卻，會怎樣？', '回復成固態', ['還是液態，不能回復', '變成水蒸氣', '變成白色的霧'], '課本：冰塊融化成液態，再次放進冰箱冷卻後會回復成固態。');
  N('na3', 'm2Egg', '雞蛋受熱後，會發生什麼變化？', '形態和顏色都改變', ['只有形態改變，顏色不變', '只有顏色改變，形態不變', '冷卻後又變回生雞蛋'], '課本：雞蛋受熱後，形態和顏色會發生變化。這種變化不能回復。');
  N('na3', 'm2Incense', '線香受熱達到一定的溫度時，會怎樣？', '開始燃燒', ['融化成液態', '凝固變硬', '變成水蒸氣'], '課本：有些物質受熱達到一定溫度，會開始燃燒。例如：點火使溫度升高，線香會開始燃燒。');
  N('na3', 'm2NoBack', '溫度升高再降低後，下面哪一個「不能」回復原來的形態？', '雞蛋', ['冰塊', '奶油', '巧克力'], '課本：不可回復原形態的是蛋、線香；冰塊、奶油、巧克力可回復原形態。');
  N('na3', 'm2Back', '溫度升高再降低後，下面哪一個可以回復原來的形態？', '巧克力', ['雞蛋', '線香', '生蝦'], '課本：可回復原形態的是冰塊、奶油、巧克力；蛋、線香不可回復原形態。');
  N('na3', 'm2Brick', '高湯冰磚放進火鍋會融化成高湯。這是利用物質受到什麼的影響，產生可以回復的形態變化？', '溫度', ['酸鹼', '風', '水流'], '課本（科學閱讀）：高湯、檸檬汁、咖啡冷凍成冰磚，都是利用物質受到溫度的影響，產生形態變化，並且可以回復的應用。');
  // 3-3 酸與鹼對物質的影響（p.90～93）
  N('na3', 'm3Acid', '下面哪一個是酸性物質？', '食醋', ['肥皂水', '小蘇打水', '鹼水'], '課本：檸檬汁、食醋是酸性；小蘇打水、肥皂水是鹼性。');
  N('na3', 'm3Soap', '下面哪一個是鹼性物質？', '肥皂水', ['檸檬汁', '食醋', '乳酸飲料'], '課本：肥皂水是鹼性，摸起來滑滑的。');
  N('na3', 'm3Pair', '下面哪一組都是鹼性物質？', '小蘇打水和肥皂水', ['檸檬汁和食醋', '食醋和肥皂水', '小蘇打水和檸檬汁'], '課本查到的資料：檸檬汁、食醋是酸性；小蘇打水、肥皂水是鹼性。');
  N('na3', 'm3Drink', '查資料發現，乳酸飲料和運動飲料是酸性還是鹼性？', '都是酸性', ['都是鹼性', '一個酸性、一個鹼性'], '課本：乳酸飲料和運動飲料都是酸性。');
  N('na3', 'm3Zongzi', '鹼粽是泡過什麼的糯米製成的？', '鹼水', ['食醋', '檸檬汁'], '課本：鹼粽是泡過鹼水的糯米製成的，鹼水是一種鹼性物質。');
  N('na3', 'm3NotAcid', '下面哪一個「不是」酸性物質？', '鹼水', ['檸檬酸', '檸檬汁', '食醋'], '課本：檸檬酸是酸性物質，檸檬汁也是酸性；鹼水是鹼性物質。');
  N('na3', 'm3Smell', '酸性物質通常有什麼特徵？', '聞起來有酸味', ['摸起來滑滑的', '讓紫色高麗菜變成藍綠色', '聞起來有肥皂味'], '課本：酸性物質通常聞起來有酸味；鹼性物質通常摸起來滑滑的。');
  N('na3', 'm3Slip', '鹼性物質通常有什麼特徵？', '摸起來滑滑的', ['聞起來有酸味', '嘗起來酸酸的', '讓紫色高麗菜變成紅色'], '課本：鹼性物質通常摸起來滑滑的，例如肥皂水。');
  N('na3', 'm3Safe', '觀察物質的酸鹼性之前，要先做什麼？', '確認安不安全，不隨便吃', ['先用手摸摸看滑不滑', '每一種都先嘗一口', '先把它們倒在一起'], '課本提醒：觀察前要先確認物質的安全性，不可隨意食用。');
  N('na3', 'm3Prop', '酸鹼性是物質的一種什麼？', '性質', ['形狀', '重量', '溫度'], '課本：酸鹼性是物質的一種性質。');
  N('na3', 'm3Vinegar', '沙拉中的紫色高麗菜碰到食醋，會變成什麼顏色？', '紅色', ['藍綠色', '還是紫色，不會變'], '課本：沙拉中的紫色高麗菜碰到食醋會變成紅色。泡進檸檬汁也是「變為紅色系」。');
  N('na3', 'm3Base', '紫色高麗菜遇到鹼性物質（例如肥皂水），顏色會偏向哪一種？', '藍綠色系', ['紅色系', '還是紫色，不會變'], '課本的圖解筆記：紫色高麗菜遇到酸畫成紅色，遇到鹼畫成藍綠色。自己做實驗時，照看到的顏色記錄。');
  N('na3', 'm3Diff', '紫色高麗菜遇到酸性和鹼性物質，顏色變化一樣嗎？', '不一樣，顏色會不同', ['一樣，都變成紅色', '一樣，都變成藍綠色', '都不會變色'], '課本：物質遇到酸、鹼會產生不同的變化，菜葉會因接觸到不同的酸鹼而改變顏色。');
  N('na3', 'm3Amount', '做紫色高麗菜實驗時，不同酸鹼性的溶液要各準備多少？', '各 20 毫升', ['酸性的多一點，鹼性的少一點', '鹼性的多一點，酸性的少一點', '不用量，每一杯看起來差不多就好'], '課本：準備不同酸鹼性的溶液各 20 毫升，菜葉撕成約手指頭大小。');
  N('na3', 'm3Boyle', '科學家的故事：誰不小心把酸、鹼性物質濺到紫羅蘭的紫色花瓣，發現花瓣有不同的變色情況？', '波以耳', ['牛頓', '愛迪生'], '課本：波以耳曾經不小心將酸、鹼性物質濺到紫羅蘭的紫色花瓣，發現花瓣有不同的變色情況。');

  // —— 補題：3-1～3-3 ——
  N('na3', 'm1DustWind', '塵土被風吹起、散布在空氣中，這說明物質會受什麼影響而改變位置？', '風', ['溫度', '光線', '酸鹼性'], '課本：塵土會被風吹起，散布在空氣中。');
  N('na3', 'm1ShortTF', '下面哪一種變化，通常要比較長的時間才會發生？', '鐵欄杆生鏽', ['熱水裡的冰塊融化', '豆漿加醋後出現塊狀物'], '物質的變化有快有慢。鐵生鏽要經過長時間；冰塊在熱水裡很快就融化，豆漿加醋也很快出現塊狀物。');
  N('na3', 'm1SeaRust', '靠海邊的鐵製品為什麼常常更容易生鏽？', '空氣潮溼，又容易碰到水氣', ['海邊的風大，空氣比較乾燥', '海邊的陽光強，鐵會融化', '海邊的沙子會黏在鐵上'], '鐵在同時有水和空氣的地方容易生鏽；海邊潮溼，更容易生鏽。');
  N('na3', 'm1YeastBeer', '做麵包時加酵母，麵團會膨脹，主要是哪一種因素在影響？', '酵母引起發酵，快慢也受溫度影響', ['酵母讓麵粉生鏽，變得比較大', '酵母讓水蒸氣遇冷凝結', '酵母讓麵團的溫度下降'], '麵團加酵母會發酵而膨脹，溫度會影響發酵快慢。');
  N('na3', 'm1IceHotFactor', '熱水裡的冰塊很快變小，主要受什麼因素影響？', '溫度', ['風力', '光線', '酸鹼性'], '溫度上升會讓冰塊融化。');
  N('na3', 'm1VinegarFactor', '豆漿加醋後出現塊狀物，主要是受什麼影響？', '酸性物質（醋）', ['鹼性物質（肥皂水）', '溫度下降（結冰）', '風吹（水分變少）'], '醋是酸性物質，會讓豆漿迅速產生性質變化。');
  N('na3', 'm1FindAns', '想知道「麵團為什麼會膨脹」，哪一種做法比較能找到合理答案？', '查資料、問老師或到圖書館找', ['看看麵團的顏色，猜一個答案', '多買幾種麵包來吃吃看', '聽一位同學怎麼說，就相信他'], '可以用網路、圖書館或詢問等方式蒐集資料。');
  N('na3', 'm2ThermoPlace', '同一支溫度計，放在哪裡量到的溫度通常最高？', '陽光直射的地方', ['樹蔭下', '室內陰涼處', '冰箱裡'], '太陽照射會使溫度升高，陽光下通常最高。');
  N('na3', 'm2ShrimpHeat', '生蝦下鍋煮熟後，形態和顏色常會改變。冷卻後能不能變回生蝦？', '不能回復', ['放涼以後就變回生蝦', '放進冰箱就變回生的', '泡在冷水裡就變回生的'], '像雞蛋一樣，受熱後形態和顏色改變，通常不能回復原形態。');
  N('na3', 'm2VegHeat', '青菜燙過以後變軟、顏色改變，再放涼能不能變回生青菜？', '不能回復原來的形態', ['放涼以後就會回復', '放進冰箱冷卻就會回復', '泡在冷水裡就會回復'], '許多食物受熱後的變化不能回復原形態。');
  N('na3', 'm2CornHeat', '生玉米粒煮熟後變軟變香，這主要是受什麼影響？', '溫度升高', ['溫度下降', '風力變強（被風吹）', '酸鹼性改變'], '受熱（溫度升高）會讓物質產生變化。');
  N('na3', 'm2IceShape', '刨冰放久了會變成水，主要是什麼改變了？', '形態（固態變液態）', ['形態（液態變氣態）', '形態（液態變固態）', '酸鹼性（酸性變鹼性）'], '溫度上升，固態冰會融化成液態水。');
  N('na3', 'm2ChocoStep', '做愛心巧克力：先隔水加熱融化再倒進模子，接著要怎樣才能定型？', '放進冰水或冷凍庫，讓溫度下降', ['一直泡在熱水裡，讓溫度保持不變', '拿到太陽下晒，讓溫度上升', '用力攪拌，讓它和空氣混在一起'], '液態巧克力受溫度下降影響，會變回固態。');
  N('na3', 'm2PopsicleBack', '綠豆冰棒融成液態後，怎樣讓它比較容易回到固態？', '放進冷凍庫降低溫度', ['放在陽光下', '用摩擦的方式加熱'], '溫度降低，液態可以再結成固態，和冰塊再冷凍類似。');
  N('na3', 'm2LardLike', '豬油受熱變液態、冷卻又變回固態，和下面哪一個最像？', '奶油', ['雞蛋', '線香'], '奶油受熱變液態、冷卻變回固態，可以回復；雞蛋和線香不能。');
  N('na3', 'm2IceDrink', '飲料裡加冰塊，主要會讓飲料怎樣？', '溫度降低', ['溫度升高', '馬上變成氣態', '變成固態，不能喝'], '水加入冰塊可以使溫度降低。');
  N('na3', 'm2PocketChoco', '巧克力放在口袋裡形狀變軟，主要是哪個因素？', '溫度上升（接近體溫）', ['溫度下降（比外面冷）', '被風吹（水分變少）', '碰到水（變得潮溼）'], '人的體溫約 37°C，巧克力受溫度上升影響會改變形態。');
  N('na3', 'm2IncenseBurn', '線香點火後會燃燒，是因為溫度怎樣？', '升高到一定程度', ['降低到 0°C 以下', '先升高，再降回來', '保持不變'], '有些物質受熱達到一定溫度會開始燃燒。');
  N('na3', 'm2MeatHot', '薄肉片下火鍋後變熟、變硬，顏色也改變。冷卻後能變回生肉片嗎？', '不能回復', ['可以變回生的', '放進冰箱就變回生的', '泡在冷水裡就變回生的'], '像雞蛋一樣，受熱後的變化通常不能回復原形態。');
  N('na3', 'm2AllLiquidTF', '下面哪一個受熱以後「不會」變成液態？', '線香', ['巧克力', '奶油', '冰塊'], '線香受熱到一定的溫度會開始燃燒，不會變成液態。巧克力、奶油、冰塊受熱會變成液態。');
  N('na3', 'm3NoJudge', '想判斷一種溶液是酸性還是鹼性，哪一個方法「無法」可靠判斷？', '只用放大鏡看溶液的形狀', ['用紫色高麗菜觀察顏色變化', '在安全前提下聞是否有酸味'], '放大鏡看形狀不能判斷酸鹼；可用紫色高麗菜，或先確認安全再觀察氣味等特徵。');
  N('na3', 'm3NoTaste', '不確定安不安全時，可以用「嘗一口」來判斷酸鹼嗎？', '不可以，不可隨意食用', ['可以，每一種都先嘗', '可以，只嘗一點點就好', '可以，嘗了吐掉就沒關係'], '觀察前要先確認物質安全性，不可隨意食用。');
  N('na3', 'm3InferRed', '未知溶液讓紫色高麗菜變為紅色系，可以推論它比較可能是？', '酸性', ['鹼性', '不是酸性，也不是鹼性', '和肥皂水一樣的性質'], '紫色高麗菜遇到酸性常變為紅色系。');
  N('na3', 'm3InferLikeSoda', '一種溶液的性質和小蘇打水相似，它比較可能是？', '鹼性', ['酸性', '不是酸性，也不是鹼性', '和食醋一樣的性質'], '小蘇打水是鹼性物質。');
  N('na3', 'm3SameSoapColor', '某溶液讓紫色高麗菜呈現的顏色變化和肥皂水相近，它比較可能是？', '鹼性', ['酸性', '不是酸性，也不是鹼性', '和檸檬汁一樣的性質'], '肥皂水是鹼性，高麗菜遇鹼偏藍綠色系。');
  N('na3', 'm3TableSmell', '紀錄表寫「聞起來有酸味」，這瓶溶液比較像？', '食醋或檸檬汁（酸性）', ['肥皂水（鹼性）', '小蘇打水（鹼性）'], '酸性物質通常聞起來有酸味。');
  N('na3', 'm3TableSlip', '紀錄表寫「摸起來滑滑的」，這瓶溶液比較像？', '肥皂水（鹼性）', ['食醋', '檸檬汁'], '鹼性物質通常摸起來滑滑的。');
  N('na3', 'm3TableRed', '紀錄表寫「紫色高麗菜變為紅色系」，溶液比較像？', '酸性物質', ['鹼性物質', '清水', '小蘇打水、肥皂水'], '遇到酸常變紅色系。');
  N('na3', 'm3AllColorTF', '把紫色高麗菜汁加進下面哪一種液體，顏色幾乎不會變？', '清水', ['食醋', '肥皂水', '檸檬汁'], '食醋、檸檬汁是酸性，會讓紫色高麗菜汁變成紅色系；肥皂水是鹼性，會變成藍綠色系。清水不是酸性也不是鹼性，所以還是紫色。不是每一種液體都會讓它變色。');
  N('na3', 'm3FreshTF', '沙拉裡的紫色高麗菜淋上醬汁以後變了顏色，最可能是什麼原因？', '醬汁裡有酸性或鹼性的東西', ['菜放太久，不新鮮了', '醬汁太冰了'], '紫色高麗菜碰到酸性或鹼性的東西會變色，例如碰到食醋會變紅。變色不代表菜不新鮮。');
  N('na3', 'm3FourKids', '小真說「肥皂水是酸性」、小風說「食醋常讓高麗菜變紅」、小隆說「觀察前要先確認安全」、小可說「鹼性常摸起來滑滑的」。誰說錯了？', '小真', ['小風', '小隆', '小可'], '肥皂水是鹼性，不是酸性。');


  // 自然：找錯小偵探。parts 是一句話切成幾段，bad 那一段跟課本不一樣
  function X(u, n, parts, bad, fix, ex) { cards.push({ id: 'nax:' + n, s: 'na', u: u, type: 'spot', label: '找錯：' + parts.join('').slice(0, 10) + '…', q: '這句話有一個地方<b>跟課本不一樣</b>，把它點出來。', parts: parts, bad: bad, fix: fix, ex: ex || '' }); }
  X('na1', 'sunMoon', ['太陽和月亮', '都是西升東落', '。'], 1, '應該是「<b>東升西落</b>」：從東方升起、往西方落下。');
  X('na1', 'south', ['面向南方站好，', '東方在你的右手邊', '。'], 1, '面向南方時，東方在<b>左手邊</b>，西方在右手邊。');
  X('na1', 'first', ['農曆初七、初八是上弦月，', '左半邊亮', '。'], 1, '上弦月是<b>右半邊亮</b>；左半邊亮的是廿二、廿三的下弦月。');
  X('na1', 'cycle', ['月相由缺到圓、再由圓到缺，', '大約需要 15 天', '。'], 1, '約需 <b>29 或 30 天</b>，這就是月相變化的規律性。');
  X('na1', 'tool', ['量高度角時，', '用拳頭比高度角觀測器準確', '。'], 1, '課本說<b>高度角觀測器</b>測量的高度角比較準確。');
  X('na2', 'lily', ['睡蓮的根長在土裡，', '葉片挺出水面，', '是浮葉性植物。'], 1, '睡蓮的葉片是<b>平貼在水面上</b>。葉挺出水面的是挺水性植物，例如蓮。');
  X('na2', 'elodea', ['水蘊草是沉水性植物，', '莖、葉很硬，', '全株長在水中。'], 1, '水蘊草的莖、葉<b>柔軟</b>，可以適應水位和水流的變化。');
  X('na2', 'root', ['蓮藕是蓮', '長在水面下的根', '，裡面有通氣組織。'], 1, '蓮藕是蓮長在水面下的<b>莖</b>。');
  X('na2', 'gill', ['魚呼吸的時候，', '口閉合、鰓蓋閉合，', '水由口進入魚鰓。'], 1, '應該是<b>口張開、鰓蓋閉合</b>，水由口進入魚鰓；口閉合、鰓蓋張開，水才流出來。');
  X('na2', 'scorpion', ['紅娘華是水生昆蟲，', '用鰓呼吸，', '中、後腳細長，可以游泳、爬行。'], 1, '紅娘華用<b>腹部末端的呼吸管</b>呼吸。');
  X('na2', 'frog', ['蝌蚪用鰓呼吸，', '長成青蛙後鰓消失，', '主要用皮膚呼吸。'], 2, '成蛙<b>主要以肺呼吸</b>。');
  X('na2', 'algae', ['廢水或農業肥料流入水域，', '藻類會大量減少，', '水中生物難以呼吸。'], 1, '藻類會<b>大量繁殖</b>，水中生物才會難以呼吸。');
  X('na2', 'putBack', ['到水域調查後，', '把撈到的生物帶回家養', '。'], 1, '觀察完後要<b>放回原來的水域環境</b>。');
  X('na3', 'm1Clear', ['水中含有大量沙、石頭，水會變混濁；', '經過一段時間後，沙、石頭會浮上水面，', '水又恢復清澈。'], 1, '沙、石頭會<b>沉入水底</b>，水才又恢復清澈。');
  X('na3', 'm1Mist', ['溫泉上方的白色水霧，', '是水蒸氣遇熱', '凝結成的小水滴。'], 1, '是水蒸氣<b>遇冷</b>凝結成的小水滴。');
  X('na3', 'm1Rust', ['鐵在', '只有水、沒有空氣的地方，', '會很容易氧化，形成鐵鏽。'], 1, '課本說：鐵在<b>同時有水和空氣</b>的地方，會很容易氧化，形成鐵鏽。');
  X('na3', 'm2Way', ['太陽照射、', '物質燃燒和摩擦等方法，', '可以使溫度降低。'], 2, '這些方法會使溫度<b>升高</b>。把物品放入冰箱、水加入冰塊，才會使溫度降低。');
  X('na3', 'm2Choco', ['固態巧克力受溫度上升影響，會變為液態；', '液態巧克力受溫度下降影響，', '會變為氣態。'], 2, '液態巧克力受溫度下降影響，會變為<b>固態</b>。');
  X('na3', 'm2Egg', ['雞蛋受熱後，', '形態和顏色會發生變化；', '溫度下降後，就會回復原來的形態。'], 2, '雞蛋受熱後的變化<b>不能回復</b>。蛋和線香是「不可回復原形態」的例子。');
  X('na3', 'm3Feel', ['酸性物質通常聞起來有酸味；', '鹼性物質通常', '摸起來刺刺的。'], 2, '鹼性物質通常摸起來<b>滑滑的</b>，例如肥皂水。');
  X('na3', 'm3Soap', ['檸檬汁和食醋是酸性，', '小蘇打水和肥皂水', '也是酸性。'], 2, '小蘇打水和肥皂水是<b>鹼性</b>。');
  X('na3', 'm3Cab', ['沙拉中的紫色高麗菜', '碰到食醋，', '會變成藍綠色。'], 2, '紫色高麗菜碰到食醋（酸性）會變成<b>紅色</b>。');

  // 自然 第四單元 聲光世界真有趣（課本 p.98～125；單元在 UNITS 標 later，學校教到時爸媽再打勾）。
  // id 開頭 s1＝4-1、s2＝4-2、s3＝4-3；nature/sound-light/ 的小測驗也讀這些卡。題目文字不寫頁碼。
  // 4-1 聲音的產生與傳播（p.100～105）
  N('na4', 's1Vibrate', '物體發出聲音時，發出聲音的部位會有什麼現象？', '振動', ['變色', '融化'], '課本：當物體發出聲音時，發出聲音的部位會有振動的現象。');
  N('na4', 's1Stop', '發出聲音的物體，振動停止以後，聲音會怎樣？', '聲音也消失了', ['聲音變得更大', '聲音還是一直響'], '課本：當振動停止，聲音也就消失了。');
  N('na4', 's1Throat', '把手輕輕放在喉嚨上，說話的時候會有什麼感覺？', '有振動的感覺', ['有變熱的感覺', '有變硬的感覺', '什麼感覺都沒有'], '課本：將手輕輕放在喉嚨上，說話時會有振動的感覺。');
  N('na4', 's1Tamb', '拍打鈴鼓發出聲音時，鈴鼓的哪些地方在振動？', '鼓面和金屬片', ['只有鼓面，金屬片不會', '只有金屬片，鼓面不會', '只有拍打鈴鼓的手'], '課本：拍打鈴鼓發出聲音時，鈴鼓的鼓面和金屬片在振動。');
  N('na4', 's1Tri', '用手握住正在響的三角鐵，讓聲音停止。這時候三角鐵有什麼變化？', '從振動變成靜止', ['振動得更厲害', '還是一樣在振動'], '課本：用手握住三角鐵讓聲音停止，三角鐵會從振動變成靜止。');
  N('na4', 's1Chime', '風鈴發出聲音的時候，可以觀察到什麼現象？', '風鈴隨風擺動', ['風鈴靜止不動', '風鈴發出亮光', '風鈴慢慢變熱'], '課本：聲音產生時，可以觀察到物體擺動、水流動等現象。');
  N('na4', 's1Medium', '聲音必須透過什麼才能傳播？', '物質', ['光', '影子'], '課本：聲音必須透過物質才能傳播。空氣是一種物質，水也是一種物質。');
  N('na4', 's1Air', '平時說話的聲音，是透過什麼傳播，讓我們聽見的？', '空氣', ['光線', '桌面', '水'], '課本：平時說話時，聲音透過空氣傳播，使我們能聽見聲音。');
  N('na4', 's1Whistle', '在游泳池的水中，聽得到岸上的哨音嗎？', '聽得到', ['完全聽不到', '要浮出水面才聽得到'], '課本：岸上可以聽到哨音，在水中也可以聽到岸上的哨音。');
  N('na4', 's1Hyp', '為什麼在水中仍然能聽到岸上的哨音？', '聲音可以透過水傳播', ['水會自己發出哨音', '聲音不用透過物質就能傳播'], '課本：聲音必須透過物質才能傳播，水也是一種物質，所以聲音可以透過水傳播。');
  N('na4', 's1Chop', '想在水中製造聲音，課本的同學想到哪一個方法？', '把不鏽鋼筷完全伸入水中互相敲擊', ['在岸上用力拍手', '用手電筒照進水裡', '把不鏽鋼筷輕輕放在水底'], '課本：將不鏽鋼筷完全伸入水中互相敲擊來製造聲音；也可以用兩個硬幣在水裡面互相敲擊。');
  N('na4', 's1Test', '做「聲音透過物質傳播」的實驗，到水中操作之前，要先測試發出的聲音能不能在哪裡傳播？', '空氣中', ['沙子裡', '冰塊裡'], '課本：先利用準備的材料實際測試，發出的聲音能不能在空氣中傳播；再用相同的材料及方法在水中操作。');
  N('na4', 's1Desk', '趴在桌上，可以聽見敲擊桌面的聲音。這時候聲音是透過什麼傳到耳朵的？', '桌面（固體）', ['水（液體）', '光'], '課本：趴在桌上可以聽見敲擊桌面的聲音。圖解筆記：聲音透過桌面傳播。');
  N('na4', 's1Door', '把耳朵貼在門板上，可以聽到門外的聲音。門板是哪一種物質？', '固體', ['液體', '氣體'], '課本：把耳朵貼在門板上，可以聽到門外的聲音。聲音可以透過固體傳播。');
  N('na4', 's1Floor', '搬動家具的聲音和腳步聲，會透過什麼傳到樓下？', '地板', ['水管裡的水', '燈光'], '課本：搬動家具的聲音、腳步聲，會透過地板傳到樓下。這些都是聲音透過固體和空氣傳播的例子。');
  N('na4', 's1Type', '聲音可以透過哪些物質傳播？', '氣體、液體或固體', ['只有氣體', '只有液體', '只有固體'], '課本：聲音可以透過物質傳播，這些物質可以是氣體、液體或固體。');
  N('na4', 's1Wolf', '狼會利用嚎叫聲來做什麼？', '集結同伴', ['求偶', '警告敵人'], '課本：狼會利用嚎叫聲來集結同伴。');
  N('na4', 's1Bird', '五色鳥會利用叫聲來做什麼？', '求偶', ['集結同伴', '警告敵人'], '課本：五色鳥會利用叫聲來求偶。');
  N('na4', 's1Lion', '獅子會利用吼叫聲來做什麼？', '警告敵人', ['求偶', '集結同伴'], '課本：獅子會利用吼叫聲來警告敵人。');
  N('na4', 's1Frog', '蛙用鳴叫聲來做什麼？', '求偶', ['警告敵人', '集結同伴'], '課本：蛙用鳴叫聲來求偶。');
  N('na4', 's1Purpose', '不同動物會發出不同聲音，牠們有不同的目的。下面哪一個是課本說的目的？', '同類間的溝通', ['讓聲音傳得比較快', '讓身體變得溫暖', '讓晚上看得更清楚'], '課本：不同動物會發出不同聲音，牠們有著不同的目的，例如：求偶、警告或是同類間的溝通等。');
  // 4-2 光的直進與反射（p.106～115）
  N('na4', 's2Source', '太陽、明亮的電燈、燭火，都是能發出光的什麼？', '光源', ['影子', '反光板'], '課本：太陽、明亮的電燈、燭火等，都是能發出光的光源。');
  N('na4', 's2Which', '下面哪一個是光源？', '燭火', ['水面', '玻璃'], '課本：太陽、明亮的電燈、燭火等，都是能發出光的光源。水面或玻璃本身不是光源。');
  N('na4', 's2NotSrc', '下面哪一個本身「不是」光源？', '水面', ['太陽', '明亮的電燈'], '課本：水面或玻璃本身不是光源，但是有時候會在它們的表面看到光。');
  N('na4', 's2Night', '在太陽下山的夜晚，要怎麼看見周遭環境？', '借助其他照明', ['仔細聽周圍的聲音', '等物體自己發出光', '戴上太陽眼鏡'], '課本：在太陽下山的夜晚，就需要借助其他照明來看見周遭環境。用手電筒照明，就可以在黑暗中看見物體。');
  N('na4', 's2Shadow', '光被什麼樣的物體阻擋時，會形成影子？', '不透明的物體', ['透明的物體', '空氣'], '課本：光被不透明的物體阻擋時會形成影子。');
  N('na4', 's2Opp', '影子的方向和光源的方向有什麼關係？', '方向相反', ['方向相同', '沒有關係'], '課本：影子和光源的方向相反。');
  N('na4', 's2Shape', '影子的形狀和物體的形狀比起來怎麼樣？', '相似', ['上下相反，左右相同', '都是圓形的', '比物體本身還清楚'], '課本：影子的形狀和物體的形狀相似。');
  N('na4', 's2Stage', '舞臺上的燈所照射出來的光，看起來是什麼樣子？', '一直線的', ['彎彎曲曲的', '繞圈圈的'], '課本：舞臺上的燈所照射出來的光，看起來都是一直線的。');
  N('na4', 's2Laser', '雷射筆發出的光線通過煙箱時，行進路線是什麼樣子？', '直的', ['彎的', '一圈一圈的'], '課本：雷射筆發出的光線通過煙箱時，雷射光的行進路線是直的。');
  N('na4', 's2HoseTool', '做「觀察光行進的方向」的實驗時，排水軟管的一端要連接什麼？', '手電筒', ['水龍頭', '哨子', '鏡子'], '課本：準備長度約 30 公分的排水軟管，並在排水軟管的一端連接手電筒。');
  N('na4', 's2HoseS', '排水軟管呈現直線時，手電筒的光能通過軟管嗎？', '可以通過', ['無法通過', '裝滿水才能通過', '只有白天才能通過'], '課本圖解筆記：軟管是直的，光可以通過水管；軟管彎曲，光無法通過水管。');
  N('na4', 's2HoseB', '排水軟管呈現彎曲時，手電筒的光能通過軟管嗎？', '無法通過', ['可以通過', '光會跟著軟管轉彎'], '課本圖解筆記：軟管彎曲時，光無法通過水管。因為光是直線前進的。');
  N('na4', 's2Line', '舞臺上的燈、手電筒和雷射筆所發出的光，是怎麼前進的？', '直線前進', ['彎彎曲曲的前進', '繞著圈圈前進'], '課本：舞臺上的燈、手電筒和雷射筆等，它們所發出的光都是直線前進的。');
  N('na4', 's2Life', '下面哪一個現象，可以觀察到光是直線前進？', '門縫中透出的燈光', ['風鈴隨風擺動', '在水中聽到哨音'], '課本：汽車的燈光、門縫中透出的燈光、樹林間透出的光線，都可以觀察到光是直線前進。');
  N('na4', 's2Water', '波光粼粼的水面上，看見閃閃發光的陽光。水面本身是光源嗎？', '不是光源', ['是光源', '白天是光源，晚上不是'], '課本：水面或玻璃本身不是光源，但是有時候會在它們的表面看到光。');
  N('na4', 's2Smooth', '什麼樣的物品容易反光？', '表面光滑的物品', ['表面不光滑的物品', '會發出聲音的物品'], '課本：表面光滑的物品容易反光。');
  N('na4', 's2Eraser', '下面哪一個物品不容易看到反光情形？', '橡皮擦', ['鏡子', '不鏽鋼餐具'], '課本：橡皮擦摸起來不光滑，不容易看到反光情形。不鏽鋼餐具的表面很光滑，鏡子的反光情形很明顯。');
  N('na4', 's2Slit', '做光的反射實驗時，鏡子和手電筒要怎麼放？', '分別放在紙板的兩側', ['都放在紙板的同一側', '都用紙板完全蓋住'], '課本：將鏡子和手電筒分別置於紙板的兩側，打開手電筒，觀察光的行進路線。紙板上有一道縫隙。');
  N('na4', 's2Mirror', '光照射在表面比較光滑的鏡子上時，會怎樣？', '改變行進的方向，產生反射', ['直接穿過鏡子', '停在鏡子上不動'], '課本：光照射在表面比較光滑的鏡子上時，會改變行進的方向而產生反射，稱為光的反射現象。');
  N('na4', 's2Name', '光照到鏡子，改變了行進的方向。這叫做光的什麼現象？', '反射現象', ['振動現象', '傳播現象'], '課本：光照射在表面比較光滑的鏡子上時，會改變行進的方向而產生反射，稱為光的反射現象。');
  N('na4', 's2RefLine', '反射的光是怎麼前進的？', '直線前進', ['彎彎曲曲的前進', '繞著圈圈前進'], '課本：反射的光也是直線前進。');
  N('na4', 's2Dir', '手電筒從不同方向照到鏡子時，反射的方向會怎樣？', '也會不同', ['都一樣', '光不會反射'], '課本：從不同方向照到鏡子時，反射的方向也會不同。光的反射有一定的方向。');
  N('na4', 's2Moon', '月球本身會發光嗎？', '不會', ['會', '只有晚上會', '只有滿月的時候會'], '課本（充電站）：月球本身不會發光，我們所看到的月光其實是月球表面反射太陽光而來。');
  N('na4', 's2Moonlight', '我們看到的月光，其實是怎麼來的？', '月球表面反射太陽光', ['月球自己發出的光', '月球反射路燈的光'], '課本（充電站）：我們所看到的月光其實是月球表面反射太陽光而來。');
  N('na4', 's2Soft', '和強烈的陽光比起來，反射而來的月光怎麼樣？', '比較柔和', ['更強烈', '完全一樣'], '課本（充電站）：反射而來的月光比較柔和，可以直接用眼睛觀察。');
  N('na4', 's2Shade', '汽車遮陽板是利用光的反射現象設計的。它有什麼用處？', '反射陽光，減少陽光直射車內的量', ['把陽光儲存起來發電', '讓車子裡面更亮'], '課本：汽車遮陽板可反射陽光，減少陽光直射車內的量。');
  N('na4', 's2Road', '路上的反光裝置有什麼用處？', '提醒用路人，避免發生事故', ['指引船隻航行', '管制車輛的數量', '把陽光存起來發電'], '課本：路上的反光裝置可以提醒用路人，避免發生事故。');
  N('na4', 's2Board', '拍攝照片時，可以利用什麼來調整光線？', '反光板', ['萬花筒', '警示燈', '放大鏡'], '課本：拍攝照片時，可以利用反光板調整光線，拍出好看的圖照。');
  N('na4', 's2Vest', '反光背心上的反光條有什麼效果？', '警示效果，可以保護人們的安全', ['自己會發光，可以當手電筒用', '會發出警鈴聲，提醒別人', '可以擋住太陽，讓身體涼快'], '課本：反光背心上的反光條具有警示效果，可以保護人們的安全。');
  // 4-3 聲音和光的應用（p.116～119；科學閱讀「萬花筒」p.120～121）
  N('na4', 's3Song', '課本說，歌聲可以傳遞什麼？', '情感', ['電', '養分'], '課本：歌聲可以傳遞情感。');
  N('na4', 's3Voice', '運用語音輸入，可以做什麼？', '搜尋資料或編輯文件', ['指引船隻航行', '管制交通'], '課本：運用語音輸入來搜尋資料或編輯文件。');
  N('na4', 's3Alarm', '火災警報器會發出警鈴，是為了什麼？', '提醒住戶注意消防安全', ['傳遞情感', '指引船隻航行'], '課本：火災警報器會發出警鈴，提醒住戶注意消防安全。');
  N('na4', 's3Light', '燈塔的燈光可以做什麼？', '指引船隻航行', ['提醒住戶注意消防安全', '製造養分'], '課本：燈塔的燈光可以指引船隻航行。');
  N('na4', 's3Solar', '太陽能路燈透過什麼，將陽光轉換成電儲存下來？', '太陽能光電板', ['反光板', '火災警報器'], '課本：太陽能路燈透過太陽能光電板，將陽光轉換成電儲存下來，等到夜間再使路燈發光照亮道路。');
  N('na4', 's3SolarN', '太陽能路燈儲存下來的電，什麼時候讓路燈發光照亮道路？', '夜間', ['中午', '早上太陽剛出來', '下午'], '課本：將陽光轉換成電儲存下來，等到夜間再使路燈發光照亮道路。');
  N('na4', 's3Traffic', '交通號誌燈可以做什麼？', '管制交通', ['傳遞情感', '指引船隻', '提醒防火'], '課本：交通號誌燈可以管制交通。');
  N('na4', 's3Plant', '植物被陽光照射，可以製造什麼？', '生長所需的養分', ['生長所需的水分', '土壤裡的肥料', '自己發出的亮光'], '課本：植物被陽光照射，可以製造生長所需的養分。');
  N('na4', 's3KindS', '下面哪一個是「聲音」的應用？', '語音輸入', ['燈塔的燈光', '交通號誌燈'], '課本圖解筆記：語音輸入、警鈴是聲音的應用；燈塔的燈光、交通號誌是光的應用。');
  N('na4', 's3KindL', '下面哪一個是「光」的應用？', '燈塔的燈光', ['語音輸入', '火災警報器的警鈴'], '課本圖解筆記：燈塔的燈光、交通號誌是光的應用；語音輸入、警鈴是聲音的應用。');
  N('na4', 's3Police', '警車同時用了聲音和光。它用的是哪兩種？', '警示燈和鳴笛', ['歌聲和燭火', '語音輸入和月光'], '課本圖解筆記：警車是「警示燈＋鳴笛提示」，聲音和光一起用。');
  N('na4', 's3Firework', '煙火同時有聲音和光。它的聲音和光是什麼？', '爆炸聲和火光', ['鳴笛聲和警示燈', '歌聲和燈塔的燈光'], '課本圖解筆記：煙火是「爆炸聲＋火光」。');
  N('na4', 's3Kal', '萬花筒是利用光的什麼來形成影像？', '反射', ['振動', '影子'], '課本（科學閱讀）：萬花筒是一種有趣的光學玩具，它是利用光的反射來形成影像。');
  N('na4', 's3Kal3', '萬花筒裡，是把幾面鏡子圍成三角形？', '三面', ['兩面', '四面', '五面'], '課本（科學閱讀）：將三面鏡子圍成三角形，再放入一個圓筒裡，然後將紙花放進去。');
  N('na4', 's3See', '我們為什麼可以看見自己不發光的物體？', '物體被光照射後，一部分的光反射到眼睛', ['物體自己會發出光', '眼睛會發出光照亮物體'], '課本（科學閱讀）：我們可以看見自己不發光的物體，是因為這些物體被光照射後，一部分反射到眼睛，形成影像。');

  // —— 補題：4-1～4-3 ——
  N('na4', 's1ConcertAir', '在室外音樂會聽到歌聲，聲音主要透過什麼傳播？', '空氣（氣體）', ['舞臺的燈光（光）', '地面（固體）', '水（液體）'], '平時聽到的聲音多半透過空氣傳播。');
  N('na4', 's1BalletWater', '水中芭蕾表演時，水裡的人聽得到聲音，說明聲音可以透過什麼傳播？', '水（液體）', ['只有空氣（氣體）', '只有固體', '不用透過任何物質'], '聲音可以透過液體傳播。');
  N('na4', 's1StethSolid', '醫生用聽診器貼著身體聽心跳，聲音主要透過什麼傳到耳朵？', '聽診器（固體）和管子裡的空氣', ['只有水（液體）', '只有空氣，不用經過固體', '不用透過任何物質'], '聲音先傳到聽診器（固體），再經過管子裡的空氣（氣體）傳到耳朵。');
  N('na4', 's1StreamMedium', '溪流的流水聲能傳到耳朵，說明聲音可以透過哪些物質？', '液體和氣體等物質', ['只有氣體，不能透過液體', '只有固體', '不用透過任何物質'], '流水是液體，周圍還有空氣，聲音透過物質傳播。');
  N('na4', 's1CupPhone', '兩個紙杯中間用棉線連起來當電話，棉線傳聲是透過什麼？', '固體（棉線）', ['液體（杯子裡的水）', '氣體（杯子外的風）', '光（照在棉線上的光）'], '棉線是固體，聲音可以透過固體傳播。');
  N('na4', 's1AllAroundTF', '教室正中間的鬧鐘響了。坐在它前、後、左、右的同學，誰聽得到？', '四個方向的同學都聽得到', ['只有坐在鬧鐘前面的同學', '只有離鬧鐘最近的一位同學'], '聲音會透過周圍的空氣，往四面八方傳出去。');
  N('na4', 's1InvisibleTF', '聲音本身是看不見的。想知道一個東西是不是正在發出聲音，除了用耳朵聽，還可以觀察什麼？', '它有沒有在振動', ['它有沒有變顏色', '它有沒有影子'], '我們用耳朵聽聲音，眼睛看不到聲音本身；但是發出聲音的地方會振動，可以用看的或用手摸出來。');
  N('na4', 's1WhisperTF', '很小聲說話的時候，把手輕輕放在喉嚨上，會有什麼感覺？', '還是有振動，只是比較輕微', ['完全沒有振動', '振動得比大聲說話還厲害'], '說話的時候喉嚨都會振動；小聲說話時只是振動比較輕微。');
  N('na4', 's1ChopAirWater', '筷子在空氣中和水中都能敲出聲音，可以推論什麼？', '聲音可以透過氣體和液體傳播', ['聲音只能透過固體', '水中完全不能傳聲'], '空氣是氣體、水是液體，兩邊都能聽到敲擊聲。');
  N('na4', 's2ShadowSameDirTF', '手電筒從杯子的「左邊」照過來，杯子的影子會出現在哪一邊？', '右邊', ['左邊', '左右兩邊都有'], '影子的方向和光源的方向相反。光從左邊來，影子就在右邊。');
  N('na4', 's2RedShadowTF', '太陽下，紅色汽車的影子看起來是什麼樣子？', '暗暗的，不是紅色', ['和車子一樣是紅色的', '亮亮的白色'], '影子是光被擋住以後形成的暗區，和物體本身的顏色沒有關係。');
  N('na4', 's2SameShapeTF', '用手電筒從不同的角度照同一個杯子，影子會怎樣？', '形狀和長短會跟著改變', ['不管怎麼照都一模一樣', '角度一變，影子就不見了'], '影子的形狀和物體相似，但是光照過來的角度不同，影子的形狀和長短也會不一樣。');
  N('na4', 's2DarkSee', '停電後房間一片漆黑，為什麼暫時看不到物體？', '缺少光照', ['物體自己不再發光了', '物體的影子不見了', '空氣變得不透明了'], '沒有光，物體反射不到眼睛，就看不清楚。');
  N('na4', 's2NoBend', '光遇到障礙物時，會自己轉彎繞過去嗎？', '不會，光是直線前進', ['會，像水流一樣轉彎', '會，碰到東西就繞到後面', '不會，光碰到東西就停在空中'], '軟管彎曲時光就過不去，說明光直線前進、不會自己轉彎。');
  N('na4', 's2PathMirror', '手電筒的光照到鏡子後，比較合理的描述是？', '改變方向再直線前進（反射）', ['停在鏡子裡，不再前進', '穿過鏡子，照原來的方向前進', '沿著鏡子的表面，轉彎前進'], '光照射光滑鏡子會反射，反射的光仍直線前進。');
  N('na4', 's2PathHose', '排水軟管彎曲時，手電筒的光走哪一條「不合理」？', '光跟著軟管彎彎曲曲通過', ['光無法通過彎曲的軟管', '軟管伸直時光可以通過'], '光不會跟著彎管轉彎通過。');
  N('na4', 's2DiscShine', '下面哪一個比較容易看到反光？', '光碟片光滑的那一面', ['粗糙的黑紙', '草地'], '表面光滑的物品容易反光。');
  N('na4', 's2FoilShine', '錫箔紙和橡皮擦比起來，哪一個比較容易反光？', '錫箔紙', ['橡皮擦', '兩種一樣容易', '兩種都不會反光'], '錫箔紙表面較光滑，橡皮擦不光滑、不容易反光。');
  N('na4', 's2DarkMethod', '在黑暗中想看清桌上的東西，下面哪一個方法有用？', '打開手電筒或電燈', ['拿一面鏡子對著桌子', '敲敲桌子，聽聽聲音', '穿上反光背心'], '需要光源照明；鏡子本身不是光源。');
  N('na4', 's2GlassWall', '夏天看到高樓玻璃帷幕反射刺眼的陽光，這是光的什麼現象？', '反射', ['直線前進', '形成物體的影子', '自己發光'], '玻璃表面光滑，容易產生光的反射現象。');
  N('na4', 's3AdBoard', '路邊靜靜立著的廣告看板，主要靠什麼讓人注意？', '光（看到畫面）', ['聲音（聽到廣告歌）', '振動（摸到在動）', '影子（看到黑影）'], '看板靠光線照射或發光，讓我們用眼睛看到。');
  N('na4', 's3PhoneRing', '電話鈴聲是聲音還是光的應用？', '聲音', ['光', '聲音和光都有', '聲音和光都沒有'], '鈴聲用聲音提醒我們。');
  N('na4', 's3SchoolBroadcast', '學校廣播通知大家集合，主要利用什麼？', '聲音', ['光（燈光）', '影子', '光的反射'], '廣播用聲音傳遞訊息。');
  N('na4', 's3Crossing', '平交道同時有鈴聲和閃紅燈，是同時用了什麼？', '聲音和光', ['只有聲音', '只有光', '影子和反射'], '鈴聲是聲音、閃燈是光，兩者一起提醒用路人。');
  N('na4', 's3Ambulance', '救護車又閃燈又鳴笛，和警車類似，是同時用了什麼？', '警示燈光和鳴笛聲', ['爆炸聲和火光', '哨子聲和發光指揮棒', '歌聲和燈塔的燈光'], '燈光是光、鳴笛是聲音，一起提示。');
  N('na4', 's3TrafficCop', '交通警察吹哨子又揮發光指揮棒，同時用了什麼？', '聲音和光', ['只有聲音', '只有光', '影子和反射'], '哨音是聲音，指揮棒的光讓人看見手勢。');
  N('na4', 's3NotSoundApp', '下列哪一個「不是」聲音的應用？', '太陽能路燈照亮道路', ['語音輸入', '火災警報器的警鈴'], '太陽能路燈是光（電）的應用；語音輸入和警鈴才是聲音的應用。');

  // 找錯小偵探：4-1～4-3（其他段和課本一樣，只有一段不一樣）
  // 2026/12/08 自然評量（第 3、4 單元）的錯題：直進和反射分不清、紫色高麗菜的變色、只能用文章裡寫到的事回答。都是自己出的同類型題目，id 加進 MUST。id 照這個單元的習慣用 s1／s2／m3 開頭，單元頁的分節小測驗才抽得到。
  N('na4', 's2HwShadowWhy', '影子會出現，主要是因為光的哪一個性質？', '光直線前進，被不透明的東西擋住', ['光碰到東西會反射回來', '光會轉彎繞到東西後面'], '光是直線前進的，照到不透明的東西過不去，後面就出現影子。影子是「直進」，不是「反射」。');
  N('na4', 's2HwBeam', '從窗簾的縫照進來的陽光，看起來是一道直直的光。這主要說明什麼？', '光是直線前進的', ['光碰到窗簾反射了', '光會自己轉彎'], '看到「一道直直的光」（門縫、窗簾縫、樹林間的光線、雷射光束），說的都是光的直進。');
  N('na4', 's2HwReflectWhich', '下面哪一個是光的「反射」現象？', '平靜的湖面映出山的倒影', ['手電筒照出一道直直的光', '太陽下旗桿的影子', '從門縫透出來的光'], '鏡子、水面、玻璃這些光滑的表面把光反射回來，才看得到倒影。光束和影子說的是光的直進。');
  N('na4', 's2HwReflectNot', '下面哪一個「不是」利用光的反射做的？', '橡皮擦', ['汽車遮陽板', '反光背心', '腳踏車的反光片'], '遮陽板把陽光反射回去、反光背心和反光片把車燈的光反射回去，都是利用反射。別漏了遮陽板。');
  N('na4', 's1HwEvidence', '<span class="dsent">潛水員在海裡聽到遠處傳來鯨魚的叫聲。原來鯨魚會用聲音和同伴聯絡。</span><br>只看這段文字，可以知道什麼？', '聲音可以在水中傳播', ['聲音可以在空氣中傳播', '聲音不能在固體中傳播'], '聲音也能在空氣中傳播，但是這段文字只寫了海裡的事。題目問「只看這段文字」，就只能選文章裡有寫到的。');
  N('na3', 'm3HwAlkali', '把紫色高麗菜汁滴進下面哪一種液體，會變成藍綠色？', '包鹼粽用的鹼水', ['乳酸飲料', '檸檬汁'], '變藍綠色是遇到鹼性，鹼水是鹼性。乳酸飲料和檸檬汁喝起來酸酸的，是酸性，會變紅色系。');
  X('na4', 's1Vibrate', ['當物體發出聲音時，', '發出聲音的部位', '會有變色的現象。'], 2, '發出聲音的部位會有<b>振動</b>的現象。');
  X('na4', 's1Stop', ['當物體的振動停止，', '聲音', '就變得更大了。'], 2, '當振動停止，聲音也就<b>消失</b>了。');
  X('na4', 's1Medium', ['聲音必須透過物質才能傳播，', '空氣是一種物質，', '水不是物質。'], 2, '<b>水也是一種物質</b>，所以聲音可以透過水傳播。');
  X('na4', 's1Type', ['聲音可以透過物質傳播，', '這些物質可以是氣體、液體，', '但是不能是固體。'], 2, '這些物質可以是氣體、液體或<b>固體</b>。例如：趴在桌上可以聽見敲擊桌面的聲音。');
  X('na4', 's1Floor', ['搬動家具的聲音，', '會透過水', '傳到樓下。'], 1, '會透過<b>地板</b>傳到樓下。');
  X('na4', 's1Animal', ['狼會利用嚎叫聲來集結同伴，', '五色鳥會利用叫聲來求偶，', '獅子會利用吼叫聲來求偶。'], 2, '獅子會利用吼叫聲來<b>警告敵人</b>。');
  X('na4', 's2Source', ['太陽、明亮的電燈、', '水面等，', '都是能發出光的光源。'], 1, '課本說的是太陽、明亮的電燈、<b>燭火</b>。水面本身不是光源。');
  X('na4', 's2Shadow', ['光被不透明的物體阻擋時會形成影子，', '影子和光源的方向相同，', '影子的形狀和物體的形狀相似。'], 1, '影子和光源的方向<b>相反</b>。');
  X('na4', 's2Hose', ['排水軟管呈現直線時，光可以通過；', '排水軟管呈現彎曲時，', '光也可以通過。'], 2, '軟管彎曲時，光<b>無法通過</b>，因為光是直線前進的。');
  X('na4', 's2Line', ['舞臺上的燈、手電筒和雷射筆等，', '它們所發出的光', '都是彎彎曲曲前進的。'], 2, '它們所發出的光都是<b>直線前進</b>的。');
  X('na4', 's2Reflect', ['光照射在表面比較光滑的鏡子上時，', '會改變行進的方向而產生反射，', '反射的光是彎彎曲曲前進的。'], 2, '反射的光也是<b>直線前進</b>。');
  X('na4', 's2Smooth', ['不鏽鋼餐具的表面很光滑，容易看到反光情形；', '橡皮擦摸起來不光滑，', '也很容易看到反光情形。'], 2, '橡皮擦<b>不容易</b>看到反光情形。表面光滑的物品才容易反光。');
  X('na4', 's2Moon', ['月球本身會發光，', '我們看到的月光', '比強烈的陽光柔和。'], 0, '<b>月球本身不會發光</b>。月光是月球表面反射太陽光而來。');
  X('na4', 's3Light', ['火災警報器會發出警鈴，提醒住戶注意消防安全；', '燈塔的燈光', '可以管制交通。'], 2, '燈塔的燈光可以<b>指引船隻航行</b>。管制交通的是交通號誌燈。');
  X('na4', 's3Solar', ['太陽能路燈透過太陽能光電板，', '將陽光轉換成電儲存下來，', '等到白天再使路燈發光。'], 2, '等到<b>夜間</b>再使路燈發光照亮道路。');
  X('na4', 's3Kal', ['萬花筒是一種有趣的光學玩具，', '它是利用光的直線前進', '來形成影像。'], 1, '萬花筒是利用光的<b>反射</b>來形成影像。');

  // 如果這樣會怎樣：選錯時畫出「你選的那個」會是什麼樣子，再跟正確的比
  var WI = {
    'na:shuo': { t: 'moon', ang: { '朔（看不到月亮）': 0, '望（圓圓的）': 180, '上弦月': 90 } },
    'na:first': { t: 'moon', ang: { '上弦月，右半邊亮': 90, '下弦月，左半邊亮': 270, '整個圓圓的': 180 } },
    'na:wang': { t: 'moon', ang: { '望': 180, '朔': 0, '下弦月': 270 } },
    'na:last': { t: 'moon', ang: { '下弦月，左半邊亮': 270, '上弦月，右半邊亮': 90, '看不到月亮': 0 } },
    'na:right': { t: 'moon', ang: { '右邊': 90, '左邊': 270 } },
    'na:lotus': { t: 'plant', plant: '蓮' }, 'na:lily': { t: 'plant', plant: '睡蓮' }, 'na:hyacinth': { t: 'plant', plant: '布袋蓮' },
    'na:elodea': { t: 'plant', plant: '水蘊草' }, 'na:lettuce': { t: 'plant', plant: '大萍' }
  };
  cards.forEach(function (c) { if (WI[c.id]) c.wi = WI[c.id]; });

  function hid(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); } // 用題目文字做 id，頁面題目換順序也不會亂

  // 社會：從各課頁面的小測驗整理（地形、地圖只放標成課本的題目；氣候、人口放選擇題和是非題）
  var SO = [
    ["so1","地圖是根據什麼畫出來的？",["畫圖的人自己的想像","真實的景物和各種資料","遊客寫的旅行心得","故事書裡的插圖"],1,"地圖是依據實際景物與各種資料繪製而成的。"],
    ["so1","下列哪一個「不是」地圖四要素？",["景點介紹","圖名","比例尺","圖例"],0,"地圖四要素是：圖名、方向標、比例尺、圖例。"],
    ["so1","「圖名」告訴我們什麼？",["地圖縮小了多少","哪一邊是北方","符號代表什麼景物","地圖的名稱或主題"],3,"圖名是地圖的名稱或主題。"],
    ["so1","「方向標」有什麼用？",["計算距離","表示景物","辨識方位","說明主題"],2,"方向標用來辨識方位（課本的方向標標出北、東、南、西）。"],
    ["so1","「比例尺」有什麼用？",["用符號表示真實的景物","告訴我們這張地圖的主題","指出地圖上哪一邊是北方","可以算出兩地的實際距離"],3,"比例尺代表地圖縮小的比例，可以計算實際距離。"],
    ["so1","「圖例」是什麼？",["用線段表示地圖縮小的比例","用箭頭表示北方在哪一邊","用簡單的符號表示真實的景物","用一行字寫出地圖的主題"],2,"圖例是用簡單符號來表示地面的實際景物。"],
    ["so1","如果地圖上沒有「圖例」，可能會發生什麼事？",["看不懂符號代表什麼","找不到哪一邊是北方","不知道地圖的主題","算不出實際的距離"],0,"沒有圖例，就無法了解符號代表的景物。"],
    ["so1","想知道臺灣分成哪些縣市，最適合看哪一種地圖？",["衛星影像圖","行政區域圖","交通觀光導覽圖","鐵道路線圖"],1,"行政區域圖可以看出區域的劃分。"],
    ["so1","去旅行時想知道景點和交通路線，最適合看？",["交通觀光導覽圖","行政區域圖","衛星影像圖","人口分布圖"],0,"交通觀光導覽圖主要標示觀光景點與交通路線。"],
    ["so1","想看到建築物真實的樣子、土地怎麼利用，最適合看？",["行政區域圖","交通觀光導覽圖","衛星影像圖","鐵道路線圖"],2,"衛星影像圖從高空往地面拍照，能顯示建築物與土地利用情形。"],
    ["so1","我們要怎麼選擇合適的地圖？",["選圖例最多的","選範圍最大的","選顏色最鮮豔的","依照使用的需求"],3,"依據需求選擇：旅遊用觀光導覽圖、規畫路線用電子地圖……"],
    ["so1","為什麼地圖會有不同的呈現方式？",["因為紙張大小不同","因為使用需求不同","因為畫圖的時間不同","因為印刷的顏色不同"],1,"使用需求不同，所以地圖有不同的呈現方式。"],
    ["so1","下列哪一件事，電子地圖「做不到」？",["沒有手機或電腦也能使用","放大、縮小地圖","搜尋地點","規畫路線、導航"],0,"電子地圖可以搜尋地點、局部放大縮小、定位和導航，規畫路線時還會預估路線和時間。"],
    ["so1","在電子地圖按下「規畫路線」並確認出發地點後，電子地圖會幫我們做什麼？",["標出各縣市的人口數","預測路上會不會下雨","預估路線和行進時間","告訴我們車票還剩幾張"],2,"課本：電子地圖會預估路線及時間，還會顯示不同交通工具的行進時間。"],
    ["so1","在電子地圖上把右下方的「黃色人形」拖到地圖上，可以做什麼？",["看到那個地方的衛星影像","把那個地方設成目的地","查那個地方的公車時刻","觀看那個地方的街景"],3,"課本：拖動黃色人形到地圖上，會出現該區域的街景圖，還可以拉動箭頭移動觀看。"],
    ["so1","地圖上沒有畫方向標的時候，通常上面是哪一個方向？",["北","南","東","西"],0,"一般的地圖大多是上北、下南、左西、右東。有方向標的話，還是要先看方向標。"],
    ["so1","想在電子地圖上看清楚學校附近的小巷子，要怎麼做？",["把地圖縮小","把地圖放大","按下「規畫路線」","改看行政區域圖"],1,"放大看細節，縮小看全貌。"],
    ["so1","同一個地方的電子地圖和衛星影像圖，下列何者正確？",["標示的地點不同，但用途相同","兩種都看得到真實的建築物","兩種都會標出路名和店名","標示同樣的地點，但用途不同"],3,"兩張圖標示同樣的地點，卻有不同的用途。"],
    ["so1","以前搭火車，人們會用紙本鐵道路線圖，再搭配什麼來規畫路線？",["雨量氣溫圖","火車時刻表","衛星影像圖","行政區域圖"],1,"課本單元開場：以前搭火車會用紙本鐵道路線圖，搭配火車時刻表規畫路線；現在可以用電子地圖查詢。"],
    ["so1","要向外縣市的同學說明我們學校的位置，課本探究提到哪一個好方法？",["說明附近知名的地標，或寫下學校完整的地址","告訴他學校在我家的哪一邊","告訴他從我家走到學校要幾分鐘","告訴他學校的操場和校門是什麼樣子"],0,"探究社會有絕招：可以說明附近知名的地標、寫下學校完整的地址，也可以善用不同類型的地圖。"],
    ["so1","下列哪一個是「圖例」的例子？",["地圖上方寫著「新竹市地圖」","畫著北、東、南、西的十字","用 卍 代表寺廟","一小段線旁邊寫著「1 公里」"],2,"圖例用簡單符號表示地面的實際景物；「新竹市地圖」是圖名；畫著東西南北的是方向標。"],
    ["so1","課本說，透過圖名、方向標、比例尺和圖例，可以從地圖上做什麼？",["知道家鄉每個月的雨量和氣溫","找到家鄉的位置，了解道路和河流","算出家鄉這幾年的人口變化","看到家鄉每一棟房子真實的樣子"],1,"課本：透過這些工具，可以從地圖上尋找家鄉的位置，了解家鄉景點、道路與河流的分布。"],
    ["so1","用電子地圖介紹學校位置給外縣市的同學，課本提到可能會遇到什麼問題？",["地圖不能放大或縮小","找不到學校附近的道路","不能搜尋學校的名稱","需要有網路和設備"],3,"探究社會有絕招：電子地圖比較明確，但需要有網路與設備。"],
    ["so1","課本中，家人從臺中開車去彰化的扇形車庫，用什麼幫忙導航？",["行政區域圖","鐵道路線圖","電子地圖","衛星影像圖"],2,"課本：電子地圖會顯示道路、商家、學校等資訊，適合用來規畫路線，也有導航功能。"],
    ["so2","想知道臺中市分成哪些區、哪一區最大，最適合看哪一種地圖？",["行政區域圖","交通路線圖","觀光導覽圖","衛星影像圖"],0,"行政區域圖可以看出區域的劃分和大小。"],
    ["so2","從課本的臺中市行政區域圖可以看出，和平區和東勢區比起來怎麼樣？",["東勢區的面積比和平區大","兩區的面積一樣大","從這張圖看不出哪一區大","和平區的面積比東勢區大"],3,"課本：從圖上可以看到，和平區的面積比東勢區大。"],
    ["so2","下列哪一組是臺中市靠臺灣海峽的區？",["和平、新社、東勢","大甲、清水、梧棲","北屯、南屯、西屯","豐原、潭子、大雅"],1,"由北到南：大甲、大安、清水、梧棲、龍井。"],
    ["so2","規畫交通路線時，下面哪一件事「最不需要」考慮？",["要花多少時間","要換幾次車","目的地住了多少人","車票要多少錢"],2,"時間、費用、換車次數、方不方便都要考慮；目的地住了多少人，不影響怎麼搭車。"],
    ["so2","課本中，嘉家想從臺北搭大眾運輸「直達」日月潭，可以搭什麼？",["客運","捷運","高鐵","臺鐵"],0,"課本的第二種方法：從臺北搭客運直達日月潭。第一種是先搭臺鐵或高鐵到臺中，再轉南投客運。"],
    ["so2","嘉家先搭臺鐵或高鐵到臺中，課本說接著可以轉搭什麼到日月潭？",["臺中捷運","日月潭纜車","遊湖的船","南投客運"],3,"課本：到臺中後，可以考慮轉搭南投客運（臺中→草屯→埔里→日月潭）。"],
    ["so2","到日月潭玩，想知道碼頭、遊客中心、纜車站在哪裡，最適合看？",["觀光導覽圖","行政區域圖","衛星影像圖","鐵道路線圖"],0,"觀光導覽圖會標出景點和旅遊設施。"],
    ["so2","日月潭交通觀光導覽圖上的「伊達邵」，是哪一族的部落名？",["達悟族","排灣族","邵族","阿美族"],2,"課本：「伊達邵」為邵族的部落名，所以日月潭有些景點以此命名。"],
    ["so2","課本說，縣市行政區域圖會標示出哪些資訊？",["各個景點的位置、開放時間和門票價錢","縣市的位置、涵蓋的鄉鎮市區和相鄰縣市的名稱","各個車站的位置、發車時間和轉車地點","各地每個月的雨量、氣溫和風向"],1,"課本：縣市行政區域圖會標示縣市的位置、涵蓋的鄉鎮市區，以及相鄰縣市的名稱。"],
    ["so2","搭臺鐵、高鐵、捷運或客運時，看「交通路線圖」最能幫我們知道什麼？",["車站附近有哪些景點和餐廳","這一班車還有沒有座位","經過哪些車站、要在哪裡轉車","經過的鄉鎮住了多少人"],2,"課本：交通路線圖有經過地點與路線等重要訊息，可以知道經過哪些車站、要在哪裡轉車。"],
    ["so2","課本中，嘉家從臺北去日月潭，下列哪一種走法「不是」課本提到的？",["搭高鐵到臺中，再轉搭南投客運","搭臺鐵到臺中，再轉搭南投客運","從臺北搭客運直達日月潭","從臺北搭高鐵直達日月潭"],3,"課本的兩種方法：①搭臺鐵或高鐵到臺中，再轉南投客運；②從臺北搭客運直達日月潭。"],
    ["so2","嘉家在日月潭水社吃的茶葉蛋，課本說是用什麼煮的？",["高山種的烏龍茶","當地盛產的紅茶","當地種的咖啡","清香的綠茶"],1,"課本：水社的茶葉蛋是用當地盛產的紅茶煮的，商店街也賣很多茶類商品。"],
    ["so2","從導覽圖上看到日月潭的「碼頭」，可以知道遊客能在那裡做什麼？",["搭船遊湖","搭纜車看風景","租腳踏車","詢問旅遊資訊"],0,"學習攻略：碼頭旁的船舶可以帶遊客遊覽日月潭，從地圖可以看出環境特色和利用方式。"],
    ["so3","高度<b>超過 1,000 公尺</b>、地勢起伏大的高山，是哪一種地形？",["丘陵","山地","台地","盆地"],1,"山地：高度超過 1,000 公尺且地勢起伏大，占臺灣大多數的面積，例如中央山脈的合歡山。"],
    ["so3","在<b>山地的邊緣</b>、不超過 1,000 公尺、坡度比較和緩的是？",["丘陵","平原","盆地","台地"],0,"丘陵在山地邊緣，高度不超過 1,000 公尺、坡度變化比較和緩，例如新北市石碇的丘陵。"],
    ["so3","<b>四周高、中間平</b>，好像一個盆子，是哪一種地形？",["台地","平原","盆地","丘陵"],2,"盆地四周地勢較高、中間平坦，像盆子，例如南投縣的埔里盆地。"],
    ["so3","<b>地勢平坦的高地</b>是哪一種地形？",["丘陵","山地","平原","台地"],3,"課本：地勢平坦的高地稱為台地，例如臺中市的大肚台地。"],
    ["so3","通常位在<b>河流出海口或沿海地區</b>、寬闊平坦的是？",["盆地","丘陵","台地","平原"],3,"平原通常位在河流出海口或沿海地區，例如臺灣南部的嘉南平原，它是臺灣面積最大的平原。"],
    ["so3","課本中「南投縣的埔里盆地」屬於哪一種地形？",["台地","平原","盆地","丘陵"],2,"四周地勢較高、中間平坦，像盆子的地形稱為盆地。"],
    ["so3","下面哪一個是課本舉的<b>台地</b>例子？",["臺中市的大肚","南投縣的埔里","新北市的石碇","雲林到臺南的嘉南"],0,"大肚台地是台地；嘉南平原是平原；石碇是丘陵。"],
    ["so3","<b>一層一層的茶園</b>最常出現在哪一種地形？",["平原","丘陵","盆地"],1,"課本：丘陵排水良好、氣候溼潤，適合種茶，常被開墾成一層一層的田地，種植茶樹、果樹。"],
    ["so3","平原、台地、盆地地勢平坦、交通便利，所以容易形成什麼？",["森林遊樂區","城鎮和都市","高山蔬菜園","梯田和茶園"],1,"台地、平原和盆地地勢平坦、交通便利，適合居住、農耕和工商發展，吸引人口聚集，形成聚落或都市。"],
    ["so3","山地和丘陵<b>不一樣</b>的地方是？",["山地坡度比較和緩、交通比較方便","丘陵的高度比山地高","丘陵坡度比較和緩、交通比較方便","山地的地勢比丘陵平坦"],2,"丘陵坡度較和緩，對外交通比山地便利；山地比較高、起伏大。"],
    ["so3","家鄉的景觀和土地利用，常常受到什麼影響？",["地名","地形","學校數量","縣市名稱"],1,"地形會影響居民怎麼使用土地，例如平地蓋城市、山坡種茶。"],
    ["so3","臺灣大多數的面積是哪一種地形？",["山地","平原","盆地","台地"],0,"課本：高度超過 1,000 公尺且地勢起伏大的山地，占臺灣大多數的面積。"],
    ["so3","課本說，臺灣面積最大的平原是哪一個？",["屏東平原","蘭陽平原","花東縱谷平原","嘉南平原"],3,"臺灣之最：嘉南平原是臺灣面積最大的平原，土壤肥沃，適合種稻米、甘蔗，是臺灣重要的穀倉。"],
    ["so3","課本的例子配對，哪一組正確？",["臺中市大肚—盆地","南投縣埔里—平原","新北市石碇—丘陵","雲林到臺南的嘉南—台地"],2,"課本例子：合歡山（山地）、石碇（丘陵）、大肚台地（台地）、埔里盆地（盆地）、嘉南平原（平原）。"],
    ["so3","為什麼丘陵適合種茶？",["地勢平坦、交通最方便","排水良好、氣候溼潤","四周高、中間平，不怕風","靠近出海口、土地寬闊"],1,"課本：丘陵排水良好、氣候溼潤，適合種茶。"],
    ["so3","和平坦的地方比起來，住在丘陵的人家通常怎麼分布？",["居住得比較密集","集中住在車站旁邊","幾乎沒有人居住","居住得比較分散"],3,"課本：丘陵對外交通比山地便利，人們居住得比較分散，並開墾田地種茶樹、果樹。"],
    ["so3","山地保留了較完整的自然生態，課本說可以發展什麼？",["觀光旅遊","大型工業區","大片稻田","大型港口"],0,"課本：山地可以發展觀光旅遊，有些居民會種植高山蔬菜。"],
    ["so4","冬季的時候，臺灣北部和南部比起來怎麼樣？",["北部比較多雨，氣溫也比較低","北部比較少雨，氣溫比較高","北部比較多雨，氣溫比較高","北部比較少雨，氣溫比較低"],0,"課本比較基隆和恆春：冬季時北部雨量比南部多、氣溫也較低；夏季時全臺普遍溼熱。"],
    ["so4","地勢愈高的地方，氣溫通常怎麼樣？",["愈高","愈低","和平地一樣","忽高忽低"],1,"地勢愈高，氣溫愈低。阿里山的年平均氣溫只有約 11℃，比平地的嘉義低了 12 度左右。"],
    ["so4","過去的農業社會，人們常參考什麼來安排耕種和生活？它記錄了先民觀察到的氣候特徵和農耕經驗。",["氣象預報","雨量氣溫圖","農民曆","觀光導覽圖"],2,"農民曆累積許多先民的經歷和體驗，記載了氣候特徵、農耕經驗和魚群出現的時期，是過去農業社會日常生活的參考。"],
    ["so4","臺灣的「梅雨」大約在每年的什麼時候？",["五、六月","一、二月","八、九月","十一、十二月"],0,"每年五、六月，臺灣常有長達數週的陰雨綿綿，稱為「梅雨」。"],
    ["so4","「氣候」是指什麼？",["一個地方長時間的天氣狀況","一個地方今天的天氣狀況","這幾天的氣溫變化","明天會不會下雨"],0,"天氣是短時間（今天、這幾天）的變化；氣候是很多年平均起來的狀況。"],
    ["so4","課本中，南部的墾丁成為度假勝地，和什麼氣候特色有關？",["冬季溼冷多雨","全年涼爽多霧","冬季常常下雪","四季陽光普照"],3,"課本：位在南部的墾丁四季陽光普照，成了度假勝地。"],
    ["so4","課本說臺南盛產芒果，是因為臺南的氣候怎麼樣？",["溫暖","寒冷","乾冷多風","陰涼多霧"],0,"課本：臺南的氣候溫暖，盛產芒果；探究也提到芒果適合種在氣候炎熱的地區。"],
    ["so4","想了解家鄉的氣候，最適合觀察下列哪些資料？",["山地、丘陵、平原和盆地","氣溫、雨量、風向和風速","出生、死亡、移入和移出","圖名、圖例、比例尺和方向標"],1,"氣象觀測站設有測量氣溫、雨量、風向和風速的儀器。"],
    ["so4","新竹盛產米粉，課本說是利用什麼氣候特色？",["五、六月，連續下好幾天的梅雨","夏季，又溼又熱的天氣","夏季和秋季，颱風帶來的大雨","十月到隔年二月，來自北方乾冷的風"],3,"課本：新竹每年十月到隔年二月有來自北方乾冷的風，非常適合晒米粉。"],
    ["so4","課本「基隆、恆春全年月平均雨量氣溫圖」中，長條圖的縱軸代表什麼？",["溫度（℃）","月分","雨量（毫米）","高度（公尺）"],2,"讀圖：長條圖的縱軸代表雨量（mm），折線圖的縱軸代表溫度（℃），橫軸代表 12 個月。"],
    ["so4","夏季時，除了到海邊玩水消暑，課本說民眾也會選擇到哪裡避暑？",["山上","市區","平原","盆地"],0,"課本：山地雨量較多、氣溫較低，夏季民眾會到山上避暑。"],
    ["so4","課本說，哪個單位經過長時間統計分析各地的天氣資料，讓我們更了解家鄉的氣候？",["內政部戶政司","內政部國土測繪中心","國家公園管理處","交通部中央氣象署"],3,"課本：各地氣象觀測站提供天氣數據，交通部中央氣象署經過長時間統計分析，讓我們對家鄉氣候有更進一步的認識。"],
    ["so4","讀課本的雨量氣溫圖：基隆一月的平均雨量大約是多少？",["約 33 毫米","約 130 毫米","約 330 毫米","約 3,300 毫米"],2,"讀圖123：以基隆為例，一月雨量平均約 330 毫米，溫度平均約 16 度。"],
    ["so4","「秋老虎」「梅雨」這些說法，是在描述什麼？",["地形的特色","氣候的特色","節慶的名稱","農作物的名稱"],1,"課本：「秋老虎」「梅雨」的說法，都是在描述氣候的特色。"],
    ["so4","課本說，家鄉的氣候會因為什麼而有所不同？",["人口的多少和年齡","縣市的面積大小","道路和車站的多少","地理位置和地形"],3,"課本：家鄉的氣候會因為地理位置而不同（例如北部和南部），也會受地形影響（例如山地和平地）。"],
    ["so4","夏季的時候，臺灣各地的氣候普遍怎麼樣？",["溼熱","乾冷","涼爽少雨","溫暖乾燥"],0,"課本：夏季時全臺普遍溼熱；冬季時北部比南部多雨且氣溫較低。"],
    ["so4","課本「嘉義、阿里山全年月平均雨量氣溫圖」告訴我們什麼？",["夏季時，山地的氣溫高於平地","夏季時，平地的氣溫高於山地","夏季時，兩地的氣溫一樣高","阿里山的雨量比嘉義少"],1,"課本：家鄉的氣候也會受地形影響，山地雨量較多、氣溫較低。"],
    ["so4","探究社會有絕招：通常在哪個季節最容易在市場買到芒果？",["春季","秋季","夏季","冬季"],2,"課本探究：夏季時市場可以買到芒果，也常吃芒果冰。"],
    ["so4","臺南玉井的芒果很有名，課本探究推測和什麼有關？",["平原地形和海風","高山地形和低溫","盆地地形和濃霧","丘陵地形和土壤"],3,"探究社會有絕招：詢問水果攤老闆後，推測和丘陵地形及土壤有關；芒果適合種在氣候炎熱的地區。"],
    ["so5","下面哪一種地方，通常住的人比較多？",["地勢高、坡度很陡的山區","地形平坦、交通方便的地方","交通不方便的偏遠地方","水源很少、風很大的小島"],1,"人口分布不平均：地形平坦、水源充足、交通方便的地方，生活和工作都比較方便，人口多；高山、交通不便的地方人口少。"],
    ["so5","依年齡來分，「青壯年人口」是指幾歲的人？",["15～64 歲","18～60 歲","20～65 歲","0～14 歲"],0,"0～14 歲是幼年人口，15～64 歲是青壯年人口，65 歲以上是老年人口。青壯年是主要從事生產的人口。"],
    ["so5","臺灣人口最多的縣市是哪一個？",["臺北市","高雄市","新北市","臺東縣"],2,"課本：新北市是臺灣人口最多的縣市；新北市板橋區是全臺灣人口最多的鄉鎮市區。"],
    ["so6","臺灣在民國幾年進入「高齡社會」？",["民國 107 年","民國 87 年","民國 97 年","民國 117 年"],0,"課本的老年人口比例圖：民國 107 年 65 歲以上人口占 14.6%，達到高齡社會（14% 以上）。"],
    ["so5","近二十年來，臺灣的人口年齡比例有什麼變化？",["老年人口愈來愈多，幼年人口愈來愈少","幼年人口愈來愈多，老年人口愈來愈少","幼年和老年人口都愈來愈多","幾乎沒有變化"],0,"課本「民國90～110年全國人口年齡分布比例變遷圖」：65 歲以上逐年增加，14 歲以下逐年減少。"],
    ["so5","依年齡來分，「幼年人口」是指幾歲的人？",["0～14 歲","0～6 歲","0～12 歲","0～18 歲"],0,"幼年 0～14 歲；青壯年 15～64 歲；老年 65 歲以上。"],
    ["so5","爸爸今年 42 歲，他屬於哪一種年齡人口？",["青壯年人口","幼年人口","老年人口"],0,"15～64 歲是青壯年人口。"],
    ["so5","阿公剛滿 65 歲，他屬於哪一種年齡人口？",["老年人口","青壯年人口","幼年人口"],0,"65 歲以上就是老年人口。"],
    ["so5","為什麼平地的人口通常比高山多？",["氣溫比高山低，住起來涼爽","自然生態保留得比高山完整","出產的林木和礦產比高山多","地勢平坦，方便蓋房子、種田和修路"],3,"平地方便居住、耕種和交通，所以人比較多。"],
    ["so5","新竹縣內灣以前為什麼曾經很繁榮？",["盛產林木和礦產","靠河運做買賣","有科學園區和高鐵站","位在平原上，土地寬闊"],0,"課本：有些山區交通不便，但自然資源豐富，盛產木材或礦產，曾經聚集不少人口，例如新竹縣內灣、新北市九份。"],
    ["so5","臺東縣池上鄉近年人口不斷減少，課本提到的原因是什麼？",["礦產挖完","交通不便","河運沒落","房屋太貴"],1,"課本：池上鄉交通不便，雖然近年努力發展觀光，人口仍不斷減少；頭份市交通發達，人口逐漸增加。"],
    ["so5","哪一群人通常比較需要照顧？",["青壯年人口和老年人口","幼年人口和青壯年人口","幼年人口和老年人口","只有老年人口"],2,"小孩和長輩比較需要照顧；青壯年是主要從事生產的人口。"],
    ["so5","課本說，家鄉的人口會受到哪些因素影響？",["傳統節慶、飲食、服飾","語言、姓氏、命名方式","圖名、圖例、比例尺","自然環境、交通建設、經濟發展"],3,"課本：家鄉的人口會受到自然環境、交通建設、經濟發展等因素影響。"],
    ["so5","課本民國 113 年底的人口年齡組成圖中，竹北市和水林鄉比較，哪一句正確？",["竹北市老年人口比例較高，水林鄉幼年人口比例較高","竹北市幼年人口比例較高，水林鄉老年人口比例較高","兩地的幼年人口比例一樣","兩地的老年人口比例一樣"],1,"竹北市：幼年 21%、青壯年 70%、老年 9%；水林鄉：幼年 7%、青壯年 65%、老年 28%。"],
    ["so5","一般來說，青壯年人口代表一個地方的什麼？",["土地面積和地形","需要照顧的人數","生產力和競爭力","出生和死亡的人數"],2,"課本：青壯年（15～64 歲）是主要從事生產的人口，代表當地的生產力和競爭力。"],
    ["so5","南投縣人口分布圖上，為什麼南投市的人口比仁愛鄉多？",["南投市地勢平坦、開發早","南投市地勢高、林木多","仁愛鄉地勢平坦、開發早","仁愛鄉的工作機會比較多"],0,"課本：南投市地勢平坦、開發早，人口比較多；仁愛鄉多山地、不易開發，人口比較少。"],
    ["so5","彰化縣員林市近年人口增加，課本提到的原因是什麼？",["盛產林木和礦產，吸引很多人來開採","船隻常來停靠，靠河運做買賣","產業帶來工作機會，公共建設完善","附近開採金礦，帶來很多工作機會"],2,"課本：員林市因產業發展帶來工作機會，加上新建社區及公共建設規畫完善，近年人口有增加的趨勢。"],
    ["so5","下面哪兩件事，會讓一個地方的人口「變多」？",["出生和移入","出生和移出","死亡和移入","死亡和移出"],0,"一個地方的人口會因為出生、死亡、移入、移出而改變。出生和移入讓人口變多；死亡和移出讓人口變少。"],
    ["so5","臺北的大稻埕早期為什麼很繁榮？",["靠淡水河的河運，船隻在這裡停靠、做買賣","有鐵路、公路經過，陸上交通方便","發現了金礦","盛產林木和礦產"],0,"大稻埕靠的是淡水河的「河運」，船隻在這裡停靠、做買賣。陸上交通方便的例子是中壢；開採金礦的是九份；盛產林木和礦產的是內灣。"],
    ["so5","中壢吸引人口聚集，課本提到和什麼有關？",["有鐵路、公路經過，陸上交通方便","靠河運做生意","開採金礦","盛產林木和礦產"],0,"中壢有鐵路、公路經過，陸上交通方便，吸引人口聚集。靠河運的是大稻埕；開採金礦的是九份；盛產林木和礦產的是內灣。"],
    ["so5","新北市的九份曾經是繁華的小鎮，是因為什麼？",["開採金礦","河運方便","附近有科學園區和高鐵站","有鐵路、公路經過"],0,"課本：新北市九份曾經因開採金礦，成為繁華的小鎮。"],
    ["so6","少子化對學校可能有什麼影響？",["學生變多，學校要增加班級","教室不夠，有些學生要輪流上課","老師不夠，每一班的學生變得更多","學生變少，有些學校可能要合併或停辦"],3,"出生的人變少，學生也變少；學生太少時，可能會併校或廢校。"],
    ["so5","一個地方搬進來很多青壯年。這樣一來，哪一種人口也可能跟著變多？",["幼年人口","老年人口","都不會變"],0,"青壯年在這裡成家、生小孩，幼年人口也可能跟著增加，例如竹北市的小朋友比例很高。"],
    ["so6","政府為了幫助老年人口，推動了下列哪一項？",["樂齡學堂","公共托育","育嬰假","生育補助"],0,"課本：高齡社會的應對有長照中心、樂齡學堂、二度就業；公共托育和育嬰假是因應少子化的做法。"],
    ["so5","竹北市人口快速增加，最主要的原因是什麼？",["開採金礦，吸引很多人來工作","附近有科學園區和高鐵站，工作機會多","靠河運做生意，船隻常來停靠","盛產林木和礦產，很多人來開採"],1,"竹北靠近新竹科學園區，又有高鐵新竹站，吸引年輕家庭搬入。"],
    ["so5","下列哪一個不是吸引人口移入的條件？",["工作機會很少","就醫方便","教育文化資源多","公共建設完善"],0,"工作機會「多」才會吸引人；工作機會少，年輕人反而會搬走。"],
    ["so6","下列哪一項是政府為了改善「少子化」的做法？",["設立長照中心、樂齡學堂","增設公共托育、育嬰假","增加復健和醫療設施","推動家庭計畫、鼓勵少生"],1,"課本：政府推動各項生育政策、發放津貼，例如增設公共托育、育嬰假。"],
    ["so6","下列哪一項是因應「高齡社會」、照顧長輩的做法？",["長照中心、樂齡學堂","公共托育、育嬰假","生育補助、幼兒園","家庭計畫、鼓勵少生"],0,"課本：政府推動長照中心、樂齡學堂、二度就業等政策，幫助老年人口。"],
    ["so6","「二度就業」是什麼意思？",["同一段時間，做兩份不同的工作","從一家公司，換到另一家公司","退休以後，在家裡休息和照顧孫子","離開工作一段時間的人，再回到工作崗位"],3,"例如照顧孩子的爸媽、退休長輩，再次回到職場工作。"],
    ["so6","臺灣出生的人數愈來愈少，叫做什麼現象？",["高齡社會","都市化","少子化","人口移出"],2,"出生人數變少就是少子化。課本：經濟發達、教育程度提高、養育費用提高、婦女就業比例增加等，降低了生育意願。"],
    ["so6","政府推動「家庭計畫」時，提出的口號是什麼？",["多子多孫多福氣","兩個孩子恰恰好","活到老、學到老","人多好辦事"],1,"這是鼓勵少生的口號。"],
    ["so6","早期臺灣以務農為主、需要大量人力，所以有什麼生育觀念？",["多子多孫多福氣","兩個孩子恰恰好","活到老、學到老","生得少，養得好"],0,"課本：早期務農需要投入大量人力，所以有「多子多孫多福氣」的觀念；後來政府推動家庭計畫，提出「兩個孩子恰恰好」。"],
    ["so6","下列哪一項「不是」課本提到形成少子化的原因？",["教育程度提高","醫療技術進步","婦女就業比例增加","養育子女的費用提高"],1,"少子化的原因：經濟發達、教育程度提高、養育費用提高、婦女就業比例增加。醫療技術進步是造成高齡社會的原因。"],
    ["so6","課本說，「高齡社會」是指 65 歲以上人口占總人口多少以上？",["7%","10%","20%","14%"],3,"課本：65 歲以上人口占總人口 14% 以上，稱為高齡社會；臺灣在民國 107 年達到（約 14.6%）。"],
    ["so6","造成國人平均壽命延長、老年人口比例提高的原因是什麼？",["教育程度提高、婦女就業增加","工作機會變多、交通變得便利","醫療技術進步、衛生環境改善","養育費用提高、生育意願降低"],2,"課本：醫療技術進步、衛生環境改善使平均壽命延長，加上少子化，提高了老年人口的比例。"],
    ["so6","出生人數降低，會讓家鄉的哪一種人口減少？",["勞動人口","老年人口","退休人口","外國旅客"],0,"課本：出生人數降低，家鄉的勞動人口會減少，部分學校也會面臨併校或廢校。"],
    ["so6","長者維持充足的體力和精神，再次就業或參與學習，課本用哪一句話來形容？",["多子多孫多福氣","兩個孩子恰恰好","活到老、學到老","家有一老，如有一寶"],2,"課本：隨著健康促進生活的推展，長者能再次就業或參與學習，不僅貢獻專業，也能「活到老、學到老」。"],
    // 第四單元 家鄉的多元文化、第五單元 家鄉的節慶與禮俗（翰林 4上；2027/01/01 起都預設出題）
    ['so7', '客家族群常用什麼來當沾醬？', ['魚露', '桔醬', '甜辣醬', '咖哩醬'], 1, '課本介紹：客家族群會使用桔醬來當沾醬。'],
    ['so7', '「炒粄條」是課本介紹的哪一個族群的米製品？', ['客家族群', '閩南族群', '原住民族', '越南新住民'], 0, '課本舉例：客家族群的炒粄條。'],
    ['so7', '「竹筒飯」是課本介紹的哪一個族群的米製品？', ['客家族群', '閩南族群', '越南新住民', '原住民族'], 3, '課本舉例：原住民族的竹筒飯。'],
    ['so7', '「碗粿」是課本介紹的哪一個族群的米製品？', ['原住民族', '客家族群', '閩南族群', '越南新住民'], 2, '課本舉例：閩南族群的碗粿。'],
    ['so7', '在臺灣也吃得到的「河粉」，課本說是哪裡的新住民的米製品？', ['越南', '泰國', '韓國', '印尼'], 0, '課本舉例：越南新住民的河粉。'],
    ['so7', '炒粄條、竹筒飯、碗粿、河粉有什麼共同點？', ['都是用麵粉做的', '都是同一個族群的料理', '都是用辛香料醃漬的', '都是米製品，但風味不同'], 3, '同一種食材在不同族群有不同的料理方式，它們都是米製品。'],
    ['so7', '課本用泰國的「打拋豬肉」，說明東南亞國家料理的什麼特色？', ['常用米飯取代麵包', '常使用辛香料植物', '常把食物醃漬很久', '常用桔醬當沾醬'], 1, '東南亞國家常使用辛香料植物做料理。'],
    ['so7', '課本說「泡菜」是哪一類食品？', ['米製品', '油炸食品', '醃漬食品', '麵粉製品'], 2, '課本：泡菜是醃漬食品，口味獨特。'],
    ['so7', '對於和自己不一樣的飲食文化，課本認為應該抱持什麼態度？', ['不論喜不喜歡，都學習尊重', '不習慣的味道，就請對方不要吃', '先比一比哪一族的食物比較高級', '只要介紹自己族群的食物就好'], 0, '無論喜歡或不喜歡，我們都應該學習尊重不同地區的飲食文化。'],
    ['so7', '「米漢堡」是用什麼取代了麵包？', ['麵條', '米飯', '饅頭', '蛋餅'], 1, '米漢堡有漢堡的外型，但用米飯取代麵包。'],
    ['so7', '西方的漢堡傳到以米食為主的東方社會，變成「米漢堡」，這是什麼的例子？', ['醃漬食品的做法', '東南亞辛香料料理的特色', '原住民族傳統米食的保存', '飲食文化的融合與創新'], 3, '不同文化接觸時會互相影響，創造出新的文化。'],
    ['so7', '課本說，新住民把東南亞常見的糕點，改用臺灣的什麼當餡料？', ['椰子、香蘭葉', '紅豆、芋頭', '泡菜、豆芽菜', '桔醬、豆腐乳'], 1, '課本：東南亞常見的糕點，改以臺灣的紅豆、芋頭作為餡料。'],
    ['so7', '課本說，泰式料理的香料在臺灣改用臺菜常用的哪一種？', ['芥末', '肉桂', '九層塔', '薄荷'], 2, '課本：泰式料理的香料，改用臺菜常用的九層塔。'],
    ['so7', '漫畫裡的「娘惹糕」包入了臺灣產的紅豆和芋頭，這說明了什麼？', ['娘惹糕是客家族群的傳統米製品', '東南亞的糕點都是醃漬食品', '娘惹糕是原住民族祭典時吃的食物', '新住民的家鄉美食融合了臺灣的食材'], 3, '透過交流與融合，改良成適合臺灣人的好滋味。'],
    ['so7', '新北市永和區中興街販賣許多韓國的貨品，被稱為什麼？', ['小韓國', '小越南', '小日本', '小泰國'], 0, '單元扉頁：中興街是臺灣「韓味」最濃的地方，被稱為「小韓國」。'],
    ['so7', '課本說，有些地區的人們喜歡用什麼來做料理？', ['味道強烈的辛香料', '煮過茶的茶葉', '不加調味的清水', '香香甜甜的蜂蜜'], 0, '課本：有些地區的人們喜歡用味道強烈的辛香料來做料理。'],
    ['so8', '課本說，各族群為什麼會發展出不同的服飾特色？', ['因為各族群說的語言不同', '因為各族群的人口有多有少', '因為居住環境、生活與節慶等需求不同', '因為政府規定每一族穿不同的衣服'], 2, '各族群因居住環境、生活與節慶等需求，發展出不同的服飾特色。'],
    ['so8', '早期原住民族怎麼做衣服？', ['選耐洗、耐穿的藍色布料', '用輕薄透氣的布料', '用機器大量印出圖案', '利用天然材料，織出特殊圖案'], 3, '早期原住民族利用天然材料，織出有特殊圖案的衣服。'],
    ['so8', '現今原住民族人參與什麼活動時，會穿戴傳統服飾與配件？', ['上學上班', '祭典', '下田耕種', '逛街買菜'], 1, '參與祭典時穿戴傳統服飾與配件，可以傳承原住民族的文化。'],
    ['so8', '排灣族傳統服飾中常出現哪一種圖案？', ['飛魚', '黑熊', '百步蛇', '櫻花'], 2, '課本：排灣族傳統服飾中常出現百步蛇圖案。'],
    ['so8', '百步蛇對排灣族來說是什麼？', ['守護神', '獵物', '敵人', '寵物'], 0, '課本：百步蛇是排灣族的守護神。'],
    ['so8', '在排灣族，誰的服飾才可以使用百步蛇圖案？', ['頭目與貴族', '每一位族人', '剛成年的青年', '剛結婚的新人'], 0, '只有頭目與貴族的服飾才可以使用百步蛇圖案。'],
    ['so8', '課本說排灣族的傳統服飾有什麼特色？', ['樸素的藍色、沒有花紋', '鮮豔的色彩與複雜的刺繡', '輕薄透氣、適合炎熱天氣', '覆蓋頭髮和肩頭的頭巾'], 1, '排灣族傳統服飾使用鮮豔的色彩與複雜的刺繡方法。'],
    ['so8', '傳統的客家族群常穿哪一種樸素的服飾？', ['奧黛', '頭巾', '和服', '藍衫'], 3, '傳統的客家族群常穿樸素的藍衫，耐穿又方便勞動。'],
    ['so8', '早期客家人為什麼選擇耐洗、耐穿的布料做衣服？', ['方便參加祭典', '方便冬天保暖', '方便耕種與勞動', '方便分辨頭目和族人'], 2, '早期客家人辛苦開墾，選耐洗、耐穿的布料，便於耕種與勞動。'],
    ['so8', '加入排灣族圖騰元素的現代服裝、創意設計的藍衫禮服，都展現了什麼？', ['服飾的創新與傳承', '宗教信仰的規範', '炎熱氣候的影響', '早期勞動的需要'], 0, '融合傳統與現代的服飾，展現族群文化的創新與傳承。'],
    ['so8', '在臺灣，許多信仰伊斯蘭教的新住民婦女，外出時必須穿戴什麼？', ['耐洗、耐穿的藍衫', '覆蓋頭髮和肩頭的頭巾', '輕薄透氣的奧黛', '有百步蛇圖案的帽子'], 1, '因為信仰，需要穿戴符合宗教規範的服飾。'],
    ['so8', '越南的國服叫什麼名字？', ['藍衫', '和服', '旗袍', '奧黛'], 3, '越南國服「奧黛」有許多種顏色與樣式。'],
    ['so8', '越南的「奧黛」為什麼用輕薄透氣的布料製成？', ['因為越南冬天很寒冷', '因為要方便下田開墾', '因為越南氣候炎熱', '因為宗教信仰的規範'], 2, '越南氣候炎熱，所以奧黛使用輕薄透氣的布料。'],
    ['so8', '越南新住民在什麼節日會穿著「奧黛」過年？', ['傳統春節', '潑水節', '中秋節', '清明節'], 0, '課本：越南新住民在傳統春節時，會穿著「奧黛」過年。'],
    ['so8', '看到和自己不一樣的族群服飾時，應該怎麼做？', ['覺得奇怪，就離遠一點', '用尊重的態度欣賞', '請對方換成和大家一樣的衣服', '不用問，直接拿手機拍下來'], 1, '用尊重的態度欣賞，讓各族群都能保存與展現文化特色。'],
    ['so8', '六堆運動會上，高雄美濃隊穿著什麼展現客家文化？', ['奧黛', '有百步蛇圖案的服飾', '覆蓋頭髮和肩頭的頭巾', '藍衫'], 3, '課本照片：六堆運動會上高雄美濃隊穿著藍衫，展現客家文化。'],
    ['so9', '日常生活中，除了國語，課本說還可能聽到哪些語言？', ['只有閩南語和客家語', '只有原住民族語', '閩南語、客家語、原住民族語和其他國家的語言', '只有日語、韓語等外國語'], 2, '課本：除了國語，還可能聽到閩南語、客家語、原住民族語和其他國家的語言。'],
    ['so9', '學習不同的語言有什麼好處？', ['可以不用再說自己的母語', '認識不同的文化，多認識朋友', '可以分出哪一種語言最高級', '可以讓大家都說同一種語言'], 1, '透過學習不同的語言，可以認識不同的文化，也能多認識朋友。'],
    ['so9', '在日本、韓國旅客較多的熱門景點車站，為什麼會增加日語及韓語廣播？', ['讓使用不同語言的旅客更容易理解', '讓本地旅客順便學外語', '因為日語和韓語是臺灣的母語', '因為車站的員工大多是外國人'], 0, '增加不同語言的廣播，對使用不同語言的旅客來說更容易理解。'],
    ['so9', '課本說，家鄉每個族群的語言應該怎麼樣？', ['人數多的族群語言才重要', '只要保留一種語言就好', '外國旅客聽得懂的才要保留', '都應該受到相同的保障'], 3, '每個族群的語言都應該受到相同的保障，讓所有人都能有自信的使用母語。'],
    ['so9', '「母語」是指什麼？', ['在學校最早學到的外國語言', '全國的人都要會說的語言', '出生後最早接觸與學習的家鄉語言', '和朋友聊天時最常用的語言'], 2, '小學堂：母語是我們出生後，最早接觸與學習的家鄉語言。'],
    ['so9', '政府透過學校教育，讓學生學習自己族群的語言，這種語言也屬於什麼？', ['外國語', '母語', '國際語言', '旅遊用語'], 1, '課本：透過學校教育學習自己族群的語言，也屬於母語。'],
    ['so9', '在學校或公共場所，需要學習或溝通時，可以怎麼做？', ['使用大家都聽得懂的語言', '說自己的母語，請對方先學會', '說外國語，看起來比較厲害', '都不說話，等別人來翻譯'], 0, '在學校或公共場所，可以使用大家都聽得懂的語言。'],
    ['so9', '「世界母語日」是每年的哪一天？', ['4月22日', '9月28日', '10月10日', '2月21日'], 3, '課本：每年2月21日是「世界母語日」。'],
    ['so9', '各國推動「世界母語日」的目的是什麼？', ['促進母語的使用，保護語言避免消失', '讓各國的人改用同一種語言溝通', '鼓勵大家多學外國語，出國更方便', '選出全世界最多人說的語言'], 0, '各國為促進母語的使用，並保護語言避免消失，推動這個節日。'],
    ['so9', '課本漫畫中，「恁早」（an` zo`）是用哪一種語言說「早安」？', ['閩南語', '客家語', '越南語', '太魯閣語'], 1, '課本標示：恁早是客家語的早安。'],
    ['so9', '課本說，漢人小孩的「姓」通常怎麼來？', ['跟著出生的部落', '跟著居住的縣市', '跟著父親或母親', '長大後自己挑選'], 2, '漢人小孩的姓，通常跟著父親或母親。'],
    ['so9', '漢人的名字，有些是來自什麼？', ['家人的期許或祝福', '父親或母親的名字', '部落的名字'], 0, '漢人的名字有些來自家人的期許或祝福。'],
    ['so9', '下列關於原住民族命名的說法，哪一個符合課本？', ['一定都有姓，而且跟著父親', '和漢人一樣，都先寫姓、再寫名', '名字後面都要加上出生的縣市', '不一定都有姓，名字常參考自然界'], 3, '原住民族的小孩不一定都會有姓，名字常參考自然界的事物。'],
    ['so9', '有些原住民族會在孩子的名字後面，加上什麼？', ['父親或母親的名字', '出生的季節', '居住的縣市', '家人的期許'], 0, '有些原住民族會在孩子的名字後面，加上父親或母親的名字。'],
    ['so9', '發現同學的姓名和自己不一樣時，哪一種做法最合適？', ['幫他取一個比較好念的綽號', '正確念出同學的姓名', '請他改成和大家一樣的姓名', '念不出來，就跳過不叫他'], 1, '探究社會有絕招：正確念出同學的姓名，不隨便幫同學取奇怪的名字。'],
    ['so9', '課本漫畫中，「Chào buổi sáng」是用哪一種語言說「早安」？', ['太魯閣語', '閩南語', '越南語', '客家語'], 2, '課本標示：Chào buổi sáng 是越南語的早安。'],
    ['so10', '「除夕」是什麼時候？', ['農曆一年中的最後一天', '農曆1月1日', '農曆1月15日', '國曆1月1日'], 0, '除夕是農曆一年中的最後一天（農曆12月29或30日）。'],
    ['so10', '傳說中，什麼可以嚇走「年獸」？', ['明亮的光源及聲響', '門口插的艾草和香包', '全家一起吃的潤餅', '高高掛著的圓月'], 0, '課本：傳說明亮的光源及聲響，可以嚇走年獸。'],
    ['so10', '農曆1月1日春節時，人們常會做什麼？', ['在門口插艾草、配戴香包', '一起賞月、吃月餅', '到寺廟祈福、向親友道恭喜', '返鄉掃墓、吃潤餅'], 2, '春節是農曆新年的開始，人們會到寺廟祈求平安，或拜訪親友、互道恭喜。'],
    ['so10', '哪一個節日被稱作「小過年」？', ['中秋節', '清明節', '端午節', '元宵節'], 3, '元宵節（農曆1月15日）被稱作「小過年」。'],
    ['so10', '元宵節吃元宵，象徵什麼？', ['身體健康', '幸福團圓', '獲得好運', '五穀豐收'], 1, '課本：人們吃著元宵，象徵幸福團圓。'],
    ['so10', '清明節為什麼要回故鄉掃墓、祭拜祖先？', ['慶祝五穀豐收', '迎接新的一年', '祈求身體健康', '懷念與感恩祖先'], 3, '清明節時，為了懷念與感恩祖先，許多人會掃墓與祭拜祖先。'],
    ['so10', '清明節時，人們會吃什麼？', ['粽子', '潤餅', '月餅', '元宵'], 1, '課本：清明節時，人們會吃潤餅。'],
    ['so10', '端午節在門口插艾草、配戴香包，是為了祈求什麼？', ['幸福團圓', '五穀豐收', '身體健康', '感恩祖先'], 2, '端午節吃粽子、划龍舟、插艾草、配戴香包，祈求身體健康。'],
    ['so10', '課本說，吃月餅的習俗是怎麼演變來的？', ['古人利用大餅傳遞軍情', '為了嚇走年獸', '為了慶祝小米豐收', '為了懷念與感恩祖先'], 0, '古人利用大餅傳遞軍情，後來演變成吃月餅的習俗。'],
    ['so10', '「祖靈」是什麼意思？', ['原住民族對部落領袖的稱呼', '原住民族對祭典主持人的稱呼', '原住民族對過世先人的尊稱', '原住民族在祭典上唱的歌'], 2, '課本：祖靈是原住民族對過世的先人，心存敬畏的尊稱。'],
    ['so10', '被稱為「邵族的新年」、在國曆9月舉辦的祭典是？', ['豐年祭', '祖靈祭', '潑水節', '小米播種祭'], 1, '祖靈祭是邵族最盛大的祭典，被稱為「邵族的新年」。'],
    ['so10', '阿美族的豐年祭，是為了什麼而舉辦？', ['感恩五穀豐收', '懷念祖先、返鄉掃墓', '迎接新年、嚇走年獸', '祈求小米播種順利'], 0, '阿美族為了感恩五穀豐收，每年國曆7到9月間舉辦豐年祭。'],
    ['so10', '邵族祖靈祭由女祭司主持儀式；阿美族豐年祭由誰擔任活動主祭？', ['女祭司', '村長', '青年', '頭目'], 3, '課本：阿美族的豐年祭由頭目擔任活動主祭。'],
    ['so10', '許多原住民族把哪一個祭典當作每年第一個歲時祭儀？', ['豐年祭', '祖靈祭', '小米播種祭', '小米收穫祭'], 2, '課本：許多原住民族以小米播種祭，當作每年第一個歲時祭儀。'],
    ['so10', '為什麼許多原住民族的祭典都和小米有關？', ['小米是早期原住民族的日常主食', '小米是早期原住民族做衣服的材料', '小米是從國外傳來的新食物', '小米一年四季都可以收成'], 0, '小米是早期原住民族日常主食，有許多祭典都與它相關。'],
    ['so10', '除夕夜，許多人會做什麼？', ['回故鄉掃墓', '包粽子、划龍舟', '吃元宵、提燈籠', '和家人團聚吃年夜飯'], 3, '許多人會在除夕夜與家人團聚吃年夜飯，也會貼春聯、發壓歲錢。'],
    ['so10', '現代人過清明節，有什麼新的改變？', ['改到除夕那天才掃墓', '儀式簡化，也可以線上祭祖', '改成和中秋節一起過', '改成參加部落的祖靈祭'], 1, '課本：現代人過清明節，不僅掃墓儀式簡化，還發展出線上祭祖。'],
    ['so10', '邵族祖靈祭中，用粽葉擦拭手臂有什麼意義？', ['祈求五穀豐收', '祈求身體健康', '去除去年的不順利', '感恩祖先的保佑'], 2, '課本：用粽葉擦拭手臂，去除去年的不順利。'],
    ['so11', '耶誕節是國曆哪一天？', ['10月10日', '4月中旬', '12月25日', '1月1日'], 2, '課本：耶誕節訂在國曆12月25日。'],
    ['so11', '耶誕節是慶祝什麼的節日？', ['耶穌誕生', '中華民國建國', '五穀豐收', '泰國的新年'], 0, '耶誕節是慶祝耶穌誕生的節日，各地教會都會舉辦活動。'],
    ['so11', '課本說，耶誕節對歐美家庭來說，就像我們的哪一個節日？', ['農曆春節，是家人團聚的日子', '清明節，要回鄉掃墓', '教師節，要感謝老師', '國慶日，是國家的生日'], 0, '耶誕節就如同農曆春節，是家人團聚的日子。'],
    ['so11', '泰國、緬甸的潑水節，是當地的什麼節日？', ['國慶日', '母親節', '傳統新年', '教師節'], 2, '潑水節在國曆4月中旬舉辦，是當地國家的傳統新年。'],
    ['so11', '潑水節時，人們為什麼要互相潑水？', ['感謝老師一年的辛勞', '慶祝國家的生日', '感恩五穀豐收', '洗去壞運氣，祈求平安'], 3, '人們透過潑水為彼此洗去壞運氣，消除災難、祈求平安。'],
    ['so11', '參加臺灣的潑水節活動，要遵守什麼規定？', ['可以用高壓水槍，但是不能潑汙水', '禁用高壓水槍，也不能潑汙水', '可以潑汙水，但是不能用水槍', '只有新住民才可以參加'], 1, '課本提醒：活動禁用高壓水槍，也不能潑汙水。'],
    ['so11', '每年的元旦（國曆1月1日）是什麼節日？', ['開國紀念日', '國慶日', '父親節', '教師節'], 0, '西元1912年1月1日中華民國建國，每年元旦就是開國紀念日。'],
    ['so11', '國慶日是國曆哪一天？', ['1月1日', '8月8日', '9月28日', '10月10日'], 3, '國慶日在國曆10月10日，總統府前會舉行遊行、國軍儀隊表演等。'],
    ['so11', '母親節在什麼時候？', ['國曆8月8日', '國曆9月28日', '國曆5月的第二個星期日', '國曆12月25日'], 2, '課本：母親節是國曆5月第二個星期日。'],
    ['so11', '教師節是國曆哪一天？', ['8月8日', '9月28日', '12月25日', '10月10日'], 1, '教師節是國曆9月28日，許多學校會舉辦表達感恩的敬師活動。'],
    ['so11', '母親節、父親節、教師節是為了什麼而制訂？', ['感謝不同身分、職業的人', '慶祝國家的生日', '慶祝外國的傳統新年', '推廣地方的特色'], 0, '這些節日是為不同身分或職業的人們制訂的，讓我們感謝他們。'],
    ['so11', '布袋戲用手掌指頭操作戲偶，所以又稱為什麼？', ['皮影戲', '歌仔戲', '掌中戲', '傀儡戲'], 2, '布袋戲因運用手掌指頭操作戲偶，又稱「掌中戲」。'],
    ['so11', '為什麼雲林適合舉辦國際偶戲節？', ['雲林的櫻花最多', '雲林是政府最早辦燈會的縣市', '雲林有很多東南亞新住民', '雲林有全臺最多的布袋戲團'], 3, '雲林擁有全臺最多的布袋戲團，並有布袋戲片場，具有深厚的偶戲文化。'],
    ['so11', '阿里山櫻花季的阿里山，位在哪一個縣？', ['雲林縣', '嘉義縣', '臺北市', '南投縣'], 1, '阿里山位於嘉義縣，山區氣候涼爽，適合櫻花生長。'],
    ['so11', '臺灣由政府最早開始舉辦燈會的縣市是？', ['臺北市', '高雄市', '嘉義縣', '雲林縣'], 0, '單元扉頁「臺灣之最」：臺北市是政府最早開始舉辦燈會的縣市。'],
    ['so11', '許多東南亞新住民參加臺灣的潑水節活動，可以怎麼樣？', ['慶祝國慶日', '紓解思鄉之情', '祭拜祖靈', '感謝老師'], 1, '課本：新住民參與潑水節紓解思鄉之情，也有不少臺灣民眾參與體驗。'],
    ['so11', '開國紀念日、國慶日這些國家的特殊節日，可以讓我們怎麼樣？', ['認識外國的新年', '感謝老師的辛勞', '更加了解國家的歷史與發展', '推廣地方的特產'], 2, '國家的特殊節日可以讓我們更加了解國家的歷史與發展。'],
    ['so11', '父親節是國曆哪一天？', ['5月5日', '10月10日', '9月28日', '8月8日'], 3, '課本：父親節是國曆8月8日。'],
    ['so12', '課本說，人的一生會經歷哪些重要階段？', ['滿月、收涎、抓週到上學', '除夕、元宵、端午到中秋', '出生、成年、結婚到死亡', '讀書、工作、退休到旅行'], 2, '人的一生會經歷出生、成年、結婚到死亡等重要階段。'],
    ['so12', '家庭迎接新生兒時，課本提到哪些禮俗？', ['滿月、收涎、抓週', '鑽七娘媽亭、敬茶', '盪秋千、抱新娘', '祭拜祖先、拜別父母'], 0, '迎接新生兒時，會透過滿月、收涎、抓週等禮俗，表達喜悅與對新生命的重視。'],
    ['so12', '小孩出生滿四個月時，會舉辦什麼活動？', ['抓週', '收涎', '成年禮', '滿月'], 1, '課本：小孩出生滿四個月時的活動是「收涎」。'],
    ['so12', '「收涎」的意義是什麼？', ['猜猜小孩將來做什麼工作', '表示已經長大成人', '收起口水，希望快快長大', '感謝親友送來的禮物'], 2, '收涎的意義是收起口水，希望快快長大。'],
    ['so12', '小孩出生滿周歲時的「抓週」，代表什麼？', ['長輩對小孩長大後的期望', '收起口水，希望快快長大', '表示已經長大成人', '感謝祖先的保佑'], 0, '課本：抓週是長輩對小孩長大後的期望。'],
    ['so12', '成年禮除了給予祝福，還能培養青少年什麼？', ['獨自旅行的勇氣', '挑選結婚對象的能力', '做生意賺錢的能力', '責任感與敬老尊賢的美德'], 3, '成年儀式也培養青少年的責任感與敬老尊賢的美德。'],
    ['so12', '課本說，漢人青少年滿幾歲時會舉行成年禮？', ['十六歲', '十歲', '十二歲', '二十歲'], 0, '漢人青少年滿十六歲時，會舉行成年禮。'],
    ['so12', '有些漢人會用什麼活動，作為滿十六歲的成年禮？', ['盪秋千', '抓週', '鑽七娘媽亭', '收涎'], 2, '課本：有些漢人會以鑽七娘媽亭，作為滿十六歲的成年禮。'],
    ['so12', '阿美族的成年禮有什麼特色？', ['要鑽七娘媽亭', '有賽跑訓練，也教唱歌舞', '要盪秋千，再抱起新娘', '要到廟裡取下護身符'], 1, '阿美族的成年禮有賽跑等訓練活動，包含傳統歌舞教唱。'],
    ['so12', '漢人婚禮有祭拜祖先、拜別父母等儀式，用意是什麼？', ['祈求五穀豐收', '嚇走年獸', '慶祝小孩滿周歲', '表達感謝長輩養育之恩'], 3, '這些儀式用以表達感謝長輩養育之恩。'],
    ['so12', '漢人婚禮上的「敬茶」是什麼意思？', ['新娘離開家以前，向自己的父母道別', '介紹新娘給男方親友認識，表達感謝、接受祝福', '祭拜祖先，請祖先保佑新人', '表示新郎和新娘已經長大成人'], 1, '敬茶是介紹新娘給男方親友認識，並向親友表達感謝、接受大家祝福。'],
    ['so12', '迎娶車隊到達新郎家，新娘下車前會輕摸什麼，表示吉利平安？', ['粽子', '月餅', '橘子或蘋果', '潤餅'], 2, '新娘會輕摸橘子或蘋果，並贈紅包答禮，表示吉利平安。'],
    ['so12', '魯凱族婚禮中，新娘把秋千盪得愈高，象徵什麼？', ['明年的小米會愈豐收', '新娘愈有責任感', '新郎的力氣會愈大', '夫妻的愛情愈堅定'], 3, '秋千盪得愈高，象徵夫妻愛情愈堅定，受到族人愈多的祝福。'],
    ['so12', '魯凱族新郎抱起新娘的行為，被稱為什麼？', ['勇士禮讚', '敬茶', '抓週', '盪秋千'], 0, '課本：新郎抱起新娘被稱為勇士禮讚，表示新郎有能力負擔重任。'],
    ['so12', '參加不同族群的婚禮時，應該怎麼做？', ['照自己族群的習俗做就好', '看不懂的儀式，可以先離開', '告訴主人哪些儀式可以省略', '尊重禮俗與禁忌，遵守主人規定'], 3, '探究社會有絕招：各族群不同的禮俗與禁忌要加以尊重。'],
    ['so12', '「成年」表示什麼？', ['從兒童變成青少年', '從青少年轉變為大人', '從大人變成老年人', '從單身變成已經結婚'], 1, '課本：成年表示從青少年轉變為大人。'],
    ['so12', '有些漢人會配戴護身符保平安，到了十六歲時會怎麼做？', ['送給弟弟妹妹戴', '結婚的時候才取下', '到廟裡取下', '換一個更大的戴上'], 2, '課本：有些漢人會配戴護身符保平安，十六歲時至廟裡取下。'],
    // 探究與實作 家鄉故事導覽員（翰林 4上 p.86～97，學校還沒教，單元標 later）：以步驟和方法為主，開放題不出
    ["so13","想親眼看看家鄉有故事的景點，是用哪一種蒐集資料的方法？",["查閱書籍","實地走訪","網路查詢","訪問長輩"],1,"課本：實地走訪，是實際走訪家鄉有故事的景點。"],
    ["so13","到圖書館閱讀與家鄉有關的書，是用哪一種蒐集資料的方法？",["訪問長輩","實地走訪","查閱書籍","網路查詢"],2,"課本：查閱書籍，是到圖書館閱讀與家鄉有關的書籍。"],
    ["so13","想知道家鄉以前為什麼叫某個地名，去請教阿公，是用哪一種方法？",["網路查詢","訪問長輩","實地走訪","查閱書籍"],1,"課本：訪問長輩，是詢問長輩關於家鄉的故事。"],
    ["so13","訪問前的「工作準備表」，分成哪五個項目？",["人、時、地、事、物","圖、名、比、例、向","書、網、訪、走、照","問、聽、看、寫、畫"],0,"工作準備表分成人、時、地、事、物：訪問誰、什麼時間、在哪裡、問什麼、帶什麼。"],
    ["so13","工作準備表的「事」，要寫什麼？",["需要準備的物品","預定訪問的地點","預定訪問的時間","想問的題目"],3,"「事」是想問的題目，例如：家鄉為什麼會叫這個地名？"],
    ["so13","工作準備表的「物」，是指什麼？",["想訪問的人","預定訪問的時間","需要事先準備的物品","想問的題目"],2,"「物」是需要事先準備的物品，例如感謝卡、筆和筆記本、拍照或錄音設備。"],
    ["so13","訪問之前，為什麼要先做行前準備規畫？",["讓長輩先寫好答案","讓訪問的時間變長","讓故事地圖更漂亮","讓活動更順利"],3,"課本：透過適當的行前準備規畫，讓活動更順利。"],
    ["so13","整理蒐集到的資料時，可以依照什麼來判斷要不要保留？",["字數，以及照片的多少","主題，以及資料的重要程度","時間，以及是誰先找到的","顏色，以及照片漂不漂亮"],1,"課本：依照主題，以及資料的重要程度，來判斷是否要保留。"],
    ["so13","在故事地圖上使用照片或資料時，要記得做什麼？",["標示出處","標示照片有多大張","標示紙張大小","標示拍照天氣"],0,"課本：無論是照片或資料，都要標示出處。"],
    ["so13","故事的文字很多時，課本提到可以怎麼呈現？",["寫在便條紙上，浮貼在地圖上","只留下故事的第一句話","把字縮小，寫在道路旁邊","把故事寫在圖例裡面"],0,"可以把故事寫在便條紙上浮貼；也可以寫在地圖外，在地圖上用編號標示。"],
    ["so13","畫家鄉故事地圖時，第一步要先決定什麼？",["要用幾種顏色的筆","地圖的範圍和方位","故事紙卡要做幾張","便條紙要貼在哪裡"],1,"順序：決定地圖範圍和方位 → 標示主要道路 → 加入重要地點 → 把故事畫在地圖中 → 檢查。"],
    ["so13","在白紙上畫出主要道路時，還要標示什麼？",["道路長度","經過的公車","道路名稱","修路的時間"],2,"課本：依範圍和方位畫出主要道路，並標示道路名稱。"],
    ["so13","檢查故事地圖時，下面哪一項是課本檢查清單裡的項目？",["用電腦畫的，沒有手寫的字","寫出每個縣市的人口","用了五種以上的顏色","可以看出哪邊是北方"],3,"檢查清單有五項：主要道路、故事可以清楚閱讀、找得到學校、看得出北方、包含所列的景點故事。"],
    ["so13","想讓更多人認識家鄉故事地圖，課本提到可以怎麼做？",["把地圖收好，留給自己看","把照片的出處擦掉","把故事寫得愈長愈好","把地圖貼在校園裡明顯的位置"],3,"課本的四種方法：張貼在公共場合、安排輪流解說、錄製網路導覽、實際帶領導覽活動。"],
    // —— 補題 so5～so12（對照翰林課本／單元頁，自編新題）——
    ['so5', '苗栗縣某鄉鎮近期移入人口變多。下列哪一項「無關」於人口增加？', ['交通變方便', '就醫更便利', '公共建設變完善', '附近的工廠一家一家搬走'], 3, '工作機會很少不利移入；交通與就醫便利才容易吸引人口。'],
    ['so5', '某個家鄉近年發展很快。下列何者「比較無關」人口移入增加？', ['教育文化資源變少', '公共建設完善', '工作機會變多', '交通變得便利'], 0, '教育文化資源少比較難吸引人；建設完善、工作多才容易移入。'],
    ['so5', '木林鄉很多年輕人搬走了，最可能帶來什麼影響？', ['幼年人口比例變高，學校可能不夠用', '老年人口比例變高，農業也可能缺工', '青壯年比例變高，生產力也變強', '老年人口比例變低，長照中心可能變少'], 1, '青壯年移出後，留下的長輩比例變高，勞動力也可能不足。'],
    ['so5', '有一家人搬到竹北居住，最可能和什麼有關？', ['地勢高、氣候涼爽', '盛產林木和礦產', '靠河運、做買賣方便', '附近工作機會多、交通方便'], 3, '工作機會與交通是吸引人口移入的常見條件。'],
    ['so5', '看到「盛產林木及礦產、吸引很多人來」的描述，比較像課本哪個例子？', ['桃園市中壢', '臺北市大稻埕', '新竹縣內灣', '新竹縣竹北市'], 2, '課本：內灣因為盛產林木和礦產而曾經繁榮。'],
    ['so5', '某地移入人數小於移出人數，其他不變時，人口通常會怎樣？', ['減少', '增加', '不變', '先減少，再增加'], 0, '移出較多會讓人口變少。'],
    ['so5', '某地出生人數大於死亡人數，其他不變時，人口通常會怎樣？', ['減少', '不變', '增加', '先增加，再減少'], 2, '出生較多會讓人口變多。'],
    ['so5', '出生加移入的總數，大於死亡加移出的總數時，人口通常會怎樣？', ['減少', '增加', '不變', '先增加，再減少'], 1, '增加的因素合計大於減少的因素，人口會增加。'],
    ['so5', '「交通不方便」比較可能讓人口怎樣？', ['比較容易增加', '移入的人會變多', '和人口變化沒有關係', '比較容易減少'], 3, '交通不便不利居住與發展，人口較難增加。'],
    ['so5', '「教育文化資源很少」比較可能是什麼情況？', ['比較容易吸引人口移入', '會讓出生的人數變多', '比較難吸引人口移入', '和人口變化沒有關係'], 2, '教育文化資源多才較易吸引人；很少則較不利。'],

    ['so6', '養育子女的費用提高，可能讓生育意願怎樣？', ['提高，和少子化有關', '降低，和少子化有關', '提高，和高齡社會有關', '不變，和人口沒有關係'], 1, '課本：養育費用提高會降低生育意願。'],
    ['so6', '婦女就業比例增加，也可能和什麼現象有關？', ['高齡社會（平均壽命延長）', '人口移入（工作機會變多）', '多子多孫（生育意願提高）', '少子化（生育意願降低）'], 3, '課本：婦女就業比例增加是生育意願降低的原因之一。'],
    ['so6', '為了因應少子化，下列哪一項「不適當」？', ['增設公共托育', '推動育嬰假', '推動家庭計畫、鼓勵少生', '發放生育補助'], 2, '家庭計畫是以前人口太多時鼓勵少生的做法；現在出生的人太少，要用托育、育嬰假和生育補助來幫忙。'],
    ['so6', '到圖書館查早期學校照片，常會發現當時學生人數比現在怎樣？', ['比較少', '差不多，沒有改變', '時多時少，每年不同', '比較多'], 3, '少子化會讓學校學生變少，早期照片常看到較多學生。'],
    ['so6', '社區重視「獨居老人養老」議題，是因為高齡社會中長輩需要什麼？', ['較多的照顧與關心', '更多的托育和幼兒園', '更多的工作和加班機會', '更多的生育補助'], 0, '課本提醒：照護、醫療和獨居老人養老都是要重視的議題。'],
    ['so6', '「銀髮人才資源中心」主要幫助長者做什麼？', ['找到照顧孫子的托育中心', '二度就業、再找到工作', '安排復健和住院', '申請生育補助'], 1, '單元頁：銀髮人才資源中心幫長輩再找到工作（二度就業）。'],
    ['so6', '和祖父母年輕時比，現代家庭哪一句「較不符合」課本描述的變化？', ['早期常有多子多孫多福氣的觀念', '後來有家庭計畫鼓勵少生', '現代家庭生的孩子，比早期還要多', '現代婦女就業的比例增加'], 2, '現在反而面對少子化；早期才較常強調多子多孫。'],
    ['so6', '看年齡組成圖：青壯年比例特別高的地方，通常代表什麼較強？', ['生產力和競爭力', '醫療和長照的需求', '幼兒園和托育的需求', '出生和死亡的人數'], 0, '青壯年是主要從事生產的人口，代表生產力和競爭力。'],
    ['so6', '某地老年人口比例很高、幼年很少，較適合優先推動哪一類措施？', ['公共托育、育嬰假等育兒的幫助', '幼兒園、遊戲場等孩子的設施', '家庭計畫、鼓勵少生等宣導', '長照中心、樂齡學堂等照顧與學習'], 3, '老年人口比例高時，長照、樂齡學習較符合需求。'],
    ['so6', '年輕人變少、長輩變多時，年輕人的照顧負擔可能怎樣？', ['減輕', '加重', '不變，和人數無關', '先加重，很快又減輕'], 1, '扶養與照顧長輩的責任可能落在較少的青壯年身上。'],
    ["so6","出生的人愈來愈少，平均壽命又愈來愈長。老年人口占的比例會怎樣？",["變低","不變","變高","先變高，再變低"],2,"少子化加上壽命延長，會提高老年人口的比例，所以高齡社會和少子化常常有關。"],

    ['so7', '臺灣肉燥飯和越南河粉都和哪一種主食食材有關？', ['小麥', '小米', '芋頭', '米'], 3, '同一種食材（米）在不同族群有不同料理。'],
    ['so7', '披薩傳到臺灣後出現臭豆腐口味，說明什麼？', ['醃漬食品的做法', '同一個族群的傳統料理', '飲食文化的融合與創新', '東南亞辛香料料理的特色'], 2, '不同文化接觸會互相影響，創造新口味。'],
    ['so7', '下列何者比較像「外國傳入、已融入生活」的例子？', ['碗粿，用米磨成漿做的', '披薩，還有在地的口味', '竹筒飯，用竹筒裝米煮的', '炒粄條，客家的米製品'], 1, '披薩常被用來說明傳入後的融合與創新。'],
    ['so7', '香菜皮蛋豬血糕披薩這類創意食物，比較屬於什麼？', ['客家族群的傳統米製品', '東南亞的醃漬食品', '原住民族祭典的食物', '融合創新的新口味'], 3, '把在地食材或口味放進披薩，是融合創新。'],
    ['so7', '下列哪一個「不是」東南亞常見料理的例子（依課本）？', ['米漢堡', '打拋豬肉', '河粉', '娘惹糕'], 0, '米漢堡是東西飲食融合的例子；打拋豬肉、河粉和東南亞／越南有關。'],
    ['so7', '同學說「在○料理餐廳吃打拋豬肉」，空格最適合填？', ['越式（越南）', '泰式（泰國）', '韓式（韓國）', '日式（日本）'], 1, '打拋豬肉是泰國料理的例子。'],

    ['so8', '在印尼新住民市場看到婦女戴頭巾遮蓋頭髮和肩頭，主要原因常是什麼？', ['氣候炎熱', '方便耕種與勞動', '符合宗教的規範', '慶祝傳統春節'], 2, '信仰伊斯蘭教的新住民婦女外出穿戴頭巾，符合宗教規範。'],
    ['so8', '現今原住民族人穿戴傳統服飾與配件，主要是為了什麼？', ['方便耕種與勞動', '符合宗教的規範', '適應炎熱的氣候', '傳承原住民族的文化'], 3, '穿戴傳統服飾與配件，可以傳承原住民族的文化。'],
    ['so8', '春節時穿著輕薄透氣的奧黛，比較可能是哪一國的傳統服飾？', ['越南', '泰國', '印尼', '韓國'], 0, '越南新住民春節穿奧黛。'],
    ['so8', '下列關於伊斯蘭教女性頭巾，哪一句「不正確」？', ['外出常覆蓋頭髮和肩頭', '頭巾上常繡著百步蛇圖案', '和宗教信仰規範有關', '在臺灣的印尼新住民身上看得到'], 1, '百步蛇圖案是排灣族守護神相關，不是伊斯蘭頭巾的特色。'],
    ['so8', '下列關於客家藍衫，哪一句「不正確」？', ['耐洗、耐穿', '方便耕種與勞動', '顏色鮮豔、刺繡複雜', '早期客家族群常穿'], 2, '藍衫樸素耐穿；鮮豔複雜刺繡較像排灣族傳統服飾描述。'],
    ['so8', '去參加原住民族傳統婚禮，比較可能看到哪一種服飾特色？', ['樸素的藍衫', '覆蓋頭髮和肩頭的頭巾', '輕薄透氣的奧黛', '鮮豔的色彩或特殊的圖騰'], 3, '原住民族祭典或婚禮常穿傳統服飾；排灣族有百步蛇圖案等特色。'],

    ['so9', '車站有日語、韓語廣播，龍山寺也有多語導覽手冊，說明什麼？', ['臺灣人的母語是日語和韓語', '來臺灣的旅客都要先學會國語', '外國旅客的語言比母語重要', '生活中會接觸到不同的語言'], 3, '增加不同語言的資訊，讓使用不同語言的人更容易理解。'],
    ['so9', '監理站提供多語考照題庫，和什麼態度比較接近？', ['鼓勵大家少說自己的母語', '要求大家都學會外國語言', '方便不同語言使用者理解與參與', '保障人數最多的那一種語言'], 2, '公共服務提供多語，讓更多人理解。'],
    ['so9', '想學客家話，可以怎麼做？', ['上本土語課，或聽客家廣播', '等長大以後，自然就學會了', '多看外國的電視節目', '只要會吃客家料理就好'], 0, '學校選修與媒體都是練習母語／族群語言的方式。'],
    ['so9', '弟弟跟媽媽姓、哥哥跟爸爸姓，這樣可以嗎？', ['不可以，兄弟都要同一個姓', '可以，漢人的姓通常跟著父親或母親', '不可以，漢人只能跟著父親姓', '可以，漢人的姓是長大後自己選的'], 1, '漢人小孩的姓通常跟著父親或母親。'],
    ['so9', '命名時家人常把什麼放進名字裡？', ['出生的年月日', '居住的縣市', '期許或祝福', '學校的名字'], 2, '漢人的名字有些來自家人的期許或祝福。'],
    ['so9', '「把父母名字放在孩子名字後面」比較常出現在哪一類命名？', ['漢人的命名方式', '有些原住民族的命名方式', '越南新住民的命名方式', '臺灣每一個人的命名方式'], 1, '有些原住民族會在孩子名字後面加上父親或母親的名字。'],
    ['so9', '有些原住民族的名字寫成「自己的名字·另一個名字」的形式，後面那個名字常表示什麼？', ['和居住的部落有關', '和出生的季節有關', '和家人的期許有關', '和父親或母親的名字有關'], 3, '有些原住民族會在名字後加上父母的名字。'],

    ['so10', '下面哪一個傳統節慶是照「國曆」過的？', ['清明節', '端午節', '中秋節', '元宵節'], 0, '清明節在國曆 4 月 4、5 或 6 日。春節、元宵、端午、中元、中秋都是照農曆過的。'],
    ['so10', '端午節中午立蛋成功，象徵什麼？', ['獲得好運', '幸福團圓', '五穀豐收', '身體健康'], 0, '端午節中午立蛋象徵好運。'],
    ['so10', '阿美族豐年祭大約在國曆幾月舉行？', ['1 到 3 月間', '7 到 9 月間', '4 到 6 月間', '10 到 12 月間'], 1, '阿美族豐年祭每年國曆 7 到 9 月間舉辦。'],
    ['so10', '全家一起吃年菜、守歲，最可能是哪個時候？', ['元宵節', '中秋節', '端午節', '除夕'], 3, '除夕夜常與家人吃年夜飯。'],
    ['so10', '返鄉掃墓、吃潤餅，最可能是哪個節日？', ['端午節', '清明節', '中元節', '中秋節'], 1, '清明節掃墓祭祖，也會吃潤餅。'],
    ['so10', '賞月、吃月餅，最可能是哪個節日？', ['元宵節', '端午節', '清明節', '中秋節'], 3, '中秋節賞月、吃月餅。'],

    ['so11', '開國紀念日在總統府前常見什麼活動？', ['划龍舟、包粽子和立蛋', '互相潑水、祈求平安', '布置耶誕樹、交換禮物', '升旗、唱國歌或慶祝表演等'], 3, '元旦開國紀念日常有升旗等愛國活動。'],
    ['so11', '國慶日又稱為什麼？為什麼在 10 月 10 日？', ['小過年；農曆 1 月 15 日', '雙十節；國曆 10 月 10 日', '潑水節；4 月中旬', '元旦；國曆 1 月 1 日'], 1, '國慶日在國曆 10 月 10 日，也稱雙十節。'],
    ['so11', '潑水節大約在什麼時候？', ['國曆 4 月中旬', '國曆 9 月 28 日', '國曆 10 月 10 日', '國曆 12 月 25 日'], 0, '潑水節在國曆 4 月中旬。'],
    ['so11', '參加活動後全身溼透、大家互相潑水祈福，比較像哪個節日？', ['清明節（回故鄉掃墓）', '教師節（感謝老師）', '潑水節（泰國、緬甸的傳統新年）', '國慶日（國家的生日）'], 2, '潑水節互相潑水，洗去壞運氣、祈求平安。'],
    ['so11', '耶誕節常見的活動是？', ['圍爐、守歲，發壓歲錢', '划龍舟、包粽子', '布置、聚餐，像家人團聚', '賞月、吃月餅'], 2, '耶誕節對歐美家庭像春節般是團聚日子，常見布置與聚會。'],
    ['so11', '下列哪個節日「通常不放假」，但是仍會感謝特定對象？', ['除夕（全家團圓）', '父親節（感謝爸爸）', '開國紀念日（國家的節日）', '國慶日（國家的生日）'], 1, '父親節通常不放假，但是會感謝爸爸的辛勞；除夕、開國紀念日和國慶日都是放假的日子。'],
    ['so11', '哪個節日比較不是「家人團聚」為主要意義？', ['耶誕節（對歐美家庭像春節）', '除夕（吃年夜飯）', '中秋節（賞月、吃月餅）', '教師節（感謝老師）'], 3, '教師節主要感謝老師的辛勞。'],
    ['so11', '阿里山櫻花季屬於哪一類？', ['地方特色節慶', '國家的特殊節日', '感謝他人辛勞的節日', '外國傳來的節日'], 0, '阿里山櫻花季是地方特色節慶。'],
    ['so11', '雲林國際偶戲節大約在什麼時候？', ['國曆 5 月底～6 月中旬', '國曆 9 月底～10 月中旬', '國曆 3 月中～4 月中旬', '國曆 12 月底～1 月中旬'], 1, '單元頁：雲林國際偶戲節在國曆 9 月底～10 月中旬，邀請國內外偶戲團體演出。'],
    ['so11', '阿里山櫻花季大約在什麼時候？', ['國曆 9 月底～10 月中旬', '國曆 12 月 25 日', '國曆 7 月中～8 月中旬', '國曆 3 月中～4 月中旬'], 3, '單元頁：阿里山櫻花季在國曆 3 月中～4 月中旬，還能欣賞日出、雲海、森林。'],

    ['so12', '滿月大約是新生兒出生滿多久的禮俗？', ['約一個月', '滿四個月的時候', '滿周歲', '滿十六歲'], 0, '滿月是迎接新生兒的禮俗，時間約在出生滿一個月。'],
    ['so12', '滿月、收涎、抓週這些禮俗，主要想表達什麼？', ['感謝祖先帶來好收成', '表示孩子已經長大成人', '祝福新人永遠相愛', '喜悅與對新生命的重視'], 3, '迎接新生兒的禮俗表達喜悅與重視。'],
    ['so12', '阿美族青少年成年禮常見哪些活動？', ['鑽七娘媽亭，取下護身符', '盪秋千，抱起新娘', '賽跑等訓練，也教唱傳統歌舞', '收涎、抓週，請吃油飯'], 2, '阿美族成年禮有賽跑等訓練，也教唱傳統歌舞。'],
    ['so12', '「長途跑步」比較可能出現在哪一種成年相關活動？', ['漢人滿十六歲鑽七娘媽亭', '阿美族成年禮的訓練', '魯凱族婚禮盪秋千', '漢人婚禮敬茶'], 1, '阿美族成年禮有賽跑等訓練課程。'],
    ['so12', '迎娶時，新娘下車前輕摸橘子或蘋果，表示什麼？', ['吉利平安', '五穀豐收', '長大成人', '感謝父母的養育'], 0, '輕摸橘子或蘋果表示吉利平安。'],
    ['so12', '有個哥哥鑽過七娘媽亭，表示他大概怎麼了？', ['剛結婚，正在拜訪親友', '剛滿周歲，正在抓週', '完成滿十六歲的成年禮', '剛滿四個月，正在收涎'], 2, '鑽七娘媽亭是有些漢人滿十六歲的成年禮。'],
    ['so12', '戲裡周歲孩子面前擺許多物品讓他抓，這是什麼禮俗？', ['收涎', '敬茶', '滿月', '抓週'], 3, '抓週是滿周歲時，長輩對孩子未來的期望。'],
    ['so12', '婚禮中祭拜祖先、敬茶，主要用意是？', ['感謝長輩、介紹新娘並接受祝福', '祈求五穀豐收、嚇走年獸', '祝福新生兒平安長大', '表示新人已經滿十六歲'], 0, '祭祖與敬茶表達感謝並接受祝福。'],

    ["so13","「錄製網路導覽」是怎麼做？",["輪流去其他班級解說","把地圖貼在校園的牆上","錄下解說影片，放到網頁上","把故事印成小書送給同學"],2,"錄製網路導覽：錄下解說地圖的影片，放到網頁上讓更多人看到。"]
  ];
  SO.forEach(function (x) { cards.push({ id: 'so:' + x[0] + ':' + hid(x[1]), s: 'so', u: x[0], type: 'pick', q: x[1], opts: x[2], ai: x[3], ex: x[4] }); });
  // 2026/12/10 第四、五單元裡一看就知道答案的是非題（例如「披薩是客家傳統料理。對嗎？」），併到問同一件事的選擇題：
  // [單元, 拿掉的題目, 併到哪一題]。孩子在舊卡的紀錄會接到併過去的那一張（那一張已經有紀錄就留那一張的）。
  [
    ['so7', '「打拋豬肉原本是越南的特色美食。」這句對嗎？', '同學說「在○料理餐廳吃打拋豬肉」，空格最適合填？'],
    ['so7', '「打拋豬肉是客家料理。」這句對嗎？', '同學說「在○料理餐廳吃打拋豬肉」，空格最適合填？'],
    ['so7', '「炒粄條屬於閩南族群的米製品。」這句對嗎？', '「炒粄條」是課本介紹的哪一個族群的米製品？'],
    ['so7', '「披薩是客家傳統料理。」這句對嗎？', '披薩傳到臺灣後出現臭豆腐口味，說明什麼？'],
    ['so7', '娘惹糕被說成「閩南傳統碗粿」。這樣對嗎？', '漫畫裡的「娘惹糕」包入了臺灣產的紅豆和芋頭，這說明了什麼？'],
    ['so7', '有人說「河粉是客家桔醬」。這樣對嗎？', '在臺灣也吃得到的「河粉」，課本說是哪裡的新住民的米製品？'],
    ['so8', '「客家藍衫是為了凸顯高貴身分才選藍色。」這句對嗎？', '早期客家人為什麼選擇耐洗、耐穿的布料做衣服？'],
    ['so8', '「藍色藍衫是為了避免蚊子叮咬。」符合課本主要說法嗎？', '早期客家人為什麼選擇耐洗、耐穿的布料做衣服？'],
    ['so8', '「原住民族傳統服飾多用人工合成材質」符合早期課本描述嗎？', '早期原住民族怎麼做衣服？'],
    ['so8', '「閩南族群的傳統服飾是奧黛。」這句對嗎？', '越南的國服叫什麼名字？'],
    ['so8', '「排灣族傳統服飾一定是樸素藍衫。」這句對嗎？', '課本說排灣族的傳統服飾有什麼特色？'],
    ['so9', '「外國人比較少，所以完全不需要多語服務。」這句對嗎？', '車站有日語、韓語廣播，龍山寺也有多語導覽手冊，說明什麼？'],
    ['so9', '「父母都不是客家人，所以我不能在學校選修客家語。」這句對嗎？', '政府透過學校教育，讓學生學習自己族群的語言，這種語言也屬於什麼？'],
    ['so9', '「漢人一定是姓在前、名在後。」這句大致符合課本嗎？', '課本說，漢人小孩的「姓」通常怎麼來？'],
    ['so9', '「客家命名一定都只參考自然界事物。」這句對嗎？', '下列關於原住民族命名的說法，哪一個符合課本？'],
    ['so9', '「閩南人命名一定會把父母名字加在後面。」這句對嗎？', '有些原住民族會在孩子的名字後面，加上什麼？'],
    ['so9', '「每個人都應該自己隨便幫自己取一個正式戶籍姓名，不用家人參與。」符合課本對命名意義的提醒嗎？', '命名時家人常把什麼放進名字裡？'],
    ['so9', '想多認識朋友、了解不同文化，學習其他語言有幫助嗎？', '學習不同的語言有什麼好處？'],
    ['so9', '和美國網友聊天，為了讓對方比較容易懂，可以怎麼做？', '在學校或公共場所，需要學習或溝通時，可以怎麼做？'],
    ['so10', '「除夕又稱為小過年。」這句對嗎？', '哪一個節日被稱作「小過年」？'],
    ['so10', '同學說「元宵節又叫小過年」。對不對？', '哪一個節日被稱作「小過年」？'],
    ['so10', '同學把「小過年」說成除夕。對不對？', '哪一個節日被稱作「小過年」？'],
    ['so10', '「中元節要吃元宵。」這句符合課本的元宵說明嗎？', '元宵節吃元宵，象徵什麼？'],
    ['so10', '「清明節在農曆七月。」這句對嗎？', '下面哪一個傳統節慶是照「國曆」過的？'],
    ['so10', '同學說「清明節是國曆」。對不對？', '下面哪一個傳統節慶是照「國曆」過的？'],
    ['so10', '「邵族祖靈祭是為了感謝飛魚豐收。」這句對嗎？', '被稱為「邵族的新年」、在國曆9月舉辦的祭典是？'],
    ['so10', '「各原住民族的祭典都一定由頭目主持。」這句對嗎？', '邵族祖靈祭由女祭司主持儀式；阿美族豐年祭由誰擔任活動主祭？'],
    ['so10', '同學報告「國曆 1 月 1 日是除夕」。對不對？', '「除夕」是什麼時候？']
  ].forEach(function (x) { RENAMED['so:' + x[0] + ':' + hid(x[1])] = 'so:' + x[0] + ':' + hid(x[2]); });
  // 2026/12/10 剩下的是非題（社會第一、二、三單元和 5-2、5-3）改成三、四個選項的選擇題，或併到問同一件事的題目：
  // [單元, 原本的是非題, 接到哪一題]。
  [
    ['so1', '是非題：一般的地圖，大多是上北、下南、左西、右東。', '地圖上沒有畫方向標的時候，通常上面是哪一個方向？'],
    ['so1', '是非題：電子地圖放大後，可以看到更多細節。', '想在電子地圖上看清楚學校附近的小巷子，要怎麼做？'],
    ['so4', '是非題：冬季時，臺灣北部比南部多雨，氣溫也比較低。', '冬季的時候，臺灣北部和南部比起來怎麼樣？'],
    ['so4', '冬天時，中南部的雨通常比北部少。', '冬季的時候，臺灣北部和南部比起來怎麼樣？'],
    ['so4', '山上的氣溫通常比平地高。', '地勢愈高的地方，氣溫通常怎麼樣？'],
    ['so4', '是非題：農民曆記載了先民觀察到的氣候特徵、農耕經驗和魚群出現時期等資訊。', '過去的農業社會，人們常參考什麼來安排耕種和生活？它記錄了先民觀察到的氣候特徵和農耕經驗。'],
    ['so4', '梅雨季大約在每年的 5～6 月。', '臺灣的「梅雨」大約在每年的什麼時候？'],
    ['so4', '「天氣」是說一個地方很多年的平均狀況，「氣候」是說今天下不下雨。', '「氣候」是指什麼？'],
    ['so4', '是非題：夏季時，全臺灣普遍溼熱。', '夏季的時候，臺灣各地的氣候普遍怎麼樣？'],
    ['so5', '人口分布很平均，每個地方住的人都差不多多。', '下面哪一種地方，通常住的人比較多？'],
    ['so5', '地形平坦、水源充足、交通方便的地方，通常人口比較多。', '下面哪一種地方，通常住的人比較多？'],
    ['so5', '15～64 歲的青壯年人口，是主要的工作人口。', '依年齡來分，「青壯年人口」是指幾歲的人？'],
    ['so5', '臺灣的幼年人口比例愈來愈高。', '近二十年來，臺灣的人口年齡比例有什麼變化？'],
    ['so5', '一個地方的人口會因為出生、死亡、移入、移出而改變。', '下面哪兩件事，會讓一個地方的人口「變多」？'],
    ['so5', '大稻埕早期繁榮，主要是因為鐵路、公路等陸上交通方便。', '臺北的大稻埕早期為什麼很繁榮？'],
    ['so5', '中壢有鐵路、公路經過，陸上交通方便，吸引人口聚集。', '中壢吸引人口聚集，課本提到和什麼有關？'],
    ['so5', '九份在發現金礦以後，吸引很多人來挖金，人口變多。', '新北市的九份曾經是繁華的小鎮，是因為什麼？'],
    ['so5', '一個地方的青壯年人口增加，通常幼年人口也可能跟著增加。', '一個地方搬進來很多青壯年。這樣一來，哪一種人口也可能跟著變多？'],
    ['so6', '臺灣在民國 107 年進入「高齡社會」。', '臺灣在民國幾年進入「高齡社會」？'],
    ['so6', '少子化會讓學校的學生變少，有些學校可能要合併或停辦。', '少子化對學校可能有什麼影響？'],
    ['so6', '高齡社會和少子化常常有關：出生少、長者比例相對變高。', '出生的人愈來愈少，平均壽命又愈來愈長。老年人口占的比例會怎樣？'],
    ['so5', '仁愛鄉的面積比南投市大很多，所以住的人也比南投市多。', '南投縣人口分布圖上，為什麼南投市的人口比仁愛鄉多？'],
    ['so5', '就醫方便、工作機會多、交通發達、行政與教育文化資源多，人口可能不斷增加。', '下列哪一個不是吸引人口移入的條件？'],
    ['so5', '一個鄉鎮的青壯年大量移出，老年人口的比例就會變高。', '木林鄉很多年輕人搬走了，最可能帶來什麼影響？'],
    ['so6', '政府推行「家庭計畫」，是為了鼓勵大家多生小孩。', '政府推動「家庭計畫」時，提出的口號是什麼？'],
    ['so6', '「老年人退休後就不需要二度就業或學習」符合課本嗎？', '長者維持充足的體力和精神，再次就業或參與學習，課本用哪一句話來形容？'],
    ['so11', '「越南新住民一定要穿奧黛才能參加潑水節。」這句對嗎？', '泰國、緬甸的潑水節，是當地的什麼節日？'],
    ['so11', '「外國人不能參加臺灣的潑水節。」這句對嗎？', '許多東南亞新住民參加臺灣的潑水節活動，可以怎麼樣？'],
    ['so11', '同學會報告「教師節時，許多學校會舉辦敬師活動」。對不對？', '教師節是國曆哪一天？'],
    ['so12', '同學說「收涎是滿周歲」。對不對？', '小孩出生滿四個月時，會舉辦什麼活動？'],
    ['so12', '同學說「魯凱族婚禮盪秋千愈高，象徵愛情愈堅定」。對不對？', '魯凱族婚禮中，新娘把秋千盪得愈高，象徵什麼？']
  ].forEach(function (x) { RENAMED['so:' + x[0] + ':' + hid(x[1])] = 'so:' + x[0] + ':' + hid(x[2]); });
  // 自然的是非題：能改成選擇題的原地改（id 不變）；和別張問同一件事的 5 張拿掉，紀錄接到那一張。
  [['forestLessTF', 'forest'], ['m2AllBackTF', 'm2NoBack'], ['s1AnimalOnlyTF', 's1Purpose'], ['s1SolidOnlyTF', 's1ChopAirWater'], ['s2PassMirrorTF', 's2Mirror']].forEach(function (x) { RENAMED['na:' + x[0]] = 'na:' + x[1]; });
  // 2026/12/10 把題目裡的人名拿掉（改成「同學」「有一家人」這類稱呼）。社會卡的 id 是用題目文字算的，題目一改 id 就跟著變，
  // 所以在這裡記下 [單元, 舊 id, 新題目]，排程會把舊紀錄接到新 id。之後如果再改這幾題的題目，這裡的新題目要一起改。
  [
    ['so5', '1osfeu0', '某個家鄉近年發展很快。下列何者「比較無關」人口移入增加？'],
    ['so5', '17z840j', '有一家人搬到竹北居住，最可能和什麼有關？'],
    ['so5', '14jsm1u', '看到「盛產林木及礦產、吸引很多人來」的描述，比較像課本哪個例子？'],
    ['so7', '10mfgcc', '同學說「在○料理餐廳吃打拋豬肉」，空格最適合填？'],
    ['so8', '1he1vtm', '春節時穿著輕薄透氣的奧黛，比較可能是哪一國的傳統服飾？'],
    ['so8', '15wwvr4', '去參加原住民族傳統婚禮，比較可能看到哪一種服飾特色？'],
    ['so9', '16w9ad5', '弟弟跟媽媽姓、哥哥跟爸爸姓，這樣可以嗎？'],
    ['so9', '1n3gmm5', '有些原住民族的名字寫成「自己的名字·另一個名字」的形式，後面那個名字常表示什麼？'],
    ['so10', 'yr5319', '同學報告「國曆 1 月 1 日是除夕」。對不對？'],
    ['so10', '1h339wz', '同學說「元宵節又叫小過年」。對不對？'],
    ['so10', 'j25fvx', '同學說「清明節是國曆」。對不對？'],
    ['so10', '1ow1hsa', '同學把「小過年」說成除夕。對不對？'],
    ['so12', 'mjkkr8', '迎娶時，新娘下車前輕摸橘子或蘋果，表示什麼？'],
    ['so12', '1ctj780', '有個哥哥鑽過七娘媽亭，表示他大概怎麼了？']
  ].forEach(function (x) { RENAMED['so:' + x[0] + ':' + x[1]] = 'so:' + x[0] + ':' + hid(x[2]); });
  // 社會 selfcheck（不進 SO）
  cards.push({ id: 'sos:so7:fusionFood', s: 'so', u: 'so7', type: 'selfcheck', label: '自己寫：融合食物',
    q: '請寫出一種東西方融合創造的新口味食物，並簡單說明它為什麼算融合。',
    ans: ['米漢堡：有漢堡外型，但用米飯取代麵包。', '臭豆腐披薩：把在地口味放進披薩。', '包紅豆、芋頭餡的東南亞糕點：新住民糕點加臺灣食材。'],
    ex: '想一想：哪一部分來自西方或外地？哪一部分是臺灣或東方常見的食材、口味？' });
  cards.push({ id: 'sos:so8:favorDress', s: 'so', u: 'so8', type: 'selfcheck', label: '自己寫：喜歡的傳統服飾',
    q: '請寫出一項你喜歡的族群傳統服飾，並說明喜歡的原因（可以寫樣子、顏色、或它代表的意義）。',
    ans: ['客家藍衫：耐洗耐穿，讓我想起早期開墾與勞動。', '越南奧黛：輕薄透氣，顏色款式很多。', '排灣族傳統服飾：色彩鮮豔，百步蛇圖案很特別。', '新住民婦女的頭巾：和宗教信仰有關，提醒我要尊重不同文化。'],
    ex: '先寫出服飾名稱，再說一個你喜歡的理由。' });

  // 拖曳籃子卡（配對／分類／排序）
  cards.push({ id: 'nad:animalMove', s: 'na', u: 'na2', type: 'drag', gen: 'animalMove', label: '水生動物運動配對' });
  cards.push({ id: 'nad:breathSort', s: 'na', u: 'na2', type: 'drag', gen: 'breathSort', label: '呼吸方式分類' });
  cards.push({ id: 'nad:waterProtect', s: 'na', u: 'na2', type: 'drag', gen: 'waterProtect', label: '保護或破壞水域' });
  cards.push({ id: 'nad:waterUse', s: 'na', u: 'na2', type: 'drag', gen: 'waterUse', label: '水域活動與資源' });
  cards.push({ id: 'nad:matterChangeSort', s: 'na', u: 'na3', type: 'drag', gen: 'matterChangeSort', label: '物質變化分類' });
  cards.push({ id: 'nad:tempChangePair', s: 'na', u: 'na3', type: 'drag', gen: 'tempChangePair', label: '升降溫配對' });
  cards.push({ id: 'nad:acidAlkSort', s: 'na', u: 'na3', type: 'drag', gen: 'acidAlkSort', label: '酸鹼變化分類' });
  cards.push({ id: 'nad:soundMakeSort', s: 'na', u: 'na4', type: 'drag', gen: 'soundMakeSort', label: '會不會發聲' });
  cards.push({ id: 'nad:lightSourceSort', s: 'na', u: 'na4', type: 'drag', gen: 'lightSourceSort', label: '光源分類' });
  cards.push({ id: 'nad:reflectPhenSort', s: 'na', u: 'na4', type: 'drag', gen: 'reflectPhenSort', label: '反射現象分類' });
  cards.push({ id: 'nad:reflectUseSort', s: 'na', u: 'na4', type: 'drag', gen: 'reflectUseSort', label: '反射應用分類' });
  cards.push({ id: 'nad:lightLineRefPair', s: 'na', u: 'na4', type: 'drag', gen: 'lightLineRefPair', label: '直進與反射配對' });
  cards.push({ id: 'sod:riceFoodSort', s: 'so', u: 'so7', type: 'drag', gen: 'riceFoodSort', label: '米製品分類' });
  cards.push({ id: 'sod:foodEthnicMatch', s: 'so', u: 'so7', type: 'drag', gen: 'foodEthnicMatch', label: '食物族群配對' });
  cards.push({ id: 'sod:festTribeSort', s: 'so', u: 'so10', type: 'drag', gen: 'festTribeSort', label: '節慶祭典分類' });
  cards.push({ id: 'sod:modernFestSort', s: 'so', u: 'so11', type: 'drag', gen: 'modernFestSort', label: '現代節日分類' });
  cards.push({ id: 'sod:lifeAgeMatch', s: 'so', u: 'so12', type: 'drag', gen: 'lifeAgeMatch', label: '禮俗時間配對' });
  cards.push({ id: 'sod:lifeAgeOrder', s: 'so', u: 'so12', type: 'drag', gen: 'lifeAgeOrder', label: '禮俗先後排序' });
  // 縣市地圖：把名稱放到地圖上（一區一張，每次挑 4 個縣市）
  [['north', '北部'], ['mid', '中部'], ['south', '南部'], ['east', '東部和離島']].forEach(function (x) { cards.push({ id: 'sod:tw-' + x[0], s: 'so', u: 'so2', type: 'drag', gen: 'twMap', reg: x[0], label: '縣市地圖：' + x[1] }); });


  // 英語：從各課頁面的單字和句子整理。拼字（看中文和圖拼出英文）、聽音選意思、句子排順序
  var EN_W = [
    [1,"sunny","☀️","晴朗的","It's sunny."],
    [1,"cloudy","☁️","陰天的；多雲的","It's cloudy."],
    [1,"rainy","🌧️","下雨的","It's rainy."],
    [1,"windy","🌬️","颳風的","It's windy."],
    [1,"hot","🥵","熱的","It's hot."],
    [1,"cold","🥶","冷的","It's cold."],
    [2,"fifteen","15","十五","It's twelve fifteen."],
    [2,"twenty","20","二十","It's twelve twenty."],
    [2,"twenty-five","25","二十五","It's twelve twenty-five."],
    [2,"thirty","30","三十","It's twelve thirty."],
    [2,"forty","40","四十","It's twelve forty."],
    [2,"fifty","50","五十","It's twelve fifty."],
    [3,"book","","書","Is this your book?"],
    [3,"eraser","","橡皮擦","Is this your eraser?"],
    [3,"marker","","簽字筆；彩色筆","Is this your marker?"],
    [3,"pen","","原子筆","Is this your pen?"],
    [3,"pencil","","鉛筆","Is this your pencil?"],
    [3,"ruler","","尺","Is this your ruler?"],
    [4,"in","","在……裡面","It's in the box."],
    [4,"on","","在……上面","It's on the desk."],
    [4,"under","","在……底下","It's under the chair."],
    [4,"box","","盒子；箱子","Where's the box?"],
    [4,"chair","","椅子","It's on the chair."],
    [4,"desk","","書桌","It's under the desk."],
    // Culture & Festivals: Halloween（課本 p.79）。課本只有 ghost 是「應用字彙」（要會拼）；mummy、vampire、witch 是「認識字彙」（聽得懂、看得懂就好），
    // 第 6 欄寫 1 表示只出聽音卡、不出拼字卡。jack-o'-lantern 有小橫線和撇號，只放在頁面練習
    [5,"ghost","👻","鬼魂","You're a ghost."],
    [5,"mummy","","木乃伊","You're a mummy.",1],
    [5,"vampire","🧛","吸血鬼","You're a vampire.",1],
    [5,"witch","🧙‍♀️","女巫","She's a witch.",1]
  ];
  var EN_O = [
    [1,"How's the weather?"],
    [1,"It's sunny."],
    [1,"How's the weather in Taipei?"],
    [1,"It's rainy in Tainan."],
    [1,"It's windy today."],
    [1,"It's cold and cloudy."],
    [2,"What time is it?"],
    [2,"It's twelve o'clock."],
    [2,"It's twelve thirty."],
    [2,"It's four fifteen."],
    [2,"What time is it in London?"],
    [2,"It's seven forty."],
    [2,"It's half past four."],
    [2,"It's a quarter past six."],
    [2,"It's a quarter to seven."],
    [3,"Is this your pencil?"],
    [3,"Yes, it is."],
    [3,"No, it's not."],
    [3,"Is this your book?"],
    [3,"It's my ruler."],
    [3,"It's not my pencil."],
    [4,"Where's the eraser?"],
    [4,"It's under the chair."],
    [4,"It's on the desk."],
    [4,"It's in the box."],
    [4,"Where's my schoolbag?"],
    [4,"Not on the desk."],
    [5,"Trick or treat!"],
    [5,"Happy Halloween!"],
    [5,"Let's go trick-or-treating!"],
    [5,"You're a vampire."],
    [5,"She's a witch."],
    [5,"Here's some candy."],
    [5,"Is that your grandpa's house?"]
  ];
  EN_W.forEach(function (x) {
    if (!x[5]) cards.push({ id: 'ens:' + x[1], s: 'en', u: 'en' + x[0], type: 'spell', w: x[1], e: x[2], m: x[3], ex: x[4], label: '拼字：' + x[1] });
    cards.push({ id: 'enl:' + x[1], s: 'en', u: 'en' + x[0], type: 'pick', label: '聽音：' + x[1], listen: x[1], e: x[2], m: x[3] });
  });
  EN_O.forEach(function (x) { cards.push({ id: 'eno:' + hid(x[1]), s: 'en', u: 'en' + x[0], type: 'order', sent: x[1], label: '排句子：' + x[1] }); });

  // 拖曳「放到對的位置」
  // 國語：部件拼字（lr 左右、tb 上下）
  var PARTS = [[1, '漫', 'lr', '氵', '曼'], [1, '淡', 'lr', '氵', '炎'], [1, '伴', 'lr', '亻', '半'], [1, '姿', 'tb', '次', '女'],
    [2, '汽', 'lr', '氵', '气'], [2, '換', 'lr', '扌', '奐'], [2, '餓', 'lr', '飠', '我'], [2, '菜', 'tb', '艹', '采'],
    [3, '拆', 'lr', '扌', '斥'], [3, '酸', 'lr', '酉', '夋'], [3, '蓮', 'tb', '艹', '連'], [3, '志', 'tb', '士', '心'],
    [4, '淺', 'lr', '氵', '戔'], [4, '針', 'lr', '金', '十'], [4, '峰', 'lr', '山', '夆'], [4, '領', 'lr', '令', '頁'],
    [5, '挑', 'lr', '扌', '兆'], [5, '程', 'lr', '禾', '呈'], [5, '驕', 'lr', '馬', '喬'], [5, '震', 'tb', '雨', '辰'],
    [6, '洲', 'lr', '氵', '州'], [6, '鋼', 'lr', '金', '岡'], [6, '標', 'lr', '木', '票'], [6, '俯', 'lr', '亻', '府'],
    [7, '陶', 'lr', '阝', '匋'], [7, '禁', 'tb', '林', '示'], [7, '渡', 'lr', '氵', '度'], [7, '值', 'lr', '亻', '直'], [8, '披', 'lr', '扌', '皮'], [8, '板', 'lr', '木', '反'], [8, '挺', 'lr', '扌', '廷'], [9, '碎', 'lr', '石', '卒'], [9, '促', 'lr', '亻', '足'], [9, '雷', 'tb', '雨', '田'], [10, '伍', 'lr', '亻', '五'], [10, '初', 'lr', '衤', '刀'], [12, '續', 'lr', '糹', '賣'], [12, '宜', 'tb', '宀', '且'], [12, '貧', 'tb', '分', '貝'], [11, '缸', 'lr', '缶', '工'], [11, '黏', 'lr', '黍', '占'], [11, '蟹', 'tb', '解', '虫']];
  PARTS.forEach(function (x) {
    var ch = CHARS.filter(function (c) { return c.c === x[1]; })[0];
    cards.push({ id: 'cnd:' + x[1], s: 'cn', u: 'cn' + x[0], type: 'drag', gen: 'parts', label: '部件拼字：' + x[1], c: x[1], lay: x[2], a: x[3], b: x[4], zy: ch ? ch.zy : '', tx: ch ? ch.tx : '' });
  });
  cards.push({ id: 'nad:moonOrder', s: 'na', u: 'na1', type: 'drag', gen: 'moonOrder', label: '月相排順序' });
  cards.push({ id: 'nad:fish', s: 'na', u: 'na2', type: 'drag', gen: 'fishParts', label: '魚的身體構造' });
  cards.push({ id: 'nad:pond', s: 'na', u: 'na2', type: 'drag', gen: 'pondPlants', label: '水生植物住哪裡' });
  cards.push({ id: 'mad:tri', s: 'ma', u: 'ma6', type: 'drag', gen: 'triSort', label: '三角形分類籃子' });
  cards.push({ id: 'mad:angle', s: 'ma', u: 'ma3', type: 'drag', gen: 'angleSort', label: '角度分類籃子' });
  cards.push({ id: 'mad:decOrder', s: 'ma', u: 'ma7', type: 'drag', gen: 'decOrder', label: '小數排大小' });
  cards.push({ id: 'mad:placeBoard', s: 'ma', u: 'ma1', type: 'drag', gen: 'placeBoard', label: '數字卡放上定位板' });

  /* ===== 國語：考卷常考的另外幾種題型（第 7 課起） =====
     隨堂卷除了寫國字、改錯字，還有選詞填寫、多音字／形近字、語詞意思和課文內容。這裡照這些題型自己出題：
     語詞是課本的語詞，句子、解釋、題目都是自己寫的（和各課頁面用同一套說法），不照抄考卷。
     F＝選詞填寫 [課, 語詞, 句子（＿＿是空格）, [其他選項]]
     P＝多音字、形近字 [課, id, 題型名稱, 題目, 答案, [其他選項], 說明]
     W＝語詞意思 [課, 語詞, 意思]（錯的選項用同一課其他語詞的意思）
     R＝課文內容 [課, id, 題目, 答案, [其他選項], 說明] */
  var CN_F = [
    [7, '古色古香', '老街上有許多＿＿的老房子，走在裡面，好像回到很久以前。', ['喜氣洋洋', '五顏六色', '目不轉睛', '流連忘返']],
    [7, '喜氣洋洋', '表姐結婚那天，大家穿得漂漂亮亮，每個人臉上都＿＿的。', ['古色古香', '五顏六色', '目不轉睛', '流連忘返']],
    [7, '五顏六色', '花園裡開滿了＿＿的花，遠遠看去，好像一塊彩色的地毯。', ['古色古香', '喜氣洋洋', '目不轉睛', '流連忘返']],
    [7, '目不轉睛', '弟弟＿＿的看著卡通，叫他都沒聽見。', ['古色古香', '喜氣洋洋', '五顏六色', '流連忘返']],
    [7, '流連忘返', '動物園太好玩了，讓我們＿＿，不想回家。', ['古色古香', '喜氣洋洋', '五顏六色', '目不轉睛']],
    [7, '不禁', '看到小狗被救起來，大家＿＿鬆了一口氣。', ['不只', '不但']],
    [7, '值得', '這本書很有趣，＿＿一看再看。', ['傳統', '晴朗']],
    [7, '傳統', '過年貼春聯是我們的＿＿習俗。', ['光芒', '陶器']],
    [8, '冰涼涼', '夏天吃一口＿＿的冰棒，好舒服。', ['毛茸茸', '灰濛濛', '白茫茫']],
    [8, '冷絲絲', '冬天的早晨，風吹在臉上＿＿的。', ['毛茸茸', '滑溜溜', '白茫茫']],
    [8, '灰濛濛', '快下雨了，天空＿＿的，一點陽光也沒有。', ['毛茸茸', '滑溜溜', '冰涼涼']],
    [8, '白茫茫', '大霧來了，眼前＿＿的一片，看不到遠方的山。', ['毛茸茸', '滑溜溜', '冷絲絲']],
    [8, '毛茸茸', '小貓的身體＿＿的，摸起來好軟。', ['灰濛濛', '白茫茫', '冷絲絲']],
    [8, '滑溜溜', '盤子沾了洗碗精，＿＿的，差一點拿不住。', ['毛茸茸', '白茫茫', '灰濛濛']],
    [8, '一散千里', '蒲公英的種子被風一吹，就＿＿，飛到好遠的地方。', ['冷絲絲', '陣陣', '踮起腳尖']],
    [8, '陣陣', '遠處傳來＿＿雷聲，快要下雨了。', ['辮子', '臉龐', '眼眶']],
    // 第 9～12 課（2026/12）：語詞和句子用各課頁面的選詞填空；清晨、觀察、本事、小看、靜悄悄、熱呼呼、驚覺是評量會考、課文裡也有的語詞，句子自己寫
    [9, '急促', '他跑完操場，呼吸變得很＿＿。', ['豐滿', '招牌', '黃褐色']],
    [9, '求偶', '公孔雀張開漂亮的尾巴，是為了＿＿。', ['碎步', '豐滿', '雷池']],
    [9, '繞圈', '老鷹在天空中一直＿＿，好像在找食物。', ['豐滿', '塑膠', '招牌']],
    [9, '招牌', '牛肉麵是這家店的＿＿菜，很多人專程來吃。', ['雷池', '急促', '碎步']],
    [9, '豐滿', '小鳥的羽毛長得很＿＿，可以開始學飛了。', ['急促', '擾人', '碎步']],
    [9, '擾人', '半夜的狗叫聲很＿＿，害我睡不著。', ['豐滿', '巧克力色', '碎步']],
    [9, '清晨', '＿＿的時候，太陽剛剛升起，空氣好新鮮。', ['傍晚', '半夜', '中午']],
    [9, '觀察', '我每天＿＿綠豆發芽的樣子，再把它畫下來。', ['求偶', '繞圈', '打擾']],
    [10, '鬧哄哄', '下課了，走廊上＿＿的，好熱鬧。', ['羞答答', '招架不住', '兩情相悅']],
    [10, '害羞', '妹妹很＿＿，看到不認識的人就躲到媽媽後面。', ['既然', '隊伍', '鬧哄哄']],
    [10, '招架不住', '對手的球又快又多，我們實在＿＿。', ['兩情相悅', '捨近求遠', '鬧哄哄']],
    [10, '隊伍', '遊行的＿＿很長，從街頭排到街尾。', ['丈夫', '初三', '綵球']],
    [10, '捨近求遠', '文具店就在學校旁邊，你卻跑到別的城市買筆，真是＿＿。', ['兩情相悅', '招架不住', '鬧哄哄']],
    [10, '兩情相悅', '故事裡的王子和公主＿＿，最後結婚了。', ['捨近求遠', '鬧哄哄', '招架不住']],
    [10, '本事', '別看他個子小，他跑步的＿＿可大了，每次都拿第一名。', ['故事', '心事', '好事']],
    [10, '小看', '螞蟻雖然小，卻搬得動比自己重的東西，可別＿＿牠。', ['祝福', '嫁給', '害羞']],
    [11, '齒頰留香', '這碗牛肉麵好好吃，讓人＿＿。', ['面無血色', '苦苦哀求', '陰森森']],
    [11, '陰森森', '半夜的山洞＿＿的，沒有人敢走進去。', ['熱呼呼', '氣呼呼', '齒頰留香']],
    [11, '面無血色', '弟弟看到大蜘蛛，嚇得＿＿。', ['齒頰留香', '黏答答', '熱呼呼']],
    [11, '苦苦哀求', '妹妹＿＿，媽媽才答應讓她再玩十分鐘。', ['面無血色', '齒頰留香', '黑漆漆']],
    [11, '黑漆漆', '停電了，房間裡＿＿的，什麼都看不見。', ['黏答答', '熱呼呼', '氣呼呼']],
    [11, '黏答答', '糖果融化了，弄得我滿手＿＿的。', ['陰森森', '靜悄悄', '氣呼呼']],
    [11, '靜悄悄', '午睡時間，教室裡＿＿的，一點聲音也沒有。', ['氣呼呼', '黏答答', '齒頰留香']],
    [11, '熱呼呼', '冬天的早上，喝一碗＿＿的湯，全身都暖起來了。', ['陰森森', '氣呼呼', '靜悄悄']],
    [12, '打算', '這個週末，我們＿＿去爬山。', ['隱約', '笑納', '耐用']],
    [12, '祈求', '奶奶到廟裡拜拜，＿＿全家平安。', ['離開', '耐用', '打算']],
    [12, '繼續', '雨停了，我們＿＿往山頂走。', ['便宜', '貧苦', '隱約']],
    [12, '便宜', '這枝筆很＿＿，只要十元。', ['貧苦', '隱約', '漸漸']],
    [12, '耐用', '這個書包很＿＿，用了三年都沒壞。', ['貧苦', '漸漸', '隱約']],
    [12, '隱約', '我＿＿聽到遠方有人在唱歌，可是聽不清楚。', ['耐用', '便宜', '貧苦']],
    [12, '漸漸', '太陽出來了，地上的雪＿＿融化了。', ['便宜', '夫妻', '隱約']],
    [12, '驚覺', '寫完考卷，我才＿＿背面還有一大題沒寫。', ['祈求', '笑納', '打算']],
    // 2026/12/08 從別的工具的補題裡留下來的四個（語詞在各課頁面查得到）
    [8, '生氣蓬勃', '春天來了，公園裡的花草樹木都＿＿的。', ['一散千里', '陣陣', '冰涼涼']],
    [9, '尾聲', '音樂會已經接近＿＿，觀眾都捨不得離開。', ['清晨', '急促', '豐滿']],
    [10, '煙消雲散', '聽了老師的解釋，我心裡的疑問全都＿＿了。', ['鬧哄哄', '招架不住', '兩情相悅']],
    [11, '滿頭大汗', '跑完八百公尺，大家都累得＿＿。', ['齒頰留香', '面無血色', '陰森森']],
    [11, '飛砂走石', '颱風天，外面＿＿的，很危險。', ['熱呼呼', '黏答答', '齒頰留香']],
    [11, '放聲大哭', '小妹妹跌倒了，痛得＿＿。', ['齒頰留香', '苦苦哀求', '熱呼呼']],
    [12, '應景', '過年的時候，家家戶戶都貼春聯，很＿＿。', ['打算', '隱約', '耐用']]
  ];
  var CN_P = [
    [7, '禁區', '多音字：禁', '「農夫不小心走進軍事<b>禁</b>區。」這個「禁」怎麼念？', 'ㄐㄧㄣˋ（四聲）', ['ㄐㄧㄣ（一聲）', 'ㄐㄧㄥˋ（四聲）'], '禁區是「不准進去的地方」，是制止、不准的意思，念 ㄐㄧㄣˋ。'],
    [7, '不禁', '多音字：禁', '「大家不<b>禁</b>為他捏一把冷汗。」這個「禁」怎麼念？', 'ㄐㄧㄣ（一聲）', ['ㄐㄧㄣˋ（四聲）', 'ㄐㄧㄥ（一聲）'], '「不禁」是忍不住的意思，念 ㄐㄧㄣ。'],
    [7, '禁止', '多音字：禁', '「圖書館裡<b>禁</b>止大聲說話。」這個「禁」怎麼念？', 'ㄐㄧㄣˋ（四聲）', ['ㄐㄧㄣ（一聲）', 'ㄐㄧㄥˋ（四聲）'], '「禁止」是不准的意思，念 ㄐㄧㄣˋ。'],
    [7, '禁不住', '多音字：禁', '「聽到好消息，他<b>禁</b>不住笑了。」這個「禁」怎麼念？', 'ㄐㄧㄣ（一聲）', ['ㄐㄧㄣˋ（四聲）', 'ㄐㄧㄥ（一聲）'], '「禁不住」是忍不住，念 ㄐㄧㄣ。'],
    [8, '勇敢', '形近字：散、敗、敢', '跌倒了不要哭，要勇＿的站起來。空格是哪一個字？', '敢', ['散', '敗'], '勇<b>敢</b>：不害怕。散是散步、散開；敗是失敗、打敗。'],
    [8, '失敗', '形近字：散、敗、敢', '這次比賽雖然失＿了，但是大家都很努力。空格是哪一個字？', '敗', ['散', '敢'], '失<b>敗</b>：沒有成功。左邊是「貝」。'],
    [8, '散步', '形近字：散、敗、敢', '吃完晚餐，爺爺喜歡到公園＿步。空格是哪一個字？', '散', ['敗', '敢'], '<b>散</b>步：隨意走走。課文的「一散千里」也是這個散。'],
    [8, '分辨', '形近字：辮、辦、辨', '這兩隻小狗長得好像，我分＿不出來。空格是哪一個字？', '辨', ['辮', '辦'], '分<b>辨</b>：看出哪裡不一樣，中間是「一點一撇」。辮子的辮中間是「糹」，辦法的辦中間是「力」。'],
    // 第 8 課補：多音字「散」（課文是 ㄙㄢˋ；ㄙㄢˇ 是第 8 課頁面的延伸讀音，評量會考）、形近字 辯、瓣（評量錯題「花瓣」的同一家字）
    [8, '散-散開', '多音字：散', '「表演結束了，圍觀的人慢慢<b>散</b>開。」這個「散」怎麼念？', 'ㄙㄢˋ（四聲）', ['ㄙㄢˇ（三聲）', 'ㄕㄢˋ（四聲）'], '散開、散步是分開、走開的意思，念 ㄙㄢˋ。'],
    [8, '散-千里', '多音字：散', '課文「一<b>散</b>千里」的「散」怎麼念？', 'ㄙㄢˋ（四聲）', ['ㄙㄢˇ（三聲）', 'ㄕㄢˇ（三聲）'], '課文的「一散千里」念 ㄙㄢˋ，生字格的注音也是這個音。'],
    [8, '散-散文', '多音字：散', '「這本書裡有很多篇<b>散</b>文。」這個「散」怎麼念？', 'ㄙㄢˇ（三聲）', ['ㄙㄢˋ（四聲）', 'ㄕㄢˇ（三聲）'], '散文的「散」念 ㄙㄢˇ。散步、散開的「散」念 ㄙㄢˋ。'],
    [8, '散-鬆散', '多音字：散', '「隊伍排得很鬆<b>散</b>，老師請大家靠近一點。」這個「散」怎麼念？', 'ㄙㄢˇ（三聲）', ['ㄙㄢˋ（四聲）', 'ㄕㄢˋ（四聲）'], '鬆散是不緊密的意思，念 ㄙㄢˇ。散步、散開的「散」念 ㄙㄢˋ。'],
    [8, '辯論', '形近字：辮、辦、辨、辯、瓣', '哥哥參加＿論比賽，說話又清楚又有道理。空格是哪一個字？', '辯', ['辨', '辦', '辮'], '<b>辯</b>論：中間是「言」，和說話有關。分辨的辨中間是「一點一撇」，辦法的辦中間是「力」，辮子的辮中間是「糹」。'],
    [8, '花瓣', '形近字：辮、辦、辨、辯、瓣', '這朵玫瑰有好多片花＿，摸起來軟軟的。空格是哪一個字？', '瓣', ['辮', '辨', '辦'], '花<b>瓣</b>：中間是「瓜」。辮子的辮中間是「糹」，是用頭髮編成的。'],
    [8, '辮子', '形近字：辮、辦、辨、辯、瓣', '妹妹把頭髮綁成兩條＿子。空格是哪一個字？', '辮', ['瓣', '辯', '辦'], '<b>辮</b>子：中間是「糹」，和線、頭髮有關。花瓣的瓣中間是「瓜」。'],
    [8, '辦法', '形近字：辮、辦、辨、辯、瓣', '遇到困難的時候，大家一起想＿法。空格是哪一個字？', '辦', ['辨', '辯', '辮'], '<b>辦</b>法：中間是「力」，和做事有關。辯論的辯中間是「言」，和說話有關。'],
    // 第 9～12 課：多音字（讀音以各課頁面和生字表為準）、形近字、同音字。句子自己寫；換成另一個字都不成詞
    [9, '衝-衝出', '多音字：衝', '「下課鐘一響，同學們就<b>衝</b>出教室。」這個「衝」怎麼念？', 'ㄔㄨㄥ（一聲）', ['ㄔㄨㄥˋ（四聲）', 'ㄘㄨㄥ（一聲）'], '很快的直直過去，念 ㄔㄨㄥ。課文的「衝下來」，還有衝刺、衝浪，都念這個音。'],
    [9, '衝-很衝', '多音字：衝', '「芥末的味道很<b>衝</b>。」這個「衝」怎麼念？', 'ㄔㄨㄥˋ（四聲）', ['ㄔㄨㄥ（一聲）', 'ㄘㄨㄥˋ（四聲）'], '味道又濃又嗆，念 ㄔㄨㄥˋ。「衝下來、衝刺」的「衝」念 ㄔㄨㄥ。'],
    [9, '褐色', '形近字：褐、渴、竭', '松鼠有一身＿色的毛。空格是哪一個字？', '褐', ['渴', '竭'], '<b>褐</b>色：「褐」是衣部（衤）。口渴的「渴」是水部（氵），和水有關。'],
    [9, '口渴', '形近字：褐、渴、竭', '跑完步好口＿，我想喝水。空格是哪一個字？', '渴', ['褐', '竭'], '口<b>渴</b>：「渴」是水部（氵），想喝水。褐色的「褐」是衣部（衤）。'],
    [9, '繞路', '形近字：繞、澆、饒', '前面的路不通，我們只好＿路走。空格是哪一個字？', '繞', ['澆', '饒'], '<b>繞</b>路、繞圈：「繞」是糸部（糹）。澆水的「澆」是水部（氵）。'],
    [9, '豐收', '同音字：豐、風、封', '今年的稻子大＿收，農夫笑得好開心。空格是哪一個字？', '豐', ['風', '封'], '<b>豐</b>收、豐富、豐滿：又多又好。「風」是吹的風，「封」是信封的封。'],
    [10, '倔強', '多音字：強', '「弟弟的脾氣很倔<b>強</b>，不肯認錯。」這個「強」怎麼念？', 'ㄐㄧㄤˋ（四聲）', ['ㄑㄧㄤˊ（二聲）', 'ㄑㄧㄤˇ（三聲）'], '倔強：脾氣硬，不肯聽別人的話，念 ㄐㄧㄤˋ（課本第 105 頁）。'],
    [10, '強迫', '多音字：強', '「媽媽不會<b>強</b>迫我吃不喜歡的菜。」這個「強」怎麼念？', 'ㄑㄧㄤˇ（三聲）', ['ㄑㄧㄤˊ（二聲）', 'ㄐㄧㄤˋ（四聲）'], '強迫：硬要別人照著做，念 ㄑㄧㄤˇ（課本第 105 頁）。'],
    [10, '最強', '多音字：強', '「我們得找個最<b>強</b>的女婿才行。」這個「強」怎麼念？', 'ㄑㄧㄤˊ（二聲）', ['ㄑㄧㄤˇ（三聲）', 'ㄐㄧㄤˋ（四聲）'], '最強、強大、堅強是力量大的意思，念 ㄑㄧㄤˊ。生字格的注音也是這個音。'],
    [10, '晴朗', '形近字：郎、朗、狼', '今天的天氣很晴＿，適合去郊遊。空格是哪一個字？', '朗', ['郎', '狼'], '晴<b>朗</b>、開朗：「朗」的右邊是「月」。新郎、鼠郎的「郎」右邊是「阝」。'],
    [10, '烘乾', '形近字：哄、烘、供', '下雨天，衣服要用機器＿乾。空格是哪一個字？', '烘', ['哄', '供'], '<b>烘</b>乾：「烘」是火部，和火、熱有關。鬧哄哄的「哄」是口部，和聲音有關。'],
    [10, '排隊', '同音字：隊、對、兌', '買票的人很多，大家都乖乖排＿。空格是哪一個字？', '隊', ['對', '兌'], '排<b>隊</b>、隊伍：「隊」是阜部（阝）。「對」是對錯、一對的對。'],
    [11, '蠻橫', '多音字：橫', '「那個人插隊還罵人，真是蠻<b>橫</b>。」這個「橫」怎麼念？', 'ㄏㄥˋ（四聲）', ['ㄏㄥˊ（二聲）', 'ㄏㄥ（一聲）'], '蠻橫：很兇，不講道理，念 ㄏㄥˋ。課文藍蟹說的「比我們還橫」也念這個音。'],
    [11, '橫線', '多音字：橫', '「請在答案下面畫一條<b>橫</b>線。」這個「橫」怎麼念？', 'ㄏㄥˊ（二聲）', ['ㄏㄥˋ（四聲）', 'ㄏㄥ（一聲）'], '橫線、橫寫的「橫」是左右方向的意思，念 ㄏㄥˊ。「蠻橫」的「橫」念 ㄏㄥˋ。'],
    [11, '栗子', '形近字：栗、票、粟', '秋天的糖炒＿子又香又甜。空格是哪一個字？', '栗', ['票', '粟'], '<b>栗</b>子：「栗」的下面是「木」。票的下面是「示」，粟的下面是「米」。'],
    [11, '垃圾桶', '形近字：痛、桶、勇', '請把垃圾丟進垃圾＿。空格是哪一個字？', '桶', ['痛', '勇'], '垃圾<b>桶</b>、水桶：「桶」是木部。肚子痛的「痛」是疒部，和生病、不舒服有關。'],
    [11, '拼圖', '形近字：拚、拼、併', '我和弟弟一起玩＿圖，花了一個下午才完成。空格是哪一個字？', '拼', ['拚', '併'], '<b>拼</b>圖、拼音的「拼」念 ㄆㄧㄣ，右邊是「并」。課文「拚命」的「拚」念 ㄆㄢˋ，右邊是「弁」。'],
    [11, '水缸', '同音字：缸、鋼、剛', '以前沒有水龍頭，家裡用水＿裝水。空格是哪一個字？', '缸', ['鋼', '剛'], '水<b>缸</b>、魚缸：「缸」是缶部，是裝東西的容器。「鋼」是鋼鐵、鋼琴的鋼，「剛」是剛才的剛。'],
    [12, '傍晚', '多音字：傍', '「<b>傍</b>晚的時候，太陽慢慢下山了。」這個「傍」怎麼念？', 'ㄅㄤ（一聲）', ['ㄅㄤˋ（四聲）', 'ㄆㄤˊ（二聲）'], '課本的「傍晚」念 ㄅㄤ（一聲），生字格和生字表都是這個音。'],
    [12, '依山傍水', '多音字：傍', '「這個小村子依山<b>傍</b>水，風景很美。」這個「傍」怎麼念？', 'ㄅㄤˋ（四聲）', ['ㄅㄤ（一聲）', 'ㄆㄤˊ（二聲）'], '「依山傍水」的「傍」是靠近的意思，念 ㄅㄤˋ。「傍晚」的「傍」念 ㄅㄤ。'],
    [12, '繼續', '形近字：續、讀、績', '休息一下，再繼＿寫功課。空格是哪一個字？', '續', ['讀', '績'], '繼<b>續</b>、連續：「續」是糸部（糹）。讀書的「讀」是言部；成績的「績」右邊是「責」。'],
    [12, '拖把', '形近字：託、托、拖', '地板髒了，我拿＿把把地擦乾淨。空格是哪一個字？', '拖', ['託', '托'], '<b>拖</b>把、拖鞋：「拖」是手部（扌）。課文「託老爺爺的福」的「託」是言部，是靠別人幫忙的意思。'],
    [12, '貪吃', '形近字：貧、貪、貨', '弟弟很＿吃，一次拿了五塊餅乾。空格是哪一個字？', '貪', ['貧', '貨'], '<b>貪</b>吃、貪心：「貪」的上面是「今」。貧苦的「貧」上面是「分」。'],
    [12, '耐心', '同音字：耐、奈、乃', '爸爸很有＿心的教我騎腳踏車。空格是哪一個字？', '耐', ['奈', '乃'], '<b>耐</b>心、耐用、忍耐，都是這個「耐」。「奈」是無奈的奈。']
  ];
  var CN_W = [
    [7, '目不轉睛', '眼睛一直盯著看，動也不動'], [7, '流連忘返', '太喜歡了，捨不得離開'], [7, '不禁', '忍不住'], [7, '傳統', '從以前一代一代傳下來的'], [7, '紀念品', '留下來讓人記得一個地方或一件事的東西'],
    [8, '臉龐', '面孔，也就是整張臉'], [8, '踮', '抬起腳跟，只用腳尖站著'], [8, '眼眶', '眼睛四周的邊緣'], [8, '一散千里', '一下子就鋪開來，到很遠很遠的地方'], [8, '陣陣', '一次接著一次，連續不斷'],
    // 第 9～12 課：語詞和解釋用各課頁面的語詞小卡
    [9, '急促', '又快又短，一聲接著一聲'], [9, '求偶', '動物想辦法吸引另一半'], [9, '擾人', '吵到別人，讓人不能好好休息'], [9, '豐滿', '長得又多又飽滿'], [9, '不告而別', '沒有說一聲就離開了'],
    [10, '鬧哄哄', '很多人一起發出聲音，非常吵鬧'], [10, '招架不住', '擋不住，應付不了'], [10, '捨近求遠', '放著近的不要，偏偏跑去找遠的'], [10, '兩情相悅', '兩個人互相喜歡'], [10, '泡湯', '事情沒辦成，落空了'],
    [11, '齒頰留香', '東西很好吃，吃完嘴裡還留著香味'], [11, '面無血色', '臉色發白，常用來形容嚇壞了'], [11, '苦苦哀求', '很可憐的一直求別人'], [11, '拚命', '用盡全部的力氣去做'], [11, '虎口逃生', '從很危險的地方逃出來'],
    [12, '祈求', '很誠心的請求，希望願望成真'], [12, '隱約', '不太清楚，好像有又好像沒有'], [12, '笑納', '送禮物時說的客氣話，請對方收下'], [12, '無人聞問', '沒有人來問，也沒有人理會'], [12, '耐用', '可以用很久，不容易壞']
  ];
  var CN_R = [
    [7, 'where', '〈到此「藝」遊〉：戶外教育日，老師帶大家去哪裡？', '宜蘭傳藝園區', ['西螺大橋', '臺北一〇一'], '這一課寫的是到宜蘭傳藝園區的戶外教育。'],
    [7, 'glass', '〈到此「藝」遊〉：在燈光下閃著七彩光芒的是什麼？', '琉璃', ['紅燈籠', '大旗'], '魯班街的傳習所裡，清透的琉璃閃著七彩光芒。'],
    [7, 'flag', '〈到此「藝」遊〉：看表演時，作者最難忘的是什麼？', '演員揮舞赤紅色大旗', ['演員翻跟斗', '演員走鋼索'], '翻跟斗、走鋼索都很精采，但作者最難忘的是揮舞赤紅色大旗。'],
    [7, 'joy', '〈到此「藝」遊〉：在文昌街，作者最後決定帶什麼回家？', '滿心喜悅', ['金魚造型香包', '五顏六色的捏麵人'], '同學買了香包、捏麵人，作者決定帶回家的是滿心喜悅。'],
    [7, 'order', '〈到此「藝」遊〉是照什麼順序寫的？', '跟著地點移動（空間順序）', ['春、夏、秋、冬（時間順序）', '起因、經過、結果（因果順序）'], '園區 → 魯班街 → 劇場 → 月河 → 文昌街，一站一站寫，是空間順序。'],
    [8, 'summer', '〈四季的頭髮〉：夏天的頭髮是什麼？', '西北雨', ['滿山的芒草', '山頂上的白雪'], '南風吹來，找到夏天的頭髮是又急又長的西北雨。'],
    [8, 'autumn', '〈四季的頭髮〉：秋天的頭髮是什麼？', '滿山的芒草', ['冒出來的小青草', '西北雨'], '西風吹來，找到秋天的頭髮是滿山的芒草。'],
    [8, 'ski', '〈四季的頭髮〉：白雪最愛誰來幫它梳出長辮子？', '滑雪板', ['西北雨', '小青草'], '滑雪板滑過雪地留下的痕跡，就像一條一條長辮子。'],
    [8, 'short', '〈四季的頭髮〉：小青草說，什麼樣的頭髮最好看？', '短短的頭髮', ['長長的頭髮', '捲捲的頭髮'], '春天的頭髮是剛冒出來的小青草，它說短頭髮最好看。'],
    [8, 'earth', '〈四季的頭髮〉：詩裡，誰被嚇得溼了眼眶？', '大地', ['天空', '南風'], '西北雨一披下來，大地就溼了。詩把大地當成人來寫，會害怕，也有眼眶。'],
    // 第 9～12 課：事實都出自各課頁面的導讀和閱讀理解
    [9, 'court', '〈阿白觀察記〉：公鳥為什麼賣力的又唱又跳？', '想吸引母鳥', ['想嚇走作者', '想找東西吃'], '作者查了動物百科才知道：白頭翁的求偶季節是三月到五月，公鳥表演是想吸引母鳥。'],
    [9, 'egg', '〈阿白觀察記〉：作者用望遠鏡看到鳥巢裡有什麼？', '三顆有斑點的蛋', ['三隻剛出生的幼鳥', '一堆巧克力'], '巢裡有三顆蛋，蛋上有巧克力色的斑點。'],
    [9, 'fierce', '〈阿白觀察記〉：阿白什麼時候開始變得很凶？', '有了幼鳥以後', ['剛來陽臺的時候', '跳舞求偶的時候'], '有了幼鳥，阿白要保護牠們。作者才走近一點，牠就飛起來繞圈、大聲叫。'],
    [9, 'miss', '〈阿白觀察記〉：阿白離開以後，作者的心情是什麼？', '想念牠們，也想念觀察的樂趣', ['很高興，終於可以睡到中午', '很生氣，因為阿白沒有說再見'], '少了擾人的「鬧鐘」，作者卻很想念牠們，也想念觀察的樂趣。'],
    [9, 'order', '〈阿白觀察記〉是照什麼順序安排段落的？', '起因、經過、結果（因果式）', ['夏、秋、冬、春（時間式）', '跟著地點移動（空間式）'], '課本第 90 頁：因果式照起因、經過、結果安排段落，例子就是〈阿白觀察記〉。'],
    [10, 'fail', '〈老鼠嫁女兒〉：第一幕的綵球招親為什麼泡湯了？', '黑貓跳出來，老鼠們全逃光了', ['突然下大雨，大家都回家了', '鼠妞把綵球弄丟了'], '黑貓忽然跳出來，老鼠們嚇得全逃走，招親就泡湯了。'],
    [10, 'strong', '〈老鼠嫁女兒〉：第二幕，鼠爸和鼠媽想找什麼樣的女婿？', '世上最強的', ['世上最有錢的', '世上最高的'], '鼠爸說：「我們得找個最強的女婿才行。」'],
    [10, 'wall', '〈老鼠嫁女兒〉：大風說，他碰到什麼就過不去？', '牆', ['烏雲', '太陽'], '烏雲一來，太陽就得躲起來；烏雲被風推走；風碰到牆就過不去。'],
    [10, 'bite', '〈老鼠嫁女兒〉：是誰咬了牆壁的腳，又從牆洞爬出來？', '鼠郎', ['黑貓', '鼠妞'], '牆壁還沒回答，腳就被咬了一口，原來是鼠郎從牆洞爬出來。'],
    [10, 'near', '〈老鼠嫁女兒〉：鼠爸說自己「捨近求遠」。他發現了什麼？', '老鼠自己就很有本事', ['太陽才是世上最強的', '牆壁願意當他的女婿'], '連牆都擋不住老鼠。鼠爸這才發現自己捨近求遠，小看了老鼠的本事。'],
    [11, 'name', '〈豆粥婆婆〉：大家為什麼叫她「豆粥婆婆」？', '她煮的豆粥非常好吃', ['她每天只吃豆粥', '她住在豆粥店旁邊'], '婆婆很會煮豆粥，她的粥讓人齒頰留香，所以人人都叫她「豆粥婆婆」。'],
    [11, 'wait', '〈豆粥婆婆〉：婆婆請老虎等到什麼時候再吃她？', '冬至，她喝過豆粥以後', ['過年，她吃過年糕以後', '隔天早上'], '婆婆苦苦哀求：等冬至到了，讓她先喝一碗豆粥。老虎也想嘗嘗豆粥，就答應了。'],
    [11, 'crab', '〈豆粥婆婆〉：是誰夾住了老虎的鼻子？', '藍蟹', ['栗子', '草蓆'], '老虎把頭伸進水缸，鼻子被水缸裡的藍蟹夾得好痛。'],
    [11, 'jar', '〈豆粥婆婆〉：老虎最後是怎麼離開的？', '掉進泡菜缸，被滾到很遠的地方', ['被婆婆用掃把趕走', '喝完豆粥自己走了'], '木背架絆了老虎一腳，牠栽進泡菜缸。缸子滾啊滾，把老虎帶到好遠的地方。'],
    [11, 'moral', '課本說，〈豆粥婆婆〉這個故事給我們什麼啟發？', '團結合作力量大', ['天生我才必有用', '心存善念有好報'], '課本第 122 頁：豆粥婆婆的圖旁邊寫「團結合作力量大」。大家一個接一個出手，才趕走了老虎。'],
    [12, 'why', '〈戴斗笠的地藏〉：老爺爺為什麼背著斗笠出門？', '把斗笠賣掉，才買得起年糕', ['要把斗笠送給地藏', '要到山下過新年'], '老婆婆想吃年糕，可是家裡沒有錢。老爺爺要先把斗笠賣掉，才買得起年糕。'],
    [12, 'sell', '〈戴斗笠的地藏〉：老爺爺沿街叫賣到傍晚，結果怎麼樣？', '一頂斗笠也沒賣出去', ['斗笠全部賣光了', '用斗笠換到了年糕'], '他一路叫賣，卻無人聞問；想拿斗笠換年糕，也沒有換成。'],
    [12, 'scarf', '〈戴斗笠的地藏〉：斗笠少了一頂，老爺爺怎麼辦？', '把自己的頭巾解下來，給小地藏戴上', ['回家再做一頂斗笠', '讓小地藏繼續淋雪'], '六座地藏少了一頂斗笠，老爺爺就把自己的頭巾解下來，包在小地藏的頭上。'],
    [12, 'wife', '〈戴斗笠的地藏〉：老婆婆聽了這件事，有什麼反應？', '沒有怪他，還認為他做了好事', ['很生氣，怪他沒買年糕', '很難過，哭了一整晚'], '老婆婆不但沒有怪老爺爺，反而認為他做了好事。'],
    [12, 'turn', '〈戴斗笠的地藏〉：哪一件事讓故事大轉彎，改變了結局？', '老爺爺幫地藏戴上斗笠和頭巾', ['年糕店飄出香味', '屋外飄著大雪'], '課本第 123 頁：轉折是老爺爺為頭上積滿白雪的地藏戴上斗笠或頭巾，後來老夫妻才收到禮物和年糕。'],
    [9, 'bushou', '〈阿白觀察記〉：下面哪一個字的部首是<b>錯的</b>？', '者：日部', ['白：白部', '觀：見部'], '「者」的部首是老部（⺹），不是日部。生字表和字典都查得到。'],
    [11, 'god', '〈豆粥婆婆〉：故事裡的「山神爺」指的是誰？', '老虎', ['藍蟹', '栗子'], '豆粥婆婆想請山神爺幫忙，結果來的是老虎。老虎自稱是山神爺，其實是騙人的。'],
    [12, 'skill', '〈戴斗笠的地藏〉：下面哪一個說法<b>不正確</b>？', '老夫妻擁有製作石像的好手藝', ['老爺爺很會做斗笠', '老夫妻生活很貧苦'], '題目問的是「<b>不正確</b>」。老爺爺會做斗笠，不是會做石像。石像是路旁原本就有的地藏菩薩像。']
  ];
  /* ===== 國語：評量常考、原本題庫沒有的題型（2026/12，第 7～12 課） =====
     看的是講義式評量的「題型」，題目、句子都是自己寫的；語詞、句型、課文事實都用各課頁面已經對過課本的那一套。
     I＝延伸成語 [課, 成語, 意思, 用對的句子, [用錯的句子, 用錯的句子]]（卡片 id：cni課:成語）
        成語和意思用各課頁面的「生字延伸成語」（課本沒有，卡片名稱標「延伸成語」）。同一課要有 3 個。
        有寫句子的出「哪一句用對了」；沒寫句子的出「是什麼意思」，錯的選項用同一課另外兩個成語的意思。第 12 課頁面沒有延伸成語，不出。
     S＝意思相近的語詞 [課, 語詞, 意思相近的語詞, [其他選項], 說明]（cns課:語詞）
     J＝句型和仿寫 [課, id, 題型名稱, 題目（＿＿是空格）, 答案, [其他選項], 說明]（cnj課:id）
        句型用各課頁面有的：7 又……又……、用感官寫、加上感受；8 疊字詞、一條一條；9 不得不、……後，很快就……；
        10 既然……就……；11 先……接著……最後……；12 不但沒有……反而……。錯的選項是漏字、關聯詞用錯或順序不合理。
     N＝題目問「不是、不能、沒有、不正確」 [課, id, 題型名稱, 題目（否定的字用 <b> 標粗）, 答案, [其他選項], 說明]（cnn課:id）
     B＝部首和筆畫的錯選項 字: [容易弄錯的部首, 容易弄錯的部首, 部首在這個字裡的寫法（和部首一樣就不寫）]（cnb:課次，出題函式 GEN.bushou）
        「初」沒有列：題庫生字表寫衣部，教育部字典是刀部，等對過課本第 104 頁再加，現在只問筆畫。 */
  var CN_I = [
    [7, '晴空萬里', '天氣很晴朗，天空一朵雲也沒有'],
    [7, '一目十行', '看書看得很快'],
    [7, '念念不忘', '心裡一直想著，忘不了', '那次去海邊玩的事，我到現在還念念不忘。', ['我常常念念不忘，連鉛筆盒都忘了帶。', '這件事不重要，所以我念念不忘。']],
    [8, '熱淚盈眶', '太感動了，眼眶裡都是眼淚'],
    [8, '千里迢迢', '形容路途非常遠'],
    [8, '乘風破浪', '船順著風、衝過浪往前走，比喻不怕困難', '遇到困難不要怕，我們要乘風破浪，勇敢向前。', ['弟弟一遇到難題，就乘風破浪的放棄了。', '颱風來了，大家乘風破浪的躲在家裡。']],
    [9, '橫衝直撞', '不看路，到處亂衝亂撞'],
    [9, '支離破碎', '破成一塊一塊，不完整了'],
    [9, '熟能生巧', '練習的次數多了，就會做得又快又好', '姐姐每天練習跳繩，熟能生巧，現在一次可以跳一百下。', ['弟弟從來不練琴，所以熟能生巧。', '他第一次溜冰就跌倒，真是熟能生巧。']],
    [10, '萬眾一心', '很多很多人一條心'],
    [10, '丟三落四', '常常忘東忘西'],
    [10, '哄堂大笑', '全場的人一起大笑', '小丑滑了一跤，逗得全場觀眾哄堂大笑。', ['我一個人在房間裡哄堂大笑。', '聽到這個壞消息，大家難過得哄堂大笑。']],
    [11, '一針見血', '說話很直接，一下子就說到重點'],
    [11, '臥薪嘗膽', '比喻吃苦努力，不忘記目標'],
    [11, '痛哭流涕', '哭得很傷心，眼淚和鼻涕一起流', '心愛的小狗走失了，妹妹痛哭流涕。', ['這個笑話太好笑了，全班痛哭流涕的鼓掌。', '今天天氣很好，大家痛哭流涕的去郊遊。']]
  ];
  var CN_S = [
    [7, '喜悅', '快樂', ['難過', '害怕'], '喜悅就是快樂、高興。課文裡，作者決定帶「滿心喜悅」回家。'],
    [7, '光芒', '亮光', ['聲音', '影子'], '光芒是向四面射出來的光，和「亮光」意思相近。'],
    [7, '返回', '回去', ['出發', '經過'], '「返」是回來、回去的意思。「流連忘返」就是捨不得回去。'],
    [8, '遮住', '擋住', ['打開', '放下'], '遮住、擋住都是讓人看不到後面的東西。課文寫西北雨「一披下來，就遮住天空」。'],
    [8, '嚇一跳', '吃了一驚', ['笑一笑', '跳一下'], '嚇一跳、吃了一驚，都是突然覺得很害怕、很意外。'],
    [8, '冰涼涼', '冷冰冰', ['暖烘烘', '熱騰騰'], '冰涼涼、冷冰冰都是摸起來很冰、很冷。暖烘烘、熱騰騰是熱的。'],
    [9, '清晨', '早晨', ['傍晚', '半夜'], '清晨就是天剛亮的早晨。課文裡，阿白每天清晨五點半來唱歌。'],
    [9, '想念', '思念', ['討厭', '忘記'], '想念、思念都是心裡一直想著。阿白離開以後，作者很想念牠們。'],
    [9, '賣力', '努力', ['偷懶', '隨便'], '賣力就是很努力、很用心的做。公鳥賣力表演，是想吸引母鳥。'],
    [10, '丈夫', '先生', ['女兒', '爸爸'], '丈夫是太太的另一半，也可以說「先生」。'],
    [10, '害羞', '不好意思', ['不客氣', '不小心'], '害羞是覺得不好意思，怕被別人看。'],
    [10, '本事', '本領', ['故事', '心事'], '本事、本領都是指拿手的能力。鼠爸發現自己小看了老鼠的本事。'],
    [11, '哀求', '懇求', ['命令', '拒絕'], '哀求、懇求都是很誠心、很可憐的求別人。課文寫婆婆對老虎「苦苦哀求」。'],
    [11, '靜悄悄', '安安靜靜', ['鬧哄哄', '亂糟糟'], '靜悄悄就是非常安靜，一點聲音也沒有。'],
    [11, '放心', '安心', ['擔心', '傷心'], '放心、安心都是不再擔心。泡菜缸和白年糕要婆婆放心，說他們有辦法。'],
    [12, '貧苦', '貧窮', ['富有', '快樂'], '貧苦、貧窮都是很窮，日子過得很辛苦。'],
    [12, '打算', '計畫', ['計算', '算術'], '打算是心裡先想好要怎麼做，和「計畫」意思相近。計算、算術是算數字。'],
    [12, '漸漸', '慢慢', ['忽然', '馬上'], '漸漸、慢慢都是一點一點的改變。忽然、馬上是一下子。']
  ];
  var CN_J = [
    [7, 'youyou', '句型：又……又……', '用「又……又……」寫句子，哪一句寫對了？', '弟弟拿到禮物，高興得又叫又跳。', ['弟弟拿到禮物，高興得又叫跳。', '弟弟拿到禮物，高興得叫又跳又。'], '「又」要寫兩次，後面各接一個動作：又叫又跳。課文寫演員「又唱又跳」。寫完再念一遍，檢查有沒有漏字。'],
    [7, 'feel', '寫遊記：加上感受', '寫遊記時，除了寫看到的，還要加上想法或感受。下面哪一句有寫出<b>感受</b>？', '夕陽把海面染成金黃色，美得讓我捨不得離開。', ['夕陽把海面染成金黃色。', '海邊有沙灘，也有海浪。'], '課本第 89 頁：用感官收集材料，再加入想法或感受。「美得讓我捨不得離開」就是感受。'],
    [7, 'sense', '寫遊記：用感官寫', '「我迎著清涼的風。」這一句是用哪一種感官寫的？', '觸覺（用皮膚感覺）', ['視覺（用眼睛看）', '聽覺（用耳朵聽）'], '皮膚感覺到風涼涼的，是觸覺（課本第 89 頁）。'],
    [8, 'abb', '疊字詞', '「冰涼涼」「冷絲絲」是後面兩個字一樣的疊字詞。下面哪一個也是這種寫法？', '毛茸茸', ['高高興興', '一條一條'], '毛茸茸：後面兩個字一樣。課本第 79 頁：善用疊字詞，可以讓詩讀起來更有節奏感。'],
    [8, 'yitiao', '照樣寫短語', '照樣寫短語：「一條一條｜長辮子」。下面哪一個也是這樣的寫法？', '一朵一朵白雲', ['一朵白雲', '白雲一朵'], '前面把「一條」說兩次（一條一條），後面接東西的名稱（長辮子）：一朵一朵｜白雲。'],
    [8, 'shi', '照樣寫句子', '課文把西北雨說成「夏天的頭髮」。下面哪一句也是把一樣東西<b>說成另一樣東西</b>？', '大樹的頭髮是滿樹的綠葉。', ['大樹的葉子是綠色的。', '大樹長得又高又壯。'], '「大樹的頭髮是滿樹的綠葉」把綠葉說成大樹的頭髮。另外兩句只是在說大樹的樣子。'],
    [9, 'bdb-make', '句型：不得不', '用「不得不」造句，哪一句寫對了？', '雨越下越大，我們不得不躲進騎樓。', ['雨越下越大，我們不得躲進騎樓。', '看到禮物，弟弟不得不很高興。'], '「不得不」是必須、只好這樣做（課本第 87 頁），三個字都要寫。「不得躲進騎樓」漏了一個「不」，意思就變成不可以了。'],
    [9, 'bdb-fill', '句型：不得不', '選一個最合理的：<br>腳踏車的輪胎破了，我不得不＿＿。', '牽著車走回家', ['騎得更快', '載弟弟去兜風'], '「不得不」是必須、只好這樣做。輪胎破了不能騎，只好牽著車走回家。'],
    [9, 'hou', '句型：……後，很快就……', '選一個最適合的語詞：<br>幼鳥的羽毛長得豐滿＿＿，很快就飛走了。', '以後', ['以前', '雖然'], '先說一件事做完了（……以後），再說接下來很快發生的事（很快就……）。'],
    [10, 'jiran-make', '句型：既然……就……', '用「既然……就……」造句，哪一句寫對了？', '既然你已經道歉了，我就原諒你吧。', ['然你已經道歉了，我就原諒你吧。', '既然你已經道歉了，我卻原諒你吧。'], '「既然」的後面是原因，「就」的後面是結果（課本第 105 頁）。兩個詞都要寫對，一個字都不能漏。'],
    [10, 'jiran-fill', '關聯詞填空','選一個最適合的語詞：<br>＿＿你已經寫完功課，就可以去玩了。', '既然', ['雖然', '不但'], '後面有「就」，前面用「既然」：既然……就……。「雖然」後面要接「可是、但是」；「不但」後面要接「還、而且」。'],
    [10, 'jiran-end', '句型：既然……就……', '選一個最合理的：<br>既然大家都到齊了，＿＿。', '就開始上課吧', ['可是還沒下課', '因為老師來了'], '「既然」的後面是原因，「就」的後面是結果：大家都到齊了（原因），就開始上課（結果）。'],
    [11, 'seq-all', '句型：先……接著……最後……', '用「先……接著……最後……」寫句子，哪一句三個詞都寫出來了？', '我先洗米，接著加水，最後按下開關。', ['我先洗米，加水，最後按下開關。', '我洗米，接著加水，按下開關。'], '「先」「接著」「最後」三個詞都要寫，才看得出做事的順序（課本第 113 頁）。寫完再念一遍，檢查有沒有漏掉。'],
    [11, 'seq-fill', '關聯詞填空','選一個最適合的語詞：<br>做勞作時，我先畫圖。接著，塗上顏色。＿＿，用剪刀剪下來。', '最後', ['首先', '先'], '順序是「先……接著……最後……」。用剪刀剪下來是最後一個步驟。'],
    [11, 'seq-order', '句型：先……接著……最後……', '哪一句的順序最合理？', '我先穿襪子，接著穿鞋子，最後走出門。', ['我先走出門，接著穿鞋子，最後穿襪子。', '我先穿鞋子，接著穿襪子，最後走出門。'], '照事情發生的先後寫：先穿襪子，接著穿鞋子，最後走出門。'],
    [12, 'fan-make', '句型：不但沒有……反而……', '用「不但沒有……反而……」造句，哪一句寫對了？', '下雨了，他不但沒有跑回家，反而在雨中跳舞。', ['下雨了，他但沒有跑回家，反而在雨中跳舞。', '下雨了，他不但沒有跑回家，所以在雨中跳舞。'], '「不但沒有」和「反而」都要寫，一個字都不能漏。「反而」的後面，是和大家想的相反的事（課本第 121 頁）。'],
    [12, 'fan-fill', '關聯詞填空','選一個最適合的語詞：<br>弟弟打破杯子，媽媽不但沒有罵他，＿＿先問他有沒有受傷。', '反而', ['就', '因為'], '前面有「不但沒有」，後面用「反而」，接和大家想的相反的事。'],
    [12, 'fan-mean', '句型：不但沒有……反而……', '「老婆婆聽了這件事，不但沒有怪老爺爺，反而認為他做了好事。」<br>這句話裡，老婆婆怪老爺爺嗎？', '沒有怪他，還覺得他做得好', ['怪他沒有買年糕', '先怪他，後來才原諒他'], '「不但沒有怪」就是沒有怪；「反而」的後面是和大家想的相反的事：認為他做了好事。']
  ];
  var CN_N = [
    [7, 'not-luban', '題目問「不是」', '〈到此「藝」遊〉：下面哪一個<b>不是</b>作者在魯班街看到的？', '五顏六色的捏麵人', ['陶器、玉石和藍染', '閃著七彩光芒的琉璃'], '題目問的是「<b>不是</b>」。陶器、玉石、藍染和琉璃都在魯班街；捏麵人是同學在文昌街買的。看到「不」，先圈起來再選。'],
    [8, 'not-hair', '題目問「不是」', '〈四季的頭髮〉：下面哪一個<b>不是</b>詩裡寫的「頭髮」？', '滑雪板', ['西北雨', '滿山的芒草'], '題目問的是「<b>不是</b>」。夏天的頭髮是西北雨，秋天是芒草，冬天是白雪，春天是小青草。滑雪板是幫白雪梳辮子的。'],
    [8, 'not-san', '題目問「不能」', '下面哪一個字<b>不能</b>和「散」合成語詞？', '眶', ['步', '開'], '題目問的是「<b>不能</b>」。散步、散開都是語詞；「眶」要和「眼」合成「眼眶」。看到「不」，先圈起來再選。'],
    [9, 'not-true', '題目問「不正確」', '關於〈阿白觀察記〉，下面哪一個說法<b>不正確</b>？', '鳥巢裡有五顆蛋', ['阿白的頭上像戴了一頂白色毛帽', '有了幼鳥以後，阿白變得很凶'], '題目問的是「<b>不正確</b>」。作者用望遠鏡看到巢裡有三顆蛋，不是五顆。另外兩句和課文一樣，不能選。'],
    [9, 'not-move', '題目問「不是」', '下面哪一句<b>不是</b>動態描寫？', '桌上放著一顆紅色的蘋果。', ['小狗搖著尾巴，朝我跑過來。', '風一吹，樹葉一片一片飄下來。'], '題目問的是「<b>不是</b>」。蘋果放著不動，是靜態描寫；小狗在跑、樹葉在飄，都是動態描寫（課本第 87 頁）。'],
    [10, 'not-ask', '題目問「沒有」', '〈老鼠嫁女兒〉：鼠爸和鼠媽找最強的女婿時，<b>沒有</b>去問誰？', '黑貓', ['太陽', '烏雲'], '題目問的是「<b>沒有</b>」。他們照順序問了太陽、烏雲、大風和牆壁。黑貓是第一幕跳出來嚇跑大家的。'],
    [10, 'not-act1', '題目問「不是」', '〈老鼠嫁女兒〉：下面哪一件事<b>不是</b>第一幕發生的？', '鼠郎從牆洞爬出來', ['鼠爸辦綵球招親', '黑貓跳出來，老鼠們嚇得逃走'], '題目問的是「<b>不是</b>」。綵球招親和黑貓出現都在第一幕；鼠郎從牆洞爬出來是第二幕的事。'],
    [11, 'not-help', '題目問「沒有」', '〈豆粥婆婆〉：下面哪一個<b>沒有</b>出手對付老虎？', '紅豆', ['栗子', '草蓆'], '題目問的是「<b>沒有</b>」。栗子敲了老虎的頭，草蓆把老虎捲起來。紅豆是婆婆種在田裡的，沒有出手。'],
    [12, 'not-true', '題目問「不正確」', '關於〈戴斗笠的地藏〉，下面哪一個說法<b>不正確</b>？', '老爺爺在村子裡把斗笠全部賣光了', ['路旁有六座地藏菩薩石像', '老爺爺把自己的頭巾給小地藏戴上'], '題目問的是「<b>不正確</b>」。老爺爺叫賣到傍晚，一頂斗笠也沒賣出去。另外兩句和課文一樣，不能選。'],
    [12, 'not-gift', '題目問「不是」', '〈戴斗笠的地藏〉：下面哪一個<b>不是</b>老夫妻在門外收到的東西？', '斗笠', ['白米', '年糕'], '題目問的是「<b>不是</b>」。門外放著白米、青菜、魚和年糕。斗笠是老爺爺戴到地藏頭上的。']
  ];
  var CN_B = {
    '育': ['月', '一', '月'], '晴': ['月', '青'], '陶': ['邑', '勹', '阝'], '目': ['日', '口'], '芒': ['竹', '木', '艹'], '返': ['又', '厂', '辶'], '劇': ['力', '虍', '刂'], '斗': ['十', '丶'],
    '索': ['十', '冖'], '禁': ['木', '小'], '渡': ['广', '又', '氵'], '念': ['人', '一'], '麵': ['面', '夂'], '統': ['儿', '亠', '糹'], '值': ['目', '十', '亻'],
    '陣': ['車', '邑', '阝'], '龐': ['龍', '月'], '挺': ['廴', '士', '扌'], '披': ['皮', '又', '扌'], '絲': ['幺', '小', '糹'], '散': ['月', '文', '攵'], '嚇': ['赤', '土'], '板': ['又', '厂'],
    '里': ['田', '土'], '眶': ['匚', '玉'], '辮': ['辛', '立', '糹'], '乘': ['禾', '木'], '踮': ['广', '口'],
    '促': ['足', '口', '亻'], '振': ['辰', '厂', '扌'], '碎': ['十', '人'], '者': ['日', '土', '耂'], '偶': ['田', '冂', '亻'], '褐': ['示', '日', '衤'], '巧': ['土', '一'], '塑': ['月', '八'],
    '凶': ['山', '匚'], '繞': ['土', '儿', '糹'], '衝': ['彳', '里'], '雷': ['田', '冖'], '牌': ['田', '十'], '豐': ['山', '艸'], '擾': ['頁', '心', '扌'],
    '妞': ['子', '土'], '郎': ['阜', '艮', '阝'], '丈': ['大', '丿'], '哄': ['八', '土'], '眾': ['人', '血', '罒'], '羞': ['艸', '工'], '強': ['虫', '口'], '嫁': ['宀', '豕'],
    '架': ['力', '口'], '丟': ['厶', '土'], '既': ['日', '艮'], '轎': ['口', '高'], '隊': ['邑', '豕', '阝'], '伍': ['二', '一', '亻'],
    '婆': ['水', '皮'], '頰': ['大', '貝'], '陰': ['邑', '人', '阝'], '血': ['皿', '丿'], '哀': ['衣', '亠'], '嘗': ['小', '日'], '蓆': ['广', '巾', '艹'], '栗': ['示', '米'],
    '橫': ['黃', '田'], '蟹': ['角', '刀'], '缸': ['工', '山'], '漆': ['木', '人', '氵'], '黏': ['禾', '口'], '痛': ['广', '用'], '拚': ['廾', '厶', '扌'],
    '貧': ['刀', '八'], '妻': ['十', '一'], '茫': ['水', '亠', '艹'], '算': ['目', '艸'], '祈': ['衣', '斤', '礻'], '繼': ['幺', '一', '糹'], '續': ['貝', '士', '糹'], '宜': ['冖', '目'],
    '耐': ['寸', '面'], '離': ['亠', '凵'], '傍': ['方', '亠', '亻'], '隱': ['邑', '心', '阝'], '託': ['口', '手'], '納': ['入', '冂', '糹'], '漸': ['車', '斤', '氵']
  };
  var BLANK = '<span class="blank">＿＿</span>';
  CN_F.forEach(function (x) { cards.push({ id: 'cnf' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: '選詞填寫：' + x[1], q: '選一個最適合的語詞：<br>' + x[2].replace('＿＿', BLANK), a: x[1], w: x[3], ex: x[2].replace('＿＿', '<b>' + x[1] + '</b>') }); });
  CN_P.forEach(function (x) { cards.push({ id: 'cnp' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: x[2], q: x[3].replace('＿', BLANK), a: x[4], w: x[5], ex: x[6] }); });
  CN_W.forEach(function (x) {
    var same = CN_W.filter(function (y) { return y[0] === x[0] && y !== x; }), i = same.length ? (x[1].charCodeAt(0) + x[1].length) % same.length : 0;
    cards.push({ id: 'cnw' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: '語詞意思：' + x[1], q: '「<b>' + x[1] + '</b>」是什麼意思？', a: x[2], w: [same[i][2], same[(i + 1) % same.length][2]], ex: '<b>' + x[1] + '</b>：' + x[2] + '。' });
  });
  CN_R.forEach(function (x) { cards.push({ id: 'cnr' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: '課文內容', q: x[2], a: x[3], w: x[4], ex: x[5] }); });
  CN_I.forEach(function (x) {
    var same = CN_I.filter(function (y) { return y[0] === x[0] && y !== x; }), ex = '<b>' + x[1] + '</b>：' + x[2] + '。';
    if (x[3]) cards.push({ id: 'cni' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: '延伸成語：' + x[1], q: '延伸成語：哪一句的「<b>' + x[1] + '</b>」用對了？', a: x[3], w: x[4], ex: ex + '另外兩句的意思和這個成語不合。' });
    else cards.push({ id: 'cni' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: '延伸成語：' + x[1], q: '延伸成語：「<b>' + x[1] + '</b>」是什麼意思？', a: x[2], w: [same[0][2], same[1][2]], ex: ex });
  });
  CN_S.forEach(function (x) { cards.push({ id: 'cns' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: '意思相近：' + x[1], q: '下面哪一個語詞和「<b>' + x[1] + '</b>」的意思最接近？', a: x[2], w: x[3], ex: x[4] }); });
  CN_J.forEach(function (x) { cards.push({ id: 'cnj' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: x[2], q: x[3].replace('＿＿', BLANK), a: x[4], w: x[5], ex: x[6] }); });
  CN_N.forEach(function (x) { cards.push({ id: 'cnn' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'pick', label: x[2], q: x[3], a: x[4], w: x[5], ex: x[6] }); });

  /* 國語：自己寫、自己對答案（照樣寫、造句、形近字造詞）。這些題沒有唯一的答案，寫在紙上或說出來，再看參考答案自己評。
     CN_V＝[課, id, 題型名稱, 題目, [參考答案…], 檢查的提醒]。句型用各課頁面有的，或孩子評量上考過的；照樣寫只引用課文裡很短的語句。
     （「自己寫、自己對」這個做法來自 2026/12/08 別的工具開的補題 PR，內容重新對過各課頁面。） */
  var CN_V = [
    [7, 'yigege', '照樣寫', '照樣寫：「一個個紅燈籠，看起來喜氣洋洋。」<br>換成別的東西，寫一句「一□□……，看起來……。」', ['一朵朵白雲，看起來軟綿綿的。', '一隻隻蝴蝶，看起來好美麗。', '一座座高山，看起來好雄偉。'], '前面是「一」加上疊字的量詞（一朵朵、一隻隻），後面要有「看起來」。'],
    [7, 'youren', '造句：有人……有人……', '用「有人……有人……」造一個句子。', ['下課了，有人在操場玩球，有人在教室看書。', '夜市很熱鬧，有人買東西，有人吃小吃。'], '「有人」要寫兩次，後面各接一件不一樣的事。'],
    [7, 'zuishi', '造句：最……是……', '用「最……是……」造一個句子。', ['這次旅行最難忘的是坐木船遊河。', '我最喜歡的水果是西瓜。'], '「最」後面先說哪一方面（最難忘的、最喜歡的），「是」後面再說答案。'],
    [7, 'rangwei', '照樣寫', '照樣寫：「精采的表演讓觀眾為舞者鼓掌。」<br>寫一句「……讓……為……。」', ['感人的故事讓大家為主角流淚。', '好吃的晚餐讓我們為媽媽拍手。'], '三個地方都要有：什麼事「讓」誰「為」誰做什麼。寫完念一遍，看有沒有漏掉「的」。'],
    [8, 'de', '照樣寫', '照樣寫：「嚇得大地一下溼了眼眶。」<br>寫一句「……得……。」', ['高興得弟弟跳了起來。', '冷得我一直發抖。', '累得小狗趴在地上。'], '「得」前面是感覺（嚇、高興、冷、累），後面是因為這樣而發生的事。'],
    [8, 'yisan', '造句：一散千里', '用「一散千里」造一個句子。', ['蒲公英的種子被風吹起，一散千里。', '秋風一吹，滿樹的葉子一散千里。'], '一散千里：一下子散到很遠的地方。'],
    [6, 'wulun', '造句：無論是……還是……都……', '用「無論是……還是……都……」造一個句子。', ['無論是晴天還是雨天，爸爸都準時上班。', '他無論是跳繩還是跑步，都很厲害。'], '三個地方都要寫：無論是、還是、都。「無」不要漏掉。'],
    [8, 'san3', '形近字造詞', '寫出「散」「敗」「敢」三個字的注音，各造一個詞。', ['散 ㄙㄢˋ：散步、散開', '敗 ㄅㄞˋ：失敗、打敗', '敢 ㄍㄢˇ：勇敢、不敢'], '三個字右邊都是「攵」，左邊不一樣。'],
    [8, 'bian3', '形近字造詞', '寫出「辮」「辦」「辨」三個字的注音，各造一個詞。', ['辮 ㄅㄧㄢˋ：辮子、髮辮', '辦 ㄅㄢˋ：辦法、辦公室', '辨 ㄅㄧㄢˋ：分辨、辨別'], '看中間：辮是「糹」、辦是「力」、辨是一點一撇。'],
    [9, 'budebu', '造句：不得不', '用「不得不」造一個句子。', ['雨越下越大，我們不得不躲進騎樓。', '腳踏車的輪胎破了，我不得不牽著車走回家。'], '「不得不」是沒有別的辦法、只好這樣做。前面要先說原因。'],
    [10, 'jiran', '造句：既然……就……', '用「既然……就……」造一個句子。', ['既然下雨了，我們就改天再去公園。', '既然你已經答應了，就要做到。'], '「既然」後面是已經知道的事，「就」後面是所以決定怎麼做。'],
    [10, 'suizhe', '造句：隨著……', '用「隨著……」造一個句子。', ['大家隨著音樂跳起舞來。', '我們隨著人群慢慢往前走。'], '「隨著」後面是跟著的人或東西，再接做什麼事。'],
    [11, 'xianjie', '造句：先……接著……最後……', '用「先……接著……最後……」造一個句子。', ['回到家，我先洗手，接著寫功課，最後才去玩。', '做三明治要先烤吐司，接著放上蛋和生菜，最後蓋上另一片吐司。'], '三件事要照先後順序寫，三個詞都要有。'],
    [11, 'dengdao', '造句：等到……再……', '用「等到……再……」造一個句子。', ['等到功課寫完，再去玩。', '等到雨停了，我們再出門。'], '「等到」後面是要先發生的事，「再」後面是之後才做的事。'],
    [11, 'pinchang', '照樣寫', '照樣寫：「品嘗熱呼呼的豆粥。」<br>寫一個「品嘗□□□的……」。', ['品嘗香噴噴的蛋糕。', '品嘗甜滋滋的西瓜。', '品嘗冰涼涼的果汁。'], '中間用三個字的疊字詞（香噴噴、甜滋滋）來形容吃的東西。'],
    [12, 'budan', '造句：不但沒有……反而……', '用「不但沒有……反而……」造一個句子。', ['吃了藥以後，他的感冒不但沒有好，反而更嚴重了。', '弟弟被罵了，不但沒有生氣，反而笑了出來。'], '「反而」後面的結果，要和原本以為的相反。'],
    [12, 'you', '照樣寫', '照樣寫：「便宜又耐用的斗笠。」<br>寫一個「□□又□□的……」。', ['好吃又便宜的便當。', '輕巧又保暖的外套。', '聰明又可愛的小狗。'], '「又」的前後各放一個優點，最後是東西的名稱。']
  ];
  CN_V.forEach(function (x) { cards.push({ id: 'cnv' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'selfcheck', label: x[2], q: x[3], ans: x[4], ex: x[5] }); });
  /* 句型積木：把積木排成通順的句子（句子是自己寫的，用的是那一課教的句型）。
     [課, 代號（放進 id，之後改句子也不要改代號）, 句型, 積木（用空格分開；有逗號、句號的積木自己帶著標點）, 其他也算對的排法]
     出新句子前先把所有排法想一遍：只要是通順的排法，都要列進「其他也算對的排法」，不然孩子排對了會被判錯。 */
  var CN_O = [
    [7, 'youren', '有人……有人……', '公園裡， 有人 在樹下乘涼， 有人 在草地上放風箏。'],
    [7, 'zuishi', '最……是……', '在動物園裡， 最 受歡迎的 是 長頸鹿。'],
    [6, 'wulun', '無論是……還是……都……', '這隻小狗 無論是 白天 還是 晚上 都 守在門口。',
      ['這隻小狗 無論是 晚上 還是 白天 都 守在門口。', '無論是 白天 還是 晚上 這隻小狗 都 守在門口。', '無論是 晚上 還是 白天 這隻小狗 都 守在門口。']],
    [8, 'de', '……得……', '緊張 得 我 手心一直冒汗。', ['我 緊張 得 手心一直冒汗。']],
    [9, 'budebu', '不得不', '因為路上塞車， 我們 不得不 改搭捷運。', ['我們 因為路上塞車， 不得不 改搭捷運。']],
    [9, 'yiliji', '一……立即……', '紅燈 一 亮， 車子 立即 停了下來。'],
    [10, 'jiran', '既然……就……', '既然 你 這麼喜歡畫畫， 就 多畫幾張吧。', ['你 既然 這麼喜歡畫畫， 就 多畫幾張吧。', '既然 這麼喜歡畫畫， 你 就 多畫幾張吧。']],
    [10, 'suizhe', '隨著……', '樹葉 隨著 秋風 輕輕 飄落。', ['樹葉 輕輕 隨著 秋風 飄落。']],
    [11, 'xianjie', '先……接著……最後……', '寄信要 先 把信寫好， 接著 裝進信封， 最後 投進郵筒。'],
    [11, 'dengdao', '等到……再……', '等到 天氣放晴， 我們 再 去爬山。', ['我們 等到 天氣放晴， 再 去爬山。']],
    [12, 'budan', '不但沒有……反而……', '他跌倒了， 不但沒有 哭， 反而 自己站了起來。']
  ];
  // 2026/12/11 對課本：「無論是……還是……都……」出自第 6 課課文，不是第 8 課。兩張卡移到第 6 課，舊紀錄接過去
  RENAMED['cnv8:wulun'] = 'cnv6:wulun'; RENAMED['cno8:wulun'] = 'cno6:wulun';
  CN_O.forEach(function (x) { cards.push({ id: 'cno' + x[0] + ':' + x[1], s: 'cn', u: 'cn' + x[0], type: 'order', zh: true, pat: x[2], sent: x[3], alts: x[4] || [], label: '句型積木：' + x[2] }); });
  // 補充：還缺的照樣寫和造句（main 沒有的）
  cards.push({ id: 'cnv9:yiliji', s: 'cn', u: 'cn9', type: 'selfcheck', label: '造句：一……立即……', q: '用「一……立即……」造一個句子。', ans: ['鬧鐘一響，我立即起床。', '老師一進教室，同學們立即安靜下來。'], ex: '「一……立即……」表示一件事發生，馬上就有另一件事跟著發生。' });
  cards.push({ id: 'cnv10:spin', s: 'cn', u: 'cn10', type: 'selfcheck', label: '照樣寫', q: '照樣寫：「轉了好幾圈。」<br>請你也寫一個類似的短語（做了好幾次）。', ans: ['跳了好幾下。', '繞了好幾次。', '念了好幾遍。'], ex: '「好幾」表示次數不少。' });
  cards.push({ id: 'cnv11:sitcry', s: 'cn', u: 'cn11', type: 'selfcheck', label: '照樣寫', q: '照樣寫：「坐在草蓆上放聲大哭。」<br>請你也寫一個類似的句子（在某個地方做某件事）。', ans: ['坐在椅子上看書。', '站在舞台上唱歌。', '躺在床上睡覺。'], ex: '前面說在哪裡，後面說做什麼。' });
  cards.push({ id: 'cnv12:wakeup', s: 'cn', u: 'cn12', type: 'selfcheck', label: '照樣寫', q: '照樣寫：「被奇怪的歌聲驚醒。」<br>請你也寫一個類似的短語（被……）。', ans: ['被鬧鐘吵醒。', '被小狗的叫聲嚇到。', '被弟弟的笑話逗笑。'], ex: '「被」表示受到影響。' });
  // 形近字造詞（main 沒有的，只保留第 9 課的）
  cards.push({ id: 'cnv9:sui-cui', s: 'cn', u: 'cn9', type: 'selfcheck', label: '形近字造詞', q: '寫出「碎」「翠」兩個字的注音，各造一個詞。', ans: ['碎 ㄙㄨㄟˋ：碎步、破碎', '翠 ㄘㄨㄟˋ：翠綠、翡翠'], ex: '兩個字都有「卒」：碎的左邊是「石」，翠的上面是「羽」。' });
  cards.push({ id: 'cnv9:ou-yu', s: 'cn', u: 'cn9', type: 'selfcheck', label: '形近字造詞', q: '寫出「偶」「遇」兩個字的注音，各造一個詞。', ans: ['偶 ㄡˇ：求偶、偶爾', '遇 ㄩˋ：遇見、相遇'], ex: '偶是人部，遇是辶部。' });
  cards.push({ id: 'cnv9:chong-jie', s: 'cn', u: 'cn9', type: 'selfcheck', label: '形近字造詞', q: '寫出「衝」「街」兩個字的注音，各造一個詞。', ans: ['衝 ㄔㄨㄥ：衝刺、衝出', '街 ㄐㄧㄝ：街道、大街'], ex: '兩個字都是行部，中間不一樣：衝的中間是「重」，街的中間是「圭」。' });
  // 部首造詞
  cards.push({ id: 'cnv10:wudui', s: 'cn', u: 'cn10', type: 'selfcheck', label: '部首造詞', q: '請用這些字各造一個詞：伍、隊、眾、初、丟。', ans: ['伍：隊伍、入伍', '隊：排隊、球隊', '眾：觀眾、群眾', '初：最初、初三', '丟：丟失、丟掉'], ex: '部首（照生字表）：伍是人部、隊是阜部、眾是目部、丟是一部。' });
  cards.push({ id: 'cnv12:yipin', s: 'cn', u: 'cn12', type: 'selfcheck', label: '部首造詞', q: '請用這些字各造一個詞：宜、貧、耐、隱、離。', ans: ['宜：便宜、適宜', '貧：貧苦、貧窮', '耐：耐用、忍耐', '隱：隱約、隱藏', '離：離開、距離'], ex: '這幾個字的部首：宜是宀部、貧是貝部、耐是而部、隱是阜部、離是隹部。' });
  // 標點符號題（第10課）
  cards.push({ id: 'cnp10:punc1', s: 'cn', u: 'cn10', type: 'pick', label: '標點符號', q: '選出<b>第一格</b>正確的標點符號：<br>鼠爸說□「我們得找個最強的女婿才行□」', a: '：（冒號）', w: ['，（逗號）', '！（驚嘆號）'], ex: '「說」的後面要用<b>冒號（：）</b>，冒號後面接說的話。第二格句子說完用句號（。）或驚嘆號（！）。' });
  cards.push({ id: 'cnp10:punc2', s: 'cn', u: 'cn10', type: 'pick', label: '標點符號', q: '選出<b>第一格</b>正確的標點符號：<br>「既然兩情相悅□那就這樣決定了□」', a: '，（逗號）', w: ['：（冒號）', '。（句號）'], ex: '「既然兩情相悅」後面話還沒說完，用<b>逗號（，）</b>接下一句。第二格整句說完了，才用句號（。）。' });
  // 部首和筆畫：每一課一張，每次從這一課的生字裡抽一個字，問部首或總筆畫
  for (var bl = 7; bl <= 12; bl++) cards.push({ id: 'cnb:' + bl, s: 'cn', u: 'cn' + bl, type: 'pick', gen: 'bushou', l: bl, label: '部首和筆畫' });
  // 看國字選注音：每一課一張，每次從這一課的生字裡抽一個字（放在課文的語詞裡問）
  for (var zl = 7; zl <= 12; zl++) cards.push({ id: 'cnz:' + zl, s: 'cn', u: 'cn' + zl, type: 'pick', gen: 'zhuyin', l: zl, label: '看國字選注音' });
  cards.push({ id: 'cnd8:wind', s: 'cn', u: 'cn8', type: 'drag', gen: 'seasonWind', label: '四季和風' });
  // 第 10 課：部首配對拖曳卡
  cards.push({ id: 'cnd10:bushou', s: 'cn', u: 'cn10', type: 'drag', gen: 'radicalMatch10', label: '部首配對' });
  // 數學新題型
  cards.push({ id: 'ma6:isoAngle3', s: 'ma', u: 'ma6', type: 'num', gen: 'isoAngle3', label: '等腰三角形求底角' });
  cards.push({ id: 'ma6:circleTriangle', s: 'ma', u: 'ma6', type: 'pick', gen: 'circleTriangle', label: '圓上連三角形' });
  cards.push({ id: 'ma6:drawIsoEqui', s: 'ma', u: 'ma6', type: 'pick', gen: 'drawIsoEqui', label: '畫等腰或正三角形' });
  cards.push({ id: 'ma6:tangram', s: 'ma', u: 'ma6', type: 'pick', gen: 'tangram', label: '七巧板' });
  cards.push({ id: 'ma6:congMatch', s: 'ma', u: 'ma6', type: 'drag', gen: 'congMatch', label: '全等圖形配對' });
  cards.push({ id: 'ma8:bambooOverlap', s: 'ma', u: 'ma8', type: 'num', gen: 'bambooOverlap', label: '竹竿重疊' });
  cards.push({ id: 'ma9:fractionShade', s: 'ma', u: 'ma9', type: 'pick', gen: 'fractionShade', label: '分數畫斜線' });
  cards.push({ id: 'ma9:fractionTextCompare', s: 'ma', u: 'ma9', type: 'pick', gen: 'fractionTextCompare', label: '文字分數比大小' });
  cards.push({ id: 'ma9:multipleCompare', s: 'ma', u: 'ma9', type: 'pick', gen: 'multipleCompare', label: '倍數比大小' });
  cards.push({ id: 'ma9:fracMatch', s: 'ma', u: 'ma9', type: 'drag', gen: 'fracMatch', label: '分數配對' });
  cards.push({ id: 'ma10:chartAxisX', s: 'ma', u: 'ma10', type: 'pick', gen: 'chartAxisX', label: '橫軸代表什麼' });
  cards.push({ id: 'ma10:threeLineRead', s: 'ma', u: 'ma10', type: 'num', gen: 'threeLineRead', label: '三條折線圖' });
  cards.push({ id: 'ma10:stackedBarRead', s: 'ma', u: 'ma10', type: 'num', gen: 'stackedBarRead', label: '疊起來的長條圖' });

  /* ===== 考卷闖關「魔王塔」：一張考卷一層，照考卷大題的順序出題（review/index.html 的「魔王塔」會用） =====
     k＝樓層（也是單元代號）；boss＝魔王的名字；em＝畫在魔王肚子上的記號；
     parts＝[大題名稱, 題數, [卡片]]。卡片可以寫完整的 id，或是「開頭幾個字＋*」（這個單元裡 id 開頭一樣的卡，隨機抽）。
     出的都是題庫裡自己出的同類型題目（數字、句子每次會換），不是把考卷照抄上來。
     還沒教的單元（later）要等爸媽在「給爸媽」打勾才會開；同一科全部打倒，才會出現 final 的期末大魔王。 */
  var TOWER = [
    { k: 'ma6', s: 'ma', boss: '三角尖尖龍', em: '🔺', parts: [['選選看', 3, ['ma:triAngle', 'ma:triSide', 'ma:triLook', 'ma:isoParts', 'ma:isoRight']], ['填填看', 3, ['ma:triIso', 'ma:triEqui', 'ma:foldCut', 'ma:isoPerim']], ['全等三角形', 3, ['ma:congJudge', 'ma:congCorr']], ['畫圖和找錯', 2, ['ma:equiDraw', 'ma:spotEqui', 'ma:spotFormat']], ['分類', 1, ['mad:tri']]] },
    { k: 'ma7', s: 'ma', boss: '小數點點怪', em: '0.1', parts: [['選選看', 3, ['ma:decName', 'ma:decRead', 'ma:decLongest', 'ma:decAlign', 'ma:decCmp', 'ma:decBetween']], ['填填看', 4, ['ma:decSeq', 'ma:decPlace', 'ma:decBuild', 'ma:decCount', 'ma:decCm', 'ma:decM', 'ma:decFill', 'mad:decOrder', 'ma:decPuzzle', 'ma:decTenths']],
      ['用直式算算看', 2, ['ma:decAdd', 'ma:decSub']], ['直式填空', 1, ['ma:decVert']], ['應用題', 2, ['ma:decWord', 'ma:decWord2', 'ma:decTable']]] },
    { k: 'ma8', s: 'ma', boss: '括號大王', em: '( )', parts: [['選選看', 2, ['ma:ordFirst', 'ma:ordSame', 'ma:ordPuzzle']], ['算算看', 3, ['ma:ordAS', 'ma:ordMD', 'ma:ordMix', 'ma:ordMixP', 'ma:ordSteps']], ['找錯', 1, ['ma:spotOrd']], ['選算式再算答案', 1, ['ma:ordChoose', 'ma:ordWrite', 'ma:ordOneLine']], ['應用題', 3, ['ma:ordWord', 'ma:ordTimes', 'ma:ordReverse', 'ma:ordSale', 'ma:ordUnitPrice']], ['情境素養題', 2, ['ma:priceTable', 'ma:priceCalc', 'ma:ordChain']]] },
    { k: 'ma9', s: 'ma', boss: '披薩分分怪', em: '🍕', parts: [['選選看', 3, ['ma:fracKind', 'ma:fracRead', 'ma:fracCmp', 'ma:fracRank']], ['填填看', 3, ['ma:fracPic', 'ma:fracCup', 'ma:fracUnits', 'ma:fracSort', 'ma:mixToImp', 'ma:impToMix']], ['算算看', 3, ['ma:fracAdd', 'ma:fracAddMix', 'ma:fracAddImp', 'ma:fracSub', 'ma:fracSubB', 'ma:fracMul', 'ma:fracMulMix']], ['找錯', 1, ['ma:spotFrac']], ['應用題', 2, ['ma:fracWord', 'ma:fracWord2']]] },
    { k: 'ma10', s: 'ma', boss: '長條圖巨人', em: '📊', parts: [['圖示和長條圖', 3, ['ma:picRead', 'ma:picMake', 'ma:barRead', 'ma:scaleUnit', 'ma:barMaxMin', 'ma:barCalc', 'ma:barHoriz']], ['畫長條圖', 2, ['ma:barDraw', 'ma:scalePick', 'ma:barFinish']], ['折線圖', 3, ['ma:lineRead', 'ma:lineTrend', 'ma:lineDrop', 'ma:lineSpan', 'ma:waveMark', 'ma:unitRead']], ['兩組資料的圖', 2, ['ma:twoSeries', 'ma:twoLineRead', 'ma:twoLineCmp']], ['看圖判斷', 1, ['ma:chartTF']], ['找錯', 1, ['ma:spotChart']]] },
    // mix：期末大魔王每一層出幾題。照評量「期末成績考查」的配分（三角形 24、小數 13、四則 22、分數 23、統計圖 18 分）換算成 15 題
    { k: 'maX', s: 'ma', final: true, boss: '數學大魔王', em: '👑', n: 15, mix: { ma6: 4, ma7: 2, ma8: 3, ma9: 3, ma10: 3 } },
    { k: 'cn7', s: 'cn', boss: '捏麵怪', em: '🎭', parts: [['寫國字', 2, ['cn:*']], ['選注音、部首和筆畫', 2, ['cnz:7', 'cnb:7']], ['改錯字', 2, ['cnx7:*']], ['選詞填寫', 2, ['cnf7:*']], ['多音字', 1, ['cnp7:*']], ['句型和寫作', 1, ['cnj7:*']], ['語詞和成語', 2, ['cnw7:*', 'cns7:*', 'cni7:*']], ['課文和「不」的題目', 1, ['cnr7:*', 'cnn7:*']], ['照樣寫和造句', 1, ['cnv7:*']]] },
    { k: 'cn8', s: 'cn', boss: '亂髮風怪', em: '🍃', parts: [['寫國字', 2, ['cn:*']], ['選注音、部首和筆畫', 2, ['cnz:8', 'cnb:8']], ['改錯字', 2, ['cnx8:*']], ['選詞填寫', 2, ['cnf8:*']], ['多音字和形近字', 2, ['cnp8:*']], ['句型', 1, ['cnj8:*']], ['語詞和成語', 1, ['cnw8:*', 'cns8:*', 'cni8:*']], ['課文、連連看和「不」的題目', 1, ['cnr8:*', 'cnn8:*', 'cnd8:wind']], ['照樣寫和造句', 1, ['cnv8:*']]] },
    { k: 'cn9', s: 'cn', boss: '白頭翁隊長', em: '🐦', parts: [['寫國字', 2, ['cn:*']], ['選注音、部首和筆畫', 2, ['cnz:9', 'cnb:9']], ['改錯字', 2, ['cnx9:*']], ['選詞填寫', 2, ['cnf9:*']], ['多音字和形近字', 2, ['cnp9:*']], ['句型', 1, ['cnj9:*']], ['語詞和成語', 1, ['cnw9:*', 'cns9:*', 'cni9:*']], ['課文和「不」的題目', 1, ['cnr9:*', 'cnn9:*']], ['照樣寫和造句', 1, ['cnv9:*']]] },
    { k: 'cn10', s: 'cn', boss: '鼠大王', em: '🐭', parts: [['寫國字', 2, ['cn:*']], ['選注音、部首和筆畫', 2, ['cnz:10', 'cnb:10']], ['改錯字', 2, ['cnx10:*']], ['選詞填寫', 2, ['cnf10:*']], ['多音字和形近字', 2, ['cnp10:*']], ['句型', 1, ['cnj10:*']], ['語詞和成語', 1, ['cnw10:*', 'cns10:*', 'cni10:*']], ['課文和「不」的題目', 1, ['cnr10:*', 'cnn10:*']], ['照樣寫和造句', 1, ['cnv10:*']]] },
    { k: 'cn11', s: 'cn', boss: '貪吃虎', em: '🐯', parts: [['寫國字', 2, ['cn:*']], ['選注音、部首和筆畫', 2, ['cnz:11', 'cnb:11']], ['改錯字', 2, ['cnx11:*']], ['選詞填寫', 2, ['cnf11:*']], ['多音字和形近字', 2, ['cnp11:*']], ['句型', 1, ['cnj11:*']], ['語詞和成語', 1, ['cnw11:*', 'cns11:*', 'cni11:*']], ['課文和「不」的題目', 1, ['cnr11:*', 'cnn11:*']], ['照樣寫和造句', 1, ['cnv11:*']]] },
    { k: 'cn12', s: 'cn', boss: '暴風雪怪', em: '⛄', parts: [['寫國字', 2, ['cn:*']], ['選注音、部首和筆畫', 2, ['cnz:12', 'cnb:12']], ['改錯字', 2, ['cnx12:*']], ['選詞填寫', 2, ['cnf12:*']], ['多音字和形近字', 2, ['cnp12:*']], ['句型', 1, ['cnj12:*']], ['語詞和成語', 1, ['cnw12:*', 'cns12:*']], ['課文和「不」的題目', 1, ['cnr12:*', 'cnn12:*']], ['照樣寫和造句', 1, ['cnv12:*']]] },
    { k: 'cnX', s: 'cn', final: true, boss: '國語大魔王', em: '👑', n: 15 }
  ];

  /* 出題：把卡片變成這一次要作答的題目 */
  function make(card) {
    if (card.gen) { var g = GEN[card.gen](card); g.kind = g.kind || 'num'; return g; }
    if (card.type === 'pick' && card.w) { var opts = [card.a].concat(card.w); return { kind: 'pick', q: card.q, opts: opts, a: 0, ex: card.ex, wi: card.wi, bd: card.bd ? buildTiles(card) : null }; }
    if (card.type === 'selfcheck') return { kind: 'selfcheck', q: card.q, ans: card.ans, ex: card.ex };
    if (card.type === 'spot') return { kind: 'spot', block: false, q: card.q, parts: card.parts, bad: card.bad, fix: card.fix, ex: card.ex };
    if (card.type === 'pick' && card.opts) return { kind: 'pick', q: card.q, opts: card.opts, a: card.ai, ex: card.ex, bd: card.bd ? buildTiles(card) : null };
    if (card.type === 'pick' && card.listen) {
      var same = cards.filter(function (c) { return c.listen && c.u === card.u && c.m !== card.m; }), others = cards.filter(function (c) { return c.listen && c.u !== card.u; });
      var pool = (same.length >= 2 ? same : same.concat(others)).slice().sort(function () { return Math.random() - .5; }).slice(0, 2);
      return { kind: 'pick', listen: card.listen, q: '聽一聽，這個英文是什麼意思？', opts: [card.m].concat(pool.map(function (c) { return c.m; })), a: 0, ex: '<b>' + card.listen + '</b>' + (card.e ? ' ' + card.e : '') + '：' + card.m };
    }
    if (card.type === 'spell') {
      var letters = card.w.split(''), abc = 'abcdefghijklmnoprstuwy'.split('').filter(function (l) { return card.w.indexOf(l) < 0; }).sort(function () { return Math.random() - .5; });
      return { kind: 'spell', w: card.w, e: card.e, m: card.m, ex: card.ex, tiles: letters.concat(abc.slice(0, 2)).sort(function () { return Math.random() - .5; }) };
    }
    if (card.type === 'order') { var ws = card.sent.split(' '), al = card.alts || []; var t; do { t = ws.slice().sort(function () { return Math.random() - .5; }); } while (ws.length > 1 && (t.join(' ') === card.sent || al.indexOf(t.join(' ')) >= 0)); return { kind: 'order', sent: card.sent, words: ws, tiles: t, zh: !!card.zh, pat: card.pat || '', alts: al }; }
    if (card.type === 'drag') return GEN[card.gen](card);
    return { kind: card.type };
  }

  // 還沒教的單元：卡片帶 later，排程才知道預設關掉
  var LATER = {}; UNITS.forEach(function (u) { if (u.later) LATER[u.k] = true; });
  cards.forEach(function (c) { if (LATER[c.u]) c.later = true; });
  // 考卷錯題：一定要先複習（排程會排在最前面，不受每天新卡張數的限制；第一次答對也隔天再考）
  // 2026/12 講義式評量（第 6、7 單元）的錯題：全等的對應、等腰的名稱、對摺、答案沒寫完整、定位板、直式填空（借位）、兩步驟和重疊、補 0 連續借位
  var MUST = { 'ma:triLook': 1, 'ma:equiDraw': 1, 'ma:spotEqui': 1, 'ma:congJudge': 1, 'ma:congCorr': 1, 'ma:isoParts': 1, 'ma:isoRight': 1, 'ma:foldCut': 1, 'ma:spotFormat': 1,
    'ma:decPuzzle': 1, 'ma:decBetween': 1, 'ma:decVert': 1, 'ma:decWord2': 1, 'ma:decSub': 1,
    // 2026/11/20～12/09 作業和小考的錯題：公分換公尺、位值、幾個 0.1、一個算式列完整、有括號的除法
    'ma:decCm': 1, 'ma:decBuild': 1, 'ma:decTenths': 1, 'ma:ordOneLine': 1, 'ma:ordMixP': 1,
    // 2026/12/08 自然評量：直進和反射、振動停止、紫色高麗菜、看文章回答
    'na:s2HwShadowWhy': 1, 'na:s2HwBeam': 1, 'na:s2HwReflectWhich': 1, 'na:s2HwReflectNot': 1, 'na:s1HwEvidence': 1, 'na:m3HwAlkali': 1, 'na:s1Stop': 1, 'nad:lightLineRefPair': 1,
    // 2026/12/09 社會考卷：名字裡的祝福和期許
    'so:so9:15q4tlf': 1 };
  cards.forEach(function (c) { if (MUST[c.id]) c.must = true; });

  /* 升級題（拼出答案）：社會、自然的選擇題，答案是 2～4 個字的詞語時，孩子答對過、排到 2 號盒以後就不再給選項，
     改成用字卡把答案拼出來（畫面在 review/index.html 的 renderBuild）。卡片和 id 都不變，只是換一種問法。
     不改的：要看選項才答得出來的題目（「下面哪一個…」「哪一個不是…」）、選項裡有「一定」「只有」這種判斷句的題目。
     NO_BUILD：照規則會被選到、但答案不是一個固定說法（或太短、一看字卡就知道）的卡，一張一張列出來。 */
  var NO_BUILD = {
    'so:so4:17q321t': 1, // 夏季（選項換成四個季節，字卡一看就知道）
    'na:m3FourKids': 1, // 答案是角色的代稱
    'na:s2Moon': 1,     // 不會
    'na:s2Dir': 1,      // 也會不同
    'na:s2HoseS': 1,    // 可以通過
    'na:s2Laser': 1,    // 直的
    'so:so6:nmf9r6': 1  // 老年人口占的比例會怎樣：變高
  };
  var BD_CJK = /^[\u4e00-\u9fff]+$/, BD_Q = /下面哪|下列哪|以下哪|不是|不會|不能|不屬於|不適合|不包括|不容易|沒有|比較可能|最像/, BD_O = /一定|只有|完全|都不|都一樣|無關/;
  function bdAns(c) { return c.w ? c.a : c.opts ? c.opts[c.ai] : null; }
  function bdOpts(c) { return c.w ? [c.a].concat(c.w) : c.opts; }
  cards.forEach(function (c) {
    if (c.type !== 'pick' || c.gen || c.listen || (c.s !== 'so' && c.s !== 'na') || NO_BUILD[c.id]) return;
    var a = bdAns(c), o = bdOpts(c);
    if (!a || !BD_CJK.test(a) || a.length < 2 || a.length > 4) return;
    if (!o.every(function (x) { return BD_CJK.test(x) && x.length <= 6 && !BD_O.test(x); })) return;
    if (BD_Q.test(String(c.q).replace(/<[^>]+>/g, ''))) return;
    c.bd = true;
  });
  // 同一個單元其他升級題的答案用字：拿來補字卡，字卡才不會只有原本那幾個選項的字
  var BD_POOL = {};
  cards.forEach(function (c) { if (c.bd) (BD_POOL[c.u] = BD_POOL[c.u] || []).push(bdAns(c)); });
  function buildTiles(card) {
    var a = bdAns(card), tiles = a.split(''), seen = {}, extra = [], more = [], rnd = function () { return Math.random() - .5; };
    tiles.forEach(function (ch) { seen[ch] = 1; });
    bdOpts(card).forEach(function (o) { if (o !== a) o.split('').forEach(function (ch) { if (!seen[ch]) { seen[ch] = 1; extra.push(ch); } }); });
    (BD_POOL[card.u] || []).forEach(function (w) { w.split('').forEach(function (ch) { if (!seen[ch]) { seen[ch] = 1; more.push(ch); } }); });
    extra = extra.sort(rnd).slice(0, 6); more.sort(rnd);
    while (tiles.length + extra.length < 8 && more.length) extra.push(more.pop());
    var all, n = 0;
    do { all = tiles.concat(extra).sort(rnd); } while (all.slice(0, a.length).join('') === a && n++ < 9);
    return { w: a, tiles: all };
  }

  // 換過兩次 id 的卡（甲→乙、乙→丙）直接對到最後那一張，srs.js 搬紀錄時才不用管先後順序
  Object.keys(RENAMED).forEach(function (k) { var t = RENAMED[k], n = 0; while (RENAMED[t] && n++ < 9) t = RENAMED[t]; RENAMED[k] = t; });
  root.REVIEW_BANK = { noBuild: Object.keys(NO_BUILD), tower: TOWER, renamed: RENAMED, mustIds: Object.keys(MUST), subjects: SUBJECTS, units: UNITS, cards: cards, make: make, readNum: readNum, moonSVG: moonSVG, GEN: GEN, fmtD: fmtD, readD: readD, gridSVG: gridSVG, protSVG: protSVG, triLookSVG: triLookSVG, fq: fq, mx: mx, fracBars: fracBars, barSVG: barSVG, lineSVG: lineSVG, pictoHTML: pictoHTML, barChart: barChart };
})(typeof window !== 'undefined' ? window : this);
