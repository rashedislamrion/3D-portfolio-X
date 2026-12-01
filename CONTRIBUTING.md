# Contributing to 3D Portfolio X

Thank you for your interest in contributing to **3D Portfolio X**!

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/rashedislamrion/3D-portfolio-X.git
   cd 3D-portfolio-X
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```

## Code Standards

- **Vanilla TypeScript:** Preserve the framework-free TypeScript + Three.js + Vanilla CSS architecture.
- **Type Safety:** Ensure `npm run build` (`tsc && vite build`) passes with zero TypeScript errors.
- **Performance:** Keep draw calls, geometry, and shaders optimized for both desktop and mobile tiers (`AdaptiveQualityManager`).
- **Verification:** Run `npm run build` and `node scripts/verify_production.js` (against `npm run preview`) before submitting changes.

## Pull Request Process

1. Create a feature branch from `main`.
2. Make focused, well-documented commits using conventional commit messages (e.g., `feat:`, `fix:`, `docs:`, `chore:`).
3. Verify the production build and WebGL rendering.
4. Open a Pull Request describing the change and its motivation.
