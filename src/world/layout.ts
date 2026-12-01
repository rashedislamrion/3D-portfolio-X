import * as THREE from 'three';
import type { WorldProp } from './props/index.ts';
import type { SandTerrain } from './sand.ts';

export type LayoutMode = 'wide' | 'tall';

export interface PropTransform {
  position: THREE.Vector3;
  rotationY: number;
  scale?: number;
}

export interface SceneLayoutConfig {
  mode: LayoutMode;
  transforms: Map<string, PropTransform>;
}

/**
 * Layout Module
 * Manages separate wide (landscape) and tall (portrait, aspect < 0.82) composition transforms.
 */
export class SceneLayout {
  public currentMode: LayoutMode = 'wide';
  private props: Map<string, WorldProp>;
  private sand: SandTerrain;

  constructor(props: Map<string, WorldProp>, sand: SandTerrain) {
    this.props = props;
    this.sand = sand;
  }

  public getLayoutMode(aspect: number): LayoutMode {
    return aspect < 0.82 ? 'tall' : 'wide';
  }

  /**
   * Applies the calculated layout based on viewport aspect ratio.
   */
  public update(width: number, height: number, force: boolean = false): LayoutMode {
    const aspect = width / (height || 1);
    const newMode = this.getLayoutMode(aspect);

    if (newMode !== this.currentMode || force) {
      this.currentMode = newMode;
      this.applyTransforms(newMode);
    }

    return newMode;
  }

  private applyTransforms(mode: LayoutMode): void {
    const transforms = mode === 'wide' ? this.getWideTransforms() : this.getTallTransforms();

    for (const [id, transform] of transforms) {
      const prop = this.props.get(id);
      if (prop) {
        // Ground height alignment using SandTerrain API
        const groundY = this.sand.getBaseElevation(transform.position.x, transform.position.z);
        prop.object.position.set(
          transform.position.x,
          groundY + transform.position.y,
          transform.position.z
        );
        prop.object.rotation.y = transform.rotationY;
        if (transform.scale !== undefined) {
          prop.object.scale.setScalar(transform.scale);
        }

        // Apply sand contact shadow/AO mark underneath the prop
        const markRadius = id === 'stone-table' ? 2.2 : id.startsWith('crate') ? 1.2 : 0.8;
        this.sand.addMark(transform.position.x, transform.position.z, markRadius, 0.22);
      }
    }
  }

  private getWideTransforms(): Map<string, PropTransform> {
    const map = new Map<string, PropTransform>();

    // 1. Stone Table & Album (Center-Left)
    map.set('stone-table', {
      position: new THREE.Vector3(-2.6, 0, 0.6),
      rotationY: 0.12,
    });

    // 2. Three Category Crates (Staged along right arc)
    map.set('crate-0', {
      position: new THREE.Vector3(1.3, 0, 1.8),
      rotationY: -0.18,
    });

    map.set('crate-1', {
      position: new THREE.Vector3(3.4, 0, 0.4),
      rotationY: -0.38,
    });

    map.set('crate-2', {
      position: new THREE.Vector3(4.9, 0, -1.4),
      rotationY: -0.55,
    });

    // 3. Retro TV (Left of table)
    map.set('retro-tv', {
      position: new THREE.Vector3(-4.4, 0, 1.5),
      rotationY: 0.32,
    });

    // 4. Surveyor Flag
    map.set('desert-flag', {
      position: new THREE.Vector3(-6.2, 0, -3.0),
      rotationY: 0.1,
    });

    // 5. Horizon Sandstone Pavilion
    map.set('sandstone-pavilion', {
      position: new THREE.Vector3(20, 0, -52),
      rotationY: -0.35,
    });

    return map;
  }

  private getTallTransforms(): Map<string, PropTransform> {
    const map = new Map<string, PropTransform>();

    // Portrait (aspect < 0.82) - Compact vertical layering so nothing clips edges
    // 1. Stone Table & Album (Center-Back)
    map.set('stone-table', {
      position: new THREE.Vector3(0, 0, -0.8),
      rotationY: 0.04,
      scale: 0.9,
    });

    // 2. Three Category Crates (Stacked in friendly mobile arrangement)
    map.set('crate-0', {
      position: new THREE.Vector3(-1.15, 0, 1.6),
      rotationY: 0.15,
      scale: 0.9,
    });

    map.set('crate-1', {
      position: new THREE.Vector3(1.15, 0, 1.6),
      rotationY: -0.15,
      scale: 0.9,
    });

    map.set('crate-2', {
      position: new THREE.Vector3(0, 0, 3.4),
      rotationY: 0,
      scale: 0.9,
    });

    // 3. Retro TV
    map.set('retro-tv', {
      position: new THREE.Vector3(-1.6, 0, 0.1),
      rotationY: 0.35,
      scale: 0.85,
    });

    // 4. Surveyor Flag
    map.set('desert-flag', {
      position: new THREE.Vector3(-2.1, 0, -3.2),
      rotationY: 0.1,
      scale: 0.9,
    });

    // 5. Horizon Sandstone Pavilion
    map.set('sandstone-pavilion', {
      position: new THREE.Vector3(3.5, 0, -55),
      rotationY: -0.1,
    });

    return map;
  }
}
