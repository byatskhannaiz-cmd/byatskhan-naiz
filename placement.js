/* Түвшин тогтоох сорил. Нуусан: серверийн placement_test_enabled эсвэл ?preview=test. */
(function(){
"use strict";
var H=window.BN_HOST;
if(!H)return;

var LEVEL={good:"сайн",mid:"дундаж",need:"дасгал хэрэгтэй"};
var PRAISE=["Сайн байна! 🌟","Баярлалаа!","Чи хичээлээ! 💛","Дараагийнх руу орцгооё."];

function qstr(){try{return String(location.search||"");}catch(e){return "";}}
function previewOn(){return /[?&]preview=test(?:&|$)/.test(qstr());}
function flagOn(){var p=H.load("bn_pay",null);return !!(p&&typeof p==="object"&&p.placement_test_enabled===true);}
function visible(){return previewOn()||flagOn();}
function shot(){var m=/[?&]shot=([a-z0-9]+)(?:&|$)/.exec(qstr());return m?m[1]:"";}

function placeSpeak(text){
 text=String(text||"").trim();
 if(!text)return;
 if(typeof H.g1Speak==="function"&&text.length<=12&&!/\s/.test(text)){H.g1Speak(text);return;}
 try{
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window))return;
  var voices=window.speechSynthesis.getVoices(),voice=null,i;
  for(i=0;i<voices.length;i++){if(/^mn([_-]|$)/i.test(voices[i].lang)){voice=voices[i];break;}}
  if(!voice)return;
  window.speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);
  u.lang="mn-MN";u.voice=voice;u.rate=0.82;u.pitch=1;
  window.speechSynthesis.speak(u);
 }catch(e){}
}

function optsFrom(list,ans){
 var seen={},out=[];
 list.forEach(function(o){
  var v=o&&typeof o==="object"?o.v:o,l=o&&typeof o==="object"?o.l:String(o);
  var key=String(v);
  if(seen[key])return;
  seen[key]=1;out.push({v:v,l:String(l)});
 });
 if(!seen[String(ans)])out.unshift({v:ans,l:String(ans)});
 return H.shuffle(out);
}
function Q(skill,prompt,ans,choices,extra){
 extra=extra||{};
 return {
  skill:skill,
  prompt:prompt,
  story:extra.story||"",
  eq:extra.eq||"",
  vis:extra.vis||"",
  pic:extra.pic||"",
  speak:extra.speak||prompt,
  ans:ans,
  opts:optsFrom(choices,ans),
  txt:extra.txt!==false
 };
}
function fromQuiz(skill,item,speak){
 var st=item.stages[0];
 return Q(skill,st.q,st.ans,st.opts,{story:item.story||"",eq:item.eq||"",vis:item.vis||"",speak:speak||item.story||st.q,txt:!!st.txt});
}
function textQ(skill,passage,row){
 return Q(skill,row[0],row[1][0],row[1],{story:passage,speak:row[0],txt:true});
}
function rulePick(skill,ok,bad,prompt){
 return Q(skill,prompt||"Аль нь зөв бичигдсэн бэ?",ok,[ok].concat(bad),{txt:true,speak:prompt||"Аль нь зөв бичигдсэн бэ?"});
}
function fromEn(grade,topic,index){
 var item=H.content.EN_TOPICS[grade][topic].items[index];
 var st=item.stages[0];
 var q=Q("en",st.q,st.ans,st.opts,{txt:true,speak:st.q});
 q.en=true;
 q.say=item.say||st.ans;
 return q;
}

