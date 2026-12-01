import { siteConfig } from '../data/site.ts';

export interface TVOverlayOptions {
  onClose: () => void;
  onOpenContact?: () => void;
}

/**
 * TV Focus Overlay
 * Presents the "Why Work With Me" cinematic showcase.
 * Plays videoUrl lazily if provided; otherwise renders high-fidelity poster + text fallback.
 * Strictly pauses video on close and when tab visibility changes (document.hidden).
 */
export class TVOverlay {
  private container: HTMLElement;
  private overlayEl: HTMLElement;
  private videoEl: HTMLVideoElement | null = null;
  private closeBtn: HTMLButtonElement;
  private isOpen: boolean = false;
  private previousActiveElement: HTMLElement | null = null;
  private options: TVOverlayOptions;
  private onVisibilityChangeBound: () => void;

  constructor(container: HTMLElement, options: TVOverlayOptions) {
    this.container = container;
    this.options = options;

    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'tv-overlay';
    this.overlayEl.id = 'tv-overlay';
    this.overlayEl.setAttribute('role', 'dialog');
    this.overlayEl.setAttribute('aria-modal', 'true');
    this.overlayEl.setAttribute('aria-label', 'Why Work With Me');
    this.overlayEl.setAttribute('tabindex', '-1');

    const hasVideo = Boolean(siteConfig.videoUrl && siteConfig.videoUrl.trim().length > 0);

    const mediaHtml = hasVideo
      ? `
        <div class="tv-media-container">
          <video 
            class="tv-video-player" 
            id="tv-video-player" 
            preload="none" 
            playsinline 
            controls 
            poster="${siteConfig.videoPoster || ''}">
            <source src="${siteConfig.videoUrl}" type="video/mp4">
            Your browser does not support HTML5 video streaming.
          </video>
        </div>
      `
      : `
        <div class="tv-media-container poster-fallback">
          <img class="tv-poster-img" src="${siteConfig.videoPoster || ''}" alt="Why Work With Me Showcase Poster" />
          <div class="tv-poster-badge">
            <span class="status-dot"></span> DIRECT TRANSMISSION · ETHOS & CAPABILITIES
          </div>
        </div>
      `;

    this.overlayEl.innerHTML = `
      <div class="tv-overlay-backdrop" id="tv-overlay-backdrop"></div>
      <div class="tv-overlay-card glass-panel" id="tv-overlay-card">
        <header class="tv-overlay-header">
          <div class="tv-header-info">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span class="status-badge" style="font-size: 0.72rem; padding: 0.2rem 0.6rem;">
                <span class="status-dot"></span> RETRO CRT 04
              </span>
              <span style="font-family: var(--font-mono); font-size: 0.75rem; opacity: 0.65;">1080p WebGL Feed</span>
            </div>
            <h2 class="tv-overlay-title">Why Work With Me</h2>
          </div>
          <button type="button" class="close-btn" id="tv-overlay-close" aria-label="Close TV Display">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </header>

        <div class="tv-overlay-body">
          ${mediaHtml}

          <div class="tv-principles-section">
            <h3 class="tv-section-title">Core Principles &amp; Delivery Standards</h3>
            <div class="tv-principles-grid">
              ${siteConfig.whyWorkWithMe.map((item, idx) => {
                const parts = item.split(':');
                const title = parts.length > 1 ? parts[0] : `Principle 0${idx + 1}`;
                const desc = parts.length > 1 ? parts.slice(1).join(':') : item;
                return `
                  <div class="tv-principle-card">
                    <div class="tv-card-header">
                      <span class="tv-card-num">0${idx + 1}</span>
                      <h4 class="tv-card-title">${title}</h4>
                    </div>
                    <p class="tv-card-desc">${desc.trim()}</p>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <footer class="tv-overlay-footer">
          <button type="button" class="pill-btn primary" id="tv-get-in-touch-btn">
            Get In Touch <span aria-hidden="true">→</span>
          </button>
          <button type="button" class="pill-btn" id="tv-overlay-close-bottom">
            Return to World (Esc)
          </button>
        </footer>
      </div>
    `;

    this.container.appendChild(this.overlayEl);

    this.videoEl = this.overlayEl.querySelector<HTMLVideoElement>('#tv-video-player');
    this.closeBtn = this.overlayEl.querySelector<HTMLButtonElement>('#tv-overlay-close')!;

    // Visibility change handler to pause video when tab hidden
    this.onVisibilityChangeBound = () => {
      if (document.hidden && this.videoEl && !this.videoEl.paused) {
        this.videoEl.pause();
      }
    };
    document.addEventListener('visibilitychange', this.onVisibilityChangeBound);

    this.bindEvents();
  }

  private bindEvents(): void {
    this.closeBtn.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('#tv-overlay-close-bottom')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('#tv-overlay-backdrop')?.addEventListener('click', () => this.close());

    this.overlayEl.querySelector('#tv-get-in-touch-btn')?.addEventListener('click', () => {
      this.close();
      this.options.onOpenContact?.();
    });

    this.overlayEl.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.close();
      return;
    }

    // Focus Trap
    if (e.key === 'Tab') {
      const focusables = this.overlayEl.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, video, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  public show(): void {
    this.previousActiveElement = document.activeElement as HTMLElement | null;
    this.overlayEl.classList.add('visible');
    this.isOpen = true;

    // Move focus inside
    setTimeout(() => {
      this.closeBtn.focus();
    }, 50);
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;

    // Strict guardrail: Pause video on close
    if (this.videoEl) {
      this.videoEl.pause();
    }

    this.overlayEl.classList.remove('visible');

    if (this.previousActiveElement && typeof this.previousActiveElement.focus === 'function') {
      this.previousActiveElement.focus();
    }

    this.options.onClose();
  }

  public getIsActive(): boolean {
    return this.isOpen;
  }

  public dispose(): void {
    document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);
    this.overlayEl.removeEventListener('keydown', this.handleKeyDown);
    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl.removeAttribute('src');
      this.videoEl.load();
    }
    this.overlayEl.remove();
  }
}
