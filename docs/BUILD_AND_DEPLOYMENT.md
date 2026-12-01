# Build & Deployment

## Production Build

```bash
npm run build
```

This runs `tsc && vite build`, outputting static assets to `dist/`.

## Production Verification

1. Start the preview server:
   ```bash
   npm run preview -- --port 4173
   ```
2. Run the automated verification script in another terminal:
   ```bash
   node scripts/verify_production.js
   ```
   This launches headless Chrome with SwiftShader WebGL via CDP and verifies:
   - Skip link & intro
   - 3D world health (`InteractionManager`, 3 category crates, `StageTransitionManager`, pavilion, `AdaptiveQualityManager`)
   - Projects Index modal, Case Study route (`/project/pulseflow-analytics-platform`), About & Contact modals
   - Mobile portrait viewport (`390x844`)
   - Zero uncaught exceptions or console errors

## Vercel Deployment

`vercel.json` configures SPA rewrites so all client-side routes (`/project/:slug`, etc.) resolve to `/index.html`.
