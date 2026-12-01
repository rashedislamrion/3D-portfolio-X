import * as THREE from 'three';
import { createWoodTexture, createVinylCardTexture } from './textures.ts';
import type { Project } from '../../data/projects.ts';
import type { WorldProp } from './index.ts';
import type { SandTerrain } from '../sand.ts';

export interface CardState {
  mesh: THREE.Mesh;
  project: Project;
  baseY: number;
  baseZ: number;
  baseRotX: number;
  openY: number;
  openZ: number;
  openRotX: number;
  currentY: number;
  currentZ: number;
  currentRotX: number;
  currentScale: number;
}

export interface CategoryCrateProp extends WorldProp {
  isOpen: boolean;
  selectedCardIndex: number;
  hoveredCardIndex: number;
  categoryName: string;
  categoryProjects: Project[];
  open: () => void;
  close: () => void;
  toggle: () => void;
  selectCard: (index: number) => void;
  nextCard: () => void;
  prevCard: () => void;
  setHoveredCard: (index: number) => void;
  getSelectedProject: () => Project | null;
  moveBy: (dx: number, dz: number, sandTerrain?: SandTerrain) => void;
  moveTo: (x: number, z: number, sandTerrain?: SandTerrain) => void;
}

/**
 * Creates a wooden display crate with an opening lid,
 * vinyl-sleeve project cards that fan/slide up with spring easing,
 * and side drag handles for moving across the dunes.
 */
