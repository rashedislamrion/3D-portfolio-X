import { siteConfig } from '../data/site.ts';
import type { ModalInstance, ModalId } from './modalManager.ts';

export interface ContactModalOptions {
  onClose: () => void;
}

/**
 * ContactModal
 * Compact contact panel displaying email, phone, and dynamic social profiles,
 * with a 'Copy email' button and polite screen-reader aria-live feedback.
 */
export class ContactModal implements ModalInstance {
  public id: ModalId = 'contact';
  public element: HTMLElement;

  private onCloseCallback: () => void;
  private isModalOpen: boolean = false;
  private copyTimeoutId: number | null = null;

  constructor(container: HTMLElement, options: ContactModalOptions) {
    this.onCloseCallback = options.onClose;

    this.element = document.createElement('div');
    this.element.className = 'site-modal contact-modal glass-panel';
    this.element.id = 'contact-modal';
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-modal', 'true');
    this.element.setAttribute('aria-labelledby', 'contact-modal-title');

    container.appendChild(this.element);

    this.render();
    this.bindEvents();
  }

  private render(): void {
    this.element.innerHTML = `
      <div class="modal-header">
        <div class="modal-header-title-wrap">
          <span class="status-badge" style="font-size: 0.72rem; padding: 0.2rem 0.65rem;">Direct Channel</span>
          <h2 class="modal-title" id="contact-modal-title">Get in touch</h2>
        </div>
        <button type="button" class="modal-close-btn" id="contact-modal-close" aria-label="Close contact panel (Esc)">
          ✕
        </button>
      </div>

      <p class="contact-intro">
        Let's collaborate on immersive web applications, Flutter mobile apps, or autonomous automation systems.
      </p>

      <div class="contact-channels-list">
        <!-- Email Item with Copy Button -->
        <div class="contact-channel-card">
          <div class="contact-channel-icon">✉</div>
          <div class="contact-channel-info">
            <span class="contact-channel-label">Email Address</span>
            <a href="mailto:${escapeHtml(siteConfig.email)}" class="contact-channel-value" id="contact-email-link">
              ${escapeHtml(siteConfig.email)}
            </a>
          </div>
          <button type="button" class="pill-btn copy-email-btn" id="copy-email-btn" aria-label="Copy email address to clipboard">
            Copy email
          </button>
        </div>

        <!-- Copy Feedback Banner (Polite Screen Reader Notification) -->
        <div class="copy-live-feedback" id="copy-live-feedback" aria-live="polite"></div>

        <!-- Phone Item -->
        <div class="contact-channel-card">
          <div class="contact-channel-icon">✆</div>
          <div class="contact-channel-info">
            <span class="contact-channel-label">Phone / WhatsApp</span>
            <a href="tel:${escapeHtml(siteConfig.phone.replace(/\s+/g, ''))}" class="contact-channel-value">
              ${escapeHtml(siteConfig.phone)}
            </a>
          </div>
          <a href="tel:${escapeHtml(siteConfig.phone.replace(/\s+/g, ''))}" class="pill-btn" aria-label="Call phone number">
            Call
          </a>
        </div>
      </div>

      <!-- Social Links Grid -->
      <div class="contact-socials-section">
        <span class="contact-socials-title">Profiles & Portfolios</span>
        <div class="contact-socials-grid">
          ${siteConfig.socials
            .map(
              (s) => `
              <a
                href="${escapeHtml(s.url)}"
                target="_blank"
                rel="noopener noreferrer"
                class="social-pill-link"
                aria-label="${escapeHtml(s.platform)} (opens in a new tab)"
              >
                <span class="social-platform">${escapeHtml(s.platform)}</span>
                <span class="social-arrow" aria-hidden="true">↗</span>
              </a>
            `
            )
            .join('')}
        </div>
      </div>

      <div class="contact-footer-note">
        <span class="status-dot"></span>
        <span>Based in ${escapeHtml(siteConfig.location)} · Available worldwide across UTC+6 & overlapping timezones</span>
      </div>
    `;
  }

  private bindEvents(): void {
    // Close button
    this.element.querySelector('#contact-modal-close')?.addEventListener('click', () => {
      this.onCloseCallback();
    });

    // Copy email button
    const copyBtn = this.element.querySelector<HTMLButtonElement>('#copy-email-btn');
    const feedbackEl = this.element.querySelector<HTMLElement>('#copy-live-feedback');

    copyBtn?.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(siteConfig.email);
          copied = true;
        }
      } catch {
        // Fallback below
      }

      if (!copied) {
        try {
          const textArea = document.createElement('textarea');
          textArea.value = siteConfig.email;
          textArea.style.position = 'fixed';
          textArea.style.opacity = '0';
          document.body.appendChild(textArea);
          textArea.select();
          copied = document.execCommand('copy');
          document.body.removeChild(textArea);
        } catch {
          copied = false;
        }
      }

      if (copyBtn) copyBtn.textContent = '✓ Copied!';
      if (feedbackEl) {
        feedbackEl.textContent = `✓ Copied "${siteConfig.email}" to clipboard!`;
        feedbackEl.classList.add('visible');
      }

      if (this.copyTimeoutId !== null) {
        window.clearTimeout(this.copyTimeoutId);
      }

      this.copyTimeoutId = window.setTimeout(() => {
        if (copyBtn) copyBtn.textContent = 'Copy email';
        if (feedbackEl) {
          feedbackEl.textContent = '';
          feedbackEl.classList.remove('visible');
        }
      }, 2600);
    });
  }

  // ModalInstance methods
  public open(): void {
    this.isModalOpen = true;
    this.element.classList.add('visible');
  }

  public close(): void {
    this.isModalOpen = false;
    this.element.classList.remove('visible');
    if (this.copyTimeoutId !== null) {
      window.clearTimeout(this.copyTimeoutId);
      this.copyTimeoutId = null;
    }
  }

  public isOpen(): boolean {
    return this.isModalOpen;
  }

  public focusInitial(): void {
    const copyBtn = this.element.querySelector<HTMLElement>('#copy-email-btn');
    if (copyBtn) {
      copyBtn.focus();
    } else {
      this.element.querySelector<HTMLElement>('#contact-modal-close')?.focus();
    }
  }

  public getFocusableElements(): HTMLElement[] {
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    return Array.from(this.element.querySelectorAll<HTMLElement>(focusableSelectors)).filter(
      (el) => !el.hasAttribute('disabled') && el.offsetParent !== null
    );
  }

  public dispose(): void {
    if (this.copyTimeoutId !== null) window.clearTimeout(this.copyTimeoutId);
    this.element.remove();
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
