const C="mes108-v2",F=["./", "index.html", "stockage.js", "sauvegarde.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "lib/jspdf.umd.min.js", "lib/jspdf.plugin.autotable.min.js", "fonts/fredoka-600.woff2", "fonts/nunito-400.woff2", "fonts/nunito-700.woff2"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("mes108-")&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("index.html"):Response.error()))))});
