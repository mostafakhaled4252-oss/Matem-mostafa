// ─────────────────────────────────────────────
//  Service Worker — مطعم القصر PWA
// ─────────────────────────────────────────────
const CACHE_NAME = "restaurant-qsr-v1";

// الملفات التي تُحفظ في الكاش عند التثبيت
const PRECACHE_URLS = ["/"];

// ─── Install: حفظ الصفحة الرئيسية في الكاش ───
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// ─── Activate: حذف الكاشات القديمة ───
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ─── Fetch: Network First ثم Fallback للكاش ───
self.addEventListener("fetch", (event) => {
  // تجاهل طلبات Telegram API (لا نريد كاشها)
  if (event.request.url.includes("api.telegram.org")) return;
  // تجاهل طلبات QR code API
  if (event.request.url.includes("qrserver.com")) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // نسخ الاستجابة للكاش إذا كانت ناجحة
        if (response && response.status === 200 && response.type === "basic") {
          const cloned = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, cloned);
          });
        }
        return response;
      })
      .catch(() => {
        // في حال انقطاع الإنترنت، إرجاع النسخة المحفوظة
        return caches.match(event.request).then(
          (cached) => cached || caches.match("/")
        );
      })
  );
});
