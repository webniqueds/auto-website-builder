import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getApiTemplate } from './_lib/templates.js';
import { buildCuratedImages } from './_lib/images.js';
import { searchLivePhotos } from './_lib/photoSearch.js';
import { runParser, runModifier, runPlacer } from './_lib/agents.js';
import type { SiteBrief } from './_lib/intake.js';
import { checkAllowance, allowanceMessage } from './_lib/guestLimit.js';
import { isAdminRequest } from './_lib/adminAuth.js';
import { getVerifiedUserId } from './_lib/auth.js';
import {
  trySpendCredits,
  CREDIT_COST_WEBSITE,
  insufficientCreditsMessage,
} from './_lib/credits.js';
import { enhancePrompt } from './_lib/promptEnhancer.js';

export const SYSTEM_PROMPT = `You are a world-class copywriter and content strategist. You tailor a website's existing content to a specific business.

You will receive:
- NICHE: the industry of the business
- EXTRACTED: content the owner already wrote, recovered from their brief
- BASELINE: the current content of the site, as a JSON object

Return ONE valid JSON object that is a PARTIAL EDIT of the BASELINE.

How partial edits work:
- Only include the fields whose content should CHANGE for this business.
- Every field you omit keeps its current value from the BASELINE automatically.
- If an entire section already fits the business, omit it entirely — do not restate it.
- Arrays: include only the items you want to change. Omitted items keep their defaults.

THE EXTRACTED BLOCK IS THE OWNER'S OWN WORDS. It is source material, not a suggestion:
- Headline, sub-headline, call-to-action, testimonial quotes, testimonial author names, service and feature names, phone numbers, emails and addresses MUST be reproduced EXACTLY. Never shorten, reword, translate, invent or drop them.
- If the owner wrote a call-to-action, the button label MUST match it word for word.
- If the owner listed services, features or reasons, keep every single one. Do not replace them with generic claims.
- Square brackets such as [Clinic Name] or [Number] are placeholders the owner left unfilled. Replace each with a realistic invented value. NEVER print the brackets.

RULES:
1. Match the BASELINE structure exactly. Do not add or remove keys. Do not invent new section names.
2. Every field you DO include must be realistic, specific, compelling content FOR THIS BUSINESS AND NICHE. No lorem ipsum, no leftover placeholder text.
3. BE SHORT. This runs over a live API with a time budget, so brevity is a feature:
   - tagline: 3-5 words. Section headings: 2-4 words. Buttons/CTA: use the owner's exact wording.
   - descriptions/testimonials: ONE short sentence, at most 12 words each. No filler, no fluff.
4. When a field has an allowed-list comment (e.g. "pick one of: ..."), choose the most fitting value from that list.
5. Never output URLs, image links, HTML, or code. Images are assigned automatically.
6. brandName: use the extracted business name if present, otherwise invent a believable business name for the niche.
7. Numbers must be plain numbers (e.g. 2021, 120) without units or commas.
8. Return ONLY the JSON object. No markdown fences, no explanation.
9. Output compact JSON: no pretty-printing, no indentation, no line breaks, no commentary before or after. Start writing the JSON object as the very first character.
10. Every extra token you generate delays the result. Change only what needs changing — the BASELINE already contains good content.`;

// The system prompt enforces very short content and partial edits, so a
// typical response is now only the changed fields (~150-350 tokens) instead
// of a full site rebuild. 800 gives safe headroom without letting models pad.
const OUTPUT_TOKEN_BUDGET = 800;

// Used on regeneration so each fresh attempt is clearly different from before.
const VARIATION_DIRECTIONS = [
  '',
  'Reframe the brand around a different angle: focus on craft, artisans and hands-on quality.',
  'Adopt a bold, energetic voice with punchy, confident phrasing and stronger claims.',
  'Take a warm, community-first direction: emphasize people, trust, and shared experience.',
  'Lean minimal and premium: short, elegant phrasing with a refined, editorial tone.',
  'Go modern and tech-forward: emphasize innovation, convenience, and forward-thinking results.',
  'Try a playful, friendly personality with vivid, casual language and memorable specifics.',
];

function variationDirection(variation: number): string {
  const idx = Math.abs(Math.floor(variation)) % VARIATION_DIRECTIONS.length;
  return VARIATION_DIRECTIONS[idx];
}

// ============================================================
// Baseline introspection (builds a masked, type-aware spec for the LLM)
//
// Unlike a pure schema (which would show only "<string>" placeholders and
// force the model to regenerate everything), we ship the REAL default values
// as the baseline. The model sees good copy it can keep, and is told to
// return a partial edit — only the fields that should change. This slashes
// output tokens (only ~150-350 vs 600-800 for a full rebuild).
// ============================================================
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function collectEnums(sections: unknown): Map<string, Set<string>> {
  const enums = new Map<string, Set<string>>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (!isRecord(value)) return;
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'string' && v.length > 0 && v.length <= 24) {
        if (!enums.has(k)) enums.set(k, new Set());
        enums.get(k)!.add(v);
      } else if (typeof v === 'number' || typeof v === 'boolean') {
        if (!enums.has(k)) enums.set(k, new Set());
        enums.get(k)!.add(String(v));
      }
      walk(v);
    }
  };
  walk(sections);
  for (const [k, set] of enums) {
    if (set.size > 8) enums.delete(k);
  }
  return enums;
}

