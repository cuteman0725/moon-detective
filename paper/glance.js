/* =====================================================================
   十秒看完兩個孩子（給爸媽）：學習樂園選人的那一頁，下面一條「給爸媽」，點開是左右兩格（手機上下）。
     每一格：燈號、今天寫了沒、幾分鐘、幾題自己寫對、最不熟的一個，再按進去看他自己的小卡。
     第一層就寫分數「國語 81 分・數學 0 分（亂塗 3 格、還沒訂正）」和「每日複習：做完了／做了 8 張／還沒」，不好的消息也直接看得到；只寫事實，不罵。
     今天沒寫就寫「今天還沒寫」，不催。兩格各說各的，不放在一起比。
   **只讀 localStorage，絕對不寫。** 讀 paperV1（四年級考卷）、studyReviewV1（每日複習）、g1:paper（一年級考卷）、g1:days。
   燈號的規則也放在這裡，四年級的小卡（honest.js）用同一份，兩邊才會一樣：
     Glance.paper(p)  一張考卷 → { y: 是不是黃燈, t: 白話 }；p.hn 是 honest.js 記的，以前的紀錄沒有就回傳 null
     Glance.day(x)    一整天（tonight.days 的一筆）→ { y, t }
     Glance.lamp(y)   燈泡的圖（綠的在笑，黃的在想）
     Glance.sj(p)     這一張是哪一科
     Glance.line(p)   一張考卷寫成短短一句「數學 0 分（亂塗 3 格、還沒訂正）」
     Glance.mount(元素)  畫出那一條（index.html 用）；網址有 #grown 就直接打開
   黃燈：亂塗加空白超過三分之一，或 3 分鐘內交、一題都沒有對，或答對不到一半又很快就交（一題不到 15 秒）、三分之一以上沒寫直式（寫「可能是用猜的」），
     或十題對不到三分之一（寫「很多還不會」）。黃燈是請爸媽陪一下，沒有紅燈。
   今天還沒寫考卷：先留著上一次的那一格（昨天、12/20，最多一個星期），下面寫「今天：還沒寫」。爸媽常常是隔天早上才看；今天交了才換掉。兩個孩子都一樣。
   一年級讀 g1:paper 的 hist：ms 花了多久（毫秒）、sc 幾格看不懂寫什麼。以前的紀錄沒有這兩個，就不寫分鐘。
   樣子寫在最下面，class 都是 gl 開頭。
   ===================================================================== */