var SKILLS={
 1:[
  {id:"letters",name:"Үсэг таних",practice:"Үсэг нүдлэх"},
  {id:"read",name:"Үг таних",practice:"Үелэж унших"},
  {id:"count",name:"Тоолох",practice:"Тоо бодох"},
  {id:"math",name:"Нэмэх, хасах",practice:"Тоо бодох"}
 ],
 2:[
  {id:"read",name:"Уншиж ойлгох",practice:"Хурдан унших"},
  {id:"spell",name:"Зөв бичих",practice:"Зөв бичих дүрэм"},
  {id:"math",name:"Тоо бодох",practice:"Тоо бодох"},
  {id:"table",name:"Хүрд",practice:"Хүрд цээжлэх"}
 ],
 3:[
  {id:"read",name:"Уншиж ойлгох",practice:"Уншиж ойлгох"},
  {id:"spell",name:"Зөв бичих",practice:"Зөв бичих"},
  {id:"math",name:"Тоо бодох",practice:"Тоо бодох"},
  {id:"meas",name:"Хэмжих",practice:"Хэмжих"},
  {id:"en",name:"Англи хэл",practice:"Англи хэл"}
 ],
 4:[
  {id:"read",name:"Уншиж ойлгох",practice:"Уншиж ойлгох"},
  {id:"gram",name:"Үг зүй",practice:"Үг зүй"},
  {id:"spell",name:"Зөв бичих",practice:"Зөв бичих"},
  {id:"math",name:"Тоо бодох",practice:"Тоо бодох"},
  {id:"frac",name:"Бутархай",practice:"Бутархай"},
  {id:"en",name:"Англи хэл",practice:"Англи хэл"}
 ],
 5:[
  {id:"read",name:"Эх ойлгох",practice:"Эх задлан ойлгох"},
  {id:"mem",name:"Өгүүлбэрийн гишүүн",practice:"Өгүүлбэрийн гишүүн"},
  {id:"spell",name:"Зөв бичих",practice:"Зөв бичих"},
  {id:"math",name:"Тоо бодох",practice:"Тоо бодох"},
  {id:"frac",name:"Бутархай ба хувь",practice:"Бутархай ба аравтын бутархай"},
  {id:"en",name:"Англи хэл",practice:"Англи хэл"}
 ]
};

