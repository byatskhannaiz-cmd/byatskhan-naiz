/* Kid-friendly mn-MN reading check (Web Speech API prototype).
   Order-aware LCS alignment with a short sliding window so a split
   syllable or a small STT slip does not mark a word as missed. */
(function(root){
"use strict";
var VOWEL=/[аэиоуөүыеёюя]/;
var SUFFIXES={"аа":1,"ээ":1,"оо":1,"өө":1,"ыг":1,"ий":1,"ын":1,"д":1,"т":1,"аар":1,"ээр":1,"оор":1,"өөр":1,"аас":1,"ээс":1,"оос":1,"өөс":1,"руу":1,"рүү":1,"тай":1,"тэй":1,"той":1,"ийг":1,"ийн":1,"сан":1,"сэн":1,"сон":1,"сөн":1,"лаа":1,"лээ":1,"лоо":1,"лөө":1,"ууд":1,"үүд":1};

function pronNorm(w){
 return String(w||"").normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/[^0-9A-Za-zА-Яа-яЁёӨөҮү]/g,"").toLowerCase();
}
function pronTokens(text){
 var parts=String(text||"").normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g,"").split(/\s+/);
 var out=[];
 for(var i=0;i<parts.length;i++){
  var raw=parts[i].replace(/^[^0-9A-Za-zА-Яа-яЁёӨөҮү]+|[^0-9A-Za-zА-Яа-яЁёӨөҮү]+$/g,"");
  var norm=pronNorm(raw);
  if(norm) out.push({raw:raw,norm:norm});
 }
 return out;
}
function pronEdit(a,b,limit){
 var la=a.length,lb=b.length;
 if(Math.abs(la-lb)>limit) return limit+1;
 var prev=[],j;
 for(j=0;j<=lb;j++) prev[j]=j;
 for(var i=1;i<=la;i++){
  var cur=[i],rowMin=i;
  for(j=1;j<=lb;j++){
   var cost=a.charAt(i-1)===b.charAt(j-1)?0:1;
   cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+cost);
   if(cur[j]<rowMin) rowMin=cur[j];
  }
  if(rowMin>limit) return limit+1;
  prev=cur;
 }
 return prev[lb];
}
function pronClose(a,b){
 if(a===b) return true;
 if(!a||!b) return false;
 if(/\d/.test(a)||/\d/.test(b)) return false;
 var short=a.length<=b.length?a:b,longer=a.length<=b.length?b:a;
 if(longer.indexOf(short)===0 && short.length>=3){
  var extra=longer.slice(short.length);
  if(extra.length>=1 && extra.length<=3 && (SUFFIXES[extra] || (extra.length===1 && VOWEL.test(extra)))) return true;
 }
 var min=Math.min(a.length,b.length);
 if(min<=3) return false;
 var limit=min<=6?1:(min<=10?2:3);
 if(Math.abs(a.length-b.length)>limit) return false;
 return pronEdit(a,b,limit)<=limit;
}
function pronSyllables(word){
 var src=String(word||"");
 var s=src.toLowerCase();
 var nuclei=[],i=0;
 while(i<s.length){
  if(VOWEL.test(s.charAt(i))){
   var j=i+1;
   while(j<s.length && VOWEL.test(s.charAt(j))) j++;
   nuclei.push([i,j]);
   i=j;
  } else i++;
 }
 if(nuclei.length<=1) return [src];
 var parts=[],start=0;
 for(var k=0;k<nuclei.length-1;k++){
  var leftEnd=nuclei[k][1],rightStart=nuclei[k+1][0],cons=rightStart-leftEnd;
  var cut=cons<=1?leftEnd:(rightStart-1);
  if(cut<=start) cut=rightStart;
  parts.push(src.slice(start,cut));
  start=cut;
 }
 parts.push(src.slice(start));
 return parts.filter(function(p){return p;});
}
function pronAlign(exp,heard){
 var n=exp.length,m=heard.length,matched=[],i,j;
 for(i=0;i<n;i++) matched[i]=false;
 if(!n||!m) return matched;
 var dp=[],cache=Object.create(null);
 for(i=0;i<=n+2;i++){dp[i]=[];for(j=0;j<=m+3;j++) dp[i][j]=0;}
 function close(a,b){
  var k=a+"\0"+b;
  if(Object.prototype.hasOwnProperty.call(cache,k)) return cache[k];
  cache[k]=pronClose(a,b);
  return cache[k];
 }
 function en(ix){return exp[ix].norm;}
 function hn(ix){return heard[ix].norm;}
 function stepsAt(ix,jx){
  var steps=[];
  if(ix<n) steps.push({di:1,dj:0,gain:0});
  if(jx<m) steps.push({di:0,dj:1,gain:0});
  if(ix<n&&jx<m&&close(en(ix),hn(jx))) steps.push({di:1,dj:1,gain:1});
  if(ix<n&&jx+1<m&&hn(jx).length<=en(ix).length&&hn(jx+1).length<=en(ix).length&&close(en(ix),hn(jx)+hn(jx+1))) steps.push({di:1,dj:2,gain:1});
  if(ix<n&&jx+2<m&&en(ix).length>=4&&hn(jx).length<=4&&hn(jx+1).length<=4&&hn(jx+2).length<=4&&close(en(ix),hn(jx)+hn(jx+1)+hn(jx+2))) steps.push({di:1,dj:3,gain:1});
  if(ix+1<n&&jx<m&&en(ix).length>=2&&en(ix+1).length>=2&&close(en(ix)+en(ix+1),hn(jx))) steps.push({di:2,dj:1,gain:2});
  return steps;
 }
 for(i=n-1;i>=0;i--){
  for(j=m-1;j>=0;j--){
   var steps=stepsAt(i,j),best=0,s;
   for(s=0;s<steps.length;s++){
    var st=steps[s],score=dp[i+st.di][j+st.dj]+st.gain;
    if(score>best) best=score;
   }
   dp[i][j]=best;
  }
 }
 i=0;j=0;
 while(i<n&&j<m){
  var opts=stepsAt(i,j),pick=null,s2;
  for(s2=0;s2<opts.length;s2++){
   var cand=opts[s2];
   if(dp[i][j]!==dp[i+cand.di][j+cand.dj]+cand.gain) continue;
   if(!pick||cand.gain>pick.gain||(cand.gain===pick.gain&&cand.di>pick.di)||(cand.gain===pick.gain&&cand.di===pick.di&&cand.dj<pick.dj)) pick=cand;
  }
  if(!pick||(pick.di===0&&pick.dj===0)) break;
  if(pick.gain&&pick.di>=1){
   matched[i]=true;
   if(pick.di===2) matched[i+1]=true;
  }
  i+=pick.di;j+=pick.dj;
 }
 return matched;
}

