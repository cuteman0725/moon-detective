/* =====================================================================
   每天一個「咦？」（外掛，樣子在 spice.css；放在 modes.js 後面、alive.js 前面）。沒有新的玩法，只決定「今天上哪一道」，再藏一點好笑的事。

   一、今天上哪一道：看孩子這幾天的紀錄，從上往下，第一個符合的就是（不是抽的，RULE 那張表）
       代號      什麼時候                                   看得到什麼                         今天的考卷（第一張）
       first     第一天                                     頭目的皇冠標籤沒剪                 照輪流
       welcome   隔了 3 天以上才來（中間兩天沒來）          桌上掛「歡迎光臨」，臨掛反了       國語抓錯字、數學直式，頭目搗蛋
       silly     上次有一張不到 75 分，或錯 4 題以上        頭目把內褲戴在頭上                 國語生字簿、數學小考卷，頭目搗蛋
       expert    最近兩個寫考卷的日子，每一張都 90 分以上   桌燈暗一下，頭目舉白旗             國語聽寫、數學應用題，貼星星
       party     今天這張是第 10、20、30、50、100 張        頭目綁著寫了數字的氣球             國語小考卷、數學小考卷，翻背面
       quilt     快忘記的隊員（在睡的）有 6 個以上          整張紙被大棉被蓋住，隊長拉開       國語生字簿、數學直式，貼星星
       swap      最近三張都是同一科                         另一科的字怪等到結蜘蛛網           照輪流
       double    上次那天寫了兩張以上                       頭目頭上放冰袋                     國語抓錯字、數學直式，貼星星
       rise      上次比同一科的前一張多 10 分以上           頭目搬梯子來追                     貼星星
       fixed     上次有錯，全部訂正好（補到 100 分）        頭目氣到沒睡，黑眼圈配咖啡         照輪流
       rain、plant、flip、tiny   都不是的日子，照順序輪     只有他在下雨、裝成盆栽、倒著站、洗澡縮水   照輪流
       同一道三天內不會再上（welcome 除外）。決定好以後一整天都一樣，頭目穿著它進考卷、進決戰。
       孩子自己換的考卷、大考、昨天收尾說好的開場，都比這張表優先；上一張同一科剛寫過的那種也不會連著來。
   二、12 件藏起來的事（EGG）：第一次發現，標題列跳一張小紙條；收在「隊員名冊 → 發現」。發現過一件以後，那一頁每天給一個線索（h：在哪裡，不說會怎樣）
       都不碰格子、不碰紀錄、不擋手指；寫考卷的時候，紙條只出現在標題列。
   三、特別的日子（DAY，照日期）：考卷下面吊一塊小板子，放那天的東西。沒有宗教、政治的節日
   所有的演出都在 .spcFx（手指點得穿），最多 3 秒，點任何地方就馬上結束，那一下照樣會按到按鈕。

   存在 paperV1 的 spice：{ day: [[第幾天, 哪一道], …最近 8 天], u 輪到第幾個（都不是的日子）, egg: { 代號: 哪天發現 }, look 看過幾件 }
   給別的檔案問的：Spice.turn('paper') 今天想上哪種花樣（daily.js）　Spice.kind(科目) 今天想發哪種考卷（kinds.js）　Spice.today() 今天是哪一道
   試玩用：Spice.force = { day: 'silly', date: '1/1' }，再 Game.home()；Spice.found('nose') 當作發現了；Spice.page() 打開那一頁（要先發現過一件）；Spice.why() 看今天為什麼是這一道
   ===================================================================== */
