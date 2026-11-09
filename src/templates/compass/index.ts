import { TemplateMetadata } from '../../types';

export const template: TemplateMetadata = {
  id: 'compass',
  name: 'Compass',
  category: 'Travel Blog / Magazine / Storytelling',
  description: 'A premium editorial travel template for magazines, travel blogs, and storytelling platforms. Arctic and cobalt palette, fullscreen hero, sticky crossfade backgrounds, drop cap prologue, and masonry photo gallery.',
  style: ['editorial', 'travel', 'magazine', 'storytelling'],
  designCharacteristics: ['arctic & cobalt palette', 'fullscreen hero', 'sticky crossfade backgrounds', 'drop cap prologue', 'masonry gallery', 'newsletter footer'],
  sections: ['hero', 'prologue', 'chapters', 'gallery', 'journal', 'newsletter'],
  theme: {
    background: '#FFFFFF',
    foreground: '#1A1F2E',
    accent: '#1E3A5F',
    muted: '#6B7C8A',
  },
  defaultContent: {
    site: {
      brandName: 'Compass',
      tagline: 'Stories from the road.',
      description: 'A travel and editorial publication exploring places, cultures, and the quiet moments between destinations. For readers who believe the journey is the story.',
      ctaPrimary: 'Read Latest',
      ctaSecondary: 'Subscribe',
    },
    sections: {
      hero: {
        title: 'Compass',
        subtitle: 'Where the map ends, the story begins.',
        mediaType: 'image',
      },
      prologue: {
        title: 'Prologue',
        subtitle: 'On Departure',
        dropCap: 'T',
        content: 'here is a moment before every journey when the suitcase sits open on the bed, half-packed, and the house is quiet. You stand there, looking at the empty space where your toothbrush usually lives, and you realize: you are not just leaving a place. You are leaving a version of yourself.',
        pullQuote: 'We travel not to escape life, but for life not to escape us.',
      },
      chapters: {
        title: 'Chapters',
        subtitle: 'Three destinations. Three perspectives.',
        items: [
          { id: 'ch-1', number: '01', title: 'Faroe Islands', subtitle: 'Where the sea writes the weather', excerpt: 'Green cliffs fall into grey water. Sheep outnumber people twenty to one. The wind doesn\'t ask permission.', image: '', location: 'North Atlantic', date: 'October 2024' },
          { id: 'ch-2', number: '02', title: 'Kyoto in November', subtitle: 'The quiet between temples', excerpt: 'Maple leaves burn red against temple walls. Tourists cluster at Kinkaku-ji; the real Kyoto lives in the side streets.', image: '', location: 'Kansai, Japan', date: 'November 2024' },
          { id: 'ch-3', number: '03', title: 'Atacama Nights', subtitle: 'The clearest sky on Earth', excerpt: 'At 8,000 feet, the Milky Way casts shadows. Astronomers come from everywhere. The desert keeps its silence.', image: '', location: 'Antofagasta, Chile', date: 'December 2024' },
        ],
      },
      gallery: {
        title: 'Photo Essay',
        subtitle: 'Masonry grid — hover for captions.',
        items: [
          { id: 'g-1', caption: 'First light over Saksun village, Streymoy', location: 'Faroe Islands' },
          { id: 'g-2', caption: 'Moss-covered drystone wall, ancient boundary', location: 'Faroe Islands' },
          { id: 'g-3', caption: 'Maple canopy at Tofuku-ji, peak autumn', location: 'Kyoto, Japan' },
          { id: 'g-4', caption: 'Zen garden raked patterns, Ryōan-ji', location: 'Kyoto, Japan' },
          { id: 'g-5', caption: 'ALMA observatory dishes, Chajnantor Plateau', location: 'Atacama, Chile' },
          { id: 'g-6', caption: 'Salt flat reflection, pre-dawn, Laguna Cejar', location: 'Atacama, Chile' },
        ],
      },
      journal: {
        title: 'Field Notes',
        subtitle: 'Brief dispatches from the road.',
        items: [
          { id: 'jn-1', date: '2024-12-15', title: 'On Altitude', excerpt: 'At 5,000 meters, water boils at 83°C. Your thoughts boil at a lower temperature too. Clarity comes with the headache.' },
          { id: 'jn-2', date: '2024-11-28', title: 'The Language of Rain', excerpt: 'In Kyoto, they have words for five kinds of rain. In English, we just say "it\'s raining." We\'re missing something.' },
          { id: 'jn-3', date: '2024-10-20', title: 'Ferry Logic', excerpt: 'The Smyril Line runs on Faroese time — which means it leaves when it\'s ready. You learn to wait, or you miss the boat.' },
        ],
      },
      newsletter: {
        title: 'The Compass Letter',
        subtitle: 'One email, every other Sunday. No spam. Just stories.',
        placeholder: 'your@email.com',
        button: 'Join 12,000+ readers',
      },
    },
  },
};

export const defaultContent = template.defaultContent;