export function createCategoryCrate(
  categoryName: string,
  categoryIndex: number,
  categoryProjects: Project[]
): CategoryCrateProp {
  const group = new THREE.Group();
  group.name = `crate-${categoryIndex}`;

  const width = 1.45;
  const height = 0.95;
  const depth = 1.35;
  const wallThickness = 0.08;

  // Textures
  const woodTexture = createWoodTexture();
  const labeledWoodTexture = createWoodTexture(categoryName);

  const plainWoodMaterial = new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.88,
    metalness: 0.04,
  });

  const frontWoodMaterial = new THREE.MeshStandardMaterial({
    map: labeledWoodTexture,
    roughness: 0.88,
    metalness: 0.04,
  });

  const cornerBracketMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38322c'),
    roughness: 0.6,
    metalness: 0.4,
  });

  // 1. Bottom Base Slab
  const bottomGeo = new THREE.BoxGeometry(width, wallThickness, depth);
  const bottomMesh = new THREE.Mesh(bottomGeo, plainWoodMaterial);
  bottomMesh.position.y = wallThickness / 2;
  bottomMesh.castShadow = true;
  bottomMesh.receiveShadow = true;
  group.add(bottomMesh);

  // 2. Front Wall with Stenciled Category Label (Side face = Drag Handle)
  const frontGeo = new THREE.BoxGeometry(width, height, wallThickness);
  const frontMesh = new THREE.Mesh(frontGeo, frontWoodMaterial);
  frontMesh.position.set(0, height / 2, depth / 2 - wallThickness / 2);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  frontMesh.userData = {
    isInteractive: true,
    isCrateDragHandle: true,
    crateId: `crate-${categoryIndex}`,
    categoryIndex,
  };
  group.add(frontMesh);

  // 3. Back Wall (Side face = Drag Handle)
  const backGeo = new THREE.BoxGeometry(width, height, wallThickness);
  const backMesh = new THREE.Mesh(backGeo, plainWoodMaterial);
  backMesh.position.set(0, height / 2, -depth / 2 + wallThickness / 2);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  backMesh.userData = {
    isInteractive: true,
    isCrateDragHandle: true,
    crateId: `crate-${categoryIndex}`,
    categoryIndex,
  };
  group.add(backMesh);

  // 4. Left & Right Walls (Side faces = Drag Handles)
  const sideGeo = new THREE.BoxGeometry(wallThickness, height, depth - wallThickness * 2);
  const leftMesh = new THREE.Mesh(sideGeo, plainWoodMaterial);
  leftMesh.position.set(-width / 2 + wallThickness / 2, height / 2, 0);
  leftMesh.castShadow = true;
  leftMesh.receiveShadow = true;
  leftMesh.userData = {
    isInteractive: true,
    isCrateDragHandle: true,
    crateId: `crate-${categoryIndex}`,
    categoryIndex,
  };
  group.add(leftMesh);

  const rightMesh = new THREE.Mesh(sideGeo, plainWoodMaterial);
  rightMesh.position.set(width / 2 - wallThickness / 2, height / 2, 0);
  rightMesh.castShadow = true;
  rightMesh.receiveShadow = true;
  rightMesh.userData = {
    isInteractive: true,
    isCrateDragHandle: true,
    crateId: `crate-${categoryIndex}`,
    categoryIndex,
  };
  group.add(rightMesh);

  // 5. Metal Corner Reinforcements
  const bracketGeo = new THREE.BoxGeometry(0.12, height * 0.95, 0.12);
  const corners = [
    [-width / 2 + 0.04, depth / 2 - 0.04],
    [width / 2 - 0.04, depth / 2 - 0.04],
    [-width / 2 + 0.04, -depth / 2 + 0.04],
    [width / 2 - 0.04, -depth / 2 + 0.04],
  ];

  corners.forEach(([cx, cz]) => {
    const bracket = new THREE.Mesh(bracketGeo, cornerBracketMaterial);
    bracket.position.set(cx, height / 2, cz);
    bracket.castShadow = true;
    group.add(bracket);
  });

  // 6. Hinged Lid on Back Edge
  // Pivot sits at back top edge: (0, height, -depth / 2)
  const lidPivot = new THREE.Group();
  lidPivot.name = `lid-pivot-${categoryIndex}`;
  lidPivot.position.set(0, height, -depth / 2 + 0.05);

  const lidGeo = new THREE.BoxGeometry(width + 0.04, 0.06, depth + 0.04);
  const lidMesh = new THREE.Mesh(lidGeo, plainWoodMaterial);
  // Center of lid is offset forward from the pivot point
  lidMesh.position.set(0, 0.03, depth / 2);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  // Lid is interactive so clicking it opens/toggles the crate
  lidMesh.userData = {
    isInteractive: true,
    isCrateLid: true,
    crateId: `crate-${categoryIndex}`,
    categoryIndex,
  };
  lidPivot.add(lidMesh);
  group.add(lidPivot);

  // 7. Vinyl-Sleeve-Style Project Cards
  const cardGroup = new THREE.Group();
  cardGroup.name = `cards-${categoryIndex}`;
  const cardGeo = new THREE.BoxGeometry(1.15, 1.15, 0.025);

  const cardTextures: THREE.CanvasTexture[] = [];
  const cardMaterials: THREE.MeshStandardMaterial[] = [];
  const cardStates: CardState[] = [];

  const totalCards = categoryProjects.length;
  categoryProjects.forEach((proj, idx) => {
    const cardTex = createVinylCardTexture(proj.title, proj.tags[0] || categoryName);
    cardTextures.push(cardTex);

    const cardMat = new THREE.MeshStandardMaterial({
      map: cardTex,
      roughness: 0.65,
      metalness: 0.05,
    });
    cardMaterials.push(cardMat);

    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardMesh.name = `card-${categoryIndex}-${idx}`;

    // Base tucked position (inside crate when closed)
    const baseZ = -0.32 + (idx / Math.max(totalCards - 1, 1)) * 0.64;
    const baseY = height * 0.45;
    const baseRotX = -0.12;

    // Open fanned position (sliding up and slightly fanning when crate opens)
    const openZ = -0.36 + (idx / Math.max(totalCards - 1, 1)) * 0.72;
    const openY = height * 0.76 + idx * 0.03;
    const openRotX = -0.22 + (idx - totalCards / 2) * 0.04;

    cardMesh.position.set(0, baseY, baseZ);
    cardMesh.rotation.x = baseRotX;
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;

    // Card interactive properties
    cardMesh.userData = {
      isInteractive: true,
      isCard: true,
      cardIndex: idx,
      project: proj,
      crateId: `crate-${categoryIndex}`,
    };

    cardGroup.add(cardMesh);

    cardStates.push({
      mesh: cardMesh,
      project: proj,
      baseY,
      baseZ,
      baseRotX,
      openY,
      openZ,
      openRotX,
      currentY: baseY,
      currentZ: baseZ,
      currentRotX: baseRotX,
      currentScale: 1.0,
    });
  });

  group.add(cardGroup);

  // Group root user data
  group.userData = {
    isInteractive: true,
    isCrateRoot: true,
    id: `crate-${categoryIndex}`,
    title: categoryName,
    hint: `Crate: ${categoryProjects.length} Projects`,
    categoryIndex,
  };

  // State
  let isOpen = false;
  let selectedCardIndex = -1;
  let hoveredCardIndex = -1;
  let currentOpenProgress = 0; // 0 (closed) to 1 (open)
  let targetOpenProgress = 0;
  let currentLidAngle = 0;

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const open = () => {
    isOpen = true;
    targetOpenProgress = 1.0;
    if (selectedCardIndex === -1 && totalCards > 0) {
      selectedCardIndex = 0;
    }
  };

  const close = () => {
    isOpen = false;
    targetOpenProgress = 0.0;
    selectedCardIndex = -1;
    hoveredCardIndex = -1;
  };

  const toggle = () => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  };

  const selectCard = (index: number) => {
    if (index >= 0 && index < totalCards) {
      selectedCardIndex = index;
      if (!isOpen) open();
    }
  };

  const nextCard = () => {
    if (totalCards === 0) return;
    if (selectedCardIndex === -1) {
      selectCard(0);
    } else {
      selectCard((selectedCardIndex + 1) % totalCards);
    }
  };

  const prevCard = () => {
    if (totalCards === 0) return;
    if (selectedCardIndex === -1) {
      selectCard(totalCards - 1);
    } else {
      selectCard((selectedCardIndex - 1 + totalCards) % totalCards);
    }
  };

  const setHoveredCard = (index: number) => {
    hoveredCardIndex = index;
  };

  const getSelectedProject = (): Project | null => {
    if (selectedCardIndex >= 0 && selectedCardIndex < totalCards) {
      return categoryProjects[selectedCardIndex];
    }
    return null;
  };

  const moveBy = (dx: number, dz: number, sandTerrain?: SandTerrain) => {
    const newX = THREE.MathUtils.clamp(group.position.x + dx, -7.5, 7.5);
    const newZ = THREE.MathUtils.clamp(group.position.z + dz, -5.0, 5.0);
    moveTo(newX, newZ, sandTerrain);
  };

  const moveTo = (x: number, z: number, sandTerrain?: SandTerrain) => {
    const clampedX = THREE.MathUtils.clamp(x, -7.5, 7.5);
    const clampedZ = THREE.MathUtils.clamp(z, -5.0, 5.0);
    const y = sandTerrain ? sandTerrain.getHeightAt(clampedX, clampedZ) : group.position.y;
    group.position.set(clampedX, y, clampedZ);
  };

  const update = (deltaTime: number) => {
    const reduced = prefersReducedMotion();
    const springSpeed = reduced ? 30.0 : 9.5;
    const blend = 1.0 - Math.exp(-springSpeed * deltaTime);

    // 1. Animate Open Progress
    currentOpenProgress = THREE.MathUtils.lerp(currentOpenProgress, targetOpenProgress, blend);

    // 2. Animate Lid Opening Angle (-118 degrees when open)
    const targetLidAngle = isOpen ? -Math.PI * 0.66 : 0.0;
    currentLidAngle = THREE.MathUtils.lerp(currentLidAngle, targetLidAngle, blend);
    lidPivot.rotation.x = currentLidAngle;

    // 3. Animate Cards Fan and Elevation
    cardStates.forEach((card, idx) => {
      // Base interpolation between closed and open-fanned
      let targetY = THREE.MathUtils.lerp(card.baseY, card.openY, currentOpenProgress);
      let targetZ = THREE.MathUtils.lerp(card.baseZ, card.openZ, currentOpenProgress);
      let targetRotX = THREE.MathUtils.lerp(card.baseRotX, card.openRotX, currentOpenProgress);
      let targetScale = 1.0;

      if (isOpen && currentOpenProgress > 0.5) {
        // Hover lift
        if (hoveredCardIndex === idx && selectedCardIndex !== idx) {
          targetY += 0.22;
          targetZ += 0.08;
          targetScale = 1.03;
        }

        // Active selection lift and forward prominence
        if (selectedCardIndex === idx) {
          targetY += 0.52;
          targetZ += 0.26;
          targetRotX = -0.06; // More upright towards viewer
          targetScale = 1.07;
        }
      }

      card.currentY = THREE.MathUtils.lerp(card.currentY, targetY, blend);
      card.currentZ = THREE.MathUtils.lerp(card.currentZ, targetZ, blend);
      card.currentRotX = THREE.MathUtils.lerp(card.currentRotX, targetRotX, blend);
      card.currentScale = THREE.MathUtils.lerp(card.currentScale, targetScale, blend);

      card.mesh.position.y = card.currentY;
      card.mesh.position.z = card.currentZ;
      card.mesh.rotation.x = card.currentRotX;
      card.mesh.scale.setScalar(card.currentScale);
    });
  };

  const dispose = () => {
    bottomGeo.dispose();
    frontGeo.dispose();
    backGeo.dispose();
    sideGeo.dispose();
    bracketGeo.dispose();
    lidGeo.dispose();
    cardGeo.dispose();
    woodTexture.dispose();
    labeledWoodTexture.dispose();
    plainWoodMaterial.dispose();
    frontWoodMaterial.dispose();
    cornerBracketMaterial.dispose();
    cardTextures.forEach((t) => t.dispose());
    cardMaterials.forEach((m) => m.dispose());
  };

  return {
    id: `crate-${categoryIndex}`,
    name: `Crate: ${categoryName}`,
    object: group,
    get isOpen() { return isOpen; },
    get selectedCardIndex() { return selectedCardIndex; },
    get hoveredCardIndex() { return hoveredCardIndex; },
    categoryName,
    categoryProjects,
    open,
    close,
    toggle,
    selectCard,
    nextCard,
    prevCard,
    setHoveredCard,
    getSelectedProject,
    moveBy,
    moveTo,
    update,
    dispose,
  };
}
