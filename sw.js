'use strict';
const CACHE='advent-aula-static-pages-v6.9.3-sec-preview';
const assets=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./courses.css','./courses-data.js','./courses.js','./reptes.css','./reptes-data.js','./gifts-data.js','./reptes.js','./advent-secondary.js?v=1','./review.js','./review.css','./advent-audio.js?v=6.2','./perfil-manlleu.json',...Array.from({length:6},(_,i)=>'./audio/ball-'+(i+1)+'.mp3?v=6.2'),...['bakery','tio','sky','origami','snow','card','chalet','door','doors','envelope','gift-brick','gift-red','gifts','orb-gold','orb-red','pocket-green','pocket-red','postal','postal-decorada','quilt','sock-green','sock-red','socks','tree','village'].map(n=>'./assets/'+n+'.webp')];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('advent-aula-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function cached(request){
 const c=await caches.open(CACHE),hit=await c.match(request.url),range=request.headers.get('Range');
 if(!hit){
  const response=await fetch(request);
  if(!range&&response.ok&&new URL(request.url).pathname.includes('/assets/cerca/'))await c.put(request,response.clone()).catch(()=>{});
  return response;
 }
 if(!range)return hit;
 const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2]))return fetch(request);
 const body=await hit.arrayBuffer(),size=body.byteLength;
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
 const end=m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1;
 if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(body.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 event.respondWith(req.mode==='navigate'?fetch(req,{cache:'no-cache'}).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))):cached(req));
});
