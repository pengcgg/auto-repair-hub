/**
 * 汽修资料库 — Worker（前端 + API + R2 一体）
 * 绑定：BUCKET (R2)，密钥：ADMIN_KEY
 */

const INDEX_KEY = '_meta/index.json';
const ITEM_PREFIX = '_meta/items/';   // 每条资料单独再存一份（追加写，不会被互相覆盖）
const JSON_CT = 'application/json;charset=utf-8';
/* 康明斯标定网关（serviceinfo.cummins.com.cn 背后的下载接口） */
const CAL_GATEWAY = 'https://mspdatagateway.service.cummins.com.cn/api/intelect';

/* ---------- 索引定期备份 ----------
 * 每天 02:00（北京时间）由 Cloudflare 定时触发，把 _meta/index.json 抄一份到
 * _meta/backups/index-YYYY-MM-DD.json，只留最近 30 份；手动备份走 POST /api/backup。
 * 索引丢了资料就全找不到了，这份快照是兜底（逐条文档 _meta/items/ 本来就是第二份保险）。 */
const BACKUP_PREFIX = '_meta/backups/';
const BACKUP_KEEP = 30;
function backupDay() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);   // 北京时间日期
}
async function doBackup(env) {
  const obj = await env.BUCKET.get(INDEX_KEY);
  if (!obj) return { ok: false, error: '索引不存在' };
  const body = await obj.text();
  const key = `${BACKUP_PREFIX}index-${backupDay()}.json`;
  await env.BUCKET.put(key, body, { httpMetadata: { contentType: 'application/json' } });
  let cursor, keys = [];
  for (let i = 0; i < 6; i++) {
    const r = await env.BUCKET.list({ prefix: BACKUP_PREFIX, cursor, limit: 1000 });
    keys.push(...r.objects.map(o => o.key));
    if (r.truncated && r.cursor) cursor = r.cursor; else break;
  }
  keys.sort();   // 日期在文件名里，字典序 = 时间序
  const drop = keys.slice(0, Math.max(0, keys.length - BACKUP_KEEP));
  for (const k of drop) { try { await env.BUCKET.delete(k); } catch { } }
  return { ok: true, key, kept: keys.length - drop.length };
}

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

/* 索引内存缓存：同 isolate 内 60 秒复用，省掉每次预览都先去 R2 读一遍索引的往返。
   写路径（saveIndex / mutateIndex）都会同步刷新这份缓存，所以上传、编辑、删除后
   同一个 isolate 读到的立刻就是新的；别的 isolate 最多旧 60 秒，前端上传/删除后
   本地先把列表改好，60 秒轮询再对账，不会闪回旧数据 */
const IDX_TTL = 60000;
let _idxCache = null;
let _idxInflight = null;

async function loadIndex(env) {
  const now = Date.now();
  if (_idxCache && now - _idxCache.at < IDX_TTL) return _idxCache.data;
  if (_idxInflight) return _idxInflight;
  _idxInflight = (async () => {
    try {
      const obj = await env.BUCKET.get(INDEX_KEY);
      let d = { version: 1, items: [] };
      if (obj) {
        try {
          d = JSON.parse(await obj.text());
          if (!Array.isArray(d.items)) d.items = [];
        } catch { d = { version: 1, items: [] }; }
      }
      _idxCache = { at: Date.now(), data: d };
      return d;
    } finally { _idxInflight = null; }
  })();
  return _idxInflight;
}

/* 写索引后同步刷新内存缓存，避免读到旧数据 */
async function saveIndex(env, idx) {
  await env.BUCKET.put(INDEX_KEY, JSON.stringify(idx), {
    httpMetadata: { contentType: 'application/json' }
  });
  _idxCache = { at: Date.now(), data: idx };
}

/* R2 里读当前索引（连同 etag），写路径必须用它——内存缓存是每个 isolate 各一份，
   拿旧缓存改完再写回会把别处刚加进去的条目覆盖掉 */
async function readIndexRaw(env) {
  const obj = await env.BUCKET.get(INDEX_KEY);
  let d = { version: 1, items: [] };
  let etag = null;
  if (obj) {
    // R2 的 onlyIf.etagMatches 只认不带引号的值；httpEtag 带引号，必须剥掉
    etag = obj.etag || obj.httpEtag || null;
    if (etag) etag = String(etag).replace(/^"+|"+$/g, '');
    try {
      d = JSON.parse(await obj.text());
      if (!Array.isArray(d.items)) d.items = [];
    } catch { d = { version: 1, items: [] }; }
  }
  return { d, etag };
}

/* 读最新 → 改 → 带 etag 条件写；写冲突就重来，不会被并发请求互相覆盖 */
async function mutateIndex(env, fn) {
  for (let i = 0; i < 6; i++) {
    const { d, etag } = await readIndexRaw(env);
    const out = fn(d);
    const opts = { httpMetadata: { contentType: 'application/json' } };
    if (etag) opts.onlyIf = { etagMatches: etag };
    let res = null;
    try {
      res = await env.BUCKET.put(INDEX_KEY, JSON.stringify(d), opts);
    } catch (e) {
      if (i === 5) throw e;
      res = null;
    }
    if (res === null) { // 条件写失败：别人先写了，重读再来
      await new Promise(r => setTimeout(r, 80 + i * 140));
      continue;
    }
    _idxCache = { at: Date.now(), data: d };
    return out;
  }
  throw new Error('索引写入冲突，重试用尽');
}

/* ---------- 逐条文档：索引的保险绳 ----------
 * 单份索引靠「读最新→条件写」防并发，但只要有一次写入被别的路径覆盖，
 * 整批条目就集体消失（文件还在 R2，列表里看不见）。所以每条资料另存一份，
 * 自愈时按 id 合回索引，元信息一点不丢。
 */
async function putItemDoc(env, item) {
  try {
    await env.BUCKET.put(ITEM_PREFIX + item.id + '.json', JSON.stringify(item), {
      httpMetadata: { contentType: 'application/json' }
    });
  } catch { /* 保险绳坏了不影响主流程 */ }
}

async function delItemDoc(env, id) {
  try { await env.BUCKET.delete(ITEM_PREFIX + id + '.json'); } catch { }
}

let _healAt = 0;
async function healIndex(env) {
  /* 先用（有缓存的）索引判断要不要干活：索引整个空了就立刻救，其余最多 60 秒查一次 */
  const cached = await loadIndex(env);
  if (cached.items.length && Date.now() - _healAt < 60000) return;
  _healAt = Date.now();
  let cursor, keys = [];
  try {
    for (let i = 0; i < 6; i++) {
      const r = await env.BUCKET.list({ prefix: ITEM_PREFIX, cursor, limit: 1000 });
      keys.push(...r.objects.map(o => o.key));
      if (r.truncated && r.cursor) cursor = r.cursor; else break;
    }
  } catch { return; }
  if (!keys.length) return;
  const { d } = await readIndexRaw(env);
  const have = new Set(d.items.map(x => x.id));
  const miss = keys.filter(k => !have.has(k.slice(ITEM_PREFIX.length, -5)));
  if (!miss.length) return;
  const docs = [];
  for (const k of miss) {
    try {
      const o = await env.BUCKET.get(k);
      if (!o) continue;
      const it = JSON.parse(await o.text());
      if (it && it.id) docs.push(it);
    } catch { }
  }
  if (!docs.length) return;
  docs.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  await mutateIndex(env, idx => {
    const has = new Set(idx.items.map(x => x.id));
    for (const it of docs) if (!has.has(it.id)) idx.items.push(it);
    idx.items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  });
}

/* 文件版本戳：文件被覆盖后 etag 跟着变，避免手机一直吃旧缓存 */
function stampOf(item) {
  const t = item.updatedAt || item.createdAt || 0;
  const n = Number(new Date(t));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/* 按扩展名猜文件类型：老合并记录里没存 fileType，拆出来时靠它补（新合并的会直接存 fileType） */
const MIME_BY_EXT = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml', heic: 'image/heic',
  mp4: 'video/mp4', mov: 'video/quicktime', avi: 'video/x-msvideo', mkv: 'video/x-matroska', webm: 'video/webm',
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4',
  zip: 'application/zip', rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed', tar: 'application/x-tar', gz: 'application/gzip',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain', md: 'text/markdown', json: 'application/json', xml: 'text/xml', csv: 'text/csv',
  dwg: 'application/acad', dxf: 'application/dxf', bil: 'application/octet-stream'
};
function mimeFromName(name) {
  const e = (String(name || '').split('.').pop() || '').toLowerCase();
  return MIME_BY_EXT[e] || 'application/octet-stream';
}

/* 标题改了，文件名跟着改成「标题 + 原扩展名」：下载名走 fileName 字段，
   R2 里的存储路径（key）不动，合并记录里的 key 也就不受影响 */
