(function(){
"use strict";
var KID={blue:{bg:"#DCEBFF",ink:"#12478F",line:"#3B82F6"},yellow:{bg:"#FFF1BF",ink:"#6B4A00",line:"#E0A800"},green:{bg:"#DCF5E3",ink:"#17603A",line:"#34A36A"},pink:{bg:"#FFE0EC",ink:"#9C2456",line:"#E0608F"},purple:{bg:"#EAE2FF",ink:"#4E2F9E",line:"#8B6BE0"},orange:{bg:"#FFE6D1",ink:"#8A3E08",line:"#F08A3C"}};
var KID_ORDER=["blue","yellow","green","pink","purple","orange"];
var READ_GROUPS=[
{title:"1-р долоо хоног · А, Н, М, Л, О",words:[["ам"],["мал"],["ном"],["он"],["а","на"],["о","лон"]]},
{title:"2-р долоо хоног · Э, У, Ж, В, Т",words:[["ээж"],["аав"],["ус"],["тал"],["тэ","мээ"],["у","наа"]]},
{title:"3-р долоо хоног · Б, Д, Р, Х, Г",words:[["гэр"],["нар"],["мод"],["бо","роо"],["а","дуу"],["а","мар"]]},
{title:"4-р долоо хоног · С, И, Я, Ө, Ү, Ь",words:[["хонь"],["морь"],["я","маа"],["ү","хэр"],["ө","вөл"],["а","лим"]]}
];
var PROBLEMS=[
{kind:"sheep",a:3,op:"+",b:2,story:"Хотонд 3 хонь байлаа. Дахиад 2 хонь ирлээ. Хотонд хэдэн хонь болов?",hint2:"3-аас эхэлж, цааш хоёр тоолоод үз."},
{kind:"shagai",a:4,op:"+",b:3,story:"Бат 4 шагай, дүү нь 3 шагай авчирлаа. Хамтдаа хэдэн шагай вэ?",hint2:"4-өөс эхэлж, цааш гурав тоолоод үз."},
{kind:"stone",a:6,op:"+",b:5,story:"Гэрийн хажууд 6 чулуу, дахиад 5 чулуу байв. Нийт хэдэн чулуу вэ?",hint2:"6-д 4 нэмбэл 10 болно. 5-аас 4-ийг авсны дараа үлдсэнийг 10-д нэм."},
{kind:"goat",a:8,op:"+",b:4,story:"Бэлчээрт 8 ямаа байлаа. 4 ямаа дахиад ирэв. Хэдэн ямаа болов?",hint2:"8-д 2 нэмбэл 10 болно. 4-ийг 2 ба 2 гэж хуваагаад үз."},
{kind:"sheep",a:9,op:"+",b:6,story:"Хашаанд 9 хонь байв. 6 хонь нэмэгдэв. Хэдэн хонь болов?",hint2:"9-д 1 нэмбэл 10 болно. 6-аас 1-ийг авсны дараа үлдсэнийг 10-д нэм."},
{kind:"shagai",a:7,op:"+",b:7,story:"Нэг гарт 7 шагай, нөгөө гарт 7 шагай байна. Нийт хэдэн шагай вэ?",hint2:"Хоёр ижил тоо нэмэхийг давхар гэнэ. 5 + 5 = 10 гэдгээс эхлээд бод."},
{kind:"sheep",a:7,op:"−",b:3,story:"Хотонд 7 хонь байв. 3 нь бэлчээрт гарав. Хэдэн хонь үлдэв?",hint2:"Бүдэг зургийг хассан. Үлдсэн тод зургийг тоолоод үз."},
{kind:"shagai",a:10,op:"−",b:4,story:"10 шагайгаас 4-ийг нь найздаа өглөө. Хэдэн шагай үлдэв?",hint2:"10-аас эхэлж нэг нэгээр хойш тоол: 9, 8 ..."},
{kind:"goat",a:12,op:"−",b:5,story:"Хашаанд 12 ямаа байв. 5 нь гарч явав. Хэдэн ямаа үлдэв?",hint2:"12-оос 2-ыг хасвал 10 болно. 5-аас 2-ыг авсны дараа үлдсэнийг 10-аас хас."},
{kind:"stone",a:15,op:"−",b:8,story:"15 чулуунаас 8-ыг нь авав. Хэдэн чулуу үлдэв?",hint2:"15-аас 5-ыг хасвал 10 болно. 8-аас 5-ыг авсны дараа үлдсэнийг 10-аас хас."}
];
function answerOf(p){return p.op==="+"?p.a+p.b:p.a-p.b;}
function optionsFor(ans){var c=[ans-1,ans+1,ans+2,ans-2].filter(function(n){return n>=0&&n<=20&&n!==ans;});return shuffle([ans].concat(shuffle(c).slice(0,3)));}

/* ---------- storage ---------- */
function load(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var best=load("bn_best",0);
function starGrade(){var g=Number(load("bn_grade",0));return g>=1&&g<=5&&Number.isInteger(g)?g:0;}
function trophyBook(g){var b=load("bn_trophies_g"+g,{});return b&&typeof b==="object"&&!Array.isArray(b)?b:{};}
function gradeTrophies(g){return Object.keys(trophyBook(g)).length;}
function allTrophies(){var n=0;for(var g=1;g<=5;g++)n+=gradeTrophies(g);return n;}
function earnTrophy(key,complete){if(!complete)return false;var g=starGrade();if(!g)return false;var b=trophyBook(g);if(!Object.prototype.hasOwnProperty.call(b,key)){b[key]=true;save("bn_trophies_g"+g,b);}return true;}
function gradeStars(g){return Math.max(0,Number(load("bn_stars_g"+g,0))||0);}
function allStars(){var n=Math.max(0,Number(load("bn_stars",0))||0);for(var g=1;g<=5;g++)n+=gradeStars(g);return n;}
function addStars(n){var g=starGrade();if(!g)return;var total=gradeStars(g)+n;save("bn_stars_g"+g,total);var el=document.getElementById("starTotal");if(el){el.textContent=total;el.parentNode.classList.remove("bump");void el.parentNode.offsetWidth;el.parentNode.classList.add("bump");}}

/* ---------- helpers ---------- */
var app=document.getElementById("app");
var timerId=null;
var rdAnim=0;
var rdSession=0;
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function stopReadChrome(){
 rdSession++;
 if(rdAnim){cancelAnimationFrame(rdAnim);rdAnim=0;}
 document.body.classList.remove("rd-timing");
}
function h(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==="class")e.className=attrs[k];else if(k==="html")e.innerHTML=attrs[k];else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),attrs[k]);else if(k==="style")e.setAttribute("style",attrs[k]);else e.setAttribute(k,attrs[k]);}
 (kids||[]).forEach(function(c){if(c==null)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c);});return e;}
function top(withHome,allGrades){
 var bar=h("div",{class:"topbar"}),g=starGrade();
 bar.appendChild(withHome?h("button",{class:"home-btn",onclick:home},["🏠 Нүүр"]):h("span"));
 bar.appendChild(h("div",{class:"stars"},[(allGrades||!g?"Нийт":" "+g+"-р анги")+" ⭐ ",h("span",{id:"starTotal"},[String(allGrades||!g?allStars():gradeStars(g))]),h("span",{style:"margin-left:8px;white-space:nowrap","aria-label":"Цомын тоо"},["🏆 "+(allGrades||!g?allTrophies():gradeTrophies(g))])]));
 if(!withHome)return h("div",{},[bar,accessPill()]);
 return bar;
}
var preserveActionScroll=false;
document.addEventListener("click",function(e){
 var button=e.target.closest&&e.target.closest("button");
 if(!button||!app.contains(button))return;
 var label=(button.textContent||"").trim();
 if(/Шалгах|Дуусгах|Дууслаа|Дууссан|Боллоо|Дараагийнх/.test(label)){
  preserveActionScroll=true;
  Promise.resolve().then(function(){preserveActionScroll=false;});
 }
},true);
var bnRootHome=false;
function mount(nodes){
 bnRootHome=false;
 if(typeof recStopAll==="function"){try{recStopAll();}catch(e){}}
 if(typeof bnNewDictStop==="function"){try{bnNewDictStop();}catch(e){}}
 var y=window.scrollY||0;
 var previous=app.querySelector(".screen-title");
 var next=nodes.find(function(n){return n&&n.classList&&n.classList.contains("screen-title");});
 var keep=preserveActionScroll||!!(previous&&next&&previous.textContent===next.textContent&&!app.querySelector(".big-menu"));
 var bar=nodes.find(function(n){return n&&n.classList&&n.classList.contains("topbar");});
 var back=nodes.find(function(n){return n&&typeof n.bnBack==="function";});
 if(bar&&back){
  var homeButton=bar.querySelector(".home-btn");
  if(homeButton){
   var nav=h("div",{style:"display:flex;flex-direction:column;align-items:flex-start;gap:6px;flex-shrink:0"});
   bar.replaceChild(nav,homeButton);nav.appendChild(homeButton);
   nav.appendChild(h("button",{class:"home-btn",style:"min-height:44px;min-width:48px;padding:6px 12px","aria-label":"Өмнөх цэс рүү буцах",onclick:back.bnBack},["← Буцах"]));
   nodes=nodes.filter(function(n){return n!==back;});
  }
 }
 g2StopSpeech();stopTimer();stopReadChrome();app.innerHTML="";nodes.forEach(function(n){if(n)app.appendChild(n);});
 var max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
 window.scrollTo({top:keep?Math.min(y,max):0,left:0,behavior:"instant"});
}
function toneStyle(c){var k=KID[c];return "background:"+k.bg+";color:"+k.ink+";border-color:"+k.line+";--line:"+k.line+";--glow:"+k.line+"55";}
function confetti(){
 var box=document.getElementById("confetti");var em=["🎉","⭐","✨","🎈","🌟","🐑"];
 for(var i=0;i<26;i++){var s=document.createElement("span");s.className="piece";s.textContent=em[i%em.length];
  s.style.left=(Math.random()*100)+"vw";s.style.setProperty("--dx",((Math.random()-.5)*160)+"px");s.style.setProperty("--rot",((Math.random()-.5)*720)+"deg");
  s.style.animationDelay=(Math.random()*.4)+"s";s.style.fontSize=(22+Math.random()*22)+"px";box.appendChild(s);
  (function(x){setTimeout(function(){if(x.parentNode)x.parentNode.removeChild(x);},2600);})(s);}
}

/* ---------- pictures ---------- */
function svgFor(kind,gone){
 var inner="";
 if(kind==="sheep")inner='<g transform="translate(3 2)"><line x1="14" y1="34" x2="14" y2="48" stroke="#4A4A4A" stroke-width="3" stroke-linecap="round"/><line x1="34" y1="34" x2="34" y2="48" stroke="#4A4A4A" stroke-width="3" stroke-linecap="round"/><ellipse cx="24" cy="26" rx="22" ry="15" fill="#fff" stroke="#6B6B6B" stroke-width="2"/><circle cx="12" cy="16" r="7" fill="#fff" stroke="#6B6B6B" stroke-width="2"/><circle cx="34" cy="14" r="7" fill="#fff" stroke="#6B6B6B" stroke-width="2"/><ellipse cx="45" cy="24" rx="9" ry="10" fill="#3B3B3B"/><ellipse cx="40" cy="15" rx="5" ry="3" fill="#3B3B3B"/><circle cx="47" cy="22" r="1.6" fill="#fff"/></g>';
 if(kind==="stone")inner='<ellipse cx="25" cy="28" rx="20" ry="15" fill="#B9BEC7" stroke="#6E7681" stroke-width="2"/>';
 if(kind==="shagai")inner='<g transform="translate(3 0)"><rect x="6" y="8" width="34" height="36" rx="12" fill="#F3E3C3" stroke="#A8844A" stroke-width="2"/><circle cx="16" cy="20" r="5" fill="#FFF8EA" stroke="#A8844A" stroke-width="1.5"/><circle cx="30" cy="20" r="5" fill="#FFF8EA" stroke="#A8844A" stroke-width="1.5"/><circle cx="16" cy="33" r="5" fill="#FFF8EA" stroke="#A8844A" stroke-width="1.5"/><circle cx="30" cy="33" r="5" fill="#FFF8EA" stroke="#A8844A" stroke-width="1.5"/></g>';
 if(kind==="goat")inner='<g transform="translate(3 2)"><line x1="10" y1="34" x2="10" y2="48" stroke="#5B4524" stroke-width="3" stroke-linecap="round"/><line x1="30" y1="34" x2="30" y2="48" stroke="#5B4524" stroke-width="3" stroke-linecap="round"/><ellipse cx="21" cy="28" rx="20" ry="12" fill="#D8B98A" stroke="#7A5A2E" stroke-width="2"/><ellipse cx="42" cy="20" rx="8" ry="9" fill="#D8B98A" stroke="#7A5A2E" stroke-width="2"/><path d="M39 12 Q35 2 41 3" fill="none" stroke="#5B4524" stroke-width="2.5" stroke-linecap="round"/><path d="M45 12 Q49 3 52 6" fill="none" stroke="#5B4524" stroke-width="2.5" stroke-linecap="round"/><path d="M44 28 L46 35 L42 29" fill="#7A5A2E" stroke="#7A5A2E" stroke-width="1.5"/><circle cx="44" cy="18" r="1.8" fill="#3B3B3B"/></g>';
 var cross=gone?'<line x1="8" y1="6" x2="48" y2="46" stroke="#555" stroke-width="4" stroke-linecap="round"/>':"";
 return '<svg viewBox="0 0 56 52" width="@W" height="@H" opacity="'+(gone?0.28:1)+'">'+inner+cross+'</svg>';
}
function picGroup(kind,n,fadedFrom,sz){
 var out='<span class="pg" style="max-width:'+(5*(sz+4))+'px">';
 for(var i=0;i<n;i++){var gone=fadedFrom!==undefined&&i>=fadedFrom;out+=svgFor(kind,gone).replace("@W",sz).replace("@H",Math.round(sz*52/56));}
 return out+"</span>";
}


/* ---------- subject split (V14 bnSubjectMenu) ----------
   Inside a grade the child first sees two big buttons, then only that subject's lessons.
   SUBJECT_GROUPS matches V14 and includes later sections. Unmapped lessons stay reachable. */
var SUBJECT_GROUPS={
 1:{mn:["Үсэг нүдлэх","Үсэг, үе цээжээр бичих","Үг цээжээр бичих","Цээж бичиг","Үелэж унших","Таван хошуу мал"],math:["Тоо бодох","1 минутын сорил","Даалгавар"]},
 2:{mn:["Хурдан унших","Гол, нуур","Цээж бичиг","Зөв бичих дүрэм"],math:["Тоо бодох","Хүрд цээжлэх","Даалгавар"]},
 3:{mn:["Уншиж ойлгох","Цээж бичиг","Гол, нуур","Өгүүлбэр зохиох","Үгийн бүтэц","Зөв бичих"],math:["Тоо бодох","Хүрд цээжлэх","Хэмжих","Даалгавар"]},
 4:{mn:["Уншиж ойлгох","Цээж бичиг","Ан амьтан","Зохион бичлэг","Үг зүй","Зөв бичих","Зүйр цэцэн үг"],math:["Тоо бодох","Бутархай","Дүрс, хэмжээ","Хүрд хурдны сорил","Даалгавар"]},
 5:{mn:["Эх задлан ойлгох","Ан амьтан","Эх зохиох","Өгүүлбэрийн гишүүн","Зөв бичих","Цээж бичиг"],math:["Тоо бодох","Бутархай","Хувь","Талбай, эзлэхүүн","Даалгавар"]}
};
var bnSubjectGrade=0;
var bnSubjectType="";
function bnLessonSubject(grade,label){
 var g=SUBJECT_GROUPS[grade],t=String(label||"");
 function hit(list){for(var i=0;i<list.length;i++){if(t.indexOf(list[i])>=0)return true;}return false;}
 if(g){
  if(hit(g.mn))return "mn";
  if(hit(g.math))return "math";
 }
 if(/Тоо бодох|Хүрд|сорил|Даалгавар|Бутархай|Хувь|Талбай|Хэмжих|ахуйн бодлого|Математик/.test(t))return "math";
 return "mn";
}
function subjectMenu(grade,items,render){
 if(bnSubjectGrade!==grade){bnSubjectGrade=grade;bnSubjectType="";}
 var lessons=[],tail=[];
 items.forEach(function(b){
  if(b&&b.classList&&b.classList.contains("menu-btn"))lessons.push(b);
  else{if(b&&b.classList)b.classList.add("menu-foot");tail.push(b);}
 });
 function selectSubject(type){bnSubjectType=type;render();}
 if(!bnSubjectType){
  var choice=[
   btn("menu-btn c-blue","📚 Монгол хэл",function(){selectSubject("mn");}),
   btn("menu-btn c-green","🧮 Математик",function(){selectSubject("math");})
  ];
  tail.forEach(function(b){choice.push(b);});
  return h("div",{class:"big-menu subject-choice"},choice);
 }
 var want=bnSubjectType==="math"?"math":"mn";
 var list=lessons.filter(function(b){return bnLessonSubject(grade,b.textContent)===want;});
 list.unshift(h("h2",{class:"screen-title subject-head"},[want==="math"?"🧮 Математик":"📚 Монгол хэл"]));
 list.push(h("button",{class:"ctrl menu-foot","aria-label":"Өмнөх цэс рүү буцах",onclick:function(){selectSubject("");}},["← Хичээл сонгох"]));
 tail.forEach(function(b){list.push(b);});
 return h("div",{class:"big-menu subject-menu"},list);
}

var BN_G1_DICT = [{"audio":"g1-sentence-01.mp3","id":1,"text":"Нар мандав."},{"audio":"g1-sentence-02.mp3","id":2,"text":"Цас оров."},{"audio":"g1-sentence-03.mp3","id":3,"text":"Би сурна."},{"audio":"g1-sentence-04.mp3","id":4,"text":"Ээж цай чанав."},{"audio":"g1-sentence-05.mp3","id":5,"text":"Аав ном уншив."},{"audio":"g1-sentence-06.mp3","id":6,"text":"Дүү сүү уув."},{"audio":"g1-sentence-07.mp3","id":7,"text":"Хурга майлав."},{"audio":"g1-sentence-08.mp3","id":8,"text":"Ишиг тоглов."},{"audio":"g1-sentence-09.mp3","id":9,"text":"Бороо зүсэрнэ."},{"audio":"g1-sentence-10.mp3","id":10,"text":"Шувуу нисэв."},{"audio":"g1-sentence-11.mp3","id":11,"text":"Би шинэ ном авлаа."},{"audio":"g1-sentence-12.mp3","id":12,"text":"Эгч сайхан зураг зурав."},{"audio":"g1-sentence-13.mp3","id":13,"text":"Дүү улаан бөмбөгөөр тоглов."},{"audio":"g1-sentence-14.mp3","id":14,"text":"Аав хонио хариулж явна."},{"audio":"g1-sentence-15.mp3","id":15,"text":"Ээж амттай хоол хийв."},{"audio":"g1-sentence-16.mp3","id":16,"text":"Өвөө үлгэр ярьж өгөв."},{"audio":"g1-sentence-17.mp3","id":17,"text":"Эмээ надад оймс нэхэв."},{"audio":"g1-sentence-18.mp3","id":18,"text":"Манай муур сүү уув."},{"audio":"g1-sentence-19.mp3","id":19,"text":"Би багштайгаа мэндлэв."},{"audio":"g1-sentence-20.mp3","id":20,"text":"Найз маань сургуульдаа ирэв."},{"audio":"g1-sentence-21.mp3","id":21,"text":"Би өглөө эрт босож нүүрээ угаав."},{"audio":"g1-sentence-22.mp3","id":22,"text":"Манай ангийн хүүхдүүд эвтэй тоглодог."},{"audio":"g1-sentence-23.mp3","id":23,"text":"Хавар болж, цас хайлж эхлэв."},{"audio":"g1-sentence-24.mp3","id":24,"text":"Ээж бидэнд амттай боорцог хийж өгөв."},{"audio":"g1-sentence-25.mp3","id":25,"text":"Би дүүтэйгээ хамт ном уншлаа."},{"audio":"g1-sentence-26.mp3","id":26,"text":"Бид мод тарьж, усаар услав."},{"audio":"g1-sentence-27.mp3","id":27,"text":"Багш бидэнд шинэ үсэг заалаа."},{"audio":"g1-sentence-28.mp3","id":28,"text":"Би хичээлийн хэрэгслээ цэвэрхэн хэрэглэдэг."},{"audio":"g1-sentence-29.mp3","id":29,"text":"Өвөө бидэнд таван хошуу малын тухай ярилаа."},{"audio":"g1-sentence-30.mp3","id":30,"text":"Би эх орондоо маш их хайртай."}];
var BN_G5_DICT = [{"title":"Хаврын урь","audio":"g5-dict-01.mp3","id":1,"text":"Хаврын урь орж, нарны илч нэмэгдэв. Уулын энгэрийн цас хайлж, жижиг горхи урсаж эхэллээ. Малчид төл малаа хүлээн авч, завгүй ажиллана. Алсын нутгаас нүүдлийн шувууд ирж, нуурын мандалд бууна. Хүүхдүүд дулаан хувцсаа нимгэлж, гадаа тоглох дуртай. Хавар бол байгаль дэлхий сэргэн мандах сайхан улирал юм."},{"title":"Ойн ач тус","audio":"g5-dict-02.mp3","id":2,"text":"Ой мод бол байгалийн үнэт баялаг юм. Мод агаарын бохирдлыг багасгаж, хөрсийг элэгдлээс хамгаалдаг. Ойд олон төрлийн амьтан, шувуу амьдарна. Хүмүүс ойгоос жимс, самар түүж хэрэглэдэг. Бид ойд аялахдаа хог хаяхгүй, гал түймрээс сэрэмжлэх хэрэгтэй. Хүн бүр мод тарьж, ургуулбал байгаль дэлхий улам үзэсгэлэнтэй болно."},{"title":"Тунгалаг горхи","audio":"g5-dict-03.mp3","id":3,"text":"Манай нутгийн уулын бэлээр тунгалаг горхи урсдаг. Горхины эрэг дагуу ногоон өвс, өнгийн цэцэг ургажээ. Зуны халуун өдөр мал сүрэг горхиноос ус ууна. Бяцхан шувууд эрэг дээр жиргэнэ. Өвөө минь усыг хайрлаж, бохирдуулахгүй байхыг захидаг. Ус бол хүн, амьтан, ургамлын амьдралын чухал эх үүсвэр билээ."},{"title":"Нүүдлийн шувууд","audio":"g5-dict-04.mp3","id":4,"text":"Намар болоход нүүдлийн шувууд дулаан орныг зорьдог. Тэд холын замд сүргээрээ ниснэ. Зарим шувуу цуваа үүсгэн нисдэг бол зарим нь бөөнөөрөө нисдэг. Хавар дулаарахад шувууд эх нутагтаа эргэн ирнэ. Тэд үүрээ засаж, өндөглөн, дэгдээхэйгээ өсгөнө. Бид шувуудын үүрийг эвдэхгүй, амьдрах орчныг нь хамгаалах хэрэгтэй."},{"title":"Байгалиа хамгаалъя","audio":"g5-dict-05.mp3","id":5,"text":"Байгаль дэлхий бол бидний амьдрах орчин юм. Цэвэр агаар, тунгалаг ус, үржил шимтэй хөрс хүн бүрд хэрэгтэй. Бид хогоо зориулалтын саванд хийж, усаа хэмнэж сурах ёстой. Мод, бут сөөгийг гэмтээж болохгүй. Аялж зугаалахдаа орчноо цэвэрхэн үлдээцгээе. Байгалиа хайрлан хамгаалах нь ирээдүй хойч үедээ үлдээх хамгийн сайхан өв юм."},{"title":"Малчны нэг өдөр","audio":"g5-dict-06.mp3","id":6,"text":"Малчин хүн өглөө эрт босож, мал сүргээ бэлчээрт гаргана. Эзэгтэй үнээгээ сааж, сүү цагаан идээгээ боловсруулна. Хүүхдүүд хурга, ишгээ хариулж, аав ээждээ тусална. Орой болоход мал сүрэг хотондоо хотолно. Малчин хүний хөдөлмөр тэсвэр хатуужил, хичээл зүтгэл шаарддаг. Бид малчдынхаа хөдөлмөрийг хүндэтгэх хэрэгтэй."},{"title":"Монгол гэр","audio":"g5-dict-07.mp3","id":7,"text":"Монгол гэр бол нүүдэлчин ард түмний уламжлалт сууц юм. Гэр нь хана, унь, тооно, багана, хаалга зэрэг үндсэн хэсгээс бүрддэг. Гэрийн бүрээсийг эсгийгээр хийдэг. Монгол гэрийг барьж, буулгахад хялбар байдаг. Өвөл дулаахан, зун сэрүүхэн байх нь түүний нэг давуу тал юм. Монгол гэр бол өвөг дээдсийн ухааны гайхамшигт бүтээл билээ."},{"title":"Цагаан сарын ёс","audio":"g5-dict-08.mp3","id":8,"text":"Цагаан сар бол монголчуудын уламжлалт баяр юм. Баярын өмнө айл бүр гэр орноо цэвэрлэж, идээ ундаагаа бэлтгэнэ. Шинийн нэгний өглөө хүмүүс үндэсний хувцсаа өмсөж, ахмад настнуудтайгаа золгодог. Ахмадууд хүүхэд багачуудад ерөөл хэлж, бэлэг өгнө. Монголчууд Цагаан сарын баяраар ахан дүүсээ хүндэтгэж, эв нэгдлээ эрхэмлэдэг сайхан уламжлалтай."},{"title":"Эрийн гурван наадам","audio":"g5-dict-09.mp3","id":9,"text":"Монголын үндэсний их баяр наадам зуны дэлгэр цагт болдог. Бөх барилдаж, хурдан морь уралдан, сур харвана. Хурдан морьдын туурайн төвөргөөн тал нутгаар цуурайтна. Бөхчүүд хүч чадал, уран мэхээ сорьдог. Харваачид цэц мэргэнээ үзүүлнэ. Наадам бол монголчуудын түүх, соёл, уламжлалыг илэрхийлдэг үндэсний бахархалт баяр юм."},{"title":"Таван хошуу мал","audio":"g5-dict-10.mp3","id":10,"text":"Монголчууд адуу, тэмээ, үхэр, хонь, ямааг таван хошуу мал хэмээн нэрлэдэг. Мал сүрэг нь нүүдэлчин ард түмний амьдралд чухал байр суурь эзэлдэг. Малын сүүгээр олон төрлийн цагаан идээ боловсруулна. Ноос, ноолуураар дулаан хувцас хийдэг. Малчин хүн малаа хайрлан хамгаалж, жилийн дөрвөн улиралд хариулдаг. Мал сүрэг бол монголчуудын үнэт баялаг юм."},{"title":"Төрсөн нутаг","audio":"g5-dict-12.mp3","id":12,"text":"Хүн бүрд төрж өссөн нутаг нь эрхэм байдаг. Миний нутаг өндөр уулс, өргөн тал, тунгалаг гол мөрөнтэй. Зуны улиралд хээр тал өнгийн цэцгээр гоёдог. Өвөл уулсын орой цагаан цасаар хучигдана. Би нутгийнхаа байгаль, хүн зон, ёс заншлаар бахархдаг. Төрсөн нутгаа хайрлан хамгаалах нь хүн бүрийн үүрэг билээ."},{"title":"Монголын тал нутаг","audio":"g5-dict-13.mp3","id":13,"text":"Монголын уудам тал нутаг алсын бараа харагдтал үргэлжилнэ. Талын дундуур адуун сүрэг давхиж, хонин сүрэг тайван бэлчинэ. Цэнхэр тэнгэрт цагаан үүлс нүүдэллэнэ. Зөөлөн салхинд өвсний толгой найгана. Алсын бараа ширтэн зогсоход сэтгэл уужирдаг. Энэ сайхан эх орныг бидэнд үлдээхийн тулд өвөг дээдэс минь амь хайрлалгүй тэмцсэн билээ. Тиймээс эх орноо хайрлах хэрэгтэй, хүүхдүүд ээ!"},{"title":"Төрийн далбаа","audio":"g5-dict-14.mp3","id":14,"text":"Монгол Улсын төрийн далбаа улаан, хөх, улаан өнгийн гурван хэсгээс бүрддэг. Зүүн талын улаан хэсэгт алтан соёмбо байрладаг. Хөх өнгө нь мөнх хөх тэнгэрийг бэлгэднэ. Соёмбо нь монголчуудын тусгаар тогтнол, эрх чөлөөний бэлгэдэл юм. Бид төрийн далбаагаа хүндэтгэж, эх орныхоо түүхийг мэддэг байх хэрэгтэй."},{"title":"Монгол хэл бичиг","audio":"g5-dict-15.mp3","id":15,"text":"Монгол хэл бол бидний эх хэл юм. Өвөг дээдэс маань эх хэлээрээ түүх, соёл, мэдлэг ухаанаа уламжлуулан үлдээжээ. Монгол бичиг нь олон зууны түүхтэй үндэсний бичиг билээ. Бид эх хэлээрээ зөв ярьж, алдаагүй бичиж сурах хэрэгтэй. Ном унших нь үгийн баялгийг нэмэгдүүлдэг. Эх хэлээ хайрлах нь эх орноо хайрлахын нэг илрэл юм."},{"title":"Эх орноороо бахархъя","audio":"g5-dict-16.mp3","id":16,"text":"Монгол орон баялаг түүх, өв соёлтой улс билээ. Манай өвөг дээдэс эр зориг, ухаан билгээрээ түүх бүтээжээ. Өнөөдрийн хүүхэд багачууд маргаашийн эх орны эзэд болно. Бид хичээл номдоо шамдаж, хөдөлмөрч, зөв хүн болж өсөх хэрэгтэй. Байгалиа хамгаалж, үндэсний өв соёлоо эрхэмлэцгээе. Эх орныхоо хөгжилд хүн бүр хувь нэмрээ оруулж чадна."},{"title":"Жинхэнэ нөхөрлөл","audio":"g5-dict-17.mp3","id":17,"text":"Жинхэнэ найз баяртай үед хамт инээж, хэцүү үед тусалдаг. Найзууд бие биеэ хүндэтгэж, үнэнч шударга харилцах хэрэгтэй. Заримдаа санал зөрөх үе гардаг ч тайван ярилцаж ойлголцож болно. Найзынхаа амжилтад баярлаж, алдаа гаргавал зөвөөр туслаарай. Эвтэй нөхөрлөл хүний амьдралыг илүү аз жаргалтай болгодог."},{"title":"Сайхан сэтгэл","audio":"g5-dict-18.mp3","id":18,"text":"Нэгэн өдөр Болд сургуулиасаа харьж явахдаа хүнд цүнх барьсан өвөөтэй тааралдав. Тэр өвөөд тусалж, цүнхийг нь гэрт нь хүргэж өгөв. Өвөө баярлан талархлаа илэрхийлэв. Болд бусдад туслах нь ямар сайхан болохыг ойлгожээ. Сайхан сэтгэлтэй хүн бусдын баяр баясгаланг хуваалцаж чаддаг. Бүгдээрээ өдөр бүр сайн үйл хийхийг хичээцгээе."},{"title":"Үнэнч зан","audio":"g5-dict-19.mp3","id":19,"text":"Үнэнч шударга зан бол хүний эрхэм чанар юм. Алдаа гаргасан үедээ үнэнээ хэлэх нь зориг шаарддаг. Худал хэлэх нь бусдын итгэлийг алдагдуулж болно. Харин үнэнч хүн хэлсэн үгэндээ хүрч, хүлээсэн үүргээ биелүүлдэг. Бид багаасаа үнэнч шударга байж сурах хэрэгтэй. Итгэлцэл бол хүмүүсийн сайхан харилцааны үндэс билээ. Худал хэлэхийг цээрлэж, үнэнч шударга явах хэрэгтэй."},{"title":"Ахмадаа хүндэлье","audio":"g5-dict-20.mp3","id":20,"text":"Ахмад настнууд амьдралын арвин туршлага, мэдлэг ухаантай хүмүүс юм. Тэдний сургаалыг анхааралтай сонсож, зөвлөгөөг нь хэрэгжүүлэх хэрэгтэй. Автобусанд ахмад хүнд суудал тавьж өгөх нь хүндэтгэлийн нэг хэлбэр юм. Өвөө, эмээдээ гэрийн ажилд нь тусалж байгаарай. Ахмадаа хүндэтгэх сайхан уламжлалыг бид үргэлжлүүлэн өвлөх учиртай."},{"title":"Хариуцлагатай хүүхэд","audio":"g5-dict-21.mp3","id":21,"text":"Хариуцлагатай хүүхэд хийх ёстой ажлаа цаг тухайд нь хийдэг. Тэр хичээлийн хэрэгслээ цэвэрхэн хэрэглэж, гэрийн даалгавраа тогтмол гүйцэтгэнэ. Амласан зүйлээ биелүүлж, бусдын цагийг хүндэтгэдэг. Алдаа гаргавал бусдад бурууг тохохгүй, өөрөө засахыг хичээнэ. Өдөр тутмын жижиг дадал ирээдүйн том амжилтын үндэс болдог."},{"title":"Ном бол ертөнцийг харах цонх","audio":"g5-dict-22.mp3","id":22,"text":"Ном уншихад бид олон шинэ зүйл мэдэж авдаг. Үлгэрийн ном төсөөлөн бодох чадварыг хөгжүүлнэ. Танин мэдэхүйн ном байгаль, нийгэм, шинжлэх ухааны тухай мэдлэг өгдөг. Өдөр бүр тогтмол ном уншвал үгийн баялаг нэмэгдэж, зөв бичих чадвар сайжирна. Ном бол хүний үнэнч нөхөр билээ. Номоо цэвэрхэн хэрэглэж, бусадтай хуваалцах нь байгаль дэлхийгээ хайрлаж байгаагийн нэг илрэл шүү. Учир нь цаасыг хийхэд маш их мод, ус ордог билээ."},{"title":"Эрдмийн түлхүүр","audio":"g5-dict-23.mp3","id":23,"text":"Мэдлэг эзэмшихийн тулд хүн хичээл зүтгэлтэй байх хэрэгтэй. Ойлгоогүй зүйлээ багшаасаа асууж, дахин давтаж сураарай. Алдаа гаргах нь суралцах үйл явцын нэг хэсэг юм. Алдаагаа ойлгож засах бүрд бидний мэдлэг нэмэгдэнэ. Тэвчээртэй, тууштай суралцсан хүн зорилгодоо хүрч чаддаг. Хичээл зүтгэл бол эрдмийн түлхүүр юм."},{"title":"Миний багш","audio":"g5-dict-24.mp3","id":24,"text":"Багш бидэнд эрдэм мэдлэг зааж, зөв хүн болоход тусалдаг. Ойлгоогүй бодлогыг минь тэвчээртэй тайлбарлаж өгнө. Амжилт гаргахад урам хайрлаж, алдаа гаргахад зөвлөн чиглүүлдэг. Багшийн хөдөлмөрийг хүндэтгэхийн тулд бид хичээлдээ идэвхтэй оролцох хэрэгтэй. Сайн багшийн сургаал хүний сэтгэлд насан туршид нь үлддэг."},{"title":"Цагийг зөв ашиглая","audio":"g5-dict-25.mp3","id":25,"text":"Хүн бүрд хоногийн хорин дөрвөн цаг адилхан оногддог. Цагаа зөв төлөвлөвөл хичээлээ хийх, тоглох, амрах боломжтой. Өглөө хийх ажлаа эрэмбэлж, чухал зүйлээсээ эхлээрэй. Гар утас, зурагт үзэх хугацаагаа тохируулах хэрэгтэй. Өдөр бүр хангалттай унтаж амрах нь эрүүл мэндэд тустай. Цагийг зөв ашиглах нь амжилтын нэг үндэс юм."},{"title":"Миний мөрөөдөл","audio":"g5-dict-26.mp3","id":26,"text":"Хүүхэд бүр өөрийн гэсэн хүсэл мөрөөдөлтэй байдаг. Зарим нь эмч, багш, инженер, малчин болохыг хүсдэг. Зарим хүүхэд тамирчин, зураач, зохион бүтээгч болохыг мөрөөднө. Мөрөөдөлдөө хүрэхийн тулд одооноос хичээж сурах хэрэгтэй. Бэрхшээл тулгарсан ч зорилгоосоо ухрахгүй байгаарай. Өнөөдрийн жижиг амжилт маргаашийн том мөрөөдлийг бүтээдэг."},{"title":"Нарны аймаг","audio":"g5-dict-27.mp3","id":27,"text":"Нарны аймаг нь нар болон түүнийг тойрон эргэх найман гарагаас бүрддэг. Дэлхий бол нарнаас гурав дахь гараг юм. Нар дэлхийд гэрэл, дулаан өгдөг. Дэлхий өөрийн тэнхлэгээ эргэхэд өдөр, шөнө ээлжилнэ. Сар бол дэлхийн байгалийн дагуул юм. Сансар огторгуйг судлахад олон сонирхолтой нууц биднийг хүлээж байдаг."},{"title":"Усны эргэлт","audio":"g5-dict-28.mp3","id":28,"text":"Нарны илчээр гол, нуур, далайн ус ууршдаг. Усны уур дээш хөөрч, хөрөхдөө жижиг дуслууд үүсгэнэ. Эдгээр дусал нийлж үүл болдог. Үүлнээс бороо, цас орж, ус газрын гадаргад буцаж ирнэ. Усны зарим хэсэг хөрсөнд шингэж, зарим нь гол мөрнөөр урсана. Энэ тасралтгүй үйл явцыг усны эргэлт гэдэг."},{"title":"Дөрвөн улирал","audio":"g5-dict-29.mp3","id":29,"text":"Манай оронд хавар, зун, намар, өвөл гэсэн дөрвөн улирал ээлжилдэг. Хавар цас хайлж, ургамал ногоорно. Зун нарны илч нэмэгдэж, өдөр урт болно. Намар модны навчис шарлаж, нүүдлийн шувууд дулаан орныг зорино. Өвөл цас орж, хүйтэн болдог. Улирал бүр өөрийн гэсэн онцлог, үзэсгэлэнтэй билээ."},{"title":"Амьтдын ертөнц","audio":"g5-dict-30.mp3","id":30,"text":"Дэлхий дээр олон янзын амьтан амьдардаг. Зарим амьтан ой модонд, зарим нь тал хээрт амьдарна. Загас усанд сэлж, шувууд агаарт нисдэг. Амьтан бүр амьдрах орчиндоо зохицсон өвөрмөц шинжтэй. Ховордсон амьтдыг хамгаалах нь байгалийн тэнцвэрт байдлыг хадгалахад чухал юм. Бид амьтдыг хайрлаж, амьдрах орчныг нь хамгаалах хэрэгтэй. Манай нутагт аргаль, шилүүс, ирвэс зэрэг ховор амьтад байдаг."},{"title":"Бидний цэнхэр гараг","audio":"g5-dict-31.mp3","id":31,"text":"Дэлхийг сансраас харахад цэнхэр өнгөтэй харагддаг. Учир нь дэлхийн гадаргын ихэнх хэсгийг ус эзэлдэг. Дэлхий дээр хүн, амьтан, ургамал хамт оршин амьдардаг. Бид усаа хэмнэж, агаараа бохирдуулахгүй байхыг хичээх хэрэгтэй. Хог хаягдлаа ангилж, дахин боловсруулах нь байгальд тустай. Цэнхэр гарагаа хайрлан хамгаалах нь хүн төрөлхтний хамтын үүрэг юм."},{"title":"Өндөр овоо","audio":"g5-dict-32.mp3","id":32,"text":"Монголчуудад уул овоо, нутаг усаа дээдлэх ёс өвөг дээдсээс уламжилжээ. Миний өвөө өвөлжөөнийхөө өндөрлөг хэсэгт том овоо босгож, түүндээ дээжээ өргөж залбирдаг байсан. Өндөр овоо гэдэг нэр нь өвгөдөөс минь уламжилсан ч байж болох юм. Тэр уул ус биднийг түшиж, зам мөрийг минь засдаг гэдэгт одоо ч би итгэж сүсгэлдэг. Энэ нь сүсэг бишрэлээс гадна газар дэлхийгээ хайрлахыг сургасан өвгөдийн минь ухаан юм."}];

var BN_G1_GROUPS = [
 {title:"Хялбар",icon:"🌱",ids:[1,2,3,4,5,6,7,8,9,10]},
 {title:"Дунд",icon:"🌿",ids:[11,12,13,14,15,16,17,18,19,20]},
 {title:"Ахисан",icon:"🌳",ids:[21,22,23,24,25,26,27,28,29,30]}
];

var BN_G5_GROUPS = [
 {title:"Байгаль дэлхий",icon:"🌳",ids:[1,2,3,4,5]},
 {title:"Монгол ахуй, уламжлал",icon:"🐎",ids:[6,7,8,9,10]},
 {title:"Эх нутаг, өв соёл",icon:"🏔️",ids:[32,12,13,14,15,16]},
 {title:"Хүмүүжил, ёс суртахуун",icon:"🤝",ids:[17,18,19,20,21]},
 {title:"Эрдэм боловсрол",icon:"📚",ids:[22,23,24,25,26]},
 {title:"Танин мэдэхүй",icon:"🌍",ids:[27,28,29,30,31]}
];

BN_G1_DICT.concat(BN_G5_DICT).forEach(function(item){
 if(item.text && typeof item.text==="object"){
  item.text=item.text.value;
 }
 if(item.title && typeof item.title==="object"){
  item.title=item.title.value;
 }
});
function bnNewDictData(g){
 return g===1?BN_G1_DICT:BN_G5_DICT;
}

function bnNewDictGroups(g){
 return g===1?BN_G1_GROUPS:BN_G5_GROUPS;
}

function bnNewDictState(g,id){
 return load("bn_v13_dict_"+g+"_"+id,{});
}

function bnNewDictMenu(g){
 g2StopSpeech();
 var groups=bnNewDictGroups(g);
 groups.forEach(function(_,i){bnNewDictTrophy(g,i);});
 var kids=[top(true),
 h("h2",{class:"screen-title"},["🎧 Цээж бичиг"]),
 h("p",{class:"sub"},["Сонсоод зөв бичээрэй!"])];

 groups.forEach(function(group,gi){
  var done=group.ids.filter(function(id){
   return bnNewDictState(g,id).solved;
  }).length;

  kids.push(btn("menu-btn c-blue",
   group.icon+" "+group.title+" ("+done+"/"+group.ids.length+")",
   function(){bnNewDictGroup(g,gi);}));
 });

 kids.push(bk("◀ Буцах",g===1?home1:home5));
 mount(kids);
}

function bnNewDictGroup(g,gi){
 g2StopSpeech();
 var group=bnNewDictGroups(g)[gi];
 var data=bnNewDictData(g);
 var kids=[top(true),
 h("h2",{class:"screen-title"},[group.icon+" "+group.title])];

 group.ids.forEach(function(id){
  var item=data.find(function(item){return item.id===id;});
  var state=bnNewDictState(g,id);
  var label=g===1?"Өгүүлбэр "+id:item.title;
  if(state.solved)label+=" ✅";
  else if(state.val)label+=" ✏️";

  kids.push(btn("menu-btn c-blue",label,
   function(){bnNewDictRun(g,gi,id,g===1&&state.solved?{}:null);}));
 });

 kids.push(bk("◀ Бусад бүлэг",
  function(){bnNewDictMenu(g);}));
 mount(kids);
}

var BN_NEW_DICT_AUDIO = null;

function bnNewDictStop(){
 if(BN_NEW_DICT_AUDIO){
  BN_NEW_DICT_AUDIO.pause();
  BN_NEW_DICT_AUDIO.currentTime=0;
  BN_NEW_DICT_AUDIO=null;
 }
}

function bnNewDictPlay(file){
 bnNewDictStop();
 g2StopSpeech();

 BN_NEW_DICT_AUDIO=new Audio(file.indexOf("./")===0?file:"./"+file);
 var audio=BN_NEW_DICT_AUDIO;
 function updateToggle(){
  var b=document.getElementById("bnDictToggle");
  if(b && BN_NEW_DICT_AUDIO===audio){
   b.textContent=audio.ended&&b.dataset.single?"🔁 Дахин сонсох":audio.paused?"▶ Үргэлжлүүлэх":"⏸ Түр зогсоох";
  }
 }
 audio.addEventListener("play",updateToggle);
 audio.addEventListener("pause",updateToggle);
 audio.addEventListener("ended",updateToggle);
 BN_NEW_DICT_AUDIO.play().catch(function(){
  alert("Аудиог тоглуулах боломжгүй байна. Дахин оролдоорой.");
 });
}

function bnNewDictPause(){
 if(BN_NEW_DICT_AUDIO){
  BN_NEW_DICT_AUDIO.pause();
 }
}

function bnNewDictResume(){
 if(BN_NEW_DICT_AUDIO){
  BN_NEW_DICT_AUDIO.play().catch(function(){
   alert("Аудиог дахин тоглуулна уу.");
  });
 }
}

function bnNewDictNormalize(t){
 return String(t||"").normalize("NFC")
 .replace(/[\u200B-\u200D\uFEFF]/g,"")
 .replace(/\s+/g," ")
 .replace(/([.!?])\s*(?=\p{L})/gu,"$1 ")
 .trim();
}

function bnNewDictSave(g,id,state){
 save("bn_v13_dict_"+g+"_"+id,state);
}

function bnNewDictCheck(g,id,value,practice){
 var item=bnNewDictData(g).find(function(item){return item.id===id;});
 var state=practice||bnNewDictState(g,id);
 var got=bnNewDictNormalize(value);
 var expected=bnNewDictNormalize(item.text);

 state.val=value;

 if(!got){
  state.msg="Эхлээд бичээрэй. 🙂";
  if(!practice)bnNewDictSave(g,id,state);
  return state;
 }

 if(got===expected){
  var award=!practice&&!state.awarded&&!state.tries&&!state.helped;
  state.solved=true;
  state.msg="✅ Зөв бичлээ! Гайхалтай!";
  state.ops=null;

  if(award)state.awarded=true;

  if(!practice)bnNewDictSave(g,id,state);

  if(award)addStars(1);

  return state;
 }

 state.solved=false;
 state.tries=(state.tries||0)+1;
 state.ops=dictWordDiff(expected,got);
 state.msg="Алдаагаа засаад дахин шалгаарай. 💪";
 if(!practice)bnNewDictSave(g,id,state);
 return state;
}

function bnNewDictReset(g,id){
 var old=bnNewDictState(g,id);
 bnNewDictSave(g,id,{
  val:"",
  solved:false,
  tries:0,
  helped:false,
  awarded:!!old.awarded
 });
}

function bnNewDictTrophy(g,gi){
 var group=bnNewDictGroups(g)[gi];

 var complete=group.ids.every(function(id){
  return !!bnNewDictState(g,id).solved;
 });

 if(!complete)return false;

 return earnTrophy("v13dict:"+g+":"+gi,true);
}

function bnNewDictRun(g,gi,id,practice){
 bnNewDictStop();
 g2StopSpeech();

 var item=bnNewDictData(g).find(function(item){return item.id===id;});
 var group=bnNewDictGroups(g)[gi];
 var state=practice||bnNewDictState(g,id);

 var inp=h("textarea",{
  class:"dict-in",
  rows:g===1?3:10,
  placeholder:"Сонсоод энд бичээрэй...",
  style:"width:100%;box-sizing:border-box;"
 },[]);

 inp.value=state.val||"";
 inp.disabled=!!state.solved;

 inp.addEventListener("input",function(){
  state.val=inp.value;
  state.ops=null;
  state.msg="";
  if(!practice)bnNewDictSave(g,id,state);
 });

 var kids=[];
 if(g!==1||!state.solved){
  kids.push(h("p",{class:"sub"},[g===1?"Сонсоод бичээрэй.":"Багшийн уншлагыг анхааралтай сонсоорой."]));
  if(g!==1)kids.push(btn("ctrl primary","🔊 Сонсох",function(){bnNewDictPlay(item.audio);}));
  kids.push(h("button",{id:"bnDictToggle",class:g===1?"ctrl primary":"ctrl","data-single":g===1?"yes":"",onclick:function(){
   if(!BN_NEW_DICT_AUDIO||BN_NEW_DICT_AUDIO.ended)bnNewDictPlay(item.audio);
   else if(BN_NEW_DICT_AUDIO.paused)bnNewDictResume();
   else bnNewDictPause();
  }},["▶ Тоглуулах"]));
  if(g!==1)kids.push(btn("ctrl","🔁 Дахин сонсох",function(){bnNewDictPlay(item.audio);}));
 }
 kids.push(g===1&&state.solved?h("div",{class:"feedback fb-ok"},[state.val]):inp);

 if(state.msg){
  kids.push(h("p",{class:g===1&&state.solved?"feedback fb-ok":"sub",role:"status"},[state.msg]));
 }

 if(state.ops && !state.solved){
  kids.push(dictResult(state.ops));
  if(state.tries>=3){
   kids.push(h("p",{class:"msg"},["Зөв бичлэг · "+item.text]));
  }
 }

 if(!state.solved){
  kids.push(btn("ctrl primary","Шалгах ✅",function(){
   bnNewDictStop();
   var result=bnNewDictCheck(g,id,inp.value,practice);
   if(result.solved){
    bnNewDictTrophy(g,gi);
   }
   bnNewDictRun(g,gi,id,practice);
   if(g===1&&result.solved)confetti();
  }));
 }

 if(state.solved){
  if(group.ids.indexOf(id)===group.ids.length-1){
   kids.push(btn("ctrl primary","Бүлгүүд рүү буцах",function(){bnNewDictMenu(g);}));
  }
  if(g!==1)kids.push(btn("ctrl","🔁 Дахин бичих",function(){
   bnNewDictReset(g,id);
   bnNewDictRun(g,gi,id,practice);
  }));
 }

 var pos=group.ids.indexOf(id);

 if(state.solved && pos<group.ids.length-1){
  kids.push(btn(g===1?"ctrl primary":"ctrl","Дараагийнх ➜",function(){
   bnNewDictRun(g,gi,group.ids[pos+1]);
  }));
 }

 mount([
  top(true),
  h("h2",{class:"screen-title"},[
   g===1?"Өгүүлбэр "+id:item.title
  ]),
  h("div",{class:"card"},kids),
  bk("◀ Бусад дасгал",function(){
   bnNewDictStop();
   bnNewDictGroup(g,gi);
  })
 ]);
}

/* ---------- home ---------- */
function home1(){
 save("bn_grade",1);
 mount([top(false),
  h("h1",{class:"title"},["Бяцхан найз 🐑"]),
  h("p",{class:"sub"},["1-р анги · Хамт тоглоё, хамт сурья!"]),gateNote(),
  subjectMenu(1,[
   gb("menu-btn c-purple","🔤 1. Үсэг нүдлэх",g1Alphabet,true),
   gb("menu-btn c-green","✏️ 2. Үсэг, үе цээжээр бичих",g1MemoryMenu,false),
   gb("menu-btn c-orange","📝 3. Үг цээжээр бичих",g1WordMenu,false),
   gb("menu-btn c-blue","🎧 4. Цээж бичиг",function(){bnNewDictMenu(1);},false),
   gb("menu-btn c-blue","📖 Үелэж унших",reading,true),
   gb("menu-btn c-green","🔢 Тоо бодох",quiz,true),
   gb("menu-btn c-pink","✏️ Даалгавар",hwMenu,false),
   gb("menu-btn c-orange","⏱ 1 минутын сорил",challenge,false),
   gb("menu-btn c-yellow","🐎 Таван хошуу мал",tvMenu,false),
   h("button",{class:"ctrl",onclick:gradePicker},["🎓 Анги солих"])
  ],home1)]);
}


/* ---------- grade 1 alphabet and memory writing ---------- */
function g1Speak(word){
 g2StopSpeech();
 var id=Array.from(word.toLowerCase()).map(function(c){return c.codePointAt(0).toString(16);}).join("-");
 var audio=new Audio("./g1-"+id+".mp3");
 g2ActiveAudio=audio;
 audio.play().catch(function(){if(g2ActiveAudio!==audio)return;g2ActiveAudio=null;g2Speak(word);});
}
var G1_ALPHABET="А Б В Г Д Е Ё Ж З И Й К Л М Н О Ө П Р С Т У Ү Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я".split(" ");
function g1Alphabet(){
 var tiles=h("div",{style:"display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:10px"});
 G1_ALPHABET.forEach(function(letter,i){
  tiles.appendChild(h("button",{class:"ctrl",style:toneStyle(KID_ORDER[i%KID_ORDER.length])+"min-height:76px;font-size:1.8rem","aria-label":letter+" үсэг",onclick:function(){g1Speak(letter.toLowerCase());}},[letter+" "+letter.toLowerCase()]));
 });
 mount([top(true),h("h2",{class:"screen-title"},["🔤 Үсэг нүдлэх"]),h("div",{class:"card"},[h("p",{class:"msg"},["Том, жижиг үсгийг ажиглаарай. Үсэг дээр дарж сонсож болно."]),tiles]),bk("◀ Буцах",home1)]);
}
function g1MemoryMenu(){
 var groups=[
 ["Эгшиг үсэг","а э и о у ө ү ы е ё ю я".split(" ")],
 ["Гийгүүлэгч ба тэмдэг",G1_ALPHABET.map(function(x){return x.toLowerCase();}).filter(function(x){return !"а э и о у ө ү ы е ё ю я".split(" ").includes(x);})],
 ["Задгай үе","ма мэ ми мо му мө мү на нэ ни но ну нө нү ла лэ ли ло лу лө лү".split(" ")],
 ["Битүү үе","ам эм им ом ум өм үм ан эн ин он ун өн үн ал эл ил ол ул өл үл".split(" ")],
 ["Урт эгшигтэй үе","маа мээ мий моо муу мөөг мүү наа нээ ний ноо нуу нөө нүү".split(" ").filter(function(x){return x!=="мөөг";})],
 ["Хос эгшигтэй үе","май мой муй мэй най ной нуй нэй лай лой луй лэй".split(" ")]
 ];
 g1GroupMenu("✏️ Үсэг, үе цээжээр бичих",groups,g1MemoryMenu);
}

/* Grade 1 progressive word writing: unique words across five stages. */
var G1_WORD_LEVELS=[["мал","ном","нар","сар","гар","гэр","мод"],["уул","аав","ээж","гал","гол","цас","мөс"],["адуу","ямаа","хонь","морь","үхэр","алим","өвөл"],["тэмээ","хурга","тугал","унага","нохой","бороо","саран","хараа"],["бөмбөг","дэвтэр","хаврын","намрын","өвлийн","самбар","шувуу","цэцэг"]];
var G1_LEVEL_NAMES=["Анхан шат","Дадлагажигч","Чадварлаг сурагч","Мундаг сурагч","Аварга сурагч"];
function g1LevelDone(i){return trophyBook(1)["g1-word-level:"+i]===true;}
function g1LevelOpen(i){for(var j=0;j<i;j++)if(!g1LevelDone(j))return false;return true;}
function g1WordLevels(){
 var kids=[h("p",{class:"msg"},["Бүх үгээ зөв бичээд цом аваарай. Дараагийн шат нээгдэнэ!"])];
 G1_WORD_LEVELS.forEach(function(items,i){
  var done=g1LevelDone(i),open=g1LevelOpen(i),label=(done?"🏆 ":open?"⭐ ":"🔒 ")+(i+1)+"-р шат · "+G1_LEVEL_NAMES[i]+" ("+items.length+" үг)";
  var b=btn("menu-btn c-"+KID_ORDER[i%KID_ORDER.length],label,function(){if(g1LevelOpen(i))g1StartLevel(i);});
  b.disabled=!open;kids.push(b);
 });
 mount([top(true),h("h2",{class:"screen-title"},["🏆 Үг бичих шатлал"]),h("div",{class:"big-menu"},kids),bk("◀ Буцах",g1WordMenu)]);
}
function g1StartLevel(i){
 if(!g1LevelOpen(i)||!G1_WORD_LEVELS[i])return;
 g1MemoryRun((i+1)+"-р шат · "+G1_LEVEL_NAMES[i],G1_WORD_LEVELS[i],g1WordLevels,i);
}

function g1WordMenu(){
 var groups=[
 ["3 үсэгтэй үг","мал ном нар сар гар гэр мод усч уул аав ээж ахс гал гол цас мөс".split(" ").filter(function(x){return x!=="ахс"&&x!=="усч";})],
 ["4 үсэгтэй үг","адуу ямаа хонь морь үхэр алим бороо өвөл хавр арва".split(" ").filter(function(x){return x.length===4&&x!=="хавр"&&x!=="арва";})],
 ["5 үсэгтэй үг","тэмээ ишиг хурга тугал унага нохой бороо саран хараа".split(" ").filter(function(x){return x.length===5;})],
 ["6 үсэгтэй үг","бөмбөг дэвтэр харандаа шувуу цэцэг сургууль хаврын намрын өвлийн самбар".split(" ").filter(function(x){return x.length===6;})]
 ];
 var buttons=[btn("menu-btn c-purple","🏆 Шаталсан дасгал · 5 шат",g1WordLevels)];
 groups.forEach(function(g,i){buttons.push(btn("menu-btn c-"+KID_ORDER[i%KID_ORDER.length],g[0],function(){g1MemoryRun(g[0],g[1],g1WordMenu);}));});
 mount([top(true),h("h2",{class:"screen-title"},["📝 Үг цээжээр бичих"]),h("div",{class:"big-menu"},buttons),bk("◀ Буцах",home1)]);
}
function g1GroupMenu(title,groups,back){
 var buttons=groups.map(function(g,i){return btn("menu-btn c-"+KID_ORDER[i%KID_ORDER.length],g[0],function(){g1MemoryRun(g[0],g[1],back);});});
 mount([top(true),h("h2",{class:"screen-title"},[title]),h("div",{class:"big-menu"},buttons),bk("◀ Буцах",home1)]);
}
function g1MemoryRun(title,items,back,level){
 var W={i:0,stage:"look",val:"",tries:0,ops:null,show:false,solved:false,good:0,msg:""};
 function cur(){var e=document.getElementById("g1MemoryInput");return e?e.value:W.val;}
 function draw(){
  var word=items[W.i];
  var kids=[h("div",{class:"counter"},["Даалгавар "+(W.i+1)+" / "+items.length])];
  if(W.stage==="look"){
   kids.push(h("div",{class:"msg"},["Анхааралтай хараад тогтоогоорой."]));
   kids.push(h("div",{style:"font-size:clamp(2.5rem,10vw,4rem);font-weight:800;text-align:center;padding:20px"},[word]));
   kids.push(btn("ctrl","🔊 Сонсох",function(){g1Speak(word);}));
   kids.push(btn("ctrl primary","Нууж бичих ▶",function(){W.stage="write";draw();}));
  }else{
   kids.push(h("div",{class:"msg"},["Цээжээр бичээд шалгаарай."]));
   if(!W.solved)kids.push(btn("ctrl","🔊 Сонсох",function(){g1Speak(word);}));
   var inp=h("input",{class:"dict-in",id:"g1MemoryInput",type:"text",autocomplete:"off",autocapitalize:"off",autocorrect:"off",spellcheck:"false",lang:"mn","aria-label":"Цээжээр бичих хэсэг",placeholder:"Энд бич ✏️"});
   inp.value=W.val;inp.disabled=W.solved;
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.isComposing&&!W.solved){e.preventDefault();check();}});
   kids.push(inp);
   if(W.ops&&!W.solved)kids.push(dictResult(W.ops));
   if(W.msg)kids.push(h("div",{class:"feedback "+(W.solved?"fb-ok":"fb-no"),role:"status"},[W.msg]));
   if(W.tries>=3&&!W.solved&&!W.show)kids.push(btn("ctrl","💡 Зөвийг харах",function(){W.val=cur();W.show=true;W.msg="Зөв бичлэгийг хараад дахин бичээрэй. 💪";draw();}));
   if(W.show&&!W.solved)kids.push(h("div",{class:"parent-box"},[h("span",{class:"pb-note"},["Зөв бичлэг:"]),h("span",{class:"pb-word"},[word])]));
   if(!W.solved)kids.push(btn("ctrl primary","Шалгах ✅",check));
   else kids.push(btn("ctrl primary",W.i===items.length-1?"Дуусгах 🏁":"Дараагийнх ▶",function(){
    if(W.i===items.length-1){finish();return;}
    W.i++;W.stage="look";W.val="";W.tries=0;W.ops=null;W.show=false;W.solved=false;W.msg="";draw();
   }));
  }
  mount([top(true),h("h2",{class:"screen-title"},[title]),h("div",{class:"card"},kids),bk("◀ Бусад дасгал",back)]);
 }
 function check(){
  if(W.solved)return;
  W.val=cur();var got=W.val.normalize("NFC").trim(),expected=items[W.i].normalize("NFC");
  if(!got){W.msg="Эхлээд бичээрэй 🙂";W.ops=null;draw();return;}
  if(got===expected){W.solved=true;W.ops=null;W.msg="Маш сайн! Чи зөв бичлээ. 🌟";if(W.tries===0&&!W.show){W.good++;addStars(1);}draw();if(!W.show)confetti();return;}
  W.tries++;W.ops=dictWordDiff(expected,got);
  W.msg=W.show?"Зөв бичлэгтэй харьцуулаад дахин засаарай. 💪":W.tries>=3?"Чи сайн хичээлээ! Хүсвэл зөв бичлэгийг харж болно.":W.tries===2?"Дахин нягтлаад засаарай. Чи чадна! 💪":"Улаанаар зурсан бичлэгээ засаад дахин шалгаарай. 🙂";
  draw();
 }
 function finish(){
  var staged=Number.isInteger(level),complete=W.solved&&W.i===items.length-1;
  if(!complete)return;
  earnTrophy(staged?"g1-word-level:"+level:"memory:"+title,true);
  var kids=[h("div",{class:"trophy"},["🏆"]),h("h2",{},["Чи чадлаа! 🎉"]),h("p",{},["Бүх "+items.length+" үгээ зөв бичлээ!"]),h("p",{},["Нэг оролдлогоор зөв бичсэн: ⭐ "+W.good+" / "+items.length])];
  if(staged&&level<G1_WORD_LEVELS.length-1){kids.push(h("p",{class:"feedback fb-ok"},["Дараагийн шат нээгдлээ!"]));kids.push(btn("ctrl primary","Дараагийн шат ▶",function(){g1StartLevel(level+1);}));}
  else if(staged)kids.push(h("p",{class:"feedback fb-ok"},["Баяр хүргэе! Таван шатаа бүгдийг дуусгалаа! 👑"]));
  kids.push(btn(staged?"ctrl":"ctrl primary","🔁 Дахин бичих",function(){g1MemoryRun(title,items,back,level);}),btn("ctrl","◀ Бусад дасгал",back));
  var panel=h("div",{class:"card finish"},kids);
  mount([top(true),panel]);confetti();
  if(staged&&level<G1_WORD_LEVELS.length-1){
   var notice=h("p",{role:"status"},["3 секундын дараа дараагийн шат эхэлнэ."]);
   panel.appendChild(notice);
   setTimeout(function(){if(panel.isConnected&&g1LevelOpen(level+1))g1StartLevel(level+1);},3000);
  }
 }
 draw();
}

/* ---------- record and play back (optional; never replaces the exercise) ---------- */
function readingRec(opts){
 if(typeof recBox!=="function") return null;
 try{return recBox(opts);}catch(e){return null;}
}

/* ---------- reading ---------- */
var rWeek=0,rIdx=0,rHi=null,rJoined=false;
function reading(){
 var g=READ_GROUPS[rWeek],word=g.words[rIdx],n=g.words.length;
 var weeks=h("div",{class:"weeks"});
 READ_GROUPS.forEach(function(_,i){var c=KID_ORDER[i];weeks.appendChild(h("button",{class:"week-btn "+(i===rWeek?"on ":"")+"c-"+c,"aria-label":(i+1)+"-р долоо хоног",onclick:function(){if(i>=2&&!hasAccess()){openPaywall();return;}rWeek=i;rIdx=0;rHi=null;rJoined=false;reading();}},[(i>=2&&!hasAccess()?"🔒 ":"")+(i+1)+"-р 7 хоног"]));});
 var tiles=h("div",{class:"tiles"});
 var msg;
 if(rJoined){
  tiles.appendChild(h("button",{class:"tile glow pop","style":toneStyle("green"),"aria-label":"Бүтэн үг: "+word.join(""),onclick:function(){rJoined=false;reading();}},[word.join("")]));
  msg="Бүтэн үг: "+word.join("")+". Чангаар хэлээрэй!";
 } else {
  word.forEach(function(p,i){
   if(i>0)tiles.appendChild(h("span",{class:"dash"},["–"]));
   tiles.appendChild(h("button",{class:"tile"+(rHi===i?" glow":"")+(rHi!==null&&rHi!==i?" dim":""),style:toneStyle(KID_ORDER[i%KID_ORDER.length]),"aria-label":"Үе: "+p,onclick:function(){rHi=(rHi===i?null:i);reading();}},[p]));
  });
  msg=rHi!==null?"Одоо энэ үеийг чангаар уншаарай: "+word[rHi]:(word.length>1?"Үе бүрийг товшоод чангаар уншаарай.":"Энэ үг нэг үетэй. Товшоод уншаарай.");
 }
 var ctrls=h("div",{class:"ctrls"},[
  h("button",{class:"ctrl",onclick:function(){rIdx=(rIdx-1+n)%n;rHi=null;rJoined=false;reading();}},["◀ Өмнөх"]),
  h("button",{class:"ctrl join",onclick:function(){rHi=null;rJoined=!rJoined;reading();}},[rJoined?"Үеэр нь салгах":"Нийлүүлж унших"]),
  h("button",{class:"ctrl primary",onclick:function(){rIdx=(rIdx+1)%n;rHi=null;rJoined=false;reading();}},["Дараагийн ▶"])
 ]);
 var chips=h("div",{class:"wordlist"});
 g.words.forEach(function(w,i){var b=h("button",{class:"wchip"+(i===rIdx?" on":""),"aria-label":"Үг: "+w.join(""),onclick:function(){rIdx=i;rHi=null;rJoined=false;reading();}});
  w.forEach(function(p,j){b.appendChild(h("span",{style:"color:"+KID[KID_ORDER[j%KID_ORDER.length]].ink},[(j>0?"·":"")+p]));});chips.appendChild(b);});
 var rec=readingRec();
 var msgEl=h("div",{class:"msg"},[msg]);
 var cardKids;
 if(rec){
  var slot=rec.querySelector("[data-rec-slot]");
  if(slot){slot.appendChild(tiles);slot.appendChild(msgEl);}
  cardKids=[h("div",{class:"counter"},["Үг "+(rIdx+1)+" / "+n]),rec,ctrls,chips];
 } else cardKids=[h("div",{class:"counter"},["Үг "+(rIdx+1)+" / "+n]),tiles,msgEl,ctrls,chips];
 var card=h("div",{class:"card"},cardKids);
 mount([top(true),h("h2",{class:"screen-title"},["📖 Үелэж унших"]),weeks,h("div",{class:"week-letters"},[g.title]),card,syllableTables()]);
}
function syllableTable(vowels,rows){
 var t=h("table",{class:"syl"}),tr=h("tr",null,[h("th",{class:"h"},[""])]);
 vowels.forEach(function(v){tr.appendChild(h("th",{class:"h",style:toneStyle(v.c)},[v.v]));});t.appendChild(tr);
 rows.forEach(function(r){var row=h("tr",null,[h("th",{class:"h"},[r])]);vowels.forEach(function(v){row.appendChild(h("td",{style:toneStyle(v.c)},[r+v.v]));});t.appendChild(row);});
 return t;
}
function syllableTables(){
 var rows=["м","н","л","т","б","х","с"];
 return h("div",{class:"syltable-wrap"},[h("h3",{},["Үеийн хүснэгт"]),
  syllableTable([{v:"а",c:"blue"},{v:"о",c:"yellow"},{v:"э",c:"green"},{v:"у",c:"pink"}],rows),
  syllableTable([{v:"и",c:"purple"},{v:"ө",c:"orange"},{v:"ү",c:"blue"}],rows)]);
}

/* ---------- math quiz ---------- */
var qi=0,qSolved=[],qWrong=[];
var qOpts=[];
function resetQuiz(){qi=0;qSolved=PROBLEMS.map(function(){return false;});qWrong=PROBLEMS.map(function(){return [];});qOpts=[];}
resetQuiz();
function quiz(){
 var solvedCount=qSolved.filter(Boolean).length;
 window.__g1Ans=function(){return qi<PROBLEMS.length?String(answerOf(PROBLEMS[qi])):null;};
 var done=qSolved.every(Boolean)&&false;
 if(qi>=PROBLEMS.length){return quizFinish();}
 var p=PROBLEMS[qi],ans=answerOf(p),solved=qSolved[qi],wrong=qWrong[qi];if(!qOpts[qi])qOpts[qi]=optionsFor(ans);var opts=qOpts[qi];
 var c=KID_ORDER[qi%KID_ORDER.length],ck=KID[c],total=p.a+(p.op==="+"?p.b:0),sz=total>10?44:54;
 var prog=h("div",{class:"progress"});PROBLEMS.forEach(function(_,i){prog.appendChild(h("span",{class:qSolved[i]?"on":(i===qi?"cur":"")},["⭐"]));});
 var pics=h("div",{class:"pics"});
 var html="";
 if(p.op==="+")html=picGroup(p.kind,p.a,undefined,sz)+'<span class="op">+</span>'+picGroup(p.kind,p.b,undefined,sz);
 else html=picGroup(p.kind,p.a,p.a-p.b,sz)+'<span class="op">− '+p.b+'</span>';
 html+='<span class="op">=</span><span class="qbox'+(solved?" ok":"")+'">'+(solved?ans:"?")+'</span>';
 pics.innerHTML=html;
 var answers=h("div",{class:"answers"});
 opts.forEach(function(o){
  var isWrong=wrong.indexOf(o)>=0,isRight=solved&&o===ans;
  var tone=KID[KID_ORDER[(o+1)%KID_ORDER.length]];
  var b=h("button",{class:"ans"+(isWrong?" wrong":"")+(isRight?" right":""),"aria-label":"Хариу "+o,style:toneStyle(KID_ORDER[(o+1)%KID_ORDER.length]),onclick:function(){tap(o);}},[String(o)]);
  if(solved||isWrong)b.disabled=true;answers.appendChild(b);});
 var fb;
 if(solved)fb=h("div",{class:"feedback fb-ok pop"},["Зөв! 🎉 Гайхалтай! ⭐"]);
 else if(wrong.length>0)fb=h("div",{class:"feedback fb-no pop"},[h("span",{class:"big"},["Дахиад нэг оролдоод үзээрэй 💪"]),"Зөвлөгөө: "+(wrong.length===1?"хуруугаараа тоолоод үз.":p.hint2)]);
 else fb=h("div",{class:"feedback"},["Зургийг хуруугаараа зааж тоолоод, зөв хариуг товш."]);
 var kids=[h("div",{class:"story-row"},[h("span",{class:"qnum",style:"background:"+ck.bg+";color:"+ck.ink+";border-color:"+ck.line},[String(qi+1)]),h("span",{class:"story"},[p.story])]),pics,answers,fb];
 if(solved)kids.push(h("button",{class:"ctrl primary",onclick:function(){qi++;quiz();}},[qi===PROBLEMS.length-1?"Дуусгах 🏁":"Дараагийн бодлого ▶"]));
 mount([top(true),h("h2",{class:"screen-title"},["🔢 Тоо бодох"]),h("div",{class:"counter",style:"text-align:center;margin-bottom:8px"},["Бодлого "+(qi+1)+" / "+PROBLEMS.length]),prog,h("div",{class:"card",style:"margin-top:10px"},kids)]);
}
function tap(v){
 var p=PROBLEMS[qi];if(qSolved[qi])return;
 if(v===answerOf(p)){qSolved[qi]=true;addStars(1);quiz();confetti();}
 else{if(qWrong[qi].indexOf(v)<0)qWrong[qi].push(v);quiz();}
}
function quizFinish(){
 var n=qSolved.filter(Boolean).length;earnTrophy("math:basic",n===PROBLEMS.length);
 mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},["🏆"]),h("h2",{},["Баяр хүргэе! 🎉"]),
  h("p",{},["Бүх "+PROBLEMS.length+" бодлогыг зөв бодлоо!"]),h("p",{},["Чи жинхэнэ малчин шиг тоолдог юм аа! 🐑"]),
  h("div",{class:"progress"},[h("span",{class:"on"},["🏆"])]),
  h("button",{class:"ctrl primary",onclick:function(){resetQuiz();quiz();}},["🔁 Дахин эхлэх"]),
  h("button",{class:"ctrl",onclick:home},["🏠 Нүүр"])])]);
 confetti();
}

/* ---------- 1-minute challenge ---------- */
function makeQuick(){
 var rnd=function(n){return Math.floor(Math.random()*n);},ans,text,a,b;
 if(Math.random()<0.6){a=1+rnd(9);b=1+rnd(10-a);ans=a+b;text=a+" + "+b;}
 else{a=2+rnd(9);b=1+rnd(a-1);ans=a-b;text=a+" − "+b;}
 var cand=[ans-2,ans-1,ans+1,ans+2].filter(function(n){return n>=0&&n<=10;}),picked=[];
 while(picked.length<2&&cand.length>0)picked.push(cand.splice(rnd(cand.length),1)[0]);
 return {text:text,ans:ans,opts:shuffle([ans].concat(picked))};
}
window.__makeQuick=makeQuick;
function challenge(){
 mount([top(true),h("h2",{class:"screen-title"},["⏱ 1 минутын сорил"]),
  h("div",{class:"card"},[h("div",{class:"msg",style:"font-size:26px"},["Нэг минутад хэдийг зөв бодохоо үзье! Хурдан биш, зөв бодох нь чухал."]),
   h("div",{class:"msg"},["Хамгийн сайн дүн: ⭐ "+best]),
   h("button",{class:"ctrl primary",style:"font-size:32px;min-height:90px",onclick:runChallenge},["▶ Эхлэх"])])]);
}
function runChallenge(){
 var left=60,score=0,tried=0,q=makeQuick(),last=null;
 var root=h("div",{class:"card qa"});
 mount([top(true),h("h2",{class:"screen-title"},["⏱ 1 минутын сорил"]),root]);
 function draw(){
  root.innerHTML="";
  var bar=h("div",{class:"bar"},[h("div",{class:left<=10?"low":"",style:"width:"+Math.max(0,Math.min(100,left/60*100))+"%"})]);
  var ans=h("div",{class:"answers"});
  q.opts.forEach(function(o){ans.appendChild(h("button",{class:"ans",style:toneStyle(KID_ORDER[(o+2)%KID_ORDER.length]),"aria-label":"Хариу "+o,onclick:function(){
   if(o===q.ans){score++;last="ok";}else last="no";tried++;q=makeQuick();draw();}},[String(o)]));});
  [h("div",{class:"timer-row"},[h("span",{},["⏱ "+Math.max(left,0)]),h("span",{},["⭐ "+score])]),bar,h("div",{class:"equation"},[q.text+" = ?"]),ans,
   h("div",{class:"msg"},[last==="ok"?"Зөв! 👏":last==="no"?"Зүгээр, дараагийнхыг бод!":"Бод, хариугаа товш."])].forEach(function(n){root.appendChild(n);});
 }
 draw();
 timerId=setInterval(function(){left--;if(left<=0){stopTimer();finish();}else draw();},1000);
 function finish(){
  var isBest=score>best;if(isBest){best=score;save("bn_best",best);}
  if(score>0)addStars(score);
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[score>=5?"🏆":"🎉"]),h("h2",{},["Сорил дууслаа! 🎉"]),
   h("p",{style:"font-size:44px"},["⭐ "+score+" зөв"]),
   h("p",{},[tried+" бодлогоос "+score+"-ыг нь зөв бодлоо."]),
   h("p",{},[isBest&&score>0?"Шинэ дээд дүн! 🥇":"Хамгийн сайн дүн: ⭐ "+best]),
   h("p",{style:"font-size:20px"},["Дараагийн удаа үүнээс ч сайн болно!"]),
   h("button",{class:"ctrl primary",style:"font-size:30px;min-height:84px",onclick:runChallenge},["🔁 Дахин оролдох"]),
   h("button",{class:"ctrl",onclick:home},["🏠 Нүүр"])])]);
  if(score>0)confetti();
 }
}

/* ---------- homework (Даалгавар) ---------- */
var HW_PRAISE=["Ёстой гоё!","Чи чадлаа!","Гайхалтай!","Сайхан бодлоо!"];
var HW_TOPICS=[
 {id:"add10",icon:"➕",title:"10 дотор нэмэх",color:"blue"},
 {id:"add20",icon:"🔟",title:"20 дотор нэмэх",color:"green"},
 {id:"sub20",icon:"➖",title:"20 дотор хасах",color:"pink"},
 {id:"word",icon:"🐑",title:"Бодлого",color:"yellow"},
 {id:"syl",icon:"📖",title:"Үелэж унших",color:"purple"}
];
var HW_INTRO={
 add10:"Эхний тоог хэлээд, цааш нэмэх тоогоор тоолно.",
 add20:"10 хүртэл нөхөж нэмнэ. Ингэвэл амархан!",
 sub20:"Эхлээд 10 хүртэл хасна. Дараа нь үлдсэнийг хасна.",
 word:"Бодлогыг 5 алхамаар бодно.",
 syl:"Амаа ангайж удаан хэлээд, хэдэн хэсэгтэй болохыг тоолно."
};
var hwBest=load("bn_hw",{});
var hw={topic:null,ex:-1,idx:0,items:[]};
function kindOf(i){return ["sheep","goat","shagai","stone"][i%4];}
function numOpts(ans){var c=[ans-1,ans+1,ans-2,ans+2,ans+3,ans-3].filter(function(n){return n>=0&&n<=20;});return shuffle([ans].concat(shuffle(c).slice(0,3))).map(function(n){return {v:n,l:String(n)};});}
/* ten-frames */
function fr(parts){var cells=[];parts.forEach(function(p){for(var i=0;i<p[1];i++)cells.push(p[0]);});while(cells.length<10)cells.push("e");return '<span class="tf">'+cells.map(function(c){return '<i class="d-'+c+'"></i>';}).join("")+'</span>';}
function frames(){return '<span class="tfs">'+Array.prototype.join.call(arguments,"")+'</span>';}
function pics(k,n,sz){return picGroup(k,n,undefined,sz||40);}
function seqFrom(a,b){var s=[];for(var i=1;i<=b;i++)s.push(a+i);return s.join(", ");}

function mkAdd10(a,b,k){
 var s=a+b,kd=kindOf(k);
 return {eq:a+" + "+b+" = ?",vis:pics(kd,a)+'<span class="op">+</span>'+pics(kd,b),
  stages:[{q:"Хариу хэд вэ?",opts:numOpts(s),ans:s,hint:"Эхний тоог хэлээд, цааш нэмэх тоогоор хуруугаа нугалж тоол."}],
  steps:[
   {t:"Эхний тоо "+a+". Бид "+a+" гэж хэлнэ.",v:pics(kd,a)},
   {t:"Цааш "+b+" тоолно: "+seqFrom(a,b)+".",v:pics(kd,a)+'<span class="op">+</span>'+pics(kd,b)},
   {t:"Бүгд "+s+" болов. "+a+" + "+b+" = "+s+" ✅",v:pics(kd,s)}]};
}
function mkAdd20(a,b){
 var s=a+b,need=10-a,rest=b-need;
 return {eq:a+" + "+b+" = ?",vis:frames(fr([["b",a]]),fr([["o",b]])),
  stages:[{q:"Хариу хэд вэ?",opts:numOpts(s),ans:s,hint:"Эхлээд 10 болгоё. "+a+" + ? = 10 гэж бод. Дараа нь нэмэх тооны үлдсэн хэсгийг нэм."}],
  steps:[
   {t:"Эхлээд "+a+" + ? = 10 гэж бодно. "+a+"-д "+need+" нэмбэл 10 болно.",v:fr([["b",a],["o",need]])},
   {t:"Нэмэх тоо "+b+" = "+need+" + "+rest+". Нэг хэсгийг нь 10 болгоход ашиглана.",v:frames(fr([["o",need],["g",rest]]))},
   {t:"Эхлээд "+a+" + "+need+" = 10.",v:fr([["b",10]])},
   {t:"Дараа нь 10 + "+rest+" = "+s+".",v:frames(fr([["b",10]]),fr([["g",rest]]))},
   {t:"Хариу: "+a+" + "+b+" = "+s+" ✅",v:frames(fr([["b",10]]),fr([["g",rest]]))}]};
}
function mkSub20(a,b){
 var s=a-b,one=a-10,rest=b-one;
 return {eq:a+" − "+b+" = ?",vis:frames(fr([["b",10]]),fr([["b",one]])),
  stages:[{q:"Хариу хэд вэ?",opts:numOpts(s),ans:s,hint:"Эхлээд 10 болгоё. "+a+" − ? = 10 гэж бод. Дараа нь хасах тооны үлдсэн хэсгийг хас."}],
  steps:[
   {t:a+" нь 10 ба "+one+". Эхлээд "+a+" − "+one+" = 10 болгоно.",v:frames(fr([["b",10]]),fr([["x",one]]))},
   {t:"Хасах тоо "+b+" = "+one+" + "+rest+". Эхний хэсэг "+one+" хасагдлаа. Дахиад "+rest+" хасна.",v:fr([["b",10]])},
   {t:"Дараа нь 10 − "+rest+" = "+s+".",v:fr([["b",s],["x",rest]])},
   {t:"Хариу: "+a+" − "+b+" = "+s+" ✅",v:fr([["b",s]])}]};
}
function mkWord(w,k){
 var s=w.op==="+"?w.a+w.b:w.a-w.b,sign=w.op==="+"?"+":"−",kd=w.kind,sz=(w.a+w.b>10?34:40);
 var pv=kd?(w.op==="+"?pics(kd,w.a,sz)+'<span class="op">+</span>'+pics(kd,w.b,sz):picGroup(kd,w.a,w.a-w.b,sz)):"";
 var calc="";
 if(w.op==="+"&&w.a<10&&w.a+w.b>10){var nd=10-w.a;calc=" Хялбар болгоё: "+w.a+" + "+nd+" = 10, дараа нь 10 + "+(w.b-nd)+" = "+s+".";}
 if(w.op==="-"&&w.a>10&&w.b>w.a-10){var o1=w.a-10;calc=" Хялбар болгоё: "+w.a+" − "+o1+" = 10, дараа нь 10 − "+(w.b-o1)+" = "+s+".";}
 return {story:w.story,vis:pv,
  stages:[
   {q:"Нэмэх үү, хасах уу?",opts:shuffle([{v:"+",l:"➕ Нэмнэ"},{v:"-",l:"➖ Хасна"}]),ans:w.op==="+"?"+":"-",txt:true,hint:"Бодлогоо дахин уншаад бод: тоо олон болсон уу, цөөн болсон уу? Олон болбол нэмнэ. Цөөн болбол хасна."},
   {q:"Бодолт: "+w.a+" "+sign+" "+w.b+" = ?",opts:numOpts(s),ans:s,hint:"Хуруугаараа тоол. Эсвэл эхлээд 10 болгоод бод."}],
  steps:[
   {t:"Юу мэдэгдэж байна? Хоёр тоо: "+w.a+" ба "+w.b+".",v:pv},
   {t:"Юу асууж байна? "+w.ask,v:pv},
   {t:"Ямар үйлдэл вэ? "+w.why+" Тиймээс "+(w.op==="+"?"нэмнэ ➕":"хасна ➖")+".",v:pv},
   {t:"Бодолт: "+w.a+" "+sign+" "+w.b+" = "+s+"."+calc,v:'<span class="hw-eq">'+w.a+" "+sign+" "+w.b+" = "+s+"</span>"},
   {t:"Хариу: "+w.res+" ✅",v:pv}]};
}
function tileHtml(parts){return '<span class="tfs">'+parts.map(function(p,i){return '<span class="syl-t" style="'+toneStyle(KID_ORDER[i%KID_ORDER.length])+'">'+p+'</span>';}).join("")+'</span>';}
function mkSyl(parts,mode){
 var w=parts.join(""),n=parts.length,split=parts.join("-");
 var steps=n>1?[
  {t:"Үг: "+w+". Амаа ангайж удаан хэл: "+split+".",v:tileHtml([w])},
  {t:"Амаагаа "+n+" удаа ангайлаа. Тэгэхээр "+n+" үе.",v:tileHtml(parts)},
  {t:"Үе бүрт эгшиг байдаг. Эгшиг: а, о, у, э, ө, ү, и, я, е, ё, ю.",v:tileHtml(parts)},
  {t:"Зөв: "+split+" ✅",v:tileHtml(parts)}
 ]:[
  {t:"Үг: "+w+". Амаа ангайж удаан хэл.",v:tileHtml([w])},
  {t:"Амаагаа 1 удаа ангайлаа. Тэгэхээр 1 үе.",v:tileHtml([w])},
  {t:"Нэг үетэй үгийг салгахгүй. Зөв: "+w+" ✅",v:tileHtml([w])}];
 var st;
 if(mode==="count"){st={q:"Хэдэн үетэй вэ?",opts:shuffle([1,2,3,4]).map(function(x){return {v:x,l:x+" үе"};}),ans:n,txt:true,hint:"Амаагаа хэдэн удаа ангайж байна вэ? Хуруугаараа тоол."};}
 else{st={q:"Үеэр нь зөв салгасныг сонго.",opts:shuffle(mode).map(function(o){return {v:o,l:o};}),ans:split,txt:true,hint:"Амаа ангайж удаан хэл. Үе бүрт нэг эгшиг байх ёстой."};}
 return {eq:w,big:true,vis:"",stages:[st],steps:steps};
}
var HW_WORDS=[
 {story:"Хотонд 7 хонь байв. Бэлчээрээс 5 хонь орж ирэв. Хотонд хэдэн хонь болов?",kind:"sheep",a:7,op:"+",b:5,ask:"Хотонд хэдэн хонь болсныг.",why:"Хонь орж ирсэн. Хонь олон болсон.",res:"Хотонд 12 хонь болов."},
 {story:"Хашаанд 6 ямаа байв. Бэлчээрээс 3 ямаа орж ирэв. Хашаанд хэдэн ямаа болов?",kind:"goat",a:6,op:"+",b:3,ask:"Хашаанд хэдэн ямаа болсныг.",why:"Ямаа орж ирсэн. Ямаа олон болсон.",res:"Хашаанд 9 ямаа болов."},
 {story:"Хотонд 9 хонь байв. 4 хонь бэлчээрт гарав. Хотонд хэдэн хонь үлдэв?",kind:"sheep",a:9,op:"-",b:4,ask:"Хотонд хэдэн хонь үлдсэнийг.",why:"Хонь гарч явсан. Хонь цөөрсөн.",res:"Хотонд 5 хонь үлдэв."},
 {story:"Айлд 8 тэмээ байв. Дахиад 5 тэмээ нэмэгдэв. Нийт хэдэн тэмээ болов?",kind:null,a:8,op:"+",b:5,ask:"Нийт хэдэн тэмээ болсныг.",why:"Тэмээ нэмэгдсэн. Тэмээ олон болсон.",res:"Нийт 13 тэмээ болов."},
 {story:"Уяанд 14 адуу байв. 6 адуу гарч явав. Уяанд хэдэн адуу үлдэв?",kind:null,a:14,op:"-",b:6,ask:"Уяанд хэдэн адуу үлдсэнийг.",why:"Адуу гарч явсан. Адуу цөөрсөн.",res:"Уяанд 8 адуу үлдэв."},
 {story:"Дорж 7 шагай, дүү нь 9 шагай цуглуулав. Хамтдаа хэдэн шагай вэ?",kind:"shagai",a:7,op:"+",b:9,ask:"Хамтдаа хэдэн шагай болсныг.",why:"Хоёр хүүгийн шагайг хамтад нь авна. Шагай олон болно.",res:"Хамтдаа 16 шагай болов."},
 {story:"Бат 12 шагайтай байв. Найздаа 5 шагай өгөв. Бат хэдэн шагайтай үлдэв?",kind:"shagai",a:12,op:"-",b:5,ask:"Бат хэдэн шагайтай үлдсэнийг.",why:"Шагайг өгсөн. Шагай цөөрсөн.",res:"Бат 7 шагайтай үлдэв."}
];
/* worked example + practice items per topic */
function hwExample(id){
 if(id==="add10")return mkAdd10(4,3,0);
 if(id==="add20")return mkAdd20(8,5);
 if(id==="sub20")return mkSub20(14,6);
 if(id==="word")return mkWord(HW_WORDS[0],0);
 return mkSyl(["тэ","мээ"],["тэ-мээ","тэм-ээ","тэмэ-э"]);
}
function hwItems(id){
 var L=[];
 if(id==="add10")[[2,3],[5,2],[4,4],[6,3],[3,7],[8,2]].forEach(function(p,i){L.push(mkAdd10(p[0],p[1],i+1));});
 if(id==="add20")[[9,4],[7,5],[6,7],[8,6],[9,7],[7,8]].forEach(function(p){L.push(mkAdd20(p[0],p[1]));});
 if(id==="sub20")[[12,5],[15,7],[13,4],[17,9],[14,8],[16,7]].forEach(function(p){L.push(mkSub20(p[0],p[1]));});
 if(id==="word")HW_WORDS.slice(1).forEach(function(w,i){L.push(mkWord(w,i));});
 if(id==="syl"){
  L.push(mkSyl(["я","маа"],["я-маа","ям-аа","яма-а"]));
  L.push(mkSyl(["но","хой"],["но-хой","нох-ой","нохо-й"]));
  L.push(mkSyl(["хур","га"],["хур-га","ху-рга","хург-а"]));
  L.push(mkSyl(["у","на","га"],"count"));
  L.push(mkSyl(["хонь"],"count"));
  L.push(mkSyl(["ша","гай"],["ша-гай","шаг-ай","ша-га-й"]));
 }
 L.forEach(function(d){(d.stages||[]).forEach(function(st){if(st.opts&&st.opts.length>1)st.opts=shuffle(st.opts);});});
 return L.map(function(d){return {d:d,stage:0,wrong:[[],[]],walk:-1,walked:false,helped:false,solved:false};});
}
function hwTopicInfo(id){return HW_TOPICS.filter(function(t){return t.id===id;})[0];}
function hwBack(label){return h("button",{class:"ctrl",onclick:label==="menu"?hwMenu:function(){hwTopic(hw.topic);}},[label==="menu"?"◀ Даалгавар":"◀ Буцах"]);}

function hwMenu(){
 var btns=HW_TOPICS.map(function(t){
  var b=hwBest[t.id]||0;
  return h("button",{class:"menu-btn hw-btn c-"+t.color,onclick:function(){hwTopic(t.id);}},[h("span",{},[t.icon+" "+t.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / 6"])]);
 });
 mount([top(true),h("h1",{class:"title",style:"font-size:clamp(36px,8vw,56px)"},["✏️ Даалгавар"]),
  h("p",{class:"sub"},["Юуг сурмаар байна? Эхлээд жишээг хамт үзнэ. Дараа нь чи өөрөө бодно!"]),
  h("div",{class:"big-menu"},btns)]);
}
function hwTopic(id){
 var t=hwTopicInfo(id);hw.topic=id;
 mount([top(true),h("h2",{class:"screen-title"},[t.icon+" "+t.title]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-"+t.color,onclick:function(){hw.ex=-1;hwLearn();}},["💡 Жишээгээр сурья"]),
   h("button",{class:"menu-btn hw-btn c-orange",onclick:function(){hw.idx=0;hw.items=hwItems(id);hwPractice();}},["✍️ Одоо чи бод"])]),
  h("div",{class:"ctrls",style:"margin-top:18px"},[hwBack("menu")])]);
}
/* step-by-step view (shared by example and walkthrough) */
function stepList(steps,k){
 var box=h("div",{class:"steps"});
 for(var i=0;i<=k;i++){
  var c=KID_ORDER[i%KID_ORDER.length];
  box.appendChild(h("div",{class:"step"+(i===k?" cur pop":""),style:toneStyle(c)},[h("span",{class:"snum"},[String(i+1)]),h("span",{class:"stxt"},[steps[i].t])]));
 }
 return box;
}
function hwLearn(){
 var t=hwTopicInfo(hw.topic),ex=hwExample(hw.topic),k=hw.ex,n=ex.steps.length;
 var kids=[h("div",{class:"msg"},[HW_INTRO[hw.topic]])];
 if(ex.story)kids.push(h("div",{class:"story hw-story"},[ex.story]));
 else kids.push(h("div",{class:ex.big?"hw-word":"hw-eq"},[ex.eq]));
 var shown=k>=0?ex.steps[k].v:ex.vis;
 if(shown)kids.push(h("div",{class:"hw-vis",html:shown}));
 if(k>=0)kids.push(stepList(ex.steps,k));
 var btns=[];
 if(k<n-1)btns.push(h("button",{class:"ctrl primary",onclick:function(){hw.ex++;hwLearn();}},["Дараагийн алхам ▶"]));
 else{
  btns.push(h("div",{class:"feedback fb-ok pop"},["Чи ойлголоо! 🎉"]));
  btns.push(h("button",{class:"ctrl primary",onclick:function(){hw.idx=0;hw.items=hwItems(hw.topic);hwPractice();}},["✍️ Одоо чи бод"]));
  btns.push(h("button",{class:"ctrl",onclick:function(){hw.ex=-1;hwLearn();}},["🔁 Дахин үзэх"]));
 }
 if(k>=0)kids.push(h("div",{class:"counter"},["Алхам "+(k+1)+" / "+n]));
 kids.push(h("div",{class:"ctrls"},btns));
 mount([top(true),h("h2",{class:"screen-title"},["💡 Жишээгээр сурья · "+t.title]),h("div",{class:"card"},kids),h("div",{class:"ctrls",style:"margin-top:14px"},[hwBack("topic")])]);
}
/* practice */
function hwPractice(){
 if(hw.idx>=hw.items.length)return hwFinish();
 var t=hwTopicInfo(hw.topic),it=hw.items[hw.idx],d=it.d,st=d.stages[it.stage]||d.stages[d.stages.length-1];
 var prog=h("div",{class:"progress"});hw.items.forEach(function(x,i){prog.appendChild(h("span",{class:x.solved?"on":(i===hw.idx?"cur":"")},["⭐"]));});
 var kids=[];
 if(d.story)kids.push(h("div",{class:"story hw-story"},[d.story]));else kids.push(h("div",{class:d.big?"hw-word":"hw-eq"},[d.eq]));
 if(it.walk>=0){
  kids.push(h("div",{class:"feedback fb-no"},[h("span",{class:"big"},["Зүгээр, хамт бодъё! 🤝"]),"Алхам алхмаар харъя."]));
  var v=d.steps[it.walk].v;if(v)kids.push(h("div",{class:"hw-vis",html:v}));
  kids.push(stepList(d.steps,it.walk));
  var last=it.walk>=d.steps.length-1;
  kids.push(h("div",{class:"ctrls"},[last?h("button",{class:"ctrl primary",onclick:function(){it.walk=-1;it.walked=true;it.helped=true;it.stage=0;it.wrong=[[],[]];hwPractice();}},["Одоо би өөрөө бодъё 💪"]):h("button",{class:"ctrl primary",onclick:function(){it.walk++;hwPractice();}},["Дараагийн алхам ▶"])]));
 } else {
  if(d.vis)kids.push(h("div",{class:"hw-vis",html:d.vis}));
  if(d.stages.length>1&&it.stage>=1)kids.push(h("div",{class:"chip-done"},["✅ "+(d.stages[0].ans==="+"?"Нэмнэ ➕":"Хасна ➖")]));
  kids.push(h("div",{class:"msg"},[st.q]));
  var wr=it.wrong[Math.min(it.stage,1)],answers=h("div",{class:"answers"});
  st.opts.forEach(function(o,i){
   var isW=wr.indexOf(o.v)>=0,isR=it.solved&&o.v===st.ans;
   var b=h("button",{class:"ans"+(st.txt?" txt":"")+(isW?" wrong":"")+(isR?" right":""),"aria-label":"Хариу "+o.l,style:toneStyle(KID_ORDER[(i+1)%KID_ORDER.length]),onclick:function(){hwTap(o.v);}},[o.l]);
   if(it.solved||isW)b.disabled=true;answers.appendChild(b);
  });
  kids.push(answers);
  var fb;
  if(it.solved)fb=h("div",{class:"feedback fb-ok pop"},[it.helped?"Сайн байна! 💪 Дараагийн удаа бүр хурдан болно.":HW_PRAISE[hw.idx%HW_PRAISE.length]+" ⭐"]);
  else if(wr.length>0)fb=h("div",{class:"feedback fb-no pop"},[h("span",{class:"big"},["Дахиад нэг оролдоод үз 💪"]),"Зөвлөгөө: "+st.hint]);
  else if(it.stage>0)fb=h("div",{class:"feedback fb-ok pop"},["Зөв! 👍 Одоо дараагийн алхам."]);
  else fb=h("div",{class:"feedback"},["Бод, дараа нь хариугаа товш."]);
  kids.push(fb);
  if(it.solved)kids.push(h("button",{class:"ctrl primary",onclick:function(){hw.idx++;hwPractice();}},[hw.idx===hw.items.length-1?"Дуусгах 🏁":"Дараагийн ▶"]));
 }
 mount([top(true),h("h2",{class:"screen-title"},["✍️ Одоо чи бод · "+t.title]),h("div",{class:"counter",style:"text-align:center;margin-bottom:8px"},["Даалгавар "+(hw.idx+1)+" / "+hw.items.length]),prog,h("div",{class:"card",style:"margin-top:10px"},kids),h("div",{class:"ctrls",style:"margin-top:14px"},[hwBack("topic")])]);
}
window.__hwAns=function(){var it=hw.items[hw.idx];if(!it)return null;var st=it.d.stages[it.stage];return st?{ans:st.ans,label:st.opts.filter(function(o){return o.v===st.ans;})[0].l,wrong:st.opts.filter(function(o){return o.v!==st.ans;})[0].l}:null;};
function hwTap(v){
 var it=hw.items[hw.idx],d=it.d,st=d.stages[it.stage];if(it.solved||it.walk>=0)return;
 if(v===st.ans){
  if(it.stage>=d.stages.length-1){it.solved=true;if(!it.helped)addStars(1);hwPractice();confetti();}
  else{it.stage++;hwPractice();}
 } else {
  var w=it.wrong[Math.min(it.stage,1)];if(w.indexOf(v)<0)w.push(v);
  if(!it.walked&&w.length>=2)it.walk=0;
  hwPractice();
 }
}
function hwFinish(){
 var good=hw.items.filter(function(x){return !x.helped;}).length,n=hw.items.length;var cup=earnTrophy("hw:"+hw.topic,n>0&&hw.items.every(function(x){return x.solved;}));
 if(good>(hwBest[hw.topic]||0)){hwBest[hw.topic]=good;save("bn_hw",hwBest);}
 mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),
  h("p",{},["Өөрөө бодсон: ⭐ "+good+" / "+n]),
  h("p",{},[good===n?"Ёстой гоё! Бүгдийг өөрөө бодлоо!":"Сайн байна! Дахин бодвол бүр сайн болно."]),
  h("div",{class:"progress"},[h("span",{class:"on"},[cup?"🏆":"⭐"])]),
  h("button",{class:"ctrl primary",onclick:function(){hw.idx=0;hw.items=hwItems(hw.topic);hwPractice();}},["🔁 Дахин бодох"]),
  h("button",{class:"ctrl",onclick:hwMenu},["✏️ Бусад сэдэв"]),
  h("button",{class:"ctrl",onclick:home},["🏠 Нүүр"])])]);
 confetti();
}

/* ======================= GRADE 2 (2-р анги) ======================= */
function shuffle(a){var b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=b[i];b[i]=b[j];b[j]=t;}return b;}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
var g2=load("bn2",{read:{},badge:{},mt:{},dict:{}});
["read","badge","mt","dict"].forEach(function(k){if(!g2[k])g2[k]={};});
function g2save(){save("bn2",g2);}
function setBadge(k,good){if(good>(g2.badge[k]||0)){g2.badge[k]=good;g2save();}}
function btn(cls,label,fn,st){return h("button",{class:cls,onclick:fn,style:st||""},[label]);}
function bk(label,fn){var b=h("div",{class:"ctrls",style:"margin-top:14px"},[btn("ctrl",label,fn)]);b.bnBack=fn;return b;}

/* ---------- grade picker & menus ---------- */
function gradePicker(){
 bnSubjectGrade=0;bnSubjectType="";
 mount([top(false,true),h("img",{class:"logo-main",src:"data:image/jpeg;base64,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",alt:"Бяцхан найз"}),
  h("p",{class:"sub"},["Та хэддүгээр ангид сурдаг вэ?"]),
  h("div",{class:"big-menu"},[
   btn("menu-btn c-blue","1️⃣ 1-р анги",function(){save("bn_grade",1);home1();}),
   btn("menu-btn c-orange","2️⃣ 2-р анги",function(){save("bn_grade",2);home2();}),
   btn("menu-btn c-green","3️⃣ 3-р анги",function(){save("bn_grade",3);home3();}),
   btn("menu-btn c-purple","4️⃣ 4-р анги",function(){save("bn_grade",4);home4();}),
   btn("menu-btn c-pink","5️⃣ 5-р анги",function(){save("bn_grade",5);home5();})]),
  h("p",{class:"legal-links"},[h("a",{href:"./privacy.html"},["🔒 Нууцлалын бодлого"])," · ",h("a",{href:"./terms.html"},["Үйлчилгээний нөхцөл"])])]);
 bnRootHome=true;
}
function home(){var g=load("bn_grade",0);if(g===5)home5();else if(g===4)home4();else if(g===3)home3();else if(g===2)home2();else if(g===1)home1();else gradePicker();}
function refreshVisibleHome(){if(bnRootHome)gradePicker();else home();}
function openRootHome(){gradePicker();}
function home2(){
 save("bn_grade",2);
 mount([top(false),h("h1",{class:"title"},["Бяцхан найз 🐑"]),
  h("p",{class:"sub"},["2-р анги · Хамт сурья!"]),gateNote(),
  subjectMenu(2,[
   gb("menu-btn c-blue","📖 Хурдан унших",g2Read,true),
   gb("menu-btn c-green","🏞️ Гол, нуур",function(){gnMenu(2);},false),
   gb("menu-btn c-green","✏️ Цээж бичиг",g2Dict,false),
   gb("menu-btn c-purple","📏 Зөв бичих дүрэм",g2Rules,false),
   gb("menu-btn c-orange","🔢 Тоо бодох",g2Math,true),
   gb("menu-btn c-pink","✖️ Хүрд цээжлэх",function(){mtCtx=MT_G2;mtMenu();},false),
   gb("menu-btn c-yellow","🎒 Даалгавар",g2Hw,false),
   btn("ctrl","🎓 Анги солих",gradePicker)],home2)]);
}

/* ---------- generic quiz engine ---------- */
function qzRun(cfg){
 cfg.items.forEach(function(d){(d.stages||[]).forEach(function(st){if(st.opts&&st.opts.length>1)st.opts=shuffle(st.opts);});});
 var S={idx:0,items:cfg.items.map(function(d){return {d:d,stage:0,wrong:[[],[]],walk:-1,walked:false,perfect:true,solved:false};})};
 window.__qzAns=function(){var it=S.items[S.idx];if(!it)return null;var st=it.d.stages[it.stage];if(!st)return null;var ok=st.opts.filter(function(o){return o.v===st.ans;})[0];var bad=st.opts.filter(function(o){return o.v!==st.ans&&it.wrong[Math.min(it.stage,1)].indexOf(o.v)<0;});return {label:ok.l,wrong:bad.length?bad[0].l:null,count:S.items.length};};
 function render(){
  if(S.idx>=S.items.length)return fin();
  var it=S.items[S.idx],d=it.d,st=d.stages[it.stage];
  var prog=h("div",{class:"progress"});S.items.forEach(function(x,i){prog.appendChild(h("span",{class:x.solved?"on":(i===S.idx?"cur":"")},["⭐"]));});
  var kids=[];
  if(d.story)kids.push(h("div",{class:"story hw-story"},[d.story]));
  if(d.eq)kids.push(h("div",{class:d.big?"hw-word":"hw-eq"},[d.eq]));
  if(it.walk>=0){
   kids.push(h("div",{class:"feedback fb-no"},[h("span",{class:"big"},["Зүгээр, хамт бодъё! 🤝"]),"Алхам алхмаар харъя."+(d.walkAfter===1?" Зөвлөгөө: "+st.hint:"")]));
   var v=d.steps[it.walk].v||(d.visFn?d.visFn(true):null);if(v)kids.push(h("div",{class:"hw-vis",html:v}));
   kids.push(stepList(d.steps,it.walk));
   var last=it.walk>=d.steps.length-1;
   kids.push(h("div",{class:"ctrls"},[last?btn("ctrl primary","Одоо би өөрөө бодъё 💪",function(){it.walk=-1;it.walked=true;it.stage=0;it.wrong=[[],[]];render();}):btn("ctrl primary","Дараагийн алхам ▶",function(){it.walk++;render();})]));
  } else {
   var vv=d.visFn?d.visFn(it.wrong[Math.min(it.stage,1)].length>0):d.vis;
   var passage=vv?h("div",{class:"hw-vis",html:vv}):null;
   var rp=d.readText?readingRec():null;
   if(rp){
    var slot=rp.querySelector("[data-rec-slot]");
    if(passage&&slot) slot.appendChild(passage);
    kids.push(rp);
   } else if(passage) kids.push(passage);
   if(it.stage>=1&&d.stages[0].done)kids.push(h("div",{class:"chip-done"},["✅ "+d.stages[0].done]));
   kids.push(h("div",{class:"msg"},[st.q]));
   var wr=it.wrong[Math.min(it.stage,1)],answers=h("div",{class:"answers"});
   st.opts.forEach(function(o,i){
    var isW=wr.indexOf(o.v)>=0,isR=it.solved&&o.v===st.ans;
    var b=h("button",{class:"ans"+(st.txt?" txt":"")+(isW?" wrong":"")+(isR?" right":""),"aria-label":"Хариу "+o.l,style:toneStyle(KID_ORDER[(i+1)%KID_ORDER.length]),onclick:function(){tap(o.v);}},[o.l]);
    if(it.solved||isW)b.disabled=true;answers.appendChild(b);
   });
   kids.push(answers);
   var fb;
   if(it.solved)fb=h("div",{class:"feedback fb-ok pop"},[it.walked?"Сайн байна! 💪 Дараагийн удаа бүр хурдан болно.":(it.perfect?HW_PRAISE[S.idx%HW_PRAISE.length]+" ⭐":"Зөв! Сайн байна! 👍")]);
   else if(wr.length>0)fb=h("div",{class:"feedback fb-no pop"},[h("span",{class:"big"},["Дахиад нэг оролдоод үз 💪"]),"Зөвлөгөө: "+st.hint]);
   else if(it.stage>0)fb=h("div",{class:"feedback fb-ok pop"},["Зөв! 👍 Одоо дараагийн алхам."]);
   else fb=h("div",{class:"feedback"},[d.prompt||"Бод, дараа нь хариугаа товш."]);
   kids.push(fb);
   if(it.solved)kids.push(btn("ctrl primary",S.idx===S.items.length-1?"Дуусгах 🏁":"Дараагийн ▶",function(){S.idx++;render();}));
  }
  mount([top(true),h("h2",{class:"screen-title"},[cfg.title]),h("div",{class:"counter",style:"text-align:center;margin-bottom:8px"},["Даалгавар "+(S.idx+1)+" / "+S.items.length]),prog,h("div",{class:"card",style:"margin-top:10px"},kids),bk(cfg.backLabel||"◀ Буцах",cfg.back)]);
 }
 function tap(v){
  var it=S.items[S.idx],d=it.d,st=d.stages[it.stage];if(it.solved||it.walk>=0)return;
  if(v===st.ans){
   if(it.stage>=d.stages.length-1){it.solved=true;if(it.perfect)addStars(1);render();confetti();}
   else{it.stage++;render();}
  } else {
   it.perfect=false;var w=it.wrong[Math.min(it.stage,1)];if(w.indexOf(v)<0)w.push(v);
   if(!it.walked&&w.length>=(d.walkAfter||2)&&d.steps&&d.steps.length)it.walk=0;
   render();
  }
 }
 function fin(){
  var n=S.items.length,good=S.items.filter(function(x){return x.perfect;}).length,extra=cfg.onDone?cfg.onDone(good,n):"";
  var cup=earnTrophy("quiz:"+cfg.title+":"+String(cfg.again||cfg.back),n>0&&S.items.every(function(x){return x.solved;}));
  var kids=[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),
   h("p",{},["Нэг оролдоод зөв хийсэн: ⭐ "+good+" / "+n]),
   h("p",{},[good===n?"Ёстой гоё! Бүгдийг өөрөө бодлоо!":"Сайн байна! Дахин хийвэл бүр сайн болно."])];
  if(extra)kids.push(h("p",{},[extra]));
  kids.push(h("div",{class:"progress"},[h("span",{class:"on"},[cup?"🏆":"⭐"])]));
  if(cfg.again)kids.push(btn("ctrl primary","🔁 Дахин хийх",cfg.again));
  kids.push(btn("ctrl",cfg.backLabel||"◀ Буцах",cfg.back));
  kids.push(btn("ctrl","🏠 Нүүр",home));
  mount([top(true),h("div",{class:"card finish"},kids)]);confetti();
 }
 render();
}
function mkOpts(strs){return shuffle(strs).map(function(s){return {v:s,l:s};});}

/* generic stepper (worked example / tricks) */
function g2Stepper(o){
 var k=-1,n=o.steps.length;
 function draw(){
  var kids=[];
  if(o.intro)kids.push(h("div",{class:"msg"},[o.intro]));
  if(o.story)kids.push(h("div",{class:"story hw-story"},[o.story]));
  if(o.eq)kids.push(h("div",{class:o.big?"hw-word":"hw-eq"},[o.eq]));
  var shown=k>=0?o.steps[k].v:o.vis;
  if(shown)kids.push(h("div",{class:"hw-vis",html:shown}));
  if(k>=0)kids.push(stepList(o.steps,k));
  var bs=[];
  if(k<n-1)bs.push(btn("ctrl primary","Дараагийн алхам ▶",function(){k++;draw();}));
  else{
   kids.push(h("div",{class:"feedback fb-ok pop"},["Чи ойлголоо! 🎉"]));
   (o.endBtns||[]).forEach(function(b){bs.push(btn("ctrl"+(b.primary?" primary":""),b.label,b.fn));});
   bs.push(btn("ctrl","🔁 Дахин үзэх",function(){k=-1;draw();}));
  }
  if(k>=0)kids.push(h("div",{class:"counter"},["Алхам "+(k+1)+" / "+n]));
  kids.push(h("div",{class:"ctrls"},bs));
  mount([top(true),h("h2",{class:"screen-title"},[o.title]),h("div",{class:"card"},kids),bk(o.backLabel||"◀ Буцах",o.back)]);
 }
 draw();
 if(o.onEnd){/* called by endBtns */}
}

/* ---------- a. Хурдан унших ---------- */
var G2_TEXTS=[
 {id:"t1",icon:"🌅",title:"Өглөөний ажил",text:"Өглөө боллоо. Нар мандлаа. Аав адуугаа тууж ирлээ. Ээж үнээгээ саалаа. Би хургаа гаргалаа. Дүү минь ишиг барилаа. Нохой маань хот тойрон хуцав. Хонь, ямаа бэлчээрт гарлаа. Аав морио эмээллээд адуу руу явлаа. Ээж сүүгээ тогоонд хийлээ. Би тугалд өвс өглөө. Эмээ маань айраг бүлэв. Өглөөний нар дулаахан байлаа. Манай айлд мал олон. Бид бүгдээрээ малдаа хайртай. Өглөөний ажил дууслаа. Одоо бид цайгаа ууна. Дараа нь би сургуульдаа явна. Ах маань тугалаа уяна. Бяцхан дүү маань хургатай тоглоно. Ээж үнээ, тугалаа салгана. Би дүүдээ тусална. Нохой маань сүүлээ шарван гүйнэ. Би цүнхээ үүрээд сургууль руугаа алхана. Замдаа найзтайгаа уулзана. Бид хоёр хамтдаа явна. Орой гэртээ ирээд малдаа тусална. Аав, ээж минь намайг магтана."},
 {id:"t2",icon:"🐑",title:"Мал ээжийгээ дуудна",text:"Гүү унагаа янцгаан дууддаг. Хонь хургаа майлан дууддаг. Ямаа ишгээ майлан дууддаг. Үнээ тугалаа мөөрөн дууддаг. Ингэ ботгоо буйлан дууддаг. Тэмээ ботгоо үнэрлэж таньдаг. Нохой хотоо манаж хуцдаг. Мал бүр өөр өөр дуутай. Би эдгээр дууг сайн мэднэ. Ээж намайг нэрээр минь дуудна. Би ээжийнхээ дууг сонсоод гүйж очно. Орой болоход мал хотондоо ирнэ. Төл бүр ээжийгээ олж очно. Эх мал төлийнхөө дууг таньдаг. Бид малаа хайрлаж, дууг нь сонсдог. Малтай айл хөгжилтэй байдаг. Хавар болж, мал төллөнө. Хонь хургаа үнэрлэж, долооно. Эх мал төлөө хамгаална. Хүйтэн шөнө бид хургыг дулаан байранд оруулна. Хурганд сүү өгч, асран халамжилна. Төл том болоод ээжийнхээ араас дагаж гүйнэ. Би төлийг хайрлаж, хамгаалдаг. Мал маань бидний баялаг. Бид малдаа хайртай, мал маань бидэнд хайртай."},
 {id:"t3",icon:"🏞️",title:"Миний нутаг",text:"Манай нутаг сайхан. Хөх тэнгэр, ногоон тал, тунгалаг гол бий. Хадны ёроолд аргаль, янгир бэлчинэ. Талд хонь, ямаа, адуу бэлчинэ. Голын хөвөөнд шувуу дуулна. Уулын оройд цас цайрна. Зун цэцэг дэлгэрнэ. Намар өвс шарлана. Өвөл цас орно. Хавар ногоо цухуйна. Би нутгийнхаа уул, гол, талыг хайрлана. Манай айл энэ нутагт олон жил амьдарсан. Би энд төрсөн. Би энд өссөн. Нутаг минь миний гэр. Би нутгаараа бахархана. Зун нутаг минь ногоон хивс шиг харагдана. Өвөл цагаан нөмрөг нөмөрнө. Би нутгийнхаа гоо сайхныг хэзээ ч мартахгүй. Өглөө нар уулын цаанаас мандана. Малчид малаа бэлчээрт гаргана. Зун бид голд орж, усанд сэлнэ. Намар аавтайгаа хадлан хадна. Өвөл бид чаргаар гулгана. Би нутгийнхаа байгалийг хамгаална. Гол мөрний усыг бохирдуулахгүй."},
 {id:"t4",icon:"🐎",title:"Өвгөн аавын үг",text:"Өвгөн аав морио эмээллэв. Би дөрөөг нь барьж өглөө. Өвгөн аав надад морь унахыг зааж өглөө. «Жолоогоо зөөлөн барь» гэж хэлэв. «Нуруугаа эгц байлга» гэж хэлэв. Би мориндоо мордож, алхуулав. Морин минь тайван алхав. Бид хоёр уулын бэлээр явлаа. Салхи сэвэлзэн үлээв. Өвгөн аав инээмсэглэв. «Чи сайн сурч байна» гэж магтав. Би их баярлав. Орой бид гэртээ харилаа. Би морио уяанд уяв. Мориндоо өвс өглөө. Өвгөн аавын үгийг би мартахгүй. Маргааш нь өвгөн аав дахин морь унуулав. Би жолоогоо зөөлөн барилаа. Нуруугаа эгц байлгалаа. Морь минь шогшиж эхлэв. Өвгөн аав хажуугаас минь харж явлаа. Бид уулын бэлээс алсыг харлаа. «Одоо чи сайн морьтон болж байна» гэж хэлэв. Ногоон тал, цэнхэр гол, цагаан гэрүүд үзэгдэнэ. Би мориноосоо бууж, мориндоо өвс өглөө."},
 {id:"t5",icon:"💪",title:"Зоригтой Бат",text:"Шөнө болов. Нэг хурга бэлчээрт үлдсэн байв. Гадаа харанхуй, хүйтэн байлаа. Нохой хуцаж эхлэв. Бат айсангүй. Тэр гар чийдэн барьж гарав. Харанхуйд зам муу харагдана. Бат чийдэнгээрээ газар гэрэлтүүлэв. Гэнэт хурга майлах дуу гарав. Бат дууг нь дагаж явав. Тэр хургаа оллоо. Хурга чичирч байв. Бат хургаа тэвэрч авлаа. Тэгээд гэртээ авчирлаа. Ээж нь хаалга нээж угтав. Аав Батыг магтав. «Чи зоригтой хүү байна» гэв. Бат инээмсэглэв. Хурга дулаан гэрт унтав. Маргааш өглөө нь хурга сэргэсэн байв. Тэр ээж хонио олоод, хөхөө хөхөв. Аав нь «Чи хургыг аварсан. Малд хайртай, зоригтой хүү байна» гэв. Тэр өдрөөс хойш Бат орой бүр малаа тоолдог болов. Нэг ч төл үлдээлгүй, бүгдийг нь хотонд оруулна. Бат мал, амьтанд хайртай. Бат шиг зоригтой, халамжтай байцгаая."}
];
function g2Read(){
 var btns=G2_TEXTS.map(function(t,i){var b=g2.read[t.id]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){if(i>=2&&!hasAccess()){openPaywall();return;}g2ReadText(t);}},[h("span",{},[(i>=2&&!hasAccess()?"🔒 ":"")+t.icon+" "+t.title]),h("span",{class:"hw-badge"},[i>=2&&!hasAccess()?"🔒 Бүтэн эрх":b?"🥇 Хамгийн сайн: 1 минутад "+b+" үг":"Одоохондоо уншаагүй"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📖 Хурдан унших"]),h("p",{class:"sub"},["Нэг эхээ сонго. Нэг минутад хэдэн үг уншихаа үз! Өөрийнхөө өмнөх дүнтэй л харьцуулна."]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home2)]);
}
function g2ReadText(t){
 var words=t.text.split(/\s+/),phase="ready",last=-1,left=60,endedBy="time",startAt=0,elapsed=60;
 function wordsBox(){
  var box=h("div",{class:"rtext"+(phase==="mark"?" pick":"")});
  words.forEach(function(w,i){var s=h("span",{class:"w"+(i<=last?" read":"")+(i===last?" last":""),role:"button","data-i":String(i)},[w]);
   s.addEventListener("click",function(){if(phase==="ready"||phase==="result")return;last=i;
    if(phase==="mark"){screen();return;}
    paint(box);if(phase==="run"&&last===words.length-1){freeze();stopTimer();finish(true);}});
   box.appendChild(s);box.appendChild(document.createTextNode(" "));});
  return box;
 }
 function paint(box){var sp=box.querySelectorAll(".w");for(var i=0;i<sp.length;i++){sp[i].classList.toggle("read",i<=last);sp[i].classList.toggle("last",i===last);}var c=document.getElementById("rdCount");if(c)c.textContent="📍 "+(last+1)+" үг";}
 function screen(){
  var passage=wordsBox();
  var pron=readingRec(phase==="run"?{compact:true}:null);
  var head=pron&&pron.querySelector("[data-rec-head]");
  var slot=pron&&pron.querySelector("[data-rec-slot]");
  var loose=[];
  function place(node){if(head) head.appendChild(node); else loose.push(node);}
  if(phase==="ready"){
   place(h("div",{class:"msg"},["Эхлээд чимээгүй уншаад ав. Бэлэн болохоор «Эхлэх» товш."]));
   place(btn("ctrl primary","▶ Эхлэх · 1 минут",function(){phase="run";left=60;last=-1;startAt=Date.now();elapsed=60;run();},"font-size:30px;min-height:84px"));
  } else if(phase==="mark"){
   place(h("div",{class:"mark-prompt"},[h("b",{},[endedBy==="time"?"⏰ Хугацаа дууслаа!":"✅ Сайн байна!"]),h("span",{},["Хаана хүртэл уншсан бэ? Сүүлийн уншсан үгэн дээрээ дар 👆"])]));
   if(last>=0){
    place(h("div",{class:"msg"},["Чи «"+words[last]+"» үг хүртэл уншсан байна. Нийт "+(last+1)+" үг."]));
    place(btn("ctrl primary","📊 Дүн харах",function(){finish(false);},"min-height:76px"));
   } else place(h("div",{class:"msg"},["Үгээ дарахаар дүн гарна 🙂"]));
  } else {
   place(h("div",{class:"msg",id:"rdMsg"},["Чангаар унш! Хаана хүрснээ товшоорой 👆"]));
  }
  var kids=loose;
  var passageHost=passage;
  if(phase==="run"){
   var used=Math.max(0,Math.min(60,startAt?(Date.now()-startAt)/1000:0));
   var warm=60-used<=10;
   var scroll=h("div",{class:"rd-scroll"},[passage]);
   var fill=h("div",{id:"rdBar",class:"rd-fill"+(warm?" warm":""),style:"height:"+(used/60*100)+"%" });
   var pill=h("div",{id:"rdPill",class:"rd-pill"+(warm?" warm":""),role:"timer","aria-label":"Үлдсэн хугацаа "+left+" секунд"},[
    h("span",{class:"rd-time"},[h("span",{class:"rd-ico","aria-hidden":"true"},["⏱"]),h("span",{id:"rdTime",class:"rd-num"},[String(left)])]),
    h("div",{class:"rd-track","aria-hidden":"true"},[fill])
   ]);
   /* Slim side column: timer pill, then ✅ Дууслаа, then one smart voice button. */
   var side=h("div",{class:"rd-side"},[pill]);
   var doneBtn=btn("ctrl primary rd-done","",function(){freeze();stopTimer();endedBy="btn";phase="mark";screen();});
   doneBtn.setAttribute("aria-label","✅ Дууслаа");
   doneBtn.appendChild(h("span",{class:"rd-done-ico","aria-hidden":"true"},["✅"]));
   doneBtn.appendChild(h("span",{class:"rd-done-txt"},["Дууслаа"]));
   side.appendChild(doneBtn);
   if(pron){
    var rc=pron.querySelector(".rec-ctrls");
    if(rc) side.appendChild(rc);
    /* Status notes stay in the recorder box; hide the long unsupported note in the slim run layout. */
    if(!rc){var un=pron.querySelector(".rec-note");if(un)un.hidden=true;}
   }
   passageHost=h("div",{class:"rd-dock"},[
    h("div",{class:"rd-meta"},[
     h("span",{id:"rdCount",class:"rd-count"},["📍 "+(last+1)+" үг"])
    ]),
    h("div",{class:"rd-stage"},[scroll,h("div",{class:"rd-rail"},[side])])
   ]);
  }
  if(pron&&phase!=="run"){
   /* Before the start and on the "where did you stop" step keep the screen calm: no voice buttons. */
   [".rec-ctrls",".rec-help",".rec-live",".rec-praise",".rec-note"].forEach(function(sel){
    var n=pron.querySelector(sel); if(n) n.hidden=true;
   });
  }
  if(pron){
   if(slot) slot.appendChild(passageHost); else kids.push(passageHost);
   kids.push(pron);
  } else kids.push(passageHost);
  mount([top(true),h("h2",{class:"screen-title"},[t.icon+" "+t.title]),h("div",{class:"card"+(phase==="run"?" rd-live":"")},kids),bk("◀ Бусад эх",g2Read)]);
  if(phase==="run") document.body.classList.add("rd-timing");
 }
 function freeze(){if(endedBy==="time"&&left<=0){elapsed=60;return;}elapsed=Math.max(1,Math.min(60,Math.round((Date.now()-startAt)/1000)));}
 function paintReadBar(){
  var session=rdSession;
  function frame(){
   if(session!==rdSession||phase!=="run") return;
   var b=document.getElementById("rdBar");
   if(!b) return;
   var used=Math.max(0,Math.min(60,(Date.now()-startAt)/1000));
   var shown=Math.max(0,Math.ceil(60-used-1e-6));
   if(used>=60) shown=0;
   b.style.height=(used/60*100)+"%";
   var warm=shown<=10;
   b.classList.toggle("warm",warm);
   var pill=document.getElementById("rdPill");
   if(pill)pill.classList.toggle("warm",warm);
   rdAnim=requestAnimationFrame(frame);
  }
  rdAnim=requestAnimationFrame(frame);
 }
 function run(){
  screen();
  timerId=setInterval(function(){left--;
   var shown=Math.max(left,0);
   var a=document.getElementById("rdTime");
   var pill=document.getElementById("rdPill");
   if(a)a.textContent=String(shown);
   if(pill)pill.setAttribute("aria-label","Үлдсэн хугацаа "+shown+" секунд");
   if(left<=0){stopTimer();elapsed=60;endedBy="time";phase="mark";screen();}},1000);
  paintReadBar();
 }
 function finish(all){
  phase="result";var n=last+1,prev=g2.read[t.id]||0,msg;
  var early=elapsed<60,reliable=elapsed>=10,rate=early?Math.round(n*60/elapsed):n,best=reliable?Math.max(prev,rate):prev;
  if(reliable&&rate>prev){g2.read[t.id]=rate;g2save();}
  if(n>0)addStars(1);
  if(n===0)msg="Зүгээр! Дахиад нэг оролдоод үзье 💪";
  else if(prev===0)msg="Анхны дүн бүртгэгдлээ! Дараагийн удаа өөрийнхөө дүнг давж үз.";
  else if(reliable&&rate>prev)msg="Өмнөхөөсөө илүү хурдан уншлаа! 🥇 Өмнөх: 1 минутад "+prev+" үг.";
  else msg="Хамгийн сайн дүн: 1 минутад "+best+" үг. Дараагийн удаа бүр сайн болно!";
  var fk=[h("div",{class:"trophy"},[n>0?"🏆":"🌟"]),h("h2",{},[all?"Бүх эхийг уншлаа! 🎉":"Чи чадлаа! 🎉"]),
   h("p",{style:"font-size:40px"},[early?"📖 "+n+" үг · ⏱ "+elapsed+" секунд":"📖 "+n+" үг"]),
   h("p",{},[early?"Чи "+elapsed+" секундэд "+n+" үг уншлаа.":"Чи 1 минутад "+n+" үг уншлаа."])];
  if(early&&n>0&&reliable)fk.push(h("p",{class:"rate-note"},["Энэ хурдаар 1 минутад ойролцоогоор "+rate+" үг уншина."]));
  fk.push(h("p",{},[msg]),btn("ctrl primary","🔁 Дахин унших",function(){g2ReadText(t);}),btn("ctrl","◀ Бусад эх",g2Read),btn("ctrl","🏠 Нүүр",home));
  mount([top(true),h("div",{class:"card finish"},fk)]);
  if(n>0)confetti();
 }
 screen();
}

/* ---------- b. Цээж бичиг ---------- */
var G2_DICT=[
  {
    "title": "Мал ба байгаль",
    "icon": "🐑",
    "prefix": "",
    "words": [
      "Адуу бэлчээрт явна.",
      "Хонь ногоон өвс иднэ.",
      "Өглөө нар мандлаа.",
      "Манай нутаг уудам сайхан.",
      "Тэмээ говьд тайван алхана.",
      "Хурга эхийгээ дагаж явна.",
      "Ямаа хадны орой дээр гарлаа.",
      "Малчин өвөө малаа бэлчээрт гаргав.",
      "Цагаан үүл хөх тэнгэрт аажуухан нүүнэ.",
      "Бид эх орныхоо сайхан байгалийг хайрлан хамгаална."
    ]
  },
  {
    "title": "Гэр бүл ба найз",
    "icon": "👨‍👩‍👧",
    "prefix": "family-",
    "words": [
      "Ээж амттай цай чанав.",
      "Би найзтайгаа хамт тоглов.",
      "Манай гэр бүл эвтэй найртай.",
      "Эгч надад ном уншиж өгөв.",
      "Дүү минь инээдтэй үлгэр ярив.",
      "Аав надад шинэ дэвтэр авч өгөв.",
      "Би эмээдээ гэрийн ажилд тусалдаг.",
      "Бид найзынхаа төрсөн өдрийг хамт тэмдэглэв.",
      "Өвөө надад бага насныхаа тухай ярьж өгөв.",
      "Бид ахмад хүмүүсийг үргэлж хүндэлж явах хэрэгтэй."
    ]
  },
  {
    "title": "Сургууль ба ном",
    "icon": "🎒",
    "prefix": "school-",
    "words": [
      "Би сургуульдаа баяртай явна.",
      "Багш бидэнд үлгэр уншив.",
      "Ном бол миний сайн нөхөр.",
      "Бид цэвэрхэн дэвтэртээ бичлээ.",
      "Сурагчид хичээлээ анхааралтай сонсов.",
      "Би шинэ номоо гамтай хэрэглэдэг.",
      "Манай ангийн хүүхдүүд хамтдаа ном уншив.",
      "Багш бидэнд сонирхолтой бодлого бодууллаа.",
      "Би гэрийн даалгавраа өдөр бүр хийдэг.",
      "Бид сургуулийнхаа номын сангаар үйлчлүүлж хэвшье."
    ]
  },
  {
    "title": "Эрүүл мэнд ба өдөр тутам",
    "icon": "🌞",
    "prefix": "health-",
    "words": [
      "Би өглөө шүдээ угаана.",
      "Бид гараа савандаж угаалаа.",
      "Эрүүл хүүхэд инээмсэглэж явдаг.",
      "Цэвэр ус өдөр бүр уугаарай.",
      "Жимс ногоо идэх нь биед тустай.",
      "Би өглөө бүр дасгал хийдэг.",
      "Бид хоолны өмнө гараа угаадаг.",
      "Орой эрт унтах нь биед сайн.",
      "Цэвэр агаарт тоглох нь эрүүл мэндэд тустай.",
      "Бид эрүүл байхын тулд зөв хооллох хэрэгтэй."
    ]
  },
  {
    "title": "Ан амьтан",
    "icon": "🦊",
    "prefix": "animal-",
    "words": [
      "Туулай хурдан гүйнэ.",
      "Үнэг бутны цаана нуугдав.",
      "Чоно сүргээрээ ан хийдэг.",
      "Хэрэм модны мөчир дээр сууна.",
      "Тарвага нүхэндээ өвөлжиж хавар гардаг.",
      "Баавгай өвлийн улиралд ичээндээ унтдаг.",
      "Буга ой модны дунд тайван бэлчинэ.",
      "Цагаан зээр тал нутагт сүргээрээ бэлчинэ.",
      "Цоохор ирвэс өндөр уулын хад асгаар явдаг.",
      "Бид ховор ан амьтдыг хайрлан хамгаалах хэрэгтэй."
    ]
  }
];
var g2ActiveAudio=null;
function g2Speak(text){
 if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){
  alert("Энэ төхөөрөмж дуугаар унших боломжгүй байна. Том хүн уншиж өгч болно.");
  return;
 }
 var voices=window.speechSynthesis.getVoices(),voice=null;
 for(var i=0;i<voices.length;i++){if(/^mn([_-]|$)/i.test(voices[i].lang)){voice=voices[i];break;}}
 if(!voice){
  alert("Төхөөрөмжид Монгол хэлний дуу хоолой суулгаагүй байна. Том хүн уншиж өгнө үү.");
  return;
 }
 window.speechSynthesis.cancel();
 var utter=new SpeechSynthesisUtterance(text);
 utter.lang="mn-MN";utter.voice=voice;utter.rate=0.82;utter.pitch=1;
 window.speechSynthesis.speak(utter);
}
function g2StopSpeech(){if(g2ActiveAudio){g2ActiveAudio.pause();g2ActiveAudio.currentTime=0;g2ActiveAudio=null;}if("speechSynthesis" in window)window.speechSynthesis.cancel();}
function diffLetters(exp,got){
 var n=exp.length,m=got.length,D=[],i,j;
 for(i=0;i<=n;i++){D[i]=[];for(j=0;j<=m;j++){D[i][j]=i===0?j:(j===0?i:0);}}
 for(i=1;i<=n;i++)for(j=1;j<=m;j++){D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(exp.charAt(i-1)===got.charAt(j-1)?0:1));}
 var ops=[];i=n;j=m;
 while(i>0||j>0){
  if(i>0&&j>0&&D[i][j]===D[i-1][j-1]+(exp.charAt(i-1)===got.charAt(j-1)?0:1)){ops.push(exp.charAt(i-1)===got.charAt(j-1)?{k:"ok",c:got.charAt(j-1)}:{k:"sub",c:got.charAt(j-1)});i--;j--;}
  else if(i>0&&D[i][j]===D[i-1][j]+1){ops.push({k:"miss",c:"＿"});i--;}
  else{ops.push({k:"extra",c:got.charAt(j-1)});j--;}
 }
 return ops.reverse();
}
window.__diff=diffLetters;
function g2Dict(){
 var btns=G2_DICT.map(function(s,i){var best=g2.dict[i]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[(i+1)%6],onclick:function(){g2DictSet(i);}},[h("span",{},[s.icon+" "+s.title]),h("span",{class:"hw-badge"},["⭐ "+best+" / "+s.words.length])]);});
 mount([top(true),h("h2",{class:"screen-title"},["✏️ Цээж бичиг"]),h("p",{class:"sub"},["Өгүүлбэрийг сонсоод бичээрэй. Хүссэн үедээ түр зогсоож, дахин сонсоорой."]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home2)]);
}
function dictWordDiff(expected,got){
 var a=expected.split(/\s+/),b=got.split(/\s+/),n=a.length,m=b.length,d=Array.from({length:n+1},function(){return Array(m+1).fill(0);});
 for(var i=0;i<=n;i++)d[i][0]=i;
 for(var j=0;j<=m;j++)d[0][j]=j;
 for(i=1;i<=n;i++)for(j=1;j<=m;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 var words=[],missing=0;i=n;j=m;
 while(i||j){
 if(i&&j&&a[i-1]===b[j-1]&&d[i][j]===d[i-1][j-1]){words.push({c:b[j-1],bad:false});i--;j--;}
 else if(i&&j&&d[i][j]===d[i-1][j-1]+1){words.push({c:b[j-1],bad:true});i--;j--;}
 else if(j&&d[i][j]===d[i][j-1]+1){words.push({c:b[j-1],bad:true});j--;}
 else{missing++;i--;}
 }
 return {words:words.reverse(),missing:missing};
}
function dictResult(ops){
 var row=h("div",{style:"font-size:1.2rem;line-height:1.9;white-space:pre-wrap;overflow-wrap:anywhere","aria-label":"Бичсэн үгийн шалгалт"});
 ops.words.forEach(function(o,i){if(i)row.appendChild(document.createTextNode(" "));row.appendChild(h("span",o.bad?{style:"text-decoration:underline wavy #d62828;text-underline-offset:4px;color:#b91c1c","aria-label":o.c+" — алдаатай"}:{},[o.c]));});
 if(ops.missing)row.appendChild(h("div",{class:"msg"},["Дутуу үг байна: "+ops.missing+". Дахин сонсоод гүйцээж бичээрэй."]));
 return row;
}
function g2DictSet(si){
 var set=G2_DICT[si],W={i:0,val:"",tries:0,ops:null,solved:false,helped:false,show:false,good:0,msg:""};
 function draw(){
  g2StopSpeech();
  if(W.i>=set.words.length)return end();
  var word=set.words[W.i],long=word.length>28;
  var kids=[h("div",{class:"counter"},["Даалгавар "+(W.i+1)+" / "+set.words.length])];
  kids.push(h("div",{class:"msg"},[long?"Өгүүлбэрийг сонсоод анхааралтай бичээрэй.":"Том хүн уншиж өгнө эсвэл 🔊 товчийг дарж сонсоорой."]));
  var natureAudio=["01.mp3.wav","02.mp3.wav","03вmp3.mp3","04.mp3.wav","05.mp3.wav"];
  var audioFile=set.prefix===""&&W.i<natureAudio.length?natureAudio[W.i]:set.prefix+String(W.i+1).padStart(2,"0")+".mp3";
  var audio=new Audio("./"+encodeURIComponent(audioFile));
  audio.preload="none";
  var status=h("div",{class:"msg",role:"status","aria-live":"polite"},["🎧 Сонсоход бэлэн"]);
  var playBtn=btn("ctrl primary","▶ Эхлүүлэх",function(){if(!audio.paused&&!audio.ended){audio.pause();status.textContent="Түр зогссон";playBtn.textContent="▶ Үргэлжлүүлэх";}else{playAudio(false);}});
  function playAudio(restart){
   if(g2ActiveAudio&&g2ActiveAudio!==audio)g2StopSpeech();
   g2ActiveAudio=audio;
   if(restart)audio.currentTime=0;
   audio.play().catch(function(){status.textContent="Аудио тоглуулах боломжгүй байна. Интернэтээ шалгаад дахин оролдоорой.";});
  }
  audio.addEventListener("playing",function(){status.textContent="🔊 Уншиж байна…";playBtn.textContent="⏸ Түр зогсоох";});
  audio.addEventListener("ended",function(){status.textContent="✅ Уншлага дууслаа";playBtn.textContent="▶ Эхлүүлэх";});
  audio.addEventListener("error",function(){status.textContent="Аудио олдсонгүй. Том хүн уншиж өгч болно.";});
  kids.push(h("div",{class:"ctrls",style:"display:flex;flex-wrap:wrap;gap:8px"},[
   playBtn,
   
   
   btn("ctrl","🔁 Дахин сонсох",function(){playAudio(true);})
  ]),status);
  var inp=h(long?"textarea":"input",{class:"dict-in",id:"dictIn",type:"text",rows:"3",autocomplete:"off",autocapitalize:"off",autocorrect:"off",spellcheck:"false",lang:"mn","aria-label":"Цээж бичих хэсэг",placeholder:"Энд бич ✏️"});
  inp.value=W.val;if(W.solved)inp.disabled=true;
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!long){e.preventDefault();check();}});
  kids.push(inp);
  if(W.ops&&!W.solved)kids.push(dictResult(W.ops));
  if(W.msg)kids.push(h("div",{class:"feedback "+(W.solved?"fb-ok":"fb-no")+" pop"},[W.msg]));
  if(W.tries>=3&&!W.solved&&!W.show)kids.push(btn("ctrl","💡 Зөвийг харах",function(){W.val=cur();W.show=true;W.helped=true;W.msg="Зөв бичлэгийг анхааралтай хараад, өөрөө дахин бичээрэй. 💪";draw();}));
  if(W.show&&!W.solved)kids.push(h("div",{class:"parent-box"},[h("span",{class:"pb-note"},["Зөв бичлэгийг хамт харъя:"]),h("span",{class:"pb-word"},[word])]));
  if(!W.solved)kids.push(btn("ctrl primary","Шалгах ✅",check,"min-height:76px"));
  else kids.push(btn("ctrl primary",W.i===set.words.length-1?"Дуусгах 🏁":"Дараагийнх ▶",function(){W.i++;W.val="";W.tries=0;W.ops=null;W.solved=false;W.helped=false;W.show=false;W.msg="";draw();}));
  mount([top(true),h("h2",{class:"screen-title"},[set.icon+" "+set.title]),h("div",{class:"card"},kids),bk("◀ Бусад багц",g2Dict)]);
 }
 function cur(){var e=document.getElementById("dictIn");return e?e.value:W.val;}
 function check(){
  var word=set.words[W.i],got=cur().normalize("NFC").replace(/\s+/g," ").trim();W.val=cur();
  if(!got){W.msg="Эхлээд бичээрэй 🙂";W.ops=null;draw();return;}
  W.ops=got===word.normalize("NFC")?null:dictWordDiff(word.normalize("NFC"),got);
  if(got===word.normalize("NFC")){W.solved=true;if(W.tries===0&&!W.helped){W.good++;addStars(1);}W.msg=W.helped?"Сайн байна! 💪 Зөв бичлээ.":HW_PRAISE[W.i%HW_PRAISE.length]+" ⭐";draw();if(!W.helped)confetti();}
  else{W.tries++;W.msg=W.show?"Зөв бичлэгтэй харьцуулаад дахин засаарай. 💪":W.tries>=3?"Чи сайн хичээлээ! Хүсвэл зөв бичлэгийг харж болно.":W.tries===2?"Дахин нягтлаад засаарай. Чи чадна! 💪":"Улаанаар зурсан үгсээ засаад дахин шалгаарай. 🙂";draw();}
 }
 function end(){
  var cup=earnTrophy("dict:"+si,W.i>=set.words.length);
  g2StopSpeech();setBadge("dict"+si,W.good);if(W.good>(g2.dict[si]||0)){g2.dict[si]=W.good;g2save();}
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),h("p",{},["Нэг оролдлогоор зөв бичсэн: ⭐ "+W.good+" / "+set.words.length]),h("p",{},[W.good===set.words.length?"Гайхалтай! Бүх даалгаврыг зөв бичлээ!":"Сайн байна! Дахин давтаарай."]),btn("ctrl primary","🔁 Дахин бичих",function(){g2DictSet(si);}),btn("ctrl","◀ Бусад багц",g2Dict),btn("ctrl","🏠 Нүүр",home)])]);confetti();
 }
 draw();
}

/* ---------- c. Зөв бичих дүрэм ---------- */
var G2_RULES=[
 {id:"r1",icon:"🧭",title:"Эр, эм эгшиг",color:"blue",
  rule:"Эр эгшиг: а, о, у. Эм эгшиг: э, ө, ү. «и» нь аль алинтай нь орно. Нэг үгэнд эр, эм эгшиг хамт орохгүй.",
  ex:"адуу, морь, уул — эр үг. өдөр, гэр, үнээ — эм үг.",hint:"Үгийн эгшгүүдийг хар. а, о, у байвал эр. э, ө, ү байвал эм. «и»-г тоохгүй.",
  items:[["айл","Эр үг","Эм үг"],["ээж","Эм үг","Эр үг"],["уул","Эр үг","Эм үг"],["үнээ","Эм үг","Эр үг"],["өвөл","Эм үг","Эр үг"]],q:"Энэ үг эр үү, эм үү?",mode:"word"},
 {id:"r2",icon:"🔠",title:"Том үсэг",color:"green",
  rule:"Өгүүлбэрийн эхний үсгийг, мөн хүний нэр, малын нэр, хот, уул, голын нэрийн эхний үсгийг томоор бичнэ.",
  ex:"Манай нутаг сайхан. Дорж, Сарантуяа. Улаанбаатар хот. Орхон гол.",hint:"Энэ нь өгүүлбэрийн эхлэл үү, эсвэл нэр үү? Нэрийн эхний үсэг том байна.",
  items:[["Манай нутаг сайхан.","манай нутаг сайхан.","Манай Нутаг Сайхан."],["Дорж","дорж","ДОРЖ"],["Сарантуяа","сарантуяа","САРАНТУЯА"],["Улаанбаатар хот","улаанбаатар хот","Улаанбаатар Хот"],["Орхон гол","орхон гол","Орхон Гол"]],q:"Аль нь зөв бичигдсэн бэ?",mode:"pick"},
 {id:"r3",icon:"❓",title:"Цэг ба асуултын тэмдэг",color:"pink",
  rule:"Хэлсэн өгүүлбэрийн эцэст цэг, асуусан өгүүлбэрийн эцэст асуултын тэмдэг тавина.",
  ex:"Нар гарав. Чи хонио хариулах уу? Энэ хэний морь вэ?",hint:"Энэ өгүүлбэр асууж байна уу, хэлж байна уу? Асуувал «?», хэлвэл «.» тавина.",
  items:[["Нар гарав","Цэг ( . )","Асуултын тэмдэг ( ? )"],["Чи хонио хариулах уу","Асуултын тэмдэг ( ? )","Цэг ( . )"],["Энэ хэний морь вэ","Асуултын тэмдэг ( ? )","Цэг ( . )"],["Мал бэлчээрт гарлаа","Цэг ( . )","Асуултын тэмдэг ( ? )"],["Чи хаашаа явах вэ","Асуултын тэмдэг ( ? )","Цэг ( . )"]],q:"Төгсгөлд нь аль тэмдгийг тавих вэ?",mode:"punct"},
 {id:"r4",icon:"〰️",title:"Урт эгшиг",color:"yellow",
  rule:"Сунгаж удаан хэлдэг эгшгийг хоёр үсгээр бичнэ: аа, ээ, оо, уу, өө, үү.",
  ex:"цаас, ааруул, дээр, сүү, оосор.",hint:"Сунгаж удаан хэлээд үз. Сунгаж хэлдэг эгшгийг давхарлаж бичнэ.",
  items:[["ааруул","аруул","ааруулл"],["сүү","сү","сүүү"],["оосор","осор","оосо"],["тэмээ","тэме","тэмеэ"],["адуу","аду","адууу"]],q:"Аль нь зөв бичигдсэн бэ?",mode:"pick"},
 {id:"r5",icon:"🔗",title:"Хос эгшиг",color:"purple",
  rule:"Нэг үе дотор хамт орсон хоёр өөр эгшгийг хос эгшиг гэнэ: ай, эй, ой, уй, үй.",
  ex:"айл, сайхан, нохой, үйл.",hint:"Нэг үе дотор хоёр өөр эгшиг хамт байна уу? Жишээ нь «ай», «ой». Хоёр ижил эгшиг (аа, ээ) биш шүү.",
  items:[["айраг","оосор","уул"],["далай","уул","ээж"],["үйл","өвөл","үнээ"],["нохой","ном","гэр"],["сайхан","мал","хонь"]],q:"Хос эгшигтэй үгийг сонго.",mode:"pickw"},
 {id:"r6",icon:"🪄",title:"Ь ба Ъ",color:"orange",
  rule:"Ь гийгүүлэгчийг зөөлрүүлнэ (морь, хонь). Эм үгэнд «е» урд «ь» бичнэ (үзье, өгье). Эр үгэнд «я, ё» урд «ъ» бичнэ (авъя, явъя).",
  ex:"морь, хонь, үзье, өгье, авъя, явъя.",hint:"Эр үгэнд «я, ё»-гийн өмнө «ъ» бичнэ. Эм үгэнд «е»-гийн өмнө «ь» бичнэ. Үгийн төгсгөлийн зөөлөн дууг «ь» тэмдэглэнэ.",
  items:[["морь","мор","морьь"],["хонь","хон","хоньь"],["авъя","авя","авья"],["үзье","үзе","үзъе"],["өгье","өгъе","өгя"]],q:"Аль нь зөв бичигдсэн бэ?",mode:"pick"},
 {id:"r7",icon:"🏷️",title:"Ы ба ИЙ",color:"blue",
  rule:"Эр үгэнд «ы», эм үгэнд «ий» бичнэ. Ж, Ч, Ш, Ь, И, Г үсгээр төгссөн эр үгэнд ч «ий» бичнэ.",
  ex:"малын, аавын, хотын. гэрийн, ээжийн, хүний. багшийн, ангийн, айргийн.",hint:"Үг эр үү, эм үү? Эр бол «ы», эм бол «ий». Ж, Ч, Ш, Ь, И, Г-ээр төгссөн бол эр ч гэсэн «ий».",
  items:[["малын","малийн","малан"],["гэрийн","гэрын","гэран"],["багшийн","багшын","багшан"],["аавын","аавийн","аавн"],["ээжийн","ээжын","ээжан"]],q:"Аль нь зөв бичигдсэн бэ?",mode:"pick"}
];
function ruleItems(r,n){
 var steps=[{t:"Дүрмээ саная: "+r.rule},{t:"Жишээ: "+r.ex},{t:"Одоо дахин анхааралтай хар. Үгээ аяархан хэлээд үз."}];
 var L=r.items.map(function(it){
  var d={stages:[{q:r.q,hint:r.hint,txt:true,opts:null,ans:null}],steps:steps};if(r.mode==="word"||r.mode==="punct")d.walkAfter=1;
  if(r.mode==="word"){d.eq=it[0];d.big=true;d.stages[0].opts=mkOpts([it[1],it[2]]);d.stages[0].ans=it[1];}
  else if(r.mode==="punct"){d.story=it[0]+"__";d.stages[0].opts=mkOpts([it[1],it[2]]);d.stages[0].ans=it[1];}
  else {d.stages[0].opts=mkOpts(it);d.stages[0].ans=it[0];}
  return d;});
 return n?L.slice(0,n):L;
}
function g2Rules(){
 var btns=G2_RULES.map(function(r,i){var b=g2.badge[r.id]||0;return h("button",{class:"menu-btn hw-btn c-"+r.color,onclick:function(){g2Rule(i);}},[h("span",{},[(i+1)+". "+r.icon+" "+r.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / "+r.items.length])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📏 Зөв бичих дүрэм"]),h("p",{class:"sub"},["Дүрэм бүрийг уншаад, бяцхан сорилд оролц!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home2)]);
}
function g2Rule(i){
 var r=G2_RULES[i];
 mount([top(true),h("h2",{class:"screen-title"},[(i+1)+". "+r.icon+" "+r.title]),
  h("div",{class:"card"},[h("div",{class:"rule-box"},[h("b",{},["📘 Дүрэм"]),h("p",{},[r.rule])]),h("div",{class:"rule-box ex"},[h("b",{},["✨ Жишээ"]),h("p",{},[r.ex])]),
   btn("ctrl primary","✍️ Бяцхан сорил",function(){g2RuleQuiz(i);},"min-height:84px;font-size:30px")]),bk("◀ Бусад дүрэм",g2Rules)]);
}
function g2RuleQuiz(i){
 var r=G2_RULES[i];
 qzRun({title:"✍️ "+r.title,items:ruleItems(r),back:function(){g2Rule(i);},backLabel:"◀ Дүрэм рүү",again:function(){g2RuleQuiz(i);},onDone:function(good){setBadge(r.id,good);return "";}});
}

/* ---------- base-ten pictures ---------- */
function bt(spec){
 var rods="",ones="";
 spec.split(" ").forEach(function(tok){
  var k=tok.charAt(0),n=parseInt(tok.slice(1),10);if(!n)return;
  var rc={r:"rod",R:"rod g",Y:"rod y",X:"rod x"}[k],oc={o:"one",g:"one g",x:"one x"}[k],i;
  if(rc){for(i=0;i<n;i++)rods+='<i class="'+rc+'"></i>';}
  else if(oc){for(i=0;i<n;i++)ones+='<i class="'+oc+'"></i>';}
 });
 return '<span class="bt"><span class="btr">'+rods+'</span><span class="bto">'+ones+'</span></span>';
}
function numOpts100(ans){
 var c=[ans-10,ans+10,ans+1,ans-1,ans+2,ans-2].filter(function(n){return n>=0&&n<=100;});
 return shuffle([ans].concat(shuffle(c).slice(0,3))).map(function(n){return {v:n,l:String(n)};});
}
function g2AddSteps(a,b){
 var ta=Math.floor(a/10),oa=a%10,tb=Math.floor(b/10),ob=b%10,so=oa+ob,carry=so>=10?1:0,ones=so-10*carry,tens=ta+tb+carry,s=a+b,st=[];
 st.push({t:a+" = "+ta+" арав ба "+oa+" ганц. (Арав бол 10-ын баглаа.)",v:bt("r"+ta+" o"+oa)});
 st.push({t:tb>0?"Нэмэх тоо "+b+" = "+tb+" арав ба "+ob+" ганц.":"Нэмэх тоо "+b+": "+ob+" ганц.",v:bt("r"+ta+" o"+oa+" R"+tb+" g"+ob)});
 st.push({t:"Эхлээд ганцуудыг нэмнэ: "+oa+" + "+ob+" = "+so+"."+(carry?" 10 ганц нь 1 арав болно. "+so+" = 10 ба "+ones+".":""),v:bt("r"+ta+" R"+tb+(carry?" Y1":"")+" o"+ones)});
 st.push({t:"Дараа нь аравуудыг нэмнэ: "+ta+" + "+tb+(carry?" + 1":"")+" = "+tens+" арав.",v:bt("r"+tens+" o"+ones)});
 st.push({t:"Хариу: "+tens+" арав ба "+ones+" ганц. "+a+" + "+b+" = "+s+" ✅",v:bt("r"+tens+" o"+ones)});
 return st;
}
function g2SubSteps(a,b){
 var ta=Math.floor(a/10),oa=a%10,tb=Math.floor(b/10),ob=b%10,brk=oa<ob,T=brk?ta-1:ta,onesNow=brk?oa+10:oa,ones=onesNow-ob,tens=T-tb,s=a-b,st=[];
 st.push({t:a+" = "+ta+" арав ба "+oa+" ганц.",v:bt("r"+ta+" o"+oa)});
 if(brk){
  st.push({t:"Ганц "+oa+" цөөн, "+ob+" хасч болохгүй ("+oa+" < "+ob+"). Нэг аравыг задална: 1 арав = 10 ганц. Одоо "+T+" арав, "+onesNow+" ганц.",v:bt("r"+T+" X1 o"+oa+" g10")});
  st.push({t:"Ганцуудаас хасна: "+onesNow+" − "+ob+" = "+ones+".",v:bt("r"+T+" o"+ones+" x"+ob)});
 } else st.push({t:"Ганцуудаас хасна: "+oa+" − "+ob+" = "+ones+".",v:bt("r"+ta+" o"+ones+" x"+ob)});
 st.push({t:tb>0?"Аравуудаас хасна: "+T+" − "+tb+" = "+tens+" арав.":"Аравууд өөрчлөгдөхгүй: "+T+" арав.",v:bt("r"+tens+" X"+tb+" o"+ones)});
 st.push({t:"Хариу: "+tens+" арав ба "+ones+" ганц. "+a+" − "+b+" = "+s+" ✅",v:bt("r"+tens+" o"+ones)});
 return st;
}
function mkAdd2(a,b){
 var s=a+b,ta=Math.floor(a/10),oa=a%10,tb=Math.floor(b/10),ob=b%10;
 return {eq:a+" + "+b+" = ?",vis:bt("r"+ta+" o"+oa+" R"+tb+" g"+ob),
  stages:[{q:"Хариу хэд вэ?",opts:numOpts100(s),ans:s,hint:"Эхлээд ганцуудыг нэм: "+oa+" + "+ob+". 10 болбол нэг арав болгон авна. Дараа нь аравуудыг нэм."}],steps:g2AddSteps(a,b)};
}
function mkSub2(a,b){
 var s=a-b,ta=Math.floor(a/10),oa=a%10,ob=b%10;
 return {eq:a+" − "+b+" = ?",vis:bt("r"+ta+" o"+oa),
  stages:[{q:"Хариу хэд вэ?",opts:numOpts100(s),ans:s,hint:oa<ob?"Ганц "+oa+" < "+ob+". Нэг аравыг задал: 1 арав = 10 ганц. Дараа нь ганцуудаас хас.":"Эхлээд ганцуудаас хас: "+oa+" − "+ob+". Дараа нь аравуудаас хас."}],steps:g2SubSteps(a,b)};
}
function mkWord2(w){
 var add=w.op==="+",s=add?w.a+w.b:w.a-w.b,sign=add?"+":"−";
 var calc=add?g2AddSteps(w.a,w.b):g2SubSteps(w.a,w.b);
 return {story:w.story,
  stages:[
   {q:"Нэмэх үү, хасах уу?",opts:shuffle([{v:"+",l:"➕ Нэмнэ"},{v:"-",l:"➖ Хасна"}]),ans:add?"+":"-",txt:true,done:add?"Нэмнэ ➕":"Хасна ➖",hint:"Дахин уншаад бод: тоо олон болсон уу, цөөн болсон уу? Олон болбол нэмнэ. Цөөн болбол хасна."},
   {q:"Бодолт: "+w.a+" "+sign+" "+w.b+" = ?",opts:numOpts100(s),ans:s,hint:add?"Эхлээд ганцуудыг нэм. 10 болбол нэг арав болгон ав.":"Ганц нь хүрэлцэхгүй бол нэг аравыг задал: 1 арав = 10 ганц."}],
  steps:[{t:"Юу мэдэгдэж байна? Хоёр тоо: "+w.a+" ба "+w.b+"."},{t:"Юу асууж байна? "+w.ask},{t:"Ямар үйлдэл вэ? "+w.why+" Тиймээс "+(add?"нэмнэ ➕":"хасна ➖")+"."}].concat(calc.slice(0,calc.length-1)).concat([{t:"Хариу: "+w.res+" ✅",v:calc[calc.length-1].v}])};
}
var WP_M=[
 {story:"Бэлчээрт 38 хонь байв. Дахиад 5 хонь ирэв. Хэдэн хонь болов?",a:38,op:"+",b:5,ask:"Нийт хэдэн хонь болсныг.",why:"Хонь ирсэн. Хонь олон болсон.",res:"Нийт 43 хонь болов."},
 {story:"Айлд 45 хонь байв. 8 хонь нэмэгдэв. Нийт хэдэн хонь болов?",a:45,op:"+",b:8,ask:"Нийт хэдэн хонь болсныг.",why:"Хонь нэмэгдсэн. Хонь олон болсон.",res:"Нийт 53 хонь болов."},
 {story:"Бэлчээрт 62 адуу байв. 7 адуу гэр лүүгээ явав. Бэлчээрт хэдэн адуу үлдэв?",a:62,op:"-",b:7,ask:"Бэлчээрт хэдэн адуу үлдсэнийг.",why:"Адуу явсан. Адуу цөөрсөн.",res:"Бэлчээрт 55 адуу үлдэв."},
 {story:"Нэг хотод 27 ямаа, нөгөө хотод 36 ямаа байв. Хамтдаа хэдэн ямаа вэ?",a:27,op:"+",b:36,ask:"Хамтдаа хэдэн ямаа болсныг.",why:"Хоёр хотын ямааг хамтад нь тоолно. Олон болно.",res:"Хамтдаа 63 ямаа байна."},
 {story:"Малчин 70 тэмээтэй байв. 24 тэмээгээ зарав. Хэдэн тэмээ үлдэв?",a:70,op:"-",b:24,ask:"Хэдэн тэмээ үлдсэнийг.",why:"Тэмээ зарсан. Тэмээ цөөрсөн.",res:"46 тэмээ үлдэв."},
 {story:"Дорж 54 шагайтай, Сарнай 29 шагайтай. Хамтдаа хэдэн шагайтай вэ?",a:54,op:"+",b:29,ask:"Хамтдаа хэдэн шагай болсныг.",why:"Хоёулангийнх нь шагайг хамтад нь тоолно. Олон болно.",res:"Хамтдаа 83 шагай байна."},
 {story:"Хашаанд 81 үхэр байв. 36 үхэр бэлчээрт гарав. Хашаанд хэдэн үхэр үлдэв?",a:81,op:"-",b:36,ask:"Хашаанд хэдэн үхэр үлдсэнийг.",why:"Үхэр гарсан. Үхэр цөөрсөн.",res:"Хашаанд 45 үхэр үлдэв."}
];
var WP_H=[
 {story:"Хотод 36 хонь байв. Дахиад 9 хонь орж ирэв. Хотод хэдэн хонь болов?",a:36,op:"+",b:9,ask:"Хотод хэдэн хонь болсныг.",why:"Хонь орж ирсэн. Хонь олон болсон.",res:"Хотод 45 хонь болов."},
 {story:"Айлд 56 хонь, 7 ямаа байв. Нийт хэдэн мал вэ?",a:56,op:"+",b:7,ask:"Нийт хэдэн мал болсныг.",why:"Хонь ба ямааг хамтад нь тоолно. Олон болно.",res:"Нийт 63 мал байна."},
 {story:"Бэлчээрт 90 хонь байв. 35 хонь хашаанд орлоо. Бэлчээрт хэдэн хонь үлдэв?",a:90,op:"-",b:35,ask:"Бэлчээрт хэдэн хонь үлдсэнийг.",why:"Хонь хашаанд орсон. Бэлчээрт цөөрсөн.",res:"Бэлчээрт 55 хонь үлдэв."},
 {story:"Бат 48 шагай, дүү нь 25 шагай цуглуулав. Хамтдаа хэдэн шагай вэ?",a:48,op:"+",b:25,ask:"Хамтдаа хэдэн шагай болсныг.",why:"Хоёулангийнх нь шагайг хамтад нь тоолно. Олон болно.",res:"Хамтдаа 73 шагай болов."},
 {story:"Гэрийн хажууд 64 үхэр байв. 8 үхэр уул руу явав. Хэдэн үхэр үлдэв?",a:64,op:"-",b:8,ask:"Хэдэн үхэр үлдсэнийг.",why:"Үхэр явсан. Үхэр цөөрсөн.",res:"56 үхэр үлдэв."},
 {story:"Отор дээр 75 тэмээ байв. 38 тэмээ өөр бэлчээр рүү явав. Хэдэн тэмээ үлдэв?",a:75,op:"-",b:38,ask:"Хэдэн тэмээ үлдсэнийг.",why:"Тэмээ явсан. Тэмээ цөөрсөн.",res:"37 тэмээ үлдэв."}
];
function pairsItems(pairs,mk){return pairs.map(function(p){return mk(p[0],p[1]);});}
var G2_MATH=[
 {id:"m_add",icon:"➕",title:"100 дотор нэмэх",color:"blue",intro:"Эхлээд ганцуудыг нэмнэ. 10 болбол нэг арав болгоно. Дараа нь аравуудыг нэмнэ.",
  example:function(){return mkAdd2(38,5);},items:function(){return pairsItems([[27,6],[45,8],[56,7],[64,9],[36,25],[48,35]],mkAdd2);}},
 {id:"m_sub",icon:"➖",title:"100 дотор хасах",color:"pink",intro:"Ганц нь хүрэлцэхгүй бол нэг аравыг задална: 1 арав = 10 ганц.",
  example:function(){return mkSub2(42,7);},items:function(){return pairsItems([[53,7],[81,5],[64,8],[90,4],[72,35],[85,29]],mkSub2);}},
 {id:"m_word",icon:"🐑",title:"Бодлого",color:"yellow",intro:"Бодлогыг алхам алхмаар бодно: мэдэгдэж байгаа, асуулт, үйлдэл, бодолт, хариу.",
  example:function(){return mkWord2(WP_M[0]);},items:function(){return WP_M.slice(1).map(mkWord2);}},
 {id:"m_expr",icon:"🧮",title:"Илэрхийлэл",color:"purple",open:function(){exprMenu("expr");},badge:function(){return BNExpr.menuBadge("expr",function(k){return g2.badge[k]||0;});}},
 {id:"m_eq",icon:"⚖️",title:"Тэгшитгэл",color:"green",open:function(){exprMenu("eq");},badge:function(){return BNExpr.menuBadge("eq",function(k){return g2.badge[k]||0;});}}
];
var G2_HW=[
 {id:"h_add",icon:"➕",title:"100 дотор нэмэх",color:"blue",intro:"Тойрон гарч нэмнэ: ганцуудыг нэмээд 10 болбол арав болгоно.",
  example:function(){return mkAdd2(47,8);},items:function(){return pairsItems([[23,9],[58,6],[39,7],[65,17],[29,34],[46,27]],mkAdd2);}},
 {id:"h_sub",icon:"➖",title:"100 дотор хасах",color:"pink",intro:"Тойрон гарч хасна: хэрэгтэй бол нэг аравыг 10 ганц болгоно.",
  example:function(){return mkSub2(66,9);},items:function(){return pairsItems([[51,6],[84,9],[63,18],[70,26],[92,35],[45,19]],mkSub2);}},
 {id:"h_word",icon:"🐑",title:"Бодлого",color:"yellow",intro:"Бодлогыг 5 алхамаар бодно.",
  example:function(){return mkWord2(WP_H[0]);},items:function(){return WP_H.slice(1).map(mkWord2);}},
 {id:"h_spell",icon:"✏️",title:"Зөв бичих",color:"purple",intro:"Дүрмээ санаад, зөв бичсэнийг сонгоно.",
  example:function(){return {story:"«багшийн» эсвэл «багшын»? Аль нь зөв бичигдсэн бэ?",
    stages:[{q:"Зөв бичсэнийг сонго.",txt:true,opts:mkOpts(["багшийн","багшын"]),ans:"багшийн",hint:"Үг эр үү, эм үү? Ш үсгээр төгссөн бол «ий» бичнэ."}],
    steps:[{t:"Үгээ хар: багш. Эр үү, эм үү? «а» бол эр эгшиг. Тиймээс эр үг."},{t:"Эр үгэнд ихэвчлэн «ы» бичнэ. Гэхдээ Ж, Ч, Ш, Ь, И, Г үсгээр төгссөн бол «ий» бичнэ."},{t:"«багш» нь Ш-ээр төгссөн. Тиймээс «ий» бичнэ."},{t:"Зөв: багшийн ✅"}]};},
  items:function(){
   var pick=function(ri,ii){var d=ruleItems(G2_RULES[ri])[ii];return d;};
   return [pick(1,1),pick(3,0),pick(5,0),pick(6,0),pick(5,2),pick(6,1)];}}
];
function g2TopicMenu(list,title,icon,backFn){
 var gated=!hasAccess()&&FREE_MATH_LISTS().indexOf(list)>=0;
 var btns=list.map(function(t,ti){var b=g2.badge[t.id]||0,lk=gated&&ti>=2;
  var badge=lk?"🔒 Бүтэн эрх":(t.badge?t.badge():"⭐ "+b+" / "+(t.n||6));
  return h("button",{class:"menu-btn hw-btn c-"+t.color,onclick:function(){if(lk){openPaywall();return;}if(t.open){t.open();return;}g2TopicScreen(list,t,title,icon,backFn);}},[h("span",{},[(lk?"🔒 ":"")+t.icon+" "+t.title]),h("span",{class:"hw-badge"},[badge])]);});
 mount([top(true),h("h2",{class:"screen-title"},[icon+" "+title]),h("p",{class:"sub"},["Эхлээд жишээг хамт үзнэ. Дараа нь чи өөрөө бодно!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",backFn)]);
}
function g2TopicScreen(list,t,title,icon,backFn){
 var again=function(){g2TopicScreen(list,t,title,icon,backFn);};
 mount([top(true),h("h2",{class:"screen-title"},[t.icon+" "+t.title]),
  h("div",{class:"big-menu"},[
   btn("menu-btn hw-btn c-"+t.color,"💡 Жишээгээр сурья",function(){
    var ex=t.example();
    g2Stepper({title:"💡 Жишээ · "+t.title,intro:t.intro,story:ex.story,eq:ex.eq,vis:ex.vis||(ex.visFn&&ex.visFn(false)),steps:ex.steps,back:again,backLabel:"◀ Буцах",
     endBtns:[{label:"✍️ Одоо чи бод",primary:true,fn:function(){g2Pr(list,t,title,icon,backFn);}}]});
   }),
   btn("menu-btn hw-btn c-orange","✍️ Одоо чи бод",function(){g2Pr(list,t,title,icon,backFn);})]),
  bk("◀ Сэдвүүд",function(){g2TopicMenu(list,title,icon,backFn);})]);
}
function g2Pr(list,t,title,icon,backFn){
 qzRun({title:"✍️ "+t.title,items:t.items(),back:function(){g2TopicScreen(list,t,title,icon,backFn);},backLabel:"◀ Буцах",again:function(){g2Pr(list,t,title,icon,backFn);},onDone:function(good){setBadge(t.id,good);return "";}});
}
function g2Math(){g2TopicMenu(G2_MATH,"Тоо бодох","🔢",home2);}
function g2Hw(){g2TopicMenu(G2_HW,"Даалгавар","🎒",home2);}

/* ---------- Илэрхийлэл ба тэгшитгэл ---------- */
function exprRuleBox(lines,note){
 var box=h("div",{class:"expr-rule"});
 lines.forEach(function(ln){box.appendChild(h("div",{class:"er "+ln.cls+(ln.on?" on":"")},[ln.text]));});
 if(note) box.appendChild(h("div",{class:"expr-note"},[note]));
 return box;
}
function exprChunks(chunks){
 var box=h("div",{class:"hw-eq expr-eq"});
 (chunks||[]).forEach(function(c){box.appendChild(h("span",{class:c.hot?"expr-hot":""},[c.s]));});
 return box;
}
function exprMenu(kind){
 var title=kind==="expr"?"Илэрхийлэл":"Тэгшитгэл";
 var icon=kind==="expr"?"🧮":"⚖️";
 var intro=kind==="expr"?"Гурван түвшин. Эхлээд өнгөт дүрмээ хар. Дараа нь шарласан хэсгээс бод.":"x бол мэдэгдэхгүй тоо. Гурван түвшингээр олж суръя.";
 var btns=[1,2,3].map(function(level){
  var meta=BNExpr.meta(kind,level),b=g2.badge[BNExpr.badgeKey(kind,level)]||0;
  return h("button",{class:"menu-btn hw-btn c-"+meta.color,onclick:function(){exprLevel(kind,level);}},[h("span",{},[meta.icon+" "+meta.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / 6"])]);
 });
 mount([top(true),h("h2",{class:"screen-title"},[icon+" "+title]),h("p",{class:"sub"},[intro]),h("div",{class:"big-menu"},btns),bk("◀ Тоо бодох",g2Math)]);
}
function exprLevel(kind,level){
 var meta=BNExpr.meta(kind,level),key=BNExpr.badgeKey(kind,level),b=g2.badge[key]||0;
 mount([top(true),h("h2",{class:"screen-title"},[meta.icon+" "+meta.title]),
  h("div",{class:"card"},[exprRuleBox(meta.rules,meta.note)]),
  h("div",{class:"big-menu"},[
   btn("menu-btn hw-btn c-"+meta.color,"💡 Жишээгээр сурья",function(){exprLesson(kind,level);}),
   btn("menu-btn hw-btn c-orange","✍️ Одоо чи бод",function(){exprSession(kind,level);})
  ]),
  h("p",{class:"sub"},["⭐ "+b+" / 6"]),
  bk("◀ Түвшин",function(){exprMenu(kind);})]);
}
function exprLesson(kind,level){
 var sample=kind==="expr"?BNExpr.exprFixed(level)[0]:BNExpr.eqFixed(level)[0];
 var meta=BNExpr.meta(kind,level,sample);
 var steps=sample.steps.map(function(s){return {t:s.t,chunks:s.chunks};});
 var last=sample.steps[sample.steps.length-1];
 var doneText=(last.chunks||sample.chunks).map(function(c){return String(c.s).replace("= ?","= "+sample.answer);}).join("");
 steps.push({t:"Хариу: "+sample.answer+" ✅",chunks:[{s:doneText,hot:true}],reveal:true});
 var k=-1;
 function draw(){
  var chunks=k<0?sample.chunks:steps[k].chunks;
  var kids=[exprRuleBox(meta.rules,meta.note),exprChunks(chunks)];
  if(k>=0) kids.push(stepList(steps,k));
  var bs=[];
  if(k<steps.length-1) bs.push(btn("ctrl primary","Дараагийн алхам ▶",function(){k++;draw();}));
  else{
   kids.push(h("div",{class:"feedback fb-ok pop"},["Чи ойлголоо! 🎉"]));
   bs.push(btn("ctrl primary","✍️ Одоо чи бод",function(){exprSession(kind,level);}));
   bs.push(btn("ctrl","🔁 Дахин үзэх",function(){k=-1;draw();}));
  }
  if(k>=0) kids.push(h("div",{class:"counter"},["Алхам "+(k+1)+" / "+steps.length]));
  kids.push(h("div",{class:"ctrls"},bs));
  mount([top(true),h("h2",{class:"screen-title"},["💡 Жишээ · "+meta.title]),h("div",{class:"card"},kids),bk("◀ Буцах",function(){exprLevel(kind,level);})]);
 }
 draw();
}
function exprSession(kind,level){
 var problems=BNExpr.roundProblems(kind,level,Math.random,6);
 var S={idx:0,items:problems.map(function(p){return {p:p,opts:BNExpr.choiceOpts(p.answer,Math.random),wrong:[],step:-1,solved:false,perfect:true};})};
 function render(){
  if(S.idx>=S.items.length) return fin();
  var it=S.items[S.idx],p=it.p,meta=BNExpr.meta(kind,level,p);
  var prog=h("div",{class:"progress"});
  S.items.forEach(function(x,i){prog.appendChild(h("span",{class:x.solved?"on":(i===S.idx?"cur":"")},["⭐"]));});
  var shown=it.step<0?p.chunks:p.steps[it.step].chunks;
  var kids=[exprRuleBox(meta.rules,meta.note),exprChunks(shown)];
  if(it.step>=0) kids.push(stepList(p.steps,it.step));
  if(!it.solved&&it.step<p.steps.length-1) kids.push(btn("ctrl primary",it.step<0?"💡 Бодох алхам":"Дараагийн алхам ▶",function(){it.perfect=false;it.step++;render();}));
  kids.push(h("div",{class:"msg"},[meta.ask]));
  var answers=h("div",{class:"answers"});
  it.opts.forEach(function(o,i){
   var isW=it.wrong.indexOf(o)>=0,isR=it.solved&&o===p.answer;
   var b=h("button",{class:"ans"+(isW?" wrong":"")+(isR?" right":""),"aria-label":"Хариу "+o,style:toneStyle(KID_ORDER[(i+1)%KID_ORDER.length]),onclick:function(){exprTap(o);}},[String(o)]);
   if(it.solved||isW) b.disabled=true;
   answers.appendChild(b);
  });
  kids.push(answers);
  if(it.solved) kids.push(h("div",{class:"feedback fb-ok pop"},["Мундаг байна! 🌟"]));
  else if(it.wrong.length) kids.push(h("div",{class:"feedback fb-no pop"},[h("span",{class:"big"},["Дахиад нэг бодоод үзээрэй!"])]));
  else kids.push(h("div",{class:"feedback"},["Шарласан хэсгийг эхлээд бод."]));
  if(it.solved&&p.kind==="eq") kids.push(h("div",{class:"expr-check"},[BNExpr.checkText(p)]));
  if(it.solved) kids.push(btn("ctrl primary",S.idx===S.items.length-1?"Дуусгах 🏁":"Дараагийн ▶",function(){S.idx++;render();}));
  mount([top(true),h("h2",{class:"screen-title"},[meta.icon+" "+meta.title]),h("div",{class:"counter",style:"text-align:center;margin-bottom:8px"},["Даалгавар "+(S.idx+1)+" / "+S.items.length]),prog,h("div",{class:"card",style:"margin-top:10px"},kids),bk("◀ Буцах",function(){exprLevel(kind,level);})]);
  var focus=document.querySelector(it.solved?".expr-check, .fb-ok":it.wrong.length?".steps":"");
  if(focus&&focus.scrollIntoView) focus.scrollIntoView({block:"center",behavior:"instant"});
 }
 function exprTap(v){
  var it=S.items[S.idx],p=it.p;
  if(it.solved) return;
  if(v===p.answer){it.solved=true;if(it.perfect)addStars(1);render();confetti();}
  else{
   it.perfect=false;
   if(it.wrong.indexOf(v)<0) it.wrong.push(v);
   if(it.step<0) it.step=0;
   render();
  }
 }
 function fin(){
  var n=S.items.length,good=S.items.filter(function(x){return x.perfect;}).length;
  setBadge(BNExpr.badgeKey(kind,level),good);
  var cup=earnTrophy("expr:"+kind+":"+level,n>0&&S.items.every(function(x){return x.solved;}));
  var kids=[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),
   h("p",{},["Нэг оролдоод зөв хийсэн: ⭐ "+good+" / "+n]),
   h("p",{},[good===n?"Ёстой гоё! Бүгдийг өөрөө бодлоо!":"Сайн байна! Дахин хийвэл бүр сайн болно."]),
   btn("ctrl primary","🔁 Дахин хийх",function(){exprSession(kind,level);}),
   btn("ctrl","◀ Түвшин",function(){exprLevel(kind,level);}),
   btn("ctrl","🏠 Нүүр",home)];
  mount([top(true),h("div",{class:"card finish"},kids)]);
  confetti();
 }
 render();
}

/* ---------- e. Хүрд цээжлэх ---------- */
var MT_NUMS=[2,3,4,5,10];
var MT_INFO={
 2:{place:"хашаа",animal:"хурга",em:"🐑",color:"blue"},
 3:{place:"хот",animal:"ямаа",em:"🐐",color:"green"},
 4:{place:"бэлчээр",animal:"тэмээ",em:"🐪",color:"pink"},
 5:{place:"уяа",animal:"морь",em:"🐎",color:"orange"},
 10:{place:"хашаа",animal:"хонь",em:"🐑",color:"purple"}
};
var MT_WORDS={
 2:[{story:"4 тэмээ байна. Тэмээ бүр 2 бөхтэй. Бүгд хэдэн бөх вэ?",a:4,b:2},{story:"3 хашаа байна. Хашаа бүрт 2 хурга байна. Бүгд хэдэн хурга вэ?",a:3,b:2}],
 3:[{story:"5 гэр байна. Гэр бүрт 3 хүн байна. Бүгд хэдэн хүн вэ?",a:5,b:3},{story:"4 хот байна. Хот бүрт 3 ямаа байна. Бүгд хэдэн ямаа вэ?",a:4,b:3}],
 4:[{story:"3 үхэр байна. Үхэр бүр 4 хөлтэй. Бүгд хэдэн хөл вэ?",a:3,b:4},{story:"4 хашаа байна. Хашаа бүрт 4 хурга байна. Бүгд хэдэн хурга вэ?",a:4,b:4}],
 5:[{story:"4 гэр байна. Гэр бүрт 5 хүн байна. Бүгд хэдэн хүн вэ?",a:4,b:5},{story:"3 уяа байна. Уяа бүрт 5 морь байна. Бүгд хэдэн морь вэ?",a:3,b:5}],
 10:[{story:"6 хашаа байна. Хашаа бүрт 10 хонь байна. Бүгд хэдэн хонь вэ?",a:6,b:10},{story:"3 хүүхэд байна. Хүүхэд бүр 10 шагайтай. Бүгд хэдэн шагай вэ?",a:3,b:10}]
};
function mtp(n){if(!g2.mt[n])g2.mt[n]={done:0,star:false,best:0};return g2.mt[n];}
function mtStars(){return mtNums().filter(function(n){return mtp(n).star;}).length;}
function mtStep(n,k){var p=mtp(n);if(p.done<k){p.done=k;g2save();}}
function mtOpts(ans,n){
 var c=[ans+n,ans-n,ans+1,ans-1,ans+2].filter(function(x){return x>0&&x<=100&&x!==ans;});
 var u=[];c.forEach(function(x){if(u.indexOf(x)<0)u.push(x);});
 return shuffle([ans].concat(shuffle(u).slice(0,3))).map(function(x){return {v:x,l:String(x)};});
}
function sumTxt(n,k){var a=[],i;for(i=0;i<k;i++)a.push(n);return a.join(" + ");}
function skipList(a,b,upto){var o=[],i;for(i=1;i<=Math.min(b,upto);i++)o.push(a*i);return o.join(", ");}
function mkCard(n,k,flip){
 var a=flip?k:n,b=flip?n:k,ans=n*k;
 var hintN=n,hintK=k; // count by n, k times
 var shown=Math.min(3,k-1),hint=k===1?"Нэг бүлэгт "+n+" байна.":(shown>0?skipList(n,k,shown)+", ... гэж тоолоод үз. ("+k+" удаа тоолно)":"");
 var steps=[{t:"«"+n+"» гэсэн тоог "+k+" удаа нэмнэ."},{t:sumTxt(n,k)+" ... Хамт тоолъё: "+skipList(n,k,k)+"."},{t:"Хариу: "+a+" × "+b+" = "+ans+" ✅"}];
 if(flip)steps.splice(1,0,{t:"Сэлгэж болно: "+a+" × "+b+" = "+n+" × "+k+". Тиймээс «"+n+"» гэсэн тоог "+k+" удаа нэмнэ."});
 return {eq:a+" × "+b+" = ?",stages:[{q:"Хариу хэд вэ?",opts:mtOpts(ans,n),ans:ans,hint:hint||("Хуруугаараа тоолоод үз.")}],steps:steps};
}
function mkWordMul(w){
 var ans=w.a*w.b;
 return {story:w.story,stages:[{q:"Хариу хэд вэ?",opts:mtOpts(ans,w.b),ans:ans,hint:"Бүлэг бүрт "+w.b+" байна. "+skipList(w.b,w.a,2)+", ... гэж тоолоод үз."}],
  steps:[{t:"Юу мэдэгдэж байна? "+w.a+" бүлэг. Бүлэг бүрт "+w.b+"."},{t:"Тэнцүү бүлгийг нэмнэ: "+sumTxt(w.b,w.a)+"."},{t:"Хамт тоолъё: "+skipList(w.b,w.a,w.a)+"."},{t:"Хариу: "+w.a+" × "+w.b+" = "+ans+" ✅"}]};
}
function grpHtml(k,n,em){var g='<span class="grp">'+new Array(n+1).join('<i>'+em+'</i>')+'</span>';return '<span class="grps">'+new Array(k+1).join(g)+'</span>';}
function mtMenu(){
 function chip(n){var p=mtp(n),inf=MT_INFO[n];
  return h("button",{class:"menu-btn hw-btn c-"+inf.color,onclick:function(){mtTable(n);}},[h("span",{},["✖️ "+n+" хүрд  "+(p.star?"⭐":"☆")]),h("span",{class:"hw-badge"},[(p.star?"Одтой! ":"")+"Алхам "+p.done+" / 5"+(p.best?" · 🥇 "+p.best:"")])]);}
 var chips=[];
 if(mtCtx.review)chips.push(h("div",{class:"sec-lab"},["🆕 Шинэ хүрд"]));
 mtCtx.nums.forEach(function(n){chips.push(chip(n));});
 if(mtCtx.review){chips.push(h("div",{class:"sec-lab"},["🔁 Давтлага"]));mtCtx.review.forEach(function(n){chips.push(chip(n));});}
 var ok=mtStars()>=2;
 var mb=h("button",{class:"menu-btn hw-btn c-yellow",onclick:mtMixed},[h("span",{},[(ok?"🎲":"🔒")+" Холимог"]),h("span",{class:"hw-badge"},[ok?(mtCtx.mixAll?"Бүх хүрднээс холимог":"Одтой хүрднээс холимог"):"2 хүрдэд ⭐ авбал нээгдэнэ ("+mtStars()+" / 2)"])]);if(!ok)mb.disabled=true;chips.push(mb);
 mount([top(true),h("h2",{class:"screen-title"},["✖️ Хүрд цээжлэх"]),h("p",{class:"sub"},["Хүрдээ сонго. 5 алхамаар амархан цээжилнэ!"]),h("div",{class:"big-menu"},chips),bk("◀ Буцах",mtCtx.back)]);
}
function mtTable(n){
 var p=mtp(n),defs=[["🧩 1. Ойлгоё",mtUnderstand,"blue"],["🤫 2. Нууц арга",mtTricks,"green"],["🎵 3. Хүрдийн хэмнэл",mtRhythm,"pink"],["🃏 4. Карт",mtCards,"orange"],["⏱ 5. 1 минутын сорил",mtQuiz,"purple"]];
 var btns=defs.map(function(d,i){var locked=i>p.done;
  var b=h("button",{class:"menu-btn hw-btn c-"+d[2],onclick:function(){d[1](n);}},[h("span",{},[(locked?"🔒 ":(i<p.done?"✅ ":""))+d[0]])]);if(locked)b.disabled=true;return b;});
 mount([top(true),h("h2",{class:"screen-title"},["✖️ "+n+" хүрд "+(p.star?"⭐":"☆")]),h("p",{class:"sub"},[p.done<5?"Алхам алхмаар явъя. Өмнөх алхмаа дуусгаад дараагийнхыг нээ!":"Чи бүх алхмыг дуусгалаа! 🎉"]),h("div",{class:"big-menu"},btns),bk("◀ Хүрднүүд",mtMenu)]);
}
/* 1. Ойлгоё */
function mtUnderstand(n){
 var inf=MT_INFO[n],K=n>=6?3:4,steps=[],j;
 for(j=1;j<=K;j++)steps.push({t:j+" "+inf.place+". "+cap(inf.place)+" бүрт "+n+" "+inf.animal+". Нийт: "+(j===1?String(n):sumTxt(n,j)+" = "+(j*n))+". Үүнийг "+j+" × "+n+" = "+(j*n)+" гэж бичнэ.",v:grpHtml(j,n,inf.em)});
 steps.push({t:"Ингэж тэнцүү бүлгийг олон дахин нэмэхийг үржих гэнэ. Сэлгэж "+n+" × "+K+" гэж бичсэн ч хариу адил: "+(K*n)+". 🎉",v:grpHtml(K,n,inf.em)});
 g2Stepper({title:"🧩 Ойлгоё · "+n+" хүрд",intro:"Тэнцүү бүлэг хамт байна. Хамт тоолъё!",steps:steps,back:function(){mtTable(n);},backLabel:"◀ "+n+" хүрд",
  endBtns:[{label:"✅ Дуусгая",primary:true,fn:function(){mtStep(n,1);mtTable(n);}}]});
}
/* 2. Нууц арга */
function mtTricks(n){
 var steps=[],known=[],i;
 if(n===2)steps.push({t:"×2 = хоёр дахин нэмэх (давхарлах). Тоогоо өөртэй нь нэмнэ.",v:'<span class="hw-eq">2 × 7 = 7 + 7 = 14</span>'},{t:"Давхарлаад үз: 6 + 6 = 12, 8 + 8 = 16, 9 + 9 = 18.",v:'<span class="hw-eq">6+6 = 12</span>'});
 if(n===3)steps.push({t:"Сэлгэх: 3 × 4 = 4 × 3. Дараалал солигдсон ч хариу адил!",v:'<span class="hw-eq">3×4 = 4×3 = 12</span>'},{t:"3 × 2 = 2 × 3. Үүнийг ×2 хүрдээс мэднэ. 2 × 3 = 3 + 3 = 6.",v:'<span class="hw-eq">3×2 = 2×3 = 6</span>'},{t:"Өөр арга: 3 × 7 = 2 × 7 + 7 = 14 + 7 = 21.",v:'<span class="hw-eq">3×7 = 14 + 7 = 21</span>'});
 if(n===4)steps.push({t:"×4 = ×2 хоёр удаа. Эхлээд давхарла, дахиад давхарла.",v:'<span class="hw-eq">4 × 6</span>'},{t:"4 × 6: 6 + 6 = 12, дахиад 12 + 12 = 24.",v:'<span class="hw-eq">4×6 = 12+12 = 24</span>'},{t:"Сэлгэж болно: 4 × 3 = 3 × 4 = 12.",v:'<span class="hw-eq">4×3 = 3×4 = 12</span>'});
 if(n===5)steps.push({t:"×5-ын хариу 0 эсвэл 5-аар төгсөнө: 5, 10, 15, 20, 25, 30 ...",v:'<span class="hw-eq">5 · 10 · 15 · 20 · 25</span>'},{t:"Тэгш тоо × 5 бол 0-ээр төгсөнө: 5 × 4 = 20. Сондгой тоо × 5 бол 5-аар төгсөнө: 5 × 3 = 15.",v:'<span class="hw-eq">5×4 = 20 · 5×3 = 15</span>'},{t:"Өөр арга: 5 × 6 = 10 × 6 = 60-ын хагас = 30.",v:'<span class="hw-eq">5×6 = 60 ÷ 2 = 30</span>'});
 if(n===10)steps.push({t:"×10 = тооны ард 0 залгана.",v:'<span class="hw-eq">10 × 7 = 70</span>'},{t:"10 × 3 = 30, 10 × 8 = 80, 10 × 10 = 100.",v:'<span class="hw-eq">10×3 = 30</span>'});
 steps=steps.concat(mtExtraTricks(n));
 if(n!==2){
  var pre=mtCtx.all.filter(function(m){return m<n;}).filter(function(m){return m!==1;});
  known=pre.map(function(m){return n+" × "+m+" = "+(n*m);});
  steps.push({t:"Сэлгэх нууц: "+known.join(", ")+". Эдгээрийг өмнөх хүрднээсээ мэднэ! Тиймээс цээжлэх зүйл хагас болно 🎉",v:'<span class="hw-eq">'+n+' × 2 = 2 × '+n+'</span>'});
 }
 steps=steps.concat(mtNewStep(n));
 g2Stepper({title:"🤫 Нууц арга · "+n+" хүрд",intro:"Нууц аргаар амархан цээжилнэ!",steps:steps,back:function(){mtTable(n);},backLabel:"◀ "+n+" хүрд",
  endBtns:[{label:"✅ Дуусгая",primary:true,fn:function(){mtStep(n,2);mtTable(n);}}]});
}
/* 3. Хэмнэл */
var audioCtx=null;
function beep(freq,dur){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx=audioCtx||new AC();var o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;o.type="sine";o.frequency.value=freq;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.07,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+dur+0.05);}catch(e){}}
function mtRhythm(n){
 var cur=-1,playing=false,hid=0,order=shuffle([1,2,3,4,5,6,7,8,9,10]),peek={};
 var rows=h("div",{class:"hrows"}),ctrl=h("div",{class:"ctrls"}),note=h("div",{class:"msg"},["Мөр бүрийг чангаар хэл! 🎵"]);
 function isHidden(k){return order.slice(0,hid).indexOf(k)>=0&&!peek[k];}
 function paint(){
  rows.innerHTML="";
  for(var k=1;k<=10;k++){(function(k){
   var hiddenNow=isHidden(k),r=h("div",{class:"hrow"+(cur===k?" on":"")+(order.slice(0,hid).indexOf(k)>=0?" hid":""),"data-k":String(k)},[h("span",{class:"hq"},[n+" × "+k+" ="]),h("span",{class:"ha"},[hiddenNow?"❓":String(n*k)])]);
   if(order.slice(0,hid).indexOf(k)>=0)r.addEventListener("click",function(){peek[k]=!peek[k];paint();});
   rows.appendChild(r);})(k);}
 }
 function drawCtrl(){
  ctrl.innerHTML="";
  ctrl.appendChild(btn("ctrl primary",playing?"⏸ Зогсоох":"▶ Хэмнэлээр тоглуулах",function(){playing?stop():play();}));
  ctrl.appendChild(btn("ctrl","🙈 Нэг хариу нуу",function(){stop();if(hid<10){hid++;peek={};}paint();drawCtrl();if(hid>=10)note.textContent="Бүх хариу нуугдлаа! Одоо цээжээр хэлж үз 💪 (❓ дээр товшвол шалгаж болно)";}));
  ctrl.appendChild(btn("ctrl","👀 Бүгдийг харуул",function(){stop();hid=0;peek={};paint();drawCtrl();}));
  if(hid>=10)ctrl.appendChild(btn("ctrl primary","✅ Дуусгая",function(){mtStep(n,3);mtTable(n);}));
 }
 function stop(){stopTimer();playing=false;cur=-1;paint();drawCtrl();}
 function play(){
  hid=0;peek={};playing=true;cur=1;paint();beep(330+28,0.18);drawCtrl();
  timerId=setInterval(function(){cur++;if(cur>10){stop();note.textContent="Сайн байна! Одоо хариуг нуугаад үзье 🙈";return;}paint();beep(330+cur*28,0.18);},1100);
 }
 mount([top(true),h("h2",{class:"screen-title"},["🎵 Хүрдийн хэмнэл · "+n]),h("div",{class:"card"},[note,rows,ctrl]),bk("◀ "+n+" хүрд",function(){mtTable(n);})]);
 paint();drawCtrl();
}
/* 4. Карт */
function mtItems(n,pool){
 var ks=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,8),L=ks.map(function(k){return mkCard(n,k,Math.random()<0.3&&n!==10);});
 return L.concat(shuffle(MT_WORDS[n]).map(mkWordMul));
}
function mtCards(n){
 qzRun({title:"🃏 Карт · "+n+" хүрд",items:mtItems(n),back:function(){mtTable(n);},backLabel:"◀ "+n+" хүрд",again:function(){mtCards(n);},
  onDone:function(good,total){mtStep(n,4);var p=mtp(n),msg="";if(good>=8&&!p.star){p.star=true;msg="🌟 Чи "+n+" хүрдийн одыг авлаа!";}else if(p.star)msg="⭐ Энэ хүрд одтой байна.";g2save();return msg;}});
}
/* 5. 1 минутын сорил */
function mkQuick(n){var k=1+Math.floor(Math.random()*10),flip=Math.random()<0.4&&n!==10,ans=n*k,o=mtOpts(ans,n).slice(0),u=[ans];
 var c=shuffle(o.filter(function(x){return x.v!==ans;})).slice(0,2).map(function(x){return x.v;});return {text:(flip?k+" × "+n:n+" × "+k),ans:ans,opts:shuffle([ans].concat(c))};}
function mtQuiz(n){
 var p=mtp(n);
 mount([top(true),h("h2",{class:"screen-title"},["⏱ 1 минутын сорил · "+n+" хүрд"]),h("div",{class:"card"},[h("div",{class:"msg",style:"font-size:26px"},["Нэг минутад хэдийг зөв бодохоо үзье! Зөв бодох нь хурдаас чухал."]),h("div",{class:"msg"},["Хамгийн сайн дүн: ⭐ "+p.best]),btn("ctrl primary","▶ Эхлэх",function(){runQ(n);},"font-size:32px;min-height:90px")]),bk("◀ "+n+" хүрд",function(){mtTable(n);})]);
}
function runQ(n){
 var left=60,score=0,tried=0,q=mkQuick(n),last=null,root=h("div",{class:"card qa"});
 mount([top(true),h("h2",{class:"screen-title"},["⏱ "+n+" хүрд"]),root]);
 function draw(){
  root.innerHTML="";
  var bar=h("div",{class:"bar"},[h("div",{class:left<=10?"low":"",style:"width:"+Math.max(0,Math.min(100,left/60*100))+"%"})]),ans=h("div",{class:"answers"});
  q.opts.forEach(function(o){ans.appendChild(h("button",{class:"ans",style:toneStyle(KID_ORDER[(o+2)%KID_ORDER.length]),"aria-label":"Хариу "+o,onclick:function(){if(o===q.ans){score++;last="ok";}else last="no";tried++;q=mkQuick(n);draw();}},[String(o)]));});
  [h("div",{class:"timer-row"},[h("span",{},["⏱ "+Math.max(left,0)]),h("span",{},["⭐ "+score])]),bar,h("div",{class:"equation"},[q.text+" = ?"]),ans,h("div",{class:"msg"},[last==="ok"?"Зөв! 👏":last==="no"?"Зүгээр, дараагийнхыг бод!":"Бод, хариугаа товш."])].forEach(function(x){root.appendChild(x);});
 }
 draw();
 timerId=setInterval(function(){left--;if(left<=0){stopTimer();fin();}else draw();},1000);
 window.__qEnd=function(){stopTimer();fin();};
 function fin(){
  var p=mtp(n),isBest=score>p.best,msg="";if(isBest){p.best=score;}
  mtStep(n,5);if(score>0)addStars(score);
  if(score>=8&&!p.star){p.star=true;msg="🌟 Чи "+n+" хүрдийн одыг авлаа!";}
  g2save();
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[score>=5?"🏆":"🎉"]),h("h2",{},["Сорил дууслаа! 🎉"]),h("p",{style:"font-size:44px"},["⭐ "+score+" зөв"]),
   h("p",{},[tried+" бодлогоос "+score+"-ыг нь зөв бодлоо."]),h("p",{},[isBest&&score>0?"Шинэ дээд дүн! 🥇":"Хамгийн сайн дүн: ⭐ "+p.best]),msg?h("p",{},[msg]):null,
   btn("ctrl primary","🔁 Дахин оролдох",function(){runQ(n);}),btn("ctrl","◀ "+n+" хүрд",function(){mtTable(n);}),btn("ctrl","🏠 Нүүр",home)])]);
  if(score>0)confetti();
 }
}
/* Холимог */
function mtMixed(){
 var have=mtNums().filter(function(n){return mtp(n).star;});
 if(have.length<2)return mtMenu();
 if(mtCtx.mixAll)have=mtNums();
 var L=[],i;
 for(i=0;i<8;i++){var n=have[Math.floor(Math.random()*have.length)];L.push(mkCard(n,1+Math.floor(Math.random()*10),Math.random()<0.3&&n!==10));}
 for(i=0;i<2;i++){var m=have[Math.floor(Math.random()*have.length)],ws=MT_WORDS[m];L.push(mkWordMul(ws[Math.floor(Math.random()*ws.length)]));}
 qzRun({title:"🎲 Холимог",items:L,back:mtMenu,backLabel:"◀ Хүрднүүд",again:mtMixed,onDone:function(good){setBadge("mixed",good);return "";}});
}


/* ======================= GRADE 3 (3-р анги) ======================= */
function home3(){
 save("bn_grade",3);
 mount([top(false),h("h1",{class:"title"},["Бяцхан найз 🐑"]),
  h("p",{class:"sub"},["3-р анги · Хамт сурья!"]),gateNote(),
  subjectMenu(3,[
   gb("menu-btn c-blue","📖 Уншиж ойлгох",g3Read,true),
   gb("menu-btn c-green","✏️ Цээж бичиг",g3Dict,false),
   gb("menu-btn c-blue","🏞️ Гол, нуур",function(){gnMenu(3);},false),
   gb("menu-btn c-green","🧩 Өгүүлбэр зохиох",g3Write,false),
   gb("menu-btn c-purple","🧱 Үгийн бүтэц",g3Morph,false),
   gb("menu-btn c-pink","📏 Зөв бичих",g3Rules,false),
   gb("menu-btn c-orange","🔢 Тоо бодох",g3Math,true),
   gb("menu-btn c-yellow","✖️ Хүрд цээжлэх",function(){mtCtx=MT_G3;mtMenu();},false),
   gb("menu-btn c-blue","📐 Хэмжих",g3Meas,false),
   gb("menu-btn c-green","🎒 Даалгавар",g3Hw,false),
   btn("ctrl","🎓 Анги солих",gradePicker)],home3)]);
}

var G3_DICT=[
  {
    "title": "Байгаль ба улирал",
    "icon": "🌳",
    "prefix": "g3-nature-",
    "words": [
      "Хаврын урин дулаан цаг ирж, цас мөс хайлж эхлэв.",
      "Өглөөний нар уулын оройгоор мандахад шувууд жиргэн дуулав.",
      "Зуны борооны дараа хээрийн цэцэгс улам өнгөлөг сайхан харагдана.",
      "Намрын сэрүүн салхинд модны шарласан навчис аажмаар газарт унана.",
      "Өвлийн цагаан цас уул талын дээгүүр зузаан хөнжил мэт тогтжээ.",
      "Хавар нүүдлийн шувууд нутагтаа ирнэ. Тэд модны мөчир дээр үүрээ засдаг.",
      "Борооны дараа тэнгэрт солонго татлаа. Хүүхдүүд түүний долоон өнгийг нэрлэж баясав.",
      "Зуны амралтаар бид голын эрэгт очив. Тунгалаг усанд жижиг загас сэлж байлаа.",
      "Намар тариаланчид ургацаа хурааж, өвлийн бэлтгэлээ базаадаг. Тэдний хөдөлмөрөөр бид амттай талх иддэг.",
      "Өвөл шувууд хоол тэжээл олоход хэцүү байдаг. Бид хашаандаа жижиг тэжээлийн сав хийж, үр тариа тавилаа."
    ]
  },
  {
    "title": "Мал ба ан амьтан",
    "icon": "🐎",
    "prefix": "g3-animal-",
    "words": [
      "Малчин өвөө өглөө эрт босож, хонио бэлчээрт гаргахаар бэлтгэв.",
      "Бяцхан хурга эхийгээ даган ногоон тал дээгүүр хөгжилтэй давхилаа.",
      "Хэрэм намар самар цуглуулж, өвлийн идэш тэжээлээ нөөцөлдөг байна.",
      "Тэмээ ус багатай говийн нөхцөлд зохицон амьдардаг тэсвэртэй амьтан юм.",
      "Цагаан зээр сүргээрээ бэлчиж, уудам тал нутгаар чөлөөтэй нүүдэллэдэг.",
      "Аав адуугаа услахаар гол руу туув. Би дүүтэйгээ хамт аавдаа тусаллаа.",
      "Үнэг сонор сэрэмжтэй амьтан юм. Тэр жижиг мэрэгч амьтдаар хооллодог.",
      "Тарвага зуны турш идэш тэжээлээ сайн иддэг. Өвөл болоход нүхэндээ ичдэг.",
      "Цоохор ирвэс өндөр уулын хад асгаар амьдардаг. Энэ ховор амьтны амьдрах орчныг хамгаалах хэрэгтэй.",
      "Манай нутагт олон төрлийн зэрлэг амьтан бий. Бид тэднийг үргээхгүй, байгальд нь тайван амьдруулахыг хичээх ёстой."
    ]
  },
  {
    "title": "Гэр бүл ба нөхөрлөл",
    "icon": "👨‍👩‍👧",
    "prefix": "g3-family-",
    "words": [
      "Би өглөө бүр гэр бүлийнхэнтэйгээ хамт цайгаа ууж хэвшсэн.",
      "Дүү маань тоглоомоо хураахад би түүнд баяртайгаар тусалж өгөв.",
      "Эмээ бидэнд бага насныхаа тухай сонирхолтой дурсамж ярьж өглөө.",
      "Сайн найз бусдын үгийг анхааралтай сонсож, хэрэгтэй үед тусалдаг.",
      "Бид амралтын өдөр гэрийнхээ ажлыг хамтдаа хийж, цэвэрхэн болголоо.",
      "Найз маань дэвтрээ гэртээ мартжээ. Би түүнд цэвэр цаас өгч туслав.",
      "Аав бидэнд шувууны үүр хийхийг заалаа. Бид хамтдаа модоо хэмжиж бэлтгэв.",
      "Ээжийн төрсөн өдөр бид мэндчилгээний хуудас хийлээ. Дүү маань өнгийн харандаагаар цэцэг зурсан.",
      "Найзтайгаа санал зөрөх үед уурлахын оронд тайван ярилцах хэрэгтэй. Ингэвэл бид бие биеэ илүү сайн ойлгоно.",
      "Өвөө эмээ хоёр маань бидэнд үргэлж сайхан сэтгэлтэй байхыг захидаг. Бид ахмад хүмүүсийг хүндэлж, өдөр тутам тусалдаг."
    ]
  },
  {
    "title": "Сургууль ба мэдлэг",
    "icon": "📚",
    "prefix": "g3-school-",
    "words": [
      "Манай ангийн сурагчид өглөө бүр багштайгаа эелдгээр мэндэлж хэвшжээ.",
      "Би шинэ үгсийнхээ утгыг толь бичгээс хайж олж сурлаа.",
      "Номын сангийн номыг цэвэрхэн хэрэглэж, хугацаанд нь буцааж өгөөрэй.",
      "Багш маань бидэнд сонирхолтой туршилт хийж, усны шинжийг тайлбарлав.",
      "Хичээлээ анхааралтай сонсдог хүүхэд шинэ мэдлэгийг илүү сайн ойлгодог.",
      "Би бодлого бодохдоо яардаггүй. Эхлээд өгүүлбэрийг уншиж, дараа нь бодолтоо хийдэг.",
      "Манай анги өнөөдөр зурагт ном уншлаа. Бид үлгэрийн гол санааг хамтдаа ярилцав.",
      "Сурагчид сургуулийн хашаанд цэцэг тарив. Бид тарьсан цэцгээ ээлжээр усалж, арчилж байна.",
      "Би өдөр бүр уншсан номынхоо тухай товч тэмдэглэл бичдэг. Ингэснээр шинэ үгээ тогтоож, бичих чадвараа хөгжүүлдэг.",
      "Бид ангидаа баг болон ажиллаж сурдаг. Хүүхэд бүр өөрийн санааг хэлж, бусдын саналыг хүндэтгэн сонсох нь чухал."
    ]
  },
  {
    "title": "Эх орон ба ёс заншил",
    "icon": "🇲🇳",
    "prefix": "g3-heritage-",
    "words": [
      "Монгол орны уудам тал нутаг өвс ногоо, цэцгээр бүрхэгдэнэ.",
      "Цагаан сарын баяраар бид ахмад настнууддаа хүндэтгэл үзүүлэн золгодог.",
      "Монгол гэрийн хоймор нь хүндтэй зочинд зориулсан эрхэм байр юм.",
      "Үндэсний баяр наадмаар бөх барилдаж, сур харваж, морь уралдуулдаг.",
      "Морин хуурын аялгуу сонсоход монгол нутгийн уудам тал санаанд буудаг.",
      "Эмээ надад монгол дээл оёх тухай ярив. Дээл нь манай үндэсний хувцас юм.",
      "Бид цагаан сараар ахмад хүмүүстэйгээ золголоо. Өвөө бидэнд ерөөл хэлж, сайхан үг захив.",
      "Монголчууд зочиндоо цай идээ барьж хүндэлдэг. Энэ нь эртнээс уламжилсан сайхан ёс юм.",
      "Манай нутагт түүхийн дурсгалт газрууд олон бий. Бид тэдгээрийг хайрлан хамгаалж, түүх соёлоо судлах хэрэгтэй.",
      "Эх орноо хайрлах сэтгэл өдөр тутмын зөв үйлдлээс эхэлдэг. Бид орчноо цэвэр байлгаж, эх хэлээрээ зөв сайхан ярьж сурна."
    ]
  }
];
var g3DictBest=load("bn3_dict",{});
function g3Dict(){
 var btns=G3_DICT.map(function(s,i){var best=g3DictBest[i]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[(i+1)%6],onclick:function(){g3DictSet(i);}},[h("span",{},[s.icon+" "+s.title]),h("span",{class:"hw-badge"},["⭐ "+best+" / "+s.words.length])]);});
 mount([top(true),h("h2",{class:"screen-title"},["✏️ 3-р ангийн цээж бичиг"]),h("p",{class:"sub"},["Өгүүлбэрийг сонсоод бичээрэй. Хүссэн үедээ түр зогсоож, дахин сонсоорой."]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home3)]);
}
function g3DictSet(si){
 var set=G3_DICT[si],W={i:0,val:"",tries:0,ops:null,solved:false,helped:false,show:false,good:0,msg:""};
 function draw(){
  g2StopSpeech();
  if(W.i>=set.words.length)return end();
  var word=set.words[W.i],long=true;
  var kids=[h("div",{class:"counter"},["Даалгавар "+(W.i+1)+" / "+set.words.length])];
  kids.push(h("div",{class:"msg"},[long?"Өгүүлбэрийг сонсоод бичээрэй. Дуусмагц Шалгах товч эсвэл Enter дарна.":"Том хүн уншиж өгнө эсвэл 🔊 товчийг дарж сонсоорой."]));
  var audioFile=set.prefix+String(W.i+1).padStart(2,"0")+".mp3";
  var audio=new Audio("./"+encodeURIComponent(audioFile));
  audio.preload="none";
  var status=h("div",{class:"msg",role:"status","aria-live":"polite"},["🎧 Сонсоход бэлэн"]);
  var playBtn=btn("ctrl primary","▶ Эхлүүлэх",function(){if(!audio.paused&&!audio.ended){audio.pause();status.textContent="Түр зогссон";playBtn.textContent="▶ Үргэлжлүүлэх";}else{playAudio(false);}});
  function playAudio(restart){
   if(g2ActiveAudio&&g2ActiveAudio!==audio)g2StopSpeech();
   g2ActiveAudio=audio;
   if(restart)audio.currentTime=0;
   audio.play().catch(function(){status.textContent="Аудио тоглуулах боломжгүй байна. Интернэтээ шалгаад дахин оролдоорой.";});
  }
  audio.addEventListener("playing",function(){status.textContent="🔊 Уншиж байна…";playBtn.textContent="⏸ Түр зогсоох";});
  audio.addEventListener("ended",function(){status.textContent="✅ Уншлага дууслаа";playBtn.textContent="▶ Эхлүүлэх";});
  audio.addEventListener("error",function(){status.textContent="Аудио олдсонгүй. Том хүн уншиж өгч болно.";});
  kids.push(h("div",{class:"ctrls",style:"display:flex;flex-wrap:wrap;gap:8px"},[
   playBtn,
   
   
   btn("ctrl","🔁 Дахин сонсох",function(){playAudio(true);})
  ]),status);
  var inp=h(long?"textarea":"input",{class:"dict-in",id:"dictIn",type:"text",rows:"5",autocomplete:"off",autocapitalize:"off",autocorrect:"off",spellcheck:"false",lang:"mn","aria-label":"Цээж бичих хэсэг",placeholder:"Энд бич ✏️"});
  inp.value=W.val;if(W.solved)inp.disabled=true;
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();check();}});
  if(W.solved){kids.push(h("div",{class:"feedback fb-ok",role:"status"},[W.msg]));
   kids.push(btn("ctrl primary",W.i===set.words.length-1?"Дуусгах 🏁":"Дараагийнх ▶",function(){W.i++;W.val="";W.tries=0;W.ops=null;W.solved=false;W.helped=false;W.show=false;W.msg="";draw();}));}
  kids.push(inp);
  if(W.ops&&!W.solved)kids.push(dictResult(W.ops));
  if(W.msg&&!W.solved)kids.push(h("div",{class:"feedback "+(W.solved?"fb-ok":"fb-no")+" pop"},[W.msg]));
  if(W.tries>=3&&!W.solved&&!W.show)kids.push(btn("ctrl","💡 Зөвийг харах",function(){W.val=cur();W.show=true;W.helped=true;W.msg="Зөв бичлэгийг анхааралтай хараад, өөрөө дахин бичээрэй. 💪";draw();}));
  if(W.show&&!W.solved)kids.push(h("div",{class:"parent-box"},[h("span",{class:"pb-note"},["Зөв бичлэгийг хамт харъя:"]),h("span",{class:"pb-word"},[word])]));
  if(!W.solved)kids.push(btn("ctrl primary","Шалгах ✅",check,"min-height:76px"));
  mount([top(true),h("h2",{class:"screen-title"},[set.icon+" "+set.title]),h("div",{class:"card"},kids),bk("◀ Бусад багц",g3Dict)]);
 }
 function cur(){var e=document.getElementById("dictIn");return e?e.value:W.val;}
 function normalizeDict(t){return t.normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").trim();}
 function check(){
  var word=set.words[W.i],got=normalizeDict(cur()),expected=normalizeDict(word);W.val=cur();
  if(!got){W.msg="Эхлээд бичээрэй 🙂";W.ops=null;draw();return;}
  W.ops=got===expected?null:dictWordDiff(expected,got);
  if(got===expected){W.solved=true;W.msg="✅ Зөв бичлээ! "+(W.helped?"Сайн байна!":"Гайхалтай! ⭐");var award=W.tries===0&&!W.helped;if(award)W.good++;draw();if(award){try{addStars(1);}catch(e){console.error(e);}}if(!W.helped){try{confetti();}catch(e){console.error(e);}}}
  else{W.tries++;W.msg=W.show?"Зөв бичлэгтэй харьцуулаад дахин засаарай. 💪":W.tries>=3?"Чи сайн хичээлээ! Хүсвэл зөв бичлэгийг харж болно.":W.tries===2?"Дахин нягтлаад засаарай. Чи чадна! 💪":"Улаанаар зурсан үгсээ засаад дахин шалгаарай. 🙂";draw();}
 }
 function end(){
  var cup=earnTrophy("dict:"+si,W.i>=set.words.length);
  g2StopSpeech();if(W.good>(g3DictBest[si]||0)){g3DictBest[si]=W.good;save("bn3_dict",g3DictBest);}
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),h("p",{},["Нэг оролдлогоор зөв бичсэн: ⭐ "+W.good+" / "+set.words.length]),h("p",{},[W.good===set.words.length?"Гайхалтай! Бүх даалгаврыг зөв бичлээ!":"Сайн байна! Дахин давтаарай."]),btn("ctrl primary","🔁 Дахин бичих",function(){g3DictSet(si);}),btn("ctrl","◀ Бусад багц",g3Dict),btn("ctrl","🏠 Нүүр",home)])]);confetti();
 }
 draw();
}


/* ---------- a. Уншиж ойлгох ---------- */
var G3_TEXTS=[
 {id:"r1",icon:"🌸",title:"Дөрвөн улирал",s:["Манайх малчин айл.","Бид жилд дөрвөн удаа нүүдэг.","Зарим үед үүнээс ч олон нүүх шаардлага гардаг.","Хавар хонь хургалж, ямаа ишиглэдэг.","Зун бид голын эрэг дээрх зусландаа буудаг.","Зуслангийн өвс ногоо шүүслэг, ус нь тунгалаг.","Намар мал тарган болдог.","Өвөл бид салхигүй, дулаан өвөлжөөндөө нүүдэг.","Улирал бүр өөрийн гэсэн ажилтай."],
  q:[["Энэ айл ямар айл вэ?",["Малчин айл","Хотын айл","Загасчин айл"],[0]],
     ["Хавар юу болдог вэ?",["Хонь хургалж, ямаа ишиглэдэг","Мал тарган болдог","Бид өвөлжөөндөө нүүдэг"],[3]],
     ["Зун айл хаана буудаг вэ?",["Голын эрэг дээрх зусланд","Өвөлжөөндөө","Хотод"],[4]],
     ["Яагаад зун голын эрэгт буудаг вэ?",["Өвс ногоо шүүслэг, ус нь тунгалаг учраас","Өвөл хүйтэн учраас","Мал тарган учраас"],[5]]]},
 {id:"r2",icon:"🐎",title:"Отор",s:["Зун ган болж, бэлчээрийн өвс муудав.","Аав адуугаа туугаад отроор явлаа.","Отор гэдэг нь малаа сайн бэлчээр рүү түр нүүлгэхийг хэлнэ.","Аав уулын цаадах ногоотой хөндийд очив.","Тэнд адуу сайхан бэлчиж, таргалав.","Намар аав адуугаа туугаад гэртээ ирлээ.","Бид маш их баярлав."],
  q:[["Хэн отроор явсан бэ?",["Аав","Ээж","Ах"],[1]],
     ["Отор гэж юу вэ?",["Малаа сайн бэлчээр рүү түр нүүлгэх","Малаа худалдах","Гэрээ барих"],[2]],
     ["Аав хаана очсон бэ?",["Уулын цаадах ногоотой хөндийд","Хотод","Голын эрэгт"],[3]],
     ["Яагаад аав отроор явсан бэ?",["Ган болж, бэлчээрийн өвс муудсан учраас","Адуу тарган байсан учраас","Намар болсон учраас"],[0]]]},
 {id:"r3",icon:"🏠",title:"Монгол гэр",s:["Монгол гэр бол нүүдэлчдийн уламжлалт орон байр.","Гэрийг хурдан буулгаж, хурдан барьдаг.","Тиймээс гэр нүүхэд их тохиромжтой.","Гэрийн хаалга ихэвчлэн урд зүг рүү харсан байдаг.","Гэрийн голд зуух байдаг.","Тооноор нарны гэрэл тусдаг.","Өвөл гэрийг эсгийгээр зузаан бүрдэг.","Тиймээс гэр өвөл дулаан, зун сэрүүн байдаг."],
  q:[["Гэрийн голд юу байдаг вэ?",["Зуух","Хаалга","Тооно"],[4]],
     ["Гэрийн хаалга ихэвчлэн аль зүг рүү харсан байдаг вэ?",["Урд зүг","Хойд зүг","Баруун зүг"],[3]],
     ["Нарны гэрэл юугаар тусдаг вэ?",["Тооноор","Хаалгаар","Зуухаар"],[5]],
     ["Яагаад гэр нүүхэд тохиромжтой вэ?",["Хурдан буулгаж, хурдан барьдаг учраас","Зуухтай учраас","Тооно нь том учраас"],[1,2]]]},
 {id:"r4",icon:"🌪️",title:"Зоригтой Сараа",s:["Хаврын нэгэн өдөр гэнэт шуурга боллоо.","Сараагийн аав ээж бэлчээрт байв.","Хашаанд шинэ төрсөн гурван хурга даарч майлж байв.","Сараа айсангүй.","Тэр дулаан хувцсаа өмсөөд гадагш гүйв.","Тэр хургануудыг нэг нэгээр нь тэвэрч гэртээ оруулав.","Зуухны дэргэд хурганууд дулаацаад унтлаа.","Орой аав ээж нь ирээд Сараагаа их магтав."],
  q:[["Хурганыг хэн аварсан бэ?",["Сараа","Аав","Ээж"],[3,5]],
     ["Гадаа юу болсон бэ?",["Шуурга болсон","Бороо орсон","Нар гарсан"],[0]],
     ["Хурганууд хаана дулаацсан бэ?",["Зуухны дэргэд","Хашаанд","Бэлчээрт"],[6]],
     ["Яагаад Сараа хургануудыг гэртээ оруулсан бэ?",["Хурганууд даарч байсан учраас","Аав нь хэлсэн учраас","Хурганууд өлсөж байсан учраас"],[2]]]}
];
var G3_TEXT_HW={id:"r5",icon:"🐪",title:"Тэмээ",s:["Тэмээ бол говийн амьтан.","Тэмээ хоёр бөхтэй.","Тэмээ бөхөндөө өөх хуримтлуулдаг.","Тиймээс тэмээ олон хоног ус уухгүй явж чадна.","Малчид тэмээгээр ачаа зөөдөг.","Тэмээ буйлж дууддаг."],
  q:[["Тэмээ хэдэн бөхтэй вэ?",["Хоёр","Нэг","Гурав"],[1]],
     ["Тэмээ бөхөндөө юу хуримтлуулдаг вэ?",["Өөх","Ус","Өвс"],[2]],
     ["Малчид тэмээгээр юу хийдэг вэ?",["Ачаа зөөдөг","Загас барьдаг","Гэр хамгаалдаг"],[4]],
     ["Тэмээ хэрхэн дууддаг вэ?",["Буйлж","Майлж","Мөөрч"],[5]],
     ["Яагаад тэмээ олон хоног ус уухгүй явж чаддаг вэ?",["Бөхөндөө өөх хуримтлуулдаг учраас","Говьд амьдардаг учраас","Ачаа зөөдөг учраас"],[2,3]]]};
function vocabHtml(t){return t.vocab?'<div class="vocab"><b>📚 Үгийн тайлбар</b>'+t.vocab.map(function(v){return '<div class="vrow"><b>'+v[0]+'</b> — '+v[1]+'</div>';}).join('')+'</div>':'';}
function textHtml(t,hl){return '<div class="rtext3">'+t.s.map(function(x,i){return '<span class="sn'+(hl&&hl.indexOf(i)>=0?" hl":"")+'">'+x+'</span>';}).join(" ")+'</div>'+vocabHtml(t);}
function readItems(t){
 return t.q.map(function(q){
  var sents=q[2].map(function(i){return t.s[i];}).join(" ");
  return {readText:t.s.join(" "),visFn:function(on){return textHtml(t,on?q[2]:null);},stages:[{q:q[0],opts:mkOpts(q[1]),ans:q[1][0],txt:true,hint:"Шар өнгөтэй өгүүлбэрийг дахин уншаарай 👀"}],
   steps:[{t:"Асуултаа уншъя: «"+q[0]+"»",v:textHtml(t,null)},{t:"Хариу энэ өгүүлбэрт байна: «"+sents+"»",v:textHtml(t,q[2])},{t:"Өгүүлбэрээ асуулттай харьцуулаад, тохирох хариуг сонгоорой 💪",v:textHtml(t,q[2])}]};
 });
}
function g3Read(){
 var btns=G3_TEXTS.map(function(t,i){var b=g2.badge["g3"+t.id]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){if(i>=2&&!hasAccess()){openPaywall();return;}g3ReadQuiz(i);}},[h("span",{},[(i>=2&&!hasAccess()?"🔒 ":"")+t.icon+" "+t.title]),h("span",{class:"hw-badge"},[(i>=2&&!hasAccess())?"🔒 Бүтэн эрх":"⭐ "+b+" / 4"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📖 Уншиж ойлгох"]),h("p",{class:"sub"},["Эхээ анхааралтай уншаад, асуултад хариул!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home3)]);
}
function g3ReadQuiz(i){var t=G3_TEXTS[i];qzRun({title:t.icon+" "+t.title,items:readItems(t),back:g3Read,backLabel:"◀ Бусад эх",again:function(){g3ReadQuiz(i);},onDone:function(g){setBadge("g3"+t.id,g);return "";}});}

/* ---------- b. Өгүүлбэр зохиох ---------- */
var G3_SENT=[
 {w:["Аав","өглөө","адуугаа","услав."],ok:["Аав өглөө адуугаа услав.","Аав адуугаа өглөө услав."]},
 {w:["Би","хургаа","бэлчээрт","гаргав."],ok:["Би хургаа бэлчээрт гаргав.","Би бэлчээрт хургаа гаргав."]},
 {w:["Ээж","өглөө","бүр","үнээгээ","саадаг."],ok:["Ээж өглөө бүр үнээгээ саадаг.","Ээж үнээгээ өглөө бүр саадаг."]},
 {w:["Манай","нутгийн","тэнгэр","цэлмэг."],ok:["Манай нутгийн тэнгэр цэлмэг."]},
 {w:["Дүү","маань","шагай","тоглох","дуртай."],ok:["Дүү маань шагай тоглох дуртай."]},
 {w:["Өвөл","бид","өвөлжөөндөө","нүүдэг."],ok:["Өвөл бид өвөлжөөндөө нүүдэг."]},
 {w:["Тэмээ","хүнд","ачаа","даадаг."],ok:["Тэмээ хүнд ачаа даадаг."]},
 {w:["Зоригтой","хүү","шуурганд","хонио","хамгаалав."],ok:["Зоригтой хүү шуурганд хонио хамгаалав.","Зоригтой хүү хонио шуурганд хамгаалав."]}
];
function g3Write(){
 mount([top(true),h("h2",{class:"screen-title"},["🧩 Өгүүлбэр зохиох"]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-green",onclick:g3Order},[h("span",{},["🧩 Үг байрлуулах"]),h("span",{class:"hw-badge"},["⭐ "+(g2.badge.g3order||0)+" / 8"])]),
   h("button",{class:"menu-btn hw-btn c-purple",onclick:g3Essay},[h("span",{},["📝 Жижиг зохион бичлэг"]),h("span",{class:"hw-badge"},["3–4 өгүүлбэр бичнэ"])])]),bk("◀ Буцах",home3)]);
}
function g3Order(){
 var S={i:0,good:0};
 function setup(){var s=G3_SENT[S.i],idx=s.w.map(function(_,k){return k;}),p;do{p=shuffle(idx);}while(p.join()===idx.join());S.pool=p;S.line=[];S.tries=0;S.solved=false;S.walk=-1;S.walked=false;S.msg="";S.kind="";}
 window.__ordAns=function(){var s=G3_SENT[S.i];return s?s.w:null;};
 function draw(){
  if(S.i>=G3_SENT.length)return end();
  var s=G3_SENT[S.i],kids=[h("div",{class:"counter"},["Өгүүлбэр "+(S.i+1)+" / "+G3_SENT.length])];
  if(S.walk>=0){
   var steps=s.w.map(function(w,k){return {t:k===0?"Том үсгээр эхэлсэн үг эхэнд: «"+w+"»":(k===s.w.length-1?"Цэгтэй үг төгсгөлд: «"+w+"»":"Дараа нь: «"+w+"»")};});
   kids.push(h("div",{class:"feedback fb-no"},[h("span",{class:"big"},["Зүгээр, хамт байрлуулъя! 🤝"]),"Алхам алхмаар харъя."]));
   kids.push(stepList(steps,S.walk));
   kids.push(h("div",{class:"ctrls"},[S.walk>=steps.length-1?btn("ctrl primary","Одоо би өөрөө байрлуулъя 💪",function(){var keep=S.i;setup();S.walked=true;draw();}):btn("ctrl primary","Дараагийн алхам ▶",function(){S.walk++;draw();})]));
  } else {
   kids.push(h("div",{class:"msg"},["Үгсийг товшиж, зөв дараалалд нь байрлуул."]));
   var line=h("div",{class:"tile-line"+(S.solved?" ok":"")});
   if(!S.line.length)line.appendChild(h("span",{class:"tile-ph"},["👆 Энд үгээ байрлуул"]));
   S.line.forEach(function(k,pos){line.appendChild(h("button",{class:"wtile on",onclick:function(){if(S.solved)return;S.line.splice(pos,1);S.pool.push(k);S.msg="";draw();}},[s.w[k]]));});
   kids.push(line);
   var pool=h("div",{class:"tile-pool"});
   S.pool.forEach(function(k,pos){pool.appendChild(h("button",{class:"wtile",style:toneStyle(KID_ORDER[k%6]),onclick:function(){S.pool.splice(pos,1);S.line.push(k);S.msg="";draw();}},[s.w[k]]));});
   if(!S.solved)kids.push(pool);
   if(S.msg)kids.push(h("div",{class:"feedback "+(S.kind==="ok"?"fb-ok":"fb-no")+" pop"},[S.msg]));
   if(S.solved)kids.push(btn("ctrl primary",S.i===G3_SENT.length-1?"Дуусгах 🏁":"Дараагийн ▶",function(){S.i++;if(S.i<G3_SENT.length)setup();draw();}));
   else{var cb=btn("ctrl primary","Шалгах ✅",check);if(S.pool.length)cb.disabled=true;kids.push(h("div",{class:"ctrls"},[btn("ctrl","↺ Арилгах",function(){S.pool=S.pool.concat(S.line);S.line=[];S.msg="";draw();}),cb]));}
  }
  mount([top(true),h("h2",{class:"screen-title"},["🧩 Үг байрлуулах"]),h("div",{class:"card"},kids),bk("◀ Буцах",g3Write)]);
 }
 function check(){
  var s=G3_SENT[S.i],str=S.line.map(function(k){return s.w[k];}).join(" ");
  if(s.ok.indexOf(str)>=0){S.solved=true;S.kind="ok";if(S.tries===0&&!S.walked){S.good++;addStars(1);S.msg=HW_PRAISE[S.i%HW_PRAISE.length]+" ⭐";confetti();}else S.msg="Зөв! Сайн байна 👍";draw();return;}
  S.tries++;S.kind="no";
  var bestP=0;s.ok.forEach(function(o){var ow=o.split(" "),p=0;while(p<ow.length&&ow[p]===s.w[S.line[p]])p++;if(p>bestP)bestP=p;});
  if(!S.walked&&S.tries>=2){S.walk=0;draw();return;}
  S.msg=bestP===0?"Бараг боллоо! 🙂 Том үсгээр эхэлсэн үгийг эхэнд, цэгтэй үгийг төгсгөлд тавь.":"Эхний "+bestP+" үг зөв байна! 🙂 Дараагийн үгийг дахин бод. Хэн? Юу? Хаана? Юу хийв? гэж асуугаарай.";
  draw();
 }
 function end(){earnTrophy("sentence-order",S.i>=G3_SENT.length);setBadge("g3order",S.good);
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},["🏆"]),h("h2",{},["Чи чадлаа! 🎉"]),h("p",{},["Нэг оролдоод зөв: ⭐ "+S.good+" / "+G3_SENT.length]),btn("ctrl primary","🔁 Дахин",g3Order),btn("ctrl","◀ Буцах",g3Write),btn("ctrl","🏠 Нүүр",home)])]);confetti();}
 setup();draw();
}
var G3_ESSAY=[
 {icon:"🐑",title:"Хурга хариулсан өдөр",ex:["Би, дүү","хургаа хариулав","бэлчээрт","нартай, дулаан"]},
 {icon:"🏠",title:"Манай гэр",ex:["Манай гэр бүл","гэрээ барив","голын эрэгт","цагаан, дулаан"]},
 {icon:"❄️",title:"Өвлийн өдөр",ex:["Аав, ах","малаа хашаанд оруулав","өвөлжөөнд","хүйтэн, цастай"]},
 {icon:"🐪",title:"Манай тэмээ",ex:["Тэмээ","ачаа зөөв","говьд","өндөр, хүчтэй"]}
];
function g3Essay(){
 var btns=G3_ESSAY.map(function(t,i){return btn("menu-btn hw-btn c-"+KID_ORDER[i%6],t.icon+" "+t.title,function(){g3EssayWrite(i);});});
 mount([top(true),h("h2",{class:"screen-title"},["📝 Жижиг зохион бичлэг"]),h("p",{class:"sub"},["Зургаа сонго. 3–4 өгүүлбэр бичнэ!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",g3Write)]);
}
function essayCheck(txt){
 var parts=(txt.match(/[^.!?]+[.!?]*/g)||[]).map(function(x){return x.trim();}).filter(function(x){return /[А-Яа-яЁёӨөҮүA-Za-z]/.test(x);});
 var n=parts.length,noCap=[],noEnd=[];
 parts.forEach(function(p){var m=p.match(/[А-Яа-яЁёӨөҮүA-Za-z]/),c=m?m[0]:"";if(!(c&&c===c.toUpperCase()&&c!==c.toLowerCase()))noCap.push(p);if(!/[.!?]$/.test(p))noEnd.push(p);});
 return {n:n,noCap:noCap,noEnd:noEnd};
}
window.__essayCheck=essayCheck;
function g3EssayWrite(i){
 var t=G3_ESSAY[i],val="",res=null,starred=false;
 function short(p){var w=p.split(/\s+/);return w.slice(0,3).join(" ")+(w.length>3?" ...":"");}
 function draw(){
  var qs=[["Хэн?",t.ex[0]],["Юу хийв?",t.ex[1]],["Хаана?",t.ex[2]],["Ямар байв?",t.ex[3]]];
  var kids=[h("div",{class:"essay-pic"},[t.icon]),h("div",{class:"msg"},["Эдгээр асуултад хариулж бич:"]),
   h("div",{class:"gq"},qs.map(function(q,k){return h("div",{class:"gq-item",style:toneStyle(KID_ORDER[k])},[h("b",{},[q[0]]),h("span",{},[" жишээ: "+q[1]])]);}))];
  var ta=h("textarea",{id:"essayIn",class:"essay-in",rows:"6",lang:"mn",spellcheck:"false",placeholder:"Энд 3–4 өгүүлбэр бич ✏️"});ta.value=val;kids.push(ta);
  kids.push(btn("ctrl primary","Шалгах ✅",check,"min-height:76px"));
  if(res){
   var tips=[];
   if(res.n===0)tips.push(["no","Эхлээд хэдэн өгүүлбэр бичээрэй 🙂"]);
   else{
    if(res.n<3)tips.push(["no","Одоо "+res.n+" өгүүлбэр байна. 3–4 өгүүлбэр бичээрэй."]);
    else if(res.n>4)tips.push(["ok",res.n+" өгүүлбэр бичжээ. Гоё! 3–4 өгүүлбэр хангалттай."]);
    else tips.push(["ok",res.n+" өгүүлбэр байна. Яг зөв!"]);
    if(res.noCap.length)tips.push(["no","Эхний үсгийг томоор бичээрэй: «"+res.noCap.map(short).join("», «")+"»"]);else tips.push(["ok","Бүх өгүүлбэр том үсгээр эхэлжээ."]);
    if(res.noEnd.length)tips.push(["no","Өгүүлбэрийн төгсгөлд цэг (.) тавиарай: «"+res.noEnd.map(short).join("», «")+"»"]);else tips.push(["ok","Бүх өгүүлбэрийн төгсгөлд тэмдэг байна."]);
   }
   kids.push(h("div",{class:"tips"},tips.map(function(x){return h("div",{class:"tip "+x[0]},[(x[0]==="ok"?"✅ ":"💡 ")+x[1]]);})));
   var allOk=tips.every(function(x){return x[0]==="ok";});
   if(allOk)kids.push(h("div",{class:"feedback fb-ok pop"},["Ёстой гоё! 🎉 Зохион бичлэг чинь бэлэн. Томчууддаа уншиж өгөөрэй 😊"]));
  }
  mount([top(true),h("h2",{class:"screen-title"},["📝 "+t.title]),h("div",{class:"card"},kids),bk("◀ Бусад сэдэв",g3Essay)]);
 }
 function check(){var e=document.getElementById("essayIn");val=e?e.value:val;res=essayCheck(val);
  var ok=res.n>=3&&!res.noCap.length&&!res.noEnd.length;if(ok&&!starred){starred=true;addStars(1);confetti();}draw();}
 draw();
}

/* ---------- c. Үгийн бүтэц ---------- */
var G3_MORPH=[
 ["малчин","мал","чин","мал малладаг хүн"],["устай","ус","тай","ус байгаа"],["сурагч","сур","агч","сурч байгаа хүүхэд"],["бичиг","бич","иг","бичсэн зүйл"],
 ["ажилтан","ажил","тан","ажил хийдэг хүн"],["загасчин","загас","чин","загас барьдаг хүн"],["адуучин","адуу","чин","адуу малладаг хүн"],["эрдэмтэн","эрдэм","тэн","эрдэм ихтэй хүн"]
];
function morphBad(w,root){var L=root.length,o=[];o.push(w.slice(0,L-1)+" + "+w.slice(L-1));o.push(w.slice(0,L+1)+" + "+w.slice(L+1));return o;}
function g3Morph(){
 mount([top(true),h("h2",{class:"screen-title"},["🧱 Үгийн бүтэц"]),h("div",{class:"big-menu"},[
  btn("menu-btn hw-btn c-purple","💡 Үндэс ба дагавар",function(){
   g2Stepper({title:"💡 Үндэс ба дагавар",intro:"Үг хэсгүүдээс бүтдэг!",steps:[
    {t:"Үндэс бол үгийн гол хэсэг. Ганцаараа утгатай: мал, ус, ажил.",v:'<span class="morph"><b class="mr">мал</b></span>'},
    {t:"Дагавар нь үндэс дээр залгаж, шинэ үг үүсгэнэ.",v:'<span class="morph"><b class="mr">мал</b> + <b class="ms">чин</b> = малчин</span>'},
    {t:"мал + чин = малчин (мал малладаг хүн).",v:'<span class="morph"><b class="mr">мал</b><b class="ms">чин</b></span>'},
    {t:"ус + тай = устай. сур + агч = сурагч. бич + иг = бичиг.",v:'<span class="morph"><b class="mr">ус</b><b class="ms">тай</b> · <b class="mr">сур</b><b class="ms">агч</b></span>'},
    {t:"ажил + тан = ажилтан. Үндэс хөх, дагавар улбар шар өнгөтэй!",v:'<span class="morph"><b class="mr">ажил</b><b class="ms">тан</b></span>'}],
    back:g3Morph,backLabel:"◀ Буцах",endBtns:[{label:"✍️ Сорил",primary:true,fn:g3MorphQuiz}]});}),
  h("button",{class:"menu-btn hw-btn c-orange",onclick:g3MorphQuiz},[h("span",{},["✍️ Үг хуваах сорил"]),h("span",{class:"hw-badge"},["⭐ "+(g2.badge.g3morph||0)+" / 8"])])]),bk("◀ Буцах",home3)]);
}
function g3MorphQuiz(){
 var items=G3_MORPH.map(function(m){var right=m[1]+" + "+m[2];
  return {eq:m[0],big:true,stages:[{q:"Үндэс + дагавар болгон зөв хуваасныг сонго.",txt:true,opts:mkOpts([right].concat(morphBad(m[0],m[1]))),ans:right,hint:"Үндэс ганцаараа утгатай үг байдаг. Аль хэсэг нь утгатай үг вэ?"}],
   steps:[{t:"Үгийн гол утгыг олъё. «"+m[1]+"» ганцаараа утгатай үг."},{t:"Үлдсэн «"+m[2]+"» бол дагавар. Шинэ утга нэмнэ: "+m[3]+"."},{t:"Зөв: "+right+" ✅"}]};});
 qzRun({title:"✍️ Үг хуваах",items:shuffle(items),back:g3Morph,backLabel:"◀ Буцах",again:g3MorphQuiz,onDone:function(g){setBadge("g3morph",g);return "";}});
}

/* ---------- d. Зөв бичих (3-р анги) ---------- */
var G3_RULES=[
 {id:"s1",icon:"🎵",title:"Дагаврын эгшиг зохицох",color:"blue",
  rule:"Дагавар залгахдаа үгийн эгшигтэй зохицуулна. а, у эгшигтэй үгэнд «-аас», о эгшигтэй үгэнд «-оос», э, ү, и эгшигтэй үгэнд «-ээс», ө эгшигтэй үгэнд «-өөс».",
  ex:"мал — малаас, ном — номоос, гэр — гэрээс, хөл — хөлөөс.",hint:"Үгийн эгшгийг хар. а, у бол «аас». о бол «оос». э, ү, и бол «ээс». ө бол «өөс».",
  q:"Аль нь зөв бэ?",items:[["ном","номоос","номаас","номээс"],["гэр","гэрээс","гэраас","гэрөөс"],["хөл","хөлөөс","хөлээс","хөлаас"],["мал","малаас","малоос","малээс"],["хот","хотоос","хотаас","хотөөс"]],mode:"suffix"},
 {id:"s2",icon:"🪄",title:"Ь ба Ъ",color:"green",
  rule:"Ь гийгүүлэгчийг зөөлрүүлнэ (морь, хонь). Эм үгэнд «е»-гийн өмнө «ь» бичнэ (үзье, өгье). Эр үгэнд «я, ё»-гийн өмнө «ъ» бичнэ (явъя, олъё).",
  ex:"хонь, морь, үзье, өгье, явъя, олъё.",hint:"Үг эр үү, эм үү? Эр үгэнд «я, ё»-гийн өмнө «ъ». Эм үгэнд «е»-гийн өмнө «ь».",
  q:"Аль нь зөв бичигдсэн бэ?",items:[["явъя","явья","явя"],["олъё","ольё","олё"],["өгье","өгъе","өге"],["үзье","үзъе","үзе"],["хонь","хонъ","хоны"]],mode:"pick"},
 {id:"s3",icon:"〰️",title:"Урт эгшиг",color:"pink",
  rule:"Сунгаж удаан хэлдэг эгшгийг хоёр үсгээр бичнэ: аа, ээ, оо, уу, өө, үү.",
  ex:"хаалга, дөрөө, тооно, шуурга, хүүхэд.",hint:"Үгээ удаан сунгаж хэлээд үз. Сунгаж хэлдэг эгшиг хоёр үсэгтэй.",
  q:"Аль нь зөв бичигдсэн бэ?",items:[["хаалга","халга","хааалга"],["дөрөө","дөрө","дөөрө"],["тооно","тоно","тоонно"],["шуурга","шурга","шууурга"],["хүүхэд","хүхэд","хүүхээд"]],mode:"pick"},
 {id:"s4",icon:"🔠",title:"Нэрийн том үсэг",color:"orange",
  rule:"Хүний нэр, газар, уул, гол, нуурын нэрийн эхний үсгийг томоор бичнэ. «аймаг, гол, нуур» гэх мэт энгийн үгийг жижгээр бичнэ.",
  ex:"Болд, Хэнтий аймаг, Туул гол, Хөвсгөл нуур.",hint:"Нэрийн эхний үсэг л том. Дараах «аймаг, гол, нуур» гэсэн үг жижиг.",
  q:"Зөв бичсэнийг сонго.",items:[["Хүүгийн нэр","Болд","болд","БОЛД"],["Аймгийн нэр","Хэнтий аймаг","хэнтий аймаг","Хэнтий Аймаг"],["Голын нэр","Туул гол","туул гол","Туул Гол"],["Нуурын нэр","Хөвсгөл нуур","хөвсгөл нуур","Хөвсгөл Нуур"],["Нурууны нэр","Алтайн нуруу","алтайн нуруу","Алтайн Нуруу"]],mode:"pickp"},
 {id:"s5",icon:"❗",title:"Төгсгөлийн тэмдэг",color:"purple",
  rule:"Хэлсэн өгүүлбэрт цэг (.), асуусан өгүүлбэрт асуултын тэмдэг (?), баярлаж эсвэл анхааруулж хэлсэн өгүүлбэрт анхаарлын тэмдэг (!) тавина.",
  ex:"Хурга бэлчиж байна. Чи хэдэн настай вэ? Баяр хүргэе!",hint:"Хэлж байна уу (.), асууж байна уу (?), баярлаж эсвэл анхааруулж байна уу (!)?",
  q:"Төгсгөлд нь аль тэмдгийг тавих вэ?",items:[["Чи хэдэн настай вэ","?"],["Хурга бэлчээрт бэлчиж байна","."],["Хөөе, болгоомжтой","!"],["Ээж үнээгээ саав","."],["Баяр хүргэе","!"]],mode:"punct3"}
];
var P3={".":"Цэг ( . )","?":"Асуултын тэмдэг ( ? )","!":"Анхаарлын тэмдэг ( ! )"};
function ruleItems3(r){
 var steps=[{t:"Дүрмээ саная: "+r.rule},{t:"Жишээ: "+r.ex},{t:"Одоо дахин анхааралтай хар. Аяархан хэлээд үз."}];
 return r.items.map(function(it){
  var d={stages:[{q:r.q,hint:r.hint,txt:true}],steps:steps};
  if(r.mode==="suffix"){d.story="«"+it[0]+"» + аас / оос / ээс / өөс";d.stages[0].opts=mkOpts(it.slice(1));d.stages[0].ans=it[1];}
  else if(r.mode==="pickp"){d.story=it[0]+":";d.stages[0].opts=mkOpts(it.slice(1));d.stages[0].ans=it[1];}
  else if(r.mode==="punct3"){d.story=it[0]+"__";d.stages[0].opts=shuffle([".","?","!"]).map(function(k){return {v:k,l:P3[k]};});d.stages[0].ans=it[1];}
  else{d.stages[0].opts=mkOpts(it);d.stages[0].ans=it[0];}
  return d;});
}
function g3Rules(){
 var btns=G3_RULES.map(function(r,i){var b=g2.badge["g3"+r.id]||0;return h("button",{class:"menu-btn hw-btn c-"+r.color,onclick:function(){g3Rule(i);}},[h("span",{},[(i+1)+". "+r.icon+" "+r.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / 5"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📏 Зөв бичих"]),h("p",{class:"sub"},["Дүрмээ уншаад, бяцхан сорилд оролц!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home3)]);
}
function g3Rule(i){
 var r=G3_RULES[i];
 mount([top(true),h("h2",{class:"screen-title"},[(i+1)+". "+r.icon+" "+r.title]),
  h("div",{class:"card"},[h("div",{class:"rule-box"},[h("b",{},["📘 Дүрэм"]),h("p",{},[r.rule])]),h("div",{class:"rule-box ex"},[h("b",{},["✨ Жишээ"]),h("p",{},[r.ex])]),
   btn("ctrl primary","✍️ Бяцхан сорил",function(){g3RuleQuiz(i);},"min-height:84px;font-size:30px")]),bk("◀ Бусад дүрэм",g3Rules)]);
}
function g3RuleQuiz(i){var r=G3_RULES[i];qzRun({title:"✍️ "+r.title,items:ruleItems3(r),back:function(){g3Rule(i);},backLabel:"◀ Дүрэм рүү",again:function(){g3RuleQuiz(i);},onDone:function(g){setBadge("g3"+r.id,g);return "";}});}

/* ---------- e. Тоо бодох (1000 дотор) ---------- */
function d3(n){return [Math.floor(n/100),Math.floor(n/10)%10,n%10];}
function pvHtml(n){
 var d=d3(n),i,f="",r="",o="";
 for(i=0;i<d[0];i++)f+='<i class="flat"></i>';for(i=0;i<d[1];i++)r+='<i class="rod"></i>';for(i=0;i<d[2];i++)o+='<i class="one"></i>';
 return '<span class="pv"><span class="pvc"><b>Зуут '+d[0]+'</b><span class="pvf">'+f+'</span></span><span class="pvc"><b>Аравт '+d[1]+'</b><span class="pvr">'+r+'</span></span><span class="pvc"><b>Нэгж '+d[2]+'</b><span class="pvo">'+o+'</span></span></span>';
}
function colHtml(a,b,op,res,shown,marks,hl){
 var A=d3(a),B=d3(b),R=d3(res),cls=function(i){return i===hl?' class="hl"':'';},row="",i;
 row+='<tr class="lab"><td></td><td'+cls(0)+'>З</td><td'+cls(1)+'>А</td><td'+cls(2)+'>Н</td></tr>';
 row+='<tr class="mk"><td></td>';for(i=0;i<3;i++)row+='<td'+cls(i)+'>'+(marks&&marks[i]?marks[i]:"")+'</td>';row+='</tr>';
 row+='<tr><td></td>';for(i=0;i<3;i++)row+='<td'+cls(i)+'>'+A[i]+'</td>';row+='</tr>';
 row+='<tr><td class="op">'+op+'</td>';for(i=0;i<3;i++)row+='<td'+cls(i)+'>'+B[i]+'</td>';row+='</tr>';
 row+='<tr class="res"><td></td>';for(i=0;i<3;i++)row+='<td'+cls(i)+'>'+(i>=3-shown?R[i]:"")+'</td>';row+='</tr>';
 return '<table class="coltab">'+row+'</table>';
}
var CN=["Нэгж","Аравт","Зуут"],CG=["Нэгжийн","Аравтын","Зуутын"];
function colAddSteps(a,b){
 var A=d3(a),B=d3(b),s=a+b,marks=["","",""],st=[],c=0,col,k,sum,dig;
 st.push({t:a+" = "+A[0]+" зуут, "+A[1]+" аравт, "+A[2]+" нэгж.",v:pvHtml(a)});
 st.push({t:"Баганаар бичнэ: зуут доор зуут, аравт доор аравт, нэгж доор нэгж.",v:colHtml(a,b,"+",s,0,marks,-1)});
 for(k=0;k<3;k++){col=2-k;sum=A[col]+B[col]+c;dig=sum%10;
  var txt=CN[k]+": "+A[col]+" + "+B[col]+(c?" + 1":"")+" = "+sum+". "+CG[k]+" оронд "+dig+" бичнэ.";
  c=sum>=10?1:0;if(c&&k<2){txt+=" 1 нь "+(k===0?"аравт":"зуут")+" дээр нэмэгдэнэ (санах тоо).";marks[col-1]="+1";}
  st.push({t:txt,v:colHtml(a,b,"+",s,k+1,marks.slice(),col)});}
 st.push({t:"Хариу: "+a+" + "+b+" = "+s+" ✅",v:colHtml(a,b,"+",s,3,marks,-1)+pvHtml(s)});
 return st;
}
function colSubSteps(a,b){
 var A=d3(a),B=d3(b),s=a-b,marks=["","",""],st=[],bor=0,col,k,top,dig;
 st.push({t:a+" = "+A[0]+" зуут, "+A[1]+" аравт, "+A[2]+" нэгж.",v:pvHtml(a)});
 st.push({t:"Баганаар бичнэ: зуут доор зуут, аравт доор аравт, нэгж доор нэгж.",v:colHtml(a,b,"−",s,0,marks,-1)});
 for(k=0;k<3;k++){col=2-k;top=A[col]-bor;var txt=CN[k]+": ";
  if(bor)txt+=A[col]+" − 1 = "+top+" болсон (зээлсэн). ";
  if(top<B[col]){txt+=top+" < "+B[col]+". Дээд орноос 1 зээлнэ: "+(top+10)+" − "+B[col]+" = "+(top+10-B[col])+".";dig=top+10-B[col];bor=1;marks[col]=String(top+10);if(col>0)marks[col-1]="−1";}
  else{dig=top-B[col];txt+=top+" − "+B[col]+" = "+dig+".";bor=0;if(marks[col]==="−1")marks[col]=String(top);}
  txt+=" "+CG[k]+" оронд "+dig+" бичнэ.";
  st.push({t:txt,v:colHtml(a,b,"−",s,k+1,marks.slice(),col)});}
 st.push({t:"Хариу: "+a+" − "+b+" = "+s+" ✅",v:colHtml(a,b,"−",s,3,marks,-1)+pvHtml(s)});
 return st;
}
function opts1000(ans,wrong){var c=[wrong,ans+10,ans-10,ans+100,ans-100,ans+1].filter(function(x){return x!==undefined&&x>=0&&x<=1000&&x!==ans;}),u=[];c.forEach(function(x){if(u.indexOf(x)<0)u.push(x);});return shuffle([ans].concat(u.slice(0,3))).map(function(x){return {v:x,l:String(x)};});}
function mkColAdd(a,b){var A=d3(a),B=d3(b),nc=((A[0]+B[0])%10)*100+((A[1]+B[1])%10)*10+(A[2]+B[2])%10;
 return {vis:colHtml(a,b,"+",a+b,0,null,-1),stages:[{q:a+" + "+b+" = ?",opts:opts1000(a+b,nc),ans:a+b,hint:"Нэгжээс эхэл: "+A[2]+" + "+B[2]+". Хэрэв 10 буюу түүнээс их бол аравт дээр 1 нэмэгдэнэ."}],steps:colAddSteps(a,b)};}
function mkColSub(a,b){var A=d3(a),B=d3(b),nb=Math.abs(A[0]-B[0])*100+Math.abs(A[1]-B[1])*10+Math.abs(A[2]-B[2]);
 return {vis:colHtml(a,b,"−",a-b,0,null,-1),stages:[{q:a+" − "+b+" = ?",opts:opts1000(a-b,nb),ans:a-b,hint:"Нэгжээс эхэл: "+A[2]+" − "+B[2]+". Дээд тоо бага бол дээд орноос 1 зээлнэ."}],steps:colSubSteps(a,b)};}
function smallOpts(ans){var c=[ans+1,ans-1,ans+2,ans-2].filter(function(x){return x>0;});c=shuffle(c).slice(0,3);return shuffle([ans].concat(c)).map(function(x){return {v:x,l:String(x)};});}
function mkDiv(w){
 if(w.op==="×"){var p=w.a*w.b;return {story:w.story,vis:grpHtml(w.a,w.b,w.em),stages:[{q:"Хариу хэд вэ?",opts:smallOpts(p),ans:p,hint:w.a+" бүлэг, бүлэг бүрт "+w.b+". "+w.a+" × "+w.b+" гэж бод."}],
  steps:[{t:"Тэнцүү бүлэг: "+w.a+" бүлэг, бүлэг бүрт "+w.b+"."},{t:"Үржүүлнэ: "+w.a+" × "+w.b+" = "+p+"."},{t:"Шалгая: "+p+" ÷ "+w.a+" = "+w.b+". Хуваах бол үржихийн эсрэг үйлдэл."},{t:"Хариу: "+p+" ✅"}]};}
 var q=w.a/w.b;
 return {story:w.story,stages:[{q:"Хариу хэд вэ?",opts:smallOpts(q),ans:q,hint:w.b+" × ? = "+w.a+" гэж бод. "+w.b+" хүрдээ сана."}],
  steps:[{t:"Хуваах бол үржихийн эсрэг үйлдэл."},{t:w.a+" ÷ "+w.b+" = ? гэдэг нь "+w.b+" × ? = "+w.a+" гэсэн үг."},{t:w.b+" хүрдийг санацгаая: "+w.b+" × "+q+" = "+w.a+".",v:grpHtml(w.b,q,w.em)},{t:"Тиймээс "+w.a+" ÷ "+w.b+" = "+q+". "+w.res+" ✅"}]};
}
var G3_DIV=[
 {story:"24 хургыг 4 хашаанд тэнцүү хуваав. Хашаа бүрт хэдэн хурга вэ?",a:24,b:4,em:"🐑",res:"Хашаа бүрт 6 хурга."},
 {story:"18 ямааг 3 хотод тэнцүү хуваав. Хот бүрт хэдэн ямаа вэ?",a:18,b:3,em:"🐐",res:"Хот бүрт 6 ямаа."},
 {story:"35 морийг 5 уяанд тэнцүү уяв. Уяа бүрт хэдэн морь вэ?",a:35,b:5,em:"🐎",res:"Уяа бүрт 7 морь."},
 {story:"Хот бүрт 7 хонь байна. 4 хот байна. Бүгд хэдэн хонь вэ?",op:"×",a:4,b:7,em:"🐑"},
 {story:"28 хонийг 4 хотод тэнцүү хуваав. Хот бүрт хэдэн хонь вэ?",a:28,b:4,em:"🐑",res:"Хот бүрт 7 хонь."},
 {story:"Малчин 56 хонийг 8 хашаанд тэнцүү хуваав. Хашаа бүрт хэдэн хонь вэ?",a:56,b:8,em:"🐑",res:"Хашаа бүрт 7 хонь."},
 {story:"Аав 36 шуудай ачааг 9 тэмээнд тэнцүү ачив. Тэмээ бүр хэдэн шуудай үүрэх вэ?",a:36,b:9,em:"📦",res:"Тэмээ бүр 4 шуудай үүрнэ."}
];
var G3_DIV_HW=[
 {story:"Ээж 30 боовыг 5 хүүхдэд тэнцүү хуваав. Хүүхэд бүр хэдэн боов авах вэ?",a:30,b:5,em:"🍪",res:"Хүүхэд бүр 6 боов авна."},
 {story:"Ээж 42 боовыг 6 хүүхдэд тэнцүү хуваав. Хүүхэд бүр хэдэн боов авах вэ?",a:42,b:6,em:"🍪",res:"Хүүхэд бүр 7 боов авна."},
 {story:"27 шагайг 3 хүүхэд тэнцүү хуваав. Хүүхэд бүр хэдэн шагай авах вэ?",a:27,b:3,em:"🦴",res:"Хүүхэд бүр 9 шагай авна."},
 {story:"40 хонийг 8 хашаанд тэнцүү хуваав. Хашаа бүрт хэдэн хонь вэ?",a:40,b:8,em:"🐑",res:"Хашаа бүрт 5 хонь."},
 {story:"Уяа бүрт 6 морь байна. 3 уяа байна. Бүгд хэдэн морь вэ?",op:"×",a:3,b:6,em:"🐎"},
 {story:"18 морийг 3 уяанд тэнцүү уяв. Уяа бүрт хэдэн морь вэ?",a:18,b:3,em:"🐎",res:"Уяа бүрт 6 морь."},
 {story:"63 ямааг 7 хотод тэнцүү хуваав. Хот бүрт хэдэн ямаа вэ?",a:63,b:7,em:"🐐",res:"Хот бүрт 9 ямаа."}
];
function mkWord3(w){
 if(w.two){
  return {story:w.story,stages:[
   {q:w.q1,opts:opts1000(w.r1),ans:w.r1,done:w.q1+" → "+w.r1,hint:w.h1},
   {q:w.q2,opts:opts1000(w.r2),ans:w.r2,hint:w.h2}],
   steps:[{t:"Юу мэдэгдэж байна? "+w.know},{t:"Юу асууж байна? "+w.ask},{t:"Эхний алхам: "+w.s1},{t:"Дараагийн алхам: "+w.s2},{t:"Хариу: "+w.res+" ✅"}]};
 }
 return {story:w.story,stages:[{q:"Хариу хэд вэ?",opts:opts1000(w.r),ans:w.r,hint:w.h}],steps:[{t:"Юу мэдэгдэж байна? "+w.know},{t:"Юу асууж байна? "+w.ask},{t:"Бодолт: "+w.s1},{t:"Хариу: "+w.res+" ✅"}]};
}
var G3_WP=[
 {two:true,story:"Хотонд 135 хонь, 87 ямаа байв. 40 мал бэлчээрт гарав. Хотонд хэдэн мал үлдэв?",q1:"Эхлээд: хотонд нийт хэдэн мал байв?",r1:222,h1:"Хонь, ямаагаа нэм: 135 + 87.",q2:"Одоо: хэдэн мал үлдэв?",r2:182,h2:"Нийт малаас гарсан малыг хас.",know:"135 хонь, 87 ямаа. 40 мал гарав.",ask:"Хотонд үлдсэн мал.",s1:"135 + 87 = 222 (нийт мал).",s2:"222 − 40 = 182.",res:"Хотонд 182 мал үлдэв."},
 {story:"Айл 245 хонь, 138 ямаатай. Нийт хэдэн бог мал вэ?",r:383,h:"Хонь, ямааг нэм: 245 + 138. Нэгжээс эхэл.",know:"245 хонь, 138 ямаа.",ask:"Нийт бог мал.",s1:"245 + 138 = 383.",res:"Нийт 383 бог мал."},
 {story:"Малчин 520 хоньтой байв. Намар 185 хонь зарав. Хэдэн хонь үлдэв?",r:335,h:"520 − 185. Нэгжээс эхэлж, хэрэгтэй бол зээл.",know:"520 хонь. 185 хонь зарав.",ask:"Үлдсэн хонь.",s1:"520 − 185 = 335.",res:"335 хонь үлдэв."},
 {two:true,story:"Бэлчээрт 126 хонь, 94 ямаа байв. Дараа нь 50 мал хашаанд орлоо. Бэлчээрт хэдэн мал үлдэв?",q1:"Эхлээд: бэлчээрт нийт хэдэн мал байв?",r1:220,h1:"126 + 94 гэж бод.",q2:"Одоо: бэлчээрт хэдэн мал үлдэв?",r2:170,h2:"Нийт малаас хашаанд орсон малыг хас.",know:"126 хонь, 94 ямаа. 50 мал хашаанд орсон.",ask:"Бэлчээрт үлдсэн мал.",s1:"126 + 94 = 220.",s2:"220 − 50 = 170.",res:"Бэлчээрт 170 мал үлдэв."},
 {two:true,story:"Ээж 6 хүүхдэд тус бүр 5 боов өгөв. Тавган дээр 8 боов үлдэв. Анх хэдэн боов байсан бэ?",q1:"Эхлээд: хүүхдүүд нийт хэдэн боов авсан бэ?",r1:30,h1:"6 хүүхэд, тус бүр 5. 6 × 5 гэж бод.",q2:"Одоо: анх хэдэн боов байсан бэ?",r2:38,h2:"Хүүхдүүдийн авсан боов дээр үлдсэнийг нэм.",know:"6 хүүхэд, тус бүр 5 боов. 8 боов үлдсэн.",ask:"Анх байсан боов.",s1:"6 × 5 = 30.",s2:"30 + 8 = 38.",res:"Анх 38 боов байсан."},
 {two:true,story:"Аав 3 уяанд тус бүр 8 морь уяв. Дараа нь 5 морийг бэлчээрт тавив. Уяанд хэдэн морь үлдэв?",q1:"Эхлээд: уяанд нийт хэдэн морь байв?",r1:24,h1:"3 уяа, тус бүр 8. 3 × 8 гэж бод.",q2:"Одоо: уяанд хэдэн морь үлдэв?",r2:19,h2:"Нийт мориноос тавьсан морийг хас.",know:"3 уяа, тус бүр 8 морь. 5 морийг тавив.",ask:"Уяанд үлдсэн морь.",s1:"3 × 8 = 24.",s2:"24 − 5 = 19.",res:"Уяанд 19 морь үлдэв."},
 {two:true,story:"Сумын төвийн дэлгүүрээс 300 төгрөгийн талх, 250 төгрөгийн сүү авав. 1000 төгрөг өгвөл хэдэн төгрөг хариулт авах вэ?",q1:"Эхлээд: нийт хэдэн төгрөгийн юм авсан бэ?",r1:550,h1:"300 + 250 гэж бод.",q2:"Одоо: хэдэн төгрөг хариулт авах вэ?",r2:450,h2:"1000 − 550 = ? гэж бод.",know:"Талх 300, сүү 250 төгрөг. 1000 төгрөг өгсөн.",ask:"Хариулт мөнгө.",s1:"300 + 250 = 550.",s2:"1000 − 550 = 450.",res:"450 төгрөг хариулт авна."}
];
function T(id,icon,title,color,intro,ex,items,n){return {id:id,icon:icon,title:title,color:color,intro:intro,example:ex,items:items,n:n||6};}
var G3_MATH=[
 T("g3_add","➕","Баганаар нэмэх","blue","Нэгжээс эхэлнэ. 10 болбол дээд оронд 1 нэмнэ.",function(){return mkColAdd(358,276);},function(){return pairsItems([[247,135],[368,254],[459,326],[176,548],[605,287],[389,413]],mkColAdd);}),
 T("g3_sub","➖","Баганаар хасах","pink","Нэгжээс эхэлнэ. Дээд тоо бага бол дээд орноос 1 зээлнэ.",function(){return mkColSub(532,278);},function(){return pairsItems([[645,318],[724,356],[813,465],[952,437],[681,293],[570,234]],mkColSub);}),
 T("g3_div","➗","Үржих ба хуваах","green","Хуваах бол үржихийн эсрэг үйлдэл: 4 × 6 = 24, тэгвэл 24 ÷ 4 = 6.",function(){return mkDiv(G3_DIV[0]);},function(){return G3_DIV.slice(1).map(mkDiv);}),
 T("g3_word","🐑","Бодлого","yellow","Нэг эсвэл хоёр алхамтай бодлого. Эхлээд юу мэдэгдэж байгааг ол.",function(){return mkWord3(G3_WP[0]);},function(){return G3_WP.slice(1).map(mkWord3);})
];
function g3Math(){g2TopicMenu(G3_MATH,"Тоо бодох","🔢",home3);}

/* ---------- g. Хэмжих ---------- */
function clockSvg(hh,mm){
 var s='<svg class="clock" viewBox="0 0 200 200" width="200" height="200" font-family="Arial,sans-serif"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#12478F" stroke-width="6"/>',i,a;
 for(i=0;i<60;i++){a=i*6*Math.PI/180;var r1=i%5===0?80:85;s+='<line x1="'+(100+r1*Math.sin(a)).toFixed(1)+'" y1="'+(100-r1*Math.cos(a)).toFixed(1)+'" x2="'+(100+89*Math.sin(a)).toFixed(1)+'" y2="'+(100-89*Math.cos(a)).toFixed(1)+'" stroke="#8a94a8" stroke-width="'+(i%5===0?3:1)+'"/>';}
 for(i=1;i<=12;i++){a=i*30*Math.PI/180;s+='<text x="'+(100+66*Math.sin(a)).toFixed(1)+'" y="'+(100-66*Math.cos(a)+7).toFixed(1)+'" font-size="20" font-weight="800" text-anchor="middle" fill="#1F2A44">'+i+'</text>';}
 var ha=((hh%12)+mm/60)*30*Math.PI/180,ma=mm*6*Math.PI/180;
 s+='<line x1="100" y1="100" x2="'+(100+44*Math.sin(ha)).toFixed(1)+'" y2="'+(100-44*Math.cos(ha)).toFixed(1)+'" stroke="#E0608F" stroke-width="9" stroke-linecap="round"/>';
 s+='<line x1="100" y1="100" x2="'+(100+72*Math.sin(ma)).toFixed(1)+'" y2="'+(100-72*Math.cos(ma)).toFixed(1)+'" stroke="#3B82F6" stroke-width="5" stroke-linecap="round"/>';
 return s+'<circle cx="100" cy="100" r="7" fill="#1F2A44"/></svg>';
}
function tstr(hh,mm){return hh+":"+(mm<10?"0":"")+mm;}
function mkClock(hh,mm){
 var ans=tstr(hh,mm),c=[tstr(hh===12?1:hh+1,mm),tstr(hh===1?12:hh-1,mm)];
 if(mm!==0&&mm/5<=12&&mm/5>=1){var sw=mm/5,mm2=(hh%12)*5;if(sw>=1&&sw<=12&&mm2<60)c.unshift(tstr(sw,mm2));}
 var u=[];c.forEach(function(x){if(x!==ans&&u.indexOf(x)<0)u.push(x);});
 var cnt=[],i;for(i=1;i<=mm/5;i++)cnt.push(i*5);
 return {vis:clockSvg(hh,mm),stages:[{q:"Цаг хэд болж байна?",txt:true,opts:mkOpts([ans].concat(u.slice(0,2))),ans:ans,hint:"Богино (ягаан) зүү — цаг. Урт (хөх) зүү — минут. Урт зүүг таваар тоол: 5, 10, 15 ..."}],
  steps:[{t:"Богино ягаан зүү цагийг заана. Энэ нь "+hh+(mm>0?" ба "+(hh===12?1:hh+1)+" хоёрын хооронд":" дээр")+" байна. Тэгэхээр "+hh+" цаг.",v:clockSvg(hh,mm)},
   {t:"Урт хөх зүү минутыг заана. "+(mm===0?"12 дээр байвал 0 минут.":"Таваар тоолъё: "+cnt.join(", ")+". Тэгэхээр "+mm+" минут."),v:clockSvg(hh,mm)},
   {t:"Хариу: "+ans+" ("+hh+" цаг "+mm+" минут) ✅",v:clockSvg(hh,mm)}]};
}
function noteHtml(list){return '<span class="notes">'+list.map(function(v){return '<span class="note n'+v+'">'+v+' ₮</span>';}).join("")+'</span>';}
function mkMoneySum(list,story){var s=list.reduce(function(x,y){return x+y;},0);
 return {story:story||"Энд нийт хэдэн төгрөг байна?",vis:noteHtml(list),stages:[{q:"Нийт хэд вэ?",opts:opts1000(s),ans:s,hint:"Том дэвсгэртээс эхэлж нэм."}],
  steps:[{t:"Том дэвсгэртээс эхэлнэ: "+list.join(" + ")+"."},{t:"Алхам алхмаар нэмье: "+list.map(function(_,i){return list.slice(0,i+1).reduce(function(x,y){return x+y;},0);}).join(" → ")+"."},{t:"Нийт: "+s+" төгрөг ✅"}]};}
function mkChange(item,price,paid){var ch=paid-price,step1=Math.ceil(price/100)*100,ad1=step1-price;
 return {story:"Сумын төвийн дэлгүүрт "+item+" "+price+" төгрөг. Чи "+paid+" төгрөг өгөв. Хэдэн төгрөг хариулт авах вэ?",vis:noteHtml([paid]),stages:[{q:"Хариулт хэд вэ?",opts:opts1000(ch),ans:ch,hint:paid+" − "+price+" = ? гэж бод. Эсвэл "+price+" дээр хэд нэмбэл "+paid+" болох вэ?"}],
  steps:(ad1>0?[{t:price+" дээр "+ad1+" нэмбэл "+step1+" болно."}]:[]).concat([{t:step1+" дээр "+(paid-step1)+" нэмбэл "+paid+" болно."},{t:(ad1>0?ad1+" + "+(paid-step1)+" = "+ch+". ":"")+"Хариулт "+ch+" төгрөг ✅"}])};}
function mkLen(q,ans,unit,others,hint,steps){return {eq:q,stages:[{q:"Хариу хэд вэ?",txt:true,opts:shuffle([ans].concat(others)).map(function(x){return {v:x,l:x+" "+unit};}),ans:ans,hint:hint}],steps:steps};}
function mkEst(q,optsL,ans,hint,steps){return {story:q,stages:[{q:"Аль нь тохирох вэ?",txt:true,opts:mkOpts(optsL),ans:ans,hint:hint}],steps:steps};}
var G3_MEAS=[
 T("m_clock","🕒","Цаг","blue","Богино зүү — цаг, урт зүү — минут.",function(){return mkClock(4,30);},function(){return [mkClock(3,0),mkClock(6,30),mkClock(9,15),mkClock(2,20),mkClock(10,45)];},5),
 T("m_money","💵","Мөнгө","green","Төгрөгийг том дэвсгэртээс эхэлж тоолно. Хариулт = өгсөн мөнгө − үнэ.",function(){return mkChange("ааруул",450,1000);},function(){return [mkMoneySum([500,100,100,50,10]),mkMoneySum([100,100,50,20,5,1]),mkChange("сүү",650,1000),mkChange("талх",800,1000),{story:"Чихэр 120 төгрөг, ааруул 300 төгрөг. Хоёуланг нь авбал хэдэн төгрөг вэ?",stages:[{q:"Нийт хэд вэ?",opts:opts1000(420),ans:420,hint:"120 + 300 гэж бод. Зуутыг зууттай нэм."}],steps:[{t:"Үнийг нэмнэ: 120 + 300."},{t:"Зуут: 1 + 3 = 4. Аравт: 2. Нэгж: 0."},{t:"Нийт 420 төгрөг ✅"}]}];},5),
 T("m_len","📏","Урт","pink","1 м = 100 см. Метр бүрт 100 сантиметр.",function(){return {eq:"1 м 25 см = ? см",steps:[{t:"1 м = 100 см."},{t:"100 см + 25 см = 125 см."},{t:"Хариу: 1 м 25 см = 125 см ✅"}]};},
  function(){return [
   mkLen("2 м = ? см",200,"см",[20,2],"1 м = 100 см. 2 м бол 100 + 100.",[{t:"1 м = 100 см."},{t:"2 м = 100 см + 100 см."},{t:"Хариу: 200 см ✅"}]),
   mkLen("300 см = ? м",3,"м",[30,300],"100 см = 1 м. 300 см дотор хэдэн 100 байна?",[{t:"100 см = 1 м."},{t:"300 = 100 + 100 + 100. Гурван удаа 100."},{t:"Хариу: 3 м ✅"}]),
   mkLen("1 м 40 см = ? см",140,"см",[104,41],"1 м = 100 см. Дээр нь 40 см нэм.",[{t:"1 м = 100 см."},{t:"100 + 40 = 140."},{t:"Хариу: 140 см ✅"}]),
   mkEst("Тэмээний өндөр ойролцоогоор хэд вэ?",["2 м","2 см","20 м"],"2 м","Тэмээ том хүнээс өндөр. Хүний өндөр 1–2 метр орчим.",[{t:"Тэмээ том амьтан, хүнээс өндөр."},{t:"2 см бол хурууны өндөр. 20 м бол байшингаас өндөр."},{t:"Хариу: 2 м ✅"}]),
   mkEst("Шагайн урт ойролцоогоор хэд вэ?",["3 см","3 м","30 м"],"3 см","Шагай алган дээр багтана. Хуруу чинь хэдэн см вэ?",[{t:"Шагай жижиг, алган дээр багтана."},{t:"3 м бол гэрээс том. 30 м бол бүр том."},{t:"Хариу: 3 см ✅"}])];},5)
];
function g3Meas(){g2TopicMenu(G3_MEAS,"Хэмжих","📐",home3);}

/* ---------- h. Даалгавар ---------- */
var G3_HW=[
 T("h3_add","➕","Баганаар нэмэх","blue","Нэгжээс эхэлж, санах тоогоо мартахгүй!",function(){return mkColAdd(467,285);},function(){return pairsItems([[128,356],[237,495],[514,279],[346,385],[658,173],[429,394]],mkColAdd);}),
 T("h3_sub","➖","Баганаар хасах","pink","Нэгжээс эхэлж, хэрэгтэй бол зээлнэ.",function(){return mkColSub(743,458);},function(){return pairsItems([[462,135],[831,276],[625,349],[750,183],[916,528],[583,247]],mkColSub);}),
 T("h3_div","➗","Хуваах бодлого","green","Хуваахдаа хүрдээ санана: 5 × ? = 30.",function(){return mkDiv(G3_DIV_HW[0]);},function(){return G3_DIV_HW.slice(1).map(mkDiv);}),
 T("h3_read","📖","Уншиж ойлгох","purple","Асуултаа уншина, түлхүүр үгээ олно, тэр үгтэй өгүүлбэрийг эхээс хайна.",function(){
   var t=G3_TEXT_HW;return {vis:textHtml(t,null),steps:[{t:"Асуултаа уншина: «Тэмээ хэдэн бөхтэй вэ?»",v:textHtml(t,null)},{t:"Түлхүүр үгээ олно: «бөх».",v:textHtml(t,null)},{t:"«бөх» гэсэн үгтэй өгүүлбэрийг эхээс хайна.",v:textHtml(t,[1])},{t:"«Тэмээ хоёр бөхтэй.» Хариу: хоёр ✅",v:textHtml(t,[1])}]};},
  function(){return readItems(G3_TEXT_HW);},5)
];
function g3Hw(){g2TopicMenu(G3_HW,"Даалгавар","🎒",home3);}

/* ---------- f. Хүрд (3-р анги) ---------- */
MT_INFO[6]={place:"гэр",animal:"хүн",em:"🧑",color:"blue"};
MT_INFO[7]={place:"хот",animal:"хонь",em:"🐑",color:"green"};
MT_INFO[8]={place:"бэлчээр",animal:"адуу",em:"🐎",color:"pink"};
MT_INFO[9]={place:"хашаа",animal:"ямаа",em:"🐐",color:"orange"};
MT_WORDS[6]=[{story:"5 гэр байна. Гэр бүрт 6 хүн байна. Бүгд хэдэн хүн вэ?",a:5,b:6},{story:"4 хашаа байна. Хашаа бүрт 6 хурга байна. Бүгд хэдэн хурга вэ?",a:4,b:6}];
MT_WORDS[7]=[{story:"3 айл байна. Айл бүр 7 тэмээтэй. Бүгд хэдэн тэмээ вэ?",a:3,b:7},{story:"Долоо хоногт 7 өдөр байдаг. 4 долоо хоногт хэдэн өдөр вэ?",a:4,b:7}];
MT_WORDS[8]=[{story:"6 уяа байна. Уяа бүрт 8 морь байна. Бүгд хэдэн морь вэ?",a:6,b:8},{story:"5 хүүхэд байна. Хүүхэд бүр 8 шагайтай. Бүгд хэдэн шагай вэ?",a:5,b:8}];
MT_WORDS[9]=[{story:"4 хот байна. Хот бүрт 9 ямаа байна. Бүгд хэдэн ямаа вэ?",a:4,b:9},{story:"3 хүүхэд байна. Хүүхэд бүр 9 шагайтай. Бүгд хэдэн шагай вэ?",a:3,b:9}];
var MT_G2={nums:[2,3,4,5,10],all:[2,3,4,5,10],back:function(){home2();},mixAll:false};
var MT_G3={nums:[6,7,8,9],review:[2,3,4,5,10],all:[2,3,4,5,6,7,8,9,10],back:function(){home3();},mixAll:true};
var mtCtx=MT_G2;
function mtNums(){return mtCtx.nums.concat(mtCtx.review||[]);}
function mtExtraTricks(n){
 var s=[];
 if(n===6)s.push({t:"×6 = ×5 дээр нэг бүлэг нэмнэ. 6 × 7 = 5 × 7 + 7 = 35 + 7 = 42.",v:'<span class="hw-eq">6×7 = 35 + 7 = 42</span>'},{t:"6 × 4 = 5 × 4 + 4 = 20 + 4 = 24.",v:'<span class="hw-eq">6×4 = 20 + 4 = 24</span>'},{t:"«6» гэсэн тоог тэгш тоогоор үржүүлэхэд сүүлийн цифр нь тэр тоотой адил: 6 × 2 = 12, 6 × 4 = 24, 6 × 6 = 36, 6 × 8 = 48.",v:'<span class="hw-eq">6×8 = 48</span>'});
 if(n===7)s.push({t:"×7 = ×5 ба ×2 нийлбэр. 7 × 6 = 5 × 6 + 2 × 6 = 30 + 12 = 42.",v:'<span class="hw-eq">7×6 = 30 + 12 = 42</span>'},{t:"7 × 8 = 5 × 8 + 2 × 8 = 40 + 16 = 56.",v:'<span class="hw-eq">7×8 = 40 + 16 = 56</span>'});
 if(n===8)s.push({t:"×8: эхлээд ×4 хариуг ол, дараа нь давхарла. 8 × 6: 4 × 6 = 24, 24 + 24 = 48.",v:'<span class="hw-eq">8×6 = 24 + 24 = 48</span>'},{t:"Эсвэл 3 удаа давхарла: 7 → 14 → 28 → 56. Тэгэхээр 8 × 7 = 56.",v:'<span class="hw-eq">7→14→28→56</span>'});
 if(n===9)s.push({t:"Хурууны арга: 10 хуруугаа дэлгэ. 9 × 4 бол зүүн талаас дөрөв дэх хуруугаа нугална.",v:'<span class="hands">☝️☝️☝️✊☝️☝️☝️☝️☝️☝️</span>'},{t:"Нугалсан хурууны зүүн талд 3 хуруу (аравт), баруун талд 6 хуруу (нэгж). 9 × 4 = 36.",v:'<span class="hands">☝️☝️☝️ ✊ ☝️☝️☝️☝️☝️☝️</span><span class="hw-eq">3 | 6 → 36</span>'},{t:"Цифрүүдийн нийлбэр 9: 18 → 1 + 8 = 9, 27 → 2 + 7 = 9, 36 → 3 + 6 = 9.",v:'<span class="hw-eq">45 → 4 + 5 = 9</span>'},{t:"Өөр арга: 9 × 6 = 10 × 6 − 6 = 60 − 6 = 54.",v:'<span class="hw-eq">9×6 = 60 − 6 = 54</span>'});
 return s;
}
function mtNewStep(n){var s=[];
 if(n>=6&&n<=9){var nw=[],m;for(m=n;m<=9;m++)nw.push(n+" × "+m);s.push({t:"Жинхэнэ шинэ нь ердөө: "+nw.join(", ")+". Бусдыг нь сэлгээд өмнөх хүрднээсээ мэднэ! 🎉",v:'<span class="hw-eq">'+nw.length+' шинэ</span>'});}
 return s;
}


var G4_DICT=[
  {
    "title": "Байгаль дэлхий",
    "icon": "🌳",
    "prefix": "g4-nature-",
    "words": [
      "Хаврын урь орж, уулын энгэрийн цас хайлав. Жижиг горхи хоржигнон урсаж, нугын өвс цухуйлаа. Нүүдлийн шувууд дулаан орноосоо эргэн ирж, үүрээ засаж эхлэв.",
      "Зуны өглөө нар уулын цаанаас мандав. Шүүдэр буусан өвс мөнгөн сувд шиг гялалзана. Хүүхдүүд цэвэр агаарт алхаж, цэцэг навчийг гэмтээлгүй байгалийн сайхныг сонирхов.",
      "Намрын сэрүүн салхинд модны навч шарлан унажээ. Тариаланчид ургацаа хурааж, өвлийн бэлтгэлээ базаав. Сүрэг шувуу тэнгэрт цувран нисэх нь улирал солигдож байгааг илтгэнэ.",
      "Өвлийн шөнө цасан ширхэг будран орлоо. Өглөө болоход хашаа, гудамж цагаан өнгөөр хучигджээ. Хүүхдүүд дулаан хувцаслаж, цасан хүн хийж, хөгжилтэй сайхан тоглон өнжив.",
      "Голын ус бол амьдралын чухал эх үүсвэр юм. Бид голын эрэг дээр хог хаяж болохгүй. Усаа хайрлан хамгаалах нь хүн бүрийн эрхэм үүрэг билээ.",
      "Ойн мод хөрсийг хамгаалж, агаарыг цэвэршүүлдэг. Олон төрлийн амьтан, шувуу ойд амьдарна. Бид модны мөчир хугалахгүй, гал түймрээс сэргийлж, ойгоо хайрлан хамгаалах хэрэгтэй.",
      "Борооны дараа тэнгэрт солонго татав. Нарны гэрэл усны жижиг дуслаар нэвтрэхэд олон өнгө ялгаран харагддаг. Хүүхдүүд солонгын өнгийг нэрлэж, байгалийн үзэгдлийн учрыг багшаасаа асуулаа.",
      "Говийн нутагт хур тунадас бага ордог. Заг, бударгана зэрэг ургамал хуурай нөхцөлд ургаж чадна. Говийн эмзэг байгалийг хамгаалахын тулд бид ургамлыг үндсээр нь зулгаахгүй байх ёстой.",
      "Ууланд аялсан хүүхдүүд жим даган өгсөв. Тэд авч явсан хүнсний сав, уутаа буцаан цуглууллаа. Байгальд аялахдаа мөрдөх дүрмээ баримталж, бусдад үлгэр дуурайл үзүүлэв.",
      "Цэцэрлэгийн буланд сурагчид мод тарилаа. Тэд хөрсөө сийрүүлж, суулгацаа болгоомжтой байрлуулав. Модоо тогтмол усалж, арчлах хуваарь гаргаснаар шинэ ногоон төгөл бий болгохоор зорив."
    ]
  },
  {
    "title": "Мал, амьтан",
    "icon": "🐎",
    "prefix": "g4-animal-",
    "words": [
      "Малчин айлын хотонд хавар төл мал олширно. Хурга, ишиг эхийгээ даган майлалдана. Хүүхдүүд томчууддаа тусалж, төлийг дулаан байлгахын тулд хашаа хороог нь цэвэрлэв.",
      "Монгол адуу холын замд тэсвэртэй амьтан юм. Адуучин хүн сүргээ ажиглаж, бэлчээр усыг нь тохируулна. Унага эхийнхээ дэргэд эрхлэн давхих нь тал нутгийн сайхан үзэмж билээ.",
      "Тэмээ говийн хуурай нөхцөлд зохицон амьдардаг. Түүний бөхөнд өөх хуримтлагдана. Тэмээ өргөн тавагтай хөлөөрөө элсэн дээгүүр явж, алсын замыг туулж чаддаг онцлогтой амьтан юм.",
      "Хонь, ямаа малчин өрхийн амьдралд чухал байр эзэлдэг. Хонины ноосоор дулаан хувцас, эсгий хийдэг. Ямааны ноолуураар зөөлөн эдлэл үйлдвэрлэж, олон оронд худалдаалдаг билээ.",
      "Тарвага зуны турш идэш тэжээлээ олж, өөхөө зузаатгана. Хүйтний улиралд ичээндээ ордог. Зэрлэг амьтныг тайван байлгаж, нүхэнд нь ойртохгүй байх нь байгаль хамгаалах нэг арга юм.",
      "Болжмор сургуулийн хашаанд жиргэн суулаа. Сурагчид шувууг үргээхгүйгээр алсаас ажиглав. Тэд шувуудын хөдөлгөөн, дуу авиа, хоол тэжээлийн талаар тэмдэглэл хөтөлж, хичээл дээрээ ярилцжээ.",
      "Зөгий цэцгийн бал цуглуулахдаа ургамлын тоос хүртэхэд тусалдаг. Зөгийн сүрэг үүрэндээ зохион байгуулалттай ажиллана. Бид цэцэгт ургамлыг хамгаалснаар олон төрлийн шавжид амьдрах орчин бүрдүүлдэг.",
      "Хэрэм модны мөчир дамжин шаламгай харайна. Намар самар болон бусад идэш тэжээлээ нөөцөлдөг. Ойн амьтдыг ажиглахдаа дуу чимээ гаргалгүй, амьдрах орчныг нь эвдэхгүй байх хэрэгтэй.",
      "Нохой хүний үнэнч нөхөр байж чаддаг. Гэрийн тэжээвэр амьтанд цэвэр ус, тохиромжтой хоол, дулаан орон байр шаардлагатай. Эзэн нь амьтнаа тогтмол асарч, эрүүл мэндэд нь анхаарна.",
      "Нуурын эрэгт хун шувуу тайван хөвж байлаа. Аялагчид тэднийг дурангаар ажиглав. Шувууны амьдрах орчныг хамгаалахын тулд нуурын усанд хог хаяхгүй, эргийг цэвэр байлгах ёстой."
    ]
  },
  {
    "title": "Эх орон, ёс заншил",
    "icon": "🇲🇳",
    "prefix": "g4-heritage-",
    "words": [
      "Монгол орон уудам тал, өндөр уул, өргөн говьтой. Нутаг бүр өөрийн өвөрмөц байгаль, уламжлалтай. Бид эх орныхоо түүх, соёлыг судалж, байгалийн баялгийг хайрлан хамгаалах учиртай.",
      "Цагаан сарын өглөө хүүхдүүд гоёлын дээлээ өмсөв. Тэд ахмад настнуудтайгаа хүндэтгэн золгож, ерөөл сонслоо. Энэ баяр нь төрөл саднаа хүндлэх, эв нэгдлээ бататгах сайхан уламжлал юм.",
      "Үндэсний их баяр наадмаар бөх барилдаж, морь уралдуулж, сур харвана. Хүмүүс баярын талбайд цуглан, тамирчдаа дэмждэг. Хүүхдүүд үндэсний өв соёлоороо бахархаж, уламжлалаа танин мэднэ.",
      "Монгол гэрийн хана, унь, тооно нь эвхэж угсрахад тохиромжтой. Нүүдэлчин ард түмэн гэрээ улирлын аясаар нүүлгэн барьдаг. Монгол гэр бол олон үеийн ухааныг шингээсэн сууц юм.",
      "Морин хуурын аялгуу тал нутгийг санагдуулна. Хуурч хүн ая эгшгээрээ баяр хөөр, ухаарал төрүүлдэг. Хүүхдүүд үндэсний хөгжмийн зэмсгээ таньж, өв уламжлалаа сурах нь чухал билээ.",
      "Монголчууд зочдоо хүндэтгэн цай, идээгээр дайлдаг уламжлалтай. Ахмад хүний үгийг анхааралтай сонсож, мэндлэхдээ эелдэг хандана. Ийм ёс заншил нь хүмүүсийн харилцааг улам сайхан болгодог.",
      "Төрийн далбаа бол улсын тусгаар тогтнолын бэлгэдэл юм. Сурагчид хичээл дээрээ далбааны өнгө, соёмбын утгыг судлав. Тэд эх орныхоо бэлгэдлийг хүндэтгэн дээдлэх учрыг ойлгож авлаа.",
      "Өвөө бага насныхаа тухай ач нартаа ярьж өглөө. Тэрээр нутгийнхаа уул усны нэр, эртний домгийг сайн мэддэг байв. Хүүхдүүд өвөөгийн яриаг сонсож, сонирхсон зүйлээ асуув.",
      "Монгол бичиг нь бидний соёлын үнэт өв билээ. Сурагчид багшийнхаа заавраар үсэг холбон бичиж сурлаа. Өдөр бүр хичээнгүйлэн давтвал бичгийн чадвар нь улам сайжрах болно.",
      "Нутгийн музейд эртний эдлэл, уламжлалт хувцас дэлгэжээ. Сурагчид үзмэр бүрийн тайлбарыг анхааралтай уншив. Түүхийн дурсгалыг хамгаалах нь өнгөрсөн үеийн мэдлэгийг ирээдүйд уламжлуулах чухал ажил юм."
    ]
  },
  {
    "title": "Сургууль, эрдэм мэдлэг",
    "icon": "📚",
    "prefix": "g4-school-",
    "words": [
      "Номын сангийн тавиур дээр олон сонирхолтой ном өржээ. Сурагчид унших номоо сонгож, тэмдэглэл хөтлөв. Өдөр бүр ном унших нь үгийн баялаг болон сэтгэн бодох чадварыг хөгжүүлдэг.",
      "Багш ургамлын өсөлтийг ажиглах даалгавар өглөө. Хүүхдүүд үр суулгаж, усалсан өдрөө тэмдэглэв. Хэд хоногийн дараа жижиг соёо гарч, тэд туршилтынхаа үр дүнг баяртайгаар танилцуулав.",
      "Математикийн хичээл дээр сурагчид бодлогыг өөр өөр аргаар боджээ. Тэд хариугаа харьцуулж, алдаагаа хамтдаа засав. Бодлогын учрыг ойлгож сурах нь зөв хариу олохоос дутахгүй чухал юм.",
      "Дөлгөөн өглөө хичээлийн хэрэгслээ шалгаж, цүнхээ бэлдэв. Тэр даалгавраа хугацаанд нь хийж, маргаашийн хичээлдээ бэлтгэдэг. Ийм дадалтай болсноор сурагч цаг хугацаагаа зөв зохицуулж сурна.",
      "Зургийн хичээлээр хүүхдүүд намрын байгаль зурлаа. Зарим нь уулын өнгийг, зарим нь модны навчийг дүрслэв. Багш сурагч бүрийн бүтээлийг сонирхож, өөрийн санаагаа чөлөөтэй илэрхийлэхийг дэмжив.",
      "Сургуулийн хашаанд спортын өдөрлөг зохион байгуулав. Хүүхдүүд буухиа гүйлтэд оролцож, багийн гишүүдээ урамшуулав. Тэмцээний дүрмийг баримталж, бусдыг хүндлэх нь ялалт байгуулахаас гадна чухал ач холбогдолтой.",
      "Сурагчид газрын зураг дээр аймаг, хотуудыг олов. Тэд уул, гол, нуурын тэмдэглэгээг ялган сурчээ. Газрын зураг уншиж сурах нь орон зайг төсөөлөхөд ихээхэн тус болдог.",
      "Хичээлийн завсарлагаанаар хүүхдүүд ангиа агааржуулж, ширээгээ цэгцлэв. Цэвэр орчинд суралцахад анхаарал төвлөрөхөд дөхөм байдаг. Хүн бүр өөрийн хэрэглэсэн зүйлээ байранд нь тавих хэрэгтэй.",
      "Сурагчид цахим орчинд мэдээлэл хайхдаа эх сурвалжийг шалгаж сурлаа. Танихгүй хүнд хувийн мэдээллээ өгөхгүй байхыг багш сануулав. Цахим хэрэгслийг зөв ашиглавал суралцахад олон боломж нээгдэнэ.",
      "Ангийн хүүхдүүд уншсан зохиолынхоо тухай ярилцав. Тэд гол дүрийн үйлдлийг тайлбарлаж, өөр өөрийн санааг хэллээ. Бусдын үзэл бодлыг сонсох нь зохиолын утгыг илүү гүнзгий ойлгоход тусалдаг."
    ]
  },
  {
    "title": "Хүмүүжил, нөхөрлөл",
    "icon": "🤝",
    "prefix": "g4-friendship-",
    "words": [
      "Ананд найзынхаа унасан харандааг авч өглөө. Найз нь түүнд баярлаж, талархлаа илэрхийлэв. Өдөр тутмын ийм жижиг тусламж хүмүүсийн хооронд итгэлцэл, нөхөрлөлийг бий болгодог юм.",
      "Хоёр найз тоглоомын дүрмийн талаар санал зөрөв. Тэд бие биеийнхээ үгийг тайван сонсож, хамтдаа шийдэл оллоо. Маргааныг эвээр зохицуулах нь нөхөрлөлөө хадгалах сайн арга билээ.",
      "Саруул автобусанд ахмад настанд суудлаа тавьж өгөв. Буурал түүнд талархан инээмсэглэлээ. Бусдад эелдэг хандаж, хэрэгтэй үед нь туслах нь сайн хүмүүжлийн нэг илрэл юм.",
      "Хүүхдүүд ангийнхаа номыг хамтран цэгцэлжээ. Нэг нь номын хавтсыг засаж, нөгөө нь тавиураа арчив. Ажлаа зөв хуваарилан, эвтэй ажилласнаар тэд даалгавраа хурдан дуусгалаа.",
      "Билгүүн алдаа гаргаснаа багшдаа үнэнээр хэлэв. Тэр алдаагаа засаж, дахин давтахгүй байхыг хичээлээ. Үнэнч шударга зан нь бусдын итгэлийг хүлээхэд чухал нөлөө үзүүлдэг.",
      "Ангид шинэ сурагч ирлээ. Хүүхдүүд түүнтэй танилцаж, сургуулийнхаа номын санг үзүүлэв. Шинэ найзаа тоглоомдоо урьж, хамт олонд дасахад нь тусалсан нь сайхан сэтгэгдэл төрүүлжээ.",
      "Номин өдөр бүр дүүдээ үлгэр уншиж өгдөг. Дүү нь үлгэрийн баатруудын тухай олон асуулт асууна. Номин асуулт бүрд тэвчээртэй хариулж, дүүгийнхээ сонирхлыг дэмждэг байлаа.",
      "Сурагчид хашаандаа тарьсан цэцгийг ээлжлэн услав. Нэг хүүхэд үүргээ мартахад найзууд нь эелдгээр сануулжээ. Хүлээсэн үүргээ биелүүлэх нь хамтын ажлыг амжилттай хэрэгжүүлэхэд чухал юм.",
      "Тэмцээнд оролцсон найз нь хүссэн байраа эзэлж чадсангүй. Хүүхдүүд түүний хичээл зүтгэлийг үнэлж, дахин оролцохыг урамшуулав. Жинхэнэ нөхөрлөл баяртай болон бэрх үед адилхан үнэ цэнтэй байдаг.",
      "Гэр бүлийнхэн оройн хоолоо хамтдаа бэлтгэлээ. Хүүхдүүд ширээ засаж, аяга тавгаа хураав. Гэрийн ажилд хүн бүр хувь нэмрээ оруулснаар бусдыг хүндлэх, хариуцлагатай байх дадал хэвшинэ."
    ]
  }
];
var g4DictBest=load("bn4_dict",{});
function g4Dict(){
 var btns=G4_DICT.map(function(s,i){var best=g4DictBest[i]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[(i+1)%6],onclick:function(){g4DictSet(i);}},[h("span",{},[s.icon+" "+s.title]),h("span",{class:"hw-badge"},["⭐ "+best+" / "+s.words.length])]);});
 mount([top(true),h("h2",{class:"screen-title"},["✏️ 4-р ангийн цээж бичиг"]),h("p",{class:"sub"},["Өгүүлбэрийг сонсоод бичээрэй. Хүссэн үедээ түр зогсоож, дахин сонсоорой."]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home4)]);
}
function g4DictSet(si){
 var set=G4_DICT[si],W={i:0,val:"",tries:0,ops:null,solved:false,helped:false,show:false,good:0,msg:""};
 function draw(){
  g2StopSpeech();
  if(W.i>=set.words.length)return end();
  var word=set.words[W.i],long=true;
  var kids=[h("div",{class:"counter"},["Даалгавар "+(W.i+1)+" / "+set.words.length])];
  kids.push(h("div",{class:"msg"},[long?"Өгүүлбэрийг сонсоод бичээрэй. Дуусмагц Шалгах товч эсвэл Enter дарна.":"Том хүн уншиж өгнө эсвэл 🔊 товчийг дарж сонсоорой."]));
  var audioFile=set.prefix+String(W.i+1).padStart(2,"0")+".mp3";
  var audio=new Audio("./"+encodeURIComponent(audioFile));
  audio.preload="none";
  var status=h("div",{class:"msg",role:"status","aria-live":"polite"},["🎧 Сонсоход бэлэн"]);
  var playBtn=btn("ctrl primary","▶ Эхлүүлэх",function(){if(!audio.paused&&!audio.ended){audio.pause();status.textContent="Түр зогссон";playBtn.textContent="▶ Үргэлжлүүлэх";}else{playAudio(false);}});
  function playAudio(restart){
   if(g2ActiveAudio&&g2ActiveAudio!==audio)g2StopSpeech();
   g2ActiveAudio=audio;
   if(restart)audio.currentTime=0;
   audio.play().catch(function(){status.textContent="Аудио тоглуулах боломжгүй байна. Интернэтээ шалгаад дахин оролдоорой.";});
  }
  audio.addEventListener("playing",function(){status.textContent="🔊 Уншиж байна…";playBtn.textContent="⏸ Түр зогсоох";});
  audio.addEventListener("ended",function(){status.textContent="✅ Уншлага дууслаа";playBtn.textContent="▶ Эхлүүлэх";});
  audio.addEventListener("error",function(){status.textContent="Аудио олдсонгүй. Том хүн уншиж өгч болно.";});
  kids.push(h("div",{class:"ctrls",style:"display:flex;flex-wrap:wrap;gap:8px"},[
   playBtn,
   
   
   btn("ctrl","🔁 Дахин сонсох",function(){playAudio(true);})
  ]),status);
  var inp=h(long?"textarea":"input",{class:"dict-in",id:"dictIn",type:"text",rows:"7",autocomplete:"off",autocapitalize:"off",autocorrect:"off",spellcheck:"false",lang:"mn","aria-label":"Цээж бичих хэсэг",placeholder:"Энд бич ✏️"});
  inp.value=W.val;if(W.solved)inp.disabled=true;
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();check();}});
  if(W.solved){kids.push(h("div",{class:"feedback fb-ok",role:"status"},[W.msg]));
   kids.push(btn("ctrl primary",W.i===set.words.length-1?"Дуусгах 🏁":"Дараагийнх ▶",function(){W.i++;W.val="";W.tries=0;W.ops=null;W.solved=false;W.helped=false;W.show=false;W.msg="";draw();}));}
  kids.push(inp);
  if(W.ops&&!W.solved)kids.push(dictResult(W.ops));
  if(W.msg&&!W.solved)kids.push(h("div",{class:"feedback "+(W.solved?"fb-ok":"fb-no")+" pop"},[W.msg]));
  if(W.tries>=3&&!W.solved&&!W.show)kids.push(btn("ctrl","💡 Зөвийг харах",function(){W.val=cur();W.show=true;W.helped=true;W.msg="Зөв бичлэгийг анхааралтай хараад, өөрөө дахин бичээрэй. 💪";draw();}));
  if(W.show&&!W.solved)kids.push(h("div",{class:"parent-box"},[h("span",{class:"pb-note"},["Зөв бичлэгийг хамт харъя:"]),h("span",{class:"pb-word"},[word])]));
  if(!W.solved)kids.push(btn("ctrl primary","Шалгах ✅",check,"min-height:76px"));
  mount([top(true),h("h2",{class:"screen-title"},[set.icon+" "+set.title]),h("div",{class:"card"},kids),bk("◀ Бусад багц",g4Dict)]);
 }
 function cur(){var e=document.getElementById("dictIn");return e?e.value:W.val;}
 function normalizeDict(t){return t.normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").trim();}
 function check(){
  var word=set.words[W.i],got=normalizeDict(cur()),expected=normalizeDict(word);W.val=cur();
  if(!got){W.msg="Эхлээд бичээрэй 🙂";W.ops=null;draw();return;}
  W.ops=got===expected?null:dictWordDiff(expected,got);
  if(got===expected){W.solved=true;W.msg="✅ Зөв бичлээ! "+(W.helped?"Сайн байна!":"Гайхалтай! ⭐");var award=W.tries===0&&!W.helped;if(award)W.good++;draw();if(award){try{addStars(1);}catch(e){console.error(e);}}if(!W.helped){try{confetti();}catch(e){console.error(e);}}}
  else{W.tries++;W.msg=W.show?"Зөв бичлэгтэй харьцуулаад дахин засаарай. 💪":W.tries>=3?"Чи сайн хичээлээ! Хүсвэл зөв бичлэгийг харж болно.":W.tries===2?"Дахин нягтлаад засаарай. Чи чадна! 💪":"Улаанаар зурсан үгсээ засаад дахин шалгаарай. 🙂";draw();}
 }
 function end(){
  var cup=earnTrophy("dict:"+si,W.i>=set.words.length);
  g2StopSpeech();if(W.good>(g4DictBest[si]||0)){g4DictBest[si]=W.good;save("bn4_dict",g4DictBest);}
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),h("p",{},["Нэг оролдлогоор зөв бичсэн: ⭐ "+W.good+" / "+set.words.length]),h("p",{},[W.good===set.words.length?"Гайхалтай! Бүх даалгаврыг зөв бичлээ!":"Сайн байна! Дахин давтаарай."]),btn("ctrl primary","🔁 Дахин бичих",function(){g4DictSet(si);}),btn("ctrl","◀ Бусад багц",g4Dict),btn("ctrl","🏠 Нүүр",home)])]);confetti();
 }
 draw();
}



/* ================= 4-р анги ================= */
function home4(){
 save("bn_grade",4);
 mount([top(false),h("h1",{class:"title"},["Бяцхан найз 🐑"]),
  h("p",{class:"sub"},["4-р анги · Хамт сурья!"]),gateNote(),
  subjectMenu(4,[
   gb("menu-btn c-blue","📖 Уншиж ойлгох",g4Read,true),
   gb("menu-btn c-green","✏️ Цээж бичиг",g4Dict,false),
   gb("menu-btn c-green","🦌 Ан амьтан",function(){anMenu(4);},false),
   gb("menu-btn c-green","📝 Зохион бичлэг",g4Essay,false),
   gb("menu-btn c-purple","🔤 Үг зүй",g4Gram,false),
   gb("menu-btn c-pink","📏 Зөв бичих",g4Rules,false),
   gb("menu-btn c-yellow","🦉 Зүйр цэцэн үг, оньсого",g4Folk,false),
   gb("menu-btn c-orange","🔢 Тоо бодох",g4Math,true),
   gb("menu-btn c-blue","🍰 Бутархай",g4Frac,false),
   gb("menu-btn c-green","📐 Дүрс, хэмжээ",g4Geo,false),
   gb("menu-btn c-pink","⏱ Хүрд хурдны сорил",g4Speed,false),
   gb("menu-btn c-purple","🎒 Даалгавар",g4Hw,false),
   btn("ctrl","🎓 Анги солих",gradePicker)],home4)]);
}

/* ---------- a. Уншиж ойлгох ---------- */
var G4_TEXTS=[
 {id:"t1",icon:"🌨️",title:"Төөрсөн хурга",s:["Өвлийн нэгэн өдөр гэнэт цасан шуурга боллоо.","Бат аавтайгаа хамт хонио хот руу туув.","Хотондоо ирээд хониныхоо тоог тоолов.","Гэтэл нэг жижиг хурга дутуу байв.","Бат хурганы төлөө их санаа зовов.","Тэр зузаан дээлээ өмсөөд аавтайгаа хамт хайж гарав.","Салхи хүчтэй үлээж, юу ч бараг харагдахгүй байлаа.","Удалгүй жалганы ёроолоос сулхан майлах дуу сонсогдов.","Хурга цасанд хагас булагдаад даарч байв.","Бат хургаа тэвэрч, дээлийнхээ энгэрт хийв.","Гэртээ ирээд хургыг зуухны дэргэд дулаацуулав.","Аав «Чи зоригтой, бас малаа хайрладаг хүү юм» гэж магтав.","Бат маш их баярлав."],
  q:[["Хотонд юу дутуу байв?",["Нэг жижиг хурга","Нэг морь","Нэг ямаа"],[3]],
     ["Бат хургыг яаж олсон бэ?",["Сулхан майлах дуу сонсоод","Мөрийг нь дагаад","Нохой хуцаад"],[7]],
     ["Яагаад хургыг зуухны дэргэд тавьсан бэ?",["Хурга даарч байсан учраас","Хурга өлссөн учраас","Гэр харанхуй байсан учраас"],[8,10]],
     ["«Санаа зовов» гэдэг нь энд ямар утгатай вэ?",["Сэтгэл түгшив","Баярлав","Унтав"],[4]],
     ["Энэ эхийн гол санаа юу вэ?",["Зоригтой хүү малаа хайрлаж, төөрсөн хургаа олсон","Өвөл их хүйтэн байдаг","Аав хонио тоолсон"],[5,11]]]},
 {id:"t2",icon:"🐎",title:"Наадмын хурдан морь",s:["Зун бүр манай суманд Наадам болдог.","Наадмын үеэр хүүхдүүд морь уралддаг.","Энэ жил би аавынхаа хээр морийг унах болов.","Аав морио олон хоног сайн бэлтгэв.","Би өглөө бүр морио усалж, дэлийг нь самнав.","Уралдааны өдөр тэнгэр цэлмэг, нартай байлаа.","Олон морь зэрэг гарааны газраас хөдлөв.","Хээр морь минь хурдан давхиж, урагшилсаар байв.","Би мориндоо «Чадна шүү» гэж шивнэв.","Бид барианд хоёрдугаар ирлээ.","Барианд ирсний дараа би морио зөөлөн алхуулж амраав.","Морь их хөлөрсөн тул шууд ус уулгасангүй.","Аав «Морио хайрладаг хүн жинхэнэ морьтон» гэж хэлэв."],
  q:[["Хүү ямар морь унасан бэ?",["Аавынхаа хээр морь","Цагаан морь","Хар морь"],[2]],
     ["Хүү мориндоо юу гэж шивнэсэн бэ?",["«Чадна шүү»","«Зогс»","«Удаан яв»"],[8]],
     ["«Бариа» гэдэг нь энд юу вэ?",["Уралдааны төгсгөлийн газар","Морины эмээл","Морины тэжээл"],[9,10]],
     ["Яагаад морио шууд услаагүй вэ?",["Морь их хөлөрсөн байсан учраас","Ус байгаагүй учраас","Морь цадсан байсан учраас"],[11]],
     ["Энэ эхийн гол санаа юу вэ?",["Морио хайрлаж, сайн арчлах нь чухал","Наадамд олон хүн ирдэг","Тэнгэр цэлмэг байв"],[4,12]]]},
 {id:"t3",icon:"🍂",title:"Малчны дөрвөн улирал",s:["Малчин айлд улирал бүр өөр ажил байдаг.","Хавар мал төллөдөг.","Малчид хурга, ишгээ анхааралтай харж, дулаан байранд оруулдаг.","Хаврын сүүлээр ямаанаас ноолуур самнадаг.","Зун малчид зусланд нүүдэг.","Зун хонь хяргаж, ноос авдаг.","Бас гүү сааж, айраг исгэдэг.","Намар мал тарган болдог.","Малчид өвөлд зориулж өвс бэлтгэдэг.","Өвөл хүйтэн, цас ихтэй.","Малчид малаа дулаан хашаанд байлгадаг.","Тиймээс намар бэлтгэсэн өвс өвөл маш хэрэгтэй.","Малчин хүн жилийн турш хөдөлмөрлөдөг."],
  q:[["Гүү сааж, айраг исгэх нь аль улиралд вэ?",["Зун","Өвөл","Хавар"],[6]],
     ["Хавар малчид юуг анхааралтай хардаг вэ?",["Хурга, ишгээ","Өвсөө","Гэрээ"],[2]],
     ["Яагаад намар өвс бэлтгэдэг вэ?",["Өвөл малд хэрэгтэй учраас","Зун халуун учраас","Хавар мал төллөдөг учраас"],[8,11]],
     ["«Төллөдөг» гэдэг нь юу гэсэн үг вэ?",["Мал төл гаргадаг","Мал тарган болдог","Мал нүүдэг"],[1,2]],
     ["Энэ эхийн гол санаа юу вэ?",["Малчин айл улирал бүр өөр ажил хийдэг","Зун халуун байдаг","Ямаанаас ноолуур авдаг"],[0,12]]]},
 {id:"t4",icon:"🏞️",title:"Миний эх нутаг",s:["Миний эх нутаг уул, гол, тал хээртэй.","Хавар тал нутаг ногоорч, цэцэг ургадаг.","Голын ус тунгалаг, хүйтэн.","Уулын энгэрт хус, нарс ургадаг.","Ойд буга, хэрэм амьдардаг.","Тал нутагт зээр сүргээрээ гүйдэг.","Өндөр тэнгэрт бүргэд эргэлддэг.","Бид байгалиа хайрлаж, хамгаалах ёстой.","Голын эрэгт хог хаяж болохгүй.","Хог хаявал гол бохирдож, мал амьтан цэвэр усгүй болно.","Мод, цэцгийг дэмий тасдахгүй.","Би эх нутгаараа бахархдаг.","Том болоод нутгаа илүү сайхан болгоно."],
  q:[["Ойд ямар амьтад амьдардаг вэ?",["Буга, хэрэм","Зээр","Тэмээ"],[4]],
     ["Тал нутагт юу сүргээрээ гүйдэг вэ?",["Зээр","Буга","Бүргэд"],[5]],
     ["«Бахархдаг» гэдэг нь юу гэсэн үг вэ?",["Их хайрлаж, омогшдог","Айдаг","Мартдаг"],[11]],
     ["Яагаад голын эрэгт хог хаяж болохгүй вэ?",["Гол бохирдож, мал амьтан цэвэр усгүй болох учраас","Гол хөлддөг учраас","Зээр гүйдэг учраас"],[8,9]],
     ["Энэ эхийн гол санаа юу вэ?",["Эх нутаг сайхан, бид түүнийг хайрлаж хамгаалах ёстой","Ойд буга амьдардаг","Бүргэд нисдэг"],[7,11]]]},
 {id:"t5",icon:"🐏",title:"Аргаль",s:["Аргаль бол зэрлэг хонь юм.","Аргаль тугалмайтны багт багтдаг хивэгч амьтан.","Тугалмайтан гэдэг нь туурайтай амьтдыг хэлнэ.","Хивэгч амьтан идсэн хоолоо буцааж зажилдаг.","Аргалийн биеийн зүс хүрэн бор, хүрэвтэр, хэвлий нь цайвар.","Аргаль урт хөлтэй бөгөөд уул хаданд амьдардаг, Төв Азид тархсан.","Эрийг нь угалз, эмийг нь аргаль гэнэ.","Угалзын эвэр маш сүрлэг.","Аргаль Монгол Улсын Улаан номд орсон ховор амьтан.","Тиймээс бид аргалийг хамгаалж, агнахгүй байх ёстой."],
  q:[["Аргаль ямар амьтан бэ?",["Зэрлэг хонь","Зэрлэг адуу","Зэрлэг тэмээ"],[0]],
     ["«Хивэгч» гэдэг нь ямар утгатай вэ?",["Идсэн хоолоо буцааж зажилдаг амьтан","Усанд сэлдэг амьтан","Нисдэг амьтан"],[3]],
     ["Эр аргалийг юу гэж нэрлэдэг вэ?",["Угалз","Ишиг","Тугал"],[6]],
     ["Аргаль яагаад хамгаалагдсан бэ?",["Улаан номд орсон ховор амьтан учраас","Гэрийн тэжээвэр амьтан учраас","Ойд амьдардаг учраас"],[8]],
     ["Энэ эхийн гол санаа юу вэ?",["Ховор амьтан аргалийг таньж, хамгаалах хэрэгтэй","Аргаль урт хөлтэй","Угалз эвэртэй"],[8,9]]]}
];
function g4Read(){
 var btns=G4_TEXTS.map(function(t,i){var b=g2.badge["g4"+t.id]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){if(i>=2&&!hasAccess()){openPaywall();return;}g4ReadQuiz(i);}},[h("span",{},[(i>=2&&!hasAccess()?"🔒 ":"")+t.icon+" "+t.title]),h("span",{class:"hw-badge"},[(i>=2&&!hasAccess())?"🔒 Бүтэн эрх":"⭐ "+b+" / 5"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📖 Уншиж ойлгох"]),h("p",{class:"sub"},["Эхээ анхааралтай уншаад, 5 асуултад хариул!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home4)]);
}
function g4ReadQuiz(i){var t=G4_TEXTS[i];qzRun({title:t.icon+" "+t.title,items:readItems(t),back:g4Read,backLabel:"◀ Бусад эх",again:function(){g4ReadQuiz(i);},onDone:function(g){setBadge("g4"+t.id,g);return "";}});}

/* ---------- b. Зохион бичлэг ---------- */
var G4_PARTS=[{k:"a",name:"Эхлэл",icon:"🌅",need:"1–2 өгүүлбэр",min:1,max:2},{k:"b",name:"Гол хэсэг",icon:"🏔️",need:"2–4 өгүүлбэр",min:2,max:4},{k:"c",name:"Төгсгөл",icon:"🌙",need:"1–2 өгүүлбэр",min:1,max:2}];
var G4_STARTERS={a:["Миний хамгийн дуртай ...","Нэгэн өдөр ...","Манай нутагт ..."],b:["Эхлээд ...","Дараа нь ...","Гэтэл ...","Тэгээд ..."],c:["Тэр өдрөөс хойш ...","Би ... гэдгийг ойлгосон.","Энэ өдрийг би хэзээ ч мартахгүй."]};
var G4_LINKS=["эхлээд","дараа нь","тэгээд","гэвч","учир нь","эцэст нь"];
var G4_MODEL={a:["Манай хотонд хавар олон хурга төрсөн.","Тэдний нэг нь миний хамгийн дуртай цагаан хурга."],
 b:["Эхлээд би хургандаа Цагаахан гэж нэр өгсөн.","Дараа нь өдөр бүр түүнийг ногоотой газар бэлчээдэг байлаа.","Гэтэл нэг өдөр Цагаахан төөрч, би их айсан.","Удалгүй тэр жалганаас ээжийгээ дуудан майлаад гарч ирсэн."],
 c:["Тэр өдрөөс хойш би хургаа улам их хайрладаг болсон.","Малаа хайрлаж, анхаарч харах хэрэгтэй гэдгийг би ойлгосон."]};
function modelHtml(hl){return '<div class="part3">'+G4_PARTS.map(function(p){return '<div class="pblk'+(hl===p.k?" on":"")+(hl&&hl!==p.k?" dim":"")+'"><b>'+p.icon+" "+p.name+'</b><p>'+G4_MODEL[p.k].join(" ")+'</p></div>';}).join("")+'</div>';}
var G4_ESSAY=[
 {id:"e1",icon:"🐎",title:"Миний дуртай мал",q:{a:"Ямар мал чамд хамгийн их таалагддаг вэ?",b:"Тэр ямар харагддаг вэ? Чи түүнийг яаж арчилдаг вэ?",c:"Яагаад чамд таалагддаг вэ?"}},
 {id:"e2",icon:"🌨️",title:"Цасан шуургатай өдөр",q:{a:"Хэзээ, хаана болсон бэ?",b:"Юу болсон бэ? Та нар малаа яаж хамгаалсан бэ?",c:"Чи юу мэдэрсэн, юу ойлгосон бэ?"}},
 {id:"e3",icon:"🏇",title:"Наадмын өдөр",q:{a:"Наадам хаана болсон бэ?",b:"Юу үзсэн, юу сонссон бэ? Морьд яаж давхисан бэ?",c:"Яагаад энэ өдөр сайхан байсан бэ?"}},
 {id:"e4",icon:"🏞️",title:"Миний эх нутаг",q:{a:"Чиний нутаг хаана байдаг вэ?",b:"Ямар уул, гол, амьтан бий вэ?",c:"Нутгаа хайрлахын тулд юу хийх вэ?"}}
];
var E4={};
function g4Essay(){
 mount([top(true),h("h2",{class:"screen-title"},["📝 Зохион бичлэг"]),h("p",{class:"sub"},["Зохион бичлэг 3 хэсэгтэй!"]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-blue",onclick:g4EssayLearn},[h("span",{},["📘 3 хэсэг гэж юу вэ?"]),h("span",{class:"hw-badge"},["Эхлэл · Гол хэсэг · Төгсгөл"])]),
   h("button",{class:"menu-btn hw-btn c-yellow",onclick:function(){g4EssayTips(g4Essay);}},[h("span",{},["💡 Зохион бичих зөвлөмж"]),h("span",{class:"hw-badge"},["5 алхам, санаа, холбох үг"])]),
   h("button",{class:"menu-btn hw-btn c-green",onclick:g4EssayTopics},[h("span",{},["✍️ Бичих"]),h("span",{class:"hw-badge"},["4 сэдэв"])])]),bk("◀ Буцах",home4)]);
}
function g4EssayLearn(){
 g2Stepper({title:"📘 3 хэсэг",intro:"Жишээ зохион бичлэг: «Миний цагаан хурга»",vis:modelHtml(null),
  steps:[{t:"Зохион бичлэг 3 хэсэгтэй: эхлэл, гол хэсэг, төгсгөл.",v:modelHtml(null)},
   {t:"Эхлэл: юуны тухай бичихээ хэлнэ. 1–2 өгүүлбэр.",v:modelHtml("a")},
   {t:"Гол хэсэг: юу болсныг дарааллаар нь бичнэ. 2–4 өгүүлбэр.",v:modelHtml("b")},
   {t:"Төгсгөл: юу мэдэрсэн, юу ойлгосноо бичнэ. 1–2 өгүүлбэр.",v:modelHtml("c")},
   {t:"Холбох үг хэсгүүдийг холбоно: эхлээд, дараа нь, гэтэл.",v:modelHtml("b")}],
  back:g4Essay,backLabel:"◀ Буцах",endBtns:[{label:"💡 Зөвлөмж",fn:function(){g4EssayTips(g4Essay);}},{label:"✍️ Бичих",primary:true,fn:g4EssayTopics}]});
}
var G4_TIPCHK=[false,false,false,false,false];
function g4EssayTips(backFn){
 var steps=[["🧐","Сэдвээ ойлгох","Сэдвээ анхааралтай унш. Юуны тухай бичих вэ? Өөрөөсөө асуугаарай."],
  ["🗺️","Төлөвлөх","Эхлэлд юу, гол хэсэгт юу, төгсгөлд юу бичихээ товч тэмдэглэ."],
  ["🧺","Үг цуглуулах","«Ямар?» гэсэн үгс: цагаан, хурдан, зөөлөн. «Юу хийв?» гэсэн үгс: давхив, майлав, тэврэв."],
  ["✏️","Бичих","Төлөвлөгөөгөө дагаад бич. Хэсэг бүрийг шинэ мөрөөс эхэл."],
  ["🔍","Дахин уншиж шалгах","Бичсэнээ чангаар унш. Алдаагаа олоод засаарай."]];
 var chk=["Өгүүлбэр бүр том үсгээр эхэлсэн","Өгүүлбэр бүрийн төгсгөлд цэг, асуултын эсвэл анхаарлын тэмдэг бий","3 хэсэгтэй: эхлэл, гол хэсэг, төгсгөл","Холбох үг хэрэглэсэн","Нэг үгийг олон дахин давтаагүй"];
 function draw(){
  var kids=[h("h3",{class:"tip-h"},["🪜 5 алхам"])];
  steps.forEach(function(s,i){kids.push(h("div",{class:"tipcard",style:toneStyle(KID_ORDER[i%6])},[h("b",{},[s[0]+" "+(i+1)+". "+s[1]]),h("p",{},[s[2]])]));});
  kids.push(h("h3",{class:"tip-h"},["🚪 Өгүүлбэрийн эхлэл"]));
  G4_PARTS.forEach(function(p){kids.push(h("div",{class:"startrow"},[h("b",{},[p.icon+" "+p.name+":"])].concat(G4_STARTERS[p.k].map(function(s){return h("span",{class:"chip-s"},[s]);}))));});
  kids.push(h("h3",{class:"tip-h"},["🔗 Холбох үгс"]));
  kids.push(h("div",{class:"startrow"},G4_LINKS.map(function(s){return h("span",{class:"chip-s link"},[s]);})));
  kids.push(h("h3",{class:"tip-h"},["🌈 Өгүүлбэрээ амьд болго"]));
  kids.push(h("p",{class:"tip-p"},["Мэдрэхүйгээ ашигла: 👀 юу харсан, 👂 юу сонссон, ✋ юу мэдэрсэн."]));
  kids.push(h("div",{class:"vivid"},[h("div",{class:"vv no"},["Энгийн: «Хонь идэв.»"]),h("div",{class:"vv ok"},["Амьд: «Цагаан хонь шүүслэг ногоог ам дүүрэн идэв.»"]),h("div",{class:"vv ok"},["👂 «Хурга ээжийгээ дуудан майлав.»"])]));
  kids.push(h("h3",{class:"tip-h"},["✅ Өөрийгөө шалга (товш)"]));
  chk.forEach(function(c,i){kids.push(h("button",{class:"chk"+(G4_TIPCHK[i]?" on":""),onclick:function(){G4_TIPCHK[i]=!G4_TIPCHK[i];draw();}},[(G4_TIPCHK[i]?"✅ ":"⬜ ")+c]));});
  if(G4_TIPCHK.every(function(x){return x;}))kids.push(h("div",{class:"feedback fb-ok pop"},["Гайхалтай! Бүгдийг шалгалаа 🎉"]));
  mount([top(true),h("h2",{class:"screen-title"},["💡 Зохион бичих зөвлөмж"]),h("div",{class:"card tips4"},kids),
   h("div",{class:"ctrls",style:"margin-top:14px"},[btn("ctrl","◀ Буцах",backFn),btn("ctrl primary","✍️ Бичих",g4EssayTopics)])]);
 }
 draw();
}
function g4EssayTopics(){
 var btns=G4_ESSAY.map(function(t,i){return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){g4EssayWrite(i);}},[h("span",{},[t.icon+" "+t.title]),h("span",{class:"hw-badge"},["Эхлэл · Гол хэсэг · Төгсгөл"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["✍️ Сэдвээ сонго"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",g4Essay)]);
}
function partTips(p,txt){
 var r=essayCheck(txt||""),t=[];
 if(r.n===0)t.push(["no",p.name+": "+p.need+" бичээрэй 🙂"]);
 else if(r.n<p.min)t.push(["no",p.name+": одоо "+r.n+" өгүүлбэр. "+p.need+" бичвэл сайхан."]);
 else if(r.n>p.max)t.push(["no",p.name+": "+r.n+" өгүүлбэр. "+p.need+" хангалттай, богинохон байлгаарай."]);
 else t.push(["ok",p.name+": "+r.n+" өгүүлбэр. Яг зөв!"]);
 return {tips:t,r:r};
}
function g4EssayWrite(i){
 var t=G4_ESSAY[i];if(!E4[t.id])E4[t.id]={a:"",b:"",c:"",show:{},checked:false,star:false};var S=E4[t.id];
 function grab(){G4_PARTS.forEach(function(p){var e=document.getElementById("e4"+p.k);if(e)S[p.k]=e.value;});}
 function draw(){
  var kids=[h("div",{class:"essay-pic"},[t.icon])];
  var all=[],allOk=true;
  G4_PARTS.forEach(function(p){
   kids.push(h("div",{class:"plab"},[h("b",{},[p.icon+" "+p.name+" ("+p.need+")"]),h("span",{},[t.q[p.k]])]));
   var ta=h("textarea",{id:"e4"+p.k,class:"essay-in e4",rows:p.k==="b"?"5":"3",lang:"mn",spellcheck:"false",placeholder:p.name+"..."});ta.value=S[p.k];kids.push(ta);
   kids.push(btn("idea-btn","💭 Санаа хэрэгтэй юу?",function(){grab();S.show[p.k]=!S.show[p.k];draw();}));
   if(S.show[p.k])kids.push(h("div",{class:"startrow"},G4_STARTERS[p.k].map(function(s){return h("span",{class:"chip-s"},[s]);})));
   if(S.checked){var pt=partTips(p,S[p.k]);pt.tips.forEach(function(x){all.push(x);if(x[0]!=="ok")allOk=false;});
    pt.r.noCap.forEach(function(s){all.push(["no",p.name+": эхний үсгийг томоор бичээрэй «"+s.slice(0,18)+"»"]);allOk=false;});
    pt.r.noEnd.forEach(function(s){all.push(["no",p.name+": төгсгөлд нь цэг (.) тавиарай «"+s.slice(-18)+"»"]);allOk=false;});}
  });
  kids.push(h("div",{class:"ctrls"},[btn("ctrl","💡 Зөвлөмж",function(){grab();g4EssayTips(function(){g4EssayWrite(i);});}),btn("ctrl primary","Шалгах ✅",function(){grab();S.checked=true;draw();})]));
  if(S.checked){
   if(allOk){all.push(["ok","Бүх өгүүлбэр том үсгээр эхэлж, тэмдгээр төгсчээ."]);}
   kids.push(h("div",{class:"tips",id:"tips4"},all.map(function(x){return h("div",{class:"tip "+x[0]},[(x[0]==="ok"?"✅ ":"💡 ")+x[1]]);})));
   if(allOk){kids.push(h("div",{class:"feedback fb-ok pop"},["Ёстой гоё! 🎉 3 хэсэгтэй зохион бичлэг бэлэн. Томчууддаа уншиж өгөөрэй 😊"]));if(!S.star){S.star=true;addStars(1);confetti();}}
   else kids.push(h("div",{class:"msg"},["Зүгээр ээ, бага зэрэг засаад дахин шалгаарай 🙂"]));
  }
  mount([top(true),h("h2",{class:"screen-title"},["📝 "+t.title]),h("div",{class:"card"},kids),bk("◀ Бусад сэдэв",function(){grab();g4EssayTopics();})]);
 }
 draw();
}
window.__e4=E4;

/* ---------- c. Үг зүй ---------- */
var GT={n:{l:"🟦 Нэр үг",q:"юу? хэн?"},v:{l:"🟩 Үйл үг",q:"юу хийв?"},a:{l:"🟨 Тэмдэг нэр",q:"ямар?"}};
var G4_GRAM=[
 ["Хурдан морь давхив.","морь","n","Юу давхив? — морь."],["Хурдан морь давхив.","давхив","v","Морь юу хийв? — давхив."],["Хурдан морь давхив.","хурдан","a","Ямар морь? — хурдан морь."],
 ["Ээж ном уншив.","ээж","n","Хэн ном уншив? — ээж."],["Ээж ном уншив.","ном","n","Ээж юу уншив? — ном."],["Ээж ном уншив.","уншив","v","Ээж юу хийв? — уншив."],
 ["Цагаан хонь өвс идэв.","цагаан","a","Ямар хонь? — цагаан хонь."],["Цагаан хонь өвс идэв.","хонь","n","Юу өвс идэв? — хонь."],["Цагаан хонь өвс идэв.","идэв","v","Хонь юу хийв? — идэв."],
 ["Дүү захиа бичив.","бичив","v","Дүү юу хийв? — бичив."],["Том гэр харагдав.","том","a","Ямар гэр? — том гэр."],["Том гэр харагдав.","гэр","n","Юу харагдав? — гэр."],
 ["Жижиг хурга унтав.","жижиг","a","Ямар хурга? — жижиг хурга."],["Жижиг хурга унтав.","унтав","v","Хурга юу хийв? — унтав."],["Улаан ном ширээн дээр байна.","улаан","a","Ямар ном? — улаан ном."]
];
var G4_GRAM_HW=[["Хар нохой хуцав.","хар","a","Ямар нохой? — хар нохой."],["Хар нохой хуцав.","нохой","n","Юу хуцав? — нохой."],["Хар нохой хуцав.","хуцав","v","Нохой юу хийв? — хуцав."],
 ["Ах морь унав.","ах","n","Хэн морь унав? — ах."],["Ах морь унав.","унав","v","Ах юу хийв? — унав."],["Өндөр уул харагдав.","өндөр","a","Ямар уул? — өндөр уул."]];
function gsent(s,w){var parts=s.split(" ");return '<div class="gsent">'+parts.map(function(x){var c=x.replace(/[.!?]/g,"");return c.toLowerCase()===w?'<b class="gw">'+x+'</b>':x;}).join(" ")+'</div>';}
function mkGram(g){
 var opts=shuffle(["n","v","a"]).map(function(k){return {v:k,l:GT[k].l};});
 return {vis:gsent(g[0],g[1]),stages:[{q:"«"+g[1]+"» аль сагсанд орох вэ? 🧺",txt:true,opts:opts,ans:g[2],hint:"Үгэндээ асуулт тавь: «юу? хэн?» — нэр үг, «юу хийв?» — үйл үг, «ямар?» — тэмдэг нэр."}],
  steps:[{t:"Өгүүлбэрээс үгээ олъё: «"+g[1]+"».",v:gsent(g[0],g[1])},{t:"Асуулт тавья: "+g[3]},{t:"«"+GT[g[2]].q+"» гэсэн асуултад хариулж байна. Тиймээс энэ нь "+GT[g[2]].l.slice(3)+" ✅"}]};
}
function gramLearnSteps(){
 return [{t:"Нэр үг юмс, хүн, амьтны нэрийг заана. «Юу? Хэн?» гэж асууна: морь, гэр, хонь, ээж.",v:'<span class="gchip n">морь</span><span class="gchip n">гэр</span><span class="gchip n">хонь</span><span class="gchip n">ээж</span>'},
  {t:"Үйл үг юу хийснийг заана. «Юу хийв?» гэж асууна: гүйв, уншив, бичив, идэв.",v:'<span class="gchip v">гүйв</span><span class="gchip v">уншив</span><span class="gchip v">бичив</span><span class="gchip v">идэв</span>'},
  {t:"Тэмдэг нэр ямар болохыг заана. «Ямар?» гэж асууна: цагаан, хурдан, том.",v:'<span class="gchip a">цагаан</span><span class="gchip a">хурдан</span><span class="gchip a">том</span>'},
  {t:"Өгүүлбэрт хамт: «Хурдан морь давхив.» хурдан — тэмдэг нэр, морь — нэр үг, давхив — үйл үг.",v:'<div class="gsent"><span class="gchip a">Хурдан</span> <span class="gchip n">морь</span> <span class="gchip v">давхив.</span></div>'},
  {t:"Эргэлзвэл асуулт тавиарай: юу? хэн? · юу хийв? · ямар?",v:'<span class="gchip n">юу? хэн?</span><span class="gchip v">юу хийв?</span><span class="gchip a">ямар?</span>'}];
}
function g4Gram(){
 var b=g2.badge.g4gram||0;
 mount([top(true),h("h2",{class:"screen-title"},["🔤 Үг зүй"]),h("p",{class:"sub"},["Нэр үг, үйл үг, тэмдэг нэр"]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-purple",onclick:function(){g2Stepper({title:"💡 Үгийн аймаг",intro:"Үг бүр өөрийн асуулттай!",steps:gramLearnSteps(),back:g4Gram,backLabel:"◀ Буцах",endBtns:[{label:"🧺 Сагсанд ангилах",primary:true,fn:g4GramQuiz}]});}},[h("span",{},["💡 Үгийн аймаг гэж юу вэ?"]),h("span",{class:"hw-badge"},["юу? хэн? · юу хийв? · ямар?"])]),
   h("button",{class:"menu-btn hw-btn c-orange",onclick:g4GramQuiz},[h("span",{},["🧺 Сагсанд ангилах"]),h("span",{class:"hw-badge"},["⭐ "+b+" / "+G4_GRAM.length])])]),bk("◀ Буцах",home4)]);
}
function g4GramQuiz(){qzRun({title:"🧺 Сагсанд ангилах",items:G4_GRAM.map(mkGram),back:g4Gram,backLabel:"◀ Буцах",again:g4GramQuiz,onDone:function(g){setBadge("g4gram",g);return "";}});}

/* ---------- d. Зөв бичих ---------- */
var G4_RULES=[
 {id:"w1",icon:"🏠",title:"Харьяалахын тийн ялгал",color:"blue",suf:"ын / ийн / н",
  rule:"«Хэний? Юуны?» гэсэн асуултад хариулна. Эр үгэнд ихэвчлэн «-ын»: малын, хотын. Эм үгэнд «-ийн»: гэрийн, хөлийн. «й» үсгээр төгссөн үгэнд «-н»: нохойн, далайн.",
  ex:"хотын хаалга, гэрийн тооно, нохойн хүзүү, аавын морь.",hint:"Эхлээд үгийн төгсгөлийг хар. «й» бол «-н». Үгүй бол эр үг үү, эм үг үү гэдгийг хар.",
  items:[{b:"хот",ok:"хотын",bad:["хотийн","хотн"],why:"«хот» — о эгшигтэй эр үг, «т» үсгээр төгссөн."},{b:"гэр",ok:"гэрийн",bad:["гэрын","гэрн"],why:"«гэр» — э эгшигтэй эм үг."},{b:"нохой",ok:"нохойн",bad:["нохойын","нохойийн"],why:"«нохой» — «й» үсгээр төгссөн."},{b:"аав",ok:"аавын",bad:["аавийн","аавн"],why:"«аав» — а эгшигтэй эр үг."},{b:"хөл",ok:"хөлийн",bad:["хөлын","хөлн"],why:"«хөл» — ө эгшигтэй эм үг."}]},
 {id:"w2",icon:"📍",title:"Өгөх оршихын тийн ялгал",color:"green",suf:"д / т",
  rule:"«Хаана? Хэнд? Юунд?» гэсэн асуултад хариулна. Үг «р, с, г» үсгээр төгсвөл «-т»: гэрт, газарт, нутагт. «м, л, н» үсгийн дараа «-д»: сумд, голд, уулд.",
  ex:"Бид гэрт байна. Загас голд сэлнэ. Ах суманд очив.",hint:"Үгийн сүүлийн үсгийг хар. «р, с, г» бол «-т». «м, л, н» бол «-д».",
  items:[{b:"гэр",ok:"гэрт",bad:["гэрд"],why:"«гэр» — «р» үсгээр төгссөн."},{b:"гол",ok:"голд",bad:["голт"],why:"«гол» — «л» үсгээр төгссөн."},{b:"газар",ok:"газарт",bad:["газард"],why:"«газар» — «р» үсгээр төгссөн."},{b:"сум",ok:"сумд",bad:["сумт"],why:"«сум» — «м» үсгээр төгссөн."},{b:"нутаг",ok:"нутагт",bad:["нутагд"],why:"«нутаг» — «г» үсгээр төгссөн."}]},
 {id:"w3",icon:"🔨",title:"Үйлдэхийн тийн ялгал",color:"pink",suf:"аар / ээр / оор / өөр",
  rule:"«Юугаар? Хэнээр?» гэсэн асуултад хариулна. а, у эгшигтэй үгэнд «-аар», о эгшигтэй үгэнд «-оор», э, ү, и эгшигтэй үгэнд «-ээр», ө эгшигтэй үгэнд «-өөр».",
  ex:"гараар, модоор, үгээр, хөлөөр.",hint:"Үгийн эгшгийг хар: а, у — «аар»; о — «оор»; э, ү, и — «ээр»; ө — «өөр».",
  items:[{b:"гар",ok:"гараар",bad:["гароор","гарээр"],why:"«гар» — а эгшигтэй."},{b:"мод",ok:"модоор",bad:["модаар","модөөр"],why:"«мод» — о эгшигтэй."},{b:"үг",ok:"үгээр",bad:["үгаар","үгөөр"],why:"«үг» — ү эгшигтэй."},{b:"хөл",ok:"хөлөөр",bad:["хөлээр","хөлаар"],why:"«хөл» — ө эгшигтэй."},{b:"ном",ok:"номоор",bad:["номаар","номээр"],why:"«ном» — о эгшигтэй."}]},
 {id:"w4",icon:"🤝",title:"Хамтрахын тийн ялгал",color:"yellow",suf:"тай / тэй / той",
  rule:"«Хэнтэй? Юутай?» гэсэн асуултад хариулна. а, у эгшигтэй үгэнд «-тай», о эгшигтэй үгэнд «-той», э, ө, ү, и эгшигтэй үгэнд «-тэй».",
  ex:"малтай, номтой, гэртэй, хөлтэй, морьтой.",hint:"Үгийн эгшгийг хар: а, у — «тай»; о — «той»; э, ө, ү, и — «тэй».",
  items:[{b:"ном",ok:"номтой",bad:["номтай","номтэй"],why:"«ном» — о эгшигтэй."},{b:"гэр",ok:"гэртэй",bad:["гэртай","гэртой"],why:"«гэр» — э эгшигтэй."},{b:"мал",ok:"малтай",bad:["малтой","малтэй"],why:"«мал» — а эгшигтэй."},{b:"хөл",ok:"хөлтэй",bad:["хөлтой","хөлтай"],why:"«хөл» — ө эгшигтэй."},{b:"морь",ok:"морьтой",bad:["морьтай","морьтэй"],why:"«морь» — о эгшигтэй."}]},
 {id:"w5",icon:"✂️",title:"Эгшиг гээгдэх",color:"purple",suf:"ын / ийн",
  rule:"Хоёр үетэй зарим үгэнд дагавар залгахад хоёр дахь үеийн богино эгшиг гээгддэг: ажил → ажлын, хавар → хаврын, өвөл → өвлийн.",
  ex:"ажлын өдөр, хаврын салхи, өвлийн хүйтэн, намрын бороо.",hint:"Аяархан хэлээд үз: «ажилын» уу, «ажлын» уу? Хоёр дахь үеийн богино эгшиг алга болдог.",
  items:[{b:"ажил",ok:"ажлын",bad:["ажилын"],why:"«ажил» — хоёр дахь үеийн «и» гээгдэнэ."},{b:"хавар",ok:"хаврын",bad:["хаварын"],why:"«хавар» — хоёр дахь үеийн «а» гээгдэнэ."},{b:"өвөл",ok:"өвлийн",bad:["өвөлийн"],why:"«өвөл» — хоёр дахь үеийн «ө» гээгдэнэ."},{b:"нутаг",ok:"нутгийн",bad:["нутагийн"],why:"«нутаг» — хоёр дахь үеийн «а» гээгдэнэ."},{b:"намар",ok:"намрын",bad:["намарын"],why:"«намар» — хоёр дахь үеийн «а» гээгдэнэ."}]}
];
function ruleItems4(r){
 return r.items.map(function(it){
  var d={story:"«"+it.b+"» + "+r.suf,stages:[{q:"Аль нь зөв бэ?",txt:true,opts:mkOpts([it.ok].concat(it.bad)),ans:it.ok,hint:r.hint}],
   steps:[{t:"Дүрмээ саная: "+r.rule},{t:"Үгээ хар: "+it.why},{t:"Одоо дүрмээ дагаад, аяархан хэлээд сонгоорой 💪"}]};
  if(it.bad.length===1)d.walkAfter=1;return d;});
}
function g4Rules(){
 var btns=G4_RULES.map(function(r,i){var b=g2.badge["g4"+r.id]||0;return h("button",{class:"menu-btn hw-btn c-"+r.color,onclick:function(){g4Rule(i);}},[h("span",{},[(i+1)+". "+r.icon+" "+r.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / 5"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📏 Зөв бичих"]),h("p",{class:"sub"},["Дүрмээ уншаад, бяцхан сорилд оролц!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home4)]);
}
function g4Rule(i){
 var r=G4_RULES[i];
 mount([top(true),h("h2",{class:"screen-title"},[(i+1)+". "+r.icon+" "+r.title]),
  h("div",{class:"card"},[h("div",{class:"rule-box"},[h("b",{},["📘 Дүрэм"]),h("p",{},[r.rule])]),h("div",{class:"rule-box ex"},[h("b",{},["✨ Жишээ"]),h("p",{},[r.ex])]),
   btn("ctrl primary","✍️ Бяцхан сорил",function(){g4RuleQuiz(i);},"min-height:84px;font-size:30px")]),bk("◀ Бусад дүрэм",g4Rules)]);
}
function g4RuleQuiz(i){var r=G4_RULES[i];qzRun({title:"✍️ "+r.title,items:ruleItems4(r),back:function(){g4Rule(i);},backLabel:"◀ Дүрэм рүү",again:function(){g4RuleQuiz(i);},onDone:function(g){setBadge("g4"+r.id,g);return "";}});}

/* ---------- e. Зүйр цэцэн үг, оньсого ---------- */
var G4_PROV=[
 ["Ажил хийвэл ам тосдоно.","Хөдөлмөрч хүн сайхан амьдардаг.","«Ажил хийвэл» — хөдөлмөрлөвөл. Тэгвэл юу болох вэ?","«Ам тосдоно» гэдэг нь сайхан идэж уухыг хэлнэ."],
 ["Хүний эрээн дотроо, могойн эрээн гаднаа.","Хүний бодол санааг гаднаас нь харж мэдэхгүй.","Могойн алаг гадна харагддаг. Хүнийх хаана байна?","Могойн алаг арьсан дээр нь харагддаг. Хүний санаа дотроо байдаг тул харагддаггүй."],
 ["Хүн болох багаасаа, хүлэг болох унаганаасаа.","Сайн хүн болох нь бага наснаас эхэлдэг.","Хүлэг унаганаасаа танигддаг. Хүн хэзээнээс вэ?","Хүлэг гэдэг нь сайн морь. Сайн морь унаганаасаа, сайн хүн багаасаа танигддаг."],
 ["Эвт шаазгай буга барина.","Эв нэгдэлтэй бол том зүйлийг бүтээж чадна.","Шаазгай жижиг, буга том. Олуулаа эвтэй байвал яах вэ?","Нэг шаазгай сул. Харин олон шаазгай эвтэй байвал бугыг ч барина."],
 ["Усыг нь уувал ёсыг нь дага.","Очсон газрынхаа ёс заншлыг хүндэл.","Ус уух гэдэг нь тэр газарт очиж амьдрахыг хэлнэ.","Өөр нутагт очвол тэндхийн ус уудаг. Тэгвэл тэндхийн ёсыг ч дагах хэрэгтэй."],
 ["Явсан нохой яс зууна.","Хичээж хөдөлсөн хүн олзтой.","Хэвтсэн нохой, явсан нохой хоёрын аль нь яс олох вэ?","Хэвтсэн нохой юу ч олохгүй. Явсан нохой яс олж зууна."],
 ["Шувуу далавчаараа, хүн нөхрөөрөө.","Хүнд найз нөхөр хэрэгтэй.","Шувууг юу нисгэдэг вэ? Хүнд хэн тусалдаг вэ?","Шувуу далавчаараа нисдэг. Хүн найз нөхрийнхөө тусламжтай олон юм бүтээдэг."],
 ["Мянга сонсохоор нэг үз.","Өөрийн нүдээр харах нь олон сонсохоос дээр.","Сонсох, үзэх хоёрын аль нь илүү вэ?","Олон удаа сонсохоос нэг удаа өөрийн нүдээр харах нь дээр."]
];
function provItems(){
 return G4_PROV.map(function(p,i){
  var others=shuffle(G4_PROV.filter(function(_,j){return j!==i;})).slice(0,2).map(function(x){return x[1];});
  return {story:"🦉 «"+p[0]+"»",stages:[{q:"Энэ зүйр үгийн утга аль нь вэ?",txt:true,opts:mkOpts([p[1]].concat(others)),ans:p[1],hint:p[2]}],
   steps:[{t:"Зүйр үгээ удаан уншъя: «"+p[0]+"»"},{t:p[3]},{t:"Одоо утгыг нь сонгоорой 💪"}]};});
}
var G4_RIDDLE=[
 {r:"Дээш шидвэл цагаан, доош унавал шар.",a:"🥚 Өндөг",o:["☁️ Үүл","🌕 Сар"],hint:"Шувуу үүнийг гаргадаг. Хагарвал дотроос нь шар юм гарна.",s:["Гадна нь цагаан бүрхүүлтэй.","Унаад хагарвал дотроос нь шар нь харагдана."]},
 {r:"Мянган хонинд ганц хуц.",a:"✨ Од ба сар",o:["🐑 Хонин сүрэг","☀️ Нар"],hint:"Шөнө тэнгэр рүү хар. Олон жижиг гэрэл, нэг том гэрэл бий.",s:["Мянган хонь — шөнийн тэнгэрт олон жижиг гэрэл бий.","Ганц хуц — тэдний дунд нэг том гэрэл бий."]}
];
function riddleItems(){return G4_RIDDLE.map(function(x){return {story:"🧩 «"+x.r+"» Энэ юу вэ?",stages:[{q:"Таагаарай!",txt:true,opts:mkOpts([x.a].concat(x.o)),ans:x.a,hint:x.hint}],steps:[{t:"Оньсогоо дахин уншъя: «"+x.r+"»"},{t:x.s[0]},{t:x.s[1]},{t:"Одоо дахин таагаарай 💪"}]};});}
function g4Folk(){
 mount([top(true),h("h2",{class:"screen-title"},["🦉 Зүйр цэцэн үг, оньсого"]),h("p",{class:"sub"},["Өвөг дээдсийн мэргэн үг"]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-yellow",onclick:g4ProvQuiz},[h("span",{},["🦉 Зүйр үг ба утга"]),h("span",{class:"hw-badge"},["⭐ "+(g2.badge.g4prov||0)+" / "+G4_PROV.length])]),
   h("button",{class:"menu-btn hw-btn c-blue",onclick:g4RidQuiz},[h("span",{},["🧩 Оньсого"]),h("span",{class:"hw-badge"},["⭐ "+(g2.badge.g4rid||0)+" / "+G4_RIDDLE.length])])]),bk("◀ Буцах",home4)]);
}
function g4ProvQuiz(){qzRun({title:"🦉 Зүйр үг",items:provItems(),back:g4Folk,backLabel:"◀ Буцах",again:g4ProvQuiz,onDone:function(g){setBadge("g4prov",g);return "";}});}
function g4RidQuiz(){qzRun({title:"🧩 Оньсого",items:riddleItems(),back:g4Folk,backLabel:"◀ Буцах",again:g4RidQuiz,onDone:function(g){setBadge("g4rid",g);return "";}});}

/* ---------- f. Тоо бодох (10000 дотор) ---------- */
function dN(n,L){var s=String(n);while(s.length<L)s="0"+s;return s.split("").map(Number);}
var CN4=["Нэгж","Аравт","Зуут","Мянгат"],CG4=["Нэгжийн","Аравтын","Зуутын","Мянгатын"],HD4=["М","З","А","Н"];
function col4Html(a,b,op,res,shown,marks,hl,L,hdr){
 L=L||4;hdr=hdr||HD4.slice(4-L);var A=dN(a,L),B=typeof b==="number"?dN(b,L):b,R=dN(res,L),cls=function(i){return i===hl?' class="hl"':'';},row="",i;
 row+='<tr class="lab"><td></td>';for(i=0;i<L;i++)row+='<td'+cls(i)+'>'+hdr[i]+'</td>';row+='</tr>';
 row+='<tr class="mk"><td></td>';for(i=0;i<L;i++)row+='<td'+cls(i)+'>'+(marks&&marks[i]?marks[i]:"")+'</td>';row+='</tr>';
 row+='<tr><td></td>';for(i=0;i<L;i++)row+='<td'+cls(i)+'>'+(A[i]===0&&i<A.findIndex(function(x){return x>0;})?"":A[i])+'</td>';row+='</tr>';
 row+='<tr><td class="op">'+op+'</td>';for(i=0;i<L;i++)row+='<td'+cls(i)+'>'+(B[i]===""?"":B[i])+'</td>';row+='</tr>';
 var first=R.findIndex(function(x){return x>0;});
 row+='<tr class="res"><td></td>';for(i=0;i<L;i++)row+='<td'+cls(i)+'>'+(i>=L-shown&&!(i<first&&R[i]===0)?R[i]:"")+'</td>';row+='</tr>';
 return '<table class="coltab">'+row+'</table>';
}
function add4Steps(a,b){
 var A=dN(a,4),B=dN(b,4),s=a+b,marks=["","","",""],st=[],c=0,k,col,sum,dig,txt;
 st.push({t:"Баганаар бичнэ: мянгат доор мянгат, зуут доор зуут, аравт доор аравт, нэгж доор нэгж.",v:col4Html(a,b,"+",s,0,marks,-1)});
 for(k=0;k<4;k++){col=3-k;sum=A[col]+B[col]+c;dig=sum%10;
  txt=CN4[k]+": "+A[col]+" + "+B[col]+(c?" + 1":"")+" = "+sum+". "+CG4[k]+" оронд "+dig+" бичнэ.";
  c=sum>=10?1:0;if(c&&k<3){txt+=" 1 нь "+CN4[k+1].toLowerCase()+" дээр нэмэгдэнэ.";marks[col-1]="+1";}
  st.push({t:txt,v:col4Html(a,b,"+",s,k+1,marks.slice(),col)});}
 st.push({t:"Хариу: "+a+" + "+b+" = "+s+" ✅",v:col4Html(a,b,"+",s,4,marks,-1)});
 return st;
}
function sub4Steps(a,b){
 var A=dN(a,4),B=dN(b,4),s=a-b,marks=["","","",""],st=[],br=0,k,col,t,txt;
 st.push({t:"Баганаар бичнэ. Нэгжээс эхэлж хасна.",v:col4Html(a,b,"−",s,0,marks,-1)});
 for(k=0;k<4;k++){col=3-k;t=A[col]-br;txt=CN4[k]+": ";
  if(br)txt+="(1 зээлсэн тул "+A[col]+" − 1 = "+t+".) ";
  if(t<B[col]){txt+=t+" − "+B[col]+" болохгүй. Дээд орноос 1 зээлнэ: "+(t+10)+" − "+B[col]+" = "+(t+10-B[col])+".";br=1;marks[col-1]="−1";}
  else{txt+=t+" − "+B[col]+" = "+(t-B[col])+".";br=0;}
  st.push({t:txt,v:col4Html(a,b,"−",s,k+1,marks.slice(),col)});}
 st.push({t:"Хариу: "+a+" − "+b+" = "+s+" ✅",v:col4Html(a,b,"−",s,4,marks,-1)});
 return st;
}
function optsN(ans,wrong,max){max=max||10000;var c=[wrong,ans+10,ans-10,ans+100,ans-100,ans+1000,ans+1].filter(function(x){return x!==undefined&&x>=0&&x<=max&&x!==ans;}),u=[];c.forEach(function(x){if(u.indexOf(x)<0)u.push(x);});return shuffle([ans].concat(u.slice(0,3))).map(function(x){return {v:x,l:String(x)};});}
function mkAdd4(a,b){var A=dN(a,4),B=dN(b,4),nc=0,i;for(i=0;i<4;i++)nc=nc*10+(A[i]+B[i])%10;
 return {vis:col4Html(a,b,"+",a+b,0,null,-1),stages:[{q:a+" + "+b+" = ?",opts:optsN(a+b,nc),ans:a+b,hint:"Нэгжээс эхэл: "+A[3]+" + "+B[3]+". 10 буюу түүнээс их бол дээд оронд 1 нэмэгдэнэ."}],steps:add4Steps(a,b)};}
function mkSub4(a,b){var A=dN(a,4),B=dN(b,4),nb=0,i;for(i=0;i<4;i++)nb=nb*10+Math.abs(A[i]-B[i]);
 return {vis:col4Html(a,b,"−",a-b,0,null,-1),stages:[{q:a+" − "+b+" = ?",opts:optsN(a-b,nb),ans:a-b,hint:"Нэгжээс эхэл: "+A[3]+" − "+B[3]+". Дээд тоо бага бол дээд орноос 1 зээлнэ."}],steps:sub4Steps(a,b)};}
/* 2 оронтой × 1 оронтой */
function mulHtml(a,b,shown,marks,hl){var A=dN(a,3);return col4Html(a,["","",b],"×",a*b,shown,marks,hl,3,["З","А","Н"]);}
function mulSteps(a,b){
 var t=Math.floor(a/10),u=a%10,p1=b*u,c=Math.floor(p1/10),p2=b*t+c,res=a*b,st=[],marks=["","",""];
 st.push({t:a+" × "+b+". Баганаар бичнэ: "+b+" нь нэгжийн доор.",v:mulHtml(a,b,0,marks,-1)});
 var s1="Нэгж: "+b+" × "+u+" = "+p1+". Нэгжийн оронд "+(p1%10)+" бичнэ.";if(c){s1+=" "+c+" нь аравт дээр нэмэгдэнэ (санах тоо).";marks[1]="+"+c;}
 st.push({t:s1,v:mulHtml(a,b,1,marks.slice(),2)});
 st.push({t:"Аравт: "+b+" × "+t+" = "+(b*t)+(c?", дээр нь санах "+c+" нэмбэл "+p2:"")+". "+(p2>=10?"Аравтын оронд "+(p2%10)+", зуутын оронд "+Math.floor(p2/10)+" бичнэ.":"Аравтын оронд "+p2+" бичнэ."),v:mulHtml(a,b,3,marks,1)});
 st.push({t:"Хариу: "+a+" × "+b+" = "+res+" ✅",v:mulHtml(a,b,3,marks,-1)});
 return st;
}
function mkMul(a,b){var t=Math.floor(a/10),u=a%10,nc=((b*t)%10)*10+(b*u)%10+Math.floor(b*t/10)*100;
 return {vis:mulHtml(a,b,0,null,-1),stages:[{q:a+" × "+b+" = ?",opts:optsN(a*b,nc===a*b?undefined:nc,1000),ans:a*b,hint:"Нэгжээс эхэл: "+b+" × "+u+". Санах тоогоо аравт дээр нэмэхээ бүү мартаарай."}],steps:mulSteps(a,b)};}
/* үлдэгдэлтэй хуваах */
function remHtml(k,q,r,em){return grpHtml(k,q,em)+(r?'<span class="left">Үлдсэн: '+new Array(r+1).join('<i>'+em+'</i>')+'</span>':"");}

function uOpts(ans,c){var u=[];c.forEach(function(x){if(x!==ans&&x>=0&&u.indexOf(x)<0)u.push(x);});return shuffle([ans].concat(u.slice(0,2))).map(function(x){return {v:x,l:String(x)};});}
function mkRem(w){
 var q=Math.floor(w.n/w.k),r=w.n%w.k;
 return {story:w.story,vis:'<span class="hw-eq">'+w.n+' ÷ '+w.k+' = ?</span>',stages:[{q:w.q1,opts:uOpts(q,[q+1,q-1,q+2]),ans:q,done:w.q1+" → "+q,hint:w.k+" хүрдээ сана. "+w.k+" × ? хариу нь "+w.n+" гэсэн тооноос хэтрэхгүй байх ёстой."},{q:"Хэд үлдэх вэ?",opts:uOpts(r,[r+1,r>0?r-1:r+2,w.k+r]),ans:r,hint:w.n+" − "+w.k+" × "+q+" гэж бод."}],
  steps:[{t:w.n+" ÷ "+w.k+" = ? Хэдэн бүтэн бүлэг гарахыг олъё."},{t:w.k+" хүрдээ санацгаая: "+w.k+" × "+q+" = "+(w.k*q)+", "+w.k+" × "+(q+1)+" = "+(w.k*(q+1))+". "+(w.k*(q+1))+" нь "+w.n+" гэсэн тооноос их."},{t:"Тэгэхээр тус бүрт "+q+".",v:remHtml(w.k,q,0,w.em)},{t:"Үлдэгдэл: "+w.n+" − "+(w.k*q)+" = "+r+". Үлдэгдэл нь хуваагчаас бага: "+r+" < "+w.k+" ✅",v:remHtml(w.k,q,r,w.em)},{t:"Хариу: "+w.n+" ÷ "+w.k+" = "+q+", үлдэгдэл "+r+" ✅"}]};
}
function RM(n,k,em,story,q1){return {n:n,k:k,em:em,story:story,q1:q1};}
var G4_REM=[RM(23,5,"🐑","23 хургыг 5 хашаанд тэнцүү хуваана. Хашаа бүрт хэдэн хурга орох вэ? Хэд нь үлдэх вэ?","Хашаа бүрт хэд вэ?"),
 RM(17,3,"🧀","17 ааруулыг 3 хүүхдэд тэнцүү хуваана. Хүүхэд бүрт хэд ногдох вэ? Хэд үлдэх вэ?","Хүүхэд бүрт хэд вэ?"),
 RM(29,4,"🐐","29 ишгийг 4 хашаанд тэнцүү хуваана. Хашаа бүрт хэд орох вэ? Хэд үлдэх вэ?","Хашаа бүрт хэд вэ?"),
 RM(38,6,"🐎","38 морийг 6 уяанд тэнцүү уяна. Уяа бүрт хэдэн морь байх вэ? Хэд үлдэх вэ?","Уяа бүрт хэд вэ?"),
 RM(45,7,"🐑","45 хонийг 7 хашаанд тэнцүү хуваана. Хашаа бүрт хэд орох вэ? Хэд үлдэх вэ?","Хашаа бүрт хэд вэ?"),
 RM(26,8,"🦴","26 шагайг 8 хүүхэд тэнцүү хуваана. Хүүхэд бүрт хэд ногдох вэ? Хэд үлдэх вэ?","Хүүхэд бүрт хэд вэ?"),
 RM(52,9,"🐐","52 ямааг 9 хашаанд тэнцүү хуваана. Хашаа бүрт хэд орох вэ? Хэд үлдэх вэ?","Хашаа бүрт хэд вэ?")];
var G4_REM_HW=[RM(34,6,"🧀","34 ааруулыг 6 хүүхдэд тэнцүү хуваана. Хүүхэд бүрт хэд ногдох вэ? Хэд үлдэх вэ?","Хүүхэд бүрт хэд вэ?"),
 RM(19,4,"🐑","19 хургыг 4 хашаанд тэнцүү хуваана. Хашаа бүрт хэд орох вэ? Хэд үлдэх вэ?","Хашаа бүрт хэд вэ?"),
 RM(27,5,"🦴","27 шагайг 5 хүүхэд тэнцүү хуваана. Хүүхэд бүрт хэд ногдох вэ? Хэд үлдэх вэ?","Хүүхэд бүрт хэд вэ?"),
 RM(33,7,"🐐","33 ишгийг 7 хашаанд тэнцүү хуваана. Хашаа бүрт хэд орох вэ? Хэд үлдэх вэ?","Хашаа бүрт хэд вэ?"),
 RM(41,6,"🐎","41 морийг 6 уяанд тэнцүү уяна. Уяа бүрт хэдэн морь байх вэ? Хэд үлдэх вэ?","Уяа бүрт хэд вэ?"),
 RM(50,8,"🧀","50 ааруулыг 8 хүүхдэд тэнцүү хуваана. Хүүхэд бүрт хэд ногдох вэ? Хэд үлдэх вэ?","Хүүхэд бүрт хэд вэ?"),
 RM(22,3,"🐑","22 хонийг 3 хашаанд тэнцүү хуваана. Хашаа бүрт хэд орох вэ? Хэд үлдэх вэ?","Хашаа бүрт хэд вэ?")];
/* 2–3 алхамтай бодлого */
function mkWordN(w){
 var stages=w.st.map(function(s,i){return {q:s[0],opts:optsN(s[1],undefined,10000),ans:s[1],done:i<w.st.length-1?s[0]+" → "+s[1]:undefined,hint:s[2]};});
 var steps=[{t:"Юу мэдэгдэж байна? "+w.know},{t:"Юу асууж байна? "+w.ask}].concat(w.st.map(function(s,i){return {t:"Алхам "+(i+1)+": "+s[3]};})).concat([{t:"Хариу: "+w.res+" ✅"}]);
 return {story:w.story,stages:stages,steps:steps};
}
var G4_WP=[
 {story:"Манай айл 128 хоньтой байв. Хавар 46 хурга төрөв. Намар 35 хонь зарав. Одоо хэдэн хонь, хурга байна?",know:"128 хонь, 46 хурга төрсөн, 35 хонь зарсан.",ask:"Одоо хэд байгааг.",
  st:[["Хаврын дараа хэд болсон бэ?",174,"Төрсөн хургыг нэмнэ: 128 + 46.","128 + 46 = 174."],["Одоо хэд байна?",139,"Зарсныг хасна: 174 − 35.","174 − 35 = 139."]],res:"139 хонь, хурга"},
 {story:"Аав 4 уут ааруул авчирлаа. Уут бүрт 25 ааруул байв. Бид үүнээс 18 ааруул идэв. Хэдэн ааруул үлдэв?",know:"4 уут, уут бүрт 25, 18 идсэн.",ask:"Хэд үлдсэнийг.",
  st:[["Нийт хэдэн ааруул байсан бэ?",100,"Тэнцүү бүлэг: 4 × 25.","4 × 25 = 100."],["Хэд үлдэв?",82,"Идсэнийг хасна: 100 − 18.","100 − 18 = 82."]],res:"82 ааруул"},
 {story:"Ээж өдөрт 12 литр сүү саадаг. 5 өдөрт хэдэн литр саах вэ? Үүнээс 20 литрээр тараг хийвэл хэдэн литр үлдэх вэ?",know:"Өдөрт 12 литр, 5 өдөр, 20 литрээр тараг хийнэ.",ask:"Хэдэн литр үлдэхийг.",
  st:[["5 өдөрт хэдэн литр вэ?",60,"5 × 12 гэж бод.","5 × 12 = 60."],["Хэдэн литр үлдэх вэ?",40,"60 − 20 гэж бод.","60 − 20 = 40."]],res:"40 литр"},
 {story:"Сүрэгт 236 хонь, 158 ямаа байна. Үүнээс 75 толгой малыг өвөлжөөнд үлдээж, бусдыг нь отроор явуулав. Хэдэн толгой мал отроор явсан бэ?",know:"236 хонь, 158 ямаа, 75 толгой үлдсэн.",ask:"Отроор явсан малын тоог.",
  st:[["Нийт хэдэн мал вэ?",394,"236 + 158 гэж бод.","236 + 158 = 394."],["Отроор хэд явсан бэ?",319,"394 − 75 гэж бод.","394 − 75 = 319."]],res:"319 толгой мал"},
 {story:"Айл 3 хашаатай. Хашаа бүрт 48 хонь байна. Хавар 37 хурга төрөв. Намар 50 хонь зарав. Одоо хэдэн хонь, хурга байна?",know:"3 хашаа, хашаа бүрт 48, 37 хурга төрсөн, 50 зарсан.",ask:"Одоо хэд байгааг.",
  st:[["Эхэндээ хэдэн хонь байсан бэ?",144,"3 × 48 гэж бод.","3 × 48 = 144."],["Хавар хэд болсон бэ?",181,"144 + 37 гэж бод.","144 + 37 = 181."],["Одоо хэд байна?",131,"181 − 50 гэж бод.","181 − 50 = 131."]],res:"131 хонь, хурга"},
 {story:"Бат 5 хайрцаг шагайтай. Хайрцаг бүрт 16 шагай байна. Тэр найздаа 12 шагай бэлэглэв. Хэдэн шагай үлдэв?",know:"5 хайрцаг, хайрцаг бүрт 16, 12 бэлэглэсэн.",ask:"Хэд үлдсэнийг.",
  st:[["Нийт хэдэн шагай байсан бэ?",80,"5 × 16 гэж бод.","5 × 16 = 80."],["Хэд үлдэв?",68,"80 − 12 гэж бод.","80 − 12 = 68."]],res:"68 шагай"},
 {story:"Ээж 2 шуудай ноос цуглуулав. Шуудай бүр 35 кг. Дахиад 18 кг ноос цуглуулав. Дараа нь 40 кг ноос худалдав. Хэдэн кг ноос үлдэв?",know:"2 шуудай, шуудай бүр 35 кг, 18 кг нэмсэн, 40 кг худалдсан.",ask:"Хэдэн кг үлдсэнийг.",
  st:[["2 шуудайд хэдэн кг вэ?",70,"2 × 35 гэж бод.","2 × 35 = 70."],["Нэмж цуглуулаад хэд болсон бэ?",88,"70 + 18 гэж бод.","70 + 18 = 88."],["Хэдэн кг үлдэв?",48,"88 − 40 гэж бод.","88 − 40 = 48."]],res:"48 кг ноос"}
];
var G4_MATH=[
 T("g4_as","➕","10000 дотор нэмэх, хасах","blue","Баганаар бичээд нэгжээс эхэлнэ. Нэмэхэд 10 болбол дээд оронд 1 нэмнэ. Хасахад дутвал дээд орноос 1 зээлнэ.",function(){return mkAdd4(3478,2659);},function(){return [mkAdd4(2456,1378),mkSub4(5032,2716),mkAdd4(3609,2785),mkSub4(7340,2585),mkAdd4(4527,3196),mkSub4(6215,3478)];}),
 T("g4_mul","✖️","Баганаар үржих","pink","2 оронтой тоог 1 оронтой тоогоор үржүүлнэ. Нэгжээс эхэлж, санах тоогоо аравт дээр нэмнэ.",function(){return mkMul(34,6);},function(){return [[24,3],[36,4],[47,5],[58,6],[29,7],[63,8]].map(function(p){return mkMul(p[0],p[1]);});}),
 T("g4_rem","➗","Үлдэгдэлтэй хуваах","green","Тэнцүү хуваагаад, илүү гарсныг үлдэгдэл гэнэ. Үлдэгдэл нь хуваагчаас бага байна.",function(){return mkRem(G4_REM[0]);},function(){return G4_REM.slice(1).map(mkRem);}),
 T("g4_word","🐑","2–3 алхамтай бодлого","yellow","Эхлээд юу мэдэгдэж, юу асууж байгааг ол. Дараа нь алхам алхмаар бод.",function(){return mkWordN(G4_WP[0]);},function(){return G4_WP.slice(1).map(mkWordN);})
];
function g4Math(){g2TopicMenu(G4_MATH,"Тоо бодох","🔢",home4);}

/* ---------- g. Бутархай ---------- */
var FR={"1/2":"½","1/4":"¼","3/4":"¾","1/3":"⅓"},FRW={"1/2":"хоёрны нэг (хагас)","1/4":"дөрөвний нэг","3/4":"дөрөвний гурав","1/3":"гуравны нэг"};
function pieSvg(n,k,col){col=col||"#F59E0B";var s='<svg class="frac" viewBox="0 0 120 120" width="120" height="120">',i,cx=60,cy=60,r=54;
 if(n===1)return s+'<circle cx="60" cy="60" r="54" fill="'+(k?col:"#fff")+'" stroke="#1F2A44" stroke-width="3"/></svg>';
 for(i=0;i<n;i++){var a0=i/n*2*Math.PI-Math.PI/2,a1=(i+1)/n*2*Math.PI-Math.PI/2;
  s+='<path d="M60 60 L'+(cx+r*Math.cos(a0)).toFixed(1)+' '+(cy+r*Math.sin(a0)).toFixed(1)+' A54 54 0 '+(a1-a0>Math.PI?1:0)+' 1 '+(cx+r*Math.cos(a1)).toFixed(1)+' '+(cy+r*Math.sin(a1)).toFixed(1)+' Z" fill="'+(i<k?col:"#fff")+'" stroke="#1F2A44" stroke-width="3"/>';}
 return s+'</svg>';}
function barSvg(n,k,col){col=col||"#34A36A";var w=240,s='<svg class="frac" viewBox="0 0 244 54" width="244" height="54">',i,sw=w/n;
 for(i=0;i<n;i++)s+='<rect x="'+(2+i*sw).toFixed(1)+'" y="2" width="'+sw.toFixed(1)+'" height="50" fill="'+(i<k?col:"#fff")+'" stroke="#1F2A44" stroke-width="3" rx="4"/>';return s+'</svg>';}
function fopts(ans,others){return mkOpts([ans].concat(others).map(function(x){return FR[x];})).map(function(o){return o;});}
function mkFracPic(story,svg,ans,others,n,k,thing){
 return {story:story,vis:svg,stages:[{q:"Аль бутархай вэ?",opts:fopts(ans,others),ans:FR[ans],hint:"Хэдэн тэнцүү хэсэгт хуваасныг тоол. Тэр нь доод тоо. Будсан хэсэг нь дээд тоо."}],
  steps:[{t:thing+" "+n+" тэнцүү хэсэгт хуваагдсан. Доод тоо нь "+n+".",v:svg},{t:"Будсан хэсэг "+k+". Дээд тоо нь "+k+".",v:svg},{t:"Хариу: "+FR[ans]+" — "+FRW[ans]+" ✅",v:svg}]};
}
function sheepRow(n,parts,em){var per=n/parts,s='<span class="grps">',i,j;for(i=0;i<parts;i++){s+='<span class="grp'+(i===0?" on":"")+'">';for(j=0;j<per;j++)s+='<i>'+em+'</i>';s+='</span>';}return s+'</span>';}
function mkFracNum(story,n,parts,em,what){
 var a=n/parts,f=parts===2?"1/2":"1/4";
 return {story:story,vis:'<span class="hw-eq">'+FR[f]+' · '+n+'</span>',stages:[{q:"Хэд вэ?",opts:uOpts(a,[a+1,a-1,n-parts,a*2]),ans:a,hint:FR[f]+" гэдэг нь "+parts+" тэнцүү хэсгийн нэг. "+n+" ÷ "+parts+" гэж бод."}],
  steps:[{t:FR[f]+" — "+FRW[f]+". "+n+" "+what+" "+parts+" тэнцүү бүлэг болгоно.",v:sheepRow(n,parts,em)},{t:n+" ÷ "+parts+" = "+a+".",v:sheepRow(n,parts,em)},{t:"Хариу: "+a+" ✅",v:sheepRow(n,parts,em)}]};
}
function mkFracCmp(x,y,ans,hint,thing){
 var nx=+x.split("/")[1],kx=+x.split("/")[0],ny=+y.split("/")[1],ky=+y.split("/")[0];
 var v='<span class="fcmp"><span>'+barSvg(nx,kx)+'<b>'+FR[x]+'</b></span><span>'+barSvg(ny,ky,"#3B82F6")+'<b>'+FR[y]+'</b></span></span>';
 return {story:"Аль нь их вэ? "+FR[x]+" уу, "+FR[y]+" үү?",stages:[{q:"Их бутархайг сонго.",opts:mkOpts([FR[x],FR[y],"Тэнцүү"]),ans:FR[ans],hint:hint}],
  steps:[{t:"Хоёр ижил "+thing+" авъя.",v:v},{t:"Зургаар харьцуулъя: аль будсан хэсэг нь урт вэ?",v:v},{t:"Хариу: "+FR[ans]+" их ✅",v:v}]};
}
var G4_FRAC=[
 T("f_pic","🍰","Зургаар таних","blue","Бүхэл зүйлийг тэнцүү хэсэгт хуваана. Доод тоо — хэдэн хэсэг. Дээд тоо — хэдэн хэсгийг авсан.",
  function(){return {steps:[{t:"Нэг бинийг 2 тэнцүү хуваавал нэг хэсэг нь ½ — хоёрны нэг буюу хагас.",v:pieSvg(2,1)},{t:"4 тэнцүү хуваавал нэг хэсэг нь ¼ — дөрөвний нэг.",v:pieSvg(4,1)},{t:"4 хэсгээс 3 хэсгийг авбал ¾ — дөрөвний гурав.",v:pieSvg(4,3)},{t:"3 тэнцүү хуваавал нэг хэсэг нь ⅓ — гуравны нэг.",v:pieSvg(3,1)},{t:"Ааруулыг ч ингэж хувааж болно: 4 хэсгийн 1 нь ¼.",v:barSvg(4,1)}]};},
  function(){return [mkFracPic("Ээж нэг бинийг 2 хүүхдэд тэнцүү хуваав. Нэг хүүхдэд хэд ногдох вэ?",pieSvg(2,1),"1/2",["1/3","1/4"],2,1,"Бин"),
   mkFracPic("Нэг урт ааруулыг 4 дүүдээ тэнцүү хуваав. Нэг дүүд хэд ногдох вэ?",barSvg(4,1),"1/4",["1/2","1/3"],4,1,"Ааруул"),
   mkFracPic("Нэг бинийг 3 хүүхэд тэнцүү хуваан идэв. Нэг хүүхдэд хэд ногдох вэ?",pieSvg(3,1),"1/3",["1/2","1/4"],3,1,"Бин"),
   mkFracPic("Бинийг 4 тэнцүү хэсэг болгоод, 3 хэсгийг нь идэв. Хэдийг нь идсэн бэ?",pieSvg(4,3),"3/4",["1/4","1/3"],4,3,"Бин")];},4),
 T("f_num","🐑","Тооны хэсэг, харьцуулах","green","Тооны ½ хэсгийг олохдоо 2 тэнцүү бүлэг болгоно. ¼ хэсгийг олохдоо 4 тэнцүү бүлэг болгоно.",
  function(){return mkFracNum("Хашаанд 10 ямаа байна. Үүний ½ нь цагаан ямаа. Хэдэн цагаан ямаа байна?",10,2,"🐐","ямааг");},
  function(){return [mkFracNum("Хотонд 8 хонь байна. Үүний ½ нь хар хонь. Хэдэн хар хонь байна?",8,2,"🐑","хонийг"),
   mkFracNum("12 хурганы ¼ нь бэлчээрт гарав. Хэдэн хурга гарсан бэ?",12,4,"🐑","хургыг"),
   mkFracCmp("1/2","1/4","1/2","Нэг ааруулыг 2 хүнд хуваавал том хэсэг, 4 хүнд хуваавал жижиг хэсэг ногдоно.","ааруул"),
   mkFracCmp("1/4","3/4","3/4","Хэсгүүд ижил хэмжээтэй. 1 хэсэг үү, 3 хэсэг үү — аль нь их вэ?","ааруул")];},4)
];
function g4Frac(){g2TopicMenu(G4_FRAC,"Бутархай","🍰",home4);}

/* ---------- h. Дүрс, хэмжээ ---------- */
function rectSvg(l,w,u){var sc=Math.min(220/l,130/w),W=l*sc,H=w*sc,x=(300-W)/2,y=30;
 return '<svg class="rectsvg" viewBox="0 0 300 '+(H+70)+'" width="300" height="'+(H+70)+'" font-family="Arial,sans-serif"><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" fill="#DCF5E3" stroke="#8B5A2B" stroke-width="6" stroke-dasharray="14 6"/>'+
  '<text x="150" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#12478F">'+l+' '+u+'</text><text x="150" y="'+(y+H+28)+'" text-anchor="middle" font-size="18" font-weight="800" fill="#12478F">'+l+' '+u+'</text>'+
  '<text x="'+(x-8)+'" y="'+(y+H/2+6)+'" text-anchor="end" font-size="18" font-weight="800" fill="#9C2456">'+w+'</text><text x="'+(x+W+8)+'" y="'+(y+H/2+6)+'" font-size="18" font-weight="800" fill="#9C2456">'+w+'</text><text x="150" y="'+(y+H/2+8)+'" text-anchor="middle" font-size="24">🐑</text></svg>';}
function gridSvg(l,w,rows){var c=Math.min(260/l,180/w,40),W=l*c,H=w*c,x=(300-W)/2,s='<svg class="rectsvg" viewBox="0 0 300 '+(H+10)+'" width="300" height="'+(H+10)+'">',i,j;
 for(j=0;j<w;j++)for(i=0;i<l;i++)s+='<rect x="'+(x+i*c)+'" y="'+(5+j*c)+'" width="'+c+'" height="'+c+'" fill="'+(rows&&j<rows?"#FFE58A":"#fff")+'" stroke="#3B82F6" stroke-width="2"/>';return s+'</svg>';}
function mkPer(l,w){var P=2*(l+w),sq=l===w;
 return {story:(sq?"Дөрвөлжин хашааны тал бүр "+l+" м.":"Тэгш өнцөгт хашааны урт "+l+" м, өргөн "+w+" м.")+" Хашааг тойрон нэг удаа алхвал хэдэн метр явах вэ?",vis:rectSvg(l,w,"м"),
  stages:[{q:"Периметр хэд вэ?",opts:uOpts(P,[l*w,l+w,P+2]).map(function(o){return {v:o.v,l:o.v+" м"};}),ans:P,txt:true,hint:"Хашаа 4 талтай. Бүх талыг нь нэмээрэй: "+l+" + "+w+" + "+l+" + "+w+"."}],
  steps:[{t:"Периметр гэдэг нь дүрсийг тойрсон бүх талын урт.",v:rectSvg(l,w,"м")},{t:"Хашаа 4 талтай: "+l+", "+w+", "+l+", "+w+"."},{t:"Нэмнэ: "+l+" + "+w+" + "+l+" + "+w+" = "+P+"."},{t:"Хариу: "+P+" м ✅"}]};}
function mkArea(l,w){var A=l*w;
 return {story:"Хурганы саравчны шалыг 1 м урт, 1 м өргөн хавтангаар хучих гэнэ. Шал нь "+l+" м урт, "+w+" м өргөн. Хэдэн хавтан хэрэгтэй вэ?",vis:gridSvg(l,w,0),
  stages:[{q:"Талбай хэд вэ?",opts:uOpts(A,[2*(l+w),l+w,A+l]),ans:A,hint:"Нэг мөрөнд хэдэн дөрвөлжин байна? Хэдэн мөр байна? Үржүүлээрэй."}],
  steps:[{t:"Нэг мөрөнд "+l+" дөрвөлжин байна.",v:gridSvg(l,w,1)},{t:"Нийт "+w+" мөр байна.",v:gridSvg(l,w,w)},{t:"Тоолохын оронд үржүүлнэ: урт × өргөн = "+l+" × "+w+" = "+A+"."},{t:"Хариу: "+A+" хавтан. Талбай нь "+A+" квадрат метр ✅"}]};}
function mkConv(story,ans,unit,others,hint,steps){return {story:story,stages:[{q:"Хариу хэд вэ?",txt:true,opts:uOpts(ans,others).map(function(o){return {v:o.v,l:o.v+" "+unit};}),ans:ans,hint:hint}],steps:steps.map(function(t){return {t:t};})};}
var G4_GEO=[
 T("geo_p","🧱","Периметр","orange","Хашааг тойрон алхвал периметрийг олно: бүх талын уртыг нэмнэ.",function(){return mkPer(6,4);},function(){return [mkPer(8,5),mkPer(12,7),mkPer(10,10),mkPer(15,6),mkPer(20,9)];},5),
 T("geo_a","🟨","Талбай","yellow","Талбайг жижиг дөрвөлжин тоолж олно. Хурдан арга: урт × өргөн.",function(){return mkArea(3,2);},function(){return [mkArea(4,3),mkArea(5,2),mkArea(6,4),mkArea(7,3),mkArea(8,5)];},5),
 T("geo_m","🥛","кг, г, л, мл","blue","1 кг = 1000 г. 1 л = 1000 мл.",function(){return mkConv("3 кг ааруул хэдэн грамм вэ?",3000,"г",[300,30],"",["1 кг = 1000 г.","3 кг = 3 × 1000 г.","3 × 1000 = 3000.","Хариу: 3000 г ✅"]);},
  function(){return [mkConv("2 кг ноос хэдэн грамм вэ?",2000,"г",[200,20000],"1 кг = 1000 г. 2 × 1000 гэж бод.",["1 кг = 1000 г.","2 × 1000 = 2000.","Хариу: 2000 г ✅"]),
   mkConv("3000 мл сүү хэдэн литр вэ?",3,"л",[30,300],"1000 мл = 1 л. 3000 дотор хэдэн 1000 байна вэ?",["1000 мл = 1 л.","3000 ÷ 1000 = 3.","Хариу: 3 л ✅"]),
   mkConv("1 л 500 мл айраг хэдэн мл вэ?",1500,"мл",[1050,150],"1 л = 1000 мл. Дээр нь 500 мл нэм.",["1 л = 1000 мл.","1000 + 500 = 1500.","Хариу: 1500 мл ✅"]),
   mkConv("4 кг 200 г ноос хэдэн грамм вэ?",4200,"г",[420,4020],"4 кг = 4000 г. Дээр нь 200 г нэм.",["4 кг = 4000 г.","4000 + 200 = 4200.","Хариу: 4200 г ✅"]),
   mkConv("Саванд 3 л сүү байв. 750 мл сүүгээр цай чанав. Хэдэн мл сүү үлдэв?",2250,"мл",[2750,2350],"Эхлээд литрийг мл болго: 3 × 1000. Дараа нь 750 хас.",["3 л = 3000 мл.","3000 − 750 = 2250.","Хариу: 2250 мл ✅"])];},5)
];
function g4Geo(){g2TopicMenu(G4_GEO,"Дүрс, хэмжээ","📐",home4);}

/* ---------- i. Хүрд хурдны сорил ---------- */
function sp4(){if(!g2.g4sp)g2.g4sp={best:0,miss:{}};return g2.g4sp;}
function spKey(a,b){return Math.min(a,b)+" × "+Math.max(a,b);}
function spTop(k){var m=sp4().miss;return Object.keys(m).filter(function(x){return m[x]>0;}).sort(function(x,y){return m[y]-m[x];}).slice(0,k);}
function g4Speed(){
 var p=sp4(),tops=spTop(6),kids=[h("div",{class:"msg",style:"font-size:24px"},["3–9 хүрдийн холимог, хүнд баримт ихтэй. Нэг минутад хэдийг зөв бодохоо үзье! Зөв бодох нь хурдаас чухал."]),h("div",{class:"msg"},["🥇 Миний дээд дүн: ⭐ "+p.best])];
 kids.push(btn("ctrl primary","▶ Эхлэх",g4SpeedRun,"font-size:32px;min-height:90px"));
 kids.push(h("h3",{class:"tip-h"},["🎯 Хамгийн их алддаг баримтууд"]));
 if(!tops.length)kids.push(h("p",{class:"tip-p"},["Одоогоор алдаа алга. Сорил өгсний дараа энд гарна 🙂"]));
 else{kids.push(h("div",{class:"misslist"},tops.map(function(k){return h("span",{class:"miss"},[k+" = ?",h("small",{},[" · "+p.miss[k]+" удаа"])]);})));
  kids.push(btn("ctrl","🔁 Эдгээрийг давтах",g4SpeedReview));}
 mount([top(true),h("h2",{class:"screen-title"},["⏱ Хүрд хурдны сорил"]),h("div",{class:"card"},kids),bk("◀ Буцах",home4)]);
}
function spFac(){var r=Math.random();
 if(r<0.68){var H=[6,7,8,9];return H[Math.floor(Math.random()*4)];}
 return 3+Math.floor(Math.random()*3);}
function spPair(){var a=spFac(),b=spFac();
 if(Math.random()<0.09){if(Math.random()<0.5)a=2;else b=2;}
 return [a,b];}
function spSwap(n){var t=String(n);if(t.length<2)return 0;var r=parseInt(t.split("").reverse().join(""),10);return r===n?0:r;}
function spDistr(a,b){var ans=a*b,c=[],u=[];
 [a*(b+1),a*(b-1),(a+1)*b,(a-1)*b,spSwap(ans)].forEach(function(x){if(x>0&&x!==ans&&c.indexOf(x)<0)c.push(x);});
 c=shuffle(c);
 [ans+10,ans-10,ans+2,ans-2].forEach(function(x){if(x>0&&x!==ans&&c.indexOf(x)<0)c.push(x);});
 return c.slice(0,3);}
function spOpts(a,b){return shuffle([a*b].concat(spDistr(a,b)));}
function spGen(){var f=spPair(),a=f[0],b=f[1];return {a:a,b:b,ans:a*b,opts:spOpts(a,b)};}
function g4SpeedRun(){
 var left=60,score=0,tried=0,q=spGen(),last=null,missed=[],root=h("div",{class:"card qa"});
 mount([top(true),h("h2",{class:"screen-title"},["⏱ Хурдны сорил"]),root]);
 window.__spAns=function(){return q.ans;};
 function draw(){
  root.innerHTML="";
  var bar=h("div",{class:"bar"},[h("div",{class:left<=10?"low":"",style:"width:"+Math.max(0,Math.min(100,left/60*100))+"%"})]),ans=h("div",{class:"answers"});
  q.opts.forEach(function(o){ans.appendChild(h("button",{class:"ans",style:toneStyle(KID_ORDER[(o+2)%KID_ORDER.length]),"aria-label":"Хариу "+o,onclick:function(){var k=spKey(q.a,q.b);if(o===q.ans){score++;last="ok";}else{last="no";var m=sp4().miss;m[k]=(m[k]||0)+1;if(missed.indexOf(k)<0)missed.push(k);}tried++;q=spGen();draw();}},[String(o)]));});
  [h("div",{class:"timer-row"},[h("span",{},["⏱ "+Math.max(left,0)]),h("span",{},["⭐ "+score])]),bar,h("div",{class:"equation"},[q.a+" × "+q.b+" = ?"]),ans,h("div",{class:"msg"},[last==="ok"?"Зөв! 👏":last==="no"?"Зүгээр, энэ баримтыг дараа давтъя!":"Бод, хариугаа товш."])].forEach(function(x){root.appendChild(x);});
 }
 draw();
 timerId=setInterval(function(){left--;if(left<=0){stopTimer();fin();}else draw();},1000);
 window.__qEnd=function(){stopTimer();fin();};
 function fin(){
  var p=sp4(),prev=p.best,isBest=score>p.best;if(isBest)p.best=score;g2save();if(score>0)addStars(Math.min(score,10));
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[isBest&&score>0?"🥇":"🎉"]),h("h2",{},["Сорил дууслаа! 🎉"]),h("p",{style:"font-size:44px"},["⭐ "+score+" зөв"]),
   h("p",{},["Бодсон: "+tried+" · Зөв: "+score]),h("p",{},[isBest&&score>0?(prev>0?"Шинэ дээд дүн! Өмнөхөөсөө сайн боллоо 🥇":"Чиний анхны дээд дүн! 🥇"):"Миний дээд дүн: ⭐ "+p.best]),
   missed.length?h("div",{},[h("p",{},["Эдгээрийг давтаарай:"]),h("div",{class:"misslist"},missed.map(function(k){return h("span",{class:"miss"},[k+" = ?"]);}))]):h("p",{},["Нэг ч алдаагүй! 🌟"]),
   btn("ctrl primary","🔁 Дахин оролдох",g4SpeedRun),missed.length?btn("ctrl","🎯 Алдсанаа давтах",g4SpeedReview):null,btn("ctrl","◀ Хурдны сорил",g4Speed)])]);
  if(score>0)confetti();
 }
}
function spItem(k){var ab=k.split(" × ").map(Number),a=ab[1],b=ab[0],p=a*b,k1=b-1;
 return {eq:a+" × "+b+" = ?",big:true,stages:[{q:"Хариу хэд вэ?",opts:spOpts(a,b).map(function(x){return {v:x,l:String(x)};}),ans:p,hint:"Мэддэг баримтаасаа эхэл: "+a+" × "+k1+" = "+(a*k1)+". Дээр нь нэг бүлэг нэм."}],
  steps:[{t:a+" × "+b+" гэдэг нь "+b+" ширхэг "+a+" гэсэн үг.",v:grpHtml(b,a,"🐑")},{t:"Мэддэг баримт: "+a+" × "+k1+" = "+(a*k1)+"."},{t:"Дээр нь нэг бүлэг нэмнэ: "+(a*k1)+" + "+a+" = "+p+"."},{t:"Хариу: "+p+" ✅"}]};}
function g4SpeedReview(){var keys=spTop(8);if(!keys.length)return g4Speed();
 qzRun({title:"🎯 Алддаг баримтаа давтах",items:keys.map(spItem),back:g4Speed,backLabel:"◀ Хурдны сорил",again:g4SpeedReview,onDone:function(g,n){var m=sp4().miss;keys.forEach(function(k){m[k]=Math.max(0,(m[k]||0)-1);if(!m[k])delete m[k];});g2save();return "Давтлага хийлээ. Алддаг жагсаалт багаслаа 👍";}});}

/* ---------- j. Даалгавар ---------- */
var G4_HW=[
 T("h4_mul","✖️","Үржих баганаар","blue","Нэгжээс эхэлж үржүүлнэ. Санах тоогоо аравт дээр нэмнэ.",function(){return mkMul(45,3);},function(){return [[13,6],[27,3],[42,5],[56,4],[38,7],[19,9]].map(function(p){return mkMul(p[0],p[1]);});}),
 T("h4_rem","➗","Үлдэгдэлтэй хуваах","green","Тэнцүү хуваагаад, илүү гарсныг үлдэгдэл гэнэ.",function(){return mkRem(G4_REM_HW[0]);},function(){return G4_REM_HW.slice(1).map(mkRem);}),
 T("h4_frac","🍰","Бутархай","pink","Доод тоо — хэдэн тэнцүү хэсэг. Дээд тоо — хэдэн хэсгийг авсан.",function(){return mkFracNum("Хотонд 16 хонь байна. Үүний ¼ нь хар хонь. Хэдэн хар хонь байна?",16,4,"🐑","хонийг");},
  function(){return [mkFracNum("20 ааруулын ¼ нь дүүгийнх. Дүүд хэдэн ааруул ногдох вэ?",20,4,"🧀","ааруулыг"),mkFracNum("6 хурганы ½ нь цагаан. Хэдэн цагаан хурга байна?",6,2,"🐑","хургыг"),mkFracNum("Хашаанд 14 ямаа байна. Үүний ½ нь хар ямаа. Хэдэн хар ямаа байна?",14,2,"🐐","ямааг"),
   mkFracPic("Ээж бинийг 4 тэнцүү хэсэг болгоод, 3 хэсгийг нь бидэнд өгөв. Бид хэдийг нь авсан бэ?",pieSvg(4,3),"3/4",["1/4","1/3"],4,3,"Бин"),mkFracPic("Ааруулыг 2 тэнцүү хуваав. Нэг хэсэг нь хэд вэ?",barSvg(2,1),"1/2",["1/3","1/4"],2,1,"Ааруул"),
   mkFracCmp("1/3","1/2","1/2","Нэг бинийг 2 хүнд хуваах уу, 3 хүнд хуваах уу? Цөөн хүнд хуваавал хэсэг нь том.","бин")];}),
 T("h4_gram","🔤","Үг зүй","purple","Үг бүрт асуулт тавь: юу? хэн? · юу хийв? · ямар?",function(){return {vis:'<div class="gsent"><span class="gchip a">Бяцхан</span> <span class="gchip n">ишиг</span> <span class="gchip v">үсрэв.</span></div>',
   steps:[{t:"«Бяцхан ишиг үсрэв.» Үг бүрт асуулт тавья."},{t:"Ямар ишиг? — бяцхан. Тэмдэг нэр.",v:'<span class="gchip a">бяцхан</span>'},{t:"Юу үсрэв? — ишиг. Нэр үг.",v:'<span class="gchip n">ишиг</span>'},{t:"Ишиг юу хийв? — үсрэв. Үйл үг ✅",v:'<span class="gchip v">үсрэв</span>'}]};},function(){return G4_GRAM_HW.map(mkGram);})
];
function g4Hw(){g2TopicMenu(G4_HW,"Даалгавар","🎒",home4);}


/* ================= 5-р анги ================= */
function home5(){
 save("bn_grade",5);
 mount([top(false),h("h1",{class:"title"},["Бяцхан найз 🐑"]),
  h("p",{class:"sub"},["5-р анги · Хамт сурья!"]),gateNote(),
  subjectMenu(5,[
   gb("menu-btn c-blue","📖 Эх задлан ойлгох",g5Read,true),
   gb("menu-btn c-green","🦌 Ан амьтан",function(){anMenu(5);},false),
   gb("menu-btn c-green","✍️ Эх зохиох",g5Essay,false),
   gb("menu-btn c-purple","🧩 Өгүүлбэрийн гишүүн",g5Mem,false),
   gb("menu-btn c-pink","📏 Зөв бичих",g5Rules,false),
   gb("menu-btn c-blue","🎧 Цээж бичиг",function(){bnNewDictMenu(5);},false),
   gb("menu-btn c-orange","🔢 Тоо бодох",g5Math,true),
   gb("menu-btn c-yellow","🍰 Бутархай ба аравтын бутархай",g5Frac,false),
   gb("menu-btn c-blue","💯 Хувь",g5Pct,false),
   gb("menu-btn c-green","📦 Талбай, эзлэхүүн",g5Vol,false),
   gb("menu-btn c-purple","🎒 Даалгавар",g5Hw,false),
   btn("ctrl","🎓 Анги солих",gradePicker)],home5)]);
}

/* ---------- a. Эх задлан ойлгох ---------- */
var G5_TEXTS=[
 {id:"t1",icon:"🐫",title:"Ухаантай ботго (үлгэр)",s:["Эрт урьд цагт говийн нэгэн айлд бяцхан ботго байжээ.","Ботго ээжийнхээ хажуунаас холдохгүй, үргэлж дагаж явдаг байв.","Нэгэн өдөр сүрэг холын бэлчээрт гарчээ.","Ботго сонин цэцэг харж, сүргээсээ хоцорчээ.","Удалгүй харанхуй болж, ботго их айжээ.","Тэр үед бутны цаанаас саарал чоно гарч ирэв.","«Чи төөрсөн үү? Би чамайг гэрт чинь хүргэж өгье» гэж чоно зальтай хэлэв.","Ботго айсан ч тайван бодов.","Ботго ээжийнхээ «Танихгүй амьтныг бүү дага» гэсэн сургаалыг санав.","Тэгээд чонод «Миний ээж удахгүй ирнэ. Тэр чамаас хамаагүй том» гэж хэлэв.","Ботго чангаар буйлан ээжийгээ дуудав.","Холоос ээж тэмээ нь буйлан хариу дуудаж, гүйн ирэв.","Том тэмээг хараад чоно айж, зугтан одов.","Ээж нь ботгоо үнэрлэн, их баярлав.","Тэр өдрөөс хойш ботго сүргээсээ хэзээ ч хоцордоггүй болжээ.","Ухаан, тайван зан аюулаас авардаг гэдэг нь энэ дээ."],
  q:[["Бутны цаанаас юу гарч ирэв?",["Саарал чоно","Үнэг","Ээж тэмээ"],[5]],
     ["Энэ үлгэрийн гол санаа юу вэ?",["Ухаан, тайван зан аюулаас авардаг","Говьд цэцэг ургадаг","Чоно саарал өнгөтэй"],[15]],
     ["Зохиогч энэ үлгэрийг юуны тулд бичсэн бэ?",["Аюулд тайван байж, ухаанаа ашиглахыг сургахын тулд","Тэмээний өнгийг заахын тулд","Говийн цэцгийг тоолохын тулд"],[7,15]],
     ["Харанхуй болоход ботго ямар байсан бэ?",["Их айсан","Их баярласан","Уурласан"],[4]],
     ["Чоно яагаад зугтсан бэ?",["Том тэмээг хараад айсан учраас","Өлссөн учраас","Ботго түүнийг хөөсөн учраас"],[12]],
     ["«Зальтай» гэдэг нь энд ямар утгатай вэ?",["Заль мэх хийж, хуурах гэсэн","Эелдэг, сайхан сэтгэлтэй","Хурдан гүйдэг"],[6]]]},
 {id:"t2",icon:"🐎",title:"Тахь",s:["Тахь бол дэлхийд ховор зэрлэг адуу юм.","Түүнийг Пржевальскийн адуу гэж бас нэрлэдэг.","Тахь гэрийн адуунаас намхан, бүдүүн биетэй.","Зүс нь шаргал, хэвлий нь цайвар өнгөтэй.","Дэл нь богино бөгөөд босоо ургадаг.","Нурууных нь дагуу хар судал байдаг.","Тахь сүргээрээ амьдардаг.","Эрт дээр үед тахь Монголын тал нутагт олон байжээ.","Гэвч нэгэн үе байгальд устаж, огт үзэгдэхгүй болсон.","Азаар амьтны хүрээлэнд цөөн тахь үлдсэн байв.","Хүмүүс тэднийг арчилж, тоог нь өсгөсөн.","Дараа нь тахийг эх нутагт нь буцаан авчирчээ.","Одоо тахь Хустайн нуруунд чөлөөтэй бэлчдэг.","Тахийг хамгаалснаар ховор амьтан устахаас аврагдсан.","Байгаль, амьтнаа хамгаалах нь бидний үүрэг юм."],
  q:[["Тахийн дэл ямар байдаг вэ?",["Богино, босоо","Урт, унжсан","Огт байхгүй"],[4]],
     ["Энэ эхийн гол санаа юу вэ?",["Ховор тахийг хамгаалж, эх нутагт нь эргүүлэн авчирсан","Тахь шаргал зүстэй","Амьтны хүрээлэн том"],[11,13]],
     ["Зохиогч энэ эхийг юуны тулд бичсэн бэ?",["Тахийн тухай мэдээлэл өгч, хамгаалахыг уриалахын тулд","Инээдтэй үлгэр ярихын тулд","Морь уралдааныг заахын тулд"],[0,14]],
     ["«Азаар» гэдэг үг зохиогчийн ямар сэтгэлийг харуулж байна вэ?",["Баярлаж, талархаж байгааг","Уурлаж байгааг","Айж байгааг"],[9]],
     ["Яагаад тахь устахаас аврагдсан бэ?",["Хүмүүс арчилж, тоог нь өсгөөд эх нутагт нь авчирсан учраас","Тахь хурдан гүйдэг учраас","Тахь намхан учраас"],[10,11]],
     ["«Ховор» гэдэг нь энд юу гэсэн үг вэ?",["Цөөхөн, олдоход хэцүү","Маш олон","Том биетэй"],[0]]]},
 {id:"t3",icon:"🔥",title:"Түвшингийн зориг",s:["Хаврын нэгэн салхитай өдөр Түвшин хурга хариулж явлаа.","Гэнэт холын толгойн цаанаас утаа баагиж харагдав.","Түвшин «Тал хээрийн түймэр байх» гэж бодоод айж эхлэв.","Хаврын хуурай өвс маш хурдан шатдаг гэж аав нь хэлдэг байсан.","Салхи түймрийг тэдний зүг туун ирж байв.","Түвшин айсан ч сандарсангүй.","Тэр хурганууддаа голын зүг хурдан туув.","Голын эрэгт нойтон, ногоон газар байсан тул гал хүрэхгүй гэдгийг тэр мэдэж байв.","Дараа нь хамгийн ойрын айл руу гүйж очоод томчуудад хэлэв.","Томчууд даруй сум руу утасдаж, гал унтраах хүмүүсийг дуудав.","Олон хүн нийлж, оройн бүрийд түймрийг унтраав.","Түвшингийн хурганууд бүгд эсэн мэнд үлдэв.","Сумын дарга Түвшинд талархал илэрхийлэв.","«Чи зоригтой төдийгүй ухаалаг байж, томчуудад цагт нь хэлсэн нь зөв» гэж тэр хэлэв.","Түвшин ичингүйрэн инээмсэглэв.","Тэр өдөр Түвшин аюулд тайван байх нь ямар чухал болохыг ойлгожээ."],
  q:[["Түвшин хурганаа хаашаа туусан бэ?",["Голын зүг","Уулын орой руу","Түймрийн зүг"],[6]],
     ["Энэ өгүүллэгийн гол санаа юу вэ?",["Түвшин аюулд тайван, ухаалаг байж хурганаа аварсан","Хавар салхитай байдаг","Сумын дарга ирсэн"],[11,15]],
     ["Зохиогч энэ өгүүллэгийг юуны тулд бичсэн бэ?",["Аюулд тайван байж, томчуудад цагт нь хэлэхийг сургахын тулд","Гол хаана байдгийг заахын тулд","Хурга тоолохыг заахын тулд"],[13,15]],
     ["Утааг хараад Түвшин ямар байсан бэ?",["Айсан ч сандраагүй","Баярласан","Уурласан"],[2,5]],
     ["Яагаад голын эрэгт гал хүрэхгүй байсан бэ?",["Тэнд нойтон, ногоон газар байсан учраас","Тэнд олон хүн байсан учраас","Тэнд салхигүй байсан учраас"],[7]],
     ["«Сандарсангүй» гэдэг нь энд юу гэсэн үг вэ?",["Тайван байж, юу хийхээ мэдэж байв","Маш их уйлав","Унтаж байв"],[5]]]},
 {id:"t4",icon:"🏔️",title:"Миний эх орны байгаль",s:["Монгол орон уудам, үзэсгэлэнт байгальтай.","Баруун хэсэгт нь өндөр сүрлэг Алтайн нуруу оршдог.","Төв хэсэгт нь Хангайн нуруу бий.","Хойд хэсгээрээ өтгөн ой, тайгатай.","Тэнд хус, нарс, шинэс ургаж, буга, хандгай амьдардаг.","Хөвсгөл нуур тунгалаг, цэнгэг устай.","Зүүн хэсэгт нь өргөн уудам тал хээр бий.","Тал хээрээр зээр сүргээрээ гүйлдэнэ.","Өмнөд хэсэгт нь Говь нутаг оршино.","Говьд хоёр бөхт тэмээ олон байдаг.","Тэмээ ус уулгүй олон хоног явж чаддаг.","Манай орон дөрвөн улиралтай, өвөл нь хүйтэн, зун нь дулаан.","Энэ бүх байгалийн баялаг бол бидний эрдэнэс юм.","Гэвч хог хаягдал, ой модны түймэр байгальд их хор хөнөөл учруулдаг.","Тиймээс бид мод тарьж, усаа цэвэр байлгах ёстой.","Эх орныхоо байгалийг хайрлах нь хүн бүрийн үүрэг."],
  q:[["Монголын баруун хэсэгт ямар нуруу оршдог вэ?",["Алтайн нуруу","Хангайн нуруу","Хэнтийн нуруу"],[1]],
     ["Энэ эхийн гол санаа юу вэ?",["Монгол орны байгаль үзэсгэлэнтэй, бид түүнийг хамгаалах ёстой","Говьд тэмээ олон","Хөвсгөл нуур тунгалаг"],[0,15]],
     ["Зохиогч энэ эхийг юуны тулд бичсэн бэ?",["Эх орны байгалийг танилцуулж, хайрлахыг уриалахын тулд","Тэмээ худалдахын тулд","Өвлийн хүйтнийг гомдоллохын тулд"],[0,15]],
     ["Зохиогч эх орныхоо байгалийн талаар ямар сэтгэлтэй байна вэ?",["Бахархаж, хайрладаг","Уйдсан","Айдаг"],[12]],
     ["Яагаад бид мод тарьж, усаа цэвэр байлгах ёстой вэ?",["Хог хаягдал, түймэр байгальд хор хөнөөл учруулдаг учраас","Тэмээ ус уудаггүй учраас","Өвөл хүйтэн учраас"],[13,14]],
     ["«Баялаг» гэдэг нь энд юу гэсэн үг вэ?",["Үнэ цэнэтэй, их зүйл","Хог хаягдал","Жижиг амьтан"],[12]]]},
 {id:"t5",icon:"🐏",title:"Аргаль",s:["Аргаль бол зэрлэг хонь юм.","Аргаль тугалмайтны багт багтдаг хивэгч амьтан.","Тугалмайтан гэдэг нь туурайтай амьтдыг хэлнэ.","Хивэгч амьтан идсэн хоолоо буцааж зажилдаг.","Аргалийн биеийн зүс хүрэн бор, хүрэвтэр, хэвлий нь цайвар.","Аргаль урт хөлтэй, уул хадтай газар амьдардаг.","Аргаль Төв Азид тархсан.","Эрийг нь угалз, эмийг нь аргаль гэнэ.","Угалзын эвэр маш сүрлэг.","Аргаль Монгол Улсын Улаан номд орсон.","Тиймээс аргалийг агнахыг хориглодог.","Байгаль, ан амьтнаа хайрлаж хамгаалъя."],
  vocab:[["Тугалмайтан","туурайтай амьтад"],["Хивэгч","идсэн хоолоо буцааж зажилдаг амьтан"],["Зүс","амьтны үсний өнгө"],["Хүрэвтэр","бага зэрэг хүрэн өнгөтэй"],["Тархах","олон газар байх"],["Сүрлэг","сүртэй, гоёмсог"]],
  q:[["Аргаль ямар амьтан бэ?",["Зэрлэг хонь","Зэрлэг адуу","Зэрлэг тэмээ"],[0]],
     ["Энэ эхийн гол санаа юу вэ?",["Аргалийг таньж мэдээд, хамгаалах хэрэгтэй","Уул өндөр байдаг","Хонь олон байдаг"],[9,11]],
     ["Зохиогч энэ эхийг юуны тулд бичсэн бэ?",["Аргалийн тухай танилцуулж, хамгаалахыг уриалахын тулд","Ан агнахыг заахын тулд","Уулын өндрийг хэмжихийн тулд"],[0,11]],
     ["Эр аргалийг юу гэж нэрлэдэг вэ?",["Угалз","Хурга","Ботго"],[7]],
     ["Аргалийн биеийн зүс ямар вэ?",["Хүрэн бор, хүрэвтэр","Цагаан","Хар"],[4]],
     ["«Сүрлэг» гэдэг нь ямар утгатай вэ?",["Сүртэй, гоёмсог","Жижигхэн","Өнгөгүй"],[8]]]}
];
function g5Read(){
 var btns=G5_TEXTS.map(function(t,i){var b=g2.badge["g5"+t.id]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){if(i>=2&&!hasAccess()){openPaywall();return;}g5ReadQuiz(i);}},[h("span",{},[(i>=2&&!hasAccess()?"🔒 ":"")+t.icon+" "+t.title]),h("span",{class:"hw-badge"},[(i>=2&&!hasAccess())?"🔒 Бүтэн эрх":"⭐ "+b+" / 6"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📖 Эх задлан ойлгох"]),h("p",{class:"sub"},["Эхээ анхааралтай уншаад, 6 асуултад хариул!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home5)]);
}
function g5ReadQuiz(i){var t=G5_TEXTS[i];qzRun({title:t.icon+" "+t.title,items:readItems(t),back:g5Read,backLabel:"◀ Бусад эх",again:function(){g5ReadQuiz(i);},onDone:function(g){setBadge("g5"+t.id,g);return "";}});}

/* ---------- b. Эх зохиох ---------- */
var G5_PARTS=[{k:"a",name:"Оршил",icon:"🚪",need:"1–3 өгүүлбэр",min:1,max:3},{k:"b",name:"Нэгдүгээр санаа",icon:"1️⃣",need:"2–4 өгүүлбэр",min:2,max:4,idea:true},{k:"c",name:"Хоёрдугаар санаа",icon:"2️⃣",need:"2–4 өгүүлбэр",min:2,max:4,idea:true},{k:"d",name:"Гуравдугаар санаа (заавал биш)",icon:"3️⃣",need:"0–4 өгүүлбэр",min:0,max:4,idea:true},{k:"e",name:"Дүгнэлт",icon:"🏁",need:"1–3 өгүүлбэр",min:1,max:3}];
var G5_STARTERS={a:["Би ... гэж боддог.","... нь маш чухал.","Олон хүн ... гэж асуудаг."],b:["Нэгдүгээрт, ...","Жишээлбэл, ...","Учир нь ..."],c:["Хоёрдугаарт, ...","Жишээлбэл, ...","Бас ..."],d:["Гуравдугаарт, ...","Жишээлбэл, ..."],e:["Иймээс ...","Дүгнэж хэлэхэд, ...","Эцэст нь хэлэхэд, ..."]};
var G5_LINKS=["нэгдүгээрт","хоёрдугаарт","гуравдугаарт","жишээлбэл","учир нь","гэвч","иймээс"];
var G5_MODEL={a:["Монгол хүн эрт дээр үеэс малтай хамт амьдарч ирсэн.","Би малаа хайрлах ёстой гэж боддог."],
 b:["Нэгдүгээрт, мал бидэнд хоол хүнс өгдөг.","Жишээлбэл, үнээ сүү, хонь мах өгдөг.","Сүүгээр бид тараг, ааруул хийдэг."],
 c:["Хоёрдугаарт, мал бидэнд хувцас, гэр өгдөг.","Жишээлбэл, хонины ноосоор эсгий хийж, гэрээ бүрдэг."],
 d:["Гуравдугаарт, мал бол бидний найз.","Жишээлбэл, морь эзнээ хол газар хүргэж, нохой малыг манадаг."],
 e:["Иймээс бид малаа хайрлаж, сайн арчлах ёстой.","Малаа хайрласан хүнийг мал нь ч хайрладаг."]};
function model5Html(hl){return '<div class="part3">'+G5_PARTS.map(function(p){return '<div class="pblk'+(hl&&hl.indexOf(p.k)>=0?" on":"")+(hl&&hl.indexOf(p.k)<0?" dim":"")+'"><b>'+p.icon+" "+p.name.replace(" (заавал биш)","")+'</b><p>'+G5_MODEL[p.k].join(" ")+'</p></div>';}).join("")+'</div>';}
var G5_ESSAY=[
 {id:"e1",icon:"🌳",title:"Яагаад байгалиа хамгаалах ёстой вэ?",q:{a:"Байгаль яагаад чухал вэ? Гол санаагаа нэг өгүүлбэрээр бич.",b:"Нэг шалтгаан ба жишээ: ус, мод, амьтан ...",c:"Өөр нэг шалтгаан ба жишээ.",d:"Бас нэг шалтгаан байна уу?",e:"Иймээс бид юу хийх ёстой вэ?"}},
 {id:"e2",icon:"🐑",title:"Малчин хүний ажил яагаад чухал вэ?",q:{a:"Малчны ажлын тухай гол санаагаа бич.",b:"Малчид бидэнд юу өгдөг вэ? Жишээ.",c:"Малчид ямар хөдөлмөр гаргадаг вэ? Жишээ.",d:"Өөр шалтгаан байна уу?",e:"Малчдад бид яаж талархах вэ?"}},
 {id:"e3",icon:"📚",title:"Яагаад ном унших хэрэгтэй вэ?",q:{a:"Ном унших нь чухал гэж үү? Гол санаагаа бич.",b:"Ном бидэнд юу заадаг вэ? Жишээ.",c:"Ном уншихад ямар сайхан байдаг вэ? Жишээ.",d:"Өөр шалтгаан байна уу?",e:"Иймээс чи юу хийх вэ?"}},
 {id:"e4",icon:"🤝",title:"Сайн найз ямар байх ёстой вэ?",q:{a:"Сайн найз гэж хэнийг хэлэх вэ?",b:"Нэг чанар ба жишээ: тусархаг, үнэнч ...",c:"Өөр нэг чанар ба жишээ.",d:"Бас нэг чанар байна уу?",e:"Чи өөрөө ямар найз байхыг хүсдэг вэ?"}}
];
var E5={},G5_TIPCHK=[false,false,false,false,false];
function g5Essay(){
 mount([top(true),h("h2",{class:"screen-title"},["✍️ Эх зохиох"]),h("p",{class:"sub"},["Оршил · 2–3 үндсэн санаа · Дүгнэлт"]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-blue",onclick:g5EssayLearn},[h("span",{},["📘 Зохион бичлэг ямар бүтэцтэй вэ?"]),h("span",{class:"hw-badge"},["Жишээ: «Яагаад малаа хайрлах ёстой вэ?»"])]),
   h("button",{class:"menu-btn hw-btn c-yellow",onclick:function(){g5EssayTips(g5Essay);}},[h("span",{},["💡 Эх зохиох зөвлөмж"]),h("span",{class:"hw-badge"},["Гол санаа, шалтгаан, жишээ"])]),
   h("button",{class:"menu-btn hw-btn c-green",onclick:g5EssayTopics},[h("span",{},["✍️ Бичих"]),h("span",{class:"hw-badge"},["4 сэдэв"])])]),bk("◀ Буцах",home5)]);
}
function g5EssayLearn(){
 g2Stepper({title:"📘 Зохион бичлэгийн бүтэц",intro:"Жишээ зохион бичлэг: «Яагаад малаа хайрлах ёстой вэ?»",vis:model5Html(null),
  steps:[{t:"Зохион бичлэг 3 том хэсэгтэй: оршил, үндсэн санаанууд, дүгнэлт.",v:model5Html(null)},
   {t:"Оршил: сэдвээ танилцуулаад, гол санаагаа нэг өгүүлбэрээр хэлнэ: «Би ... гэж боддог.»",v:model5Html("a")},
   {t:"Үндсэн санаа бүр нэг шалтгаантай. «Нэгдүгээрт, хоёрдугаарт» гэж эхэлнэ.",v:model5Html("bcd")},
   {t:"Шалтгаан бүрт «Жишээлбэл, ...» гэж нэг жишээ өгнө.",v:model5Html("bc")},
   {t:"Дүгнэлт: гол санаагаа өөрөөр дахин хэлнэ. «Иймээс ...» гэж эхэлж болно.",v:model5Html("e")}],
  back:g5Essay,backLabel:"◀ Буцах",endBtns:[{label:"💡 Зөвлөмж",fn:function(){g5EssayTips(g5Essay);}},{label:"✍️ Бичих",primary:true,fn:g5EssayTopics}]});
}
function g5EssayTips(backFn){
 var steps=[["🎯","Гол санаагаа тодорхойлох","Оршилд гол санаагаа нэг өгүүлбэрээр бич: «Би ... гэж боддог.»"],
  ["🗺️","Төлөвлөх","2–3 шалтгаан сонго. Шалтгаан бүрт нэг жишээ ол."],
  ["🔗","Дараалуулах","Шалтгаануудаа «нэгдүгээрт, хоёрдугаарт, гуравдугаарт» гэж эхэл."],
  ["✏️","Бичих","Хэсэг бүрийг шинэ мөрөөс эхэл. Өгүүлбэрээ богинохон, ойлгомжтой бич."],
  ["🔍","Дахин уншиж шалгах","Чангаар унш. Том үсэг, цэгээ шалга. Давтагдсан үгээ соль."]];
 var chk=["Өгүүлбэр бүр том үсгээр эхэлсэн","Өгүүлбэр бүрийн төгсгөлд тэмдэг бий","Оршилд гол санаагаа бичсэн","Шалтгаан бүрт жишээ өгсөн","Дүгнэлтэд гол санаагаа дахин хэлсэн"];
 function draw(){
  var kids=[h("h3",{class:"tip-h"},["🪜 5 алхам"])];
  steps.forEach(function(s,i){kids.push(h("div",{class:"tipcard",style:toneStyle(KID_ORDER[i%6])},[h("b",{},[s[0]+" "+(i+1)+". "+s[1]]),h("p",{},[s[2]])]));});
  kids.push(h("h3",{class:"tip-h"},["🚪 Өгүүлбэрийн эхлэл"]));
  [["a","🚪 Оршил"],["b","💪 Үндсэн санаа"],["e","🏁 Дүгнэлт"]].forEach(function(p){var list=p[0]==="b"?["Нэгдүгээрт, ...","Хоёрдугаарт, ...","Гуравдугаарт, ...","Жишээлбэл, ..."]:G5_STARTERS[p[0]];kids.push(h("div",{class:"startrow"},[h("b",{},[p[1]+":"])].concat(list.map(function(s){return h("span",{class:"chip-s"},[s]);}))));});
  kids.push(h("h3",{class:"tip-h"},["🔗 Холбох үгс"]));
  kids.push(h("div",{class:"startrow"},G5_LINKS.map(function(s){return h("span",{class:"chip-s link"},[s]);})));
  kids.push(h("h3",{class:"tip-h"},["💪 Шалтгаан + жишээ"]));
  kids.push(h("div",{class:"vivid"},[h("div",{class:"vv no"},["Сул: «Мал хэрэгтэй.»"]),h("div",{class:"vv ok"},["Хүчтэй: «Нэгдүгээрт, мал бидэнд хоол өгдөг. Жишээлбэл, үнээ сүү өгдөг.»"])]));
  kids.push(h("h3",{class:"tip-h"},["✅ Өөрийгөө шалга (товш)"]));
  chk.forEach(function(c,i){kids.push(h("button",{class:"chk"+(G5_TIPCHK[i]?" on":""),onclick:function(){G5_TIPCHK[i]=!G5_TIPCHK[i];draw();}},[(G5_TIPCHK[i]?"✅ ":"⬜ ")+c]));});
  if(G5_TIPCHK.every(function(x){return x;}))kids.push(h("div",{class:"feedback fb-ok pop"},["Гайхалтай! Бүгдийг шалгалаа 🎉"]));
  mount([top(true),h("h2",{class:"screen-title"},["💡 Эх зохиох зөвлөмж"]),h("div",{class:"card tips4"},kids),
   h("div",{class:"ctrls",style:"margin-top:14px"},[btn("ctrl","◀ Буцах",backFn),btn("ctrl primary","✍️ Бичих",g5EssayTopics)])]);
 }
 draw();
}
function g5EssayTopics(){
 var btns=G5_ESSAY.map(function(t,i){return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){g5EssayWrite(i);}},[h("span",{},[t.icon+" "+t.title]),h("span",{class:"hw-badge"},["Оршил · Санаа · Дүгнэлт"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["✍️ Сэдвээ сонго"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",g5Essay)]);
}
function g5EssayWrite(i){
 var t=G5_ESSAY[i];if(!E5[t.id])E5[t.id]={a:"",b:"",c:"",d:"",e:"",show:{},checked:false,star:false};var S=E5[t.id];
 function grab(){G5_PARTS.forEach(function(p){var e=document.getElementById("e5"+p.k);if(e)S[p.k]=e.value;});}
 function draw(){
  var kids=[h("div",{class:"essay-pic"},[t.icon])],all=[],allOk=true;
  G5_PARTS.forEach(function(p){
   kids.push(h("div",{class:"plab"},[h("b",{},[p.icon+" "+p.name+" ("+p.need+")"]),h("span",{},[t.q[p.k]])]));
   var ta=h("textarea",{id:"e5"+p.k,class:"essay-in e4",rows:"3",lang:"mn",spellcheck:"false",placeholder:p.name.replace(" (заавал биш)","")+"..."});ta.value=S[p.k];kids.push(ta);
   kids.push(btn("idea-btn","💭 Санаа хэрэгтэй юу?",function(){grab();S.show[p.k]=!S.show[p.k];draw();}));
   if(S.show[p.k])kids.push(h("div",{class:"startrow"},G5_STARTERS[p.k].map(function(s){return h("span",{class:"chip-s"},[s]);})));
   if(S.checked){var r=essayCheck(S[p.k]||""),nm=p.name.replace(" (заавал биш)","");
    if(p.min===0&&r.n===0){}
    else{var pt=partTips(p,S[p.k]);pt.tips.forEach(function(x){x[1]=x[1].replace(p.name,nm);all.push(x);if(x[0]!=="ok")allOk=false;});
     r.noCap.forEach(function(s){all.push(["no",nm+": эхний үсгийг томоор бичээрэй «"+s.slice(0,18)+"»"]);allOk=false;});
     r.noEnd.forEach(function(s){all.push(["no",nm+": төгсгөлд нь цэг (.) тавиарай «"+s.slice(-18)+"»"]);allOk=false;});
     if(p.idea&&r.n>0&&!/жишээ/i.test(S[p.k]))all.push(["idea",nm+": жишээ нэмбэл илүү итгэлтэй сонсогдоно: «Жишээлбэл, ...»"]);}}
  });
  kids.push(h("div",{class:"ctrls"},[btn("ctrl","💡 Зөвлөмж",function(){grab();g5EssayTips(function(){g5EssayWrite(i);});}),btn("ctrl primary","Шалгах ✅",function(){grab();S.checked=true;draw();})]));
  if(S.checked){
   if(allOk)all.push(["ok","Бүх өгүүлбэр том үсгээр эхэлж, тэмдгээр төгсчээ."]);
   kids.push(h("div",{class:"tips",id:"tips5"},all.map(function(x){return h("div",{class:"tip "+(x[0]==="idea"?"no":x[0])},[(x[0]==="ok"?"✅ ":x[0]==="idea"?"💭 ":"💡 ")+x[1]]);})));
   if(allOk){kids.push(h("div",{class:"feedback fb-ok pop"},["Ёстой гоё! 🎉 Зохион бичлэг чинь бүтэцтэй боллоо. Томчууддаа уншиж өгөөрэй 😊"]));if(!S.star){S.star=true;addStars(1);confetti();}}
   else kids.push(h("div",{class:"msg"},["Зүгээр ээ, бага зэрэг засаад дахин шалгаарай 🙂"]));
  }
  mount([top(true),h("h2",{class:"screen-title"},["✍️ "+t.title]),h("div",{class:"card"},kids),bk("◀ Бусад сэдэв",function(){grab();g5EssayTopics();})]);
 }
 draw();
}

/* ---------- c. Өгүүлбэрийн гишүүн ---------- */
var GM={s:{acc:"өгүүлэгдэхүүнийг",l:"өгүүлэгдэхүүн",q:"Хэн? Юу?",c:"n"},p:{acc:"өгүүлэхүүнийг",l:"өгүүлэхүүн",q:"Юу хийв? Яав?",c:"v"},a:{acc:"тодотголыг",l:"тодотгол",q:"Ямар?",c:"a"},o:{acc:"нөхөх гишүүнийг",l:"нөхөх гишүүн",q:"Юуг? Юугаа? Хэнийг?",c:"o"}};
var G5_MEM=[
 ["Бат морио уналаа.","s","Бат","Хэн морио уналаа? — Бат."],["Бат морио уналаа.","p","уналаа","Бат юу хийв? — уналаа."],["Бат морио уналаа.","o","морио","Бат юугаа уналаа? — морио."],
 ["Цагаан хонь бэлчээрт бэлчинэ.","s","хонь","Юу бэлчинэ? — хонь."],["Цагаан хонь бэлчээрт бэлчинэ.","a","Цагаан","Ямар хонь? — цагаан хонь."],["Цагаан хонь бэлчээрт бэлчинэ.","p","бэлчинэ","Хонь юу хийнэ? — бэлчинэ."],
 ["Ээж үнээгээ саалаа.","o","үнээгээ","Ээж юугаа саалаа? — үнээгээ."],["Хурдан морь түрүүлэв.","a","Хурдан","Ямар морь? — хурдан морь."],["Дүү номоо уншив.","s","Дүү","Хэн номоо уншив? — дүү."],
 ["Бяцхан ботго буйлав.","a","Бяцхан","Ямар ботго? — бяцхан ботго."],["Аав хургаа тэвэрлээ.","p","тэвэрлээ","Аав юу хийв? — тэвэрлээ."],["Ухаалаг нохой хонио манав.","o","хонио","Нохой юугаа манав? — хонио."]
];
var G5_MEM_HW=[["Хүү усаа зөөв.","s","Хүү","Хэн усаа зөөв? — хүү."],["Хүү усаа зөөв.","o","усаа","Хүү юугаа зөөв? — усаа."],["Хар үнээ мөөрөв.","a","Хар","Ямар үнээ? — хар үнээ."],["Хар үнээ мөөрөв.","p","мөөрөв","Үнээ юу хийв? — мөөрөв."],["Эгч хурганд ус өгөв.","s","Эгч","Хэн ус өгөв? — эгч."],["Ах тэмээгээ хөтөллөө.","o","тэмээгээ","Ах юугаа хөтөллөө? — тэмээгээ."]];
function memSent(s,w,col){return '<div class="gsent">'+s.split(" ").map(function(x){var c=x.replace(/[.!?]/g,"");return w&&c===w?'<span class="gchip '+col+'">'+x+'</span>':x;}).join(" ")+'</div>';}
function mkMem(m){
 var words=m[0].replace(/[.!?]/g,"").split(" "),g=GM[m[1]];
 return {vis:memSent(m[0],null),stages:[{q:"Энэ өгүүлбэрийн "+g.acc+" товш. («"+g.q+"»)",opts:shuffle(words).map(function(w){return {v:w,l:w};}),ans:m[2],txt:true,hint:g.l.charAt(0).toUpperCase()+g.l.slice(1)+" «"+g.q+"» гэсэн асуултад хариулна. Өгүүлбэрээсээ асуугаад үз."}],
  steps:[{t:"Ямар асуулт тавих вэ? "+g.l+" — «"+g.q+"»",v:memSent(m[0],null)},{t:"Асуулт тавья: "+m[3],v:memSent(m[0],m[2],g.c)},{t:"Энэ асуултад хариулсан үг нь "+g.l+" ✅",v:memSent(m[0],m[2],g.c)}]};
}
function memLearnSteps(){
 return [{t:"Өгүүлэгдэхүүн — өгүүлбэрт хэн, юуны тухай ярьж байгааг заана. «Хэн? Юу?» гэж асууна.",v:'<div class="gsent"><span class="gchip n">Бат</span> морио уналаа.</div>'},
  {t:"Өгүүлэхүүн — өгүүлэгдэхүүн юу хийснийг заана. «Юу хийв?» гэж асууна. Ихэвчлэн өгүүлбэрийн төгсгөлд байдаг.",v:'<div class="gsent">Бат морио <span class="gchip v">уналаа.</span></div>'},
  {t:"Тодотгол — ямар болохыг заана. «Ямар?» гэж асууна.",v:'<div class="gsent"><span class="gchip a">Цагаан</span> хонь бэлчинэ.</div>'},
  {t:"Нөхөх гишүүн — үйлийг юуг, хэнийг хамарч байгааг заана. «Юуг? Юугаа? Хэнийг?» гэж асууна.",v:'<div class="gsent">Бат <span class="gchip o">морио</span> уналаа.</div>'},
  {t:"Бүгдийг нь хамт: «Ухаалаг нохой хонио манав.»",v:'<div class="gsent"><span class="gchip a">Ухаалаг</span> <span class="gchip n">нохой</span> <span class="gchip o">хонио</span> <span class="gchip v">манав.</span></div>'}];
}
function g5Mem(){
 mount([top(true),h("h2",{class:"screen-title"},["🧩 Өгүүлбэрийн гишүүн"]),h("p",{class:"sub"},["Асуулт тавиад, гишүүнээ ол!"]),
  h("div",{class:"big-menu"},[
   h("button",{class:"menu-btn hw-btn c-purple",onclick:function(){g2Stepper({title:"💡 Өгүүлбэрийн гишүүн",intro:"Гишүүн бүр өөрийн асуулттай!",steps:memLearnSteps(),back:g5Mem,backLabel:"◀ Буцах",endBtns:[{label:"👆 Гишүүн олох",primary:true,fn:g5MemQuiz}]});}},[h("span",{},["💡 Гишүүд гэж юу вэ?"]),h("span",{class:"hw-badge"},["Хэн? · Юу хийв? · Ямар? · Юуг?"])]),
   h("button",{class:"menu-btn hw-btn c-orange",onclick:g5MemQuiz},[h("span",{},["👆 Гишүүн олох"]),h("span",{class:"hw-badge"},["⭐ "+(g2.badge.g5mem||0)+" / "+G5_MEM.length])])]),bk("◀ Буцах",home5)]);
}
function g5MemQuiz(){qzRun({title:"👆 Гишүүн олох",items:G5_MEM.map(mkMem),back:g5Mem,backLabel:"◀ Буцах",again:g5MemQuiz,onDone:function(g){setBadge("g5mem",g);return "";}});}

/* ---------- d. Зөв бичих ---------- */
var G5_RULES=[
 {id:"w1",icon:"👨‍👩‍👧",title:"Хамаатуулах: минь, чинь, нь, -аа/-ээ",color:"blue",
  rule:"«минь, чинь, нь» үгээс тусад нь бичнэ: ээж минь, морь чинь, гэр нь. Харин өөрийн гэдгийг заах «-аа, -ээ, -оо, -өө» үгэнд залгаж бичнэ: номоо, гэрээ, малаа, хөлөө.",
  ex:"Ээж минь хонио саалаа. Чиний морь чинь хурдан. Бат номоо уншив.",hint:"«минь, чинь, нь» — тусад нь. «-аа, -ээ, -оо, -өө» — залгаж, эгшгээ зохицуулна.",
  items:[{s:"«ээж» + минь",ok:"ээж минь",bad:["ээжминь"],why:"«минь» үгээс тусад нь бичигдэнэ."},{s:"«морь» + чинь",ok:"морь чинь",bad:["морьчинь"],why:"«чинь» үгээс тусад нь бичигдэнэ."},{s:"«гэр» + нь",ok:"гэр нь",bad:["гэрнь"],why:"«нь» үгээс тусад нь бичигдэнэ."},{s:"«ном» + өөрийн",ok:"номоо",bad:["номаа","номээ"],why:"«ном» — о эгшигтэй, тиймээс «-оо»."},{s:"«гэр» + өөрийн",ok:"гэрээ",bad:["гэраа","гэроо"],why:"«гэр» — э эгшигтэй, тиймээс «-ээ»."}]},
 {id:"w2",icon:"🔢",title:"Тоог үсгээр бичих",color:"green",
  rule:"Тоог нэрийн өмнө бичихдээ ихэнх тоонд «-н» нэмнэ: хорь → хорин хонь, гуч → гучин ямаа, тав → таван хурга, арав → арван тэмээ, зуу → зуун адуу. Ганцаараа бичихэд «-н» нэмэхгүй: дөчин долоо.",
  ex:"хорин таван хонь, гучин ямаа, арван хоёр тэмээ, зуун адуу.",hint:"Тооны ард нэр үг байна уу? Байвал тоонд «-н» нэмнэ. Ганцаараа бол нэмэхгүй.",
  items:[{s:"Үсгээр бич: 25 хонь",ok:"хорин таван хонь",bad:["хорь тав хонь","хорин тав хонь"],why:"Ард нь «хонь» байгаа тул хоёр тоонд хоёуланд нь «-н» нэмнэ."},{s:"Үсгээр бич: 30 ямаа",ok:"гучин ямаа",bad:["гуч ямаа"],why:"Ард нь «ямаа» байгаа тул «гучин»."},{s:"Үсгээр бич: Нийт 47",ok:"дөчин долоо",bad:["дөч долоо","дөчин долоон"],why:"«долоо» ганцаараа, ард нь нэр үг алга."},{s:"Үсгээр бич: 12 тэмээ",ok:"арван хоёр тэмээ",bad:["арав хоёр тэмээ"],why:"«арав» нь «хоёр»-ын өмнө «арван» болно."},{s:"Үсгээр бич: 100 адуу",ok:"зуун адуу",bad:["зуу адуу"],why:"Ард нь «адуу» байгаа тул «зуун»."}]},
 {id:"w3",icon:"🪶",title:"Жагсаалтад таслал тавих",color:"pink",
  rule:"Нэг ижил асуултад хариулах үгсийг жагсаахдаа хооронд нь таслал (,) тавина: хонь, ямаа, үхэр. Жагсаалтын өмнө ба өгүүлбэрийн эхэнд таслал тавихгүй.",
  ex:"Бид хонь, ямаа, тэмээ малладаг. Ээж сүү, тараг, ааруул бэлдэв.",hint:"Жагсаасан үгсийн хооронд л таслал тавина. Эхэнд нь болон үйл үгийн өмнө тавихгүй.",
  items:[{s:"Аль нь зөв бэ?",ok:"Бид хонь, ямаа, тэмээ малладаг.",bad:["Бид хонь ямаа тэмээ малладаг.","Бид, хонь, ямаа, тэмээ малладаг."],why:"Жагсаасан үгс: хонь, ямаа, тэмээ."},{s:"Аль нь зөв бэ?",ok:"Ээж сүү, тараг, ааруул бэлдэв.",bad:["Ээж сүү тараг ааруул бэлдэв.","Ээж сүү, тараг, ааруул, бэлдэв."],why:"Жагсаасан үгс: сүү, тараг, ааруул."},{s:"Аль нь зөв бэ?",ok:"Би ном, дэвтэр, харандаа авлаа.",bad:["Би, ном, дэвтэр, харандаа авлаа.","Би ном дэвтэр, харандаа авлаа."],why:"Жагсаасан үгс: ном, дэвтэр, харандаа."},{s:"Аль нь зөв бэ?",ok:"Ойд буга, хэрэм, үнэг амьдардаг.",bad:["Ойд буга хэрэм үнэг амьдардаг.","Ойд, буга, хэрэм, үнэг амьдардаг."],why:"Жагсаасан үгс: буга, хэрэм, үнэг."},{s:"Аль нь зөв бэ?",ok:"Тэнгэрт нар, үүл, шувуу харагдана.",bad:["Тэнгэрт нар үүл шувуу харагдана.","Тэнгэрт нар, үүл, шувуу, харагдана."],why:"Жагсаасан үгс: нар, үүл, шувуу."}]},
 {id:"w4",icon:"❓",title:"Асуух сул үг: бэ, вэ",color:"yellow",
  rule:"Өмнөх үг «в, м, н» үсгээр төгсвөл «бэ»: хэн бэ, юм бэ, төрөв бэ. Бусад үед «вэ»: юу вэ, ямар вэ, хэдэн настай вэ.",
  ex:"Чиний нэр хэн бэ? Энэ юу вэ? Хэдэн хурга төрөв бэ?",hint:"Асуултын өмнөх үгийн сүүлийн үсгийг хар. «в, м, н» бол «бэ», бусад үед «вэ».",
  items:[{s:"Чиний нэр хэн __?",ok:"бэ",bad:["вэ"],why:"«хэн» — «н» үсгээр төгссөн."},{s:"Энэ юу __?",ok:"вэ",bad:["бэ"],why:"«юу» — эгшгээр төгссөн."},{s:"Өнөөдөр хэдэн хурга төрөв __?",ok:"бэ",bad:["вэ"],why:"«төрөв» — «в» үсгээр төгссөн."},{s:"Энэ хэний гэр __?",ok:"вэ",bad:["бэ"],why:"«гэр» — «р» үсгээр төгссөн."},{s:"Тэр юу гэж хэлсэн __?",ok:"бэ",bad:["вэ"],why:"«хэлсэн» — «н» үсгээр төгссөн."}]}
];
function ruleItems5(r){
 return r.items.map(function(it){
  var d={story:it.s,stages:[{q:"Аль нь зөв бэ?",txt:true,opts:mkOpts([it.ok].concat(it.bad)),ans:it.ok,hint:r.hint}],
   steps:[{t:"Дүрмээ саная: "+r.rule},{t:"Сайн хар: "+it.why},{t:"Одоо дүрмээ дагаад сонгоорой 💪"}]};
  if(it.bad.length===1)d.walkAfter=1;return d;});
}
function g5Rules(){
 var btns=G5_RULES.map(function(r,i){var b=g2.badge["g5"+r.id]||0;return h("button",{class:"menu-btn hw-btn c-"+r.color,onclick:function(){g5Rule(i);}},[h("span",{},[(i+1)+". "+r.icon+" "+r.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / 5"])]);});
 mount([top(true),h("h2",{class:"screen-title"},["📏 Зөв бичих"]),h("p",{class:"sub"},["Дүрмээ уншаад, бяцхан сорилд оролц!"]),h("div",{class:"big-menu"},btns),bk("◀ Буцах",home5)]);
}
function g5Rule(i){
 var r=G5_RULES[i];
 mount([top(true),h("h2",{class:"screen-title"},[(i+1)+". "+r.icon+" "+r.title]),
  h("div",{class:"card"},[h("div",{class:"rule-box"},[h("b",{},["📘 Дүрэм"]),h("p",{},[r.rule])]),h("div",{class:"rule-box ex"},[h("b",{},["✨ Жишээ"]),h("p",{},[r.ex])]),
   btn("ctrl primary","✍️ Бяцхан сорил",function(){g5RuleQuiz(i);},"min-height:84px;font-size:30px")]),bk("◀ Бусад дүрэм",g5Rules)]);
}
function g5RuleQuiz(i){var r=G5_RULES[i];qzRun({title:"✍️ "+r.title,items:ruleItems5(r),back:function(){g5Rule(i);},backLabel:"◀ Дүрэм рүү",again:function(){g5RuleQuiz(i);},onDone:function(g){setBadge("g5"+r.id,g);return "";}});}

/* ---------- e. Тоо бодох ---------- */
function m32Html(a,b,show,hl){
 var L=5,u=b%10,t=Math.floor(b/10),p1=a*u,p2=a*t*10,res=a*b;
 function row(n,cls,op,blankLead){var d=dN(n,L),f=d.findIndex(function(x){return x>0;}),s='<tr'+(cls?' class="'+cls+'"':'')+'><td class="op">'+(op||"")+'</td>';for(var i=0;i<L;i++)s+='<td'+(hl===cls?' class="hl"':'')+'>'+(i<f?"":d[i])+'</td>';return s+'</tr>';}
 var s='<table class="coltab m32">'+row(a,"")+row(b,"","×");
 if(show>=1)s+=row(p1,"p1");if(show>=2)s+=row(p2,"p2","+");if(show>=3)s+=row(res,"res");
 return s+'</table>';
}
function mkM32(a,b){
 var u=b%10,t=Math.floor(b/10),p1=a*u,p2=a*t*10,res=a*b,wrong=p1+a*t;
 return {vis:m32Html(a,b,0),stages:[{q:a+" × "+b+" = ?",opts:optsN(res,wrong,100000),ans:res,hint:"Эхлээд "+a+" × "+u+". Дараа нь "+a+" × "+t+", ард нь 0 бич. Хоёр хариугаа нэм."}],
  steps:[{t:"Баганаар бичнэ: "+a+" × "+b+". "+b+" = "+t+" аравт, "+u+" нэгж.",v:m32Html(a,b,0)},
   {t:"Нэгжээр үржүүлнэ: "+a+" × "+u+" = "+p1+".",v:m32Html(a,b,1,"p1")},
   {t:"Аравтаар үржүүлнэ: "+a+" × "+t+" = "+(a*t)+". Аравт тул ард нь 0 бичнэ: "+p2+".",v:m32Html(a,b,2,"p2")},
   {t:"Хоёр хариугаа нэмнэ: "+p1+" + "+p2+" = "+res+".",v:m32Html(a,b,3,"res")},
   {t:"Хариу: "+a+" × "+b+" = "+res+" ✅",v:m32Html(a,b,3)}]};
}
function ldSteps(n,k){
 var d=String(n).split("").map(Number),cur=0,q="",st=[],started=false,i;
 function vis(){return '<span class="hw-eq">'+n+' ÷ '+k+' = '+(q||"…")+'</span>';}
 for(i=0;i<d.length;i++){cur=cur*10+d[i];
  if(!started&&cur<k&&i<d.length-1){st.push({t:"Эхний цифр "+cur+" нь "+k+" гэсэн тооноос бага. Тиймээс дараагийн цифртэй нь хамт авна.",v:vis()});continue;}
  var qq=Math.floor(cur/k),r=cur-qq*k,txt=(started?"Дараагийн цифрийг буулгана: "+cur+" болно. ":"")+cur+" ÷ "+k+" = "+qq+(qq===0?" ("+cur+" нь "+k+" гэсэн тооноос бага тул хариунд 0 бичнэ)":"")+". "+k+" × "+qq+" = "+(k*qq)+". "+cur+" − "+(k*qq)+" = "+r+".";
  started=true;q+=qq;cur=r;st.push({t:txt,v:vis()});}
 st.push({t:"Шалгая: "+k+" × "+(n/k)+" = "+n+". Хариу: "+(n/k)+" ✅",v:vis()});
 return st;
}
function mkLD(n,k){var q=n/k;return {vis:'<span class="hw-eq">'+n+' ÷ '+k+' = ?</span>',stages:[{q:n+" ÷ "+k+" = ?",opts:uOpts(q,[q+10,q-10,q+1]),ans:q,hint:"Зүүн талаас эхэл. Эхний цифрийг "+k+" гэсэн тоонд хуваа. Бага бол дараагийн цифртэй хамт ав."}],steps:ldSteps(n,k)};}
function OD(e,ans,wr,steps){return {eq:e+" = ?",big:true,stages:[{q:"Хариу хэд вэ?",opts:uOpts(ans,wr),ans:ans,hint:"Эхлээд хаалт. Дараа нь × ба ÷. Сүүлд нь + ба −."}],steps:[{t:"Дараалал: ① хаалт ② × ба ÷ ③ + ба −."}].concat(steps.map(function(t){return {t:t};})).concat([{t:"Хариу: "+ans+" ✅"}])};}
var G5_ORD=[OD("8 + 2 × (7 − 3)",16,[40,18],["Эхлээд хаалт: 7 − 3 = 4.","Дараа нь үржих: 2 × 4 = 8.","Сүүлд нэмэх: 8 + 8 = 16."]),
 OD("20 + 5 × 4",40,[100,29],["Хаалт алга. Эхлээд үржих: 5 × 4 = 20.","Дараа нь нэмэх: 20 + 20 = 40."]),
 OD("(20 + 5) × 4",100,[40,29],["Эхлээд хаалт: 20 + 5 = 25.","Дараа нь үржих: 25 × 4 = 100."]),
 OD("48 ÷ 6 + 2",10,[6,8],["Эхлээд хуваах: 48 ÷ 6 = 8.","Дараа нь нэмэх: 8 + 2 = 10."]),
 OD("48 ÷ (6 + 2)",6,[10,8],["Эхлээд хаалт: 6 + 2 = 8.","Дараа нь хуваах: 48 ÷ 8 = 6."]),
 OD("100 − 3 × (10 + 5)",55,[75,1455],["Эхлээд хаалт: 10 + 5 = 15.","Дараа нь үржих: 3 × 15 = 45.","Сүүлд хасах: 100 − 45 = 55."]),
 OD("36 ÷ 4 × 3 − 7",20,[2,27],["× ба ÷ зэрэгцвэл зүүнээс баруун тийш: 36 ÷ 4 = 9.","9 × 3 = 27.","Сүүлд хасах: 27 − 7 = 20."])];
var G5_WP=[
 {story:"Айл 4 хашаатай, хашаа бүрт 125 хонь бий. Хавар 180 хурга төрөв. Намар 150 хонь зарав. Одоо хэдэн хонь, хурга байна?",know:"4 хашаа, хашаа бүрт 125, 180 хурга төрсөн, 150 зарсан.",ask:"Одоо хэд байгааг.",
  st:[["Эхэндээ хэдэн хонь байсан бэ?",500,"4 × 125 гэж бод.","4 × 125 = 500."],["Хавар хэд болсон бэ?",680,"500 + 180 гэж бод.","500 + 180 = 680."],["Одоо хэд байна?",530,"680 − 150 гэж бод.","680 − 150 = 530."]],res:"530 хонь, хурга"},
 {story:"Ээж өдөрт 15 литр сүү саадаг. 6 өдөр саасан сүүнээс 30 литрээр тараг хийж, үлдсэнийг 2 айлд тэнцүү хуваан өгөв. Нэг айлд хэдэн литр ногдох вэ?",know:"Өдөрт 15 литр, 6 өдөр, 30 литрээр тараг, 2 айл.",ask:"Нэг айлд ногдох сүүг.",
  st:[["6 өдөрт хэдэн литр вэ?",90,"6 × 15 гэж бод.","6 × 15 = 90."],["Тараг хийсний дараа хэд үлдэв?",60,"90 − 30 гэж бод.","90 − 30 = 60."],["Нэг айлд хэд вэ?",30,"60 ÷ 2 гэж бод.","60 ÷ 2 = 30."]],res:"30 литр"},
 {story:"Малчин хавар 3 шуудай ноолуур тушаав. Шуудай бүр 25 кг. Зун 4 шуудай ноос тушаав. Шуудай бүр 40 кг. Нийт хэдэн кг тушаасан бэ?",know:"3 шуудай × 25 кг, 4 шуудай × 40 кг.",ask:"Нийт жинг.",
  st:[["Ноолуур хэдэн кг вэ?",75,"3 × 25 гэж бод.","3 × 25 = 75."],["Ноос хэдэн кг вэ?",160,"4 × 40 гэж бод.","4 × 40 = 160."],["Нийт хэдэн кг вэ?",235,"75 + 160 гэж бод.","75 + 160 = 235."]],res:"235 кг"},
 {story:"Наадамд 5 сумаас тус бүр 24 морь ирэв. Үүнээс 18 морь уралдаанд оролцсонгүй. Үлдсэн морьдыг 6 бүлэгт тэнцүү хуваав. Нэг бүлэгт хэдэн морь байх вэ?",know:"5 сум × 24 морь, 18 оролцоогүй, 6 бүлэг.",ask:"Нэг бүлгийн морины тоог.",
  st:[["Нийт хэдэн морь ирсэн бэ?",120,"5 × 24 гэж бод.","5 × 24 = 120."],["Хэдэн морь уралдсан бэ?",102,"120 − 18 гэж бод.","120 − 18 = 102."],["Нэг бүлэгт хэд вэ?",17,"102 ÷ 6 гэж бод.","102 ÷ 6 = 17."]],res:"17 морь"},
 {story:"Айл 260 хонь, 140 ямаатай. Тэд 75 толгой мал зарж, дараа нь 50 хурга худалдаж авав. Одоо хэдэн толгой мал байна?",know:"260 хонь, 140 ямаа, 75 зарсан, 50 авсан.",ask:"Одоогийн малын тоог.",
  st:[["Эхэндээ хэдэн мал байсан бэ?",400,"260 + 140 гэж бод.","260 + 140 = 400."],["Зарсны дараа хэд үлдэв?",325,"400 − 75 гэж бод.","400 − 75 = 325."],["Одоо хэд байна?",375,"325 + 50 гэж бод.","325 + 50 = 375."]],res:"375 толгой мал"},
 {story:"Аав 8 уут ааруул хийв. Уут бүрт 45 ааруул байв. Үүнээс 120 ааруулыг хотод амьдардаг ахдаа явуулж, үлдсэнийг 4 хүүхдэд тэнцүү хуваав. Нэг хүүхдэд хэдэн ааруул ногдох вэ?",know:"8 уут × 45, 120 явуулсан, 4 хүүхэд.",ask:"Нэг хүүхдэд ногдохыг.",
  st:[["Нийт хэдэн ааруул вэ?",360,"8 × 45 гэж бод.","8 × 45 = 360."],["Явуулсны дараа хэд үлдэв?",240,"360 − 120 гэж бод.","360 − 120 = 240."],["Нэг хүүхдэд хэд вэ?",60,"240 ÷ 4 гэж бод.","240 ÷ 4 = 60."]],res:"60 ааруул"},
 {story:"Худгаас өдөрт 3 удаа ус татдаг. Удаа бүр 150 литр. 2 өдөр татсан уснаас 400 литрээр мал услав. Хэдэн литр үлдэв?",know:"Өдөрт 3 удаа × 150 литр, 2 өдөр, 400 литр зарцуулсан.",ask:"Үлдсэн усыг.",
  st:[["Нэг өдөрт хэдэн литр вэ?",450,"3 × 150 гэж бод.","3 × 150 = 450."],["2 өдөрт хэдэн литр вэ?",900,"2 × 450 гэж бод.","2 × 450 = 900."],["Хэд үлдэв?",500,"900 − 400 гэж бод.","900 − 400 = 500."]],res:"500 литр"}
];
var G5_MATH=[
 T("g5_m32","✖️","3 оронтой × 2 оронтой","blue","Эхлээд нэгжээр, дараа нь аравтаар үржүүлээд, хоёр хариугаа нэмнэ.",function(){return mkM32(234,23);},function(){return [[123,12],[214,23],[132,31],[305,14],[241,32],[156,25]].map(function(p){return mkM32(p[0],p[1]);});}),
 T("g5_ld","➗","Урт хуваах","green","Зүүн талаас эхэлж, цифр бүрийг ээлжээр хуваана.",function(){return mkLD(756,3);},function(){return [[848,4],[965,5],[672,6],[924,7],[576,8],[819,9]].map(function(p){return mkLD(p[0],p[1]);});}),
 T("g5_ord","🧮","Үйлдлийн дараалал","pink","Эхлээд хаалт, дараа нь × ба ÷, сүүлд нь + ба −.",function(){return G5_ORD[0];},function(){return G5_ORD.slice(1);}),
 T("g5_wp","🐑","3 алхамтай бодлого","yellow","Мэдэгдэж байгааг ол, асуултаа ойлго, дараа нь 3 алхмаар бод.",function(){return mkWordN(G5_WP[0]);},function(){return G5_WP.slice(1).map(mkWordN);})
];
function g5Math(){g2TopicMenu(G5_MATH,"Тоо бодох","🔢",home5);}

/* ---------- f. Бутархай ба аравтын бутархай ---------- */
function twoBars(n1,k1,n2,k2){return '<span class="fcmp"><span>'+barSvg(n1,k1)+'</span><span>'+barSvg(n2,k2,"#3B82F6")+'</span></span>';}
function mkEq(n1,k1,n2,ans,story){var k2=n2/n1*k1,a=k1+"/"+n1,b=k2+"/"+n2,m=n2/n1;
 return {story:story,eq:a+" = ?/"+n2,vis:twoBars(n1,k1,n2,0),stages:[{q:"Тэнцүү бутархайг сонго.",opts:mkOpts([b,k1+"/"+n2,(k2+1)+"/"+n2]),ans:b,txt:true,hint:"Доод зураг дээр "+n2+" хэсэг байна. Дээд зургийн будсан хэсэгтэй тэнцүү болтол хэдэн хэсэг будах вэ?"}],
  steps:[{t:"Дээд зураг: "+n1+" хэсгийн "+k1+" нь будсан.",v:twoBars(n1,k1,n2,0)},{t:"Доод зураг: хэсэг бүрийг "+m+" хуваасан. Ижил уртыг будъя.",v:twoBars(n1,k1,n2,k2)},{t:"Дээд, доод тоог хоёуланг нь "+m+" дахин ихэсгэнэ: "+k1+" × "+m+" = "+k2+", "+n1+" × "+m+" = "+n2+"."},{t:"Хариу: "+a+" = "+b+" ✅",v:twoBars(n1,k1,n2,k2)}]};}
function addBar(n,k1,k2,sub){var s='<svg class="frac" viewBox="0 0 244 54" width="244" height="54">',sw=240/n,i;
 for(i=0;i<n;i++){var c="#fff";if(!sub){if(i<k1)c="#F59E0B";else if(i<k1+k2)c="#3B82F6";}else{if(i<k1-k2)c="#F59E0B";else if(i<k1)c="#FBD5E2";}s+='<rect x="'+(2+i*sw).toFixed(1)+'" y="2" width="'+sw.toFixed(1)+'" height="50" fill="'+c+'" stroke="#1F2A44" stroke-width="3" rx="4"/>';}return s+'</svg>';}
function mkFAdd(n,k1,k2,sub,story,wr){var r=sub?k1-k2:k1+k2,ans=r+"/"+n;
 return {story:story,eq:k1+"/"+n+(sub?" − ":" + ")+k2+"/"+n+" = ?",vis:addBar(n,0,0),stages:[{q:"Хариу аль нь вэ?",opts:mkOpts([ans].concat(wr)),ans:ans,txt:true,hint:"Доод тоо (хуваарь) ижил бол зөвхөн дээд тоог (хүртвэрийг) "+(sub?"хасна":"нэмнэ")+". Доод тоо өөрчлөгдөхгүй."}],
  steps:[{t:"Бүхлийг "+n+" тэнцүү хэсэг болгосон.",v:addBar(n,0,0)},{t:(sub?"Эхэндээ "+k1+" хэсэг байв. "+k2+" хэсгийг авав.":"Шар "+k1+" хэсэг, хөх "+k2+" хэсэг."),v:addBar(n,k1,k2,sub)},{t:"Дээд тоо: "+k1+(sub?" − ":" + ")+k2+" = "+r+". Доод тоо "+n+" хэвээрээ.",v:addBar(n,k1,k2,sub)},{t:"Хариу: "+ans+" ✅"}]};}
function mkDec(story,vis,ans,wr,hint,steps){return {story:story,vis:vis,stages:[{q:"Хариу аль нь вэ?",opts:mkOpts([ans].concat(wr)),ans:ans,txt:true,hint:hint}],steps:steps.map(function(t){return {t:t,v:vis};})};}
var G5_FRAC=[
 T("f5_eq","🍰","Тэнцүү бутархай, нэмэх, хасах","blue","Дээд, доод тоог ижил тоогоор үржүүлбэл тэнцүү бутархай гарна. Доод тоо ижил бол дээд тоог нэмж, хасна.",
  function(){return {steps:[{t:"½ ба 2/4 хоёр ижил урт байна.",v:twoBars(2,1,4,2)},{t:"½ гэсэн бутархайн дээд, доод тоог 2 дахин ихэсгэвэл 2/4 болно.",v:twoBars(2,1,4,2)},{t:"Нэмэх: 2/8 + 3/8 = 5/8. Доод тоо ижил тул дээд тоог нэмнэ.",v:addBar(8,2,3)},{t:"Хасах: 5/6 − 2/6 = 3/6. Доод тоо өөрчлөгдөхгүй.",v:addBar(6,5,2,true)}]};},
  function(){return [mkEq(2,1,4,null,"Ээж бинийг 2 хэсэг болгоод нэгийг нь өгөв. Эгч бинийг 4 хэсэг болгов. Ижил хэмжээ авахын тулд хэдэн хэсэг авах вэ?"),
   mkEq(3,1,6,null,"Ааруулын ⅓ хэсэг. 6 хэсэгт хуваавал хэдэн хэсэг нь тэнцүү вэ?"),
   mkEq(4,3,8,null,"Сүүний ¾ литр. 8 хэсэгт хуваавал хэдэн хэсэг нь тэнцүү вэ?"),
   mkFAdd(8,3,2,false,"Ээж бинийг 8 тэнцүү хэсэг болгов. Бат 3/8 хэсгийг, Сараа 2/8 хэсгийг идэв. Хоёулаа хэдийг нь идсэн бэ?",["5/16","1/8"]),
   mkFAdd(6,5,2,true,"Саванд 5/6 литр сүү байв. 2/6 литр сүүг цайнд хийв. Хэдэн литр үлдэв?",["3/12","7/6"])];},5),
 T("f5_dec","🥛","Аравтын бутархай","green","Аравтын бутархайд таслал бичнэ: 0,5 гэдэг нь хагас. Таслалын өмнө бүхэл, ард нь хэсэг.",
  function(){return {steps:[{t:"Нэг бүхлийг 10 тэнцүү хэсэг болгоно. Нэг хэсэг нь 0,1 — аравны нэг.",v:barSvg(10,1)},{t:"3 хэсэг нь 0,3. 7 хэсэг нь 0,7.",v:barSvg(10,3)},{t:"Хагас нь 0,5. Нэг литр сүүний хагас — 0,5 литр.",v:barSvg(2,1)},{t:"¼ = 0,25. ¾ = 0,75.",v:barSvg(4,3)},{t:"1,5 литр гэдэг нь 1 литр ба хагас литр."}]};},
  function(){return [mkDec("Будсан хэсэг аль аравтын бутархай вэ?",barSvg(10,3),"0,3",["3,0","0,03"],"Бүхэл 10 хэсэгтэй. Будсан хэсгийг тоолоод «0,» гэж эхэлж бич.",["10 хэсгийн 3 нь будсан.","Аравны гурав = 0,3.","Хариу: 0,3 ✅"]),
   mkDec("Саванд 1 литрийн ¾ хэмжээний айраг байна. Хэдэн литр вэ?",barSvg(4,3),"0,75",["0,34","7,5"],"Нэг хэсэг нь ¼ = 0,25. 3 ийм хэсэг хэд болох вэ?",["1 литрийг 4 хэсэг болгоно. Нэг хэсэг нь 0,25 литр.","3 хэсэг: 0,25 + 0,25 + 0,25 = 0,75.","Хариу: 0,75 литр ✅"]),
   mkDec("Ээж 1 литр сүүний хагасыг цайнд хийв. Хэдэн литр вэ?",barSvg(2,1),"0,5",["0,2","5,0"],"Хагас гэдэг нь ½. Аравтын бутархайгаар 10 хэсгийн 5.",["Хагас = ½.","½ = 5 аравны нэг = 0,5.","Хариу: 0,5 литр ✅"]),
   mkDec("1000 төгрөгийн 0,5 нь хэдэн төгрөг вэ?",barSvg(2,1),"500 ₮",["50 ₮","5 ₮"],"0,5 бол хагас. 1000 төгрөгийн хагас хэд вэ?",["0,5 = хагас.","1000 ÷ 2 = 500.","Хариу: 500 төгрөг ✅"]),
   mkDec("1000 төгрөгийн 0,25 нь хэдэн төгрөг вэ?",barSvg(4,1),"250 ₮",["25 ₮","750 ₮"],"0,25 бол ¼. 1000 төгрөгийг 4 хэсэгт хуваа.",["0,25 = ¼.","1000 ÷ 4 = 250.","Хариу: 250 төгрөг ✅"])];},5)
];
function g5Frac(){g2TopicMenu(G5_FRAC,"Бутархай ба аравтын бутархай","🍰",home5);}

/* ---------- g. Хувь ---------- */
var PCT={10:[10,"1/10 буюу аравны нэг"],25:[4,"¼ буюу дөрөвний нэг"],50:[2,"½ буюу хагас"],100:[1,"бүхэл бүтэн, бүгд"]};
function pctSvg(p){var k=PCT[p][0];return '<span class="pctwrap">'+barSvg(k,1,"#E0608F")+'<b>'+p+' %</b></span>';}
function mkPct(story,n,p,acc,unit){var k=PCT[p][0],a=n/k,alt=[n/(k===10?4:10),n-a,a*2].filter(function(x){return x===Math.floor(x);});
 return {story:story,vis:pctSvg(p),stages:[{q:"Хэд вэ?",opts:uOpts(a,alt).map(function(o){return {v:o.v,l:o.v+" "+unit};}),ans:a,txt:true,hint:p===100?"100 % гэдэг нь бүгд гэсэн үг.":p+" % гэдэг нь "+PCT[p][1]+". "+acc+" "+k+" хэсэгт хуваа."}],
  steps:[{t:p+" % гэдэг нь "+PCT[p][1]+".",v:pctSvg(p)},{t:p===100?"Бүгдийг нь авна: "+n+".":acc+" "+k+" тэнцүү хэсэгт хуваана: "+n+" ÷ "+k+" = "+a+"."},{t:"Хариу: "+a+" "+unit+" ✅"}]};}
var G5_PCT=[mkPct("200 хонины 25 % нь хурга. Хэдэн хурга вэ?",200,25,"200 хонийг","хурга"),
 mkPct("300 толгой малын 10 % нь тэмээ. Хэдэн тэмээ вэ?",300,10,"300 малыг","тэмээ"),
 mkPct("Сүрэгт 80 ямаа байна. Тэдний 50 % нь цагаан. Хэдэн цагаан ямаа вэ?",80,50,"80 ямааг","ямаа"),
 mkPct("120 хонины 25 % нь хар толгойтой. Хэдэн хонь вэ?",120,25,"120 хонийг","хонь"),
 mkPct("60 адууны 100 % нь бэлчээрт гарав. Хэдэн адуу гарсан бэ?",60,100,"60 адууг","адуу"),
 mkPct("Айл 400 хоньтой. Тэдний 10 % нь хуц. Хэдэн хуц вэ?",400,10,"400 хонийг","хуц"),
 mkPct("500 кг ноос цуглуулав. Үүний 50 % нь цагаан ноос. Хэдэн кг вэ?",500,50,"500 кг ноосыг","кг"),
 mkPct("Наадамд 40 морь уралдав. Тэдний 25 % нь хээр морь. Хэдэн хээр морь вэ?",40,25,"40 морийг","морь"),
 mkPct("Хотонд 160 хонь байна. Үүний 25 % нь хурга. Хэдэн хурга вэ?",160,25,"160 хонийг","хурга")];
var G5_PCT_HW=[mkPct("Хотонд 120 хонь байна. 50 % нь эм хонь. Хэдэн эм хонь вэ?",120,50,"120 хонийг","хонь"),
 mkPct("500 толгой малын 10 % нь адуу. Хэдэн адуу вэ?",500,10,"500 малыг","адуу"),
 mkPct("80 ишгийн 25 % нь хар. Хэдэн хар ишиг вэ?",80,25,"80 ишгийг","ишиг"),
 mkPct("300 литр сүүний 50 % нь тараг болов. Хэдэн литр вэ?",300,50,"300 литрийг","литр"),
 mkPct("45 тэмээний 100 % нь говьд бэлчиж байна. Хэдэн тэмээ вэ?",45,100,"45 тэмээг","тэмээ"),
 mkPct("400 хурганы 25 % нь ихэр. Хэдэн хурга вэ?",400,25,"400 хургыг","хурга"),
 mkPct("90 адууны 10 % нь унага. Хэдэн унага вэ?",90,10,"90 адууг","унага")];
function g5Pct(){
 var t=T("g5_pct","💯","Хувь","pink","10 % = 1/10, 25 % = ¼, 50 % = ½, 100 % = бүгд.",function(){return G5_PCT[0];},function(){return G5_PCT.slice(1);},8);
 g2TopicScreen([t],t,"Хувь","💯",home5);
}

/* ---------- h. Талбай, эзлэхүүн ---------- */
function lSvg(w1,h1,w2,h2){var c=Math.min(260/w1,200/(h1+h2),36),x0=(300-w1*c)/2,s='<svg class="rectsvg" viewBox="0 0 300 '+((h1+h2)*c+10)+'" width="300" height="'+((h1+h2)*c+10)+'">',i,j;
 for(j=0;j<h1;j++)for(i=0;i<w1;i++)s+='<rect x="'+(x0+i*c)+'" y="'+(5+j*c)+'" width="'+c+'" height="'+c+'" fill="#FFE58A" stroke="#B45309" stroke-width="2"/>';
 for(j=0;j<h2;j++)for(i=0;i<w2;i++)s+='<rect x="'+(x0+i*c)+'" y="'+(5+(h1+j)*c)+'" width="'+c+'" height="'+c+'" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="2"/>';
 return s+'</svg>';}
function mkL(w1,h1,w2,h2){var A1=w1*h1,A2=w2*h2,A=A1+A2;
 return {story:"Г үсэг шиг хэлбэртэй хашаа зурагт байна. Нэг дөрвөлжин нь 1 квадрат метр. Хашааны талбай хэд вэ?",vis:lSvg(w1,h1,w2,h2),
  stages:[{q:"Талбай хэдэн квадрат метр вэ?",opts:uOpts(A,[w1*(h1+h2),A+2,2*(w1+h1+h2)]),ans:A,hint:"Дүрсийг 2 тэгш өнцөгт болгон хуваа: шар ба хөх. Тус бүрийн талбайг олоод нэм."}],
  steps:[{t:"Дүрсийг 2 тэгш өнцөгт болгон хуваана: шар ба хөх.",v:lSvg(w1,h1,w2,h2)},{t:"Шар хэсэг: "+w1+" × "+h1+" = "+A1+"."},{t:"Хөх хэсэг: "+w2+" × "+h2+" = "+A2+"."},{t:"Нийлүүлнэ: "+A1+" + "+A2+" = "+A+". Хариу: "+A+" квадрат метр ✅",v:lSvg(w1,h1,w2,h2)}]};}
function mkRectA(l,w){var A=l*w;return {story:"Тэгш өнцөгт хашааны урт "+l+" м, өргөн "+w+" м. Талбай хэд вэ?",vis:gridSvg(l,w,0),stages:[{q:"Талбай хэдэн квадрат метр вэ?",opts:uOpts(A,[2*(l+w),l+w,A+l]),ans:A,hint:"Талбай = урт × өргөн."}],steps:[{t:"Талбай = урт × өргөн.",v:gridSvg(l,w,0)},{t:l+" × "+w+" = "+A+"."},{t:"Хариу: "+A+" квадрат метр ✅"}]};}
function cubeSvg(l,w,hh){var s0=Math.min(30,240/(l+0.5*w),170/(hh+0.5*w)),dx=s0*0.5,dy=-s0*0.5,W=l*s0+w*dx+6,H=hh*s0+w*(-dy)+6,ox=3,oy=3+w*(-dy)+(hh-1)*s0,out='<svg class="rectsvg" viewBox="0 0 '+W.toFixed(0)+' '+H.toFixed(0)+'" width="'+W.toFixed(0)+'" height="'+H.toFixed(0)+'">',x,y,z;
 function P(a){return a.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ");}
 for(y=w-1;y>=0;y--)for(z=0;z<hh;z++)for(x=0;x<l;x++){var X=ox+x*s0+y*dx,Y=oy-z*s0+y*dy;
  out+='<polygon points="'+P([[X,Y],[X+dx,Y+dy],[X+s0+dx,Y+dy],[X+s0,Y]])+'" fill="#FDE68A" stroke="#92400E" stroke-width="1.2"/>';
  out+='<polygon points="'+P([[X+s0,Y],[X+s0+dx,Y+dy],[X+s0+dx,Y+s0+dy],[X+s0,Y+s0]])+'" fill="#F59E0B" stroke="#92400E" stroke-width="1.2"/>';
  out+='<polygon points="'+P([[X,Y],[X+s0,Y],[X+s0,Y+s0],[X,Y+s0]])+'" fill="#FCD34D" stroke="#92400E" stroke-width="1.2"/>';}
 return out+'</svg>';}
function mkVol(story,l,w,hh){var B=l*w,V=B*hh;
 return {story:story,vis:cubeSvg(l,w,hh),stages:[{q:"Эзлэхүүн хэдэн нэгж шоо вэ?",opts:uOpts(V,[B,l+w+hh,V+B]),ans:V,hint:"Доод давхаргад хэдэн шоо байна вэ? Хэдэн давхарга байна вэ? Үржүүлээрэй."}],
  steps:[{t:"Доод давхарга: урт × өргөн = "+l+" × "+w+" = "+B+" шоо.",v:cubeSvg(l,w,1)},{t:"Нийт "+hh+" давхарга байна.",v:cubeSvg(l,w,hh)},{t:"Эзлэхүүн = урт × өргөн × өндөр = "+l+" × "+w+" × "+hh+" = "+V+"."},{t:"Хариу: "+V+" нэгж шоо ✅"}]};}
var G5_VOL=[
 T("v5_area","🟨","Талбай: нийлмэл дүрс","yellow","Нийлмэл дүрсийг тэгш өнцөгтүүдэд хувааж, талбайг нь нэмнэ.",function(){return mkL(6,2,2,3);},function(){return [mkRectA(9,4),mkL(5,2,2,3),mkL(4,3,3,2),mkL(7,2,3,2),mkL(6,3,2,2)];},5),
 T("v5_vol","📦","Эзлэхүүн","blue","Эзлэхүүн = урт × өргөн × өндөр. Нэгж шоогоор тоолж болно.",function(){return mkVol("Ааруулын хайрцагт шоо хэлбэрийн ааруулыг урт нь 3, өргөн нь 2, өндөр нь 2 болгон өрөв. Хэдэн ааруул багтсан бэ?",3,2,2);},
  function(){return [mkVol("Ааруулын хайрцагт шоо ааруулыг урт нь 4, өргөн нь 2, өндөр нь 2 болгон өрөв. Хэдэн ааруул багтсан бэ?",4,2,2),
   mkVol("Усны савыг нэгж шоогоор дүүргэвэл урт нь 3, өргөн нь 3, өндөр нь 2 шоо. Эзлэхүүн хэд вэ?",3,3,2),
   mkVol("Тэгш өнцөгт усны сав: урт нь 5, өргөн нь 2, өндөр нь 3 нэгж шоо. Эзлэхүүн хэд вэ?",5,2,3),
   mkVol("Шагайн хайрцаг: урт нь 4, өргөн нь 3, өндөр нь 3 нэгж шоо. Эзлэхүүн хэд вэ?",4,3,3),
   mkVol("Өвлийн өвсний боодлыг урт нь 2, өргөн нь 2, өндөр нь 5 болгон овоолов. Хэдэн боодол вэ?",2,2,5)];},5)
];
function g5Vol(){g2TopicMenu(G5_VOL,"Талбай, эзлэхүүн","📦",home5);}

/* ---------- i. Даалгавар ---------- */
var G5_HW=[
 T("h5_mul","✖️","Үржих баганаар (3 × 2)","blue","Эхлээд нэгжээр, дараа нь аравтаар үржүүлээд, нэмнэ.",function(){return mkM32(312,21);},function(){return [[142,13],[223,32],[410,21],[135,24],[251,33],[164,15]].map(function(p){return mkM32(p[0],p[1]);});}),
 T("h5_div","➗","Урт хуваах","green","Зүүн талаас эхэлж, цифр бүрийг ээлжээр хуваана.",function(){return mkLD(684,4);},function(){return [[936,3],[545,5],[728,8],[882,7],[954,6],[492,4]].map(function(p){return mkLD(p[0],p[1]);});}),
 T("h5_pct","💯","Хувь","pink","25 % = ¼ тул 4 хэсэгт хуваана. 10 % = 1/10 тул 10 хэсэгт хуваана.",function(){return G5_PCT_HW[0];},function(){return G5_PCT_HW.slice(1);}),
 T("h5_mem","🧩","Өгүүлбэрийн гишүүн","purple","Асуулт тавь: Хэн? Юу? · Юу хийв? · Ямар? · Юуг?",function(){return {vis:'<div class="gsent">Дүү ишгээ тэвэрлээ.</div>',
   steps:[{t:"«Дүү ишгээ тэвэрлээ.» Гишүүн бүрийг асуултаар олъё."},{t:"Хэн ишгээ тэвэрлээ? — дүү. Өгүүлэгдэхүүн.",v:'<div class="gsent"><span class="gchip n">Дүү</span> ишгээ тэвэрлээ.</div>'},{t:"Дүү юу хийв? — тэвэрлээ. Өгүүлэхүүн.",v:'<div class="gsent">Дүү ишгээ <span class="gchip v">тэвэрлээ.</span></div>'},{t:"Дүү юугаа тэвэрлээ? — ишгээ. Нөхөх гишүүн ✅",v:'<div class="gsent">Дүү <span class="gchip o">ишгээ</span> тэвэрлээ.</div>'}]};},function(){return G5_MEM_HW.map(mkMem);})
];
function g5Hw(){g2TopicMenu(G5_HW,"Даалгавар","🎒",home5);}


/* ---------- grade 1: Таван хошуу мал ---------- */
var TV_INTRO=["Монголд таван хошуу мал бий.","Тэд бол адуу, үхэр, тэмээ, хонь, ямаа.","Бид малаа хайрладаг."];
var TV_ANIMALS=[
 {id:"aduu",name:"Адуу",icon:"🐎",text:["Адуу хурдан давхидаг.","Адуу чанга янцгаадаг.","Төлийг нь унага гэнэ.","Эхийг нь гүү гэдэг.","Гүүнээс саам сааж айраг эсгэдэг."],
  q:[["Адуу яаж дуугардаг вэ?",["Янцгаана","Мөөрнө","Буйлна"]],["Адууны төлийг юу гэдэг вэ?",["Унага","Тугал","Ботго"]],["Адууны эхийг юу гэдэг вэ?",["Гүү","Үнээ","Ингэ"]]]},
 {id:"uher",name:"Үхэр",icon:"🐄",text:["Үхэр өвс иддэг.","Үхэр чанга мөөрдөг.","Төлийг нь тугал гэнэ.","Эхийг нь үнээ гэдэг.","Үнээнээс сүү саадаг."],
  q:[["Үхэр яаж дуугардаг вэ?",["Мөөрнө","Янцгаана","Майлна"]],["Үхрийн төлийг юу гэдэг вэ?",["Тугал","Хурга","Ишиг"]],["Үхрийн эхийг юу гэдэг вэ?",["Үнээ","Гүү","Ингэ"]]]},
 {id:"temee",name:"Тэмээ",icon:"🐫",text:["Тэмээ хоёр бөхтэй.","Тэмээ буйлдаг.","Төлийг нь ботго гэнэ.","Эхийг нь ингэ гэдэг.","Тэмээнээс ноос авч, ачаа ачдаг."],
  q:[["Тэмээ яаж дуугардаг вэ?",["Буйлна","Янцгаана","Майлна"]],["Тэмээний төлийг юу гэдэг вэ?",["Ботго","Унага","Хурга"]],["Тэмээний эхийг юу гэдэг вэ?",["Ингэ","Гүү","Үнээ"]]]},
 {id:"honi",name:"Хонь",icon:"🐑",text:["Хонь сүргээрээ бэлчдэг.","Хонь майлдаг.","Төлийг нь хурга гэнэ.","Эхийг нь эм хонь гэдэг.","Хониноос ноос, мах авдаг."],
  q:[["Хонь яаж дуугардаг вэ?",["Майлна","Буйлна","Мөөрнө"]],["Хонины төлийг юу гэдэг вэ?",["Хурга","Ишиг","Унага"]],["Хонины эхийг юу гэдэг вэ?",["Эм хонь","Эм ямаа","Үнээ"]]]},
 {id:"yamaa",name:"Ямаа",icon:"🐐",text:["Ямаа хаданд авирах дуртай.","Ямаа майлдаг.","Төлийг нь ишиг гэнэ.","Эхийг нь эм ямаа гэдэг.","Ямаанаас ноолуур самнадаг."],
  q:[["Ямаа яаж дуугардаг вэ?",["Майлна","Буйлна","Янцгаана"]],["Ямааны төлийг юу гэдэг вэ?",["Ишиг","Тугал","Ботго"]],["Ямааны эхийг юу гэдэг вэ?",["Эм ямаа","Эм хонь","Ингэ"]]]}
];
function tvTextHtml(a){return '<div class="tv-text"><div class="tv-icon">'+a.icon+'</div>'+a.text.map(function(x){return '<div class="tv-s">'+x+'</div>';}).join('')+'</div>';}
function tvMenu(){
 var bs=TV_ANIMALS.map(function(a,i){return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){tvAnimal(i);}},[h("span",{},[a.icon+" "+a.name])]);});
 bs.push(h("div",{class:"tv-sep"},["🎮 Тоглоом"]));
 [["🔗 Төлөө эхтэй нь холбоорой",tvMatch,"green"],["🔊 Хэн ингэж дууддаг вэ?",tvSound,"pink"],["🎁 Юу өгдөг вэ?",tvProduct,"yellow"],["✅ 5 хошуу мал сонгох",tvFive,"orange"]].forEach(function(g){
  bs.push(h("button",{class:"menu-btn hw-btn c-"+g[2],onclick:g[1]},[h("span",{},[g[0]])]));});
 mount([top(true),h("h2",{class:"screen-title"},["🐎 Таван хошуу мал"]),h("div",{class:"tv-intro"},TV_INTRO.map(function(x){return h("div",{},[x]);})),h("div",{class:"big-menu"},bs),bk("◀ Буцах",home1)]);
}
function tvAnimal(i){
 var a=TV_ANIMALS[i];
 var items=a.q.map(function(q){return {vis:tvTextHtml(a),stages:[{q:q[0],opts:mkOpts(q[1]),ans:q[1][0],txt:true,hint:"Дээрх эхийг дахин уншаарай 👀"}]};});
 qzRun({title:a.icon+" "+a.name,items:items,back:tvMenu,backLabel:"◀ Буцах",again:function(){tvAnimal(i);}});
}
/* multi-answer choice game: opts shuffled, all correct answers must be picked */
function tvChoiceGame(cfg){
 var idx=0,picked=[],done=false,good=0,first=true;
 var items=cfg.items.map(function(it){return {p:it,opts:shuffle(it.options)};});
 function draw(){
  if(idx>=items.length)return fin();
  var it=items[idx],kids=[];
  kids.push(h("div",{class:"tv-prompt"},[h("span",{class:"tv-picon"},[it.p.icon||""]),h("span",{},[it.p.prompt])]));
  kids.push(h("div",{class:"msg"},[cfg.instruction]));
  var box=h("div",{class:"answers"});
  it.opts.forEach(function(o,i){
   var on=picked.indexOf(o)>=0,cls="ans txt"+(on?" tv-on":"");
   if(done){cls="ans txt"+(it.p.answers.indexOf(o)>=0?" right":(on?" wrong":""));}
   var b=h("button",{class:cls,style:toneStyle(KID_ORDER[(i+1)%KID_ORDER.length]),onclick:function(){if(done)return;var k=picked.indexOf(o);if(k>=0)picked.splice(k,1);else picked.push(o);draw();}},[(on&&!done?"☑️ ":"")+(done&&it.p.answers.indexOf(o)>=0?"✅ ":"")+o]);
   if(done)b.disabled=true;box.appendChild(b);
  });
  kids.push(box);
  if(!done)kids.push(btn("ctrl primary","✅ Шалгах",function(){if(!picked.length)return;done=true;
    var ok=picked.length===it.p.answers.length&&picked.every(function(x){return it.p.answers.indexOf(x)>=0;});
    it.ok=ok;if(ok&&first)good++;if(ok)addStars(1);draw();if(ok)confetti();},"min-height:76px"));
  else{
   var msg=it.ok?"Зөв! Сайн байна! 👍":"Зөв хариулт: "+it.p.answers.join(", ")+".";
   if(it.p.explain)msg+=" "+it.p.explain;
   kids.push(h("div",{class:"feedback "+(it.ok?"fb-ok":"fb-no")+" pop"},[msg]));
   if(!it.ok)kids.push(btn("ctrl","🔁 Дахиад оролдох",function(){done=false;picked=[];first=false;draw();}));
   kids.push(btn("ctrl primary",idx===items.length-1?"Дуусгах 🏁":"Дараагийн ▶",function(){idx++;picked=[];done=false;first=true;draw();}));
  }
  mount([top(true),h("h2",{class:"screen-title"},[cfg.title]),h("div",{class:"counter",style:"text-align:center;margin-bottom:8px"},["Даалгавар "+(idx+1)+" / "+items.length]),h("div",{class:"card",style:"margin-top:10px"},kids),bk("◀ Буцах",tvMenu)]);
 }
 function fin(){
  var cup=earnTrophy("animal:"+cfg.title,items.length>0&&items.every(function(it){return it.ok===true;}));
  mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},[cup?"🏆":"🌟"]),h("h2",{},["Чи чадлаа! 🎉"]),h("p",{},["Эхний оролдлогоор зөв: ⭐ "+good+" / "+items.length]),btn("ctrl primary","🔁 Дахин тоглох",function(){tvChoiceGame(cfg);}),btn("ctrl","◀ Буцах",tvMenu),btn("ctrl","🏠 Нүүр",home)])]);confetti();
 }
 draw();
}
function tvSound(){tvChoiceGame({title:"🔊 Хэн ингэж дууддаг вэ?",instruction:"Аль мал ингэж дуугардаг вэ? Хоёр мал байж болно.",items:[
 {prompt:"Янцгаана",icon:"🐎",options:["Адуу","Үхэр","Тэмээ"],answers:["Адуу"]},
 {prompt:"Мөөрнө",icon:"🐄",options:["Хонь","Үхэр","Адуу"],answers:["Үхэр"]},
 {prompt:"Буйлна",icon:"🐫",options:["Тэмээ","Ямаа","Үхэр"],answers:["Тэмээ"]},
 {prompt:"Майлна",icon:"🐑🐐",options:["Адуу","Хонь","Тэмээ","Ямаа"],answers:["Хонь","Ямаа"],explain:"Хонь, ямаа хоёулаа майлдаг."}]});}
function tvProduct(){tvChoiceGame({title:"🎁 Юу өгдөг вэ?",instruction:"Энэ зүйлийг аль мал өгдөг вэ? Хоёр мал байж болно.",items:[
 {prompt:"Айраг",icon:"🥛",options:["Адуу","Хонь","Ямаа"],answers:["Адуу"]},
 {prompt:"Сүү",icon:"🥛",options:["Үхэр","Адуу","Тэмээ"],answers:["Үхэр"]},
 {prompt:"Ноолуур",icon:"🧶",options:["Үхэр","Ямаа","Адуу"],answers:["Ямаа"]},
 {prompt:"Мах",icon:"🍖",options:["Хонь","Адуу","Ямаа"],answers:["Хонь"]},
 {prompt:"Ноос",icon:"🧶",options:["Хонь","Үхэр","Тэмээ"],answers:["Хонь","Тэмээ"],explain:"Хонь, тэмээ хоёулаа ноос өгдөг."}]});}
function tvFive(){tvChoiceGame({title:"✅ 5 хошуу мал сонгох",instruction:"Таван хошуу мал болох бүх амьтныг сонгоорой. Нэг нь мал биш шүү!",items:[
 {prompt:"Таван хошуу мал гэж аль аль нь вэ?",icon:"🐎",options:["🐎 Адуу","🐕 Нохой","🐄 Үхэр","🐫 Тэмээ","🐑 Хонь","🐐 Ямаа"],answers:["🐎 Адуу","🐄 Үхэр","🐫 Тэмээ","🐑 Хонь","🐐 Ямаа"],explain:"Нохой бол хүний сайн найз, малыг манадаг. Гэхдээ таван хошуу малд ордоггүй."}]});}
/* match young -> mother */
var TV_PAIRS=[{y:"Унага",yi:"🐴",m:"Гүү"},{y:"Тугал",yi:"🐮",m:"Үнээ"},{y:"Ботго",yi:"🐫",m:"Ингэ"},{y:"Хурга",yi:"🐑",m:"Эм хонь"},{y:"Ишиг",yi:"🐐",m:"Эм ямаа"}];
function tvMatch(){
 var left=shuffle(TV_PAIRS),right=shuffle(TV_PAIRS),selL=null,selR=null,linked={},mistakes=0,msg="Төл дээр дараад, эхийг нь олоорой.";
 function check(){
  if(selL===null||selR===null)return;
  if(left[selL].y===right[selR].y){linked[left[selL].y]=1;msg="Зөв! "+left[selL].y+" — "+right[selR].m+" 👍";addStars(1);}
  else{mistakes++;msg="Дахиад оролдоод үз 💪 Энэ төлийн эх өөр шүү.";}
  selL=null;selR=null;
 }
 function draw(){
  var n=Object.keys(linked).length;
  if(n===TV_PAIRS.length){earnTrophy("animal:match",true);mount([top(true),h("div",{class:"card finish"},[h("div",{class:"trophy"},["🏆"]),h("h2",{},["Бүгдийг холболоо! 🎉"]),h("p",{},["Унага — гүү, тугал — үнээ, ботго — ингэ, хурга — эм хонь, ишиг — эм ямаа."]),btn("ctrl primary","🔁 Дахин тоглох",tvMatch),btn("ctrl","◀ Буцах",tvMenu)])]);confetti();return;}
  var grid=h("div",{class:"tv-match"});
  var L=h("div",{class:"tv-col"}),R=h("div",{class:"tv-col"});
  left.forEach(function(p,i){var b=h("button",{class:"tv-card"+(linked[p.y]?" linked":"")+(selL===i?" sel":""),onclick:function(){if(linked[p.y])return;selL=i;check();draw();}},[p.yi+" "+p.y]);L.appendChild(b);});
  right.forEach(function(p,i){var b=h("button",{class:"tv-card"+(linked[p.y]?" linked":"")+(selR===i?" sel":""),onclick:function(){if(linked[p.y])return;selR=i;check();draw();}},[p.m]);R.appendChild(b);});
  grid.appendChild(L);grid.appendChild(R);
  mount([top(true),h("h2",{class:"screen-title"},["🔗 Төлөө эхтэй нь холбоорой"]),h("div",{class:"card"},[h("div",{class:"msg"},[msg]),grid]),bk("◀ Буцах",tvMenu)]);
 }
 draw();
}

var AN_INTRO="Монгол орны ой тайга, тал хээр, говь, уулс бол олон ан амьтны гэр юм. Мазаалай, тахь, хавтгай, ирвэс шиг зарим амьтан маш цөөхөн үлдсэн тул Улаан номонд бичигдсэн. Бид ан амьтнаа агнахгүй, амьдарч буй газрыг нь цэвэр байлгаж, тэднийг хайрлан хамгаалъя. Ан амьтнаа хайрлах нь эх орноо хайрлах явдал юм.";
var AN_G4=[{"id": "an1", "icon": "🐑", "title": "Аргаль", "s": ["Тугалмайтны багт багтдаг хивэгч амьтан.", "Их биеийн зүс хүрэн бор, хүрэвтэр, хэвлий цайвар.", "Төв Азид тархсан.", "Мөч урттай.", "Эрийг нь угалз, эмийг нь аргаль гэнэ.", "Угалзын эвэр маш сүрлэг."], "vocab": [["хивэгч", "идсэн хоолоо амандаа буцаан авч дахин зажилдаг амьтан"], ["угалз", "аргаль хонины эр"], ["сүрэг", "хамтдаа амьдардаг олон амьтан"], ["хургалах", "хонь, аргаль төл гаргах"]], "q": [["Аргалийн эрийг юу гэдэг вэ?", ["Угалз", "Тэх", "Дайр"], null], ["Аргаль хаана тархсан бэ?", ["Төв Азид", "Австралид", "Африкт"], null], ["Аргалийн мөч ямар вэ?", ["Урт", "Богино", "Огт байхгүй"], null], ["Угалзын эвэр ямар вэ?", ["Маш сүрлэг", "Жижиг", "Эвэргүй"], null]]}, {"id": "an2", "icon": "🐻", "title": "Баавгай", "s": ["Дэлхий дээр Өмнөд туйл, Австрали тивээс бусад газарт 8 төрлийн баавгай байдаг.", "Биеийн өндөр нь 3 м орчим, жин нь 600 кг.", "Том толгой, богино бүдүүн хүзүү, жижиг дугуй хэлбэртэй чихтэй маш тэнхээтэй лагс амьтан.", "Эрийг нь шармаахай, эмийг нь эвш, үр төлийг нь бамбарууш гэнэ.", "Махчин амьтан боловч самар жимс, ургамал, шоргоолж хорхойгоор ч хооллоно.", "Өвөл ичдэг.", "Ой тайгын гүнд амьдардаг.", "Тэр болгон хүнд үзэгддэггүй."], "vocab": [["ичээ", "баавгай өвөлдөө унтдаг нүх, хонхор"], ["ой тайга", "мод ихтэй, өвөл цас ихтэй нутаг"], ["хумс", "хөлийн хурууны үзүүрийн хатуу хэсэг"]], "q": [["Дэлхий дээр хэдэн төрлийн баавгай байдаг вэ?", ["8", "2", "20"], null], ["Баавгайн эрийг юу гэдэг вэ?", ["Шармаахай", "Эвш", "Бамбарууш"], null], ["Баавгай өвөл юу хийдэг вэ?", ["Ичдэг", "Нүүдэг", "Өндөглөдөг"], null], ["Баавгай хаана амьдардаг вэ?", ["Ой тайгын гүнд", "Далайн ёроолд", "Элсэн цөлд"], null]]}, {"id": "an3", "icon": "🦌", "title": "Бор гөрөөс", "s": ["Бор гөрөөс бол бугынхан овгийн дунд биетэй амьтан.", "Эрийг нь гур, эмийг нь зүр, төлийг нь янзага гэнэ.", "Зөвхөн гур эвэртэй.", "Зун улаан шаргал, өвөл бараан саарал зүстэй, хойд талдаа цагаан толботой.", "Алтай, Хангай, Хэнтийн ой, ойт хээрт амьдарна.", "Зун өвс, мөөг, жимс, өвөл модны мөчир, нахиа иднэ.", "Янзага нуруугаараа цоохор толботой."], "vocab": [["гур", "бор гөрөөсний эр"], ["зүр", "бор гөрөөсний эм"], ["янзага", "бор гөрөөсний төл"], ["ойт хээр", "мод, нуга хоёр холилдсон нутаг"]], "q": [["Бор гөрөөсний эрийг юу гэдэг вэ?", ["Гур", "Зүр", "Янзага"], null], ["Бор гөрөөсний аль нь эвэргүй вэ?", ["Зүр", "Гур", "Хоёулаа эвэртэй"], null], ["Бор гөрөөс хаана амьдардаг вэ?", ["Ой, ойт хээрт", "Говийн элсэнд", "Нуурын усанд"], null], ["Бор гөрөөс өвөл юу иддэг вэ?", ["Модны мөчир, нахиа", "Загас", "Мах"], null]]}, {"id": "an4", "icon": "🦌", "title": "Бөхөн", "s": ["Манай орны Хүйсийн говь, Хар ус, Дөрөө нуур, Хар азаргын нурууны зүүн биеэр нутагладаг, ховор тааралдах дархан цаазат туурайтан, хуурайвтар хээр буюу говийн амьтан.", "Бөгтөр давжаа биетэй, хандгайнх мэт монхор хамартай, зун бор өвөл саарал зүстэй, зоогоо дагасан бор судалтай, голдуу таана, хөмүүл, хялгана, агь бударганаар хооллоно."], "vocab": [["унаган зүйл", "зөвхөн нэг орны нутагт байдаг амьтан"], ["гөрөөс", "бага зэрэг бугатай төстэй туруутан амьтан"], ["нэн ховор", "маш цөөхөн үлдсэн"], ["шорон эвэр", "салаагүй, шулуун эвэр"]], "q": [["Бөхөн манай орны хаана нутагладаг вэ?", ["Хүйсийн говь, Хар ус, Дөрөө нуурын орчимд", "Хөвсгөлийн тайгад", "Хэнтийн голд"], null], ["Бөхөн ямар хамартай вэ?", ["Хандгайнх мэт монхор", "Шулуун, урт", "Хошуугүй"], null], ["Бөхөн өвөл ямар зүстэй вэ?", ["Саарал", "Улаан", "Хар"], null], ["Бөхөн голдуу юугаар хооллодог вэ?", ["Таана, хөмүүл, хялгана, агь бударганаар", "Загасаар", "Махаар"], null]]}, {"id": "an5", "icon": "🦌", "title": "Буга", "s": ["Манай орны Хэнтий, Хангай, Хөвсгөл, Хянганы ойт хээр, уул тайгад амьдрах дархан цаазат амьтан.", "Эрийг тураг, эмийг согоо гэнэ.", "Бие гүйцсэн тураг нь олон салаа хос эвэртэй байдаг.", "Зүйл бүрийн нарийн өвс ногоо, мод бутны залуу мөчир, навч, хушны самраар хооллоно."], "vocab": [["дайр", "бугын эр"], ["согоо", "бугын эм"], ["сэрвэгэр эвэр", "олон салаатай том эвэр"], ["ороо", "амьтан хос болж үржих цаг"]], "q": [["Бугын эрийг юу гэдэг вэ?", ["Тураг", "Согоо", "Гур"], null], ["Бугын эмийг юу гэдэг вэ?", ["Согоо", "Тураг", "Янзага"], null], ["Бие гүйцсэн тураг ямар эвэртэй байдаг вэ?", ["Олон салаа хос эвэртэй", "Эвэргүй", "Нэг шулуун эвэртэй"], null], ["Буга юугаар хооллодог вэ?", ["Өвс ногоо, мөчир, навч, хушны самраар", "Загасаар", "Махаар"], null]]}, {"id": "an6", "icon": "🐾", "title": "Булга", "s": ["Манай орны Алтай, Хангай, Хэнтийн зэлүүд нутгийн ойд хад асга, босоо модны хөндий, нүх хонгилд амьдардаг дархан цаазат амьтан юм.", "Үнэрлэх сонсохдоо маш сайн соргог.", "Эрийг эрхэс, эмийг эвшхэс гэнэ.", "Өдөрт унтаж, үүрээр ангуучилдаг холимог тэжээлтэй.", "Арьс нь урт сортой, гялалзсан, тансаг үстэй."], "vocab": [["суусрынхан", "булга, дорго, нохой зээх зэрэг амьтны овог"], ["торгомсог", "торго шиг зөөлөн, гялалзсан"], ["хад асга", "чулуурхаг, хад нуранги ихтэй газар"]], "q": [["Булга хаана амьдардаг вэ?", ["Ойд, хад асга, модны хөндий, нүх хонгилд", "Говийн элсэнд", "Усан дотор"], null], ["Булганы эрийг юу гэдэг вэ?", ["Эрхэс", "Эвшхэс", "Мангис"], null], ["Булга хэзээ ангуучилдаг вэ?", ["Үүрээр", "Үд дунд", "Шөнө дунд"], null], ["Булганы арьс ямар үстэй вэ?", ["Урт сортой, гялалзсан, тансаг", "Богино, хатуу", "Өргөстэй"], null]]}, {"id": "an7", "icon": "🦡", "title": "Дорго", "s": ["Манай орны хангай, ойт хээр тал, говь нутагт байдаг биеэр хоточ банхраас томгүй, хөл богино, хоншоор шонтгор, нүд жижиг, бүдүүн богино хүзүүтэй, бие нь түгдгэр, урт сэгсгэр үстэй.", "Эрийг гангис, эмийг мангис, үр төлийг ганис гэдэг.", "Шөнийн цагаар оготно, мэлхий, гүрвэл, шавж, шувууны өндөг, ангаахайгаар хооллоно."], "vocab": [["үүр", "амьтны амьдрах нүх, байр"], ["зулзага", "мах идэштэн амьтны төл"], ["нөөцлөх", "хожим идэхээр нууж хадгалах"]], "q": [["Доргын эрийг юу гэдэг вэ?", ["Гангис", "Мангис", "Ганис"], null], ["Доргын үр төлийг юу гэдэг вэ?", ["Ганис", "Гангис", "Мөндөл"], null], ["Доргын хөл ямар вэ?", ["Богино", "Маш урт", "Далавчтай"], null], ["Дорго хэдийд хооллодог вэ?", ["Шөнийн цагаар", "Үд дунд", "Өглөө л"], null]]}, {"id": "an8", "icon": "🦔", "title": "Зараа", "s": ["Манай оронд дагуурын, дэлдэн гэх 2 төрлийн зараа амьдардаг.", "Дагуурын зараа Дорнод болон төвийн нутгийн тал хээр, ойт хээр, горхины сав газар, булаг шанд худгийн ойролцоо нутагладаг.", "Дэлдэн зараа Их нууруудын хотгор, Дундговь, Сүхбаатар аймгаас урагших бүх говь цөлд амьдарна.", "Зарааны зулзагыг бөөдий гэнэ.", "Үдшийн бүрэнхий харанхуйгаар жижиг мэрэгчид, ангаахай, цох, гүрвэл, могой, мэлхийгээр хооллоно."], "vocab": [["өргөс", "зарааны нуруунд байдаг хатуу, хурц үс"], ["хуйлрагдах", "бөмбөлөг шиг нугалж ороох"], ["ичих", "хүйтэн цагт унтаж өнгөрүүлэх"]], "q": [["Манай оронд хэдэн төрлийн зараа амьдардаг вэ?", ["2", "5", "10"], null], ["Зарааны зулзагыг юу гэдэг вэ?", ["Бөөдий", "Ишиг", "Хурга"], null], ["Дэлдэн зараа хаана амьдардаг вэ?", ["Говь цөлд", "Далайн эрэгт", "Мөсөн дээр"], null], ["Зараа хэдийд хооллодог вэ?", ["Үдшийн бүрэнхий харанхуйгаар", "Үд дунд", "Өглөө эрт"], null]]}, {"id": "an9", "icon": "🐗", "title": "Зэрлэг гахай", "s": ["Манай орны Хангай, Хэнтий, Хөвсгөлийн уулархаг нутгаар тархсан, туурайтны багийн хивдэггүй амьтан.", "Эрийг нь бодон, эмийг нь мэгж, үр төлийг нь хух гэх ба хөрс сэндийчихэд зохицсон шонтгор хоншоортой, дөрвөн соёотой.", "Самар, мөөг, ургамлын үндэс, хорхой шавж, мэрэгчдээр хооллоно.", "Арьс нь зузаан, ширүүн хялгас үстэй, үнэрлэх сонсох эрхтэн сайн хөгжсөн байдаг."], "vocab": [["соёо", "амнаас цухуйсан урт, хурц шүд"], ["тоорой", "зэрлэг гахайн төл"], ["элдэв идэшт", "ургамал, мах хоёуланг иддэг"], ["дэд зүйл", "нэг зүйлийн дотор жаахан ялгаатай нэг бүлэг"]], "q": [["Зэрлэг гахайн эрийг юу гэдэг вэ?", ["Бодон", "Мэгж", "Хух"], null], ["Зэрлэг гахайн үр төлийг юу гэдэг вэ?", ["Хух", "Бодон", "Янзага"], null], ["Зэрлэг гахай хэдэн соёотой вэ?", ["Дөрвөн", "Нэг", "Соёогүй"], null], ["Зэрлэг гахай хаана тархсан бэ?", ["Хангай, Хэнтий, Хөвсгөлийн уулархаг нутагт", "Далайн эрэгт", "Цөлийн элсэнд"], null]]}, {"id": "an10", "icon": "🐆", "title": "Ирвэс", "s": ["Манай орны Алтай Хангайн нуруу, байц хад цохиогоор амьдардаг.", "Улаан номонд орсон дархан цаазат, муурын овгийн, барсын төрлийн махчин амьтан юм.", "Сүүлэндээ их тэнхээтэй.", "Хурц хумс шүдтэй гэтэх чадвараараа хоол тэжээлээ олдог.", "Гойд өтгөн ноолуур торгомсог зөөлөн сор бүхий арьстай.", "Уулын агуй хонгилд үүрээ засдаг."], "vocab": [["цоохор", "бараан толботой, алаг"], ["сарвуу", "муурын хумстай хөл"], ["нуугдмал", "бусдад харагдахгүй нуугдан амьдардаг"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Ирвэс ямар овгийн амьтан бэ?", ["Муурын овгийн", "Адууны овгийн", "Тэмээний овгийн"], null], ["Ирвэс хаана үүрээ засдаг вэ?", ["Уулын агуй хонгилд", "Усан дотор", "Модны оройд"], null], ["Ирвэс юундаа их тэнхээтэй вэ?", ["Сүүлэндээ", "Чихэндээ", "Эвэртээ"], null], ["Ирвэс хаана амьдардаг вэ?", ["Алтай, Хангайн нуруу, байц хад цохиогоор", "Далайн эрэгт", "Тал хээрийн намагт"], null]]}, {"id": "an11", "icon": "🐻", "title": "Мазаалай", "s": ["Дэлхий дээр зөвхөн Монгол Алтайн цаад говь, Сэгс цагаан богд, Эхийн гол, Шар хулс зэрэг газарт нэн ховор тааралдах Улаан номонд орсон дархан цаазат говийн баавгай юм.", "Говь цөлийн амьдралд зохицсон шалмаг, түргэн хөдөлгөөнтэй, мохоо бахим хумстай, цайвардуу буурал үстэй, жижигхэн нүдтэй, биеэр ойн хүрэн баавгайнаас жижиг юм.", "Зээргэнэ, хармаг жимс, мэрэгчид, хэвлээр явагчид, хорхой шавжаар хооллоно."], "vocab": [["дэд зүйл", "нэг зүйлийн дотор жаахан ялгаатай нэг бүлэг"], ["дархан цаазат газар", "амьтан ургамлыг онцгойлон хамгаалдаг газар"], ["ичих", "хүйтэн цагт унтаж өнгөрүүлэх"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Мазаалай ямар баавгай вэ?", ["Говийн баавгай", "Цагаан баавгай", "Хүрэн баавгай"], null], ["Мазаалай биеэр ямар вэ?", ["Ойн хүрэн баавгайнаас жижиг", "Заанаас том", "Хулганаас жижиг"], null], ["Мазаалай хаана тааралддаг вэ?", ["Монгол Алтайн цаад говь, Сэгс цагаан богд зэрэг газарт", "Хөвсгөлийн тайгад", "Далайн эрэгт"], null], ["Мазаалай юугаар хооллодог вэ?", ["Зээргэнэ, хармаг жимс, мэрэгчдээр", "Загасаар", "Зөвхөн өвсөөр"], null]]}, {"id": "an12", "icon": "🐱", "title": "Мануул", "s": ["Манай орны ойт хээр, хад чулуутай бэсрэг уулс, хуурай гандуу, задгай нутгаар тааралддаг.", "Богино бахим мөчтэй зэрлэг муурын овгийн амьтан.", "Мануулын зулзагыг ногоолой гэнэ.", "Үлийн цагаан оготно, зурам, жижиг мэрэгч амьтдаар хооллодог, бүрэнхий шөнийн нуугдмал амьдралтай."], "vocab": [["тал хээр", "мод багатай, өвсөрхөг уудам нутаг"], ["хоргодох", "аюулаас нуугдаж амрах"], ["мэрэгч", "жижиг шүдээрээ мэрдэг амьтан, жишээ нь хулгана"]], "q": [["Мануулын зулзагыг юу гэдэг вэ?", ["Ногоолой", "Мөндөл", "Ишиг"], null], ["Мануул ямар овгийн амьтан бэ?", ["Зэрлэг муурын овгийн", "Адууны овгийн", "Бугын овгийн"], null], ["Мануул юугаар хооллодог вэ?", ["Үлийн цагаан оготно, зурам, жижиг мэрэгчдээр", "Өвсөөр", "Загасаар"], null], ["Мануулын мөч ямар вэ?", ["Богино бахим", "Маш урт", "Далавчтай"], null]]}, {"id": "an13", "icon": "🦫", "title": "Минж", "s": ["Манай орны мэрэгчдээс хамгийн том, агнуурын үнэт үслэг энэ амьтан дархан цаазлагдсан.", "Устай болон хуурай газарт хослон амьдардаг.", "Хавтгай сүүлтэй, ихэвчлэн цайвар хүрэн, бор шаргал өнгөтэй.", "Үс нь өтгөн ноолууртай, урт ширүүвтэр сортой.", "Гол усны эрэг дагуу нүхэнд үүрээ засдаг.", "Өвслөг ургамал, модны холтос, мөчир, навчаар хооллоно."], "vocab": [["мэрэгч", "шүдээрээ юм мэрдэг амьтан"], ["овоохой", "минжийн голд засдаг амьдрах байр"], ["холбоос", "хурууны завсрыг холбосон арьс, сэлэхэд тус болно"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Минж манай орны мэрэгчдээс ямар нь вэ?", ["Хамгийн том нь", "Хамгийн жижиг нь", "Хамгийн хурдан нь"], null], ["Минжийн сүүл ямар вэ?", ["Хавтгай", "Сэвсгэр, урт", "Огт байхгүй"], null], ["Минж хаана үүрээ засдаг вэ?", ["Гол усны эрэг дагуу нүхэнд", "Модны оройд", "Элсэн манханд"], null], ["Минж юугаар хооллодог вэ?", ["Өвслөг ургамал, модны холтос, мөчир, навчаар", "Махаар", "Загасаар"], null]]}, {"id": "an14", "icon": "🐾", "title": "Нохой зээх", "s": ["Манай орны хойд хэсгээр амьдардаг.", "Богино хөл, өргөн дугуйдуу толгой, жижиг нүд, дугуй хэлбэрийн чихтэй.", "Эр нь эмээсээ том.", "Оготно, зурам зэрэг жижиг мэрэгчид, жимс жимсгэнэ, шувууны өндгөөр хооллоно."], "vocab": [["суусрынхан", "булга, дорго, нохой зээх зэрэг амьтны овог"], ["тавхай", "амьтны хөлийн ёроол"], ["сэг зэм", "үхсэн амьтны бие"], ["тэнүүчлэх", "нэг газартаа биш, холоор явж амьдрах"]], "q": [["Нохой зээх манай орны хаана амьдардаг вэ?", ["Хойд хэсгээр", "Говийн элсэнд", "Далайн ёроолд"], null], ["Нохой зээхийн эр нь эмээсээ ямар вэ?", ["Том", "Жижиг", "Яг адилхан"], null], ["Нохой зээхийн чих ямар хэлбэртэй вэ?", ["Дугуй", "Шовх, урт", "Чихгүй"], null], ["Нохой зээх юугаар хооллодог вэ?", ["Жижиг мэрэгчид, жимс жимсгэнэ, шувууны өндгөөр", "Зөвхөн өвсөөр", "Загасаар"], null]]}, {"id": "an15", "icon": "🐹", "title": "Тарвага", "s": ["Алтай, Хангай тал хээрийн нутагт өргөн тархсан байдаг.", "Эрийг нь бурхи, эмийг нь тарч, зулзагыг нь мөндөл гэдэг.", "Зүйл бүрийн шаваг үндэс элбэгтэй газар нүх малтаж бүлээр амьдардаг.", "Өвөлдөө нүхээ битүүлж ичдэг."], "vocab": [["мэрэгч", "шүдээрээ юм мэрдэг амьтан"], ["ичээ", "өвөл унтаж өнгөрүүлэх хугацаа, нүх"], ["мөндөл", "тарваганы төл"], ["тарга тэвээрэг", "тарган, хүч сайтай байдал"]], "q": [["Тарваганы эрийг юу гэдэг вэ?", ["Бурхи", "Тарч", "Мөндөл"], null], ["Тарваганы зулзагыг юу гэдэг вэ?", ["Мөндөл", "Бурхи", "Ишиг"], null], ["Тарвага хэрхэн амьдардаг вэ?", ["Нүх малтаж, бүлээр", "Усан дотор", "Модны оройд"], null], ["Тарвага өвөл юу хийдэг вэ?", ["Нүхээ битүүлж ичдэг", "Урагшаа нүүдэг", "Өндөглөдөг"], null]]}, {"id": "an16", "icon": "🐎", "title": "Тахь", "s": ["Одоогийн монгол адууны өвөг байгальд зэрлэгээр тааралдахаа больсон учир Хустайн нуруу, Тахийн тал, Хомын талд гадны орнуудаас эргүүлэн авчирч нутагшуулж байгаа Улаан номонд орсон дархан цаазат амьтан юм.", "Тахь нь босоо дэлтэй, шингэн сүүлтэй, ухаа хонгор зүстэй.", "Өвс ургамлаар хооллодог.", "Цагт 60-70 км хурдлах чадвартай."], "vocab": [["нутагшуулах", "нэгэн цагт байсан газарт нь амьтныг буцааж авчирч суулгах"], ["хул хонгор", "шаргал бор өнгө"], ["бахим", "зузаан, том, хүчтэй"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Тахь юуны өвөг вэ?", ["Одоогийн монгол адууны", "Тэмээний", "Хонины"], null], ["Тахийн дэл ямар вэ?", ["Босоо", "Урт, унжсан", "Дэлгүй"], null], ["Тахь цагт хэдэн км хурдлах чадвартай вэ?", ["60-70 км", "5 км", "300 км"], null], ["Тахийг хаана нутагшуулж байгаа вэ?", ["Хустайн нуруу, Тахийн тал, Хомын талд", "Далайн эрэгт", "Хотын төвд"], null]]}, {"id": "an17", "icon": "🐰", "title": "Туулай", "s": ["Манай орны бүх нутагт тархсан.", "Урт босоо чихтэй, хөдөлгөөн хурдтай, хойд хөл нь хүчтэй учраас дэгдэж явдаг.", "Голдуу модлог ургамал, зэрлэг жимс навч, өвсөөр хооллодог.", "Зүс нь зун бор саарал, өвөл арай цайвардуу болдог бөгөөд үс нь өтгөн зөөлөн ноолуурхаг амьтан юм."], "vocab": [["цөлөрхөг хээр", "говь, хээрийн завсрын хуурай нутаг"], ["бүрэнхий", "нар жаргаж, харанхуй болох үе"], ["ургамал идэштэн", "зөвхөн ургамал иддэг амьтан"]], "q": [["Туулайн чих ямар вэ?", ["Урт, босоо", "Богино, дугуй", "Чихгүй"], null], ["Туулай яагаад дэгдэж явдаг вэ?", ["Хойд хөл нь хүчтэй учраас", "Далавчтай учраас", "Усанд сэлдэг учраас"], null], ["Туулай хаана тархсан бэ?", ["Манай орны бүх нутагт", "Зөвхөн далайд", "Зөвхөн мөсөн дээр"], null], ["Туулайн зүс өвөл ямар болдог вэ?", ["Арай цайвардуу", "Хар", "Улаан"], null]]}, {"id": "an18", "icon": "🦊", "title": "Үнэг", "s": ["Азийн дийлэнх хэсэг буюу Монголын ойт хээр, говь тал, уул нуруу байгалийн бүхий л бүсэд амьдардаг.", "Оготно, хулгана, жижиг мэрэгчид, мэлхий, гүрвэл, шавж хорхой, шувуу мөн зарим төрлийн ургамлаар хооллодог.", "Өвөл үнэгний үс сор сайтай, өтгөн сахлаг байдаг."], "vocab": [["чонынхон", "чоно, үнэг, нохой зэрэг амьтны овог"], ["сагсгар", "сэвсгэр, өтгөн үстэй"], ["гуу жалга", "уулын нарийн хөндий, хавцал"]], "q": [["Үнэг Монголд хаана амьдардаг вэ?", ["Байгалийн бүхий л бүсэд", "Зөвхөн далайд", "Зөвхөн мөсөнд"], null], ["Үнэг юугаар хооллодог вэ?", ["Оготно, хулгана, жижиг мэрэгчдээр", "Зөвхөн өвсөөр", "Зөвхөн загасаар"], null], ["Өвөл үнэгний үс ямар байдаг вэ?", ["Сор сайтай, өтгөн сахлаг", "Богино, сийрэг", "Өргөстэй"], null], ["Үнэг аль тивийн дийлэнх хэсэгт амьдардаг вэ?", ["Азийн", "Австралийн", "Антарктидын"], null]]}, {"id": "an19", "icon": "🐫", "title": "Хавтгай", "s": ["Төв Ази, Монголд нэн ховор тааралдах 2 бөхт тэмээний ойрын өвөг.", "Улаан номонд орсон дархан цаазат амьтан.", "Тэмээг бодвол нарийн шөмбөгөр хошуутай, жижиг бөхтэй, зэгзгэр гоолиг хөлтэй, ул таваг бага, өвдөг, шил зогдортой богино шингэн үстэй хараа хурц, үнэрч, соргог амьтан.", "Элсэн цөлийн заг, сухай, шар мод зээргэнэ, багалуураар хооллож, говийн баянбүрд, борооны тогтмол усанд хааяа үзэгдэнэ.", "Маш олон хоног ус ундгүй явж чадна."], "vocab": [["бөх", "тэмээний нуруун дээрх өөхтэй овойлт"], ["буур", "тэмээний эр"], ["ингэ", "тэмээний эм"], ["ботго", "тэмээний төл"]], "q": [["Хавтгай юуны ойрын өвөг вэ?", ["2 бөхт тэмээний", "Адууны", "Хонины"], null], ["Хавтгай тэмээг бодвол ямар хошуутай вэ?", ["Нарийн шөмбөгөр", "Өргөн, хавтгай", "Хошуугүй"], null], ["Хавтгай хэр удаан ус ундгүй явж чаддаг вэ?", ["Маш олон хоног", "Нэг цаг", "Нэг минут"], null], ["Хавтгай юугаар хооллодог вэ?", ["Заг, сухай, шар мод, зээргэнэ, багалуураар", "Загасаар", "Махаар"], null]]}, {"id": "an20", "icon": "🫎", "title": "Хандгай", "s": ["Манай орны Хангай, Хэнтийн нурууны буйд зэлүүд хөвчид тааралдах сүүгээр бойжигч туурайтны багийн хамгийн том биетэй, дархан цаазат амьтан юм.", "Бие гүйцсэн хандгайн хос эвэр нь том бөгөөд олон салаа байдаг.", "Эрийг манж, эмийг сүндэс, төлийг нь ходол гэнэ.", "Хус, бургасны навч, найлуур, холтос торлогоор хооллодог."], "vocab": [["мэнж", "хандгайн эр"], ["сүндэс", "хандгайн эм"], ["ходол", "хандгайн төл"], ["тайга", "шилмүүст мод ихтэй хүйтэн ой"]], "q": [["Хандгайн эрийг юу гэдэг вэ?", ["Манж", "Сүндэс", "Ходол"], null], ["Хандгайн төлийг юу гэдэг вэ?", ["Ходол", "Манж", "Янзага"], null], ["Бие гүйцсэн хандгайн хос эвэр ямар байдаг вэ?", ["Том бөгөөд олон салаа", "Жижиг, шулуун", "Эвэргүй"], null], ["Хандгай хаана тааралддаг вэ?", ["Хангай, Хэнтийн нурууны буйд зэлүүд хөвчид", "Говийн элсэнд", "Далайн эрэгт"], null]]}, {"id": "an21", "icon": "🦌", "title": "Хар сүүлт зээр", "s": ["Манай орны Алтайн өвөр говь, Их нууруудын хотгороос Дорнод Монголын их тал хүртэл хэдэн зуугаараа сүрэглэн явдаг.", "Амьдрах орчныг тэлэх зорилгоор дархан цаазтай болгосон.", "Эрийг нь манхим, эмийг нь сартагчин, төлийг нь янзага гэнэ.", "Говь хээрийн ургамлаар хооллодог, сонор чихтэй, хурц хараатай, говийн задгай ус, шанд бүхий газрыг түшиж амьдардаг."], "vocab": [["говь цөл", "усгүй, элс, хайргатай хуурай нутаг"], ["нүүдэллэх", "ус, өвсийг даган өөр газар нүүх"], ["бударгана", "говийн хуурай нутагт ургадаг бут ургамал"]], "q": [["Хар сүүлт зээрийн эрийг юу гэдэг вэ?", ["Манхим", "Сартагчин", "Янзага"], null], ["Хар сүүлт зээрийн төлийг юу гэдэг вэ?", ["Янзага", "Манхим", "Мөндөл"], null], ["Хар сүүлт зээр хэрхэн явдаг вэ?", ["Хэдэн зуугаараа сүрэглэн", "Ганц нэгээрээ", "Усанд сэлж"], null], ["Хар сүүлт зээр юугаар хооллодог вэ?", ["Говь хээрийн ургамлаар", "Махаар", "Загасаар"], null]]}, {"id": "an22", "icon": "🐴", "title": "Хулан", "s": ["Адууны овгийн амьтан, жижиг чийрэг биетэй.", "Цөл газар амьдардаг.", "Маш хурдан давхина.", "Африкийн хулан хөхөвтөр саарлаас хул зүстэй.", "Азийн хулан зээрдээс шаргал зүстэй."], "vocab": [["хул", "шаргал саарал өнгө"], ["цөлөрхөг хээр", "говь, хээрийн завсрын хуурай нутаг"], ["аараг толгод", "намхан, жижиг толгод"]], "q": [["Хулан ямар овгийн амьтан бэ?", ["Адууны овгийн", "Тэмээний овгийн", "Бугын овгийн"], null], ["Хулан хаана амьдардаг вэ?", ["Цөл газар", "Ой тайгад", "Усан дотор"], null], ["Хулан хэрхэн давхидаг вэ?", ["Маш хурдан", "Маш удаан", "Давхидаггүй"], null], ["Азийн хулан ямар зүстэй вэ?", ["Зээрдээс шаргал", "Хар", "Цагаан"], null]]}, {"id": "an23", "icon": "🐿️", "title": "Хэрэм", "s": ["Хэрэм бол модонд авирдаг жижиг мэрэгч.", "Ихэвчлэн улаавтар бор, том сагсгар сүүлтэй.", "Монголын хойд хэсгийн ой тайгад амьдарна.", "Мөчир дээр мөчраар үүр засна.", "Шилмүүст модны үр, самар, мөөг иднэ.", "Намар хоол хүнсээ нууж нөөцөлнө.", "Хэрэм, тарвага хоёр нэг овгийн амьтан."], "vocab": [["мэрэгч", "шүдээрээ юм мэрдэг амьтан"], ["сагсгар", "сэвсгэр, өтгөн үстэй"], ["нөөцлөх", "хожим идэхээр нууж хадгалах"], ["шилмүүст мод", "зүү шиг навчтай, хуш, нарс, шинэс зэрэг мод"]], "q": [["Хэрэм хаана амьдардаг вэ?", ["Ой тайгад", "Говийн элсэнд", "Голын усанд"], null], ["Хэрэм хаана үүр засдаг вэ?", ["Модны мөчир дээр", "Газар доор", "Хадны агуйд"], null], ["Хэрэмтэй нэг овгийн амьтан аль нь вэ?", ["Тарвага", "Чоно", "Хулан"], null], ["Хэрэм намар юу хийдэг вэ?", ["Хоол хүнсээ нөөцөлдөг", "Говь руу нүүдэг", "Ичээнд орно"], null]]}, {"id": "an24", "icon": "🦊", "title": "Хярс", "s": ["Хярс бол үнэгтэй төстэй боловч жижиг биетэй амьтан.", "Биеийн урт 50-60 см, жин 2-3 кг.", "Хул шаргалдуу саарал үстэй, үсний үзүүр цагаан тул мөнгөлөг туяатай харагдана.", "Сүүл нь богино, үзүүр нь хар.", "Тал хээр, цөлөрхөг хээрийн тэгш талд амьдарна.", "Ихэвчлэн тарваганы орхисон нүхийг ашигладаг.", "Харуй бүрийгээр хоол хайна."], "vocab": [["мөнгөлөг", "мөнгө шиг гялалзсан"], ["харуй бүрий", "нар жаргаж, гийж буй бүрэнхий үе"], ["тэгш тал", "толгод, уулгүй тал газар"]], "q": [["Хярс юутай төстэй вэ?", ["Үнэгтэй", "Чонотой", "Тарвагатай"], null], ["Хярсны сүүлний үзүүр ямар өнгөтэй вэ?", ["Хар", "Цагаан", "Улаан"], null], ["Хярс хаана амьдардаг вэ?", ["Тал хээр, цөлөрхөг хээрт", "Ой тайгад", "Усан дотор"], null], ["Хярс аль амьтны нүхийг ашигладаг вэ?", ["Тарвагын", "Зарааны", "Баавгайн"], null]]}, {"id": "an25", "icon": "🦌", "title": "Цагаан зээр", "s": ["Цагаан зээр бол Монголын өмнөд, дорнод талын уудам нутагт амьдардаг амьтан.", "Дэлхийн зээрийн гол сүрэг Монголд байдаг.", "Эрийг нь ооно, эмийг нь шаргачин, төлийг нь янзага гэнэ.", "Ооно хос шорон эвэртэй, шаргачин эвэргүй.", "Хул шар зүстэй, сүүл нь богино.", "Хялгана, шаваг зэрэг өвс ногоо иднэ.", "Цагт 70 км хүртэл хурдална."], "vocab": [["ооно", "цагаан зээрийн эр"], ["шаргачин", "цагаан зээрийн эм"], ["янзага", "зээрийн төл"], ["сүрэг", "хамтдаа амьдардаг олон амьтан"]], "q": [["Цагаан зээрийн эрийг юу гэдэг вэ?", ["Ооно", "Шаргачин", "Янзага"], null], ["Цагаан зээрийн аль нь эвэргүй вэ?", ["Шаргачин", "Ооно", "Хоёулаа"], null], ["Цагаан зээр цагт хэдэн км хүртэл хурдалдаг вэ?", ["70 км", "7 км", "300 км"], null], ["Цагаан зээр юу иддэг вэ?", ["Хялгана, шаваг зэрэг өвс", "Мах", "Загас"], null]]}, {"id": "an26", "icon": "🐺", "title": "Чоно", "s": ["Чоно бол чонынхон овгийн хамгийн том зэрлэг амьтан.", "Гэрийн нохойтой гарал нэг.", "Сүрэг бүлгээрээ ан хийнэ.", "Зэрлэг туруутан амьтан барьж иднэ, заримдаа мал руу ч дайрна.", "Төлийг нь гөлөг гэнэ.", "Байгалийн экосистемд дээд түвшний махчин амьтан."], "vocab": [["махчин", "бусад амьтан барьж иддэг амьтан"], ["гөлөг", "чоно, нохойн төл"], ["экосистем", "амьтан, ургамал, байгаль хамтдаа тэнцвэртэй амьдрах нэгдэл"]], "q": [["Чонын төлийг юу гэдэг вэ?", ["Гөлөг", "Гавар", "Мөндөл"], null], ["Чоно хэнтэй гарал нэг вэ?", ["Гэрийн нохойтой", "Мууртай", "Үнэгтэй"], null], ["Чоно хэрхэн ан хийдэг вэ?", ["Сүргээрээ хамтдаа", "Зөвхөн ганцаараа", "Усан дотор"], null], ["Чоно ямар овгийн амьтан бэ?", ["Чонынхон", "Суусрынхан", "Бугынхан"], null]]}, {"id": "an27", "icon": "🐈", "title": "Шилүүс", "s": ["Манай орны тайга, холимог ой, ойт хээрийн хад, өндөрлөг уулархаг нутаг, говь цөлийн хадат уулаар тархсан.", "Ганц нэгээрээ амьдардаг махан тэжээлт амьтан.", "Эм шилүүс жилд 1-2 шарх төрүүлдэг."], "vocab": [["мийнхэн", "муур, ирвэс, шилүүс зэрэг амьтны овог"], ["цацаг", "чихний үзүүрт байдаг сэвсгэр хар үс"], ["баянбүрд", "говийн ус, мод бүхий жижиг ногоон газар"]], "q": [["Шилүүс хэрхэн амьдардаг вэ?", ["Ганц нэгээрээ", "Том сүргээрээ", "Усан дотор"], null], ["Шилүүс ямар тэжээлт амьтан бэ?", ["Махан тэжээлт", "Зөвхөн өвс иддэг", "Зөвхөн жимс иддэг"], null], ["Эм шилүүс жилд хэдэн төл төрүүлдэг вэ?", ["1-2", "5-6", "10-12"], null], ["Шилүүс хаана тархсан бэ?", ["Тайга, холимог ой, ойт хээр, говь цөлийн хадат уулаар", "Далайн ёроолд", "Хотын гудамжинд"], null]]}, {"id": "an28", "icon": "🐐", "title": "Янгир", "s": ["Манай орны Алтай, Алтайн өвөр, Хангайн нуруу, Хөвсгөлийн зарим уулсаар, говийн Говь гурван сайхан уул, хад асга царамт нутгаар тархсан Улаан номонд орсон дархан цаазат зэрлэг ямаа юм.", "Эрийг нь тэх гэх бөгөөд арагшаа махийсан урт эвэртэй.", "Эмийг нь янгир ямаа, зулзагыг нь ишиг гэнэ."], "vocab": [["тэх", "янгирын эр"], ["ишиглэх", "ямаа, янгир төл гаргах"], ["төвөнх", "эврийн гадаргуу дээрх гарсан зураас, үе"], ["нуранги асга", "уулын налуу дээрх унасан чулуу"]], "q": [["Янгирын эрийг юу гэдэг вэ?", ["Тэх", "Угалз", "Дайр"], null], ["Янгирын зулзагыг юу гэдэг вэ?", ["Ишиг", "Хурга", "Мөндөл"], null], ["Янгир ямар амьтан бэ?", ["Зэрлэг ямаа", "Зэрлэг хонь", "Зэрлэг адуу"], null], ["Тэх ямар эвэртэй вэ?", ["Арагшаа махийсан урт эвэртэй", "Богино, шулуун", "Эвэргүй"], null]]}];
var AN_G5=[{"id": "an1", "icon": "🐑", "title": "Аргаль", "s": ["Тугалмайтны багт багтдаг хивэгч амьтан.", "Их биеийн зүс хүрэн бор, хүрэвтэр, хэвлий цайвар.", "Төв Азид тархсан.", "Мөч урттай.", "Эрийг нь угалз, эмийг нь аргаль гэнэ.", "Угалзын эвэр маш сүрлэг."], "vocab": [["хивэгч", "идсэн хоолоо амандаа буцаан авч дахин зажилдаг амьтан"], ["угалз", "аргаль хонины эр"], ["сүрэг", "хамтдаа амьдардаг олон амьтан"], ["хургалах", "хонь, аргаль төл гаргах"]], "q": [["Аргалийн эрийг юу гэдэг вэ?", ["Угалз", "Тэх", "Дайр"], null], ["Аргаль хаана тархсан бэ?", ["Төв Азид", "Австралид", "Африкт"], null], ["Аргалийн мөч ямар вэ?", ["Урт", "Богино", "Огт байхгүй"], null], ["Угалзын эвэр ямар вэ?", ["Маш сүрлэг", "Жижиг", "Эвэргүй"], null]]}, {"id": "an2", "icon": "🐻", "title": "Баавгай", "s": ["Дэлхий дээр Өмнөд туйл, Австрали тивээс бусад газарт 8 төрлийн баавгай байдаг.", "Биеийн өндөр нь 3 м орчим, жин нь 600 кг.", "Том толгой, богино бүдүүн хүзүү, жижиг дугуй хэлбэртэй чихтэй маш тэнхээтэй лагс амьтан.", "Эрийг нь шармаахай, эмийг нь эвш, үр төлийг нь бамбарууш гэнэ.", "Махчин амьтан боловч самар жимс, ургамал, шоргоолж хорхойгоор ч хооллоно.", "Өвөл ичдэг.", "Ой тайгын гүнд амьдардаг.", "Тэр болгон хүнд үзэгддэггүй."], "vocab": [["ичээ", "баавгай өвөлдөө унтдаг нүх, хонхор"], ["ой тайга", "мод ихтэй, өвөл цас ихтэй нутаг"], ["хумс", "хөлийн хурууны үзүүрийн хатуу хэсэг"]], "q": [["Дэлхий дээр хэдэн төрлийн баавгай байдаг вэ?", ["8", "2", "20"], null], ["Баавгайн эрийг юу гэдэг вэ?", ["Шармаахай", "Эвш", "Бамбарууш"], null], ["Баавгай өвөл юу хийдэг вэ?", ["Ичдэг", "Нүүдэг", "Өндөглөдөг"], null], ["Баавгай хаана амьдардаг вэ?", ["Ой тайгын гүнд", "Далайн ёроолд", "Элсэн цөлд"], null]]}, {"id": "an3", "icon": "🦌", "title": "Бор гөрөөс", "s": ["Бор гөрөөс бол бугынхан овгийн дунд биетэй, хивэгч амьтан.", "Эрийг нь гур, эмийг нь зүр, төлийг нь янзага гэнэ.", "Гур эвэртэй, харин зүр эвэргүй.", "Гур орооны дараа эврээ гээж, өвлөөс шинэ эвэр ургуулдаг.", "Зун улаан шаргал, өвөл бараан саарал зүстэй бөгөөд хойд талдаа цагаан толботой.", "Монголд Алтай, Хангай, Хэнтийн ой, ойт хээрт амьдардаг.", "Зун өвс, мөөг, жимс, өвөл модны мөчир, нахиа, холтос иддэг.", "Янзага нуруугаараа цоохор толботой байдаг."], "vocab": [["гур", "бор гөрөөсний эр"], ["зүр", "бор гөрөөсний эм"], ["янзага", "бор гөрөөсний төл"], ["ойт хээр", "мод, нуга хоёр холилдсон нутаг"]], "q": [["Бор гөрөөсний эрийг юу гэдэг вэ?", ["Гур", "Зүр", "Янзага"], null], ["Бор гөрөөсний аль нь эвэргүй вэ?", ["Зүр", "Гур", "Хоёулаа эвэртэй"], null], ["Бор гөрөөс хаана амьдардаг вэ?", ["Ой, ойт хээрт", "Говийн элсэнд", "Нуурын усанд"], null], ["Бор гөрөөс өвөл юу иддэг вэ?", ["Модны мөчир, нахиа", "Загас", "Мах"], null]]}, {"id": "an4", "icon": "🦌", "title": "Бөхөн", "s": ["Манай орны Хүйсийн говь, Хар ус, Дөрөө нуур, Хар азаргын нурууны зүүн биеэр нутагладаг, ховор тааралдах дархан цаазат туурайтан, хуурайвтар хээр буюу говийн амьтан.", "Бөгтөр давжаа биетэй, хандгайнх мэт монхор хамартай, зун бор өвөл саарал зүстэй, зоогоо дагасан бор судалтай, голдуу таана, хөмүүл, хялгана, агь бударганаар хооллоно."], "vocab": [["унаган зүйл", "зөвхөн нэг орны нутагт байдаг амьтан"], ["гөрөөс", "бага зэрэг бугатай төстэй туруутан амьтан"], ["нэн ховор", "маш цөөхөн үлдсэн"], ["шорон эвэр", "салаагүй, шулуун эвэр"]], "q": [["Бөхөн манай орны хаана нутагладаг вэ?", ["Хүйсийн говь, Хар ус, Дөрөө нуурын орчимд", "Хөвсгөлийн тайгад", "Хэнтийн голд"], null], ["Бөхөн ямар хамартай вэ?", ["Хандгайнх мэт монхор", "Шулуун, урт", "Хошуугүй"], null], ["Бөхөн өвөл ямар зүстэй вэ?", ["Саарал", "Улаан", "Хар"], null], ["Бөхөн голдуу юугаар хооллодог вэ?", ["Таана, хөмүүл, хялгана, агь бударганаар", "Загасаар", "Махаар"], null]]}, {"id": "an5", "icon": "🦌", "title": "Буга", "s": ["Манай орны Хэнтий, Хангай, Хөвсгөл, Хянганы ойт хээр, уул тайгад амьдрах дархан цаазат амьтан.", "Эрийг тураг, эмийг согоо гэнэ.", "Бие гүйцсэн тураг нь олон салаа хос эвэртэй байдаг.", "Зүйл бүрийн нарийн өвс ногоо, мод бутны залуу мөчир, навч, хушны самраар хооллоно."], "vocab": [["дайр", "бугын эр"], ["согоо", "бугын эм"], ["сэрвэгэр эвэр", "олон салаатай том эвэр"], ["ороо", "амьтан хос болж үржих цаг"]], "q": [["Бугын эрийг юу гэдэг вэ?", ["Тураг", "Согоо", "Гур"], null], ["Бугын эмийг юу гэдэг вэ?", ["Согоо", "Тураг", "Янзага"], null], ["Бие гүйцсэн тураг ямар эвэртэй байдаг вэ?", ["Олон салаа хос эвэртэй", "Эвэргүй", "Нэг шулуун эвэртэй"], null], ["Буга юугаар хооллодог вэ?", ["Өвс ногоо, мөчир, навч, хушны самраар", "Загасаар", "Махаар"], null]]}, {"id": "an6", "icon": "🐾", "title": "Булга", "s": ["Манай орны Алтай, Хангай, Хэнтийн зэлүүд нутгийн ойд хад асга, босоо модны хөндий, нүх хонгилд амьдардаг дархан цаазат амьтан юм.", "Үнэрлэх сонсохдоо маш сайн соргог.", "Эрийг эрхэс, эмийг эвшхэс гэнэ.", "Өдөрт унтаж, үүрээр ангуучилдаг холимог тэжээлтэй.", "Арьс нь урт сортой, гялалзсан, тансаг үстэй."], "vocab": [["суусрынхан", "булга, дорго, нохой зээх зэрэг амьтны овог"], ["торгомсог", "торго шиг зөөлөн, гялалзсан"], ["хад асга", "чулуурхаг, хад нуранги ихтэй газар"]], "q": [["Булга хаана амьдардаг вэ?", ["Ойд, хад асга, модны хөндий, нүх хонгилд", "Говийн элсэнд", "Усан дотор"], null], ["Булганы эрийг юу гэдэг вэ?", ["Эрхэс", "Эвшхэс", "Мангис"], null], ["Булга хэзээ ангуучилдаг вэ?", ["Үүрээр", "Үд дунд", "Шөнө дунд"], null], ["Булганы арьс ямар үстэй вэ?", ["Урт сортой, гялалзсан, тансаг", "Богино, хатуу", "Өргөстэй"], null]]}, {"id": "an7", "icon": "🦡", "title": "Дорго", "s": ["Манай орны хангай, ойт хээр тал, говь нутагт байдаг биеэр хоточ банхраас томгүй, хөл богино, хоншоор шонтгор, нүд жижиг, бүдүүн богино хүзүүтэй, бие нь түгдгэр, урт сэгсгэр үстэй.", "Эрийг гангис, эмийг мангис, үр төлийг ганис гэдэг.", "Шөнийн цагаар оготно, мэлхий, гүрвэл, шавж, шувууны өндөг, ангаахайгаар хооллоно."], "vocab": [["үүр", "амьтны амьдрах нүх, байр"], ["зулзага", "мах идэштэн амьтны төл"], ["нөөцлөх", "хожим идэхээр нууж хадгалах"]], "q": [["Доргын эрийг юу гэдэг вэ?", ["Гангис", "Мангис", "Ганис"], null], ["Доргын үр төлийг юу гэдэг вэ?", ["Ганис", "Гангис", "Мөндөл"], null], ["Доргын хөл ямар вэ?", ["Богино", "Маш урт", "Далавчтай"], null], ["Дорго хэдийд хооллодог вэ?", ["Шөнийн цагаар", "Үд дунд", "Өглөө л"], null]]}, {"id": "an8", "icon": "🦔", "title": "Зараа", "s": ["Манай оронд дагуурын, дэлдэн гэх 2 төрлийн зараа амьдардаг.", "Дагуурын зараа Дорнод болон төвийн нутгийн тал хээр, ойт хээр, горхины сав газар, булаг шанд худгийн ойролцоо нутагладаг.", "Дэлдэн зараа Их нууруудын хотгор, Дундговь, Сүхбаатар аймгаас урагших бүх говь цөлд амьдарна.", "Зарааны зулзагыг бөөдий гэнэ.", "Үдшийн бүрэнхий харанхуйгаар жижиг мэрэгчид, ангаахай, цох, гүрвэл, могой, мэлхийгээр хооллоно."], "vocab": [["өргөс", "зарааны нуруунд байдаг хатуу, хурц үс"], ["хуйлрагдах", "бөмбөлөг шиг нугалж ороох"], ["ичих", "хүйтэн цагт унтаж өнгөрүүлэх"]], "q": [["Манай оронд хэдэн төрлийн зараа амьдардаг вэ?", ["2", "5", "10"], null], ["Зарааны зулзагыг юу гэдэг вэ?", ["Бөөдий", "Ишиг", "Хурга"], null], ["Дэлдэн зараа хаана амьдардаг вэ?", ["Говь цөлд", "Далайн эрэгт", "Мөсөн дээр"], null], ["Зараа хэдийд хооллодог вэ?", ["Үдшийн бүрэнхий харанхуйгаар", "Үд дунд", "Өглөө эрт"], null]]}, {"id": "an9", "icon": "🐗", "title": "Зэрлэг гахай", "s": ["Манай орны Хангай, Хэнтий, Хөвсгөлийн уулархаг нутгаар тархсан, туурайтны багийн хивдэггүй амьтан.", "Эрийг нь бодон, эмийг нь мэгж, үр төлийг нь хух гэх ба хөрс сэндийчихэд зохицсон шонтгор хоншоортой, дөрвөн соёотой.", "Самар, мөөг, ургамлын үндэс, хорхой шавж, мэрэгчдээр хооллоно.", "Арьс нь зузаан, ширүүн хялгас үстэй, үнэрлэх сонсох эрхтэн сайн хөгжсөн байдаг."], "vocab": [["соёо", "амнаас цухуйсан урт, хурц шүд"], ["тоорой", "зэрлэг гахайн төл"], ["элдэв идэшт", "ургамал, мах хоёуланг иддэг"], ["дэд зүйл", "нэг зүйлийн дотор жаахан ялгаатай нэг бүлэг"]], "q": [["Зэрлэг гахайн эрийг юу гэдэг вэ?", ["Бодон", "Мэгж", "Хух"], null], ["Зэрлэг гахайн үр төлийг юу гэдэг вэ?", ["Хух", "Бодон", "Янзага"], null], ["Зэрлэг гахай хэдэн соёотой вэ?", ["Дөрвөн", "Нэг", "Соёогүй"], null], ["Зэрлэг гахай хаана тархсан бэ?", ["Хангай, Хэнтий, Хөвсгөлийн уулархаг нутагт", "Далайн эрэгт", "Цөлийн элсэнд"], null]]}, {"id": "an10", "icon": "🐆", "title": "Ирвэс", "s": ["Манай орны Алтай Хангайн нуруу, байц хад цохиогоор амьдардаг.", "Улаан номонд орсон дархан цаазат, муурын овгийн, барсын төрлийн махчин амьтан юм.", "Сүүлэндээ их тэнхээтэй.", "Хурц хумс шүдтэй гэтэх чадвараараа хоол тэжээлээ олдог.", "Гойд өтгөн ноолуур торгомсог зөөлөн сор бүхий арьстай.", "Уулын агуй хонгилд үүрээ засдаг."], "vocab": [["цоохор", "бараан толботой, алаг"], ["сарвуу", "муурын хумстай хөл"], ["нуугдмал", "бусдад харагдахгүй нуугдан амьдардаг"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Ирвэс ямар овгийн амьтан бэ?", ["Муурын овгийн", "Адууны овгийн", "Тэмээний овгийн"], null], ["Ирвэс хаана үүрээ засдаг вэ?", ["Уулын агуй хонгилд", "Усан дотор", "Модны оройд"], null], ["Ирвэс юундаа их тэнхээтэй вэ?", ["Сүүлэндээ", "Чихэндээ", "Эвэртээ"], null], ["Ирвэс хаана амьдардаг вэ?", ["Алтай, Хангайн нуруу, байц хад цохиогоор", "Далайн эрэгт", "Тал хээрийн намагт"], null]]}, {"id": "an11", "icon": "🐻", "title": "Мазаалай", "s": ["Дэлхий дээр зөвхөн Монгол Алтайн цаад говь, Сэгс цагаан богд, Эхийн гол, Шар хулс зэрэг газарт нэн ховор тааралдах Улаан номонд орсон дархан цаазат говийн баавгай юм.", "Говь цөлийн амьдралд зохицсон шалмаг, түргэн хөдөлгөөнтэй, мохоо бахим хумстай, цайвардуу буурал үстэй, жижигхэн нүдтэй, биеэр ойн хүрэн баавгайнаас жижиг юм.", "Зээргэнэ, хармаг жимс, мэрэгчид, хэвлээр явагчид, хорхой шавжаар хооллоно."], "vocab": [["дэд зүйл", "нэг зүйлийн дотор жаахан ялгаатай нэг бүлэг"], ["дархан цаазат газар", "амьтан ургамлыг онцгойлон хамгаалдаг газар"], ["ичих", "хүйтэн цагт унтаж өнгөрүүлэх"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Мазаалай ямар баавгай вэ?", ["Говийн баавгай", "Цагаан баавгай", "Хүрэн баавгай"], null], ["Мазаалай биеэр ямар вэ?", ["Ойн хүрэн баавгайнаас жижиг", "Заанаас том", "Хулганаас жижиг"], null], ["Мазаалай хаана тааралддаг вэ?", ["Монгол Алтайн цаад говь, Сэгс цагаан богд зэрэг газарт", "Хөвсгөлийн тайгад", "Далайн эрэгт"], null], ["Мазаалай юугаар хооллодог вэ?", ["Зээргэнэ, хармаг жимс, мэрэгчдээр", "Загасаар", "Зөвхөн өвсөөр"], null]]}, {"id": "an12", "icon": "🐱", "title": "Мануул", "s": ["Манай орны ойт хээр, хад чулуутай бэсрэг уулс, хуурай гандуу, задгай нутгаар тааралддаг.", "Богино бахим мөчтэй зэрлэг муурын овгийн амьтан.", "Мануулын зулзагыг ногоолой гэнэ.", "Үлийн цагаан оготно, зурам, жижиг мэрэгч амьтдаар хооллодог, бүрэнхий шөнийн нуугдмал амьдралтай."], "vocab": [["тал хээр", "мод багатай, өвсөрхөг уудам нутаг"], ["хоргодох", "аюулаас нуугдаж амрах"], ["мэрэгч", "жижиг шүдээрээ мэрдэг амьтан, жишээ нь хулгана"]], "q": [["Мануулын зулзагыг юу гэдэг вэ?", ["Ногоолой", "Мөндөл", "Ишиг"], null], ["Мануул ямар овгийн амьтан бэ?", ["Зэрлэг муурын овгийн", "Адууны овгийн", "Бугын овгийн"], null], ["Мануул юугаар хооллодог вэ?", ["Үлийн цагаан оготно, зурам, жижиг мэрэгчдээр", "Өвсөөр", "Загасаар"], null], ["Мануулын мөч ямар вэ?", ["Богино бахим", "Маш урт", "Далавчтай"], null]]}, {"id": "an13", "icon": "🦫", "title": "Минж", "s": ["Манай орны мэрэгчдээс хамгийн том, агнуурын үнэт үслэг энэ амьтан дархан цаазлагдсан.", "Устай болон хуурай газарт хослон амьдардаг.", "Хавтгай сүүлтэй, ихэвчлэн цайвар хүрэн, бор шаргал өнгөтэй.", "Үс нь өтгөн ноолууртай, урт ширүүвтэр сортой.", "Гол усны эрэг дагуу нүхэнд үүрээ засдаг.", "Өвслөг ургамал, модны холтос, мөчир, навчаар хооллоно."], "vocab": [["мэрэгч", "шүдээрээ юм мэрдэг амьтан"], ["овоохой", "минжийн голд засдаг амьдрах байр"], ["холбоос", "хурууны завсрыг холбосон арьс, сэлэхэд тус болно"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Минж манай орны мэрэгчдээс ямар нь вэ?", ["Хамгийн том нь", "Хамгийн жижиг нь", "Хамгийн хурдан нь"], null], ["Минжийн сүүл ямар вэ?", ["Хавтгай", "Сэвсгэр, урт", "Огт байхгүй"], null], ["Минж хаана үүрээ засдаг вэ?", ["Гол усны эрэг дагуу нүхэнд", "Модны оройд", "Элсэн манханд"], null], ["Минж юугаар хооллодог вэ?", ["Өвслөг ургамал, модны холтос, мөчир, навчаар", "Махаар", "Загасаар"], null]]}, {"id": "an14", "icon": "🐾", "title": "Нохой зээх", "s": ["Манай орны хойд хэсгээр амьдардаг.", "Богино хөл, өргөн дугуйдуу толгой, жижиг нүд, дугуй хэлбэрийн чихтэй.", "Эр нь эмээсээ том.", "Оготно, зурам зэрэг жижиг мэрэгчид, жимс жимсгэнэ, шувууны өндгөөр хооллоно."], "vocab": [["суусрынхан", "булга, дорго, нохой зээх зэрэг амьтны овог"], ["тавхай", "амьтны хөлийн ёроол"], ["сэг зэм", "үхсэн амьтны бие"], ["тэнүүчлэх", "нэг газартаа биш, холоор явж амьдрах"]], "q": [["Нохой зээх манай орны хаана амьдардаг вэ?", ["Хойд хэсгээр", "Говийн элсэнд", "Далайн ёроолд"], null], ["Нохой зээхийн эр нь эмээсээ ямар вэ?", ["Том", "Жижиг", "Яг адилхан"], null], ["Нохой зээхийн чих ямар хэлбэртэй вэ?", ["Дугуй", "Шовх, урт", "Чихгүй"], null], ["Нохой зээх юугаар хооллодог вэ?", ["Жижиг мэрэгчид, жимс жимсгэнэ, шувууны өндгөөр", "Зөвхөн өвсөөр", "Загасаар"], null]]}, {"id": "an15", "icon": "🐹", "title": "Тарвага", "s": ["Алтай, Хангай тал хээрийн нутагт өргөн тархсан байдаг.", "Эрийг нь бурхи, эмийг нь тарч, зулзагыг нь мөндөл гэдэг.", "Зүйл бүрийн шаваг үндэс элбэгтэй газар нүх малтаж бүлээр амьдардаг.", "Өвөлдөө нүхээ битүүлж ичдэг."], "vocab": [["мэрэгч", "шүдээрээ юм мэрдэг амьтан"], ["ичээ", "өвөл унтаж өнгөрүүлэх хугацаа, нүх"], ["мөндөл", "тарваганы төл"], ["тарга тэвээрэг", "тарган, хүч сайтай байдал"]], "q": [["Тарваганы эрийг юу гэдэг вэ?", ["Бурхи", "Тарч", "Мөндөл"], null], ["Тарваганы зулзагыг юу гэдэг вэ?", ["Мөндөл", "Бурхи", "Ишиг"], null], ["Тарвага хэрхэн амьдардаг вэ?", ["Нүх малтаж, бүлээр", "Усан дотор", "Модны оройд"], null], ["Тарвага өвөл юу хийдэг вэ?", ["Нүхээ битүүлж ичдэг", "Урагшаа нүүдэг", "Өндөглөдөг"], null]]}, {"id": "an16", "icon": "🐎", "title": "Тахь", "s": ["Одоогийн монгол адууны өвөг байгальд зэрлэгээр тааралдахаа больсон учир Хустайн нуруу, Тахийн тал, Хомын талд гадны орнуудаас эргүүлэн авчирч нутагшуулж байгаа Улаан номонд орсон дархан цаазат амьтан юм.", "Тахь нь босоо дэлтэй, шингэн сүүлтэй, ухаа хонгор зүстэй.", "Өвс ургамлаар хооллодог.", "Цагт 60-70 км хурдлах чадвартай."], "vocab": [["нутагшуулах", "нэгэн цагт байсан газарт нь амьтныг буцааж авчирч суулгах"], ["хул хонгор", "шаргал бор өнгө"], ["бахим", "зузаан, том, хүчтэй"], ["нэн ховор", "маш цөөхөн үлдсэн"]], "q": [["Тахь юуны өвөг вэ?", ["Одоогийн монгол адууны", "Тэмээний", "Хонины"], null], ["Тахийн дэл ямар вэ?", ["Босоо", "Урт, унжсан", "Дэлгүй"], null], ["Тахь цагт хэдэн км хурдлах чадвартай вэ?", ["60-70 км", "5 км", "300 км"], null], ["Тахийг хаана нутагшуулж байгаа вэ?", ["Хустайн нуруу, Тахийн тал, Хомын талд", "Далайн эрэгт", "Хотын төвд"], null]]}, {"id": "an17", "icon": "🐰", "title": "Туулай", "s": ["Манай орны бүх нутагт тархсан.", "Урт босоо чихтэй, хөдөлгөөн хурдтай, хойд хөл нь хүчтэй учраас дэгдэж явдаг.", "Голдуу модлог ургамал, зэрлэг жимс навч, өвсөөр хооллодог.", "Зүс нь зун бор саарал, өвөл арай цайвардуу болдог бөгөөд үс нь өтгөн зөөлөн ноолуурхаг амьтан юм."], "vocab": [["цөлөрхөг хээр", "говь, хээрийн завсрын хуурай нутаг"], ["бүрэнхий", "нар жаргаж, харанхуй болох үе"], ["ургамал идэштэн", "зөвхөн ургамал иддэг амьтан"]], "q": [["Туулайн чих ямар вэ?", ["Урт, босоо", "Богино, дугуй", "Чихгүй"], null], ["Туулай яагаад дэгдэж явдаг вэ?", ["Хойд хөл нь хүчтэй учраас", "Далавчтай учраас", "Усанд сэлдэг учраас"], null], ["Туулай хаана тархсан бэ?", ["Манай орны бүх нутагт", "Зөвхөн далайд", "Зөвхөн мөсөн дээр"], null], ["Туулайн зүс өвөл ямар болдог вэ?", ["Арай цайвардуу", "Хар", "Улаан"], null]]}, {"id": "an18", "icon": "🦊", "title": "Үнэг", "s": ["Азийн дийлэнх хэсэг буюу Монголын ойт хээр, говь тал, уул нуруу байгалийн бүхий л бүсэд амьдардаг.", "Оготно, хулгана, жижиг мэрэгчид, мэлхий, гүрвэл, шавж хорхой, шувуу мөн зарим төрлийн ургамлаар хооллодог.", "Өвөл үнэгний үс сор сайтай, өтгөн сахлаг байдаг."], "vocab": [["чонынхон", "чоно, үнэг, нохой зэрэг амьтны овог"], ["сагсгар", "сэвсгэр, өтгөн үстэй"], ["гуу жалга", "уулын нарийн хөндий, хавцал"]], "q": [["Үнэг Монголд хаана амьдардаг вэ?", ["Байгалийн бүхий л бүсэд", "Зөвхөн далайд", "Зөвхөн мөсөнд"], null], ["Үнэг юугаар хооллодог вэ?", ["Оготно, хулгана, жижиг мэрэгчдээр", "Зөвхөн өвсөөр", "Зөвхөн загасаар"], null], ["Өвөл үнэгний үс ямар байдаг вэ?", ["Сор сайтай, өтгөн сахлаг", "Богино, сийрэг", "Өргөстэй"], null], ["Үнэг аль тивийн дийлэнх хэсэгт амьдардаг вэ?", ["Азийн", "Австралийн", "Антарктидын"], null]]}, {"id": "an19", "icon": "🐫", "title": "Хавтгай", "s": ["Төв Ази, Монголд нэн ховор тааралдах 2 бөхт тэмээний ойрын өвөг.", "Улаан номонд орсон дархан цаазат амьтан.", "Тэмээг бодвол нарийн шөмбөгөр хошуутай, жижиг бөхтэй, зэгзгэр гоолиг хөлтэй, ул таваг бага, өвдөг, шил зогдортой богино шингэн үстэй хараа хурц, үнэрч, соргог амьтан.", "Элсэн цөлийн заг, сухай, шар мод зээргэнэ, багалуураар хооллож, говийн баянбүрд, борооны тогтмол усанд хааяа үзэгдэнэ.", "Маш олон хоног ус ундгүй явж чадна."], "vocab": [["бөх", "тэмээний нуруун дээрх өөхтэй овойлт"], ["буур", "тэмээний эр"], ["ингэ", "тэмээний эм"], ["ботго", "тэмээний төл"]], "q": [["Хавтгай юуны ойрын өвөг вэ?", ["2 бөхт тэмээний", "Адууны", "Хонины"], null], ["Хавтгай тэмээг бодвол ямар хошуутай вэ?", ["Нарийн шөмбөгөр", "Өргөн, хавтгай", "Хошуугүй"], null], ["Хавтгай хэр удаан ус ундгүй явж чаддаг вэ?", ["Маш олон хоног", "Нэг цаг", "Нэг минут"], null], ["Хавтгай юугаар хооллодог вэ?", ["Заг, сухай, шар мод, зээргэнэ, багалуураар", "Загасаар", "Махаар"], null]]}, {"id": "an20", "icon": "🫎", "title": "Хандгай", "s": ["Манай орны Хангай, Хэнтийн нурууны буйд зэлүүд хөвчид тааралдах сүүгээр бойжигч туурайтны багийн хамгийн том биетэй, дархан цаазат амьтан юм.", "Бие гүйцсэн хандгайн хос эвэр нь том бөгөөд олон салаа байдаг.", "Эрийг манж, эмийг сүндэс, төлийг нь ходол гэнэ.", "Хус, бургасны навч, найлуур, холтос торлогоор хооллодог."], "vocab": [["мэнж", "хандгайн эр"], ["сүндэс", "хандгайн эм"], ["ходол", "хандгайн төл"], ["тайга", "шилмүүст мод ихтэй хүйтэн ой"]], "q": [["Хандгайн эрийг юу гэдэг вэ?", ["Манж", "Сүндэс", "Ходол"], null], ["Хандгайн төлийг юу гэдэг вэ?", ["Ходол", "Манж", "Янзага"], null], ["Бие гүйцсэн хандгайн хос эвэр ямар байдаг вэ?", ["Том бөгөөд олон салаа", "Жижиг, шулуун", "Эвэргүй"], null], ["Хандгай хаана тааралддаг вэ?", ["Хангай, Хэнтийн нурууны буйд зэлүүд хөвчид", "Говийн элсэнд", "Далайн эрэгт"], null]]}, {"id": "an21", "icon": "🦌", "title": "Хар сүүлт зээр", "s": ["Манай орны Алтайн өвөр говь, Их нууруудын хотгороос Дорнод Монголын их тал хүртэл хэдэн зуугаараа сүрэглэн явдаг.", "Амьдрах орчныг тэлэх зорилгоор дархан цаазтай болгосон.", "Эрийг нь манхим, эмийг нь сартагчин, төлийг нь янзага гэнэ.", "Говь хээрийн ургамлаар хооллодог, сонор чихтэй, хурц хараатай, говийн задгай ус, шанд бүхий газрыг түшиж амьдардаг."], "vocab": [["говь цөл", "усгүй, элс, хайргатай хуурай нутаг"], ["нүүдэллэх", "ус, өвсийг даган өөр газар нүүх"], ["бударгана", "говийн хуурай нутагт ургадаг бут ургамал"]], "q": [["Хар сүүлт зээрийн эрийг юу гэдэг вэ?", ["Манхим", "Сартагчин", "Янзага"], null], ["Хар сүүлт зээрийн төлийг юу гэдэг вэ?", ["Янзага", "Манхим", "Мөндөл"], null], ["Хар сүүлт зээр хэрхэн явдаг вэ?", ["Хэдэн зуугаараа сүрэглэн", "Ганц нэгээрээ", "Усанд сэлж"], null], ["Хар сүүлт зээр юугаар хооллодог вэ?", ["Говь хээрийн ургамлаар", "Махаар", "Загасаар"], null]]}, {"id": "an22", "icon": "🐴", "title": "Хулан", "s": ["Адууны овгийн амьтан, жижиг чийрэг биетэй.", "Цөл газар амьдардаг.", "Маш хурдан давхина.", "Африкийн хулан хөхөвтөр саарлаас хул зүстэй.", "Азийн хулан зээрдээс шаргал зүстэй."], "vocab": [["хул", "шаргал саарал өнгө"], ["цөлөрхөг хээр", "говь, хээрийн завсрын хуурай нутаг"], ["аараг толгод", "намхан, жижиг толгод"]], "q": [["Хулан ямар овгийн амьтан бэ?", ["Адууны овгийн", "Тэмээний овгийн", "Бугын овгийн"], null], ["Хулан хаана амьдардаг вэ?", ["Цөл газар", "Ой тайгад", "Усан дотор"], null], ["Хулан хэрхэн давхидаг вэ?", ["Маш хурдан", "Маш удаан", "Давхидаггүй"], null], ["Азийн хулан ямар зүстэй вэ?", ["Зээрдээс шаргал", "Хар", "Цагаан"], null]]}, {"id": "an23", "icon": "🐿️", "title": "Хэрэм", "s": ["Хэрэм бол хэрэмнийхэн овгийн модонд амьдардаг жижиг мэрэгч.", "Ихэвчлэн улаавтар бор, том сагсгар сүүлтэй.", "Монголд хойд хэсгийн ой тайгад тааралддаг.", "Жилд хоёр удаа үсээ сольж, өвлийн үс нь зузаан, бараан, чихний сэвсгэр цацаг үс нь томорно.", "Мөчир дээр мөчраар бөөрөнхий үүр засдаг бөгөөд олон үүртэй байдаг.", "Шилмүүст модны үр, самар, мөөгөөр хооллодог.", "Хоол хүнсээ намар нууж нөөцөлдөг.", "Тарвага хэрэмтэй нэг овогт хамаарна."], "vocab": [["мэрэгч", "шүдээрээ юм мэрдэг амьтан"], ["сагсгар", "сэвсгэр, өтгөн үстэй"], ["нөөцлөх", "хожим идэхээр нууж хадгалах"], ["шилмүүст мод", "зүү шиг навчтай, хуш, нарс, шинэс зэрэг мод"]], "q": [["Хэрэм хаана амьдардаг вэ?", ["Ой тайгад", "Говийн элсэнд", "Голын усанд"], null], ["Хэрэм хаана үүр засдаг вэ?", ["Модны мөчир дээр", "Газар доор", "Хадны агуйд"], null], ["Хэрэмтэй нэг овгийн амьтан аль нь вэ?", ["Тарвага", "Чоно", "Хулан"], null], ["Хэрэм намар юу хийдэг вэ?", ["Хоол хүнсээ нөөцөлдөг", "Говь руу нүүдэг", "Ичээнд орно"], null]]}, {"id": "an24", "icon": "🦊", "title": "Хярс", "s": ["Хярс бол чонынхон овгийн жижиг биетэй мах идэштэн, үнэгтэй төстэй.", "Биеийн урт 50-60 см, жин 2-3 кг орчим.", "Хул шаргалдуу саарал үстэй, үсний үзүүр цагаан тул мөнгөлөг харагддаг.", "Өвлийн үс нь тод улаан шаргал, зуны үс нь цайвар.", "Сүүл нь богино, үзүүр нь хар.", "Хярс Монголын тал хээр, цөлөрхөг хээрт өргөн тархсан.", "Тэгш талд амьдардаг тул агнуурт их өртдөг.", "Ихэвчлэн тарваганы орхисон нүхийг ашиглаж, харуй бүрийгээр хоол хайдаг."], "vocab": [["мөнгөлөг", "мөнгө шиг гялалзсан"], ["харуй бүрий", "нар жаргаж, гийж буй бүрэнхий үе"], ["тэгш тал", "толгод, уулгүй тал газар"]], "q": [["Хярс юутай төстэй вэ?", ["Үнэгтэй", "Чонотой", "Тарвагатай"], null], ["Хярсны сүүлний үзүүр ямар өнгөтэй вэ?", ["Хар", "Цагаан", "Улаан"], null], ["Хярс хаана амьдардаг вэ?", ["Тал хээр, цөлөрхөг хээрт", "Ой тайгад", "Усан дотор"], null], ["Хярс аль амьтны нүхийг ашигладаг вэ?", ["Тарвагын", "Зарааны", "Баавгайн"], null]]}, {"id": "an25", "icon": "🦌", "title": "Цагаан зээр", "s": ["Цагаан зээр бол тугалмайтны овгийн хивэгч амьтан, Монголын өмнөд, дорнод тал нутагт тархсан.", "Дэлхийн зээрийн гол сүрэг Монголд амьдардаг.", "Эрийг нь ооно, эмийг нь шаргачин, төлийг нь янзага гэнэ.", "Ооно арагшаа налсан, үзүүр нь дотогш эргэсэн хос шорон эвэртэй, шаргачин эвэргүй.", "Голдуу хул шар зүстэй, богино сүүлтэй.", "Хялгана, шаваг, хазаар өвс зэрэг үетэн ургамлаар хооллодог.", "Цагт дунджаар 70 км хүртэл хурдалдаг.", "Ихэвчлэн 20-30-аар, заримдаа олон мянгаар сүрэглэж, зургадугаар сард янзаглана."], "vocab": [["ооно", "цагаан зээрийн эр"], ["шаргачин", "цагаан зээрийн эм"], ["янзага", "зээрийн төл"], ["сүрэг", "хамтдаа амьдардаг олон амьтан"]], "q": [["Цагаан зээрийн эрийг юу гэдэг вэ?", ["Ооно", "Шаргачин", "Янзага"], null], ["Цагаан зээрийн аль нь эвэргүй вэ?", ["Шаргачин", "Ооно", "Хоёулаа"], null], ["Цагаан зээр цагт хэдэн км хүртэл хурдалдаг вэ?", ["70 км", "7 км", "300 км"], null], ["Цагаан зээр юу иддэг вэ?", ["Хялгана, шаваг зэрэг өвс", "Мах", "Загас"], null]]}, {"id": "an26", "icon": "🐺", "title": "Чоно", "s": ["Саарал чоно буюу чоно бол чонынхон овгийн зэрлэг амьтдын хамгийн том нь юм.", "Эрдэмтдийн судалгаагаар гэрийн нохойтой гарал нэг болох нь тогтоогджээ.", "Чоно бүлэг, сүрэг болж амьдарч, хамтдаа ан хийдэг.", "Зэрлэг туруутан амьтан барьж иддэг боловч заримдаа мал руу дайрдаг тул малчдад аюултай.", "Төлийг нь гөлөг гэнэ.", "Чоно экосистемд дээд түвшний махчин амьтны байр суурь эзэлдэг."], "vocab": [["махчин", "бусад амьтан барьж иддэг амьтан"], ["гөлөг", "чоно, нохойн төл"], ["экосистем", "амьтан, ургамал, байгаль хамтдаа тэнцвэртэй амьдрах нэгдэл"]], "q": [["Чонын төлийг юу гэдэг вэ?", ["Гөлөг", "Гавар", "Мөндөл"], null], ["Чоно хэнтэй гарал нэг вэ?", ["Гэрийн нохойтой", "Мууртай", "Үнэгтэй"], null], ["Чоно хэрхэн ан хийдэг вэ?", ["Сүргээрээ хамтдаа", "Зөвхөн ганцаараа", "Усан дотор"], null], ["Чоно ямар овгийн амьтан бэ?", ["Чонынхон", "Суусрынхан", "Бугынхан"], null]]}, {"id": "an27", "icon": "🐈", "title": "Шилүүс", "s": ["Манай орны тайга, холимог ой, ойт хээрийн хад, өндөрлөг уулархаг нутаг, говь цөлийн хадат уулаар тархсан.", "Ганц нэгээрээ амьдардаг махан тэжээлт амьтан.", "Эм шилүүс жилд 1-2 шарх төрүүлдэг."], "vocab": [["мийнхэн", "муур, ирвэс, шилүүс зэрэг амьтны овог"], ["цацаг", "чихний үзүүрт байдаг сэвсгэр хар үс"], ["баянбүрд", "говийн ус, мод бүхий жижиг ногоон газар"]], "q": [["Шилүүс хэрхэн амьдардаг вэ?", ["Ганц нэгээрээ", "Том сүргээрээ", "Усан дотор"], null], ["Шилүүс ямар тэжээлт амьтан бэ?", ["Махан тэжээлт", "Зөвхөн өвс иддэг", "Зөвхөн жимс иддэг"], null], ["Эм шилүүс жилд хэдэн төл төрүүлдэг вэ?", ["1-2", "5-6", "10-12"], null], ["Шилүүс хаана тархсан бэ?", ["Тайга, холимог ой, ойт хээр, говь цөлийн хадат уулаар", "Далайн ёроолд", "Хотын гудамжинд"], null]]}, {"id": "an28", "icon": "🐐", "title": "Янгир", "s": ["Манай орны Алтай, Алтайн өвөр, Хангайн нуруу, Хөвсгөлийн зарим уулсаар, говийн Говь гурван сайхан уул, хад асга царамт нутгаар тархсан Улаан номонд орсон дархан цаазат зэрлэг ямаа юм.", "Эрийг нь тэх гэх бөгөөд арагшаа махийсан урт эвэртэй.", "Эмийг нь янгир ямаа, зулзагыг нь ишиг гэнэ."], "vocab": [["тэх", "янгирын эр"], ["ишиглэх", "ямаа, янгир төл гаргах"], ["төвөнх", "эврийн гадаргуу дээрх гарсан зураас, үе"], ["нуранги асга", "уулын налуу дээрх унасан чулуу"]], "q": [["Янгирын эрийг юу гэдэг вэ?", ["Тэх", "Угалз", "Дайр"], null], ["Янгирын зулзагыг юу гэдэг вэ?", ["Ишиг", "Хурга", "Мөндөл"], null], ["Янгир ямар амьтан бэ?", ["Зэрлэг ямаа", "Зэрлэг хонь", "Зэрлэг адуу"], null], ["Тэх ямар эвэртэй вэ?", ["Арагшаа махийсан урт эвэртэй", "Богино, шулуун", "Эвэргүй"], null]]}];
var AN_CROSS=[{"q": "Аль нь мах идэштэн бэ?", "opts": ["Чоно", "Аргаль", "Туулай"], "ans": "Чоно"}, {"q": "Аль нь Улаан номонд орсон бэ?", "opts": ["Мазаалай", "Чоно", "Туулай"], "ans": "Мазаалай"}, {"q": "Аль нь зэрлэг тэмээ вэ?", "opts": ["Хавтгай", "Тахь", "Хулан"], "ans": "Хавтгай"}, {"q": "Аль нь усанд амьдардаг мэрэгч вэ?", "opts": ["Минж", "Хэрэм", "Дорго"], "ans": "Минж"}, {"q": "Аль нь зөвхөн Монголд байдаг гөрөөсний төрлийн амьтан бэ?", "opts": ["Монгол бөхөн", "Бор гөрөөс", "Цагаан зээр"], "ans": "Монгол бөхөн"}, {"q": "Аль нь уулын том муур вэ?", "opts": ["Ирвэс", "Мануул", "Хярс"], "ans": "Ирвэс"}];

/* ---------- Ан амьтан (grades 4 & 5) ---------- */
function anItems(t){
 return t.q.map(function(q){
  return {readText:t.s.join(" "),visFn:function(){return textHtml(t,null);},stages:[{q:q[0],opts:mkOpts(q[1]),ans:q[1][0],txt:true,hint:"Дээрх эхийг анхааралтай дахин уншаарай 👀"}],
   steps:[{t:"Асуултаа уншъя: «"+q[0]+"»",v:textHtml(t,null)},{t:"Эхээс хариултыг нь хайж олоорой.",v:textHtml(t,null)},{t:"Олсон хариултаа асуулттай харьцуулаад, тохирох хариуг сонгоорой 💪",v:textHtml(t,null)}]};
 });
}
function anMenu(g){
 var list=g===4?AN_G4:AN_G5,home_=g===4?home4:home5,pre=g===4?"g4an":"g5an";
 var bs=list.map(function(t,i){var b=g2.badge[pre+t.id]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){anQuiz(g,i);}},[h("span",{},[t.icon+" "+t.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / "+t.q.length])]);});
 var cb=g2.badge[pre+"cross"]||0;
 bs.push(h("button",{class:"menu-btn hw-btn c-purple",onclick:function(){anCross(g);}},[h("span",{},["🏆 Нийлмэл сорил"]),h("span",{class:"hw-badge"},["⭐ "+cb+" / "+AN_CROSS.length])]));
 mount([top(true),h("h2",{class:"screen-title"},["🦌 Ан амьтан"]),h("div",{class:"an-intro"},[AN_INTRO]),h("p",{class:"sub"},["Амьтнаа сонгоод, эхийг нь уншаад, асуултад хариул!"]),h("div",{class:"big-menu"},bs),bk("◀ Буцах",home_)]);
}
function anQuiz(g,i){
 var list=g===4?AN_G4:AN_G5,t=list[i],pre=g===4?"g4an":"g5an";
 qzRun({title:t.icon+" "+t.title,items:anItems(t),back:function(){anMenu(g);},backLabel:"◀ Ан амьтан",again:function(){anQuiz(g,i);},onDone:function(gd){setBadge(pre+t.id,gd);return "";}});
}
function anCross(g){
 var pre=g===4?"g4an":"g5an";
 var items=AN_CROSS.map(function(c){return {stages:[{q:c.q,opts:mkOpts(c.opts),ans:c.ans,txt:true,hint:"Ан амьтдын эхийг санаад үзээрэй 👀"}]};});
 qzRun({title:"🏆 Нийлмэл сорил",items:items,back:function(){anMenu(g);},backLabel:"◀ Ан амьтан",again:function(){anCross(g);},onDone:function(gd){setBadge(pre+"cross",gd);return "";}});
}

var GN_INTRO=["Манай Монгол орон олон гол мөрөн, нууртай.", "Гол, нуурын ус хүн, мал, ан амьтанд амьдрал бэлэглэдэг.", "Бид эх орныхоо усыг хайрлаж, цэвэр байлгая!"];
var GN_G2=[{"id": "khuvsgul", "icon": "🏞️", "title": "Хөвсгөл нуур", "s": ["Хөвсгөл нуур Монголын хойд хэсэгт, Хөвсгөл аймагт байдаг.", "Энэ бол Монголын хамгийн гүн нуур юм.", "Усны хэмжээгээрээ ч Монголын хамгийн том нуур.", "Нуурын ус цэнгэг, тунгалаг.", "Монголчууд Хөвсгөлийг «Далай ээж» гэж хүндэтгэн нэрлэдэг.", "Энэ нуур олон сая жилийн настай.", "Тиймээс Хөвсгөлийг дэлхийн эртний нууруудын нэг гэдэг.", "Нуурыг өндөр уулс хүрээлдэг.", "Нуурын эргэн тойронд ой мод ургадаг.", "Нуурт олон гол, горхи цутгадаг.", "Харин нуураас ганцхан Эгийн гол эх авч урсдаг.", "Эгийн гол урссаар Сэлэнгэ мөрөнд цутгана.", "Сэлэнгэ мөрөн цаашаа Байгал нуурт цутгадаг.", "Нуурт алгана, зэвэг, хадран зэрэг загас бий.", "Өвөл нуур бүхэлдээ хөлддөг.", "Зун нуурын эрэгт жуулчид ирдэг.", "Хөвсгөл нуур бол манай орны үнэт баялаг юм.", "Бид нуурын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй."], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Тунгалаг", "ёроол нь харагдахуйц цэвэр"], ["Цутгах", "гол урсаж ирээд нуур эсвэл өөр голд нийлэх"]], "q": [["Хөвсгөл нуур хаана байдаг вэ?", ["Хөвсгөл аймагт", "Дорнод аймагт", "Ховд аймагт"], "Хөвсгөл аймагт"], ["Хөвсгөл нуураас ямар гол эх авч урсдаг вэ?", ["Хэрлэн гол", "Эгийн гол", "Туул гол"], "Эгийн гол"], ["Монголчууд Хөвсгөлийг юу гэж нэрлэдэг вэ?", ["«Уулын ээж»", "«Тэнгэрийн ээж»", "«Далай ээж»"], "«Далай ээж»"]]}, {"id": "uvs", "icon": "🦢", "title": "Увс нуур", "s": ["Увс нуур Монголын баруун хэсэгт, Увс аймагт байдаг.", "Энэ бол Монголын хамгийн том нуур юм.", "Нуурын ус давстай.", "Тиймээс Увс нуурын усыг ууж болдоггүй.", "Эрт дээр үед энэ газар асар том давстай тэнгис байжээ.", "Увс нуур бол тэр тэнгисийн үлдэгдэл юм.", "Нуурт олон гол цутгадаг.", "Харин нуураас гадагш урсдаг гол байхгүй.", "Нуурын эргэн тойронд малчид нүүдэллэн амьдардаг.", "Дулааны улиралд нуурт олон нүүдлийн шувуу ирдэг.", "Тэдний дунд галуу, нугас, цахлай бий.", "Шувууд нуурын эрэгт амарч, хооллодог.", "Увс нуурын сав газар байгалийн олон янзын үзэсгэлэнтэй.", "Энд уул, тал, элс, нуур нэг дор байдаг.", "Тиймээс Увс нуурын сав газрыг дэлхийн өвд бүртгэсэн.", "Хүмүүс энэ газрыг хамгаалдаг.", "Нуурын эрэгт хог хаяж болохгүй.", "Усаа цэвэр байлгавал шувууд дуртайяа ирнэ.", "Байгалиа хайрлаж, хамгаалъя!"], "vocab": [["Давстай ус", "давсны амттай, ууж болдоггүй ус"], ["Нүүдлийн шувуу", "улирал солигдоход өөр газар руу нисдэг шувуу"], ["Дэлхийн өв", "дэлхий даяар үнэлж, хамгаалдаг газар"]], "q": [["Увс нуур ямар нуур бэ?", ["Монголын хамгийн жижиг нуур", "Монголын хамгийн том нуур", "Уулын жижиг нуур"], "Монголын хамгийн том нуур"], ["Увс нуурын ус ямар вэ?", ["Цэнгэг", "Халуун", "Давстай"], "Давстай"], ["Увс нуурт дулааны улиралд юу ирдэг вэ?", ["Олон нүүдлийн шувуу", "Цагаан баавгай", "Оцон шувуу"], "Олон нүүдлийн шувуу"]]}, {"id": "khar_us", "icon": "🦢", "title": "Хар-Ус нуур", "s": ["Хар-Ус нуур Монголын баруун хэсэгт, Ховд аймагт байдаг.", "Энэ нуур Их нууруудын хотгорт оршдог.", "Нуурыг Монгол Алтайн нуруу хүрээлдэг.", "Хар-Ус нуурын ус цэнгэг.", "Нуурт Ховд гол цутгадаг.", "Ховд гол Алтайн уулсаас урсаж ирдэг.", "Нуурын дунд Агваш хэмээх том арал бий.", "Нуурт өөр жижиг арлууд ч бий.", "Урд захаараа нуур хулс, шагшуургатай.", "Хулс, зэгс дунд шувууд үүрээ засдаг.", "Хар-Ус нуурт 240 гаруй зүйлийн шувуу үүрлэж, өндөглөдөг.", "Борцгор хотон шувуу энд зусаж, үр төлөө гаргадаг.", "Ховд аймагт хотон шувуу үрждэг ганц газар бол Хар-Ус нуур.", "Нуурт загас ч бий.", "Хар-Ус нуурын байгалийг хамгаалалтад авсан.", "Бид шувуудын нуурыг цэвэр байлгая.", "Нуурын эрэгт хог хаяхгүй!"], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Хулс", "усны эрэгт ургадаг өндөр ургамал"], ["Зусах", "зуныг өнгөрөөх"]], "q": [["Хар-Ус нуур аль аймагт байдаг вэ?", ["Дорнод аймагт", "Сэлэнгэ аймагт", "Ховд аймагт"], "Ховд аймагт"], ["Хар-Ус нуурын дундах том арлыг юу гэдэг вэ?", ["Агваш", "Хатгал", "Дэлүүн Болдог"], "Агваш"], ["Хар-Ус нуурт ямар шувуу зусаж, үр төлөө гаргадаг вэ?", ["Борцгор хотон шувуу", "Тогоруу", "Хун"], "Борцгор хотон шувуу"]]}, {"id": "khyargas", "icon": "💧", "title": "Хяргас нуур", "s": ["Хяргас нуур Монголын баруун хэсэгт, Увс аймагт байдаг.", "Энэ нуур Их нууруудын хотгорт оршдог.", "Хяргас нуурын ус шорвог амттай.", "Тиймээс нуурын усыг ууж болдоггүй.", "Нуурт Айраг нуураас ус орж ирдэг.", "Завхан гол Айраг нуураар дамжин усаа өгдөг.", "Харин Хяргас нуураас гадагш урсдаг гол байхгүй.", "Нуурын ус гүн.", "Нууранд хар галуу, цахлай зэрэг шувуу цуглардаг.", "Нуурын зүүн хэсэгт Хэцүү хад гэж бий.", "Энэ хад усан доогуур үргэлжилдэг.", "Хадны зарим орой уснаас цухуйж, арал шиг харагддаг.", "Тэр орой дээр усны шувууд үүрээ засаж, өндөглөдөг.", "Нууранд загас байдаг.", "Шувууд загасаар хооллодог.", "Хяргас нуурыг байгалийн цогцолборт газар болгосон.", "Ойролцоох Айраг нуур ч энэ хамгаалалтад багтдаг.", "Бид нуурын эрэгт хог хаяхгүй.", "Усаа цэвэр байлгая!"], "vocab": [["Шорвог", "давсархаг амттай"], ["Цухуйх", "ус, газраас бага зэрэг гарч харагдах"], ["Өндөглөх", "шувуу өндөг гаргах"]], "q": [["Хяргас нуурын ус ямар амттай вэ?", ["Шорвог", "Чихэрлэг", "Амтгүй"], "Шорвог"], ["Хяргас нуур аль аймагт байдаг вэ?", ["Дорнод аймагт", "Хэнтий аймагт", "Увс аймагт"], "Увс аймагт"], ["Хяргас нуурын зүүн хэсэгт ямар хад байдаг вэ?", ["Тайхар чулуу", "Хэцүү хад", "Агваш"], "Хэцүү хад"]]}, {"id": "buir", "icon": "🐟", "title": "Буйр нуур", "s": ["Буйр нуур Дорнод аймагт байдаг.", "Нуурын ус цэнгэг.", "Буйр нуур бол зүүн бүсийн хамгийн том нуур юм.", "Нуурт Халх гол цутгадаг.", "Нуураас Оршуун гол урсаж гардаг.", "Оршуун гол Хөлөн нуурт цутгадаг.", "Нуурын эрэг дагуу бургас, зэгс шигүү ургадаг.", "Өмнөд эрэгт нь элсэн далан бий.", "Энэ элсэн даланг нуурын давалгаа үүсгэжээ.", "Нуурт олон зүйлийн загас амьдардаг.", "Тиймээс Буйр нуурыг загасаар баялаг нуур гэдэг.", "Буйр нуурын нэг хэсэг хөрш Хятад улсын нутагт оршдог.", "Энэ нуурыг олон улсын хэмжээнд хамгаалдаг.", "Учир нь энд загас, шувууд амьдрах сайхан орчин бий.", "Бид нуурын усыг бохирдуулахгүй байх ёстой.", "Ус бохирдвол загас, шувууд хохирно.", "Нуурын эрэгт хог хаяж болохгүй.", "Буйр нуурын цэнгэг усыг хамгаалъя.", "Эх орныхоо усанд хайртай байя!"], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Зэгс", "усны эрэгт ургадаг өндөр, нарийн иштэй ургамал"], ["Элсэн далан", "элсээр тогтсон урт дов"]], "q": [["Буйр нуур аль аймагт байдаг вэ?", ["Ховд аймагт", "Увс аймагт", "Дорнод аймагт"], "Дорнод аймагт"], ["Буйр нуурт ямар гол цутгадаг вэ?", ["Халх гол", "Туул гол", "Орхон гол"], "Халх гол"], ["Буйр нуурын ус ямар вэ?", ["Давстай", "Цэнгэг", "Шорвог"], "Цэнгэг"]]}, {"id": "terkhiin_tsagaan", "icon": "⛰️", "title": "Тэрхийн Цагаан нуур", "s": ["Тэрхийн Цагаан нуур Архангай аймгийн Тариат суманд байдаг.", "Нуурын ус цэнгэг.", "Нуурын дэргэд Хорго галт уул бий.", "Хорго бол унтарсан галт уул юм.", "Эрт цагт Хорго галт уулаас халуун хайлмал чулуу урсаж гарчээ.", "Тэр хайлмал чулуу голын усыг хаасан.", "Ингээд энэ газар нуур тогтжээ.", "Нуурт олон гол цутгадаг.", "Харин нуураас гадагш ганцхан Суман гол урсдаг.", "Нуурын дунд жижиг арал бий.", "Тэр арал дээр шувууд үүрээ засаж, өндөглөдөг.", "Нуурт хар галуу олноор ирдэг.", "Хар галуу усанд шумбаж, загасаар хооллодог.", "Нуурт цурхай зэрэг загас бий.", "Энэ нуурын тухай сонин домог бий.", "Аянчид гэнэт их нуур хараад «Тэр их цагаан нуурыг хараач» гэжээ.", "Тэгээд нуурыг Тэрхийн Цагаан нуур гэж нэрлэсэн гэдэг.", "Бид нуурын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй."], "vocab": [["Галт уул", "дотроосоо халуун хайлмал чулуу, үнс гаргадаг уул"], ["Хайлмал чулуу", "галт уулаас урсаж гардаг халуун шингэн чулуу"], ["Домог", "эртнээс уламжлан ярьдаг сонин түүх"]], "q": [["Тэрхийн Цагаан нуур аль аймагт байдаг вэ?", ["Дорнод аймагт", "Архангай аймагт", "Ховд аймагт"], "Архангай аймагт"], ["Нуурын дэргэд ямар галт уул байдаг вэ?", ["Хорго", "Отгонтэнгэр", "Богд уул"], "Хорго"], ["Нуураас гадагш ямар гол урсдаг вэ?", ["Туул гол", "Онон гол", "Суман гол"], "Суман гол"]]}, {"id": "ugii", "icon": "🦢", "title": "Өгий нуур", "s": ["Өгий нуур Монголын төв хэсэгт, Архангай аймагт байдаг.", "Нуур Өгийнуур сумын нутагт оршдог.", "Өгий нуурын ус цэнгэг.", "Нуурт баруун талаас нь Хөгшин Орхоны ус орж ирдэг.", "Нуураас Хоолойн гол урсаж гардаг.", "Хоолойн гол Орхон голд цутгадаг.", "Өгий нуурт олон зүйлийн загас бий.", "Тэнд цурхай, зэвэг, алгана зэрэг загас амьдардаг.", "Нуурт усны шувууд олноор цуглардаг.", "Тэдний дунд галуу, нугас бий.", "Хошуу галуу, халбаган хошуут зэрэг ховор шувуу ч ирдэг.", "Нүүдлийн шувууд энд амарч, хооллодог.", "Нуурыг олон улсын хэмжээнд хамгаалдаг.", "Нуурын эргэн тойронд жуулчны баазууд бий.", "Сүүлийн жилүүдэд нуурын загас цөөрчээ.", "Тиймээс нуурыг хамгаалах хэрэгтэй.", "Бид нуурын эрэгт хог хаяхгүй.", "Шувуудын нуурыг цэвэр байлгая!"], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Нүүдлийн шувуу", "улирал солигдоход өөр газар руу нисдэг шувуу"], ["Ховор", "цөөн, ховорхон тохиолддог"]], "q": [["Өгий нуур аль аймагт байдаг вэ?", ["Архангай аймагт", "Дорнод аймагт", "Ховд аймагт"], "Архангай аймагт"], ["Өгий нуураас ямар гол урсаж гардаг вэ?", ["Хэрлэн гол", "Хоолойн гол", "Онон гол"], "Хоолойн гол"], ["Өгий нуурт ямар шувууд олноор цуглардаг вэ?", ["Оцон шувуу", "Тэмээн хяруул", "Усны шувууд"], "Усны шувууд"]]}, {"id": "selenge", "icon": "🌊", "title": "Сэлэнгэ мөрөн", "s": ["Сэлэнгэ мөрөн Монголын хойд хэсгээр урсдаг.", "Дэлгэр, Идэр хоёр гол нийлээд Сэлэнгэ мөрөн болдог.", "Сэлэнгэ бол Монголын хамгийн том мөрөн юм.", "Мөрөн гэдэг нь том голыг хэлнэ.", "Сэлэнгэ мөрөнд Орхон, Эг зэрэг олон гол цутгадаг.", "Манай Сэлэнгэ мөрөн хойшоо урссаар хилээр гарч, Байгал нуурт цутгадаг.", "Байгал нуур бол дэлхийн хамгийн гүн нуур.", "Байгал нуурт ордог голын усны тэн хагасыг Сэлэнгэ мөрөн өгдөг.", "Сэлэнгэ мөрний эрэг дагуу үржил шимтэй хөндий бий.", "Эрэгт нь бургас, улиас, шинэс ургадаг.", "Мөрөнд олон зүйлийн загас амьдардаг.", "Тэнд цурхай, зэвэг, алгана, тул, хилэм загас бий.", "Хилэм бол үнэт загас юм.", "Өвөл мөрөн хөлдөж, мөсөөр хучигддаг.", "Сэлэнгэ мөрний хөндий маш үзэсгэлэнтэй.", "Хүмүүс энэ мөрнийг хайрладаг.", "Тиймээс мөрний эрэгт хог хаяхгүй.", "Усаа цэвэр байлгая!"], "vocab": [["Мөрөн", "том гол"], ["Цутгах", "гол урсаж ирээд нуур эсвэл өөр голд нийлэх"], ["Үржил шимтэй", "өвс, ургамал сайн ургадаг"]], "q": [["Сэлэнгэ мөрөн ямар нуурт цутгадаг вэ?", ["Байгал нуурт", "Увс нуурт", "Буйр нуурт"], "Байгал нуурт"], ["Ямар хоёр гол нийлээд Сэлэнгэ мөрөн болдог вэ?", ["Туул, Хэрлэн", "Онон, Ховд", "Дэлгэр, Идэр"], "Дэлгэр, Идэр"], ["Сэлэнгэ мөрөнд ямар үнэт загас байдаг вэ?", ["Акул", "Хилэм", "Далайн гахай"], "Хилэм"]]}, {"id": "orkhon", "icon": "⛰️", "title": "Орхон гол", "s": ["Орхон гол Хангайн нуруунаас эх авдаг.", "Энэ бол Монголын хамгийн урт гол юм.", "Гол эхэндээ уулсын дундуур урсдаг.", "Зарим газраа гүн хавцалтай, зарим газраа өргөн хөндийгөөр урсдаг.", "Орхон голд Туул, Тамир зэрэг олон гол нийлдэг.", "Орхон гол урссаар Сэлэнгэ мөрөнд цутгадаг.", "Орхон бол Сэлэнгийн хамгийн том цутгал гол юм.", "Орхоны хөндий нуга, тариан талбайтай.", "Голын усыг тариалан услахад ашигладаг.", "Энэ хөндийд эртний улсуудын нийслэл хотууд байжээ.", "Их Монгол улсын нийслэл Хархорин хотын туурь ч энд бий.", "Тиймээс Орхоны хөндий түүхийн үнэт дурсгалтай.", "Энэ хөндийг дэлхийн өвд бүртгэсэн.", "Орхон голд зэвэг, цурхай, алгана зэрэг загас бий.", "Орхон гол бол манай орны бахархал юм.", "Бид голын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй.", "Эх орныхоо гол мөрнийг хайрлая!"], "vocab": [["Хавцал", "хоёр талаараа эгц өндөр ханатай нарийн хөндий"], ["Туурь", "хуучин хот, байшингийн үлдсэн ор"], ["Цутгал гол", "өөр голд нийлдэг гол"]], "q": [["Монголын хамгийн урт гол аль вэ?", ["Туул гол", "Орхон гол", "Ховд гол"], "Орхон гол"], ["Орхон гол хаанаас эх авдаг вэ?", ["Хангайн нуруунаас", "Говь цөлөөс", "Далайгаас"], "Хангайн нуруунаас"], ["Орхоны хөндийд ямар эртний хотын туурь байдаг вэ?", ["Улаанбаатар", "Ховд", "Хархорин"], "Хархорин"]]}, {"id": "kherlen", "icon": "💧", "title": "Хэрлэн гол", "s": ["Хэрлэн гол Хэнтийн нуруунаас эх авдаг.", "Гол зүүн зүгийг чиглэн урсдаг.", "Хэрлэн гол Төв, Хэнтий, Дорнод аймгийн нутгаар урсдаг.", "Манай Хэрлэн гол урсаж явсаар хилээр гардаг.", "Хэрлэн гол Хөлөн нуурт цутгадаг.", "Хөлөн нуурыг Далай нуур гэж бас нэрлэдэг.", "Хэрлэн гол Монголын томоохон голуудын нэг юм.", "Голын хөндийгөөр уудам тал үргэлжилдэг.", "Хэрлэн голыг «Монголын нууц товчоо»-нд олон дурдсан байдаг.", "«Монголын нууц товчоо» бол монголчуудын эртний түүхийн ном юм.", "Онон, Хэрлэн, Туул гурван голыг «гурван гол» гэдэг.", "Эдгээр гурван гол монголчуудын түүхтэй салшгүй холбоотой.", "Хэрлэн голд тул, цурхай, зэвэг зэрэг загас бий.", "Мөн хадран, алгана загас ч бий.", "Голын ус мал, амьтанд амьдрал бэлэглэдэг.", "Тиймээс бид голын усыг хайрлах ёстой.", "Голын эрэгт хог хаяхгүй.", "Усаа цэвэр байлгая!"], "vocab": [["Нууц товчоо", "монголчуудын эртний түүхийн ном"], ["Уудам", "өргөн, их"], ["Эх авах", "гол эхэлж урсаж эхлэх"]], "q": [["Хэрлэн гол хаанаас эх авдаг вэ?", ["Алтайн нуруунаас", "Говь цөлөөс", "Хэнтийн нуруунаас"], "Хэнтийн нуруунаас"], ["Хэрлэн гол ямар нуурт цутгадаг вэ?", ["Увс нуурт", "Хөлөн нуурт", "Хөвсгөл нуурт"], "Хөлөн нуурт"], ["Хэрлэн голыг аль эртний номд олон дурдсан бэ?", ["«Монголын нууц товчоо»-нд", "Үлгэрийн номд", "Зургийн номд"], "«Монголын нууц товчоо»-нд"]]}, {"id": "tuul", "icon": "🌊", "title": "Туул гол", "s": ["Туул гол Хэнтийн нуруунаас эх авдаг.", "Гол Горхи-Тэрэлжийн байгалийн цогцолборт газраас эхэлдэг.", "Туул гол нийслэл Улаанбаатар хотын урд хэсгээр урсаж өнгөрдөг.", "Тиймээс Улаанбаатарт амьдардаг хүүхдүүд Туул голыг сайн мэднэ.", "Монголчууд энэ голыг «Хатан Туул» гэж хүндэтгэн нэрлэдэг.", "Гол дээр олон гүүр бий.", "Хүмүүс гүүрээр голыг гаталдаг.", "Туул гол Төв, Булган, Сэлэнгэ аймгийн нутгаар урсдаг.", "Дараа нь гол Орхон голд цутгадаг.", "Орхон гол Сэлэнгэ мөрөнд цутгана.", "Туул голын эрэгт бургас ургадаг.", "Голын хөндийд нуга, ой бий.", "Онон, Хэрлэн, Туул гурван голыг «гурван гол» гэдэг.", "Энэ гурван гол монголчуудын түүхтэй холбоотой.", "Өвөл Туул гол хөлддөг.", "Хавар мөс хайлж, гол дахин урсдаг.", "Голын усыг хүмүүс, мал хэрэглэдэг.", "Тиймээс голын ус цэвэр байх ёстой.", "Голын эрэгт хог хаяж болохгүй.", "Хатан Туулынхаа усыг цэвэр байлгая!"], "vocab": [["Гүүр", "гол, жалга дээгүүр гарах зам"], ["Цогцолборт газар", "байгалийг нь хамгаалсан үзэсгэлэнт газар"], ["Гатлах", "нөгөө эрэгт гарах"]], "q": [["Туул гол аль хотын урд хэсгээр урсдаг вэ?", ["Улаанбаатар", "Ховд", "Дархан"], "Улаанбаатар"], ["Монголчууд Туул голыг юу гэж нэрлэдэг вэ?", ["«Далай ээж»", "«Хатан Туул»", "«Хар ус»"], "«Хатан Туул»"], ["Туул гол ямар голд цутгадаг вэ?", ["Хэрлэн голд", "Ховд голд", "Орхон голд"], "Орхон голд"]]}, {"id": "onon", "icon": "⛰️", "title": "Онон гол", "s": ["Онон гол Хэнтийн нуруунаас эх авдаг.", "Гол зүүн хойд зүгийг чиглэн урсдаг.", "Онон гол Хэнтий аймгийн нутгаар урсдаг.", "Манай Онон гол урсаж явсаар хилээр гарч, Орос руу ордог.", "Онон гол урсгал хурдтай уулын гол юм.", "Энэ гол монголчуудын түүхэнд их чухал.", "Их Монгол улсыг үндэслэгч Чингис хаан Онон голын хөвөөнд төрсөн гэдэг.", "Тэр газрыг Дэлүүн Болдог гэнэ.", "1206 онд Чингис хааныг их хаанд өргөмжилсөн хуралдай ч Онон голын хөвөөнд болжээ.", "Онон, Хэрлэн, Туул гурван голыг «гурван гол» гэдэг.", "Голын эрэгт ой, нуга бий.", "Өвөл гол хөлдөж, мөсөөр хучигддаг.", "Хавар мөс хайлж, гол урсдаг.", "Онон гол бол түүхт гол юм.", "Бид түүхт голоо хайрлах ёстой.", "Голын эрэгт хог хаяхгүй.", "Усаа цэвэр байлгая!"], "vocab": [["Хөвөө", "гол, нуурын эрэг"], ["Хуралдай", "эртний монголчуудын их чуулган"], ["Уулын гол", "уулнаас эх авч, хурдан урсдаг гол"]], "q": [["Онон гол хаанаас эх авдаг вэ?", ["Говь цөлөөс", "Хэнтийн нуруунаас", "Далайгаас"], "Хэнтийн нуруунаас"], ["Чингис хаан аль голын хөвөөнд төрсөн гэдэг вэ?", ["Туул голын", "Ховд голын", "Онон голын"], "Онон голын"], ["Чингис хааны төрсөн газрыг юу гэдэг вэ?", ["Дэлүүн Болдог", "Хархорин", "Хатгал"], "Дэлүүн Болдог"]]}, {"id": "khovd", "icon": "⛰️", "title": "Ховд гол", "s": ["Ховд гол Монголын баруун хэсгээр урсдаг.", "Гол Алтай Таван Богд уулын мөсөн голоос эх авдаг.", "Мөсөн гол гэдэг нь ууланд тогтсон асар том мөс юм.", "Зун мөс хайлж, голд ус өгдөг.", "Ховд гол Баян-Өлгий, Ховд аймгийн нутгаар урсдаг.", "Гол Хотон, Хурган нууруудыг дайран урсдаг.", "Замдаа олон гол, горхи нийлдэг.", "Ховд гол урссаар Хар-Ус нуурт цутгадаг.", "Хар-Ус нуур Их нууруудын хотгорт байдаг.", "Ховд гол тэр нуурыг усаар тэжээдэг.", "Голд хадран, алтайн сугас зэрэг загас элбэг.", "Голын ус хүйтэн, тунгалаг.", "Уулын гол учраас урсгал нь хурдан.", "Голын эрэгт малчид малаа бэлчээдэг.", "Ховд гол баруун Монголын том голуудын нэг юм.", "Голын ус нуур, мал, загасанд хэрэгтэй.", "Бид голын эрэгт хог хаяхгүй.", "Усаа цэвэр байлгая!"], "vocab": [["Мөсөн гол", "өндөр ууланд тогтсон асар том мөс"], ["Тэжээх", "ус, хоол өгөх"], ["Элбэг", "их, олон"]], "q": [["Ховд гол хаанаас эх авдаг вэ?", ["Говь цөлөөс", "Буйр нуураас", "Алтай Таван Богд уулын мөсөн голоос"], "Алтай Таван Богд уулын мөсөн голоос"], ["Ховд гол ямар нуурт цутгадаг вэ?", ["Увс нуурт", "Хар-Ус нуурт", "Буйр нуурт"], "Хар-Ус нуурт"], ["«Мөсөн гол» гэж юу вэ?", ["Өндөр ууланд тогтсон асар том мөс", "Халуун рашаан", "Элсэн манхан"], "Өндөр ууланд тогтсон асар том мөс"]]}];
var GN_G3=[{"id": "khuvsgul", "icon": "🏞️", "title": "Хөвсгөл нуур", "s": ["Хөвсгөл нуур Монголын хойд хэсэгт, Хөвсгөл аймагт, өндөр уулсын дунд оршдог.", "Энэ бол Монголын хамгийн гүн нуур юм.", "Хөвсгөл нуур талбайн хэмжээгээрээ Увс нуурын дараа хоёрт ордог.", "Усны хэмжээгээрээ ч Монголын хамгийн том нуур бөгөөд манай орны цэнгэг усны ихэнх хувийг агуулдаг.", "Нуурын ус цэнгэг, тунгалаг.", "Монголчууд Хөвсгөлийг эртнээс «Далай ээж» гэж хүндэтгэн нэрлэдэг.", "Хөвсгөл нуур олон сая жилийн настай тул дэлхийн эртний нууруудын нэгд тооцогддог.", "Нуурт олон гол, горхи цутгадаг ч гадагш ганцхан Эгийн гол урсдаг.", "Эгийн гол Сэлэнгэ мөрөнд, Сэлэнгэ нь Байгал нуурт цутгадаг.", "Нуурт алгана, зэвэг, хадран зэрэг загас бий.", "Өвөл нуур бүхэлдээ хөлддөг.", "Хөвсгөл бол манай орны үнэт баялаг тул усыг нь цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Тунгалаг", "ёроол нь харагдахуйц цэвэр"], ["Эртний нуур", "олон сая жилийн өмнө үүссэн нуур"], ["Баялаг", "үнэ цэнэтэй, их зүйл"]], "q": [["Хөвсгөл нуур хаана оршдог вэ?", ["Увс аймагт", "Дорнод аймагт", "Хөвсгөл аймагт"], "Хөвсгөл аймагт"], ["Хөвсгөл нуураас ямар гол эх авч урсдаг вэ?", ["Эгийн гол", "Хэрлэн гол", "Туул гол"], "Эгийн гол"], ["Хөвсгөл нуурт ямар загас байдаг вэ?", ["Далайн загас", "Алгана, зэвэг, хадран", "Загас байдаггүй"], "Алгана, зэвэг, хадран"], ["Энэ эхийн гол санаа юу вэ?", ["Хөвсгөлд загас барих арга", "Нуурын гүнийг хэмжих", "Гүн, цэвэр устай Хөвсгөл нуурыг таньж, хайрлан хамгаалах"], "Гүн, цэвэр устай Хөвсгөл нуурыг таньж, хайрлан хамгаалах"]]}, {"id": "uvs", "icon": "🦢", "title": "Увс нуур", "s": ["Увс нуур Монголын баруун хэсэгт, Увс аймагт, Их нууруудын хотгорт оршдог.", "Энэ бол Монголын хамгийн том нуур юм.", "Нуурын ус давстай тул ууж болдоггүй.", "Эрт дээр үед энэ газар асар том давстай тэнгис байсан бөгөөд Увс нуур бол түүний үлдэгдэл юм.", "Нуурт Тэс, Хархираа зэрэг олон гол цутгадаг.", "Харин нуураас гадагш урсдаг гол байхгүй.", "Нуурын хөвөөг тойрон малчид нүүдэллэн амьдардаг.", "Дулааны улиралд нуурт олон нүүдлийн шувуу ирж, галуу, нугас, цахлай цуглардаг.", "Увс нуурын сав газарт уул, тал, элс, нуур нэг дор байдаг.", "Ийм өвөрмөц байгальтай тул Увс нуурын сав газрыг 2003 онд дэлхийн өвд бүртгэжээ.", "Бид нуурын эрэгт хог хаяхгүй, усаа цэвэр байлгаж, шувуудаа хамгаалъя."], "vocab": [["Давстай ус", "давсны амттай, ууж болдоггүй ус"], ["Нүүдлийн шувуу", "улирал солигдоход өөр газар руу нисдэг шувуу"], ["Сав газар", "нуур, голд ус нь цуглардаг орчны газар"], ["Дэлхийн өв", "дэлхий даяар үнэлж, хамгаалдаг газар"]], "q": [["Увс нуур хаана оршдог вэ?", ["Увс аймагт", "Дорнод аймагт", "Архангай аймагт"], "Увс аймагт"], ["Увс нуурын ус яагаад ууж болдоггүй вэ?", ["Халуун учраас", "Давстай учраас", "Хөлдүү учраас"], "Давстай учраас"], ["Увс нуурын сав газрыг юунд бүртгэсэн бэ?", ["Номын санд", "Амьтны хүрээлэнд", "Дэлхийн өвд"], "Дэлхийн өвд"], ["Энэ эхийн гол санаа юу вэ?", ["Монголын хамгийн том, давстай Увс нуур болон түүний шувуудыг таньж, хамгаалах", "Нууранд сэлж сурах", "Нуурын давсыг ашиглах"], "Монголын хамгийн том, давстай Увс нуур болон түүний шувуудыг таньж, хамгаалах"]]}, {"id": "khar_us", "icon": "🦢", "title": "Хар-Ус нуур", "s": ["Хар-Ус нуур Монголын баруун хэсэгт, Ховд аймагт, Их нууруудын хотгорт оршдог.", "Нуурыг эргэн тойронд нь Монгол Алтайн нуруу хүрээлдэг.", "Эргэн тойронд нь хуурай хээр байдаг ч Хар-Ус нуурын ус цэнгэг юм.", "Нуурт Монгол Алтайн уулсаас эх авсан Ховд гол цутгадаг.", "Нуурын дунд Агваш хэмээх том арал бий.", "Энэ арал нуурыг хойд, урд гэсэн хоёр хэсэгт хуваадаг.", "Нуурын урд зах хулс, шагшуургатай бөгөөд тэнд шувууд үүрээ засдаг.", "Хар-Ус нуурын байгалийн цогцолборт газарт олон зуун зүйлийн шувуу бүртгэгдсэн.", "Хар-Ус нуурт 240 гаруй зүйлийн шувуу үүрлэж, өндөглөдөг.", "Борцгор хотон шувуу энд зусаж, үр төлөө гаргадаг.", "Ховд аймагт хотон шувуу үрждэг ганц газар бол Хар-Ус нуур.", "Бид шувуудын орон болсон Хар-Ус нуурыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Хулс", "усны эрэгт ургадаг өндөр ургамал"], ["Зусах", "зуныг өнгөрөөх"], ["Цогцолборт газар", "байгалийг нь хамгаалсан үзэсгэлэнт газар"]], "q": [["Хар-Ус нуурт ямар гол цутгадаг вэ?", ["Туул гол", "Ховд гол", "Хэрлэн гол"], "Ховд гол"], ["Агваш арал нуурыг яаж хуваадаг вэ?", ["Дөрвөн хэсэгт", "Хуваадаггүй", "Хойд, урд хоёр хэсэгт"], "Хойд, урд хоёр хэсэгт"], ["Хар-Ус нуурын ус ямар вэ?", ["Цэнгэг", "Давстай", "Шорвог"], "Цэнгэг"], ["Энэ эхийн гол санаа юу вэ?", ["Арал хэрхэн үүсдэг", "Олон шувуутай Хар-Ус нуурыг таньж, хамгаалах", "Хулс ургамал"], "Олон шувуутай Хар-Ус нуурыг таньж, хамгаалах"]]}, {"id": "khyargas", "icon": "💧", "title": "Хяргас нуур", "s": ["Хяргас нуур Монголын баруун хэсэгт, Увс аймгийн Хяргас сумын нутагт, Их нууруудын хотгорт оршдог.", "Нуурын ус үнэргүй, шорвог амттай тул ууж болдоггүй.", "Завхан голын ус Айраг нуураар дамжин Хяргас нуурт орж ирдэг.", "Харин Хяргас нуураас гадагш урсдаг гол байхгүй.", "Нуурын хамгийн гүн хэсэг нь наян метр хүрдэг.", "Нууранд хар галуу, цахлай зэрэг шувуу цуглардаг.", "Нуурын зүүн хэсэгт усан доогуур үргэлжлэх Хэцүү хад гэж бий.", "Хадны зарим орой уснаас цухуйж, арал шиг сүртэй харагддаг.", "Тэр орой дээр усны шувууд үүрээ засаж, өндөглөдөг.", "Нууранд загас байдаг тул шувууд загасаар хооллодог.", "Хяргас нуурыг 2000 онд байгалийн цогцолборт газар болгожээ.", "Бид шувуудын орон Хяргас нуурыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Шорвог", "давсархаг амттай"], ["Цухуйх", "ус, газраас бага зэрэг гарч харагдах"], ["Сүртэй", "сүр жавхлантай, гайхалтай"], ["Цогцолборт газар", "байгалийг нь хамгаалсан үзэсгэлэнт газар"]], "q": [["Хяргас нуурт ус хаанаас орж ирдэг вэ?", ["Буйр нуураас", "Хөвсгөл нуураас", "Айраг нуураас"], "Айраг нуураас"], ["Хэцүү хадны уснаас цухуйсан орой дээр юу байдаг вэ?", ["Шувуудын үүр", "Малчдын гэр", "Галт уул"], "Шувуудын үүр"], ["Хяргас нуураас гадагш урсдаг гол бий юу?", ["Бий", "Байхгүй", "Хоёр бий"], "Байхгүй"], ["Энэ эхийн гол санаа юу вэ?", ["Нуурын гүнийг хэмжих", "Загас барих арга", "Шорвог устай, шувуудтай Хяргас нуурыг таньж, хамгаалах"], "Шорвог устай, шувуудтай Хяргас нуурыг таньж, хамгаалах"]]}, {"id": "buir", "icon": "🐟", "title": "Буйр нуур", "s": ["Буйр нуур Монголын зүүн хэсэгт, Дорнод аймагт оршдог цэнгэг устай нуур юм.", "Буйр нуур бол Монголын зүүн бүсийн хамгийн том нуур бөгөөд ус нь маш цэнгэг.", "Нуурт Халх гол цутгаж, нуураас Оршуун гол урсан гарч Хөлөн нуурт цутгадаг.", "Нуурын эрэг дагуу бургас, зэгс шигүү ургадаг.", "Буйр нуур загасаар баялаг тул нутгийн иргэдийн амьжиргааны нэг эх үүсвэр болдог.", "Өмнөд эрэгт нь нуурын давалгааны түрэлтээр үүссэн элсэн далан бий.", "Нуурт цурхай, булуу цагаан зэрэг олон зүйлийн загас амьдардаг.", "Нуурын орчим усны шувуудын амьдрах таатай орчин болдог.", "Буйр нуурын хойд хэсэг нь хөрш Хятад улсын нутагт оршдог.", "2004 онд Буйр нуурыг олон улсын ач холбогдолтой ус намгархаг газрын жагсаалтад бүртгэжээ.", "Бид Буйр нуурын цэнгэг усыг хамгаалж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Зэгс", "усны эрэгт ургадаг өндөр, нарийн иштэй ургамал"], ["Элсэн далан", "элсээр тогтсон урт дов"], ["Ус намгархаг газар", "устай, намагтай, шувуу олонтой газар"]], "q": [["Буйр нуур аль аймагт оршдог вэ?", ["Хөвсгөл аймагт", "Дорнод аймагт", "Завхан аймагт"], "Дорнод аймагт"], ["Буйр нуураас ямар гол урсан гардаг вэ?", ["Халх гол", "Сэлэнгэ мөрөн", "Оршуун гол"], "Оршуун гол"], ["Буйр нуурын өмнөд эрэгт юу байдаг вэ?", ["Элсэн далан", "Мөсөн уул", "Галт уул"], "Элсэн далан"], ["Энэ эхийн гол санаа юу вэ?", ["Загас барих арга", "Цэнгэг устай Буйр нуур болон түүний загас, шувуудыг таньж, хамгаалах", "Элсэн далан хэрхэн үүсдэг"], "Цэнгэг устай Буйр нуур болон түүний загас, шувуудыг таньж, хамгаалах"]]}, {"id": "terkhiin_tsagaan", "icon": "⛰️", "title": "Тэрхийн Цагаан нуур", "s": ["Тэрхийн Цагаан нуур Архангай аймгийн Тариат сумын нутагт, Хорго галт уулын дэргэд оршдог цэнгэг устай нуур юм.", "Хангайн нуруунаас эх авсан Тэрхийн голуудын урсгал Хорго галт уулын халуун хайлмал чулуунд боогдож, нуур тогтжээ.", "Хорго бол унтарсан галт уул юм.", "Нуурт арав гаруй гол цутгадаг.", "Харин нуураас гадагш ганцхан Суман гол урсдаг.", "Суман гол цаашаа урсаж, Чулуут голд цутгадаг.", "Нуурын дундах жижиг арал дээр шувууд үүрээ засаж, өндөглөдөг.", "Нуурт хар галуу олноор ирж, усанд гүн шумбаж, загасаар хооллодог.", "Домогт өгүүлснээр аянчид гэнэт их нуур хараад «Тэр их цагаан нуурыг хараач» гэснээс нуурын нэр үүсжээ.", "Хорго, Тэрхийн Цагаан нуурыг байгалийн цогцолборт газар болгон хамгаалдаг.", "Бид энэ үзэсгэлэнт нуурын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Галт уул", "дотроосоо халуун хайлмал чулуу, үнс гаргадаг уул"], ["Боогдох", "зам нь хаагдах"], ["Домог", "эртнээс уламжлан ярьдаг сонин түүх"], ["Аянчин", "хол замд явж буй хүн"]], "q": [["Тэрхийн Цагаан нуур хэрхэн үүссэн бэ?", ["Галт уулын хайлмал чулуу голыг боож тогтсон", "Хүмүүс ухаж хийсэн", "Далайн ус орж ирсэн"], "Галт уулын хайлмал чулуу голыг боож тогтсон"], ["Суман гол ямар голд цутгадаг вэ?", ["Орхон голд", "Чулуут голд", "Хэрлэн голд"], "Чулуут голд"], ["Нуурын дундах жижиг арал дээр юу болдог вэ?", ["Малчид өвөлждөг", "Галт уул оргилдог", "Шувууд үүрээ засаж, өндөглөдөг"], "Шувууд үүрээ засаж, өндөглөдөг"], ["Энэ эхийн гол санаа юу вэ?", ["Галт уултай холбоотой үүссэн Тэрхийн Цагаан нуурыг таньж, хамгаалах", "Галт уулын тухай домог зохиох", "Шувуу агнах"], "Галт уултай холбоотой үүссэн Тэрхийн Цагаан нуурыг таньж, хамгаалах"]]}, {"id": "ugii", "icon": "🦢", "title": "Өгий нуур", "s": ["Өгий нуур Монголын төв хэсэгт, Архангай аймгийн Өгийнуур сумын нутагт оршдог цэнгэг устай нуур юм.", "Нуур баруун талаасаа Хөгшин Орхоны усаар тэжээгддэг.", "Нуураас баруун хойшоо Хоолойн гол урсан гарч, Орхон голд цутгадаг.", "Өгий нуурт цурхай, зэвэг, алгана зэрэг олон зүйлийн загас бий.", "Нуурт зуун тавь орчим төрлийн усны шувуу цуглардаг.", "Тэдний дунд хошуу галуу, халбаган хошуут зэрэг ховор шувууд бий.", "Тиймээс Өгий нуурыг олон улсын хэмжээнд хамгаалалтад авсан.", "Нуурын эргэн тойронд хэд хэдэн жуулчны бааз бий.", "Гэвч сүүлийн жилүүдэд нуур бохирдож, загас нь цөөрчээ.", "Иймээс нутгийн иргэд нуурыг хамгаалах арга хэмжээ авахыг санал болгодог.", "Бид шувуудын орон Өгий нуурыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Цэнгэг ус", "давсгүй, ууж болдог ус"], ["Нүүдлийн шувуу", "улирал солигдоход өөр газар руу нисдэг шувуу"], ["Ховор", "цөөн, ховорхон тохиолддог"], ["Бохирдох", "ус хир, хогтой болж цэвэр бус болох"]], "q": [["Өгий нуур аль аймагт оршдог вэ?", ["Увс аймагт", "Дорнод аймагт", "Архангай аймагт"], "Архангай аймагт"], ["Өгий нуурт ямар ховор шувууд байдаг вэ?", ["Хошуу галуу, халбаган хошуут", "Оцон шувуу", "Тэмээн хяруул"], "Хошуу галуу, халбаган хошуут"], ["Сүүлийн жилүүдэд Өгий нуурт юу болсон бэ?", ["Нуур томорсон", "Нуур бохирдож, загас нь цөөрсөн", "Нуур хөлдөхөө больсон"], "Нуур бохирдож, загас нь цөөрсөн"], ["Энэ эхийн гол санаа юу вэ?", ["Жуулчны бааз барих", "Загас барих арга", "Шувуу, загастай Өгий нуурыг таньж, бохирдлоос хамгаалах"], "Шувуу, загастай Өгий нуурыг таньж, бохирдлоос хамгаалах"]]}, {"id": "selenge", "icon": "🌊", "title": "Сэлэнгэ мөрөн", "s": ["Сэлэнгэ мөрөн Монголын хойд хэсгээр урсдаг.", "Дэлгэр, Идэр хоёр голын бэлчрээс Сэлэнгэ мөрөн эхэлдэг.", "Сэлэнгэ бол Монголын хамгийн том мөрөн юм.", "Сэлэнгэ мөрөнд Орхон, Эг, Хануй зэрэг олон гол цутгадаг.", "Манай Сэлэнгэ мөрөн хойшоо урссаар хилээр гарч, Байгал нуурт цутгадаг.", "Байгал нуурт ордог голын усны бараг тэн хагасыг Сэлэнгэ мөрөн өгдөг.", "Мөрний эрэг дагуу үржил шимтэй хөндий бий.", "Эрэгт нь бургас, улиас, шинэс ургадаг.", "Мөрөнд цурхай, зэвэг, алгана зэрэг олон зүйлийн загас бий.", "Мөн тул, хилэм зэрэг үнэт загас амьдардаг.", "Өвөл мөрөн хөлдөж, мөсөөр хучигддаг.", "Сэлэнгэ мөрний хөндий үзэсгэлэнтэй тул аялал жуулчлал хөгжүүлэх боломжтой гэж үздэг.", "Хилэм загас Сэлэнгэ мөрөнд нүүдэллэн ирж, түрсээ шахдаг.", "Бид Сэлэнгэ мөрний усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Мөрөн", "том гол"], ["Бэлчир", "хоёр гол нийлсэн газар"], ["Түрс", "загас, мэлхийн өндөг"], ["Үнэт загас", "ховор, үнэ цэнэтэй загас"]], "q": [["Сэлэнгэ мөрөн ямар нуурт цутгадаг вэ?", ["Хөвсгөл нуурт", "Хяргас нуурт", "Байгал нуурт"], "Байгал нуурт"], ["Сэлэнгэ мөрөнд ямар үнэт загас байдаг вэ?", ["Тул, хилэм", "Акул", "Далайн гахай"], "Тул, хилэм"], ["«Бэлчир» гэдэг нь юу вэ?", ["Нуурын дундах арал", "Хоёр гол нийлсэн газар", "Голын мөс"], "Хоёр гол нийлсэн газар"], ["Энэ эхийн гол санаа юу вэ?", ["Загас барих арга", "Байгал нуурын гүн", "Монголын хамгийн том мөрөн Сэлэнгэтэй танилцаж, усыг нь хамгаалах"], "Монголын хамгийн том мөрөн Сэлэнгэтэй танилцаж, усыг нь хамгаалах"]]}, {"id": "orkhon", "icon": "⛰️", "title": "Орхон гол", "s": ["Орхон гол Хангайн нуруунаас эх авдаг.", "Энэ бол Монголын хамгийн урт гол юм.", "Гол эхэн хэсэгтээ уулархаг газраар урсаж, хөндийдөө гүн хавцалтай.", "Адаг хэсэгтээ гол их өргөн болдог.", "Орхон голд Туул, Тамир зэрэг олон гол нийлдэг.", "Орхон гол урссаар Сүхбаатар хотын дэргэд Сэлэнгэ мөрөнд цутгадаг.", "Орхон бол Сэлэнгийн хамгийн том цутгал гол юм.", "Орхоны хөндийд эртний Түрэг, Уйгур улсуудын нийслэл хотууд байжээ.", "Их Монгол улсын нийслэл Хархорин хотын туурь ч энд бий.", "Тиймээс Орхоны хөндийн соёлын дурсгалыг 2004 онд дэлхийн өвд бүртгэжээ.", "Орхон голд зэвэг, цурхай, алгана зэрэг загас бий.", "Орхоны хөндий нуга, тариан талбайтай бөгөөд голын усыг тариалан услахад ашигладаг.", "Бид түүхт Орхон голын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Хавцал", "хоёр талаараа эгц өндөр ханатай нарийн хөндий"], ["Туурь", "хуучин хот, байшингийн үлдсэн ор"], ["Адаг", "голын төгсгөл, цутгадаг хэсэг"], ["Дэлхийн өв", "дэлхий даяар үнэлж, хамгаалдаг газар"]], "q": [["Орхон гол ямар мөрөнд цутгадаг вэ?", ["Сэлэнгэ мөрөнд", "Хэрлэн голд", "Ховд голд"], "Сэлэнгэ мөрөнд"], ["«Адаг» гэдэг нь юу вэ?", ["Голын эх", "Голын төгсгөл", "Уулын орой"], "Голын төгсгөл"], ["Орхоны хөндийг яагаад дэлхийн өвд бүртгэсэн бэ?", ["Хамгийн гүн нууртай учраас", "Хамгийн өндөр уултай учраас", "Түүх, соёлын үнэт дурсгалтай учраас"], "Түүх, соёлын үнэт дурсгалтай учраас"], ["Энэ эхийн гол санаа юу вэ?", ["Монголын хамгийн урт, түүхт Орхон голтой танилцаж, хамгаалах", "Тариалан услах арга", "Хавцал хэрхэн үүсдэг"], "Монголын хамгийн урт, түүхт Орхон голтой танилцаж, хамгаалах"]]}, {"id": "kherlen", "icon": "💧", "title": "Хэрлэн гол", "s": ["Хэрлэн гол Хэнтийн нуруунаас, Бурхан Халдун уулын орчмоос эх авдаг.", "Гол зүүн зүгийг чиглэн Төв, Хэнтий, Дорнод аймгийн нутгаар урсдаг.", "Манай Хэрлэн гол урсаж явсаар хилээр гарч, Хөлөн буюу Далай нуурт цутгадаг.", "Хэрлэн гол Монголын томоохон голуудын нэг юм.", "Монголын нутаг дахь уртаараа Хэрлэн гол Орхон голын дараа хоёрт ордог.", "Голын дагуу Дорнод Монголын уудам тал үргэлжилдэг.", "Хэрлэн голыг «Монголын нууц товчоо»-нд олон удаа дурдсан байдаг.", "Онон, Хэрлэн, Туул гурван голыг «гурван гол» гэж нэрлэдэг.", "Энэ гурван гол монголчуудын түүхтэй салшгүй холбоотой.", "Хэрлэн голд тул, цурхай, зэвэг, хадран, алгана зэрэг олон зүйлийн загас амьдардаг.", "Голын ус мал, амьтан, хүмүүст амьдрал бэлэглэдэг.", "Бид Хэрлэн голын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Нууц товчоо", "монголчуудын эртний түүхийн ном"], ["Уудам", "өргөн, их"], ["Эх авах", "гол эхэлж урсаж эхлэх"], ["Салшгүй", "салгаж болшгүй, нягт холбоотой"]], "q": [["Хэрлэн гол ямар нуурт цутгадаг вэ?", ["Буйр нуурт", "Хөлөн нуурт", "Увс нуурт"], "Хөлөн нуурт"], ["«Гурван гол» гэдэгт аль голууд ордог вэ?", ["Орхон, Сэлэнгэ, Ховд", "Завхан, Эг, Тэс", "Онон, Хэрлэн, Туул"], "Онон, Хэрлэн, Туул"], ["Хэрлэн голд ямар загас байдаг вэ?", ["Тул, цурхай, зэвэг", "Акул", "Далайн гахай"], "Тул, цурхай, зэвэг"], ["Энэ эхийн гол санаа юу вэ?", ["Нууц товчоог цээжлэх", "Монголчуудын түүхтэй холбоотой Хэрлэн голыг таньж, усыг нь хамгаалах", "Загас барих арга"], "Монголчуудын түүхтэй холбоотой Хэрлэн голыг таньж, усыг нь хамгаалах"]]}, {"id": "tuul", "icon": "🌊", "title": "Туул гол", "s": ["Туул гол Хэнтийн нуруун дахь Горхи-Тэрэлжийн байгалийн цогцолборт газраас эх авдаг.", "Гол нийслэл Улаанбаатар хотын урд хэсгээр урсаж өнгөрдөг.", "Монголчууд энэ голыг «Хатан Туул» гэж хүндэтгэн нэрлэдэг.", "Туул гол дээр олон гүүр бий.", "Хүмүүс гүүрээр голыг гаталж, нэг эргээс нөгөө эрэгт очдог.", "Гол Төв, Булган, Сэлэнгэ аймгийн нутгаар урсаж, Орхон голд цутгадаг.", "Орхон гол Сэлэнгэ мөрөнд, Сэлэнгэ нь Байгал нуурт цутгана.", "Туул голын эрэгт бургасан ой ургадаг.", "Онон, Хэрлэн, Туул гурван голыг «гурван гол» гэж нэрлэдэг.", "Энэ гурван гол монголчуудын түүхтэй салшгүй холбоотой.", "«Монголын нууц товчоо»-нд Туул голын тухай дурдсан байдаг.", "Өвөл гол хөлдөж, хавар мөс нь хайлдаг.", "Бид нийслэлийнхээ Хатан Туул голын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Гүүр", "гол, жалга дээгүүр гарах зам"], ["Цогцолборт газар", "байгалийг нь хамгаалсан үзэсгэлэнт газар"], ["Гатлах", "нөгөө эрэгт гарах"], ["Бургасан ой", "бургас мод шигүү ургасан газар"]], "q": [["Туул гол аль хотын урд хэсгээр урсдаг вэ?", ["Эрдэнэт", "Чойбалсан", "Улаанбаатар"], "Улаанбаатар"], ["Туул гол ямар голд цутгадаг вэ?", ["Орхон голд", "Хэрлэн голд", "Завхан голд"], "Орхон голд"], ["Туул гол хаанаас эх авдаг вэ?", ["Говь цөлөөс", "Горхи-Тэрэлжийн байгалийн цогцолборт газраас", "Буйр нуураас"], "Горхи-Тэрэлжийн байгалийн цогцолборт газраас"], ["Энэ эхийн гол санаа юу вэ?", ["Гүүр барих арга", "Өвлийн мөсний тухай", "Нийслэлээр урсдаг Хатан Туул голыг таньж, усыг нь хамгаалах"], "Нийслэлээр урсдаг Хатан Туул голыг таньж, усыг нь хамгаалах"]]}, {"id": "onon", "icon": "⛰️", "title": "Онон гол", "s": ["Онон гол Хэнтийн нуруунаас эх авч, зүүн хойд зүгийг чиглэн урсдаг.", "Манай Онон гол Хэнтий аймгийн нутгаар урсаж явсаар хилээр гарч, Орос руу ордог.", "Хилийн цаана Онон гол Ингода голтой нийлж, Шилка голыг үүсгэдэг.", "Онон гол урсгал хурдтай уулын гол юм.", "Энэ гол монголчуудын түүхэнд их чухал байр эзэлдэг.", "Их Монгол улсыг үндэслэгч Чингис хаан Онон голын Дэлүүн Болдогт төрсөн гэдэг.", "1206 онд Чингис хааныг их хаанд өргөмжилсөн Их Хуралдай ч Онон голын хөвөөнд болжээ.", "Онон, Хэрлэн, Туул гурван голыг «гурван гол» гэж нэрлэдэг.", "Голын эрэгт ой, нуга бий.", "Өвөл гол хөлдөж, хавар мөс нь хайлдаг.", "Онон гол нь Хар мөрний эхэн хэсгийн нэг цутгал юм.", "Бид түүхт Онон голын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Хөвөө", "гол, нуурын эрэг"], ["Хуралдай", "эртний монголчуудын их чуулган"], ["Үндэслэгч", "улс, байгууллагыг анх байгуулсан хүн"]], "q": [["Онон гол аль нуруунаас эх авдаг вэ?", ["Хэнтийн нуруу", "Алтайн нуруу", "Хангайн нуруу"], "Хэнтийн нуруу"], ["Чингис хааны төрсөн газрыг юу гэдэг вэ?", ["Хархорин", "Дэлүүн Болдог", "Хатгал"], "Дэлүүн Болдог"], ["1206 онд Онон голын хөвөөнд юу болсон бэ?", ["Анхны сургууль нээгдсэн", "Гүүр барьсан", "Чингис хааныг их хаанд өргөмжилсөн Их Хуралдай"], "Чингис хааныг их хаанд өргөмжилсөн Их Хуралдай"], ["Энэ эхийн гол санаа юу вэ?", ["Чингис хааны төрсөн түүхт Онон голыг таньж, усыг нь хамгаалах", "Хуралдай хэрхэн болдог", "Голын урсгалын хурдыг хэмжих"], "Чингис хааны төрсөн түүхт Онон голыг таньж, усыг нь хамгаалах"]]}, {"id": "khovd", "icon": "⛰️", "title": "Ховд гол", "s": ["Ховд гол Монголын баруун хэсгээр урсдаг.", "Гол Монгол Алтайн нурууны тэргүүн оргил Алтай Таван Богдын мөсөн голоос эх авдаг.", "Мөсөн гол гэдэг нь өндөр ууланд тогтсон асар том мөс бөгөөд хайлахдаа голд ус өгдөг.", "Ховд гол Баян-Өлгий, Ховд аймгийн нутгаар урсдаг.", "Гол Хотон, Хурган нууруудыг дайран, олон гол горхийг нийлүүлсээр урсдаг.", "Ховд гол Их нууруудын хотгор дахь Хар-Ус нуурт цутгадаг.", "Ховд гол бол Төв Азийн гадагш урсгалгүй ай савын голууд дотроос хамгийн их устайд тооцогддог.", "Голд монгол хадран, алтайн сугас зэрэг загас элбэг.", "Голын ус хүйтэн, тунгалаг.", "Уулын гол учраас урсгал нь хурдан.", "Голын усыг мал, амьтан, загас хэрэглэдэг.", "Бид Ховд голын усыг цэвэр байлгаж, эрэгт нь хог хаяхгүй байя."], "vocab": [["Мөсөн гол", "өндөр ууланд тогтсон асар том мөс"], ["Тэргүүн оргил", "хамгийн өндөр оргил"], ["Ай сав", "нэг нуур, голд ус нь цуглардаг газар нутаг"], ["Элбэг", "их, олон"]], "q": [["Ховд гол ямар нуурт цутгадаг вэ?", ["Хяргас нуурт", "Хар-Ус нуурт", "Өгий нуурт"], "Хар-Ус нуурт"], ["Ховд гол аль аймгуудын нутгаар урсдаг вэ?", ["Дорнод, Хэнтий", "Сэлэнгэ, Булган", "Баян-Өлгий, Ховд"], "Баян-Өлгий, Ховд"], ["Ховд голд ямар загас элбэг вэ?", ["Хадран, алтайн сугас", "Акул", "Далайн гахай"], "Хадран, алтайн сугас"], ["Энэ эхийн гол санаа юу вэ?", ["Мөсөн гол хэрхэн хайлдаг", "Мөсөн голоос эх авдаг Ховд голыг таньж, усыг нь хамгаалах", "Загас барих арга"], "Мөсөн голоос эх авдаг Ховд голыг таньж, усыг нь хамгаалах"]]}];
var GN_CROSS=[{"q": "Аль нь нуур вэ?", "opts": ["Хэрлэн гол", "Хөвсгөл нуур", "Туул гол"], "ans": "Хөвсгөл нуур"}, {"q": "Улаанбаатарыг дайрч урсдаг гол аль вэ?", "opts": ["Туул гол", "Сэлэнгэ мөрөн", "Ховд гол"], "ans": "Туул гол"}, {"q": "Монголын хамгийн том нуур аль вэ?", "opts": ["Буйр нуур", "Өгий нуур", "Увс нуур"], "ans": "Увс нуур"}, {"q": "Монголын хамгийн гүн нуур аль вэ?", "opts": ["Хөвсгөл нуур", "Хяргас нуур", "Хар-Ус нуур"], "ans": "Хөвсгөл нуур"}, {"q": "Монголын хамгийн урт гол аль вэ?", "opts": ["Онон гол", "Орхон гол", "Хэрлэн гол"], "ans": "Орхон гол"}, {"q": "Чингис хааны төрсөн гэдэг гол аль вэ?", "opts": ["Онон гол", "Туул гол", "Ховд гол"], "ans": "Онон гол"}];

/* ---------- Гол, нуур (grades 2 & 3) ---------- */
function gnText(t){return '<div class="gn-wrap">'+textHtml(t,null)+'</div>';}
function gnItems(t){
 return t.q.map(function(q){
  return {readText:t.s.join(" "),visFn:function(){return gnText(t);},stages:[{q:q[0],opts:mkOpts(q[1]),ans:q[2],txt:true,hint:"Дээрх эхийг анхааралтай дахин уншаарай 👀"}],
   steps:[{t:"Асуултаа уншъя: «"+q[0]+"»",v:gnText(t)},{t:"Эхээс хариултыг нь хайж олоорой.",v:gnText(t)},{t:"Олсон хариултаа асуулттай харьцуулаад, тохирох хариуг сонгоорой 💪",v:gnText(t)}]};
 });
}
function gnMenu(g){
 var list=g===2?GN_G2:GN_G3,home_=g===2?home2:home3,pre="g"+g+"gn";
 var bs=list.map(function(t,i){var b=g2.badge[pre+t.id]||0;return h("button",{class:"menu-btn hw-btn c-"+KID_ORDER[i%6],onclick:function(){gnQuiz(g,i);}},[h("span",{},[t.icon+" "+t.title]),h("span",{class:"hw-badge"},["⭐ "+b+" / "+t.q.length])]);});
 var cb=g2.badge[pre+"cross"]||0;
 bs.push(h("button",{class:"menu-btn hw-btn c-purple",onclick:function(){gnCross(g);}},[h("span",{},["🏆 Нийлмэл сорил"]),h("span",{class:"hw-badge"},["⭐ "+cb+" / "+GN_CROSS.length])]));
 mount([top(true),h("h2",{class:"screen-title"},["🏞️ Гол, нуур"]),h("div",{class:"an-intro"},GN_INTRO.map(function(x){return h("div",{},[x]);})),h("p",{class:"sub"},["Гол, нуураа сонгоод, эхийг нь уншаад, асуултад хариул!"]),h("div",{class:"big-menu"},bs),bk("◀ Буцах",home_)]);
}
function gnQuiz(g,i){
 var list=g===2?GN_G2:GN_G3,t=list[i],pre="g"+g+"gn";
 qzRun({title:t.icon+" "+t.title,items:gnItems(t),back:function(){gnMenu(g);},backLabel:"◀ Гол, нуур",again:function(){gnQuiz(g,i);},onDone:function(gd){setBadge(pre+t.id,gd);return "";}});
}
function gnCross(g){
 var pre="g"+g+"gn";
 var items=GN_CROSS.map(function(c){return {stages:[{q:c.q,opts:mkOpts(c.opts),ans:c.ans,txt:true,hint:"Гол, нуурын эхүүдийг санаад үзээрэй 👀"}]};});
 qzRun({title:"🏆 Нийлмэл сорил",items:items,back:function(){gnMenu(g);},backLabel:"◀ Гол, нуур",again:function(){gnCross(g);},onDone:function(gd){setBadge(pre+"cross",gd);return "";}});
}

/* ---------- paywall: эрх, код, админ ---------- */
var SB_URL="https://cialgqnavjtxowxtlvhf.supabase.co",SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNpYWxncW5hdmp0eG93eHRsdmhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NjkxODQsImV4cCI6MjExMjU0NTE4NH0.2HeONhZEftJ1BsuQ3RuKFTSKwOupj2pUHe0qnka9j-E";
var APP_URL="https://byatskhannaiz-cmd.github.io/byatskhan-naiz/";
var PAY_DEFAULT={merchant_name:"Бяцхан найз",qr_image:"",contact_channel:"",instructions:"QPay QR кодыг уншуулж төлбөрөө төлөөд, баримтаа илгээж нэвтрэх кодоо аваарай."};
var PLANS=[{id:"1m",name:"1 сар",price:"9,900₮",sub:"өдөрт 330₮"},{id:"3m",name:"3 сар",price:"27,000₮",sub:"сард 9,000₮"},{id:"1y",name:"1 жил (12 сар)",price:"69,000₮",sub:"сард 5,750₮ • 42% хэмнэлт",best:true}];
var PLAN_LABEL={"1m":"1 сар — 9,900₮","3m":"3 сар — 27,000₮","1y":"1 жил — 69,000₮"};
/* Шинэ жилийн урамшуулал: 2026-12-31 23:59:59 (Улаанбаатар) хүртэл. Сервер (create-invoice) үнийг өөрөө шийднэ. */
var PROMO_ENDS_AT=Date.parse("2026-12-31T15:59:59.999Z");
function promoOn(){return Date.now()<=PROMO_ENDS_AT;}
function fmtMnt(n){return String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g,",")+"₮";}
var FREE_MATH_LISTS=function(){return [G2_MATH,G3_MATH,G4_MATH,G5_MATH];};
function rpc(name,args){
 return fetch(SB_URL+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:SB_KEY,Authorization:"Bearer "+SB_KEY,"Content-Type":"application/json"},body:JSON.stringify(args||{})})
  .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error((j&&j.message)||("http "+r.status));return j;});});
}
function deviceId(){
 var d=load("bn_device",null);
 if(!d||typeof d!=="string"||d.length<8){
  var a=new Uint8Array(12);try{crypto.getRandomValues(a);}catch(e){for(var i=0;i<12;i++)a[i]=Math.floor(Math.random()*256);}
  d="d-"+Array.prototype.map.call(a,function(x){return ("0"+x.toString(16)).slice(-2);}).join("");save("bn_device",d);
 }
 return d;
}
function deviceLabel(){var u=navigator.userAgent||"";var os=/Android/.test(u)?"Android":/iPhone|iPad|iPod/.test(u)?"iOS":/Windows/.test(u)?"Windows":/Mac/.test(u)?"Mac":/Linux/.test(u)?"Linux":"web";return os;}
function pad2(n){return (n<10?"0":"")+n;}
function fmtDate(iso){var d=new Date(iso);if(isNaN(d))return "";return d.getFullYear()+"."+pad2(d.getMonth()+1)+"."+pad2(d.getDate());}
function getAccess(){return load("bn_access",null);}
function paywallOn(){var p=load("bn_pay",null);return !!(p&&typeof p==="object"&&p.paywall_enabled===true);}
function hasAccess(){if(!paywallOn())return true;var a=getAccess();return !!(a&&a.expires_at&&Date.parse(a.expires_at)>Date.now());}
function copyText(t,done){
 function fb(){try{var ta=document.createElement("textarea");ta.value=t;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();var ok=document.execCommand("copy");document.body.removeChild(ta);done(ok);}catch(e){done(false);}}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done(true);},fb);}else fb();
}
function loadPayConfig(){
 var before=paywallOn();
 rpc("get_payment_info").then(function(j){if(!j||typeof j!=="object")return;save("bn_pay",j);
  if(paywallOn()!==before&&document.querySelector(".acc-pill,.gate-note")!==null&&!document.getElementById("pwOverlay"))refreshVisibleHome();
 }).catch(function(){});
}
function refreshAccess(){
 var a=getAccess();if(!a||!a.code||navigator.onLine===false)return;
 rpc("check_access",{p_code:a.code,p_device_id:deviceId()}).then(function(r){
  if(r&&r.ok){a.expires_at=r.expires_at;a.plan=r.plan;a.verified_at=Date.now();save("bn_access",a);}
  else if(r&&["expired","revoked","invalid_code","device_not_registered"].indexOf(r.error)>=0){
   save("bn_access",null);
   if(document.querySelector(".acc-pill")&&!document.getElementById("pwOverlay"))refreshVisibleHome();
  }
 }).catch(function(){});
}
/* lock helpers */
function gb(cls,label,fn,free){
 if(hasAccess())return btn(cls,label,fn);
 if(free)return h("button",{class:cls,onclick:fn},[label,h("span",{class:"gtag free"},["✅ Үнэгүй"])]);
 return h("button",{class:cls+" locked",onclick:function(){openPaywall();}},["🔒 "+label,h("span",{class:"gtag"},["Бүтэн эрх"])]);
}
function gateNote(){
 if(hasAccess())return null;
 return h("p",{class:"gate-note"},["✅ Үнэгүй хэсгээс эхэл! 🔒 тэмдэгтэй хэсэг «Бүтэн эрх»-ээр нээгдэнэ."]);
}
function accessPill(){
 if(!paywallOn())return null;
 var on=hasAccess(),a=getAccess();
 return h("div",{class:"acc-row"},[h("button",{class:"acc-pill"+(on?" on":""),onclick:function(){openPaywall();}},[on?"✨ Бүтэн эрх (дуусах: "+fmtDate(a.expires_at)+")":"🔑 Эрх нээх"])]);
}
function normCode(s){
 s=String(s||"").toUpperCase().replace(/\s+/g,"");
 var m=s.match(/^BN-?([A-Z0-9]{4})-?([A-Z0-9]{4})$/);if(m)return "BN-"+m[1]+"-"+m[2];
 m=s.match(/^([A-Z0-9]{4})-?([A-Z0-9]{4})$/);if(m)return "BN-"+m[1]+"-"+m[2];
 return s;
}
var CODE_ERR={invalid_code:"Код буруу байна. Дахин шалгаад оруулаарай.",expired:"Энэ кодын хугацаа дууссан байна.",revoked:"Энэ код хаагдсан байна. Бидэнтэй холбогдоорой.",device_limit:"Энэ код 2 төхөөрөмж дээр ашиглагдсан тул хязгаар дүүрсэн байна.",network:"Интернэт холболтоо шалгаад дахин оролдоорой."};
function mergePay(info){
 var o={merchant_name:PAY_DEFAULT.merchant_name,qr_image:"",contact_channel:"",instructions:PAY_DEFAULT.instructions};
 if(info&&typeof info==="object"){
  if(typeof info.qr_image==="string")o.qr_image=info.qr_image;
  if(typeof info.merchant_name==="string"&&info.merchant_name.trim())o.merchant_name=info.merchant_name.trim();
  if(typeof info.contact_channel==="string")o.contact_channel=info.contact_channel.trim();
  if(typeof info.instructions==="string")o.instructions=info.instructions.trim();
 }
 return o;
}
function safeImg(u){return typeof u==="string"&&(/^(data:image\/(png|jpeg|webp|gif);base64,|https:\/\/)/.test(u));}
/* Дансаар төлөх (QPay ажиллаж эхлэх хүртэл). Хуучин QPay QR зураг, зааврыг энд харуулахгүй. */
var BANK_TRANSFER={bank:"Хаан банк",account:"5513122034",holder:"Түмэн эрдмийн төгөл ХХК"};
var FB_PAGE_MSG="https://www.facebook.com/messages/t/61597380578090/";
function renderPay(box,info){
 box.innerHTML="";
 var cp=h("button",{class:"ctrl copy-btn bank-copy",type:"button","aria-label":"Дансны дугаар хуулах"},["📋 Хуулах"]);
 cp.addEventListener("click",function(){
  copyText(BANK_TRANSFER.account,function(ok){
   cp.textContent=ok?"✅ Хуулсан":"Гараар хуулна уу";
   setTimeout(function(){cp.textContent="📋 Хуулах";},1800);
  });
 });
 box.appendChild(h("div",{class:"bank-box"},[
  h("div",{class:"pay-row"},["🏦 Банк: ",h("b",{},[BANK_TRANSFER.bank])]),
  h("div",{class:"pay-row bank-acc"},[h("span",{},["Данс: ",h("b",{class:"bank-num"},[BANK_TRANSFER.account])]),cp]),
  h("div",{class:"pay-row"},["Хүлээн авагч: ",h("b",{},[BANK_TRANSFER.holder])]),
  h("div",{class:"pay-row"},["Гүйлгээний утга: ",h("b",{},["өөрийн утасны дугаар"])])
 ]));
 box.appendChild(h("ol",{class:"pw-steps bank-steps"},[
  h("li",{},["Дээрх багцаас нэгийг сонгоод, түүний үнийг дансанд шилжүүлнэ."]),
  h("li",{},["Гүйлгээний утга дээр өөрийн утасны дугаараа бичнэ."]),
  h("li",{},["Төлсний дараа Facebook хуудас «Бяцхан найз апп» руу мессеж бичээд код аваарай."])
 ]));
 box.appendChild(h("a",{class:"ctrl fb-msg",href:FB_PAGE_MSG,target:"_blank",rel:"noopener"},["💬 Facebook хуудас руу мессеж бичих"]));
}
/* ---------- QPay-ээр төлөх (production V2, сервер талд) ---------- */
var SB_FN_KEY="sb_publishable_M9mItJCRQM7eTA7AZhbfMg_Vd2TnXj-";
var qpayPoll=null;
function stopQpayPoll(){if(qpayPoll){clearInterval(qpayPoll);qpayPoll=null;}}
function qpayImg(qr){
 if(typeof qr!=="string"||!qr)return "";
 if(/^data:image\/(png|jpeg|webp|gif);base64,/.test(qr))return qr;
 var compact=qr.replace(/\s+/g,"");
 if(compact.length>40&&compact.length<=400000&&/^[A-Za-z0-9+\/=]+$/.test(compact))return "data:image/png;base64,"+compact;
 return "";
}
function safePayLink(link){
 if(typeof link!=="string"||link.length>2000||/[\s"'<>]/.test(link))return false;
 if(/^https:\/\//i.test(link))return true;
 if(/^http:/i.test(link))return false;
 return !/^(javascript|data|file|vbscript|blob|about|chrome|filesystem):/i.test(link)&&/^[a-z][a-z0-9+.-]{1,40}:/i.test(link);
}
function phonePay(){return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"")||(navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<=820);}
function qpayFn(name,body){
 return fetch(SB_URL+"/functions/v1/"+name,{method:"POST",headers:{apikey:SB_FN_KEY,Authorization:"Bearer "+SB_FN_KEY,"Content-Type":"application/json"},body:JSON.stringify(body||{})}).then(function(r){
  return r.text().then(function(t){
   var j=null;try{j=t?JSON.parse(t):null;}catch(e){j=null;}
   if(!r.ok||!j||j.ok===false){var err=new Error((j&&j.error)||("http "+r.status));err.code=j&&j.error;throw err;}
   return j;
  });
 }).catch(function(e){if(!e.code)e.code="network";throw e;});
}
function qpayErrText(code){
 if(code==="rate_limited")return "Хэт олон QR үүслээ. Түр хүлээгээд дахин оролдоорой.";
 if(code==="network")return CODE_ERR.network;
 return "QPay-тэй холбогдож чадсангүй. Дахин оролдох эсвэл доорх «Дансаар төлөх» хэсгийг ашиглаарай.";
}
function rememberQpay(inv){
 try{sessionStorage.setItem("bn_qpay",JSON.stringify({sender_invoice_no:inv.sender_invoice_no,check_token:inv.check_token,qr_image:inv.qr_image||"",qr_text:inv.qr_text||"",urls:inv.urls||[],plan:inv.plan,amount:inv.amount,at:Date.now()}));}catch(e){}
}
function forgetQpay(){try{sessionStorage.removeItem("bn_qpay");}catch(e){}}
function loadQpay(){
 try{
  var j=JSON.parse(sessionStorage.getItem("bn_qpay")||"null");
  if(!j||typeof j.sender_invoice_no!=="string"||typeof j.check_token!=="string")return null;
  if(!j.at||Date.now()-j.at>30*60*1000){forgetQpay();return null;}
  return j;
 }catch(e){return null;}
}
function closePaywall(){stopQpayPoll();var o=document.getElementById("pwOverlay");if(o)o.parentNode.removeChild(o);document.body.classList.remove("pw-open");}
function openPaywall(){
 closePaywall();
 var on=hasAccess(),a=getAccess();
 var reqSeq=0,checking=false;
 var promo=promoOn();
 var plans=h("div",{class:"plans"},PLANS.map(function(p){
  var b=h("button",{type:"button",class:"ctrl primary qpay-btn","data-plan":p.id},["📱 QPay-ээр төлөх"]);
  b.addEventListener("click",function(){selectPlan(p.id);});
  var priceKids=[p.price];
  if(promo&&p.id==="1y")priceKids=[h("s",{class:"plan-old"},[p.price])," ",h("span",{class:"plan-new"},["59,000₮"])];
  var kids=[p.best?h("div",{class:"plan-flag"},["⭐ Хамгийн ашигтай"]):null,h("div",{class:"plan-name"},[p.name]),h("div",{class:"plan-price"},priceKids),h("div",{class:"plan-sub"},[p.sub])];
  if(promo&&p.id==="3m")kids.push(h("div",{class:"plan-gift"},["🎁 +7 хоног бэлэг"]));
  kids.push(b);
  return h("div",{class:"plan"+(p.best?" best":""),"data-plan":p.id},kids);
 }));
 if(promo)plans.insertBefore(h("div",{class:"promo-banner"},["🎄 Шинэ жилийн урамшуулал · 12/31 хүртэл"]),plans.firstChild);
 var qpayBox=h("div",{class:"qpay-box",id:"qpayBox"});
 qpayBox.hidden=true;
 var dynMsg=h("div",{class:"code-msg",role:"status"});
 function markPlan(id){
  Array.prototype.forEach.call(plans.querySelectorAll(".plan"),function(el){
   var same=el.getAttribute("data-plan")===id;
   el.classList.toggle("on",same);
   var b=el.querySelector(".qpay-btn");if(b)b.textContent=same?"✅ Сонгосон":"📱 QPay-ээр төлөх";
  });
 }
 function applyPaid(r){
  stopQpayPoll();forgetQpay();
  var registered=r.device_registered!==false&&!!r.code;
  if(registered)save("bn_access",{code:r.code,plan:r.plan,expires_at:r.expires_at,verified_at:Date.now()});
  qpayBox.hidden=false;qpayBox.innerHTML="";
  var kids=[h("div",{class:"qpay-paid-title"},["🎉 Төлбөр баталгаажлаа!"])];
  kids.push(h("p",{class:"qpay-paid-text"},[registered?"Бүтэн эрх нээгдлээ. Дуусах огноо: "+fmtDate(r.expires_at):"Энэ кодны төхөөрөмжийн хязгаар дүүрсэн тул доорх кодыг хадгалаад бидэнтэй холбогдоорой."]));
  if(r.code){
   kids.push(h("div",{class:"qpay-code-lbl"},["Таны эрхийн код (хадгалж аваарай):"]));
   kids.push(h("div",{class:"adm-code qpay-code"},[r.code]));
   var cp=h("button",{class:"ctrl",type:"button"},["📋 Код хуулах"]);
   cp.addEventListener("click",function(){copyText(r.code,function(ok){cp.textContent=ok?"✅ Хуулсан":"Гараар хуулна уу";});});
   kids.push(cp);
  }
  var done=h("button",{class:"ctrl primary go-btn",type:"button"},["✅ Үргэлжлүүлэх"]);
  done.addEventListener("click",function(){closePaywall();home();});
  kids.push(done);
  qpayBox.appendChild(h("div",{class:"qpay-paid"},kids));
  dynMsg.className="code-msg";dynMsg.textContent="";
  try{qpayBox.scrollIntoView({behavior:"smooth",block:"center"});}catch(e){}
 }
 function runCheck(inv,msg,quiet){
  if(checking)return;
  checking=true;
  qpayFn("check-payment",{sender_invoice_no:inv.sender_invoice_no,check_token:inv.check_token}).then(function(r){
   checking=false;
   if(!document.getElementById("pwOverlay"))return;
   if(r&&r.status==="paid"&&r.code)applyPaid(r);
   else if(!quiet&&msg){msg.className="code-msg";msg.textContent="Төлбөр хараахан баталгаажаагүй байна. Төлсний дараа автоматаар шалгана.";}
  }).catch(function(e){
   checking=false;
   if(!quiet&&msg&&document.getElementById("pwOverlay")){msg.className="code-msg err";msg.textContent=qpayErrText((e&&e.code)||"");}
  });
 }
 function startPoll(inv,msg){
  stopQpayPoll();
  var n=0;
  qpayPoll=setInterval(function(){
   if(!document.getElementById("pwOverlay")){stopQpayPoll();return;}
   n++;
   if(n>180){stopQpayPoll();if(msg){msg.className="code-msg";msg.textContent="Шалгалт зогслоо. Төлсөн бол «Төлбөр шалгах» товчийг дарна уу.";
     var again=qpayBox.querySelector(".qpay-recheck");if(again)again.hidden=false;}return;}
   runCheck(inv,msg,true);
  },5000);
 }
 function renderInvoice(inv){
  markPlan(inv.plan);rememberQpay(inv);
  var planMeta=null;
  for(var i=0;i<PLANS.length;i++)if(PLANS[i].id===inv.plan)planMeta=PLANS[i];
  qpayBox.hidden=false;qpayBox.innerHTML="";
  var headPrice=planMeta?planMeta.price:"";
  if(typeof inv.amount==="number"&&inv.amount>0)headPrice=fmtMnt(inv.amount);
  qpayBox.appendChild(h("div",{class:"qpay-head"},["📱 QPay — "+(planMeta?planMeta.name+" · "+headPrice:"")]));
  var src=qpayImg(inv.qr_image);
  if(src)qpayBox.appendChild(h("img",{class:"qp-img",src:src,alt:"QPay QR код"}));
  else qpayBox.appendChild(h("div",{class:"qp-empty"},["QR зураг ирсэнгүй. Доорх банкны аппыг ашиглана уу."]));
  var links=(inv.urls||[]).filter(function(u){return u&&safePayLink(u.link)&&!/^https:/i.test(u.link);});
  if(phonePay()&&links.length){
   qpayBox.appendChild(h("div",{class:"qpay-note"},["Эсвэл банкны аппаа сонгоод төлнө үү:"]));
   var list=h("div",{class:"bankapp-list"});
   links.forEach(function(u){
    var kids=[];
    if(u.logo&&/^https:\/\//i.test(u.logo))kids.push(h("img",{src:u.logo,alt:"",loading:"lazy"}));
    kids.push(h("span",{},[u.description||u.name||"Банк"]));
    list.appendChild(h("a",{class:"bankapp-btn",href:u.link},kids));
   });
   qpayBox.appendChild(list);
  } else {
   qpayBox.appendChild(h("div",{class:"qpay-note"},["Утасныхаа банкны аппаар QR кодыг уншуулж төлнө үү."]));
  }
  var msg=h("div",{class:"code-msg qpay-wait",role:"status"},["⏳ Төлбөр хүлээж байна… Төлмөгц эрх автоматаар нээгдэнэ."]);
  var re=h("button",{class:"ctrl qpay-recheck",type:"button"},["🔄 Төлбөр шалгах"]);
  re.hidden=true;
  re.addEventListener("click",function(){runCheck(inv,msg,false);startPoll(inv,msg);re.hidden=true;});
  qpayBox.appendChild(msg);
  qpayBox.appendChild(re);
  dynMsg.className="code-msg";dynMsg.textContent="";
  startPoll(inv,msg);
  try{qpayBox.scrollIntoView({behavior:"smooth",block:"start"});}catch(e){}
 }
 function selectPlan(id){
  var seq=++reqSeq;
  markPlan(id);stopQpayPoll();
  qpayBox.hidden=true;
  dynMsg.className="code-msg";dynMsg.textContent="QR код үүсгэж байна…";
  var current=getAccess();
  qpayFn("create-invoice",{plan:id,device_id:deviceId(),device_label:deviceLabel(),access_code:current&&current.code?current.code:""}).then(function(inv){
   if(seq!==reqSeq||!document.getElementById("pwOverlay"))return;
   renderInvoice(inv);
  }).catch(function(e){
   if(seq!==reqSeq||!document.getElementById("pwOverlay"))return;
   dynMsg.className="code-msg err";
   dynMsg.textContent=qpayErrText((e&&e.code)||"");
  });
 }
 var pending=loadQpay();
 if(pending)setTimeout(function(){if(document.getElementById("pwOverlay"))renderInvoice(pending);},0);
 var payBox=h("div",{class:"pay-box"});
 renderPay(payBox,load("bn_pay",null));
 var inp=h("input",{class:"code-input",type:"text",placeholder:"BN-XXXX-XXXX",maxlength:"16",autocomplete:"off",autocapitalize:"characters",spellcheck:"false","aria-label":"Эрхийн код"});
 var msg=h("div",{class:"code-msg",role:"status"});
 var go=h("button",{class:"ctrl primary go-btn"},["🔓 Эрх нээх"]);
 function submit(){
  var c=normCode(inp.value);inp.value=c;
  if(c.length<8){msg.className="code-msg err";msg.textContent=CODE_ERR.invalid_code;return;}
  go.disabled=true;go.textContent="Шалгаж байна…";msg.className="code-msg";msg.textContent="";
  rpc("verify_and_redeem_code",{p_code:c,p_device_id:deviceId(),p_device_label:deviceLabel()}).then(function(r){
   go.disabled=false;go.textContent="🔓 Эрх нээх";
   if(r&&r.ok){
    save("bn_access",{code:r.code,plan:r.plan,expires_at:r.expires_at,verified_at:Date.now()});
    msg.className="code-msg ok";msg.textContent="🎉 Баяр хүргэе! Бүтэн эрх нээгдлээ. Дуусах огноо: "+fmtDate(r.expires_at);
    setTimeout(function(){closePaywall();home();},1600);
   } else {
    msg.className="code-msg err";msg.textContent=CODE_ERR[r&&r.error]||"Алдаа гарлаа. Дахин оролдоорой.";
   }
  }).catch(function(){go.disabled=false;go.textContent="🔓 Эрх нээх";msg.className="code-msg err";msg.textContent=CODE_ERR.network;});
 }
 go.addEventListener("click",submit);
 inp.addEventListener("keydown",function(e){if(e.key==="Enter")submit();});
 var card=h("div",{class:"pw-card",role:"dialog","aria-modal":"true"},[
  h("button",{class:"pw-close",onclick:closePaywall,"aria-label":"Хаах"},["✖ Хаах"]),
  h("h2",{class:"pw-title"},["✨ Бүтэн эрх нээх"]),
  h("p",{class:"pw-head"},["1–5-р ангийн бүх хичээл багтсан — нэг айлын хүүхдүүд 2 төхөөрөмжид хамт ашиглана!"]),
  on?h("div",{class:"pw-status"},["✅ Таны бүтэн эрх идэвхтэй. Дуусах огноо: ",h("b",{},[fmtDate(a.expires_at)])]):null,
  h("h3",{class:"pw-h3"},["📱 QPay-ээр төлөх"]),
  h("p",{class:"qpay-intro"},["Багцаа сонгоод «QPay-ээр төлөх» дарна уу. Төлмөгц эрх автоматаар нээгдэнэ."]),
  plans,
  dynMsg,
  qpayBox,
  h("h3",{class:"pw-h3"},["🏦 Дансаар төлөх"]),
  payBox,
  h("h3",{class:"pw-h3"},["🔑 Код авсан бол энд оруулна уу"]),
  inp,go,msg
 ]);
 var ov=h("div",{id:"pwOverlay",class:"pw-overlay",onclick:function(e){if(e.target===ov)closePaywall();}},[card]);
 document.body.appendChild(ov);document.body.classList.add("pw-open");
}

/* ---------- Админ хуудас (?admin=1) ---------- */
var adm={last:null};
function admPw(){try{return sessionStorage.getItem("bn_admin_pw")||"";}catch(e){return "";}}
function admSet(p){try{if(p)sessionStorage.setItem("bn_admin_pw",p);else sessionStorage.removeItem("bn_admin_pw");}catch(e){}}
function admShell(kids){
 app.innerHTML="";
 var w=h("div",{class:"adm"},[h("h1",{class:"adm-title"},["🔐 Бяцхан найз · Админ"])].concat(kids));
 app.appendChild(w);window.scrollTo(0,0);return w;
}
function admMsg(t,cls){return h("div",{class:"code-msg "+(cls||"")},[t||""]);}
function admField(label,input){return h("label",{class:"adm-f"},[h("span",{},[label]),input]);}
function admMain(){
 admShell([h("p",{class:"sub"},["Уншиж байна…"])]);
 rpc("admin_status").then(function(s){
  if(!s||!s.initialized)admSetup();
  else if(admPw())admDash();
  else admLogin();
 }).catch(function(){admShell([h("p",{class:"sub"},["Холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоорой."]),btn("ctrl","🔄 Дахин оролдох",admMain)]);});
}
function admSetup(){
 var p1=h("input",{class:"code-input",type:"password",placeholder:"Шинэ нууц үг (4+ тэмдэгт)",autocomplete:"new-password"});
 var p2=h("input",{class:"code-input",type:"password",placeholder:"Нууц үгээ давтаж бичих",autocomplete:"new-password"});
 var m=admMsg("");
 var b=btn("ctrl primary","✅ Нууц үг тохируулах",function(){
  if(p1.value.trim().length<4){m.className="code-msg err";m.textContent="Нууц үг дор хаяж 4 тэмдэгттэй байх ёстой.";return;}
  if(p1.value!==p2.value){m.className="code-msg err";m.textContent="Хоёр нууц үг таарахгүй байна.";return;}
  rpc("admin_init",{p_password:p1.value}).then(function(r){
   if(r&&r.ok){admSet(p1.value);admDash();}
   else{m.className="code-msg err";m.textContent=r&&r.error==="already_initialized"?"Нууц үг өмнө нь тохируулагдсан байна.":"Нууц үг хэт богино байна.";}
  }).catch(function(){m.className="code-msg err";m.textContent=CODE_ERR.network;});
 });
 admShell([h("p",{class:"sub"},["Анхны удаа орж байна. Өөрийн Админ нууц үгийг тохируулна уу. Энэ нууц үгийг хэнд ч бүү хэл!"]),p1,p2,b,m]);
}
function admLogin(){
 var p=h("input",{class:"code-input",type:"password",placeholder:"Админ нууц үг",autocomplete:"current-password"});
 var m=admMsg("");
 function go(){
  admSet(p.value);
  rpc("admin_list_codes",{p_password:p.value}).then(function(r){
   if(r&&r.ok)admDash(r);else{admSet("");m.className="code-msg err";m.textContent="Нууц үг буруу байна.";}
  }).catch(function(){m.className="code-msg err";m.textContent=CODE_ERR.network;});
 }
 p.addEventListener("keydown",function(e){if(e.key==="Enter")go();});
 admShell([p,btn("ctrl primary","🔓 Нэвтрэх",go),m]);
}
function admShareMsg(code,plan){
 return "Сайн байна уу! «Бяцхан найз» аппын бүтэн эрхийн код: "+code+" ("+(PLAN_LABEL[plan]||plan)+").\nАпп: "+APP_URL+"\n«🔑 Эрх нээх» товчийг дараад кодоо оруулна уу. 2 төхөөрөмж дээр ашиглаж болно.";
}
function admStatus(c){
 if(c.revoked)return "⛔ Хаагдсан";
 if(!c.activated_at)return "🆕 Ашиглаагүй";
 if(Date.parse(c.expires_at)<=Date.now())return "⌛ Хугацаа дууссан";
 return "✅ Идэвхтэй";
}
function admDash(pre){
 var pw=admPw();
 var pl=pre?Promise.resolve(pre):rpc("admin_list_codes",{p_password:pw});
 pl.then(function(r){
  if(!r||!r.ok){admSet("");admLogin();return;}
  rpc("get_payment_info").then(function(info){admRender(r.codes||[],mergePayRaw(info));}).catch(function(){admRender(r.codes||[],mergePayRaw({}));});
 }).catch(function(){admShell([h("p",{class:"sub"},["Холбогдож чадсангүй."]),btn("ctrl","🔄 Дахин оролдох",function(){admDash();})]);});
}
function mergePayRaw(info){var o={merchant_name:"Бяцхан найз",qr_image:"",contact_channel:"",instructions:PAY_DEFAULT.instructions,paywall_enabled:false};if(info&&typeof info==="object"){if(typeof info.qr_image==="string")o.qr_image=info.qr_image;if(typeof info.merchant_name==="string"&&info.merchant_name.trim())o.merchant_name=info.merchant_name.trim();if(typeof info.contact_channel==="string")o.contact_channel=info.contact_channel;if(typeof info.instructions==="string")o.instructions=info.instructions;o.paywall_enabled=info.paywall_enabled===true;}return o;}
function admRender(codes,pay){
 var pw=admPw();
 var sel=h("select",{class:"code-input"},PLANS.map(function(p){return h("option",{value:p.id},[PLAN_LABEL[p.id]]);}));
 var note=h("input",{class:"code-input",type:"text",placeholder:"Тэмдэглэл (эцэг эхийн нэр / утас)",maxlength:"120"});
 var cm=admMsg("");
 var created=h("div",{class:"adm-new"});
 if(adm.last){
  var L=adm.last;
  created.appendChild(h("div",{class:"adm-code"},[L.code]));
  created.appendChild(h("div",{class:"sub"},[PLAN_LABEL[L.plan]||L.plan]));
  var cb=btn("ctrl primary","📋 Хуулах (код + зурвас)",function(){copyText(admShareMsg(L.code,L.plan),function(ok){cb.textContent=ok?"✅ Хуулсан!":"Гараар хуулна уу";setTimeout(function(){cb.textContent="📋 Хуулах (код + зурвас)";},1800);});});
  created.appendChild(cb);
 }
 var mk=btn("ctrl primary","➕ Код үүсгэх",function(){
  mk.disabled=true;
  rpc("admin_create_code",{p_password:pw,p_plan:sel.value,p_note:note.value,p_max_devices:2}).then(function(r){
   if(r&&r.ok){adm.last={code:r.code.code,plan:r.code.plan};admDash();}
   else{mk.disabled=false;cm.className="code-msg err";cm.textContent=r&&r.error==="unauthorized"?"Нууц үг буруу байна.":"Код үүсгэж чадсангүй.";}
  }).catch(function(){mk.disabled=false;cm.className="code-msg err";cm.textContent=CODE_ERR.network;});
 });
 mk.textContent="➕ Код үүсгэх";
 var secNew=h("div",{class:"adm-sec"},[h("h2",{},["🆕 Шинэ код үүсгэх"]),admField("Багц",sel),admField("Тэмдэглэл",note),mk,cm,created]);
 /* list */
 var list=h("div",{class:"adm-list"});
 if(!codes.length)list.appendChild(h("p",{class:"sub"},["Одоохондоо код алга."]));
 codes.forEach(function(c){
  var ex=c.activated_at?("Дуусах: "+fmtDate(c.expires_at)):"Анхны нэвтрэлтээс эхэлнэ";
  var row=h("div",{class:"adm-row"+(c.revoked?" rev":"")},[
   h("div",{class:"adm-code sm"},[c.code]),
   h("div",{class:"adm-meta"},[(PLAN_LABEL[c.plan]||c.plan)+" • 📱 "+c.devices_used+"/"+c.max_devices+" • "+admStatus(c)]),
   h("div",{class:"adm-meta"},[ex]),
   c.note?h("div",{class:"adm-meta"},["📝 "+c.note]):null,
   h("div",{class:"adm-btns"},[
    btn("ctrl","+30 хоног сунгах",function(){rpc("admin_extend_code",{p_password:pw,p_code:c.code,p_add_days:30}).then(function(){admDash();}).catch(function(){});}),
    btn("ctrl",c.revoked?"🔓 Нээх":"⛔ Хаах",function(){rpc("admin_toggle_revoke",{p_password:pw,p_code:c.code,p_revoked:!c.revoked}).then(function(){admDash();}).catch(function(){});}),
    btn("ctrl","📋 Хуулах",function(ev){var b=ev.currentTarget;copyText(admShareMsg(c.code,c.plan),function(ok){b.textContent=ok?"✅ Хуулсан":"✖";setTimeout(function(){b.textContent="📋 Хуулах";},1500);});})
   ])
  ]);
  list.appendChild(row);
 });
 var secList=h("div",{class:"adm-sec"},[h("h2",{},["📋 Кодуудын жагсаалт ("+codes.length+")"]),list]);
 /* payment */
 var qrVal=safeImg(pay.qr_image)?pay.qr_image:"";
 var en=h("input",{type:"checkbox",id:"pw-adm-enabled",class:"pw-adm-cb"});en.checked=pay.paywall_enabled===true;
 var enSt=h("div",{class:"pw-adm-status"});
 function enTxt(){enSt.textContent=en.checked?"✅ Асаалттай — Төлбөрийн цоож идэвхтэй":"🔓 Унтраалттай — Бүх хичээл үнэгүй нээлттэй";enSt.className="pw-adm-status "+(en.checked?"on":"off");}
 en.addEventListener("change",enTxt);enTxt();
 var enBox=h("div",{class:"pw-adm-toggle"},[h("label",{class:"pw-adm-lbl","for":"pw-adm-enabled"},[en,h("span",{},["🔒 Төлбөрийн цоож асаах"])]),enSt]);
 var mf=h("input",{class:"code-input",type:"text",value:pay.merchant_name,placeholder:"Бяцхан найз",maxlength:"60"});
 var cf=h("input",{class:"code-input",type:"text",value:pay.contact_channel,placeholder:"Facebook пэйж эсвэл имэйл (заавал биш)",maxlength:"120"});
 var inf=h("textarea",{class:"code-input",rows:"3",maxlength:"400"});inf.value=pay.instructions;
 var fi=h("input",{class:"code-input",type:"file",accept:"image/*"});
 var prev=h("div",{class:"qr-prev"});
 var qmsg=admMsg("");
 function showPrev(){prev.innerHTML="";if(qrVal)prev.appendChild(h("img",{src:qrVal,alt:"QR"}));else prev.appendChild(h("span",{},["QR зураг оруулаагүй байна"]));}
 showPrev();
 fi.addEventListener("change",function(){
  var file=fi.files&&fi.files[0];if(!file)return;
  qmsg.className="code-msg";qmsg.textContent="Зургийг боловсруулж байна…";
  var url=URL.createObjectURL(file),im=new Image();
  im.onload=function(){
   try{
    var max=480,sc=Math.min(1,max/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*sc)),hgt=Math.max(1,Math.round(im.height*sc));
    var cv=document.createElement("canvas");cv.width=w;cv.height=hgt;var cx=cv.getContext("2d");
    cx.fillStyle="#fff";cx.fillRect(0,0,w,hgt);cx.imageSmoothingEnabled=false;cx.drawImage(im,0,0,w,hgt);
    var out=cv.toDataURL("image/png");
    if(out.length>140000){out=cv.toDataURL("image/webp",0.92);}
    qrVal=out;showPrev();
    qmsg.className="code-msg ok";qmsg.textContent="✅ QR зураг бэлэн ("+Math.round(out.length*0.75/1024)+" KB). «Хадгалах» дарж хадгална уу.";
   }catch(e){qmsg.className="code-msg err";qmsg.textContent="Зургийг уншиж чадсангүй.";}
   URL.revokeObjectURL(url);
  };
  im.onerror=function(){qmsg.className="code-msg err";qmsg.textContent="Зургийг уншиж чадсангүй.";URL.revokeObjectURL(url);};
  im.src=url;
 });
 var del=btn("ctrl","🗑 QR устгах",function(){qrVal="";fi.value="";showPrev();qmsg.className="code-msg";qmsg.textContent="QR устгагдлаа. «Хадгалах» дарж баталгаажуулна уу.";});
 var pm=admMsg("");
 var sv=btn("ctrl primary","💾 Хадгалах",function(){
  var info={merchant_name:mf.value.trim()||"Бяцхан найз",qr_image:qrVal,contact_channel:cf.value.trim(),instructions:inf.value.trim(),paywall_enabled:!!en.checked};
  rpc("admin_set_payment_info",{p_password:pw,p_info:info}).then(function(r){
   if(r&&r.ok){save("bn_pay",info);pm.className="code-msg ok";pm.textContent="✅ Хадгалагдлаа.";}else{pm.className="code-msg err";pm.textContent="Хадгалж чадсангүй.";}
  }).catch(function(){pm.className="code-msg err";pm.textContent=CODE_ERR.network;});
 });
 var secPay=h("div",{class:"adm-sec"},[h("h2",{},["💳 Төлбөрийн мэдээлэл"]),enBox,
  admField("Мерчант / Брэнд нэр",mf),
  h("div",{class:"adm-f"},[h("span",{},["QPay QR зураг оруулах"]),fi,prev,h("div",{class:"adm-btns"},[del]),qmsg]),
  admField("Холбоо барих суваг (заавал биш)",cf),admField("Төлбөрийн заавар",inf),sv,pm]);
 var foot=h("div",{class:"adm-btns"},[btn("ctrl","🏠 Апп руу",function(){location.href=location.pathname;}),btn("ctrl","🚪 Гарах",function(){admSet("");adm.last=null;admMain();})]);
 admShell([secNew,secList,secPay,foot]);
}

if(/[?&]admin=1(&|$)/.test(location.search))admMain();else{
 openRootHome();
 refreshAccess();
 loadPayConfig();
 window.addEventListener("pageshow",function(e){
  if(e.persisted&&!/[?&]admin=1(&|$)/.test(location.search))openRootHome();
 });
}
})();
