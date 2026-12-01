/**
 * ModalManager
 * Manages modal visibility, URL hash synchronization (#index, #about, #contact),
 * history Back button handling, focus trap, and background inert states.
 */
export type ModalId = 'index' | 'about' | 'contact';

export interface ModalInstance {
  id: ModalId;
  element: HTMLElement;
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
  getFocusableElements: () => HTMLElement[];
  handleEscape?: () => boolean; // return true if handled internally
  focusInitial?: () => void;
}

export class ModalManager {
  private modals: Map<ModalId, ModalInstance> = new Map();
  private activeModal: ModalId | null = null;
  private previousActiveElement: HTMLElement | null = null;
  private backdropEl: HTMLElement;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onHashChangeBound: () => void;

  constructor(container: HTMLElement) {
    this.backdropEl = document.createElement('div');
    this.backdropEl.className = 'modal-backdrop-layer';
    this.backdropEl.id = 'modal-backdrop-layer';
    this.backdropEl.setAttribute('aria-hidden', 'true');
    container.appendChild(this.backdropEl);

    this.backdropEl.addEventListener('click', () => {
      this.closeActiveModal();
    });

    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onHashChangeBound = this.handleHashChange.bind(this);

    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('hashchange', this.onHashChangeBound);
  }

  public register(modal: ModalInstance): void {
    this.modals.set(modal.id, modal);
  }

  public openModal(id: ModalId, updateHash: boolean = true): void {
    const targetModal = this.modals.get(id);
    if (!targetModal) return;

    if (this.activeModal && this.activeModal !== id) {
      const prev = this.modals.get(this.activeModal);
      prev?.close();
    }

    if (!this.activeModal) {
      this.previousActiveElement = document.activeElement as HTMLElement | null;
    }

    this.activeModal = id;
    this.setInertBackground(true);
    this.backdropEl.classList.add('visible');

    targetModal.open();

    if (updateHash) {
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, '', `#${id}`);
      }
    }

    // Allow DOM to settle before focusing
    requestAnimationFrame(() => {
      targetModal.focusInitial?.();
    });
  }

  public closeActiveModal(updateHash: boolean = true): void {
    if (!this.activeModal) return;

    const modal = this.modals.get(this.activeModal);
    modal?.close();

    this.activeModal = null;
    this.backdropEl.classList.remove('visible');
    this.setInertBackground(false);

    if (updateHash && window.location.hash) {
      // Remove hash without adding new history entry or reloading
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }

    if (this.previousActiveElement && typeof this.previousActiveElement.focus === 'function') {
      this.previousActiveElement.focus();
      this.previousActiveElement = null;
    }
  }

  public getActiveModalId(): ModalId | null {
    return this.activeModal;
  }

  private handleHashChange(): void {
    const hash = window.location.hash.replace(/^#/, '') as ModalId;
    if (hash === 'index' || hash === 'about' || hash === 'contact') {
      if (this.activeModal !== hash) {
        this.openModal(hash, false);
      }
    } else {
      if (this.activeModal) {
        this.closeActiveModal(false);
      }
    }
  }

  private setInertBackground(inert: boolean): void {
    const canvas = document.querySelector<HTMLElement>('#webgl-canvas');
    const hud = document.querySelector<HTMLElement>('#hud-layer');
    const overlays = document.querySelectorAll<HTMLElement>('.vignette-overlay, .grain-overlay');

    if (inert) {
      canvas?.setAttribute('inert', '');
      canvas?.setAttribute('aria-hidden', 'true');
      hud?.setAttribute('inert', '');
      hud?.setAttribute('aria-hidden', 'true');
      overlays.forEach((el) => el.setAttribute('inert', ''));
    } else {
      canvas?.removeAttribute('inert');
      canvas?.removeAttribute('aria-hidden');
      hud?.removeAttribute('inert');
      hud?.removeAttribute('aria-hidden');
      overlays.forEach((el) => el.removeAttribute('inert'));
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // Global '/' shortcut to focus search / open Index modal
    if (e.key === '/' && !this.isTypingInInput()) {
      e.preventDefault();
      if (this.activeModal !== 'index') {
        this.openModal('index');
      } else {
        const indexModal = this.modals.get('index');
        indexModal?.focusInitial?.();
      }
      return;
    }

    if (!this.activeModal) return;

    const modal = this.modals.get(this.activeModal);
    if (!modal) return;

    // Escape Key Handling: close search first, then modal
    if (e.key === 'Escape') {
      e.preventDefault();
      const handled = modal.handleEscape?.();
      if (!handled) {
        this.closeActiveModal();
      }
      return;
    }

    // Focus Trap: cycle Tab / Shift+Tab inside modal
    if (e.key === 'Tab') {
      const focusable = modal.getFocusableElements();
      if (focusable.length === 0) return;

      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    }
  }

  private isTypingInInput(): boolean {
    const tag = document.activeElement?.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || (document.activeElement as HTMLElement)?.isContentEditable;
  }

  public checkInitialHash(): void {
    this.handleHashChange();
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('hashchange', this.onHashChangeBound);
    this.backdropEl.remove();
  }
}
