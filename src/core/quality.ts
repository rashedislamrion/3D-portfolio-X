/**
 * Quality & Performance Tier Management
 * Handles DPR capping, hardware capability scaling, adaptive dynamic tiering,
 * and prefers-reduced-motion checks.
 */

export type QualityTier = 'high' | 'medium' | 'low';

export interface QualityConfig {
  tier: QualityTier;
  maxDpr: number;
  antialias: boolean;
  powerPreference: WebGLPowerPreference;
  reducedMotion: boolean;
  terrainSubdivisions: number;
  shadowMapSize: number;
  grassTuftsCount: number;
  isMobile: boolean;
  isWeakDevice: boolean;
}

export function detectIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 820;
  return isTouch && isSmallScreen;
}

export function detectIsWeakDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 4;
  const deviceMemory = (navigator as any).deviceMemory || 8;
  return cores < 4 || deviceMemory < 2;
}

export function getConfigForTier(tier: QualityTier): QualityConfig {
  const isReducedMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const isMobile = detectIsMobile();
  const isWeak = detectIsWeakDevice();

  switch (tier) {
    case 'low':
      return {
        tier: 'low',
        maxDpr: 1.0,
        antialias: false,
        powerPreference: 'low-power',
        reducedMotion: isReducedMotion,
        terrainSubdivisions: 80,
        shadowMapSize: 512,
        grassTuftsCount: 6,
        isMobile,
        isWeakDevice: isWeak,
      };
    case 'medium':
      return {
        tier: 'medium',
        maxDpr: Math.min(window.devicePixelRatio || 1, 1.5),
        antialias: true,
        powerPreference: 'default',
        reducedMotion: isReducedMotion,
        terrainSubdivisions: 120,
        shadowMapSize: 1024,
        grassTuftsCount: 10,
        isMobile,
        isWeakDevice: isWeak,
      };
    case 'high':
    default:
      return {
        tier: 'high',
        maxDpr: Math.min(window.devicePixelRatio || 1, 2.0),
        antialias: true,
        powerPreference: 'high-performance',
        reducedMotion: isReducedMotion,
        terrainSubdivisions: 160,
        shadowMapSize: 2048,
        grassTuftsCount: 18,
        isMobile,
        isWeakDevice: isWeak,
      };
  }
}

export function getSystemQualityConfig(): QualityConfig {
  const isMobile = detectIsMobile();
  const isWeak = detectIsWeakDevice();

  let initialTier: QualityTier = 'high';
  if (isMobile && isWeak) {
    initialTier = 'low';
  } else if (isMobile || isWeak) {
    initialTier = 'medium';
  }

  return getConfigForTier(initialTier);
}

export function observeReducedMotion(callback: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listener = (event: MediaQueryListEvent) => callback(event.matches);

  mediaQuery.addEventListener('change', listener);
  return () => mediaQuery.removeEventListener('change', listener);
}

/**
 * Adaptive Quality Manager
 * Monitors runtime frame rate and dynamically steps down quality if FPS stays under 30.
 */
export class AdaptiveQualityManager {
  private currentTier: QualityTier;
  private currentConfig: QualityConfig;
  private listeners: Set<(config: QualityConfig) => void> = new Set();

  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private lowFpsStreak: number = 0;
  private isAdaptiveEnabled: boolean = true;

  constructor() {
    this.currentConfig = getSystemQualityConfig();
    this.currentTier = this.currentConfig.tier;
  }

  public getConfig(): QualityConfig {
    return this.currentConfig;
  }

  public getTier(): QualityTier {
    return this.currentTier;
  }

  public subscribe(listener: (config: QualityConfig) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public setTier(tier: QualityTier): void {
    if (this.currentTier === tier) return;
    this.currentTier = tier;
    this.currentConfig = getConfigForTier(tier);
    console.log(`[AdaptiveQuality] Switched to ${tier} quality tier:`, this.currentConfig);
    this.listeners.forEach((cb) => cb(this.currentConfig));
  }

  public update(_deltaTime?: number): void {
    if (!this.isAdaptiveEnabled) return;

    this.frameCount++;
    const now = performance.now();
    const elapsed = now - this.lastTime;

    // Evaluate FPS window every 2.5 seconds
    if (elapsed >= 2500) {
      const fps = (this.frameCount * 1000) / elapsed;
      this.frameCount = 0;
      this.lastTime = now;

      // If FPS stays below 30 for 2 consecutive windows, step down quality tier
      if (fps < 30) {
        this.lowFpsStreak++;
        if (this.lowFpsStreak >= 2) {
          this.stepDownTier();
          this.lowFpsStreak = 0;
        }
      } else {
        this.lowFpsStreak = Math.max(0, this.lowFpsStreak - 1);
      }
    }
  }

  private stepDownTier(): void {
    if (this.currentTier === 'high') {
      this.setTier('medium');
    } else if (this.currentTier === 'medium') {
      this.setTier('low');
      this.isAdaptiveEnabled = false; // reached lowest tier
    }
  }

  public dispose(): void {
    this.listeners.clear();
  }
}

export const isMobileDevice = detectIsMobile;
export const isDeviceWeak = detectIsWeakDevice;

