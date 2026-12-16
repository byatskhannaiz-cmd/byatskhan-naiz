const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 const targets=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 const tab=targets.find(t=>t.type==='page'&&t.webSocketDebuggerUrl);
 assert(tab,'WebView page missing');
 const socket=new WebSocket(tab.webSocketDebuggerUrl.replace(/^ws:\/\/[^/]+/,'ws://127.0.0.1:9222'));
 await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail});
 let id=0;
 function evaluate(expression){return new Promise((resolve,reject)=>{
 const seq=++id;
 const timeout=setTimeout(()=>reject(Error('WebView timeout')),10000);
 socket.onmessage=evt=>{
 const m=JSON.parse(evt.data);
 if(m.id!==seq)return;
 clearTimeout(timeout);
 if(m.error||m.result.exceptionDetails)reject(Error(expression));
 else resolve(m.result.result.value)
 };
 socket.send(JSON.stringify({id:seq,method:'Runtime.evaluate',params:{expression,returnByValue:true}}));
 })}
 try{
 assert.equal(await evaluate("document.querySelectorAll('.mascot-card').length"),5);
 await evaluate("document.querySelectorAll('.mascot-card')[2].click()");
 for(const sel of ['.big-menu .menu-btn','.big-menu .menu-btn','.hw-btn'])await evaluate("document.querySelector('"+sel+"').click()");
 assert(await evaluate("!!document.querySelector('.rtext3')"));
 const snapshot=async()=>console.log('Device state',await evaluate("JSON.stringify([document.visibilityState,document.hasFocus(),typeof window.Capacitor?.Plugins?.App?.addListener,document.querySelector('.screen-title')?.textContent,document.querySelector('.home-btn')?.textContent,document.querySelector('button[aria-label*=буцах]')?.outerHTML,document.querySelectorAll('.hw-btn').length])"),execFileSync('adb',['shell','dumpsys','window','windows']).toString().split('\n').filter(x=>/mCurrentFocus|mFocusedApp/.test(x)));
 await snapshot();
 await sleep(1000);
 execFileSync('adb',['shell','input','keyevent','4']);
 for(let i=0;i<10;i++){await sleep(500);if(await evaluate("!!document.querySelector('.hw-btn')"))break}
 await snapshot();
 console.log(execFileSync('adb',['logcat','-d','-s','Capacitor/App','Capacitor/Console']).toString().slice(-1900));
 assert(await evaluate("!!document.querySelector('.hw-btn')"));
 const logs=execFileSync('adb',['logcat','-d','-s','Capacitor/Console']).toString();
 assert(!logs.includes('Error injecting safe area CSS'));
 assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
 assert(await evaluate("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)"));
 console.log('V14 OK native back, offline grade 3');
 }finally{socket.close()}
})().catch(e=>{console.error(e);process.exit(1)});
