/* =====================================================================
   徒弟（輸給你的頭目）：誰會來、今天拿什麼紙條、錯在哪裡、筆跡長什麼樣子、會說什麼話（畫面在 teach.js）
     Pupil.data(store)                拿到（或建立）紀錄 store.cls，格式在下面
     Pupil.comer(data, hist, 天, 今天打輸的也算)  → 哪一隻要來（0～6，和 app.js 的 BOSS 同一個順序），沒有就是 -1
        昨天打輸的先來拜師；手上已經有兩個以上還沒畢業的徒弟，就輪流讓等最久的來。照規則排，不是抽的
     Pupil.kind(data, 天, 今天第幾張) → 'twin' | 'drop' | 'ma' | 'yin'       紙條的樣子，照日期輪流
        twin 寫成長得像的字　drop 打噴嚏，筆畫掉了一筆（或多一筆）　ma 算錯（忘了進位、忘了借位、忘了單位）　yin 注音念歪
     Pupil.note({ st, data, rev, today, who, kind, n 第幾課 }) → Promise(紙條)
        紙條＝{ kind, rows:[{ k, want 正確的, ch 哪個字, word 語詞, zy, q 數學題目, ink 他寫的, bad: null | { how, as, lost 掉下來的那一筆, also } }] }
        錯的字從孩子最近寫錯、快忘記的卡挑；寫對的那幾格只用今天不會考的字，才不會洩題
     Pupil.copy(孩子的筆跡, k)        照著孩子的筆跡抄一次，抄得歪歪的
     Pupil.svg(筆跡, k, { color, draw 秒數 })  畫成他的鉛筆字；draw＝一筆一筆寫出來
     Pupil.say(哪一隻, 哪一種場合)    七隻頭目，七種口氣
   store.cls＝{ pu: { 哪一隻: { i, n 上過幾課（0～4，4＝畢業）, d 拜師, last 最近上課, w:[教過的字], grad 哪天畢業 } },
                words: { 字: { d, ink 你寫的, by 教了誰 } }, k0 第一張紙條是哪天, day: { d, n 今天教了幾張 }, next: { d, i } 說好哪天誰會來, n 一共改過幾張 }
   ===================================================================== */
