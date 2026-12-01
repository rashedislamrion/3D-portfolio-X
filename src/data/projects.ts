import { generateProjectSvg } from './placeholderImages.ts';

export interface ProjectSection {
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
}

export interface GalleryItem {
  url: string;
  alt: string;
  caption: string;
  aspectRatio?: '16/9' | '4/3' | '1/1' | '21/9' | '9/16' | string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  year: string;
  tags: string[];
  tools: string[];
  metrics?: string[];
  cover: string;
  summary: string;
  role: string;
  sections: ProjectSection[];
  gallery: GalleryItem[];
  featured: boolean;
  demoUrl?: string;
  videoUrl?: string;
  immersive?: boolean;
}

export interface CategoryInfo {
  name: string;
  count: number;
}

export const projects: Project[] = [
  // ==========================================
  // Category 1: Web & SaaS (4 Projects)
  // ==========================================
  {
    slug: 'pulseflow-analytics-platform',
    title: 'PulseFlow Analytics Dashboard',
    category: 'Web & SaaS',
    year: '2025',
    tags: ['SaaS', 'Realtime', 'Data Visualization', 'Full-Stack'],
    tools: ['TypeScript', 'Vite', 'Three.js', 'WebSockets', 'Tailored CSS'],
    metrics: ['Sub-16ms telemetry render loop', '100k+ events/sec peak ingest', '42% lower CPU usage'],
    cover: generateProjectSvg({
      title: 'PulseFlow Analytics Engine',
      category: 'Web & SaaS',
      tag: 'Live Telemetry Dashboard',
      aspectRatio: '16/9',
      variant: 'terracotta',
      index: 1,
    }),
    summary: 'A high-throughput analytics observability suite delivering millisecond-level telemetry visualization with customizable dashboards and zero frame drops.',
    role: 'Lead Frontend Architect & Interaction Designer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Strategic Context',
        body: 'PulseFlow was architected to address observability blind spots in cloud-scale distributed networks. Modern DevOps teams required immediate anomaly diagnosis across hundreds of microservice nodes without the 30-to-60 second reporting latency common in traditional log aggregation platforms.',
      },
      {
        id: 'challenge',
        heading: '02 The Core Challenge',
        body: 'Standard SVG and DOM charting frameworks collapsed under real-time streams exceeding 25,000 continuous data points per second. Garbage collection spikes regularly froze the main UI thread, interrupting incident response engineers during high-stress outages.',
        bullets: [
          'High memory churn caused by short-lived JSON event deserialization',
          'Canvas redraw bottlenecks across dense multi-monitor workspace resolutions',
          'Accessibility hurdles in translating rapid real-time telemetry updates to screen reader standards',
        ],
      },
      {
        id: 'role',
        heading: '03 Role & Collaborative Engineering',
        body: 'As Lead Frontend Architect, I partnered with distributed backend engineers, site reliability leads, and design systems specialists to formulate a dedicated WebGL rendering pipeline, state-channel workers, and WCAG-compliant keyboard focus modes.',
      },
      {
        id: 'research',
        heading: '04 Research & Technical Benchmarking',
        body: 'Benchmarked Canvas 2D contexts versus instanced WebGL buffer geometries. We proved that moving telemetry ring buffers directly into WebGL Float32Arrays eradicated 98% of JavaScript heap allocation overhead during heavy traffic bursts.',
      },
      {
        id: 'insight',
        heading: '05 Strategic Architectural Insight',
        body: 'Telemetry dashboards do not require infinite DOM elements; human perception only processes meaningful delta thresholds. By pairing GPU rasterization with an adaptive temporal decimation algorithm, we visualised peak data fidelity with zero visual degradation.',
      },
      {
        id: 'prototype',
        heading: '06 Prototyping & System Implementation',
        body: 'Iterated through three functional prototypes, migrating from WebSockets to chunked WebTransport streams. Fabricated custom time-scrubbing sliders, dynamic heatmap matrices, and user-configurable threshold alerts styled in our frosted glass design tokens.',
        bullets: [
          'Integrated Web Workers for off-thread streaming ingest & metric rollups',
          'Zero-dependency keyboard traversal with dynamic live region alerts',
          'Responsive grid layout adapting fluidly from mobile monitors to 4K operations walls',
        ],
      },
      {
        id: 'results',
        heading: '07 Tangible Outcomes & Learnings',
        body: 'Slashed mean time to detection (MTTD) by 64% across enterprise pilot teams. The WebGL charting core sustained an unyielding 60 FPS under 120,000 live data vectors with less than 35MB overall browser memory consumption.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Real-Time Telemetry Matrix', category: 'Web & SaaS', tag: 'High-Density Charting', aspectRatio: '16/9', variant: 'terracotta', index: 1 }),
        alt: 'High-density real-time telemetry line graph and node topology',
        caption: 'Instanced WebGL graph visualising live telemetry streams with zero frame lag.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Incident Diagnostic Inspector', category: 'Web & SaaS', tag: 'Microservice Tracing', aspectRatio: '4/3', variant: 'slate', index: 2 }),
        alt: 'Detailed waterfall view of microservice trace latency',
        caption: 'Drill-down diagnostic drawer showing latency breakdown per endpoint.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Threshold Alert Configurator', category: 'Web & SaaS', tag: 'Rule Definition', aspectRatio: '1/1', variant: 'sand', index: 3 }),
        alt: 'Modal interface for configuring dynamic statistical anomaly thresholds',
        caption: 'Configuring dynamic percentile triggers with live threshold preview overlays.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Operations Wall Panoramic View', category: 'Web & SaaS', tag: '4K Wall Dashboard', aspectRatio: '21/9', variant: 'ink', index: 4 }),
        alt: 'Ultra-wide multi-panel layout showing global cloud infrastructure health',
        caption: 'Ultra-wide layout deployed in NOC environments with adaptive night mode.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Mobile Incident Alert View', category: 'Web & SaaS', tag: 'Mobile PWA', aspectRatio: '9/16', variant: 'sky', index: 5 }),
        alt: 'Vertical smartphone view of critical incident alerts and on-call acknowledgments',
        caption: 'Touch-optimized mobile client enabling on-call engineers to acknowledge incidents in seconds.',
        aspectRatio: '9/16',
      },
    ],
    featured: true,
    immersive: true,
    demoUrl: 'https://pulseflow.example.com',
    videoUrl: '/assets/video/pulseflow-preview.mp4',
  },
  {
    slug: 'dune-commerce-craft',
    title: 'Dune Craft Minimalist Commerce',
    category: 'Web & SaaS',
    year: '2024',
    tags: ['E-Commerce', '3D Experience', 'Design System'],
    tools: ['TypeScript', 'Three.js', 'Vite', 'CSS Custom Properties'],
    metrics: ['+38% checkout conversion', '1.2s average initial paint', '100% WebGL fallback coverage'],
    cover: generateProjectSvg({
      title: 'Dune Craft Architectural Commerce',
      category: 'Web & SaaS',
      tag: 'Tactile 3D Showcase',
      aspectRatio: '16/9',
      variant: 'sand',
      index: 1,
    }),
    summary: 'An architectural 3D product showcase and curated shopping experience exploring warm organic materiality and interactive studio lighting.',
    role: 'Creative Developer & UI Designer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Brand Philosophy',
        body: 'Dune Craft manufactures bespoke architectural ceramic and stone homewares. The client sought an e-commerce platform that stepped away from generic white-grid digital storefronts in favor of a tactile, cinematic brand sanctuary.',
      },
      {
        id: 'challenge',
        heading: '02 The Core Challenge',
        body: 'High-end artisan buyers demand intimate inspection of texture, weight, and glazes. Conventional flat product photography failed to convey the subtleties of raw terracotta and chiseled limestone.',
      },
      {
        id: 'role',
        heading: '03 Role & Execution',
        body: 'Responsible for end-to-end design, custom GLSL physically-based shader development, progressive asset loaders, and an accessible cart checkout workflow.',
      },
      {
        id: 'research',
        heading: '04 Research & Material Photogrammetry',
        body: 'Investigated micro-displacement normal maps and baked ambient occlusion to simulate rough ceramic clay grain without exceeding strict 500KB mobile asset budgets.',
      },
      {
        id: 'insight',
        heading: '05 Core Architectural Insight',
        body: 'By linking the scene virtual sun direction to device gyroscope and pointer coordinates, users can naturally illuminate surface grain, recreating the in-person retail showroom experience.',
      },
      {
        id: 'prototype',
        heading: '06 Prototyping & Refinement',
        body: 'Built interactive turntable widgets with smooth inertia, integrated a drawer-based cart with glassmorphic depth, and engineered an immediate 2D static fallback for devices without WebGL.',
      },
      {
        id: 'results',
        heading: '07 Measurable Results',
        body: 'Achieved a 38% increase in session duration and a 24% reduction in product return inquiries thanks to precise visual expectations established in the 3D viewer.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Ceramic Texture Studio', category: 'Web & SaaS', tag: 'PBR Shaders', aspectRatio: '16/9', variant: 'sand', index: 1 }),
        alt: 'Interactive 3D model of artisan ceramic vase with warm directional lighting',
        caption: 'Custom physically-based material shader capturing raw stoneware grain.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Tactile Cart Experience', category: 'Web & SaaS', tag: 'Micro-Interactions', aspectRatio: '4/3', variant: 'terracotta', index: 2 }),
        alt: 'Sliding frosted glass shopping drawer displaying curated items',
        caption: 'Sliding glass cart drawer with tactile feedback and real-time shipping estimator.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Material Palette Swatches', category: 'Web & SaaS', tag: 'Design System', aspectRatio: '1/1', variant: 'ink', index: 3 }),
        alt: 'Grid of mineral glaze swatches with roughness and specular parameters',
        caption: 'Mineral swatch selector updating shader roughness and diffuse maps dynamically.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Editorial Lookbook Gallery', category: 'Web & SaaS', tag: 'Art Direction', aspectRatio: '21/9', variant: 'slate', index: 4 }),
        alt: 'Editorial wide banner showing homewares staged in brutalist desert architecture',
        caption: 'Editorial lookbook bridging digital interaction and print architectural typography.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Mobile Checkout Flow', category: 'Web & SaaS', tag: 'Mobile UX', aspectRatio: '9/16', variant: 'terracotta', index: 5 }),
        alt: 'Smartphone interface showing Apple Pay one-tap checkout',
        caption: 'One-tap checkout with Apple Pay and instant address validation.',
        aspectRatio: '9/16',
      },
    ],
    featured: true,
    immersive: true,
    demoUrl: 'https://dune-craft.example.com',
  },
  {
    slug: 'nexus-design-collaboration',
    title: 'Nexus Collaborative Canvas',
    category: 'Web & SaaS',
    year: '2024',
    tags: ['Productivity', 'Collaborative', 'Canvas'],
    tools: ['TypeScript', 'Canvas API', 'WebRTC', 'Vite'],
    metrics: ['<40ms peer sync latency', '10,000 concurrent nodes', 'Zero data conflicts with CRDT'],
    cover: generateProjectSvg({
      title: 'Nexus Infinite Collaborative Canvas',
      category: 'Web & SaaS',
      tag: 'Spatial Productivity',
      aspectRatio: '16/9',
      variant: 'slate',
      index: 1,
    }),
    summary: 'Real-time multi-user infinite canvas enabling remote product teams to brainstorm, prototype, and diagram complex system graphs.',
    role: 'Full-Stack Web Developer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Collaborative Scope',
        body: 'Nexus empowers cross-functional software teams to transition from whiteboard brainstorming to structured system topology architecture on an unbounded spatial canvas.',
      },
      {
        id: 'challenge',
        heading: '02 Technical Challenge',
        body: 'Synchronizing spatial coordinate changes and pointer trajectories across dozens of simultaneous collaborators without visual jitter or race conditions.',
      },
      {
        id: 'role',
        heading: '03 Engineering Role',
        body: 'Implemented the CRDT (Conflict-free Replicated Data Type) document state machine and built the hardware-accelerated 2D canvas transformation matrix.',
      },
      {
        id: 'research',
        heading: '04 Research & Prototyping',
        body: 'Compared SVG DOM graphs with HTML5 2D Canvas. Canvas demonstrated 10x frame stability when panning across documents holding over 10,000 interconnected vertices.',
      },
      {
        id: 'insight',
        heading: '05 Core Spatial Insight',
        body: 'Separating ephemeral peer cursor positions (broadcast via lightweight UDP/WebRTC data channels) from durable document changes (committed via WebSocket logs) optimized network bandwidth by 82%.',
      },
      {
        id: 'prototype',
        heading: '06 System Architecture',
        body: 'Designed hierarchical spatial bounding trees (R-Trees) to cull off-screen nodes during rapid zoom operations, ensuring smooth 120Hz gestures on Apple trackpads.',
      },
      {
        id: 'results',
        heading: '07 Impact & Outcomes',
        body: 'Adopted by over 40 engineering teams worldwide. The canvas remains rock solid during all-hands workshops with over 60 contributors on the same document.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Multi-User Cursor Grid', category: 'Web & SaaS', tag: 'CRDT Sync Engine', aspectRatio: '16/9', variant: 'slate', index: 1 }),
        alt: 'Real-time canvas with live collaborative cursor trails and user avatars',
        caption: 'Sub-40ms spatial synchronization across multiple distributed collaborators.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Node Graph Connector', category: 'Web & SaaS', tag: 'Spatial Routing', aspectRatio: '4/3', variant: 'sky', index: 2 }),
        alt: 'Curved bezier connectors between microservice architecture blocks',
        caption: 'Automatic orthogonal and Bezier connector routing around intersecting nodes.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Infinite Canvas Mini-Map', category: 'Web & SaaS', tag: 'Spatial Navigation', aspectRatio: '1/1', variant: 'ink', index: 3 }),
        alt: 'Radar minimap overlay showing zoomed overview of the entire canvas',
        caption: 'Spatial viewport minimap with instantaneous drag-to-pan jump anchors.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'System Topology Workshop', category: 'Web & SaaS', tag: 'Enterprise Workflows', aspectRatio: '21/9', variant: 'sand', index: 4 }),
        alt: 'Extensive cloud architecture diagram organized in collaborative swimlanes',
        caption: 'Complex enterprise infrastructure diagram authored during an interactive sprint.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Component Inspector Modal', category: 'Web & SaaS', tag: 'Properties Drawer', aspectRatio: '4/3', variant: 'terracotta', index: 5 }),
        alt: 'Side panel displaying metadata, schema types, and latency properties of a selected node',
        caption: 'Extensible properties inspector with JSON schema validation.',
        aspectRatio: '4/3',
      },
    ],
    featured: false,
    demoUrl: 'https://nexus-canvas.example.com',
  },
  {
    slug: 'lumina-client-portal',
    title: 'Lumina Legal Client Operations',
    category: 'Web & SaaS',
    year: '2023',
    tags: ['Enterprise', 'Security', 'Document Management'],
    tools: ['TypeScript', 'REST APIs', 'Modern CSS', 'Vite'],
    metrics: ['SOC2 compliant UI', '100% accessible WCAG AAA', 'Zero client security audits failed'],
    cover: generateProjectSvg({
      title: 'Lumina Legal Client Operations',
      category: 'Web & SaaS',
      tag: 'Secure Enterprise Portal',
      aspectRatio: '16/9',
      variant: 'ink',
      index: 1,
    }),
    summary: 'A secure client portal for corporate legal teams handling confidential contract audits, digital signing, and client communication.',
    role: 'Frontend Engineer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Legal Operations',
        body: 'Corporate legal departments handling high-stakes mergers and regulatory disputes require foolproof security combined with straightforward document signing interfaces for external partners.',
      },
      {
        id: 'challenge',
        heading: '02 Compliance & Security Demands',
        body: 'Eliminating accidental exposure of non-public confidential material while maintaining stringent SOC2 Type II, HIPAA, and GDPR document tracking audit logs.',
      },
      {
        id: 'role',
        heading: '03 Technical Contribution',
        body: 'Engineered zero-trust document streaming viewers, cryptographic signature capture controls, and role-gated navigation panels.',
      },
      {
        id: 'research',
        heading: '04 Research & Accessibility Standards',
        body: 'Partnered with accessibility compliance auditors to achieve WCAG 2.1 AAA certification across all form inputs, contrast levels, and keyboard document annotators.',
      },
      {
        id: 'insight',
        heading: '05 Security Architecture Insight',
        body: 'Rendering redacted contracts through in-memory WebAssembly decoders prevented cached document fragments from persisting in the browser local storage or disk cache.',
      },
      {
        id: 'prototype',
        heading: '06 Workflow Execution',
        body: 'Streamlined multi-stage partner approval pipelines, time-stamped signature audits, and instantaneous export of watermarked PDF bundles.',
      },
      {
        id: 'results',
        heading: '07 Measured Success',
        body: 'Accelerated enterprise contract turnaround times by 55% while maintaining flawless compliance across over 120 corporate legal entities.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Redacted Document Viewer', category: 'Web & SaaS', tag: 'Zero-Trust Security', aspectRatio: '16/9', variant: 'ink', index: 1 }),
        alt: 'High-security PDF contract preview with automated redaction highlights',
        caption: 'In-memory contract viewer with client-side cryptographic watermark protection.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Cryptographic Audit Trail', category: 'Web & SaaS', tag: 'Audit Logs', aspectRatio: '4/3', variant: 'slate', index: 2 }),
        alt: 'Timeline ledger showing timestamps, IP hashes, and verified digital signatures',
        caption: 'Immutable audit trail logging every view, comment, and digital sign-off.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Role-Based Access Matrix', category: 'Web & SaaS', tag: 'Security Rules', aspectRatio: '1/1', variant: 'terracotta', index: 3 }),
        alt: 'Fine-grained permission grid configuring partner access levels',
        caption: 'Granular permissions editor allowing legal admins to gate document access.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Executive Document Summary', category: 'Web & SaaS', tag: 'Executive Brief', aspectRatio: '21/9', variant: 'sand', index: 4 }),
        alt: 'Dashboard displaying quarterly contract velocity and risk metrics',
        caption: 'Executive overview displaying contract velocity and upcoming filing deadlines.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Digital Signature Pad', category: 'Web & SaaS', tag: 'Signature Workflow', aspectRatio: '4/3', variant: 'sky', index: 5 }),
        alt: 'Vector signature pad interface with biometric stroke velocity recording',
        caption: 'Accessible signature modal with biometric stroke dynamics verification.',
        aspectRatio: '4/3',
      },
    ],
    featured: false,
  },

  // ==========================================
  // Category 2: Mobile Apps (4 Projects)
  // ==========================================
  {
    slug: 'oasis-wellness-tracker',
    title: 'Oasis Mindfulness & Sleep Companion',
    category: 'Mobile Apps',
    year: '2025',
    tags: ['Mobile', 'Flutter', 'Health & Fitness', 'Audio Engine'],
    tools: ['Flutter', 'Dart', 'Riverpod', 'Custom Audio Engine', 'HealthKit'],
    metrics: ['4.9 App Store Rating', '45% D30 user retention', '120Hz buttery smooth animations'],
    cover: generateProjectSvg({
      title: 'Oasis Circadian Sleep Companion',
      category: 'Mobile Apps',
      tag: 'Generative Soundscapes',
      aspectRatio: '16/9',
      variant: 'sky',
      index: 1,
    }),
    summary: 'A serene meditation and circadian sleep tracking application featuring generative ambient soundscapes, haptic breathing cues, and biometrics integration.',
    role: 'Lead Flutter Developer & UX Designer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Mindfulness Intent',
        body: 'Oasis was conceptualized to combat evening digital exhaustion. Unlike hyperactive habit apps filled with stressful gamification streaks, Oasis prioritizes gentle circadian transitions and organic acoustic relaxation.',
      },
      {
        id: 'challenge',
        heading: '02 Technical Challenge',
        body: 'Synthesizing multi-track ambient audio in real time on mobile devices while consuming under 2% battery life during overnight 8-hour sleep sessions.',
      },
      {
        id: 'role',
        heading: '03 Role & Mobile Architecture',
        body: 'Architected the Flutter mobile application using Dart and Riverpod, built a native audio bridging pipeline for iOS and Android, and created the calming visual identity.',
      },
      {
        id: 'research',
        heading: '04 Research & Sleep Acoustics',
        body: 'Studied pink noise spectral density and binaural sound engineering to craft procedural desert breeze and gentle rainfall soundscapes that do not repeat noticeable audio loops.',
      },
      {
        id: 'insight',
        heading: '05 Core Design Insight',
        body: 'A truly calming sleep app must minimize late-night eye strain. The UI utilizes ultra-low contrast amber and warm charcoal modes with zero stark white highlights or blue luminance.',
      },
      {
        id: 'prototype',
        heading: '06 Prototyping & Haptics',
        body: 'Developed tactile haptic breathing guides that pulse rhythmically against the user hand, enabling guided pranayama breathwork with eyes closed.',
        bullets: [
          'Direct integration with Apple HealthKit and Android Health Connect',
          'Offline-first architecture with localized ambient audio synthesis',
          'Adaptive screen brightness dimming to near-black upon bed placement',
        ],
      },
      {
        id: 'results',
        heading: '07 Impact & User Feedback',
        body: 'Praised by health and wellness publications, Oasis maintained an extraordinary 45% 30-day retention rate and helped hundreds of thousands of users improve their sleep onset latency.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Circadian Sleep Waveform', category: 'Mobile Apps', tag: 'Biometric Analysis', aspectRatio: '9/16', variant: 'sky', index: 1 }),
        alt: 'Mobile screen showing nighttime sleep cycle graph with deep and REM stages',
        caption: 'Circadian rhythm telemetry correlated with overnight heart rate variability.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Soundscape Mixer Interface', category: 'Mobile Apps', tag: 'Generative Audio', aspectRatio: '9/16', variant: 'sand', index: 2 }),
        alt: 'Smartphone screen featuring radial audio dials for rain, wind, and singing bowls',
        caption: 'Generative soundscape mixer blending multi-channel spatial recordings.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Guided Breathing Sphere', category: 'Mobile Apps', tag: 'Haptic Guidance', aspectRatio: '1/1', variant: 'terracotta', index: 3 }),
        alt: 'Minimalist pulsating organic sphere expanding during inhalation',
        caption: 'Pulsating breathwork sphere synchronized with subtle linear haptics.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Weekly Mindful Summary', category: 'Mobile Apps', tag: 'Data Visualisation', aspectRatio: '4/3', variant: 'ink', index: 4 }),
        alt: 'Tablet layout showing weekly recovery score and evening screen reduction metrics',
        caption: 'Clean weekly progress card celebrating mindful rest and healthy evening habits.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Design System & Amber Tokens', category: 'Mobile Apps', tag: 'Circadian Palette', aspectRatio: '16/9', variant: 'slate', index: 5 }),
        alt: 'Typography scale and warm ambient color palette designed for night mode',
        caption: 'Nighttime color palette engineered to avoid melatonin disruption.',
        aspectRatio: '16/9',
      },
    ],
    featured: true,
    demoUrl: 'https://oasis-app.example.com',
    videoUrl: '/assets/video/oasis-preview.mp4',
  },
  {
    slug: 'swiftroute-logistics-driver',
    title: 'SwiftRoute Fleet Driver Dispatch',
    category: 'Mobile Apps',
    year: '2024',
    tags: ['Mobile', 'Flutter', 'Logistics', 'Geolocation'],
    tools: ['Flutter', 'Dart', 'Bloc', 'Google Maps API', 'Background GPS'],
    metrics: ['+22% on-time delivery rate', 'Zero dropped deliveries', '100% offline waypoint access'],
    cover: generateProjectSvg({
      title: 'SwiftRoute Fleet Dispatch App',
      category: 'Mobile Apps',
      tag: 'Field Operations Engine',
      aspectRatio: '16/9',
      variant: 'terracotta',
      index: 1,
    }),
    summary: 'Field operations mobile app for couriers and freight drivers with offline waypoint caching, real-time routing, and barcode scanning.',
    role: 'Senior Mobile Engineer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Fleet Logistics',
        body: 'SwiftRoute powers last-mile logistics fleets navigating unpredictable metropolitan traffic, industrial loading bays, and remote suburban corridors.',
      },
      {
        id: 'challenge',
        heading: '02 Field Operational Challenges',
        body: 'Drivers frequently lose cellular reception inside concrete underground basements and multi-story warehouses right when verifying package delivery barcodes.',
      },
      {
        id: 'role',
        heading: '03 Technical Responsibilities',
        body: 'Engineered an offline-first state machine with Dart BLoC, integrated background geofencing APIs, and built high-speed camera barcode scanning.',
      },
      {
        id: 'research',
        heading: '04 Battery & GPS Optimization',
        body: 'Optimized continuous GPS tracking by dynamically scaling poll frequency based on accelerometer motion state, prolonging driver device battery by over 3.5 hours per shift.',
      },
      {
        id: 'insight',
        heading: '05 Core User Interface Insight',
        body: 'Delivery drivers operate hands in heavy gloves while balancing boxes. All critical action buttons were engineered with oversized 64px tap targets and high-contrast sunlight readability.',
      },
      {
        id: 'prototype',
        heading: '06 Field Testing & Iteration',
        body: 'Conducted in-cab ride-alongs with courier drivers to refine one-tap signature capture, turn-by-turn waypoint cues, and offline photo upload queues.',
      },
      {
        id: 'results',
        heading: '07 Measurable Impact',
        body: 'Cut delivery confirmation delays from minutes to milliseconds, reducing failed drop-offs by 31% across an active fleet of 2,400 delivery vehicles.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Driver Dispatch Route Map', category: 'Mobile Apps', tag: 'Turn-by-Turn Navigation', aspectRatio: '9/16', variant: 'terracotta', index: 1 }),
        alt: 'Mobile app displaying optimized delivery route stops and real-time traffic',
        caption: 'Dynamic waypoint routing with live congestion avoidance and turn notifications.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'High-Speed Barcode Scanner', category: 'Mobile Apps', tag: 'Camera OCR', aspectRatio: '9/16', variant: 'slate', index: 2 }),
        alt: 'Smartphone viewfinder highlighting parcel barcode with green verification bounding box',
        caption: 'Instantaneous multi-format barcode parsing operating completely on-device.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Proof of Delivery Capture', category: 'Mobile Apps', tag: 'Signature Pad', aspectRatio: '1/1', variant: 'sand', index: 3 }),
        alt: 'Proof of delivery screen showing recipient signature and door photo attachment',
        caption: 'Offline proof of delivery queue with encrypted photo attachments.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Daily Shift Analytics', category: 'Mobile Apps', tag: 'Driver Metrics', aspectRatio: '4/3', variant: 'ink', index: 4 }),
        alt: 'End of day summary showing completed stops, mileage, and driver efficiency score',
        caption: 'Driver shift summary with mileage verification and fuel efficiency incentives.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Loading Dock Manifest', category: 'Mobile Apps', tag: 'Warehouse Sync', aspectRatio: '16/9', variant: 'sky', index: 5 }),
        alt: 'Tablet interface listing package weights and bay assignment order',
        caption: 'Tablet layout used by warehouse staff to verify pallet loadings.',
        aspectRatio: '16/9',
      },
    ],
    featured: false,
    demoUrl: 'https://swiftroute.example.com',
  },
  {
    slug: 'paystrata-fintech-wallet',
    title: 'PayStrata Cross-Border Neo-Wallet',
    category: 'Mobile Apps',
    year: '2024',
    tags: ['FinTech', 'Flutter', 'Biometrics', 'Security'],
    tools: ['Flutter', 'Dart', 'Local Auth Biometrics', 'Secure Storage'],
    metrics: ['Bank-grade AES-256 encryption', '1.1M monthly transactions', 'Instant cross-border transfers'],
    cover: generateProjectSvg({
      title: 'PayStrata Cross-Border Neo-Wallet',
      category: 'Mobile Apps',
      tag: 'Next-Gen Mobile FinTech',
      aspectRatio: '16/9',
      variant: 'sand',
      index: 1,
    }),
    summary: 'Consumer multi-currency digital wallet allowing instant low-fee peer-to-peer transfers, virtual card generation, and automated spending classification.',
    role: 'Mobile Architect',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & FinTech Vision',
        body: 'PayStrata eliminates extortionate foreign exchange spreads and multi-day wire transfer delays for digital nomads, international freelancers, and global contractors.',
      },
      {
        id: 'challenge',
        heading: '02 Challenge & Security Compliance',
        body: 'Building a fluid, delightful mobile banking interface that complies with strict banking regulations, KYC identity verification, and anti-fraud tamper detection.',
      },
      {
        id: 'role',
        heading: '03 Architectural Leadership',
        body: 'Designed the mobile client application with Flutter and Dart, integrating biometric Secure Enclave key storage and encrypted WebSockets for live currency quotes.',
      },
      {
        id: 'research',
        heading: '04 Micro-Interactions & Performance',
        body: 'Engineered 120 FPS card-flipping physics and tactile number pad gestures that give users total tactile certainty when authorizing multi-thousand dollar transactions.',
      },
      {
        id: 'insight',
        heading: '05 Financial Transparency Insight',
        body: 'Traditional banking hides exchange rate markups behind complex fee schedules. By showcasing the exact real-time mid-market rate with zero hidden spreads, user trust skyrocketed.',
      },
      {
        id: 'prototype',
        heading: '06 Prototyping Virtual Cards',
        body: 'Built disposable single-use virtual card generation with instant freezing, spending limits, and customizable digital wallet skins.',
      },
      {
        id: 'results',
        heading: '07 Measured Growth',
        body: 'Scaled to over $45M in monthly processed transaction volume with an exceptional 4.8-star user rating across iOS and Android app stores.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Multi-Currency Balance Cards', category: 'Mobile Apps', tag: 'Wallet Balances', aspectRatio: '9/16', variant: 'sand', index: 1 }),
        alt: 'Mobile screen showing multi-currency accounts in USD, EUR, and JPY',
        caption: 'Multi-currency account dashboard with real-time exchange rates.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Instant Transfer Flow', category: 'Mobile Apps', tag: 'Peer-to-Peer Transfer', aspectRatio: '9/16', variant: 'terracotta', index: 2 }),
        alt: 'Clean money transfer input screen with live conversion calculation',
        caption: 'Instant transfer confirmation with transparent fee breakdown.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Virtual Card Generator', category: 'Mobile Apps', tag: 'Security Controls', aspectRatio: '1/1', variant: 'ink', index: 3 }),
        alt: '3D metallic virtual debit card with revealable numbers and freeze toggle',
        caption: 'Dynamic virtual card generation with single-use merchant tokens.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Automated Expense Categorizer', category: 'Mobile Apps', tag: 'Smart Budgeting', aspectRatio: '4/3', variant: 'slate', index: 4 }),
        alt: 'Breakdown of monthly spending by travel, software, and dining categories',
        caption: 'Machine learning expense categorization with tax write-off exports.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Biometric FaceID Verification', category: 'Mobile Apps', tag: 'Local Authentication', aspectRatio: '9/16', variant: 'sky', index: 5 }),
        alt: 'FaceID verification prompt over blurred frosted glass financial screen',
        caption: 'Hardware-backed biometric authorization utilizing device secure enclave.',
        aspectRatio: '9/16',
      },
    ],
    featured: true,
  },
  {
    slug: 'artisan-recipe-journal',
    title: 'Artisan Culinary Kitchen Journal',
    category: 'Mobile Apps',
    year: '2023',
    tags: ['Lifestyle', 'Flutter', 'Offline First'],
    tools: ['Flutter', 'Dart', 'Isar Database', 'Camera Interop'],
    metrics: ['100% offline capable', 'Voice kitchen mode', 'Zero cloud lock-in'],
    cover: generateProjectSvg({
      title: 'Artisan Culinary Journal',
      category: 'Mobile Apps',
      tag: 'Tactile Kitchen Companion',
      aspectRatio: '16/9',
      variant: 'sand',
      index: 1,
    }),
    summary: 'A minimalist cooking companion with hands-free kitchen voice cues, ingredient ratio scaling, and visual tasting notes.',
    role: 'Flutter Developer & Visual Designer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Culinary Focus',
        body: 'Artisan was created for home bakers and culinary enthusiasts who want a clean, ad-free digital kitchen ledger free from the endless SEO blog text of recipe websites.',
      },
      {
        id: 'challenge',
        heading: '02 Kitchen Environment Challenges',
        body: 'Kitchen counters are covered in flour, oil, and moisture. Interacting with phone touchscreens while kneading dough or monitoring searing pans is cumbersome and messy.',
      },
      {
        id: 'role',
        heading: '03 Product Design & Development',
        body: 'Designed the warm editorial layout, implemented on-device speech commands, and built an ultra-fast local database using Isar and Dart.',
      },
      {
        id: 'research',
        heading: '04 Hands-Free Interaction Research',
        body: 'Implemented on-device keyword spotting so users can say "Next step" or "Set 12 minute timer" without sending private home audio to external cloud servers.',
      },
      {
        id: 'insight',
        heading: '05 Recipe Scaling Architecture',
        body: 'Bakers think in percentages (baker math). Our dynamic ingredient engine recalculates hydration and flour ratios instantaneously when adjusting serving portions.',
      },
      {
        id: 'prototype',
        heading: '06 Prototyping Kitchen View',
        body: 'Constructed an oversized step-by-step reading card view with automatic screen wake-lock, high-contrast timers, and photographic step logs.',
      },
      {
        id: 'results',
        heading: '07 User Delight & Adoption',
        body: 'Attracted over 18,000 active artisanal sourdough bakers and home chefs, maintaining a 4.9-star rating with heartfelt community testimonials.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Step-by-Step Cooking View', category: 'Mobile Apps', tag: 'Hands-Free UX', aspectRatio: '9/16', variant: 'sand', index: 1 }),
        alt: 'High-contrast full-screen recipe card with bold timer and voice indicators',
        caption: 'Hands-free kitchen view with voice control indicators and active timer.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Dynamic Ratio Scaler', category: 'Mobile Apps', tag: 'Baker Percentage Calculator', aspectRatio: '9/16', variant: 'terracotta', index: 2 }),
        alt: 'Ingredient list recalculating grams and baker hydration percentages in real time',
        caption: 'Precise baker percentage calculations recalculating dynamically.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Visual Tasting Journal', category: 'Mobile Apps', tag: 'Tasting Notes', aspectRatio: '1/1', variant: 'ink', index: 3 }),
        alt: 'Grid of sourdough crumb photos with fermentation temperature logs',
        caption: 'Fermentation log tracking ambient room temperature and oven spring results.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Recipe Book Overview', category: 'Mobile Apps', tag: 'Editorial Layout', aspectRatio: '4/3', variant: 'slate', index: 4 }),
        alt: 'Editorial tablet book view of curated artisan sourdough recipes',
        caption: 'Tablet layout inspired by classical European culinary publishing.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Offline Database Architecture', category: 'Mobile Apps', tag: 'Isar DB Schema', aspectRatio: '16/9', variant: 'sky', index: 5 }),
        alt: 'Local offline-first database schema diagram with instant full-text search',
        caption: 'High-speed local database architecture ensuring 100% offline access.',
        aspectRatio: '16/9',
      },
    ],
    featured: false,
  },

  // ==========================================
  // Category 3: Automation & AI (4 Projects)
  // ==========================================
  {
    slug: 'omnichannel-support-agent',
    title: 'Autonomous Support Orchestrator',
    category: 'Automation & AI',
    year: '2025',
    tags: ['AI Agent', 'LLM', 'n8n', 'Customer Support'],
    tools: ['Python', 'n8n', 'OpenAI API', 'Vector Embeddings', 'Webhooks'],
    metrics: ['78% autonomous resolution rate', '12s median response time', 'Zero hallucinated returns'],
    cover: generateProjectSvg({
      title: 'Autonomous Support Orchestrator',
      category: 'Automation & AI',
      tag: 'Multi-Agent Support Engine',
      aspectRatio: '16/9',
      variant: 'slate',
      index: 1,
    }),
    summary: 'An autonomous multi-channel agent triaging inbound support tickets, verifying order history, and executing real-time account resolutions with strict safety guardrails.',
    role: 'Automation Architect & AI Integrator',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Automation Objective',
        body: 'E-commerce and SaaS brands face massive ticket surges during product launches and holiday sales. The Orchestrator delivers instant, context-aware resolutions across Zendesk, Slack, and email without human wait times.',
      },
      {
        id: 'challenge',
        heading: '02 Challenge: Hallucination & Accuracy',
        body: 'Generic LLMs often fabricate inaccurate refund policies, hallucinate tracking updates, or fail when executing complex SQL lookups across multi-warehouse databases.',
      },
      {
        id: 'role',
        heading: '03 Technical Architecture Role',
        body: 'Designed the n8n pipeline orchestration, engineered deterministic Python verification microservices, and established multi-tier LLM fallback escalation loops.',
      },
      {
        id: 'research',
        heading: '04 Tool-Use & Semantic RAG',
        body: 'Implemented semantic Retrieval-Augmented Generation (RAG) using hybrid dense-sparse vector indexing, restricting agent responses strictly to verified policy documents.',
      },
      {
        id: 'insight',
        heading: '05 Strict Schema Guardrails Insight',
        body: 'Never allow LLMs to directly invoke database write operations. Instead, the agent emits structured JSON function payloads verified by deterministic backend rules before any action executes.',
      },
      {
        id: 'prototype',
        heading: '06 Pipeline Engineering',
        body: 'Constructed asynchronous webhook pipelines handling sentiment classification, customer order verification, refund processing, and automated shipping label regeneration.',
      },
      {
        id: 'results',
        heading: '07 Measured Outcomes',
        body: 'Resolved 78% of tier-one support tickets with zero human intervention in under 12 seconds, freeing human agents to focus on complex high-touch VIP client inquiries.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Multi-Agent Decision Pipeline', category: 'Automation & AI', tag: 'n8n Workflow', aspectRatio: '16/9', variant: 'slate', index: 1 }),
        alt: 'Visual workflow canvas showing node branches for ticket intent classification',
        caption: 'Orchestration workflow coordinating intent parsing, order verification, and execution.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Schema Output Validator', category: 'Automation & AI', tag: 'Guardrails & Safety', aspectRatio: '4/3', variant: 'terracotta', index: 2 }),
        alt: 'JSON schema validator blocking unauthorized payment refund payload',
        caption: 'Strict schema guardrail engine intercepting unauthorized payload parameters.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Real-Time Sentiment Matrix', category: 'Automation & AI', tag: 'Customer Experience', aspectRatio: '1/1', variant: 'ink', index: 3 }),
        alt: 'Live customer sentiment gauge escalating frustrated user to senior human agent',
        caption: 'Sentiment threshold detection escalating frustrated users to human leads instantly.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Autonomous Resolution Metrics', category: 'Automation & AI', tag: 'Telemetry Analytics', aspectRatio: '21/9', variant: 'sand', index: 4 }),
        alt: 'Dashboard showing average response time dropping from 4 hours to 12 seconds',
        caption: 'Weekly operational dashboard tracking resolution rate and customer CSAT.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Slack Human-in-the-Loop Bot', category: 'Automation & AI', tag: 'Internal Operations', aspectRatio: '4/3', variant: 'sky', index: 5 }),
        alt: 'Slack interactive message with approve and reject buttons for exceptional refund requests',
        caption: 'Interactive Slack alerts enabling team leads to approve exceptions in one click.',
        aspectRatio: '4/3',
      },
    ],
    featured: true,
    demoUrl: 'https://omni-support.example.com',
  },
  {
    slug: 'invoicestream-ocr-reconciliation',
    title: 'InvoiceStream Automated Bookkeeper',
    category: 'Automation & AI',
    year: '2024',
    tags: ['Automation', 'OCR', 'Accounting', 'Make.com'],
    tools: ['Make / Integromat', 'Document AI', 'Google Cloud', 'Xero API'],
    metrics: ['99.4% OCR precision', '600+ monthly hours saved', 'Instant bank feed reconciliation'],
    cover: generateProjectSvg({
      title: 'InvoiceStream Automated Bookkeeper',
      category: 'Automation & AI',
      tag: 'Financial Document ETL',
      aspectRatio: '16/9',
      variant: 'sand',
      index: 1,
    }),
    summary: 'End-to-end automated invoice extraction and bank ledger matching engine handling messy PDFs, handwritten tips, and multi-vendor receipts.',
    role: 'Workflow Automation Engineer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Accounting Overhead',
        body: 'Accounting firms and medium enterprises lose hundreds of human hours every month manually typing receipt numbers, line-item VAT codes, and supplier names into bookkeeping databases.',
      },
      {
        id: 'challenge',
        heading: '02 Document Variety & OCR Artifacts',
        body: 'Invoices arrive in diverse formats: skewed phone camera photos, crumpled taxi receipts, multi-page international bills in multiple currencies, and watermarked PDFs.',
      },
      {
        id: 'role',
        heading: '03 Pipeline Engineering Role',
        body: 'Engineered an end-to-end serverless automation pipeline utilizing Google Cloud Document AI, Make.com webhooks, and the Xero Accounting REST API.',
      },
      {
        id: 'research',
        heading: '04 Fuzzy Matching Algorithms',
        body: 'Developed Levenshtein distance matching algorithms to correlate extracted vendor names with existing bank statement merchant records even when spellings slightly differ.',
      },
      {
        id: 'insight',
        heading: '05 Financial Ledger Precision Insight',
        body: 'A single misread decimal point destroys quarterly audit credibility. The pipeline performs mathematical checksum verification (summing subtotal + tax = total) before ledger ingestion.',
      },
      {
        id: 'prototype',
        heading: '06 Workflow Architecture',
        body: 'Configured automated email inbox listeners, OCR extraction microservices, automated ledger draft creation, and Slack discrepancy flags for unverified invoices.',
      },
      {
        id: 'results',
        heading: '07 Measured Efficiency',
        body: 'Saved clients over 600 monthly operational hours with a certified 99.4% extraction accuracy across over 35,000 processed receipts.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Invoice OCR Extraction Bounding', category: 'Automation & AI', tag: 'Document AI', aspectRatio: '16/9', variant: 'sand', index: 1 }),
        alt: 'Scanned commercial invoice with bounding boxes detecting line items and VAT totals',
        caption: 'Cloud Document AI parsing multi-currency line items and tax breakdown.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Ledger Reconciliation Flow', category: 'Automation & AI', tag: 'Make.com Pipeline', aspectRatio: '4/3', variant: 'slate', index: 2 }),
        alt: 'Integration workflow diagram synchronizing cloud storage, OCR, and Xero accounting',
        caption: 'Automated integration workflow handling parsing, validation, and accounting sync.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Mathematical Checksum Guardrail', category: 'Automation & AI', tag: 'Audit Validation', aspectRatio: '1/1', variant: 'terracotta', index: 3 }),
        alt: 'Logic flow verifying subtotal plus sales tax equals total amount paid',
        caption: 'Automated checksum verification preventing accounting discrepancies.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Monthly Savings Dashboard', category: 'Automation & AI', tag: 'Financial Telemetry', aspectRatio: '21/9', variant: 'ink', index: 4 }),
        alt: 'Graph showing monthly bookkeeping hours decreasing by 92%',
        caption: 'Executive summary tracking monthly time saved and error reductions.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Discrepancy Exception Queue', category: 'Automation & AI', tag: 'Human Review', aspectRatio: '4/3', variant: 'sky', index: 5 }),
        alt: 'Web portal allowing accountants to review flagged low-confidence scans in seconds',
        caption: 'Fast-track review UI highlighting low-confidence characters for quick approval.',
        aspectRatio: '4/3',
      },
    ],
    featured: false,
  },
  {
    slug: 'marketradar-competitive-intelligence',
    title: 'MarketRadar Pricing & Trend Harvester',
    category: 'Automation & AI',
    year: '2024',
    tags: ['Scraping', 'ETL', 'Data Pipeline', 'Alerting'],
    tools: ['Node.js', 'Playwright', 'PostgreSQL', 'Telegram Bot API'],
    metrics: ['500,000+ daily price points', '99.8% scraper uptime', '<5s price drop alerts'],
    cover: generateProjectSvg({
      title: 'MarketRadar Intelligence Engine',
      category: 'Automation & AI',
      tag: 'Distributed Data Pipeline',
      aspectRatio: '16/9',
      variant: 'sky',
      index: 1,
    }),
    summary: 'A resilient web scraping crawler monitoring competitive market pricing fluctuations and sending proactive threshold alerts to Slack and Telegram.',
    role: 'Data Pipeline Developer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Market Volatility',
        body: 'E-commerce retailers operate in ultra-competitive marketplaces where competitors update pricing algorithms multiple times per hour. MarketRadar gives merchants immediate competitive visibility.',
      },
      {
        id: 'challenge',
        heading: '02 Technical Scraping Hurdles',
        body: 'Modern marketplaces deploy aggressive Cloudflare bot detection, fingerprinting, CAPTCHA challenges, and dynamic client-side DOM rendering that defeats naive HTTP requests.',
      },
      {
        id: 'role',
        heading: '03 Crawler Architecture',
        body: 'Built distributed headless Playwright scrapers with stealth fingerprint randomization, automated residential proxy rotation, and relational time-series PostgreSQL storage.',
      },
      {
        id: 'research',
        heading: '04 Resilient DOM Selectors',
        body: 'Engineered self-healing CSS/XPath selectors that adapt when target e-commerce sites alter their HTML class names and layout hierarchies.',
      },
      {
        id: 'insight',
        heading: '05 Real-Time Signal Filtering',
        body: 'Raw price drops contain noise. The system filters for actionable pricing deltas (>5% deviation on high-margin SKU lines) before broadcasting urgent alerts to merchant teams.',
      },
      {
        id: 'prototype',
        heading: '06 Alert Delivery Architecture',
        body: 'Integrated real-time Telegram and Slack bot notifications with interactive buy/reprice buttons, allowing merchandisers to update their own pricing in one tap.',
      },
      {
        id: 'results',
        heading: '07 Business Value',
        body: 'Protected over $12M in merchant revenue margins by preventing pricing undercuts and identifying inventory stockouts across competitors.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Competitor Price Index Chart', category: 'Automation & AI', tag: 'Price Telemetry', aspectRatio: '16/9', variant: 'sky', index: 1 }),
        alt: 'Line chart comparing retail price fluctuations across 5 major competitor websites',
        caption: 'Time-series price history tracking market fluctuations and flash discounts.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Distributed Crawler Network', category: 'Automation & AI', tag: 'Architecture Map', aspectRatio: '4/3', variant: 'slate', index: 2 }),
        alt: 'Server topology diagram showing rotating proxy pools and queue workers',
        caption: 'Distributed Playwright cluster orchestrating hundreds of concurrent scrapers.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Instant Telegram Bot Alert', category: 'Automation & AI', tag: 'Push Notifications', aspectRatio: '1/1', variant: 'ink', index: 3 }),
        alt: 'Telegram message detailing competitor flash sale with instant one-tap reprice action',
        caption: 'Instant Telegram push alert sent within seconds of competitor price alteration.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Market Sentiment Heatmap', category: 'Automation & AI', tag: 'Catalog Analytics', aspectRatio: '21/9', variant: 'terracotta', index: 4 }),
        alt: 'Heatmap matrix displaying product category price margins across regions',
        caption: 'Category-wide margin heatmap highlighting underpriced product opportunities.',
        aspectRatio: '21/9',
      },
      {
        url: generateProjectSvg({ title: 'Anti-Detection Fingerprinting Engine', category: 'Automation & AI', tag: 'Security & Stealth', aspectRatio: '4/3', variant: 'sand', index: 5 }),
        alt: 'Browser canvas fingerprint spoofing metrics ensuring 99.8% scraper pass rate',
        caption: 'Stealth browser orchestration ensuring uninterrupted data collection.',
        aspectRatio: '4/3',
      },
    ],
    featured: false,
    demoUrl: 'https://marketradar.example.com',
  },
  {
    slug: 'socialflow-content-repurposer',
    title: 'SocialFlow Content Engine',
    category: 'Automation & AI',
    year: '2023',
    tags: ['Content Engine', 'AI', 'Video Pipeline'],
    tools: ['Python', 'FFmpeg', 'Whisper API', 'Claude API', 'REST API'],
    metrics: ['10x video production throughput', 'Automated 9:16 re-framing', 'Viral hook extraction'],
    cover: generateProjectSvg({
      title: 'SocialFlow AI Content Engine',
      category: 'Automation & AI',
      tag: 'Autonomous Video Pipeline',
      aspectRatio: '16/9',
      variant: 'terracotta',
      index: 1,
    }),
    summary: 'Automated video ingest pipeline transcribing long-form video podcasts, extracting viral hook segments, generating dynamic subtitles, and scheduling social clips.',
    role: 'AI Automation Engineer',
    sections: [
      {
        id: 'overview',
        heading: '01 Overview & Creator Bottlenecks',
        body: 'Digital media studios spend up to 15 hours per episode manually chopping 60-minute podcast interviews into vertical clips for TikTok, YouTube Shorts, and Instagram Reels.',
      },
      {
        id: 'challenge',
        heading: '02 Multimodal Video Challenges',
        body: 'Detecting where the active speaker is located in wide horizontal video frames, maintaining correct 9:16 vertical cropping, and timing burned animated subtitles with millisecond precision.',
      },
      {
        id: 'role',
        heading: '03 Engineering Implementation',
        body: 'Built the serverless FFmpeg video rendering engine, integrated OpenAI Whisper for timestamped word transcripts, and used Claude for semantic narrative hook extraction.',
      },
      {
        id: 'research',
        heading: '04 Speaker Face Tracking',
        body: 'Utilized lightweight computer vision face-detection bounding boxes to dynamically pan the 9:16 crop window toward whoever is speaking without disorienting camera cuts.',
      },
      {
        id: 'insight',
        heading: '05 Viral Hook Structuring Insight',
        body: 'Short-form videos succeed based on the first 3 seconds. The LLM prompt was tuned to select speech segments featuring provocative opening assertions or counter-intuitive conclusions.',
      },
      {
        id: 'prototype',
        heading: '06 Video Processing Pipeline',
        body: 'Assembled a fully automated queue: YouTube video URL ingest -> audio transcription -> LLM hook identification -> FFmpeg crop & dynamic typography burning -> social scheduler draft.',
      },
      {
        id: 'results',
        heading: '07 Measured Creator Growth',
        body: 'Expanded publishing output by 10x with zero additional editing staff, driving over 8.5 million organic views across social channels.',
      },
    ],
    gallery: [
      {
        url: generateProjectSvg({ title: 'Automated 9:16 Video Re-Framing', category: 'Automation & AI', tag: 'Computer Vision', aspectRatio: '9/16', variant: 'terracotta', index: 1 }),
        alt: 'Vertical smartphone video showing dynamic speaker face-tracking crop and animated subtitles',
        caption: 'Dynamic face-tracking crop with synchronized kinetic typography subtitles.',
        aspectRatio: '9/16',
      },
      {
        url: generateProjectSvg({ title: 'Whisper Transcript Hook Extractor', category: 'Automation & AI', tag: 'NLP Analysis', aspectRatio: '16/9', variant: 'slate', index: 2 }),
        alt: 'Podcast audio transcript with AI highlighted viral hook segments and timestamps',
        caption: 'Semantic hook extraction identifying high-engagement conversational moments.',
        aspectRatio: '16/9',
      },
      {
        url: generateProjectSvg({ title: 'Multi-Platform Video Scheduler', category: 'Automation & AI', tag: 'Social Publishing', aspectRatio: '4/3', variant: 'sand', index: 3 }),
        alt: 'Content calendar scheduling clips across TikTok, YouTube Shorts, and Instagram',
        caption: 'Automated multi-platform scheduling with custom hashtag generation.',
        aspectRatio: '4/3',
      },
      {
        url: generateProjectSvg({ title: 'Kinetic Subtitle Typography', category: 'Automation & AI', tag: 'FFmpeg Styling', aspectRatio: '1/1', variant: 'ink', index: 4 }),
        alt: 'High-contrast yellow and white animated subtitles burned onto video frames',
        caption: 'Word-level animated subtitle styling rendered directly in FFmpeg.',
        aspectRatio: '1/1',
      },
      {
        url: generateProjectSvg({ title: 'Video Ingest Cloud Architecture', category: 'Automation & AI', tag: 'Serverless Pipeline', aspectRatio: '21/9', variant: 'sky', index: 5 }),
        alt: 'Cloud architecture showing containerized FFmpeg workers handling concurrent video rendering',
        caption: 'Scalable cloud architecture rendering 4K video exports in under 90 seconds.',
        aspectRatio: '21/9',
      },
    ],
    featured: true,
  },
];

