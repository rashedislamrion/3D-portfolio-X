import * as THREE from 'three';
import './styles/main.css';
import { CoreRenderer, isWebGLAvailable } from './core/renderer.ts';
import { CameraRig } from './core/cameraRig.ts';
import { RenderLoop } from './core/loop.ts';
import { Sky } from './world/sky.ts';
import { SandTerrain } from './world/sand.ts';
import { Lighting } from './world/lighting.ts';
import { SceneLayout } from './world/layout.ts';
import {
  PropsManager,
  createStoneTable,
  createCategoryCrate,
  createRetroTV,
  createSandstonePavilion,
  createSceneDetails,
} from './world/props/index.ts';
import { DustParticlesSystem } from './world/props/dust.ts';
import { StageTransitionManager } from './core/stageTransition.ts';
import { InteractionManager } from './interaction/index.ts';
import {
  IntroManager,
  HUD,
  WebGLFallback,
  DevFPSCounter,
  CardCaptionUI,
  ModalManager,
  IndexModal,
  AboutModal,
  ContactModal,
  TVOverlay,
} from './ui/index.ts';
import { AlbumController } from './world/props/album.ts';
import { Router } from './pages/router.ts';
import { projects, categories, getProjectsByCategory } from './data/projects.ts';
import { siteConfig } from './data/site.ts';
import { AdaptiveQualityManager, isDeviceWeak } from './core/quality.ts';
import type { CategoryCrateProp } from './world/props/crates.ts';

/**
 * Main 3D World Bootstrap
 * Orchestrates WebGLRenderer, procedural sky, sand terrain, lighting,
 * scene props (stone table with album, 3 category crates with cards, retro TV,
 * sandstone horizon pavilion, flag, grass, footprints), responsive layout,
 * raycasting interaction, adaptive quality, dynamic code splitting, and HUD.
 */
