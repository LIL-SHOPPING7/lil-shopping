/* Lil Shopping — Service Worker (PWA)
 يخزن واجهة المنصة لكي تتثبت كتطبيق وتفتح بسرعة، وياجعل إشعارات
 الطلبات الجديدة (النقر على الإشعار يفتح لوحة التحكم).
 ملاحظة بحدثحة: الإشعار عندما تكون المنصة مغلقة تماماً يحتاج Push
 من خادم (VAPID) — الآن الإشعارات تعمل واللوحة مفتوحة ولا
 التطبيق مثبت في الخلفية، بالمزامنة كل 30 ثانية. */
const CACHE = "lil-shopping-v85";
const SHELL = ["./", "index.html", "styles.css?v=102", "app.js?v=102", "config.js",
 "communes.js", "manifest.webmanifest", "assets/logo.png",
 "assets/icon-192.png", "assets/icon-512.png",
 "assets/banner-robe-purple.webp", "assets/banner-bag-black.webp",
 "assets/banner-robe-blue.webp", "assets/banner-bag-beige.webp",
 "assets/banner-robe-burgundy.webp", "assets/banner-bag-brown.webp",
 "assets/banner-robe-teal.webp", "assets/banner-robe-black.webp"];

self.addEventListener("install", e => {
 e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
 e.waitUntil(caches.keys()
 .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
 .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
 const url = new URL(e.request.url);
 // طلبات Supabase والـAPI: الشبكة مباشرة، ما تتخزنش أبداً
 if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
 // الصفحات: الشبكة أولاً (آخر نسخة)، والكاش إذا لا يوجد انترنت
 if (e.request.mode === "navigate") {
 e.respondWith(fetch(e.request)
 .then(r => { const copy = r.clone();
 caches.open(CACHE).then(c => c.put("index.html", copy)); return r; })
 .catch(() => caches.match("index.html")));
 return;
 }
 // الملفات الثابتة: الكاش أولاً مع تحديث في الخلفية
 e.respondWith(caches.match(e.request).then(hit => {
 const net = fetch(e.request).then(r => {
 if (r.ok) { const copy = r.clone();
 caches.open(CACHE).then(c => c.put(e.request, copy)); }
 return r;
 }).catch(() => hit);
 return hit || net;
 }));
});
self.addEventListener("notificationclick", e => {
 e.notification.close();
 const target = (e.notification.data && e.notification.data.url) || "./#/admin/orders";
 e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
 for (const c of list) {
 if ("focus" in c) { c.navigate(target); return c.focus(); }
 }
 return clients.openWindow(target);
 }));
});
