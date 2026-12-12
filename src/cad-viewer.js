/* ===================================================================
   CAD（DWG）在线查阅引擎
   -------------------------------------------------------------------
   浏览器里没法直接显示 DWG。思路：WASM 版 libredwg 把 DWG 解成结构
   化数据库 → 这边把实体摊平成「线 / 弧 / 折线 / 文字 / 填充」五种图元
   → canvas 按当前视口只画看得见的部分。

   为什么不用「转成 SVG 再显示」：一张 A0 整车线路图转出来 17MB、
   十多万个 DOM 节点，手机上必卡死。canvas + 视口裁剪就没这问题。
   =================================================================== */
(function () {
  'use strict';

  /* ---------- AutoCAD 索引色（ACI）→ CSS 颜色 ---------- */
  const ACI = (() => {
    const t = new Array(256).fill(null);
    const base = {
      1: '#ff0000', 2: '#ffff00', 3: '#00ff00', 4: '#00ffff',
      5: '#0000ff', 6: '#ff00ff', 7: '#e8e8e8', 8: '#808080', 9: '#c0c0c0'
    };
    for (const k in base) t[k] = base[k];
    /* 10~249：24 个色相 × 10 档（纯色 / 纯色淡化 / 80% / 80%淡化 …） */
    const LV = [[1, 1], [1, 0.5], [0.8, 1], [0.8, 0.5], [0.6, 1], [0.6, 0.5], [0.5, 1], [0.5, 0.5], [0.3, 1], [0.3, 0.5]];
    for (let g = 0; g < 24; g++) {
      const h = (g * 15) % 360;
      for (let l = 0; l < 10; l++) {
        const i = 10 + g * 10 + l;
        if (i > 249) break;
        const v = LV[l][0], sat = LV[l][1];
        t[i] = hslHex(h, sat, v);
      }
    }
    /* 250~255：灰阶 */
    const gray = ['#333333', '#5b5b5b', '#848484', '#adadad', '#d6d6d6', '#ffffff'];
    for (let i = 0; i < 6; i++) t[250 + i] = gray[i];
    return t;
  })();

  function hslHex(h, s, v) {
    const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const f = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
    return '#' + f(r) + f(g) + f(b);
  }

  /* ---------- 2D 仿射变换 [a,b,c,d,e,f] ---------- */
  const ID = [1, 0, 0, 1, 0, 0];
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const mul = (m, n) => [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]
  ];
  const translate = (x, y) => [1, 0, 0, 1, x, y];
  const scaleM = (x, y) => [x, 0, 0, y, 0, 0];
  const rotateM = (r) => [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
  const isIdentity = (m) => m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1;

  /* ---------- 颜色解析：256=随层，0=随块 ---------- */
  function colorOf(e, layerColor) {
    let ci = e.colorIndex;
    if (ci === 256 || ci === 0 || ci == null) ci = layerColor;
    if (ci === 256 || ci === 0 || ci == null) return '#ffffff';
    return ACI[ci] || '#ffffff';
  }

  /* ---------- 文字标记清理（TEXT/MTEXT 里的控制码） ---------- */
  function cleanText(s) {
    if (!s) return '';
    return String(s)
      .replace(/\\P/gi, '\n')
      .replace(/\\~|\\ /g, ' ')
      .replace(/\\[fF][^;]*;/g, '')
      .replace(/\\[hHwWqQtTaAcCp][^;]*;/g, '')
      .replace(/\\S([^^;]*)\^([^^;]*);/g, '$1/$2')
      .replace(/\\[LlOoKk]/g, '')
      .replace(/\\[{}]/g, '')
      .replace(/\\[A-Za-z][0-9.\\-]*;?/g, '')
      .replace(/%%d/gi, '°').replace(/%%c/gi, 'Ø').replace(/%%p/gi, '±').replace(/%%%/g, '%')
      .replace(/[{}]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ---------- bulge（多段线圆弧段）→ 折线点 ---------- */
  function bulgePts(x1, y1, x2, y2, bulge, out) {
    if (!bulge || Math.abs(bulge) < 1e-9) { out.push(x2, y2); return; }
    const theta = 4 * Math.atan(bulge);              // 圆心角（逆时针为正）
    const dx = x2 - x1, dy = y2 - y1;
    const chord = Math.hypot(dx, dy);
    if (chord < 1e-12) { out.push(x2, y2); return; }
    const r = Math.abs(chord / (2 * Math.sin(theta / 2)));
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const h = Math.sqrt(Math.max(0, r * r - chord * chord / 4));
    /* 圆心在中点的法线方向上，方向由 bulge 正负决定 */
    const sign = bulge > 0 ? 1 : -1;
    const ux = -dy / chord, uy = dx / chord;
    const cx = mx + ux * h * sign, cy = my + uy * h * sign;
    const a0 = Math.atan2(y1 - cy, x1 - cx);
    const sweep = theta;
    const steps = Math.min(24, Math.max(4, Math.ceil(Math.abs(sweep) / 0.25)));
    for (let i = 1; i <= steps; i++) {
      const a = a0 + sweep * (i / steps);
      out.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
  }

  /* ---------- 主构建：实体 → 图元 ---------- */
  function buildScene(db) {
    const prims = [];
    const blocks = new Map();
    const blkArr = (db.tables.BLOCK_RECORD && db.tables.BLOCK_RECORD.entries) || [];
    for (const b of blkArr) blocks.set(b.name, b);
    const layers = new Map();
    const layerArr = (db.tables.LAYER && db.tables.LAYER.entries) || [];
    for (const l of layerArr) layers.set(l.name, l);

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const grow = (x, y) => {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    };
    const growBox = (x0, y0, x1, y1) => { grow(x0, y0); grow(x1, y1); };

    function addLine(x1, y1, x2, y2, c, M) {
      let p1x = x1, p1y = y1, p2x = x2, p2y = y2;
      if (!isIdentity(M)) { [p1x, p1y] = apply(M, x1, y1); [p2x, p2y] = apply(M, x2, y2); }
      prims.push({ t: 0, x1: p1x, y1: p1y, x2: p2x, y2: p2y, c });
      growBox(Math.min(p1x, p2x), Math.min(p1y, p2y), Math.max(p1x, p2x), Math.max(p1y, p2y));
    }
    function addPoly(pts, closed, c, M) {
      const n = pts.length / 2;
      if (n < 2) return;
      const out = new Float64Array(n * 2);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) {
        let px = pts[i * 2], py = pts[i * 2 + 1];
        if (!isIdentity(M)) [px, py] = apply(M, px, py);
        out[i * 2] = px; out[i * 2 + 1] = py;
        if (px < x0) x0 = px; if (px > x1) x1 = px;
        if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      prims.push({ t: 1, p: out, closed: !!closed, c });
      growBox(x0, y0, x1, y1);
    }
    function addArc(cx, cy, r, a0, a1, c, M, full) {
      let px = cx, py = cy;
      if (!isIdentity(M)) [px, py] = apply(M, cx, cy);
      /* 变换后按比例取半径（等比缩放场景足够准） */
      const sr = Math.abs(M[0]) || 1;
      const rr = r * sr;
      if (full) a1 = a0 + Math.PI * 2;
      else if (a1 <= a0) a1 += Math.PI * 2;
      prims.push({ t: 2, x: px, y: py, r: rr, a0, a1, c });
      growBox(px - rr, py - rr, px + rr, py + rr);
    }
    function addFill(pts, c, M) {
      const n = pts.length / 2;
      if (n < 3) return;
      const out = new Float64Array(n * 2);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) {
        let px = pts[i * 2], py = pts[i * 2 + 1];
        if (!isIdentity(M)) [px, py] = apply(M, px, py);
        out[i * 2] = px; out[i * 2 + 1] = py;
        if (px < x0) x0 = px; if (px > x1) x1 = px;
        if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      prims.push({ t: 3, p: out, c });
      growBox(x0, y0, x1, y1);
    }
    function addText(x, y, h, rot, str, c, M, xScale) {
      if (!str) return;
      let px = x, py = y;
      let rotr = rot || 0;
      let hh = h || 2.5;
      if (!isIdentity(M)) {
        [px, py] = apply(M, x, y);
        rotr = rotr + Math.atan2(M[1], M[0]);
        hh = hh * Math.hypot(M[0], M[1]);
      }
      if (!(hh > 0)) return;
      prims.push({ t: 4, x: px, y: py, h: hh, r: rotr, s: str, c, xs: xScale || 1 });
      grow(px, py);
    }

    /* 一条实体 */
    function one(e, M, depth) {
      if (!e || e.isVisible === false) return;
      const layer = layers.get(e.layer);
      const lc = layer ? layer.colorIndex : 7;
      const c = colorOf(e, lc);
      switch (e.type) {
        case 'LINE':
          addLine(e.startPoint.x, e.startPoint.y, e.endPoint.x, e.endPoint.y, c, M);
          break;
        case 'LWPOLYLINE': {
          const vs = e.vertices || [];
          if (!vs.length) break;
          const pts = [vs[0].x, vs[0].y];
          for (let i = 1; i < vs.length; i++) {
            bulgePts(vs[i - 1].x, vs[i - 1].y, vs[i].x, vs[i].y, vs[i - 1].bulge, pts);
          }
          if (e.flag & 1) bulgePts(vs[vs.length - 1].x, vs[vs.length - 1].y, vs[0].x, vs[0].y, vs[vs.length - 1].bulge, pts);
          addPoly(pts, !!(e.flag & 1), c, M);
          break;
        }
        case 'POLYLINE':
        case 'POLYLINE2D': {
          const vs = e.vertices || [];
          if (!vs.length) break;
          const pts = [vs[0].x, vs[0].y];
          for (let i = 1; i < vs.length; i++) bulgePts(vs[i - 1].x, vs[i - 1].y, vs[i].x, vs[i].y, vs[i - 1].bulge, pts);
          addPoly(pts, !!(e.flag & 1), c, M);
          break;
        }
        case 'CIRCLE':
          addArc(e.center.x, e.center.y, e.radius, 0, 0, c, M, true);
          break;
        case 'ARC':
          addArc(e.center.x, e.center.y, e.radius, e.startAngle, e.endAngle, c, M, false);
          break;
        case 'ELLIPSE': {
          const cx = e.center.x, cy = e.center.y;
          const mx = e.majorAxisEndPoint.x, my = e.majorAxisEndPoint.y;
          const a = Math.hypot(mx, my), b = a * (e.axisRatio || 1);
          const rot = Math.atan2(my, mx);
          const a0 = e.startAngle || 0;
          let a1 = e.endAngle;
          const full = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6;
          if (!full && a1 <= a0) a1 += Math.PI * 2;
          const steps = full ? 64 : 40;
          const pts = [];
          for (let i = 0; i <= steps; i++) {
            const t = a0 + (a1 - a0) * (i / steps);
            const ex = a * Math.cos(t), ey = b * Math.sin(t);
            pts.push(cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot));
          }
          addPoly(pts, full, c, M);
          break;
        }
        case 'SPLINE': {
          const fp = e.fitPoints && e.fitPoints.length ? e.fitPoints : null;
          const cp = e.controlPoints || [];
          const src = fp || cp;
          if (src.length < 2) break;
          const pts = [];
          for (const p of src) pts.push(p.x, p.y);
          addPoly(pts, false, c, M);
          break;
        }
        case 'SOLID':
        case 'TRACE': {
          const q = [e.corner1, e.corner2, e.corner4 || e.corner3, e.corner3];
          if (!q[0] || !q[1] || !q[2]) break;
          addFill([q[0].x, q[0].y, q[1].x, q[1].y, q[2].x, q[2].y, q[3].x, q[3].y], c, M);
          break;
        }
        case 'HATCH': {
          const paths = e.boundaryPaths || [];
          const solid = !!e.solidFill;
          for (const bp of paths) {
            const pts = [];
            for (const ed of (bp.edges || [])) {
              const ty = ed.type;
              if (ty === 1) {
                if (!pts.length) pts.push(ed.start.x, ed.start.y);
                pts.push(ed.end.x, ed.end.y);
              } else if (ty === 2) {
                const a0 = ed.startAngle, a1 = ed.endAngle;
                const full = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6;
                const steps = full ? 32 : 16;
                let s0 = a0, s1 = full ? a0 + Math.PI * 2 : (a1 > a0 ? a1 : a1 + Math.PI * 2);
                for (let i = 0; i <= steps; i++) {
                  const t = s0 + (s1 - s0) * (i / steps);
                  pts.push(ed.center.x + ed.radius * Math.cos(t), ed.center.y + ed.radius * Math.sin(t));
                }
              }
            }
            if (pts.length >= 6) {
              if (solid) addFill(pts, c, M);
              addPoly(pts, true, c, M);
            }
          }
          break;
        }
        case 'TEXT': {
          const p = e.startPoint || e.endPoint;
          if (!p) break;
          addText(p.x, p.y, e.textHeight, e.rotation || 0, cleanText(e.text), c, M, e.xScale || 1);
          break;
        }
        case 'MTEXT': {
          const p = e.insertionPoint;
          if (!p) break;
          addText(p.x, p.y, e.textHeight, e.rotation || 0, cleanText(e.text), c, M, 1);
          break;
        }
        case 'ATTRIB': {
          const p = e.insertionPoint;
          if (!p || e.isInvisible) break;
          addText(p.x, p.y, e.textHeight, e.rotation || 0, cleanText(e.text), c, M, e.xScale || 1);
          break;
        }
        case 'INSERT': {
          if (depth > 4) break;
          const bd = blocks.get(e.name);
          if (!bd || !bd.entities || !bd.entities.length) break;
          const ip = e.insertionPoint || { x: 0, y: 0 };
          const bp = bd.basePoint || { x: 0, y: 0 };
          const sx = e.xScale == null ? 1 : e.xScale;
          const sy = e.yScale == null ? 1 : e.yScale;
          const cols = Math.max(1, e.columnCount || 1);
          const rows = Math.max(1, e.rowCount || 1);
          for (let r = 0; r < rows; r++) {
            for (let cc = 0; cc < cols; cc++) {
              const ox = cc * (e.columnSpacing || 0);
              const oy = r * (e.rowSpacing || 0);
              const m = mul(
                translate(ip.x + ox, ip.y + oy),
                mul(rotateM(e.rotation || 0), mul(scaleM(sx, sy), translate(-bp.x, -bp.y)))
              );
              walk(bd.entities, mul(M, m), depth + 1);
            }
          }
          break;
        }
        default:
          break;
      }
    }

    function walk(list, M, depth) {
      for (let i = 0; i < list.length; i++) one(list[i], M, depth);
    }

    let ms = blocks.get('*Model_Space') || blkArr.find(b => /model/i.test(b.name || ''));
    /* 有些 DWG 块名损坏（如中文图层名经 dxf2dwg 转换），按实体最多的块兜底 */
    if (!ms || !ms.entities || !ms.entities.length) {
      ms = blkArr.slice().sort((a, b) => ((b.entities || []).length) - ((a.entities || []).length))[0];
    }
    if (ms && ms.entities) walk(ms.entities, ID, 0);
    /* 模型空间之外还有零星实体（图纸空间标注），一并画进来 */
    if (db.entities && db.entities.length) {
      const extra = db.entities.filter(e => e.ownerBlockRecordSoftId !== (ms && ms.handle));
      if (extra.length && extra.length < 5000) walk(extra, ID, 0);
    }

    if (!isFinite(minX)) { minX = 0; minY = 0; maxX = 100; maxY = 100; }
    return {
      prims,
      box: { x0: minX, y0: minY, x1: maxX, y1: maxY },
      count: prims.length,
      texts: prims.filter(p => p.t === 4).length
    };
  }

  /* ---------- 渲染 ---------- */
  const BG_DARK = '#0e1319', BG_LIGHT = '#ffffff';

  function render(ctx, W, H, scene, view, opt) {
    opt = opt || {};
    const dark = opt.dark !== false;
    const s = view.scale;
    /* 视口在世界坐标中的范围 */
    const wx0 = view.x, wy1 = view.y;
    const wx1 = wx0 + W / s, wy0 = wy1 - H / s;

    ctx.save();
    ctx.fillStyle = dark ? BG_DARK : BG_LIGHT;
    ctx.fillRect(0, 0, W, H);

    const lineGroups = new Map();   // color → [[x1,y1,x2,y2], ...]
    const arcGroups = new Map();
    const fillGroups = new Map();
    const texts = [];
    const pad = 2 / s;

    for (let i = 0; i < scene.prims.length; i++) {
      const p = scene.prims[i];
      if (p.t === 0) {
        if (Math.max(p.x1, p.x2) < wx0 - pad || Math.min(p.x1, p.x2) > wx1 + pad ||
          Math.max(p.y1, p.y2) < wy0 - pad || Math.min(p.y1, p.y2) > wy1 + pad) continue;
        let g = lineGroups.get(p.c); if (!g) lineGroups.set(p.c, g = []);
        g.push(p.x1, p.y1, p.x2, p.y2);
      } else if (p.t === 1) {
        const q = p.p, n = q.length;
        let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
        for (let k = 0; k < n; k += 2) {
          const x = q[k], y = q[k + 1];
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
          if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
        if (bx1 < wx0 - pad || bx0 > wx1 + pad || by1 < wy0 - pad || by0 > wy1 + pad) continue;
        let g = lineGroups.get(p.c); if (!g) lineGroups.set(p.c, g = []);
        for (let k = 2; k < n; k += 2) g.push(q[k - 2], q[k - 1], q[k], q[k + 1]);
        if (p.closed && n >= 4) g.push(q[n - 2], q[n - 1], q[0], q[1]);
      } else if (p.t === 2) {
        if (p.x + p.r < wx0 || p.x - p.r > wx1 || p.y + p.r < wy0 || p.y - p.r > wy1) continue;
        let g = arcGroups.get(p.c); if (!g) arcGroups.set(p.c, g = []);
        g.push(p);
      } else if (p.t === 3) {
        const q = p.p, n = q.length;
        let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
        for (let k = 0; k < n; k += 2) {
          const x = q[k], y = q[k + 1];
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
          if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
        if (bx1 < wx0 || bx0 > wx1 || by1 < wy0 || by0 > wy1) continue;
        let g = fillGroups.get(p.c); if (!g) fillGroups.set(p.c, g = []);
        g.push(p);
      } else if (p.t === 4) {
        /* 字号小于 ~4.5px 就不画，省性能也省得糊成一片 */
        if (p.h * s < 4.5) continue;
        if (p.x < wx0 - 200 / s || p.x > wx1 + 200 / s || p.y < wy0 - 200 / s || p.y > wy1 + 200 / s) continue;
        texts.push(p);
      }
    }

    /* 坐标变换：世界 y 向上 → 屏幕 y 向下 */
    const toX = (x) => (x - wx0) * s;
    const toY = (y) => (wy1 - y) * s;

    ctx.lineWidth = opt.lw || 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    /* 填充先画 */
    fillGroups.forEach((arr, color) => {
      ctx.fillStyle = color;
      for (const p of arr) {
        const q = p.p;
        ctx.beginPath();
        ctx.moveTo(toX(q[0]), toY(q[1]));
        for (let k = 2; k < q.length; k += 2) ctx.lineTo(toX(q[k]), toY(q[k + 1]));
        ctx.closePath();
        ctx.fill();
      }
    });

    /* 线段：同色合并成一次 path */
    lineGroups.forEach((arr, color) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (let k = 0; k < arr.length; k += 4) {
        ctx.moveTo(toX(arr[k]), toY(arr[k + 1]));
        ctx.lineTo(toX(arr[k + 2]), toY(arr[k + 3]));
      }
      ctx.stroke();
    });

    /* 圆弧 */
    arcGroups.forEach((arr, color) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (const p of arr) {
        const cx = toX(p.x), cy = toY(p.y);
        ctx.moveTo(cx + p.r * s * Math.cos(p.a0), cy - p.r * s * Math.sin(p.a0));
        ctx.arc(cx, cy, Math.max(0.5, p.r * s), -p.a1, -p.a0);
      }
      ctx.stroke();
    });

    /* 文字 */
    if (texts.length) {
      ctx.fillStyle = dark ? '#ffffff' : '#111111';
      ctx.textBaseline = 'alphabetic';
      for (const p of texts) {
        const px = toX(p.x), py = toY(p.y);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-(p.r || 0));
        if (p.xs && p.xs !== 1) ctx.scale(p.xs, 1);
        const fs = p.h * s;
        ctx.font = `${fs.toFixed(1)}px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif`;
        ctx.fillStyle = dark ? '#e9eef5' : '#15181d';
        ctx.fillText(p.s, 0, 0);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  /* ---------- 视口工具 ---------- */
  function fitView(box, W, H, padRatio) {
    const pr = padRatio == null ? 0.04 : padRatio;
    const bw = Math.max(1e-6, box.x1 - box.x0), bh = Math.max(1e-6, box.y1 - box.y0);
    const s = Math.min(W / bw, H / bh) * (1 - pr);
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
    return { scale: s, x: cx - W / (2 * s), y: cy + H / (2 * s) };
  }

  /* ---------- 对外接口 ---------- */
  const API = {
    ready: null,
    _lib: null,
    _cache: new Map(),
    CFG: { dist: '/assets/cad/dist/', wasm: '/assets/cad/wasm' },
    async load(cfg) {
      if (API._lib) return API._lib;
      if (API.ready) return API.ready;
      const c = Object.assign({}, API.CFG, cfg || {});
      API.ready = (async () => {
        const mod = await import(c.dist + 'libredwg-web.js');
        const lib = await mod.LibreDwg.create(c.wasm);
        API._lib = lib;
        API._types = mod.Dwg_File_Type;
        return lib;
      })();
      API.ready.catch(() => { API.ready = null; });
      return API.ready;
    },
    async open(url, cfg) {
      const key = url;
      if (API._cache.has(key)) return API._cache.get(key);
      const p = (async () => {
        const lib = await API.load(cfg);
        const res = await fetch(url);
        if (!res.ok) throw new Error('读取文件失败');
        const buf = new Uint8Array(await res.arrayBuffer());
        const dwg = lib.dwg_read_data(buf, API._types.DWG);
        if (!dwg) throw new Error('图纸解析失败');
        const db = lib.convert(dwg);
        try { lib.dwg_free(dwg); } catch (e) { }
        return buildScene(db);
      })();
      API._cache.set(key, p);
      p.catch(() => API._cache.delete(key));
      /* 只留一份，避免大图纸把内存吃掉 */
      if (API._cache.size > 1) {
        const first = API._cache.keys().next().value;
        if (first !== key) API._cache.delete(first);
      }
      return p;
    },
    render, fitView,
    cleanText
  };

  window.CAD = API;
})();
/* =================== 可交互查看器（拖拽 / 缩放 / 捏合） =================== */
(function () {
  'use strict';
  const API = window.CAD;
  if (!API) return;

  API.attach = function (canvas, scene, opt) {
    opt = opt || {};
    const st = {
      dark: opt.dark !== false,
      dpr: Math.min(3, window.devicePixelRatio || 1),
      view: null,
      raf: 0,
      dragging: false,
      last: null,
      pinch: null
    };
    const ctx = canvas.getContext('2d');

    function size() {
      const w = canvas.clientWidth || 0, h = canvas.clientHeight || 0;
      if (!w || !h) return null;
      canvas.width = Math.round(w * st.dpr);
      canvas.height = Math.round(h * st.dpr);
      return { w, h };
    }

    function draw() {
      st.raf = 0;
      const s = size();
      if (!s) return;
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      API.render(ctx, s.w, s.h, scene, st.view, { dark: st.dark });
    }
    function invalidate() {
      if (!st.raf) st.raf = requestAnimationFrame(draw);
    }

    function fit() {
      const s = size();
      if (!s) return;
      st.view = API.fitView(scene.box, s.w, s.h);
      invalidate();
    }

    /* 以屏幕点 (px,py) 为中心缩放 */
    function zoomAt(px, py, factor) {
      const v = st.view;
      const wx = v.x + px / v.scale;
      const wy = v.y - py / v.scale;
      const ns = Math.max(1e-6, Math.min(1e5, v.scale * factor));
      v.x = wx - px / ns;
      v.y = wy + py / ns;
      v.scale = ns;
      invalidate();
    }

    function zoomCenter(factor) {
      const s = size();
      if (!s) return;
      zoomAt(s.w / 2, s.h / 2, factor);
    }

    /* 指针事件（鼠标 + 触摸统一） */
    const pts = new Map();
    function down(e) {
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { st.dragging = true; st.last = { x: e.clientX, y: e.clientY }; }
      else if (pts.size === 2) {
        const a = [...pts.values()];
        st.pinch = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) };
        st.dragging = false;
      }
      e.preventDefault();
    }
    function move(e) {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && st.pinch) {
        const a = [...pts.values()];
        const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        const r = canvas.getBoundingClientRect();
        const cx = (a[0].x + a[1].x) / 2 - r.left;
        const cy = (a[0].y + a[1].y) / 2 - r.top;
        if (st.pinch.d > 0) zoomAt(cx, cy, d / st.pinch.d);
        st.pinch.d = d;
        e.preventDefault();
        return;
      }
      if (st.dragging && st.last) {
        const dx = e.clientX - st.last.x, dy = e.clientY - st.last.y;
        st.last = { x: e.clientX, y: e.clientY };
        st.view.x -= dx / st.view.scale;
        st.view.y += dy / st.view.scale;
        invalidate();
        e.preventDefault();
      }
    }
    function up(e) {
      pts.delete(e.pointerId);
      if (pts.size === 0) { st.dragging = false; st.last = null; st.pinch = null; }
      else if (pts.size === 1) {
        const a = [...pts.values()];
        st.last = { x: a[0].x, y: a[0].y };
        st.pinch = null;
        st.dragging = true;
      }
    }
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => {
      const r = canvas.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.18 : 1 / 1.18);
      e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('dblclick', (e) => {
      const r = canvas.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, 2);
    });

    const ro = window.ResizeObserver ? new ResizeObserver(() => fit()) : null;
    if (ro) ro.observe(canvas);

    fit();

    return {
      fit, zoomIn: () => zoomCenter(1.5), zoomOut: () => zoomCenter(1 / 1.5),
      setDark: (d) => { st.dark = !!d; invalidate(); },
      reflow: () => { fit(); },
      destroy: () => { if (ro) ro.disconnect(); if (st.raf) cancelAnimationFrame(st.raf); }
    };
  };
})();
