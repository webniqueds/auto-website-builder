import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'stackcraft',
  name: 'Stackcraft',
  category: 'Developer Portfolio / Engineer / Tech Professional',
  description: 'An elegant dark theme portfolio for developers, engineers, and tech professionals. Split-screen hero with live code block, animated skill bars, GitHub-style contribution grid, bento project layout, and centered alternating timeline.',
  style: ['dark', 'elegant', 'technical', 'developer-focused'],
  designCharacteristics: ['dark luxury aesthetic', 'muted gold accent', 'live code hero', 'animated skill bars', 'contribution grid', 'bento layout', 'alternating timeline'],
  sections: ['hero', 'skills', 'stack', 'projects', 'timeline', 'contact'],
  theme: {
    background: '#0D0D0D',
    foreground: '#E8E8E8',
    accent: '#C9A45C',
    muted: '#6A6A6A',
  },
  defaultContent: {
    site: {
      brandName: 'Stackcraft',
      tagline: 'Code with intent. Ship with pride.',
      description: 'Senior full-stack engineer specializing in scalable systems, developer experience, and clean architecture. Open to senior/staff roles and consulting.',
      ctaPrimary: 'View GitHub',
      ctaSecondary: 'Get in Touch',
    },
    sections: {
      hero: {
        title: 'function engineer() {',
        subtitle: '  return { think, build, ship, repeat };',
        mediaType: 'code',
        codeBlock: `const engineer = {
  name: "Alex Chen",
  role: "Senior Full-Stack Engineer",
  focus: ["Distributed Systems", "Developer Experience", "Platform Engineering"],
  stack: {
    languages: ["TypeScript", "Go", "Rust", "Python"],
    frontend: ["React", "Next.js", "Tailwind", "tRPC"],
    backend: ["Node.js", "Go", "PostgreSQL", "Redis", "Kafka"],
    infra: ["Kubernetes", "AWS", "Terraform", "Prometheus"]
  },
  philosophy: "Write code that explains itself. Build systems that heal themselves."
};`,
      },
      skills: {
        title: 'Core Competencies',
        subtitle: 'Animated progress bars reflect current proficiency.',
        categories: [
          { id: 'cat-1', name: 'Frontend', items: [
            { id: 's-1', name: 'React & Next.js', level: 95 },
            { id: 's-2', name: 'TypeScript', level: 95 },
            { id: 's-3', name: 'Tailwind CSS', level: 90 },
            { id: 's-4', name: 'Testing (Vitest, Playwright)', level: 85 },
          ]},
          { id: 'cat-2', name: 'Backend', items: [
            { id: 's-5', name: 'Node.js / Go', level: 90 },
            { id: 's-6', name: 'PostgreSQL / Redis', level: 88 },
            { id: 's-7', name: 'System Design', level: 88 },
            { id: 's-8', name: 'API Design (REST, tRPC, GraphQL)', level: 85 },
          ]},
          { id: 'cat-3', name: 'Infrastructure', items: [
            { id: 's-9', name: 'Kubernetes', level: 82 },
            { id: 's-10', name: 'AWS / GCP', level: 80 },
            { id: 's-11', name: 'Observability', level: 85 },
            { id: 's-12', name: 'CI/CD', level: 88 },
          ]},
        ],
      },
      stack: {
        title: 'Tech Stack',
        subtitle: 'Tools and technologies I use daily.',
        items: [
          { id: 'st-1', name: 'VS Code', category: 'Editor', icon: 'vscode' },
          { id: 'st-2', name: 'Git & GitHub', category: 'Version Control', icon: 'github' },
          { id: 'st-3', name: 'Docker', category: 'Containers', icon: 'docker' },
          { id: 'st-4', name: 'Kubernetes', category: 'Orchestration', icon: 'k8s' },
          { id: 'st-5', name: 'PostgreSQL', category: 'Database', icon: 'postgres' },
          { id: 'st-6', name: 'Redis', category: 'Cache', icon: 'redis' },
          { id: 'st-7', name: 'Terraform', category: 'IaC', icon: 'terraform' },
          { id: 'st-8', name: 'Datadog', category: 'Observability', icon: 'datadog' },
        ],
        contributionGrid: {
          total: 1247,
          longestStreak: 89,
          currentStreak: 12,
        },
      },
      projects: {
        title: 'Featured Projects',
        subtitle: 'Bento layout — click for details.',
        items: [
          { id: 'pr-1', name: 'Meridian Platform', description: 'Internal developer platform serving 200+ engineers. Self-service infra, preview environments, scorecards.', tech: ['Go', 'Kubernetes', 'React', 'PostgreSQL'], link: '#', image: '' },
          { id: 'pr-2', name: 'Orbit CI', description: 'Open-source CI/CD runner with smart caching. 10x faster than GitHub Actions for monorepos.', tech: ['Rust', 'Docker', 'SQLite'], link: 'https://github.com/orbit-ci', image: '' },
          { id: 'pr-3', name: 'TypeSafe API', description: 'End-to-end type safety from database to UI. Schema-driven code generation for tRPC.', tech: ['TypeScript', 'Prisma', 'tRPC'], link: 'https://github.com/typesafe-api', image: '' },
          { id: 'pr-4', name: 'Signal', description: 'Real-time error tracking for Go services. Flame graphs, trace correlation, zero-config.', tech: ['Go', 'ClickHouse', 'React'], link: '#', image: '' },
          { id: 'pr-5', name: 'Dotfiles', description: 'My development environment, codified. Neovim, tmux, zsh, git — portable across machines.', tech: ['Lua', 'Shell', 'Nix'], link: 'https://github.com/alexchen/dotfiles', image: '' },
          { id: 'pr-6', name: 'Learn Distributed Systems', description: 'Curriculum and labs for engineers moving from monoliths to microservices. 15,000+ students.', tech: ['Go', 'Docker', 'Kind'], link: 'https://learn-dsys.dev', image: '' },
        ],
      },
      timeline: {
        title: 'Experience',
        subtitle: 'Centered alternating timeline — scroll to explore.',
        items: [
          { id: 'tl-1', role: 'Senior Staff Engineer', company: 'Vercel', period: '2023 – Present', description: 'Lead the Platform Foundations team. Own the Next.js build system, turborepo integration, and edge runtime. Designed the v14 app router architecture.', side: 'right' },
          { id: 'tl-2', role: 'Senior Engineer', company: 'Linear', period: '2021 – 2023', description: 'Built the real-time sync engine powering issues, projects, and views. Designed the GraphQL schema and Apollo cache strategy. Mentored 3 engineers.', side: 'left' },
          { id: 'tl-3', role: 'Software Engineer II', company: 'Stripe', period: '2019 – 2021', description: 'Worked on the Payments API team. Improved idempotency key handling, reducing duplicate charges by 40%. Built the webhook retry system.', side: 'right' },
          { id: 'tl-4', role: 'Software Engineer', company: 'StartupXYZ', period: '2017 – 2019', description: 'Full-stack engineer on a 5-person team. Built the core product (React/Node), designed the database schema, and managed AWS infrastructure.', side: 'left' },
        ],
      },
      contact: {
        title: 'Let\'s Build Something',
        subtitle: 'Open to senior/staff roles, consulting, and interesting problems.',
        email: 'alex@stackcraft.dev',
        socialLinks: [
          { platform: 'GitHub', url: 'https://github.com/alexchen' },
          { platform: 'Twitter', url: 'https://twitter.com/alexchen' },
          { platform: 'LinkedIn', url: 'https://linkedin.com/in/alexchen' },
          { platform: 'Email', url: 'mailto:alex@stackcraft.dev' },
        ],
      },
    },
  },
};

export const defaultContent = template.defaultContent;