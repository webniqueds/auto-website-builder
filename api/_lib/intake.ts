/**
 * Brief intake: analysis and text extraction.
 *
 * People paste their business brief as unstructured prose, often with no line
 * breaks at all ("…Family.Sub-headline: Experience…"). Handing that straight to
 * the model is what used to break: the model is told to be brief and to
 * change only a couple of items, so it answered with the brand name and
 * silently dropped the address, the services and the customer's own words.
 *
 * So this stage runs first and costs nothing - no tokens, no network, no
 * latency. It separates two very different kinds of information:
 *
 *   FACTS  - things the user literally typed: a headline, a phone number, an
 *            address, a testimonial quote and its author, a service name.
 *            These must survive verbatim. Asking a model to "polish" a phone
 *            number is asking for data loss.
 *   PROSE  - running paragraphs the user wrote for us to shape into the
 *            template's sections. This is the model's job.
 *
 * Facts are merged into the baseline before the model ever runs, so even if
 * the model returns nothing usable the user's own content is what ships.
 */

/** A labelled heading/line the user typed verbatim. */
export interface ExtractedFact {
  label: string;
  value: string;
}

export interface ExtractedTestimonial {
  quote: string;
  author: string;
}

export interface ExtractedFeature {
  title: string;
  description: string;
}

export interface ExtractedContact {
  address?: string;
  phone?: string;
  email?: string;
}

export interface SiteBrief {
  /** Explicit "Headline:" style fields, in the order they appeared. */
  fields: ExtractedFact[];
  headline?: string;
  subheadline?: string;
  cta?: string;
  brandName?: string;
  testimonials: ExtractedTestimonial[];
  features: ExtractedFeature[];
  contact: ExtractedContact;
  /** Running prose handed to the model to shape into sections. */
  prose: string;
  /** Named blocks we recognised but could not structure ourselves. */
  blocks: Record<string, string>;
  /** Square-bracket placeholders the user left unfilled. */
  placeholders: string[];
  /** 0..1 - how much structured content we recovered. */
  richness: number;
}

const PLACEHOLDER_RE = /\[([^\]]{1,60})\]/g;

/** True when a value is really an unfilled template placeholder. */
export function isPlaceholder(value: string): boolean {
  const t = (value ?? '').trim();
  if (!t) return false;
  // A single bracketed token, or a bracketed phrase with no other words around
  // it, is a placeholder rather than content.
  const stripped = t.replace(PLACEHOLDER_RE, '').replace(/[^\w\s]/g, '').trim();
  return t.includes('[') && stripped.length === 0;
}

function collectPlaceholders(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(PLACEHOLDER_RE)) out.add(m[1].trim());
  return [...out];
}

/**
 * Headings people actually type. These are matched even when the user omits
 * the colon, because pasted briefs almost never follow a format.
 */
const KNOWN_HEADINGS = [
  'About Us', 'About', 'Our Story', 'Who We Are', 'Introduction',
  'Why Choose Us', 'Why Us', 'Our Advantages', 'Benefits',
  'Our Services', 'Services', 'What We Offer', 'Treatments', 'Our Offerings',
  'Patient Testimonials', 'Testimonials', 'Reviews',
  'Contact & Location', 'Contact Us', 'Contact', 'Get In Touch',
  'Our Team', 'Meet the Team', 'Our Staff',
  'Our Process', 'Process', 'How It Works',
  'FAQ', 'FAQs', 'Frequently Asked Questions',
  'Opening Hours', 'Business Hours', 'Hours',
  'Welcome to', 'Gallery', 'Pricing', 'Book Now',
];

const KNOWN_LABELS = [
  'Headline', 'Hero Headline', 'Title',
  'Sub-headline', 'Subheadline', 'Sub-heading', 'Sub heading', 'Tagline',
  'Call-to-Action Button', 'Call To Action', 'Call to Action', 'CTA',
  'Address', 'Phone', 'Telephone', 'Email', 'Website', 'Hours',
];

function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Placeholder for protected quoted spans during normalisation.
 * A private-use code point avoids the null-byte control characters that a
 * numeric escape would put in a regular expression.
 */
const QUOTE_TOKEN = '\uE000';

/**
 * Rebuilds sensible line breaks in pasted text.
 *
 * Two things make pasted briefs hard to read: headings run together with the
 * text around them ("…Family.Sub-headline: …"), and whole paragraphs arrive as
 * one line. We re-insert breaks before every heading and label we recognise.
 *
 * Quoted spans are protected, because splitting mid-quote destroys the
 * testimonial attributions we need to recover.
 */