(function (root) {
  'use strict';
  var M = {}, P = root.Paper, HW = root.HW, S = root.SRS, B = root.REVIEW_BANK, Pad = root.Pad;
  M.SCORE = [0, 20, 45, 70, 100]; // 上完第幾課考幾分
  function plain(h) { return P.plain(String(h || '').replace(/&nbsp;/g, ' ')); }
  function card(id) { return B.cards.filter(function (c) { return c.id === id; })[0]; }

  /* ---------- 紀錄、誰會來 ---------- */
  M.data = function (store) { var c = store.cls = store.cls || {}; c.pu = c.pu || {}; c.words = c.words || {}; c.n = c.n || 0; return c; };
  M.list = function (c) { return Object.keys(c.pu).map(function (k) { return c.pu[k]; }).sort(function (a, b) { return b.n - a.n || b.last - a.last; }); };
  M.grads = function (c) { return M.list(c).filter(function (p) { return p.n >= 4; }); };
  M.today = function (c, d) { return c.day && c.day.d === d ? c.day.n : 0; };
  M.comer = function (c, hist, d, tonight) {
    var beat = [], ret, fresh; hist.slice().reverse().forEach(function (h) { var i = Game.turn(h.d); if ((h.d < d || tonight && h.d === d) && beat.indexOf(i) < 0) beat.push(i); });
    function free(i) { return tonight || i !== Game.turn(d); } // 今天要打的頭目不能一邊當徒弟
    if (c.next && c.next.d <= d && (c.next.d === d || free(c.next.i)) && !(c.pu[c.next.i] && (c.pu[c.next.i].n >= 4 || c.pu[c.next.i].last >= c.next.d))) return c.next.i;
    ret = M.list(c).filter(function (p) { return p.n < 4 && p.last < d && free(p.i); }).sort(function (a, b) { return a.last - b.last || b.n - a.n; }); fresh = beat.filter(function (i) { return !c.pu[i] && free(i); });
    return ret.length >= 2 || ret.length && !fresh.length ? ret[0].i : fresh.length ? fresh[0] : -1;
  };
  var KIND = ['twin', 'drop', 'ma', 'yin'];
  M.kind = function (c, d, nth) { var k = d - (c.k0 || d) + nth; return KIND[((k % 4) + 4) % 4]; };

  /* ---------- 七種口氣 ---------- */
  var SAY = [
    { ok: '嗝！對了！', bad: '嗝……圈、圈我？', hide: '嗝。沒、沒事。', no: '嗝？這個<br>我有背耶。', bye: '嗝——記住了！' },
    { ok: '哈啾！我對了！', bad: '吸——<br>哪裡怪怪的？', hide: '我、我只是<br>鼻子癢。', no: '這個我寫了<br>三張衛生紙耶。', bye: '這張我要護貼，<br>防鼻涕！' },
    { ok: '香！對了！', bad: '難怪這個字<br>臭臭的。', hide: '是襪子的味道，<br>真的。', no: '聞聞看，<br>這個很香耶。', bye: '我把它縫在<br>襪子上，不會忘！' },
    { ok: '呼……對了？', bad: '喔，那個是我<br>睡著寫的。', hide: '呼嚕……<br>（偷偷張開一隻眼）', no: '這個我夢到<br>三次了耶……', bye: '記住了，<br>呼……' },
    { ok: '對了啊啊啊！', bad: '啊啊啊啊<br>被圈了！', hide: '（好小聲）啊。', no: '這個我大聲念過<br>一百遍耶！', bye: '記住了啊啊啊！' },
    { ok: '好吃！<br>不是，好耶！', bad: '那邊被我<br>舔了一口……', hide: '我、我在<br>吃東西。', no: '這個我有<br>細嚼慢嚥耶。', bye: '這次吃進<br>腦袋裡了！' },
    { ok: '找到路了！', bad: '我又<br>走錯了？', hide: '出口……<br>出口在那邊吧？', no: '這個我有<br>看地圖耶。', bye: '畫在地圖上了，<br>不會迷路！' }
  ];
  M.say = function (i, k) { return SAY[i % 7][k]; };
  M.hi = ['', '我服了……<br>老師，幫我改！', '我有練習喔！<br>再幫我改一張。', '這次我連<br>睡覺都在寫！', '老師，這張……<br>你看仔細一點。'];

  /* ---------- 筆跡：標準筆順＋抖一抖 ---------- */
  function rnd() { return Math.random(); }
  function g() { return (rnd() + rnd() + rnd() - 1.5) / 1.5; }
  function wobble(st, m) {
    var rot = g() * 0.13 * m, sx = 1 + g() * 0.14 * m, sy = 1 + g() * 0.14 * m, sh = g() * 0.13 * m, dx = g() * 5 * m, dy = g() * 5 * m;
    return st.map(function (s) {
      var ox = g() * 4.4 * m, oy = g() * 4.4 * m, bend = g() * 4 * m, k = 1 + g() * 0.12 * m, cx = s.reduce(function (a, p) { return a + p[0]; }, 0) / s.length, cy = s.reduce(function (a, p) { return a + p[1]; }, 0) / s.length;
      return s.map(function (p, i) { var x = cx + (p[0] - cx) * k + ox + g() * 1.1 * m, y = cy + (p[1] - cy) * k + oy + g() * 1.1 * m + Math.sin(i / Math.max(1, s.length - 1) * Math.PI) * bend, X = (x - 50) * sx, Y = (y - 50) * sy; return [50 + X * Math.cos(rot) - Y * Math.sin(rot) + Y * sh + dx, 50 + X * Math.sin(rot) + Y * Math.cos(rot) + dy]; });
    });
  }
  function pack(st) { return Pad.pack(st.map(function (s) { return s.map(function (p) { return [Math.max(0, Math.min(100, p[0])), Math.max(0, Math.min(100, p[1]))]; }); }), true); }
  function fit(st) { if (!st.length) return ''; var b = HW.bbox(st), k = 98 / Math.max(b[2] - b[0], b[3] - b[1], 1); return pack(st.map(function (s) { return s.map(function (p) { return [(p[0] - b[0]) * k + 1, (p[1] - b[1]) * k + 1]; }); })); }
  function shape(c) { return HW.std[c] || HW.strokesOf(c); }
  function sym(d) { return HW.SYM[d][0].split('|').map(function (s) { return s.trim().split(/\s+/).map(function (q) { q = q.split(','); return [+q[0], +q[1]]; }); }); }
  function hanInk(c, skip, more) { var w = wobble(inner(shape(c) || []), 0.62), lost = skip >= 0 ? w[skip] : null; if (skip >= 0) w.splice(skip, 1); if (more) w.push(more); return { ink: pack(w), lost: lost ? pack([lost]) : '' }; }
  function inner(st) { return st.map(function (s) { return s.map(function (p) { return [8 + p[0] * 0.84, 8 + p[1] * 0.84]; }); }); }
  function numInk(t) { var x = 0, out = []; String(t).split('').forEach(function (d) { if (d === '.') { out.push([[x + 2, 90], [x + 8, 96], [x + 2, 97]]); x += 24; return; } wobble(sym(d), 0.5).forEach(function (s) { out.push(s.map(function (p) { return [x + p[0] * 0.66, p[1]]; })); }); x += 78; }); return fit(out); }
  function zyInk(t) { // 注音：直的排，聲調在右邊
    var b = t.replace(/[ˊˇˋ˙]/g, '').split(''), tone = (t.match(/[ˊˇˋ]/) || [''])[0], h = 78 / Math.max(2, b.length), y0 = 14 + (b.length === 1 ? h / 2 : 0), out = [];
    b.forEach(function (c, i) { wobble(sym(c), 0.42).forEach(function (s) { out.push(s.map(function (p) { return [8 + p[0] * h * 0.8 / 100, y0 + i * h + p[1] * h * 0.8 / 100]; })); }); });
    var T = { 'ˊ': [[46, 13], [58, 2]], 'ˇ': [[45, 4], [51, 13], [59, 2]], 'ˋ': [[46, 3], [58, 13]] }[tone]; if (T) out.push(T.map(function (p) { return [p[0], p[1] + y0 + h * (b.length - 1)]; })); return pack(out);
  }
  M.copy = function (ink, k) { // 照著孩子的字抄：樣子一樣，只是歪歪的
    var st = Pad.unpack(ink), w; if (k !== 'num') return pack(wobble(st, k === 'zy' ? 0.36 : 0.62)); w = wobble(st, 0.42); return fit(w);
  };
  M.svg = function (ink, k, o) {
    o = o || {}; var st = Pad.unpack(ink); if (!st.length) return ''; var c = o.color || '#4a5060', h, b, z, p;
    if (k === 'num') { b = HW.bbox(st); z = Math.max(b[3] - b[1], 14); p = z * 0.14; h = Pad.svg(st, { box: [1, 1], color: c, width: +(z * 0.085).toFixed(2), cls: 'mink wide' }).replace(/viewBox="[^"]*"/, 'viewBox="' + [b[0] - p, b[1] - p, b[2] - b[0] + p * 2, z + p * 2].map(function (n) { return n.toFixed(1); }).join(' ') + '"'); }
    else h = Pad.svg(st, { box: k === 'zy' ? [66, 100] : [100, 100], color: c, width: o.width || 5, cls: 'mink' });
    if (!o.draw || root.FX.calm) return h; var L = st.map(function (s) { return HW.len(s) + 12; }), sum = L.reduce(function (a, x) { return a + x; }, 0), t = 0;
    return h.replace(/<path data-i="(\d+)"/g, function (m, i) { var d = L[i] / sum * o.draw, r = m + ' pathLength="1" class="dr" style="animation-delay:' + t.toFixed(2) + 's;animation-duration:' + Math.max(0.05, d * 0.86).toFixed(2) + 's"'; t += d; return r; });
  };

  /* ---------- 他會怎麼寫錯 ---------- */
  function lose(c) { var st = shape(c), l = st.map(function (s, i) { return [i, HW.len(s)]; }).filter(function (x) { return x[1] > 15 && x[1] < 46; }).sort(function (a, b) { return b[1] - a[1]; }); return st.length < 5 || !l.length ? -1 : l[Math.min(1, l.length - 1)][0]; } // 掉的那一筆：看得出來，又不是整個字散掉
  function fly(c) { // 多的那一點（蚊子停在上面）：放在字裡最空的地方，才看得出來
    var pts = [].concat.apply([], inner(shape(c)).map(function (s) { return HW.resampleN(s, 12); })), best = [70, 16], far = 0, x, y;
    for (x = 18; x < 84; x += 6) for (y = 16; y < 84; y += 6) { var d = Math.min.apply(null, pts.map(function (p) { return Math.abs(p[0] - x) + Math.abs(p[1] - y); })) + (Math.abs(x - 50) + Math.abs(y - 50) < 44 ? 5 : 0); if (d > far) { far = d; best = [x, y]; } }
    return [[best[0] - 5, best[1] - 6], [best[0] + 6, best[1] + 6]];
  }
  function badHan(c, how, i) {
    var tw = root.Twins.of(c), k, x; if (how === 'twin' && tw) { k = tw[i % tw.length]; x = hanInk(k, -1); return { ink: x.ink, bad: { how: 'twin', as: k, also: tw.split('') } }; }
    if (how === 'more' && shape(c).length > 6) return { ink: hanInk(c, -1, fly(c)).ink, bad: { how: 'more', also: tw.split('') } }; k = lose(c); if (k >= 0) { x = hanInk(c, k); return { ink: x.ink, bad: { how: 'miss', lost: x.lost, also: tw.split('') } }; }
    return tw ? badHan(c, 'twin', i) : null;
  }
  var SWAP = { 'ㄣ': 'ㄥ', 'ㄥ': 'ㄣ', 'ㄓ': 'ㄗ', 'ㄔ': 'ㄘ', 'ㄕ': 'ㄙ', 'ㄗ': 'ㄓ', 'ㄘ': 'ㄔ', 'ㄙ': 'ㄕ', 'ㄢ': 'ㄤ', 'ㄤ': 'ㄢ' };
  function badZy(z, i) { // 聲調弄錯，或是分不清楚ㄣㄥ、ㄗㄓ
    var b = z.replace(/[ˊˇˋ]/g, ''), t = (z.match(/[ˊˇˋ]/) || [''])[0], s = b.split(''), k; if (/˙/.test(z)) return null; if (i % 2) for (k = s.length - 1; k >= 0; k--) if (SWAP[s[k]]) { s[k] = SWAP[s[k]]; return { ink: zyInk(s.join('') + t), bad: { how: 'sound', as: s.join('') + t } }; }
    var n = { '': 'ˊ', 'ˊ': 'ˇ', 'ˇ': 'ˊ', 'ˋ': '' }[t]; return { ink: zyInk(b + n), bad: { how: 'tone', as: b + n, tone: t } };
  }
  /* 數學：忘記進位、忘記借位、漏掉 0、從左邊算起…；算得出「忘記進位會變成多少」才拿來用 */
  function slip(q) {
    var m = /^([\d.]+)([＋－×])([\d.]+)＝/.exec(q), t, a, b, d, out, r, i; if (m) {
      d = Math.max((m[1].split('.')[1] || '').length, (m[3].split('.')[1] || '').length); a = String(Math.round(m[1] * Math.pow(10, d))); b = String(Math.round(m[3] * Math.pow(10, d))); while (a.length < b.length) a = '0' + a; if (m[2] !== '×') while (b.length < a.length) b = '0' + b; out = ''; r = false;
      if (m[2] === '＋') { for (i = a.length - 1; i >= 0; i--) { t = +a[i] + +b[i]; if (i && t > 9) r = true; out = (i ? t % 10 : t) + out; } if (!r) return null; return { v: +(out / Math.pow(10, d)).toFixed(d), how: 'carry' }; }
      if (m[2] === '－') { for (i = a.length - 1; i >= 0; i--) { t = +a[i] - +b[i]; if (t < 0) { t += 10; r = true; } out = t + out; } if (!r) return null; return { v: +(out / Math.pow(10, d)).toFixed(d), how: 'borrow' }; }
      if (/0$/.test(a) && /0$/.test(b)) return { v: m[1] * m[3] / 10, how: 'zero' }; if (+a < 10) { t = a; a = b; b = t; } if (+b > 9 || d) return null; for (i = a.length - 1; i >= 0; i--) { t = +a[i] * +b; if (i && t > 9) r = true; out = (i ? t % 10 : t) + out; } return r ? { v: +out, how: 'carry' } : null;
    }
    m = /^(\d+)－(\d+)＋(\d+)＝/.exec(q); if (m && m[1] - m[2] - m[3] > 0) return { v: m[1] - m[2] - m[3], how: 'order' }; m = /^(\d+)公里(\d+)公尺＝/.exec(q); if (m) return { v: m[1] * 100 + +m[2] / 10, how: 'zero' }; return null;
  }

  /* ---------- 出一張紙條 ---------- */
  function hotList(o) { // 最近寫錯的 → 快忘記的 → 學過的 → 還沒學的
    var st = o.st, d = o.today, all = B.cards.filter(function (c) { return c.type === 'write' && S.unitOn(st, c.u, c.later) && HW.has(c.c) && shape(c.c); }), rev = o.rev.map(function (r) { return r.id; });
    function sc(c) { var r = st.cards[c.id], w = o.data.words[c.c], x = rev.indexOf(c.id) >= 0 ? 0 : r ? r.res === 'fail' ? 1 : (r.ng ? 1.5 : 2) + Math.max(-0.4, Math.min(1.4, (r.due - d) * 0.1)) + (r.b >= 5 ? 1 : 0) : 6; return x + (w && w.d >= d - 2 ? 5 : 0); }
    return all.map(function (c, i) { return { c: c, s: sc(c) + i * 1e-4 }; }).sort(function (a, b) { return a.s - b.s; }).map(function (x) { return x.c; });
  }
  function quiz(o, c) { var r = o.st.cards[c.id]; return !!r && r.due <= o.today || o.rev.some(function (x) { return x.id === c.id && x.d < o.today; }); } // 今天的考卷可能會考：正確的樣子不能先露出來
  function word(c, no) { // 短短的語詞，裡面不能有別題的答案
    var it = P.item(c, 'zi'), l = it ? [it.text].concat((c.w || []).slice().sort(function (a, b) { return Math.abs(a.length - 2.4) - Math.abs(b.length - 2.4); })) : []; if (it && it.text.length > 3) l.push(l.shift());
    return l.filter(function (w) { return w.length > 1 && w.length < 5 && w.split(c.c).length === 2 && !/[^\u4e00-\u9fff]/.test(w) && !no.some(function (x) { return x !== c.c && w.indexOf(x) >= 0; }); })[0];
  }
  var ORDER = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]]; // 錯的排在哪裡，照日期換
  M.note = async function (o) {
    var bad = [2, 2, 2, 1, 0][Math.min(4, o.n)], rows = null, seed = o.today + o.who * 2 + o.n; if (o.kind === 'ma') rows = maths(o, bad, seed); if (!rows) { if (o.kind === 'ma') o.kind = 'twin'; rows = await words(o, bad, seed); }
    var od = ORDER[seed % 6], out = []; rows.forEach(function (r, i) { out[od[i]] = r; }); return { kind: o.kind, rows: out.filter(Boolean) };
  };
  async function words(o, bad, seed) {
    var l = hotList(o), yin = o.kind === 'yin', no = l.filter(function (c) { return quiz(o, c); }).map(function (c) { return c.c; }), use = [], rows = [], i, c, w, x;
    async function take(wrong) {
      for (i = 0; i < l.length; i++) {
        c = l[i]; if (use.indexOf(c.c) >= 0 || (yin || !wrong) && quiz(o, c) || yin && /˙/.test(c.zy) || rows.some(function (r) { return r.word.indexOf(c.c) >= 0; })) continue; w = word(c, no.concat(use)); if (!w) continue;
        x = null; if (wrong) { await P.loadStd([c.c]); x = yin ? badZy(c.zy, rows.length + seed) : badHan(c.c, o.kind === 'twin' ? 'twin' : rows.length ? 'more' : 'miss', seed); if (!x || o.kind === 'twin' && x.bad.how !== 'twin' && l.length - i > 40) continue; }
        use.push(c.c); return { id: c.id, k: yin ? 'zy' : 'han', want: yin ? c.zy : c.c, ch: c.c, word: w, zy: c.zy, ink: x ? x.ink : yin ? zyInk(c.zy) : '', bad: x ? x.bad : null };
      } return null;
    }
    for (var n = 0; n < 3; n++) { var r = await take(n < bad); if (!r) continue; if (!r.ink) { await P.loadStd([r.ch]); var t = o.data.words[r.ch]; r.ink = t ? M.copy(t.ink, 'han') : hanInk(r.ch, -1).ink; r.mine = !!t; } rows.push(r); } // 教過的字：他寫出來的就是你的筆跡
    return rows;
  }
  var EASY = ['ma:mul22', 'ma:wan', 'ma:decAdd', 'ma:ordAS', 'ma:decSub', 'ma:quick', 'ma:km1'], FINE = ['ma:decCm', 'ma:quick', 'ma:decCount', 'ma:km1', 'ma:decM', 'ma:ordAS', 'ma:mul22'], UNIT = ['ma:angle', 'ma:ordUnitPrice', 'ma:ordTimes', 'ma:ordSale'];
  function maths(o, bad, seed) {
    var out = [], used = []; function get(id) { var c = card(id), it = c && S.unitOn(o.st, c.u, c.later) && P.item(c), q; if (!it) return null; q = plain(it.q).replace(/^[^：]{2,6}：/, '').replace(/\s/g, '').replace(/＝？(.*)$/, '＝$1').replace(/^(\d+)萬([＋－])(\d+)萬＝萬$/, '$1$2$3＝'); return { it: it, q: q }; }
    function row(x, v, b, unit) { used.push(x.it.id); return { id: x.it.id, k: b && b.how === 'unit' ? 'han' : 'num', want: b && b.how === 'unit' ? x.it.unit : x.it.boxes[0].want, q: /萬/.test(plain(x.it.q)) ? plain(x.it.q).replace(/\s/g, '').replace('？萬', '') : x.q.replace(/＝.*$/, '＝'), unit: x.it.unit || x.it.boxes[0].unit || (/＝(公尺|公分|萬)$/.exec(plain(x.it.q).replace(/[\s？]/g, '')) || [])[1] || '', ink: numInk(v), text: !!x.it.word, bad: b }; }
    function turn(l) { var k = seed % l.length; return l.slice(k).concat(l.slice(0, k)).filter(function (id) { return used.indexOf(id) < 0; }); }
    function wrong() { return turn(EASY).some(function (id) { for (var t = 0; t < 14; t++) { var x = get(id), s = x && x.it.boxes[0].want.length < 6 && slip(x.q); if (s && String(s.v) !== x.it.boxes[0].want) { out.push(row(x, s.v, { how: s.how })); return true; } } return false; }); }
    function unit() { return turn(UNIT).some(function (id) { for (var t = 0; t < 8; t++) { var x = get(id); if (x && x.it.unit && x.it.unit.length === 1 && x.q.length < 38) { out.push(row(x, x.it.boxes[0].want, { how: 'unit' })); return true; } } return false; }); }
    function fine() { return turn(FINE).some(function (id) { for (var t = 0; t < 8; t++) { var x = get(id); if (x && x.it.boxes[0].want.length < 6 && x.q.length < 16) { out.push(row(x, x.it.boxes[0].want, null)); return true; } } return false; }); }
    if (bad && !wrong()) return null; if (bad > 1 && !unit()) wrong(); while (out.length < 3) if (!fine()) return null; return out;
  }
  /* 頭目考大人的考卷（duel.js）也用同樣的寫法和錯法 */ M.hanInk = hanInk; M.numInk = numInk; M.badHan = badHan; M.slip = slip;
  root.Pupil = M;
})(window);
