"use strict";
var assert=require("assert");
var fs=require("fs");
var path=require("path");
var vm=require("vm");

var root=__dirname;
var app=fs.readFileSync(path.join(root,"app.js"),"utf8");
var place=fs.readFileSync(path.join(root,"placement.js"),"utf8");
var sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");
var index=fs.readFileSync(path.join(root,"index.html"),"utf8");
var css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
var privacy=fs.readFileSync(path.join(root,"privacy.html"),"utf8");

assert.ok(/placement_test_enabled/.test(app),"app reads the placement flag");
assert.ok(/function placementFlagOn\(/.test(app),"flag defaults off unless the server says true");
assert.ok(/preview=test/.test(place),"preview query can show the hidden test");
assert.ok(/Түвшинээ шалгаарай/.test(place),"home entry label is present");
assert.ok(/bn_place/.test(place),"latest result is stored on the device");
assert.ok(/subject:"placement"/.test(place),"analytics marks placement events");
assert.ok(!/kidLabel|нэр/.test(place.match(/trackPlace[\s\S]{0,400}/)[0]),"placement analytics does not send a child name");
assert.ok(/placement\.js\?v=20270101-readfix/.test(index),"index loads placement.js");
assert.ok(index.indexOf("app.js")<index.indexOf("placement.js"),"placement loads after the app host");
assert.ok(/placement\.js/.test(sw),"service worker precaches the placement test");
assert.ok(/bn-20270101-readfix/.test(sw),"service worker cache was bumped");
assert.ok(/\.place-pic\{font-size:clamp\(56px/.test(css),"grade 1 pictures stay large");
assert.ok(/\.place-skill-name\{[^}]*font-size:clamp\(20px/.test(css),"result text stays at least 20px");
assert.ok(/googleeab8d7745e99f584\.html/.test("googleeab8d7745e99f584.html")&&fs.existsSync(path.join(root,"googleeab8d7745e99f584.html")),"site verification file stays at the repo root");
assert.ok(/Түвшин тогтоох сорил/.test(privacy),"privacy policy mentions the placement test");
assert.ok(fs.existsSync(path.join(root,"supabase/migrations/20261231080000_placement_test_flag.sql")),"flag migration is in the repo");

function makeHost(search, pay){
 var store={bn_pay:pay||{paywall_enabled:false}};
 var host={
  h:function(tag,attrs,kids){return {tag:tag,attrs:attrs||{},kids:kids||[]};},
  mount:function(){},
  top:function(){return {tag:"div"};},
  btn:function(cls,label,fn){return {cls:cls,label:label,fn:fn};},
  bk:function(){return {tag:"div"};},
  shuffle:function(a){return a.slice();},
  load:function(k,d){return Object.prototype.hasOwnProperty.call(store,k)?store[k]:d;},
  save:function(k,v){store[k]=v;},
  starGrade:function(){return 1;},
  kidLabel:function(){return "Хүүхэд 1";},
  activeChild:function(){return "1";},
  toneStyle:function(){return "";},
  KID_ORDER:["blue","yellow","green","pink","purple","orange"],
  gradePicker:function(){},
  home:function(){},
  refreshVisibleHome:function(){},
  bnIsAdmin:function(){return false;},
  trackEvent:function(){},
  g1Speak:function(){},
  picGroup:function(){return "";},
  answerOf:function(p){return p.op==="+"?p.a+p.b:p.a-p.b;},
  optionsFor:function(ans){return [ans,ans+1,ans-1,ans+2];},
  content:{
   PROBLEMS:[
    {kind:"sheep",a:3,op:"+",b:2,story:"Хотонд 3 хонь байлаа."},
    {kind:"shagai",a:4,op:"+",b:3,story:"шагай"},
    {kind:"stone",a:6,op:"+",b:5,story:"чулуу"},
    {kind:"goat",a:8,op:"+",b:4,story:"ямаа"},
    {kind:"sheep",a:9,op:"+",b:6,story:"хонь"},
    {kind:"shagai",a:7,op:"+",b:7,story:"шагай"},
    {kind:"sheep",a:7,op:"−",b:3,story:"Хотонд 7 хонь байв."}
   ],
   G2_TEXTS:[{text:"Өглөө боллоо. Нар мандлаа. Аав адуугаа тууж ирлээ. Ээж үнээгээ саалаа."},{text:"x"},{text:"x"},{text:"x"},{text:"x"}],
   WP_M:[{story:"Бэлчээрт 38 хонь байв. Дахиад 5 хонь ирэв. Хэдэн хонь болов?",a:38,b:5}],
   G3_TEXTS:[
    {s:["Манайх малчин айл."],q:[["Энэ айл ямар айл вэ?",["Малчин айл","Хотын айл","Загасчин айл"]]]},
    {s:["x"],q:[["x",["a"]]]},
    {s:["Монгол гэр."],q:[["Гэрийн голд юу байдаг вэ?",["Зуух","Хаалга","Тооно"]]]},
    {s:["Шуурга."],q:[["Хурганыг хэн аварсан бэ?",["Сараа","Аав","Ээж"]]]}
   ],
   G3_DIV:[{story:"24 хургыг 4 хашаанд тэнцүү хуваав. Хашаа бүрт хэдэн хурга вэ?"}],
   G4_TEXTS:[
    {s:["Өвөл.","Цас.","Тоол.","Хурга дутуу."],q:[["Хотонд юу дутуу байв?",["Нэг жижиг хурга","Нэг морь","Нэг ямаа"]]]},
    {s:["Наадам.","Морь.","Хээр морь."],q:[["Хүү ямар морь унасан бэ?",["Аавынхаа хээр морь","Цагаан морь","Хар морь"]]]},
    {s:["Улирал.","Хавар.","Хурга.","Намар.","Өвс.","Зун.","Айраг."],q:[["Гүү сааж, айраг исгэх нь аль улиралд вэ?",["Зун","Өвөл","Хавар"]]]}
   ],
   G5_TEXTS:[
    {s:["Ботго.","Ээж.","Сүрэг.","Цэцэг.","Харанхуй.","Чоно гарч ирэв.","Заль.","Бодов."],q:[
     ["Бутны цаанаас юу гарч ирэв?",["Саарал чоно","Үнэг","Ээж тэмээ"]],
     ["Энэ үлгэрийн гол санаа юу вэ?",["Ухаан, тайван зан аюулаас авардаг","Говьд цэцэг ургадаг","Чоно саарал өнгөтэй"]]
    ]},
    {s:["Тахь.","Нэр.","Бие.","Зүс.","Дэл богино."],q:[["Тахийн дэл ямар байдаг вэ?",["Богино, босоо","Урт, унжсан","Огт байхгүй"]]]}
   ],
   G5_PCT:[{story:"200 хонины 25 % нь хурга.",stages:[{q:"Хэд вэ?",opts:[{v:50,l:"50 хурга"},{v:25,l:"25 хурга"}],ans:50,txt:true}]}],
   EN_TOPICS:{
    3:{hello:{items:[{say:"Hello",stages:[{q:"«Сайн уу» гэж англиар юу гэх вэ?",ans:"Hello",opts:[{v:"Hello",l:"Hello"},{v:"Goodbye",l:"Goodbye"}],txt:true}]}]},animal:{items:[{say:"sheep",stages:[{q:"Хонь англиар юу вэ?",ans:"sheep",opts:[{v:"sheep",l:"sheep"},{v:"goat",l:"goat"}],txt:true}]}]},color:{items:[{say:"red",stages:[{q:"Улаан өнгийг англиар юу гэх вэ?",ans:"red",opts:[{v:"red",l:"red"},{v:"blue",l:"blue"}],txt:true}]}]}},
    4:{family:{items:[{say:"mother",stages:[{q:"Ээж англиар юу вэ?",ans:"mother",opts:[{v:"mother",l:"mother"},{v:"father",l:"father"}],txt:true}]}]},school:{items:[{say:"book",stages:[{q:"Ном англиар юу вэ?",ans:"book",opts:[{v:"book",l:"book"},{v:"pen",l:"pen"}],txt:true}]}]},sentence:{items:[{say:"I am a student.",stages:[{q:"«Би сурагч.» гэж англиар юу гэх вэ?",ans:"I am a student.",opts:[{v:"I am a student.",l:"I am a student."},{v:"I is student.",l:"I is student."}],txt:true}]}]}},
    5:{present:{items:[{say:"goes",stages:[{q:"He ___ to school every day.",ans:"goes",opts:[{v:"goes",l:"goes"},{v:"go",l:"go"}],txt:true}]}]},question:{items:[{say:"What is your name?",stages:[{q:"«Чиний нэр хэн бэ?» гэж аль нь вэ?",ans:"What is your name?",opts:[{v:"What is your name?",l:"What is your name?"},{v:"Who your name?",l:"Who your name?"}],txt:true}]}]},read:{items:[{say:"black",stages:[{q:"«The cat is black.» өгүүлбэрт муур ямар өнгөтэй вэ?",ans:"black",opts:[{v:"black",l:"black"},{v:"white",l:"white"}],txt:true}]}]}}
   }
  },
  gen:{
   mkAdd2:function(a,b){return {eq:a+" + "+b,stages:[{q:"Хариу хэд вэ?",opts:[{v:a+b,l:String(a+b)},{v:a+b+1,l:String(a+b+1)}],ans:a+b}]};},
   mkSub2:function(a,b){return {eq:a+" − "+b,stages:[{q:"Хариу хэд вэ?",opts:[{v:a-b,l:String(a-b)}],ans:a-b}]};},
   mkCard:function(n,k){return {eq:n+" × "+k,stages:[{q:"Хариу хэд вэ?",opts:[{v:n*k,l:String(n*k)}],ans:n*k}]};},
   mkColAdd:function(a,b){return {stages:[{q:"?",opts:[{v:a+b,l:String(a+b)}],ans:a+b}]};},
   mkColSub:function(a,b){return {stages:[{q:"?",opts:[{v:a-b,l:String(a-b)}],ans:a-b}]};},
   mkClock:function(hh,mm){return {stages:[{q:"Цаг",opts:[{v:hh+":00",l:hh+":00"}],ans:hh+":00",txt:true}]};},
   mkAdd4:function(a,b){return {stages:[{q:"?",opts:[{v:a+b,l:String(a+b)}],ans:a+b}]};},
   mkSub4:function(a,b){return {stages:[{q:"?",opts:[{v:a-b,l:String(a-b)}],ans:a-b}]};},
   mkMul:function(a,b){return {stages:[{q:"?",opts:[{v:a*b,l:String(a*b)}],ans:a*b}]};},
   mkFracPic:function(story,svg,ans){return {story:story,vis:svg,stages:[{q:"Аль бутархай вэ?",opts:[{v:"½",l:"½"},{v:"¼",l:"¼"}],ans:ans==="1/2"?"½":(ans==="3/4"?"¾":"¼")}]};},
   pieSvg:function(){return "<svg></svg>";},
   barSvg:function(){return "<svg></svg>";}
  },
  practice:function(){return function(){};}
 };
 var sandbox={
  window:{BN_HOST:host,speechSynthesis:null},
  location:{search:search},
  document:{},
  setTimeout:function(){}
 };
 sandbox.window.location=sandbox.location;
 vm.runInNewContext(place,sandbox);
 return sandbox.window.BN_PLACE;
}

var hidden=makeHost("",{paywall_enabled:false});
assert.strictEqual(hidden.visible(),false,"normal users do not see the test while the flag is off");
assert.strictEqual(hidden.entryButton(),null,"no home entry while hidden");

var preview=makeHost("?preview=test",{paywall_enabled:false});
assert.strictEqual(preview.visible(),true,"preview URL shows the test");
assert.ok(preview.entryButton(),"preview shows the entry button");

var launched=makeHost("",{placement_test_enabled:true});
assert.strictEqual(launched.visible(),true,"server flag turns the test on");

var expectN={1:12,2:12,3:15,4:18,5:18};
[1,2,3,4,5].forEach(function(g){
 var n=preview.bankSize(g);
 assert.strictEqual(n,expectN[g],"grade "+g+" question count");
 var skills=preview.skills[g];
 assert.ok(skills.length>=4,"grade "+g+" groups questions by skill");
 if(g>=3)assert.ok(skills.some(function(s){return s.id==="en"&&s.name==="Англи хэл";}),"grade "+g+" includes English");
 else assert.ok(!skills.some(function(s){return s.id==="en";}),"grade "+g+" has no English skill");
});
assert.ok(/enSpeak/.test(place)&&/fromEn\(3,"hello",0\)/.test(place),"English questions reuse the grade English bank and speech");
assert.ok(/enMenu\(3\)/.test(app)&&/enMenu\(4\)/.test(app)&&/enMenu\(5\)/.test(app),"English practice opens the existing English menu");

console.log("placement tests ok");
