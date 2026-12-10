# 汽修资料库 · AUTO REPAIR HUB

一个自用的汽修技术资料库：**查资料 + 存资料**，按四条线归档，文件全部放在 Cloudflare R2，不占仓库体积。

线上地址：`https://repair-hub.fupeng.workers.dev`

---

## 功能

- **四种分类维度**
  - 柴油车型：**品牌 → 车型 两级**，22 个品牌 × 93 个车系，侧栏「柴油车型」里每个品牌右侧有个小三角，点开展开该品牌的车系（如 东风柳汽 → 乘龙 H7 / 乘龙 H5 / 乘龙 M5，中国重汽 → 豪沃 T7H / 汕德卡 C7H）。点品牌看整个品牌，点车型只看这一款；资料里出现清单之外的车系会自动补进对应品牌下
  - 发动机品牌：**品牌 → 机型 两级**，康明斯（ISB / ISD / ISF / ISG / ISM / QSB / QSL…）、潍柴（WP10 / WP12 / WP13…）、玉柴、云内动力、锡柴、徳国曼、道依茨、五十铃、重汽曼（MC07 / MC11 / MC13）；清单外的机型可自由输入，侧栏会自动补进对应品牌下
  - 电控系统：**大类 → 系统 → 型号 三级**，发动机 ECU（康明斯 / 博世 / 德尔福 / 潍柴自主 / 玉柴自主 / 解放自主）、后处理 SCR、变速箱 TCU（法士特 / 采埃孚 / 伊顿 / 万里扬）、ABS/ESP、SRS、BCM、HVAC、网关 CAN、ADAS、新能源三电、仪表防盗；ECU 再分型号，康明斯 CM2150 / CM2220 / CM2250 / CM2350 / CM2450 / CM2880 / CM850 / CM871，博世 EDC7 / EDC16 / EDC17 / EDC17CV44 / EDC17CV54 / MD1，德尔福 DCM3.1 / DCM3.2 / DCM3.3 / DCM3.7 / DCM6.2 / DCM6.24 / DCM7.1 / DCM7.1AP / DCM7.24 / MT20 / MT22.1 / DDi11两插 / 德尔福-ETC3 / ETC7C三插，潍柴自主 WISE10A / WISE10B / WISE10D / WISE11 / WISE12A / WISE12B / WISE13A～WISE13J / WISE15 / WISE15C / WISE17 / WISE18A，玉柴自主 YCECU100 / 亚新科GD-1-R01 / ECU4PH / TD600 / 玉柴GMS / 玉柴船机，解放自主 锡柴自主FEUP / 大柴自主FEUP / FA08 / FA10 / 马牌FEUP；清单外的型号可自由输入，侧栏会自动补进对应系统下；旧资料只有具体系统时，大类自动归位
  - 故障码：P 动力总成 / B 车身 / C 底盘 / U 网络通信，四族自动归类
  - 后处理系统：**供应商 → 型号 二级**，不再分类型，供应商有康明斯 ACM、博世、潍柴自主、东风、玉柴三立、天纳克、凯龙、重汽、艾可蓝、威孚力达、恒和-福爱、依柯卡特、亿利蓝洁、易控、合肥神舟、洛特福、凯德斯、恒和国六、凯瑞伟柯斯、大陆马牌；供应商再分型号，博世 DCU17HD01 / DCU15D2 / DCU17CV51 / DCU17PC42 / DCU17PC43 / DCU17PC01 / DCU15 / DCU24，东风 TL-DCU / ACM1880 / DTES-A2CU / DTES-ACU / ACM2 / DDi 国六ACM / 东风-ACM / CES-ACM / 迪耐斯-ACU / 迪耐斯-A2CU / A3CU / EBox，康明斯 ACM，潍柴自主 DCU1，天纳克 DCU1.0 / DCU7.0 / Tenneco 7.1 / Tenneco 1.5 / Tenneco ACU，凯龙 KL_KX_303，重汽 自制SCR 一代/二代/三代/VI，艾可蓝 ActNOx2.0 / 2.1 / 3.0 / 3.1，威孚力达 ReNOx2.0 / SCR-DCU_V4.3，恒和-福爱/恒和国六 Henghe-SCR A1.0 / L1.0 / FAI SCR-A / SCR-L，凯德斯 KDS3.1；其中 ActNOx、ReNOx、KDS3.1、自制SCR 一代等是整套尿素喷射系统的代号，不是控制器上的硬件型号，清单里照实收着；依柯卡特、亿利蓝洁、易控、合肥神舟、洛特福、凯瑞伟柯斯、大陆马牌、玉柴三立网上没查到公开的型号，清单先空着，可自由输入，侧栏会自动补进对应供应商下；康明斯 ACM2.2 查不到是康明斯的（是西门子/大陆给奔驰、底特律柴油机的模块），已从清单里去掉
- **资料上传**：拖拽多文件上传，一次共用一套分类信息；进度条、秒传后的索引自动建档
- **在线预览**：详情弹窗小窗预览，点「全屏查阅」铺满屏幕看
  - PDF：按需取片段渲染第一页，十几 MB 的电路图不用整份下完才出画面
  - **DWG 图纸**：浏览器里直接解析，可拖拽平移、滚轮/双指缩放、一键适应；十多万条线的整车线路图也是只画看得见的部分，不卡
  - **Word / Excel / PPT**：保留原版式渲染；Excel 多工作表可切换；PPT 单页模式，几十页也不占内存
  - 图片 / 视频 / 文本（图片可点击放大、文本可调字号、上下份切换）
