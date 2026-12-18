"use strict";
var assert=require("assert");
var E=require("./expr.js");

function ev(op,a,b){
 if(op==="+") return a+b;
 if(op==="-") return a-b;
 if(op==="*") return a*b;
 if(op==="/"){
  if(!b||a%b!==0) throw new Error("bad division "+a+"/"+b);
  return a/b;
 }
 throw new Error("op "+op);
}
function inRange(n){return Number.isInteger(n)&&n>=0&&n<=100;}
function indepExpr(raw){
 if(raw.type==="parenR"||raw.type==="precR"){
  var mid=ev(raw.op2,raw.b,raw.c);
  return {mid:mid,ans:ev(raw.op1,raw.a,mid)};
 }
 var mid=ev(raw.op1,raw.a,raw.b);
 return {mid:mid,ans:ev(raw.op2,mid,raw.c)};
}
function indepEq(raw){
 if(raw.type==="x+a"||raw.type==="a+x") return raw.sum-raw.a;
 if(raw.type==="x-a") return raw.diff+raw.a;
 if(raw.type==="a-x") return raw.a-raw.diff;
 if(raw.type==="x*n"||raw.type==="n*x") return ev("/",raw.prod,raw.n);
 if(raw.type==="p/x") return ev("/",raw.prod,raw.quot);
 if(raw.type==="x/n") return raw.quot*raw.n;
 throw new Error("raw "+raw.type);
}
var SYM={"+":"+","-":"−","*":"×","/":"÷"};
var OPSYM={"+":"+","−":"-","×":"*","÷":"/"};
function parseWork(text){
 var done=text.match(/(\d+)\s*([+−×÷])\s*(\d+)\s*=\s*(\d+)\s*$/);
 if(done) return {a:+done[1],op:OPSYM[done[2]],b:+done[3],r:+done[4],ask:false};
 var ask=text.match(/(\d+)\s*([+−×÷])\s*(\d+)\s*=\s*\?\s*$/);
 if(ask) return {a:+ask[1],op:OPSYM[ask[2]],b:+ask[3],ask:true};
 var setup=text.match(/x\s*=\s*(\d+)\s*([+−×÷])\s*(\d+)\s*$/);
 if(setup) return {a:+setup[1],op:OPSYM[setup[2]],b:+setup[3],setup:true};
 return null;
}
function usesFact(p){
 var f=p.fact,ops=[];
 p.steps.forEach(function(st){
  if(st.calc) ops.push(st.calc);
  if(st.pending&&(st.pending.op==="*"||st.pending.op==="/")) ops.push(st.pending);
 });
 return ops.some(function(o){
  if(o.op==="*"&&((o.a===f.x&&o.b===f.y)||(o.a===f.y&&o.b===f.x))) return true;
  if(o.op==="/"&&((o.b===f.y&&o.a===f.x*f.y)||(o.b===f.x&&o.a===f.x*f.y))) return true;
  return false;
 });
}
function verify(p){
 var err=E.audit(p);
 assert.strictEqual(err,null,err+" :: "+p.key);
 var nums=[];
 p.chunks.forEach(function(c){var m=c.s.match(/\d+/g)||[]; m.forEach(function(n){nums.push(+n);});});
 p.steps.forEach(function(st){
  assert.ok(!E.spoils(st.t,p.answer), "spoiled "+st.t+" answer "+p.answer);
  var work=parseWork(st.t);
  if(st.calc){
   assert.ok(work&&!work.ask&&!work.setup, st.t);
   assert.strictEqual(ev(work.op,work.a,work.b),work.r);
   assert.strictEqual(work.r,st.calc.r);
   assert.notStrictEqual(work.r,p.answer);
   nums.push(work.a,work.b,work.r);
  }
  if(st.setup){
   assert.ok(work&&work.setup, st.t);
   assert.strictEqual(ev(work.op,work.a,work.b),p.answer);
   nums.push(work.a,work.b);
  }
  if(st.pending){
   assert.ok(work&&work.ask, st.t);
   assert.strictEqual(ev(work.op,work.a,work.b),p.answer);
   nums.push(work.a,work.b);
  }
 });
 nums.forEach(function(n){assert.ok(inRange(n), "number "+n);});
 assert.ok(inRange(p.answer));
 if(p.kind==="expr"){
  var got=indepExpr(p.raw);
  assert.strictEqual(got.ans,p.answer, p.key);
  assert.strictEqual(got.mid,p.steps[0].calc.r);
  assert.notStrictEqual(got.mid,got.ans);
  if(p.level===3){
   assert.ok(p.fact.x>=2&&p.fact.x<=9&&p.fact.y>=2&&p.fact.y<=9);
   assert.ok(usesFact(p), p.key);
  } else {
   p.steps.forEach(function(st){
    if(st.calc) assert.ok(st.calc.op==="+"||st.calc.op==="-");
    if(st.pending) assert.ok(st.pending.op==="+"||st.pending.op==="-");
   });
  }
 } else {
  assert.strictEqual(indepEq(p.raw),p.answer, p.key);
  assert.strictEqual(E.checkMath(p),p.check.total);
  var line=E.checkText(p);
  assert.ok(line.indexOf("✔ Шалгая:")===0, line);
  assert.ok(line.indexOf("Яг зөв!")>0, line);
  assert.ok(line.indexOf(String(p.answer))>=0, line);
  var shown=line.match(/(\d+)\s*([+−×÷])\s*(\d+)\s*=\s*(\d+)/);
  assert.ok(shown, line);
  assert.strictEqual(ev(OPSYM[shown[2]],+shown[1],+shown[3]),+shown[4]);
  if(p.level===3){
   var fac=p.raw.type==="x/n"?[p.raw.quot,p.raw.n]:p.raw.type==="p/x"?[p.answer,p.raw.quot]:[p.answer,p.raw.n];
   assert.ok(fac[0]>=2&&fac[0]<=9&&fac[1]>=2&&fac[1]<=9, p.key);
   assert.strictEqual(fac[0]*fac[1], p.raw.prod||p.answer);
  }
 }
}

