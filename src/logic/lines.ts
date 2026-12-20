/** 广州地铁各线路的数据：站点、走向、站台风格、列车涂装。纯数据，不依赖画面。 */
import { EXTRA } from './linesExtra';
import { SHENZHEN } from './linesShenzhen';
import { CITY_ROUTES } from './cityRoutes';
import { INTERNATIONAL_ROUTES } from './internationalRoutes';

export type Station = {
  /** 简体站名（普通话播报与站牌） */
  zh: string;
  /** 繁体站名（粤语播报字幕） */
  hk: string;
  /** 英文站名（与广州地铁英文译名一致） */
  en: string;
  /** 可换乘线路编号（APM 记作 0） */
  transfer: number[];
  /** 是否地面站（西塱、坑口一带在地面，其余在地下隧道） */
  ground: boolean;
  /** 车站的大致经纬度（用来还原线路走向与站间距） */
  lat: number;
  lon: number;
};

/** 每种线路的站台风格，让各线看起来不一样 */
export type StationTheme = {
  /** 站台地面 */
  platform: string;
  /** 墙面瓷砖 */
  tile: string;
  /** 柱子材质 */
  pillar: string;
  pillarRound: boolean;
  /** 安全线 / 腰线颜色（默认取线路色） */
  edge: string;
  /** 顶灯颜色 */
  lamp: string;
  /** 站名牌底色 */
  sign: string;
};

export type LineId =
  | 'line1' | 'line2' | 'line3' | 'line4' | 'line5' | 'line6' | 'line7' | 'line8' | 'line9'
  | 'line10' | 'line11' | 'line12' | 'line13' | 'line14' | 'line18' | 'line21' | 'line22' | 'apm'
  | 'sz1' | 'sz2' | 'sz3' | 'sz4' | 'sz5' | 'sz6' | 'sz6b' | 'sz7' | 'sz8' | 'sz9'
  | 'sz10' | 'sz11' | 'sz12' | 'sz13' | 'sz14' | 'sz16' | 'sz20'
  | `bj-line-${number}` | `sh-line-${number}` | `fs-line-${number}` | `cs-line-${number}`
  | `cd-line-${number}` | `hz-line-${number}` | `cq-line-${number}` | `wh-line-${number}` | `su-line-${number}`
  | `xa-line-${number}` | `nj-line-${number}` | `zz-line-${number}` | `tj-line-${number}` | `hf-line-${number}`
  | `qd-line-${number}` | `dg-line-${number}` | `nb-line-${number}` | `${City}-line-${number}`;

/** 线路归属城市，选线页按城市分组 */
export type City = 'gz' | 'sz' | 'bj' | 'sh' | 'fs' | 'cs' | 'cd' | 'hz' | 'cq' | 'wh' | 'su' | 'xa' | 'nj' | 'zz' | 'tj' | 'hf' | 'qd' | 'dg' | 'nb'
  | 'tok' | 'osa' | 'sel' | 'sin' | 'hkg' | 'tpe' | 'lon' | 'par' | 'ber' | 'nyc' | 'was' | 'tor' | 'mex' | 'sao' | 'msc' | 'ist' | 'dxb' | 'bkk' | 'del' | 'jkt';
export type CountryId = 'cn' | 'jp' | 'kr' | 'sg' | 'gb' | 'fr' | 'de' | 'us' | 'ca' | 'mx' | 'br' | 'ru' | 'tr' | 'ae' | 'th' | 'in' | 'id';

export type LineDef = {
  id: LineId;
  /** “1号线” */
  name: string;
  /** 站牌、线路图上的徽标文字 */
  badge: string;
  color: string;
  /** 一句话介绍（选线页面用） */
  intro: string;
  /** 起终点和站数说明 */
  span: string;
  /** 列车车身主色（下半身）与饰带色 */
  trainLower: string;
  trainBand: string;
  cars: number;
  /** 车速上限系数（APM 慢一些） */
  speedScale: number;
  theme: StationTheme;
  stations: Station[];
  /** 走向锚点（大致经纬度），站点坐标沿这条折线均分 */
  shape?: [number, number][];
  /** 该线路的播报是否有录音；没有就用浏览器语音合成 */
  recorded?: boolean;
  /** 所属城市；老数据没有这个字段时按广州处理 */
  city?: City;
};

