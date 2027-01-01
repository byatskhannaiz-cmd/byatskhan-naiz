/* Бяцхан найз offline cache.
   - App shell is precached on install.
   - Pages and code: network first, fall back to cache when offline (updates show right away).
   - Audio and icons: cache first, then network (saves data, works offline after first play).
   - Dictation audio lives in a stable cache so an app update does not delete files already downloaded. */
var VERSION="bn-20270101-owner2";
var SHELL=VERSION+"-shell";
var RUNTIME=VERSION+"-runtime";
var AUDIO="bn-audio";
var PRECACHE=[
 "./","./index.html","./index.html?source=play",
 "./styles.css?v=20270101-owner2",
 "./record.js?v=20270101-owner2",
 "./expr.js?v=20270101-owner2",
 "./play-mode.js?v=20270101-owner2",
 "./app.js?v=20270101-owner2",
 "./placement.js?v=20270101-owner2",
 "./clever.js?v=20270101-owner2",
 "./ai-teacher.js?v=20270101-owner2",
 "./pwa.js?v=20270101-owner2",
 "./manifest.json",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/apple-touch-icon-180.png",
 "./assets/mascots/logo.png",
 "./assets/mascots/lamb.webp",
 "./assets/mascots/kid.webp",
 "./assets/mascots/calf.webp",
 "./assets/mascots/foal.webp",
 "./assets/mascots/camel.webp",
 "./privacy.html","./terms.html"
];
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(SHELL).then(function(c){
  return Promise.all(PRECACHE.map(function(u){return c.add(new Request(u,{cache:"reload"})).catch(function(){});}));
 }).then(function(){return self.skipWaiting();}));
});
function keepAudioFrom(cacheName){
 return caches.open(cacheName).then(function(c){
  return c.keys().then(function(reqs){
   return Promise.all(reqs.map(function(req){
    var path=new URL(req.url).pathname;
    if(!/\.(mp3|wav)$/i.test(path)) return null;
    return c.match(req).then(function(res){
     if(!res) return null;
     return caches.open(AUDIO).then(function(a){return a.put(path,res);});
    });
   }));
  });
 });
}
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(keys){
  return Promise.all(keys.map(function(k){
   if(k===AUDIO||k.indexOf(VERSION)===0) return null;
   return keepAudioFrom(k).then(function(){return caches.delete(k);});
  }));
 }).then(function(){return self.clients.claim();}));
});
/* Serve a byte range from a full cached response (audio playback on phones asks for ranges). */
function rangeResponse(res,req){
 var range=req.headers.get("range");
 if(!range) return Promise.resolve(res);
 return res.clone().arrayBuffer().then(function(buf){
  var m=/bytes=(\d*)-(\d*)/.exec(range)||[];
  var size=buf.byteLength;
  var start=m[1]?parseInt(m[1],10):0;
  var end=m[2]?parseInt(m[2],10):size-1;
  if(!m[1]&&m[2]){start=Math.max(size-parseInt(m[2],10),0);end=size-1;}
  if(start>=size) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  end=Math.min(end,size-1);
  return new Response(buf.slice(start,end+1),{status:206,statusText:"Partial Content",headers:{
   "Content-Type":res.headers.get("Content-Type")||"audio/mpeg",
   "Content-Range":"bytes "+start+"-"+end+"/"+size,
   "Content-Length":String(end-start+1),
   "Accept-Ranges":"bytes"
  }});
 });
}
function matchNavigate(req){
 return caches.match(req).then(function(hit){
  if(hit) return hit;
  return caches.match(req,{ignoreSearch:true}).then(function(loose){
   if(loose) return loose;
   var path=new URL(req.url).pathname;
   if(/\/index\.html$/.test(path)||/\/$/.test(path)){
    return caches.match("./index.html?source=play").then(function(playHit){
     return playHit||caches.match("./index.html");
    });
   }
   return caches.match("./index.html");
  });
 });
}
self.addEventListener("fetch",function(e){
 var req=e.request;
 if(req.method!=="GET") return;
 var url=new URL(req.url);
 if(url.origin!==self.location.origin) return;
 var isMedia=/\.(mp3|wav|png|jpg|jpeg|webp|svg)$/i.test(url.pathname);
 if(isMedia){
  var key=url.pathname;
  var mediaCache=/\.(mp3|wav)$/i.test(url.pathname)?AUDIO:RUNTIME;
  e.respondWith(caches.open(mediaCache).then(function(c){
   return c.match(key).then(function(hit){
    if(hit) return rangeResponse(hit,req);
    return caches.match(key).then(function(old){
     if(old){
      c.put(key,old.clone());
      return rangeResponse(old,req);
     }
     return fetch(key).then(function(res){
      if(res&&res.ok&&res.status===200){var copy=res.clone();c.put(key,copy);}
      if(res&&res.status===200) return rangeResponse(res,req);
      return res;
     }).catch(function(){return Response.error();});
    });
   });
  }));
  return;
 }
 if(req.headers.has("range")) return;
 e.respondWith(fetch(req).then(function(res){
  if(res&&res.ok&&res.status===200){var copy=res.clone();caches.open(SHELL).then(function(c){c.put(req,copy);});}
  return res;
 }).catch(function(){
  return caches.match(req).then(function(hit){
   if(hit) return hit;
   if(req.mode==="navigate") return matchNavigate(req);
   return caches.match(req,{ignoreSearch:true}).then(function(loose){
    return loose||Response.error();
   });
  });
 }));
});
