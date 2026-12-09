const CACHE='mimo-v36';
const CORE=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const FONT_CSS='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(CORE);await self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mimo-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('message',e=>{
  if(e.data!=='CACHE_FONTS')return;
  e.waitUntil((async()=>{try{
    const c=await caches.open(CACHE),css=await fetch(FONT_CSS,{mode:'cors'});if(!css.ok)return;
    const t=await css.clone().text();await c.put(FONT_CSS,css);
    const urls=[...new Set([...t.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m=>m[1]))];
    await Promise.allSettled(urls.map(u=>c.add(new Request(u,{mode:'cors'}))));
  }catch(_){}})());
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===self.location.origin,font=['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname);
  if(!same&&!font)return;
  if(r.mode==='navigate'&&same){e.respondWith((async()=>{const c=await caches.open(CACHE);
    try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);const res=await fetch('./index.html',{cache:'no-store',signal:ctl.signal});clearTimeout(t);if(res.ok){c.put('./index.html',res.clone());return res;}}catch(_){}
    return (await c.match('./index.html'))||fetch(r);})());return;}
  e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')await c.put(r,res.clone());return res;})());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./index.html')));
});
