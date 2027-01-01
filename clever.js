/* Бяцхан ухаантны сорил: 1–5-р анги, анги бүрт 10 даалгавар.
   Хариулт бүрийг rule-ээс дахин бодож шалгана. Дүнг онооны нэрээр нэрлэхгүй. */
(function(root){
"use strict";

var SKILLS=[
 {id:"logic",name:"Учир шалтгаан",good:"Учир шалтгааныг сайн олж байна.",need:"Учир шалтгааныг дахин давтъя."},
 {id:"pattern",name:"Тоон дараалал",good:"Тоон дарааллыг сайн олж байна.",need:"Тоон дарааллыг дахин давтъя."},
 {id:"shape",name:"Дүрс, орон зай",good:"Дүрс, орон зайг сайн харж байна.",need:"Дүрс, орон зайг дахин давтъя."},
 {id:"attention",name:"Анхаарал",good:"Анхааралтай ажиглаж байна.",need:"Анхааралтай ажиглах дасгал хийе."},
 {id:"problem",name:"Бодлого бодох",good:"Бодлогыг сайн бодож байна.",need:"Бодлого бодох дасгал хийе."}
];

var LESSON={
 1:{logic:"Даалгавар",pattern:"Тоо бодох",shape:"Даалгавар",attention:"Үелэж унших",problem:"Тоо бодох"},
 2:{logic:"Даалгавар",pattern:"Тоо бодох",shape:"Тоо бодох",attention:"Хурдан унших",problem:"Даалгавар"},
 3:{logic:"Даалгавар",pattern:"Тоо бодох",shape:"Хэмжих",attention:"Уншиж ойлгох",problem:"Тоо бодох"},
 4:{logic:"Даалгавар",pattern:"Тоо бодох",shape:"Дүрс, хэмжээ",attention:"Уншиж ойлгох",problem:"Тоо бодох"},
 5:{logic:"Даалгавар",pattern:"Тоо бодох",shape:"Талбай, эзлэхүүн",attention:"Эх задлан ойлгох",problem:"Тоо бодох"}
};

var FACTS={
 "унага":"адууны төл",
 "тугал":"үхрийн төл",
 "ботго":"тэмээний төл",
 "хурга":"хонины төл",
 "ишиг":"ямааны төл"
};
var LIVESTOCK={"хонь":1,"ямаа":1,"үхэр":1,"адуу":1,"тэмээ":1,"хурга":1,"ишиг":1,"тугал":1,"унага":1,"ботго":1};
var SIDES={"гурвалжин":3,"дөрвөлжин":4,"тэгш өнцөгт":4,"таван өнцөгт":5};
var FACES={"шоо":6};

function num(n){return String(n);}
function countGlyph(text,glyph){
 var n=0,s=String(text||""),i=0;
 while(i<s.length){
  if(s.slice(i,i+glyph.length)===glyph){n++;i+=glyph.length;}
  else i++;
 }
 return n;
}
function uniqueItem(list){
 var freq={},i,only=null,count=0;
 for(i=0;i<list.length;i++)freq[list[i]]=(freq[list[i]]||0)+1;
 for(i=0;i<list.length;i++)if(freq[list[i]]===1){only=list[i];count++;}
 return count===1?only:null;
}
function nextTerm(seq,kind){
 var i;
 if(!seq||seq.length<3)return null;
 if(kind==="arith"){
  var d=seq[1]-seq[0];
  for(i=2;i<seq.length;i++)if(seq[i]-seq[i-1]!==d)return null;
  return seq[seq.length-1]+d;
 }
 if(kind==="double"){
  for(i=1;i<seq.length;i++)if(seq[i]!==seq[i-1]*2)return null;
  return seq[seq.length-1]*2;
 }
 if(kind==="triple"){
  for(i=1;i<seq.length;i++)if(seq[i]!==seq[i-1]*3)return null;
  return seq[seq.length-1]*3;
 }
 if(kind==="square"){
  for(i=0;i<seq.length;i++)if(seq[i]!==(i+1)*(i+1))return null;
  return (seq.length+1)*(seq.length+1);
 }
 return null;
}

function solve(rule){
 if(!rule||!rule.type)return null;
 if(rule.type==="add")return num(rule.a+rule.b);
 if(rule.type==="sub")return num(rule.a-rule.b);
 if(rule.type==="mul")return num(rule.a*rule.b);
 if(rule.type==="div")return rule.b&&rule.a%rule.b===0?num(rule.a/rule.b):null;
 if(rule.type==="half")return rule.n%2===0?num(rule.n/2):null;
 if(rule.type==="third")return rule.n%3===0?num(rule.n/3):null;
 if(rule.type==="seq"){var n=nextTerm(rule.seq,rule.kind);return n==null?null:num(n);}
 if(rule.type==="count")return num(countGlyph(rule.vis,rule.glyph));
 if(rule.type==="more"){
  if(rule.a===rule.b)return "Адилхан";
  return rule.a>rule.b?"Эхний мөр":"Хоёр дахь мөр";
 }
 if(rule.type==="odd")return uniqueItem(rule.items);
 if(rule.type==="oddIndex"){
  var uniq=uniqueItem(rule.items);
  if(uniq==null)return null;
  return (rule.items.indexOf(uniq)+1)+"-р";
 }
 if(rule.type==="sides")return SIDES[rule.shape]!=null?num(SIDES[rule.shape]):null;
 if(rule.type==="faces")return FACES[rule.shape]!=null?num(FACES[rule.shape]):null;
 if(rule.type==="fact")return FACTS[rule.young]||null;
 if(rule.type==="livestock"){
  var hits=(rule.items||[]).filter(function(x){return LIVESTOCK[x];});
  return hits.length===1?hits[0]:null;
 }
 if(rule.type==="notlive"){
  var other=(rule.items||[]).filter(function(x){return !LIVESTOCK[x];});
  return other.length===1?other[0]:null;
 }
 if(rule.type==="shapePick")return rule.ans||null;
 if(rule.type==="gridSquares"){
  var n=Number(rule.n),total=0,k;
  if(!n||n<1)return null;
  for(k=1;k<=n;k++)total+=(n-k+1)*(n-k+1);
  return num(total);
 }
 if(rule.type==="perimeterSquare")return rule.side>0?num(rule.side*4):null;
 if(rule.type==="shortest"){
  if(!rule.order||rule.order.length<2)return null;
  return rule.order[rule.order.length-1];
 }
 if(rule.type==="tallest"){
  if(!rule.order||!rule.order.length)return null;
  return rule.order[0];
 }
 if(rule.type==="remain")return num(rule.groups*rule.each-rule.sold);
 if(rule.type==="pick")return rule.ans||null;
 return null;
}

function Q(grade,skill,prompt,opts,rule,vis){
 var ans=solve(rule);
 return {grade:grade,skill:skill,prompt:prompt,opts:opts.slice(),rule:rule,ans:ans,vis:vis||""};
}

var BANK={
 1:[
  Q(1,"logic","Аль нь мал бэ?",["ном","хонь","аяга","харандаа"],{type:"livestock",items:["ном","хонь","аяга","харандаа"]}),
  Q(1,"logic","Унага бол юуны төл вэ?",["үхрийн төл","хонины төл","адууны төл","ямааны төл"],{type:"fact",young:"унага"}),
  Q(1,"pattern","1, 2, 3, 4, ?",["5","6","3","8"],{type:"seq",seq:[1,2,3,4],kind:"arith"}),
  Q(1,"pattern","2, 4, 6, 8, ?",["9","10","12","7"],{type:"seq",seq:[2,4,6,8],kind:"arith"}),
  Q(1,"shape","Аль нь дугуй вэ?",["■","●","▲","★"],{type:"shapePick",ans:"●"},"■   ●   ▲   ★"),
  Q(1,"shape","Гурвалжин хэдэн талтай вэ?",["2","3","4","5"],{type:"sides",shape:"гурвалжин"},"▲"),
  Q(1,"attention","Аль мөрөнд илүү олон хонь байна вэ?",["Эхний мөр","Хоёр дахь мөр","Адилхан","Хонь алга"],{type:"more",a:3,b:5},"🐑🐑🐑\n🐑🐑🐑🐑🐑"),
  Q(1,"attention","Зурагт хэдэн ямаа байна вэ?",["2","3","4","5"],{type:"count",vis:"🐐🐐🐐",glyph:"🐐"},"🐐🐐🐐"),
  Q(1,"problem","Хашаанд 2 хонь байв. Дахиад 1 хонь ирлээ. Хашаанд хэдэн хонь болов?",["2","3","4","1"],{type:"add",a:2,b:1}),
  Q(1,"problem","4 ямаанаас 1 нь бэлчээрт гарав. Хэдэн ямаа үлдэв?",["2","3","4","5"],{type:"sub",a:4,b:1})
 ],
 2:[
  Q(2,"logic","Тугал бол үхрийн төл. Ботго бол юуны төл вэ?",["адууны төл","тэмээний төл","хонины төл","ямааны төл"],{type:"fact",young:"ботго"}),
  Q(2,"logic","Аль нь бусдаасаа өөр вэ?",["хонь","ямаа","тугал","сандал"],{type:"notlive",items:["хонь","ямаа","тугал","сандал"]}),
  Q(2,"pattern","5, 10, 15, 20, ?",["21","25","30","24"],{type:"seq",seq:[5,10,15,20],kind:"arith"}),
  Q(2,"pattern","10, 9, 8, 7, ?",["5","6","8","4"],{type:"seq",seq:[10,9,8,7],kind:"arith"}),
  Q(2,"shape","Дөрвөлжин хэдэн талтай вэ?",["3","4","5","6"],{type:"sides",shape:"дөрвөлжин"},"■"),
  Q(2,"shape","Аль дүрс булантай вэ?",["●","■","▲","★"],{type:"shapePick",ans:"■"},"●   ■   ▲   ★"),
  Q(2,"attention","Хэд дэх нь бусдаасаа өөр вэ?",["1-р","2-р","3-р","4-р"],{type:"oddIndex",items:["🐑","🐑","🐐","🐑"]},"🐑 🐑 🐐 🐑"),
  Q(2,"attention","Эгнээнд хэдэн тугал байна вэ?",["2","3","4","5"],{type:"count",vis:"🐄🐄🐄🐄",glyph:"🐄"},"🐄🐄🐄🐄"),
  Q(2,"problem","Хашаанд 6 хонь, 3 ямаа байна. Нийт хэдэн мал вэ?",["8","9","10","7"],{type:"add",a:6,b:3}),
  Q(2,"problem","8 тугалаас 3 нь бэлчээрт гарав. Хашаанд хэдэн тугал үлдэв?",["4","5","6","3"],{type:"sub",a:8,b:3})
 ],
 3:[
  Q(3,"logic","Хурга ишигнээс өндөр, ишиг тугалаас өндөр. Хамгийн намхан нь аль вэ?",["хурга","ишиг","тугал","гурвуулаа адилхан"],{type:"shortest",order:["хурга","ишиг","тугал"]}),
  Q(3,"logic","Хурга бол юуны төл вэ?",["ямааны төл","хонины төл","үхрийн төл","адууны төл"],{type:"fact",young:"хурга"}),
  Q(3,"pattern","3, 6, 9, 12, ?",["13","15","16","18"],{type:"seq",seq:[3,6,9,12],kind:"arith"}),
  Q(3,"pattern","1, 2, 4, 8, ?",["10","12","16","14"],{type:"seq",seq:[1,2,4,8],kind:"double"}),
  Q(3,"shape","Тэгш өнцөгт хэдэн талтай вэ?",["3","4","5","6"],{type:"sides",shape:"тэгш өнцөгт"}),
  Q(3,"shape","Таван өнцөгт хэдэн талтай вэ?",["4","5","6","3"],{type:"sides",shape:"таван өнцөгт"}),
  Q(3,"attention","Хэд дэх нь бусдаасаа өөр вэ?",["2-р","3-р","4-р","5-р"],{type:"oddIndex",items:["🐐","🐐","🐐","🐑","🐐"]},"🐐 🐐 🐐 🐑 🐐"),
  Q(3,"attention","Сүрэгт хэдэн унага байна вэ?",["3","4","5","6"],{type:"count",vis:"🐴🐑🐴🐐🐴🐴",glyph:"🐴"},"🐴🐑🐴🐐🐴🐴"),
  Q(3,"problem","12 хонины хагас нь цагаан. Цагаан хонь хэд вэ?",["4","6","8","5"],{type:"half",n:12}),
  Q(3,"problem","5 хашаа бүрт 4 ямаа байна. Нийт хэдэн ямаа вэ?",["9","16","20","24"],{type:"mul",a:5,b:4})
 ],
 4:[
  Q(4,"logic","Ишиг бол юуны төл вэ?",["хонины төл","ямааны төл","үхрийн төл","тэмээний төл"],{type:"fact",young:"ишиг"}),
  Q(4,"logic","Аль нь мал биш вэ?",["хонь","ямаа","ботго","ном"],{type:"notlive",items:["хонь","ямаа","ботго","ном"]}),
  Q(4,"pattern","3, 6, 12, 24, ?",["36","48","42","30"],{type:"seq",seq:[3,6,12,24],kind:"double"}),
  Q(4,"pattern","2, 5, 8, 11, ?",["12","13","14","15"],{type:"seq",seq:[2,5,8,11],kind:"arith"}),
  Q(4,"shape","Шоо хэдэн талтай вэ?",["4","6","8","5"],{type:"faces",shape:"шоо"}),
  Q(4,"shape","Дөрвөлжин хашааны нэг тал 7 м. Хашааг тойроход хэдэн метр явах вэ?",["14","21","28","35"],{type:"perimeterSquare",side:7}),
  Q(4,"attention","Хэд дэх тоо бусдаасаа өөр вэ?",["1-р","2-р","3-р","4-р"],{type:"oddIndex",items:["7","7","8","7","7"]},"7  7  8  7  7"),
  Q(4,"attention","Эгнээнд хэдэн ботго байна вэ?",["3","4","5","2"],{type:"count",vis:"🐫🐑🐫🐐🐫🐫",glyph:"🐫"},"🐫🐑🐫🐐🐫🐫"),
  Q(4,"problem","24 хонийг 3 тэнцүү бүлэгт хуваав. Бүлэг бүрт хэдэн хонь ноогдох вэ?",["6","8","9","7"],{type:"div",a:24,b:3}),
  Q(4,"problem","7 унага, 5 ботго, 8 тугал байна. Нийт хэдэн төл вэ?",["18","20","21","19"],{type:"add",a:12,b:8})
 ],
 5:[
  Q(5,"logic","Унага тугалаас өндөр, тугал ишигнээс өндөр, ишиг хурганаас өндөр. Хамгийн өндөр нь аль вэ?",["унага","тугал","ишиг","хурга"],{type:"tallest",order:["унага","тугал","ишиг","хурга"]}),
  Q(5,"logic","Аль нь мал биш вэ?",["унага","ишиг","хурга","харандаа"],{type:"notlive",items:["унага","ишиг","хурга","харандаа"]}),
  Q(5,"pattern","2, 6, 18, 54, ?",["108","162","72","148"],{type:"seq",seq:[2,6,18,54],kind:"triple"}),
  Q(5,"pattern","1, 4, 9, 16, ?",["20","24","25","36"],{type:"seq",seq:[1,4,9,16],kind:"square"}),
  Q(5,"shape","2×2 нүдтэй дөрвөлжин торонд нийт хэдэн дөрвөлжин байна вэ?",["4","5","6","8"],{type:"gridSquares",n:2},"▣▣\n▣▣"),
  Q(5,"shape","3×3 нүдтэй торонд нийт хэдэн дөрвөлжин байна вэ?",["9","12","14","16"],{type:"gridSquares",n:3},"▣▣▣\n▣▣▣\n▣▣▣"),
  Q(5,"attention","Хэд дэх тоо бусдаасаа өөр вэ?",["2-р","3-р","4-р","5-р"],{type:"oddIndex",items:["4","4","4","9","4","4"]},"4 4 4 9 4 4"),
  Q(5,"attention","Сүрэгт хэдэн ямаа байна вэ?",["4","5","6","3"],{type:"count",vis:"🐐🐑🐐🐐🐴🐐🐐",glyph:"🐐"},"🐐🐑🐐🐐🐴🐐🐐"),
  Q(5,"problem","36 хонины гуравны нэг нь хар. Хар хонь хэд вэ?",["9","12","18","6"],{type:"third",n:36}),
  Q(5,"problem","4 хашаа бүрт 6 ямаа байв. 5 ямааг туув. Хэдэн ямаа үлдэв?",["19","24","18","20"],{type:"remain",groups:4,each:6,sold:5})
 ]
};

function questionsFor(grade){return (BANK[grade]||[]).slice();}
function skillInfo(id){return SKILLS.filter(function(s){return s.id===id;})[0];}

var api={BANK:BANK,SKILLS:SKILLS,LESSON:LESSON,solve:solve,questionsFor:questionsFor,skillInfo:skillInfo};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(root)root.BN_CLEVER_DATA=api;

if(!root||!root.BN_HOST)return;

var H=root.BN_HOST;
var PRAISE=["Гайхалтай! ⭐","Ёстой гоё! ⭐","Чи чадлаа! ⭐","Сайхан бодлоо! ⭐"];

function loadResult(){var r=H.load("bn_clever",null);return r&&typeof r==="object"?r:null;}
function saveResult(rec){H.save("bn_clever",rec);}

function entryButton(){
 return H.btn("welcome-btn clever-entry","🧠 Бяцхан ухаантны сорил",openIntro);
}

function openIntro(){
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🧠 Бяцхан ухаантны сорил"]),
  H.h("p",{class:"sub"},["10 даалгавар. Ойролцоогоор 5 минут. Нэр, утас хэрэггүй."]),
  H.h("p",{class:"msg"},["Ангиа сонгоод эхлээрэй."])];
 var grid=H.h("div",{class:"place-grades"});
 [1,2,3,4,5].forEach(function(g){
  grid.appendChild(H.btn("menu-btn c-"+["blue","green","orange","pink","purple"][g-1],g+"-р анги",function(){startQuiz(g);}));
 });
 nodes.push(grid);
 nodes.push(H.bk("◀ Нүүр",H.gradePicker));
 H.mount(nodes);
}

function startQuiz(grade){
 H.save("bn_grade",grade);
 var items=questionsFor(grade).map(function(q){
  return {q:q,opts:H.shuffle(q.opts.slice()),tries:0,solved:false,first:false};
 });
 drawQ({grade:grade,i:0,items:items,good:0});
}

var live=null;
function drawQ(S){
 live=S;
 if(S.i>=S.items.length){finishQuiz(S);return;}
 var it=S.items[S.i],q=it.q;
 var prog=H.h("div",{class:"progress"});
 S.items.forEach(function(x,i){prog.appendChild(H.h("span",{class:x.solved?"on":(i===S.i?"cur":"")},["⭐"]));});
 var kids=[H.h("div",{class:"counter"},["Даалгавар "+(S.i+1)+" / "+S.items.length]),
  H.h("div",{class:"msg"},[q.prompt])];
 if(q.vis)kids.push(H.h("div",{class:"clever-vis"},[q.vis]));
 var answers=H.h("div",{class:"answers"});
 it.opts.forEach(function(opt,idx){
  var chosen=it.pick===opt;
  var cls="ans txt";
  if(it.solved&&opt===q.ans)cls+=" right";
  else if(chosen&&opt!==q.ans)cls+=" wrong";
  var b=H.h("button",{class:cls,style:H.toneStyle(H.KID_ORDER[idx%H.KID_ORDER.length]),"aria-label":"Хариу "+opt,onclick:function(){tap(S,opt);}},[opt]);
  if(it.solved|| (chosen&&opt!==q.ans))b.disabled=true;
  answers.appendChild(b);
 });
 kids.push(answers);
 if(it.solved){
  kids.push(H.h("div",{class:"feedback fb-ok pop"},[it.first?PRAISE[S.i%PRAISE.length]:"Зөв! Сайн байна 👍"]));
  kids.push(H.btn("ctrl primary",S.i===S.items.length-1?"Дүн харах 🏁":"Дараагийн ▶",function(){S.i++;drawQ(S);}));
 }else if(it.tries>0){
  kids.push(H.h("div",{class:"feedback fb-no pop"},[H.h("span",{class:"big"},["Дахиад нэг оролдоод үзээрэй 💪"]),"Анхааралтай бодоод дахин сонгоорой."]));
 }else{
  kids.push(H.h("div",{class:"feedback"},["Бодоод зөв хариугаа сонгоорой."]));
 }
 H.mount([H.top(true),H.h("h2",{class:"screen-title"},["🧠 Бяцхан ухаантны сорил · "+S.grade+"-р анги"]),prog,H.h("div",{class:"card"},kids),H.bk("◀ Анги солих",openIntro)]);
}

function tap(S,opt){
 var it=S.items[S.i];
 if(it.solved)return;
 it.pick=opt;
 it.tries++;
 if(opt===it.q.ans){
  it.solved=true;
  it.first=it.tries===1;
  if(it.first)S.good++;
  drawQ(S);
  if(it.first&&typeof H.confetti==="function")H.confetti();
 }else drawQ(S);
}

function skillScore(S){
 var map={};
 SKILLS.forEach(function(s){map[s.id]={id:s.id,name:s.name,good:0,total:0};});
 S.items.forEach(function(it){
  var row=map[it.q.skill];
  if(!row)return;
  row.total++;
  if(it.first)row.good++;
 });
 return SKILLS.map(function(s){return map[s.id];});
}

function finishQuiz(S){
 var skills=skillScore(S);
 var prev=loadResult()||{};
 var best=prev.best&&typeof prev.best==="object"?prev.best:{};
 var oldBest=Math.max(0,Number(best[S.grade])||0);
 var gained=Math.max(0,S.good-oldBest);
 if(S.good>oldBest)best[S.grade]=S.good;
 var rec={
  latest:{grade:S.grade,at:Date.now(),good:S.good,total:S.items.length,skills:skills},
  best:best,
  previous:prev.latest||null
 };
 saveResult(rec);
 H.save("bn_grade",S.grade);
 if(gained>0&&typeof H.addStars==="function")H.addStars(gained);
 if(S.good===S.items.length&&typeof H.earnTrophy==="function")H.earnTrophy("clever:"+S.grade,true);
 if(typeof H.trackEvent==="function")H.trackEvent("exercise_complete",{grade:S.grade,subject:"clever",lesson_id:"clever-quiz",lesson_title:"Бяцхан ухаантны сорил"});

 var strong=skills.filter(function(s){return s.good===s.total;});
 var weak=skills.filter(function(s){return s.good<s.total;});
 var kids=[
  H.h("div",{class:"trophy"},[S.good>=8?"🏆":"🌟"]),
  H.h("h2",{},["Сорил дууслаа!"]),
  H.h("p",{},["Эхний оролдлогоор зөв: ⭐ "+S.good+" / "+S.items.length]),
  H.h("p",{},[gained>0?"Шинэ од: ⭐ "+gained:"Энэ удаад шинэ од нэмэгдсэнгүй. Дахин оролдоод үзээрэй."])
 ];
 if(strong.length){
  kids.push(H.h("p",{class:"clever-head"},["Сайн хийсэн хэсэг"]));
  strong.forEach(function(s){kids.push(H.h("p",{class:"clever-skill"},[s.name+": "+s.good+" / "+s.total+" · "+skillInfo(s.id).good]));});
 }
 if(weak.length){
  kids.push(H.h("p",{class:"clever-head"},["Давтвал зохих хэсэг"]));
  weak.forEach(function(s){
   var lesson=(LESSON[S.grade]||{})[s.id]||"Тоо бодох";
   kids.push(H.h("p",{class:"clever-skill"},[s.name+": "+s.good+" / "+s.total+" · "+skillInfo(s.id).need]));
   kids.push(H.h("p",{class:"clever-advice"},["Зөвлөгөө: «"+lesson+"» хичээлээр давтаарай."]));
   kids.push(H.btn("ctrl","«"+lesson+"» хичээл рүү",function(){
    H.save("bn_grade",S.grade);
    var fn=H.practice(S.grade,lesson);
    if(typeof fn==="function")fn();
    else H.home();
   }));
  });
 }else{
  kids.push(H.h("p",{class:"feedback fb-ok"},["Бүх хэсэгт сайн ажиллалаа. Баяр хүргэе!"]));
 }
 kids.push(H.btn("ctrl primary","🔁 Дахин өгөх",function(){startQuiz(S.grade);}));
 kids.push(H.btn("ctrl","🏠 Нүүр",H.gradePicker));
 H.mount([H.top(true),H.h("div",{class:"card finish clever-result"},kids)]);
 if(S.good>0&&typeof H.confetti==="function")H.confetti();
}

function reportBlock(){
 var rec=loadResult();
 var box=H.h("div",{class:"card clever-report"});
 box.appendChild(H.h("p",{class:"msg"},["🧠 Бяцхан ухаантны сорил"]));
 if(!rec||!rec.latest){
  box.appendChild(H.h("p",{class:"sub"},["Одоогоор сорил өгөөгүй байна."]));
  box.appendChild(H.btn("ctrl","Сорил өгөх",openIntro));
  return box;
 }
 var latest=rec.latest;
 box.appendChild(H.h("p",{class:"msg"},[latest.grade+"-р анги · ⭐ "+latest.good+" / "+latest.total]));
 (latest.skills||[]).forEach(function(s){
  box.appendChild(H.h("p",{class:"place-skill-name"},[s.name+": "+s.good+" / "+s.total]));
 });
 box.appendChild(H.btn("ctrl","Сорил өгөх",openIntro));
 return box;
}

root.BN_CLEVER={entryButton:entryButton,openIntro:openIntro,reportBlock:reportBlock,startQuiz:startQuiz,questionsFor:questionsFor};
root.__cleverAns=function(){
 if(!live||!live.items[live.i])return null;
 return live.items[live.i].q.ans;
};

if(typeof H.refreshVisibleHome==="function")H.refreshVisibleHome();
})(typeof window!=="undefined"?window:typeof global!=="undefined"?global:null);
