/* Grade 2 arithmetic expressions and equations.
   Every problem keeps intermediates and the final result in 0..100,
   never negative, and uses exact 2–9 facts for × and ÷.
   Hint steps show the next operation but not the final number. */
(function(root){
"use strict";

function apply(op,a,b){
 if(op==="+") return a+b;
 if(op==="-") return a-b;
 if(op==="*") return a*b;
 if(op==="/"){if(!b||a%b!==0) return null; return a/b;}
 return null;
}
function ok(n){return typeof n==="number"&&isFinite(n)&&Math.floor(n)===n&&n>=0&&n<=100;}
function sym(op){return op==="+"?"+":op==="-"?"−":op==="*"?"×":"÷";}
function irand(rnd,lo,hi){return lo+Math.floor(rnd()*(hi-lo+1));}
function spoils(text,answer){
 var n=String(answer);
 if(new RegExp("=\\s*"+n+"(?!\\d)\\s*$").test(text)) return true;
 if(new RegExp("x\\s*=\\s*"+n+"(?!\\d)\\s*$").test(text)) return true;
 return false;
}
function makeRng(seed){
 var s=seed>>>0;
 return function(){
  s=(s+0x6D2B79F5)>>>0;
  var t=Math.imul(s^(s>>>15),1|s);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
function shuffle(a,rnd){
 var b=a.slice(),i,j,t;
 for(i=b.length-1;i>0;i--){j=Math.floor(rnd()*(i+1));t=b[i];b[i]=b[j];b[j]=t;}
 return b;
}

var RULE_EXPR=[
 {id:"paren",cls:"er-paren",text:"1️⃣ Хаалтан доторхийг эхэлж бодно ( )"},
 {id:"mul",cls:"er-mul",text:"2️⃣ Дараа нь үржүүлэх ×, хуваах ÷"},
 {id:"add",cls:"er-add",text:"3️⃣ Сүүлд нь нэмэх +, хасах − (зүүнээс баруун тийш)"}
];
var EXPR_ON={1:{add:1},2:{paren:1,add:1},3:{paren:1,mul:1,add:1}};
var EXPR_NOTE={
 1:"Энэ түвшинд зөвхөн нэмэх, хасах байна. Зүүн талаас эхлээд нэг нэгээр нь бод.",
 2:"Эхлээд шарласан хаалтан доторхыг бод. Дараа нь гадна талыг.",
 3:"Эхлээд хаалт, дараа нь × ба ÷, сүүлд нь + ба −. Шарласан хэсгээс эхэл!"
};
var EXPR_TITLE={
 1:"1-р түвшин — Нэмэх, хасах холимог",
 2:"2-р түвшин — Хаалттай илэрхийлэл",
 3:"3-р түвшин — Үржүүлэх, хуваахтай илэрхийлэл"
};
var EQ_NOTE={
 1:"x бол мэдэгдэхгүй тоо. Хоёр тал тэнцүү. Нэмэгдэхүүнийг олохдоо хасна.",
 2:"x хаана байгааг хар. Хасагдагч уу, хасагч уу? Дүрмээ уншаад x = гэж бич.",
 3:"2–9 хүрдээ санаарай. Эхлээд x = гэж бичээд, дараа нь бод."
};
var EQ_TITLE={
 1:"1-р түвшин — Нэмэх тэгшитгэл",
 2:"2-р түвшин — Хасах тэгшитгэл",
 3:"3-р түвшин — Үржүүлэх, хуваах тэгшитгэл"
};
var RULE_ADD="Мэдэгдэхгүй нэмэгдэхүүнийг олохдоо нийлбэрээс мэдэгдэж байгаа нэмэгдэхүүнийг хасна.";
var RULE_MINUEND="Хасагдагчийг олохдоо ялгавар дээр хасагчийг нэмнэ.";
var RULE_SUB="Хасагчийг олохдоо хасагдагчаас ялгаврыг хасна.";
var RULE_FACTOR="Мэдэгдэхгүй үржигдэхүүнийг олохдоо үржвэрийг нөгөө үржигдэхүүнд хуваана.";
var RULE_DIVISOR="Хуваагчийг олохдоо хуваагдагчийг ноогдворт хуваана.";
var RULE_DIVIDEND="Хуваагдагчийг олохдоо ноогдвор дээр хуваагчийг үржүүлнэ.";

function pairOk(x,y){return x>=2&&x<=9&&y>=2&&y<=9;}
function factOf(type,op1,op2,a,b,c,mid,ans){
 if(type==="precR"){
  if(op2==="*"&&pairOk(b,c)&&b*c===mid) return {x:b,y:c};
  if(op2==="/"&&pairOk(mid,c)&&mid*c===b) return {x:mid,y:c};
 }
 if(type==="precL"){
  if(op1==="*"&&pairOk(a,b)&&a*b===mid) return {x:a,y:b};
  if(op1==="/"&&pairOk(mid,b)&&mid*b===a) return {x:mid,y:b};
 }
 if(type==="parenMul"){
  if(op2==="*"&&pairOk(mid,c)&&mid*c===ans) return {x:mid,y:c};
  if(op2==="/"&&pairOk(ans,c)&&ans*c===mid) return {x:ans,y:c};
 }
 return null;
}
function shown(a,op,b){return a+" "+sym(op)+" "+b;}
function stepDone(n,a,op,b,r){return n+"-р алхам: "+shown(a,op,b)+" = "+r;}
function stepAsk(n,a,op,b){return n+"-р алхам: "+shown(a,op,b)+" = ?";}

function chunksFor(type,a,op1,b,op2,c){
 if(type==="lr"||type==="precL") return [{s:shown(a,op1,b),hot:true},{s:" "+sym(op2)+" "+c+" = ?",hot:false}];
 if(type==="parenL") return [{s:"("+shown(a,op1,b)+")",hot:true},{s:" "+sym(op2)+" "+c+" = ?",hot:false}];
 if(type==="parenR") return [{s:a+" "+sym(op1)+" ",hot:false},{s:"("+shown(b,op2,c)+")",hot:true},{s:" = ?",hot:false}];
 if(type==="precR") return [{s:a+" "+sym(op1)+" ",hot:false},{s:shown(b,op2,c),hot:true},{s:" = ?",hot:false}];
 if(type==="parenMul") return [{s:"("+shown(a,op1,b)+")",hot:true},{s:" "+sym(op2)+" "+c+" = ?",hot:false}];
 return null;
}
function chunksNext(type,a,op1,mid,op2,c){
 if(type==="parenR"||type==="precR") return [{s:shown(a,op1,mid),hot:true},{s:" = ?",hot:false}];
 return [{s:shown(mid,op2,c),hot:true},{s:" = ?",hot:false}];
}

function chainProblem(level,type,a,op1,b,op2,c){
 var mid,ans,firstOp,firstA,firstB,secondOp,secondA,secondB;
 if(type==="parenR"||type==="precR"){
  firstOp=op2; firstA=b; firstB=c;
  mid=apply(op2,b,c);
  secondOp=op1; secondA=a; secondB=mid;
  ans=mid===null?null:apply(op1,a,mid);
 } else {
  firstOp=op1; firstA=a; firstB=b;
  mid=apply(op1,a,b);
  secondOp=op2; secondA=mid; secondB=c;
  ans=mid===null?null:apply(op2,mid,c);
 }
 if(!ok(a)||!ok(b)||!ok(c)||!ok(mid)||!ok(ans)) return null;
 if(mid===ans) return null;
 if(a===0||b===0||c===0) return null;
 var chunks=chunksFor(type,a,op1,b,op2,c);
 var next=chunksNext(type,a,op1,mid,op2,c);
 if(!chunks||!next) return null;
 var steps=[
  {t:stepDone(1,firstA,firstOp,firstB,mid),calc:{op:firstOp,a:firstA,b:firstB,r:mid},chunks:next},
  {t:stepAsk(2,secondA,secondOp,secondB),pending:{op:secondOp,a:secondA,b:secondB},chunks:next}
 ];
 if(spoils(steps[0].t,ans)||spoils(steps[1].t,ans)) return null;
 var fact=null;
 if(level===3){
  fact=factOf(type,op1,op2,a,b,c,mid,ans);
  if(!fact) return null;
 }
 var p={kind:"expr",level:level,raw:{type:type,a:a,op1:op1,b:b,op2:op2,c:c},answer:ans,chunks:chunks,steps:steps,fact:fact};
 p.key=chunks.map(function(x){return x.s;}).join("");
 return p;
}

function exprFixed(level){
 var rows;
 if(level===1) rows=[
  ["lr",35,"+",18,"-",12],
  ["lr",60,"-",24,"+",15],
  ["lr",28,"+",14,"+",9]
 ];
 else if(level===2) rows=[
  ["parenR",50,"-",14,"+",16],
  ["parenL",42,"-",18,"+",9],
  ["parenR",75,"-",30,"-",12]
 ];
 else rows=[
  ["precR",24,"+",3,"*",5],
  ["precR",40,"-",18,"/",3],
  ["parenMul",12,"+",8,"/",4],
  ["precL",6,"*",4,"-",9]
 ];
 return rows.map(function(r){
  var p=chainProblem(level,r[0],r[1],r[2],r[3],r[4],r[5]);
  if(!p) throw new Error("fixed expr failed "+r.join(" "));
  return p;
 });
}

function pickFact(rnd){
 var x=irand(rnd,2,9), y=irand(rnd,2,9);
 return {x:x,y:y,p:x*y};
}
function buildLr(ops){
 return function(rnd){
  var op1=ops[0], op2=ops[1], a,b,c,guard=0,p;
  while(guard++<40){
   if(op1==="+"&&op2==="-"){
    a=irand(rnd,10,70); b=irand(rnd,4,30); if(a+b>100) continue; c=irand(rnd,1,a+b-1);
   } else if(op1==="-"&&op2==="+"){
    a=irand(rnd,20,80); b=irand(rnd,4,a-1); c=irand(rnd,1,100-(a-b));
   } else if(op1==="+"&&op2==="+"){
    a=irand(rnd,6,40); b=irand(rnd,4,30); if(a+b>90) continue; c=irand(rnd,1,100-a-b);
   } else {
    a=irand(rnd,30,90); b=irand(rnd,4,a-4); c=irand(rnd,1,a-b);
   }
   p=chainProblem(1,"lr",a,op1,b,op2,c);
   if(p && p.answer!==a && p.answer!==b && p.answer!==c) return p;
  }
  return null;
 };
}
function buildParen(type,op1,op2){
 return function(rnd){
  var guard=0,a,b,c,p,inner;
  while(guard++<40){
   if(type==="parenR"&&op1==="-"&&op2==="+"){
    b=irand(rnd,4,40); c=irand(rnd,4,40); inner=b+c; if(inner>80) continue; a=irand(rnd,inner,100);
   } else if(type==="parenL"&&op1==="-"&&op2==="+"){
    a=irand(rnd,15,70); b=irand(rnd,4,a-1); c=irand(rnd,1,100-(a-b));
   } else if(type==="parenR"&&op1==="-"&&op2==="-"){
    b=irand(rnd,12,50); c=irand(rnd,4,b-1); inner=b-c; a=irand(rnd,inner,100);
   } else if(type==="parenL"&&op1==="+"&&op2==="-"){
    a=irand(rnd,6,40); b=irand(rnd,4,40); if(a+b>90) continue; c=irand(rnd,1,a+b-1);
   } else if(type==="parenR"&&op1==="+"&&op2==="-"){
    b=irand(rnd,10,40); c=irand(rnd,1,b-1); a=irand(rnd,1,100-(b-c));
   } else {
    a=irand(rnd,6,30); b=irand(rnd,4,30); if(a+b>80) continue; c=irand(rnd,1,100-a-b);
   }
   p=chainProblem(2,type,a,op1,b,op2,c);
   if(p && p.answer!==a && p.answer!==b && p.answer!==c) return p;
  }
  return null;
 };
}
function buildPrecR(sign,mulOp){
 return function(rnd){
  var guard=0,f,a,p;
  while(guard++<40){
   f=pickFact(rnd);
   if(mulOp==="*"&&sign==="+"){a=irand(rnd,1,100-f.p);}
   else if(mulOp==="*"&&sign==="-"){if(f.p>99) continue; a=irand(rnd,f.p,100);}
   else if(mulOp==="/"&&sign==="+"){a=irand(rnd,1,100-f.x);}
   else {if(f.x>99) continue; a=irand(rnd,f.x,100);}
   if(mulOp==="*") p=chainProblem(3,"precR",a,sign,f.x,"*",f.y);
   else p=chainProblem(3,"precR",a,sign,f.p,"/",f.y);
   if(p && p.answer!==a) return p;
  }
  return null;
 };
}
function buildPrecL(mulOp,sign){
 return function(rnd){
  var guard=0,f,c,p;
  while(guard++<40){
   f=pickFact(rnd);
   if(mulOp==="*"&&sign==="+"){c=irand(rnd,1,100-f.p); p=chainProblem(3,"precL",f.x,"*",f.y,"+",c);}
   else if(mulOp==="*"&&sign==="-"){c=irand(rnd,1,f.p); p=chainProblem(3,"precL",f.x,"*",f.y,"-",c);}
   else if(mulOp==="/"&&sign==="+"){c=irand(rnd,1,100-f.x); p=chainProblem(3,"precL",f.p,"/",f.y,"+",c);}
   else {c=irand(rnd,1,f.x); p=chainProblem(3,"precL",f.p,"/",f.y,"-",c);}
   if(p && p.answer!==c) return p;
  }
  return null;
 };
}
function buildParenMul(sign,outer){
 return function(rnd){
  var guard=0,f,s,a,b,p;
  while(guard++<50){
   f=pickFact(rnd);
   s=outer==="*"?f.x:f.p;
   if(sign==="+"){
    if(s<4||s>40) continue;
    a=irand(rnd,1,s-1); b=s-a;
    p=chainProblem(3,"parenMul",a,"+",b,outer,outer==="*"?f.y:f.y);
   } else {
    if(s<2||s>40) continue;
    b=irand(rnd,1,30); a=s+b; if(a>100) continue;
    p=chainProblem(3,"parenMul",a,"-",b,outer,f.y);
   }
   if(p) return p;
  }
  return null;
 };
}

var EXPR_BUILDERS={
 1:[buildLr(["+","-"]),buildLr(["-","+"]),buildLr(["+","+"]),buildLr(["-","-"])],
 2:[
   buildParen("parenR","-","+"),
   buildParen("parenL","-","+"),
   buildParen("parenR","-","-"),
   buildParen("parenL","+","-"),
   buildParen("parenR","+","-"),
   buildParen("parenL","+","+")
  ],
 3:[
   buildPrecR("+","*"),buildPrecR("-","*"),buildPrecR("+","/"),buildPrecR("-","/"),
   buildPrecL("*","+"),buildPrecL("*","-"),buildPrecL("/","+"),buildPrecL("/","-"),
   buildParenMul("+","/"),buildParenMul("-","/"),buildParenMul("+","*"),buildParenMul("-","*")
  ]
};

function tryBuild(builders,rnd){
 var order=shuffle(builders,rnd),i,p;
 for(i=0;i<order.length;i++){p=order[i](rnd); if(p) return p;}
 return null;
}
function makeExpr(level,rnd){
 var p=tryBuild(EXPR_BUILDERS[level],rnd);
 return p||exprFixed(level)[0];
}

function eqChunks(parts){
 return parts.map(function(part,i){return {s:part.s,hot:!!part.hot};});
}
function eqProblem(level,raw,ruleId,ruleText,chunks,setupOp,setupA,setupB,check){
 var ans=apply(setupOp,setupA,setupB);
 if(!ok(ans)) return null;
 if(!ok(setupA)||!ok(setupB)) return null;
 var setup=shown(setupA,setupOp,setupB);
 var steps=[
  {t:"1-р алхам: "+ruleText,chunks:chunks},
  {t:"2-р алхам: x = "+setup,setup:{op:setupOp,a:setupA,b:setupB},chunks:[{s:"x = ",hot:false},{s:setup,hot:true}]},
  {t:"3-р алхам: "+setup+" = ?",pending:{op:setupOp,a:setupA,b:setupB},chunks:[{s:setup,hot:true},{s:" = ?",hot:false}]}
 ];
 if(spoils(steps[0].t,ans)||spoils(steps[1].t,ans)||spoils(steps[2].t,ans)) return null;
 var p={kind:"eq",level:level,raw:raw,ruleId:ruleId,answer:ans,chunks:chunks,steps:steps,check:check};
 p.key=chunks.map(function(x){return x.s;}).join("");
 return p;
}
function eqFixed(level){
 var list=[];
 function push(p){if(!p) throw new Error("fixed eq failed "+level); list.push(p);}
 if(level===1){
  push(eqProblem(1,{type:"x+a",a:15,sum:42},"add",RULE_ADD,eqChunks([{s:"x",hot:true},{s:" + 15 = 42",hot:false}]),"-",42,15,{op:"+",left:"x",right:15,total:42}));
  push(eqProblem(1,{type:"a+x",a:28,sum:65},"add",RULE_ADD,eqChunks([{s:"28 + ",hot:false},{s:"x",hot:true},{s:" = 65",hot:false}]),"-",65,28,{op:"+",left:28,right:"x",total:65}));
 } else if(level===2){
  push(eqProblem(2,{type:"x-a",a:12,diff:25},"minuend",RULE_MINUEND,eqChunks([{s:"x",hot:true},{s:" − 12 = 25",hot:false}]),"+",25,12,{op:"-",left:"x",right:12,total:25}));
  push(eqProblem(2,{type:"a-x",a:50,diff:18},"sub",RULE_SUB,eqChunks([{s:"50 − ",hot:false},{s:"x",hot:true},{s:" = 18",hot:false}]),"-",50,18,{op:"-",left:50,right:"x",total:18}));
 } else {
  push(eqProblem(3,{type:"x*n",n:4,prod:24},"factor",RULE_FACTOR,eqChunks([{s:"x",hot:true},{s:" × 4 = 24",hot:false}]),"/",24,4,{op:"*",left:"x",right:4,total:24}));
  push(eqProblem(3,{type:"n*x",n:4,prod:24},"factor",RULE_FACTOR,eqChunks([{s:"4 × ",hot:false},{s:"x",hot:true},{s:" = 24",hot:false}]),"/",24,4,{op:"*",left:4,right:"x",total:24}));
  push(eqProblem(3,{type:"p/x",prod:36,quot:6},"divisor",RULE_DIVISOR,eqChunks([{s:"36 ÷ ",hot:false},{s:"x",hot:true},{s:" = 6",hot:false}]),"/",36,6,{op:"/",left:36,right:"x",total:6}));
  push(eqProblem(3,{type:"x/n",n:5,quot:7},"dividend",RULE_DIVIDEND,eqChunks([{s:"x",hot:true},{s:" ÷ 5 = 7",hot:false}]),"*",7,5,{op:"/",left:"x",right:5,total:7}));
 }
 return list;
}

function buildEq(level,rnd){
 var guard=0,a,x,sum,diff,n,q,prod,p;
 while(guard++<50){
  if(level===1){
   a=irand(rnd,2,60); x=irand(rnd,2,100-a); if(x===a) continue; sum=a+x;
   if(rnd()<0.5) p=eqProblem(1,{type:"x+a",a:a,sum:sum},"add",RULE_ADD,eqChunks([{s:"x",hot:true},{s:" + "+a+" = "+sum,hot:false}]),"-",sum,a,{op:"+",left:"x",right:a,total:sum});
   else p=eqProblem(1,{type:"a+x",a:a,sum:sum},"add",RULE_ADD,eqChunks([{s:a+" + ",hot:false},{s:"x",hot:true},{s:" = "+sum,hot:false}]),"-",sum,a,{op:"+",left:a,right:"x",total:sum});
  } else if(level===2){
   if(rnd()<0.5){
    a=irand(rnd,2,40); diff=irand(rnd,2,100-a); x=diff+a; if(x===a||x===diff) continue;
    p=eqProblem(2,{type:"x-a",a:a,diff:diff},"minuend",RULE_MINUEND,eqChunks([{s:"x",hot:true},{s:" − "+a+" = "+diff,hot:false}]),"+",diff,a,{op:"-",left:"x",right:a,total:diff});
   } else {
    a=irand(rnd,10,100); x=irand(rnd,2,a-1); diff=a-x; if(x===a||x===diff||diff===0) continue;
    p=eqProblem(2,{type:"a-x",a:a,diff:diff},"sub",RULE_SUB,eqChunks([{s:a+" − ",hot:false},{s:"x",hot:true},{s:" = "+diff,hot:false}]),"-",a,diff,{op:"-",left:a,right:"x",total:diff});
   }
  } else {
   n=irand(rnd,2,9); q=irand(rnd,2,9); prod=n*q; x=q;
   var roll=rnd();
   if(roll<0.25) p=eqProblem(3,{type:"x*n",n:n,prod:prod},"factor",RULE_FACTOR,eqChunks([{s:"x",hot:true},{s:" × "+n+" = "+prod,hot:false}]),"/",prod,n,{op:"*",left:"x",right:n,total:prod});
   else if(roll<0.5) p=eqProblem(3,{type:"n*x",n:n,prod:prod},"factor",RULE_FACTOR,eqChunks([{s:n+" × ",hot:false},{s:"x",hot:true},{s:" = "+prod,hot:false}]),"/",prod,n,{op:"*",left:n,right:"x",total:prod});
   else if(roll<0.75) p=eqProblem(3,{type:"p/x",prod:prod,quot:n},"divisor",RULE_DIVISOR,eqChunks([{s:prod+" ÷ ",hot:false},{s:"x",hot:true},{s:" = "+n,hot:false}]),"/",prod,n,{op:"/",left:prod,right:"x",total:n});
   else p=eqProblem(3,{type:"x/n",n:n,quot:q},"dividend",RULE_DIVIDEND,eqChunks([{s:"x",hot:true},{s:" ÷ "+n+" = "+q,hot:false}]),"*",q,n,{op:"/",left:"x",right:n,total:q});
  }
  if(p) return p;
 }
 return null;
}
function makeEq(level,rnd){
 return buildEq(level,rnd)||eqFixed(level)[0];
}

function checkText(p){
 var c=p.check,x=p.answer;
 var L=c.left==="x"?x:c.left, R=c.right==="x"?x:c.right;
 return "✔ Шалгая: "+shown(L,c.op,R)+" = "+c.total+" — Яг зөв!";
}
function checkMath(p){
 var c=p.check,x=p.answer;
 var L=c.left==="x"?x:c.left, R=c.right==="x"?x:c.right;
 return apply(c.op,L,R);
}

function choiceOpts(ans,rnd){
 var used={},picks=[],deltas=[1,-1,2,-2,10,-10,5,-5,3,-3,4,-4,20,-20,6,-6,7,-7,8,-8,9,-9,11,-11,15,-15];
 used[ans]=1;
 deltas=shuffle(deltas,rnd);
 var k,n,step;
 for(k=0;k<deltas.length&&picks.length<3;k++){
  n=ans+deltas[k];
  if(n>=0&&n<=100&&!used[n]){used[n]=1;picks.push(n);}
 }
 step=1;
 while(picks.length<3&&step<=100){
  [ans+step,ans-step].forEach(function(v){
   if(picks.length<3&&v>=0&&v<=100&&!used[v]){used[v]=1;picks.push(v);}
  });
  step++;
 }
 return shuffle([ans].concat(picks.slice(0,3)),rnd);
}

function roundProblems(kind,level,rnd,n){
 n=n||6;
 var fixed=(kind==="expr"?exprFixed(level):eqFixed(level)).slice();
 fixed=shuffle(fixed,rnd);
 var out=[],seen={},i,p,guard=0;
 function add(item){
  if(!item||seen[item.key]) return;
  seen[item.key]=1; out.push(item);
 }
 for(i=0;i<fixed.length&&out.length<Math.min(2,n);i++) add(fixed[i]);
 while(out.length<n&&guard++<80){
  p=kind==="expr"?makeExpr(level,rnd):makeEq(level,rnd);
  add(p);
 }
 for(i=0;i<fixed.length&&out.length<n;i++) add(fixed[i]);
 return shuffle(out,rnd);
}

function meta(kind,level,problem){
 var title,note,rules,icon,color,ask;
 if(kind==="expr"){
  title=EXPR_TITLE[level]; note=EXPR_NOTE[level]; icon="🧮"; ask="Хариу хэд вэ?";
  color=level===1?"blue":level===2?"purple":"orange";
  rules=RULE_EXPR.map(function(r){return {id:r.id,cls:r.cls,text:r.text,on:!!EXPR_ON[level][r.id]};});
 } else {
  title=EQ_TITLE[level]; note=EQ_NOTE[level]; icon="⚖️"; ask="x хэд вэ?";
  color=level===1?"blue":level===2?"pink":"green";
  var src=level===1?[{id:"add",cls:"er-add",text:"1️⃣ "+RULE_ADD}]
   :level===2?[{id:"minuend",cls:"er-add",text:"1️⃣ "+RULE_MINUEND},{id:"sub",cls:"er-sub",text:"2️⃣ "+RULE_SUB}]
   :[{id:"factor",cls:"er-mul",text:"1️⃣ "+RULE_FACTOR},{id:"divisor",cls:"er-sub",text:"2️⃣ "+RULE_DIVISOR},{id:"dividend",cls:"er-add",text:"3️⃣ "+RULE_DIVIDEND}];
  rules=src.map(function(r){return {id:r.id,cls:r.cls,text:r.text,on:problem?r.id===problem.ruleId:true};});
 }
 return {title:title,note:note,icon:icon,color:color,ask:ask,rules:rules};
}
function badgeKey(kind,level){return (kind==="expr"?"ex":"eq")+level;}
function menuBadge(kind,read){
 var s=0,i; for(i=1;i<=3;i++) s+=read(badgeKey(kind,i))||0;
 return "⭐ "+s+" / 18";
}

function audit(p){
 if(!p||(p.kind!=="expr"&&p.kind!=="eq")) return "kind";
 if(p.level<1||p.level>3) return "level";
 if(!ok(p.answer)) return "answer range";
 if(!p.chunks||!p.chunks.some(function(c){return c.hot;})) return "highlight";
 if(!p.steps||p.steps.length<2) return "steps";
 var i,st,last=p.steps[p.steps.length-1];
 for(i=0;i<p.steps.length;i++){
  st=p.steps[i];
  if(spoils(st.t,p.answer)) return "spoils: "+st.t;
  if(st.calc){
   if(apply(st.calc.op,st.calc.a,st.calc.b)!==st.calc.r) return "calc";
   if(!ok(st.calc.r)||st.calc.r===p.answer) return "calc range";
   if(st.t.indexOf("= "+st.calc.r)===-1) return "calc text";
  }
  if(st.setup){
   if(apply(st.setup.op,st.setup.a,st.setup.b)!==p.answer) return "setup";
   if(st.t.indexOf("x = "+shown(st.setup.a,st.setup.op,st.setup.b))===-1) return "setup text";
  }
 }
 if(!last.pending) return "pending";
 if(apply(last.pending.op,last.pending.a,last.pending.b)!==p.answer) return "pending math";
 if(last.t.indexOf("= ?")===-1) return "pending text";
 if(p.kind==="eq"){
  if(checkMath(p)!==p.check.total) return "check";
  if(p.check.total!==p.answer&&p.check.left!=="x"&&p.check.right!=="x") return "check total";
  if(checkMath(p)!==(p.raw.type==="p/x"?p.raw.quot:p.check.total)) return "check eval";
  if(checkMath(p)!==p.check.total) return "check";
 }
 if(p.kind==="expr"&&p.level===3&&(!p.fact||!pairOk(p.fact.x,p.fact.y))) return "fact";
 return null;
}

var api={
 apply:apply,ok:ok,sym:sym,spoils:spoils,makeRng:makeRng,
 exprFixed:exprFixed,eqFixed:eqFixed,makeExpr:makeExpr,makeEq:makeEq,
 checkText:checkText,checkMath:checkMath,choiceOpts:choiceOpts,roundProblems:roundProblems,
 meta:meta,badgeKey:badgeKey,menuBadge:menuBadge,audit:audit,
 RULE_ADD:RULE_ADD,RULE_MINUEND:RULE_MINUEND,RULE_SUB:RULE_SUB,
 RULE_FACTOR:RULE_FACTOR,RULE_DIVISOR:RULE_DIVISOR,RULE_DIVIDEND:RULE_DIVIDEND
};
if(typeof module!=="undefined"&&module.exports) module.exports=api;
if(root) root.BNExpr=api;
})(typeof window!=="undefined"?window:typeof global!=="undefined"?global:null);
