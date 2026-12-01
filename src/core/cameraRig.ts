import * as THREE from 'three';

export interface CameraRigOptions {
  fov?: number;
  near?: number;
  far?: number;
}

export type EasingFunction = (t: number) => number;

const easeInOutCubic: EasingFunction = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * CameraRig
 * Calm default camera with bounded yaw/elevation orbit, bounded zoom,
 * smooth damped motion, pointer parallax that eases back to center on pointer leave,
 * intro fly-through, and cinematic fly-to transitions.
 */
export class CameraRig {
  public camera: THREE.PerspectiveCamera;

  // Primary coordinates
  public currentPosition: THREE.Vector3;
  public targetPosition: THREE.Vector3;
  public currentLookAt: THREE.Vector3;
  public targetLookAt: THREE.Vector3;

  // Base resting look target
  public baseLookAt: THREE.Vector3 = new THREE.Vector3(0, 0.9, 0);

  // Spherical orbit coordinates (around baseLookAt)
  // yaw (theta) bounded ±38°, pitch (phi) bounded 8° to 30°, radius 8.5 to 18.5
  public currentYaw: number = 0;
  public targetYaw: number = 0;
  public currentPitch: number = 0.26; // ~15 degrees
  public targetPitch: number = 0.26;
  public currentRadius: number = 14.0;
  public targetRadius: number = 14.0;

  public minYaw: number = -0.66; // -38 degrees
  public maxYaw: number = 0.66;  // +38 degrees
  public minPitch: number = 0.12; // ~7 degrees
  public maxPitch: number = 0.50; // ~28 degrees
  public minRadius: number = 9.0;
  public maxRadius: number = 19.5;

  // Parallax offsets
  private parallaxOffset: THREE.Vector3 = new THREE.Vector3();
  private targetParallax: THREE.Vector3 = new THREE.Vector3();

  // Intro fly-through state
  private isIntroActive: boolean = false;
  private introProgress: number = 0;
  private introDuration: number = 5.0;
  private introStartPos: THREE.Vector3 = new THREE.Vector3(0, 22, 42);
  private introStartLookAt: THREE.Vector3 = new THREE.Vector3(0, 1.5, 0);
  private onIntroCompleteCallback?: () => void;

  // Fly-to animation state for transitions
  private isFlyToActive: boolean = false;
  private flyToProgress: number = 0;
  private flyToDuration: number = 1.0;
  private flyToStartPos: THREE.Vector3 = new THREE.Vector3();
  private flyToEndPos: THREE.Vector3 = new THREE.Vector3();
  private flyToStartLookAt: THREE.Vector3 = new THREE.Vector3();
  private flyToEndLookAt: THREE.Vector3 = new THREE.Vector3();
  private onFlyToCompleteCallback?: () => void;

  // Damping coefficient
  public damping: number = 5.0;

  constructor(options: CameraRigOptions = {}) {
    const fov = options.fov ?? 42;
    const near = options.near ?? 0.1;
    const far = options.far ?? 1200;
    const aspect = window.innerWidth / (window.innerHeight || 1);

    this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);

