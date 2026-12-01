import * as THREE from 'three';

export interface LightingConfig {
  sunColor?: string;
  sunIntensity?: number;
  sunPosition?: THREE.Vector3;
  hemisphereSkyColor?: string;
  hemisphereGroundColor?: string;
  hemisphereIntensity?: number;
  fogColor?: string;
  fogDensity?: number;
  shadowMapSize?: number;
}

/**
 * Lighting & Atmosphere System
 * Warm directional sunlight with long soft shadows, balanced hemisphere fill, and horizon fog.
 */
export class Lighting {
  public group: THREE.Group;
  public sunLight: THREE.DirectionalLight;
  public hemisphereLight: THREE.HemisphereLight;
  public fog: THREE.FogExp2;

  constructor(config: LightingConfig = {}) {
    this.group = new THREE.Group();
    this.group.name = 'lighting-system';

    const sunColor = config.sunColor ?? '#fff4dd';
    const sunIntensity = config.sunIntensity ?? 2.4;
    const sunPos = config.sunPosition ?? new THREE.Vector3(50, 36, 32);

    const hemiSky = config.hemisphereSkyColor ?? '#8fb4d6';
    const hemiGround = config.hemisphereGroundColor ?? '#e8d9bf';
    const hemiIntensity = config.hemisphereIntensity ?? 0.85;

    const fogColor = config.fogColor ?? '#f3e7d3';
    const fogDensity = config.fogDensity ?? 0.012;
    const shadowMapSize = config.shadowMapSize ?? 2048;

    // 1. Warm Directional Sun Light
    this.sunLight = new THREE.DirectionalLight(sunColor, sunIntensity);
    this.sunLight.position.copy(sunPos);
    this.sunLight.castShadow = true;

    // Long soft shadow configuration
    this.sunLight.shadow.mapSize.width = shadowMapSize;
    this.sunLight.shadow.mapSize.height = shadowMapSize;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 160;
    this.sunLight.shadow.camera.left = -50;
    this.sunLight.shadow.camera.right = 50;
    this.sunLight.shadow.camera.top = 50;
    this.sunLight.shadow.camera.bottom = -50;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.sunLight.shadow.radius = 2.5;

    this.group.add(this.sunLight);

    // 2. Soft Hemisphere Ambient Fill
    this.hemisphereLight = new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity);
    this.group.add(this.hemisphereLight);

    // 3. Horizon Fog Blending
    this.fog = new THREE.FogExp2(fogColor, fogDensity);
  }

  public getSunPosition(): THREE.Vector3 {
    return this.sunLight.position;
  }

  public setShadowMapSize(renderer: THREE.WebGLRenderer, size: number): void {
    this.sunLight.shadow.mapSize.width = size;
    this.sunLight.shadow.mapSize.height = size;
    if (this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
      this.sunLight.shadow.map = null;
    }
    // Flag shadow map update
    renderer.shadowMap.needsUpdate = true;
  }

  public dispose(): void {
    this.sunLight.dispose();
  }
}
