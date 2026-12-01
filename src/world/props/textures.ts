import * as THREE from 'three';

/**
 * Procedural Canvas Texture Generators
 * Generates organic wood grain, stone granite, crate stencils, TV test screens, and vinyl covers.
 */

/**
 * Generates a warm weathered wood grain canvas texture.
 */
export function createWoodTexture(label?: string): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Base warm wood tone (matching sand/terracotta palette)
  ctx.fillStyle = '#b8946e';
  ctx.fillRect(0, 0, width, height);

  // Layered wood grain fibers
  for (let y = 0; y < height; y += 2) {
    const wave = Math.sin(y * 0.05) * 8 + Math.sin(y * 0.02) * 16;
    const alpha = Math.sin(y * 0.1) * 0.08 + 0.1;
    ctx.fillStyle = y % 8 === 0 ? `rgba(92, 64, 40, ${0.2 + alpha})` : `rgba(214, 185, 149, ${0.12 + alpha})`;
    ctx.fillRect(0, y, width, 2 + Math.abs(wave * 0.1));
  }

  // Wooden plank slats (vertical planks with subtle dark groove lines)
  const plankCount = 4;
  const plankWidth = width / plankCount;
  ctx.strokeStyle = 'rgba(56, 36, 20, 0.55)';
  ctx.lineWidth = 4;
  for (let i = 1; i < plankCount; i++) {
    const x = i * plankWidth;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();

    // Subtle edge highlight
    ctx.strokeStyle = 'rgba(240, 220, 190, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, 0);
    ctx.lineTo(x + 2, height);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 36, 20, 0.55)';
    ctx.lineWidth = 4;
  }

  // Weathering grain specks
  for (let i = 0; i < 350; i++) {
    const px = Math.random() * width;
    const py = Math.random() * height;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(70, 48, 28, 0.25)' : 'rgba(245, 230, 205, 0.25)';
    ctx.fillRect(px, py, Math.random() * 3 + 1, Math.random() * 8 + 2);
  }

  // Stenciled category label if provided
  if (label) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Stencil border box
    ctx.strokeStyle = 'rgba(50, 32, 18, 0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-190, -45, 380, 90);

    // Stencil text
    ctx.fillStyle = 'rgba(40, 25, 12, 0.85)';
    ctx.fillText(label.toUpperCase(), 0, 0);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a stone/granite texture with subtle flecks and mineral veins.
 */
export function createStoneTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Warm sandstone / granite base tone
  ctx.fillStyle = '#cfbeaa';
  ctx.fillRect(0, 0, width, height);

  // Mineral veins
  ctx.fillStyle = 'rgba(120, 105, 90, 0.12)';
  for (let i = 0; i < 20; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 90 + 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Granite flecks
  for (let i = 0; i < 2500; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random();
    ctx.fillStyle = r > 0.6 ? 'rgba(60, 52, 45, 0.35)' : r > 0.3 ? 'rgba(255, 248, 235, 0.45)' : 'rgba(168, 120, 85, 0.25)';
    ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates an embossed leather/cloth album cover texture.
 */
export function createAlbumTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep terracotta / leather binding
  ctx.fillStyle = '#8f3e23';
  ctx.fillRect(0, 0, width, height);

  // Subtle cloth texture cross-hatch
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let i = 0; i < width; i += 4) {
    ctx.fillRect(i, 0, 1.5, height);
    ctx.fillRect(0, i, width, 1.5);
  }

  // Embossed gold/terracotta title
  ctx.strokeStyle = '#e0a96d';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(36, 36, width - 72, height - 72);
  ctx.strokeRect(46, 46, width - 92, height - 92);

  ctx.fillStyle = '#f3e7d3';
  ctx.font = '600 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PORTFOLIO ARCHIVE', width / 2, 230);

  ctx.fillStyle = '#e0a96d';
  ctx.font = '500 18px monospace';
  ctx.fillText('RASHED ISLAM RION', width / 2, 275);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a retro CRT TV screen test pattern / desert graphic.
 */
export function createTVScreenTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Retro dark phosphor background
  ctx.fillStyle = '#1c1b18';
  ctx.fillRect(0, 0, width, height);

  // Retro stylized desert test graphic
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#597893');
  grad.addColorStop(0.65, '#d49b6a');
  grad.addColorStop(1, '#8f4a2b');
  ctx.fillStyle = grad;
  ctx.fillRect(20, 20, width - 40, height - 40);

  // Glowing geometric sun
  ctx.fillStyle = '#fff4dd';
  ctx.beginPath();
  ctx.arc(width / 2, 85, 34, 0, Math.PI * 2);
  ctx.fill();

  // CRT scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let y = 0; y < height; y += 3) {
    ctx.fillRect(0, y, width, 1.5);
  }

  // Screen glare curve
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.ellipse(width / 2, 50, 90, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a vinyl sleeve project card texture.
 */
export function createVinylCardTexture(title: string, tag: string): THREE.CanvasTexture {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Card background
  ctx.fillStyle = '#f2ece1';
  ctx.fillRect(0, 0, width, height);

  // Border & sleeve frame
  ctx.strokeStyle = '#c4623a';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  // Color bar
  ctx.fillStyle = '#c4623a';
  ctx.fillRect(16, 16, width - 32, 45);

  ctx.fillStyle = '#f4efe6';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(tag.toUpperCase().slice(0, 16), 28, 44);

  // Vinyl record circle peeking
  ctx.fillStyle = '#1c1815';
  ctx.beginPath();
  ctx.arc(width - 35, height - 35, 45, 0, Math.PI * 2);
  ctx.fill();

  // Title
  ctx.fillStyle = '#16130f';
  ctx.font = 'bold 16px sans-serif';
  const words = title.split(' ');
  const line1 = words.slice(0, 2).join(' ');
  const line2 = words.slice(2, 4).join(' ');
  ctx.fillText(line1, 28, 110);
  if (line2) ctx.fillText(line2, 28, 134);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
