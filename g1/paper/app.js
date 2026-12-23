/* =====================================================================
   寫字考卷（一年級）：孩子自己寫的字，寫對了會長出手腳站起來，把小字怪打飛。
   考卷有兩種，輪流（國字、算數，看 kinds.js），一張 4～8 格（數字很快就寫好）；一整天 5～7 分鐘。流程（phase）：
     hello  第一次：一個大格子，寫一個「人」，看看會怎樣 → 他就是隊長，之後都由他說話
     home   桌上：自己寫的朋友們；快忘記的朋友在睡覺，寫對就醒來
     write  先看到整張空的考卷，再拉近一格一格寫；寫完一格拉遠看一下（steps.js）。上面一直有大題名稱。國語考卷有國字和注音（zhu.js），新的字先看、再描、再自己寫
     grade  交卷：一格一格改，對的字站起來打字怪
     fix    寫錯的帶著他再寫一次，一定救得回來
     boss   每寫到第 3 天、第 6 天、第 9 天……：大怪王來了，今天寫的字坐上彈弓，自己拉、自己放
     ring   大怪王沒來的那幾天：數字擂台，寫一個答案出一拳，五題（ring.js）
     end    合照、跳舞、看看明天有什麼
     comic  三格小漫畫，一天一集（comic.js）；shelf 桌上的小書，重看以前的

   規則
     ・寫的時候不說對錯，交卷才知道（寫好的字都閉著眼睛睡覺，對錯都一樣，不要讓他以為已經寫對了）。
     ・批改很寬：歪、抖、大小不一都過；寫成別的字、亂畫不過（看 judge()）。
     ・描紅看筆順：每一筆都要從紅點開始、順著方向寫（看 fits()）。默寫的時候筆順不對還是算對，但是會演一次給他看。
     ・答案要藏好：在考的字，畫面上任何地方都不能看得到（出題的人、別題的語詞、首頁的大牌子）。
     ・以前幾課的字學校教過了，直接寫寫看，第一次就寫對的隔 7 天再考；現在這一課的先看、先描、再自己寫。
     ・寫對 1、2、4、7、14 天後再考；寫錯（算錯也是）、按過「看一下」的明天再考。級數（頭帶、披風…）只會往上，不會掉。
     ・在睡覺的字，今天的考卷一定全部都會考到（最多 5 個），剩下的格子給還沒寫過的字，每次都會有新朋友。同一個字輪流換語詞。
     ・沒有分數、排名、倒數、抽獎；沒來也不會少東西。
   紀錄（都用 G1.store，會自動加上 g1:）
     g1:paper        隊長、每個朋友（筆跡、第幾級、哪一天再考）、哪幾天寫過、教到第幾課、寫到一半的考卷；
                     sum、redo 算式練到哪裡（ring.js）；comic 小漫畫看到第幾集、他畫的東西（comic.js）
     　　　　　　　　zhu 注音考過哪些字（zhu.js）；hand 手寫得多清楚、格子第幾級大小（hand.js）；team[字].pk 上次偷看過（state.js）；tell 給大人看的、大人回的信（tell.js）
     g1:paper:sound  聲音開關（在 index.html 設定 FX_KEY）
     g1:page:paper、g1:days  寫完一張記一次、一格一顆星星（G1.page()），給全家罐和首頁的星星用
   給自動檢查用：window.__g1paper = { state(), judge(), fits(), orderOff() }；往下走的按鈕有 data-next；要寫字的格子都用 Pad.make（want 是答案）。
   ===================================================================== */