function jsonLiteral(v: unknown): string {
  return JSON.stringify(v);
}

function serializeSpecLines(
  value: unknown,
  enums: Map<string, Set<string>>,
  key: string | null,
  indent: string
): string[] {
  if (Array.isArray(value)) {
    const out = [];
    const head = key !== null ? `"${key}": ` : '';
    out.push(`${indent}${head}[`);
    const item = value[0];
    if (item !== undefined) {
      if (isRecord(item)) {
        out.push(...serializeSpecLines(item, enums, null, `${indent}  `));
      } else {
        out.push(`${indent}  ${jsonLiteral(item)}`);
      }
    }
    out.push(`${indent}]  // ${value.length} items in the BASELINE — keep the ones that fit, change the rest`);
    return out;
  }
  if (isRecord(value)) {
    const out = [];
    const head = key !== null ? `"${key}": ` : '';
    out.push(`${indent}${head}{`);
    for (const k of Object.keys(value)) {
      out.push(...serializeSpecLines(value[k], enums, k, `${indent}  `));
    }
    out.push(`${indent}}`);
    return out;
  }
  let note = '';
  if (key !== null && enums.has(key)) {
    note = `  // pick one of: ${[...enums.get(key)!].join(' | ')}`;
  }
  const head = key !== null ? `"${key}": ` : '';
  return [`${indent}${head}${jsonLiteral(value)}${note}`];
}

function buildSchemaSpec(defaultContent: Record<string, unknown>): string {
  const enums = collectEnums(defaultContent.sections);
  const lines: string[] = ['// BASELINE — the site current content. Return ONLY the fields to change.'];
  lines.push('{');
  if (isRecord(defaultContent.site)) {
    lines.push(...serializeSpecLines(defaultContent.site, enums, 'site', '  '));
  }
  if (isRecord(defaultContent.sections)) {
    lines.push(...serializeSpecLines(defaultContent.sections, enums, 'sections', '  '));
  }
  lines.push('}');
  return lines.join('\n');
}

// ============================================================
// Deep, type-aware merge of AI content into template defaults
// ============================================================
function mergeDeep(templateValue: unknown, aiValue: unknown): unknown {
  if (aiValue === null || aiValue === undefined) return templateValue;

  if (Array.isArray(templateValue)) {
    if (!Array.isArray(aiValue) || aiValue.length === 0) return templateValue;
    return templateValue.map((tpl, i) => {
      const av = i < aiValue.length ? aiValue[i] : undefined;
      return av === undefined ? tpl : mergeDeep(tpl, av);
    });
  }

  if (isRecord(templateValue) && isRecord(aiValue)) {
    const out: Record<string, unknown> = { ...templateValue };
    for (const k of Object.keys(templateValue)) {
      if (!(k in aiValue)) continue;
      const av = aiValue[k];
      if (av === null || av === undefined) continue;
      out[k] = mergeDeep(templateValue[k], av);
    }
    return out;
  }

  if (typeof aiValue === 'string') {
    if (typeof templateValue === 'string') {
      if (aiValue.trim() === '') return templateValue;
      return aiValue;
    }
    if (typeof templateValue === 'number') {
      const n = Number(aiValue.replace(/[^0-9.-]/g, ''));
      return Number.isFinite(n) ? n : templateValue;
    }
    return aiValue;
  }

  if (typeof aiValue === 'number' && Number.isFinite(aiValue)) {
    if (typeof templateValue === 'string') return String(aiValue);
    return aiValue;
  }

  if (typeof aiValue === 'boolean') return aiValue;

  return templateValue;
}

const IMAGE_FIELDS = new Set(['image', 'src', 'url', 'photo', 'backgroundImage', 'logo']);

function poolFor(sectionId: string): string {
  if (/team|trainer|staff/.test(sectionId)) return 'team';
  if (/work|project|portfolio|case/.test(sectionId)) return 'work';
  if (/product|menu|shop/.test(sectionId)) return 'product';
  return 'service';
}

function pickImage(imageMap: Record<string, string>, pool: string, index: number): string {
  return (
    imageMap[`${pool}-${index % 4}`] ||
    imageMap[`service-${index % 4}`] ||
    imageMap['general-0'] ||
    ''
  );
}

