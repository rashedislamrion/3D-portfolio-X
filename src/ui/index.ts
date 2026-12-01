import { siteConfig } from '../data/site.ts';
import { projects } from '../data/projects.ts';
export * from './cardCaption.ts';
export * from './modalManager.ts';
export * from './indexModal.ts';
export * from './aboutModal.ts';
export * from './contactModal.ts';
export * from './albumLightbox.ts';
export * from './tvOverlay.ts';

export interface LoaderCallbacks {
  onIntroSkip?: () => void;
  onComplete?: () => void;
  onBrowseProjects?: () => void;
}

const LOADER_STATUS_MESSAGES = [
  'Smoothing the dunes…',
  'Placing the crates…',
  'Warming up the sun…',
  'Calibrating atmospheric light…',
];

const INTRO_STORAGE_KEY = 'portfolio_intro_seen';

/**
 * Manages the Loader Progress, Status Message Cycling, and Intro Overlay.
 */
export class IntroManager {
  private container: HTMLElement;
  private loaderEl: HTMLElement | null = null;
  private introEl: HTMLElement | null = null;
  private statusTextEl: HTMLElement | null = null;
  private barFillEl: HTMLElement | null = null;
  private skipBtnEl: HTMLButtonElement | null = null;

  private messageIndex: number = 0;
  private messageIntervalId: number | null = null;
  private progress: number = 0;
  private progressIntervalId: number | null = null;
  private stallTimeoutId: number | null = null;
  private isIntroActive: boolean = false;
  private hasSeenIntro: boolean = false;
  private isReducedMotion: boolean = false;

  private onIntroSkipCallback?: () => void;
  private onCompleteCallback?: () => void;
  private onBrowseProjectsCallback?: () => void;

  constructor(container: HTMLElement, callbacks: LoaderCallbacks = {}) {
    this.container = container;
    this.onIntroSkipCallback = callbacks.onIntroSkip;
    this.onCompleteCallback = callbacks.onComplete;
    this.onBrowseProjectsCallback = callbacks.onBrowseProjects;

    this.hasSeenIntro = sessionStorage.getItem(INTRO_STORAGE_KEY) === 'true';
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.render();
  }

  private render(): void {
    // 1. Loader Overlay
    this.loaderEl = document.createElement('div');
    this.loaderEl.className = 'loader-overlay';
    this.loaderEl.id = 'loader-overlay';
    this.loaderEl.setAttribute('role', 'status');
    this.loaderEl.setAttribute('aria-live', 'polite');

    this.loaderEl.innerHTML = `
      <div class="loader-card" id="loader-card">
        <svg class="loader-emblem" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>
          <circle cx="24" cy="24" r="8" fill="currentColor"/>
          <path d="M10 34C16 30 20 28 24 30C28 32 32 30 38 26" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
        <h2 class="loader-title">${siteConfig.name}</h2>
        <div class="loader-bar-container">
          <div class="loader-bar-fill" id="loader-bar-fill"></div>
        </div>
        <p class="loader-status-text" id="loader-status-text">${LOADER_STATUS_MESSAGES[0]}</p>
        <div class="loader-stall-container" id="loader-stall-container" style="display: none;"></div>
      </div>
    `;
    this.container.appendChild(this.loaderEl);

    this.barFillEl = this.loaderEl.querySelector<HTMLElement>('#loader-bar-fill');
    this.statusTextEl = this.loaderEl.querySelector<HTMLElement>('#loader-status-text');

    // 2. Intro Overlay
    this.introEl = document.createElement('div');
    this.introEl.className = 'intro-overlay hidden';
    this.introEl.id = 'intro-overlay';

    this.introEl.innerHTML = `
      <div class="intro-content">
        <span class="intro-eyebrow">Welcome to</span>
        <h1 class="intro-headline">Rashed's World</h1>
        <p class="intro-role">${siteConfig.role}</p>
        <div class="intro-actions">
          <button type="button" class="pill-btn" id="skip-intro-btn">
            Skip intro <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    `;
    this.container.appendChild(this.introEl);

    this.skipBtnEl = this.introEl.querySelector<HTMLButtonElement>('#skip-intro-btn');
    if (this.skipBtnEl) {
      this.skipBtnEl.addEventListener('click', () => {
        this.skipIntro();
      });
    }
  }