function bank(grade){
 var C=H.content,list=[],t,q;
 if(grade===1){
  list.push(Q("letters","Аль үсэг вэ?","а",["а","м","н"],{pic:"🔊",speak:"а",txt:true}));
  list.push(Q("letters","Аль үсэг вэ?","м",["м","л","о"],{pic:"🔊",speak:"м",txt:true}));
  list.push(Q("letters","Аль үсэг вэ?","о",["о","а","у"],{pic:"🔊",speak:"о",txt:true}));
  list.push(Q("read","Энэ юу вэ?","мал",["мал","ном","нар"],{pic:"🐑",speak:"мал",txt:true}));
  list.push(Q("read","Энэ юу вэ?","ном",["ном","гэр","сар"],{pic:"📖",speak:"ном",txt:true}));
  list.push(Q("read","Энэ юу вэ?","гэр",["гэр","мод","гал"],{pic:"🏠",speak:"гэр",txt:true}));
  list.push(Q("count","Хэд байна вэ?",3,[3,2,4,5],{pic:"🐑 🐑 🐑",speak:"Хэдэн хонь байна вэ?",txt:false}));
  list.push(Q("count","Хэд байна вэ?",4,[4,3,5,2],{pic:"🐐 🐐 🐐 🐐",speak:"Хэдэн ямаа байна вэ?",txt:false}));
  list.push(Q("count","Хэд байна вэ?",5,[5,4,6,3],{pic:"⭐ ⭐ ⭐ ⭐ ⭐",speak:"Хэдэн од байна вэ?",txt:false}));
  [0,3,6].forEach(function(i){
   var p=C.PROBLEMS[i],ans=H.answerOf(p);
   var vis=p.op==="+"?H.picGroup(p.kind,p.a,undefined,48)+'<span class="op">+</span>'+H.picGroup(p.kind,p.b,undefined,48):H.picGroup(p.kind,p.a,p.a-p.b,48);
   list.push(Q("math","Хэд вэ?",ans,H.optionsFor(ans),{story:p.story,vis:vis,speak:p.story,txt:false}));
  });
 }
 if(grade===2){
  t=C.G2_TEXTS[0];
  list.push(Q("read","Өглөө хэн адуугаа тууж ирсэн бэ?","Аав",["Аав","Ээж","Дүү"],{story:t.text.split(". ").slice(0,4).join(". ")+".",txt:true}));
  t=C.G2_TEXTS[1];
  list.push(Q("read","Хонь хургаа яаж дууддаг вэ?","Майлан",["Майлан","Мөөрөн","Буйлан"],{story:"Хонь хургаа майлан дууддаг. Ямаа ишгээ майлан дууддаг. Үнээ тугалаа мөөрөн дууддаг.",txt:true}));
  t=C.G2_TEXTS[4];
  list.push(Q("read","Бат юу хийсэн бэ?","Төөрсөн хургаа олсон",["Төөрсөн хургаа олсон","Хотод унтсан","Сургуульд явсан"],{story:"Нэг хурга бэлчээрт үлдсэн байв. Бат гар чийдэн барьж гарав. Тэр хургаа оллоо.",txt:true}));
  list.push(rulePick("spell","багшийн",["багшын","багшан"]));
  list.push(rulePick("spell","малын",["малийн","малан"]));
  list.push(rulePick("spell","морь",["мор","морьь"]));
  list.push(fromQuiz("math",H.gen.mkAdd2(27,6)));
  list.push(fromQuiz("math",H.gen.mkSub2(53,7)));
  list.push(Q("math","Нийт хэдэн хонь болов?",43,[43,42,44,33],{story:C.WP_M[0].story,speak:C.WP_M[0].story,txt:false}));
  list.push(fromQuiz("table",H.gen.mkCard(2,4,false)));
  list.push(fromQuiz("table",H.gen.mkCard(5,3,false)));
  list.push(fromQuiz("table",H.gen.mkCard(10,6,false)));
 }
 if(grade===3){
  t=C.G3_TEXTS[0];
  list.push(textQ("read",t.s.join(" "),t.q[0]));
  t=C.G3_TEXTS[2];
  list.push(textQ("read",t.s.join(" "),t.q[0]));
  t=C.G3_TEXTS[3];
  list.push(textQ("read",t.s.join(" "),t.q[0]));
  list.push(rulePick("spell","номоос",["номаас","номээс"],"«ном» үгэнд аль дагавар зөв бэ?"));
  list.push(rulePick("spell","гэрээс",["гэраас","гэрөөс"],"«гэр» үгэнд аль дагавар зөв бэ?"));
  list.push(rulePick("spell","хаалга",["халга","хааалга"]));
  list.push(fromQuiz("math",H.gen.mkColAdd(247,135)));
  list.push(fromQuiz("math",H.gen.mkColSub(645,318)));
  list.push(Q("math","Хашаа бүрт хэдэн хурга вэ?",6,[6,5,7,4],{story:C.G3_DIV[0].story,speak:C.G3_DIV[0].story,txt:false}));
  list.push(fromQuiz("meas",H.gen.mkClock(3,0)));
  list.push(fromQuiz("meas",H.gen.mkClock(6,30)));
  list.push(Q("meas","2 м хэдэн см вэ?",200,[200,20,2],{eq:"2 м = ? см",speak:"Хоёр метр хэдэн сантиметр вэ?",txt:false}));
  list.push(fromEn(3,"hello",0));
  list.push(fromEn(3,"animal",0));
  list.push(fromEn(3,"color",0));
 }
 if(grade===4){
  t=C.G4_TEXTS[0];
  list.push(textQ("read",t.s.slice(0,6).join(" "),t.q[0]));
  t=C.G4_TEXTS[1];
  list.push(textQ("read",t.s.slice(0,5).join(" "),t.q[0]));
  t=C.G4_TEXTS[2];
  list.push(textQ("read",t.s.slice(0,7).join(" "),t.q[0]));
  list.push(Q("gram","«морь» аль нь вэ?","Нэр үг",["Нэр үг","Үйл үг","Тэмдэг нэр"],{story:"Хурдан морь давхив.",txt:true}));
  list.push(Q("gram","«уншив» аль нь вэ?","Үйл үг",["Нэр үг","Үйл үг","Тэмдэг нэр"],{story:"Ээж ном уншив.",txt:true}));
  list.push(Q("gram","«цагаан» аль нь вэ?","Тэмдэг нэр",["Нэр үг","Үйл үг","Тэмдэг нэр"],{story:"Цагаан хонь өвс идэв.",txt:true}));
  list.push(rulePick("spell","хотын",["хотийн","хотн"],"«хот» + харьяалах. Аль нь зөв бэ?"));
  list.push(rulePick("spell","гэрийн",["гэрын","гэрн"],"«гэр» + харьяалах. Аль нь зөв бэ?"));
  list.push(rulePick("spell","нохойн",["нохойын","нохойийн"],"«нохой» + харьяалах. Аль нь зөв бэ?"));
  list.push(fromQuiz("math",H.gen.mkAdd4(2456,1378)));
  list.push(fromQuiz("math",H.gen.mkSub4(5032,2716)));
  list.push(fromQuiz("math",H.gen.mkMul(24,3)));
  list.push(fromQuiz("frac",H.gen.mkFracPic("Ээж нэг бинийг 2 хүүхдэд тэнцүү хуваав. Нэг хүүхдэд хэд ногдох вэ?",H.gen.pieSvg(2,1),"1/2",["1/3","1/4"],2,1,"Бин")));
  list.push(fromQuiz("frac",H.gen.mkFracPic("Нэг урт ааруулыг 4 дүүдээ тэнцүү хуваав. Нэг дүүд хэд ногдох вэ?",H.gen.barSvg(4,1),"1/4",["1/2","1/3"],4,1,"Ааруул")));
  list.push(Q("frac","6 хурганы ½ нь цагаан. Хэдэн цагаан хурга байна?",3,[3,2,6,4],{story:"6 хурганы ½ нь цагаан. Хэдэн цагаан хурга байна?",speak:"Зургаан хурганы хагас нь цагаан. Хэдэн цагаан хурга байна?",txt:false}));
  list.push(fromEn(4,"family",0));
  list.push(fromEn(4,"school",0));
  list.push(fromEn(4,"sentence",0));
 }
 if(grade===5){
  t=C.G5_TEXTS[0];
  list.push(textQ("read",t.s.slice(0,8).join(" "),t.q[0]));
  t=C.G5_TEXTS[1];
  list.push(textQ("read",t.s.slice(0,6).join(" "),t.q[0]));
  t=C.G5_TEXTS[0];
  list.push(textQ("read",t.s.join(" "),t.q[1]));
  list.push(Q("mem","«Хэн морио уналаа?» — аль үг вэ?","Бат",["Бат","морио","уналаа"],{story:"Бат морио уналаа.",txt:true}));
  list.push(Q("mem","«Юу хийв?» — аль үг вэ?","уналаа",["Бат","морио","уналаа"],{story:"Бат морио уналаа.",txt:true}));
  list.push(Q("mem","«Ямар хонь?» — аль үг вэ?","Цагаан",["Цагаан","хонь","бэлчинэ"],{story:"Цагаан хонь бэлчээрт бэлчинэ.",txt:true}));
  list.push(rulePick("spell","ээж минь",["ээжминь"],"«ээж» + минь. Аль нь зөв бэ?"));
  list.push(rulePick("spell","номоо",["номаа","номээ"],"«ном» + өөрийн. Аль нь зөв бэ?"));
  list.push(rulePick("spell","бэ",["вэ"],"Чиний нэр хэн __?"));
  list.push(Q("math","8 + 2 × (7 − 3) хэд вэ?",16,[16,40,18,24],{eq:"8 + 2 × (7 − 3) = ?",speak:"Найм нэмэх хоёр үржих нь долоо хасах гурав. Хариу хэд вэ?",txt:false}));
  list.push(fromQuiz("math",H.gen.mkMul(34,6)));
  list.push(Q("math","756 ÷ 3 хэд вэ?",252,[252,253,250,272],{eq:"756 ÷ 3 = ?",txt:false}));
  list.push(fromQuiz("frac",H.gen.mkFracPic("Будсан хэсэг аль бутархай вэ?",H.gen.pieSvg(4,3),"3/4",["1/4","1/2"],4,3,"Бин")));
  q=C.G5_PCT[0];
  list.push(fromQuiz("frac",q));
  list.push(Q("frac","Хагас нь аль аравтын бутархай вэ?","0,5",["0,5","5,0","0,05"],{txt:true}));
  list.push(fromEn(5,"present",0));
  list.push(fromEn(5,"question",0));
  list.push(fromEn(5,"read",0));
 }
 return list;
}

