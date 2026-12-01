# UI & Modal System

The DOM-based UI layer lives in `src/ui/` and is styled via `src/styles/main.css`, `src/styles/tokens.css`, and `src/styles/fonts.css`.

## Components

- **`IntroManager`:** Handles the initial intro experience and skip-to-content accessibility link.
- **`HUD`:** Persistent navigation and controls overlay.
- **`CardCaptionUI`:** Contextual captioning when hovering/focusing 3D project cards.
- **`ModalManager`:** Coordinates modal open/close state, focus trapping, and keyboard shortcuts.
- **`IndexModal`:** Searchable/filterable project index modal.
- **`AboutModal` & `ContactModal`:** Developer bio and contact modals.
- **`TVOverlay` & `studioOverlay.ts`:** Interactive overlays triggered by 3D props.
- **`albumLightbox.ts`:** Lightbox viewer for album/gallery media.
- **`WebGLFallback`:** Accessible editorial fallback when WebGL is unavailable or disabled.
- **`DevFPSCounter`:** Development-time FPS monitor.