function fileNameFromTitle(title, oldName) {
  const old = String(oldName || '');
  const m = old.match(/\.(png|jpe?g|gif|webp|bmp|svg|heic|pdf|docx?|xlsx?|pptx?|zip|rar|7z|dwg|dxf|mp4|mov|txt|md|bil)$/i);
  const ext = m ? m[0] : '';
  const base = String(title || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/[. ]+$/, '').trim();
  if (!base) return old;
  if (ext && base.toLowerCase().endsWith(ext.toLowerCase())) return base.slice(0, 200);
  return base.slice(0, Math.max(1, 200 - ext.length)) + ext;
}

/* ---------- Range 解析（R2 只认 {offset,length}，不能直接透传 Headers） ---------- */
function parseRange(h, size) {
  if (!h) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(h).trim());
  if (!m) return null;                       // 多段 range 不支持 → 回落整份
  const [, s, e] = m;
  if (s === '' && e === '') return null;
  let start, end;
  if (s === '') {                            // bytes=-500 末 N 字节
    const n = parseInt(e, 10);
    if (!n) return null;
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = parseInt(s, 10);
    end = e === '' ? size - 1 : Math.min(parseInt(e, 10), size - 1);
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return { bad: true };
  return { start, end, length: end - start + 1 };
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
  if (env.ADMIN_KEY && safeEqual(k, env.ADMIN_KEY)) return true;
  const m = /(?:^|;\s*)rh_auth=([0-9a-f]{64})/.exec(req.headers.get('cookie') || '');
  return !!(m && env._authTok && safeEqual(m[1], env._authTok));
}
async function authToken(env) {
  if (!env._authTok) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rh:' + env.ADMIN_KEY));
    env._authTok = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return env._authTok;
}
/* 限速与防爆破（单实例内存计数，挡脚本批量刷/试密钥） */
async function rateOk(req, env, binding) {
  try {
    const ip = req.headers.get('cf-connecting-ip') || 'x';
    const { success } = await env[binding].limit({ key: ip });
    return success;
  } catch { return true; }
}

/* ---------- 工具 ---------- */
const enc = encodeURIComponent;
/* 内容指纹：码表更新后 etag 跟着变，避免被 24 小时缓存钉死 */
function etagOf(src, tag) {
  let h = 5381;
  for (let i = 0; i < src.length; i += 7) h = ((h * 33) ^ src.charCodeAt(i)) >>> 0;
  return `"${tag}-${src.length.toString(36)}-${h.toString(36)}"`;
}
/* 首页指纹：部署后页面内容变了 etag 跟着变，旧缓存不会钉死 */
const HTML_ETAG = etagOf(INDEX_HTML, 'html');
/* 首页字节数：显式给 content-length，避免 Cloudflare 以 chunked 方式回包时把 etag 吞掉 */
const HTML_LEN = new TextEncoder().encode(INDEX_HTML).length;

/* 静态资源（码表、PDF 引擎）走 ASSETS 绑定，不再内联进主脚本。
   wrangler 的 [assets] 默认先匹配静态文件，所以 /codes.js 这类请求通常
   根本到不了 Worker；这里留作兜底（比如配置改成先跑 Worker 时） */
