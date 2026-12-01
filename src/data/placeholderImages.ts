/**
 * Generates self-contained, high-fidelity SVG Data URIs for project covers and gallery items.
 * Guaranteed 100% self-hosted, never broken, zero network requests, and razor-sharp on high-DPI displays.
 */

export interface SvgImageOptions {
  title: string;
  category: string;
  tag?: string;
  aspectRatio?: '16/9' | '4/3' | '1/1' | '21/9' | '9/16' | string;
  variant?: 'slate' | 'terracotta' | 'sand' | 'sky' | 'ink';
  index?: number;
}

const PALETTES = {
  terracotta: {
    bg1: '#261b16',
    bg2: '#3d251c',
    accent: '#c4623a',
    accentGlow: 'rgba(196, 98, 58, 0.4)',
    line: 'rgba(232, 217, 191, 0.15)',
    text: '#f4efe6',
    subtext: '#e8d9bf',
  },
  sand: {
    bg1: '#1f1b16',
    bg2: '#302920',
    accent: '#d4ab7a',
    accentGlow: 'rgba(212, 171, 122, 0.35)',
    line: 'rgba(244, 239, 230, 0.15)',
    text: '#f4efe6',
    subtext: '#c4baa9',
  },
  sky: {
    bg1: '#151e28',
    bg2: '#202f3f',
    accent: '#8fb4d6',
    accentGlow: 'rgba(143, 180, 214, 0.35)',
    line: 'rgba(244, 239, 230, 0.14)',
    text: '#f4efe6',
    subtext: '#a8c2d8',
  },
  slate: {
    bg1: '#16181d',
    bg2: '#232730',
    accent: '#e07a5f',
    accentGlow: 'rgba(224, 122, 95, 0.35)',
    line: 'rgba(244, 239, 230, 0.12)',
    text: '#f4efe6',
    subtext: '#b0b5be',
  },
  ink: {
    bg1: '#12100d',
    bg2: '#1e1a16',
    accent: '#c4623a',
    accentGlow: 'rgba(196, 98, 58, 0.5)',
    line: 'rgba(232, 217, 191, 0.18)',
    text: '#f4efe6',
    subtext: '#e8d9bf',
  },
};

