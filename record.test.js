"use strict";
var assert=require("assert");
var fs=require("fs");
var path=require("path");
var R=require("./record.js");

function support(ok){
 return function(type){ return ok.indexOf(type)>=0; };
}
assert.strictEqual(R.recPickMime(false,support(["audio/mp4"])),null);
assert.strictEqual(R.recPickMime(true,support(["audio/mp4","audio/webm"])),"audio/mp4");
assert.strictEqual(R.recPickMime(true,support(["audio/webm;codecs=opus"])),"audio/webm;codecs=opus");
assert.strictEqual(R.recPickMime(true,support(["audio/webm"])),"audio/webm");
assert.strictEqual(R.recPickMime(true,support([])),"");
assert.strictEqual(R.recPickMime(true,null),"");
assert.strictEqual(R.recClock(0),"0:00");
assert.strictEqual(R.recClock(12000),"0:12");
assert.strictEqual(R.recClock(75000),"1:15");

var src=fs.readFileSync(path.join(__dirname,"record.js"),"utf8");
var app=fs.readFileSync(path.join(__dirname,"app.js"),"utf8");
var css=fs.readFileSync(path.join(__dirname,"styles.css"),"utf8");
assert.ok(!/SpeechRecognition/.test(src+app),"no speech recognition");
assert.ok(!/pron-retry|pron-ok|БУРУУ/.test(src+app+css),"no false wrong-word flags");
assert.ok(/audio\/mp4/.test(src));
assert.ok(/audio\/webm;codecs=opus/.test(src));
assert.ok(/getTracks/.test(src));
assert.ok(/revokeObjectURL/.test(src));
assert.ok(/Дуугаа бичих/.test(src),"other grades: Дуугаа бичих");
assert.ok(/Дуугаа бичээд өөрийнхөө уншсаныг сонсоорой/.test(src),"helper line");
assert.ok(/Өөрийгөө сонсох/.test(src));
assert.ok(/Дахин бичих/.test(src));
assert.ok(!/Бичиж эхлэх/.test(src+app),"old confusing label removed");
assert.ok(/compact/.test(src),"compact side-column mode");
assert.ok(/Зогсох/.test(src));
assert.ok(/Сонсох/.test(src));
/* Grade 2 timed reading: one ✅ Дууслаа, placed in the side rail, not in the top bar. */
assert.strictEqual((app.match(/Дууслаа/g)||[]).filter(function(){return true;}).length>=1,true);
assert.ok(!/rd-meta[\s\S]{0,200}rd-done/.test(app),"no Дууслаа in the top meta bar");
assert.ok(/rd-side/.test(app)&&/rd-side/.test(css),"side stack exists");
assert.ok(/readingRec\(phase==="run"\?\{compact:true\}:null\)/.test(app),"grade 2 run uses compact recorder");
assert.ok(/\.rtext\{font-size:clamp\(26px,6\.6vw,34px\)/.test(css),"reading font size unchanged");

console.log("record tests ok");