    this.currentPosition = new THREE.Vector3(0, 3.8, 14);
    this.targetPosition = new THREE.Vector3(0, 3.8, 14);
    this.currentLookAt = this.baseLookAt.clone();
    this.targetLookAt = this.baseLookAt.clone();

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);
  }

  public updateAspect(width: number, height: number): void {
    if (height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Adds delta yaw and pitch to orbit target (bounded).
   */
  public addOrbit(deltaYaw: number, deltaPitch: number): void {
    if (this.isIntroActive || this.isFlyToActive) return;
    this.targetYaw = THREE.MathUtils.clamp(this.targetYaw + deltaYaw, this.minYaw, this.maxYaw);
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + deltaPitch, this.minPitch, this.maxPitch);
  }

  /**
   * Adds delta zoom distance (bounded).
   */
  public addZoom(deltaRadius: number): void {
    if (this.isIntroActive || this.isFlyToActive) return;
    this.targetRadius = THREE.MathUtils.clamp(
      this.targetRadius + deltaRadius,
      this.minRadius,
      this.maxRadius
    );
  }

  /**
   * Hook for pointer parallax motion.
   */
  public setParallax(normalizedX: number, normalizedY: number): void {
    if (this.isIntroActive || this.isFlyToActive) return;
    // Tiny subtle parallax
    this.targetParallax.set(normalizedX * 0.45, -normalizedY * 0.25, 0);
  }

  /**
   * Eases parallax back to center when pointer leaves the window.
   */
  public resetParallax(): void {
    this.targetParallax.set(0, 0, 0);
  }

  /**
   * Starts the 5-second cinematic intro swoop across the desert horizon.
   */
  public startIntro(duration: number = 5.0, onComplete?: () => void): void {
    this.isIntroActive = true;
    this.introDuration = duration;
    this.introProgress = 0;
    this.onIntroCompleteCallback = onComplete;

    this.currentPosition.copy(this.introStartPos);
    this.currentLookAt.copy(this.introStartLookAt);
    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);
  }

  /**
   * Fast-forwards or instantly completes the intro transition.
   */
  public skipIntro(): void {
    if (!this.isIntroActive) return;
    this.isIntroActive = false;

    this.targetYaw = 0;
    this.targetPitch = 0.26;
    this.targetRadius = 14.0;
    this.currentYaw = 0;
    this.currentPitch = 0.26;
    this.currentRadius = 14.0;

    this.updateSphericalPosition(1.0);
    this.targetLookAt.copy(this.baseLookAt);
    this.currentLookAt.copy(this.baseLookAt);
    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);

    this.onIntroCompleteCallback?.();
    this.onIntroCompleteCallback = undefined;
  }

  /**
   * Converts spherical coordinates (yaw, pitch, radius) to Cartesian position.
   */
  private updateSphericalPosition(blend: number): void {
    this.currentYaw = THREE.MathUtils.lerp(this.currentYaw, this.targetYaw, blend);
    this.currentPitch = THREE.MathUtils.lerp(this.currentPitch, this.targetPitch, blend);
    this.currentRadius = THREE.MathUtils.lerp(this.currentRadius, this.targetRadius, blend);

    // Cartesian coordinates relative to baseLookAt
    const cosPitch = Math.cos(this.currentPitch);
    const sinPitch = Math.sin(this.currentPitch);
    const sinYaw = Math.sin(this.currentYaw);
    const cosYaw = Math.cos(this.currentYaw);

    const x = this.baseLookAt.x + this.currentRadius * cosPitch * sinYaw;
    const y = this.baseLookAt.y + this.currentRadius * sinPitch;
    const z = this.baseLookAt.z + this.currentRadius * cosPitch * cosYaw;

    this.targetPosition.set(x, y, z);
  }

  /**
   * Cinematic fly-to hook for focusing on props/cards.
   */
  public flyTo(
    toPos: THREE.Vector3,
    toLookAt: THREE.Vector3,
    duration: number = 1.8,
    onComplete?: () => void
  ): void {
    this.isFlyToActive = true;
    this.flyToProgress = 0;
    this.flyToDuration = duration;
    this.flyToStartPos.copy(this.currentPosition);
    this.flyToEndPos.copy(toPos);
    this.flyToStartLookAt.copy(this.currentLookAt);
    this.flyToEndLookAt.copy(toLookAt);
    this.onFlyToCompleteCallback = onComplete;
  }

  /**
   * Updates camera movement with smooth exponential damping every tick.
   */
  public update(deltaTime: number): void {
    // 1. Intro Animation Progression
    if (this.isIntroActive) {
      this.introProgress += deltaTime / this.introDuration;
      const t = THREE.MathUtils.clamp(this.introProgress, 0, 1);
      const ease = easeInOutCubic(t);

      this.updateSphericalPosition(1.0);
      this.currentPosition.lerpVectors(this.introStartPos, this.targetPosition, ease);
      this.currentLookAt.lerpVectors(this.introStartLookAt, this.baseLookAt, ease);

      this.camera.position.copy(this.currentPosition);
      this.camera.lookAt(this.currentLookAt);

      if (t >= 1) {
        this.isIntroActive = false;
        this.onIntroCompleteCallback?.();
        this.onIntroCompleteCallback = undefined;
      }
      return;
    }

    // 2. FlyTo Progression
    if (this.isFlyToActive) {
      this.flyToProgress += deltaTime / this.flyToDuration;
      const t = THREE.MathUtils.clamp(this.flyToProgress, 0, 1);
      const ease = easeInOutCubic(t);

      this.currentPosition.lerpVectors(this.flyToStartPos, this.flyToEndPos, ease);
      this.currentLookAt.lerpVectors(this.flyToStartLookAt, this.flyToEndLookAt, ease);

      this.camera.position.copy(this.currentPosition);
      this.camera.lookAt(this.currentLookAt);

      if (t >= 1) {
        this.isFlyToActive = false;
        this.targetPosition.copy(this.flyToEndPos);
        this.targetLookAt.copy(this.flyToEndLookAt);
        this.onFlyToCompleteCallback?.();
        this.onFlyToCompleteCallback = undefined;
      }
      return;
    }

    // 3. Smooth Damped Resting Navigation with Spherical Orbit and Parallax
    const blend = 1.0 - Math.exp(-this.damping * deltaTime);

    this.updateSphericalPosition(blend);
    this.parallaxOffset.lerp(this.targetParallax, blend);

    const finalPos = this.targetPosition.clone().add(this.parallaxOffset);
    const finalLook = this.baseLookAt.clone().add(
      new THREE.Vector3(this.parallaxOffset.x * 0.4, this.parallaxOffset.y * 0.4, 0)
    );

    this.currentPosition.lerp(finalPos, blend);
    this.currentLookAt.lerp(finalLook, blend);

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);
  }

  public dispose(): void {
    // Cleanup
  }
}
