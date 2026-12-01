import * as THREE from 'three';
import type { CameraRig } from '../core/cameraRig.ts';
import type { CategoryCrateProp } from '../world/props/crates.ts';
import type { SandTerrain } from '../world/sand.ts';
import type { CardCaptionUI } from '../ui/cardCaption.ts';
import type { Project } from '../data/projects.ts';
import type { AlbumController } from '../world/props/album.ts';
import type { TVOverlay } from '../ui/tvOverlay.ts';
import type { PavilionProp } from '../world/props/pavilion.ts';
import type { StudioOverlay } from '../ui/studioOverlay.ts';

export type FocusMode = 'none' | 'crate' | 'album' | 'tv' | 'pavilion';

export interface InteractiveTarget {
  id: string;
  title: string;
  hint: string;
  rootObject: THREE.Object3D;
  isCard?: boolean;
  cardIndex?: number;
  project?: Project;
  crateId?: string;
  isCrateDragHandle?: boolean;
  isAlbumPhoto?: boolean;
  photoIndex?: number;
}

export interface InteractionManagerOptions {
  canvas: HTMLCanvasElement;
  cameraRig: CameraRig;
  getInteractiveObjects: () => THREE.Object3D[];
  container: HTMLElement;
  crates: CategoryCrateProp[];
  sandTerrain: SandTerrain;
  cardCaptionUI: CardCaptionUI;
  albumController: AlbumController;
  tvOverlay: TVOverlay;
  tableObject: THREE.Object3D;
  tvObject: THREE.Object3D;
  pavilionProp?: PavilionProp;
  pavilionObject?: THREE.Object3D;
  studioOverlay?: StudioOverlay;
  onNavigateToProject?: (slug: string) => void;
  onClickProp?: (target: InteractiveTarget) => void;
  onPavilionHover?: () => void;
  onPavilionFocus?: () => void;
}

interface SavedCameraOverview {
  pos: THREE.Vector3;
  lookAt: THREE.Vector3;
  yaw: number;
  pitch: number;
  radius: number;
}

/**
 * InteractionManager
 * Coordinates pointer raycasting, hover tooltips, smooth camera focus,
 * single focus mode manager ('none' | 'crate' | 'album' | 'tv'),
 * openable crates, vinyl card fanning/selection, card captions,
 * crate side dragging with sand marks, interactive 3D photo album ring,
 * retro TV cinematic focus & overlay, and strict hit-zone separation.
 */
export class InteractionManager {
  private canvas: HTMLCanvasElement;
  private cameraRig: CameraRig;
  private getInteractiveObjectsBase: () => THREE.Object3D[];
  private container: HTMLElement;
  private crates: CategoryCrateProp[];
  private sandTerrain: SandTerrain;
  private cardCaptionUI: CardCaptionUI;
  public albumController: AlbumController;
  public tvOverlay: TVOverlay;
  private tableObject: THREE.Object3D;
  private tvObject: THREE.Object3D;
  public pavilionProp?: PavilionProp;
  private pavilionObject?: THREE.Object3D;
  public studioOverlay?: StudioOverlay;
  private onNavigateToProjectCallback?: (slug: string) => void;
  private onClickPropCallback?: (target: InteractiveTarget) => void;
  private onPavilionHoverCallback?: () => void;
  private onPavilionFocusCallback?: () => void;

  private raycaster: THREE.Raycaster = new THREE.Raycaster();
  private pointerCoords: THREE.Vector2 = new THREE.Vector2();

  // Single Shared Focus Mode State
  private currentFocusMode: FocusMode = 'none';
  private activeOpenCrate: CategoryCrateProp | null = null;
  private savedCameraOverview: SavedCameraOverview | null = null;

  // Crate Drag State
  private isDraggingCrate: boolean = false;
  private potentialDragCrate: CategoryCrateProp | null = null;
  private draggedCrate: CategoryCrateProp | null = null;
  private crateDragPlane: THREE.Plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private crateDragOffset: THREE.Vector3 = new THREE.Vector3();
  private touchLongPressTimer: number | null = null;
  private potentialTouchDragTarget: CategoryCrateProp | null = null;

