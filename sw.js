// Keeps a copy of the app on the phone, so it opens fast and without a signal.
// Only the app itself is kept here. What is logged lives in the browser's storage and is not touched.
const VERSION = 'fitbod-aee4133a';
const FILES = ["./","./app-aee4133a.js","./fonts/Barlow_500Medium.bdffb48240a3383080812d6830ff6f54.ttf","./fonts/Barlow_700Bold.72871854aabdd7a79c4fc5038cb4faaf.ttf","./fonts/BarlowCondensed_800ExtraBold_Italic.789b77fd7ccff4079bc230485b366a0d.ttf","./fonts/MaterialCommunityIcons.6e435534bd35da5fef04168860a9b8fa.ttf","./manifest.webmanifest"];
const PATIENCE_MS = 2500;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('fitbod-') && n !== VERSION).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

/** The newest page when the network answers in time, otherwise the kept one. */
async function openPage() {
  const kept = await caches.match('./');
  const fresh = fetch('./', { cache: 'no-cache' });
  if (!kept) return fresh;
  const late = new Promise((resolve) => setTimeout(() => resolve(kept), PATIENCE_MS));
  return Promise.race([fresh.then((r) => (r.ok ? r : kept)).catch(() => kept), late]);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    request.mode === 'navigate' ? openPage() : caches.match(request).then((kept) => kept ?? fetch(request)),
  );
});