(function () {
  'use strict';
  var D = document, F = window.FX, HW = window.HW, app = D.getElementById('app');
  var GAP = [1, 2, 4, 7, 14], LAST = 6, BY = {}, day = G1P.day;
  G1P_CHARS.forEach(function (o) { BY[o.c] = o; });

  /* ---------- 會說的話（都有注音；念的時候會自動拿掉注音） ---------- */
  var T = {
    ask: '寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)「人(ㄖㄣˊ)」，看(ㄎㄢˋ)看(˙ㄎㄢ)會(ㄏㄨㄟˋ)怎(ㄗㄣˇ)樣(ㄧㄤˋ)！',
    ask1: '寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)「人(ㄖㄣˊ)」！',
    like: '不(ㄅㄨˊ)太(ㄊㄞˋ)像(ㄒㄧㄤˋ)喔(ㄛ)，再(ㄗㄞˋ)試(ㄕˋ)一(ㄧˊ)次(ㄘˋ)！',
    from: '從(ㄘㄨㄥˊ)紅(ㄏㄨㄥˊ)點(ㄉㄧㄢˇ)開(ㄎㄞ)始(ㄕˇ)寫(ㄒㄧㄝˇ)！',
    guide: '跟(ㄍㄣ)著(˙ㄓㄜ)鉛(ㄑㄧㄢ)筆(ㄅㄧˇ)，一(ㄧˋ)筆(ㄅㄧˇ)一(ㄧˋ)筆(ㄅㄧˇ)寫(ㄒㄧㄝˇ)！',
    born: '我(ㄨㄛˇ)是(ㄕˋ)你(ㄋㄧˇ)的(˙ㄉㄜ)「人(ㄖㄣˊ)」！',
    foe: '小(ㄒㄧㄠˇ)字(ㄗˋ)怪(ㄍㄨㄞˋ)來(ㄌㄞˊ)了(˙ㄌㄜ)！',
    ready: '我(ㄨㄛˇ)們(˙ㄇㄣ)一(ㄧˋ)起(ㄑㄧˇ)打(ㄉㄚˇ)小(ㄒㄧㄠˇ)字(ㄗˋ)怪(ㄍㄨㄞˋ)！',
    alone: '自(ㄗˋ)己(ㄐㄧˇ)寫(ㄒㄧㄝˇ)寫(˙ㄒㄧㄝ)看(ㄎㄢˋ)！',
    look: '看(ㄎㄢˋ)一(ㄧˊ)下(ㄒㄧㄚˋ)',
    done: '寫(ㄒㄧㄝˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)',
    hand: '交(ㄐㄧㄠ)卷(ㄐㄩㄢˋ)！',
    all: '寫(ㄒㄧㄝˇ)完(ㄨㄢˊ)了(˙ㄌㄜ)！交(ㄐㄧㄠ)卷(ㄐㄩㄢˋ)吧(˙ㄅㄚ)！',
    help: '幫(ㄅㄤ)幫(˙ㄅㄤ)我(ㄨㄛˇ)，再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！',
    help1: '幫(ㄅㄤ)幫(˙ㄅㄤ)我(ㄨㄛˇ)，再(ㄗㄞˋ)數(ㄕㄨˇ)一(ㄧˊ)次(ㄘˋ)！',
    helps: '幫(ㄅㄤ)幫(˙ㄅㄤ)我(ㄨㄛˇ)們(˙ㄇㄣ)！',
    save: '去(ㄑㄩˋ)幫(ㄅㄤ)忙(ㄇㄤˊ)',
    up: '我(ㄨㄛˇ)醒(ㄒㄧㄥˇ)了(˙ㄌㄜ)！',
    ord: '第(ㄉㄧˋ)一(ㄧ)筆(ㄅㄧˇ)從(ㄘㄨㄥˊ)這(ㄓㄜˋ)裡(ㄌㄧˇ)開(ㄎㄞ)始(ㄕˇ)！',
    ord1: '看(ㄎㄢˋ)我(ㄨㄛˇ)一(ㄧˋ)筆(ㄅㄧˇ)一(ㄧˋ)筆(ㄅㄧˇ)寫(ㄒㄧㄝˇ)！',
    diff: '看(ㄎㄢˋ)，這(ㄓㄜˋ)裡(ㄌㄧˇ)不(ㄅㄨˋ)一(ㄧˊ)樣(ㄧㄤˋ)！',
    later: '沒(ㄇㄟˊ)關(ㄍㄨㄢ)係(ㄒㄧˋ)，明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！',
    king: '大(ㄉㄚˋ)怪(ㄍㄨㄞˋ)王(ㄨㄤˊ)來(ㄌㄞˊ)了(˙ㄌㄜ)！',
    pull: '往(ㄨㄤˇ)下(ㄒㄧㄚˋ)拉(ㄌㄚ)，放(ㄈㄤˋ)開(ㄎㄞ)！',
    won: '我(ㄨㄛˇ)們(˙ㄇㄣ)贏(ㄧㄥˊ)了(˙ㄌㄜ)！',
    tking: '明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)，大(ㄉㄚˋ)怪(ㄍㄨㄞˋ)王(ㄨㄤˊ)要(ㄧㄠˋ)來(ㄌㄞˊ)！',
    tgear: '明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)，我(ㄨㄛˇ)會(ㄏㄨㄟˋ)有(ㄧㄡˇ)這(ㄓㄜˋ)個(˙ㄍㄜ)！',
    tpal: '明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)有(ㄧㄡˇ)新(ㄒㄧㄣ)朋(ㄆㄥˊ)友(ㄧㄡˇ)！',
    tnap: '明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)來(ㄌㄞˊ)叫(ㄐㄧㄠˋ)我(ㄨㄛˇ)起(ㄑㄧˇ)床(ㄔㄨㄤˊ)！',
    few1: '我(ㄨㄛˇ)少(ㄕㄠˇ)了(˙ㄌㄜ)一(ㄧˋ)筆(ㄅㄧˇ)！',
    few: '少(ㄕㄠˇ)了(˙ㄌㄜ)紅(ㄏㄨㄥˊ)色(ㄙㄜˋ)這(ㄓㄜˋ)一(ㄧˋ)筆(ㄅㄧˇ)，幫(ㄅㄤ)我(ㄨㄛˇ)補(ㄅㄨˇ)上(ㄕㄤˋ)！',
    many: '我(ㄨㄛˇ)多(ㄉㄨㄛ)了(˙ㄌㄜ)一(ㄧˋ)筆(ㄅㄧˇ)，好(ㄏㄠˇ)重(ㄓㄨㄥˋ)喔(ㄛ)！',
    other: '我(ㄨㄛˇ)變(ㄅㄧㄢˋ)成(ㄔㄥˊ)別(ㄅㄧㄝˊ)的(˙ㄉㄜ)字(ㄗˋ)了(˙ㄌㄜ)！',
    knot: '我(ㄨㄛˇ)打(ㄉㄚˇ)結(ㄐㄧㄝˊ)了(˙ㄌㄜ)！',
    calc: '一(ㄧˋ)起(ㄑㄧˇ)數(ㄕㄨˇ)一(ㄧˋ)數(ㄕㄨˇ)！',
    flip: '算(ㄙㄨㄢˋ)對(ㄉㄨㄟˋ)了(˙ㄌㄜ)！可(ㄎㄜˇ)是(ㄕˋ)我(ㄨㄛˇ)轉(ㄓㄨㄢˇ)錯(ㄘㄨㄛˋ)邊(ㄅㄧㄢ)了(˙ㄌㄜ)。',
    slow: '慢(ㄇㄢˋ)慢(ㄇㄢˋ)看(ㄎㄢˋ)我(ㄨㄛˇ)寫(ㄒㄧㄝˇ)。',
    put: '寫(ㄒㄧㄝˇ)在(ㄗㄞˋ)格(ㄍㄜˊ)子(˙ㄗ)裡(ㄌㄧˇ)！',
    heal: '我(ㄨㄛˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)！謝(ㄒㄧㄝˋ)謝(˙ㄒㄧㄝ)你(ㄋㄧˇ)！',
    photo: '拍(ㄆㄞ)照(ㄓㄠˋ)囉(˙ㄌㄨㄛ)！一(ㄧ)、二(ㄦˋ)、三(ㄙㄢ)！',
    bye: '明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)再(ㄗㄞˋ)來(ㄌㄞˊ)！',
    back: '回(ㄏㄨㄟˊ)家(ㄐㄧㄚ)',
    start: '寫(ㄒㄧㄝˇ)考(ㄎㄠˇ)卷(ㄐㄩㄢˋ)',
    half: '接(ㄐㄧㄝ)著(˙ㄓㄜ)寫(ㄒㄧㄝˇ)',
    hi: '小(ㄒㄧㄠˇ)字(ㄗˋ)怪(ㄍㄨㄞˋ)又(ㄧㄡˋ)來(ㄌㄞˊ)了(˙ㄌㄜ)！',
    nap: '有(ㄧㄡˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)睡(ㄕㄨㄟˋ)著(ㄓㄠˊ)了(˙ㄌㄜ)，寫(ㄒㄧㄝˇ)對(ㄉㄨㄟˋ)就(ㄐㄧㄡˋ)會(ㄏㄨㄟˋ)醒(ㄒㄧㄥˇ)！',
    nap1: '有(ㄧㄡˇ)朋(ㄆㄥˊ)友(ㄧㄡˇ)睡(ㄕㄨㄟˋ)著(ㄓㄠˊ)了(˙ㄌㄜ)！',
    zzz: '寫(ㄒㄧㄝˇ)對(ㄉㄨㄟˋ)我(ㄨㄛˇ)就(ㄐㄧㄡˋ)醒(ㄒㄧㄥˇ)……',
    did: '今(ㄐㄧㄣ)天(ㄊㄧㄢ)寫(ㄒㄧㄝˇ)完(ㄨㄢˊ)了(˙ㄌㄜ)，明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)見(ㄐㄧㄢˋ)！',
    extra: '再(ㄗㄞˋ)玩(ㄨㄢˊ)一(ㄧˋ)張(ㄓㄤ)',
    wait: '寫(ㄒㄧㄝˇ)完(ㄨㄢˊ)考(ㄎㄠˇ)卷(ㄐㄩㄢˋ)，再(ㄗㄞˋ)播(ㄅㄛ)！',
    book: '小(ㄒㄧㄠˇ)漫(ㄇㄢˋ)畫(ㄏㄨㄚˋ)'
  };

  /* ---------- 小工具 ---------- */
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function el(h) { var d = D.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  var rush = 1; /* 改考卷的速度：越改越快，按 ⏩ 更快。1 是平常 */
  function anim(e, fr, o) { if (!e || !e.animate || F.calm) return Promise.resolve(); var a = e.animate(fr, o), ms = ((o.duration || 0) * (o.iterations || 1) + (o.delay || 0)) * rush; if (rush !== 1) a.playbackRate = 1 / rush; return new Promise(function (r) { a.onfinish = r; setTimeout(r, ms + 90); }); }
  function hash(s) { var h = 7, i; s = String(s); for (i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) >>> 0; return h; }
  function isNum(k) { return /^\d+$/.test(k); }
  var COL = ['#ff7a59', '#3fa7f5', '#2fb985', '#9b6bf2', '#ff5f93', '#f2a11f'];
  function col(k) { return COL[hash(k) % COL.length]; }
  /* 有注音的一句話；放不下一行的時候，在逗號、驚嘆號後面換行 */
  function zyLine(t) { return t.replace(/[，！](?=.)/g, '$&|').split('|').map(function (x) { return '<span class="nb">' + G1.zy(x) + '</span>'; }).join(''); }
  function star() { return '<svg class="tw" viewBox="-12 -12 24 24"><path d="M0 -11Q1.6 -1.6 11 0Q1.6 1.6 0 11Q-1.6 1.6 -11 0Q-1.6 -1.6 0 -11Z" fill="#fff" stroke="#ffc93c" stroke-width="1.6"/></svg>'; }

  /* 流程：一次只有一條在跑。換畫面時 turn 會變，舊的那條走到下一個 await 就停下來 */
  var STOP = {}, turn = 0, phase = '';
  function flow(fn) {
    var me = ++turn; rush = 1;
    function w(p) { return Promise.resolve(p).then(function (v) { if (me !== turn) throw STOP; return v; }); }
    w.ms = function (t) { return w(F.wait(F.calm ? Math.min(t, 200) : t * rush)); };
    w.on = function () { return me === turn; };
    Promise.resolve().then(function () { return fn(w); }).catch(function (e) { if (e !== STOP) setTimeout(function () { throw e; }); });
  }
  function go(p) { phase = p; D.documentElement.setAttribute('data-phase', p); }
  window.__g1paper = { state: function () { return phase; }, judge: function (S, want) { return judge(S, want); }, fits: function (s, k, i, kept) { return fits(s, model(k).med, i, kept || []); }, orderOff: function (S, k) { return orderOff(S, k); } };

  /* ---------- 念出來 ---------- */
  var line = '', heard = false;
  /* 念一句，回傳 Promise：念完（或最久等 max 毫秒）才往下走。關掉聲音時只停一下，讓孩子看畫面 */
  function say(t, max) {
    line = t; var n = G1.plain(t).replace(/[^㐀-鿿]/g, '').length, most = Math.min(max || 9e9, 420 + n * 270);
    if (F.mute() || !G1.say(t, { rate: 0.88 })) return F.wait(most * 0.7);
    return new Promise(function (r) { var t0 = Date.now(); (function look() { var dt = Date.now() - t0, on = false; try { on = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} if (dt > most || dt > 500 && !on) r(); else setTimeout(look, 70); })(); });
  }
  /* 有些瀏覽器要孩子碰過螢幕才肯出聲：第一次碰的時候，把剛剛那一句再念一次 */
  D.addEventListener('pointerup', function (e) { if (heard) return; heard = true; if (line && !(e.target.closest && e.target.closest('button,a'))) setTimeout(function () { say(line); }, 30); }, true);
  D.addEventListener('visibilitychange', function () { if (D.hidden) G1.stop(); });

  /* ---------- 紀錄 ---------- */
  var st = load();
  function load() { var s = G1.store.get('paper', null); if (!s || typeof s !== 'object' || s.v !== 1) s = { v: 1, cap: null, team: {}, hist: [], lesson: LAST, draft: null }; return s; }
  function save() { G1.store.set('paper', st); }
  /* 這一張寫了多久（給大人看的，孩子的畫面上沒有）：每碰一次畫面就加上離上一次多久，停超過一分鐘只算一分鐘 */
  var beat = 0; document.addEventListener('pointerdown', function () { var n = Date.now(), dr = st && st.draft; if (dr && !dr.fin && beat && n > beat) dr.ms = (dr.ms || 0) + Math.min(n - beat, 60000); beat = n; }, true);
  function did(t) { return st.hist.some(function (h) { return h.d === t; }); }
  function friends() { return Object.keys(st.team).map(function (k) { return st.team[k]; }); }
  function eqKey(m) { return m.a + m.op + m.b; }
  /* 交卷時記一次。q.r 是批改結果；同一天重考不會再升級 */
  function record(q, ok) {
    if (q.k === 'zhu') return G1Zhu.record(st, q, ok, day()); /* 注音和國字分開記 */
    var t = day(), k = want(q), o = st.team[k], was = o ? o.lv : 0, due = !o || o.due <= t && o.last !== t, e; /* 格子大小改成看「手」，不是看哪個字（hand.js） */
    if (q.t === 'cnt') { st.redo = (st.redo || []).filter(function (r) { return !r.n || r.m.c !== q.m.c; }); if (!ok) st.redo.push({ n: 1, m: q.m, d: t }); }
    if (q.k === 'math') {
      if (!q.t || q.p === 2) { e = eqKey(q.m); st.mq = (st.mq || []).concat(e).slice(-14); G1Ring.note(st, q.m, ok, t); /* 最近考過的不重複；算錯的隔天再考（和數字擂台記在同一個地方，看 ring.js） */ }
      if (ok) { if (!o) o = st.team[k] = { k: k, num: 1, d: t, lv: 0 }; else if (o.last !== t) o.lv = Math.min(6, o.lv + 1); o.ink = q.ink; o.last = t; } q.lv = ok ? o.lv : 0; q.up = ok && o.lv > was; return;
    }
    if (!o) o = st.team[k] = { k: k, d: t, b: 0, lv: 0, due: t };
    else if (ok && due && !q.peek) o.lv = Math.min(6, o.lv + 1); // 自己想起來的才升級
    if (!ok) { o.b = 0; o.due = t + 1; o.hurt = 1; } else if (q.peek) { o.b = Math.max(1, o.b); o.due = t + 1; } else if (due) { o.b = Math.min(5, o.b + (q.kn && !o.n ? 4 : 1)); o.due = t + GAP[o.b - 1]; } // kn：學校教過，第一次就自己寫對，隔 7 天再考
    o.zy = BY[k].zy; o.n = (o.n || 0) + 1; o.last = t; o.pk = ok && q.peek ? 1 : 0; /* 偷看過的隔天先考（state.js 的 due） */ if (ok) { o.ink = q.ink; o.hurt = 0; } q.lv = o.lv; q.up = ok && o.lv > was;
  }

  /* ---------- 批改 ---------- */
  function len(p) { var s = 0, i; for (i = 1; i < p.length; i++) s += Math.sqrt(Math.pow(p[i][0] - p[i - 1][0], 2) + Math.pow(p[i][1] - p[i - 1][1], 2)); return s; }
  function resample(p, n) { var L = len(p), o = [p[0]], i = 1, a = p[0], left = L / (n - 1), need = left, d; if (L < 0.01) { while (o.length < n) o.push(p[0]); return o; } while (o.length < n && i < p.length) { d = Math.sqrt(Math.pow(p[i][0] - a[0], 2) + Math.pow(p[i][1] - a[1], 2)); if (d >= need && d > 0) { a = [a[0] + (p[i][0] - a[0]) * need / d, a[1] + (p[i][1] - a[1]) * need / d]; o.push(a); need = left; } else { need -= d; a = p[i]; i++; } } while (o.length < n) o.push(p[p.length - 1]); return o; }
  function sharp(S) { var n = 0; S.forEach(function (s) { var p = resample(s, 14), i, a, b, d; for (i = 1; i < 13; i++) { a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]); b = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]); d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d; if (d > 1.9) n++; } }); return n; }
  function size(S) { var b = HW.bbox(S); return [Math.max(1, b[2] - b[0]), Math.max(1, b[3] - b[1])]; }
  function ink(S) { return S.reduce(function (a, s) { return a + len(s); }, 0); }
  /* 亂畫：一筆就來來回回畫了好幾趟 */
  function scrib(S) { return S.some(function (s) { var z = size([s]); return len(s) > 4.2 * Math.max(z[0], z[1], 12) || sharp([s]) > 4; }); }
  /* 數字：批改引擎對數字很寬，直線、打叉也會說像，所以多看幾個最基本的樣子 */
  function numOk(S, want) { // 整個歪一邊也算；可是擺正了看明明就是別的數字的（1 歪一點像 7），不能算
    if (numOk1(S, want)) return true; for (var d = 0; d <= 10; d++) if (String(d) !== want && numOk1(S, String(d))) return false;
    return [16, -16, 26, -26].some(function (a) { return numOk1(turned(S, a), want); });
  }
  function turned(S, a) { var k = a * Math.PI / 180, c = Math.cos(k), s = Math.sin(k), b = HW.bbox(S), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; return S.map(function (q) { return q.map(function (p) { return [x + (p[0] - x) * c - (p[1] - y) * s, y + (p[0] - x) * s + (p[1] - y) * c]; }); }); }
  function numOk1(S, want) {
    var r = HW.check(S, want), n = want.length, z = size(S), bend;
    if (!(r.v === 'ok' || r.v === 'unsure' && !r.poor && (!r.as || r.as === want))) return false;
    bend = S.some(function (s) { var a = s[0], b = s[s.length - 1]; return len(s) > 1.09 * Math.max(6, Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2))); });
    return S.length <= 2 * n + 1 && ink(S) / Math.max(z[0], z[1]) <= 4.4 * (n > 1 ? 1.3 : 1) && z[1] / z[0] >= (n > 1 ? 0.4 : 0.6) && sharp(S) <= 2 * n && (bend || /^1+$/.test(want) || /[47]/.test(want) && S.length > n); // 只有 1 可以整個是直的；4 和 7 要嘛有轉彎，要嘛分成好幾筆
  }
  var TURN = { 2: '5', 3: '6', 5: '2', 9: '7' }; // 左右翻過來會像的另一個數字：寫成這個就是算錯，不是寫反
  function mirror(S) { return S.map(function (s) { return s.map(function (p) { return [100 - p[0], p[1]]; }); }); }
  /* 筆畫少的字少一筆，批改引擎常常說看不懂：拿「少了第 i 筆的範字」一筆對一筆比，最像的就是少那一筆。沒有很像就回傳 -1 */
  function lost(S, want) {
    var m = model(want).med, best = 9, at = -1; if (S.length !== m.length - 1) return -1;
    m.forEach(function (_, i) { var d = apart(S, m.filter(function (_, j) { return j !== i; })); if (d < best) { best = d; at = i; } });
    /* 兩筆連在一起寫（連筆）也會少一筆，那不是漏寫 */
    if (at >= 0 && m.some(function (x, i) { return i && apart(S, m.slice(0, i - 1).concat([m[i - 1].concat(x)], m.slice(i + 1))) < best; })) return -1;
    return at;
  }
  /* 先把 A 放大、移到和 B 一樣的位置：回傳 [倍數, x, y] */
  function align(A, B) { var a = HW.bbox(A), b = HW.bbox(B), k = Math.max(b[2] - b[0], b[3] - b[1], 6) / Math.max(a[2] - a[0], a[3] - a[1], 6); return [k, (b[0] + b[2]) / 2 - (a[0] + a[2]) / 2 * k, (b[1] + b[3]) / 2 - (a[1] + a[3]) / 2 * k]; }
  function apart(A, B) { var t = align(A, B), z = Math.max.apply(null, size(B)), d = 0; A.forEach(function (s, i) { var a = resample(s, 12), b = resample(B[i], 12), j; for (j = 0; j < 12; j++) d += Math.sqrt(Math.pow(a[j][0] * t[0] + t[1] - b[j][0], 2) + Math.pow(a[j][1] * t[0] + t[2] - b[j][1], 2)); }); return d / A.length / 12 * 80 / Math.max(z, 20); }
  function gap(a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2)); }
  function mid(p) { var x = 0, y = 0; p.forEach(function (a) { x += a[0]; y += a[1]; }); return [x / p.length, y / p.length]; }
  /* 最彎的地方離「頭尾連線」多遠：一橫大約是 0，豎彎鉤很大 */
  function sag(p) { var a = p[0], b = p[p.length - 1], L = Math.max(1, gap(a, b)), m = 0; p.forEach(function (q) { m = Math.max(m, gap(a, b) < 3 ? gap(a, q) : Math.abs((b[1] - a[1]) * q[0] - (b[0] - a[0]) * q[1] + b[0] * a[1] - b[1] * a[0]) / L); }); return m; }
  /* 兩筆差多遠（位置也算）。rev＝倒過來寫的 */
  function far(a, b, rev) { var n = 12, d = 0, i; a = resample(a, n); b = resample(b, n); for (i = 0; i < n; i++) d += gap(a[rev ? n - 1 - i : i], b[i]); return d / n; }
  /* 描紅的時候，這一筆 s 有沒有照著範字的第 i 筆寫：位置差不多、方向一樣、該彎的有彎；寫小一點、歪一點沒關係。
     kept 是前面已經收下來的筆畫：如果他整個字都寫得偏一邊，就跟著偏 */
  function fits(s, M, i, kept) {
    var m = M[i], L = len(m), tiny = L < 18, x = 0, y = 0, a, b, off, d, c; if (len(s) < Math.min(3, L * 0.3)) return false;
    kept.forEach(function (k, j) { a = mid(resample(k, 12)); b = mid(resample(M[j], 12)); x += (b[0] - a[0]) / kept.length; y += (b[1] - a[1]) / kept.length; }); x = Math.max(-14, Math.min(14, x)); y = Math.max(-14, Math.min(14, y));
    s = s.map(function (p) { return [p[0] + x, p[1] + y]; }); a = mid(resample(s, 12)); b = mid(resample(m, 12)); off = gap(a, b); c = s.map(function (p) { return [p[0] + b[0] - a[0], p[1] + b[1] - a[1]]; }); d = far(c, m);
    if (off > 21 || d > (tiny ? 10 : 13) || !tiny && far(c, m, true) < d || len(s) > L * 2.1 + 14 || len(s) < L * 0.33 || sag(resample(m, 24)) > 11 && sag(resample(s, 24)) < sag(resample(m, 24)) * 0.32) return false;
    var me = far(s, m); return !M.some(function (o, j) { return j > i && me > 9 && Math.min(far(s, o), far(s, o, true)) < me * 0.45; }); // 寫到後面的某一筆去了
  }
  /* 一筆配一筆：孩子寫的 A 各是範字 M 的哪一筆。回傳 [[孩子第幾筆, 範字第幾筆, 差多遠], …] */
  function pair(A, M) { var l = [], ua = {}, um = {}; A.forEach(function (a, i) { M.forEach(function (m, j) { l.push([i, j, Math.min(far(a, m), far(a, m, true))]); }); }); return l.sort(function (x, y) { return x[2] - y[2]; }).filter(function (x) { if (ua[x[0]] || um[x[1]]) return false; return ua[x[0]] = um[x[1]] = true; }); }
  function onto(S, M) { var t = align(S, M); return S.map(function (s) { return s.map(function (p) { return [p[0] * t[0] + t[1], p[1] * t[0] + t[2]]; }); }); }
  /* 字寫對了，筆順對不對。都對回傳 -1，不對就回傳第一個不對的是第幾筆（順序或方向） */
  function orderOff(S, want) {
    var M = model(want).med, A, P, bad = -1; if (S.length !== M.length) return -1; A = onto(S, M); P = pair(A, M).sort(function (x, y) { return x[0] - y[0]; });
    P.some(function (x) { var i = x[0]; if (x[1] !== i && Math.min(far(A[i], M[i]), far(A[i], M[i], true)) > x[2] * 1.7 + 6 || x[1] === i && len(M[i]) > 20 && far(A[i], M[i], true) < far(A[i], M[i]) * 0.5) { bad = i; return true; } }); return bad;
  }
  /* 隨便畫的：一筆來回塗、只點一點、該有好幾筆只畫一條。看不清楚的字不算（給大人的小卡才會說，孩子看到的一樣是「再寫一次」） */
  function junk(q) { if (q.r.v !== 'knot') return false; var S = Pad.unpack(q.ink), z = size(S), std = HW.strokeData[want(q)], n = std ? std.strokes.length : 0; return scrib(S) || Math.max(z[0], z[1]) < 16 || n > 3 && S.length < n * 0.34; }
  /* 回傳 { v }：ok 對、few 少一筆（miss 是哪幾筆）、many 多一筆（extra）、other 寫成別的字、flip 數字左右寫反了、calc 算錯、knot 看不懂、blank 沒寫。sure＝很確定是對的 */
  function judge(S, want) {
    if (!S.length) return { v: 'blank' }; if (G1Zhu.is(want)) return G1Zhu.judge(S, want); /* 寫注音 */
    if (isNum(want)) {
      if (numOk(S, want)) return { v: 'ok', sure: true };
      if (/^[2345679]$/.test(want) && numOk(mirror(S), want) && !(TURN[want] && numOk(S, TURN[want]))) return { v: 'flip' };
      if (scrib(S)) return { v: 'knot' }; var g = HW.check(S, want); return { v: g.v === 'other' || g.as && !g.poor && g.as !== want ? 'calc' : 'knot', as: g.as };
    }
    var r = HW.check(S, want, { also: HW.g1 }), std = HW.strokeData[want], n = std ? std.strokes.length : 0, big, gone = std ? lost(S, want) : -1;
    if (gone >= 0 && r.v !== 'almost') return { v: 'few', miss: [gone] };
    if (r.v === 'ok') return { v: 'ok', sure: true };
    if (r.v === 'other') return { v: 'other', as: r.as };
    if (r.part || r.sure) return { v: 'few', miss: r.miss }; // 只寫了一塊、很確定少一筆：說得出少了哪幾筆
    if (r.poor || r.v === 'blank' || S.length < n * 0.45) return { v: 'knot' };
    if (r.v === 'almost') {
      if (r.miss && r.miss.length && S.length < n) return { v: 'few', miss: r.miss };
      big = (r.extra || []).filter(function (i) { return S[i] && len(S[i]) > 0.24 * Math.max.apply(null, size(S)); }); if (big.length && S.length > n) return { v: 'many', extra: big };
    }
    return { v: 'ok' };
  }

  /* ---------- 範字：國字用教育部筆順，數字用批改引擎裡的樣子。座標都換成 0～100 的格子 ---------- */
  function need(q) { var k = q.k === 'math' ? '' : q.c; return k ? HW.loadStd(k) : Promise.resolve(); }
  /* 其他生字的筆順也在後面慢慢載入（一次四個）：都載好了，批改才分得清楚是「寫成別的字」還是「看不懂」 */
  var warmed = null;
  function warm() { if (!warmed) { var L = G1P_CHARS.map(function (o) { return o.c; }); warmed = new Promise(function (ok) { (function next() { var c = L.splice(0, 4); if (!c.length) return ok(); Promise.all(c.map(function (x) { return HW.loadStd(x); })).then(next); })(); }); } return warmed; }
  function model(k) {
    if (G1Zhu.is(k)) return G1Zhu.model(k);
    if (isNum(k)) {
      var med = [], n = k.length, cw = n > 1 ? 40 : 58, w = n > 1 ? 34 : 50, h = 64;
      k.split('').forEach(function (c, i) { HW.SYM[c][0].split('|').forEach(function (s) { med.push(s.trim().split(/\s+/).map(function (p) { p = p.split(','); return [50 - cw * n / 2 + cw * i + (cw - w) / 2 + p[0] * w / 100, 50 - h / 2 + p[1] * h / 100]; })); }); }); return { med: med };
    }
    var j = HW.strokeData[k]; if (!j) return null;
    return { out: j.strokes, raw: j.medians, med: j.medians.map(function (m) { return m.map(function (p) { return [6 + p[0] / 1024 * 88, 6 + (900 - p[1]) / 1024 * 88]; }); }) };
  }
  var uid = 0, G = 'translate(6 6) scale(.0859375) scale(1 -1) translate(0 -900)';
  function line2(m) { return 'M' + m.map(function (p) { return p[0] + ' ' + p[1]; }).join('L'); }
  var PEN = '<g class="pen"><g transform="rotate(32)"><path d="M-4.6 -10L-4.6 -36L4.6 -36L4.6 -10Z" fill="#ffc93c" stroke="#2a1b3d" stroke-width="1.7" stroke-linejoin="round"/><path d="M0 -35L0 -11" stroke="#e59a12" stroke-width="1.6"/><path d="M0 0L-4.6 -10L4.6 -10Z" fill="#ffe9c9" stroke="#2a1b3d" stroke-width="1.7" stroke-linejoin="round"/><path d="M0 .4L-1.8 -3.6L1.8 -3.6Z" fill="#2a1b3d"/><path d="M-4.6 -36h9.2v-4q0 -3 -4.6 -3t-4.6 3Z" fill="#ff8fa3" stroke="#2a1b3d" stroke-width="1.7" stroke-linejoin="round"/></g></g>';
  /* 放一個範字進格子：.bk 是淡淡的底字、.st 是一筆一筆寫出來的線、.pen 是鉛筆、.dot 是起筆的紅點 */
  function showModel(cell, k, cls) {
    var m = model(k), h, id = 'gp' + (++uid) + '_'; clearModel(cell); if (!m) return null;
    h = '<svg class="md ' + (cls || '') + ' ' + (m.cls || '') + '" viewBox="' + (m.vb || '0 0 100 100') + '" aria-hidden="true">'; /* 注音格是長的 */
    if (m.out) h += '<g transform="' + G + '">' + m.out.map(function (s, i) { return '<path class="bk" data-i="' + i + '" d="' + s + '"/>'; }).join('') + m.out.map(function (s, i) { var L = Math.ceil(len(m.raw[i]) + 260); return '<clipPath id="' + id + i + '"><path d="' + s + '"/></clipPath><g clip-path="url(#' + id + i + ')"><path class="st" data-i="' + i + '" data-l="' + L + '" d="' + line2(m.raw[i]) + '" stroke-width="190" stroke-dasharray="' + L + '" stroke-dashoffset="' + L + '"/></g>'; }).join('') + '</g>';
    else h += m.med.map(function (s, i) { var L = Math.ceil(len(s) + 12); return '<path class="bk num" data-i="' + i + '" d="' + line2(s) + '"/><path class="st num" data-i="' + i + '" data-l="' + L + '" d="' + line2(s) + '" stroke-width="8" stroke-dasharray="' + L + '" stroke-dashoffset="' + L + '"/>'; }).join('');
    h += '<circle class="dot" r="3.6"/>' + PEN + '</svg>'; m.svg = el(h); cell.insertBefore(m.svg, cell.firstChild); return m;
  }
  function clearModel(cell) { $$('.md', cell).forEach(function (x) { x.remove(); }); }
  function wipe(m) { $$('.st', m.svg).forEach(function (s) { s.getAnimations && s.getAnimations().forEach(function (a) { a.cancel(); }); s.style.strokeDashoffset = ''; }); }
  /* 一筆一筆演。o.only 只演哪幾筆、o.sp 快慢、o.quiet 不要聲音 */
  async function play(w, m, o) { // 演完回傳 true；中途被 halt() 停下來就回傳 false
    o = o || {}; if (!m) return false; var me = m.tok = (m.tok || 0) + 1, sp = o.sp || 1, list = o.only || m.med.map(function (_, i) { return i; }), pen = $('.pen', m.svg), k, i, s, ms, pts; wipe(m); m.svg.classList.add('on');
    for (k = 0; k < list.length; k++) {
      i = list[k]; s = $('.st[data-i="' + i + '"]', m.svg); pts = resample(m.med[i], 14); ms = Math.max(230, len(m.med[i]) * 10) / sp; if (!o.quiet) F.combo(k % 12);
      if (F.calm) { s.style.strokeDashoffset = 0; pts = pts[pts.length - 1]; pen.style.transform = 'translate(' + pts[0].toFixed(1) + 'px,' + pts[1].toFixed(1) + 'px)'; await w(F.wait(420 / sp)); if (m.tok !== me) return false; continue; } // 不喜歡動畫的裝置：一筆一筆跳出來
      s.animate([{ strokeDashoffset: s.getAttribute('data-l') }, { strokeDashoffset: 0 }], { duration: ms, fill: 'forwards', easing: 'linear' });
      pen.animate(pts.map(function (p) { return { transform: 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)' }; }), { duration: ms, fill: 'forwards', easing: 'linear' });
      await w(F.wait(ms + 150 / sp)); if (m.tok !== me) return false;
    }
    m.svg.classList.remove('on'); return true;
  }
  function halt(m) { m.tok = (m.tok || 0) + 1; wipe(m); m.svg.classList.remove('on'); }
  /* 下一筆從哪裡開始：那一筆亮起來、起筆的地方有紅點 */
  function hint(m, i) { if (!m) return; $$('.bk', m.svg).forEach(function (b) { b.classList.toggle('nx', +b.getAttribute('data-i') === i); }); var d = $('.dot', m.svg), p = m.med[i]; d.style.display = p ? 'block' : 'none'; if (p) { d.setAttribute('cx', p[0][0].toFixed(1)); d.setAttribute('cy', p[0][1].toFixed(1)); } }

  /* ---------- 角色 ---------- */
  function cap(o) { return Crew.svg(st.cap.ink, Object.assign({ cap: true, col: '#ff7a59' }, o)); }
  function pal(o, x) { return Crew.svg(o.ink, Object.assign({ lv: o.lv, col: col(o.k), dig: !!o.num, cap: o.k === '人', seed: hash(o.k) }, x)); }
  var FOES = [['河', 'water', 8], ['炒', 'fire', 8], ['草', 'grass', 9], ['快', 'heart', 7], ['星', 'star', 9], ['狗', 'beast', 8], ['眼', 'eye', 9], ['糕', 'grain', 9], ['花', 'girl', 8], ['木', 'wood', 7], ['吃', 'mouth', 7], ['雲', 'rain', 8], ['釘', 'metal', 8], ['房', 'house', 8]];
  function foeOf(n) { var f = FOES[n % FOES.length]; return Mon.extra(f[0], f[1], f[2]); }
  function foeSvg(m, mood, o) { return Mon.svg(m, mood || 'idle', Object.assign({ belly: '' }, o)); }
  /* 在格子裡站起來：位置和孩子寫的一模一樣 */
  function stand(cell, S, o) { var h = el('<span class="hero">' + (S.length ? Crew.svg(S, Object.assign({ box: [100, 100] }, o)) : Crew.ghost({ box: [100, 100] })) + '</span>'); cell.appendChild(h); return h; }
  function dress(h, S, o) { h.innerHTML = Crew.svg(S, Object.assign({ box: [100, 100] }, o)); }
  /* 飛到天上，變成一顆星星 */
  function away(fo, m, out) {
    var r = fo.getBoundingClientRect(), n = el('<div style="width:' + r.width + 'px;' + (out === 'zap' ? 'filter:grayscale(1) brightness(.5)' : '') + '">' + foeSvg(m, out === 'flat' ? 'flat' : 'hit', { still: true }) + '</div>'), to = [innerWidth * (0.16 + Math.random() * 0.68), 34 + Math.random() * 40]; fo.style.visibility = 'hidden';
    F.fly(n, fo, to, { ms: 820, arc: 130, scale: 0.07, spin: 1000, ease: 'cubic-bezier(.2,.55,.6,1)' }).then(function () { var s = el('<div class="twk">' + star() + '</div>'); s.style.left = to[0] + 'px'; s.style.top = to[1] + 'px'; F.layer().appendChild(s); F.snd('tick'); setTimeout(function () { s.remove(); }, 700); });
  }
  /* 頭上的話框（t 有注音）。會自己留在螢幕裡面 */
  function bubble(at, t, ms) {
    $$('.say').forEach(function (b) { b.remove(); }); var b = el('<div class="say"><span>' + zyLine(t) + '</span><i></i></div>'), tail = b.lastChild, z; D.body.appendChild(b);
    /* 手機上差一兩個字就放得下一行的，縮小一點點，不要只掉一個字到下一行 */
    b.style.whiteSpace = 'nowrap'; for (z = 1; z > 0.81 && b.firstChild.offsetWidth > innerWidth - 50; z -= 0.03) b.style.fontSize = parseFloat(getComputedStyle(b).fontSize) * 0.97 + 'px'; if (z <= 0.81) b.style.fontSize = b.style.whiteSpace = '';
    var r = at.getBoundingClientRect(), wd = b.offsetWidth, x = Math.max(8, Math.min(innerWidth - wd - 8, r.left + r.width / 2 - wd / 2)), y = r.top - b.offsetHeight - 14; b.style.left = x + 'px'; b.style.top = Math.max(6, y) + 'px'; tail.style.left = Math.max(18, Math.min(wd - 30, r.left + r.width / 2 - x - 10)) + 'px';
    if (ms) setTimeout(function () { b.remove(); }, ms); return b;
  }
  /* 打一下：站起來的字用招式打中字怪，字怪飛走 */
  var moves = [];
  async function hit(w, h, fo, m, o) {
    var mv = o.mv || Moves.pick(o.lv, { num: o.num, last: moves, seed: o.seed || 0 }), res, c; moves.push(mv);
    res = await w(Moves.run(mv, h, fo, { k: (o.k || 1) * Math.max(0.5, rush), txt: o.txt })); F.snd('hit'); if (o.run != null) F.combo(o.run); c = F.at(fo);
    F.burst(c[0], c[1], { n: 14, colors: [Mon.color(m), '#ffd23e', '#fff'], spread: 100 }); F.shake(fo, 8); Mon.mood(fo, 'hit'); await w.ms(res.out === 'flat' ? 160 : 70); away(fo, m, res.out); Moves.rest(h, 300);
  }

  /* ---------- 共用的畫面零件 ---------- */
  function top(mid, link) {
    return '<header class="top">' + (link ? '<a class="ic" href="../" aria-label="回一年級首頁">🏠</a>' : '<button type="button" class="ic" data-home aria-label="回桌上">🏠</button>') + '<div class="mid">' + (mid || '') + '</div><button type="button" class="ic" data-snd aria-label="開關聲音">' + (F.mute() ? '🔇' : '🎵') + '</button></header>';
  }
  function wire() {
    var b = $('[data-snd]', app), h = $('[data-home]', app); if (b) b.onclick = function () { var off = F.mute(!F.mute()); b.textContent = off ? '🔇' : '🎵'; if (off) G1.stop(); else F.snd('pop'); }; if (h) h.onclick = function () { F.snd('page'); home(); };
    $$('[data-again]', app).forEach(function (x) { x.onclick = function () { if (line) { var m = F.mute(); G1.say(line, { rate: 0.8 }); if (!m) F.snd('pop'); } }; });
  }
  var SPK = '<button type="button" class="g1-say" data-again aria-label="再念一次">🔊</button>';
  function logo() { return '<h1 class="logo" aria-label="寫字考卷">' + ['寫(ㄒㄧㄝˇ)', '字(ㄗˋ)', '考(ㄎㄠˇ)', '卷(ㄐㄩㄢˋ)'].map(function (c, i) { return '<span class="t' + i + '">' + G1.zy(c) + '</span>'; }).join('') + '<i class="pk">' + foeSvg(foeOf(4), 'chew') + '</i></h1>'; }
  /* 平板轉向以後，把現在這個畫面重新排一次（格子和筆跡 pad.js 自己會跟著縮放） */
  var refit = null, turning; window.addEventListener('resize', function () { clearTimeout(turning); turning = setTimeout(function () { $$('.say').forEach(function (b) { b.remove(); }); if (refit) refit(); }, 180); });
  function scene(cls, h) { refit = null; $$('.say').forEach(function (b) { b.remove(); }); app.innerHTML = '<section class="sc ' + cls + '">' + h + '</section>'; wire(); scrollTo(0, 0); return app.firstElementChild; }
  function night(on) { D.body.classList.toggle('night', !!on); }
  function padW(cell) { return 2 + cell.getBoundingClientRect().width * 0.028; /* 格子小，筆就細，字寫小一點才不會糊成一團 */ }
  function newPad(cell, want, o) { $$('canvas', cell).forEach(function (c) { c.remove(); }); return Pad.make(cell, Object.assign({ want: want, ink: '#23262f', lw: padW(cell), idle: 750, label: '寫字的格子' }, o)); }
  function sparkle(e) { var c = F.at(e); F.burst(c[0], c[1], { n: 16, spread: 170 }); }

  /* 給數字擂台（ring.js）和小漫畫（comic.js）用的共用工具 */
  var KIT = {
    st: function () { return st; }, save: save, day: day, days: function () { return days(); }, go: go, night: night, scene: scene, top: top, anim: anim, hash: hash, say: say, bubble: bubble, zyLine: zyLine, star: star, away: away, foeOf: foeOf, foeSvg: foeSvg, cap: cap, capLv: capLv, pal: pal,
    newPad: newPad, judge: judge, trace: trace, clearModel: clearModel, sparkle: sparkle, refit: function (f) { if (f) refit = f; if (refit) refit(); },
    /* 今天上場的：隊長，再來是今天寫的字。[筆跡, Crew.svg 的設定] */
    team: function (dr) { return [[st.cap.ink, { cap: true, col: '#ff7a59', lv: capLv(), seed: 3 }]].concat(dr.qs.filter(function (q) { return q.ink && q.c !== '人' && q.k !== 'zhu'; }).map(function (q) { return [q.ink, look(q, 'happy')]; })); },
    /* zhu.js、steps.js 用的 */
    showModel: showModel, hint: hint, play: play, halt: halt, solo: function (w, U, k, o) { return solo(w, U, k, o); }, flinch: function (U) { flinch(U); }, stage: function (dr, cls, who, q) { return stage(dr, cls, who, q); }, hit: hit, flower: function () { return flower(); }, col: col, asker: function () { return cap({ mood: 'happy', cls: 'wave', lv: capLv() }); }, home: function () { home(); }
  };

  /* 被彈掉的那一筆：往下掉、淡掉 */
  function bounce(cell, s) { var g = el('<svg class="md fall" viewBox="0 0 100 100"><path d="' + Pad.path(s) + '"/></svg>'); cell.appendChild(g); anim(g, [{ transform: 'none', opacity: 0.9 }, { transform: 'translateY(-4%) rotate(3deg)', opacity: 0.8, offset: 0.3 }, { transform: 'translateY(30%) rotate(-9deg)', opacity: 0 }], { duration: 460, easing: 'ease-in' }).then(function () { g.remove(); }); }
  /* 亂畫一團：打結給他看，再鬆開 */
  function tied(w, cell, S, pad) { pad.lock(); pad.cv.style.visibility = 'hidden'; var h = stand(cell, S, { hurt: 'knot', mood: 'dizzy' }), b = bubble(cell, T.knot); F.snd('squeak'); F.shake(h, 6); say(T.knot); return w.ms(1200).then(function () { h.remove(); b.remove(); pad.cv.style.visibility = ''; pad.lock(false); }); }
  /* 描一次：底下有淡淡的字，鉛筆先示範（不用看完，手一碰到格子就換他寫）。一筆一筆看，要從紅點開始、順著方向寫；
     不是這一筆就輕輕彈掉，同一筆錯兩次鉛筆再走一次，錯四次就幫他寫這一筆，一定寫得完。回傳筆跡 */
  function trace(w, cell, k, o) {
    o = o || {}; var m = showModel(cell, k, 'ghost'), n = m.med.length, kept = [], miss = 0, said = 0, pad, nudge;
    return w(new Promise(function (res) {
      function demo(only, sp) { clearTimeout(nudge); flowless(w, async function () { if (await w(play(w, m, { only: only, sp: sp, quiet: true }))) { wipe(m); ready(); } }); }
      function ready() { hint(m, kept.length); clearTimeout(nudge); nudge = setTimeout(function () { if (w.on() && !pad.locked) demo([kept.length], 0.8); }, 5200); }
      function back() { pad.load(Pad.pack(kept, true)); }
      function take(s) { kept.push(s); miss = 0; back(); F.combo(kept.length % 12); if (o.stroke) o.stroke(); if (kept.length < n) return ready(); clearTimeout(nudge); halt(m); hint(m, -1); pad.lock(); F.snd('magic'); if (!o.soft) sparkle(cell); /* 描完還沒結束，不要噴彩帶 */ res(Pad.pack(kept, true)); }
      pad = newPad(cell, k, {
        onDown: function () { clearTimeout(nudge); halt(m); hint(m, kept.length); },
        onStroke: function (p) {
          var i = kept.length, S = p.strokes(), s = S[S.length - 1]; if (S.length <= i || p.locked) return; F.snd('write');
          if (len(s) < 3 && len(m.med[i]) > 8) { back(); return ready(); } // 只是點了一下，不算
          if (fits(s, m.med, i, kept)) return take(s);
          if (scrib([s])) { tied(w, cell, [s], p).then(function () { back(); ready(); }, function () {}); return; }
          miss++; F.snd('bad'); bounce(cell, s); back(); if (miss > 3) return take(m.med[i]);
          if (!said++) say(T.from); if (miss > 1) demo([i], 0.8); else ready();
        }
      });
      hint(m, 0); demo(null, o.sp || 1);
    }));
  }
  /* 自己寫（考卷和訂正都用這個）：🧽 點一下退一筆、按住全部擦掉、👀 看一下（o.peek 有給才有）、寫好了（o.big 說太小就請他再寫一次）。回傳筆跡 */
  function solo(w, U, k, o) {
    o = o || {}; return w(new Promise(function (res) {
      var eye = o.peek ? ['eye'] : [], base = ['rub'].concat(eye), pad;
      U.pad = pad = newPad(U.cell, k, { idle: 800, onDown: function () { U.show(base); }, onStroke: function () { F.snd('write'); flinch(U); }, onIdle: function () { U.show(base.concat('next')); }, onClear: function () { U.show(eye); } }); U.show(eye);
      G1Hand.rub(U.rub, function () { return pad; });
      U.eye.onclick = function () { // 看一下：筆順演一次就藏起來
        if (pad.locked || !o.peek) return; o.peek(); pad.clear(); pad.lock(); U.show([]); var m = showModel(U.cell, k, 'demo'); flowless(w, async function () { await w(play(w, m)); await w.ms(500); await w(anim(m.svg, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 })); clearModel(U.cell); pad.lock(false); U.show(eye); say(o.alone || T.alone); });
      };
      U.next.onclick = function () { if (pad.empty() || pad.locked || o.big && o.big(pad)) return; pad.lock(); U.show([]); res(pad.save(true)); };
    }));
  }
  /* ---------- 第一次：寫一個「人」 ---------- */
  function hello() {
    flow(async function (w) {
      go('hello'); night(false); var fm = foeOf(5), s = scene('hello', top('', true) + logo() + '<div class="ask one"><div class="bub"><div class="q">' + G1.zy(T.ask1) + '</div>' + SPK + '</div></div><div class="lot"><div class="foe">' + foeSvg(fm, 'chew') + '</div><div class="pp"><div class="cell"></div></div></div><div class="room"></div>'), cell = $('.cell', s), room = $('.room', s), iv, S, h, c;
      await w(HW.loadStd('人')); say(T.ask); iv = await w(trace(w, cell, '人', { sp: 0.85 })); await w.ms(120);
      /* 活起來了 */
      S = Pad.unpack(iv); st.cap = { d: day(), ink: iv }; st.team['人'] = { k: '人', zy: BY['人'].zy, d: day(), b: 1, lv: 0, due: day() + 1, last: day(), ink: iv }; save();
      F.snd('wake'); var ey = el(Crew.eyes(S, [100, 100], 0)); cell.appendChild(ey); F.shake(cell, 5); await w.ms(520); F.shake(cell, 9); F.snd('squeak'); await w.ms(380); ey.remove(); clearModel(cell);
      $$('canvas', cell).forEach(function (x) { x.remove(); }); h = stand(cell, S, { cap: true, col: '#ff7a59', mood: 'wow' }); F.snd('up'); sparkle(cell);
      await w(anim(h, [{ transform: 'scale(1,.7)' }, { transform: 'translateY(-34px) scale(.92,1.14)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }));
      dress(h, S, { cap: true, col: '#ff7a59', mood: 'happy', cls: 'wave' }); $('.ask', s).classList.add('gone'); bubble(cell, T.born, 2600); await w(say(T.born, 2400)); await w.ms(260);
      /* 考卷飛走，他跳到草地上；偷看的小字怪也跳下來，被一拳打飛 */
      var me = el('<div class="actor me">' + cap({ mood: 'happy', cls: 'cheer' }) + '</div>'), fo = el('<div class="actor foe1">' + foeSvg(fm, 'smirk') + '</div>'), f0 = $('.foe', s), n, big = cell.offsetHeight; room.appendChild(me); room.appendChild(fo); me.style.visibility = fo.style.visibility = 'hidden';
      n = el('<div style="height:' + big + 'px">' + cap({ mood: 'happy', cls: 'walk' }) + '</div>'); h.remove(); F.snd('boing'); anim($('.pp', s), [{ transform: 'none' }, { transform: 'translateY(-130vh) rotate(-16deg)' }], { duration: 560, easing: 'ease-in' }).then(function () { $('.pp', s).style.visibility = 'hidden'; }); if (F.calm) $('.pp', s).style.visibility = 'hidden';
      await w(F.fly(n, cell, me, { ms: 620, arc: 150, scale: me.offsetHeight / big })); me.style.visibility = ''; F.snd('stamp'); F.bump(me, 1.06); await w.ms(120);
      n = el('<div style="width:' + f0.offsetWidth + 'px">' + foeSvg(fm, 'smirk') + '</div>'); f0.style.visibility = 'hidden'; F.snd('squeak'); say(T.foe); await w(F.fly(n, f0, fo, { ms: 620, arc: 150, scale: fo.offsetWidth / f0.offsetWidth, spin: -360 })); fo.style.visibility = ''; F.snd('stamp'); F.bump(fo, 1.12);
      me.innerHTML = cap({ mood: 'fierce', lv: 1 }); await w.ms(800); await hit(w, me, fo, fm, { mv: 'punch', lv: 1 }); await w.ms(480); me.innerHTML = cap({ mood: 'happy', cls: 'cheer', lv: 1 }); F.snd('win'); me.style.left = 'calc(50% - ' + me.offsetWidth / 2 + 'px)'; await w.ms(F.calm ? 0 : 420);
      c = el('<div class="card">' + peekers(1) + '<button type="button" class="go huge" data-next>' + G1.zy(T.start) + '<b>➜</b></button></div>'); room.appendChild(c); $('.go', c).onclick = function () { F.snd('page'); G1.stop(); begin(false); }; bubble(me, T.ready); say(T.ready);
    });
  }
  /* 按鈕後面探頭的三隻小字怪 */
  function peekers(n) { return '<div class="peekers">' + [0, 1, 2].map(function (i) { return '<i>' + foeSvg(foeOf(n + i), ['smirk', 'chew', 'idle'][i]) + '</i>'; }).join('') + '</div>'; }
  /* 旁邊自己跑的小動畫（主流程停了就跟著停，不會丟出錯誤） */
  function flowless(w, fn) { fn().catch(function (e) { if (e !== STOP) setTimeout(function () { throw e; }); }); }

  /* ---------- 出題 ---------- */
  function shuffle(a) { return G1.shuffle(a); }
  function mathQ(n, t) { // n 題；前幾天用小一點的數。以前算錯的先考，最近考過的不重複
    var k = days(), max = k < 2 ? 5 : k < 5 ? 8 : 10, out = [], old = st.mq || [], q, i, tries; function add(m, i) { out.push({ k: 'math', m: m, e: hash(t + ' ' + old.length + ' ' + i) % THING.length }); }
    (st.redo || []).filter(function (r) { return r.d < t && !r.n; }).slice(0, 1).forEach(function (r) { add(r.m, 9); });
    for (i = out.length; i < n; i++) { tries = 0; do { q = k && (t + i) % 2 ? G1M.genSub({ zero: false, same: false, max: max, minA: 3 }) : G1M.genAdd({ zero: false, max: max, minSum: 3 }); } while (++tries < 40 && (out.some(function (o) { return o.m.c === q.c; }) || tries < 30 && old.indexOf(eqKey(q)) >= 0)); add(q, i); } return out;
  }
  var THING = ['🍎', '🍓', '🐟', '⭐', '🌸', '🍪', '🐤', '🎈', '🍊', '🐢'];
  /* 還沒寫過的字：照課次，同一課筆畫少的先 */
  function fresh() { return G1P_CHARS.filter(function (o) { return o.l <= (st.lesson || LAST) && !st.team[o.c]; }).map(function (o, i) { return [o.l * 1000 + o.n * 10 + i / 100, o]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); }
  function compose(extra) {
    var t = day(), all = friends().filter(function (o) { return !o.num && o.ink; }), old = G1P.due(st, t), nap = extra ? [] : old.slice(), nw, zh, qs = []; // 在睡覺的全部都考
    if (extra) old = old.concat(shuffle(all.filter(function (o) { return old.indexOf(o) < 0; }))).slice(0, Math.max(3, old.length)); // 再玩一張：再加幾個隨便挑的
    /* 還沒寫過的字：以前幾課的學校教過了，直接寫寫看（kn），不用先描；現在這一課的先看、先描，一張一個。
       國語考卷的國字最多六格（在睡覺的最多五個，所以每次都會有新朋友），再加一兩題寫注音（zhu.js）；算數考卷三格國字。算式都在算數考卷和擂台 */
    var fr = extra ? [] : fresh(), now = st.lesson || LAST, kn = fr.filter(function (o) { return o.l < now; }), n = Math.max(1, Math.min(3, 5 - old.length)); /* 國字五格左右，留位子給注音 */ nw = days() || !kn.length ? fr.filter(function (o) { return o.l === now; }).slice(0, Math.min(n, kn.length || nap.length > 1 ? 1 : 2)) : [];
    kn = kn.map(function (o) { return { k: 'old', c: o.c, v: 0, kn: 1 }; });
        if (G1P.kind(st) === 'su') return { d: t, x: extra ? 1 : 0, i: 0, s: 'write', kd: 'su', f: t % 97 + st.hist.length * 3, qs: G1Kind.compose({ t: t, max: days() < 3 ? 6 : days() < 6 ? 8 : 10, redo: st.redo, sum: mathQ(1, t), icons: THING.length, rnd: function (n) { return Math.floor(Math.random() * n); },
      old: zhuIn(old.slice(0, 3).map(function (o) { return { k: 'old', c: o.k, v: (o.n || 0) % 2, nap: nap.indexOf(o) >= 0 ? 1 : 0 }; }).concat(kn).slice(0, 3)) }) }; // 算數考卷（kinds.js）：國字一共三格，在睡覺的先；上次注音寫錯的，換掉一個還沒寫過的字
    old = shuffle(old.map(function (o) { return { k: 'old', c: o.k, v: (o.n || 0) % 2, nap: nap.indexOf(o) >= 0 ? 1 : 0 }; }).concat(kn.slice(0, n - nw.length))); nw = nw.map(function (o) { return { k: 'new', c: o.c }; });
    /* 第一格一定是會的（考過的字，沒有就先寫筆畫最少的），新的字不要連在一起；最後寫注音 */
    var k0 = old.findIndex(function (q) { return !q.kn; }); if (k0 > 0) old.unshift(old.splice(k0, 1)[0]); if (k0 < 0) old.sort(function (a, b) { return BY[a.c].n - BY[b.c].n; });
    while (old.length + nw.length) { if (nw.length && (!old.length || qs.length && qs[qs.length - 1].k !== 'new')) qs.push(nw.shift()); else qs.push(old.shift()); }
    zh = zhuFor(qs, days() && qs.length < 7 && !(qs.length > 5) ? 2 : 1); qs = qs.concat(zh); /* 一兩題寫注音，一共 4～8 格 */
    return { d: t, x: extra ? 1 : 0, i: 0, s: 'write', f: t % 97 + st.hist.length * 3, qs: qs };
  }

  /* 挑寫注音的字。這張考卷上看得到注音的字（題目的語詞、要考的國字、描紅時說的話）都不能考 */
  function zhuFor(qs, n, bad) {
    var ban = qs.filter(function (q) { return q.c; }).map(function (q) { return q.c + G1.stripZy(word(q).w); }).join('') + (qs.some(function (q) { return q.k === 'new'; }) ? G1.stripZy(G1Step.T.hide) : '');
    return G1Zhu.pick(st, { t: day(), lesson: st.lesson || LAST, n: n, ban: ban, bad: bad });
  }
  function zhuIn(l) { var z = l.length > 1 && l[l.length - 1].kn ? zhuFor(l.slice(0, -1), 1, true) : []; return z.length ? l.slice(0, -1).concat(z) : l; }

  /* 這一題用哪一個語詞（q.v 是 1 就用第二個） */
  function word(q) { var o = BY[q.c]; return q.v && o.w2 ? { c: o.c, w: o.w2, say: o.say2, pic: o.pic2 } : o; }
  /* 題目那一塊的內容 */
  function pairs(w) { var o = [], re = /([㐀-鿿])\(([^)]+)\)|([^()])/g, m; while ((m = re.exec(w))) o.push(m[3] ? [m[3]] : [m[1], m[2]]); return o; }
  /* 語詞挖空：這個字只留注音；今天也要考的別的字，也只留注音，不能偷看 */
  function holed(o, qs) {
    var P = pairs(o.w), L = P.map(function (p) {
      if (!p[1]) return '<span class="pc1">' + p[0] + '</span>'; if (p[0] === o.c) return '<span class="hole"><i></i>' + G1.zyCol(p[1]) + '</span>';
      if (qs.some(function (q) { return q.c === p[0]; })) return '<span class="hole dim"><i></i>' + G1.zyCol(p[1]) + '</span>'; return G1.zy(p[0] + '(' + p[1] + ')');
    }), cut = P.length > 3 ? 2 : P.length; // 四個字以上，手機上分成兩行
    return '<span class="word"><span>' + L.slice(0, cut).join('') + '</span>' + (cut < L.length ? '<span>' + L.slice(cut).join('') + '</span>' : '') + '</span>';
  }
  function askOld(q, qs) { if (q.k === 'zhu') return G1Zhu.ask(q); /* 不能把注音印在題目上 */ var o = word(q); return '<div class="qc' + (pairs(o.w).length > 3 ? ' long' : '') + '">' + (o.pic ? '<span class="pic">' + o.pic + '</span>' : '') + holed(o, qs) + '</div>'; }
  function askNew(q) { var o = BY[q.c]; return '<div class="qc"><span class="lead">' + G1.zy(o.c + '(' + o.zy + ')') + '</span>' + (o.pic ? '<span class="pic">' + o.pic + '</span>' : '') + '</div>'; }
  function group(n, e, x) { var h = '<span class="grp" style="--n:' + (n < 7 ? n : 5) + '">', i; for (i = 0; i < n; i++) h += '<i class="th' + (i >= n - x ? ' x' : '') + '">' + e + '</i>'; return h + '</span>'; }
  function eq(m) { return '<span class="eq"><b>' + m.a + '</b><i>' + (m.op === '+' ? '＋' : '－') + '</i><b>' + m.b + '</b><i>＝</i></span>'; }
  /* 兩堆排成上下兩排（two）：手機和平板橫放時題目那一塊比較窄；平板直放就左右排，太寬會自動縮小 */
  function askMath(q) {
    if (q.t) return G1Kind.ask(q, st.draft.qs, group, THING[q.e], mini);
    var m = q.m, e = THING[q.e], room = innerWidth < 600 ? 6 : innerWidth > innerHeight ? 8 : 99, two = m.op === '+' && (m.a < 7 ? m.a : 5) + (m.b < 7 ? m.b : 5) > room;
    return '<div class="qm"><div class="ql">' + eq(m) + '<span class="hole"><i></i></span></div><button type="button" class="things' + (two ? ' two' : '') + (m.op === '-' ? ' hdMin' : '') + '" aria-label="數一數">' + (m.op === '+' ? group(m.a, e, 0) + group(m.b, e, 0) : group(m.a, e, 0) /* 全部畫出來，自己劃掉 */) + '</button></div>';
  }
  function sayQ(q) { return q.k === 'zhu' ? G1Zhu.T.ask : q.t ? G1Kind.say(q) : q.k === 'math' ? G1M.askEq(q.m) : word(q).say; }
  function sayA(q) { return q.t && q.p !== 2 ? G1M.numSay(+q.w) : q.k === 'math' ? G1M.readEq(q.m) : word(q).say; }
  function want(q) { return q.w != null ? q.w : q.k === 'math' ? String(q.m.c) : q.c; }
  /* 數一數：點一下數一個，跳出數字；減法只數沒有劃掉的 */
  function counter(box) {
    var L = $$('.th:not(.x)', box).filter(function (x) { return !x.closest('.dimg'); }), n = 0; function one(quiet) { if (!L.length) return 0; if (n >= L.length) { n = 0; L.forEach(function (x) { x.removeAttribute('data-n'); }); } var e = L[n++]; e.setAttribute('data-n', n); F.bump(e, 1.4); if (!quiet) { F.snd('pop'); line = ''; } if (!F.mute()) G1.say(G1M.numSay(n), { rate: 1 }); return n; }
    return { one: one, all: L.length, reset: function () { n = 0; L.forEach(function (x) { x.removeAttribute('data-n'); }); } };
  }

  /* ---------- 寫考卷：一次一格 ---------- */
  /* 上面那一排的小字：寫得很小的字，線也要細一點，不然會糊成一團 */
  function mini(ink) { var b = HW.bbox(Pad.unpack(ink)), z = Math.max(b[2] - b[0], b[3] - b[1], 16); return Pad.svg(ink, { width: (z * 0.095).toFixed(1), pad: z * 0.1 }); }
  /* 出題的人：平常是隊長「人」。今天要考「人」就換別的朋友來，不能讓答案站在旁邊 */
  function asker(dr) {
    var ks = dr.qs.map(want), l; if (ks.indexOf('人') < 0) return cap({ mood: 'happy', cls: 'wave', lv: capLv() });
    l = friends().filter(function (o) { return o.ink && ks.indexOf(o.k) < 0; }).sort(function (a, b) { return b.last - a.last || (a.num || 0) - (b.num || 0); })[0]; return l ? pal(l, { mood: 'happy', cls: 'wave' }) : Crew.nap('ㄖㄣˊ', { col: '#ff7a59' });
  }
  function strip(dr) { return '<div class="strip" style="--n:' + dr.qs.length + '">' + dr.qs.map(function (q, i) { return '<i class="sl' + (i < dr.i ? ' ok' : i === dr.i ? ' now' : '') + '">' + (i < dr.i ? mini(q.ink) : foeSvg(foeOf(dr.f + i), 'idle', { still: true })) + '</i>'; }).join('') + '</div>'; }
  function begin(extra) { var t = day(); if (!st.draft || st.draft.d !== t) { st.draft = compose(extra); save(); } run(); }
  function run() { flow(async function (w) { var dr = st.draft; if (dr.s === 'write') { await writeAll(w, dr); await sheet(w, dr, false); } else await sheet(w, dr, true); if (dr.qs.some(function (q) { return q.r && q.r.v !== 'ok' && !q.fixed; })) await fixAll(w, dr); if (!dr.x && !dr.won && (days() + (did(dr.d) ? 0 : 1)) % 3 === 0) { await boss(w, dr); dr.won = 1; save(); } else if (!dr.won && !dr.rung) { await G1Ring.play(w, dr, KIT); dr.rung = 1; save(); } await finish(w, dr); }); }

  /* 一題的畫面：U.ask() 換題目、U.cell 格子、U.next 往下走的按鈕 */
  function stage(dr, cls, who, q) { // q：這一格（左上角的大題名稱，steps.js）
    var s = scene('write ' + (cls || '') + (dr.kd === 'su' ? ' su' : ''), top(strip(dr)) +
      '<div class="ask"><div class="who">' + who + '</div><div class="bub"><div class="q"></div>' + SPK + '</div></div>' +
      '<div class="lot">' + (q ? G1Step.tab(dr, q) : '') + '<div class="foe"></div><div class="pp"><div class="cell"></div></div></div>' +
      '<div class="tools"><button type="button" class="tool rub" aria-label="退一筆，按住全部擦掉">🧽</button><button type="button" class="tool eye" aria-label="看一下筆順">👀<span>' + G1.zy(T.look) + '</span></button><span class="sp"></span>' +
      '<button type="button" class="go nx" data-next aria-label="寫好了"><span>' + G1.zy(T.done) + '</span><b>➜</b></button></div>');
    var U = { el: s, q: $('.q', s), cell: $('.cell', s), foe: $('.foe', s), who: $('.who', s), rub: $('.rub', s), eye: $('.eye', s), next: $('.nx', s), pp: $('.pp', s) };
    U.show = function (l) { ['rub', 'eye', 'next'].forEach(function (k) { U[k].classList.toggle('off', l.indexOf(k) < 0); }); }; U.show([]); if (q && q.c && q.k !== 'math') G1Zhu.quiet(U, q.c); /* 按鈕上剛好有這個字（看、下、好、了）就拿掉 */
    /* 題目太寬就把那一行縮小一點，不要斷行 */
    U.fit = refit = function () { $$('.qc,.ql,.things', U.q).forEach(function (e) { var k = 1; e.style.setProperty('--k', 1); while (k > 0.45 && e.offsetWidth > U.q.clientWidth + 1) { k -= 0.04; e.style.setProperty('--k', k.toFixed(2)); } }); };
    U.ask = function (h) { U.q.innerHTML = h; U.fit(); };
    return U;
  }
  /* 一開始先看到整張考卷（空的）：今天是哪一種。點一下就開始 */
  function blank(dr, ink) { return G1Kind.sheet(dr, function (q, i, ln) { if (q.k === 'zhu') return '<div class="pc"><div class="ln">' + G1Zhu.pic(q) + '</div><div class="bx">' + G1Zhu.cell(q) + (ink ? ink(q, i) : '') + '</div></div>'; return '<div class="pc"><div class="ln">' + (ln != null ? ln : q.k === 'math' ? eq(q.m) : holed(word(q), dr.qs)) + '</div><div class="bx">' + (ink ? ink(q, i) : '') + '</div></div>'; }, group, THING); }
  function inkIn(q) { return Pad.svg(q.ink, { box: [100, 100], width: q.k === 'zhu' ? 3.4 : 5, color: '#23262f' }); }
  /* 打開先看整張再拉近；寫好一格拉遠，那一格的小字怪被擠到旁邊（steps.js）。at＝剛寫好第幾格，-1 是剛打開 */
  function over(w, dr, at, U) {
    refit = null; $$('.say').forEach(function (x) { x.remove(); }); if (!U) app.innerHTML = '';
    return G1Step.over(w, { at: at, kd: dr.kd || 'zi', html: blank(dr, function (q, i) { return i > at ? '' : inkIn(q) + (i < at ? '<div class="fo">' + foeSvg(foeOf(dr.f + i), 'idle', { still: true }) + '</div>' : ''); }), foe: function (i) { return foeSvg(foeOf(dr.f + i), 'chew', { still: true }); }, fit: function (b) { G1Kind.fit(b, 20); }, say: function () { return say(G1Kind.name(dr.kd), 1900); },
      near: function () { var r, p; if (U && U.cell.isConnected) { r = U.pp.getBoundingClientRect(); return [r.left + 20, r.top + 20, r.width - 40]; } p = el('<div style="width:var(--cell)"></div>'); app.appendChild(p); r = p.offsetWidth; p.remove(); return innerWidth > innerHeight ? [innerWidth - r - 42, (innerHeight - r) / 2 + 30, r] : [(innerWidth - r) / 2, innerWidth < 600 ? 252 : 344, r]; } });
  }
  async function writeAll(w, dr) {
    go('write'); night(false); await w(Promise.all(dr.qs.map(need))); var who = asker(dr); if (!dr.i) await over(w, dr, -1);
    while (dr.i < dr.qs.length) {
      var q = dr.qs[dr.i], U = stage(dr, q.k, who, q), fm = foeOf(dr.f + dr.i); U.foe.innerHTML = foeSvg(fm, 'smirk'); U.ask(q.k === 'math' ? askMath(q) : q.k === 'new' && !q.seen ? askNew(q) : askOld(q, dr.qs)); F.snd('page');
      var slide = anim(U.pp, [{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); /* 已經從整張考卷拉近了 */ anim(U.foe, [{ transform: 'translateY(70%)' }, { transform: 'translateY(-8%)' }, { transform: 'none' }], { duration: 420, delay: 380, easing: 'ease-out', fill: 'backwards' });
      if (q.k === 'new' && !q.seen) { await w(slide); await learn(w, U, q); q.seen = 1; save(); }
      await exam(w, U, q, dr, slide); G1Hand.note(st, q, Pad.unpack(q.ink), judge(Pad.unpack(q.ink), want(q)).v, day()); /* 寫得清不清楚，決定下一格多大 */ await done1(w, U, q, dr); await G1Hand.rest(w, KIT, dr, who); /* 寫一半休息一下 */
    }
  }
  /* 隊長的配件看總共寫過幾天（不用連續）：看 state.js */
  function days() { return G1P.days(st); }
  function capLv(n) { return G1P.capLv(n == null ? days() : n); }
  /* 新的字：鉛筆示範，孩子跟著描；描好了，淡淡的字說「換你了」再躲起來（steps.js），換他自己寫 */
  async function learn(w, U, q) { say(sayQ(q) + '。' + T.guide); var ink = await w(trace(w, U.cell, q.c, { soft: 1, stroke: function () { flinch(U); } })); await w.ms(200); await G1Step.hide(w, KIT, U, ink, model(q.c).med); }
  function flinch(U) { Mon.mood(U.foe, 'scared'); F.shake(U.foe, 5); clearTimeout(U.ft); U.ft = setTimeout(function () { Mon.mood(U.foe, 'idle'); }, 900); }
  /* 考這一格：不說對錯，寫好按箭頭 */
  async function exam(w, U, q, dr, slide) {
    await G1Hand.cell(w, KIT, U, q, want(q)); /* 手越來越會寫，格子慢慢變小 */ if (q.k === 'zhu') return G1Zhu.exam(w, U, q, dr, KIT, slide); /* 寫注音 */
    if (q.k === 'new') U.ask(askOld(q, dr.qs)); say(sayQ(q));
    if (q.k === 'math') G1Hand.things(w, KIT, U, q, counter); /* 減法自己劃掉；隔天再來先不給圖 */ await w(slide);
    q.ink = await w(solo(w, U, want(q), { big: G1Hand.big(KIT, U, q, dr), peek: q.k === 'math' ? null : function () { q.peek = 1; save(); } }));
  }
  /* 寫好一格，小字怪的反應（每一格輪流換；和寫得對不對沒有關係，不能讓他猜到） */
  function antic(U, n) {
    var f = U.foe, big = innerWidth < 600 ? 0.7 : 1; function mood(m, ms) { setTimeout(function () { if (f.isConnected) Mon.mood(f, m); }, ms || 0); } function snd(s, ms) { setTimeout(function () { if (f.isConnected) F.snd(s); }, ms || 0); }
    switch (n % 6) {
      case 0: mood('scared'); snd('squeak'); return anim(f, [{ transform: 'none' }, { transform: 'translateY(-26%) scale(.94,1.12)', offset: 0.25 }, { transform: 'translateY(78%)', offset: 0.6 }, { transform: 'translateY(78%)' }], { duration: 760, fill: 'forwards' }); // 嚇得躲起來
      case 1: mood('hug'); snd('splat', 330); mood('chomp', 330); setTimeout(function () { if (U.pp.isConnected) F.shake(U.pp, 12 * big); }, 340); return anim(f, [{ transform: 'none' }, { transform: 'rotate(14deg) scale(1.12,1.16)', offset: 0.42 }, { transform: 'rotate(-20deg) scale(.96)', offset: 0.5 }, { transform: 'none' }], { duration: 760 }); // 打噴嚏
      case 2: mood('happy'); snd('boing'); mood('hit', 380); snd('stamp', 380); return anim(f, [{ transform: 'none' }, { transform: 'scale(1.15,.7)', offset: 0.14 }, { transform: 'translateY(-150%) rotate(200deg)', offset: 0.5 }, { transform: 'translateY(4%) rotate(360deg) scale(1.2,.72)', offset: 0.85 }, { transform: 'rotate(360deg)' }], { duration: 780 }); // 跳太高跌下來
      case 3: mood('chomp'); snd('chomp'); mood('smug', 420); snd('gulp', 420); setTimeout(function () { if (U.pp.isConnected) F.shake(U.pp, 7); }, 60); return anim(f, [{ transform: 'none' }, { transform: 'translateY(34%) rotate(-10deg)', offset: 0.2 }, { transform: 'translateY(26%) rotate(8deg)', offset: 0.45 }, { transform: 'none' }], { duration: 740 }); // 咬一口考卷
      case 4: mood('flat'); snd('swish'); snd('splat', 330); return anim(f, [{ transform: 'none' }, { transform: 'rotate(-12deg)', offset: 0.25 }, { transform: 'translate(40%,60%) rotate(96deg)', offset: 0.65 }, { transform: 'translate(46%,66%) rotate(92deg)' }], { duration: 740, fill: 'forwards' }); // 昏倒
      default: mood('happy'); snd('squeak'); snd('squeak', 190); snd('squeak', 380); return anim(f, [0, -9, 9, -9, 9, -6, 0].map(function (r, i) { return { transform: 'rotate(' + r + 'deg) translateY(' + (i % 2 ? -8 : 0) + '%)' }; }), { duration: 720 }); // 笑到發抖
    }
  }
  /* 寫好一格：字閉上眼睛（交卷才會醒），小字怪有反應，然後拉遠看整張考卷 */
  async function done1(w, U, q, dr) {
    G1.stop(); var S = Pad.unpack(q.ink), z = el(Crew.eyes(S, [100, 100], 3)); U.cell.appendChild(z); F.snd('pop'); antic(U, dr.f + dr.i); anim(z, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); await w.ms(F.calm ? 200 : 520);
    dr.i++; save(); await over(w, dr, dr.i - 1, U);
  }

  /* ---------- 整張考卷 ---------- */
  async function sheet(w, dr, after) {
    if (after) await w(Promise.all(dr.qs.map(need))); if (!after) go('write'); night(false);
    var n = dr.qs.length, s = scene('sheet', top('') + '<div class="paper kd k-' + (dr.kd || 'zi') + '">' + blank(dr, function (q, i) { return inkIn(q) + (q.nap && !after ? '<i class="zz" aria-hidden="true"><b>z</b><b>z</b><b>z</b></i>' : '') + '<div class="fo">' + foeSvg(foeOf(dr.f + i), 'smirk') + '</div>'; }) + '</div><div class="foot"></div>'), foot = $('.foot', s), C = $$('.pc', s); (refit = function () { G1Kind.fit(s); /* 兩種考卷都分大題 */ })();
    if (!after) {
      F.snd('page'); anim($('.paper', s), [{ transform: 'scale(1.5) translateY(-10%)', opacity: 0.3 }, { transform: 'scale(.97)' }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'ease-out' }); say(T.all);
      foot.innerHTML = '<div class="cp">' + cap({ mood: 'happy', cls: 'cheer', lv: capLv() }) + '</div><button type="button" class="go huge" data-next>' + G1.zy(T.hand) + '</button>';
      await w(new Promise(function (r) { $('.go', foot).onclick = function () { F.snd('stamp'); r(); }; })); go('grade'); G1.stop(); foot.innerHTML = ''; dr.s = 'grade'; await w(Promise.race([warm(), F.wait(1500)])); await w.ms(250);
      /* 先改寫對的：一隻一隻站起來打；剩下沒站起來的，最後一起請他幫忙 */
      G1Kind.swap(dr.qs, function (ink, k) { return judge(Pad.unpack(ink), k).v === 'ok'; }); dr.qs.forEach(function (q) { if (!q.r) { q.r = judge(Pad.unpack(q.ink), want(q)); record(q, q.r.v === 'ok'); if (q.r.v === 'ok' && q.k !== 'math' && q.k !== 'zhu') q.ord = orderOff(Pad.unpack(q.ink), q.c); } }); G1Tell.note(st, dr, day(), junk); /* 記給大人看的（訂正以前的筆跡） */ save();
      var hits = 0, i, told = 0, ff = null; moves = []; for (i = 0; i < n; i++) if (dr.qs[i].r.v === 'ok') { rush = ff && ff.on ? 0.4 : Math.max(0.6, 1 - hits * 0.1); await win(w, C[i], dr.qs[i], foeOf(dr.f + i), hits++, told); if (dr.qs[i].ord >= 0) told = 1; if (hits === 2 && n > 4 && !F.calm) { ff = el('<button type="button" class="tool hdFf" aria-label="快一點">⏩</button>'); foot.appendChild(ff); ff.onclick = function () { this.on = 1; this.classList.add('on'); rush = 0.4; F.snd('pop'); }; } } rush = 1; if (ff) ff.remove();
      var left = C.filter(function (_, i) { return dr.qs[i].r.v !== 'ok'; }); if (left.length) await lose(w, left, dr.qs.filter(function (q) { return q.r.v !== 'ok'; }));
      dr.s = 'fix'; save(); await w.ms(500);
    } else { go('grade'); dr.qs.forEach(function (q, i) { if (!q.r) { q.r = judge(Pad.unpack(q.ink), want(q)); record(q, q.r.v === 'ok'); } var b = $('.bx', C[i]); if (q.r.v === 'ok' || q.fixed) { $('.fo', b).remove(); if (q.k === 'zhu') G1Zhu.stand(KIT, b, q); else stand(b, Pad.unpack(q.ink), look(q, 'happy')); $('.ink', b).style.visibility = 'hidden'; } else { hurtIn(C[i], q); Mon.mood($('.fo', b), 'smug'); } }); dr.s = 'fix'; save(); }
    var bad = dr.qs.filter(function (q) { return q.r.v !== 'ok' && !q.fixed; }); if (!bad.length) return;
    foot.innerHTML = '<button type="button" class="go huge" data-next>' + G1.zy(T.save) + '<b>➜</b></button>'; $$('.pc.hurt', s).forEach(function (p) { p.classList.add('call'); }); if (after) say(T.helps); await w(new Promise(function (r) { $('.go', foot).onclick = function () { F.snd('page'); r(); }; }));
  }
  function look(q, mood) { return { lv: q.lv || 0, mood: mood, dig: q.k === 'math', col: col(want(q)), cap: q.c === '人' }; }
  /* 紅筆蓋的小花 */
  function flower() { return '<svg viewBox="-50 -50 100 100"><g fill="none" stroke="#e5383b" stroke-width="7" stroke-linejoin="round">' + [0, 72, 144, 216, 288].map(function (r) { return '<path transform="rotate(' + r + ')" d="M-10 -15C-24 -30 -16 -44 0 -44C16 -44 24 -30 10 -15"/>'; }).join('') + '<circle r="15"/></g><path d="M-6 -2v0M6 -2v0" stroke="#e5383b" stroke-width="6" stroke-linecap="round"/><path d="M-6 5Q0 10 6 5" fill="none" stroke="#e5383b" stroke-width="4" stroke-linecap="round"/></svg>'; }
  /* 棉被：改到在睡覺的字時，先蓋著，再掀開 */
  function quilt(c) { return '<svg class="quilt" viewBox="-52 -36 104 54" aria-hidden="true"><path d="M-46 14C-50 -18 -36 -32 0 -32C36 -32 50 -18 46 14Z" fill="' + c + '" stroke="#2a1b3d" stroke-width="3.8" stroke-linejoin="round"/><path d="M-40 -14Q0 -28 40 -14" fill="none" stroke="#fff" stroke-width="5" opacity=".8" stroke-linecap="round"/><path d="M-20 6l8 -8l8 8l8 -8l8 8l8 -8" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linejoin="round"/></svg>'; }
  async function win(w, pc, q, m, k, told) {
    if (q.k === 'zhu') return G1Zhu.win(w, KIT, pc, q, m, k); /* 戴上注音帽子 */
    var b = $('.bx', pc), S = Pad.unpack(q.ink), fo = $('.fo', b), h, st1; pc.classList.add('now'); var qt = $('.zz', b);
    if (qt) { qt.remove(); qt = el(quilt(col(q.c))); // 掀開棉被、伸懶腰，再起來打
      h = stand(b, S, look(q, 'sleep')); $('.ink', b).style.visibility = 'hidden'; b.appendChild(qt); await w.ms(240); F.snd('swish'); anim(qt, [{ transform: 'none', opacity: 1 }, { transform: 'translate(46%,-120%) rotate(50deg) scale(.7)', opacity: 0 }], { duration: 420, easing: 'ease-out' }).then(function () { qt.remove(); }); if (F.calm) qt.remove();
      var hey = bubble(b, T.up); dress(h, S, look(q, 'happy')); F.snd('up'); await w(anim(h, [{ transform: 'none' }, { transform: 'scale(1.1,.72)', offset: 0.25 }, { transform: 'scale(.88,1.3)', offset: 0.6 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' })); await w.ms(160); hey.remove(); dress(h, S, look(q, 'fierce'));
    } else { h = stand(b, S, look(q, 'fierce')); $('.ink', b).style.visibility = 'hidden'; }
    F.snd('wake'); say(sayA(q)); Mon.mood(fo, 'scared');
    await w(anim(h, [{ transform: 'scale(1,.76)' }, { transform: 'translateY(-14px) scale(.94,1.14)' }, { transform: 'scale(1.08,.92)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }));
    await hit(w, h, fo, m, { lv: q.lv, num: q.k === 'math', txt: want(q), seed: hash(want(q)), run: k }); await w.ms(240);
    if (!G1Hand.tiny(q)) { /* 寫得太小的沒有小紅花 */ st1 = el('<div class="flw">' + flower() + '</div>'); b.appendChild(st1); anim(st1, [{ transform: 'rotate(-30deg) scale(2.4)', opacity: 0 }, { transform: 'rotate(8deg) scale(.86)', opacity: 1, offset: 0.7 }, { transform: 'rotate(0) scale(1)' }], { duration: 240 }); F.snd('stamp'); } dress(h, S, look(q, 'happy')); if (!st1) await G1Hand.small(w, KIT, b);
    if (q.up) { var g = el('<div class="gear">' + G1Hand.gear(Math.max(1, Math.min(6, q.lv)), col(want(q))) /* 披風的小圖和穿起來的同一個顏色 */ + '</div>'); b.appendChild(g); F.snd(q.lv > 3 ? 'crown' : 'coin'); anim(g, [{ transform: 'translate(-50%,30%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-30%) scale(1.25)', opacity: 1, offset: 0.3 }, { transform: 'translate(-50%,-30%) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%,10%) scale(.4)', opacity: 0 }], { duration: 1000 }).then(function () { g.remove(); }); if (F.calm) setTimeout(function () { g.remove(); }, 800); await w.ms(480); }
    await w.ms(q.ord >= 0 && !told ? 300 : 420);
    if (q.ord >= 0 && !told) { // 字寫對了，筆順不一樣：還是有紅花，他自己演一次怎麼寫（一張考卷只演一次）
      var g2, tx = q.ord ? T.ord1 : T.ord, o1 = bubble(b, tx); say(tx); h.style.visibility = 'hidden'; g2 = showModel(b, q.c, 'ghost ord'); hint(g2, 0); await w.ms(500); await w(play(w, g2, { sp: 1.25 })); await w.ms(260); g2.svg.remove(); h.style.visibility = ''; o1.remove();
    }
    pc.classList.remove('now');
  }
  var HURT = { few: 'calc', many: 'many', other: 'other', knot: 'knot', calc: 'calc', flip: 'calc', blank: 'few' };
  function hurtIn(pc, q) { if (q.k === 'zhu') return G1Zhu.hurt(KIT, pc, q); var b = $('.bx', pc), S = Pad.unpack(q.ink), h = stand(b, S, Object.assign(look(q, 'worry'), { lv: 0, hurt: HURT[q.r.v], extra: q.r.extra || [] })), qt = $('.zz', b); if (qt) qt.remove(); if (q.r.v === 'few') h.appendChild(hollow(S, q)); $('.ink', b).style.visibility = 'hidden'; h.classList.add('tilt'); pc.classList.add('hurt'); return h; }
  /* 少的那一筆在哪裡：用紅色虛線畫在他寫的字旁邊 */
  function hollow(S, q) {
    var M = model(q.c).med, ms = q.r.miss || [], t = align(M.filter(function (_, i) { return ms.indexOf(i) < 0; }), S);
    return el('<svg class="hollow" viewBox="0 0 100 100" aria-hidden="true">' + ms.map(function (i) { return '<path d="' + line2(M[i].map(function (p) { return [(p[0] * t[0] + t[1]).toFixed(1), (p[1] * t[0] + t[2]).toFixed(1)]; })) + '"/>'; }).join('') + '</svg>');
  }
  /* 沒有寫對的：一起站起來、一起跌倒，只求救一次 */
  async function lose(w, L, qs) {
    var H = L.map(function (pc, i) { return hurtIn(pc, qs[i]); }), sy, t = qs.length > 1 ? T.helps : qs[0].k === 'math' && qs[0].r.v === 'calc' ? T.help1 : T.help; F.snd('wake'); H.forEach(function (h) { anim(h, [{ transform: 'scale(1,.8)' }, { transform: 'translateY(-10px) scale(.95,1.1)' }, { transform: 'none' }], { duration: 260 }); }); await w.ms(320);
    F.snd('swish'); H.forEach(function (h) { anim(h, [{ transform: 'none' }, { transform: 'translate(18px,-8px) rotate(14deg)', offset: 0.35 }, { transform: 'translate(6px,9px) rotate(-26deg)', offset: 0.65 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); }); await w.ms(460); F.snd('squeak'); L.forEach(function (pc) { var fo = $('.fo', pc); Mon.mood(fo, 'smug'); F.bump(fo, 1.15); });
    sy = bubble($('.bx', L[0]), t); await w(say(t, 2500)); await w.ms(200); sy.remove();
  }

  /* ---------- 帶著他再寫一次 ---------- */
  async function fixAll(w, dr) { go('fix'); var bad = dr.qs.filter(function (q) { return q.r.v !== 'ok' && !q.fixed; }), i; for (i = 0; i < bad.length; i++) { await rescue(w, dr, bad[i], i); bad[i].fixed = 1; save(); } }
  async function rescue(w, dr, q, no) {
    if (q.k === 'zhu') return G1Zhu.rescue(w, dr, q, no, KIT);
    var k = want(q), S = Pad.unpack(q.ink), v = q.r.v, tr, n, H = { lv: 0, dig: q.k === 'math', col: col(k), cap: q.c === '人', hurt: HURT[v], extra: q.r.extra || [], mood: 'worry' }, U = stage({ i: dr.qs.length, qs: dr.qs, f: dr.f, kd: dr.kd }, 'fix ' + q.k, Crew.svg(S, H), q), at = dr.qs.indexOf(q), fm = foeOf(dr.f + at), iv = '', m, r, h, ask; $$('.sl', U.el)[at].className = 'sl now';
    U.foe.innerHTML = foeSvg(fm, 'smug'); U.ask(q.k === 'math' ? askMath(q) : askNew(q)); F.snd('page'); anim(U.pp, [{ transform: 'translateX(110%) rotate(7deg)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,1.1,.4,1)' });
    ask = $('.ask', U.el); ask.classList.add('gone'); h = stand(U.cell, S, H); h.classList.add('tilt'); await w.ms(420); F.snd('squeak'); F.shake(h, 5); m = bubble(U.cell, T[v === 'few' ? 'few1' : v] || T.knot); await w(say(T[v === 'few' ? 'few1' : v] || T.knot, 3200)); await w.ms(150); m.remove();
    r = el('<div style="height:' + U.cell.offsetHeight + 'px">' + Crew.svg(S, H) + '</div>'); h.remove(); F.snd('boing'); await w(F.fly(r, U.cell, U.who, { ms: 460, arc: 40, scale: U.who.offsetHeight / U.cell.offsetHeight })); ask.classList.remove('gone');
    if (v === 'few') iv = await patch(w, U, q, S);
    if (!iv && q.k === 'math') iv = await recount(w, U, q, v);
    if (!iv) {
      if (v === 'other' || v === 'many') await compare(w, U, q, S);
      /* 描一次 → 淡淡的字躲起來 → 自己寫一次。真的寫不出來，就用剛剛描的，明天再寫 */
      for (n = 0; n < 2 && !iv; n++) {
        U.ask(askNew(q)); say(T.guide); tr = await w(trace(w, U.cell, k, { sp: 0.8, soft: 1, stroke: function () { flinch(U); } })); await w.ms(200); await G1Step.hide(w, KIT, U, tr, model(k).med); U.ask(askOld(q, dr.qs)); say(sayQ(q));
        r = await w(solo(w, U, k, { peek: function () {} })); h = judge(Pad.unpack(r), k); if (h.v === 'ok') { iv = r; F.snd('magic'); break; } await oops(w, U, q, Pad.unpack(r), h);
      }
      if (!iv) { iv = tr; m = bubble(U.who, T.later); await w(say(T.later, 2600)); m.remove(); }
    }
    q.ink = iv; var o = st.team[k] || (st.team[k] = q.k === 'math' ? { k: k, num: 1, d: day(), lv: 0 } : { k: k, d: day(), b: 0, lv: 0, due: day() + 1 }); o.ink = iv; o.last = day(); if (!o.num) o.b = Math.max(1, o.b); q.lv = o.lv; save(); // 訂正好了＝今天重新學會一次，明天再考
    /* 好了：站起來，把小字怪打飛 */
    S = Pad.unpack(iv); clearModel(U.cell); $$('canvas', U.cell).forEach(function (c) { c.remove(); }); U.show([]); h = stand(U.cell, S, look(q, 'wow')); F.snd('up'); sparkle(U.cell); U.who.innerHTML = ''; await w(anim(h, [{ transform: 'scale(1,.7)' }, { transform: 'translateY(-26px) scale(.92,1.14)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }));
    dress(h, S, look(q, 'happy')); bubble(U.cell, T.heal, 2200); await w(say(T.heal, 2100)); dress(h, S, look(q, 'fierce')); Mon.mood(U.foe, 'scared'); await hit(w, h, U.foe, fm, { mv: ['stomp', 'bat', 'shout', 'disc'][no % 4], lv: q.lv }); dress(h, S, look(q, 'happy')); await w.ms(700);
  }
  /* 寫成很像的字（土／上、入／人）：把他寫的疊在正確的字上面，不一樣的那一筆變紅、閃一閃 */
  async function compare(w, U, q, S) {
    $$('canvas', U.cell).forEach(function (c) { c.remove(); }); var m = showModel(U.cell, q.c, 'ghost'), A = onto(S, m.med), P = pair(A, m.med), no = {}, need1 = {}, top1 = P.slice().sort(function (a, b) { return b[2] - a[2]; })[0], b, g;
    A.forEach(function (_, i) { no[i] = 1; }); m.med.forEach(function (_, i) { need1[i] = 1; }); P.forEach(function (x) { if (x[2] < 11) no[x[0]] = need1[x[1]] = 0; }); if (top1 && !A.some(function (_, i) { return no[i]; }) && !m.med.some(function (_, i) { return need1[i]; })) no[top1[0]] = need1[top1[1]] = 1;
    if (A.filter(function (_, i) { return no[i]; }).length > Math.max(1, A.length / 2)) return clearModel(U.cell); // 整個都不像（寫成完全不同的字），比了也看不出來
    g = el('<svg class="md cmp" viewBox="0 0 100 100">' + A.map(function (s, i) { return '<path' + (no[i] ? ' class="no"' : '') + ' d="' + Pad.path(s) + '"/>'; }).join('') + '</svg>'); U.cell.appendChild(g); $$('.bk', m.svg).forEach(function (x) { if (need1[+x.getAttribute('data-i')]) x.classList.add('nx'); });
    F.snd('squeak'); b = bubble(U.cell, T.diff); await w(say(T.diff, 2400)); await w.ms(900); b.remove(); await w(anim(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 })); g.remove(); clearModel(U.cell);
  }
  /* 訂正的時候又寫錯：先演一下怎麼了，再看哪裡不一樣 */
  async function oops(w, U, q, S, r) {
    var h, b, t = T[r.v === 'few' ? 'few1' : r.v] || T.like; $$('canvas', U.cell).forEach(function (c) { c.remove(); }); h = stand(U.cell, S, { hurt: HURT[r.v], extra: r.extra || [], mood: 'worry', col: col(q.c) }); F.snd('bad'); F.shake(h, 6); b = bubble(U.cell, t); await w(say(t, 1700)); await w.ms(200); b.remove(); h.remove(); if (r.v !== 'knot') await compare(w, U, q, S);
  }
  /* 少一筆：留著孩子寫的，只補紅色那一筆 */
  async function patch(w, U, q, S) {
    var m = showModel(U.cell, q.c, 'miss'), pad, r = '', late; $$('.st', m.svg).forEach(function (s) { if (q.r.miss.indexOf(+s.getAttribute('data-i')) < 0) s.remove(); }); say(T.few);
    var t = align(m.med.filter(function (_, i) { return q.r.miss.indexOf(i) < 0; }), S); t[0] = Math.max(0.35, Math.min(1.4, t[0])); m.svg.style.transformOrigin = '0 0'; m.svg.style.transform = 'translate(' + t[1] + '%,' + t[2] + '%) scale(' + t[0] + ')';
    pad = newPad(U.cell, q.c, { idle: 800 }); pad.load(q.ink); pad.lock(); await w(play(w, m, { only: q.r.miss, sp: 0.6 })); await w(play(w, m, { only: q.r.miss, sp: 0.6 })); wipe(m); m.svg.classList.add('under'); pad.lock(false); hint(m, q.r.miss[0]);
    r = await w(new Promise(function (res) {
      var tries = 0; function arm() { clearTimeout(late); late = setTimeout(function () { if (w.on() && !pad.locked) U.show(['next']); }, 6500); } U.next.classList.add('white'); arm(); U.next.querySelector('span').innerHTML = G1.zy('再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)'); U.next.onclick = function () { res(''); };
      pad.o.onDown = function () { clearTimeout(late); U.show([]); }; // 開始寫了，「再寫一次」就收起來
      pad.o.onStroke = function () { F.snd('write'); flinch(U); hint(m, q.r.miss[pad.count() - S.length]); }; pad.o.onIdle = function () { if (pad.locked) return; arm(); if (judge(pad.strokes(), q.c).v === 'ok') { clearTimeout(late); pad.lock(); F.snd('magic'); return res(pad.save(true)); } if (pad.count() >= S.length + q.r.miss.length) { tries++; F.snd('bad'); F.shake(U.cell, 6); if (tries > 2) return res(''); setTimeout(function () { if (!pad.locked) { pad.load(q.ink); hint(m, q.r.miss[0]); } }, 500); } };
    })); clearTimeout(late); U.next.classList.remove('white'); U.show([]); pad.off(); return r;
  }
  /* 算錯：一起一個一個數，再寫一次。數字寫反的，看一次怎麼寫 */
  async function recount(w, U, q, v) {
    await w(G1Hand.ready(w, KIT, U, q, v === 'calc')); /* 減法先自己劃掉 */ var k = want(q), ct = counter($('.things', U.q)), i, r, n; $('.things', U.q).onclick = function () { ct.one(); };
    for (n = 0; n < 3; n++) {
      if (v === 'calc') { ct.reset(); for (i = 0; i < ct.all; i++) { ct.one(); await w.ms(620); } await w.ms(250); }
      if (v !== 'calc' || n) { say(T.slow); var m = showModel(U.cell, k, 'demo'); await w(play(w, m, { sp: 0.7 })); await w.ms(400); clearModel(U.cell); if (n > 1) return trace(w, U.cell, k); }
      say(T.put); r = await w(solo(w, U, k)); i = judge(Pad.unpack(r), k); if (i.v === 'ok') { F.snd('magic'); return r; }
      F.snd('bad'); F.shake(U.cell, 6); v = i.v; await w.ms(500); $$('canvas', U.cell).forEach(function (c) { c.remove(); });
    }
    return '';
  }

  /* ---------- 每三天一次：大怪王 ---------- */
  /* 今天寫的字輪流坐上彈弓，往下拉再放開，飛出去打。每打一下大怪王就變小一點；一定打得到、不會輸，拉多拉少都可以，點一下也會發射 */
  async function boss(w, dr) {
    go('boss'); night(true); var fm = foeOf(dr.f + 9), team = dr.qs.filter(function (q) { return q.c !== '人' && q.k !== 'zhu'; }).slice(0, 4).map(function (q) { return [q.ink, look(q, 'fierce')]; }).concat([[st.cap.ink, { cap: true, col: '#ff7a59', lv: capLv(), mood: 'fierce' }]]), n = team.length, i,
      s = scene('boss', top('') + '<div class="kgb"><div class="kg">' + Mon.svg(fm, 'smug', { belly: '', crown: true }) + '</div></div><div class="queue"></div><div class="heroes"></div><div class="sling"><svg viewBox="0 0 300 240"><path class="b1"/><path class="post o" d="M150 240V160Q150 124 104 104L92 34M150 160Q150 124 196 104L208 34"/><path class="post" d="M150 240V160Q150 124 104 104L92 34M150 160Q150 124 196 104L208 34"/></svg><button type="button" class="ball" data-next aria-label="往下拉，放開就會飛出去"></button><svg class="fr2" viewBox="0 0 300 240"><path class="b2"/></svg><i class="fing">👆</i></div>'),
      kg = $('.kg', s), que = $('.queue', s), hs = $('.heroes', s), sl = $('.sling', s), shot = $('.ball', s), fing = $('.fing', s), K = 300 / sl.offsetWidth, max = Math.min(140, innerHeight * 0.16);
    function band(x, y) { var c = (150 + x * K).toFixed(1) + ' ' + (74 + y * K).toFixed(1); $('.b1', sl).setAttribute('d', 'M208 40L' + c); $('.b2', sl).setAttribute('d', 'M92 40L' + c); }
    function move(x, y) { band(x, y); shot.style.transform = 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px)'; }
    function face(a, mood) { return Crew.svg(a[0], Object.assign({}, a[1], { mood: mood })); }
    band(0, 0); await w(anim(kg, [{ transform: 'translateY(130%)' }, { transform: 'translateY(-6%)', offset: 0.8 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' })); F.snd('big'); F.shake(s, 10); i = bubble(kg, T.king); await w(say(T.king, 2200)); i.remove();
    for (i = 0; i < n; i++) {
      que.innerHTML = team.slice(i + 1).map(function (a) { return '<span>' + Crew.svg(a[0], Object.assign({}, a[1], { mood: 'happy', still: true })) + '</span>'; }).join(''); shot.innerHTML = face(team[i], 'fierce'); move(0, 0); F.snd('boing'); F.bump(shot.firstChild, 1.2); if (!i) { fing.classList.add('on'); say(T.pull); var tip = bubble(shot, T.pull); }
      var v = await w(new Promise(function (res) {
        var on = false, busy = false, id, x0, y0, x = 0, y = 0, tk = 0;
        function fire() { if (busy) return; busy = true; shot.onpointerdown = shot.onpointermove = shot.onpointerup = shot.onpointercancel = shot.onclick = null; res([x, y]); }
        function auto() { if (busy) return; busy = true; var k = 0; (function pull() { k += 0.12; x = 0; y = max * 0.75 * Math.min(1, k); move(x, y); if (k < 1 && !F.calm) requestAnimationFrame(pull); else { busy = false; fire(); } })(); }
        shot.onpointerdown = function (e) { if (busy) return; on = true; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { shot.setPointerCapture(id); } catch (err) {} fing.classList.remove('on'); $$('.say').forEach(function (b) { b.remove(); }); e.preventDefault(); };
        shot.onpointermove = function (e) { if (!on || e.pointerId !== id) return; x = e.clientX - x0; y = e.clientY - y0; var d = Math.sqrt(x * x + y * y), k = d > max ? max / d : 1; x *= k; y *= k; move(x, y); if (Math.floor(d * k / 26) !== tk) { tk = Math.floor(d * k / 26); F.snd('pop'); } };
        shot.onpointerup = shot.onpointercancel = function () { if (!on) return; on = false; if (x * x + y * y > 400) fire(); else auto(); };
        shot.onclick = function () { if (!on) auto(); };
      }));
      if (tip) { tip.remove(); tip = null; } fing.classList.remove('on');
      var p = Math.sqrt(v[0] * v[0] + v[1] * v[1]) / max, a = F.at(shot), kr = kg.getBoundingClientRect(), last = i === n - 1, tx = Math.max(kr.left + kr.width * 0.24, Math.min(kr.right - kr.width * 0.24, a[0] - (v[1] > 8 ? v[0] / v[1] : 0) * (a[1] - kr.top) * 0.8)), ty = kr.top + kr.height * (0.42 + (i % 3) * 0.12), hh = shot.offsetHeight, nd = el('<div style="height:' + hh + 'px">' + face(team[i], 'fierce') + '</div>');
      shot.innerHTML = ''; move(0, 0); F.snd('swish'); await w(F.fly(nd, a, [tx, ty], { ms: 470 - 170 * Math.min(1, p), arc: 30, spin: 360, scale: 0.9, ease: 'cubic-bezier(.2,.7,.7,1)' }));
      /* 打中了 */
      F.snd(last || p > 0.7 ? 'big' : 'hit'); F.combo(i * 2); Mon.mood(kg, 'hit'); F.burst(tx, ty, { n: last ? 34 : 12 + Math.round(p * 12), spread: last ? 240 : 150, colors: [Mon.color(fm), '#ffd23e', '#fff'] }); F.shake(s, last ? 14 : 5 + p * 6); kg.style.scale = (1 - 0.6 * (i + 1) / n).toFixed(2); anim(kg, [{ transform: 'none' }, { transform: 'scale(1.18,.7)' }, { transform: 'scale(.9,1.14)' }, { transform: 'none' }], { duration: 420 });
      var seat = el('<span style="visibility:hidden">' + face(team[i], 'happy') + '</span>'), nb = el('<div style="height:' + hh + 'px">' + face(team[i], 'happy') + '</div>'); hs.appendChild(seat); (function (x) { F.fly(nb, [tx, ty], x, { ms: 460, arc: 120, spin: -360, scale: x.offsetHeight / hh }).then(function () { x.style.visibility = ''; F.snd('stamp'); }); })(seat);
      await w.ms(last ? 380 : 560); if (!last) Mon.mood(kg, i % 2 ? 'angry' : 'scared');
    }
    shot.style.display = 'none'; Mon.mood(kg, 'scared'); F.snd('squeak'); await w(anim(kg, [0, -1, 1, -1, 1, 0].map(function (r) { return { transform: 'rotate(' + r * 12 + 'deg)' }; }), { duration: 420 })); away(kg, fm, 'spin'); await w.ms(420); F.snd('win'); $$('span > svg', hs).forEach(function (x, j) { x.classList.add(j % 2 ? 'wave' : 'cheer'); }); F.burst(innerWidth * 0.3, innerHeight * 0.35, { n: 22, spread: 200 }); F.burst(innerWidth * 0.7, innerHeight * 0.35, { n: 22, spread: 200 });
    i = bubble(hs.lastChild, T.won); await w(say(T.won, 2400)); await w.ms(700); i.remove();
  }

  /* ---------- 合照 ---------- */
  /* 一排人調到剛好放得下 */
  function fitRow(r, h) {
    var a = r.firstElementChild, z = r.lastElementChild, box; if (!a) return;
    do { r.style.setProperty('--h', h + 'px'); h -= 6; box = r.getBoundingClientRect(); } while (h > 40 && (z.getBoundingClientRect().right > box.right - 4 || a.getBoundingClientRect().left < box.left + 4));
  }
  async function finish(w, dr) {
    var was = capLv(), keys = [], all, nf, front, rest, per, rows = [], small = innerWidth < 600, s, ph, c0, L, g, lv, fl;
    go('end'); night(false);
    if (!dr.fin) { dr.fin = 1; st.hist.push({ d: dr.d, n: dr.qs.length, ok: dr.qs.filter(function (q) { return q.r.v === 'ok'; }).length, x: dr.x, ms: Math.round(dr.ms || 0), sc: dr.qs.filter(function (q) { return q.mz; }).length /* 隨便畫的有幾格（交卷時 tell.js 記的） */ }); if (st.tell && st.tell.days.length) st.tell.days[st.tell.days.length - 1].ms = Math.round(dr.ms || 0); if (st.hist.length > 400) st.hist.shift(); var pg = G1.page('paper'); pg.finish('paper', dr.qs.length, dr.qs.length); pg.addStars(dr.qs.length); } /* 也記進一年級共用的紀錄：全家罐多一格、一格一顆星星（寫錯的都訂正好了，所以算全對） */
    st.draft = null; save(); lv = capLv();
    /* 今天的站前面，以前的朋友站後面 */
    dr.qs.forEach(function (q) { var k = want(q); if (k !== '人' && keys.indexOf(k) < 0) keys.push(k); });
    all = keys.map(function (k) { return st.team[k]; }).filter(function (o) { return o && o.ink; }).concat(friends().filter(function (o) { return keys.indexOf(o.k) < 0 && o.k !== '人' && o.ink; }).sort(function (a, b) { return b.last - a.last; })).slice(0, small ? 8 : 14);
    nf = all.length > 5 && !small ? 4 : 2; front = all.slice(0, nf); rest = all.slice(nf); per = small ? 3 : 5; if (rest.length) { per = Math.ceil(rest.length / Math.ceil(rest.length / per)); while (rest.length) rows.unshift(rest.splice(0, per)); }
    function one(o) { return '<span>' + pal(o, { mood: 'happy' }) + '</span>'; }
    s = scene('end', top('') + '<div class="photo"><div class="pic2">' + rows.map(function (r) { return '<div class="rowp">' + r.map(one).join('') + '</div>'; }).join('') + '<div class="rowp f">' + front.slice(0, Math.ceil(front.length / 2)).map(one).join('') + '<span class="c0">' + cap({ mood: 'happy', lv: was }) + '</span>' + front.slice(Math.ceil(front.length / 2)).map(one).join('') + '</div><i class="bomb">' + (dr.won ? Mon.svg(foeOf(dr.f + 9), 'scared', { belly: '', crown: true }) : foeSvg(foeOf(dr.f + 7), 'smirk')) + '</i></div><div class="cpt">' + G1.zy(T.bye) + '</div></div><div class="foot"></div>');
    ph = $('.photo', s); c0 = $('.c0', s); L = $$('.rowp > span', s).reverse();
    (refit = function () { var H = innerHeight - (innerWidth < 600 ? 310 : 400); $$('.rowp', s).forEach(function (r) { fitRow(r, H * (r.classList.contains('f') ? [0.62, 0.52, 0.42] : [0, 0.4, 0.31])[rows.length]); }); })();
    L.forEach(function (x, i) { anim(x, [{ transform: 'translateY(160%)' }, { transform: 'translateY(-14%) scale(.95,1.08)' }, { transform: 'none' }], { duration: 420, delay: i * 80, easing: 'ease-out', fill: 'backwards' }); setTimeout(function () { if (w.on()) F.combo(i % 12); }, i * 80 + 200); });
    await w.ms(420 + L.length * 80);
    if (lv > was) { // 隊長又多了一樣東西
      g = el('<div class="gfly">' + G1Hand.gear(lv) + '</div>'); F.snd('magic'); await w(F.fly(g, [innerWidth / 2, -60], c0, { ms: 720, arc: -40, from: 1.6, scale: 0.8 })); c0.innerHTML = cap({ mood: 'wow', lv: lv }); F.snd('crown'); F.bump(c0, 1.15); sparkle(c0); await w.ms(700); c0.innerHTML = cap({ mood: 'happy', lv: lv });
    }
    await w(say(T.photo, 2600)); fl = el('<div class="flash"></div>'); D.body.appendChild(fl); F.snd('tick'); anim(fl, [{ opacity: 1 }, { opacity: 0 }], { duration: 480 }).then(function () { fl.remove(); }); ph.classList.add('shot'); await w.ms(520);
    s.classList.add('dance'); L.forEach(function (x, i) { var v = $('svg', x); if (v) v.classList.add(i % 2 ? 'wave' : 'cheer'); }); F.snd('win'); F.burst(innerWidth * 0.25, innerHeight * 0.3, { n: 20, spread: 190 }); F.burst(innerWidth * 0.75, innerHeight * 0.3, { n: 20, spread: 190 }); say(T.bye);
    /* 每天都看得到明天有什麼：隊長的新東西、大怪王的影子，或是新朋友的影子 */
    var nx = days() + 1, zz = G1P.due(st, day() + 1), tz = capLv(nx) > lv ? [T.tgear, G1Hand.gear(lv + 1), 'gr'] : nx % 3 === 0 ? [T.tking, Mon.svg(foeOf(dr.f + dr.qs.length + 9), 'smug', { belly: '', crown: true }), 'kn'] : zz.length < 4 && fresh().length ? [T.tpal, Crew.ghost({ mood: 'happy' }), 'pl'] : zz.length ? [T.tnap, Crew.nap(BY[zz[0].k] ? BY[zz[0].k].zy : 'ㄖㄣˊ', { col: col(zz[0].k) }), 'zp'] : [T.bye, foeSvg(foeOf(dr.f + dr.qs.length), 'smirk'), 'kn'];
    await w.ms(1500); $('.cpt', s).innerHTML = '<span class="soon ' + tz[2] + '">' + tz[1] + '</span><span class="tm">' + zyLine(tz[0]) + '</span>'; F.snd('magic'); say(tz[0]);
    var ep = G1P.epNo(st, day()); // 今天的小漫畫：拍完照就可以看
    $('.foot', s).innerHTML = '<b class="plus">⭐ ＋' + dr.qs.length + '</b>' + (ep < 0 ? '<button type="button" class="go" data-next>' + G1.zy(T.back) + '<b>➜</b></button>' : tv(ep, 'new', ' data-next')); $('.foot button', s).onclick = function () { F.snd('page'); if (ep < 0) home(); else comic(ep, true); };
  }

  /* ---------- 小漫畫（comic.js）：拍完照看新的一集；桌上的小書可以重看 ---------- */
  function tv(n, cls, at) { return '<button type="button" class="tv ' + (cls || '') + '"' + (at || '') + '>' + G1P.SOON[n] + '<span>' + G1.zy(G1P.epName(n)) + '</span></button>'; }
  function comic(n, first) { // first：第一次看，主角是今天寫的字
    var t = day(), ks = friends().filter(function (o) { return o.last === t && o.k !== '人' && o.ink; }).sort(function (a, b) { return (a.num || 0) - (b.num || 0) || b.lv - a.lv; }).map(function (o) { return o.k; });
    G1.stop(); flow(async function (w) { await G1Comic.play(w, KIT, n, first ? ks : null); if (first) home(); else shelf(); });
  }
  function shelf() { flow(async function (w) { go('shelf'); night(false); var s = scene('eplist', top('<div class="cmn">' + zyLine(T.book) + '</div>') + '<div class="eps">' + st.comic.e.map(function (_, i) { return tv(i, '', ' data-n="' + i + '"'); }).join('') + '</div>'); $$('.tv', s).forEach(function (b) { b.onclick = function () { F.snd('page'); comic(+b.getAttribute('data-n')); }; }); await w(say(T.book)); }); }

  /* ---------- 桌上 ---------- */
  function home() {
    setTimeout(HW.warm, 500); // 先把認字用的字形準備好，寫第一個字才不會卡
    if (!st.cap) return hello();
    flow(async function (w) {
      go('home'); var t = day(), dr = G1P.draft(st, t), fin = did(t) && !dr; if (dr && dr.d !== t) { dr.d = t; save(); } /* 前幾天寫到一半的，今天接著寫 */ if (st.draft && !dr) { st.draft = null; save(); } // 太久以前的，或是只剩訂正的，就算了
      var all = friends().filter(function (o) { return o.k !== '人' && o.ink; }).sort(function (a, b) { return a.d - b.d; }), due = G1P.asleep(st, t), nap = due.filter(function (o) { return o.k !== '人'; }), zme = nap.length < due.length, up = all.filter(function (o) { return nap.indexOf(o) < 0; }), tx = dr ? '' : fin ? T.did : due.length ? T.nap : T.hi, ep = G1P.epNo(st, t), seen = st.comic && st.comic.e.length;
      night(fin); var s = scene('home' + (fin ? ' fin' : ''), top('', true) + logo() + '<div class="card">' +
        (fin ? '<div class="q">' + zyLine(T.did) + '</div>' + (ep >= 0 ? tv(ep, 'new', ' data-next data-ep') : '') + '<div class="tvs"><button type="button" class="go white" data-x>' + G1.zy(T.extra) + '</button>' + (seen ? '<button type="button" class="tv" data-shelf>' + G1P.SOON[st.comic.e.length - 1] + '<span>' + G1.zy(T.book) + '</span></button>' : '') + '</div>'
          : peekers(t % 97 + st.hist.length * 3) + '<button type="button" class="go huge" data-next>' + G1.zy(dr ? T.half : T.start) + '<b>➜</b></button>' + (ep >= 0 ? tv(ep, 'next', ' data-ep') : '')) + '</div><div class="yard"></div>' + G1Tell.btn(st) /* 給大人看 */ + grown());
      yard(w, $('.yard', s), up, nap, fin, zme); parent(s); G1Tell.wire(s, KIT); var b = $('[data-next]', s), x = $('[data-x]', s); if (b) b.onclick = function () { F.snd('page'); G1.stop(); begin(false); }; b = $('[data-ep]', s); if (b) b.onclick = function () { if (fin) { F.snd('page'); return comic(ep, true); } var tb = this; F.snd('squeak'); F.shake(tb, 5); bubble(tb, T.wait, 2200); say(T.wait); }; b = $('[data-shelf]', s); if (b) b.onclick = function () { F.snd('page'); shelf(); }; if (x) x.onclick = function () { F.snd('page'); G1.stop(); begin(true); };
      if (G1Tell.mail(st, t)) { await G1Tell.open(w, KIT); } /* 大人的回信，由他的「人」送來 */
      await w.ms(350); if (tx) { if (!fin) bubble($('.yard .me', s), tx === T.nap ? T.nap1 : tx, 4600); say(tx); }
    });
  }
  function yard(w, y, up, nap, fin, zme) {
    y.innerHTML = '<button type="button" class="fr me' + (zme ? ' nap' : '') + '" data-k="人">' + (zme ? Crew.nap('ㄖㄣˊ', { col: '#ff7a59' }) : cap({ mood: 'happy', cls: fin ? 'cheer' : 'wave', lv: capLv() })) + '</button>' +
      nap.map(function (o) { return '<button type="button" class="fr nap" data-k="' + o.k + '">' + Crew.nap(BY[o.k] ? BY[o.k].zy : '', { col: col(o.k), seed: hash(o.k) }) + '</button>'; }).join('') +
      up.map(function (o, i) { return '<button type="button" class="fr" data-k="' + o.k + '" style="--i:' + i % 7 + '">' + pal(o, { mood: ['idle', 'happy'][i % 2], cls: i < 14 ? ['walk', 'wave', 'cheer', ''][(hash(o.k) >> 3) % 4] : '', still: i > 18 }) + '</button>'; }).join('');
    /* 朋友越多就站得越小，一頁放得下 */
    (refit = function () {
      var z = innerWidth < 600 ? 100 : 150, H = innerHeight - 84; [].forEach.call(y.parentNode.children, function (c) { if (c !== y) H -= c.offsetHeight; }); H = Math.max(170, H);
      do { y.style.setProperty('--z', z + 'px'); z -= 4; } while (z > 40 && y.offsetHeight > H);
    })();
    /* 點一下：睡著的翻個身說「寫對我就醒」；醒著的脫下裝備，讓他看清楚這個字、念一次語詞。今天寫完以後點他，還會打飛一隻小字怪 */
    var JUMP = [{ transform: 'none' }, { transform: 'scale(1.2,.72)', offset: 0.2 }, { transform: 'translateY(-40px) scale(.92,1.12)', offset: 0.55 }, { transform: 'none' }], ROLL = [{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], pest = t0();
    function t0() { return G1P.day() % 14; }
    $$('.fr', y).forEach(function (b) {
      var busy = false; b.onclick = function () {
        var c = b.getAttribute('data-k'), sl = b.classList.contains('nap'), me = b.classList.contains('me'), o = st.team[c], q = { c: c, v: o && o.n ? (o.n + 1) % 2 : 0 }; if (busy) return;
        if (sl) { F.snd('squeak'); anim(b.firstChild, ROLL, { duration: 480 }); bubble(b, T.zzz, 2400); if (!F.mute()) G1.say(T.zzz); return; }
        busy = true; flowless(w, async function () {
          var keep = b.innerHTML, m, fo, r; if (!F.mute()) G1.say(me ? T.born : isNum(c) ? G1M.numSay(+c) : word(q).say);
          if (fin) { // 草地上又冒出一隻小字怪
            m = foeOf(pest++); r = b.getBoundingClientRect(); fo = el('<div class="pest">' + foeSvg(m, 'smirk') + '</div>'); fo.style.width = Math.max(54, r.height * 0.52) + 'px'; D.body.appendChild(fo); fo.style.left = (r.left + r.width / 2 > innerWidth / 2 ? r.left - fo.offsetWidth * 0.95 : r.right - fo.offsetWidth * 0.05) + 'px'; fo.style.top = r.bottom - fo.offsetHeight + 'px'; F.snd('squeak');
            await anim(fo, [{ transform: 'translateY(60%) scale(.3)' }, { transform: 'translateY(-12%) scale(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); if (w.on()) await hit(w, b.firstChild, fo, m, { lv: Math.max(1, me ? capLv() : o.lv), num: isNum(c), txt: c, seed: hash(c) + pest }); setTimeout(function () { fo.remove(); }, 1200); await w.ms(320);
          } else { F.snd('boing'); anim(b.firstChild, JUMP, { duration: 480, easing: 'ease-out' }); await w.ms(420); }
          b.innerHTML = me ? cap({ mood: 'happy' }) : pal(o, { lv: 0, mood: 'happy' }); F.snd('pop'); bubble(b, me ? T.born : isNum(c) ? G1M.numZy(+c) : word(q).w, 1700); await w.ms(1800); b.innerHTML = keep; busy = false;
        });
      };
    });
  }
  /* 給大人的小字 */
  function grown() { return '<details class="g1-adult grown"><summary>給大人</summary><p>以前幾課的字直接寫寫看，第一次就寫對的隔 7 天再考；現在這一課的會先看、先描，一張一個。寫過的字隔 1、2、4、7、14 天會再考，寫錯、算錯的隔天再考。描紅會看筆順；默寫只看字形，筆順不對會演一次給他看。每寫三天，大怪王會來一次；其他天是數字擂台（10 以內的加減，算錯過的先考，會的題目圖會慢慢不見）。考卷一天國語（國字和注音）、一天算數，算數那天考三個國字。偷看過、寫錯的隔天先考。連續三格寫得清楚，格子就會小一級，看不清楚會大一級；整個字寫得不到格子的三分之一，還是算對，可是沒有小紅花。減法的圖要自己劃掉，隔天同一題先不給圖。寫完四格會休息一下，可以下次再接著寫。注音不考破音字、輕聲和會變調的字。</p><p><label>現在教到第幾課？ <select data-lesson>' + [1, 2, 3, 4, 5, 6].map(function (l) { return '<option value="' + l + '"' + (l === (st.lesson || LAST) ? ' selected' : '') + '>第 ' + l + ' 課</option>'; }).join('') + '</select></label>（只會出到這一課）</p><p><button type="button" data-wipe>清除這一頁的紀錄，從第一次重新開始</button></p><p>紀錄只存在這台裝置。筆順資料：中華民國教育部《國字標準字體筆順學習網》。</p></details>'; }
  function parent(s) { var x = $('[data-lesson]', s); x.onchange = function () { st.lesson = +x.value; save(); };
    var b = $('[data-wipe]', s), sure = 0, was = b.textContent; b.onclick = function () { // 要按兩次才會真的清掉
      if (sure) { var l = st.lesson; G1.store.remove('paper'); st = load(); st.lesson = l; G1.stop(); return hello(); }
      sure = setTimeout(function () { sure = 0; b.textContent = was; }, 6000); b.textContent = '真的要清除嗎？寫過的朋友都會不見。再按一次就清除';
    };
  }

  if (st.cap) home(); else hello();
  setTimeout(warm, 1800);
})();
