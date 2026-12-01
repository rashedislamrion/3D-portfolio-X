import * as THREE from 'three';
import { createTVScreenTexture } from './textures.ts';
import type { WorldProp } from './index.ts';

/**
 * Creates a small vintage CRT retro television set with screen, knobs, and antenna.
 */
export function createRetroTV(): WorldProp {
  const group = new THREE.Group();
  group.name = 'retro-tv-group';

  const width = 1.05;
  const height = 0.82;
  const depth = 0.72;

  // Materials
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38322c'),
    roughness: 0.75,
    metalness: 0.1,
  });

  const screenTexture = createTVScreenTexture();
  const screenMaterial = new THREE.MeshStandardMaterial({
    map: screenTexture,
    roughness: 0.25,
    metalness: 0.15,
    emissive: new THREE.Color('#fff4dd'),
    emissiveIntensity: 0.18,
  });

  const knobMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c4623a'),
    roughness: 0.5,
    metalness: 0.3,
  });

  const metalMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#948b82'),
    roughness: 0.35,
    metalness: 0.8,
  });

  // 1. TV Body Chassis
  const bodyGeo = new THREE.BoxGeometry(width, height, depth);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterial);
  bodyMesh.position.y = height / 2 + 0.06;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Beveled Front Screen Glass (curved box / plane)
  const screenGeo = new THREE.BoxGeometry(width * 0.62, height * 0.74, 0.04);
  const screenMesh = new THREE.Mesh(screenGeo, screenMaterial);
  screenMesh.position.set(-width * 0.14, height / 2 + 0.06, depth / 2 + 0.02);
  screenMesh.castShadow = true;
  group.add(screenMesh);

  // 3. Right Control Panel (Knobs & Speaker)
  const knobGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16);
  knobGeo.rotateX(Math.PI / 2);

  const topKnob = new THREE.Mesh(knobGeo, knobMaterial);
  topKnob.position.set(width * 0.32, height * 0.68, depth / 2 + 0.02);
  group.add(topKnob);

  const bottomKnob = new THREE.Mesh(knobGeo, knobMaterial);
  bottomKnob.position.set(width * 0.32, height * 0.48, depth / 2 + 0.02);
  group.add(bottomKnob);

  // Speaker grille slats
  const slatGeo = new THREE.BoxGeometry(0.18, 0.015, 0.02);
  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(slatGeo, metalMaterial);
    slat.position.set(width * 0.32, height * 0.22 + i * 0.04, depth / 2 + 0.02);
    group.add(slat);
  }

  // 4. V-Antenna on top
  const antennaGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.55, 8);
  const leftAntenna = new THREE.Mesh(antennaGeo, metalMaterial);
  leftAntenna.position.set(-0.12, height + 0.26, 0);
  leftAntenna.rotation.z = 0.35;
  leftAntenna.castShadow = true;
  group.add(leftAntenna);

  const rightAntenna = new THREE.Mesh(antennaGeo, metalMaterial);
  rightAntenna.position.set(0.12, height + 0.26, 0);
  rightAntenna.rotation.z = -0.35;
  rightAntenna.castShadow = true;
  group.add(rightAntenna);

  // 5. Four Little Rubber Feet
  const footGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8);
  const feetOffsets = [
    [-width * 0.38, depth * 0.35],
    [width * 0.38, depth * 0.35],
    [-width * 0.38, -depth * 0.35],
    [width * 0.38, -depth * 0.35],
  ];
  feetOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, bodyMaterial);
    foot.position.set(fx, 0.03, fz);
    foot.castShadow = true;
    group.add(foot);
  });

  // Interactive user data
  group.userData = {
    isInteractive: true,
    id: 'retro-tv',
    title: 'Retro TV',
    hint: 'Why Work With Me · Media & Values',
  };

  return {
    id: 'retro-tv',
    name: 'Retro Television',
    object: group,
    dispose: () => {
      bodyGeo.dispose();
      screenGeo.dispose();
      knobGeo.dispose();
      slatGeo.dispose();
      antennaGeo.dispose();
      footGeo.dispose();
      screenTexture.dispose();
      bodyMaterial.dispose();
      screenMaterial.dispose();
      knobMaterial.dispose();
      metalMaterial.dispose();
    },
  };
}
