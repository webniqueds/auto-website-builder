import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'ivory-flow',
  name: 'Ivory Flow',
  category: 'Luxury E-commerce / Boutique / Interior Design',
  description: 'An elegant boutique e-commerce template for luxury lifestyle brands, interior design studios, and artisan shops. Warm oat and terracotta palette, floating pill navigation, horizontal lookbook gallery with drag-scroll, and mouse-following buy button.',
  style: ['elegant', 'luxury', 'editorial', 'boutique'],
  designCharacteristics: ['oat & terracotta palette', 'floating pill nav', 'sticky section architecture', 'horizontal lookbook', 'mouse-following buy button', 'vertical timeline'],
  sections: ['hero', 'lookbook', 'product', 'timeline', 'video', 'contact'],
  theme: {
    background: '#F5F0E8',
    foreground: '#2D2825',
    accent: '#C46B4A',
    muted: '#9A9085',
  },
  defaultContent: {
    site: {
      brandName: 'Ivory Flow',
      tagline: 'Curated objects for intentional living.',
      description: 'A boutique e-commerce experience for artisan home goods, ceramics, and textiles. Each piece selected for craftsmanship, material honesty, and timeless design.',
      ctaPrimary: 'Shop Collection',
      ctaSecondary: 'Our Story',
    },
    sections: {
      hero: {
        title: 'Where craft meets quiet luxury.',
        subtitle: 'Hand-thrown ceramics, small-batch textiles, and objects that age beautifully. EST. 2026',
        mediaType: 'image',
      },
      lookbook: {
        title: 'The Lookbook',
        subtitle: 'Drag to scroll — each piece photographed in context.',
        items: [
          { id: 'lb-1', title: 'Stoneware Dinner Set', description: 'Eight-piece set in warm sand glaze. Microwave and dishwasher safe.', price: '280', image: '' },
          { id: 'lb-2', title: 'Linen Throw Blanket', description: '100% European flax linen, stone-washed for softness. 50" x 70".', price: '195', image: '' },
          { id: 'lb-3', title: 'Ceramic Vase Collection', description: 'Three hand-thrown forms in matte cream, sage, and terracotta.', price: '145', image: '' },
          { id: 'lb-4', title: 'Walnut Serving Board', description: 'End-grain American black walnut. Food-safe oil finish.', price: '85', image: '' },
          { id: 'lb-5', title: 'Cotton Gauze Napkins', description: 'Set of six, double-layer gauze. Pre-washed, gets softer with use.', price: '48', image: '' },
          { id: 'lb-6', title: 'Porcelain Tea Set', description: 'Four cups and pot in translucent porcelain. Gift box included.', price: '220', image: '' },
        ],
      },
      product: {
        title: 'Featured Product',
        subtitle: 'Stoneware Dinner Set — Warm Sand',
        description: 'An eight-piece dinner set hand-thrown by ceramicists in Portland, Oregon. Each piece is fired to cone 10, resulting in a durable, vitrified body with a warm sand matte glaze that reveals subtle variation across the set. Microwave and dishwasher safe. Designed for daily use and generational keeping.',
        specs: [
          { label: 'Material', value: 'High-fire stoneware' },
          { label: 'Glaze', value: 'Matte warm sand (lead-free)' },
          { label: 'Pieces', value: '4 dinner plates, 4 bowls' },
          { label: 'Dimensions', value: 'Plates 10.5", Bowls 6.5"' },
          { label: 'Care', value: 'Microwave & dishwasher safe' },
          { label: 'Origin', value: 'Portland, Oregon, USA' },
        ],
        price: '280',
        inStock: true,
      },
      timeline: {
        title: 'Our Journey',
        subtitle: 'Milestones that shaped our curation philosophy.',
        items: [
          { id: 'tl-1', year: '2026', title: 'Founded', description: 'Ivory Flow launches with 12 artisan partners and a single guiding principle: objects should outlast trends.' },
          { id: 'tl-2', year: '2026', title: 'First Pop-Up', description: 'Weekend residency in Brooklyn attracts 2,000+ visitors. Validates demand for tactile, in-person shopping.' },
          { id: 'tl-3', year: '2026', title: 'Ceramics Partnership', description: 'Exclusive collaboration with Portland Ceramics Collective adds 40+ SKUs to permanent collection.' },
          { id: 'tl-4', year: '2026', title: 'Textile Expansion', description: 'European linen program launches with three weight options and custom color development.' },
        ],
      },
      video: {
        title: 'Behind the Craft',
        subtitle: 'A visit to the Portland studio where our stoneware is born.',
        videoUrl: '',
        poster: '',
      },
      contact: {
        title: 'Get in Touch',
        subtitle: 'Trade inquiries, press, and custom orders welcome.',
        email: 'hello@ivoryflow.com',
        phone: '+1 (503) 555-0166',
        address: '812 SE Hawthorne Blvd, Portland, OR 97214',
      },
    },
  },
};

export const defaultContent = template.defaultContent;