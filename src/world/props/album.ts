import * as THREE from 'three';
import { siteConfig, type AlbumPhoto } from '../../data/site.ts';
import { AlbumLightbox } from '../../ui/albumLightbox.ts';
import type { CameraRig } from '../../core/cameraRig.ts';

export interface AlbumControllerOptions {
  scene: THREE.Scene;
  container: HTMLElement;
  cameraRig?: CameraRig;
  getTableObject: () => THREE.Object3D | null;
  onClose?: () => void;
}

export interface PhotoCardItem {
  mesh: THREE.Mesh;
  photo: AlbumPhoto;
  index: number;
  texture: THREE.Texture;
  materials: THREE.Material[];
}

/**
 * AlbumController
 * Manages lifting and opening the closed photo album book on the table,
 * fanning photos into an interactive camera-facing ring/arc,
 * drag inertia rotation, nearest photo snapping, keyboard & arrow controls,
 * accessible lightbox presentation, and clean return to table.
 */
export class AlbumController {
  private scene: THREE.Scene;
  private container: HTMLElement;
  private getTableObject: () => THREE.Object3D | null;
  private onCloseCallback?: () => void;

  // 3D Objects
  public albumGroup: THREE.Group | null = null;
  public topCoverMesh: THREE.Mesh | null = null;
  public photoRingGroup: THREE.Group;
  private photoCards: PhotoCardItem[] = [];
  private cardGeometry: THREE.BoxGeometry;
  private paperBackMaterial: THREE.MeshStandardMaterial;

  // State
  private isOpen: boolean = false;
  private openProgress: number = 0; // 0: resting on table, 1: fully open
  private currentAngle: number = 0;
  private targetAngle: number = 0;
  private velocity: number = 0;
  private isDragging: boolean = false;
  private lastDragX: number = 0;
  private dragDeltaX: number = 0;

  // Configuration
  private readonly numPhotos: number;
  private readonly angleStep: number;
  private readonly ringRadius: number = 2.45;

  // UI
  private hudEl: HTMLElement;
  private prevBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;
  private closeBtn: HTMLButtonElement;
  private dotsContainer: HTMLElement;
  private dotElements: HTMLElement[] = [];
  private lightbox: AlbumLightbox;

  // Resting book transform (relative to table top)
  private restingBookPos: THREE.Vector3 = new THREE.Vector3(0.4, 1.47, 0.1);
  private restingBookRotY: number = -0.15;