function levelOf(correct,total){
 if(!total)return "need";
 if(correct===total)return "good";
 if(correct/total>=0.5)return "mid";
 return "need";
}
function loadResult(){var r=H.load("bn_place",null);return r&&typeof r==="object"?r:null;}
function saveResult(rec){
 var prev=loadResult();
 if(prev&&prev.latest)rec.previous=prev.latest;
 else if(prev&&prev.grade)rec.previous={grade:prev.grade,at:prev.at,skills:prev.skills};
 H.save("bn_place",rec);
}

function trackPlace(kind,grade,title){
 if(previewOn()||H.bnIsAdmin())return;
 H.trackEvent(kind,{grade:grade,subject:"placement",lesson_id:"placement-test",lesson_title:title});
}

function entryButton(){
 if(!visible())return null;
 var label=previewOn()&&!flagOn()?"🎯 Түвшинээ шалгаарай · урьдчилан үзэх":"🎯 Түвшинээ шалгаарай";
 return H.btn("welcome-btn place-entry",label,function(){openIntro();});
}

function openIntro(){
 if(!visible()){H.gradePicker();return;}
 var cur=H.starGrade()||1;
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🎯 Түвшин тогтоох сорил"])];
 if(previewOn()&&!flagOn())nodes.push(H.h("p",{class:"place-preview"},["Урьдчилан үзэж байна. Энгийн хэрэглэгчид энэ сорилыг хараахан харахгүй."]));
 nodes.push(H.h("p",{class:"sub"},["Богино сорил. Цаг хэмжихгүй. Алдсан ч зүгээр."]));
 nodes.push(H.h("p",{class:"msg"},["Ангиа сонгоод эхлээрэй. Одоогийн анги: "+cur+"-р анги."]));
 var grid=H.h("div",{class:"place-grades"});
 [1,2,3,4,5].forEach(function(g){
  grid.appendChild(H.btn("menu-btn c-"+["blue","green","orange","pink","purple"][g-1],g+"-р анги",function(){startTest(g);}));
 });
 nodes.push(grid);
 nodes.push(H.bk("◀ Нүүр",H.gradePicker));
 H.mount(nodes);
 var s=shot();
 if(s==="g1")startTest(1);
 else if(s==="g4")startTest(4);
 else if(s==="en3")startTest(3,12);
 else if(s==="en4")startTest(4,15);
 else if(s==="result")showSavedOrDemo();
}