  // Hover state
  private hoveredTarget: InteractiveTarget | null = null;
  private tooltipEl: HTMLElement;
  private tooltipTitleEl: HTMLElement;
  private tooltipDescEl: HTMLElement;
  private activeScales: Map<THREE.Object3D, { current: number; target: number }> = new Map();

  // Pointer drag / click separation state
  private isPointerDown: boolean = false;
  private startPointerX: number = 0;
  private startPointerY: number = 0;
  private lastPointerX: number = 0;
  private lastPointerY: number = 0;
  private dragThresholdPassed: boolean = false;
  private pointerDownTime: number = 0;

  // Touch pinch state
  private initialPinchDistance: number = 0;

  constructor(options: InteractionManagerOptions) {
    this.canvas = options.canvas;
    this.cameraRig = options.cameraRig;
    this.getInteractiveObjectsBase = options.getInteractiveObjects;
    this.container = options.container;
    this.crates = options.crates;
    this.sandTerrain = options.sandTerrain;
    this.cardCaptionUI = options.cardCaptionUI;
    this.albumController = options.albumController;
    this.tvOverlay = options.tvOverlay;
    this.tableObject = options.tableObject;
    this.tvObject = options.tvObject;
    this.pavilionProp = options.pavilionProp;
    this.pavilionObject = options.pavilionObject;
    this.studioOverlay = options.studioOverlay;
    this.onNavigateToProjectCallback = options.onNavigateToProject;
    this.onClickPropCallback = options.onClickProp;
    this.onPavilionHoverCallback = options.onPavilionHover;
    this.onPavilionFocusCallback = options.onPavilionFocus;

    // Create Tooltip DOM element
    this.tooltipEl = document.createElement('div');
    this.tooltipEl.className = 'hover-hint-tooltip';
    this.tooltipEl.setAttribute('role', 'tooltip');
    this.tooltipEl.innerHTML = `
      <span class="hover-hint-title" id="hover-tooltip-title">Target</span>
      <span class="hover-hint-desc" id="hover-tooltip-desc">Hint</span>
    `;
    this.container.appendChild(this.tooltipEl);

    this.tooltipTitleEl = this.tooltipEl.querySelector<HTMLElement>('#hover-tooltip-title')!;
    this.tooltipDescEl = this.tooltipEl.querySelector<HTMLElement>('#hover-tooltip-desc')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    window.addEventListener('pointerleave', this.handlePointerLeave);
    window.addEventListener('keydown', this.handleKeyDown);

    this.canvas.addEventListener('wheel', this.handleWheel, { passive: true });
    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this.handleTouchEnd, { passive: false });
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  public getFocusMode(): FocusMode {
    return this.currentFocusMode;
  }

