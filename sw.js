/* =========================================================
   sw.js — Service Worker: ให้เปิดเกมได้แม้เน็ตหลุด + ได้ไฟล์ใหม่เสมอ

   หลักการ "เน็ตก่อน แคชทีหลัง" (network-first):
   - มีเน็ต → โหลดไฟล์ล่าสุดจากเซิร์ฟเวอร์ (แก้โค้ดแล้ว Winter เห็นทันที)
     แล้วเก็บสำเนาไว้ในแคช
   - ไม่มีเน็ต → ใช้สำเนาในแคชแทน

   หมายเหตุ: คำขอเช็กเวลา (HEAD) และ API เวลาภายนอก ไม่ผ่านแคชเด็ดขาด
   เพื่อไม่ให้ได้เวลาเก่าค้างแคช (กันโกงวันที่)

   ถ้าแก้ไฟล์แล้วอยากล้างแคชเก่าทั้งหมด: เปลี่ยนเลข VERSION
   ========================================================= */

const VERSION = 'winter-v9';

// ไฟล์หลักที่โหลดเก็บไว้ตั้งแต่ครั้งแรก
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/config.js',
  'js/collage.js',
  'js/time.js',
  'js/snow.js',
  'js/sound.js',
  'js/db.js',
  'js/camera.js',
  'js/quests.js',
  'js/verify.js',
  'js/album.js',
  'js/ending.js',
  'js/game.js',
  'js/app.js',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// ลบแคชเวอร์ชันเก่าทิ้ง
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;          // HEAD เช็กเวลา → ปล่อยผ่าน
  const url = new URL(req.url);
  if (url.searchParams.has('now')) return;   // คำขอเวลา → ปล่อยผ่าน

  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !isFont) return;        // API เวลาภายนอก ฯลฯ → ปล่อยผ่าน

  event.respondWith(
    // no-cache = ถามเซิร์ฟเวอร์ทุกครั้ง ไม่ใช้สำเนาเก่า 10 นาทีที่ GitHub Pages ให้เบราว์เซอร์เก็บไว้
    fetch(sameOrigin ? new Request(req, { cache: 'no-cache' }) : req)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        // ไม่มีเน็ต → หาในแคช (ไม่สน ?test=... ท้าย URL)
        caches.match(req, { ignoreSearch: true })
          .then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
      )
  );
});
