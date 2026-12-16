/* ================= 常量 ================= */
/* 柴油车型（重卡 / 中轻卡 / 皮卡 / 柴油乘用车） */
const BRANDS = [
  '一汽解放','东风商用车','东风股份','东风柳汽','中国重汽','陕汽','福田戴姆勒','福田股份','上汽红岩','大运重卡','徐工','三一重卡',
  '江铃JMC','江淮JAC','江西五十铃','庆铃','南京依维柯','上汽大通','郑州日产','工程机械','农机','其他'
];
/* 车型（车系）树：品牌 → 车系。侧栏品牌下展开，上传表单按品牌给建议 */
const MODELS = {
  '一汽解放': ['J6P', 'J6L', 'J6M', 'J6F', 'JH6', 'J7', '虎VH', '龙V'],
  '东风商用车': ['天龙', '天龙 KL', '天龙 KX', '天龙 VL', '天龙 KC', '天锦', '天锦 KR', '天锦 VR'],
  '东风股份': ['多利卡 D6', '多利卡 D9', '福瑞卡', '凯普特', '途逸'],
  '东风柳汽': ['乘龙 H7', '乘龙 H5', '乘龙 M5', '乘龙 M3', '乘龙 T7', '乘龙 T5', '霸龙'],
  '中国重汽': ['豪沃 T7H', '豪沃 TX', '豪沃 TH7', '汕德卡', '汕德卡 C7H', '汕德卡 G7', '豪瀚 N7G', '黄河 X7'],
  '陕汽': ['德龙 X3000', '德龙 X5000', '德龙 M3000', '德龙 L3000', '轩德'],
  '福田戴姆勒': ['欧曼 EST', '欧曼 GTL', '欧曼 ETX', '欧曼 银河'],
  '福田股份': ['奥铃 CTS', '奥铃 速运', '时代 小卡', '图雅诺', '拓陆者'],
  '上汽红岩': ['杰狮 C6', '杰狮 H6', '杰卡'],
  '大运重卡': ['大运 N8', '大运 N9', '大运 V9'],
  '徐工': ['汉风 G7', '汉风 G9'],
  '三一重卡': ['江山', '王道'],
  '江铃JMC': ['顺达', '凯运', '凯锐', '域虎', '驭胜', '全顺 V348', '特顺'],
  '江淮JAC': ['骏铃', '帅铃', '康铃', '格尔发 K 系', '格尔发 A 系'],
  '江西五十铃': ['D-MAX', '瑞迈', '铃拓', 'mu-X'],
  '庆铃': ['100P', '600P', '700P', 'FVR', 'T17'],
  '南京依维柯': ['得意', '欧胜', '威尼斯'],
  '上汽大通': ['V80', 'V90', 'T60', 'T70'],
  '郑州日产': ['纳瓦拉', '锐骐'],
  '工程机械': ['挖掘机', '装载机', '压路机'],
  '农机': ['拖拉机', '收割机'],
  '其他': []
};
const ALL_MODELS = Object.keys(MODELS).reduce((a, b) => a.concat(MODELS[b].map(m => ({ v: m, label: b + ' · ' + m }))), []);
const SYSTEMS = ['康明斯 ECU','博世 ECU','德尔福 ECU','潍柴自主 ECU','玉柴自主 ECU','解放自主 ECU','玉柴 SCR','解放 SCR','康明斯 SCR','博世 SCR','变速箱 TCU','ABS / ESP','安全气囊 SRS','车身 BCM','空调 HVAC','网关 / CAN','ADAS 驾驶辅助','新能源三电','仪表 / 防盗','其他'];
/* 后处理供应商（图片里的后处理品牌：博世 / 潍柴自主 / 东风 / 玉柴三立 / 天纳克 / 凯龙 / 重汽 / 艾可蓝 / 威孚力达 / 恒和-福爱 / 依柯卡特 / 亿利蓝洁 / 易控 / 合肥神舟 / 洛特福 / 凯德斯 / 恒和国六 / 凯瑞伟柯斯 / 大陆马牌；康明斯的后处理叫 ACM，保留在清单里） */
const AFTER = ['康明斯 ACM','博世','潍柴自主','东风','玉柴三立','天纳克','凯龙','重汽','艾可蓝','威孚力达','恒和-福爱','依柯卡特','亿利蓝洁','易控','合肥神舟','洛特福','凯德斯','恒和国六','凯瑞伟柯斯','大陆马牌','其他'];
/* 后处理型号（供应商 → 型号；图片里只给了博世和东风的型号，其他供应商清单先空着，可自由输入，侧栏会自动补上） */
/* 后处理型号：图片里的博世/东风 + 网上查到的型号（只收查到出处的；系统代号如 ActNOx3.0 / ReNOx2.0 / KDS3.1 是整套尿素喷射系统的名字，不是控制器上的硬件型号，清单里照实收着，见 README 说明） */
const AFTER_MODELS = {
  /* 博世：图片里的 DCU17HD01 / DCU15D2 / DCU17CV51 / DCU17PC42，网上再查到 DCU17PC43 / DCU17PC01 / DCU15 / DCU24 */
  '博世': ['DCU17HD01','DCU15D2','DCU17CV51','DCU17PC42','DCU17PC43','DCU17PC01','DCU15','DCU24'],
  /* 东风：图片里的 TL-DCU / ACM1880 / DTES-A2CU / DTES-ACU / ACM2 / DDi 国六ACM，网上再查到 东风-ACM / CES-ACM / 迪耐斯-ACU / 迪耐斯-A2CU / A3CU / EBox（TL-DCU、DTES- 前缀网上没查到出处，图里有就先留着） */
  '东风': ['TL-DCU','ACM1880','DTES-A2CU','DTES-ACU','ACM2','DDi 国六ACM','东风-ACM','CES-ACM','迪耐斯-ACU','迪耐斯-A2CU','A3CU','EBox'],
  /* 康明斯：ACM2.2 查不到是康明斯的（是西门子/大陆给奔驰、底特律柴油机的模块），已去掉，只留 ACM */
  '康明斯 ACM': ['ACM'],
  /* 潍柴自主：潍柴自己的 DCU 叫 DCU1 */
  '潍柴自主': ['DCU1'],
  '玉柴三立': ['玉柴三立'],
  /* 天纳克：DCU1.0 / DCU7.0 / Tenneco 7.1 / Tenneco 1.5 / Tenneco ACU */
  '天纳克': ['DCU1.0','DCU7.0','Tenneco 7.1','Tenneco 1.5','Tenneco ACU'],
  /* 凯龙：KL_KX_303（尿素泵集成 DCU） */
  '凯龙': ['凯龙1代','凯龙2.0','凯龙2.1','凯龙3.5'],
  /* 重汽：自制 SCR 一代 / 二代 / 三代 / VI（系统代别） */
  '重汽': ['自制SCR 一代','自制SCR 二代','自制SCR 三代','自制SCR VI'],
  /* 艾可蓝：ActNOx2.0 / 2.1 / 3.0 / 3.1（系统代号） */
  '艾可蓝': ['ActNOx2.0','ActNOx2.1','ActNOx3.0','ActNOx3.1'],
  /* 威孚力达：ReNOx2.0（系统代号）、SCR-DCU_V4.3 */
  '威孚力达': ['ReNOx2.0','SCR-DCU_V4.3'],
  /* 恒和-福爱：Henghe-SCR A1.0 / L1.0、FAI SCR-A / SCR-L */
  '恒和-福爱': ['Henghe-SCR A1.0','Henghe-SCR L1.0','FAI SCR-A','FAI SCR-L'],
  '依柯卡特': [],
  '亿利蓝洁': [],
  '易控': [],
  '合肥神舟': [],
  '洛特福': [],
  /* 凯德斯：KDS3.1（系统代号，尿素泵集成 DCU） */
  '凯德斯': ['KDS3.1','KDS4.1','KDS5.1'],
  /* 恒和国六和恒和-福爱是同一家，型号一样 */
  '恒和国六': ['Henghe-SCR A1.0','Henghe-SCR L1.0','FAI SCR-A','FAI SCR-L'],
  '凯瑞伟柯斯': [],
  '大陆马牌': []
};
const ALL_AFTER_MODELS = Object.keys(AFTER_MODELS).reduce((a, b) => a.concat(AFTER_MODELS[b].map(m => ({ v: m, label: b + ' · ' + m }))), []);
function afterSupplierOfModel(model) {
  for (const s of Object.keys(AFTER_MODELS)) if (AFTER_MODELS[s].includes(model)) return s;
  return '';
}
/* 柴油机机械本体 + 燃油/进排气 */
const ENGINES = ['康明斯','潍柴','玉柴','东风','云内动力','锡柴','徳国曼','道依茨','五十铃','重汽曼'];
/* 发动机型号（二级：品牌 → 机型，康明斯 ISB / ISD / ISF 起头；清单外的机型可自由输入，侧栏会自动补上） */
const ENGINE_MODELS = {
  '康明斯': ['ISB','ISD','ISF','ISG','ISL','ISM','ISZ','ISDe','QSB','QSL','B6.7','L9','X12','X15'],
  '潍柴': ['WP2','WP3','WP4','WP5','WP6','WP7','WP10','WP12','WP13','WD10','WD615'],
  '玉柴': ['YC4D','YC4E','YC4F','YC6A','YC6J','YC6K','YC6L','YC6M','YC6T'],
  '东风': ['雷诺','风神','DDI'],
  '云内动力': ['YN33','YN38','YN4100','YN4102','D19','D20','D25','D30'],
  '锡柴': ['CA4DL','CA4DK','CA6DL','CA6DM','CA6SM'],
  '徳国曼': ['D0834','D0836','D2066','D2676'],
  '道依茨': ['BF4M2012','BF6M1013','TCD2012','TCD2013','TCD2015'],
  '五十铃': ['4JB1','4JG2','4KH1','4HK1','6HK1','6WG1'],
  '重汽曼': ['MC05','MC07','MC11','MC13']
};
const ALL_ENGINE_MODELS = Object.keys(ENGINE_MODELS).reduce((a, b) => a.concat(ENGINE_MODELS[b].map(m => ({ v: m, label: b + ' · ' + m }))), []);
/* 电控系统（二级：大类 → 具体系统；旧资料只有具体系统时，大类按这张表自动归位） */
const SYSTEM_GROUPS = {
  '发动机 ECU': ['康明斯 ECU','博世 ECU','德尔福 ECU','潍柴自主 ECU','玉柴自主 ECU','解放自主 ECU','电装 ECU','南岳 ECU','威特 ECU','易控 ECU','菱电 ECU','奥易克斯 ECU'],
  '后处理 SCR': ['康明斯 SCR','玉柴 SCR','解放 SCR','博世 SCR'],
  '变速箱 TCU': ['变速箱 TCU','法士特 TCU','采埃孚 TCU','伊顿 TCU','万里扬 TCU'],
  'ABS / ESP': ['ABS / ESP'],
  '安全气囊 SRS': ['安全气囊 SRS'],
  '车身 BCM': ['车身 BCM'],
  '空调 HVAC': ['空调 HVAC'],
  '网关 / CAN': ['网关 / CAN'],
  'ADAS 驾驶辅助': ['ADAS 驾驶辅助'],
  '新能源三电': ['新能源三电'],
  '仪表 / 防盗': ['仪表 / 防盗'],
  '其他': ['其他']
};
const SYSTEM_CATS = Object.keys(SYSTEM_GROUPS);
function systemCatOf(system) {
  for (const c of SYSTEM_CATS) if (SYSTEM_GROUPS[c].includes(system)) return c;
  return '';
}
/* 电控型号（二级之下的型号：系统 → 型号，康明斯 CM2150 / CM2880 起头；清单外的型号可自由输入，侧栏会自动补上） */
const SYSTEM_MODELS = {
  '康明斯 ECU': ['CM2150','CM2220','CM2250','CM2350','CM2450','CM2620','CM2670','CM2880','CM850','CM871','CM876'],
  /* 博世：图片里的 EDC17CV44 / EDC17CV54 / EDC17C81 / EDC17CV41 / EDC17CV43 / EDC17CV53 / EDC17C53 / EDC17C55 / EDC17C04 / EDC17C62 / EDC17C63 / EDC17C49 / EDC17C69 / EDC17CP52 / EDC16UC40 / EDC16C39 / EDC16C41 / EDC16C8 / EDC16CP / EDC15C7 / EDC15M1 / EDC7UC31 / EDC7C1 / EDC7C32 / EDCMS5 / EDCMS6.3 / EDCM5.3 / MD1CE100 / MD1CE108 / MD1CC878 / MD1CS089 / MD1CE868 / MD1CE878 / MD1CS162 / MD1CE101 / MD1CE869 / MD1CS069（“MD1CE868、878”一张图是两个型号） */
  '博世 ECU': ['EDC7','EDC16','EDC17','EDC17CV44','EDC17CV54','MD1','EDC15C7','EDC15M1','EDC16C39','EDC16C41','EDC16C8','EDC16CP','EDC16UC40','EDC17C04','EDC17C49','EDC17C53','EDC17C55','EDC17C62','EDC17C63','EDC17C69','EDC17C81','EDC17CP52','EDC17CV41','EDC17CV43','EDC17CV53','EDC7C1','EDC7C32','EDC7UC31','EDCMS5','EDCMS6.3','EDCM5.3','MD1CC878','MD1CE100','MD1CE101','MD1CE108','MD1CE868','MD1CE869','MD1CE878','MD1CS069','MD1CS089','MD1CS162'],
  /* 德尔福：图片里的 DCM6.24 / DCM7.24 / DCM3.7 / DCM3.2 / DCM3.1 / DCM7.1AP / MT22.1 / MT20 / DDi11两插 / 德尔福-ETC3 / ETC7C三插 / 德尔福三插头 */
  '德尔福 ECU': ['DCM3.1','DCM3.2','DCM3.3','DCM3.7','DCM6.2','DCM6.24','DCM7.1','DCM7.1AP','DCM7.24','MT20','MT22.1','DDi11两插','德尔福-ETC3','ETC7C三插','德尔福三插头（正面）','德尔福三插头（侧面）'],
  /* 潍柴自主：图片里的 WISE10 / WISE11 / WISE12 / WISE13 / WISE15 / WISE17 / WISE18 系列 */
  '潍柴自主 ECU': ['WISE10A','WISE10B','WISE10D','WISE11','WISE12A','WISE12B','WISE13A','WISE13B','WISE13C','WISE13D','WISE13E','WISE13G','WISE13H','WISE13J','WISE15','WISE15C','WISE17','WISE18A'],
  /* 玉柴自主：图片里的 YCECU100 / 亚新科GD-1-R01 / ECU4PH / TD600 / 玉柴GMS / 玉柴船机（玉柴自主_YCECU100_威特单体泵是 YCECU100 的一个版本，归在 YCECU100 下） */
  '玉柴自主 ECU': ['YCECU100','亚新科GD-1-R01','ECU4PH','TD600','玉柴GMS','玉柴船机'],
  /* 解放自主：图片里的 锡柴自主FEUP / 大柴自主FEUP / FA08 / FA10 / 马牌FEUP */
  '解放自主 ECU': ['锡柴自主FEUP','大柴自主FEUP','FA08','FA10','马牌FEUP'],
  '电装 ECU': ['C31','C32','DC1WC40'],
  '南岳 ECU': ['R01-R02','R03','R04','单体泵'],
  '威特 ECU': ['ECU20','ECU25A','ECU25E','ECU30'],
  '易控 ECU': ['48针脚','80针脚','121针脚'],
  '菱电 ECU': [],
  '奥易克斯 ECU': ['AECS_FC34']
};
const ALL_SYSTEM_MODELS = Object.keys(SYSTEM_MODELS).reduce((a, b) => a.concat(SYSTEM_MODELS[b].map(m => ({ v: m, label: b + ' · ' + m }))), []);
/* 资料类型：维修案例笔记 / 保险盒（保险丝·继电器）定义 */
const KINDS = ['整车原理图','驾驶室原理图','底盘原理图','发动机原理图','ECU原理图','SCR原理图','案例笔记','保险盒定义','康明斯标定'];
/* 故障码数据统一放在 codes.js（独立数据文件），本文件只负责查询与渲染 */


/* ================= 状态 ================= */
const CLIENT_ID = (() => {
  let v = localStorage.getItem('rh_uid');
  if (!v) { v = 'u_' + Math.random().toString(36).slice(2, 10); localStorage.setItem('rh_uid', v); }
  return v;
})();
const S = {
  items: [],
  nav: 'all',
  brand: null, model: null, engine: null, engineModel: null, systemCat: null, system: null, systemModel: null, after: null, afterModel: null, kind: null,
  openBrand: null, openEngine: null, openSystem: null, openSysModel: null, openAfter: null,
  grpOpen: {},   // 侧栏分组手动展开/收起状态（默认都收起）
  q: '',
  view: localStorage.getItem('rh_view') || (innerWidth <= 860 ? 'list' : 'grid'),
  key: localStorage.getItem('rh_key') || '',
  files: [],
  cur: null,
  editing: false
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtSize = (n) => { if (!n) return '—'; const u = ['B', 'KB', 'MB', 'GB']; let i = 0, v = n; while (v >= 1024 && i < 3) { v /= 1024; i++; } return (i ? v.toFixed(1) : v) + ' ' + u[i]; };
const fmtDate = (t) => { if (!t) return ''; const d = new Date(t); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const ago = (t) => { const s = (Date.now() - new Date(t).getTime()) / 1000; if (s < 60) return '刚刚'; if (s < 3600) return Math.floor(s / 60) + ' 分钟前'; if (s < 86400) return Math.floor(s / 3600) + ' 小时前'; return Math.floor(s / 86400) + ' 天前'; };

function toast(msg, bad) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast' + (bad ? ' bad' : '');
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 2600);
}

function fileKind(name, type) {
  const e = (name.split('.').pop() || '').toLowerCase();
  if (type && type.startsWith('image/')) return { k: 'img', icon: '🖼' };
  if (type && type.startsWith('video/')) return { k: 'vid', icon: '🎬' };
  if (type && type.startsWith('audio/')) return { k: 'aud', icon: '🎵' };
  if (e === 'pdf') return { k: 'pdf', icon: '📕' };
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'heic'].includes(e)) return { k: 'img', icon: '🖼' };
  if (['mp4', 'mov', 'avi', 'mkv', 'webm', 'flv'].includes(e)) return { k: 'vid', icon: '🎬' };
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(e)) return { k: 'zip', icon: '🗜' };
  if (['dwg', 'dxf'].includes(e)) return { k: 'cad', icon: '📐' };
  if (['doc', 'docx', 'rtf', 'odt'].includes(e)) return { k: 'word', icon: '📄' };
  if (['xls', 'xlsx', 'csv', 'ods'].includes(e)) return { k: 'sheet', icon: '📊' };
  if (['ppt', 'pptx', 'odp'].includes(e)) return { k: 'slide', icon: '📽' };
  if (['txt', 'md', 'json', 'xml', 'log', 'ini'].includes(e)) return { k: 'doc', icon: '📝' };
  return { k: 'other', icon: '📎' };
}

/* 查阅引擎按需加载：第一次打开某类文件才去取，之后浏览器自己缓存 */
const _kitP = {};
function loadKit(name) {
  if (_kitP[name]) return _kitP[name];
  const src = name === 'cad' ? '/assets/js/cad-viewer.js' : '/assets/js/doc-viewer.js';
  _kitP[name] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { _kitP[name] = null; reject(new Error('引擎加载失败')); };
    document.head.appendChild(s);
  });
  return _kitP[name];
}


/* 旧分类值 → 新分类值（历史资料自动归位，不改存储） */
const LEGACY_BRAND = {
  '江淮 骏铃/帅铃': '江淮JAC', '江淮 格尔发': '江淮JAC',
  '江西五十铃 D-MAX': '江西五十铃', '五十铃 mu-X': '江西五十铃',
  '庆铃 五十铃': '庆铃', '福田 欧曼': '福田戴姆勒',
  '福田 奥铃/时代': '福田股份', '福田 拓陆者': '福田股份',
  '一汽解放 J6/J7': '一汽解放', '东风天龙/天锦': '东风商用车',
  '东风 多利卡': '东风股份', '中国重汽 豪沃/汕德卡': '中国重汽',
  '陕汽 德龙': '陕汽', '上汽红岩 杰狮': '上汽红岩', '徐工 汉风': '徐工',
  '江铃 顺达/凯运': '江铃JMC', '江铃 域虎': '江铃JMC', '江铃 驭胜': '江铃JMC',
  '上汽大通 V80/V90': '上汽大通', '郑州日产 纳瓦拉': '郑州日产',
  '长城 炮/风骏': '其他', '哈弗 柴油版': '其他', '大众 柴油版': '其他',
  '奔驰 柴油版': '其他', '宝马 柴油版': '其他', '路虎 柴油版': '其他'
};
const LEGACY_SYSTEM = { '发动机 EMS': '其他' };
/* 搜索容错：整串没命中时，去掉标点空格后按顺序逐字找（子序列）。
   标题是「中国重汽_国六后处理系统讲解」，搜「中国重汽国六后处理讲解」也能找到 */
function fuzzyHas(hay, w) {
  if (hay.includes(w)) return true;
  const h = hay.replace(/[^\u4e00-\u9fffa-z0-9]/g, '');
  const q = w.replace(/[^\u4e00-\u9fffa-z0-9]/g, '');
  if (q.length < 4) return false;
  let i = 0;
  for (const ch of h) { if (ch === q[i]) i++; if (i === q.length) return true; }
  return false;
}
function normalizeItem(it) {
  if (it && it.brand && LEGACY_BRAND[it.brand]) it.brand = LEGACY_BRAND[it.brand];
  if (it && it.system && LEGACY_SYSTEM[it.system]) it.system = LEGACY_SYSTEM[it.system];
  // 旧资料只有具体系统：大类按分组表自动归位
  if (it && it.system && !it.systemCat) it.systemCat = systemCatOf(it.system);
  // 后处理不再分类型：旧资料的后处理字段如果存的是类型（如 SCR 尿素）直接清掉；
  // 只有型号没有供应商时，按型号反推供应商（如 DCU17HD01 → 博世）；旧的 afterType 字段直接丢掉
  if (it) {
    if (it.after && ['SCR 尿素', 'DPF 颗粒捕集', 'EGR 废气再循环', 'DOC 氧化催化', 'GPF / POC', 'NOx / 排温传感器'].includes(it.after)) it.after = '';
    if (!it.after && it.afterModel) it.after = afterSupplierOfModel(it.afterModel);
    delete it.afterType;
  }
  // 资料类型改名：旧的 'SCR 原理图'（带空格）统一成 'SCR原理图'，侧栏和搜索不再分成两类
  if (it && it.kind === 'SCR 原理图') it.kind = 'SCR原理图';
  // 旧资料里没分类型的标定文件（.bil，或带标定号的压缩包）：自动归为康明斯标定，首页不再显示；
  // 已经手动分过类的不动，只补没分类型的
  // 「博士」是「博世」的常见误写，C40/C41/C44 是 EDC16UC40/EDC17CV41/EDC17CV44 简写：
  // 已上传的这类资料自动归到博世 ECU 对应型号，进 ECU资料页
  if (it) {
    const t = (it.title || '') + ' ' + (it.fileName || '');
    const alias = /博士\s*C44/i.test(t) ? 'EDC17CV44' : /博士\s*C41/i.test(t) ? 'EDC17CV41' : /博士\s*C40/i.test(t) ? 'EDC16UC40' : '';
    if (alias) { it.systemCat = '发动机 ECU'; it.system = '博世 ECU'; it.systemModel = alias; }
    // 电装/南岳/威特/易控/菱电/奥易克斯：标题写明品牌就归对应 ECU（盖过锡柴/玉柴等发动机名误认）
    const ecuBrand = /电装/.test(t) ? '电装 ECU' : /南岳/.test(t) ? '南岳 ECU' : /威特/.test(t) ? '威特 ECU'
      : /易控/.test(t) ? '易控 ECU' : /菱电/.test(t) ? '菱电 ECU' : /奥易克斯/.test(t) ? '奥易克斯 ECU' : '';
    if (ecuBrand) { it.systemCat = '发动机 ECU'; it.system = ecuBrand; if (!/C31|C32|DC1WC40|R0|单体泵|ECU\d|针脚|FC34/i.test(it.systemModel || '')) it.systemModel = ''; }
    if (/德尔福\s*(7\.24|6\.24|3\.2|3\.7|3\.1|7\.1)/.test(t)) { it.systemCat = '发动机 ECU'; it.system = '德尔福 ECU'; it.systemModel = 'DCM' + t.match(/德尔福\s*([0-9.]+)/)[1]; }
    const cmM = t.match(/CM(2620|2670|876)/i);
    if (cmM && /康明斯/.test(t)) { it.systemCat = '发动机 ECU'; it.system = '康明斯 ECU'; it.systemModel = 'CM' + cmM[1]; }
    if (/博世\s*1CE100/i.test(t)) { it.systemCat = '发动机 ECU'; it.system = '博世 ECU'; it.systemModel = 'MD1CE100'; }
    if (!it.kind && it.systemCat === '后处理 SCR') it.kind = 'SCR原理图';
    if (!it.kind && it.systemCat === '发动机 ECU') it.kind = 'ECU原理图';
    // 标题里写了型号但没填型号字段的，按型号清单补上（如天龙 EDC17CV44 整车图）
    if (it.system && !it.systemModel && typeof SYSTEM_MODELS !== 'undefined' && SYSTEM_MODELS[it.system]) {
      const hit = SYSTEM_MODELS[it.system].filter(m => modelMatch(t, m)).sort((a, b) => b.length - a.length)[0];
      if (hit) it.systemModel = hit;
    }
    // 带「整车/线束」的资料不归 ECU资料（整车图/线束图按车型和类型找）
    if (/整车|线束/.test(it.title || '') && it.kind !== 'ECU原理图' && (it.systemCat === '发动机 ECU' || / ECU$/.test(it.system || ''))) {
      it.systemCat = ''; it.system = ''; it.systemModel = '';
    }
  }
  if (it && !it.kind && isCalFileName(it.fileName || '')) {
    it.kind = '康明斯标定';
    if (!it.calCode) it.calCode = guessCalCode((it.fileName || '').replace(/\.[^.]+$/, ''), it.fileName || '');
  }
  return it;
}

