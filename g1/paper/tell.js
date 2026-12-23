/* =====================================================================
   給大人看（G1Tell）：一年級的小紙條。桌上最下面有一個信封，按了打開，30 秒看完。樣子在 tell.css（class 都是 tl 加大寫開頭）。
     裡面  今天寫了哪幾題（孩子第一次寫的筆跡，不是訂正以後的）→ 哪一個還不熟、錯在哪裡（2＋1 寫成 4）→ 今晚可以玩的一件小事
           → 蓋章、用手寫一句話。放進信封以後，隔天孩子一打開，由他的「人」送來（今天要考「人」的話，信封自己飛來）。
     大人看的字放在 .g1-adult 裡，不用注音；給孩子看的那一面（信封、送信）都有注音。沒有分數、排名、天數。沒有回信的日子什麼都不提。
   存在 g1:paper 的 tell = { days: [最多 3 張 { d 哪天, kd 哪一種考卷, x 再玩一張, qs: [{ k, t, p, c 國字, w 答案, m 算式, ink 第一次的筆跡, v 錯在哪, as 寫成什麼, at 第幾個音, pk 偷看過, mz 隨便畫的 }], ms 寫了多久 }],
                            re: { d 哪天寫的, ink 大人的筆跡, sk 哪個章（0～2，沒蓋是 -1）, see 孩子看過了 } }
   給 app.js 用：note(紀錄, 考卷, 今天) 交卷改完記一次；btn(紀錄)、wire(畫面, 工具) 桌上的信封；mail(紀錄, 今天) 有沒有信、open(w, 工具) 送信。
   ===================================================================== */
