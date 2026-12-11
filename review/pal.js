/* =====================================================================
   夥伴：孩子自己選的角色（樣子、顏色、配件），陪她做每天的複習。
   - 存在複習紀錄 studyReviewV1 裡的 st.pal = { k 樣子, c 顏色, w { 部位: 配件 }, got { 看過的新配件 } }，備份會一起帶走。
   - 配件用努力換（完成幾天、打倒幾隻小怪物、記牢幾張、魔王塔打倒幾層），不看答對率，不抽獎，拿到了不會被收回。
   - 圖都是這裡自己畫的 SVG，不連到外面。review/ 和 g4/ 首頁都會載入這個檔。
   說明文件：docs/learning-design.md
   ===================================================================== */
(function (root) {
  'use strict';
  var KINDS = [['cat', '小貓'], ['bunny', '兔子'], ['bear', '小熊'], ['fox', '狐狸'], ['penguin', '企鵝'], ['dino', '小恐龍']];
  // [身體, 深色（線條）, 肚子]
  var COLORS = [['#ffb347', '#a85a12', '#fff1d6'], ['#ff8fab', '#b0456a', '#ffe6ee'], ['#7cc6ff', '#2a6aa3', '#e6f4ff'], ['#8fd98f', '#34803f', '#e8f9e5'], ['#c3a6ff', '#6447b8', '#f1eaff'], ['#ffe066', '#a37d00', '#fff9d9']];
  // 配件：[代號, 名稱, 部位, 看哪個數字, 要多少]。部位一樣的一次戴一個。
  var ITEMS = [
    ['bow', '蝴蝶結', 'head', 'days', 1],
    ['scarf', '圍巾', 'neck', 'days', 3],
    ['cape', '勇者披風', 'back', 'beat', 5],
    ['straw', '草帽', 'head', 'days', 7],
    ['glasses', '博士眼鏡', 'face', 'master', 20],
    ['grad', '小老師帽', 'head', 'quiz', 3],
    ['crown', '皇冠', 'head', 'floors', 1],
    ['wizard', '魔法帽', 'head', 'days', 14],
    ['wreath', '花環', 'head', 'days', 21],
    ['halo', '星星光環', 'head', 'days', 30]
  ];
  var UNIT = { days: ['做完', '天'], beat: ['打倒', '隻小怪物'], master: ['記牢', '張'], floors: ['魔王塔打倒', '層'], quiz: ['考爸媽', '次'] };
  var ITEM = {}; ITEMS.forEach(function (it) { ITEM[it[0]] = it; });

  // 樣子和顏色都沒選過時回傳 null
  function get(st) {
    var p = st && st.pal;
    if (!p || typeof p !== 'object') return null;
    if (!KINDS.some(function (k) { return k[0] === p.k; })) p.k = 'cat';
    if (!(p.c >= 0 && p.c < COLORS.length)) p.c = 0;
    if (!p.w || typeof p.w !== 'object') p.w = {};
    if (!p.got || typeof p.got !== 'object') p.got = {};
    return p;
  }
  function ensure(st) { if (!get(st)) st.pal = { k: 'cat', c: 0, w: {}, got: {} }; return get(st); }

  // 努力的數字：完成幾天、打倒幾隻小怪物、記牢幾張、魔王塔打倒幾層、考爸媽幾次（一天最多算一次，紀錄在 st.pq）
  function metrics(st) {
    var m = { days: 0, beat: (st && st.beat) || 0, master: 0, floors: 0, quiz: (st && st.pq && +st.pq.n) || 0 }, k;
    for (k in (st.days || {})) if (st.days[k] && st.days[k].fin) m.days++;
    for (k in (st.cards || {})) if (st.cards[k] && st.cards[k].b >= 4) m.master++;
    if (st.tw && st.tw.f) for (k in st.tw.f) if (st.tw.f[k] && st.tw.f[k].win) m.floors++;
    return m;
  }
  function unlocked(st) { var m = metrics(st), o = {}; ITEMS.forEach(function (it) { if (m[it[3]] >= it[4]) o[it[0]] = true; }); return o; }
  // 還差多少：{ id, name, left, text }；已經拿到回傳 null
  function need(st, id) {
    var it = ITEM[id], m = metrics(st); if (!it || m[it[3]] >= it[4]) return null;
    var u = UNIT[it[3]];
    return { id: id, name: it[1], left: it[4] - m[it[3]], text: u[0] + ' ' + it[4] + ' ' + u[1], more: (it[3] === 'floors' ? '在' : '再') + u[0] + ' ' + (it[4] - m[it[3]]) + ' ' + u[1] };
  }
  // 最快可以拿到的下一個配件（先看「完成幾天」的，因為每天都會前進）
  function next(st) {
    var best = null;
    ITEMS.forEach(function (it) { var n = need(st, it[0]); if (n && it[3] === 'days' && (!best || n.left < best.left)) best = n; });
    if (!best) ITEMS.forEach(function (it) { var n = need(st, it[0]); if (n && !best) best = n; });
    return best;
  }
  // 新拿到、還沒告訴她的配件
  function fresh(st) { var p = get(st), u = unlocked(st); return ITEMS.filter(function (it) { return u[it[0]] && !(p && p.got[it[0]]); }).map(function (it) { return { id: it[0], name: it[1] }; }); }
  function ack(st) { var p = ensure(st), u = unlocked(st), k; for (k in u) p.got[k] = 1; }
  // 戴上／拿下（同一個部位只戴一個）；沒拿到的不能戴
  function wear(st, id) {
    var p = ensure(st), it = ITEM[id]; if (!it || !unlocked(st)[id]) return false;
    if (p.w[it[2]] === id) delete p.w[it[2]]; else p.w[it[2]] = id;
    return true;
  }

  /* ---------------- 畫圖 ---------------- */
  function accBack(w, col) {
    return w.back === 'cape' ? '<path d="M-28 -2 Q-56 30 -46 44 Q0 36 46 44 Q56 30 28 -2Z" fill="#e5484d" stroke="#9c2a2e" stroke-width="2.2" stroke-linejoin="round"/>' : '';
  }
  function accFront(w) {
    var s = '';
    if (w.neck === 'scarf') s += '<path d="M-30 8 Q0 20 30 8 L31 17 Q0 29 -31 17Z" fill="#e5484d" stroke="#9c2a2e" stroke-width="2"/><path d="M14 18 L24 16 L27 36 L17 37Z" fill="#e5484d" stroke="#9c2a2e" stroke-width="2" stroke-linejoin="round"/><path d="M-20 15 l3 7 M-6 18 l1 7 M6 18 l-1 7" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round"/>';
    if (w.face === 'glasses') s += '<circle cx="-12" cy="-8" r="8.6" fill="#fff" fill-opacity=".35" stroke="#3a2f6b" stroke-width="2.4"/><circle cx="12" cy="-8" r="8.6" fill="#fff" fill-opacity=".35" stroke="#3a2f6b" stroke-width="2.4"/><path d="M-3.4 -8 L3.4 -8 M-20.6 -9 L-30 -13 M20.6 -9 L30 -13" stroke="#3a2f6b" stroke-width="2.4" stroke-linecap="round"/>';
    var h = w.head;
    if (h === 'bow') s += '<g transform="translate(17 -33) rotate(14)"><path d="M0 0 L-14 -9 L-14 9Z M0 0 L14 -9 L14 9Z" fill="#ff6b9a" stroke="#b0456a" stroke-width="2" stroke-linejoin="round"/><circle r="4.4" fill="#ff9ebd" stroke="#b0456a" stroke-width="2"/></g>';
    else if (h === 'straw') s += '<ellipse cx="0" cy="-31" rx="38" ry="8" fill="#f2d27a" stroke="#a37d00" stroke-width="2.2"/><path d="M-20 -32 Q-20 -54 0 -54 Q20 -54 20 -32Z" fill="#f7dd8f" stroke="#a37d00" stroke-width="2.2"/><path d="M-20 -36 Q0 -30 20 -36 L20 -31 Q0 -25 -20 -31Z" fill="#e5484d"/>';
    else if (h === 'grad') s += '<path d="M-15 -41 V-30 Q0 -23 15 -30 V-41Z" fill="#3a3f5c" stroke="#1f2238" stroke-width="2.2" stroke-linejoin="round"/><path d="M-30 -43 L0 -54 L30 -43 L0 -32Z" fill="#4a5078" stroke="#1f2238" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -43 L22 -40 V-28" fill="none" stroke="#ffd166" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 -28 h6 l1 8 h-8Z" fill="#ffd166" stroke="#c98a00" stroke-width="1.2" stroke-linejoin="round"/>';
    else if (h === 'crown') s += '<path d="M-17 -32 L-21 -52 L-9 -42 L0 -57 L9 -42 L21 -52 L17 -32Z" fill="#ffd166" stroke="#c98a00" stroke-width="2.2" stroke-linejoin="round"/><circle cx="0" cy="-39" r="3" fill="#e5484d"/><circle cx="-11" cy="-38" r="2" fill="#4d96ff"/><circle cx="11" cy="-38" r="2" fill="#4d96ff"/>';
    else if (h === 'wizard') s += '<path d="M-22 -30 Q-6 -52 8 -74 Q12 -50 22 -30Z" fill="#7b61ff" stroke="#3a2f6b" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="0" cy="-30" rx="32" ry="7" fill="#6447b8" stroke="#3a2f6b" stroke-width="2.2"/><path d="M2 -50 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6Z" fill="#ffd166"/><circle cx="-8" cy="-38" r="1.8" fill="#ffd166"/>';
    else if (h === 'wreath') { [-22, -11, 0, 11, 22].forEach(function (x, i) { var y = -33 - (2 - Math.abs(i - 2)) * 2.4, c = ['#ff8fab', '#ffd166', '#ff6b9a', '#ffd166', '#ff8fab'][i]; s += '<g transform="translate(' + x + ' ' + y + ')"><circle cx="0" cy="-3.4" r="3.2" fill="' + c + '"/><circle cx="3.2" cy="-1" r="3.2" fill="' + c + '"/><circle cx="2" cy="2.8" r="3.2" fill="' + c + '"/><circle cx="-2" cy="2.8" r="3.2" fill="' + c + '"/><circle cx="-3.2" cy="-1" r="3.2" fill="' + c + '"/><circle r="2.2" fill="#fff"/></g>'; }); s += '<path d="M-28 -30 q4 -3 8 0 M20 -30 q4 -3 8 0" stroke="#34803f" stroke-width="3" fill="none" stroke-linecap="round"/>'; }
    else if (h === 'halo') s += '<ellipse cx="0" cy="-50" rx="20" ry="5.5" fill="none" stroke="#ffd166" stroke-width="4"/><ellipse cx="0" cy="-50" rx="20" ry="5.5" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/><path d="M-30 -56 l1.4 2.8 3 .4 -2.2 2.2 .5 3 -2.7 -1.4 -2.7 1.4 .5 -3 -2.2 -2.2 3 -.4Z M30 -62 l1.4 2.8 3 .4 -2.2 2.2 .5 3 -2.7 -1.4 -2.7 1.4 .5 -3 -2.2 -2.2 3 -.4Z" fill="#ffd166"/>';
    return s;
  }
  /* 夥伴的圖（不含外面的 <svg>）。mood：'idle' 平常、'happy' 開心、'oops' 沒關係再來 */
  function inner(pal, mood) {
    var k = (pal && pal.k) || 'cat', C = COLORS[(pal && pal.c) || 0] || COLORS[0], col = C[0], dark = C[1], belly = C[2], w = (pal && pal.w) || {};
    var st = ' stroke="' + dark + '" stroke-width="2.4" stroke-linejoin="round"', happy = mood === 'happy', oops = mood === 'oops';
    var back = '', top = '', face = '', pink = '#ff9ebd';
    // 尾巴和耳朵
    if (k === 'cat') {
      back = '<path d="M28 30 Q54 32 46 6" fill="none" stroke="' + dark + '" stroke-width="11" stroke-linecap="round"/><path d="M28 30 Q54 32 46 6" fill="none" stroke="' + col + '" stroke-width="6.4" stroke-linecap="round"/>';
      top = '<path d="M-31 -18 L-31 -50 L-8 -33Z M31 -18 L31 -50 L8 -33Z" fill="' + col + '"' + st + '/><path d="M-27 -26 L-27 -41 L-16 -33Z M27 -26 L27 -41 L16 -33Z" fill="' + pink + '"/>';
      face = '<path d="M-24 0 L-38 -3 M-24 5 L-38 7 M24 0 L38 -3 M24 5 L38 7" stroke="' + dark + '" stroke-width="1.8" stroke-linecap="round"/><path d="M-2.4 -1.6 L2.4 -1.6 L0 1.4Z" fill="' + dark + '"/>';
    } else if (k === 'bunny') {
      back = '<circle cx="31" cy="30" r="8" fill="#fff"' + st + '/>';
      top = '<ellipse cx="-14" cy="-52" rx="8.5" ry="22" transform="rotate(-9 -14 -52)" fill="' + col + '"' + st + '/><ellipse cx="14" cy="-52" rx="8.5" ry="22" transform="rotate(9 14 -52)" fill="' + col + '"' + st + '/><ellipse cx="-14" cy="-52" rx="3.6" ry="14" transform="rotate(-9 -14 -52)" fill="' + pink + '"/><ellipse cx="14" cy="-52" rx="3.6" ry="14" transform="rotate(9 14 -52)" fill="' + pink + '"/>';
      face = '<path d="M-2.4 -1.6 L2.4 -1.6 L0 1.4Z" fill="' + pink + '"/>';
    } else if (k === 'bear') {
      top = '<circle cx="-25" cy="-30" r="11" fill="' + col + '"' + st + '/><circle cx="25" cy="-30" r="11" fill="' + col + '"' + st + '/><circle cx="-25" cy="-30" r="5" fill="' + belly + '"/><circle cx="25" cy="-30" r="5" fill="' + belly + '"/>';
      face = '<ellipse cx="0" cy="2.6" rx="11" ry="8" fill="' + belly + '"/><ellipse cx="0" cy="-1.4" rx="3.6" ry="2.6" fill="' + dark + '"/>';
    } else if (k === 'fox') {
      back = '<path d="M26 34 Q58 38 52 4 Q40 14 30 16Z" fill="' + col + '"' + st + '/><path d="M52 4 Q55 16 49 22 Q45 14 46 9Z" fill="#fff"/>';
      top = '<path d="M-32 -16 L-36 -56 L-6 -33Z M32 -16 L36 -56 L6 -33Z" fill="' + col + '"' + st + '/><path d="M-31 -40 L-36 -56 L-22 -45Z M31 -40 L36 -56 L22 -45Z" fill="' + dark + '"/>';
      face = '<path d="M-33 2 Q-18 -4 0 6 Q18 -4 33 2 Q30 24 0 26 Q-30 24 -33 2Z" fill="#fff" opacity=".9"/><ellipse cx="0" cy="-0.6" rx="3.2" ry="2.4" fill="' + dark + '"/>';
    } else if (k === 'penguin') {
      top = '';
      face = '<path d="M0 -24 Q-24 -30 -25 -4 Q-27 30 0 34 Q27 30 25 -4 Q24 -30 0 -24Z" fill="#fff"/><path d="M-5 -2 L5 -2 L0 5Z" fill="#ff9f1c" stroke="#b8651b" stroke-width="1.6" stroke-linejoin="round"/>';
    } else {
      back = '<path d="M26 32 Q56 40 54 16 Q44 24 32 18Z" fill="' + col + '"' + st + '/>';
      top = '<path d="M-17 -33 L-12 -48 L-6 -35Z M-6 -36 L0 -52 L6 -36Z M6 -35 L12 -48 L17 -33Z" fill="' + dark + '" stroke="' + dark + '" stroke-width="1.6" stroke-linejoin="round"/>';
      face = '<circle cx="-3" cy="-1" r="1.3" fill="' + dark + '"/><circle cx="3" cy="-1" r="1.3" fill="' + dark + '"/><circle cx="-22" cy="-22" r="2.6" fill="' + belly + '" opacity=".8"/><circle cx="20" cy="-25" r="2" fill="' + belly + '" opacity=".8"/><circle cx="24" cy="-16" r="1.6" fill="' + belly + '" opacity=".8"/>';
    }
    var eyes = happy ? '<path d="M-17 -7 Q-12 -14 -7 -7 M7 -7 Q12 -14 17 -7" stroke="#2b2d42" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : '<circle cx="-12" cy="-8" r="' + (oops ? 5 : 4.6) + '" fill="#2b2d42"/><circle cx="12" cy="-8" r="' + (oops ? 5 : 4.6) + '" fill="#2b2d42"/><circle cx="-10.4" cy="-9.8" r="1.6" fill="#fff"/><circle cx="13.6" cy="-9.8" r="1.6" fill="#fff"/>';
    var my = k === 'penguin' ? 8 : k === 'bear' ? 5 : 4;
    var mouth = k === 'penguin' ? '' : happy ? '<path d="M-6 ' + my + ' Q0 ' + (my + 10) + ' 6 ' + my + 'Z" fill="#7a2f3f"/>'
      : oops ? '<ellipse cx="0" cy="' + (my + 3) + '" rx="2.6" ry="3.2" fill="#7a2f3f"/>'
        : '<path d="M-5 ' + my + ' Q-2.5 ' + (my + 4) + ' 0 ' + my + ' Q2.5 ' + (my + 4) + ' 5 ' + my + '" stroke="#2b2d42" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    var arms = happy ? '<ellipse cx="-36" cy="-4" rx="6.5" ry="10" transform="rotate(28 -36 -4)" fill="' + col + '"' + st + '/><ellipse cx="36" cy="-4" rx="6.5" ry="10" transform="rotate(-28 36 -4)" fill="' + col + '"' + st + '/>'
      : '<ellipse cx="-33" cy="15" rx="6.5" ry="10" transform="rotate(18 -33 15)" fill="' + col + '"' + st + '/><ellipse cx="33" cy="15" rx="6.5" ry="10" transform="rotate(-18 33 15)" fill="' + col + '"' + st + '/>';
    var feet = k === 'penguin' ? '#ff9f1c' : dark;
    return accBack(w, col) + back + top + arms
      + '<ellipse cx="-13" cy="41" rx="10" ry="5" fill="' + feet + '"/><ellipse cx="13" cy="41" rx="10" ry="5" fill="' + feet + '"/>'
      + '<path d="M-32 26 Q-38 -34 0 -36 Q38 -34 32 26 Q32 41 0 41 Q-32 41 -32 26Z" fill="' + col + '"' + st + '/>'
      + (k === 'penguin' || k === 'fox' ? '' : '<ellipse cx="0" cy="22" rx="17" ry="14" fill="' + belly + '"/>')
      + '<path d="M-22 -24 Q-12 -31 -2 -30" stroke="#fff" stroke-width="3.4" fill="none" opacity=".45" stroke-linecap="round"/>'
      + face + '<ellipse cx="-22" cy="2" rx="5" ry="3.2" fill="' + pink + '" opacity=".6"/><ellipse cx="22" cy="2" rx="5" ry="3.2" fill="' + pink + '" opacity=".6"/>'
      + eyes + mouth + accFront(w);
  }
  var VB = [-60, -80, 120, 128];
  function svg(pal, size, mood) {
    return '<svg viewBox="' + VB.join(' ') + '" width="' + size + '" height="' + Math.round(size * VB[3] / VB[2]) + '" aria-hidden="true">' + inner(pal, mood) + '</svg>';
  }
  function kindName(pal) { var k = KINDS.filter(function (x) { return x[0] === (pal && pal.k); })[0]; return k ? k[1] : '夥伴'; }

  root.PAL = { KINDS: KINDS, COLORS: COLORS, ITEMS: ITEMS, get: get, ensure: ensure, metrics: metrics, unlocked: unlocked, need: need, next: next, fresh: fresh, ack: ack, wear: wear, inner: inner, svg: svg, kindName: kindName, VB: VB };
})(typeof window !== 'undefined' ? window : this);
