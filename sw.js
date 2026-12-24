// Always opens the newest version when online; falls back to the last copy when offline.
// 20 Dec 2026: a navigation request can't be re-fetched with options (it threw, so the app always fell back to its
// stored copy and missed updates). It is now fetched by its address, and the stored copy skips the browser cache.
const V='20261225-0028-d0af2ff',C='mb-'+V;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;   // data from Google is never touched
 if(/\/(version\.json|manifest\.webmanifest|sw\.js)$/.test(u.pathname))return;   // always fresh from the server
 if(r.mode==='navigate'){e.respondWith((async()=>{try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),8000);const n=await fetch(new Request(r.url,{cache:'no-store',credentials:'same-origin',signal:ctl.signal}));clearTimeout(t);if(n.ok){const c=await caches.open(C);c.put('./',n.clone())}return n}catch(x){return(await caches.match('./'))||Response.error()}})());return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}return n})))});
