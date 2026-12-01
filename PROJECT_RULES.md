# Project Rules & Architecture Standards

These are the permanent rules and standards for the development of the Rashed Islam Rion 3D Portfolio.

## 1. Originality & Assets
- **Original Concept**: The design is inspired by an immersive desert-world portfolio concept, but all text, images, 3D assets, logos, branding, and code must be completely original.
- **No Hotlinking**: Never hotlink assets, images, fonts, or scripts from external websites or CDNs. Everything must be self-hosted and bundled locally within the project repository.

## 2. Design Tokens & Styling
- **CSS Variables & Palette**:
  - `--color-ink`: `#16130f` (deep contrast text & dark accents)
  - `--color-paper`: `#f4efe6` (clean, warm surface/background)
  - `--color-sand`: `#e8d9bf` (natural desert dune midtones)
  - `--color-terracotta`: `#c4623a` (vibrant architectural terracotta accent)
  - `--color-sky-zenith`: `#8fb4d6` (clear desert atmosphere zenith)
  - `--color-horizon`: `#f3e7d3` (hazy golden horizon warm glow)
- **Typography**:
  - Primary Sans: Geist Sans (`font-family: 'Geist Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
  - Monospace: Geist Mono (`font-family: 'Geist Mono', monospace`)
  - Fonts must be self-hosted (bundled locally via `@fontsource` packages or local webfonts).
- **Aesthetic Elements**:
  - Frosted-glass pill buttons with backdrop-filter blur and subtle translucent borders.
  - Soft, refined borders with balanced border radii.
  - Atmospheric post-processing feel: light vignette and subtle film grain overlay.

## 3. Code Quality & Build Integrity
- **Zero TypeScript Errors**: Every milestone and change must maintain a completely passing `npm run build` (`tsc && vite build`) with zero type errors.
- **No Premature Architecture / No Regressions**: Never break or rewrite features from earlier phases unless the prompt or task explicitly requires it.

## 4. Accessibility (a11y)
- **Semantic HTML**: Use proper semantic landmarks (`<header>`, `<main>`, `<nav>`, `<section>`, `<article>`, `<footer>`).
- **Visible Focus States**: Ensure clear, high-contrast `:focus-visible` focus outlines for keyboard navigation.
- **Keyboard Navigation**: All interactive elements, modal dialogs, and route transitions must be keyboard navigable.
- **Reduced Motion**: Respect `prefers-reduced-motion: reduce` by dampening camera motion, particle speeds, and disabling intense animations for sensitive users.

## 5. 3D Scene & WebGL Performance
- **DPR Clamping**: Device pixel ratio must be capped at 2 (`Math.min(window.devicePixelRatio, 2)`) to prevent GPU thermal throttling on high-DPI displays.
- **Resource Management**: Explicitly dispose geometries, materials, render targets, and textures on teardown or route shifts to prevent memory leaks.
- **Page Visibility**: Automatically pause the render loop and tick operations whenever the browser tab is hidden (`document.hidden` / `visibilitychange`).

## 6. Deployment & Hosting
- **Static Hosting**: Must deploy as a 100% static client-side single-page application on Vercel's free plan without serverless functions or backend server code.
- **Client-Side Routing**: SPA rewrites configured in `vercel.json` so deep links (such as `/project/:slug`) resolve cleanly upon direct load and refresh.
