import { getProjectBySlug, getAdjacentProjects, type Project, type GalleryItem } from '../data/projects.ts';
import { siteConfig } from '../data/site.ts';

export interface CaseStudyViewOptions {
  onBackToWorld: () => void;
  onOpenProjects: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onNavigate: (slug: string) => void;
}

/**
 * CaseStudyView
 * Renders the dedicated case-study page with paper background, sticky anchor rail,
 * responsive hero, numbered sections, art-directed gallery, keyboard lightbox,
 * and project pagination.
 */
export class CaseStudyView {
  private container: HTMLElement;
  private options: CaseStudyViewOptions;
  private currentProject?: Project;

  // Scroll & IntersectionObserver state
  private sectionObserver: IntersectionObserver | null = null;
  private activeSectionId: string = '';

  // Lightbox state
  private lightboxActive: boolean = false;
  private lightboxIndex: number = 0;
  private lightboxItems: GalleryItem[] = [];
  private lightboxEl: HTMLElement | null = null;
  private previousActiveElement: HTMLElement | null = null;
  private boundKeyHandler: (e: KeyboardEvent) => void;

  constructor(container: HTMLElement, options: CaseStudyViewOptions) {
    this.container = container;
    this.options = options;
    this.boundKeyHandler = this.handleKeyDown.bind(this);

    this.bindContainerEvents();
  }

  public getCurrentProject(): Project | undefined {
    return this.currentProject;
  }

  public render(slug: string): boolean {
    // Teardown previous observers and lightboxes if any
    this.cleanup();

    const project = getProjectBySlug(slug);

    if (!project) {
      this.currentProject = undefined;
      this.renderNotFound(slug);
      this.updateMetaTags(
        'Project Not Found · Rashed Islam Rion',
        'The requested project case study could not be found. Explore all portfolio works.'
      );
      return false;
    }

    this.currentProject = project;
    this.lightboxItems = project.gallery;
    this.renderCaseStudy(project);

    // Update document title & meta description
    this.updateMetaTags(
      `${project.title} · Case Study · Rashed Islam Rion`,
      project.summary
    );

    // Setup sticky rail scroll-spy
    this.setupScrollSpy();

    // Scroll to top
    this.container.scrollTop = 0;
    window.scrollTo(0, 0);

    return true;
  }

