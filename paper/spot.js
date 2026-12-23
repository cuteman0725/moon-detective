/* =====================================================================
   找碴偵探（外掛）：訂正的第一步不是看答案，是自己找出「我寫的」和「正確的」差在哪裡。找到了，格子就打開，看好就寫，一寫就蓋起來。
   接在 Sheet.fix 的 onStep('look')（第一次）；再寫錯就直接把樣子放進格子再寫一次。整段沒有「按下一步」。每一種錯長得不一樣，同一種玩法不連續出現：
     寫成別的字  按住比（按住大按鈕看正確的，放開看我寫的；不會自己閃）→ 點、圈、拖都可以 ／ 選飛鏢（哪一塊才對）
                 寫成另一個有語詞的字（twins2.js 那 46 對）→ 兩個字各舉一個牌子，點出不一樣的那一塊，兩個字各寫一次，一起衝出去
     少一筆      拿放大鏡在字上面找洞 ／ 選飛鏢（少了哪一筆）
     多一筆      用手指抓住多的那一根，拔掉 ／ 按住比
     沒寫、整個不像  把部件照筆順拼回去（混進別的字的部件；拆不乾淨的字不拼）／ 照筆順點名（最多五筆）
     聲調        聽一次，選對的聲調飛鏢射上去       注音      一格一格對，點出不一樣的那一格（沒寫：拼回去 ／ 三支飛鏢選一支）
     計算題      直式先不說哪一位錯，自己點出來 → 再接 vert.js 只重算那一位
     單位        從題目裡把單位抓過來             沒寫算式  從題目裡把要用的數字抓過來
     選號碼      自己選的已經劃掉，再讀一次點對的   圈錯      點出真正的錯字
   第 1、2 個完整玩；第 3 個開始縮短：找到就馬上蓋起來寫。
   批改時「看不清楚，自己比比看」（Sheet.ask）也不再先把那一筆塗紅，只問一不一樣。
   點錯：不扣東西，放大鏡搖搖頭。找錯一次以後才有「亮給我看」，亮了還是要自己點。
   哪裡不一樣：先看 twins2.js 的部件表（整塊部件一起算）；表裡沒有的字，一筆一筆排起來對，再擴大成整塊。孩子的字一定縮放到框裡面。
   手指要真的碰到：離不一樣的筆畫 30px 以內，而且比離一樣的筆畫近；圈的要圈住六成、不能連一樣的也圈進去一大半。

   偵探等級：只數「第一次就點中」的次數（亮過的不算），只跟自己比，只會往上。升級那天，收尾那一行多說一句；名冊的隊長旁邊看得到徽章。
   隊長的提醒：最近 14 天同一種錯 3 次以上才說，次數是真的；沒有就不說。只在下一張同一科考卷的開頭說。
   上次的地方：找過碴的那張卡，之後考卷上那一格旁邊會有一支小放大鏡（不說是哪一筆）；第一次出現時隊長說一句。一次寫對就收走。
   連續 2 個自己找到、又一次就寫對：救回來的隊員排成一排一起衝。

   存在 paperV1 的 spot = { hit 第一次就點中幾次, n 自己找到幾次, log: [[哪天, 科目, 哪一種錯], …] 最多 60 筆, at: { 卡片 id: 哪天找的 }, said: { 科目: 哪天提醒過 }, demo 隊長示範過按住比了, lens 說過放大鏡是什麼了 }
     哪一種錯：'點''橫''豎''撇''捺''鉤'（少了那一種筆畫）、more 多一筆、other 寫成別的字、tone 聲調、zy 注音、carry 進位、borrow 借位、calc 計算、unit 單位、expr 算式、pick 選號碼、ring 圈錯
     Spot.level(次數) → { i 第幾級, n 名字, left 還差幾次, nx 下一級的名字 }　　Spot.habit(科目) → { k, c 幾次, t 那句話 } 或 null
     Spot.look(筆跡, '季', HW.check 的結果) → 哪裡不一樣（自動檢查用）
   樣式在 spot.css。vert.js 多開放一個 Vert.draw。
   ===================================================================== */
