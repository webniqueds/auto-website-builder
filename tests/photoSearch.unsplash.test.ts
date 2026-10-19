import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

/** Minimal Unsplash payload shape. */
const unsplashPayload = (n: number) => ({
  results: Array.from({ length: n }, (_, i) => ({
    urls: { raw: `https://images.unsplash.com/photo-${i}` },
  })),
});

describe('Unsplash live search (mocked transport)', () => {
  beforeEach(() => {
    // The module reads its keys once at import time, so both the env and the
    // module cache have to be reset together for each test.
    vi.stubEnv('UNSPLASH_ACCESS_KEY', 'test-key');
    vi.stubEnv('OPENVERSE_PHOTOS', '0');
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('sends the access key and returns resized CDN URLs', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push(String(url));
      const headers = (init?.headers ?? {}) as Record<string, string>;
      expect(headers.Authorization).toBe('Client-ID test-key');
      return { ok: true, json: async () => unsplashPayload(12) } as Response;
    });

    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    const photos = await searchLivePhotos('barbershop', 'classic cuts');

    expect(calls.length).toBeGreaterThan(0);
    expect(photos.hero).toContain('images.unsplash.com');
    // Every URL must be cropped and sized, never the raw full-size original.
    expect(photos.hero).toMatch(/[?&]w=1400/);
    expect(photos.hero).toMatch(/[?&]h=900/);
    expect(photos.hero).toMatch(/fit=crop/);
    for (const url of Object.values(photos)) {
      expect(url).toMatch(/[?&]w=\d+/);
      expect(url).toMatch(/q=80/);
    }
  });

  it('fills every key the renderers read', async () => {
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      json: async () => unsplashPayload(12),
    }) as Response);

    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    const photos = await searchLivePhotos('restaurant', 'seasonal plates');

    for (const key of [
      'hero', 'about', 'story', 'contact', 'location',
      'service-0', 'work-0', 'product-0', 'general-0',
      'team-0', 'trainer-0', 'gallery-0', 'arrangements-0',
      'weddings-0', 'listings-0',
    ]) {
      expect(photos[key], `missing ${key}`).toBeTruthy();
    }
  });

  it('issues a different crop size per role', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      urls.push(String(url));
      return { ok: true, json: async () => unsplashPayload(8) } as Response;
    });

    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    const photos = await searchLivePhotos('florist', 'bouquets');

    // The hero is a wide crop, a team shot is a portrait crop.
    expect(photos.hero).toMatch(/h=900/);
    expect(photos['team-0']).toMatch(/h=620/);
    expect(urls.some((u) => u.includes('orientation=landscape'))).toBe(true);
    expect(urls.some((u) => u.includes('orientation=portrait'))).toBe(true);
  });

  it('uses different subject matter for each role query', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      urls.push(decodeURIComponent(String(url)));
      return { ok: true, json: async () => unsplashPayload(8) } as Response;
    });

    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    await searchLivePhotos('restaurant', '');

    const queries = urls.map((u) => u.split('query=')[1]?.split('&')[0] ?? '');
    expect(queries.some((q) => q.includes('restaurant'))).toBe(true);
    expect(queries.some((q) => q.includes('headshot'))).toBe(true);
  });

  it('returns an empty map when the provider errors, never throws', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new Error('network down');
    });
    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    await expect(searchLivePhotos('restaurant', '')).resolves.toEqual({});
  });

  it('returns an empty map on a non-2xx response', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false, status: 429 } as Response));
    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    await expect(searchLivePhotos('restaurant', '')).resolves.toEqual({});
  });

  it('aborts and gives up when the provider hangs past the budget', async () => {
    let issued = 0;
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      issued += 1;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      });
    });
    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    const started = Date.now();
    await expect(
      searchLivePhotos('restaurant', '', { budgetMs: 300 })
    ).resolves.toBeTypeOf('object');
    const elapsed = Date.now() - started;

    // The hard requirement: never exceed the budget by more than a margin.
    expect(elapsed).toBeLessThan(2000);
    // And once aborted, the fallback chain must not keep issuing requests.
    expect(issued).toBeLessThanOrEqual(3);
  }, 15000);

  it('rotates results on a regenerate so photos are not identical', async () => {
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      json: async () => unsplashPayload(12),
    }) as Response);

    const { searchLivePhotos } = await import('../api/_lib/photoSearch');
    const first = await searchLivePhotos('gym', '', { offset: 0 });
    const second = await searchLivePhotos('gym', '', { offset: 1 });
    expect(first['service-0']).not.toBe(second['service-0']);
  });
});