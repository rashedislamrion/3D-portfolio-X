# WebGL Rendering

WebGL rendering is managed by `CoreRenderer` (`src/core/renderer.ts`) and `RenderLoop` (`src/core/loop.ts`).

## CoreRenderer (`src/core/renderer.ts`)

- **Capability Check:** `isWebGLAvailable()` verifies WebGL context support before initializing the 3D scene.
- **Renderer Setup:** Creates and configures `THREE.WebGLRenderer` on `#webgl-canvas` with configurable `dprCap`.
- **Context Loss Handling:** Listens for WebGL context loss (`onContextLost`) and triggers `WebGLFallback.show()` so the user is never stuck on a blank canvas.
- **Responsive Resize:** `onResize(width, height)` updates `CameraRig.updateAspect()` and `SceneLayout.update()`.

## RenderLoop (`src/core/loop.ts`)

- Drives the `requestAnimationFrame` loop, updating camera damping, particle systems, stage transitions, and rendering the Three.js scene each frame.
