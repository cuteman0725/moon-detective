/* 國語 語文天地三・四：互動程式
   題目資料在 index.html 的 Core（重點出自評量的重點整理，短文和題目都是自編的）。 */
(function(){
"use strict";
if(typeof document==="undefined")return;
var $=function(id){return document.getElementById(id);};
var C=Core,KEY="zhYuwen34V1";
function each(list,fn){Array.prototype.forEach.call(list,fn);}
function fresh(){return {stars:0,done:{},best:{},total:{},perfect:{},openSeen:{},quizBest:0,quizTimes:0,quizLast:null,bad:{}};}
var store=fresh();
try{var raw=localStorage.getItem(KEY),o,k;if(raw){o=JSON.parse(raw);if(o&&typeof o==="object")for(k in o)store[k]=o[k];}}catch(e){}
if(typeof store.stars!=="number"||!isFinite(store.stars)||store.stars<0)store.stars=0;
["done","best","total","perfect","openSeen","bad"].forEach(function(f){if(!store[f]||typeof store[f]!=="object")store[f]={};});
if(typeof store.quizBest!=="number")store.quizBest=0;
if(typeof store.quizTimes!=="number")store.quizTimes=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}}
var TN={order:"🧩 遊記的順序",part:"🧱 遊記的三個部分",sense:"🕵️ 感官",arr:"🧭 安排段落的方式",para:"🚂 段落的順序",story:"📚 故事的順序",turn:"🔀 故事的轉折",lesson:"💡 故事的啟發",tell:"🗣️ 說故事的方式",quiz:"📝 小測驗",quizNeg:"📝 小測驗：問「不是、不正確」的題目"};
function miss(t){store.bad[t]=(store.bad[t]||0)+1;save();}
/* 記下做過的活動：right/total 是答對題數（沒有就不記），perfect 是這一輪完全沒有錯 */
function record(id,right,total,perfect){
  store.done[id]=(store.done[id]||0)+1;
  if(typeof right==="number"){if(!(store.best[id]>=right))store.best[id]=right;store.total[id]=total;}
  if(perfect)store.perfect[id]=1;
  save();
}
function renderScore(){$("score").textContent="⭐ "+store.stars;}
function addStars(n,el){if(n<=0)return;store.stars+=n;save();renderScore();var sc=$("score");sc.classList.remove("pop");void sc.offsetWidth;sc.classList.add("pop");
  if(el&&el.getBoundingClientRect){var r=el.getBoundingClientRect();for(var i=0;i<6;i++){var s=document.createElement("div");s.className="burst";s.textContent=["⭐","✨","🌟"][i%3];
    s.style.left=Math.max(10,Math.min(window.innerWidth-50,r.left+r.width/2))+"px";s.style.top=Math.max(60,Math.min(window.innerHeight-120,r.top+20))+"px";s.style.setProperty("--dx",(Math.random()*120-60)+"px");s.style.setProperty("--dy",(-60-Math.random()*120)+"px");
    document.body.appendChild(s);setTimeout(function(x){return function(){if(x.parentNode)x.parentNode.removeChild(x);};}(s),1200);}}}
var actx=null;function beep(good){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();(good?[660,880]:[260]).forEach(function(f,i){var o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.type="triangle";g.gain.setValueAtTime(.08,actx.currentTime+i*.08);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+i*.08+.2);o.connect(g);g.connect(actx.destination);o.start(actx.currentTime+i*.08);o.stop(actx.currentTime+i*.08+.22);});}catch(e){}}
/* 念出來以前，先把表情符號和箭頭拿掉 */
function say(t){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();
  var txt=String(t).replace(/<[^>]+>/g,"").replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[☀-➿]|️/g,"，").replace(/\s+/g," ");
  var u=new SpeechSynthesisUtterance(txt);u.lang="zh-TW";u.rate=.85;speechSynthesis.speak(u);}catch(e){}}
function goTab(p){each(document.querySelectorAll("#tabs button"),function(x){x.classList.toggle("on",x.getAttribute("data-p")===p);});
  each(document.querySelectorAll("section.page"),function(s){s.classList.toggle("active",s.id===p);});
  try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
  if(p==="p-rec")renderRec();window.scrollTo(0,0);}
each(document.querySelectorAll("#tabs button"),function(b){b.addEventListener("click",function(){goTab(b.getAttribute("data-p"));});});
each(document.querySelectorAll("[data-say]"),function(b){b.addEventListener("click",function(){var el=$(b.getAttribute("data-say"));if(el)say(el.textContent);});});
function progHTML(items,i){var h='<div class="prog">';for(var k=0;k<items.length;k++)h+='<i class="'+(k<i?(items[k].ok===false?"no":"ok"):k===i?"cur":"")+'"></i>';return h+'</div>';}

