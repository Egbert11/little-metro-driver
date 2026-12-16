/** 动作 → 按键（KeyboardEvent.code）。游戏可以在默认表上增删动作。 */
export type KeyBindings = Record<string, readonly string[]>;

export const DEFAULT_BINDINGS = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
  interact: ['KeyE', 'Space'],
  cancel: ['Escape'],
} as const satisfies KeyBindings;

export type PointerState = {
  /** 相对视口的指针位置（clientX/clientY）。 */
  x: number;
  y: number;
  /** 左键是否按住。 */
  down: boolean;
  /** 本帧左键在画布上点下（只在这一帧为 true）。 */
  clicked: boolean;
  /** 本帧右键在画布上点下。 */
  rightClicked: boolean;
};

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement
  && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * PC 键鼠输入：按「动作」查询而不是按「键」查询，改键只改绑定表。
 * `pressed`/`clicked` 是边沿信号，只在按下后的那一帧为 true；GameApp 每帧末尾调用 endFrame 清掉。
 */
export class Input {
  readonly pointer: PointerState = { x: 0, y: 0, down: false, clicked: false, rightClicked: false };
  private readonly heldKeys = new Set<string>();
  private readonly pressedKeys = new Set<string>();
  private bindings: KeyBindings;
  private readonly cleanups: (() => void)[] = [];

  constructor(canvas: HTMLElement, bindings: KeyBindings = DEFAULT_BINDINGS) {
    this.bindings = bindings;
    this.listen(window, 'keydown', (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      if (!event.repeat) this.pressedKeys.add(event.code);
      this.heldKeys.add(event.code);
      if (this.isBound(event.code)) event.preventDefault();
    });
    this.listen(window, 'keyup', (event: KeyboardEvent) => { this.heldKeys.delete(event.code); });
    // 切走窗口时松开所有键，避免角色一直往前走。
    this.listen(window, 'blur', () => { this.heldKeys.clear(); this.pointer.down = false; });
    this.listen(window, 'pointermove', (event: PointerEvent) => { this.pointer.x = event.clientX; this.pointer.y = event.clientY; });
    this.listen(canvas, 'pointerdown', (event: PointerEvent) => {
      this.pointer.x = event.clientX; this.pointer.y = event.clientY;
      if (event.button === 0) { this.pointer.down = true; this.pointer.clicked = true; }
      if (event.button === 2) this.pointer.rightClicked = true;
    });
    this.listen(window, 'pointerup', (event: PointerEvent) => { if (event.button === 0) this.pointer.down = false; });
    this.listen(canvas, 'contextmenu', (event: Event) => event.preventDefault());
  }

  setBindings(bindings: KeyBindings): void {
    this.bindings = bindings;
  }

  /** 动作对应的任一键正按住。 */
  held(action: string): boolean {
    return (this.bindings[action] ?? []).some(code => this.heldKeys.has(code));
  }

  /** 动作在本帧刚按下。 */
  pressed(action: string): boolean {
    return (this.bindings[action] ?? []).some(code => this.pressedKeys.has(code));
  }

  /**
   * 移动方向（已归一化）：x 向右、z 向下（屏幕下方 = 世界 +Z，默认相机朝 -Z 看）。
   * 没有输入时返回 {0,0}。
   */
  move(): { x: number; z: number } {
    const x = Number(this.held('right')) - Number(this.held('left'));
    const z = Number(this.held('down')) - Number(this.held('up'));
    const length = Math.hypot(x, z);
    return length ? { x: x / length, z: z / length } : { x: 0, z: 0 };
  }

  endFrame(): void {
    this.pressedKeys.clear();
    this.pointer.clicked = false;
    this.pointer.rightClicked = false;
  }

  dispose(): void {
    for (const cleanup of this.cleanups) cleanup();
    this.cleanups.length = 0;
  }

  private isBound(code: string): boolean {
    return Object.values(this.bindings).some(codes => codes.includes(code));
  }

  private listen<E extends Event>(target: EventTarget, type: string, handler: (event: E) => void): void {
    target.addEventListener(type, handler as EventListener);
    this.cleanups.push(() => target.removeEventListener(type, handler as EventListener));
  }
}