var pronCurrent=null;
var visReady=false;
function pronStopAll(){
 var cur=pronCurrent;
 pronCurrent=null;
 if(!cur) return;
 cur.listening=false;
 cur.userStop=true;
 cur.dead=true;
 if(cur.rec){
  var rec=cur.rec;
  cur.rec=null;
  try{rec.onresult=null;rec.onerror=null;rec.onend=null;rec.onstart=null;}catch(e){}
  try{rec.abort();}catch(e1){try{rec.stop();}catch(e2){}}
 }
}
function ensureVis(){
 if(visReady||typeof document==="undefined") return;
 visReady=true;
 document.addEventListener("visibilitychange",function(){
  if(document.hidden&&pronCurrent&&pronCurrent.requestStop) pronCurrent.requestStop();
 });
}
function pronSpeak(text,box){
 if(typeof window==="undefined"||!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)) return false;
 function pick(){
  var voices=[];
  try{voices=window.speechSynthesis.getVoices()||[];}catch(e){voices=[];}
  for(var i=0;i<voices.length;i++) if(/^mn([_-]|$)/i.test(voices[i].lang||"")) return voices[i];
  return null;
 }
 function say(voice){
  if(!voice) return false;
  try{
   window.speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance(text);
   u.lang="mn-MN";u.voice=voice;u.rate=0.82;
   window.speechSynthesis.speak(u);
   return true;
  }catch(e){return false;}
 }
 if(say(pick())) return true;
 var known=[];
 try{known=window.speechSynthesis.getVoices()||[];}catch(e){known=[];}
 if(known.length||typeof window.speechSynthesis.addEventListener!=="function") return false;
 window.speechSynthesis.addEventListener("voiceschanged",function once(){
  window.speechSynthesis.removeEventListener("voiceschanged",once);
  if(box&&box.isConnected) say(pick());
 });
 return false;
}
function pronMark(text){
 var src=String(text||"").normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g,"");
 var parts=src.split(/(\s+)/),html="",i;
 for(i=0;i<parts.length;i++){
  var p=parts[i];
  if(!p) continue;
  if(/^\s+$/.test(p)){html+=p;continue;}
  var raw=p.replace(/^[^0-9A-Za-zА-Яа-яЁёӨөҮү]+|[^0-9A-Za-zА-Яа-яЁёӨөҮү]+$/g,"");
  if(!pronNorm(raw)){html+=p;continue;}
  html+='<span class="pron-tok">'+p+'</span>';
 }
 return html;
}
function el(tag,cls){
 var node=document.createElement(tag);
 if(cls) node.className=cls;
 return node;
}
function pronCheck(text){
 try{return buildPron(text);}catch(e){return null;}
}
function buildPron(text){
 var tokens=pronTokens(text);
 if(!tokens.length||typeof document==="undefined") return null;
 ensureVis();
 var ios=false;
 try{
  var ua=navigator.userAgent||"";
  ios=/iP(hone|ad|od)/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 }catch(e){ios=false;}
 var Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
 var box=el("div","pron-box");
 box.setAttribute("data-pron","1");
 if(!Rec||ios){
  var unsupported=el("p","pron-note");
  unsupported.setAttribute("role","status");
  unsupported.textContent="Дуугаар шалгах нь Chrome дээр хамгийн сайн ажиллана. Андройд утас эсвэл компьютер дээрээ Chrome нээгээд үзээрэй. Унших дасгал чинь хэвээрээ шүү.";
  var quietHead=el("div","pron-head");
  quietHead.setAttribute("data-pron-head","1");
  var quietSlot=el("div","pron-slot");
  quietSlot.setAttribute("data-pron-slot","1");
  box.appendChild(quietHead);
  box.appendChild(unsupported);
  box.appendChild(quietSlot);
  return box;
 }
 var me={rec:null,listening:false,userStop:false,dead:false,done:false,fatal:"",silence:false,finals:"",interim:"",restarts:0,token:0,arm:0};
 function clearArm(){if(me.arm){clearTimeout(me.arm);me.arm=0;}}
 function armFinish(ms){
  clearArm();
  var token=me.token;
  me.arm=setTimeout(function(){me.arm=0;if(token===me.token&&!me.done&&!me.dead)finish();},ms);
 }
 me.requestStop=function(){if(me.listening) userStop();};
 var btn=el("button","ctrl pron-mic");
 btn.type="button";
 btn.textContent="🎤 Уншаад шалгах";
 btn.setAttribute("aria-pressed","false");
 var hint=el("p","pron-hint");
 hint.textContent="Микрофон дээр дарж, чанга уншаарай.";
 var listen=el("div","pron-listen");
 listen.hidden=true;
 listen.setAttribute("role","status");
 listen.setAttribute("aria-live","polite");
 var dot=el("span","pron-dot");
 dot.setAttribute("aria-hidden","true");
 listen.appendChild(dot);
 listen.appendChild(document.createTextNode("Сонсож байна... чанга, тод уншаарай!"));
 var note=el("p","pron-note");
 note.hidden=true;
 note.setAttribute("role","status");
 var wordEls=[];
 var summary=el("div","pron-summary");
 summary.hidden=true;
 summary.setAttribute("aria-live","polite");
 var sumText=el("p","pron-sum");
 var chips=el("div","pron-chips");
 var again=el("button","ctrl primary pron-again");
 again.type="button";
 again.textContent="Дахин унших";
 again.addEventListener("click",function(){begin();});
 summary.appendChild(sumText);
 summary.appendChild(chips);
 summary.appendChild(again);
 var practice=el("div","pron-practice");
 practice.hidden=true;
 var pracLead=el("p","pron-hint");
 pracLead.textContent="Үеэр нь уншъя:";
 var big=el("div","pron-big");
 big.setAttribute("lang","mn");
 var again2=el("button","ctrl primary pron-again");
 again2.type="button";
 again2.textContent="Дахин унших";
 again2.addEventListener("click",function(){begin();});
 practice.appendChild(pracLead);
 practice.appendChild(big);
 practice.appendChild(again2);
 var head=el("div","pron-head");
 head.setAttribute("data-pron-head","1");
 var slot=el("div","pron-slot");
 slot.setAttribute("data-pron-slot","1");
 box.appendChild(head);
 box.appendChild(btn);
 box.appendChild(hint);
 box.appendChild(listen);
 box.appendChild(note);
 box.appendChild(slot);
 box.appendChild(summary);
 box.appendChild(practice);
 box.useWords=function(nodes,opts){
  opts=opts||{};
  var list=[],i;
  if(!nodes) return false;
  for(i=0;i<nodes.length;i++) list.push(nodes[i]);
  if(list.length!==tokens.length) return false;
  wordEls=list;
  list.forEach(function(node,ix){
   node.addEventListener("click",function(){
    if(typeof opts.practiceWhen==="function"&&!opts.practiceWhen()) return;
    if(!node.classList.contains("pron-ok")&&!node.classList.contains("pron-retry")) return;
    openPractice(tokens[ix]);
   });
  });
  return true;
 };

 function showNote(msg){
  note.hidden=false;
  note.textContent=msg;
 }
 function paint(done){
  var heard=pronTokens((me.finals||"")+" "+(me.interim||""));
  var matched=pronAlign(tokens,heard);
  var any=heard.length>0;
  for(var i=0;i<wordEls.length;i++){
   var ok=!!matched[i];
   var retry=done&&!ok;
   wordEls[i].classList.toggle("pron-ok",ok);
   wordEls[i].classList.toggle("pron-retry",retry);
   var label=(ok?"Сайн сонсогдлоо: ":(retry?"Дахин уншъя: ":"Үг: "))+tokens[i].raw;
   if(wordEls[i].getAttribute("role")==="button") wordEls[i].setAttribute("aria-label",label);
  }
  return {matched:matched,any:any};
 }
 function openPractice(tok){
  practice.hidden=false;
  var parts=pronSyllables(tok.raw);
  big.textContent=parts.join(" · ");
  if(!me.listening) pronSpeak(tok.raw,box);
 }
 function finish(){
  if(me.done||me.dead) return;
  clearArm();
  me.done=true;
  me.listening=false;
  if(pronCurrent===me) pronCurrent=null;
  btn.textContent="🎤 Уншаад шалгах";
  btn.classList.remove("pron-on");
  btn.setAttribute("aria-pressed","false");
  listen.hidden=true;
  hint.hidden=true;
  if(!box.isConnected) return;
  if(me.fatal==="not-allowed"||me.fatal==="service-not-allowed"){summary.hidden=true;showNote("Микрофоныг зөвшөөрөөгүй байна. Том хүнээсээ тусламж аваад, дахин оролдоорой.");return;}
  if(me.fatal==="audio-capture"){summary.hidden=true;showNote("Микрофон олдсонгүй. Өөр төхөөрөмжөөр оролдоорой.");return;}
  if(me.fatal==="network"){summary.hidden=true;showNote("Холболт түр тасарлаа. Дахин оролдоорой.");return;}
  if(me.fatal){summary.hidden=true;showNote("Одоо шалгаж чадсангүй. Дахин оролдоорой. Чи чадна!");return;}
  var res=paint(true);
  note.hidden=true;
  summary.hidden=false;
  chips.textContent="";
  if(!res.any){
   sumText.textContent="Дуу сонсогдсонгүй. Чанга, тод уншаад дахин оролдоорой.";
   return;
  }
  var missed=[];
  for(var i=0;i<tokens.length;i++) if(!res.matched[i]) missed.push(tokens[i]);
  if(!missed.length){
   sumText.textContent="Гоё уншлаа! Бүх үг тод сонсогдлоо.";
   return;
  }
  sumText.textContent="Сайн байна! Хэдэн үгийг хамтдаа дахин уншъя:";
  if(wordEls.length===tokens.length) return;
  missed.forEach(function(tok){
   var c=el("button","pron-chip");
   c.type="button";
   c.textContent=tok.raw;
   c.setAttribute("aria-label","Дахин уншъя: "+tok.raw);
   c.addEventListener("click",function(){openPractice(tok);});
   chips.appendChild(c);
  });
 }
 function begin(){
  if(pronCurrent&&pronCurrent!==me) pronStopAll();
  clearArm();
  me.token++;
  if(me.rec){
   var old=me.rec;
   me.rec=null;
   try{old.onend=null;old.onresult=null;old.onerror=null;old.abort();}catch(e){}
  }
  me.dead=false;me.done=false;me.userStop=false;me.listening=true;me.fatal="";me.silence=false;me.finals="";me.interim="";me.restarts=0;
  pronCurrent=me;
  summary.hidden=true;practice.hidden=true;note.hidden=true;hint.hidden=true;listen.hidden=false;
  btn.textContent="⏹ Зогсоох";
  btn.classList.add("pron-on");
  btn.setAttribute("aria-pressed","true");
  paint(false);
  var rec=new Rec();
  me.rec=rec;
  rec.lang="mn-MN";
  rec.continuous=true;
  rec.interimResults=true;
  rec.onresult=function(ev){
   if(me.dead||pronCurrent!==me||me.rec!==rec||!ev||!ev.results) return;
   var fin="",mid="";
   for(var i=0;i<ev.results.length;i++){
    var alt=ev.results[i][0];
    var piece=alt&&alt.transcript?alt.transcript:"";
    if(ev.results[i].isFinal) fin+=" "+piece; else mid+=" "+piece;
   }
   me.finals=fin;me.interim=mid;
   if(!me.done) paint(false);
  };
  rec.onerror=function(ev){
   if(me.dead||pronCurrent!==me||me.rec!==rec) return;
   var code=ev&&ev.error?ev.error:"";
   if(code==="aborted"||code==="no-speech"){if(code==="no-speech") me.silence=true;return;}
   me.fatal=code;me.userStop=true;
   try{rec.stop();}catch(e){}
   if(!me.done) armFinish(450);
  };
  rec.onend=function(){
   if(me.dead||pronCurrent!==me||me.rec!==rec) return;
   if(me.userStop||me.fatal){finish();return;}
   if(me.listening&&me.restarts<6){
    me.restarts++;
    try{rec.start();return;}catch(e){}
   }
   me.userStop=true;finish();
  };
  try{rec.start();}catch(e){me.fatal="start";finish();}
 }
 function userStop(){
  if(!me.listening) return;
  me.userStop=true;me.listening=false;
  listen.hidden=true;
   if(me.rec){
   try{me.rec.stop();}catch(e){finish();}
   if(!me.done) armFinish(700);
  } else finish();
 }
 btn.addEventListener("click",function(){
  if(me.listening) userStop(); else begin();
 });
 return box;
}

var api={pronTokens:pronTokens,pronAlign:pronAlign,pronSyllables:pronSyllables,pronClose:pronClose,pronNorm:pronNorm,pronMark:pronMark,pronCheck:pronCheck,pronStopAll:pronStopAll};
if(typeof module!=="undefined"&&module.exports) module.exports=api;
if(root){root.pronCheck=pronCheck;root.pronMark=pronMark;root.pronStopAll=pronStopAll;}
})(typeof window!=="undefined"?window:null);
