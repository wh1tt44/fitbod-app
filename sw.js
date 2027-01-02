// Keeps a copy of the app on the phone, so it opens fast and without a signal.
// Only the app itself is kept here. What is logged lives in the browser's storage and is not touched.
const VERSION = 'fitbod-8eb02595';
const FILES = ["./","./app-8eb02595.js","./fonts/Barlow_500Medium.bdffb48240a3383080812d6830ff6f54.ttf","./fonts/Barlow_700Bold.72871854aabdd7a79c4fc5038cb4faaf.ttf","./fonts/BarlowCondensed_800ExtraBold_Italic.789b77fd7ccff4079bc230485b366a0d.ttf","./fonts/MaterialCommunityIcons.6e435534bd35da5fef04168860a9b8fa.ttf","./fonts/AntDesign.3f78af31cca60105799838a1a7a59fbd.ttf","./fonts/Entypo.31b5ffea3daddc69dd01a1f3d6cf63c5.ttf","./fonts/EvilIcons.140c53a7643ea949007aa9a282153849.ttf","./fonts/Feather.ca4b48e04dc1ce10bfbddb262c8b835f.ttf","./fonts/Fontisto.b49ae8ab2dbccb02c4d11caaacf09eab.ttf","./fonts/FontAwesome.b06871f281fee6b241d60582ae9369b9.ttf","./fonts/FontAwesome5_Regular.1f77739ca9ff2188b539c36f30ffa2be.ttf","./fonts/FontAwesome5_Solid.605ed7926cf39a2ad5ec2d1f9d391d3d.ttf","./fonts/FontAwesome5_Brands.3b89dd103490708d19a95adcae52210e.ttf","./fonts/FontAwesome6_Regular.370dd5af19f8364907b6e2c41f45dbbf.ttf","./fonts/FontAwesome6_Solid.adec7d6f310bc577f05e8fe06a5daccf.ttf","./fonts/FontAwesome6_Brands.56c8d80832e37783f12c05db7c8849e2.ttf","./fonts/Foundation.e20945d7c929279ef7a6f1db184a4470.ttf","./fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf","./fonts/MaterialIcons.4e85bc9ebe07e0340c9c4fc2f6c38908.ttf","./fonts/Octicons.871378c6eab492a3e689a9385dc45a12.ttf","./fonts/SimpleLineIcons.d2285965fe34b05465047401b8595dd0.ttf","./fonts/Zocial.1681f34aaca71b8dfb70756bca331eb2.ttf","./manifest.webmanifest"];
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
