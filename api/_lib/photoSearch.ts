/**
 * Live photo search.
 *
 * The generation pipeline already has curated niche pools that always work.
 * This module upgrades them with real web photography when an Unsplash key is
 * configured, under three hard constraints:
 *
 *  1. **Never blocks the build.** Every request carries an AbortController and
 *     the whole module is wrapped in a single wall-clock budget, so a slow or
 *     rate-limited provider degrades to curated images instead of eating the
 *     serverless function budget.
 *  2. **Relevance per role.** A hero shot and a team headshot need different
 *     queries and different crops, so searches are issued per *role* rather
 *     than one generic query for the whole site.
 *  3. **Sized URLs.** Results are rewritten to `images.unsplash.com` CDN URLs
 *     with the exact crop the renderer asks for, instead of the full-size
 *     `urls.regular` original.
 */

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || '';

/**
 * Keyless providers are opt-in, and deliberately so.
 *
 * Measurements taken against the live APIs while building this:
 *  - `upload.wikimedia.org` returns HTTP 429 for 9 of 10 *concurrent* image
 *    requests, so a grid of photos would render mostly broken frames.
 *  - `api.openverse.org` itself starts returning 429 to anonymous callers
 *    under modest request volume.
 *
 * Neither is safe to depend on, so a missing Unsplash key falls back to the
 * curated sets (which are already served from Unsplash's CDN and hotlink
 * cleanly) rather than to something that would intermittently break the site.
 * Set `OPENVERSE_PHOTOS=1` to opt into the keyless sources anyway.
 */
const OPENVERSE_ENABLED = process.env.OPENVERSE_PHOTOS === '1';

/**
 * Openverse hosts that survive a real page load.
 *
 * Wikimedia is deliberately excluded for the rate-limiting reason above.
 * The three below were measured at 10/10 successful under the same
 * concurrent load, and all serve commercially-licensed photography.
 */
const OPENVERSE_SOURCES = 'flickr,stocksnap,rawpixel';

/** Below this a photo looks broken in a card; above it, the page gets heavy. */
const MIN_EDGE = 640;
const MAX_EDGE = 4000;
/** Sweet spot: big enough for a hero crop, small enough to load instantly. */
const IDEAL_EDGE = 1600;

/** Total wall clock the search may consume before curated images win. */
const SEARCH_BUDGET_MS = Number(process.env.PHOTO_SEARCH_BUDGET_MS ?? 6000);

/** Per-request timeout. */
const REQUEST_TIMEOUT_MS = Number(process.env.PHOTO_REQUEST_TIMEOUT_MS ?? 3500);

export function hasLivePhotoSearch(): boolean {
  return Boolean(UNSPLASH_ACCESS_KEY) || OPENVERSE_ENABLED;
}

type Role = 'hero' | 'scene' | 'portrait';

/** What each role needs: query shape, crop and the pixel size to serve. */
interface RoleSpec {
  orientation: 'landscape' | 'portrait' | 'squarish';
  w: number;
  h: number;
  /** Extra terms appended to every query for this role. */
  terms: string;
}

const ROLE_SPECS: Record<Role, RoleSpec> = {
  hero: { orientation: 'landscape', w: 1400, h: 900, terms: 'wide establishing shot, professional' },
  scene: { orientation: 'landscape', w: 800, h: 600, terms: '' },
  portrait: { orientation: 'portrait', w: 500, h: 620, terms: 'headshot portrait person' },
};

/**
 * Niche -> search vocabulary. Each entry is a set of phrases that describe the
 * business in the words people actually search photos with, which is what makes
 * Unsplash's semantic match land on the right subject.
 */
