import * as THREE from 'three';

export interface SandMark {
  x: number;
  z: number;
  radius: number;
  depth: number;
}

export interface SandOptions {
  width?: number;
  depth?: number;
  segments?: number;
  subdivisions?: number;
  sandColor?: string;
}

/**
 * Sand Terrain System
 * Procedural desert dunes plane with layered noise elevation, fine ripple shading,
 * shadow receiving, and a dynamic marks/depressions API.
 */
export class SandTerrain {
  public mesh: THREE.Mesh;
  public geometry: THREE.PlaneGeometry;
  public material: THREE.MeshStandardMaterial;
  public group: THREE.Group;

  private width: number;
  private depthLength: number;
  private segments: number;
  private marks: SandMark[] = [];
  private basePositions: Float32Array;

  constructor(options: SandOptions = {}) {
    this.width = options.width ?? 260;
    this.depthLength = options.depth ?? 260;
    this.segments = options.subdivisions ?? options.segments ?? 160;
    const sandHex = options.sandColor ?? '#e8d9bf';

    this.group = new THREE.Group();
    this.group.name = 'sand-terrain-system';

    // 1. Plane Geometry (rotated to horizontal plane XZ)
    this.geometry = new THREE.PlaneGeometry(
      this.width,
      this.depthLength,
      this.segments,
      this.segments
    );
    this.geometry.rotateX(-Math.PI / 2);

    // Save copy of un-displaced positions for procedural displacement & marks
    const posAttr = this.geometry.attributes.position;
    this.basePositions = new Float32Array(posAttr.array.length);
    this.basePositions.set(posAttr.array);

    // 2. Custom MeshStandardMaterial with procedural micro-ripples and dune tinting
    this.material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(sandHex),
      roughness: 0.92,
      metalness: 0.02,
      flatShading: false,
    });

    // Enhance shader with procedural fine ripples and organic tonal variation
    this.material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vWorldPos;
        varying float vDuneHeight;
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        vDuneHeight = position.y;
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vWorldPos;
        varying float vDuneHeight;

        // Procedural 2D Hash
        float sandHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float sandNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(sandHash(i), sandHash(i + vec2(1.0, 0.0)), u.x),
            mix(sandHash(i + vec2(0.0, 1.0)), sandHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        `
      );

      // Perturb normal with fine desert wind ripples and adjust diffuse color
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        /* glsl */ `
        #include <normal_fragment_begin>

        // Fine wind ripple frequencies
        vec2 rippleCoord = vWorldPos.xz * 1.8;
        float rippleA = sin(rippleCoord.x * 4.0 + rippleCoord.y * 3.0) * 0.12;
        float rippleB = cos(rippleCoord.x * 7.5 - rippleCoord.y * 5.0) * 0.06;
        float fineGrain = (sandNoise(vWorldPos.xz * 35.0) - 0.5) * 0.04;

        vec3 rippleNormal = normalize(vec3(rippleA + fineGrain, 1.0, rippleB));
        normal = normalize(mix(normal, rippleNormal, 0.35));
        `
      );

      // Color gradation: crest highlights and crevice shadows
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>

        // Warm highlight on dune tops, deeper terracotta/sand in valleys
        float heightFactor = smoothstep(-1.5, 3.5, vDuneHeight);
        vec3 valleyColor = vec3(0.85, 0.76, 0.64);
        vec3 crestColor = vec3(0.96, 0.90, 0.81);
        diffuseColor.rgb = mix(diffuseColor.rgb * valleyColor, diffuseColor.rgb * crestColor, heightFactor);
        `
      );
    };

    // 3. Create Mesh and configure shadows
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.name = 'sand-terrain-mesh';
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;

    this.group.add(this.mesh);

    // Apply procedural dune height
    this.generateDunes();
  }

  /**
   * Evaluates base dune elevation at coordinates (x, z) using smooth layered harmonics.
   */
  public getBaseElevation(x: number, z: number): number {
    // 1. Long primary rolling dunes
    const d1 = Math.sin(x * 0.028 + z * 0.018) * 2.2;

    // 2. Transverse cross dunes
    const d2 = Math.cos(x * 0.05 - z * 0.035) * Math.sin(x * 0.02 + z * 0.045) * 1.2;

    // 3. Micro undulating mounds
    const d3 = Math.sin(x * 0.09 + z * 0.07) * 0.45;

    // Gentle flat clearing around the center origin for future props
    const distFromOrigin = Math.sqrt(x * x + z * z);
    const centerFlatten = Math.min(distFromOrigin / 22, 1.0);
    const centerTamed = Math.pow(centerFlatten, 1.8);

    return (d1 + d2 + d3) * centerTamed;
  }

  /**
   * Calculates final elevation taking into account base dunes and all registered marks.
   */
  public getHeightAt(x: number, z: number): number {
    let height = this.getBaseElevation(x, z);

    for (const mark of this.marks) {
      const dx = x - mark.x;
      const dz = z - mark.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < mark.radius) {
        // Smooth bowl depression
        const factor = Math.cos((dist / mark.radius) * (Math.PI / 2));
        height -= mark.depth * Math.pow(factor, 1.5);
      }
    }

    return height;
  }

  /**
   * Deforms geometry vertices according to dune elevation and marks.
   */
  public generateDunes(): void {
    const pos = this.geometry.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this.getHeightAt(x, z);
      pos.setY(i, y);
    }

    pos.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  /**
   * Public API: Adds a depression/mark around objects (e.g. crate bases, monolith footings)
   */
  public addMark(x: number, z: number, radius: number, depth: number = 0.35): void {
    this.marks.push({ x, z, radius, depth });
    this.generateDunes();
  }

  /**
   * Returns all active marks
   */
  public getMarks(): readonly SandMark[] {
    return this.marks;
  }

  private currentFlattenProgress: number = 0;

  public getFlattenProgress(): number {
    return this.currentFlattenProgress;
  }

  /**
   * Smoothly flattens the terrain towards y = 0 or restores dunes (0.0: dunes, 1.0: completely flat)
   */
  public setFlattenProgress(progress: number): void {
    const p = Math.max(0, Math.min(1, progress));
    this.currentFlattenProgress = p;
    const pos = this.geometry.attributes.position;
    const count = pos.count;

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const baseHeight = this.getHeightAt(x, z);
      const currentHeight = THREE.MathUtils.lerp(baseHeight, 0, p);
      pos.setY(i, currentHeight);
    }

    pos.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  public update(_deltaTime: number): void {
    // Terrain animation hook
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
