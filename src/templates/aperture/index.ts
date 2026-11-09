import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'aperture',
  name: 'Aperture',
  category: 'Photography / Architecture Portfolio',
  description: 'A sophisticated dark editorial template crafted for professional photographers, architecture studios, and interior designers. Full-bleed plates with captions and a printed lookbook feel.',
  style: ['editorial', 'dark', 'gallery', 'sophisticated'],
  designCharacteristics: ['full-bleed imagery', 'dark mode', 'serif typography', 'plate captions', 'interactive journal'],
  sections: ['hero', 'plates', 'diptych', 'journal', 'about', 'contact'],
  theme: {
    background: '#0A0A0A',
    foreground: '#F5F0E8',
    accent: '#C9A45C',
    muted: '#7A7570',
  },
  defaultContent: {
    site: {
      brandName: 'Aperture Studio',
      tagline: 'Photography as architecture.',
      description: 'Aperture is a sophisticated dark editorial portfolio for photographers and architects. Present your work as a sequence of full-bleed plates, each with title, caption, and index.',
      ctaPrimary: 'View Portfolio',
      ctaSecondary: 'Get in Touch',
    },
    sections: {
      hero: {
        title: 'Light writes its own story.',
        subtitle: 'Aperture presents your work as a sequence of full-bleed plates — each a moment of light, form, and space.',
        mediaType: 'image',
      },
      plates: {
        title: 'Selected Plates',
        subtitle: 'A curated sequence of work presented as editorial spreads.',
        items: [
          { id: 'plate-1', index: '01', title: 'Residential Facade Study', caption: 'Cantilevered volumes frame the horizon. Hudson Valley, NY.', image: '' },
          { id: 'plate-2', index: '02', title: 'Interior — Reading Room', caption: 'Natural light through clerestory windows. Portland, OR.', image: '' },
          { id: 'plate-3', index: '03', title: 'Detail — Material Junction', caption: 'Steel meets stone at the threshold. Montauk, NY.', image: '' },
          { id: 'plate-4', index: '04', title: 'Cultural — Library Atrium', caption: 'Timber columns branch toward skylight. Portland, OR.', image: '' },
          { id: 'plate-5', index: '05', title: 'Landscape — Coastal Edge', caption: 'The building dissolves into the bluff. Big Sur, CA.', image: '' },
          { id: 'plate-6', index: '06', title: 'Night — Illuminated Section', caption: 'Warm glow reveals spatial depth. Hudson Valley, NY.', image: '' },
        ],
      },
      diptych: {
        title: 'In Dialogue',
        subtitle: 'Paired images that reveal relationships across projects.',
        left: { title: 'Morning Light', caption: 'The same wall, six hours apart.' },
        right: { title: 'Evening Shadow', caption: 'Materiality revealed by time.' },
      },
      journal: {
        title: 'Journal',
        subtitle: 'Notes on process, site visits, and the quiet moments between frames.',
        entries: [
          { id: 'j-1', date: '2024-11-15', title: 'On Thresholds', excerpt: 'The threshold is where architecture meets the body. It is the first touch, the pause before entry.' },
          { id: 'j-2', date: '2024-10-22', title: 'Material Memory', excerpt: 'Stone remembers the quarry. Wood remembers the forest. Our work is to honor that memory.' },
          { id: 'j-3', date: '2024-09-08', title: 'The Client\'s Hand', excerpt: 'The best projects begin with a client who understands that architecture is a conversation, not a commodity.' },
        ],
      },
      about: {
        title: 'About Aperture',
        description: 'Founded in 2018, Aperture Studio approaches photography and architecture as parallel disciplines — both concerned with light, space, and the stories materials tell. We work with architects, designers, and cultural institutions to document and articulate the built environment.',
        founded: 2018,
        teamSize: 8,
      },
      contact: {
        title: 'Commission Work',
        subtitle: 'We accept select architectural and editorial commissions.',
        email: 'studio@aperture.photo',
        phone: '+1 (718) 555-0234',
        address: '128 Union Avenue, Brooklyn, NY 11211',
      },
    },
  },
};

export const defaultContent = template.defaultContent;