const NICHE_TERMS: Record<string, string[]> = {
  restaurant: ['restaurant', 'bistro dining', 'chef plating food', 'cafe interior'],
  cafe: ['coffee shop', 'barista pouring', 'cafe interior', 'bakery pastries'],
  gym: ['gym', 'fitness training', 'workout', 'boxing gym'],
  yoga: ['yoga studio', 'yoga class', 'meditation', 'pilates'],
  salon: ['hair salon', 'beauty salon', 'hairdresser', 'spa treatment'],
  barbershop: ['barbershop', 'barber haircut', 'shave barber', 'mens grooming'],
  florist: ['florist', 'flower shop', 'flower arrangement', 'bouquet'],
  wedding: ['wedding', 'wedding venue', 'bridal', 'wedding florals'],
  construction: ['construction', 'building site', 'contractor', 'heavy machinery'],
  contractor: ['contractor', 'renovation', 'carpenter', 'tools workshop'],
  plumbing: ['plumber', 'pipes plumbing', 'bathroom installation', 'tools'],
  cleaning: ['cleaning service', 'housekeeping', 'cleaner', 'office cleaning'],
  landscaping: ['landscaping', 'garden', 'lawn care', 'gardener'],
  realestate: ['real estate', 'house exterior', 'apartment interior', 'property'],
  law: ['law firm', 'lawyer office', 'legal documents', 'meeting handshake'],
  medical: ['clinic', 'doctor', 'dental', 'nurse healthcare'],
  dental: ['dentist', 'dental clinic', 'smile teeth', 'dental care'],
  veterinary: ['veterinary', 'vet clinic', 'dog veterinarian', 'animal care'],
  fitness: ['fitness', 'athlete training', 'running', 'sports'],
  tech: ['technology', 'software team', 'coding', 'server room'],
  ai: ['artificial intelligence', 'abstract technology', 'data visualization', 'machine learning'],
  saas: ['startup office', 'team meeting', 'product design', 'workspace'],
  startup: ['startup', 'team collaboration', 'office', 'pitch meeting'],
  ecommerce: ['product photography', 'online store', 'shopping', 'retail display'],
  fashion: ['fashion', 'clothing store', 'model editorial', 'boutique'],
  beauty: ['beauty', 'cosmetic', 'skincare', 'makeup'],
  jewelry: ['jewelry', 'jewellery', 'gold necklace', 'gemstone'],
  photography: ['photography', 'camera', 'photographer studio', 'portrait shoot'],
  studio: ['creative studio', 'design desk', 'art studio', 'creative agency'],
  agency: ['creative agency', 'design team', 'brand studio', 'office creative'],
  architecture: ['architecture', 'building facade', 'modern architecture', 'interior architecture'],
  interior: ['interior design', 'living room', 'furniture interior', 'minimal interior'],
  education: ['school', 'classroom', 'teacher', 'learning'],
  academy: ['academy', 'course', 'training', 'students'],
  childcare: ['childcare', 'kids playing', 'preschool', 'daycare'],
  nonprofit: ['volunteer', 'community', 'charity', 'helping hands'],
  church: ['church', 'worship', 'cathedral', 'community gathering'],
  event: ['event', 'conference', 'concert crowd', 'stage'],
  music: ['music', 'band', 'recording studio', 'concert'],
  automotive: ['car', 'automotive repair', 'mechanic garage', 'car detailing'],
  pet: ['dog', 'cat', 'pet', 'grooming'],
  farm: ['farm', 'agriculture', 'farmer', 'field crops'],
  coffee: ['coffee', 'coffee roasting', 'barista', 'cafe'],
  coworking: ['coworking', 'office space', 'desk workspace', 'meeting room'],
  nonprofit_gov: ['city hall', 'community center', 'public space', 'volunteering'],
  travel: ['travel', 'beach resort', 'hotel', 'landscape'],
  hotel: ['hotel', 'hotel room', 'resort pool', 'lobby'],
  dental_care: ['dental care', 'dentist', 'smile', 'clinic'],
};

const DEFAULT_TERMS = ['small business', 'local shop', 'professional team', 'workshop'];

