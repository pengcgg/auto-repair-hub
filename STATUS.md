# 状态记录

## 2026-12-10 · 大文件原样上传（分片）+ 索引丢失自愈

**需求**：资料库上传不许再压缩，原文件多大传多大。

**改动**
- `src/worker.js`
  - 新增分片上传：`/api/upload/init` → `/api/upload/part` → `/api/upload/complete`
    （R2 multipart，Worker 单次请求体 100MB 限制被绕开，原字节落盘，不重新编码）
  - 新增逐条文档 `_meta/items/<id>.json`：每次上传同时追加写一份，索引被写坏也能按 id 原样恢复
  - `healIndex()`：`/api/items` 时比对逐条文档与索引，缺的自动补回（索引空了立刻救，否则 60 秒最多查一次）
  - 新增维护接口 `/api/admin/list`（列 R2 对象）、`/api/admin/repair`（按 entries 或全桶扫描补索引，同名去重留最大份）
  - `makeItem()` 抽出，单次 PUT 与分片上传共用同一套字段
- `src/app.js`
  - >60MB 自动走分片（`uploadBig`，32MB 一片），进度显示「第 n/N 片」
  - 前端上限从 90MB 提到 2GB（不再拦大文件）

**根因记录**
- 2026-12-09 那批 68 条上传后，线上索引只剩 34 条（文件还在 R2，列表看不见）——单份索引被旧写入覆盖。
  逐条文档 + 自愈就是冲着这个来的，以后同类情况 60 秒内自动恢复。

**验收（本地 mock R2，18 项全过）**
- 单次 PUT 小文件、3 片合并 150MB（size 精确等于 150MB）、列表、删除（连带逐条文档）
- 索引文件被删 → 新 isolate 首次请求自动恢复全部条目且元信息完整
- 全桶扫描重建索引 + 同名去重、未授权上传 401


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

## 2026-12-10 · DWG 图纸 / Word / Excel / PPT 在线查阅

**问题**：详情弹窗只有 PDF / 图片 / 视频 / 文本四类走预览，DWG 和 Office 文档一律落到
「这类文件不能在线预览」，只能下载。

**做法**
- `src/cad-viewer.js`（新）：浏览器内 DWG 解析 + canvas 渲染
  - WASM 版 libredwg（`public/assets/cad/`）解 DWG → 实体数据库，自研摊平成 线/折线/圆弧/填充/文字 五类图元
  - 不用「转 SVG」方案：那份 3.9MB 的整车线路图转出来 17.8MB、10.8 万个 DOM 节点，手机必卡
  - 渲染按视口裁剪 + 同色线段合并成一个 path，实测全图 23ms、放大后 20~30ms
  - 支持 INSERT 块展开（缩放/旋转/阵列）、LWPOLYLINE bulge 圆弧、SPLINE/ELLIPSE/HATCH/SOLID、TEXT/MTEXT 中文与旋转、ACI 索引色（256 随层）
  - 小字号（<4.5px）自动不画，省性能也省得糊成一片
  - 交互：拖拽平移、滚轮/双指捏合缩放、双击放大、＋－适应三个按钮
- `src/doc-viewer.js`（新）：文档渲染，库全部按需加载
  - docx → docx-preview（`ignoreWidth:true` 跟随容器宽，手机上不横向溢出）
  - xlsx/csv → SheetJS，表格 + 多工作表切换，大表截断前 800 行 × 60 列并提示
  - pptx → pptx-preview **单页模式**（`mode:'slide'` + `renderSingleSlide`）：一页 DOM 约 800KB、切页 2ms；list 模式 28 页会铺 24MB DOM，手机上顶不住
- `src/app.js`：`fileKind()` 拆出 cad / word / sheet / slide 四类；详情预览 + 全屏查阅各加四条支路；引擎用 `loadKit()` 按需加载
- `src/app.css`：新增 CAD / 表格 / 幻灯片 / 文档容器样式（含手机断点）
- `wrangler.toml`：新增 `[assets] directory = "./public"`——WASM 7.7MB 不能内联进 Worker（免费版 3MB）
- `build.mjs`：构建时把两个引擎同步到 `public/assets/js/`

**验收（本地 mock + 真浏览器，桌面 1280×900 / 手机 390×844）**
- DWG 3.9MB：解析 2.1s，全图渲染 23ms，放大渲染 20~30ms；中文标注、电气符号、标题栏都正确
- Word 1.7MB：详情 540px 滚动区，全屏文档高 10992px，中文排版正常
- PPT 6.5MB / 28 页：单页切换 2ms，翻页正常
- Excel：2 个工作表切换、252 个单元格正常
- 手机端四类均无横向溢出（docW === win === 390）
- 回归：PDF 预览、故障码速查（BOSCH P0403 → 15 条）未受影响，控制台零报错

**已知**
- 老版 `.doc` / `.xls`（二进制格式）不能保真渲染，走「下载后用 Office 打开」提示
- DWG 加密/特殊版本可能解析失败，会让用户下载用 CAD 软件开
- 首次打开 DWG 要拉 7.7MB 的 WASM（Cloudflare 会 brotli 压缩，实际约 2MB，之后走浏览器缓存）
