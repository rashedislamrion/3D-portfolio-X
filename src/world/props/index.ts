import * as THREE from 'three';
export * from './table.ts';
export * from './crate.ts';
export * from './tv.ts';
export * from './pavilion.ts';
export * from './details.ts';
export * from './album.ts';

export interface WorldProp {
  id: string;
  name: string;
  object: THREE.Object3D;
  update?: (delta: number) => void;
  dispose?: () => void;
}

/**
 * World Props Manager
 * Registers, tracks, updates, and disposes scene props.
 */
export class PropsManager {
  private props: Map<string, WorldProp> = new Map();

  public register(prop: WorldProp): void {
    this.props.set(prop.id, prop);
  }

  public get(id: string): WorldProp | undefined {
    return this.props.get(id);
  }

  public getAll(): WorldProp[] {
    return Array.from(this.props.values());
  }

  public getInteractiveObjects(): THREE.Object3D[] {
    const interactive: THREE.Object3D[] = [];
    for (const prop of this.props.values()) {
      prop.object.traverse((child) => {
        if (child.userData?.isInteractive) {
          interactive.push(child);
        }
      });
      if (prop.object.userData?.isInteractive) {
        interactive.push(prop.object);
      }
    }
    return interactive;
  }

  public update(delta: number): void {
    for (const prop of this.props.values()) {
      prop.update?.(delta);
    }
  }

  public disposeAll(): void {
    for (const prop of this.props.values()) {
      prop.dispose?.();
    }
    this.props.clear();
  }
}
