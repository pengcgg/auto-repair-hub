/* ===================================================================
   文档在线查阅（Word / Excel / PPT / 文本表格）
   -------------------------------------------------------------------
   全部在浏览器里跑，不上传任何东西到第三方：
     docx  → docx-preview（保留原来的版式、表格、图片）
     xlsx  → SheetJS（转成表格，支持多工作表切换）
     pptx  → pptx-preview（单页模式，一次只渲染一页）
   库都按需加载，第一次打开某类文件才会去取（取完浏览器自己缓存）。
   =================================================================== */
(function () {
  'use strict';

  const BASE = '/assets/doc/';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('库加载失败'));
      document.head.appendChild(s);
    });
  }

  const _loaded = {};
  function ensure(which) {
    if (_loaded[which]) return _loaded[which];
    const p = (async () => {
      if (which === 'docx') {
        if (!window.JSZip) await loadScript(BASE + 'jszip.min.js');
        if (!window.docx) await loadScript(BASE + 'docx-preview.min.js');
      } else if (which === 'pptx') {
        if (!window.pptxPreview) await loadScript(BASE + 'pptx-preview.umd.js');
      } else if (which === 'sheet') {
        if (!window.XLSX) await loadScript(BASE + 'xlsx.full.min.js');
      }
    })();
    p.catch(() => { delete _loaded[which]; });
    _loaded[which] = p;
    return p;
  }

  async function fetchBuf(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('读取文件失败');
    return res.arrayBuffer();
  }

  /* ---------------- Word ---------------- */
  async function renderDocx(url, box, opt) {
    opt = opt || {};
    await ensure('docx');
    const buf = await fetchBuf(url);
    box.innerHTML = '';
    const host = document.createElement('div');
    host.className = 'docxhost';
    box.appendChild(host);
    await window.docx.renderAsync(buf, host, null, {
      className: 'docxdoc',
      inWrapper: true,
      ignoreWidth: true,        /* 跟随容器宽度，手机上不出现横向滚动 */
      ignoreHeight: false,
      breakPages: true,
      ignoreLastRenderedPageBreak: true,
      useBase64URL: true,
      experimental: true
    });
    const pages = host.querySelectorAll('.docx-wrapper > section, section.docx').length;
    return { pages: pages || 1 };
  }

  /* ---------------- Excel / CSV ---------------- */
  const MAX_ROWS = 800, MAX_COLS = 60;

  function sheetTable(ws, XLSX) {
    if (!ws || !ws['!ref']) return null;
    const range = XLSX.utils.decode_range(ws['!ref']);
    const r0 = range.s.r, r1 = Math.min(range.e.r, r0 + MAX_ROWS - 1);
    const c0 = range.s.c, c1 = Math.min(range.e.c, c0 + MAX_COLS - 1);
    const frag = document.createDocumentFragment();
    const table = document.createElement('table');
    table.className = 'sheettbl';
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    const corner = document.createElement('th');
    corner.className = 'corner';
    htr.appendChild(corner);
    for (let c = c0; c <= c1; c++) {
      const th = document.createElement('th');
      th.textContent = XLSX.utils.encode_col(c);
      htr.appendChild(th);
    }
    thead.appendChild(htr);
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    for (let r = r0; r <= r1; r++) {
      const tr = document.createElement('tr');
      const rh = document.createElement('th');
      rh.className = 'rh';
      rh.textContent = String(r + 1);
      tr.appendChild(rh);
      for (let c = c0; c <= c1; c++) {
        const cell = ws[XLSX.utils.encode_cell({ r, c })];
        const td = document.createElement('td');
        if (cell) {
          td.textContent = cell.w != null ? cell.w : (cell.v == null ? '' : String(cell.v));
          if (cell.t === 'n') td.className = 'num';
          if (cell.s && cell.s.font && cell.s.font.bold) td.classList.add('bold');
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    frag.appendChild(table);
    return {
      node: frag,
      truncated: (range.e.r - r0 + 1) > MAX_ROWS || (range.e.c - c0 + 1) > MAX_COLS,
      total: `${range.e.r - r0 + 1} 行 × ${range.e.c - c0 + 1} 列`
    };
  }

  async function renderSheet(url, box, opt) {
    opt = opt || {};
    await ensure('sheet');
    const buf = await fetchBuf(url);
    const XLSX = window.XLSX;
    const wb = XLSX.read(new Uint8Array(buf), { type: 'array', cellStyles: true, cellNF: true });
    if (!wb.SheetNames.length) throw new Error('表格里没有内容');

    box.innerHTML = '';
    const bar = document.createElement('div');
    bar.className = 'sheetbar';
    const tabs = document.createElement('div');
    tabs.className = 'sheettabs';
    const body = document.createElement('div');
    body.className = 'sheetbody';
    bar.appendChild(tabs);
    box.appendChild(bar);
    box.appendChild(body);

    let cur = 0;
    function paint(i) {
      cur = i;
      Array.from(tabs.children).forEach((b, k) => b.classList.toggle('on', k === i));
      body.innerHTML = '';
      const r = sheetTable(wb.Sheets[wb.SheetNames[i]], XLSX);
      if (!r) { body.innerHTML = '<div class="no">这个工作表是空的</div>'; return; }
      body.appendChild(r.node);
      if (r.truncated) {
        const tip = document.createElement('div');
        tip.className = 'sheetmore';
        tip.textContent = `表格较大（${r.total}），这里先显示前 ${MAX_ROWS} 行 / ${MAX_COLS} 列，完整内容点右上角下载`;
        body.appendChild(tip);
      }
    }

    if (wb.SheetNames.length > 1) {
      wb.SheetNames.forEach((n, i) => {
        const b = document.createElement('button');
        b.className = 'sheettab';
        b.textContent = n;
        b.onclick = (e) => { e.stopPropagation(); paint(i); };
        tabs.appendChild(b);
      });
    } else {
      bar.hidden = true;
    }
    paint(0);
    return { sheets: wb.SheetNames.length };
  }

  /* ---------------- PPT ---------------- */
  const pptCache = new Map();

  async function renderPptx(url, box, opt) {
    opt = opt || {};
    await ensure('pptx');
    box.innerHTML = '';
    const host = document.createElement('div');
    host.className = 'pptstage';
    const nav = document.createElement('div');
    nav.className = 'pptnav';
    const prev = document.createElement('button');
    prev.className = 'pptbtn';
    prev.textContent = '‹ 上一页';
    const idx = document.createElement('span');
    idx.className = 'pptidx';
    const next = document.createElement('button');
    next.className = 'pptbtn';
    next.textContent = '下一页 ›';
    nav.appendChild(prev); nav.appendChild(idx); nav.appendChild(next);
    box.appendChild(host);
    box.appendChild(nav);

    /* 单页模式：一次只渲染一页，几十页的 PPT 手机上也不会卡 */
    const buf = await fetchBuf(url);
    const pr = window.pptxPreview.init(host, { width: 960, height: 540, mode: 'slide' });
    await pr.preview(buf);
    pptCache.set(url, pr);
    if (pptCache.size > 1) {
      const k = pptCache.keys().next().value;
      if (k !== url) {
        const old = pptCache.get(k);
        try { old && old.destroy && old.destroy(); } catch (e) { }
        pptCache.delete(k);
      }
    }

    const total = pr.slideCount || 1;
    let cur = 0;
    const fit = () => {
      const w = Math.max(240, (host.clientWidth || 320));
      const scale = w / 960;
      const wrap = host.querySelector('.pptx-preview-wrapper') || host.firstElementChild;
      if (wrap) {
        const ow = parseFloat(wrap.style.width) || 960;
        const s2 = w / ow;
        wrap.style.transformOrigin = 'top left';
        wrap.style.transform = `scale(${s2})`;
        wrap.style.margin = '0';
        wrap.style.overflow = 'hidden';
        /* 多留 2px，避免贴边那一条被裁掉 */
        host.style.height = Math.ceil(540 * s2) + 2 + 'px';
      }
    };
    const show = (i) => {
      cur = Math.max(0, Math.min(total - 1, i));
      try { pr.renderSingleSlide(cur); } catch (e) { }
      idx.textContent = `第 ${cur + 1} / ${total} 页`;
      prev.disabled = cur <= 0;
      next.disabled = cur >= total - 1;
      setTimeout(fit, 0);
    };
    prev.onclick = (e) => { e.stopPropagation(); show(cur - 1); };
    next.onclick = (e) => { e.stopPropagation(); show(cur + 1); };
    show(0);
    window.addEventListener('resize', fit);
    return {
      pages: total, show,
      destroy: () => window.removeEventListener('resize', fit)
    };
  }

  window.DOCVIEW = { renderDocx, renderSheet, renderPptx, ensure, MADX: { MAX_ROWS, MAX_COLS } };
})();
