// Opens at once from the copy kept on this device. A new version is fetched in the background and used from the next
// opening, or as soon as "Update" is pressed (owner, 29 Dec 2026). With no kept copy the page comes from the network.
// A copy is kept only if it is this very version: for some minutes after publishing, the server can still hand out the old page.
const V='20261230-0730-a63d6ed',C='mb-'+V,HOME=new URL('./',self.registration.scope).pathname;
const keep=async r=>{if(!r.ok)return;const t=await r.text();if(t.includes("window.APPV='"+V+"'"))await(await caches.open(C)).put('./',new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}))};
self.addEventListener('install',e=>{e.waitUntil(fetch('./?v='+V,{cache:'reload',credentials:'same-origin'}).then(keep).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;   // data from Google is never touched
 if(/\/(version\.json|manifest\.webmanifest|sw\.js)$/.test(u.pathname))return;   // always fresh from the server
 if(r.mode==='navigate'){if(u.pathname!==HOME&&u.pathname!==HOME+'index.html')return;
  e.respondWith((async()=>{const c=await caches.open(C),m=await c.match('./');if(m)return m;const n=await fetch(new Request(r.url,{cache:'no-store',credentials:'same-origin'}));e.waitUntil(keep(n.clone()).catch(()=>{}));return n})());return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open(C).then(c=>c.put(r,cp))}return n})))});
