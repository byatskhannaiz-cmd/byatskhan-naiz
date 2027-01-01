/* Англи хэлний AI багш. Нуусан: серверийн ai_teacher_enabled эсвэл ?preview=ai. */
(function(){
"use strict";
var H=window.BN_HOST;
if(!H)return;

var TOPICS=[
 {id:"greetings",icon:"👋",mn:"Мэндчилгээ",hints:["Hello!","Good morning!","How are you?"]},
 {id:"family",icon:"👪",mn:"Гэр бүл",hints:["This is my mother.","I have a brother.","My father is kind."]},
 {id:"animals",icon:"🐴",mn:"Амьтан, таван хошуу мал",hints:["I like horses.","A sheep is white.","The camel is big."]},
 {id:"colors",icon:"🎨",mn:"Өнгө",hints:["I like blue.","The sky is blue.","My bag is red."]},
 {id:"numbers",icon:"🔢",mn:"Тоо",hints:["I am nine.","I have two books.","Ten sheep."]},
 {id:"food",icon:"🍎",mn:"Хоол",hints:["I like apples.","I eat bread.","Milk is white."]},
 {id:"weather",icon:"🌤️",mn:"Цаг агаар, улирал",hints:["It is cold.","I like summer.","It is snowing."]},
 {id:"school",icon:"🏫",mn:"Сургууль",hints:["I have a pencil.","This is my book.","I like English."]},
 {id:"hobbies",icon:"⚽",mn:"Хобби, тоглоом",hints:["I like football.","I can draw.","I play with friends."]},
 {id:"body",icon:"🖐️",mn:"Биеийн хэсэг",hints:["This is my hand.","I have two eyes.","Touch your nose."]},
 {id:"clothes",icon:"👕",mn:"Хувцас",hints:["I wear a coat.","My hat is blue.","These are my shoes."]},
 {id:"days",icon:"📅",mn:"Өдөр, сар",hints:["Today is Monday.","I like Friday.","January is cold."]},
 {id:"nature",icon:"🏔️",mn:"Монголын байгаль",hints:["The mountain is high.","I see a river.","The sky is wide."]}
];
var REASONS=[
 {id:"wrong",label:"Хариулт буруу"},
 {id:"scary",label:"Аймаар эсвэл тохиромжгүй"},
 {id:"personal",label:"Хувийн мэдээлэл асуусан"},
 {id:"other",label:"Өөр шалтгаан"}
];
var MOCK={
 greetings:"Hello! I am your English teacher. How are you today?",
 family:"Good! Who is in your family?",
 animals:"Nice! What animal do you like?",
 colors:"Great! What color do you like?",
 numbers:"Good! Can you count to five?",
 food:"Yummy! What food do you like?",
 weather:"Yes! How is the weather today?",
 school:"Good! What is in your bag?",
 hobbies:"Fun! What game do you like?",
 body:"Good! Can you touch your head?",
 clothes:"Nice! What are you wearing?",
 days:"Good! What day is it today?",
 nature:"Beautiful! What do you see in nature?"
};

var state={grade:3,topic:null,history:[],busy:false,listen:null,minutes:null,lastReply:"",statusTried:false};
var ownerPw="",ownerOk=false;

function qstr(){try{return String(location.search||"");}catch(e){return "";}}
function previewOn(){return /[?&]preview=ai(?:&|$)/.test(qstr());}
function flagOn(){var p=H.load("bn_pay",null);return !!(p&&typeof p==="object"&&p.ai_teacher_enabled===true);}
function visible(){return previewOn()||flagOn();}
function shot(){var m=/[?&]shot=([a-z0-9]+)(?:&|$)/.exec(qstr());return m?m[1]:"";}
function gradeOk(g){return g===3||g===4||g===5;}
function topicById(id){for(var i=0;i<TOPICS.length;i++)if(TOPICS[i].id===id)return TOPICS[i];return null;}
function consentKey(){return "bn_ai_ok";}
function hasConsent(){return H.load(consentKey(),false)===true;}
function setConsent(){H.save(consentKey(),true);}
function childSlot(){var c=String(H.activeChild()||"1");return /^[1-6]$/.test(c)?Number(c):1;}

function speakEn(text){
 text=String(text||"").replace(/\([^)]*\)/g," ").replace(/\s+/g," ").trim();
 if(!text)return;
 try{
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window))return;
  var voices=window.speechSynthesis.getVoices(),voice=null,i;
  for(i=0;i<voices.length;i++){if(/^en([_-]|$)/i.test(voices[i].lang)){voice=voices[i];break;}}
  window.speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);
  u.lang="en-US";if(voice)u.voice=voice;u.rate=0.86;
  window.speechSynthesis.speak(u);
 }catch(e){}
}