const s = (zh: string, hk: string, en: string, transfer: number[], lat: number, lon: number, ground = false): Station => ({ zh, hk, en, transfer, ground, lat, lon });

const LINE1: Station[] = [
  s('西塱', '西塱', 'Xilang', [], 23.0838, 113.2354, true),
  s('坑口', '坑口', 'Kengkou', [], 23.0918, 113.2337, true),
  s('花地湾', '花地灣', 'Huadiwan', [], 23.1012, 113.2346),
  s('芳村', '芳村', 'Fangcun', [], 23.1082, 113.2385),
  s('黄沙', '黃沙', 'Huangsha', [6], 23.1155, 113.247),
  s('长寿路', '長壽路', 'Changshou Lu', [], 23.1206, 113.253),
  s('陈家祠', '陳家祠', 'Chen Clan Academy', [8], 23.1265, 113.2539),
  s('西门口', '西門口', 'Ximenkou', [], 23.126, 113.262),
  s('公园前', '公園前', 'Gongyuanqian', [2], 23.126, 113.27),
  s('农讲所', '農講所', 'Peasant Movement Institute', [], 23.1268, 113.2795),
  s('烈士陵园', '烈士陵園', "Martyrs' Park", [], 23.1271, 113.287),
  s('东山口', '東山口', 'Dongshankou', [6], 23.128, 113.2965),
  s('杨箕', '楊箕', 'Yangji', [5], 23.133, 113.309),
  s('体育西路', '體育西路', 'Tiyu Xilu', [3], 23.1375, 113.321),
  s('体育中心', '體育中心', 'Tianhe Sports Center', [], 23.1405, 113.327),
  s('广州东站', '廣州東站', 'Guangzhou East Railway Station', [3], 23.152, 113.3245),
];

/** 二号线：广州南站 → 嘉禾望岗，南北纵贯 */
const LINE2: Station[] = [
  s('广州南站', '廣州南站', 'Guangzhou South Railway Station', [7, 22], 22.9905, 113.2685, true),
  s('石壁', '石壁', 'Shibi', [], 23.0035, 113.2765, true),
  s('会江', '會江', 'Huijiang', [], 23.0165, 113.2805),
  s('南浦', '南浦', 'Nanpu', [], 23.0295, 113.2805),
  s('洛溪', '洛溪', 'Luoxi', [], 23.0425, 113.2865),
  s('南洲', '南洲', 'Nanzhou', [], 23.0545, 113.2905),
  s('东晓南', '東曉南', 'Dongxiaonan', [], 23.0695, 113.2955),
  s('江泰路', '江泰路', 'Jiangtai Lu', [], 23.0805, 113.2925),
  s('昌岗', '昌崗', 'Changgang', [8], 23.0905, 113.2895),
  s('江南西', '江南西', 'Jiangnanxi', [], 23.0985, 113.2835),
  s('市二宫', '市二宮', "The 2nd Workers' Cultural Palace", [], 23.1055, 113.2775),
  s('海珠广场', '海珠廣場', 'Haizhu Square', [6], 23.1125, 113.2695),
  s('公园前', '公園前', 'Gongyuanqian', [1], 23.126, 113.27),
  s('纪念堂', '紀念堂', 'Sun Yat-sen Memorial Hall', [], 23.1345, 113.2645),
  s('越秀公园', '越秀公園', 'Yuexiu Park', [], 23.1425, 113.2625),
  s('广州火车站', '廣州火車站', 'Guangzhou Railway Station', [5], 23.1515, 113.2605),
  s('三元里', '三元里', 'Sanyuanli', [], 23.16, 113.2585),
  s('飞翔公园', '飛翔公園', 'Feixiang Park', [], 23.1725, 113.2585),
  s('白云公园', '白雲公園', 'Baiyun Park', [], 23.1835, 113.2615),
  s('白云文化广场', '白雲文化廣場', 'Baiyun Culture Square', [], 23.1935, 113.2645),
  s('萧岗', '蕭崗', 'Xiaogang', [], 23.2035, 113.2675),
  s('江夏', '江夏', 'Jiangxia', [], 23.2135, 113.2705),
  s('黄边', '黃邊', 'Huangbian', [], 23.2245, 113.2735),
  s('嘉禾望岗', '嘉禾望崗', 'Jiahewanggang', [3, 14], 23.2395, 113.2765),
];

