/* =====================================================================
   最後再寫一次：今天訂正過的國字和注音，隔了一陣子以後，不看答案自己再寫一次。
   剛訂正完馬上寫對，不代表記住了；隔幾分鐘、中間做過別的事再想一次，才記得牢。
   所以排在全部訂正完以後、收尾的大場面以前，而且寫對才有大場面的力量（由版本自己接）。

     Recall.list(sh, 5)            → 這張考卷要再寫的題目（訂正過的國字／注音，先訂正的先考；只圈錯地方的不用）
     Recall.run(list, 選項)         → Promise([{ q, ok 一次就寫對, tries, ink }])
       選項：{ title(q, i, n) 上面那一行字, stage(板子, q, i, n) 演出放這裡, onStroke(q), onOk(q, 格子元素, 板子, ink) 可回傳 Promise, onMiss(q, res, 板子) }
   停筆的時候寫對了就直接過，不用按「寫好了」（數字要按，因為還沒寫完的數字可能剛好是對的）。寫錯：看一次筆順，蓋起來再寫；第二次還是錯就收下，明天的考卷會再考。
   這裡不再記一次成績（每日複習一天只記一次），只在 q.again 記 'ok' 或 'miss'。
   ===================================================================== */
(function (root) {
  'use strict';
  var R = {}, S = root.Sheet, P = root.Paper, F = root.FX;
  R.list = function (sh, n) {
    return sh.q.filter(function (q) { var k = q.it.boxes[0].k; return q.fixed && q.it.boxes.every(function (b) { return b.want === q.it.boxes[0].want; }) && (k === 'han' || k === 'zy') && !(q.res && q.res.ring && q.res.boxes[0].v === 'ok'); }).slice(0, n || 5);
  };
  R.run = async function (list, o) {
    o = o || {}; var out = [], i; for (i = 0; i < list.length; i++) { var r = await one(list[i], i, list.length, o); if (!r) break; out.push(r); } return out;
  };
  function one(q, i, n, o) {
    return new Promise(function (done) {
      var it = q.it, b = it.boxes[0], tries = 0, first = true, pn = S.panel({ cls: 'recall' }), pad, over = false; function hook(k) { return o[k] ? o[k].apply(null, [].slice.call(arguments, 1)) : null; }
      var gone = root.MutationObserver ? new MutationObserver(function () { if (!pn.el.isConnected && !over) { over = true; gone.disconnect(); done(null); } }) : null; if (gone) gone.observe(document.body, { childList: true }); // 按「首頁」離開
      hook('stage', pn, q, i, n); ask();
      function ask() {
        pn.body.innerHTML = '<h3>' + (o.title ? o.title(q, i, n) : (n > 1 ? i + 1 + '／' + n + '　' : '') + '不看答案，再寫一次') + '</h3><div class="zTop">' + S.prompt(it, 0) + (b.k === 'num' ? '<div class="work"><em>計算區</em></div>' : '') + '<div class="box big ' + b.k + '"></div></div><p class="msg" aria-live="polite"></p><div class="btns"><button type="button" class="clr">擦掉</button><button type="button" class="yes">寫好了</button></div>';
        var m = pn.body.querySelector('.msg'), box = pn.body.querySelector('.box.big');
        if (b.k === 'num') root.Pad.make(pn.body.querySelector('.work'), { work: true, lw: 3, label: '計算區' });
        pad = root.Pad.make(box, { want: b.want, k: b.k, also: b.also, big: true, idle: 420, label: '再寫一次的格子', onStroke: function () { F.snd('write'); m.textContent = ''; hook('onStroke', q); }, onIdle: function () { if (b.k !== 'num' && !over && !pad.locked && !pad.empty() && pad.check(b.want, { also: b.also }).v === 'ok') good(); } });
        pn.body.querySelector('.clr').onclick = function () { if (!pad.locked) pad.clear(); };
        pn.body.querySelector('.yes').onclick = function () {
          if (over || pad.locked) return; if (pad.empty()) { m.textContent = '想一想，寫在格子裡。'; return; } var r = pad.check(b.want, { also: b.also });
          if (r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && tries) good(); else bad(r);
        };
        function good() { pad.lock(true); pad.setInk('#2563c9'); m.textContent = first ? '記住了！' : '寫對了！'; q.again = first ? 'ok' : 'miss'; end(box); }
      }
      function bad(r) {
        tries++; first = false; F.snd('bad'); hook('onMiss', q, r, pn); if (tries > 2) { q.again = 'miss'; pad.lock(true); return end(pn.body.querySelector('.box.big')); }
        var ink = pad.save(); pn.body.innerHTML = '<h3>差一點點，再看一次</h3><p class="why">' + P.why(it, { v: 'wrong', boxes: [r] }) + '</p>' + (b.k === 'num' ? '<div class="qx">' + S.prompt(it, 0) + '</div><p class="tip big">' + it.ex + '</p>' : '') + '<div class="cmp"' + (b.k === 'num' ? ' hidden' : '') + '><figure><div class="cb">' + root.Pad.svg(root.Pad.unpack(ink), { size: 150, width: 4 }) + '</div><figcaption>你寫的</figcaption></figure><figure><button type="button" class="cb std" aria-label="再看一次筆順"></button><figcaption>' + (b.k === 'han' ? '看筆順（點一下重播）' : '正確的') + '</figcaption></figure></div><div class="btns"><button type="button" class="yes">蓋起來，再寫一次</button></div>';
        var std = pn.body.querySelector('.std'), play = function () { P.strokeOrder(std, b.want, { size: 150, hi: r && r.miss }); }; if (b.k === 'han') { play(); std.onclick = play; } else std.innerHTML = '<span class="bigKai zyBig">' + P.zyHTML(b.want) + '</span>'; pn.body.querySelector('.yes').onclick = ask;
      }
      function end(box) {
        over = true; if (gone) gone.disconnect(); var ink = pad.save(), w = hook('onOk', q, box, pn, ink); if (!w) { F.snd('up'); var c = F.at(box); F.burst(c[0], c[1], { n: 12 }); w = F.wait(420); }
        Promise.resolve(w).then(function () { pn.close(); done({ q: q, ok: q.again === 'ok', tries: tries + 1, ink: ink }); });
      }
    });
  }
  root.Recall = R;
})(window);
