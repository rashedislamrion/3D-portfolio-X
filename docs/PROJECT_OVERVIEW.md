# Project Overview — 3D Portfolio X

**3D Portfolio X** is an interactive 3D developer and artist portfolio built with **Vanilla TypeScript**, **Three.js**, **WebGL**, and **Vite**. Rather than using a traditional static webpage or a heavy frontend framework, it presents projects inside a procedural 3D desert/pavilion environment with interactive props, damped camera navigation, adaptive performance scaling, and a custom DOM-based editorial UI.

## Key Capabilities

- **Framework-Free Architecture:** Pure TypeScript (`~6.0.2`) + Three.js (`^0.186.1`) + Vanilla CSS.
- **Procedural 3D World:** Procedural sky, sand terrain, lighting, dust particles, sandstone pavilion, stone table with album, category crates with project cards, and a retro TV.
- **Adaptive Performance:** `AdaptiveQualityManager` and `isDeviceWeak()` dynamically adjust DPR caps and shadow map resolution.
- **Editorial WebGL Fallback:** `WebGLFallback` gracefully renders an accessible fallback if WebGL is unavailable or the device is below performance thresholds.
- **Dynamic Routing & Code Splitting:** `Router` handles client-side navigation (`/`, `/project/:slug`) with lazy-loaded case study views (`caseStudy.ts`) and studio overlays (`studioOverlay.ts`).
