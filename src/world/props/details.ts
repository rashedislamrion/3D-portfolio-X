import * as THREE from 'three';
import type { WorldProp } from './index.ts';

/**
 * Creates subtle environmental details: Flag, Dune Grass Tufts, and Footprint trail.
 */
export function createSceneDetails(options: { tuftCount?: number } = {}): {
  flagProp: WorldProp;
  grassGroup: THREE.Group;
  footprintGroup: THREE.Group;
  dispose: () => void;
} {
  // ==========================================
  // 1. Surveyor Flag
  // ==========================================
  const flagGroup = new THREE.Group();
  flagGroup.name = 'desert-flag-group';

  const poleMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38322c'),
    roughness: 0.6,
    metalness: 0.2,
  });

  const clothMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c4623a'), // Terracotta accent token
    roughness: 0.75,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  // Flag Pole
  const poleGeo = new THREE.CylinderGeometry(0.03, 0.035, 3.2, 12);
  const pole = new THREE.Mesh(poleGeo, poleMaterial);
  pole.position.y = 1.6;
  pole.castShadow = true;
  flagGroup.add(pole);

  // Triangular Pennant Flag
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0);
  flagShape.lineTo(0.95, -0.28);
  flagShape.lineTo(0, -0.56);
  flagShape.closePath();

  const flagGeo = new THREE.ShapeGeometry(flagShape);
  const flagMesh = new THREE.Mesh(flagGeo, clothMaterial);
  flagMesh.position.set(0.03, 3.1, 0);
  flagMesh.castShadow = true;
  flagGroup.add(flagMesh);

  flagGroup.userData = {
    isInteractive: true,
    id: 'desert-flag',
    title: 'Surveyor Flag',
    hint: 'Waypoint & Trailhead',
  };

  let flagTime = 0;
  const flagProp: WorldProp = {
    id: 'desert-flag',
    name: 'Surveyor Flag',
    object: flagGroup,
    update: (deltaTime: number) => {
      flagTime += deltaTime * 3.5;
      flagMesh.rotation.y = Math.sin(flagTime) * 0.18;
      flagMesh.rotation.z = Math.cos(flagTime * 0.8) * 0.06;
    },
    dispose: () => {
      poleGeo.dispose();
      flagGeo.dispose();
      poleMaterial.dispose();
      clothMaterial.dispose();
    },
  };

  // ==========================================
  // 2. Dune Grass Tufts
  // ==========================================
  const grassGroup = new THREE.Group();
  grassGroup.name = 'dune-grass-group';

  const grassMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c9b085'),
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const bladeGeo = new THREE.PlaneGeometry(0.08, 0.75);
  bladeGeo.translate(0, 0.375, 0);

  // Natural tuft positions
  const allTuftPositions = [
    [-3.8, 0.2, 2.5],
    [-2.2, 0.1, 3.8],
    [2.8, 0.15, 3.5],
    [5.0, 0.25, 1.8],
    [-5.5, 0.3, -2.5],
    [4.2, 0.3, -3.2],
  ];

  const maxTufts = options.tuftCount ?? allTuftPositions.length;
  const tuftPositions = allTuftPositions.slice(0, maxTufts);

  tuftPositions.forEach(([tx, ty, tz]) => {
    const tuft = new THREE.Group();
    tuft.position.set(tx, ty, tz);

    for (let b = 0; b < 6; b++) {
      const blade = new THREE.Mesh(bladeGeo, grassMaterial);
      blade.rotation.y = (b / 6) * Math.PI + (Math.random() - 0.5) * 0.4;
      blade.rotation.z = (Math.random() - 0.5) * 0.35;
      blade.rotation.x = (Math.random() - 0.5) * 0.35;
      blade.castShadow = true;
      tuft.add(blade);
    }
    grassGroup.add(tuft);
  });

  // ==========================================
  // 3. Footprint Trail
  // ==========================================
  const footprintGroup = new THREE.Group();
  footprintGroup.name = 'footprints-group';

  const footprintMaterial = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#d4bf9c'),
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });

  const footGeo = new THREE.CircleGeometry(0.12, 12);
  footGeo.rotateX(-Math.PI / 2);
  footGeo.scale(0.65, 1.0, 1.25);

  // Trail leading from camera foreground towards the table
  const steps = 7;
  for (let s = 0; s < steps; s++) {
    const progress = s / (steps - 1);
    const z = 8.5 - progress * 6.5;
    const x = -0.8 + Math.sin(progress * 2.5) * 0.5 + (s % 2 === 0 ? 0.22 : -0.22);
    const foot = new THREE.Mesh(footGeo, footprintMaterial);
    foot.position.set(x, 0.03, z);
    foot.rotation.y = -0.15 + (s % 2 === 0 ? 0.08 : -0.08);
    footprintGroup.add(foot);
  }

  return {
    flagProp,
    grassGroup,
    footprintGroup,
    dispose: () => {
      flagProp.dispose?.();
      bladeGeo.dispose();
      grassMaterial.dispose();
      footGeo.dispose();
      footprintMaterial.dispose();
    },
  };
}