// ==========================================
// DYNAMICALLY DERIVED CATEGORIES & COUNTS
// (Never hard-coded per Task 4 specification)
// ==========================================

export const categories: string[] = Array.from(
  new Set(projects.map((project) => project.category))
);

export const categoryCounts: Record<string, number> = projects.reduce<Record<string, number>>(
  (acc, project) => {
    acc[project.category] = (acc[project.category] || 0) + 1;
    return acc;
  },
  {}
);

export const categoriesInfo: CategoryInfo[] = categories.map((cat) => ({
  name: cat,
  count: categoryCounts[cat] ?? 0,
}));

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectsByCategory(category: string): Project[] {
  return projects.filter((project) => project.category === category);
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.featured);
}

export function getAllTags(): string[] {
  const set = new Set<string>();
  projects.forEach((p) => {
    p.tags.forEach((t) => set.add(t));
    p.tools.forEach((t) => set.add(t));
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getAllYears(): string[] {
  const set = new Set<string>();
  projects.forEach((p) => set.add(p.year));
  return Array.from(set).sort((a, b) => Number(b) - Number(a));
}

/**
 * Returns previous and next projects for pagination navigation.
 */
export function getAdjacentProjects(slug: string): { prev?: Project; next?: Project } {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return {};

  const prev = index > 0 ? projects[index - 1] : projects[projects.length - 1];
  const next = index < projects.length - 1 ? projects[index + 1] : projects[0];

  return { prev, next };
}