function bootstrap(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#webgl-canvas');
  const appContainer = document.querySelector<HTMLElement>('#app');

  if (!canvas || !appContainer) {
    console.error('Core DOM mounts missing.');
    return;
  }

  // 1. Task 8: WebGL Capability Detection & Editorial Fallback
  const webglFallback = new WebGLFallback(appContainer);
  if (!isWebGLAvailable() || isDeviceWeak()) {
    webglFallback.show();
    return;
  }

  // 2. Camera Rig with Damped Navigation & Bounded Orbit (Task 5 & Controls)
  const cameraRig = new CameraRig();
  let sceneLayout: SceneLayout | null = null;

  // 3. Adaptive Quality Tiering (Task 1: Mobile & FPS Optimization)
  let coreRenderer: CoreRenderer;
  let lighting: Lighting;
  let renderer: THREE.WebGLRenderer;

  const qualityManager = new AdaptiveQualityManager();
  const qualityConfig = qualityManager.getConfig();

  qualityManager.subscribe((config) => {
    if (coreRenderer) {
      coreRenderer.setDprCap(config.maxDpr);
    }
    if (lighting && renderer) {
      lighting.setShadowMapSize(renderer, config.shadowMapSize);
    }
    console.log(`[Quality] Applied tier: ${config.tier} (DPR: ${config.maxDpr}, Shadows: ${config.shadowMapSize}px)`);
  });

  // 4. Core WebGL Renderer (Task 1)
  coreRenderer = new CoreRenderer(canvas, {
    dprCap: qualityConfig.maxDpr,
    onContextLost: () => {
      webglFallback.show();
    },
    onResize: (width, height) => {
      cameraRig.updateAspect(width, height);
      sceneLayout?.update(width, height);
    },
  });

  const initializedRenderer = coreRenderer.init();
  if (!initializedRenderer) {
    webglFallback.show();
    return;
  }
  renderer = initializedRenderer;

  // 5. Scene & Lighting (Task 4)
  const scene = new THREE.Scene();
  lighting = new Lighting({
    shadowMapSize: qualityConfig.shadowMapSize,
  });
  scene.add(lighting.group);
  scene.fog = lighting.fog;

  // 6. Procedural Sky Dome & PMREM Reflections (Task 2)
  const sky = new Sky({
    sunPosition: lighting.getSunPosition(),
  });
  scene.add(sky.group);

  try {
    const envTexture = sky.generateEnvironmentMap(renderer);
    scene.environment = envTexture;
  } catch (err) {
    console.warn('PMREM environment generation warning:', err);
  }

  // 7. Procedural Sand Terrain with Tiered Subdivisions (Task 3 & 7)
  const sand = new SandTerrain({
    subdivisions: qualityConfig.terrainSubdivisions,
  });
  scene.add(sand.group);

  // 8. Props Construction (Task 1)
  const propsManager = new PropsManager();
  const propsMap = new Map<string, any>();

  // a. Stone slab table with closed photo album
  const tableProp = createStoneTable();
  propsManager.register(tableProp);
  propsMap.set(tableProp.id, tableProp);
  scene.add(tableProp.object);

  // b. Three wooden display crates derived from projects.ts categories
  const crateProps: CategoryCrateProp[] = [];
  categories.forEach((catName, idx) => {
    const catProjects = getProjectsByCategory(catName);
    const crateProp = createCategoryCrate(catName, idx, catProjects);
    propsManager.register(crateProp);
    propsMap.set(crateProp.id, crateProp);
    crateProps.push(crateProp);
    scene.add(crateProp.object);
  });

  // c. Small retro television set
  const tvProp = createRetroTV();
  propsManager.register(tvProp);
  propsMap.set(tvProp.id, tvProp);
  scene.add(tvProp.object);

  // d. Distant sandstone horizon pavilion / portal
  const pavilionProp = createSandstonePavilion();
  propsManager.register(pavilionProp);
  propsMap.set(pavilionProp.id, pavilionProp);
  scene.add(pavilionProp.object);

  // e. Flag, dune grass tufts (scaled by quality tier), footprint trail
  const details = createSceneDetails({
    tuftCount: qualityConfig.grassTuftsCount,
  });
  propsManager.register(details.flagProp);
  propsMap.set(details.flagProp.id, details.flagProp);
  scene.add(details.flagProp.object);
  scene.add(details.grassGroup);
  scene.add(details.footprintGroup);

  // 9. Responsive Layout (Task 2) - Wide landscape vs. Tall portrait
  sceneLayout = new SceneLayout(propsMap, sand);
  sceneLayout.update(window.innerWidth, window.innerHeight, true);

  // 10. Floating Card Caption UI
  const cardCaptionUI = new CardCaptionUI(appContainer);

  const caseStudyOverlay = document.createElement('div');
  caseStudyOverlay.className = 'case-study-overlay';
  caseStudyOverlay.id = 'case-study-overlay';
  appContainer.appendChild(caseStudyOverlay);

  // 11. Full-Screen & Layered Modal System (Index, About, Contact)
  const modalManager = new ModalManager(appContainer);
  const router = new Router();

  // Accessibility: Connect Skip to Project List link
  const skipLink = document.querySelector<HTMLAnchorElement>('#skip-to-content-link');
  if (skipLink) {
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      modalManager.openModal('index');
    });
  }

  // 12. Dust Particles & Immersive Project Stage Transition (Task 2)
  const dustParticles = new DustParticlesSystem();
  scene.add(dustParticles.group);
  const stageTransition = new StageTransitionManager({
    cameraRig,
    sandTerrain: sand,
    dustParticles,
    getSinkingObjects: () => [
      tableProp.object,
      ...crateProps.map((c) => c.object),
      tvProp.object,
      details.flagProp.object,
    ],
  });

  // 13. Dynamic Code-Splitting: Lazy-Loaded Studio Overlay (Pavilion Section)
  let studioOverlayInstance: any = null;
  async function loadStudioOverlay() {
    if (!studioOverlayInstance && appContainer) {
      const { StudioOverlay } = await import('./ui/studioOverlay.ts');
      studioOverlayInstance = new StudioOverlay(appContainer, {
        onLeave: () => {
          interactionManager.setFocusMode('none');
        },
        onOpenContact: () => {
          interactionManager.setFocusMode('none');
          modalManager.openModal('contact');
        },
      });
      interactionManager.studioOverlay = studioOverlayInstance;
    }
    return studioOverlayInstance;
  }

  /**
   * Unified Project Navigation handler
   * Implements special stage transition for projects flagged `immersive: true`
   */
  function navigateToProject(slug: string): void {
    const isCaseStudyVisible = caseStudyOverlay.classList.contains('visible');
    const proj = projects.find((p) => p.slug === slug);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (proj?.immersive && !isCaseStudyVisible && !prefersReduced) {
      // 1. Exit active focus mode if any
      interactionManager.setFocusMode('none');
      // 2. Props sink, dust puffs rise, terrain flattens, camera tilts top-down
      stageTransition.startSink(() => {
        router.navigate(`/project/${slug}`);
      });
    } else {
      // Direct navigation (reduced motion gets instant cross-fade)
      router.navigate(`/project/${slug}`);
    }
  }

  const indexModal = new IndexModal(appContainer, {
    onNavigateToProject: (slug) => {
      modalManager.closeActiveModal();
      navigateToProject(slug);
    },
    onClose: () => {
      modalManager.closeActiveModal();
    },
  });
  modalManager.register(indexModal);

  const aboutModal = new AboutModal(appContainer, {
    onOpenContact: () => {
      modalManager.openModal('contact');
    },
    onClose: () => {
      modalManager.closeActiveModal();
    },
  });
  modalManager.register(aboutModal);

  const contactModal = new ContactModal(appContainer, {
    onClose: () => {
      modalManager.closeActiveModal();
    },
  });
  modalManager.register(contactModal);

  // 14. Dynamic Code-Splitting: Lazy-Loaded Case Study View
  let caseStudyViewInstance: any = null;
  async function loadCaseStudyView() {
    if (!caseStudyViewInstance) {
      const { CaseStudyView } = await import('./pages/caseStudy.ts');
      caseStudyViewInstance = new CaseStudyView(caseStudyOverlay, {
        onBackToWorld: () => {
          router.navigate('/');
        },
        onOpenProjects: () => {
          modalManager.openModal('index');
        },
        onOpenAbout: () => {
          modalManager.openModal('about');
        },
        onOpenContact: () => {
          modalManager.openModal('contact');
        },
        onNavigate: (slug: string) => {
          navigateToProject(slug);
        },
      });
    }
    return caseStudyViewInstance;
  }

  router.on('/project/:slug', async (params) => {
    // Ensure intro is bypassed on direct case study loads
    sessionStorage.setItem('portfolio_intro_seen', 'true');
    cameraRig.skipIntro();

    const view = await loadCaseStudyView();
    const success = view.render(params.slug);
    if (success) {
      caseStudyOverlay.classList.add('visible');
      canvas.setAttribute('aria-hidden', 'true');
    }
  });

  router.on('/', () => {
    if (caseStudyViewInstance) {
      caseStudyViewInstance.cleanup();
    }
    caseStudyOverlay.classList.remove('visible');
    canvas.removeAttribute('aria-hidden');

    // If props were sunk or sinking during immersive project, play the reverse (props rise back)
    if (stageTransition.getState() === 'sunk' || stageTransition.getState() === 'sinking') {
      stageTransition.startRise();
    }

    // Restore Home Document Title and Description
    document.title = `${siteConfig.name} · ${siteConfig.role}`;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', siteConfig.bio);
  });

  router.notFound(async (path) => {
    sessionStorage.setItem('portfolio_intro_seen', 'true');
    cameraRig.skipIntro();

    const slug = path.replace(/^\/project\//, '').replace(/^\//, '');
    const view = await loadCaseStudyView();
    view.render(slug || 'unknown');
    caseStudyOverlay.classList.add('visible');
  });

  // 15. Album Controller & TV Overlay
  const albumController = new AlbumController({
    scene,
    container: appContainer,
    cameraRig,
    getTableObject: () => tableProp.object,
    onClose: () => {
      interactionManager.setFocusMode('none');
    },
  });
  albumController.linkTableBookMeshes(tableProp.albumGroup);

  const tvOverlay = new TVOverlay(appContainer, {
    onClose: () => {
      interactionManager.setFocusMode('none');
    },
    onOpenContact: () => {
      modalManager.openModal('contact');
    },
  });

  // 16. Pointer Raycasting, Tooltips, Crate Drag & Camera Controls
  const interactionManager = new InteractionManager({
    canvas,
    cameraRig,
    getInteractiveObjects: () => propsManager.getInteractiveObjects(),
    container: appContainer,
    crates: crateProps,
    sandTerrain: sand,
    cardCaptionUI,
    albumController,
    tvOverlay,
    tableObject: tableProp.object,
    tvObject: tvProp.object,
    pavilionProp,
    pavilionObject: pavilionProp.object,
    onPavilionHover: () => {
      loadStudioOverlay();
    },
    onPavilionFocus: async () => {
      const overlay = await loadStudioOverlay();
      overlay.show();
    },
    onNavigateToProject: (slug) => {
      navigateToProject(slug);
    },
    onClickProp: (target) => {
      console.log(`[Interaction] Selected: ${target.title} (${target.id})`);
      if (target.id === 'sandstone-pavilion') {
        loadStudioOverlay();
      }
    },
  });

  // Mid-animation interruption safe guard (Task 4)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stageTransition.isBusy()) {
      e.preventDefault();
      stageTransition.interrupt();
      if (caseStudyOverlay.classList.contains('visible')) {
        router.navigate('/');
      }
    }
  });

  // Resolve initial route (direct URL load /project/:slug or /)
  router.resolve();

  // Check initial URL hash (#index, #about, #contact)
  modalManager.checkInitialHash();

  // 17. UI Layer: HUD with Modal triggers & Hidden Dev FPS Counter
  new HUD(appContainer, {
    onProjectsClick: () => {
      modalManager.openModal('index');
    },
    onMeClick: () => {
      modalManager.openModal('about');
    },
  });
  const fpsCounter = new DevFPSCounter(appContainer);

  // Expose components for verification and debugging
  (window as any).__PORTFOLIO__ = {
    interactionManager,
    albumController,
    tvOverlay,
    stageTransition,
    dustParticles,
    pavilionProp,
    crateProps,
    cameraRig,
    router,
    cardCaptionUI,
    modalManager,
    indexModal,
    aboutModal,
    contactModal,
    qualityManager,
    getCaseStudyView: loadCaseStudyView,
    getStudioOverlay: loadStudioOverlay,
  };

  // 18. Render Loop with Adaptive Quality Monitoring
  const renderLoop = new RenderLoop();
  renderLoop.add((deltaTime) => {
    cameraRig.update(deltaTime);
    sky.update(deltaTime);
    sand.update(deltaTime);
    propsManager.update(deltaTime);
    albumController.update(deltaTime);
    interactionManager.update(deltaTime);
    stageTransition.update(deltaTime);
    qualityManager.update(deltaTime);

    renderer.render(scene, cameraRig.camera);
    fpsCounter.update();
  });
  renderLoop.start();

  // 19. Loader & Intro Sequence with Stalled Loading Handling
  const isDirectProjectRoute = window.location.pathname.startsWith('/project/');
  if (isDirectProjectRoute) {
    sessionStorage.setItem('portfolio_intro_seen', 'true');
  }

  const introManager = new IntroManager(appContainer, {
    onIntroSkip: () => {
      cameraRig.skipIntro();
    },
    onBrowseProjects: () => {
      cameraRig.skipIntro();
      modalManager.openModal('index');
    },
  });

  const hasSeenIntro = sessionStorage.getItem('portfolio_intro_seen') === 'true';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  introManager.startLoading();

  if (!hasSeenIntro && !prefersReducedMotion && !isDirectProjectRoute) {
    cameraRig.startIntro(5.0);
  } else {
    cameraRig.skipIntro();
  }

  // Teardown / Cleanup
  window.addEventListener('beforeunload', () => {
    renderLoop.dispose();
    coreRenderer.dispose();
    sky.dispose();
    sand.dispose();
    lighting.dispose();
    propsManager.disposeAll();
    details.dispose();
    albumController.dispose();
    tvOverlay.dispose();
    studioOverlayInstance?.dispose();
    stageTransition.dispose();
    interactionManager.dispose();
    modalManager.dispose();
    indexModal.dispose();
    aboutModal.dispose();
    contactModal.dispose();
    caseStudyViewInstance?.dispose();
    cameraRig.dispose();
    introManager.dispose();
    fpsCounter.dispose();
  });
}

// Ensure DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