function stopListen(){
 if(state.listen){try{state.listen.stop();}catch(e){} state.listen=null;}
}

function speechOk(){
 return !!(window.SpeechRecognition||window.webkitSpeechRecognition);
}

function shotMock(){return previewOn()&&!!shot();}
function savedOwnerPw(){
 if(ownerPw)return ownerPw;
 try{return sessionStorage.getItem("bn_admin_pw")||"";}catch(e){return "";}
}
function rememberOwnerPw(pw){
 ownerPw=String(pw||"");
 try{if(ownerPw)sessionStorage.setItem("bn_admin_pw",ownerPw);}catch(e){}
}
function forgetOwnerPw(){
 ownerPw="";
 ownerOk=false;
 try{sessionStorage.removeItem("bn_admin_pw");}catch(e){}
}
function needsOwnerGate(){return previewOn()&&!flagOn()&&!shot();}

function callFn(body){
 if(shotMock())return Promise.resolve(mockReply(body));
 var url=(H.sbUrl||"")+"/functions/v1/ai-teacher";
 var key=H.sbFnKey||"";
 var payload=body||{};
 if(needsOwnerGate())payload=Object.assign({},payload,{admin_password:savedOwnerPw()});
 return fetch(url,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(payload)})
  .then(function(r){
   return r.text().then(function(t){
    var j=null;try{j=t?JSON.parse(t):null;}catch(e){j=null;}
    if(!j){var err=new Error("not_ready");err.code="not_ready";throw err;}
    if(j.error==="limit_reached")return j;
    if(!r.ok||j.ok===false){var e2=new Error(j.error||"not_ready");e2.code=j.error||"not_ready";e2.payload=j;throw e2;}
    return j;
   });
  }).catch(function(e){if(!e.code)e.code="not_ready";throw e;});
}

function mockReply(body){
 body=body||{};
 if(body.action==="status")return {ok:true,enabled:true,daily_minutes:20,minutes_left:state.minutes==null?20:state.minutes,seconds_left:(state.minutes==null?20:state.minutes)*60};
 if(body.action==="report")return {ok:true};
 if(shot()==="limit"||state.minutes===0)return {ok:false,error:"limit_reached",minutes_left:0,seconds_left:0,daily_minutes:20};
 var topic=topicById(body.topic)||TOPICS[0];
 var said=String(body.text||"").trim();
 var reply=said?("Good job! "+(topic.hints[0]||"Can you say one more sentence?")):(MOCK[topic.id]||MOCK.greetings);
 return {ok:true,reply:reply,minutes_left:18,seconds_left:18*60,daily_minutes:20,blocked:false};
}

function friendlyError(code){
 if(code==="rate_limited")return "Жаахан хүлээгээд дахин яриарай.";
 if(code==="limit_reached")return "Өнөөдрийн ярианы хугацаа дууслаа. Маргааш дахин уулзая!";
 if(code==="disabled")return "AI багш одоогоор нээгдээгүй байна.";
 return "AI багш одоогоор бэлэн биш байна. Дараа дахин оролдоорой.";
}

function previewNote(){
 if(previewOn()&&!flagOn())return H.h("p",{class:"ai-preview"},[shotMock()?"Урьдчилан үзэж байна. Энгийн хэрэглэгчид AI багшийг хараахан харахгүй.":"Эзэмшигчийн туршилт. Хүүхдүүд AI багшийг хараахан харахгүй."]);
 return null;
}

function minutesLine(){
 var n=state.minutes;
 if(n==null)return H.h("p",{class:"ai-mins"},["Өнөөдрийн үлдсэн хугацааг шалгаж байна…"]);
 return H.h("p",{class:"ai-mins"},["Өнөөдөр үлдсэн хугацаа: "+n+" минут"]);
}

function refreshStatus(done){
 callFn({action:"status",device_id:H.deviceId(),access_code:H.accessCode(),child_slot:childSlot(),grade:state.grade})
  .then(function(j){
   if(j&&typeof j.minutes_left==="number")state.minutes=j.minutes_left;
   if(done)done();
  }).catch(function(){if(done)done();});
}

function entryButton(grade){
 if(!visible()||!gradeOk(grade))return null;
 var label=previewOn()&&!flagOn()?"🤖 Англи · AI багш · урьдчилан үзэх":"🤖 Англи · AI багштай ярих";
 return H.btn("menu-btn c-purple ai-entry",label,function(){openTeacher(grade);});
}

