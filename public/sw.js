/* 汽修资料库 Service Worker：离线可用。
 * 壳与静态资源：stale-while-revalidate（先给缓存的，后台再更新，部署后不会钉死旧版）；
 * 列表 /api/items：网络优先，断网回上次缓存的列表；
 * 看过的文件 /api/file/<id>：缓存下来，没网也能再看（只缓存 inline 预览，?dl=1 下载不缓存，
 * 单个文件超过 50MB 不缓存，文件缓存最多留 40 个，满了删最早的）；
 * 图片缩略图 /api/thumb/<id>：单独缓存（最多 300 张），预览秒开、离线也能看；
 * 上传 / 写接口一律不拦截、不缓存。
 *
 * 教训（2026-12-10，v1 的 bug）：PDF 预览是按 256KB 一段一段取的（Range 请求），
 * v1 对 /api/file/ 一律 cache-first，又不区分 Range——Cache 的匹配只看 URL 不看
 * Range 头，于是缓存里的整份 200 会被拿去回每一段 Range 请求，pdf.js 每段都拿到
 * 文件开头的同一段字节，拼出来的文件是错的，预览就报“PDF 渲染失败”。
 * 所以：带 Range 头的请求一律不拦截、直接走网络；只缓存状态码 200 的完整响应。 */
const SHELL = 'rh-shell-v2';
const FILES = 'rh-files-v2';
const THUMBS = 'rh-thumbs-v1';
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
      .then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== FILES && k !== THUMBS).map(k => caches.delete(k))))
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

  /* 图片缩略图：缓存优先，看过的预览秒开、离线也能看（缩略图内容不变，不怕旧） */
  if (u.pathname.startsWith('/api/thumb/')) {
    e.respondWith(
      caches.match(request).then(async (hit) => {
        if (hit) return hit;
        const res = await fetch(request);
        if (res.status === 200) {
          const c = await caches.open(THUMBS);
          c.put(request, res.clone()).catch(() => {});
          trimCache(c, 300).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(request))
    );
    return;
  }

  /* 看过的文件：缓存优先（只缓存 inline 预览；下载和超大文件不缓存）。
   * 带 Range 头的分段请求一律不拦截：缓存匹配只看 URL，整份 200 一旦被拿去回
   * Range 请求，pdf.js 每段都会拿到文件开头的同一段字节，预览直接渲染失败。 */
  if (u.pathname.startsWith('/api/file/')) {
    if (u.searchParams.has('dl')) return;   // 下载走网络，不缓存
    if (request.headers.get('range')) return;   // 分段请求走网络，不缓存、不命中
    e.respondWith(
      caches.match(request).then(async (hit) => {
        if (hit) return hit;
        const res = await fetch(request);
        if (res.status === 200) {   // 只要完整响应；206 分段响应不进缓存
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