/** 五号线：滘口 → 文冲，东西横贯 */
const LINE5: Station[] = [
  s('滘口', '滘口', 'Jiaokou', [], 23.1155, 113.2235, true),
  s('坦尾', '坦尾', 'Tanwei', [6], 23.1185, 113.2335),
  s('中山八', '中山八', 'Zhongshanba', [], 23.1215, 113.2435),
  s('西场', '西場', 'Xichang', [], 23.1265, 113.2535),
  s('西村', '西村', 'Xicun', [], 23.1335, 113.2575),
  s('广州火车站', '廣州火車站', 'Guangzhou Railway Station', [2], 23.1515, 113.2605),
  s('小北', '小北', 'Xiaobei', [], 23.1465, 113.2745),
  s('淘金', '淘金', 'Taojin', [], 23.1435, 113.2835),
  s('区庄', '區莊', 'Ouzhuang', [6], 23.1385, 113.2925),
  s('动物园', '動物園', 'Zoo', [], 23.1395, 113.3025),
  s('杨箕', '楊箕', 'Yangji', [1], 23.133, 113.309),
  s('五羊邨', '五羊邨', 'Wuyangcun', [], 23.1305, 113.3175),
  s('珠江新城', '珠江新城', 'Zhujiang New Town', [3, 0], 23.1235, 113.3245),
  s('猎德', '獵德', 'Liede', [], 23.1205, 113.3355),
  s('潭村', '潭村', 'Tancun', [], 23.1205, 113.3455),
  s('员村', '員村', 'Yuancun', [], 23.1205, 113.3555),
  s('科韵路', '科韻路', 'Keyun Lu', [], 23.1205, 113.3655),
  s('车陂南', '車陂南', 'Chebeinan', [4], 23.1205, 113.3765),
  s('东圃', '東圃', 'Dongpu', [], 23.1205, 113.3865),
  s('三溪', '三溪', 'Sanxi', [], 23.1205, 113.3965),
  s('鱼珠', '魚珠', 'Yuzhu', [13], 23.1235, 113.4065),
  s('大沙地', '大沙地', 'Dashadi', [], 23.1275, 113.4165),
  s('大沙东', '大沙東', 'Dasha Dong', [], 23.1305, 113.4265),
  s('文冲', '文沖', 'Wenchong', [], 23.1335, 113.4365),
];

/** APM 线：珠江新城旅客自动输送系统，站距很短 */
const APM: Station[] = [
  s('林和西', '林和西', 'Linhexi', [3], 23.1445, 113.3235),
  s('体育中心南', '體育中心南', 'Tianhe Sports Center South', [], 23.1395, 113.3225),
  s('天河南', '天河南', 'Tianhe South', [], 23.1335, 113.3225),
  s('黄埔大道', '黃埔大道', 'Huangpu Dadao', [], 23.1275, 113.3245),
  s('妇儿中心', '婦兒中心', "Women and Children's Medical Center", [], 23.1215, 113.3245),
  s('花城大道', '花城大道', 'Huacheng Dadao', [], 23.1165, 113.3225),
  s('大剧院', '大劇院', 'Guangzhou Opera House', [], 23.1125, 113.3205),
  s('海心沙', '海心沙', 'Haixinsha', [], 23.1085, 113.3185),
  s('广州塔', '廣州塔', 'Canton Tower', [3], 23.1045, 113.3225),
];

