import { generateAlbumPhotoSvg, generateVideoPosterSvg } from './placeholderImages.ts';

export interface SocialLink {
  platform: string;
  url: string;
  label: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  highlights?: string[];
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  description: string;
  technologies?: string[];
}

export interface AlbumPhoto {
  id: string;
  title: string;
  caption: string;
  year: string;
  location: string;
  imageUrl: string;
}

export interface SiteConfig {
  name: string;
  role: string;
  location: string;
  bio: string;
  email: string;
  phone: string;
  socials: SocialLink[];
  skills: SkillCategory[];
  experience: ExperienceItem[];
  education: EducationItem[];
  industries: string[];
  whyWorkWithMe: string[];
  albumPhotos: AlbumPhoto[];
  videoUrl?: string;
  videoPoster?: string;
}

export const siteConfig: SiteConfig = {
  name: 'Rashed Islam Rion',
  role: 'Web Developer · UI/UX Designer · Flutter Developer · Automation Builder',
  location: 'Bangladesh',

  // PLACEHOLDER: Professional biography and philosophy
  bio: 'A passionate developer and designer engineering high-performance web applications, cross-platform mobile experiences, and autonomous workflow automations with exceptional craft.',

  // PLACEHOLDER: Contact email address
  email: 'contact@example.com',

  // PLACEHOLDER: Contact phone number
  phone: '+880 1700 000000',

  // PLACEHOLDER: Social links and professional profiles
  socials: [
    {
      platform: 'GitHub',
      url: 'https://github.com/placeholder',
      label: 'github.com/placeholder',
    },
    {
      platform: 'LinkedIn',
      url: 'https://linkedin.com/in/placeholder',
      label: 'linkedin.com/in/placeholder',
    },
    {
      platform: 'Twitter / X',
      url: 'https://twitter.com/placeholder',
      label: '@placeholder',
    },
    {
      platform: 'Dribbble',
      url: 'https://dribbble.com/placeholder',
      label: 'dribbble.com/placeholder',
    },
  ],

  // PLACEHOLDER: Grouped technical and creative skillsets
  skills: [
    {
      category: 'Web & SaaS Development',
      skills: ['TypeScript', 'JavaScript (ESNext)', 'Three.js / WebGL', 'Vite', 'Node.js', 'HTML5 / Semantic CSS', 'REST / GraphQL APIs'],
    },
    {
      category: 'Mobile Engineering',
      skills: ['Flutter', 'Dart', 'State Management (Riverpod / Bloc)', 'Cross-Platform iOS & Android', 'Native Platform Channels'],
    },
    {
      category: 'UI/UX & Creative Direction',
      skills: ['Figma', 'Design Systems', 'Interactive Prototyping', 'Wireframing', 'Visual Hierarchy', 'Micro-interactions'],
    },
    {
      category: 'Automation & AI Integration',
      skills: ['Workflow Automations (n8n, Make)', 'LLM Integration', 'Web Scraping & Data Pipelines', 'CI/CD Pipelines'],
    },
  ],

  // PLACEHOLDER: Professional work history and roles
  experience: [
    {
      role: 'Senior Creative Developer & UI Architect',
      company: 'Studio Horizon // PLACEHOLDER',
      period: '2023 - Present',
      description: 'Designing and engineering high-impact WebGL spatial experiences, design systems, and responsive web platforms for international clients.',
      technologies: ['TypeScript', 'Three.js', 'Vite', 'Design Systems'],
    },
    {
      role: 'Full-Stack & Mobile Developer',
      company: 'Apex Digital Labs // PLACEHOLDER',
      period: '2021 - 2023',
      description: 'Built cross-platform Flutter applications for iOS and Android alongside scalable backend automation pipelines and real-time dashboard interfaces.',
      technologies: ['Flutter', 'Dart', 'Node.js', 'Automations'],
    },
  ],

  // PLACEHOLDER: Academic background and credentials
  education: [
    {
      degree: 'B.Sc. in Computer Science & Engineering',
      institution: 'University of Engineering & Technology // PLACEHOLDER',
      period: '2019 - 2023',
      highlights: [
        'Specialization in Software Architecture and Human-Computer Interaction',
        'Graduated with distinction and active participation in competitive programming',
      ],
    },
  ],

  // PLACEHOLDER: Industries and business verticals served
  industries: [
    'FinTech & Modern Banking',
    'Enterprise SaaS Platforms',
    'E-Commerce & Digital Retail',
    'HealthTech & Telemedicine',
    'AI-Driven Productivity Tools',
  ],

  // PLACEHOLDER: Value proposition and client advantages ("Why work with me")
  whyWorkWithMe: [
    'End-to-End Ownership: From initial creative Figma concepts to scalable full-stack code and automated deployment pipelines.',
    'Obsessive Attention to Detail: Smooth 60fps micro-interactions, clean typography, strict semantic accessibility, and refined visual craft.',
    'Cross-Disciplinary Versatility: Seamlessly bridging web 3D, mobile app development, and autonomous automation pipelines.',
    'Performance-First Architecture: Lean asset delivery, GPU memory hygiene, and reliable static-ready infrastructure.',
  ],

  // PLACEHOLDER: Video URL for TV screen showcase (set to sample or left empty for poster fallback)
  videoUrl: '', // PLACEHOLDER: Optional demo video stream URL (e.g. '/assets/video/intro.mp4')

  // PLACEHOLDER: Video poster fallback graphic for TV screen
  videoPoster: generateVideoPosterSvg(),

  // PLACEHOLDER: Personal & creative milestones for the interactive 3D Photo Album
  albumPhotos: [
    {
      id: 'photo-1',
      title: 'First Solder & Microcontrollers',
      caption: 'Soldering ESP32 circuits and writing C++ firmware in the university lab late into the night.',
      year: '2019',
      location: 'Dhaka',
      imageUrl: generateAlbumPhotoSvg({
        title: 'First Solder & Microcontrollers',
        caption: 'Soldering ESP32 circuits and writing C++ firmware in the lab.',
        year: '2019',
        location: 'Dhaka',
        index: 1,
        variant: 'terracotta',
      }),
    },
    {
      id: 'photo-2',
      title: 'First Production App Launch',
      caption: 'Shipping our first cross-platform mobile app to Google Play and App Store with 10k downloads.',
      year: '2020',
      location: 'Studio Alpha',
      imageUrl: generateAlbumPhotoSvg({
        title: 'First Production App Launch',
        caption: 'Shipping cross-platform mobile apps to 10k active users.',
        year: '2020',
        location: 'Studio Alpha',
        index: 2,
        variant: 'sky',
      }),
    },
    {
      id: 'photo-3',
      title: 'Exploring WebGL & Shaders',
      caption: 'Discovering Three.js math, vertex displacement, and real-time procedural aesthetics.',
      year: '2021',
      location: 'Home Studio',
      imageUrl: generateAlbumPhotoSvg({
        title: 'Exploring WebGL & Shaders',
        caption: 'Discovering Three.js math and real-time procedural aesthetics.',
        year: '2021',
        location: 'Home Studio',
        index: 3,
        variant: 'sand',
      }),
    },
    {
      id: 'photo-4',
      title: 'Open Source Automation Tools',
      caption: 'Publishing reusable developer CLI utilities and workflow automation packages on GitHub.',
      year: '2022',
      location: 'Remote Open Source',
      imageUrl: generateAlbumPhotoSvg({
        title: 'Open Source Automation Tools',
        caption: 'Publishing reusable developer CLI utilities and packages.',
        year: '2022',
        location: 'Remote Open Source',
        index: 4,
        variant: 'slate',
      }),
    },
    {
      id: 'photo-5',
      title: 'Mountain Retreat & Solitude',
      caption: 'Deep creative focus and unplugged reflection sketching architecture diagrams amidst the peaks.',
      year: '2023',
      location: 'Bandarban Highlands',
      imageUrl: generateAlbumPhotoSvg({
        title: 'Highlands & Solitude',
        caption: 'Deep creative focus sketching architecture diagrams.',
        year: '2023',
        location: 'Bandarban',
        index: 5,
        variant: 'sand',
      }),
    },
    {
      id: 'photo-6',
      title: 'Global Remote Collaboration',
      caption: 'Partnering with international teams to deliver high-craft digital experiences across timezones.',
      year: '2024',
      location: 'Global Remote',
      imageUrl: generateAlbumPhotoSvg({
        title: 'Global Collaboration',
        caption: 'Partnering with international design & engineering teams.',
        year: '2024',
        location: 'Global Remote',
        index: 6,
        variant: 'ink',
      }),
    },
  ],
};

