export type TickCallback = (deltaTime: number, elapsedTime: number) => void;

/**
 * RenderLoop
 * Manages requestAnimationFrame updates and pauses execution when the browser tab is hidden.
 */
export class RenderLoop {
  private isRunning: boolean = false;
  private isTabVisible: boolean = true;
  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private elapsedTime: number = 0;
  private callbacks: Set<TickCallback> = new Set();
  private onVisibilityChangeBound: () => void;

  constructor() {
    this.onVisibilityChangeBound = this.handleVisibilityChange.bind(this);
    document.addEventListener('visibilitychange', this.onVisibilityChangeBound);
  }

  public add(callback: TickCallback): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.scheduleFrame();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private scheduleFrame(): void {
    if (!this.isRunning || !this.isTabVisible) return;
    this.animationFrameId = requestAnimationFrame(this.tick.bind(this));
  }

  private tick(now: number): void {
    if (!this.isRunning || !this.isTabVisible) return;

    const delta = Math.min((now - this.lastTime) / 1000, 0.1); // clamp to prevent delta spike
    this.lastTime = now;
    this.elapsedTime += delta;

    for (const callback of this.callbacks) {
      callback(delta, this.elapsedTime);
    }

    this.scheduleFrame();
  }

  private handleVisibilityChange(): void {
    this.isTabVisible = !document.hidden;

    if (this.isTabVisible) {
      // Resume loop with fresh timestamp to avoid delta spike
      this.lastTime = performance.now();
      if (this.isRunning) {
        this.scheduleFrame();
      }
    } else {
      // Pause loop when hidden to conserve GPU/CPU resources
      if (this.animationFrameId !== null) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    }
  }

  public dispose(): void {
    this.stop();
    this.callbacks.clear();
    document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);
  }
}
