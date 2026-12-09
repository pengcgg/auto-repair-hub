# 状态记录

## 2026-12-09 · PDF 预览白屏/极慢修复（当前版本）

**问题**：详情弹窗里 13~28MB 的整车电路图 PDF 用 iframe 直接加载，iOS Safari 必须整份下载完才
渲染 → 白屏很久或一直不显示；全屏查阅同样。

**改动**
- `src/worker.js`
  - `/api/file/*` 支持真 Range：`parseRange()` 解析 → `env.BUCKET.get(key,{range:{offset,length}})`
    → 206 + `content-range`；越界 416；多段/非法回落 200；HEAD 支持；etag 带文件版本戳；
    `if-none-match` 命中回 304；`item.size` 缺失时用 `BUCKET.head()` 补。
  - 新增 `/vendor/pdf.min.js`、`/vendor/pdf.worker.min.js`（immutable 长缓存）。
  - 索引读加 15s 内存缓存 + inflight 去重，减少每次打开详情的 R2 往返。
- `src/app.js`
  - 详情里的 PDF 改为 pdf.js 渲染首页到 canvas（不再 iframe），角标显示「第 1/N 页 · 点图放大」。
  - 全屏查阅改为 pdf.js 连续滚动 + 懒渲染 + 视口外释放 canvas + 缩放（适应宽度/100%/150%/200%）。
  - `getDocument({ disableAutoFetch:true, disableStream:true, rangeChunkSize:262144 })`：
    只按需取分片，实测打开一份 13MB PDF 首屏流量 ~1MB（原来必须 13MB 全下）。
  - 文档缓存最多留 2 份，超出销毁最旧的。
- `build.mjs`：从 `src/vendor/` 内联 pdf.js（CI 无 node_modules 也能构建），本地副本写 `.cache/`。
- `src/vendor/`：pdfjs-dist 3.11.174 **legacy** UMD（兼容老安卓/老 iOS，不用 4.x 的
  `Promise.withResolvers`）。

**已排除的方向**
- 索引接口慢：`/api/items` 只有 8KB，13 条，不是瓶颈。
- 边缘缓存：不是主因；主因是 Range 被忽略 + iframe 全量下载。
- 视频 seek 失效同因（Range 未生效），一并修好。

**验收数据（本地 mock，13.7MB / 113 页 PDF）**
- worker Range：200 / 206 / 尾部分片 / 416 / 多段回落 / 304 全部正确。
- 手机 & 桌面详情首屏 2.6~3.7s 出首页画面，滚动到第 20 页正常懒渲染。
- dist/worker.js gzip 737KB（CF 免费版限 3MB）。

**遗留**
- pdf.js 首次解析会发一个不带 Range 的探测 GET 拿响应头，随后立即 abort（真实网络下几十~几百 KB）。

## 2026-12-09 · 故障码速查新增「解放 BOSCH 国六」

**需求**：把《BOSCH 国六柴油机故障码》PDF（103 页）的故障码并入故障码速查。

**做法**
- 新增 `src/bosch-codes.js`（1425 条）：`BOSCH_CODES` 每条
  `[Pcode, FTB, SPN, FMI, DTCB闪码, 中文描述, 系统分类]`。
  原表 `部件` 列从第 35 页起是跨页合并单元格（会把「EGRVLV」之类错带到几百行），
  所以系统分类改成按描述关键词自动归类（20 类），文件头已注明「非原表字段」。
- `src/app.js`：`loadCodeDb()` 多加载 `/bosch-codes.js`；新增 `boschRow()` 与
  `CT.tab === 'bosch'` 查询分支（P 码 / P码-FTB / 闪码 / SPN / 关键词）；`paintCodeTabs()` 接上分类下拉。
- `src/index.html`：加「解放 BOSCH 国六」标签页，更新底部数据源说明。
- `src/worker.js` + `build.mjs`：新增 `/bosch-codes.js` 静态路由与打包产物。

**PDF 解析要点（复用这份表时注意）**
- 双栏 7 列表格，`pdfplumber.extract_tables()` 能直接按行对齐。
- 表里有 45° 斜排水印「一汽解放发动机事业部 / 服务培训201904」（字号 50.9/67.9），
  必须用 `page.filter()` 按 `size > 20` 滤掉，否则水印字会混进 Pcode/FTB 单元格。
- `部件` 列是纵向合并单元格，空值要沿用上一行；但跨页会延续错误值，别拿它当分类。
- 25 行原表没有 P 码（Pcode 列写 0），保留为空字符串，靠 SPN/闪码/关键词兜底检索。

**验收（本地 mock + 真浏览器，Chromium）**
- 16 项全过：四标签切换、默认列表、P0403（15 条）、P0403-12 精确、
  「P0403 12」空格写法、闪码 354（13 条）、尿素（156 条）、EGR（79 条）、
  不存在 P 码给提示、分类下拉 20 类、其余三个标签页未受影响、手机端无横向溢出。