  constructor(options: AlbumControllerOptions) {
    this.scene = options.scene;
    this.container = options.container;
    this.getTableObject = options.getTableObject;
    this.onCloseCallback = options.onClose;

    this.numPhotos = siteConfig.albumPhotos.length;
    this.angleStep = (Math.PI * 2) / Math.max(this.numPhotos, 1);

    // 1. Create Photo Ring 3D Group
    this.photoRingGroup = new THREE.Group();
    this.photoRingGroup.name = 'album-photo-ring';
    this.photoRingGroup.visible = false;
    this.scene.add(this.photoRingGroup);

    // 2. Geometry & Shared Back Material
    this.cardGeometry = new THREE.BoxGeometry(0.85, 1.05, 0.015);
    this.paperBackMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f4efe6'),
      roughness: 0.85,
      metalness: 0.05,
    });

    // 3. Build Photo Cards
    this.buildPhotoCards();

    // 4. Create Floating Album HUD Controls
    this.hudEl = document.createElement('div');
    this.hudEl.className = 'album-floating-hud';
    this.hudEl.id = 'album-floating-hud';
    this.hudEl.innerHTML = `
      <div class="album-hud-bar glass-panel">
        <button type="button" class="album-hud-nav-btn" id="album-hud-prev" aria-label="Previous Photo (←)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <span>Prev</span>
        </button>

        <div class="album-hud-dots" id="album-hud-dots" role="tablist" aria-label="Album Photos"></div>

        <button type="button" class="album-hud-nav-btn" id="album-hud-next" aria-label="Next Photo (→)">
          <span>Next</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>

        <div class="album-hud-divider"></div>

        <button type="button" class="album-hud-close-btn" id="album-hud-close" aria-label="Close Album">
          Close (Esc)
        </button>
      </div>
      <p class="album-hud-hint">
        Drag ring to rotate · Click front photo for Lightbox · ← / → or Esc
      </p>
    `;
    this.container.appendChild(this.hudEl);

    this.prevBtn = this.hudEl.querySelector<HTMLButtonElement>('#album-hud-prev')!;
    this.nextBtn = this.hudEl.querySelector<HTMLButtonElement>('#album-hud-next')!;
    this.closeBtn = this.hudEl.querySelector<HTMLButtonElement>('#album-hud-close')!;
    this.dotsContainer = this.hudEl.querySelector<HTMLElement>('#album-hud-dots')!;

    // Create dot indicators
    for (let i = 0; i < this.numPhotos; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `album-hud-dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Photo ${i + 1}: ${siteConfig.albumPhotos[i]?.title || ''}`);
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        this.rotateTo(i);
      });
      this.dotsContainer.appendChild(dot);
      this.dotElements.push(dot);
    }

    // 5. Accessible Lightbox
    this.lightbox = new AlbumLightbox(this.container, {
      onClose: () => {
        // Lightbox closed, focus remains in album mode
      },
      onNext: () => {
        this.rotateNext();
        const front = this.getFrontIndex();
        this.lightbox.setPhoto(front);
      },
      onPrev: () => {
        this.rotatePrev();
        const front = this.getFrontIndex();
        this.lightbox.setPhoto(front);
      },
    });

    this.bindEvents();
  }

  private buildPhotoCards(): void {
    siteConfig.albumPhotos.forEach((photo, idx) => {
      // Create texture from SVG Data URI
      const img = new Image();
      const texture = new THREE.Texture(img);
      texture.colorSpace = THREE.SRGBColorSpace;
      img.onload = () => {
        texture.needsUpdate = true;
      };
      img.src = photo.imageUrl;

      const frontMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.45,
        metalness: 0.05,
      });

      const edgeMat = this.paperBackMaterial;

      // Box materials: [right, left, top, bottom, front, back]
      const materials = [
        edgeMat,
        edgeMat,
        edgeMat,
        edgeMat,
        frontMat,
        this.paperBackMaterial,
      ];

      const mesh = new THREE.Mesh(this.cardGeometry, materials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      mesh.userData = {
        isInteractive: true,
        isAlbumPhoto: true,
        photoIndex: idx,
        photo,
        id: `album-photo-${idx}`,
        title: photo.title,
        hint: 'Click to bring to front or view lightbox',
      };

      this.photoRingGroup.add(mesh);

      this.photoCards.push({
        mesh,
        photo,
        index: idx,
        texture,
        materials,
      });
    });
  }

  private bindEvents(): void {
    this.prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.rotatePrev();
    });

    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.rotateNext();
    });

    this.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Initializes references to table book meshes.
   */
  public linkTableBookMeshes(albumGroup: THREE.Group): void {
    this.albumGroup = albumGroup;
    this.restingBookPos.copy(albumGroup.position);
    this.restingBookRotY = albumGroup.rotation.y;

    // Find top cover
    this.albumGroup.traverse((child) => {
      if (child instanceof THREE.Mesh && child.position.y > 0.07) {
        this.topCoverMesh = child;
      }
    });
  }

  /**
   * Opens the photo album, lifts it toward the camera, and fans out the photo ring.
   */
  public open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.photoRingGroup.visible = true;
    this.hudEl.classList.add('visible');

    // Position ring in world coordinates in front of table
    const tableObj = this.getTableObject();
    if (tableObj) {
      const tablePos = new THREE.Vector3();
      tableObj.getWorldPosition(tablePos);

      this.photoRingGroup.position.set(
        tablePos.x + 0.35,
        tablePos.y + 1.85,
        tablePos.z + 0.15
      );
    }

    this.updateHUDDots();
  }

  /**
   * Closes the album, closes lightbox, returns photos to book, and closes book cover.
   */
  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;

    if (this.lightbox.getIsActive()) {
      this.lightbox.close();
    }

    this.hudEl.classList.remove('visible');
    this.onCloseCallback?.();
  }

  public getIsOpen(): boolean {
    return this.isOpen;
  }

  public isLightboxOpen(): boolean {
    return this.lightbox.getIsActive();
  }

  public closeLightbox(): void {
    this.lightbox.close();
  }

  /**
   * Pointer drag handlers for ring rotation with velocity-based inertia.
   */
  public onDragStart(clientX: number): void {
    if (!this.isOpen || this.lightbox.getIsActive()) return;
    this.isDragging = true;
    this.lastDragX = clientX;
    this.dragDeltaX = 0;
    this.velocity = 0;
  }

  public onDragMove(clientX: number): void {
    if (!this.isDragging || !this.isOpen || this.lightbox.getIsActive()) return;
    const dx = clientX - this.lastDragX;
    this.lastDragX = clientX;
    this.dragDeltaX = dx;

    const dragSensitivity = 0.0055;
    this.currentAngle += dx * dragSensitivity;
    this.targetAngle = this.currentAngle;
  }

  public onDragEnd(): void {
    if (!this.isDragging) return;
    this.isDragging = false;

    // Convert last delta to velocity
    const releaseSensitivity = 0.015;
    this.velocity = this.dragDeltaX * releaseSensitivity;
  }

  public rotateNext(): void {
    this.velocity = 0;
    this.targetAngle -= this.angleStep;
  }

  public rotatePrev(): void {
    this.velocity = 0;
    this.targetAngle += this.angleStep;
  }

  public rotateTo(index: number): void {
    this.velocity = 0;
    const currentFront = this.getFrontIndex();
    let diff = (index - currentFront) % this.numPhotos;
    if (diff > this.numPhotos / 2) diff -= this.numPhotos;
    if (diff < -this.numPhotos / 2) diff += this.numPhotos;

    this.targetAngle -= diff * this.angleStep;
  }

  /**
   * Returns current 0-indexed photo at the front of the ring.
   */
  public getFrontIndex(): number {
    const k = Math.round(-this.currentAngle / this.angleStep);
    return ((k % this.numPhotos) + this.numPhotos) % this.numPhotos;
  }

  /**
   * Handles photo click: brings to front or opens lightbox if already front.
   */
  public handlePhotoClick(index: number): void {
    if (!this.isOpen) return;

    const front = this.getFrontIndex();
    if (index === front) {
      // Front photo clicked -> open accessible lightbox!
      this.lightbox.show(siteConfig.albumPhotos, front);
    } else {
      // Bring clicked photo to front
      this.rotateTo(index);
    }
  }

  public getInteractiveObjects(): THREE.Object3D[] {
    if (!this.isOpen || this.openProgress < 0.2) return [];
    return this.photoCards.map((c) => c.mesh);
  }

  private updateHUDDots(): void {
    const front = this.getFrontIndex();
    this.dotElements.forEach((dot, idx) => {
      if (idx === front) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  public update(deltaTime: number): void {
    const reducedMotion = this.prefersReducedMotion();

    // 1. Animate openProgress (0 <-> 1)
    const targetProgress = this.isOpen ? 1.0 : 0.0;
    const progressSpeed = reducedMotion ? 50.0 : (this.isOpen ? 4.5 : 5.5);
    this.openProgress = THREE.MathUtils.damp(this.openProgress, targetProgress, progressSpeed, deltaTime);

    if (!this.isOpen && this.openProgress < 0.01) {
      this.photoRingGroup.visible = false;
    }

    // 2. Animate Book Mesh Lift & Cover Flip
    if (this.albumGroup) {
      // Lift upward and tilt forward
      const liftY = THREE.MathUtils.lerp(this.restingBookPos.y, this.restingBookPos.y + 0.45, this.openProgress);
      const liftZ = THREE.MathUtils.lerp(this.restingBookPos.z, this.restingBookPos.z + 0.35, this.openProgress);
      const tiltX = THREE.MathUtils.lerp(0, 0.45, this.openProgress);

      this.albumGroup.position.set(this.restingBookPos.x, liftY, liftZ);
      this.albumGroup.rotation.x = tiltX;
      this.albumGroup.rotation.y = this.restingBookRotY;

      if (this.topCoverMesh) {
        // Flip open cover around spine (-160 degrees)
        const coverAngle = THREE.MathUtils.lerp(0, -Math.PI * 0.88, this.openProgress);
        this.topCoverMesh.rotation.z = coverAngle;
      }
    }

    // 3. Ring Rotation & Drag Inertia Physics
    if (this.isOpen) {
      if (!this.isDragging) {
        if (Math.abs(this.velocity) > 0.003) {
          this.currentAngle += this.velocity * deltaTime * 60;
          const friction = Math.pow(0.88, deltaTime * 60);
          this.velocity *= friction;
          this.targetAngle = this.currentAngle;
        } else {
          this.velocity = 0;
          // Snap nearest photo to front
          const k = Math.round(-this.currentAngle / this.angleStep);
          this.targetAngle = -k * this.angleStep;

          const snapSpeed = reducedMotion ? 40.0 : 9.0;
          this.currentAngle = THREE.MathUtils.damp(this.currentAngle, this.targetAngle, snapSpeed, deltaTime);
        }
      }

      this.updateHUDDots();
    }

    // 4. Position & Orient Photo Cards in Camera-Facing Arc
    const frontIdx = this.getFrontIndex();

    this.photoCards.forEach((card, idx) => {
      const phi = this.currentAngle + idx * this.angleStep;
      const normalizedPhi = Math.atan2(Math.sin(phi), Math.cos(phi)); // [-pi, pi]

      // Card fanning radius grows with openProgress
      const r = this.ringRadius * THREE.MathUtils.smoothstep(this.openProgress, 0, 1);

      // Arc layout: front card is closest to camera
      const x = r * Math.sin(normalizedPhi);
      const z = (r * Math.cos(normalizedPhi) - r) * 0.75;
      const y = -Math.abs(normalizedPhi) * 0.12;

      card.mesh.position.set(x, y, z);

      // Camera facing rotation with subtle curvature
      card.mesh.rotation.y = normalizedPhi * 0.38;
      card.mesh.rotation.x = -0.06;

      // Scale: front card pops out slightly larger
      const isFront = idx === frontIdx;
      const baseScale = isFront ? 1.08 : THREE.MathUtils.lerp(0.82, 0.96, Math.max(0, Math.cos(normalizedPhi)));
      const finalScale = baseScale * this.openProgress;
      card.mesh.scale.setScalar(Math.max(0.001, finalScale));
    });
  }

  public dispose(): void {
    this.close();
    this.lightbox.dispose();
    this.hudEl.remove();

    this.cardGeometry.dispose();
    this.paperBackMaterial.dispose();

    this.photoCards.forEach((card) => {
      card.texture.dispose();
      card.materials.forEach((mat) => mat.dispose());
    });

    this.scene.remove(this.photoRingGroup);
  }
}