(function (root) {
  'use strict';
  var Gl = root.Glance = {}, SJ = { cn: '國語', ma: '數學', na: '自然', so: '社會' };
  function today() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sum(l, f) { return l.reduce(function (a, x) { return a + (+f(x) || 0); }, 0); }
  function mins(ms) { return !ms ? '' : ms < 45e3 ? '不到 1 分鐘' : Math.max(1, Math.round(ms / 6e4)) + ' 分鐘'; }
  Gl.mins = mins; Gl.sj = function (p) { return SJ[p.s] || String(p.n || '').slice(0, 2) || '考卷'; };

  /* ---------- 燈號 ---------- */
  Gl.guess = function (p) { var h = p.hn; return !!h && p.q > 4 && p.ok * 2 < p.q && (h.ms > 0 && h.ms < p.q * 15e3 || (p.nv || 0) * 3 >= p.q); };
  function hard(p) { return !!p.hn && p.q > 4 && p.ok * 3 < p.q; } // 每一題都有寫，可是對不到三分之一：也要請爸媽陪一下
  function lazy(p) { var h = p.hn; return !!h && ((h.sc + h.bc) * 3 > h.c || h.ms > 0 && h.ms < 18e4 && !p.ok && p.q > 0 || Gl.guess(p)); }
  Gl.yellow = function (p) { return lazy(p) || hard(p); };
  function fix(h) { // 訂正到哪裡
    if (!h.bad) return ''; if (!h.fx) return '訂正沒做'; return h.fx >= h.bad ? '訂正都做完了' : '訂正了 ' + h.fx + ' 題，還有 ' + (h.bad - h.fx) + ' 題';
  }
  function pts(h) { return h.a == null ? '' : h.b > h.a ? h.a + '→' + h.b + ' 分' : h.a + ' 分'; }
  Gl.pts = pts; Gl.paper = function (p) {
    var h = p.hn, y, l = [], m; if (!h) return null; y = Gl.yellow(p); m = mins(h.ms);
    if (lazy(p)) { l.push(Gl.sj(p) + (!m ? '' : /^\d/.test(m) ? ' ' + m + '就' : m + '就') + '交卷'); if (h.sc) l.push(h.sc + ' 格亂塗'); if (h.bc) l.push(h.bc + ' 格空白'); if (!p.ok) { if (!h.sc && !h.bc) l.push('一題都沒有對'); } else if (Gl.guess(p)) l.push(p.q + ' 題只對 ' + p.ok + ' 題'); if (Gl.guess(p)) { if (p.nv) l.push(p.nv + ' 題沒寫直式'); if (!h.sc) l.push('可能是用猜的'); } l.push(fix(h)); }
    else {
      l.push(p.ok * 3 < p.q ? h.bc || h.sc ? '有寫，可是很多還不會' : '每一題都有寫，很多還不會' : h.sc ? '大部分認真寫' : '認真寫'); if (m) l.push('寫了' + (/^\d/.test(m) ? ' ' : '') + m); if (h.sc) l.push(h.sc + ' 格亂塗'); if (h.bc) l.push(h.bc + ' 格空白'); l.push(pts(h)); if (h.fx < h.bad) l.push(fix(h));
    }
    return { y: y, t: l.filter(Boolean).join('，') };
  };
  Gl.day = function (x) {
    var l = (x && x.p || []).filter(function (p) { return p.hn; }), y = l.filter(Gl.yellow), g, m; if (!l.length) return null;
    if (y.length) return { y: true, t: y.map(function (p) { return Gl.paper(p).t; }).join('；'), p: y };
    if (l.length === 1) return Object.assign(Gl.paper(l[0]), { p: l }); m = mins(sum(l, function (p) { return p.hn.ms; })); g = l.every(function (p) { return p.ok * 3 >= p.q && !p.hn.sc; });
    return { y: false, t: (g ? '認真寫' : '有寫') + '，' + l.length + ' 張' + (m ? '共 ' + m : '') + '。' + l.map(function (p) { return Gl.sj(p) + ' ' + (pts(p.hn) || p.ok + ' 題對') + (p.hn.fx < p.hn.bad ? '（' + fix(p.hn) + '）' : ''); }).join('，'), p: l };
  };
  /* 第一層那一句 */
  Gl.line = function (p) {
    var h = p.hn, l = []; if (!h) return Gl.sj(p) + ' ' + p.ok + ' 題對（共 ' + p.q + ' 題）'; if (Gl.guess(p) && !h.sc) l.push('可能是用猜的'); if (h.sc) l.push('亂塗 ' + h.sc + ' 格'); if (h.bc) l.push('空白 ' + h.bc + ' 格'); if (h.bad) l.push(!h.fx ? '還沒訂正' : h.fx < h.bad ? '訂正了 ' + h.fx + ' 題，還有 ' + (h.bad - h.fx) + ' 題' : '訂正完了');
    return Gl.sj(p) + ' ' + (pts(h) || p.ok + ' 題對') + (l.length ? '（' + l.join('、') + '）' : '');
  };
  /* 今天還沒寫：上一次是哪一天（一個星期以內才留著） */
  function ago(d, t) { var x = new Date(d * 864e5); return !d || d >= t || t - d > 7 ? '' : t - d === 1 ? '昨天' : (x.getUTCMonth() + 1) + '/' + x.getUTCDate(); }
  function many(l) { return l.length > 3 ? '<span>前面還有 ' + (l.length - 3) + ' 張</span>' : ''; }
  Gl.lamp = function (y) {
    var I = '#2a1b3d'; return '<svg viewBox="0 0 80 92" role="img" aria-label="' + (y ? '黃燈' : '綠燈') + '"><path d="M40 3v7M9 17l6 5M71 17l-6 5" stroke="' + (y ? '#e0a100' : '#2f9a63') + '" stroke-width="5" stroke-linecap="round"/><path d="M40 14C22 14 12 27 12 42C12 54 22 60 25 70H55C58 60 68 54 68 42C68 27 58 14 40 14Z" fill="' + (y ? '#ffd23e' : '#7fdc9d') + '" stroke="' + I + '" stroke-width="4.5"/><path d="M26 70H54V80Q54 88 46 88H34Q26 88 26 80Z" fill="#cfc8dc" stroke="' + I + '" stroke-width="4.5"/><path d="M26 79H54" stroke="' + I + '" stroke-width="3.5"/><circle cx="31" cy="42" r="3.8" fill="' + I + '"/><circle cx="49" cy="42" r="3.8" fill="' + I + '"/>' + (y ? '<path d="M34 54H46M27 34q4 -4 8 -1" ' : '<path d="M31 51Q40 61 49 51" ') + 'fill="none" stroke="' + I + '" stroke-width="3.6" stroke-linecap="round"/></svg>';
  };

  /* ---------- 兩個孩子今天怎麼樣（只讀） ---------- */
  function read(k) { try { return JSON.parse(root.localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  /* 回傳 { did 今天寫了沒, y 燈號（null＝沒有燈）, t 一句話, ok, q, ms, weak 最不熟的, go 要去哪一頁 } */
  Gl.four = function () {
    var P = read('paperV1'), R = read('studyReviewV1'), t = today(), T = P.tonight && P.tonight.days || [], x = T[T.length - 1], was = x ? ago(x.d, t) : '', on = x && (x.d === t || was) ? x : null, v = on && Gl.day(on), rv = R.days && R.days[t], o = { did: !!on && !was, was: was, y: v ? v.y : on ? false : null, go: T.length ? 'paper/#grown' : 'paper/', weak: '', ms: 0 }, l = x ? (x.no || []).filter(function (n) { return !n.sc; }) : [], w, l0;
    if (on) { o.q = sum(on.p, function (p) { return p.q; }); o.ok = sum(on.p, function (p) { return p.ok; }); o.ms = sum(on.p, function (p) { return p.hn && p.hn.ms; }); o.t = many(on.p) + on.p.slice(-3).map(function (p) { return '<span>' + esc(Gl.line(p)) + '</span>'; }).join(''); }
    if (was || !on) { l0 = P.draft && P.draft.x && P.draft.x.hd && t - P.draft.d < 8 ? '考卷交了，還沒看完分數' : P.draft && P.draft.d === t ? '考卷寫到一半，還沒交' : ''; if (!l0 && rv && rv.n) o.did = true; if (was) o.now = '今天：' + (l0 || '考卷還沒寫'); else o.t = l0 || '考卷：今天還沒寫'; }
    var pn = P.rvp && P.rvp.d === t ? P.rvp.n : on && !was ? sum(on.p, function (p) { return p.q; }) : 0, rn = Math.max(0, (rv && rv.n || 0) - pn); o.rv = '每日複習：' + (rv && rv.fin ? '做完了' : rn ? '做了 ' + rn + ' 張' : '還沒'); /* 只讀。考卷寫的也記在同一個地方，要扣掉 */
    w = l.sort(function (a, b) { return (b.n || 1) - (a.n || 1); })[0]; if (w) o.weak = w.c && (w.k === 'han' || w.k === 'zy') ? '「' + w.c + '」' + (w.w ? '（' + w.w + '）' : '') : w.lb || String(w.t || '').slice(0, 16); return o;
  };
  /* 一年級那一天寫了哪幾張：先看小紙條（tell.days，交卷就記，最多三張），沒訂正完的也在；以前的只有 hist */
  function papers(H, X, d) { H = H.filter(function (h) { return h.d === d; }); X = X.filter(function (x) { return x.d === d && x.qs; }); return X.length < H.length ? H : X.map(function (x, i) { var h = H[i], n = function (f) { return x.qs.filter(f).length; }; return { n: x.qs.length, ok: n(function (q) { return q.v === 'ok'; }), sc: n(function (q) { return q.mz; }), bc: n(function (q) { return q.v === 'blank'; }), ms: h ? h.ms : x.ms, half: !h }; }); }
  Gl.low1 = function (n, ok, sc, bc, ms) { return (sc + bc) * 3 > n || ms > 0 && ms < 6e4 && !ok || n > 3 && ok * 3 < n; }; // 一年級的黃燈（小紙條 tell.js 也用這一條）
  Gl.one = function () {
    var P = read('g1:paper'), D = read('g1:days'), t = today(), d = new Date(), iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), H = P.hist || [], X = P.tell && P.tell.days || [], hl = Math.max((H[H.length - 1] || {}).d || 0, (X[X.length - 1] || {}).d || 0), was = hl < t ? ago(hl, t) : '', l = hl === t || was ? papers(H, X, hl) : [], o = { did: !!l.length && !was, was: was, y: null, go: P.v ? 'g1/paper/#grown' : 'g1/', weak: '', ms: 0 }, w, l0;
    if (l.length) { o.q = sum(l, function (h) { return h.n; }); o.ok = sum(l, function (h) { return h.ok; }); o.ms = sum(l, function (h) { return h.ms; }); o.y = l.some(function (h) { return Gl.low1(h.n, h.ok, h.sc, h.bc || 0, h.ms); }); o.t = many(l) + l.slice(-3).map(function (h) { var m = [h.sc ? '亂塗 ' + h.sc + ' 格' : '', h.half && h.ok < h.n ? '還沒訂正完' : ''].filter(Boolean).join('、'); return '<span>考卷 ' + h.n + ' 題，寫對 ' + h.ok + ' 題' + (m ? '（' + m + '）' : '') + '</span>'; }).join(''); }
    if (was || !l.length) { l0 = P.draft && P.draft.d === t && P.draft.i ? '考卷寫到一半' : ''; if (!l0 && D[iso]) o.did = true; if (was) o.now = '今天：' + (l0 || '考卷還沒寫'); else o.t = l0 || '考卷：今天還沒寫'; }
    o.rv = '小活動：' + (D[iso] ? '做了 ' + D[iso] + ' 個' : '還沒');
    var mz = {}; X.forEach(function (x) { if (x.d === hl) (x.qs || []).forEach(function (q) { if (q.mz) mz[q.c || q.w] = 1; }); }); /* 隨便畫的不算不熟 */
    w = Object.keys(P.team || {}).map(function (k) { return P.team[k]; }).filter(function (f) { return f && !mz[f.k] && !f.num && f.zy && f.k !== '人' && f.last && (f.hurt || f.b <= 1); }).sort(function (a, b) { return (b.hurt || 0) - (a.hurt || 0) || a.b - b.b || b.last - a.last; })[0]; if (w) o.weak = '「' + w.k + '」（' + w.zy + '）'; return o;
  };

  /* ---------- 那一條、那兩格 ---------- */
  function cell(cls, name, o) {
    var f = []; if (o.q) { if (mins(o.ms)) f.push('<b>' + mins(o.ms) + '</b>'); if (cls === 'glA') f.push('<b>' + o.ok + '</b> 題第一次就對<small>（共 ' + o.q + ' 題）</small>'); }
    var st = (f.length ? '<p>' + f.join('　') + '</p>' : '') + (o.weak ? '<p><small>最不熟</small> <b>' + esc(o.weak) + '</b></p>' : ''); // 昨天的事放一起，今天的放下面
    return '<a class="glC ' + cls + '" href="' + o.go + '"><h3>' + name + '</h3><div class="glT"><i>' + (o.y === null ? '<svg viewBox="0 0 80 92" aria-hidden="true"><path d="M20 20H60V76H20Z" fill="#fff" stroke="#8b84a0" stroke-width="4.5" stroke-linejoin="round"/><path d="M29 36H51M29 48H51M29 60H42" stroke="#c3bdd0" stroke-width="4" stroke-linecap="round"/></svg>' : Gl.lamp(o.y)) + '</i><strong>' + (o.was ? '<em>' + o.was + '</em>' : '') + o.t + '</strong></div>' + (o.now ? st + '<p class="glN">' + o.now + '，' + o.rv + '</p>' : '<p class="glR">' + o.rv + '</p>' + st) + '<span class="glGo">' + (/^paper.*#grown/.test(o.go) ? '看他的小卡 ›' : '去看他寫的 ›') + '</span></a>';
  }
  Gl.html = function () { return cell('glA', '四年級', Gl.four()) + cell('glB', '一年級', Gl.one()); };
  Gl.mount = function (el) {
    if (!el) return; var d = root.document, s; if (!d.getElementById('glCss')) { s = d.createElement('style'); s.id = 'glCss'; s.textContent = CSS; d.head.appendChild(s); }
    el.innerHTML = '<button type="button" class="glBtn" aria-expanded="false"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M7 8L23 5L38 9V37L22 40L6 36Z" fill="#fffdf4" stroke="#2a1b3d" stroke-width="2.6" stroke-linejoin="round"/><path d="M23 5L38 9V37L22 40Z" fill="#efe4c6" stroke="#2a1b3d" stroke-width="2.6" stroke-linejoin="round"/><circle cx="22.500" cy="23" r="6.500" fill="#e8372c" stroke="#2a1b3d" stroke-width="2.200"/></svg><span>給爸媽</span><small>今天寫了什麼，十秒看完</small><u></u></button><div class="glW" hidden></div>';
    var b = el.querySelector('.glBtn'), w = el.querySelector('.glW'); function show(on) { w.hidden = !on; b.setAttribute('aria-expanded', on); if (on) w.innerHTML = Gl.html(); }
    b.onclick = function () { show(w.hidden); if (!w.hidden) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; if (root.location.hash === '#grown') { show(true); setTimeout(function () { w.scrollIntoView({ block: 'nearest' }); }, 60); }
    root.addEventListener('pageshow', function () { if (!w.hidden) show(true); }); // 從小卡按上一頁回來：重新算一次
  };
  var CSS = '.gl{margin-top:22px}.glBtn{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 16px;border:3px solid #2a1b3d;border-radius:18px;background:#fff8e2;color:#2b2d42;font-family:inherit;font-weight:800;font-size:21px;line-height:1.3;text-align:left;cursor:pointer}.glBtn svg{width:34px;flex:none}.glBtn small{font-size:15px;font-weight:600;color:#5d5a6b;flex:1}.glBtn u{width:12px;height:12px;border:solid #2a1b3d;border-width:0 3.5px 3.5px 0;transform:rotate(45deg);margin:-6px 4px 0 0;flex:none}.glBtn[aria-expanded=true] u{transform:rotate(225deg);margin-top:6px}'
    + '.glW{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px}.glW[hidden]{display:none}.glC{display:flex;flex-direction:column;background:#fffdf4;border:3px solid #cfc8b8;border-top:9px solid var(--g);border-radius:14px;padding:10px 14px 12px;color:#2b2d42;text-decoration:none;min-width:0}.glA{--g:#4d96ff}.glB{--g:#2a9d8f}.glC h3{margin:0 0 4px;font-size:17px;color:#5d5a6b}.glT{display:flex;align-items:center;gap:10px;min-height:66px}.glT i{width:52px;flex:none}.glT svg{display:block;width:100%}.glT strong{font-size:21px;line-height:1.35}.glT strong span{display:block}.glT strong em{display:block;font-style:normal;font-size:17px;color:#8a5a00}.glC .glN{margin-top:10px;padding-top:8px;border-top:2px dashed #ddd5c2;font-weight:700}.glC .glR{font-weight:700}.glC p{margin:6px 0 0;font-size:18px;line-height:1.45}.glC p b{font-size:20px}.glC small{font-size:15px;color:#5d5a6b}.glGo{margin-top:auto;padding-top:10px;font-weight:800;font-size:17px;color:#1f5fa8}'
    + '@media (max-width:599px){.glW{grid-template-columns:1fr}.glBtn{flex-wrap:nowrap;padding:8px 12px;gap:9px}.glBtn small{font-size:14px}}';
})(typeof window !== 'undefined' ? window : this);
