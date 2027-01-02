const V="portfolio-v28";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("portfolio-")&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const pdf=id=>new Promise((ok,ko)=>{const r=indexedDB.open("portfolio",1);r.onupgradeneeded=()=>r.result.createObjectStore("pdf");r.onerror=()=>ko(r.error);r.onsuccess=()=>{const g=r.result.transaction("pdf").objectStore("pdf").get(id);g.onsuccess=()=>{r.result.close();ok(g.result)};g.onerror=()=>ko(g.error)}});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
const base=new URL("pdf/",self.registration.scope).pathname;
if(u.origin===location.origin&&u.pathname.startsWith(base)){e.respondWith((k=>pdf(k).then(b=>b||pdf(k.replace(/\.[ts]$/,""))))(decodeURIComponent(u.pathname.slice(base.length))).then(b=>b?new Response(b,{headers:{"Content-Type":b.type||"application/pdf"}}):new Response("Fichier introuvable",{status:404})));return}
const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(u.origin!==location.origin&&!font)return;
// réseau d'abord (mises à jour), cache si hors ligne
e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==="opaque"){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:!font}).then(r=>r||Response.error())))});