  /**
   * Starts simulated asset calibration and status text progression.
   */
  public startLoading(): void {
    // If intro was already seen in session or user requested reduced motion, quick load
    const quickLoad = this.hasSeenIntro || this.isReducedMotion;
    const stepDuration = quickLoad ? 50 : 220;

    // Cycle status messages
    this.messageIntervalId = window.setInterval(() => {
      this.messageIndex = (this.messageIndex + 1) % LOADER_STATUS_MESSAGES.length;
      if (this.statusTextEl) {
        this.statusTextEl.textContent = LOADER_STATUS_MESSAGES[this.messageIndex];
      }
    }, quickLoad ? 200 : 700);

    // Increment progress bar
    this.progressIntervalId = window.setInterval(() => {
      this.progress += quickLoad ? 25 : Math.random() * 18 + 10;
      if (this.progress > 100) this.progress = 100;

      if (this.barFillEl) {
        this.barFillEl.style.width = `${this.progress}%`;
      }

      if (this.progress >= 100) {
        this.finishLoading();
      }
    }, stepDuration);

    // Stall timeout (6.5s) if loading hangs or connection stalls
    this.stallTimeoutId = window.setTimeout(() => {
      if (this.loaderEl && !this.loaderEl.classList.contains('hidden') && this.progress < 100) {
        this.showStallAlert();
      }
    }, 6500);
  }

  private showStallAlert(): void {
    const stallContainer = this.loaderEl?.querySelector<HTMLElement>('#loader-stall-container');
    if (!stallContainer) return;

    stallContainer.style.display = 'flex';
    stallContainer.innerHTML = `
      <div class="loader-stall-alert" role="alert" style="margin-top: 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.75rem;">
        <p style="font-size: 0.85rem; opacity: 0.8; text-align: center;">
          Scene calibration is taking longer than expected.
        </p>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center;">
          <button type="button" class="pill-btn primary" id="loader-retry-btn" style="min-height: 44px;">
            ↻ Reload
          </button>
          <button type="button" class="pill-btn" id="loader-browse-projects-btn" style="min-height: 44px;">
            Browse project list →
          </button>
        </div>
      </div>
    `;

    stallContainer.querySelector('#loader-retry-btn')?.addEventListener('click', () => {
      window.location.reload();
    });

    stallContainer.querySelector('#loader-browse-projects-btn')?.addEventListener('click', () => {
      this.finishLoading();
      this.onBrowseProjectsCallback?.();
    });
  }

  private finishLoading(): void {
    if (this.stallTimeoutId !== null) {
      clearTimeout(this.stallTimeoutId);
      this.stallTimeoutId = null;
    }
    if (this.progressIntervalId !== null) {
      clearInterval(this.progressIntervalId);
      this.progressIntervalId = null;
    }
    if (this.messageIntervalId !== null) {
      clearInterval(this.messageIntervalId);
      this.messageIntervalId = null;
    }

    // Dismiss loader overlay
    setTimeout(() => {
      if (this.loaderEl) {
        this.loaderEl.classList.add('hidden');
        setTimeout(() => {
          if (this.loaderEl) this.loaderEl.style.display = 'none';
        }, 350);
      }

      // If user has seen intro or reduced-motion is requested, bypass intro entirely
      if (this.hasSeenIntro || this.isReducedMotion) {
        this.onCompleteCallback?.();
      } else {
        this.showIntro();
      }
    }, 180);
  }

  private showIntro(): void {
    if (this.loaderEl) {
      this.loaderEl.style.display = 'none';
    }
    this.isIntroActive = true;
    this.introEl?.classList.remove('hidden');

    // Auto-advance after 5 seconds if not skipped
    setTimeout(() => {
      if (this.isIntroActive) {
        this.skipIntro();
      }
    }, 5200);
  }

  public skipIntro(): void {
    if (this.stallTimeoutId !== null) {
      clearTimeout(this.stallTimeoutId);
      this.stallTimeoutId = null;
    }
    if (!this.isIntroActive) return;
    this.isIntroActive = false;

    // Mark intro seen in sessionStorage
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }

    // Hide intro with smooth fade
    this.introEl?.classList.add('hidden');

    this.onIntroSkipCallback?.();
    this.onCompleteCallback?.();
  }

  public dispose(): void {
    if (this.stallTimeoutId !== null) clearTimeout(this.stallTimeoutId);
    if (this.progressIntervalId !== null) clearInterval(this.progressIntervalId);
    if (this.messageIntervalId !== null) clearInterval(this.messageIntervalId);
    this.loaderEl?.remove();
    this.introEl?.remove();
  }
}

export interface HUDOptions {
  onProjectsClick?: () => void;
  onMeClick?: () => void;
}

/**
 * Task 7: Renders the persistent Heads-Up Display (HUD)
 */
export class HUD {
  private element: HTMLElement;
  private onProjectsClick?: () => void;
  private onMeClick?: () => void;

