import * as THREE from 'three';
import { getSystemQualityConfig } from './quality.ts';

export interface RendererOptions {
  dprCap?: number;
  onContextLost?: () => void;
  onResize?: (width: number, height: number) => void;
}

/**
 * Checks if WebGL is available in the current browser environment.
 */
export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Core WebGL Renderer
 * Full-screen fixed WebGLRenderer with ACESFilmic tone mapping, sRGB output, soft shadows,
 * DPR capped at 2, debounced resize handling, and context loss resilience.
 */
export class CoreRenderer {
  public renderer: THREE.WebGLRenderer | null = null;
  public canvas: HTMLCanvasElement;
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimeout: number | null = null;
  private dprCap?: number;
  private onContextLostCallback?: () => void;
  private onResizeCallback?: (width: number, height: number) => void;
  private contextLostHandler: (e: Event) => void;

  constructor(canvas: HTMLCanvasElement, options: RendererOptions = {}) {
    this.canvas = canvas;
    this.dprCap = options.dprCap;
    this.onContextLostCallback = options.onContextLost;
    this.onResizeCallback = options.onResize;

    this.contextLostHandler = (event: Event) => {
      event.preventDefault();
      console.warn('WebGL context lost.');
      this.onContextLostCallback?.();
    };

    this.canvas.addEventListener('webglcontextlost', this.contextLostHandler, false);
  }

  /**
   * Initializes the Three.js WebGLRenderer with all production-grade settings.
   */
  public init(): THREE.WebGLRenderer | null {
    if (!isWebGLAvailable()) {
      this.onContextLostCallback?.();
      return null;
    }

    const quality = getSystemQualityConfig();

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: quality.antialias,
        powerPreference: quality.powerPreference,
        alpha: false,
        stencil: false,
        depth: true,
      });

      // Task 1: Tone mapping, sRGB color space, and soft shadows
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;

      // Cap DPR
      const targetDpr = this.dprCap ?? quality.maxDpr;
      this.renderer.setPixelRatio(targetDpr);

      // Initial sizing
      this.applyResize();

      // Debounced resize observer
      this.resizeObserver = new ResizeObserver(() => {
        this.handleDebouncedResize();
      });
      this.resizeObserver.observe(document.documentElement);
      window.addEventListener('resize', this.handleWindowResize);

      return this.renderer;
    } catch (err) {
      console.error('Failed to initialize WebGLRenderer:', err);
      this.onContextLostCallback?.();
      return null;
    }
  }

  private handleWindowResize = (): void => {
    this.handleDebouncedResize();
  };

  /**
   * Debounced resize handler prevents frame tearing, clipping, and blank frames.
   */
  private handleDebouncedResize(): void {
    if (this.resizeTimeout !== null) {
      cancelAnimationFrame(this.resizeTimeout);
    }
    this.resizeTimeout = requestAnimationFrame(() => {
      this.applyResize();
      this.resizeTimeout = null;
    });
  }

  public applyResize(): void {
    if (!this.renderer) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width === 0 || height === 0) return;

    this.renderer.setSize(width, height, false);
    this.onResizeCallback?.(width, height);
  }

  public setDprCap(dpr: number): void {
    this.dprCap = dpr;
    if (this.renderer) {
      this.renderer.setPixelRatio(dpr);
      this.applyResize();
    }
  }

  public dispose(): void {
    if (this.resizeTimeout !== null) {
      cancelAnimationFrame(this.resizeTimeout);
      this.resizeTimeout = null;
    }

    window.removeEventListener('resize', this.handleWindowResize);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    this.canvas.removeEventListener('webglcontextlost', this.contextLostHandler);

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}
