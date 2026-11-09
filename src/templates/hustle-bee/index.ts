import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'hustle-bee',
  name: 'Hustle Bee',
  category: 'Freelance Portfolio / Creative Professional',
  description: 'A vibrant, modern template for freelance designers, web developers, and independent creatives. Bold split hero, animated stat counters, creative toolbox grid, and project case studies.',
  style: ['vibrant', 'modern', 'creative', 'personal'],
  designCharacteristics: ['split hero', 'honey yellow accent', 'animated counters', 'toolbox grid', 'project case studies', 'experience timeline'],
  sections: ['hero', 'about', 'toolbox', 'work', 'education', 'experience', 'contact'],
  theme: {
    background: '#FFFEF7',
    foreground: '#1A1A1A',
    accent: '#F5C542',
    muted: '#8A8A8A',
  },
  defaultContent: {
    site: {
      brandName: 'Hustle Bee',
      tagline: 'Design. Code. Ship. Repeat.',
      description: 'Freelance designer and developer crafting digital products with personality. Available for select projects.',
      ctaPrimary: 'Hire Me',
      ctaSecondary: 'View Work',
    },
    sections: {
      hero: {
        title: 'I build things that live on the internet.',
        subtitle: 'Designer • Developer • Problem Solver. Currently available for freelance projects.',
        badge: 'Available for hire',
        mediaType: 'image',
      },
      about: {
        title: 'About Me',
        description: 'Hi, I\'m Alex — a product designer and full-stack developer based in Brooklyn. I\'ve spent the last 6 years helping startups and agencies turn rough ideas into polished products.',
        stats: [
          { id: 'stat-1', value: '50+', label: 'Projects shipped' },
          { id: 'stat-2', value: '12', label: 'Happy clients' },
          { id: 'stat-3', value: '6', label: 'Years experience' },
          { id: 'stat-4', value: '3', label: 'Team members' },
        ],
      },
      toolbox: {
        title: 'Creative Toolbox',
        subtitle: 'The tools I reach for every day.',
        items: [
          { id: 't-1', name: 'Figma', category: 'Design', icon: 'figma' },
          { id: 't-2', name: 'HTML & CSS', category: 'Frontend', icon: 'code' },
          { id: 't-3', name: 'JavaScript', category: 'Frontend', icon: 'javascript' },
          { id: 't-4', name: 'React & Next.js', category: 'Frontend', icon: 'react' },
          { id: 't-5', name: 'Tailwind CSS', category: 'Styling', icon: 'tailwind' },
          { id: 't-6', name: 'Node.js', category: 'Backend', icon: 'node' },
          { id: 't-7', name: 'WordPress', category: 'CMS', icon: 'wordpress' },
          { id: 't-8', name: 'Git', category: 'Workflow', icon: 'git' },
        ],
      },
      work: {
        title: 'Selected Work',
        subtitle: 'Projects I\'m proud to have built.',
        items: [
          { id: 'w-1', title: 'Meridian Health Platform', category: 'SaaS / Healthtech', description: 'Complete redesign of patient portal and provider dashboard. React, Node, PostgreSQL.', tech: ['React', 'Next.js', 'Tailwind', 'PostgreSQL'], link: '#', image: '' },
          { id: 'w-2', title: 'Luna E-commerce', category: 'E-commerce / Fashion', description: 'Headless Shopify build with custom theme. 40% conversion lift post-launch.', tech: ['Shopify', 'React', 'TypeScript'], link: '#', image: '' },
          { id: 'w-3', title: 'Atlas Design System', category: 'Design Systems', description: 'Component library and tokens for 200+ engineer org. Figma + Storybook.', tech: ['Figma', 'Storybook', 'React', 'Tokens Studio'], link: '#', image: '' },
          { id: 'w-4', title: 'Nomad Journal App', category: 'Mobile / Lifestyle', description: 'iOS/Android app for travel journaling. React Native, Expo, Firebase.', tech: ['React Native', 'Expo', 'Firebase'], link: '#', image: '' },
        ],
      },
      education: {
        title: 'Education',
        items: [
          { id: 'edu-1', degree: 'MFA Design & Technology', school: 'Parsons School of Design', year: '2019', details: 'Thesis: "Designing for Trust in Algorithmic Systems"' },
          { id: 'edu-2', degree: 'BS Computer Science', school: 'NYU Tandon', year: '2017', details: 'Focus: Human-Computer Interaction' },
        ],
      },
      experience: {
        title: 'Experience',
        items: [
          { id: 'exp-1', role: 'Senior Product Designer', company: 'Vercel', period: '2022 – Present', description: 'Designing the developer experience for the Next.js platform. Led design for v13 app router launch.' },
          { id: 'exp-2', role: 'Product Designer', company: 'Linear', period: '2020 – 2022', description: 'Built the issue tracking and project planning experience. Designed the cycles and insights features.' },
          { id: 'exp-3', role: 'Junior Designer', company: 'Agency XYZ', period: '2018 – 2020', description: 'Client work across fintech, healthtech, and consumer brands. Brand identity, UI, and prototyping.' },
        ],
      },
      contact: {
        title: 'Let\'s Work Together',
        subtitle: 'I\'m taking on 2–3 new projects this quarter. Tell me about yours.',
        email: 'alex@hustlebee.dev',
        socialLinks: [
          { platform: 'Twitter', url: 'https://twitter.com/hustlebee' },
          { platform: 'GitHub', url: 'https://github.com/hustlebee' },
          { platform: 'Dribbble', url: 'https://dribbble.com/hustlebee' },
          { platform: 'LinkedIn', url: 'https://linkedin.com/in/hustlebee' },
        ],
      },
    },
  },
};

export const defaultContent = template.defaultContent;