  /**
   * Central Focus Mode Coordinator (Requirement 3).
   * Only one focus mode (crate / album / tv) can be active at a time;
   * entering one cleanly exits the others.
   */
  public setFocusMode(mode: FocusMode, context?: any): void {
    if (this.currentFocusMode === mode && mode !== 'crate') {
      return;
    }

    // 1. Cleanly Exit Current Focus Mode
    if (this.currentFocusMode === 'crate' && this.activeOpenCrate) {
      this.activeOpenCrate.close();
      this.activeOpenCrate = null;
      this.cardCaptionUI.hide();
    } else if (this.currentFocusMode === 'album') {
      this.albumController.close();
    } else if (this.currentFocusMode === 'tv') {
      this.tvOverlay.close();
    } else if (this.currentFocusMode === 'pavilion') {
      this.studioOverlay?.hide();
    }

    // Save camera overview if transitioning from 'none'
    if (this.currentFocusMode === 'none' && mode !== 'none' && !this.savedCameraOverview) {
      this.savedCameraOverview = {
        pos: this.cameraRig.currentPosition.clone(),
        lookAt: this.cameraRig.currentLookAt.clone(),
        yaw: this.cameraRig.currentYaw,
        pitch: this.cameraRig.currentPitch,
        radius: this.cameraRig.currentRadius,
      };
    }

    this.currentFocusMode = mode;

    // 2. Enter Target Focus Mode
    if (mode === 'none') {
      this.restoreCameraOverview();
      return;
    }

    if (mode === 'crate') {
      const crate = context as CategoryCrateProp;
      this.activeOpenCrate = crate;
      crate.open();
      this.clearHover();

      const cratePos = new THREE.Vector3();
      crate.object.getWorldPosition(cratePos);

      const targetLookAt = cratePos.clone().add(new THREE.Vector3(0, 0.85, 0.05));
      const targetCamPos = cratePos.clone().add(new THREE.Vector3(0, 1.95, 2.45));

      const duration = this.prefersReducedMotion() ? 0.01 : 1.25;
      this.cameraRig.flyTo(targetCamPos, targetLookAt, duration);
      this.updateCardCaption();
    } else if (mode === 'album') {
      this.clearHover();
      this.albumController.open();

      // Camera flies to an elevated comfortable perspective in front of stone table
      const tablePos = new THREE.Vector3();
      this.tableObject.getWorldPosition(tablePos);

      const albumCenter = tablePos.clone().add(new THREE.Vector3(0.35, 1.85, 0.15));
      const targetLookAt = albumCenter.clone().add(new THREE.Vector3(0, -0.05, 0));
      const targetCamPos = albumCenter.clone().add(new THREE.Vector3(0, 0.45, 3.2));

      const duration = this.prefersReducedMotion() ? 0.01 : 1.25;
      this.cameraRig.flyTo(targetCamPos, targetLookAt, duration);
    } else if (mode === 'tv') {
      this.clearHover();

      // Smooth cinematic camera focus on the retro TV screen
      const tvPos = new THREE.Vector3();
      this.tvObject.getWorldPosition(tvPos);

      let screenPos = tvPos.clone().add(new THREE.Vector3(0, 0.47, 0));
      this.tvObject.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material && (child.material as any).emissive) {
          child.getWorldPosition(screenPos);
        }
      });

      const rotY = this.tvObject.rotation.y;
      const normal = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY)).normalize();
      const targetCamPos = screenPos.clone().add(normal.multiplyScalar(1.65)).add(new THREE.Vector3(0, 0.06, 0));
      const targetLookAt = screenPos.clone();

      const duration = this.prefersReducedMotion() ? 0.01 : 1.25;
      this.cameraRig.flyTo(targetCamPos, targetLookAt, duration);
      this.tvOverlay.show();
    } else if (mode === 'pavilion') {
      this.clearHover();
      this.pavilionProp?.lazyLoadInteriorAssets();

      const pavilionPos = new THREE.Vector3();
      if (this.pavilionObject) {
        this.pavilionObject.getWorldPosition(pavilionPos);
      } else {
        pavilionPos.set(20, 0, -52);
      }

      // Smooth camera fly-in into the colonnade interior (ease in/out)
      const targetCamPos = pavilionPos.clone().add(new THREE.Vector3(0, 3.8, 6.0));
      const targetLookAt = pavilionPos.clone().add(new THREE.Vector3(0, 4.2, 0.0));

      const duration = this.prefersReducedMotion() ? 0.01 : 1.45;
      this.cameraRig.flyTo(targetCamPos, targetLookAt, duration);
      if (this.studioOverlay) {
        this.studioOverlay.show();
      } else {
        this.onPavilionFocusCallback?.();
      }
    }
  }

  private restoreCameraOverview(): void {
    if (this.savedCameraOverview) {
      const overview = this.savedCameraOverview;
      this.savedCameraOverview = null;

      const duration = this.prefersReducedMotion() ? 0.01 : 1.25;
      this.cameraRig.flyTo(overview.pos, overview.lookAt, duration, () => {
        this.cameraRig.currentYaw = overview.yaw;
        this.cameraRig.targetYaw = overview.yaw;
        this.cameraRig.currentPitch = overview.pitch;
        this.cameraRig.targetPitch = overview.pitch;
        this.cameraRig.currentRadius = overview.radius;
        this.cameraRig.targetRadius = overview.radius;
      });
    }
  }

  // Delegated focus methods for backward compatibility
  public openCrate(crate: CategoryCrateProp): void {
    this.setFocusMode('crate', crate);
  }

  public closeActiveCrate(): void {
    this.setFocusMode('none');
  }

  public openAlbum(): void {
    this.setFocusMode('album');
  }

  public closeAlbum(): void {
    this.setFocusMode('none');
  }

  public openTV(): void {
    this.setFocusMode('tv');
  }

  public closeTV(): void {
    this.setFocusMode('none');
  }

  public openPavilion(): void {
    this.setFocusMode('pavilion');
  }

  public closePavilion(): void {
    this.setFocusMode('none');
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    // If Album Lightbox is open, let lightbox handle its own Escape/arrows
    if (this.currentFocusMode === 'album' && this.albumController.isLightboxOpen()) {
      return;
    }

    // Keyboard navigation for Album photo ring (Task 1b)
    if (this.currentFocusMode === 'album') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.albumController.rotatePrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.albumController.rotateNext();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        this.setFocusMode('none');
        return;
      }
    }

    // Keyboard navigation for Crate cards
    if (this.currentFocusMode === 'crate' && this.activeOpenCrate) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.activeOpenCrate.prevCard();
        this.updateCardCaption();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.activeOpenCrate.nextCard();
        this.updateCardCaption();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        this.setFocusMode('none');
        return;
      }
    }

    // Escape in TV mode
    if (this.currentFocusMode === 'tv' && e.key === 'Escape') {
      e.preventDefault();
      this.setFocusMode('none');
      return;
    }

    // Escape in Pavilion mode (Task 1)
    if (this.currentFocusMode === 'pavilion' && e.key === 'Escape') {
      e.preventDefault();
      this.setFocusMode('none');
      return;
    }
  };

  private getInteractiveObjects(): THREE.Object3D[] {
    const list = this.getInteractiveObjectsBase();
    if (this.currentFocusMode === 'album') {
      list.push(...this.albumController.getInteractiveObjects());
    }
    return list;
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    this.isPointerDown = true;
    this.dragThresholdPassed = false;
    this.isDraggingCrate = false;
    this.draggedCrate = null;
    this.potentialDragCrate = null;
    this.potentialTouchDragTarget = null;
    this.startPointerX = e.clientX;
    this.startPointerY = e.clientY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerDownTime = performance.now();

    // In album focus mode, start photo ring drag inertia tracking (Task 1a)
    if (this.currentFocusMode === 'album') {
      this.albumController.onDragStart(e.clientX);
    }

    // Raycast on down to check hit zone
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = -(e.clientY / window.innerHeight) * 2 + 1;
    this.pointerCoords.set(normX, normY);
    this.raycaster.setFromCamera(this.pointerCoords, this.cameraRig.camera);

    const interactiveObjects = this.getInteractiveObjects();
    const intersects = this.raycaster.intersectObjects(interactiveObjects, true);

    if (intersects.length > 0) {
      const hitObj = intersects[0].object;

      // Check if hit target is a crate's side face (Crate Drag Handle)
      if (hitObj.userData?.isCrateDragHandle) {
        const crateId = hitObj.userData.crateId;
        const matchedCrate = this.crates.find((c) => c.id === crateId) || null;

        if (matchedCrate) {
          const cratePos = matchedCrate.object.position;
          this.crateDragPlane.set(new THREE.Vector3(0, 1, 0), -cratePos.y);
          const hitPoint = new THREE.Vector3();
          this.raycaster.ray.intersectPlane(this.crateDragPlane, hitPoint);
          this.crateDragOffset.copy(cratePos).sub(hitPoint);

          if (e.pointerType === 'mouse') {
            this.potentialDragCrate = matchedCrate;
          } else {
            // Touch long-press ~320ms to start drag
            this.potentialTouchDragTarget = matchedCrate;
            this.touchLongPressTimer = window.setTimeout(() => {
              if (this.isPointerDown && this.potentialTouchDragTarget) {
                this.isDraggingCrate = true;
                this.draggedCrate = this.potentialTouchDragTarget;
                if (navigator.vibrate) {
                  try {
                    navigator.vibrate(25);
                  } catch {
                    // Ignore vibration errors
                  }
                }
                this.cardCaptionUI.showTouchDragHint('Dragging crate…', e.clientX, e.clientY);
              }
            }, 320);
          }
        }
      }
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = -(e.clientY / window.innerHeight) * 2 + 1;
    this.pointerCoords.set(normX, normY);

    this.cameraRig.setParallax(normX, normY);

    if (this.isPointerDown) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      const totalDist = Math.hypot(e.clientX - this.startPointerX, e.clientY - this.startPointerY);

      // If user moves significantly before touch long-press finishes, cancel drag intent
      if (totalDist > 8 && this.touchLongPressTimer !== null) {
        clearTimeout(this.touchLongPressTimer);
        this.touchLongPressTimer = null;
        this.potentialTouchDragTarget = null;
      }

      // Check drag threshold (> 6px)
      if (totalDist > 6) {
        this.dragThresholdPassed = true;

        if (this.potentialDragCrate && !this.isDraggingCrate && e.pointerType === 'mouse') {
          this.isDraggingCrate = true;
          this.draggedCrate = this.potentialDragCrate;
        }
      }

      // 1. Album Ring Drag (Task 1a)
      if (this.currentFocusMode === 'album') {
        this.albumController.onDragMove(e.clientX);
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        return; // Don't orbit camera while dragging photo ring
      }

      // 2. Active Crate Dragging
      if (this.isDraggingCrate && this.draggedCrate) {
        this.raycaster.setFromCamera(this.pointerCoords, this.cameraRig.camera);
        const hitPoint = new THREE.Vector3();
        if (this.raycaster.ray.intersectPlane(this.crateDragPlane, hitPoint)) {
          const targetPos = hitPoint.add(this.crateDragOffset);
          this.draggedCrate.moveTo(targetPos.x, targetPos.z, this.sandTerrain);

          if (e.pointerType !== 'mouse') {
            this.cardCaptionUI.showTouchDragHint('Dragging crate…', e.clientX, e.clientY);
          }
        }

        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        return; // Don't orbit camera while dragging a crate
      }

      // 3. Otherwise: Camera Orbit Drag
      if (this.dragThresholdPassed && this.currentFocusMode === 'none') {
        const yawSensitivity = 0.004;
        const pitchSensitivity = 0.0028;
        this.cameraRig.addOrbit(-dx * yawSensitivity, dy * pitchSensitivity);
      }

      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }

    // Hover detection when not dragging
    if (!this.dragThresholdPassed && !this.isDraggingCrate) {
      this.checkHover();
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;

    if (this.touchLongPressTimer !== null) {
      clearTimeout(this.touchLongPressTimer);
      this.touchLongPressTimer = null;
      this.potentialTouchDragTarget = null;
    }

    // In album focus mode, release ring drag with inertia (Task 1a)
    if (this.currentFocusMode === 'album') {
      this.albumController.onDragEnd();
    }

    // If was dragging crate, drop and update sand mark
    if (this.isDraggingCrate && this.draggedCrate) {
      const pos = this.draggedCrate.object.position;
      this.sandTerrain.addMark(pos.x, pos.z, 1.3, 0.08);
      this.cardCaptionUI.hideTouchDragHint();
      this.isDraggingCrate = false;
      this.draggedCrate = null;
      this.potentialDragCrate = null;
      return;
    }

    this.cardCaptionUI.hideTouchDragHint();

    const totalDist = Math.hypot(e.clientX - this.startPointerX, e.clientY - this.startPointerY);
    const duration = performance.now() - this.pointerDownTime;

    // Clean Click Trigger (<= 6px and < 400ms)
    if (totalDist <= 6 && duration < 400) {
      this.handleClick(e);
    }

    this.potentialDragCrate = null;
    this.draggedCrate = null;
    this.isDraggingCrate = false;
  };

  private handlePointerLeave = (): void => {
    this.isPointerDown = false;
    if (this.touchLongPressTimer !== null) {
      clearTimeout(this.touchLongPressTimer);
      this.touchLongPressTimer = null;
    }
    if (this.currentFocusMode === 'album') {
      this.albumController.onDragEnd();
    }
    this.cardCaptionUI.hideTouchDragHint();
    this.cameraRig.resetParallax();
    this.clearHover();
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.currentFocusMode === 'none') {
      const zoomDelta = e.deltaY * 0.007;
      this.cameraRig.addZoom(zoomDelta);
    }
  };

  private handleTouchStart = (e: TouchEvent): void => {
    if (e.touches.length === 2 && this.currentFocusMode === 'none') {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      this.initialPinchDistance = Math.hypot(dx, dy);
    }
  };

  private handleTouchMove = (e: TouchEvent): void => {
    if (e.touches.length === 2 && this.currentFocusMode === 'none') {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);

      if (this.initialPinchDistance > 0) {
        const pinchDelta = (this.initialPinchDistance - dist) * 0.035;
        this.cameraRig.addZoom(pinchDelta);
        this.initialPinchDistance = dist;
      }
    }
  };

  private handleTouchEnd = (e: TouchEvent): void => {
    if (e.touches.length < 2) {
      this.initialPinchDistance = 0;
    }
  };

  /**
   * Raycasts to detect interactive target under cursor.
   */
  private checkHover(): void {
    this.raycaster.setFromCamera(this.pointerCoords, this.cameraRig.camera);
    const interactiveObjects = this.getInteractiveObjects();
    const intersects = this.raycaster.intersectObjects(interactiveObjects, true);

    if (intersects.length > 0) {
      const hitObj = intersects[0].object;

      // Card hover lift in active crate
      if (this.activeOpenCrate && hitObj.userData?.isCard) {
        const cardIndex = hitObj.userData.cardIndex;
        if (hitObj.userData.crateId === this.activeOpenCrate.id) {
          this.activeOpenCrate.setHoveredCard(cardIndex);
        }
      } else if (this.activeOpenCrate) {
        this.activeOpenCrate.setHoveredCard(-1);
      }

      const target = this.findInteractiveTarget(hitObj);
      if (target) {
        // Lazy-load pavilion extra interior assets on hover / approach (Task 1)
        if (target.id === 'sandstone-pavilion') {
          this.pavilionProp?.lazyLoadInteriorAssets();
          this.onPavilionHoverCallback?.();
        }
        this.setHover(target);
        return;
      }
    } else {
      if (this.activeOpenCrate) {
        this.activeOpenCrate.setHoveredCard(-1);
      }
    }

    this.clearHover();
  }

  private findInteractiveTarget(obj: THREE.Object3D): InteractiveTarget | null {
    let curr: THREE.Object3D | null = obj;

    // 1. Check if obj is an album photo card in ring
    if (curr.userData?.isAlbumPhoto) {
      return {
        id: `album-photo-${curr.userData.photoIndex}`,
        title: curr.userData.photo?.title || 'Photo Memoir',
        hint: curr.userData.hint || 'Click to bring to front or view lightbox',
        rootObject: curr,
        isAlbumPhoto: true,
        photoIndex: curr.userData.photoIndex,
      };
    }

    // 2. Check if obj itself is a project card
    if (curr.userData?.isCard) {
      return {
        id: `card-${curr.userData.cardIndex}`,
        title: curr.userData.project?.title || 'Project',
        hint: 'Click to select / open',
        rootObject: curr,
        isCard: true,
        cardIndex: curr.userData.cardIndex,
        project: curr.userData.project,
        crateId: curr.userData.crateId,
      };
    }

    // 3. Traverse upwards to find interactive target or root crate
    let rootInteractive: THREE.Object3D | null = null;
    let foundCrateId: string | undefined = undefined;
    let foundDragHandle: boolean = false;

    while (curr) {
      if (curr.userData?.isInteractive) {
        if (!rootInteractive) {
          rootInteractive = curr;
        }
        if (curr.userData?.crateId) {
          foundCrateId = curr.userData.crateId;
        }
        if (curr.userData?.isCrateDragHandle) {
          foundDragHandle = true;
        }
        if (curr.userData?.isCrateRoot) {
          rootInteractive = curr;
          foundCrateId = curr.userData.id;
          break;
        }
      }
      curr = curr.parent;
    }

    if (rootInteractive) {
      return {
        id: rootInteractive.userData.id || foundCrateId || rootInteractive.name,
        title: rootInteractive.userData.title || foundCrateId || rootInteractive.name,
        hint: rootInteractive.userData.hint || 'Explore',
        rootObject: rootInteractive,
        crateId: foundCrateId || rootInteractive.userData.id,
        isCrateDragHandle: foundDragHandle,
      };
    }
    return null;
  }

  private setHover(target: InteractiveTarget): void {
    if (this.hoveredTarget?.id === target.id) {
      this.updateTooltipPosition();
      return;
    }

    if (this.hoveredTarget && !this.hoveredTarget.isCard && !this.hoveredTarget.isAlbumPhoto) {
      this.setObjectScaleTarget(this.hoveredTarget.rootObject, 1.0);
    }

    this.hoveredTarget = target;
    document.body.style.cursor = 'pointer';

    // Scale up subtle highlight on non-card props
    if (!target.isCard && !target.isAlbumPhoto) {
      this.setObjectScaleTarget(target.rootObject, 1.035);
    }

    // Hide small floating tooltip if a crate or album is already focused
    if (this.currentFocusMode === 'none') {
      this.tooltipTitleEl.textContent = target.title;
      this.tooltipDescEl.textContent = target.hint;
      this.tooltipEl.classList.add('visible');
      this.updateTooltipPosition();
    } else {
      this.tooltipEl.classList.remove('visible');
    }
  }

  private clearHover(): void {
    if (!this.hoveredTarget) return;

    if (!this.hoveredTarget.isCard && !this.hoveredTarget.isAlbumPhoto) {
      this.setObjectScaleTarget(this.hoveredTarget.rootObject, 1.0);
    }
    this.hoveredTarget = null;
    document.body.style.cursor = 'default';
    this.tooltipEl.classList.remove('visible');
  }

  private updateTooltipPosition(): void {
    if (!this.hoveredTarget) return;

    const worldPos = new THREE.Vector3();
    this.hoveredTarget.rootObject.getWorldPosition(worldPos);
    worldPos.y += 0.8;

    const screenPos = worldPos.clone().project(this.cameraRig.camera);
    const x = ((screenPos.x + 1) * window.innerWidth) / 2;
    const y = ((-screenPos.y + 1) * window.innerHeight) / 2;

    this.tooltipEl.style.left = `${x}px`;
    this.tooltipEl.style.top = `${y}px`;
  }

  private setObjectScaleTarget(obj: THREE.Object3D, targetScale: number): void {
    const entry = this.activeScales.get(obj) || { current: obj.scale.x, target: 1.0 };
    entry.target = targetScale;
    this.activeScales.set(obj, entry);
  }

  /**
   * Handles clean pointer click on objects or empty space.
   */
  private handleClick(e: PointerEvent): void {
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = -(e.clientY / window.innerHeight) * 2 + 1;
    this.pointerCoords.set(normX, normY);

    this.raycaster.setFromCamera(this.pointerCoords, this.cameraRig.camera);
    const interactiveObjects = this.getInteractiveObjects();
    const intersects = this.raycaster.intersectObjects(interactiveObjects, true);

    if (intersects.length > 0) {
      const hitObj = intersects[0].object;

      // 1. Click on an album photo card in ring (Task 1c)
      if (hitObj.userData?.isAlbumPhoto && this.currentFocusMode === 'album') {
        const photoIndex = hitObj.userData.photoIndex;
        this.albumController.handlePhotoClick(photoIndex);
        return;
      }

      // 2. Click on a project card in open crate
      if (hitObj.userData?.isCard && this.activeOpenCrate) {
        const cardIndex = hitObj.userData.cardIndex;
        const project = hitObj.userData.project as Project;

        if (this.activeOpenCrate.selectedCardIndex === cardIndex) {
          this.onNavigateToProjectCallback?.(project.slug);
          return;
        }

        this.activeOpenCrate.selectCard(cardIndex);
        this.updateCardCaption();
        return;
      }

      // 3. Click on a crate, photo album, or retro TV
      const target = this.findInteractiveTarget(hitObj);
      if (target) {
        // Crate check
        const crateMatch = this.crates.find(
          (c) => c.id === target.crateId || c.id === target.id
        );

        if (crateMatch) {
          if (this.activeOpenCrate === crateMatch) {
            this.setFocusMode('none');
          } else {
            this.setFocusMode('crate', crateMatch);
          }
          return;
        }

        // Photo Album on table click (Task 1)
        if (target.id === 'photo-album' || target.id === 'stone-table') {
          if (this.currentFocusMode === 'album') {
            this.setFocusMode('none');
          } else {
            this.setFocusMode('album');
          }
          return;
        }

        // Retro TV click (Task 2)
        if (target.id === 'retro-tv') {
          if (this.currentFocusMode === 'tv') {
            this.setFocusMode('none');
          } else {
            this.setFocusMode('tv');
          }
          return;
        }

        // Pavilion / Studio click (Task 1)
        if (target.id === 'sandstone-pavilion') {
          if (this.currentFocusMode === 'pavilion') {
            this.setFocusMode('none');
          } else {
            this.setFocusMode('pavilion');
          }
          return;
        }

        // Other props (Flag, etc.)
        this.onClickPropCallback?.(target);
        return;
      }
    }

    // Clicking empty space closes active focus mode (unless lightbox is open)
    if (this.currentFocusMode !== 'none') {
      if (this.currentFocusMode === 'album' && this.albumController.isLightboxOpen()) {
        return;
      }
      this.setFocusMode('none');
    }
  }

  private updateCardCaption(): void {
    if (!this.activeOpenCrate) {
      this.cardCaptionUI.hide();
      return;
    }

    const proj = this.activeOpenCrate.getSelectedProject();
    if (!proj) {
      this.cardCaptionUI.hide();
      return;
    }

    this.cardCaptionUI.show(proj, {
      currentIndex: this.activeOpenCrate.selectedCardIndex,
      totalCount: this.activeOpenCrate.categoryProjects.length,
      onNext: () => {
        this.activeOpenCrate?.nextCard();
        this.updateCardCaption();
      },
      onPrev: () => {
        this.activeOpenCrate?.prevCard();
        this.updateCardCaption();
      },
      onClose: () => {
        this.setFocusMode('none');
      },
      onOpenCaseStudy: (p) => {
        this.onNavigateToProjectCallback?.(p.slug);
      },
    });
  }

  public update(deltaTime: number): void {
    const blend = 1.0 - Math.exp(-12.0 * deltaTime);

    for (const [obj, scale] of this.activeScales.entries()) {
      scale.current = THREE.MathUtils.lerp(scale.current, scale.target, blend);
      obj.scale.setScalar(scale.current);

      if (Math.abs(scale.current - scale.target) < 0.001) {
        obj.scale.setScalar(scale.target);
        if (scale.target === 1.0) {
          this.activeScales.delete(obj);
        }
      }
    }

    if (this.hoveredTarget && this.currentFocusMode === 'none') {
      this.updateTooltipPosition();
    }
  }

  public dispose(): void {
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    window.removeEventListener('pointerleave', this.handlePointerLeave);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    this.canvas.removeEventListener('touchstart', this.handleTouchStart);
    this.canvas.removeEventListener('touchmove', this.handleTouchMove);
    this.canvas.removeEventListener('touchend', this.handleTouchEnd);
    this.tooltipEl.remove();
  }
}
