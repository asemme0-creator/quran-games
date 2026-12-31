// يفك تشفير ملفات الموقع على جهاز المسموح لهم فقط
const V='lock-v1',F='quran-fonts',B=new URL('./',self.location).pathname,OPEN=/^(sw\.js|gate\.js|fb\.js|config\.js|icon.*|preview\.png|admin\/.*|robots\.txt|e\/.*)$/;
const MT={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',mp3:'audio/mpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
const idb=(m,f)=>new Promise((r,j)=>{const q=indexedDB.open('gate',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onerror=()=>j(q.error);q.onsuccess=()=>{const t=q.result.transaction('k',m),x=f(t.objectStore('k'));t.oncomplete=()=>{q.result.close();r(x.result)};t.onerror=()=>j(t.error)}});
let K=null;const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const key=async()=>{if(K)return K;const s=await idb('readonly',o=>o.get('key')).catch(()=>null);if(!s)return null;const raw=un(s);return K={raw,k:await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])}};
const drop=async()=>{K=null;await idb('readwrite',o=>{o.delete('exp');return o.delete('key')}).catch(()=>{});await caches.delete(V)};
const nameOf=async(k,p)=>{const t=new TextEncoder().encode(p),b=new Uint8Array(k.raw.length+t.length);b.set(k.raw);b.set(t,k.raw.length);return[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,14).map(x=>x.toString(16).padStart(2,'0')).join('')};
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==F).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='v')e.ports[0].postMessage(V);if(e.data==='reset'){K=null;e.ports[0]?.postMessage(1)}if(e.data==='drop')e.waitUntil(drop().then(()=>e.ports[0]?.postMessage(1)))});
const gate=()=>fetch(B+'index.html',{cache:'no-cache'}).catch(()=>new Response('<!doctype html><meta charset=utf-8><body style="font:700 24px Tahoma;text-align:center;padding:20vh 20px;direction:rtl">افتح الإنترنت مرة واحدة لتسجيل الدخول.',{headers:{'content-type':MT.html}}));
const serve=async(r,u,ev)=>{let p=decodeURIComponent(u.pathname.slice(B.length));const nav=r.mode==='navigate',k=await key();if(nav&&k){const x=await idb('readonly',o=>o.get('exp')).catch(()=>0);if(x&&Date.now()>x)return gate()}if(!k)return nav?gate():new Response('',{status:403});
 if(p===''||p.endsWith('/'))p+='index.html';const id=B+'e/'+await nameOf(k,p),ext=p.split('.').pop(),c=await caches.open(V);let x;
 // نسخة الجهاز تفتح فورًا إذا تأخر النت، والجديد يُحفظ في الخلفية للمرة القادمة
 const old=await c.match(id),net=fetch(id+u.search.replace(/[^\w=?&.-]/g,''),/^(html|json|js)$/.test(ext)?{cache:'no-cache'}:{}).then(async r=>{if(!r.ok)return{s:r.status};const b=await r.arrayBuffer();c.put(id,new Response(b.slice(0))).catch(()=>{});return{s:200,b}}).catch(()=>null);ev?.waitUntil(net);
 x=old?await Promise.race([net,new Promise(z=>setTimeout(()=>z(null),ext==='html'?3000:2000))]):await net;if((!x||x.s!==200&&x.s!==404)&&old)x={s:200,b:await old.arrayBuffer()};if(!x)return nav?gate():Response.error();if(x.s===404){if(nav){await drop();return gate()}return new Response('',{status:404})}if(x.s!==200)return new Response('',{status:x.s});
 let d;try{const b=new Uint8Array(x.b);d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k.k,b.subarray(12))}catch{await drop();return nav?gate():new Response('',{status:403})}
 const h={'content-type':MT[ext]||'application/octet-stream','accept-ranges':'bytes','cache-control':'no-store'},g=/^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range')||'');
 if(g&&(g[1]||g[2])){const n=d.byteLength,s=g[1]?+g[1]:Math.max(0,n-g[2]),e=g[1]&&g[2]?Math.min(+g[2],n-1):n-1;if(s>=n)return new Response('',{status:416,headers:{'content-range':'bytes */'+n}});return new Response(d.slice(s,e+1),{status:206,headers:{...h,'content-range':`bytes ${s}-${e}/${n}`,'content-length':String(e+1-s)}})}
 return new Response(d,{headers:{...h,'content-length':String(d.byteLength)}})};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(/quran\.foundation|raw\.githubusercontent\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host)){e.respondWith(caches.open(F).then(async c=>await c.match(r.url)||fetch(r).then(x=>{if(x.ok)c.put(r.url,x.clone());return x})));return}
 if(u.origin!==location.origin||!u.pathname.startsWith(B))return;const p=u.pathname.slice(B.length);if(OPEN.test(p)||p==='admin')return;e.respondWith(serve(r,u,e))});
