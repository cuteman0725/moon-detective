/* =====================================================================
   三格小漫畫：拍完合照以後，一天一集，三格，30 秒左右。主角是孩子自己寫的「人」和今天寫的字。
     第一格  看圖，念一句
     第二格  他動手：畫一樣東西、把燈（月亮）塗亮、圈一圈、拉一拉。畫什麼都算對，不判斷像不像
     第三格  他畫的東西真的出現在裡面，故事因為它往下走，最後一個「咦？」
   整條故事：小字怪把字都吃光了 → 原來他收到媽媽的信，可是看不懂字，以為吃了就會懂 → 大家教他寫字 → 每一隻小字怪都想學。
   每一格一句話、十個字以內，都有注音、會念。看到第幾集是用「看過幾集」算的，沒來的日子不會少集。
   點一下畫面就不用等；➜ 不畫也可以往下走（隊長幫他畫一個）。寫完今天的考卷以後，桌上的小書可以重看以前的。
   要加新的一集：在 EP 後面加一筆，再到 state.js 的 SOON 補一張小圖（預告的圖不能有國字，考的字不能先看到）。
   語詞和句子都是自己寫的，沒有對過課本（還沒核對）。
   存在 g1:paper 的 comic = { n 看過幾集, d 最後一次是哪一天, e: [ { k 這一集的主角（今天寫的字）, i 他畫的筆跡, p 圈在哪裡 0～2 } ] }
   app.js 只呼叫 G1Comic.play(w, 工具, 第幾集, 今天寫的字)（不給今天寫的字＝重看）。今天該看第幾集、預告的小圖在 state.js（G1P.epNo、G1P.SOON）。樣子在 comic.css。
   ===================================================================== */