/* ---------- 通用選擇題：每一題是 {q, a, o:[選項], tip, type} ---------- */
function runQuiz(boxId,make,opt){
  var box=$(boxId),items=[],i=0,right=0,answered=false;
  function start(){items=make();i=0;right=0;draw();}
  function draw(){
    var it=items[i],h=progHTML(items,i);
    h+='<div class="q">'+it.q+'</div><div class="choices"></div><div class="fb"></div><div class="btns cen"><button class="btn org hidden nx">下一題 ➜</button></div>';
    box.innerHTML=h;answered=false;
    var ch=box.querySelector(".choices");
    it.o.forEach(function(op){var b=document.createElement("button");b.className="btn";b.textContent=op;b.addEventListener("click",function(){pickAns(b,op);});ch.appendChild(b);});
    box.querySelector(".nx").addEventListener("click",function(){i++;if(i<items.length)draw();else finish();});
  }
  function pickAns(b,op){
    if(answered)return;answered=true;var it=items[i],ok=op===it.a,f=box.querySelector(".fb");it.ok=ok;it.picked=op;
    each(box.querySelectorAll(".choices .btn"),function(x){if(x.textContent===it.a)x.classList.add("ok");x.disabled=x!==b&&x.textContent!==it.a;});
    if(ok){right++;b.classList.add("ok");beep(true);addStars(1,b);f.className="fb show good";f.innerHTML="✅ 答對了！"+(it.tip?" "+it.tip:"");}
    else{b.classList.add("no");beep(false);miss(it.neg?"quizNeg":(it.type||opt.type));f.className="fb show bad";f.innerHTML="再想想：正確答案是「<b>"+it.a+"</b>」。"+(it.tip?"<br>"+it.tip:"");}
    var nx=box.querySelector(".nx");nx.textContent=i<items.length-1?"下一題 ➜":"看成績 🎉";nx.classList.remove("hidden");
  }
  function finish(){
    var st=C.stars(right,items.length);addStars(st,box);
    record(opt.id,right,items.length,right===items.length);
    if(opt.onDone)opt.onDone(right,items.length);
    var h='<div class="done">🎉 答對 <b>'+right+'</b> / '+items.length+' 題　'+(st?"再加 "+st+" 顆星！":"")+'<br>'+(right===items.length?"全對！太厲害了！":"錯的地方看一下說明，再挑戰一次吧！")+'</div>';
    if(opt.review){var wrong=items.filter(function(x){return !x.ok;});
      if(wrong.length){h+='<h3 style="margin-top:12px">🔎 錯的題目再看一次</h3>';wrong.forEach(function(x){h+='<div class="tip">'+x.q+'<br>✅ 正確答案：<b>'+x.a+'</b><br><span class="small">'+(x.tip||"")+'</span></div>';});}}
    h+='<div class="btns cen"><button class="btn pink again">🔄 再玩一次</button></div>';
    box.innerHTML=h;
    box.querySelector(".again").addEventListener("click",start);
  }
  start();
  return {restart:start};
}

