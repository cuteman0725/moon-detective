/* =====================================================================
   我來出題（自己當出題老師，樣子在 maker.css）
     入口       首頁科目下面那一排的第四格。寫過一張考卷才有，永遠在同一格、一樣大；有考卷放了 2 天以上，那一格才晃一下。
                自己出的考卷就是「今天的那一張」：寫完，首頁一樣算今天寫好了，不用再多寫一張
     出一張     三頁都在同一張桌子上，從打開到開始寫 60 秒以內：
       1 貼題目   桌上 8～10 張小紙片，用手指拖到白紙上（點一下＝放大看整題，在那裡也可以貼）。國語挑 5～6 張、數學挑 3～4 張。
                  同一種題目自己長成一大題，抓著大題的名字可以換順序
                  辣椒＝這一題多難（筆畫、題型決定，不看孩子平常寫得好不好）。一根最多裝 10 分、兩根 15 分、三根 20 分（CAP）；
                  右上角的管子＝這張考卷裝得下幾分，裝到 100 才能下一步，所以一定要有難題
       ─ 教務處   貼到第 2 張的時候，一顆會走路的橡皮章跑進來釘 2 題（不擋手，照樣可以拖）：這孩子最可能忘記的（fade：錯過、隔最久、快到期），
                  都是要動筆寫的題型，至少一題三根辣椒。拿不掉，可是分數一樣自己配
       2 貼金幣   每一題先有底分，桌上只剩 4～5 顆 +10、+5，貼完剛好 100。太簡單的題目貼不住，金幣會彈開。分數最高的那一題＝壓軸
       3 蓋章     名字先取好了（可以換、可以自己寫）。兩顆大印章「我自己考」「考大人」，蓋下去就開始
     寫的時候   每一題旁邊有自己配的分數；分數最高的那一題有皇冠。錯了就真的扣那麼多（訂正一樣補回一半）
     決戰       壓軸最後才打。寫對的話，隊員直接把那顆分數舉起來砸下去（代替平常的招式）
     再考一次   題目、數字、分數都和上次一樣，順序打散。收尾那一行會寫「上次 72 → 這次 90」。隔 2 天以上的在本子裡會發光
     考大人     分數最高的 3 題直接交給 duel.js（Game.duel.from），出題那一步跳過；改完考倒他了，有一個大場面（beat），再進「教他」
   不拿出來的：還埋在膠囊裡的字（Game.buried）、今天才寫錯的和收尾說好「明天」的（resting）
   考卷的種類叫 mine（Game.cur.kind）。這種考卷不出「頭目搗蛋／貼星星／翻面」，換成壓軸；擂台、合體密碼照舊。
   存在 paperV1 的 maker：{ no 出過幾張, fam 考倒大人幾題, list: [最多 6 張 { k 第幾張, s 科目, t 名字, ti 自己寫的名字（筆跡）, d 哪天出的, hot 辣度 1～3,
       l: [{ t 題型, w 應用題, i: [[卡片 id, 幾分, 種子, 記號]] }], h: [[哪天, 幾分, 訂正以後, [錯的卡片 id]]] }] }（1＝教務處加的、2＝Master 出的難題）
   草稿：draft.k＝'mine'、draft.l＝上面的 l（這一次的順序）、draft.x.own＝第幾張
   貼到一半離開：今天再打開還在（只記在記憶體裡，不存檔）
   window.Maker ＝ { open(科目), run(考卷), guest(考卷), beat(大人的考卷), list(), st(), ripe() }
   ===================================================================== */
