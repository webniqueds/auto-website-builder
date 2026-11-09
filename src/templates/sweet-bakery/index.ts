import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'sweet-bakery',
  name: 'Sweet Bakery',
  category: 'Bakery / Cafe / Dessert Shop',
  description: 'A warm, kawaii-inspired template for bakeries, cafés, and dessert shops. Soft pastels, rounded typography, and a live countdown timer for today\'s specials.',
  style: ['warm', 'kawaii', 'playful', 'inviting'],
  designCharacteristics: ['pastel palette', 'rounded typography', 'countdown timer', 'menu grid', 'sticky navigation'],
  sections: ['hero', 'todaysSpecial', 'features', 'menu', 'about', 'newsletter', 'contact'],
  theme: {
    background: '#FFF8F0',
    foreground: '#4A3A3A',
    accent: '#E8A87C',
    muted: '#C4B8A8',
  },
  defaultContent: {
    site: {
      brandName: 'Sweet Dreams Bakery',
      tagline: 'Fresh baked joy, every morning.',
      description: 'A neighborhood bakery serving artisan breads, pastries, and custom cakes made with love and local ingredients.',
      ctaPrimary: 'Order Now',
      ctaSecondary: 'View Menu',
    },
    sections: {
      hero: {
        title: 'Where every bite tells a story of warmth.',
        subtitle: 'Soft mint, peach, and lavender pastels meet artisan baking. Today\'s specials baked fresh at dawn.',
        mediaType: 'image',
        badge: 'Open Daily 7am–7pm',
      },
      todaysSpecial: {
        title: 'Today\'s Special',
        subtitle: 'Fresh from the oven, available until sold out.',
        countdownHours: 4,
        countdownMinutes: 30,
        items: [
          { id: 'sp-1', name: 'Lavender Honey Scone', price: '4.50', description: 'Buttery scone with culinary lavender and local wildflower honey.', badge: 'Limited' },
          { id: 'sp-2', name: 'Matcha White Chocolate Cookie', price: '4.00', description: 'Premium ceremonial matcha with creamy white chocolate chunks.', badge: 'New' },
          { id: 'sp-3', name: 'Earl Grey Tea Cake', price: '5.50', description: 'Moist bergamot-infused cake with vanilla bean glaze.', badge: 'Popular' },
        ],
      },
      features: {
        title: 'Why Sweet Dreams',
        subtitle: 'The little things that make us different.',
        items: [
          { id: 'f-1', title: 'Baked Fresh Daily', description: 'Everything made from scratch each morning. No shortcuts, no frozen dough.', icon: 'sun' },
          { id: 'f-2', title: 'Local Ingredients', description: 'Flour from the valley mill, eggs from the farm next door, honey from our hives.', icon: 'leaf' },
          { id: 'f-3', title: 'Seasonal Rotations', description: 'Our menu changes with the seasons — strawberry in spring, pumpkin in fall.', icon: 'calendar' },
          { id: 'f-4', title: 'Custom Celebrations', description: 'Birthday cakes, wedding towers, and holiday specials made to order.', icon: 'gift' },
        ],
      },
      menu: {
        title: 'Our Menu',
        subtitle: 'Seasonal favorites available all day.',
        categories: [
          { id: 'cat-1', name: 'Breads', items: [
            { id: 'b-1', name: 'Country Sourdough', price: '8.00', description: 'Three-day ferment, stone-milled flour, crackling crust.' },
            { id: 'b-2', name: 'Honey Oat Loaf', price: '7.50', description: 'Soft crumb, rolled oats, touch of local honey.' },
            { id: 'b-3', name: 'Rosemary Focaccia', price: '6.50', description: 'Olive oil, sea salt, fresh rosemary from our garden.' },
          ]},
          { id: 'cat-2', name: 'Pastries', items: [
            { id: 'p-1', name: 'Butter Croissant', price: '4.00', description: '24-hour lamination, European butter, golden layers.' },
            { id: 'p-2', name: 'Pain au Chocolat', price: '4.50', description: 'Same croissant dough, two bars of dark chocolate.' },
            { id: 'p-3', name: 'Almond Croissant', price: '5.00', description: 'Day-old croissant, almond cream, toasted almonds.' },
          ]},
          { id: 'cat-3', name: 'Cakes & Desserts', items: [
            { id: 'c-1', name: 'Strawberry Shortcake', price: '6.50', description: 'Vanilla sponge, macerated berries, whipped cream.' },
            { id: 'c-2', name: 'Chocolate Ganache Tart', price: '7.00', description: 'Dark chocolate ganache, sea salt, cocoa nib crust.' },
          ]},
        ],
      },
      about: {
        title: 'Our Story',
        description: 'Sweet Dreams began in 2019 when Maria, a pastry chef trained in Paris, returned to her hometown with a single oven and a big dream. What started as a farmers market stall is now a beloved neighborhood bakery with a team of six bakers.',
        paragraphs: [
          'We believe the best pastries come from patience — slow fermentation, careful lamination, and the courage to wait for perfection.',
          'Every recipe is tested dozens of times before it reaches our case. We\'re still a small team, and we still taste everything before it sells.',
        ],
        founder: {
          name: 'Maria Delgado',
          title: 'Founder & Head Baker',
          bio: 'Le Cordon Bleu Paris, 2015. Former pastry chef at three-Michelin-starred restaurant. Returned home to bake with heart.',
        },
      },
      newsletter: {
        title: 'Get the Fresh Batch',
        subtitle: 'Weekly menu drops, seasonal specials, and early access to holiday orders.',
        placeholder: 'your@email.com',
        button: 'Subscribe',
      },
      contact: {
        title: 'Visit Us',
        subtitle: 'We\'d love to serve you.',
        address: '142 Main Street, Hudson Valley, NY 12534',
        phone: '+1 (845) 555-0178',
        email: 'hello@sweetdreamsbakery.com',
        hours: [
          { days: 'Monday – Friday', time: '7:00 AM – 7:00 PM' },
          { days: 'Saturday – Sunday', time: '8:00 AM – 6:00 PM' },
        ],
      },
    },
  },
};

export const defaultContent = template.defaultContent;