(function (root) {
  'use strict';
  var C = {}, F = root.FX, D = document, INK = '#2a1b3d', K, R;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function pa(d, f, w, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || INK) + '" stroke-width="' + (w == null ? 4 : w) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function sv(vb, h) { return '<svg viewBox="' + vb + '" aria-hidden="true">' + h + '</svg>'; }
  /* 放一個角色或道具：x 左右、y 離地、k 多高（都是這一格的比例） */
  function A(x, y, k, h, cls) { return '<span class="ca ' + (cls || '') + '" style="left:' + x + '%;bottom:' + y + '%;--k:' + k + '">' + h + '</span>'; }

  /* ---------- 演員 ---------- */
  function me(mood, cls) { return K.cap({ mood: mood, cls: cls || '', lv: K.capLv() }); }
  function pal(i, mood, cls) { var st = K.st(), l = (R.k || []).filter(function (k) { return st.team[k] && st.team[k].ink; }), o = st.team[l[i % Math.max(1, l.length)]]; return o && i < l.length ? K.pal(o, { mood: mood, cls: cls || '' }) : ''; }
  function team(x, y, k, mood, cls) { return A(x, y, k, me(mood, cls)) + [0, 1].map(function (i) { var h = pal(i, mood, cls); return h ? A(x + 15 + i * 13, y - 3 - i * 2, k * 0.8, h) : ''; }).join(''); }
  function foe(mood) { return Mon.svg(Mon.extra('吃', 'mouth', 7), mood, { belly: '' }); }
  function mum(mood) { return Mon.svg(Mon.extra('吃', 'mouth', 7), mood, { belly: '', crown: true }); }
  function kid(i, mood) { return K.foeSvg(K.foeOf([1, 0, 4, 12, 2][i % 5]), mood); }

  /* ---------- 道具 ---------- */
  var Q = ['M0 0q5 -8 10 0t10 0', 'M0 -4h14M7 -9v12', 'M2 -8l10 10M12 -8l-10 10', 'M0 2q8 -16 14 0z', 'M0 -6h12l-8 9h11']; // 看不懂的字：小字怪眼裡就是這個樣子
  function scrib(x, y, i, c, w) { return '<path transform="translate(' + x + ' ' + y + ')" d="' + Q[i % 5] + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function lines(n, c) { var h = '', i; for (i = 0; i < n; i++) h += scrib(20 + i % 4 * 21, 32 + Math.floor(i / 4) * 21, i * 3 + 1, c); return h; }
  function letter(n, face) { return sv('0 0 120 100', pa('M8 8H112V92H8Z', '#fffdf2') + lines(n) + (face ? pa('M88 74c-8 -8 -14 -2 -10 4l10 9l10 -9c4 -6 -2 -12 -10 -4Z', '#ff6f91', 3) : '')); }
  function book(n) { return sv('0 0 140 90', pa('M4 16Q38 4 70 18Q102 4 136 16V80Q102 70 70 84Q38 70 4 80Z', '#fffdf2') + pa('M70 18V84') + (n ? '<g transform="scale(.6) translate(-4 6)">' + lines(n) + '</g>' : '')); }
  var BAG = sv('0 0 100 100', pa('M34 26Q30 12 40 8H62Q72 12 66 26', '#c98f5a') + pa('M32 26C2 44 2 94 28 94H74C100 94 98 44 68 26Z', '#e0a35c') + pa('M32 26H68', 0, 6) + scrib(26, 62, 0, INK, 4) + scrib(54, 58, 1, INK, 4) + scrib(38, 82, 3, INK, 4)),
    LAMP = sv('0 0 100 100', pa('M50 -200V22', 0, 5) + pa('M22 58Q24 22 50 22Q76 22 78 58Z', '#ffc93c') + '<circle cx="50" cy="64" r="11" fill="#fff6c4" stroke="' + INK + '" stroke-width="4"/>'),
    BOXES = [sv('0 0 100 90', pa('M8 26H92V86H8Z', '#e0a35c') + pa('M8 26L22 8H78L92 26', '#f0bd7c') + pa('M42 26V46H58V26', '#fff3dc')), sv('0 0 100 90', pa('M20 50H80L72 87H28Z', '#e8703f') + pa('M14 38H86V52H14Z', '#ff8a5c') + pa('M50 38Q46 12 24 10Q26 30 50 38Q54 8 78 8Q76 30 50 38', '#6cc644')), sv('0 0 100 90', pa('M14 14Q50 0 86 14V80Q50 94 14 80Z', '#b07a45') + pa('M12 28Q50 40 88 28M12 66Q50 78 88 66', 0, 7, '#7d8aa5'))],
    TEAR = sv('0 0 40 60', pa('M12 4Q-2 24 12 26Q24 24 12 4Z', '#8fd6ff', 3) + pa('M30 26Q16 46 30 50Q42 46 30 26Z', '#8fd6ff', 3)), HUH = sv('0 0 60 90', pa('M12 26C12 -2 52 0 50 26C49 42 31 42 31 58', 0, 17) + pa('M31 78v.2', 0, 20) + pa('M12 26C12 -2 52 0 50 26C49 42 31 42 31 58', 0, 9, '#ffd23e') + pa('M31 78v.2', 0, 12, '#ffd23e')),
    PENCIL = sv('0 0 40 110', pa('M8 20H32V80L20 104L8 80Z', '#ffc93c') + pa('M8 20V10Q20 2 32 10V20Z', '#ff8fa3') + pa('M15 93L20 104L25 93Z', INK, 2)), MOON = sv('0 0 100 100', '<circle cx="50" cy="50" r="44" fill="#ffe680" stroke="' + INK + '" stroke-width="4"/><circle cx="34" cy="38" r="8" fill="#f5cf52"/><circle cx="64" cy="62" r="11" fill="#f5cf52"/><circle cx="62" cy="28" r="5" fill="#f5cf52"/>'),
    CLOUD = sv('0 0 200 80', pa('M34 72C4 70 4 38 34 38C38 8 86 2 98 26C120 6 160 18 158 42C194 40 196 72 166 72Z', '#93a4bb')), THINK = sv('0 0 120 110', pa('M26 74C2 70 4 36 28 36C34 8 84 6 90 32C118 32 116 74 92 74Z', '#fff') + '<circle cx="34" cy="88" r="8" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="22" cy="103" r="5" fill="#fff" stroke="' + INK + '" stroke-width="4"/>');
  function eyes(n) { var h = '', i; for (i = 0; i < n; i++) h += '<i class="ey" style="left:' + (8 + i * 137 % 84) + '%;top:' + (14 + i * 53 % 58) + '%;animation-delay:' + -i * 0.7 + 's"></i>'; return h; }
  function wet(x, y) { return [0, 1, 2, 3, 4].map(function (i) { return A(x + i * 9, y + i % 2 * 5, 0.13, sv('-4 -14 28 24', scrib(0, 0, i, INK, 4)), 'bob'); }).join(''); }

  /* ---------- 背景 ---------- */
  function bg(k) {
    var h = '', i, j, r = function (y, H, f) { return '<path d="M-400 ' + y + 'H800V' + (y + H) + 'H-400Z" fill="' + f + '"/>'; }, hill = function (y, f) { return '<path d="M-400 ' + (y + 20) + 'Q-60 ' + (y - 20) + ' 200 ' + (y + 8) + 'T800 ' + y + 'V400H-400Z" fill="' + f + '"/>'; };
    if (k === 'wall') { h = r(-400, 700, '#ffcf9e'); for (i = -3; i < 6; i++) for (j = -8; j < 16; j++) h += '<path d="M' + (j * 52 + (i & 1) * 26) + ' ' + (i * 34 + 6) + 'v26h46v-26Z" fill="#f7b679"/>'; h += r(196, 200, '#b9896a') + r(192, 5, INK); }
    if (k === 'room') { h = r(-400, 700, '#f6e2bd'); for (i = -4; i < 3; i++) { for (j = -14; j < 28; j++) h += '<path d="M' + (j * 22 + i * 5) + ' ' + (i * 62 + 14 + (j * 7 & 7)) + 'h17v' + (42 - (j * 7 & 7)) + 'h-17Z" fill="' + ['#e58f7a', '#8fb9e0', '#a9cf8a', '#f0c36a', '#c5a3e0'][(j * 3 + i * 7 + 90) % 5] + '" opacity=".75"/>'; h += r(i * 62 + 56, 8, '#b07a45'); } h += r(196, 200, '#c98f5a') + r(192, 5, INK); }
    if (k === 'out') h = r(-400, 700, '#cdeeff') + hill(150, '#a9e08a') + hill(188, '#7fca6a');
    if (k === 'rain') h = r(-400, 700, '#b4c3d6') + hill(150, '#8fbf83') + hill(188, '#6daa66');
    if (k === 'river' || k === 'nriver') { var n = k === 'nriver'; h = r(-400, 700, n ? '#34306b' : '#cdeeff') + hill(104, n ? '#3f6a58' : '#a9e08a') + r(136, 300, n ? '#3566a8' : '#5fb9ef'); for (i = 0; i < 4; i++) h += '<path d="M' + (-400 + i * 17) + ' ' + (152 + i * 24) + 'q15 -9 30 0' + 't30 0'.repeat(38) + '" fill="none" stroke="' + (n ? '#5b8bd0' : '#a8defc') + '" stroke-width="5"/>'; }
    if (k === 'night') { h = r(-400, 700, '#2f2b63'); for (i = 0; i < 26; i++) h += '<circle cx="' + (i * 97 % 640 - 120) + '" cy="' + (i * 61 % 170 - 40) + '" r="' + (1.5 + i % 3) + '" fill="#fff3c2"/>'; h += hill(156, '#3f6a58') + hill(190, '#2f5546'); }
    return '<svg class="cbg" viewBox="0 0 400 240" preserveAspectRatio="xMidY' + (/river/.test(k) ? 'Mid' : 'Max') + ' slice" aria-hidden="true">' + h + '</svg>';
  }
  /* 孩子畫的東西：裁到剛好那麼大。線的粗細跟著大小走 */
  function drawn(c, w) { var S = Pad.unpack(R.i), b = HW.bbox(S), z = Math.max(b[2] - b[0], b[3] - b[1], 14); return Pad.svg(S, { color: c, width: (z * (w || 0.075)).toFixed(1), pad: z * 0.07 }); }
  function whole(c) { return Pad.svg(Pad.unpack(R.i), { color: c, width: 2.4, box: R.b || [100, 60], cls: 'whole' }); }
  var DEF = { door: '~', food: [[[50, 30], [34, 26], [26, 44], [34, 64], [50, 66], [66, 64], [74, 44], [66, 26], [50, 30]], [[50, 30], [54, 18]]], rain: [[[14, 6], [10, 22]], [[34, 10], [30, 28]], [[54, 4], [50, 22]], [[74, 10], [70, 28]], [[90, 6], [86, 22]]], boat: [[[14, 40], [26, 58], [70, 58], [84, 40], [14, 40]], [[50, 40], [50, 10], [72, 32], [50, 34]]], word: [[[24, 36], [76, 36]], [[50, 12], [50, 60]]], gift: [[[50, 8], [58, 28], [80, 28], [62, 42], [70, 62], [50, 50], [30, 62], [38, 42], [20, 28], [42, 28], [50, 8]]] };
  DEF.door = [[[34, 60], [34, 16], [50, 8], [66, 16], [66, 60], [34, 60]], [[58, 38], [59, 39]]];

  /* ---------- 十集 ---------- */
  var SPOT = [20, 50, 80];
  var EP = [
    { a: '小(ㄒㄧㄠˇ)字(ㄗˋ)怪(ㄍㄨㄞˋ)抱(ㄅㄠˋ)著(˙ㄓㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)跑(ㄆㄠˇ)！', b: '牆(ㄑㄧㄤˊ)上(ㄕㄤˋ)沒(ㄇㄟˊ)有(ㄧㄡˇ)門(ㄇㄣˊ)，畫(ㄏㄨㄚˋ)一(ㄧˊ)扇(ㄕㄢˋ)！', c: '門(ㄇㄣˊ)開(ㄎㄞ)了(˙ㄌㄜ)！咦(ㄧˊ)？好(ㄏㄠˇ)黑(ㄏㄟ)！', k: 'draw', d: 'door', ink: '#8a4b1f',
      s: [function () { return bg('out') + A(80, 9, 0.62, foe('smirk'), 'run') + A(66, 12, 0.42, BAG, 'run') + team(14, 9, 0.6, 'fierce', 'walk'); }, function () { return bg('wall') + team(12, 5, 0.44, 'wow'); }, function () { return bg('wall') + A(50, 9, 0.7, '<span class="door"><i class="in">' + eyes(3) + '</i><span class="leaf">' + drawn('#8a4b1f') + '</span></span>', 'dw') + A(84, 6, 0.5, me('wow')) + (pal(0, 'wow') ? A(14, 6, 0.42, pal(0, 'wow')) : ''); }], go: 'boing' },
    { a: '裡(ㄌㄧˇ)面(ㄇㄧㄢˋ)好(ㄏㄠˇ)多(ㄉㄨㄛ)眼(ㄧㄢˇ)睛(ㄐㄧㄥ)！', b: '把(ㄅㄚˇ)燈(ㄉㄥ)塗(ㄊㄨˊ)亮(ㄌㄧㄤˋ)！', c: '咦(ㄧˊ)？書(ㄕㄨ)上(ㄕㄤˋ)都(ㄉㄡ)沒(ㄇㄟˊ)有(ㄧㄡˇ)字(ㄗˋ)！', k: 'rub',
      s: [function () { return bg('room') + '<i class="dark">' + eyes(8) + '</i>' + team(20, 7, 0.52, 'wow'); }, function () { return bg('room') + A(50, 58, 0.36, LAMP) + team(20, 5, 0.46, 'worry') + A(82, 7, 0.3, book(0)) + A(66, 4, 0.24, book(0)); }, function () { return bg('room') + A(50, 12, 0.46, book(0)) + A(80, 8, 0.52, me('wow')) + (pal(0, 'wow') ? A(18, 8, 0.46, pal(0, 'wow')) : '') + A(50, 64, 0.32, HUH, 'late'); }] },
    { a: '字(ㄗˋ)都(ㄉㄡ)被(ㄅㄟˋ)吃(ㄔ)光(ㄍㄨㄤ)了(˙ㄌㄜ)！', b: '他(ㄊㄚ)躲(ㄉㄨㄛˇ)在(ㄗㄞˋ)哪(ㄋㄚˇ)裡(ㄌㄧˇ)？圈(ㄑㄩㄢ)起(ㄑㄧˇ)來(ㄌㄞˊ)！', c: '咦(ㄧˊ)？他(ㄊㄚ)在(ㄗㄞˋ)哭(ㄎㄨ)！', k: 'spot',
      s: [function () { return bg('room') + A(24, 9, 0.4, book(0)) + A(50, 5, 0.34, book(0)) + A(78, 9, 0.56, me('fierce')) + A(24, 52, 0.18, sv('-4 -14 28 24', scrib(0, 0, 1, '#b9896a', 4)), 'bob'); }, function () { return bg('room') + SPOT.map(function (x, i) { return A(x, 44, 0.17, sv('0 0 100 60', pa('M10 60Q8 20 26 6Q38 30 44 60ZM90 60Q92 20 74 6Q62 30 56 60Z', '#f0577d', 6)), 'horn e' + i) + A(x, 8, 0.44, BOXES[i]); }).join(''); }, function () { var x = SPOT[R.p || 0]; return bg('room') + A(x, 12, 0.62, foe('scared')) + A(x + 9, 34, 0.24, TEAR, 'drip') + A(x, 2, 0.34, BOXES[R.p || 0]) + team(x > 45 ? 10 : 58, 6, 0.44, 'worry'); }] },
    { a: '他(ㄊㄚ)的(˙ㄉㄜ)肚(ㄉㄨˋ)子(˙ㄗ)咕(ㄍㄨ)嚕(ㄌㄨ)咕(ㄍㄨ)嚕(ㄌㄨ)。', b: '畫(ㄏㄨㄚˋ)好(ㄏㄠˇ)吃(ㄔ)的(˙ㄉㄜ)給(ㄍㄟˇ)他(ㄊㄚ)！', c: '吃(ㄔ)完(ㄨㄢˊ)了(˙ㄌㄜ)。咦(ㄧˊ)？還(ㄏㄞˊ)在(ㄗㄞˋ)哭(ㄎㄨ)！', k: 'draw', d: 'food', ink: '#e2574c',
      s: [function () { return bg('room') + A(70, 8, 0.66, foe('scared'), 'shy') + team(14, 7, 0.5, 'worry'); }, function () { return bg('room') + A(84, 5, 0.4, foe('happy')) + A(12, 5, 0.38, me('happy', 'wave')); }, function () { return bg('room') + A(62, 8, 0.7, foe('scared'), 'eat') + A(73, 34, 0.26, TEAR, 'drip late') + A(30, 34, 0.5, drawn('#e2574c'), 'food') + A(12, 6, 0.42, me('wow')); }], go: 'chomp' },
    { a: '他(ㄊㄚ)手(ㄕㄡˇ)上(ㄕㄤˋ)有(ㄧㄡˇ)一(ㄧˋ)封(ㄈㄥ)信(ㄒㄧㄣˋ)！', b: '把(ㄅㄚˇ)信(ㄒㄧㄣˋ)拉(ㄌㄚ)出(ㄔㄨ)來(ㄌㄞˊ)！', c: '咦(ㄧˊ)？是(ㄕˋ)媽(ㄇㄚ)媽(˙ㄇㄚ)寫(ㄒㄧㄝˇ)的(˙ㄉㄜ)！', k: 'pull',
      s: [function () { return bg('room') + A(64, 14, 0.3, letter(8, 1), 'tilt') + A(74, 7, 0.62, foe('scared')) + team(14, 7, 0.5, 'wow'); }, function () { return bg('room') + A(50, 18, 0.5, letter(8, 1), 'mail') + A(50, 0, 0.62, foe('scared')) + A(12, 5, 0.4, me('happy')); }, function () { return bg('room') + A(46, 5, 0.7, '<span class="big">' + letter(8, 0) + '<i>' + mum('happy') + '</i></span>') + A(86, 7, 0.46, foe('hug')) + A(10, 5, 0.4, me('wow')); }] },
    { a: '他(ㄊㄚ)看(ㄎㄢˋ)不(ㄅㄨˋ)懂(ㄉㄨㄥˇ)信(ㄒㄧㄣˋ)上(ㄕㄤˋ)的(˙ㄉㄜ)字(ㄗˋ)。', b: '下(ㄒㄧㄚˋ)雨(ㄩˇ)了(˙ㄌㄜ)！畫(ㄏㄨㄚˋ)雨(ㄩˇ)！', c: '咦(ㄧˊ)？字(ㄗˋ)被(ㄅㄟˋ)沖(ㄔㄨㄥ)走(ㄗㄡˇ)了(˙ㄌㄜ)！', k: 'draw', d: 'rain', ink: '#2f7be0',
      s: [function () { return bg('out') + A(56, 8, 0.6, foe('scared')) + A(34, 12, 0.36, letter(8, 1)) + A(74, 50, 0.4, HUH) + A(88, 6, 0.42, me('worry')); }, function () { return bg('rain') + A(30, 74, 0.26, CLOUD) + A(72, 78, 0.24, CLOUD) + A(60, 6, 0.42, foe('scared')) + A(42, 9, 0.24, letter(8, 1)); }, function () { return bg('rain') + '<i class="rn">' + whole('#2f7be0') + whole('#2f7be0') + '</i>' + A(24, 14, 0.5, letter(0, 1)) + A(46, 8, 0.56, foe('hit')) + wet(56, 3) + A(88, 26, 0.36, me('wow')); }], go: 'splat' },
    { a: '字(ㄗˋ)漂(ㄆㄧㄠ)走(ㄗㄡˇ)了(˙ㄌㄜ)！', b: '畫(ㄏㄨㄚˋ)一(ㄧˋ)條(ㄊㄧㄠˊ)船(ㄔㄨㄢˊ)去(ㄑㄩˋ)追(ㄓㄨㄟ)！', c: '追(ㄓㄨㄟ)到(ㄉㄠˋ)了(˙ㄌㄜ)！咦(ㄧˊ)？天(ㄊㄧㄢ)黑(ㄏㄟ)了(˙ㄌㄜ)！', k: 'draw', d: 'boat', ink: '#8a4b1f',
      s: [function () { return bg('river') + wet(48, 14) + A(14, 30, 0.42, foe('scared')) + A(30, 34, 0.36, me('wow')); }, function () { return bg('river') + wet(60, 40) + A(10, 40, 0.3, me('happy', 'wave')); }, function () { return bg('nriver') + A(42, 30, 0.42, me('happy', 'cheer'), 'bob') + A(59, 30, 0.42, foe('happy'), 'bob') + A(50, -12, 0.78, drawn('#e8a868'), 'bob boat') + wet(16, 8) + A(86, 60, 0.3, HUH, 'late'); }], go: 'win' },
    { a: '天(ㄊㄧㄢ)黑(ㄏㄟ)黑(ㄏㄟ)，看(ㄎㄢˋ)不(ㄅㄨˊ)到(ㄉㄠˋ)路(ㄌㄨˋ)。', b: '把(ㄅㄚˇ)月(ㄩㄝˋ)亮(ㄌㄧㄤˋ)塗(ㄊㄨˊ)亮(ㄌㄧㄤˋ)！', c: '咦(ㄧˊ)？好(ㄏㄠˇ)大(ㄉㄚˋ)的(˙ㄉㄜ)影(ㄧㄥˇ)子(˙ㄗ)！', k: 'moon',
      s: [function () { return bg('night') + '<i class="dark lite"></i>' + A(74, 7, 0.46, foe('scared')) + team(20, 7, 0.46, 'worry'); }, function () { return bg('night') + A(50, 30, 0.62, MOON) + A(12, 5, 0.34, me('worry')) + A(88, 5, 0.34, foe('scared')); }, function () { return bg('night') + A(24, 56, 0.4, MOON) + A(60, 4, 0.78, mum('flat'), 'shade late') + A(14, 4, 0.36, me('wow')) + A(32, 4, 0.36, foe('happy')); }], go: 'drum' },
    { a: '是(ㄕˋ)他(ㄊㄚ)的(˙ㄉㄜ)媽(ㄇㄚ)媽(˙ㄇㄚ)來(ㄌㄞˊ)了(˙ㄌㄜ)！', b: '教(ㄐㄧㄠ)他(ㄊㄚ)寫(ㄒㄧㄝˇ)一(ㄧˊ)個(˙ㄍㄜ)字(ㄗˋ)！', c: '他(ㄊㄚ)會(ㄏㄨㄟˋ)寫(ㄒㄧㄝˇ)了(˙ㄌㄜ)！咦(ㄧˊ)？', k: 'draw', d: 'word', ink: '#23262f',
      s: [function () { return bg('night') + A(24, 56, 0.4, MOON) + A(62, 5, 0.74, mum('happy')) + A(38, 6, 0.44, foe('hug')) + A(12, 5, 0.38, me('happy', 'wave')); }, function () { return bg('out') + '<i class="sheetp"></i>' + A(90, 5, 0.36, foe('happy')) + A(10, 5, 0.36, me('happy', 'wave')); }, function () { return bg('out') + '<i class="bush">' + eyes(8) + '</i>' + A(80, 5, 0.66, mum('hug')) + A(36, 5, 0.5, foe('happy')) + A(54, 9, 0.4, '<span class="note">' + drawn('#23262f', 0.09) + '</span>', 'tilt') + A(12, 5, 0.4, me('happy', 'cheer')); }], go: 'magic' },
    { a: '好(ㄏㄠˇ)多(ㄉㄨㄛ)小(ㄒㄧㄠˇ)字(ㄗˋ)怪(ㄍㄨㄞˋ)來(ㄌㄞˊ)了(˙ㄌㄜ)！', b: '畫(ㄏㄨㄚˋ)一(ㄧˊ)個(˙ㄍㄜ)東(ㄉㄨㄥ)西(˙ㄒㄧ)送(ㄙㄨㄥˋ)他(ㄊㄚ)們(˙ㄇㄣ)！', c: '我(ㄨㄛˇ)們(˙ㄇㄣ)也(ㄧㄝˇ)要(ㄧㄠˋ)學(ㄒㄩㄝˊ)寫(ㄒㄧㄝˇ)字(ㄗˋ)！', k: 'draw', d: 'gift', ink: '#9b6bf2',
      s: [function () { return bg('out') + [0, 1, 2, 3, 4].map(function (i) { return A(34 + i * 14, 6 + i % 2 * 9, 0.42, kid(i, i % 2 ? 'idle' : 'smirk')); }).join('') + A(12, 6, 0.46, me('wow')); }, function () { return bg('out') + [0, 1, 2, 3, 4].map(function (i) { return A(12 + i * 19, 3, 0.26, kid(i, 'happy')); }).join(''); }, function () { return bg('out') + [0, 1, 2, 3, 4].map(function (i) { var x = 30 + i * 15, y = 4 + i % 2 * 8; return A(x, y, 0.4, kid(i, 'happy')) + (i % 2 ? A(x + 5, y + 4, 0.26, PENCIL, 'tilt') : A(x + 5, y + 2, 0.24, drawn('#9b6bf2'), 'bob')); }).join('') + A(10, 5, 0.46, me('happy', 'cheer')) + A(20, 58, 0.36, foe('happy'), 'bob'); }], go: 'win' }
  ];

  /* ---------- 演一集 ---------- */
  C.play = async function (w, KIT, n, keys) {
    K = KIT; var st = K.st(), cm = st.comic || (st.comic = { n: 0, d: 0, e: [] }), old = keys ? null : cm.e[n], e = EP[n], s, P, go, tapped = null, i; R = old ? Object.assign({}, old) : { k: (keys || []).slice(0, 2) };
    K.go('comic'); K.night(false);
    s = K.scene('cmc', K.top('<div class="cmn">' + K.zyLine(G1P.epName(n)) + '</div>') + '<div class="cms">' + [0, 1, 2].map(function (i) { return '<div class="cp3 p' + i + '"><div class="cart"></div><div class="ccap">' + G1.zy(e['abc'[i]]) + '</div></div>'; }).join('') + '</div><button type="button" class="go white cgo" data-next aria-label="往下走"><b>➜</b></button>');
    P = $$('.cp3', s); go = $('.cgo', s);
    K.refit(function () { $$('.cart', s).forEach(function (a, i) { var r = a.getBoundingClientRect(); a.style.setProperty('--u', Math.min(r.height * (i === 1 ? 1 : 1.27), r.width * 0.62).toFixed(0) + 'px'); }); /* 第一、三格比較扁，角色放大一點 */ });
    function open(i) { var a = $('.cart', P[i]); a.innerHTML = e.s[i](); P[i].classList.add('on'); K.refit(); F.snd('page'); K.anim(P[i], [{ transform: 'scale(.7) rotate(' + (i % 2 ? 4 : -4) + 'deg)', opacity: 0 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 340 }); return a; }
    function wait(p) { return w(Promise.race([p, new Promise(function (r) { tapped = r; })])); }
    s.addEventListener('pointerdown', function (x) { if (tapped && !x.target.closest('.ic,.cgo')) tapped(); }); go.onclick = function () { if (tapped) tapped(); };
    /* 第一格 */
    open(0); await wait(Promise.all([K.say(e.a, 3400), F.wait(1100)]));
    /* 第二格：動手 */
    var a = open(1), t0 = K.say(e.b, 3000); tapped = null; if (old) { if (e.k === 'draw' && R.i) a.insertAdjacentHTML('beforeend', whole(e.ink)); /* 重看：上次畫的還在 */ await wait(Promise.all([t0, F.wait(700)])); } else { P[1].classList.add('mine'); await w(act(a)); P[1].classList.remove('mine'); cm.e[n] = { k: R.k, i: R.i, p: R.p, b: R.b }; cm.n = Math.max(cm.n, n + 1); cm.d = K.day(); K.save(); }
    /* 第三格：他畫的東西在裡面 */
    go.classList.add('off'); a = open(2); after(a); await wait(Promise.all([F.wait(500).then(function () { return w.on() ? K.say(e.c, 3400) : 0; }), F.wait(1900)])); K.sparkle(a);
    go.classList.remove('off', 'white'); await w(new Promise(function (r) { tapped = null; go.onclick = function () { F.snd('page'); r(); }; }));

    /* 第二格的四種動作。做完回傳；一直不動也沒關係，➜ 可以直接往下走 */
    function act(a) {
      return new Promise(function (res) {
        var done = false, pad, box = a.getBoundingClientRect(), lw = Math.max(7, box.height * 0.032), kd = e.k;
        function end() { if (done) return; done = true; F.snd('magic'); if (pad) { pad.lock(); if (!pad.empty()) { R.i = Pad.pack(pad.strokes(), true); if (R.i.length > 5000) R.i = Pad.pack(pad.strokes()); R.b = box.width > box.height ? [100, +(100 * box.height / box.width).toFixed(1)] : [+(100 * box.width / box.height).toFixed(1), 100]; } } if (kd === 'draw' && !R.i) { R.i = Pad.pack(DEF[e.d], true); R.b = [100, 62]; } res(); }
        go.onclick = end; function warm() { go.classList.remove('white'); }
        if (kd === 'draw' || kd === 'spot') {
          var hold = D.createElement('div'); hold.className = 'cpad'; a.appendChild(hold); R.p = 1;
          pad = Pad.make(hold, { ink: e.ink || '#e5383b', lw: lw, idle: kd === 'spot' ? 650 : 3200, label: '畫畫的地方', onStroke: function () { F.snd('write'); warm(); }, onIdle: function (p) { if (kd === 'spot') { var b = HW.bbox(p.strokes()), x = (b[0] + b[2]) / 2 / (box.width >= box.height ? 100 : 100 * box.width / box.height); R.p = x < 0.36 ? 0 : x < 0.65 ? 1 : 2; } end(); } });
          if (kd === 'draw') { var rb = D.createElement('button'); rb.type = 'button'; rb.className = 'tool crub'; rb.setAttribute('aria-label', '擦掉'); rb.textContent = '🧽'; rb.onclick = function () { if (done) return; pad.clear(); F.snd('swish'); }; a.appendChild(rb); }
        } else if (kd === 'rub' || kd === 'moon') {
          var cv = D.createElement('canvas'), g, W = Math.round(box.width), H = Math.round(box.height), hit = {}, on = false, m = kd === 'moon' && $('.ca', a).getBoundingClientRect(), cx = m ? m.left - box.left + m.width / 2 : W / 2, cy = m ? m.top - box.top + m.height / 2 : H / 2, rr = m ? m.width / 2 : 0, all = 0, cells = [], q = Math.max(18, Math.min(W, H) / 9), x, y;
          cv.className = 'crb'; cv.width = W; cv.height = H; a.appendChild(cv); g = cv.getContext('2d'); g.fillStyle = m ? '#4b4785' : 'rgba(22,14,48,.93)'; if (m) { g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } else g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = q * 2.7;
          for (x = q / 2; x < W; x += q) for (y = q / 2; y < H; y += q) if (!m || (x - cx) * (x - cx) + (y - cy) * (y - cy) < rr * rr * 0.86) { cells.push([x, y]); all++; }
          var last = null, got = 0, tick = 0; function rub(ev) { var r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W, py = (ev.clientY - r.top) / r.height * H; g.beginPath(); g.moveTo(last ? last[0] : px, last ? last[1] : py); g.lineTo(px + 0.1, py); g.stroke(); last = [px, py]; cells.forEach(function (c, j) { if (!hit[j] && (c[0] - px) * (c[0] - px) + (c[1] - py) * (c[1] - py) < q * q * 1.8) { hit[j] = 1; got++; } }); if (got / all > tick / 8) { tick++; F.combo(tick); } if (got / all > (m ? 0.78 : 0.56)) { on = false; K.anim(cv, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).then(function () { cv.remove(); }); end(); } }
          cv.onpointerdown = function (ev) { on = true; last = null; try { cv.setPointerCapture(ev.pointerId); } catch (z) {} rub(ev); warm(); }; cv.onpointermove = function (ev) { if (on && !done) rub(ev); }; cv.onpointerup = cv.onpointercancel = function () { on = false; };
        } else { // 拉信
          var ml = $('.mail', a), x0, y0, act1 = false, lim = box.height * 0.26, dx = 0, dy = 0; function mv(X, Y) { dx = X; dy = Y; ml.firstElementChild.style.transform = 'translate(' + X + 'px,' + Y + 'px)'; }
          function auto() { K.anim(ml.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(' + -lim * 1.2 + 'px) rotate(8deg)' }], { duration: 380, fill: 'forwards' }).then(end); }
          a.style.touchAction = 'none'; a.onpointerdown = function (ev) { act1 = true; x0 = ev.clientX; y0 = ev.clientY; try { a.setPointerCapture(ev.pointerId); } catch (z) {} warm(); F.snd('pop'); }; a.onpointermove = function (ev) { if (!act1 || done) return; mv(ev.clientX - x0, Math.min(0, ev.clientY - y0) + Math.max(0, ev.clientY - y0) * 0.25); if (dx * dx + dy * dy > lim * lim) { act1 = false; F.snd('peel'); end(); } }; a.onpointerup = a.onpointercancel = function () { if (!act1 || done) return; act1 = false; if (dx * dx + dy * dy < 200) auto(); else { mv(0, 0); F.snd('boing'); } }; go.onclick = auto;
        }
      });
    }
    /* 第三格一打開的動作 */
    function after(a) {
      if (e.go) setTimeout(function () { if (w.on()) F.snd(e.go); }, 380); setTimeout(function () { if (w.on()) F.snd('huh'); }, 1200);
      if (e.d === 'food') { var f = $('.food > *', a), m = $('.eat > .mon', a); setTimeout(function () { if (!f || !f.isConnected) return; if (m) Mon.mood(m.parentNode, 'chomp'); K.anim(f, [{ transform: 'none' }, { transform: 'translate(70%,-14%) scale(.2) rotate(40deg)', opacity: 1 }], { duration: 460, easing: 'ease-in' }).then(function () { f.style.visibility = 'hidden'; F.snd('gulp'); if (m) setTimeout(function () { if (m.isConnected) Mon.mood(m.parentNode, 'scared'); }, 500); }); }, 520); }
    }
  };
  root.G1Comic = C;
})(window);
