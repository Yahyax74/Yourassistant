const V="yourlog-3.13.11";const FILES=["./","index.html","cpx.js?v=3.13.11","cpx2.js?v=3.13.11","r3rx.js?v=3.13.11","rxcards.js?v=3.13.11","planlink.js?v=3.13.11","planchoice.js?v=3.13.11","sexfilter.js?v=3.13.11","i18n.js?v=3.13.11","qin.js?v=3.13.11","manifest.webmanifest","icons/icon-192.png","icons/favicon-32.png","icons/favicon-48.png","icons/maskable-512.png","icons/icon-512.png","icons/apple-touch-icon.png","fonts/inter-latin.woff2","fonts/inter-latin-ext.woff2","fonts/noto-kufi-arabic.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:"reload"})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=="yourlog-un-v1").map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const u=new URL(e.request.url);
 if(u.pathname.indexOf("/un/")>-1){
   if(/(sx\.jsonl\.gz|index\.jsonl|manifest\.json)$/.test(u.pathname)){
     e.respondWith(caches.open("yourlog-un-v1").then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>new Response("",{status:504})))));
     return;
   }
   e.respondWith(fetch(e.request).catch(()=>new Response("",{status:504})));return;
 }
 /* App shell and scripts: network first so a new version is what the
    user actually sees when online; cache is the offline fallback.
    (Stale-while-revalidate kept serving the previous index, which is
    how a fixed Settings page still looked blank in preview.) */
 const shell=e.request.mode==="navigate"||/\.(html|js)$/.test(u.pathname)||u.pathname.endsWith("/");
 if(shell){
   e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{
     if(r&&r.ok){const c=r.clone();caches.open(V).then(ca=>ca.put(e.request,c)).catch(()=>{})}
     return r;
   }).catch(()=>caches.match(e.request).then(m=>m||caches.match("index.html"))));
   return;
 }
 e.respondWith(caches.match(e.request).then(m=>{
   const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(V).then(ca=>ca.put(e.request,c)).catch(()=>{})}return r}).catch(()=>null);
   e.waitUntil(net);return m||net.then(r=>r||caches.match("index.html"));
 }));
});
