import type { City } from '../logic/lines';
import type { PosterSpec } from './textures';

/** 海报按线路所在城市切换：广州讲羊城地铁史，深圳讲鹏城地铁史与海边地标 */

/** 沿途海报内容：轻松的广告、英语小课堂、地铁小知识（按顺序轮流出现） */
export const POSTERS_GZ: PosterSpec[] = [
  { kind: 'history', icon: '🚇', title: '1997年6月28日', sub: '一号线首段（西塱—黄沙）开通，是广州第一条地铁！', color: '#f3c623' },
  { kind: 'english', icon: '👋', title: 'Hello! 你好', sub: '见到朋友说 Hello', color: '#6f9fc9' },
  { kind: 'ad', icon: '🥟', title: '早茶时间', sub: '虾饺 · 烧卖 · 叉烧包，一起饮茶啦', color: '#d9776a' },
  { kind: 'english', icon: '🔴', title: 'Red 红色', sub: 'An apple is red.', color: '#e2574c' },
  { kind: 'history', icon: '🎉', title: '1999年6月28日', sub: '一号线全线开通，从西塱一直开到广州东站', color: '#f3c623' },
  { kind: 'ad', icon: '🗼', title: '广州塔', sub: 'Canton Tower · 大家都叫它“小蛮腰”', color: '#a58ac2' },
  { kind: 'english', icon: '🔵', title: 'Blue 蓝色', sub: 'The sky is blue.', color: '#4f86c6' },
  { kind: 'history', icon: '📏', title: '全长约18.5公里', sub: '一号线一共有16个车站', color: '#f3c623' },
  { kind: 'english', icon: '🙏', title: 'Thank you! 谢谢', sub: '别人帮助你，要说 Thank you', color: '#7bbf9a' },
  { kind: 'ad', icon: '🦁', title: '广州动物园', sub: "Let's go to the zoo! 周末去看狮子", color: '#e9a45b' },
  { kind: 'english', icon: '🟢', title: 'Green 绿色', sub: 'The leaf is green.', color: '#5cae5c' },
  { kind: 'history', icon: '⚡', title: '地铁靠电来跑', sub: '车顶的受电弓从上面的电线取电', color: '#f3c623' },
  { kind: 'english', icon: '🚉', title: 'Station 车站', sub: 'The train stops at the station.', color: '#6f9fc9' },
  { kind: 'ad', icon: '🌺', title: '木棉花开', sub: '木棉花是广州的市花，春天红彤彤', color: '#d9776a' },
  { kind: 'english', icon: '🟡', title: 'Yellow 黄色', sub: 'Line 1 is yellow!', color: '#e0b21e' },
  { kind: 'history', icon: '🏯', title: '陈家祠', sub: '一百多年前建成的岭南建筑，雕刻很漂亮', color: '#f3c623' },
  { kind: 'english', icon: '1️⃣', title: 'One Two Three', sub: '一 二 三，跟我一起数', color: '#a58ac2' },
  { kind: 'ad', icon: '🥛', title: '每天喝牛奶', sub: 'Milk makes me strong! 长高高', color: '#6fb6d9' },
  { kind: 'history', icon: '🟨', title: '黄线外候车', sub: '先下后上，排队上车，不挤不推', color: '#f3c623' },
  { kind: 'english', icon: '🎫', title: 'Ticket 车票', sub: 'Please show your ticket.', color: '#7bbf9a' },
  { kind: 'ad', icon: '📚', title: '多读绘本', sub: 'Read a book every day 每天读一本', color: '#e9a45b' },
  { kind: 'english', icon: '🌞', title: 'Good morning!', sub: '早上好！早上见面这样说', color: '#e0b21e' },
  { kind: 'history', icon: '🔁', title: '公园前站', sub: '一号线和二号线在这里换乘', color: '#f3c623' },
  { kind: 'english', icon: '🚪', title: 'Door 车门', sub: 'The doors are opening.', color: '#6f9fc9' },
  { kind: 'ad', icon: '🚲', title: '绿色出行', sub: 'Go green! 坐地铁、骑单车', color: '#5cae5c' },
  { kind: 'english', icon: '👋', title: 'Goodbye! 再见', sub: '分开的时候说 Goodbye', color: '#d9776a' },
];