- **上传自动识别**：选完文件自动从文件名识别品牌、车系、发动机品牌、电控系统、后处理、故障码、年款、资料类型填进表单，多文件各自识别，可手改；「车型 / 车系」可以自由输入，也可以点右侧 ▾ 按所选品牌挑（选了品牌只列该品牌的车型）
- **全文搜索**：标题 / 车型 / 系统 / 故障码 / 标签 / 备注 / 文件名，多关键词空格分隔
- **车型清单**：`src/app.js` 顶部的 `MODELS` 一张表，改车型只动这里，侧栏、筛选、上传下拉、文件名识别四处会一起跟着变
- **故障码速查**：三套码制
  - 商用车 SPN/FMI：55 个系统、15222 条，覆盖发动机 ECU（东康/玉柴/潍柴/云内，国五国六汽柴油）、变速箱 AMT（法士特/采埃孚/伊顿/万里扬）、缓速器、ABS/EBS/ESC、AEBS、ECAS、BCM、VCU、TPMS、EPB、空调、网关等；可按系统筛选，支持 SPN 编码、故障现象关键词，维修建议与可能原因可展开
  - 康明斯国六 FC 码：143 条，覆盖后处理 14 类部件（尿素泵、尿素喷嘴、UQS 液位/品质、NOx、EGTS 排气温度、压差传感器、尿素加热器、温度传感器、DOC 催化器、再生控制、SCR 系统），其中 130 条带 SPN/FMI 对照、故障描述、诊断步骤与检查标准，关联码可点击跳转；另有 13 条（温度传感器 / 三元催化器 / 博世尿素泵 / EGTS 分册）手册正文页暂未取得，标注为“诊断步骤待补”
  - OBD 通用码：49 条 P/B/C/U 常见码（含义 + 排查方向）
- **康明斯标定下载**：顶栏 / 侧栏「康明斯标定」，输入 ECM Code（如 IU10015）查询，显示文件名、大小、上传日期，点下载直接从康明斯网关取 .bil 标定文件。查询走本站 `GET /api/cal/search?ecmCode=`（Worker 中转康明斯网关 `mspdatagateway.service.cummins.com.cn/api/intelect/search`，避免浏览器跨域，公开可用无需密钥）；下载链接由查询返回的 `filePath + '/' + fileName` 拼成（`…/api/intelect/download?path=<编码后的完整路径>`），浏览器直接下载，无需登录
- **康明斯标定上传（备用）**：上传时资料类型选「康明斯标定」，或直接传 .bil 文件（文件名自动识别标定号，如 IU10015.bil → 标定号 IU10015，存为 `calCode` 字段，详情里可改）。这类条目**不显示在首页**（列表、搜索、侧栏计数都不出现，只计入已用容量和文件数）；只有在「康明斯标定」查询时康明斯那边查不到（或连不上），才会拿站里上传的同标定号文件出来显示下载（按标定号匹配，文件名 / 标题也认），点下载走本站 `/api/file/<id>?dl=1`
- **权限**：浏览和搜索公开，上传和删除需要 ADMIN_KEY（存在浏览器本地，不上传）

## 架构

```
浏览器 ──► Cloudflare Worker（页面 + API）
                 │
                 ├─ R2 绑定 BUCKET
                 │    ├─ files/<id>/<文件名>     原始文件
                 │    └─ _meta/index.json        分类索引
                 └─ 环境变量 ADMIN_KEY
```

全部在一个 Worker 里，只有一个域名要维护。

查阅引擎（DWG 的 WASM、Word/Excel/PPT 渲染库）放在 `public/assets/` 走静态资源，不进 Worker 主脚本——主脚本要稳定在免费版 3MB 以内。
`node build.mjs` 会把 `src/cad-viewer.js`、`src/doc-viewer.js` 同步到 `public/assets/js/`。R2 凭证不出现在前端（连 R2 的 S3 key 都不需要——Worker 直接用绑定读写）。

## 数据文件

故障码数据单独放在 **`src/codes.js`**，改码表只动这一个文件，`app.js` 只做查询和渲染：

| 变量 | 内容 |
|---|---|
| `CODE_SYSTEMS` | 55 个系统 `[系统名, 大类]` |
| `CODE_GROUPS` | 大类列表 |
| `SPN_CODES` | 15222 条 `[SPN, FMI, 中文, 等级, 系统序号, 仪表显示, 维修建议, 可能原因, 英文]` |
| `CODES` | 49 条 OBD 通用码 |

构建时 `codes.js` 会另外输出一份 `dist/codes.js`，由 Worker 在 `/codes.js` 提供；
页面点开「故障码速查」时才加载这个文件，不拖慢首页。

## 本地开发

```bash
node build.mjs          # src/* → dist/worker.js + dist/codes.js
npx wrangler dev        # 本地跑（需要 wrangler.toml 或 --config）
```

## 部署

```bash
node build.mjs
npx wrangler deploy
```

或用仓库里的 GitHub Actions：在仓库 Secrets 里配置 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`，push 到 `main` 自动构建部署。

R2 桶名默认 `repair-hub`，要换改 `wrangler.toml` 里的 `bucket_name`。

## API

| 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|
| GET | `/api/items` | 全量索引 | — |
| GET | `/api/verify` | 校验密钥 | 密钥 |
| PUT | `/api/upload` | 上传文件（header: `x-file-name`、`x-meta`） | 密钥 |
| PATCH | `/api/items/:id` | 改资料信息（标题 / 分类 / 标签 / 备注，不动文件） | 密钥 |
| DELETE | `/api/items/:id` | 删记录 + 删文件 | 密钥 |
| GET | `/api/file/:id` | 读文件（支持 Range、`?dl=1` 强制下载） | — |

## 限制

- 单个文件 ≤ 90MB（Worker 请求体限制，免费版 100MB）
- 免费额度：R2 存储 10GB + 每月 100 万次 A 类操作，个人资料库够用
