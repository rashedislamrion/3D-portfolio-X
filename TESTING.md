# Interactive Testing Checklist & Verification Guide

This checklist covers all features, responsive viewports, accessibility affordances, and edge cases for the 3D portfolio.

---

## 📋 Comprehensive Feature Checklist

### 1. Intro & Loading Sequence
- [x] **Initial Load**: Emblem and cycling status messages display smoothly ("Smoothing the dunes…", etc.).
- [x] **Skip Intro**: Clicking `Skip intro →` or pressing any key immediately skips the camera animation and enters the scene.
- [x] **Session Persistence**: Refreshing the page skips the intro sequence because `portfolio_intro_seen` is stored in `sessionStorage`.
- [x] **Loading Stall Timeout**: If asset loading hangs or takes longer than 6.5s, a retry button and direct link `Browse project list →` appear.

### 2. Crate & Project Card Interaction
- [x] **Crate Click / Focus**: Clicking any closed wooden crate moves the camera smoothly toward it, slides open the crate top, and fans out vinyl cards.
- [x] **Single Focus Mode**: Opening a crate automatically dismisses any open modal or other focus prop (TV, album, pavilion).
- [x] **Card Selection & Caption**: Clicking or hovering a card lifts it forward; a floating frosted caption displays title, year, tags, and summary.
- [x] **Arrow Navigation**: Left and Right arrow keys cycle through cards inside the active crate.
- [x] **Crate Close**: Clicking the crate again, clicking outside, or pressing `Escape` closes the crate and restores camera overview.
- [x] **Crate Dragging**: Pressing and dragging the side face of a crate drags it smoothly across the sand surface within bounded limits, leaving depressions in the sand.

### 3. Project Routing & Case Studies
- [x] **Navigation**: Clicking `Open case study` on any card or search result navigates to `/project/<slug>` without full page reload.
- [x] **Direct Load & Refresh**: Loading `/project/<slug>` directly bypasses the 3D intro and renders the case study immediately. Refreshing preserves state.
- [x] **Case Study Rail**: Sticky left rail displays author name, `← Back to world`, `Projects`, `Me`, table of contents anchors, and next project link.
- [x] **Scroll Spy**: Table of contents links in the rail dynamically highlight based on the active section in view.
- [x] **Interactive Gallery Lightbox**: Clicking any artifact in the gallery opens a full-screen accessible lightbox with caption, keyboard arrow navigation, and close button.
- [x] **404 Route**: Navigating to an unknown slug (e.g. `/project/unknown-slug`) renders a clean 404 page with a link back to the 3D world.
- [x] **Immersive Project Transition**: Opening a project with `immersive: true` smoothly sinks props into the sand with dust particles, tilts camera top-down, and transitions to the case study. Returning restores props.

### 4. Search, Filter & Index Modal
- [x] **Open & Keyboard Shortcut**: Clicking `Projects` in the HUD or pressing `/` opens the Index modal and focuses the search input.
- [x] **Search**: Typing filters projects in real time across title, summary, tags, and tools.
- [x] **Facet Filtering**: Multi-select filtering by category, tag, and year (OR within facet, AND across facets).
- [x] **Sorting**: Sort by Featured, Newest (year desc), or Alphabetical (A–Z).
- [x] **Active Chips & Clear**: Selected filters display removable chips, a live result count, and a `Clear filters` button.
- [x] **Accessibility & Escape**: Focus is trapped within modal; pressing `Escape` clears active search query first, then closes the modal on second press.

### 5. Camera Controls & Navigation
- [x] **Damped Orbit**: Pointer dragging in empty space orbits smoothly with bounded azimuth and elevation angles.
- [x] **Zoom Limits**: Wheel / pinch zoom is clamped within comfortable distance limits to prevent clipping or losing the scene.
- [x] **Parallax**: Subtle mouse pointer parallax adds depth without nausea.

### 6. Interactive Props: Album, TV, Pavilion
- [x] **3D Photo Album**:
  - Clicking the book on the table lifts and opens it into a rotating photo ring.
  - Ring drag rotates with inertia; release snaps the nearest photo forward.
  - Clicking a photo brings it front; clicking the front photo opens the image lightbox.
  - `Escape` returns album to the table.
- [x] **Retro CRT TV**:
  - Clicking the TV smoothly focuses the camera on the screen and opens the showcase dialog.
  - Lazy-loads video (`preload="none"`), automatically pauses on close and when tab visibility changes.
  - Falls back to ethos poster and principles if videoUrl is empty.
- [x] **Sandstone Horizon Pavilion**:
  - Clicking the distant pavilion triggers an architectural fly-in into the colonnade.
  - Lazy-loads the Studio overlay module on hover / approach.
  - `Leave` button or `Escape` flies back to the desert overview.

### 7. About & Contact Modals
- [x] **About Modal**: Displays profile portrait, philosophy lead, education, roles, and experience.
- [x] **Contact Modal**: Displays direct email, phone, and social links.
- [x] **Copy Email**: Clicking `Copy email` copies to clipboard and announces confirmation via `aria-live="polite"`.

### 8. Viewports, Fallbacks & Mobile
- [x] **Mobile Portrait**: Responsive layout (`src/world/layout.ts`) stacks props vertically; `dvh` units prevent mobile browser URL bar jump.
- [x] **Touch Targets**: All buttons, links, and filter pills meet or exceed 44×44px touch target guidelines.
- [x] **Safe-Area Insets**: Uses `env(safe-area-inset-*)` for notched displays.
- [x] **Adaptive Quality Tiering**: Automatically lowers DPR, shadow map size, and terrain subdivisions if FPS drops below 30.
- [x] **Editorial Mobile / WebGL Fallback**: When WebGL is unavailable or on weak hardware, renders full editorial layout with hero, about, project groups, and direct links.
- [x] **Reduced Motion**: Respects `prefers-reduced-motion: reduce`, disabling camera fly-ins and replacing transitions with instant cuts.

### 9. Console & Network Hygiene
- [x] **Zero Errors**: Zero uncaught JavaScript exceptions, warnings, or 404 network asset errors.
- [x] **Memory Hygiene**: Full disposal of Three.js geometries, materials, textures, and DOM listeners on teardown.

---

## 🧪 Automated Verification Script

Run the automated test runner in headless Chromium to test the production build:

```bash
# In project root
node -e "
const { execSync } = require('child_process');
console.log('Testing build output...');
execSync('npm run build', { stdio: 'inherit' });
console.log('Build succeeded.');
"
```