export function generateProjectSvg(options: SvgImageOptions): string {
  const {
    title,
    category,
    tag = 'System Architecture',
    aspectRatio = '16/9',
    variant = 'terracotta',
    index = 1,
  } = options;

  let width = 1200;
  let height = 675; // 16:9

  if (aspectRatio === '4/3') {
    width = 1200;
    height = 900;
  } else if (aspectRatio === '1/1') {
    width = 900;
    height = 900;
  } else if (aspectRatio === '21/9') {
    width = 1400;
    height = 600;
  } else if (aspectRatio === '9/16') {
    width = 675;
    height = 1200;
  }

  const p = PALETTES[variant] || PALETTES.terracotta;
  const safeTitle = escapeXml(title);
  const safeCategory = escapeXml(category);
  const safeTag = escapeXml(tag);

  // Decorative UI mock elements based on index
  const patternSeed = (index % 4);
  let mockGraphic = '';

  if (patternSeed === 0) {
    // Analytics & Telemetry Grid
    mockGraphic = `
      <!-- Telemetry Chart -->
      <g transform="translate(100, ${height - 240})" opacity="0.85">
        <rect x="0" y="0" width="${width - 200}" height="160" rx="8" fill="rgba(0,0,0,0.35)" stroke="${p.line}" stroke-width="1.5"/>
        <line x1="40" y1="40" x2="${width - 240}" y2="40" stroke="${p.line}" stroke-dasharray="4 4"/>
        <line x1="40" y1="80" x2="${width - 240}" y2="80" stroke="${p.line}" stroke-dasharray="4 4"/>
        <line x1="40" y1="120" x2="${width - 240}" y2="120" stroke="${p.line}" stroke-dasharray="4 4"/>
        <!-- Chart Curve -->
        <path d="M 50 130 Q 150 40, 250 80 T 450 60 T 650 110 T 850 30 T ${width - 250} 70" fill="none" stroke="${p.accent}" stroke-width="3"/>
        <!-- Node dots -->
        <circle cx="250" cy="80" r="5" fill="${p.text}" stroke="${p.accent}" stroke-width="2"/>
        <circle cx="650" cy="110" r="5" fill="${p.text}" stroke="${p.accent}" stroke-width="2"/>
        <circle cx="850" cy="30" r="5" fill="${p.text}" stroke="${p.accent}" stroke-width="2"/>
      </g>
    `;
  } else if (patternSeed === 1) {
    // Multi-Window UI Wireframe
    mockGraphic = `
      <g transform="translate(100, ${height - 250})" opacity="0.85">
        <!-- Card 1 -->
        <rect x="0" y="0" width="${Math.floor((width - 240) / 3)}" height="170" rx="8" fill="rgba(0,0,0,0.4)" stroke="${p.line}" stroke-width="1.5"/>
        <circle cx="25" cy="25" r="4" fill="${p.accent}"/>
        <rect x="40" y="21" width="80" height="8" rx="4" fill="${p.line}"/>
        <rect x="20" y="55" width="${Math.floor((width - 240) / 3) - 40}" height="14" rx="4" fill="${p.accentGlow}"/>
        <rect x="20" y="85" width="${Math.floor((width - 240) / 3) - 60}" height="10" rx="4" fill="${p.line}"/>
        <rect x="20" y="105" width="${Math.floor((width - 240) / 3) - 80}" height="10" rx="4" fill="${p.line}"/>

        <!-- Card 2 -->
        <g transform="translate(${Math.floor((width - 240) / 3) + 20}, 0)">
          <rect x="0" y="0" width="${Math.floor((width - 240) / 3)}" height="170" rx="8" fill="rgba(0,0,0,0.4)" stroke="${p.line}" stroke-width="1.5"/>
          <circle cx="25" cy="25" r="4" fill="${p.accent}"/>
          <rect x="40" y="21" width="90" height="8" rx="4" fill="${p.line}"/>
          <rect x="20" y="55" width="${Math.floor((width - 240) / 3) - 40}" height="14" rx="4" fill="${p.accentGlow}"/>
          <rect x="20" y="85" width="${Math.floor((width - 240) / 3) - 50}" height="10" rx="4" fill="${p.line}"/>
          <rect x="20" y="105" width="${Math.floor((width - 240) / 3) - 70}" height="10" rx="4" fill="${p.line}"/>
        </g>

        <!-- Card 3 -->
        <g transform="translate(${2 * Math.floor((width - 240) / 3) + 40}, 0)">
          <rect x="0" y="0" width="${Math.floor((width - 240) / 3)}" height="170" rx="8" fill="rgba(0,0,0,0.4)" stroke="${p.line}" stroke-width="1.5"/>
          <circle cx="25" cy="25" r="4" fill="${p.accent}"/>
          <rect x="40" y="21" width="70" height="8" rx="4" fill="${p.line}"/>
          <rect x="20" y="55" width="${Math.floor((width - 240) / 3) - 40}" height="14" rx="4" fill="${p.accentGlow}"/>
          <rect x="20" y="85" width="${Math.floor((width - 240) / 3) - 80}" height="10" rx="4" fill="${p.line}"/>
          <rect x="20" y="105" width="${Math.floor((width - 240) / 3) - 60}" height="10" rx="4" fill="${p.line}"/>
        </g>
      </g>
    `;
  } else if (patternSeed === 2) {
    // Flowchart / Pipeline Nodes
    mockGraphic = `
      <g transform="translate(100, ${height - 220})" opacity="0.85">
        <line x1="80" y1="60" x2="${width - 280}" y2="60" stroke="${p.line}" stroke-width="2"/>
        <g transform="translate(80, 20)">
          <rect x="0" y="0" width="160" height="80" rx="10" fill="rgba(0,0,0,0.5)" stroke="${p.accent}" stroke-width="2"/>
          <text x="80" y="45" font-family="sans-serif" font-size="14" font-weight="600" fill="${p.text}" text-anchor="middle">Input Stream</text>
        </g>
        <g transform="translate(${Math.floor((width - 200) / 2) - 80}, 20)">
          <rect x="0" y="0" width="160" height="80" rx="10" fill="rgba(0,0,0,0.5)" stroke="${p.accent}" stroke-width="2"/>
          <text x="80" y="45" font-family="sans-serif" font-size="14" font-weight="600" fill="${p.text}" text-anchor="middle">Orchestration</text>
        </g>
        <g transform="translate(${width - 440}, 20)">
          <rect x="0" y="0" width="160" height="80" rx="10" fill="rgba(0,0,0,0.5)" stroke="${p.accent}" stroke-width="2"/>
          <text x="80" y="45" font-family="sans-serif" font-size="14" font-weight="600" fill="${p.text}" text-anchor="middle">Output State</text>
        </g>
      </g>
    `;
  } else {
    // Mobile Screen Mockup Silhouette
    mockGraphic = `
      <g transform="translate(${Math.floor(width / 2) - 130}, ${height - 270})" opacity="0.9">
        <rect x="0" y="0" width="260" height="230" rx="28" fill="rgba(0,0,0,0.6)" stroke="${p.line}" stroke-width="2"/>
        <!-- Notch -->
        <rect x="85" y="10" width="90" height="12" rx="6" fill="${p.line}"/>
        <!-- Content placeholders -->
        <rect x="30" y="45" width="200" height="35" rx="8" fill="${p.accentGlow}"/>
        <rect x="30" y="95" width="200" height="18" rx="4" fill="${p.line}"/>
        <rect x="30" y="125" width="140" height="18" rx="4" fill="${p.line}"/>
        <rect x="30" y="160" width="200" height="42" rx="10" fill="${p.accent}" opacity="0.8"/>
      </g>
    `;
  }

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bgGrad_${index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bg1}" />
      <stop offset="100%" stop-color="${p.bg2}" />
    </linearGradient>
    <pattern id="grid_${index}" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${p.line}" stroke-width="1" />
    </pattern>
  </defs>

  <!-- Background -->
  <rect width="100%" height="100%" fill="url(#bgGrad_${index})"/>
  <rect width="100%" height="100%" fill="url(#grid_${index})" opacity="0.6"/>

  <!-- Ambient Glow -->
  <circle cx="${width - 150}" cy="150" r="280" fill="${p.accentGlow}" filter="blur(60px)"/>
  <circle cx="150" cy="${height - 100}" r="220" fill="${p.accentGlow}" filter="blur(50px)"/>

  <!-- Header Badges -->
  <g transform="translate(80, 80)">
    <rect x="0" y="0" width="${safeCategory.length * 9 + 30}" height="32" rx="16" fill="rgba(0,0,0,0.4)" stroke="${p.accent}" stroke-width="1.2"/>
    <text x="${(safeCategory.length * 9 + 30) / 2}" y="20" font-family="'Geist Mono', monospace, sans-serif" font-size="13" font-weight="600" fill="${p.subtext}" text-anchor="middle" letter-spacing="1">${safeCategory.toUpperCase()}</text>

    <rect x="${safeCategory.length * 9 + 45}" y="0" width="${safeTag.length * 9 + 30}" height="32" rx="16" fill="${p.accentGlow}" stroke="${p.line}" stroke-width="1"/>
    <text x="${safeCategory.length * 9 + 45 + (safeTag.length * 9 + 30) / 2}" y="20" font-family="'Geist Mono', monospace, sans-serif" font-size="13" font-weight="500" fill="${p.text}" text-anchor="middle">${safeTag}</text>
  </g>

  <!-- Title & Index Callout -->
  <g transform="translate(80, 175)">
    <text x="0" y="0" font-family="'Geist Sans', -apple-system, sans-serif" font-size="${width > 800 ? '42' : '30'}" font-weight="700" fill="${p.text}" letter-spacing="-0.5">${safeTitle}</text>
    <text x="0" y="40" font-family="'Geist Mono', monospace, sans-serif" font-size="16" fill="${p.subtext}" opacity="0.85">Fig. 0${index} · Architecture Prototype & Interface Design</text>
  </g>

  ${mockGraphic}

  <!-- Watermark & Frame Border -->
  <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="14" fill="none" stroke="${p.line}" stroke-width="1.5"/>
  <text x="${width - 50}" y="${height - 45}" font-family="'Geist Mono', monospace, sans-serif" font-size="12" fill="${p.subtext}" text-anchor="end" opacity="0.6">RASHED ISLAM RION · PORTFOLIO ARCHIVES</text>
</svg>
`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface AlbumPhotoSvgOptions {
  title: string;
  caption: string;
  year: string;
  location: string;
  index: number;
  variant?: 'slate' | 'terracotta' | 'sand' | 'sky' | 'ink';
}

export function generateAlbumPhotoSvg(options: AlbumPhotoSvgOptions): string {
  const {
    title,
    caption,
    year,
    location,
    index,
    variant = 'sand',
  } = options;

  const width = 800;
  const height = 960; // Classical portrait polaroid ratio
  const p = PALETTES[variant] || PALETTES.sand;
  const safeTitle = escapeXml(title);
  const safeCaption = escapeXml(caption);
  const safeYear = escapeXml(year);
  const safeLocation = escapeXml(location);

  // Decorative generative graphic themes for each photo index
  const patternSeed = index % 5;
  let artGraphic = '';

  if (patternSeed === 0) {
    // Architectural desert lines & geometric arches
    artGraphic = `
      <g transform="translate(60, 60)" opacity="0.9">
        <path d="M 100 480 L 100 240 Q 340 80, 580 240 L 580 480 Z" fill="rgba(0,0,0,0.25)" stroke="${p.accent}" stroke-width="2"/>
        <path d="M 180 480 L 180 280 Q 340 160, 500 280 L 500 480 Z" fill="rgba(0,0,0,0.3)" stroke="${p.line}" stroke-width="1.5"/>
        <circle cx="340" cy="180" r="40" fill="${p.accentGlow}"/>
        <line x1="100" y1="480" x2="580" y2="480" stroke="${p.line}" stroke-width="2"/>
        <line x1="340" y1="180" x2="340" y2="80" stroke="${p.accent}" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="340" y1="180" x2="420" y2="120" stroke="${p.accent}" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="340" y1="180" x2="260" y2="120" stroke="${p.accent}" stroke-width="1.5" stroke-dasharray="4 4"/>
      </g>
    `;
  } else if (patternSeed === 1) {
    // Hardware, silicon & circuit traces
    artGraphic = `
      <g transform="translate(60, 60)" opacity="0.88">
        <rect x="180" y="160" width="320" height="280" rx="16" fill="rgba(0,0,0,0.4)" stroke="${p.accent}" stroke-width="2.5"/>
        <rect x="220" y="200" width="240" height="200" rx="8" fill="rgba(0,0,0,0.5)" stroke="${p.line}" stroke-width="1.5"/>
        <circle cx="340" cy="300" r="32" fill="${p.accentGlow}" stroke="${p.accent}" stroke-width="2"/>
        <path d="M 80 200 H 180 M 80 250 H 180 M 80 300 H 180 M 80 350 H 180" stroke="${p.line}" stroke-width="2"/>
        <path d="M 500 200 H 600 M 500 250 H 600 M 500 300 H 600 M 500 350 H 600" stroke="${p.line}" stroke-width="2"/>
        <circle cx="80" cy="200" r="4" fill="${p.accent}"/>
        <circle cx="600" cy="350" r="4" fill="${p.accent}"/>
      </g>
    `;
  } else if (patternSeed === 2) {
    // Topographic contours & dune landscape
    artGraphic = `
      <g transform="translate(60, 60)" opacity="0.85">
        <path d="M 60 480 Q 200 320, 340 380 T 620 300 L 620 480 Z" fill="${p.bg2}" stroke="${p.accent}" stroke-width="2"/>
        <path d="M 60 480 Q 240 240, 420 310 T 620 220 L 620 480 Z" fill="rgba(0,0,0,0.3)" stroke="${p.line}" stroke-width="1.5"/>
        <path d="M 60 480 Q 280 180, 480 230 T 620 160 L 620 480 Z" fill="rgba(0,0,0,0.2)" stroke="${p.line}" stroke-width="1"/>
        <circle cx="480" cy="140" r="50" fill="${p.accentGlow}"/>
      </g>
    `;
  } else if (patternSeed === 3) {
    // Creative coding / generative lattice
    artGraphic = `
      <g transform="translate(60, 60)" opacity="0.9">
        <circle cx="340" cy="280" r="160" fill="none" stroke="${p.line}" stroke-width="1.5"/>
        <circle cx="340" cy="280" r="110" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="6 6"/>
        <circle cx="340" cy="280" r="60" fill="${p.accentGlow}" stroke="${p.line}" stroke-width="1.5"/>
        <line x1="140" y1="280" x2="540" y2="280" stroke="${p.line}" stroke-width="1"/>
        <line x1="340" y1="80" x2="340" y2="480" stroke="${p.line}" stroke-width="1"/>
        <polygon points="340,160 440,340 240,340" fill="none" stroke="${p.text}" stroke-width="1.5"/>
      </g>
    `;
  } else {
    // Workspace / studio setup
    artGraphic = `
      <g transform="translate(60, 60)" opacity="0.88">
        <rect x="140" y="160" width="400" height="240" rx="12" fill="rgba(0,0,0,0.4)" stroke="${p.line}" stroke-width="2"/>
        <rect x="170" y="190" width="340" height="180" rx="6" fill="${p.bg1}" stroke="${p.accentGlow}" stroke-width="1"/>
        <line x1="340" y1="400" x2="340" y2="460" stroke="${p.accent}" stroke-width="6"/>
        <rect x="260" y="460" width="160" height="14" rx="4" fill="${p.line}"/>
        <circle cx="200" cy="220" r="5" fill="${p.accent}"/>
        <circle cx="220" cy="220" r="5" fill="${p.line}"/>
      </g>
    `;
  }

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="photoBg_${index}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bg1}" />
      <stop offset="100%" stop-color="${p.bg2}" />
    </linearGradient>
  </defs>

  <!-- Polaroid Frame Paper -->
  <rect width="100%" height="100%" fill="#f7f4ee" rx="18"/>
  <rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="12" fill="none" stroke="rgba(0,0,0,0.06)" stroke-width="1.5"/>

  <!-- Photo Area -->
  <g transform="translate(36, 36)">
    <rect width="${width - 72}" height="640" rx="10" fill="url(#photoBg_${index})"/>
    <rect width="${width - 72}" height="640" rx="10" fill="none" stroke="${p.line}" stroke-width="1.5"/>

    <!-- Ambient glow -->
    <circle cx="${width - 200}" cy="160" r="180" fill="${p.accentGlow}" filter="blur(40px)"/>
    <circle cx="160" cy="460" r="160" fill="${p.accentGlow}" filter="blur(40px)"/>

    ${artGraphic}

    <!-- Photo Year & Badge -->
    <g transform="translate(24, 28)">
      <rect x="0" y="0" width="76" height="26" rx="13" fill="rgba(0,0,0,0.6)" stroke="${p.line}" stroke-width="1"/>
      <text x="38" y="17" font-family="'Geist Mono', monospace, sans-serif" font-size="11" font-weight="600" fill="${p.text}" text-anchor="middle">${safeYear}</text>
    </g>

    <!-- Location Badge -->
    <g transform="translate(${width - 240}, 28)">
      <rect x="0" y="0" width="144" height="26" rx="13" fill="rgba(0,0,0,0.6)" stroke="${p.accent}" stroke-width="1"/>
      <text x="72" y="17" font-family="'Geist Mono', monospace, sans-serif" font-size="10" font-weight="500" fill="${p.subtext}" text-anchor="middle">📍 ${safeLocation}</text>
    </g>
  </g>

  <!-- Polaroid Bottom Caption Area -->
  <g transform="translate(48, 725)">
    <text x="0" y="32" font-family="'Geist Sans', -apple-system, sans-serif" font-size="28" font-weight="700" fill="#16130f" letter-spacing="-0.4">${safeTitle}</text>
    <text x="0" y="66" font-family="'Geist Sans', -apple-system, sans-serif" font-size="15" font-weight="400" fill="#5c5346" letter-spacing="-0.1">${safeCaption}</text>
    <text x="${width - 96}" y="112" font-family="'Geist Mono', monospace, sans-serif" font-size="11" font-weight="500" fill="#a39682" text-anchor="end">MEMOIR #${String(index).padStart(2, '0')}</text>
  </g>
</svg>
`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateVideoPosterSvg(): string {
  const width = 1200;
  const height = 675; // 16:9

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="tvGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#14110e" />
      <stop offset="100%" stop-color="#241a14" />
    </linearGradient>
    <pattern id="scanlines" width="100" height="4" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="100" y2="0" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
    </pattern>
  </defs>

  <rect width="100%" height="100%" fill="url(#tvGrad)"/>
  <rect width="100%" height="100%" fill="url(#scanlines)"/>

  <!-- Vintage CRT Frame / Glow -->
  <circle cx="600" cy="337" r="260" fill="rgba(196, 98, 58, 0.25)" filter="blur(60px)"/>

  <!-- Play Circle & Triangle -->
  <g transform="translate(600, 290)">
    <circle cx="0" cy="0" r="54" fill="rgba(244, 239, 230, 0.12)" stroke="#c4623a" stroke-width="2.5"/>
    <polygon points="-12,-20 22,0 -12,20" fill="#f4efe6"/>
  </g>

  <!-- Labels -->
  <text x="600" y="390" font-family="'Geist Sans', -apple-system, sans-serif" font-size="28" font-weight="700" fill="#f4efe6" text-anchor="middle" letter-spacing="-0.3">Why Work With Me</text>
  <text x="600" y="425" font-family="'Geist Mono', monospace, sans-serif" font-size="14" fill="#e8d9bf" text-anchor="middle" opacity="0.85">A Quick Overview of Principles, Reliability &amp; Craft</text>
  <text x="600" y="460" font-family="'Geist Mono', monospace, sans-serif" font-size="11" fill="#c4623a" text-anchor="middle" letter-spacing="1.5">RETRO TV CHANNEL 04 · 1080P HD</text>
</svg>
`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

