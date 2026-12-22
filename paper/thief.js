/* =====================================================================
   小偷和大魔王的圖（都是 SVG 字串，故事怎麼演寫在 night.js）
     Thief.KIND[i]                 小偷會掉的東西，五種：腳印、睡帽、餅乾、頭髮、鈕扣 { n 東西, at 看哪裡, clue(長相), own(長相, 顏色) }
     Thief.looks(第幾隻頭目)        → [a, b]：七隻頭目每一隻的「長相」都不一樣，可是和別隻會有一半一樣（所以要仔細看）
     Thief.trio(頭目, 第幾次)       → [三隻嫌犯]：答案一隻、另外兩隻各有一半一樣。位置照次數輪流
     Thief.hand(握起來)             毛茸茸的大手（手指朝左，手臂一直伸到右邊外面）
     Thief.prop(名字)               桌上的小東西和小偷的工具：cactus duck sock box hook hose
     Thief.tied(名牌)               → 被綁住的隊員（可以當字怪放進格子裡：Mon.svg 看到 draw 就用這個畫）
     Thief.empty(名牌)              桌上空著的位子
     Thief.board(第幾季, [拼好了幾塊], { fresh })   大魔王的照片，撕成 7 塊
     Thief.piece(第幾季, 第幾塊)    單獨一塊
     Thief.KING[第幾季]             大魔王 { n 名字, real 真面目, svg(), face(), GEAR, a・c 他說的話, opts 三個猜的對象 }
     Thief.lamp(有沒有臉)           桌燈（第二季的大魔王，從第一天就站在畫面上）
   ===================================================================== */
