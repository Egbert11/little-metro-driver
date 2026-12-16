import * as THREE from 'three';

const FONT = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

export function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function fitText(g: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, weight = '700', family = FONT) {
  let s = size;
  do { g.font = `${weight} ${s}px ${family}`; s -= 2; } while (g.measureText(text).width > maxWidth && s > 10);
}

/** 悬挂站名牌：左侧黄色“1”号线标志，中文站名 + 英文站名 */
export function stationSign(zh: string, en: string, lineColor: string, badge = '1', ink = '#1f2a3a'): THREE.CanvasTexture {
  return canvasTexture(1024, 256, g => {
    g.fillStyle = ink; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = lineColor; g.fillRect(0, 0, 200, 256);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, badge, 168, badge.length > 2 ? 74 : 150, '900'); g.fillText(badge, 100, 132);
    g.fillStyle = '#ffffff'; g.textAlign = 'left';
    fitText(g, zh, 780, 120, '800'); g.fillText(zh, 235, 100);
    fitText(g, en, 780, 54, '600'); g.fillStyle = '#d9e2ef'; g.fillText(en, 238, 200);
  });
}

/** 站台墙上的大站名 */
export function wallName(zh: string, en: string, lineColor: string, tile = '#f7f3ea'): THREE.CanvasTexture {
  return canvasTexture(1024, 384, g => {
    g.fillStyle = tile; g.fillRect(0, 0, 1024, 384);
    g.fillStyle = lineColor; g.fillRect(0, 300, 1024, 40);
    g.fillStyle = '#26303d'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, zh, 940, 190, '900'); g.fillText(zh, 512, 140);
    fitText(g, en, 940, 60, '600'); g.fillStyle = '#4d5867'; g.fillText(en, 512, 262);
  });
}

/** 单词卡：大表情图 + 字母 + 英文 + 中文 */
export function wordCard(letter: string, en: string, zh: string, emoji: string): THREE.CanvasTexture {
  return canvasTexture(512, 640, g => {
    roundRect(g, 8, 8, 496, 624, 64); g.fillStyle = '#fffaf0'; g.fill();
    g.lineWidth = 16; g.strokeStyle = '#f3a73b'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `230px ${EMOJI_FONT}`; g.fillText(emoji, 256, 220);
    g.fillStyle = '#e2574c'; g.font = `900 96px ${FONT}`; g.fillText(`${letter} ${letter.toLowerCase()}`, 256, 410);
    g.fillStyle = '#26303d'; fitText(g, en, 440, 78, '800'); g.fillText(en, 256, 500);
    g.fillStyle = '#6a7583'; g.font = `700 54px ${FONT}`; g.fillText(zh, 256, 576);
  });
}

/** 车头线路徽标 */
export function lineBadge(color: string, text = '1'): THREE.CanvasTexture {
  return canvasTexture(128, 128, g => {
    g.fillStyle = color; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, text, 86, text.length > 2 ? 40 : 88, '900'); g.fillText(text, 64, 68);
  });
}

/** 车头终点站显示屏（橙色 LED 字） */
export function destinationBoard(text: string): THREE.CanvasTexture {
  return canvasTexture(512, 96, g => {
    g.fillStyle = '#121418'; g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#ffae2b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, text, 480, 64, '800'); g.fillText(text, 256, 52);
  });
}

/** 隧道口上方的字 */
export function portalSign(color = '#f3c623', name = '1号线', city = '广州'): THREE.CanvasTexture {
  return canvasTexture(1024, 192, g => {
    g.fillStyle = color; g.fillRect(0, 0, 1024, 192);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const text = `${city}地铁 ${name}`;
    fitText(g, text, 960, 92, '900'); g.fillText(text, 512, 100);
  });
}

export type PosterSpec = { kind: 'ad' | 'english' | 'history'; icon: string; title: string; sub: string; color: string };

/** 隧道墙上的海报：彩色底、大图标、标题和一行说明 */
export function poster(spec: PosterSpec): THREE.CanvasTexture {
  return canvasTexture(768, 512, g => {
    const tag = spec.kind === 'ad' ? '广告 AD' : spec.kind === 'english' ? '学英语 English' : '地铁小知识';
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 768, 512);
    g.fillStyle = spec.color; roundRect(g, 14, 14, 740, 484, 30); g.fill();
    g.fillStyle = '#fffaf0'; roundRect(g, 34, 92, 700, 388, 22); g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.font = `800 40px ${FONT}`; g.fillText(tag, 44, 54);
    g.textAlign = 'center';
    g.font = `150px ${EMOJI_FONT}`; g.fillText(spec.icon, 384, 196);
    g.fillStyle = '#26303d'; fitText(g, spec.title, 660, 74, '900'); g.fillText(spec.title, 384, 330);
    g.fillStyle = '#5a6574'; fitText(g, spec.sub, 660, 40, '700'); g.fillText(spec.sub, 384, 420);
  });
}
