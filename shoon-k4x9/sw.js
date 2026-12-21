/* v26: no interception at all. This worker only cleans up old caches and removes itself, so the app always opens straight from the network. */
const V='shoon-v27';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{for(const k of await caches.keys())if(k.startsWith("shoon-"))await caches.delete(k)}catch(x){}
  try{await self.registration.unregister()}catch(x){}
})())});