function openTeacher(grade){
 if(!visible()||!gradeOk(grade)){if(typeof H.enMenu==="function")H.enMenu(grade||3);return;}
 state.grade=grade;
 state.topic=null;
 state.history=[];
 state.lastReply="";
 state.statusTried=false;
 stopListen();
 if(shot()==="limit"){state.minutes=0;showLimit();return;}
 if(shot()==="consent"){showConsent();return;}
 if(shot()==="topics"){state.minutes=20;showTopics();return;}
 if(shot()==="talk"){state.topic=topicById("colors");state.minutes=18;showTalk(MOCK.colors,true);return;}
 if(needsOwnerGate()&&!ownerOk){
  if(!savedOwnerPw()){askOwner(function(){openTeacher(grade);});return;}
  callFn({action:"status",device_id:H.deviceId(),access_code:H.accessCode(),child_slot:childSlot(),grade:state.grade})
   .then(function(j){
    ownerOk=true;
    if(j&&typeof j.minutes_left==="number")state.minutes=j.minutes_left;
    openTeacher(grade);
   }).catch(function(){
    forgetOwnerPw();
    askOwner(function(){openTeacher(grade);});
   });
  return;
 }
 if(!hasConsent()){
  if(typeof H.askParentGate==="function")H.askParentGate(showConsent);
  else showConsent();
  return;
 }
 refreshStatus(function(){
  if(state.minutes===0)showLimit();
  else showTopics();
 });
}

function askOwner(onOk){
 var inp=H.h("input",{class:"kid-name-input ai-input",type:"password",autocomplete:"current-password",placeholder:"Нууц үг","aria-label":"Эзэмшигчийн нууц үг"});
 var err=H.h("p",{class:"ai-status"},[""]);
 function submit(){
  var pw=String(inp.value||"");
  if(!pw){err.textContent="Нууц үгээ бичнэ үү.";return;}
  err.textContent="Шалгаж байна…";
  rememberOwnerPw(pw);
  callFn({action:"status",device_id:H.deviceId(),access_code:H.accessCode(),child_slot:childSlot(),grade:state.grade})
   .then(function(j){
    ownerOk=true;
    if(j&&typeof j.minutes_left==="number")state.minutes=j.minutes_left;
    onOk();
   }).catch(function(e){
    forgetOwnerPw();
    err.textContent=e&&e.code==="disabled"?"Нууц үг буруу байна.":friendlyError(e&&e.code);
   });
 }
 inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();submit();}});
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🤖 AI багш · туршилт"])];
 var note=previewNote();if(note)nodes.push(note);
 nodes.push(H.h("div",{class:"card ai-card"},[
  H.h("p",{class:"ai-lead"},["Эзэмшигчийн нууц үг"]),
  H.h("p",{class:"ai-text"},["Жинхэнэ AI багшийг туршихын тулд админ нууц үгээ оруулна уу."]),
  inp,err,
  H.h("div",{class:"ctrls"},[
   H.btn("ctrl primary","Үргэлжлүүлэх",submit),
   H.btn("ctrl","Болих",function(){if(typeof H.enMenu==="function")H.enMenu(state.grade);})
  ])
 ]));
 H.mount(nodes);
 setTimeout(function(){inp.focus();},0);
}

function showConsent(){
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🤖 AI багш · эцэг эхэд"])];
 var note=previewNote();if(note)nodes.push(note);
 nodes.push(H.h("div",{class:"card ai-card"},[
  H.h("p",{class:"ai-lead"},["Энэ бол компьютер програм. Жинхэнэ хүн биш."]),
  H.h("p",{class:"ai-text"},["AI багш зөвхөн хичээлийн сэдвээр англиар ярина."]),
  H.h("p",{class:"ai-text"},["Хүүхэд нэр, хаяг, утас, сургууль, зураг зэрэг хувийн мэдээллээ хэлэх ёсгүй."]),
  H.h("p",{class:"ai-text"},["Ярианы текстийг манай сервер хадгалахгүй. Дууг төхөөрөмж өөрөө үг болгоно."]),
  H.h("p",{class:"ai-text"},["Нэг хүүхэд өдөрт хязгаартай хугацаанд ярина. Анхдагч нь 20 минут."]),
  H.h("div",{class:"ctrls"},[
   H.btn("ctrl primary","Зөвшөөрч байна",function(){setConsent();refreshStatus(function(){if(state.minutes===0)showLimit();else showTopics();});}),
   H.btn("ctrl","Болих",function(){if(typeof H.enMenu==="function")H.enMenu(state.grade);})
  ])
 ]));
 nodes.push(H.bk("◀ Англи хэл",function(){if(typeof H.enMenu==="function")H.enMenu(state.grade);}));
 H.mount(nodes);
}

