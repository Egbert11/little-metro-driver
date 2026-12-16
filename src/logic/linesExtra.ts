/**
 * 其余线路（3、4、6、7、8、9、10、11、12、13、14、18、21、22）。
 * 站表按公开资料整理，个别新线（10、12、22 等）的站名以官方为准；
 * 走向用几条锚点折线示意，车站坐标沿折线均分。
 */
export type XStation = { zh: string; hk: string; en: string; transfer: number[]; ground: boolean; lat: number; lon: number };
export type XLine = {
  id: string; name: string; badge: string; color: string; intro: string; span: string;
  trainLower: string; trainBand: string; cars: number; speedScale: number;
  theme: { platform: string; tile: string; pillar: string; pillarRound: boolean; edge: string; lamp: string; sign: string };
  shape: [number, number][];
  stations: XStation[];
  /** 站表是否待官方核对 */
  approx?: boolean;
  /** 所属城市（选线页分组用），默认广州 */
  city?: 'gz' | 'sz';
  /** 是否有逐站录音；没有就走浏览器语音合成 */
  recorded?: boolean;
};

type Seed = [zh: string, hk: string, en: string, transfer: number[], ground?: 1];

function spread(seeds: Seed[], shape: [number, number][]): XStation[] {
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < shape.length; i++) {
    const d = Math.hypot((shape[i][0] - shape[i - 1][0]) * 110570, (shape[i][1] - shape[i - 1][1]) * 102400);
    segs.push(d); total += d;
  }
  const at = (t: number): [number, number] => {
    let rest = t * total;
    for (let i = 0; i < segs.length; i++) {
      if (rest <= segs[i] || i === segs.length - 1) {
        const k = segs[i] ? Math.min(1, rest / segs[i]) : 0;
        return [shape[i][0] + (shape[i + 1][0] - shape[i][0]) * k, shape[i][1] + (shape[i + 1][1] - shape[i][1]) * k];
      }
      rest -= segs[i];
    }
    return shape[shape.length - 1];
  };
  return seeds.map(([zh, hk, en, transfer, ground], i) => {
    const [lat, lon] = at(seeds.length === 1 ? 0 : i / (seeds.length - 1));
    return { zh, hk, en, transfer, ground: ground === 1, lat, lon };
  });
}

const def = (line: Omit<XLine, 'stations'> & { seeds: Seed[] }): XLine => {
  const { seeds, ...rest } = line;
  return { city: 'gz', ...rest, stations: spread(seeds, rest.shape) };
};

const A = {
  panyu: [22.94, 113.36] as [number, number],
  south: [23.00, 113.27] as [number, number],
  nansha: [22.80, 113.53] as [number, number],
  center: [23.125, 113.27] as [number, number],
  tianhe: [23.14, 113.33] as [number, number],
  east: [23.12, 113.45] as [number, number],
  northeast: [23.20, 113.45] as [number, number],
  north: [23.26, 113.27] as [number, number],
  airport: [23.39, 113.30] as [number, number],
  huadu: [23.40, 113.20] as [number, number],
  conghua: [23.55, 113.58] as [number, number],
  zengcheng: [23.29, 113.81] as [number, number],
  xintang: [23.13, 113.61] as [number, number],
  west: [23.10, 113.20] as [number, number],
};