  private renderCaseStudy(project: Project): void {
    const { prev, next } = getAdjacentProjects(project.slug);

    this.container.innerHTML = `
      <div class="case-study-page" id="case-study-page">
        <!-- Desktop Sticky Left Rail -->
        <aside class="case-study-rail" aria-label="Project Navigation Rail">
          <div class="rail-header">
            <span class="rail-author-name">${escapeHtml(siteConfig.name)}</span>
            <span class="rail-author-role">${escapeHtml(siteConfig.role.split('·')[0].trim())}</span>
          </div>

          <div class="rail-actions">
            <button type="button" class="pill-btn primary rail-back-btn" id="case-study-back-world-btn" aria-label="Return to 3D World scene">
              ← Back to world
            </button>
            <div class="rail-btn-row">
              <button type="button" class="pill-btn rail-projects-btn" id="case-study-rail-projects-btn" aria-label="Open projects index modal">
                Projects
              </button>
              <button type="button" class="pill-btn rail-me-btn" id="case-study-rail-me-btn" aria-label="Open about me modal">
                Me
              </button>
            </div>
          </div>

          <!-- On This Page Anchor Navigation -->
          <nav class="rail-anchors" aria-label="On this page table of contents">
            <span class="rail-anchors-title">ON THIS PAGE</span>
            <ul class="rail-anchor-list">
              <li>
                <a href="#hero" class="rail-anchor-link active" data-section="hero">Overview & Hero</a>
              </li>
              ${project.sections
                .map(
                  (section) => `
                <li>
                  <a href="#${escapeHtml(section.id)}" class="rail-anchor-link" data-section="${escapeHtml(section.id)}">
                    ${escapeHtml(section.heading)}
                  </a>
                </li>
              `
                )
                .join('')}
              ${
                project.gallery && project.gallery.length > 0
                  ? `
                <li>
                  <a href="#gallery" class="rail-anchor-link" data-section="gallery">Artifacts Gallery</a>
                </li>
              `
                  : ''
              }
            </ul>
          </nav>

          ${
            next
              ? `
            <div class="rail-footer-nav">
              <span class="rail-next-label">NEXT PROJECT</span>
              <a href="/project/${escapeHtml(next.slug)}" class="rail-next-link" data-slug="${escapeHtml(next.slug)}">
                ${escapeHtml(next.title)} →
              </a>
            </div>
          `
              : ''
          }
        </aside>

        <!-- Main Centered Readable Column (max-width ~720px) -->
        <main class="case-study-main" id="case-study-main">
          <!-- Mobile Top Navigation Bar -->
          <header class="case-study-mobile-header">
            <button type="button" class="pill-btn primary" id="case-study-mobile-back-btn">
              ← World
            </button>
            <div class="mobile-header-btns">
              <button type="button" class="pill-btn" id="case-study-mobile-projects-btn">Projects</button>
              <button type="button" class="pill-btn" id="case-study-mobile-me-btn">Me</button>
            </div>
          </header>

          <!-- Hero Section -->
          <header class="case-study-hero" id="hero">
            <div class="hero-meta-badges">
              <span class="status-badge">${escapeHtml(project.category)} · ${escapeHtml(project.year)}</span>
              ${project.featured ? '<span class="status-badge" style="border-color: rgba(196, 98, 58, 0.6); color: var(--color-terracotta);">★ Featured Project</span>' : ''}
            </div>

            <h1 class="case-study-title">${escapeHtml(project.title)}</h1>

            <p class="case-study-summary">${escapeHtml(project.summary)}</p>

            <div class="case-study-role-box">
              <span class="role-label">Primary Role:</span>
              <span class="role-value">${escapeHtml(project.role)}</span>
            </div>

            <!-- Tags & Metrics Badges -->
            <div class="case-study-tags-wrap">
              ${project.tags
                .map((tag) => `<span class="pill-btn case-study-tag-pill">${escapeHtml(tag)}</span>`)
                .join('')}
              ${project.tools
                .map((tool) => `<span class="pill-btn tool-pill">${escapeHtml(tool)}</span>`)
                .join('')}
            </div>

            ${
              project.metrics && project.metrics.length > 0
                ? `
              <div class="case-study-metrics-grid">
                ${project.metrics
                  .map(
                    (m) => `
                  <div class="metric-card">
                    <span class="metric-bullet">✦</span>
                    <span class="metric-text">${escapeHtml(m)}</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }

            <!-- External Demo & Video Links (Guardrail: only if present) -->
            ${
              project.demoUrl || project.videoUrl
                ? `
              <div class="case-study-live-links">
                ${
                  project.demoUrl
                    ? `
                  <a href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer" class="pill-btn primary live-demo-btn">
                    Launch Live Demo ↗
                  </a>
                `
                    : ''
                }
                ${
                  project.videoUrl
                    ? `
                  <a href="${escapeHtml(project.videoUrl)}" target="_blank" rel="noopener noreferrer" class="pill-btn video-demo-btn">
                    Watch Walkthrough Video ▶
                  </a>
                `
                    : ''
                }
              </div>
            `
                : ''
            }

            <!-- Cover Image / Mockup -->
            <figure class="case-study-cover-figure">
              <img
                src="${escapeHtml(project.cover)}"
                alt="Architectural Cover Mockup for ${escapeHtml(project.title)}"
                class="case-study-cover-img"
                loading="lazy"
                width="1200"
                height="675"
              />
              <figcaption class="case-study-cover-caption">
                Primary system prototype and core architectural interface for ${escapeHtml(project.title)}.
              </figcaption>
            </figure>
          </header>

          <!-- Numbered Sections Automatically Generated -->
          <div class="case-study-sections">
            ${project.sections
              .map(
                (sec) => `
              <section class="case-study-section-card" id="${escapeHtml(sec.id)}" aria-labelledby="heading-${escapeHtml(sec.id)}">
                <h2 class="section-title" id="heading-${escapeHtml(sec.id)}">
                  ${escapeHtml(sec.heading)}
                </h2>
                <div class="section-body">
                  <p>${escapeHtml(sec.body)}</p>
                  ${
                    sec.bullets && sec.bullets.length > 0
                      ? `
                    <ul class="section-bullets">
                      ${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                    </ul>
                  `
                      : ''
                  }
                </div>
              </section>
            `
              )
              .join('')}
          </div>

          <!-- Reusable Gallery / Grid Component (5-13 images) -->
          ${
            project.gallery && project.gallery.length > 0
              ? `
            <section class="case-study-gallery-section" id="gallery" aria-labelledby="heading-gallery">
              <div class="gallery-header">
                <span class="status-badge" style="font-size: 0.7rem;">Visual Artifacts</span>
                <h2 class="section-title" id="heading-gallery">
                  08 Systems & Design Gallery (${project.gallery.length} Artifacts)
                </h2>
                <p class="gallery-subtitle">Click any visual artifact to expand the interactive high-resolution lightbox.</p>
              </div>

              <div class="gallery-grid">
                ${project.gallery
                  .map(
                    (item, idx) => `
                  <figure
                    class="gallery-item-card aspect-${item.aspectRatio?.replace('/', '-') || '16-9'}"
                    data-gallery-index="${idx}"
                    tabindex="0"
                    role="button"
                    aria-label="View enlarged image ${idx + 1} of ${project.gallery.length}: ${escapeHtml(item.alt)}"
                  >
                    <div class="gallery-img-wrap">
                      <img
                        src="${escapeHtml(item.url)}"
                        alt="${escapeHtml(item.alt)}"
                        class="gallery-thumbnail-img"
                        loading="lazy"
                      />
                      <div class="gallery-hover-overlay">
                        <span class="gallery-zoom-icon" aria-hidden="true">🔍</span>
                        <span class="gallery-zoom-label">Enlarge Artifact</span>
                      </div>
                    </div>
                    <figcaption class="gallery-item-caption">
                      <span class="caption-index">Fig. 0${idx + 1}</span>
                      <span class="caption-text">${escapeHtml(item.caption)}</span>
                    </figcaption>
                  </figure>
                `
                  )
                  .join('')}
              </div>
            </section>
          `
              : ''
          }

          <!-- Project Pagination (Previous & Next) -->
          <nav class="case-study-pagination" aria-label="Adjacent project pagination">
            ${
              prev
                ? `
              <a href="/project/${escapeHtml(prev.slug)}" class="pagination-card prev-card" data-slug="${escapeHtml(prev.slug)}">
                <span class="pagination-arrow">← PREVIOUS</span>
                <span class="pagination-title">${escapeHtml(prev.title)}</span>
                <span class="pagination-category">${escapeHtml(prev.category)}</span>
              </a>
            `
                : '<div class="pagination-spacer"></div>'
            }

            ${
              next
                ? `
              <a href="/project/${escapeHtml(next.slug)}" class="pagination-card next-card" data-slug="${escapeHtml(next.slug)}">
                <span class="pagination-arrow">NEXT →</span>
                <span class="pagination-title">${escapeHtml(next.title)}</span>
                <span class="pagination-category">${escapeHtml(next.category)}</span>
              </a>
            `
                : '<div class="pagination-spacer"></div>'
            }
          </nav>

          <!-- Case Study Footer -->
          <footer class="case-study-footer">
            <div class="footer-cta-card">
              <h3 class="footer-cta-title">Interested in building something similar?</h3>
              <p class="footer-cta-body">
                I am currently open to full-time architecture roles, high-impact consulting, and innovative contract builds worldwide.
              </p>
              <div class="footer-actions">
                <button type="button" class="pill-btn primary" id="case-study-footer-contact-btn">
                  Get in touch <span aria-hidden="true">→</span>
                </button>
                <a href="mailto:${escapeHtml(siteConfig.email)}" class="pill-btn">
                  ${escapeHtml(siteConfig.email)}
                </a>
              </div>
              <div class="footer-socials">
                ${siteConfig.socials
                  .map(
                    (s) => `
                  <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="footer-social-link">
                    ${escapeHtml(s.platform)} ↗
                  </a>
                `
                  )
                  .join('')}
              </div>
            </div>
            <p class="footer-copyright">
              © ${new Date().getFullYear()} ${escapeHtml(siteConfig.name)} · All Rights Reserved
            </p>
          </footer>
        </main>
      </div>
    `;

    // Initialize Lightbox Modal DOM
    this.createLightboxDom();
  }

  private renderNotFound(slug: string): void {
    this.container.innerHTML = `
      <div class="case-study-page not-found-page">
        <div class="not-found-card glass-panel">
          <span class="status-badge" style="border-color: rgba(196, 98, 58, 0.4); color: var(--color-terracotta);">404 · Uncharted Route</span>
          <h1 class="not-found-title">Project Case Study Not Found</h1>
          <p class="not-found-message">
            The requested project path <code>/project/${escapeHtml(slug)}</code> does not correspond to an active portfolio entry in our catalog.
          </p>
          <div class="not-found-actions">
            <button type="button" class="pill-btn primary" id="not-found-back-world-btn">
              ← Return to 3D World
            </button>
            <button type="button" class="pill-btn" id="not-found-explore-btn">
              Explore All Projects
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private bindContainerEvents(): void {
    this.container.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      // 1. Back to world buttons
      if (
        target.closest('#case-study-back-world-btn') ||
        target.closest('#case-study-mobile-back-btn') ||
        target.closest('#not-found-back-world-btn')
      ) {
        e.preventDefault();
        this.options.onBackToWorld();
        return;
      }

      // 2. Open Projects Index Modal
      if (
        target.closest('#case-study-rail-projects-btn') ||
        target.closest('#case-study-mobile-projects-btn') ||
        target.closest('#not-found-explore-btn')
      ) {
        e.preventDefault();
        this.options.onOpenProjects();
        return;
      }

      // 3. Open About Me Modal
      if (
        target.closest('#case-study-rail-me-btn') ||
        target.closest('#case-study-mobile-me-btn')
      ) {
        e.preventDefault();
        this.options.onOpenAbout();
        return;
      }

      // 4. Open Contact Modal
      if (target.closest('#case-study-footer-contact-btn')) {
        e.preventDefault();
        this.options.onOpenContact();
        return;
      }

      // 5. Adjacent project pagination links
      const paginationLink = target.closest<HTMLAnchorElement>('.pagination-card, .rail-next-link');
      if (paginationLink) {
        e.preventDefault();
        const slug = paginationLink.dataset.slug;
        if (slug) {
          this.options.onNavigate(slug);
        }
        return;
      }

      // 6. Rail anchor links (smooth scroll)
      const anchorLink = target.closest<HTMLAnchorElement>('.rail-anchor-link');
      if (anchorLink) {
        e.preventDefault();
        const targetSection = anchorLink.dataset.section;
        if (targetSection) {
          const el = this.container.querySelector(`#${targetSection}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            this.setActiveAnchor(targetSection);
          }
        }
        return;
      }

