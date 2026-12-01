import { siteConfig } from '../data/site.ts';

export interface StudioOverlayOptions {
  onLeave: () => void;
  onOpenContact?: () => void;
}

/**
 * Accessible Studio Section Overlay (Task 1).
 * Features short bio, design philosophy, skills showcase, and direct contact.
 * Dismissable via Escape, Close button, or 'Leave Studio' CTA.
 */
export class StudioOverlay {
  private container: HTMLElement;
  private overlayEl: HTMLElement;
  private closeBtn: HTMLButtonElement;
  private leaveBtn: HTMLButtonElement;
  private copyEmailBtn: HTMLButtonElement;
  private copyFeedbackEl: HTMLElement;

  private isOpen: boolean = false;
  private previousActiveElement: HTMLElement | null = null;
  private options: StudioOverlayOptions;

  constructor(container: HTMLElement, options: StudioOverlayOptions) {
    this.container = container;
    this.options = options;

    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'studio-overlay';
    this.overlayEl.id = 'studio-overlay';
    this.overlayEl.setAttribute('role', 'dialog');
    this.overlayEl.setAttribute('aria-modal', 'true');
    this.overlayEl.setAttribute('aria-label', 'Personal Studio');
    this.overlayEl.setAttribute('tabindex', '-1');

    this.overlayEl.innerHTML = `
      <div class="studio-overlay-backdrop" id="studio-overlay-backdrop"></div>
      <div class="studio-overlay-card glass-panel" id="studio-overlay-card">
        <header class="studio-overlay-header">
          <div class="studio-header-meta">
            <span class="status-badge" style="font-size: 0.72rem; padding: 0.2rem 0.6rem;">
              <span class="status-dot"></span> HORIZON PAVILION · SANCTUARY
            </span>
            <h2 class="studio-overlay-title">Studio &amp; Creative Laboratory</h2>
          </div>
          <button type="button" class="close-btn" id="studio-overlay-close" aria-label="Leave Studio">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </header>

        <div class="studio-overlay-body">
          <!-- Bio & Ethos -->
          <section class="studio-section">
            <p class="studio-lead">
              A private desert sanctuary where creative spatial engineering, tactile UI design, and autonomous automation pipelines converge.
            </p>
            <p class="studio-bio">
              ${siteConfig.bio}
            </p>
          </section>

          <!-- Core Skill Matrix -->
          <section class="studio-section">
            <h3 class="studio-section-title">Core Competencies &amp; Technical Capabilities</h3>
            <div class="studio-skills-grid">
              ${siteConfig.skills.map((cat) => `
                <div class="studio-skill-card">
                  <h4 class="studio-skill-category">${cat.category}</h4>
                  <div class="studio-skill-chips">
                    ${cat.skills.map((skill) => `
                      <span class="studio-skill-badge">${skill}</span>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Contact & Channels -->
          <section class="studio-section">
            <h3 class="studio-section-title">Direct Studio Channels</h3>
            <div class="studio-contact-bar">
              <div class="studio-email-group">
                <span class="studio-email-text">${siteConfig.email}</span>
                <button type="button" class="pill-btn" id="studio-copy-email-btn" aria-label="Copy studio email address">
                  Copy Email
                </button>
                <span class="studio-copy-feedback" id="studio-copy-feedback" aria-live="polite"></span>
              </div>
              <div class="studio-socials-row">
                ${siteConfig.socials.map((s) => `
                  <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="pill-btn" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">
                    ${s.platform} ↗
                  </a>
                `).join('')}
              </div>
            </div>
          </section>
        </div>

        <footer class="studio-overlay-footer">
          <button type="button" class="pill-btn primary" id="studio-leave-btn">
            Leave Studio (Esc)
          </button>
        </footer>
      </div>
    `;

    this.container.appendChild(this.overlayEl);

    this.closeBtn = this.overlayEl.querySelector<HTMLButtonElement>('#studio-overlay-close')!;
    this.leaveBtn = this.overlayEl.querySelector<HTMLButtonElement>('#studio-leave-btn')!;
    this.copyEmailBtn = this.overlayEl.querySelector<HTMLButtonElement>('#studio-copy-email-btn')!;
    this.copyFeedbackEl = this.overlayEl.querySelector<HTMLElement>('#studio-copy-feedback')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.closeBtn.addEventListener('click', () => this.leave());
    this.leaveBtn.addEventListener('click', () => this.leave());
    this.overlayEl.querySelector('#studio-overlay-backdrop')?.addEventListener('click', () => this.leave());

    this.copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(siteConfig.email);
        this.copyFeedbackEl.textContent = 'Copied!';
        setTimeout(() => {
          if (this.copyFeedbackEl) this.copyFeedbackEl.textContent = '';
        }, 2200);
      } catch {
        this.copyFeedbackEl.textContent = 'Press Cmd+C to copy';
      }
    });

    this.overlayEl.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.leave();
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

  public show(): void {
    this.previousActiveElement = document.activeElement as HTMLElement | null;
    this.overlayEl.classList.add('visible');
    this.isOpen = true;

    setTimeout(() => {
      this.closeBtn.focus();
    }, 50);
  }

  public hide(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.overlayEl.classList.remove('visible');

    if (this.previousActiveElement && typeof this.previousActiveElement.focus === 'function') {
      this.previousActiveElement.focus();
    }
  }

  public leave(): void {
    if (!this.isOpen) return;
    this.hide();
    this.options.onLeave();
  }

  public close(): void {
    this.leave();
  }

  public getIsActive(): boolean {
    return this.isOpen;
  }

  public dispose(): void {
    this.overlayEl.removeEventListener('keydown', this.handleKeyDown);
    this.overlayEl.remove();
  }
}
