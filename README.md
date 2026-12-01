# 3D Portfolio X

> An immersive interactive 3D developer and artist portfolio built with Vanilla TypeScript, Three.js, WebGL, and Vite.

![TypeScript](https://img.shields.io/badge/TypeScript-~6.0.2-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.186.1-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3.0-646CFF?logo=vite&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

---

## 1. Project Overview

**3D Portfolio X** is an interactive 3D web portfolio designed and engineered without any frontend framework (no React or Vue). It combines a procedural Three.js/WebGL desert pavilion environment with a custom DOM-based editorial UI, client-side routing, and adaptive performance scaling.

## 2. Creative Vision

Instead of presenting work in a conventional scrollable grid, **3D Portfolio X** places visitors inside a tactile, sunlit 3D space where projects, studio details, and media live as physical objects—crates, cards, a stone table album, and a retro TV—framed by procedural terrain, sky, and atmospheric dust.

## 3. 3D Portfolio Experience

- **Interactive 3D World:** Explore a procedural desert/pavilion scene with damped camera navigation and bounded orbit controls.
- **Tactile Props:** Inspect 3 category crates with project cards, a stone table with an interactive album, a retro TV, and a sandstone horizon pavilion.
- **Editorial UI & Case Studies:** Open searchable project indexes, case study views, and media lightboxes seamlessly from the 3D scene.

## 4. WebGL Rendering Architecture

Managed by `CoreRenderer` (`src/core/renderer.ts`) and `RenderLoop` (`src/core/loop.ts`):
- Verifies WebGL support via `isWebGLAvailable()` before initialization.
- Configures `THREE.WebGLRenderer` on `#webgl-canvas` with dynamic DPR capping.
- Handles WebGL context loss gracefully by triggering `WebGLFallback`.

## 5. Procedural Environment

Built in `src/world/`:
- **Sky (`sky.ts`):** Procedural sky dome and atmosphere.
- **Terrain (`sand.ts`):** `SandTerrain` procedural ground surface.
- **Lighting (`lighting.ts`):** Directional and ambient lighting with configurable shadow map tiers.
- **Dust (`props/dust.ts`):** `DustParticlesSystem` for ambient atmospheric depth.

## 6. Camera System

`CameraRig` (`src/core/cameraRig.ts`) and `StageTransitionManager` (`src/core/stageTransition.ts`) provide:
- Damped camera movement and bounded orbit constraints.
- Responsive aspect ratio updates on viewport resize.
- Smooth transitions between overview and focused prop views.

## 7. Interactive Objects

Located in `src/world/props/`:
- **Stone Table & Album** (`createStoneTable`, `AlbumController`)
- **Category Crates & Cards** (`createCategoryCrate`)
- **Retro TV** (`createRetroTV`)
- **Sandstone Pavilion & Scene Details** (`createSandstonePavilion`, `createSceneDetails`)

## 8. Raycasting & Interaction

`InteractionManager` (`src/interaction/index.ts`) performs pointer raycasting against interactive 3D meshes, driving hover states (`CardCaptionUI`) and click/tap actions to open overlays, lightboxes, or case study routes.

## 9. Project Showcase

Projects and categories are defined in `src/data/projects.ts` with procedural SVG/placeholder support in `src/data/placeholderImages.ts` and site-wide metadata in `src/data/site.ts`.

## 10. Modal & Lightbox System

Managed in `src/ui/`:
- `IntroManager` & `HUD`
- `ModalManager`
- `IndexModal` (searchable project index)
- `AboutModal` & `ContactModal`
- `TVOverlay` & `studioOverlay.ts`
- `albumLightbox.ts`
- `CardCaptionUI` & `DevFPSCounter`

## 11. Adaptive Performance System

`AdaptiveQualityManager` (`src/core/quality.ts`) and `isDeviceWeak()`:
- Evaluates device capability on startup.
- Dynamically scales `maxDpr` and `shadowMapSize` across quality tiers.
- Separates `three` into a dedicated `three-vendor` chunk and code-splits `caseStudy.ts` and `studioOverlay.ts`.

## 12. WebGL Fallback

`WebGLFallback` (`src/ui/`) provides an editorial fallback interface if WebGL is unavailable, context is lost, or the device is detected as too weak for real-time 3D rendering.

## 13. Responsive Layout

`SceneLayout` (`src/world/layout.ts`) and `src/styles/main.css` adapt both 3D prop positioning and DOM overlays across desktop and mobile portrait/landscape viewports.

## 14. Technology Stack

- **Language:** TypeScript (`~6.0.2`)
- **3D / WebGL:** Three.js (`^0.186.1`)
- **Bundler:** Vite (`^8.3.0`)
- **Styling:** Vanilla CSS (`tokens.css`, `fonts.css`, `main.css`)
- **Typography:** `@fontsource/geist-sans`, `@fontsource/geist-mono`
- **Deployment:** Vercel (`vercel.json` SPA rewrites)

## 15. Folder Structure

```text
3D-portfolio-X/
├── docs/                  # Technical architecture & developer guides
├── public/                # Static assets (favicon, icons, og-image)
├── scripts/               # Production verification (verify_production.js)
├── src/
│   ├── core/              # Renderer, cameraRig, loop, quality, stageTransition
│   ├── data/              # site.ts, projects.ts, placeholderImages.ts
│   ├── interaction/       # Raycasting & InteractionManager
│   ├── pages/             # Client-side Router & code-split caseStudy
│   ├── styles/            # tokens.css, fonts.css, main.css
│   ├── ui/                # Modals, HUD, overlays, lightbox, WebGLFallback
│   ├── world/             # Sky, sand, lighting, layout, props/
│   └── main.ts            # Application bootstrap
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## 16. Installation

```bash
git clone https://github.com/rashedislamrion/3D-portfolio-X.git
cd 3D-portfolio-X
npm ci
```

## 17. Local Development

```bash
npm run dev
```

Opens the Vite development server (default: `http://localhost:5173/`).

## 18. Production Build

```bash
npm run build
```

Runs `tsc && vite build` and outputs the production bundle to `dist/`.

## 19. Preview Instructions

```bash
npm run preview -- --port 4173
```

## 20. Production Verification

With `npm run preview -- --port 4173` running, execute:

```bash
node scripts/verify_production.js
```

This runs headless Chrome with SwiftShader WebGL via CDP to verify 3D world health, modals, routing, mobile viewport metrics, and zero console errors.

## 21. Deployment Guide

The repository includes `vercel.json` with SPA rewrites (`/(.*) -> /index.html`). Connect the repository to Vercel with:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

## 22. Screenshots

- OpenGraph preview asset: `public/assets/img/og-image.png`
- Run `npm run dev` locally to explore the live interactive 3D scene.

## 23. Documentation

Detailed technical documentation is available in `docs/`:
- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [WebGL Rendering](docs/WEBGL_RENDERING.md)
- [Three.js Scene](docs/THREEJS_SCENE.md)
- [Camera & Interaction](docs/CAMERA_AND_INTERACTION.md)
- [Performance Optimization](docs/PERFORMANCE_OPTIMIZATION.md)
- [UI & Modal System](docs/UI_AND_MODAL_SYSTEM.md)
- [Development Guide](docs/DEVELOPMENT_GUIDE.md)
- [Build & Deployment](docs/BUILD_AND_DEPLOYMENT.md)
- [Assets & Licenses](docs/ASSET_AND_LICENSES.md)

## 24. License

This project's source code is licensed under the **MIT License** — see [LICENSE](LICENSE). Third-party libraries and fonts retain their respective licenses (see [docs/ASSET_AND_LICENSES.md](docs/ASSET_AND_LICENSES.md)).

## 25. Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## 26. Developer

**Rashed Islam Rion**  
GitHub: [@rashedislamrion](https://github.com/rashedislamrion)

## 27. Roadmap

- **Implemented:** Procedural 3D desert/pavilion world, interactive crates/album/TV, raycasting, adaptive quality tiers, WebGL fallback, client-side routing, code-split case studies, automated CDP production verification.
- **Planned:** Additional project case studies, custom media/video assets in `public/assets/video/`, and live deployment URL configuration.
