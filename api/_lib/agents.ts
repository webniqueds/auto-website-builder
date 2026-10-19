/**
 * The build pipeline, as three explicit agents.
 *
 * Mixing these concerns is what caused the accuracy problems this replaces.
 * Previously one prompt asked the model to read a wall of pasted text, invent
 * copy, and decide where it belonged, then a separate function guessed which
 * fields to write. Splitting them means each stage has one job and its output
 * can be checked independently:
 *
 *   1. PARSER   - deterministic, no tokens. Reads whatever the visitor typed
 *                 (structured labels, prose, testimonials, contact details) and
 *                 emits a `SiteBrief` schema. Facts are taken verbatim; prose
 *                 is handed on. Unfilled placeholders are flagged.
 *
 *   2. MODIFIER - the model. Sees the schema and the template's baseline and
 *                 writes only what needs writing. Never re-invents facts the
 *                 parser already captured.
 *
 *   3. PLACER   - deterministic. Maps the parser's facts and the modifier's
 *                 patch onto the template's field paths, attaches images by
 *                 key, and guarantees every declared section is present. This
 *                 is what stops content landing in the wrong slot.
 *
 * Stages 1 and 3 always run, even if the model fails, so a build never loses
 * the visitor's own words.
 */

import { analyzeBrief, briefToSchema, type SiteBrief } from './intake.js';
import { callContentAI } from './llm.js';
import { parseJsonResponse } from './groq.js';

export interface ParseInput {
  niche: string;
  description: string;
  additionalInstructions: string;
}

export interface ParseResult {
  brief: SiteBrief;
  /** Compact schema handed to the modifier. Empty when nothing was extracted. */
  schema: string;
  /** ms spent parsing. */
  elapsedMs: number;
}

/** AGENT 1 — PARSER. Turns raw input into a typed schema. */
export async function runParser(input: ParseInput): Promise<ParseResult> {
  const startedAt = Date.now();
  const brief = analyzeBrief(input.description ?? '', input.additionalInstructions ?? '');
  return {
    brief,
    schema: briefToSchema(brief),
    elapsedMs: Date.now() - startedAt,
  };
}

export interface ModifierInput {
  niche: string;
  /** Parser output, already summarised for the prompt. */
  schema: string;
  /** The template's real default content, as the baseline to edit. */
  baselineSpec: string;
  systemPrompt: string;
  description: string;
  additionalInstructions: string;
  variation: number;
  priority?: boolean;
  temperature: number;
  maxTokens: number;
  onToken?: (delta: string) => void;
}

export interface ModifierResult {
  /** Sections the model wants changed. */
  sections: Record<string, unknown>;
  /** Top-level site fields the model wants changed. */
  site: Record<string, unknown>;
  /** True when the model returned something we could actually use. */
  ok: boolean;
  /** Why it produced nothing, when it did not. */
  reason?: 'empty' | 'unparseable';
  provider: string;
  elapsedMs: number;
}

/** AGENT 2 — MODIFIER. Writes copy from the parser's schema. */
export async function runModifier(input: ModifierInput): Promise<ModifierResult> {
  const startedAt = Date.now();

  const userMessage = buildModifierMessage(input);

  const { source, content } = await callContentAI(
    input.systemPrompt,
    userMessage,
    {
      temperature: input.temperature,
      maxTokens: input.maxTokens,
      priority: input.priority,
      onToken: input.onToken,
    }
  );

  const trimmed = (content ?? '').trim();
  if (!trimmed) {
    return { sections: {}, site: {}, ok: false, reason: 'empty', provider: source, elapsedMs: Date.now() - startedAt };
  }

  try {
    const parsed = parseJsonResponse(content) as {
      sections?: unknown;
      site?: unknown;
    };
    const sections =
      parsed && typeof parsed.sections === 'object' && parsed.sections !== null
        ? (parsed.sections as Record<string, unknown>)
        : {};
    const site =
      parsed && typeof parsed.site === 'object' && parsed.site !== null
        ? (parsed.site as Record<string, unknown>)
        : {};
    // A well-formed object that simply omits sections is a valid "change
    // nothing" answer, not a failure.
    return { sections, site, ok: true, provider: source, elapsedMs: Date.now() - startedAt };
  } catch {
    return {
      sections: {},
      site: {},
      ok: false,
      reason: 'unparseable',
      provider: source,
      elapsedMs: Date.now() - startedAt,
    };
  }
}

function buildModifierMessage(input: ModifierInput): string {
  const body = input.schema
    ? `${input.schema}\n`
    : `DESCRIPTION: ${input.description || '(no description given)'}\n${
        input.additionalInstructions ? `EXTRA DIRECTION: ${input.additionalInstructions}\n` : ''
      }`;
  return `NICHE: ${input.niche}\n${body}BASELINE (current content — return ONLY the fields to change):\n${input.baselineSpec}`;
}

