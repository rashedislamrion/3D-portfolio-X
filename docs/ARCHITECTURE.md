# Architecture

**3D Portfolio X** follows a modular, framework-free TypeScript architecture centered around `src/main.ts` (`bootstrap()`).

## High-Level Module Map

- `src/main.ts` — Application bootstrapper that initializes WebGL detection, `AdaptiveQualityManager`, `CoreRenderer`, `CameraRig`, `SceneLayout`, `PropsManager`, `InteractionManager`, `RenderLoop`, UI managers, and `Router`.
- `src/core/` — Core rendering, camera rig, render loop, adaptive quality, and stage transitions.
- `src/world/` — 3D environment (`sky.ts`, `sand.ts`, `lighting.ts`, `layout.ts`) and interactive 3D props (`src/world/props/`).
- `src/interaction/` — Raycasting and pointer/keyboard interaction (`InteractionManager`).
- `src/ui/` — DOM-based HUD, modals, overlays, lightbox, and WebGL fallback.
- `src/pages/` — Client-side `Router` and dynamically imported `caseStudy.ts`.
- `src/data/` — Portfolio metadata (`site.ts`), project definitions (`projects.ts`), and SVG/placeholder generators (`placeholderImages.ts`).
- `src/styles/` — Design tokens (`tokens.css`), font imports (`fonts.css`), and global/component styles (`main.css`).
