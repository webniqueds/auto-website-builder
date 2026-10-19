import { describe, it, expect } from 'vitest';
import {
  analyzeBrief,
  briefToSchema,
  normalizeBrief,
  isPlaceholder,
  extractTestimonials,
} from '../api/_lib/intake';
import { parseJsonResponse } from '../api/_lib/groq';

/** The exact paste that originally lost almost everything. */
const DENTAL_BRIEF = `Headline: Your Smile, Our Passion. Modern Dentistry for the Whole Family.Sub-headline: Experience compassionate, state-of-the-art dental care in a relaxing environment.Call-to-Action Button: Book Your Appointment TodayWelcome to [Clinic Name], where advanced dental technology meets personalized, gentle care. Whether you are coming in for a routine check-up, cosmetic enhancements, or restorative treatments, our dedicated team is here to help you achieve a healthy, confident smile. We prioritize your comfort and listen to your unique needs to create a treatment plan that works for you.About UsAt [Clinic Name], we believe that a visit to the dentist should be a stress-free and positive experience. Founded by [Dr. First Last Name], our clinic has been serving the [City/Neighborhood] community for over [Number] years.Our philosophy is simple: preventative care is the foundation of lifelong oral health. We invest in the latest dental technology—from low-radiation digital X-rays to painless cleaning techniques—to ensure your visits are safe, efficient, and comfortable.Why Choose Us?Patient-First Approach: We explain every procedure clearly and transparently.State-of-the-Art Technology: Modern equipment for faster, more accurate diagnoses.Comfortable Environment: Relaxing waiting areas and amenities to ease dental anxiety.Flexible Scheduling: Early morning and evening appointments to fit your busy life.Our ServicesWe offer comprehensive dental care under one roof.Preventive & Diagnostic CareComprehensive Oral Exams & Digital X-RaysProfessional Teeth CleaningsFluoride Treatments & Dental SealantsOral Cancer ScreeningsCosmetic DentistryProfessional Teeth Whitening (In-office and take-home kits)Porcelain VeneersInvisalign® & Clear AlignersSmile MakeoversRestorative DentistryTooth-Colored Composite FillingsDental Crowns & BridgesDental ImplantsRoot Canal TherapyPatient Testimonials"I've always had anxiety about visiting the dentist, but the team at [Clinic Name] completely changed my perspective. They are gentle, take the time to explain everything, and the clinic is spotless. Highly recommend!"— Sarah M."Dr. [Last Name] and the hygienists are incredibly professional and kind. I recently got a crown done, and the process was seamless and practically painless. The front desk staff is also wonderful!"— David R.Contact & LocationAddress:[1234 Dental Way, Suite 100][City, State, ZIP Code]`;

describe('brief analysis recovers the owner content', () => {
  const brief = analyzeBrief('', DENTAL_BRIEF);

  it('scores the brief as information-rich', () => {
    expect(brief.richness).toBeGreaterThan(0.7);
  });

  it('recovers the headline exactly', () => {
    expect(brief.headline).toBe('Your Smile, Our Passion. Modern Dentistry for the Whole Family.');
  });

  it('recovers the sub-headline exactly', () => {
    expect(brief.subheadline).toBe(
      'Experience compassionate, state-of-the-art dental care in a relaxing environment.'
    );
  });

  it('recovers the call to action verbatim, without bleeding into the next sentence', () => {
    // This used to capture "Book Your Appointment TodayWelcome to [Clinic
    // Name], where advanced dental technology..." because the heading was
    // glued to the button label with no space.
    expect(brief.cta).toBe('Book Your Appointment Today');
  });

  it('recovers every "Why Choose Us" point with its real title', () => {
    const titles = brief.features.map((f) => f.title);
    expect(titles).toContain('Patient-First Approach');
    expect(titles).toContain('State-of-the-Art Technology');
    expect(titles).toContain('Comfortable Environment');
    expect(titles).toContain('Flexible Scheduling');
  });

  it('does not mistake a sentence or a field label for a feature', () => {
    const titles = brief.features.map((f) => f.title.toLowerCase());
    expect(titles.some((t) => t.includes('call-to-action'))).toBe(false);
    expect(titles.some((t) => t.includes('our philosophy is simple'))).toBe(false);
  });

  it('recovers both testimonials with their real authors', () => {
    expect(brief.testimonials).toHaveLength(2);
    expect(brief.testimonials[0].author).toBe('Sarah M');
    expect(brief.testimonials[1].author).toBe('David R');
    expect(brief.testimonials[0].quote).toContain('anxiety about visiting the dentist');
    // The author must not swallow the next testimonial's text.
    expect(brief.testimonials[1].author).not.toContain('Contact');
    expect(brief.testimonials[1].author.length).toBeLessThan(30);
  });

  it('finds the prose blocks the owner wrote', () => {
    expect(brief.blocks.about).toBeTruthy();
    expect(brief.blocks.whyChooseUs).toBeTruthy();
    expect(brief.blocks.services).toContain('Digital X-Rays');
    expect(brief.prose.length).toBeGreaterThan(200);
  });

  it('lists the placeholders the owner left unfilled', () => {
    expect(brief.placeholders).toContain('Clinic Name');
    expect(brief.placeholders).toContain('Number');
  });

  it('never treats an unfilled placeholder as a real value', () => {
    expect(isPlaceholder('[Clinic Name]')).toBe(true);
    expect(isPlaceholder('[1234 Dental Way, Suite 100][City, State, ZIP Code]')).toBe(true);
    expect(isPlaceholder('BrightSmile Dental')).toBe(false);
  });
});

