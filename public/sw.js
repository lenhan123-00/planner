/* Service Worker — chỉ dùng để hiển thị thông báo (Notification).
   Không còn cache giao diện: trước đây cache-first có thể khiến người dùng
   bị kẹt ở bản cũ sau khi deploy. Nay mọi request đi thẳng ra mạng.
   Lưu ý: đây KHÔNG phải push notification từ máy chủ — trang phải đang mở
   trong trình duyệt thì mới nhắc được. */

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'SHOW_REMINDER') return;
  const { title, body, tag } = data.payload || {};
  self.registration.showNotification(title || 'Nhắc lịch', {
    body: body || '',
    tag: tag,
    icon: 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 192 192\'%3E%3Crect width=\'192\' height=\'192\' rx=\'36\' fill=\'%23211C16\'/%3E%3Ctext x=\'96\' y=\'132\' font-size=\'112\' text-anchor=\'middle\' fill=\'%23F7F5F0\' font-family=\'serif\'%3EK%3C/text%3E%3C/svg%3E',
    requireInteraction: false,
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) return c.focus(); }
      if (clients.openWindow) return clients.openWindow('./index.html');
    })
  );
});
