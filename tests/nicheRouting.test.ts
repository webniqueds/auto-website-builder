import { describe, it, expect } from 'vitest';
import { findNicheKey, buildCuratedImages } from '../api/_lib/images';

/** Every curated pool that actually has photography behind it. */
const POOL_KEYS = [
  'coffee shop', 'architecture studio', 'gym', 'restaurant', 'ai startup',
  'interior design', 'fashion brand', 'photography studio', 'law firm', 'medical',
];

describe('niche routing', () => {
  it('never sends a real business to the generic fallback', () => {
    // These are the niches a small-business builder actually sees.
    const REAL_NICHES = [
      'barbershop', 'hair salon', 'beauty salon', 'spa', 'nails', 'tattoo',
      'cafe', 'bakery', 'bubble tea', 'restaurant', 'food truck', 'catering',
      'dental clinic', 'doctor', 'physiotherapy', 'veterinary', 'optometrist',
      'plumber', 'electrician', 'cleaning service', 'landscaping', 'pest control',
      'auto repair', 'car detailing', 'driving school', 'solar installer',
      'tutoring', 'preschool', 'music school', 'dance academy',
      'pet grooming', 'dog boarding', 'barbers', 'jewelry', 'candle maker',
      'boutique', 'interior designer', 'furniture maker', 'farm shop', 'garden centre',
      'law firm', 'accounting', 'insurance', 'financial advisor',
      'yoga studio', 'pilates', 'crossfit', 'gym',
      'wedding planner', 'florist', 'photographer', 'hotel', 'travel agency',
      'coworking', 'consulting', 'recruitment agency',
    ];
    for (const niche of REAL_NICHES) {
      expect(findNicheKey(niche), `"${niche}" fell back to generic stock`).not.toBe('default');
    }
  });

  it('does not match keywords inside unrelated words', () => {
    // The original bug: substring matching sent every "hair" business, and
    // every "nails" business, to the AI-startup pool because "ai" appears
    // inside "hair". Word-boundary matching is what prevents a repeat.
    expect(findNicheKey('hair salon')).not.toBe('ai startup');
    expect(findNicheKey('nails')).not.toBe('ai startup');
    expect(findNicheKey('retail store')).not.toBe('ai startup');
    expect(findNicheKey('candle maker')).not.toBe('ai startup');
    // "ai" must only win when it is a real standalone token.
    expect(findNicheKey('AI startup')).toBe('ai startup');
    expect(findNicheKey('artificial intelligence company')).toBe('ai startup');
  });

  it('prefers the more specific pool when two could match', () => {
    expect(findNicheKey('coffee shop')).toBe('coffee shop');
    expect(findNicheKey('cafe')).toBe('coffee shop');
    expect(findNicheKey('law firm')).toBe('law firm');
    expect(findNicheKey('dental clinic')).toBe('medical');
  });

  it('does not let a generic word hijack the routing', () => {
    // "studio" on its own said nothing about the business, so it used to drag
    // every "yoga studio" into the photography pool.
    expect(findNicheKey('yoga studio')).toBe('gym');
    expect(findNicheKey('fitness studio')).toBe('gym');
    // The specific compounds still resolve to the creative pool.
    expect(findNicheKey('recording studio')).toBe('photography studio');
    expect(findNicheKey('photo studio')).toBe('photography studio');
    expect(findNicheKey('dance studio')).toBe('photography studio');
  });

  it('handles compound forms', () => {
    expect(findNicheKey('barbershop')).toBe(findNicheKey('barber'));
    expect(findNicheKey('auto repair')).not.toBe('default');
    expect(findNicheKey('plumbing services')).not.toBe('default');
  });

  it('is case and punctuation insensitive', () => {
    const a = findNicheKey('Indian Restaurant!');
    const b = findNicheKey('  indian   restaurant  ');
    expect(a).toBe(b);
    expect(a).toBe('restaurant');
  });

  it('falls back safely for empty or unknown input', () => {
    expect(findNicheKey('')).toBe('default');
    expect(findNicheKey('   ')).toBe('default');
    expect(findNicheKey('zzzqqq')).toBe('default');
  });

  it('only ever routes to a pool that has real photography', () => {
    const probes = [
      'salon', 'gym', 'cafe', 'lawyer', 'clinic', 'boutique', 'builder',
      'photographer', 'furniture', 'startup', 'barbershop', 'plumber',
    ];
    for (const n of probes) {
      expect(POOL_KEYS, `${n} routed to a pool with no photos`).toContain(findNicheKey(n));
    }
  });
});

describe('routed niches produce distinct photography', () => {
  it('does not serve one photo to every niche', () => {
    const heroes = new Map<string, string[]>();
    for (const n of ['barbershop', 'dental clinic', 'plumber', 'law firm', 'boutique', 'cafe']) {
      const h = buildCuratedImages(n, [], 0).hero;
      heroes.set(n, [h]);
    }
    // Different businesses should not all end up with the same hero image.
    expect(new Set([...heroes.values()].map((v) => v[0])).size).toBeGreaterThan(3);
  });
});