function startTest(grade,skip){
 if(!visible()){H.gradePicker();return;}
 H.save("bn_grade",grade);
 var items=bank(grade);
 var S={grade:grade,i:skip||0,items:items,answers:[]};
 trackPlace("lesson_open",grade,"Түвшин тогтоох сорил");
 drawQ(S);
}

function drawQ(S){
 if(S.i>=S.items.length){finishTest(S);return;}
 var it=S.items[S.i],g=S.grade;
 var skill=(SKILLS[g]||[]).filter(function(s){return s.id===it.skill;})[0];
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🎯 Түвшин тогтоох сорил"])];
 nodes.push(H.h("p",{class:"counter",style:"text-align:center"},[(skill?skill.name+" · ":"")+(S.i+1)+" / "+S.items.length]));
 var cardKids=[];
 if(it.pic)cardKids.push(H.h("div",{class:"place-pic","aria-hidden":"true"},[it.pic]));
 if(it.story)cardKids.push(H.h("div",{class:"story hw-story"},[it.story]));
 if(it.eq)cardKids.push(H.h("div",{class:"hw-eq"},[it.eq]));
 if(it.vis)cardKids.push(H.h("div",{class:"hw-vis",html:it.vis}));
 cardKids.push(H.h("div",{class:"msg"},[it.prompt]));
 cardKids.push(H.btn("ctrl place-listen","🔊 Сонсох",function(){if(it.en&&H.enSpeak)H.enSpeak(it.say||it.speak);else placeSpeak(it.speak);}));
 var answers=H.h("div",{class:"answers place-answers"});
 it.opts.forEach(function(o,i){
  var b=H.h("button",{class:"ans"+(it.txt?" txt":""),style:H.toneStyle(H.KID_ORDER[(i+1)%H.KID_ORDER.length]),"aria-label":"Хариу "+o.l,onclick:function(){pick(S,o.v);}},[o.l]);
  answers.appendChild(b);
 });
 cardKids.push(answers);
 cardKids.push(H.h("div",{class:"feedback"},["Хариугаа сонгоорой. Цаг байхгүй."]));
 nodes.push(H.h("div",{class:"card",style:"margin-top:10px"},cardKids));
 nodes.push(H.bk("◀ Болих",openIntro));
 H.mount(nodes);
 if(g===1)setTimeout(function(){placeSpeak(it.speak);},250);
 else if(it.en&&H.enSpeak)setTimeout(function(){H.enSpeak(it.say);},250);
}