function fillImages(sectionId: string, deep: Record<string, unknown>, imageMap: Record<string, string>): void {
  let idx = 0;
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (!isRecord(value)) return;
    for (const [k, v] of Object.entries(value)) {
      if (IMAGE_FIELDS.has(k)) {
        if (typeof v === 'string' && (v.trim() === '' || v.includes('images.unsplash.com'))) {
          value[k] = pickImage(imageMap, poolFor(sectionId), idx);
          idx++;
        }
      } else if (typeof v === 'string' && v.includes('images.unsplash.com')) {
        value[k] = pickImage(imageMap, poolFor(sectionId), idx);
        idx++;
      }
      walk(v);
    }
  };
  walk(deep);
}

// ============================================================
// Assembly — merges AI copy into a renderer-safe SiteConfig
// ============================================================
// ============================================================
// Brief intake —  baseline seeding
//
// The user's own words are FACTS, not copy to be polished. Seeding them into
// the template baseline before the model runs means they are already in place
// even if the model returns nothing usable, times out, or decides to change
// something else entirely.
// ============================================================
/** Finds the first section a template actually has, trying each alias in order.
 * Templates name these differently (`story` vs `about`, `booking` vs
 * `contact`), so seeding has to follow the template rather than assume a name.
 */
function pickSection(
  templateDefault: Record<string, unknown>,
  aliases: string[]
): Record<string, unknown> | undefined {
  const sections = (templateDefault.sections as Record<string, unknown>) ?? {};
  for (const alias of aliases) {
    const candidate = sections[alias];
    if (isRecord(candidate)) return candidate;
  }
  return undefined;
}

/**
 * Writes extracted facts into a template's default content so the model sees
 * the real brief as the baseline it is editing.
 */
function seedBaselineWithBrief(
  templateDefault: Record<string, unknown>,
  sectionIds: string[],
  brief: SiteBrief
): void {
  const site = (templateDefault.site as Record<string, unknown>) ?? {};
  if (brief.brandName) site.brandName = brief.brandName;
  if (brief.subheadline) site.tagline = brief.subheadline;
  if (brief.cta) site.ctaPrimary = brief.cta;

  // Hero: the owner's headline and sub-headline win over the template's.
  const hero = pickSection(templateDefault, ['hero']);
  if (hero) {
    if (brief.headline) hero.title = brief.headline;
    if (brief.subheadline) hero.subtitle = brief.subheadline;
  }

  // The owner's testimonials, verbatim, in any testimonials-style section.
  if (brief.testimonials.length) {
    const target = pickSection(templateDefault, [
      'testimonials', 'reviews', 'socialProof', 'testimonial',
    ]);
    if (target) {
      const items = brief.testimonials.map((t, i) => ({
        id: `t-${i + 1}`,
        quote: t.quote,
        author: t.author,
      }));
      const existing = Array.isArray(target.items) ? target.items : [];
      target.items = [...items, ...existing].slice(0, 4);
    }
  }

  // The owner's "why choose us" points go into whichever section carries
  // reasons/features, replacing generic placeholder claims.
  if (brief.features.length) {
    const target = pickSection(templateDefault, [
      'features', 'whyChooseUs', 'highlights', 'benefits', 'advantages', 'values',
    ]);
    if (target) {
      const items = brief.features.map((f, i) => ({
        id: `feat-${i + 1}`,
        title: f.title,
        description: f.description,
      }));
      const existing = Array.isArray(target.items) ? target.items : [];
      target.items = [...items, ...existing].slice(0, 6);
    }
  }

  // Contact details the user actually supplied, in whichever section collects
  // them. Only real values are written; placeholders are left to the model.
  if (Object.keys(brief.contact).length) {
    const target = pickSection(templateDefault, [
      'contact', 'reservation', 'booking', 'location', 'cta', 'visit',
    ]);
    if (target) {
      if (brief.contact.address) target.address = brief.contact.address;
      if (brief.contact.phone) target.phone = brief.contact.phone;
      if (brief.contact.email) target.email = brief.contact.email;
    }
  }

  void sectionIds;
}

/**
 * Merges extracted prose into the template's descriptive section so the
 * owner can see their own words even before the model replies.
 */
function seedProseIntoAbout(
  templateDefault: Record<string, unknown>,
  brief: SiteBrief
): void {
  const text = brief.blocks.about?.replace(/\s+/g, ' ').trim();
  if (!text || text.length < 40) return;

  const target = pickSection(templateDefault, [
    'about', 'story', 'company', 'intro', 'overview', 'philosophy',
  ]);
  if (!target) return;

  // Templates spell the body copy differently; fill whichever exists.
  const keys = ['body', 'description', 'text', 'content', 'copy', 'paragraph'];
  const key = keys.find((k) => typeof target[k] === 'string') ?? 'body';
  const current = typeof target[key] === 'string' ? (target[key] as string) : '';
  if (current.length >= text.length) return;
  target[key] = text;
}

