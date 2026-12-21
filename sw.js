var CACHE='slg-v3';
var FILES=['./','offline.html','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.add(f)}))}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k.indexOf('slg-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
function save(req,res){
  if(res.ok&&res.type==='basic'&&!res.redirected){
    var copy=res.clone();
    caches.open(CACHE).then(function(c){return c.put(req,copy)}).catch(function(e){console.warn('Cache gagal:',e.message)});
  }
  return res;
}
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(function(r){return save(req,r)}).catch(function(){
      return caches.match(req,{ignoreSearch:true}).then(function(r){return r||caches.match('./')}).then(function(r){return r||caches.match('offline.html')}).then(function(r){return r||Response.error()});
    }));
  }else{
    e.respondWith(caches.match(req).then(function(r){return r||fetch(req).then(function(n){return save(req,n)})}).catch(function(){return Response.error()}));
  }
});