  constructor(container: HTMLElement, options: HUDOptions = {}) {
    this.onProjectsClick = options.onProjectsClick;
    this.onMeClick = options.onMeClick;

    this.element = document.createElement('header');
    this.element.className = 'hud-layer';
    this.element.id = 'hud-layer';

    this.element.innerHTML = `
      <div class="hud-header">
        <div class="hud-branding">
          <div style="display: flex; align-items: center; gap: 0.65rem;">
            <span class="hud-name">${siteConfig.name}</span>
            <span class="status-badge" style="font-size: 0.7rem; padding: 0.2rem 0.6rem;">
              <span class="status-dot"></span> 3D World
            </span>
          </div>
          <p class="hud-role">${siteConfig.role}</p>
        </div>
        <nav class="hud-nav" aria-label="Main Navigation">
          <button type="button" class="pill-btn" id="hud-projects-btn" aria-label="View Projects">
            Projects
          </button>
          <button type="button" class="pill-btn" id="hud-me-btn" aria-label="About Me">
            Me
          </button>
        </nav>
      </div>
      <div class="hud-footer" style="pointer-events: none; display: flex; justify-content: space-between; align-items: flex-end; width: 100%;">
        <p style="font-family: var(--font-mono); font-size: 0.72rem; opacity: 0.55;">
          ${siteConfig.location} · Lat/Long Desert Horizon
        </p>
        <p style="font-family: var(--font-mono); font-size: 0.72rem; opacity: 0.55;">
          Press [~] for Dev Stats
        </p>
      </div>
    `;

    container.appendChild(this.element);

    this.element.querySelector('#hud-projects-btn')?.addEventListener('click', () => {
      this.onProjectsClick?.();
    });

    this.element.querySelector('#hud-me-btn')?.addEventListener('click', () => {
      this.onMeClick?.();
    });
  }

  public setVisible(visible: boolean): void {
    this.element.style.opacity = visible ? '1' : '0';
  }

  public dispose(): void {
    this.element.remove();
  }
}

export interface WebGLFallbackOptions {
  onOpenProjectsModal?: () => void;
  onOpenAboutModal?: () => void;
  onOpenContactModal?: () => void;
}

/**
 * Editorial Mobile & Hardware Fallback Layout
 * Renders when WebGL is unavailable or the device is weak.
 * Provides Hero, Short About, Categorized Project Groups, and Direct Contact.
 */
export class WebGLFallback {
  private element: HTMLElement;