/* ---------- 通用排順序：一組一組排，照 n 的順序點 ---------- */
function runOrder(boxId,sets,opt){
  var box=$(boxId),si=0,done=0,errs=0,setErrs=0,items=[];
  function start(){si=0;errs=0;startSet();}
  function startSet(){done=0;setErrs=0;items=C.scramble(sets[si].cards);draw();}
  function draw(){
    var set=sets[si],N=set.cards.length,k,h;
    h='<div class="ohead">第 '+(si+1)+' / '+sets.length+' '+opt.unit+'：〈'+set.title+'〉 <span class="chip">'+set.mode+'</span></div><ol class="stepdone">';
    for(k=0;k<done;k++)h+='<li><b>'+set.cards[k].lab+'</b>'+set.cards[k].t+'</li>';
    h+='</ol>';
    if(done<N){
      h+='<div class="q">'+(done===0?opt.first:opt.next)+'</div><div class="ocards">';
      items.forEach(function(s){if(s.n>done)h+='<button class="btn" data-n="'+s.n+'">'+s.t+'</button>';});
      h+='</div><div class="fb"></div>';
    }else{
      h+='<div class="done">✅ 排好了！'+(setErrs?"這一"+opt.unit+"點錯 "+setErrs+" 次。":"一次就排對！")+'<br>'+set.note+'</div><div class="btns cen"><button class="btn org nx">'+(si<sets.length-1?"下一"+opt.unit+" ➜":"看成績 🎉")+'</button></div>';
    }
    box.innerHTML=h;
    if(done>=N){box.querySelector(".nx").addEventListener("click",function(){si++;if(si<sets.length)startSet();else finish();});return;}
    each(box.querySelectorAll(".ocards .btn"),function(b){b.addEventListener("click",function(){var n=+b.getAttribute("data-n");
      if(C.orderCheck(done,n)){beep(true);done++;draw();}
      else{beep(false);errs++;setErrs++;miss(opt.type);b.classList.remove("no");void b.offsetWidth;b.classList.add("no");
        var f=box.querySelector(".fb");f.className="fb show bad";f.innerHTML=opt.wrong+"<br>💡 "+set.cards[done].hint;}});});
  }
  function finish(){
    var st=errs===0?3:errs<=3?2:1;addStars(st,box);record(opt.id,null,null,errs===0);
    box.innerHTML='<div class="done">🎉 '+sets.length+' '+opt.unit+'都排好了！一共點錯 '+errs+' 次，得到 '+st+' 顆星。'+(errs===0?"<br>全部一次排對，太厲害了！":"")+'</div><div class="btns cen"><button class="btn pink again">🔄 再排一次</button></div>';
    box.querySelector(".again").addEventListener("click",start);
  }
  start();
}

/* ---------- 通用分類：一句一句放進正確的格子。第一次點錯給方向，第二次點錯給說明 ---------- */
function runBins(boxId,cfg){
  var box=$(boxId),items=[],i=0,errs=0,placed={},last="",tries=0;
  function start(){items=cfg.make().map(function(x){return {t:x.t,k:x.k,why:x.why};});i=0;errs=0;last="";tries=0;placed={};cfg.bins.forEach(function(b){placed[b.k]=[];});draw();}
  function draw(){
    var h=progHTML(items,i);
    if(i<items.length){
      h+='<div class="q">'+items[i].t+'</div><p class="small" style="text-align:center;margin:2px 0">'+cfg.ask+'</p><div class="locbtns">';
      cfg.bins.forEach(function(b){h+='<button class="btn white" data-k="'+b.k+'">'+b.e+'<br>'+b.w+'</button>';});
      h+='</div><div class="fb'+(last?" show good":"")+'">'+(last?"✅ 上一題："+last:"")+'</div>';
    }
    h+='<div class="bins">';cfg.bins.forEach(function(b){h+='<div class="bin"><b>'+b.e+" "+(b.p||b.w)+'（'+placed[b.k].length+'）</b>'+placed[b.k].join("<br>")+'</div>';});h+='</div>';
    if(i>=items.length){
      var right=items.filter(function(x){return x.ok!==false;}).length,st=errs===0?3:errs<=3?2:1;addStars(st,box);record(cfg.id,right,items.length,errs===0);
      h+='<div class="done">🎉 分好了！一次就答對 <b>'+right+'</b> / '+items.length+' 題，得到 '+st+' 顆星。'+(errs===0?"全對，太厲害了！":"")+'</div><div class="btns cen"><button class="btn pink again">🔄 再玩一次</button></div>';
    }
    box.innerHTML=h;
    if(i>=items.length){box.querySelector(".again").addEventListener("click",start);return;}
    each(box.querySelectorAll(".locbtns .btn"),function(b){b.addEventListener("click",function(){var it=items[i],f=box.querySelector(".fb");
      if(b.getAttribute("data-k")===it.k){beep(true);if(it.ok!==false){it.ok=true;addStars(1,b);}placed[it.k].push(it.t);last=it.why;tries=0;i++;draw();}
      else{beep(false);errs++;tries++;it.ok=false;miss(cfg.type);b.disabled=true;f.className="fb show bad";
        f.innerHTML=tries===1?"不是這一格喔！💡 "+cfg.hint:"再想想：<b>"+it.why+"</b>";}});});
  }
  start();
}

