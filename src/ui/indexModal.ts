import { projects, categories, getAllTags, getAllYears, type Project } from '../data/projects.ts';
import type { ModalInstance, ModalId } from './modalManager.ts';

export interface IndexModalOptions {
  onNavigateToProject: (slug: string) => void;
  onClose: () => void;
}

export type SortMode = 'featured' | 'newest' | 'alphabetical';

/**
 * IndexModal
 * Full-screen / large modal featuring deep search, multi-facet filtering
 * (category, tags, year with OR within facet and AND across facets),
 * sorting (Featured, Newest, A-Z), active chips, result counts, and keyboard focus navigation.
 */
export class IndexModal implements ModalInstance {
  public id: ModalId = 'index';
  public element: HTMLElement;

  private onNavigateToProject: (slug: string) => void;
  private onCloseCallback: () => void;

  private searchInput!: HTMLInputElement;
  private resultsContainer!: HTMLElement;
  private activeChipsContainer!: HTMLElement;
  private resultCountEl!: HTMLElement;
  private clearBtn!: HTMLButtonElement;
  private sortSelect!: HTMLSelectElement;

  // Filter state
  private searchQuery: string = '';
  private selectedCategories: Set<string> = new Set();
  private selectedTags: Set<string> = new Set();
  private selectedYears: Set<string> = new Set();
  private currentSort: SortMode = 'featured';

  private isModalOpen: boolean = false;

  constructor(container: HTMLElement, options: IndexModalOptions) {
    this.onNavigateToProject = options.onNavigateToProject;
    this.onCloseCallback = options.onClose;

    this.element = document.createElement('div');
    this.element.className = 'site-modal index-modal glass-panel';
    this.element.id = 'index-modal';
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-modal', 'true');
    this.element.setAttribute('aria-labelledby', 'index-modal-title');

    container.appendChild(this.element);

    this.renderSkeleton();
    this.bindEvents();
    this.applyFilters();
  }

