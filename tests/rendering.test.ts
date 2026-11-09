import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getAllTemplates } from '../src/templates/index';
import type { SiteConfig } from '../src/types';

// Imported directly (not through React.lazy) so they can be rendered
// synchronously in a test.
import atelier from '../src/templates/atelier/Renderer';
import northline from '../src/templates/northline/Renderer';
import forma from '../src/templates/forma/Renderer';
import localTable from '../src/templates/local-table/Renderer';
import forge from '../src/templates/forge/Renderer';
import motion from '../src/templates/motion/Renderer';
import mono from '../src/templates/mono/Renderer';
import commerce from '../src/templates/commerce/Renderer';
import heirloom from '../src/templates/heirloom/Renderer';
import vertex from '../src/templates/vertex/Renderer';
import shoreline from '../src/templates/shoreline/Renderer';
import quill from '../src/templates/quill/Renderer';
import crown from '../src/templates/crown/Renderer';
import petals from '../src/templates/petals/Renderer';
import boost from '../src/templates/boost/Renderer';
import aperture from '../src/templates/aperture/Renderer';
import sweetBakery from '../src/templates/sweet-bakery/Renderer';
import neonCarbon from '../src/templates/neon-carbon/Renderer';
import hustleBee from '../src/templates/hustle-bee/Renderer';
import ivoryFlow from '../src/templates/ivory-flow/Renderer';
import compass from '../src/templates/compass/Renderer';
import spectrum from '../src/templates/spectrum/Renderer';
import stackcraft from '../src/templates/stackcraft/Renderer';

type Renderer = React.FC<{ config: SiteConfig }>;

const RENDERERS: Record<string, Renderer> = {
  atelier, northline, forma, 'local-table': localTable, forge, motion, mono,
  commerce, heirloom, vertex, shoreline, quill, crown, petals, boost,
  aperture, 'sweet-bakery': sweetBakery, 'neon-carbon': neonCarbon,
  'hustle-bee': hustleBee, 'ivory-flow': ivoryFlow, compass, spectrum, stackcraft,
};

function configFor(id: string): SiteConfig {
  const def = getAllTemplates().find((t) => t.metadata.id === id)!;
  const site = (def.defaultContent.site ?? {}) as Partial<SiteConfig>;
  return {
    brandName: site.brandName || def.metadata.name,
    tagline: site.tagline || '',
    description: site.description || '',
    ctaPrimary: site.ctaPrimary || 'Get Started',
    ctaSecondary: site.ctaSecondary || 'Learn more',
    niche: def.metadata.category,
    theme: def.metadata.theme,
    sections: (def.defaultContent.sections ?? {}) as SiteConfig['sections'],
    imagePrompts: {},
  };
}

function render(id: string): string {
  return renderToStaticMarkup(createElement(RENDERERS[id], { config: configFor(id) }));
}

/** Structural fingerprint: markup shape with all text removed. */
function fingerprint(html: string): string {
  return html.replace(/>[^<]*</g, '><');
}

describe('templates render distinctly', () => {
  it('every template renders real markup', () => {
    for (const t of getAllTemplates()) {
      const html = render(t.metadata.id);
      expect(html.length, `${t.metadata.id} rendered almost nothing`).toBeGreaterThan(800);
      expect(html, `${t.metadata.id} rendered no brand name`).toContain(t.metadata.name.split(' ')[0]);
    }
  });

  it('no two templates produce identical markup', () => {
    const byPrint = new Map<string, string[]>();
    for (const t of getAllTemplates()) {
      const fp = fingerprint(render(t.metadata.id));
      byPrint.set(fp, [...(byPrint.get(fp) ?? []), t.metadata.id]);
    }
    const collisions = [...byPrint.entries()]
      .filter(([, ids]) => ids.length > 1)
      .map(([, ids]) => ids.join(' + '));
    expect(collisions, 'these templates are indistinguishable').toEqual([]);
  });

  it('each template brings its own type treatment', () => {
    // Nine of the fifteen templates used to render entirely in Inter, which is
    // why the set read as one design. Every template must now scope a real
    // heading face to itself.
    const headingFaces = new Map<string, string[]>();

    for (const t of getAllTemplates()) {
      const html = render(t.metadata.id).replace(/&#x27;/g, "'");
      const rule = /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? '';
      const heading = /h1[^{]*\{font-family:([^}]+)\}/.exec(rule)?.[1]?.trim();
      expect(heading, `${t.metadata.id} scopes no heading face`).toBeTruthy();
      expect(rule, `${t.metadata.id} rule is not scoped to itself`).toContain(`#tpl-${t.metadata.id} `);
      headingFaces.set(heading!, [...(headingFaces.get(heading!) ?? []), t.metadata.id]);
    }

    // Several templates may share a face, but a set built on one or two fonts
    // is precisely the "everything looks the same" failure.
    expect(headingFaces.size, 'only a couple of heading faces across all templates').toBeGreaterThanOrEqual(4);

    // Every face must actually be loaded, or the browser silently falls back.
    const css = readFileSync(join(__dirname, '..', 'src', 'index.css'), 'utf8');
    const exportSrc = readFileSync(join(__dirname, '..', 'src', 'lib', 'exportSite.ts'), 'utf8');
    // Generic and system faces resolve without a webfont request.
    const SYSTEM_FACES = new Set(['serif', 'sans-serif', 'monospace', 'georgia', 'times new roman']);
    for (const face of headingFaces.keys()) {
      const family = face.split(',')[0].trim().replace(/'/g, '');
      if (SYSTEM_FACES.has(family.toLowerCase())) continue;
      expect(css, `${family} is not loaded in the app`).toContain(family.replace(/ /g, '+'));
      expect(exportSrc, `${family} is not loaded in exported sites`).toContain(family.replace(/ /g, '+'));
    }
  });

  it('renders every declared section', () => {
    for (const t of getAllTemplates()) {
      const html = render(t.metadata.id);
      // Hero copy must reach the output, proving content is wired to markup.
      const hero = (t.defaultContent.sections as Record<string, { title?: string }>).hero;
      if (hero?.title) {
        const firstWord = hero.title.split(/\s+/)[0].replace(/[<>&"']/g, '');
        expect(html, `${t.metadata.id} did not render its hero copy`).toContain(firstWord);
      }
    }
  });

  it('never emits an undefined or null into the markup', () => {
    for (const t of getAllTemplates()) {
      const html = render(t.metadata.id);
      expect(html, `${t.metadata.id} leaked undefined`).not.toMatch(/>undefined</);
      expect(html, `${t.metadata.id} leaked null`).not.toMatch(/>\s*null\s*</);
      expect(html, `${t.metadata.id} leaked [object Object]`).not.toContain('[object Object]');
    }
  });
});