const BASE_LINES: Record<string, LineDef> = {
  line1: {
    recorded: true, id: 'line1', name: '1号线', badge: '1', color: '#f3c623', intro: '广州第一条地铁，从西塱穿过老城到广州东站。',
    span: '西塱 → 广州东站 · 16 站', trainLower: '#f3c623', trainBand: '#f3c623', cars: 4, speedScale: 1,
    theme: { platform: '#d8d2c4', tile: '#efe9dc', pillar: '#e6e0d2', pillarRound: false, edge: '#f3c623', lamp: '#ffffff', sign: '#1f2a3a' },
    stations: LINE1,
  },
  line2: {
    recorded: true, id: 'line2', name: '2号线', badge: '2', color: '#0b5aa8', intro: '南北大动脉，从广州南站一路向北到嘉禾望岗。',
    span: '广州南站 → 嘉禾望岗 · 24 站', trainLower: '#0b5aa8', trainBand: '#8fc3e6', cars: 4, speedScale: 1,
    theme: { platform: '#dfe4ea', tile: '#eaf0f7', pillar: '#c9d6e6', pillarRound: true, edge: '#0b5aa8', lamp: '#eaf4ff', sign: '#12233d' },
    stations: LINE2,
  },
  line5: {
    recorded: true, id: 'line5', name: '5号线', badge: '5', color: '#c3002f', intro: '东西横贯线，从滘口穿过老城与珠江新城到文冲。',
    span: '滘口 → 文冲 · 24 站', trainLower: '#c3002f', trainBand: '#f0a8a0', cars: 4, speedScale: 1,
    theme: { platform: '#e6dccf', tile: '#f7efe8', pillar: '#b98a6a', pillarRound: false, edge: '#c3002f', lamp: '#fff1e6', sign: '#2a1414' },
    stations: LINE5,
  },
  apm: {
    recorded: true, id: 'apm', name: 'APM线', badge: 'APM', color: '#2fae9b', intro: '珠江新城的自动输送系统，全自动无人驾驶，站距很短。',
    span: '林和西 → 广州塔 · 9 站', trainLower: '#2fae9b', trainBand: '#bfe8e0', cars: 2, speedScale: 0.62,
    theme: { platform: '#e8f4f1', tile: '#eefaf7', pillar: '#9fd9cd', pillarRound: true, edge: '#2fae9b', lamp: '#e9fffb', sign: '#103028' },
    stations: APM,
  },
};

/** 所有线路，一号线在前；广州之后接深圳 */
export const LINE_IDS: LineId[] = [
  'line1', 'line2', 'line3', 'line4', 'line5', 'line6', 'line7', 'line8', 'line9', 'line10', 'line11', 'line12',
  'line13', 'line14', 'line18', 'line21', 'line22', 'apm',
  'sz1', 'sz2', 'sz3', 'sz4', 'sz5', 'sz6', 'sz6b', 'sz7', 'sz8', 'sz9', 'sz10', 'sz11', 'sz12', 'sz13', 'sz14', 'sz16', 'sz20',
  ...CITY_ROUTES.map(line => line.id),
  ...INTERNATIONAL_ROUTES.map(line => line.id),
];
const EXTRA_MAP = Object.fromEntries(EXTRA.map(line => [line.id, line])) as Record<string, LineDef>;
const SZ_MAP = Object.fromEntries(SHENZHEN.map(line => [line.id, line])) as Record<string, LineDef>;
const CITY_MAP = Object.fromEntries(CITY_ROUTES.map(line => [line.id, line])) as Record<string, LineDef>;
const INTERNATIONAL_MAP = Object.fromEntries(INTERNATIONAL_ROUTES.map(line => [line.id, line])) as Record<string, LineDef>;
export const LINES: Record<LineId, LineDef> = { ...BASE_LINES, ...EXTRA_MAP, ...SZ_MAP, ...CITY_MAP, ...INTERNATIONAL_MAP } as Record<LineId, LineDef>;

