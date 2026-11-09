import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'spectrum',
  name: 'Spectrum',
  category: 'Fashion / Retail / Creative Product Drops',
  description: 'A bold, high-energy template for fashion labels, concept stores, and creative product drops. Pure white canvas with three electric accents (hot orange, cyber green, bright magenta), auto-fading hero carousel, grayscale-to-color catalog, and scroll-reactive geometric divider.',
  style: ['bold', 'energetic', 'fashion', 'retail'],
  designCharacteristics: ['pure white canvas', 'three electric accents', 'auto-fading carousel', 'grayscale-to-color hover', 'scroll-reactive divider', 'color-wash accordion'],
  sections: ['hero', 'catalog', 'divider', 'accordion', 'contact'],
  theme: {
    background: '#FFFFFF',
    foreground: '#1A1A1A',
    accent: '#FF4D00',
    muted: '#888888',
  },
  defaultContent: {
    site: {
      brandName: 'Spectrum',
      tagline: 'Color only when it counts.',
      description: 'A fashion label and concept store dropping limited-run products in hot orange, cyber green, and bright magenta. Clean at rest. Electric in motion.',
      ctaPrimary: 'Shop the Drop',
      ctaSecondary: 'Join the List',
    },
    sections: {
      hero: {
        title: 'SPECTRUM',
        subtitle: 'Drop 07 — Now Live',
        mediaType: 'image',
        carouselItems: [
          { id: 'car-1', title: 'Flux Jacket', color: 'hot orange', price: '340', image: '' },
          { id: 'car-2', title: 'Vector Pant', color: 'cyber green', price: '180', image: '' },
          { id: 'car-3', title: 'Pulse Tee', color: 'bright magenta', price: '85', image: '' },
        ],
      },
      catalog: {
        title: 'Current Collection',
        subtitle: 'Hover to reveal true color. Horizontal scroll.',
        items: [
          { id: 'cat-1', name: 'Flux Jacket', color: 'hot orange', price: '340', description: 'Technical shell, sealed seams, magnetic closures.', image: '' },
          { id: 'cat-2', name: 'Vector Pant', color: 'cyber green', price: '180', description: 'Articulated knees, hidden zip pockets, DWR finish.', image: '' },
          { id: 'cat-3', name: 'Pulse Tee', color: 'bright magenta', price: '85', description: 'Merino blend, odor-resistant, temperature-regulating.', image: '' },
          { id: 'cat-4', name: 'Signal Cap', color: 'hot orange', price: '55', description: 'Recycled nylon, reflective brim, adjustable.', image: '' },
          { id: 'cat-5', name: 'Grid Socks', color: 'cyber green', price: '28', description: 'Three-pack, arch support, seamless toe.', image: '' },
          { id: 'cat-6', name: 'Wave Beanie', color: 'bright magenta', price: '65', description: 'Double-knit merino, fold cuff, logo patch.', image: '' },
        ],
      },
      divider: {
        title: 'Geometry in Motion',
        subtitle: 'The divider rotates with your scroll. A reminder that structure enables flow.',
      },
      accordion: {
        title: 'Product Details & FAQs',
        subtitle: 'Click to expand — color wash reveals on open.',
        items: [
          { id: 'acc-1', question: 'What makes the Flux Jacket waterproof?', answer: '3-layer eVent® fabric with 20K/20K waterproof/breathability rating. All seams taped. YKK AquaGuard® zippers throughout.' },
          { id: 'acc-2', question: 'How does the Vector Pant articulate?', answer: 'Three-piece knee construction with gusseted crotch. 4-way stretch nylon/spandex blend. Tested to 180° range of motion.' },
          { id: 'acc-3', question: 'Is the Pulse Tee really odor-resistant?', answer: 'Yes. 65% merino / 35% Tencel™ blend. Merino naturally inhibits bacterial growth. Machine washable, tumble dry low.' },
          { id: 'acc-4', question: 'What is your return policy?', answer: '30 days, no questions. Prepaid return label included. Refund to original payment within 5 business days of receipt.' },
          { id: 'acc-5', question: 'Do you ship internationally?', answer: 'Yes — US, CA, EU, UK, AU, JP, KR, SG. Duties and taxes calculated at checkout. Free shipping over $200.' },
        ],
      },
      contact: {
        title: 'Stay in the Spectrum',
        subtitle: 'Early access to drops. Behind-the-scenes. No spam.',
        email: 'hello@spectrum.drop',
        socialLinks: [
          { platform: 'Instagram', url: 'https://instagram.com/spectrum' },
          { platform: 'TikTok', url: 'https://tiktok.com/@spectrum' },
          { platform: 'Discord', url: 'https://discord.gg/spectrum' },
        ],
      },
    },
  },
};

export const defaultContent = template.defaultContent;