      // 7. Gallery Item Click -> Open Lightbox
      const galleryCard = target.closest<HTMLElement>('.gallery-item-card');
      if (galleryCard) {
        const idx = parseInt(galleryCard.dataset.galleryIndex || '0', 10);
        this.openLightbox(idx, galleryCard);
        return;
      }
    });

    // Keyboard support for gallery card Enter/Space
    this.container.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const galleryCard = (e.target as HTMLElement).closest<HTMLElement>('.gallery-item-card');
        if (galleryCard) {
          e.preventDefault();
          const idx = parseInt(galleryCard.dataset.galleryIndex || '0', 10);
          this.openLightbox(idx, galleryCard);
        }
      }
    });
  }

  // ==========================================
  // SCROLL-SPY ANCHOR HIGHLIGHTING
  // ==========================================
  private setupScrollSpy(): void {
    if (this.sectionObserver) {
      this.sectionObserver.disconnect();
    }

    const sections = this.container.querySelectorAll<HTMLElement>('.case-study-hero, .case-study-section-card, .case-study-gallery-section');
    if (!sections.length) return;

    const options: IntersectionObserverInit = {
      root: null, // viewport or container
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0,
    };

    this.sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.setActiveAnchor(entry.target.id);
        }
      });
    }, options);

    sections.forEach((sec) => this.sectionObserver?.observe(sec));
  }

  private setActiveAnchor(sectionId: string): void {
    if (this.activeSectionId === sectionId) return;
    this.activeSectionId = sectionId;

    const links = this.container.querySelectorAll<HTMLAnchorElement>('.rail-anchor-link');
    links.forEach((link) => {
      const match = link.dataset.section === sectionId;
      link.classList.toggle('active', match);
      if (match) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  // ==========================================
  // LIGHTBOX IMPLEMENTATION
  // ==========================================
  private createLightboxDom(): void {
    // Remove old lightbox if exists
    this.lightboxEl?.remove();

    this.lightboxEl = document.createElement('div');
    this.lightboxEl.className = 'case-study-lightbox';
    this.lightboxEl.id = 'case-study-lightbox';
    this.lightboxEl.setAttribute('role', 'dialog');
    this.lightboxEl.setAttribute('aria-modal', 'true');
    this.lightboxEl.setAttribute('aria-label', 'Image Lightbox Viewer');
    this.lightboxEl.tabIndex = -1;

    this.lightboxEl.innerHTML = `
      <div class="lightbox-backdrop"></div>
      <div class="lightbox-dialog">
        <header class="lightbox-header">
          <span class="lightbox-counter" id="lightbox-counter" aria-live="polite">1 / 1</span>
          <button type="button" class="lightbox-close-btn" id="lightbox-close-btn" aria-label="Close lightbox (Esc)">
            ✕
          </button>
        </header>

        <div class="lightbox-content">
          <button type="button" class="lightbox-nav-btn prev" id="lightbox-prev-btn" aria-label="Previous image (Left Arrow)">
            ‹
          </button>
          
          <figure class="lightbox-figure">
            <img src="" alt="" class="lightbox-img" id="lightbox-img" />
            <figcaption class="lightbox-caption" id="lightbox-caption"></figcaption>
          </figure>

          <button type="button" class="lightbox-nav-btn next" id="lightbox-next-btn" aria-label="Next image (Right Arrow)">
            ›
          </button>
        </div>
      </div>
    `;

    this.container.appendChild(this.lightboxEl);

    // Event listeners inside lightbox
    this.lightboxEl.querySelector('#lightbox-close-btn')?.addEventListener('click', () => {
      this.closeLightbox();
    });

    this.lightboxEl.querySelector('.lightbox-backdrop')?.addEventListener('click', () => {
      this.closeLightbox();
    });

    this.lightboxEl.querySelector('#lightbox-prev-btn')?.addEventListener('click', () => {
      this.stepLightbox(-1);
    });

    this.lightboxEl.querySelector('#lightbox-next-btn')?.addEventListener('click', () => {
      this.stepLightbox(1);
    });
  }

  public openLightbox(index: number, triggerElement?: HTMLElement): void {
    if (!this.lightboxItems.length || !this.lightboxEl) return;

    this.previousActiveElement = triggerElement || (document.activeElement as HTMLElement);
    this.lightboxIndex = Math.max(0, Math.min(index, this.lightboxItems.length - 1));
    this.lightboxActive = true;

    this.updateLightboxContent();

    this.lightboxEl.classList.add('visible');
    document.body.classList.add('lightbox-open');

    // Attach global keyboard handler
    window.addEventListener('keydown', this.boundKeyHandler);

    // Focus close button initially
    const closeBtn = this.lightboxEl.querySelector<HTMLButtonElement>('#lightbox-close-btn');
    closeBtn?.focus();
  }

  public closeLightbox(): void {
    if (!this.lightboxActive || !this.lightboxEl) return;

    this.lightboxActive = false;
    this.lightboxEl.classList.remove('visible');
    document.body.classList.remove('lightbox-open');

    window.removeEventListener('keydown', this.boundKeyHandler);

    // Restore focus to original trigger element
    this.previousActiveElement?.focus();
  }

  public stepLightbox(delta: number): void {
    if (!this.lightboxItems.length) return;
    const len = this.lightboxItems.length;
    this.lightboxIndex = (this.lightboxIndex + delta + len) % len;
    this.updateLightboxContent();
  }

  private updateLightboxContent(): void {
    if (!this.lightboxEl || !this.lightboxItems.length) return;

    const item = this.lightboxItems[this.lightboxIndex];
    const imgEl = this.lightboxEl.querySelector<HTMLImageElement>('#lightbox-img');
    const captionEl = this.lightboxEl.querySelector<HTMLElement>('#lightbox-caption');
    const counterEl = this.lightboxEl.querySelector<HTMLElement>('#lightbox-counter');

    if (imgEl && item) {
      imgEl.src = item.url;
      imgEl.alt = item.alt;
    }

    if (captionEl && item) {
      captionEl.textContent = item.caption;
    }

    if (counterEl) {
      counterEl.textContent = `${this.lightboxIndex + 1} / ${this.lightboxItems.length}`;
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (!this.lightboxActive) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.stepLightbox(1);
    } else if (e.key === 'Tab') {
      // Focus trap in lightbox
      if (!this.lightboxEl) return;
      const focusables = Array.from(
        this.lightboxEl.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (!focusables.length) return;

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
  }

  // ==========================================
  // DOCUMENT META TAGS
  // ==========================================
  private updateMetaTags(title: string, description: string): void {
    document.title = title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);
  }

  public cleanup(): void {
    if (this.sectionObserver) {
      this.sectionObserver.disconnect();
      this.sectionObserver = null;
    }
    if (this.lightboxActive) {
      this.closeLightbox();
    }
    this.lightboxEl?.remove();
    this.lightboxEl = null;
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
