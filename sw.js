// Always opens the newest version when online; falls back to the last copy when offline.
const V='20261217-2200-moblogin',C='mb-'+V;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;   // data from Google is never touched
 if(/\/(version\.json|manifest\.webmanifest|sw\.js)$/.test(u.pathname))return;   // always fresh from the server
 if(r.mode==='navigate'){e.respondWith((async()=>{try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),8000);const n=await fetch(r,{cache:'no-store',signal:ctl.signal});clearTimeout(t);if(n.ok){const c=await caches.open(C);c.put('./',n.clone())}return n}catch(x){return(await caches.match('./'))||Response.error()}})());return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}return n})))});
