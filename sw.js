const CACHE_PREFIX = 'as-trainer-';
const CACHE_NAME = CACHE_PREFIX + '76af77598c';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const STATIC_ASSETS = ["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png","./icon-192-maskable.png","./icon-512-maskable.png","./stickers/actions.webp","./stickers/all.webp","./stickers/animals.webp","./stickers/body.webp","./stickers/calendar.webp","./stickers/cleaning.webp","./stickers/clothing.webp","./stickers/cooking.webp","./stickers/counters.webp","./stickers/dailylife.webp","./stickers/describing.webp","./stickers/directions.webp","./stickers/emergency.webp","./stickers/family.webp","./stickers/feelings.webp","./stickers/food.webp","./stickers/form_can.webp","./stickers/form_did.webp","./stickers/form_didnt.webp","./stickers/form_lets.webp","./stickers/form_mayi.webp","./stickers/form_nai.webp","./stickers/form_not.webp","./stickers/form_now.webp","./stickers/form_please.webp","./stickers/form_shall.webp","./stickers/form_ta.webp","./stickers/form_want.webp","./stickers/grammar.webp","./stickers/greetings.webp","./stickers/health.webp","./stickers/hobbies.webp","./stickers/home.webp","./stickers/kitchen.webp","./stickers/mastered.webp","./stickers/nature.webp","./stickers/numbers.webp","./stickers/objects.webp","./stickers/onomatope.webp","./stickers/phrases.webp","./stickers/places.webp","./stickers/school.webp","./stickers/shopping.webp","./stickers/social.webp","./stickers/sports.webp","./stickers/tech.webp","./stickers/time.webp","./stickers/transport.webp","./stickers/travel.webp","./stickers/verbpairs.webp","./stickers/weather.webp","./stickers/work.webp","./audio/voices.json?v=9b322ebffe"];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS.map(u => new Request(u, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  /* v8.27 offline pass — Google Fonts are the only cross-origin assets; cache
     them cache-first after the first online visit so typography survives
     offline. All other cross-origin requests (the AI APIs) stay untouched. */
  if (url.origin !== location.origin) {
    if (FONT_HOSTS.includes(url.hostname) && req.method === 'GET') {
      event.respondWith(
        caches.match(req).then(cached => cached || fetch(req).then(res => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return res;
        }))
      );
    }
    return;
  }

  if (req.mode === 'navigate' || url.pathname.endsWith('index.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => {
      if (res.ok && url.origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
