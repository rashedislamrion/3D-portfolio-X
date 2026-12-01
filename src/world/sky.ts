import * as THREE from 'three';

export interface SkyConfig {
  zenithColor?: string;
  horizonColor?: string;
  sunPosition?: THREE.Vector3;
  sunColor?: string;
  radius?: number;
}

/**
 * Sky Vertex Shader
 */
const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;

  void main() {
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Sky Fragment Shader with procedural cirrus clouds, sun glow, and warm horizon haze
 */
const skyFragmentShader = /* glsl */ `
  varying vec3 vWorldPosition;

  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunPosition;
  uniform vec3 uSunColor;
  uniform float uTime;

  // 3D Hash / Noise helpers for procedural cirrus clouds
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float smoothNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Fractional Brownian Motion for wispy cloud layers
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 4; i++) {
      v += a * smoothNoise(p);
      p = rot * p * 2.0 + vec2(100.0);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    vec3 sunDir = normalize(uSunPosition);

    // 1. Atmosphere Gradient: Zenith to Horizon
    // dir.y goes from -1 (nadir) to +1 (zenith)
    float height = clamp(dir.y, 0.0, 1.0);
    float gradientCurve = pow(height, 0.45);
    vec3 skyBase = mix(uHorizonColor, uZenithColor, gradientCurve);

    // 2. Soft Horizon Golden Haze (warming up lower atmosphere)
    float horizonGaze = pow(1.0 - abs(dir.y), 4.5);
    skyBase = mix(skyBase, uHorizonColor, horizonGaze * 0.45);

    // 3. Procedural Cirrus Clouds (Upper Atmosphere)
    if (dir.y > 0.02) {
      vec2 cloudCoord = (dir.xz / (dir.y + 0.15)) * 0.65;
      vec2 windDrift = vec2(uTime * 0.008, uTime * 0.003);
      float clouds = fbm(cloudCoord + windDrift);
      float cloudCoverage = smoothstep(0.48, 0.78, clouds) * smoothstep(0.02, 0.25, dir.y);
      vec3 cloudColor = mix(uHorizonColor * 1.15, vec3(1.0), 0.7);
      skyBase = mix(skyBase, cloudColor, cloudCoverage * 0.35);
    }

    // 4. Soft Sun Corona & Glow
    float sunDot = max(dot(dir, sunDir), 0.0);
    float sunDisc = pow(sunDot, 1200.0) * 1.4;
    float sunCorona = pow(sunDot, 120.0) * 0.8;
    float sunGlow = pow(sunDot, 6.0) * 0.35;
    vec3 sunLight = uSunColor * (sunDisc + sunCorona + sunGlow);

    vec3 finalColor = skyBase + sunLight;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

/**
 * Sky System
 * Encapsulates the atmosphere sphere mesh, custom shader material, and PMREM environment map generation.
 */
export class Sky {
  public mesh: THREE.Mesh;
  public material: THREE.ShaderMaterial;
  public group: THREE.Group;
  public uniforms: {
    uZenithColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunPosition: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uTime: { value: number };
  };

  private pmremTarget: THREE.WebGLRenderTarget | null = null;

  constructor(config: SkyConfig = {}) {
    const zenithColor = config.zenithColor ?? '#8fb4d6';
    const horizonColor = config.horizonColor ?? '#f3e7d3';
    const sunColor = config.sunColor ?? '#fff4dd';
    const sunPosition = config.sunPosition ?? new THREE.Vector3(50, 35, 30);
    const radius = config.radius ?? 900;

    this.group = new THREE.Group();
    this.group.name = 'sky-system';

    this.uniforms = {
      uZenithColor: { value: new THREE.Color(zenithColor) },
      uHorizonColor: { value: new THREE.Color(horizonColor) },
      uSunPosition: { value: sunPosition.clone() },
      uSunColor: { value: new THREE.Color(sunColor) },
      uTime: { value: 0 },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader: skyVertexShader,
      fragmentShader: skyFragmentShader,
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });

    const geometry = new THREE.SphereGeometry(radius, 32, 24);
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.name = 'sky-dome-mesh';
    this.group.add(this.mesh);
  }

  public setSunPosition(pos: THREE.Vector3): void {
    this.uniforms.uSunPosition.value.copy(pos);
  }

  public update(deltaTime: number): void {
    this.uniforms.uTime.value += deltaTime;
  }

  /**
   * Generates a PMREM environment map from the procedural sky dome for physically-based reflections.
   */
  public generateEnvironmentMap(renderer: THREE.WebGLRenderer): THREE.Texture {
    if (this.pmremTarget) {
      this.pmremTarget.dispose();
    }

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const tempScene = new THREE.Scene();
    tempScene.add(this.mesh.clone());

    this.pmremTarget = pmremGenerator.fromScene(tempScene, 0.04);
    pmremGenerator.dispose();

    return this.pmremTarget.texture;
  }

  public dispose(): void {
    if (this.pmremTarget) {
      this.pmremTarget.dispose();
      this.pmremTarget = null;
    }
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
