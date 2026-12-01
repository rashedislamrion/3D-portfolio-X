# Three.js Scene & World

The 3D world is composed in `src/world/` and orchestrated in `src/main.ts`.

## Environment

- **Sky (`src/world/sky.ts`):** Procedural sky dome/atmosphere.
- **Terrain (`src/world/sand.ts`):** `SandTerrain` procedural ground surface.
- **Lighting (`src/world/lighting.ts`):** `Lighting` manages directional/ambient lighting and shadow map sizing (`setShadowMapSize`).
- **Layout (`src/world/layout.ts`):** `SceneLayout` computes responsive 3D positioning for desktop and mobile viewports.

## Interactive Props (`src/world/props/`)

- **Stone Table & Album:** `createStoneTable` and `AlbumController` (`album.ts`).
- **Category Crates & Cards:** `createCategoryCrate` (`crates.ts`) for the 3 project categories.
- **Retro TV:** `createRetroTV` linked to `TVOverlay`.
- **Sandstone Pavilion & Details:** `createSandstonePavilion`, `createSceneDetails`, and `DustParticlesSystem` (`dust.ts`).