/* ================= 车型（车系）匹配 ================= */
const normKey = (s) => String(s == null ? '' : s).toLowerCase().replace(/[\s\-_·—/.,，。()（）]/g, '');

/* 车系值 → 标准车型名：先全等，再互相包含取最长；匹配不到就原样当自定义车型 */
function modelOf(brand, series) {
  const a = normKey(series);
  if (!a) return '';
  const list = MODELS[brand] || [];
  for (const m of list) if (normKey(m) === a) return m;
  let best = '';
  for (const m of list) {
    const b = normKey(m);
    if (!b) continue;
    if (a.includes(b) || b.includes(a)) {
      if (b.length > normKey(best).length) best = m;
    }
  }
  return best || String(series).trim();
}

/* 文件名里认车型：优先认当前品牌的，其次全品牌 */
function guessModel(base, brand) {
  const hay = normKey(base);
  if (!hay) return '';
  const scan = (list) => {
    let best = '';
    for (const m of list) {
      const k = normKey(m);
      if (!k) continue;
      if (k.length < 2 || k === hay) continue;
      if (hay.indexOf(k) < 0) continue;
      if (k.length > normKey(best).length) best = m;
    }
    return best;
  };
  if (brand) {
    const hit = scan(MODELS[brand] || []);
    if (hit) return hit;
  }
  for (const b of Object.keys(MODELS)) {
    const hit = scan(MODELS[b]);
    if (hit) return hit;
  }
  return '';
}

/* ================= 数据 ================= */
async function loadItems() {
  try {
    const r = await fetch('/api/items', { cache: 'no-store' });
    const d = await r.json();
    S.items = (d.items || []).map(normalizeItem);
  } catch (e) { S.items = []; toast('加载失败，检查网络', true); }
  render();
}

/* ================= 筛选 ================= */
/* 康明斯标定上传件不显示在首页（列表 / 搜索 / 侧栏都不出现），
   只在「康明斯标定」查询不到时作为备用下载 */
const isCalUpload = (i) => i && i.kind === '康明斯标定';
/* 首页不显示的资料类型：康明斯标定 + 保险盒定义（列表 / 搜索 / 侧栏计数都不进，
   只在各自的窗口里看：标定走「🗂 标定资料」，保险盒走「🔌 保险盒定义」） */
const isHiddenKind = (k) => k === '康明斯标定' || k === '保险盒定义';
const isHiddenFromHome = (i) => i && isHiddenKind(i.kind);

/* ---------- 拼音首字母 ----------
 * 不引拼音库：用中文排序（localeCompare 'zh' 按拼音排）对界字表二分，单个汉字 → 首字母。
 * 界字是每组拼音首字母里排最前的字：啊(a) 芭(b) 擦(c) 搭(d) 蛾(e) 发(f) 噶(g) 哈(h)
 * 击(j) 喀(k) 垃(l) 妈(m) 拿(n) 哦(o) 啪(p) 期(q) 然(r) 撒(s) 塌(t) 挖(w) 昔(x) 压(y) 匝(z)。
 * 多音字只取排序后的首选读音，搜东西够用。康明斯 → kms，潍柴 → wc，玉柴 → yc。 */
