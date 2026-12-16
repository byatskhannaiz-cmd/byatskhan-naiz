const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 try{
 for(const width of [320,360,412]){
 const p=await b.newPage({viewport:{width,height:740},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(4500);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
 window.Capacitor={Plugins:{App:{addListener:(name,fn)=>window.androidBack=fn}}};
 });
 await p.route('https://**/*',r=>r.abort());
 const go=()=>p.goto('http://127.0.0.1:8080/');
 const back=async()=>{await p.waitForTimeout(380);await p.evaluate(()=>window.androidBack())};
 async function check(label){
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(overflow<=1,label+' overflow '+overflow);
 assert.deepEqual(errors,[]);
 }
 await go();
 await check('grades');
 assert.equal(await p.locator('.mascot-card').count(),5);
 await p.locator('.mascot-card').nth(2).tap();
 await p.locator('.acc-pill').tap();
 await p.locator('#pwOverlay').waitFor();
 await check('paywall');
 await back();
 assert.equal(await p.locator('#pwOverlay').count(),0);
 await back();
 await p.locator('.mascot-card').first().waitFor();
 await p.evaluate(()=>localStorage.bn_access=JSON.stringify({code:'test',expires_at:new Date(Date.now()+86400000).toISOString()}));
 await go();
 await p.locator('.mascot-card').first().tap();
 await p.locator('.big-menu .menu-btn').first().tap();
 await p.locator('.big-menu .menu-btn').nth(3).tap();
 await p.locator('.menu-btn').first().tap();
 await p.locator('.menu-btn').first().tap();
 assert.equal(await p.locator('.card button').count(),2);
 await p.locator('.dict-input').fill('Нар мандав.');
 await p.locator('.card button').last().tap();
 await p.locator('#confetti .piece').first().waitFor({state:'attached'});
 assert((await p.locator('#confetti').innerText()).includes('🎈'));
 assert.equal(await p.locator('.card button').count(),1);
 await check('celebration');
 console.log('V14 OK balloons',width);
 let total=0;
 for(let g=0;g<5;g++)for(let subject=0;subject<2;subject++){
 await go();
 await p.locator('.mascot-card').nth(g).tap();
 await p.locator('.big-menu .menu-btn').nth(subject).tap();
 const menu=p.locator('.big-menu .menu-btn');
 const count=await menu.count();
 for(let i=0;i<count;i++){
 const label=await menu.nth(i).innerText();
 await menu.nth(i).tap();
 await check(label);
 await p.locator('details summary').waitFor();
 total++;
 if(label.includes('📖')&&g>0){
 await p.locator('.hw-btn').first().tap();
 await check('read '+label);
 await back();
 await p.locator('.hw-btn').first().waitFor();
 }
 await p.locator('.home-btn').first().tap();
 await menu.nth(i).waitFor();
 }
 }
 assert.equal(total,49);
 await go();
 await p.context().setOffline(true);
 await p.locator('.mascot-card').nth(4).tap();
 await p.locator('.big-menu .menu-btn').first().tap();
 await p.getByText('Цээж бичиг',{exact:false}).first().tap();
 await p.locator('details summary').tap();
 await p.locator('details button').first().tap();
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(x=>x.startsWith('bn_report_')).length),1);
 await back();await back();
 await p.locator('.big-menu .menu-btn').first().waitFor();
 await check('offline');
 console.log('V14 OK',width,total);
 await p.context().setOffline(false);
 await go();
 await p.locator('.mascot-card').first().tap();
 await p.locator('.big-menu .menu-btn').first().tap();
 await p.getByText('Таван хошуу мал',{exact:false}).first().tap();
 await p.locator('.hw-btn').nth(1).tap();
 const words=p.locator('.tv-word');
 assert.equal(await words.count(),17);
 assert.equal(await words.first().isDisabled(),true);
 const initial=await p.locator('.ans').allTextContents();
 await p.clock.install();
 await p.locator('.tv-start').tap();
 await p.clock.fastForward(58000);
 assert(await words.first().isDisabled());
 await p.clock.fastForward(2200);
 assert(await words.first().isEnabled());
 async function selectWord(i){
 const w=words.nth(i-1);
 await w.evaluate(el=>el.scrollIntoView({block:'center'}));
 await w.tap();
 assert((await p.locator('.tv-count').innerText()).includes(' '+i+' үг'));
 }
 await selectWord(6);
 await selectWord(17);
 await selectWord(4);
 assert.deepEqual(await p.locator('.ans').allTextContents(),initial);
 await p.locator('.ans').filter({hasText:'Мөөрнө'}).tap();
 await p.locator('.fb-ok').first().waitFor();
 assert((await p.locator('.tv-count').innerText()).includes(' 4 үг'));
 await p.locator('.tv-start').tap();
 assert.equal(await p.locator('.tv-last').count(),0);
 await check('minute');
 console.log('V14 OK minute',width);
 async function second(subject,topic){
  await go();
  await p.locator('.mascot-card').nth(1).tap();
  await p.locator('.big-menu .menu-btn').nth(subject).tap();
  await p.locator('.big-menu .menu-btn').nth(topic).tap();
 }
 await second(0,0);
 await p.locator('.hw-btn').first().tap();
 await p.locator('.rd-panel button').tap();
 await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
 await p.clock.fastForward(61000);
 assert(await p.locator('#rdTime').evaluate(x=>x.getBoundingClientRect().top>=0&&x.getBoundingClientRect().bottom<innerHeight));
 const end=p.locator('.rtext .w').last();
 const totalWords=await p.locator('.rtext .w').count();
 await end.tap();
 assert.equal(await p.locator('#rdCount').innerText(),totalWords+' үг');
 await p.locator('.rd-panel button').tap();
 await p.locator('.finish').waitFor();
 await second(0,1);
 await p.locator('.hw-btn').first().tap();
 await p.locator('.gn-instruction').waitFor();
 for(const choice of [3,4,5]){
  await second(1,1);
  if(choice!==5)await p.locator('.hw-btn').first().tap();
  const item=p.locator('.hw-btn').nth(choice);
  assert(await item.isEnabled());
  await item.tap();
  await p.locator('.card').first().waitFor();
 }
 await check('G2');
 console.log('V14 OK grade2',width);
 await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