(function (root) {
  'use strict';
  var G = root.Game, F = root.FX, S = root.Sheet, P = root.Paper, HW = root.HW, V = root.Vert, Pad = root.Pad, T2 = root.Twins2, Crew = root.Crew, X = root.Spot = {};
  var D = G.store.spot = G.store.spot || { hit: 0, n: 0, log: [], at: {}, said: {} }, uid = 0;
  function fresh() { return { n: 0, hit: 0, back: 0, no: 0, run: 0, last: '', used: {}, up: '', team: [], own: false, after: null }; } var now = fresh(); // no 這張考卷第幾個訂正, run 連續幾個自己找到又一次寫對, last 上一個怎麼玩的, used 每一種玩法上次是第幾個訂正, after 格子打開以後要放什麼
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function wait(ms) { return F.wait(F.calm ? Math.min(ms, 120) : ms); }
  function has(l, x) { return l.indexOf(x) >= 0; }

  /* ---------- 等級和提醒 ---------- */
  var RANK = [[0, '見習偵探'], [3, '小偵探'], [8, '偵探'], [16, '名偵探'], [30, '神探'], [50, '傳說神探']];
  X.level = function (n) { var i = 0; while (RANK[i + 1] && n >= RANK[i + 1][0]) i++; var z = RANK[i + 1]; return { i: i, n: RANK[i][1], left: z ? z[0] - n : 0, nx: z ? z[1] : '', from: RANK[i][0], to: z ? z[0] : n }; };
  var SAY = {
    '點': ['少一點', '寫完，看一下點點都在不在。'], '橫': ['少一橫', '寫完，數一下有幾橫。'], '豎': ['少一豎', '寫完，看一下直的那一筆。'], '撇': ['少一撇', '寫完，看一下撇有沒有寫。'], '捺': ['少一捺', '寫完，看一下捺有沒有寫。'], '鉤': ['少一個有鉤的筆畫', '寫完，看一下鉤鉤。'],
    more: ['多寫一筆', '寫完，看一下有沒有多的。'], other: ['寫成很像的字', '寫完，看一下部首對不對。'], tone: ['寫錯聲調', '寫完，小聲念一次。'], zy: ['寫錯注音', '寫完，小聲念一次。'],
    carry: ['忘記進位', '進位的小數字，記得寫在旁邊。'], borrow: ['忘記借位', '借走的 1，記得劃掉。'], unit: ['寫錯或漏寫單位', '寫完，看一下題目問「幾什麼」。'], expr: ['漏寫或寫錯算式', '算式先寫，再寫答案。']
  };
  X.habit = function (s) { var c = {}, b = null; D.log.forEach(function (l) { if (G.today - l[0] < 14 && (!s || l[1] === s) && SAY[l[2]]) c[l[2]] = (c[l[2]] || 0) + 1; }); Object.keys(c).forEach(function (k) { if (c[k] >= 3 && (!b || c[k] > b.c)) b = { k: k, c: c[k], t: '你最近常常' + SAY[k][0] + '（' + c[k] + ' 次）。<br><b>' + SAY[k][1] + '</b>' }; }); return b; };
  function badge(i) { // 放大鏡徽章：等級越高，鏡片裡的星星越多
    var st = ''; for (var k = 0; k < i; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / Math.max(1, i), r = i > 1 ? 8 : 0; st += '<path transform="translate(' + (24 + Math.cos(a) * r).toFixed(1) + ' ' + (23 + Math.sin(a) * r).toFixed(1) + ') scale(' + (i > 1 ? 0.62 : 1) + ')" d="M0 -8L2.4 -2.6L8 -2.2L3.7 1.6L5 7.2L0 4.2L-5 7.2L-3.7 1.6L-8 -2.2L-2.4 -2.6Z" fill="#ffc93c" stroke="#2a1b3d" stroke-width="2"/>'; }
    return '<svg class="spB" viewBox="0 0 60 60" aria-hidden="true"><path d="M37 37L54 54" stroke="#2a1b3d" stroke-width="13" stroke-linecap="round"/><path d="M39 39L53 53" stroke="#f0532d" stroke-width="7" stroke-linecap="round"/><circle cx="24" cy="23" r="18" fill="#dff3ff" stroke="#2a1b3d" stroke-width="5"/><path d="M12 20a13 13 0 0 1 8 -9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' + st + '</svg>';
  }
  function pips() { var L = X.level(D.hit), h = '', n = L.to - L.from, k; if (!L.nx) return ''; if (n > 8) return '<small>' + D.hit + '／' + L.to + '</small>'; for (k = 0; k < n; k++) h += '<u class="' + (k < D.hit - L.from ? 'on' : '') + '"></u>'; return h; }

  /* ---------- 筆畫的小工具（座標 0～1024，y 往下） ---------- */
  function box(l) { return HW.bbox(l); }
  function med(c) { var s = P.STD[c]; return s ? s.medians.map(function (m) { return m.map(function (p) { return [p[0], 900 - p[1]]; }); }) : null; }
  function shape(c) { return med(c) || HW.strokesOf(c); }
  function near(p, s) { // 點到這一筆多遠
    var m = 1e9, i, a, b, t, dx, dy; if (s.length < 2) return Math.hypot(p[0] - s[0][0], p[1] - s[0][1]);
    for (i = 1; i < s.length; i++) { a = s[i - 1]; b = s[i]; dx = b[0] - a[0]; dy = b[1] - a[1]; t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return m;
  }
  function hits(p, l) { return l.length ? Math.min.apply(null, l.map(function (s) { return near(p, s); })) : 1e9; }
  function inside(p, l) { for (var i = 0, j = l.length - 1, o = false; i < l.length; j = i++) if (l[i][1] > p[1] !== l[j][1] > p[1] && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) o = !o; return o; }
  function pick(l, x) { return l.filter(function (s, i) { return has(x, i); }); } function rest(l, x) { return l.filter(function (s, i) { return !has(x, i); }); }
  function range(a, b) { var o = []; for (; a < b; a++) o.push(a); return o; }
  function fill(l, S) { // 換掉的部件：中間幾筆一起換，前後相鄰、又長在同一塊裡面的也一起換
    if (!l.length) return l; var n = S.length, a = Math.min.apply(null, l), b = Math.max.apply(null, l), o = [], B = box(S.slice(a, b + 1)); if (b - a + 1 > n * 0.6) return l; function inn(i) { var c = box([S[i]]), w = Math.max(30, c[2] - c[0]), h = Math.max(30, c[3] - c[1]), m = 24; return Math.max(0, Math.min(c[0] + w, B[2] + m) - Math.max(c[0], B[0] - m)) * Math.max(0, Math.min(c[1] + h, B[3] + m) - Math.max(c[1], B[1] - m)) / w / h > 0.58; }
    if (l.length > 1) { while (b + 1 < n && b - a + 2 <= n * 0.6 && inn(b + 1)) b++; while (a > 0 && b - a + 2 <= n * 0.6 && inn(a - 1)) a--; } for (; a <= b; a++) o.push(a); return o;
  }

  /* ---------- 哪裡不一樣 ---------- */
  function cost(x, y) { // 兩筆有多不像：位置、方向、長短
    var s = 0, i, u = [x[x.length - 1][0] - x[0][0], x[x.length - 1][1] - x[0][1]], v = [y[y.length - 1][0] - y[0][0], y[y.length - 1][1] - y[0][1]], nu = Math.hypot(u[0], u[1]), nv = Math.hypot(v[0], v[1]); for (i = 0; i < 7; i++) { var p = x[Math.round(i * (x.length - 1) / 6)], q = y[Math.round(i * (y.length - 1) / 6)]; s += Math.hypot(p[0] - q[0], p[1] - q[1]); }
    return s / 7 + (nu > 0.04 && nv > 0.04 ? 0.07 * (1 - (u[0] * v[0] + u[1] * v[1]) / nu / nv) : 0) + 0.15 * Math.abs(nu - nv);
  }
  function pairUp(A, B, gap) { // 照筆順排起來對：A 的第 i 筆對到 B 的第幾筆（-1＝沒有）
    var X = HW.normalize(A), Y = HW.normalize(B), n = X.length, m = Y.length, c = [], d = [], i, j, o = []; for (i = 0; i < n; i++) { c[i] = []; for (j = 0; j < m; j++) c[i][j] = cost(X[i], Y[j]); }
    for (i = n; i >= 0; i--) { d[i] = []; for (j = m; j >= 0; j--) d[i][j] = i === n ? (m - j) * gap : j === m ? (n - i) * gap : Math.min(c[i][j] + d[i + 1][j + 1], gap + d[i + 1][j], gap + d[i][j + 1]); }
    for (i = j = 0; i < n;) { if (j < m && Math.abs(d[i][j] - c[i][j] - d[i + 1][j + 1]) < 1e-9) { o.push(j); i++; j++; } else if (j < m && Math.abs(d[i][j] - gap - d[i][j + 1]) < 1e-9) j++; else { o.push(-1); i++; } } return { to: o, c: c };
  }
  function common(a, b) { // 兩個字都有的部件（照筆順、筆畫越多越好）：回傳 a、b 裡「不一樣」的部件是第幾個
    var n = a.length, m = b.length, d = [], i, j, o = { a: [], b: [], w: 0 }; for (i = n; i >= 0; i--) { d[i] = []; for (j = m; j >= 0; j--) d[i][j] = i === n || j === m ? 0 : Math.max(d[i + 1][j], d[i][j + 1], a[i].n === b[j].n ? d[i + 1][j + 1] + b[j].b - b[j].a : 0); } o.w = d[0][0];
    for (i = j = 0; i < n || j < m;) { if (i < n && j < m && a[i].n === b[j].n && d[i][j] === d[i + 1][j + 1] + b[j].b - b[j].a) { i++; j++; } else if (j >= m || i < n && d[i][j] === d[i + 1][j]) o.a.push(i++); else o.b.push(j++); } return o;
  }
  function where(b) { var x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, w = b[2] - b[0], h = b[3] - b[1]; return h > 520 && x < 440 ? '左邊' : h > 520 && x > 590 ? '右邊' : y < 440 && w > 380 ? '上面' : y > 560 && w > 380 ? '下面' : x < 400 ? '左邊' : x > 620 ? '右邊' : y < 430 ? '上面' : y > 600 ? '下面' : '中間'; }
  function word(n) { return n && !/^[A-Za-z]/.test(n) && !has(['𥫗', '𠫓', '𠂇', '𢦏', '龶', '耂', '冖', '亍', '囗', '㒸', '衣'], n) ? n : ''; } // 打得出來、孩子也認得的部件才說
  function side(n, b) { return has(['辶', '廴', '麥', '走', '鬼'], n) ? '旁邊' : has(['囗', '厂', '广', '疒', '尸', '門', '勹', '戶'], n) ? '外面' : where(b); }
  function views(c, n) { var l = T2.parts(c, n), o = [[{ n: c, a: 0, b: n }]]; return l ? [l].concat(o) : o; } // 一個字可以拆開看，也可以整個當一塊看（直→值：少了亻）
  function wide(l) { var b = box(l), k = 1024 / Math.max(1, b[2] - b[0], b[3] - b[1]); return function (q) { return q.map(function (s) { return s.map(function (p) { return [(p[0] - b[0]) * k, (p[1] - b[1]) * k]; }); }); }; }
  /* 應該寫 W、寫成 as 的時候。回傳 { miss: W 的第幾筆, ext: 孩子的第幾筆, wc: 不一樣的部件 [[第幾筆…]…], rc: 寫錯的部件（as 的筆畫）, say }；整個都不一樣就是 null */
  function differ(me, W, as) {
    var T = med(W), n = T.length, R = as && as !== W && shape(as), p = R && T2.pair(as, W), o = { miss: [], ext: [], wc: [], rc: [], say: '' }, bad = null, ref = R || me, z = null, pw = null, pa = null, whole = 0.76, m, i, t, a, b, a1, b1, wa, wb;
    if (p) { o.miss = T2.hot(p, 1, n); bad = T2.hot(p, 0, R.length); o.say = p.say[1] + '。'; if (o.miss.length) o.wc = [o.miss]; if (bad.length) o.rc = [pick(R, bad)]; }
    else if (R) views(W, n).forEach(function (x) { views(as, R.length).forEach(function (y) { var c = common(x, y); if (c.w && (!z || c.w > z.w || c.w === z.w && x.length + y.length > pw.length + pa.length)) { z = c; pw = x; pa = y; } }); });
    if (!p && z) { // 整塊部件對
      whole = 0.86; o.wc = z.a.map(function (i) { return range(pw[i].a, pw[i].b); }); o.miss = [].concat.apply([], o.wc); bad = [].concat.apply([], z.b.map(function (i) { return range(pa[i].a, pa[i].b); })); o.rc = z.b.map(function (i) { return R.slice(pa[i].a, pa[i].b); });
      t = z.a.map(function (i) { return word(pw[i].n); }); a = o.miss.length && box(pick(T, o.miss)); b = bad.length && box(wide(R)(pick(R, bad))); a1 = z.a.length === 1 && t[0]; b1 = z.b.length === 1 && word(pa[z.b[0]].n); wa = a && side(a1, a); wb = b && side(b1, b);
      if (z.w < n * 0.4 && z.a.length > 1) return null; /* 一樣的太少：拼回去比較好 */ if (z.a.length === 2 && t[0] && t[1]) o.say = b ? t[0] + '和' + t[1] + '，兩塊不一樣。' : '少了' + t[0] + '和' + t[1] + '。'; else if (!a) o.say = b1 ? '不用寫' + b1 + '。' : wb + '多了一塊。'; else if (!b) o.say = wa + '少了' + (a1 || '一塊') + '。'; else o.say = a1 ? wa + '是' + a1 + (b1 && wb === wa ? '，不是' + b1 : '') + '。' : blocks(o.wc.map(function (l) { return pick(T, l); })).length > 1 ? '有兩個地方不一樣。' : wa + '不一樣。';
    } else if (!p) { // 一筆一筆對
      z = pairUp(ref, T, 0.1); m = range(0, n).filter(function (j) { return !has(z.to, j); }); bad = range(0, ref.length).filter(function (i) { return z.to[i] < 0; });
      if (n - m.length < Math.max(n, ref.length) * 0.4) return null; // 對得起來的不到四成：不像，不用找碴
      if (!m.length && !bad.length) { var w = -1, at = 0; z.to.forEach(function (j, i) { if (z.c[i][j] > w) { w = z.c[i][j]; at = i; } }); m = [z.to[at]]; bad = [at]; } // 差別很小（士、土）：差最多的那一筆
      pw = T2.parts(W, n); if (m.length === 1 && !bad.length) o.say = '少了' + CALL[name(T[m[0]])] + '。'; else if (!m.length && bad.length === 1) o.say = '多了' + (CALL[name(ref[bad[0]])] || '一筆').replace('有彎的', '一筆') + '。';
      if (pw && pw.length > 1) { o.wc = pw.map(function (x) { return range(x.a, x.b); }).filter(function (l) { return l.filter(function (j) { return has(m, j); }).length > l.length * 0.4; }); if (o.wc.length) { m = [].concat.apply([], o.wc); bad = range(0, ref.length).filter(function (i) { return z.to[i] < 0 || has(m, z.to[i]); }); } } if (!o.wc.length) { m = fill(m, T); bad = fill(bad, ref); if (m.length) o.wc = blocks(m.map(function (j) { return [T[j]]; })).map(function (l) { return m.filter(function (j) { return has(l, T[j]); }); }); }
      o.miss = m; if (bad.length) o.rc = [pick(ref, bad)];
    }
    if (o.miss.length > n * whole || bad.length > ref.length * 0.8 && o.miss.length > n * 0.5 && whole < 0.8) return null;
    if (ref === me) o.ext = bad; else { z = pairUp(me, R, 0.24); o.ext = range(0, me.length).filter(function (i) { var j = z.to[i], k; if (j < 0) for (j = k = 0; k < R.length; k++) if (z.c[i][k] < z.c[i][j]) j = k; return has(bad, j); }); }
    if (o.ext.length === me.length && me.length > 2) return null; if (!o.miss.length && !o.ext.length) return null; if (!o.say) o.say = !o.miss.length ? '多了這一塊。' : blocks(pick(T, o.miss).map(function (x) { return [x]; })).length > 1 && o.wc.length !== 1 ? '有兩個地方不一樣。' : where(box(pick(T, o.miss))) + '不一樣。'; return o;
  }
  /* 孩子的字縮放到和正確的字一樣大：from 這幾筆對到 to 這幾筆，整個字一定在框裡面 */
  function fit(me, from, to) {
    var a = box(from), b = box(to), aw = a[2] - a[0], ah = a[3] - a[1], bw = b[2] - b[0], bh = b[3] - b[1], thin = aw < 8 || bw < 90, flat = ah < 8 || bh < 90, k = Math.min(30, thin && flat ? 10 : thin ? bh / ah : flat ? bw / aw : Math.sqrt(bw / aw * bh / ah)), A = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2], B = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], z, d;
    function at(p) { return [(p[0] - A[0]) * k + B[0], (p[1] - A[1]) * k + B[1]]; } function run() { return me.map(function (s) { return s.map(at); }); }
    z = box(run()); d = Math.min(1, 972 / (z[2] - z[0]), 972 / (z[3] - z[1])); k *= d; z = box(run()); B = [B[0] + Math.max(0, 26 - z[0]) - Math.max(0, z[2] - 998), B[1] + Math.max(0, 26 - z[1]) - Math.max(0, z[3] - 998)];
    return { l: run(), w: Math.max(26, Math.min(46, 3.6 * k)), qx: thin ? 1 : aw * k / bw, qy: flat ? 1 : ah * k / bh, B: B, C: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] };
  }
  /* 要點的地方分成幾塊：靠在一起的算同一塊 */
  function blocks(l) { var g = l.filter(function (x) { return x.length; }), i, j, a, b; function lap(p, q) { var w = Math.min(p[2], q[2]) - Math.max(p[0], q[0]) + 40, h = Math.min(p[3], q[3]) - Math.max(p[1], q[1]) + 40; return w > 0 && h > 0 ? w * h / Math.min((p[2] - p[0] + 40) * (p[3] - p[1] + 40), (q[2] - q[0] + 40) * (q[3] - q[1] + 40)) : 0; } for (i = 0; i < g.length; i++) for (j = i + 1; j < g.length; j++) { a = box(g[i]); b = box(g[j]); if (lap(a, b) > 0.3) { g[i] = g[i].concat(g[j]); g.splice(j, 1); i = -1; break; } } return g; }
  function look(ink, W, r) {
    var T = med(W), me = Pad.unpack(ink), n, A, f, miss, ext; if (!T || !me.length || r.poor && !r.part && !r.sure) return null; n = T.length; A = { W: W, as: r.as || '', T: T, std: P.STD[W], other: r.v === 'other', wc: [], rc: [] };
    if (A.other) { f = differ(me, W, r.as); if (!f) return null; Object.assign(A, f); f = fit(me, me, A.ext.length ? T : rest(T, A.miss)); /* 只是少了一塊：他的字放在「一樣的那一塊」的位置，空的地方就是少的 */ A.me = f.l; A.w = f.w; A.go = blocks(A.wc.map(function (l) { return pick(T, l); }).concat(A.ext.length ? [pick(A.me, A.ext)] : [])); }
    else {
      miss = (r.miss || []).filter(function (i) { return i < n; }); ext = (r.extra || []).filter(function (i) { return i < me.length; }); if (!miss.length && !ext.length || miss.length > n * 0.6 || ext.length > me.length * 0.7) return null; A.miss = miss; A.ext = ext;
      f = fit(me, rest(me, ext), rest(T, miss)); A.me = f.l; A.w = f.w; var put = function (i) { return T[i].map(function (p) { return [Math.max(16, Math.min(1008, (p[0] - f.C[0]) * f.qx + f.B[0])), Math.max(16, Math.min(1008, (p[1] - f.C[1]) * f.qy + f.B[1]))]; }); }; A.hole = miss.map(put); // hole＝少的那幾筆，在孩子的字上應該在哪裡
      A.alt = miss.length !== 1 ? [] : range(0, n).filter(function (i) { var a = mid([T[i]]), b = mid([T[miss[0]]]); return i !== miss[0] && name(T[i]) === name(T[miss[0]]) && Math.hypot(a[0] - b[0], a[1] - b[1]) < 300; }).map(put); // 平行的那幾橫、那幾點，少哪一筆很難說：他指的地方真的是空的，就算對
      A.go = blocks(pick(T, miss).concat(pick(A.me, ext)).map(function (s) { return [s]; }));
    }
    A.ok = rest(T, A.miss).concat(rest(A.me, A.ext)); return A;
  }
  X.look = look; X.touched = function () { return touched.apply(null, arguments); };
  /* 手指點的、拖的、圈的，有沒有真的碰到不一樣的那一塊：1 對、0 點在空的地方、2 圈太大、-1 不是這裡。u＝一個 px 是多少 */
  function touched(p, go, ok, u) {
    var b = box([p]), q = p[p.length - 1], all = [].concat.apply([], go), d, c, r, best = -1; if (Math.max(b[2] - b[0], b[3] - b[1]) < 18 * u) { d = hits(q, all); c = hits(q, ok); return d < 30 * u && d <= c + 5 * u ? 1 : Math.min(d, c) > 40 * u ? 0 : -1; }
    r = HW.resampleN(p, 24); if (r.filter(function (z) { d = hits(z, all); return d < 24 * u && d <= hits(z, ok) + 8 * u; }).length >= 11) return 1;
    function inn(l) { var t = 0, k = 0; l.forEach(function (s) { HW.resampleN(s, 7).forEach(function (z) { t++; if (inside(z, p) || near(z, p) < 12 * u) k++; }); }); return t ? k / t : 0; }
    function iou(g) { var a = box(g), w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]), i = w > 0 && h > 0 ? w * h : 0; return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i || 1); }
    c = inn(ok); go.forEach(function (g) { if (inn(g) >= 0.6) best = Math.max(best, c <= 0.5 || iou(g) > 0.5 ? 1 : 0); }); return best === 0 ? 2 : best;
  }
  function name(s) { // 這一筆叫什麼（標準字形的中線）
    var a = s[0], b = s[s.length - 1], L = 0, i, dx = b[0] - a[0], dy = b[1] - a[1]; for (i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); var d = Math.hypot(dx, dy);
    if (d < L * 0.86) return '鉤'; var g = Math.atan2(dy, dx) * 180 / Math.PI; if (L < 235 && g >= 22 && g < 72) return '點'; return g > -35 && g < 22 ? '橫' : g >= 22 && g < 70 ? '捺' : g >= 70 && g < 101 ? '豎' : '撇';
  }
  var CALL = { '點': '一點', '橫': '一橫', '豎': '一豎', '撇': '一撇', '捺': '一捺', '鉤': '有彎的' }, TS = '<svg viewBox="-40 -40 1104 1104" class="spS">', FLIP = ' transform="scale(1,-1) translate(0,-900)"';
  function mine(A, id) { return '<g id="' + id + '" class="mi" style="stroke-width:' + A.w.toFixed(0) + '">' + A.me.map(function (s, i) { return '<path d="' + Pad.path(s) + '" data-m="' + i + '"' + (has(A.ext, i) ? ' class="x"' : '') + '/>'; }).join('') + '</g>'; }
  function right(A, id) { return '<g id="' + id + '" class="ri"><g' + FLIP + '>' + A.std.strokes.map(function (d, i) { return '<path d="' + d + '" data-t="' + i + '"' + (has(A.miss, i) ? ' class="x"' : '') + '/>'; }).join('') + '</g></g>'; }
  function real(c, hi) { return '<g class="ri"><g' + FLIP + '>' + P.STD[c].strokes.map(function (d, i) { return '<path d="' + d + '"' + (has(hi || [], i) ? ' class="x"' : '') + '/>'; }).join('') + '</g></g>'; }
  function piece(l, cls) { var b = box(l), m = Math.max(b[2] - b[0], b[3] - b[1], 1e-3), z = m * 1.34; return '<svg class="spPc' + (cls ? ' ' + cls : '') + '" viewBox="' + [(b[0] + b[2] - z) / 2, (b[1] + b[3] - z) / 2, z, z].map(function (v) { return v.toFixed(2); }).join(' ') + '"><g style="stroke-width:' + (z * 0.085).toFixed(2) + '">' + l.map(function (s) { return '<path d="' + Pad.path(s.length > 1 ? s : [s[0], [s[0][0] + z * 0.02, s[0][1]]]) + '"/>'; }).join('') + '</g></svg>'; }
  function mix(l, seed) { var o = l.slice(), i, j, t; for (i = o.length - 1; i > 0; i--) { seed = (seed * 48271 + 11) % 2147483647; j = seed % (i + 1); t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  function salt(c) { return G.today * 131 + c.charCodeAt(0) * 7 + now.no * 17 + 1; }

  /* ---------- 一局：板子上的共同部分 ---------- */
  /* o：{ html, talk, tag, s 科目, id 卡片, count:false 不算找碴, show(g) 找到以後的演出, light(g) 亮出來, auto(g) 自動檢查用：做對的那一下, hint 點錯時說的話, end 一句話（12 字以內）, next() 有放就自己往下走 } */
  function game(body, kind, o) {
    var g = { body: body, tries: 0, over: false, lit: false, o: o, quick: now.no > 2 }, L = X.level(D.hit), old = [].slice.call(body.children).filter(function (x) { return x.tagName !== 'H3'; }), st = body.parentNode.querySelector('.stage'), pn = body.closest('.pnBg'), yes = body.querySelector('.yes'), hint; now.last = kind; now.used[kind] = now.no; now.own = false; body.setAttribute('data-spot', kind);
    old.forEach(function (x) { x.setAttribute('data-was', x.style.display); x.style.display = 'none'; }); if (pn) pn.classList.add('spOn'); g.stage = st; g.talk = function (t) { say(st, t); }; g.talk(o.talk);
    g.el = el('<div class="sp k-' + kind + '"><div class="spG" data-next="1">' + o.html + '</div><p class="spM" aria-live="polite"></p><div class="spF"><span class="spL">' + (o.count === false ? '' : '<i>' + badge(L.i) + '</i><b>' + L.n + '</b><em>' + pips() + '</em>') + '</span><button type="button" class="yes spH" hidden>亮給我看</button></div></div>'); body.appendChild(g.el); hint = $('.spH', g.el); hint.onclick = function () { g.light(); };
    $('.spG', g.el).onclick = function (e) { if (e.isTrusted || g.over) return; if (!g.tries) g.miss(); else if (!g.lit) g.light(); else o.auto(g); }; /* 自動檢查按的（不是手指）：先錯一次、亮出來、再點對 */
    g.say = function (t) { var m = $('.spM', g.el); m.innerHTML = t; if (t) F.bump(m, 1.06); };
    g.miss = function (at, t) { // 找錯地方：不扣東西；找錯一次以後可以請人亮出來，找錯三次就自己亮
      if (g.over) return; g.tries++; F.snd('huh'); if (at) { var c = el('<i class="spNo">' + badge(0) + '</i>'), r = g.el.getBoundingClientRect(); c.style.left = at[0] - r.left + 'px'; c.style.top = at[1] - r.top + 'px'; g.el.appendChild(c); F.shake(c.firstChild, 14); setTimeout(function () { c.remove(); }, 520); }
      if (g.lit) { g.say('點亮亮的地方！'); return; } if (g.tries >= 3) { g.light(); return; } hint.hidden = false; g.say(t || o.hint || '這裡一樣。再找一次！');
    };
    g.light = function () { if (g.over || g.lit) return; g.lit = true; hint.hidden = true; g.el.classList.add('spLit'); F.snd('pop'); if (o.light) o.light(g); g.say(o.lit || '亮亮的地方，自己點一下！'); };
    g.win = async function () {
      if (g.over) return; g.over = true; var first = !g.lit && !g.tries, own = !g.lit; hint.hidden = true; g.el.classList.add('spGot'); g.say(''); await o.show(g); if (!g.el.isConnected) return;
      if (o.count !== false && own) { D.n++; now.n++; now.own = true; if (first) { D.hit++; now.hit++; star(g, L); } } if (o.count === false) now.own = own; if (o.id) D.at[o.id] = G.today; if (o.tag) { D.log.push([G.today, o.s, o.tag]); if (D.log.length > 60) D.log.shift(); } G.save();
      if (st) { var me = $('.me', st); F.snd('squeak'); G.anim(me, [{ transform: 'none' }, { transform: 'translateY(-22px) scale(.94,1.1)' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 380 }); } g.talk(o.count === false ? '拼好了！記住我的樣子。' : g.lit ? '就是這裡！記住喔。' : first ? '一次就點中！好眼力！' : '找到了，就是這裡！');
      if (o.next) { await wait(620); if (g.el.isConnected) { g.el.remove(); o.next(); } return; }
      now.after = o.end || o.han ? { say: o.end || '', han: o.han || '', hi: o.hi || [], quick: g.quick } : null; await wait(g.quick ? 260 : 620); if (!g.el.isConnected) return; if (pn) pn.classList.remove('spOn'); press(yes);
    };
    return g;
  }
  function press(yes) { for (var n = 0; yes && yes.isConnected && n < 8; n++) yes.click(); } // 不用按「下一步」：原本的按鈕自己往下走
  function say(st, t) { var e = st && $('.talk', st); if (e) { e.innerHTML = t; G.anim(e, [{ transform: 'scale(.8)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 200 }); } }
  function star(g, was) { var L = X.level(D.hit), e = $('.spL', g.el); if (!e) return; $('em', e).innerHTML = pips(); F.bump($('i', e), 1.5); F.snd('coin'); if (L.i > was.i) { now.up = L.n; $('i', e).innerHTML = badge(L.i); $('b', e).textContent = L.n; e.classList.add('up'); F.snd('crown'); var a = F.at(e); F.burst(a[0], a[1], { n: 14, spread: 90 }); F.text(a[0] + 40, a[1] - 14, '升「' + L.n + '」！', { size: 27, color: '#c98a10', ms: 1500 }); } }
  function pt(svg, e) { var m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; } function px(svg, n) { return n / svg.getScreenCTM().a; }
  function toPx(svg, p) { var m = svg.getScreenCTM(); return [p[0] * m.a + m.e, p[1] * m.d + m.f]; }
  function mid(l) { var b = box(l); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }
  function zone(svg, go) { go.forEach(function (l) { var b = box(l), m = 46; svg.insertAdjacentHTML('afterbegin', '<rect class="zone" x="' + Math.max(-26, b[0] - m).toFixed(0) + '" y="' + Math.max(-26, b[1] - m).toFixed(0) + '" width="' + (Math.min(1050, b[2] + m) - Math.max(-26, b[0] - m)).toFixed(0) + '" height="' + (Math.min(1050, b[3] + m) - Math.max(-26, b[1] - m)).toFixed(0) + '" rx="70"/>'); }); }
  function unzone(r) { $$('.zone', r).forEach(function (z) { z.remove(); }); }
  /* 手指在格子上：點一下、拖過去、圈起來都可以。done(走過的點, e)；down(p, e) 回傳 true＝這一下已經處理好了 */
  function feel(w, s, live, done, down, move) {
    var l = null, id = null, tr = null; function off() { if (tr) { var t = tr; tr = null; G.anim(t, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).then(function () { t.remove(); }); } l = null; id = null; }
    w.onpointerdown = function (e) { if (!live() || l) return; e.preventDefault(); id = e.pointerId; try { w.setPointerCapture(id); } catch (x) {} var p = pt(s, e); if (down && down(p, e)) return; l = [p]; };
    w.onpointermove = function (e) { if (!l || e.pointerId !== id) return; if (!live()) return off(); var p = pt(s, e), q = l[l.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < px(s, 3)) return; l.push(p); if (move) return move(p, e); if (!tr) { tr = document.createElementNS('http://www.w3.org/2000/svg', 'path'); tr.setAttribute('class', 'spTr'); s.appendChild(tr); } tr.setAttribute('d', Pad.path(l)); };
    w.onpointerup = function (e) { if (!l || e.pointerId !== id) return; var p = l; off(); if (live()) done(p, e); }; w.onpointercancel = off;
  }
  /* 已經亮出來了：黃框裡面點哪裡都算（不用剛好點在筆畫上） */
  function lit(g, s, p) { var q = p[p.length - 1]; return g.lit && $$('.zone', s).some(function (z) { var x = +z.getAttribute('x'), y = +z.getAttribute('y'); return q[0] >= x && q[1] >= y && q[0] <= x + +z.getAttribute('width') && q[1] <= y + +z.getAttribute('height'); }); }
  function judge(g, s, go, ok, e, p) { var v = lit(g, s, p) ? 1 : touched(p, go, ok, px(s, 1)); if (v === 1) g.win(); else if (!v) g.say('點在字上面喔！'); else if (v === 2) g.say('圈小一點，只圈不一樣的！'); else g.miss([e.clientX, e.clientY]); }
  /* 正確的那幾筆飛過來，「喀」一聲裝上去 */
  async function snap(from, to, paths, a, b, fast) {
    var w = to.getBoundingClientRect().width, n = el('<div style="width:' + w + 'px">' + TS + '<g class="ri fly"><g' + FLIP + '>' + paths.map(function (d) { return '<path d="' + d + '" class="x"/>'; }).join('') + '</g></g></svg></div>'), A = F.at(from), B = F.at(to), k = to.getBoundingClientRect().width / 1104; if (!F.calm) { F.snd('swish'); await F.fly(n, A, [B[0] + (b[0] - a[0]) * k, B[1] + (b[1] - a[1]) * k], { ms: fast ? 260 : 440, arc: 70 }); } F.snd('stamp'); var p = toPx(to, b); F.burst(p[0], p[1], { n: 10, spread: 70, colors: ['#ffc93c', '#fff', '#2563c9'] });
  }
  /* 錯的那一塊掉下去、對的裝上來：svg 裡要有 mine 和 right 兩層 */
  async function swap(g, s, A, from) {
    var w = s.parentNode, x = $$('.mi .x', s), fast = g.quick; unzone(s); w.classList.remove('see'); w.classList.add('stop'); x.forEach(function (p) { p.classList.add('red'); }); await wait(fast ? 60 : 240); F.snd('squeak');
    x.forEach(function (p, i) { G.anim(p, [{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (i % 2 ? 60 : -50) + 'px,760px) rotate(' + (i % 2 ? 14 : -12) + 'deg)', opacity: 0 }], { duration: fast ? 260 : 420, delay: i * 18, easing: 'ease-in', fill: 'forwards' }); if (F.calm) p.style.opacity = 0; }); await wait(fast ? 160 : 280); if (!s.isConnected) return;
    var q = toPx(s, [512, 512]); if (A.miss.length) await snap(from || [q[0], q[1] - 210], s, A.miss.map(function (i) { return A.std.strokes[i]; }), from ? mid(pick(A.T, A.miss)) : [512, 512], from ? mid(pick(A.T, A.miss)) : [512, 512], fast); w.classList.add('done'); F.bump(s, 1.06); await wait(fast ? 160 : 420);
  }

  /* ---------- 按住比：放開看我寫的，按住看正確的。不會自己閃 ---------- */
  function peek(body, A, o) {
    var id = 'sp' + (++uid), g = game(body, 'peek', Object.assign(o, { talk: '哪裡不一樣？<br>按住比一比，再點它！', hint: '這裡一樣。再比一次！',
      html: '<div class="spC"><figure><div class="spP big spOv">' + TS + right(A, id + 'r') + mine(A, id + 'm') + '</svg></div></figure></div><div class="spHb"><b class="spNm">我寫的</b><button type="button" class="spHold"><span>按住，看正確的</span></button></div>',
      light: function () { zone(s, A.go); }, auto: function () { g.win(); }, show: function () { see(false); stop(); hold.style.display = 'none'; nm.textContent = '正確的'; nm.classList.add('ok'); return swap(g, s, A); } })), s = $('.spS', g.el), w = s.parentNode, hold = $('.spHold', g.el), nm = $('.spNm', g.el), t0 = 0, tm = null, demo = null, down = false;
    function see(v) { if (w.classList.contains('see') === v) return; w.classList.toggle('see', v); nm.textContent = v ? '正確的' : '我寫的'; nm.classList.toggle('ok', v); hold.classList.toggle('dn', v); $('span', hold).textContent = v ? '放開，看我寫的' : '按住，看正確的'; F.snd(v ? 'pop' : 'page'); }
    function stop() { if (demo) { demo.off = true; if (demo.el) { demo.el.remove(); if (!g.over) g.talk(o.talk); } demo = null; if (!down) see(false); } }
    function press1(e) { if (g.over) return; if (e && e.preventDefault) e.preventDefault(); down = true; D.demo = 1; stop(); clearTimeout(tm); t0 = Date.now(); see(true); if (e && e.pointerId != null) try { hold.setPointerCapture(e.pointerId); } catch (x) {} }
    function free() { if (!down) return; down = false; clearTimeout(tm); tm = setTimeout(function () { if (!g.over) see(false); }, Date.now() - t0 < 260 ? 900 : 0); } // 只輕輕點一下的，也讓他看得到
    hold.onpointerdown = press1; hold.onpointerup = hold.onpointercancel = free; hold.oncontextmenu = function (e) { e.preventDefault(); }; hold.onkeydown = function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press1(e); }; hold.onkeyup = free;
    feel(w, s, function () { return !g.over; }, function (p, e) { stop(); judge(g, s, A.go, A.ok, e, p); });
    if (!D.demo) (async function () { // 第一次：隊長跳上去按兩下給他看
      var d = demo = { off: false }; await F.wait(500); if (d.off || !g.el.isConnected) return; d.el = el('<i class="spCap">' + G.capSvg({ mood: 'happy' }) + '</i>'); hold.parentNode.appendChild(d.el); g.talk('我示範！按住看正確的，<br>放開看你寫的。');
      for (var i = 0; i < 2; i++) { G.anim(d.el, [{ transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 200, easing: 'ease-in' }); await F.wait(200); if (d.off) return; see(true); await F.wait(1000); if (d.off || !g.el.isConnected) return; see(false); D.demo = 1; G.save(); await F.wait(800); if (d.off || !g.el.isConnected) return; } d.el.remove(); demo = null; g.talk('換你！哪裡不一樣？<br>找到就點它！');
    })(); return g;
  }

  /* ---------- 少一筆：放大鏡找洞 ---------- */
  function few(body, A, o) {
    var id = 'sp' + (++uid), c = mid(A.hole), one = A.miss.length === 1, rt = pick(A.T, A.miss), g = game(body, 'few', Object.assign(o, { talk: '我少了' + (one ? '一筆' : '幾筆') + '！<br>洞在哪裡？點它！', hint: '這裡沒有少。再找一次！', html: '<div class="spC"><figure><div class="spP me">' + TS + mine(A, id + 'm') + '</svg></div><figcaption>我寫的</figcaption></figure><figure><div class="spP">' + TS + right(A, id + 'r') + '</svg></div><figcaption>正確的</figcaption></figure></div>',
      light: function () { zone(s[0], blocks(A.hole.map(function (x) { return [x]; }))); zone(s[1], blocks(rt.map(function (x) { return [x]; }))); }, auto: function () { g.win(); },
      show: async function () { off(); unzone(g.el); s[1].classList.add('lit'); await wait(g.quick ? 60 : 200); await snap(s[1], s[0], A.miss.map(function (i) { return A.std.strokes[i]; }), mid(rt), c, g.quick); if (!s[0].isConnected) return; $('.mi', s[0]).insertAdjacentHTML('beforeend', A.hole.map(function (h) { return '<path class="new" d="' + Pad.path(h) + '"/>'; }).join('')); $$('.mi .x', s[0]).forEach(function (x) { x.style.opacity = 0; }); F.bump(s[0], 1.06); await wait(260); } })), s = $$('.spS', g.el), lens = null;
    function off() { if (lens) lens.forEach(function (l) { l.remove(); }); lens = null; }
    function move(p) { var q = 125; if (!lens) lens = s.map(function (v, i) { var l = el('<i class="lens"><svg></svg></i>'), c = $('#' + id + (i ? 'r' : 'm'), v).cloneNode(true); c.removeAttribute('id'); l.firstChild.appendChild(c); v.parentNode.appendChild(l); return l; }); lens.forEach(function (l, i) { var w = s[i].getBoundingClientRect().width; l.style.left = (p[0] + 40) / 1104 * w + 'px'; l.style.top = (p[1] + 40) / 1104 * w + 'px'; l.firstChild.setAttribute('viewBox', (p[0] - q) + ' ' + (p[1] - q) + ' ' + q * 2 + ' ' + q * 2); }); }
    s.forEach(function (v, k) { var go = k ? rt.map(function (x) { return [x]; }) : A.hole.map(function (x) { return [x]; }), ok = k ? rest(A.T, A.miss) : A.me; feel(v.parentNode, v, function () { return !g.over; }, function (p, e) {
      off(); if (lit(g, v, p)) return g.win(); var u = px(v, 1), q = p[p.length - 1], all = [].concat.apply([], go), d = hits(q, all), n = hits(q, ok), b = box([p]); if (d < Math.min(150, 26 * u) && (k ? d <= n + 10 * u : d <= n + 24 * u) || !k && n > 13 * u && hits(q, A.alt) < 18 * u || Math.max(b[2] - b[0], b[3] - b[1]) > 18 * u && touched(p, go, ok, u) > 0) return g.win();
      if (Math.max(b[2] - b[0], b[3] - b[1]) > 60 * u) { g.say('找到洞，就點它！'); return; } /* 拿著放大鏡到處看，不算找錯 */ g.miss([e.clientX, e.clientY]); }, function (p) { F.snd('pop'); move(p); }, move); }); return g;
  }
  /* ---------- 多一筆：抓住多的那一根，拔掉 ---------- */
  function many(body, A, o) {
    var id = 'sp' + (++uid), one = A.ext.length === 1, xs = pick(A.me, A.ext), g = game(body, 'many', Object.assign(o, { talk: '有' + (one ? '一筆' : '幾筆') + '是多的，好重……<br>抓住它，拔掉！', hint: '這一筆有用，不能拔！', html: '<div class="spC"><figure><div class="spP me">' + TS + mine(A, id + 'm') + '</svg></div><figcaption>我寫的</figcaption></figure><figure><div class="spP no">' + TS + right(A, id + 'r') + '</svg></div><figcaption>正確的</figcaption></figure></div>',
      light: function () { zone(s, blocks(xs.map(function (x) { return [x]; }))); }, auto: function () { g.win(); },
      show: async function () { unzone(g.el); var x = $$('.mi .x', s), a = toPx(s, [512, 512]), foe = g.stage && $('.foe', g.stage); x.forEach(function (p) { p.classList.add('red'); }); F.snd('cork'); await wait(g.quick ? 60 : 200); if (!s.isConnected) return; var n = el('<div style="width:' + s.getBoundingClientRect().width + 'px">' + TS + '<g class="mi" style="stroke-width:' + A.w.toFixed(0) + '">' + xs.map(function (q) { return '<path class="x red" d="' + Pad.path(q) + '"/>'; }).join('') + '</g></svg></div>'); x.forEach(function (p) { p.style.opacity = 0; }); F.snd('swish'); await F.fly(n, a, foe || [a[0] + 200, a[1] - 300], { ms: g.quick ? 300 : 460, arc: 120, spin: 560, scale: 0.35 }); if (foe) { F.snd('hit'); F.shake(foe, 9); } if (A.miss.length) $('.mi', s).insertAdjacentHTML('beforeend', A.hole.map(function (h) { return '<path class="new" d="' + Pad.path(h) + '"/>'; }).join('')); F.bump(s, 1.06); await wait(160); } })), s = $('.spS', g.el), ok = rest(A.me, A.ext);
    feel(s.parentNode, s, function () { return !g.over; }, function (p, e) { var v = lit(g, s, p) ? 1 : touched(p, xs.map(function (x) { return [x]; }), ok, px(s, 1)); if (v > 0) return g.win(); if (!v) return g.say('點在字上面喔！'); var b = -1, m = 1e9; A.me.forEach(function (q, i) { var d = near(p[p.length - 1], q); if (d < m) { m = d; b = i; } }); var x = $('[data-m="' + b + '"]', s); G.anim(x, [0, 26, -22, 14, 0].map(function (k) { return { transform: 'translate(' + k + 'px,' + -Math.abs(k) + 'px)' }; }), { duration: 340 }); g.miss([e.clientX, e.clientY]); },
      function (p) { if (hits(p, xs) < px(s, 16) && hits(p, xs) <= hits(p, ok)) { g.win(); return true; } }); return g;
  }

  /* ---------- 選飛鏢：三塊裡面選一塊射上去 ---------- */
  function dart(body, o, svg, talk, l, seed, show) { // l：[{ st 筆畫, y 這是對的 }…]
    var g = game(body, 'dart', Object.assign(o, { talk: talk, hint: '不是這一塊。再選一塊！', lit: '亮亮的那一支，射上去！', html: '<div class="spC"><figure><div class="spP mid spOv">' + svg + '</div></figure></div><div class="spDs">' + mix(l, seed).map(function (x) { return '<button type="button"' + (x.y ? ' data-y="1"' : '') + ' aria-label="一塊">' + piece(x.st) + '</button>'; }).join('') + '</div>', light: function () { y.classList.add('hot'); }, auto: function () { g.win(); },
      show: async function () { $$('.spDs button', g.el).forEach(function (b) { if (b !== y) b.disabled = true; }); y.classList.add('hit'); await show(g, y); } })), y = $('[data-y]', g.el); $$('.spDs button', g.el).forEach(function (b) { b.onclick = function () { if (g.over || b.disabled) return; if (b.hasAttribute('data-y')) { y = b; return g.win(); } b.disabled = true; F.shake(b, 8); g.miss(); }; }); return g;
  }
  var POOL = '氵汽 扌拆 亻仰 木板 禾程 女姐 日晴 目睛 言試 口哄 土坡 辶近 火煙 月胖 貝賑 又支 力功 子存 示票 衤初 礻福 石碎 足跳 彳彷 糹紅 金鈴 艹芒 宀宣 廾算 阝陶'.split(' ');
  function others(W, as, no) { // 別的字的部件：先拿寫成的那個字、再拿很像的字、最後才拿常見的部首
    var o = [], seen = no.slice(); function add(c, only) { var R = shape(c), p = R && T2.parts(c, R.length); if (p) p.forEach(function (x) { if (x.b - x.a < 2 || has(seen, x.n) || only && x.n !== only) return; seen.push(x.n); o.push({ n: x.n, st: R.slice(x.a, x.b) }); }); }
    ((as || '') + root.Twins.of(W)).split('').forEach(function (c) { if (c !== W && T2.has(c)) add(c); }); mix(POOL, salt(W)).forEach(function (x) { add(x[1], x[0]); }); return o;
  }
  function dartPart(body, A, o) { // 寫成別的字：錯的那一塊已經紅了，自己選對的那一塊
    var c = A.wc.slice().sort(function (a, b) { return b.length - a.length; })[0], id = 'sp' + (++uid), l, nm = (T2.parts(A.W, A.T.length) || []).map(function (x) { return x.n; }); if (!c || !A.rc.length || c.length < 2) return null; var two = A.wc.filter(function (x) { return x.length > 1; }).slice(0, 2); if (two.length < 2) two = [c]; /* 兩塊都不一樣（漱→嫩）：兩塊都是我的，選到哪一塊都對 */ l = two.map(function (x) { return { st: pick(A.T, x), y: 1 }; }); var ap = T2.parts(A.as, (shape(A.as) || []).length) || [], N = two.length + 2; others(A.W, '', nm).some(function (x) { if (ap.some(function (z) { return z.n === x.n; })) return false; l.push({ st: x.st }); return l.length >= N; }); if (l.length < N) l.push({ st: A.rc.slice().sort(function (a, b) { return b.length - a.length; })[0] }); /* 紅紅的那一塊已經說錯了，別的不夠才拿來湊 */ if (l.length < 3) return null;
    return dart(body, o, TS + right(A, id + 'r') + mine(A, id + 'm').replace('class="mi"', 'class="mi bad"') + '</svg>', two.length > 1 ? '紅紅的兩塊都要換。<br>哪一塊是我的？' : '紅紅的那一塊錯了。<br>哪一塊才對？', l, salt(A.W), async function (g, y) { var s = $('.spS', g.el); await swap(g, s, A, y); });
  }
  function dartOne(body, A, o) { // 少一筆：少的是哪一筆
    var i = A.miss[0], t = name(A.T[i]), id = 'sp' + (++uid), l = [{ st: [A.T[i]], y: 1 }], seen = [t], c = mid(A.hole), rt = pick(A.T, A.miss); if (A.miss.length > 1 || t === '鉤') return null; A.T.forEach(function (s, k) { var n = name(s); if (l.length < 3 && k !== i && !has(seen, n) && n !== '鉤') { seen.push(n); l.push({ st: [s] }); } });
    [['橫', [[300, 512], [724, 500]]], ['豎', [[512, 300], [512, 724]]], ['撇', [[640, 300], [560, 540], [380, 724]]], ['點', [[430, 430], [560, 580]]]].forEach(function (x) { if (l.length < 3 && !has(seen, x[0])) { seen.push(x[0]); l.push({ st: [x[1]] }); } });
    return dart(body, o, TS + right(A, id + 'r') + mine(A, id + 'm') + '</svg>', '我少了一筆！<br>少的是哪一筆？', l, salt(A.W), async function (g, y) { var s = $('.spS', g.el), w = s.parentNode; await snap(y, s, A.miss.map(function (i) { return A.std.strokes[i]; }), mid(rt), c, g.quick); if (!s.isConnected) return; w.classList.add('done'); F.bump(s, 1.06); await wait(g.quick ? 160 : 420); });
  }

  /* ---------- 拼回去：部件照筆順放，混進別的字的部件。拆不乾淨的字不拼（回傳 null） ---------- */
  function build(body, parts, tray, frame, put, o) { // parts：照順序的名字；tray：[{ n 名字, h 圖 }]
    var k = 0, busy = false, g = game(body, 'build', Object.assign(o, { count: false, hint: '這一塊不是他的。', lit: '亮亮的那一塊，放上去！', html: '<div class="spC bd">' + frame + '<div class="spT n' + tray.length + '">' + tray.map(function (x, i) { return '<button type="button" data-p="' + i + '" aria-label="一塊">' + x.h + '</button>'; }).join('') + '</div></div>', light: glow, auto: function () { go(want()); }, show: async function () { while (k < parts.length && g.el.isConnected) await one(want()); await wait(g.quick ? 120 : 360); } }));
    function want() { return $$('[data-p]', g.el).filter(function (b) { return !b.classList.contains('used') && tray[+b.getAttribute('data-p')].n === parts[k]; })[0]; } function glow() { $$('.hot', g.el).forEach(function (x) { x.classList.remove('hot'); }); var b = g.lit && k < parts.length && want(); if (b) b.classList.add('hot'); }
    async function one(b) { var i = k++, n = b.firstElementChild.cloneNode(true), d = el('<div style="width:' + b.offsetWidth + 'px"></div>'); d.appendChild(n); b.classList.add('used'); b.classList.remove('hot'); if (!F.calm) await F.fly(d, b, $('.spP', g.el), { ms: g.quick ? 160 : 230, arc: 30, scale: 1.6 }); if (!g.el.isConnected) return; put(g, i); F.snd('stamp'); }
    async function go(b) { if (g.over || busy || !b || b.classList.contains('used')) return; var n = tray[+b.getAttribute('data-p')].n; if (n !== parts[k]) { F.shake(b, 9); g.miss(null, has(parts.slice(k), n) ? '先寫的先放。' : '這一塊不是他的。'); return; } g.say(''); if (k === parts.length - 1) return g.win(); busy = true; await one(b); busy = false; glow(); }
    $$('[data-p]', g.el).forEach(function (b) { b.onclick = function () { go(b); }; }); return g;
  }
  function jig(body, W, as, o) {
    var T = med(W), std = P.STD[W], n = T.length, p = T2.parts(W, n), l; if (!p || p.length < 2 || p.some(function (x, i) { return has(['𢦏', '弋', '囗', '衣'], x.n); })) return null; l = p.map(function (x) { return { n: x.n, st: T.slice(x.a, x.b) }; }); others(W, as, p.map(function (x) { return x.n; })).slice(0, Math.max(5 - l.length, 2)).forEach(function (x) { l.push(x); }); if (l.length < 5) return null; l = l.slice(0, 8); function gs(a, cl) { return '<g class="ri ' + cl + '"><g' + FLIP + '>' + a.map(function (d, i) { return '<path d="' + d + '" style="animation-delay:' + i * 40 + 'ms"/>'; }).join('') + '</g></g>'; }
    return build(body, p.map(function (x) { return x.n; }), mix(l, salt(W)).map(function (x) { return { n: x.n, h: piece(x.st) }; }), '<div class="spP mid">' + TS + gs(std.strokes, 'pale') + '</svg></div>', function (g, i) { $$('.spP .pop', g.el).forEach(function (x) { x.classList.add('was'); }); $('.spP .spS', g.el).insertAdjacentHTML('beforeend', gs(std.strokes.slice(p[i].a, p[i].b), 'pop')); }, Object.assign(o, { talk: '把我拼回來！照筆順放。<br>小心，有別人的！' }));
  }
  /* 照筆順點名：最多點五筆，前面的先寫好 */
  function order(body, W, o) {
    var T = med(W), std = P.STD[W], n = T.length, k = n > 6 ? n - 5 : 0, g; if (n < 2) return null; var k0 = k; g = game(body, 'order', Object.assign(o, { count: false, talk: '我散掉了……<br>下一筆是哪一筆？點它！', hint: '還沒輪到這一筆。', lit: '亮亮的那一筆，點一下！', html: '<div class="spC"><figure><div class="spP big">' + TS + '<g class="ri od"><g' + FLIP + '>' + std.strokes.map(function (d, i) { return '<path d="' + d + '" data-t="' + i + '"' + (i < k ? ' class="dn"' : '') + '/>'; }).join('') + '</g></g></svg></div></figure></div>', light: glow, auto: function () { step(); }, show: async function () { glow(); F.bump(s, 1.06); await wait(g.quick ? 120 : 360); } })); var s = $('.spS', g.el);
    function at(i) { return $('[data-t="' + i + '"]', s); } function glow() { $$('.hot', s).forEach(function (x) { x.classList.remove('hot'); }); if (g.lit && k < n) at(k).classList.add('hot'); }
    function step() { at(k).classList.remove('hot'); at(k).classList.add('dn', 'nw'); F.combo(k - k0); k++; g.say(''); if (k >= n) return g.win(); glow(); }
    feel(s.parentNode, s, function () { return !g.over; }, function (p, e) { var u = px(s, 1), q = p[p.length - 1], left = T.slice(k), d = left.map(function (x) { return near(q, x); }), m = Math.min.apply(null, d), r = HW.resampleN(p.length > 1 ? p : [q, q], 16), on = r.filter(function (z) { return near(z, T[k]) < 22 * u; }).length; if (d[0] < 34 * u && d[0] <= m + 8 * u || p.length > 3 && on >= 9) return step(); if (m > 40 * u) return g.say('點在灰灰的筆畫上！'); var b = at(k + d.indexOf(m)); G.anim(b, [{ transform: 'none' }, { transform: 'translate(14px,0)' }, { transform: 'translate(-14px,0)' }, { transform: 'none' }], { duration: 260 }); g.miss([e.clientX, e.clientY]); }); return g;
  }

  /* 注音 */
  var TONE = ['', 'ˊ', 'ˇ', 'ˋ', '˙'], TN = ['一聲', '二聲', '三聲', '四聲', '輕聲'], UP = [[520, 520], [330, 560], [360, 250], [640, 260], [420, 400]], GR = ['M6 14L38 14', 'M8 32L36 8', 'M6 12L20 32L38 10', 'M8 8L36 32', 'M22 20l.1 .1'];
  function toneOf(z) { var t = (String(z).match(/[ˊˇˋ˙]/) || [''])[0]; return TONE.indexOf(t); } function baseOf(z) { return String(z).replace(/[ˊˇˋ˙]/g, ''); }
  function sing(i) { var u = UP[i]; if (i === 2) { F.tone(u[0], 0, 0.16, 'triangle', 0.14, u[1]); F.tone(u[1], 0.16, 0.2, 'triangle', 0.14, 520); } else F.tone(u[0], 0, i === 4 ? 0.09 : 0.32, 'triangle', 0.14, u[1]); }
  function tone(body, it, b, as, o) {
    var bs = baseOf(b.want), t = toneOf(b.want), was = toneOf(as); function zy(i) { return P.zyHTML(i === 4 ? '˙' + bs : bs + TONE[i]); }
    var g = game(body, 'tone', Object.assign(o, { talk: '我的聲調怪怪的……<br>念念看，哪支飛鏢對？', hint: '不是這個音。再聽一次！', lit: '亮亮的那一支，射上去！', html: '<div class="spC tn"><button type="button" class="spHr" aria-label="再聽一次"><b>' + it.text.split('').map(function (c) { return c === it.c ? '<em>' + c + '</em>' : c; }).join('') + '</b><i>🔊 聽</i></button><div class="tgt"><span class="zyBig">' + zy(was) + '</span></div></div><div class="darts">' + TONE.map(function (x, i) { return '<button type="button" data-t="' + i + '"' + (i === was ? ' disabled' : '') + '><svg viewBox="0 0 44 40"><path d="' + GR[i] + '"/></svg><small>' + TN[i] + '</small></button>'; }).join('') + '</div>', end: '是' + TN[t] + '。跟著念一次！', light: function () { $('[data-t="' + t + '"]', g.el).classList.add('hot'); G.speak(it.text); }, auto: function () { g.win(); },
      show: async function () { var d = $('[data-t="' + t + '"]', g.el), z = $('.tgt', g.el), n = el('<div class="dart1">' + d.firstChild.outerHTML + '</div>'); d.classList.add('hit'); await F.fly(n, d, z, { ms: 260, arc: 24 }); if (!z.isConnected) return; F.snd('stamp'); $('.zyBig', z).innerHTML = zy(t); z.classList.add('ok'); F.shake(z, 7); sing(t); await wait(g.quick ? 120 : 380); G.speak(it.text); } }));
    $('.spHr', g.el).onclick = function () { F.bump(this, 1.06); G.speak(it.text); }; setTimeout(function () { if (g.el.isConnected && !g.over) G.speak(it.text); }, 260);
    $$('[data-t]', g.el).forEach(function (d) { d.onclick = function () { if (g.over) return; var i = +d.getAttribute('data-t'); if (i === t) return g.win(); sing(i); d.disabled = true; F.shake(d, 8); g.miss(); }; }); return g;
  }
  function syl(z) { var t = toneOf(z); return baseOf(z).split('').concat(t ? [TONE[t]] : []); }
  function lcs(a, b) { var i, j, m = [], o = { a: [], b: [] }; for (i = a.length; i >= 0; i--) { m[i] = []; for (j = b.length; j >= 0; j--) m[i][j] = i === a.length || j === b.length ? 0 : a[i] === b[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]); } i = j = 0; while (i < a.length || j < b.length) { if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; } else if (j >= b.length || i < a.length && m[i + 1][j] >= m[i][j + 1]) o.a.push(i++); else o.b.push(j++); } return o; }
  function zhuyin(body, it, b, as, o) {
    var A = syl(as), B = syl(b.want), d = lcs(A, B); if (d.a.length === A.length) return null; /* 整個都不一樣：用拼的 */ function col(l, x, c) { return '<div class="zc ' + c + '">' + l.map(function (s, i) { return '<button type="button"' + (has(x, i) ? ' data-x="1"' : '') + '>' + s + '</button>'; }).join('') + '</div>'; }
    var g = game(body, 'zy', Object.assign(o, { talk: '我念起來怪怪的……<br>哪一個不一樣？點它！', hint: '這個一樣。上下對對看！', html: '<div class="spC"><figure>' + col(A, d.a, 'me') + '<figcaption>我寫的</figcaption></figure><figure>' + col(B, d.b, 'ok') + '<figcaption>正確的</figcaption></figure></div>', end: '是' + b.want + '，念一次！', light: function () { $$('[data-x]', g.el).forEach(function (x) { x.classList.add('lt'); }); }, auto: function () { g.win(); },
      show: async function () { var m = $('.zc.me', g.el); $$('[data-x]', g.el).forEach(function (x) { x.classList.add('hot'); }); F.snd('swish'); await wait(g.quick ? 160 : 420); if (!m.isConnected) return; m.innerHTML = B.map(function (s, i) { return '<button type="button"' + (has(d.b, i) ? ' class="new"' : '') + '>' + s + '</button>'; }).join(''); F.snd('stamp'); F.bump(m, 1.1); G.speak(it.text); await wait(240); } }));
    $$('.zc button', g.el).forEach(function (x) { x.onclick = function (e) { if (g.over) return; if (x.getAttribute('data-x')) g.win(); else { F.shake(x, 7); g.miss([e.clientX, e.clientY]); } }; }); return g;
  }
  var ZN = { 'ㄅ': 'ㄆ', 'ㄆ': 'ㄅ', 'ㄇ': 'ㄈ', 'ㄈ': 'ㄇ', 'ㄉ': 'ㄌ', 'ㄊ': 'ㄉ', 'ㄋ': 'ㄌ', 'ㄌ': 'ㄋ', 'ㄍ': 'ㄎ', 'ㄎ': 'ㄍ', 'ㄏ': 'ㄈ', 'ㄐ': 'ㄑ', 'ㄑ': 'ㄍ', 'ㄒ': 'ㄙ', 'ㄓ': 'ㄗ', 'ㄔ': 'ㄘ', 'ㄕ': 'ㄙ', 'ㄖ': 'ㄌ', 'ㄗ': 'ㄓ', 'ㄘ': 'ㄔ', 'ㄙ': 'ㄕ', 'ㄧ': 'ㄩ', 'ㄨ': 'ㄡ', 'ㄩ': 'ㄧ', 'ㄚ': 'ㄛ', 'ㄛ': 'ㄡ', 'ㄜ': 'ㄛ', 'ㄝ': 'ㄟ', 'ㄞ': 'ㄟ', 'ㄟ': 'ㄝ', 'ㄠ': 'ㄡ', 'ㄡ': 'ㄛ', 'ㄢ': 'ㄤ', 'ㄣ': 'ㄥ', 'ㄤ': 'ㄢ', 'ㄥ': 'ㄣ', 'ㄦ': 'ㄥ' };
  function tate(t, c) { // 直排的語詞，超過五個字分成兩行（右邊先念）
    var n = t.length > 5 ? Math.ceil(t.length / 2) : t.length, h = '', i; for (i = 0; i < t.length; i += n) h += '<span>' + t.slice(i, i + n).split('').map(function (x) { return x === c ? '<em>' + x + '</em>' : x; }).join('') + '</span>'; return '<b class="spW">' + h + '</b>';
  }
  function zyBuild(body, it, b, o) { // 沒寫、看不出來的注音：混進很像的注音
    var B = syl(b.want), l = B.slice(); B.forEach(function (x) { var n = ZN[x] || (x === 'ˇ' ? 'ˋ' : x === 'ˋ' ? 'ˊ' : 'ˇ'); if (l.length < 6 && !has(l, n)) l.push(n); }); ['ㄧ', 'ㄢ', 'ㄨ', 'ㄠ'].forEach(function (x) { if (l.length < 5 && !has(l, x)) l.push(x); });
    return build(body, B, mix(l, salt(b.want)).map(function (s) { return { n: s, h: '<span class="spZt">' + s + '</span>' }; }), '<div class="spP mid zyP">' + tate(it.text, it.c) + '<span class="slots"></span></div>', function (g, i) { $('.slots', g.el).insertAdjacentHTML('beforeend', '<i>' + B[i] + '</i>'); if (i === B.length - 1) G.speak(it.text); }, Object.assign(o, { talk: '把我的聲音拼回來！<br>先寫哪一個？', end: '是' + b.want + '，念一次！' }));
  }

  function zyPick(body, it, b, o) { // 剛剛才拼過：換成三支飛鏢選一支
    var B = syl(b.want), l = [b.want], g; function z(a) { return has(a, '˙') ? '˙' + a.slice(0, -1).join('') : a.join(''); }
    [0, B.length - 1, 1].forEach(function (i) { var a = B.slice(); if (!a[i] || l.length > 2) return; a[i] = ZN[a[i]] || (a[i] === 'ˇ' ? 'ˋ' : a[i] === 'ˋ' ? 'ˊ' : 'ˇ'); if (!has(l, z(a))) l.push(z(a)); }); l = mix(l, salt(b.want));
    g = game(body, 'dart', Object.assign(o, { count: false, talk: '我的聲音不見了……<br>念念看，哪一支是我？', hint: '不是這個音。再念一次！', lit: '亮亮的那一支，射上去！', html: '<div class="spC bd"><div class="spP mid zyP">' + tate(it.text, it.c) + '<span class="slots"></span></div></div><div class="spDs zyD">' + l.map(function (x, i) { return '<button type="button" data-t="' + i + '"><span class="zyBig">' + P.zyHTML(x) + '</span></button>'; }).join('') + '</div>', end: '是' + b.want + '，念一次！', light: function () { me().classList.add('hot'); }, auto: function () { g.win(); },
      show: async function () { var d = me(), s = $('.slots', g.el); d.classList.remove('hot'); d.classList.add('hit'); if (!F.calm) await F.fly(el('<div class="zyFl">' + d.innerHTML + '</div>'), d, s, { ms: 240, arc: 26 }); if (!s.isConnected) return; s.innerHTML = B.map(function (x) { return '<i>' + x + '</i>'; }).join(''); F.snd('stamp'); F.shake(s, 6); G.speak(it.text); await wait(g.quick ? 200 : 420); } })); function me() { return $('[data-t="' + l.indexOf(b.want) + '"]', g.el); }
    $$('[data-t]', g.el).forEach(function (d) { d.onclick = function () { if (g.over) return; if (d === me()) return g.win(); d.disabled = true; F.shake(d, 8); g.miss(); }; }); return g;
  }
  function zyAny(body, it, b, o) { return one([['build', function () { return zyBuild(body, it, b, o); }], ['dart', function () { return zyPick(body, it, b, o); }]]); }

  /* 計算：直式排出來，自己找哪一位怪怪的 */
  function digits(body, v, as, o) {
    var s = V.steps(v, as), bad = [], sel, n; if (!V.draw || !as || !s.steps.length) return null; if (v.op === '÷') { if (as.length !== v.ans.length || as === v.ans) return null; for (n = 0; n < as.length; n++) if (as[n] !== v.ans[n]) { bad = [n]; break; } } else if (!s.as || s.as.length < 2 || !s.wrong.length) return null; else { bad = s.wrong.slice(); if (bad.length > 3 || bad.length >= s.as.length) return null; } // 整個都不對，就沒有「哪一位」可以找
    var low = bad[0], tag = v.op === '÷' || !low || !s.cols[low - 1].up ? 'calc' : v.op === '－' ? 'borrow' : 'carry', g = game(body, 'dig', Object.assign(o, { tag: tag, talk: '有一位怪怪的……<br>' + (v.op === '÷' ? '從左邊' : '從右邊') + '檢查，點出來！', hint: '這一位是對的。再檢查一次！', html: '<div class="spC dg">' + V.draw(v, s) + '</div>', end: v.op === '÷' ? '從這一步開始不一樣。' : s.cols[low].name + '不對。', light: function () { cells.forEach(function (c) { if (has(bad, c.n)) c.e.classList.add('hot'); }); }, auto: function () { g.win(); }, show: async function () { cells.forEach(function (c) { if (has(bad, c.n)) c.e.classList.add('bad'); else if (v.op !== '÷' || c.n < bad[0]) c.e.classList.add('good'); }); F.snd('circle'); await wait(g.quick ? 200 : 420); } }));
    var cells = v.op === '÷' ? as.split('').map(function (c, n) { return { n: n, e: $('[data-k="q' + n + '"]', g.el), t: c }; }) : s.as.split('').reverse().map(function (c, n) { return { n: n, e: $('[data-y="2"][data-c="' + n + '"]', g.el), t: c }; }); cells = cells.filter(function (c) { return c.e; }); $$('.vs', g.el).forEach(function (x) { x.remove(); }); cells.forEach(function (c) { c.e.className = 'dgt' + (c.e.classList.contains('dot') ? ' dot' : ''); c.e.textContent = c.t; });
    $('.vt', g.el).onclick = function (e) { if (g.over) return; var b = null, m = 1e9; cells.forEach(function (c) { var d = Math.abs(F.at(c.e)[0] - e.clientX); if (d < m) { m = d; b = c; } }); if (!b || m > 60) return; if (has(bad, b.n)) { g.win(); return; } b.e.classList.add('good'); F.shake(b.e, 5); g.miss([e.clientX, F.at(b.e)[1]]); }; return g;
  }

  /* 題目裡的字變成可以抓的：re 找到的每一段都是一塊 */
  function chips(t, re) { var h = '', i = 0; t.replace(re, function (m) { var at = arguments[arguments.length - 2], a = arguments[1] || '', w = m.slice(a.length); h += t.slice(i, at) + a + '<button type="button" class="spCh" data-w="' + w + '">' + w + '</button>'; i = at + m.length; return m; }); return h + t.slice(i); }
  function grab(body, kind, html, slots, want, o) { // want：要抓到的每一塊；slots：放到哪裡
    var left = want.slice(), g = game(body, kind, Object.assign(o, { html: '<div class="spQ">' + html + '</div><div class="spA">' + slots + '</div>', lit: '亮亮的那一塊，抓過來！', light: glow, auto: function () { chip(left[0]).click(); }, show: async function () { while (left.length && g.el.isConnected) await put(left[0]); await wait(g.quick ? 60 : 300); } })), i = 0;
    function chip(w) { return $$('.spCh', g.el).filter(function (x) { return x.getAttribute('data-w') === w && !x.classList.contains('used'); }).pop(); } function glow() { $$('.hot', g.el).forEach(function (x) { x.classList.remove('hot'); }); var c = g.lit && left.length && chip(left[0]); if (c) c.classList.add('hot'); }
    async function put(w) { left.splice(left.indexOf(w), 1); var c = chip(w), s = $$('.spSl', g.el)[i++]; if (!c || !s) return; c.classList.add('used'); g.say(''); glow(); F.snd('swish'); await F.fly(el('<b class="spCh fly">' + w + '</b>'), c, s, { ms: 320, arc: 50 }); if (!s.isConnected) return; s.textContent = w; s.classList.add('on'); F.snd('stamp'); F.bump(s, 1.2); }
    $$('.spCh', g.el).forEach(function (c) { c.onclick = function (e) { if (g.over || c.classList.contains('used')) return; var w = c.getAttribute('data-w'); if (!has(left, w)) { F.shake(c, 8); c.classList.add('no'); g.miss(e.clientX ? [e.clientX, e.clientY] : null); return; } if (left.length === 1) g.win(); else put(w); }; }); return g;
  }
  /* 有表格（價目表）的題目：表格要留著，不能擠成一長串。回傳 [表格前面的話, 表格, 後面的話] */
  function cut3(it) { var m = /^([\s\S]*?)(<table[\s\S]*?<\/table>)([\s\S]*)$/.exec(it.q); return m ? [P.plain(m[1]), m[2], P.plain(m[3])] : ['', '', P.plain(it.q)]; }
  function unit(body, it, res, o) {
    var u = it.unit, C3 = cut3(it), t = C3[2], re = new RegExp('((?:[\\d.]+|幾|多少)\\s*)(' + u + '|公分|公尺|公里|公斤|公克|公升|毫升|毫米|分鐘|小時|平方公分|平方公尺|[元個人枝張本盒包瓶天顆條隻塊位頁袋箱組排層棵朵件輛束片份杯題度歲次])', 'g'), at = t.search(new RegExp('(幾|多少)\\s*' + u)), asked = at >= 0, bad = res.boxes.map(function (b, i) { return it.boxes[i].isUnit ? b.v === 'blank' ? '' : b.as || '' : ''; }).join(''); if (!asked) return null; var h = chips(t, re), cut; if (h.indexOf('data-w="' + u + '"') < 0) return null;
    if ((h.match(/data-w="([^"]+)"/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; }).length < 2) { cut = Math.max.apply(null, ['，', '。', '？'].map(function (c) { return t.lastIndexOf(c, at); })) + 1; h = t.slice(0, cut) + chips(t.slice(cut), new RegExp('()(' + u + '|[\\u4e00-\\u9fff])', 'g')); } // 只有一塊可以抓就太簡單：最後一句每個字都可以抓
    return grab(body, 'unit', C3[0] + C3[1] + h, '答：' + it.boxes[0].want + ' ' + (bad && bad !== u ? '<s>' + bad + '</s>' : '') + '<i class="spSl"></i>', [u], Object.assign(o, { tag: 'unit', talk: '題目問的是「幾<b>什麼</b>」？<br>從題目裡抓過來給我！', hint: '看問的那一句，問的是幾什麼？', end: '題目問「幾' + u + '」。' }));
  }
  function nums(body, it, o) {
    var C3 = cut3(it), NUM = /()(\d+(?:\.\d+)?)/g, l = (String(it.expr.show).split('＝')[0].match(/[\d.]+/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; }), h = chips(C3[0], NUM) + C3[1].replace(/(<td[^>]*>)([^<]*)(<\/td>)/g, function (x, a, t, z) { var m = /^(1 \S+ )([\d.]+)( 元)$/.exec(t); return a + (m ? m[1] + chips(m[2], NUM) + m[3] : chips(t, NUM)) + z; }) + chips(C3[2], NUM); l = l.filter(function (x) { return h.indexOf('data-w="' + x + '"') >= 0; }); if (!l.length) return null;
    return grab(body, 'nums', h, '題目給的數字：' + l.map(function () { return '<i class="spSl"></i>'; }).join(' '), l, Object.assign(o, { tag: 'expr', talk: '算式就是我的滑板。<br>數字在題目裡，抓過來！', hint: '這個數字用不到。再讀一次題目！', end: '要 ＋、－、× 還是 ÷？' }));
  }
  function choose(body, it, r, o) {
    var my = +(r.as || 0), ops, g; if (!it.opts || it.opts.length < 2) return null; if (!(my >= 1 && my <= it.opts.length)) my = 0; g = game(body, 'pick', Object.assign(o, { tag: 'pick', talk: my ? '不是 ' + '①②③④'[my - 1] + '。<br>再讀一次，點出對的！' : r.v === 'blank' ? '這一題還沒寫。<br>讀一讀，點出對的！' : '看不出是幾號。<br>讀一讀，點出對的！', hint: '也不是這個。再讀一次！', lit: '亮亮的那一個，點它！', html: '<div class="qx">' + S.prompt(it, 0) + '</div>', end: '是 ' + '①②③④'[it.a] + '。寫上號碼！', light: function () { ops[it.a].classList.add('hot'); }, auto: function () { g.win(); }, show: async function () { ops.forEach(function (x, i) { x.classList.toggle('hit', i === it.a); }); F.snd('stamp'); F.bump(ops[it.a], 1.05); await wait(g.quick ? 260 : 700); } }));
    ops = $$('.op', g.el); if (ops.length !== it.opts.length) { return g; } if (my) ops[my - 1].classList.add('no'); /* 用刪的、用猜的也點得到，所以點錯過就換位置再點一次，點對了才寫號碼 */
    var box = ops[0].parentNode, again = 0, busy = false;
    async function redo() {
      busy = true; again++; $('.spH', g.el).hidden = true; ops[it.a].classList.remove('no'); ops[it.a].classList.add('hit'); F.bump(ops[it.a], 1.05); F.snd('huh'); g.say(it.ex || '是這一個。'); g.talk('是這一個。<br>看懂了嗎？'); await wait(2300); if (!g.el.isConnected || g.over) return;
      ops.forEach(function (x) { x.classList.remove('no', 'hit', 'hot'); }); var l = ops.slice(), was = [].indexOf.call(box.children, ops[it.a]), i, j, t, n = 0; do { for (i = l.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } } while (l.indexOf(ops[it.a]) === was && ++n < 20);
      l.forEach(function (x) { box.appendChild(x); }); g.el.classList.add('spMix'); F.snd('swish'); g.say(''); g.talk('換位置了！<br>再點一次對的。'); busy = false;
    }
    ops.forEach(function (x, i) { x.setAttribute('role', 'button'); x.onclick = function (e) {
      if (g.over || busy || x.classList.contains('no')) return;
      if (i === it.a) { if (!again && (g.tries || g.lit)) return redo(); ops.forEach(function (y) { box.appendChild(y); }); g.el.classList.remove('spMix'); return g.win(); }
      F.shake(x, 7); if (again) { if (again > 4) return ops.forEach(function (y, n) { y.classList.toggle('hot', n === it.a); }); return redo(); } x.classList.add('no'); g.miss([e.clientX, e.clientY]); }; }); return g;
  }
  function ring(body, it, o) {
    var g = game(body, 'ring', Object.assign(o, { tag: 'ring', talk: '字寫對了！可是圈錯了。<br>真正的錯字是哪個？', hint: '這個字沒有錯。念念看！', html: '<p class="spQ spR">' + it.parts.map(function (c, i) { return '<button type="button" class="spCh" data-i="' + i + '">' + c + '</button>'; }).join('') + '</p>', end: '錯的字是「' + it.wrong + '」。', light: function () { $('[data-i="' + it.bad + '"]', g.el).classList.add('hot'); }, auto: function () { g.win(); }, show: async function () { var c = $('[data-i="' + it.bad + '"]', g.el); c.insertAdjacentHTML('beforeend', S.pen('circle')); F.snd('circle'); await wait(g.quick ? 260 : 520); } }));
    $$('.spCh', g.el).forEach(function (c) { c.onclick = function (e) { if (g.over) return; if (+c.getAttribute('data-i') === it.bad) g.win(); else { F.shake(c, 8); g.miss([e.clientX, e.clientY]); } }; }); return g;
  }

  /* ---------- 寫成另一個真的字：兩個字各舉一個牌子 ---------- */
  function plate(w, c) { return '<u class="spSg">' + w.replace('＿', '<b>' + c + '</b>') + '</u>'; }
  function clean(T, hi, cls) { return '<g class="mi ' + (cls || '') + '" style="stroke-width:58">' + T.map(function (s, i) { return '<path d="' + Pad.path(s) + '"' + (has(hi, i) ? ' class="x"' : '') + '/>'; }).join('') + '</g>'; }
  function same(R) { var b = box(R), k = 900 / Math.max(b[2] - b[0], b[3] - b[1]); return R.map(function (s) { return s.map(function (p) { return [(p[0] - (b[0] + b[2]) / 2) * k + 512, (p[1] - (b[1] + b[3]) / 2) * k + 512]; }); }); }
  function tidy() { // 上一位「歸隊」的牌子移到上面（橫的放到旁邊）、「補回幾分」淡掉：不要蓋住要點、要寫的地方
    $$('.lvup').forEach(function (x) { x.style.top = '68px'; if (root.innerWidth >= 1000) x.style.left = '6px'; }); $$('#fxLayer > div').forEach(function (x) { if (/^補回/.test(x.textContent)) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); });
  }
  function twins(q, res, o, p) {
    tidy(); var it = q.it, W = p.ch[1], a0 = shape(p.ch[0]), T = [same(a0), same(med(W))], hot = [T2.hot(p, 0, a0.length), T2.hot(p, 1, T[1].length)], pn = S.panel({ cls: 'fixer spTw' + (o.cls ? ' ' + o.cls : '') }), body = pn.body, tries = 0, quick = now.no > 2, st, m2; q.badBox = 0; q.fixWork = null; q.fixInks = null; if (o.stage) o.stage(pn);
    st = $('.stage', pn.el); if (st) { m2 = el('<span class="me spMe2">' + Crew.ghost({ mood: 'idle' }) + '</span>'); st.classList.add('spTs'); st.insertBefore(m2, st.firstChild); $('.me:not(.spMe2)', st).insertAdjacentHTML('afterend', ''); }
    function zy(i) { var c = p.ch[i]; return plate(p.w[i], c); }
    return new Promise(function (ok) {
      function find() {
        body.innerHTML = '<h3>' + (o.title || '訂正') + '</h3><div class="btns"><button type="button" class="yes"></button></div>'; if (o.onStep) o.onStep('look', body, res.boxes[0]); $('.yes', body).onclick = write;
        var g = game(body, 'twin', { s: q.s || G.cur && G.cur.s, id: it.id, tag: 'other', han: '', talk: '寫成 ' + p.ch[0] + ' 了！它有自己的詞。<br>哪裡不一樣？點它！', hint: '這裡一樣。再找一次！', html: '<div class="spC spTwo">' + [0, 1].map(function (i) { return '<figure><figcaption>' + zy(i) + '</figcaption><div class="spP">' + TS + clean(T[i], hot[i]) + '</svg></div><p class="spSy">' + (i ? '正確的' : '我寫成的') + '</p></figure>'; }).join('') + '</div>',
          light: function () { s.forEach(function (v, i) { if (hot[i].length) zone(v, [pick(T[i], hot[i])]); }); }, auto: function () { g.win(); },
          show: async function () { unzone(g.el); s.forEach(function (v, i) { v.parentNode.classList.add('only', i ? 'b' : 'a'); $$('.spSy', g.el)[i].textContent = p.say[i]; }); F.snd('stamp'); var c = F.at(s[1]); F.burst(c[0], c[1], { n: 10, spread: 90, colors: ['#ffc93c', '#fff', '#2563c9'] }); s.forEach(function (v) { F.bump(v, 1.06); }); await wait(quick ? 700 : 1500); } }), s = $$('.spS', g.el);
        s.forEach(function (v, i) { var go = hot[i].length ? [pick(T[i], hot[i])] : [], mine = rest(T[i], hot[i]), ghost = hot[1 - i].length && !hot[i].length ? box(pick(T[1 - i], hot[1 - i])) : null; feel(v.parentNode, v, function () { return !g.over; }, function (l, e) { var z = l[l.length - 1]; if (ghost && z[0] > ghost[0] && z[0] < ghost[2] && z[1] > ghost[1] && z[1] < ghost[3] && hits(z, mine) > px(v, 14)) return g.win(); if (!go.length) return g.miss([e.clientX, e.clientY], '另一個字才多了一塊！'); judge(g, v, go, mine, e, l); }); });
      }
      function write() {
        now.after = null; body.innerHTML = '<h3>兩個字都寫一次</h3><div class="spC spTwo wr">' + [0, 1].map(function (i) { return '<figure><figcaption>' + plate(p.w[i], '　').replace('<b>　</b>', '<b class="h"></b>') + '</figcaption><div class="box big han spWb" data-w="' + i + '"></div></figure>'; }).join('') + '</div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>';
        var m = $('.msg', body), done = false, ps = [0, 1].map(function (i) { return Pad.make($('[data-w="' + i + '"]', body), { want: p.ch[i], k: 'han', also: [p.ch[1 - i]], big: true, label: '「' + p.w[i].replace('＿', '') + '」的格子', onStroke: function (z) { F.snd('write'); m.textContent = ''; hide(); if (i && o.onStroke) o.onStroke(); else if (!i && m2) { m2.innerHTML = Crew.svg(z.save(), { mood: 'wow', col: '#58aaf2', seed: 9 }); G.anim(m2.firstChild, [{ transform: 'scale(.92,1.1)' }, { transform: 'none' }], { duration: 200 }); } } }); }), mo = []; if (o.onStep) o.onStep('again', body); say(st, quick ? '蓋起來囉。<br>把我們兩個都寫出來！' : '看清楚，一寫就蓋起來。<br>兩個都寫出來！'); if (!quick) model([0, 1]);
        function model(l) { l.forEach(function (i) { var b = ps[i].el, e = el('<i class="spMo">' + TS + clean(T[i], hot[i], 'only ' + (i ? 'b' : 'a')) + '</svg></i>'); b.insertBefore(e, b.firstChild); mo.push(e); b.addEventListener('pointerdown', hide, true); }); m.textContent = '看好就寫，一寫就蓋起來。'; } function hide() { mo.splice(0).forEach(gone); }
        $('.clr', body).onclick = function () { ps.forEach(function (z) { if (!z.locked) z.clear(); }); };
        $('.yes', body).onclick = async function () {
          if (done) return; var no = [0, 1].filter(function (i) { return ps[i].empty(); }); if (no.length) { m.textContent = no.length > 1 ? '先寫在格子裡喔。' : '還有一個字沒寫喔。'; return; } tries++;
          no = [0, 1].filter(function (i) { if (ps[i].locked) return false; var r = ps[i].check(p.ch[i], { also: [p.ch[1 - i]] }), y = r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries >= 2; if (y) { ps[i].lock(true); ps[i].setInk('#2563c9'); } else if (o.onMiss) o.onMiss(r); return !y; });
          if (no.length) { F.snd('bad'); no.forEach(function (i) { ps[i].clear(); F.shake(ps[i].el, 8); }); model(no); m.textContent = no.length > 1 ? '看一下，再寫一次。' : '「' + p.ch[no[0]] + '」看一下，再寫一次。'; return; }
          done = true; m.textContent = '兩個都寫對了！'; var ink = ps[1].save(), k2 = ps[0].save(), b0 = ps[0].el; ps[0].off(); b0.insertAdjacentHTML('beforeend', Pad.svg(k2, { cls: 'spIk', color: '#2563c9', width: 3, box: [100, 100] })); if (m2) m2.innerHTML = Crew.svg(k2, { mood: 'happy', col: '#58aaf2', seed: 9, cls: 'cheer' });
          if (m2 && st) dash([m2], $('.foe', st), 720); if (o.win) await o.win(ps[1].el, ink, pn); else { F.snd('up'); await wait(620); } pn.close(); ok({ tries: tries, ink: ink, inks: null });
        };
      }
      find();
    });
  }

  /* 一排一起衝過去撞一下再回來（和主角的那一招同時） */
  function dash(l, foe, at) { if (!foe || F.calm) return; l.forEach(function (e, i) { setTimeout(function () { if (!e.isConnected) return; var a = F.at(e), b = F.at(foe), x = b[0] - a[0] - 30; F.snd('squeak'); e.style.zIndex = 6; G.anim(e, [{ transform: 'none' }, { transform: 'translate(-14px,3px) scale(1.1,.9)', offset: 0.18 }, { transform: 'translate(' + x * 0.6 + 'px,-34px) rotate(-8deg)', offset: 0.42 }, { transform: 'translate(' + x + 'px,0) scale(1.1)', offset: 0.58 }, { transform: 'translate(' + x * 0.55 + 'px,-26px) rotate(6deg)', offset: 0.78 }, { transform: 'none' }], { duration: 760 }); setTimeout(function () { if (foe.isConnected) { F.snd('hit'); F.shake(foe, 7); F.burst(b[0], b[1], { n: 6, spread: 60 }); } }, 430); }, at + i * 110); }); }
  /* 自己找到、又一次就寫對：連續 2 個以上，救回來的隊員排成一排一起衝 */
  async function thrill(st) {
    if (!st) return; var foe = $('.foe', st), l = now.team.slice(-3), b, c = F.at($('.me', st)); if (now.run < 2 || !l.length) { F.snd('coin'); F.burst(c[0], c[1], { n: 8, spread: 60, colors: ['#ffc93c', '#fff'] }); return; }
    b = el('<span class="spTm">' + l.map(function (m) { return '<i>' + G.spr(m, { mood: 'fierce', still: true }) + '</i>'; }).join('') + '</span>'); st.insertBefore(b, st.firstChild); F.snd('up'); F.text(innerWidth / 2, Math.max(44, st.getBoundingClientRect().top - 20), '連續找到 ' + now.run + ' 個，一起衝！', { size: 25, color: '#c98a10', ms: 1300 }); $$('i', b).forEach(function (e, i) { G.anim(e, [{ transform: 'translateY(60px) scale(.4)', opacity: 0 }, { transform: 'translateY(-12px) scale(1.1)', opacity: 1 }, { transform: 'none' }], { duration: 260, delay: i * 90, fill: 'backwards' }); }); dash($$('i', b), foe, 760);
  }

  /* ---------- 選一種（同一種不連續出現） ---------- */
  function one(l) { // 還沒玩過的先玩，再來是最久沒玩的
    var i, g; l = l.map(function (x, i) { return { x: x, i: i, u: now.used[x[0]] || 0 }; }).sort(function (a, b) { return a.u - b.u || a.i - b.i; }); for (i = 0; i < l.length; i++) { g = l[i].x[1](); if (g) return g; } return null;
  }
  function begin(q, res, body) {
    var it = q.it, i = q.badBox == null || q.badBox < 0 ? 0 : q.badBox, b = it.boxes[i], r = res.boxes[i] || {}, kd = q.kd || '', o = { s: q.s || G.cur && G.cur.s, id: it.id }, bad = res.boxes.filter(function (x, n) { return x.v !== 'ok' && !it.boxes[n].isUnit; }).length, ink, A;
    if (res.copy) return null; /* 算對了，只是抄錯：直接重抄 */ if (it.expr && res.x) { if (res.x.ok === false) return nums(body, it, o); if (kd === 'unit' || !bad) return unit(body, it, res, o); var m = /^(\d+)([＋－×÷])(\d+)＝/.exec(String(it.expr.show).replace(/\s/g, '')), v = m && V.parse({ type: 'num', q: m[1] + m[2] + m[3] + '＝？', boxes: [{ want: it.boxes[0].want }] }); return v ? digits(body, v, r.as, o) : null; }
    if (res.v === 'part' && res.ring) return ring(body, it, o); if (b.k === 'dig') return choose(body, it, r, o); if (b.k === 'num') return null; ink = q.pads[i] ? q.pads[i].save(true) : '';
    if (b.k === 'zy') { if (r.v === 'other' && r.as && /[ㄅ-ㄩ]/.test(r.as) && r.as !== b.want) return baseOf(r.as) === baseOf(b.want) ? tone(body, it, b, r.as, Object.assign(o, { tag: 'tone' })) : zhuyin(body, it, b, r.as, Object.assign(o, { tag: 'zy' })) || zyAny(body, it, b, o); return zyAny(body, it, b, o); }
    if (b.k !== 'han' || !P.STD[b.want]) return null; A = ink && r.v !== 'blank' ? look(ink, b.want, r) : null; o.han = b.want;
    if (!A) { o.end = '「' + b.want + '」一共 ' + P.STD[b.want].medians.length + ' 筆。'; return one([['build', function () { return jig(body, b.want, r.v === 'other' ? r.as : '', o); }], ['order', function () { return order(body, b.want, o); }]]); }
    o.hi = A.miss; if (A.other) { o.tag = 'other'; o.end = A.say; return one([['peek', function () { return peek(body, A, o); }], ['dart', function () { return dartPart(body, A, o); }]]); }
    if (A.miss.length) { o.tag = name(A.T[A.miss[0]]); o.end = A.miss.length > 1 ? '少了這 ' + A.miss.length + ' 筆。' : '少了第 ' + (A.miss[0] + 1) + ' 筆，' + CALL[o.tag] + '。'; return one([['few', function () { return few(body, A, o); }], ['dart', function () { return dartOne(body, A, o); }], ['peek', function () { return peek(body, A, o); }]]); }
    o.tag = 'more'; o.end = '多的拔掉了。'; return one([['many', function () { return many(body, A, o); }], ['peek', function () { return peek(body, A, o); }]]);
  }
  function gone(e) { e.classList.add('off'); setTimeout(function () { e.remove(); }, F.calm ? 0 : 160); }
  /* 格子打開了：先看得到樣子（不一樣的那一塊亮著），一碰格子就蓋起來。t＝標題那一行 */
  function open(body, q, a) {
    var it = q.it, h = $('h3', body), m = $('.msg', body), t0 = h && h.textContent, n = 0; $$('.box.big', body).forEach(function (b) {
      var k = b.getAttribute('data-n'), x = it.boxes[k == null ? Math.max(0, q.badBox || 0) : +k], e; if (!x || b.classList.contains('given') || x.k !== 'han' && x.k !== 'zy' || x.k === 'han' && !P.STD[x.want]) return; e = el('<i class="spMo">' + (x.k === 'zy' ? '<span class="bigKai zyBig">' + P.zyHTML(x.want) + '</span>' : TS + real(x.want, x.want === a.han ? a.hi : []) + '</svg>') + '</i>'); b.insertBefore(e, b.firstChild); n++;
      function off() { if (!e) return; gone(e); e = null; if (!--n && h) h.textContent = t0; } b.addEventListener('pointerdown', off, true); (a.off = a.off || []).push(off);
    }); if (!n) return; var big = $$('.box.big', body), w; if (a.was && big.length === 1) { w = el('<figure class="spWas"><i>' + a.was + '</i><figcaption>你剛剛寫的</figcaption></figure>'); big[0].insertAdjacentElement('afterend', w); (a.off = a.off || []).push(function () { w.classList.add('off'); }); big[0].addEventListener('pointerdown', function () { w.classList.add('off'); }, true); } if (h) h.textContent = (a.say || '看好他的樣子').replace(/。$/, ''); if (m) m.textContent = '看好就寫，一寫就蓋起來。';
  }
  var fix = S.fix; S.fix = function (q, res, o) {
    var rr = res || q.res, o2 = Object.assign({}, o || {}), old = o2.onStep, stroke = o2.onStroke, miss = o2.onMiss, win = o2.win, first = true, bad = 0, a = null, b0, r0, p; now.no++; now.after = null; now.own = false;
    o2.onMiss = function () { bad++; return miss ? miss.apply(null, arguments) : null; };
    o2.onStroke = function () { if (a && a.off) a.off.splice(0).forEach(function (f) { f(); }); return stroke ? stroke.apply(null, arguments) : null; };
    if (win) o2.win = function (b, ink, pn) { now.run = now.own && !bad ? now.run + 1 : 0; if (now.run) thrill($('.stage', pn.el)); return win.apply(null, arguments); };
    b0 = q.it.boxes[0]; r0 = rr.boxes[0]; p = q.it.boxes.length === 1 && b0.k === 'han' && r0.v === 'other' && T2 && T2.pair(r0.as, b0.want); if (p && P.STD[b0.want] && HW.strokesOf(r0.as) && now.last !== 'twin') return twins(q, rr, o2, p);
    o2.onStep = function (k, body) {
      if (old) old.apply(null, arguments); var i = Math.max(0, q.badBox || 0), bx = q.it.boxes[i], hz = bx && (bx.k === 'han' || bx.k === 'zy') && !q.it.expr;
      if (k === 'again') { a = now.after; now.after = null; if (a && hz && !a.quick) open(body, q, a); else if (a && a.say && !hz) { var h = $('h3', body); if (h) h.textContent = a.say.replace(/。$/, ''); } return; }
      if (k !== 'look') return; tidy(); if (!first) { if (!hz) return; var w = arguments[2] || {}, as = w.v === 'other' && w.as && w.as !== bx.want ? w.as : '', near = w.v === 'almost' || (w.miss || []).length && !w.poor; now.after = { say: as ? '這次寫成「' + as + '」了，看好再寫' : near ? '差一點點，看好再寫' : '看好他的樣子，慢慢寫', han: bx.want, hi: w.miss || [], was: ($('.cmp .cb:not(.std)', body) || {}).innerHTML || '' }; press($('.yes', body)); say($('.stage', body.parentNode), as ? '你寫成別人了！<br>再看一次我的樣子。' : near ? '差一點點！<br>再看一次我的樣子。' : '我看不出是什麼字耶。<br>一筆一筆慢慢來。'); return; } /* 又寫錯：直接把樣子放進格子，不用按「看懂了」 */
      first = false; if (V && V.parse(q.it)) return; try { begin(q, rr, body); } catch (e) { root.setTimeout(function () { throw e; }); }
    }; return fix.call(S, q, res, o2);
  };
  /* 看不清楚、請孩子自己比的時候：不先把少的那一筆塗紅（不然等一下就不用找了），只問一不一樣 */
  var ask = S.ask; S.ask = function (q, res, o) { return ask.call(S, q, Object.assign({}, res, { boxes: res.boxes.map(function (b) { return Object.assign({}, b, { miss: [], extra: [] }); }) }), o); };
  if (V) { var play = V.play; V.play = function (body, it, res, done) { // 直式：先自己找哪一位，再接原本的「只重算那一位」
    var v = V.parse(it), b = res && res.boxes && res.boxes[0], as = b && b.v !== 'ok' && b.as || '', g; if (!v || root.Dragon || !V.steps(v, as).steps.length) return play(body, it, res, done); /* 有數字龍（dragon.js）的話，哪一位錯已經看得到了 */
    g = digits(body, v, as, { s: 'ma', id: it.id, next: function () { [].forEach.call(body.children, function (x) { if (x.hasAttribute('data-was')) { x.style.display = x.getAttribute('data-was'); x.removeAttribute('data-was'); } }); play(body, it, res, done); } }); return g ? true : play(body, it, res, done);
  }; }

  /* 寫完馬上按「寫好了」「下一格」：離最後一筆不到 0.3 秒，瀏覽器會把這一下吃掉（只有 pointerup、沒有 click）。等 90 毫秒還沒來就自己補一下 */
  (function () {
    var b = null, t = 0, mute = null; document.addEventListener('pointerdown', function (e) { b = e.pointerType !== 'mouse' && e.target.closest ? e.target.closest('.btns button, .zBtn button, .spF button') : null; }, true);
    document.addEventListener('pointerup', function (e) { var x = b, z = document.elementFromPoint(e.clientX, e.clientY); b = null; if (!x || !z || !x.contains(z)) return; clearTimeout(t); t = setTimeout(function () { if (!x.isConnected || x.disabled) return; mute = x; setTimeout(function () { mute = null; }, 400); x.click(); }, 90); }, true);
    document.addEventListener('click', function (e) { if (!e.isTrusted) return; if (mute && mute.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); return; } clearTimeout(t); }, true);
  })();

  /* ---------- 考卷：上次的地方、隊長的提醒 ---------- */
  G.on('write', function (x) {
    now = fresh(); var ls = []; x.sh.q.forEach(function (q) { var d = D.at[q.it.id], c; if (!d || d >= G.today || !q.pads[0]) return; c = q.it.expr ? q.el.querySelector('.ansRow') || q.el : q.pads[0].el; q.lens = el('<i class="spX' + (q.it.expr ? ' row' : '') + '" aria-label="上次的地方，看一眼">' + badge(0) + '</i>'); c.style.position = 'relative'; c.appendChild(q.lens); ls.push(q.lens); });
    function tell(t, ms, at) { setTimeout(function () { var c = $('.fcap'); if (G.cur !== x.cur) return; if (G.phase === 'write' && $('.prk,.cgCur,.bigcv')) return tell(t, ms, 600); /* 頭目在搗蛋的時候先不說，才不會蓋住要做什麼 */ if (c && G.phase === 'write') { F.snd('squeak'); G.sayAt(c, t, ms); } }, at); }
    if (ls.length && !D.lens) { D.lens = G.today; G.save(); tell('有<i class="spIn">' + badge(0) + '</i>的那一格，<br>上次在這裡找過碴。', 3800, 900); setTimeout(function () { ls.forEach(function (l) { wag(l); }); }, 1000); return; } /* 第一次看到放大鏡記號 */
    var h = X.habit(x.cur.s); if (!h || x.half || D.said[x.cur.s] === G.today) return; if (!D.log.some(function (l) { return l[0] < G.today && l[2] === h.k; })) return; D.said[x.cur.s] = G.today; G.save(); tell(h.t, 3600, 700);
  });
  function wag(l) { if (l.isConnected) G.anim(l.firstChild, [{ transform: 'none' }, { transform: 'scale(1.7) rotate(-18deg)', offset: 0.3 }, { transform: 'scale(1.7) rotate(14deg)', offset: 0.7 }, { transform: 'none' }], { duration: 760 }); }
  G.on('wrote', function (x) { var l = x.q.lens; if (!l || x.q.looked) return; x.q.looked = true; F.snd('pop'); wag(l); });
  G.on('fight', function (x) { var l = x.q.lens; if (l) { l.remove(); x.q.lens = null; if (x.r.v === 'ok') { now.back++; delete D.at[x.q.it.id]; G.save(); } } });
  G.on('saved', function (x) { if (x.u && x.u.o) now.team.push(x.u.o); });

  /* ---------- 收尾：只有升級那天多說一句；名冊的隊長旁邊看得到徽章 ---------- */
  G.on('end', function (x) { var s = now.up && $('.sum', x.loot); if (!s) return; s.insertAdjacentHTML('beforeend', '，<span class="spUp">你升上<i>' + badge(X.level(D.hit).i) + '</i><b>' + now.up + '</b>！</span>'); });
  G.on('roster', function (x) { var c = x.page === 'team' && D.n && $('.capcard p', x.book), L = X.level(D.hit); if (!c) return; c.insertAdjacentHTML('beforeend', '<span class="spRk"><i>' + badge(L.i) + '</i><em>' + L.n + (L.nx ? '<small>再 ' + L.left + ' 次一點就中，升' + L.nx + '</small>' : '<small>最高級！</small>') + '</em></span>'); });
})(window);
