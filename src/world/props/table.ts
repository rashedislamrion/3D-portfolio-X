import * as THREE from 'three';
import { createStoneTexture, createAlbumTexture } from './textures.ts';
import type { WorldProp } from './index.ts';

export interface TableProp extends WorldProp {
  albumGroup: THREE.Group;
}

/**
 * Sturdy Stone/Granite Slab Table with a closed Photo Album on top.
 */
export function createStoneTable(): TableProp {
  const group = new THREE.Group();
  group.name = 'stone-table-group';

  // Textures
  const stoneTexture = createStoneTexture();
  const stoneMaterial = new THREE.MeshStandardMaterial({
    map: stoneTexture,
    roughness: 0.85,
    metalness: 0.05,
  });

  // 1. Table Top Slab
  const topGeo = new THREE.BoxGeometry(3.6, 0.24, 2.0);
  const topMesh = new THREE.Mesh(topGeo, stoneMaterial);
  topMesh.position.y = 1.35;
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  group.add(topMesh);

  // 2. Monolithic Pillar Legs (Two heavy architectural slabs)
  const legGeo = new THREE.BoxGeometry(0.45, 1.35, 1.6);
  const leftLeg = new THREE.Mesh(legGeo, stoneMaterial);
  leftLeg.position.set(-1.25, 1.35 / 2, 0);
  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, stoneMaterial);
  rightLeg.position.set(1.25, 1.35 / 2, 0);
  rightLeg.castShadow = true;
  rightLeg.receiveShadow = true;
  group.add(rightLeg);

  // 3. Closed Photo Album (Book) sitting on top
  const albumGroup = new THREE.Group();
  albumGroup.name = 'photo-album';

  const albumTexture = createAlbumTexture();
  const coverMaterial = new THREE.MeshStandardMaterial({
    map: albumTexture,
    roughness: 0.7,
    metalness: 0.1,
  });

  const pageMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f2ebd9'),
    roughness: 0.9,
  });

  // Album Cover (Top & Bottom)
  const coverGeo = new THREE.BoxGeometry(0.92, 0.035, 1.15);
  const topCover = new THREE.Mesh(coverGeo, coverMaterial);
  topCover.position.y = 0.09;
  topCover.castShadow = true;

  const bottomCover = new THREE.Mesh(coverGeo, coverMaterial);
  bottomCover.position.y = 0.01;
  bottomCover.castShadow = true;

  // Pages Block
  const pagesGeo = new THREE.BoxGeometry(0.86, 0.07, 1.1);
  const pagesMesh = new THREE.Mesh(pagesGeo, pageMaterial);
  pagesMesh.position.set(0.02, 0.05, 0);
  pagesMesh.castShadow = true;

  // Spine
  const spineGeo = new THREE.BoxGeometry(0.04, 0.09, 1.15);
  const spineMesh = new THREE.Mesh(spineGeo, coverMaterial);
  spineMesh.position.set(-0.45, 0.05, 0);

  albumGroup.add(topCover, bottomCover, pagesMesh, spineMesh);

  // Position album on table top
  albumGroup.position.set(0.4, 1.47, 0.1);
  albumGroup.rotation.y = -0.15;
  group.add(albumGroup);

  // Mark album group with interactive metadata
  albumGroup.userData = {
    isInteractive: true,
    id: 'photo-album',
    title: 'Photo Album',
    hint: 'Explore Personal Story & Roots',
  };

  group.userData = {
    isInteractive: true,
    id: 'photo-album',
    title: 'Photo Album',
    hint: 'Explore Personal Story & Roots',
  };

  return {
    id: 'stone-table',
    name: 'Stone Slab Table & Album',
    object: group,
    albumGroup,
    dispose: () => {
      topGeo.dispose();
      legGeo.dispose();
      coverGeo.dispose();
      pagesGeo.dispose();
      spineGeo.dispose();
      stoneTexture.dispose();
      albumTexture.dispose();
      stoneMaterial.dispose();
      coverMaterial.dispose();
      pageMaterial.dispose();
    },
  };
}
