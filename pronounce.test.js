"use strict";
var assert=require("assert");
var fs=require("fs");
var path=require("path");
var P=require("./pronounce.js");

function norms(text){return P.pronTokens(text).map(function(t){return t.norm;});}
function align(exp,heard){
 return P.pronAlign(P.pronTokens(exp),P.pronTokens(heard));
}
function matchedWords(exp,heard){
 var toks=P.pronTokens(exp),flags=align(exp,heard),out=[];
 flags.forEach(function(ok,i){if(ok) out.push(toks[i].norm);});
 return out;
}

assert.deepStrictEqual(norms("Өглөө,  боллоо!"),["өглөө","боллоо"]);
assert.strictEqual(P.pronClose("өглөө","өглөө"),true);
assert.strictEqual(P.pronClose("мандлаа","мандла"),true);
assert.strictEqual(P.pronClose("хургаа","хурга"),true);
assert.strictEqual(P.pronClose("бэлчээрт","бэлчээр"),true);
assert.strictEqual(P.pronClose("номыг","ном"),true);
assert.strictEqual(P.pronClose("хонь","морь"),false);
assert.strictEqual(P.pronClose("ам","ом"),false);
assert.strictEqual(P.pronClose("ана","анар"),false);
assert.strictEqual(P.pronClose("би","ба"),false);

assert.deepStrictEqual(P.pronSyllables("ам"),["ам"]);
assert.deepStrictEqual(P.pronSyllables("хонь"),["хонь"]);
assert.deepStrictEqual(P.pronSyllables("ана"),["а","на"]);
assert.deepStrictEqual(P.pronSyllables("олон"),["о","лон"]);
assert.deepStrictEqual(P.pronSyllables("тэмээ"),["тэ","мээ"]);
assert.deepStrictEqual(P.pronSyllables("унаа"),["у","наа"]);
assert.deepStrictEqual(P.pronSyllables("бороо"),["бо","роо"]);
assert.deepStrictEqual(P.pronSyllables("адуу"),["а","дуу"]);
assert.deepStrictEqual(P.pronSyllables("амар"),["а","мар"]);
assert.deepStrictEqual(P.pronSyllables("ямаа"),["я","маа"]);
assert.deepStrictEqual(P.pronSyllables("үхэр"),["ү","хэр"]);
assert.deepStrictEqual(P.pronSyllables("өвөл"),["ө","вөл"]);
assert.deepStrictEqual(P.pronSyllables("алим"),["а","лим"]);
assert.deepStrictEqual(P.pronSyllables("малчин"),["мал","чин"]);
assert.deepStrictEqual(P.pronSyllables("айраг"),["ай","раг"]);
assert.deepStrictEqual(P.pronSyllables("Өглөө"),["Өг","лөө"]);

assert.deepStrictEqual(matchedWords("ана","а на"),["ана"]);
assert.deepStrictEqual(matchedWords("алим","а ли м"),["алим"]);
assert.deepStrictEqual(matchedWords("Өглөө боллоо. Нар мандлаа.","өглөө боллоо нар мандла"),["өглөө","боллоо","нар","мандлаа"]);
assert.deepStrictEqual(matchedWords("аав адуугаа тууж","адуугаа тууж"),["адуугаа","тууж"]);
assert.deepStrictEqual(matchedWords("аав морь","морь аав").length,1);
assert.deepStrictEqual(matchedWords("боллоо нар","боллоонар"),["боллоо","нар"]);
assert.deepStrictEqual(matchedWords("хонь морь","морь"),["морь"]);
assert.ok(align("хонь","морь").every(function(x){return x===false;}));
assert.strictEqual((P.pronMark("Өглөө, боллоо! Нар.").match(/pron-tok/g)||[]).length,P.pronTokens("Өглөө, боллоо! Нар.").length);
assert.strictEqual((P.pronMark("Аав ирлээ. Нар.").match(/pron-tok/g)||[]).length,3);

var src=fs.readFileSync(path.join(__dirname,"pronounce.js"),"utf8");
assert.ok(!/БУРУУ/.test(src),"no harsh wording");
assert.ok(!/#(?:ff0000|b3261e|e0608f)/i.test(src),"no harsh red in the checker");
assert.ok(/mn-MN/.test(src));
assert.ok(/continuous\s*=\s*true/.test(src));
assert.ok(/interimResults\s*=\s*true/.test(src));

console.log("pronounce tests ok");
