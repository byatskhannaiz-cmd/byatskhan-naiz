"use strict";
var assert=require("assert");
var fs=require("fs");
var path=require("path");
var vm=require("vm");

var root=__dirname;
var app=fs.readFileSync(path.join(root,"app.js"),"utf8");
var ai=fs.readFileSync(path.join(root,"ai-teacher.js"),"utf8");
var sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");
var index=fs.readFileSync(path.join(root,"index.html"),"utf8");
var css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
var privacy=fs.readFileSync(path.join(root,"privacy.html"),"utf8");
var fn=fs.readFileSync(path.join(root,"supabase/functions/ai-teacher/index.ts"),"utf8");
var core=fs.readFileSync(path.join(root,"supabase/functions/ai-teacher/core.mjs"),"utf8");
var mig=fs.readFileSync(path.join(root,"supabase/migrations/20270101060000_ai_teacher.sql"),"utf8");
var draft=fs.readFileSync(path.join(root,"docs/privacy-ai-draft.md"),"utf8");

assert.ok(/ai_teacher_enabled/.test(app),"app reads the AI teacher flag");
assert.ok(/function aiTeacherFlagOn\(/.test(app),"flag defaults off unless the server says true");
assert.ok(/preview=ai/.test(ai),"preview query can show the hidden teacher");
assert.ok(/Англи · AI багштай ярих/.test(ai),"English menu entry label is present");
assert.ok(/aiTeacherBtn\(3\)/.test(app)&&/aiTeacherBtn\(4\)/.test(app)&&/aiTeacherBtn\(5\)/.test(app),"grades 3-5 English lists can show the teacher");
assert.ok(/Зөвшөөрч байна/.test(ai),"parent consent button is present");
assert.ok(/Буруу хариулт мэдээлэх/.test(ai),"report button is present");
assert.ok(/SpeechRecognition/.test(ai),"browser speech recognition is used");
assert.ok(/en-US/.test(ai),"speech recognition asks for English");
assert.ok(/speechSynthesis/.test(ai),"replies can be spoken");
assert.ok(/functions\/v1\/ai-teacher/.test(ai),"client calls the edge function");
assert.ok(!/OPENAI_API_KEY/.test(ai),"teacher client never contains the OpenAI key name or value");
assert.ok(!/sk-[A-Za-z0-9]/.test(ai)&&!/sk-[A-Za-z0-9]/.test(app),"client never contains an OpenAI secret value");
assert.ok(/ai-teacher\.js\?v=20270101-owner2/.test(index),"index loads ai-teacher.js");
assert.ok(index.indexOf("app.js")<index.indexOf("ai-teacher.js"),"AI teacher loads after the app host");
assert.ok(/ai-teacher\.js/.test(sw),"service worker precaches the AI teacher");
assert.ok(/bn-20270101-owner2/.test(sw),"service worker cache was bumped");
assert.ok(/function shotMock\(/.test(ai),"screenshot mode stays mocked");
assert.ok(/admin_password/.test(ai),"owner preview sends the admin password to the function");
assert.ok(/bn_admin_pw/.test(ai),"owner preview reuses the admin session password");
assert.ok(/Эзэмшигчийн нууц үг/.test(ai),"owner password prompt is in Mongolian");
assert.ok(/_admin_check/.test(fn),"function checks the admin password on the server");
assert.ok(/admin_password/.test(fn),"function reads the owner password from the request");
assert.ok(fs.existsSync(path.join(root,"supabase/migrations/20270101170000_ai_teacher_owner_preview.sql")),"owner preview migration is in the repo");
assert.ok(/\.ai-reply\{[^}]*font-size:clamp\(26px/.test(css),"reply text stays large");
assert.ok(/\.ai-mic\{[^}]*min-height:88px/.test(css),"speak button stays a large tap target");
assert.ok(/googleeab8d7745e99f584\.html/.test("googleeab8d7745e99f584.html")&&fs.existsSync(path.join(root,"googleeab8d7745e99f584.html")),"site verification file stays at the repo root");
assert.ok(!/AI багш/.test(privacy),"live privacy page does not announce the hidden teacher");
assert.ok(/OpenAI/.test(draft)&&/Web Speech API/.test(draft),"privacy draft explains the processor and device speech recognition");
assert.ok(/OPENAI_API_KEY/.test(fn),"function reads the key from secrets");
assert.ok(/OPENAI_MODEL/.test(fn)&&/gpt-6-luna/.test(fn),"model is configurable and defaults to gpt-6-luna");
assert.ok(/omni-moderation-latest/.test(fn),"function moderates text");
assert.ok(/ai_teacher_begin_turn/.test(mig),"migration enforces the daily limit");
assert.ok(/ai_teacher_enabled/.test(mig)===false||/missing = off/.test(mig),"migration does not turn the teacher on");
assert.ok(!/ai_teacher_enabled',\s*true/.test(mig),"migration does not set the flag true");
assert.ok(/never stored|No conversation text|Conversation text is never stored/.test(mig),"migration says conversation text is not stored");

var sandbox={
 window:{},
 location:{search:""},
};
sandbox.window=sandbox;
sandbox.global=sandbox;
vm.createContext(sandbox);
vm.runInContext(core.replace(/export /g,"")+"\nthis.stripPii=stripPii;this.looksPersonal=looksPersonal;this.systemPrompt=systemPrompt;this.cleanHistory=cleanHistory;this.capReply=capReply;",sandbox);
assert.strictEqual(sandbox.stripPii("Call me at 99112233 or a@b.mn"),"Call me at [removed] or [removed]");
assert.ok(sandbox.looksPersonal("my phone number is 99112233"));
assert.ok(!sandbox.looksPersonal("I like blue"));
assert.ok(sandbox.systemPrompt(3,"animals").indexOf("Mongolian livestock")>=0);
assert.ok(sandbox.systemPrompt(3,"colors").indexOf("one question")>=0);
assert.strictEqual(sandbox.cleanHistory([{role:"user",text:"Hi"},{role:"assistant",text:"Hello"}]).length,2);
assert.ok(sandbox.capReply("x".repeat(400)).length<=280);

function makeHost(search, pay){
 var store={bn_pay:pay||{paywall_enabled:false}};
 var host={
  h:function(tag,attrs,kids){return {tag:tag,attrs:attrs||{},kids:kids||[]};},
  mount:function(){},
  top:function(){return {tag:"div"};},
  btn:function(cls,label,fn){return {cls:cls,label:label,fn:fn};},
  bk:function(){return {tag:"div"};},
  load:function(k,d){return Object.prototype.hasOwnProperty.call(store,k)?store[k]:d;},
  save:function(k,v){store[k]=v;},
  starGrade:function(){return 3;},
  activeChild:function(){return "1";},
  enMenu:function(){},
  askParentGate:function(fn){fn();},
  deviceId:function(){return "d-testdevice01";},
  accessCode:function(){return "";},
  sbUrl:"https://example.supabase.co",
  sbFnKey:"public"
 };
 var box={window:{BN_HOST:host},location:{search:search},SpeechRecognition:null,webkitSpeechRecognition:null};
 box.window.location=box.location;
 vm.createContext(box);
 vm.runInContext(ai,box);
 return box.window.BN_AI;
}

var hidden=makeHost("",{paywall_enabled:false});
assert.strictEqual(hidden.visible(),false,"hidden when the flag is missing");
assert.strictEqual(hidden.entryButton(3),null,"no English entry while hidden");
assert.strictEqual(hidden.entryButton(2),null,"grades 1-2 never get the entry");

var preview=makeHost("?preview=ai",{paywall_enabled:false});
assert.strictEqual(preview.visible(),true,"preview shows the teacher");
assert.ok(preview.entryButton(3),"preview shows the grade 3 entry");
assert.strictEqual(preview.entryButton(1),null,"preview still stays in grades 3-5");

var launched=makeHost("",{ai_teacher_enabled:true});
assert.strictEqual(launched.visible(),true,"server flag shows the teacher");
assert.ok(launched.entryButton(5),"flag shows the grade 5 entry");

console.log("ai teacher tests ok");
