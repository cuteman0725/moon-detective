/* 平板常常不關網頁，畫面會停在上次離開的樣子。有三種情況要把這一頁重新打開，畫面和紀錄才是新的：
     1. 隔天再打開，還停在昨天：今天的份不會出來
     2. 從別頁按「上一頁」回來：瀏覽器把舊畫面、舊紀錄原封不動叫回來，剛剛做完的不會打勾
     3. 開了兩個分頁：這一頁記的是舊紀錄，再存一次會蓋掉另一頁剛寫好的
   用在：總首頁、四年級首頁、一年級首頁、寶庫、今天的複習、寫考卷（paper/）、一年級寫字考卷（g1/paper/）。只看紀錄，不寫紀錄。
   頁面可以先設（要放在這個檔前面）：
     window.NEWDAY_KEYS = ['紀錄的鍵', …]          這一頁會存的紀錄；離開和回來時不一樣，就是別頁改過（第 3 種）
     window.NEWDAY_BUSY = function (newDay) { }   回傳 true＝正在做題目，先不要動；做完回到首頁那一格再換 */
(function () {
  function day() { var d = new Date(); return [d.getFullYear(), d.getMonth(), d.getDate()].join('-'); }
  function look() { try { return (window.NEWDAY_KEYS || []).map(function (k) { return localStorage.getItem(k); }).join('|'); } catch (e) { return ''; } }
  var d0 = day(), was = null;
  function leave() { was = look(); }
  function check(back) {
    var nd = day() !== d0, other = was !== null && was !== look();
    if (back ? nd || other || !window.NEWDAY_KEYS : (nd || other) && !(window.NEWDAY_BUSY && window.NEWDAY_BUSY(nd))) location.reload();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) leave(); else check(false); });
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', function (e) { if (e.persisted) check(true); });
})();
