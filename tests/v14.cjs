const navigator={onLine:true},crypto=require("crypto").webcrypto
const fs=require('fs'),assert=require('assert')
class El{
 constructor(t){this.tag=t;this.children=[];this.style={setProperty(){}};this.className='';this.classList={contains:k=>this.className.split(' ').includes(k),add(){},remove(){}};this.handlers={}}
 get textContent(){return this.val||this.children.map(x=>x.textContent).join('')}
 set textContent(v){this.val=v}
 get firstChild(){return this.children[0]}
 set innerHTML(x){this.children=[]}
 appendChild(x){this.children.push(x);return x}
 append(...xs){this.children.push(...xs)}
 setAttribute(k,v){if(k!='style')this[k]=v}
 addEventListener(k,f,c){let a=this.handlers[k]??=[];if(c)a.unshift(f);else a.push(f)}
 click(){for(let f of this.handlers.click)f({target:this})}
 querySelectorAll(s){return this.children.flatMap(x=>[...(s.split(',').some(a=>x.tag===a||x.classList.contains(a.slice(1)))?[x]:[]),...x.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]}
 replaceChild(x,y){this.children[this.children.indexOf(y)]=x}
 focus(){} remove(){}
}
const root=new El('app'),document={getElementById:id=>id==='app'?root:null,createElement:t=>new El(t),createTextNode:v=>Object.assign(new El('text'),{val:v}),addEventListener(){},documentElement:{},body:root,querySelector:()=>null},window={scrollTo(){},addEventListener(){}},localStorage={getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}},location={search:''},Audio=class extends El{},fetch=async()=>({ok:true,json:async()=>true}),setTimeout=()=>0,setInterval=()=>1,requestAnimationFrame=()=>0;
let src=fs.readFileSync('app.js','utf8')
eval(src.slice(0,src.indexOf('if(/[?&]admin=1'))+fs.readFileSync('tests/cases.txt','utf8')+'})();')
