/* =====================================================================
   黑色的信（外掛）：隱藏頭目「遺忘之王」的挑戰書。給考得很好的孩子一個旗鼓相當的對手。
     誰會看到    最近兩張同一科都 90 分以上，或今天這一張（訂正以前）就 90 分以上。最近一張不到 80 分、今天有隊員還在睡的（easy.js 的 q.rest）就不來（fit）
                 來的那天，桌上多一封捲起來的黑色信，旁邊的燭火偶爾晃一下（Game.seat）。不會自己打開，點了才開。放兩天沒人理，就隔三天再放（post）
                 首頁有別的事（輪流的開場、被抓走的隊員、寫到一半的考卷、紅色的戰帖）讓別人先；桌上那個位子等了兩天才換他站（G.seat）
                 不符合的孩子首頁什麼都沒有。名冊最下面有一個小黑卷，誰都找得到、誰都可以打（G.on('roster')）
     多久一次    一天最多一場。打贏：他回去想更難的，休息 2～3 天；沒打贏：隔天就可以再打（M.nx）
     怎麼打      選國語或數學，5 題，都是這孩子最可能忘記的。兩天內出過的不再出（M.lg），埋在膠囊裡的字不出（safe）
                 國語沒有注音：① 幾個語詞少了同一個字（ones）② 長得很像的兩個字，各放回自己的位子（pairs：題庫的語詞、cap-duo.js 的句子）③ 只給意思，整個語詞寫出來（phrases）
                 數學是考卷上比較難的那幾種題型，數字換新的（sums）
                 寫完按「出招」才知道對不對。太潦草可以重寫一次，不算錯。對一題掉一塊盔甲：右肩、左肩、胸甲、頭盔，第五下才倒
     寫錯一題    他補回一塊盔甲（一塊都還沒掉就舉起盾牌）→ 當場看一次、蓋起來寫（第二次還不行，就照著淡淡的描）→ 補回去的又掉了 → 多一題新的。錯兩題還是打得贏
                 錯到第 3 題，今天就先到這裡：前兩題剛剛訂正過了，第 3 題只看一眼，明天的考卷一定先考（easy.again）
     打贏        4 秒內演完：用這次學會的奧義打倒他 → 黑圈裡是奧義的印章，下面是他說的一句話、今天打倒他的 5 題（孩子自己的筆跡）、回桌上
                 學會的奧義（ULT，照順序，共 6 個），以後平常的決戰最後一擊也會用（一張換一個；剛學會的先用）
                 六個都學會以後，他變成對手兼朋友：盔甲換成亮的（SWAP）、說的話也不一樣；再打贏一次，把自己的筆送給孩子（「忘不了筆」，筆盒裡多一枝，gift）
                 漫畫下一集請他客串：Story.guest 放一筆 { d, who: 'king', say, ink }（沒有漫畫也沒關係）
     高手紀錄    ACH：有條件、難度星星、寫到第幾個、哪一天做到。在黑色的信裡看得到，不是抽的
   寫到一半離開，同一天回來接著打（run，連訂正到一半都記得）。每一題照規則記進每日複習：對＝ok；錯＝hard（國語，因為沒有注音本來就比較難）或 fail（數學）。
   cap-duo.js 裡有幾個字題庫沒有（睛、福、度、遇、渴、末、朗、桶、反），是中年級以前常見的字，課本教過了沒有還沒核對；這幾個字寫錯不記進每日複習。
   存在 Game.store.master＝{ w 打贏幾次, d 最近比是哪一天, nx 哪一天起可以再比, ok 那天打掉幾塊, best 最多打掉幾塊, use 奧義用到第幾次, seen 看過幾個奧義, by { cn, ma 各打贏幾次 }, a { 紀錄: [做到幾次, 哪天達成] },
       lg { 字、語詞或卡片: 哪天出過 }, ls { d 信最近哪天放在桌上, n 連續放了幾天 }, wt 從哪天開始等桌上的位子, z 哪天有隊員還在睡, pen 哪天送了筆,
       run 打到一半的 { v 2, d, s, i 第幾題, n 現在一共幾題, q 題目（5 題＋2 題預備）, r 每題 1 對／0 錯／2 訂正好了, k 每題的筆跡, x 錯幾題, fix 1＝正在訂正 } }
       舊存檔的 last、show 不用了：last 會搬到 lg；打到一半的舊存檔當作還沒打
   給別的檔案用的：Game.okugi(x) → 有學會奧義就演，回傳 true（evolve.js 用）；Master.hard(科目, 幾題)、Master.item(卡片, 題型) → 難題借給 maker.js；Master.svg → 漫畫請他客串。　試玩用：Master.start('cn')、Master.open()、Master.fit()
   樣式在 master.css（class 都是 ms 開頭）。放在 rota.js 後面、capsule.js 和 alive.js 前面。
   ===================================================================== */