export function normalizeBrief(raw: string): string {
  let text = (raw ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
  if (!text) return '';

  const headingsAlt = KNOWN_HEADINGS.map(esc).join('|');
  const labelsAlt = KNOWN_LABELS.map(esc).join('|');
  const allAlt = `${headingsAlt}|${labelsAlt}`;

  // Protect quoted spans from any further splitting.
  const quotes: string[] = [];
  text = text.replace(/["“][^"”]{4,}["”]/g, (m) => {
    quotes.push(m);
    return `${QUOTE_TOKEN}Q${quotes.length - 1}${QUOTE_TOKEN}`;
  });

  // Split sentences first: a heading glued to the end of the previous sentence
  // ("…for you.About Us") only becomes detectable once the full stop has
  // become a line break.
  text = text.replace(/\.(?=\b[A-Z])/g, '.\n');

  // Break before a known heading or label.
  //
  // Both rules require a real boundary before the cue. Matching on `\b` alone
  // is not enough: a hyphen counts as a word boundary, so "Sub-headline" was
  // being torn into "Sub-" + "headline:" and "Call-to-Action Button" into
  // "Call-to-Action" + "Button:".
  text = text.replace(
    new RegExp(`(^|\\s+)(?=(?:${headingsAlt})(?:\\b|[\\s:?]))`, 'gim'),
    '$1\n'
  );
  text = text.replace(
    new RegExp(`(^|\\s+)(?=(?:${labelsAlt})\\s*[:?])`, 'gim'),
    '$1\n'
  );
  // Glued headings such as "TodayWelcome to" or "years.Our Philosophy": the
  // preceding character must be a letter or ")", never a hyphen.
  text = text.replace(new RegExp(`(?<=[a-z0-9)])(?=(?:${allAlt})\\b)`, 'gi'), '\n');

  // Restore quotes, then put each sentence on its own line.
  text = text.replace(
    new RegExp(`${QUOTE_TOKEN}Q(\\d+)${QUOTE_TOKEN}`, 'g'),
    (_m, i: string) => quotes[Number(i)] ?? ''
  );

  return text
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l, i, arr) => l !== '' || (i > 0 && arr[i - 1] !== ''))
    .join('\n')
    .trim();
}

/** Cuts a captured value at the first heading or label that follows it. */
function trimAtHeading(value: string): string {
  const alt = KNOWN_HEADINGS.map(esc).join('|');
  // Two cuts: normal whitespace, then the glued form where a heading follows
  // the last word directly ("Book TodayWelcome to ...").
  const ws = new RegExp(`\\s+(?=(?:${alt})\\b)`, 'i');
  const glued = new RegExp(`(?<=[a-z0-9])(?=(?:${alt})\\b)`, 'i');
  return value.split(ws)[0].split(glued)[0].trim();
}

/**
 * Reads a `Label: value` pair.
 *
 * The value runs until the next recognised heading or label, not merely the
 * next line - normalisation puts each sentence on its own line, so stopping at
 * a newline would truncate "Your Smile, Our Passion. Modern Dentistry…" to
 * just the first sentence.
 */
function readLabelled(
  text: string,
  labels: string[]
): { value: string; rest: string } | null {
  const alt = labels.map(esc).join('|');
  const stopAt = `\\n\\s*(?:(?:${KNOWN_HEADINGS.map(esc).join('|')})(?:\\b|[\\s:?])|(?:${KNOWN_LABELS.map(esc).join('|')})\\s*[:?]|$)`;
  const re = new RegExp(
    `^[ \\t>*-]*(?:${alt})[ \\t]*[:\\-–]?[ \\t]*\\n?([\\s\\S]*?)(?=${stopAt})`,
    'im'
  );
  const m = re.exec(text);
  if (!m) return null;
  return { value: m[1].trim(), rest: text.replace(m[0], '\n') };
}

