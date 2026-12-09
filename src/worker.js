/**
 * 汽修资料库 — Worker（前端 + API + R2 一体）
 * 绑定：BUCKET (R2)，密钥：ADMIN_KEY
 */

const INDEX_KEY = '_meta/index.json';
const JSON_CT = 'application/json;charset=utf-8';

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': JSON_CT, 'cache-control': 'no-store' }
});

/* ---------- 索引读写（同 isolate 内串行，防并发覆盖） ---------- */
let _chain = Promise.resolve();
function withLock(fn) {
  const p = _chain.then(fn, fn);
  _chain = p.catch(() => { });
  return p;
}

async function loadIndex(env) {
  const obj = await env.BUCKET.get(INDEX_KEY);
  if (!obj) return { version: 1, items: [] };
  try {
    const d = JSON.parse(await obj.text());
    if (!Array.isArray(d.items)) d.items = [];
    return d;
  } catch { return { version: 1, items: [] }; }
}

async function saveIndex(env, idx) {
  await env.BUCKET.put(INDEX_KEY, JSON.stringify(idx), {
    httpMetadata: { contentType: 'application/json' }
  });
}

/* ---------- 鉴权 ---------- */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function authed(req, env) {
  const k = req.headers.get('x-admin-key') || '';
  return !!env.ADMIN_KEY && safeEqual(k, env.ADMIN_KEY);
}

/* ---------- 工具 ---------- */
const enc = encodeURIComponent;
/* 内容指纹：码表更新后 etag 跟着变，避免被 24 小时缓存钉死 */
function etagOf(src, tag) {
  let h = 5381;
  for (let i = 0; i < src.length; i += 7) h = ((h * 33) ^ src.charCodeAt(i)) >>> 0;
  return `"${tag}-${src.length.toString(36)}-${h.toString(36)}"`;
}
function safeName(n) {
  return String(n || 'file').replace(/[\\/:*?"<>|\r\n\t]/g, '_').slice(0, 120) || 'file';
}
function disp(kind, name) {
  const ascii = name.replace(/[^\x20-\x7e]/g, '_');
  return `${kind}; filename="${ascii}"; filename*=UTF-8''${enc(name)}`;
}

/* ---------- 主逻辑 ---------- */
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;

    try {
      /* 静态页 */
      if (p === '/' || p === '/index.html') {
        return new Response(INDEX_HTML, {
          headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-cache' }
        });
      }

      /* 故障码数据库（独立数据文件，前端按需加载） */
      if (p === '/codes.js') {
        return new Response(CODES_SRC, {
          headers: {
            'content-type': 'application/javascript;charset=utf-8',
            'cache-control': 'public, max-age=3600',
            'etag': etagOf(CODES_SRC, 'codes')
          }
        });
      }

      /* 康明斯 FC 码库（独立数据文件，前端按需加载） */
      if (p === '/fc-codes.js') {
        return new Response(FC_SRC, {
          headers: {
            'content-type': 'application/javascript;charset=utf-8',
            'cache-control': 'public, max-age=3600',
            'etag': etagOf(FC_SRC, 'fc')
          }
        });
      }

      /* 列表 */
      if (p === '/api/items' && req.method === 'GET') {
        const idx = await loadIndex(env);
        return json({ items: idx.items });
      }

      /* 校验密钥 */
      if (p === '/api/verify') {
        return authed(req, env) ? json({ ok: true }) : json({ error: '密钥不对' }, 401);
      }

      /* 上传 */
      if (p === '/api/upload' && req.method === 'PUT') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        let meta = {};
        try { meta = JSON.parse(decodeURIComponent(req.headers.get('x-meta') || '%7B%7D')); } catch { }
        const name = safeName(decodeURIComponent(req.headers.get('x-file-name') || 'file'));
        const id = crypto.randomUUID();
        const key = `files/${id}/${name}`;
        const size = Number(req.headers.get('content-length') || 0);
        const ct = req.headers.get('content-type') || 'application/octet-stream';

        const put = await env.BUCKET.put(key, req.body, {
          httpMetadata: { contentType: ct, contentDisposition: disp('inline', name) },
          customMetadata: { id, name }
        });

        const item = {
          id,
          title: String(meta.title || name).slice(0, 200),
          brand: String(meta.brand || ''), series: String(meta.series || ''), year: String(meta.year || ''),
          engine: String(meta.engine || ''), system: String(meta.system || ''), after: String(meta.after || ''),
          kind: String(meta.kind || ''), code: String(meta.code || '').toUpperCase(),
          tags: Array.isArray(meta.tags) ? meta.tags.slice(0, 12) : [],
          note: (meta.note || '').slice(0, 1000),
          fileName: name, fileType: ct, size: (put && put.size) || size || 0, key,
          owner: meta.owner || '',
          createdAt: new Date().toISOString()
        };

        await withLock(async () => {
          const idx = await loadIndex(env);
          idx.items.unshift(item);
          await saveIndex(env, idx);
        });
        return json({ ok: true, item });
      }

      /* 删除 */
      if (p.startsWith('/api/items/') && req.method === 'DELETE') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const id = p.slice('/api/items/'.length);
        const res = await withLock(async () => {
          const idx = await loadIndex(env);
          const i = idx.items.findIndex(x => x.id === id);
          if (i < 0) return null;
          const [item] = idx.items.splice(i, 1);
          await saveIndex(env, idx);
          return item;
        });
        if (!res) return json({ error: '没找到这条' }, 404);
        if (res.key) await env.BUCKET.delete(res.key);
        return json({ ok: true });
      }

      /* 文件读取 / 下载 */
      if (p.startsWith('/api/file/')) {
        const id = p.slice('/api/file/'.length);
        const idx = await loadIndex(env);
        const item = idx.items.find(x => x.id === id);
        if (!item || !item.key) return new Response('没找到', { status: 404 });

        const range = req.headers.get('range');
        const obj = await env.BUCKET.get(item.key, range ? { range: req.headers } : undefined);
        if (!obj) return new Response('文件不在了', { status: 404 });

        const headers = new Headers();
        headers.set('content-type', item.fileType || obj.httpMetadata?.contentType || 'application/octet-stream');
        headers.set('accept-ranges', 'bytes');
        headers.set('etag', obj.httpEtag);
        headers.set('cache-control', 'public, max-age=3600');
        if (url.searchParams.get('dl')) headers.set('content-disposition', disp('attachment', item.fileName || 'file'));
        else headers.set('content-disposition', disp('inline', item.fileName || 'file'));

        if (range && obj.range) {
          const start = obj.range.offset || 0;
          const len = obj.range.length ?? (obj.size - start);
          headers.set('content-range', `bytes ${start}-${start + len - 1}/${obj.size}`);
          headers.set('content-length', String(len));
          return new Response(req.method === 'HEAD' ? null : obj.body, { status: 206, headers });
        }
        headers.set('content-length', String(obj.size));
        return new Response(req.method === 'HEAD' ? null : obj.body, { status: 200, headers });
      }

      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 500);
    }
  }
};
