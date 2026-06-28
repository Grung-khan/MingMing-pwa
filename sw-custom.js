importScripts('./workbox-b28c1033.js');

const { precacheAndRoute, setCacheNameDetails } = self.__WB_MANIFEST
  ? {}
  : { precacheAndRoute: () => {} };

// The injectManifest plugin replaces this line with the precache manifest
const manifest = self.__WB_MANIFEST;
if (manifest) {
  precacheAndRoute(manifest);
}

self.skipWaiting();
self.clientsClaim();

// Intercept /local-databases/ requests and serve from IndexedDB
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (!url.pathname.includes('/local-databases/')) return;

  event.respondWith(serveFromIndexedDB(event.request, url));
});

async function serveFromIndexedDB(request, url) {
  try {
    const pathMatch = url.pathname.match(/\/local-databases\/(.+)/);
    if (!pathMatch) return fetch(request);

    const idbKey = decodeURIComponent(pathMatch[1]);
    const db = await openDB();
    const blob = await getBlob(db, idbKey);
    db.close();

    if (blob) {
      const ext = idbKey.split('.').pop().toLowerCase();
      const mime = {
        png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
        gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp',
        ico: 'image/x-icon', db: 'application/octet-stream',
        sqlite: 'application/octet-stream', sqlite3: 'application/octet-stream',
        bin: 'application/octet-stream',
      }[ext] || 'application/octet-stream';

      return new Response(blob, {
        status: 200,
        headers: { 'Content-Type': mime, 'Content-Length': blob.size },
      });
    }

    // Not found in IndexedDB — return 204 for images to avoid console noise
    const isMedia = /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(idbKey);
    if (isMedia) return new Response(null, { status: 204 });
    return fetch(request);
  } catch (e) {
    return new Response(null, { status: 500 });
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('MingMingPWADB', 1);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('databaseFiles')) {
        db.createObjectStore('databaseFiles');
      }
    };
  });
}

function getBlob(db, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('databaseFiles', 'readonly');
    const req = tx.objectStore('databaseFiles').get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