/** 深圳版海报：线路开通时间、鹏城地标与海边生活 */
export const POSTERS_SZ: PosterSpec[] = [
  { kind: 'history', icon: '🚇', title: '2004年12月28日', sub: '深圳地铁第一期通车：1号线罗湖—世界之窗，深圳有了地铁', color: '#00b140' },
  { kind: 'english', icon: '👋', title: 'Hello! 你好', sub: '见到朋友说 Hello', color: '#6f9fc9' },
  { kind: 'ad', icon: '🌊', title: '深圳湾公园', sub: '沿海骑行道，傍晚能看日落和候鸟', color: '#4f86c6' },
  { kind: 'english', icon: '🔴', title: 'Red 红色', sub: 'An apple is red.', color: '#e2574c' },
  { kind: 'history', icon: '🏅', title: '2011年6月', sub: '2号线、3号线、5号线通车，迎接世界大学生运动会', color: '#00a9e0' },
  { kind: 'ad', icon: '🏙️', title: '平安金融中心', sub: '599 米高，站在楼顶能看见整个深圳', color: '#7a2582' },
  { kind: 'english', icon: '🔵', title: 'Blue 蓝色', sub: 'The sea is blue.', color: '#4f86c6' },
  { kind: 'history', icon: '📅', title: '2020年', sub: '6号线、10号线开通，光明和平湖也能坐地铁了', color: '#00a88f' },
  { kind: 'english', icon: '🙏', title: 'Thank you! 谢谢', sub: '别人帮助你，要说 Thank you', color: '#7bbf9a' },
  { kind: 'ad', icon: '🎡', title: '世界之窗', sub: 'Window of the World · 一天走遍全世界', color: '#e9a45b' },
  { kind: 'english', icon: '🟢', title: 'Green 绿色', sub: 'The leaf is green.', color: '#5cae5c' },
  { kind: 'history', icon: '🚄', title: '2022年', sub: '12号线、14号线、16号线开通，东部快线直达坪山', color: '#a05eb5' },
  { kind: 'english', icon: '🚉', title: 'Station 车站', sub: 'The train stops at the station.', color: '#6f9fc9' },
  { kind: 'ad', icon: '🏖️', title: '大梅沙海滨', sub: '坐8号线去看海，沙滩上堆城堡', color: '#6fb6d9' },
  { kind: 'english', icon: '🟡', title: 'Yellow 黄色', sub: 'The sun is yellow.', color: '#e0b21e' },
  { kind: 'history', icon: '🌳', title: '莲花山公园', sub: '山顶能看到市民中心和整条中轴线', color: '#5cae5c' },
  { kind: 'english', icon: '1️⃣', title: 'One Two Three', sub: '一 二 三，跟我一起数', color: '#a58ac2' },
  { kind: 'ad', icon: '🦩', title: '红树林保护区', sub: '冬天有很多候鸟飞来深圳湾过冬', color: '#d9776a' },
  { kind: 'history', icon: '🟨', title: '黄线外候车', sub: '先下后上，排队上车，不挤不推', color: '#f3c623' },
  { kind: 'english', icon: '🎫', title: 'Ticket 车票', sub: 'Please show your ticket.', color: '#7bbf9a' },
  { kind: 'ad', icon: '🛰️', title: '华强北', sub: '电子第一街，小小零件能拼出大机器', color: '#4f86c6' },
  { kind: 'english', icon: '🌞', title: 'Good morning!', sub: '早上好！早上见面这样说', color: '#e0b21e' },
  { kind: 'history', icon: '🛣️', title: '17 条线路', sub: '深圳地铁已经连成一张大网，最远的站能坐到深莞边界', color: '#00b140' },
  { kind: 'english', icon: '🚪', title: 'Door 车门', sub: 'The doors are opening.', color: '#6f9fc9' },
  { kind: 'ad', icon: '🚲', title: '绿色出行', sub: 'Go green! 坐地铁、骑单车', color: '#5cae5c' },
  { kind: 'english', icon: '👋', title: 'Goodbye! 再见', sub: '分开的时候说 Goodbye', color: '#d9776a' },
];

export const POSTERS = POSTERS_GZ;

/** City-specific posters are reserved for Guangzhou and Shenzhen. Other cities use shared metro and English content. */
export const POSTERS_GENERAL: PosterSpec[] = [
  { kind: 'english', icon: '👋', title: 'Hello! 你好', sub: '见到朋友说 Hello', color: '#6f9fc9' },
  { kind: 'english', icon: '🔴', title: 'Red 红色', sub: 'An apple is red.', color: '#e2574c' },
  { kind: 'history', icon: '🚉', title: '先下后上', sub: '排队候车，不挤不推', color: '#f3c623' },
  { kind: 'english', icon: '🙏', title: 'Thank you! 谢谢', sub: '别人帮助你，要说 Thank you', color: '#7bbf9a' },
  { kind: 'history', icon: '🟨', title: '安全候车', sub: '请站在安全线内等候列车', color: '#f3c623' },
  { kind: 'english', icon: '🔵', title: 'Blue 蓝色', sub: 'The sky is blue.', color: '#4f86c6' },
  { kind: 'english', icon: '🎫', title: 'Ticket 车票', sub: 'Please show your ticket.', color: '#7bbf9a' },
  { kind: 'history', icon: '🚪', title: '小心车门', sub: '列车到站后，请先下车再上车', color: '#e9a45b' },
];

export function postersForCity(city: City): PosterSpec[] {
  if (city === 'gz') return POSTERS_GZ;
  if (city === 'sz') return POSTERS_SZ;
  return POSTERS_GENERAL;
}
