import { describe, it, expect, vi } from 'vitest';
import { searchLivePhotos, buildSearchSubject, hasLivePhotoSearch } from '../api/_lib/photoSearch';

/**
 * These hit the real photo APIs. They are the only way to prove that the
 * "scrape the right photo from the web" path genuinely works rather than just
 * type-checking, so they run by default. Set PHOTO_LIVE=0 to skip in CI.
 */
const LIVE = process.env.PHOTO_LIVE !== '0';

describe.runIf(LIVE)('live photo search (network)', () => {
  it('only claims a live source when one is actually configured', async () => {
    // Openverse is opt-in because it rate-limits anonymous callers, so a bare
    // checkout must report "no live source" and lean on the curated sets.
    const unsplash = Boolean(process.env.UNSPLASH_ACCESS_KEY);
    const openverse = process.env.OPENVERSE_PHOTOS === '1';
    expect(hasLivePhotoSearch()).toBe(unsplash || openverse);
  });

  it.runIf(LIVE && (process.env.UNSPLASH_ACCESS_KEY || process.env.OPENVERSE_PHOTOS === '1'))(
    'fetches a real hero photo for a written brief',
    async () => {
      const photos = await searchLivePhotos('barbershop', 'classic cuts and hot towel shaves');
      expect(photos.hero, 'no hero photo returned').toBeTruthy();
      expect(photos.hero).toMatch(/^https:\/\//);
    },
    20000
  );

  it('never returns a malformed URL', async () => {
    const photos = await searchLivePhotos('dentist', 'family dental care');
    for (const [key, value] of Object.entries(photos)) {
      expect(value, key).toMatch(/^https:\/\/\S+$/);
    }
  }, 20000);

  it('respects its wall-clock budget under an impossible deadline', async () => {
    const started = Date.now();
    const photos = await searchLivePhotos('plumber', 'emergency callouts', { budgetMs: 1 });
    // Either it finished in time or it degraded to an empty result - both are
    // correct. What must never happen is blowing through the deadline.
    expect(Date.now() - started).toBeLessThan(3000);
    expect(typeof photos).toBe('object');
  }, 20000);

  it('degrades gracefully for a nonsense brief instead of throwing', async () => {
    await expect(searchLivePhotos('zzqx', '!!! ??? <<>> asdfghjkl')).resolves.toBeTypeOf('object');
  }, 20000);
});

describe('provider gating', () => {
  it('reports no live source when every provider is switched off', async () => {
    vi.stubEnv('UNSPLASH_ACCESS_KEY', '');
    vi.stubEnv('OPENVERSE_PHOTOS', '0');
    vi.resetModules();
    const fresh = await import('../api/_lib/photoSearch');
    expect(fresh.hasLivePhotoSearch()).toBe(false);
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('returns an empty map instead of throwing when providers are off', async () => {
    vi.stubEnv('UNSPLASH_ACCESS_KEY', '');
    vi.stubEnv('OPENVERSE_PHOTOS', '0');
    vi.resetModules();
    const fresh = await import('../api/_lib/photoSearch');
    await expect(fresh.searchLivePhotos('barbershop', 'cuts')).resolves.toEqual({});
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('enables the keyless path only on an explicit opt-in', async () => {
    vi.stubEnv('UNSPLASH_ACCESS_KEY', '');
    vi.stubEnv('OPENVERSE_PHOTOS', '1');
    vi.resetModules();
    const fresh = await import('../api/_lib/photoSearch');
    expect(fresh.hasLivePhotoSearch()).toBe(true);
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('treats a non-"1" opt-in value as off, so a stray flag cannot break builds', async () => {
    vi.stubEnv('UNSPLASH_ACCESS_KEY', '');
    vi.stubEnv('OPENVERSE_PHOTOS', 'true');
    vi.resetModules();
    const fresh = await import('../api/_lib/photoSearch');
    expect(fresh.hasLivePhotoSearch()).toBe(false);
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('builds a subject for every kind of input without throwing', () => {
    const inputs: [string, string][] = [
      ['', ''],
      ['   ', '   '],
      ['a', 'b'],
      ['<script>alert(1)</script>', '"><img src=x onerror=alert(1)>'],
      ['café naïve', 'résumé studio'],
      ['x'.repeat(500), 'y'.repeat(500)],
    ];
    for (const [n, d] of inputs) {
      const subject = buildSearchSubject(n, d);
      expect(typeof subject).toBe('string');
      expect(subject.length).toBeLessThan(2000);
      expect(subject).not.toMatch(/[<>]/);
    }
  });
});