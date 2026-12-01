import type { AlbumPhoto } from '../data/site.ts';

export interface AlbumLightboxOptions {
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

/**
 * Accessible Lightbox Modal for Full-Size Album Photo Inspection.
 * Supports ArrowLeft, ArrowRight, Escape, focus trap, and clean backdrop dismiss.
 */
export class AlbumLightbox {
  private container: HTMLElement;
  private overlayEl: HTMLElement;
  private photoImgEl: HTMLImageElement;
  private titleEl: HTMLElement;
  private captionEl: HTMLElement;
  private metaEl: HTMLElement;
  private counterEl: HTMLElement;
  private prevBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;
  private closeBtn: HTMLButtonElement;

  private isOpen: boolean = false;
  private photos: AlbumPhoto[] = [];
  private currentIndex: number = 0;
  private previousActiveElement: HTMLElement | null = null;
  private options: AlbumLightboxOptions;

  constructor(container: HTMLElement, options: AlbumLightboxOptions) {
    this.container = container;
    this.options = options;

    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'album-lightbox-overlay';
    this.overlayEl.id = 'album-lightbox';
    this.overlayEl.setAttribute('role', 'dialog');
    this.overlayEl.setAttribute('aria-modal', 'true');
    this.overlayEl.setAttribute('aria-label', 'Photo Details');
    this.overlayEl.setAttribute('tabindex', '-1');

    this.overlayEl.innerHTML = `
      <div class="album-lightbox-backdrop" id="album-lightbox-backdrop"></div>
      <div class="album-lightbox-card glass-panel" id="album-lightbox-card">
        <header class="album-lightbox-header">
          <div class="album-lightbox-badges">
            <span class="status-badge" id="album-lightbox-counter">Photo 1 of 6</span>
            <span class="status-badge" id="album-lightbox-meta" style="font-size: 0.75rem;">2019 · Dhaka</span>
          </div>
          <button type="button" class="close-btn" id="album-lightbox-close" aria-label="Close Lightbox">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </header>

        <div class="album-lightbox-body">
          <div class="album-lightbox-media-wrap">
            <img class="album-lightbox-img" id="album-lightbox-img" src="" alt="Album photo display" />
            <button type="button" class="album-lightbox-nav-btn prev" id="album-lightbox-prev" aria-label="Previous Photo (←)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <button type="button" class="album-lightbox-nav-btn next" id="album-lightbox-next" aria-label="Next Photo (→)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
          <div class="album-lightbox-details">
            <h2 class="album-lightbox-title" id="album-lightbox-title">Photo Title</h2>
            <p class="album-lightbox-caption" id="album-lightbox-caption">Caption</p>
          </div>
        </div>

        <footer class="album-lightbox-footer">
          <span style="font-family: var(--font-mono); font-size: 0.72rem; opacity: 0.65;">Use ← / → keys to browse · Esc to close</span>
          <button type="button" class="pill-btn" id="album-lightbox-close-bottom">
            Done
          </button>
        </footer>
      </div>
    `;

    this.container.appendChild(this.overlayEl);

    this.photoImgEl = this.overlayEl.querySelector<HTMLImageElement>('#album-lightbox-img')!;
    this.titleEl = this.overlayEl.querySelector<HTMLElement>('#album-lightbox-title')!;
    this.captionEl = this.overlayEl.querySelector<HTMLElement>('#album-lightbox-caption')!;
    this.metaEl = this.overlayEl.querySelector<HTMLElement>('#album-lightbox-meta')!;
    this.counterEl = this.overlayEl.querySelector<HTMLElement>('#album-lightbox-counter')!;
    this.prevBtn = this.overlayEl.querySelector<HTMLButtonElement>('#album-lightbox-prev')!;
    this.nextBtn = this.overlayEl.querySelector<HTMLButtonElement>('#album-lightbox-next')!;
    this.closeBtn = this.overlayEl.querySelector<HTMLButtonElement>('#album-lightbox-close')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.closeBtn.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('#album-lightbox-close-bottom')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('#album-lightbox-backdrop')?.addEventListener('click', () => this.close());

    this.prevBtn.addEventListener('click', () => {
      this.options.onPrev();
    });

    this.nextBtn.addEventListener('click', () => {
      this.options.onNext();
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

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      this.options.onPrev();
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      this.options.onNext();
      return;
    }

    // Focus Trap
    if (e.key === 'Tab') {
      const focusables = this.overlayEl.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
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

  public show(photos: AlbumPhoto[], index: number): void {
    this.photos = photos;
    this.currentIndex = index;
    this.previousActiveElement = document.activeElement as HTMLElement | null;

    this.updateContent();
    this.overlayEl.classList.add('visible');
    this.isOpen = true;

    // Move focus inside
    setTimeout(() => {
      this.closeBtn.focus();
    }, 50);
  }

  public setPhoto(index: number): void {
    if (!this.photos.length) return;
    this.currentIndex = ((index % this.photos.length) + this.photos.length) % this.photos.length;
    this.updateContent();
  }

  private updateContent(): void {
    const photo = this.photos[this.currentIndex];
    if (!photo) return;

    this.photoImgEl.src = photo.imageUrl;
    this.photoImgEl.alt = `${photo.title} (${photo.year})`;
    this.titleEl.textContent = photo.title;
    this.captionEl.textContent = photo.caption;
    this.metaEl.textContent = `${photo.year} · ${photo.location}`;
    this.counterEl.textContent = `Photo ${this.currentIndex + 1} of ${this.photos.length}`;
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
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
    this.overlayEl.removeEventListener('keydown', this.handleKeyDown);
    this.overlayEl.remove();
  }
}