function pick(S,v){
 var it=S.items[S.i];
 S.answers.push({skill:it.skill,ok:String(v)===String(it.ans)});
 var ok=String(v)===String(it.ans);
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["🎯 Түвшин тогтоох сорил"])];
 nodes.push(H.h("div",{class:"card finish"},[
  H.h("div",{class:"trophy"},[ok?"🌟":"💛"]),
  H.h("h2",{},[ok?"Тийм ээ!":"Баярлалаа!"]),
  H.h("p",{},[PRAISE[S.i%PRAISE.length]]),
  H.btn("ctrl primary",S.i===S.items.length-1?"Дүнг харах":"Дараагийнх ▶",function(){S.i++;drawQ(S);})
 ]));
 H.mount(nodes);
}

function finishTest(S){
 var skills=SKILLS[S.grade].map(function(sk){
  var rows=S.answers.filter(function(a){return a.skill===sk.id;});
  var correct=rows.filter(function(a){return a.ok;}).length;
  return {id:sk.id,name:sk.name,practice:sk.practice,correct:correct,total:rows.length,level:levelOf(correct,rows.length)};
 });
 var rec={latest:{grade:S.grade,at:Date.now(),skills:skills,n:S.items.length}};
 saveResult(rec);
 var summary=skills.map(function(s){return s.id+":"+s.level;}).join(",");
 trackPlace("exercise_complete",S.grade,summary.slice(0,200));
 showResult(loadResult());
}

function fmtWhen(at){
 var d=new Date(at);if(isNaN(d))return "";
 function p(n){return (n<10?"0":"")+n;}
 return d.getFullYear()+"."+p(d.getMonth()+1)+"."+p(d.getDate());
}

function skillRows(latest,previous){
 var box=H.h("div",{class:"place-skills"});
 (latest.skills||[]).forEach(function(sk){
  var prev=null;
  if(previous&&previous.grade===latest.grade){
   (previous.skills||[]).forEach(function(p){if(p.id===sk.id)prev=p;});
  }
  var line=sk.name+" · "+(LEVEL[sk.level]||sk.level)+" · "+sk.correct+" / "+sk.total;
  if(prev)line+=" · өмнө нь "+(LEVEL[prev.level]||prev.level);
  var row=H.h("div",{class:"place-skill place-"+sk.level},[H.h("p",{class:"place-skill-name"},[line])]);
  if(sk.level!=="good"){
   row.appendChild(H.btn("ctrl place-practice","Дасгал хийх: "+sk.practice,function(){openPractice(latest.grade,sk.id);}));
  }
  box.appendChild(row);
 });
 return box;
}

