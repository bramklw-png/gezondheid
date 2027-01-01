// Ontvangt de dagelijkse quote en toont die als melding. Bewaart geen pagina's, zodat updates meteen werken.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let d={};try{d=e.data.json()}catch{}
  const tekst=typeof d.tekst==='string'&&d.tekst?d.tekst:'Eén kleine stap is vandaag genoeg.';
  try{const c=await caches.open('melding');await c.put('./laatste-melding',new Response(JSON.stringify({ts:Date.now(),tekst})))}catch{}
  await self.registration.showNotification(d.titel||'Goedemorgen Tess',{body:tekst,icon:'icon.png',tag:'motivatie'});
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(l[0])return l[0].focus();
  return self.clients.openWindow('gezondheid.html');
})())});