/* ---------- 轉折在哪裡：點出讓故事轉彎的那一句 ---------- */
function runTurn(){
  var box=$("turnBox"),list=[],i=0,errs=0;
  function start(){list=C.makeTurns().map(function(x){return {title:x.title,s:x.s,turn:x.turn,why:x.why};});i=0;errs=0;draw();}
  function draw(){
    var st=list[i],solved=false,h=progHTML(list,i);
    h+='<div class="ohead">第 '+(i+1)+' / '+list.length+' 個故事：〈'+st.title+'〉</div><div class="q">哪一句是故事的轉折？</div><div class="ocards">';
    st.s.forEach(function(x,k){h+='<button class="btn" data-k="'+k+'"><span class="num">'+(k+1)+'</span>'+x+'</button>';});
    h+='</div><div class="fb"></div><div class="btns cen"><button class="btn org hidden nx">'+(i<list.length-1?"下一個故事 ➜":"看成績 🎉")+'</button></div>';
    box.innerHTML=h;
    each(box.querySelectorAll(".ocards .btn"),function(b){b.addEventListener("click",function(){if(solved)return;var k=+b.getAttribute("data-k"),f=box.querySelector(".fb");
      if(k===st.turn){solved=true;beep(true);b.classList.add("ok");if(st.ok!==false){st.ok=true;addStars(1,b);}
        each(box.querySelectorAll(".ocards .btn"),function(x){if(x!==b)x.disabled=true;});
        f.className="fb show good";f.innerHTML="✅ 找到了！"+st.why;box.querySelector(".nx").classList.remove("hidden");}
      else{beep(false);errs++;st.ok=false;miss("turn");b.classList.add("no");b.disabled=true;f.className="fb show bad";
        f.innerHTML=k<st.turn?"這一句還在說事情原來的樣子，故事還沒有轉彎。💡 再往後找找看！":"這一句是轉彎以後的事。💡 往前找：是哪一件事，讓結果變得不一樣？";}});});
    box.querySelector(".nx").addEventListener("click",function(){i++;if(i<list.length)draw();else finish();});
  }
  function finish(){
    var right=list.filter(function(x){return x.ok!==false;}).length,st=errs===0?3:errs<=2?2:1;addStars(st,box);record("turn",right,list.length,errs===0);
    box.innerHTML='<div class="done">🎉 一次就找到 <b>'+right+'</b> / '+list.length+' 個轉折，得到 '+st+' 顆星。'+(errs===0?"你是轉折獵人！":"")+'<br>小祕訣：看到「沒想到、忽然、就在這時、竟然」，常常就是故事要轉彎了。</div><div class="btns cen"><button class="btn pink again">🔄 換幾個故事</button></div>';
    box.querySelector(".again").addEventListener("click",start);
  }
  start();
}

/* ---------- 開放題：不判對錯 ---------- */
function setupPlan(){
  var box=$("tripPlan"),lastP="";
  box.innerHTML='<div class="openq"><b>🗺️ 想一個你去過的地方：</b><span id="plPlace">自己想一個，或按下面的按鈕找靈感。</span>'+
    '<ol><li><b>背景</b>：為什麼去？出發前準備了什麼？最期待什麼？</li><li><b>過程</b>：看到什麼？聽到什麼？摸到或感覺到什麼？印象最深的是哪一件事？</li><li><b>感想</b>：這趟旅行讓你有什麼收穫？</li></ol></div>'+
    '<div class="btns cen"><button class="btn purple" id="plRoll">🎲 給我一個靈感</button><button class="btn green" id="plDone">✅ 我說給爸媽聽了</button></div><div class="fb" id="plFb"></div>';
  $("plRoll").addEventListener("click",function(){var p;do{p=C.pick(C.PLACES,1)[0];}while(p===lastP);lastP=p;$("plPlace").textContent=p;});
  $("plDone").addEventListener("click",function(){var first=!store.done.tripPlan;record("tripPlan");if(first)addStars(2,$("plDone"));beep(true);
    var f=$("plFb");f.className="fb show good";f.innerHTML="👏 說得真好！背景、過程、感想都想到，就是一篇完整的遊記了。"+(first?"送你 2 顆星！":"");});
}
function setupTellOpen(){
  var box=$("tellOpen"),j=0;
  function draw(){
    var it=C.TELL_OPEN[j];
    box.innerHTML='<div class="openq">第 '+(j+1)+' / '+C.TELL_OPEN.length+' 句<br>這一句是用 <b>'+it.from+'</b> 說的：<br><b>'+it.s+'</b><br>請你換成 <b>'+it.to+'</b>，說說看！</div>'+
      '<div class="sample hidden" id="toEg">參考例子（不是唯一的答案）：<br><b>'+it.eg+'</b></div>'+
      '<div class="btns cen"><button class="btn white" id="toShow">👀 看一個例子</button><button class="btn green" id="toDone">🎤 我說完了</button><button class="btn org" id="toNext">換一句 ➜</button></div><div class="fb" id="toFb"></div>';
    $("toShow").addEventListener("click",function(){$("toEg").classList.toggle("hidden");});
    $("toDone").addEventListener("click",function(){var key="t"+j,first=!store.openSeen[key];store.openSeen[key]=1;record("tellOpen");if(first)addStars(1,$("toDone"));beep(true);
      var f=$("toFb");f.className="fb show good";f.innerHTML="👏 你也是說書人了！"+(first?"送你 1 顆星。":"")+" 可以按「看一個例子」比比看，再換下一句。";});
    $("toNext").addEventListener("click",function(){j=(j+1)%C.TELL_OPEN.length;draw();});
  }
  draw();
}

