// Ưu tiên mạng (luôn lấy bản mới), mất mạng thì dùng bản đã lưu.
const C='lop-van-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['quan-ly.html','qrcode.js','icons/icon-192.png']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const k=res.clone();caches.open(C).then(c=>c.put(r.url.replace(/\?t=\d+$/,''),k))}return res}).catch(()=>caches.match(r.url.replace(/\?t=\d+$/,''))))});
// bấm vào thông báo "Điểm danh" thì mở app ở tab điểm danh
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'quan-ly.html#diem-danh',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{const w=ws.find(x=>x.url.includes('quan-ly.html'));if(w){w.navigate(u).catch(()=>{});return w.focus()}return clients.openWindow(u)}))});