export const EXTRA: XLine[] = [
  def({
    id: 'line3', name: '3号线', badge: '3', color: '#ee7d22',
    intro: '最忙的南北线：番禺广场经体育西路，一路通到机场北。',
    span: '番禺广场 → 机场北 · 30 站', trainLower: '#ee7d22', trainBand: '#f7c8a0', cars: 6, speedScale: 1.05,
    theme: { platform: '#f2e6d8', tile: '#fbf1e6', pillar: '#e0b98f', pillarRound: false, edge: '#ee7d22', lamp: '#fff4e6', sign: '#2b1a08' },
    shape: [A.panyu, [23.00, 113.34], A.center, A.tianhe, [23.19, 113.30], A.airport],
    seeds: [
      ['番禺广场', '番禺廣場', 'Panyu Square', [18, 22]], ['市桥', '市橋', 'Shiqiao', []], ['汉溪长隆', '漢溪長隆', 'Hanxi Changlong', [7]],
      ['大石', '大石', 'Dashi', []], ['厦滘', '廈滘', 'Xiajiao', []], ['沥滘', '瀝滘', 'Lijiao', []], ['大塘', '大塘', 'Datang', [11]],
      ['客村', '客村', 'Kecun', [8]], ['广州塔', '廣州塔', 'Canton Tower', [0]], ['珠江新城', '珠江新城', 'Zhujiang New Town', [5, 0]],
      ['体育西路', '體育西路', 'Tiyu Xilu', [1]], ['石牌桥', '石牌橋', 'Shipaiqiao', []], ['岗顶', '崗頂', 'Gangding', []],
      ['华师', '華師', 'South China Normal University', []], ['五山', '五山', 'Wushan', []], ['天河客运站', '天河客運站', 'Tianhe Coach Terminal', [6]],
      ['林和西', '林和西', 'Linhexi', [0]], ['广州东站', '廣州東站', 'Guangzhou East Railway Station', [1]], ['燕塘', '燕塘', 'Yantang', [6]],
      ['梅花园', '梅花園', 'Meihuayuan', []], ['京溪南方医院', '京溪南方醫院', 'Jingxi Nanfang Hospital', []], ['同和', '同和', 'Tonghe', []],
      ['永泰', '永泰', 'Yongtai', []], ['白云大道北', '白雲大道北', 'Baiyun Dadao North', []], ['嘉禾望岗', '嘉禾望崗', 'Jiahewanggang', [2, 14]],
      ['龙归', '龍歸', 'Longgui', []], ['人和', '人和', 'Renhe', []], ['高增', '高增', 'Gaozeng', [9]],
      ['机场南', '機場南', 'Airport South', [], 1], ['机场北', '機場北', 'Airport North', [22], 1],
    ],
  }),
  def({
    id: 'line4', name: '4号线', badge: '4', color: '#00843d',
    intro: '从黄村一路往南，穿过大学城到南沙金洲。',
    span: '黄村 → 金洲 · 17 站', trainLower: '#00843d', trainBand: '#a8d9b6', cars: 4, speedScale: 1,
    theme: { platform: '#e2ece4', tile: '#eef6f0', pillar: '#9dc4a9', pillarRound: true, edge: '#00843d', lamp: '#eafff2', sign: '#0a2416' },
    shape: [A.tianhe, [23.06, 113.40], [22.94, 113.47], A.nansha],
    seeds: [
      ['黄村', '黃村', 'Huangcun', [21]], ['车陂', '車陂', 'Chebei', [13]], ['车陂南', '車陂南', 'Chebeinan', [5]], ['万胜围', '萬勝圍', 'Wanshengwei', [8]],
      ['官洲', '官洲', 'Guanzhou', []], ['大学城北', '大學城北', 'Higher Education Mega Center North', []],
      ['大学城南', '大學城南', 'Higher Education Mega Center South', [7, 12]], ['新造', '新造', 'Xinzao', []], ['石碁', '石碁', 'Shiqi', []],
      ['海傍', '海傍', 'Haibang', []], ['低涌', '低涌', 'Dichong', []], ['东涌', '東涌', 'Dongchong', []], ['庆盛', '慶盛', 'Qingsheng', [22]],
      ['黄阁汽车城', '黃閣汽車城', 'Huangge Auto Town', []], ['黄阁', '黃閣', 'Huangge', []], ['蕉门', '蕉門', 'Jiaomen', []], ['金洲', '金洲', 'Jinzhou', []],
    ],
  }),
  def({
    id: 'line6', name: '6号线', badge: '6', color: '#80225f',
    intro: '从浔峰岗穿过老城到萝岗香雪，一路吃的逛的都不少。',
    span: '浔峰岗 → 香雪 · 31 站', trainLower: '#80225f', trainBand: '#d9a8c6', cars: 4, speedScale: 1,
    theme: { platform: '#ecdfe9', tile: '#f7edf4', pillar: '#c9a3bb', pillarRound: false, edge: '#80225f', lamp: '#fdeeff', sign: '#2a0c20' },
    shape: [[23.16, 113.19], [23.13, 113.24], A.center, A.tianhe, A.northeast],
    seeds: [
      ['浔峰岗', '潯峰崗', 'Xunfenggang', []], ['横沙', '橫沙', 'Hengsha', []], ['沙贝', '沙貝', 'Shabei', []], ['河沙', '河沙', 'Hesha', []],
      ['坦尾', '坦尾', 'Tanwei', [5]], ['如意坊', '如意坊', 'Ruyifang', [11]], ['黄沙', '黃沙', 'Huangsha', [1]], ['文化公园', '文化公園', 'Cultural Park', [8]],
      ['一德路', '一德路', 'Yide Lu', []], ['海珠广场', '海珠廣場', 'Haizhu Square', [2]], ['北京路', '北京路', 'Beijing Lu', []],
      ['团一大广场', '團一大廣場', 'Tuanyida Square', []], ['东湖', '東湖', 'Donghu', []], ['东山口', '東山口', 'Dongshankou', [1]],
      ['区庄', '區莊', 'Ouzhuang', [5]], ['黄花岗', '黃花崗', 'Huanghuagang', []], ['沙河顶', '沙河頂', 'Shaheding', []],
      ['天平架', '天平架', 'Tianpingjia', []], ['燕塘', '燕塘', 'Yantang', [3]], ['天河客运站', '天河客運站', 'Tianhe Coach Terminal', [3]],
      ['长湴', '長湴', 'Changban', []], ['植物园', '植物園', 'Botanical Garden', []], ['龙洞', '龍洞', 'Longdong', []],
      ['柯木塱', '柯木塱', 'Kemulang', []], ['高塘石', '高塘石', 'Gaotangshi', []], ['黄陂', '黃陂', 'Huangpi', []],
      ['金峰', '金峰', 'Jinfeng', []], ['暹岗', '暹崗', 'Xiangang', []], ['苏元', '蘇元', 'Suyuan', []],
      ['萝岗', '蘿崗', 'Luogang', []], ['香雪', '香雪', 'Xiangxue', []],
    ],
  }),
  def({
    id: 'line7', name: '7号线', badge: '7', color: '#97d700',
    intro: '从广州南站穿过汉溪长隆到大学城南。',
    span: '广州南站 → 大学城南 · 9 站', trainLower: '#97d700', trainBand: '#d8ee9a', cars: 4, speedScale: 1,
    theme: { platform: '#edf2df', tile: '#f5f8ea', pillar: '#bcd48a', pillarRound: true, edge: '#97d700', lamp: '#f8ffe6', sign: '#1c2408' },
    shape: [[22.99, 113.27], [23.00, 113.32], [23.05, 113.40]],
    seeds: [
      ['广州南站', '廣州南站', 'Guangzhou South Railway Station', [2, 22], 1], ['石壁', '石壁', 'Shibi', [2], 1], ['谢村', '謝村', 'Xiecun', []],
      ['钟村', '鍾村', 'Zhongcun', []], ['汉溪长隆', '漢溪長隆', 'Hanxi Changlong', [3]], ['南村万博', '南村萬博', 'Nancun Wanbo', [18]],
      ['员岗', '員崗', 'Yuangang', []], ['板桥', '板橋', 'Banqiao', []], ['大学城南', '大學城南', 'Higher Education Mega Center South', [4, 12]],
    ],
  }),
  def({
    id: 'line8', name: '8号线', badge: '8', color: '#00857c',
    intro: '从滘心往南穿过老城到琶洲，经过陈家祠和沙园。',
    span: '滘心 → 万胜围 · 26 站', trainLower: '#00857c', trainBand: '#9fd8d3', cars: 6, speedScale: 1,
    theme: { platform: '#dfeeec', tile: '#edf7f5', pillar: '#9cc9c4', pillarRound: false, edge: '#00857c', lamp: '#e8fffc', sign: '#062622' },
    shape: [[23.22, 113.23], [23.14, 113.24], A.center, [23.10, 113.37]],
    seeds: [
      ['滘心', '滘心', 'Jiaoxin', []], ['亭岗', '亭崗', 'Tinggang', []], ['石井', '石井', 'Shijing', []], ['小坪', '小坪', 'Xiaoping', []],
      ['石潭', '石潭', 'Shitan', []], ['聚龙', '聚龍', 'Julong', []], ['上步', '上步', 'Shangbu', []], ['同德', '同德', 'Tongde', []],
      ['鹅掌坦', '鵝掌坦', 'Ezhangtan', []], ['陈家祠', '陳家祠', 'Chen Clan Academy', [1]], ['华林寺', '華林寺', 'Hualin Temple', []],
      ['文化公园', '文化公園', 'Cultural Park', [6]], ['同福西', '同福西', 'Tongfu West', []], ['凤凰新村', '鳳凰新村', 'Fenghuang Xincun', []],
      ['沙园', '沙園', 'Shayuan', [10]], ['宝岗大道', '寶崗大道', 'Baogang Dadao', []], ['昌岗', '昌崗', 'Changgang', [2]],
      ['晓港', '曉港', 'Xiaogang', []], ['中大', '中大', 'Sun Yat-sen University', []], ['鹭江', '鷺江', 'Lujiang', []],
      ['客村', '客村', 'Kecun', [3]], ['赤岗', '赤崗', 'Chigang', []], ['磨碟沙', '磨碟沙', 'Modiesha', [18]],
      ['新港东', '新港東', 'Xingang East', []], ['琶洲', '琶洲', 'Pazhou', [11]], ['万胜围', '萬勝圍', 'Wanshengwei', [4]],
    ],
  }),
  def({
    id: 'line9', name: '9号线', badge: '9', color: '#71c5a0',
    intro: '花都区内的一条线，从飞鹅岭到高增接 3 号线。',
    span: '飞鹅岭 → 高增 · 10 站', trainLower: '#71c5a0', trainBand: '#c9ead9', cars: 4, speedScale: 1,
    theme: { platform: '#e6f2ea', tile: '#f0f8f3', pillar: '#a8d4bd', pillarRound: true, edge: '#71c5a0', lamp: '#f0fff8', sign: '#0b2419' },
    shape: [[23.40, 113.16], [23.37, 113.22], [23.35, 113.29]],
    seeds: [
      ['飞鹅岭', '飛鵝嶺', "Fei'eling", []], ['花都汽车城', '花都汽車城', 'Huadu Auto City', []], ['广州北站', '廣州北站', 'Guangzhou North Railway Station', []],
      ['花城路', '花城路', 'Huacheng Lu', []], ['花果山', '花果山', 'Huaguoshan', []], ['花都广场', '花都廣場', 'Huadu Square', []],
      ['马鞍山公园', '馬鞍山公園', "Ma'anshan Park", []], ['莲塘', '蓮塘', 'Liantang', []], ['清塘', '清塘', 'Qingtang', []],
      ['高增', '高增', 'Gaozeng', [3]],
    ],
  }),
  def({
    id: 'line10', name: '10号线', badge: '10', color: '#d9769f',
    intro: '西南到东北的新线，从西塱经沙园、东晓南往市中心。',
    span: '西塱 → 大干围 · 9 站（首通段）', trainLower: '#d9769f', trainBand: '#f0c6d8', cars: 4, speedScale: 1,
    theme: { platform: '#f2e6ec', tile: '#faf0f4', pillar: '#d2a8b9', pillarRound: true, edge: '#d9769f', lamp: '#fff2f8', sign: '#2a1220' },
    shape: [[23.0838, 113.2354], [23.09, 113.26], [23.10, 113.29]],
    approx: true,
    seeds: [
      ['西塱', '西塱', 'Xilang', [1], 1], ['广钢新城', '廣鋼新城', 'Guanggang New Town', []], ['鹤洞东', '鶴洞東', 'Hedong East', [11]],
      ['沙园', '沙園', 'Shayuan', [8]], ['中大南门', '中大南門', 'SYSU South Gate', []], ['五凤', '五鳳', 'Wufeng', []],
      ['东晓南', '東曉南', 'Dongxiaonan', [2]], ['石溪', '石溪', 'Shixi', []], ['大干围', '大干圍', 'Daganwei', []],
    ],
  }),
  def({
    id: 'line11', name: '11号线', badge: '11', color: '#5b3fa8',
    intro: '一圈环线，把老城和天河连成一个环，坐一圈回到原点。',
    span: '环线 · 24 站', trainLower: '#5b3fa8', trainBand: '#bfb0e0', cars: 6, speedScale: 1,
    theme: { platform: '#e8e4f2', tile: '#f3f0fa', pillar: '#b3a6d6', pillarRound: true, edge: '#5b3fa8', lamp: '#f2eeff', sign: '#1a1030' },
    shape: [[23.152, 113.3245], [23.16, 113.36], [23.12, 113.42], [23.09, 113.33], [23.09, 113.25], [23.11, 113.23], [23.15, 113.26], [23.152, 113.3245]],
    approx: true,
    seeds: [
      ['广州东站', '廣州東站', 'Guangzhou East Railway Station', [1, 3]], ['龙口西', '龍口西', 'Longkou West', []], ['华景路', '華景路', 'Huajing Lu', []],
      ['天河公园', '天河公園', 'Tianhe Park', [21]], ['员村', '員村', 'Yuancun', [5]], ['琶洲', '琶洲', 'Pazhou', [8]],
      ['赤沙滘', '赤沙滘', 'Chishajiao', []], ['大塘', '大塘', 'Datang', [3]], ['上涌公园', '上涌公園', 'Shangchong Park', []],
      ['江泰路', '江泰路', 'Jiangtai Lu', [2]], ['燕岗', '燕崗', 'Yangang', []], ['沙涌', '沙涌', 'Shachong', []],
      ['鹤洞东', '鶴洞東', 'Hedong East', [10]], ['芳村', '芳村', 'Fangcun', [1]], ['芳村大道东', '芳村大道東', 'Fangcun Dadao East', []],
      ['如意坊', '如意坊', 'Ruyifang', [6]], ['中山八', '中山八', 'Zhongshanba', [5]], ['彩虹桥', '彩虹橋', 'Caihong Bridge', []],
      ['流花湖公园', '流花湖公園', 'Liuhuahu Park', []], ['广州火车站', '廣州火車站', 'Guangzhou Railway Station', [2, 5, 14]],
      ['梓元岗', '梓元崗', 'Ziyuangang', []], ['云台花园', '雲台花園', 'Yuntai Garden', []], ['沙河', '沙河', 'Shahe', []],
      ['梅东路', '梅東路', 'Meidong Lu', []],
    ],
  }),
  def({
    id: 'line12', name: '12号线', badge: '12', color: '#b58b00',
    intro: '老城东西向的新线，串起二沙岛、东湖和淘金一带。',
    span: '二沙岛 → 槎头 · 10 站（东西段）', trainLower: '#b58b00', trainBand: '#e6d08a', cars: 4, speedScale: 1,
    theme: { platform: '#f2ecdc', tile: '#faf5e8', pillar: '#d3bd8a', pillarRound: false, edge: '#b58b00', lamp: '#fff8e6', sign: '#241c06' },
    shape: [[23.108, 113.32], [23.12, 113.29], [23.14, 113.26], [23.19, 113.25]],
    approx: true,
    seeds: [
      ['二沙岛', '二沙島', 'Ersha Island', []], ['东湖', '東湖', 'Donghu', [6]], ['烈士陵园', '烈士陵園', "Martyrs' Park", [1]],
      ['建设六马路', '建設六馬路', 'Jianshe 6 Malu', []], ['淘金', '淘金', 'Taojin', [5]], ['恒福路', '恒福路', 'Hengfu Lu', []],
      ['云台花园', '雲台花園', 'Yuntai Garden', [11]], ['新市墟', '新市墟', 'Xinshixu', []], ['棠溪', '棠溪', 'Tangxi', []],
      ['槎头', '槎頭', 'Chatou', []],
    ],
  }),
  def({
    id: 'line13', name: '13号线', badge: '13', color: '#8e6b23',
    intro: '从鱼珠往东到新沙，一条横贯黄埔增城的快线。',
    span: '鱼珠 → 新沙 · 11 站', trainLower: '#8e6b23', trainBand: '#d7c08a', cars: 8, speedScale: 1.05,
    theme: { platform: '#efe6d6', tile: '#f8f1e4', pillar: '#c0a878', pillarRound: false, edge: '#8e6b23', lamp: '#fff6e2', sign: '#241a06' },
    shape: [[23.1235, 113.4065], [23.13, 113.48], A.xintang],
    seeds: [
      ['鱼珠', '魚珠', 'Yuzhu', [5]], ['裕丰围', '裕豐圍', 'Yufengwei', []], ['双岗', '雙崗', 'Shuanggang', []],
      ['南海神庙', '南海神廟', 'Nanhai God Temple', []], ['夏园', '夏園', 'Xiayuan', []], ['南岗', '南崗', 'Nangang', []],
      ['沙村', '沙村', 'Shacun', []], ['白江', '白江', 'Baijiang', []], ['新塘', '新塘', 'Xintang', []],
      ['官湖', '官湖', 'Guanhu', []], ['新沙', '新沙', 'Xinsha', []],
    ],
  }),
  def({
    id: 'line14', name: '14号线', badge: '14', color: '#8f2f8f',
    intro: '从嘉禾望岗往北到从化东风，另有一条知识城支线。',
    span: '嘉禾望岗 → 东风 · 13 站', trainLower: '#8f2f8f', trainBand: '#d5a8d5', cars: 6, speedScale: 1.05,
    theme: { platform: '#eee4f0', tile: '#f7f0f8', pillar: '#c4a6c9', pillarRound: false, edge: '#8f2f8f', lamp: '#fdf0ff', sign: '#26102a' },
    shape: [[23.2395, 113.2765], [23.33, 113.33], [23.45, 113.45], A.conghua],
    seeds: [
      ['嘉禾望岗', '嘉禾望崗', 'Jiahewanggang', [2, 3]], ['白云东平', '白雲東平', 'Baiyun Dongping', []], ['夏良', '夏良', 'Xialiang', []],
      ['太和', '太和', 'Taihe', []], ['竹料', '竹料', 'Zhuliao', []], ['钟落潭', '鍾落潭', 'Zhongluotan', []],
      ['马沥', '馬瀝', 'Mali', []], ['新和', '新和', 'Xinhe', []], ['太平', '太平', 'Taiping', []],
      ['神岗', '神崗', 'Shengang', []], ['赤草', '赤草', 'Chicao', []], ['从化客运站', '從化客運站', 'Conghua Coach Terminal', []],
      ['东风', '東風', 'Dongfeng', []],
    ],
  }),
  def({
    id: 'line18', name: '18号线', badge: '18', color: '#0090d0',
    intro: '最快的一条线，从万顷沙一路直插广州东站。',
    span: '万顷沙 → 广州东站 · 9 站', trainLower: '#0090d0', trainBand: '#a9dbf2', cars: 8, speedScale: 1.3,
    theme: { platform: '#e0eef6', tile: '#eef7fc', pillar: '#9fc9df', pillarRound: true, edge: '#0090d0', lamp: '#eaf9ff', sign: '#062330' },
    shape: [[22.72, 113.44], [22.94, 113.36], A.center, A.tianhe, [23.152, 113.3245]],
    approx: true,
    seeds: [
      ['万顷沙', '萬頃沙', 'Wanqingsha', []], ['横沥', '橫瀝', 'Hengli', []], ['番禺广场', '番禺廣場', 'Panyu Square', [3, 22]],
      ['龙潭', '龍潭', 'Longtan', []], ['沙溪', '沙溪', 'Shaxi', []], ['磨碟沙', '磨碟沙', 'Modiesha', [8]],
      ['冼村', '冼村', 'Xiancun', []], ['白云城市中心', '白雲城市中心', 'Baiyun City Center', []], ['广州东站', '廣州東站', 'Guangzhou East Railway Station', [1, 3]],
    ],
  }),
  def({
    id: 'line21', name: '21号线', badge: '21', color: '#f0b400',
    intro: '从员村往东到增城广场，快慢车混跑的一条线。',
    span: '员村 → 增城广场 · 21 站', trainLower: '#f0b400', trainBand: '#ffe08a', cars: 6, speedScale: 1.15,
    theme: { platform: '#f4ecd8', tile: '#fbf6ea', pillar: '#d6c190', pillarRound: false, edge: '#f0b400', lamp: '#fffbea', sign: '#2a2006' },
    shape: [A.tianhe, [23.19, 113.44], [23.25, 113.60], A.zengcheng],
    seeds: [
      ['员村', '員村', 'Yuancun', [5, 11]], ['天河公园', '天河公園', 'Tianhe Park', [11]], ['棠东', '棠東', 'Tangdong', []],
      ['黄村', '黃村', 'Huangcun', [4]], ['大观南路', '大觀南路', 'Daguan Nanlu', []], ['天河智慧城', '天河智慧城', 'Tianhe Smart City', []],
      ['神舟路', '神舟路', 'Shenzhou Lu', []], ['科学城', '科學城', 'Science City', []], ['苏元', '蘇元', 'Suyuan', [6]],
      ['水西', '水西', 'Shuixi', []], ['长平', '長平', 'Changping', []], ['金坑', '金坑', 'Jinkeng', []],
      ['镇龙西', '鎮龍西', 'Zhenlong West', []], ['镇龙', '鎮龍', 'Zhenlong', [14]], ['中新', '中新', 'Zhongxin', []],
      ['坑贝', '坑貝', 'Kengbei', []], ['凤岗', '鳳崗', 'Fenggang', []], ['朱村', '朱村', 'Zhucun', []],
      ['山田', '山田', 'Shantian', []], ['钟岗', '鍾崗', 'Zhonggang', []], ['增城广场', '增城廣場', 'Zengcheng Square', []],
    ],
  }),
  def({
    id: 'line22', name: '22号线', badge: '22', color: '#9c3a2f',
    intro: '从番禺广场往北到白鹅潭的一条市域快线。',
    span: '番禺广场 → 白鹅潭 · 7 站', trainLower: '#9c3a2f', trainBand: '#dda79f', cars: 8, speedScale: 1.3,
    theme: { platform: '#f0e4de', tile: '#f9f0ec', pillar: '#cfa79c', pillarRound: true, edge: '#9c3a2f', lamp: '#fff2ee', sign: '#2a120e' },
    shape: [A.panyu, [22.99, 113.30], [23.05, 113.24], [23.10, 113.24]],
    approx: true,
    seeds: [
      ['番禺广场', '番禺廣場', 'Panyu Square', [3, 18]], ['市广路', '市廣路', 'Shiguang Lu', []], ['陈头岗', '陳頭崗', 'Chentougang', []],
      ['广州南站', '廣州南站', 'Guangzhou South Railway Station', [2, 7], 1], ['西塱', '西塱', 'Xilang', [1], 1],
      ['芳村', '芳村', 'Fangcun', [1, 11]], ['白鹅潭', '白鵝潭', 'Baie Tan', []],
    ],
  }),
];
