const V='campogis-v10',
SHELL=['./','./index.html','./manifest.json','./icon.svg','./icons/apple-touch-icon.png','./icons/favicon-32.png','./icons/icon-72.png','./icons/icon-96.png','./icons/icon-128.png','./icons/icon-144.png','./icons/icon-152.png','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-384.png','./icons/icon-512.png'],
LIBS=['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/proj4js/2.9.2/proj4.js','https://cdn.jsdelivr.net/npm/@tmcw/togeojson@5.8.1/dist/togeojson.umd.js','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'],
OFF='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CampoGIS</title><body style="background:#121212;color:#eee;font:16px system-ui;padding:24px"><h2>CampoGIS</h2><p>O app ainda não foi guardado para uso offline neste aparelho. Conecte-se à internet uma vez, abra o CampoGIS e aguarde alguns segundos.</p>';
self.addEventListener('install',e=>{e.waitUntil((async()=>{try{const c=await caches.open(V);await Promise.allSettled([...SHELL.map(u=>c.add(u)),...LIBS.map(u=>c.add(new Request(u,{mode:'cors'})))])}catch{}self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{try{for(const k of await caches.keys())if(k!==V&&k!=='campogis-tiles')await caches.delete(k)}catch{}await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;let u;try{u=new URL(q.url)}catch{return}
 if(!/^https?:$/.test(u.protocol)||/arcgisonline\.com$/.test(u.hostname))return;
 e.respondWith((async()=>{try{
  const c=await caches.open(V),nav=q.mode==='navigate';
  let r=await c.match(q,{ignoreSearch:nav});
  if(!r&&nav)r=(await c.match('./index.html'))||(await c.match('./'));
  const net=fetch(q).then(x=>{if(x&&x.ok&&(x.type==='basic'||x.type==='cors'))c.put(q,x.clone()).catch(()=>{});return x}).catch(()=>null);
  if(r){e.waitUntil(net);return r}
  const x=await net;if(x)return x;
  return nav?new Response(OFF,{headers:{'Content-Type':'text/html;charset=utf-8'}}):new Response('',{status:504,statusText:'Offline'})
 }catch{return q.mode==='navigate'?new Response(OFF,{headers:{'Content-Type':'text/html;charset=utf-8'}}):new Response('',{status:504})}})())});