var seen=0;
[1,2,3].forEach(function(level){
 E.exprFixed(level).forEach(function(p){verify(p); seen++;});
 E.eqFixed(level).forEach(function(p){verify(p); seen++;});
});

for(var s=1;s<=250;s++){
 [1,2,3].forEach(function(level){
  verify(E.makeExpr(level,E.makeRng(s*10+level)));
  verify(E.makeEq(level,E.makeRng(s*17+level+3)));
  seen+=2;
 });
}

[1,2,3].forEach(function(level){
 ["expr","eq"].forEach(function(kind){
  var round=E.roundProblems(kind,level,E.makeRng(1000+level+(kind==="eq"?9:0)),6);
  assert.strictEqual(round.length,6);
  var keys={};
  round.forEach(function(p){assert.ok(!keys[p.key]); keys[p.key]=1; verify(p); seen++;});
 });
});

for(var ans=0;ans<=100;ans++){
 var opts=E.choiceOpts(ans,E.makeRng(ans+9));
 assert.strictEqual(opts.length,4, "opts "+ans);
 var u={};
 opts.forEach(function(n){assert.ok(inRange(n)); assert.ok(!u[n]); u[n]=1;});
 assert.ok(u[ans]);
}

function findExpr(level,pred){
 return E.exprFixed(level).filter(pred)[0];
}
var ex1=findExpr(1,function(p){return p.raw.a===35&&p.raw.b===18;});
assert.strictEqual(ex1.answer,41);
assert.strictEqual(ex1.steps[0].t,"1-р алхам: 35 + 18 = 53");
assert.strictEqual(ex1.steps[1].t,"2-р алхам: 53 − 12 = ?");
assert.ok(ex1.chunks.some(function(c){return c.hot&&c.s==="35 + 18";}));

var ex1b=findExpr(1,function(p){return p.raw.a===60;});
assert.strictEqual(ex1b.answer,51);
assert.strictEqual(ex1b.steps[0].t,"1-р алхам: 60 − 24 = 36");
assert.strictEqual(ex1b.steps[1].t,"2-р алхам: 36 + 15 = ?");

var ex1c=findExpr(1,function(p){return p.raw.a===28&&p.raw.c===9;});
assert.strictEqual(ex1c.answer,51);
assert.strictEqual(ex1c.steps[0].t,"1-р алхам: 28 + 14 = 42");
assert.strictEqual(ex1c.steps[1].t,"2-р алхам: 42 + 9 = ?");

var ex2=findExpr(2,function(p){return p.raw.a===50;});
assert.strictEqual(ex2.answer,20);
assert.strictEqual(ex2.steps[0].t,"1-р алхам: 14 + 16 = 30");
assert.strictEqual(ex2.steps[1].t,"2-р алхам: 50 − 30 = ?");
assert.ok(ex2.chunks.some(function(c){return c.hot&&c.s==="(14 + 16)";}));

var ex2b=findExpr(2,function(p){return p.raw.a===42;});
assert.strictEqual(ex2b.answer,33);
assert.strictEqual(ex2b.steps[0].t,"1-р алхам: 42 − 18 = 24");
assert.strictEqual(ex2b.steps[1].t,"2-р алхам: 24 + 9 = ?");

var ex2c=findExpr(2,function(p){return p.raw.a===75;});
assert.strictEqual(ex2c.answer,57);
assert.strictEqual(ex2c.steps[0].t,"1-р алхам: 30 − 12 = 18");
assert.strictEqual(ex2c.steps[1].t,"2-р алхам: 75 − 18 = ?");

var ex3=findExpr(3,function(p){return p.raw.a===24&&p.raw.op2==="*";});
assert.strictEqual(ex3.answer,39);
assert.strictEqual(ex3.steps[0].t,"1-р алхам: 3 × 5 = 15");
assert.strictEqual(ex3.steps[1].t,"2-р алхам: 24 + 15 = ?");
assert.ok(ex3.chunks.some(function(c){return c.hot&&c.s==="3 × 5";}));