(function (root) {
  'use strict';
  var G = root.Game, F = FX, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', U = root.Spice = { force: {} }, D = G.store.spice = G.store.spice || { day: [], u: 0, egg: {}, look: 0 };
  function p(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s === 0 ? '' : ' stroke="' + (s || INK) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"') + (x || '') + '/>'; }
  function c(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w ? ' stroke="' + INK + '" stroke-width="' + w + '"' : '') + '/>'; }
  function tx(x, y, s, t, f, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="900" text-anchor="middle" fill="' + (f || INK) + '"' + (a || '') + '>' + t + '</text>'; }
  function svg(vb, h, a) { return '<svg viewBox="' + vb + '" aria-hidden="true"' + (a || '') + '>' + h + '</svg>'; }
  function wait(ms) { return F.wait(F.calm ? 30 : ms); }

  /* ---------- 頭目今天的打扮（畫在字怪的座標裡，跟著他進考卷、進決戰） ---------- */
  var CROWN = '<g transform="translate(0 8)">' + Mon.crown + '</g>';
  var WEAR = {
    tag: { d: CROWN + p('M88 -2Q104 -4 108 10', 0, INK, 3) + '<g transform="rotate(14 116 26)">' + p('M96 20L106 6H138V44H96Z', '#fffdf4', INK, 4) + c(108, 15, 2.8, INK) + tx(117, 38, 18, '9元', '#e0312c') + '</g>' },
    hat: { d: p('M36 27Q60 38 84 25L62 -30Z', '#ff5f8a', INK, 4.6) + p('M43 10Q60 18 77 9M51 -9Q61 -5 69 -11', 0, '#ffe14d', 6) + c(62, -31, 8.5, '#ffe14d', 4) + p('M72 80Q92 74 104 82Q118 90 112 98Q104 102 104 94Q106 88 114 92', 0, INK, 10) + p('M72 80Q92 74 104 82Q118 90 112 98Q104 102 104 94Q106 88 114 92', 0, '#4ec3ff', 4.5) },
    pants: { d: p('M16 43L7 6L25 1Q46 14 47 -17H73Q74 14 95 1L113 6L104 43Q60 28 16 43Z', '#fffdf4', INK, 4.8) + p('M25 1Q46 14 47 -17M73 -17Q74 14 95 1', 0, '#ff5f8a', 6) + p('M25 1Q46 14 47 -17M73 -17Q74 14 95 1', 0, INK, 2) + [[24, 24], [42, 18], [60, -2], [60, 19], [78, 18], [96, 24]].map(function (a) { return c(a[0], a[1], 4.6, '#4ec3ff'); }).join('') + p('M16 43Q60 28 104 43L102 33Q60 17 18 33Z', '#ff9db8', INK, 4) },
    flag: { d: CROWN + p('M8 100L-4 -8', 0, INK, 9) + p('M8 100L-4 -8', 0, '#c98f57', 4) + p('M-3 -6Q-20 -15 -34 -5T-60 -6L-56 34Q-42 42 -28 33T1 34Z', '#fff', INK, 4.6) },
    cap: { d: p('M24 36Q26 -10 66 -14Q104 -12 112 24Q116 36 110 42Q104 30 96 34Q60 24 24 36Z', '#7a69e0', INK, 4.8) + p('M22 40Q60 24 98 40', 0, INK, 15) + p('M22 40Q60 24 98 40', 0, '#fff', 8) + c(110, 46, 9, '#fff', 4) + '<g transform="rotate(-10 8 92)">' + p('M-16 74Q8 68 30 74Q34 92 30 110Q8 116 -16 110Q-20 92 -16 74Z', '#dff1ff', INK, 4.4) + p('M-6 84L4 86', 0, '#8fbfe6', 4) + '</g>' },
    ice: { d: p('M32 22Q26 -8 52 -14L50 -24H70L68 -14Q94 -8 88 22Q60 34 32 22Z', '#8fdcfa', INK, 4.8) + p('M48 -14H72', 0, INK, 6) + p('M46 4L54 12M66 -2L74 8M58 16L64 10', 0, '#fff', 5) + '<g transform="rotate(-30 32 86)">' + p('M16 80H48V94H16Z', '#ffdcb0', INK, 3.4) + p('M27 80H37V94H27Z', '#f3b77e', 0) + '</g>' },
    ladder: { d: CROWN + '<g transform="translate(-134 0) rotate(-8 126 60)">' + ['#c98f57'].map(function (k) { var a = 'M112 118V-22M142 118V-22M112 100H142M112 76H142M112 52H142M112 28H142M112 4H142'; return p(a, 0, INK, 12) + p(a, 0, k, 5.5); }).join('') + '</g>' },
    tired: { d: CROWN, f: function (n, o) { var d = 16 + o.h % 3, E = o.f === 'eye' ? [[60, 50, 20]] : o.h % 7 === 3 ? [[38, 56, 9], [60, 46, 10], [82, 56, 9]] : [[60 - d, 54, 11], [60 + d, 54, 11]]; return CROWN + E.map(function (e) { return p('M' + (e[0] - e[2]) + ' ' + (e[1] + e[2] * 0.6) + 'Q' + e[0] + ' ' + (e[1] + e[2] * 1.5) + ' ' + (e[0] + e[2]) + ' ' + (e[1] + e[2] * 0.6) + 'Q' + e[0] + ' ' + (e[1] + e[2] * 2.7) + ' ' + (e[0] - e[2]) + ' ' + (e[1] + e[2] * 0.6) + 'Z', '#4b3a86', 0); }).join('') + '<g transform="translate(108 74)">' + p('M0 6H26V26Q26 34 18 34H8Q0 34 0 26Z', '#fff', INK, 4.4) + p('M26 12Q38 12 36 21Q34 27 26 26', 0, INK, 4.4) + p('M3 12H23', 0, '#7a4b2a', 6) + p('M8 -3Q4 -10 9 -16M18 -3Q14 -10 19 -16', 0, '#cfc3f2', 4) + '</g>'; } },
    rain: { d: '<g transform="translate(2 38)">' + p('M20 -34Q4 -36 8 -50Q12 -62 28 -58Q36 -76 56 -70Q72 -82 86 -66Q108 -68 108 -50Q108 -34 92 -34Z', '#aab4e8', INK, 4.8) + p('M46 -50l5 4M74 -50l-5 4M56 -42Q60 -46 64 -42', 0, INK, 3.4) + '</g>' + p('M20 14l-6 20M104 14l-6 20M36 14l-3 10M88 14l-3 10M8 46l-5 16M116 46l-5 16', 0, '#5cc4f4', 5, ' class="mrain" style="stroke-dasharray:none"') },
    plant: { d: p('M60 94Q56 66 60 40', 0, '#2f7a1c', 6) + p('M56 98Q12 94 6 46Q44 46 56 98Z', '#6cc04a', INK, 4.6) + p('M64 98Q108 94 114 46Q76 46 64 98Z', '#6cc04a', INK, 4.6) + p('M50 88Q30 74 20 58M70 88Q90 74 100 58', 0, '#2f7a1c', 3.6) + p('M58 30Q30 26 32 -8Q60 -2 58 30ZM62 30Q92 24 88 -12Q60 -4 62 30Z', '#8bd663', INK, 4.4) + p('M30 92H90L82 124H38Z', '#e0793a', INK, 4.8) + p('M25 88H95V100H25Z', '#f09a5a', INK, 4.6) },
    tiny: { d: '<g transform="translate(60 44) scale(1.7) translate(-60 -12)">' + Mon.crown + '</g>', tf: 'translate(60 116) scale(.5) translate(-60 -116)' },
    flip: { d: CROWN, tf: 'rotate(180 60 52)' },
    ball: { d: CROWN, f: function (n) { return CROWN + p('M111 92Q122 60 112 22', 0, INK, 3.4) + p('M112 22L105 30H119Z', '#ff7f6a', INK, 3.6) + p('M112 22C82 6 84 -40 112 -40S142 6 112 22Z', '#ff7f6a', INK, 4.6) + p('M97 -20Q100 -29 107 -31', 0, '#fff', 5) + tx(113, 1, 24, n, '#fff'); } }
  };

  /* ---------- 今天上哪一道 ---------- */
  /* f＝紀錄算出來的事：gap 隔幾天、last 上次那天的考卷、pre 再上一個日子的、h 今天以前全部的考卷、naps 在睡的隊員、no 今天這張是第幾張 */
  function facts() {
    var t = SRS.dayNum(), h = G.store.hist.filter(function (x) { return x.d < t; }), z = h[h.length - 1], l = z ? h.filter(function (x) { return x.d === z.d; }) : [], b = h[h.length - l.length - 1];
    return { h: h, z: z, gap: z ? t - z.d : 0, last: l, pre: b ? h.filter(function (x) { return x.d === b.d; }) : [], naps: G.st ? G.team().filter(G.napping).length : 0, no: h.length + 1 };
  }
  function good(l) { return l.length > 0 && l.every(function (x) { return x.score >= 90; }); }
  function prevSame(f) { return f.h.slice(0, -1).filter(function (x) { return x.s === f.z.s; }).pop(); }
  /* k 代號、w 頭目穿什麼、on 什麼時候、hi 隊長說的、tap 點頭目他說的、turn 考卷的花樣、cn／ma 哪一種考卷、go 進場的演出 */
  var RULE = [
    { k: 'first', w: 'tag', on: function (f) { return !f.z; }, hi: '咦？他的皇冠，<br>標籤沒剪！', tap: '不要看！<br>我昨天剛買的。' },
    { k: 'welcome', w: 'hat', on: function (f) { return f.gap >= 3; }, hi: '歡迎光臨！<br>啊，「臨」掛反了。', tap: '我、我只是<br>來吃蛋糕的！', turn: 'prank', cn: 'gai', ma: 'col', go: welcome },
    { k: 'silly', w: 'pants', on: function (f) { return f.last.some(function (x) { return x.score < 75 || (x.bad || []).length > 3; }); }, hi: '噗！他把內褲<br>當成帽子了！', tap: '這是最新款的<br>帽子，好嗎！', turn: 'prank', cn: 'book', ma: 'quiz' },
    { k: 'expert', w: 'flag', on: function (f) { return good(f.last) && good(f.pre); }, hi: '他聽說你最近很強，<br>連白旗都帶來了。', tap: '先說好，<br>不要打臉。', turn: 'star', cn: 'listen', ma: 'word', go: dark },
    { k: 'party', w: 'ball', on: function (f) { return [10, 20, 30, 50, 100].indexOf(f.no) >= 0; }, hi: function (f) { return '今天這張，<br>是第 ' + f.no + ' 張！'; }, tap: '氣球是撿到的，<br>不是幫你慶祝。', turn: 'flip', cn: 'quiz', ma: 'quiz' },
    { k: 'quilt', w: 'cap', on: function (f) { return f.naps >= 6; }, hi: '呼，好重！<br>睡覺的人太多了。', tap: '呼……嗯？<br>天亮了嗎？', turn: 'star', cn: 'book', ma: 'col', go: quilt },
    { k: 'swap', w: '', on: function (f) { return f.h.length > 2 && f.h.slice(-3).every(function (x) { return x.s === f.z.s; }); }, hi: function (f) { return G.SUBJ[other(f)] + '的字怪等你，<br>等到結蜘蛛網了。'; }, tap: '字很好吃！', go: null },
    { k: 'double', w: 'ice', on: function (f) { return f.last.length > 1; }, hi: function (f) { return '你上次打他 ' + f.last.length + ' 場，<br>他還在冰敷。'; }, tap: '今天打<br>小力一點……', turn: 'star', cn: 'gai', ma: 'col' },
    { k: 'rise', w: 'ladder', on: function (f) { var b = prevSame(f); return !!b && f.z.score - b.score >= 10; }, hi: function (f) { return '你多了 ' + (f.z.score - prevSame(f).score) + ' 分，<br>他搬梯子來追。'; }, tap: '等我一下，<br>我快爬到了！', turn: 'star' },
    { k: 'fixed', w: 'tired', on: function (f) { return f.last.some(function (x) { return (x.bad || []).length && x.now === 100; }); }, hi: '你把人全救走了，<br>他氣到沒睡。', tap: '我沒有生氣。<br>我只是……眼睛痠。' }
  ], USUAL = [
    { k: 'rain', w: 'rain', hi: '外面沒下雨，<br>只有他在下雨。', tap: '你有雨傘嗎？<br>借我一下。' },
    { k: 'plant', w: 'plant', hi: '頭目今天沒來耶。<br>咦，那盆草……', tap: '我是一盆草。<br>草不會說話。' },
    { k: 'flip', w: 'flip', hi: '他說今天<br>要反過來！', tap: '是你們<br>站反了啦！' },
    { k: 'tiny', w: 'tiny', hi: '他洗澡水太熱，<br>縮水了！', tap: '笑什麼！<br>我聲音還是很大！' }
  ];
  function dish(k) { return RULE.concat(USUAL).filter(function (r) { return r.k === k; })[0]; }
  function other(f) { return f.z && f.z.s === 'cn' ? 'ma' : 'cn'; }
  U.today = function () {
    if (U.force.day) return U.force.day; var t = SRS.dayNum(), l = D.day, z = l[l.length - 1], f, k = ''; if (z && z[0] === t) return z[1]; if (!G.crew.cap || !G.st) return ''; f = facts();
    function rest(n) { return n !== 'welcome' && l.some(function (x) { return x[1] === n && t - x[0] < 4; }); }
    RULE.some(function (r) { if (rest(r.k) || !r.on(f)) return false; k = r.k; return true; }); if (!k) k = USUAL[D.u++ % USUAL.length].k;
    l.push([t, k]); if (l.length > 8) l.shift(); G.save(); return k;
  };
  U.why = function () { return { k: U.today(), f: facts(), all: RULE.filter(function (r) { return r.on(facts()); }).map(function (r) { return r.k; }) }; };
  function line(v) { return typeof v === 'function' ? v(facts()) : v; }
  function wrote() { return G.store.hist.some(function (h) { return h.d === SRS.dayNum(); }); }
  U.turn = function (g) { var r = g === 'paper' && !wrote() && dish(U.today()); return r && r.turn || ''; };
  U.kind = function (s) { var r = !wrote() && dish(U.today()); return r && r[s] || ''; };
  var look0 = G.look; G.look = function (o, i) {
    if (look0) o = look0(o, i); var z = G.chief && G.chief(SRS.dayNum()); if (z == null) z = G.turn(SRS.dayNum()); if (typeof z !== 'number') z = G.BOSS.indexOf(z); if (i !== z || !G.crew.cap) return o; var r = dish(U.today()), w = r && WEAR[r.w]; if (!w) return o; o.deco = w.f ? w.f(facts().no, o) : w.d; o.tf = w.tf || ''; if (r.k !== 'first') o.wear = 0; return o;
  };

  /* ---------- 進場的演出：手指點得穿，點一下就結束 ---------- */
  var fx = null;
  function layer() { if (fx) fx.end(); var e = el('<div class="spcFx"></div>'), o = fx = { e: e, on: true, end: function () { if (!o.on) return; o.on = false; document.removeEventListener('pointerdown', o.end, true); e.remove(); if (fx === o) fx = null; } }; document.body.appendChild(e); document.addEventListener('pointerdown', o.end, true); setTimeout(o.end, 3000); return o; }
  function hop(l) { l.forEach(function (e, i) { G.anim(e.firstElementChild, [{ transform: 'none' }, { transform: 'scale(1.14,.8)', offset: 0.2 }, { transform: 'translateY(-30px) scale(.94,1.08)', offset: 0.55 }, { transform: 'none' }], { duration: 420, delay: i * 60, easing: 'ease-out' }); }); }
  async function welcome(x) {
    var o = layer(), a, t = 0; F.snd('page'); $$('.spcBun b', x.app).forEach(function (b, i) { G.anim(b, [{ transform: 'translateY(-90px)', opacity: 0 }, { transform: 'translateY(8px)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 380, delay: i * 130, fill: 'backwards', easing: 'ease-in' }); setTimeout(function () { if (o.on) F.snd('stamp'); }, i * 130 + 260); });
    await wait(820); if (!o.on) return; F.snd('big'); [0.2, 0.8].forEach(function (k) { F.burst(innerWidth * k, innerHeight * 0.72, { n: 22, spread: 260, up: 200, colors: ['#ff5f8a', '#ffe14d', '#4ec3ff', '#7fc65a', '#fff'] }); }); hop($$('.floor .wk:not(.nap)', x.app)); await wait(500); if (!o.on) return; t = $('.spcBun b:last-child', x.app); F.snd('huh'); G.anim(t, [{ rotate: '0deg' }, { rotate: '200deg', offset: 0.6 }, { rotate: '166deg', offset: 0.8 }, { rotate: '180deg' }], { duration: 520, easing: 'ease-out' }); await wait(600); o.end();
  }
  async function dark(x) {
    var o = layer(); o.e.innerHTML = '<div class="spcDk"><i></i><i></i></div>'; F.snd('drum'); await wait(620); if (!o.on) return; F.snd('drum'); await wait(620); if (!o.on) return; F.snd('magic'); var b = $('.cast .lead', x.app); if (b) F.shake(b, 8); await G.anim(o.e.firstChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }); o.end();
  }
  async function quilt(x) {
    var s = $('.slip', x.app); if (!s) return; var o = layer(), r = s.getBoundingClientRect(), q = el('<div class="spcQ" style="left:' + (r.left - 14) + 'px;top:' + (r.top - 12) + 'px;width:' + (r.width + 28) + 'px;height:' + (Math.min(r.height, innerHeight - r.top) + 20) + 'px"><b>z</b><b>Z</b><b>z</b><span>' + G.capSvg({ mood: 'fierce', cls: 'cheer' }) + '</span></div>'); o.e.appendChild(q); $('span', q).style.opacity = 0;
    await G.anim(q, [{ transform: 'translateY(-110vh) rotate(-5deg)' }, { transform: 'translateY(0) scale(1.03,.94)', offset: 0.8 }, { transform: 'none' }], { duration: 480, easing: 'ease-in' }); if (!o.on) return; F.snd('splat'); await wait(560); if (!o.on) return; $('span', q).style.opacity = 1; F.snd('up'); await G.anim($('span', q), [{ transform: 'translateX(120px)' }, { transform: 'none' }], { duration: 260 }); if (!o.on) return; F.snd('swish');
    await G.anim(q, [{ transform: 'none' }, { transform: 'translateX(24px) skewX(3deg)', offset: 0.2 }, { transform: 'translateX(14px)', offset: 0.35 }, { transform: 'translateX(115vw) rotate(9deg)' }], { duration: 640, easing: 'ease-in' }); o.end();
  }
  function enter(b) { F.snd('boing'); G.anim(b.firstElementChild, [{ transform: 'translateY(30px) scale(.6)' }, { transform: 'translateY(-34px) scale(1.06,1.14)', offset: 0.5 }, { transform: 'scale(1.12,.86)', offset: 0.8 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); }

  /* ---------- 首頁 ---------- */
  var seen = 0; // 今天的進場演過了（重新整理、寫完回來都不再演）
  function shut(x) { return !x.did.length && x.prev && G.crew.mail !== SRS.dayNum(); } // 頭目還裝在信封裡：拆開才看得到
  G.on('plan', function (x) { var r = dish(U.today()); if (r && !x.did.length && !x.half && !shut(x)) x.hi = line(r.hi); });
  G.on('home', function (x) {
    var r = dish(U.today()), dk = $('.desk .floor', x.app), b = $('.cast .lead', x.app), f, s, n; if (!r || !dk) return; f = facts();
    board($('.slip', x.app) || dk); count(x.app);
    if (r.k === 'welcome' && !x.did.length) dk.appendChild(el('<div class="spcBun" aria-label="歡迎光臨">' + '歡迎光臨'.split('').map(function (t) { return '<b>' + t + '</b>'; }).join('') + '</div>'));
    if (r.k === 'swap' && !x.did.length && (s = $('.sub[data-s=' + other(f) + ']', x.app)) && !s.classList.contains('ncell')) { s.classList.add('spcWb'); s.appendChild(el('<i class="spcWeb">' + svg('0 0 100 100', p('M2 2L96 2M2 2L2 96M2 2L70 70M2 2L88 38M2 2L38 88M30 2Q32 14 30 13T22 24T13 30T2 30M58 2Q60 22 56 24T42 42T24 56T2 58M86 2Q88 30 84 36T62 62T36 84T2 86', 0, '#fff', 3.4)) + '</i>')); }
    if (x.did.length || !b) return;
    if (b.classList.contains('env')) { /* 拆信那一刻才露臉，隊長等頭目講完再說 */
      var ob = new MutationObserver(function () { if (b.classList.contains('env')) return; ob.disconnect(); setTimeout(function () { var w = $('.wk.capt', x.app); if (w && b.isConnected && !$('.pnBg') && G.phase === 'home') G.sayAt(w, line(r.hi), 2300); }, F.calm ? 900 : 2900); }); ob.observe(b, { attributes: true, attributeFilter: ['class'] });
    }
    n = SRS.dayNum(); if (seen === n || D.go === n || F.calm || x.half) return; seen = D.go = n; G.save(); setTimeout(function () { if (!b.isConnected || $('.pnBg') || G.phase !== 'home') return; if (r.go) r.go(x); else if (!b.classList.contains('env')) enter(b); }, 260);
    /* 桌上有別的事先說了（戰帖、膠囊……）：等他說完，再說今天這一道 */ if (!b.classList.contains('env')) setTimeout(function () { var q = $('.bub'), t = line(r.hi).replace(/<br>/g, ''); if (q && q.textContent === t) return; setTimeout(function () { var w = $('.wk.capt', x.app); if (w && b.isConnected && !$('.pnBg,.bub') && G.phase === 'home') G.sayAt(w, line(r.hi), 2300); }, 2300); }, 1300);
  });
  /* 名冊按鈕：發現過東西以後，才看得到有這一頁 */
  function got() { return Object.keys(D.egg).length; }
  function count(a) { var s = $('[data-go=team] small', a || document); if (s && got()) { var o = $('.spcN', s); if (o) o.remove(); s.appendChild(el('<i class="spcN' + (got() > D.look ? ' spcNw' : '') + '">發現 ' + got() + '</i>')); } }

  /* ---------- 特別的日子：照日期，考卷下面吊一塊小板子（沒有考卷的那種首頁，吊在桌子上面） ---------- */
  function term(C, y) { y -= 2000; return Math.floor(y * 0.2422 + C) - Math.floor(y / 4); } // 節氣是那個月的幾號
  function cal(t, b, f) { return p('M20 16H100V96H20Z', '#fffdf4', INK, 5) + p('M20 16H100V38H20Z', '#ff5f5a', INK, 5) + p('M40 8V24M80 8V24', 0, INK, 6) + tx(60, 33, 15, t, '#fff') + tx(60, 82, f || 40, b); }
  function eye2(x, y) { return c(x - 6, y, 2.4, INK) + c(x + 6, y, 2.4, INK) + p('M' + (x - 3) + ' ' + (y + 5) + 'q3 3 6 0', 0, INK, 2.2); }
  var DAY = {
    winter: { t: '湯圓在泡澡。', s: 'gulp', h: p('M40 20q-6 -7 0 -14M62 18q-6 -7 0 -14M84 20q-6 -7 0 -14', 0, '#cfc3f2', 4.5) + c(40, 44, 14, '#ffb3cf', 4.4) + c(80, 44, 14, '#ffb3cf', 4.4) + c(60, 38, 15, '#fff', 4.4) + eye2(40, 42) + eye2(80, 42) + eye2(60, 35) + p('M10 50H110Q106 90 78 96H42Q14 90 10 50Z', '#4ea3d8', INK, 5) + p('M26 66Q36 58 46 66T66 66T86 66', 0, '#dff1ff', 5) },
    spring: { t: '它昨天還是橡皮擦。', s: 'up', h: p('M60 62Q58 40 60 26', 0, '#2f7a1c', 6) + p('M60 48Q36 50 30 28Q56 26 60 48Z', '#8bd663', INK, 4.4) + p('M60 40Q84 40 90 16Q64 16 60 40Z', '#6cc04a', INK, 4.4) + p('M22 62H98V94H22Z', '#fff', INK, 5) + p('M52 62H98V94H52Z', '#4ea3d8', INK, 5) + eye2(38, 76) },
    summer: { t: '快寫，我要融化了。', s: 'squeak', h: p('M54 72H66V100H54Z', '#e8c08a', INK, 4.6) + p('M32 34Q32 6 60 6T88 34V76H32Z', '#ff7f8f', INK, 5) + p('M42 30Q42 18 52 16', 0, '#fff', 5) + eye2(60, 42) + p('M36 80v8M84 80v14', 0, '#ff7f8f', 7) },
    autumn: { t: '這片是我的考卷。', s: 'swish', h: p('M14 92Q2 28 72 10Q112 4 110 14Q112 84 52 92Q30 94 14 92Z', '#f0893a', INK, 5) + p('M8 100Q46 60 92 26M42 72L38 44M58 58L56 32M50 66L84 66', 0, '#a84a14', 4) + p('M78 84Q84 74 92 82T106 80', 0, INK, 12) + p('M78 84Q84 74 92 82T106 80', 0, '#8bd663', 6) + c(107, 78, 2.4, INK) },
    first: { t: '新的一個月，拆封！', s: 'page', h: '' }, last: { t: '這本日曆瘦了好多。', s: 'page', h: '' }, year: { t: '你是今年第一個來的。', s: 'up', h: '' },
    cat: { t: '喵。（二二二）', s: 'squeak', h: p('M22 96Q14 50 28 40L26 12L46 28H74L94 12L92 40Q106 50 98 96Z', '#ffb84d', INK, 5) + p('M46 28L50 38M60 27V38M74 28L70 38', 0, '#c9761a', 5) + p('M38 54Q44 48 50 54M70 54Q76 48 82 54M54 64Q57 68 60 64Q63 68 66 64M22 62H34M86 62H98', 0, INK, 4) },
    pie: { t: '3.14159……好吃。', s: 'chomp', h: p('M10 44Q60 14 110 44L98 88H22Z', '#e8a04a', INK, 5) + p('M8 46Q18 34 28 46T48 46T68 46T88 46T112 46', 0, INK, 14) + p('M8 46Q18 34 28 46T48 46T68 46T88 46T112 46', 0, '#ffd99a', 7) + tx(60, 80, 24, '3.14', '#7a3d10') },
    ones: { t: '1111，四個 1 在排隊。', s: 'combo', h: [20, 47, 74, 101].map(function (x, i) { return p('M' + (x - 13) + ' 24L' + (x - 3) + ' 8H' + (x + 10) + 'V86H' + (x - 9) + 'V28Z', ['#ff8fa8', '#ffc93c', '#7fc65a', '#4ec3ff'][i], INK, 4.4) + eye2(x, 42) + p('M' + (x - 3) + ' 84v12M' + (x + 4) + ' 84v12', 0, INK, 4); }).join('') },
    kid: { t: '兒童節，大人不准玩。', s: 'swish', h: p('M60 50V104', 0, INK, 9) + p('M60 50V104', 0, '#c98f57', 4) + '<g class="spcSpin">' + p('M60 46Q40 40 44 10Q64 14 60 46Z', '#ff5f8a', INK, 4.4) + p('M60 46Q66 26 96 30Q92 50 60 46Z', '#ffe14d', INK, 4.4) + p('M60 46Q80 52 76 82Q56 78 60 46Z', '#4ec3ff', INK, 4.4) + p('M60 46Q54 66 24 62Q28 42 60 46Z', '#7fc65a', INK, 4.4) + c(60, 46, 5, '#fff', 4) + '</g>' }
  };
  function special() { // 今天是什麼日子（同一天有兩種，前面的先）
    var n = new Date(), y = n.getFullYear(), m = n.getMonth() + 1, d = n.getDate(), z = (U.force.date || '').split('/'), k, h; if (z[1]) { m = +z[0]; d = +z[1]; } k = m + '/' + d;
    var T = { '1/1': 'year', '2/22': 'cat', '3/14': 'pie', '4/4': 'kid', '11/11': 'ones', '12/31': 'last' }; T['3/' + term(20.646, y)] = 'spring'; T['6/' + term(21.37, y)] = 'summer'; T['9/' + term(23.042, y)] = 'autumn'; T['12/' + term(21.94, y)] = 'winter';
    k = T[k] || (d === 1 ? 'first' : ''); if (!k) return null; h = DAY[k]; return { k: k, t: h.t, s: h.s, h: h.h || (k === 'last' ? p('M20 16H100V38H20Z', '#ff5f5a', INK, 5) + p('M22 38H98L94 96Q80 88 70 95T24 92Z', '#fffdf4', INK, 5) + p('M40 8V24M80 8V24', 0, INK, 6) + tx(60, 33, 15, '12 月', '#fff') + tx(58, 78, 36, '31') : cal(m + ' 月', '1') + (k === 'year' ? p('M90 50l5 11l12 1l-9 8l3 12l-11 -6l-11 6l3 -12l-9 -8l12 -1z', '#ffe14d', INK, 4) : p('M78 96L100 96L100 74Z', '#e6dcc4', INK, 4))) };
  }
  function board(dk) {
    var s = special(), e; if (!s) return; e = el('<button type="button" class="spcBd" aria-label="今天的小東西">' + svg('0 0 120 122', p('M12 0V104M108 0V104', 0, '#8b7fc4', 3) + p('M2 102H118V114H2Z', '#96613a', INK, 5) + '<g class="spcIt">' + s.h + '</g>') + '</button>'); dk.appendChild(e);
    e.onclick = function () { F.snd('boing'); setTimeout(function () { F.snd(s.s); }, 120); G.anim($('.spcIt', e), [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], { duration: 460 }); G.sayAt(e, s.t, 1700); };
  }

  /* ---------- 12 件藏起來的事：n 名字、h 線索、i 圖 ---------- */
  function ic(h) { return svg('0 0 80 80', h); }
  var EYES = c(32, 40, 5, '#fff', 3) + c(48, 40, 5, '#fff', 3) + c(33, 41, 2, INK) + c(49, 41, 2, INK);
  var EGG = [
    { k: 'nose', h: '首頁，頭目的臉上', n: '頭目的鼻子會叫', i: p('M12 72Q6 18 40 16T68 72Z', '#ec5a73', INK, 4.4) + c(27, 36, 6, '#fff', 3) + c(53, 36, 6, '#fff', 3) + c(28, 37, 2.4, INK) + c(52, 37, 2.4, INK) + c(40, 50, 13, '#ff2f3f', 4) + p('M34 45q3 -4 6 -4', 0, '#fff', 3.4) },
    { k: 'toss', h: '首頁，抓住隊長往上丟', n: '隊長會飛', i: p('M8 36Q10 8 40 8T72 36Q64 28 56 36Q48 28 40 36Q32 28 24 36Q16 28 8 36Z', '#4ec3ff', INK, 4.2) + p('M10 36L36 58M70 36L44 58', 0, INK, 2.8) + tx(40, 76, 26, '小', '#f0532d') },
    { k: 'title', h: '首頁最上面那幾個字', n: '標題站不住', i: p('M8 50L28 44L34 64L14 70Z', '#fffdf4', INK, 4) + p('M44 46L66 52L60 72L38 66Z', '#fffdf4', INK, 4) + p('M28 14H50V36H28Z', '#fffdf4', INK, 4) + tx(39, 32, 18, '字') + p('M20 14v14M60 20v16', 0, '#8b7fc4', 4) },
    { k: 'balloon', h: '首頁，按住隊長不放', n: '隊長會漏氣', i: c(44, 32, 23, '#f0532d', 4.4) + tx(44, 42, 26, '小', '#fff') + p('M28 50L20 56L30 60Z', '#f0532d', INK, 4) + p('M18 62q-8 2 -6 10M24 66q-2 4 0 8', 0, '#cfc3f2', 4.4) },
    { k: 'puff', h: '首頁，戳一戳睡著的隊員', n: '棉被「噗」了一聲', i: p('M8 58Q8 28 38 26T66 58Z', '#7a69e0', INK, 4.4) + p('M8 58H66', 0, '#fff', 6) + c(66, 30, 8, '#c8e08a', 3.6) + c(72, 16, 5, '#c8e08a', 3.2) + c(58, 14, 4, '#c8e08a', 3) },
    { k: 'snd', h: '右上角，一直按、一直按', n: '喇叭有腳', i: p('M14 30H28L46 16V56L28 44H14Z', '#cfc3f2', INK, 4.4) + p('M56 26Q64 36 56 48', 0, INK, 4.4) + p('M24 46V64H16M36 50V66H46', 0, INK, 4.4) },
    { k: 'fish', h: '考卷的最下面', n: '考卷下面有湖', i: p('M12 10Q46 4 56 22V46', 0, INK, 4) + p('M48 46H64V58Q64 68 54 68T40 62L50 58Z', '#ff9db8', INK, 4) + p('M8 74Q18 66 28 74T48 74T72 74', 0, '#4ec3ff', 5) },
    { k: 'push', h: '寫一個筆畫很多的字', n: '有人幫我扛格子', i: p('M30 12H70V52H30Z', '#fff', '#e0312c', 4.4) + p('M50 14V50M32 32H68', 0, '#f3c1bd', 2.6) + tx(16, 62, 26, '小', '#f0532d') + p('M22 48L30 42M22 56L30 52', 0, INK, 4) },
    { k: 'crumb', h: '擦掉，再擦掉，再擦掉', n: '橡皮屑活了', i: c(40, 54, 17, '#e9e4f5', 4.2) + c(40, 28, 12, '#e9e4f5', 4.2) + c(36, 27, 2, INK) + c(44, 27, 2, INK) + p('M57 50L68 40M23 50L12 42', 0, INK, 4) + p('M10 72h6M62 72h8', 0, '#e9e4f5', 5) },
    { k: 'hide', h: '寫考卷的時候，點下面的隊長', n: '隊長愛躲貓貓', i: p('M6 48H74V72H6Z', '#5f4b9c', INK, 4.4) + p('M24 48Q24 24 40 24T56 48Z', '#fffdf4', INK, 4.4) + EYES },
    { k: 'score', h: '還沒交卷，先看看得分那一格', n: '我考了 1000 分', i: p('M10 12H70V66H10Z', '#fff', INK, 4.4) + tx(40, 48, 23, '1000', '#e0312c') + p('M16 56H64', 0, '#e0312c', 4) },
    { k: 'domino', h: '打贏以後，合照裡的隊長', n: '骨牌合照', i: p('M8 20H20V68H8Z', '#ffc93c', INK, 4) + p('M26 24L38 21L48 66L36 69Z', '#7fc65a', INK, 4) + p('M44 36L55 29L78 62L67 69Z', '#4ec3ff', INK, 4) }
  ];
  U.found = function (k) {
    if (D.egg[k]) return false; var g = EGG.filter(function (x) { return x.k === k; })[0], e, b; if (!g) return false; D.egg[k] = SRS.dayNum(); G.save(); $$('.spcTo').forEach(function (x) { x.remove(); });
    e = el('<div class="spcTo" aria-live="polite">' + ic(g.i) + '<span><small>咦？發現了！</small>' + g.n + '</span></div>'); setTimeout(function () { document.body.appendChild(e); F.snd('crown'); G.anim(e, [{ transform: 'translate(-50%,-80px)' }, { transform: 'translate(-50%,6px)', offset: 0.7 }, { transform: 'translate(-50%,0)' }], { duration: 320, easing: 'ease-out' }); }, F.calm ? 0 : 500);
    setTimeout(function () { b = G.phase === 'home' && $('[data-go=team]'); if (b && e.isConnected && !F.calm && b.getBoundingClientRect().top < innerHeight) F.fly(el('<div style="width:56px">' + ic(g.i) + '</div>'), e, b, { ms: 420, arc: 40, scale: 0.6 }).then(function () { F.snd('coin'); F.bump(b, 1.12); count(); }); else count(); e.remove(); }, 2900); return true;
  };
  /* 今天的線索：還沒找到的，一天說一個 */
  function clue() { var d = SRS.dayNum(), l = EGG.filter(function (x) { return !D.egg[x.k] || D.egg[x.k] === d; }), g = l[d % (l.length || 1)]; if (!g || got() >= 12) return ''; return '<p class="spcHt">' + (D.egg[g.k] ? '今天的線索，已經被你找到了。明天再給一個！' : '<b>今天的線索</b>' + g.h) + '</p>'; }
  /* 那一頁：發現過的有圖有名字，還沒的就是空格 */
  function page(tabs, me) {
    G.bar('我發現的事', true); F.snd('page'); var n = got(), a, nw = D.look; D.look = n; G.save(); $$('button', tabs).forEach(function (b) { b.classList.toggle('on', b === me); }); $$('.spcDot', me).forEach(function (x) { x.remove(); }); while (tabs.nextSibling) tabs.nextSibling.remove();
    a = el('<div><h2 class="spcH">我發現的事<small>' + (n >= 12 ? '全部被你找到了！' : n ? '還有 ' + (12 - n) + ' 個空格' : '現在都是空格') + '</small></h2>' + clue() + '<div class="spcGr">' + EGG.slice().sort(function (x, y) { return (D.egg[x.k] ? 0 : 1) - (D.egg[y.k] ? 0 : 1) || (D.egg[x.k] || 0) - (D.egg[y.k] || 0); }).map(function (g) { return D.egg[g.k] ? '<button type="button" class="spcCd">' + ic(g.i) + '<b>' + g.n + '</b><small>' + G.dayName(D.egg[g.k]) + '</small></button>' : '<span class="spcCd spcNo">？</span>'; }).join('') + '</div></div>'); tabs.parentNode.appendChild(a); scrollTo(0, 0);
    $$('button.spcCd', a).forEach(function (b, i) { b.onclick = function () { F.snd(['boing', 'squeak', 'gulp'][i % 3]); F.shake(b.firstElementChild, 10); }; if (i >= nw) G.anim(b, [{ transform: 'scale(.3) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 340, delay: 120 * (i - nw), fill: 'backwards' }); });
  }
  G.on('roster', function (x) { var t = $('.tabs', x.book), b; if (!t || !got()) return; b = el('<button type="button">發現' + (got() > D.look ? '<i class="spcDot"></i>' : '') + '</button>'); t.appendChild(b); t.classList.add('three'); b.onclick = function () { page(t, b); }; if (U.page.go) { U.page.go = 0; b.onclick(); } });
  U.page = function () { U.page.go = 1; G.roster('team'); };

  /* ---- 首頁的六件 ---- */
  var app = $('#app'), hits = { k: '', n: 0, t: 0 };
  function again(k, n, ms) { var t = Date.now(); if (hits.k !== k || t - hits.t > (ms || 1600)) hits.n = 0; hits.k = k; hits.t = t; hits.n++; if (hits.n < n) return false; hits.n = 0; return true; }
  app.addEventListener('click', function (e) {
    var b, r; if (G.phase === 'home') {
      b = e.target.closest('.cast .lead'); if (b && !b.classList.contains('env') && $('svg.mon', b)) { if (again('nose', 2, 3600)) nose(b); else { r = dish(U.today()); if (r && r.k !== 'swap') G.sayAt(b, r.tap, 1900); } return; }
      b = e.target.closest('.floor .wk.nap[data-k]'); if (b && again('puff' + b.getAttribute('data-k'), 3)) puff(b); return;
    }
    if (G.phase === 'write' && (b = e.target.closest('.scoreBox')) && !b.closest('.big') && !G.sh.locked) score(b);
    if (G.phase === 'end' && (b = e.target.closest('.photo .pm.capt'))) domino(b);
  });
  function nose(b) {
    if ($('.spcNz', b)) return; var m = $('.mb', b), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'spcNz'); g.innerHTML = c(60, 64, 17, '#ff2f3f', 4.4) + p('M52 57q4 -5 8 -5', 0, '#fff', 4.4); m.appendChild(g); F.snd('honk'); Mon.mood(b, 'scared'); G.sayAt(b, '叭！', 900); F.shake(b, 7); U.found('nose');
    setTimeout(function () { if (!b.isConnected) return; F.snd('pop'); g.remove(); Mon.mood(b, 'angry'); G.sayAt(b, '那是我的鼻子！', 1300); setTimeout(function () { if (b.isConnected) Mon.mood(b, 'smirk'); }, 1500); }, 950);
  }
  function puff(b) {
    var q = b.firstElementChild; F.snd('gulp'); G.anim(q, [{ transform: 'none' }, { transform: 'scale(1.5,1.6)', offset: 0.5 }, { transform: 'scale(1.56,1.66) rotate(3deg)', offset: 0.62 }, { transform: 'scale(1.3,.6) translateY(-10px)', offset: 0.72 }, { transform: 'scale(.9,1.1)', offset: 0.86 }, { transform: 'none' }], { duration: 1300, easing: 'ease-out' });
    setTimeout(function () { if (!b.isConnected) return; var a = F.at(b); F.snd('fart'); F.burst(a[0] + 20, a[1], { n: 14, colors: ['#c8e08a', '#e4f2b8', '#a7c96a'], spread: 120, up: 60 }); G.sayAt(b, '……不是我。', 1500); $$('.floor .wk:not(.nap)', app).forEach(function (w) { var d = w.offsetLeft < b.offsetLeft ? -1 : 1; G.anim(w.firstElementChild, [{ transform: 'none' }, { transform: 'translateX(' + d * 16 + 'px) rotate(' + d * 16 + 'deg)', offset: 0.3 }, { transform: 'translateX(' + d * 16 + 'px) rotate(' + d * 16 + 'deg)', offset: 0.75 }, { transform: 'none' }], { duration: 900 }); }); U.found('puff'); }, F.calm ? 0 : 850);
  }
  $('.bar .ttl').addEventListener('click', function () {
    var t = this, s = t.textContent, n, r; if (G.phase === 'write' || G.phase === 'grade' || t.classList.contains('spcTl') || F.calm && U.found('title') || F.calm) return; t.classList.add('spcTl'); F.snd('squeak');
    n = document.createRange(); r = s.split('').map(function (ch, i) { n.setStart(t.firstChild, i); n.setEnd(t.firstChild, i + 1); return n.getBoundingClientRect(); }); t.style.visibility = 'hidden'; F.snd('fall'); var l = layer(), H = innerHeight, m = s.length;
    s.split('').forEach(function (ch, i) {
      var e = el('<b class="spcCh" style="left:' + r[i].left + 'px;top:' + r[i].top + 'px">' + ch + '</b>'), y = H - r[i].bottom - 8 - (i % 2 ? 12 : 0), x = (i - (m - 1) / 2) * 14, a = (i % 2 ? 1 : -1) * (60 + i * 22), T = 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg)'; l.e.appendChild(e); setTimeout(function () { if (l.on) F.snd('stamp'); }, 420 + i * 90);
      e.animate([{ transform: 'none', easing: 'ease-in' }, { transform: T, offset: 0.24, easing: 'ease-out' }, { transform: 'translate(' + x + 'px,' + (y - 46) + 'px) rotate(' + (a + 20) + 'deg)', offset: 0.3, easing: 'ease-in' }, { transform: T, offset: 0.37 }, { transform: T, offset: 0.6 }, { transform: 'translate(' + x + 'px,' + y + 'px) rotate(0deg)', offset: 0.68, easing: 'ease-in' }, { transform: 'translate(0,-10px)', offset: 0.93 }, { transform: 'none' }], { duration: 2150, delay: i * 80, fill: 'both' });
    });
    var iv = setInterval(function () { if (l.on && l.e.isConnected && Date.now() - t0 < 2150 + m * 80) return; clearInterval(iv); l.end(); t.style.visibility = ''; t.classList.remove('spcTl'); U.found('title'); }, 60), t0 = Date.now();
  });
  var sn = []; $('#snd').addEventListener('click', function () { var b = this, t = Date.now(), g; sn = sn.filter(function (x) { return t - x < 3500; }); sn.push(t); if (sn.length < 4 || F.calm || b.classList.contains('spcRn')) return; sn = []; b.classList.add('spcRn'); g = el('<i class="spcLg"></i>'); b.appendChild(g); F.snd('squeak'); var w = Math.min(innerWidth - 80, 560), h = 0, iv = setInterval(function () { if (h++ > 9) clearInterval(iv); else F.snd('tick'); }, 190);
    b.animate([{ transform: 'none' }, { transform: 'translateY(-12px)', offset: 0.1 }, { transform: 'translate(' + -w + 'px,0)', offset: 0.45 }, { transform: 'translate(' + -w + 'px,-10px)', offset: 0.55 }, { transform: 'translate(-20px,0)', offset: 0.92 }, { transform: 'none' }], { duration: 2100 }).onfinish = function () { g.remove(); b.classList.remove('spcRn'); F.bump(b, 1.2); U.found('snd'); }; });
  /* 隊長：抓著甩出去會飛；按住不放會脹起來漏氣 */
  var hold = null, eat = 0;
  app.addEventListener('pointerdown', function (e) {
    var w = G.phase === 'home' && e.isPrimary !== false && !(e.button > 0) && e.target.closest('.floor .wk.capt'); if (!w || hold || F.calm || G.capStay && G.capStay() || document.querySelector('.scene.hi')) return;
    hold = { w: w, x: e.clientX, y: e.clientY, l: [], id: e.pointerId }; hold.t = setTimeout(function () { if (hold && !hold.g) { var h = hold; hold = null; eat = Date.now() + 2600; swell(h.w); } }, 750); try { w.setPointerCapture(e.pointerId); } catch (x) {}
  });
  document.addEventListener('pointermove', function (e) {
    var h = hold; if (!h || h.id !== e.pointerId) return; if (!h.g) { if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 18) return; clearTimeout(h.t); h.g = body(h.w, 'wow'); F.snd('squeak'); }
    h.l.push([e.clientX, e.clientY, Date.now()]); if (h.l.length > 6) h.l.shift(); h.g.style.transform = 'translate(' + (e.clientX - h.g.ox) + 'px,' + (e.clientY - h.g.oy) + 'px)';
  }, { passive: true });
  function drop(e) {
    var h = hold; if (!h || h.id !== e.pointerId) return; hold = null; clearTimeout(h.t); if (!h.g) return; eat = Date.now() + 400; var a = h.l[0], z = h.l[h.l.length - 1], dt = Math.max(16, z[2] - a[2]), s = Math.max(-2.2, Math.min(2.2, (z[0] - a[0]) / dt)), up = z[1] - a[1] > 30 ? 0.4 : -1.5; fly(h.w, h.g, z[0], z[1], s || 0.3, Math.min(up, Math.max(-2.6, (z[1] - a[1]) / dt)));
  }
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
  app.addEventListener('click', function (e) { if (Date.now() < eat && e.target.closest('.wk.capt')) { e.stopPropagation(); e.preventDefault(); } }, true);
  function body(w, mood) { var r = w.getBoundingClientRect(), g = el('<div class="spcBo" style="width:' + r.width + 'px;height:' + r.height + 'px">' + G.capSvg({ mood: mood || 'wow', cls: 'cheer' }) + '</div>'); g.ox = r.width / 2; g.oy = r.height * 0.5; g.style.transform = 'translate(' + r.left + 'px,' + r.top + 'px)'; document.body.appendChild(g); w.style.visibility = 'hidden'; return g; }
  function back(w, g) { g.remove(); if (w.isConnected) { w.style.visibility = ''; G.anim(w.firstElementChild, [{ transform: 'scale(1.25,.6)' }, { transform: 'scale(.92,1.12)', offset: 0.5 }, { transform: 'none' }], { duration: 320 }); } }
  function fly(w, g, x, y, vx, vy) { // 往外飛：撞到兩邊會彈，飛出上面再撐傘飄回來
    var t = performance.now(), t0 = t, a = 0, out = false; F.snd('swish'); g.innerHTML = G.capSvg({ mood: 'dizzy', cls: 'cheer' });
    (function step(n) {
      if (!w.isConnected || G.phase !== 'home') { g.remove(); return; } var d = Math.min(32, n - t); t = n; if (!out) { vy -= 0.0016 * d; x += vx * d; y += vy * d; a += vx * d * 0.9 + d * 0.5; if (x < 30 && vx < 0 || x > innerWidth - 30 && vx > 0) { vx = -vx; F.snd('boing'); } if (y < -120 || n - t0 > 1500) { out = true; setTimeout(land, 480); return; } } g.style.transform = 'translate(' + (x - g.ox) + 'px,' + (y - g.oy) + 'px) rotate(' + a + 'deg)'; requestAnimationFrame(step);
    })(t);
    function land() {
      if (!w.isConnected || G.phase !== 'home') { g.remove(); return; } var r = w.getBoundingClientRect(), T = 'translate(' + r.left + 'px,'; g.innerHTML = '<i class="spcUm">' + svg('0 0 120 70', p('M6 52Q8 8 60 6T114 52Q100 40 87 52Q74 40 60 52Q46 40 33 52Q20 40 6 52Z', '#4ec3ff', INK, 5) + p('M60 52V70', 0, INK, 5)) + '</i>' + G.capSvg({ mood: 'happy', cls: 'wave' }); F.snd('fall');
      g.animate([{ transform: T + '-190px) rotate(-10deg)' }, { transform: T + (r.top * 0.35) + 'px) rotate(10deg)', offset: 0.4 }, { transform: T + (r.top * 0.72) + 'px) rotate(-7deg)', offset: 0.75 }, { transform: T + r.top + 'px)' }], { duration: 1150, easing: 'linear', fill: 'both' }).onfinish = function () { back(w, g); F.snd('stamp'); if (w.isConnected) G.sayAt(w, '再一次！', 1100); U.found('toss'); };
    }
  }
  function swell(w) { // 脹大 → 放手也沒用，咻——到處飛
    var g = body(w, 'wow'), r = w.getBoundingClientRect(), T = function (x, y, k, a) { return { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + k + ') rotate(' + a + 'deg)' }; }, W = innerWidth, H = innerHeight, x = r.left, y = r.top; F.snd('gulp'); setTimeout(function () { F.snd('gulp'); }, 220); setTimeout(function () { F.snd('fart'); }, 640);
    g.style.transform = 'none'; g.animate([T(x, y, 1, 0), Object.assign(T(x, y - 20, 1.5, -4), { offset: 0.13 }), Object.assign(T(x, y - 40, 1.95, 4), { offset: 0.26 }), Object.assign(T(W * 0.78, H * 0.3, 1.5, 300), { offset: 0.42 }), Object.assign(T(W * 0.05, H * 0.2, 1.25, 640), { offset: 0.57 }), Object.assign(T(W * 0.6, H * 0.08, 1, 1000), { offset: 0.71 }), Object.assign(T(W * 0.3, H * 0.4, 0.8, 1300), { offset: 0.84 }), T(x, y, 1, 1440)], { duration: 2400, easing: 'linear', fill: 'both' }).onfinish = function () { back(w, g); F.snd('splat'); if (w.isConnected) G.sayAt(w, '呼……沒氣了。', 1300); U.found('balloon'); };
  }

  /* ---- 寫考卷的五件：都在格子外面 ---- */
  var CATCH = ['<path d="M8 6H26V30Q26 44 40 46Q50 50 42 58Q26 60 12 50Q6 40 8 6Z" fill="#8fd0ff" stroke="#2a1b3d" stroke-width="4.4"/><path d="M8 16H26" stroke="#fff" stroke-width="6"/>', p('M8 34Q26 10 50 30L62 20V48L50 38Q26 56 8 34Z', '#fff', INK, 4.4) + p('M22 26V42M32 24V44M42 26V42', 0, INK, 3.4) + c(16, 32, 2.6, INK), p('M8 28Q34 8 60 28Q58 50 34 50T8 28Z', '#ff8fa8', INK, 4.4) + p('M14 28H54V36H14ZM24 28V36M34 28V36M44 28V36', '#fff', INK, 3)];
  function angler(sh) { // 考卷下緣外面：坐在橡皮擦上釣魚
    var e = el('<button type="button" class="spcFi" aria-label="有人在釣魚">' + svg('0 0 210 84', p('M0 66Q14 58 28 66T56 66T84 66T112 66T140 66T168 66T196 66T210 64V84H0Z', '#3f7fc4', 0) + p('M0 66Q14 58 28 66T56 66T84 66T112 66T140 66T168 66T196 66T210 64', 0, '#8fdcfa', 4) + p('M22 50H90V68H22Z', '#fff', INK, 4.4) + p('M52 50H90V68H52Z', '#4ea3d8', INK, 4.4) + '<svg x="22" y="-4" width="62" height="60">' + Mon.svg(Mon.extra('河', 'water', 8), 'idle', { still: true, belly: '' }).replace('<svg ', '<svg width="62" height="60" ') + '</svg>' + '<g class="spcRd">' + p('M80 38Q120 4 152 12', 0, INK, 5) + p('M152 12V60', 0, '#fff', 2) + c(152, 62, 5, '#ff5f5a', 3) + '</g>') + '<i class="spcGo"></i></button>'); sh.el.appendChild(e); var n = 0;
    e.onclick = function () { if (e.classList.contains('spcUp')) return; e.classList.add('spcUp'); $('.spcGo', e).innerHTML = svg('0 0 70 64', CATCH[n % 3]); F.snd('gulp'); setTimeout(function () { F.snd('splat'); }, 220); if (F.calm) $('.spcGo', e).style.opacity = 1; G.sayAt(e, ['又是臭襪子……', '有人先吃過了。', '誰的假牙！'][n++ % 3], 1500); setTimeout(function () { e.classList.remove('spcUp'); $('.spcGo', e).style.opacity = ''; }, 1700); U.found('fish'); };
  }
  function score(b) { // 還沒交卷，分數自己寫上去了
    var s = $('.score', b), t; if (!s || s.textContent.trim() || s.firstChild || $('.spcK', b)) return; t = el('<b class="spcK">1000</b>'); b.appendChild(t); F.snd('pencil'); G.anim(t, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420 }); U.found('score');
    setTimeout(function () { if (!t.isConnected) return; t.classList.add('spcX'); F.snd('page'); G.anim(t, [{ opacity: 1, transform: 'rotate(-8deg)' }, { opacity: 0.7, transform: 'rotate(-8deg) translateX(9px)' }, { opacity: 0.4, transform: 'rotate(-8deg) translateX(-9px)' }, { opacity: 0, transform: 'rotate(-8deg) translateX(9px)' }], { duration: 420 }).then(function () { t.remove(); }); }, 1250);
  }
  document.addEventListener('click', function (e) { // 下面那條的隊長：一點就躲，從別的地方冒出來
    var f = G.phase === 'write' && e.target.closest('.foot .fcap'), t, r, o, g, xs; if (!f || f.classList.contains('spcHd')) return; if (F.calm) { U.found('hide'); return; } t = f.closest('.foot'); r = t.getBoundingClientRect(); f.classList.add('spcHd'); F.snd('swish'); xs = [0.36, 0.62, 0.48]; o = xs[(D.hd = (D.hd || 0) + 1) % 3];
    G.anim(f, [{ transform: 'none' }, { transform: 'translateY(90px)' }], { duration: 160, fill: 'forwards' }); g = el('<div class="spcPk" style="left:' + r.width * o + 'px;bottom:' + (innerHeight - r.top - 4) + 'px"><span>' + G.capSvg({ mood: 'happy' }) + '</span></div>');
    setTimeout(function () { if (G.phase !== 'write') { done(); return; } document.body.appendChild(g); F.snd('pop'); g.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(38%)', offset: 0.14 }, { transform: 'translateY(38%) rotate(-8deg)', offset: 0.45 }, { transform: 'translateY(38%) rotate(8deg)', offset: 0.8 }, { transform: 'translateY(100%)' }], { duration: 1300, fill: 'both' }).onfinish = done; U.found('hide'); }, 260);
    function done() { g.remove(); f.getAnimations().forEach(function (a) { a.cancel(); }); f.classList.remove('spcHd'); G.anim(f, [{ transform: 'translateY(90px)' }, { transform: 'none' }], { duration: 180 }); }
  });
  G.on('write', function (x) {
    var o = x.sh.o, w0 = o.onWrite, c0 = o.onWipe, wipes = 0, help = null, came = false; angler(x.sh);
    /* 同一格寫到第 9 筆：隊長跑到格子下面扛著，一筆蹲一下（一張考卷一次，不擋注音和橡皮擦；手機的放大板太窄，不出來） */
    o.onWrite = function (q, i, p) { if (w0) w0.apply(this, arguments); var n = p.count(), k = q.i + '-' + i; if (help && help.k !== k) leave(); if (n < 9 || came && !help || F.calm || innerWidth < 600 || x.sh.locked) return; if (!help) { came = true; come(p.el, k); } else if (help.e.isConnected) { G.anim(help.e.firstChild, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.14,.8)', offset: 0.4 }, { transform: 'none' }], { duration: 200 }); } clearTimeout(help.t); help.t = setTimeout(leave, 1300); };
    function come(b, k) { var z = b.offsetHeight, e = el('<span class="spcPu" style="height:' + Math.min(52, z * 0.46) + 'px"><i>' + G.capSvg({ mood: 'fierce', cls: 'cheer' }) + '</i><em>嘿咻！</em></span>'); help = { e: e, k: k }; b.appendChild(e); F.snd('squeak'); G.anim(e, [{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: 200 }); U.found('push'); }
    function leave() { if (!help) return; var e = help.e; clearTimeout(help.t); help = null; G.anim(e, [{ opacity: 1 }, { opacity: 0, translate: '0 24px' }], { duration: 200 }).then(function () { e.remove(); }); }
    /* 擦掉第三次：橡皮屑自己站起來，從下面那條走過去 */
    o.onWipe = function () { if (c0) c0.apply(this, arguments); if (++wipes % 3 || $('.spcCr') || F.calm) return; var f = $('.foot'), e; if (!f) return; e = el('<div class="spcCr" style="bottom:' + (innerHeight - f.getBoundingClientRect().top - 3) + 'px">' + svg('0 0 80 84', p('M30 74L26 82M50 74L54 82', 0, INK, 4) + c(40, 56, 20, '#f4f0ff', 4.2) + c(40, 26, 14, '#f4f0ff', 4.2) + c(35, 25, 2.4, INK) + c(46, 25, 2.4, INK) + p('M37 32Q40 35 44 32M60 50L74 38M20 50L8 40', 0, INK, 4)) + '</div>'); document.body.appendChild(e); F.snd('squeak'); setTimeout(function () { if (e.isConnected) F.snd('squeak'); }, 900); e.animate([{ transform: 'translateX(-70px)' }, { transform: 'translateX(' + (innerWidth + 20) + 'px)' }], { duration: 2600, easing: 'linear' }).onfinish = function () { e.remove(); }; U.found('crumb'); };
  });
  G.on('grade', function () { $$('.spcFi,.spcK,.spcPu,.spcPk,.spcCr').forEach(function (e) { e.remove(); }); });
  /* 收尾的合照：點隊長，他打噴嚏，整排倒下去再爬起來 */
  function domino(b) {
    var l = $$('.photo .pm', app).reverse(); if (b.spc) return; b.spc = 1; F.snd('huh'); G.anim(b.lastElementChild, [{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-14deg)', offset: 0.7 }, { transform: 'translateX(-10px) rotate(12deg) scale(1.1,.9)' }], { duration: 520 });
    setTimeout(function () { if (!b.isConnected) return; G.sayAt(b, '哈啾！', 1000); F.snd('splat'); l.slice(1).forEach(function (e, i) { var s = $('svg', e), k = Math.min(110, 900 / l.length); setTimeout(function () { if (e.isConnected) F.snd('stamp'); }, i * k + 90); G.anim(s, [{ transform: 'none' }, { transform: 'rotate(-78deg)', offset: 0.16 }, { transform: 'rotate(-70deg)', offset: 0.22 }, { transform: 'rotate(-78deg)', offset: 0.28 }, { transform: 'rotate(-78deg)', offset: 0.74 }, { transform: 'translateY(-14px) rotate(8deg)', offset: 0.9 }, { transform: 'none' }], { duration: 1500, delay: i * k }); }); U.found('domino'); setTimeout(function () { b.spc = 0; }, 2600); }, F.calm ? 0 : 520);
  }
})(window);
