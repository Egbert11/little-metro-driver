/** 到站小游戏的种类（玩法在界面层实现，逻辑只管抽题与放行） */
export const GAME_KINDS = ['memory', 'sequence', 'count', 'piece', 'difference', 'word', 'math', 'hanzi'] as const;
export type GameKind = (typeof GAME_KINDS)[number];
export const GAME_NAMES: Record<GameKind, string> = {
  memory: '翻牌记忆', sequence: '找规律', count: '数一数', piece: '拼拼图',
  difference: '找茬', word: '英语单词', math: '加减法', hanzi: '认识汉字',
};
