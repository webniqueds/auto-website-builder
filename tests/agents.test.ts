import { describe, it, expect } from 'vitest';
import { runParser, runPlacer, type PlacerInput } from '../api/_lib/agents';
import { getApiTemplate } from '../api/_lib/templates';

const BRIEF = `Headline: Your Smile, Our Passion.Sub-headline: Gentle family dentistry.Call-to-Action Button: Book Your Appointment TodayAbout UsWe have looked after this neighbourhood for twelve years.Why Choose Us?Patient-First Approach: We explain every procedure clearly.Comfortable Environment: Relaxing waiting areas.Patient Testimonials"They are gentle and the clinic is spotless."— Sarah M.`;

function seed() {
  const tpl = getApiTemplate('northline');
  // Deep copy: the placer must never mutate the shared template definition.
  return JSON.parse(JSON.stringify(tpl!.defaultContent)) as Record<string, unknown>;
}

describe('AGENT 1 — parser', () => {
  it('extracts facts from free-form input without a model', async () => {
    const { brief, schema } = await runParser({
      niche: 'dental clinic',
      description: '',
      additionalInstructions: BRIEF,
    });
    expect(brief.headline).toBe('Your Smile, Our Passion.');
    expect(brief.cta).toBe('Book Your Appointment Today');
    expect(brief.testimonials[0]?.author).toBe('Sarah M');
    expect(brief.features.map((f) => f.title)).toContain('Patient-First Approach');
    expect(schema).toContain('Sarah M');
  });

  it('is fast enough to be invisible to the visitor', async () => {
    const { elapsedMs } = await runParser({
      niche: 'gym',
      description: '',
      additionalInstructions: BRIEF,
    });
    expect(elapsedMs).toBeLessThan(250);
  });

  it('handles no input at all', async () => {
    const { brief, schema } = await runParser({
      niche: '',
      description: '',
      additionalInstructions: '',
    });
    expect(brief.richness).toBe(0);
    expect(schema).toBe('');
  });
});

describe('AGENT 3 — placer', () => {
  const base = (): PlacerInput => {
    const templateDefault = seed();
    const tpl = getApiTemplate('northline')!;
    return {
      templateDefault,
      sectionIds: tpl.metadata.sections,
      sections: {},
      site: {},
      imageMap: {},
      theme: { background: '#fff', foreground: '#000', accent: '#3B82F6', muted: '#888' },
      niche: 'dental',
      description: '',
    };
  };

  it('emits every declared section', () => {
    const input = base();
    const out = runPlacer(input) as { sections: Record<string, unknown> };
    for (const id of input.sectionIds) {
      expect(out.sections[id], `missing section ${id}`).toBeDefined();
    }
  });

  it('places a modifier patch onto the right section only', () => {
    const input = base();
    input.sections = { hero: { title: 'New headline' } };
    const out = runPlacer(input) as {
      sections: Record<string, Record<string, unknown>>;
    };
    expect(out.sections.hero.title).toBe('New headline');
    // Untouched sections keep their baseline values.
    expect(out.sections.features).not.toBe(input.templateDefault.sections.features);
    expect(JSON.stringify(out.sections.features)).toBe(
      JSON.stringify(input.templateDefault.sections.features)
    );
  });

  it('deep-merges nested objects without dropping siblings', () => {
    const input = base();
    input.sections = { cta: { title: 'Only the title changed' } };
    const out = runPlacer(input) as { sections: Record<string, Record<string, unknown>> };
    expect(out.sections.cta.title).toBe('Only the title changed');
    // A sibling key written by the template must survive.
    expect(Object.keys(out.sections.cta).length).toBeGreaterThan(1);
  });

  it('places site-level fields', () => {
    const input = base();
    input.site = { brandName: 'Beacon Dental', tagline: 'Gentle dentistry' };
    const out = runPlacer(input) as { brandName: string; tagline: string };
    expect(out.brandName).toBe('Beacon Dental');
    expect(out.tagline).toBe('Gentle dentistry');
  });

  it('ignores empty strings so a blank response cannot wipe content', () => {
    const input = base();
    const before = (seed().site as Record<string, unknown>).brandName as string;
    input.site = { brandName: '   ' };
    const out = runPlacer(input) as { brandName: string };
    expect(out.brandName).toBe(before);
  });

  it('attaches images to the fields renderers read', () => {
    const input = base();
    input.imageMap = {
      hero: 'https://img.test/hero.jpg',
      'service-0': 'https://img.test/s0.jpg',
      'service-1': 'https://img.test/s1.jpg',
    };
    const out = runPlacer(input) as {
      sections: Record<string, Record<string, unknown>>;
      imagePrompts: Record<string, string>;
    };
    expect(out.imagePrompts.hero).toBe('https://img.test/hero.jpg');
    expect(out.sections.features).toBeDefined();
  });

  it('never mutates the shared template definition', () => {
    const input = base();
    const snapshot = JSON.stringify(input.templateDefault);
    input.sections = { hero: { title: 'Changed' } };
    runPlacer(input);
    expect(JSON.stringify(input.templateDefault)).toBe(snapshot);
  });

  it('ignores sections the template did not declare', () => {
    const input = base();
    input.sections = { notATemplateSection: { title: 'stray' } };
    const out = runPlacer(input) as { sections: Record<string, unknown> };
    expect(out.sections.notATemplateSection).toBeUndefined();
  });

  it('still produces a full site when the modifier returns nothing', () => {
    // This is the resilience case: the model fails, the visitor's own seeded
    // content must still ship in the correct slots.
    const input = base();
    input.sections = {};
    input.site = {};
    const out = runPlacer(input) as {
      sections: Record<string, unknown>;
      brandName: string;
      ctaPrimary: string;
    };
    expect(Object.keys(out.sections).length).toBeGreaterThan(0);
    expect(out.brandName).toBeTruthy();
    expect(out.ctaPrimary).toBeTruthy();
  });

  it('replaces an array wholesale rather than merging by index', () => {
    const input = base();
    input.sections = { features: { items: [{ id: 'only' }] } };
    const out = runPlacer(input) as {
      sections: Record<string, Record<string, { items: unknown[] }>>;
    };
    expect(out.sections.features.items).toHaveLength(1);
    expect(out.sections.features.items[0]).toEqual({ id: 'only' });
  });

  it('carries every top-level field the app expects', () => {
    const out = runPlacer(base()) as Record<string, unknown>;
    for (const key of [
      'brandName', 'tagline', 'description', 'ctaPrimary',
      'ctaSecondary', 'niche', 'theme', 'sections', 'imagePrompts',
    ]) {
      expect(out[key], `missing ${key}`).toBeDefined();
    }
  });
});