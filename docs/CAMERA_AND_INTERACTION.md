# Camera & Interaction

## Camera Rig (`src/core/cameraRig.ts`)

- `CameraRig` manages the Three.js perspective camera with damped movement, bounded orbit constraints, and responsive aspect ratio updates (`updateAspect(width, height)`).
- Works alongside `StageTransitionManager` (`src/core/stageTransition.ts`) for smooth transitions between overview, crate focus, and detail views.

## Interaction System (`src/interaction/index.ts`)

- `InteractionManager` handles pointer raycasting against interactive 3D props (category crates, cards, stone table album, retro TV).
- Dispatches hover states (updating `CardCaptionUI`) and click/tap actions to open modals, lightbox, or navigate to case studies.
