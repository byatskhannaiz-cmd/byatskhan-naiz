/* Play-mode wording for privacy and terms. Website text stays unchanged. */
(function(){
 if(!window.BN_PLAY)return;
 function setText(el,text){if(el)el.textContent=text;}
 function hide(el){if(el)el.hidden=true;}
 var path=String(location.pathname||"");
 if(/privacy\.html$/i.test(path)){
  var mn=document.querySelectorAll("main > p");
  for(var i=0;i<mn.length;i++){
   if(/QPay-ээр төлөхөд/.test(mn[i].textContent||"")){
    setText(mn[i],"Энэ мэдээлэл нь эрхийг баталгаажуулах, хугацааг шалгах, нэг эрхээр ашиглах төхөөрөмжийн тоог хязгаарлах, үйлчилгээний аюулгүй байдлыг хангахад ашиглагдана. Апп нээгдэхэд эрхийн тохиргоог Supabase-ээс уншина. Эрх шалгах, код идэвхжүүлэх үед төхөөрөмжийн таних код, үйлдлийн системийн төрөл, эрхийн код илгээгдэнэ. Эрхийн хугацаа дууссанаас хойш 90 хоног өнгөрсөн төхөөрөмжийн бүртгэлийг устгахаар тохируулсан.");
   }
  }
  var en=document.querySelectorAll(".en p");
  for(var j=0;j<en.length;j++){
   if(/A QPay payment creates/.test(en[j].textContent||"")){
    setText(en[j],"This is used to confirm access, check its end date, limit how many devices can use one code, and keep the service secure. When the app opens, it reads access settings from Supabase. Checking or activating access sends the device identifier, the operating-system type, and the access code. Device records are set to be deleted 90 days after the access ends.");
   }
  }
 }
 if(/terms\.html$/i.test(path)){
  var heads=document.querySelectorAll("h2");
  for(var k=0;k<heads.length;k++){
   var title=heads[k].textContent||"";
   var next=heads[k].nextElementSibling;
   if(title.indexOf("3. Төлбөртэй үйлчилгээний хугацаа")===0){
    setText(heads[k],"3. Эрхийн хугацаа");
    while(next&&next.tagName!=="H2"){
     var cur=next;next=next.nextElementSibling;
     if(cur.tagName==="UL"||/үнэ болон төлбөрийн/.test(cur.textContent||""))hide(cur);
    }
    var note=document.createElement("p");
    note.textContent="Хүчинтэй эрхийн кодтой үед нэмэлт хичээлүүдийг ашиглана.";
    heads[k].parentNode.insertBefore(note,heads[k].nextElementSibling);
   }
   if(title.indexOf("5. Эрхийн хугацаа сунгах")===0){
    setText(heads[k],"5. Эрхийн хугацаа дуусах");
    if(next&&next.tagName==="P")setText(next,"Эрхийн хугацаа дууссан бол хүчинтэй кодоо дахин оруулж болно.");
   }
   if(title.indexOf("7. Төлбөр буцаах хүсэлт")===0){
    setText(heads[k],"7. Тусламж хүсэх");
    if(next&&next.tagName==="P"){
     setText(next,"Эрх идэвхжээгүй эсвэл үйлчилгээтэй холбоотой асуудал гарсан тохиолдолд манай цахим шуудангаар хүсэлт гаргаж болно.");
     var after=next.nextElementSibling;
     if(after&&after.tagName==="P"&&/төлбөрийн платформ/.test(after.textContent||""))hide(after);
    }
   }
  }
  var paras=document.querySelectorAll("main p");
  for(var p=0;p<paras.length;p++){
   if(/төлбөртэй үйлчилгээ худалдан авахад/.test(paras[p].textContent||"")){
    setText(paras[p],"Хүүхдийн апп ашиглалтад эцэг эх, асран хамгаалагч оролцож, хяналт тавина.");
   }
   if(/Эрх баталгаажуулах, сунгах/.test(paras[p].textContent||"")){
    setText(paras[p],"Аппын зарим хичээл, дасгалыг интернэтгүй ашиглах боломжтой. Эрх баталгаажуулах болон зарим шинэчлэл хийхэд интернэт холболт шаардлагатай.");
   }
  }
 }
 var links=document.querySelectorAll("a[href]");
 for(var n=0;n<links.length;n++){
  var href=links[n].getAttribute("href")||"";
  if(href==="./"||href==="./index.html"||href==="./privacy.html"||href==="./terms.html"){
   links[n].setAttribute("href",href+(href.indexOf("?")>=0?"&":"?")+"source=play");
  }
 }
})();
