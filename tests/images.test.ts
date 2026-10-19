import { describe, it, expect } from 'vitest';
import { buildCuratedImages } from '../api/_lib/images';
import { getAllTemplates } from '../src/templates/index';
import { getSectionImage, getSectionImages } from '../src/lib/images';

const NICHE_SAMPLES = [
  'coffee shop',
  'restaurant',
  'gym',
  'law firm',
  'ai startup',
  'barbershop',
  'florist',
  'wedding planner',
  'plumbing company',
  'dentist',
  'boutique',
  'accounting firm',
  'landscaping',
  'something nobody has ever heard of',
];

/**
 * Every image key a renderer can ask for. `buildCuratedImages` has to fill
 * all of them, because a missing key means a blank frame in the preview and a
 * broken `<img>` in the exported site.
 */
const REQUIRED_KEYS = [
  'hero',
  'about',
  'story',
  'contact',
  'location',
  ...[0, 1, 2, 3].flatMap((i) => [`service-${i}`, `work-${i}`, `product-${i}`, `general-${i}`]),
  ...[0, 1, 2].flatMap((i) => [`team-${i}`, `trainer-${i}`]),
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [`gallery-${i}`]),
];

describe('image pipeline - every niche gets a complete picture set', () => {
  for (const niche of NICHE_SAMPLES) {
    it(`fills every image key for "${niche}"`, () => {
      const map = buildCuratedImages(niche, [], 0);
      for (const key of REQUIRED_KEYS) {
        expect(map[key], `${niche} is missing "${key}"`).toBeTruthy();
      }
    });

    it(`only emits real absolute image URLs for "${niche}"`, () => {
      const map = buildCuratedImages(niche, [], 0);
      for (const [key, value] of Object.entries(map)) {
        expect(value, `${niche}/${key} is empty`).toBeTruthy();
        expect(value, `${niche}/${key} is not a URL`).toMatch(/^https:\/\//);
      }
    });

    it(`serves CDN-sized URLs for "${niche}" so pages stay light`, () => {
      const map = buildCuratedImages(niche, [], 0);
      expect(map.hero).toContain('images.unsplash.com');
      expect(map.hero).toMatch(/[?&]w=/);
    });
  }

  it('rotates photos on regenerate instead of repeating them', () => {
    const a = buildCuratedImages('restaurant', [], 0);
    const b = buildCuratedImages('restaurant', [], 1);
    expect(a['service-0']).not.toBe(b['service-0']);
  });

  it('falls back to a generic set for an unknown niche', () => {
    const map = buildCuratedImages('zzz unknown', [], 0);
    expect(map.hero).toBeTruthy();
    for (const key of REQUIRED_KEYS) expect(map[key], key).toBeTruthy();
  });

  it('resolves images through the renderer helper without gaps', () => {
    const config = {
      brandName: 'X',
      tagline: '',
      description: '',
      ctaPrimary: '',
      ctaSecondary: '',
      niche: 'gym',
      theme: { background: '#fff', foreground: '#000', accent: '#f00', muted: '#888' },
      sections: {},
      imagePrompts: buildCuratedImages('gym', [], 0),
    };
    expect(getSectionImage(config, 'hero', 0, 'fb')).not.toBe('fb');
    expect(getSectionImages(config, 'gallery', 4).every(Boolean)).toBe(true);
  });

  it('prefers a user-uploaded photo over the fetched one', () => {
    const base = buildCuratedImages('gym', [], 0);
    const config = {
      brandName: 'X',
      tagline: '',
      description: '',
      ctaPrimary: '',
      ctaSecondary: '',
      niche: 'gym',
      theme: { background: '#fff', foreground: '#000', accent: '#f00', muted: '#888' },
      sections: {},
      imagePrompts: { ...base, hero: 'data:image/jpeg;base64,AAA' },
    };
    expect(getSectionImage(config, 'hero', 0, 'fb')).toBe('data:image/jpeg;base64,AAA');
  });

  it('honours the template section list it is handed', () => {
    for (const t of getAllTemplates()) {
      const map = buildCuratedImages('general business', t.metadata.sections, 0);
      expect(Object.keys(map).length, t.metadata.id).toBeGreaterThan(10);
    }
  });
});