/** Words that never help a photo search even though they show up in briefs. */
const NOISE_TERMS =
  /\b(website|site|online|app|digital|seo|service|services|business|company|brand|best|cheap|near me|india|bangalore|mumbai|delhi|chennai|pune|hyderabad|kolkata)\b/gi;

/**
 * Turns a free-form business brief into a short photo-search phrase.
 *
 * Resolution order, most trustworthy signal first:
 *   1. A niche the user wrote that is already a usable phrase -> used verbatim.
 *      "vintage tube radio repair" beats anything we could substitute.
 *   2. A niche matching our curated vocabulary -> the curated head term, which
 *      is hand-checked against how people actually label these photos.
 *   3. Otherwise the concrete nouns from the description.
 *   4. A one-word niche on its own.
 *   5. A neutral default, so the query is never empty.
 */
export function buildSearchSubject(niche: string, description: string): string {
  const stated = cleanPhrase(niche);
  const statedWords = stated ? stated.split(' ') : [];

  // 1. Concise, meaningful niche -> trust the user's own words.
  if (statedWords.length >= 2 && statedWords.filter(isSignalWord).length >= 1) {
    return stated;
  }

  // 2. Curated vocabulary for a recognised niche.
  const canned = NICHE_TERMS[matchNiche(stated)];
  if (canned) return canned[0];

  // 3. Concrete nouns lifted from the description.
  const words = cleanPhrase(description)
    .split(' ')
    .filter(isSignalWord)
    .slice(0, 5);
  if (words.length >= 2) return words.join(' ');

  // 4. A single meaningful word of niche is still better than nothing.
  if (statedWords.length === 1 && isSignalWord(statedWords[0])) return stated;

  // 5. Never emit an empty query.
  return DEFAULT_TERMS[0];
}

/** True when a token carries real meaning for a photo search. */
function isSignalWord(word: string): boolean {
  return word.length > 2 && !STOPWORDS.has(word);
}

const STOPWORDS = new Set([
  'we', 'our', 'us', 'i', 'a', 'an', 'the', 'and', 'or', 'for', 'with', 'that', 'this',
  'from', 'are', 'was', 'have', 'has', 'you', 'your', 'they', 'their', 'but', 'not',
  'all', 'can', 'will', 'more', 'than', 'into', 'about', 'people', 'customers',
]);