function showTopics(){
 var buttons=TOPICS.map(function(t){
  return H.btn("menu-btn c-yellow",t.icon+" "+t.mn,function(){startTopic(t);});
 });
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🤖 AI багш · "+state.grade+"-р анги"])];
 var note=previewNote();if(note)nodes.push(note);
 nodes.push(minutesLine());
 if(state.minutes==null&&!state.statusTried){
  state.statusTried=true;
  refreshStatus(function(){if(!state.topic)showTopics();});
 }
 nodes.push(H.h("p",{class:"sub"},["Сэдвээ сонгоод англиар яриарай."]));
 nodes.push(H.h("div",{class:"big-menu"},buttons));
 nodes.push(H.bk("◀ Англи хэл",function(){stopListen();if(typeof H.enMenu==="function")H.enMenu(state.grade);}));
 H.mount(nodes);
}

function startTopic(topic){
 state.topic=topic;
 state.history=[];
 state.lastReply="";
 var hello=MOCK[topic.id]||"Hello! Let's talk.";
 if(previewOn()){
  state.history.push({role:"assistant",text:hello});
  showTalk(hello,true);
  return;
 }
 showTalk("Багштай ярьж эхэлье. Эхлээд товчийг дараад англиар хэлээрэй.",false);
 sendTurn("",true);
}

function showLimit(){
 stopListen();
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🤖 AI багш"])];
 var note=previewNote();if(note)nodes.push(note);
 nodes.push(H.h("div",{class:"card ai-card"},[
  H.h("div",{class:"ai-face"},["🌙"]),
  H.h("p",{class:"ai-lead"},["Өнөөдрийн ярианы хугацаа дууслаа."]),
  H.h("p",{class:"ai-text"},["Маргааш дахин уулзая. Өнөөдөр өөр хичээлээ үргэлжлүүлээрэй."]),
  H.btn("ctrl primary","◀ Англи хэл",function(){if(typeof H.enMenu==="function")H.enMenu(state.grade);})
 ]));
 H.mount(nodes);
}

function showOffline(msg){
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🤖 AI багш"])];
 var note=previewNote();if(note)nodes.push(note);
 nodes.push(H.h("div",{class:"card ai-card"},[
  H.h("p",{class:"ai-lead"},[msg||friendlyError("not_ready")]),
  H.btn("ctrl primary","◀ Англи хэл",function(){if(typeof H.enMenu==="function")H.enMenu(state.grade);})
 ]));
 H.mount(nodes);
}

function showTalk(reply,speak){
 stopListen();
 var topic=state.topic||TOPICS[0];
 state.lastReply=reply||state.lastReply;
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},[topic.icon+" "+topic.mn])];
 var note=previewNote();if(note)nodes.push(note);
 nodes.push(minutesLine());
 nodes.push(H.h("div",{class:"card ai-card"},[
  H.h("p",{class:"ai-who"},["AI багш"]),
  H.h("p",{class:"ai-reply"},[state.lastReply||"…"]),
  H.h("div",{class:"ctrls"},[
   H.btn("ctrl","🔊 Дахин сонсох",function(){speakEn(state.lastReply);}),
   H.btn("ctrl ai-flag","⚑ Буруу хариулт мэдээлэх",openReport)
  ])
 ]));
 if(speechOk()){
  nodes.push(H.btn("ctrl primary ai-mic","🎤 Ярих",startListen));
 }else{
  nodes.push(H.h("p",{class:"ai-text"},["Энэ төхөөрөмж дуу танихгүй байна. Доорх товчийг дараарай."]));
 }
 nodes.push(H.h("p",{class:"ai-hint"},["Эсвэл хариултаа сонгоорой"]));
 nodes.push(H.h("div",{class:"ai-hints"},topic.hints.map(function(line){
  return H.btn("ctrl ai-hint-btn",line,function(){sendTurn(line,false);});
 })));
 var inp=H.h("input",{class:"kid-name-input ai-input",type:"text",maxlength:"240",autocomplete:"off",placeholder:"Type in English","aria-label":"Англиар бичих"});
 var send=H.btn("ctrl primary","Илгээх",function(){sendTurn(inp.value,false);});
 inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();sendTurn(inp.value,false);}});
 nodes.push(H.h("div",{class:"ai-type"},[inp,send]));
 nodes.push(H.h("p",{class:"ai-status",id:"aiStatus"},[""]));
 nodes.push(H.bk("◀ Сэдэв",function(){stopListen();showTopics();}));
 H.mount(nodes);
 if(speak&&state.lastReply&&/^[A-Za-z]/.test(state.lastReply))setTimeout(function(){speakEn(state.lastReply);},250);
}