function showResult(rec){
 rec=rec||loadResult();
 if(!rec||!rec.latest){openIntro();return;}
 var latest=rec.latest;
 var nodes=[H.top(true),H.h("h2",{class:"screen-title"},["📊 Эцэг эхэд · сорилын дүн"])];
 nodes.push(H.h("p",{class:"msg"},[H.kidLabel(H.activeChild())+" · "+latest.grade+"-р анги · "+fmtWhen(latest.at)]));
 nodes.push(H.h("p",{class:"sub"},["Энэ бол оноо биш. Аль чадвар сайн, алинд нь дасгал хэрэгтэйг харуулна."]));
 nodes.push(skillRows(latest,rec.previous));
 if(rec.previous)nodes.push(H.h("p",{class:"msg"},["Өмнөх сорил: "+rec.previous.grade+"-р анги · "+fmtWhen(rec.previous.at)]));
 nodes.push(H.h("div",{class:"ctrls"},[
  H.btn("ctrl primary","🔁 Дахин өгөх",function(){startTest(latest.grade);}),
  H.btn("ctrl","🏠 Нүүр",H.gradePicker)
 ]));
 H.mount(nodes);
}

function showSavedOrDemo(){
 var rec=loadResult();
 if(rec&&rec.latest){showResult(rec);return;}
 var demo={latest:{grade:4,at:Date.now(),n:18,skills:[
  {id:"read",name:"Уншиж ойлгох",practice:"Уншиж ойлгох",correct:3,total:3,level:"good"},
  {id:"gram",name:"Үг зүй",practice:"Үг зүй",correct:2,total:3,level:"mid"},
  {id:"spell",name:"Зөв бичих",practice:"Зөв бичих",correct:1,total:3,level:"need"},
  {id:"math",name:"Тоо бодох",practice:"Тоо бодох",correct:2,total:3,level:"mid"},
  {id:"frac",name:"Бутархай",practice:"Бутархай",correct:3,total:3,level:"good"},
  {id:"en",name:"Англи хэл",practice:"Англи хэл",correct:2,total:3,level:"mid"}
 ]}};
 showResult(demo);
}

function openPractice(grade,skillId){
 var sk=(SKILLS[grade]||[]).filter(function(s){return s.id===skillId;})[0];
 if(!sk){H.home();return;}
 H.save("bn_grade",grade);
 var fn=H.practice(grade,sk.practice);
 if(typeof fn==="function")fn();
 else H.home();
}

function reportBlock(){
 if(!visible())return null;
 var rec=loadResult();
 var box=H.h("div",{class:"card place-report"});
 box.appendChild(H.h("p",{class:"msg"},["🎯 Түвшин тогтоох сорил"]));
 if(!rec||!rec.latest){
  box.appendChild(H.h("p",{class:"sub"},["Одоогоор сорил өгөөгүй байна."]));
  box.appendChild(H.btn("ctrl","Сорил өгөх",openIntro));
  return box;
 }
 var latest=rec.latest;
 box.appendChild(H.h("p",{class:"msg"},[latest.grade+"-р анги · "+fmtWhen(latest.at)]));
 (latest.skills||[]).forEach(function(sk){
  box.appendChild(H.h("p",{class:"place-skill-name"},[sk.name+": "+(LEVEL[sk.level]||sk.level)]));
 });
 if(rec.previous)box.appendChild(H.h("p",{class:"sub"},["Өмнөх: "+rec.previous.grade+"-р анги · "+fmtWhen(rec.previous.at)]));
 box.appendChild(H.btn("ctrl","Дэлгэрэнгүй дүн",function(){showResult(rec);}));
 return box;
}

window.BN_PLACE={visible:visible,previewOn:previewOn,flagOn:flagOn,entryButton:entryButton,openIntro:openIntro,reportBlock:reportBlock,bankSize:function(g){return bank(g).length;},skills:SKILLS};

if(/[?&]admin=1(?:&|$)/.test(qstr())){/* admin page stays in charge */}
else if(previewOn()&&shot())openIntro();
else if(typeof H.refreshVisibleHome==="function"&&visible())H.refreshVisibleHome();
})();