(function (root) {
  'use strict';
  var B = {}, K = '#2a1b3d';
  function p(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function c(x, y, r, f, s, w, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '"' : '') + (x2 || '') + '/>'; }
  function e(x, y, a, b, f, s, w, x2) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '"' : '') + (x2 || '') + '/>'; }
  function at(x, y, r, k, h) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (r || 0) + ') scale(' + (k || 1) + ')">' + h + '</g>'; }
  function txt(x, y, s, t, f, x2) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" font-weight="700" font-family="PaperKai, BiauKai, serif" fill="' + (f || K) + '"' + (x2 || '') + '>' + t + '</text>'; }

  function glove(fist) { // 手指朝左
    var L = fist ? [[50, 34, 38, 36], [48, 46, 34, 48], [50, 60, 36, 62], [62, 32, 50, 24]] : [[56, 38, 24, 26], [52, 48, 12, 46], [54, 62, 20, 68], [64, 32, 54, 8]];
    function l(w, col) { return L.map(function (q) { return p('M' + q[0] + ' ' + q[1] + 'L' + q[2] + ' ' + q[3], 0, col, w); }).join(''); }
    return p('M80 32L99 26L99 76L80 70Z', '#e8543f', K, 4) + p('M89 30L89 73', 0, '#ffb7a5', 3.4) + l(21, K) + c(65, 50, 25, K) + l(13.5, '#fff') + c(65, 50, 21, '#fff') + p('M58 42L72 42M57 50L73 50M58 58L72 58', 0, '#b9afc9', 2.8) + c(92, 51, 4.4, '#ffd23e', K, 2.6);
  }
  function cap(col, d) { return p('M66 22L82 28L77 72', 0, K, 11) + p('M66 22L82 28L77 72', 0, d, 5) + p('M28 97L35 28C38 2 62 2 65 28L72 97Z', col, K, 4.4) + p('M31 78L69 78', 0, d, 5) + p('M43 30L41 62', 0, '#fff', 5, ' opacity=".6"'); }
  function tube() { return p('M24 28L90 40L90 68L24 78Z', '#cf9c63', K, 4.4) + p('M44 32C38 44 38 62 44 74M66 36C61 46 61 60 66 71', 0, '#a06e3b', 3.4) + e(24, 53, 10, 25, '#5a3a20', K, 4.4) + p('M9 34L3 28M6 53L-3 53M9 72L3 78', 0, '#ffd23e', 5); }
  function plug() { return p('M96 88C70 104 62 78 76 74C92 70 90 50 66 52', 0, K, 10) + p('M96 88C70 104 62 78 76 74C92 70 90 50 66 52', 0, '#8794ab', 4.6) + p('M20 38L4 34M22 56L6 58', 0, K, 9) + p('M20 38L4 34M22 56L6 58', 0, '#ffd977', 4) + p('M20 30L48 28C64 32 70 40 70 50C68 62 58 66 48 68L22 66Z', '#eef1f7', K, 4.4) + p('M52 38L54 58M60 42L61 55', 0, '#a9b3c6', 3); }
  B.glove = function (fist) { return '<svg class="glv" viewBox="-6 -16 112 122" aria-hidden="true">' + glove(fist) + '</svg>'; };
  /* 檯燈：平常只是檯燈。face＝第二季的真面目 */
  B.lamp = function (face, cls) {
    var body = p('M44 238C10 246 2 222 -30 236', 0, K, 9) + p('M44 238C10 246 2 222 -30 236', 0, '#8794ab', 4) + e(78, 236, 46, 14, '#d5553c', K, 5) + e(78, 230, 46, 14, '#f0705a', K, 5) + c(100, 229, 6, '#ffd23e', K, 3.4)
      + p('M76 226L46 132L104 66', 0, K, 16) + p('M76 226L46 132L104 66', 0, '#c9d2e4', 7.5) + c(46, 132, 10, '#f0705a', K, 5);
    var bulb = '<g class="bulb">' + c(136, 104, 27, '#fff2a8', K, 5) + '</g>';
    var shade = '<g class="lshade">' + p('M96 34C108 14 134 20 140 36L186 92C164 88 112 122 98 142L78 76C74 54 84 40 96 34Z', '#f0705a', K, 5) + p('M96 52C92 62 92 72 95 82', 0, '#ffc0b0', 6) + '<g class="wink">' + c(112, 76, 9, '#fff', K, 3.6) + c(134, 66, 9, '#fff', K, 3.6) + c(114, 78, 4, K) + c(136, 68, 4, K) + (face ? p('M118 98C124 106 138 100 140 90', 0, K, 4.4) + e(104, 94, 7, 4.4, '#ffb3a3') + e(153, 78, 7, 4.4, '#ffb3a3') : '') + '</g></g>';
    return '<svg class="lamp ' + (face ? 'face ' : '') + (cls || '') + '" viewBox="-34 6 230 248" aria-hidden="true">' + body + bulb + shade + '</svg>';
  };

  /* ---------- 大魔王全身（640 × 330） ---------- */
  function g(id, h) { return '<g class="gr" data-g="' + id + '">' + h + '</g>'; }
  function ruler(x1, y1, x2, y2) { var n = 7, o = p('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, 0, K, 25, ' style="stroke-linecap:butt"') + p('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, 0, '#ffd877', 17, ' style="stroke-linecap:butt"'), i, k; for (i = 1; i < n; i++) { k = i / n; o += at(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, Math.atan2(y2 - y1, x2 - x1) * 57.3, 1, p('M0 -8L0 ' + (i % 2 ? -1 : 3), 0, '#a86d0c', 2.6)); } return o; }
  function face(y, glow) { return '<g class="bface">' + e(320, y, 88, 62, '#140d26', K, 5) + '<g class="ey">' + p('M262 ' + (y - 24) + 'C276 ' + (y - 44) + ' 304 ' + (y - 30) + ' 308 ' + (y - 6) + 'C296 ' + (y + 8) + ' 264 ' + (y + 2) + ' 262 ' + (y - 24) + 'Z', glow) + p('M378 ' + (y - 24) + 'C364 ' + (y - 44) + ' 336 ' + (y - 30) + ' 332 ' + (y - 6) + 'C344 ' + (y + 8) + ' 376 ' + (y + 2) + ' 378 ' + (y - 24) + 'Z', glow) + '<g class="mpup">' + c(288, y - 16, 7.5, K) + c(352, y - 16, 7.5, K) + '</g></g>' + '<g class="bmouth">' + p('M276 ' + (y + 24) + 'L290 ' + (y + 34) + 'L305 ' + (y + 24) + 'L320 ' + (y + 35) + 'L335 ' + (y + 24) + 'L350 ' + (y + 34) + 'L364 ' + (y + 24), 0, glow, 6) + '</g></g>'; }
  function patch(x, y, r, col) { return at(x, y, r, 1, '<rect x="-17" y="-14" width="34" height="28" rx="3" fill="' + col + '" stroke="' + K + '" stroke-width="3.4"/>' + p('M-17 -5L-23 -5M-17 6L-23 6M17 -5L23 -5M17 6L23 6', 0, '#cbbdf0', 2.8)); }
  B.GEAR = [
    [{ g: 'tag', say: '欸！我的名牌！' }, { g: 'crown', say: '那是我摺了好久的王冠！' }, { g: 'hornR', say: '我的角掉了……才不是筆蓋！' }, { g: 'gloveL', say: '手套還我，手會冷！' }, { g: 'must', say: '鬍、鬍子也不是黏的喔！' }, { g: 'hornL', say: '兩邊都掉了，這樣才對稱啦！' }, { g: 'mega', say: '（好小聲）你聽得到我嗎？' }, { g: 'gloveR', say: '沒、沒有手了……' }],
    [{ g: 'tag', say: '啊，我的招牌！' }, { g: 'bolt', say: '那是用鋁箔紙做的啦！' }, { g: 'wingR', say: '雨傘……我是說翅膀！' }, { g: 'shades', say: '好亮！喔，是我自己。' }, { g: 'scarf', say: '脖子好長，被看到了！' }, { g: 'wingL', say: '今天好像不會下雨。' }, { g: 'tail', say: '不要拔！我會沒電！' }, { g: 'hat', say: '不要看我的頭頂！' }]
  ];
  B.svg = function (s, o) {
    o = o || {}; var h = '', cloak;
    if (o.real) return s ? '<svg class="bossv real" viewBox="-34 6 230 248" aria-hidden="true">' + B.lamp(true).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>' : '<svg class="bossv real" viewBox="0 0 150 190" aria-hidden="true">' + e(75, 180, 40, 7, 'rgba(0,0,0,.25)') + p('M54 172L96 172L98 186L52 186Z', '#2456ad', K, 4.4) + p('M20 90L20 34C20 24 26 20 34 19L98 8C116 6 130 18 130 38L130 90Z', '#fff', K, 5) + p('M100 12C116 14 124 24 126 42L112 30Z', '#b9b2c9') + p('M28 32C40 26 54 26 64 22', 0, '#e4deef', 5) + p('M14 86L136 86L132 172L18 172Z', '#4a8cf0', K, 5) + p('M16 104L134 104M18 156L132 156', 0, '#fff', 8) + txt(75, 143, 36, '擦', '#fff') + c(54, 50, 8, K) + c(96, 50, 8, K) + c(51, 47, 2.8, '#fff') + c(93, 47, 2.8, '#fff') + p('M66 62C70 70 80 70 84 62', 0, K, 4.4) + e(38, 63, 8, 5, '#ff9db4') + e(112, 63, 8, 5, '#ff9db4') + p('M15 124L2 110M135 124L148 110', 0, K, 8) + '</svg>';
    if (!s) {
      cloak = '<g class="cloak">' + p('M150 330C146 214 214 74 320 70C426 74 494 214 490 330Z', '#4b3580', K, 6) + p('M196 330C196 250 214 200 236 170M444 330C444 250 426 200 404 170', 0, '#35245f', 6) + p('M214 118L186 66C240 96 268 92 320 118C372 92 400 96 454 66L426 118C400 92 370 86 320 88C270 86 240 92 214 118Z', '#6b4fb0', K, 5) + patch(206, 262, -10, '#e8793f') + patch(440, 286, 12, '#35b8a0') + '</g>';
      h = g('gloveL', ruler(206, 236, 104, 186) + '<g transform="translate(-8 118) scale(1.25)">' + glove() + '</g>')
        + g('gloveR', ruler(434, 236, 536, 186) + '<g transform="translate(648 118) scale(-1.25 1.25)">' + glove() + '</g>')
        + g('hornL', '<g transform="translate(238 104) rotate(-30) scale(.92) translate(-50 -97)">' + cap('#4a8cf0', '#2456ad') + '</g>') + g('hornR', '<g transform="translate(402 104) rotate(30) scale(.92) translate(-50 -97)">' + cap('#ff5c4d', '#b0291c') + '</g>')
        + cloak + g('crown', p('M268 74L256 14L294 44L320 4L346 44L384 14L372 74C340 84 300 84 268 74Z', '#ffd23e', K, 5) + p('M272 64C304 74 336 74 368 64M294 44L300 70M346 44L340 70', 0, '#d99a16', 3.4) + c(320, 52, 7, '#ff5c4d', K, 3.4)) + face(160, '#ffe14d')
        + g('must', p('M320 176C300 160 272 168 252 192C274 204 304 204 320 190C336 204 366 204 388 192C368 168 340 160 320 176Z', '#8a4e2a', K, 5) + p('M276 186C288 180 300 180 308 184M364 186C352 180 340 180 332 184', 0, '#5e3115', 3.4))
        + g('mega', '<g transform="translate(330 208) rotate(-8) scale(1.08)">' + tube().replace(/<path d="M9 34[^>]*>/, '') + '</g>') + g('tag', at(262, 272, -8, 1, '<rect x="-46" y="-30" width="92" height="60" fill="#fff0a8" stroke="' + K + '" stroke-width="4"/>' + p('M-16 -36L16 -36', 0, 'rgba(255,140,110,.9)', 12) + txt(0, 15, 36, '大王', '#c23a17')));
    } else {
      cloak = '<g class="cloak">' + p('M168 330C176 262 250 244 268 200C280 170 262 130 282 100L358 100C378 130 360 170 372 200C390 244 464 262 472 330Z', '#25527a', K, 6) + p('M230 330C236 294 262 270 280 246M410 330C404 294 378 270 360 246', 0, '#183a5a', 6) + patch(234, 300, -8, '#ffd23e') + patch(414, 304, 10, '#ff7fa0') + '</g>';
      var wing = p('M0 0C-24 -74 -98 -96 -152 -70C-138 -56 -140 -42 -150 -28C-126 -30 -112 -20 -108 -2C-88 -14 -70 -8 -62 14C-44 -4 -20 -6 0 0Z', '#8a5bd0', K, 5) + p('M0 0C-40 -30 -96 -52 -152 -70M0 0C-44 -14 -90 -10 -108 -2', 0, '#5f38a0', 4);
      h = g('tail', p('M456 312C520 340 560 310 536 276C516 246 556 226 584 250', 0, K, 18) + p('M456 312C520 340 560 310 536 276C516 246 556 226 584 250', 0, '#8794ab', 9) + '<g transform="translate(600 262) rotate(150) scale(.8) translate(-70 -48)">' + plug().replace(/<path d="M96 88[^>]*>/g, '') + '</g>')
        + g('wingL', at(262, 250, 0, 1, wing)) + g('wingR', '<g transform="translate(378 250) scale(-1 1)">' + wing + '</g>') + cloak + face(118, '#ffe14d')
        + g('shades', p('M250 88L390 88', 0, K, 9) + p('M254 88L312 88C314 122 262 126 254 88ZM328 88L386 88C378 126 326 122 328 88Z', '#1c1230', '#fff', 3.6) + p('M268 96L276 108M342 96L350 108', 0, '#fff', 4, ' opacity=".8"'))
        + g('hat', p('M284 6L356 6L426 78C392 98 248 98 214 78Z', '#5b4bb0', K, 5.4) + p('M214 78C248 98 392 98 426 78C392 66 248 66 214 78Z', '#fff2a8', K, 4.4) + c(320, 4, 11, '#ffd23e', K, 4) + p('M282 26L262 54M350 30L370 54', 0, '#8f80e0', 7))
        + g('scarf', p('M262 190C290 206 350 206 378 190L382 214C352 230 288 230 258 214Z', '#ff5c4d', K, 5) + p('M352 212L384 284L354 292L332 222Z', '#ff5c4d', K, 5) + p('M344 240L366 234M352 262L374 254', 0, '#ffd23e', 5))
        + g('bolt', at(196, 232, -14, 1, p('M12 -66L-28 4L-4 4L-18 62L34 -14L8 -14L30 -66Z', '#dfe8f1', K, 5) + p('M10 -50L-8 -14', 0, '#fff', 5)) + p('M210 292L232 262', 0, K, 1)) + g('tag', at(286, 276, 6, 1, '<rect x="-52" y="-27" width="104" height="54" fill="#fff0a8" stroke="' + K + '" stroke-width="4"/>' + txt(0, 12, 30, '新大王', '#c23a17')));
    }
    return '<svg class="bossv b' + s + '" viewBox="' + (o.box || '0 -8 640 338') + '" aria-hidden="true"><g class="bbody">' + h + '</g></svg>';
  };


  /* ---------- 毛茸茸的大手 ---------- */
  var FUR = '#5b4a94', FURL = '#7f6cc0';
  function caps(l, w, col) { return l.map(function (q) { return p('M' + q[0] + ' ' + q[1] + 'L' + q[2] + ' ' + q[3], 0, col, w); }).join(''); }
  B.hand = function (fist) {
    var L = fist ? [[84, 54, 58, 50], [76, 74, 46, 74], [80, 94, 52, 98], [100, 108, 74, 118]] : [[84, 52, 32, 32], [76, 72, 14, 68], [78, 92, 20, 106], [98, 110, 68, 144]], i, t = 'M96 38', b = '';
    for (i = 0; i < 26; i++) t += 'l10 -13l10 15l12 -9l8 9'; t += 'L1140 118'; for (i = 0; i < 26; i++) t += 'l-10 13l-10 -15l-12 9l-8 -7';
    for (i = 0; i < 24; i++) b += p('M' + (150 + i * 42) + ' ' + (62 + i % 3 * 13) + 'q8 9 17 4', 0, FURL, 5);
    return '<svg class="fur" viewBox="0 0 200 160" aria-hidden="true">' + p(t + 'Z', FUR, K, 5) + b + caps(L, 31, K) + e(98, 80, 46, 42, FUR, K, 5) + caps(L, 22, FUR) + e(96, 80, 41, 37, FUR) + p('M78 62l6 9l8 -8l7 9l9 -8M84 92l7 8l8 -7l8 8', 0, FURL, 5)
      + L.map(function (q) { var d = Math.sqrt((q[2] - q[0]) * (q[2] - q[0]) + (q[3] - q[1]) * (q[3] - q[1])) || 1; return c(+(q[2] + (q[2] - q[0]) / d * 4).toFixed(1), +(q[3] + (q[3] - q[1]) / d * 4).toFixed(1), 6, '#f4c9d8', K, 2.6); }).join('') + '</svg>';
  };
  var PROP = {
    cactus: function () { return p('M36 96L30 66L70 66L64 96Z', '#e8793f', K, 4.4) + p('M27 66L73 66', 0, K, 11) + p('M27 66L73 66', 0, '#ff9c5a', 5) + p('M50 62L50 26M50 50L32 46L32 34M50 44L68 40L68 28', 0, K, 24) + p('M50 62L50 26M50 50L32 46L32 34M50 44L68 40L68 28', 0, '#4bb58a', 15) + p('M46 30l-7 -3M54 38l7 -3M46 52l-7 3M32 38l-7 -2M68 32l7 -2', 0, '#fff', 3) + c(50, 13, 7, '#ff8fb5', K, 3.4); },
    duck: function () { return p('M16 66C10 92 34 98 54 97C80 96 92 80 88 58C80 66 70 66 62 62C72 52 72 26 50 24C28 22 24 46 34 60C28 64 20 62 16 66Z', '#ffd23e', K, 4.6) + p('M30 40L10 38C6 46 14 52 30 49Z', '#ff8a3c', K, 4) + c(45, 38, 4.6, K) + p('M52 74C60 82 72 80 78 72', 0, '#e59a12', 4.6); },
    sock: function () { return p('M34 8L64 12L60 54C74 60 90 64 88 78C86 92 60 94 44 86C30 80 28 64 30 50Z', '#8fdcfa', K, 4.6) + p('M33 20L63 23M31 34L62 36', 0, '#fff', 6) + p('M70 62C66 70 68 82 76 89M34 72C44 66 46 78 42 84', 0, '#3b8fbb', 4) + p('M80 30q8 -7 0 -14M92 36q8 -7 0 -14', 0, '#a9c95a', 4); },
    box: function () { return '<g class="bxf a">' + p('M34 92L34 106L24 107', 0, K, 8) + '</g><g class="bxf b">' + p('M66 92L66 106L76 107', 0, K, 8) + '</g>' + p('M8 28L92 28L92 94L8 94Z', '#d79a5b', K, 5) + p('M8 28L2 14L46 18L50 28L54 18L98 14L92 28', '#e8b67a', K, 4.6) + p('M50 28L50 48', 0, '#f3dcae', 12) + '<g class="bxe">' + e(36, 62, 12, 7, '#120c22', K, 3) + e(64, 62, 12, 7, '#120c22', K, 3) + c(34, 62, 3.8, '#ffe14d') + c(62, 62, 3.8, '#ffe14d') + '</g>' + p('M20 80l10 0M20 86l16 0', 0, '#8a5a34', 4); },
    hook: function () { return p('M50 -900L50 24', 0, K, 5) + p('M50 -900L50 24', 0, '#dfe8f1', 2) + c(50, 20, 8, '#ff5c4d', K, 4) + p('M50 28L50 66C50 92 14 90 16 62', 0, K, 13) + p('M50 28L50 66C50 92 14 90 16 62', 0, '#c9d5e2', 6) + p('M6 70L16 54L27 69', 0, K, 5); },
    hose: function () { var h = '', i; for (i = 0; i < 40; i++) h += p('M' + (74 + i * 24) + ' ' + (32 + i * 0.6) + 'q8 18 0 38', 0, '#4d3f86', 5); return p('M60 28L1100 40L1100 84L60 74Z', '#7a69b8', K, 5) + h + p('M66 24L30 6L18 2L18 100L30 96L66 78Z', '#ff7f6a', K, 5) + e(18, 51, 11, 49, '#1b1236', K, 5) + p('M44 24L44 76', 0, '#ffc0b8', 5); }
  };
  B.prop = function (k) { return '<svg class="prp p-' + k + '" viewBox="0 0 100 110" aria-hidden="true">' + PROP[k]() + '</svg>'; };

  /* ---------- 線索：七隻頭目每一隻的長相 [a, b]，和別隻最多只有一半一樣 ---------- */
  var LOOK = [[0, 1], [0, 0], [1, 1], [2, 1], [2, 0], [1, 2], [0, 2]], uid = 0; B.looks = function (i) { return LOOK[i]; };
  B.trio = function (t, n) { var q = LOOK[t], a = [], b = [], l; LOOK.forEach(function (x, i) { if (i === t) return; if (x[0] === q[0]) a.push(i); if (x[1] === q[1]) b.push(i); }); l = [a[n % a.length], b[n % b.length]]; l.splice([1, 2, 0][n % 3], 0, t); return l; };
  function heart(x, y, k) { return 'M' + x + ' ' + (y + 26 * k) + 'C' + (x - 48 * k) + ' ' + (y - 4 * k) + ' ' + (x - 22 * k) + ' ' + (y - 36 * k) + ' ' + x + ' ' + (y - 12 * k) + 'C' + (x + 22 * k) + ' ' + (y - 36 * k) + ' ' + (x + 48 * k) + ' ' + (y - 4 * k) + ' ' + x + ' ' + (y + 26 * k) + 'Z'; }
  function star(x, y, r) { var d = '', i, a; for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (x + Math.cos(a) * (i % 2 ? r * 0.45 : r)).toFixed(1) + ' ' + (y + Math.sin(a) * (i % 2 ? r * 0.45 : r)).toFixed(1); } return d + 'Z'; }
  /* a 腳掌形狀（圓、愛心、方）、b 幾根腳趾（2、3、4） */
  function foot(q, f, t, line) { var n = q[1] + 2, h = '', i, x, m = (n - 1) / 2, d = q[0] === 1 ? heart(50, 68, 0.98) : q[0] === 2 ? 'M28 46L72 46Q76 46 76 50L76 86Q76 90 72 90L28 90Q24 90 24 86L24 50Q24 46 28 46Z' : 'M24 68C24 38 76 38 76 68C76 98 24 98 24 68Z'; for (i = 0; i < n; i++) { x = (i - m) * (n > 3 ? 20 : 23); h += e(50 + x, 24 + Math.abs(i - m) * (n > 3 ? 7 : 8), 8.6, 11, t, line, 4); } return p(d, f, line, 4.6) + h; }
  /* a 花紋（點點、條紋、星星）、b 顏色 */
  var CAPC = ['#f0705a', '#4a8cf0', '#4bb58a'];
  function cloth(d, q) { var id = 'th' + (++uid), h = '', i, j; if (q[0] === 1) for (i = -4; i < 9; i++) h += p('M' + (i * 22) + ' -10L' + (i * 22 + 60) + ' 110', 0, '#fff', 8); else for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) { var x = i * 23 + (j % 2 ? 12 : 0) - 4, y = j * 19 + 4; h += q[0] ? p(star(x, y, 9), '#ffe14d') : c(x, y, 5.6, '#fff'); } return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>' + p(d, CAPC[q[1]]) + '<g clip-path="url(#' + id + ')">' + h + '</g>' + p(d, 0, K, 4.6); }
  /* a 牙齒形狀（方、尖、圓）、b 幾顆（2、3、4） */
  function teeth(q, x0, x1, y, dn) { var n = q[1] + 2, w = (x1 - x0) / n, d = '', i, a, b, g = w * 0.13; for (i = 0; i < n; i++) { a = x0 + i * w; b = a + w; d += 'L' + (a + g) + ' ' + y + (q[0] === 1 ? 'L' + (a + w / 2) + ' ' + (y + dn * 1.25) : q[0] === 2 ? 'Q' + (a + w / 2) + ' ' + (y + dn * 2.1) + ' ' : 'L' + (a + g) + ' ' + (y + dn) + 'L' + (b - g) + ' ' + (y + dn)) + (q[0] === 2 ? '' : 'L') + (b - g) + ' ' + y; } return d; }
  /* a 形狀（捲、閃電、波浪）、b 顏色 */
  var HAIRC = ['#ff74a6', '#56b04a', '#f3a01e'];
  function strand(k) { return k === 1 ? 'M50 96L38 78L60 68L38 50L62 40L44 20L56 6' : k === 2 ? 'M50 96C28 84 74 68 50 54C28 42 74 28 50 6' : 'M50 96C48 74 46 62 48 52C50 26 86 28 82 50C78 70 48 64 56 46C60 38 70 42 68 50'; }
  /* a 形狀（圓、花、方）、b 幾個洞（2、3、4） */
  function btn(q, x, y, k) { var i, a, d = '', n = q[1] + 2, h = ''; if (q[0] === 1) { for (i = 0; i < 6; i++) { a = i * Math.PI / 3; h += c(+(Math.cos(a) * 25).toFixed(1), +(Math.sin(a) * 25).toFixed(1), 15, '#ffcf3e', K, 4.4); } h += c(0, 0, 26, '#ffcf3e'); } else h = q[0] === 2 ? p('M-30 -36L30 -36Q36 -36 36 -30L36 30Q36 36 30 36L-30 36Q-36 36 -36 30L-36 -30Q-36 -36 -30 -36Z', '#ffcf3e', K, 4.6) : c(0, 0, 38, '#ffcf3e', K, 4.6); h += c(0, 0, 25, '#ffe48a', '#d99a16', 3); for (i = 0; i < n; i++) { a = i * Math.PI * 2 / n - (n === 3 ? Math.PI / 2 : n === 4 ? Math.PI / 4 : 0); h += c(+(Math.cos(a) * 11.5).toFixed(1), +(Math.sin(a) * 11.5).toFixed(1), 5.4, K); } return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + h + d + '</g>'; }
  function box(h, cls) { return '<svg class="evi ' + (cls || '') + '" viewBox="-4 -4 108 108" aria-hidden="true">' + h + '</svg>'; }
  B.KIND = [
    { n: '一個腳印', at: '腳底', clue: function (q) { return box('<g transform="rotate(-9 50 50)">' + foot(q, '#7a4b2a', '#7a4b2a', '#5d3719') + '</g>' + c(6, 88, 4, '#7a4b2a') + c(94, 20, 5, '#7a4b2a') + c(90, 84, 3, '#7a4b2a'), 'mud'); }, own: function (q, col) { return box(foot(q, '#ffc9d6', '#ffc9d6', K).replace('<path', '<path')); } },
    { n: '睡帽的一角', at: '睡帽', clue: function (q) { return box(cloth('M12 88L20 44Q26 14 58 20L82 32L74 44L84 56L68 62L72 78L52 76L44 92L30 80Z', q) + c(20, 88, 12, '#fff', K, 4.4)); }, own: function (q) { return box(cloth('M12 78Q18 8 62 12Q92 18 92 54L78 48L88 78Z', q) + c(90, 60, 10, '#fff', K, 4.4) + p('M10 82L90 82', 0, K, 19) + p('M10 82L90 82', 0, '#fff', 11)); } },
    { n: '咬過的餅乾', at: '牙齒', clue: function (q) { return box(p('M8 44' + teeth(q, 14, 86, 44, 19) + 'L92 44C94 76 74 96 50 96C26 96 6 76 8 44Z', '#e0a458', K, 4.6) + c(26, 74, 5, '#5e3115') + c(48, 84, 5, '#5e3115') + c(72, 76, 5, '#5e3115') + c(12, 20, 3.4, '#e0a458', K, 2) + c(88, 16, 4, '#e0a458', K, 2) + c(56, 10, 3, '#e0a458', K, 2)); }, own: function (q) { return box(p('M6 28C20 20 80 20 94 28C96 66 78 88 50 88C22 88 4 66 6 28Z', '#8e2540', K, 5) + e(50, 74, 20, 10, '#ff7a90') + p('M14 27' + teeth(q, 14, 86, 27, 23) + 'L86 27Z', '#fff', K, 4)); } },
    { n: '一根頭髮', at: '頭髮', clue: function (q) { var d = strand(q[0]); return box('<g transform="rotate(38 50 50)">' + p(d, 0, K, 14) + p(d, 0, HAIRC[q[1]], 7.4) + '</g>'); }, own: function (q, col) { var d = strand(q[0]); return box([[-27, 8, -16], [27, 8, 16], [0, 0, 0]].map(function (z) { return '<g transform="translate(' + z[0] + ' ' + z[1] + ') rotate(' + z[2] + ' 50 96) scale(.86) translate(8 6)">' + p(d, 0, K, 13) + p(d, 0, HAIRC[q[1]], 7) + '</g>'; }).join('') + p('M2 104C6 78 94 78 98 104Z', col, K, 4.6)); } },
    { n: '一顆鈕扣', at: '鈕扣', clue: function (q) { return box(btn(q, 48, 50, 1) + p('M48 50C70 30 78 60 98 40', 0, '#e8372c', 3.4)); }, own: function (q, col) { return box(p('M4 4L96 4L96 96L4 96Z', col, K, 4.6) + p('M50 4L50 96', 0, K, 3) + btn(q, 26, 50, 0.56) + '<g opacity=".9">' + p('M74 40l8 7l-6 6l8 8M70 50l-5 9', 0, '#e8372c', 3.4) + c(74, 50, 17, 'none', K, 3, ' stroke-dasharray="4 6"') + '</g>'); } }
  ];

  /* ---------- 被綁住的隊員、桌上空著的位子 ---------- */
  function plate(t, x, y) { var s = String(t), f = s.length > 3 ? 15 : s.length > 1 ? 18 : 21, w = 18 + s.length * f * 0.92; return '<rect x="' + (x - w / 2) + '" y="' + (y - 14) + '" width="' + w + '" height="28" rx="6" fill="#fffdf4" stroke="' + K + '" stroke-width="3.4"/><text x="' + x + '" y="' + (y + f * 0.35) + '" text-anchor="middle" font-size="' + f + '" font-weight="700" fill="' + K + '">' + s + '</text>'; }
  function rope(d) { return p(d, 0, K, 12) + p(d, 0, '#e2b36b', 6.4) + p(d, 0, '#a8742f', 2, ' stroke-dasharray="2 7"'); }
  B.rope = rope; B.plate = plate;
  B.tied = function (t) {
    var me = { f: 'star', col: '#e6dcff', body: 'pear', h: 5, sz: 0.94, n: '隊員', belly: '' };
    return Object.assign({}, me, { draw: function (m, o) { return root.Mon.svg(me, m, { belly: '', still: o && o.still, cls: 'tied' }).replace(/<path d="M60 26C60 14[^>]*><path d="M66 -9[^>]*>/, '').replace('</g></g></svg>', '<g class="rp">' + rope('M17 74Q60 90 103 74') + rope('M11 100Q60 114 109 100') + p('M104 74l13 -8M104 76l14 6', 0, K, 8) + p('M104 74l13 -8M104 76l14 6', 0, '#e2b36b', 4) + '</g>' + plate(t, 60, 95) + '</g></g></svg>'); } });
  };
  B.empty = function (t) { return '<svg class="cw emp" viewBox="-56 -84 112 104" aria-hidden="true">' + e(0, 8, 40, 8, 'rgba(0,0,0,.28)') + p('M-24 2C-32 -26 -26 -62 0 -64C26 -62 32 -26 24 2Z', 'rgba(255,255,255,.1)', '#d8ccff', 3.6, ' stroke-dasharray="7 8"') + '<text x="0" y="-30" text-anchor="middle" font-size="30" font-weight="900" fill="#d8ccff">？</text>' + p('M0 -2L0 14', 0, K, 5) + plate(t, 0, 0) + '</svg>'; };

  /* ---------- 大魔王的照片：撕成 7 塊，最後一塊是臉 ---------- */
  var CUT = ['0,240 0,122 82,128 104,178 86,240', '300,0 300,104 222,120 204,64 222,0', '300,240 300,104 222,120 194,180 214,240', '0,0 0,122 82,128 100,70 78,0', '86,240 104,178 194,180 214,240', '78,0 100,70 204,64 222,0', '100,70 204,64 222,120 194,180 104,178 82,128'], MID = [[42, 184], [256, 56], [256, 178], [44, 62], [148, 210], [150, 34], [152, 122]];
  function shot(s) { var bg = s ? '#bfe6ff' : '#ffe9ad'; return '<rect width="300" height="240" fill="' + bg + '"/>' + (s ? c(236, 60, 34, '#fff6c8') : p('M0 200L300 176L300 240L0 240Z', '#e8c98a')) + '<svg x="' + (s ? 28 : 42) + '" y="' + (s ? 2 : 6) + '" width="' + (s ? 250 : 216) + '" height="' + (s ? 236 : 228) + '" viewBox="' + (s ? '-34 6 230 248' : '0 0 150 190') + '">' + B.svg(s, { real: true }).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>'; }
  function cut(s, i, id) { return '<clipPath id="' + id + '"><polygon points="' + CUT[i] + '"/></clipPath><g clip-path="url(#' + id + ')">' + shot(s) + '</g><polygon points="' + CUT[i] + '" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><polygon points="' + CUT[i] + '" fill="none" stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round"/>'; }
  B.board = function (s, n, o) { o = o || {}; var h = '<rect x="-8" y="-8" width="316" height="256" rx="10" fill="#1b1236" stroke="' + K + '" stroke-width="6"/>', i; for (i = 0; i < 7; i++) h += i < n ? '<g class="pz' + (o.fresh === i ? ' new' : '') + '" style="transform-origin:' + MID[i][0] + 'px ' + MID[i][1] + 'px">' + cut(s, i, 'pz' + (++uid)) + '</g>' : '<polygon points="' + CUT[i] + '" fill="#33265c" stroke="#6d5fa3" stroke-width="3" stroke-dasharray="7 7"/><text x="' + MID[i][0] + '" y="' + (MID[i][1] + 14) + '" text-anchor="middle" font-size="38" font-weight="900" fill="#8d7cc4">？</text>'; return '<svg class="pzb" viewBox="-12 -12 324 264" aria-hidden="true">' + h + '</svg>'; };
  B.piece = function (s, i) { var l = CUT[i].split(' ').map(function (q) { return q.split(',').map(Number); }), x = l.map(function (q) { return q[0]; }), y = l.map(function (q) { return q[1]; }), a = Math.min.apply(null, x), b = Math.min.apply(null, y); return '<svg class="pz1" viewBox="' + (a - 8) + ' ' + (b - 8) + ' ' + (Math.max.apply(null, x) - a + 16) + ' ' + (Math.max.apply(null, y) - b + 16) + '" aria-hidden="true">' + cut(s, i, 'pz' + (++uid)) + '</svg>'; };

  /* ---------- 大魔王：猜他是誰的三個選項（長得都有一點像，看照片就分得出來） ---------- */
  function pic(h, vb) { return '<svg class="opt" viewBox="' + (vb || '0 0 150 190') + '" aria-hidden="true">' + h + '</svg>'; }
  var OPT = {
    eraser: function () { return pic(B.svg(0, { real: true }).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<circle cx="54"[\s\S]*?(?=<path d="M15 124)/, '')); },
    milk: function () { return pic(p('M28 62L52 22L98 22L122 62L122 180L28 180Z', '#fff', K, 5) + p('M52 22L52 8L98 8L98 22', '#dfe8f1', K, 5) + p('M28 62L122 62', 0, K, 5) + p('M30 104C54 86 90 126 120 104L120 178L30 178Z', '#4a8cf0') + p('M28 62L28 180L122 180L122 62', 0, K, 5) + txt(75, 156, 40, '奶', '#fff')); },
    fridge: function () { return pic(p('M26 12L124 12Q130 12 130 18L130 176L20 176L20 18Q20 12 26 12Z', '#fff', K, 5) + p('M22 74L128 74L128 174L22 174Z', '#4a8cf0', K, 5) + p('M110 30L110 58M110 92L110 126', 0, K, 9) + p('M34 176L34 186M116 176L116 186', 0, K, 9) + p('M36 26L36 56', 0, '#dfe8f1', 7)); },
    lamp: function () { return pic(B.lamp(false).replace(/^<svg[^>]*>|<\/svg>$/g, ''), '-34 6 230 248'); },
    dryer: function () { return pic(p('M96 34C108 14 170 10 186 22L186 98C168 110 108 108 98 96C74 92 74 40 96 34Z', '#f0705a', K, 5) + p('M186 26L206 18L206 104L186 94Z', '#fff2a8', K, 5) + p('M104 104L92 208Q92 218 102 218L124 218Q132 218 132 208L140 106Z', '#d5553c', K, 5) + c(116, 60, 20, '#ffc0b0', K, 5) + p('M108 218C108 246 40 214 10 240', 0, K, 9) + p('M108 218C108 246 40 214 10 240', 0, '#8794ab', 4), '-10 -4 230 256'); },
    shower: function () { return pic(p('M40 236L46 132L104 66', 0, K, 17) + p('M40 236L46 132L104 66', 0, '#c9d2e4', 8) + p('M96 34C108 14 134 20 140 36L186 92C164 88 112 122 98 142L78 76C74 54 84 40 96 34Z', '#f0705a', K, 5) + p('M120 142L112 170M142 124L140 156M166 108L172 138M188 104L202 130', 0, '#39a9dc', 7), '-20 6 230 248'); }
  };
  B.opt = function (k) { return OPT[k](); }; B.OPTN = { eraser: '橡皮擦', milk: '牛奶盒', fridge: '冰箱', lamp: '檯燈', dryer: '吹風機', shower: '蓮蓬頭' };
  function king(s, o) { return Object.assign({ s: s, GEAR: B.GEAR[s], svg: function (x) { return B.svg(s, x); }, face: function () { return B.svg(s, { real: true }); }, draw: function (m) { return '<svg class="kingv m-' + m + '" viewBox="196 -8 248 338" aria-hidden="true">' + B.svg(s).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>'; }, f: 'star', h: 3 + s * 8, sz: 1, tot: 20, belly: '' }, o); }
  B.KING = [
    king(0, { n: '暗暗大王', real: '橡皮擦', opts: ['milk', 'eraser', 'fridge'], a: 1, ch: '暗', cry: '我的披風！', hint: '信封黑黑的，寫著：<br>今天，我親自來。', mk: 'M20 12l12 12M32 12l-12 12M88 12l12 12M100 12l-12 12', t1: '我……我是橡皮擦啦。', t2: '以後我只吃寫錯的字！' }),
    king(1, { n: '閃閃大王', real: '檯燈', opts: ['dryer', 'shower', 'lamp'], a: 2, ch: '閃', cry: '我的帽子！', hint: '信封亮亮的，寫著：<br>今天，我親自來。', mk: 'M60 14l0 -16M30 16l-8 -13M90 16l8 -13', t1: '是我啦……你的檯燈。', t2: '以後我乖乖照著你寫字！' })
  ];
  root.Thief = B;
})(window);