(function (root) {
  'use strict';
  var L = {}, F = root.FX, D = document, INK = '#2a1b3d';
  var T = { btn: '給(ㄍㄟˇ)大(ㄉㄚˋ)人(ㄖㄣˊ)看(ㄎㄢˋ)', mail: '有(ㄧㄡˇ)你(ㄋㄧˇ)的(˙ㄉㄜ)信(ㄒㄧㄣˋ)！', tap: '點(ㄉㄧㄢˇ)一(ㄧˋ)點(ㄉㄧㄢˇ)，打(ㄉㄚˇ)開(ㄎㄞ)！' };
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function op(m) { return m.a + (m.op === '+' ? '＋' : '－') + m.b; }
  function word(c) { var o = root.G1P_CHARS.filter(function (x) { return x.c === c; })[0]; return o ? root.G1.stripZy(o.w) : c; }

  /* ---------- 記一張考卷 ---------- */
  L.note = function (st, dr, t, junk) {
    var a = st.tell || (st.tell = { days: [] }); if (dr.told) return; dr.told = 1;
    a.days.push({ d: t, kd: dr.kd || 'zi', x: dr.x || 0, ms: Math.round(dr.ms || 0), qs: dr.qs.map(function (q) { var o = { k: q.k, ink: q.ink, v: q.r.v }; ['t', 'p', 'c', 'w', 'm'].forEach(function (k) { if (q[k] != null) o[k] = q[k]; }); if (q.r.v !== 'ok') { o.as = q.r.as || ''; if (q.r.at != null) o.at = q.r.at; } if (q.peek) o.pk = 1; if (junk && junk(q)) o.mz = q.mz = 1; return o; }) });
    a.days = a.days.slice(-3);
  };

  /* ---------- 錯在哪裡（說得出來才說） ---------- */
  var TN = { '': '一聲', 'ˊ': '二聲', 'ˇ': '三聲', 'ˋ': '四聲' };
  function ans(q) { return q.k === 'math' ? String(q.w != null ? q.w : q.m.c) : q.k === 'zhu' ? q.w : q.c; }
  function why(q) {
    var a, b, n = /^\d+$/.test(q.as || '') && +q.as <= 20 && q.as !== ans(q) ? q.as : ''; if (q.v === 'blank') return '沒有寫'; if (q.v === 'knot') return q.mz ? '像是隨便畫的' : '看不清楚寫什麼';
    if (q.k === 'math') return q.v === 'flip' ? '算對了，數字左右寫反' : q.t === 'cnt' ? (n ? '有 ' + q.m.c + ' 個，寫成 ' + n : '數錯了') : q.t === 'eq' && q.p < 2 ? (n ? '要寫 ' + q.w + '，寫成 ' + n : '看圖數錯了') : n ? op(q.m) + ' 寫成 ' + n : op(q.m) + ' 算錯了';
    if (q.k === 'zhu') { a = root.G1Zhu.split(q.as); b = root.G1Zhu.split(q.w); return q.v === 'tone' ? '聲調寫成' + TN[a.t] + '，要' + TN[b.t] : q.v === 'notone' ? '忘了寫聲調（' + TN[b.t] + '）' : q.v === 'extratone' ? '一聲不用寫聲調，多寫了' : q.v === 'less' ? '少寫了「' + b.s[q.at] + '」' : q.v === 'more' ? '多寫了一個音' : '「' + b.s[q.at] + '」寫成「' + (a.s[q.at] || '？') + '」'; }
    return q.v === 'few' ? '少寫一筆' : q.v === 'many' ? '多寫一筆' : q.as && q.as !== q.c ? '寫成「' + q.as + '」' : '寫成別的字';
  }
  function name(q) { return q.k === 'math' ? (q.t === 'cnt' ? '數一數' : q.t === 'eq' ? '看圖 ' + op(q.m) + '＝' + q.m.c : op(q.m) + '＝') : q.k === 'zhu' ? '「' + q.c + '」的注音' : '「' + q.c + '」'; }
  /* 今晚可以玩的一件小事：看第一個還不熟的是哪一種 */
  function play(q, dy) {
    if (!q) { q = dy.qs.filter(function (x) { return x.k !== 'math'; })[0]; return '今天都會了。請他當老師：他念「' + word(q ? q.c : '人') + '」，換你寫「' + (q ? q.c : '人') + '」，讓他打勾。'; }
    if (q.k === 'math') { var m = q.m; return q.v === 'flip' ? '用手指在桌上寫大大的「' + ans(q) + '」，兩個人一起寫三次，看誰的比較大。' : q.t === 'cnt' ? '拿 ' + m.c + ' 顆糖果或積木，讓他一顆一顆點著數，再換他考你。' : m.op === '+' ? '左手拿 ' + m.a + ' 個、右手拿 ' + m.b + ' 個小東西，合在一起讓他數，再請他說一次「' + m.a + ' 加 ' + m.b + ' 是 ' + m.c + '」。' : '拿 ' + m.a + ' 個小東西，請他拿走 ' + m.b + ' 個，數數看剩下幾個。'; }
    if (q.k === 'zhu') { var s = root.G1Zhu.split(q.w); return /tone/.test(q.v) ? '你念「' + q.c + '」，請他用手指在空中畫出聲調（' + TN[s.t] + (s.t ? ' ' + s.t : '，不用畫') + '），再換他考你一個字。' : '你慢慢念「' + word(q.c) + '」，請他說「' + q.c + '」是哪幾個音：' + s.s.join('、') + '，' + TN[s.t] + '。說對就擊掌。'; }
    return '在他的手心寫「' + q.c + '」，讓他猜是什麼字；再換他寫在你的手心。';
  }

  /* ---------- 章：大拇指、愛心、星星 ---------- */
  function ring(h) { return '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="43" fill="#fff7f5" stroke="#e5383b" stroke-width="6"/><circle r="35" fill="none" stroke="#e5383b" stroke-width="2"/><g fill="none" stroke="#e5383b" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">' + h + '</g></svg>'; }
  var STAMP = [ring('<path d="M-18 -2H-8V20H-18ZM-8 0L2 -22Q12 -22 9 -5H20Q25 0 21 5Q24 10 19 13Q20 19 13 20H-8"/>'), ring('<path d="M0 22C-34 -2 -18 -24 0 -9C18 -24 34 -2 0 22Z" fill="#ff8f9b"/><path d="M-8 0v1M8 0v1M-5 8Q0 12 5 8"/>'), ring('<path d="M0 -24L7 -8L24 -7L11 4L15 21L0 12L-15 21L-11 4L-24 -7L-7 -8Z" fill="#ffd8a0"/><path d="M-5 -1v1M5 -1v1M-4 5Q0 8 4 5"/>')], SN = ['蓋一個讚', '蓋愛心', '蓋星星'];
  function env(open) { return '<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M6 14H114V78H6Z" fill="#fff" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + (open ? '<path d="M6 14L60 -26L114 14Z" fill="#ffe3e0" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' : '<path d="M6 14L60 52L114 14" fill="#ffe3e0" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M60 58C46 48 52 38 60 45C68 38 74 48 60 58Z" fill="#e5383b" stroke="' + INK + '" stroke-width="3"/>') + '</svg>'; }

  /* ---------- 桌上的信封 ---------- */
  L.btn = function (st) { return st.tell && st.tell.days.length ? '<button type="button" class="tlBtn">' + env() + '<span>' + root.G1.zy(T.btn) + '</span></button>' : ''; };
  L.wire = function (s, K) { var b = $('.tlBtn', s); if (!b) return; b.onclick = function () { F.snd('page'); root.G1.stop(); card(K); };
    if (root.location.hash === '#grown') { root.history.replaceState(null, '', root.location.pathname); card(K); } }; // 從選人那一頁的「給爸媽」（paper/glance.js）進來：直接打開
  function date(d) { var x = new Date(d * 864e5); return x.getUTCMonth() + 1 + '/' + x.getUTCDate(); }
  function pic(q) { return q.ink ? root.Pad.svg(q.ink, { width: q.k === 'zhu' ? 4.5 : 6, color: '#23262f', pad: 7 }) : ''; }
  function tiles(dy) { // 看圖寫算式的三格放在一起
    var h = '', i, q, l; for (i = 0; i < dy.qs.length; i++) { q = dy.qs[i]; l = [q]; if (q.t === 'eq') while (dy.qs[i + 1] && dy.qs[i + 1].t === 'eq') l.push(dy.qs[++i]);
      var no = l.filter(function (x) { return x.v !== 'ok'; }); h += '<div class="tlQ' + (no.length ? ' tlNo' : '') + '"><small>' + name(q) + '</small><i>' + l.map(pic).join('') + '</i><em>' + (no.length ? why(no[0]) : l[0].pk ? '看了一下才寫' : '寫對了') + '</em></div>'; } return h;
  }
  /* 老實說。還沒訂正的有幾格：正在訂正的看考卷；考卷不在了，看那一天有沒有寫到最後 */
  function left(st, dy) { var dr = st.draft, n = function (l, f) { return l.filter(f).length; }, d = function (x) { return x.d === dy.d; }; if (dr && dr.d === dy.d && dr.told) return n(dr.qs, function (q) { return q.r && q.r.v !== 'ok' && !q.fixed; }); return n(st.hist || [], d) >= n(st.tell.days, d) ? 0 : n(dy.qs, function (q) { return q.v !== 'ok'; }); }
  function half(st, t) { var dr = root.G1P.draft(st, t); return dr && dr.s === 'write' && dr.i ? '<p><b>新的考卷寫到一半</b>（寫好 ' + dr.i + ' 格，一共 ' + dr.qs.length + ' 格），還沒交。下面是上一張。</p>' : ''; }
  /* 最上面一個燈，和四年級同一把尺（規則在 paper/glance.js 的 low1）。黃燈是請爸媽陪一下，沒有紅燈，不罵孩子 */
  function lamp(dy, ok) {
    var n = dy.qs.length, mz = dy.qs.filter(function (q) { return q.mz; }).length, bk = dy.qs.filter(function (q) { return q.v === 'blank'; }).length, G = root.Glance, y = G && G.low1(n, ok, mz, bk, dy.ms), m = G && G.mins(dy.ms), l = [], s; if (!G) return '';
    if (m) l.push('寫了' + (/^\d/.test(m) ? ' ' : '') + m); if (mz) l.push('<b>' + mz + ' 格亂畫</b>'); if (bk) l.push(bk + ' 格空白'); l.push(n + ' 格寫對 ' + ok + ' 格'); s = y ? ['今天是不是累了？明天我坐旁邊，陪你寫第一個。', '哪一格最難？我們一起寫那一格就好。', '明天你寫一個、我寫一個，好不好？'][dy.d % 3] : '';
    return '<div class="tlLp' + (y ? ' tlY' : '') + '"><i>' + G.lamp(y) + '</i><p>' + l.join('，') + (s ? '<span>說一句：「' + s + '」</span>' : '') + '</p></div>';
  }
  function card(K) {
    var st = K.st(), a = st.tell, dy = a.days[a.days.length - 1], t = K.day(), no = [], bad, ok, h, b, pad, sk, re;
    dy.qs.forEach(function (q) { if ((q.v !== 'ok' || q.pk) && !q.mz /* 隨便畫的不算不熟，不知道他會不會 */ && no.length < 4) no.push(q); }); bad = dy.qs.filter(function (q) { return q.v !== 'ok'; })[0] || no[0]; ok = dy.qs.filter(function (q) { return q.v === 'ok'; }).length; re = a.re && !a.re.see && a.re.d === t ? a.re : null; sk = re ? re.sk : -1;
    var ringNo = Object.keys(st.sum || {}).filter(function (k) { return st.sum[k].w === dy.d; }).filter(function (k) { return !dy.qs.some(function (q) { return q.m && !q.t && root.G1Ring.key(q.m) === k; }); }).slice(0, 2).map(function (k) { return k.replace('+', '＋').replace('-', '－'); }); // 擂台上算錯過的
    h = '<div class="tlBg"><div class="tlCard g1-adult"><button type="button" class="tlX" aria-label="關起來">✕</button>' + half(st, t) + '<h2>' + (dy.d === t ? '今天' : date(dy.d)) + '的考卷</h2>' + lamp(dy, ok) + '<p>' + (ok === dy.qs.length ? '第一次就全部寫對。' : (ok ? '第一次就寫對 ' + ok + ' 格，' : '第一次都沒有寫對，') + (left(st, dy) ? '還有 ' + left(st, dy) + ' 格沒有訂正。' : ok ? '其他的都訂正好了。' : '後來都訂正好了。')) + '下面是他第一次寫的樣子。</p><div class="tlQs">' + tiles(dy) + '</div>' +
      (no.length || ringNo.length ? '<h3>還不熟</h3><ul>' + no.map(function (q) { return '<li><b>' + (q.k === 'math' ? (q.t ? '看圖數數' : '算式') : name(q)) + '</b>　' + (q.v === 'ok' ? '看了一下才寫對' : why(q)) + '</li>'; }).join('') + (ringNo.length ? '<li><b>擂台</b>　' + ringNo.join('、') + ' 算錯過</li>' : '') + '</ul><p class="tlS">這些下次會先考，不用另外叫他罰寫。</p>' : '') +
      '<h3>今晚可以玩（1 分鐘）</h3><p class="tlP">' + play(bad, dy) + '</p><h3>回一張給他</h3><p class="tlS">蓋個章，或是用手寫一句話、畫一個圖。明天他打開時，會由他寫的「人」送來。</p><div class="tlRe"><div class="tlPad"></div><div class="tlSk">' + STAMP.map(function (x, i) { return '<button type="button" data-i="' + i + '" aria-label="' + SN[i] + '">' + x + '</button>'; }).join('') + '</div></div><div class="tlB"><button type="button" class="tlRub">擦掉</button><button type="button" class="tlOk"></button></div></div></div>';
    b = el(h); $$('.tlBg').forEach(function (x) { x.remove(); }); D.body.appendChild(b); D.body.style.overflow = 'hidden';
    pad = root.Pad.make($('.tlPad', b), { ink: '#2f56a8', lw: 4, label: '用手寫一句話', onStroke: say, onClear: say }); if (re && re.ink) pad.load(re.ink);
    function say() { var x = $('.tlOk', b); x.disabled = pad.empty() && sk < 0; x.textContent = re ? '改好了，放回信封' : '放進信封，明天送'; $$('.tlSk button', b).forEach(function (y, i) { y.classList.toggle('on', i === sk); }); } say();
    $$('.tlSk button', b).forEach(function (y, i) { y.onclick = function () { sk = sk === i ? -1 : i; F.snd('stamp'); say(); }; }); $('.tlRub', b).onclick = function () { pad.clear(); };
    function close() { pad.off(); b.remove(); D.body.style.overflow = ''; } $('.tlX', b).onclick = close; b.onclick = function (e) { if (e.target === b) close(); };
    $('.tlOk', b).onclick = function () { a.re = { d: t, ink: pad.save(), w: +(pad.w / pad.h).toFixed(2), sk: sk, see: 0 }; K.save(); F.snd('magic'); $('.tlRe', b).outerHTML = '<p class="tlP">放好了。明天他打開，「人」就會送過去。（今天再打開這裡可以改）</p>'; $('.tlB', b).remove(); pad.off(); setTimeout(function () { if (b.isConnected) close(); }, 2600); };
  }

  /* ---------- 隔天：他的「人」把信送來 ---------- */
  L.mail = function (st, t) { var r = st.tell && st.tell.re; return !!(r && !r.see && r.d < t && (r.ink || r.sk >= 0)); };
  L.open = async function (w, K) {
    var st = K.st(), r = st.tell.re, nap = root.G1P.asleep(st, K.day()).some(function (o) { return o.k === '人'; }), b = el('<div class="tlBg tlM"><div class="tlGo"><i>' + (nap ? '' : K.cap({ mood: 'happy', cls: 'walk', lv: K.capLv() })) + '</i><button type="button" class="tlEnv" data-next aria-label="打開信">' + env() + '</button></div></div>'), g = $('.tlGo', b), e = $('.tlEnv', b), bb, c, ps, S, i, tap = 0;
    $$('.tlBg').forEach(function (x) { x.remove(); }); D.getElementById('app').appendChild(b); F.snd('boing'); await w(K.anim(g, [{ transform: 'translateX(-110vw)' }, { transform: 'translateX(4%)', offset: 0.85 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' })); F.snd('coin'); bb = K.bubble(e, T.mail); K.say(T.mail + T.tap);
    await w(new Promise(function (ok) { e.onclick = function () { F.snd('page'); ok(); }; })); bb.remove(); e.disabled = true; e.removeAttribute('data-next'); e.innerHTML = env(1);
    S = r.ink ? root.Pad.unpack(r.ink) : []; c = el('<div class="tlLt' + (S.length ? '' : ' tlOne') + '">' + (S.length ? '<div class="tlInk" style="aspect-ratio:' + (r.w || 2) + '"><svg viewBox="0 0 100 ' + (100 / (r.w || 2)).toFixed(1) + '" aria-hidden="true">' + S.map(function (s) { return '<path pathLength="1" d="' + root.Pad.path(s) + '"/>'; }).join('') + '</svg></div>' : '') + (r.sk >= 0 ? '<div class="tlSt">' + STAMP[r.sk] + '</div>' : '') + '<button type="button" class="go huge off" data-next aria-label="看完了"><b>➜</b></button></div>'); b.insertBefore(c, g); c.onpointerdown = function () { tap = 1; };
    ps = $$('.tlInk path', c); await w(K.anim(c, [{ transform: 'translateY(40%) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' }));
    for (i = 0; i < ps.length; i++) { ps[i].classList.add('on'); if (!tap && !F.calm) { F.snd('write'); await w(F.wait(Math.min(340, 2600 / ps.length))); } }
    var x = $('.tlSt', c); if (x) { x.classList.add('on'); F.snd('stamp'); F.shake(c, 9); K.sparkle(x); }
    r.see = K.day(); K.save(); await w.ms(500); var gb = $('.go', c); gb.classList.remove('off'); await w(new Promise(function (ok) { gb.onclick = function () { F.snd('pop'); ok(); }; })); b.remove();
  };
  root.G1Tell = L;
})(window);