/** Pulls "quote" — Author pairs out of a testimonials block. */
export function extractTestimonials(text: string): ExtractedTestimonial[] {
  const out: ExtractedTestimonial[] = [];
  const seen = new Set<string>();

  // Straight or curly quotes wrapped around a closing quote mark, then an em
  // or en dash and the speaker. The author is lazy and must end at sentence
  // punctuation or the next quote, otherwise the following testimonial's
  // opening text is swallowed into the name.
  const re =
    /["“]?["“]([^"”]{20,})["”]”?\s*[—–]{1,2}\s*([A-Z][\w.'’ -]{1,40}?)(?=[.,;:]|["“”]|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const quote = (m[1] ?? '').trim();
    // An author is a name, not a sentence.
    const author = (m[2] ?? '').trim().replace(/[.,;]+$/, '');
    if (!quote || quote.length < 15) continue;
    if (author.split(/\s+/).length > 5) continue;
    const key = quote.toLowerCase().slice(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ quote, author });
  }
  return out;
}

/** Field labels that are not feature names. */
const NOT_A_FEATURE =
  /^(headline|sub-?headline|cta|call[- ]to[- ]action|address|phone|telephone|email|website|label|title|note|hours|name|button)$/i;

/** Looks like a sentence rather than a feature name. */
const SENTENCE_Y = /\b(is|are|was|were|that|which|we|our|will|has|have)\b/i;

/**
 * Pulls "Label: explanation" pairs such as
 * "Patient-First Approach: We explain every procedure clearly."
 *
 * Pasted text glues these together, so the description ends where the next
 * `Capitalised Label:` begins rather than at the end of the line.
 */
export function extractFeatures(text: string): ExtractedFeature[] {
  const out: ExtractedFeature[] = [];
  const seen = new Set<string>();

  const LABEL = String.raw`[A-Z][A-Za-z0-9&'’/ -]{2,46}?`;
  const HEAD = KNOWN_HEADINGS.map(esc).join('|');
  // The title is captured explicitly and may contain spaces and hyphens
  // ("Patient-First Approach"). The description stops at the next label, at a
  // known heading, or at the end - all three occur glued together in real
  // pasted text ("…transparently.State-of-the-Art Technology:", "…busy
  // life.Our Services").
  const re = new RegExp(
    `(?:^|\\n|[.?!:]\\s*)(${LABEL})[ \\t]*:[ \\t]+` +
      `([\\s\\S]*?)` +
      `(?=(?:\\n|[.?!:]|\\s)(?:${LABEL})[ \\t]*:|(?:${HEAD})\\b|$)`,
    'g'
  );

  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const title = (m[1] ?? '').trim();
    const description = (m[2] ?? '').trim().replace(/^["“]|["”]$/g, '').trim();

    if (!title || !description || description.length < 12) continue;
    // Reject the site's own field labels ("Call-to-Action Button:").
    if (NOT_A_FEATURE.test(title) || /\b(call[- ]to[- ]action|headline|sub-?headline)\b/i.test(title)) continue;
    // Reject prose that happened to contain a colon.
    if (title.split(/\s+/).length > 5) continue;
    if (SENTENCE_Y.test(title)) continue;

    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title, description });
  }
  return out;
}

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]{2,}/;
const PHONE_RE = /(\+?\d[\d\s().-]{7,20}\d)/;

function extractContact(text: string): ExtractedContact {
  const contact: ExtractedContact = {};

  const addr = readLabelled(text, ['Address', 'Location', 'Street']);
  if (addr) {
    const v = addr.value.split('\n')[0]?.trim();
    if (v && !isPlaceholder(v)) contact.address = v;
  }

  const email = EMAIL_RE.exec(text);
  if (email) contact.email = email[0];

  const phoneBlock = /phone|tel|call us|mobile/i.exec(text);
  if (phoneBlock) {
    const p = PHONE_RE.exec(text);
    if (p) contact.phone = p[1].trim();
  }

  return contact;
}

/**
 * Slices pasted text into named blocks by heading position.
 *
 * Works on positions rather than lines because a heading is often glued to the
 * end of the sentence before it ("…for you.About UsAt [Clinic Name], we…").
 * Longest headings are matched first so "About Us" cannot lose to "About".
 */
function extractHeadingBlocks(
  text: string,
  aliases: Record<string, string[]>
): Record<string, string> {
  const all = [...new Set(Object.values(aliases).flat())].sort(
    (a, b) => b.length - a.length
  );
  if (!all.length || !text) return {};

  const alt = all.map(esc).join('|');
  // A heading starts at a line start or right after sentence punctuation.
  // No trailing \b: pasted text glues the next word straight on
  // ("…comfortable.Why Choose Us"), which would never satisfy a boundary.
  // Longest-first ordering keeps "About Us" from losing to "About".
  const re = new RegExp(`(?:^|[.!?\\n])\\s*(${alt})[\\s:?]*`, 'gi');

  const marks: { key: string; start: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const heading = m[1].toLowerCase();
    const owner = Object.entries(aliases).find(([, list]) =>
      list.some((a) => a.toLowerCase() === heading)
    );
    if (!owner) continue;
    marks.push({ key: owner[0], start: m.index, end: re.lastIndex });
  }

  const blocks: Record<string, string> = {};
  for (let i = 0; i < marks.length; i++) {
    const stop = i + 1 < marks.length ? marks[i + 1].start : text.length;
    const body = text.slice(marks[i].end, stop).replace(/\s+/g, ' ').trim();
    if (!body) continue;
    // First occurrence wins, matching the reading order of the document.
    blocks[marks[i].key] = blocks[marks[i].key]
      ? `${blocks[marks[i].key]} ${body}`
      : body;
  }
  return blocks;
}

