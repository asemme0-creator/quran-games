// يحفظ الموقع على الجهاز ليعمل بدون نت بعد أول فتح
const V='quran-v1',F='quran-fonts',CORE=['./','index.html','quran.json','tajweed.json','icon.svg','amiri-quran.woff2','board/','board/pages.json','board/tajweed2.json','letters/','letters/naskh.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==F).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const font=/quran\.foundation|raw\.githubusercontent\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if(font){e.respondWith(caches.open(F).then(async c=>await c.match(r.url)||fetch(r).then(x=>{if(x.ok)c.put(r.url,x.clone());return x})));return}
  if(u.origin!==location.origin)return;
  // النت أولًا ليصل كل تحديث، والنسخة المحفوظة عند الانقطاع
  e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(async()=>await caches.match(r,{ignoreSearch:true})||Response.error()));
});
