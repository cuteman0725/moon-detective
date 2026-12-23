/* =====================================================================
   兩個人玩（外掛）：兩個人一起寫一張考卷，合力打一隻頭目。合作，不比賽
     開頭    選「跟誰玩」（WHO）：kid 四年級＋一年級、adult 我＋大人、cap 四年級＋隊長、cap1 一年級＋隊長；再選自己寫國字還是數字。
             兩個真的人可以坐同一邊，或坐對面（上半張轉 180 度）。上次怎麼玩會記住，只要點一下就開始
             一年級第一次來先寫一個「人」，寫好就是他的隊長
     寫      考卷分兩半，中間站著頭目。一人寫一格：停筆 0.45 秒看一次，看得出寫完了（不管對錯）就鎖住、筆滑過去；看不出來就亮「好了」，等他自己按。
             認不出來的當場搖一搖「看不懂，再寫一次」（第三次就放過）。寫的時候不說對錯；四年級的計算題一次只攤開一題
     等的人  有事可以做（PAIR，一場輪兩種，沒做也不會怎樣）：draw 在頭目臉上畫畫、drum 打鼓集氣、bulb 他卡住 3 秒就亮燈泡、peek 先想自己的下一題
     搗蛋    寫到一半頭目出一招（TRICK，照順序輪）：噴鼻涕、考卷轉半圈、吹熄燈、把考卷捲起來。要兩個人同時動手才弄得好
     交卷    兩個人同時按住手印 0.3 秒（看 pointerId，不是同一隻手指）；只有滑鼠的機器可以一個一個按
     我＋隊長 隊長自己寫他那一半，每次固定有一格寫錯（少一筆、寫成很像的字、算錯）。交卷以後孩子拿紅筆圈出來、替他寫對，才開打
     決戰    上半張的人打掉盔甲、下半張的人打掉腰帶上的鈕扣，少一種就倒不了。寫錯的字站在旁邊等人來救
     救字    國字：一人一筆描（每一筆都對照標準筆順，差太多不算，線也不留）→ 蓋起來，寫的人自己再寫一次；第二次還不行就過，記成還不熟
             一年級算錯：兩個人輪流點蘋果數一次 → 蓋起來自己寫。四年級算錯：另一個人一步一步點亮算法（答案先蓋住）→ 自己再算一次
     合體    兩個人的字疊成巨人，兩個人一起按才出拳。每玩一次巨人多一樣東西（ITEM，照順序 8 種）
     再打一隻 打飛以後可以再打一隻（兩個人換科目，最多三隻）；不想打就拍照，按快門就已經貼進相簿
   題目      四年級：考試範圍（store.exam.on）→ 寫錯過的 → 快到期的先出；同一份每日複習的進度，照樣記錄、入隊、寫錯的明天先考
             一年級：看圖寫數字、10 以內加減、描字、寫學過的字；全部有注音、會念。大人：很像的字、孩子也寫錯過的字。隊長和大人寫的不記進複習
   存在 paperV1 的 duet（一年級的也在這裡，不碰別的鍵）：
     { v:2, n 玩過幾次, last 上次玩是哪天, w 跟誰玩, m 上次自己寫 'cn'|'ma', seat 'same'|'face', tr 頭目出過幾招, k 打飛過幾隻,
       draft 寫到一半 { d, w, m, seed, rd 第幾隻, qa・qb 兩個人的題目, a・b [筆跡], c 隊長寫的 [{ i 筆跡, h 哪裡錯, as }], u 這一場出過的題目, t 輪到第幾格, tk 出過招了, f 已經交卷（回來直接接著打） },
       g 現在的巨人 { w, a・b:[{ i 筆跡, g 是數字 }] }（身上有幾樣東西看 n）,
       b 一年級的 { cap:{ d, ink 寫的「人」 }, ch:{ 字: { n 寫過幾次, ok 對幾次, d 哪天, bad 還不熟 } }, ph:{ 照片 id: { b:[下半張的筆跡], dd:[畫在頭目臉上的] } } } }
     crewbook.album 多一種照片 { du:1, id, d, n, s, w 跟誰, g 巨人那時候有幾樣, b0 第幾隻頭目, k:[上半張的字], … }，最多留 12 張
   動到別人的地方：pad.js（o.turn 轉 180 度的格子）、crewbook.js（相簿遇到 du 的照片請 Duet.pic 來畫），都只有一行
   window.Duet = { open() 隨時可以叫, news() 首頁要不要說一句（沒有就 null）→ { k, t 文字, z 有注音的 HTML, img SVG }, pic(r), page(r), state()・test() 給檢查用 }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, $ = G.$, $$ = G.$$, el = G.el, anim = G.anim, COL = { a: '#f0532d', b: '#2478d8' }, INK = '#2d3550', run = null, bare = false;
  var S = G.store.duet = G.store.duet || {};
  (function () { S.v = 2; S.n = S.n || 0; S.tr = S.tr || 0; S.k = S.k || 0; S.seat = S.seat || 'same'; S.b = S.b || {}; S.b.ch = S.b.ch || {}; S.b.ph = S.b.ph || {}; if (S.draft && !S.draft.qa) S.draft = null; })(); /* 舊的存檔也能用 */
  function save() { G.save(); }
  function calm(ms, c) { return F.wait(F.calm ? c || 40 : ms); }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }

  /* 上半張是誰、下半張是誰。p 長相（g4 四年級的隊長、g1 一年級的隊長、ad 大人、me 自己）、g 出哪一種題目（5＝大人）、cp 是隊長自己寫的 */
  var WHO = { kid: { a: { p: 'g4', g: 4 }, b: { p: 'g1', g: 1 } }, adult: { a: { p: 'ad', g: 5 }, b: { p: 'g4', g: 4 } }, cap: { solo: 1, a: { p: 'g4', g: 4, cp: 1 }, b: { p: 'me', g: 4 } }, cap1: { solo: 1, a: { p: 'g1', g: 1, cp: 1 }, b: { p: 'me', g: 1 } } };
  function who(w, s) { return (WHO[w] || WHO.kid)[s]; }
  function subs(w, m) { var o = m === 'cn' ? 'ma' : 'cn'; return w === 'adult' ? { a: 'cn', b: m } : w === 'kid' ? { a: m, b: o } : { a: o, b: m }; }
  function many(w, m) { return w === 'cap' ? [3, m === 'cn' ? 4 : 3] : w === 'cap1' ? [3, 4] : m === 'cn' ? [4, 4] : [3, 3]; }

  /* ---------- 注音：字(注音) → 直排在字的右邊；念出來的時候拿掉。只有四年級和大人的時候（bare）不用注音 ---------- */
  function zyc(z) { var t = (z.match(/[ˊˇˋ]/) || [''])[0], l = z.indexOf('˙') >= 0; return '<span class="duzy">' + (l ? '<i class="dudot">˙</i>' : '') + z.replace(/[ˊˇˋ˙]/g, '').split('').map(function (c, i, a) { return '<i>' + (c === 'ㄧ' ? '<u></u>' : c) + (t && i === a.length - 1 ? '<svg viewBox="0 0 10 10"><path d="' + { 'ˊ': 'M2.6 8L7.4 2', 'ˇ': 'M1.4 2.8L5 7.6L8.6 2.8', 'ˋ': 'M2.6 2L7.4 8' }[t] + '"/></svg>' : '') + '</i>'; }).join('') + '</span>'; }
  function zy(s, all) { return String(s).replace(/([\u4e00-\u9fff])\(([ㄅ-ㄯˊˇˋ˙]+)\)/g, function (x, c, z) { return bare && !all ? c : '<span class="duz">' + c + zyc(z) + '</span>'; }); }
  function raw(s) { return String(s).replace(/\([ㄅ-ㄯˊˇˋ˙]+\)/g, '').replace(/<[^>]+>/g, ''); }
  function say(s) { G.speak(String(s).replace(/\([ㄅ-ㄯˊˇˋ˙]+\)/g, '').replace(/<[^>]+>/g, '，')); }
  var T = {
    sign: '兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)玩(ㄨㄢˊ)', home: '首(ㄕㄡˇ)頁(ㄧㄝˋ)', whom: '跟(ㄍㄣ)誰(ㄕㄟˊ)玩(ㄨㄢˊ)？', g4: '四(ㄙˋ)年(ㄋㄧㄢˊ)級(ㄐㄧˊ)', g1: '一(ㄧ)年(ㄋㄧㄢˊ)級(ㄐㄧˊ)', ad: '大(ㄉㄚˋ)人(ㄖㄣˊ)', cp: '隊(ㄉㄨㄟˋ)長(ㄓㄤˇ)', me: '我(ㄨㄛˇ)', same: '坐(ㄗㄨㄛˋ)同(ㄊㄨㄥˊ)一(ㄧˋ)邊(ㄅㄧㄢ)', face: '坐(ㄗㄨㄛˋ)對(ㄉㄨㄟˋ)面(ㄇㄧㄢˋ)',
    ren: '一(ㄧ)年(ㄋㄧㄢˊ)級(ㄐㄧˊ)，寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)「人(ㄖㄣˊ)」！', like: '再(ㄗㄞˋ)試(ㄕˋ)一(ㄧˊ)次(ㄘˋ)！', born: '我(ㄨㄛˇ)是(ㄕˋ)你(ㄋㄧˇ)的(˙ㄉㄜ)「人(ㄖㄣˊ)」！',
    cnt: '有(ㄧㄡˇ)幾(ㄐㄧˇ)個(˙ㄍㄜ)？', trace: '描(ㄇㄧㄠˊ)一(ㄧˋ)描(ㄇㄧㄠˊ)', hand: '一(ㄧˋ)起(ㄑㄧˇ)交(ㄐㄧㄠ)卷(ㄐㄩㄢˋ)！', clap: '一(ㄧˋ)起(ㄑㄧˇ)擊(ㄐㄧˊ)掌(ㄓㄤˇ)！', punch: '一(ㄧˋ)起(ㄑㄧˇ)出(ㄔㄨ)拳(ㄑㄩㄢˊ)！', both: '兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)一(ㄧˋ)起(ㄑㄧˇ)按(ㄢˋ)住(ㄓㄨˋ)！',
    help: '一(ㄧˋ)人(ㄖㄣˊ)一(ㄧˋ)筆(ㄅㄧˇ)！', sos: '幫(ㄅㄤ)我(ㄨㄛˇ)！', we: '合(ㄏㄜˊ)體(ㄊㄧˇ)！', win: '打(ㄉㄚˇ)飛(ㄈㄟ)了(˙ㄌㄜ)！', shot: '拍(ㄆㄞ)照(ㄓㄠˋ)！', alone: '一(ㄧˊ)個(˙ㄍㄜ)人(ㄖㄣˊ)<br>打(ㄉㄚˇ)不(ㄅㄨˋ)倒(ㄉㄠˇ)我(ㄨㄛˇ)！', half: '接(ㄐㄧㄝ)著(˙ㄓㄜ)寫(ㄒㄧㄝˇ)',
    ok: '好(ㄏㄠˇ)了(˙ㄌㄜ)', press: '寫(ㄒㄧㄝˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)，就(ㄐㄧㄡˋ)按(ㄢˋ)「好(ㄏㄠˇ)了(˙ㄌㄜ)」', skip: '先(ㄒㄧㄢ)跳(ㄊㄧㄠˋ)過(ㄍㄨㄛˋ)', what: '看(ㄎㄢˋ)不(ㄅㄨˋ)懂(ㄉㄨㄥˇ)，<br>再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！', once: '再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！',
    draw: '畫(ㄏㄨㄚˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)臉(ㄌㄧㄢˇ)！', drum: '打(ㄉㄚˇ)鼓(ㄍㄨˇ)，幫(ㄅㄤ)他(ㄊㄚ)加(ㄐㄧㄚ)油(ㄧㄡˊ)！', bulb: '他(ㄊㄚ)卡(ㄎㄚˇ)住(ㄓㄨˋ)，<br>我(ㄨㄛˇ)就(ㄐㄧㄡˋ)亮(ㄌㄧㄤˋ)！', push: '按(ㄢˋ)我(ㄨㄛˇ)！', peek: '先(ㄒㄧㄢ)想(ㄒㄧㄤˇ)<br>下(ㄒㄧㄚˋ)一(ㄧˋ)題(ㄊㄧˊ)！', think: '想(ㄒㄧㄤˇ)好(ㄏㄠˇ)了(˙ㄌㄜ)', watch: '看(ㄎㄢˋ)我(ㄨㄛˇ)的(˙ㄉㄜ)！',
    cover: '蓋(ㄍㄞˋ)起(ㄑㄧˇ)來(ㄌㄞˊ)，自(ㄗˋ)己(ㄐㄧˇ)寫(ㄒㄧㄝˇ)！', look: '再(ㄗㄞˋ)看(ㄎㄢˋ)一(ㄧˋ)眼(ㄧㄢˇ)！', tom: '明(ㄇㄧㄥˊ)天(ㄊㄧㄢ)再(ㄗㄞˋ)寫(ㄒㄧㄝˇ)一(ㄧˊ)次(ㄘˋ)！', apple: '一(ㄧˋ)人(ㄖㄣˊ)點(ㄉㄧㄢˇ)一(ㄧˊ)個(˙ㄍㄜ)，<br>數(ㄕㄨˇ)數(ㄕㄨˇ)看(ㄎㄢˋ)！', step: '按(ㄢˋ)一(ㄧˊ)下(ㄒㄧㄚˋ)，亮(ㄌㄧㄤˋ)一(ㄧˊ)步(ㄅㄨˋ)',
    find: '隊(ㄉㄨㄟˋ)長(ㄓㄤˇ)有(ㄧㄡˇ)一(ㄧˋ)格(ㄍㄜˊ)寫(ㄒㄧㄝˇ)錯(ㄘㄨㄛˋ)了(˙ㄌㄜ)，<br>圈(ㄑㄩㄢ)出(ㄔㄨ)來(ㄌㄞˊ)！', nope: '這(ㄓㄜˋ)格(ㄍㄜˊ)寫(ㄒㄧㄝˇ)對(ㄉㄨㄟˋ)了(˙ㄌㄜ)，<br>再(ㄗㄞˋ)找(ㄓㄠˇ)找(ㄓㄠˇ)！', got: '被(ㄅㄟˋ)你(ㄋㄧˇ)找(ㄓㄠˇ)到(ㄉㄠˋ)了(˙ㄌㄜ)！', forme: '你(ㄋㄧˇ)幫(ㄅㄤ)我(ㄨㄛˇ)寫(ㄒㄧㄝˇ)！', thx: '謝(ㄒㄧㄝˋ)謝(˙ㄒㄧㄝ)你(ㄋㄧˇ)！',
    snot: '一(ㄧˋ)起(ㄑㄧˇ)擦(ㄘㄚ)掉(ㄉㄧㄠˋ)！', spin: '一(ㄧˋ)起(ㄑㄧˇ)轉(ㄓㄨㄢˇ)回(ㄏㄨㄟˊ)來(ㄌㄞˊ)！', dark: '一(ㄧˋ)起(ㄑㄧˇ)按(ㄢˋ)亮(ㄌㄧㄤˋ)！', roll: '一(ㄧˋ)起(ㄑㄧˇ)拉(ㄌㄚ)開(ㄎㄞ)！',
    more: '再(ㄗㄞˋ)打(ㄉㄚˇ)一(ㄧˋ)隻(ㄓ)', swap: '兩(ㄌㄧㄤˇ)個(˙ㄍㄜ)人(ㄖㄣˊ)交(ㄐㄧㄠ)換(ㄏㄨㄢˋ)寫(ㄒㄧㄝˇ)', turn: '換(ㄏㄨㄢˋ)我(ㄨㄛˇ)來(ㄌㄞˊ)！', add: '多(ㄉㄨㄛ)了(˙ㄌㄜ)', next: '下(ㄒㄧㄚˋ)次(ㄘˋ)', glued: '貼(ㄊㄧㄝ)進(ㄐㄧㄣˋ)相(ㄒㄧㄤˋ)簿(ㄅㄨˋ)了(˙ㄌㄜ)！', book: '看(ㄎㄢˋ)相(ㄒㄧㄤˋ)簿(ㄅㄨˋ)', back: '回(ㄏㄨㄟˊ)首(ㄕㄡˇ)頁(ㄧㄝˋ)', now: '現(ㄒㄧㄢˋ)在(ㄗㄞˋ)的(˙ㄉㄜ)巨(ㄐㄩˋ)人(ㄖㄣˊ)', beat: '一(ㄧˋ)起(ㄑㄧˇ)打(ㄉㄚˇ)倒(ㄉㄠˇ)', wait: '昨(ㄗㄨㄛˊ)天(ㄊㄧㄢ)的(˙ㄉㄜ)巨(ㄐㄩˋ)人(ㄖㄣˊ)在(ㄗㄞˋ)等(ㄉㄥˇ)你(ㄋㄧˇ)們(˙ㄇㄣ)',
    s1h: '寫(ㄒㄧㄝˇ)國(ㄍㄨㄛˊ)字(ㄗˋ)', s1n: '看(ㄎㄢˋ)圖(ㄊㄨˊ)寫(ㄒㄧㄝˇ)數(ㄕㄨˋ)字(ㄗˋ)', left1: '還(ㄏㄞˊ)差(ㄔㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)！', left2: '還(ㄏㄞˊ)差(ㄔㄚˋ)一(ㄧˋ)點(ㄉㄧㄢˇ)！'
  };
  var BOSSZ = ['打(ㄉㄚˇ)嗝(ㄍㄜˊ)', '鼻(ㄅㄧˊ)涕(ㄊㄧˋ)', '臭(ㄔㄡˋ)襪(ㄨㄚˋ)', '賴(ㄌㄞˋ)床(ㄔㄨㄤˊ)', '尖(ㄐㄧㄢ)叫(ㄐㄧㄠˋ)', '貪(ㄊㄢ)吃(ㄔ)', '迷(ㄇㄧˊ)路(ㄌㄨˋ)'];

  /* ---------- 題目 ---------- */
  var CH = [['人', '雪(ㄒㄩㄝˇ)人(ㄖㄣˊ)', '⛄'], ['大', '大(ㄉㄚˋ)象(ㄒㄧㄤˋ)', '🐘'], ['小', '小(ㄒㄧㄠˇ)鳥(ㄋㄧㄠˇ)', '🐦'], ['手', '洗(ㄒㄧˇ)手(ㄕㄡˇ)', '🧼'], ['上', '山(ㄕㄢ)上(ㄕㄤˋ)', '⛰️'], ['山', '爬(ㄆㄚˊ)山(ㄕㄢ)', '🥾'], ['也', '我(ㄨㄛˇ)也(ㄧㄝˇ)要(ㄧㄠˋ)', '🙋'], ['分', '分(ㄈㄣ)開(ㄎㄞ)', '✂️'], ['左', '左(ㄗㄨㄛˇ)手(ㄕㄡˇ)', '🤚'], ['右', '右(ㄧㄡˋ)手(ㄕㄡˇ)', '✋'], ['子', '兔(ㄊㄨˋ)子(˙ㄗ)', '🐰'], ['好', '好(ㄏㄠˇ)吃(ㄔ)', '😋'], ['有', '有(ㄧㄡˇ)人(ㄖㄣˊ)', '🧍'], ['不', '不(ㄅㄨˋ)好(ㄏㄠˇ)', '👎'], ['同', '同(ㄊㄨㄥˊ)學(ㄒㄩㄝˊ)', '🏫'], ['走', '走(ㄗㄡˇ)開(ㄎㄞ)', '🏃'], ['主', '公(ㄍㄨㄥ)主(ㄓㄨˇ)', '👸'], ['在', '在(ㄗㄞˋ)家(ㄐㄧㄚ)', '🏠']];
  var THING = ['🍎', '🐟', '🌸', '⭐', '🐥', '🍓', '🎈', '🍪'];
  /* 隊長寫一年級的字，錯在哪裡：數字＝少寫第幾筆，字＝寫成那個字 */
  var SLIP1 = { 人: '大', 大: '人', 小: 2, 手: 2, 上: '土', 山: 2, 也: 1, 分: 3, 左: '右', 右: '左', 子: 2, 好: 5, 有: 5, 不: 3, 同: 2, 走: 4, 主: '王', 在: 3 };
  function zyOf(x) { return new RegExp(x[0] + '\\(([^)]+)\\)').exec(x[1])[1]; }
  function rng(s) { return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pics(e, n, cut) { var h = ''; for (var i = 0; i < n; i++) h += '<i' + (cut && i >= n - cut ? ' class="ducut"' : '') + '>' + e + '</i>'; return '<span class="dupics">' + h + '</span>'; }
  /* 一年級的題目：學過的字（筆畫少的），注音和語詞都核對過站內一年級的課 */
  function small(m, n, seed, plain) {
    var r = rng(seed), out = [], used = {}, i, a, b, c, th = THING.slice().sort(function () { return r() - 0.5; });
    if (m === 'ma') { for (i = 0; out.length < n && i < 99; i++) {
      var kind = out.length ? ['cnt', 'add', 'sub', 'add'][out.length % 4] : 'cnt', e = th[out.length];
      if (kind === 'cnt') { c = 3 + Math.floor(r() * 7); if (used[c]) continue; out.push({ k: 'num', want: String(c), top: pics(e, c), q: T.cnt, say: '數一數，有幾個？', cnt: { e: e, a: c, b: 0, o: '' } }); }
      else { a = 2 + Math.floor(r() * 7); b = 1 + Math.floor(r() * 5); c = kind === 'add' ? a + b : a - b; if (c > 10 || c < 1 || used[c]) continue; out.push({ k: 'num', want: String(c), top: kind === 'add' ? pics(e, a) + '<b class="duplus">＋</b>' + pics(e, b) : pics(e, a, b), eq: a + (kind === 'add' ? '＋' : '－') + b + '＝', say: a + (kind === 'add' ? '加' : '減') + b + '等於多少？', cnt: { e: e, a: a, b: b, o: kind === 'add' ? '＋' : '－' } }); }
      used[c] = 1; } return out; }
    var l = CH.map(function (x, j) { var s = S.b.ch[x[0]]; return { x: x, w: plain ? r() : s ? s.bad ? -50 + j : 100 + s.d + r() * 3 : j + r() * 4 }; }).sort(function (p, q) { return p.w - q.w; }).slice(0, n);
    return l.map(function (o, j) { var x = o.x, z = zyOf(x), tr = j === 0 && !plain; return { k: 'han', want: x[0], zy: z, trace: tr ? 1 : 0, top: '<b class="dupic">' + x[2] + '</b>', q: tr ? T.trace : x[1].replace(x[0] + '(' + z + ')', '<i class="duhole"></i>'), say: x[1].replace(/\([^)]+\)/g, '') + '的' + x[0] }; });
  }
  /* 數字和單位黏在一起，不會從中間斷行 */
  function glue(h) {
    var d = document.createElement('div'); d.innerHTML = h; (function go(n) { Array.prototype.slice.call(n.childNodes).forEach(function (x) { if (x.nodeType === 1) return go(x); if (x.nodeType !== 3) return; var t = x.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;'), u = t.replace(/\d[\d. \u00a0\u2009\u202f]*(?:公里|公尺|公分|萬|個|度|元|°)?/g, '<span class="dunb">$&</span>'); if (u !== t) { var s = document.createElement('span'); s.innerHTML = u; n.replaceChild(s, x); } }); })(d); return d.innerHTML;
  }
  function slow(it) { return !!(window.Vert && Vert.parse(it)) && /\d\d\s*[×÷]\s*\d\d/.test(P.plain(it.q)); } /* 要寫很久的直式：一張最多一題，排在最後 */
  /* 先考：考試範圍裡還不熟的 → 寫錯過的 → 快到期的 */
  function wish(sub) {
    var d = G.today, out = [], seen = {}, as = sub === 'cn' ? 'zi' : 'num', X = G.store.exam && G.store.exam.on, C = G.st.cards; function add(id) { if (!seen[id]) { seen[id] = 1; out.push({ id: id, as: as }); } }
    if (X && X.s === sub && X.d >= d && X.ks) X.ks.map(function (k, i) { var r = X.res && X.res[k.k], c = C[k.id]; return [r != null ? [0, 40, 90][r] : c ? c.b * 10 + 5 : 20, i, k.id]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).forEach(function (x) { add(x[2]); });
    G.bag.rev.filter(function (r) { return r.s === sub && r.d < d; }).forEach(function (r) { add(r.id); });
    Object.keys(C).filter(function (id) { return C[id].due <= d + 1; }).sort(function (a, b) { return C[a].due - C[b].due || C[a].b - C[b].b; }).forEach(function (id) { var c = G.bankCard(id); if (c && c.s === sub) add(id); }); return { l: out, exam: X && X.s === sub && X.d >= d ? seen : null, n: X && X.ks ? X.ks.length : 0 };
  }
  /* 四年級的題目：照平常出，挑一格就能回答的。used 記住這一場出過的卡和字 */
  function big(m, n, seed, used, quick) {
    var w = wish(m), out = [], skip0 = P.skip, X = w.exam && w.n ? G.store.exam.on.ks.reduce(function (o, k) { o[k.id] = 1; return o; }, {}) : null, k;
    function get(only) {
      P.first = w.l.filter(function (x) { return !used[x.id]; }); P.skip = function (c) { return !!used[c.id] || !!only && !only[c.id] || !!(skip0 && skip0(c)) || c.type === 'write' && (used['字' + c.c] || G.buried && G.buried(c.c)); };
      try { var p = P.build(G.st, m, m === 'cn' ? [{ type: 'zi', n: n + 6, pts: 5 }] : [{ type: 'num', n: n + 12, pts: 5, word: false }], G.today, seed); } finally { P.first = null; P.skip = skip0; }
      var l = p.items.filter(function (it) { return it.boxes.length === 1 && (m === 'cn' || !/<svg|<img|<table|class="fq"/.test(it.q) && P.plain(it.q).length < 46 && it.boxes[0].want.length < 6 && (!quick || !(window.Vert && Vert.parse(it)))); }), hard = 0;
      l.forEach(function (it) { if (out.length >= n || used[it.id]) return; if (m === 'ma' && slow(it) && hard++) return; used[it.id] = 1; if (it.c) used['字' + it.c] = 1; out.push(it); });
    }
    if (X) get(X); if (out.length < n) get(null); if (m === 'ma') { k = out.filter(slow); out = out.filter(function (it) { return !slow(it); }).concat(k); }
    return out.map(function (it) { return q4(it, m); });
  }
  function q4(it, m) { return { k: m === 'cn' ? 'han' : 'num', want: it.boxes[0].want, it: it, ex: it.ex, q: m === 'cn' ? it.text.split(it.c).join('<i class="duhole"></i>') : glue(it.q), zy: it.zy, unit: it.boxes[0].unit || '', pre: it.boxes[0].pre || '' }; }
  /* 大人的題目：孩子錯過的字、有很像的字會搞混的、筆畫多的。不看答案寫，大人也會卡住 */
  function grown(n, seed, used) {
    var r = rng(seed + 11), st = G.st, rev = {}, out = [], text = ''; G.bag.rev.forEach(function (x) { rev[x.id] = 1; });
    var l = REVIEW_BANK.cards.filter(function (c) { return c.s === 'cn' && c.type === 'write' && SRS.unitOn(st, c.u, c.later) && HW.has(c.c) && !used[c.id] && !used['字' + c.c] && !(G.buried && G.buried(c.c)); }).map(function (c) { var x = st.cards[c.id]; return { c: c, w: (rev[c.id] || x && x.ng ? 3 : 0) + (window.Twins && Twins.of(c.c) ? 2.4 : 0) + Math.min(22, c.tot) / 8 + r() * 2.6 }; }).sort(function (a, b) { return b.w - a.w; });
    l.forEach(function (x) { if (out.length >= n) return; var it = P.item(x.c, 'zi'); if (!it || it.boxes.length !== 1 || it.text.split('').some(function (c) { return used['字' + c]; }) || text.indexOf(it.c) >= 0) return; used[it.id] = 1; used['字' + it.c] = 1; text += it.text; out.push(q4(it, 'cn')); }); return out;
  }
  /* 題目存成純資料（中途離開再回來，題目一模一樣） */
  function ice(q) { var o = {}; ['k', 'want', 'q', 'eq', 'top', 'zy', 'say', 'trace', 'unit', 'pre', 'ex', 'cnt'].forEach(function (k) { if (q[k]) o[k] = q[k]; }); if (q.it) o.f = P.freeze({ s: 'cn', secs: [{ type: q.it.type, items: [q.it] }] }).secs[0].items[0]; return o; }
  function melt(o) { var q = Object.assign({}, o); if (o.f) { q.it = P.thaw({ s: 'cn', secs: [{ type: o.f.type, items: [o.f] }] }).items[0]; q.it.ex = o.ex; delete q.f; } return q; }

  /* ---------- 隊長寫的字：借 pupil.js 的手寫樣子。bad＝這一格要寫錯 ---------- */
  function capInk(q, bad, no) {
    if (q.k === 'num') { var v = q.want; if (bad) v = wrongNum(q); return { i: Pupil.numInk(v), h: bad ? 'calc' : '', as: bad ? v : '' }; }
    if (!bad) return { i: Pupil.hanInk(q.want, -1).ink, h: '' }; var s = SLIP1[q.want], x;
    if (s != null && !q.it) return typeof s === 'number' ? { i: Pupil.hanInk(q.want, s).ink, h: 'few' } : { i: Pupil.hanInk(s, -1).ink, h: 'other', as: s };
    x = Pupil.badHan(q.want, no % 2 ? 'miss' : 'twin', no); return x && Pad.unpack(x.ink).length ? { i: x.ink, h: x.bad.how === 'twin' ? 'other' : x.bad.how === 'more' ? 'many' : 'few', as: x.bad.how === 'twin' ? x.bad.as : '' } : { i: Pupil.hanInk(q.want, 0).ink, h: 'few' };
  }
  function wrongNum(q) { /* 孩子也會犯的錯：忘記進位、少一個 0、小數點放錯、數錯一個 */
    var w = q.want, v = +w, s; if (q.cnt) return String(v > 9 || v > 2 && v % 2 ? v - 1 : v + 1); s = Pupil.slip(P.plain(q.it.q).replace(/&nbsp;|\s/g, '')); if (s && s.v !== v && String(s.v).length < 7) return String(s.v);
    if (/0$/.test(w) && w.length > 1 && w.indexOf('.') < 0) return w.slice(0, -1); if (/^0\.\d+$/.test(w)) return String(+(v * 10).toFixed(3)); if (/\.\d\d$/.test(w)) return w.replace(/(\d)(\d)$/, function (m, a, b) { return a === b ? a + (+b + 1) % 10 : b + a; }).replace(/0$/, '1'); return String(v > 9 ? v - 10 || v + 10 : v + 1);
  }
  function place(st, W, H, han) { /* 把筆跡放進格子 */
    if (!st.length) return st; if (han) { var z = Math.min(W, H) / 100; return st.map(function (s) { return s.map(function (p) { return [p[0] * z + (W - 100 * z) / 2, p[1] * z + (H - 100 * z) / 2]; }); }); }
    var b = HW.bbox(st), k = Math.min(W * 0.8 / Math.max(1, b[2] - b[0]), H * 0.72 / Math.max(1, b[3] - b[1])), x = (W - (b[2] - b[0]) * k) / 2, y = (H - (b[3] - b[1]) * k) / 2; return st.map(function (s) { return s.map(function (p) { return [(p[0] - b[0]) * k + x, (p[1] - b[1]) * k + y]; }); });
  }
  /* 一筆一筆寫出來 → Promise */
  function scribe(pad, st, ms, gone) {
    return new Promise(function (ok) {
      var L = st.map(function (s) { return HW.resampleN(s, Math.max(4, Math.ceil(HW.len(s) / 5))); }), all = L.reduce(function (a, s) { return a + s.length; }, 0), n = 0, i = 0, j = 0, cur, t0 = performance.now(); pad.S = [];
      if (F.calm || !all) { pad.S = L; pad.draw(); return setTimeout(ok, 60); }
      (function f(t) { if (gone()) return ok(); var to = Math.min(all, Math.ceil((t - t0) / ms * all)); for (; n < to; n++) { if (!j) { cur = [L[i][0].slice()]; pad.S.push(cur); pad.dot(cur[0]); F.snd('pencil'); } else { cur.push(L[i][j].slice()); pad.seg(cur, cur.length - 1); } if (++j >= L[i].length) { j = 0; i++; } } if (n >= all) return ok(); requestAnimationFrame(f); })(t0);
    });
  }

  /* ---------- 會用到的圖 ---------- */
  function man(p, o) { /* 大人（戴眼鏡）、自己 */
    var m = o && o.mood || 'idle', ad = p === 'ad', e = m === 'happy' ? '<path d="M35 48q5 -8 10 0M55 48q5 -8 10 0"/>' : '<circle cx="40" cy="46" r="3.6" fill="#2a1b3d"/><circle cx="60" cy="46" r="3.6" fill="#2a1b3d"/>' + (m === 'fierce' ? '<path d="M31 35l13 5M69 35l-13 5"/>' : m === 'worry' ? '<path d="M32 38l11 -4M68 38l-11 -4"/>' : ''), q = m === 'happy' ? '<path d="M39 58Q50 72 61 58Z" fill="#c0392b"/>' : m === 'worry' ? '<path d="M42 64q8 -7 16 0"/>' : '<path d="M41 60q9 7 18 0"/>';
    return '<svg class="duman" viewBox="-4 0 108 122" aria-hidden="true"><g stroke="#2a1b3d" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M14 119Q14 80 50 80T86 119Z" fill="' + (ad ? '#3fa7a0' : '#ffc93c') + '"/>' + (ad ? '<path d="M42 81l8 12l8 -12" fill="#fff"/>' : '<path d="M36 82v18M64 82v18"/>') + '<circle cx="50" cy="48" r="32" fill="#ffe3c4"/><path d="' + (ad ? 'M19 46Q14 10 50 11Q88 10 81 46Q76 30 62 27Q38 32 28 28Q21 34 19 46Z' : 'M19 42Q20 12 50 13Q42 6 52 2Q54 10 62 14Q82 20 81 44Q70 34 66 24Q50 36 30 28Q22 34 19 42Z') + '" fill="' + (ad ? '#7a5138' : '#3b2b4a') + '"/>' + e + q + (ad ? '<circle cx="39" cy="46" r="10"/><circle cx="61" cy="46" r="10"/><path d="M49 45h2"/>' : '') + '</g></svg>';
  }
  function cap(s, x, w) { var p = who(w || (run ? run.w : S.w) || 'kid', s).p; return p === 'g4' ? G.crew.cap ? G.capSvg(x) : Crew.ghost(x) : p === 'g1' ? S.b.cap ? Crew.svg(S.b.cap.ink, Object.assign({ lv: Math.min(6, 1 + Math.floor(S.n / 2)), cap: true, col: COL.b, seed: 3 }, x)) : Crew.ghost(x) : man(p, x); }
  function hero(q, x) { return Crew.svg(q.ink || '', Object.assign({ lv: q.g === 1 ? 1 : 2, col: COL[q.s], dig: q.k === 'num', seed: q.i * 5 + 2 }, x)); }
  var PEN = '<svg viewBox="0 0 60 60"><g transform="rotate(38 30 30)" stroke="#2a1b3d" stroke-width="3.4" stroke-linejoin="round"><path d="M22 4h16v34l-8 16l-8 -16z" fill="#ffc93c"/><path d="M22 38l8 16l8 -16z" fill="#ffe9c4"/><path d="M27 48l3 6l3 -6z" fill="#2a1b3d"/><path d="M22 4h16v8h-16z" fill="#ff8fa3"/></g></svg>';
  var DRUM = '<svg viewBox="0 0 100 92"><g stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"><path d="M10 34V68Q50 96 90 68V34Z" fill="#e8483c"/><path d="M14 50L32 80L50 56L68 80L86 50" fill="none" stroke="#ffd23e"/><ellipse cx="50" cy="32" rx="41" ry="18" fill="#fff4d6"/></g></svg>';
  var BULB = '<svg viewBox="0 0 100 118"><g stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path class="duglass" d="M32 82Q31 68 20 57A35 35 0 1 1 80 57Q69 68 68 82Z"/><path d="M34 84H66V98Q50 110 34 98Z" fill="#aebbd0"/><path d="M38 50q6 8 12 0q6 8 12 0M50 50V82" fill="none" stroke-width="4"/></g></svg>';
  function palm(c) { return '<svg viewBox="0 0 100 108"><path d="M30 100C18 88 12 74 8 60C5 50 17 46 22 55L27 63V22C27 11 41 11 41 22V46V14C41 3 56 3 56 14V46V20C56 9 70 9 70 20V52V32C70 22 83 22 83 32V66C83 86 76 96 70 102Z" fill="' + c + '" stroke="#2a1b3d" stroke-width="6" stroke-linejoin="round"/><path d="M40 78q12 -8 26 0" fill="none" stroke="#2a1b3d" stroke-width="4" stroke-linecap="round" opacity=".45"/></svg>'; }
  function scrawl(dd) { return ['a', 'b'].map(function (s, i) { return dd[i] ? Pad.svg(dd[i], { box: [100, 100], color: COL[s], width: 2.6 }) : ''; }).join(''); }
  /* 第幾隻頭目：第一隻是今天的，再打一隻就換下一隻 */
  function bossNo(rd) { var n = G.boss(G.today).n, i = G.BOSS.map(function (b) { return b.n; }).indexOf(n); return ((i < 0 ? 0 : i) + (rd || 1) - 1) % G.BOSS.length; }
  function bossOf(rd) { return (rd || 1) === 1 ? G.boss(G.today) : G.bossAt(bossNo(rd)); }
  /* 頭目：na 片盔甲（上半張的人打）、nb 顆鈕扣（下半張的人打），上面寫著要用哪一種打 */
  function bossHTML(b, na, nb, ka, kb, dd) {
    var A = [[8, 54], [112, 54], [10, 87], [110, 87]], h = '', i, x, y;
    for (i = 0; i < na; i++) h += '<g class="duplate" data-i="' + i + '" style="transform-origin:' + A[i][0] + 'px ' + A[i][1] + 'px"><path d="M' + (A[i][0] - 17) + ' ' + (A[i][1] - 15) + 'q17 -9 34 0v15q-3 14 -17 19q-14 -5 -17 -19z" fill="#aebbd0" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M' + (A[i][0] - 11) + ' ' + (A[i][1] - 10) + 'q6 -4 12 -4" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><text x="' + A[i][0] + '" y="' + (A[i][1] + 9) + '" text-anchor="middle" font-size="' + (ka === 'han' ? 17 : 13) + '" font-weight="900" fill="#2a1b3d">' + (ka === 'han' ? '字' : '123') + '</text></g>';
    h += '<path class="dubelt" d="M30 97Q60 110 90 97V110Q60 122 30 110Z" fill="#7a4b2a" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/>';
    for (i = 0; i < nb; i++) { x = 60 + (i - (nb - 1) / 2) * 14.5; y = 109 - Math.pow((x - 60) / 30, 2) * 6; h += '<g class="dubtn" data-i="' + i + '" style="transform-origin:' + x + 'px ' + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="7.4" fill="#ffd23e" stroke="#2a1b3d" stroke-width="3"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="' + (kb === 'han' ? 9.5 : 11) + '" font-weight="900" fill="#2a1b3d">' + (kb === 'han' ? '字' : i + 1) + '</text></g>'; }
    return Mon.svg(b, 'smirk', { crown: true, still: true, belly: '' }) + '<svg class="dugear" viewBox="-6 -24 132 146">' + h + '</svg><span class="dudd">' + (dd ? scrawl(dd) : '') + '</span>';
  }

  /* ---------- 兩個人同時：els[0] 是上半張（左）、els[1] 是下半張（右）。兩隻不同的手指同時按著 ms 毫秒才算；滑鼠按過就算；solo＝另一半隊長幫忙按 ---------- */
  function hold(els, ok, o) {
    var on = [0, 0], lat = [0, 0], t0 = 0, done = false, going = false, touch = -9999, ms = o.ms || 300;
    function live(i) { return on[i] || lat[i]; }
    function see() { els.forEach(function (e, i) { e.classList.toggle('dudown', !!live(i)); }); }
    function hit(i) { var a = F.at(els[i]); F.snd('slap'); F.burst(a[0], a[1], { n: 8, spread: 70 }); if (o.each) o.each(i ? 'b' : 'a'); }
    function go() { see(); if (going || done) return; if (live(0) && live(1)) { going = true; t0 = performance.now(); tick(); } else lone(); }
    function lone() { clearTimeout(lone.t); lone.t = setTimeout(function () { if (!done && !going && els[0].isConnected && (live(0) || live(1)) && o.lone) o.lone(); }, 900); }
    function tick() { if (done) return; if (!els[0].isConnected) { done = true; return; } if (!(live(0) && live(1))) { going = false; if (o.step) o.step(0); return; } var k = Math.min(1, (performance.now() - t0) / ms); if (o.step) o.step(k); if (k >= 1) { done = true; clearTimeout(lone.t); ok(); return; } requestAnimationFrame(tick); }
    function buddy(i, v) { if (!o.solo) return; setTimeout(function () { if (done) return; if (v && !live(1 - i)) { lat[1 - i] = 1; hit(1 - i); go(); } else if (!v) { lat[1 - i] = 0; see(); } }, v ? F.calm ? 10 : 170 : 0); }
    els.forEach(function (b, i) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (done) return; if (e.pointerType === 'mouse') { if (!lat[i]) { lat[i] = 1; hit(i); buddy(i, 1); go(); } return; } touch = Date.now(); if (on[i]) return; on[i] = e.pointerId + 1; try { b.setPointerCapture(e.pointerId); } catch (x) {} hit(i); buddy(i, 1); go(); });
      function up(e) { touch = Date.now(); if (on[i] === e.pointerId + 1) { on[i] = 0; buddy(i, 0); see(); } } b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () { if (done || Date.now() - touch < 900 || lat[i]) return; lat[i] = 1; hit(i); buddy(i, 1); go(); }); /* 鍵盤、自動檢查 */
    });
  }
  /* 兩個手印 → Promise（給手印那一塊） */
  function both(R, at, txt, o) {
    o = o || {}; return new Promise(function (ok) {
      function tx(t) { return o.cls === 'duhand' ? twice(zy(t)) : zy(t); } var w = el('<div class="dupalms ' + (o.cls || '') + '"><button type="button" class="dupalm a" data-next aria-label="左邊的手印">' + palm('#ff8f6b') + '</button><p>' + tx(txt) + '</p><button type="button" class="dupalm b" data-next aria-label="右邊的手印">' + palm('#7cc0ff') + '</button></div>'), p = $('p', w); at.appendChild(w); say(txt); anim(w, [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
      hold($$('.dupalm', w), function () { setTimeout(function () { ok(w); }, F.calm ? 20 : 120); }, { solo: R.solo, each: o.each, lone: function () { if (R.solo) return; p.innerHTML = tx(T.both); say(T.both); F.bump(p, 1.12); } });
    });
  }

  /* ================= 首頁「換個玩法」那一格要不要說一句（入口在 modes.js） ================= */
  function half() { return S.draft && S.draft.d === SRS.dayNum() ? S.draft : null; }
  function news() { var d = SRS.dayNum(); return half() ? { k: 'half', t: '兩個人的考卷寫到一半，接著寫', z: zy(T.half, 1), img: giantPic() || cap('a', { still: true }, 'kid') } : S.last === d - 1 && S.g ? { k: 'giant', t: raw(T.wait), z: zy(T.wait, 1), img: giantPic() } : null; }

  /* ================= 跟誰玩、寫什麼、坐哪裡 ================= */
  function stage(cls, h, ttl) {
    G.clean(); G.go('duet'); G.bar('兩個人玩', true); $('.bar .ttl').innerHTML = zy(ttl || T.sign); if (!bare) $('.bar .home').innerHTML = '← ' + zy(T.home); var w = el('<div class="duroot ' + cls + (innerWidth < 600 ? ' duphone' : '') + '">' + h + '</div>'); $('#app').appendChild(w); return w;
  }
  function open() {
    if (run) run.off(); run = null; bare = false; G.shut(); var dr = half(), w = S.w && WHO[S.w] ? S.w : 'kid';
    var L = { kid: T.g4 + '<br>＋' + T.g1, adult: T.me + '<br>＋' + T.ad, cap: T.g4 + '<br>＋' + T.cp, cap1: T.g1 + '<br>＋' + T.cp };
    function pal(k) { var solo = WHO[k].solo; return '<button type="button" class="dupal" data-w="' + k + '" aria-label="' + raw(L[k]) + '"><span><i>' + cap('b', { still: true, mood: 'happy' }, k) + '</i><i>' + cap('a', { still: true, mood: solo ? 'fierce' : 'happy' }, k) + '</i></span><b>' + zy(L[k]) + '</b></button>'; }
    var st = stage('dulobby', '<div class="duboss">' + bossHTML(bossOf(1), 4, 4, 'han', 'num') + '<b class="dutalk">' + zy(T.alone) + '</b></div><div class="dusheet">' + (dr ? '<button type="button" class="btn big wide duhalf">' + zy(T.half) + '</button>' : '') + '<h2>' + zy(T.whom) + '</h2><div class="dupals">' + ['kid', 'adult', 'cap', 'cap1'].map(pal).join('') + '</div><div class="dupicks"></div><div class="duseat">' + ['same', 'face'].map(function (s) { return '<button type="button" data-seat="' + s + '"><svg viewBox="0 0 100 70"><rect x="28" y="14" width="44" height="42" rx="5" fill="#fffdf4" stroke="#2a1b3d" stroke-width="4"/><path d="M28 35H72" stroke="#2a1b3d" stroke-width="3" stroke-dasharray="5 4"/>' + (s === 'same' ? '<circle cx="38" cy="63" r="6.5" fill="#f0532d" stroke="#2a1b3d" stroke-width="3"/><circle cx="62" cy="63" r="6.5" fill="#2478d8" stroke="#2a1b3d" stroke-width="3"/>' : '<circle cx="50" cy="7" r="6.5" fill="#f0532d" stroke="#2a1b3d" stroke-width="3"/><circle cx="50" cy="63" r="6.5" fill="#2478d8" stroke="#2a1b3d" stroke-width="3"/>') + '</svg>' + zy(T[s]) + '</button>'; }).join('') + '</div></div>'), B = $('.duboss', st);
    function label(p, x) { return x.cp ? T.cp : p === 'ad' ? T.ad : w === 'kid' ? p === 'g4' ? T.g4 : T.g1 : T.me; }
    function card(m, hot) { var sb = subs(w, m); return '<button type="button" class="dupick' + (hot ? ' dunext' : '') + '" data-m="' + m + '">' + (w === 'kid' ? ['a', 'b'] : ['b', 'a']).map(function (s) { var x = who(w, s); return '<span><i>' + cap(s, { mood: 'fierce', still: true }, w) + '</i><small>' + zy(label(x.p, x)) + '</small><em class="' + (sb[s] === 'cn' ? 'duh' : 'dun') + '">' + (sb[s] === 'cn' ? '字' : '123') + '</em></span>'; }).join('<u>＋</u>') + '</button>'; }
    function paint() {
      $$('.dupal', st).forEach(function (b) { b.classList.toggle('duon', b.getAttribute('data-w') === w); }); $('.duseat', st).classList.toggle('dugone', !!WHO[w].solo); $$('[data-seat]', st).forEach(function (b) { b.classList.toggle('duon', b.getAttribute('data-seat') === S.seat); });
      var n = S.m === 'cn' ? 'ma' : 'cn'; $('.dupicks', st).innerHTML = card(n, true) + card(n === 'cn' ? 'ma' : 'cn'); $$('[data-m]', st).forEach(function (b) { b.onclick = function () { F.snd('page'); go(b.getAttribute('data-m')); }; });
    }
    function go(m) { S.w = w; S.m = m; save(); if ((w === 'kid' || w === 'cap1') && !S.b.cap) return ren(function () { begin({ w: w, m: m }); }); begin({ w: w, m: m }); }
    paint(); $$('.dupal', st).forEach(function (b) { b.onclick = function () { w = b.getAttribute('data-w'); F.snd('tick'); paint(); F.bump(b, 1.06); }; }); $$('[data-seat]', st).forEach(function (b) { b.onclick = function () { S.seat = b.getAttribute('data-seat'); save(); F.snd('tick'); paint(); }; }); if (dr) $('.duhalf', st).onclick = function () { F.snd('page'); begin(null, dr); };
    anim(B, [{ transform: 'translateY(-160px) scale(.8,1.2)' }, { transform: 'scale(1.16,.84)', offset: 0.7 }, { transform: 'none' }], { duration: 460, easing: 'ease-in' }); setTimeout(function () { if (!st.isConnected) return; F.snd('boing'); $('.dutalk', st).classList.add('duon'); say(T.alone); }, 480);
    B.onclick = function () { F.snd('boing'); F.shake(B, 9); };
  }
  /* 一年級第一次：寫一個「人」 */
  function ren(then) {
    var w = stage('duren', '<div class="dusheet"><h2>' + zy(T.ren) + '</h2><div class="duhost"><div class="box han dubox"></div></div><p class="dumsg"></p></div>'), bx = $('.dubox', w), msg = $('.dumsg', w), tries = 0, done = false; setTimeout(function () { say(T.ren); }, 200);
    var pad = Pad.make(bx, { want: '人', k: 'han', ink: INK, idle: 700, label: '一年級寫「人」的格子', onStroke: function () { F.snd('write'); }, onIdle: function () {
      if (done || pad.count() < 2 && tries < 3) return; var r = judge1({ k: 'han', want: '人' }, pad); if (!r.ok && !(r.r.v === 'almost')) { tries++; F.snd('gulp'); F.shake(bx, 7); msg.innerHTML = zy(T.like); say(T.like); if (tries > 1) bx.classList.add('dutrace'), bx.setAttribute('data-c', '人'); setTimeout(function () { if (!done) pad.clear(); }, 500); return; }
      done = true; pad.lock(); S.b.cap = { d: G.today, ink: pad.save() }; save(); alive();
    } });
    async function alive() { await calm(260); if (!bx.isConnected) return; F.snd('up'); var a = F.at(bx); F.burst(a[0], a[1], { n: 20, spread: 170 }); pad.cv.style.visibility = 'hidden'; var h = el('<span class="duborn">' + cap('b', { mood: 'happy', cls: 'cheer' }, 'kid') + '</span>'); bx.appendChild(h); msg.innerHTML = zy(T.born); say(T.born); await anim(h, [{ transform: 'scale(1,.5)' }, { transform: 'translateY(-46px) scale(.9,1.16)' }, { transform: 'scale(1.1,.9)' }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }); await calm(1000, 400); if (bx.isConnected) then(); }
  }

  /* ================= 批改 ================= */
  function judge1(q, pad) { /* 一年級：寬一點。歪、抖、多一小筆都過；少一筆、寫成別的字、亂畫不過 */
    var r = pad.check(q.want, q.k === 'han' ? { also: CH.map(function (x) { return x[0]; }).filter(function (c) { return c !== q.want; }) } : {}), ok = r.v === 'ok' || r.v === 'unsure' && !r.poor && !r.far || r.v === 'almost' && !(r.miss && r.miss.length); return { ok: ok, r: r };
  }
  function see(q, pad) { /* → { ok, r 這一格, R 整題 } */
    if (q.g === 1) return judge1(q, pad); var R = P.judge(q.it, [pad]), r = R.boxes[0]; return { ok: R.v === 'ok' || R.v === 'unsure' && !r.poor, r: r, R: R };
  }
  function nstd(q) { return (HW.std[q.want] || HW.strokesOf(q.want) || [1]).length; }
  /* 停筆時看一眼：go 寫完了、soon 寫完了但是連筆（再等一下下）、mess 亂畫、ask 看不出來。只看「寫完沒有」，寫錯的也算寫完，不會洩漏對錯 */
  function full(q, pad) {
    var c = pad.count(), x, r, N; if (!c) return 'ask'; x = see(q, pad); r = x.r;
    if (q.k === 'num') { N = q.want.replace('.', '').length; if (r.v === 'ok') return 'go'; if (inkLen(pad) > (N + 2) * (q.g === 1 ? 125 : 90) || r.v !== 'other' && c > N * 3 + 2) return 'mess'; return r.v === 'other' && String(r.as || '').replace('.', '').length >= N ? 'go' : 'ask'; } /* 一團線也常被認成 8888，所以先看墨水有多長 */
    N = nstd(q); if (r.v === 'ok') return c >= N ? 'go' : 'soon'; if (r.v === 'other') return c >= N * 0.8 ? 'go' : 'ask'; if (r.v === 'almost') return !(r.miss && r.miss.length) && c >= N ? 'soon' : 'ask';
    if (r.poor || r.far) { var L = HW.std[q.want] || HW.strokesOf(q.want) || [], a = pad.strokes().reduce(function (s, z) { return s + HW.len(z); }, 0), b = L.reduce(function (s, z) { return s + HW.len(z); }, 0); return c >= N + 1 || a > b * 2.2 ? 'mess' : 'ask'; } return c >= N ? 'soon' : 'ask';
  }
  function inkLen(pad) { return pad.strokes().reduce(function (s, z) { return s + HW.len(z); }, 0); }
  function murky(q, pad) { var r = see(q, pad).r; return r.v === 'unsure' && (r.poor || r.far) || full(q, pad) === 'mess'; }
  function judge(q) {
    if (q.cp) { q.ok = !q.h0; q.hurt = q.h0 || ''; } else { q.ink = q.pad.empty() ? '' : q.pad.save(); var x = see(q, q.pad), r = x.r; q.ok = x.ok; q.self = !!x.R && x.R.v === 'unsure' || !!q.tip; q.hurt = q.ok ? '' : r.v === 'blank' ? 'blank' : r.v === 'almost' ? r.miss && r.miss.length ? 'few' : 'many' : r.v === 'other' ? q.k === 'han' ? 'other' : 'calc' : 'knot'; q.as = r.as || ''; }
    q.cry = { blank: '這(ㄓㄜˋ)格(ㄍㄜˊ)空(ㄎㄨㄥ)空(ㄎㄨㄥ)的(˙ㄉㄜ)！', few: '我(ㄨㄛˇ)少(ㄕㄠˇ)一(ㄧˋ)筆(ㄅㄧˇ)！', many: '我(ㄨㄛˇ)多(ㄉㄨㄛ)一(ㄧˋ)筆(ㄅㄧˇ)！', other: '我(ㄨㄛˇ)變(ㄅㄧㄢˋ)成(ㄔㄥˊ)別(ㄅㄧㄝˊ)的(˙ㄉㄜ)字(ㄗˋ)了(˙ㄌㄜ)！', calc: '我(ㄨㄛˇ)是(ㄕˋ)別(ㄅㄧㄝˊ)的(˙ㄉㄜ)數(ㄕㄨˋ)字(ㄗˋ)！', knot: '我(ㄨㄛˇ)打(ㄉㄚˇ)結(ㄐㄧㄝˊ)了(˙ㄌㄜ)！' }[q.hurt];
    var az = CH.filter(function (x) { return x[0] === q.as; })[0]; if ((q.hurt === 'other' || q.hurt === 'calc') && q.as && (q.g !== 1 || az || q.k === 'num')) q.cry = '我(ㄨㄛˇ)變(ㄅㄧㄢˋ)成(ㄔㄥˊ)「' + (az && q.k === 'han' ? az[0] + '(' + zyOf(az) + ')' : q.as) + '」了(˙ㄌㄜ)！'; /* 寫成哪個字，直接說 */
  }
  /* 紀錄：四年級自己寫的照原本的（每日複習、筆跡、入隊、明天再考）；一年級記在 duet.b；大人和隊長寫的不記 */
  function mine(q) { return !q.cp && q.g === 4; }
  function record(R) {
    R.seq.forEach(function (q) {
      if (q.cp) return; if (q.g === 1) { if (q.k !== 'han') return; var c = S.b.ch[q.want] = S.b.ch[q.want] || { n: 0, ok: 0 }; c.n++; if (q.ok) c.ok++; c.d = G.today; c.bad = q.ok ? 0 : 1; return; } if (!mine(q)) return;
      var it = q.it, bag = G.bag, s = R.sb[q.s]; q.m = Mon.of(it, 0); P.record(G.st, it, q.ok ? 'ok' : q.hurt === 'few' || q.hurt === 'many' ? 'hard' : 'fail', q.self, G.today); if (q.k === 'han' && q.ink) Sheet.store.addInk(it.id, G.today, q.ink);
      if (q.ok) { bag.rev = bag.rev.filter(function (x) { return x.id !== it.id; }); G.recruit({ m: q.m, it: it, s: s }, q.ink, true); }
      else { var o = bag.rev.filter(function (x) { return x.id === it.id; })[0]; if (!o) bag.rev.push(o = { id: it.id, s: s, n: 0 }); o.m = q.m; o.as = it.type; if (o.d !== G.today) o.n++; o.d = G.today; o.ink = q.ink; o.bi = 0; }
    }); SRS.save(G.st);
  }

  /* ================= 寫 ================= */
  var PAIR = [['draw', 'bulb'], ['drum', 'peek'], ['draw', 'peek'], ['drum', 'bulb'], ['draw', 'drum'], ['peek', 'bulb']], TRICK = ['snot', 'spin', 'dark', 'roll'];
  function make(w, s, sub, n, seed, used) { var x = who(w, s); return x.g === 1 ? small(sub, n, seed + (x.cp ? 99 : 0), x.cp) : x.g === 5 ? grown(n, seed, used) : big(sub, n, seed, used, x.cp); }
  function flat(t) { return '<span class="duonly">' + t + '</span>'; }
  /* 坐對面：中間的字要給兩邊看，上半張那一份倒過來 */
  function twice(t) { return S.seat === 'face' && run && !run.solo ? '<span class="dutwo duflip">' + t + '</span><span class="dutwo">' + t + '</span>' : t; }
  function card(q) {
    var n = q.i + 1, bx = '<span class="dubw"><span class="box ' + q.k + ' dubox' + (q.trace ? ' dutrace' : '') + '" data-c="' + (q.trace ? q.want : '') + '"></span>' + (q.zy ? zyc(q.zy) : '') + '</span>', no = '<b class="duno">' + n + '</b>', tab = '<button type="button" class="dutab" aria-label="第 ' + n + ' 題"><b>' + n + '</b><i></i></button>', tl = q.cp ? '' : '<span class="dutool"><button type="button" class="durub" aria-label="擦掉">🧽</button><button type="button" class="duok" aria-label="好了">' + zy(T.ok) + '</button></span>', c = '<section class="duq dus' + q.s + ' du' + q.k + ' dug' + (q.g === 1 ? 1 : 4) + (q.cp ? ' ducp' : '') + '" style="--i:' + n + '">' + tab;
    if (q.g !== 1) return c + (q.k === 'num' ? '<p class="duw">' + no + '<span>' + q.q + '</span></p>' + (q.cp ? '' : '<span class="duwork"><em>計算</em></span>') + '<span class="duans"><em>' + (q.pre || '答') + '</em>' + bx + (q.unit ? '<em>' + q.unit + '</em>' : '') + '</span>' : '<p class="duw">' + no + '<span>' + q.q + '</span></p>' + bx) + tl + '</section>';
    return c + '<div class="dutop">' + no + '<span>' + q.top + '</span><button type="button" class="dusay" aria-label="念給我聽">🔊</button></div>' + (q.eq ? '<span class="durow1"><b class="dueq">' + q.eq + '</b>' + bx + '</span>' : '<p class="duw">' + zy(q.q) + '</p>' + bx) + tl + '</section>';
  }
  async function begin(o, dr) {
    if (run) run.off(); var w0 = dr ? dr.w : o.w, m = dr ? dr.m : o.m, rd = (dr ? dr.rd : o.rd) || 1, sb = subs(w0, m), c = many(w0, m), used = dr ? dr.u || {} : o.used || {}, seed = dr ? dr.seed : (Date.now() % 1e9) + 7, solo = !!WHO[w0].solo, qa, qb, face0 = !solo && S.seat === 'face';
    if (dr) { qa = dr.qa.map(melt); qb = dr.qb.map(melt); } else if (w0 === 'kid') { qa = make(w0, 'a', sb.a, c[0], seed, used); qb = make(w0, 'b', sb.b, c[1], seed, used); } else { qb = make(w0, 'b', sb.b, c[1], seed, used); qa = make(w0, 'a', sb.a, c[0], seed, used); }
    if (!qa.length || !qb.length) { S.draft = null; return open(); }
    if (w0 === 'kid' && qa.length < qb.length) qb = qb.slice(0, qa.length);
    bare = w0 === 'adult' || w0 === 'cap'; var R = run = { w: w0, m: m, rd: rd, seed: seed, sb: sb, solo: solo, used: used, a: qa, b: qb, seq: [], t: 0, pads: [], done: false, drum: 0, t0: Date.now() }, f = w0 === 'kid' ? ['a', 'b'] : ['b', 'a'], i;
    for (i = 0; i < Math.max(qa.length, qb.length); i++) f.forEach(function (s) { if (R[s][i]) R.seq.push(R[s][i]); }); ['a', 'b'].forEach(function (s) { R[s].forEach(function (q, j) { q.s = s; q.i = j; q.g = who(w0, s).g; q.cp = who(w0, s).cp || 0; }); });
    if (solo) { var bi = seed % qa.length, cs = dr && dr.c || qa.map(function (q, j) { return capInk(q, j === bi, seed % 7 + j); }); qa.forEach(function (q, j) { q.ci = cs[j].i; q.h0 = cs[j].h; q.as = cs[j].as || ''; }); R.c = cs; }
    R.off = function () { R.pads.forEach(function (p) { p.off(); }); clearInterval(R.iv); if (R.rs) window.removeEventListener('resize', R.rs); R.done = true; }; R.pair = PAIR[(S.n + rd - 1) % PAIR.length]; if (solo) R.pair = ['draw', 'bulb'];
    if (!dr) S.draft = { d: G.today, w: w0, m: m, seed: seed, rd: rd, qa: qa.map(ice), qb: qb.map(ice), c: R.c || 0, u: used, a: [], b: [], t: 0, tk: 0 }; save();
    P.loadStd(R.seq.filter(function (q) { return q.k === 'han'; }).map(function (q) { return q.want; })); if (HW.warm) HW.warm(); if (dr && dr.f) return fight(R, dr);

    function half0(s) { var q = R[s][0], ph0 = innerWidth < 600, one = ph0 || q.k === 'num' && q.g !== 1 && !q.cp; return '<div class="duhalf duhalf' + s.toUpperCase() + (one ? ' duone' : '') + (q.k === 'num' && q.g !== 1 ? ' ducalc' : '') + '"><div class="durow">' + R[s].map(card).join('') + '</div></div>'; }
    function pos(s) { return '<span class="dupos ' + s + '"><span class="ducap ' + s + '">' + cap(s, { still: true }) + '</span><span class="duslot"></span></span>'; }
    var w = R.root = stage('duwrite' + (face0 ? ' duface' : '') + ' duw-' + w0, '<div class="dupaper">' + half0('a') + '<div class="dumid">' + pos('a') + '<span class="duboss">' + bossHTML(bossOf(rd), qa.length, qb.length, qa[0].k, qb[0].k) + '</span>' + pos('b') + '</div>' + half0('b') + '<svg class="duline"><path/></svg></div>'); $('#app').scrollTop = 0;
    var ph = innerWidth < 600, H = { a: $('.duhalfA', w), b: $('.duhalfB', w) }, face = $('.dumid .duboss', w), slot = { a: $('.dupos.a .duslot', w), b: $('.dupos.b .duslot', w) };
    ['a', 'b'].forEach(function (s) { $$('.duq', H[s]).forEach(function (c, j) { R[s][j].el = c; }); });
    function sizes() { ['a', 'b'].forEach(function (s) { var h = H[s], q = R[s][0], hh = h.clientHeight, W = innerWidth, n = R[s].length, land = W > 899 && innerHeight < 860, v; if (ph) v = q.k === 'num' && q.g !== 1 ? 70 : 156; else if (q.k === 'num' && q.g !== 1) v = q.cp ? Math.min(84, (W - 80) / n / 2.5) : 96; else v = Math.min(q.g === 1 ? 196 : 180, hh * (land ? q.g === 1 ? 0.5 : 0.6 : q.g === 1 ? 0.42 : 0.46), (W - 50) / n - (q.k === 'han' ? 56 : 22)); h.style.setProperty('--bx', Math.floor(v) + 'px'); }); }
    sizes(); R.rs = function () { if (w.isConnected) { sizes(); Pad.refit(); } }; window.addEventListener('resize', R.rs);
    /* 頭目的臉：等的人可以畫 */
    var dood = R.dood = ['a', 'b'].map(function (s, j) { var d = el('<span class="dudraw"></span>'), p; face.appendChild(d); p = Pad.make(d, { ink: COL[s], lw: 4, free: true, turn: face0 && s === 'a', label: '在頭目臉上畫畫', onStart: tickle, onDown: function () { hush(); if (!d.dun) { d.dun = 1; tickle(); } }, onStroke: function () { F.snd('pencil'); if (S.draft) S.draft.dd = dood.map(function (x) { return x.empty() ? '' : Pad.pack(x.strokes()); }); } }); R.pads.push(p); if (dr && dr.dd && dr.dd[j]) p.load(dr.dd[j]); return p; });
    function tickle() { F.snd('squeak'); Mon.mood(face, ['scared', 'hug', 'smirk', 'hit'][R.tk = ((R.tk || 0) + 1) % 4]); }
    function hush() { $$('.dubb', w).forEach(function (b) { b.classList.add('dubye'); }); }
    R.seq.forEach(function (q) {
      var c = q.el, bx = $('.dubox', c), old = dr && !q.cp && (dr[q.s] || [])[q.i], on = c.classList.contains('duon'); c.classList.add('duon');
      q.pad = Pad.make(bx, { want: q.want, k: q.k, idle: 450, ink: q.g === 1 || q.cp ? INK : undefined, label: raw(who(w0, q.s).p === 'ad' ? T.ad : q.g === 1 ? T.g1 : T.g4) + '第 ' + (q.i + 1) + ' 格', turn: face0 && q.s === 'a', onStart: function () { c.classList.add('duhas'); hush(); }, onDown: function () { clearTimeout(q.tm); awake(); if (R.t >= 0 && $('.duok.duon', c)) okoff(q); }, onStroke: function () { F.snd('write'); awake(); }, onIdle: function () { stop(q); }, onClear: function () { c.classList.remove('duhas'); clearTimeout(q.tm); okoff(q); awake(); keep(); } }); R.pads.push(q.pad); if (old) { q.pad.load(old); c.classList.add('duhas'); } q.pad.lock();
      if ($('.duwork', c)) { q.work = Pad.make($('.duwork', c), { lw: 2.6, work: true, turn: face0 && q.s === 'a', label: '計算區', onDown: function () { hush(); awake(); clearTimeout(q.tm); }, onStroke: function () { F.snd('write'); awake(); } }); R.pads.push(q.work); q.work.lock(); }
      if (!on) c.classList.remove('duon'); if (q.cp) return;
      $('.durub', c).onclick = function () { F.snd('swish'); if (R.ready) { q.pad.clear(); q.pad.lock(false); q.redo = 1; } else if (cur() === q) { if (q.pad.empty() && q.work) q.work.clear(); q.pad.clear(); } };
      $('.duok', c).onclick = function () { if (R.busy) return; if (q.pad.empty()) { if (cur() === q && $('.duok.duon', c)) next(q); return; } if (murky(q, q.pad) && (q.mess = (q.mess || 0) + 1) < 3) return huh(q); if (R.ready) { q.pad.lock(); okoff(q); keep(); return; } if (cur() === q) next(q); };
      if (q.say) $('.dusay', c).onclick = function () { say(q.say); };
    });
    $$('.dutab', w).forEach(function (b) { b.onclick = function () { var c = b.parentNode, h = c.parentNode; if (!R.ready) return; $$('.duq', h).forEach(function (d) { d.classList.toggle('duon', d === c); }); Pad.refit(); F.snd('page'); }; });
    function cur() { return R.seq[R.t] || null; }
    function keep() { if (R.done || !S.draft) return; ['a', 'b'].forEach(function (s) { S.draft[s] = R[s].map(function (q) { return q.cp ? '' : q.pad.save(); }); }); S.draft.t = R.t; save(); }
    function okon(q, t) { var b = $('.duok', q.el); if (!b) return; if (t) { b.innerHTML = zy(t); b.classList.add('duskip'); } else if (!R.hiok) setTimeout(function () { if (R.hiok || R.done || !b.classList.contains('duon') || b.classList.contains('duskip')) return; R.hiok = 1; say(T.press); F.bump(b, 1.2); }, 2200); b.classList.add('duon'); } function okoff(q) { var b = $('.duok', q.el); if (b && b.classList.contains('duon')) { b.classList.remove('duon', 'duskip'); b.innerHTML = zy(T.ok); } }
    /* 停筆：看得出寫完了就換；看不出來就亮「好了」；亂畫的當場請他再寫 */
    function stop(q) {
      keep(); if (R.ready) { if (q.redo && full(q, q.pad) === 'go') { q.pad.lock(); q.redo = 0; F.snd('tick'); okoff(q); } else okon(q); return; } if (cur() !== q || R.busy) return; var v = full(q, q.pad), more = q.k === 'num' && q.want.length > 1 && !see(q, q.pad).ok ? 160 : 0; clearTimeout(q.tm);
      if (v === 'mess') { if ((q.mess = (q.mess || 0) + 1) < 3) return huh(q); return okon(q); } if (v === 'ask') return okon(q); if (v === 'soon') okon(q); q.tm = setTimeout(function () { if (cur() === q) next(q); }, v === 'soon' ? 650 : more);
    }
    function huh(q) { okoff(q); q.pad.lock(); F.snd('huh'); var bx = $('.dubox', q.el), d = el('<b class="duhuh">' + zy(T.what) + '</b>'); bx.appendChild(d); say(T.what); F.shake(bx, 9); q.el.classList.add('dumess'); setTimeout(function () { d.remove(); q.el.classList.remove('dumess'); if (R.done || !w.isConnected) return; q.pad.clear(); if (cur() === q || R.ready) q.pad.lock(false); }, F.calm ? 900 : 1250); }
    /* ---------- 等的人 ---------- */
    var stuck = 0, act = '', bulb = false; function awake() { stuck = Date.now(); if (bulb) dim(); }
    function dim() { bulb = false; var b = $('.dubulb', w); if (b) { b.classList.remove('duon'); $('.dubb', b.parentNode).innerHTML = twist(T.bulb); } }
    function twist(t) { return zy(t); }
    function acts(q) {
      ['a', 'b'].forEach(function (s) { slot[s].innerHTML = ''; }); dood.forEach(function (p) { p.cv.parentNode.style.pointerEvents = 'none'; }); $$('.dupeek', w).forEach(function (c) { c.classList.remove('dupeek'); }); act = ''; bulb = false; if (!q) return;
      var o = q.s === 'a' ? 'b' : 'a', P2 = R.pair, a = P2[(R.t >> 1) % 2], b = P2[1 - (R.t >> 1) % 2], nx = R.seq.slice(R.t + 1).filter(function (x) { return x.s === o; })[0], h = slot[o];
      function can(x) { return x === 'bulb' ? q.k === 'han' && !q.cp : x === 'peek' ? !!nx && !R.solo : true; } if (!can(a)) a = can(b) ? b : 'draw'; if (R.solo && q.cp) a = 'draw'; act = R.act = a;
      if (a === 'draw') { if (R.solo && !q.cp) return; if (dood[o === 'a' ? 0 : 1].empty()) h.innerHTML = '<b class="dubb dutail">' + zy(T.draw) + '</b>'; dood[o === 'a' ? 0 : 1].cv.parentNode.style.pointerEvents = 'auto'; }
      if (a === 'drum') { h.innerHTML = '<button type="button" class="dudrum" aria-label="打鼓">' + DRUM + '</button><b class="dubb">' + zy(T.drum) + '</b>'; var d = $('.dudrum', h), t0 = performance.now(); tapp(d, function () { var k = (performance.now() - t0) % 640, on = k < 170 || k > 470; R.drum = Math.min(8, R.drum + (on ? 2 : 1)); F.snd('drum'); F.bump(d, on ? 1.22 : 1.1); d.style.setProperty('--p', R.drum); var z = F.at(d); if (on) F.burst(z[0], z[1], { n: 5, spread: 60, colors: ['#ffd23e', COL[o]] }); hush(); }); d.style.setProperty('--p', R.drum); }
      if (a === 'bulb') { h.innerHTML = '<button type="button" class="dubulb" aria-label="燈泡：告訴他下一筆從哪裡開始">' + BULB + '</button><b class="dubb">' + twist(T.bulb) + '</b>'; tapp($('.dubulb', h), function () { if (!bulb) { F.snd('tick'); return; } tip(q); dim(); stuck = Date.now(); }); }
      if (a === 'peek') { nx.el.classList.add('dupeek'); h.innerHTML = '<button type="button" class="duthink">' + zy(T.think) + '</button><b class="dubb">' + zy(T.peek) + '</b>'; tapp($('.duthink', h), function () { if (nx.idea) return; nx.idea = 1; F.snd('aha'); h.innerHTML = '<span class="duidea">💡</span>'; var z = F.at(nx.el); F.burst(z[0], z[1], { n: 10, spread: 90 }); }); }
      if (!R['hi' + a]) { R['hi' + a] = 1; if (!(q.g === 1 && q.say)) say(T[a]); }
    }
    function tapp(b, fn) { var t = 0; b.addEventListener('pointerdown', function (e) { e.preventDefault(); t = Date.now(); fn(); }); b.addEventListener('click', function () { if (Date.now() - t > 700) fn(); }); }
    R.iv = setInterval(function () { if (R.done || !w.isConnected) { clearInterval(R.iv); return; } var q = cur(); if (!q || R.busy || R.ready || q.cp) return; var t = Date.now() - stuck; if (act === 'bulb' && !bulb && t > 3000 && !$('.duok.duon', q.el)) { bulb = true; var b = $('.dubulb', w); if (b) { b.classList.add('duon'); $('.dubb', b.parentNode).classList.remove('dubye'); $('.dubb', b.parentNode).innerHTML = zy(T.push); F.snd('magic'); F.bump(b, 1.2); } } if (q.pad.empty() && t > (q.k === 'num' && q.g !== 1 ? 30000 : 12000) && !$('.duok.duon', q.el)) okon(q, T.skip); }, 250);
    /* 燈泡：下一筆的起點閃一下 */
    function tip(q) { var L = HW.std[q.want] || HW.strokesOf(q.want) || [], s = L[q.pad.count()], bx = $('.dubox', q.el), d; if (!s) { okon(q); return; } q.tip = 1; d = el('<i class="dustart" style="left:' + s[0][0] + '%;top:' + s[0][1] + '%"></i>'); bx.appendChild(d); F.snd('aha'); setTimeout(function () { d.remove(); }, 1900); }
    function boom() { if (!R.drum) return; var p = R.drum, z = F.at(face); R.drum = 0; F.snd('drum'); F.snd(p > 4 ? 'big' : 'hit'); Mon.mood(face, 'hit'); F.shake(face, 4 + p * 1.6); F.burst(z[0], z[1], { n: 6 + p * 2, spread: 60 + p * 12 }); setTimeout(function () { if (!R.done) Mon.mood(face, 'smirk'); }, 700); }

    /* 哪一題攤開、哪一半亮著 */
    function lay(q) {
      ['a', 'b'].forEach(function (s) { var on = q && q.s === s ? q : R.seq.slice(R.t).filter(function (x) { return x.s === s; })[0] || R[s][R[s].length - 1]; R[s].forEach(function (x) { x.el.classList.toggle('duon', x === on); x.el.classList.remove('dulive'); }); H[s].classList.toggle('dulit', !!q && q.s === s); });
      w.classList.toggle('duta', !!q && q.s === 'a'); w.classList.toggle('dutb', !!q && q.s === 'b'); Pad.refit();
    }
    function thumb(q) { var i = $('.dutab i', q.el); i.innerHTML = q.pad.empty() ? '' : Pad.svg(q.pad.strokes(), { color: q.g === 1 || q.cp ? INK : '#33384a', width: 7 }); }
    function light(q) {
      if (!q) { acts(null); return; } q.el.classList.add('duseen', 'dulive'); if (!q.cp) { q.pad.lock(false); if (q.work) q.work.lock(false); } R.lit = Date.now(); stuck = R.lit; anim(q.el, [{ transform: 'scale(.96)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 220 });
      var me = $('.ducap.' + q.s, w), ot = $('.ducap.' + (q.s === 'a' ? 'b' : 'a'), w); me.innerHTML = cap(q.s, { mood: 'fierce', still: true }); ot.innerHTML = cap(q.s === 'a' ? 'b' : 'a', { mood: 'idle', still: true }); anim(me, [{ transform: 'none' }, { transform: 'translateY(-22px) scale(.92,1.12)' }, { transform: 'scale(1.12,.88)' }, { transform: 'none' }], { duration: 380 });
      acts(q); if (q.idea) { var z = F.at(q.el); F.burst(z[0], z[1], { n: 14, spread: 120 }); } if (q.cp) auto(q); else if (q.say) say(q.say);
    }
    /* 隊長自己寫：一筆一筆出來，一格 1.5 秒內 */
    async function auto(q) { if (!R.told) { R.told = 1; say(T.watch); } await calm(140); if (R.done || !w.isConnected) return; await scribe(q.pad, place(Pad.unpack(q.ci), q.pad.w, q.pad.h, q.k === 'han'), 900, function () { return R.done || !w.isConnected; }); if (R.done || !w.isConnected) return; await calm(180); if (!R.done && w.isConnected && cur() === q) next(q); }
    /* 換人：鎖住 → 筆滑過去 */
    async function next(q) {
      if (R.busy) return; R.busy = true; clearTimeout(q.tm); okoff(q); q.pad.lock(); if (q.work) q.work.lock(); R.t++; thumb(q); keep(); q.el.classList.remove('dulive'); q.el.classList.add('dudone'); F.snd('tick'); boom(); acts(null); var to = cur(), from = F.at($('.dubox', q.el)); (R.log = R.log || []).push([q.s, q.k, Date.now() - R.lit]);
      if (!to) { await calm(160); if (R.done || !w.isConnected) return; R.busy = false; return hand(); }
      if (!S.draft || !S.draft.tk && R.t === Math.max(2, R.seq.length >> 1)) { await calm(120); if (R.done || !w.isConnected) return; await trick(R, w); if (R.done || !w.isConnected) return; if (S.draft) S.draft.tk = 1; S.tr++; save(); }
      lay(to); await pass(ph ? F.at(H[q.s]) : from, F.at($('.dubox', to.el)), q.s, to.s); if (R.done || !w.isConnected) return; R.busy = false; light(to);
    }
    async function pass(a, b, s0, s1) {
      if (F.calm) return; var L = $('.duline', w), p = $('path', L), r = w.getBoundingClientRect(), x0 = a[0] - r.left, y0 = a[1] - r.top, x1 = b[0] - r.left, y1 = b[1] - r.top, mx = (x0 + x1) / 2 + (x1 >= x0 ? -1 : 1) * 110, my = (y0 + y1) / 2; p.setAttribute('d', 'M' + x0 + ' ' + y0 + 'Q' + mx + ' ' + my + ' ' + x1 + ' ' + y1); p.style.stroke = COL[s0]; var len = p.getTotalLength(), pn = el('<span class="dupen">' + PEN + '</span>'), k = [], i, D = 360; w.appendChild(pn); F.snd('swish'); L.style.opacity = 1;
      for (i = 0; i <= 10; i++) { var z = p.getPointAtLength(len * i / 10); k.push({ transform: 'translate(' + z.x + 'px,' + z.y + 'px) translate(-30%,-86%) scale(' + (1 + Math.sin(i / 10 * Math.PI) * 0.5) + ')' }); }
      anim(p, [{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: D, easing: 'ease-in-out', fill: 'forwards' }); anim(face, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'none' }], { duration: 260, delay: 120 }); await anim(pn, k, { duration: D, easing: 'ease-in-out', fill: 'forwards' }); F.snd('pop'); F.burst(b[0], b[1], { n: 8, spread: 60, colors: [COL[s1], '#ffd23e'] }); pn.remove(); L.style.opacity = 0;
    }
    function hand() { R.ready = true; acts(null); w.classList.remove('duta', 'dutb'); w.classList.add('duready'); Pad.refit(); R.seq.forEach(thumb); both(R, $('.dumid', w), T.hand, { cls: 'duhand' }).then(function () { if (R.done || !w.isConnected) return; keep(); if (solo) hunt(R).then(function () { if (run === R) fight(R); }); else fight(R); }); }
    if (dr) { R.t = Math.min(dr.t || 0, R.seq.length); R.seq.forEach(function (q, j) { if (j < R.t) { q.el.classList.add('duseen', 'dudone'); if (q.cp) { q.pad.S = place(Pad.unpack(q.ci), q.pad.w, q.pad.h, q.k === 'han'); q.pad.draw(); } thumb(q); } }); }
    lay(cur()); if (!cur()) hand(); else light(cur());
  }

  /* ---------- 頭目搗蛋：兩個人同時動手才弄得好 ---------- */
  /* 兩個人一起擦、一起拉：兩邊都要有手指按著才算（滑鼠、隊長幫忙的時候例外） */
  function tug(els, need, ok, o) {
    var on = [0, 0], pt = [], got = [0, 0], done = false, touch = -9999, warn = 0; function push(i, v, free) { if (done) return; if (!free && !o.solo && !on[1 - i] && got[1 - i] < need) { if (++warn === 14 && o.lone) o.lone(); return; } got[i] = Math.min(need, got[i] + v); if (o.solo) got[1 - i] = Math.min(need, got[1 - i] + v); o.step(got[0] / need, got[1] / need); if (got[0] >= need && got[1] >= need) { done = true; ok(); } }
    els.forEach(function (b, i) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (on[i]) return; on[i] = e.pointerId + 1; pt[i] = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse') touch = Date.now(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('dudown'); F.snd('squeak'); });
      b.addEventListener('pointermove', function (e) { if (on[i] !== e.pointerId + 1) return; var d = o.dir ? (e.clientY - pt[i][1]) * o.dir[i] : dist([e.clientX, e.clientY], pt[i]); if (!o.dir || d > 0) { push(i, d, e.pointerType === 'mouse'); pt[i] = [e.clientX, e.clientY]; } }); function up(e) { if (on[i] !== e.pointerId + 1) return; on[i] = 0; if (e.pointerType !== 'mouse') touch = Date.now(); b.classList.remove('dudown'); } b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('click', function () { if (Date.now() - touch > 900) push(i, need, true); }); });
  }
  function trick(R, w) {
    var k = TRICK[S.tr % TRICK.length], pp = $('.dupaper', w), B = $('.dumid .duboss', w), side = innerWidth > 599; R.trk = k;
    return new Promise(function (ok) {
      var v = el('<div class="dutrick dut-' + k + '"><p>' + twice(zy(T[k])) + '</p></div>'), p = $('p', v), end = function () { F.snd('win'); F.burst(innerWidth / 2, innerHeight / 2, { n: 24, spread: 260 }); Mon.mood(B, 'scared'); v.classList.add('dubye'); pp.style.transform = ''; pp.style.filter = ''; setTimeout(function () { v.remove(); Mon.mood(B, 'smirk'); ok(); }, F.calm ? 30 : 420); }, lone = function () { p.innerHTML = twice(zy(T.both)); say(T.both); F.bump(p, 1.12); };
      function knob(i, h) { var b = el('<button type="button" class="duknob ' + (i ? 'b' : 'a') + '" data-next aria-label="' + (i ? '下面' : '上面') + '的人按這裡">' + h + '</button>'); v.appendChild(b); return b; } w.appendChild(v); Mon.mood(B, 'angry'); F.shake(B, 8); say(T[k]);
      if (k === 'snot') { F.snd('splat'); var blob = '<svg viewBox="0 0 300 160" preserveAspectRatio="none"><path d="M20 60Q10 20 60 24Q90 -6 140 18Q200 -4 230 26Q290 22 282 70Q296 120 262 128Q258 160 240 128Q200 150 180 124Q170 158 156 126Q110 146 90 122Q76 152 62 118Q14 118 20 60Z" fill="#a9d94e" stroke="#4d7a1c" stroke-width="5"/><path d="M50 52Q70 34 110 42" fill="none" stroke="#e4ffb0" stroke-width="9" stroke-linecap="round"/></svg>', z = [knob(0, blob + '<i>' + palm('#ff8f6b') + '</i>'), knob(1, blob + '<i>' + palm('#7cc0ff') + '</i>')]; tug(z, side ? 620 : 420, end, { solo: R.solo, lone: lone, step: function (a, b) { [a, b].forEach(function (x, i) { var s = $('svg', z[i]); s.style.opacity = 1 - x * 0.9; s.style.transform = 'scale(' + (1 - x * 0.3) + ')'; }); } }); return; }
      if (k === 'roll') { F.snd('boing'); var set = function (x) { pp.style.transform = 'scaleY(' + (0.16 + 0.84 * x) + ')'; v.style.setProperty('--r', x); }; pp.style.transition = 'transform .3s'; set(0); setTimeout(function () { pp.style.transition = ''; }, 320); var bar = '<svg viewBox="0 0 300 60" preserveAspectRatio="none"><rect x="3" y="6" width="294" height="48" rx="24" fill="#fffdf4" stroke="#2a1b3d" stroke-width="6"/><path d="M24 22H276M24 38H276" stroke="#d8ceb6" stroke-width="4" fill="none"/></svg>'; tug([knob(0, bar + '<i>▲</i>'), knob(1, bar + '<i>▼</i>')], Math.min(150, innerHeight * 0.17), end, { solo: R.solo, dir: [-1, 1], lone: lone, step: function (a, b) { set(Math.min(a, b) * 0.6 + (a + b) * 0.2); } }); return; }
      if (k === 'dark') { F.snd('gulp'); hold([knob(0, BULB), knob(1, BULB)], end, { solo: R.solo, ms: 300, lone: lone }); return; }
      F.snd('swish'); pp.style.transition = 'transform .5s cubic-bezier(.3,1.4,.5,1)'; pp.style.transform = 'rotate(180deg) scale(.86)'; var ar = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#ffd23e" stroke="#2a1b3d" stroke-width="7"/><path d="M28 60A24 24 0 1 1 66 68" fill="none" stroke="#2a1b3d" stroke-width="9" stroke-linecap="round"/><path d="M52 66L70 82L76 58Z" fill="#2a1b3d" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round"/></svg>'; setTimeout(function () { hold([knob(0, ar), knob(1, ar)], end, { solo: R.solo, ms: 620, lone: lone, step: function (x) { pp.style.transition = x ? '' : 'transform .3s'; pp.style.transform = 'rotate(' + 180 * (1 - x) + 'deg) scale(' + (0.86 + 0.14 * x) + ')'; } }); }, F.calm ? 10 : 300);
    });
  }

  /* ---------- 自己寫一次（救字、替隊長寫）：最多 max 次 → 有沒有寫對 ---------- */
  function redo(R, q, box, o) {
    return new Promise(function (ok) {
      var n = 0, done = false, okb = o.okb, tm, pad = Pad.make(box, { want: q.want, k: q.k, ink: q.g === 1 ? INK : undefined, idle: 600, label: '自己寫一次', onDown: function () { clearTimeout(tm); okb.classList.remove('duon'); }, onStroke: function () { F.snd('write'); }, onIdle: function () { if (done || pad.locked) return; var x = see(q, pad), v = full(q, pad); if (x.ok && (v === 'go' || v === 'soon')) return yes(); if (v === 'go') tm = setTimeout(look, 250); else okb.classList.add('duon'); } }); R.pads.push(pad); okb.onclick = function () { if (done || pad.empty() || pad.locked) return; look(); };
      function yes() { done = true; pad.lock(); okb.classList.remove('duon'); q.ink = pad.save(); F.snd('tick'); F.snd('up'); var a = F.at(box); F.burst(a[0], a[1], { n: 18, spread: 150 }); ok(true); }
      async function look() { if (done) return; if (see(q, pad).ok) return yes(); n++; okb.classList.remove('duon'); pad.lock(); F.snd('huh'); F.shake(box, 7); if (n >= o.max) { done = true; q.ink = q.ink || pad.save(); return ok(false); } if (o.again) await o.again(n); if (!box.isConnected) return; pad.clear(); pad.lock(false); }
    });
  }
  function okBtn() { return '<button type="button" class="duok">' + zy(T.ok) + '</button>'; }
  /* 印刷的樣子（描的時候、再看一眼） */
  function ghost(q) { var g = guide(q); return '<svg class="dughost" viewBox="0 0 ' + g.w + ' 100">' + g.st.map(function (s) { return '<path d="' + Pad.path(s) + '"/>'; }).join('') + '</svg>'; }

  /* ---------- 我＋隊長：隊長有一格寫錯，孩子圈出來、替他寫對 ---------- */
  async function hunt(R) {
    var bad = R.a.filter(function (q) { return q.h0; })[0], w, miss = 0; if (!bad) return; R.pads.forEach(function (p) { p.off(); }); R.pads = [];
    w = stage('duhunt', '<div class="dusheet"><div class="duhh"><span class="ducap">' + cap('a', { mood: 'worry' }) + '</span><b class="dubb dutail">' + zy(T.find) + '</b></div><div class="dugrid n' + R.a.length + '">' + R.a.map(function (q) { var H = q.k === 'han' ? 100 : 54; return '<div class="ducell du' + q.k + (q.g === 1 ? ' dug1' : '') + '">' + (q.g === 1 ? '<div class="dutop"><span>' + q.top + '</span></div>' : '') + (q.eq ? '<p class="duw"><b class="dueq">' + q.eq + '</b></p>' : '<p class="duw"><span>' + zy(q.q) + '</span></p>') + '<span class="dubw"><span class="box dubox">' + Pad.svg(place(Pad.unpack(q.ci), 100, H, q.k === 'han'), { box: [100, H], color: INK, width: q.k === 'han' ? 4.4 : 3.4 }) + '</span>' + (q.zy ? zyc(q.zy) : '') + '</span></div>'; }).join('') + '<div class="dured"></div></div></div>'); w.querySelectorAll('.dutop .dusay').forEach(function (b) { b.remove(); });
    say(T.find); var cells = $$('.ducell', w), talk = $('.dubb', w);
    await new Promise(function (ok) {
      var over = false, pad = Pad.make($('.dured', w), { ink: '#e8362a', lw: 6, free: true, label: '拿紅筆圈出來', onStart: function () { F.snd('write'); }, onStroke: function (me, n, st) {
        if (over) return; var r = pad.cv.getBoundingClientRect(), b = HW.bbox([st]), x = r.left + (b[0] + b[2]) / 2, y = r.top + (b[1] + b[3]) / 2, hit = -1; cells.forEach(function (c, i) { var z = c.getBoundingClientRect(); if (x > z.left && x < z.right && y > z.top && y < z.bottom) hit = i; }); F.snd('circle'); if (hit < 0 || cells[hit].classList.contains('duyes')) { setTimeout(function () { if (!over) pad.clear(); }, 300); return; }
        if (R.a[hit] === bad) { over = true; pad.lock(); cells[hit].classList.add('dubad'); F.snd('win'); F.burst(x, y, { n: 22, spread: 170 }); $('.duhh .ducap', w).innerHTML = cap('a', { mood: 'wow' }); talk.innerHTML = zy(T.got); say(T.got); setTimeout(ok, F.calm ? 200 : 1100); return; }
        miss++; F.snd('huh'); F.shake(cells[hit], 7); cells[hit].classList.add('duyes'); talk.innerHTML = zy(T.nope); say(T.nope); setTimeout(function () { if (!over) pad.clear(); }, 420);
      } }); R.pads.push(pad);
    }); if (run !== R || !w.isConnected) return; judge(bad); await mend(R, bad); if (run !== R) return; bad.h0 = ''; bad.fx = 1; if (S.draft && S.draft.c) { S.draft.c[bad.i].h = ''; S.draft.c[bad.i].i = bad.ink; save(); }
  }
  async function mend(R, q) { /* 替隊長寫對 */
    var calc = q.k === 'num' && q.g !== 1, p = Sheet.panel({ cls: 'duaid dumend', html: '<h3><i class="duhx">' + Crew.svg(q.ci, { lv: 1, col: COL.a, dig: q.k === 'num', mood: 'worry', hurt: q.h0, as: q.as, seed: 4 }) + '</i><span class="dubb dutail">' + zy(q.cry) + '</span></h3><p class="dusub">' + zy(T.forme) + '</p>' + ask(q) + '<div class="duself' + (calc ? ' ducalc' : '') + '">' + (calc ? '<span class="duwork"><em>計算</em></span>' : '') + '<span class="dubw"><span class="box ' + q.k + ' dubox"></span>' + (q.zy ? zyc(q.zy) : '') + '</span><span class="dutool">' + '<button type="button" class="durub" aria-label="擦掉">🧽</button>' + okBtn() + '</span></div>' }), b = $('.dubox', p.body); say(raw(q.cry) + '，' + raw(T.forme)); tools(R, p, q);
    var good = await redo(R, q, b, { max: 4, okb: $('.duok', p.body), again: function (n) { return hintUp(p, q, n); } }); if (run !== R || !b.isConnected) return; if (!good) q.ink = guideInk(q); await calm(200); b.innerHTML = '<span class="dualive">' + hero(q, { mood: 'happy', cls: 'cheer' }) + '</span>'; $('.dusub', p.body).innerHTML = zy(T.thx); say(T.thx); F.snd('up'); await calm(1100, 300); p.close(); await calm(200);
  }
  function tools(R, p, q) { var b = $('.durub', p.body), k = $('.duwork', p.body), wk = k && Pad.make(k, { lw: 2.6, work: true, label: '計算區', onStroke: function () { F.snd('write'); } }); if (wk) R.pads.push(wk); b.onclick = function () { F.snd('swish'); Pad.list().forEach(function (x) { if (p.body.contains(x.cv) && !x.locked) { if (x.o.work && !(pad0(p) && pad0(p).empty())) return; x.clear(); } }); }; }
  function pad0(p) { return Pad.list().filter(function (x) { return p.body.contains(x.cv) && !x.o.work; })[0]; }
  function ask(q) { return '<div class="duask">' + (q.g === 1 && q.top ? '<span class="dutop">' + q.top + '</span>' : '') + '<p class="duw">' + (q.eq ? '<b class="dueq">' + q.eq + '</b>' : zy(q.q)) + '</p></div>'; }
  function guideInk(q) { var g = guide(q); return Pad.pack(g.st.map(function (s) { return s.map(function (a) { return [a[0] * 100 / Math.max(100, g.w), a[1] * 100 / Math.max(100, g.w)]; }); })); }
  /* 再看一眼：國字亮一下正確的樣子；數學亮出算法（答案還是蓋著），第二次以後才亮答案 */
  async function hintUp(p, q, n) {
    var b = $('.dubox', p.body), sub = $('.dusub', p.body), g; if (q.k === 'han' || n > 1) { sub.innerHTML = zy(T.look); say(T.look); await calm(350, 60); if (!b.isConnected) return; g = el(ghost(q)); b.appendChild(g); Pad.list().forEach(function (x) { if (x.el === b) x.clear(); }); await F.wait(n > 1 ? 2100 : 1500); g.remove(); sub.innerHTML = zy(T.cover); } else { sub.innerHTML = zy(T.once); say(T.once); if (q.ex && !$('.dustep', p.body)) sub.insertAdjacentHTML('afterend', '<p class="dustep">' + steps(q).join('') + '</p>'); await calm(650, 60); }
  }
  /* 解說切成一步一步，答案換成空格 */
  function steps(q) { var t = String(q.ex || ''), i = t.indexOf('</b>'); if (i > 0) t = t.slice(0, i + 4); t = t.replace(/<b>[^<]*<\/b>/g, '<i class="duhole"></i>').replace(/([。；：，])(?=[^<>]*(?:<|$))/g, '$1|'); var l = t.split('|').filter(function (s) { return s.trim(); }), o = []; l.forEach(function (s) { if (o.length && (o[o.length - 1].length < 9 || o.length > 3)) o[o.length - 1] += s; else o.push(s); }); return o.filter(function (s) { return s.replace(/<i class="duhole"><\/i>|[\s，。：；]/g, '').length > 1; }).map(function (s) { return '<span>' + glue(s) + '</span>'; }); }

  /* ================= 決戰 ================= */
  async function fight(R, dr) {
    var i, all = R.seq, na = R.a.length, nb = R.b.length, dd = dr ? dr.dd || [] : R.dood.map(function (p) { return p.empty() ? '' : Pad.pack(p.strokes()); });
    if (dr) all.forEach(function (q, j) { var r = (dr.r || [])[j] || {}; q.ok = !!r.o; q.hurt = r.h || ''; q.as = r.s || ''; q.ink = r.i || ''; q.cry = r.c || ''; }); else { all.forEach(function (q) { if (q.cp && !q.fx) q.ink = q.ci; judge(q); }); record(R); }
    R.dd = dd; R.off(); R.done = false; function mark() { if (S.draft) { S.draft.f = 1; S.draft.dd = dd; S.draft.t = all.length; S.draft.r = all.map(function (q) { return { o: q.ok || q.sv ? 1 : 0, h: q.hurt, s: q.as, i: q.ink, c: q.cry }; }); } save(); } mark();
    var w = R.root = stage('dufight', '<div class="dusky"></div><div class="duground"></div><h2 class="dutt"></h2><div class="duboss">' + bossHTML(bossOf(R.rd), na, nb, R.a[0].k, R.b[0].k, dd) + '</div><div class="duside a"><span class="ducap">' + cap('a', { mood: 'fierce' }) + '</span></div><div class="duside b"><span class="ducap">' + cap('b', { mood: 'fierce' }) + '</span></div><div class="dusos"></div>'), B = $('.duboss', w), hot = false; w.onpointerdown = function () { hot = true; };
    R.gone = function () { return run !== R || !w.isConnected; }; R.B = B; R.fast = function () { return hot; }; function wt(ms) { return calm(hot ? ms * 0.55 : ms); } R.wt = wt; R.left = { a: na, b: nb };
    R.title = function (t) { var h = $('.dutt', w); h.innerHTML = t; anim(h, [{ transform: 'translateX(-50%) rotate(-3deg) scale(2.2)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-3deg)', opacity: 1 }], { duration: 240, easing: 'ease-out' }); };
    F.snd('drum'); anim(B, [{ transform: 'translateX(-50%) translateY(-240px)' }, { transform: 'translateX(-50%) scale(1.2,.8)', offset: 0.7 }, { transform: 'translateX(-50%)' }], { duration: 420, easing: 'ease-in' }); await wt(520); if (R.gone()) return;
    for (i = 0; i < all.length; i++) { await strike(R, all[i]); if (R.gone()) return; }
    var bad = all.filter(function (q) { return !q.ok; }); if (bad.length) { var ls = bad.length > 1 ? T.left2 : T.left1; Mon.mood(B, 'smirk'); G.sayAt(B, zy(ls), 1400).classList.add('dubub'); await wt(900); }
    for (i = 0; i < bad.length; i++) { if (R.gone()) return; await aid(R, bad[i], i + 1, bad.length); if (R.gone()) return; bad[i].sv = 1; mark(); await strike(R, bad[i], true); if (R.gone()) return; }
    await wt(200); if (!R.gone()) await giant(R); if (!R.gone()) after(R);
  }
  /* 一個字站起來，打自己打得到的地方；寫錯的去旁邊等人救 */
  async function strike(R, q, saved) {
    var w = R.root, side = $('.duside.' + q.s, w), h, big0 = Math.min(190, innerWidth * 0.3), ok = q.ok || saved; if (saved) { var z = $('[data-h="' + q.s + q.i + '"]', w); if (z) z.remove(); }
    h = el('<div class="duhero ' + q.s + '" style="height:' + big0 + 'px">' + hero(q, ok ? { mood: 'fierce' } : { mood: 'worry', hurt: q.hurt === 'blank' ? '' : q.hurt, as: q.as }) + '</div>'); w.appendChild(h); F.snd('wake'); var r = h.getBoundingClientRect();
    await anim(h, [{ transform: 'translateY(90px) scale(.3)' }, { transform: 'translateY(-24px) scale(.92,1.14)', offset: 0.7 }, { transform: 'none' }], { duration: R.fast() ? 170 : 270, easing: 'ease-out' }); if (R.gone()) return;
    h.appendChild(el('<svg class="dumark" viewBox="0 0 100 100"><path d="' + (ok ? 'M16 54L40 80L88 18' : 'M52 8C10 8 2 88 50 92C100 92 100 14 44 12') + '"/></svg>')); F.snd(ok ? 'tick' : 'circle');
    if (!ok) { G.sayAt(h, zy(q.cry), 1300).classList.add('dubub'); say(q.cry); await R.wt(1050); if (R.gone()) return; h.classList.add('dusad'); h.setAttribute('data-h', q.s + q.i); var so = $('.dusos', w); $('.dumark', h).remove(); h.style.height = ''; so.appendChild(h); h.appendChild(el('<b>' + zy(T.sos) + '</b>')); return; }
    await R.wt(200); if (R.gone()) return; var g = $$(q.s === 'a' ? '.duplate:not(.duoff)' : '.dubtn:not(.duoff)', R.B)[0] || R.B, t = F.at(g), x = t[0] - (r.left + r.width / 2), y = t[1] - (r.top + r.height / 2);
    F.snd('swish'); await anim(h, [{ transform: 'none' }, { transform: 'translate(' + -x * 0.08 + 'px,14px) scale(1.12,.84)', offset: 0.3 }, { transform: 'translate(' + x * 0.94 + 'px,' + y * 0.94 + 'px) rotate(' + (x > 0 ? 300 : -300) + 'deg) scale(.62)' }], { duration: R.fast() ? 200 : 300, easing: 'ease-in', fill: 'forwards' }); if (R.gone()) return;
    F.snd('hit'); F.snd(q.s === 'a' ? 'stamp' : 'splat'); F.combo(R.hits = (R.hits || 0) + 1); F.burst(t[0], t[1], { n: 16, spread: 150, colors: q.s === 'a' ? ['#aebbd0', '#fff', COL.a] : ['#ffd23e', '#fff', COL.b] }); Mon.mood(R.B, 'hit'); F.shake(R.root, 7);
    if (g !== R.B) { g.classList.add('duoff'); R.left[q.s]--; anim(g, [{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (x > 0 ? 40 : -40) + 'px,-60px) rotate(260deg)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + (x > 0 ? 70 : -70) + 'px,60px) rotate(560deg)', opacity: 0 }], { duration: 560, fill: 'forwards' }); }
    anim(R.B, [{ transform: 'translateX(-50%)' }, { transform: 'translateX(-50%) translateY(-10px) rotate(' + (x > 0 ? 9 : -9) + 'deg) scale(1.08,.92)' }, { transform: 'translateX(-50%)' }], { duration: 280 });
    h.classList.add('dusit'); h.style.height = ''; $('.dumark', h).remove(); h.getAnimations().forEach(function (v) { v.cancel(); }); h.innerHTML = hero(q, { mood: 'happy', still: true }); side.appendChild(h); anim(h, [{ transform: 'translateY(-60px)' }, { transform: 'none' }], { duration: 220 }); await R.wt(210); if (!R.gone()) Mon.mood(R.B, R.left.a + R.left.b === 0 ? 'scared' : 'smirk');
  }
  /* ---------- 救字 ---------- */
  var DIG = { 0: [[[50, 10], [26, 26], [22, 56], [34, 84], [54, 90], [74, 74], [78, 44], [68, 18], [50, 10]]], 1: [[[50, 10], [50, 90]]], 2: [[[26, 28], [42, 10], [66, 14], [72, 34], [54, 60], [24, 90], [76, 90]]], 3: [[[28, 18], [52, 9], [70, 24], [62, 44], [44, 48], [66, 54], [74, 72], [56, 90], [26, 82]]], 4: [[[56, 10], [22, 62], [82, 62]], [[60, 36], [60, 92]]], 5: [[[34, 12], [30, 46], [56, 40], [74, 58], [66, 84], [42, 91], [24, 82]], [[34, 12], [72, 12]]], 6: [[[64, 10], [36, 36], [26, 66], [40, 90], [66, 86], [72, 64], [54, 50], [30, 62]]], 7: [[[26, 30], [26, 12], [74, 12], [46, 90]]], 8: [[[68, 22], [46, 10], [30, 26], [44, 44], [68, 62], [66, 84], [44, 90], [28, 74], [44, 52], [68, 34], [68, 22]]], 9: [[[70, 24], [48, 10], [28, 30], [40, 50], [64, 44], [70, 24], [68, 56], [60, 90]]], '.': [[[14, 86], [20, 92]]] };
  function guide(q) { /* 正確的筆畫：座標都是 高 100 */
    if (q.k === 'han') return { w: 100, st: HW.std[q.want] || HW.strokesOf(q.want) || [] }; var x = 0, st = []; q.want.split('').forEach(function (c) { var wd = c === '.' ? 26 : c === '1' ? 46 : 70, dx = x + (c === '.' ? 0 : wd / 2 - 50); (DIG[c] || []).forEach(function (s) { st.push(s.map(function (p) { return [p[0] + dx, p[1]]; })); }); x += wd; }); return { w: x + 10, st: st.map(function (s) { return s.map(function (p) { return [p[0] + 5, p[1]]; }); }) };
  }
  /* 這一筆像不像標準的那一筆：起點、終點差 25 以內，方向對，整條線離得不遠 */
  function alike(s, t) {
    var e = s[s.length - 1], te = t[t.length - 1], L = HW.len(t), l = HW.len(s), a, b, sum = 0, i, ux = te[0] - t[0][0], uy = te[1] - t[0][1], vx = e[0] - s[0][0], vy = e[1] - s[0][1], U = Math.sqrt(ux * ux + uy * uy), V = Math.sqrt(vx * vx + vy * vy); if (dist(s[0], t[0]) > 25 || dist(e, te) > 25 || l < L * 0.4 - 2 || l > L * 1.55 + 14) return false;
    if (U > 9 && V > 3 && (ux * vx + uy * vy) / (U * V) < 0.45) return false; if (l < 2 && L > 16) return false; if (l < 2) return true; a = HW.resampleN(s, 12); b = HW.resampleN(t, 12); for (i = 0; i < 12; i++) sum += dist(a[i], b[i]); return sum / 12 < 20;
  }
  function badge(R, q, no, all, t) { return '<h3><i>' + hero(q, { mood: 'worry', hurt: q.hurt === 'blank' ? '' : q.hurt, as: q.as, still: true }) + '</i><span>' + zy(t) + '</span>' + (all > 1 ? '<small>' + no + '／' + all + '</small>' : '') + '</h3>'; }
  async function aid(R, q, no, all) {
    var kind = q.k === 'han' ? 'trace' : q.cnt ? 'count' : 'step', t0 = { trace: T.help, count: T.apple, step: T.step }[kind], other = q.s === 'a' ? 'b' : 'a';
    var p = Sheet.panel({ cls: 'duaid dua-' + kind, html: badge(R, q, no, all, t0) + '<div class="dubody"></div>' }), at = $('.dubody', p.body), good; function gone() { return R.gone() || !at.isConnected; } say(t0);
    function pair(mid) { return '<div class="dupair"><span class="ducap a">' + cap('a', { still: true }) + '</span>' + mid + '<span class="ducap b">' + cap('b', { still: true }) + '</span></div>'; }
    function turn(s) { $$('.dupair .ducap', at).forEach(function (c) { c.classList.toggle('duon', c.classList.contains(s)); }); } function hop(s) { var c = $('.ducap.' + s, at); if (c) anim(c, [{ transform: 'none' }, { transform: 'translateY(-18px)' }, { transform: 'none' }], { duration: 240 }); } function head(t, quiet) { $('h3 > span', p.body).innerHTML = zy(t); if (!quiet) say(t); }
    if (kind === 'trace') await trace(); else if (kind === 'count') await count(); else await step(); if (gone()) return;
    /* 蓋起來，寫錯的人自己再寫一次（最多兩次；還不行就過，明天再寫） */
    head(T.cover); var calc = kind === 'step', num = q.k === 'num'; $('.duself', at) || (at.innerHTML = '<div class="dusolo">' + '<span class="ducap ' + q.s + ' duon">' + cap(q.s, { still: true, mood: 'fierce' }) + '</span><div class="duself' + (calc ? ' ducalc' : '') + '">' + (calc ? '<span class="duwork"><em>計算</em></span>' : '') + '<span class="dubw"><span class="box ' + q.k + ' dubox"></span>' + (q.zy ? zyc(q.zy) : '') + '</span><span class="dutool"><button type="button" class="durub" aria-label="擦掉">🧽</button>' + okBtn() + '</span></div></div>');
    if (calc) at.insertAdjacentHTML('afterbegin', ask(q)); else if (num) at.insertAdjacentHTML('afterbegin', '<div class="duask">' + (q.eq ? '<b class="dueq">' + q.eq + '</b>' : '') + '<span class="dutop">' + q.top + '</span></div>'); else at.insertAdjacentHTML('afterbegin', '<div class="duask"><p class="duw">' + zy(q.q) + '</p></div>');
    var bx = $('.dubox', at); if (!num) { var lid = el('<span class="dulid"></span>'); bx.appendChild(lid); anim(lid, [{ transform: 'translateY(-102%)' }, { transform: 'none' }], { duration: 220 }); F.snd('page'); await calm(420, 60); if (gone()) return; anim(lid, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).then(function () { lid.remove(); }); } tools(R, p, q);
    good = await redo(R, q, bx, { max: 2, okb: $('.duok', at), again: async function () { head(T.look); if (num) { await calm(700, 60); head(q.cnt ? T.apple : T.once, true); return; } var g = el(ghost(q)); await calm(300, 40); if (gone()) return; Pad.list().forEach(function (x) { if (x.el === bx) x.clear(); }); bx.appendChild(g); await F.wait(1500); g.remove(); if (!gone()) head(T.cover, true); } }); if (gone()) return;
    if (!good) { q.weak = 1; if (mine(q)) { var o = G.bag.rev.filter(function (x) { return x.id === q.it.id; })[0]; if (o) o.n = (o.n || 0) + 1; } else if (q.g === 1 && q.k === 'han' && S.b.ch[q.want]) S.b.ch[q.want].bad = 1; q.ink = guideInk(q); save(); }
    head(good ? T.clap : T.tom, true); if (!good) say(T.tom); at.innerHTML = '<div class="dualive">' + hero(q, { mood: 'happy', cls: 'cheer' }) + '</div>'; F.snd('up'); anim($('.dualive', at), [{ transform: 'scale(1,.6)' }, { transform: 'translateY(-20px) scale(.94,1.1)' }, { transform: 'none' }], { duration: 320 }); if (!good) { await calm(800, 200); if (gone()) return; }
    var pw = await both(R, p.body, T.clap); if (gone()) return; await clap(pw); p.close(); await calm(160);

    function trace() { return new Promise(function (ok) {
      var g = guide(q), who = q.s, i = 0, miss = 0, got = [], done = false, H0 = Math.min(300, innerWidth * 0.62, innerHeight * 0.42); at.innerHTML = pair('<div class="dutw" style="width:' + H0 + 'px;height:' + H0 + 'px"><svg viewBox="0 0 100 100"></svg></div>'); var tw = $('.dutw', at), sv = $('svg', tw);
      function path(s, c, wd, x) { return '<path d="' + Pad.path(s) + '" fill="none" stroke="' + c + '" stroke-width="' + wd + '" stroke-linecap="round" stroke-linejoin="round" ' + (x || '') + '/>'; }
      function draw() { var s = g.st[i]; sv.innerHTML = g.st.map(function (z, k) { return k >= i ? path(z, '#e4dfd2', 9) : ''; }).join('') + got.map(function (z) { return path(z.s, COL[z.who], 6.5); }).join('') + (s ? path(s, COL[who], 9, 'opacity=".34" class="dunextp"') + '<circle class="dudotg" cx="' + s[0][0] + '" cy="' + s[0][1] + '" r="6.5" fill="' + COL[who] + '" stroke="#fff" stroke-width="2"/>' : ''); turn(who); tw.style.setProperty('--c', COL[who]); pad.ink = COL[who]; if (s && R.solo && who === 'a') { pad.lock(); setTimeout(function () { if (!gone() && !done) put(s, true); }, F.calm ? 60 : 420); } else pad.lock(false); }
      function show() { var z = $('.dunextp', sv), L = z.getTotalLength(); z.setAttribute('opacity', '.9'); return anim(z, [{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 520 }).then(function () { if (z.isConnected) z.setAttribute('opacity', '.34'); }); }
      function put(s, auto) { F.snd('write'); F.combo(i); got.push({ s: s, who: who }); miss = 0; i++; hop(who); who = who === 'a' ? 'b' : 'a'; if (auto) anim(tw, [{ transform: 'none' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 160 }); draw(); if (i >= g.st.length) { done = true; pad.lock(); setTimeout(ok, F.calm ? 120 : 620); F.snd('aha'); } }
      var pad = Pad.make(tw, { ink: COL[who], lw: H0 * 0.065, label: '一人一筆，輪流描', onStroke: function (me, n, st) { var k = 100 / H0, s = st.map(function (z) { return [z[0] * k, z[1] * k]; }), t = g.st[i]; pad.S = []; pad.draw(); if (done || !t) return; if (alike(s, t)) return put(s); miss++; F.snd('gulp'); F.shake(tw, 6); F.bump($('.dudotg', sv), 2); if (miss >= 5) { show().then(function () { if (!done && g.st[i] === t) put(t); }); } else if (miss >= 2) show(); } }); R.pads.push(pad); draw(); if (!g.st.length) ok();
    }); }
    /* 一年級算錯：兩個人輪流點亮，數一次 */
    function count() { return new Promise(function (ok) {
      var c = q.cnt, tot = c.o === '－' ? c.a - c.b : c.a + (c.o ? c.b : 0), h = '', i, n = 0, who = other, ZH = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']; for (i = 0; i < c.a; i++) h += '<button type="button" class="dufr' + (c.o === '－' && i >= tot ? ' ducut" disabled' : '"') + ' aria-label="點一個"><i>' + c.e + '</i><b></b></button>'; if (c.o === '＋') { h += '<u>＋</u>'; for (i = 0; i < c.b; i++) h += '<button type="button" class="dufr" aria-label="點一個"><i>' + c.e + '</i><b></b></button>'; }
      at.innerHTML = pair('<div class="dufruit">' + h + '</div>'); turn(who); function lit(b) { if (b.disabled || gone()) return; b.disabled = true; n++; b.classList.add('duon'); $('b', b).textContent = n; F.combo(n); F.bump(b, 1.3); G.speak(ZH[n]); hop(who); who = who === 'a' ? 'b' : 'a'; turn(who); if (n >= tot) setTimeout(ok, F.calm ? 200 : 1000); else robot(); }
      function robot() { if (R.solo && who === 'a') setTimeout(function () { var b = $$('.dufr:not([disabled])', at)[0]; if (b && who === 'a') lit(b); }, F.calm ? 60 : 480); } $$('.dufr', at).forEach(function (b) { b.onclick = function () { if (R.solo && who === 'a') return; lit(b); }; }); robot();
    }); }
    /* 四年級算錯：另一個人按一下、亮一步（答案還是蓋著） */
    function step() { return new Promise(function (ok) { var l = steps(q), n = 0; at.innerHTML = ask(q) + '<div class="dusteps">' + l.map(function (s, i) { return '<p><b>' + (i + 1) + '</b>' + s + '</p>'; }).join('') + '</div><button type="button" class="btn big dunx"><i class="ducap">' + cap(other, { still: true }) + '</i><span>' + zy(T.step) + '</span></button>'; var ps = $$('.dusteps p', at), b = $('.dunx', at); if (!l.length) return ok(); b.onclick = function () { if (n < ps.length) { ps[n].classList.add('duon'); F.combo(n); n++; } if (n >= ps.length) { b.disabled = true; setTimeout(ok, F.calm ? 300 : 1500); } }; }).then(function () { if (gone()) return; var s = $('.dusteps', at); q.st = s ? s.outerHTML : ''; }); }
    async function clap(pw) { var l = $$('.dupalm', pw), a = F.at(l[0]), b = F.at(l[1]), m = [(a[0] + b[0]) / 2, a[1]]; $('p', pw).style.opacity = 0; anim(l[0], [{ transform: 'none' }, { transform: 'translateX(-26px) rotate(-14deg)', offset: 0.4 }, { transform: 'translateX(' + (m[0] - a[0] - 26) + 'px) rotate(12deg) scale(1.2)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }); await anim(l[1], [{ transform: 'none' }, { transform: 'translateX(26px) rotate(14deg)', offset: 0.4 }, { transform: 'translateX(' + (m[0] - b[0] + 26) + 'px) rotate(-12deg) scale(1.2)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }); F.snd('slap'); F.snd('big'); F.burst(m[0], m[1], { n: 26, spread: 200, colors: [COL.a, COL.b, '#ffd23e', '#fff'] }); F.shake(p.el, 10); await calm(380); }
  }

  /* ---------- 合體：兩個人的字疊成巨人。每玩一次多一樣東西（照順序，8 種；集滿以後換身體的顏色） ---------- */
  var K2 = ' stroke="#2a1b3d" stroke-width=".13" stroke-linejoin="round" stroke-linecap="round"', HUE = ['#8c7bff', '#ff9a76', '#4fbfa8', '#ffb84a', '#6aaeff', '#e07fd0'];
  function boot(x) { return '<path d="M' + (x - 0.42) + ' .5H' + (x + 0.42) + 'V1Q' + (x + 0.85) + ' 1.02 ' + (x + 0.85) + ' 1.32H' + (x - 0.42) + 'Z" fill="#4fa3e0"' + K2 + '/><path class="duflame" d="M' + (x - 0.3) + ' 1.4L' + (x - 0.02) + ' 2.05L' + (x + 0.5) + ' 1.4Z" fill="#ffb52e"' + K2 + '/>'; }
  function star(x, y, r) { var d = '', i, a, k; for (i = 0; i < 10; i++) { a = Math.PI * (i / 5 - 0.5); k = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * k).toFixed(2) + ' ' + (y + Math.sin(a) * k).toFixed(2); } return '<path d="' + d + 'Z" fill="#ffd23e"' + K2 + '/>'; }
  var WING = '<path d="M-.7 -2.7Q-2 -5 -3.75 -4.75Q-3.3 -4.1 -3.65 -3.55Q-3.05 -3.2 -3.2 -2.6Q-2.4 -2.5 -2.2 -1.95Q-1.2 -1.6 -.7 -1.8Z" fill="#fff"' + K2 + '/><path d="M-1.4 -3Q-2.2 -3.9 -3 -4.1M-1.4 -2.5Q-2 -3 -2.8 -3.3" fill="none"' + K2 + '/>';
  var ITEM = [{ z: '拳(ㄑㄩㄢˊ)頭(˙ㄊㄡ)', vb: '1.5 -5.1 2.7 2.7', f: '<path d="M2.3 -2.45L2.2 -3.1H3.55L3.45 -2.45Z" fill="#fff"' + K2 + '/><path d="M2.15 -3.05Q1.95 -4.95 3.05 -4.95Q4.15 -4.9 3.95 -3.75Q3.85 -3.3 3.6 -3.05Z" fill="#f0532d"' + K2 + '/><path d="M2.1 -3.75Q1.45 -4.1 1.62 -3.6Q1.85 -3.05 2.85 -3.3" fill="#f0532d"' + K2 + '/><path d="M2.75 -4.55Q3.1 -4.75 3.5 -4.5" fill="none" stroke="#fff" stroke-width=".14" stroke-linecap="round" opacity=".8"/>' }, { z: '披(ㄆㄧ)風(ㄈㄥ)', vb: '-2.7 -3.3 5.4 4.7', b: '<path d="M-1 -2.95H1L2.4 .9Q1.2 .5 0 1Q-1.2 .5 -2.4 .9Z" fill="#e8483c"' + K2 + '/>' }, { z: '火(ㄏㄨㄛˇ)箭(ㄐㄧㄢˋ)鞋(ㄒㄧㄝˊ)', vb: '-1.6 .3 3.6 2', f: boot(-1) + boot(0.85) }, { z: '王(ㄨㄤˊ)冠(ㄍㄨㄢ)', vb: '-1.2 -5.95 2.4 1.5', f: '<path d="M-.8 -4.7L-1 -5.5L-.45 -5.1L0 -5.75L.45 -5.1L1 -5.5L.8 -4.7Z" fill="#ffd23e"' + K2 + '/><circle cx="0" cy="-5" r=".15" fill="#f0532d"/>' }, { z: '翅(ㄔˋ)膀(ㄅㄤˇ)', vb: '-4 -5 8 3.6', b: WING + '<g transform="scale(-1 1)">' + WING + '</g>' }, { z: '盾(ㄉㄨㄣˋ)牌(ㄆㄞˊ)', vb: '-4 -2.6 1.8 2.3', f: '<path d="M-3.85 -2.1Q-3.2 -2.1 -3.1 -2.45Q-3 -2.1 -2.35 -2.1Q-2.25 -.9 -3.1 -.45Q-3.95 -.9 -3.85 -2.1Z" fill="#7cc0ff"' + K2 + '/>' + star(-3.1, -1.42, 0.46) }, { z: '腰(ㄧㄠ)帶(ㄉㄞˋ)', vb: '-1.5 -1.4 3 1.3', f: '<path d="M-1.25 -1.05Q0 -.7 1.25 -1.05L1.2 -.6Q0 -.25 -1.2 -.6Z" fill="#7a4b2a"' + K2 + '/><circle cx="0" cy="-.62" r=".36" fill="#ffd23e"' + K2 + '/>' }, { z: '星(ㄒㄧㄥ)星(ㄒㄧㄥ)光(ㄍㄨㄤ)環(ㄏㄨㄢˊ)', vb: '-4.2 -6 8.4 7.8', b: '<g class="during">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var a = i / 5 * Math.PI; return star(Math.cos(a) * 3.65, -2.1 + Math.sin(a) * 3.3, 0.42); }).join('') + '</g>' }];
  function gear(k, side, hid) { return ITEM.slice(0, k).map(function (x, i) { return x[side] ? '<g class="dugi' + (i === hid ? ' duhid' : '') + '" data-i="' + i + '">' + x[side] + '</g>' : ''; }).join(''); }
  function icon(i) { var x = ITEM[i]; return '<svg viewBox="' + x.vb + '">' + (x.b || '') + (x.f || '') + '</svg>'; }
  function layer(cls, h) { return '<svg class="' + cls + '" viewBox="-4 -6 8 8">' + h + '</svg>'; }
  /* g＝{ w 跟誰, a, b 筆跡 }，n 玩過幾次 → { box, l:[身上的字] }，尺寸都用 --u */
  function parts(g, n) {
    var l = [{ h: cap('b', { mood: 'happy', still: true }, g.w), at: [0, -3.55, 2] }, { h: cap('a', { mood: 'happy', still: true }, g.w), at: [0, -1.95, 1.4] }], A = [[-1.7, -2.45], [1.7, -2.6], [-0.95, 0], [0.95, 0]], B = [[-2.45, -1.6], [2.45, -3.05], [-1.35, -3.35], [1.4, -3.55]];
    function put(q, z, s, i) { if (!q) return; var h = Crew.svg(q.i || '', { lv: s === 'a' ? 2 : 1, col: COL[s], dig: !!q.g, mood: s === 'a' ? 'fierce' : 'happy', still: true, seed: i * 5 + 2 }), m = /aspect-ratio:([\d.]+)\/([\d.]+)/.exec(h), k = m ? Math.min(1, 1.5 * m[2] / m[1]) : 1; /* 位數多的數字很寬，縮小一點 */ l.push({ h: h, at: [z[0], z[1], (s === 'a' ? 1.2 : 1) * k] }); }
    A.forEach(function (z, i) { put(g.a[i % Math.max(1, g.a.length)], z, 'a', i); }); B.forEach(function (z, i) { put(g.b[i % Math.max(1, g.b.length)], z, 'b', i); }); return l;
  }
  function hull(n) { var c = HUE[Math.floor(Math.max(0, n - 1) / ITEM.length) % HUE.length]; return '<g class="duhull" fill="none" stroke-linecap="round" stroke-linejoin="round">' + [['#2a1b3d', 0.2], [c, 0]].map(function (z) { return '<path stroke="' + z[0] + '" stroke-width="' + (1.2 + z[1]) + '" d="M-.55 -1.3L-1 .5M.55 -1.3L1 .5M0 -2.3L-1.7 -2.45L-2.5 -1.75M0 -2.3L1.7 -2.55L2.55 -3.15"/><path stroke="' + z[0] + '" stroke-width="' + (2 + z[1]) + '" d="M0 -2.2L0 -1.4"/><path stroke="' + z[0] + '" stroke-width="' + (1.9 + z[1]) + '" d="M0 -3.55l0 .01"/>'; }).join('') + '</g>'; }
  function span(o, i) { return '<span style="left:calc(var(--u)*' + o.at[0] + ');top:calc(var(--u)*' + o.at[1] + ');height:calc(var(--u)*' + (o.at[2] * 1.3).toFixed(2) + ');z-index:' + (i ? 2 : 3) + '">' + o.h + '</span>'; }
  function giantHTML(g, n, cls, hid) { var k = Math.min(ITEM.length, n); return '<div class="dugiant ' + (cls || '') + '">' + layer('dugb', gear(k, 'b', hid) + hull(n)) + parts(g, n).map(span).join('') + layer('dugf', gear(k, 'f', hid)) + '</div>'; }
  function giantPic() { return S.g ? '<span class="dugpic">' + giantHTML(S.g, S.n, 'dulit') + '</span>' : ''; }
  async function giant(R) {
    var w = R.root, B = R.B, first = R.rd === 1, bt = 'translateX(-50%) '; if (first) S.n++; S.k++; S.last = G.today; S.draft = null; S.g = { w: R.w, a: R.a.slice(0, 4).map(function (q) { return { i: q.ink, g: q.k === 'num' ? 1 : 0 }; }), b: R.b.slice(0, 4).map(function (q) { return { i: q.ink, g: q.k === 'num' ? 1 : 0 }; }) }; save();
    var nu = first && S.n <= ITEM.length ? S.n - 1 : -1, u = Math.min(innerWidth * 0.086, innerHeight * 0.07), G1 = el(giantHTML(S.g, S.n, '', nu)), sp; G1.style.setProperty('--u', u.toFixed(1) + 'px'); w.classList.add('dujoin'); w.appendChild(G1); F.snd('magic'); sp = $$('.dugiant > span', w);
    sp.forEach(function (s, i) { setTimeout(function () { if (!R.gone()) F.combo(i); }, 60 * i); anim(s, [{ transform: 'translate(-50%,-50%) translate(' + (i % 2 ? 1 : -1) * innerWidth * 0.5 + 'px,' + innerHeight * 0.4 + 'px) rotate(' + (i % 2 ? 300 : -300) + 'deg)' }, { transform: 'translate(-50%,-50%) scale(1.25)', offset: 0.85 }, { transform: 'translate(-50%,-50%)' }], { duration: 420, delay: i * 60, fill: 'backwards', easing: 'ease-out' }); });
    await calm(460 + sp.length * 60); if (R.gone()) return; G1.classList.add('dulit'); R.title(zy(T.we)); say(T.we); F.snd('big'); Mon.mood(B, 'scared'); anim(G1, [{ transform: 'none' }, { transform: 'scale(1.14,1.2)' }, { transform: 'none' }], { duration: 380 }); await calm(620); if (R.gone()) return;
    if (nu >= 0) { var c = el('<div class="dunew"><span>' + zy(T.add) + '</span>' + icon(nu) + '<b>' + zy(ITEM[nu].z) + '！</b></div>'); $('.dutt', w).innerHTML = ''; w.appendChild(c); say(raw(T.add) + raw(ITEM[nu].z)); F.snd('crown'); await anim(c, [{ transform: 'translateX(-50%) scale(.3)', opacity: 0 }, { transform: 'translateX(-50%) scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'translateX(-50%)' }], { duration: 300, easing: 'ease-out' }); await calm(760, 300); if (R.gone()) return; $$('.duhid', G1).forEach(function (g) { g.classList.remove('duhid'); }); F.snd('up'); var z = F.at(G1); F.burst(z[0], z[1] - u * 2, { n: 18, spread: 200, colors: ['#ffd23e', '#fff'] }); F.bump(G1, 1.08); await calm(480); c.remove(); if (R.gone()) return; }
    var pw = await both(R, w, T.punch, { cls: 'dulow', each: function (s) { F.snd('up'); anim(G1, [{ transform: 'none' }, { transform: 'rotate(' + (s === 'a' ? -10 : 8) + 'deg) scale(1.08)' }, { transform: 'none' }], { duration: 260 }); } }); if (R.gone()) return; pw.remove(); $('.dutt', w).innerHTML = '';
    var a = F.at(G1), t = F.at(B), x = t[0] - a[0]; F.snd('swish'); await anim(G1, [{ transform: 'none' }, { transform: 'translate(' + -x * 0.22 + 'px,0) rotate(-16deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'translate(' + x * 0.6 + 'px,' + -innerHeight * 0.05 + 'px) rotate(14deg) scale(1.16)' }], { duration: 520, fill: 'forwards' }); if (R.gone()) return;
    F.snd('hit'); F.snd('big'); F.burst(t[0], t[1], { n: 30, spread: 260, colors: ['#ffd23e', '#fff', COL.a, COL.b] }); F.shake(w, 15); Mon.mood(B, 'hit'); await calm(130); anim(B, [{ transform: bt }, { transform: bt + 'translate(' + innerWidth * 0.2 + 'px,' + -innerHeight * 0.8 + 'px) rotate(900deg) scale(.08)' }], { duration: 760, fill: 'forwards', easing: 'cubic-bezier(.2,.6,.6,1)' }); anim(G1, [{ transform: 'translate(' + x * 0.6 + 'px,0)' }, { transform: 'none' }], { duration: 420, delay: 160, fill: 'forwards' }); R.title(zy(T.win)); say(T.win); F.snd('win'); await calm(1050, 400);
  }
  /* 打飛以後：再打一隻（換科目，最多三隻），或拍照 */
  function after(R) {
    var w = R.root, nx = R.m === 'cn' ? 'ma' : 'cn', b = el('<div class="duend">' + (R.rd < 3 ? '<button type="button" class="btn dumore"><i>' + Mon.svg(bossOf(R.rd + 1), 'smirk', { crown: true, still: true }) + '</i><span><b>' + zy(T.more) + '！</b><small>' + (R.w === 'kid' ? zy(T.swap) : zy(T.me) + '<em class="' + (nx === 'cn' ? 'duh' : 'dun') + '">' + (nx === 'cn' ? '字' : '123') + '</em>') + '</small></span></button>' : '') + '<button type="button" class="btn big dupho" data-next><span><b>📷 ' + zy(T.shot) + '</b></span></button></div>'); $('.duside.a', w).style.display = $('.duside.b', w).style.display = 'none'; w.appendChild(b); anim(b, [{ transform: 'translateY(90px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    R.mid = Date.now(); if ($('.dumore', b)) $('.dumore', b).onclick = function () { F.snd('page'); begin({ w: R.w, m: nx, rd: R.rd + 1, used: R.used }); }; $('.dupho', b).onclick = function () { F.snd('page'); shoot(R); };
  }

  /* ---------- 合照：按快門的那一下就已經貼進相簿 ---------- */
  function shoot(R) {
    var bs = bossOf(R.rd), al = G.store.crewbook.album, id = 'd' + G.today + '-' + S.k, r = { du: 1, id: id, d: G.today, n: S.k, s: R.sb.a, th: al.length % 6, t: {}, a: [], b: [], c: '', w: R.w, g: S.n, b0: bossNo(R.rd), bn: bs.n || '', k: S.g.a, m: 0 }, ph = { b: S.g.b, dd: R.dd };
    S.b.ph[id] = ph; var w = R.root = stage('dushoot', '<div class="dupol"><div class="dufind">' + pic(r, true) + '<i class="duc1"></i><i class="duc2"></i></div><p>' + zy(dayText(r.d)) + '</p></div><button type="button" class="btn big dushut" data-next>📷 ' + zy(T.shot) + '</button>'), pol = $('.dupol', w), b = $('.dushut', w); say(T.shot); R.over = Date.now();
    b.onclick = async function () {
      if (b.disabled) return; b.disabled = true; al.push(r); trim(al); save(); F.snd('stamp'); var f = el('<div class="duflash"></div>'); w.appendChild(f); await anim(f, [{ opacity: 1 }, { opacity: 0 }], { duration: 360 }); f.remove(); if (!w.isConnected) return; $('.dufind', w).innerHTML = pic(r); pol.classList.add('dugot'); b.remove(); await calm(620, 200); if (!w.isConnected) return;
      var bk = el('<div class="dubook"><svg viewBox="0 0 120 90"><rect x="6" y="8" width="108" height="76" rx="8" fill="#c8553d" stroke="#2a1b3d" stroke-width="6"/><rect x="24" y="16" width="82" height="60" rx="3" fill="#fffdf4" stroke="#2a1b3d" stroke-width="4"/><path d="M15 12V80" stroke="#ffc93c" stroke-width="6" stroke-dasharray="7 9"/></svg></div>'); w.appendChild(bk); F.snd('page'); await anim(bk, [{ transform: 'translateY(160px)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); if (!w.isConnected) return; var a = F.at(pol), z = F.at(bk), k = 'translate(' + (z[0] - a[0]) + 'px,' + (z[1] - a[1]) + 'px) rotate(-8deg) scale(.12)';
      await anim(pol, [{ transform: 'rotate(-2deg)' }, { transform: 'rotate(3deg) scale(1.04)', offset: 0.3 }, { transform: k }], { duration: 460, easing: 'ease-in' }); if (!w.isConnected) return; pol.remove(); F.snd('stamp'); F.bump(bk, 1.2); F.burst(z[0], z[1], { n: 16, spread: 140 }); say(T.glued);
      w.appendChild(el('<div class="dudone1"><h2>' + zy(T.glued) + '</h2>' + nextItem() + '<div><button type="button" class="btn big dusee">' + zy(T.book) + '</button><button type="button" class="btn duhome" data-next>' + zy(T.back) + '</button></div></div>')); bare = false; run = null; $('.dusee', w).onclick = function () { if (G.album) G.album(al.length - 1); else G.home(); }; $('.duhome', w).onclick = function () { F.snd('page'); G.home(); };
    };
  }
  function trim(al) { /* 兩個人的合照最多留 12 張 */ var l = al.filter(function (r) { return r.du; }), keep = {}, i; l.slice(0, -12).forEach(function (r) { i = al.indexOf(r); if (i >= 0) al.splice(i, 1); }); al.forEach(function (r) { if (r.du) keep[r.id] = 1; }); Object.keys(S.b.ph).forEach(function (k) { if (!keep[k]) delete S.b.ph[k]; }); }
  /* 下次巨人會多什麼（剪影） */
  function nextItem() { var k = Math.min(ITEM.length, S.n); return S.g ? '<div class="dunx1">' + giantPic() + (k < ITEM.length ? '<p>' + zy(T.next) + '<i class="dushade">' + icon(k) + '</i>？</p>' : '') + '</div>' : ''; }
  function dayText(d) { var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() - (G.today - d)); return (t.getMonth() + 1) + ' 月(ㄩㄝˋ) ' + t.getDate() + ' 日(ㄖˋ)'; }
  function pic(r, live) {
    var o = S.b.ph[r.id] || { b: [], dd: [] }, still = !live, bs = r.b0 >= 0 ? G.bossAt(r.b0) : G.boss(r.d), wh = WHO[r.w] ? r.w : 'kid', AT = [[13, 28], [11, 51], [21, 6], [29, 60]]; function row(l, s) { return (l || []).slice(0, 4).map(function (q, i) { return '<span class="duin" style="left:' + (s === 'b' ? AT[i][0] : 100 - AT[i][0]) + '%;bottom:' + AT[i][1] + '%;height:' + (q.g ? 16 : 20) + '%;z-index:' + (4 - (i & 1) * 2) + '">' + Crew.svg(q.i || '', { lv: s === 'a' ? 2 : 1, col: COL[s], dig: !!q.g, still: still, mood: ['happy', 'wow', 'happy', 'idle'][i], cls: i === 1 ? 'cheer' : '', seed: i * 3 }) + '</span>'; }).join(''); }
    return '<div class="duph"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="#ffd98a"/><path d="M50 60L0 20V0H20ZM50 60L36 0H60ZM50 60L80 0H100V14ZM50 60L100 34V56ZM50 60L0 40V62Z" fill="#ffe9b4"/><path d="M-2 58Q50 48 102 58V102H-2Z" fill="#8ccf6d"/></svg>' + row(r.k, 'a') + row(o.b, 'b')
      + '<span class="duin duca" style="left:66%;bottom:29%;height:33%;z-index:3">' + cap('a', { mood: 'happy', cls: 'cheer', still: still }, wh) + '</span><span class="duin duca" style="left:34%;bottom:29%;height:33%;z-index:3">' + cap('b', { mood: 'happy', cls: 'cheer', still: still }, wh) + '</span><span class="duin duko" style="left:50%;bottom:1%;height:36%;z-index:4"><span class="duboss">' + Mon.svg(bs, 'hit', { crown: true, still: true, band: 2, belly: '' }) + '<span class="dudd">' + scrawl(o.dd || []) + '</span></span></span></div>';
  }
  function page(r) {
    var z = BOSSZ[r.b0], k = Math.min(ITEM.length, S.n); return '<h2 class="dudate"><span>' + zy(dayText(r.d), 1) + '</span></h2><div class="stick dustick"><i class="tape"></i>' + pic(r) + '</div><p class="say3 dusay3">' + zy(T.beat, 1) + '「' + (z ? zy(z + '大(ㄉㄚˋ)王(ㄨㄤˊ)', 1) : r.bn || '') + '」</p>'
      + (S.g ? '<div class="dunow">' + giantPic() + '<div><b>' + zy(T.now, 1) + '</b><p>' + ITEM.map(function (x, i) { return '<i class="' + (i < k ? 'duon' : 'dushade') + '">' + icon(i) + '</i>'; }).join('') + '</p></div></div>' : '');
  }
  window.Duet = { open: open, news: news, pic: pic, page: page, state: function () { return run ? { w: run.w, m: run.m, rd: run.rd, t: run.t, n: run.seq.length, busy: !!run.busy, ready: !!run.ready, act: run.act || '', trk: run.trk || '', log: run.log || [], left: run.left } : null; }, test: { run: function () { return run; }, full: full, alike: alike, small: small, big: big, grown: grown, steps: steps, guide: guide, capInk: capInk, giant: giantHTML, ITEM: ITEM } };
})();
