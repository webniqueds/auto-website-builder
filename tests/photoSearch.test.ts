import { describe, it, expect } from 'vitest';
import { buildSearchSubject } from '../api/_lib/photoSearch';

describe('buildSearchSubject - turning a written brief into a photo query', () => {
  it("uses the user's own niche words when they are already a usable phrase", () => {
    expect(buildSearchSubject('coffee shop', 'we sell beans')).toBe('coffee shop');
    expect(buildSearchSubject('Indian Restaurant', '')).toBe('indian restaurant');
    expect(buildSearchSubject('MODERN GYM', '')).toBe('modern gym');
    expect(buildSearchSubject('Boutique / Fashion', '')).toBe('boutique fashion');
  });

  it('falls back to curated vocabulary for a single-word niche', () => {
    expect(buildSearchSubject('barbershop', 'men hair cuts')).toBe('barbershop');
    expect(buildSearchSubject('plumbing', 'leaks and drains')).toBe('plumber');
    expect(buildSearchSubject('florist', '')).toBe('florist');
  });

  it('reads the concrete nouns out of a free-form brief', () => {
    const subject = buildSearchSubject('', 'We restore vintage tube radios in our workshop');
    expect(subject).toContain('vintage');
    expect(subject).toContain('radios');
  });

  it('strips marketing filler and URLs that pollute relevance', () => {
    const subject = buildSearchSubject(
      'bespoke',
      'best online website for cheap dental clinic near me https://example.com'
    );
    expect(subject).not.toMatch(/website|online|best|cheap|near me|example/);
    expect(subject.length).toBeGreaterThan(0);
  });

  it('never returns an empty query, even for junk input', () => {
    for (const [niche, description] of [
      ['', ''],
      ['', '!!! ???'],
      ['', 'the of and we us'],
      ['', 'we are the best for you and our customers'],
      ['   ', '...'],
    ]) {
      expect(buildSearchSubject(niche, description).trim().length).toBeGreaterThan(0);
    }
  });

  it('never emits stopwords or filler as the whole query', () => {
    const subject = buildSearchSubject('', 'we are the best for you and our customers');
    for (const stop of ['the', 'and', 'for', 'our', 'customers', 'you']) {
      expect(subject.split(' ')).not.toContain(stop);
    }
  });

  it('is deterministic, so a regenerate does not silently drift', () => {
    const a = buildSearchSubject('law firm', 'family and property disputes');
    const b = buildSearchSubject('law firm', 'family and property disputes');
    expect(a).toBe(b);
  });
});