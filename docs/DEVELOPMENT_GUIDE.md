# Development Guide

## Prerequisites

- **Node.js** (LTS recommended)
- **npm** (uses `package-lock.json`)

## Local Setup

```bash
git clone https://github.com/rashedislamrion/3D-portfolio-X.git
cd 3D-portfolio-X
npm ci
npm run dev
```

Vite will start the local development server (default `http://localhost:5173/`).

## Scripts

- `npm run dev` — Start Vite dev server with HMR.
- `npm run build` — Run TypeScript type-checking (`tsc`) and Vite production build (`vite build`).
- `npm run preview` — Serve the `dist/` production build locally (default `http://localhost:4173/`).
- `node scripts/verify_production.js` — Run automated headless Chrome + WebGL verification against `http://localhost:4173/`.
