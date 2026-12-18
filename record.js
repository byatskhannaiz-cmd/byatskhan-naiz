/* Kid-friendly record and play back for reading exercises.
   Picks a MediaRecorder type that both iPhone Safari and Chrome can use. */
(function(root){
"use strict";
var MIME_TYPES=["audio/mp4","audio/webm;codecs=opus","audio/webm"];

function recPickMime(hasRecorder,isTypeSupported){
 if(!hasRecorder) return null;
 if(typeof isTypeSupported!=="function") return "";
 for(var i=0;i<MIME_TYPES.length;i++){
  try{ if(isTypeSupported(MIME_TYPES[i])) return MIME_TYPES[i]; }catch(e){}
 }
 return "";
}
function recClock(ms){
 var s=Math.max(0,Math.floor((ms||0)/1000));
 var m=Math.floor(s/60),r=s%60;
 return m+":"+(r<10?"0":"")+r;
}
function stopTracks(stream){
 if(!stream||typeof stream.getTracks!=="function") return;
 try{ stream.getTracks().forEach(function(t){ try{t.stop();}catch(e){} }); }catch(e){}
}
function el(tag,cls){
 var node=document.createElement(tag);
 if(cls) node.className=cls;
 return node;
}

var recCurrent=null;
var visReady=false;
function recStopAll(){
 var cur=recCurrent;
 recCurrent=null;
 if(!cur) return;
 cur.dead=true;
 cur.recording=false;
 if(cur.timer){ clearInterval(cur.timer); cur.timer=0; }
 if(cur.audio){
  try{ cur.audio.pause(); }catch(e){}
  try{ cur.audio.removeAttribute("src"); cur.audio.load(); }catch(e2){}
 }
 if(cur.url){ try{ URL.revokeObjectURL(cur.url); }catch(e3){} cur.url=""; }
 var rec=cur.rec, stream=cur.stream;
 cur.rec=null; cur.stream=null;
 if(rec&&rec.state&&rec.state!=="inactive"){
  try{ rec.onstop=function(){ stopTracks(stream); }; rec.stop(); }
  catch(e4){ stopTracks(stream); }
 } else stopTracks(stream);
}
function ensureVis(){
 if(visReady||typeof document==="undefined") return;
 visReady=true;
 document.addEventListener("visibilitychange",function(){
  if(document.hidden&&recCurrent&&recCurrent.requestStop) recCurrent.requestStop();
 });
}
function recBox(){
 try{ return buildRec(); }catch(e){ return null; }
}
function buildRec(){
 if(typeof document==="undefined") return null;
 ensureVis();
 var hasRec=typeof MediaRecorder!=="undefined";
 var canMic=typeof navigator!=="undefined"&&navigator.mediaDevices&&typeof navigator.mediaDevices.getUserMedia==="function";
 var mime=recPickMime(hasRec,hasRec&&MediaRecorder.isTypeSupported);
 var box=el("div","rec-box");
 box.setAttribute("data-rec","1");
 var head=el("div","rec-head");
 head.setAttribute("data-rec-head","1");
 var slot=el("div","rec-slot");
 slot.setAttribute("data-rec-slot","1");
 if(!hasRec||!canMic||mime===null){
  var unsupported=el("p","rec-note");
  unsupported.setAttribute("role","status");
  unsupported.textContent="Энэ төхөөрөмж дээр дуу бичих боломжгүй байна. Унших дасгал чинь хэвээрээ шүү.";
  box.appendChild(head);
  box.appendChild(unsupported);
  box.appendChild(slot);
  return box;
 }
 var me={rec:null,stream:null,audio:null,url:"",timer:0,started:0,recording:false,dead:false,chunks:[]};
 me.requestStop=function(){ if(me.recording) userStop(); };
 var ctrls=el("div","ctrls rec-ctrls");
 var btn=el("button","ctrl primary rec-start");
 btn.type="button";
 btn.textContent="🎙 Бичиж эхлэх";
 btn.setAttribute("aria-pressed","false");
 var play=el("button","ctrl rec-play");
 play.type="button";
 play.hidden=true;
 play.textContent="▶ Өөрийгөө сонсох";
 var again=el("button","ctrl rec-again");
 again.type="button";
 again.hidden=true;
 again.textContent="🔄 Дахин бичих";
 ctrls.appendChild(btn);
 ctrls.appendChild(play);
 ctrls.appendChild(again);
 var live=el("div","rec-live");
 live.hidden=true;
 live.setAttribute("role","status");
 live.setAttribute("aria-live","polite");
 var dot=el("span","rec-dot");
 dot.setAttribute("aria-hidden","true");
 var liveText=el("span","rec-live-text");
 liveText.textContent="Бичиж байна... 0:00";
 live.appendChild(dot);
 live.appendChild(liveText);
 var praise=el("p","rec-praise");
 praise.hidden=true;
 praise.setAttribute("role","status");
 var note=el("p","rec-note");
 note.hidden=true;
 note.setAttribute("role","status");
 var audio=document.createElement("audio");
 audio.setAttribute("playsinline","");
 audio.preload="auto";
 me.audio=audio;
 audio.addEventListener("ended",function(){ play.textContent="▶ Өөрийгөө сонсох"; });
 audio.addEventListener("pause",function(){ if(audio.ended||audio.paused) play.textContent="▶ Өөрийгөө сонсох"; });
 box.appendChild(head);
 box.appendChild(ctrls);
 box.appendChild(live);
 box.appendChild(praise);
 box.appendChild(note);
 box.appendChild(slot);

 function showNote(msg){
  note.hidden=false;
  note.textContent=msg;
 }
 function tick(){
  liveText.textContent="Бичиж байна... "+recClock(Date.now()-me.started);
 }
 function clearTake(){
  if(me.audio){
   try{ me.audio.pause(); }catch(e){}
   try{ me.audio.removeAttribute("src"); me.audio.load(); }catch(e2){}
  }
  if(me.url){ try{ URL.revokeObjectURL(me.url); }catch(e3){} me.url=""; }
  play.textContent="▶ Өөрийгөө сонсох";
 }
 function showIdle(){
  me.recording=false;
  btn.hidden=false;
  btn.textContent="🎙 Бичиж эхлэх";
  btn.classList.remove("rec-on");
  btn.setAttribute("aria-pressed","false");
  live.hidden=true;
  if(me.timer){ clearInterval(me.timer); me.timer=0; }
 }
 function showPlayback(blob){
  showIdle();
  clearTake();
  if(!blob||!blob.size){
   showNote("Дуу сонсогдсонгүй. Чанга уншаад дахин бичээрэй.");
   return;
  }
  me.url=URL.createObjectURL(blob);
  me.audio.src=me.url;
  note.hidden=true;
  praise.hidden=false;
  praise.textContent="Сайн уншлаа! Өөрийгөө сонсоод үзээрэй.";
  btn.hidden=true;
  play.hidden=false;
  again.hidden=false;
 }
 function finishRecorder(){
  var rec=me.rec;
  var chunks=me.chunks;
  var type=(rec&&rec.mimeType)||mime||"audio/mp4";
  me.rec=null;
  stopTracks(me.stream);
  me.stream=null;
  if(me.timer){ clearInterval(me.timer); me.timer=0; }
  if(recCurrent===me) recCurrent=null;
  if(me.dead||!box.isConnected) return;
  var blob;
  try{ blob=new Blob(chunks,{type:type}); }catch(e){ blob=null; }
  showPlayback(blob);
 }
 function begin(){
  if(me.recording) return;
  if(recCurrent&&recCurrent!==me) recStopAll();
  clearTake();
  note.hidden=true;
  praise.hidden=true;
  play.hidden=true;
  again.hidden=true;
  btn.hidden=false;
  me.chunks=[];
  me.dead=false;
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
   if(me.dead){ stopTracks(stream); return; }
   me.stream=stream;
   var rec;
   try{ rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream); }
   catch(e){ try{ rec=new MediaRecorder(stream); }catch(e2){ stopTracks(stream); me.stream=null; showIdle(); showNote("Одоо бичиж чадсангүй. Дахин оролдоорой."); return; } }
   me.rec=rec;
   recCurrent=me;
   me.recording=true;
   me.started=Date.now();
   btn.textContent="⏹ Зогсоох";
   btn.classList.add("rec-on");
   btn.setAttribute("aria-pressed","true");
   live.hidden=false;
   tick();
   me.timer=setInterval(tick,250);
   rec.ondataavailable=function(ev){ if(ev&&ev.data&&ev.data.size) me.chunks.push(ev.data); };
   rec.onerror=function(){ if(me.dead) return; try{ rec.stop(); }catch(e3){ stopTracks(stream); showIdle(); showNote("Одоо бичиж чадсангүй. Дахин оролдоорой."); } };
   rec.onstop=function(){ finishRecorder(); };
   try{ rec.start(200); }
   catch(e4){
    try{ rec.start(); }
    catch(e5){ stopTracks(stream); me.stream=null; me.rec=null; if(recCurrent===me) recCurrent=null; showIdle(); showNote("Одоо бичиж чадсангүй. Дахин оролдоорой."); }
   }
  }).catch(function(err){
   var name=(err&&(err.name||""))+" "+(err&&err.message||"");
   showIdle();
   if(/NotAllowed|PermissionDenied|Security/i.test(name)) showNote("Микрофоныг зөвшөөрөөгүй байна. Том хүнээсээ тусламж аваад, дахин оролдоорой.");
   else showNote("Одоо бичиж чадсангүй. Дахин оролдоорой.");
  });
 }
 function userStop(){
  if(!me.recording) return;
  me.recording=false;
  var rec=me.rec;
  if(rec&&rec.state&&rec.state!=="inactive"){
   try{ rec.stop(); return; }catch(e){}
  }
  finishRecorder();
 }
 btn.addEventListener("click",function(){ if(me.recording) userStop(); else begin(); });
 play.addEventListener("click",function(){
  if(!me.url||!me.audio) return;
  if(!me.audio.paused&&!me.audio.ended){ me.audio.pause(); play.textContent="▶ Өөрийгөө сонсох"; return; }
  var pending=me.audio.play();
  if(pending&&typeof pending.then==="function") pending.then(function(){ play.textContent="⏸ Түр зогсоох"; },function(){ showNote("Одоо сонсож чадсангүй. Дахин оролдоорой."); });
  else play.textContent="⏸ Түр зогсоох";
 });
 again.addEventListener("click",function(){ begin(); });
 return box;
}

var api={recPickMime:recPickMime,recClock:recClock,recBox:recBox,recStopAll:recStopAll};
if(typeof module!=="undefined"&&module.exports) module.exports=api;
if(root){ root.recBox=recBox; root.recStopAll=recStopAll; }
})(typeof window!=="undefined"?window:null);