/** 线路所属城市（老数据默认广州） */
export const cityOf = (id: LineId): City => LINES[id]?.city ?? 'gz';
export const CITY_NAMES: Record<City, string> = {
  gz: '广州', sz: '深圳', bj: '北京', sh: '上海', fs: '佛山', cs: '长沙', cd: '成都', hz: '杭州', cq: '重庆', wh: '武汉',
  su: '苏州', xa: '西安', nj: '南京', zz: '郑州', tj: '天津', hf: '合肥', qd: '青岛', dg: '东莞', nb: '宁波',
  tok: '东京', osa: '大阪', sel: '首尔', sin: '新加坡', hkg: '香港', tpe: '台北', lon: '伦敦', par: '巴黎', ber: '柏林',
  nyc: '纽约', was: '华盛顿', tor: '多伦多', mex: '墨西哥城', sao: '圣保罗', msc: '莫斯科', ist: '伊斯坦布尔', dxb: '迪拜', bkk: '曼谷', del: '新德里', jkt: '雅加达',
};
export const CITY_EN_NAMES: Record<City, string> = {
  gz: 'Guangzhou', sz: 'Shenzhen', bj: 'Beijing', sh: 'Shanghai', fs: 'Foshan', cs: 'Changsha', cd: 'Chengdu', hz: 'Hangzhou',
  cq: 'Chongqing', wh: 'Wuhan', su: 'Suzhou', xa: "Xi'an", nj: 'Nanjing', zz: 'Zhengzhou', tj: 'Tianjin', hf: 'Hefei', qd: 'Qingdao', dg: 'Dongguan', nb: 'Ningbo',
  tok: 'Tokyo', osa: 'Osaka', sel: 'Seoul', sin: 'Singapore', hkg: 'Hong Kong', tpe: 'Taipei', lon: 'London', par: 'Paris', ber: 'Berlin',
  nyc: 'New York', was: 'Washington', tor: 'Toronto', mex: 'Mexico City', sao: 'São Paulo', msc: 'Moscow', ist: 'Istanbul', dxb: 'Dubai', bkk: 'Bangkok', del: 'New Delhi', jkt: 'Jakarta',
};
export const CITY_YUE_NAMES: Record<City, string> = {
  gz: '廣州', sz: '深圳', bj: '北京', sh: '上海', fs: '佛山', cs: '長沙', cd: '成都', hz: '杭州', cq: '重慶', wh: '武漢',
  su: '蘇州', xa: '西安', nj: '南京', zz: '鄭州', tj: '天津', hf: '合肥', qd: '青島', dg: '東莞', nb: '寧波',
  tok: '東京', osa: '大阪', sel: '首爾', sin: '新加坡', hkg: '香港', tpe: '台北', lon: '倫敦', par: '巴黎', ber: '柏林',
  nyc: '紐約', was: '華盛頓', tor: '多倫多', mex: '墨西哥城', sao: '聖保羅', msc: '莫斯科', ist: '伊斯坦堡', dxb: '杜拜', bkk: '曼谷', del: '新德里', jkt: '雅加達',
};
export const CITY_IDS: City[] = ['gz', 'sz', 'bj', 'sh', 'cd', 'hz', 'cq', 'wh', 'su', 'xa', 'nj', 'cs', 'zz', 'tj', 'hf', 'qd', 'dg', 'nb', 'fs', 'tok', 'osa', 'sel', 'sin', 'hkg', 'tpe', 'lon', 'par', 'ber', 'nyc', 'was', 'tor', 'mex', 'sao', 'msc', 'ist', 'dxb', 'bkk', 'del', 'jkt'];
export const COUNTRY_NAMES: Record<CountryId, string> = { cn: '中国 / 中国香港 / 中国台湾', jp: '日本', kr: '韩国', sg: '新加坡', gb: '英国', fr: '法国', de: '德国', us: '美国', ca: '加拿大', mx: '墨西哥', br: '巴西', ru: '俄罗斯', tr: '土耳其', ae: '阿联酋', th: '泰国', in: '印度', id: '印度尼西亚' };
export const COUNTRY_FLAGS: Record<CountryId, string> = { cn: '🇨🇳', jp: '🇯🇵', kr: '🇰🇷', sg: '🇸🇬', gb: '🇬🇧', fr: '🇫🇷', de: '🇩🇪', us: '🇺🇸', ca: '🇨🇦', mx: '🇲🇽', br: '🇧🇷', ru: '🇷🇺', tr: '🇹🇷', ae: '🇦🇪', th: '🇹🇭', in: '🇮🇳', id: '🇮🇩' };
export const COUNTRY_IDS: CountryId[] = ['cn', 'jp', 'kr', 'sg', 'gb', 'fr', 'de', 'us', 'ca', 'mx', 'br', 'ru', 'tr', 'ae', 'th', 'in', 'id'];
export const CITY_COUNTRY: Record<City, CountryId> = {
  gz: 'cn', sz: 'cn', bj: 'cn', sh: 'cn', fs: 'cn', cs: 'cn', cd: 'cn', hz: 'cn', cq: 'cn', wh: 'cn',
  su: 'cn', xa: 'cn', nj: 'cn', zz: 'cn', tj: 'cn', hf: 'cn', qd: 'cn', dg: 'cn', nb: 'cn',
  tok: 'jp', osa: 'jp', sel: 'kr', sin: 'sg', hkg: 'cn', tpe: 'cn', lon: 'gb', par: 'fr', ber: 'de', nyc: 'us', was: 'us', tor: 'ca', mex: 'mx', sao: 'br', msc: 'ru', ist: 'tr', dxb: 'ae', bkk: 'th', del: 'in', jkt: 'id',
};
export const linesOfCity = (city: City): LineId[] => LINE_IDS.filter(id => cityOf(id) === city);

