import type { Project } from '../data/projects.ts';

export interface CardCaptionOptions {
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
  onOpenCaseStudy: (project: Project) => void;
  currentIndex: number;
  totalCount: number;
}

/**
 * CardCaptionUI
 * Renders the floating HTML caption for selected project cards,
 * with previous/next browsing arrows, tags, summary, and 'Open case study' CTA.
 * Also provides a touch drag hint toast for mobile long-press.
 */
export class CardCaptionUI {
  private container: HTMLElement;
  private element: HTMLElement;
  private dragHintEl: HTMLElement;

  private currentProject: Project | null = null;
  private currentOptions: CardCaptionOptions | null = null;
  private isVisible: boolean = false;
  private onKeyDownBound: (e: KeyboardEvent) => void;

  constructor(container: HTMLElement) {
    this.container = container;

    // 1. Caption Panel Element
    this.element = document.createElement('div');
    this.element.className = 'card-caption-panel glass-panel';
    this.element.id = 'card-caption-panel';
    this.element.setAttribute('role', 'region');
    this.element.setAttribute('aria-label', 'Project details');

    this.container.appendChild(this.element);

    // 2. Touch Drag Hint Toast
    this.dragHintEl = document.createElement('div');
    this.dragHintEl.className = 'touch-drag-hint';
    this.dragHintEl.id = 'touch-drag-hint';
    this.dragHintEl.innerHTML = `
      <span class="drag-hint-icon">✥</span>
      <span class="drag-hint-text" id="drag-hint-text">Dragging crate…</span>
    `;
    this.container.appendChild(this.dragHintEl);

    // 3. Keyboard Navigation (Left/Right Arrows, Escape)
    this.onKeyDownBound = (e: KeyboardEvent) => {
      if (!this.isVisible || !this.currentOptions) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.currentOptions.onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.currentOptions.onPrev();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.currentOptions.onClose();
      }
    };

    window.addEventListener('keydown', this.onKeyDownBound);
  }

  public show(project: Project, options: CardCaptionOptions): void {
    this.currentProject = project;
    this.currentOptions = options;
    this.isVisible = true;

    this.element.innerHTML = `
      <div class="caption-header">
        <div class="caption-header-left">
          <span class="status-badge" style="font-size: 0.72rem; padding: 0.2rem 0.65rem;">
            ${escapeHtml(project.category)} · ${escapeHtml(project.year)}
          </span>
          <span class="caption-counter">${options.currentIndex + 1} / ${options.totalCount}</span>
        </div>
        <button type="button" class="caption-close-btn" id="caption-close-btn" aria-label="Close crate (Esc)">
          ✕
        </button>
      </div>

      <h3 class="caption-title">${escapeHtml(project.title)}</h3>
      <p class="caption-summary">${escapeHtml(project.summary)}</p>

      <div class="caption-tags">
        ${project.tags
          .map((tag) => `<span class="caption-tag-pill">${escapeHtml(tag)}</span>`)
          .join('')}
      </div>

      <div class="caption-actions">
        <button type="button" class="caption-nav-btn" id="caption-prev-btn" aria-label="Previous project (Left arrow)">
          ‹
        </button>
        <button type="button" class="pill-btn primary caption-open-btn" id="caption-open-btn">
          Open case study <span aria-hidden="true">→</span>
        </button>
        <button type="button" class="caption-nav-btn" id="caption-next-btn" aria-label="Next project (Right arrow)">
          ›
        </button>
      </div>
    `;

    // Bind action listeners
    const closeBtn = this.element.querySelector<HTMLButtonElement>('#caption-close-btn');
    const prevBtn = this.element.querySelector<HTMLButtonElement>('#caption-prev-btn');
    const nextBtn = this.element.querySelector<HTMLButtonElement>('#caption-next-btn');
    const openBtn = this.element.querySelector<HTMLButtonElement>('#caption-open-btn');

    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onClose();
    });

    prevBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onPrev();
    });

    nextBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onNext();
    });

    openBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onOpenCaseStudy(project);
    });

    this.element.classList.add('visible');
  }

  public getCurrentProject(): Project | null {
    return this.currentProject;
  }

  public hide(): void {
    this.isVisible = false;
    this.currentProject = null;
    this.currentOptions = null;
    this.element.classList.remove('visible');
  }

  public showTouchDragHint(text: string = 'Dragging crate…', clientX?: number, clientY?: number): void {
    const textEl = this.dragHintEl.querySelector<HTMLElement>('#drag-hint-text');
    if (textEl) textEl.textContent = text;

    if (clientX !== undefined && clientY !== undefined) {
      this.dragHintEl.style.left = `${clientX}px`;
      this.dragHintEl.style.top = `${clientY - 48}px`;
    } else {
      this.dragHintEl.style.left = '50%';
      this.dragHintEl.style.top = '15%';
    }

    this.dragHintEl.classList.add('visible');
  }

  public hideTouchDragHint(): void {
    this.dragHintEl.classList.remove('visible');
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.element.remove();
    this.dragHintEl.remove();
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
