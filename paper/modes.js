/* =====================================================================
   換個玩法（外掛）：首頁科目下面那一排的第四格。點開是一個櫃子，四盒桌遊，挑一盒就開始
     我來出題（maker.js）　兩個人玩（duet.js）　考大人（duel.js）　印一張（print.js）
   格子上只說一件事，有等著的先說：兩個人寫到一半 → 自己出的考卷放了 2 天以上 → 大人寫好了還沒改 → 印了還沒抽考 → 昨天的巨人在等。
     都沒有的話，每天換一盒推薦（照順序輪，不是抽的）。寫完今天的考卷以後，格子上寫「想玩再玩」
   第一天（還沒寫過考卷）沒有這一格；四年級的隊長還沒出生也沒有。櫃子裡有事的那一盒貼一張小紙條，點紙條或盒子都直接去那件事
   沒有自己的紀錄。要多一種玩法：在 BOX 加一筆
     { k 代號, n 名字, s 一句話, c 顏色, can() 現在能不能玩, open() 開始, pic() 封面的圖, news() → null 或 { t 紙條上的字, sm 首頁格子上的字, go() 直接去那件事 } }
   Modes ＝ { open() 打開櫃子, box 四盒, today() 今天推薦哪一盒 }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, S = Sheet, $ = G.$, $$ = G.$$, el = G.el;
  function cap(o) { return G.capSvg(Object.assign({ still: true }, o)); }
  function mon(i, m) { return Mon.svg(G.bossAt(i), m || 'idle', { crown: true }); }
  function ln(d, a) { return '<path d="' + d + '" fill="none" stroke="#2a1b3d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"' + (a || '') + '/>'; }
  function art(vb, h) { return '<svg viewBox="0 0 ' + vb + '" aria-hidden="true">' + h + '</svg>'; }
  /* 封面上的小道具：考卷、印表機 */
  var SHEET = art('90 110', '<path d="M6 6h78v98H6z" fill="#fffdf4" stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"/>' + ln('M18 24h40') + ln('M18 44h54', ' opacity=".35"') + ln('M18 60h54', ' opacity=".35"') + ln('M18 76h34', ' opacity=".35"') + '<text x="66" y="98" font-size="34" font-weight="900" fill="#e0312c" text-anchor="middle">？</text>'),
    RED = art('90 110', '<path d="M6 6h78v98H6z" fill="#fffdf4" stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"/>' + ln('M18 48h54', ' opacity=".35"') + ln('M18 64h54', ' opacity=".35"') + ln('M18 80h30', ' opacity=".35"') + '<g fill="none" stroke="#e0312c" stroke-width="6" stroke-linecap="round"><path d="M22 34q2 -18 14 -16t4 18q-10 4 -18 -2M54 18l-6 18M50 26q16 -4 14 8t-18 4"/><path d="M52 84l8 10l18 -26"/></g>'),
    PRN = art('150 130', '<path d="M38 8h74v46H38z" fill="#fff" stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"/>' + ln('M50 24h46', ' opacity=".35"') + ln('M50 38h34', ' opacity=".35"') + '<path d="M14 50h122q6 0 6 6v44q0 6 -6 6H14q-6 0 -6 -6V56q0 -6 6 -6z" fill="#7fc65a" stroke="#2a1b3d" stroke-width="5"/><path d="M34 82h82v42H34z" fill="#fffdf4" stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"/>' + ln('M46 98h40') + ln('M46 111h56', ' opacity=".35"') + '<circle cx="46" cy="66" r="5" fill="#2a1b3d"/><circle cx="104" cy="66" r="5" fill="#2a1b3d"/><path d="M66 68q9 8 18 0" fill="none" stroke="#2a1b3d" stroke-width="4" stroke-linecap="round"/><circle cx="126" cy="62" r="4" fill="#ffe14d" stroke="#2a1b3d" stroke-width="3"/>'),
    PENCIL = art('30 120', '<path d="M5 14h20v76l-10 24l-10 -24z" fill="#ffc83d" stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"/><path d="M5 14q0 -10 10 -10t10 10v8H5z" fill="#ff8fa3" stroke="#2a1b3d" stroke-width="5" stroke-linejoin="round"/><path d="M11 104l4 10l4 -10z" fill="#2a1b3d"/>');

  var BOX = [
    { k: 'punch', n: '數學擂台', get s() { return window.Ring.line('ma'); }, c: '#ffd23e', zz: function () { return window.Ring.zz('ma'); }, can: function () { return !!window.Ring && window.Punch.ready(); }, open: function () { window.Punch.open(); }, pic: function () { return window.Punch.pic(); } }, /* 數學擂台也能從首頁打；一天三場，打滿了頭目在睡覺 */
    { k: 'slash', n: '國語擂台', get s() { return window.Ring.line('cn'); }, c: '#8fd8ff', zz: function () { return window.Ring.zz('cn'); }, can: function () { return !!window.Slash && window.Slash.ready(); }, open: function () { window.Slash.open(); }, pic: function () { return window.Slash.pic(); }, news: function () { return window.Slash.due() && !window.Ring.zz('cn') ? { t: '他戴著睡帽來了！', sm: '他戴著<wbr>睡帽來了' } : null; } }, /* 國語手寫擂台（slash.js） */
    { k: 'maker', n: '我來出題', s: '你當老師，貼一張考卷', c: '#ffb3cf', can: function () { return !!window.Maker; }, open: function () { window.Maker.open('cn'); }, pic: function () { return '<i class="mdA">' + SHEET + '</i><i class="mdB">' + cap({ mood: 'happy', cls: 'cheer' }) + '</i>'; },
      news: function () { var o = window.Maker.ripe()[0], z = o && o.h[o.h.length - 1]; return o ? { t: G.dayName(z[0]) + '考 ' + z[1] + ' 分，現在呢？', sm: G.dayName(z[0]).replace(' ', '\u00a0') + '\u00a0' + z[1] + '\u00a0分，<wbr>現在呢？', go: window.Maker.shelf } : null; } },
    { k: 'duet', n: '兩個人玩', s: '找人一起，合體打頭目', c: '#ffb27a', can: function () { return !!window.Duet; }, open: function () { window.Duet.open(); }, pic: function () { return '<i class="mdC">' + mon(5, 'scared') + '</i><i class="mdL">' + cap({ mood: 'fierce', cls: 'cheer' }) + '</i><i class="mdR">' + cap({ mood: 'happy', cls: 'cheer', col: '#2478d8' }) + '</i>'; },
      news: function () { var n = window.Duet.news && window.Duet.news(); return n ? { t: n.t, sm: n.k === 'half' ? '寫到一半，<wbr>接著寫' : '巨人<wbr>在等你們', half: n.k === 'half' } : null; } },
    { k: 'duel', n: '考大人', s: '出三題給大人，你來改', c: '#c9a8ff', can: function () { return !!(G.duel && G.duel.open); }, open: function () { G.duel.open(); }, pic: function () { return '<i class="mdA">' + RED + '</i><i class="mdB">' + mon(2, 'scared') + '</i>'; },
      news: function () { var q = (G.duel.data.q || []).filter(function (c) { return c.st === 'mark' || c.st === 'stamp' || c.st === 'teach'; })[0]; return q ? { t: (typeof q.who === 'number' ? '頭目' : q.who) + '寫好了，等你改！', sm: '寫好了，<wbr>等你改', go: function () { G.duel.resume(q); } } : null; } },
    { k: 'print', n: '印一張', s: '印出來，用鉛筆寫', c: '#a9e08a', can: function () { return !!(window.Print && window.Print.open); }, open: function () { window.Print.open(); }, pic: function () { return '<i class="mdP">' + PRN + '</i><i class="mdQ">' + PENCIL + '</i>'; },
      news: function () { var n = window.Print.news && window.Print.news(); return n ? { t: '印的那張寫完了嗎？', sm: '印的那張<wbr>寫完了？' } : null; } }
  ];
  var ASK = [['duet', 1], ['maker'], ['duel'], ['print'], ['duet']]; // 同一天好幾件事在等：先說哪一件（1＝寫到一半的才算）
  function ready() { return BOX.filter(function (b) { try { return b.can(); } catch (e) { return false; } }); }
  function news(b) { try { return b.news ? b.news() : null; } catch (e) { return null; } }
  function today() { // 今天格子上放哪一盒：有等著的先說，沒有就照順序輪
    var l = ready(), w = null; ASK.some(function (a) { var b = l.filter(function (x) { return x.k === a[0]; })[0], n = b && news(b); if (n && (!a[1] || n.half)) w = { b: b, n: n }; return !!w; }); l = l.filter(function (b) { return !(b.zz && b.zz()); }); /* 睡著的不推薦 */ return w || (l.length ? { b: l[G.today % l.length], n: null } : null);
  }

  /* ---------- 櫃子 ---------- */
  function open() {
    F.snd('page'); var l = ready(), t = today(), p = S.panel({ cls: 'mdSf', close: true, html: '<h3>換個玩法</h3><div class="mdLs">' + l.map(function (b) { var n = news(b); return '<button type="button" class="mdBx' + (n ? ' mdN' : '') + '" data-k="' + b.k + '" style="--c:' + b.c + '"><span class="mdPic">' + b.pic() + '</span><b>' + b.n + '</b><small>' + b.s + '</small>' + (n ? '<em>' + n.t + '</em>' : t && t.b === b ? '<em class="mdT">今天玩這個？</em>' : '') + '</button>'; }).join('') + '</div>' });
    p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); });
    $$('.mdBx', p.body).forEach(function (e, i) {
      G.anim(e, [{ transform: 'translateY(60px) rotate(' + (i % 2 ? 4 : -4) + 'deg)', opacity: 0 }, { transform: 'translateY(-8px)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 260, delay: 45 * i, fill: 'backwards', easing: 'ease-out' });
      e.onclick = function () { var b = l[i], n = news(b); if (p.used) return; p.used = 1; F.snd('pop'); p.close(); if (n && n.go) n.go(); else b.open(); };
    }); return p;
  }

  /* ---------- 首頁那一格：取代「我來出題」原來的位置（maker.js 已經把那一排排成四格） ---------- */
  G.on('home', function (x) {
    var old = $$('.cjGo1', x.app), t; if (!old.length || !(t = today())) return;
    old.forEach(function (o) {
      var b = el('<button type="button" class="cjGo1 mdGo' + (t.n ? ' mdNw' : '') + '" style="--c:' + t.b.c + '" aria-label="換個玩法"><i class="mdIc mdPic">' + t.b.pic() + '</i><b>換個玩法</b><small>' + (t.n ? t.n.sm : x.did && x.did.length ? '想玩再玩' : t.b.n) + '</small></button>'); o.parentNode.replaceChild(b, o); b.onclick = open;
    });
  });
  window.Modes = { open: open, box: BOX, today: today };
})();