  private renderSkeleton(): void {
    const allTags = getAllTags();
    const allYears = getAllYears();

    this.element.innerHTML = `
      <div class="modal-header">
        <div class="modal-header-title-wrap">
          <span class="status-badge" style="font-size: 0.72rem; padding: 0.2rem 0.65rem;">Catalogue</span>
          <h2 class="modal-title" id="index-modal-title">Project Index</h2>
        </div>
        <button type="button" class="modal-close-btn" id="index-modal-close" aria-label="Close modal (Esc)">
          ✕
        </button>
      </div>

      <!-- Search & Sort Controls -->
      <div class="index-controls-bar">
        <div class="search-input-wrap">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            class="modal-search-input"
            id="index-search-input"
            placeholder="Search projects by title, summary, tags or tools… (Press '/' to focus)"
            aria-label="Search projects"
          />
          <kbd class="search-kbd-hint" aria-hidden="true">/</kbd>
        </div>

        <div class="sort-select-wrap">
          <label for="index-sort-select" class="sort-label">Sort:</label>
          <select id="index-sort-select" class="sort-select" aria-label="Sort projects">
            <option value="featured">Featured</option>
            <option value="newest">Newest First</option>
            <option value="alphabetical">A – Z</option>
          </select>
        </div>
      </div>

      <!-- Faceted Filter Pills -->
      <div class="index-filters-section" aria-label="Filter Options">
        <!-- Category Facet -->
        <div class="filter-facet-group">
          <span class="facet-title">Category:</span>
          <div class="facet-pills" id="category-pills">
            ${categories
              .map(
                (cat) => `
                <button type="button" class="filter-pill" data-facet="category" data-value="${escapeHtml(cat)}">
                  ${escapeHtml(cat)}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <!-- Year Facet -->
        <div class="filter-facet-group">
          <span class="facet-title">Year:</span>
          <div class="facet-pills" id="year-pills">
            ${allYears
              .map(
                (yr) => `
                <button type="button" class="filter-pill" data-facet="year" data-value="${escapeHtml(yr)}">
                  ${escapeHtml(yr)}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <!-- Skill / Tag Facet -->
        <div class="filter-facet-group">
          <span class="facet-title">Skills & Tags:</span>
          <div class="facet-pills facet-pills-scrollable" id="tag-pills">
            ${allTags
              .slice(0, 16)
              .map(
                (t) => `
                <button type="button" class="filter-pill" data-facet="tag" data-value="${escapeHtml(t)}">
                  ${escapeHtml(t)}
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Active Filter Chips & Results Header -->
      <div class="index-status-bar">
        <div class="active-chips-container" id="active-chips-container" aria-live="polite"></div>
        <div class="index-meta-actions">
          <span class="results-count" id="index-results-count" aria-live="polite">Showing 0 of 0 projects</span>
          <button type="button" class="clear-filters-btn hidden" id="index-clear-filters">
            Clear all
          </button>
        </div>
      </div>

      <!-- Results Grid -->
      <div class="index-results-grid" id="index-results-grid" role="region" aria-label="Search results"></div>
    `;

    this.searchInput = this.element.querySelector<HTMLInputElement>('#index-search-input')!;
    this.resultsContainer = this.element.querySelector<HTMLElement>('#index-results-grid')!;
    this.activeChipsContainer = this.element.querySelector<HTMLElement>('#active-chips-container')!;
    this.resultCountEl = this.element.querySelector<HTMLElement>('#index-results-count')!;
    this.clearBtn = this.element.querySelector<HTMLButtonElement>('#index-clear-filters')!;
    this.sortSelect = this.element.querySelector<HTMLSelectElement>('#index-sort-select')!;
  }

  private bindEvents(): void {
    // Close button
    this.element.querySelector('#index-modal-close')?.addEventListener('click', () => {
      this.onCloseCallback();
    });

    // Search input
    this.searchInput.addEventListener('input', () => {
      this.searchQuery = this.searchInput.value.trim().toLowerCase();
      this.applyFilters();
    });

    // Sort select
    this.sortSelect.addEventListener('change', () => {
      this.currentSort = this.sortSelect.value as SortMode;
      this.applyFilters();
    });

    // Clear all filters
    this.clearBtn.addEventListener('click', () => {
      this.clearAllFilters();
    });

    // Facet pill toggles
    this.element.querySelectorAll<HTMLButtonElement>('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const facet = btn.dataset.facet;
        const val = btn.dataset.value;
        if (!facet || !val) return;

        if (facet === 'category') {
          this.toggleCategory(val);
        } else if (facet === 'year') {
          this.toggleYear(val);
        } else if (facet === 'tag') {
          this.toggleTag(val);
        }
      });
    });

    // Results container delegation (tag click as filter & project click)
    this.resultsContainer.addEventListener('click', (e) => {
      const tagBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('.project-card-tag-btn');
      if (tagBtn) {
        e.stopPropagation();
        const tagVal = tagBtn.dataset.tag;
        if (tagVal) {
          this.toggleTag(tagVal);
        }
        return;
      }

      const cardLink = (e.target as HTMLElement).closest<HTMLAnchorElement>('.index-card-link');
      if (cardLink) {
        e.preventDefault();
        const slug = cardLink.dataset.slug;
        if (slug) {
          this.onCloseCallback();
          this.onNavigateToProject(slug);
        }
      }
    });
  }

  public toggleCategory(cat: string): void {
    if (this.selectedCategories.has(cat)) {
      this.selectedCategories.delete(cat);
    } else {
      this.selectedCategories.add(cat);
    }
    this.updateFacetPillStyles();
    this.applyFilters();
  }

  public toggleYear(year: string): void {
    if (this.selectedYears.has(year)) {
      this.selectedYears.delete(year);
    } else {
      this.selectedYears.add(year);
    }
    this.updateFacetPillStyles();
    this.applyFilters();
  }

  public toggleTag(tag: string): void {
    if (this.selectedTags.has(tag)) {
      this.selectedTags.delete(tag);
    } else {
      this.selectedTags.add(tag);
    }
    this.updateFacetPillStyles();
    this.applyFilters();
  }

  public clearAllFilters(): void {
    this.searchQuery = '';
    this.searchInput.value = '';
    this.selectedCategories.clear();
    this.selectedTags.clear();
    this.selectedYears.clear();
    this.updateFacetPillStyles();
    this.applyFilters();
  }

  private updateFacetPillStyles(): void {
    this.element.querySelectorAll<HTMLButtonElement>('.filter-pill').forEach((btn) => {
      const facet = btn.dataset.facet;
      const val = btn.dataset.value;
      let active = false;

      if (facet === 'category' && val) active = this.selectedCategories.has(val);
      if (facet === 'year' && val) active = this.selectedYears.has(val);
      if (facet === 'tag' && val) active = this.selectedTags.has(val);

      btn.classList.toggle('active', active);
    });
  }

  /**
   * Evaluates filter criteria:
   * Within one facet: OR
   * Across facets: AND
   */
  private applyFilters(): void {
    const filtered = projects.filter((project) => {
      // 1. Category Facet (OR within facet)
      if (this.selectedCategories.size > 0 && !this.selectedCategories.has(project.category)) {
        return false;
      }

      // 2. Year Facet (OR within facet)
      if (this.selectedYears.size > 0 && !this.selectedYears.has(project.year)) {
        return false;
      }

      // 3. Tag Facet (OR within facet: matches any selected tag across tags or tools)
      if (this.selectedTags.size > 0) {
        const matchesAnyTag = Array.from(this.selectedTags).some(
          (t) => project.tags.includes(t) || project.tools.includes(t)
        );
        if (!matchesAnyTag) return false;
      }

      // 4. Search Query (Matches title, summary, tags, tools)
      if (this.searchQuery.length > 0) {
        const q = this.searchQuery;
        const titleMatch = project.title.toLowerCase().includes(q);
        const summaryMatch = project.summary.toLowerCase().includes(q);
        const tagsMatch = project.tags.some((t) => t.toLowerCase().includes(q));
        const toolsMatch = project.tools.some((t) => t.toLowerCase().includes(q));

        if (!titleMatch && !summaryMatch && !tagsMatch && !toolsMatch) {
          return false;
        }
      }

      return true;
    });

    // Sort results
    if (this.currentSort === 'newest') {
      filtered.sort((a, b) => Number(b.year) - Number(a.year));
    } else if (this.currentSort === 'alphabetical') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // Featured first, preserving array order
      filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    this.renderActiveChips();
    this.renderResults(filtered);
  }

  private renderActiveChips(): void {
    const chips: string[] = [];

    if (this.searchQuery) {
      chips.push(`
        <span class="active-chip">
          Search: "${escapeHtml(this.searchQuery)}"
          <button type="button" class="remove-chip-btn" data-remove="search" aria-label="Remove search filter">✕</button>
        </span>
      `);
    }

    this.selectedCategories.forEach((cat) => {
      chips.push(`
        <span class="active-chip">
          Category: ${escapeHtml(cat)}
          <button type="button" class="remove-chip-btn" data-remove="category" data-val="${escapeHtml(cat)}" aria-label="Remove category filter">✕</button>
        </span>
      `);
    });

    this.selectedYears.forEach((yr) => {
      chips.push(`
        <span class="active-chip">
          Year: ${escapeHtml(yr)}
          <button type="button" class="remove-chip-btn" data-remove="year" data-val="${escapeHtml(yr)}" aria-label="Remove year filter">✕</button>
        </span>
      `);
    });

    this.selectedTags.forEach((t) => {
      chips.push(`
        <span class="active-chip">
          Tag: ${escapeHtml(t)}
          <button type="button" class="remove-chip-btn" data-remove="tag" data-val="${escapeHtml(t)}" aria-label="Remove tag filter">✕</button>
        </span>
      `);
    });

    this.activeChipsContainer.innerHTML = chips.join('');

    // Bind chip removal
    this.activeChipsContainer.querySelectorAll<HTMLButtonElement>('.remove-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.remove;
        const val = btn.dataset.val;

        if (type === 'search') {
          this.searchQuery = '';
          this.searchInput.value = '';
        } else if (type === 'category' && val) {
          this.selectedCategories.delete(val);
        } else if (type === 'year' && val) {
          this.selectedYears.delete(val);
        } else if (type === 'tag' && val) {
          this.selectedTags.delete(val);
        }

        this.updateFacetPillStyles();
        this.applyFilters();
      });
    });

    const hasActiveFilters = chips.length > 0;
    this.clearBtn.classList.toggle('hidden', !hasActiveFilters);
  }

  private renderResults(results: Project[]): void {
    this.resultCountEl.textContent = `Showing ${results.length} of ${projects.length} projects`;

    if (results.length === 0) {
      this.resultsContainer.innerHTML = `
        <div class="no-results-view">
          <p class="no-results-title">No projects match the selected criteria.</p>
          <p class="no-results-hint">Try adjusting your search terms or clearing some filters.</p>
          <button type="button" class="pill-btn primary" id="no-results-clear-btn" style="margin-top: 1rem;">
            Reset All Filters
          </button>
        </div>
      `;
      this.resultsContainer.querySelector('#no-results-clear-btn')?.addEventListener('click', () => {
        this.clearAllFilters();
      });
      return;
    }

    this.resultsContainer.innerHTML = results
      .map(
        (p) => `
        <article class="index-project-card glass-panel">
          <div class="index-card-header">
            <span class="status-badge" style="font-size: 0.68rem; padding: 0.15rem 0.55rem;">
              ${escapeHtml(p.category)} · ${escapeHtml(p.year)}
            </span>
            ${p.featured ? '<span class="featured-badge">★ Featured</span>' : ''}
          </div>

          <h3 class="index-card-title">
            <a href="/project/${escapeHtml(p.slug)}" class="index-card-link" data-slug="${escapeHtml(p.slug)}">
              ${escapeHtml(p.title)}
            </a>
          </h3>

          <p class="index-card-summary">${escapeHtml(p.summary)}</p>

          <div class="index-card-tags">
            ${p.tags
              .map(
                (tag) => `
                <button
                  type="button"
                  class="project-card-tag-btn ${this.selectedTags.has(tag) ? 'active' : ''}"
                  data-tag="${escapeHtml(tag)}"
                  title="Filter by ${escapeHtml(tag)}"
                >
                  ${escapeHtml(tag)}
                </button>
              `
              )
              .join('')}
          </div>

          <div class="index-card-footer">
            <span class="index-card-role">${escapeHtml(p.role)}</span>
            <a href="/project/${escapeHtml(p.slug)}" class="index-card-link-cta index-card-link" data-slug="${escapeHtml(p.slug)}">
              Case Study <span aria-hidden="true">→</span>
            </a>
          </div>
        </article>
      `
      )
      .join('');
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
    this.searchInput.focus();
    this.searchInput.select();
  }

  public handleEscape(): boolean {
    if (document.activeElement === this.searchInput) {
      if (this.searchInput.value.length > 0) {
        this.searchQuery = '';
        this.searchInput.value = '';
        this.applyFilters();
      }
      this.searchInput.blur();
      return true; // handled internally, keeping modal open
    }
    return false; // let ModalManager close modal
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
