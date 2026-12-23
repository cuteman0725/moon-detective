/* =====================================================================
   字怪（SVG 角色）：長相由「被吃掉的字」決定，不是隨機的
     Mon.of(題目, 第幾格)   → 牠是誰 { key, n:名字, ch:字, bs:部首, tot:筆畫, f:哪一族, sz:大小, h:長相種子, belly:肚子裡的字 }
     Mon.svg(牠, 表情, { belly:'字', band:1～2, crown:true, wear:1～4, still:true, cls })  → SVG 字串
       wear：徒弟的打扮 1 綁布條、2 戴眼鏡、3 眼鏡加夾在耳朵上的鉛筆、4 畢業帽（字怪自己帶著 wear 也可以：boss.wear）。帶著 deco（SVG）、tf（transform）＝今天的打扮（spice.js 用）
     Mon.mood(元素, 表情)   換表情（身體不重畫）
     Mon.mask(牠, 種子)      → 蒙面的樣子（改錯字、選字、填充：長相會洩漏部首，所以交卷前都蒙面）
     Mon.jar(牠, 表情, opt) → 裝在瓶子裡
     Mon.FAM[f].name / .say     這一族叫什麼、長什麼樣子（圖鑑用）
   表情：idle chew sleep smirk scared hug chomp hit smug angry happy flat
   長相規則：部首 → 族（顏色＋特徵），筆畫數 → 大小，同一族裡用字的編碼決定牙齒、斑點、眼睛（同一個字永遠長一樣）
   數學的格子是「數字怪」、選擇題是「號碼怪」：每一種題目有自己的顏色、身體和頭飾。
   ===================================================================== */
