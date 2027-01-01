// Scriptorium Service Worker — Cache Offline Versionado
const CACHE_NAME = 'scriptorium-v5.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './data/bible/books-66.json',
  './data/bible/book-guides.json',
  './data/bible/commentaries.json',
  './data/bible/academic-commentaries-guide.json',
  './data/bible/lexicon.json',
  './data/bible/atlas.json',
  './data/study/starter-pack.json',
  './data/study/couple-study.json',
  './data/coram-deo/studio-hub.json',
  './data/history/timeline.json',
  './data/theology/modules-12.json',
  './data/theology/primary-sources.json',
  './data/theology/century-21.json',
  './data/prayers/historical-prayers.json',
  './data/encyclopedia/spiritual-themes.json',
  './data/sources/digital-libraries.json',
  './js/app.js',
  './js/modules/coram-deo.js',
  './js/modules/couple-study.js',
  './js/core/db.js',
  './js/core/sm2.js',
  './js/core/backup.js',
  './js/core/ai-adapter.js',
  './js/core/utils.js',
  './js/modules/dashboard.js',
  './js/modules/planner.js',
  './js/modules/library-bible.js',
  './js/modules/bible-reader.js',
  './js/modules/lexicon.js',
  './js/modules/atlas.js',
  './js/modules/timeline.js',
  './js/modules/reports.js',
  './js/modules/notebook.js',
  './js/modules/flashcards.js',
  './js/modules/active-learning.js',
  './js/modules/theology-library.js',
  './js/modules/century-21.js',
  './js/modules/encyclopedia.js',
  './js/modules/knowledge-graph.js',
  './js/modules/settings-backup.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
