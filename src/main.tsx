import { defineGame } from '@kit/app/game';
import { startGame } from '@kit/app/startGame';
import { DEFAULT_BINDINGS } from '@kit/engine/input/Input';
import meta from '../game.json';
import { createWorld, step, type GameEvent, type Intent, type World } from './logic/world';
import { isLineId, type LineId } from './logic/lines';
import { mergeIntents, touchControls } from './logic/touchInput';
import { createView } from './view/scene';
import { GameHud } from './ui/Hud';

/** 上次选的线路（存在本机），默认一号线 */
function storedLine(): LineId {
  try { const value = localStorage.getItem('gz-metro-line') ?? ''; return isLineId(value) ? value : 'line1'; } catch { return 'line1'; }
}

/**
 * 换了线路就丢掉上一条线路的存档。
 * 必须在读档之前执行：离开页面时存档会回写，所以不能只靠 resetSave 删除。
 */
const selected = storedLine();
try {
  const stamped = localStorage.getItem('gz-metro-save-line');
  if (stamped !== selected) {
    localStorage.removeItem('proto-save:gz-metro-line1');
    localStorage.setItem('gz-metro-save-line', selected);
  }
} catch { /* 只影响存档判断 */ }

const game = defineGame<World, Intent, GameEvent>({
  id: meta.id,
  title: meta.title,
  save: { version: 4, migrate: (data, from) => {
    if (from === 3) return { ...(data as World), line: 'line1' };
    if (from === 2) return { ...(data as World), line: 'line1', minigameOn: false, stationDone: true, game: '' as const };
    return null;
  } },
  engine: { camera: { mode: 'fixed', position: { x: 0, y: 9, z: -24 }, lookAt: { x: 0, y: 1.6, z: 16 }, projection: 'perspective', fov: 58 }, background: '#a9dcf2' },
  bindings: { ...DEFAULT_BINDINGS, horn: ['Space', 'KeyH'], view: ['KeyC', 'KeyV'], interact: ['KeyE'] },
  audio: {
    sounds: { star: 'coin', word: 'sparkle', bump: 'bump', lane: 'whoosh', tooFast: 'knock', finish: 'win', taskDone: 'success' },
  },
  createWorld: () => createWorld(undefined, selected),
  readIntent: input => mergeIntents({
    forward: input.held('up'),
    brake: input.held('down'),
    left: input.pressed('left'),
    right: input.pressed('right'),
    horn: input.pressed('horn'),
    view: input.pressed('view'),
  }, touchControls.consumeIntent()),
  step,
  createView,
  Hud: GameHud,
});

startGame(game);