(function (root) {
  'use strict';
  var M = {}, INK = '#2a1b3d', B = root.REVIEW_BANK;

  /* ---------- 誰是哪一族：b 身體、l 肚子、d 深色、body 身體形狀 ---------- */
  var FAM = M.FAM = {
    water: { name: '水族', say: '全身濕答答，走過的地方都有一灘水。', b: '#39a9dc', l: '#d3f3ff', d: '#1b6d9c', body: 'drop' },
    rain: { name: '雨族', say: '一朵會走路的雲，生氣就下雨。', b: '#8a97e6', l: '#e4e8ff', d: '#4a55a8', body: 'cloud' },
    fire: { name: '火族', say: '頭上一直冒火，靠近會覺得熱。', b: '#ff7b3a', l: '#ffe3ad', d: '#cf3a1a', body: 'round' },
    wood: { name: '木族', say: '頭上長樹枝，春天會發芽。', b: '#b9824a', l: '#f6ddb2', d: '#70451c', body: 'log' },
    grass: { name: '草族', say: '一頭亂草，喜歡曬太陽。', b: '#7cc548', l: '#eafabf', d: '#3c8424', body: 'pear' },
    grain: { name: '米族', say: '聞起來像剛煮好的飯。', b: '#f3bd3e', l: '#fff3c4', d: '#a86d0c', body: 'round' },
    hand: { name: '手族', say: '手特別多，什麼都想抓一把。', b: '#ff9a7d', l: '#ffe6da', d: '#c4523a', body: 'round' },
    mouth: { name: '嘴族', say: '嘴巴占了半張臉，話很多。', b: '#ea5c78', l: '#ffdbe1', d: '#96213f', body: 'pear' },
    eye: { name: '眼族', say: '一顆大眼睛，什麼都看得到。', b: '#9a7cf0', l: '#ebe3ff', d: '#5333ad', body: 'round' },
    heart: { name: '心族', say: '身體是一顆心，很容易感動。', b: '#ff74a6', l: '#ffdfeb', d: '#bf2f69', body: 'heart' },
    man: { name: '人族', say: '戴帽子、打領結，覺得自己很體面。', b: '#35b8a0', l: '#d0f8ed', d: '#12705d', body: 'pear' },
    girl: { name: '蝴蝶結族', say: '頭上的大蝴蝶結是牠的驕傲。', b: '#f58bc6', l: '#ffe4f3', d: '#a93a7c', body: 'round' },
    silk: { name: '線族', say: '一團毛線，跑一跑就會鬆掉。', b: '#c968d6', l: '#f7dcfa', d: '#7a2a88', body: 'round' },
    metal: { name: '鐵族', say: '穿著鐵殼，敲起來噹噹響。', b: '#9fb2c6', l: '#eef4fa', d: '#4b5f77', body: 'log' },
    earth: { name: '石族', say: '硬邦邦的，坐下來就像一顆石頭。', b: '#b4926f', l: '#f0dfca', d: '#6b4c33', body: 'rock' },
    walk: { name: '跑族', say: '穿著球鞋，停不下來。', b: '#5a80f7', l: '#dbe4ff', d: '#2a45ad', body: 'drop2' },
    beast: { name: '毛族', say: '有耳朵有尾巴，聽到筆的聲音會豎起來。', b: '#dd9355', l: '#ffe8cf', d: '#8a4a18', body: 'round' },
    bone: { name: '骨族', say: '頭上有一根骨頭，其實很怕冷。', b: '#e9dcc0', l: '#fffaf0', d: '#84704b', body: 'pear' },
    house: { name: '屋族', say: '把家背在頭上，走到哪住到哪。', b: '#f0a35c', l: '#ffecd3', d: '#a3521a', body: 'log' },
    star: { name: '怪怪族', say: '頭上有一顆星星，誰也猜不到牠在想什麼。', b: '#7a69e0', l: '#e4dfff', d: '#3f309c', body: 'pear' },
    mask: { name: '蒙面怪', say: '寫對才看得到牠是誰。', b: '#6f6786', l: '#dcd6ea', d: '#3b3352', body: 'pear' },
    num: { name: '數字族', say: '肚子裡裝著數字，頭上長著加號和乘號。', b: '#2bbd8f', l: '#eaffd8', d: '#0f6d52', body: 'log' }
  };
  var RAD = { water: '水冫', rain: '雨气', fire: '火日光赤黑', wood: '木竹片', grass: '艸生', grain: '禾米食麥黍豆酉艮甘', hand: '手又寸爪廾支攴鬥', mouth: '口言曰齒音', eye: '目見頁臣自', heart: '心', man: '人彳立士老儿父身', girl: '女子', silk: '糸衣巾革韋', metal: '金刀戈斤矢弓弋殳車网貝斗缶工', earth: '土石山阜里玉田谷', walk: '辵足行走止舛夂', beast: '犬虫馬羊羽隹鳥魚牛鹿鼠豕虍龍爪', bone: '骨肉歹疒血', house: '宀广戶門尸邑穴囗高' };
  /* 不是生字卡的字（改錯字、選字、自然、社會會考到）：部首在這裡查 */
  var MORE = { 水: '水氵渴漢活滿湖港溪沙源波溫游泳沖油凝冷涎清漬準決洋永海', 雨: '氣雷電', 火: '熱烘燃燒然熟營為黑', 日: '時昇星春暖曆易明晚早', 木: '槍東林桶果棵樓枝極校柱東樹業板李查木桔橘', 竹: '籍等筒節管', 艸: '菜茶葡萄草花落著萍苗', 禾: '種科稱秋穌', 米: '精糖粉', 食: '餅飯養', 酉: '酵醃醬', 手: '抓拼拖打捧排抬把攝折搭掌擺拍', 口: '少名叫只喝台同向右吃喜史和', 言: '辯訪誕讚識語詩說讀訴警記', 目: '相眸直省看盆', 見: '觀視覺', 頁: '頭題顏', 心: '感情慶愈怎念思慢', 人: '低位信便作借倍化代傳住保健今', 彳: '得徒後從', 女: '好奶媽始', 子: '季孩', 糸: '緩線級紅絡統', 衣: '裝複襪衫製', 巾: '常', 金: '針鏡錯鐘鈔', 刀: '到前劃利判', 戈: '戴成', 車: '載軍輩', 土: '城場地基塔增坡堂型', 山: '島嘉岸', 阜: '陽院防陵除', 田: '男界畫', 玉: '現理', 辵: '過達道遊運進還遇送遠邊途', 足: '跳路', 夂: '夏', 犬: '獨', 羊: '群', 虫: '蛇', 魚: '鰭', 犬2: '獅', 隹: '集雄', 馬: '騎', 肉: '腳能胃', 宀: '家宵客實守定寫', 广: '底度庭康', 門: '開關閉閩', 邑: '邵都部', 囗: '圓團固圖國四', 穴: '空突', 攴: '敢敗', 辛: '辨辦', 牛: '牽牆物牧', 月: '朗望月', 夕: '多夕夜', 瓜: '瓣' };
  var T = null, SPEC = { 辨: 'star', 辦: 'star', 辯: 'mouth', 瓣: 'grass', 朗: 'star', 月: 'star', 牆: 'wood', 牽: 'beast', 氣: 'rain', 著: 'grass' };
  function table() { // 字 → { bs, tot }
    if (T) return T; T = {}; Object.keys(MORE).forEach(function (r) { MORE[r].split('').forEach(function (c) { if (!T[c]) T[c] = { bs: r[0] }; }); });
    (B ? B.cards : []).forEach(function (c) { if (c.type === 'write') T[c.c] = { bs: c.bs, tot: c.tot, zy: c.zy, w: c.w, tx: c.tx }; }); return T;
  }
  M.info = function (c) { var t = table()[c] || {}, s = root.HW && root.HW.strokesOf(c); return { bs: t.bs || '', tot: t.tot || (s ? s.length : 9), zy: t.zy || '', w: t.w || [], tx: t.tx || '' }; };
  function famOf(c, bs) { if (SPEC[c]) return SPEC[c]; for (var k in RAD) if (bs && RAD[k].indexOf(bs) >= 0) return k; return 'star'; }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) >>> 0; return h; }
  /* 數學、自然、社會的怪用「考什麼」取名（不用答案取名）；肚子上畫的也是考什麼 */
  var TOPIC = { ma1: '大數', ma2: '乘法', ma3: '角度', ma4: '除法', ma5: '公里', ma6: '三角形', ma7: '小數', ma8: '算式', ma9: '分數', ma10: '圖表', na1: '月亮', na2: '水域', na3: '物質', na4: '聲光', so1: '地圖', so2: '找路', so3: '地形', so4: '氣候', so5: '人口', so6: '人口', so7: '飲食', so8: '服飾', so9: '語言', so10: '節慶', so11: '節日', so12: '禮俗', so13: '導覽' }, SIGN = { ma2: '×', ma4: '÷', ma3: '∠', ma6: '△', ma8: '( )', ma5: '公里', ma7: '0.', ma1: '萬', ma9: '½' };
  function unit(k) { var u = (B && B.units || []).filter(function (x) { return x.k === k; })[0]; return u ? u.name.replace(/^第.+?[課元]\s*/, '') : ''; }

  M.of = function (it, i) {
    var bx = it.boxes[i || 0], c = it.type === 'yin' ? it.c : it.type === 'fill' ? it.ans : bx.k === 'han' && !bx.isUnit ? bx.want : '', t, o;
    if (c) { t = M.info(c[0]); o = { key: 'c:' + c, n: c + '怪', ch: c, bs: t.bs, tot: t.tot, f: famOf(c[0], t.bs) }; o.belly = it.type === 'zi' ? it.zy : it.type === 'yin' ? c : '？'; }
    else if (it.type === 'num') { o = { key: 'n:' + it.id, n: (TOPIC[it.u] || '數字') + '怪', ch: SIGN[it.u] || '', bs: '', tot: 6 + Math.min(14, String(it.boxes[0].want).length * 3), f: 'num', un: it.label || unit(it.u) }; o.belly = bx.isUnit ? '單位' : SIGN[it.u] || ['＋', '－'][hash(it.id) % 2]; if (!o.ch) o.ch = o.belly; }
    else { o = { key: 'n:' + it.id, n: (TOPIC[it.u] || '選擇') + '怪', ch: '', bs: '', tot: 7, f: 'num', un: it.label || unit(it.u) }; o.belly = '？'; }
    o.u = it.u; o.h = hash(o.key); if (o.f === 'num') { o.col = NUMC[o.h % 6]; o.body = ['log', 'round', 'rock', 'pear'][(o.h >>> 3) % 4]; } o.sz = bx.isUnit ? 0.74 : 0.8 + Math.min(1, Math.max(0, (o.tot - 4) / 14)) * 0.2; return o;
  };

  var NUMC = ['#2bbd8f', '#f4a83d', '#58aaf2', '#ec6f8f', '#b18cf2', '#a6c93a'];
  var TINT = ['#6f6786', '#4f8296', '#a0647c', '#6b8a5a', '#a8784a', '#5c6bb0'], MB = ['pear', 'rock', 'cloud', 'log', 'drop', 'round'];
  M.mask = function (m, k) { return Object.assign({}, m, { n: '蒙面怪', f: 'mask', belly: '？', sz: 0.9, h: k * 3 + (k % 3 ? 1 : 2), col: TINT[k % 6], body: MB[(k * 5 + 1) % 6] }); };
  /* 自己指定族（首頁的群眾演員） */
  M.extra = function (c, f, n) { var o = { key: 'x:' + c, n: c + '怪', ch: c, bs: '', tot: n || 10, f: f, belly: c, h: hash(c), sz: 0.95 }; return o; };

  /* ---------- 身體 ---------- */
  var BODY = {
    round: 'M60 24C90 24 107 46 107 74C107 99 88 108 60 108C32 108 13 99 13 74C13 46 30 24 60 24Z',
    drop: 'M62 8C64 28 106 44 106 78C106 100 86 108 60 108C34 108 14 100 14 78C14 48 52 34 62 8Z',
    drop2: 'M50 20C82 14 104 40 107 68C110 98 90 108 62 108C34 108 14 100 13 76C12 48 26 25 50 20Z',
    pear: 'M60 20C82 20 88 42 96 62C110 86 102 108 60 108C18 108 10 86 24 62C32 42 38 20 60 20Z',
    log: 'M32 28C44 22 76 22 88 28C99 32 104 48 104 68C104 92 100 108 88 108L32 108C20 108 16 92 16 68C16 48 21 32 32 28Z',
    rock: 'M44 23L78 25L100 47L108 82L95 107L26 108L12 84L20 48Z',
    cloud: 'M32 50C28 28 56 18 68 32C86 22 104 38 98 56C114 64 112 94 94 98C86 112 66 110 60 104C50 112 32 110 26 98C8 94 8 64 22 60C20 54 26 50 32 50Z',
    heart: 'M60 34C68 14 106 16 108 50C109 78 84 94 60 109C36 94 11 78 12 50C14 16 52 14 60 34Z'
  };
  function p(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function c(x, y, r, f, s, w, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '"' : '') + (x2 || '') + '/>'; }
  function el(x, y, a, b, f, s, w, x2) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '"' : '') + (x2 || '') + '/>'; }

  /* 每一族的特徵：back 畫在身體後面、top 畫在身體前面 */
  function parts(s) {
    var F = FAM[s.f], v = s.h % 3, back = '', top = '', G = '#5cb53a', GD = '#2f7a1c';
    switch (s.f) {
      case 'water': back = el(60, 109, 50, 7, '#a9e2f7'); top = p('M30 100C30 108 34 113 34 116C34 121 26 121 26 116C26 112 30 108 30 100Z', '#8fdcfa', F.d, 2.5, ' class="mdrip"') + c(92, 58, 4, '#fff', 0, 0, ' opacity=".7"') + c(98, 70, 2.6, '#fff', 0, 0, ' opacity=".7"'); break;
      case 'rain': back = p('M30 104L25 116M60 108L56 119M90 104L86 116', 0, '#5a9be8', 5, ' class="mrain"'); break;
      case 'fire': back = '<g class="mflame">' + p('M24 48C10 26 28 22 28 4C42 10 46 18 48 26C52 14 58 6 66 -6C72 8 80 14 80 26C86 20 90 14 92 8C106 24 104 38 98 52Z', '#ff4a1f', INK, 4) + p('M38 44C32 30 42 28 44 20C50 26 52 32 54 34C56 24 62 18 66 10C70 22 76 26 76 36C80 34 82 30 84 26C90 36 88 42 84 48Z', '#ffc531') + '</g>'; break;
      case 'wood': back = p(v ? 'M50 30L44 8M44 16L32 8M74 30L84 6M81 14L94 14' : 'M60 30L60 4M60 16L74 6M60 20L46 12', 0, INK, 9) + p(v ? 'M50 30L44 8M44 16L32 8M74 30L84 6M81 14L94 14' : 'M60 30L60 4M60 16L74 6M60 20L46 12', 0, '#8a5a2b', 4.5) + leaf(v ? 30 : 76, v ? 4 : 2, 20) + leaf(v ? 88 : 60, v ? 2 : 0, -30) + leaf(v ? 97 : 43, v ? 14 : 9, 60); top = p('M26 60C30 58 30 66 26 66M94 78C89 76 89 86 95 85', 0, F.d, 3); break;
      case 'grass': back = p('M28 40C20 22 26 14 22 6C36 12 40 22 42 30C42 16 48 8 52 -2C60 10 62 18 62 26C66 14 74 8 80 2C82 14 80 22 78 30C86 22 94 20 100 16C100 30 94 38 90 44Z', G, INK, 4); if (v !== 1) back += flower(v ? 88 : 30, v ? 10 : 8, v ? '#ffd23e' : '#ff8fb5'); break;
      case 'grain': back = p('M62 30C60 14 68 4 82 2', 0, INK, 8) + p('M62 30C60 14 68 4 82 2', 0, '#c8921c', 4); [[66, 12, 40], [76, 14, 80], [74, 0, 10], [86, 8, 80], [88, -2, 50]].forEach(function (q) { back += '<g transform="translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[2] + ')">' + el(0, 0, 4.5, 8, '#ffe48a', INK, 3) + '</g>'; }); break;
      case 'hand': back = arm2(34, 30, -34) + arm2(86, 30, 34); if (v) back += arm2(60, 24, 0); break;
      case 'mouth': back = p('M36 28L30 8L50 24ZM84 28L90 8L70 24Z', F.d, INK, 4); break;
      case 'eye': back = p('M34 36L22 16M48 28L43 8M72 28L77 8M86 36L98 16', 0, INK, 6); break;
      case 'heart': back = p('M42 22C38 10 32 6 26 6M78 22C82 10 88 6 94 6', 0, INK, 4) + heart(24, 6) + heart(96, 6); break;
      case 'man': top = p('M36 26C36 4 84 4 84 26Z', F.d, INK, 4) + p('M26 27L94 27', 0, INK, 9) + p('M28 27L92 27', 0, F.d, 4) + p('M39 20L81 20', 0, '#ffd23e', 5) + ''; break;
      case 'girl': top = p('M60 22C46 4 30 4 30 18C30 34 48 32 60 22C72 32 90 34 90 18C90 4 74 4 60 22Z', v ? '#ffd23e' : '#ff4f86', INK, 4) + c(60, 21, 6.5, '#fff', INK, 3.5); break;
      case 'silk': top = '<g opacity=".55">' + p('M22 52C44 36 76 34 100 52M15 72C24 66 26 64 34 62M105 70C98 64 94 62 88 61M18 90C24 94 30 98 36 104M102 90C98 95 92 100 86 105', 0, F.d, 3.5) + '</g>'; back = p('M100 98C116 98 118 112 104 113C92 114 96 122 112 119', 0, INK, 7) + p('M100 98C116 98 118 112 104 113C92 114 96 122 112 119', 0, F.b, 3.4) + p('M46 28C40 10 30 12 32 2M74 28C80 10 90 12 88 2', 0, INK, 4); break;
      case 'metal': back = p('M34 34L22 8L48 26ZM86 34L98 8L72 26Z', '#dfe8f1', INK, 4) + (v ? p('M60 26L60 4', 0, INK, 7) + c(60, 3, 6, '#ff5c4d', INK, 3.5) : ''); top = [[25, 40], [95, 40], [25, 98], [95, 98]].map(function (q) { return c(q[0], q[1], 3, F.d); }).join(''); break;
      case 'earth': back = v ? p('M46 28L62 4L78 28Z', '#8fbf6a', INK, 4) + p('M56 13L62 4L68 13L62 16Z', '#fff') : p('M34 34L44 10L58 28L70 6L86 32Z', '#caa886', INK, 4); top = p('M22 62L32 66L28 76M98 84L90 90L96 97', 0, F.d, 3.2); break;
      case 'walk': back = p('M4 58L-6 58M2 74L-12 74M4 90L-6 90', 0, F.d, 4.5, ' class="mspeed"'); top = p('M26 34C50 24 74 24 98 42', 0, INK, 12) + p('M26 34C50 24 74 24 98 42', 0, '#ffd23e', 6); break;
      case 'beast': back = v === 1 ? p('M34 40C18 4 36 -6 46 30ZM86 40C102 4 84 -6 74 30Z', F.b, INK, 4) + p('M36 26C32 12 36 8 40 26ZM84 26C88 12 84 8 80 26Z', '#ffc9b0') : p('M22 44L20 10L50 28ZM98 44L100 10L70 28Z', F.b, INK, 4) + p('M29 34L28 20L40 28ZM91 34L92 20L80 28Z', '#ffc9b0'); back += p('M100 94C120 92 122 72 112 68', 0, INK, 12) + p('M100 94C120 92 122 72 112 68', 0, F.b, 5.5); top = p('M22 70L8 67M22 77L9 80M98 70L112 67M98 77L111 80', 0, INK, 2.6); break;
      case 'bone': back = '<g transform="rotate(' + (v ? -16 : 14) + ' 60 16)">' + p('M36 20C26 28 20 16 28 13C20 8 28 -3 37 7L83 7C92 -3 100 8 92 13C100 16 94 28 84 20Z', '#fff', INK, 4) + '</g>'; break;
      case 'house': top = p('M8 40L60 2L112 40L98 42L22 42Z', '#e4573d', INK, 4.5) + p('M34 32L60 13L86 32', 0, '#ff9b80', 3.5) + (v ? p('M84 6L84 20L95 27L95 6Z', '#a4442e', INK, 4) : ''); break;
      case 'mask': back = p('M92 50C108 40 112 50 104 56C114 60 110 72 94 62', INK, INK, 3); top = p('M24 46C40 38 80 38 96 46L99 64C80 72 40 72 21 64Z', INK) + p('M50 24C54 18 60 14 58 6M66 22C70 18 74 16 74 10', 0, INK, 4); break;
      case 'num': if ((s.h >>> 5) % 3 === 1) { top = '<g transform="rotate(' + (v * 7 - 7) + ' 60 20)">' + p('M26 30L60 -8L94 30Z', '#ffd23e', INK, 4.5) + p('M50 22L60 10L70 22Z', '#fffdf4', INK, 3) + p('M36 29L36 24M44 29L44 25M76 29L76 25M84 29L84 24', 0, INK, 2.4) + '</g>'; break; } // 三角板帽
        if ((s.h >>> 5) % 3 === 2) { back = p('M46 30L38 4M74 30L82 4', 0, INK, 5) + c(38, 2, 7, '#ff7f6a', INK, 3.6) + c(82, 2, 7, '#5fc7ff', INK, 3.6) + p('M52 10L68 10', 0, INK, 9) + p('M52 10L68 10', 0, '#ffd23e', 4.4); top = c(24, 84, 3, F.d) + c(96, 84, 3, F.d) + c(27, 94, 3, F.d) + c(93, 94, 3, F.d); break; } // 骰子點、減號觸角
        back = p('M34 32L28 14M86 32L92 14', 0, INK, 5) + '<g transform="translate(26 8)">' + p('M-8 0L8 0M0 -8L0 8', 0, INK, 10) + p('M-8 0L8 0M0 -8L0 8', 0, '#ffd23e', 5) + '</g><g transform="translate(94 8)">' + p('M-6 -6L6 6M6 -6L-6 6', 0, INK, 10) + p('M-6 -6L6 6M6 -6L-6 6', 0, '#ff7f6a', 5) + '</g>'; top = p('M17 58L25 58M16 68L28 68M16 78L25 78M17 88L28 88', 0, F.d, 3); break;
      default: back = p('M60 26C60 14 66 12 66 6', 0, INK, 5) + p('M66 -9L70 0L80 1L72 8L75 17L66 12L57 17L60 8L52 1L62 0Z', '#ffd23e', INK, 3.6);
    }
    return { back: back, top: top };
  }
  function leaf(x, y, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' + p('M0 9C-10 2 -8 -8 0 -12C8 -8 10 2 0 9Z', '#6cc644', INK, 3.4) + '</g>'; }
  function flower(x, y, f) { var h = '', i; for (i = 0; i < 5; i++) h += c((x + Math.cos(i * 1.257) * 7).toFixed(1), (y + Math.sin(i * 1.257) * 7).toFixed(1), 5.2, f, INK, 2.6); return h + c(x, y, 4.6, '#fff6c8', INK, 2.4); }
  function heart(x, y) { return '<g transform="translate(' + x + ' ' + y + ')">' + p('M0 -3C3 -11 14 -8 10 1C8 6 3 8 0 11C-3 8 -8 6 -10 1C-14 -8 -3 -11 0 -3Z', '#ff3f74', INK, 3.2) + '</g>'; }
  function arm2(x, y, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')">' + p('M0 6L0 -12', 0, INK, 11) + p('M0 6L0 -12', 0, '#ff9a7d', 5) + p('M-9 -14C-11 -24 -6 -26 -4 -20C-4 -30 3 -30 3 -20C6 -27 11 -23 8 -14C6 -6 -6 -6 -9 -14Z', '#ff9a7d', INK, 3.6) + '</g>'; }

  /* ---------- 臉 ---------- */
  function eye(x, y, r, m, F, side) {
    var pr = r * 0.52, w;
    if (m === 'hit' || m === 'flat') { w = r * 0.62; return p('M' + (x - w) + ' ' + (y - w) + 'L' + (x + w) + ' ' + (y + w) + 'M' + (x + w) + ' ' + (y - w) + 'L' + (x - w) + ' ' + (y + w), 0, INK, 5); }
    if (m === 'sleep') return p('M' + (x - r * 0.8) + ' ' + y + 'Q' + x + ' ' + (y + r * 0.8) + ' ' + (x + r * 0.8) + ' ' + y, 0, INK, 4.4);
    if (m === 'happy') return p('M' + (x - r * 0.8) + ' ' + (y + r * 0.3) + 'Q' + x + ' ' + (y - r) + ' ' + (x + r * 0.8) + ' ' + (y + r * 0.3), 0, INK, 5);
    if (m === 'scared') { r *= 1.12; pr = r * 0.3; }
    var h = '<g class="meye">' + c(x, y, r.toFixed(1), '#fff', INK, 3.6) + '<g class="mpup' + (m === 'hug' ? ' roll' : '') + '">' + c(x, y + (m === 'scared' ? 0 : 1), pr.toFixed(1), INK) + c((x - pr * 0.35).toFixed(1), (y - pr * 0.3).toFixed(1), (pr * 0.36).toFixed(1), '#fff') + '</g></g>';
    if (m === 'smug' || m === 'smirk') h += p('M' + (x - r - 1) + ' ' + (y - 1) + 'A' + (r + 1) + ' ' + (r + 1) + ' 0 0 1 ' + (x + r + 1) + ' ' + (y - 1) + 'Z', F.b, INK, 3.6);
    if (m === 'angry' || m === 'chomp') h += p('M' + (x - side * (r + 3)) + ' ' + (y - r - 4) + 'L' + (x + side * (r + 1)) + ' ' + (y - r * 0.35), 0, INK, 6);
    if (m === 'scared') h += p('M' + (x + side * -(r + 1)) + ' ' + (y - r - 1) + 'L' + (x + side * (r - 2)) + ' ' + (y - r - 6), 0, INK, 4);
    return h;
  }
  function face(s, m) {
    var F = s.col ? { b: s.col, d: FAM[s.f].d } : FAM[s.f], big = s.f === 'eye', hy = s.f === 'house' ? 5 : 0, ey = 54 + hy, h = '', fang = s.h % 2 ? 'M49 0L53 9L57 0' : 'M63 0L67 9L71 0', my = 72 + hy + (s.f === 'mouth' ? 2 : 0);
    if (big) h += eye(60, 50, 20, m, F, 1); else if (s.h % 7 === 3 && s.f !== 'house') h += eye(38, ey + 2, 8.5, m, F, 1) + eye(60, ey - 8, 10, m, F, 0.01) + eye(82, ey + 2, 8.5, m, F, -1); else { var d = 16 + s.h % 3, r = 10 + (s.h >>> 3) % 3; h += eye(60 - d, ey, r, m, F, 1) + eye(60 + d, ey, r, m, F, -1); }
    if (!big && m !== 'hit') h += el(27 + (s.h % 3), my - 2, 6, 4, '#ff7a90', 0, 0, ' opacity=".45"') + el(93 - (s.h % 3), my - 2, 6, 4, '#ff7a90', 0, 0, ' opacity=".45"');
    var wide = s.f === 'mouth' ? 1.5 : 1; h += '<g transform="translate(60 ' + (big ? my + 4 : my) + ') scale(' + wide + ' 1) translate(-60 0)">';
    if (m === 'chew') h += '<g class="mchew">' + el(60, 2, 9, 5, '#7c1f3c', INK, 3.6) + '</g>';
    else if (m === 'chomp') h += p('M32 -5C40 -10 80 -10 88 -5C92 22 78 34 60 34C42 34 28 22 32 -5Z', '#7c1f3c', INK, 4) + p('M36 -5L43 6L50 -7L57 5L64 -7L71 5L78 -7L84 -4Z', '#fff', INK, 2.4) + el(60, 24, 13, 7, '#ff7a90');
    else if (m === 'hit' || m === 'flat') h += el(60, 6, 9, 8, '#7c1f3c', INK, 3.6) + p('M60 8C58 18 70 20 69 10', '#ff7a90', INK, 2.6);
    else if (m === 'scared') h += p('M46 5Q50 0 54 5T62 5T70 5T75 4', 0, INK, 4);
    else if (m === 'hug') h += p('M50 3Q60 -3 70 3', 0, INK, 4.2);
    else if (m === 'smug' || m === 'smirk') h += p('M42 -2C50 4 70 4 80 -5C78 12 66 16 58 15C48 14 43 6 42 -2Z', '#fff', INK, 3.8) + p('M54 2L54 14M66 1L66 14', 0, INK, 2.4);
    else if (m === 'angry') h += p('M42 8L48 1L54 8L60 1L66 8L72 1L78 8', 0, INK, 4);
    else if (m === 'happy') h += p('M46 -2C50 14 70 14 74 -2Z', '#7c1f3c', INK, 4) + el(60, 7, 6, 3, '#ff7a90');
    else if (m === 'sleep') h += el(60, 3, 5, 4, '#7c1f3c', INK, 3) + '<text class="mzz" x="88" y="-34" font-size="20" font-weight="900" fill="' + F.d + '">z</text>';
    else h += p('M46 0Q60 12 74 0', 0, INK, 4) + p(fang.replace(/0L/g, (s.h % 2 ? 3 : 3) + 'L').replace(/0$/, '3'), '#fff', INK, 2.6);
    if (m === 'scared' || m === 'hug') h += p('M101 26C107 34 108 40 102 41C96 41 96 34 101 26Z', '#8fdcfa', INK, 2.4, ' class="msweat"');
    return h + '</g>';
  }
  M.crown = '<g class="mcrown"><path d="M34 14L30 -14L46 -2L60 -20L74 -2L90 -14L86 14Z" fill="#ffd23e" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/><path d="M36 8L84 8" stroke="#e59a12" stroke-width="5"/><circle cx="60" cy="-1" r="4.5" fill="#ff4f6d" stroke="' + INK + '" stroke-width="2.6"/></g>';
  function bandaid(x, y, r, k) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (k || 1) + ')"><rect x="-17" y="-7" width="34" height="14" rx="7" fill="#ffdcb0" stroke="' + INK + '" stroke-width="3"/><rect x="-6" y="-7" width="12" height="14" fill="#f3b77e"/><circle cx="-2" cy="-2" r="1.2" fill="' + INK + '"/><circle cx="3" cy="2.5" r="1.2" fill="' + INK + '"/></g>'; }

  /* 徒弟的打扮（teach.js）：每來上一次課多一樣 */
  M.wear = function (s, n) {
    var hy = s.f === 'house' ? 5 : 0, ey = 54 + hy, d = 16 + s.h % 3, r = 14 + (s.h >>> 3) % 3, E = s.f === 'eye' ? [[60, 50, 24]] : s.h % 7 === 3 && s.f !== 'house' ? [[38, ey + 2, 12], [60, ey - 8, 13], [82, ey + 2, 12]] : [[60 - d, ey, r], [60 + d, ey, r]], h = '', a = E[0], z = E[E.length - 1];
    if (n === 1) h += p('M98 37L116 27M99 39L118 41', 0, INK, 9) + p('M98 37L116 27M99 39L118 41', 0, '#fff', 4.4) + p('M22 39C42 27 78 27 99 38', 0, INK, 14) + p('M22 39C42 27 78 27 99 38', 0, '#fff', 8) + c(60, 30.5, 4.6, '#e8372c');
    if (n >= 2) h += p('M' + (a[0] - a[2]) + ' ' + a[1] + 'L' + (a[0] - a[2] - 8) + ' ' + (a[1] - 5) + 'M' + (z[0] + z[2]) + ' ' + z[1] + 'L' + (z[0] + z[2] + 8) + ' ' + (z[1] - 5) + (E.length > 1 ? 'M' + (a[0] + a[2] - 1) + ' ' + (a[1] - 2) + 'Q60 ' + (a[1] - 8) + ' ' + (z[0] - z[2] + 1) + ' ' + (z[1] - 2) : ''), 0, INK, 4.4) + E.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="rgba(190,230,255,.26)" stroke="' + INK + '" stroke-width="4.6"/>' + p('M' + (q[0] - q[2] * 0.5) + ' ' + (q[1] - q[2] * 0.35) + 'l' + q[2] * 0.36 + ' ' + -q[2] * 0.3, 0, '#fff', 3); }).join('');
    if (n === 3) h += '<g transform="translate(93 27) rotate(28)">' + p('M-5 -27L5 -27L5 10L0 21L-5 10Z', '#ffc93c', INK, 3.6) + p('M-5 -27L5 -27L5 -19L-5 -19Z', '#ff8fa8', INK, 3) + p('M-1.5 17L0 21L1.5 17Z', INK) + '</g>';
    if (n >= 4) h += p('M34 14L34 30C48 38 72 38 86 30L86 14Z', '#2f3f78', INK, 4.4) + p('M60 -14L110 5L60 24L10 5Z', '#3f56a6', INK, 4.6) + '<g class="mtas">' + p('M60 5L100 10L100 30', 0, INK, 6.5) + p('M60 5L100 10L100 30', 0, '#ffd23e', 3) + p('M95 29L105 29L107 43L93 43Z', '#ffd23e', INK, 3.2) + '</g>' + c(60, 5, 3.4, '#ffd23e', INK, 2.4);
    return '<g class="mwear">' + h + '</g>';
  };

  M.svg = function (s, m, o) {
    if (s.draw) return s.draw(m || 'idle', o || {}); // 自己會畫自己的（被綁住的隊員、大魔王）
    o = o || {}; m = m || 'idle'; var F = s.col ? Object.assign({}, FAM[s.f], { b: s.col }) : FAM[s.f], q = parts(s), z = s.sz || 1, b = o.belly == null ? s.belly || '' : o.belly, n = b.length, fs = n <= 1 ? 27 : n === 2 ? 22 : n === 3 ? 18 : 14, shoes = s.f === 'walk', hb = s.f === 'heart' ? -9 : 0;
    var feet = shoes ? p('M26 112C26 102 44 100 48 108L52 112C52 118 26 118 26 112ZM68 112C68 102 86 100 90 108L94 112C94 118 68 118 68 112Z', '#ff5c4d', INK, 3.6) + p('M28 115L50 115M70 115L92 115', 0, '#fff', 2.6) : el(42, 110, 11, 6.5, F.d, INK, 3.6) + el(78, 110, 11, 6.5, F.d, INK, 3.6);
    var arms = p('M17 76C7 78 4 88 9 93', 0, INK, 11) + p('M17 76C7 78 4 88 9 93', 0, F.b, 4.6) + p('M103 76C113 78 116 88 111 93', 0, INK, 11) + p('M103 76C113 78 116 88 111 93', 0, F.b, 4.6);
    var spots = s.h % 5 === 1 && s.f !== 'silk' ? c(88, 40, 4.5, F.d, 0, 0, ' opacity=".35"') + c(97, 53, 3, F.d, 0, 0, ' opacity=".35"') + c(27, 45, 3.6, F.d, 0, 0, ' opacity=".35"') : '';
    return '<svg class="mon m-' + m + (o.still ? ' still' : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="-6 -24 132 146" style="--d:-' + (s.h % 40) / 10 + 's" data-m="' + m + '" aria-hidden="true"><g transform="translate(60 116) scale(' + z.toFixed(3) + ') translate(-60 -116)' + (s.tf ? ' ' + s.tf : '') /* 今天倒著站、縮水 */ + '"><g class="mb">' + arms + feet + q.back + p(BODY[s.body || F.body], F.b, INK, 4.6) + p('M30 50C33 40 40 34 48 32', 0, '#fff', 6, ' opacity=".5"') + spots + (b ? el(60, 91 + hb, 27, 14.5, F.l, F.d, 2.2, ' class="mbelly"') + '<text class="mbt" x="60" y="' + (91 + hb + fs * 0.35).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" fill="' + INK + '">' + b + '</text>' : el(60, 92 + hb, 23, 11, F.l, 0, 0, ' opacity=".55"')) + q.top + '<g class="mf" data-s="' + s.f + ',' + s.h + ',' + (s.col || '') + '">' + face(s, m) + '</g>' + (o.band ? bandaid(84, 36, 32) + (o.band > 1 ? bandaid(32, 84, -28, 0.9) : '') : '') + (o.wear || o.wear !== 0 && s.wear ? M.wear(s, o.wear || s.wear) : '') + (s.deco ? '<g class="mdeco">' + s.deco + '</g>' : '') /* 頭目今天的打扮（spice.js），皇冠也畫在裡面 */ + (o.crown && !s.deco && !((o.wear || s.wear) >= 4) ? '<g transform="translate(0 ' + (s.f === 'house' ? -6 : s.f === 'fire' || s.f === 'grass' ? 12 : 8) + ')">' + M.crown + '</g>' : '') + '</g></g></svg>';
  };
  M.mood = function (e, m) {
    var v = e && (e.matches && e.matches('svg.mon') ? e : e.querySelector('svg.mon')); if (!v || v.getAttribute('data-m') === m) return; var f = v.querySelector('.mf'), a = f.getAttribute('data-s').split(',');
    f.innerHTML = face({ f: a[0], h: +a[1], col: a[2] }, m); v.classList.remove('m-' + v.getAttribute('data-m')); v.classList.add('m-' + m); v.setAttribute('data-m', m);
  };
  M.jar = function (s, m, o) { o = o || {}; return '<span class="jar' + (o.cls ? ' ' + o.cls : '') + '"><i class="cork"></i><i class="glass">' + M.svg(s, m || 'idle', o) + '</i></span>'; };
  M.color = function (s) { return s.col || FAM[s.f].b; };
  root.Mon = M;
})(window);
