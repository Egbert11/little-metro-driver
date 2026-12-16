export type Updatable = {
  update: (delta: number, elapsed: number) => void;
};

const DEFAULT_FPS_LIMIT = 60;
/** 超过该间隔视为切后台后恢复：重置帧调度基准，不补算隐藏期间积压的帧。 */
const RESUME_GAP_MS = 250;
/** 单帧最大推进秒数，防止卡顿后一步跨太远。 */
const MAX_DELTA = 0.1;

/**
 * 主循环：由 requestAnimationFrame 提供时机，再按帧率上限节流。
 * 节流用「累计时间 + 余量保留」：60Hz 屏幕上设 45 FPS 时不会退化成 30 FPS。
 */
export class GameLoop {
  private updatables: Updatable[] = [];
  private rafId = 0;
  private lastTick = 0;
  private lastFrame = 0;
  private accumulator = 0;
  private fpsLimit = DEFAULT_FPS_LIMIT;
  private running = false;

  add(updatable: Updatable): void {
    this.updatables.push(updatable);
  }

  /** 帧率上限；非法值保持当前上限。 */
  setFrameRateLimit(fps: number): void {
    if (!Number.isFinite(fps) || fps <= 0 || fps === this.fpsLimit) return;
    this.fpsLimit = fps;
    this.accumulator = 0;
    this.lastTick = performance.now();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTick = performance.now();
    this.lastFrame = this.lastTick;
    this.accumulator = 0;
    const tick = (now: number) => {
      if (!this.running) return;
      const sinceTick = now - this.lastTick;
      this.lastTick = now;
      const resume = sinceTick > RESUME_GAP_MS;
      if (resume) this.accumulator = 0;
      this.accumulator += sinceTick;
      const budget = 1000 / this.fpsLimit;
      if (this.accumulator < budget) {
        this.rafId = requestAnimationFrame(tick);
        return;
      }
      this.accumulator %= budget;
      const interval = resume ? 0 : now - this.lastFrame;
      this.lastFrame = now;
      const delta = Math.min(interval / 1000, MAX_DELTA);
      for (const u of this.updatables) u.update(delta, now / 1000);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }
}