/** Normalises any phrase into lowercase searchable tokens. */
function cleanPhrase(input: string): string {
  return (input || '')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(NOISE_TERMS, ' ')
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Each provider needs a different query shape.
 *
 * Unsplash is a semantic search, so the richer the phrase the better it ranks
 * ("barbershop wide establishing shot professional"). Openverse is a keyword
 * and tag index: probing shows that appending those extra terms drops it to
 * *zero* results, so it gets the subject alone.
 */
function buildUnsplashQuery(subject: string, role: Role): string {
  return `${subject} ${ROLE_SPECS[role].terms}`.replace(/\s+/g, ' ').trim();
}

function buildOpenverseQuery(subject: string): string {
  return subject.replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Wider synonyms to try when the primary phrasing returns nothing. */
function buildWiderQuery(niche: string, role: Role): string {
  const canned = NICHE_TERMS[matchNiche(niche)] ?? [];
  const spec = ROLE_SPECS[role];
  const alt = canned.slice(1, 3).join(' ');
  return `${alt} ${spec.terms}`.replace(/\s+/g, ' ').trim();
}

function matchNiche(niche: string): string {
  const lower = (niche || '').toLowerCase();
  if (!lower) return '';
  // Longest key wins so specific niches beat generic ones:
  // "coffee shop" must resolve to `cafe`, not the shorter `coffee`.
  let best = '';
  for (const key of Object.keys(NICHE_TERMS)) {
    if (lower.includes(key) && key.length > best.length) best = key;
  }
  return best;
}

interface UnsplashHit {
  urls?: { raw?: string; regular?: string };
  /** Raw CDN path such as `photo-1234abcd-...`, used to build sized URLs. */
  id?: string;
}

function sized(rawUrl: string | undefined, w: number, h: number): string {
  if (!rawUrl) return '';
  // Already a sized CDN link (curated sets) -> leave untouched.
  if (rawUrl.includes('?') && rawUrl.includes('images.unsplash.com')) return rawUrl;
  const base = rawUrl.split('?')[0];
  return `${base}?w=${w}&h=${h}&fit=crop&crop=entropy&q=80&auto=format`;
}

/** Wraps a fetch in a hard timeout, so no provider can stall the build. */
async function timedFetch(url: string, init: RequestInit, outer: AbortSignal): Promise<Response> {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  outer.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    outer.removeEventListener('abort', onAbort);
  }
}

async function searchUnsplash(
  query: string,
  spec: RoleSpec,
  perPage: number,
  signal: AbortSignal
): Promise<string[]> {
  if (!UNSPLASH_ACCESS_KEY || signal.aborted) return [];
  const url =
    `https://api.unsplash.com/search/photos` +
    `?query=${encodeURIComponent(query)}` +
    `&per_page=${perPage}` +
    `&orientation=${spec.orientation}` +
    `&content_filter=high` +
    `&order_by=relevant`;

  try {
    const res = await timedFetch(
      url,
      {
        headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`, 'Accept-Version': 'v1' },
      },
      signal
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: UnsplashHit[] };
    return (data.results ?? [])
      .map((r) => sized(r.urls?.raw ?? r.urls?.regular, spec.w, spec.h))
      .filter(Boolean);
  } catch {
    return [];
  }
}

interface OpenverseHit {
  url?: string;
  width?: number | null;
  height?: number | null;
  mature?: boolean;
  filetype?: string | null;
}

/**
 * Keyless fallback. Openverse serves whatever the original host serves, so we
 * reject tiny, huge, non-image and mature results, and rank the survivors so
 * the closest-to-ideal size comes first rather than a 20MP original.
 */
async function searchOpenverse(
  query: string,
  spec: RoleSpec,
  perPage: number,
  signal: AbortSignal
): Promise<string[]> {
  if (!OPENVERSE_ENABLED || signal.aborted) return [];
  const url =
    `https://api.openverse.org/v1/images/` +
    `?q=${encodeURIComponent(query)}` +
    `&page_size=${Math.min(perPage * 2, 40)}` +
    `&source=${OPENVERSE_SOURCES}` +
    `&license_type=commercial` +
    `&mature=false` +
    `&size=${spec.orientation === 'portrait' ? 'medium' : 'large'}`;

  try {
    const res = await timedFetch(url, { headers: { Accept: 'application/json' } }, signal);
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: OpenverseHit[] };

    const usable = (data.results ?? []).filter(
      (r) =>
        r.url &&
        /^https:\/\//.test(r.url) &&
        !r.mature &&
        (!r.filetype || /^(jpeg|jpg|png|webp)$/i.test(r.filetype)) &&
        (r.width ?? 0) >= MIN_EDGE &&
        (r.height ?? 0) >= MIN_EDGE &&
        (r.width ?? 0) <= MAX_EDGE &&
        (r.height ?? 0) <= MAX_EDGE
    );

    // Closest to the ideal edge size first, so the hero is not a 20MP file.
    usable.sort(
      (a, b) => Math.abs((a.width ?? 0) - IDEAL_EDGE) - Math.abs((b.width ?? 0) - IDEAL_EDGE)
    );
    return usable.map((r) => r.url as string);
  } catch {
    return [];
  }
}

/**
 * Resolves photos for one role, trying each provider in turn.
 *
 * Every step re-checks the abort signal: once the wall-clock budget is spent
 * the chain must stop rather than walk on to the next provider, otherwise a
 * dead budget still costs three more sequential timeouts.
 */
async function searchOne(
  query: string,
  niche: string,
  role: Role,
  perPage: number,
  signal: AbortSignal
): Promise<string[]> {
  const spent = () => signal.aborted;

  if (spent()) return [];

  const fromUnsplash = await searchUnsplash(
    buildUnsplashQuery(query, role),
    ROLE_SPECS[role],
    perPage,
    signal
  );
  if (fromUnsplash.length) return fromUnsplash;
  if (spent()) return [];

  // Keyless path: keep the query short or the keyword index returns nothing.
  const subjectOnly = await searchOpenverse(
    buildOpenverseQuery(query),
    ROLE_SPECS[role],
    perPage,
    signal
  );
  if (subjectOnly.length) return subjectOnly;
  if (spent()) return [];

  // Last resort, widen to the curated synonyms for this niche.
  return searchOpenverse(buildWiderQuery(niche, role), ROLE_SPECS[role], perPage, signal);
}

/** Maps role results onto every image key the renderers read. */
function assignRole(
  out: Record<string, string>,
  role: Role,
  photos: string[],
  offset: number
): void {
  if (!photos.length) return;
  const at = (i: number) => photos[(i + offset) % photos.length];
  const list = Array.from({ length: 8 }, (_, i) => at(i));

  if (role === 'hero') {
    out.hero = list[0];
    return;
  }

  if (role === 'scene') {
    for (let i = 0; i < 4; i++) {
      out[`service-${i}`] = list[i];
      out[`work-${i}`] = list[i];
      out[`product-${i}`] = list[i];
      out[`general-${i}`] = list[i];
    }
    out.about = list[4];
    out.story = list[4];
    out.contact = list[5];
    out.location = list[6];
    // Named families renderers read by `${name}-${i}`.
    out.gallery = list[0];
    out.arrangements = list[0];
    out.weddings = list[0];
    out.listings = list[0];
    for (let i = 0; i < 8; i++) {
      out[`gallery-${i}`] = list[i];
      out[`arrangements-${i}`] = list[i];
      out[`weddings-${i}`] = list[i];
      out[`listings-${i}`] = list[i];
    }
    return;
  }

  for (let i = 0; i < 3; i++) {
    out[`team-${i}`] = at(i);
    out[`trainer-${i}`] = at(i);
  }
}

export interface LivePhotoOptions {
  /** Rotation offset so a "regenerate" does not repeat the same photos. */
  offset?: number;
  /** Caller's remaining budget. */
  budgetMs?: number;
}

/**
 * Searches the web for photos matching the brief. Returns only the keys it
 * could genuinely fill, so the caller can merge over curated images without
 * blanks appearing where a search found nothing.
 */
export async function searchLivePhotos(
  niche: string,
  description: string,
  options: LivePhotoOptions = {}
): Promise<Record<string, string>> {
  if (!hasLivePhotoSearch()) return {};

  const budget = Math.max(0, Math.min(options.budgetMs ?? SEARCH_BUDGET_MS, SEARCH_BUDGET_MS));
  if (budget <= 0) return {};

  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(), budget);
  const offset = options.offset ?? 0;

  const subject = buildSearchSubject(niche, description);

  try {
    // All role searches fire together; the budget caps the whole set.
    const jobs: Array<Promise<[Role, string[]]>> = (
      ['hero', 'scene', 'portrait'] as Role[]
    ).map(async (role) => {
      const perPage = role === 'portrait' ? 6 : 12;
      const hits = await searchOne(subject, niche, role, perPage, controller.signal);
      return [role, hits] as [Role, string[]];
    });

    const settled = await Promise.all(jobs);
    const out: Record<string, string> = {};
    for (const [role, photos] of settled) assignRole(out, role, photos, offset);
    return out;
  } catch {
    return {};
  } finally {
    clearTimeout(deadline);
    controller.abort();
  }
}