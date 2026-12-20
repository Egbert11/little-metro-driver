/** 用站点数据拼出三语播报文字（没有录音的线路走浏览器语音合成）。 */
import { CITY_EN_NAMES, CITY_NAMES, CITY_YUE_NAMES, CITY_COUNTRY, type City, type Station } from '../logic/lines';

const MANDARIN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '二十一', '二十二'];
const CANTONESE_NUM = MANDARIN_NUM;

const lineWord = (n: number) => (n === 0 ? 'APM' : `${n}号线`);

function transferZh(list: number[]): string {
  if (!list.length) return '';
  return `可换乘${list.map(lineWord).join('、')}。`;
}
function transferYue(list: number[]): string {
  if (!list.length) return '';
  return `可以轉乘${list.map(n => (n === 0 ? 'APM' : `${CANTONESE_NUM[n]}號綫`)).join('、')}。`;
}
function transferEn(list: number[]): string {
  if (!list.length) return '';
  const parts = list.map(n => (n === 0 ? 'the APM line' : `Line ${n}`));
  return parts.length > 1 ? `Transfer to ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}. ` : `Transfer to ${parts[0]}. `;
}

/** 到站播报（三条语言文本） */
const englishOnly = (city: City) => CITY_COUNTRY[city] !== 'cn';

export function arrivalText(station: Station, terminal: boolean, city: City = 'gz') {
  const head = terminal ? `${station.zh}站到了，这是本次列车的终点站。` : `${station.zh}站到了。`;
  const tail = terminal ? '请全部乘客带好随身物品下车。' : '下车的乘客请带好随身物品。';
  const text = {
    m: `${head}${transferZh(station.transfer)}${tail}`,
    c: `${terminal ? `${station.hk}站到喇，呢度係本次列車嘅終點站。` : `${station.hk}站到喇。`}${transferYue(station.transfer)}${terminal ? '請全部乘客帶齊隨身物品落車。' : '落車嘅乘客請帶齊隨身物品。'}`,
    e: `We are now at ${station.en}${terminal ? ', the terminal of this train' : ''}. ${transferEn(station.transfer)}${terminal ? 'Please take all your belongings.' : 'Please take your belongings.'}`,
  };
  return englishOnly(city) ? { m: '', c: '', e: text.e } : text;
}

/** 出发后的“下一站”播报 */
export function nextText(station: Station, terminal: boolean, city: City = 'gz') {
  const text = {
    m: `下一站，${station.zh}。${transferZh(station.transfer)}${terminal ? '是本次列车的终点站。' : ''}`,
    c: `下一站，${station.hk}。${transferYue(station.transfer)}${terminal ? '係本次列車嘅終點站。' : ''}`,
    e: `The next station is ${station.en}. ${transferEn(station.transfer)}${terminal ? 'This is the terminal of this train.' : ''}`,
  };
  return englishOnly(city) ? { m: '', c: '', e: text.e } : text;
}

const YUE_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '二十一', '二十二'];
/** “6号线” → “六號綫”，APM 原样 */
export function yueLineName(name: string): string {
  const m = /^(\d+)号线$/.exec(name);
  return m ? `${YUE_NUM[Number(m[1])]}號綫` : name;
}

/** 上车欢迎词（每条线用自己的城市、线路名和终点站） */
export function welcomeText(name: string, last: Station, city: City = 'gz') {
  const zh = CITY_NAMES[city];
  const yue = CITY_YUE_NAMES[city];
  const en = CITY_EN_NAMES[city];
  const text = {
    m: `欢迎乘坐${zh}地铁${name}，本次列车开往${last.zh}。列车运行中，请站稳扶好。`,
    c: `歡迎乘搭${yue}地鐵${yueLineName(name)}，本次列車開往${last.hk}。列車行駛期間，請企穩扶好。`,
    e: `Welcome to ${en} Metro ${name}. This train is bound for ${last.en}. Please hold the handrail.`,
  };
  return englishOnly(city) ? { m: '', c: '', e: text.e } : text;
}