(function (root) {
  'use strict';
  var G = root.Game, F = root.FX, P = root.Paper, S = root.SRS, HW = root.HW, B = root.REVIEW_BANK, $ = G.$, $$ = G.$$, el = G.el, U = root.Master = {}, NAME = '遺忘之王';
  var M = G.store.master = G.store.master || {}; ['w', 'd', 'ok', 'best', 'use', 'seen'].forEach(function (k) { M[k] = M[k] || 0; }); M.by = M.by || {}; M.a = M.a || {};
  if (!M.lg) { M.lg = {}; (M.last || []).forEach(function (id) { M.lg[key(id)] = M.d; }); } if (M.nx == null) M.nx = M.d ? M.d + (M.ok > 4 ? 3 : 1) : 0; if (M.run && M.run.v !== 2) { if (M.run.d === S.dayNum()) M.nx = M.run.d; M.run = null; } delete M.last; delete M.show;
  function key(id) { return String(id).replace(/^cn[^:]*:/, ''); }
  function pal() { return M.w >= 6; } // 六個奧義都學會了：對手兼朋友
  function pa(d, f, s, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (x || '') + '/>'; }
  function svg(vb, h, cls) { return '<svg viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + h + '</svg>'; }
  function flip(h) { return '<g transform="translate(420 0) scale(-1 1)">' + h + '</g>'; }
  function wait(ms) { return F.wait(F.calm ? Math.min(ms, 60) : ms); }
  function read(ms) { return F.wait(ms); } // 有字要讀的地方：減少動態的時候也照等
  function buried(t) { return !!(G.buried && t && G.buried(t)); }
  function veil(t) { return t.split('').map(function (c) { return buried(c) ? '？' : c; }).join(''); } // 還埋在膠囊裡的字，招式的名字裡也先遮起來

  /* ---------- 隱藏頭目：黑盔甲、斷角、會發光的眼睛（紫色、金色，不要紅光）。盔甲 data-p＝第幾塊，掉光才看得到真面目；0 是盾牌 ---------- */
  var SWAP = { '#5a4f86': '#eef2ff', '#2b2348': '#8d9fe2', '#120d22': '#33428f', '#443a6b': '#b9c6f4', '#171029': '#3a4a9c', '#2b1c58': '#1f7f96', '#0c0614': '#0c2438', '#4d3c96': '#55c9dc', '#6a55b8': '#7fdcea', '#7f72b5': '#ffffff', '#8478bb': '#ffffff', '#191126': '#1c2750', '#372a57': '#4358a8', '#1b1230': '#16305a' }; // 變成朋友以後的盔甲顏色
  var OUT = '#07040f', ARM = 'url(#msA)', ARM2 = 'url(#msB)', TRIM = '#d8ae55';
  U.svg = function (o) {
    o = o || {}; var n = Math.max(0, o.off || 0), d = '<defs><linearGradient id="msA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4f86"/><stop offset=".4" stop-color="#2b2348"/><stop offset="1" stop-color="#120d22"/></linearGradient><linearGradient id="msB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#443a6b"/><stop offset="1" stop-color="#171029"/></linearGradient><linearGradient id="msC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1c58"/><stop offset="1" stop-color="#0c0614"/></linearGradient><linearGradient id="msH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaff"/><stop offset="1" stop-color="#8f86bd"/></linearGradient></defs>', h;
    var spike = 'M150 214L96 196L30 206L2 160L20 214L-14 226L30 250L24 292L70 268L132 286Z';
    h = d + '<g class="msCape">' + pa('M150 176C70 200 34 300 6 470L44 440L70 474L104 442L140 476L180 446L210 478L240 446L280 476L316 442L350 474L376 440L414 470C386 300 350 200 270 176Z', 'url(#msC)', OUT, 5) + pa('M120 230C90 300 78 370 74 440M300 230C330 300 342 370 346 440', 0, '#4d3c96', 4) + '</g>'
      /* 劍：豎在旁邊，劍尖是毛筆 */
      + '<g class="msSword">' + pa('M358 330L352 60Q364 -30 372 -46Q386 -26 392 60L386 330Z', '#cfc7ef', OUT, 5) + pa('M372 -40L372 320', 0, '#fff', 5) + pa('M352 62Q364 -30 372 -46Q386 -26 392 62Q372 84 352 62Z', 'var(--g)', OUT, 4) + pa('M330 330H414L402 350H342Z', TRIM, OUT, 5) + pa('M364 350H380V420H364Z', '#3a2350', OUT, 5) + '</g>'
      + pa('M210 190L112 66L128 226ZM210 190L308 66L292 226Z', '#1b1230', OUT, 5) + pa('M124 96L140 206M296 96L280 206', 0, '#6a55b8', 5)
      + pa('M134 206L286 206L306 330L276 480L144 480L114 330Z', '#191126', OUT, 5) + pa('M160 380L260 380M150 420L270 420', 0, '#372a57', 6)
      /* 手臂 */
      + flip(pa('M66 250L40 322L62 398L104 392L96 330L118 262Z', ARM2, OUT, 5) + pa('M36 326L74 312L104 330L100 356L56 362Z', ARM, OUT, 5)) + pa('M66 250L36 330L30 408L78 412L98 334L118 262Z', ARM2, OUT, 5) + pa('M26 352L64 334L96 350L88 376L28 384Z', ARM, OUT, 5) + pa('M30 404L20 440L36 456L52 448L66 458L80 436L78 408Z', '#2b2348', OUT, 5)
      + flip(pa('M32 386L22 412L40 430L74 428L88 404L84 384Z', '#2b2348', OUT, 5) + pa('M34 404H80M36 418H74', 0, OUT, 3))
      /* 核心：胸甲掉了才看得到 */
      + '<g class="msCore"><circle cx="210" cy="292" r="47" fill="#07040f" stroke="var(--g)" stroke-width="6"/><text x="210" y="317" text-anchor="middle" font-size="68" font-weight="700" fill="var(--g)" style="font-family:var(--kai)">忘</text>' + pa('M163 292L130 272M257 292L290 272M176 326L152 352M244 326L268 352', 0, 'var(--g)', 5) + '</g>'
      + part(3, n, pa('M210 226L300 204L322 282L268 356L210 384L152 356L98 282L120 204Z', ARM, OUT, 6) + pa('M210 226V384M120 204L152 300L210 330L268 300L300 204', 0, TRIM, 5) + pa('M210 252L226 280L210 312L194 280Z', 'var(--g)', OUT, 4) + pa('M112 276L150 336M308 276L270 336', 0, '#7f72b5', 4))
      /* 真面目：銀髮、半張臉的疤 */
      + '<g class="msFace">' + pa('M210 44C150 40 126 92 132 150L104 236L140 214L136 276L170 226L250 226L284 276L280 214L316 236L288 150C294 92 270 40 210 44Z', 'url(#msH)', OUT, 5) + pa('M162 104L166 158L190 192L210 204L230 192L254 158L258 104Q210 74 162 104Z', '#efe6f7', OUT, 5) + pa('M168 126L200 138L198 144L172 139ZM252 126L220 138L222 144L248 139Z', '#1b1230', OUT, 3) + pa('M181 136l8 4M239 136l-8 4', 0, 'var(--g)', 6, ' class="msEye"') + pa('M166 118L202 131M254 118L218 131', 0, '#1b1230', 5) + pa('M236 108L230 168M226 148l14 4', 0, '#a89ad6', 3.5) + pa('M194 181Q212 189 230 175', 0, '#2a1b3d', 4) + pa('M210 140L205 164L212 166', 0, '#b9a8cf', 3.5)
      + pa('M210 40C176 40 150 70 146 122L166 100L170 140L186 92L198 124L212 78L224 116L236 88L250 134L254 100L274 122C270 70 244 40 210 40Z', 'url(#msH)', OUT, 5) + pa('M178 62L170 104M212 52V84M242 62L250 100', 0, '#fff', 3) + '</g>'
      + part(4, n, pa('M170 70C120 66 84 34 82 -36C108 2 140 12 188 26Z', '#d9cfee', OUT, 5) + pa('M100 -4L116 -12M118 22L132 8', 0, '#8f80b8', 4) + flip(pa('M170 70C120 66 96 44 90 14L108 14L104 -4C126 14 150 18 188 26Z', '#d9cfee', OUT, 5) + pa('M118 34L130 18', 0, '#8f80b8', 4)) + pa('M210 8L258 46L274 120L250 178L210 212L170 178L146 120L162 46Z', ARM, OUT, 6) + pa('M210 8L222 66L210 108L198 66Z', TRIM, OUT, 4) + pa('M150 116L204 134L198 152L158 140ZM270 116L216 134L222 152L262 140Z', '#07040f', OUT, 4) + pa('M162 125L198 138L194 146L166 137ZM258 125L222 138L226 146L254 137Z', 'var(--g)', 0, 0, ' class="msEye"') + pa('M210 150V206M184 164L192 190M236 164L228 190M172 160L178 178M248 160L242 178', 0, OUT, 5) + pa('M168 52L156 112M252 52L264 112', 0, '#8478bb', 4))
      + part(1, n, pa(spike, ARM, OUT, 6) + pa('M36 214L92 210L136 226M40 246L88 240L128 262', 0, TRIM, 5))
      + part(2, n, flip(pa(spike, ARM, OUT, 6) + pa('M36 214L92 210L136 226M40 246L88 240L128 262', 0, TRIM, 5)))
      /* 盾牌：盔甲一塊都還沒掉的時候，補回來的就是它 */
      + part(0, o.sh ? -1 : 0, pa('M210 214L306 240V336C306 398 258 436 210 458C162 436 114 398 114 336V240Z', ARM, TRIM, 9) + pa('M210 214L306 240V336C306 398 258 436 210 458C162 436 114 398 114 336V240Z', 0, OUT, 3) + pa('M210 232V440M130 318H290', 0, TRIM, 5) + '<circle cx="210" cy="320" r="42" fill="#07040f" stroke="' + TRIM + '" stroke-width="5"/>' + pa('M196 314V302a14 14 0 0 1 28 0v12', 0, 'var(--g)', 6) + pa('M190 314H230V344H190Z', 'var(--g)', OUT, 4));
    if (pal()) h = h.replace(/#[0-9a-f]{6}/g, function (c) { return SWAP[c] || c; });
    return svg(o.vb || '-20 -62 460 536', h, 'msSvg' + (o.cls ? ' ' + o.cls : ''));
  };
  function part(k, n, h) { return '<g class="msP" data-p="' + k + '"' + (k <= n ? ' style="visibility:hidden"' : '') + '>' + h + '</g>'; } // 掉了的先藏起來，他撿回去的時候再出來
  var FLAME = svg('0 0 40 52', pa('M20 3C24 16 36 20 35 34C34 45 28 50 20 50C11 50 5 44 5 34C5 26 11 24 12 14C17 17 19 11 20 3Z', 'var(--g)', OUT, 4) + pa('M20 26C22 32 27 34 26 40C25 45 23 46 20 46C16 46 14 43 14 39C14 34 19 33 20 26Z', '#fff'));

  /* ---------- 出題：最可能忘記的排前面 ---------- */
  var VAGUE = '週丟凶嘗拚託蓆仍穫彿彷兇', HARD = { ordReverse: 5, ordTimes: 5, ordUnitPrice: 5, ordWord: 5, decWord2: 5, bambooOverlap: 5, ordSale: 4, isoPerim: 4, decTenths: 4, compose: 4, km3: 4, div32: 4, mul32: 4, decPuzzle: 4, write: 4, wan: 3, decSub: 3, ordMix: 3, ordMixP: 2, ordMD: 3, decM: 3, decBuild: 2, decCount: 3, decWord: 3, div22: 3, angle: 2, addsub: 2, seq: 2, decAdd: 2, km2: 3 }, LONG = { mul32: 1, div32: 1, addsub: 1, compose: 1 }; // LONG：算比較久的，一次最多一題
  var DUO = '晴睛 驕轎 幅福 渡度 偶遇 褐渴 未末 迎仰 護獲 朗郎 既即 統桶 返反'.split(' '), NOT = '戶護'; // cap-duo.js 裡，兩個字都有筆順資料、題庫沒有的那個字也很常見的。NOT：只是同音、長得不像的
  function open(st, c) { return S.unitOn(st, c.u, c.later); }
  function safe(c) { return !(P.skip && P.skip(c)); } // 還埋在膠囊裡的、今天剛挖出來的，都不出
  function hot(ks) { return ks.reduce(function (a, k) { var d = M.lg[k]; return d ? Math.max(a, d) : a; }, 0); } // 這一題最近哪天出過
  function risk(st, c) { var r = st.cards[c.id], t = G.today; return (r ? Math.min(30, t - (r.last || t)) + (r.due <= t ? 5 : 0) + Math.min(4, r.ng || 0) * 4 + (r.last === t ? -26 : 0) : 0) + Math.random() * 5; }
  function rank(l) { l.forEach(function (q) { var d = hot(q.key), n = G.today - d; if (d) q.z -= n < 3 ? 1000 - n : Math.max(0, 30 - n * 1.5); }); return l.sort(function (a, b) { return b.z - a.z; }); } // 今天、昨天、前天出過的排到最後面（沒有別的了才會出）；兩個星期內出過的也往後排，每次來都有新的
  function gap(st, c) { var r = st.cards[c.id]; return r && r.last ? G.today - r.last : 0; }
  function hole(w, c, t) { return w.split(c).join('<i class="msHole">' + (t || '') + '</i>'); }
  function short(c) { return (c.tx || '').replace(/[…。]/g, ''); }
  /* 為什麼挑這一題（他說的話，都是真的）。他是在跟孩子搶字，不是在笑孩子 */
  function why(st, c, tot) { var r = st.cards[c.id], n = r && r.last ? G.today - r.last : 0, w = c.type === 'num' ? '這一題' : c.type === 'write' ? '這個字' : '這個語詞'; return n > 6 ? w + '，' + n + ' 天沒見了。還在你那裡嗎？' : r && r.ng > 1 ? w + '，你跟我搶過 ' + r.ng + ' 次。' : r && r.res === 'fail' ? w + '，上次差一點被我拿走。' : tot > 14 ? tot + ' 畫！這麼難的字，你也記得？' : ''; }
  function pick(l) { return l[Math.floor(Math.random() * l.length)]; }
  function wcards(st) { return B.cards.filter(function (c) { return c.type === 'write' && c.s === 'cn' && open(st, c) && HW.has(c.c) && safe(c) && VAGUE.indexOf(c.c) < 0; }); }

  /* ① 幾個語詞少了同一個字 */
  function ones(st, W) {
    return rank(W.filter(function (c) { return c.w.length > 1; }).map(function (c) {
      var l = c.w.slice(0, 3), t = short(c); if (l.length < 3 && t.indexOf(c.c) >= 0 && t.length < 13) l = l.filter(function (w) { return t.indexOf(w) < 0; }).concat(t);
      return { t: 'one', ids: [c.id], key: [c.c], z: risk(st, c) + Math.max(0, c.tot - 9) * 1.3, tot: c.tot, gap: gap(st, c), ask: '少了同一個字', q: l.map(function (w) { return '<b>' + hole(w, c.c) + '</b>'; }).join(''), boxes: [{ k: 'han', want: c.c }], say: why(st, c, c.tot) || pick(['沒有注音。你還寫得出來吧？', '只給你語詞。猜到是誰了嗎？']), ans: l.join('、') };
    }));
  }
  /* ② 長得很像的兩個字。有句子的（cap-duo.js）放回句子裡；沒有句子的，各給幾個語詞 */
  function pairs(st, W) {
    var by = {}, out = [], done = {}; W.forEach(function (c) { by[c.c] = c; });
    function add(ch, o) { var cs = ch.map(function (x) { return by[x]; }), k = cs.filter(Boolean), z = 0; k.forEach(function (c) { z += risk(st, c) / k.length; if ((st.cards[c.id] || {}).last === G.today) z -= 26; }); done[ch.slice().sort().join('')] = 1; out.push(Object.assign({ t: 'twin', ids: cs.map(function (c) { return c ? c.id : ''; }), key: ch, z: z + (o.k === 'duo' ? 4 : 0), tot: Math.max.apply(null, k.map(function (c) { return c.tot; })), gap: Math.min.apply(null, k.map(function (c) { return gap(st, c); })), ask: '兩個字長得很像', say: pick(['雙胞胎來了。誰是誰？', '他們兩個很像喔。看清楚再出招。', '一個放錯，兩個都會跑掉。']) }, o)); }
    (root.CapDuo ? root.CapDuo.list : []).forEach(function (p) {
      if (DUO.indexOf(p.key) < 0 || !p.ch.some(function (c) { return by[c]; }) || !p.ch.every(HW.has) || p.ch.some(function (c) { return !by[c] && B.cards.some(function (x) { return x.type === 'write' && x.c === c; }); }) /* 題庫有、可是還沒教到的 */ || buried(p.tx.replace('甲', p.ch[0]).replace('乙', p.ch[1]) + p.w.join(''))) return;
      add(p.ch, { k: 'duo', q: '<span>' + p.tx.replace('甲', '<i class="msHole">1</i>').replace('乙', '<i class="msHole">2</i>') + '</span>', boxes: p.ch.map(function (c, k) { return { k: 'han', want: c, top: '<i class="msNo">' + (k + 1) + '</i>' }; }), ans: p.w.map(function (w, k) { return w.replace('＿', p.ch[k]); }).join('、'), tip: p.ch.map(function (c, k) { return '<b>' + c + '</b>' + p.say[k]; }).join('　') });
    });
    W.forEach(function (a) { var t = root.Twins.of(a.c); W.forEach(function (b) {
      if (a.c >= b.c || NOT.indexOf(a.c + b.c) >= 0 || done[[a.c, b.c].sort().join('')] || t.indexOf(b.c) < 0 && root.Twins.of(b.c).indexOf(a.c) < 0) return; var l = [[a, b], [b, a]].map(function (z) { return z[0].w.filter(function (w) { return w.length < 5 && w !== z[0].c && w.indexOf(z[1].c) < 0 && z[1].w.indexOf(w.replace(z[0].c, z[1].c)) < 0; }).slice(0, 2); }); /* 換成另一個字也對的（振動、震動）不用 */ if (!l[0].length || !l[1].length) return;
      add([a.c, b.c], { k: 'bank', q: '', boxes: [a, b].map(function (c, k) { return { k: 'han', want: c.c, top: l[k].map(function (w) { return '<b>' + hole(w, c.c) + '</b>'; }).join('') }; }), ans: l[0][0] + '、' + l[1][0] });
    }); }); return rank(out);
  }
  /* ③ 整個語詞寫出來。有句子的給意思和句子；只有意思的，先印一個字，才不會寫成別的詞 */
  function phrases(st) {
    var sen = {}, by = {}; B.cards.forEach(function (c) { if (/^cnf/.test(c.id) && c.a) sen[c.a] = c; if (c.type === 'write') by[c.c] = c; });
    return rank(B.cards.filter(function (c) { return /^cnw/.test(c.id) && open(st, c) && safe(c); }).map(function (c) {
      var w = String(c.label || '').slice(5), f = sen[w], x = w.split(''), n = f ? 0 : 1; if (w === '擾人' || w === '拚命' || x.length < 2 || !x.every(HW.has) || f && !safe(f) || buried(w)) return null;
      return { t: 'word', ids: [c.id], key: [w], ch: x, z: risk(st, c) + x.length * 2, tot: 0, gap: gap(st, c), ask: '整個語詞寫出來', q: '<span class="msMean">意思：' + c.a + '</span>' + (f ? '<span>' + P.plain(f.q).replace(/^選一個最適合的語詞：/, '').replace(/＿+/, '<u class="msGap"></u>') + '</span>' : ''), pre: n ? x[0] : '', boxes: x.slice(n).map(function (y) { return { k: 'han', want: y }; }), say: why(st, c, 0) || pick(['只有意思，沒有注音。整個語詞寫出來！', '這個語詞我藏了很久。你找得到嗎？']), ans: w, zi: x.filter(function (y) { return by[y]; }).map(function (y) { return by[y].id; }) };
    }).filter(Boolean));
  }
  /* 數學：比較難的題型，數字換新的 */
  function sums(st) {
    var out = [], long = 0; function h(c) { return HARD[c.gen || c.id.split(':')[1]]; }
    var l = rank(B.cards.filter(function (c) { return c.type === 'num' && c.s === 'ma' && open(st, c) && h(c) && safe(c); }).map(function (c) { return { c: c, key: [c.id], z: risk(st, c) + h(c) * 3 }; }));
    l.forEach(function (x) { var c = x.c, it, bx; if (out.length > 6 || LONG[c.gen] && long) return; it = P.item(c, 'num'); if (!it || /<svg|<table/.test(it.q)) return; if (LONG[c.gen]) long++; bx = it.boxes.filter(function (b) { return !b.isUnit; }).map(function (b, i) { return { k: 'num', want: b.want, pre: b.pre, unit: b.unit || (i ? '' : it.unit || '') }; });
      out.push({ t: 'num', ids: [c.id], key: x.key, tot: 0, hard: h(c), gap: gap(st, c), ask: '數學', q: it.q, boxes: bx, ex: it.ex, say: why(st, c, 0) || (h(c) > 4 ? pick(['這題我放了陷阱。<br>看清楚再出招。', '沒那麼簡單喔。<br>先想想要算什麼。']) : pick(['算給我看。', '數字我換過了。難不倒你吧？'])) }); });
    return out.slice(0, 5).sort(function (a, b) { return a.hard - b.hard; }).concat(out.slice(5)); // 前 5 題從簡單到難；後面 2 題是預備的
  }
  U.deck = function (s) {
    var st = S.load(), used = {}, seen = '', W, l, out = []; if (s === 'ma') return sums(st);
    W = wcards(st); l = { o: ones(st, W), t: pairs(st, W), w: phrases(st) };
    function want(q) { return q.key.concat(q.ch || []); } function text(q) { return (q.q + q.boxes.map(function (b) { return b.top || ''; }).join('') + (q.pre || '')).replace(/<[^>]+>/g, ''); }
    /* 同一場裡，字不重複；這一題印出來的字，也不能剛好是另一題的答案 */
    function take(k) { var i = l[k].findIndex(function (q) { var t = text(q); return want(q).every(function (c) { return !used[c] && seen.indexOf(c) < 0; }) && !Object.keys(used).some(function (c) { return t.indexOf(c) >= 0; }); }), q = l[k][i]; if (!q) return null; l[k].splice(i, 1); want(q).forEach(function (c) { used[c] = 1; }); seen += text(q); return q; }
    ['o', 't', 'w', 't', 'w', 't', 'w'].forEach(function (k) { var q = take(k) || take('o') || take('t') || take('w'); if (q) out.push(q); }); return out; // 最後兩題是預備的：寫錯一題就多一題
  };
  /* 借給「我來出題」的難題（maker.js）：國語是「少了同一個字」（沒有注音），數學是比較難的題型。
     hard(科目, 幾題) → [{ id 卡片, t 題型 }]；item(卡片, 題型) → 考卷上的一題（和 Paper.item 一樣；種子由 maker.js 固定，同一張考卷再考一次才會一樣） */
  U.item = function (id, t) {
    var c = G.bankCard(id), w, q, it; if (!c) return null; if (t !== 'lost') return P.item(c, t); if (c.type !== 'write' || !HW.has(c.c)) return null; w = words(c); if (w.length < 2) return null;
    q = w.map(function (x) { return '<b class="lsW">' + x.split(c.c).join('□') + '</b>'; }).join('　'); it = { id: id, card: c, u: c.u, label: c.label || '', type: 'lost', q: q, c: c.c, zy: c.zy, words: c.w || [], ans: c.c, boxes: [{ k: 'han', want: c.c }], ex: w.join('、') + '。「' + c.c + '」部首是' + c.bs + '，共 ' + c.tot + ' 畫。' }; return it;
  };
  function words(c) { var l = (c.w || []).slice(0, 3), t = short(c); return l.length < 3 && t.indexOf(c.c) >= 0 && t.length < 13 ? l.filter(function (w) { return t.indexOf(w) < 0; }).concat(t) : l; }
  U.hard = function (s, n) {
    var st = S.load(), long = 0, l; if (s === 'cn') return ones(st, wcards(st)).filter(function (q) { return q.tot > 9; }).slice(0, n).map(function (q) { return { id: q.ids[0], t: 'lost' }; });
    l = rank(B.cards.filter(function (c) { return c.type === 'num' && c.s === 'ma' && open(st, c) && safe(c) && HARD[c.gen || c.id.split(':')[1]] > 3; }).map(function (c) { return { c: c, key: [c.id], z: risk(st, c) }; }));
    return l.filter(function (x) { if (!LONG[x.c.gen]) return true; return !long++; }).slice(0, n).map(function (x) { return { id: x.c.id, t: 'num' }; });
  };
  function rec(q, ok) { // 記進每日複習：照它的規則排到以後再考
    var st = S.load(); q.ids.forEach(function (id, i) { var c = id && G.bankCard(id), good = ok || q.t === 'twin' && q.r && q.r[i] === 'ok'; if (c) P.record(st, { id: id, card: c }, good ? 'ok' : q.t === 'num' ? 'fail' : 'hard', false, G.today); }); S.save(st);
  }
  /* 第 3 題錯的：明天那一科的考卷一定先考（easy.js 的 again） */
  function later(q) {
    var E = G.store.easy, l = q.t === 'num' ? q.ids : q.t === 'word' ? q.zi.slice(0, 1) : q.ids.filter(function (id, i) { return id && !(q.r && q.r[i] === 'ok'); }).slice(0, 1); if (!E || !E.again) return;
    l.forEach(function (id) { E.again = E.again.filter(function (x) { return x.id !== id; }).concat([{ id: id, as: q.t === 'num' ? 'num' : 'zi', s: M.run ? M.run.s : 'cn', d: G.today }]).slice(-6); });
  }
  function logq(q) { q.key.forEach(function (k) { M.lg[k] = G.today; }); Object.keys(M.lg).forEach(function (k) { if (G.today - M.lg[k] > 14) delete M.lg[k]; }); }

  /* ---------- 高手紀錄 ---------- */
  var ACH = U.ACH = [ // k、名字、難度、條件、要幾次
    ['g7', '一星期還會', 1, '隔 7 天以上，考卷上一次寫對', 5], ['no', '不看注音', 2, '黑色考卷，沒有注音寫對', 10], ['tw', '雙胞胎高手', 2, '黑色考卷，兩個很像的字都寫對', 4], ['p3', '連續滿分', 3, '連續 3 張，一次就 100 分', 3],
    ['big', '筆畫之王', 3, '15 畫以上的字，沒有注音寫對', 8], ['g14', '兩星期還會', 4, '隔 14 天以上，一次寫對', 5], ['two', '文武雙全', 4, '國語、數學的黑色考卷都打贏', 2], ['g30', '一個月還會', 5, '隔 30 天以上，一次寫對', 3]];
  function got(k, n) { var a = ACH.filter(function (x) { return x[0] === k; })[0], m = M.a[k] = M.a[k] || [0, 0]; if (m[1]) return false; m[0] = n == null ? m[0] + 1 : n; if (m[0] >= a[4]) { m[0] = a[4]; m[1] = G.today; fresh.push(k); return true; } return false; }
  var fresh = [];
  function gaps(n) { if (n >= 7) got('g7'); if (n >= 14) got('g14'); if (n >= 30) got('g30'); }
  function date(d) { var x = new Date(d * 864e5); return (x.getUTCMonth() + 1) + '/' + x.getUTCDate(); }
  G.on('won', function (x) { gaps(x.q.gap || 0); });
  G.on('ready', function () { var n = 0, h = G.store.hist, i; for (i = h.length - 1; i >= 0 && h[i].score >= 100; i--) n++; if (!(M.a.p3 && M.a.p3[1])) got('p3', Math.min(3, n)); G.save(); });
  function achHTML() { return '<ul class="msAch">' + ACH.map(function (a) { var m = M.a[a[0]] || [0, 0]; return '<li class="' + (m[1] ? 'on' : '') + '"><b>' + a[1] + '</b><i class="msStar" aria-label="難度 ' + a[2] + '">' + '★★★★★'.slice(0, a[2]) + '<s>' + '★★★★★'.slice(a[2]) + '</s></i><small>' + a[3] + '</small>' + (m[1] ? '<em>' + date(m[1]) + ' 做到</em>' : '<span class="msBar"><u style="width:' + m[0] / a[4] * 100 + '%"></u></span><em>' + m[0] + '／' + a[4] + '</em>') + '</li>'; }).join('') + '</ul>'; }

  /* ---------- 六個奧義：全隊合體的大招。x＝{ fx 整個畫面, G 我方, K 頭目 }，每個大約 1.2 秒，最後一定打到 ---------- */
  function inks() { var l = [G.crew.cap && G.crew.cap.ink].concat(G.team().filter(function (o) { return !buried(o); }).slice(-14).map(function (o) { return o.ink; })).filter(Boolean); return l.length ? l : ['']; }
  function ink(s, c, w) { return s ? Pad.svg(s, { color: c || '#ffe9b0', width: w || 9, pad: 6 }) : ''; }
  function put(x, h, css) { var e = el(h); e.style.cssText += ';position:absolute;z-index:8;pointer-events:none;' + (css || ''); x.fx.appendChild(e); return e; }
  function an(e, fr, ms, o) { var a = e.animate(fr, Object.assign({ duration: ms, fill: 'forwards', easing: 'ease-in' }, o)); return new Promise(function (r) { a.onfinish = r; setTimeout(r, ms + ((o || {}).delay || 0) + 90); }); }
  function boom(x, n, c) { var b = F.at(x.K); F.snd('hit'); if (n > 1) F.snd('big'); F.shake(x.fx, 5 + n * 5); F.burst(b[0], b[1], { n: 8 * n, spread: 80 + n * 60, colors: c || ['#ffd23e', '#fff', '#2a1b3d'] }); }
  function dim(x) { var d = put(x, '<i class="msDim"></i>', 'inset:0;z-index:0'); an(d, [{ opacity: 0 }, { opacity: 1 }], 160); return d; }
  var ULT = U.ULT = [
    { n: '墨龍斬', i: 'M8 40C4 22 20 16 28 26C34 34 44 30 44 20C44 10 34 8 30 14M44 20L52 12M44 24L54 26M8 40L16 52', go: async function (x) {
      var a = F.at(x.G), b = F.at(x.K), w = innerWidth, d = 'M' + a[0] + ' ' + a[1] + 'C' + w * 0.1 + ' ' + b[1] * 0.4 + ' ' + w * 0.62 + ' ' + (b[1] - innerHeight * 0.34) + ' ' + Math.min(w * 0.86, b[0] + 230) + ' ' + b[1] + 'S' + (b[0] - w * 0.36) + ' ' + (b[1] + innerHeight * 0.24) + ' ' + b[0] + ' ' + b[1], s = put(x, '<svg class="msDrg"><mask id="msMk" maskUnits="userSpaceOnUse" x="-50" y="-400" width="3000" height="3000"><path class="w" d="' + d + '"/></mask><path class="o" d="' + d + '"/><path class="m" d="' + d + '"/><g mask="url(#msMk)"><path class="s" d="' + d + '"/></g></svg>', 'inset:0;width:100%;height:100%'), l = $$('path', s), L = l[1].getTotalLength(), k = Math.min(1.5, w / 560);
      var hd = put(x, '<div>' + svg('-70 -60 140 120', pa('M-26 -26Q-58 -34 -68 -58Q-40 -50 -10 -30ZM-34 -12Q-62 -10 -70 -26Q-52 -22 -30 -24Z', '#ffd23e', '#150c26', 4) + pa('M-58 -14L-44 -30L-12 -34L10 -26L34 -26L58 -16L64 -4L40 2L20 2L14 10L44 16L30 30L4 32L-18 28L-34 38L-38 24L-60 26L-48 8Z', '#1d1236', '#ffd23e', 5) + pa('M24 2L28 12L34 2M42 1L46 9L50 -1M22 13L26 4L31 14', '#fff', '#150c26', 2) + pa('M-6 -20L14 -14L-2 -8Z', '#5cc8ff', '#fff', 2.5) + pa('M54 -14Q74 -34 58 -50M50 -18Q60 -30 48 -44', 0, '#ffd23e', 4)) + '</div>', 'left:0;top:0;width:' + 130 * k + 'px'); F.snd('swish');
      l.forEach(function (p) { if (p.classList.contains('s')) return; p.style.strokeDasharray = L * 0.55 + ' ' + L * 2; an(p, [{ strokeDashoffset: L * 0.55 }, { strokeDashoffset: -L * 0.45 }], 850); });
      var fr = [], i; for (i = 0; i <= 24; i++) { var p = l[0].getPointAtLength(L * i / 24), q = l[0].getPointAtLength(Math.min(L, L * i / 24 + 6)); fr.push({ transform: 'translate(' + p.x + 'px,' + p.y + 'px) translate(-50%,-50%) rotate(' + Math.atan2(q.y - p.y, q.x - p.x) * 57.3 + 'deg)' }); } fr[24] = { transform: fr[23].transform }; setTimeout(function () { F.snd('swish'); }, 430); await an(hd, fr, 850); hd.remove(); boom(x, 4, ['#1a1030', '#ffd23e', '#fff']); await an(s, [{ opacity: 1 }, { opacity: 0 }], 200); s.remove();
    } },
    { n: '千字箭雨', i: 'M12 8L22 30M22 30l-8 -4M22 30l2 -9M30 4L40 26M40 26l-8 -4M40 26l2 -9M26 30L38 54M38 54l-9 -4M38 54l2 -10', go: async function (x) {
      var b = F.at(x.K), l = inks(), i, r = x.K.offsetWidth * 0.34, jobs = []; F.snd('swish'); for (i = 0; i < 16; i++) (function (i) { var n = put(x, '<div class="msArw">' + svg('0 0 60 130', pa('M30 2V104M30 128L16 98H44Z', '#ffd23e', '#2a1b3d', 7)) + '<span>' + ink(l[i % l.length], '#fff', 11) + '</span></div>', 'left:0;top:0;width:46px'), tx = b[0] + ((i * 7 % 16) / 15 - 0.5) * 2 * r, ty = b[1] + ((i * 5 % 11) / 10 - 0.4) * r * 1.4; n.style.opacity = 0; jobs.push(an(n, [{ opacity: 1, transform: 'translate(' + (tx - 320) + 'px,-160px) rotate(-32deg)' }, { opacity: 1, transform: 'translate(' + (tx - 40) + 'px,' + (ty - 70) + 'px) rotate(-32deg)' }], 300, { delay: i * 44 }).then(function () { n.remove(); if (i % 3 === 0) { F.snd('hit'); F.burst(tx, ty, { n: 5, spread: 60 }); x.K.animate([{ transform: 'none' }, { transform: 'translate(' + (i % 2 ? 10 : -10) + 'px,4px)' }, { transform: 'none' }], { duration: 110, composite: 'add' }); } })); })(i); await Promise.all(jobs); boom(x, 3);
    } },
    { n: '月牙斷', i: 'M40 6C16 8 6 26 12 40C18 54 36 56 48 48C30 48 24 24 40 6Z', go: async function (x) {
      var d = dim(x), a = F.at(x.G), b = F.at(x.K), w = Math.min(420, innerWidth * 0.6), n = put(x, '<div>' + svg('0 0 100 100', pa('M70 2C24 6 2 38 10 66C18 92 52 102 84 86C48 84 38 34 70 2Z', '#fff6c8', '#ffd23e', 3)) + '</div>', 'left:0;top:0;width:' + w + 'px'); F.snd('wake'); await an(n, [{ transform: 'translate(' + a[0] + 'px,' + a[1] + 'px) translate(-50%,-50%) scale(.1) rotate(-200deg)' }, { transform: 'translate(' + a[0] + 'px,' + (a[1] - 60) + 'px) translate(-50%,-50%) scale(.8) rotate(180deg)' }], 420, { easing: 'ease-out' }); F.snd('swish');
      an(n, [{ transform: 'translate(' + a[0] + 'px,' + (a[1] - 60) + 'px) translate(-50%,-50%) scale(.8) rotate(180deg)', opacity: 1 }, { transform: 'translate(' + (b[0] + innerWidth * 0.6) + 'px,' + (b[1] - 120) + 'px) translate(-50%,-50%) scale(1.3) rotate(190deg)', opacity: 1 }], 260).then(function () { n.remove(); }); await wait(170); var c = put(x, '<i class="msCut"></i>', 'left:-10%;width:120%;top:' + b[1] + 'px'); F.snd('hit'); await wait(260); boom(x, 4, ['#fff6c8', '#ffd23e', '#fff']); an(c, [{ opacity: 1 }, { opacity: 0, transform: 'rotate(-14deg) scaleY(8)' }], 260).then(function () { c.remove(); }); an(d, [{ opacity: 1 }, { opacity: 0 }], 300).then(function () { d.remove(); });
    } },
    { n: '影分身', i: 'M18 14a6 6 0 1 0 .1 0M10 46L18 28L26 46M42 14a6 6 0 1 0 .1 0M34 46L42 28L50 46M30 26a6 6 0 1 0 .1 0M22 56L30 40L38 56', go: async function (x) {
      var b = F.at(x.K), r = Math.min(innerWidth * 0.42, 330), l = inks(), i, k = []; F.snd('magic'); for (i = 0; i < 6; i++) { var t = i / 6 * 6.283 - 1.2, n = put(x, '<div class="msSha">' + (l[i % l.length] ? Crew.svg(l[i % l.length], { lv: 4, mood: 'fierce', col: '#7a69e0' }) : '') + '</div>', 'left:0;top:0;height:' + Math.min(150, innerHeight * 0.15) + 'px'), p = [b[0] + Math.cos(t) * r, b[1] + Math.sin(t) * r * 0.8]; k.push([n, p]); an(n, [{ opacity: 0, transform: 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(-50%,-50%) scale(1.8)' }, { opacity: 1, transform: 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(-50%,-50%)' }], 170, { delay: i * 40, fill: 'both' }); }
      await wait(470); for (i = 0; i < 6; i++) { var q = k[i][1], o = [2 * b[0] - q[0], 2 * b[1] - q[1]]; F.snd('swish'); an(k[i][0], [{ transform: 'translate(' + q[0] + 'px,' + q[1] + 'px) translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(' + o[0] + 'px,' + o[1] + 'px) translate(-50%,-50%) rotate(' + (i % 2 ? 40 : -40) + 'deg)', opacity: 0 }], 260); await wait(105); F.combo(i + 2); boom(x, 1); } boom(x, 4); k.forEach(function (z) { setTimeout(function () { z[0].remove(); }, 260); });
    } },
    { n: '黑洞封印', i: 'M30 30a4 4 0 1 1 6 4a10 10 0 1 1 6 -12a17 17 0 1 1 -28 14a24 24 0 0 1 10 -26', go: async function (x) {
      var d = dim(x), b = F.at(x.K), w = Math.min(520, innerWidth * 0.82), n = put(x, '<div>' + svg('-60 -60 120 120', '<circle r="22" fill="#05030a"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<g transform="rotate(' + i * 72 + ')">' + pa('M20 0C34 -18 50 -4 54 18C44 4 34 2 20 0Z', i % 2 ? '#a56bff' : '#ffd23e', '#05030a', 1.5) + '</g>'; }).join('') + '<circle r="22" fill="none" stroke="#fff" stroke-width="2.5"/>') + '</div>', 'left:' + (b[0] - w / 2) + 'px;top:' + (b[1] - w / 2) + 'px;width:' + w + 'px;z-index:1'), l = inks(); F.snd('drum'); an(n, [{ transform: 'scale(0) rotate(0)' }, { transform: 'scale(1) rotate(500deg)', offset: 0.5 }, { transform: 'scale(1.05) rotate(860deg)' }], 1000, { easing: 'ease-out' });
      l.slice(0, 8).forEach(function (s, i) { setTimeout(function () { if (x.fx.isConnected) F.fly(el('<div style="width:56px">' + ink(s, '#ffd23e', 11) + '</div>'), x.G, b, { ms: 340, spin: 300, scale: 0.3 }); }, i * 60); }); an(x.K, [{ transform: 'none' }, { transform: 'scale(1.1) rotate(-8deg)', offset: 0.25 }, { transform: 'scale(.34) rotate(560deg)' }], 960, { fill: 'none' }); await wait(940); boom(x, 5, ['#a56bff', '#ffd23e', '#fff']); an(n, [{ transform: 'scale(1.05) rotate(860deg)', opacity: 1 }, { transform: 'scale(0) rotate(980deg)', opacity: 1 }], 180).then(function () { n.remove(); d.remove(); });
    } },
    { n: '天地一筆', i: 'M4 34C14 24 40 22 54 28C46 30 48 36 54 38C40 36 18 38 8 44Z', go: async function (x) {
      var d = dim(x), b = F.at(x.K), n = put(x, '<svg class="msOne" viewBox="0 0 1000 260" preserveAspectRatio="none">' + pa('M-20 150C60 60 160 90 330 100C560 112 760 40 1020 90L1020 170C880 130 760 196 560 186C360 178 180 200 90 214C30 222 -10 200 -20 150Z', '#0b0716', '#ffd23e', 7) + pa('M60 140C200 120 420 146 620 130M640 158C760 150 860 118 980 128', 0, '#fff', 4) + '</svg>', 'left:0;width:100%;height:' + Math.min(300, innerHeight * 0.28) + 'px;top:' + (b[1] - Math.min(300, innerHeight * 0.28) / 2) + 'px'); F.snd('hug'); n.style.clipPath = 'inset(-20% 100% -20% 0)'; await wait(260); F.snd('swish'); F.snd('peel'); await an(n, [{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)' }], 330, { easing: 'cubic-bezier(.6,0,.3,1)' }); boom(x, 5); F.snd('win'); an(x.K, [{ transform: 'none' }, { transform: 'scale(1.3,.4)' }, { transform: 'none' }], 300, { fill: 'none' }); await wait(260); an(n, [{ opacity: 1 }, { opacity: 0 }], 260).then(function () { n.remove(); d.remove(); });
    } }];
  function nm(i) { return veil(ULT[i].n); }
  function seal(i, c) { return '<span class="msSeal ' + (c || '') + '">' + svg('0 0 60 60', pa(ULT[i].i, 0, 'currentColor', 5)) + '</span>'; }
  function known() { return Math.min(ULT.length, M.w); }
  function strip() { var k = known(); return '<div class="msStrip" aria-label="奧義">' + ULT.map(function (u, i) { return '<span class="' + (i < k ? 'on' : i === k ? 'nx' : '') + '">' + seal(i) + '<small>' + nm(i) + '</small></span>'; }).join('') + '</div>'; }
  /* 平常的決戰：最後一擊用奧義 */
  async function okugi(x) { var k = known(), i, u; if (!k) return false; i = M.seen < k ? k - 1 : M.use % k; M.seen = k; M.use++; G.save(); u = ULT[i]; x.title('奧義！<br>' + nm(i)); await x.w(260); if (!x.fx.isConnected) return true; if (F.calm) boom(x, 2); else await u.go(x); return true; }
  G.okugi = async function (x) { if (!await okugi(x)) return false; if (x.fx.isConnected) { F.snd('swish'); await an(x.K, [{ transform: 'none' }, { transform: 'translate(20vw,-90vh) rotate(900deg) scale(.1)' }], F.calm ? 60 : 520); } return true; }; // 完全體的時候，頭目由這裡打飛
  (function () { var h = G.hooks.payback = G.hooks.payback || []; h.unshift(async function (x) { if (known() && M.seen < known()) return okugi(x); }); h.push(okugi); })(); // 剛學會的：搶在 prank.js 前面；平常排在他後面

  /* ---------- 他把自己的筆送給孩子（pens.js 的 add） ---------- */
  var PEN = { id: 'k', n: '忘不了筆', need: 0, say: '遺忘之王送的。用它寫過，就忘不了。' };
  function gift() { // 黑色的墨，外面一圈金邊
    var N = root.Pens; if (!N || !N.add || N.get('k')) return; N.add(PEN); var seg = N.seg, dot = N.dot, one = N.one, icon = N.icon, hue = N.hue, color = N.color, up = N.up;
    function line(g, s, i, w, c) { var a = s[i - 1], b = s[i], z = s[i - 2] || a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (i === s.length - 1) g.lineTo(b[0], b[1]); g.stroke(); }
    N.seg = function (g, me, s, i) { if (me.pen !== 'k') return seg.apply(this, arguments); var w = me.lw * (Math.min(me.w, me.h) < 130 ? 0.8 : 1), j; line(g, s, i, w * 1.7, '#d3a53c'); for (j = Math.max(1, i - 4); j <= i; j++) line(g, s, j, w * 0.95, '#1d1040'); };
    N.dot = function (g, me, p) { if (me.pen !== 'k') return dot.apply(this, arguments); [[0.85, '#d3a53c'], [0.48, '#1d1040']].forEach(function (z) { g.fillStyle = z[1]; g.beginPath(); g.arc(p[0], p[1], me.lw * z[0], 0, 7); g.fill(); }); };
    N.one = function (pen, s, i, w) { if (pen !== 'k') return one.apply(this, arguments); var d = ' d="' + Pad.path(s) + '"'; return '<path' + d + ' stroke="#d3a53c" stroke-width="' + (w * 1.55).toFixed(1) + '"/><path data-i="' + i + '"' + d + ' stroke="#1d1040" stroke-width="' + (w * 0.85).toFixed(1) + '"/>'; };
    N.up = function (me, s) { if (me.pen !== 'k') return up.apply(this, arguments); F.tone(196, 0, 0.16, 'triangle', 0.06, 294); F.tone(1175, 0.03, 0.18, 'sine', 0.03); return true; };
    N.icon = function (id) { return id !== 'k' ? icon.apply(this, arguments) : svg('0 0 48 100', pa('M13 58h22c1 14-5 26-11 38-6-12-12-24-11-38z', '#b78cff', '#241a3d', 4) + pa('M17 76c5 3 9 3 14 0-2 8-4 13-7 19-3-6-5-11-7-19z', '#1d1040') + '<rect x="14" y="6" width="20" height="54" rx="4" fill="#1d1040" stroke="#241a3d" stroke-width="4"/>' + pa('M19 12v42M29 12v42', 0, '#d3a53c', 3) + pa('M24 20l5 8-5 8-5-8z', '#ffd23e', '#241a3d', 2)); };
    N.hue = function (id) { return id === 'k' ? '#5b3fb0' : hue.apply(this, arguments); }; N.color = function (id) { return id === 'k' ? '#1d1040' : color.apply(this, arguments); };
  }
  if (M.pen) gift();

  /* ---------- 誰會看到他、哪一天 ---------- */
  function did() { return G.store.hist.filter(function (h) { return h.d === G.today; }); }
  function strong(s) { var l = G.store.hist.filter(function (h) { return h.s === s; }).slice(-2); return l.length > 1 && l.every(function (h) { return h.score >= 90; }); }
  function fit() { var h = G.store.hist, z = h[h.length - 1], t = did(); if (!G.crew.cap || !z || M.z === G.today || z.score < 80 || t.some(function (x) { return x.score < 80; })) return false; return !!t.length && z.score >= 90 || ['cn', 'ma', 'na', 'so'].some(strong); }
  function live() { return !!(M.run && M.run.d === G.today); }
  function can() { return live() || G.today >= M.nx; }
  G.on('end', function () { if (G.sh && G.sh.q.some(function (q) { return q.rest && !q.fixed; })) { M.z = G.today; G.save(); } });
  function busy() { var D = root.Daily, k; if (D) for (k in D.busy) try { if (D.busy[k]()) return true; } catch (e) {} return false; } // 有人還被抓走
  function free() { var d = G.store.draft, n = G.nick && G.nick('cap'); return !(d && d.d === G.today) && !busy() && !(n && !n.i) && (did().length > 0 || !root.Daily || !root.Daily.today()); } // 沒有寫到一半的考卷、隊長沒有舉著空白的名牌；還沒寫今天的考卷時，也沒有輪到別的開場
  /* 今天要不要把信放在桌上（放了兩天沒人理，就隔三天再放）。回傳 'new'＝今天第一次放 */
  function post() { var L = M.ls = M.ls || { d: 0, n: 0 }, d = G.today; if (L.d === d) return 'old'; if (L.n > 1) { if (d - L.d < 4) return ''; L.n = 0; } L.d = d; L.n++; G.save(); return 'new'; }
  /* 桌上的信：捲起來的黑色紙、金色的帶子，旁邊一根蠟燭 */
  function roll() { return '<span class="msLtr">' + svg('0 0 112 104', '<g class="msCn">' + pa('M78 58H98V98H78Z', '#efe3ff', '#241a3d', 4) + pa('M78 62Q83 74 86 62Q90 70 98 60', '#fffaf0', '#241a3d', 3) + pa('M70 98H106', 0, '#d8ae55', 7) + pa('M88 58V50', 0, '#241a3d', 3.5) + '<g class="msFl">' + pa('M88 18C92 30 101 34 100 44C99 52 94 55 88 55C82 55 77 51 77 44C77 36 84 32 88 18Z', '#a978ff', '#241a3d', 3.5) + pa('M88 34C90 40 94 42 93 47C92 50 90 51 88 51C85 51 83 49 83 46C83 42 87 40 88 34Z', '#ffe58a') + '</g></g>' + pa('M10 66L64 44Q74 42 77 52Q79 62 70 68L18 92Q8 95 4 85Q1 74 10 66Z', '#1c1233', '#07040f', 4.5) + pa('M12 68Q20 72 17 82Q14 91 8 88', 0, '#6a55b8', 3.5) + pa('M20 65L64 47', 0, '#4d3c96', 4) + pa('M34 55L45 80M42 52L53 77', 0, '#d8ae55', 5) + '<circle cx="44" cy="67" r="10.5" fill="#d8ae55" stroke="#07040f" stroke-width="4"/>' + pa('M44 61L48 67L44 73L40 67Z', '#a978ff', '#07040f', 2)) + '</span>'; }
  var seat0 = G.seat; G.seat = function () {
    var r = seat0 && seat0() || null, n, put = !!M.ls && M.ls.d === G.today && M.d !== G.today; /* 今天放在桌上了、還沒打：再寫一張考卷回來也還在 */ if (G.phase !== 'home' || !G.crew.cap || !can() || !(live() || free() && (put || fit()))) return r;
    if (r) { if (busy()) return r; if (!live() && !put) { if (!M.wt || G.today - M.wt > 6) { M.wt = G.today; G.save(); } if (G.today - M.wt < 2) return r; } } // 位子上有人：先讓他，等兩天
    n = live() ? 'old' : post(); if (!n) return r;
    return { label: '一封黑色的信', html: roll(), hi: n === 'new' ? '桌上有一封<br>黑色的信……' : '', tap: function (e) { var a = F.at($('.msFl', e) || e); F.snd('magic'); F.burst(a[0], a[1], { n: 9, spread: 60, up: 40, colors: ['#a978ff', '#ffe58a', '#fff'] }); setTimeout(function () { if (e.isConnected && !$('.pnBg')) letter(); }, F.calm ? 0 : 240); } };
  };

  /* ---------- 黑色的信：點了才打開。說的話看今天是什麼情形 ---------- */
  function talk() {
    if (live()) return ['還沒分出勝負呢。', '剩下的題目，我幫你留著。']; if (!can()) return M.ok > 4 ? ['我回去想更難的了。', '想好了，就寫信給你。'] : ['你還差一點。', '明天我換一批題目等你。'];
    if (pal()) return M.pen ? ['老朋友，再比一場？', '我又想到新的題目了。'] : ['我們當朋友吧！', '再贏我一次，<br>我的筆就送你。']; if (!M.d) return fit() ? [did().length ? '你今天很厲害。' : '你最近很厲害。', '敢跟我比一場嗎？'] : ['被你找到了。', '想跟我比一場嗎？'];
    return M.ok > 4 ? ['我想到更難的了。', '再跟我比一場？'] : ['我換了一批題目。', '這次，看你的了。'];
  }
  function letter() {
    var ok = can(), k = known(), t = talk(), both = strong('cn') === strong('ma'), first = !M.d, p, c;
    p = Sheet.panel({ cls: 'msLet', close: true, html: '<div class="msCard"><div class="msWho">' + U.svg({ vb: '-20 -62 460 420' }) + '</div><div class="msTxt"><h2>' + t[0] + '</h2><p>' + t[1] + '</p><small>' + NAME + '</small></div>' + (ok ? '<p class="msRule"><b>5 題</b>大約 3 分鐘。寫錯一題，他會補回一塊盔甲，<br>你再把它打下來就好。</p>' : '')
      + '<div class="msNext">' + (k < 6 ? seal(k) + '<span>' + (ok ? '打贏學會' : '下一個') + '奧義' + '一二三四五六'[k] + '<b>' + nm(k) + '</b></span>' : seal(5) + '<span>六個奧義都學會了<b>打贏 ' + M.w + ' 次</b></span>') + '<button type="button" class="msMore">高手紀錄</button></div>'
      + (ok ? '<div class="msGo">' + (live() ? '<button type="button" data-next data-s="' + M.run.s + '">接著打第 ' + (M.run.i + 1) + ' 題</button>' : ['cn', 'ma'].map(function (s) { return '<button type="button" data-s="' + s + '"' + (both || strong(s) ? '' : ' class="msLow"') + '>用' + P.SUBJ[s] + '比</button>'; }).join('')) + '</div>' : '') + '<i class="msRod"></i><i class="msRod msR2"></i></div>' });
    c = $('.msCard', p.body); F.snd('page'); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); });
    /* 從中間往上下兩邊打開 */
    var H = c.offsetHeight / 2, o = { duration: 380, easing: 'cubic-bezier(.3,.8,.4,1)' }; G.anim(c, [{ clipPath: 'inset(calc(50% - 12px) -20px calc(50% - 12px) -20px)' }, { clipPath: 'inset(-20px -20px -20px -20px)' }], o); $$('.msRod', c).forEach(function (r, i) { G.anim(r, [{ transform: 'translateY(' + (i ? -H : H) + 'px)' }, { transform: 'none' }], o); });
    if (!F.calm) { var w = $('.msWho .msSvg', c), eye = $$('.msEye', w); w.animate([{ filter: 'brightness(0)', transform: 'translateY(26px)' }, { filter: 'brightness(0)', transform: 'none', offset: 0.55 }, { filter: 'brightness(1)', transform: 'none' }], { duration: first ? 1000 : 620, easing: 'ease-out' }); eye.forEach(function (e) { e.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: first ? 1000 : 620 }); }); setTimeout(function () { if (c.isConnected) F.snd('magic'); }, first ? 520 : 320); }
    $('.msMore', c).onclick = book; $$('.msGo button', c).forEach(function (b) { b.onclick = function () { F.snd('stamp'); var s = b.getAttribute('data-s'); p.el.remove(); document.documentElement.classList.remove('noScroll'); U.start(s); }; }); return p;
  }
  U.open = letter; U.fit = fit; U.data = M;
  function book() { var p = Sheet.panel({ cls: 'msBook', close: true, html: '<h3>奧義</h3>' + strip() + '<p class="msHow">' + (known() < 6 ? '打贏一次學會一個。下一個：<b>' + nm(known()) + '</b>' : '六個都學會了！') + '</p><h3>高手紀錄</h3>' + achHTML() }); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); }
  /* 名冊最下面，一個不起眼的小黑卷：誰都找得到 */
  G.on('roster', function (x) { if (x.page !== 'team' || !x.book || !G.crew.cap) return; var b = el('<button type="button" class="msOpen" aria-label="一個黑色的小紙卷">' + roll() + '</button>'); x.book.appendChild(b); b.onclick = function () { F.bump(b, 1.15); letter(); }; });

  /* ---------- 比一場 ---------- */
  var SAY = { // 每一組：平常／變成朋友以後
    hi: ['我是遺忘之王。<br>來搶你記得的東西！', '老朋友，我換了新盔甲。<br>你也變強了吧？'],
    re: ['你回來了。<br>剩下的題目都在這裡。', '回來啦？<br>我等你好久了！'],
    hit: [['……有點意思。', '兩塊了。別得意。', '你看到我的核心了。', '好久沒有人看過我的臉。'], ['漂亮！', '好快。你又進步了。', '哈，核心又被你找到了。', '還是被你看到臉了。']],
    miss: [['呼，好險！<br>這塊盔甲，我撿回來了。', '又撿回一塊！<br>你還打得贏，再來。'], ['好險！這塊先還我。', '哈哈，又補好了。再來！']],
    back: [['這個字，還你。<br>盔甲又掉了……', '你又拿回去了。<br>好，再一題。'], ['拿回去了！真快。', '果然難不倒你。']],
    end: ['你還差一點。<br>明天我換一批題目等你。', '今天換我贏一次！<br>明天再比。'], last: ['……不可能。你全部都記得？', '哈哈！又是你贏！']
  }, BYE = ['我就是「忘記」。<br>今天，是你贏了。', '過了這麼多天，你都還記得。', '字在你手上，我搶不走。', '我最怕的，就是<br>每天都寫一點點的人。', '你記得的，已經比我多了。', '六招都被你學走了。<br>以後，我當你的朋友吧。'];
  function off() { $$('.msRoom').forEach(function (e) { e.remove(); }); document.documentElement.classList.remove('noScroll'); } G.on('plan', off); G.on('before', function () { off(); });
  U.start = async function (s) {
    var run = live() ? M.run : null, l; if (!run) { if (!can()) return; l = U.deck(s); if (l.length < 5) return; run = M.run = { v: 2, d: G.today, s: s, i: 0, n: 5, q: l, r: [], k: [], x: 0, fix: 0 }; M.d = G.today; M.nx = G.today + 1; M.ok = 0; delete M.wt; M.ls = { d: 0, n: 0 }; G.save(); } s = run.s; fresh = [];
    var fr = pal() ? 1 : 0, T = function (k, i) { var v = SAY[k][fr]; return Array.isArray(v) ? v[i % v.length] : v; }; P.loadStd([].concat.apply([], run.q.map(function (q) { return q.t === 'num' ? [] : q.boxes.map(function (b) { return b.want; }); })).filter(function (c) { return DUO.join('').indexOf(c) >= 0 || B.cards.some(function (x) { return x.type === 'write' && x.c === c; }); })); // 只抓有筆順資料的
    G.clean(); G.go('black'); G.bar('黑色考卷', true); document.documentElement.classList.add('noScroll');
    function count() { return run.r.filter(function (r) { return r === 1; }).length; }
    var ok = count() - (run.fix ? 1 : 0), bg = el('<div class="msRoom ' + (s === 'ma' ? 'msMa' : 'msCn') + '"><div class="msStage"><i class="msSun"></i><i class="msFog"></i><div class="msBoss"><div class="msIn">' + U.svg({ off: ok, sh: ok < 0 }) + '</div></div><div class="msTeam"></div><div class="msHud"><b>' + NAME + '</b><span class="msLife">' + FLAME + FLAME + FLAME + '</span></div><div class="msSlots"></div><p class="msSay"></p></div><div class="msDesk"></div><div class="msFx"></div></div>');
    bg.style.top = $('.bar').getBoundingClientRect().height + 'px'; document.body.appendChild(bg);
    var st = $('.msStage', bg), Bo = $('.msBoss', bg), In = $('.msIn', bg), say = $('.msSay', bg), desk = $('.msDesk', bg), fx = $('.msFx', bg), team = $('.msTeam', bg), pads = [];
    var mates = G.team().filter(function (o) { return !(G.gone && G.gone(o)); }).sort(function (a, b) { return b.lv - a.lv || b.last - a.last; }).slice(0, 2); function crew(m, c) { return mates.map(function (o) { return G.spr(o, { mood: m, cls: c, board: false }); }).join('') + G.capSvg({ mood: m, cls: c }); } team.innerHTML = crew('fierce');
    function gone() { return !bg.isConnected; }
    function speak(t) { say.innerHTML = t; G.anim(say, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 160 }); }
    function lives() { var n = ok > 4 ? 3 : ok > 3 ? 2 : ok > 1 ? 1 : 0; bg.setAttribute('data-f', n); $$('.msLife svg', bg).forEach(function (f, i) { f.classList.toggle('msOff', i > 2 - n); }); }
    function slots() { var h = '', i, r; for (i = 0; i < run.n; i++) { r = run.r[i]; h += '<i class="' + (r === 1 ? 'msOk' : r === 2 ? 'msMend' : r === 0 ? 'msNg' : i === run.i ? 'msNow' : '') + '">' + (r == null ? '' : chop(i, r ? '#2a1b3d' : '#8c80b5', 7)) + '</i>'; } $('.msSlots', bg).innerHTML = h; }
    /* 第 j 題孩子寫的字：整個語詞排成一個小印章 */
    function chop(j, c, w) { var q = run.q[j], a = q && q.t !== 'num' && q.ink; return a && a.length > 1 ? '<span class="msChop msC' + a.length + '">' + a.map(function (z) { return ink(z, c, w); }).join('') + '</span>' : ink(run.k[j], c, w); }
    slots(); lives(); F.snd('drum'); speak(T(run.r.length ? 're' : 'hi')); await an(In, [{ transform: 'translateY(60%) scale(.8)', opacity: 0, filter: 'brightness(0)' }, { transform: 'translateY(-3%) scale(1.03)', opacity: 1, filter: 'brightness(0)', offset: 0.7 }, { transform: 'none', opacity: 1, filter: 'brightness(1)' }], F.calm ? 60 : 760, { easing: 'ease-out', fill: 'none' }); if (gone()) return; F.shake(st, 6); await wait(560); if (gone()) return;

    while (run.i < run.n) {
      var i = run.i, q = run.q[i], r; slots();
      if (!run.fix) {
        logq(q); r = await ask(q, i); if (gone() || !r) return; run.k[i] = r.ink; q.r = r.v; q.ink = r.inks; run.r[i] = r.ok ? 1 : 0; rec(q, r.ok);
        if (r.ok) { run.i++; ok++; M.ok = Math.max(M.ok, ok); M.best = Math.max(M.best, ok); gaps(q.gap); if (s === 'cn') { got('no'); if (q.t === 'twin') got('tw'); if (q.tot > 14) got('big'); } G.save(); await strike(r.ink, ok); if (gone()) return; continue; }
        run.x++; if (run.x > 2) { later(q); M.run = null; G.save(); await lost(q, r.ink); return; }
        run.fix = 1; run.n++; G.save(); await block(r.ink, true); if (gone()) return;
      }
      r = await mend(q, i); if (gone() || !r) return; run.fix = 0; run.r[i] = 2; run.k[i] = r.ink; q.ink = r.inks; run.i++; G.save(); await back(r.ink); if (gone()) return;
    }
    await won();

    /* 一題。fix＝訂正，ghost＝淡淡的描紅。整個語詞看的是會不會寫這個詞，少一點點也算對（和考卷的填充題一樣）；重寫過還是有點潦草、但看得出是那個字，也算對 */
    function ask(q, i, fix, ghost) {
      return new Promise(function (done) {
        var huh = 0, busy = false, num = q.t === 'num', fin = i === run.n - 1 && !fix; pads.forEach(function (p) { p.off(); }); pads = [];
        desk.innerHTML = '<div class="msHead"><b>' + (fix ? num ? '蓋起來，自己算' : '蓋起來，自己寫' : fin ? '最後一題' : '第 ' + (i + 1) + ' 題') + '</b><span>' + q.ask + '</span></div>' + (q.q ? '<div class="msQ msQ' + q.t + '">' + q.q + '</div>' : '') + '<div class="msRow msN' + q.boxes.length + '">' + (num ? '<div class="msWork"><em>計算</em></div>' : '') + '<div class="msAns">' + (q.pre ? '<b class="msPre">' + q.pre + '</b>' : '') + q.boxes.map(function (b, k) { return '<div class="msOne1">' + (b.top ? '<p>' + b.top + '</p>' : '') + (b.pre ? '<label>' + b.pre + '</label>' : '') + '<div class="msBox ' + (num ? 'msNum' : 'msHan') + '" data-b="' + k + '">' + (ghost ? '<i class="msGho">' + b.want + '</i>' : '') + '</div>' + (b.unit ? '<label>' + b.unit + '</label>' : '') + '</div>'; }).join('') + '</div></div><div class="msFoot"><button type="button" class="msRub">擦掉</button><button type="button" class="msHit" disabled>' + (fix ? '寫好了' : '出招') + '</button></div>';
        var hit = $('.msHit', desk), sel = null; function full() { hit.disabled = busy || !pads.every(function (p) { return !p.empty(); }); }
        pads = $$('.msBox', desk).map(function (e, k) { var b = q.boxes[k], p = Pad.make(e, { want: b.want, k: b.k, big: true, ink: '#ffe9b0', label: b.k === 'num' ? '寫答案的格子' : '寫字的格子', onDown: function () { sel = p; bg.classList.add('msW'); }, onStroke: function () { F.snd('write'); full(); }, onClear: full }); return p; });
        if (num) { var wk = Pad.make($('.msWork', desk), { work: true, lw: 3, ink: '#b9acdf', label: '計算區', onDown: function () { sel = wk; bg.classList.add('msW'); }, onStroke: function () { F.snd('write'); } }); }
        $('.msRub', desk).onclick = function () { if (busy) return; F.snd('swish'); if (sel && !sel.empty()) sel.clear(); else pads.forEach(function (p) { p.clear(); }); full(); };
        G.anim(desk, [{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }); if (!fix) speak(q.say);
        hit.onclick = function () {
          if (busy || pads.some(function (p) { return p.empty(); })) return; var rs = pads.map(function (p, k) { var x = p.check(q.boxes[k].want); if ((x.v === 'unsure' || x.v === 'almost' && (q.t === 'word' || ghost)) && !x.poor && (huh || q.t === 'word' || ghost)) x.v = 'ok'; return x; }), v = rs.map(function (x) { return x.v; }), all = v.every(function (x) { return x === 'ok'; }), soft = !all && v.every(function (x) { return x === 'ok' || x === 'almost' || x === 'unsure'; });
          if (soft && !huh) { huh++; F.snd('huh'); F.shake(desk, 6); speak(rs.some(function (x) { return x.v === 'almost'; }) ? '好像不太完整。再看一眼。' : '看不清楚。重寫一次，我等你。'); pads.forEach(function (p, k) { if (v[k] !== 'ok') { p.el.classList.add('msAgain'); if (v[k] === 'unsure') p.clear(); setTimeout(function () { p.el.classList.remove('msAgain'); }, 1400); } }); full(); return; }
          busy = true; full(); bg.classList.remove('msW'); pads.forEach(function (p) { p.lock(true); }); rs.forEach(function (x, k) { if (q.boxes[k].k === 'han' && x.v === 'other') P.diff(pads[k], q.boxes[k].want, x); }); q.res = rs.map(function (x) { return { v: x.v, as: x.as, miss: x.miss, extra: x.extra }; }); done({ ok: all, v: v, inks: pads.map(function (p) { return p.save(); }), ink: pads.length > 1 && !num ? Crew.join(pads) : pads[pads.length - 1].save() });
        };
      });
    }
    /* 盔甲：第 k 塊掉下來／被他撿回去（0 是盾牌） */
    function pc(k) { return $('[data-p="' + k + '"]', In); }
    function drop(k) { var g = pc(k), d = [0.6, -1, 1, 0.4, -0.5][k]; if (!g) return; g.style.visibility = 'hidden'; if (F.calm) return; F.snd('fall'); g.animate([{ visibility: 'visible', transform: 'none' }, { visibility: 'visible', transform: 'translate(' + d * 60 + 'px,-70px) rotate(' + d * 40 + 'deg)', offset: 0.3, easing: 'ease-in' }, { visibility: 'visible', transform: 'translate(' + d * 190 + 'px,430px) rotate(' + d * 260 + 'deg)' }], { duration: 760 }); }
    function wear(k) { var g = pc(k), d = [0.2, -1, 1, 0.4, -0.5][k]; if (!g) return; g.style.visibility = ''; G.anim(g, [{ transform: 'translate(' + d * 170 + 'px,330px) rotate(' + d * 200 + 'deg)', opacity: 0 }, { transform: 'translate(0,-10px) scale(1.16)', opacity: 1, offset: 0.72, easing: 'ease-in' }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }).then(function () { if (!gone()) { F.snd('stamp'); F.shake(st, 5); } }); }
    function ouch(z) { G.anim(In, [{ transform: 'none', filter: 'brightness(2.4)' }, { transform: 'translate(' + 26 * z + 'px,-8px) rotate(5deg)', filter: 'brightness(1)', offset: 0.3 }, { transform: 'translate(-8px,0) rotate(-2deg)', offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
    /* 剛寫的字變成一道金色的光，飛過去 */
    async function hurl(S1, up) { var w = Math.min(230, st.offsetHeight * 0.5), nd = el('<div style="width:' + w + 'px">' + ink(S1, '#ffd23e', 9) + '</div>'), at = F.at(pads[0].el); F.snd('swish'); if (up) G.anim(team, [{ transform: 'none' }, { transform: 'translate(40px,-34px) rotate(10deg)' }, { transform: 'none' }], { duration: 420 }); await F.fly(nd, at, Bo, { ms: 280, arc: 60, from: 0.7, scale: 1.2 }); }
    /* 打中：掉一塊盔甲 */
    async function strike(S1, k) {
      await hurl(S1, true); if (gone()) return; var c = F.at(Bo); slots(); F.snd('hit'); F.snd('big'); F.combo(k + 1); F.shake(st, 12);
      if (!F.calm) { var sl = el('<svg class="msSlash" viewBox="0 0 100 100" preserveAspectRatio="none">' + pa('M2 ' + (k % 2 ? 90 : 12) + 'Q54 44 98 ' + (k % 2 ? 6 : 92) + 'Q46 58 2 ' + (k % 2 ? 90 : 12) + 'Z', '#fff6c8') + '</svg>'); st.appendChild(sl); an(sl, [{ opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', offset: 0.4 }, { opacity: 0, clipPath: 'inset(0 0 0 0)' }], 340).then(function () { sl.remove(); }); }
      F.burst(c[0], c[1], { n: 18, spread: 210, colors: ['#6a5bb8', '#d8ae55', '#fff'] }); if (k > 4) { ouch(1.2); await wait(220); return; } ouch(1); drop(k); await wait(240); if (gone()) return;
      lives(); if (k === 2 || k === 4) { F.snd('chomp'); G.anim($$('.msLife svg', bg)[k === 2 ? 2 : 1], [{ transform: 'scale(1.9)' }, { transform: 'none' }], { duration: 320 }); } speak(T('hit', k - 1)); await read(k > 2 ? 1050 : 800);
    }
    /* 沒打中：他舉起劍，字被切成兩半。wearOn＝再補回一塊盔甲、多一題 */
    async function block(S1, wearOn) {
      await hurl(S1); if (gone()) return; var c = F.at(Bo), sw = $('.msSword', In), w = Math.min(200, st.offsetHeight * 0.42); F.snd('hit');
      if (!F.calm) { an(sw, [{ transform: 'none' }, { transform: 'translate(-150px,60px) rotate(-34deg)', offset: 0.25 }, { transform: 'translate(-150px,60px) rotate(-34deg)', offset: 0.6 }, { transform: 'none' }], 620, { fill: 'none', easing: 'ease-out' });
        [0, 1].forEach(function (k) { var h = put({ fx: fx }, '<div>' + ink(S1, '#8c80b5', 9) + '</div>', 'left:0;top:0;width:' + w + 'px;clip-path:' + (k ? 'polygon(100% 0,100% 100%,0 100%)' : 'polygon(0 0,100% 0,0 100%)')), t = bg.getBoundingClientRect().top; an(h, [{ transform: 'translate(' + c[0] + 'px,' + (c[1] - t) + 'px) translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(' + (c[0] + (k ? 130 : -130)) + 'px,' + (c[1] - t + 240) + 'px) translate(-50%,-50%) rotate(' + (k ? 70 : -70) + 'deg)', opacity: 0 }], 700).then(function () { h.remove(); }); }); }
      if (!wearOn) return; await wait(340); if (gone()) return; wear(Math.max(0, ok)); ok--; lives(); speak(T('miss', run.x - 1)); slots(); var e = $('.msSlots i:last-child', bg); if (e) { e.classList.add('msPlus'); G.anim(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.5)', offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); } await read(1250);
    }
    /* 訂正：看一次，蓋起來寫；第二次還不行，就照著淡淡的描，一定過 */
    async function mend(q, i) { for (var t = 0, r; t < 2; t++) { await show(q, t); if (gone()) return null; r = await ask(q, i, true, t > 0); if (gone() || !r) return null; if (r.ok || t) return r; q.ink = r.inks; F.snd('huh'); speak('還差一點點。再看一次。'); } }
    async function back(S1) { await hurl(S1, true); if (gone()) return; var c = F.at(Bo); F.snd('hit'); F.shake(st, 7); F.burst(c[0], c[1], { n: 12, spread: 150, colors: ['#8fdcff', '#d8ae55', '#fff'] }); ouch(0.8); ok++; drop(ok); lives(); slots(); speak(T('back', run.x - 1)); await read(1000); }
    function title(t) { var o = $('.msT', bg); if (o) o.remove(); o = el('<h2 class="msT">' + t + '</h2>'); st.appendChild(o); G.anim(o, [{ transform: 'translateX(-50%) scale(2.4)', opacity: 0 }, { transform: 'translateX(-50%) scale(.95)', opacity: 1 }, { transform: 'translateX(-50%)' }], { duration: 240, easing: 'ease-out' }); }
    /* 打贏：當場學會新的奧義，用它打倒他。從最後一下到看得到按鈕，4 秒內 */
    async function won() {
      var had = known(), i = had < 6 ? had : M.w % 6, pen = had > 5 && !M.pen, good = run.q.map(function (q, j) { return { q: q, k: run.k[j], r: run.r[j], h: run.k[j] ? chop(j, '#2a1b3d', 8) : '', w: q.t === 'num' && q.boxes[q.boxes.length - 1].want.length > 4 ? ' msLong' : '' }; }).filter(function (x) { return x.r === 1; }), w = good.filter(function (x) { return x.q.t === 'word'; }).pop() || good[good.length - 1], H = root.Story, g;
      M.w++; M.by[s] = (M.by[s] || 0) + 1; got('two', (M.by.cn ? 1 : 0) + (M.by.ma ? 1 : 0)); M.ok = M.best = 5; M.run = null; M.nx = G.today + 3 + M.w % 2; if (pen) { M.pen = G.today; gift(); }
      try { if (H) { g = H.guest = H.guest || H.S && (H.S.guest = H.S.guest || []) || []; g.push({ d: G.today, who: 'king', say: '今天，是你贏了。', ink: w && w.k || '' }); } } catch (e) {} G.save(); /* 漫畫下一集請他客串 */
      desk.innerHTML = ''; pads = []; bg.classList.add('msEnd'); ok = 5; speak(T('last')); await wait(420); if (gone()) return; title('奧義！<br>' + nm(i)); F.snd('magic'); await wait(340); if (gone()) return; $('.msT', bg).remove();
      fx.style.cssText = 'position:fixed;inset:0'; if (!F.calm) await ULT[i].go({ fx: fx, G: team, K: Bo }); if (gone()) return; lives(); ouch(2); F.snd('win'); an(In, [{ filter: 'brightness(1)', opacity: 1, transform: 'none' }, { filter: 'brightness(.5)', opacity: 1, transform: 'translateY(5%) rotate(-3deg)', offset: 0.5 }, { filter: 'brightness(.2)', opacity: 0, transform: 'translateY(12%) scale(.96)' }], F.calm ? 40 : 560); await wait(300); if (gone()) return;
      var line = pen ? '這枝筆跟了我很久。送你。<br>它叫「忘不了筆」。' : fr ? '又是你贏，朋友！' : BYE[(M.w - 1) % 6], W = el('<div class="msWin"><div class="msRing"><small>' + (pen ? '他把自己的筆送你' : had < 6 ? '學會奧義' + '一二三四五六'[i] : '第 ' + M.w + ' 次打贏') + '</small>' + (pen ? '<span class="msPen">' + root.Pens.icon('k') + '</span><b>忘不了筆</b>' : seal(i, 'msBig') + '<b>' + nm(i) + '</b>') + '</div><div class="msSide"><div class="msBye"><i>' + U.svg({ vb: '118 26 184 184', off: 4 }) + '</i><p>' + line + '<small>我回去想更難的，過幾天見。</small></p></div><div class="msInks"><small>打倒他的 5 題</small><div>' + good.map(function (x) { return '<i class="msTile' + x.w + '">' + x.h + '</i>'; }).join('') + '</div></div>' + news() + '<div class="msGoB"><span class="msTm">' + crew('happy', 'cheer') + '</span><button type="button" class="msHit" data-next>回桌上</button></div></div></div>');
      bg.classList.add('msWon'); bg.appendChild(W); F.snd('crown'); G.anim($('.msRing', W), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); G.anim($('.msBye', W), [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 120, fill: 'backwards', easing: 'ease-out' });
      $$('.msTile', W).forEach(function (t, k) { G.anim(t, [{ transform: 'translateY(-60px) scale(.2) rotate(-20deg)', opacity: 0 }, { transform: 'translateY(4px) scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 260, delay: 200 + k * 75, fill: 'backwards', easing: 'ease-out' }); setTimeout(function () { if (!gone()) F.combo(k + 2); }, 330 + k * 75); });
      $('.msHit', W).onclick = function () { off(); G.home(); };
    }
    function news() { var l = fresh.slice(); fresh = []; return l.length ? '<p class="msNew">新的高手紀錄：' + l.map(function (k) { return '<b>' + ACH.filter(function (a) { return a[0] === k; })[0][1] + '</b>'; }).join('') + '</p>' : ''; }
    /* 第 3 題也錯了：今天先到這裡。不用再寫，看一眼就好，明天的考卷一定會考 */
    async function lost(q, S1) {
      await block(S1); if (gone()) return; slots(); desk.innerHTML = ''; pads = []; speak(T('end')); await read(700); if (gone()) return; var k = Math.max(0, ok), good = run.r.map(function (z, j) { return j; }).filter(function (j) { return run.r[j]; }), re = good.filter(function (j) { return run.r[j] === 2; }).length; // 訂正回來的也算，貼藍色的
      desk.innerHTML = '<div class="msSum"><h3>' + (k ? '今天打掉 <b>' + k + '</b> 塊盔甲' : re ? '今天搶回 <b>' + re + '</b> 題' : '今天跟他比了一場') + '</h3>' + (good.length ? '<div class="msInks"><div>' + good.map(function (j) { return '<i class="msTile' + (run.r[j] === 2 ? ' msBlu' : '') + '">' + chop(j, '#2a1b3d', 8) + '</i>'; }).join('') + '</div></div>' : '') + '<p class="msLater">明天的考卷再考一次：<b>' + (q.t === 'num' ? '這一題' : q.ans) + '</b></p>' + news() + '<div class="msFoot"><button type="button" class="msHit" data-next>回桌上</button></div></div>'; G.anim(desk, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' }); $('.msHit', desk).onclick = function () { off(); G.home(); };
    }
    /* 看一次正確的：自己寫的在左邊、正確的在右邊 */
    function show(q, t) {
      return new Promise(function (go) {
        var num = q.t === 'num', wrong = q.boxes.map(function (b, k) { return k; }).filter(function (k) { return !q.res || !q.res[k] || q.res[k].v !== 'ok'; }); if (!wrong.length) wrong = [0]; var one = num ? wrong : wrong.slice(0, 2);
        desk.innerHTML = '<div class="msHead"><b>' + (t ? '再看一次' : '看一次') + '</b><span>把這一塊打回來</span></div>' + (num ? '<div class="msQ msQnum">' + q.q + '</div><p class="msEx">' + q.ex + '</p>' : '<p class="msEx msBig">' + q.ans + '</p>' + (q.tip ? '<p class="msTip">' + q.tip + '</p>' : '')) + '<div class="msCmp">' + one.map(function (k) { var x = q.res && q.res[k] || {}; return '<figure><i>' + ink((q.ink || [])[k], '#b9acdf', 6) + '</i><figcaption>' + (x.v === 'other' && x.as && !num ? '寫成 ' + x.as + ' 了' : x.miss && x.miss.length ? '少了一筆' : x.extra && x.extra.length ? '多了一筆' : '你寫的') + '</figcaption></figure>' + (num ? '' : '<figure><i class="msStd" data-k="' + k + '"></i><figcaption>正確的</figcaption></figure>'); }).join('') + '</div><div class="msFoot"><button type="button" class="msHit" data-next>' + (num ? '蓋起來，自己算' : '蓋起來，自己寫') + '</button></div>';
        $$('.msStd', desk).forEach(function (e) { var k = +e.getAttribute('data-k'); P.strokeOrder(e, q.boxes[k].want, { size: 130, hi: q.res && q.res[k] && q.res[k].miss, color: '#ffe9b0' }); }); G.anim(desk, [{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }); $('.msHit', desk).onclick = function () { F.snd('page'); go(); };
      });
    }
  };
})(window);