async function serveAsset(env, req, path, maxAge) {
  if (!env.ASSETS) return new Response('// 静态资源未配置', { status: 503, headers: { 'content-type': 'application/javascript' } });
  const res = await env.ASSETS.fetch(new Request(new URL(path, req.url)));
  if (!res || res.status === 404) return new Response('// 未找到', { status: 404, headers: { 'content-type': 'application/javascript' } });
  const h = new Headers(res.headers);
  h.set('cache-control', `public, max-age=${maxAge}`);
  return new Response(res.body, { status: res.status, headers: h });
}
function safeName(n) {
  return String(n || 'file').replace(/[\\/:*?"<>|\r\n\t]/g, '_').slice(0, 120) || 'file';
}
function disp(kind, name) {
  const ascii = name.replace(/[^\x20-\x7e]/g, '_');
  return `${kind}; filename="${ascii}"; filename*=UTF-8''${enc(name)}`;
}

/* 统一建条目（单次 PUT 与分片上传共用同一套字段） */
function makeItem(meta, { id, key, name, ct, size }) {
  meta = meta || {};
  return {
    id,
    title: String(meta.title || name).slice(0, 200),
    brand: String(meta.brand || ''), series: String(meta.series || ''), year: String(meta.year || ''),
    engine: String(meta.engine || ''), engineModel: String(meta.engineModel || '').toUpperCase().slice(0, 100),
    systemCat: String(meta.systemCat || ''), system: String(meta.system || ''), systemModel: String(meta.systemModel || '').slice(0, 100),
    after: String(meta.after || ''), afterModel: String(meta.afterModel || '').slice(0, 100),
    kind: String(meta.kind || ''), code: String(meta.code || '').toUpperCase(),
    calCode: String(meta.calCode || '').toUpperCase().slice(0, 30),
    tags: Array.isArray(meta.tags) ? meta.tags.slice(0, 12) : [],
    note: (meta.note || '').slice(0, 1000),
    fileName: name, fileType: ct, size: Number(size) || 0, key,
    owner: meta.owner || '',
    createdAt: new Date().toISOString()
  };
}

/* 列表的边缘缓存：同一个机房 60 秒内重复拉列表直接走缓存，不用每次都读 R2 + 扫自愈。
   写操作（上传/编辑/删除/修复）后清掉这份缓存；前端上传/删除后本地先改好列表，
   所以写的那台设备立刻就能看到新数据，别处最多旧 60 秒，轮询会再对账。
   caches 在本地 mock 里不存在，要先判一下 */
function itemsCacheKey(url) { return new Request(new URL('/api/items', url).toString()); }
function purgeItemsCache(ctx, url) {
  try {
    if (typeof caches === 'undefined') return;
    const p = caches.default.delete(itemsCacheKey(url));
    if (ctx && ctx.waitUntil) ctx.waitUntil(p.catch(() => { }));
    else p.catch(() => { });
  } catch { }
}

/* 文件 / 缩略图的边缘缓存：第一次下载后把副本留在离用户近的 Cloudflare 机房，
   之后再下（或换台设备下）直接走机房缓存，不用每次回 R2 取，跨境回源那一段省掉。
   文件内容按 id 不变，天然适合缓存；索引仍然每次先查，所以删掉的资料链接立刻
   失效、缓存里的副本访问不到，文件名也按索引现取（改名后下载名是对的）。
   Range 请求（PDF 分段、并行下载分段）命中缓存时从副本里切一段发，没命中回 R2 */
function edgeCache() { return (typeof caches !== 'undefined') ? caches.default : null; }
function fileCacheKey(url, kind, id) { return new Request(new URL(`/api/${kind}/${id}`, url).toString()); }
function purgeFileCache(ctx, url, id, kinds = ['file', 'thumb']) {
  const cache = edgeCache();
  if (!cache) return;
  for (const kind of kinds) {
    try {
      const p = cache.delete(fileCacheKey(url, kind, id));
      if (ctx && ctx.waitUntil) ctx.waitUntil(p.catch(() => { }));
      else p.catch(() => { });
    } catch { }
  }
}

/* 从整份缓存里流式切一段出来（Range 请求命中边缘缓存时用）：
   边读边丢、边读边发，内存只占一小块，不把整份文件读进内存 */
function sliceStream(body, start, length) {
  const reader = body.getReader();
  let skipped = 0, sent = 0;
  return new ReadableStream({
    async pull(controller) {
      while (sent < length) {
        const { done, value } = await reader.read();
        if (done) { controller.close(); return; }
        let chunk = value;
        if (skipped < start) {
          const skip = Math.min(chunk.byteLength, start - skipped);
          skipped += skip;
          chunk = chunk.subarray(skip);
          if (!chunk.byteLength) continue;
        }
        if (sent + chunk.byteLength > length) chunk = chunk.subarray(0, length - sent);
        sent += chunk.byteLength;
        controller.enqueue(chunk);
        return;
      }
      controller.close();
      try { await reader.cancel(); } catch { }
    },
    cancel() { return reader.cancel().catch(() => { }); }
  });
}

/* ---------- 隐藏监测：访问/IP/爬虫/异常，存 R2 按天汇总 ---------- */
const BOT_RE = /bot|crawler|spider|scrapy|python|curl|wget|headless|phantom|zgrab|masscan|nmap|sqlmap/i;
async function monLog(env, ctx, e) {
  const day = new Date().toISOString().slice(0, 10);
  const key = '_meta/monitor/' + day + '.json';
  const job = (async () => {
    let d = { day, total: 0, bots: 0, ips: {}, events: [] };
    try { const o = await env.BUCKET.get(key); if (o) d = await o.json(); } catch { }
    d.total++;
    if (e.bot) d.bots++;
    const rec = d.ips[e.ip] || { n: 0, bot: 0, bad: 0, ua: e.ua, last: '' };
    rec.n++; if (e.bot) rec.bot++; if (e.bad) rec.bad++; rec.ua = e.ua; rec.last = e.t;
    d.ips[e.ip] = rec;
    if (e.bad && d.events.length < 500) d.events.push(e);
    if (e.bad && env.RESEND_KEY && env.ALERT_EMAIL) {
      const mk = '_meta/monitor/alert-' + e.ip + '.txt';
      const last = await env.BUCKET.get(mk).catch(() => null);
      const lastT = last ? Date.parse(await last.text().catch(() => '')) : NaN;
      if (!(lastT > Date.now() - 3600000)) {
        const bj = new Date(Date.parse(e.t) + 8 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { 'authorization': 'Bearer ' + env.RESEND_KEY, 'content-type': 'application/json' },
          body: JSON.stringify({
            from: '汽修资料库监测 <onboarding@resend.dev>', to: [env.ALERT_EMAIL],
            subject: '⚠ 资料库异常访问：' + e.bad,
            text: '时间：' + bj + '（北京时间）\nIP：' + e.ip + '\n行为：' + e.bad + '\n路径：' + e.path + '\n设备：' + e.ua + '\n监测页：https://zl.pengc.de5.net/__m9x7'
          })
        }).catch(() => null);
        if (r && r.ok) await env.BUCKET.put(mk, e.t, { httpMetadata: { contentType: 'text/plain' } });
      }
    }
    const ipKeys = Object.keys(d.ips);
    if (ipKeys.length > 2000) ipKeys.sort((a, b) => d.ips[a].n - d.ips[b].n).slice(0, 500).forEach(k => delete d.ips[k]);
    await env.BUCKET.put(key, JSON.stringify(d), { httpMetadata: { contentType: 'application/json' } });
  })().catch(() => { });
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
}
const MONITOR_PAGE = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>监测</title><style>body{background:#0a1018;color:#dbe7f3;font-family:system-ui;padding:16px}h2{font-size:17px}
table{width:100%;border-collapse:collapse;font-size:12.5px}td,th{border-bottom:1px solid #1c2a38;padding:6px 4px;text-align:left;word-break:break-all}
.bad{color:#ff8b8b}.card{background:#101a28;border:1px solid #1c2a38;border-radius:12px;padding:14px;margin-bottom:14px}</style>
<h2>🛡 网站监测（最近 7 天）</h2><div class=card><button id=b2btn style="padding:10px 16px;border-radius:9px;border:0;background:#2dd4bf;font-weight:600">立即备份到 B2</button> <span id=b2st></span><p id=b2info style="color:#8fa6ba;font-size:12.5px;margin:10px 0 0">备份内容：全部资料文件 + 缩略图 + 索引清单<br>状态加载中…</p></div>
<script>fetch('/api/b2-status').then(r=>r.json()).then(d=>{const st=d.state;
b2info.innerHTML='备份内容：全部资料文件 + 缩略图 + 索引清单<br>'+(!d.varsOk?'⚠ B2 变量未填齐，先去 Cloudflare 后台重填':!st?'尚未备份，点上面按钮开始首次全量':(st.complete?'✅ 已备份完成':'⏳ 备份进行中，还剩 '+(st.remaining??'?')+' 个')+' · 共 '+(st.localFiles??'?')+' 个文件 · 上次 '+(st.at?new Date(st.at).toLocaleString('zh-CN'):'—'))}).catch(()=>{})</script>
<script>b2btn.onclick=async()=>{b2btn.disabled=true;let n=0;while(true){b2st.textContent='备份中…已跑 '+(++n)+' 批';const r=await fetch('/api/b2-backup',{method:'POST'});const d=await r.json();if(d.error){b2st.textContent='失败：'+d.error;break}b2st.textContent='本批传 '+d.uploadedThisRun+' 个，还剩 '+d.remaining+' 个';if(d.complete){b2st.textContent='✅ 备份完成，共 '+d.totalFiles+' 个文件';break}}b2btn.disabled=false}</script><div id=app>加载中…</div>
<script>fetch('/api/monitor').then(r=>r.json()).then(d=>{
let h='';for(const day of d.days){h+='<div class=card><b>'+day.day+'</b> 访问 '+day.total+' · 爬虫 '+day.bots+' · IP '+Object.keys(day.ips).length+' 个';
const top=Object.entries(day.ips).sort((a,b)=>b[1].n-a[1].n).slice(0,15);
h+='<table><tr><th>IP<th>次数<th>爬虫<th>异常<th>最近<th>设备';
for(const[ip,r]of top)h+='<tr><td>'+ip+'<td>'+r.n+'<td>'+r.bot+'<td class=bad>'+r.bad+'<td>'+(r.last||'').slice(11,19)+'<td>'+String(r.ua||'').slice(0,60);
h+='</table>';
if(day.events.length){h+='<p class=bad>异常事件 '+day.events.length+' 条（最近 10）</p><table>';
for(const e of day.events.slice(-10).reverse())h+='<tr><td>'+e.t.slice(11,19)+'<td>'+e.ip+'<td class=bad>'+e.bad+'<td>'+e.path;
h+='</table>'}h+='</div>'}
document.getElementById('app').innerHTML=h||'暂无数据'}).catch(()=>app.textContent='加载失败，先回主站录密钥')</script>`;

/* ---------- Backblaze B2 异地备份（增量、分批） ----------
 * 变量：B2_KEY_ID / B2_APP_KEY（机密）/ B2_BUCKET（桶名）
 * 同步范围：files/ thumbs/ _meta/items/ _meta/backups/ _meta/index.json
 * 按 key+size 对比，只传 B2 缺的或大小变了的；删掉的资料不删 B2（防误删连备份一起没）。
 * 免费版 Worker 单次子请求上限约 50，所以每批最多 15 个文件 / 300MB，
 * 靠定时触发（建议每 20 分钟）多批跑完首次全量，之后每批基本无事可做。
 * 状态写回 R2 _meta/b2-backup-state.json，监测/手动查询都能看进度。 */
const B2_PREFIXES = ['files/', 'thumbs/', '_meta/items/', '_meta/backups/'];
const B2_STATE_KEY = '_meta/b2-backup-state.json';
const B2_MAX_FILES = 15;
const B2_MAX_BYTES = 300 * 1024 * 1024;

async function b2Authorize(env) {
  const basic = btoa(env.B2_KEY_ID + ':' + env.B2_APP_KEY);
  const r = await fetch('https://api.backblazeb2.com/b2api/v3/b2_authorize_account', {
    headers: { authorization: 'Basic ' + basic }
  });
  if (!r.ok) throw new Error('B2 授权失败 HTTP ' + r.status);
  const d = await r.json();
  const api = (d.apiInfo && d.apiInfo.storageApi) || d;   // v3 / v2 两种返回形状都认
  return {
    apiUrl: api.apiUrl,
    token: d.authorizationToken,
    allowedBucketId: (api.allowed && api.allowed.bucketId) || null,
    accountId: d.accountId
  };
}

async function b2BucketId(env, auth) {
  if (auth.allowedBucketId) return auth.allowedBucketId;   // 密钥限定了桶时直接用
  const r = await fetch(auth.apiUrl + '/b2api/v3/b2_list_buckets', {
    method: 'POST',
    headers: { authorization: auth.token, 'content-type': 'application/json' },
    body: JSON.stringify({ accountId: auth.accountId, bucketName: env.B2_BUCKET })
  });
  if (!r.ok) throw new Error('B2 查桶失败 HTTP ' + r.status);
  const d = await r.json();
  const b = (d.buckets || []).find(x => x.bucketName === env.B2_BUCKET);
  if (!b) throw new Error('B2 里没有桶 ' + env.B2_BUCKET);
  return b.bucketId;
}

async function b2ListAll(auth, bucketId) {
  const map = new Map();
  let startFileName;
  for (let i = 0; i < 20; i++) {
    const r = await fetch(auth.apiUrl + '/b2api/v3/b2_list_file_names', {
      method: 'POST',
      headers: { authorization: auth.token, 'content-type': 'application/json' },
      body: JSON.stringify({ bucketId, maxFileCount: 1000, startFileName })
    });
    if (!r.ok) throw new Error('B2 列文件失败 HTTP ' + r.status);
    const d = await r.json();
    for (const f of d.files || []) map.set(f.fileName, f.contentLength);
    if (!d.nextFileName) break;
    startFileName = d.nextFileName;
  }
  return map;
}

async function r2ListAll(env) {
  const out = [];
  for (const prefix of B2_PREFIXES) {
    let cursor;
    for (let i = 0; i < 20; i++) {
      const r = await env.BUCKET.list({ prefix, cursor, limit: 1000 });
      for (const o of r.objects) out.push({ key: o.key, size: o.size });
      if (r.truncated && r.cursor) cursor = r.cursor; else break;
    }
  }
  const idx = await env.BUCKET.head(INDEX_KEY).catch(() => null);
  if (idx) out.push({ key: INDEX_KEY, size: idx.size });
  return out;
}

async function b2Upload(env, auth, bucketId, up, item) {
  // up = { uploadUrl, authorizationToken }，可复用，失败（5xx）时换新的重试一次
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!up.uploadUrl) {
      const r = await fetch(auth.apiUrl + '/b2api/v3/b2_get_upload_url', {
        method: 'POST',
        headers: { authorization: auth.token, 'content-type': 'application/json' },
        body: JSON.stringify({ bucketId })
      });
      if (!r.ok) throw new Error('B2 取上传地址失败 HTTP ' + r.status);
      const d = await r.json();
      up.uploadUrl = d.uploadUrl; up.authorizationToken = d.authorizationToken;
    }
    const obj = await env.BUCKET.get(item.key);
    if (!obj) return 'missing';
    const name = item.key.split('/').map(encodeURIComponent).join('/');
    const r = await fetch(up.uploadUrl, {
      method: 'POST',
      headers: {
        authorization: up.authorizationToken,
        'x-bz-file-name': name,
        'content-type': (obj.httpMetadata && obj.httpMetadata.contentType) || 'b2/x-auto',
        'content-length': String(item.size),
        'x-bz-content-sha1': 'do_not_verify'   // 大文件算 SHA1 要整份读进内存，改靠大小对比+事后清单核对
      },
      body: obj.body
    });
    if (r.ok) { await r.text().catch(() => ''); return 'ok'; }
    await r.text().catch(() => '');
    up.uploadUrl = null;   // 上传地址失效/服务端错误，换一个再试
    if (r.status < 500 && r.status !== 408 && r.status !== 429) throw new Error('B2 上传 ' + item.key + ' 失败 HTTP ' + r.status);
  }
  throw new Error('B2 上传 ' + item.key + ' 重试后仍失败');
}

async function doB2Backup(env) {
  if (!env.B2_KEY_ID || !env.B2_APP_KEY || !env.B2_BUCKET) {
    return { ok: false, error: 'B2 变量未填齐（B2_KEY_ID/B2_APP_KEY/B2_BUCKET）' };
  }
  const auth = await b2Authorize(env);
  const bucketId = await b2BucketId(env, auth);
  const [remote, local] = await Promise.all([b2ListAll(auth, bucketId), r2ListAll(env)]);
  const todo = local.filter(o => remote.get(o.key) !== o.size)
    .sort((a, b) => a.size - b.size);   // 小文件先传，进度涨得快；大文件靠后面的批次
  const batch = [];
  let bytes = 0;
  for (const o of todo) {
    if (batch.length >= B2_MAX_FILES) break;
    if (batch.length && bytes + o.size > B2_MAX_BYTES) continue;
    batch.push(o); bytes += o.size;
  }
  const up = {};
  let done = 0;
  for (let i = 0; i < batch.length; i += 5) {
    const rs = await Promise.all(batch.slice(i, i + 5).map(item => b2Upload(env, auth, bucketId, up, item).catch(() => 'err')));
    done += rs.filter(r => r === 'ok').length;
  }
  const state = {
    at: new Date().toISOString(),
    bucket: env.B2_BUCKET,
    localFiles: local.length,
    localBytes: local.reduce((s, o) => s + o.size, 0),
    uploadedThisRun: done,
    uploadedBytesThisRun: bytes,
    remaining: todo.length - done,
    complete: todo.length - done === 0
  };
  await env.BUCKET.put(B2_STATE_KEY, JSON.stringify(state), { httpMetadata: { contentType: 'application/json' } });
  return { ok: true, ...state };
}

/* ---------- 主逻辑 ---------- */

/* AI 识别图片标题：Workers AI 视觉模型在服务端逐批跑，手机点一下启动就能关浏览器 */
const OCR_STATE_KEY = '_meta/ocr-title-state.json';
async function doOcrTitles(env, batch) {
  const idx = await loadIndex(env);
  const targets = (idx.items || []).filter(it => (/\.(jpe?g|png|webp)$/i.test(it.fileName || '') || !/\.[a-z0-9]+$/i.test(it.fileName || '')) && String(it.createdAt || '') > '2026-12-15T13:00' && !String(it.note || '').includes('[已识别标题]'))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  let done = 0, updated = 0, lastError = '', externalDead = false;
  for (const it of targets.slice(0, batch || 5)) {
    let title = '', failed = false;
    try {
      const obj = (it.size || 0) < 8000000 ? await env.BUCKET.get(it.key) : (it.thumb ? await env.BUCKET.get('thumbs/' + it.id + '.jpg') : null);
      if (!obj) failed = true;
      if (obj) {
        const buf = new Uint8Array(await obj.arrayBuffer());
        let bin = '';
        for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode(...buf.subarray(i, i + 32768));
        const mime = buf[0] === 0xff && buf[1] === 0xd8 ? 'image/jpeg' : (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 ? 'image/webp' : 'image/png');
        const dataUrl = 'data:' + mime + ';base64,' + btoa(bin);
        const prompt = 'Read the title text at the top of this Chinese diesel repair diagram. Output only that title text itself, exactly as printed. Do not add any prefix, explanation or markdown. If there is no clear title, output only NONE.';
        const askCF = async () => {
          const run = () => env.AI.run('@cf/meta/llama-3.2-11b-vision-instruct', {
            messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: dataUrl } }] }],
            max_tokens: 80
          });
          try { return await run(); }
          catch (e) {
            if (!/agree|license|terms/i.test(String(e && e.message || e))) throw e;
            await env.AI.run('@cf/meta/llama-3.2-11b-vision-instruct', { prompt: 'agree' });
            return run();
          }
        };
        const ask = async () => {
          if (!env.OCR_API_KEY || externalDead) return askCF();
          try {
            /* 默认走硅基流动国内站（OpenAI 兼容 chat/completions + 千问视觉模型），
               只填 OCR_API_KEY 一把就能用；旧 xingchiapi 那种 Responses 格式按域名识别保留 */
            const base = String(env.OCR_API_BASE || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
            const useResponses = /xingchiapi\.com/.test(base);
            const model = env.OCR_MODEL || (useResponses ? 'gpt-6.1-sol' : 'Qwen/Qwen3-VL-32B-Instruct');
            const resp = await fetch(base + (useResponses ? '/responses' : '/chat/completions'), {
              method: 'POST',
              headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.OCR_API_KEY },
              body: JSON.stringify(useResponses
                ? { model, max_output_tokens: 80, input: [{ role: 'user', content: [{ type: 'input_text', text: prompt }, { type: 'input_image', image_url: dataUrl }] }] }
                : { model, max_tokens: 80, temperature: 0, messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: dataUrl } }] }] })
            });
            const j = await resp.json().catch(() => null);
            if (!resp.ok) throw new Error('OCR API ' + resp.status + ' ' + JSON.stringify(j).slice(0, 200));
            return j;
          } catch (e) {
            /* 外部接口不可用（如限制客户端 403）时自动退回免费模型，不用手动删变量；
               本批后续不再重试外部接口，避免每张白打一次 */
            externalDead = true;
            try { return await askCF(); }
            catch (e2) { throw new Error('外部接口失败(' + String(e && e.message || e).slice(0, 120) + ')，退回免费模型仍失败: ' + String(e2 && e2.message || e2).slice(0, 160)); }
          }
        };
        let r;
        try { r = await ask(); }
        catch (e) {
          if (/agree|license|terms/i.test(String(e && e.message || e))) {
            await env.AI.run('@cf/meta/llama-3.2-11b-vision-instruct', { prompt: 'agree' });
            r = await ask();
          } else throw e;
        }
        const raw = String((r && (r.output_text || r.response || r.result || (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || (r.output && r.output.map(o => (o.content || []).map(c => c.text || '').join('')).join('')))) || '');
        const text = raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim().split('\n')[0].replace(/\*+/g, '').replace(/^柴油车维修资料图片[:：]?/, '').replace(/\s+/g, '').trim();
        if (text && text !== 'NONE' && text.length >= 5 && text.length <= 60 && /[\u4e00-\u9fa5]/.test(text)) title = text;
      }
    } catch (e) { failed = true; lastError = String(e && e.message || e).slice(0, 300); }
    if (failed) continue;
    await mutateIndex(env, ix => {
      const cur = ix.items.find(x => x.id === it.id);
      if (!cur) return null;
      if (title && title !== cur.title) { cur.note = ((cur.note || '') + ' [原标题：' + cur.title + ']').trim(); cur.title = title; cur.fileName = fileNameFromTitle(title, cur.fileName); updated++; }
      cur.note = ((cur.note || '') + ' [已识别标题]').trim();
      cur.updatedAt = new Date().toISOString();
      return cur;
    });
    done++;
  }
  const remaining = Math.max(0, targets.length - done);
  const state = { enabled: remaining > 0, remaining, updated, lastError, at: new Date().toISOString() };
  try { await env.BUCKET.put(OCR_STATE_KEY, JSON.stringify(state)); } catch {}
  return state;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (env.ADMIN_KEY) await authToken(env);
    const _k = req.headers.get('x-admin-key');
    if (_k && !safeEqual(_k, env.ADMIN_KEY || '')) {
      if (!await rateOk(req, env, 'RL_AUTH')) return json({ error: '密钥试错太多，稍后再试' }, 429);
    }

    const _ua = req.headers.get('user-agent') || '';
    const _bad = (_k && !safeEqual(_k, env.ADMIN_KEY || '')) ? '试错密钥'
      : (p.startsWith('/api/file/') && !authed(req, env)) ? '无密钥下载' : '';
    if (p === '/' || p.startsWith('/api/')) {
      monLog(env, ctx, { t: new Date().toISOString(), ip: req.headers.get('cf-connecting-ip') || '?', ua: _ua.slice(0, 120), bot: BOT_RE.test(_ua), path: p, bad: _bad });
    }

    try {
      if (p === '/__m9x7') {
        if (!authed(req, env)) return new Response(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>监测</title><body style="background:#0a1018;color:#dbe7f3;font-family:system-ui;padding:40px 20px;text-align:center"><h3>🛡 网站监测</h3><input id=k type=password placeholder="管理密钥" style="padding:11px;border-radius:9px;border:1px solid #223141;background:#0d151d;color:#fff;width:220px"><button onclick="fetch('/api/verify',{headers:{'x-admin-key':k.value}}).then(r=>r.ok?location.reload():alert('密钥不对'))" style="padding:11px 18px;border-radius:9px;border:0;background:#2dd4bf;font-weight:600">进入</button>`, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });
        return new Response(MONITOR_PAGE, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });
      }
      if (p === '/api/b2-status') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        let st = null;
        try { const o = await env.BUCKET.get(B2_STATE_KEY); if (o) st = await o.json(); } catch { }
        return json({ state: st, varsOk: !!(env.B2_KEY_ID && env.B2_APP_KEY && env.B2_BUCKET) });
      }
      if (p === '/api/b2-backup' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        try { return json(await doB2Backup(env)); } catch (e) { return json({ error: String(e.message || e) }, 502); }
      }
      if (p === '/api/ocr-titles') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        if (req.method === 'POST') {
          const body = await req.json().catch(() => ({}));
          if (body && body.stop) { try { await env.BUCKET.put(OCR_STATE_KEY, JSON.stringify({ enabled: false, stopped: true, at: new Date().toISOString() })); } catch {} return json({ ok: true, stopped: true }); }
          try { await env.BUCKET.put(OCR_STATE_KEY, JSON.stringify({ enabled: true, at: new Date().toISOString() })); } catch {}
          ctx.waitUntil(doOcrTitles(env, 5).catch(() => {}));
          return json({ ok: true, started: true });
        }
        let st = null;
        try { const o = await env.BUCKET.get(OCR_STATE_KEY); if (o) st = await o.json(); } catch {}
        return json({ state: st });
      }
      if (p === '/api/monitor') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const days = [];
        for (let i = 0; i < 7; i++) {
          const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
          try { const o = await env.BUCKET.get('_meta/monitor/' + day + '.json'); if (o) days.push(await o.json()); } catch { }
        }
        return json({ days });
      }
      if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } });
      /* 静态页：60 秒短缓存 + etag。重复进站 60 秒内不用重新拉 160KB；
         60 秒后只发一次带 etag 的校验，没变就回 304（几乎零流量），部署后 etag
         跟着内容变，旧页面不会被钉死 */
      if (p === '/' || p === '/index.html') {
        const h = { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'public, max-age=60, must-revalidate', 'etag': HTML_ETAG, 'content-length': String(HTML_LEN) };
        if (req.headers.get('if-none-match') === HTML_ETAG) {
          return new Response(null, { status: 304, headers: h });
        }
        return new Response(INDEX_HTML, { headers: h });
      }

      /* 故障码数据库（public/ 静态资源，前端按需加载） */
      if (p === '/codes.js') return serveAsset(env, req, p, 3600);

      /* 康明斯 FC 码库（public/ 静态资源，前端按需加载） */
      if (p === '/fc-codes.js') return serveAsset(env, req, p, 3600);

      /* 解放 BOSCH 国六故障码库（public/ 静态资源，前端按需加载） */
      if (p === '/bosch-codes.js') return serveAsset(env, req, p, 3600);
      if (p === '/yuchai-codes.js') return serveAsset(env, req, p, 3600);

      /* PDF 渲染引擎（自托管，避免依赖外部 CDN；长缓存） */
      if (p === '/vendor/pdf.min.js' || p === '/vendor/pdf.worker.min.js') {
        return serveAsset(env, req, p, 31536000);
      }

      /* 列表：先查边缘缓存（60 秒），没命中再读 R2；写操作会清缓存 */
      if (p === '/api/items' && req.method === 'GET') {
        const cache = (typeof caches !== 'undefined') ? caches.default : null;
        const key = itemsCacheKey(url);
        if (cache) {
          try {
            const hit = await cache.match(key);
            if (hit) return hit;
          } catch { }
        }
        try { await healIndex(env); } catch { }
        const idx = await loadIndex(env);
        const res = new Response(JSON.stringify({ items: idx.items.map(({ key, owner, ...rest }) => rest) }), {
          headers: { 'content-type': JSON_CT, 'cache-control': 'public, max-age=60' }
        });
        if (cache) {
          try {
            const put = cache.put(key, res.clone());
            if (ctx && ctx.waitUntil) ctx.waitUntil(put.catch(() => { }));
          } catch { }
        }
        return res;
      }

      /* 外部应用打开用的临时签名（1 小时，仅该文件） */
      if (p.startsWith('/api/sign/') && req.method === 'GET') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const id = p.slice('/api/sign/'.length);
        const exp = Math.floor(Date.now() / 1000) + 3600;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id + '.' + exp + '.' + env.ADMIN_KEY));
        const sig = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
        return json({ sig, exp });
      }

      /* 校验密钥 */
      if (p === '/api/verify') {
        if (!authed(req, env)) return json({ error: '密钥不对' }, 401);
        const r = json({ ok: true });
        r.headers.set('set-cookie', `rh_auth=${env._authTok}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`);
        return r;
      }

      /* ---------- 康明斯标定查询（代理康明斯网关，避免浏览器跨域） ----------
       * 前端直接调网关会被 CORS 拦住，走 Worker 中转。查询接口公开可用，无需密钥。
       * 康明斯那边有时很慢（十几秒），给 30 秒超时。
       * 返回：{ ok, cal: { ecmCode, fileName, productId, filePath, fileSize, uploadDate } }
       * 下载地址由前端用 filePath + '/' + fileName 拼：/api/intelect/download?path=<编码后的完整路径>
       */
      if (p === '/api/cal/search' && req.method === 'GET') {
        if (!await rateOk(req, env, 'RL_CAL')) return json({ error: '查询太频繁，稍后再试' }, 429);
        const code = (url.searchParams.get('ecmCode') || '').trim().toUpperCase();
        if (!/^[A-Z0-9][A-Z0-9._-]{0,29}$/.test(code)) return json({ error: '标定号不对，只认字母数字，如 IU10015' }, 400);
        let up;
        try {
          up = await fetch(`${CAL_GATEWAY}/search?ecmCode=${encodeURIComponent(code)}`, {
            headers: { 'accept': 'application/json' },
            signal: AbortSignal.timeout(30000)
          });
        } catch { return json({ error: '康明斯那边没连上，稍后再试' }, 502); }
        let d = {};
        try { d = await up.json(); } catch { return json({ error: '康明斯那边返回不对，稍后再试' }, 502); }
        if (d && d.result) {
          const r = d.result;
          return json({
            ok: true,
            cal: {
              ecmCode: String(r.ecmCode || code),
              fileName: String(r.fileName || ''),
              productId: String(r.productId || ''),
              filePath: String(r.filePath || ''),
              fileSize: String(r.fileSize == null ? '' : r.fileSize),
              uploadDate: String(r.uploadDate || '')
            }
          });
        }
        if (d && d.errcode === 50001) return json({ error: '康明斯那边正忙，稍后再试' }, 502);
        return json({ error: '没找到这个标定号，检查一下再试' }, 404);
      }

      /* 手动备份索引（每天 02:00 自动备份一次，这里是手动补一次） */
      if (p === '/api/backup' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const r = await doBackup(env);
        if (!r.ok) return json({ error: r.error || '备份失败' }, 500);
        return json(r);
      }

      /* 上传（小文件：一次 PUT） */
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

        const item = makeItem(meta, { id, key, name, ct, size: (put && put.size) || size || 0 });
        await putItemDoc(env, item);
        await withLock(() => mutateIndex(env, idx => { idx.items.unshift(item); }));
        purgeItemsCache(ctx, url);
        return json({ ok: true, item });
      }

      /* ---------- 大文件分片上传（原文件多大传多大，不压缩） ----------
       * Worker 单次请求体上限 100MB，所以超过这个量必须切片：
       * init 建分片任务 → part 逐片上传 → complete 合并落库。
       */
      if (p === '/api/upload/init' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const body = await req.json().catch(() => ({}));
        const name = safeName(String(body.name || 'file'));
        const id = crypto.randomUUID();
        const key = `files/${id}/${name}`;
        const ct = String(body.type || 'application/octet-stream');
        const mpu = await env.BUCKET.createMultipartUpload(key, {
          httpMetadata: { contentType: ct, contentDisposition: disp('inline', name) },
          customMetadata: { id, name }
        });
        return json({ ok: true, id, key, name, uploadId: mpu.uploadId });
      }

      if (p === '/api/upload/part' && req.method === 'PUT') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const key = url.searchParams.get('key') || '';
        const uploadId = url.searchParams.get('uploadId') || '';
        const num = Number(url.searchParams.get('part') || 0);
        if (!key || !uploadId || !(num >= 1)) return json({ error: '分片参数不对' }, 400);
        const mpu = env.BUCKET.resumeMultipartUpload(key, uploadId);
        /* 直接把请求体流传给 R2 会报 "cannot mutate readonly variable"，先落成一块内存再交上去 */
        const buf = await req.arrayBuffer();
        const part = await mpu.uploadPart(num, buf);
        return json({ ok: true, partNumber: part.partNumber, etag: part.etag });
      }

      /* 放弃一个分片任务（上传中断时清理，避免残留占用） */
      if (p === '/api/upload/abort' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const body = await req.json().catch(() => ({}));
        try {
          const mpu = env.BUCKET.resumeMultipartUpload(String(body.key || ''), String(body.uploadId || ''));
          await mpu.abort();
        } catch { }
        return json({ ok: true });
      }

      if (p === '/api/upload/complete' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const body = await req.json().catch(() => ({}));
        const key = String(body.key || '');
        const uploadId = String(body.uploadId || '');
        const parts = (Array.isArray(body.parts) ? body.parts : [])
          .map(x => ({ partNumber: Number(x.partNumber), etag: String(x.etag || '') }))
          .filter(x => x.partNumber >= 1 && x.etag)
          .sort((a, b) => a.partNumber - b.partNumber);
        if (!key || !uploadId || !parts.length) return json({ error: '合并参数不对' }, 400);
        const mpu = env.BUCKET.resumeMultipartUpload(key, uploadId);
        const obj = await mpu.complete(parts);
        const name = safeName(String(body.name || key.split('/').pop()));
        const id = String(body.id || (key.split('/')[1] || ''));
        const ct = String(body.type || 'application/octet-stream');
        const item = makeItem(body.meta, { id, key, name, ct, size: (obj && obj.size) || Number(body.size) || 0 });
        await putItemDoc(env, item);
        await withLock(() => mutateIndex(env, idx => { idx.items.unshift(item); }));
        purgeItemsCache(ctx, url);
        return json({ ok: true, item });
      }

      /* ---------- 维护：列出存储对象（核对/重建索引用） ---------- */
      if (p === '/api/admin/list' && req.method === 'GET') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const prefix = url.searchParams.get('prefix') || 'files/';
        let cursor, objs = [];
        for (let i = 0; i < 20; i++) {
          const r = await env.BUCKET.list({ prefix, cursor, limit: 1000, include: ['customMetadata', 'httpMetadata'] });
          for (const o of r.objects) {
            objs.push({
              key: o.key, size: o.size, uploaded: o.uploaded,
              name: (o.customMetadata || {}).name || '', id: (o.customMetadata || {}).id || '',
              ct: (o.httpMetadata || {}).contentType || ''
            });
          }
          if (r.truncated && r.cursor) cursor = r.cursor; else break;
        }
        return json({ count: objs.length, objects: objs });
      }

      /* ---------- 维护：把存储里的文件按 id 补回索引 ---------- */
      if (p === '/api/admin/repair' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const body = await req.json().catch(() => ({}));
        const metaMap = body.meta || {};        // { 文件名: 元信息 }
        const { d } = await readIndexRaw(env);
        const have = new Set(d.items.map(x => x.id));
        const haveName = new Set(d.items.map(x => x.fileName));
        const adding = [];

        if (Array.isArray(body.entries)) {
          /* 由调用方指定要补的条目（可精确控制、避免重复） */
          for (const e of body.entries) {
            const id = String(e.id || (String(e.key || '').split('/')[1] || ''));
            const name = safeName(String(e.name || String(e.key || '').split('/').pop()));
            if (!id || !e.key || have.has(id) || haveName.has(name)) continue;
            adding.push(makeItem(e.meta || metaMap[name] || {}, {
              id, key: String(e.key), name,
              ct: String(e.ct || 'application/octet-stream'), size: Number(e.size) || 0
            }));
            have.add(id); haveName.add(name);
          }
        } else {
          /* 兜底：整桶扫一遍，按文件名去重（同名留最大的一份，通常是原件） */
          let cursor, objs = [];
          for (let i = 0; i < 20; i++) {
            const r = await env.BUCKET.list({ prefix: 'files/', cursor, limit: 1000, include: ['customMetadata', 'httpMetadata'] });
            objs.push(...r.objects);
            if (r.truncated && r.cursor) cursor = r.cursor; else break;
          }
          const byName = new Map();
          for (const o of objs) {
            const id = (o.customMetadata || {}).id || (o.key.split('/')[1] || '');
            if (!id || have.has(id)) continue;
            const name = safeName((o.customMetadata || {}).name || o.key.split('/').pop());
            if (haveName.has(name)) continue;
            const prev = byName.get(name);
            if (!prev || o.size > prev.size) byName.set(name, { id, key: o.key, name, size: o.size, o });
          }
          for (const v of byName.values()) {
            const ct = ((v.o.httpMetadata || {}).contentType) || 'application/octet-stream';
            adding.push(makeItem(metaMap[v.name] || {}, { id: v.id, key: v.key, name: v.name, ct, size: v.size }));
          }
        }

        if (!adding.length) return json({ ok: true, added: 0, total: d.items.length });
        await mutateIndex(env, idx => {
          const has = new Set(idx.items.map(x => x.id));
          for (const it of adding) if (!has.has(it.id)) idx.items.push(it);
          idx.items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        });
        for (const it of adding) await putItemDoc(env, it);
        purgeItemsCache(ctx, url);
        return json({ ok: true, added: adding.length, total: d.items.length + adding.length });
      }

      /* 合并资料：把几个条目并进一个主条目（多文件一份资料）。
         被并入条目的文件保留在 R2，主条目 files[] 里记着它们的 id / 文件名 / 大小 / key；
         被并入的条目从索引里去掉（文件本身不删），逐条备份也删掉，否则自愈会把它们补回来。
         主条目的 size 改成所有文件加起来的大小，容量统计不变 */
      if (p === '/api/items/merge' && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const body = await req.json().catch(() => ({}));
        const into = String(body.into || '');
        const from = Array.isArray(body.from) ? [...new Set(body.from.map(x => String(x)))] : [];
        if (!into || !from.length || from.includes(into)) return json({ error: '参数不对' }, 400);
        const res = await withLock(() => mutateIndex(env, idx => {
          const pi = idx.items.findIndex(x => x.id === into);
          if (pi < 0) return null;
          const primary = idx.items[pi];
          const have = new Set((Array.isArray(primary.files) ? primary.files : []).map(f => f && f.id).filter(Boolean));
          have.add(into);
          const extras = [];
          const mergedIds = [];
          let addSize = 0;
          const take = (f) => {
            if (!f || !f.key || !f.fileName || have.has(f.id)) return false;
            have.add(f.id);
            // fileType 也存下来：拆出来时恢复成独立资料，预览要靠它定 content-type；
            // thumb 标记也带上，缩略图按文件 id 存（thumbs/<id>.jpg），合并后照样能用
            extras.push({ id: f.id, fileName: f.fileName, size: Number(f.size) || 0, key: f.key, fileType: f.fileType || '', ...(f.thumb ? { thumb: true } : {}) });
            addSize += Number(f.size) || 0;
            return true;
          };
          for (const fid of from) {
            const si = idx.items.findIndex(x => x.id === fid);
            if (si < 0) continue;
            const src = idx.items[si];
            let took = take({ id: src.id, fileName: src.fileName, size: src.size, key: src.key, fileType: src.fileType, thumb: src.thumb });
            // 被并入的条目如果本身还带着合并进来的文件，一并带过来（展平，不嵌套）
            for (const f of (Array.isArray(src.files) ? src.files : [])) took = take(f) || took;
            if (took) mergedIds.push(fid);
          }
          if (!extras.length) return { error: '没有可合并的文件' };
          primary.files = (Array.isArray(primary.files) ? primary.files : []).concat(extras);
          primary.size = (Number(primary.size) || 0) + addSize;
          primary.updatedAt = new Date().toISOString();
          idx.items = idx.items.filter(x => !mergedIds.includes(x.id));
          return { primary, mergedIds };
        }));
        if (!res) return json({ error: '没找到这条' }, 404);
        if (res.error) return json({ error: res.error }, 400);
        await putItemDoc(env, res.primary);
        for (const id of res.mergedIds) await delItemDoc(env, id);
        purgeItemsCache(ctx, url);
        return json({ ok: true, item: res.primary, merged: res.mergedIds.length });
      }

      /* 拆分：把主条目里合并进来的一个文件拆出来，恢复成一条独立资料。
         文件的 id 就是它原来那条的 id（合并时留着），拆出来继续用这个 id，
         旧链接、逐条备份都能对上；分类按前端传来的 meta（文件名重新识别的结果），
         fileType 优先用合并时存的，没有就按扩展名猜 */
      if (p.startsWith('/api/items/') && p.endsWith('/split') && req.method === 'POST') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const id = p.slice('/api/items/'.length, -'/split'.length);
        const body = await req.json().catch(() => ({}));
        const fileId = String(body.fileId || '');
        if (!id || !fileId || fileId === id) return json({ error: '参数不对' }, 400);
        const meta = body.meta && typeof body.meta === 'object' ? body.meta : {};
        const res = await withLock(() => mutateIndex(env, idx => {
          const pi = idx.items.findIndex(x => x.id === id);
          if (pi < 0) return null;
          const primary = idx.items[pi];
          const files = Array.isArray(primary.files) ? primary.files : [];
          const fi = files.findIndex(f => f && f.id === fileId);
          if (fi < 0) return { error: '这条里没有这个文件' };
          if (idx.items.some(x => x.id === fileId)) return { error: '已经是独立的资料了' };
          const f = files[fi];
          primary.files = files.filter((_, j) => j !== fi);
          primary.size = Math.max(0, (Number(primary.size) || 0) - (Number(f.size) || 0));
          primary.updatedAt = new Date().toISOString();
          const item = makeItem(meta, { id: f.id, key: f.key, name: f.fileName, ct: f.fileType || mimeFromName(f.fileName), size: Number(f.size) || 0 });
          item.owner = primary.owner || '';
          if (f.thumb) item.thumb = true;
          idx.items.push(item);
          return { primary, item };
        }));
        if (!res) return json({ error: '没找到这条' }, 404);
        if (res.error) return json({ error: res.error }, 400);
        await putItemDoc(env, res.primary);
        await putItemDoc(env, res.item);
        purgeItemsCache(ctx, url);
        return json({ ok: true, item: res.primary, restored: res.item });
      }

      /* 修改资料信息（只改元信息，不动文件；标题 / 分类 / 标签 / 备注都能改；
         标题改了，文件名跟着改成标题 + 原扩展名） */
      if (p.startsWith('/api/items/') && req.method === 'PATCH') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const id = p.slice('/api/items/'.length);
        const body = await req.json().catch(() => ({}));
        const patch = {};
        // 标题：空着不改；其余分类字段：传空字符串就是清空
        if (typeof body.title === 'string' && body.title.trim()) patch.title = body.title.trim().slice(0, 200);
        for (const k of ['brand', 'series', 'year', 'engine', 'engineModel', 'systemCat', 'system', 'systemModel', 'after', 'afterModel', 'kind', 'calCode']) {
          if (body[k] !== undefined) patch[k] = String(body[k] ?? '').trim().slice(0, 100);
        }
        if (patch.engineModel) patch.engineModel = patch.engineModel.toUpperCase();
        if (patch.calCode) patch.calCode = patch.calCode.toUpperCase().slice(0, 30);
        if (body.code !== undefined) patch.code = String(body.code ?? '').trim().toUpperCase().slice(0, 20);
        if (body.note !== undefined) patch.note = String(body.note ?? '').slice(0, 1000);
        if (Array.isArray(body.tags)) patch.tags = body.tags.map(x => String(x).trim()).filter(Boolean).slice(0, 12);
        else if (typeof body.tags === 'string') patch.tags = body.tags.split(/[,，]/).map(x => x.trim()).filter(Boolean).slice(0, 12);
        const updated = await withLock(() => mutateIndex(env, idx => {
          const i = idx.items.findIndex(x => x.id === id);
          if (i < 0) return null;
          const cur = idx.items[i];
          const titleChanged = patch.title && patch.title !== cur.title;
          Object.assign(cur, patch);
          if (titleChanged && cur.fileName) cur.fileName = fileNameFromTitle(patch.title, cur.fileName);
          cur.updatedAt = new Date().toISOString();
          return cur;
        }));
        if (!updated) return json({ error: '没找到这条' }, 404);
        await putItemDoc(env, updated);   // 逐条备份也同步改，否则自愈会把旧信息补回来
        purgeItemsCache(ctx, url);
        return json({ ok: true, item: updated });
      }

      /* 删除 */
      if (p.startsWith('/api/items/') && req.method === 'DELETE') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const id = p.slice('/api/items/'.length);
        const res = await withLock(() => mutateIndex(env, idx => {
          const i = idx.items.findIndex(x => x.id === id);
          if (i < 0) return null;
          return idx.items.splice(i, 1)[0];
        }));
        if (!res) return json({ error: '没找到这条' }, 404);
        if (res.key) await env.BUCKET.delete(res.key);
        await env.BUCKET.delete(`thumbs/${res.id}.jpg`).catch(() => { });
        // 主条目还带着合并进来的文件，一起删掉，不留孤儿（缩略图也一起）
        for (const f of (Array.isArray(res.files) ? res.files : [])) {
          if (f && f.key) await env.BUCKET.delete(f.key).catch(() => { });
          if (f && f.id) await env.BUCKET.delete(`thumbs/${f.id}.jpg`).catch(() => { });
        }
        await delItemDoc(env, res.id);
        purgeFileCache(ctx, url, res.id);
        for (const f of (Array.isArray(res.files) ? res.files : [])) {
          if (f && f.id) purgeFileCache(ctx, url, f.id);
        }
        purgeItemsCache(ctx, url);
        return json({ ok: true });
      }

      /* 图片缩略图：上传图片时浏览器顺带压一张小的（最长边 1280 的 JPEG）传上来，
         存 thumbs/<id>.jpg，条目（或合并记录）上标 thumb:true。详情预览先看它，
         几百 KB 秒开，不用等好几 MB 的原图；全屏先显示它、原图下完自动换上。
         老图片靠侧栏「🖼 生成缩略图」在浏览器里逐张补 */
      if (p.startsWith('/api/thumb/') && req.method === 'PUT') {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        const id = p.slice('/api/thumb/'.length);
        if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) return json({ error: '参数不对' }, 400);
        const ct = req.headers.get('content-type') || '';
        if (!ct.startsWith('image/')) return json({ error: '缩略图要是图片' }, 400);
        const buf = await req.arrayBuffer();
        if (!buf.byteLength || buf.byteLength > 3 * 1024 * 1024) return json({ error: '缩略图大小不对' }, 400);
        // 先确认条目存在（主条目或合并记录），免得存了孤儿缩略图
        const idx0 = await loadIndex(env);
        const exists = idx0.items.some(x => x.id === id || (Array.isArray(x.files) && x.files.some(f => f && f.id === id)));
        if (!exists) return json({ error: '没找到这条' }, 404);
        await env.BUCKET.put(`thumbs/${id}.jpg`, buf, { httpMetadata: { contentType: 'image/jpeg' } });
        const owner = await withLock(() => mutateIndex(env, idx => {
          const it = idx.items.find(x => x.id === id);
          if (it) { it.thumb = true; return it; }
          for (const x of idx.items) {
            const f = (Array.isArray(x.files) ? x.files : []).find(f => f && f.id === id);
            if (f) { f.thumb = true; return x; }
          }
          return null;
        }));
        if (owner) await putItemDoc(env, owner);
        purgeFileCache(ctx, url, id, ['thumb']);   // 重新生成过的话，边缘缓存里的旧缩略图清掉
        purgeItemsCache(ctx, url);
        return json({ ok: true });
      }

      if (p.startsWith('/api/thumb/') && (req.method === 'GET' || req.method === 'HEAD')) {
        if (!authed(req, env)) return json({ error: '需要密钥' }, 401);
        if (!await rateOk(req, env, 'RL_FILE')) return json({ error: '太频繁' }, 429);
        const id = p.slice('/api/thumb/'.length);
        if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) return new Response('没找到', { status: 404 });
        // 缩略图也走边缘缓存：第一次看后留在近处机房，换设备看也秒开
        const cache = req.method === 'GET' ? edgeCache() : null;
        const cacheKey = fileCacheKey(url, 'thumb', id);
        if (cache) {
          try {
            const hit = await cache.match(cacheKey);
            if (hit) {
              if (req.headers.get('if-none-match') === hit.headers.get('etag')) {
                return new Response(null, { status: 304, headers: hit.headers });
              }
              return hit;
            }
          } catch { }
        }
        const obj = await env.BUCKET.get(`thumbs/${id}.jpg`);
        if (!obj) return new Response('没找到', { status: 404 });
        const etag = `"thumb-${id}-${obj.size}"`;
        const h = new Headers({ 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=604800', etag });
        if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: h });
        h.set('content-length', String(obj.size));
        const res = new Response(req.method === 'HEAD' ? null : obj.body, { status: 200, headers: h });
        if (cache) {
          try {
            const put = cache.put(cacheKey, res.clone());
            if (ctx && ctx.waitUntil) ctx.waitUntil(put.catch(() => { }));
          } catch { }
        }
        return res;
      }

      /* 文件读取 / 下载 */
      if (p.startsWith('/api/file/')) {
        if (!authed(req, env)) {
          const _id = p.slice('/api/file/'.length), _exp = Number(url.searchParams.get('exp') || 0), _sig = url.searchParams.get('sig') || '';
          let _ok = false;
          if (_exp > Date.now() / 1000 && /^[0-9a-f]{64}$/.test(_sig)) {
            const _buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(_id + '.' + _exp + '.' + env.ADMIN_KEY));
            _ok = safeEqual(_sig, [...new Uint8Array(_buf)].map(b => b.toString(16).padStart(2, '0')).join(''));
          }
          if (!_ok) return json({ error: '需要密钥才能下载' }, 401);
        }
        if (!await rateOk(req, env, 'RL_FILE')) return json({ error: '下载太频繁，稍后再试' }, 429);
        const id = p.slice('/api/file/'.length);
        const isDl = !!url.searchParams.get('dl');
        const idx = await loadIndex(env);
        let item = idx.items.find(x => x.id === id);
        if (!item || !item.key) {
          // 合并进来的文件：主条目的 files[] 里找（主条目删了它也跟着没了，只找还活着的主条目）
          for (const it of idx.items) {
            const f = (Array.isArray(it.files) ? it.files : []).find(f => f && f.id === id && f.key);
            if (f) { item = { id: f.id, key: f.key, fileName: f.fileName, fileType: '', size: Number(f.size) || 0, updatedAt: it.updatedAt || it.createdAt, createdAt: it.createdAt }; break; }
          }
        }
        if (!item || !item.key) return new Response('没找到', { status: 404 });

        const ct = item.fileType || 'application/octet-stream';
        const base = new Headers({
          'content-type': ct,
          'accept-ranges': 'bytes',
          'cache-control': 'public, max-age=86400',
          // 在线 CAD（cad.pengc.de5.net）跨域读取图纸文件
          'access-control-allow-origin': /\.pengc\.de5\.net$/.test(new URL(req.headers.get('origin') || 'https://x.invalid').hostname) ? req.headers.get('origin') : 'https://cad.pengc.de5.net',
          'vary': 'Origin'
        });
        base.set('content-disposition', disp(isDl ? 'attachment' : 'inline', item.fileName || 'file'));

        /* HEAD：只读元数据，不拉内容 */
        if (req.method === 'HEAD') {
          const h = await env.BUCKET.head(item.key);
          if (!h) return new Response('文件不在了', { status: 404 });
          base.set('etag', `"${id}-${h.size}-${stampOf(item)}"`);
          base.set('content-length', String(h.size));
          return new Response(null, { status: 200, headers: base });
        }

        /* 尺寸：优先索引记录，异常回退 head */
        let size = Number(item.size) || 0;
        if (!size) {
          const h = await env.BUCKET.head(item.key);
          if (!h) return new Response('文件不在了', { status: 404 });
          size = h.size;
        }
        const etag = `"${id}-${size}-${stampOf(item)}"`;
        base.set('etag', etag);

        /* 协商缓存：二次打开几乎零流量 */
        if (req.headers.get('if-none-match') === etag) {
          return new Response(null, { status: 304, headers: base });
        }

        /* 关键修复：Range 必须翻译成 R2 认的 {offset,length}。
           以前直接透传 Headers，R2 忽略后返回整份文件 —— 手机打开 13MB 电路图
           PDF 就得等下完整个包，于是长期白屏。 */
        const rg = parseRange(req.headers.get('range'), size);
        if (rg && rg.bad) {
          base.set('content-range', `bytes */${size}`);
          return new Response(null, { status: 416, headers: base });
        }
        if (rg) {
          base.set('content-range', `bytes ${rg.start}-${rg.start + rg.length - 1}/${size}`);
          base.set('content-length', String(rg.length));
          // 边缘缓存里有整份副本就直接切一段发（并行下载的分段、PDF 分段都受益），
          // 没有再回 R2 按段取
          const cache = edgeCache();
          if (cache) {
            try {
              const hit = await cache.match(fileCacheKey(url, 'file', id));
              if (hit && hit.body && Number(hit.headers.get('content-length')) === size) {
                return new Response(sliceStream(hit.body, rg.start, rg.length), { status: 206, headers: base });
              }
            } catch { }
          }
          const obj = await env.BUCKET.get(item.key, { range: { offset: rg.start, length: rg.length } });
          if (!obj) return new Response('文件不在了', { status: 404 });
          return new Response(obj.body, { status: 206, headers: base });
        }

        /* 边缘缓存：下过一次的文件副本留在近处机房，再下直接走缓存不回 R2。
           缓存键不带查询串，预览和下载共用一份；content-disposition 不进缓存，
           每次按当前文件名现设（改名后下载名立刻是对的） */
        const cache = req.method === 'GET' ? edgeCache() : null;
        const cacheKey = fileCacheKey(url, 'file', id);
        if (cache) {
          try {
            const hit = await cache.match(cacheKey);
            if (hit) {
              const h = new Headers(hit.headers);
              h.set('content-disposition', disp(isDl ? 'attachment' : 'inline', item.fileName || 'file'));
              h.set('access-control-allow-origin', /\.pengc\.de5\.net$/.test(new URL(req.headers.get('origin') || 'https://x.invalid').hostname) ? req.headers.get('origin') : 'https://cad.pengc.de5.net');
              h.set('etag', etag);
              return new Response(hit.body, { status: 200, headers: h });
            }
          } catch { }
        }

        const obj = await env.BUCKET.get(item.key);
        if (!obj) return new Response('文件不在了', { status: 404 });
        base.set('content-length', String(obj.size ?? size));
        const res = new Response(obj.body, { status: 200, headers: base });
        const total = Number(obj.size ?? size) || 0;
        if (cache && total > 0 && total <= 100 * 1024 * 1024) {
          try {
            const store = res.clone();
            const sh = new Headers(store.headers);
            sh.delete('content-disposition');
            const put = cache.put(cacheKey, new Response(store.body, { status: 200, headers: sh }));
            if (ctx && ctx.waitUntil) ctx.waitUntil(put.catch(() => { }));
          } catch { }
        }
        return res;
      }

      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 500);
    }
  },

  /* 定时触发：每天备份一次索引（wrangler.toml [triggers] 里配时间） */
  async scheduled(event, env, ctx) {
    if (event.cron === '0 18 * * *') ctx.waitUntil(doBackup(env).catch(() => { }));
    else {
      ctx.waitUntil(doB2Backup(env).catch(() => { }));
      ctx.waitUntil((async () => {
        try {
          const fixMark = await env.BUCKET.get('_meta/ocr-scout-fix-20261216.txt');
          if (!fixMark) {
            await mutateIndex(env, ix => { for (const it of ix.items) { if (String(it.createdAt || '') > '2026-12-15T13:00' && String(it.note || '').includes('[已识别标题]') && !String(it.note || '').includes('[原标题：')) it.note = String(it.note).replace(/\[已识别标题\]/g, '').trim(); } return 1; });
            await env.BUCKET.put('_meta/ocr-scout-fix-20261216.txt', new Date().toISOString());
          }
          const extMark = await env.BUCKET.get('_meta/ext-fix-20261218.txt');
          if (!extMark) {
            const changed = [];
            await mutateIndex(env, ix => { for (const it of ix.items) {
              if (it.fileName && !/\.[a-z0-9]+$/i.test(it.fileName)) { it.fileName += '.png'; changed.push(it.fileName); }
              if (it.title) it.title = it.title.replace(/\.(png|jpe?g|gif|webp|bmp)$/i, '');
              for (const f of (it.files || [])) if (f.fileName && !/\.[a-z0-9]+$/i.test(f.fileName)) f.fileName += '.png';
            } return 1; });
            await env.BUCKET.put('_meta/ext-fix-20261218.txt', new Date().toISOString() + '\n' + changed.join('\n'));
          }
          const dedupMark = await env.BUCKET.get('_meta/ext-dedup-20261219.txt');
          if (!dedupMark) {
            await mutateIndex(env, ix => { for (const it of ix.items) {
              if (it.fileName) it.fileName = it.fileName.replace(/\.(pdf|jpe?g|png)(\.(pdf|jpe?g|png))$/i,'$2').replace(/\.png\.2\(一\)\.png$/,'.png');
            } return 1; });
            await env.BUCKET.put('_meta/ext-dedup-20261219.txt', new Date().toISOString());
          }
          const o = await env.BUCKET.get(OCR_STATE_KEY); const st = o ? await o.json() : null; if (st && st.enabled) await doOcrTitles(env, 5);
        } catch {}
      })());
    }
  }
};