(function () {
  'use strict';
  var G = window.Game, F = FX, P = Paper, $ = G.$, $$ = G.$$, el = G.el, INK = '#2a1b3d', KEEP = 6, CN = '一二三四五六七八九十'.split('');
  var M = G.store.maker = G.store.maker || { v: 1, no: 0, fam: 0, list: [] }, pend = null, K = null, old = {};
  var CAP = [0, 10, 15, 20], LIM = { cn: [5, 6], ma: [3, 4] }, NEED = { cn: [0, 3, 4, 3], ma: [0, 1, 3, 4] }, MOST = { zi: 5, gai: 3, tian: 2, yin: 2, num: 5, word: 3, sel: 2, lost: 2 }; // NEED：桌上每一種辣度要幾張
  var POOL = { cn: [{ type: 'zi', n: 16, pts: 5 }, { type: 'gai', n: 7, pts: 5 }, { type: 'yin', n: 3, pts: 5 }, { type: 'tian', n: 6, pts: 5 }], ma: [{ type: 'num', n: 13, pts: 5, word: false, calc: true }, { type: 'num', n: 6, pts: 5, word: true }, { type: 'sel', n: 3, pts: 5 }, { type: 'num', n: 4, pts: 5, word: false, calc: false }] };
  var NAMES = ['隊長大考驗', '超級無敵卷', '字怪剋星卷', '不准打瞌睡卷', '我最會的考卷', '老師也頭痛卷', '魔王特訓卷', '一百分攔截卷'], HOT = ['', '小辣', '中辣', '大辣'];
  window.Kinds.info.mine = { n: '自己出的考卷', d: '你是出題老師' }; Kinds.mini.mine = function () { return '<svg viewBox="-3 -3 90 110" aria-hidden="true"><path d="M2 2H82V102H2Z" fill="#fffdf7" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M10 22l30 -5 3 18 -31 4z" fill="#ff9c7a" stroke="' + INK + '" stroke-width="3"/><path d="M46 30l28 3 -2 19 -28 -3z" fill="#ffd76a" stroke="' + INK + '" stroke-width="3"/><path d="M11 56l30 2 -1 18 -30 -2z" fill="#9fd4f7" stroke="' + INK + '" stroke-width="3"/><circle cx="62" cy="80" r="13" fill="none" stroke="#d92b2b" stroke-width="5"/></svg>'; };
  function mine() { return !!G.cur && G.cur.kind === 'mine'; }
  function own(k) { return M.list.filter(function (o) { return o.k === k; })[0]; }
  function key(t, w) { return w ? 'word' : t; }
  function save() { G.save(); }

  /* ---------- 小圖 ---------- */
  var CHILI = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M13 9q8 1 7 9q-2 9 -15 10q8 -5 5 -13q-1 -5 3 -6z" fill="#e8372c" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 9q0 -4 4 -7" fill="none" stroke="#2f8f4e" stroke-width="4" stroke-linecap="round"/></svg>';
  var OFFICE = '<svg viewBox="-4 0 128 150" aria-hidden="true"><g stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M42 128v14h-10M78 128v14h10" fill="none"/><path d="M60 6q17 0 17 15q0 9 -8 16l3 13H48l3 -13q-8 -7 -8 -16Q43 6 60 6Z" fill="#c98a4b"/><path d="M14 50H106V128H14Z" fill="#8d7bea"/><circle cx="42" cy="72" r="14" fill="#fff"/><circle cx="78" cy="72" r="14" fill="#fff"/><path d="M56 72h8" fill="none"/><path d="M14 92q-14 4 -12 18M106 92q14 -4 14 -20" fill="none"/></g><circle cx="44" cy="74" r="5" fill="' + INK + '"/><circle cx="76" cy="74" r="5" fill="' + INK + '"/><rect x="22" y="94" width="76" height="26" rx="4" fill="#fff" stroke="' + INK + '" stroke-width="3"/><text x="60" y="114" text-anchor="middle" font-size="20" font-weight="700" font-family="PaperKai,serif" fill="#5a45c4">教務處</text></svg>';
  var LENS = '<svg class="cjLens" viewBox="0 0 30 30" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="#fff" stroke="' + INK + '" stroke-width="3.4"/><path d="M18 18l9 9" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></svg>';
  function seal(fam) { // 出題老師的印章：外圈印字，中間是孩子自己寫的「小」（考大人的那一顆是紫色的）
    var c = fam ? '#5a45c4' : '#d92b2b'; return '<span class="cjSeal"><svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="54" fill="rgba(255,255,255,.55)" stroke="' + c + '" stroke-width="6"/><circle r="32" fill="none" stroke="' + c + '" stroke-width="2.5"/>' + '出題老師'.split('').map(function (t, i) { return '<text transform="rotate(' + (-66 + i * 44) + ') translate(0 -36)" text-anchor="middle" font-size="20" font-weight="700" font-family="PaperKai,serif" fill="' + c + '">' + t + '</text>'; }).join('') + '<path d="M-22 44l4 -7l7 4M22 44l-4 -7l-7 4" fill="none" stroke="' + c + '" stroke-width="3"/></svg><i>' + (G.crew.cap ? Pad.svg(G.crew.cap.ink, { color: c, width: 8 }) : '') + '</i></span>';
  }
  function coin(n, crown) { return '<i class="cjP' + (n >= 20 ? ' p20' : n >= 15 ? ' p15' : n >= 10 ? ' p10' : '') + (crown ? ' cjTop' : '') + '">' + n + '</i>'; }
  function named(o) { return o.ti ? '<span class="cjInk">' + Pad.svg(o.ti, { color: '#33384a', width: 2.2, box: [100, 24] }) + '</span>' : o.t; }

  /* ---------- 題目：同一個種子，出來的數字和選項都一樣 ---------- */
  function seeded(seed, f) { var r0 = Math.random, s = seed >>> 0; Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = r0; } }
  /* f 有 2＝Master 出的難題（黑考卷那幾種），要請 Master.item 照同一個種子再出一次；沒有 Master 就當作沒有這一題 */
  function item(id, t, sd, f, ln /* 第幾句 */) { var it, c; if (f & 2) { try { it = window.Master && Master.item ? seeded(sd, function () { return Master.item(id, t); }) : null; } catch (e) { it = null; } if (it) it.cjH = 3; return it; } c = G.bankCard(id); return c && seeded(sd, function () { return P.item(c, t, ln); }); }
  /* 三根辣椒的難題：Master.hard(科目, 幾題) 有給就混進紙片。每一題是 { id 卡片 id, t 題型 }；種子在這裡給，再考一次的時候題目才會一樣 */
  function hard(s) { var l = []; try { l = window.Master && Master.hard ? Master.hard(s, 3) || [] : []; } catch (e) { l = []; } return l.map(function (h) { h.sd = Math.floor(Math.random() * 1e9) + 1; h.it = item(h.id, h.t, h.sd, 2); return h; }).filter(function (h) { return h.it && h.it.boxes && h.it.type === h.t; }); }
  function secN(k) { return P.SEC[k] ? P.SEC[k][0] : '難題'; }
  function shown(it) { return it.type === 'zi' ? it.text.split(it.c).join('') : it.type === 'yin' ? it.text : it.type === 'gai' ? it.parts.filter(function (x, i) { return i !== it.bad; }).join('') : P.plain((it.q || '') + (it.type === 'tian' ? '' : (it.opts || []).join(''))); }
  function asks(it) { return it.type === 'yin' ? it.c : it.boxes.filter(function (b) { return b.k === 'han' && !b.isUnit; }).map(function (b) { return b.want; }).join(''); }
  /* 辣度只看題目本身（筆畫、題型、幾位數），不看孩子以前寫得怎樣 */
  function digits(x) { return x.replace('.', '').length; }
  function hot(it) {
    if (it.cjH) return it.cjH; var n = it.type === 'num' || it.type === 'sel' ? 0 : Mon.info(it.type === 'yin' ? it.c : it.ans).tot, q, v, a, b; if (it.type === 'zi') return n >= 15 ? 3 : n >= 10 ? 2 : 1; if (it.type === 'gai') return n >= 14 ? 3 : 2; if (it.type === 'tian') return n >= 9 ? 2 : 1; if (it.type !== 'num') return 1; if (it.word) return 3;
    q = P.plain(it.q); v = Vert.parse(it); if (v) { a = digits(v.a); b = digits(v.b); return v.op === '×' || v.op === '÷' ? (b > 1 && a > 2 ? 3 : b > 1 || a > 2 ? 2 : 1) : Math.max(a, b) > 4 || /\./.test(v.a + v.b) ? 2 : 1; }
    return /vform/.test(it.q) || it.calc && it.boxes.length > 1 ? 3 : it.boxes.length > 1 || q.length > 30 || it.calc && /[(（÷]/.test(q) ? 2 : 1;
  }

  /* ---------- 挑紙片 ---------- */
  /* 現在有多容易忘：隔得越久越容易忘，錯過的再加（0.5＝剛好到期） */
  function gap(r) { return Math.max(0, G.today - (r.last || r.due - (SRS.INTERVAL[r.b] || 1))); }
  function fade(id) { var r = G.st.cards[id]; if (!r) return 0.3; return 1 - Math.pow(0.5, gap(r) / (SRS.INTERVAL[r.b] || 1)) + Math.min(0.3, (r.ng || 0) * 0.1) + (r.res === 'fail' ? 0.35 : r.res === 'hard' ? 0.2 : 0) + (missed(id) ? 0.4 : 0); }
  function missed(id) { return G.bag.rev.some(function (x) { return x.id === id; }); }
  function why(id) { var r = G.st.cards[id]; return !r ? '還沒考過' : missed(id) || r.res === 'fail' ? '上次沒寫好' : gap(r) > 6 ? gap(r) + ' 天沒寫了' : r.due <= G.today + 1 ? '快忘了' : r.ng ? '以前錯過' : '再練一次'; }
  /* 今天先不拿出來的：今天才寫錯的、收尾說好「明天」的那兩個（easy.js）、還埋在膠囊裡的字 */
  function resting(s) {
    var l = G.bag.rev.filter(function (r) { return r.d >= G.today; }).map(function (r) { return r.id; }), c; if (G.store.hist.some(function (h) { return h.d === G.today && h.s === s; })) l = l.concat((G.store.easy || {}).soon || []);
    c = l.map(function (id) { var x = G.bankCard(id); return x && x.type === 'write' ? x.c : ''; }).join(''); return function (id, a, t) { return l.indexOf(id) >= 0 || a.split('').some(function (z) { return c.indexOf(z) >= 0; }) || !!(G.buried && (G.buried(id) || t && G.buried(t))); };
  }
  function risky(s, nap) { // 這孩子最可能忘記的，一定要先進來，教務處才挑得到
    var st = G.st, n = 0, l = REVIEW_BANK.cards.filter(function (c) { return c.s === s && st.cards[c.id] && (s === 'cn' ? c.type === 'write' || c.type === 'spot' : c.type === 'num') && SRS.unitOn(st, c.u, c.later) && !(P.skip && P.skip(c)) && !nap(c.id, ''); }).map(function (c) { return { id: c.id, as: c.type === 'write' ? 'zi' : c.type === 'spot' ? 'gai' : 'num', f: fade(c.id) }; }).sort(function (a, b) { return b.f - a.f; });
    return l.filter(function (x, i) { if (i < 5) return true; if (n > 3) return false; var it = item(x.id, x.as, 1); if (!it || hot(it) < 3) return false; n++; return true; }); // 前 5 名，再加 4 題三根辣椒的
  }
  function pool(s) {
    var seed = Math.floor(Math.random() * 1e9) + 1, nap = resting(s), p, out = [], ask = '', see = ''; P.first = risky(s, nap); try { p = P.build(G.st, s, POOL[s], G.today, seed); } finally { P.first = null; }
    hard(s).concat(p.items).forEach(function (x, n) {
      var sd, it, z, a, w; if (x.it) { sd = x.sd; it = x.it; x.type = x.t; } else for (z = 0; z < 30; z++) { sd = seed + n * 131 + z * 7; it = item(x.id, x.type, sd); if (it && it.type === x.type && !!it.word === !!x.word && !!it.calc === !!x.calc) break; it = null; } if (!it || !G.bankCard(x.id)) return; a = asks(it); w = shown(it); if (nap(x.id, a, a + w + (it.opts || []).join('') + (it.parts || []).join(''))) return;
      if (s === 'cn') { if (a.split('').some(function (c) { return ask.indexOf(c) >= 0 || see.indexOf(c) >= 0; }) || ask.split('').some(function (c) { return w.indexOf(c) >= 0; })) return; ask += a; see += w; } // 要考的字不能印在別題裡
      out.push({ i: out.length, id: x.id, t: x.type, w: !!it.word, sd: sd, it: it, ms: !!x.it, face: x.face, hot: hot(it), p: 10, c: [], m: Mon.of(it, 0), f: fade(x.id), why: why(x.id) });
    });
    /* 教務處：最可能忘記的那一題，再一題別種的；兩題裡面至少一題三根辣椒，都要動筆 */
    var w = out.filter(function (x) { return x.ms ? false : s === 'cn' ? x.t === 'zi' || x.t === 'gai' : x.w || Vert.parse(x.it); }).sort(function (a, b) { return b.f - a.f; }), a = w[0], b = a && (w.filter(function (x) { return x !== a && (a.hot > 2 || x.hot > 2); }).sort(function (x, y) { return y.f - x.f + (key(y.t, y.w) !== key(a.t, a.w) ? 0.25 : 0) - (key(x.t, x.w) !== key(a.t, a.w) ? 0.25 : 0); })[0] || w[1]), off = [a, b].filter(Boolean); off.forEach(function (x) { x.off = true; });
    /* 桌上：每一種題型輪流排，再照辣度挑（桌上一定有夠多的難題，才湊得到 100） */
    var by = {}, l = [], d = [], n = {}, size = 0, need = NEED[s].slice(), i = 0; if (s === 'cn' && innerWidth < 600) need[2]--; need.forEach(function (x) { size += x; }); out.forEach(function (x) { if (!x.off) (by[key(x.t, x.w)] = by[key(x.t, x.w)] || []).push(x); });
    while (l.length < out.length - off.length && i < 40) { Object.keys(by).forEach(function (k) { if (by[k][i]) l.push(by[k][i]); }); i++; }
    function take(h, m) { l.forEach(function (x) { var k = key(x.t, x.w); if (m < 1 || h && x.hot !== h || d.indexOf(x) >= 0 || (n[k] || 0) >= MOST[k]) return; n[k] = (n[k] || 0) + 1; d.push(x); m--; }); } [3, 1, 2].forEach(function (h) { take(h, need[h]); }); take(0, size - d.length);
    return { off: off, desk: seeded(seed, function () { return SRS.shuffle(d); }) };
  }

  /* ---------- 紙片：看得到整題（放不下的字縮小一點，圖縮成小張，真的放不下才掛一個放大鏡） ---------- */
  function face(x) {
    var it = x.it, t, m, W = '<b class="cjW" style="--n:' + ((it.text || '').length + 0.4) + '">'; if (x.face) return '<b class="cjQ">' + x.face + '</b>'; if (it.type === 'zi') return W + it.text.split('').map(function (c) { return c === it.c ? '<u></u>' : c; }).join('') + '</b><span class="cjZ">' + it.zy + '</span>';
    if (it.type === 'yin') return W + it.text.split('').map(function (c) { return c === it.c ? '<em>' + c + '</em>' : c; }).join('') + '</b><span class="cjZ">寫注音</span>'; if (it.type === 'gai') return '<b class="cjQ">' + it.parts.join('') + '</b>';
    if ((m = /<span class="vform"[\s\S]*<\/span>/.exec(it.q))) return '<span class="cjVf"><b>甲和乙<br>是多少？</b>' + m[0] + '</span>'; /* 直式：紙片上就畫直式 */ if (/<svg|<img|<table/.test(it.q)) return '<span class="cjPic"><span>' + it.q + '</span></span>';
    t = P.plain(it.q.replace(/<br\s*\/?>/g, '　')).replace(/&nbsp;/g, '\u00a0').replace(/＿+/g, '□').replace(/＝\s*？/, '＝\u00a0□').replace(/(\d) (?=\d)/g, '$1\u00a0'); if (it.type === 'tian') t = t.replace(/空格是哪一個字？$/, '').replace(/^「(.*)」$/, '$1'); if (it.opts && !/</.test(it.opts.join(''))) t += '<s>' + it.opts.join('・') + '</s>'; return '<b class="cjQ' + (/[\u4e00-\u9fff]/.test(t) ? '' : ' cjSh') + '">' + t + '</b>' + (it.opts && /</.test(it.opts.join('')) ? LENS : '');
  }
  function chip(x, cls) { return '<button type="button" class="cjC cj-' + key(x.t, x.w) + ' ' + (cls || '') + '" data-i="' + x.i + '" style="--r:' + ((x.i * 37 % 9) - 4) + 'deg" aria-label="' + secN(key(x.t, x.w)) + '紙片，' + x.hot + ' 根辣椒"><i class="cjSil">' + Mon.svg(x.m, 'idle', { still: true, belly: '' }) + '</i>' + face(x) + '<i class="cjHot">' + CHILI.repeat(x.hot) + '</i></button>'; }
  function fit(l) {
    l.forEach(function (e) {
      var q = $('.cjQ', e), p = $('.cjPic', e), z, min = innerWidth < 600 ? 13 : 14.5, k; if (p) { z = p.firstChild; k = Math.min(p.clientWidth / z.offsetWidth, p.clientHeight / z.offsetHeight); z.style.transform = 'scale(' + k.toFixed(3) + ')'; if (k < 0.75) p.insertAdjacentHTML('afterend', LENS); return; }
      if (!q) return; z = parseFloat(getComputedStyle(q).fontSize); while ((q.scrollHeight > q.clientHeight + 6 || q.scrollWidth > q.clientWidth + 1) && z > min) { z = Math.max(min, z - 1); q.style.fontSize = z + 'px'; } if (q.scrollWidth > q.clientWidth + 1) q.style.whiteSpace = 'normal'; if (q.scrollHeight > q.clientHeight + 6) { q.classList.add('cjCut'); q.insertAdjacentHTML('afterend', LENS); }
    });
  }
  /* 點一下：放大看整題，和考卷上印的一樣 */
  function zoom(x) {
    F.snd('page'); var v = x.t === 'zi' || x.t === 'yin', me = K, p, b = K.step > 1 ? '<button type="button" class="yes">看完了</button>' : x.off ? '<button type="button" class="yes">知道了</button>' : x.on ? '<button type="button" class="yes">拿下來</button>' : '<button type="button" class="yes">貼上考卷</button>';
    p = Sheet.panel({ cls: 'cjZm', close: true, html: '<h3>' + secN(key(x.t, x.w)) + '</h3><p class="cjHt"><i class="cjHs">' + CHILI.repeat(x.hot) + '</i>最多可以貼 <b>' + CAP[x.hot] + '</b> 分' + (x.off ? '　' + x.why + '，教務處釘住了' : '') + '</p><div class="sheet cjZs"><div class="sec ' + (v ? 'v' : 'h') + ' t-' + key(x.t, x.w) + '"><div class="items"><div class="q q-' + x.t + '">' + P.html(x.it, '') + '</div></div></div></div><div class="btns">' + b + '</div>' });
    p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); $('.yes', p.body).onclick = function () { p.close(); if (K !== me || K.step > 1 || x.off) return; if (x.on) off(x); else put(x, $('.cjDk .cjC[data-i="' + x.i + '"]')); };
  }

  /* 用手指拖。o：{ ghost() 拿起來的樣子, over(x,y), drop(x,y,ghost), tap() } */
  function grab(e, o) {
    e.onclick = function (ev) { if (ev.detail === 0) o.tap(); }; // 鍵盤
    e.onpointerdown = function (ev) {
      if (ev.button || K && K.busy) return; ev.preventDefault(); var x0 = ev.clientX, y0 = ev.clientY, id = ev.pointerId, g = null, r = e.getBoundingClientRect(), lx = x0;
      function mv(z) {
        if (z.pointerId !== id) return; if (!g) { if (Math.abs(z.clientX - x0) + Math.abs(z.clientY - y0) < 8) return; g = o.ghost(); g.classList.add('cjGhost'); g.style.width = r.width + 'px'; document.body.appendChild(g); e.classList.add('cjLift'); F.snd('peel'); }
        g.style.left = z.clientX + 'px'; g.style.top = z.clientY - 14 + 'px'; g.style.setProperty('--r', Math.max(-14, Math.min(14, (z.clientX - lx) * 1.6)) + 'deg'); lx = z.clientX; if (o.over) o.over(z.clientX, z.clientY);
      }
      function up(z) { if (z.pointerId !== id) return; document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); e.classList.remove('cjLift'); if (!e.isConnected) { if (g) g.remove(); return; } if (!g) { if (z.type === 'pointerup') o.tap(); return; } g.remove(); o.drop(z.type === 'pointerup' ? z.clientX : -99, z.clientY); }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    };
  }
  function over(e, x, y) { var r = e.getBoundingClientRect(); return x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10; }

  /* ---------- 出題的桌子 ---------- */
  function leave() { if (K && K.on.length) { K.busy = false; K.pk = null; if (K.in) K.offN = K.off.length; old[K.s] = K; } K = null; }
  function open(s, fresh) {
    leave(); G.clean(); G.go('home'); G.deep(); G.bar('我來出題', true); F.snd('page'); s = s || 'cn'; if (!G.st) return; var q = !fresh && old[s], again = q && q.d === G.today && q.n === G.store.hist.length; delete old[s]; /* 貼到一半離開過：接著貼 */ if (again) K = q; else { q = pool(s); K = { s: s, d: G.today, n: G.store.hist.length, step: 1, off: q.off, offN: 0, desk: q.desk, on: [], ord: [], co: [], in: false, t: NAMES[(M.no * 3) % NAMES.length], ti: '', no: M.no + 1, busy: false }; }
    $('#app').innerHTML = '<div class="cj away cjs-' + s + '"><div class="cjPg"><div class="cjHd"><button type="button" class="cjT" aria-label="考卷的名字"></button><span class="cjTube"><i></i><b></b></span></div><div class="cjBd"></div></div><div class="cjDk"></div><div class="cjBar"><button type="button" class="btn" id="cjA"></button><span class="cjMsg" aria-live="polite"></span><button type="button" class="btn big" id="cjB">下一步</button></div></div>';
    stage(K.step); if (!F.calm && !again) $$('.cjDk .cjC').forEach(function (e, i) { G.anim(e, [{ transform: 'translateY(-60vh) rotate(' + (i * 53 % 80 - 40) + 'deg)' }, { transform: 'translateY(6px) rotate(' + (i * 37 % 9 - 4) + 'deg)', offset: 0.85 }, { transform: 'rotate(' + (i * 37 % 9 - 4) + 'deg)' }], { duration: 340, delay: i * 24, fill: 'backwards', easing: 'ease-in' }); });
  }
  function all() { return K.on.concat(K.off.slice(0, K.offN)); }
  function item1(i) { return K.desk.concat(K.off).filter(function (x) { return x.i === i; })[0]; }
  function sum() { return all().reduce(function (a, x) { return a + x.p; }, 0); }
  function holds() { return all().reduce(function (a, x) { return a + CAP[x.hot]; }, 0); } // 這張考卷裝得下幾分
  function room(x) { return CAP[x.hot] - x.p; }
  function ready() { return K.on.length >= LIM[K.s][0] && K.in && K.offN === K.off.length && holds() >= 100; }
  /* 壓軸：分數最高的；一樣高就比辣、比是不是自己挑的，再一樣就照 id（再考一次的時候，壓軸才會是同一題） */
  function ace(l) { var b = null, r; l.forEach(function (x) { if (x.p > 10) { r = !b ? 1 : x.p - b.p || x.hot - b.hot || (b.off ? 1 : 0) - (x.off ? 1 : 0) || (x.id < b.id ? 1 : -1); if (r > 0) b = x; } }); return b; }
  function spice(l) { var a = l.reduce(function (n, x) { return n + x.hot; }, 0) / (l.length || 1); return a >= 2.3 ? 3 : a >= 1.7 ? 2 : 1; }
  /* 白紙：大題照貼上去的順序排，抓著大題的名字可以換位置 */
  function draw(fresh, grow) {
    var bd = $('.cjBd'), h = '', b = K.step > 1 && ace(all()), y; if (!bd) return; y = bd.scrollTop; K.ord = K.ord.filter(function (k) { return K.on.some(function (x) { return key(x.t, x.w) === k; }); }); K.on.forEach(function (x) { var k = key(x.t, x.w); if (K.ord.indexOf(k) < 0) K.ord.push(k); });
    function one(x) { return chip(x, 'cjOn').replace('</button>', (x.off ? '<small>' + x.why + '</small>' : '') + (K.step > 1 ? coin(x.p, x === b) : '') + '</button>'); }
    K.ord.forEach(function (k, n) { h += '<div class="cjSec" data-k="' + k + '"><h4><i>⠿</i>' + CN[n] + '、' + secN(k) + '</h4><div class="cjRow">' + K.on.filter(function (x) { return key(x.t, x.w) === k; }).map(one).join('') + '</div></div>'; });
    if (!h) h = '<div class="cjNil"><b>空白考卷</b><span>把紙片拖上來</span><small>點一下紙片，可以看整題</small></div>'; if (K.offN) h += '<div class="cjOff"><h4>教務處釘的<small>拿不掉</small></h4><div class="cjRow">' + K.off.slice(0, K.offN).map(one).join('') + '</div></div>';
    bd.innerHTML = h; bd.className = 'cjBd'; if (bd.scrollHeight > bd.clientHeight + 4) bd.className = 'cjBd cjSq'; /* 放不下就縮扁一點，盡量一眼看得到全部 */ bd.scrollTop = y; $('.cjT').innerHTML = named(K); $('.cjPg').className = 'cjPg'; tube(); fit($$('.cjC', bd)); $$('.cjC', bd).forEach(function (e) { wire(e, item1(+e.getAttribute('data-i'))); }); $$('.cjSec h4', bd).forEach(sec);
    if (fresh) land($('.cjC[data-i="' + fresh.i + '"]', bd), grow); msg();
  }
  /* 貼上去：啪一聲、晃一下，新的大題自己長出來 */
  function land(c, grow) {
    if (!c) return; c.scrollIntoView({ block: 'nearest' }); F.snd('slap'); G.anim(c, [{ transform: 'scale(1.4) rotate(10deg)' }, { transform: 'scale(.9) rotate(-7deg)', offset: 0.3 }, { transform: 'scale(1.03) rotate(5deg)', offset: 0.55 }, { transform: 'rotate(-3deg)', offset: 0.78 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); G.anim($('.cjPg'), [{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'none' }], { duration: 170 }); if (!grow) return; var h = $('h4', c.closest('.cjSec'));
    setTimeout(function () { F.snd('pop'); }, 120); h.style.transformOrigin = '0 50%'; G.anim(h, [{ transform: 'scale(0,1)', color: '#d92b2b' }, { transform: 'scale(1.18,1)', color: '#d92b2b', offset: 0.6 }, { transform: 'scale(.96,1)', offset: 0.82 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  }
  function tube() { var t = $('.cjTube'), v = K.step === 1 ? holds() : sum(); if (!t) return; $('i', t).style.width = Math.min(100, v) + '%'; $('b', t).innerHTML = K.step === 1 ? '<u>裝得下 </u>' + v + ' 分' : v + ' 分'; t.classList.toggle('cjFul', K.step === 1 ? ready() : v === 100); }
  function msg() {
    var l = LIM[K.s], n = K.on.length, m = $('.cjMsg'), a = $('#cjA'), b = $('#cjB'), k = K.co.length; if (!m) return; b.hidden = !(K.step === 1 && ready() || K.step === 2 && !k && !K.busy);
    if (K.step === 1) { a.innerHTML = '幫我抓'; a.hidden = ready(); m.innerHTML = n < l[0] ? (n ? '再' : '') + '貼 <b>' + (l[0] - n) + '</b> 張' : K.offN < K.off.length ? '教務處來了！' : ready() ? HOT[spice(all())] + '考卷' + CHILI.repeat(spice(all())) : n < l[1] ? '還裝不到 100 分，<br>再貼一張辣的' + CHILI : '太簡單，裝不到 100 分！<br>換一張辣的' + CHILI; }
    if (K.step === 2) { a.innerHTML = '← 換題目'; a.hidden = false; m.innerHTML = k ? '還有 <b>' + k + '</b> 顆金幣' : '剛好 <b>100</b> 分！'; }
    if (K.step === 3) { a.innerHTML = '← 改分數'; a.hidden = false; m.innerHTML = '蓋下去就開始！'; } b.classList.toggle('ready', !b.hidden);
  }
  function note(t) { var m = $('.cjMsg'); if (!m) return; m.innerHTML = t; F.bump(m, 1.08); clearTimeout(note.t); note.t = setTimeout(function () { if (K && m.isConnected) msg(); }, 1900); }
  function wire(e, x) {
    grab(e, { ghost: function () { return e.cloneNode(true); }, over: function (X, Y) { var pg = $('.cjPg'); if (pg) pg.classList.toggle('cjIn', K.step === 1 && !x.on && !x.off && over(pg, X, Y)); }, drop: function (X, Y) { // 拖
      var pg = $('.cjPg'); pg.classList.remove('cjIn'); if (x.off) return nail(e); if (K.step > 1 || over(pg, X, Y) === !!x.on) return back1(e); return x.on ? off(x) : put(x);
    }, tap: function () { // 點：放大看整題。貼金幣的時候，先點金幣再點題目也可以；點貼過金幣的題目，金幣就回到桌上
      if (K.step === 2 && K.pk) return give(x, K.pk); if (K.step === 2 && x.c.length) { x.c.forEach(function (v) { x.p -= v; K.co.push({ v: v, n: ++K.cn }); }); x.c = []; F.snd('peel'); draw(); coins(); return; } zoom(x);
    } });
  }
  function back1(e) { F.snd('boing'); F.shake(e, 4); }
  function nail(e) { F.snd('knock'); F.shake(e, 5); note('教務處釘住了，拿不掉'); }
  function put(x, from) {
    if (K.on.length >= LIM[K.s][1]) { F.snd('bad'); F.shake($('.cjBd'), 5); note('最多 ' + LIM[K.s][1] + ' 張，先拿一張下來'); return; } var nw = K.ord.indexOf(key(x.t, x.w)) < 0, d = $('.cjDk .cjC[data-i="' + x.i + '"]'), a = from && from.getBoundingClientRect(), v = holds(), e, z, t;
    x.on = true; K.on.push(x); if (d) d.classList.add('cjGone'); draw(x, nw); e = $('.cjBd .cjC[data-i="' + x.i + '"]'); if (a && e) { z = e.getBoundingClientRect(); G.anim(e, [{ transform: 'translate(' + (a.left - z.left) + 'px,' + (a.top - z.top) + 'px) rotate(-12deg)', zIndex: 9 }, { transform: 'scale(1.25)', offset: 0.7 }, { transform: 'scale(.92) rotate(4deg)', offset: 0.88 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); }
    t = F.at($('.cjTube')); if (!F.calm) F.text(t[0], t[1] + 34, '+' + (holds() - v), { color: x.hot > 2 ? '#e8372c' : x.hot > 1 ? '#d9722b' : '#8a8372', size: 18 + x.hot * 5, ms: 800 }); /* 越辣，管子裝得越多 */ if (K.on.length === 2 && !K.in) { var me = K; K.in = true; setTimeout(function () { if (K === me && $('.cj')) office(); else me.offN = me.off.length; }, F.calm ? 30 : 380); }
    if (K.on.length === LIM[K.s][1] && K.offN === K.off.length && holds() < 100) dull();
  }
  /* 太簡單了：考卷上最不辣的抖一抖，桌上辣的跳一跳 */
  function dull() { var m = Math.min.apply(null, K.on.map(function (x) { return x.hot; })); F.snd('huh'); K.on.forEach(function (x) { if (x.hot === m) F.shake($('.cjBd .cjC[data-i="' + x.i + '"]'), 6); }); K.desk.forEach(function (x) { if (!x.on && x.hot > m) F.bump($('.cjDk .cjC[data-i="' + x.i + '"]'), 1.14); }); }
  function off(x) { x.on = false; K.on = K.on.filter(function (y) { return y !== x; }); F.snd('peel'); var d = $('.cjDk .cjC[data-i="' + x.i + '"]'); if (d) d.classList.remove('cjGone'); draw(); if (d) F.bump(d, 1.2); }
  /* 抓著大題的名字上下拖；點一下＝往上移一格 */
  function sec(h) {
    var s = h.parentNode, k = s.getAttribute('data-k'); function to(n) { K.ord = K.ord.filter(function (x) { return x !== k; }); K.ord.splice(Math.max(0, n), 0, k); F.snd('slap'); draw(); }
    grab(h, { ghost: function () { var g = el('<div class="cjHg"></div>'); g.appendChild(s.cloneNode(true)); return g; }, tap: function () { var n = K.ord.indexOf(k); if (K.ord.length > 1) to(n ? n - 1 : K.ord.length); }, drop: function (X, Y) { var n = 0; if (X < 0) return; $$('.cjSec').forEach(function (e) { var r = e.getBoundingClientRect(); if (e !== s && (Y > r.bottom || Y > r.top && X > r.left + r.width / 2)) n++; }); to(n); } });
  }
  function stage(n) {
    K.step = n; K.pk = null; var d = $('.cjDk'); d.className = 'cjDk cjd' + n;
    if (n === 1) {
      d.innerHTML = '<div class="cjTb">' + ['cn', 'ma'].map(function (s) { return '<button type="button" class="s-' + s + (s === K.s ? ' on' : '') + '" data-s="' + s + '">' + P.SUBJ[s] + '</button>'; }).join('') + (M.list.length ? '<button type="button" class="cjMi">我的考卷</button>' : '') + '<button type="button" class="cjRe">換一堆</button></div><div class="cjPile">' + K.desk.map(function (x) { return chip(x, x.on ? 'cjGone' : ''); }).join('') + '</div>';
      $$('[data-s]', d).forEach(function (b) { b.onclick = function () { if (b.getAttribute('data-s') !== K.s) open(b.getAttribute('data-s')); }; }); if ($('.cjMi', d)) $('.cjMi', d).onclick = shelf; $('.cjRe', d).onclick = function () { var s = K.s; K = null; open(s, true); }; fit($$('.cjC', d)); $$('.cjC', d).forEach(function (e) { wire(e, item1(+e.getAttribute('data-i'))); });
    }
    if (n === 2) { deal(); coins(); } if (n === 3) sign(d);
    $('#cjA').onclick = function () { if (K.busy) return; if (K.step === 1) lucky(); else { F.snd('page'); stage(K.step - 1); } }; $('#cjB').onclick = function () { if (K.busy || this.hidden) return; F.snd('page'); stage(K.step + 1); }; $('.cjT').onclick = function () { if (K.step === 3) pen(); }; draw(); $('.cjBd').scrollTop = 0;
  }
  /* ---------- 2 貼金幣 ---------- */
  /* 底分：每題 10 分。題目多的時候，最不辣的先給 5 分，桌上至少有 30 分可以貼；題目少的時候，兩根辣椒的先給 15 分。金幣 4～5 顆，大小都有 */
  function deal() {
    var l = all().sort(function (a, b) { return a.hot - b.hot; }), sig = l.map(function (x) { return x.i; }).join(), i, r, t, k; if (K.sig === sig) return; K.sig = sig; l.forEach(function (x) { x.p = 10; x.c = []; }); for (i = 0; 100 - sum() < 30 && i < l.length; i++) l[i].p = 5;
    for (;;) { r = 100 - sum(); t = Math.max(0, Math.min(l.filter(function (x) { return room(x) >= 10; }).length, Math.floor(r / 10), r / 5 - (r > 30 ? 5 : 4))); k = r / 5 - t * 2; if (t + k <= 5) break; i = l.filter(function (x) { return room(x) === 5; })[0]; if (!i) break; i.p += 5; }
    K.co = []; K.cn = 0; while (t-- > 0) K.co.push({ v: 10, n: ++K.cn }); while (k-- > 0) K.co.push({ v: 5, n: ++K.cn });
  }
  function coins() {
    var d = $('.cjDk'); if (!d) return; K.co.sort(function (a, b) { return b.v - a.v; });
    d.innerHTML = K.co.length ? '<p class="cjHow">辣的題目，才貼得住大金幣！<small>拖到題目上。最高分的那一題，就是壓軸</small></p><div class="cjCs">' + K.co.map(function (c, i) { return '<button type="button" class="cjCo c' + c.v + '" data-c="' + c.n + '" style="--r:' + (i * 41 % 21 - 10) + 'deg;--y:' + (i * 29 % 11 - 5) + 'px" aria-label="加 ' + c.v + ' 分的金幣">+' + c.v + '</button>'; }).join('') + '</div><button type="button" class="cjEv">幫我分</button>' : '<p class="cjHow cjDone">貼完了，剛好 100 分！</p>';
    $$('.cjCo', d).forEach(function (e) { var c = K.co.filter(function (z) { return z.n === +e.getAttribute('data-c'); })[0]; grab(e, { ghost: function () { hi(c); return e.cloneNode(true); }, tap: function () { hi(null); var was = K.pk === c; $$('.cjPk').forEach(function (z) { z.classList.remove('cjPk'); }); K.pk = was ? null : c; F.snd('pop'); if (!was) { e.classList.add('cjPk'); hi(c); note('再點一題，貼上去'); } }, over: function (X, Y) { var t = hitC(X, Y); $$('.cjAim').forEach(function (z) { if (z !== t) z.classList.remove('cjAim'); }); if (t) t.classList.add('cjAim'); }, drop: function (X, Y) { hi(null); var t = hitC(X, Y), x = t && item1(+t.getAttribute('data-i')); if (!x) return back1(e); give(x, c, X, Y); } }); });
    if ($('.cjEv', d)) $('.cjEv', d).onclick = share;
  }
  /* 拿起金幣：貼得住的題目亮起來 */
  function hi(c) { $$('.cjBd .cjC').forEach(function (e) { var x = item1(+e.getAttribute('data-i')); e.classList.toggle('cjOk', !!c && room(x) >= c.v); e.classList.toggle('cjNo1', !!c && room(x) < c.v); e.classList.remove('cjAim'); });
    if (!c) return; var bd = $('.cjBd'), r = bd.getBoundingClientRect(), l = $$('.cjOk', bd); if (l.length && !l.some(function (e) { var q = e.getBoundingClientRect(); return q.top > r.top - 8 && q.bottom < r.bottom + 14; })) bd.scrollTop += l[0].getBoundingClientRect().top - r.top - 50; // 貼得住的都在畫面外（手機）：捲過去給他看
  }
  function hitC(x, y) { var b = null, m = 26; if (x < 0 || !over($('.cjBd'), x, y)) return null; /* 捲到外面、看不到的不算 */ $$('.cjBd .cjC').forEach(function (e) { var r = e.getBoundingClientRect(), d = Math.max(r.left - x, x - r.right, r.top - y, y - r.bottom, 0); if (d < m) { m = d; b = e; } }); return b; } // 手指歪一點也算
  function give(x, c, X, Y) {
    var e = $('.cjBd .cjC[data-i="' + x.i + '"]'), a, m; K.pk = null; $$('.cjPk').forEach(function (z) { z.classList.remove('cjPk'); }); hi(null);
    if (room(x) < c.v) { a = X == null ? F.at(e) : [X, Y]; bounce(c, a[0], a[1]); F.shake(e, 7); note(x.p >= 20 ? '20 分，滿了！' : x.hot < 2 ? '這題太簡單，貼不住！' : room(x) ? '這顆太大，換 +5 的' : '兩根辣椒，最多 15 分！'); m = $('.cjHot', e); F.bump(m, 1.5); return; }
    if (X == null) { a = $('.cjCo[data-c="' + c.n + '"]'); if (a && !F.calm) F.fly(a.cloneNode(true), a, e, { ms: 200, arc: 50, scale: 0.7 }); } x.p += c.v; x.c.push(c.v); K.co = K.co.filter(function (z) { return z !== c; });
    if (K.co.some(function (z) { return z.v === 10; }) && !all().some(function (z) { return room(z) >= 10; })) { m = 0; K.co = K.co.filter(function (z) { if (z.v === 10) m += 2; return z.v < 10; }); while (m--) K.co.push({ v: 5, n: ++K.cn }); setTimeout(function () { F.snd('coin'); note('大金幣換成小金幣了'); }, 300); } /* 沒有地方放 +10 了：換成兩顆 +5，不會卡住 */
    if (!K.co.length) K.busy = true; draw(); coins(); var p = $('.cjBd .cjC[data-i="' + x.i + '"] .cjP'); if (p) { F.snd(x.p >= 20 ? 'crown' : 'coin'); F.bump(p, 1.8); a = F.at(p); if (x.p >= 15) F.burst(a[0], a[1], { n: x.p >= 20 ? 14 : 8, colors: ['#ffd23e', '#fff', '#f0532d'], spread: x.p >= 20 ? 90 : 60 }); } if (!K.co.length) full();
  }
  /* 貼不住：金幣彈開，自己滾回桌上 */
  function bounce(c, X, Y) { var e = $('.cjCo[data-c="' + c.n + '"]'), g; F.snd('boing'); if (!e || F.calm) return; g = e.cloneNode(true); g.style.visibility = 'visible'; e.style.visibility = 'hidden'; F.fly(g, [X, Y], e, { ms: 460, arc: 140, spin: 720 }).then(function () { if (e.isConnected) { e.style.visibility = ''; F.snd('knock'); F.bump(e, 1.15); } }); }
  async function full() { var me = K; me.busy = true; F.snd('up'); F.bump($('.cjTube'), 1.2); var a = F.at($('.cjTube')); F.burst(a[0], a[1], { n: 14, spread: 110 }); await F.wait(F.calm ? 150 : 750); me.busy = false; if (K !== me || !$('.cjDk') || K.co.length) return; F.snd('page'); stage(3); }
  async function share() { // 幫我分：辣的先
    if (K.busy) return; K.busy = true; var me = K, c, x; while (K === me && me.co.length && $('.cjDk')) { c = me.co[0]; x = SRS.shuffle(all()).filter(function (z) { return room(z) >= c.v; }).sort(function (a, b) { return a.c.length - b.c.length || b.hot - a.hot; })[0]; if (!x) break; me.busy = false; give(x, c); if (!me.co.length) return; me.busy = true; await F.wait(F.calm ? 20 : 240); } me.busy = false;
  }
  async function lucky() { // 幫我抓：每一種都抓一點，辣的夠多，裝得下 100 分
    var me = K, n = Math.max(0, LIM[K.s][0] - K.on.length), l = SRS.shuffle(K.desk.filter(function (x) { return !x.on; })), k = {}, got = [], x, z; K.on.forEach(function (y) { k[key(y.t, y.w)] = (k[key(y.t, y.w)] || 0) + 1; }); function cap(a) { return a.concat(K.on, K.off).reduce(function (s, y) { return s + CAP[y.hot]; }, 0); }
    while (n-- > 0 && l.length) { l.sort(function (a, b) { return (k[key(a.t, a.w)] || 0) - (k[key(b.t, b.w)] || 0) || b.hot - a.hot; }); x = l.shift(); k[key(x.t, x.w)] = (k[key(x.t, x.w)] || 0) + 1; got.push(x); }
    l.sort(function (a, b) { return b.hot - a.hot; }); if (K.on.length + got.length < LIM[K.s][1] && cap(got) < 100 && l.length) got.push(l.shift()); got.sort(function (a, b) { return a.hot - b.hot; }); for (n = 0; n < got.length && cap(got) < 100; n++) { z = l[0]; if (z && z.hot > got[n].hot) { got[n] = z; l.shift(); } }
    if (!got.length) return dull(); K.busy = true; got = SRS.shuffle(got); while (K === me && got.length && $('.cjDk')) { x = got.shift(); put(x, $('.cjDk .cjC[data-i="' + x.i + '"]')); await F.wait(F.calm ? 20 : 170); } me.busy = false; if (K === me && me.offN === me.off.length && !ready()) dull();
  }
  /* 教務處跑進來釘 2 題：不擋手，孩子照樣可以繼續貼 */
  async function office() {
    var me = K, o, i, c, b; function gone() { if (K === me && o.isConnected) return false; me.offN = me.off.length; o.remove(); return true; } o = el('<div class="cjOf"><span>等一下！<br>這兩題也要考！</span>' + OFFICE + '</div>'); $('.cj').appendChild(o); F.snd('knock');
    await G.anim(o, [{ transform: 'translateX(120%)' }, { transform: 'translateX(-14px) rotate(-6deg)', offset: 0.8 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); await F.wait(F.calm ? 60 : 420);
    for (i = 0; i < me.off.length; i++) { if (gone()) return; me.offN = i + 1; draw(); b = $('.cjBd'); c = $$('.cjOff .cjC').pop(); if (c) { b.scrollTop = b.scrollHeight; F.snd('stamp'); G.anim(o.lastChild, [{ transform: 'none' }, { transform: 'translateY(16px) scale(1.08,.86)' }, { transform: 'none' }], { duration: 180 }); G.anim(c, [{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1 }, { transform: 'none' }], { duration: 200 }); } await F.wait(F.calm ? 40 : 300); }
    if (gone()) return; if (me.off.some(function (x) { return x.f >= 0.5; })) $('span', o).innerHTML = '你最容易忘的，<br>我都記得！'; if (K.on.length === LIM[K.s][1] && holds() < 100) dull(); await F.wait(F.calm ? 200 : 1000); if (gone()) return; F.snd('swish'); await G.anim(o, [{ transform: 'none' }, { transform: 'translateX(130%)' }], { duration: 220, easing: 'ease-in' }); o.remove();
  }
  /* ---------- 3 名字和印章 ---------- */
  function sign(d) {
    var t = [0, 1, 2].map(function (j) { return NAMES[((K.no - 1) * 3 + j) % NAMES.length]; }), can = !!trio(pack(K)); if (spice(all()) === 3) t[2] = '大辣考卷';
    d.innerHTML = '<div class="cjNm">' + t.map(function (x, j) { return '<button type="button" class="cjSt" style="--r:' + [-2, 1.5, -1][j] + 'deg">' + x + '</button>'; }).join('') + '<button type="button" class="cjSt cjMy" style="--r:1.5deg">✎ 自己取</button></div><div class="cjTw"><button type="button" class="cjStamp" id="cjMe"><i class="cjKn"></i>' + seal() + '<b>我自己考</b></button><button type="button" class="cjStamp cjBlu' + (can ? '' : ' cjNope') + '" id="cjFam"><i class="cjKn"></i>' + seal(true) + '<b>考大人</b></button></div>';
    $$('.cjSt', d).forEach(function (e) { if (e.classList.contains('cjMy')) { e.onclick = pen; return; } function set() { K.t = e.textContent; K.ti = ''; F.snd('slap'); draw(); F.bump($('.cjT'), 1.1); } grab(e, { ghost: function () { return e.cloneNode(true); }, tap: set, drop: function (X, Y) { if (over($('.cjPg'), X, Y)) set(); else back1(e); } }); });
    $$('.cjStamp', d).forEach(function (e) { var fam = e.id === 'cjFam'; if (fam && !can) { e.onclick = function () { F.snd('boing'); F.shake(e, 5); note('圖和表格太多，<br>大人的考卷印不下'); }; return; } grab(e, { ghost: function () { return el('<span class="cjSg">' + seal(fam) + '</span>'); }, tap: function () { var q = $('.cjPg').getBoundingClientRect(); stamp(fam, q.right - 90, q.bottom - 90); }, drop: function (X, Y) { if (over($('.cjPg'), X, Y)) stamp(fam, X, Y); else back1(e); } }); });
  }
  /* 自己寫考卷的名字 */
  function pen() {
    var p = Sheet.panel({ cls: 'cjPen', close: true, html: '<h3>這張考卷叫什麼？</h3><div class="cjBx"><i>用手指寫</i></div><div class="btns"><button type="button" class="cjEr">重寫</button><button type="button" class="yes">貼上去</button></div>' }), bx = $('.cjBx', p.body), pad = Pad.make(bx, { label: '考卷的名字', work: true, lw: 6, onStroke: function () { bx.classList.add('has'); F.snd('write'); } });
    $('.cjEr', p.body).onclick = function () { pad.clear(); bx.classList.remove('has'); F.snd('page'); }; $('.yes', p.body).onclick = function () { if (pad.count()) { K.ti = trim(pad.strokes()); K.t = ''; } p.close(); F.snd('slap'); draw(); };
  }
  function trim(st) { // 把寫的字放大到剛好塞滿那一條（100 × 24）
    var a = [1e9, 1e9, -1e9, -1e9]; st.forEach(function (s) { s.forEach(function (o) { a = [Math.min(a[0], o[0]), Math.min(a[1], o[1]), Math.max(a[2], o[0]), Math.max(a[3], o[1])]; }); }); var k = Math.min(96 / Math.max(1, a[2] - a[0]), 21 / Math.max(1, a[3] - a[1])); return Pad.pack(st.map(function (s) { return s.map(function (o) { return [2 + (o[0] - a[0]) * k, 1.5 + (o[1] - a[1]) * k, o[2]]; }); }), true);
  }
  /* 蓋章：收進「我的考卷」，馬上開始 */
  async function stamp(fam, x, y) {
    if (K.busy) return; K.busy = true; var me = K, pg = $('.cjPg'), r = pg.getBoundingClientRect(), s = el('<span class="cjHit" style="left:' + Math.max(60, Math.min(r.width - 60, x - r.left)) + 'px;top:' + Math.max(60, Math.min(r.height - 60, y - r.top)) + 'px">' + seal(fam) + '</span>'); pg.appendChild(s);
    G.anim(s, [{ transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.9) rotate(-12deg)', opacity: 1 }, { transform: 'translate(-50%,-50%) rotate(-12deg)' }], { duration: 210, easing: 'ease-in' }); await F.wait(F.calm ? 10 : 140); F.snd('stamp'); F.snd('big'); F.shake($('.cj'), 9); F.burst(x, y, { n: 18, colors: [fam ? '#5a45c4' : '#d92b2b', '#ffd23e', '#fff'], spread: 150 });
    var o = pack(me), d = $('.cjDk'); M.no = o.k; M.list.push(o); if (M.list.length > KEEP) { var z = M.list.slice(0, -1).sort(function (a, b) { return seenAt(a) - seenAt(b); })[0]; M.list = M.list.filter(function (q) { return q !== z; }); } save(); await F.wait(F.calm ? 100 : 480); if (!d.isConnected || K !== me) return; K = null; F.snd('page'); if (fam) guest(o); else run(o);
  }
  function seenAt(o) { return o.h.length ? o.h[o.h.length - 1][0] : o.d; }
  function pack(k) { // 教務處的題目排進同一種大題裡；那一種沒有，就多一大題
    var l = k.ord.map(function (z) { var a = k.on.filter(function (x) { return key(x.t, x.w) === z; }); return { t: a[0].t, w: a[0].w, i: a.map(function (x) { return x.ms ? [x.id, x.p, x.sd, 2] : [x.id, x.p, x.sd, 0, x.it.ln /* 第幾句，再考同一張也一樣 */]; }) }; });
    k.off.forEach(function (x) { var s = l.filter(function (z) { return z.t === x.t && z.w === x.w; })[0]; if (!s) l.push(s = { t: x.t, w: x.w, i: [] }); s.i.push([x.id, x.p, x.sd, 1, x.it.ln]); }); return { k: k.no, s: k.s, t: k.t, ti: k.ti, d: G.today, hot: spice(k.on.concat(k.off)), l: l, h: [] };
  }

  /* ---------- 考自己：接在 app.js 的 start 裡 ---------- */
  function make(o) {
    var all = [], secs = o.l.map(function (s) { var a = s.i.map(function (x) { var it = item(x[0], s.t, x[2], x[3], x[4] || 0 /* 以前出的考卷是原本那一句 */); if (!it || it.type !== s.t) return null; it.pts = x[1]; it.off = !!(x[3] & 1); all.push(it); return it; }).filter(Boolean); return { type: s.t, items: a, pts: a[0] && a[0].pts, word: s.w, bank: null }; }).filter(function (s) { return s.items.length; });
    var d = 100 - all.reduce(function (a, x) { return a + x.pts; }, 0), i = 0; while (d > 0 && all.length) { all[i++ % all.length].pts++; d--; } return { s: o.s, secs: secs, items: all, total: 100, seed: o.k }; // 題庫少了一張卡，也還是 100 分
  }
  function look(o) { return { cls: 'k-mine', title: '<span class="cjTi">' + named(o) + '</span>', sub: '分數自己配，' + HOT[o.hot] + CHILI.repeat(o.hot) }; }
  /* 再考一次：題目、數字都一樣，順序打散，不要整張背答案 */
  function far(l) { var n = 0, o = l.slice(); if (l.length > 1) do { o = SRS.shuffle(l); } while (o[0] === l[0] && ++n < 9); return o; }
  function mix(l) { return far(l.map(function (s) { return { t: s.t, w: s.w, i: far(s.i) }; })); }
  function run(o) { pend = o.h.length ? Object.assign({}, o, { l: mix(o.l) }) : o; G.start(o.s); }
  var paper0 = G.paper; G.paper = function (x) {
    var h = x.half, o = pend; pend = null; if (h && h.k !== 'mine' || !h && !o) return paper0 ? paper0(x) : null; o = h ? Object.assign({}, own(h.x && h.x.own) || { k: 0, s: h.s, t: '我的考卷', hot: 1, h: [] }, { l: h.l }) : o; if (!h) now = o;
    return { k: 'mine', seed: o.k + 1, list: o.l, half: h, title: '自己出的考卷', paper: make(o), sheet: look(o) };
  };
  var now = null, best = null;
  function star(sh) { var b = ace(sh.q.map(function (q) { return { p: q.it.pts, hot: hot(q.it), off: q.it.off, id: q.it.id, q: q }; })); return b && b.q; }
  /* 每一題的分數貼在題號旁邊（不蓋到格子） */
  function price(sh) { var b = star(sh); sh.el.querySelector('.head').appendChild(el('<i class="cjMk">' + seal() + '</i>')); sh.q.forEach(function (q) { var n = $('.no', q.el); if (n) { var w = el('<span class="cjNo">' + coin(q.it.pts, q === b) + (q.it.off ? '<i class="cjTag">教務處</i>' : '') + '</span>'); n.parentNode.insertBefore(w, n); w.insertBefore(n, w.firstChild); } if (q === b) q.el.classList.add('cjAce'); }); lay(sh); if (sh.balance) sh.balance(); return b; }
  /* 題數少的直排大題，不要自己擠在右邊：和隔壁的大題併成一排；沒有得併，就把整列排滿 */
  function lay(sh) {
    var l = sh.paper.secs, W = sh.el.clientWidth - 44, i = 0, a, b, x; function v(s) { return s.el.classList.contains('v'); } function nat(s) { var n = 0; $$('.q', s.el).forEach(function (q) { q.style.flex = '0 0 auto'; n += q.offsetWidth + 2; q.style.flex = ''; }); return n; }
    function join(a, b, c) { x = el('<div class="cjRw ' + c + '"></div>'); a.el.parentNode.insertBefore(x, a.el); x.appendChild(a.el); x.appendChild(b.el); $$('.note', x).forEach(function (z) { if (sh.q.some(function (q) { return q.rev; })) $('.head', sh.el).insertAdjacentElement('afterend', z); else z.style.display = 'none'; }); /* 便利貼會把窄的那一欄撐寬：搬到最上面 */ [a, b].forEach(function (s) { s.el.style.setProperty('--n', s.items.length); var h = $('h2 small', s.el); if (h && v(s) && s.items.length < 3) h.textContent = '（' + s.items.reduce(function (n, z) { return n + z.pts; }, 0) + ' 分）'; }); }
    while (i < l.length) { a = l[i]; b = l[i + 1]; if (b && v(a) && v(b) && nat(a) + nat(b) + 20 <= W) { join(a, b, 'cjVv'); i += 2; } else if (b && W > 560 && v(a) !== v(b) && (v(a) ? a : b).items.length < 3) { join(a, b, 'cjVh'); i += 2; } else { if (v(a)) a.el.classList.add('cjFl'); i++; } }
  }
  (G.hooks.write = G.hooks.write || []).unshift(function (x) { // 要排在最前面：先說好這張考卷沒有別的花樣
    best = null; if (!mine()) return; if (now) { G.cur.x.own = now.k; now = null; } G.cur.turns = Object.assign(G.cur.turns || {}, { paper: '' }); best = price(x.sh);
  });
  (G.hooks.hand = G.hooks.hand || []).unshift(function () { if (mine() && best) { var sh = G.sh; sh.part = sh.q.filter(function (q) { return q !== best; }).concat(best); } }); // 壓軸最後才打
  G.on('fight', async function (x) {
    if (!mine() || x.q !== best) return; var b = el('<div class="cjBan"><span>壓軸</span><b>' + x.q.it.pts + ' 分</b></div>'); F.layer().appendChild(b); x.q.el.classList.add('cjHotQ'); F.snd('drum'); setTimeout(function () { F.snd('drum'); }, 260);
    await G.anim(b, [{ transform: 'translate(-50%,-50%) rotate(-4deg) scale(3)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-4deg) scale(1)', opacity: 1, offset: 0.22 }, { transform: 'translate(-50%,-50%) rotate(-4deg) scale(1.06)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%,-50%) rotate(-4deg) scale(.7)', opacity: 0 }], { duration: G.cur.fast ? 480 : 900 }); b.remove();
  });
  /* 壓軸寫對：隊員把自己配的分數舉起來砸下去 */
  var ult0 = G.ult; G.ult = function (o) { if (!mine() || o.q !== best) return ult0 ? ult0(o) : null; return slam; };
  async function slam(q) {
    var h = $('.hero', q.el), f = q.cells[0] && q.cells[0].el, c = $('.cjP', q.el); if (!h || !f || F.calm) return; var a = F.at(h), z = F.at(f), s = F.at(c), g = el('<b class="cjBig">' + q.it.pts + '<small>分</small></b>'), k = G.cur.fast ? 0.6 : 1, up = Math.max(150, a[1] - 130); F.layer().appendChild(g); function at(x, y, n, r) { return { transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(' + n + ') rotate(' + (r || 0) + 'deg)' }; }
    F.snd('up'); await G.anim(g, [at(s[0], s[1], 0.2), at(a[0], up, 1, -8)], { duration: 320 * k, easing: 'ease-out', fill: 'forwards' }); F.snd('swish'); G.anim(h, [{ transform: 'none' }, { transform: 'translateY(12px) scale(1.1,.8)' }, { transform: 'translateY(-26px) scale(.94,1.14)' }, { transform: 'none' }], { duration: 380 * k });
    await G.anim(g, [at(a[0], up, 1, -8), Object.assign(at(a[0], up - 26, 1.12, -20), { offset: 0.5 }), at(z[0], z[1], 1.05, 14)], { duration: 380 * k, easing: 'ease-in', fill: 'forwards' }); F.snd('big'); F.shake(G.sh.el, 13); F.burst(z[0], z[1], { n: 26, colors: ['#ffd23e', '#fff', '#f0532d'], spread: 190 }); G.anim(g, [at(z[0], z[1], 1.05, 14), Object.assign(at(z[0], z[1], 1.5), { opacity: 0 })], { duration: 260, fill: 'forwards' }).then(function () { g.remove(); });
  }
  G.on('won', function (x) { if (!mine()) return; var c = $('.cjP', x.q.el), a; if (!c) return; a = F.at(c); c.classList.add('cjGot'); F.text(Math.max(40, Math.min(innerWidth - 40, a[0])), a[1] - 10, '+' + x.q.it.pts, { color: x.q.it.pts >= 15 ? '#f0532d' : '#c98a10', size: 24 + x.q.it.pts }); if (x.q === best) F.snd('crown'); });
  function bads() { return G.sh.q.filter(function (q) { return q.res && q.res.v !== 'ok'; }).map(function (q) { return q.it.id; }); }
  function name(it) { return it.type === 'num' && !it.word && Vert.parse(it) ? '「' + P.plain(it.q).replace(/&nbsp;/g, ' ').replace(/\s*＝.*$/, '') + '」' : it.type === 'num' || it.type === 'sel' ? '「' + secN(key(it.type, it.word)) + '」' : '「' + (it.c || it.ans) + '」'; }
  G.on('score', function (x) { if (!mine()) return; var o = own(G.cur.x.own); if (!o) return; o.h.push([G.today, x.got, x.got, bads()]); if (o.h.length > 8) o.h.splice(1, 1); G.cur.cj = o; save(); });
  /* 收尾那一行：講他做到了什麼（押了幾分、真的寫對；上次錯的，這次寫對），不說聰明 */
  G.on('end', function (x) {
    var o = G.cur && G.cur.cj, n = o && o.h.length, s = x.loot && $('.sum', x.loot), a, b, t, w, l; if (!mine() || !o || !s) return; o.h[n - 1][2] = G.sh.now || G.cur.score; save(); b = o.h[n - 1]; a = o.h[n - 2]; w = b[3] || [];
    l = a && a[3] ? G.sh.q.filter(function (q) { return a[3].indexOf(q.it.id) >= 0 && w.indexOf(q.it.id) < 0; }).map(function (q) { return name(q.it); }).filter(function (z, i, u) { return u.indexOf(z) === i; }) : [];
    t = best && best.res ? best.res.v === 'ok' ? '你把' + name(best.it) + '押 ' + best.it.pts + ' 分，真的' + (/num|sel/.test(best.it.type) ? '算' : '寫') + '對了！' : name(best.it) + '押 ' + best.it.pts + ' 分，' + (best.back ? '訂正好了，下次再考他！' : '下次再把他抓回來！') : ''; if (l.length) t = '上次錯的' + l.slice(0, 3).join('') + '，這次對了！';
    s.insertAdjacentHTML('beforebegin', '<p class="cjVs">' + (a ? '同一張：上次 ' + a[1] + ' → 這次 ' + b[1] + '<br>' : '') + t + '</p>');
  });

  /* ---------- 考大人：分數最高的 3 題（大人寫得了的），直接交給 duel.js ---------- */
  function trio(o) {
    var D = G.duel, l = []; if (!D || !D.from) return null; make(o).items.map(function (it, i) { return [i, it, hot(it)]; }).sort(function (a, b) { return b[1].pts - a[1].pts || b[2] - a[2] || a[0] - b[0]; }).forEach(function (a) { var it = l.length < 3 && D.clean(a[1]); if (it) l.push([a[0], it]); });
    return l.length < 3 ? null : l.sort(function (a, b) { return a[0] - b[0]; }).map(function (a) { return a[1]; });
  }
  /* 改考卷時旁邊的「老師的字」：孩子自己以前寫對的，沒有寫過就用標準的字 */
  function keyInk(it) { return it.boxes.map(function (b) { if (b.k !== 'han') return Pupil.numInk(b.want); var l = (G.store.ink[it.id] || []).filter(function (a) { try { return a[1] && HW.check(Pad.unpack(a[1]), b.want).v === 'ok'; } catch (e) { return false; } }).pop(); return l ? l[1] : Pupil.hanInk(b.want, -1).ink; }); }
  async function guest(o) {
    var l = trio(o), q = G.duel && G.duel.data.q, p; if (!l) return; if (q.length >= 3) { p = Sheet.panel({ close: true, html: '<h3>還有 3 張大人的考卷沒考完</h3><p>先考完一張，就可以再出新的。</p><div class="btns"><button type="button" class="yes">去看看</button></div>' }); $('.yes', p.body).onclick = function () { G.shut(); Folder.page(); }; return; }
    G.shut(); await Promise.race([P.loadStd(P.charsOf({ items: l })), F.wait(1200)]); G.duel.from(l.map(function (it) { var r = G.st && G.st.cards[it.id]; return { it: it, ink: keyInk(it), hard: r && r.ng ? 1 : 0 }; }));
  }
  /* 考倒了！考倒的那幾題，字怪一起跳起來，隊長舉牌。大約 2.5 秒，點一下就過（duel.js 蓋完評語會叫它） */
  async function beat(c) {
    var it = P.thaw(c.p).items, l = c.v.map(function (v, i) { return v.v === 'bad' ? i : -1; }).filter(function (i) { return i >= 0; }), n = l.length, w = typeof c.who === 'number' ? G.bossAt(c.who).n : c.who === '其他大人' ? '大人' : c.who, e, tap = false, t0 = Date.now(); if (!n) return; if (typeof c.who !== 'number') { M.fam = (M.fam || 0) + n; save(); }
    e = el('<div class="cjBeat"><i class="cjRay"></i><h2>考倒了！</h2><div class="cjJp">' + l.map(function (i, k) { return '<span style="--d:' + k * -0.17 + 's">' + Mon.svg(Mon.of(it[i], 0), 'happy', { crown: true }) + '</span>'; }).join('') + '</div><div class="cjCa"><b>你考倒' + w + '<em>' + n + '</em>題！</b>' + G.capSvg({ mood: 'happy', cls: 'cheer', hold: '' }) + '</div></div>'); e.onpointerdown = function () { if (Date.now() - t0 > 500) tap = true; }; document.body.appendChild(e); F.snd('win'); F.snd('drum');
    G.anim($('h2', e), [{ transform: 'rotate(-5deg) scale(3)', opacity: 0 }, { transform: 'rotate(-5deg) scale(.9)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-5deg)' }], { duration: 300, easing: 'ease-in' }); $$('.cjJp span', e).forEach(function (s, k) { G.anim(s, [{ transform: 'translateY(70vh) scale(.6)' }, { transform: 'translateY(-40px) scale(1.1)', offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: 120 + k * 110, fill: 'backwards', easing: 'ease-out' }); setTimeout(function () { if (!e.isConnected) return; F.snd('squeak'); var a = F.at(s); F.burst(a[0], a[1], { n: 16, spread: 150 }); }, 420 + k * 330); });
    G.anim($('.cjCa', e), [{ transform: 'translateY(60vh)' }, { transform: 'translateY(-18px)', offset: 0.75 }, { transform: 'none' }], { duration: 480, delay: 380, fill: 'backwards', easing: 'ease-out' }); while (!tap && e.isConnected && Date.now() - t0 < (F.calm ? 1300 : 2700)) await F.wait(60); await G.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); e.remove();
  }

  /* ---------- 我的考卷：放了 2 天以上的排前面、會發光 ---------- */
  function ripe() { return M.list.filter(function (o) { return o.h.length && G.today - seenAt(o) >= 2; }).sort(function (a, b) { return seenAt(b) - seenAt(a); }); }
  function shelf() {
    F.snd('page'); var rp = ripe(), l = rp.concat(M.list.filter(function (o) { return rp.indexOf(o) < 0; }).reverse()), p = Sheet.panel({ cls: 'cjSf', close: true, html: '<h3>我的考卷</h3><button type="button" class="cjNx">＋ 出一張新的</button><div class="cjLs">' + l.map(function (o) {
      var h = o.h.slice(-3), n = o.l.reduce(function (a, s) { return a + s.i.length; }, 0), z = h[h.length - 1], g = rp.indexOf(o) >= 0; return '<div class="cjIt s-' + o.s + (g ? ' cjGl' : '') + '"><b class="cjNa">' + named(o) + '</b><small>' + P.SUBJ[o.s] + ' ' + n + ' 題，' + HOT[o.hot] + '</small><p>' + (g ? '<em>' + G.dayName(z[0]) + ' <b>' + z[1] + '</b> 分，<br>現在呢？</em>' : h.length ? h.map(function (x) { return '<span>' + x[1] + '<small>' + G.dayName(x[0]) + '</small></span>'; }).join('<i>→</i>') : '<em>還沒考過</em>') + '</p><div><button type="button" class="btn' + (g || !h.length ? ' big' : '') + '" data-r="' + o.k + '">' + (h.length ? '再考一次' : '開始考') + '</button><button type="button" class="btn" data-f="' + o.k + '"' + (trio(o) ? '' : ' disabled') + '>考大人</button></div></div>';
    }).join('') + '</div><p class="cjTip">最多留 6 張' + (M.fam ? '。已經考倒大人 ' + M.fam + ' 題！' : '') + '</p>' }); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); $('.cjNx', p.body).onclick = function () { var s = K ? K.s : 'cn'; p.close(); if (!K) open(s); };
    $$('[data-r]', p.body).forEach(function (b) { b.onclick = function () { run(own(+b.getAttribute('data-r'))); }; }); $$('[data-f]', p.body).forEach(function (b) { b.onclick = function () { guest(own(+b.getAttribute('data-f'))); }; });
  }
  /* 首頁：科目下面那一排的第四格。第一天（還沒寫過考卷）沒有；以後永遠在這一格、一樣大，有考卷放了 2 天以上才晃一下 */
  G.on('home', function (x) {
    leave(); var sl = $('.slip', x.app), sb = sl && $('.subs', sl), rw = sl && $('.kdRw', sl), rp, z, h; if (!sb || !G.store.hist.length) return; rp = !x.did.length && ripe()[0]; z = rp && rp.h[rp.h.length - 1]; h = '<button type="button" class="cjGo1' + (rp ? ' cjNw' : '') + '"><b>我來出題</b><small>' + (rp ? G.dayName(z[0]).replace(' ', '\u00a0') + ' ' + z[1] + '\u00a0分，<wbr>現在呢？' : x.did.length ? '想玩再玩' : '今天的<wbr>自己出') + '</small></button>';
    [sb, rw].forEach(function (w) { if (!w) return; var e = el(h); w.classList.add('cjFour'); w.appendChild(e); e.onclick = function () { if (ripe().length) shelf(); else open('cn'); }; });
  });
  window.Maker = { open: open, run: run, guest: guest, beat: beat, list: function () { return M.list; }, st: function () { return K; }, ripe: ripe, shelf: shelf };
})();
