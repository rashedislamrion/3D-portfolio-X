import * as THREE from 'three';

export interface ParticleData {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  lifetime: number;
  size: number;
}

/**
 * Mobile-Safe Lightweight Dust Puff Particle System (36 particles max).
 * Emits gentle, atmospheric dust puffs as main scene props sink or rise.
 */
export class DustParticlesSystem {
  public group: THREE.Group;
  private points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.PointsMaterial;
  private texture: THREE.CanvasTexture;

  private maxParticles: number = 36;
  private particles: ParticleData[] = [];
  private positions: Float32Array;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'dust-particles-system';

    // 1. Generate soft circular dust puff canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(232, 217, 191, 0.85)');
    grad.addColorStop(0.4, 'rgba(212, 171, 122, 0.45)');
    grad.addColorStop(0.8, 'rgba(196, 158, 110, 0.15)');
    grad.addColorStop(1, 'rgba(196, 158, 110, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(16, 16, 16, 0, Math.PI * 2);
    ctx.fill();

    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.generateMipmaps = false;
    this.texture.minFilter = THREE.LinearFilter;

    // 2. Geometry with positions buffer
    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.maxParticles * 3);

    // Initialize all particles inactive below ground
    for (let i = 0; i < this.maxParticles; i++) {
      this.positions[i * 3 + 0] = 0;
      this.positions[i * 3 + 1] = -100;
      this.positions[i * 3 + 2] = 0;

      this.particles.push({
        x: 0,
        y: -100,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 1,
        lifetime: 1,
        size: 0.8,
      });
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    // 3. Points Material
    this.material = new THREE.PointsMaterial({
      size: 1.6,
      map: this.texture,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: new THREE.Color('#e0ceb1'),
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);
  }

  /**
   * Spawns a radial cluster of dust puff particles around a world position (x, y, z)
   */
  public emit(x: number, y: number, z: number, count: number = 6): void {
    let spawned = 0;

    for (let i = 0; i < this.maxParticles && spawned < count; i++) {
      const p = this.particles[i];
      if (p.age >= p.lifetime) {
        // Activate particle
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.85 + 0.25;

        p.x = x + Math.cos(angle) * radius;
        p.y = y + (Math.random() * 0.2 - 0.05);
        p.z = z + Math.sin(angle) * radius;

        // Gentle upward and outward drift
        p.vx = Math.cos(angle) * (Math.random() * 0.35 + 0.1);
        p.vy = Math.random() * 0.55 + 0.35;
        p.vz = Math.sin(angle) * (Math.random() * 0.35 + 0.1);

        p.age = 0;
        p.lifetime = Math.random() * 0.6 + 0.7; // ~0.7 to 1.3 seconds
        p.size = Math.random() * 0.8 + 1.2;

        spawned++;
      }
    }
  }

  public update(deltaTime: number): void {
    let hasActive = false;

    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];

      if (p.age < p.lifetime) {
        hasActive = true;
        p.age += deltaTime;

        // Motion physics
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        p.z += p.vz * deltaTime;

        // Friction dampening
        p.vx *= 0.94;
        p.vy *= 0.92;
        p.vz *= 0.94;

        this.positions[i * 3 + 0] = p.x;
        this.positions[i * 3 + 1] = p.y;
        this.positions[i * 3 + 2] = p.z;
      } else {
        this.positions[i * 3 + 1] = -100; // Hide inactive particles
      }
    }

    if (hasActive) {
      this.geometry.attributes.position.needsUpdate = true;
    }
  }

  public clear(): void {
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles[i].age = this.particles[i].lifetime;
      this.positions[i * 3 + 1] = -100;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
    this.geometry.dispose();
    this.material.dispose();
    this.group.remove(this.points);
  }
}