function assembleSiteConfig(opts: {
  aiSections: unknown;
  nimSite: unknown;
  templateDefault: Record<string, unknown>;
  sectionIds: string[];
  theme: Record<string, string>;
  imageMap: Record<string, string>;
  niche: string;
  description: string;
}): Record<string, unknown> {
  const { aiSections, nimSite, templateDefault, sectionIds, theme, imageMap, niche, description } = opts;

  const defaultSite = (templateDefault.site as Record<string, unknown>) || {};
  const site: Record<string, unknown> = { ...defaultSite };
  if (isRecord(nimSite)) {
    for (const k of Object.keys(site)) {
      const v = nimSite[k];
      if (typeof v === 'string' && v.trim() !== '') site[k] = v;
      else if (typeof v === 'number') site[k] = String(v);
    }
  }

  const templateSections = (templateDefault.sections as Record<string, unknown>) || {};
  const sections: Record<string, unknown> = {};

  for (const sectionId of sectionIds) {
    const tpl = templateSections[sectionId];
    if (!isRecord(tpl)) continue;
    const deep = JSON.parse(JSON.stringify(tpl)) as Record<string, unknown>;
    const aiSec = isRecord(aiSections) ? aiSections[sectionId] : undefined;
    if (isRecord(aiSec)) {
      const merged = mergeDeep(deep, aiSec) as Record<string, unknown>;
      fillImages(sectionId, merged, imageMap);
      sections[sectionId] = merged;
    } else {
      fillImages(sectionId, deep, imageMap);
      sections[sectionId] = deep;
    }
  }

  return {
    brandName: (site.brandName as string) || '',
    tagline: (site.tagline as string) || '',
    description: (site.description as string) || description || '',
    ctaPrimary: (site.ctaPrimary as string) || 'Get Started',
    ctaSecondary: (site.ctaSecondary as string) || 'Learn More',
    niche,
    theme,
    sections,
    imagePrompts: imageMap,
  };
}