function setStatus(text){
 var el=document.getElementById("aiStatus");
 if(el)el.textContent=text||"";
}

function startListen(){
 if(state.busy)return;
 var Ctor=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Ctor){setStatus("Дуу таних боломжгүй. Товч эсвэл бичгээр хариулаарай.");return;}
 stopListen();
 var rec=new Ctor();
 rec.lang="en-US";
 rec.interimResults=false;
 rec.maxAlternatives=1;
 state.listen=rec;
 setStatus("Сонсож байна… Англиар хэлээрэй.");
 rec.onresult=function(ev){
  var said="";
  try{said=ev.results[0][0].transcript||"";}catch(e){said="";}
  stopListen();
  if(said)sendTurn(said,false);
  else setStatus("Сонссонгүй. Дахин яриарай, эсвэл товч дараарай.");
 };
 rec.onerror=function(){
  stopListen();
  setStatus("Дуу таньсангүй. Том товч эсвэл бичгийн хайрцгийг ашиглаарай.");
 };
 rec.onend=function(){if(state.listen===rec)state.listen=null;};
 try{rec.start();}catch(e){setStatus("Дуу таньсангүй. Том товч эсвэл бичгийн хайрцгийг ашиглаарай.");}
}

function sendTurn(text,opening){
 if(state.busy)return;
 text=String(text||"").trim().slice(0,240);
 if(!opening&&!text){setStatus("Эхлээд англиар хэлээрэй.");return;}
 state.busy=true;
 setStatus("Багш бодож байна…");
 var topic=state.topic||TOPICS[0];
 callFn({
  action:"chat",
  device_id:H.deviceId(),
  access_code:H.accessCode(),
  child_slot:childSlot(),
  grade:state.grade,
  topic:topic.id,
  text:opening?"Hello":text,
  history:state.history.slice(-6)
 }).then(function(j){
  state.busy=false;
  if(j&&j.error==="limit_reached"){state.minutes=0;showLimit();return;}
  if(typeof j.minutes_left==="number")state.minutes=j.minutes_left;
  if(!opening&&text)state.history.push({role:"user",text:text});
  var reply=String(j.reply||"").trim()||"Good! Can you say one more sentence?";
  state.history.push({role:"assistant",text:reply});
  if(state.history.length>8)state.history=state.history.slice(-8);
  showTalk(reply,true);
 }).catch(function(e){
  state.busy=false;
  if(e&&e.code==="limit_reached"){state.minutes=0;showLimit();return;}
  if(e&&e.code==="disabled"&&needsOwnerGate()){forgetOwnerPw();askOwner(function(){showTalk(state.lastReply,false);});return;}
  showOffline(friendlyError(e&&e.code));
 });
}

function openReport(){
 var reply=state.lastReply;
 if(!reply)return;
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["⚑ Буруу хариулт мэдээлэх"])];
 nodes.push(H.h("p",{class:"ai-text"},["Энэ хариултыг шалгуулахаар илгээнэ."]));
 nodes.push(H.h("p",{class:"ai-reply"},[reply]));
 nodes.push(H.h("div",{class:"ai-hints"},REASONS.map(function(r){
  return H.btn("ctrl ai-hint-btn",r.label,function(){sendReport(r.id);});
 })));
 nodes.push(H.bk("◀ Буцах",function(){showTalk(reply,false);}));
 H.mount(nodes);
}

function sendReport(reason){
 var topic=state.topic||TOPICS[0];
 callFn({
  action:"report",
  device_id:H.deviceId(),
  access_code:H.accessCode(),
  grade:state.grade,
  topic:topic.id,
  reply:state.lastReply,
  reason:reason
 }).then(function(){
  var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["Баярлалаа"])];
  nodes.push(H.h("div",{class:"card ai-card"},[
   H.h("p",{class:"ai-lead"},["Мэдээллийг хүлээн авлаа."]),
   H.btn("ctrl primary","Яриа руу буцах",function(){showTalk(state.lastReply,false);})
  ]));
  H.mount(nodes);
 }).catch(function(){
  showTalk(state.lastReply,false);
  setStatus("Мэдээлж чадсангүй. Дараа дахин оролдоорой.");
 });
}

window.BN_AI={visible:visible,previewOn:previewOn,flagOn:flagOn,entryButton:entryButton,openTeacher:openTeacher,topics:TOPICS};

if(/[?&]admin=1(?:&|$)/.test(qstr())){/* admin page stays in charge */}
else if(previewOn()&&shot()){
 var g=H.starGrade();
 openTeacher(gradeOk(g)?g:3);
}
})();
