# Performance Optimization

**3D Portfolio X** includes built-in performance detection and adaptive quality scaling in `src/core/quality.ts`.

## AdaptiveQualityManager

- **Device Capability Check (`isDeviceWeak()`):** Detects low-capability devices before initializing the heavy WebGL pipeline, falling back to `WebGLFallback` when appropriate.
- **Quality Tiers:** Subscribes to quality changes and dynamically adjusts:
  - `maxDpr` via `coreRenderer.setDprCap(config.maxDpr)`
  - `shadowMapSize` via `lighting.setShadowMapSize(renderer, config.shadowMapSize)`
- **Bundle Splitting (`vite.config.ts`):**
  - Isolates `three` into a dedicated `three-vendor` chunk.
  - Dynamically imports `caseStudy.ts` and `studioOverlay.ts` only when needed.
  - Enables `cssCodeSplit: true`.