var ex3b=findExpr(3,function(p){return p.raw.a===40;});
assert.strictEqual(ex3b.answer,34);
assert.strictEqual(ex3b.steps[0].t,"1-р алхам: 18 ÷ 3 = 6");
assert.strictEqual(ex3b.steps[1].t,"2-р алхам: 40 − 6 = ?");

var ex3c=findExpr(3,function(p){return p.raw.a===12&&p.raw.op2==="/";});
assert.strictEqual(ex3c.answer,5);
assert.strictEqual(ex3c.steps[0].t,"1-р алхам: 12 + 8 = 20");
assert.strictEqual(ex3c.steps[1].t,"2-р алхам: 20 ÷ 4 = ?");

var ex3d=findExpr(3,function(p){return p.raw.a===6&&p.raw.op1==="*";});
assert.strictEqual(ex3d.answer,15);
assert.strictEqual(ex3d.steps[0].t,"1-р алхам: 6 × 4 = 24");
assert.strictEqual(ex3d.steps[1].t,"2-р алхам: 24 − 9 = ?");

function findEq(level,type){return E.eqFixed(level).filter(function(p){return p.raw.type===type;})[0];}
var q;
q=findEq(1,"x+a"); assert.strictEqual(q.answer,27);
assert.ok(q.steps[0].t.indexOf(E.RULE_ADD)>=0);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 42 − 15");
assert.strictEqual(q.steps[2].t,"3-р алхам: 42 − 15 = ?");
assert.strictEqual(E.checkText(q),"✔ Шалгая: 27 + 15 = 42 — Яг зөв!");

q=findEq(1,"a+x"); assert.strictEqual(q.answer,37);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 65 − 28");
assert.strictEqual(E.checkText(q),"✔ Шалгая: 28 + 37 = 65 — Яг зөв!");

q=findEq(2,"x-a"); assert.strictEqual(q.answer,37);
assert.ok(q.steps[0].t.indexOf(E.RULE_MINUEND)>=0);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 25 + 12");
assert.strictEqual(q.steps[2].t,"3-р алхам: 25 + 12 = ?");
assert.strictEqual(E.checkText(q),"✔ Шалгая: 37 − 12 = 25 — Яг зөв!");

q=findEq(2,"a-x"); assert.strictEqual(q.answer,32);
assert.ok(q.steps[0].t.indexOf(E.RULE_SUB)>=0);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 50 − 18");
assert.strictEqual(E.checkText(q),"✔ Шалгая: 50 − 32 = 18 — Яг зөв!");

q=findEq(3,"x*n"); assert.strictEqual(q.answer,6);
assert.ok(q.steps[0].t.indexOf(E.RULE_FACTOR)>=0);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 24 ÷ 4");
assert.strictEqual(q.steps[2].t,"3-р алхам: 24 ÷ 4 = ?");
assert.strictEqual(E.checkText(q),"✔ Шалгая: 6 × 4 = 24 — Яг зөв!");

q=findEq(3,"n*x"); assert.strictEqual(q.answer,6);
assert.strictEqual(E.checkText(q),"✔ Шалгая: 4 × 6 = 24 — Яг зөв!");

q=findEq(3,"p/x"); assert.strictEqual(q.answer,6);
assert.ok(q.steps[0].t.indexOf(E.RULE_DIVISOR)>=0);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 36 ÷ 6");
assert.strictEqual(q.steps[2].t,"3-р алхам: 36 ÷ 6 = ?");
assert.ok(!/x\s*=\s*6\s*$/.test(q.steps[1].t));
assert.strictEqual(E.checkText(q),"✔ Шалгая: 36 ÷ 6 = 6 — Яг зөв!");

q=findEq(3,"x/n"); assert.strictEqual(q.answer,35);
assert.ok(q.steps[0].t.indexOf(E.RULE_DIVIDEND)>=0);
assert.strictEqual(q.steps[1].t,"2-р алхам: x = 7 × 5");
assert.strictEqual(q.steps[2].t,"3-р алхам: 7 × 5 = ?");
assert.strictEqual(E.checkText(q),"✔ Шалгая: 35 ÷ 5 = 7 — Яг зөв!");

var meta=E.meta("expr",3);
assert.ok(meta.rules[0].text.indexOf("Хаалтан доторхийг эхэлж бодно")>=0);
assert.ok(meta.rules[1].text.indexOf("үржүүлэх ×, хуваах ÷")>=0);
assert.ok(meta.rules[2].text.indexOf("нэмэх +, хасах −")>=0);
assert.ok(meta.rules.every(function(r){return r.on;}));
assert.ok(E.meta("expr",1).rules[2].on);
assert.ok(!E.meta("expr",1).rules[0].on);
var eq2=E.meta("eq",2,q=findEq(2,"a-x"));
assert.strictEqual(eq2.rules.filter(function(r){return r.on;})[0].id,"sub");

console.log("expr.test.js ok, problems verified: "+seen);
