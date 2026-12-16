import type { Intent } from './world';

export type TouchHoldAction = 'forward' | 'brake';
export type TouchTapAction = 'left' | 'right' | 'horn';

export type TouchInputController = {
  setHold(action: TouchHoldAction, active: boolean): void;
  triggerTap(action: TouchTapAction): void;
  clear(): void;
  consumeIntent(): Intent;
  isHolding(action: TouchHoldAction): boolean;
};

/** Pure touch virtual control state shared between HUD buttons and readIntent. */
export function createTouchInput(): TouchInputController {
  const holds: Record<TouchHoldAction, boolean> = { forward: false, brake: false };
  const taps: Record<TouchTapAction, number> = { left: 0, right: 0, horn: 0 };

  return {
    setHold(action, active) {
      holds[action] = active;
    },
    triggerTap(action) {
      taps[action] += 1;
    },
    clear() {
      holds.forward = false;
      holds.brake = false;
      taps.left = 0;
      taps.right = 0;
      taps.horn = 0;
    },
    consumeIntent(): Intent {
      const left = taps.left > 0;
      const right = taps.right > 0;
      const horn = taps.horn > 0;
      if (left) taps.left -= 1;
      if (right) taps.right -= 1;
      if (horn) taps.horn -= 1;
      return {
        forward: holds.forward,
        brake: holds.brake,
        left,
        right,
        horn,
        view: false,
      };
    },
    isHolding(action) {
      return holds[action];
    },
  };
}

export function mergeIntents(keyboard: Intent, touch: Intent): Intent {
  return {
    forward: keyboard.forward || touch.forward,
    brake: keyboard.brake || touch.brake,
    left: keyboard.left || touch.left,
    right: keyboard.right || touch.right,
    horn: keyboard.horn || touch.horn,
    view: Boolean(keyboard.view || touch.view),
  };
}

export const touchControls = createTouchInput();
