// Ưu tiên mạng (luôn lấy bản mới), mất mạng thì dùng bản đã lưu.
const C='lop-van-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['quan-ly.html','qrcode.js','icons/icon-192.png']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const k=res.clone();caches.open(C).then(c=>c.put(r.url.replace(/\?t=\d+$/,''),k))}return res}).catch(()=>caches.match(r.url.replace(/\?t=\d+$/,''))))});
