import * as THREE from 'three';
import type { CameraRig } from './cameraRig.ts';
import type { SandTerrain } from '../world/sand.ts';
import type { DustParticlesSystem } from '../world/props/dust.ts';

export type StageState = 'idle' | 'sinking' | 'sunk' | 'rising';

export interface StageTransitionOptions {
  cameraRig: CameraRig;
  sandTerrain: SandTerrain;
  dustParticles: DustParticlesSystem;
  getSinkingObjects: () => THREE.Object3D[];
}

interface PropRestingState {
  object: THREE.Object3D;
  restingY: number;
}

/**
 * StageTransitionManager
 * Unified state machine managing the special immersive stage transition:
 * Props gently sink into the sand, dust puffs rise, terrain flattens,
 * and camera tilts top-down. Supports clean reverse and mid-animation interruption.
 */
export class StageTransitionManager {
  private cameraRig: CameraRig;
  public sandTerrain: SandTerrain;
  private dustParticles: DustParticlesSystem;
  private getSinkingObjects: () => THREE.Object3D[];

  // Central State Machine
  private state: StageState = 'idle';
  private progress: number = 0; // 0: normal world, 1: fully sunk
  private propRestingStates: PropRestingState[] = [];
  private onCompleteCallback?: () => void;

  // Saved Camera Overview for smooth top-down tilt and return
  private savedCameraState: {
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
    pitch: number;
    radius: number;
  } | null = null;

  private readonly sinkDepth: number = 2.8; // depth objects sink into sand

  constructor(options: StageTransitionOptions) {
    this.cameraRig = options.cameraRig;
    this.sandTerrain = options.sandTerrain;
    this.dustParticles = options.dustParticles;
    this.getSinkingObjects = options.getSinkingObjects;
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  public getState(): StageState {
    return this.state;
  }

  public isBusy(): boolean {
    return this.state === 'sinking' || this.state === 'rising';
  }

  private cacheRestingProps(): void {
    if (this.propRestingStates.length > 0) return;
    const objects = this.getSinkingObjects();
    this.propRestingStates = objects.map((obj) => ({
      object: obj,
      restingY: obj.position.y,
    }));
  }

  /**
   * Starts sinking props, flattening terrain, emitting dust puffs, and tilting camera top-down.
   */
  public startSink(onComplete?: () => void): void {
    this.onCompleteCallback = onComplete;
    this.cacheRestingProps();

    if (this.prefersReducedMotion()) {
      this.progress = 1.0;
      this.applyTransition(1.0);
      this.state = 'sunk';
      this.onCompleteCallback?.();
      return;
    }

    // Save camera orientation before top-down tilt
    if (!this.savedCameraState) {
      this.savedCameraState = {
        pos: this.cameraRig.currentPosition.clone(),
        lookAt: this.cameraRig.currentLookAt.clone(),
        pitch: this.cameraRig.currentPitch,
        radius: this.cameraRig.currentRadius,
      };
    }

    // Emit initial dust puffs around prop bases
    this.propRestingStates.forEach(({ object }) => {
      const worldPos = new THREE.Vector3();
      object.getWorldPosition(worldPos);
      this.dustParticles.emit(worldPos.x, worldPos.y, worldPos.z, 6);
    });

    this.state = 'sinking';
  }

  /**
   * Reverses the transition: props rise back up, terrain restores dunes, camera returns to overview.
   */
  public startRise(onComplete?: () => void): void {
    this.onCompleteCallback = onComplete;
    this.cacheRestingProps();

    if (this.prefersReducedMotion()) {
      this.progress = 0.0;
      this.applyTransition(0.0);
      this.state = 'idle';
      this.onCompleteCallback?.();
      return;
    }

    // Emit dust puffs as props emerge from sand
    this.propRestingStates.forEach(({ object }) => {
      const worldPos = new THREE.Vector3();
      object.getWorldPosition(worldPos);
      this.dustParticles.emit(worldPos.x, worldPos.y, worldPos.z, 4);
    });

    this.state = 'rising';
  }

  /**
   * Safely interrupts transition mid-animation (e.g. Escape or Back pressed).
   * Seamlessly reverses current trajectory without jarring resets.
   */
  public interrupt(): void {
    if (this.state === 'sinking') {
      console.log('[StageTransition] Interrupted sinking -> Reversing to rise.');
      this.state = 'rising';
      this.onCompleteCallback = undefined;
    } else if (this.state === 'rising') {
      // Continue rising back to idle
      this.onCompleteCallback = undefined;
    }
  }

  private applyTransition(p: number): void {
    // 1. Sink Props into sand
    this.propRestingStates.forEach(({ object, restingY }) => {
      object.position.y = restingY - this.sinkDepth * p;
    });

    // 2. Smoothly Flatten Terrain
    this.sandTerrain.setFlattenProgress(p);

    // 3. Tilt Camera Top-Down
    if (this.savedCameraState) {
      const normalPitch = this.savedCameraState.pitch;
      const topDownPitch = -Math.PI / 2 + 0.18; // nearly straight down
      this.cameraRig.currentPitch = THREE.MathUtils.lerp(normalPitch, topDownPitch, p);
      this.cameraRig.targetPitch = this.cameraRig.currentPitch;

      // Slight camera elevation during top-down perspective
      const normalRadius = this.savedCameraState.radius;
      const elevatedRadius = normalRadius * 1.35;
      this.cameraRig.currentRadius = THREE.MathUtils.lerp(normalRadius, elevatedRadius, p);
      this.cameraRig.targetRadius = this.cameraRig.currentRadius;
    }
  }

  public update(deltaTime: number): void {
    this.dustParticles.update(deltaTime);

    if (this.state === 'sinking') {
      const speed = 1.15; // ~0.85s duration
      this.progress += deltaTime * speed;

      if (this.progress >= 1.0) {
        this.progress = 1.0;
        this.applyTransition(1.0);
        this.state = 'sunk';
        const cb = this.onCompleteCallback;
        this.onCompleteCallback = undefined;
        cb?.();
      } else {
        const smoothP = THREE.MathUtils.smoothstep(this.progress, 0, 1);
        this.applyTransition(smoothP);
      }
    } else if (this.state === 'rising') {
      const speed = 1.25;
      this.progress -= deltaTime * speed;

      if (this.progress <= 0.0) {
        this.progress = 0.0;
        this.applyTransition(0.0);
        this.state = 'idle';
        this.savedCameraState = null;
        this.dustParticles.clear();
        const cb = this.onCompleteCallback;
        this.onCompleteCallback = undefined;
        cb?.();
      } else {
        const smoothP = THREE.MathUtils.smoothstep(this.progress, 0, 1);
        this.applyTransition(smoothP);
      }
    }
  }

  public dispose(): void {
    this.dustParticles.dispose();
  }
}