  constructor(container: HTMLElement, _options: WebGLFallbackOptions = {}) {
    this.element = document.createElement('div');
    this.element.className = 'webgl-fallback';
    this.element.id = 'webgl-fallback';

    // Group projects by category
    const categoriesList = Array.from(new Set(projects.map((p) => p.category)));
    const allSkills = siteConfig.skills.flatMap((c) => c.skills);
    const expText = siteConfig.experience.length > 0
      ? `${siteConfig.experience[0].role} · ${siteConfig.experience[0].company}`
      : 'Engineering & Systems Design';

    this.element.innerHTML = `
      <div class="editorial-fallback" id="editorial-fallback">
        <!-- Sticky Editorial Top Header -->
        <header class="fallback-header">
          <div class="fallback-brand">
            <span class="fallback-name">${siteConfig.name}</span>
            <span class="fallback-status-badge">
              <span class="status-dot"></span> Editorial View
            </span>
          </div>
          <div class="fallback-nav-actions">
            <a href="#project-list" class="pill-btn">Projects</a>
            <a href="#fallback-about" class="pill-btn">About</a>
            <button type="button" class="pill-btn primary" id="fallback-reload-btn" title="Reload and attempt 3D scene initialization">
              ↻ 3D Scene
            </button>
          </div>
        </header>

        <!-- Hero Section -->
        <section class="fallback-hero" aria-labelledby="fallback-hero-title">
          <span class="fallback-eyebrow">PORTFOLIO &amp; SELECTED WORKS</span>
          <h1 class="fallback-headline" id="fallback-hero-title">${siteConfig.role}</h1>
          <p class="fallback-bio">${siteConfig.bio}</p>
          <div class="fallback-hero-meta">
            <span>📍 ${siteConfig.location}</span>
            <span>✦ ${expText}</span>
            <span>✉ <a href="mailto:${siteConfig.email}" class="text-link">${siteConfig.email}</a></span>
          </div>
        </section>

        <!-- Short About & Principles Section -->
        <section class="fallback-about-section" id="fallback-about" aria-labelledby="fallback-about-title">
          <div class="fallback-section-header">
            <span class="section-num">01</span>
            <h2 class="section-title" id="fallback-about-title">About &amp; Capabilities</h2>
          </div>
          <p class="fallback-about-lead" style="line-height: 1.6; opacity: 0.85; max-width: 720px; font-size: 1.05rem;">
            ${siteConfig.bio}
          </p>
          <div class="fallback-skills-grid">
            ${allSkills
              .map(
                (skill: string) => `
              <div class="fallback-skill-card">
                <span class="skill-dot"></span>
                <span>${skill}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <!-- Project Groups (Categorized) -->
        <section class="fallback-projects-section" id="project-list" aria-labelledby="fallback-projects-title">
          <div class="fallback-section-header">
            <span class="section-num">02</span>
            <h2 class="section-title" id="fallback-projects-title">Selected Works (${projects.length})</h2>
          </div>

          <div class="fallback-categories-stack">
            ${categoriesList
              .map((cat) => {
                const catProjects = projects.filter((p) => p.category === cat);
                return `
                  <div class="fallback-category-group">
                    <div class="fallback-category-header">
                      <h3 class="category-heading">${cat}</h3>
                      <span class="category-count">${catProjects.length} Projects</span>
                    </div>

                    <div class="fallback-project-cards">
                      ${catProjects
                        .map(
                          (p) => `
                        <article class="fallback-project-card glass-panel" id="project-${p.slug}">
                          <div class="card-meta-row">
                            <span class="card-year">${p.year}</span>
                            <span class="card-role">${p.role}</span>
                            ${p.immersive ? '<span class="status-badge" style="font-size: 0.68rem;">Immersive</span>' : ''}
                          </div>
                          <h4 class="card-title">${p.title}</h4>
                          <p class="card-summary">${p.summary}</p>
                          <div class="card-tags-row">
                            ${p.tags.map((t) => `<span class="tag-pill">${t}</span>`).join('')}
                          </div>
                          <div class="card-action-row">
                            <a href="/project/${p.slug}" class="pill-btn primary" data-project-link="${p.slug}">
                              Open Case Study <span aria-hidden="true">→</span>
                            </a>
                          </div>
                        </article>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <!-- Editorial Contact Footer -->
        <footer class="fallback-footer" id="fallback-contact">
          <div class="fallback-footer-content">
            <h3 class="fallback-footer-title">Let's build something enduring.</h3>
            <p class="fallback-footer-text">Open for engineering leadership, UI/UX architecture, full-stack systems and Flutter mobile apps.</p>
            <div class="fallback-footer-actions">
              <a href="mailto:${siteConfig.email}" class="pill-btn primary" style="min-height: 44px;">
                ✉ ${siteConfig.email}
              </a>
              ${siteConfig.socials
                .map(
                  (s) => `
                <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="pill-btn" style="min-height: 44px;">
                  ${s.platform} ↗
                </a>
              `
                )
                .join('')}
            </div>
            <p class="fallback-footer-copyright">
              © ${new Date().getFullYear()} ${siteConfig.name} · All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    `;

    container.appendChild(this.element);

    const reloadBtn = this.element.querySelector<HTMLButtonElement>('#fallback-reload-btn');
    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => window.location.reload());
    }
  }

  public show(): void {
    this.element.classList.add('active');
    document.body.style.overflow = 'auto';
  }

  public hide(): void {
    this.element.classList.remove('active');
    document.body.style.overflow = 'hidden';
  }

  public dispose(): void {
    this.element.remove();
  }
}

/**
 * Task 9: Hidden Dev FPS Counter
 */
export class DevFPSCounter {
  private element: HTMLElement;
  private isVisible: boolean = false;
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private onKeyDownBound: (e: KeyboardEvent) => void;

  constructor(container: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'dev-fps-counter';
    this.element.id = 'dev-fps-counter';
    this.element.textContent = 'FPS: -- | -- ms';

    container.appendChild(this.element);

    this.onKeyDownBound = (e: KeyboardEvent) => {
      // Toggle on backtick / tilde key
      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        this.toggle();
      }
    };

    window.addEventListener('keydown', this.onKeyDownBound);
  }

  public toggle(): void {
    this.isVisible = !this.isVisible;
    if (this.isVisible) {
      this.element.classList.add('visible');
    } else {
      this.element.classList.remove('visible');
    }
  }

  public update(): void {
    if (!this.isVisible) return;

    this.frameCount++;
    const now = performance.now();
    const elapsed = now - this.lastTime;

    if (elapsed >= 500) {
      const fps = Math.round((this.frameCount * 1000) / elapsed);
      const frameTimeMs = (elapsed / this.frameCount).toFixed(1);
      this.element.textContent = `FPS: ${fps} | ${frameTimeMs}ms`;
      this.frameCount = 0;
      this.lastTime = now;
    }
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.element.remove();
  }
}