/* ---------- 開始各個活動 ---------- */
runOrder("tripOrder",C.TRIP_SETS,{id:"tripOrder",type:"order",unit:"篇",first:"遊記的開頭是哪一段？",next:"接下來是哪一段？",wrong:"還不是這一段喔！"});
runBins("tripPart",{id:"tripPart",type:"part",bins:C.PART_BINS,make:function(){return C.makeParts();},ask:"這句話該放在遊記的哪個部分？",hint:"背景是「出發前」的事，過程是「旅途中」的事，感想是「收穫和心得」。再選一次！"});
runQuiz("senseQ",function(){return C.makeSense();},{id:"sense",type:"sense"});
setupPlan();
runQuiz("arrQ",function(){return C.makeArr();},{id:"arr",type:"arr"});
runOrder("paraOrder",C.PARA_SETS,{id:"paraOrder",type:"para",unit:"篇",first:"最前面是哪一段？",next:"接下來是哪一段？",wrong:"還不是這一段喔！"});
runOrder("storyOrder",C.STORY_SETS,{id:"storyOrder",type:"story",unit:"個故事",first:"最前面是哪一件事？",next:"接下來是哪一件事？",wrong:"還不是這一件喔！"});
runTurn();
runBins("lessonBox",{id:"lesson",type:"lesson",bins:C.LESSON_BINS,make:function(){return C.makeLessons();},ask:"最接近哪一句話？",hint:"想一想：這件事是在說「每個人都有長處」、「大家合作」，還是「好心有好報」？再選一次！"});
runQuiz("tellQ",function(){return C.makeTell();},{id:"tell",type:"tell"});
setupTellOpen();
runQuiz("quizBox",function(){return C.makeQuiz();},{id:"quiz",type:"quiz",review:true,onDone:function(r,n){store.quizBest=Math.max(store.quizBest||0,r);store.quizTimes=(store.quizTimes||0)+1;store.quizLast=r+"/"+n;save();}});

/* ---------- 紀錄 ---------- */
function renderRec(){
  var s=store,g=C.badges(s),nd=C.ACTS.filter(function(a){return s.done[a.id]>=1;}).length;
  $("stats").innerHTML='<div class="stat"><b>'+s.stars+'</b>⭐ 星星</div><div class="stat"><b>'+(s.quizBest||0)+'/10</b>小測驗最佳</div><div class="stat"><b>'+(s.quizTimes||0)+'</b>小測驗次數'+(s.quizLast?"<br><span class=\"small\">上一次 "+s.quizLast+"</span>":"")+'</div><div class="stat"><b>'+nd+'/'+C.ACTS.length+'</b>做過的活動</div>';
  $("badges").innerHTML=C.BADGES.map(function(b){return '<div class="bdg'+(g[b.id]?" got":"")+'">'+b.n+'<small>'+b.d+'</small></div>';}).join("");
  $("acts").innerHTML='<table class="rec">'+C.ACTS.map(function(a){var n=s.done[a.id]||0,t="還沒做";
    if(n){t="✅ "+n+" 次";if(typeof s.best[a.id]==="number")t+="・最佳 "+s.best[a.id]+"/"+s.total[a.id];if(s.perfect[a.id])t+="・全對過 🌟";}
    return "<tr><td>"+a.n+(a.open?' <span class="small">（不判對錯）</span>':"")+"</td><td>"+t+"</td></tr>";}).join("")+"</table>";
  var ks=Object.keys(s.bad).sort(function(a,b){return s.bad[b]-s.bad[a];});
  $("mist").innerHTML=ks.length?'<table class="rec">'+ks.map(function(k){return "<tr><td>"+(TN[k]||k)+"</td><td class=\"nb\">錯 "+s.bad[k]+" 次</td></tr>";}).join("")+"</table>":'<p class="small">還沒有錯題，繼續加油！</p>';
}
$("resetBtn").addEventListener("click",function(){if(!confirm("確定要清除這一頁的所有紀錄嗎？"))return;store=fresh();save();renderScore();renderRec();});
renderScore();
})();