describe('the schema handed to the model', () => {
  const brief = analyzeBrief('', DENTAL_BRIEF);
  const schema = briefToSchema(brief);

  it('carries the facts verbatim rather than a vague summary', () => {
    expect(schema).toContain('Your Smile, Our Passion');
    expect(schema).toContain('Book Your Appointment Today');
    expect(schema).toContain('Sarah M');
    expect(schema).toContain('David R');
    expect(schema).toContain('Patient-First Approach');
  });

  it('tells the model to replace placeholders rather than print them', () => {
    expect(schema).toContain('UNFILLED PLACEHOLDERS');
    expect(schema).toContain('Clinic Name');
  });

  it('is empty for an empty brief so the normal path is untouched', () => {
    expect(briefToSchema(analyzeBrief('', ''))).toBe('');
    expect(analyzeBrief('', '').richness).toBe(0);
  });

  it('stays within a prompt-safe size for a huge paste', () => {
    const huge = DENTAL_BRIEF.repeat(20);
    const s = briefToSchema(analyzeBrief('', huge));
    expect(s.length).toBeLessThan(20000);
  });
});

describe('analysis is robust to awkward input', () => {
  it('handles clean, newline-separated briefs', () => {
    const clean = `Headline: Fresh Bread Daily
Sub-headline: Baked on site every morning
Call-to-Action Button: Order Now
About Us
We have been baking since 1994 in a family run bakery.
Why Choose Us?
Fresh Daily: Baked every morning before sunrise.
Local Grain: We mill our own flour.
Patient Testimonials
"The best sourdough in town." — Ben K`;
    const b = analyzeBrief('', clean);
    expect(b.headline).toBe('Fresh Bread Daily');
    expect(b.cta).toBe('Order Now');
    expect(b.features.map((f) => f.title)).toContain('Fresh Daily');
    expect(b.testimonials).toHaveLength(1);
  });

  it('analyses a huge paste fast enough for a serverless budget', () => {
    // Analysis cost is roughly linear in input length. Unbounded, 50k of dense
    // text cost 1.6s of CPU inside a request; capped it must stay negligible.
    const started = Date.now();
    analyzeBrief('', 'a'.repeat(200_000));
    expect(Date.now() - started).toBeLessThan(500);
  });

  it('never throws on empty, punctuation-only or huge input', () => {
    for (const input of ['', '   ', '!!!???', 'a'.repeat(50000), '<script>alert(1)</script>']) {
      expect(() => analyzeBrief('', input)).not.toThrow();
      expect(typeof analyzeBrief('', input).richness).toBe('number');
    }
  });

  it('is deterministic, so a regenerate does not drift', () => {
    const a = analyzeBrief('', DENTAL_BRIEF);
    const b = analyzeBrief('', DENTAL_BRIEF);
    expect(a.headline).toBe(b.headline);
    expect(a.cta).toBe(b.cta);
    expect(a.features).toEqual(b.features);
  });
});

describe('normalisation', () => {
  it('keeps quoted spans intact', () => {
    const out = normalizeBrief(DENTAL_BRIEF);
    expect(out).toContain('"I\'ve always had anxiety');
  });

  it('never tears a hyphenated label apart', () => {
    // A hyphen is a word boundary, so naive matching split "Sub-headline" into
    // "Sub-" + "headline:" and broke the field entirely.
    const out = normalizeBrief(
      'Headline: One\nSub-headline: Two\nCall-to-Action Button: Three'
    );
    expect(out).toMatch(/^Sub-headline: Two$/m);
    expect(out).toMatch(/^Call-to-Action Button: Three$/m);
    expect(out).not.toMatch(/^Sub-$/m);
    expect(out).not.toMatch(/^Button:/m);
  });

  it('is a no-op for already-clean text', () => {
    expect(normalizeBrief('Hello world')).toBe('Hello world');
  });
});

describe('testimonial and feature parsing in isolation', () => {
  it('does not treat a dash without a quote as a testimonial', () => {
    expect(extractTestimonials('Revenue up 30% — year over year')).toHaveLength(0);
  });

  it('ignores a quote far too short to be a testimonial', () => {
    expect(extractTestimonials('"ok" — Jo')).toHaveLength(0);
  });

  it('handles curly quotes and en dashes', () => {
    const t = extractTestimonials('\u201cAbsolutely wonderful service, they fixed everything fast.\u201d \u2013 Ana P');
    expect(t).toHaveLength(1);
    expect(t[0].author).toBe('Ana P');
  });
});

describe('truncated model output is recovered', () => {
  it('closes an object the token cap cut short', () => {
    const truncated = '{"site":{"brandName":"Bright Smile","tagline":"Better smiles"},"sections":{"hero":{"tit';
    const parsed = parseJsonResponse(truncated) as Record<string, unknown>;
    // Whatever was fully written survives; the model reads it as a partial edit.
    expect(JSON.stringify(parsed)).toContain('Bright Smile');
  });

  it('still parses a clean response unchanged', () => {
    expect(parseJsonResponse('{"a":1}')).toEqual({ a: 1 });
  });

  it('recovers JSON wrapped in chatty reasoning', () => {
    const chatty = 'The user wants a dental site. I will return only changed fields.\n{"site":{"brandName":"Bright Smile"}}';
    expect(parseJsonResponse(chatty)).toEqual({ site: { brandName: 'Bright Smile' } });
  });
});