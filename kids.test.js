"use strict";
var assert=require("assert");
var fs=require("fs");
var path=require("path");

var app=fs.readFileSync(path.join(__dirname,"app.js"),"utf8");
var css=fs.readFileSync(path.join(__dirname,"styles.css"),"utf8");
var privacy=fs.readFileSync(path.join(__dirname,"privacy.html"),"utf8");

assert.ok(/bn_kid_names:1/.test(app),"names stay in a global localStorage key");
assert.ok(/function cleanKidName/.test(app),"names are trimmed and limited");
assert.ok(/KID_NAME_MAX=24/.test(app),"reasonable name length limit");
assert.ok(/Нэр асуухгүй/.test(app)===false,"old no-name copy is gone");
assert.ok(/Нэр зөвхөн энэ төхөөрөмж дээр хадгалагдана/.test(app),"picker says names stay on the device");
assert.ok(/"Засах"/.test(app)&&/"Устгах"/.test(app),"edit dialog has rename and delete");
assert.ok(/УСТГАХ/.test(app),"delete requires a typed confirmation");
assert.ok(/kid-edit/.test(app)&&/✏️/.test(app),"one pencil button per child");
assert.ok(!/Хүүхэд нэмэх[\s\S]{0,180}kids\.length\+1/.test(app),"adding a child no longer assumes sequential ids");
assert.ok(/\.kid-name\{[^}]*overflow-wrap:anywhere/.test(css),"long names wrap");
assert.ok(/зөвхөн тухайн төхөөрөмжийн хөтчид хадгалагдана/.test(privacy),"privacy policy says the name stays on the device");
assert.ok(/not sent to our servers, Supabase, analytics/.test(privacy),"English privacy policy says the name is not uploaded");
assert.ok(!/does not ask for or collect a child’s name/.test(privacy),"old English no-name claim is gone");
assert.ok(!/хүүхдийн нэр, овог, нас/.test(privacy),"old Mongolian no-name claim is gone");

var rpcBodies=app.match(/rpc\("[^"]+",\{[^}]*\}\)/g)||[];
rpcBodies.forEach(function(call){
 assert.ok(!/kid|name|нэр/i.test(call),"rpc calls do not send child names: "+call);
});
assert.ok(!/qpayFn\("[^"]+",\{[^}]*kid/.test(app),"payment calls do not send child names");

console.log("kids tests ok");