const PY_BOUNDS = '啊芭擦搭蛾发噶哈击喀垃妈拿哦啪期然撒塌挖昔压匝';
const PY_INITIALS = 'abcdefghjklmnopqrstwxyz';
function pinyinInitial(ch) {
  if (!ch || ch < '一' || ch > '鿿') return '';
  let lo = 0, hi = PY_BOUNDS.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (ch.localeCompare(PY_BOUNDS[mid], 'zh') >= 0) { ans = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return ans < 0 ? '' : PY_INITIALS[ans];
}
function pinyinInitials(s) {
  let out = '';
  for (const ch of String(s || '')) {
    if (ch >= '一' && ch <= '鿿') out += pinyinInitial(ch);
    else if (/[a-z0-9]/i.test(ch)) out += ch.toLowerCase();
  }
  return out;
}
/* 每条资料的拼音首字母串（标题 / 品牌 / 系统 / 标签…拼起来），算一次缓存着，搜索时直接用 */
function pyOf(i) {
  if (!i._py) {
    i._py = [i.title, i.brand, i.series, i.year, i.engine, i.engineModel, i.systemCat, i.system, i.systemModel, i.after, i.afterModel, i.kind, i.code, (i.tags || []).join(' '), i.note, i.fileName].map(pinyinInitials).join(' ');
  }
  return i._py;
}

function filtered() {
  const q = S.q.trim().toLowerCase();
  let arr = S.items.slice().filter(i => !isHiddenFromHome(i));
  if (S.nav === 'mine') arr = arr.filter(i => i.owner === CLIENT_ID);
  if (S.brand) arr = arr.filter(i => i.brand === S.brand);
  if (S.model) arr = arr.filter(i => modelOf(i.brand, i.series) === S.model);
  if (S.engine) arr = arr.filter(i => i.engine === S.engine);
  if (S.engineModel) arr = arr.filter(i => i.engineModel === S.engineModel);
  if (S.systemCat) arr = arr.filter(i => (i.systemCat || systemCatOf(i.system)) === S.systemCat);
  if (S.system) arr = arr.filter(i => i.system === S.system);
  if (S.systemModel) arr = arr.filter(i => i.systemModel === S.systemModel);
  if (S.after) arr = arr.filter(i => i.after === S.after);
  if (S.afterModel) arr = arr.filter(i => i.afterModel === S.afterModel);
  if (S.kind) arr = arr.filter(i => i.kind === S.kind);
  if (q) {
    arr = arr.filter(i => {
      const hay = [i.title, i.brand, i.series, i.year, i.engine, i.engineModel, i.systemCat, i.system, i.systemModel, i.after, i.afterModel, i.kind, i.code, (i.tags || []).join(' '), i.note, i.fileName, (i.files || []).map(f => f.fileName).join(' ')]
        .join(' ').toLowerCase();
      // 每个词：原文里有就命中；纯字母数字的词再去拼音首字母串里找（如 kms → 康明斯）
      return q.split(/\s+/).every(w => fuzzyHas(hay, w) || (/^[a-z0-9]+$/.test(w) && pyOf(i).includes(w)));
    });
  }
  arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  // 「最近上传」放在筛选之后再截断，否则先截 12 条再按品牌筛，常常一条都不剩
  if (S.nav === 'recent') arr = arr.slice(0, 12);
  return arr;
}

/* ================= 侧栏 ================= */
/* 分组默认都收起（打开网站不再自动展开柴油车型），点标题展开/收起，
   手动状态记在 S.grpOpen，重新渲染不会把展开的组又收回去；
   组里有生效的筛选时自动展开，除非用户手动收起过 */
const grpOpenCls = (key, filterOn) => {
  const m = (S.grpOpen || {})[key];
  return (m === true || (filterOn && m !== false)) ? 'open' : '';
};
function buildTree() {
  const counts = { brand: {}, engine: {}, engineModel: {}, systemCat: {}, system: {}, systemModel: {}, after: {}, afterModel: {}, kind: {} };
  const mtree = {};                       // 品牌 → { 车型: 数量 }
  const etree = {};                       // 发动机品牌 → { 机型: 数量 }
  const stree = {};                       // 电控大类 → { 具体系统: 数量 }
  const smtree = {};                      // 电控系统 → { 型号: 数量 }，如 康明斯 ECU → CM2150 / CM2880
  const amtree = {};                      // 后处理供应商 → { 型号: 数量 }，如 博世 → DCU17HD01
  S.items.forEach(i => {
    if (isHiddenFromHome(i)) return;   // 首页不显示的资料不进侧栏计数
    if (i.brand) counts.brand[i.brand] = (counts.brand[i.brand] || 0) + 1;
    if (i.engine) counts.engine[i.engine] = (counts.engine[i.engine] || 0) + 1;
    if (i.engineModel) counts.engineModel[i.engineModel] = (counts.engineModel[i.engineModel] || 0) + 1;
    const sc = i.systemCat || systemCatOf(i.system);
    if (sc) counts.systemCat[sc] = (counts.systemCat[sc] || 0) + 1;
    if (i.system) counts.system[i.system] = (counts.system[i.system] || 0) + 1;
    if (i.systemModel) counts.systemModel[i.systemModel] = (counts.systemModel[i.systemModel] || 0) + 1;
    if (i.after) counts.after[i.after] = (counts.after[i.after] || 0) + 1;
    if (i.afterModel) counts.afterModel[i.afterModel] = (counts.afterModel[i.afterModel] || 0) + 1;
    if (i.kind) counts.kind[i.kind] = (counts.kind[i.kind] || 0) + 1;
    if (i.brand && i.series) {
      const m = modelOf(i.brand, i.series);
      if (m) {
        const box = (mtree[i.brand] = mtree[i.brand] || {});
        box[m] = (box[m] || 0) + 1;
      }
    }
    if (i.engine && i.engineModel) {
      const box = (etree[i.engine] = etree[i.engine] || {});
      box[i.engineModel] = (box[i.engineModel] || 0) + 1;
    }
    if (sc && i.system) {
      const box = (stree[sc] = stree[sc] || {});
      box[i.system] = (box[i.system] || 0) + 1;
    }
    if (i.system && i.systemModel) {
      const box = (smtree[i.system] = smtree[i.system] || {});
      box[i.systemModel] = (box[i.systemModel] || 0) + 1;
    }
    if (i.after && i.afterModel) {
      const box = (amtree[i.after] = amtree[i.after] || {});
      box[i.afterModel] = (box[i.afterModel] || 0) + 1;
    }
  });

  // 旧资料里可能还留着不在清单内的品牌，让它们也能从侧栏点进去（排在「其他」前面）
  const extraBrands = Object.keys(counts.brand).filter(b => !BRANDS.includes(b));
  let brandList = BRANDS.slice();
  if (extraBrands.length) {
    const at = brandList.indexOf('其他');
    brandList = at < 0
      ? brandList.concat(extraBrands)
      : brandList.slice(0, at).concat(extraBrands, brandList.slice(at));
  }
  // 品牌下的车型：内置清单在前，资料里出现的自定义车系补在后面
  const modelsOf = (b) => {
    const list = (MODELS[b] || []).slice();
    const seen = new Set(list.map(normKey));
    Object.keys(mtree[b] || {}).forEach(m => { if (!seen.has(normKey(m))) { list.push(m); seen.add(normKey(m)); } });
    return list;
  };

  const brandGroup = `
    <div class="grp ${grpOpenCls('brand', !!S.brand)}" data-grp="brand">
      <div class="grphead"><span class="car">▶</span><b>🚚 柴油车型</b><em>${Object.values(counts.brand).reduce((a, b) => a + b, 0) || ''}</em></div>
      <div class="grpbody">
        ${brandList.map(b => {
          const ms = modelsOf(b);
          const open = S.openBrand === b;
          const n = counts.brand[b] || 0;
          const onBrand = S.brand === b && !S.model;
          return `<div class="bnode${open ? ' open' : ''}">
            <a class="node sub${onBrand ? ' on' : ''}" data-f="brand" data-v="${esc(b)}">
              <span class="dot"></span><i class="nm">${esc(b)}</i><em>${n || ''}</em>
              ${ms.length ? '<span class="car" data-exp="' + esc(b) + '" title="展开车型">▸</span>' : ''}
            </a>
            ${ms.length ? `<div class="mbody">${ms.map(m => {
              const mn = (mtree[b] || {})[m] || 0;
              return `<a class="node mdl${S.model === m && S.brand === b ? ' on' : ''}" data-f="model" data-v="${esc(m)}" data-b="${esc(b)}"><span class="dot"></span><i class="nm">${esc(m)}</i><em>${mn || ''}</em></a>`;
            }).join('')}</div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;

  // 二级分组通用：顶层节点可展开看第二级，点顶层看整组，点第二级只看那一项；
  // 电控系统多一级型号（thirdOf 给出第二级下的第三级，如 康明斯 ECU → CM2150 / CM2880）
  const twoLevel = (grpKey, title, tops, subsOf, countsTop, tree, openKey, curTop, curSub, fTop, fSub, thirdOf, thirdTree, curThird, fThird, openThirdKey) => `
    <div class="grp ${grpOpenCls(grpKey, !!(curTop || curSub || curThird))}" data-grp="${grpKey}">
      <div class="grphead"><span class="car">▶</span><b>${title}</b><em>${Object.values(countsTop).reduce((a, b) => a + b, 0) || ''}</em></div>
      <div class="grpbody">
        ${tops.map(t => {
          const subs = subsOf(t);
          const open = S[openKey] === t;
          const n = countsTop[t] || 0;
          const onTop = curTop === t && !curSub && !curThird;
          return `<div class="bnode${open ? ' open' : ''}">
            <a class="node sub${onTop ? ' on' : ''}" data-f="${fTop}" data-v="${esc(t)}">
              <span class="dot"></span><i class="nm">${esc(t)}</i><em>${n || ''}</em>
              ${subs.length ? '<span class="car" data-exp="' + fTop + ':' + esc(t) + '" title="展开">▸</span>' : ''}
            </a>
            ${subs.length ? `<div class="mbody">${subs.map(s => {
              const sn = (tree[t] || {})[s] || 0;
              const thirds = thirdOf ? thirdOf(t, s) : [];
              const tOpen = openThirdKey && S[openThirdKey] === s;
              return `<div class="bnode${tOpen ? ' open' : ''}">
                <a class="node mdl${curSub === s && curTop === t && !curThird ? ' on' : ''}" data-f="${fSub}" data-v="${esc(s)}" data-b="${esc(t)}"><span class="dot"></span><i class="nm">${esc(s)}</i><em>${sn || ''}</em>
                ${thirds.length ? '<span class="car" data-exp="' + fThird + ':' + esc(s) + '" title="展开型号">▸</span>' : ''}</a>
                ${thirds.length ? `<div class="mbody">${thirds.map(m => {
                  const mn = (thirdTree[s] || {})[m] || 0;
                  return `<a class="node mdl${curThird === m && curSub === s ? ' on' : ''}" data-f="${fThird}" data-v="${esc(m)}" data-b="${esc(s)}" data-t="${esc(t)}"><span class="dot"></span><i class="nm">${esc(m)}</i><em>${mn || ''}</em></a>`;
                }).join('')}</div>` : ''}
              </div>`;
            }).join('')}</div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  // 清单内的机型/系统在前，资料里出现的自定义值补在后面
  const subsWithExtra = (list, tree, t) => {
    const out = (list || []).slice();
    const seen = new Set(out.map(normKey));
    Object.keys(tree[t] || {}).forEach(s => { if (!seen.has(normKey(s))) { out.push(s); seen.add(normKey(s)); } });
    return out;
  };
  const engineGroup = twoLevel('engine', '🔧 发动机品牌', ENGINES, b => subsWithExtra(ENGINE_MODELS[b], etree, b), counts.engine, etree, 'openEngine', S.engine, S.engineModel, 'engine', 'engineModel');
  const systemGroup = twoLevel('system', '⚡ 电控系统', SYSTEM_CATS, c => subsWithExtra(SYSTEM_GROUPS[c], stree, c), counts.systemCat, stree, 'openSystem', S.systemCat, S.system, 'systemCat', 'system',
    (c, s) => subsWithExtra(SYSTEM_MODELS[s], smtree, s), smtree, S.systemModel, 'systemModel', 'openSysModel');
  // 后处理顶层就是供应商：清单内的在前，资料里出现的自定义供应商补在「其他」前面
  const afterTops = AFTER.slice();
  const extraAfter = Object.keys(counts.after).filter(s => !AFTER.some(a => normKey(a) === normKey(s)));
  if (extraAfter.length) {
    const seen = new Set(afterTops.map(normKey));
    const at = afterTops.indexOf('其他');
    extraAfter.forEach(s => { if (!seen.has(normKey(s))) { afterTops.splice(at < 0 ? afterTops.length : at, 0, s); seen.add(normKey(s)); } });
  }
  const afterGroup = twoLevel('after', '💨 后处理系统', afterTops, t => subsWithExtra(AFTER_MODELS[t], amtree, t), counts.after, amtree, 'openAfter', S.after, S.afterModel, 'after', 'afterModel');
  const groups = [
    { id: 'kind', title: '📝 资料类型', list: KINDS.filter(k => !isHiddenKind(k)), count: counts.kind, cur: S.kind }
  ];

  const wrap = $('#tree');
  wrap.innerHTML = brandGroup + engineGroup + systemGroup + afterGroup + groups.map(g => `
    <div class="grp ${grpOpenCls(g.id, !!g.cur)}" data-grp="${g.id}">
      <div class="grphead"><span class="car">▶</span><b>${g.title}</b><em>${Object.values(g.count || {}).reduce((a, b) => a + b, 0) || ''}</em></div>
      <div class="grpbody">
        ${g.list.map((name, idx) => {
          const key = g.keys ? g.keys[idx] : name;
          const n = (g.count && (g.count[key] || g.count[name])) || 0;
          return `<a class="node sub ${g.cur === name ? 'on' : ''}" data-f="${g.id}" data-v="${esc(key)}"><span class="dot"></span><i class="nm">${esc(name)}</i><em>${n || ''}</em></a>`;
        }).join('')}
      </div>
    </div>`).join('');

  wrap.querySelectorAll('.grphead').forEach(h => h.onclick = () => {
    const grp = h.parentElement;
    const open = grp.classList.toggle('open');
    (S.grpOpen = S.grpOpen || {})[grp.dataset.grp] = open;
  });

  // 二级展开/收起（不影响筛选）：data-exp 是「层:值」，不带冒号的是老柴油车型
  wrap.querySelectorAll('[data-exp]').forEach(el => el.onclick = (e) => {
    e.preventDefault(); e.stopPropagation();
    const raw = el.dataset.exp;
    const i = raw.indexOf(':');
    if (i < 0) { S.openBrand = S.openBrand === raw ? null : raw; }
    else {
      const layer = raw.slice(0, i), v = raw.slice(i + 1);
      const key = layer === 'engine' ? 'openEngine' : layer === 'systemCat' ? 'openSystem' : layer === 'systemModel' ? 'openSysModel' : 'openAfter';
      S[key] = S[key] === v ? null : v;
    }
    buildTree();
  });

  wrap.querySelectorAll('[data-f]').forEach(a => a.onclick = () => {
    const f = a.dataset.f, v = a.dataset.v, b = a.dataset.b;
    if (f === 'brand') {
      if (S.brand === v && !S.model) { S.brand = null; S.model = null; S.openBrand = null; }
      else { S.brand = v; S.model = null; S.openBrand = v; }
    } else if (f === 'model') {
      if (S.model === v && S.brand === b) { S.model = null; }
      else { S.brand = b; S.model = v; S.openBrand = b; }
    } else if (f === 'engine') {
      if (S.engine === v && !S.engineModel) { S.engine = null; S.engineModel = null; S.openEngine = null; }
      else { S.engine = v; S.engineModel = null; S.openEngine = v; }
    } else if (f === 'engineModel') {
      if (S.engineModel === v && S.engine === b) { S.engineModel = null; }
      else { S.engine = b; S.engineModel = v; S.openEngine = b; }
    } else if (f === 'systemCat') {
      if (S.systemCat === v && !S.system) { S.systemCat = null; S.system = null; S.systemModel = null; S.openSystem = null; }
      else { S.systemCat = v; S.system = null; S.systemModel = null; S.openSystem = v; }
    } else if (f === 'system') {
      if (S.system === v && S.systemCat === b && !S.systemModel) { S.system = null; S.systemModel = null; }
      else { S.systemCat = b; S.system = v; S.systemModel = null; S.openSystem = b; }
    } else if (f === 'systemModel') {
      if (S.systemModel === v && S.system === b) { S.systemModel = null; }
      else { S.systemCat = systemCatOf(b); S.system = b; S.systemModel = v; S.openSystem = systemCatOf(b); S.openSysModel = b; }
    } else if (f === 'after') {
      if (S.after === v && !S.afterModel) { S.after = null; S.afterModel = null; S.openAfter = null; }
      else { S.after = v; S.afterModel = null; S.openAfter = v; }
    } else if (f === 'afterModel') {
      if (S.afterModel === v && S.after === b) { S.afterModel = null; }
      else { S.after = b; S.afterModel = v; S.openAfter = b; }
    } else {
      if (S[f] === v) S[f] = null; else S[f] = v;
    }
    render();
    if (innerWidth <= 860) $('#sidebar').classList.remove('open');
  });
}

/* ================= 渲染 ================= */
function render() {
  // 重建列表会把页面滚动位置丢到顶部（尤其被删/被改的卡片带着焦点一起消失时）：
  // 详情开着、或刚关掉详情要回原位时，把滚动位置保住；换筛选/换导航时不保，照旧从头看
  const _sy = window.scrollY;
  const _inDetail = !$('#mDetail').hidden;
  const arr = filtered();

  const vis = S.items.filter(i => !isHiddenFromHome(i));
  $('#cAll').textContent = vis.length || '';
  $('#cRecent').textContent = Math.min(vis.length, 12) || '';
  $('#cMine').textContent = vis.filter(i => i.owner === CLIENT_ID).length || '';
  $('#statFiles').textContent = S.items.length;
  const total = S.items.reduce((s, i) => s + (i.size || 0), 0);
  $('#statSize').textContent = fmtSize(total);

  // 手机端应用式首页：没搜索没筛选时显示，一筛选就收起让位给列表
  const _mh = $('#mHome');
  const plain = !S.showAll && !S.q && S.nav === 'all' && !S.brand && !S.model && !S.engine && !S.engineModel && !S.systemCat && !S.system && !S.systemModel && !S.after && !S.afterModel && !S.kind;
  if (_mh) {
    _mh.hidden = !plain;
    document.body.classList.toggle('mh-plain', plain);
    $$('#mTabbar [data-mt]').forEach(x => x.classList.toggle('on', plain ? x.dataset.mt === 'home' : false));
    if (plain && vis.length) {
      const rec = vis.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
      $('#mhRecent').textContent = rec.map(i => i.title).join('、');
      $('#mhStats').textContent = vis.length + ' 份资料 · ' + fmtSize(total);
    }
  }
  const titles = { all: '全部资料', recent: '最近上传', mine: '我上传的' };
  let t = titles[S.nav] || '资料';
  if (S.kind) t = S.kind;
  else if (S.afterModel) t = [S.after, S.afterModel].filter(Boolean).join(' · ');
  else if (S.after) t = S.after;
  else if (S.systemModel) t = [S.systemCat, S.system, S.systemModel].filter(Boolean).join(' · ');
  else if (S.system) t = [S.systemCat, S.system].filter(Boolean).join(' · ');
  else if (S.systemCat) t = S.systemCat;
  else if (S.engineModel) t = [S.engine, S.engineModel].filter(Boolean).join(' · ');
  else if (S.engine) t = S.engine;
  else if (S.model) t = [S.brand, S.model].filter(Boolean).join(' · ');
  else if (S.brand) t = S.brand;
  $('#title').textContent = S.q ? `搜索：${S.q}` : t;
  $('#subtitle').textContent = S.q ? `命中 ${arr.length} 条` : '按车型 / 发动机 / 电控 / 后处理 / 资料类型 / 故障码归类';
  $('#count').textContent = arr.length + ' 条';

  // 筛选 chips
  const chips = [];
  [['brand', '品牌'], ['model', '车型'], ['engine', '发动机'], ['engineModel', '发动机型号'], ['systemCat', '电控大类'], ['system', '系统'], ['systemModel', '电控型号'], ['after', '后处理'], ['afterModel', '后处理型号'], ['kind', '类型']].forEach(([k, label]) => {
    if (S[k]) {
      chips.push(`<span class="chip">${label}: <b>${esc(S[k])}</b><i data-x="${k}">✕</i></span>`);
    }
  });
  if (S.q) chips.push(`<span class="chip">关键词: <b>${esc(S.q)}</b><i data-x="q">✕</i></span>`);
  const chipBox = $('#chips');
  chipBox.innerHTML = chips.join('');
  chipBox.querySelectorAll('[data-x]').forEach(el => el.onclick = () => {
    const k = el.dataset.x;
    if (k === 'q') { S.q = ''; $('#q').value = ''; }
    else if (k === 'brand') { S.brand = null; S.model = null; S.openBrand = null; }
    else if (k === 'engine') { S.engine = null; S.engineModel = null; S.openEngine = null; }
    else if (k === 'systemCat') { S.systemCat = null; S.system = null; S.systemModel = null; S.openSystem = null; }
    else if (k === 'system') { S.system = null; S.systemModel = null; }
    else if (k === 'after') { S.after = null; S.afterModel = null; S.openAfter = null; }
    else S[k] = null;
    render();
  });

  // 手机列表二级筛选：当前结果里按车型/类型再筛
  const _ms = $('#mSub');
  if (_ms) {
    const showSub = innerWidth <= 860 && !plain && arr.length > 8;
    _ms.hidden = !showSub;
    if (showSub) {
      const cnt = (key) => { const m = new Map(); arr.forEach(i => { const v = key === '_model' ? modelOf(i.brand, i.series) : i[key]; if (v) m.set(v, (m.get(v) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12); };
      const btns = [];
      if (!S.model) cnt('_model').forEach(([v, n]) => btns.push(`<button type="button" data-ms="model:${esc(v)}">${esc(v)} ${n}</button>`));
      if (!S.kind) cnt('kind').forEach(([v, n]) => btns.push(`<button type="button" data-ms="kind:${esc(v)}">${esc(v)} ${n}</button>`));
      _ms.innerHTML = btns.join('');
      _ms.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.ms.split(/:(.+)/); S[k] = v; render(); window.scrollTo(0, 0); });
    }
  }
  document.body.classList.toggle('no-key', !S.key);
  // 卡片
  const grid = $('#grid');
  grid.className = 'grid' + (S.view === 'list' ? ' list' : '');
  grid.innerHTML = arr.map(cardHtml).join('');

  grid.querySelectorAll('.card').forEach(c => c.onclick = () => openDetail(c.dataset.id));
  $('#empty').hidden = arr.length > 0;
  buildTree();
  if (_inDetail) { if (window.scrollY !== _sy) window.scrollTo(0, _sy); }
  else if (_restoreScroll) { _restoreScroll = false; window.scrollTo(0, _detailScrollY); }
}

/* 卡片：首页列表和保险盒窗口共用，同一种显示方式（图标 / 标题 / 标签 / 大小 / 时间） */
function cardHtml(i) {
  const k = fileKind(i.fileName || '', i.fileType || '');
  const tags = [];
  if (i.brand) tags.push(`<span class="tag brand">${esc(i.brand)}</span>`);
  if (i.kind) tags.push(`<span class="tag kind">${esc(i.kind)}</span>`);
  if (i.code) tags.push(`<span class="tag code">${esc(i.code)}</span>`);
  if (i.engine) tags.push(`<span class="tag">${esc([i.engine, i.engineModel].filter(Boolean).join(' '))}</span>`);
  if (i.system) tags.push(`<span class="tag">${esc([i.system, i.systemModel].filter(Boolean).join(' '))}</span>`);
  if (i.after) tags.push(`<span class="tag">${esc([i.after, i.afterModel].filter(Boolean).join(' '))}</span>`);
  if (i.files && i.files.length) tags.push(`<span class="tag">📎 ${i.files.length + 1} 个文件</span>`);
  (i.tags || []).slice(0, 3).forEach(t => tags.push(`<span class="tag">#${esc(t)}</span>`));
  return `<div class="card" data-id="${i.id}">
    <div class="ctop">
      <div class="fico ${k.k}">${k.icon}</div>
      <div style="min-width:0">
        <div class="ctitle">${esc(i.title)}</div>
        <div class="cmeta">${esc([i.series, i.year].filter(Boolean).join(' · ') || i.fileName || '无附件')}</div>
      </div>
    </div>
    <div class="cbody">${tags.join('')}</div>
    <div class="cfoot"><span>${fmtSize(i.size)}</span><span>${ago(i.createdAt)}</span></div>
  </div>`;
}

/* ================= 详情 ================= */
/* 主页面滚动位置：打开详情前记下来，关掉详情、删完、改完都回这个位置，不回顶部。
   vlock 是 html 上的滚动锁，全屏查阅也在用，计数着用，详情和全屏叠着开也不会互相解错锁。 */
let _detailScrollY = 0;
let _restoreScroll = false;
let _vlockCount = 0;
function addVlock() { _vlockCount++; document.documentElement.classList.add('vlock'); }
function removeVlock() { _vlockCount = Math.max(0, _vlockCount - 1); if (!_vlockCount) document.documentElement.classList.remove('vlock'); }

function closeDetail() {
  const m = $('#mDetail');
  if (m.hidden) return;
  // 先把焦点从弹窗里的按钮上移开：焦点元素被 display:none 藏掉，手机浏览器会把页面滚回顶部
  if (document.activeElement && m.contains(document.activeElement)) document.activeElement.blur();
  m.hidden = true;
  S.editing = false;
  setDetailEditUI(false);
  removeVlock();
  _restoreScroll = true;
  requestAnimationFrame(() => { window.scrollTo(0, _detailScrollY); });
}

function openDetail(id) {
  const it = S.items.find(x => x.id === id);
  if (!it) return;
  if ($('#mDetail').hidden) { _detailScrollY = window.scrollY; addVlock(); }
  navPush({ detail: id, cats: false });
  S.cur = it;
  $('#dTitle').textContent = it.title;
  const k = fileKind(it.fileName || '', it.fileType || '');
  const url = `/api/file/${it.id}`;
  let pv = '<div class="no">这份资料没有附件，只有文字记录</div>';
  if (it.fileName) {
    // 有缩略图先看缩略图（几百 KB 秒开），没有或加载失败再看原图
    if (k.k === 'img') pv = `<img src="${it.thumb ? `/api/thumb/${it.id}` : url}" data-full="${url}" alt="" decoding="async">`;
    else if (k.k === 'pdf') pv = '<div class="pdfholder" id="dPdf"></div>';
    else if (k.k === 'vid') pv = `<video src="${url}" controls playsinline></video>`;
    else if (k.k === 'aud') pv = `<audio src="${url}" controls style="width:90%"></audio>`;
    else if (k.k === 'cad') pv = '<canvas id="dCad" class="cadthumb"></canvas>';
    else if (k.k === 'word') pv = '<div class="docbox" id="dDoc"><div class="pvloading"><i class="spin"></i><span>正在排版…</span></div></div>';
    else if (k.k === 'sheet') pv = '<div class="docbox" id="dSheet"><div class="pvloading"><i class="spin"></i><span>正在读表格…</span></div></div>';
    else if (k.k === 'slide') pv = '<div class="docbox" id="dSlide"><div class="pvloading"><i class="spin"></i><span>正在打开幻灯片…</span></div></div>';
    else if (k.k === 'doc' && /\.(txt|md|json|xml|log|ini)$/i.test(it.fileName)) pv = `<pre id="dPre">加载中…</pre>`;
    else pv = `<div class="no">${k.icon} 这类文件不能在线预览<br>点下面「下载文件」看</div>`;
  }
  const pvBox = $('#dPreview');
  pvBox.className = 'preview' + (it.fileName ? ' clickable' : '');
  pvBox.innerHTML = (it.fileName ? '<button class="pvfull" id="pvFull">⛶ 全屏查阅</button>' : '') + pv;
  if (it.fileName) {
    if (k.k === 'pdf') {
      pvBox.insertAdjacentHTML('beforeend', '<div class="pvnote">电路图字小，点「全屏查阅」放大看</div>');
      const h = $('#dPdf');
      if (h) renderPdfPreview(url, h, it);
    }
    const fb = $('#pvFull');
    if (fb) fb.onclick = (e) => { e.stopPropagation(); openViewer(it); };
    pvBox.querySelectorAll('img,#dCad').forEach(im => { im.onclick = () => openViewer(it); });
    const pvImg = pvBox.querySelector('img');
    if (pvImg) {
      pvImg.onerror = () => {
        // 缩略图没了就换原图；原图也失败才报错
        if (pvImg.dataset.full && pvImg.getAttribute('src') !== pvImg.dataset.full) pvImg.src = pvImg.dataset.full;
        else pvImg.replaceWith(Object.assign(document.createElement('div'), { className: 'no', textContent: '图片加载失败，点下面「下载」看原图' }));
      };
      if (k.k === 'img') lazyThumb(it, pvImg);   // 老图片没缩略图：原图加载完顺手补一张
    }
  }
  if ($('#dPre')) {
    fetch(url).then(r => r.text()).then(t => { $('#dPre').textContent = t.slice(0, 200000); }).catch(() => { $('#dPre').textContent = '读取失败'; });
  }

  S.editing = false;
  renderDetailMeta();
  setDetailEditUI(false);

  const dl = $('#dDownload');
  // 带上版本戳：改过标题（文件名跟着变）后下载不吃旧缓存，拿到的就是新名字
  dl.href = it.fileName ? url + '?dl=1&v=' + (Date.parse(it.updatedAt || it.createdAt || '') || 0) : '#';
  dl.dataset.pdl = it.id;
  dl.dataset.pdlName = it.fileName || '';
  dl.dataset.pdlSize = it.size || 0;
  dl.style.display = it.fileName ? '' : 'none';
  const cadBtn = $('#dCadOpen');
  if (cadBtn) {
    const ext = (it.fileName || '').split('.').pop().toLowerCase();
    const app = k.k === 'cad' ? ['cad', '📐 在线 CAD 打开']
      : k.k === 'pdf' ? ['pdf', '📄 PDF 工具打开']
      : k.k === 'sheet' ? ['sheet', '📊 表格打开']
      : k.k === 'word' ? ['doc', '📝 文档打开']
      : k.k === 'img' ? ['photo', '🖼 修图打开'] : null;
    cadBtn.hidden = !app;
    if (app) {
      cadBtn.textContent = app[1];
      cadBtn.href = 'https://' + app[0] + '.pengc.de5.net/?file=' + encodeURIComponent(location.origin + url) + '&name=' + encodeURIComponent(it.fileName);
      fetch('/api/sign/' + it.id, { headers: { 'x-admin-key': S.key } }).then(r => r.json()).then(d => {
        if (d.sig) cadBtn.href = 'https://' + app[0] + '.pengc.de5.net/?file=' + encodeURIComponent(location.origin + url + '?sig=' + d.sig + '&exp=' + d.exp) + '&name=' + encodeURIComponent(it.fileName);
      }).catch(() => {});
    }
  }
  renderDetailFiles();
  $('#mDetail').hidden = false;

  /* 弹窗显示之后再量尺寸，否则拿到的是 0 */
  if (it.fileName) {
    requestAnimationFrame(() => {
      if (k.k === 'cad') paintDetailCad(url);
      else if (k.k === 'word') paintDetailDoc(url);
      else if (k.k === 'sheet') paintDetailSheet(url);
      else if (k.k === 'slide') paintDetailSlide(url);
    });
  }
}

/* ---------- 详情信息：查看 / 编辑 ---------- */
/* 可改的字段：标题、分类（品牌 / 车系 / 年款 / 发动机 / 系统 / 后处理 / 类型 / 故障码）、标签、备注。
   大小、上传时间是文件本身的属性，只读；文件名不直接改，标题改了它跟着改成标题 + 原扩展名。 */
const EDIT_FIELDS = [
  { key: 'title', label: '标题', type: 'text' },
  { key: 'brand', label: '柴油车型', type: 'select', list: BRANDS },
  { key: 'series', label: '车型', type: 'text' },
  { key: 'year', label: '年款', type: 'text' },
  { key: 'engine', label: '发动机品牌', type: 'select', list: ENGINES },
  { key: 'engineModel', label: '发动机型号', type: 'text' },
  { key: 'systemCat', label: '电控大类', type: 'select', list: SYSTEM_CATS },
  { key: 'system', label: '电控系统', type: 'select', list: SYSTEMS },
  { key: 'systemModel', label: '电控型号', type: 'text' },
  { key: 'after', label: '后处理', type: 'select', list: AFTER },
  { key: 'afterModel', label: '后处理型号', type: 'text' },
  { key: 'kind', label: '资料类型', type: 'select', list: KINDS },
  { key: 'calCode', label: '标定号', type: 'text' },
  { key: 'code', label: '故障码', type: 'text' },
  { key: 'tags', label: '标签', type: 'text', ph: '逗号分隔' },
  { key: 'note', label: '备注', type: 'textarea' }
];

function renderDetailMeta() {
  const it = S.cur;
  if (!it) return;
  if (!S.editing) {
    const rows = [
      ['柴油车型', it.brand], ['车型', it.series], ['年款', it.year],
      ['发动机品牌', it.engine], ['发动机型号', it.engineModel],
      ['电控大类', it.systemCat], ['电控系统', it.system], ['电控型号', it.systemModel],
      ['后处理', it.after], ['后处理型号', it.afterModel],
      ['资料类型', it.kind], ['标定号', it.calCode], ['故障码', it.code],
      ['标签', (it.tags || []).join('、')], ['文件名', it.fileName], ['大小', fmtSize(it.size)],
      ['备注', it.note], ['上传', fmtDate(it.createdAt)]
    ].filter(r => r[1]);
    $('#dMeta').innerHTML = rows.map(r => `<div class="mrow"><b>${r[0]}</b><span>${esc(r[1])}</span></div>`).join('');
    return;
  }
  // 编辑态：下拉里没有的旧值也留着当选项，否则一保存就被清掉
  const optHtml = (list, cur) => {
    const vals = list.slice();
    if (cur && !vals.includes(cur)) vals.unshift(cur);
    return ['<option value="">不指定</option>'].concat(vals.map(v => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(v)}</option>`)).join('');
  };
  let html = EDIT_FIELDS.map(f => {
    const val = f.key === 'tags' ? (it.tags || []).join('，') : (it[f.key] || '');
    if (f.type === 'select') return `<label class="erow"><b>${f.label}</b><select data-f="${f.key}">${optHtml(f.list, val)}</select></label>`;
    if (f.type === 'textarea') return `<label class="erow"><b>${f.label}</b><textarea data-f="${f.key}" rows="2">${esc(val)}</textarea></label>`;
    if (f.key === 'series') return `<label class="erow"><b>${f.label}</b><input data-f="series" list="eSeriesList" value="${esc(val)}" placeholder="如 J6P / 豪沃 T7H"></label><datalist id="eSeriesList">${(MODELS[it.brand] || []).map(m => `<option value="${esc(m)}">`).join('')}</datalist>`;
    if (f.key === 'engineModel') return `<label class="erow"><b>${f.label}</b><input data-f="engineModel" list="eEngineModelList" value="${esc(val)}" placeholder="如 ISF / WP12 / YC6K"></label><datalist id="eEngineModelList">${(ENGINE_MODELS[it.engine] || []).map(m => `<option value="${esc(m)}">`).join('')}</datalist>`;
    if (f.key === 'systemModel') return `<label class="erow"><b>${f.label}</b><input data-f="systemModel" list="eSystemModelList" value="${esc(val)}" placeholder="如 CM2150 / CM2880 / EDC17"></label><datalist id="eSystemModelList">${(SYSTEM_MODELS[it.system] || []).map(m => `<option value="${esc(m)}">`).join('')}</datalist>`;
    if (f.key === 'afterModel') return `<label class="erow"><b>${f.label}</b><input data-f="afterModel" list="eAfterModelList" value="${esc(val)}" placeholder="如 DCU17HD01 / ACM1880 / TL-DCU"></label><datalist id="eAfterModelList">${(AFTER_MODELS[it.after] || []).map(m => `<option value="${esc(m)}">`).join('')}</datalist>`;
    return `<label class="erow"><b>${f.label}</b><input data-f="${f.key}" value="${esc(val)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}></label>`;
  }).join('');
  html += [
    ['文件名', it.fileName], ['大小', fmtSize(it.size)], ['上传', fmtDate(it.createdAt)]
  ].filter(r => r[1]).map(r => `<div class="erow"><b>${r[0]}</b><span class="ro">${esc(r[1])}</span></div>`).join('');
  if (it.fileName) html += '<div class="hint">标题改了，文件名会跟着改成标题（扩展名不变），下载下来就是新名字</div>';
  $('#dMeta').innerHTML = html;
  // 换品牌后，车型输入框的建议跟着换；换发动机品牌后，机型建议跟着换；换电控大类后，系统下拉只留该大类下的
  const brandSel = $('#dMeta [data-f="brand"]');
  if (brandSel) brandSel.onchange = () => {
    const dl = $('#eSeriesList');
    if (dl) dl.innerHTML = (MODELS[brandSel.value] || []).map(m => `<option value="${esc(m)}">`).join('');
  };
  const engineSel = $('#dMeta [data-f="engine"]');
  if (engineSel) engineSel.onchange = () => {
    const dl = $('#eEngineModelList');
    if (dl) dl.innerHTML = (ENGINE_MODELS[engineSel.value] || []).map(m => `<option value="${esc(m)}">`).join('');
  };
  const sysCatSel = $('#dMeta [data-f="systemCat"]');
  const sysSel = $('#dMeta [data-f="system"]');
  if (sysCatSel && sysSel) sysCatSel.onchange = () => {
    const cur = sysSel.value;
    const list = SYSTEM_GROUPS[sysCatSel.value] || SYSTEMS;
    sysSel.innerHTML = ['<option value="">不指定</option>'].concat(list.map(v => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(v)}</option>`)).join('');
  };
  // 换电控系统后，型号输入框的建议跟着换
  if (sysSel) sysSel.onchange = () => {
    const dl = $('#eSystemModelList');
    if (dl) dl.innerHTML = (SYSTEM_MODELS[sysSel.value] || []).map(m => `<option value="${esc(m)}">`).join('');
  };
  // 换后处理供应商后，型号输入框的建议跟着换
  const afterSel = $('#dMeta [data-f="after"]');
  if (afterSel) afterSel.onchange = () => {
    const dl = $('#eAfterModelList');
    if (dl) dl.innerHTML = (AFTER_MODELS[afterSel.value] || []).map(m => `<option value="${esc(m)}">`).join('');
  };
}

function setDetailEditUI(editing) {
  S.editing = editing;
  $('#dEdit').hidden = editing;
  $('#dFull').hidden = editing;
  $('#dDownload').hidden = editing;
  $('#dDelete').hidden = editing;
  // 合并：标定不能当主条目（并进去会丢标定号匹配）；首页的和保险盒的都能当，但只能在同组里并
  $('#dMerge').hidden = editing || !S.cur || isCalUpload(S.cur);
  $('#dSave').hidden = !editing;
  $('#dCancel').hidden = !editing;
}

/* ---------- 详情里合并进来的文件 ---------- */
/* 主文件照旧在上面预览；合并进来的文件列在这里，每个都能下载 / 打开（走同一个文件接口） */
function renderDetailFiles() {
  const it = S.cur;
  const box = $('#dFiles');
  const files = (it && Array.isArray(it.files)) ? it.files : [];
  if (!files.length) { box.innerHTML = ''; box.style.display = 'none'; return; }
  box.style.display = '';
  box.innerHTML = `<div class="mrow"><b>合并的文件</b><span>${files.length} 个文件，共 ${fmtSize(files.reduce((s, f) => s + (Number(f.size) || 0), 0))}（主文件另算）</span></div>` +
    files.map(f => `<div class="frow"><span class="fname">${esc(f.fileName)}</span><a class="btn ghost" href="/api/file/${esc(f.id)}?dl=1" data-pdl="${esc(f.id)}" data-pdl-name="${esc(f.fileName)}" data-pdl-size="${Number(f.size) || 0}">⬇ 下载</a><button class="btn ghost" type="button" data-view-file="${esc(f.id)}" data-view-name="${esc(f.fileName)}" data-view-size="${Number(f.size) || 0}" data-view-thumb="${f.thumb ? '1' : ''}">打开</button><button class="btn ghost" type="button" data-split-file="${esc(f.id)}" data-split-name="${esc(f.fileName)}">拆出</button></div>`).join('');
}
$('#dFiles').addEventListener('click', (e) => {
  const b = e.target.closest('[data-view-file]');
  if (b) { openViewer({ id: b.dataset.viewFile, fileName: b.dataset.viewName, fileType: '', title: b.dataset.viewName, size: Number(b.dataset.viewSize) || 0, thumb: !!b.dataset.viewThumb }); return; }
  const s = e.target.closest('[data-split-file]');
  if (s) doSplit(s.dataset.splitFile, s.dataset.splitName);
});

/* ---------- 拆分：把合并进来的一个文件拆出来，恢复成一条独立资料 ----------
 * 分类按文件名重新识别（和上传时一样），认不出来的类型跟主条目走；
 * 文件的 id 就是它原来那条的 id，拆出来继续用，旧链接不受影响 */
async function doSplit(fileId, fileName) {
  if (!S.cur) return;
  if (!S.key) { toast('拆分要密钥，先录入'); openAuth(); return; }
  if (!confirm(`确定把《${fileName}》拆出来，恢复成一条独立资料？`)) return;
  const meta = parseName(fileName);
  if (!meta.kind) meta.kind = S.cur.kind;
  try {
    const r = await fetch('/api/items/' + S.cur.id + '/split', {
      method: 'POST',
      headers: { 'x-admin-key': S.key, 'content-type': 'application/json' },
      body: JSON.stringify({ fileId, meta })
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { toast('密钥不对', true); openAuth(); return; }
    if (!r.ok || !d.ok) throw new Error(d.error || '拆分失败');
    const updated = normalizeItem(d.item);
    const restored = normalizeItem(d.restored);
    const i = S.items.findIndex(x => x.id === updated.id);
    if (i >= 0) S.items[i] = updated;
    S.items.push(restored);
    S.cur = updated;
    $('#dTitle').textContent = updated.title;
    renderDetailMeta();
    renderDetailFiles();
    render();   // 拆出来的条目回来了，侧栏计数和列表要跟着变
    if (!$('#mFuseList').hidden) renderFuseList();
    if (!$('#mCalList').hidden) renderCalList();
    toast(`已拆出《${restored.title}》`);
  } catch (e) { toast(e.message, true); }
}

$('#dEdit').onclick = () => {
  if (!S.cur) return;
  if (!S.key) { toast('编辑要密钥，先录入'); openAuth(); return; }
  setDetailEditUI(true);
  renderDetailMeta();
};

$('#dCancel').onclick = () => {
  setDetailEditUI(false);
  renderDetailMeta();
};

$('#dSave').onclick = async () => {
  if (!S.cur) return;
  const btn = $('#dSave');
  btn.disabled = true;
  try {
    const get = (k) => { const el = $('#dMeta [data-f="' + k + '"]'); return el ? el.value : ''; };
    const title = get('title').trim();
    if (!title) { toast('标题不能为空', true); return; }
    const body = {
      title,
      brand: get('brand'), series: get('series').trim(), year: get('year').trim(),
      engine: get('engine'), engineModel: get('engineModel').trim().toUpperCase(),
      systemCat: get('systemCat'), system: get('system'), systemModel: get('systemModel').trim(),
      after: get('after'), afterModel: get('afterModel').trim(), kind: get('kind'),
      calCode: get('calCode').trim().toUpperCase(),
      code: get('code').trim().toUpperCase(),
      tags: get('tags').split(/[,，]/).map(s => s.trim()).filter(Boolean),
      note: get('note').trim()
    };
    const r = await fetch('/api/items/' + S.cur.id, {
      method: 'PATCH',
      headers: { 'x-admin-key': S.key, 'content-type': 'application/json' },
      body: JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { toast('密钥不对', true); openAuth(); return; }
    if (!r.ok || !d.ok) throw new Error(d.error || '保存失败');
    const updated = normalizeItem(d.item);
    const i = S.items.findIndex(x => x.id === updated.id);
    if (i >= 0) S.items[i] = updated;
    S.cur = updated;
    $('#dTitle').textContent = updated.title;
    setDetailEditUI(false);
    renderDetailMeta();
    render();   // 分类改了，侧栏计数和列表要跟着变
    toast('已保存');
  } catch (e) { toast(e.message, true); }
  finally { btn.disabled = false; }
};

/* ---------- 详情里的四种在线预览 ---------- */
async function paintDetailCad(url) {
  const cv = $('#dCad');
  if (!cv) return;
  try {
    await loadKit('cad');
    const scene = await window.CAD.open(url);
    if (!cv.isConnected) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.max(220, cv.clientWidth || 300);
    const h = Math.round(Math.min(320, Math.max(170, w * 0.58)));
    cv.style.height = h + 'px';
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    window.CAD.render(ctx, w, h, scene, window.CAD.fitView(scene.box, w, h), { dark: true });
    const note = document.createElement('div');
    note.className = 'pvnote';
    note.textContent = '线路图整图预览 · 点「全屏查阅」可放大拖动看细节';
    $('#dPreview').appendChild(note);
  } catch (e) {
    if (cv.isConnected) cv.outerHTML = '<div class="no">这张图纸解析不了<br><span style="font-size:12px;opacity:.7">可能是加密或特殊版本，点下面「下载文件」用 CAD 软件打开</span></div>';
  }
}

async function paintDetailDoc(url) {
  const box = $('#dDoc');
  if (!box) return;
  try {
    await loadKit('doc');
    await window.DOCVIEW.renderDocx(url, box);
    if (!box.isConnected) return;
    const note = document.createElement('div');
    note.className = 'pvnote';
    note.textContent = '点「全屏查阅」看完整文档';
    $('#dPreview').appendChild(note);
  } catch (e) {
    if (box.isConnected) box.innerHTML = '<div class="no">这份文档渲染不了<br><span style="font-size:12px;opacity:.7">可能是老版 .doc 格式，点下面「下载文件」用 Office 打开</span></div>';
  }
}

async function paintDetailSheet(url) {
  const box = $('#dSheet');
  if (!box) return;
  try {
    await loadKit('doc');
    await window.DOCVIEW.renderSheet(url, box);
    if (!box.isConnected) return;
  } catch (e) {
    if (box.isConnected) box.innerHTML = '<div class="no">这个表格读不出来<br><span style="font-size:12px;opacity:.7">点下面「下载文件」用 Excel 打开</span></div>';
  }
}

async function paintDetailSlide(url) {
  const box = $('#dSlide');
  if (!box) return;
  try {
    await loadKit('doc');
    await window.DOCVIEW.renderPptx(url, box);
    if (!box.isConnected) return;
    const note = document.createElement('div');
    note.className = 'pvnote';
    note.textContent = '点「全屏查阅」看完整幻灯片';
    $('#dPreview').appendChild(note);
  } catch (e) {
    if (box.isConnected) box.innerHTML = '<div class="no">这份幻灯片渲染不了<br><span style="font-size:12px;opacity:.7">点下面「下载文件」用 PowerPoint 打开</span></div>';
  }
}

/* ================= PDF：按需渲染（不再把几十 MB 丢给 iframe） ================= */
/* 说明：手机内嵌 iframe 打开 13~28MB 的电路图 PDF，要整份下完才出画面，
   表现就是长时间白屏。这里改用自托管的 pdf.js，只取需要的片段（range），
   首屏几十 KB 就能出图，全屏查阅也按页懒渲染。 */
let _pdfLibPromise = null;
function loadPdfLib() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (_pdfLibPromise) return _pdfLibPromise;
  _pdfLibPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = '/vendor/pdf.min.js';
    s.async = true;
    s.onload = () => {
      const lib = window.pdfjsLib;
      if (!lib) return reject(new Error('pdf lib missing'));
      try { lib.GlobalWorkerOptions.workerSrc = '/vendor/pdf.worker.min.js'; } catch (e) { }
      resolve(lib);
    };
    s.onerror = () => reject(new Error('pdf lib load fail'));
    document.head.appendChild(s);
  });
  return _pdfLibPromise;
}

const _pdfTasks = new Map();
function getPdfDoc(url) {
  const hit = _pdfTasks.get(url);
  if (hit) return hit;
  const p = loadPdfLib()
    .then(lib => lib.getDocument({
      url,
      disableAutoFetch: true,      // 不预取整份：翻到哪取到哪
      disableStream: true,         // 关掉流式整份抓取，只按 range 取片段
      rangeChunkSize: 262144,
      isEvalSupported: false
    }).promise)
    .catch(err => { _pdfTasks.delete(url); throw err; });
  _pdfTasks.set(url, p);
  /* 最多留 2 份在内存，避免连开大文件把内存撑爆 */
  if (_pdfTasks.size > 2) {
    const oldest = _pdfTasks.keys().next().value;
    const old = _pdfTasks.get(oldest);
    _pdfTasks.delete(oldest);
    if (old && oldest !== url) old.then(d => d.destroy && d.destroy()).catch(() => { });
  }
  return p;
}

/* 详情弹窗里的首页缩略 */
async function renderPdfPreview(url, box, it) {
  const token = (box._pvToken = (box._pvToken || 0) + 1);
  box.innerHTML = '<div class="pvloading"><i class="spin"></i><span>正在打开 PDF…</span></div>';
  try {
    const pdf = await getPdfDoc(url);
    if (box._pvToken !== token) return;
    const page = await pdf.getPage(1);
    const w = Math.max(240, (box.clientWidth || 320) - 26);
    const vp1 = page.getViewport({ scale: 1 });
    const scale = Math.min(3, w / vp1.width);
    const vp = page.getViewport({ scale });
    /* 画布按屏幕像素密度出图：以前按 1 倍渲染，3 倍屏手机上会被浏览器放大 3 倍显示，所以糊 */
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const cv = document.createElement('canvas');
    cv.width = Math.round(vp.width * dpr);
    cv.height = Math.round(vp.height * dpr);
    cv.style.width = Math.round(vp.width) + 'px';
    cv.style.height = Math.round(vp.height) + 'px';
    cv.className = 'pdfthumb';
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null }).promise;
    if (box._pvToken !== token) return;
    box.innerHTML = '';
    box.appendChild(cv);
    const badge = document.createElement('div');
    badge.className = 'pvpages';
    badge.innerHTML = `第 <b>1</b> / ${pdf.numPages} 页 · 点图放大`;
    box.appendChild(badge);
    cv.onclick = () => openViewer(it);
  } catch (e) {
    if (box._pvToken !== token) return;
    box.innerHTML = '<div class="no">PDF 渲染失败，可以先用系统方式打开<br>'
      + `<a class="btn ghost" style="margin-top:10px;display:inline-block" href="${url}" target="_blank" rel="noopener">系统打开</a>`
      + '<br><span style="font-size:11.5px;opacity:.72">或点下面「下载」存到本地看</span></div>';
  }
}

/* 全屏查阅：缩放档位（1 = 适应宽度） */
const VZ = { zoom: +(localStorage.getItem('rh_pdfzoom') || 1) };
const ZOOM_STEPS = [1, 1.5, 2, 3];

function paintViewerPdf(url, body, it) {
  body.className = 'vbody pdfmode';
  body.innerHTML = '<div class="vload" id="vLoad">正在打开 PDF…</div><div class="pdfwrap" id="pdfWrap"></div>';
  const wrap = $('#pdfWrap');
  const vLoad = $('#vLoad');
  const zoomBtn = $('#vZoom');
  if (zoomBtn) {
    zoomBtn.hidden = false;
    zoomBtn.textContent = VZ.zoom === 1 ? '适应宽度' : Math.round(VZ.zoom * 100) + '%';
  }

  getPdfDoc(url).then(pdf => {
    if (!wrap.isConnected) return;
    const availW = () => Math.max(240, wrap.clientWidth - 12);
    const pagesEl = [];
    let io = null, ioFar = null;

    const build = async () => {
      const first = await pdf.getPage(1);
      const v0 = first.getViewport({ scale: 1 });
      const r0 = v0.height / v0.width;
      wrap.innerHTML = '';
      pagesEl.length = 0;
      for (let n = 1; n <= pdf.numPages; n++) {
        const d = document.createElement('div');
        d.className = 'pdfpage';
        d.dataset.p = String(n);
        d.dataset.h = String(Math.round(availW() * r0 * VZ.zoom));
        d.style.height = d.dataset.h + 'px';
        wrap.appendChild(d);
        pagesEl.push(d);
      }
      wrap.classList.toggle('pdfzoom', VZ.zoom > 1);
      body.classList.toggle('pdfzoom', VZ.zoom > 1);
      if (io) io.disconnect();
      io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) renderPage(en.target); });
      }, { root: body, rootMargin: '800px 0px' });
      pagesEl.forEach(el => io.observe(el));
      /* 滚远的页把画布收掉：113 页全留 canvas 会把手机内存吃光 */
      if (ioFar) ioFar.disconnect();
      ioFar = new IntersectionObserver(entries => {
        entries.forEach(en => {
          const el = en.target;
          if (!en.isIntersecting && el.dataset.done === '1') {
            el.innerHTML = '';
            el.style.height = (el.dataset.h || '320') + 'px';
            el.dataset.done = '0';
          }
        });
      }, { root: body, rootMargin: '2400px 0px' });
      pagesEl.forEach(el => ioFar.observe(el));
      VW._io = io; VW._ioFar = ioFar;
      if (vLoad) vLoad.classList.add('gone');
    };

    const renderPage = async (el) => {
      if (el.dataset.done === '1' || el.dataset.busy === '1') return;
      el.dataset.busy = '1';
      const n = +el.dataset.p;
      try {
        const page = await pdf.getPage(n);
        const vp1 = page.getViewport({ scale: 1 });
        const cssScale = (availW() / vp1.width) * VZ.zoom;
        const vp = page.getViewport({ scale: cssScale });
        /* 按屏幕真实像素密度出图：以前上限 2 倍，iPhone 14 Pro Max 是 3 倍屏，画布会被浏览器再放大 1.5 倍，全屏看就是糊的；
           单页画布超约 1600 万像素时往下压，老系统 Safari 画布有上限，超了会直接画空白 */
        let dpr = Math.min(3, window.devicePixelRatio || 1);
        const px = vp.width * vp.height * dpr * dpr;
        if (px > 16000000) dpr = Math.max(1, Math.sqrt(16000000 / (vp.width * vp.height)));
        const cv = document.createElement('canvas');
        cv.width = Math.round(vp.width * dpr);
        cv.height = Math.round(vp.height * dpr);
        cv.style.width = Math.round(vp.width) + 'px';
        cv.style.height = Math.round(vp.height) + 'px';
        const ctx = cv.getContext('2d');
        await page.render({
          canvasContext: ctx,
          viewport: vp,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null
        }).promise;
        el.style.height = '';
        el.innerHTML = '';
        el.appendChild(cv);
        el.dataset.done = '1';
      } catch (e) {
        el.innerHTML = `<div class="pdferr">第 ${n} 页渲染失败</div>`;
        el.dataset.done = '1';
      }
      el.dataset.busy = '0';
    };

    build();

    /* 缩放：重排后重绘（保持阅读位置大致不变） */
    if (zoomBtn) {
      zoomBtn.onclick = () => {
        const i = ZOOM_STEPS.indexOf(VZ.zoom);
        VZ.zoom = ZOOM_STEPS[(i + 1) % ZOOM_STEPS.length];
        localStorage.setItem('rh_pdfzoom', String(VZ.zoom));
        zoomBtn.textContent = VZ.zoom === 1 ? '适应宽度' : Math.round(VZ.zoom * 100) + '%';
        const ratio = body.scrollTop / Math.max(1, body.scrollHeight);
        build().then(() => { body.scrollTop = ratio * body.scrollHeight; });
      };
    }
  }).catch(() => {
    if (!wrap.isConnected) return;
    if (vLoad) vLoad.classList.add('gone');
    wrap.innerHTML = '<div class="vno">这份 PDF 打不开<br>可能文件损坏，点右上角 ⤓ 下载后用本地阅读器查看</div>';
  });
}
/* ===== PDF 渲染结束 ===== */


/* ================= 全屏查阅 ================= */
const VW = { list: [], idx: -1, font: +(localStorage.getItem('rh_font') || 0) };
const TEXT_RE = /\.(txt|md|json|xml|log|ini|csv)$/i;

function openViewer(it) {
  it = it || S.cur;
  if (!it) return;
  if (!it.fileName) { toast('这份资料没有附件，只有文字记录', true); return; }
  const list = filtered();
  let idx = list.findIndex(x => x.id === it.id);
  if (idx < 0) { list.unshift(it); idx = 0; }
  VW.list = list; VW.idx = idx;
  $('#viewer').hidden = false;
  addVlock();
  paintViewer();
}

const LOADER = '<div class="vload" id="vLoad">载入中…</div>';
function watchLoad(sel) {
  const el = document.querySelector(sel), l = $('#vLoad');
  if (!l) return;
  const hide = () => l.classList.add('gone');
  const fail = () => { l.textContent = '加载失败，点右上角 ⤓ 下载后查看'; };
  if (!el) return hide();
  if (el.tagName === 'IMG' && el.complete) return hide();
  el.addEventListener('load', hide);
  el.addEventListener('loadeddata', hide);
  el.addEventListener('error', fail);
  setTimeout(hide, 8000);
}

function paintViewer() {
  const it = VW.list[VW.idx];
  if (!it) return closeViewer();
  const url = '/api/file/' + it.id;
  const k = fileKind(it.fileName || '', it.fileType || '');
  const ext = (it.fileName.split('.').pop() || '').toUpperCase();
  const body = $('#vBody');

  $('#vTitle').textContent = it.title || it.fileName;
  $('#vMeta').textContent = [it.fileName, ext, it.size ? fmtSize(it.size) : ''].filter(Boolean).join('  ·  ');
  const vDl = $('#vDl');
  vDl.href = url + '?dl=1&v=' + (Date.parse(it.updatedAt || it.createdAt || '') || 0);
  vDl.dataset.pdl = it.id;
  vDl.dataset.pdlName = it.fileName || '';
  vDl.dataset.pdlSize = it.size || 0;
  $('#vCount').textContent = `第 ${VW.idx + 1} / ${VW.list.length} 份`;
  $('#vPrev').disabled = VW.idx <= 0;
  $('#vNext').disabled = VW.idx >= VW.list.length - 1;

  const isText = k.k === 'doc' && TEXT_RE.test(it.fileName);
  $('#vFont').hidden = !isText;
  body.className = 'vbody';

  $('#vZoom').hidden = k.k !== 'pdf';
  if (VW._cad && VW._cad.destroy) { try { VW._cad.destroy(); } catch (e) { } }
  VW._cad = null;
  if (k.k === 'img') {
    body.classList.add('canzoom');
    body.innerHTML = LOADER;
    const im = document.createElement('img');
    im.alt = it.title || '';
    body.prepend(im);
    const l = $('#vLoad');
    const hide = () => { if (l) l.classList.add('gone'); };
    // 有缩略图先显示缩略图（秒开），原图在后台下，下完自动换上，放大看才清楚；
    // 缩略图没了就直接看原图
    let stage = it.thumb ? 'thumb' : 'full';
    im.onload = () => {
      hide();
      if (stage === 'thumb') {
        stage = 'full';
        const pre = new Image();
        pre.onload = () => {
          const cur = VW.list[VW.idx];
          if (cur && cur.id === it.id && im.isConnected) im.src = url;
        };
        pre.src = url;
      } else {
        lazyThumb(it, im);   // 直接看的原图：顺手补缩略图，下次秒开
      }
    };
    im.onerror = () => {
      if (stage === 'thumb') { stage = 'full'; im.src = url; }
      else if (l) l.textContent = '加载失败，点右上角 ⤓ 下载后查看';
    };
    im.src = it.thumb ? '/api/thumb/' + it.id : url;
    setTimeout(hide, 8000);
  } else if (k.k === 'pdf') {
    paintViewerPdf(url, body, it);
  } else if (k.k === 'cad') {
    paintViewerCad(url, body, it);
  } else if (k.k === 'word' || k.k === 'sheet' || k.k === 'slide') {
    paintViewerDoc(k.k, url, body, it);
  } else if (k.k === 'vid') {
    body.innerHTML = `<video src="${url}" controls playsinline preload="metadata"></video>` + LOADER;
    watchLoad('#vBody video');
  } else if (k.k === 'aud') {
    body.innerHTML = `<div class="vaudio"><div class="vaicon">🎵</div><audio src="${url}" controls preload="metadata"></audio><div class="vaname">${esc(it.fileName)}</div></div>`;
  } else if (isText) {
    body.innerHTML = `<pre id="vPre" class="f${VW.font}">加载中…</pre>`;
    fetch(url)
      .then(r => { if (!r.ok) throw new Error('bad'); return r.text(); })
      .then(t => { const p = $('#vPre'); if (p) p.textContent = t.slice(0, 500000); })
      .catch(() => { const p = $('#vPre'); if (p) p.textContent = '读取失败，点右上角 ⤓ 下载后查看'; });
  } else {
    body.innerHTML = `<div class="vno">${k.icon} 这类文件浏览器不能直接打开<br>点右上角 ⤓ 下载，用本地软件查看</div>`;
  }
}

function closeViewer() {
  if (VW._io) { try { VW._io.disconnect(); } catch { } VW._io = null; }
  if (VW._ioFar) { try { VW._ioFar.disconnect(); } catch { } VW._ioFar = null; }
  if (VW._cad && VW._cad.destroy) { try { VW._cad.destroy(); } catch { } }
  VW._cad = null;
  $('#viewer').hidden = true;
  $('#vBody').innerHTML = '';
  $('#vBody').className = 'vbody';
  removeVlock();
}

/* ---------- 全屏：CAD 图纸 ---------- */
async function paintViewerCad(url, body, it) {
  body.className = 'vbody cadmode';
  body.innerHTML = '<div class="vload" id="vLoad">正在解析图纸…</div>'
    + '<canvas id="vCad"></canvas>'
    + '<div class="cadtools">'
    + '<button type="button" data-z="in">＋</button>'
    + '<button type="button" data-z="out">－</button>'
    + '<button type="button" data-z="fit">适应</button>'
    + '</div>';
  const cv = $('#vCad');
  const tools = body.querySelector('.cadtools');
  if (tools) {
    tools.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || !VW._cad) return;
      e.stopPropagation();
      if (b.dataset.z === 'in') VW._cad.zoomIn();
      else if (b.dataset.z === 'out') VW._cad.zoomOut();
      else VW._cad.fit();
    };
  }
  try {
    await loadKit('cad');
    const scene = await window.CAD.open(url);
    if (!cv || !cv.isConnected) return;
    VW._cad = window.CAD.attach(cv, scene, { dark: true });
    const l = $('#vLoad');
    if (l) l.classList.add('gone');
  } catch (e) {
    if (cv && cv.isConnected) {
      body.innerHTML = '<div class="vno">这张图纸解析不了<br><span style="font-size:12px;opacity:.7">可能是加密版本或新版格式，点右上角 ⤓ 下载后用 CAD 软件打开</span></div>';
    }
  }
}

/* ---------- 全屏：Word / Excel / PPT ---------- */
async function paintViewerDoc(kind, url, body, it) {
  body.className = 'vbody docmode';
  body.innerHTML = '<div class="vload" id="vLoad">正在打开…</div>';
  const host = document.createElement('div');
  host.className = 'docfull';
  host.id = 'vDoc';
  body.appendChild(host);
  try {
    await loadKit('doc');
    if (kind === 'word') await window.DOCVIEW.renderDocx(url, host);
    else if (kind === 'sheet') await window.DOCVIEW.renderSheet(url, host);
    else await window.DOCVIEW.renderPptx(url, host);
    const l = $('#vLoad');
    if (l) l.classList.add('gone');
  } catch (e) {
    if (host.isConnected) {
      host.innerHTML = '<div class="vno">这个文件渲染不了<br><span style="font-size:12px;opacity:.7">点右上角 ⤓ 下载后用 Office 打开</span></div>';
    }
    const l = $('#vLoad');
    if (l) l.classList.add('gone');
  }
}

$('#vClose').onclick = closeViewer;
$('#vPrev').onclick = () => { if (VW.idx > 0) { VW.idx--; paintViewer(); } };
$('#vNext').onclick = () => { if (VW.idx < VW.list.length - 1) { VW.idx++; paintViewer(); } };
$('#vBody').addEventListener('click', (e) => {
  if (e.target.tagName === 'IMG') $('#vBody').classList.toggle('zoom');
});
$('#vFont').onclick = () => {
  VW.font = (VW.font + 1) % 3;
  localStorage.setItem('rh_font', VW.font);
  const p = $('#vPre');
  if (p) p.className = 'f' + VW.font;
};

$('#dDelete').onclick = async () => {
  if (!S.cur) return;
  if (!S.key) { closeDetail(); openAuth(); return; }
  if (!confirm(`确定删除《${S.cur.title}》？文件也会一起删掉，找不回。`)) return;
  try {
    const r = await fetch('/api/items/' + S.cur.id, { method: 'DELETE', headers: { 'x-admin-key': S.key } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || '删除失败');
    // 本地先把条目拿掉，不立刻整表重拉（同上传：服务端缓存最多旧 60 秒，立刻重拉可能把删掉的又闪回来；60 秒轮询再对账）
    const id = S.cur.id;
    S.items = S.items.filter(x => x.id !== id);
    closeDetail();   // 先关弹窗回原位，再刷新列表；列表刷新完 render() 也会再回一次原位
    toast('已删除');
    render();
    if (!$('#mCalList').hidden) renderCalList();   // 标定资料窗口开着时同步刷新
    if (!$('#mFuseList').hidden) renderFuseList(); // 保险盒窗口开着时同步刷新
  } catch (e) { toast(e.message, true); }
};

/* ================= 上传 ================= */
const drop = $('#drop'), fileInput = $('#fileInput');
drop.onclick = () => fileInput.click();
fileInput.onchange = () => { addFiles([...fileInput.files]); fileInput.value = ''; };
/* 文件夹上传：webkitdirectory 让浏览器把文件夹里的文件（含子文件夹）一次性交出来，
 * 每个文件带 webkitRelativePath（文件夹/子文件夹/文件名），显示时用它，识别和上传仍用文件名 */
const dirInput = $('#dirInput');
$('#btnPickDir').onclick = (e) => { e.stopPropagation(); dirInput.click(); };
dirInput.onchange = () => { addFiles([...dirInput.files]); dirInput.value = ''; };
['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', async e => addFiles(await collectDropFiles(e.dataTransfer)));

/* 拖进来的是文件夹时，dataTransfer.files 是空的，得从 items 的 entry 树里把文件抠出来
 *（文件夹嵌套用 readEntries 分批读，读到空批次才算读完） */
async function collectDropFiles(dt) {
  const items = dt && dt.items ? [...dt.items] : [];
  const entries = items.map(it => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)).filter(Boolean);
  if (!entries.length) return dt ? [...dt.files] : [];
  const out = [];
  const walk = (entry) => new Promise((resolve) => {
    if (entry.isFile) {
      entry.file(f => { out.push(f); resolve(); }, () => resolve());
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      const readAll = () => reader.readEntries(async (batch) => {
        if (!batch.length) { resolve(); return; }
        for (const b of batch) await walk(b);
        readAll();
      }, () => resolve());
      readAll();
    } else resolve();
  });
  for (const e of entries) await walk(e);
  return out;
}

/* ===== 文件名自动识别（选完文件就把分类填进表单，可手改） ===== */
/* 关键词从具体到宽泛，先命中先用；英文/数字短码按词边界匹配，防止 est、doc 之类误伤 */
const BRAND_RULES = [
  ['江西五十铃', ['江西五十铃', 'd-max', 'dmax', '瑞迈', '铃拓', 'mu-x']],
  ['庆铃', ['庆铃', '五十铃', '4jb1', '4kh1', '4hk1']],
  ['江淮JAC', ['江淮', '骏铃', '帅铃', '格尔发', '康铃', 'jac']],
  ['江铃JMC', ['江铃', '顺达', '凯运', '域虎', '驭胜', 'jmc']],
  ['福田戴姆勒', ['欧曼', '戴姆勒', 'auman', 'est', 'gtl']],
  ['福田股份', ['奥铃', '祥菱', '时代', '拓陆者', '图雅诺', '福田']],
  ['一汽解放', ['解放', 'jh6', 'j6p', 'j6l', 'j6m', 'j7', '一汽']],
  ['东风商用车', ['东风商用车', '天龙', '天锦']],
  ['东风股份', ['多利卡', '福瑞卡', '东风股份', '东风多利卡']],
  ['东风柳汽', ['乘龙', '柳汽']],
  ['中国重汽', ['重汽', '豪沃', 'howo', '汕德卡', 'sitrak', 't7h', 'c7h', 'mc07', 'mc11', 'mc13']],
  ['陕汽', ['陕汽', '德龙', 'shacman']],
  ['上汽红岩', ['红岩', '杰狮']],
  ['大运重卡', ['大运']],
  ['徐工', ['徐工', '汉风']],
  ['三一重卡', ['三一']],
  ['南京依维柯', ['依维柯']],
  ['上汽大通', ['大通', 'v80', 'v90']],
  ['郑州日产', ['纳瓦拉', '郑州日产']],
  ['工程机械', ['挖掘机', '挖机', '装载机', '铲车', '压路机', '工程机械']],
  ['农机', ['拖拉机', '收割机', '农机', '播种机']]
];
/* 发动机品牌（与表单 ENGINES 一致） */
const ENGINE_RULES = [
  ['重汽曼', ['重汽曼', 'mc07', 'mc11', 'mc13', '曼技术']],
  ['康明斯', ['康明斯', 'cummins', 'isf', 'isg', 'ism', 'isde', 'qsb', 'qsl']],
  ['潍柴', ['潍柴', 'weichai', 'wp10', 'wp12', 'wp13', 'wd615', 'wd10']],
  ['玉柴', ['玉柴', 'yuchai', 'yc6', 'yc4']],
  ['云内动力', ['云内', 'yn33', 'yn4100']],
  ['锡柴', ['锡柴', 'ca6dl', '奥威']],
  ['道依茨', ['道依茨', 'deutz', 'tcd']],
  ['五十铃', ['五十铃', 'isuzu', '4jb1', '4kh1', '4hk1']],
  ['徳国曼', ['德国曼', '徳国曼', 'man', 'd08', 'd20', 'd26']]
];
const SYSTEM_RULES = [
  ['变速箱 TCU', ['tcu', '变速箱', '变速器', 'amt', '缓速器', '离合器']],
  ['ABS / ESP', ['abs', 'esp', 'ebs', '防抱死']],
  ['安全气囊 SRS', ['srs', '安全气囊', '气囊']],
  ['空调 HVAC', ['hvac', '空调', '暖风', '制冷']],
  ['网关 / CAN', ['can', '网关', '总线', 'lin']],
  ['ADAS 驾驶辅助', ['adas', '自适应巡航', '车道', '雷达', '摄像头', '环视', '盲区']],
  ['新能源三电', ['三电', '动力电池', 'bms', '电机控制器', '高压系统']],
  ['仪表 / 防盗', ['仪表', '防盗', '钥匙匹配']],
  ['车身 BCM', ['bcm', '车身控制', '中控锁', '车窗', '雨刮', '灯光']]
];
/* 电控 ECU 品牌 + SCR（与侧栏/表单的 SYSTEMS 对齐） */
const ECU_BRANDS = [
  ['康明斯', ['康明斯', 'cummins', 'cm2150', 'cm2220', 'cm2250', 'cm2350', 'cm2450', 'cm2880', 'cm850', 'cm871', 'isg', 'isf', 'isde', 'qsb']],
  ['博世', ['博世', 'bosch', 'edc17', 'edc17cv44', 'edc17cv54', 'edc7', 'edc16', 'md1', 'edc15c7', 'edc15m1', 'edc16c39', 'edc16c41', 'edc16c8', 'edc16cp', 'edc16uc40', 'edc17c04', 'edc17c49', 'edc17c53', 'edc17c55', 'edc17c62', 'edc17c63', 'edc17c69', 'edc17c81', 'edc17cp52', 'edc17cv41', 'edc17cv43', 'edc17cv53', 'edc7c1', 'edc7c32', 'edc7uc31', 'edcms5', 'edcms6.3', 'edcm5.3', 'md1cc878', 'md1ce100', 'md1ce101', 'md1ce108', 'md1ce868', 'md1ce869', 'md1ce878', 'md1cs069', 'md1cs089', 'md1cs162']],
  ['德尔福', ['德尔福', 'delphi', 'dcm3.1', 'dcm3.2', 'dcm3.3', 'dcm3.7', 'dcm6.2', 'dcm6.24', 'dcm7.1', 'dcm7.1ap', 'dcm7.24', 'mt20', 'mt22.1', 'ddi11', 'etc3', 'etc7c']],
  ['潍柴自主', ['潍柴', 'weichai', 'wp10', 'wp12', 'wp13', 'wd615', 'wise10a', 'wise10b', 'wise10d', 'wise11', 'wise12a', 'wise12b', 'wise13a', 'wise13b', 'wise13c', 'wise13d', 'wise13e', 'wise13g', 'wise13h', 'wise13j', 'wise15', 'wise15c', 'wise17', 'wise18a']],
  ['电装', ['电装', 'denso']],
  ['南岳', ['南岳']],
  ['威特', ['威特']],
  ['易控', ['易控', 'ectek']],
  ['菱电', ['菱电']],
  ['奥易克斯', ['奥易克斯']],
  ['玉柴自主', ['玉柴', 'yuchai', 'yc6', 'yc4', 'ycecu100', 'ecu4ph', 'td600', '玉柴gms', '玉柴船机', '亚新科', 'gd-1-r01']],
  ['解放自主', ['解放自主', '锡柴', 'ca6dl', 'feup', 'fa08', 'fa10']]
];
const SCR_MAP = { '康明斯': '康明斯 SCR', '玉柴自主': '玉柴 SCR', '解放自主': '解放 SCR', '博世': '博世 SCR' };

function matchSystem(base) {
  const hit = matchRule(base, SYSTEM_RULES);
  if (hit) return hit;
  const s = String(base).toLowerCase();
  const brand = ECU_BRANDS.find(([, kws]) => kws.some(k => hasKw(s, k)));
  if (!brand) return '';
  if (/scr|尿素|adblue/.test(s) && SCR_MAP[brand[0]]) return SCR_MAP[brand[0]];
  return brand[0] + ' ECU';
}
const TYPE_TAGS = ['电路图', '原理图', '线束图', '针脚', '接线图', '维修手册', '拆装', '培训', '故障码', '数据流', '实测', '案例', '保养'];
/* 资料类型识别：保险盒定义优先于案例笔记（文件名常写「XX车型保险盒定义」） */
const KIND_RULES = [
  ['保险盒定义', ['保险盒', '保险丝盒', '继电器盒', '保险丝', '继电器', 'fuse', 'relay']],
  ['案例笔记', ['案例笔记', '维修案例', '故障案例', '案例', '笔记', '诊断记录', '维修记录', '检修记录', '排故', '疑难']]
];

function hasKw(hay, kw) {
  const s = String(hay).toLowerCase(), k = String(kw).toLowerCase();
  // 字母数字短码（含点的 B6.7 / DCM6.2 也一样）按词边界匹配，避免 ISB6.7 被认成 B6.7
  if (/^[a-z0-9][a-z0-9.\-]*$/.test(k)) {
    const re = new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^a-z0-9])');
    return re.test(s);
  }
  return s.indexOf(k) >= 0;
}
function matchRule(text, rules) {
  for (const r of rules) for (const kw of r[1]) if (hasKw(text, kw)) return r[0];
  return '';
}
function guessSeries(base, brand) {
  const rule = BRAND_RULES.find(r => r[0] === brand);
  if (!rule) return '';
  for (const kw of rule[1]) {
    const i = base.toLowerCase().indexOf(kw.toLowerCase());
    if (i < 0) continue;
    const seg = (base.slice(i, i + kw.length) + base.slice(i + kw.length))
      .split(/[\s_\-—·【\[（(]/)[0]
      .replace(/[^\u4e00-\u9fa5A-Za-z0-9.\-]/g, '');
    if (seg.length >= 2 && seg.length <= 16 && !TYPE_TAGS.some(t => seg.includes(t))) return seg;
  }
  return '';
}
/* 型号短码匹配：左边必须是词边界，右边可以是数字/点（如 ISB6.7 里的 ISB），但不能是字母——
   这样 ISB6.7 认成 ISB 而不是 B6.7，WP10H 也不会被误认成 WP10 */
function modelMatch(base, m) {
  // 文件名里「锡柴自主 FEUP」「锡柴自主FEUP」写法不一：型号每个字符之间都允许有空格/下划线/横杠，
  // 但型号前后仍按词边界算（ISB6.7 里的 ISB 能认，B6.7 不能；CM2880 后面跟字母不算）
  const s = String(base).toLowerCase();
  const k = String(m).toLowerCase();
  const sep = '[\\s_\\-—·]*';
  const pat = [...k].map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(sep);
  const re = new RegExp('(^|[^a-z0-9])' + pat + '(?=$|[^a-z])');
  return re.test(s);
}
/* 文件名里认发动机型号：先认当前品牌的机型，其次全品牌（ISB / ISF / WP12 / YC6K 这类短码按词边界匹配） */
function guessEngineModel(base, engine) {
  const scan = (list) => {
    let best = '';
    for (const m of list) {
      if (!modelMatch(base, m)) continue;
      if (m.length > best.length) best = m;
    }
    return best;
  };
  if (engine) {
    const hit = scan(ENGINE_MODELS[engine] || []);
    if (hit) return hit;
  }
  for (const b of Object.keys(ENGINE_MODELS)) {
    const hit = scan(ENGINE_MODELS[b]);
    if (hit) return hit;
  }
  return '';
}
/* 文件名里认电控型号：先认当前系统的型号，其次全系统（CM2150 / CM2880 / EDC17 这类短码按词边界匹配） */
function guessSystemModel(base, system) {
  const scan = (list) => {
    let best = '';
    for (const m of list) {
      if (!modelMatch(base, m)) continue;
      if (m.length > best.length) best = m;
    }
    return best;
  };
  if (system) {
    const hit = scan(SYSTEM_MODELS[system] || []);
    if (hit) return hit;
  }
  for (const s of Object.keys(SYSTEM_MODELS)) {
    const hit = scan(SYSTEM_MODELS[s]);
    if (hit) return hit;
  }
  return '';
}
/* 文件名里认后处理型号：先认当前供应商的型号，其次全部（如 博世 DCU17HD01 / 东风 ACM1880） */
function guessAfterModel(base, after) {
  const scan = (list) => {
    let best = '';
    for (const m of list) {
      if (!modelMatch(base, m)) continue;
      if (m.length > best.length) best = m;
    }
    return best;
  };
  if (after) {
    const hit = scan(AFTER_MODELS[after] || []);
    if (hit) return hit;
  }
  for (const s of Object.keys(AFTER_MODELS)) {
    const hit = scan(AFTER_MODELS[s]);
    if (hit) return hit;
  }
  return '';
}
/* 标定号识别：康明斯标定号通常是 2 个字母 + 4~6 位数字（如 IU10015、BZ90024），
   标定压缩包常用 CAL + 数字（如 CAL0193_00_0_20210217115628.ZIP）——CAL 规则要先匹配，
   否则 CAL0193 会被后面那条认成 AL0193；.bil 文件名本身就是标定号时也直接认 */
function guessCalCode(base, fileName) {
  const up = String(base || '').toUpperCase();
  const cm = up.match(/(?:^|[^A-Z0-9])(CAL\d{4,6})(?![0-9])/);
  if (cm) return cm[1];
  const m = up.match(/(?:^|[^A-Z0-9])([A-Z]{2}\d{4,6})(?![0-9])/);
  if (m) return m[1];
  if (/\.bil$/i.test(fileName || '') && /^[A-Z0-9][A-Z0-9._-]{3,29}$/.test(up)) return up;
  return '';
}
/* 文件名看着像标定文件：.bil，或带标定号的压缩包（CAL0193_….ZIP、IU10015.zip 之类） */
function isCalFileName(fileName) {
  const name = String(fileName || '');
  if (/\.bil$/i.test(name)) return true;
  if (/\.(zip|rar|7z|tar|gz)$/i.test(name)) return !!guessCalCode(name.replace(/\.[^.]+$/, ''), name);
  return false;
}
function parseName(fileName, relPath) {
  const p = parseNameBase(fileName);
  // 文件夹里选的文件：自己的文件名没写明的分类，用文件夹名补（文件名优先，文件夹只填空，
  // 这样文件夹里叫「01.pdf」「电路图.pdf」的文件也能认出来）
  // 文件夹名不参与：标题（仍是文件名）、资料类型、标定号——避免把普通文件误归为标定
  const dir = String(relPath || '').split('/').slice(0, -1).join(' ');
  if (!dir) return p;
  const fp = parseNameBase(dir, false);
  ['brand', 'series', 'year', 'engine', 'engineModel', 'systemCat', 'system', 'systemModel', 'after', 'afterModel', 'code'].forEach(k => {
    if (!p[k] && fp[k]) p[k] = fp[k];
  });
  p.tags = [...new Set([...p.tags, ...fp.tags])].slice(0, 6);
  return p;
}
function parseNameBase(name, stripExt) {
  const n = String(name || '');
  const base = stripExt === false ? n : n.replace(/\.[^.]+$/, '');   // 文件夹名不去扩展名：「ISF2.8 资料」里的 .8 不是扩展名
  const brand = matchRule(base, BRAND_RULES);
  const engine = matchRule(base, ENGINE_RULES);
  const aliasBase = base.replace(/博士/g, '博世')
    .replace(/博世\s*C44/i, '博世EDC17CV44').replace(/博世\s*C41/i, '博世EDC17CV41').replace(/博世\s*C40/i, '博世EDC16UC40');
  const system = matchSystem(aliasBase);
  const afterModel = guessAfterModel(base, '');
  // 后处理型号能反推出供应商（如 DCU17HD01 → 博世）
  const after = afterSupplierOfModel(afterModel);
  // 标定文件（.bil，或带标定号的压缩包）直接归为「康明斯标定」，优先于其他类型关键词
  const kind = isCalFileName(n) ? '康明斯标定' : (matchRule(base, KIND_RULES) || (systemCatOf(system) === '发动机 ECU' ? 'ECU原理图' : ''));
  const cm = base.match(/(?:^|[^A-Za-z])([PBCU])[-\s]?(\d{4})(?![0-9])/i);
  const code = cm ? (cm[1] + cm[2]).toUpperCase() : '';
  const ym = base.match(/(20\d{2})\s*(?:款|年)/) || base.match(/[（(【[]\s*(20\d{2})\s*[)）】\]]/);
  const year = ym ? ym[1] : '';
  const tags = [];
  const em = base.match(/国[三四五六]|欧[四五]|[Ee]uro\s*[IVX]+/);
  if (em) tags.push(em[0].toUpperCase());
  TYPE_TAGS.forEach(t => { if (base.includes(t)) tags.push(t); });
  return { brand, engine, engineModel: guessEngineModel(base, engine), system, systemCat: systemCatOf(system), systemModel: guessSystemModel(aliasBase, system), after, afterModel, kind, code, calCode: guessCalCode(base, n), year, series: guessModel(base, brand) || guessSeries(base, brand), tags: [...new Set(tags)].slice(0, 6), title: base };
}
function summarize(p) {
  return [p.brand, p.engine || p.system, p.systemModel || p.after || p.afterModel, p.code || p.series, p.kind].filter(Boolean).slice(0, 3).join(' · ');
}

function setAuto(id, v) {
  const el = $('#' + id);
  if (!el) return;
  if (el.dataset.manual === '1') return;           // 用户手改过的不覆盖
  el.value = v || '';
  el.dataset.auto = v ? '1' : '';
  const wrap = el.closest('.picker');
  if (wrap && wrap._sync) wrap._sync();
  if (id === 'fSystemCat' && typeof PICKERS !== 'undefined') PICKERS.fSystem.list = v ? SYSTEM_GROUPS[v] : SYSTEMS;
}

function autoFill() {
  const hint = $('#autoHint');
  if (!hint) return;
  if (!S.files.length) {
    hint.hidden = true;
    // 文件都删光了：把「自动填的」清掉，用户自己手填的留着
    ['fTitle', 'fBrand', 'fSeries', 'fYear', 'fEngine', 'fEngineModel', 'fSystemCat', 'fSystem', 'fSystemModel', 'fAfter', 'fKind', 'fCode', 'fCalCode', 'fTags'].forEach(id => {
      const el = $('#' + id);
      if (el && el.dataset.auto === '1') {
        el.value = ''; delete el.dataset.auto;
        const w = el.closest('.picker');
        if (w && w._sync) w._sync();
      }
    });
    return;
  }
  const parsed = S.files.map(f => parseName(f.name, f.webkitRelativePath));
  const pick = (k) => {
    const vals = parsed.map(p => p[k]);
    if (!vals.length || vals.some(v => !v)) return '';     // 每个文件都识别出同一值才填，避免张冠李戴
    return vals.every(v => v === vals[0]) ? vals[0] : '';
  };
  const tags = [...new Set(parsed.flatMap(p => p.tags))].slice(0, 6);

  setAuto('fBrand', pick('brand'));
  setAuto('fEngine', pick('engine'));
  setAuto('fEngineModel', pick('engineModel'));
  setAuto('fSystemCat', pick('systemCat'));
  setAuto('fSystem', pick('system'));
  setAuto('fSystemModel', pick('systemModel'));
  setAuto('fAfter', pick('after'));
  setAuto('fAfterModel', pick('afterModel'));
  setAuto('fKind', pick('kind'));
  setAuto('fCode', pick('code'));
  setAuto('fCalCode', pick('calCode'));
  setAuto('fYear', pick('year'));
  setAuto('fSeries', pick('series'));
  seriesPlaceholder();
  engineModelPlaceholder();
  systemModelPlaceholder();
  afterModelPlaceholder();
  setAuto('fTitle', S.files.length === 1 ? parsed[0].title : '');
  if (S.files.length === 1 && tags.length) setAuto('fTags', tags.join(','));   // 多文件时标签各随各的，不合并

  const bits = [pick('brand'), pick('engine') || pick('system'), pick('after'), pick('kind'), pick('calCode'), pick('code') || pick('series')].filter(Boolean);
  const multi = S.files.length > 1;
  const anyParsed = parsed.some(p => summarize(p));
  hint.hidden = false;
  $('#ahText').textContent = bits.length
    ? '：' + bits.join(' · ') + (multi ? '（下面每份也各自带识别结果）' : '')
    : anyParsed
      ? '：多份识别结果不一样，已逐条标在下面，各自带着上传'
      : '：文件名里没认出分类，你手动选一下';
}

const MAX_UPLOAD = 2 * 1024 * 1024 * 1024; // 分片上传后不再受单次请求体限制，2GB 以内都能传
/* 文件夹里常带的系统/隐藏文件（.DS_Store、Thumbs.db 之类），选进来也没用，直接跳过 */
const JUNK_NAMES = new Set(['.ds_store', 'thumbs.db', 'desktop.ini', 'ehthumbs.db']);
function isJunkFile(f) {
  const n = String(f.name || '').toLowerCase();
  return n.startsWith('.') || JUNK_NAMES.has(n);
}
/* ZIP 自动解压：选到 .zip 时在浏览器里解开，里面的文件逐个进上传列表并各自识别分类。
 * 手写解析中央目录 + DecompressionStream 解 deflate，不引第三方库。加密/损坏的包回退为原样上传。 */
async function unzipFile(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('不是有效的 ZIP');
  const count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const out = [];
  const dec = new TextDecoder('utf-8');
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true);
    const csize = dv.getUint32(off + 20, true);
    const nameLen = dv.getUint16(off + 28, true);
    const extraLen = dv.getUint16(off + 30, true);
    const commentLen = dv.getUint16(off + 32, true);
    const localOff = dv.getUint32(off + 42, true);
    const name = dec.decode(buf.subarray(off + 46, off + 46 + nameLen)).replace(/\\/g, '/');
    off += 46 + nameLen + extraLen + commentLen;
    if (!name || name.endsWith('/') || name.startsWith('__MACOSX/')) continue;
    const base = name.split('/').pop();
    if (!base || base.startsWith('.') || JUNK_NAMES.has(base.toLowerCase())) continue;
    // 本地头里的文件名/扩展字段长度可能与中央目录不同，要按本地头算数据起点
    const lNameLen = dv.getUint16(localOff + 26, true);
    const lExtraLen = dv.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const comp = buf.subarray(dataStart, dataStart + csize);
    let blob;
    if (method === 0) blob = new Blob([comp]);
    else if (method === 8) blob = await new Response(new Blob([comp]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
    else throw new Error('不支持的压缩方式');
    const f = new File([blob], base, { type: '' });
    Object.defineProperty(f, 'webkitRelativePath', { value: name });
    out.push(f);
  }
  if (!out.length) throw new Error('ZIP 里没有可上传的文件');
  return out;
}
async function addFiles(fs) {
  let skipped = 0;
  for (const f of fs) {
    if (f.size > MAX_UPLOAD) { toast(`《${f.name}》${fmtSize(f.size)}，超过 2GB 传不上去`, true); continue; }
    if (isJunkFile(f)) { skipped++; continue; }
    if (/\.zip$/i.test(f.name)) {
      try {
        toast(`正在解压《${f.name}》…`);
        const inner = await unzipFile(f);
        let added = 0;
        for (const g of inner) {
          if (/\.zip$/i.test(g.name)) { // 包中包再解一层
            try { const deep = await unzipFile(g); deep.forEach(h => { S.files.push(h); added++; }); } catch (e) { toast(`包中包《${g.name}》解压失败，已跳过`, true); } continue;
          }
          S.files.push(g); added++;
        }
        toast(`《${f.name}》已解压出 ${added} 个文件`);
        continue;
      } catch (e) {
        toast(`《${f.name}》解压失败（${e.message}），ZIP 不单独上传，已跳过`, true);
        continue;
      }
    }
    S.files.push(f);
  }
  if (skipped) toast(`已跳过 ${skipped} 个系统/隐藏文件`);
  renderFiles();
}
function renderFiles() {
  $('#filelist').innerHTML = S.files.map((f, i) => {
    const sum = summarize(parseName(f.name, f.webkitRelativePath));
    const shown = f.webkitRelativePath || f.name;   // 文件夹里选的显示相对路径，方便分清同名文件
    return `<div class="fitem">
      <div class="fmain">
        <div class="fname">${esc(shown)}</div>
        ${sum ? `<div class="fauto">${esc(sum)}</div>` : ''}
      </div>
      <em>${fmtSize(f.size)}</em><i class="rm" data-i="${i}">✕</i>
    </div>`;
  }).join('');
  $$('#filelist .rm').forEach(x => x.onclick = (e) => { e.stopPropagation(); S.files.splice(+x.dataset.i, 1); renderFiles(); });
  autoFill();
}

$('#ahReset').onclick = (e) => {
  e.stopPropagation();
  ['fTitle', 'fBrand', 'fSeries', 'fYear', 'fEngine', 'fEngineModel', 'fSystemCat', 'fSystem', 'fSystemModel', 'fAfter', 'fAfterModel', 'fKind', 'fCode', 'fTags'].forEach(id => {
    const el = $('#' + id);
    if (el) { delete el.dataset.manual; delete el.dataset.auto; }
  });
  autoFill();
  toast('已按文件名重新识别');
};
['fTitle', 'fSeries', 'fYear', 'fEngineModel', 'fSystemModel', 'fAfterModel', 'fCode', 'fCalCode', 'fTags'].forEach(id => {
  const el = $('#' + id);
  if (el) el.addEventListener('input', () => { el.dataset.manual = '1'; delete el.dataset.auto; });
});

/* ============ 自定义下拉（原生 select 在 iOS 上是白框浮层，样式改不动，换成自绘） ============ */
const PICKERS = {
  fBrand: { title: '柴油车型', ph: '不指定', list: BRANDS },
  fEngine: { title: '发动机品牌', ph: '不指定', list: ENGINES },
  fSystemCat: { title: '电控大类', ph: '不指定', list: SYSTEM_CATS },
  fSystem: { title: '电控系统', ph: '不指定', list: SYSTEMS },
  fAfter: { title: '后处理', ph: '不指定', list: AFTER },
  fKind: { title: '资料类型', ph: '不指定', list: KINDS },
  codeSys: { title: '故障码系统', ph: '全部系统', list: [] }
};

let pkCb = null;

function pkPlace(btn) {
  const pk = $('#pk'), panel = $('#pkPanel');
  panel.style.cssText = '';
  if (innerWidth <= 720) { pk.classList.remove('anchored'); return; }
  pk.classList.add('anchored');
  const r = btn.getBoundingClientRect();
  const w = Math.min(Math.max(r.width, 260), 460);
  const left = Math.min(Math.max(12, r.left), innerWidth - w - 12);
  const below = innerHeight - r.bottom - 14;
  const above = r.top - 14;
  panel.style.width = w + 'px';
  panel.style.left = left + 'px';
  if (below >= 220 || below >= above) {
    panel.style.top = (r.bottom + 6) + 'px';
    panel.style.maxHeight = Math.max(180, Math.min(below, 420)) + 'px';
  } else {
    panel.style.bottom = (innerHeight - r.top + 6) + 'px';
    panel.style.maxHeight = Math.max(180, Math.min(above, 420)) + 'px';
  }
}

function openPicker(cfg, cur, btn, cb) {
  const pk = $('#pk'), list = $('#pkList');
  $('#pkTitle').textContent = cfg.title;
  const opts = [{ v: '', label: cfg.ph }].concat(
    cfg.list.map(x => (typeof x === 'string' ? { v: x, label: x } : x))
  );
  list.innerHTML = opts.map(o =>
    `<button type="button" class="pkitem${o.v === cur ? ' on' : ''}" data-v="${esc(o.v)}">${esc(o.label)}</button>`).join('');
  list.querySelectorAll('.pkitem').forEach(it => {
    it.onclick = () => { const v = it.dataset.v; closePicker(); cb(v); };
  });
  pkCb = cb;
  pk.hidden = false;
  pkPlace(btn);
  document.body.classList.add('lock');
  const on = list.querySelector('.pkitem.on');
  if (on) requestAnimationFrame(() => {
    list.scrollTop = Math.max(0, on.offsetTop - list.clientHeight / 2 + on.offsetHeight / 2);
  });
}

function closePicker() {
  const pk = $('#pk');
  if (!pk || pk.hidden) return;
  pk.hidden = true;
  pk.classList.remove('anchored');
  document.body.classList.remove('lock');
  pkCb = null;
}

function initPickers() {
  $$('.picker').forEach(p => {
    const inp = p.querySelector('input');
    const btn = p.querySelector('.pickerbtn');
    const cfg = inp && PICKERS[inp.id];
    if (!cfg) return;
    const sync = () => {
      const v = inp.value || '';
      const span = btn.querySelector('span');
      span.textContent = v || cfg.ph;
      span.classList.toggle('ph', !v);
      btn.classList.toggle('set', !!v);
    };
    sync();
    p._sync = sync;
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      openPicker(cfg, inp.value || '', btn, (v) => {
        inp.value = v;
        inp.dataset.manual = '1';          // 手动选过，不再被自动识别覆盖
        delete inp.dataset.auto;
        sync();
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });
  $('#pkbg').onclick = closePicker;
  $('#pkClose').onclick = closePicker;
  addEventListener('resize', closePicker);
}

/* ===== 车型 / 车系：跟随所选品牌给建议，也能自由输入 ===== */
function seriesOptions() {
  const b = $('#fBrand').value;
  if (b) return (MODELS[b] || []).map(m => ({ v: m, label: m }));
  return ALL_MODELS;
}
function seriesPlaceholder() {
  const inp = $('#fSeries');
  if (!inp) return;
  const list = (MODELS[$('#fBrand').value] || []).slice(0, 3);
  inp.placeholder = list.length ? '如 ' + list.join(' / ') : '如 J6P / 豪沃 T7H / 乘龙 H7';
}
function initSeriesPicker() {
  const btn = $('#seriesBtn'), inp = $('#fSeries');
  if (!btn || !inp) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const brand = $('#fBrand').value;
    const list = seriesOptions();
    if (!list.length) { toast('这个品牌还没有车型清单，直接输入车系就行', true); return; }
    openPicker({ title: brand ? '车型 · ' + brand : '全部车型', ph: '不指定', list }, inp.value, btn, (v) => {
      inp.value = v;
      inp.dataset.manual = '1';
      delete inp.dataset.auto;
    });
  });
  $('#fBrand').addEventListener('change', seriesPlaceholder);
  seriesPlaceholder();
}

/* ===== 发动机型号：跟随所选品牌给建议，也能自由输入 ===== */
function engineModelOptions() {
  const b = $('#fEngine').value;
  if (b) return (ENGINE_MODELS[b] || []).map(m => ({ v: m, label: m }));
  return ALL_ENGINE_MODELS;
}
function engineModelPlaceholder() {
  const inp = $('#fEngineModel');
  if (!inp) return;
  const list = (ENGINE_MODELS[$('#fEngine').value] || []).slice(0, 3);
  inp.placeholder = list.length ? '如 ' + list.join(' / ') : '如 ISF / WP12 / YC6K';
}
function initEngineModelPicker() {
  const btn = $('#engineModelBtn'), inp = $('#fEngineModel');
  if (!btn || !inp) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const brand = $('#fEngine').value;
    const list = engineModelOptions();
    if (!list.length) { toast('这个品牌还没有机型清单，直接输入型号就行', true); return; }
    openPicker({ title: brand ? '机型 · ' + brand : '全部机型', ph: '不指定', list }, inp.value, btn, (v) => {
      inp.value = v.toUpperCase();
      inp.dataset.manual = '1';
      delete inp.dataset.auto;
    });
  });
  $('#fEngine').addEventListener('change', engineModelPlaceholder);
  engineModelPlaceholder();
}

/* ===== 电控型号：跟随所选系统给建议，也能自由输入 ===== */
function systemModelOptions() {
  const s = $('#fSystem').value;
  if (s) return (SYSTEM_MODELS[s] || []).map(m => ({ v: m, label: m }));
  return ALL_SYSTEM_MODELS;
}
function systemModelPlaceholder() {
  const inp = $('#fSystemModel');
  if (!inp) return;
  const list = (SYSTEM_MODELS[$('#fSystem').value] || []).slice(0, 3);
  inp.placeholder = list.length ? '如 ' + list.join(' / ') : '如 CM2150 / CM2880 / EDC17';
}
function initSystemModelPicker() {
  const btn = $('#systemModelBtn'), inp = $('#fSystemModel');
  if (!btn || !inp) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const sys = $('#fSystem').value;
    const list = systemModelOptions();
    if (!list.length) { toast('这个系统还没有型号清单，直接输入型号就行', true); return; }
    openPicker({ title: sys ? '型号 · ' + sys : '全部电控型号', ph: '不指定', list }, inp.value, btn, (v) => {
      inp.value = v;   // 型号大小写照原样（如 DDi11两插），不统一大写
      inp.dataset.manual = '1';
      delete inp.dataset.auto;
    });
  });
  $('#fSystem').addEventListener('change', systemModelPlaceholder);
  systemModelPlaceholder();
}

/* ===== 后处理型号：跟随所选供应商给建议，也能自由输入 ===== */
function afterModelOptions() {
  const s = $('#fAfter').value;
  if (s) return (AFTER_MODELS[s] || []).map(m => ({ v: m, label: m }));
  return ALL_AFTER_MODELS;
}
function afterModelPlaceholder() {
  const inp = $('#fAfterModel');
  if (!inp) return;
  const list = (AFTER_MODELS[$('#fAfter').value] || []).slice(0, 3);
  inp.placeholder = list.length ? '如 ' + list.join(' / ') : '如 DCU17HD01 / ACM1880 / TL-DCU';
}
function initAfterModelPicker() {
  const btn = $('#afterModelBtn'), inp = $('#fAfterModel');
  if (!btn || !inp) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const sup = $('#fAfter').value;
    const list = afterModelOptions();
    if (!list.length) { toast('这个供应商还没有型号清单，直接输入型号就行', true); return; }
    openPicker({ title: sup ? '型号 · ' + sup : '全部后处理型号', ph: '不指定', list }, inp.value, btn, (v) => {
      inp.value = v;   // 型号大小写照原样（如 DDi 国六ACM），不统一大写
      inp.dataset.manual = '1';
      delete inp.dataset.auto;
    });
  });
  $('#fAfter').addEventListener('change', afterModelPlaceholder);
  afterModelPlaceholder();
}

/* ===== 电控大类换了，电控系统下拉只留该大类下的 ===== */
function initSystemCatFilter() {
  const cat = $('#fSystemCat'), sys = $('#fSystem');
  if (!cat || !sys) return;
  cat.addEventListener('change', () => {
    const v = cat.value;
    PICKERS.fSystem.list = v ? SYSTEM_GROUPS[v] : SYSTEMS;
    if (sys.value && v && !SYSTEM_GROUPS[v].includes(sys.value)) {
      sys.value = '';
      const w = sys.closest('.picker');
      if (w && w._sync) w._sync();
    }
  });
}


$('#btnUpload').onclick = () => {
  if (!S.key) { openAuth(); return; }
  $('#mUpload').hidden = false;
};

$('#btnDoUpload').onclick = async () => {
  if (!S.files.length) { toast('先选文件', true); return; }
  if (!S.key) { $('#mUpload').hidden = true; openAuth(); return; }
  const btn = $('#btnDoUpload');
  btn.disabled = true;
  const baseTitle = $('#fTitle').value.trim();
  const meta = {
    brand: $('#fBrand').value, series: $('#fSeries').value.trim(), year: $('#fYear').value.trim(),
    engine: $('#fEngine').value, engineModel: $('#fEngineModel').value.trim().toUpperCase(),
    systemCat: $('#fSystemCat').value, system: $('#fSystem').value, systemModel: $('#fSystemModel').value.trim(),
    after: $('#fAfter').value, afterModel: $('#fAfterModel').value.trim(), kind: $('#fKind').value, code: $('#fCode').value.trim().toUpperCase(),
    calCode: $('#fCalCode').value.trim().toUpperCase(),
    tags: $('#fTags').value.split(/[,，]/).map(s => s.trim()).filter(Boolean),
    note: $('#fNote').value.trim(), owner: CLIENT_ID
  };
  // 表单里空着、用户也没手动清过的字段 → 用每个文件自己识别出的值
  const FID = { brand: 'fBrand', series: 'fSeries', year: 'fYear', engine: 'fEngine', engineModel: 'fEngineModel', systemCat: 'fSystemCat', system: 'fSystem', systemModel: 'fSystemModel', after: 'fAfter', afterModel: 'fAfterModel', kind: 'fKind', code: 'fCode', calCode: 'fCalCode', tags: 'fTags' };
  const manual = {};
  Object.keys(FID).forEach(k => { const el = $('#' + FID[k]); manual[k] = !!(el && el.dataset.manual === '1'); });

  let ok = 0, fail = 0;
  const added = [];
  for (let i = 0; i < S.files.length; i++) {
    const f = S.files[i];
    const per = parseName(f.name, f.webkitRelativePath);
    const title = baseTitle ? (S.files.length > 1 ? `${baseTitle} (${i + 1})` : baseTitle) : per.title;
    const m = { ...meta, title, fileName: f.name, fileType: f.type || '', size: f.size };
    ['brand', 'engine', 'engineModel', 'systemCat', 'system', 'systemModel', 'after', 'kind', 'code', 'calCode', 'year', 'series'].forEach(k => {
      if (!m[k] && !manual[k]) m[k] = per[k] || '';
    });
    if (!manual.tags) m.tags = per.tags.slice(0, 6);
    $('#upStatus').textContent = `上传中 ${i + 1}/${S.files.length}：${f.name}`;
    try {
      const it = await uploadOne(f, m);
      if (it) {
        added.push(it);
        // 图片顺带生成缩略图（后台做，不挡上传进度；失败也不影响原图）
        if (f.size > THUMB_SKIP_BYTES && fileKind(f.name, f.type || '').k === 'img') {
          makeThumbBlob(f).then(b => sendThumb(it.id, b)).then(ok => {
            if (!ok) return;
            it.thumb = true;
            const cur = S.items.find(x => x.id === it.id);
            if (cur) cur.thumb = true;
          }).catch(() => { });
        }
      }
      ok++;
    } catch (e) { fail++; console.error(e); }
  }
  $('#upStatus').textContent = `完成 ${ok} 个${fail ? `，失败 ${fail} 个` : ''}`;
  btn.disabled = false;
  if (ok) {
    // 刚传完的条目直接插进列表，不立刻整表重拉：服务端索引缓存在各 isolate 里
    // 最多旧 60 秒，立刻重拉可能撞上还没刷新的缓存、把刚传的条目闪掉；60 秒轮询会再对账
    if (added.length) { S.items = [...added.map(normalizeItem), ...S.items]; render(); }
    S.files = []; renderFiles();
    $('#fTitle').value = ''; $('#fCode').value = ''; $('#fCalCode').value = ''; $('#fTags').value = '';
    ['fTitle', 'fCode', 'fCalCode', 'fTags'].forEach(id => { const el = $('#' + id); if (el) { delete el.dataset.manual; delete el.dataset.auto; } });
    $('#autoHint').hidden = true; $('#fNote').value = '';
    setTimeout(() => { $('#mUpload').hidden = true; $('#upStatus').textContent = ''; }, 900);
  }
};

/* ================= 分片上传（大文件） =================
 * Worker 单次请求体上限 100MB。原文件 100MB+ 时切片上传，服务端用 R2 分片任务合并，
 * 存进去的就是原始字节，不重新编码、不压缩。
 * 门槛 10MB、每片 8MB：手机上 25MB 的包不会一次传完断在半路；R2 分片要求除最后一片外
 * 每片 ≥ 5MB，8MB 刚好。光降门槛不降片大小没用——25MB 的文件还是会一整片发出去。
 */
const CHUNK_SIZE = 8 * 1024 * 1024;
const CHUNK_THRESHOLD = 10 * 1024 * 1024;

async function uploadBig(file, meta) {
  const key = S.key;
  const ct = file.type || 'application/octet-stream';
  const initRes = await fetch('/api/upload/init', {
    method: 'POST',
    headers: { 'x-admin-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({ name: meta.fileName, type: ct, size: file.size })
  });
  const init = await initRes.json().catch(() => ({}));
  if (initRes.status === 401) { toast('密钥不对', true); openAuth(); }
  if (!init.ok) throw new Error(init.error || '初始化失败 (' + initRes.status + ')');

  const total = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
  const parts = [];
  for (let n = 1; n <= total; n++) {
    const start = (n - 1) * CHUNK_SIZE;
    const blob = file.slice(start, Math.min(start + CHUNK_SIZE, file.size));
    $('#upStatus').textContent = `上传 ${meta.title} ${n}/${total} 片`;
    const r = await fetch(`/api/upload/part?part=${n}&key=${encodeURIComponent(init.key)}&uploadId=${encodeURIComponent(init.uploadId)}`, {
      method: 'PUT',
      headers: { 'x-admin-key': key, 'content-type': 'application/octet-stream' },
      body: blob
    });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) throw new Error(j.error || `第 ${n} 片失败 (${r.status})`);
    parts.push({ partNumber: j.partNumber, etag: j.etag });
  }
  const doneRes = await fetch('/api/upload/complete', {
    method: 'POST',
    headers: { 'x-admin-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      key: init.key, uploadId: init.uploadId, id: init.id,
      name: meta.fileName, type: ct, size: file.size, parts, meta
    })
  });
  const done = await doneRes.json().catch(() => ({}));
  if (!done.ok) throw new Error(done.error || '合并失败 (' + doneRes.status + ')');
  return done.item || null;
}

function uploadOne(file, meta) {
  /* 超过 10MB 走分片：手机弱网下一次传完容易断，切片后每片独立，稳得多 */
  if (file.size > CHUNK_THRESHOLD) return uploadBig(file, meta);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', '/api/upload');
    xhr.setRequestHeader('x-admin-key', S.key);
    xhr.setRequestHeader('x-file-name', encodeURIComponent(meta.fileName));
    xhr.setRequestHeader('x-meta', encodeURIComponent(JSON.stringify(meta)));
    xhr.setRequestHeader('content-type', file.type || 'application/octet-stream');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) $('#upStatus').textContent = `上传 ${meta.title} ${Math.round(e.loaded / e.total * 100)}%`;
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        let item = null;
        try { item = JSON.parse(xhr.responseText).item || null; } catch (_) { }
        resolve(item);
      }
      else {
        let m = '上传失败'; try { m = JSON.parse(xhr.responseText).error || m; } catch (_) { }
        if (xhr.status === 401 || xhr.status === 403) { toast('密钥不对', true); openAuth(); }
        reject(new Error(m + ' (' + xhr.status + ')'));
      }
    };
    xhr.onerror = () => reject(new Error('网络错误'));
    xhr.send(file);
  });
}

/* ================= 图片缩略图 =================
 * 原图动不动好几 MB，详情预览等它下完太慢。上传图片时在浏览器里顺带压一张
 * 最长边 1280 的 JPEG（通常 100~300KB）传上去当缩略图，预览先看它秒开，
 * 点全屏先显示它、原图下完自动换上。老图片用侧栏「🖼 生成缩略图」批量补。
 * 原图本来就小（≤300KB）的不生成，预览直接看原图。 */
const THUMB_MAX = 1280;
const THUMB_SKIP_BYTES = 300 * 1024;

async function makeThumbBlob(src) {
  // src: File/Blob。解不出来（HEIC 等）或本来就小 → null，预览回退原图
  let bmp = null, revoke = null;
  try {
    if (window.createImageBitmap) {
      // from-image：按 EXIF 方向摆正，手机拍的照片缩略图才不会躺倒
      bmp = await createImageBitmap(src, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(src));
    } else {
      const u = URL.createObjectURL(src);
      revoke = () => URL.revokeObjectURL(u);
      bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; });
    }
    const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
    if (!w || !h) return null;
    const scale = Math.min(1, THUMB_MAX / Math.max(w, h));
    if (scale === 1 && src.size <= THUMB_SKIP_BYTES) return null;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w * scale));
    cv.height = Math.max(1, Math.round(h * scale));
    const cx = cv.getContext('2d');
    cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);   // PNG 透明底转 JPEG 先垫白
    cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.82));
  } catch { return null; }
  finally {
    if (bmp && bmp.close) { try { bmp.close(); } catch { } }
    if (revoke) revoke();
  }
}

async function sendThumb(id, blob) {
  if (!id || !blob) return false;
  try {
    const r = await fetch('/api/thumb/' + id, {
      method: 'PUT',
      headers: { 'x-admin-key': S.key, 'content-type': 'image/jpeg' },
      body: blob
    });
    return r.ok;
  } catch { return false; }
}

/* 老图片打开时顺手补缩略图：原图已经加载进浏览器了，直接从图片元素压一张
   传回去，不用重新下载原图，也不用批量跑一趟。常看的图很快都有缩略图，
   不看的不浪费流量。没存密钥的设备跳过（访客只看不补）；每张本次打开只试一次 */
const _thumbTried = new Set();
function lazyThumb(it, imgEl) {
  if (!it || it.thumb || !S.key || !imgEl) return;
  if ((it.size || 0) <= THUMB_SKIP_BYTES) return;
  if (_thumbTried.has(it.id)) return;
  _thumbTried.add(it.id);
  const gen = async () => {
    try {
      const w = imgEl.naturalWidth, h = imgEl.naturalHeight;
      if (!w || !h) return;
      const scale = Math.min(1, THUMB_MAX / Math.max(w, h));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w * scale));
      cv.height = Math.max(1, Math.round(h * scale));
      const cx = cv.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(imgEl, 0, 0, cv.width, cv.height);
      const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.82));
      if (blob && await sendThumb(it.id, blob)) it.thumb = true;
    } catch { }
  };
  if (imgEl.complete && imgEl.naturalWidth) gen();
  else imgEl.addEventListener('load', gen, { once: true });
}

/* ================= 大文件并行下载 =================
 * 单条连接跨境下载跑不满带宽（延迟高、丢包，一条连接的速度有上限）。
 * 大文件切成 4MB 一段、6 段同时下再拼起来，通常快好几倍。
 * 5MB 以下普通下载就够快；超过 300MB 怕手机内存不够，也走普通下载。
 * 下载中按钮显示进度和速度，再点一次取消；失败自动回退普通下载。 */
const PDL_MIN = 5 * 1024 * 1024;
const PDL_MAX = 300 * 1024 * 1024;
const PDL_SEG = 4 * 1024 * 1024;
const PDL_CONC = 6;
let _pdl = null;   // { id, abort } 同一时间只下一个

async function parallelDownload(id, name, size, btn) {
  if (_pdl) {
    if (_pdl.id === id) _pdl.abort.abort();
    else toast('已有一个文件在下载，先等它下完', true);
    return;
  }
  const abort = new AbortController();
  _pdl = { id, abort };
  const oldText = btn ? btn.textContent : '';
  const segs = Math.ceil(size / PDL_SEG);
  const parts = new Array(segs);
  let next = 0, doneBytes = 0, lastShow = 0;
  const t0 = Date.now();
  const show = () => {
    if (!btn) return;
    const now = Date.now();
    if (now - lastShow < 250 && doneBytes < size) return;
    lastShow = now;
    const pct = Math.min(100, Math.floor(doneBytes / size * 100));
    const spd = doneBytes / Math.max(1, now - t0) * 1000;
    btn.textContent = `下载中 ${pct}% · ${fmtSize(spd)}/s（点取消）`;
  };
  show();
  async function worker() {
    while (next < segs) {
      const i = next++;
      const start = i * PDL_SEG;
      const end = Math.min(size, start + PDL_SEG) - 1;
      let lastErr = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        let got = 0;
        try {
          const r = await fetch('/api/file/' + id, { headers: { range: `bytes=${start}-${end}` }, signal: abort.signal });
          if (r.status !== 206 || !r.body) throw new Error('服务器不支持分段 (' + r.status + ')');
          const reader = r.body.getReader();
          const chunks = [];
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            got += value.byteLength;
            doneBytes += value.byteLength;
            show();
          }
          if (got !== end - start + 1) throw new Error('分段大小不对');
          parts[i] = chunks;
          lastErr = null;
          break;
        } catch (e) {
          doneBytes -= got;   // 这段没下完，进度退回去重试
          if (abort.signal.aborted) throw e;
          lastErr = e;
          await new Promise(res => setTimeout(res, 600 * (attempt + 1)));
        }
      }
      if (lastErr) throw lastErr;
    }
  }
  try {
    await Promise.all(Array.from({ length: Math.min(PDL_CONC, segs) }, worker));
    const blob = new Blob(parts.flat(), { type: 'application/octet-stream' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = name || 'file';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    toast('下载完成：' + (name || ''));
  } catch (e) {
    if (abort.signal.aborted) toast('已取消下载');
    else {
      toast('并行下载失败，改走普通下载', true);
      const a = document.createElement('a');
      a.href = '/api/file/' + id + '?dl=1';
      a.download = name || '';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  } finally {
    _pdl = null;
    if (btn) btn.textContent = oldText;
  }
}

/* 下载按钮统一入口：带 data-pdl 的链接，大文件走并行，小文件走普通下载 */
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[data-pdl]');
  if (!a) return;
  const size = Number(a.dataset.pdlSize) || 0;
  if (size < PDL_MIN || size > PDL_MAX) return;
  e.preventDefault();
  parallelDownload(a.dataset.pdl, a.dataset.pdlName || '', size, a);
});

/* ================= 密钥 ================= */
function openAuth() { $('#mAuth').hidden = false; $('#authInput').value = S.key; }
$('#btnAuth').onclick = openAuth;
if (S.key) fetch('/api/verify', { headers: { 'x-admin-key': S.key } }).catch(() => {});
$('#btnSaveAuth').onclick = async () => {
  const v = $('#authInput').value.trim();
  if (!v) return;
  const r = await fetch('/api/verify', { headers: { 'x-admin-key': v } });
  if (r.ok) {
    S.key = v; localStorage.setItem('rh_key', v);
    $('#authStatus').textContent = '已保存';
    toast('密钥已保存');
    setTimeout(() => { $('#mAuth').hidden = true; $('#authStatus').textContent = ''; }, 600);
  } else { $('#authStatus').textContent = '密钥不对'; }
};

/* ================= 故障码速查 =================
 * 数据在独立文件 codes.js（/codes.js），点开速查时才加载。
 */
const CT = { tab: 'spn', sys: '', q: '', max: 200 };
let CODE_DB = null, CODE_DB_P = null;

function loadOne(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => res(true);
    s.onerror = () => rej(new Error(src));
    document.head.appendChild(s);
  });
}

function loadCodeDb() {
  if (CODE_DB) return Promise.resolve(CODE_DB);
  if (CODE_DB_P) return CODE_DB_P;
  CODE_DB_P = loadOne('/codes.js')
    .then(() => loadOne('/fc-codes.js').catch(() => null))
    .then(() => loadOne('/bosch-codes.js').catch(() => null))
    .then(() => loadOne('/yuchai-codes.js').catch(() => null))
    .then(() => {
      if (typeof SPN_CODES === 'undefined') {
        CODE_DB_P = null; throw new Error('数据格式不对');
      }
      CODE_DB = {
        groups: CODE_GROUPS, systems: CODE_SYSTEMS, spn: SPN_CODES,
        fc: typeof FC_CODES === 'undefined' ? [] : FC_CODES,
        fcparts: typeof FC_PARTS === 'undefined' ? [] : FC_PARTS,
        bosch: typeof BOSCH_CODES === 'undefined' ? [] : BOSCH_CODES,
        boschparts: typeof BOSCH_PARTS === 'undefined' ? [] : BOSCH_PARTS,
        yuchai: typeof YUCHAI_CODES === 'undefined' ? [] : YUCHAI_CODES
      };
      fillSysPicker();
      return CODE_DB;
    })
    .catch((e) => { CODE_DB_P = null; throw e; });
  return CODE_DB_P;
}

function fillSysPicker() {
  if (!CODE_DB) return false;
  PICKERS.codeSys.list = CODE_DB.systems.map((x, i) => ({ v: String(i), label: x[1] + ' · ' + x[0] }));
  const p = $('#codeSys').closest('.picker');
  if (p && p._sync) p._sync();
  return true;
}

function fcRow(c) {
  const fc = c[0], spn = c[1], fmi = c[2], desc = c[3], part = c[4], rows = c[5] || [], rel = c[6] || [], note = c[7] || '';
  const stepHtml = rows.map((r) => `<li>
      <i>${esc(r[0] || '检查')}</i>
      <p>${esc(r[1] || '')}</p>
      ${r[2] ? `<p class="fcstd">检查标准：${esc(r[2])}</p>` : ''}
    </li>`).join('');
  const det = rows.length
    ? `<details class="codedet"><summary>🛠 诊断步骤（${rows.length} 步）</summary><ol class="fcsteps">${stepHtml}</ol></details>`
    : '';
  const relHtml = rel.length
    ? `<p class="fcrel">关联码：${rel.map(n => `<button type="button" class="fclink" data-fc="FC${n}">FC${n}</button>`).join(' ')}</p>`
    : '';
  const noteHtml = note ? `<p class="fcpending">${esc(note)}</p>` : '';
  const tag = part ? `<i class="fcpart">${esc(part)}</i>` : '<i class="fcpart">国六后处理</i>';
  return `<div class="coderow spn fc">
    <div class="codekey"><b>${esc(fc)}</b>${spn ? `<span>SPN ${spn} · FMI ${fmi}</span>` : ''}</div>
    <div class="codebody"><b>${esc(desc)}</b>
      <p class="codemeta2">${tag}</p>
      ${det}${relHtml}${noteHtml}
    </div></div>`;
}

/* 解放 BOSCH 国六：Pcode + FTB 合起来才是完整故障码 */
function boschRow(c) {
  const pc = c[0], ftb = c[1], spn = c[2], fmi = c[3], dtcb = c[4], desc = c[5], part = c[6];
  const full = pc ? (ftb ? pc + '-' + ftb : pc) : (ftb ? 'FTB ' + ftb : '—');
  const meta = [];
  if (spn) meta.push('SPN ' + spn);
  if (fmi) meta.push('FMI ' + fmi);
  if (dtcb) meta.push('闪码 ' + dtcb);
  return `<div class="coderow spn">
    <div class="codekey"><b>${esc(full)}</b>${meta.length ? `<span>${esc(meta.join(' · '))}</span>` : ''}</div>
    <div class="codebody"><b>${esc(desc)}</b>
      <p class="codemeta2"><i class="fcpart">${esc(part)}</i></p>
    </div></div>`;
}

/* 玉柴轨压闭环：P 码 + 模式 + 产生原因 + 检查方法 */
function yuchaiRow(c) {
  return `<div class="coderow spn fc">
    <div class="codekey"><b>${esc(c[0])}</b><span>闭环模式 ${c[1]}</span></div>
    <div class="codebody"><b>${esc(c[2])}</b>
      <p class="codemeta2"><i class="fcpart">玉柴轨压闭环</i></p>
      <details class="codedet"><summary>❓ 产生原因</summary><p>${esc(c[3])}</p></details>
      <details class="codedet"><summary>🔧 检查方法</summary><p>${esc(c[4])}</p></details>
    </div></div>`;
}

function renderCodes() {
  const box = $('#codeList'), meta = $('#codeMeta');
  if (!CODE_DB) {
    box.innerHTML = '<div class="hint" style="padding:26px;text-align:center">正在加载故障码库…</div>';
    meta.textContent = '';
    return;
  }
  const q = ($('#codeQ').value || '').trim().toLowerCase();
  CT.sys = $('#codeSys').value || '';

  if (CT.tab === 'cummins') {
    const list = CODE_DB.fc || [];
    const words = q ? q.split(/\s+/).filter(Boolean) : [];
    const hits = list.filter(c => {
      if (CT.sys && c[4] !== CT.sys) return false;
      if (!q) return true;
      const h = (c[0] + ' ' + (c[1] || '') + ' ' + (c[2] || '') + ' ' + (c[3] || '') + ' ' + (c[4] || '')).toLowerCase();
      return words.every(w => h.indexOf(w) >= 0);
    });
    meta.textContent = list.length
      ? `康明斯国六 FC 码　匹配 ${hits.length} / ${list.length} 条`
      : 'FC 资料库没加载出来，关掉重试一次';
    box.innerHTML = hits.length
      ? hits.slice(0, CT.max).map(fcRow).join('')
      : (/^\d{1,7}$/.test(q) ? '没找到这条 FC 码，试试带 FC 前缀，或换部件名（尿素泵 / NOx / EGTS）' : '匹配 0 条，换个码或关键词试试');
    return;
  }

  if (CT.tab === 'yuchai') {
    const list = CODE_DB.yuchai || [];
    const words = q ? q.split(/\s+/).filter(Boolean) : [];
    const hits = list.filter(c => {
      if (!q) return true;
      const h = (c[0] + ' 模式' + c[1] + ' ' + c[2] + ' ' + c[3] + ' ' + c[4]).toLowerCase();
      return words.every(w => h.indexOf(w) >= 0);
    });
    meta.textContent = list.length
      ? `玉柴轨压闭环控制模式　匹配 ${hits.length} / ${list.length} 条`
      : '玉柴轨压资料没加载出来，关掉重试一次';
    box.innerHTML = hits.length
      ? hits.map(yuchaiRow).join('')
      : '<div class="hint" style="padding:20px;text-align:center">没找到，换个 P 码（如 P1011）或关键词（轨压 / 计量阀 / 喷油器）试试</div>';
    return;
  }

  if (CT.tab === 'bosch') {
    const all = CODE_DB.bosch || [];
    const pool = CT.sys ? all.filter(c => c[6] === CT.sys) : all;
    const uq = q ? q.toUpperCase().replace(/[\s\-]+/g, '') : '';
    let hits = pool, tip = '';
    const mc = q ? /^([PBCU][0-9A-F]{4})([0-9A-F]{1,2})?$/.exec(uq) : null;
    if (!q) {
      hits = pool;
    } else if (mc) {
      hits = pool.filter(c => c[0] === mc[1] && (!mc[2] || c[1] === mc[2]));
      if (!hits.length && mc[2]) {
        const same = pool.filter(c => c[0] === mc[1]);
        if (same.length) {
          hits = same;
          tip = mc[1] + '-' + mc[2] + ' 这条表里没有，下面是 ' + mc[1] + ' 下的 ' + same.length + ' 条';
        }
      }
      if (!hits.length) tip = '这张表里没这个 P 码，试试只输四位码（如 P0403），或换成关键词（EGR / 尿素 / 增压）';
    } else if (/^\d{1,6}$/.test(q)) {
      const n = +q;
      hits = pool.filter(c => c[4] === n);                                    // 闪码精确
      if (!hits.length) hits = pool.filter(c => c[2] === n);                  // SPN 精确
      if (!hits.length) hits = pool.filter(c => String(c[2]).indexOf(q) === 0 || String(c[4]).indexOf(q) === 0);
      if (!hits.length) tip = '这里按仪表闪码或 SPN 找（闪码如 354，SPN 如 1761），也可以直接搜关键词';
    } else {
      const words = q.split(/\s+/).filter(Boolean);
      hits = pool.filter(c => {
        const h = (c[0] + ' ' + c[1] + ' ' + (c[2] || '') + ' ' + (c[3] || '') + ' ' + (c[4] || '') + ' ' + c[5] + ' ' + c[6]).toLowerCase();
        return words.every(w => h.indexOf(w) >= 0);
      });
    }
    meta.textContent = all.length
      ? '解放 BOSCH 国六　匹配 ' + hits.length + ' / ' + all.length + ' 条'
      : '解放故障码库没加载出来，关掉重试一次';
    box.innerHTML = (tip ? '<div class="hint" style="padding:10px 14px">' + esc(tip) + '</div>' : '') + (hits.length
      ? hits.slice(0, CT.max).map(boschRow).join('')
        + (hits.length > CT.max ? '<div class="hint" style="padding:12px;text-align:center">还有 ' + (hits.length - CT.max) + ' 条没显示，加个关键词缩小范围</div>' : '')
      : '<div class="hint" style="padding:20px;text-align:center">没找到，换个 P 码、闪码或关键词试试</div>');
    return;
  }

  const words = q ? q.split(/\s+/).filter(Boolean) : [];
  const numOnly = /^\d{1,7}$/.test(q);
  const hayOf = (c) => {
    const sys = (CODE_DB.systems[c[4]] || ['', ''])[0];
    return (c[0] + ' ' + c[1] + ' ' + (c[2] || '') + ' ' + (c[5] || '') + ' ' + sys + ' ' + (c[6] || '') + ' ' + (c[7] || '')).toLowerCase();
  };
  const collect = (test) => {
    const got = []; let n = 0;
    for (let i = 0; i < CODE_DB.spn.length; i++) {
      const c = CODE_DB.spn[i];
      if (CT.sys !== '' && c[4] !== +CT.sys) continue;
      if (!test(c)) continue;
      n++;
      if (got.length < CT.max) got.push(c);
    }
    return { got, n };
  };
  let res;
  if (!q) res = collect(() => true);
  else if (numOnly) {
    res = collect(c => String(c[0]).indexOf(q) === 0);
    if (!res.n) res = collect(c => hayOf(c).indexOf(q) >= 0);   // SPN 前缀没中，回退全文
  } else {
    res = collect(c => { const h = hayOf(c); return words.every(w => h.indexOf(w) >= 0); });
  }
  const out = res.got, total = res.n;

  meta.textContent = total
    ? `商用车 SPN/FMI　匹配 ${total} 条${total > CT.max ? `，显示前 ${CT.max} 条，加关键词或选系统缩小范围` : ''}`
    : '匹配 0 条，换个 SPN 编号或关键词试试';

  const fcQ = /^(?:fc)?(\d{1,6})$/i.exec(q);
  const fcHits = (q && fcQ)
    ? (CODE_DB.fc || []).filter(c => c[0].toLowerCase() === 'fc' + fcQ[1])
    : [];

  box.innerHTML = fcHits.map(fcRow).join('') + (out.length ? out.map(c => {
    const sys = (CODE_DB.systems[c[4]] || ['', ''])[0];
    const lv = c[3] ? `<i class="lv lv${c[3]}">${c[3]} 级</i>` : '';
    const det = [];
    if (c[6]) det.push(`<details class="codedet"><summary>🔧 维修建议</summary><p>${esc(c[6])}</p></details>`);
    if (c[7]) det.push(`<details class="codedet"><summary>❓ 可能原因</summary><p>${esc(c[7])}</p></details>`);
    if (c[8]) det.push(`<details class="codedet"><summary>EN</summary><p>${esc(c[8])}</p></details>`);
    return `<div class="coderow spn">
      <div class="codekey"><b>${c[0]}</b><span>FMI ${c[1]}</span></div>
      <div class="codebody"><b>${esc(c[2])}</b>
        <p class="codemeta2">${esc(sys)}${lv}</p>
        ${det.join('')}
      </div></div>`;
  }).join('') : (fcHits.length ? '' : '<div class="hint" style="padding:20px;text-align:center">没找到，换个 SPN、关键词或系统</div>'));
}

function paintCodeTabs() {
  $$('.ctab').forEach(b => b.classList.toggle('on', b.dataset.ctab === CT.tab));
  const cum = CT.tab === 'cummins';
  const bos = CT.tab === 'bosch';
  const yc = CT.tab === 'yuchai';
  $('#codeQ').placeholder = cum ? '输入 FC 码或关键词，如 FC1668 / 尿素泵 / NOx'
    : bos ? '输入 P 码 / 闪码 / 关键词，如 P0403-12 / 354 / EGR'
    : yc ? '输入 P 码 / 模式 / 关键词，如 P1011 / 模式3 / 计量阀'
    : '输入 SPN / 关键词，如 1761 / 尿素 / DPF / 增压';
  const wrap = $('#codeSys').closest('.picker');
  if (wrap) wrap.style.display = yc ? 'none' : '';
  if (CODE_DB) {
    PICKERS.codeSys.ph = cum ? '全部部件' : '全部系统';
    if (bos) PICKERS.codeSys.ph = '全部系统';
    PICKERS.codeSys.list = cum
        ? (CODE_DB.fcparts.length ? CODE_DB.fcparts : ['尿素泵', '尿素喷嘴', 'UQS', 'NOx', 'EGTS', '压差传感器']).map(p => ({ v: p, label: p }))
        : bos
          ? (CODE_DB.boschparts.length ? CODE_DB.boschparts : ['后处理 SCR', 'EGR 系统', '燃油系统', 'CAN 通讯']).map(p => ({ v: p, label: p }))
          : CODE_DB.systems.map((x, i) => ({ v: String(i), label: x[1] + ' · ' + x[0] }));
    $('#codeSys').value = ''; CT.sys = '';
    if (wrap && wrap._sync) wrap._sync();
  }
  renderCodes();
}

$('#sideCodes').onclick = () => {
  $('#btnCodes').click();
  if (innerWidth <= 860) $('#sidebar').classList.remove('open');
};

$('#btnCodes').onclick = () => {
  $('#mCodes').hidden = false;
  paintCodeTabs();
  loadCodeDb().then(renderCodes).catch(() => {
    $('#codeList').innerHTML = '<div class="hint" style="padding:26px;text-align:center">故障码库没加载出来，关掉重试一次</div>';
  });
};
$$('.ctab').forEach(b => b.onclick = () => { CT.tab = b.dataset.ctab; CT.sys = ''; $('#codeQ').value = ''; $('#codeSys').value = ''; paintCodeTabs(); });
$('#codeList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-fc]');
  if (!b) return;
  CT.tab = 'cummins';
  $('#codeQ').value = b.dataset.fc;
  paintCodeTabs();
});
let _ct = null;
$('#codeQ').oninput = () => { clearTimeout(_ct); _ct = setTimeout(renderCodes, 160); };
$('#codeSys').onchange = renderCodes;


/* ================= 康明斯标定下载 =================
 * 查询走本站 /api/cal/search（Worker 中转康明斯网关，避免浏览器跨域）；
 * 下载直接链到康明斯网关：path 用查询返回的 filePath + '/' + fileName 拼，
 * 浏览器直接从网关下载 .bil 文件。
 */
const CAL_DL = 'https://mspdatagateway.service.cummins.com.cn/api/intelect/download';
function calDownloadUrl(filePath, fileName) {
  const p = String(filePath || '').replace(/\/+$/, '');
  return CAL_DL + '?path=' + encodeURIComponent(p + '/' + fileName);
}

$('#sideCal').onclick = () => {
  $('#btnCal').click();
  if (innerWidth <= 860) $('#sidebar').classList.remove('open');
};
$('#btnCal').onclick = () => {
  $('#mCal').hidden = false;
  setTimeout(() => $('#calCode').focus(), 60);
};
async function doCalSearch() {
  const code = $('#calCode').value.trim().toUpperCase();
  if (!code) {
    $('#calResult').innerHTML = '<div class="hint" style="padding:12px 0">先输入 ECM Code，如 IU10015</div>';
    return;
  }
  const btn = $('#btnCalSearch');
  btn.disabled = true;
  $('#calResult').innerHTML = '<div class="hint" style="padding:12px 0">正在问康明斯那边…（那边有时比较慢，多等几秒）</div>';
  try {
    const r = await fetch('/api/cal/search?ecmCode=' + encodeURIComponent(code));
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.error || '查询失败');
    const c = d.cal;
    if (!c.fileName || !c.filePath) throw new Error('这个标定号没有可下载的文件');
    const url = calDownloadUrl(c.filePath, c.fileName);
    $('#calResult').innerHTML = `
      <div class="mrow"><b>标定号</b><span>${esc(c.ecmCode)}</span></div>
      <div class="mrow"><b>文件名</b><span>${esc(c.fileName)}</span></div>
      <div class="mrow"><b>大小</b><span>${esc(c.fileSize ? c.fileSize + ' MB' : '—')}</span></div>
      <div class="mrow"><b>上传日期</b><span>${esc(c.uploadDate || '—')}</span></div>
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener">⬇ 下载标定文件</a>
        <button class="btn" id="btnCalCopy" type="button">复制下载链接</button>
      </div>
      <p class="hint" style="margin-top:10px">下载的是 .bil 标定文件，点下载后浏览器直接从康明斯网关取文件；如果没反应，可能是那边正忙，稍后再试。</p>`;
    $('#btnCalCopy').onclick = async () => {
      try { await navigator.clipboard.writeText(url); toast('下载链接已复制'); }
      catch { toast('复制失败，长按链接手动复制', true); }
    };
  } catch (e) {
    // 康明斯那边查不到（或连不上）→ 回退到本站之前上传的同标定文件
    const locals = findLocalCal(code);
    let html = `<div class="hint" style="padding:12px 0;color:#ff8ea0">${esc(e.message || '查询失败')}</div>`;
    if (locals.length) html += renderLocalCal(locals);
    else html += '<div class="hint" style="padding:4px 0">站里也没有这个标定号的上传文件。</div>';
    $('#calResult').innerHTML = html;
  } finally { btn.disabled = false; }
}
$('#btnCalSearch').onclick = doCalSearch;
$('#calCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doCalSearch(); } });

/* 本站上传的标定文件：按标定号找（calCode 优先，文件名 / 标题也认） */
function findLocalCal(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return [];
  return S.items.filter(i => {
    if ((i.calCode || '').toUpperCase() === c) return true;
    if (i.kind !== '康明斯标定') return false;
    return (i.fileName || '').replace(/\.[^.]+$/, '').toUpperCase() === c ||
      (i.title || '').toUpperCase() === c;
  });
}
function renderLocalCal(list) {
  return `<div style="margin-top:6px">
    <div class="hint" style="color:var(--warn);margin-bottom:8px">康明斯那边没查到，站里有之前上传的同标定文件：</div>` +
    list.map(it => `
      <div class="mrow"><b>${esc(it.calCode || '标定文件')}</b><span>${esc(it.fileName)} · ${esc(fmtSize(it.size))} · ${esc(fmtDate(it.createdAt))}</span></div>
      <div style="margin:8px 0 12px;display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn primary" href="/api/file/${esc(it.id)}?dl=1" data-pdl="${esc(it.id)}" data-pdl-name="${esc(it.fileName)}" data-pdl-size="${Number(it.size) || 0}">⬇ 下载这个文件</a>
        <button class="btn" type="button" data-local-detail="${esc(it.id)}">查看详情</button>
      </div>`).join('') + `</div>`;
}
$('#calResult').addEventListener('click', (e) => {
  const b = e.target.closest('[data-local-detail]');
  if (!b) return;
  openDetail(b.dataset.localDetail);
});


/* ================= 本站已上传的标定资料 =================
 * 首页不显示标定文件；要看、要管（下载 / 详情 / 删除）就点进这个窗口 */
function openCalList() {
  $('#mCalList').hidden = false;
  renderCalList();
}
function renderCalList() {
  const q = ($('#calListQ').value || '').trim().toUpperCase();
  const list = S.items.filter(i => isCalUpload(i)).filter(i => {
    if (!q) return true;
    return ((i.calCode || '') + ' ' + (i.fileName || '') + ' ' + (i.title || '')).toUpperCase().includes(q);
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  $('#calListMeta').textContent = list.length ? `共 ${list.length} 个标定文件` : '';
  $('#calList').innerHTML = list.length ? list.map(it => `
    <div class="coderow">
      <div class="codekey"><b>${esc(it.calCode || '—')}</b><span style="display:block;font-weight:400;color:var(--dim);font-size:11px">${esc(fmtSize(it.size))} · ${esc(fmtDate(it.createdAt))}</span></div>
      <div>
        <div style="font-size:13px;word-break:break-all">${esc(it.fileName)}</div>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn primary" href="/api/file/${esc(it.id)}?dl=1" data-pdl="${esc(it.id)}" data-pdl-name="${esc(it.fileName)}" data-pdl-size="${Number(it.size) || 0}">⬇ 下载</a>
          <button class="btn" type="button" data-cal-detail="${esc(it.id)}">详情</button>
        </div>
      </div>
    </div>`).join('') : '<div class="hint" style="padding:26px;text-align:center">还没上传过标定文件<br>在「上传资料」里选资料类型「康明斯标定」，或直接传 .bil / 标定压缩包</div>';
}
$('#sideCalList').onclick = () => {
  openCalList();
  if (innerWidth <= 860) $('#sidebar').classList.remove('open');
};
$('#btnCalList').onclick = openCalList;
$('#calListQ').oninput = () => renderCalList();
$('#calList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cal-detail]');
  if (!b) return;
  openDetail(b.dataset.calDetail);
});

/* ================= 保险盒定义资料 =================
 * 和标定一样：首页不显示；要看、要管（下载 / 详情 / 删除）就点进这个窗口 */
function openFuseList() {
  $('#mFuseList').hidden = false;
  renderFuseList();
}
function renderFuseList() {
  const q = ($('#fuseListQ').value || '').trim().toLowerCase();
  const list = S.items.filter(i => i.kind === '保险盒定义').filter(i => {
    if (!q) return true;
    // 和首页搜索一样：标题 / 品牌 / 车型 / 文件名都认，纯字母再去拼音首字母里找（如 jf → 解放）
    const hay = [i.title, i.brand, i.series, i.year, i.engine, i.engineModel, i.systemCat, i.system, i.systemModel, i.after, i.afterModel, i.kind, i.code, (i.tags || []).join(' '), i.note, i.fileName, (i.files || []).map(f => f.fileName).join(' ')].join(' ').toLowerCase();
    return q.split(/\s+/).every(w => fuzzyHas(hay, w) || (/^[a-z0-9]+$/.test(w) && pyOf(i).includes(w)));
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  $('#fuseListMeta').textContent = list.length ? `共 ${list.length} 份保险盒定义` : '';
  const box = $('#fuseList');
  // 显示方式和首页一样：同一套卡片（图标 / 标题 / 标签 / 大小 / 时间），点卡片进详情
  box.innerHTML = list.length ? list.map(cardHtml).join('') : '<div class="hint" style="padding:26px;text-align:center">还没有保险盒定义的资料<br>上传时资料类型选「保险盒定义」就会收进这里，首页不显示</div>';
  box.querySelectorAll('.card').forEach(c => c.onclick = () => openDetail(c.dataset.id));
}
$('#sideFuseList').onclick = () => {
  openFuseList();
  if (innerWidth <= 860) $('#sidebar').classList.remove('open');
};
$('#fuseListQ').oninput = () => renderFuseList();

/* ================= 合并资料 =================
 * 上传完发现几个文件是一份资料：在主条目的详情里点「合并」，勾选要并进来的条目；
 * 并入后它们从列表里消失，文件本身保留在主条目 files[] 里，主条目大小改成所有文件之和 */
let MG = { sel: new Set() };
function openMerge() {
  if (!S.cur) return;
  if (!S.key) { toast('合并要密钥，先录入'); openAuth(); return; }
  if (isCalUpload(S.cur)) { toast('标定资料不能合并', true); return; }
  MG.sel = new Set();
  $('#mgTitle').textContent = S.cur.title;
  $('#mgQ').value = '';
  $('#mMerge').hidden = false;
  renderMergeList();
}
function renderMergeList() {
  const q = ($('#mgQ').value || '').trim().toLowerCase();
  // 候选和主条目同组：首页的只能并首页的，保险盒的只能并保险盒的（并错组会把资料带出/带进首页）；
  // 标定永远不进候选（并进去会丢标定号匹配，查询备用就找不到了）
  const cands = S.items.filter(i => i.id !== S.cur.id && !isCalUpload(i) && isHiddenFromHome(i) === isHiddenFromHome(S.cur)).filter(i => {
    if (!q) return true;
    return ((i.title || '') + ' ' + (i.fileName || '') + ' ' + (i.kind || '')).toLowerCase().includes(q);
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  $('#mgMeta').textContent = cands.length ? `共 ${cands.length} 条可选（已选 ${MG.sel.size} 条）` : '';
  $('#mgList').innerHTML = cands.length ? cands.map(it => {
    const on = MG.sel.has(it.id);
    return `<div class="coderow mgrow${on ? ' on' : ''}" data-mg="${esc(it.id)}" style="cursor:pointer">
      <div class="codekey"><b>${on ? '☑' : '☐'} ${esc(it.kind || '—')}</b><span style="display:block;font-weight:400;color:var(--dim);font-size:11px">${esc(fmtSize(it.size))} · ${esc(fmtDate(it.createdAt))}</span></div>
      <div><div style="font-size:13px;word-break:break-all">${esc(it.title || it.fileName)}</div>
      <div style="font-size:11px;color:var(--dim);word-break:break-all">${esc(it.fileName || '')}</div></div>
    </div>`;
  }).join('') : '<div class="hint" style="padding:26px;text-align:center">没有可选的资料<br>先上传要合并的文件，再来这里勾选</div>';
  $('#mgDo').disabled = MG.sel.size === 0;
  $('#mgHint').textContent = MG.sel.size
    ? `已选 ${MG.sel.size} 条，合并后它们会从列表里消失，文件保留在《${S.cur.title}》里`
    : '并进来的资料会从列表里消失，文件本身保留在主条目里。';
}
$('#mgQ').oninput = () => renderMergeList();
$('#mgList').addEventListener('click', (e) => {
  const row = e.target.closest('[data-mg]');
  if (!row) return;
  const id = row.dataset.mg;
  if (MG.sel.has(id)) MG.sel.delete(id); else MG.sel.add(id);
  renderMergeList();
});
$('#dMerge').onclick = () => openMerge();
$('#mgDo').onclick = async () => {
  if (!S.cur || !MG.sel.size) return;
  const from = [...MG.sel];
  if (!confirm(`确定把选中的 ${from.length} 个资料并入《${S.cur.title}》？并入后它们会从列表里消失，文件还留在主条目里。`)) return;
  const btn = $('#mgDo');
  btn.disabled = true;
  try {
    const r = await fetch('/api/items/merge', {
      method: 'POST',
      headers: { 'x-admin-key': S.key, 'content-type': 'application/json' },
      body: JSON.stringify({ into: S.cur.id, from })
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { toast('密钥不对', true); openAuth(); return; }
    if (!r.ok || !d.ok) throw new Error(d.error || '合并失败');
    const updated = normalizeItem(d.item);
    const i = S.items.findIndex(x => x.id === updated.id);
    if (i >= 0) S.items[i] = updated;
    S.items = S.items.filter(x => !from.includes(x.id));
    S.cur = updated;
    $('#mMerge').hidden = true;
    $('#dTitle').textContent = updated.title;
    renderDetailMeta();
    renderDetailFiles();
    render();   // 被并入的条目没了，侧栏计数和列表要跟着变
    if (!$('#mFuseList').hidden) renderFuseList();   // 保险盒窗口开着时同步刷新
    toast(`已合并 ${d.merged} 个资料`);
  } catch (e) { toast(e.message, true); }
  finally { btn.disabled = false; }
};


/* ================= 事件绑定 ================= */
$('#q').oninput = (e) => { S.q = e.target.value; render(); };
document.addEventListener('keydown', (e) => {
  if (!$('#viewer').hidden) {
    if (e.key === 'Escape') { closeViewer(); return; }
    if (e.key === 'ArrowLeft' && VW.idx > 0) { VW.idx--; paintViewer(); return; }
    if (e.key === 'ArrowRight' && VW.idx < VW.list.length - 1) { VW.idx++; paintViewer(); return; }
  }
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); $('#q').focus(); }
  if (e.key === 'Escape') {
    if (!$('#pk').hidden) { closePicker(); return; }
    if (!$('#mDetail').hidden) { closeDetail(); return; }
    $$('.modal').forEach(m => m.hidden = true);
  }
});
$('#dFull').onclick = () => openViewer(S.cur);
/* 手机端宫格 / 底部导航：都走现有的筛选与弹窗，不另开一套逻辑 */

/* ============ 一级/二级页面导航：浏览器前进/后退（手机虚拟键、滑动返回）逐级跳转 ============
 * 首页=一级，分类页/列表=二级，资料详情=三级。每次进下一级 pushState 存快照，
 * 按后退键 popstate 按快照恢复上一级，而不是直接退出网站。 */
let _navRestoring = false;
let _ecuLevel = null;
function navSnap(extra) {
  return Object.assign({
    nav: S.nav, q: S.q, showAll: !!S.showAll,
    brand: S.brand, model: S.model, engine: S.engine, engineModel: S.engineModel,
    systemCat: S.systemCat, system: S.system, systemModel: S.systemModel,
    after: S.after, afterModel: S.afterModel, kind: S.kind,
    cats: !$('#mCats').hidden, ecu: ($('#mEcu') && !$('#mEcu').hidden) ? _ecuLevel : null, detail: null
  }, extra || {});
}
function navPush(extra) {
  if (_navRestoring) return;
  const snap = navSnap(extra);
  const cur = history.state && history.state.rh;
  if (cur && JSON.stringify(cur) === JSON.stringify(snap)) return;
  history.pushState({ rh: snap }, '', location.pathname);
}
window.addEventListener('popstate', (e) => {
  const snap = e.state && e.state.rh;
  if (!snap) return;
  _navRestoring = true;
  try {
    S.nav = snap.nav || 'all'; S.q = snap.q || ''; S.showAll = !!snap.showAll;
    ['brand','model','engine','engineModel','systemCat','system','systemModel','after','afterModel','kind'].forEach(k => { S[k] = snap[k] || null; });
    const qEl = $('#q'); if (qEl) qEl.value = S.q;
    render();
    if (snap.cats) openCats(); else $('#mCats').hidden = true;
    if (snap.ecu) openEcu(snap.ecu); else $('#mEcu').hidden = true;
    if (snap.detail) openDetail(snap.detail);
    else if (!$('#mDetail').hidden) closeDetail();
    window.scrollTo(0, 0);
  } finally { _navRestoring = false; }
});
history.replaceState({ rh: navSnap() }, '', location.pathname);

function mhGo(act) {
  const clear = () => { S.showAll = false; S.nav = 'all'; S.q = ''; $('#q').value = ''; S.brand = S.model = S.engine = S.engineModel = S.systemCat = S.system = S.systemModel = S.after = S.afterModel = S.kind = null; };
  if (act === 'codes') { $('#btnCodes').click(); return; }
  if (act === 'cal') { $('#btnCal').click(); return; }
  if (act === 'fuse') { openFuseList(); return; }
  if (act === 'upload') { $('#btnUpload').click(); return; }
  if (act === 'ocr') { $('#btnOcrTitle').click(); return; }
  if (act === 'cats') { openCats(); return; }
  if (act === 'ecu') { openEcu(); return; }
  if (act === 'recent') { clear(); S.nav = 'recent'; render(); window.scrollTo(0, 0); navPush(); return; }
  if (act === 'all') { openLevel('all'); return; }
  if (act.startsWith('kind:')) { openLevel(act); return; }
  if (act.startsWith('brand:')) { openLevel(act); return; }
  if (act.startsWith('engine:')) { openLevel(act); return; }
  if (act.startsWith('after:')) { openLevel(act); return; }
  if (act.startsWith('syscat:')) { openLevel(act.slice(7) === '后处理 SCR' ? 'after' : act); return; }
  clear();
  if (act.startsWith('list:')) { new URLSearchParams(act.slice(5)).forEach((v, k) => { S[k] = v; }); if (!Object.keys(S).some(k => S[k] && ['brand','kind','systemCat','after','engine'].includes(k))) S.showAll = true; }
  else if (act.startsWith('sysmodel:')) { const [sys, mod] = act.slice(9).split('|'); S.systemCat = '发动机 ECU'; S.system = sys; S.systemModel = mod; }
  render(); window.scrollTo(0, 0); navPush();
}
/* 全部分类：单独一页（品牌商标宫格 + 各分类分区），不弹侧栏 */
const MC_LOGOS = { '东风柳汽': '0.00% 25.00%', '东风商用车': '33.33% 25.00%', '中国重汽': '66.67% 25.00%', '庆铃': '100.00% 25.00%', '东风股份': '0.00% 33.33%', '江淮JAC': '33.33% 33.33%', '福田戴姆勒': '66.67% 33.33%', '江铃JMC': '100.00% 33.33%', '一汽解放': '0.00% 41.67%', '陕汽': '33.33% 41.67%', '整车原理图': '0.00% 50.00%', '驾驶室原理图': '33.33% 50.00%', '案例笔记': '66.67% 50.00%', '底盘原理图': '100.00% 50.00%', '发动机原理图': '0.00% 58.33%', 'SCR原理图': '33.33% 58.33%', 'SCR 原理图': '33.33% 58.33%', '发动机 ECU': '66.67% 58.33%', '车身 BCM': '100.00% 58.33%', '其他': '0.00% 66.67%', '仪表 / 防盗': '33.33% 66.67%', '空调 HVAC': '66.67% 66.67%', '网关 / CAN': '100.00% 66.67%', '变速箱 TCU': '0.00% 75.00%', 'ABS / ESP': '33.33% 75.00%', 'ADAS 驾驶辅助': '66.67% 75.00%', '后处理 SCR': '33.33% 58.33%', '康明斯': '100.00% 75.00%', '玉柴': '0.00% 83.33%', '潍柴': '33.33% 83.33%', '重汽曼': '66.67% 83.33%', '东风': '100.00% 83.33%', '五十铃': '100.00% 25.00%', '博世': '33.33% 91.67%', '玉柴三立': '66.67% 91.67%', '康明斯 ACM': '100.00% 91.67%' };
function openCats() {
  const vis = S.items.filter(i => !isHiddenFromHome(i));
  const count = (key) => { const m = new Map(); vis.forEach(i => { const v = i[key]; if (v) m.set(v, (m.get(v) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const tile = (act, name, n, logo) => `<button type="button" class="mc-tile" data-mc="${esc(act)}">${logo ? `<i class="mhimg" style="background-position:${logo}"></i>` : `<i class="mc-txt">${esc(name.slice(0, 2))}</i>`}<span>${esc(name)}</span><em>${n} 份</em></button>`;
  const sec = (title, rows) => rows.length ? `<div class="mc-sec"><h3>${title}</h3><div class="mc-grid">${rows.join('')}</div></div>` : '';
  $('#mcBody').innerHTML =
    sec('柴油车型 · 品牌', count('brand').map(([v, n]) => tile('brand:' + v, v, n, MC_LOGOS[v]))) +
    sec('资料类型', [tile('ecu', 'ECU资料', vis.filter(i => i.systemCat === '发动机 ECU').length, MC_LOGOS['发动机 ECU'])].concat(count('kind').map(([v, n]) => tile('kind:' + v, v, n, MC_LOGOS[v])))) +
    sec('电控系统', count('systemCat').map(([v, n]) => tile('syscat:' + v, v, n, MC_LOGOS[v]))) +
    sec('发动机品牌', count('engine').map(([v, n]) => tile('engine:' + v, v, n, MC_LOGOS[v]))) +
    sec('后处理供应商', count('after').map(([v, n]) => tile('after:' + v, v, n, MC_LOGOS[v])));
  $$('#mcBody [data-mc]').forEach(b => b.onclick = () => { $('#mCats').hidden = true; mhGo(b.dataset.mc); });
  $('#mCats').hidden = false;
  $('#mcBody').scrollTop = 0;
  navPush();
}


/* 通用逐级页：每个入口先到二级分类页，再到资料列表（复用 ECU 页容器） */
function openLevel(spec) {
  _ecuLevel = 'L:' + spec;
  const vis = S.items.filter(i => !isHiddenFromHome(i));
  const countBy = (rows, key) => { const m = new Map(); rows.forEach(i => { const v = i[key]; if (v) m.set(v, (m.get(v) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const tile = (act, name, n, logo) => `<button type="button" class="mc-tile" data-lv="${esc(act)}">${logo ? `<i class="mhimg" style="background-position:${logo}"></i>` : `<i class="mc-txt">${esc(name.slice(0, 2))}</i>`}<span>${esc(name)}</span><em>${n} 份</em></button>`;
  const sec = (title, rows) => rows.length ? `<div class="mc-sec"><h3>${title}</h3><div class="mc-grid">${rows.join('')}</div></div>` : '';
  const listAct = (obj) => 'list:' + new URLSearchParams(obj).toString();
  let title = '', crumb = '', body = '';
  if (spec === 'all') {
    title = '全部资料'; crumb = '全部资料';
    body = sec('资料类型', [tile('ecu', 'ECU资料', vis.filter(i => i.systemCat === '发动机 ECU').length, MC_LOGOS['发动机 ECU'])].concat(countBy(vis, 'kind').map(([v, n]) => tile('kind:' + v, v, n, MC_LOGOS[v]))))
      + sec('柴油车型 · 品牌', countBy(vis, 'brand').map(([v, n]) => tile('brand:' + v, v, n, MC_LOGOS[v])))
      + sec('电控系统', countBy(vis, 'systemCat').map(([v, n]) => tile('syscat:' + v, v, n, MC_LOGOS[v])));
  } else if (spec.startsWith('kind:')) {
    const kind = spec.slice(5); const rows = vis.filter(i => i.kind === kind);
    title = kind; crumb = kind;
    body = `<div class="ecu-h">请选择品牌</div>` + sec('', [tile(listAct({ kind }), '全部' + kind, rows.length, MC_LOGOS[kind])].concat(countBy(rows, 'brand').map(([v, n]) => tile(listAct({ kind, brand: v }), v, n, MC_LOGOS[v]))))
      + sec('按电控系统', countBy(rows, 'systemCat').map(([v, n]) => tile(listAct({ kind, systemCat: v }), v, n, MC_LOGOS[v])));
  } else if (spec.startsWith('brand:')) {
    const brand = spec.slice(6); const rows = vis.filter(i => i.brand === brand);
    title = brand; crumb = brand;
    body = `<div class="ecu-h">请选择资料类型</div>` + sec('', [tile(listAct({ brand }), '全部资料', rows.length, MC_LOGOS[brand])].concat(countBy(rows, 'kind').map(([v, n]) => tile(listAct({ brand, kind: v }), v, n, MC_LOGOS[v]))))
      + sec('按车型', [...rows.reduce((m, i) => { const v = modelOf(i.brand, i.series); if (v) m.set(v, (m.get(v) || 0) + 1); return m; }, new Map()).entries()].sort((a, b) => b[1] - a[1]).map(([v, n]) => tile(listAct({ brand, model: v }), v, n, MC_LOGOS[brand])));
  } else if (spec === 'after') {
    title = '后处理'; crumb = '后处理';
    body = `<div class="ecu-h">请选择供应商</div>` + sec('', countBy(vis, 'after').map(([v, n]) => tile('after:' + v, v, n, MC_LOGOS[v])));
  } else if (spec.startsWith('after:')) {
    const after = spec.slice(6); const rows = vis.filter(i => i.after === after);
    if (!rows.some(i => i.afterModel)) { $('#mEcu').hidden = true; mhGo('list:after=' + encodeURIComponent(after)); return; }
    title = after; crumb = '后处理 > ' + after;
    body = `<div class="ecu-h">请选择型号</div>` + sec('', [tile(listAct({ after }), '全部型号', rows.length, MC_LOGOS[after])].concat(countBy(rows, 'afterModel').map(([v, n]) => tile(listAct({ after, afterModel: v }), v, n, MC_LOGOS[after]))));
  } else if (spec.startsWith('syscat:')) {
    const cat = spec.slice(7); const rows = vis.filter(i => i.systemCat === cat);
    title = cat; crumb = cat;
    body = `<div class="ecu-h">请选择系统</div>` + sec('', [tile(listAct({ systemCat: cat }), '全部' + cat, rows.length, MC_LOGOS[cat])].concat(countBy(rows, 'system').map(([v, n]) => tile(listAct({ systemCat: cat, system: v }), v, n, MC_LOGOS[cat]))));
  } else if (spec.startsWith('engine:')) {
    const engine = spec.slice(7); const rows = vis.filter(i => i.engine === engine);
    if (!rows.some(i => i.engineModel)) { $('#mEcu').hidden = true; mhGo('list:engine=' + encodeURIComponent(engine)); return; }
    title = engine; crumb = engine;
    body = `<div class="ecu-h">请选择机型</div>` + sec('', [tile(listAct({ engine }), '全部资料', rows.length, MC_LOGOS[engine])].concat(countBy(rows, 'engineModel').map(([v, n]) => tile(listAct({ engine, engineModel: v }), v, n, MC_LOGOS[engine]))));
  }
  $('#ecuTitle').textContent = title;
  $('#ecuBody').innerHTML = `<div class="ecu-crumb">${esc(crumb)}</div>` + body;
  $$('#ecuBody [data-lv]').forEach(b => b.onclick = () => {
    const act = b.dataset.lv;
    if (act.startsWith('list:')) { $('#mEcu').hidden = true; mhGo(act); }
    else if (act === 'ecu') openEcu();
    else openLevel(act);
  });
  $('#mEcu').hidden = false;
  $('#ecuBody').scrollTop = 0;
  navPush();
}

/* ECU资料：品牌页 → 型号页 → 该型号资料列表（仿卡修专家逐级页） */
const ECU_MODEL_IMG = { 'EDC17CV44':0,'EDC17CV54':1,'EDC17C81':2,'MD1CE100':3,'MD1CE108':4,'EDC17CV41':5,'EDC7UC31':6,'MD1CC878':7,'EDC17C53':8,'EDC17C55':9,'EDC17C04':10,'EDC16UC40':11 };
const ECU_PAGE_BRANDS = [
  ['博世','博世 ECU','BOSCH'],['康明斯','康明斯 ECU','Cummins'],['潍柴自主','潍柴自主 ECU','潍柴动力'],['辽宁新风',null,'NEWIND'],
  ['钧风电控',null,'钧风'],['天然气',null,'CNG'],['电装','电装 ECU','DENSO'],['解放自主','解放自主 ECU','解放动力'],
  ['德尔福','德尔福 ECU','DELPHI'],['玉柴自主','玉柴自主 ECU','玉柴动力'],['南岳','南岳 ECU','南岳'],['易控','易控 ECU','ECTEK'],
  ['威特','威特 ECU','威特'],['沃尔沃',null,'VOLVO'],['龙口龙泵',null,'LONGBENG'],['威孚金宁',null,'威孚金宁'],
  ['伟世通',null,'Visteon'],['大陆马牌',null,'Continental'],['三菱',null,'FUSO'],['日野',null,'HINO'],
  ['西门子',null,'SIEMENS'],['奔驰',null,'Mercedes'],['东方红',null,'东方红'],['卡特彼勒',null,'CAT']
];
function openEcu(level) {
  if (level && String(level).startsWith('L:')) { openLevel(String(level).slice(2)); return; }
  _ecuLevel = level || 'brands';
  const vis = S.items.filter(i => !isHiddenFromHome(i));
  if (_ecuLevel === 'brands') {
    $('#ecuTitle').textContent = 'ECU资料';
    $('#ecuBody').innerHTML = '<div class="ecu-crumb">ECU资料</div><div class="ecu-h">请选择ECU品牌</div><div class="ecu-grid">' +
      ECU_PAGE_BRANDS.map(([name, sys, mark], idx) => {
        const n = sys ? vis.filter(i => i.system === sys).length : vis.filter(i => (i.title || '').includes(name)).length;
        const pos = `${(idx % 4) * 33.333}% ${Math.floor(idx / 4) * 20}%`;
        return `<button type="button" class="ecu-tile${n ? '' : ' dim'}" data-ecu="brand:${esc(name)}"><i class="ecu-logo" style="background-position:${pos}"></i><span>${esc(name)}</span><em>${n} 份</em></button>`;
      }).join('') + '</div>';
  } else {
    const name = _ecuLevel;
    const entry = ECU_PAGE_BRANDS.find(b => b[0] === name) || [name, name + ' ECU'];
    const sys = entry[1];
    $('#ecuTitle').textContent = name + ' ECU';
    const counts = {};
    if (sys) vis.filter(i => i.system === sys && i.systemModel).forEach(i => { counts[i.systemModel] = (counts[i.systemModel] || 0) + 1; });
    const models = [...new Set([...(sys ? (SYSTEM_MODELS[sys] || []) : []), ...Object.keys(counts)])]
      .sort((x, y) => (counts[y] || 0) - (counts[x] || 0));
    const noModel = sys ? vis.filter(i => i.system === sys && !i.systemModel).length : 0;
    $('#ecuBody').innerHTML = `<div class="ecu-crumb">ECU资料 &gt; ${esc(name)}</div><div class="ecu-h">请选择${esc(name)}类型</div>` +
      (models.length ? '<div class="ecu-grid ecu-grid3">' + models.map(m =>
        `<button type="button" class="ecu-tile${counts[m] ? '' : ' dim'}" data-ecu="model:${esc(sys || '')}|${esc(m)}">${ECU_MODEL_IMG[m] != null ? `<i class="ecu-model" style="background-position:${(ECU_MODEL_IMG[m] % 3) * 50}% ${Math.floor(ECU_MODEL_IMG[m] / 3) * 33.333}%"></i>` : '<i class="mhimg ecu-chip" style="background-position:66.67% 58.33%"></i>'}<span>${esc(m)}</span><em>${counts[m] || 0} 份</em></button>`).join('') +
        (noModel ? `<button type="button" class="ecu-tile" data-ecu="model:${esc(sys)}|"><i class="mhimg ecu-chip" style="background-position:66.67% 58.33%"></i><span>未标型号</span><em>${noModel} 份</em></button>` : '') + '</div>'
        : '<p class="ecu-empty">这个品牌还没有资料，上传时选对应电控系统就会出现在这里。</p>');
  }
  $$('#ecuBody [data-ecu]').forEach(btn => btn.onclick = () => {
    const act = btn.dataset.ecu;
    if (act.startsWith('brand:')) {
      const nm = act.slice(6);
      const entry = ECU_PAGE_BRANDS.find(b => b[0] === nm);
      if (entry && !entry[1]) { $('#mEcu').hidden = true; mhGo('list:q=' + encodeURIComponent(nm)); }
      else openEcu(nm);
    }
    else {
      const [sys, mod] = act.slice(6).split('|');
      if (!mod) { $('#mEcu').hidden = true; mhGo('syscat:发动机 ECU'); S.system = sys; render(); navPush(); return; }
      $('#mEcu').hidden = true;
      mhGo('sysmodel:' + sys + '|' + mod);
    }
  });
  $('#mEcu').hidden = false;
  $('#ecuBody').scrollTop = 0;
  navPush();
}
$('#ecuBack').onclick = () => { if (history.state && history.state.rh && history.state.rh.ecu) history.back(); else $('#mEcu').hidden = true; };
$('#mcBack').onclick = () => { if (history.state && history.state.rh && history.state.rh.cats) history.back(); else $('#mCats').hidden = true; };
$('#btnSideClose').onclick = () => $('#sidebar').classList.remove('open');
/* 底部导航自动隐藏：往下滑藏、往上滑回；侧栏打开时也藏，不挡分类 */
(function () {
  const bar = $('#mTabbar'); if (!bar) return;
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 120 && y > lastY + 6) bar.classList.add('hide');
    else if (y < lastY - 6 || y <= 120) bar.classList.remove('hide');
    lastY = y;
  }, { passive: true });
  new MutationObserver(() => {
    bar.classList.toggle('hide', $('#sidebar').classList.contains('open'));
  }).observe($('#sidebar'), { attributes: true, attributeFilter: ['class'] });
})();
$('#mhUpdate').onclick = () => mhGo('recent');
$$('#mHome [data-mh]').forEach(b => b.onclick = () => mhGo(b.dataset.mh));
$$('#mTabbar [data-mt]').forEach(b => b.onclick = () => {
  $$('#mTabbar [data-mt]').forEach(x => x.classList.toggle('on', x === b));
  if (b.dataset.mt !== 'cats') { $('#mCats').hidden = true; $('#mEcu').hidden = true; }
  mhGo(b.dataset.mt);
});
$$('.node[data-nav]').forEach(n => n.onclick = () => { S.nav = n.dataset.nav; S.brand = S.model = S.engine = S.engineModel = S.systemCat = S.system = S.systemModel = S.after = S.afterModel = S.kind = null; S.openBrand = S.openEngine = S.openSystem = S.openSysModel = S.openAfter = null; render(); if (innerWidth <= 860) $('#sidebar').classList.remove('open'); });
$('#btnMenu').onclick = (e) => { e.stopPropagation(); $('#sidebar').classList.toggle('open'); };
$('.main').addEventListener('click', (e) => { if (innerWidth <= 860 && !e.target.closest('.card') && !e.target.closest('#mHome')) $('#sidebar').classList.remove('open'); });
$$('[data-view]').forEach(b => b.onclick = () => {
  $$('[data-view]').forEach(x => x.classList.remove('on'));
  b.classList.add('on'); S.view = b.dataset.view; localStorage.setItem('rh_view', S.view); render();
});
$$('[data-close]').forEach(b => b.onclick = () => {
  if (b.dataset.close === 'mDetail') closeDetail();
  else $('#' + b.dataset.close).hidden = true;
});
$$('.modal').forEach(m => m.addEventListener('click', e => {
  if (e.target !== m) return;
  if (m.id === 'mDetail') closeDetail();
  else m.hidden = true;
}));

/* ================= 启动 ================= */
initPickers();
initSeriesPicker();
initEngineModelPicker();
initSystemModelPicker();
initAfterModelPicker();
initSystemCatFilter();
$$('[data-view]').forEach(x => x.classList.toggle('on', x.dataset.view === S.view));
loadItems();
setInterval(() => { if (!document.hidden) loadItems(); }, 60000);

/* PWA：注册 Service Worker，壳与看过的文件离线可用；注册失败（如非 https）也不影响使用 */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

/* 手动备份索引（每天 02:00 自动备份一次，这里是手动补一次） */
$('#btnBackup').onclick = async () => {
  if (!S.key) { openAuth(); return; }
  const btn = $('#btnBackup');
  btn.disabled = true;
  try {
    const r = await fetch('/api/backup', { method: 'POST', headers: { 'x-admin-key': S.key } });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { toast('密钥不对', true); openAuth(); return; }
    if (!r.ok) throw new Error(d.error || '备份失败');
    toast('已备份：' + (d.key || ''));
  } catch (e) { toast(e.message || '备份失败', true); }
  finally { btn.disabled = false; }
};

/* 老图片补缩略图：逐张下载原图、在浏览器里压小、传回去。
   原图本来就小的跳过；解不出来的（HEIC 等）跳过，预览仍看原图。
   合并进来的图片文件也一并补（缩略图按文件 id 存） */
let _thumbing = false;
$('#btnThumbs').onclick = async () => {
  if (_thumbing) return;
  if (!S.key) { openAuth(); return; }
  const targets = [];
  for (const it of S.items) {
    if (it.fileName && !it.thumb && (it.size || 0) > THUMB_SKIP_BYTES && fileKind(it.fileName, it.fileType || '').k === 'img')
      targets.push({ id: it.id, mark: () => { it.thumb = true; } });
    for (const f of (Array.isArray(it.files) ? it.files : [])) {
      if (f && f.fileName && !f.thumb && (f.size || 0) > THUMB_SKIP_BYTES && fileKind(f.fileName, f.fileType || '').k === 'img')
        targets.push({ id: f.id, mark: () => { f.thumb = true; } });
    }
  }
  if (!targets.length) { toast('没有需要生成缩略图的图片'); return; }
  if (!confirm(`有 ${targets.length} 张图片还没有缩略图，要逐张下载原图生成吗？\n建议在 Wi-Fi 下做，生成后图片预览会快很多。`)) return;
  _thumbing = true;
  const btn = $('#btnThumbs');
  const old = btn.textContent;
  btn.disabled = true;
  let ok = 0, skip = 0;
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    btn.textContent = `🖼 生成中 ${i + 1}/${targets.length}`;
    try {
      const r = await fetch('/api/file/' + t.id);
      if (!r.ok) throw new Error('下载原图失败');
      const tb = await makeThumbBlob(await r.blob());
      if (tb && await sendThumb(t.id, tb)) { t.mark(); ok++; }
      else skip++;
    } catch { skip++; }
  }
  btn.disabled = false;
  btn.textContent = old;
  _thumbing = false;
  toast(`缩略图生成完成：成功 ${ok} 张${skip ? `，跳过 ${skip} 张` : ''}`);
};

/* 识别图片标题：浏览器里 OCR 图片顶部标题文字，确认后填进资料标题；图里没标题的跳过 */
let _ocring = false;
$('#btnOcrTitle').onclick = async () => {
  if (_ocring) return;
  if (!S.key) { openAuth(); return; }
  const targets = S.items.filter(it => it.fileName && fileKind(it.fileName, it.fileType || '').k === 'img' && !String(it.note || '').includes('[已识别标题]'))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).slice(0, 120);
  if (!targets.length) { toast('没有待识别的图片'); return; }
  if (!confirm(`识别最近 ${targets.length} 张图片顶部的标题文字？\n逐张下载原图在浏览器里识别，识别结果会先列出来给你确认，确认后才改标题。建议电脑上做。`)) return;
  _ocring = true;
  const btn = $('#btnOcrTitle'); const old = btn.textContent; btn.disabled = true;
  try {
    if (!window.Tesseract) await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    btn.textContent = '🔤 加载识别引擎…';
    const worker = await Tesseract.createWorker(['chi_sim', 'eng']);
    const proposals = [];
    for (let i = 0; i < targets.length; i++) {
      const it = targets[i];
      btn.textContent = `🔤 识别中 ${i + 1}/${targets.length}`;
      try {
        const r = await fetch('/api/file/' + it.id);
        if (!r.ok) continue;
        const bmp = await createImageBitmap(await r.blob());
        const cropH = Math.max(80, Math.floor(bmp.height * 0.22));
        const scale = Math.min(2, 1600 / bmp.width);
        const cv = document.createElement('canvas');
        cv.width = Math.floor(bmp.width * scale); cv.height = Math.floor(cropH * scale);
        cv.getContext('2d').drawImage(bmp, 0, 0, bmp.width, cropH, 0, 0, cv.width, cv.height);
        const { data } = await worker.recognize(cv);
        const lines = String(data.text || '').split(/\n/).map(x => x.replace(/\s+/g, '').trim())
          .filter(x => x.length >= 5 && x.length <= 60 && /[\u4e00-\u9fa5]/.test(x) && (x.match(/[\u4e00-\u9fa5A-Za-z0-9]/g) || []).length / x.length > 0.7);
        const title = lines.sort((a, b) => b.length - a.length)[0] || '';
        if (title && title !== it.title) proposals.push({ it, title });
      } catch {}
    }
    await worker.terminate();
    if (!proposals.length) { toast('没识别到可用的标题文字，标题保持不变'); return; }
    const preview = proposals.slice(0, 20).map(p => `「${p.it.title}」→「${p.title}」`).join('\n');
    if (!confirm(`识别到 ${proposals.length} 条标题，先看前 ${Math.min(20, proposals.length)} 条：\n\n${preview}\n\n确认把这些填进资料标题吗？`)) return;
    let ok = 0;
    for (const p of proposals) {
      btn.textContent = `🔤 写入中 ${ok + 1}/${proposals.length}`;
      const r = await fetch('/api/items/' + p.it.id, {
        method: 'PATCH', headers: { 'x-admin-key': S.key, 'content-type': 'application/json' },
        body: JSON.stringify({ title: p.title, note: ((p.it.note || '') + ' [已识别标题]').trim() })
      });
      if (r.ok) { p.it.title = p.title; ok++; }
    }
    render();
    toast(`标题识别完成：更新 ${ok} 条`);
  } catch (e) { toast('识别失败：' + (e.message || e), true); }
  btn.disabled = false; btn.textContent = old; _ocring = false;
};
