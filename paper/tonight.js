/* =====================================================================
   給爸媽的紙條：爸媽 30 秒看懂今天學會什麼、可以陪他做哪一件事；爸媽也可以回一張，隔天由隊長送來。
   （樣子在 tonight.css，class 都是 tn 開頭。app.js 的程式沒有改，全部用 Game.on 掛上去；給 app.js 用的說明在它最上面）
   怎麼玩
     收尾    下面那一條的「隊員名冊」換成一張摺起來的紙條（名冊首頁就有）。今天的一個字扛著它跳進來。
             按下去：紙條變大，「拿給爸媽拆」→ 拆開，是一張像聯絡簿的小卡（大人看的）。
     首頁    左上角「← 四年級」旁邊有一張小紙條（右上角是「要考試了嗎？」便條的位置，疊在一起會按不到）。只有真正的首頁才有，別的房間不放。孩子自己按進去，先看到的是「隔一天還記得」和「寫一張給爸媽」，還有兩個可以找爸媽玩的 1 分鐘遊戲；
             還不熟的那一段收在「給大人看」後面。
     小卡    隔一天還記得（以前寫錯、今天第一次就寫對：按一下，鉛筆把兩次各重寫一次）／還不熟（1～3 個）／今晚一件事／說一句／簽章／印一張真的考卷。
             每一格都從真的紀錄算出來，沒有就整格不出現。寫清楚是哪一天的；今天有寫到一半的也會說。每一種話都有 4 種說法，照日期輪。可以往回翻，最多留 7 天。沒有圖表、分數、排名。
     錯在哪裡 只有 TnWhy 算得出來、而且只有一種可能的時候才說原因；不然就只放題目、孩子寫的整個答案、對的答案，請他用直式再算一次。看不清楚的數字不亂猜，放他的筆跡。
     手心    三個字。先看字 2～3 秒 → 自己蓋起來 → 在對方手心寫 → 對方猜；可以再偷看一眼、可以換下一個；最後一個字換爸媽寫、他來猜。
             同一個字隔天又出現：改寫在背上；再隔天：只寫一半，讓對方補完。
     抓錯    「抓錯小老師」：爸媽當學生，照平板念三題故意算錯的（和今天錯的同一種，數字是新的），孩子抓錯，抓到擊掌。
     簽章    爸媽用手寫一句話、畫一個圖、蓋章。封好以後當天看不到內容（可以拿回來改）。沒寫的那天什麼都不提。
     隔天    一打開，隊長扛著信跑進來；拆開以後照爸媽寫的順序一筆一筆重畫一次、章一個一個蓋下去。看完才輪到首頁其他的事。
     大人設定 考試範圍（和每日複習同一個開關 SRS.setUnit，一科至少留一個）、聲音、清掉考卷的紀錄（先寫清楚會少什麼，按住 3 秒；當天可以還原一次）。
   存在 paperV1 的 tonight = { v: 1, kr: 孩子寫給爸媽的 { d, ln, sk, see }, pl: { 字: [最後一次玩手心是哪天, 玩過幾天] }（換玩法用，60 天沒玩就拿掉）, days: [最多 7 天，一天一筆：
       { d 哪天, p: [{ n 哪一種考卷, s 科目, q 幾題, ok 幾題第一次就寫對, bl 幾題沒寫, nv 幾題沒寫直式 }], fx 自己訂正好幾題,
         got: [{ id, c 字, a 以前的筆跡, ad 那是哪天, ak／as 以前錯在哪, b 今天的筆跡, k 'han'|'zy'|'num', w 語詞 }],
         no:  [{ id, s 科目, c 對的字, k, e 哪裡錯（app.js 的 kindOf）, as 寫成什麼, ink 寫錯的筆跡, t 題目, lb 哪一種題目, un 單位, n 錯過幾天, w, y 注音, f 訂正好了,
                 數學多這些：wa 對的答案（每一格）, al 孩子寫的（每一格；看不清楚是 null）, bx [[格子前面的字, 單位]], ik 每一格的筆跡（兩格以上才有）, ex 應用題的算式 }],
                 （以前的紀錄沒有 wa、al，會有 rm、tr：答案從題目算回來，tr 不再使用）
         h: [今天考過的國字（手心寫字用）], jn: 抓錯小老師玩到第幾次（換一組新的數字用）,
         re: { d 哪天寫的, ln: [[第幾色, 筆跡]], sk: [[哪個章, x, y]], see 孩子哪天看了 } }] }
   另外一個鍵 paperV1_undo = { d 哪天清的, v 清掉以前的整份紀錄 }：只留到當天，還原過就拿掉。
   ===================================================================== */
/** WHY */
/* ---------- 為什麼算錯：拿題目的數字，把每一種「真的會犯的錯」都算一次 ----------
   Why.of(題目文字, 對的答案[], 孩子寫的[]) → { k 哪一種錯, t 怎麼說 }，沒有把握就是 null。
   只有「剛好一種錯」算出來和孩子寫的一模一樣才說；兩種都有可能、或都對不上，一律不說。
   紙條、數學小遊戲都用這一份（小遊戲故意算錯的答案也是從這裡算的）。沒有用到畫面，測試可以單獨跑。 */
