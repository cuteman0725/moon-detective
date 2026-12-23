/* =====================================================================
   同一個字每次回來都換一句話（外掛，句子在 lines.js，樣子在 lines.css）
   為什麼：天天同一句，孩子記的是「看到這句就寫丟」，不是「什麼時候用丟」。

   怎麼輪：第 0 句是原本的（最像課本），第一次考用它；之後一次換一句，全部輪完再從頭。
           上次考的是第幾句記在 lines.l；還沒有這個紀錄、可是以前考過的字，直接從第 1 句開始。改錯字的卡（cnx…）也一樣。
           題目都從 Paper.item 出來，所以在這裡換掉就好：考卷、訂正、聽寫、擂台、密碼、膠囊、印一張、自己出的考卷都會一起換。
   同一張考卷不會變：kinds.js 的清單多存一個數字 [卡片, 幾分, 直接挑戰, 第幾句]（Lines.pin）；自己出的考卷（maker.js）存在第 5 格；
           收進考卷夾、印出來的本來就存整句（P.freeze）。以前寫到一半、清單上沒有這個數字的，照原本的那一句。
   三個小章：自己把這個字寫對（交卷第一次就對、沒看提示）、而且是不一樣的句子，就在名片上蓋一個章，章下面是那一句。
           寫注音、描的、訂正的不算。三個都有：身上多一條三色彩帶（Crew.more），那張考卷的收尾有一句話。不是分數，也不會變少。

   別的檔案可以用：
     Lines.at(卡片, 第幾句)       → 那一句（第 0 句是原本的）；Lines.count(卡片) 一共幾句
     Lines.turn(st, 卡片)         → 下一次要考第幾句
     Lines.pin(清單, st, 舊的嗎)  → 清單每一題補上第幾句（kinds.js 用）
     Lines.used(題目)             → 這一句考過了，下次換一句（沒有記成績的地方用；有記成績的 Paper.record 會自己記）
     Lines.same(題目, 句子)       → 這一題其實是用這一句考的（story.js 記成績的時候才重新出題，要說清楚是哪一句）
     Lines.stamps('丟')           → 蓋過章的句子 ['我要丟了', …]，最多 3 個
     Paper.item(卡片, 題型, 第幾句)  第三個不給就是下一句；題目多了 it.ln（第幾句）
   存在 paperV1 的 lines：l[卡片 id] 上次考第幾句（一個數字）　s[字] 在哪幾句寫對過（'02a' 這樣最多 3 個字：0～3 是生字卡的句子，a～j 是改錯字的句子）
   ===================================================================== */
