/* 汽修资料库 Service Worker：离线可用。
 * 壳与静态资源：stale-while-revalidate（先给缓存的，后台再更新，部署后不会钉死旧版）；
 * 列表 /api/items：网络优先，断网回上次缓存的列表；
 * 看过的文件 /api/file/<id>：缓存下来，没网也能再看（只缓存 inline 预览，?dl=1 下载不缓存，
 * 单个文件超过 50MB 不缓存，文件缓存最多留 40 个，满了删最早的）；
 * 上传 / 写接口一律不拦截、不缓存。 */
const SHELL = 'rh-shell-v1';
const FILES = 'rh-files-v1';
const APP_SHELL = [
  '/', '/index.html', '/manifest.webmanifest',
  '/codes.js', '/fc-codes.js', '/bosch-codes.js',
  '/vendor/pdf.min.js', '/vendor/pdf.worker.min.js',
  '/assets/js/cad-viewer.js', '/assets/js/doc-viewer.js',
  '/icons/icon-192.png', '/icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== FILES).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimCache(cache, max) {
  const keys = await cache.keys();
  if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map(k => cache.delete(k)));
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const u = new URL(request.url);
  if (u.origin !== self.location.origin) return;

  /* 列表：网络优先，断网回缓存 */
  if (u.pathname === '/api/items') {
    e.respondWith(
      fetch(request).then(async (res) => {
        if (res.ok) {
          const c = await caches.open(SHELL);
          c.put(request, res.clone()).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(request))
    );
    return;
  }

  /* 看过的文件：缓存优先（只缓存 inline 预览；下载和超大文件不缓存） */
  if (u.pathname.startsWith('/api/file/')) {
    if (u.searchParams.has('dl')) return;   // 下载走网络，不缓存
    e.respondWith(
      caches.match(request).then(async (hit) => {
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok) {
          const len = Number(res.headers.get('content-length') || 0);
          if (!len || len <= 50 * 1024 * 1024) {
            const c = await caches.open(FILES);
            c.put(request, res.clone()).catch(() => {});
            trimCache(c, 40).catch(() => {});
          }
        }
        return res;
      }).catch(() => caches.match(request))
    );
    return;
  }

  /* 标定查询、写接口、其他 API：不拦截，走网络 */
  if (u.pathname.startsWith('/api/')) return;

  /* 壳与静态资源：先给缓存的，后台更新 */
  e.respondWith(
    caches.match(request, { ignoreSearch: u.pathname === '/' || u.pathname === '/index.html' }).then((hit) => {
      const net = fetch(request).then(async (res) => {
        if (res.ok) {
          const c = await caches.open(SHELL);
          c.put(request, res.clone()).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