var TnWhy = window.TnWhy = (function () {
  'use strict';
  var W = {}, OP = '＋－×÷';
  W.KIND = {
    carry: '忘記進位', borrow: '忘記退位', flip: '不夠減，倒過來減了', times: '九九差了一格', mul0: '0 乘的地方算錯', shift: '乘十位那一層，忘了往左移一格', layer: '只乘了一層',
    dot: '小數點沒有對齊', place: '數字都對，小數點點錯位置', zero: '漏寫了 0', zero2: '多寫了 0', swap: '兩個數字寫反了', sign: '看錯加減乘除', rem: '餘數比除數大，還可以再分', qr: '商和餘數寫反了', half: '只算到第一步', order: '先後順序不對', km: '1 公里是 1000 公尺，換錯了', cm: '1 公分是 0.01 公尺，換錯了'
  };
  function plain(h) { return String(h || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/[,\s]/g, '').replace(/\+/g, '＋').replace(/[-−–]/g, '－').replace(/[(]/g, '（').replace(/[)]/g, '）').replace(/=/g, '＝').replace(/\?/g, '？'); }
  function dl(x) { return (String(x).split('.')[1] || '').length; }
  function up(x, d) { var p = String(x).split('.'), f = p[1] || ''; while (f.length < d) f += '0'; return +(p[0] + f); } // 0.45（2 位）→ 45
  function st(n, d) { var s = String(Math.abs(Math.round(n))); if (d) { while (s.length <= d) s = '0' + s; s = (s.slice(0, -d) + '.' + s.slice(-d)).replace(/0+$/, '').replace(/\.$/, ''); } return s; }
  function norm(x) { x = String(x === null || x === undefined ? '' : x).replace(/[,\s]/g, ''); if (!/^\d+(\.\d+)?$/.test(x)) return ''; x = x.replace(/^0+(?=\d)/, ''); return x.indexOf('.') < 0 ? x : x.replace(/0+$/, '').replace(/\.$/, ''); }
  function dg(n) { return String(n).split('').reverse().map(Number); }
  W.norm = norm; W.plain = plain; W.st = st; W.up = up;

  /* 加：哪幾位忘了進位（每一種組合都試） */
  function plus(A, B) {
    var a = dg(A), b = dg(B), n = Math.max(a.length, b.length), o = [], m, i, c, s, v, ok, cat = ''; for (m = 1; m < 1 << n; m++) { c = v = 0; ok = true; for (i = 0; i < n && ok; i++) { s = (a[i] || 0) + (b[i] || 0) + c; if (m >> i & 1) { if (s < 10) ok = false; c = 0; } else c = s > 9 ? 1 : 0; v += s % 10 * Math.pow(10, i); } if (ok) o.push(['carry', v + c * Math.pow(10, n)]); }
    for (i = n - 1; i >= 0; i--) cat += (a[i] || 0) + (b[i] || 0); if (+cat !== A + B) o.push(['carry', +cat]); return o; // 7＋8 直接寫 15，沒有進到前一位
  }
  /* 減：借了沒有減掉／不夠減就倒過來 */
  function minus(A, B) {
    var a = dg(A), b = dg(B), n = a.length, o = [], m, i, c, s, v, ok, k; for (k = 0; k < 2; k++) for (m = 1; m < 1 << n; m++) { c = v = 0; ok = true; for (i = 0; i < n && ok; i++) { s = a[i] - c - (b[i] || 0); if (s < 0) { if (m >> i & 1) { v += (k ? -s : s + 10) * Math.pow(10, i); c = 0; } else { v += (s + 10) * Math.pow(10, i); c = 1; } } else { if (m >> i & 1) ok = false; c = 0; v += s * Math.pow(10, i); } } if (ok && !c) o.push([k ? 'flip' : 'borrow', v]); } return o;
  }
  /* 乘以一位數：忘了加進位、九九差一格、0 乘成別的 */
  function layer(A, d) {
    var a = dg(A), n = a.length, o = [], m, i, c, p, v, ok; if (d < 1) return o; for (m = 1; m < 1 << n; m++) { c = v = 0; ok = true; for (i = 0; i < n && ok; i++) { p = a[i] * d + c; c = Math.floor(p / 10); v += p % 10 * Math.pow(10, i); if (m >> i & 1) { if (!c || i === n - 1) ok = false; c = 0; } } if (ok) o.push(['carry', v + c * Math.pow(10, n)]); }
    for (i = 0; i < n; i++) { if (a[i] > 1 && d > 1) [d, -d, a[i], -a[i]].forEach(function (x) { o.push(['times', A * d + x * Math.pow(10, i)]); }); if (!a[i] && d > 0) o.push(['mul0', A * d + d * Math.pow(10, i)]); } return o;
  }
  /* 一步的每一種錯：[[哪一種, 會得到多少], …]（整數） */
  function raw(op, A, B) {
    var o = []; if (op === '＋') { o = plus(A, B); o.push(['sign', Math.abs(A - B)]); }
    else if (op === '－') { o = minus(A, B); o.push(['sign', A + B]); }
    else if (op === '×') {
      if (B > A && String(B).length > String(A).length) { var t = A; A = B; B = t; } if (B < 10) o = layer(A, B); else if (B < 100) { var x = B % 10, y = Math.floor(B / 10), p = A * x, q = A * y; if (x) { o.push(['shift', p + q], ['layer', p], ['layer', q * 10], ['layer', q]); layer(A, x).forEach(function (z) { o.push([z[0], z[1] + q * 10]); }); layer(A, y).forEach(function (z) { o.push([z[0], p + z[1] * 10]); }); plus(p, q * 10).forEach(function (z) { o.push(z); }); } else layer(A, y).forEach(function (z) { o.push([z[0], z[1] * 10]); }); }
      o.push(['sign', A + B]); if (B < 10 || A < 10) return o; return o;
    }
    return o;
  }
  /* 小數也可以：回傳 [[哪一種, 字串], …]，和對的一樣的先拿掉 */
  function sims(op, a, b, ans) {
    var o = [], d = Math.max(dl(a), dl(b)); if (op === '×') { raw(op, +a, +b).forEach(function (z) { o.push([z[0], st(z[1], 0)]); }); }
    else if (op === '＋' || op === '－') { raw(op, up(a, d), up(b, d)).forEach(function (z) { o.push([z[0], st(z[1], d)]); }); if (dl(a) !== dl(b)) { var i = +String(a).replace('.', ''), j = +String(b).replace('.', ''), r = op === '＋' ? i + j : Math.abs(i - j); [0, dl(a), dl(b)].forEach(function (k) { o.push(['dot', st(r, k)]); }); } }
    return o.filter(function (z) { return norm(z[1]) !== norm(ans); });
  }
  W.sims = sims;
  /* 只看數字長相就知道的：小數點位置、0 多了少了、兩個數字寫反 */
  function looks(ans, as) {
    var o = [], a = ans.replace('.', ''), b = as.replace('.', ''), za = a.replace(/0/g, ''), zb = b.replace(/0/g, ''), i, l; if (!za || za !== zb && a.length !== b.length) return o;
    if ((ans + as).indexOf('.') >= 0) { if (a.replace(/^0+|0+$/g, '') === b.replace(/^0+|0+$/g, '')) o.push('place'); else if (za === zb && a.length !== b.length) o.push(b.length < a.length ? 'zero' : 'zero2'); }
    else if (za === zb && a.length !== b.length) o.push(b.length < a.length ? 'zero' : 'zero2');
    if (a.length === b.length && dl(ans) === dl(as)) { l = []; for (i = 0; i < a.length; i++) if (a[i] !== b[i]) l.push(i); if (l.length === 2 && l[1] === l[0] + 1 && a[l[0]] === b[l[1]] && a[l[1]] === b[l[0]]) o.push('swap'); } return o;
  }
  /* 題目 → { op, a, b } 一步的；{ ex: 算式 } 好幾步的；看不出來就 null */
  W.read = function (t) { t = plain(t).replace(/^.*快算：/, ''); var m = /^(\d+(?:\.\d+)?)萬?([＋－×÷])(\d+(?:\.\d+)?)萬?＝？萬?$/.exec(t); if (m) return { op: m[2], a: m[1], b: m[3] }; m = /^([\d.＋－×÷（）]+)＝？$/.exec(t); return m ? { ex: m[1] } : null; };
  /* 算式一步一步算：→ { v, steps: [{ op, a, b, v }] }。flat：不管先後，從左算到右；swap：第幾步的符號換掉；put：第幾步換成錯的答案 */
  function run(t, o) {
    o = o || {}; var i = 0, S = [], bad = false; function r6(x) { return Math.round(x * 1e6) / 1e6; } function go(op, a, b) { var k = S.length, z = o.sw === k ? { '＋': '－', '－': '＋', '×': '÷', '÷': '×' }[op] : op, v = z === '＋' ? a + b : z === '－' ? a - b : z === '×' ? a * b : a / b; if (o.put && o.put[0] === k) v = +o.put[1]; S.push({ op: op, a: a, b: b, v: v = r6(v) }); return v; }
    function num() { if (!o.flat && t[i] === '（') { i++; var v = sum(); if (t[i] !== '）') bad = true; i++; return v; } var m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) { bad = true; return 0; } i += m[0].length; return +m[0]; }
    function mul() { var v = num(), z; while (!bad && (t[i] === '×' || t[i] === '÷')) { z = t[i++]; v = go(z, v, num()); } return v; }
    function sum() { var v = mul(), z; while (!bad && (t[i] === '＋' || t[i] === '－')) { z = t[i++]; v = go(z, v, mul()); } return v; }
    if (o.flat) { t = t.replace(/[（）]/g, ''); var v0 = num(), z0; while (!bad && OP.indexOf(t[i]) >= 0 && t[i]) { z0 = t[i++]; v0 = go(z0, v0, num()); } return bad || i < t.length ? null : { v: v0, steps: S }; }
    var r = sum(); return bad || i < t.length ? null : { v: r, steps: S };
  }
  W.run = run;
  function many(ex, ans) { // 好幾步的算式：[[哪一種, 字串], …]
    var R = run(ex), o = [], f; if (!R || norm(R.v) !== norm(ans)) return o; if (R.steps.length > 1) { o.push(['half', String(R.steps[0].v)]); f = run(ex, { flat: true }); if (f && f.v >= 0) o.push(['order', String(f.v)]); }
    R.steps.forEach(function (s, k) { var z = run(ex, { sw: k }); if (z && z.v >= 0) o.push(['sign', String(z.v)]); if (s.op !== '÷') sims(s.op, String(s.a), String(s.b), String(s.v)).forEach(function (w) { if (w[0] === 'sign') return; var y = run(ex, { put: [k, w[1]] }); if (y && y.v >= 0) o.push([w[0], String(y.v)]); }); });
    return o.filter(function (z) { return norm(z[1]) && norm(z[1]) !== norm(ans); });
  }
  function one(l) { var k = l.filter(function (x, i) { return l.indexOf(x) === i; }); return k.length === 1 ? { k: k[0], t: W.KIND[k[0]] } : null; }
  W.of = function (t, wants, says, ex) {
    var m = W.read(t), a = (wants || []).map(norm), s = (says || []).map(norm), l = [], z; if (!a.length || a.length !== s.length || a.some(function (x) { return !x; }) || s.some(function (x) { return !x; }) || a.join() === s.join()) return null;
    if (ex) m = { ex: plain(ex).split('＝')[0] };
    if (m && m.op === '÷' && a.length === 2) {
      var A = +m.a, b = +m.b, q = +a[0], r = +a[1], Q = +s[0], R = +s[1]; if (Q === r && R === q && q !== r) l.push('qr'); else if (Q !== q && Q * b + R === A && R >= b) l.push('rem');
      else if (R === r) looks(a[0], s[0]).forEach(function (x) { l.push(x); }); else if (Q === q) minus(A, q * b).forEach(function (x) { if (x[1] === R) l.push(x[0]); }); return one(l);
    }
    if (a.length > 1) return null;
    if (m) (m.op ? m.op === '÷' ? [] : sims(m.op, m.a, m.b, a[0]) : many(m.ex, a[0])).forEach(function (x) { if (norm(x[1]) === s[0]) l.push(x[0]); });
    z = /^(\d+)公里(\d+)公尺＝？公尺$/.exec(plain(t)); if (z && [+z[1] * 100 + +z[2], +z[1] * 10 + +z[2], +(z[1] + z[2])].indexOf(+s[0]) >= 0) return { k: 'km', t: W.KIND.km };
    z = /^(\d+)公尺(\d)公分＝？公尺$/.exec(plain(t)); if (z && s[0] === norm(z[1] + '.' + z[2])) return { k: 'cm', t: W.KIND.cm };
    looks(a[0], s[0]).forEach(function (x) { l.push(x); }); return one(l);
  };
  return W;
})();
/** WHY END */
(function () {
  'use strict';
  var G = window.Game, P = window.Paper, F = window.FX, S = window.SRS, B = window.REVIEW_BANK, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', D = document, Why = window.TnWhy;
  var T = G.store.tonight = G.store.tonight || { v: 1, days: [] };
  var COL = ['#d8432b', '#2563c9', '#23262f'], KEEP = 7, open = null; /* open＝現在蓋在最上面的那一張 */

  /* ---------- 記：交卷的時候記下來，訂正好再補上 ---------- */
  function wordCard(c) { return B.cards.filter(function (x) { return x.type === 'write' && x.c === c; })[0]; }
  function wordOf(c) { var k = wordCard(c), l = (k && k.w || []).filter(function (x) { return x.length < 5 && x.indexOf(c) >= 0; }); return l[0] || ''; }
  function plain(h) { return String(h || '').replace(/<[^>]+>/g, '').replace(/(\d) (?=\d{4})/g, '$1').trim(); }
  function day() { var x = T.days[T.days.length - 1]; if (!x || x.d !== G.today) { T.days.push(x = { d: G.today, p: [], got: [], no: [], h: [], fx: 0 }); while (T.days.length > KEEP) T.days.shift(); } return x; }
  function before(id, d) { var r = null; T.days.forEach(function (x) { if (x.d < d) x.no.forEach(function (n) { if (n.id === id) r = n; }); }); return r; }
  /* 讀出來的數字可不可以相信：位數差太多、開頭是 0（002）就是沒有讀完整，不寫成字，改放孩子的筆跡 */
  function sane(as, want) { as = String(as || ''); var n = as.replace('.', '').length, w = String(want).replace('.', '').length; return /^\d+(\.\d+)?$/.test(as) && !/^0\d/.test(as) && n >= w - 1 && n <= w + 2; }
  /* 孩子寫的整個答案：每一格寫了什麼；'' 沒寫，null 看不清楚 */
  function said(q, r) { var o = []; q.it.boxes.forEach(function (b, i) { if (b.isUnit) return; var z = r.boxes[i] || {}; o.push(z.v === 'ok' ? String(b.want) : z.v === 'blank' ? '' : z.v === 'other' && sane(z.as, b.want) ? String(z.as) : null); }); return o; }
  function noVert(q) { try { return !!(q.it.type === 'num' && !q.it.word && q.it.calc && q.work && q.res.v !== 'blank' && window.Vert && Vert.parse(q.it) && !Vert.shown(q)); } catch (e) { return false; } }
  function note() {
    var sh = G.sh, h = G.store.hist[G.store.hist.length - 1], x, rt = window.Read && Read.tally ? Read.tally() : { q: 0, ok: 0, bl: 0 }; if (!sh || !h) return; x = day(); x.p.push({ n: G.SUBJ[h.s] + '考卷', s: h.s, q: sh.q.length + rt.q, ok: sh.q.filter(function (q) { return q.res.v === 'ok'; }).length + rt.ok, bl: sh.q.filter(function (q) { return q.res.v === 'blank'; }).length + rt.bl, nv: sh.q.filter(noVert).length });
    sh.q.forEach(function (q) {
      var it = q.it, r = q.res, b0 = it.boxes[0], id = it.id, c = b0.k === 'han' ? b0.want : b0.k === 'zy' ? it.c || (q.m && q.m.ch) || '' : '', rec = G.st.cards[id], old;
      if (b0.k === 'han' && c.length === 1 && x.h.indexOf(c) < 0) x.h.push(c);
      if (r.v === 'ok') { // 以前寫錯過、今天第一次就寫對
        if (b0.k === 'dig' || b0.k === 'num' && !q.rev || !q.rev && !(rec && rec.ng > 0 && q.b0 <= 3) || x.got.some(function (g) { return g.id === id; })) return;
        old = before(id, G.today); x.got.push({ id: id, c: c || it.label || '', k: b0.k, a: q.rev ? q.rev.ink || '' : q.was ? q.was[1] : '', ad: q.rev ? q.rev.d : q.was ? q.was[0] : 0, ak: old ? old.e : '', as: old && old.as || '', b: q.pads[0].save(), w: wordOf(c) }); return;
      }
      var at = q.bad || 0, bx = r.boxes[at] || {}, bw = it.boxes[at] || b0, W = c && wordCard(c), num = it.type === 'num', o, mb = it.boxes.filter(function (b) { return !b.isUnit; });
      x.no = x.no.filter(function (n) { return n.id !== id; });
      x.no.push(o = { id: id, s: G.cur.s, c: bw.k === 'han' ? bw.want : c, k: bw.k, e: q.kd || 'knot', as: bx.v === 'other' && bx.as || '', ink: bx.v === 'blank' ? '' : q.pads[at] ? q.pads[at].save() : '', t: bw.k === 'num' || bw.k === 'dig' || !c ? plain(it.q || it.label).slice(0, 60) : '', lb: it.label || '', a: bw.k === 'zy' ? bw.want : '', un: it.unit || '', n: q.rev ? q.rev.n + 1 : 1, w: wordOf(c), y: W ? W.zy : it.zy || '' });
      if (num) { o.wa = mb.map(function (b) { return String(b.want); }); o.al = said(q, r); o.bx = mb.map(function (b) { return [b.pre || '', b.unit || (b === mb[0] ? it.unit || '' : '')]; }); if (mb.length > 1) o.ik = mb.map(function (b) { var p = q.pads[it.boxes.indexOf(b)]; return p && !p.empty() ? p.save() : ''; }); if (it.expr) o.ex = it.expr.wants[0]; }
    });
    /* 造詞、短文也要寫在小卡上：rd = [{ k: word 造詞／text 短文, id 哪一題, c 用哪個字, w 批改說的話, ik 兩格的筆跡, t 短文的題目, n 幾題, ok 對幾題, f 訂正好了 }] */
    x.rd = (x.rd || []).slice(-6); if (window.Read && Read.each) { var tx = {}; Read.each().forEach(function (t) {
      if (t.k === 'word' && t.r.pts < t.max) x.rd.push({ k: 'word', id: t.key, c: t.c, w: t.r.v === 'see' ? '請你看一下這個詞' : t.r.w || '沒寫對', ik: t.pads.map(function (p) { return p.empty() ? '' : p.save(); }), see: t.r.v === 'see' ? 1 : 0 });
      if (t.k === 'text') { var a = tx[t.t]; if (!a) x.rd.push(a = tx[t.t] = { k: 'text', id: t.key.split('-')[0] + '-', t: t.t, n: 0, ok: 0 }); a.n++; if (t.r.pts === t.max) a.ok++; }
    }); x.rd = x.rd.filter(function (r) { return r.k !== 'text' || r.ok < r.n; }); }
    if (window.Honest) Honest.note(x.p[x.p.length - 1], sh, x); /* 花了多久、幾格亂塗、交卷幾分 */
    G.save();
  }
  (G.hooks.score = G.hooks.score || []).unshift(note); // 排最前面：分數有時候由別的外掛演（回傳 true 後面就不會被叫到）
  G.on('saved', function (x) { var t = T.days[T.days.length - 1]; if (!t || t.d !== G.today) return; t.no.forEach(function (n) { if (n.id === x.q.it.id && !n.f) { n.f = 1; t.fx++; } }); G.save(); });

  G.on('rdfix', function (k) { var t = T.days[T.days.length - 1]; if (!t || t.d !== G.today) return; t.fx++; (t.rd || []).slice().reverse().some(function (r) { if (r.k === 'word' ? r.id === k && !r.f : k.indexOf(r.id) === 0) { if (r.k === 'word') r.f = 1; else r.fx = (r.fx || 0) + 1; return true; } }); G.save(); });

  /* ---------- 說：錯在哪裡 ---------- */
  function wrong(e, as, un) { return { few: '少一筆', many: '多一筆', knot: '筆畫亂掉了', blank: '還沒寫出來', tone: '聲調錯了' + (as ? '，寫成「' + as + '」' : ''), other: as ? '寫成<span class="tnOne">「' + as + '」</span>' : '寫成別的', unit: '單位沒寫對' + (un ? '：是「' + un + '」' : ''), noexpr: '答案對，算式沒寫對', ring: '字會寫，圈錯地方', pick: '選錯了', calc: '算錯了' }[e] || '再看一次'; }
  function fmt(l, b) { return l.map(function (v, i) { var o = b && b[i] || ['', '']; return (o[0] ? o[0].replace('餘數', '餘') + ' ' : '') + (v === '' ? '（沒寫）' : v + (o[1] ? ' ' + o[1] : '')); }).join(' '); }
  /* 數學的一題：{ m 題目拆開, s 孩子寫的整個答案（看不清楚就是空的）, a 對的答案, w 原因 { k, t } 或 null } */
  function math(n) {
    var m = Why.read(n.t), wa = n.wa, al = n.al, b = n.bx, z; if (!wa && m && m.op) { // 以前的紀錄：從題目算回來
      z = m.op === '÷' ? [Math.floor(+m.a / +m.b), +m.a % +m.b] : [Why.run(m.a + m.op + m.b).v]; wa = z.map(String); b = m.op === '÷' ? [['商', ''], ['餘數', '']] : []; al = wa.slice(); z = m.op === '÷' && n.rm ? 1 : 0; al[z] = sane(n.as, wa[z]) ? n.as : null; }
    var full = al && wa && al.every(function (v) { return v !== null; }); return { m: m, s: full && al.some(function (v) { return v !== ''; }) ? fmt(al, b) : '', a: wa ? fmt(wa, b) : '', w: full ? Why.of(n.t, wa, al, n.ex) : null };
  }
  function gapN(s) { return /^\d/.test(s) ? ' ' + s : s; } // 數字前面空一格，「商 1 餘 1」不用
  function wrongOf(n) {
    if (n.k !== 'num' || n.e === 'unit' || n.e === 'noexpr') return wrong(n.e, n.as, n.un); var M = math(n);
    if (n.e === 'blank' || !M.a) return wrong(n.e === 'knot' ? '' : n.e, n.as, n.un) + (M.a ? '（應該是' + gapN(M.a) + '）' : ''); return (M.s ? '寫成' + gapN(M.s) + '<em>（應該是' + gapN(M.a) + '）</em>' : '<em>應該是' + gapN(M.a) + '</em>') + (M.w ? '<u>' + M.w.t + '</u>' : '');
  }
  function list(x) { return x.no.filter(function (n) { return !n.sc; }) /* 亂塗的不算不熟，不知道他會不會 */.sort(function (a, b) { return b.n - a.n || (b.k === 'num' && !!math(b).w) - (a.k === 'num' && !!math(a).w); }); }
  function q1(s) { return '「' + s + '」'; }
  function inWord(w, c) { return w ? '「' + w.replace(c, '<b>' + c + '</b>') + '」的' + c : q1('<b>' + c + '</b>'); }
  function sumOf(x, k) { return x.p.reduce(function (a, p) { return a + (p[k] || 0); }, 0); }

  /* ---------- 今晚做什麼、可以說的話：每一種 4 種說法，照日期輪 ---------- */
  function say(x, l) { return l[((x.d % l.length) + l.length) % l.length]; }
  var ASK = { carry: '滿十的 1 要記在哪裡？', borrow: '借走 1 以後，前一位剩多少？', flip: '不夠減的時候，要跟誰借？', mul0: '0 乘任何數，會是多少？', shift: '乘十位的時候，要從哪一格開始寫？', layer: '十位的那個數字，乘了沒有？', dot: '小數點要怎麼排？', place: '小數點要點在哪裡？', zero: '這個 0 可以不寫嗎？', zero2: '最後面要有幾個 0？', swap: '答案可以一個字一個字念給我聽嗎？', sign: '這題要加、減、乘，還是除？', rem: '餘數可以比除數大嗎？', qr: '哪一個是商，哪一個是剩下的？', half: '這樣算完了嗎？還差哪一步？', order: '要先算哪裡？為什麼？', km: '1 公里是幾公尺？', cm: '1 公分是幾公尺？' };
  function teach(Q, a) { return ['請他當老師，教你算' + Q + '，你只問一句：<b>' + a + '</b>', '你來算' + Q + '，算到一半停下來問他：<b>' + a + '</b>', '你假裝忘了' + Q + '怎麼算，請他從頭講，再問：<b>' + a + '</b>', '請他邊寫邊講' + Q + '，你聽到一半問：<b>' + a + '</b>']; }
  function palmDo(c) { c = '「<b>' + c + '</b>」'; return ['請他在你手心寫' + c + '，你猜是哪個字。', '兩個人閉上眼睛，用手指在空中寫' + c + '，<b>一起數有幾筆</b>。', '請他教你寫' + c + '：<b>第一筆從哪裡開始？</b>', '你寫' + c + '的時候故意少一筆，看他<b>抓不抓得到</b>。']; }
  function gameOf(x) { var n = list(x)[0], l = []; if (isMa(x)) l.push('math'); if (palms(x).length) l.push('palm'); if (l.length > 1 && !(n && n.s === 'ma')) l.reverse(); return l; }
  function isMa(x) { return x.no.some(function (n) { return n.s === 'ma'; }) || x.p.some(function (p) { return p.s === 'ma' || /數學/.test(p.n); }); }
  function todo(x) { // 回傳 { t 做什麼 }
    var n = list(x)[0], g = x.got[0], nv = sumOf(x, 'nv'), q, a, b, hn = window.Honest && Honest.todo(x); if (hn) return { t: hn }; /* 黃燈的日子，陪他開始就好 */
    if (n && n.k === 'han' && n.c) { if (n.e !== 'other' || !n.as) return { t: say(x, palmDo(n.c)) }; a = inWord(n.w, n.c); b = inWord(wordOf(n.as), n.as); return { t: say(x, ['吃飯時問他：' + a + '，和' + b + '，<b>差在哪裡？</b>', '你把「<b>' + n.c + '</b>」和「<b>' + n.as + '</b>」寫在紙上，請他<b>圈出不一樣的地方</b>。', '請他教你一個方法，以後<b>不會把「' + n.c + '」寫成「' + n.as + '」</b>。', '輪流造詞：你說有「<b>' + n.as + '</b>」的，他說有「<b>' + n.c + '</b>」的，<b>看誰先想不出來</b>。']) }; }
    if (n && n.k === 'zy') { q = '「<b>' + (n.w || n.c) + '</b>」'; return { t: say(x, ['請他念' + q + '給你聽，再問：「' + n.c + '是<b>第幾聲</b>？」', '你故意把' + q + '念錯聲調，看他<b>抓不抓得到</b>。', '兩個人用手比' + q + '的聲調：<b>平平的、往上、轉彎，還是往下？</b>', '用' + q + '說一句好笑的話，再請他說出「' + n.c + '」的<b>注音</b>。']) }; }
    if (n && (n.s === 'na' || n.s === 'so')) { q = '<q>' + n.t + '</q>'; return { t: say(x, ['請他當老師，用一句話教你：' + q, '你故意答錯，看他怎麼教你：' + q, '請他畫一張小圖，畫給你看：' + q, '睡覺前問他一次，再換他問你：' + q]) }; }
    if (n) {
      var M = math(n), sh = n.t.length < 26 && /[＋－×÷]/.test(n.t), lb = '<q>' + (n.lb || n.t.slice(0, 24)) + '</q>', k = M.w && M.w.k; q = sh ? '「' + n.t.replace(/\s*＝?\s*？?$/, '') + '」' : lb + '這一題';
      if (n.e === 'unit') return { t: say(x, ['吃水果時玩一下：只說「3」不算，要說「<b>3 ' + (n.un || '顆') + '</b>」。', '你故意說「我的身高 160」，看他<b>會不會問你 160 什麼</b>。', '念一題應用題給他聽，只問：<b>答案後面要寫什麼單位？</b>', '今晚說到數字都要加<b>單位</b>，忘記的人學一聲貓叫。']) };
      if (n.e === 'noexpr') return { t: say(x, ['念一題應用題給他聽，只問：<b>加、減、乘、除，要用哪個？</b>', '用今天的晚餐出一題應用題，他只要說<b>算式</b>。', '換他出一題應用題考你，你列<b>算式</b>，他當老師。', '把這一題念給他聽，請他先<b>畫成圖</b>，再說要怎麼算。']) };
      if (k === 'times') return { t: say(x, ['走路時輪流問三題九九，<b>你也讓他考</b>。', '你故意背錯一句九九，看他<b>抓不抓得到</b>。', '請他出三題最難的九九<b>考你</b>。', '兩個人輪流背同一排九九，<b>一人一句，越來越快</b>。']) };
      if (k) return { t: say(x, teach(q, ASK[k])) };
      if (M.m && M.m.op) return { t: say(x, ['請他把' + q + '<b>用直式再算一次給你看</b>。', '你出題他動筆：' + q + '，請他<b>用直式再算一次給你看</b>。', '兩個人各用直式算一次' + q + '，再<b>比一比</b>。', '給他一張白紙，把' + q + '<b>用直式再算一次</b>，邊寫邊講給你聽。']) };
      return { t: say(x, ['問他：' + lb + '這種題目，<b>第一步要先看什麼？</b>', '請他把這一題<b>再做一次給你看</b>：' + lb, '請他當老師，把' + lb + '<b>從頭講給你聽</b>。', '請他出一題差不多的' + lb + '<b>考你</b>。']) };
    }
    var wd = (x.rd || []).filter(function (r) { return r.k === 'word'; }).pop(); if (wd && !n) { q = '「<b>' + wd.c + '</b>」'; return { t: say(x, ['輪流說有' + q + '的詞，<b>看誰先想不出來</b>。', '你說一個有' + q + '的詞，請他用那個詞<b>說一句話</b>。', '翻課本找' + q + '，<b>比誰先找到兩個詞</b>。', '你故意說錯一個有' + q + '的詞，看他<b>抓不抓得到</b>。']) }; }
    if (nv) return { t: say(x, ['有 ' + nv + ' 題只寫了答案。請他挑一題，<b>用直式算給你看</b>。', '指一題問他：<b>「你怎麼算的？」</b>請他用直式寫給你看。', '你算一題，故意算錯，請他<b>用直式</b>找出來。', '請他挑一題，<b>用直式證明</b>給你看。']) };
    if (g && g.k !== 'num') { q = '「<b>' + g.c + '</b>」'; return { t: say(x, ['指著' + q + '前後兩張給他看，問他：<b>你怎麼記住的？</b>', '請他用' + q + '說一句話，<b>越好笑越好</b>。', '你寫一次' + q + '，請他當老師<b>幫你改</b>。', '把' + q + '前後兩張拿給家人看，請他<b>說給大家聽</b>。']) }; }
    if (x.h.length) return { t: say(x, palmDo(x.h[x.h.length - 1])) }; return null;
  }
  function praise(x) {
    var g = x.got.filter(function (z) { return z.ak && z.k !== 'num'; })[0] || x.got[0], c, ok = sumOf(x, 'ok'), l, H = window.Honest, hn = H && H.say(x), gap = g && g.ad ? '隔了 ' + (x.d - g.ad) + ' 天' : '過了好幾天';
    if (hn) return hn; /* 黃燈就說「我陪你」，不誇沒有做到的事 */
    if (g && g.k !== 'num') {
      c = '「' + g.c + '」'; l = g.ak === 'few' ? [c + '上次少一筆，今天你每一筆都有寫到。', c + '少的那一筆，你今天自己補回來了。', '我看到' + c + '了，上次漏一筆，這次一筆都沒漏。', c + '你今天寫得很完整，上次還少一筆呢。'] : g.ak === 'many' ? [c + '上次多一筆，今天一筆都沒有多。', c + '多出來的那一筆，今天不見了。', '我發現' + c + '你今天筆畫剛剛好。', c + '上次多一筆，這次剛剛好。']
        : g.ak === 'other' && g.as ? [c + '上次寫成「' + g.as + '」，今天你自己分出來了。', '「' + g.as + '」和' + c + '很像，今天你沒有被騙。', c + '和「' + g.as + '」，你現在分得清楚了。', '上次寫「' + g.as + '」，今天寫' + c + '，你是怎麼想起來的？'] : [c + '以前卡住過，你沒有跳過它，今天寫出來了。', c + '你' + gap + '還記得，我看到了。', '以前' + c + '很難，今天你第一次就寫對。', c + '這個字，現在是你的了。']; return say(x, l);
    }
    if (g) return say(x, ['這種題目上次算錯，你今天又算一次，就算對了。', '上次卡住的那一種，今天你自己算出來了。', '我看到你把上次錯的那種題目算對了。', '同一種題目，' + gap + '你就會了，怎麼想到的？']);
    if (x.fx && H && H.left(x)) return say(x, ['我看到你訂正了 ' + x.fx + ' 題，是自己改的。', '寫錯的有 ' + x.fx + ' 題，你自己改好了。', '你改好了 ' + x.fx + ' 題，怎麼發現哪裡不對的？', '訂正好的那 ' + x.fx + ' 題，教我一題好不好？']); /* 還有沒訂正的，只說做到的 */
    if (x.fx) { c = x.fx > 1 ? ' ' + x.fx + ' 題' : '那一題'; return say(x, ['寫錯的' + c + '，你有回頭看哪裡不對，再自己寫一次。', '錯了沒有躲開，你把' + c + '改好了。', '我看到你訂正了' + c + '，是自己改的。', '改' + c + '比寫新的還難，你做到了。']); }
    if (x.p.length && !sumOf(x, 'bl') && !sumOf(x, 'nv') && (!H || H.full(x))) return say(x, ['你每一題都寫完才交卷，沒有跳過。', '整張都有寫，一題都沒有空著。', '你從第一題寫到最後一題，全部寫滿。', '今天的考卷，你一格都沒有留白。']);
    if (ok) return say(x, ['今天有 ' + ok + ' 題，你第一次就寫對。', ok + ' 題一次就對，我有看到。', '你今天自己交了一張考卷，有 ' + ok + ' 題一次就對。', '第一次就對的有 ' + ok + ' 題，你最喜歡哪一題？']); return '';
  }
  function date(d) { var t = new Date(d * 864e5); return [t.getUTCMonth() + 1, t.getUTCDate(), '日一二三四五六'[t.getUTCDay()]]; }
  function md(d) { var t = date(d); return t[0] + '/' + t[1]; }

  /* ---------- 圖 ---------- */
  var FOLD = '<svg class="tnFold" viewBox="0 0 120 96" aria-hidden="true"><g stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"><path d="M10 14L62 6L110 16L108 86L60 92L8 84Z" fill="#fffdf4"/><path d="M62 6L110 16L108 86L60 92Z" fill="#f3ead2"/><path d="M8 84L10 14L62 6L60 50Z" fill="#fff"/></g><path d="M20 52L44 47M20 63L38 59" stroke="#9fc7b2" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="54" r="13" fill="#e8372c" stroke="' + INK + '" stroke-width="3.6"/><path d="M62 61c-9 -6 -7 -12 -3 -12q2 0 3 3q1 -3 3 -3c4 0 6 6 -3 12z" fill="#fff"/></svg>';
  var CLIP = '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M7 8L23 5L38 9V37L22 40L6 36Z" fill="#fffdf4" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M23 5L38 9V37L22 40Z" fill="#efe4c6" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="22.5" cy="23" r="6.5" fill="#e8372c" stroke="' + INK + '" stroke-width="2.2"/><path d="M22.500 27c-5 -3.500 -3.500 -6.500 -1.500 -6.500q1 0 1.500 1.500q.5 -1.500 1.500 -1.500c2 0 3.500 3 -1.500 6.500z" fill="#fff"/></svg>';
  function sv(x, c) { return '<svg viewBox="-34 -34 68 68" aria-hidden="true"><g fill="none" stroke="' + c + '" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">' + x + '</g></svg>'; }
  var STK = [ // 爸媽的章：都像橡皮章，一個顏色
    ['讚', sv('<circle r="30"/><path d="M-15 -2h9v17h-9zM-6 0l7 -15c6 0 6 5 4 11h10c5 0 4 5 2 5c4 1 3 6 0 6c2 2 1 5 -2 5c1 3 -1 5 -4 5h-13l-4 -2" />', '#d8432b')],
    ['愛心', sv('<path d="M0 24C-34 2 -26 -24 -11 -23Q-3 -22 0 -12Q3 -22 11 -23C26 -24 34 2 0 24Z" fill="#ffd4dd"/><path d="M-13 -12q-4 3 -3 8"/>', '#d63a6a')],
    ['笑臉', sv('<circle r="28" fill="#ffe9a3"/><path d="M-11 -9v4M11 -9v4M-14 5q14 17 28 0"/>', '#b5760c')],
    ['花', sv('<circle cx="0" cy="-17" r="10" fill="#ffd4e6"/><circle cx="16" cy="-5" r="10" fill="#ffd4e6"/><circle cx="10" cy="14" r="10" fill="#ffd4e6"/><circle cx="-10" cy="14" r="10" fill="#ffd4e6"/><circle cx="-16" cy="-5" r="10" fill="#ffd4e6"/><circle r="8" fill="#ffe27a"/>', '#a83a86')],
    ['抱抱', sv('<circle cx="-11" cy="-13" r="10" fill="#cfe4ff"/><circle cx="12" cy="-6" r="8" fill="#ffe0bd"/><path d="M-26 25q0 -26 15 -26q9 0 12 9M0 25q1 -21 12 -21q13 0 13 21zM-24 25H25M-20 10q14 12 30 5"/>', '#2a5fb0')],
    ['看過了', sv('<rect x="-29" y="-19" width="58" height="38" rx="6"/><path d="M-19 0l8 9L4 -9M-2 9h20"/>', '#1f8a5b')]
  ];
  function mail(x, o) { // 爸媽畫的那一張（寬 100、高 66）
    o = o || {}; var h = (x.ln || []).map(function (l, i) { return Pad.unpack(l[1]).map(function (s) { return '<path class="tnLn" data-i="' + i + '" pathLength="100" d="' + Pad.path(s) + '" stroke="' + COL[l[0]] + '"/>'; }).join(''); }).join('');
    return '<div class="tnMail' + (o.cls || '') + '"><svg viewBox="0 0 100 66" aria-label="爸媽寫的">' + h + '</svg>' + (x.sk || []).map(function (s) { return '<i class="tnSt" style="left:' + s[1] + '%;top:' + s[2] + '%">' + STK[s[0]][1] + '</i>'; }).join('') + '</div>';
  }
  function hop(e) { return G.anim(e, [{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: 0.2 }, { transform: 'translateY(-26px) scale(.94,1.08)', offset: 0.55 }, { transform: 'none' }], { duration: 440, easing: 'ease-out' }); }

  /* ---------- 蓋在最上面的那一層 ---------- */
  function layer(cls, h) { shut(); G.deep(); open = el('<div class="tnBg ' + (cls || '') + '" role="dialog" aria-label="給爸媽的紙條">' + h + '</div>'); D.body.appendChild(open); D.documentElement.classList.add('noScroll'); $$('.bub').forEach(function (b) { b.remove(); }); return open; }
  function shut() { if (!open) return; if (open.done) open.done(); open.remove(); open = null; if (!$('.pnBg')) D.documentElement.classList.remove('noScroll'); }
  window.addEventListener('popstate', shut, true); // 要比 app.js 先收，不然會把剛送到的信也收掉
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });

  /* ---------- 紙條的正面：今天的一個字扛著它，拿給爸媽拆 ---------- */
  function hero(x) { var ids = x.got.concat(x.no).map(function (n) { return n.id; }), l = G.team().filter(function (o) { return ids.indexOf(o.id) >= 0 && o.kd === 'han'; }); return l[0] || null; }
  function runner(x, o) { var m = x && hero(x); return m ? G.spr(m, o) : G.capSvg(o); }
  function front() {
    var x = T.days[T.days.length - 1]; if (!x) return card(0); var e = layer('tnFront', '<button type="button" class="tnBig" aria-label="給爸媽的紙條"><span class="tnNote">' + FOLD + '<b>給爸媽</b></span><span class="tnRun">' + runner(x, { mood: 'happy', cls: 'walk' }) + '</span></button><p class="tnSay">把平板拿給爸媽，<br>請他們按下面！</p><button type="button" class="btn big hnGo">給大人看 ›</button><button type="button" class="tnX" aria-label="關掉">✕</button>'), b = $('.tnBig', e), busy = false;
    F.snd('boing'); G.anim(b, [{ transform: 'translateX(-70vw) rotate(-10deg)' }, { transform: 'translateX(4vw) rotate(5deg)', offset: 0.8 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }).then(function () { var r = $('.tnRun', e); if (r) r.innerHTML = runner(x, { mood: 'happy', cls: 'cheer' }); });
    $('.tnX', e).onclick = shut; b.onclick = function () { if (busy) return; F.snd('boing'); hop($('.tnNote', e)); F.bump($('.hnGo', e), 1.15); }; /* 信自己不會開，要按「給大人看」 */ $('.hnGo', e).onclick = async function () { if (busy) return; busy = true; F.snd('peel'); var n = $('.tnNote', e), a = F.at(n); F.burst(a[0], a[1], { n: 12, colors: ['#fffdf4', '#e8372c', '#ffd23e'], spread: 140 }); await G.anim(n, [{ transform: 'none' }, { transform: 'scale(1.08,.92)', offset: 0.3 }, { transform: 'scale(1.3,1.5)', opacity: 0 }], { duration: 300 }); if (open === e) card(0, true); };
  }

  /* ---------- 聯絡簿小卡（大人看的） ---------- */
  function ink(s, c) { return s ? Pad.svg(s, { width: 6, color: c || '#23262f' }) : ''; }
  function wide(s, c) { // 一整串數字：框貼著筆跡，不要縮成一點點
    var st = s ? Pad.unpack(s) : [], b, w, h; if (!st.length) return ''; b = HW.bbox(st); w = b[2] - b[0] + 12; h = Math.max(b[3] - b[1] + 12, w * .3); return '<svg viewBox="' + [(b[0] - 6).toFixed(1), ((b[1] + b[3]) / 2 - h / 2).toFixed(1), w.toFixed(1), h.toFixed(1)].join(' ') + '" aria-hidden="true"><g fill="none" stroke="' + (c || '#23262f') + '" stroke-width="' + Math.max(2, h * .07).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round">' + st.map(function (x) { return '<path d="' + Pad.path(x) + '"/>'; }).join('') + '</g></svg>'; }
  function row(t, h, cls) { return h ? '<div class="tnR ' + (cls || '') + '"><b class="tnL">' + t + '</b><div class="tnC">' + h + '</div></div>' : ''; }
  function gots(l) { return '<div class="tnGs">' + l.map(function (g, i) { return '<button type="button" class="tnG' + (g.k === 'num' ? ' tnGn' : '') + '" data-g="' + i + '" aria-label="重寫一次給我看"><span class="tnBA"><i class="tnOld">' + (g.a ? (g.k === 'num' ? wide : ink)(g.a, '#8d8798') : '<em>？</em>') + '</i><u>→</u><i class="tnNew">' + (g.k === 'num' ? wide : ink)(g.b) + '</i></span><small>' + (g.k === 'num' ? '<b>' + g.c + '</b> ' : '') + (g.a ? md(g.ad) + (g.ak ? ' ' + wrong(g.ak, g.as) : '') : '以前錯過') + '</small></button>'; }).join('') + '</div>'; }
  function nots(m, d) {
    if (window.Honest && m.k === 'num' && m.s === 'ma') { var mw = math(m).w; return Honest.math(m, d, mw ? mw.t : m.e === 'unit' || m.e === 'noexpr' || m.e === 'blank' ? wrong(m.e, m.as, m.un) : '', '<q>' + (m.t.length > 40 ? m.t.slice(0, 38) + '…' : m.t) + '</q>' + (m.e === 'unit' || m.e === 'noexpr' || m.e === 'blank' ? '' : '　' + wrongOf(m).replace(/<u>.*<\/u>/, ''))); } /* 數學寫清楚是哪一種題 */
    var han = m.k === 'han' || m.k === 'zy', num = m.k === 'num', two = num && m.ik && !math(m).s; // 兩格都看不清楚：兩格的筆跡都放
    return '<div class="tnN' + (han ? '' : ' tnWd') + '">' + (two ? m.ik.map(function (s) { return '<i class="tnBad tnNu">' + (wide(s, '#d8432b') || '<em>空白</em>') + '</i>'; }).join('') : (!m.ink && m.as ? '' : '<i class="tnBad' + (num ? ' tnNu' : '') + '">' + ((num ? wide : ink)(m.ink, '#d8432b') || '<em>空白</em>') + '</i>')) + (han ? '<i class="tnStd' + (m.k === 'zy' ? ' tnZy' : '') + '">' + (m.k === 'zy' ? P.zyHTML(m.a) : m.c) + '</i>' : '') + '<small>' + (han ? '' : '<q>' + (m.t.length > 26 ? m.lb || m.t.slice(0, 24) + '…' : m.t) + '</q>') + '<b>' + (m.k === 'zy' ? q1(m.c) : '') + wrongOf(m) + '</b></small></div>';
  }
  /* 造詞、短文：接在「還不熟」後面 */
  function rds(x) { return (x.rd || []).filter(function (r) { return !r.see; }).slice(-3).map(function (r) {
    if (r.k === 'text') return '<div class="tnN tnWd"><small><q>短文「' + r.t + '」</q><b>' + r.n + ' 題對 ' + r.ok + ' 題' + (r.fx ? '，訂正好 ' + r.fx + ' 題' : '') + '</b></small></div>';
    return '<div class="tnN tnWd">' + r.ik.map(function (s) { return '<i class="tnBad">' + (ink(s, '#d8432b') || '<em>空白</em>') + '</i>'; }).join('') + '<small><q>用「' + r.c + '」造詞</q><b>' + r.w.replace(/。$/, '') + (r.f ? '（訂正好了）' : '') + '</b></small></div>'; }).join(''); }
  function half() { var d = G.draft(); return d && G.SUBJ[d.s] || ''; }
  /* 這一張是哪一天的；今天有寫到一半的也說清楚 */
  function which(x, back) { var h = half(), s = ''; if (back) return ''; if (x && x.d !== G.today) s = '這是<b>' + G.dayName(x.d) + '</b>的紙條。'; if (h) s += G.handed(G.draft()) ? h + '<b>交卷了</b>，還沒看完分數，看完才會寫在這裡。' : '今天的' + h + '寫到一半，<b>還沒交卷</b>，交了才會寫在這裡。'; else if (s) s += '今天還沒有交考卷。'; return s ? '<p class="tnWh">' + s + '</p>' : ''; }
  function games(x, cls) { return gameOf(x).map(function (k) { return '<button type="button" class="tnGo ' + (cls || '') + '" data-t="' + k + '">' + (k === 'palm' ? HAND(.5) : EYE) + '<span>' + (k === 'palm' ? '手心寫字' : '抓錯小老師') + '<small>1 分鐘</small></span></button>'; }).join(''); }
  function news() { try { return window.Print && Print.news ? Print.news() : null; } catch (e) { return null; } }
  function card(back, fresh) {
    var n = T.days.length, x = T.days[n - 1 - back], h, t, W, td, pr, re, e, no, nv, nf, sg, hd, kr = !back && T.kr && (!T.kr.see || T.kr.see === G.today || T.kr.d === G.today) ? T.kr : null, pn = news();
    if (!x) h = which(null, 0) + (kr ? '<div class="tnRs">' + row('孩子<br>寫給你', mail(kr), 'tnKr') + '</div>' : '<p class="tnNil">寫完第一張考卷，<br>這裡就會有今天的小卡。</p>'); else {
      t = date(x.d); td = todo(x); pr = praise(x); re = x.re; no = list(x); nv = x.got.length && no.length ? ' tnDuo' : ''; hd = window.Honest ? Honest.head(x, pr) : ''; if (hd) pr = ''; /* 燈號和「說一句」放最上面 */ sg = pr && (re || !back) ? ' tnDuo' : ''; // 平板橫拿：兩格都有才並排，只有一格就整列
      h = which(x, back) + hd + '<p class="tnSum">' + x.p.slice(-2).map(function (p) { return '<span>' + p.n + (window.Honest ? Honest.more(x, p) : '') + '：' + p.q + ' 題，<b>' + p.ok + '</b> 題第一次就寫對' + (p.bl ? '，<b class="tnNv">' + p.bl + ' 題沒寫</b>' : '') + (p.nv ? '，<b class="tnNv">' + p.nv + ' 題沒寫直式</b>' : '') + '</span>'; }).join('') + '</p><div class="tnRs">'
        + row('孩子<br>寫給你', kr ? mail(kr) : '', 'tnKr')
        + (back || !window.Trust ? '' : row('他說<br>看錯了', trust(), 'tnTw'))
        + row('這個詞<br>可以嗎', window.Mix ? Mix.ask(x.d) : '', 'tnMx') /* 造詞沒聽過的，爸媽按「可以」才補滿 */
        + row('隔一天<br>還記得', x.got.length ? gots(x.got.slice(0, 3)) + '<p class="tnMo">按一下，鉛筆重寫給你看' + (x.got.length > 3 ? '。還有 ' + (x.got.length - 3) + ' 個也是' : '') + '</p>' : '', 'tnOk' + nv)
        + row('還不熟', no.length || rds(x) ? '<div class="tnNs">' + (window.Honest && no.length ? Honest.pick(no) : no.slice(0, 3)).map(function (m) { return nots(m, x.d); }).join('') + rds(x) + '</div>' + ((nf = no.filter(function (m) { return m.f; }).length) /* 一天寫兩張的時候，只算這一格裡的 */ ? '<p class="tnMo">' + (nf >= no.length ? '都訂正好了' : '訂正好 ' + nf + ' 個') + '，過幾天會自己再出現，不用多寫。</p>' : '') : '', 'tnNo' + nv)
        + row('今晚<br>一件事', td ? '<p class="tnDo">' + td.t + '</p><div class="tnGm">' + games(x) + '</div>' : '', 'tnTd')
        + row('說一句', pr ? '<p class="tnPr">「' + pr.replace(/「/g, '『').replace(/」/g, '』') + '」</p>' : '', 'tnPz' + sg)
        + row('簽章', re && (re.see || back) ? mail(re) + (re.see ? '<p class="tnMo">他收到了</p>' : '') : re ? '<div class="tnSl">' + FOLD + '<span>封好了，明天一打開<br>隊長就送到。</span><button type="button" data-t="reply">拿回來改</button></div>' : back ? '' : '<button type="button" class="tnSg" data-t="reply"><i>✎</i><span>寫一句、畫一個給他<small>明天一打開，隊長就送到</small></span></button>', 'tnSi' + sg) + '</div>';
    }
    if (window.Print && !back) h += '<button type="button" class="tnPt" data-t="print">' + PRT + (pn ? '<span>紙考卷寫完了？<small>隊長抽考 5 題，平板幫忙改</small></span>' : '<span>印一張真的考卷<small>用鉛筆寫在紙上，考試前、週末用</small></span>') + '</button>';
    e = layer('tnCd', '<div class="tnBk"><header><h2>給爸媽</h2><span>' + (t ? t[0] + ' 月 ' + t[1] + ' 日　星期' + t[2] : '') + '</span><button type="button" class="tnX" aria-label="關掉">✕</button></header>' + h + '<footer>' + (n > 1 ? '<button type="button" data-t="old"' + (back < n - 1 ? '' : ' disabled') + '>← 前一張</button><span class="tnDt">' + T.days.map(function (z, i) { return '<i class="' + (i === n - 1 - back ? 'on' : '') + '"></i>'; }).join('') + '</span><button type="button" data-t="new"' + (back ? '' : ' disabled') + '>後一張 →</button>' : '') + '<button type="button" class="tnSet" data-t="set">大人設定</button></footer></div>');
    if (window.Mix) Mix.tap(e, function () { var y = e.scrollTop; card(back); open.scrollTop = y; }); if (kr && !kr.see) { kr.see = G.today; G.save(); } W = $('.tnBk', e); F.snd('page'); G.anim(W, fresh ? [{ transform: 'perspective(900px) rotateX(-80deg) scale(.8)', opacity: 0 }, { transform: 'perspective(900px) rotateX(12deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }] : [{ transform: 'translateY(14px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: fresh ? 460 : 180, easing: 'ease-out' });
    if (fresh) $$('.tnNew', e).forEach(function (b, i) { draw($$('path', b), 500 + i * 260, 420); });
    $('.tnX', e).onclick = shut; e.onclick = function (v) { if (v.target === e) shut(); }; $$('[data-g]', e).forEach(function (b, i) { b.onclick = function () { again(x.got[i], x.d, function () { card(back); }); }; });
    $$('[data-tw]', e).forEach(function (b) { b.onclick = function () { Trust.judge(G.store.trustLog[+b.getAttribute('data-i')], +b.getAttribute('data-tw')); card(back); }; });
    $$('[data-t]', e).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-t'); if (k === 'old') card(back + 1); else if (k === 'new') card(back - 1); else if (k === 'palm') palm(x, function () { card(back); }); else if (k === 'math') catchIt(x, function () { card(back); }); else if (k === 'reply') reply(x); else if (k === 'print') paper(); else setting(back); }; });
  }
  function paper() { shut(); Print.open(); }
  /* 「我寫對了啦！」平板兩次都看不清楚，先相信他的那幾格：爸媽看筆跡決定（trust.js 的 trustLog） */
  function trust() {
    var L = G.store.trustLog || [], l = L.filter(function (r) { return !r.v || r.vd === G.today; }).slice(-3); if (!l.length) return '';
    return '<p class="tnMo">他說老師看錯 ' + l.length + ' 次。平板看不清楚，先算他對，請你看一眼：</p>' + l.map(function (r) { var n = r.k === 'num', f = n ? wide : ink, c = '<i class="tnBad' + (n ? ' tnNu' : '') + '">', i = L.indexOf(r); return '<div class="owTr">' + c + f(r.a) + '</i>' + c + f(r.b) + '</i><span>應該寫 <b>' + (r.k === 'zy' ? P.zyHTML(r.w) : r.w) + '</b></span>' + (r.v ? '<em>' + (r.v === 1 ? '記好了，他寫對了' : '好，下次會再出現') + '</em>' : '<u><button type="button" data-tw="1" data-i="' + i + '">他寫對了</button><button type="button" data-tw="2" data-i="' + i + '">這題再陪他' + (n ? '算' : '寫') + '</button></u>') + '</div>'; }).join('');
  }

  /* ---------- 孩子自己按進來：先看自己記住了什麼，不熟的收在「給大人看」後面 ---------- */
  function kid() {
    var l = [], x = T.days[T.days.length - 1], kr = T.kr && T.kr.d === G.today ? T.kr : null, pa = T.days.filter(function (z) { return z.re && z.re.see; }).pop(), pn = news(), e;
    T.days.slice().reverse().forEach(function (z) { z.got.forEach(function (g) { if (l.length < (innerWidth < 600 ? 4 : 6) && !l.some(function (o) { return o.g.id === g.id; })) l.push({ g: g, d: z.d }); }); });
    e = layer('tnCd', '<div class="tnBk tnKi"><header><h2>隔一天還記得</h2><button type="button" class="tnX" aria-label="關掉">✕</button></header>' + (pn ? '<button type="button" class="tnPt on" data-t="print">' + PRT + '<span>紙考卷' + pn.t + '<small>隊長等著抽考 5 題' + (pn.n > 1 ? '（有 ' + pn.n + ' 張）' : '') + '</small></span></button>' : '')
      + (l.length ? gots(l.map(function (o) { return o.g; })) + '<p class="tnKs">按一下，鉛筆把兩次都重寫給你看。<br>可以拿給阿公阿嬤看！</p>' : '<div class="tnKe"><span>' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</span><p>以前卡住、隔天寫對的，<br>會搬到這裡住。</p></div>')
      + '<div class="tnK2"><button type="button" class="tnSg" data-t="kid">' + (pa ? '<em class="tnTh">' + mail(pa.re) + '</em>' : '<i>✎</i>') + '<span>' + (kr ? '寫好了，等爸媽來看' : pa ? '寫一張回信給爸媽' : '寫一張給爸媽') + '<small>' + (kr ? '按這裡可以再改' : '寫字、畫圖、蓋章都可以') + '</small></span></button>' + (x ? '<h3>找爸媽玩</h3><div class="tnGm">' + games(x) + '</div>' : '') + '</div><button type="button" class="tnKo" data-t="card">給大人看 ›</button></div>');
    F.snd('page'); G.anim($('.tnBk', e), [{ transform: 'translateY(40px) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); $('.tnX', e).onclick = shut; e.onclick = function (v) { if (v.target === e) shut(); };
    $$('[data-g]', e).forEach(function (b, i) { b.onclick = function () { again(l[i].g, l[i].d, kid); }; }); $$('[data-t]', e).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-t'); if (k === 'card') card(0, true); else if (k === 'kid') reply(null); else if (k === 'print') paper(); else if (k === 'palm') palm(x, kid); else catchIt(x, kid); }; });
  }
  /* 鉛筆把以前的、今天的各重寫一次 */
  var PEN = '<svg class="tnPe" viewBox="0 0 60 60" aria-hidden="true"><g transform="translate(4 56) rotate(-45)" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"><path d="M0 0L14 -7V7Z" fill="#ffe1c4"/><path d="M14 -7H52V7H14Z" fill="#ffc93c"/><path d="M52 -7H62V7H52Z" fill="#ff8fa3"/><path d="M0 0L5 -2.500V2.500Z" fill="' + INK + '"/></g></svg>';
  function again(g, d, back) {
    var e = layer('tnRe' + (g.k === 'num' ? ' tnRn' : ''), '<div class="tnRb"><header><h2>' + (g.k === 'num' ? g.c : q1(g.c)) + '</h2><button type="button" class="tnX" aria-label="回去">✕</button></header><div class="tnR2"><figure><div class="tnSq">' + (g.a ? (g.k === 'num' ? wide : ink)(g.a, '#8d8798') : '<em>？</em>') + '</div><figcaption>' + (g.a ? md(g.ad) + '<b>' + (g.ak && g.k !== 'num' ? wrong(g.ak, g.as) : '那天卡住了') + '</b>' : '以前<b>還不會寫</b>') + '</figcaption></figure><figure class="tnOn"><div class="tnSq">' + (g.k === 'num' ? wide : ink)(g.b) + '</div><figcaption>' + md(d) + '<b>自己寫對了！</b></figcaption></figure></div>' + PEN + '<div class="tnBs"><button type="button" class="btn" data-a>再看一次</button><button type="button" class="btn big" data-b>好</button></div></div>'), pen = $('.tnPe', e), sq = $$('.tnSq', e), run = 0;
    $('.tnX', e).onclick = $('[data-b]', e).onclick = back; $('[data-a]', e).onclick = go; go();
    async function go() {
      var me = ++run, i, p, l; sq.forEach(function (s) { $$('path', s).forEach(function (q) { q.style.opacity = 0; }); }); sq[1].parentNode.classList.remove('ok'); pen.style.display = 'block';
      for (i = 0; i < 2; i++) { l = $$('path', sq[i]); if (!l.length) { await F.wait(300); continue; } var ms = Math.max(90, Math.min(420, (i ? 1900 : 1500) / l.length)); for (p = 0; p < l.length; p++) { if (open !== e || me !== run) return; F.snd('write'); await trace(l[p], ms); if (open !== e || me !== run) return; await F.wait(F.calm ? 0 : 50); } await F.wait(F.calm ? 60 : 260); }
      if (open !== e || me !== run) return; pen.style.display = 'none'; sq[1].parentNode.classList.add('ok'); F.snd('stamp'); var a = F.at(sq[1]); F.burst(a[0], a[1], { n: 16, spread: 150 });
    }
    function trace(p, ms) { return new Promise(function (ok) { // 筆尖跟著這一筆走
      var L = p.getTotalLength() || 1, t0 = 0, m, box = $('.tnRb', e).getBoundingClientRect(); p.style.opacity = 1; if (F.calm) return ok(); p.style.strokeDasharray = L + ' ' + L; function put(k) { var q = p.getPointAtLength(L * k), s = p.ownerSVGElement.createSVGPoint(); s.x = q.x; s.y = q.y; s = s.matrixTransform(m); pen.style.transform = 'translate(' + (s.x - box.left).toFixed(1) + 'px,' + (s.y - box.top).toFixed(1) + 'px)'; p.style.strokeDashoffset = L * (1 - k); }
      m = p.getScreenCTM(); if (!m) return ok(); put(0); (function f(t) { if (!p.isConnected) return ok(); if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); put(k); if (k < 1) requestAnimationFrame(f); else { p.style.strokeDasharray = ''; ok(); } })(performance.now());
    }); }
  }
  /* 一筆一筆再寫一次 */
  function draw(l, at, ms) { if (F.calm) return 0; var t = at || 0; l.forEach(function (p) { var d = Math.max(45, (ms || 300) / Math.max(1, l.length)); p.setAttribute('pathLength', 100); p.style.strokeDasharray = '101 101'; p.animate([{ strokeDashoffset: 101, opacity: 0 }, { strokeDashoffset: 99, opacity: 1, offset: 0.02 }, { strokeDashoffset: 0, opacity: 1 }], { duration: d, delay: t, fill: 'both' }).onfinish = function () { p.style.strokeDasharray = ''; }; t += d; }); return t; }

  /* ---------- 手心寫字 ---------- */
  function HAND(k) { return '<svg class="tnHd" viewBox="0 0 300 330" aria-hidden="true"><path d="M92 318C74 286 60 262 46 226C34 196 14 178 20 164C28 150 50 160 66 184L74 196L62 82C60 62 84 58 90 78L104 158L106 44C107 24 132 24 134 44L140 154L158 52C162 34 186 38 184 58L174 162L206 92C214 74 236 84 230 102L208 194C202 240 214 286 204 318Z" fill="#ffd9b8" stroke="' + INK + '" stroke-width="' + (k ? 13 : 6) + '" stroke-linejoin="round"/><path d="M84 214Q124 196 184 220M92 262Q110 226 104 206" fill="none" stroke="#e9a97c" stroke-width="5" stroke-linecap="round"/></svg>'; }
  var BACK = '<svg class="tnHd" viewBox="0 0 300 330" aria-hidden="true"><g stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"><path d="M122 104H178V146H122Z" fill="#ffd9b8"/><path d="M28 326Q26 176 76 156Q110 142 126 134Q150 150 174 134Q190 142 224 156Q274 176 272 326Z" fill="#9fd8ff"/><path d="M92 74Q88 14 150 14T208 74Q208 118 150 118T92 74Z" fill="#4a3a5c"/></g><path d="M70 326Q74 262 62 224M230 326Q226 262 238 224" fill="none" stroke="#5fa9d8" stroke-width="5" stroke-linecap="round"/></svg>';
  var EYE = '<svg class="tnHd" viewBox="0 0 90 90" aria-hidden="true"><g stroke="' + INK + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M58 58L80 80" stroke-width="13"/><circle cx="38" cy="38" r="28" fill="#fffdf4"/><path d="M27 27L49 49M49 27L27 49" stroke="#e8372c" stroke-width="7"/></g></svg>';
  var PRT = '<svg class="tnPi" viewBox="0 0 90 76" aria-hidden="true"><g stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"><path d="M24 26V5H66V26Z" fill="#fff"/><path d="M8 24H82V58H8Z" fill="#8a78d8"/><path d="M22 44H68V72H22Z" fill="#fffdf4"/></g><path d="M31 54H58M31 63H49" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><circle cx="71" cy="34" r="4" fill="#5fd4a8"/></svg>';
  function palms(x) { var l = []; function add(c) { if (c && c.length === 1 && l.indexOf(c) < 0 && wordCard(c)) l.push(c); } list(x).forEach(function (n) { if (n.k === 'han') add(n.c); }); x.got.forEach(function (g) { if (g.k === 'han') add(g.c); }); x.h.forEach(add); return l.slice(0, 3); }
  /* 這個字前幾天玩過幾次：0 手心、1 寫在背上、2 只寫一半讓對方補完 */
  function mode(c) { var r = (T.pl || {})[c]; return r ? (r[0] === G.today ? r[1] - 1 : r[1]) % 3 : 0; } // 以前（不算今天）玩過幾天：0 手心、1 背上、2 只寫一半
  function played(c) { var o = T.pl = T.pl || {}, r = o[c]; if (r && r[0] === G.today) return; o[c] = [G.today, r ? r[1] + 1 : 1]; Object.keys(o).forEach(function (k) { if (o[k][0] < G.today - 60) delete o[k]; }); G.save(); }
  function buttons(Bs, a) { Bs.innerHTML = a.map(function (b, k) { return '<button type="button" class="btn' + (b[2] ? ' big' : '') + '" data-k="' + k + '">' + b[0] + '</button>'; }).join(''); $$('button', Bs).forEach(function (b, k) { b.onclick = a[k][1]; }); }
  function palm(x, back) {
    var l = palms(x), i = 0, n = l.length, ok = 0, m, e = layer('tnPl', '<div class="tnPw"><header><h2></h2><span class="tnDs">' + l.map(function () { return '<i></i>'; }).join('') + '</span><button type="button" class="tnX" aria-label="關掉">✕</button></header><div class="tnZ"></div><div class="tnHb"><span class="tnPic"></span><span class="tnIn"></span></div><p class="tnMs" aria-live="polite"></p><div class="tnBs"></div></div>'), Z = $('.tnZ', e), H = $('.tnHb', e), I = $('.tnIn', e), M = $('.tnMs', e), Bs = $('.tnBs', e), h2 = $('h2', e), ds = $$('.tnDs i', e), tick = 0, turn = 0;
    P.loadStd(l); $('.tnX', e).onclick = back; ask();
    function btn(a) { buttons(Bs, a); }
    function swap() { return i === n - 1 && n > 1; } // 最後一個字：換爸媽寫、孩子猜
    function A() { return swap() ? '爸媽' : '孩子'; } function Q() { return swap() ? '孩子' : '爸媽'; } // A 寫的人、Q 猜的人
    function flip(h) { Z.innerHTML = h; G.anim(Z.firstChild, [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 200 }); }
    /* 只寫一半：前面幾筆是黑的，剩下的淡淡的 */
    function part(c, k, red) { var j = P.STD[c]; return '<svg class="tnHf" viewBox="0 0 1024 1024" aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)">' + j.strokes.map(function (s, z) { return '<path d="' + s + '" fill="' + (z < k ? '#23262f' : red ? '#d8432b' : '#ddd5c4') + '"/>'; }).join('') + '</g></svg>'; }
    function cut(c) { return Math.max(1, Math.ceil(P.STD[c].strokes.length / 2)); }
    function word(c) { var w = wordCard(c), t = (w.w || []).filter(function (z) { return z.length < 5 && z.indexOf(c) >= 0; })[0] || c, hit = false; return '<div class="tnCu"><span class="tnWr">' + t.split('').map(function (z) { if (z !== c || hit) return '<s>' + z + '</s>'; hit = true; return '<b class="tnCh">' + (m === 2 ? part(c, cut(c)) : z) + '</b>' + P.zyHTML(w.zy); }).join('') + '</span></div>'; }
    function ask() {
      var c = l[i]; m = mode(c); if (m === 2 && !P.STD[c]) { P.loadStd([c]); m = 0; } tick = 0; e.classList.toggle('tnSw', swap() && m !== 1); $('.tnPic', H).innerHTML = m === 1 ? BACK : HAND(); h2.textContent = (swap() ? ['換爸媽寫手心', '換爸媽寫背上', '換爸媽寫一半'] : ['手心寫字', '寫在背上', '只寫一半'])[m]; I.innerHTML = ''; I.className = 'tnIn'; ds.forEach(function (d, k) { if (!d.className || d.className === 'on') d.className = k === i ? 'on' : ''; }); F.snd('page');
      flip('<button type="button" class="tnCu tnBkS">？<small>字在這裡</small></button>'); M.innerHTML = Q() + '閉眼睛！<br>' + A() + '把字記起來'; $('.tnBkS', Z).onclick = show; btn([['閉好了，翻開', show, 1]]);
    }
    /* 先讓他看到字 2～3 秒，再自己蓋起來 */
    async function show() {
      var c = l[i], me = ++turn, t = 0, b; played(c); flip(word(c)); F.snd('pop'); I.className = 'tnIn'; I.innerHTML = ''; M.innerHTML = m === 2 ? '只寫<b>黑色的</b> ' + cut(c) + ' 筆，<br>剩下的讓' + Q() + '補完' : A() + '看清楚，<br>等一下字會蓋起來'; btn([['記住了', write]]);
      if (m !== 2 && P.STD[c] && !F.calm) { b = $('.tnCh', Z); t = P.strokeOrder(b, c, { size: Math.round(b.getBoundingClientRect().width) || 90, speed: Math.max(1.8, P.STD[c].strokes.length / 4), color: '#d8432b' }) || 0; } await F.wait(Math.max(2300, Math.min(3000, t * 1000 + 900))); if (open === e && me === turn) write();
    }
    function write() {
      turn++; flip('<button type="button" class="tnCu tnBkS" aria-label="再偷看一眼">？<small>再偷看一眼</small></button>'); F.snd('slap'); $('.tnBkS', Z).onclick = show; M.innerHTML = m === 2 ? A() + '用手指寫前 ' + cut(l[i]) + ' 筆就停，<br>' + Q() + '在旁邊<b>把字補完</b>！' : A() + '用手指寫在<b>' + Q() + (m === 1 ? '背上' : '手心') + '</b>，<br>' + Q() + '猜！'; I.className = 'tnIn tnFg'; I.innerHTML = '<svg viewBox="0 0 100 100"><path d="M22 34q24 -14 50 0M46 14q6 34 -18 62M50 44q8 22 26 30" /></svg>'; acts();
    }
    function acts() { btn((tick ? [['換下一個', next]] : []).concat([[m === 2 ? '還補不出來' : '還沒猜到', hard], [m === 2 ? '補完了！' : '猜到了！', yes, 1]])); }
    function hard() { tick++; F.snd('squeak'); F.shake(H, 9); M.innerHTML = ['好癢！寫大一點，<br>一筆一筆慢慢來', '給一個提示：<br>說出它在哪個詞裡', '最後一次，<br>邊寫邊念「橫、豎、撇、捺」'][(tick - 1) % 3]; acts(); }
    function next() { turn++; ds[i].className = 'no'; i++; if (i < n) ask(); else end(); }
    async function yes() {
      var c = l[i], me = ++turn; btn([]); F.snd('drum'); M.textContent = '答案是……'; await F.wait(F.calm ? 80 : 420); if (open !== e || me !== turn) return; I.className = 'tnIn'; I.innerHTML = '<span class="tnAn"></span>'; var t = 0; if (m === 2) $('.tnAn', I).innerHTML = part(c, cut(c), true); else t = P.strokeOrder($('.tnAn', I), c, { size: 210, speed: 3, color: '#d8432b' }) || 0; F.snd('write'); await F.wait(F.calm ? 100 : Math.min(1500, t * 1000 + 100)); if (open !== e || me !== turn) return;
      F.snd('stamp'); var a = F.at(I); F.burst(a[0], a[1], { n: 14, spread: 150 }); flip('<div class="tnCu"><span class="tnWr"><b>' + c + '</b></span></div>'); M.innerHTML = m === 2 ? '補的和紅色的一樣嗎？' : '剛剛寫的，<br><b>每一筆都有</b>嗎？'; btn([['少了，再寫一次', function () { ask(); }], ['都有！', function () { ok++; ds[i].className = 'ok'; i++; if (i < n) ask(); else end(); }, 1]]);
    }
    function end() { e.classList.remove('tnSw'); $('.tnPic', H).innerHTML = HAND(); Z.innerHTML = ''; I.className = 'tnIn'; I.innerHTML = ''; clap(e, H, h2, M, Bs, ok ? '猜到 ' + ok + ' 個字，你們也擊個掌！' : '沒關係，擊個掌，明天再玩！', back); }
  }
  /* 擊掌：隊長跳起來拍一下 */
  async function clap(e, H, h2, M, Bs, say1, back) {
    h2.textContent = '擊掌！'; M.textContent = '啪！'; Bs.innerHTML = ''; var c = el('<span class="tnJp">' + G.capSvg({ mood: 'happy', cls: 'cheer' }) + '</span>'); H.appendChild(c); F.snd('swish'); await G.anim(c, [{ transform: 'translate(-50%,60vh)' }, { transform: 'translate(-50%,-20px) scale(.9,1.1)', offset: 0.75 }, { transform: 'translate(-50%,0)' }], { duration: 460, easing: 'ease-out' }); if (open !== e) return; F.snd('slap'); F.snd('hit'); F.shake(H, 14); var a = F.at(H); F.burst(a[0], a[1], { n: 26, spread: 240 }); F.snd('win'); M.innerHTML = say1; buttons(Bs, [['好了', back, 1]]);
  }

  /* ---------- 抓錯小老師：爸媽當學生，照著念故意算錯的一題，孩子抓錯 ----------
     每一種回傳 { q 題目, w 故意算錯的答案, a 對的答案, ln: [[這一步怎麼念, 1＝這一步故意錯, 對的要怎麼說], …] }。r(小, 大) 給一個整數 */
  function n3(l) { return l[2] * 100 + l[1] * 10 + l[0]; }
  var MK = {
    borrow: function (r) { var a = [r(0, 5), r(3, 8), r(3, 8)], b = [r(a[0] + 1, 9), r(1, a[1] - 1), r(1, a[2] - 1)]; return { q: n3(a) + ' － ' + n3(b), a: n3(a) - n3(b), w: n3(a) - n3(b) + 10, ln: [['個位：' + a[0] + ' 減 ' + b[0] + ' 不夠減，跟十位借 1，' + (a[0] + 10) + ' 減 ' + b[0] + ' 是 ' + (a[0] + 10 - b[0]) + '。'], ['十位：' + a[1] + ' 減 ' + b[1] + ' 是 ' + (a[1] - b[1]) + '。', 1, '十位借走 1，只剩 ' + (a[1] - 1) + '。' + (a[1] - 1) + ' 減 ' + b[1] + ' 是 ' + (a[1] - 1 - b[1]) + '。'], ['百位：' + a[2] + ' 減 ' + b[2] + ' 是 ' + (a[2] - b[2]) + '。']] }; },
    flip: function (r) { var a = [r(0, 5), r(3, 8), r(3, 8)], b = [r(a[0] + 1, 9), r(1, a[1] - 1), r(1, a[2] - 1)]; return { q: n3(a) + ' － ' + n3(b), a: n3(a) - n3(b), w: (a[2] - b[2]) * 100 + (a[1] - b[1]) * 10 + b[0] - a[0], ln: [['個位：' + a[0] + ' 減 ' + b[0] + ' 不夠減，倒過來，' + b[0] + ' 減 ' + a[0] + ' 是 ' + (b[0] - a[0]) + '。', 1, '不能倒過來。要跟十位借 1：' + (a[0] + 10) + ' 減 ' + b[0] + ' 是 ' + (a[0] + 10 - b[0]) + '。'], ['十位：' + a[1] + ' 減 ' + b[1] + ' 是 ' + (a[1] - b[1]) + '。'], ['百位：' + a[2] + ' 減 ' + b[2] + ' 是 ' + (a[2] - b[2]) + '。']] }; },
    carry: function (r) { var a = [r(4, 9), r(2, 5), r(2, 5)], b = [r(11 - a[0] > 9 ? 9 : 11 - a[0], 9), r(1, 8 - a[1]), r(1, 4)], s = a[0] + b[0]; return { q: n3(a) + ' ＋ ' + n3(b), a: n3(a) + n3(b), w: n3(a) + n3(b) - 10, ln: [['個位：' + a[0] + ' 加 ' + b[0] + ' 是 ' + s + '，寫 ' + s % 10 + '。'], ['十位：' + a[1] + ' 加 ' + b[1] + ' 是 ' + (a[1] + b[1]) + '。', 1, '還有進上來的 1：' + a[1] + ' 加 ' + b[1] + ' 再加 1，是 ' + (a[1] + b[1] + 1) + '。'], ['百位：' + a[2] + ' 加 ' + b[2] + ' 是 ' + (a[2] + b[2]) + '。']] }; },
    dot: function (r) { var i = r(1, 9), d = r(1, 9), h = r(1, 9), b = r(2, 9), n = i * 100 + d * 10 + h, w = Why.st(n + b, 2); return { q: Why.st(n, 2) + ' ＋ ' + b, a: Why.st(n + b * 100, 2), w: w, ln: [['把尾巴對齊：' + b + ' 寫在 ' + h + ' 的下面。', 1, '要對齊小數點：' + b + ' 是 ' + b + ' 個一，寫在個位 ' + i + ' 的下面。'], [h + ' 加 ' + b + ' 是 ' + (h + b) + '，前面的照抄。'], ['點上小數點，答案是 ' + w + '。']] }; },
    times: function (r) { var b = r(6, 9), x = r(6, 9), y = r(2, 9), p = x * b, z = p + (r(0, 1) ? b : -b), c = Math.floor(z / 10); return { q: y * 10 + x + ' × ' + b, a: (y * 10 + x) * b, w: y * b * 10 + z, ln: [['個位：' + x + ' 乘 ' + b + ' 是 ' + z + '，寫 ' + z % 10 + '，進 ' + c + '。', 1, x + ' 乘 ' + b + ' 是 ' + p + '，寫 ' + p % 10 + '，進 ' + Math.floor(p / 10) + '。'], ['十位：' + y + ' 乘 ' + b + ' 是 ' + y * b + '，加上進來的 ' + c + '，是 ' + (y * b + c) + '。']] }; },
    carryM: function (r) { var b = r(4, 9), x = r(3, 9), y = r(2, 9), p = x * b, c = Math.floor(p / 10); return { q: y * 10 + x + ' × ' + b, a: (y * 10 + x) * b, w: y * b * 10 + p % 10, ln: [['個位：' + x + ' 乘 ' + b + ' 是 ' + p + '，寫 ' + p % 10 + '。'], ['十位：' + y + ' 乘 ' + b + ' 是 ' + y * b + '，寫 ' + y * b + '。', 1, '還要加進上來的 ' + c + '：' + y * b + ' 加 ' + c + ' 是 ' + (y * b + c) + '。']] }; },
    shift: function (r) { var a = r(12, 49), x = r(2, 9), y = r(2, 9), p = a * x, q = a * y; return { q: a + ' × ' + (y * 10 + x), a: a * (y * 10 + x), w: p + q, ln: [['先乘個位：' + a + ' 乘 ' + x + ' 是 ' + p + '。'], ['再乘十位：' + a + ' 乘 ' + y + ' 是 ' + q + '，也從個位開始寫。', 1, y + ' 在十位，是 ' + q + ' 個十。要從十位開始寫，往左移一格。'], ['加起來：' + p + ' 加 ' + q + ' 是 ' + (p + q) + '。']] }; },
    zero: function (r) { var b = r(3, 6), h = r(1, Math.floor(9 / b)), u = r(Math.ceil(10 / b), 9), a = h * b * 100 + u * b; return { q: a + ' ÷ ' + b, a: h * 100 + u, w: h * 10 + u, ln: [['百位：' + h * b + ' 除以 ' + b + ' 是 ' + h + '。'], ['十位：' + Math.floor(u * b / 10) + ' 不夠分，跳過去。', 1, '不夠分，商的十位要寫 0，不能跳過去。'], ['個位：' + u * b + ' 除以 ' + b + ' 是 ' + u + '，商是 ' + (h * 10 + u) + '。']] }; },
    rem: function (r) { var b = r(12, 23), q = r(2, 4), m = r(1, b - 1), a = q * b + m; return { q: a + ' ÷ ' + b, a: '商 ' + q + ' 餘 ' + m, w: '商 ' + (q - 1) + ' 餘 ' + (m + b), W: [q - 1, m + b], A: [q, m], ln: [['先商 ' + (q - 1) + '：' + b + ' 乘 ' + (q - 1) + ' 是 ' + b * (q - 1) + '。'], [a + ' 減 ' + b * (q - 1) + ' 是 ' + (m + b) + '。'], ['答案是商 ' + (q - 1) + '，餘 ' + (m + b) + '。', 1, '餘數 ' + (m + b) + ' 比 ' + b + ' 大，還可以再分：商 ' + q + '，餘 ' + m + '。']] }; },
    order: function (r) { var b = r(3, 9), c = r(3, 9), a = r(b * c + 6, 96); return { q: a + ' － ' + b + ' × ' + c, a: a - b * c, w: (a - b) * c, ln: [['先算左邊：' + a + ' 減 ' + b + ' 是 ' + (a - b) + '。', 1, '要先算乘的：' + b + ' 乘 ' + c + ' 是 ' + b * c + '，再用 ' + a + ' 去減。'], ['再乘 ' + c + '：' + (a - b) + ' 乘 ' + c + ' 是 ' + (a - b) * c + '。']] }; },
    half: function (r) { var k = r(0, 2), p = r(12, 29), n = r(3, 6), v = p * n, m, d; if (k === 2) { m = r(35, 68); d = r(12, 27); return { q: '小安有 ' + m + ' 張貼紙，小華比小安多 ' + d + ' 張，兩個人一共有幾張？', long: 1, a: m + m + d, w: m + d, ln: [[m + ' 加 ' + d + ' 是 ' + (m + d) + '。'], ['算完了，答案是 ' + (m + d) + ' 張。', 1, '那只是小華的。還要再加小安的 ' + m + ' 張，一共 ' + (m + m + d) + ' 張。']] }; }
      if (!k && v === 100) v = ++p * n; /* 200 減 100 還是 100，錯的就變成對的了 */ m = k ? r(5, 11) : 200; return { q: k ? '一盒餅乾有 ' + p + ' 片，買 ' + n + ' 盒，吃掉 ' + m + ' 片，還剩幾片？' : '一枝筆 ' + p + ' 元，買 ' + n + ' 枝，付 200 元，可以找回幾元？', long: 1, a: k ? v - m : m - v, w: v, ln: [[p + ' 乘 ' + n + ' 是 ' + v + '。'], ['算完了，答案是 ' + v + (k ? ' 片。' : ' 元。'), 1, k ? '還沒算完，吃掉的要減掉：' + v + ' 減 ' + m + ' 是 ' + (v - m) + ' 片。' : '那是要付的錢。找回的是 200 減 ' + v + '，' + (200 - v) + ' 元。']] }; },
    km: function (r) { var a = r(2, 9), b = r(2, 9) * 10 + r(1, 9); return { q: a + ' 公里 ' + b + ' 公尺 ＝ 幾公尺？', a: a * 1000 + b, w: a * 100 + b, ln: [[a + ' 公里是 ' + a * 100 + ' 公尺。', 1, '1 公里是 1000 公尺，' + a + ' 公里是 ' + a * 1000 + ' 公尺。'], ['再加 ' + b + ' 公尺，一共 ' + (a * 100 + b) + ' 公尺。']] }; },
    cm: function (r) { var a = r(2, 9), b = r(1, 9); return { q: a + ' 公尺 ' + b + ' 公分 ＝ 幾公尺？', a: a + '.0' + b, w: a + '.' + b, ln: [[b + ' 公分是 0.' + b + ' 公尺。', 1, '1 公分是 0.01 公尺，' + b + ' 公分是 0.0' + b + ' 公尺。'], ['合起來是 ' + a + '.' + b + ' 公尺。']] }; }
  };
  /* 今天錯的這一題，要出哪幾種 */
  function kindsOf(n) {
    var M = math(n), k = M.w && M.w.k, m = M.m, t = Why.plain(n.t), l = [], dec = m && /\./.test((m.a || '') + (m.b || '')), mul = m && m.op === '×'; if (n.k !== 'num') return l;
    if (k === 'carry') l.push(mul || m && m.ex ? 'carryM' : 'carry'); else if (k === 'zero') { if (m && m.op === '÷') l.push(k); } else if (MK[k]) l.push(k); else if (k === 'place') l.push('dot'); else if (k === 'layer') l.push('shift'); else if (k === 'mul0') l.push('times');
    return l.concat(m && m.op ? m.op === '＋' ? dec ? ['dot', 'carry'] : ['carry'] : m.op === '－' ? dec ? ['dot', 'borrow', 'flip'] : ['borrow', 'flip'] : mul ? m.a.length > 1 && m.b.length > 1 ? ['shift', 'carryM', 'times'] : ['times', 'carryM'] : ['zero', 'rem'] : m && m.ex ? ['order', 'half'] : n.ex ? ['half', 'order'] : /公里/.test(t) ? ['km'] : /公尺/.test(t) && /公分/.test(t) ? ['cm'] : []);
  }
  function lesson(x, seed) { // 三題：先照今天錯的，不夠再拿這幾天的、最常見的來補
    var sets = list(x).map(kindsOf), o = [], i, d = x.d * 131 + (seed || 0) * 17 + 7, more = []; function add(k) { if (k && o.indexOf(k) < 0 && o.length < 3) o.push(k); } function r(a, b) { d = (d * 16807 + 11) % 2147483647; return a + Math.floor(d / 2147483647 * (b - a + 1)); }
    for (i = 0; i < 3; i++) r(0, 1); for (i = 0; i < 4; i++) sets.forEach(function (s) { add(s[i]); }); T.days.slice().reverse().forEach(function (z) { z.no.forEach(function (n) { more = more.concat(kindsOf(n)); }); }); more.concat(x.d % 2 ? ['borrow', 'times', 'carry'] : ['times', 'flip', 'carryM']).forEach(add);
    return o.map(function (k) { var z, n = 0; do { z = MK[k](r); z.k = k; } while (String(z.w) === String(z.a) && n++ < 20); return z; });
  }
  function catchIt(x, back) {
    x.jn = (x.jn || 0) + 1; var l = lesson(x, x.jn), i = -1, got = 0, hint = 0, e = layer('tnJg', '<div class="tnPw"><header><h2>抓錯小老師</h2><span class="tnDs">' + l.map(function () { return '<i></i>'; }).join('') + '</span><button type="button" class="tnX" aria-label="關掉">✕</button></header><div class="tnJ"></div><p class="tnMs" aria-live="polite"></p><div class="tnBs"></div></div>'), J = $('.tnJ', e), M = $('.tnMs', e), Bs = $('.tnBs', e), h2 = $('h2', e), ds = $$('.tnDs i', e); $('.tnX', e).onclick = back;
    J.innerHTML = '<div class="tnJc tnJ0"><p><b>平板只給爸媽看。</b></p><p>爸媽當學生，把算法念出來（照著寫在紙上也可以），<b>有一步會故意錯</b>。</p><p>孩子當老師，聽到不對就喊：<q>等一下！</q></p></div>'; M.innerHTML = ''; buttons(Bs, [['準備好了', next, 1]]);
    function next() {
      i++; hint = 0; if (i >= l.length) return fin(); var z = l[i]; ds.forEach(function (d, k) { if (k === i) d.className = 'on'; }); F.snd('page');
      J.innerHTML = '<div class="tnJc"><p class="tnJq' + (z.long ? ' tnLg' : '') + '">' + z.q + '</p><ol>' + z.ln.map(function (s) { return '<li' + (s[1] ? ' class="tnJb"' : '') + '>' + s[0] + (s[1] ? '<small>故意錯這一步</small>' : '') + '</li>'; }).join('') + '</ol><p class="tnJa">學生的答案：<b>' + z.w + '</b></p></div>'; G.anim(J.firstChild, [{ transform: 'translateX(60px) rotate(2deg)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' }); M.innerHTML = '念給他聽，念慢一點。'; acts();
    }
    function acts() { buttons(Bs, [hint < 2 ? ['他還沒聽出來', help] : ['一起看答案', function () { show(false); }], ['他抓到了！', function () { show(true); }, 1]]); }
    function help() { hint++; F.snd('pop'); var z = l[i], k = z.ln.map(function (s) { return !!s[1]; }).indexOf(true); M.innerHTML = hint < 2 ? '只念第 ' + (k + 1) + ' 步，再念一次。' : '問他：<b>' + (ASK[{ carryM: 'carry' }[z.k] || z.k] || '這一步對嗎？') + '</b>'; F.bump($$('li', J)[k], 1.04); acts(); }
    function show(ok) {
      var z = l[i], b = $('.tnJb', J), a; b.className = 'tnJf'; b.innerHTML = '<s>' + z.ln.filter(function (s) { return s[1]; })[0][0] + '</s><b>' + z.ln.filter(function (s) { return s[1]; })[0][2] + '</b>'; $('.tnJa', J).innerHTML = '對的答案：<b>' + z.a + '</b>'; $$('li', J).forEach(function (q) { if (q !== b) q.classList.add('tnDm'); }); if (ok) { got++; ds[i].className = 'ok'; F.snd('up'); a = F.at(b); F.burst(a[0], a[1], { n: 16, spread: 170 }); } else { ds[i].className = 'no'; F.snd('page'); }
      M.innerHTML = ok ? '請他說說看：那一步要怎麼算？' : '這個錯很會躲，下一題再抓。'; buttons(Bs, [[i < l.length - 1 ? '下一題' : '擊掌！', next, 1]]);
    }
    function fin() { J.innerHTML = '<div class="tnHb">' + HAND() + '</div>'; clap(e, $('.tnHb', J), h2, M, Bs, got ? '抓到 ' + got + ' 個錯，換你們擊掌！' : '先擊個掌，明天再抓！', back); G.save(); }
  }
  /* ---------- 爸媽回一張；孩子也可以寫一張給爸媽（x＝null） ---------- */
  function reply(x) {
    var kd = !x, R = (kd ? T.kr && T.kr.d === G.today && T.kr : x.re) || { ln: [], sk: [] }, back = kd ? kid : function () { card(0); }, ln = R.ln.slice(), sk = R.sk.slice(), log = [], c = 0, pick = -1, cur = null, id = null;
    var e = layer('tnRp', '<div class="tnRw"><header><h2>' + (kd ? '寫給爸媽' : '寫給他，明天送到') + '</h2><button type="button" class="tnX" aria-label="不寫了">✕</button></header><div class="tnPd"><span class="tnHt">用手指寫一句話，或畫一個圖</span></div><div class="tnTl"><span class="tnPs">' + COL.map(function (k, i) { return '<button type="button" data-c="' + i + '" style="--c:' + k + '" aria-label="第 ' + (i + 1) + ' 種顏色"></button>'; }).join('') + '<button type="button" class="tnUn" aria-label="拿掉上一筆">↩</button></span><span class="tnSs">' + STK.map(function (s, i) { return '<button type="button" data-s="' + i + '" aria-label="蓋章：' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</span></div><div class="tnBs"><button type="button" class="btn big" id="tnSend">' + (kd ? '寫好了，放進紙條' : '封起來，請隊長送') + '</button></div></div>'), pd = $('.tnPd', e), sv1;
    function paint() { var o = $('.tnMail', pd); if (o) o.remove(); pd.insertAdjacentHTML('beforeend', mail({ ln: ln, sk: sk })); sv1 = $('svg', pd); $('.tnHt', pd).style.display = ln.length || sk.length ? 'none' : ''; $('#tnSend').disabled = !(ln.length || sk.length); $('.tnUn', e).disabled = !(ln.length || sk.length); }
    function tool() { $$('[data-c]', e).forEach(function (b, i) { b.classList.toggle('on', pick < 0 && i === c); }); $$('[data-s]', e).forEach(function (b, i) { b.classList.toggle('on', pick === i); }); }
    function at(v) { var r = pd.getBoundingClientRect(), b = pd.clientLeft; return [Math.max(0, Math.min(100, (v.clientX - r.left - b) / (r.width - b * 2) * 100)), Math.max(0, Math.min(66, (v.clientY - r.top - b) / (r.height - b * 2) * 66))]; }
    pd.addEventListener('pointerdown', function (v) {
      if (cur || v.button > 0) return; v.preventDefault(); var p = at(v); if (pick >= 0) { if (sk.length > 11) return; sk.push([pick, Math.round(Math.max(9, Math.min(91, p[0]))), Math.round(Math.max(13, Math.min(87, p[1] / 0.66)))]); log.push('s'); paint(); F.snd('stamp'); var z = $$('.tnSt', pd).pop(); G.anim(z, [{ transform: 'translate(-50%,-50%) scale(2.2)', opacity: 0.3 }, { transform: 'translate(-50%,-50%) scale(.9)' }, { transform: 'translate(-50%,-50%)' }], { duration: 200 }); return; }
      id = v.pointerId; try { pd.setPointerCapture(id); } catch (z) {} $('.tnHt', pd).style.display = 'none'; cur = { p: [p], e: D.createElementNS('http://www.w3.org/2000/svg', 'path') }; cur.e.setAttribute('class', 'tnLn'); cur.e.setAttribute('stroke', COL[c]); cur.e.setAttribute('d', Pad.path(cur.p)); sv1.appendChild(cur.e);
    });
    pd.addEventListener('pointermove', function (v) { if (!cur || v.pointerId !== id) return; var p = at(v), q = cur.p[cur.p.length - 1]; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 0.4) return; cur.p.push(p); cur.e.setAttribute('d', Pad.path(cur.p)); });
    function up(v) { if (!cur || v.pointerId !== id) return; ln.push([c, Pad.pack([cur.p], true)]); log.push('l'); cur = null; F.snd('write'); paint(); }
    pd.addEventListener('pointerup', up); pd.addEventListener('pointercancel', up);
    $$('[data-c]', e).forEach(function (b, i) { b.onclick = function () { c = i; pick = -1; F.snd('pop'); tool(); }; }); $$('[data-s]', e).forEach(function (b, i) { b.onclick = function () { pick = pick === i ? -1 : i; F.snd('pop'); tool(); }; });
    $('.tnUn', e).onclick = function () { var k = log.pop() || (sk.length ? 's' : 'l'); if (k === 's') sk.pop(); else ln.pop(); F.snd('peel'); paint(); }; $('.tnX', e).onclick = back; paint(); tool();
    $('#tnSend').onclick = async function () {
      if (this.disabled) return; this.disabled = true; if (kd) T.kr = { d: S.dayNum(), ln: ln, sk: sk }; else x.re = { d: S.dayNum(), ln: ln, sk: sk }; G.save(); F.snd('page'); var W = $('.tnRw', e); W.style.pointerEvents = 'none'; var r = el('<div class="tnMl"><span class="tnEn">' + FOLD + '</span><span class="tnCp">' + G.capSvg({ mood: 'happy', cls: 'walk' }) + '</span><b>' + (kd ? '拿給爸媽看！' : '明天一打開就送到！') + '</b></div>');
      await G.anim(W, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.3) rotate(-6deg)', opacity: 0 }], { duration: 300, easing: 'ease-in' }); if (open !== e) return; W.style.display = 'none'; e.appendChild(r); F.snd('stamp'); await G.anim(r, [{ transform: 'translateX(-60vw)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); await F.wait(F.calm ? 900 : 1100); if (open !== e) return; F.snd('swish'); await G.anim(r, [{ transform: 'none' }, { transform: 'translateX(-24px) scaleX(.94)', offset: 0.25 }, { transform: 'translateX(90vw)' }], { duration: 480, easing: 'ease-in' }); if (open === e) back();
    };
  }

  /* ---------- 隔天：隊長把信送來（排在首頁所有的事前面，看完才往下演） ---------- */
  function waiting() { var d = S.dayNum(); return T.days.filter(function (x) { return x.re && !x.re.see && x.re.d < d; }).pop(); }
  async function deliver() {
    if (open) shut(); var x = waiting(); if (!x) return; var e = layer('tnDv', '<button type="button" class="tnMl" aria-label="拆開爸媽的信"><span class="tnEn">' + FOLD + '</span><span class="tnCp">' + G.capSvg({ mood: 'wow', cls: 'walk' }) + '</span><b>爸媽寫給你的！</b></button>'), b = $('.tnMl', e), end, wait = new Promise(function (r) { end = r; }), busy = false; e.done = end;
    F.snd('boing'); G.anim(b, [{ transform: 'translateX(-80vw)' }, { transform: 'translateX(-40vw) translateY(-30px) rotate(-5deg)', offset: 0.35 }, { transform: 'translateX(-14vw) rotate(4deg)', offset: 0.7 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }).then(function () { var c = $('.tnCp', e); if (c) { c.innerHTML = G.capSvg({ mood: 'happy', cls: 'cheer' }); F.snd('knock'); hop($('.tnEn', e)); } });
    b.onclick = async function () {
      if (busy) return; busy = true; x.re.see = S.dayNum(); G.save(); F.snd('peel'); var a = F.at($('.tnEn', e)); F.burst(a[0], a[1], { n: 18, colors: ['#fffdf4', '#e8372c', '#ffd23e'], spread: 170 }); await G.anim(b, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.2)', opacity: 0 }], { duration: 240 }); if (open !== e) return;
      b.remove(); e.appendChild(el('<div class="tnRd">' + mail(x.re) + '<span class="tnCp">' + G.capSvg({ mood: 'happy', cls: 'wave' }) + '</span><button type="button" class="btn big" data-next>收好，出發！</button></div>')); var st = $$('.tnSt', e), pa = $$('.tnLn', e), go = $('.btn', e); go.onclick = function () { F.snd('coin'); shut(); }; G.anim($('.tnMail', e), [{ transform: 'scale(.3,.1)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
      if (F.calm) return; st.forEach(function (s) { s.style.visibility = 'hidden'; }); var t = draw(pa, 320, Math.min(2200, pa.length * 170)); await F.wait(t + 80); for (var i = 0; i < st.length; i++) { if (open !== e) return; st[i].style.visibility = ''; F.snd('stamp'); G.anim(st[i], [{ transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.9)', opacity: 1 }, { transform: 'translate(-50%,-50%)' }], { duration: 190 }); await F.wait(230); } if (open === e) { F.snd('magic'); hop($('.tnCp', e)); }
    };
    await wait;
  }
  (G.hooks.before = G.hooks.before || []).unshift(deliver);

  /* 清掉：先寫清楚會少掉什麼，按住 3 秒才清。清掉以前先存一份，只留到當天，可以還原一次 */
  var UNDO = 'paperV1_undo';
  function undo() { var u = null; try { u = JSON.parse(localStorage.getItem(UNDO)); } catch (e) {} if (!u) return null; if (u.d !== S.dayNum() || !u.v) { try { localStorage.removeItem(UNDO); } catch (e) {} return null; } return u; }
  function quiet() { Sheet.store.save = function () { return true; }; } // 重新打開以前，不要再把舊的存回去
  function revive() { var u = undo(); if (!u) return; try { localStorage.setItem('paperV1', u.v); localStorage.removeItem(UNDO); } catch (e) { return; } quiet(); location.reload(); }
  function wipe(b) {
    var n = Object.keys(G.crew.team || {}).length, h = G.store.hist.length, t0 = 0, raf = 0, w = T.days.length, bt; b.hidden = false; b.innerHTML = '<p><b>會不見的：</b>' + [n ? n + ' 個隊員' : '', h ? h + ' 張考卷的成績和筆跡' : '', w ? w + ' 天的紙條和信' : '', '漫畫、獎品、兩個人玩的巨人和還沒寫完的考卷'].filter(Boolean).join('、') + '。</p><p><b>不會動到：</b>每日複習的紀錄、一年級的紀錄。</p><button type="button" class="tnHo"><i></i><span>按住 3 秒，全部清掉</span></button><p class="tnFn">按錯了，今天之內可以還原一次。</p>'; b.scrollIntoView({ block: 'nearest' }); bt = $('.tnHo', b);
    function stop() { if (!t0) return; t0 = 0; cancelAnimationFrame(raf); bt.style.setProperty('--p', 0); $('span', bt).textContent = '按住 3 秒，全部清掉'; }
    function run(t) { if (!t0) return; var k = Math.min(1, (performance.now() - t0) / 3000); bt.style.setProperty('--p', k); if (k < 1) { raf = requestAnimationFrame(run); return; } t0 = 0; var v = null; G.save(); try { v = localStorage.getItem('paperV1'); localStorage.setItem(UNDO, JSON.stringify({ d: S.dayNum(), v: v })); } catch (e) { $('span', bt).textContent = '這台平板存不下備份，先不清'; bt.style.setProperty('--p', 0); return; } try { localStorage.removeItem('paperV1'); } catch (e) {} quiet(); location.reload(); }
    bt.addEventListener('pointerdown', function (v) { v.preventDefault(); if (t0) return; try { bt.setPointerCapture(v.pointerId); } catch (z) {} t0 = performance.now(); $('span', bt).textContent = '放開就不清…'; F.snd('pop'); raf = requestAnimationFrame(run); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { bt.addEventListener(k, stop); }); bt.addEventListener('contextmenu', function (v) { v.preventDefault(); });
  }
  /* 清掉以後第一個畫面（「寫一個小」）沒有紙條可以按：在下面放一條「還原」 */
  function undoBar() { var o = $('.tnUd'); if (o) o.remove(); if (!undo()) return; o = el('<div class="tnUd"><span>剛剛清掉了考卷的紀錄</span><button type="button">還原</button></div>'); D.body.appendChild(o); $('button', o).onclick = revive; }
  G.on('home', undoBar); setTimeout(undoBar, 400); // 「寫一個小」那一頁不會叫 home

  /* ---------- 大人設定 ---------- */
  function setting(back, tab) {
    var st = S.load(), SB = ['cn', 'ma', 'na', 'so'], s = tab || 'cn', ud = undo(); function on(u) { return S.unitOn(st, u.k, u.later); } function short(u) { return u.name; }
    var e = layer('tnSe', '<div class="tnRw"><header><h2>大人設定</h2><button type="button" class="tnX" aria-label="回小卡">✕</button></header><h3>考試範圍<small>打勾的才會考，和每日複習同一個開關</small></h3><div class="tnTb">' + SB.map(function (k) { return '<button type="button" data-s="' + k + '">' + G.SUBJ[k] + '</button>'; }).join('') + '</div><div class="tnUs"></div><p class="tnMs" aria-live="polite"></p><div class="tnOp"><button type="button" class="tnSn"></button>' + (ud ? '<button type="button" class="tnBu">還原剛剛清掉的</button>' : '') + '<button type="button" class="tnCl">清掉考卷的紀錄…</button></div><div class="tnLo" hidden></div><p class="tnFn">字、信、紀錄都只留在這台平板。</p></div>'), U = $('.tnUs', e), M = $('.tnMs', e), sn = $('.tnSn', e), cl = $('.tnCl', e);
    function units() { return B.units.filter(function (u) { return u.s === s; }); }
    /* 關掉以後，每一種考卷都還出得了題嗎（例如數學只剩「角度」就沒有直式可以考） */
    function enough(k) { return ({ cn: [['zi'], ['gai']], ma: [['num', false, 'v'], ['num', true]] }[k] || [null]).every(function (t) { var p = t && [{ type: t[0], n: 3, pts: 10 }]; if (p && t.length > 1) p[0].word = t[1]; if (p && t[2]) p[0].calc = t[2]; try { return P.build(st, k, p, S.dayNum(), 7).items.length > 1; } catch (e) { return false; } }); }
    function show() { $$('.tnTb button', e).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === s); }); U.innerHTML = units().map(function (u, i) { return '<label class="' + (on(u) ? 'on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (on(u) ? ' checked' : '') + '><span>' + short(u) + (u.later ? '<small>' + (on(u) ? '' : '還沒教') + '</small>' : '') + '</span></label>'; }).join(''); $$('input', U).forEach(function (b) { b.onchange = function () { var u = units()[+b.getAttribute('data-i')]; st = S.load(); S.setUnit(st, u.k, u.later, b.checked); if (!b.checked && !enough(s)) { S.setUnit(st, u.k, u.later, true); b.checked = true; M.textContent = '這個要留著，不然' + G.SUBJ[s] + '出不了考卷。'; F.snd('huh'); return; } S.save(st); M.textContent = b.checked ? '會考「' + u.name + '」了。' : '先不考「' + u.name + '」。'; F.snd('pop'); var y = U.scrollTop; show(); U.scrollTop = y; }; }); }
    function snd() { sn.textContent = '聲音：' + (F.mute() ? '關' : '開'); sn.classList.toggle('on', !F.mute()); $('#snd').textContent = F.mute() ? '🔇' : '🔊'; }
    $$('.tnTb button', e).forEach(function (b) { b.onclick = function () { s = b.getAttribute('data-s'); M.textContent = ''; F.snd('page'); show(); }; }); sn.onclick = function () { F.mute(!F.mute()); snd(); F.snd('pop'); };
    if (ud) $('.tnBu', e).onclick = revive; cl.onclick = function () { cl.hidden = true; wipe($('.tnLo', e)); };
    $('.tnX', e).onclick = function () { card(back); }; show(); snd();
  }

  /* ---------- 入口：收尾下面那一條、首頁右上角 ---------- */
  G.on('end', function (o) {
    var b = $('#bk', o.foot), x = T.days[T.days.length - 1], h = G.store.hist[G.store.hist.length - 1], lb = h && window.Kinds && Kinds.label ? Kinds.label(h) : ''; if (!b || !x) return; if (lb && x.p.length) { x.p[x.p.length - 1].n = lb.indexOf(G.SUBJ[h.s]) === 0 ? lb : G.SUBJ[h.s] + lb; G.save(); } /* 哪一種考卷：交卷那一刻還沒寫進 hist，到這裡才有 */ b.className = 'btn tnFt'; b.innerHTML = '<i>' + FOLD + '</i><span>給爸媽的紙條</span>'; b.onclick = front; // 換掉「隊員名冊」
    if (F.calm) return; var i = $('i', b); i.style.visibility = 'hidden'; setTimeout(function () { if (!i.isConnected) return; var n = el('<div class="tnCy">' + FOLD + runner(x, { mood: 'happy', cls: 'walk' }) + '</div>'); F.snd('boing'); F.fly(n, [-40, innerHeight - 54], i, { ms: 760, arc: 18, scale: 0.45 }).then(function () { if (!i.isConnected) return; i.style.visibility = ''; F.snd('stamp'); F.bump(b, 1.12); }); }, 900);
  });
  var pin = el('<button type="button" class="tnPin" aria-label="給爸媽">' + CLIP + '<span>給爸媽</span></button>'); $('.bar').insertBefore(pin, $('#snd')); pin.onclick = function () { if (G.phase === 'home') kid(); }; // 孩子自己按的：先看孩子的那一面
  G.on('home', function () { pin.classList.toggle('on', !!news()); }); // 有一張紙考卷等著抽考：紙條上亮一顆燈
  (function (a) { function at() { D.body.classList.toggle('tnHm', !/首頁/.test(a.textContent)); } at(); if (window.MutationObserver) new MutationObserver(at).observe(a, { childList: true, characterData: true, subtree: true }); })($('.bar .home')); // 左上角寫「← 首頁」的都是別的房間：那裡不放紙條

  window.Tonight = { data: T, card: card, kid: kid, front: front, reply: reply, palm: palm, catchIt: catchIt, lesson: lesson, MK: MK, setting: setting, todo: todo, praise: praise, math: math, wrongOf: wrongOf, again: again, shut: shut };
})();