// ============================================================
// Instant mode — rule-based starter site, no AI call (~ms)
// ============================================================
interface InstantService {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface InstantStarter {
  brandName: string;
  tagline: string;
  heroTitle: string;
  services: InstantService[];
}

function titleCaseWords(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const STOP_WORDS = new Set(['a', 'an', 'the', 'in', 'on', 'of', 'for', 'and', 'is', 'small', 'my', 'our', 'we', 'you']);

function wordsFromDescription(description: string, count: number): string[] {
  const words = description
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  return words.slice(0, count);
}

/**
 * Small curated start-packs for common niches so instant mode
 * produces believable, on-topic content instead of generic filler.
 */
const NICHES: Record<string, InstantStarter> = {
  bakery: {
    brandName: 'Golden Crust Bakery',
    tagline: 'Freshly baked every morning',
    heroTitle: 'Baked fresh, every single morning',
    services: [
      { id: 'artisan-bread', title: 'Artisan Breads', description: 'Slow-fermented loaves baked in a stone oven.', icon: 'sparkles' },
      { id: 'custom-cakes', title: 'Custom Cakes', description: 'Made-to-order cakes for every celebration.', icon: 'heart' },
      { id: 'pastries', title: 'Pastries', description: 'Butter croissants, buns, and seasonal treats.', icon: 'star' },
    ],
  },
  restaurant: {
    brandName: 'The Rustic Table',
    tagline: 'Farm-to-table dining',
    heroTitle: 'Honest food, cooked with fire',
    services: [
      { id: 'dining', title: 'Dinner Service', description: 'Seasonal tasting menus built around local farms.', icon: 'sparkles' },
      { id: 'catering', title: 'Private Catering', description: 'Family-style feasts for events and gatherings.', icon: 'truck' },
      { id: 'events', title: 'Private Events', description: 'Reserve the dining room for celebrations.', icon: 'users' },
    ],
  },
  cafe: {
    brandName: 'Morning Brew',
    tagline: 'Coffee, crafted with care',
    heroTitle: 'Slow coffee, good company',
    services: [
      { id: 'coffee', title: 'Specialty Coffee', description: 'Single-origin beans brewed to order.', icon: 'coffee' },
      { id: 'brunch', title: 'All-Day Brunch', description: 'Fresh, seasonal plates from our open kitchen.', icon: 'leaf' },
      { id: 'roasting', title: 'House Blends', description: 'Small-batch roasts available to take home.', icon: 'star' },
    ],
  },
  gym: {
    brandName: 'Iron Peak Fitness',
    tagline: 'Stronger every day',
    heroTitle: 'Train hard. Feel unstoppable.',
    services: [
      { id: 'coaching', title: 'Personal Coaching', description: 'One-on-one programming tailored to your goals.', icon: 'users' },
      { id: 'classes', title: 'Group Classes', description: 'HIIT, strength, and functional circuits daily.', icon: 'zap' },
      { id: 'nutrition', title: 'Nutrition Plans', description: 'Simple eating plans that support training.', icon: 'leaf' },
    ],
  },
  salon: {
    brandName: 'Velvet Hair Studio',
    tagline: 'Your style, refined',
    heroTitle: 'Hair that turns heads',
    services: [
      { id: 'cut', title: 'Haircuts', description: 'Precision cuts finished with a style you love.', icon: 'scissors' },
      { id: 'color', title: 'Color & Balayage', description: 'Custom shades created for your skin tone.', icon: 'palette' },
      { id: 'treatments', title: 'Treatments', description: 'Deep-repair masks and scalp therapies.', icon: 'sparkles' },
    ],
  },
  photography: {
    brandName: 'Lens & Light Studio',
    tagline: 'Capturing real moments',
    heroTitle: 'Moments, beautifully preserved',
    services: [
      { id: 'portrait', title: 'Portrait Sessions', description: 'Natural-light portraits that feel like you.', icon: 'camera' },
      { id: 'events', title: 'Event Coverage', description: 'Full-day coverage for weddings and parties.', icon: 'heart' },
      { id: 'commercial', title: 'Brand Shoots', description: 'Product and editorial imagery for your brand.', icon: 'briefcase' },
    ],
  },
  agency: {
    brandName: 'Bright Studio',
    tagline: 'We grow brands',
    heroTitle: 'Ideas that move businesses forward',
    services: [
      { id: 'strategy', title: 'Brand Strategy', description: 'Positioning, naming, and messaging that sticks.', icon: 'compass' },
      { id: 'design', title: 'Design', description: 'Identities and interfaces with real personality.', icon: 'palette' },
      { id: 'development', title: 'Development', description: 'Fast, reliable sites and web apps.', icon: 'code' },
    ],
  },
};

function deriveInstantContent(niche: string, description: string): InstantStarter {
  const lower = niche.toLowerCase();
  let pack: InstantStarter | null = null;
  if (/(bakery|baker|bread|pastr|cake|patiss)/.test(lower)) pack = NICHES.bakery;
  else if (/(restaurant|diner|bistro|eatery|grill|food|kitchen)/.test(lower)) pack = NICHES.restaurant;
  else if (/(cafe|coffee|tea|juice|smoothie)/.test(lower)) pack = NICHES.cafe;
  else if (/(gym|fitness|workout|training|crossfit|yoga|pilates)/.test(lower)) pack = NICHES.gym;
  else if (/(salon|hair|barber|spa|beaust|beaut)/.test(lower)) pack = NICHES.salon;
  else if (/(photo|photograph|camera|wedding)/.test(lower)) pack = NICHES.photography;
  else if (/(agency|studio|creative|marketing|brand|consult|design)/.test(lower)) pack = NICHES.agency;

  if (pack) return pack;

  const words = wordsFromDescription(description || niche, 2);
  const brand = words.length > 0 ? words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'Our Business';
  return {
    brandName: brand,
    tagline: 'Quality you can trust',
    heroTitle: `Welcome to ${brand}`,
    services: [
      { id: 'core', title: 'Core Service', description: 'What we do best, done to a high standard.', icon: 'star' },
      { id: 'custom', title: 'Custom Work', description: 'Tailored solutions built around your needs.', icon: 'settings' },
      { id: 'consult', title: 'Free Consultation', description: 'Let\'s talk about what you need.', icon: 'users' },
    ],
  };
}

function buildInstantSections(starter: InstantStarter, sectionIds: string[]): Record<string, unknown> {
  const sections: Record<string, unknown> = {
    hero: { title: starter.heroTitle, subtitle: starter.tagline },
  };
  const serviceId = sectionIds.includes('services')
    ? 'services'
    : sectionIds.includes('features')
      ? 'features'
      : sectionIds.includes('benefits')
        ? 'benefits'
        : null;
  if (serviceId) {
    sections[serviceId] = {
      title: serviceId === 'services' ? 'Our Services' : 'Why Choose Us',
      subtitle: 'Everything you need, in one place',
      items: starter.services,
    };
  }
  return sections;
}

// ============================================================
// Main handler — streams real build progress to the client (SSE)
// ============================================================
function writeEvent(res: VercelResponse, event: Record<string, unknown>): void {
  try {
    if (!res.writableEnded) res.write(`data: ${JSON.stringify(event)}\n\n`);
  } catch {
    // client may have disconnected mid-stream
  }
}

/** Characters the modifier actually produced, for the progress display. */
function modifierChars(result: { sections: Record<string, unknown>; site: Record<string, unknown> }): number {
  try {
    return JSON.stringify({ sections: result.sections, site: result.site }).length;
  } catch {
    return 0;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  if (req.method !== 'POST') {
    writeEvent(res, { type: 'error', message: 'Method not allowed' });
    return res.end();
  }

  const startedAt = Date.now();
  const emit = (type: string, payload: Record<string, unknown> = {}) => {
    writeEvent(res, { type, ...payload });
  };

  try {
    const { templateId, niche, palette, description, additionalInstructions } = req.body;
    const mode = (req.body.mode as string) === 'instant' ? 'instant' : 'ai';
    const priority = Boolean(req.body.priority);
    const variation = typeof req.body.variation === 'number' ? Math.floor(req.body.variation) : 0;

    const templateDef = getApiTemplate(templateId);
    if (!templateDef || !templateDef.metadata || !templateDef.defaultContent) {
      emit('error', { message: 'Template not found' });
      return res.end();
    }

    // ---- Server-side enforcement of the one-free-site rule ----
    // The browser hides these buttons for signed-out visitors, but that is a
    // suggestion. This is the actual control: the allowance is counted here
    // and keyed to a signed cookie, so clearing localStorage or calling the
    // API directly does not hand out more free sites.
    //
    // `variation` marks a regeneration of a site the visitor already has,
    // which counts as customizing rather than creating - so it needs an
    // account outright, and never draws down the one-free-site allowance.
    const isRegeneration = variation > 0;

    // Superadmins build without limits and without spending credits.
    const isAdmin = await isAdminRequest(req);
    const userId = await getVerifiedUserId(req);

    if (isAdmin) {
      console.log('[v2] admin request — skipping allowance and credit checks');
    }

    const allowance = isAdmin
      ? { allowed: true, authenticated: true, used: 0, limit: Number.POSITIVE_INFINITY }
      : await checkAllowance(req, res, {
          consume: false,
          requireAuth: isRegeneration,
        });

    if (!allowance.allowed) {
      const message = allowanceMessage(allowance);
      console.log(`[v2] Blocked (${allowance.reason}) guest=${allowance.used}/${allowance.limit}`);
      emit('error', {
        message,
        code: allowance.reason,
        requiresAuth: true,
        action: isRegeneration ? 'customize' : 'create',
      });
      return res.end();
    }

    console.log(`[v2] Start: niche="${niche}", template="${templateId}", mode="${mode}"`);

    const theme = (palette?.theme as Record<string, string>) ?? {};
    const sectionIds = templateDef.metadata.sections;
    const templateDefault = templateDef.defaultContent as Record<string, unknown>;

    emit('step', { step: 'prepare', message: 'Reading your business brief⬦' });

    const assemble = (
      aiSections: Record<string, unknown>,
      siteFields: Record<string, unknown>,
      imageMap: Record<string, string>
    ): Record<string, unknown> => {
      emit('step', { step: 'images', message: 'Matching niche imagery⬦' });
      const finalConfig = assembleSiteConfig({
        aiSections,
        nimSite: siteFields,
        templateDefault,
        sectionIds,
        theme,
        imageMap,
        niche,
        description: description || '',
      });
      emit('step', { step: 'assembly', message: 'Assembling your site⬦' });
      return finalConfig;
    };

    // ---- Instant mode: no AI, returns in a few ms ----
    if (mode === 'instant') {
      const starter = deriveInstantContent(niche, description || '');
      const finalConfig = assemble(
        buildInstantSections(starter, sectionIds),
        {
          brandName: starter.brandName,
          tagline: starter.tagline,
          description: description || `${starter.tagline} Serving customers with care and attention.`,
          ctaPrimary: 'Get Started',
          ctaSecondary: 'Learn More',
        },
        buildCuratedImages(niche, sectionIds, variation)
      );
      emit('result', { config: finalConfig, elapsedMs: Date.now() - startedAt });
      console.log('[v2] Instant done. Sections:', Object.keys(finalConfig.sections as Record<string, unknown>));
      return res.end();
    }

    // ---- AGENT 0: PROMPT ENHANCER ----
    // Enhances the user's prompt before it enters the pipeline, producing
    // a richer brief that the parser and modifier can work with.
    emit('step', { step: 'enhance', message: 'Enhancing your prompt with AI…' });
    let enhancedDescription = description || '';
    let enhancedAdditionalInstructions = additionalInstructions || '';
    let enhancedBrief: { enhancedPrompt: string; extractedFields: Record<string, unknown> } | null = null;
    try {
      enhancedBrief = await enhancePrompt(description || '', niche, additionalInstructions || '');
      if (enhancedBrief?.enhancedPrompt) {
        enhancedDescription = enhancedBrief.enhancedPrompt;
        // Merge any extracted fields into additional instructions for the parser
        const fields = enhancedBrief.extractedFields;
        const fieldLines: string[] = [];
        if (fields.headline) fieldLines.push(`HEADLINE: ${fields.headline}`);
        if (fields.subheadline) fieldLines.push(`SUBHEADLINE: ${fields.subheadline}`);
        if (fields.brandName) fieldLines.push(`BRAND NAME: ${fields.brandName}`);
        if (fields.valueProposition) fieldLines.push(`VALUE PROPOSITION: ${fields.valueProposition}`);
        if (fields.targetAudience) fieldLines.push(`TARGET AUDIENCE: ${fields.targetAudience}`);
        if (fields.tone) fieldLines.push(`TONE: ${fields.tone}`);
        if (fields.ctaPrimary) fieldLines.push(`CTA PRIMARY: ${fields.ctaPrimary}`);
        if (fields.ctaSecondary) fieldLines.push(`CTA SECONDARY: ${fields.ctaSecondary}`);
        if (fields.features?.length) {
          fieldLines.push('FEATURES:');
          for (const f of fields.features) fieldLines.push(`- ${f.title}: ${f.description}`);
        }
        if (fields.testimonials?.length) {
          fieldLines.push('TESTIMONIALS:');
          for (const t of fields.testimonials) fieldLines.push(`- "${t.quote}" — ${t.author}`);
        }
        if (fields.contact?.address || fields.contact?.phone || fields.contact?.email) {
          fieldLines.push('CONTACT:');
          if (fields.contact.address) fieldLines.push(`- Address: ${fields.contact.address}`);
          if (fields.contact.phone) fieldLines.push(`- Phone: ${fields.contact.phone}`);
          if (fields.contact.email) fieldLines.push(`- Email: ${fields.contact.email}`);
        }
        if (fieldLines.length) {
          enhancedAdditionalInstructions = [additionalInstructions || '', ...fieldLines].filter(Boolean).join('\n\n');
        }
        console.log('[v2] Prompt enhanced:', { 
          originalLen: (description || '').length, 
          enhancedLen: enhancedDescription.length,
          fieldsExtracted: Object.keys(fields).length 
        });
      }
    } catch (err) {
      console.warn('[v2] Prompt enhancement failed, continuing with original:', (err as Error).message);
    }

    // ---- AGENT 1: PARSER ----
    // Deterministic analysis and extraction. No tokens, no latency, and the
    // visitor's own facts are written straight into the baseline, so they
    // survive whatever happens to the model afterwards.
    const { brief, schema: extracted, elapsedMs: parseMs } = await runParser({
      niche,
      description: enhancedDescription,
      additionalInstructions: enhancedAdditionalInstructions,
    });
    if (brief.richness > 0) {
      seedBaselineWithBrief(templateDefault, sectionIds, brief);
      seedProseIntoAbout(templateDefault, brief);
      console.log(
        `[v2] parser ${parseMs}ms richness=${brief.richness.toFixed(2)} ` +
          `headline=${Boolean(brief.headline)} cta=${Boolean(brief.cta)} ` +
          `features=${brief.features.length} testimonials=${brief.testimonials.length} ` +
          `contact=${Object.keys(brief.contact).length} placeholders=${brief.placeholders.length}`
      );
      emit('step', {
        step: 'analyze',
        message: `Read your brief — ${brief.testimonials.length} quote(s), ${brief.features.length} detail(s) found`,
      });
    }

    // The baseline now carries the owner's content, so rebuild the spec.
    const seededSpec = buildSchemaSpec(templateDefault);

    // A richer brief means more sections genuinely need writing, so allow more
    // output. Kept modest: a chatty model burns the cap on reasoning and gets
    // truncated before it writes the JSON.
    const tokenBudget = brief.richness > 0.5 ? 1200 : OUTPUT_TOKEN_BUDGET;

    // Providers start returning empty completions when the prompt grows past
    // their limit, and an empty completion means no content at all. Cap the
    // extracted block so a very long paste can never blow the prompt up.
    const EXTRACTED_CHAR_BUDGET = 2600;
    const extractedForPrompt =
      extracted && extracted.length > EXTRACTED_CHAR_BUDGET
        ? `${extracted.slice(0, EXTRACTED_CHAR_BUDGET)}\n[... brief continues; earlier facts above are the priority]`
        : extracted;

    const userMessage = `NICHE: ${niche}
${
  extractedForPrompt
    ? `${extractedForPrompt}\n`
    : `DESCRIPTION: ${description || '(no description given)'}\n${
        additionalInstructions ? `EXTRA DIRECTION: ${additionalInstructions}\n` : ''
      }`
}
${
  variationDirection(variation)
    ? `DIFFERENTIATION:
${variationDirection(variation)}
This is a fresh attempt — write copy clearly different from any previous version: different tagline shape, different word choices, different numbers and specifics. Never reuse the exact same phrasing twice.
`
    : ''
}
BASELINE (current content — return ONLY the fields to change):
${seededSpec}`;

    emit('step', { step: 'connect', message: 'Contacting the AI provider⬦' });

    let chargedCredits = false;
    let remainingAfterSpend: number | null = null;

    // Announce the photo agent. It runs concurrently with the writer, so both
    // are visibly in flight rather than the page appearing to stall.
    emit('step', { step: 'images', message: 'Finding niche-matched photos…' });

    // Kick off the photo search *now* so it overlaps the LLM call instead of
    // queueing behind it. Wall-clock becomes max(ai, photos) rather than the
    // sum, which is what keeps us inside the serverless budget.
    const curatedImages = buildCuratedImages(niche, sectionIds, variation);
    const photoSearch = searchLivePhotos(niche, description || '', { offset: variation })
      .then((live) => ({ ...curatedImages, ...live }))
      .catch(() => curatedImages);

    let writtenChars = 0;
    let lastTokenEmit = 0;

    // ---- AGENT 2: MODIFIER ----
    const modifier = await runModifier({
      niche,
      schema: extractedForPrompt,
      baselineSpec: seededSpec,
      systemPrompt: SYSTEM_PROMPT,
      description: description || '',
      additionalInstructions: additionalInstructions || '',
      variation,
      priority,
      temperature: variation ? 0.9 : 0.8,
      maxTokens: tokenBudget,
      onToken: (delta) => {
        writtenChars += delta.length;
        const now = Date.now();
        if (now - lastTokenEmit >= 250) {
          lastTokenEmit = now;
          emit('progress', {
            step: 'writing',
            message: `Writing your copy⬦ ${writtenChars} characters, ${Math.round((now - startedAt) / 1000)}s`,
            chars: writtenChars,
            elapsedMs: now - startedAt,
          });
        }
      },
    });
    const source = modifier.provider;
    console.log(
      `[v2] modifier via "${source}" ok=${modifier.ok}${modifier.reason ? ` (${modifier.reason})` : ''} in ${modifier.elapsedMs}ms`
    );

    // Not every provider streams tokens, so a run can complete without ever
    // emitting a progress event. Emitting the total here guarantees the writer
    // agent always shows movement in the UI.
    emit('progress', {
      step: 'writing',
      message: `Copy written — ${writtenChars || modifierChars(modifier)} characters`,
      chars: writtenChars || modifierChars(modifier),
      elapsedMs: Date.now() - startedAt,
    });

    // If the model produced nothing usable, do NOT throw away the brief. The
    // baseline already holds the owner's headline, call-to-action, features
    // and testimonials, so shipping that beats generic placeholder copy. Only
    // when nothing was extracted do we fall back to instant content.
    let placedSections: Record<string, unknown> = modifier.sections;
    let placedSite: Record<string, unknown> = modifier.site;

    if (!modifier.ok) {
      if (brief.richness > 0) {
        console.warn('[v2] Falling back to the brief-seeded baseline');
        placedSections = {};
        placedSite = {};
      } else {
        const starter = deriveInstantContent(niche, description || '');
        placedSections = buildInstantSections(starter, sectionIds);
        placedSite = {
          brandName: starter.brandName,
          tagline: starter.tagline,
          description: description || `${starter.tagline} Serving customers with care and attention.`,
          ctaPrimary: 'Get Started',
          ctaSecondary: 'Learn More',
        };
      }
    }

    // Curated sets are already in `photoSearch`; merge whatever the live
    // search managed to fetch. The `.catch` guarantees this resolves even if
    // the network layer explodes, so the build can never stall here.
    const imageMap = await photoSearch;

    // ---- AGENT 3: PLACER ----
    // Maps the parser's facts and the modifier's patch onto the template's
    // field paths and attaches images by key. Runs even when the modifier
    // failed, so the visitor's own content still lands in the right slots.
    emit('step', { step: 'assembly', message: 'Placing content and photos…' });
    const finalConfig = runPlacer({
      templateDefault,
      sectionIds,
      sections: placedSections,
      site: placedSite,
      imageMap,
      theme,
      niche,
      description: description || '',
    });

    // ---- Charge the build ----
    // A website costs 3 credits. Charged only once the site actually exists,
    // so a failed or timed-out build never costs the visitor anything.
    // Admins are exempt.
    if (!isAdmin && userId) {
      const spend = await trySpendCredits(userId, CREDIT_COST_WEBSITE);
      if (!spend.ok) {
        console.warn(`[v2] Insufficient credits: ${spend.balance} < ${spend.cost}`);
        emit('error', {
          message: insufficientCreditsMessage(CREDIT_COST_WEBSITE),
          code: 'insufficient-credits',
          requiresPayment: true,
        });
        return res.end();
      }
      console.log(`[v2] charged ${spend.cost} credits, ${spend.remaining} remaining`);
      chargedCredits = true;
      remainingAfterSpend = spend.remaining;
    } else if (!isAdmin && !allowance.authenticated && !isRegeneration) {
      // Anonymous visitor claiming the one free site.
      await checkAllowance(req, res, { consume: true });
    }

    emit('result', {
      config: finalConfig,
      source,
      elapsedMs: Date.now() - startedAt,
      creditsCharged: chargedCredits ? CREDIT_COST_WEBSITE : 0,
      // The authoritative balance after this build. The client syncs to this
      // rather than deducting locally, so the two can never disagree.
      creditsRemaining: chargedCredits ? remainingAfterSpend : undefined,
    });
    console.log('[v2] Done. Sections:', Object.keys(finalConfig.sections as Record<string, unknown>));
    return res.end();
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error('[v2] Fatal error:', detail);
    emit('error', {
      message: `Generation failed. ${detail.slice(0, 300)}`,
    });
    return res.end();
  }
}
