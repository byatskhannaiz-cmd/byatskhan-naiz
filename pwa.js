/* Registers the offline service worker (PWA / Play Store install). */
(function(){
 if(!("serviceWorker" in navigator)) return;
 if(location.protocol!=="https:" && location.hostname!=="localhost" && location.hostname!=="127.0.0.1") return;
 window.addEventListener("load",function(){
  navigator.serviceWorker.register("./sw.js").catch(function(){});
 });
})();
