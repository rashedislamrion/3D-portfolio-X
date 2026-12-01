import { siteConfig } from '../data/site.ts';
import type { ModalInstance, ModalId } from './modalManager.ts';

export interface AboutModalOptions {
  onOpenContact: () => void;
  onClose: () => void;
}

/**
 * AboutModal
 * Renders the creative profile modal featuring portrait avatar placeholder,
 * short biography, roles & technical skills, work experience, academic background,
 * industries served, client value proposition, and 'Get in touch' CTA.
 */
export class AboutModal implements ModalInstance {
  public id: ModalId = 'about';
  public element: HTMLElement;

  private onOpenContactCallback: () => void;
  private onCloseCallback: () => void;
  private isModalOpen: boolean = false;

  constructor(container: HTMLElement, options: AboutModalOptions) {
    this.onOpenContactCallback = options.onOpenContact;
    this.onCloseCallback = options.onClose;

    this.element = document.createElement('div');
    this.element.className = 'site-modal about-modal glass-panel';
    this.element.id = 'about-modal';
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-modal', 'true');
    this.element.setAttribute('aria-labelledby', 'about-modal-title');

    container.appendChild(this.element);

    this.render();
    this.bindEvents();
  }

  private render(): void {
    this.element.innerHTML = `
      <div class="modal-header">
        <div class="modal-header-title-wrap">
          <span class="status-badge" style="font-size: 0.72rem; padding: 0.2rem 0.65rem;">Profile</span>
          <h2 class="modal-title" id="about-modal-title">About Me</h2>
        </div>
        <button type="button" class="modal-close-btn" id="about-modal-close" aria-label="Close modal (Esc)">
          ✕
        </button>
      </div>

      <div class="about-modal-content">
        <!-- Hero Introduction Row -->
        <div class="about-hero-row">
          <div class="about-portrait-wrap">
            <svg class="about-portrait-svg" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Portrait avatar of ${escapeHtml(siteConfig.name)}">
              <defs>
                <linearGradient id="avatarGradient" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#f4efe6" />
                  <stop offset="0.5" stop-color="#e8d9bf" />
                  <stop offset="1" stop-color="#c4623a" />
                </linearGradient>
                <linearGradient id="horizonGlow" x1="0" y1="80" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#c4623a" stop-opacity="0.8" />
                  <stop offset="1" stop-color="#16130f" />
                </linearGradient>
              </defs>
              <!-- Sun Halo -->
              <circle cx="80" cy="80" r="76" stroke="url(#avatarGradient)" stroke-width="2" stroke-dasharray="4 4" opacity="0.6"/>
              <circle cx="80" cy="80" r="68" fill="url(#avatarGradient)" opacity="0.25"/>
              <!-- Dune Horizon Silhouette -->
              <path d="M12 120 C 35 105, 70 125, 95 110 C 120 95, 140 108, 148 115 L 148 148 L 12 148 Z" fill="url(#horizonGlow)" opacity="0.35"/>
              <!-- Monogram Initials -->
              <text x="80" y="76" text-anchor="middle" font-family="var(--font-sans)" font-size="28" font-weight="700" fill="var(--color-ink)" letter-spacing="1">RIR</text>
              <text x="80" y="98" text-anchor="middle" font-family="var(--font-mono)" font-size="10" font-weight="600" fill="var(--color-terracotta)" letter-spacing="2">CREATIVE ARCHITECT</text>
            </svg>
          </div>

          <div class="about-hero-text">
            <h3 class="about-name">${escapeHtml(siteConfig.name)}</h3>
            <p class="about-role">${escapeHtml(siteConfig.role)}</p>
            <p class="about-location">
              <span class="location-dot"></span> ${escapeHtml(siteConfig.location)} · Available for Remote & Global Opportunities
            </p>
            <p class="about-bio">${escapeHtml(siteConfig.bio)}</p>
            <div class="about-hero-actions">
              <button type="button" class="pill-btn primary" id="about-open-contact-btn">
                Get in touch <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Experience Section -->
        <section class="about-section" aria-labelledby="heading-experience">
          <h4 class="about-section-heading" id="heading-experience">Professional Experience</h4>
          <div class="about-timeline">
            ${siteConfig.experience
              .map(
                (exp) => `
                <div class="timeline-item">
                  <div class="timeline-dot"></div>
                  <div class="timeline-content">
                    <div class="timeline-header">
                      <span class="timeline-role">${escapeHtml(exp.role)}</span>
                      <span class="timeline-period">${escapeHtml(exp.period)}</span>
                    </div>
                    <p class="timeline-company">${escapeHtml(exp.company)}</p>
                    <p class="timeline-desc">${escapeHtml(exp.description)}</p>
                    ${
                      exp.technologies && exp.technologies.length > 0
                        ? `
                      <div class="timeline-tags">
                        ${exp.technologies.map((t) => `<span class="timeline-tag">${escapeHtml(t)}</span>`).join('')}
                      </div>
                    `
                        : ''
                    }
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </section>

        <!-- Technical & Creative Skillsets -->
        <section class="about-section" aria-labelledby="heading-skills">
          <h4 class="about-section-heading" id="heading-skills">Roles & Core Skillsets</h4>
          <div class="about-skills-grid">
            ${siteConfig.skills
              .map(
                (group) => `
                <div class="skill-category-card">
                  <h5 class="skill-category-title">${escapeHtml(group.category)}</h5>
                  <div class="skill-pills">
                    ${group.skills.map((s) => `<span class="skill-pill">${escapeHtml(s)}</span>`).join('')}
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </section>

        <!-- Education Section -->
        <section class="about-section" aria-labelledby="heading-education">
          <h4 class="about-section-heading" id="heading-education">Academic Background</h4>
          <div class="about-timeline">
            ${siteConfig.education
              .map(
                (edu) => `
                <div class="timeline-item">
                  <div class="timeline-dot"></div>
                  <div class="timeline-content">
                    <div class="timeline-header">
                      <span class="timeline-role">${escapeHtml(edu.degree)}</span>
                      <span class="timeline-period">${escapeHtml(edu.period)}</span>
                    </div>
                    <p class="timeline-company">${escapeHtml(edu.institution)}</p>
                    ${
                      edu.highlights && edu.highlights.length > 0
                        ? `
                      <ul class="timeline-highlights">
                        ${edu.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                      </ul>
                    `
                        : ''
                    }
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </section>

        <!-- Industries Served -->
        <section class="about-section" aria-labelledby="heading-industries">
          <h4 class="about-section-heading" id="heading-industries">Industries Served</h4>
          <div class="industries-pills">
            ${siteConfig.industries
              .map((ind) => `<span class="industry-badge">${escapeHtml(ind)}</span>`)
              .join('')}
          </div>
        </section>

        <!-- Why Work With Me -->
        <section class="about-section" aria-labelledby="heading-why">
          <h4 class="about-section-heading" id="heading-why">Why Work With Me</h4>
          <div class="why-grid">
            ${siteConfig.whyWorkWithMe
              .map((item) => {
                const parts = item.split(': ');
                const title = parts[0];
                const desc = parts.slice(1).join(': ');
                return `
                  <div class="why-card">
                    <span class="why-icon">✦</span>
                    <div>
                      <strong>${escapeHtml(title)}</strong>
                      <p>${escapeHtml(desc)}</p>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <!-- Footer CTA -->
        <div class="about-modal-footer">
          <button type="button" class="pill-btn primary" id="about-footer-contact-btn">
            Get in touch <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    // Close button
    this.element.querySelector('#about-modal-close')?.addEventListener('click', () => {
      this.onCloseCallback();
    });

    // Contact CTAs (both hero and footer buttons)
    const triggerContact = () => {
      this.onOpenContactCallback();
    };

    this.element.querySelector('#about-open-contact-btn')?.addEventListener('click', triggerContact);
    this.element.querySelector('#about-footer-contact-btn')?.addEventListener('click', triggerContact);
  }

  // ModalInstance methods
  public open(): void {
    this.isModalOpen = true;
    this.element.classList.add('visible');
  }

  public close(): void {
    this.isModalOpen = false;
    this.element.classList.remove('visible');
  }

  public isOpen(): boolean {
    return this.isModalOpen;
  }

  public focusInitial(): void {
    const primaryBtn = this.element.querySelector<HTMLElement>('#about-open-contact-btn');
    if (primaryBtn) {
      primaryBtn.focus();
    } else {
      this.element.querySelector<HTMLElement>('#about-modal-close')?.focus();
    }
  }

  public getFocusableElements(): HTMLElement[] {
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    return Array.from(this.element.querySelectorAll<HTMLElement>(focusableSelectors)).filter(
      (el) => !el.hasAttribute('disabled') && el.offsetParent !== null
    );
  }

  public dispose(): void {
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
