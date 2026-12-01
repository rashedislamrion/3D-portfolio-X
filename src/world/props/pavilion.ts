import * as THREE from 'three';
import type { WorldProp } from './index.ts';

export interface PavilionProp extends WorldProp {
  lazyLoadInteriorAssets: () => void;
  isInteriorLoaded: () => boolean;
}

/**
 * Creates a minimalist architectural sandstone pavilion/doorway on the desert horizon.
 */
export function createSandstonePavilion(): PavilionProp {
  const group = new THREE.Group();
  group.name = 'sandstone-pavilion-group';

  // Sandstone masonry material
  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d4b896'),
    roughness: 0.88,
    metalness: 0.02,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b86a42'),
    roughness: 0.8,
    metalness: 0.05,
  });

  // 1. Stepped Plinth Foundation
  const plinthGeo1 = new THREE.BoxGeometry(10.0, 0.6, 6.0);
  const plinth1 = new THREE.Mesh(plinthGeo1, stoneMaterial);
  plinth1.position.y = 0.3;
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  group.add(plinth1);

  const plinthGeo2 = new THREE.BoxGeometry(8.5, 0.5, 5.0);
  const plinth2 = new THREE.Mesh(plinthGeo2, stoneMaterial);
  plinth2.position.y = 0.85;
  plinth2.castShadow = true;
  plinth2.receiveShadow = true;
  group.add(plinth2);

  // 2. Twin Architectural Monolith Pillars
  const columnGeo = new THREE.BoxGeometry(1.2, 7.2, 1.2);

  const leftCol = new THREE.Mesh(columnGeo, stoneMaterial);
  leftCol.position.set(-2.6, 4.7, 0);
  leftCol.castShadow = true;
  leftCol.receiveShadow = true;
  group.add(leftCol);

  const rightCol = new THREE.Mesh(columnGeo, stoneMaterial);
  rightCol.position.set(2.6, 4.7, 0);
  rightCol.castShadow = true;
  rightCol.receiveShadow = true;
  group.add(rightCol);

  // 3. Heavy Lintel Entablature across the top
  const lintelGeo = new THREE.BoxGeometry(8.4, 1.4, 2.0);
  const lintel = new THREE.Mesh(lintelGeo, stoneMaterial);
  lintel.position.set(0, 8.8, 0);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  group.add(lintel);

  // Decorative terracotta roof cornice
  const corniceGeo = new THREE.BoxGeometry(9.2, 0.4, 2.4);
  const cornice = new THREE.Mesh(corniceGeo, accentMaterial);
  cornice.position.set(0, 9.7, 0);
  cornice.castShadow = true;
  group.add(cornice);

  // Scale the pavilion group
  group.scale.set(1.1, 1.1, 1.1);

  // Lazy-loaded extra assets state
  let interiorLoaded = false;
  const interiorDisposables: Array<{ dispose: () => void }> = [];

  function lazyLoadInteriorAssets(): void {
    if (interiorLoaded) return;
    interiorLoaded = true;

    // 1. Interior Architectural Pedestal / Altar
    const pedestalGeo = new THREE.BoxGeometry(2.8, 1.1, 1.8);
    const pedestal = new THREE.Mesh(pedestalGeo, stoneMaterial);
    pedestal.position.set(0, 1.65, -0.6);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    group.add(pedestal);
    interiorDisposables.push(pedestalGeo);

    // 2. Warm Ambient Brazier Lantern Point Light
    const lanternLight = new THREE.PointLight(0xffb07c, 1.4, 18, 1.5);
    lanternLight.position.set(0, 3.2, -0.6);
    group.add(lanternLight);
    interiorDisposables.push({
      dispose: () => {
        lanternLight.dispose();
      },
    });

    // 3. Bas-Relief Geometric Rune Frieze Canvas Texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#bfa588';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#d9c6ab';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 480, 224);

    ctx.fillStyle = '#8c593b';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('STUDIO HORIZON · SANCTUARY', 256, 136);

    const runeTexture = new THREE.CanvasTexture(canvas);
    const friezeMat = new THREE.MeshStandardMaterial({
      map: runeTexture,
      roughness: 0.9,
    });
    const friezeGeo = new THREE.PlaneGeometry(5.4, 2.7);
    const friezeMesh = new THREE.Mesh(friezeGeo, friezeMat);
    friezeMesh.position.set(0, 5.2, -1.9);
    group.add(friezeMesh);

    interiorDisposables.push(friezeGeo, friezeMat, runeTexture);

    console.log('[Pavilion] Lazy-loaded interior architectural assets.');
  }

  // Interactive user data
  group.userData = {
    isInteractive: true,
    id: 'sandstone-pavilion',
    title: 'Horizon Pavilion',
    hint: 'Visit Personal Studio & Lab',
  };

  return {
    id: 'sandstone-pavilion',
    name: 'Horizon Sandstone Pavilion',
    object: group,
    lazyLoadInteriorAssets,
    isInteriorLoaded: () => interiorLoaded,
    dispose: () => {
      plinthGeo1.dispose();
      plinthGeo2.dispose();
      columnGeo.dispose();
      lintelGeo.dispose();
      corniceGeo.dispose();
      stoneMaterial.dispose();
      accentMaterial.dispose();
      interiorDisposables.forEach((item) => item.dispose());
    },
  };
}