export const isLineId = (value: string): value is LineId => (LINE_IDS as string[]).includes(value);
export const lineOf = (id: LineId): LineDef => LINES[id];

/** 兼容旧代码：一号线相关导出 */
export const STATIONS = LINE1;
export const LAST_STATION = LINE1.length - 1;
export const LINE_COLORS: Record<number, string> = {
  1: '#f3c623', 2: '#0b5aa8', 3: '#ee7d22', 4: '#00843d', 5: '#c3002f', 6: '#80225f',
  7: '#97d700', 8: '#00857c', 13: '#8e6b23', 14: '#8f2f8f', 22: '#7f2233', 0: '#2fae9b',
};

/** 深圳线路的徽标配色，换乘提示按线路所属城市取色 */
export const LINE_COLORS_SZ: Record<number, string> = {
  1: '#00b140', 2: '#e46c0a', 3: '#00a9e0', 4: '#d71920', 5: '#a05eb5', 6: '#00a88f',
  7: '#005eb8', 8: '#a67c00', 9: '#8a6a4f', 10: '#e46a8e', 11: '#7a2582', 12: '#004c97',
  13: '#4a4aa0', 14: '#e4002b', 16: '#6cc24a', 20: '#00b5e2',
};

/** 换乘徽标颜色：同号线路在广深两市颜色不同 */
export const transferColor = (id: LineId, n: number): string =>
  (cityOf(id) === 'sz' ? LINE_COLORS_SZ[n] : LINE_COLORS[n])
  ?? LINE_IDS.map(line => LINES[line]).find(line => cityOf(line.id) === cityOf(id) && Number(line.badge) === n)?.color
  ?? '#888';

/** 全部线路的站数合计，选线页文案用 */
export const TOTAL_STATIONS = LINE_IDS.reduce((sum, id) => sum + LINES[id].stations.length, 0);

export type Word = { letter: string; en: string; zh: string; emoji: string };

/** 每一段区间一张单词卡，按字母 A–O 排列。 */
export const WORDS: readonly Word[] = [
  { letter: 'A', en: 'Apple', zh: '苹果', emoji: '🍎' },
  { letter: 'B', en: 'Banana', zh: '香蕉', emoji: '🍌' },
  { letter: 'C', en: 'Cat', zh: '猫咪', emoji: '🐱' },
  { letter: 'D', en: 'Dog', zh: '小狗', emoji: '🐶' },
  { letter: 'E', en: 'Egg', zh: '鸡蛋', emoji: '🥚' },
  { letter: 'F', en: 'Fish', zh: '小鱼', emoji: '🐟' },
  { letter: 'G', en: 'Grapes', zh: '葡萄', emoji: '🍇' },
  { letter: 'H', en: 'Horse', zh: '小马', emoji: '🐴' },
  { letter: 'I', en: 'Ice cream', zh: '冰淇淋', emoji: '🍦' },
  { letter: 'J', en: 'Juice', zh: '果汁', emoji: '🧃' },
  { letter: 'K', en: 'Kite', zh: '风筝', emoji: '🪁' },
  { letter: 'L', en: 'Lion', zh: '狮子', emoji: '🦁' },
  { letter: 'M', en: 'Monkey', zh: '猴子', emoji: '🐵' },
  { letter: 'N', en: 'Nose', zh: '鼻子', emoji: '👃' },
  { letter: 'O', en: 'Orange', zh: '橙子', emoji: '🍊' },
];