/** Reads the business name from "Welcome to X", "At X, we…", "Founded by X". */
function extractBrandName(text: string, niche: string): string | undefined {
  const patterns = [
    /\bwelcome to\s+([A-Z][\w'’&.\- ]{2,40}?)(?=[,.!]|\s+(?:where|we)\b)/i,
    /\bfounded by\s+(?:Dr\.?\s+)?([A-Z][\w'’&.\- ]{2,40}?)(?=[,.!]|\s+(?:who|our)\b)/i,
    /^\s*(?:company|business|brand)\s*[:\-]\s*(.{2,60})$/im,
    /^\s*my\s+(?:business|company|clinic|studio|shop)\s+is\s+(.{2,60})$/im,
  ];
  for (const re of patterns) {
    const m = re.exec(text);
    const name = m?.[1]?.trim().replace(/[.,;:]+$/, '');
    if (name && !isPlaceholder(name) && name.length > 2 && name.length < 50) return name;
  }
  void niche;
  return undefined;
}

/**
 * Upper bound on the text we analyse.
 *
 * The heading and label patterns cost roughly linear time per character, so a
 * very long paste turns analysis into seconds of CPU inside a serverless
 * request. Past this length the extraction yield is negligible anyway: briefs
 * run to a few thousand characters, and the prompt would be truncated far
 * earlier. Measured on 50k of dense text, capping here removes the worst case.
 */
const MAX_INPUT_CHARS = 12_000;

/**
 * Runs the full analysis pass over whatever the user typed.
 *
 * `description` and `additionalInstructions` are analysed together because
 * users split their brief across both fields without any clear rule.
 */
export function analyzeBrief(description: string, additional: string): SiteBrief {
  const joined = [description, additional].filter(Boolean).join('\n\n');
  const combined =
    joined.length > MAX_INPUT_CHARS ? joined.slice(0, MAX_INPUT_CHARS) : joined;
  const text = normalizeBrief(combined);

  const placeholders = collectPlaceholders(combined);

  const fields: ExtractedFact[] = [];
  let working = text;
  let headline: string | undefined;
  let subheadline: string | undefined;
  let cta: string | undefined;

  const headlineRead = readLabelled(working, ['Headline', 'Hero Headline', 'Title']);
  if (headlineRead?.value) {
    headline = trimAtHeading(headlineRead.value).replace(/^["“]|["”]$/g, '').trim();
    working = headlineRead.rest;
  }

  const subRead = readLabelled(working, ['Sub-headline', 'Subheadline', 'Sub-heading', 'Sub heading', 'Tagline']);
  if (subRead?.value) {
    subheadline = trimAtHeading(subRead.value).replace(/^["“]|["”]$/g, '').trim();
    working = subRead.rest;
  }

  const ctaRead = readLabelled(working, ['Call-to-Action Button', 'Call To Action', 'Call to Action', 'CTA', 'Button']);
  if (ctaRead?.value) {
    // A button label is a short phrase; take the first line and cut it at the
    // first heading so "Book TodayWelcome to ..." becomes "Book Today".
    const v = ctaRead.value.split('\n')[0] ?? '';
    cta = trimAtHeading(v).replace(/^["“]|["”]$/g, '').trim();
    working = ctaRead.rest;
  }

  // Any other `Label: value` the user wrote is still a usable fact.
  for (const m of working.matchAll(/^[ \t>*-]*([A-Z][\w'’/&-]{2,40})\s*:\s*(.{2,})$/gm)) {
    const label = m[1].trim();
    const value = m[2].trim();
    if (!value || isPlaceholder(value)) continue;
    if (/^(headline|sub-?headline|cta|call[- ]to[- ]action)$/i.test(label)) continue;
    if (!fields.some((f) => f.label.toLowerCase() === label.toLowerCase())) {
      fields.push({ label, value });
    }
  }

  // Testimonials and features come from the RAW text: sentence-splitting the
  // normalised copy would cut a quote in half and lose the attribution.
  const testimonials = extractTestimonials(combined);
  const features = extractFeatures(combined);
  // Contact reads better off the normalised copy, where a glued "Address:"
  // label has been pushed onto its own line.
  const contact = extractContact(text);
  const brandName = extractBrandName(combined, '');

  // Named blocks are prose we recognise but deliberately do not restructure.
  const BLOCK_ALIASES: Record<string, string[]> = {
    about: ['about us', 'about', 'our story', 'who we are', 'introduction'],
    whyChooseUs: ['why choose us', 'why us', 'our advantages', 'benefits'],
    services: ['our services', 'services', 'what we offer', 'treatments', 'our offerings'],
    testimonials: ['patient testimonials', 'testimonials', 'reviews'],
    contact: ['contact & location', 'contact us', 'contact', 'get in touch'],
    team: ['our team', 'meet the team', 'our staff'],
    process: ['our process', 'process', 'how it works'],
    faq: ['faq', 'faqs', 'frequently asked questions'],
    hours: ['opening hours', 'business hours', 'hours'],
  };

  const blocks = extractHeadingBlocks(combined, BLOCK_ALIASES);

  // Whatever is left is prose for the model to shape.
  const prose = Object.values(blocks)
    .filter((b) => b.length > 40)
    .join('\n\n')
    .trim();

  const scored =
    (headline ? 1 : 0) +
    (subheadline ? 1 : 0) +
    (cta ? 1 : 0) +
    Math.min(testimonials.length, 2) +
    Math.min(features.length, 3) +
    (contact.address || contact.email || contact.phone ? 2 : 0) +
    (brandName ? 1 : 0) +
    (prose ? 2 : 0);

  return {
    fields,
    headline,
    subheadline,
    cta,
    brandName,
    testimonials,
    features,
    contact,
    prose,
    blocks,
    placeholders,
    richness: Math.max(0, Math.min(1, scored / 12)),
  };
}

/**
 * Hard cap on the schema we hand to the model.
 *
 * Providers start returning empty completions when the prompt grows past
 * their limit, so this has to be bounded at the source rather than trusting
 * the caller. The facts come first and the prose tail is truncated, because
 * verbatim facts are worth far more than the last paragraph of filler.
 */
const SCHEMA_CHAR_BUDGET = 6000;

/** Compact schema handed to the model in place of the raw paste. */
export function briefToSchema(brief: SiteBrief): string {
  if (brief.richness <= 0) return '';

  const lines: string[] = ['EXTRACTED FROM THE OWNER (use verbatim, do not paraphrase):'];
  if (brief.brandName) lines.push(`- businessName: ${brief.brandName}`);
  if (brief.headline) lines.push(`- headline: ${brief.headline}`);
  if (brief.subheadline) lines.push(`- subheadline: ${brief.subheadline}`);
  if (brief.cta) lines.push(`- callToAction: ${brief.cta}`);
  for (const f of brief.fields) lines.push(`- ${f.label}: ${f.value}`);

  if (brief.features.length) {
    lines.push('- reasonsToChoose (title + detail):');
    for (const f of brief.features.slice(0, 6)) lines.push(`    * ${f.title}: ${f.description}`);
  }

  if (brief.testimonials.length) {
    lines.push('- testimonials (quote + author, keep the wording):');
    for (const t of brief.testimonials.slice(0, 4)) lines.push(`    * "${t.quote}" — ${t.author}`);
  }

  const c = brief.contact;
  if (c.address || c.phone || c.email) {
    lines.push('- contactDetails:');
    if (c.address) lines.push(`    * address: ${c.address}`);
    if (c.phone) lines.push(`    * phone: ${c.phone}`);
    if (c.email) lines.push(`    * email: ${c.email}`);
  }

  if (brief.prose) {
    lines.push('');
    lines.push('OWNER PROSE TO SHAPE INTO SECTIONS (keep the facts, write the connective copy):');
    lines.push(brief.prose);
  }

  if (brief.placeholders.length) {
    lines.push('');
    lines.push(
      `UNFILLED PLACEHOLDERS (invent a realistic value, never print the brackets): ${brief.placeholders.join(', ')}`
    );
  }

  const out = lines.join('\n');
  if (out.length <= SCHEMA_CHAR_BUDGET) return out;

  // Keep every fact line and as much prose as the budget allows.
  const facts = lines.filter((l) => !l.startsWith('OWNER PROSE'));
  const proseLine = lines.findIndex((l) => l.startsWith('OWNER PROSE'));
  const kept = [...facts];
  const budgetLeft = SCHEMA_CHAR_BUDGET - facts.join('\n').length - 80;
  if (proseLine !== -1 && budgetLeft > 200) {
    kept.push('', brief.prose.slice(0, budgetLeft));
  }
  return kept.join('\n').slice(0, SCHEMA_CHAR_BUDGET);
}