export interface PlacerInput {
  /** Template default content, already seeded with parser facts. */
  templateDefault: Record<string, unknown>;
  sectionIds: string[];
  /** What the modifier returned. */
  sections: Record<string, unknown>;
  site: Record<string, unknown>;
  imageMap: Record<string, string>;
  theme: Record<string, string>;
  niche: string;
  description: string;
}

/**
 * AGENT 3 — PLACER.
 *
 * Maps content onto the template's field paths, merges images by key, and
 * guarantees the result matches the declared shape.
 */
export function runPlacer(input: PlacerInput): Record<string, unknown> {
  const { templateDefault, sectionIds, sections, site, imageMap, theme, niche, description } = input;

  const defaultSite = (templateDefault.site as Record<string, unknown>) ?? {};
  const resolvedSite: Record<string, unknown> = { ...defaultSite };
  if (isRecord(site)) {
    for (const k of Object.keys(resolvedSite)) {
      const v = site[k];
      if (typeof v === 'string' && v.trim() !== '') resolvedSite[k] = v;
      else if (typeof v === 'number') resolvedSite[k] = String(v);
    }
  }

  const templateSections = (templateDefault.sections as Record<string, unknown>) ?? {};
  const placed: Record<string, unknown> = {};

  for (const sectionId of sectionIds) {
    const template = templateSections[sectionId];
    if (!isRecord(template)) continue;

    // Deep copy so edits never mutate the shared template definition.
    const deep = JSON.parse(JSON.stringify(template)) as Record<string, unknown>;
    const patch = isRecord(sections) ? sections[sectionId] : undefined;

    const merged = isRecord(patch) ? mergeDeep(deep, patch) : deep;
    attachImages(sectionId, merged, imageMap);
    placed[sectionId] = merged;
  }

  return {
    brandName: (resolvedSite.brandName as string) || '',
    tagline: (resolvedSite.tagline as string) || '',
    description: (resolvedSite.description as string) || description || '',
    ctaPrimary: (resolvedSite.ctaPrimary as string) || 'Get Started',
    ctaSecondary: (resolvedSite.ctaSecondary as string) || 'Learn More',
    niche,
    theme,
    sections: placed,
    imagePrompts: imageMap,
  };
}

/**
 * Fills `imagePrompts` for any image-shaped value inside a placed section.
 *
 * Renderers read images by key (`hero`, `service-0`, `gallery-2`), so any
 * key the fetcher produced is applied and anything still empty falls back to
 * the section's own default. This is the step that guarantees a photo is in
 * the slot the template expects.
 */
function attachImages(
  sectionId: string,
  section: Record<string, unknown>,
  imageMap: Record<string, string>
): void {
  const byKey = (key: string): string | undefined =>
    imageMap[key] ?? imageMap[key.split('-')[0]!];

  // Direct values on the section itself.
  for (const field of ['image', 'src', 'photo', 'url', 'backgroundImage'] as const) {
    const current = section[field];
    if (typeof current === 'string' && current.startsWith('http')) continue;
    const replacement = byKey(sectionId) ?? (typeof current === 'string' ? current : '');
    if (replacement) section[field] = replacement;
  }

  // Values inside item arrays.
  for (const listKey of ['items', 'services', 'testimonials', 'products', 'plans', 'steps'] as const) {
    const list = section[listKey];
    if (!Array.isArray(list)) continue;
    const indexKey = IMAGE_FAMILY[sectionId] ?? listKey;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!isRecord(item)) continue;
      for (const field of ['image', 'src', 'photo', 'url', 'backgroundImage'] as const) {
        const current = item[field];
        if (typeof current === 'string' && current.startsWith('http')) continue;
        const replacement =
          byKey(`${indexKey}-${i}`) ?? byKey(`${sectionId}-${i}`) ?? byKey(indexKey);
        if (replacement) item[field] = replacement;
      }
    }
  }
}

/** Which image family a section's item list belongs to. */
const IMAGE_FAMILY: Record<string, string> = {
  hero: 'hero',
  services: 'service',
  work: 'work',
  gallery: 'gallery',
  products: 'product',
  testimonials: 'team',
  team: 'team',
  barbers: 'team',
  trainers: 'trainer',
  arrangements: 'arrangement',
  listings: 'listing',
  weddings: 'wedding',
};

/** Recursively merges `patch` onto `base`, arrays replaced wholesale. */
function mergeDeep(base: Record<string, unknown>, patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const current = out[key];
    if (Array.isArray(value)) {
      out[key] = value;
    } else if (isRecord(value) && isRecord(current)) {
      out[key] = mergeDeep(current, value);
    } else if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}