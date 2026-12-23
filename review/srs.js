/* =====================================================================
   今天的複習：共用的排程（間隔練習＋交錯練習）
   - 首頁和 review/ 都會載入這個檔，進度存在這台裝置的瀏覽器（localStorage）。
   - 卡片分在 1～6 號盒子：答對就往後一盒、隔更久再出現；答錯回到 1 號盒、明天再來。
   - 每天先複習到期的卡，再補新卡；各科交錯排，不會同一科連在一起。
   - 一天的量固定（cap 張），考卷錯題最多占四成，盡量有幾張動手題（見 plan 前面的說明）。
   說明文件：docs/learning-design.md
   ===================================================================== */
(function (root) {
  'use strict';
  var KEY = 'studyReviewV1';
  // 盒子 → 隔幾天再出現（0 號是還沒學過）
  var INTERVAL = [0, 1, 2, 4, 7, 14, 30];
  var MASTER_BOX = 4; // 4 號盒以上（隔 7 天以上）算「記牢了」
  var DEFAULTS = { newPerDay: 8, cap: 20, off: {} };
  // 單元開關：一般單元預設打開（關掉的記在 off）；還沒教的單元（bank 裡標 later）預設關掉（打開的記在 on）

  function dayNum(d) { d = d || new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function blank() { return { v: 1, cards: {}, days: {}, set: { newPerDay: DEFAULTS.newPerDay, cap: DEFAULTS.cap, off: {}, on: {} } }; }
  function load() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { st = null; }
    if (!st || typeof st !== 'object' || st.v !== 1) st = blank();
    if (!st.cards || typeof st.cards !== 'object') st.cards = {};
    if (!st.days || typeof st.days !== 'object') st.days = {};
    if (!st.set || typeof st.set !== 'object') st.set = {};
    if ([3, 5, 8, 12].indexOf(st.set.newPerDay) < 0) st.set.newPerDay = DEFAULTS.newPerDay;
    if ([10, 15, 20, 30].indexOf(st.set.cap) < 0) st.set.cap = DEFAULTS.cap;
    if (!st.set.off || typeof st.set.off !== 'object') st.set.off = {};
    if (!st.set.on || typeof st.set.on !== 'object') st.set.on = {};
    // 題庫換過 id 的卡（bank.js 的 renamed：舊 id → 新 id）：把舊紀錄接到新 id；新 id 已經有紀錄就留新的。
    var ren = root.REVIEW_BANK && root.REVIEW_BANK.renamed, k;
    if (ren) for (k in ren) if (st.cards[k] && ren[k] !== k) { if (!st.cards[ren[k]]) st.cards[ren[k]] = st.cards[k]; delete st.cards[k]; }
    return st;
  }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; } }
  function dayRec(st, d) { var r = st.days[d]; if (!r) r = st.days[d] = { n: 0, ok: 0, nw: 0, fin: false }; return r; }

  function unitOn(st, k, later) { return later ? !!st.set.on[k] : !st.set.off[k]; }
  function setUnit(st, k, later, on) {
    if (later) { if (on) st.set.on[k] = true; else delete st.set.on[k]; }
    else { if (on) delete st.set.off[k]; else st.set.off[k] = true; }
  }
  function inScope(st, card) { return unitOn(st, card.u, card.later); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* 交錯：各科輪流出，同一科盡量不要連在一起 */
  function interleave(list) {
    var groups = {}, order = [];
    list.forEach(function (c) { if (!groups[c.s]) { groups[c.s] = []; order.push(c.s); } groups[c.s].push(c); });
    order = shuffle(order);
    var out = [], last = null, left = list.length;
    while (left) {
      // 選剩最多、且不是上一張那一科的
      var best = null;
      order.forEach(function (s) { if (groups[s].length && s !== last && (!best || groups[s].length > groups[best].length)) best = s; });
      if (!best) best = last;
      out.push(groups[best].shift()); last = best; left--;
    }
    return out;
  }

  /* 每天的配方（2026/12/11，爸媽同意後改的；盒子和間隔沒有動）
     - 一天的量就是 cap 張：做完就是「今天完成了」，沒排到的留到明天，不會做完又冒出一批。
     - 考卷錯題（must）最多占四成（20 張裡 8 張）：到期的先排，有空位才放還沒做過的。小怪物一定會在說好的那一天出現，不受這個限制。
       隔開來連對兩次（到 3 號盒）的錯題卡就當一般的卡排，不再占這四成。
     - 盡量有幾張動手題（拖曳、拼字、排句子）：到期的動手題先排，不夠再從新卡裡拿。
     - 全部混在一起，各科輪流出，選擇題平均分散在其他題型中間；第一張盡量是動手題、不是錯題卡，先暖身。 */
  var MUST_SHARE = 0.4;
  var HANDS = { drag: 1, spell: 1, order: 1 };
  function mustCap(cap) { return Math.round(cap * MUST_SHARE); }
  // 還在「一定先複習」階段的錯題卡：沒做過，或還在 1、2 號盒
  function mustHot(st, c) { var r = st.cards[c.id]; return !!c.must && (!r || r.b <= 2); }
  function handsWant(cap) { return Math.max(2, Math.round(cap * 0.15)); }
  // 照 key 分組後輪流拿（每一組裡面維持原本的順序）
  function roundRobin(list, key) {
    var g = {}, ks = [], out = [], more = true;
    list.forEach(function (c) { var k = c[key]; if (!g[k]) { g[k] = []; ks.push(k); } g[k].push(c); });
    while (more) { more = false; ks.forEach(function (k) { if (g[k].length) { out.push(g[k].shift()); more = true; } }); }
    return out;
  }
  // 同一科裡面，不同題型輪流（不然選擇題會連在一起）
  function mixTypes(list) {
    var g = {}, ks = [], out = [];
    list.forEach(function (c) { if (!g[c.s]) { g[c.s] = []; ks.push(c.s); } g[c.s].push(c); });
    ks.forEach(function (k) { out = out.concat(roundRobin(g[k], 'type')); });
    return out;
  }

  // 把 b 平均插進 a 裡面（兩邊各自的順序不變）
  function spread(a, b) {
    var out = [], i = 0, j = 0, n = a.length + b.length;
    while (out.length < n) {
      if (j >= b.length || (i < a.length && (i + 1) * b.length <= (j + 1) * a.length)) out.push(a[i++]); else out.push(b[j++]);
    }
    return out;
  }

  /* 今天的清單 */
  function plan(bank, st, d) {
    d = d === undefined ? dayNum() : d;
    var rec = st.days[d] || {}, cap = st.set.cap, fin = !!rec.fin, used = rec.q || 0;
    var left = fin ? 0 : Math.max(0, cap - used);
    var cards = bank.cards.filter(function (c) { return inScope(st, c); });
    var due = cards.filter(function (c) { var r = st.cards[c.id]; return r && r.b > 0 && r.due <= d; })
      .sort(function (a, b) { var ra = st.cards[a.id], rb = st.cards[b.id]; return (ra.due - rb.due) || (ra.b - rb.b); });
    var must = cards.filter(function (c) { return c.must && !st.cards[c.id]; });
    var fresh = cards.filter(function (c) { return !c.must && !st.cards[c.id]; });
    var take = [], taken = {}, mustTake = [], restTake = [];
    function room() { return left - take.length; }
    function add(c) { take.push(c); taken[c.id] = 1; }
    // 1. 小怪物：說好哪一天來，就哪一天來
    due.forEach(function (c) { if (room() > 0 && st.cards[c.id].res === 'fail') add(c); });
    // 2. 考卷錯題：到期的先，再補還沒做過的，合起來不超過四成
    var mLeft = Math.max(0, mustCap(cap) - (rec.mu || 0) - take.filter(function (c) { return mustHot(st, c); }).length);
    due.forEach(function (c) { if (mustHot(st, c) && !taken[c.id] && mLeft > 0 && room() > 0) { add(c); mLeft--; } });
    must.forEach(function (c) { if (mLeft > 0 && room() > 0) { add(c); mustTake.push(c); mLeft--; } });
    // 3. 動手題：到期的先排，不夠再從新卡裡拿（還是算在「每天幾張新卡」裡）
    var need = Math.max(0, handsWant(cap) - (rec.hd || 0) - take.filter(function (c) { return HANDS[c.type]; }).length);
    var newLeft = Math.max(0, st.set.newPerDay - (rec.nf === undefined ? (rec.nw || 0) : rec.nf));
    due.forEach(function (c) { if (!mustHot(st, c) && !taken[c.id] && HANDS[c.type] && need > 0 && room() > 0) { add(c); need--; } });
    roundRobin(fresh.filter(function (c) { return HANDS[c.type]; }), 's').forEach(function (c) {
      if (need > 0 && newLeft > 0 && room() > 0) { add(c); restTake.push(c); need--; newLeft--; }
    });
    // 4. 其他到期的卡（最久沒複習的先）
    due.forEach(function (c) { if (!mustHot(st, c) && !taken[c.id] && room() > 0) add(c); });
    // 5. 新卡：各科輪流（每科照課次順序）
    roundRobin(fresh.filter(function (c) { return !taken[c.id]; }), 's').forEach(function (c) {
      if (newLeft > 0 && room() > 0) { add(c); restTake.push(c); newLeft--; }
    });
    // 6. 還有空位：把超過四成、還在等的到期錯題也排進來
    due.forEach(function (c) { if (!taken[c.id] && room() > 0) add(c); });
    // 順序：選擇題和其他題型各自照科目輪流，再把少的那一邊平均插進多的那一邊
    var queue = spread(interleave(take.filter(function (c) { return c.type === 'pick'; })), interleave(mixTypes(take.filter(function (c) { return c.type !== 'pick'; }))));
    // 第一張暖身：先找不是錯題卡、不是小怪物的動手題，沒有就找任何一張不是錯題卡、不是小怪物的
    function hard(c) { return mustHot(st, c) || isMonster(st, c); }
    function toFront(ok) { for (var i = 0; i < queue.length; i++) if (ok(queue[i])) { queue.unshift(queue.splice(i, 1)[0]); return true; } return false; }
    if (!toFront(function (c) { return HANDS[c.type] && !hard(c); })) toFront(function (c) { return !hard(c); });
    var newTake = mustTake.concat(restTake);
    return {
      day: d, due: due.length, dueTake: take.filter(function (c) { return !!st.cards[c.id]; }), newTake: newTake, mustTake: mustTake,
      freshLeft: fresh.length + must.length - newTake.length, used: used, queue: queue, done: fin
    };
  }
  /* 額外加練：今天已完成，再多拿幾張新卡 */
  function extra(bank, st, n) {
    var fresh = bank.cards.filter(function (c) { return inScope(st, c) && !st.cards[c.id]; });
    return interleave(roundRobin(fresh, 's').slice(0, n));
  }

  /* 記錄一次作答：res = 'ok'（答對／寫對）、'hard'（有一點錯）、'fail'（答錯／想不起來）。答對以後說是用猜的，再呼叫 guess()，res 會變成 'guess' */
  function grade(st, card, res, d, free) {
    d = d === undefined ? dayNum() : d;
    var r = st.cards[card.id], isNew = !r;
    if (!r) r = st.cards[card.id] = { b: 0, due: d, n: 0, ok: 0, ng: 0 };
    var day = dayRec(st, d), wasMonster = r.res === 'fail', hot = mustHot(st, card) || (isNew && !!card.must);
    if (isNew) day.nw++;
    // 今天的量（plan 用）：q 做了幾張、mu 其中幾張還在 1、2 號盒的考卷錯題、nf 幾張一般新卡、hd 幾張動手題。魔王塔裡的作答（free）不算
    if (!free) { day.q = (day.q || 0) + 1; if (hot) day.mu = (day.mu || 0) + 1; if (isNew && !card.must) day.nf = (day.nf || 0) + 1; if (HANDS[card.type]) day.hd = (day.hd || 0) + 1; }
    day.n++; r.n++; r.last = d; r.res = res;
    // 各科每天的題數和答對數（給爸媽看的學習紀錄用）
    if (!day.s) day.s = {};
    var ds = day.s[card.s] || (day.s[card.s] = { n: 0, ok: 0 });
    ds.n++; if (res === 'ok') ds.ok++;
    // 小怪物：答錯（想不起來）的卡會變成小怪物，下次複習答對就打倒牠
    if (res === 'fail' && !wasMonster) day.mon = (day.mon || 0) + 1;
    if (res === 'ok' && wasMonster) { st.beat = (st.beat || 0) + 1; day.beat = (day.beat || 0) + 1; }
    // 新卡第一次就答對（上課已經學會）直接放 3 號盒，4 天後再考；之後每答對一次往後一盒
    // 考卷錯題（must）第一次答對只放 1 號盒，隔天再考一次，確定真的會了
    if (res === 'ok') { r.ok++; day.ok++; r.b = isNew ? (card.must ? 1 : 3) : Math.min(6, r.b + 1); r.due = d + INTERVAL[r.b]; }
    else if (res === 'hard') { r.ng++; r.b = Math.max(1, isNew ? 1 : r.b); r.due = d + 1; }
    else { r.ng++; r.b = 1; r.due = d + 1; }
    save(st);
    return r;
  }
  /* 選擇題、找錯題答對以後，孩子說「其實是用猜的」：照樣算答對（答對數、星星、打倒小怪物都不變，老實說才不會吃虧），
     只是這一次不往後排：退回前一個盒子（最高到 3 號盒，所以不算「記牢了」），明天再確認一次。
     prevB＝這一次作答以前在幾號盒（新卡是 0）。只能改今天剛答對的那一次；回傳 null 表示沒有改 */
  function guess(st, card, prevB, d) {
    d = d === undefined ? dayNum() : d;
    var r = st.cards[card.id];
    if (!r || r.res !== 'ok' || r.last !== d) return null;
    r.b = Math.max(1, Math.min((prevB || 0) - 1, MASTER_BOX - 1)); r.due = d + 1; r.res = 'guess'; r.gs = (r.gs || 0) + 1;
    var day = dayRec(st, d); day.gs = (day.gs || 0) + 1;
    save(st);
    return r;
  }
  /* 魔王塔（考卷闖關）裡的作答：新卡、到期的卡照平常記；還沒到期的卡答對了不往後排（只是多練一次），答錯一樣變成小怪物。
     今天才變成的小怪物隔天才到期，所以不能「故意答錯、馬上重打」來賺打倒小怪物的星星。回傳 null 表示這次沒有改排程 */
  function gradeTower(st, card, res, d) {
    d = d === undefined ? dayNum() : d;
    var r = st.cards[card.id];
    if (r && r.due > d && res === 'ok') return null;
    return grade(st, card, res, d, true);
  }
  /* 魔王塔的紀錄：st.tw = { f: { 樓層: { n 挑戰幾次, win 打倒幾次, best 打倒時最少掉幾顆心, hit 沒打倒時最多打掉幾滴血, d 最後一次是哪一天 } }, star: 在塔裡得到的星星 } */
  function tw(st) { if (!st.tw || typeof st.tw !== 'object') st.tw = {}; if (!st.tw.f || typeof st.tw.f !== 'object') st.tw.f = {}; if (typeof st.tw.star !== 'number') st.tw.star = 0; return st.tw; }
  /* 星星：只給努力，不看答對率。每天做完複習 ＋2，打倒一隻小怪物 ＋1；魔王塔每一層第一次打倒 ＋3（期末大魔王 ＋5），重打不再給；爸媽設定的獎勵用星星換 */
  var STAR_DAY = 2, STAR_BEAT = 1, STAR_BOSS = 3, STAR_FINAL = 5;
  function stars(st) {
    var earned = 0;
    Object.keys(st.days).forEach(function (k) { if (st.days[k].fin) earned += STAR_DAY; });
    earned += (st.beat || 0) * STAR_BEAT;
    earned += (st.tw && +st.tw.star) || 0;
    var spent = (st.rw && st.rw.spent) || 0;
    return { earned: earned, spent: spent, left: Math.max(0, earned - spent) };
  }
  function rw(st) { if (!st.rw || typeof st.rw !== 'object') st.rw = {}; if (!Array.isArray(st.rw.items)) st.rw.items = []; if (!Array.isArray(st.rw.log)) st.rw.log = []; if (typeof st.rw.spent !== 'number') st.rw.spent = 0; return st.rw; }
  // 家長密碼只存雜湊（防小孩順手看到，不是真正的加密）
  function pinHash(pin) { var h = 5381, t = 'studyReview:' + pin; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return 'h' + h.toString(36); }

  /* 小怪物清單：最後一次答錯、還沒打倒的卡（due＝哪一天會出現） */
  function monsters(bank, st) {
    return bank.cards.filter(function (c) { var r = st.cards[c.id]; return r && r.res === 'fail' && inScope(st, c); });
  }
  function isMonster(st, card) { var r = st.cards[card.id]; return !!(r && r.res === 'fail'); }
  function finish(st, d) { d = d === undefined ? dayNum() : d; dayRec(st, d).fin = true; save(st); }

  /* 今天寫完一張字怪考卷（paper/，大部分空白或亂塗的不算）：也算有來。只影響連續天數，不影響星星和排程 */
  function paper(st, d) { dayRec(st, d === undefined ? dayNum() : d).pa = 1; save(st); }
  function came(r) { return !!(r && (r.fin || r.pa)); }

  /* 連續天數：做完每日複習，或寫完一張字怪考卷，都算一天；中間休息一天不會斷 */
  function streak(st, d) {
    d = d === undefined ? dayNum() : d;
    var n = 0, miss = 0, x = d, first = Infinity;
    Object.keys(st.days).forEach(function (k) { if (came(st.days[k]) && +k < first) first = +k; });
    if (first === Infinity) return 0;
    if (!came(st.days[x])) x--; // 今天還沒做不算斷
    for (; x >= first; x--) {
      if (came(st.days[x])) { n++; miss = 0; }
      else if (++miss >= 2) break;
    }
    return n;
  }
  function stats(bank, st) {
    var out = {};
    bank.cards.forEach(function (c) {
      var o = out[c.s] || (out[c.s] = { total: 0, seen: 0, master: 0, on: 0 });
      o.total++; if (inScope(st, c)) o.on++;
      var r = st.cards[c.id]; if (r) { o.seen++; if (r.b >= MASTER_BOX) o.master++; }
    });
    return out;
  }
  function minutes(n) { return Math.max(1, Math.round(n * 25 / 60)); }

  root.SRS = { HANDS: HANDS, guess: guess, gradeTower: gradeTower, tw: tw, STAR_BOSS: STAR_BOSS, STAR_FINAL: STAR_FINAL, stars: stars, rw: rw, pinHash: pinHash, STAR_DAY: STAR_DAY, STAR_BEAT: STAR_BEAT, monsters: monsters, isMonster: isMonster, KEY: KEY, INTERVAL: INTERVAL, MASTER_BOX: MASTER_BOX, dayNum: dayNum, load: load, save: save, plan: plan, extra: extra, grade: grade, finish: finish, paper: paper, streak: streak, stats: stats, minutes: minutes, shuffle: shuffle, interleave: interleave, blank: blank, unitOn: unitOn, setUnit: setUnit };
})(typeof window !== 'undefined' ? window : this);
