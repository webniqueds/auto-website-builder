import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'neon-carbon',
  name: 'Neon Carbon',
  category: 'Tech Startup / SaaS / Developer Dashboard',
  description: 'A dark, high-tech dashboard template for tech startups, SaaS landing pages, and developer portfolios. Carbon dark with cyan accents, fixed sidebar, and animated scanning effects.',
  style: ['dark', 'tech', 'futuristic', 'dashboard'],
  designCharacteristics: ['dark carbon background', 'cyan accent', 'fixed icon sidebar', 'clip-path header', 'asymmetric grid', 'scanline overlay'],
  sections: ['hero', 'analytics', 'eventFeed', 'videoPlayer', 'download', 'console'],
  theme: {
    background: '#0A0A0A',
    foreground: '#E8E8E8',
    accent: '#00FFFF',
    muted: '#5A5A5A',
  },
  defaultContent: {
    site: {
      brandName: 'Neon Carbon',
      tagline: 'Build in the dark. Ship at light speed.',
      description: 'A dashboard template for developers and startups who live in the terminal. Dark mode by default, cyan accents, zero dependencies.',
      ctaPrimary: 'Download Free',
      ctaSecondary: 'View Source',
    },
    sections: {
      hero: {
        title: 'SYSTEM_ONLINE',
        subtitle: 'Neon Carbon — Dashboard template for the modern stack. Dark. Fast. Extensible.',
        mediaType: 'video',
        badge: 'v3.2.1 · MIT License',
      },
      analytics: {
        title: 'Real-Time Metrics',
        subtitle: 'Asymmetric grid — no two cards the same size.',
        items: [
          { id: 'a-1', label: 'Active Sessions', value: '12,847', trend: '+12.3%', trendUp: true },
          { id: 'a-2', label: 'API Throughput', value: '4.2M/min', trend: '+8.1%', trendUp: true },
          { id: 'a-3', label: 'Error Rate', value: '0.02%', trend: '-0.01%', trendUp: true },
          { id: 'a-4', label: 'p99 Latency', value: '47ms', trend: '-3ms', trendUp: true },
          { id: 'a-5', label: 'Deploy Success', value: '99.97%', trend: '+0.02%', trendUp: true },
        ],
      },
      eventFeed: {
        title: 'Live Event Feed',
        subtitle: 'Color-coded status indicators update in real-time.',
        events: [
          { id: 'e-1', time: '00:00:03', type: 'deploy', message: 'Deployment v3.2.1 succeeded on prod-us-east', status: 'success' },
          { id: 'e-2', time: '00:00:12', type: 'alert', message: 'Memory usage > 80% on worker-3', status: 'warning' },
          { id: 'e-3', time: '00:00:18', type: 'deploy', message: 'Rollback initiated for feature/billing-v2', status: 'info' },
          { id: 'e-4', time: '00:00:25', type: 'metric', message: 'New peak: 5.1M req/min', status: 'success' },
          { id: 'e-5', time: '00:00:31', type: 'alert', message: 'Certificate expires in 14 days (api.stripe.com)', status: 'warning' },
        ],
      },
      videoPlayer: {
        title: 'Product Walkthrough',
        subtitle: 'Cinematic player with animated scanning overlay.',
        videoUrl: '',
        poster: '',
        duration: '3:42',
      },
      download: {
        title: 'Get Neon Carbon',
        subtitle: 'Single-file HTML/CSS/JS. Zero dependencies. Production ready.',
        features: [
          'Fixed 100px icon sidebar with live system status',
          'Sticky cockpit-glass header using CSS clip-path',
          'Asymmetric 5-card grid with bracket corner decorators',
          'Animated scanning line overlay on video player',
          'Terminal console footer with blinking cursor',
          'CSS scanline overlay across entire page',
          'IntersectionObserver scroll reveal animations',
          'Full prefers-reduced-motion support',
        ],
        primaryButton: 'Download ZIP (2.4 MB)',
        secondaryButton: 'View on GitHub',
      },
      console: {
        title: 'System Console',
        subtitle: 'Terminal-style footer with live session uptime.',
        uptime: '14d 6h 23m',
        logs: [
          '[OK] Database connection pool initialized',
          '[OK] Redis cluster healthy (3/3 nodes)',
          '[OK] CDN cache warm — 94% hit rate',
          '[INFO] Scheduled backup completed at 03:00 UTC',
        ],
      },
    },
  },
};

export const defaultContent = template.defaultContent;