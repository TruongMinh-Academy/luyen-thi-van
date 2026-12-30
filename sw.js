/* Trang: lấy bản mới, mạng chậm quá 2,5 giây hoặc mất mạng thì mở bản đã lưu. Tệp có ?v= và phông chữ: dùng bản đã lưu ngay. Đổi tệp thì tăng ?v= ở index.html, quan-ly.html. */
const KHO = 'lop-van-v3', TRANG = ['index.html', 'quan-ly.html'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then(c => c.addAll(TRANG)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KHO && x !== 'lop-van-phien').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('data.json')) return;
  if (u.searchParams.has('v') || /\.(woff2|png)$/.test(u.pathname)) return e.respondWith(caches.match(r).then(c => c || fetch(r).then(t => { if (t.ok) { const k = t.clone(); caches.open(KHO).then(c => c.put(r, k)); } return t; })));
  if (r.mode !== 'navigate') return;
  const ten = u.pathname.endsWith('quan-ly.html') ? 'quan-ly.html' : /\/(index\.html)?$/.test(u.pathname) ? 'index.html' : null; if (!ten) return;
  e.respondWith(caches.open(KHO).then(async c => { const cu = await c.match(ten), mang = fetch(r).then(t => { if (t.ok) c.put(ten, t.clone()); return t; }); return cu ? Promise.race([mang.catch(() => cu.clone()), new Promise(k => setTimeout(() => k(cu.clone()), 2500))]) : mang; }));
});
/* Thông báo đẩy không mang nội dung: nhận tín hiệu rồi hỏi máy chủ bằng phiên của cô (app cất phiên vào kho 'lop-van-phien'). */
self.addEventListener('push', e => e.waitUntil((async () => {
  let ds = [];
  try { const p = await (await (await caches.open('lop-van-phien')).match('phien')).json(), r = await (await fetch(p.mayChu, { method: 'POST', body: JSON.stringify({ viec: 'tinMoi', tk: p.tk, may: p.may }) })).json(); if (r.ok) ds = r.ds; } catch (x) { /* mất mạng */ }
  if (!ds.length) ds = [{ t: 'Lớp Văn cô Thảo', n: 'Có tin mới, cô mở app để xem.', d: '' }];
  await Promise.all(ds.slice(0, 5).map((o, i) => self.registration.showNotification(o.t, { body: o.n, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: o.id || 'tin' + i, data: { d: o.d || '' } })));
  for (const w of await clients.matchAll({ type: 'window' })) w.postMessage('co-tin');
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const u = new URL('quan-ly.html#' + (e.notification.data && e.notification.data.d || 'tien-ve'), self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { const w = ws.find(x => x.url.includes('quan-ly.html')); if (w) { w.navigate(u).catch(() => {}); return w.focus(); } return clients.openWindow(u); })); });
