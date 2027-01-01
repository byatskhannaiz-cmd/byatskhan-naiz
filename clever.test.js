"use strict";
var assert=require("assert");
var fs=require("fs");
var path=require("path");
var C=require("./clever.js");

var app=fs.readFileSync(path.join(__dirname,"app.js"),"utf8");
var clever=fs.readFileSync(path.join(__dirname,"clever.js"),"utf8");
var index=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
var sw=fs.readFileSync(path.join(__dirname,"sw.js"),"utf8");
var css=fs.readFileSync(path.join(__dirname,"styles.css"),"utf8");

assert.ok(/Бяцхан ухаантны сорил/.test(clever),"quiz title is present");
assert.ok(!/\bIQ\b/.test(clever.replace(/\/\*[\s\S]*?\*\//,"")),"quiz never calls the result IQ");
assert.ok(!/IQ/.test(clever.split("BN_HOST")[1]||""),"quiz screens never mention IQ");
assert.ok(/clever-entry/.test(app+clever),"home entry class exists");
assert.ok(/BN_CLEVER&&BN_CLEVER.entryButton/.test(app),"home screen shows the quiz button");
assert.ok(/BN_CLEVER&&BN_CLEVER.reportBlock/.test(app),"parent report can show the quiz result");
assert.ok(/addStars:addStars/.test(app),"quiz can award stars through the host");
assert.ok(/clever\.js\?v=20270101-owner2/.test(index),"index loads clever.js");
assert.ok(index.indexOf("app.js")<index.indexOf("clever.js"),"clever quiz loads after the app host");
assert.ok(/clever\.js/.test(sw),"service worker precaches the quiz");
assert.ok(/bn-20270101-owner2/.test(sw),"service worker cache was bumped");
assert.ok(/\.clever-vis\{/.test(css),"question pictures wrap on small screens");
assert.ok(/Хамт суръя!/.test(app),"grade menus keep the Хамт суръя spelling");
assert.ok(!/Хамт сурйа/.test(app+clever),"old misspelling is absent");
assert.ok(!/талстай/.test(clever),"cube question uses талтай, not талстай");
assert.ok(/Шоо хэдэн талтай вэ\?/.test(clever),"cube question asks how many sides");
assert.ok(!/Хамт сурья/.test(app+clever),"суръя spelling stays intact");

var names=/Болд|Дорж|Саран|Туяа|Бат |Дорлиг|Нэрээ|утасны дугаар/;
var total=0;
for(var g=1;g<=5;g++){
 var items=C.questionsFor(g);
 assert.strictEqual(items.length,10,"grade "+g+" has 10 tasks");
 var skills={};
 items.forEach(function(q,i){
  total++;
  var solved=C.solve(q.rule);
  assert.ok(solved!=null,"grade "+g+" task "+(i+1)+" can be solved from its rule");
  assert.strictEqual(String(q.ans),String(solved),"grade "+g+" task "+(i+1)+" answer matches the rule");
  assert.strictEqual(q.opts.length,4,"grade "+g+" task "+(i+1)+" has 4 options");
  var uniq={};
  q.opts.forEach(function(o){
   assert.ok(!uniq[o],"grade "+g+" task "+(i+1)+" options are unique");
   uniq[o]=1;
  });
  var hits=q.opts.filter(function(o){return String(o)===String(q.ans);});
  assert.strictEqual(hits.length,1,"grade "+g+" task "+(i+1)+" has exactly one correct option");
  assert.ok(!names.test(q.prompt+" "+q.opts.join(" ")+" "+q.vis),"grade "+g+" task "+(i+1)+" has no personal name");
  skills[q.skill]=(skills[q.skill]||0)+1;
 });
 ["logic","pattern","shape","attention","problem"].forEach(function(skill){
  assert.strictEqual(skills[skill],2,"grade "+g+" has 2 "+skill+" tasks");
 });
}
assert.strictEqual(total,50,"five grades times ten tasks");
assert.strictEqual(C.solve({type:"seq",seq:[3,6,12,24],kind:"double"}),"48");
assert.strictEqual(C.solve({type:"seq",seq:[1,2,3,4],kind:"arith"}),"5");
assert.strictEqual(C.solve({type:"seq",seq:[2,6,18,54],kind:"triple"}),"162");
assert.strictEqual(C.solve({type:"shortest",order:["хурга","ишиг","тугал"]}),"тугал");
assert.strictEqual(C.solve({type:"tallest",order:["унага","тугал","ишиг","хурга"]}),"унага");
assert.strictEqual(C.solve({type:"perimeterSquare",side:7}),"28");
assert.strictEqual(C.solve({type:"gridSquares",n:3}),"14");
assert.strictEqual(C.solve({type:"faces",shape:"шоо"}),"6");

for(var g2=1;g2<=5;g2++){
 var prompts={};
 C.questionsFor(g2).forEach(function(q){
  assert.ok(!prompts[q.prompt],"grade "+g2+" question prompt is unique: "+q.prompt);
  prompts[q.prompt]=1;
 });
}
assert.strictEqual(C.questionsFor(3)[0].ans,"тугал");
assert.strictEqual(C.questionsFor(4)[4].prompt,"Шоо хэдэн талтай вэ?");
assert.strictEqual(C.questionsFor(4)[5].ans,"28");
assert.strictEqual(C.questionsFor(5)[0].ans,"унага");
assert.strictEqual(C.questionsFor(5)[2].ans,"162");
assert.strictEqual(C.questionsFor(5)[5].ans,"14");

console.log("clever tests ok, questions verified:", total);
