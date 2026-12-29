/* Detect Google Play consumption-only mode before the rest of the page runs.
   Persist only for this tab/session so Chrome browsing on the same phone stays normal. */
(function(){
 var KEY="bn_play";
 var APP_REF="android-app://mn.byatskhannaiz.app";
 function queryPlay(){
  try{return /(?:^|[?&])source=play(?:&|$)/.test(String(location.search||""));}catch(e){return false;}
 }
 function storedPlay(){
  try{return sessionStorage.getItem(KEY)==="1";}catch(e){return false;}
 }
 function referrerPlay(){
  try{return String(document.referrer||"").indexOf(APP_REF)===0;}catch(e){return false;}
 }
 function persist(){
  try{sessionStorage.setItem(KEY,"1");}catch(e){}
 }
 var on=queryPlay()||storedPlay()||referrerPlay();
 if(on){
  persist();
  try{document.documentElement.classList.add("bn-play");}catch(e){}
 }
 try{window.BN_PLAY=!!on;}catch(e){}
})();