(function () {
  'use strict';
  var L = window.Lines, G = window.Game, P = Paper, $ = G.$, el = G.el, W = {}, SP = {}, now = null, news = [];
  REVIEW_BANK.cards.forEach(function (c) { if (c.type === 'write' && c.s === 'cn') W[c.c] = c; });
  /* 一個字的改錯字卡可能有兩張（哀：衷、衰），句子接在一起編號 a、b、c……；和生字卡同一句的（浪漫的藝術家）算同一個地方 */
  REVIEW_BANK.cards.forEach(function (c) { if (!L.SPOT[c.id]) return; var k = c.id.split(':')[1], l = SP[k] = SP[k] || []; own1(c).forEach(function (t, i) { l.push({ id: c.id, i: i, t: t }); }); });
  function mem() { var s = G.store; s.lines = s.lines || {}; s.lines.l = s.lines.l || {}; s.lines.s = s.lines.s || {}; return s.lines; }
  function right(c) { var p = c.id.split(':'); return c.parts.map(function (x, i) { return i === c.bad ? p[1] : x; }).join(''); }
  function own1(c) { return [L.FIRST[c.id] || right(c)].concat(L.SPOT[c.id]); }
  /* 改錯字自己只有兩句，隔天練一次、後天考又輪回同一句。同一個字「看注音」的句子也借來用（換成錯字以後說得通的不借，寫在 lines.js 的 L.NOT） */
  function lend(c) { var p = c.id.split(':'); return (L.WRITE[p[1]] || []).filter(function (t) { return t.indexOf(p[2]) < 0 && L.NOT.indexOf(t) < 0; }); }
  function all(c) { return c.type === 'write' ? [c.tx].concat(L.WRITE[c.c] || []) : L.SPOT[c.id] ? own1(c).concat(lend(c)) : []; }
  function count(c) { return !c ? 0 : c.type === 'write' ? (L.WRITE[c.c] || []).length + 1 : L.SPOT[c.id] ? all(c).length : 0; }
  L.count = count; L.at = function (c, i) { return all(c)[i] || ''; };
  L.turn = function (st, c) { var n = count(c), a = mem().l[c.id]; if (n < 2) return 0; return a !== undefined ? (a + 1) % n : st && st.cards[c.id] ? 1 : 0; };
  L.pin = function (list, st, old) {
    list.forEach(function (s) { s.i.forEach(function (x) { if (x[3] !== undefined) return; var c = G.bankCard(x[0]); if (count(c) < 2) return; if (x[2] === undefined) x[2] = 0; x[3] = old ? 0 : L.turn(st, c); }); }); return list;
  };
  L.used = function (it) { if (it && it.card && it.ln !== undefined && count(it.card)) { mem().l[it.card.id] = it.ln; G.save(); } };
  L.same = function (it, t) { var i = it && it.card && t ? all(it.card).indexOf(t) : -1; if (it) it.ln = i < 0 ? it.text === t ? 0 : undefined : i; return it; };

  /* ---------- 出題 ---------- */
  function swap(c, i) { // 這張卡換成第 i 句的樣子（原本的卡不動）
    if (c.type === 'write') return i ? Object.assign({}, c, { tx: all(c)[i], ln: i }) : c; if (!i && !L.FIRST[c.id]) return c;
    var t = all(c)[i], p = c.id.split(':'), k = t.indexOf(p[1]), w = t.split(''); w[k] = p[2]; return Object.assign({}, c, { parts: w, bad: k, fix: '「' + p[2] + '」要改成「<b>' + p[1] + '</b>」：' + t });
  }
  var item0 = P.item; P.item = function (card, want, ln) {
    var n = count(card), i, it; if (n < 2) return item0.apply(this, arguments);
    i = typeof ln === 'number' ? ln % n : L.turn(now || G.st, card); it = item0.call(this, swap(card, i), want); if (!it && i) it = item0.call(this, card, want, i = 0); if (it) { it.card = card; it.ln = i; } return it;
  };
  var build0 = P.build; P.build = function (st) { var was = now; now = st; try { return build0.apply(this, arguments); } finally { now = was; } };
  var freeze0 = P.freeze; P.freeze = function (p) { var f = freeze0(p); f.secs.forEach(function (s, i) { s.items.forEach(function (o, j) { var n = p.secs[i].items[j].ln; if (n !== undefined) o.ln = n; }); }); return f; };

  /* ---------- 考完：記住這次是哪一句；寫對了就蓋章 ---------- */
  function near(a, b, c) { var i = a.indexOf(c), j = b.indexOf(c); return a === b || i > 0 && j > 0 && a[i - 1] === b[j - 1] && a[i + 1] === b[j + 1]; }
  function mark(it) { // 這一題算哪一個地方
    var c = it.card, i, l, w; if (c.type === 'write') return String(it.ln); l = SP[c.id.split(':')[1]] || []; w = W[c.id.split(':')[1]]; for (i = 0; i < l.length && !(l[i].id === c.id && l[i].i === it.ln); i++); if (!l[i]) { i = (L.WRITE[c.id.split(':')[1]] || []).indexOf(all(c)[it.ln]); return i < 0 ? '' : String(i + 1); /* 借來的句子：和「看注音」同一個地方 */ }
    return w && near(l[i].t, w.tx, w.c) ? '0' : String.fromCharCode(97 + i);
  }
  var rec0 = P.record; P.record = function (st, it, res, self) {
    var out = rec0.apply(this, arguments), c = it && it.card, m, ch, k; if (!c || it.ln === undefined || !count(c)) return out; m = mem(); m.l[c.id] = it.ln;
    if (res === 'ok' && !self && it.type !== 'yin' && it.boxes && it.boxes[0].k === 'han') { ch = it.boxes[0].want; k = mark(it); if (k && W[ch]) { var s = m.s[ch] || ''; if (s.length < 3 && s.indexOf(k) < 0) { m.s[ch] = s + k; if (s.length === 2) news.push(ch); } } } G.save(); return out;
  };
  L.stamps = function (ch) { var c = W[ch]; return !c ? [] : (mem().s[ch] || '').split('').map(function (k) { var i = k.charCodeAt(0) - 97, z; if (i >= 0) return SP[ch] && SP[ch][i] ? SP[ch][i].t : ''; z = +k ? null : item0.call(P, c, 'zi'); return z ? z.text : L.at(c, +k); /* 原本那一句太長的，考卷上是短的說法 */ }).filter(Boolean); };

  /* ---------- 三色彩帶：三個地方都寫對的隊員，身上多這一條 ---------- */
  var INK = '#2a1b3d', COL = ['#e8372c', '#ffd23e', '#35b8e0'];
  function own(o) { return !!o && o.f !== 'num' && o.kd !== 'num' && (o.ch || '').length === 1 && (mem().s[o.ch] || '').length > 2; }
  function sash(x, y, z) { var d = COL.map(function (c, i) { return 'M' + (4 - i * 1) + ' ' + (i * 5.4 - 4) + 'C-6 ' + (i * 6 - 9) + ' -10 ' + (i * 6 + 5) + ' -20 ' + (i * 7 - 3); }); return '<g class="lnSash" transform="translate(' + x + ' ' + y + ') scale(' + z + ')" fill="none" stroke-linecap="round">' + d.map(function (p) { return '<path d="' + p + '" stroke="' + INK + '" stroke-width="9.6"/>'; }).join('') + d.map(function (p, i) { return '<path d="' + p + '" stroke="' + COL[i] + '" stroke-width="5.2"/>'; }).join('') + '<circle cx="4" cy="1" r="6.4" fill="#fff" stroke="' + INK + '" stroke-width="3"/></g>'; }
  var more0 = Crew.more; Crew.more = function (o, g, sy, top) { var h = more0 ? more0(o, g, sy, top) || '' : ''; if (!o.who || o.hurt || !own(G.crew.team[o.who])) return h; return h + sash((-g.hw + 1).toFixed(1), (-g.hh * 0.22).toFixed(1), 0.9); };

  /* ---------- 名片上的三個小章 ---------- */
  G.on('card', function (x) {
    var o = x.o, at = $('.wd', x.p.body), l; if (!at || !W[o.ch] || o.kd === 'zy' && !mem().s[o.ch]) return; l = L.stamps(o.ch);
    at.insertAdjacentElement('afterend', el('<div class="lnRow' + (l.length > 2 ? ' lnAll' : '') + '"><p>' + (l.length > 2 ? '三個地方都會寫！' : '換個地方，也寫對就蓋章') + '</p><div>' + [0, 1, 2].map(function (i) { return l[i] ? '<span class="lnOn" style="--i:' + i + '"><i>' + o.ch + '</i><small>' + (G.buried && G.buried(l[i]) ? '' : l[i].split(o.ch).join('<b>' + o.ch + '</b>')) + '</small></span>' : '<span><i></i><small></small></span>'; }).join('') + '</div></div>'));
  });

  /* ---------- 第一次集滿的那張考卷：收尾說一句 ---------- */
  G.on('write', function (x) {
    if (!x.half) news = []; x.sh.q.forEach(function (q) { var b = q.el.querySelector('.kdLb'), n = (q.it.text || '').length; if (b && n > 6) b.classList.add('ln7', 'ln-' + n); }); /* 生字簿一行很窄：長的句子字小一點，空格才不會被壓扁 */
  });
  G.on('end', function (x) {
    var l = news.filter(function (c, i) { return news.indexOf(c) === i; }); news = []; if (!l.length || !x.loot) return; var top = $('.tmTop .tmRow'), e = el('<p class="lnYay"><svg viewBox="-24 -14 38 30" aria-hidden="true">' + sash(0, 0, 1) + '</svg><span>「' + l.slice(0, 3).join('、') + '」' + (l.length > 3 ? '他們' : '') + '在三個地方都寫對了！</span></p>');
    if (top) top.insertAdjacentElement('afterend', e); else $('h2', x.loot).insertAdjacentElement('afterend', e); if (!FX.calm) setTimeout(function () { if (e.isConnected) { FX.snd('stamp'); FX.bump(e, 1.08); } }, 700);
  });
})();
