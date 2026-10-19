import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getAllTemplates, getTemplate } from '../src/templates/index';
import { rendererMap } from '../src/lib/rendererMap';
import { getApiTemplate, getAllApiTemplates } from '../api/_lib/templates';

const ROOT = join(__dirname, '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

describe('template registry parity', () => {
  const client = getAllTemplates().map((t) => t.metadata.id).sort();
  const server = getAllApiTemplates().map((t) => t.metadata.id).sort();

  it('registers every template on the client', () => {
    expect(client.length).toBeGreaterThan(0);
    expect(new Set(client).size).toBe(client.length);
  });

  it('keeps the server copy in sync with the client copy', () => {
    // The API holds a second, hand-maintained copy of every template's
    // baseline content. A mismatch means generation silently runs against a
    // schema the renderer does not know about.
    expect(server).toEqual(client);
  });

  it('has a lazy renderer chunk for every registered template', () => {
    for (const id of client) {
      expect(rendererMap[id], `rendererMap is missing "${id}"`).toBeDefined();
    }
  });

  it('has an export entry for every registered template', () => {
    const exportSrc = read('src/lib/exportSite.ts');
    for (const id of client) {
      expect(
        exportSrc.includes(`templates/${id}/Renderer`),
        `exportSite.ts cannot export "${id}"`
      ).toBe(true);
    }
  });

  it('has no renderer chunk pointing at a deleted template', () => {
    const dirs = readdirSync(join(ROOT, 'src', 'templates'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    expect(Object.keys(rendererMap).sort()).toEqual(dirs.sort());
  });

  it('exposes complete, well-formed metadata', () => {
    for (const t of getAllTemplates()) {
      const m = t.metadata;
      expect(m.id, 'id').toBeTruthy();
      expect(m.name, `${m.id} name`).toBeTruthy();
      expect(m.category, `${m.id} category`).toBeTruthy();
      expect(m.description, `${m.id} description`).toBeTruthy();
      expect(m.style.length, `${m.id} style`).toBeGreaterThan(0);
      expect(m.sections.length, `${m.id} sections`).toBeGreaterThan(0);
      expect(m.theme.background, `${m.id} background`).toMatch(/^#[0-9a-f]{3,8}$/i);
      expect(m.theme.foreground, `${m.id} foreground`).toMatch(/^#[0-9a-f]{3,8}$/i);
      expect(m.theme.accent, `${m.id} accent`).toMatch(/^#[0-9a-f]{3,8}$/i);
    }
  });

  it('keeps template ids unique across the registry', () => {
    const ids = getAllTemplates().map((t) => t.metadata.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every template default content that covers its own sections', () => {
    for (const t of getAllTemplates()) {
      const sections = (t.defaultContent.sections ?? {}) as Record<string, unknown>;
      for (const key of t.metadata.sections) {
        expect(sections[key], `${t.metadata.id} is missing section "${key}"`).toBeDefined();
      }
      const site = (t.defaultContent.site ?? {}) as Record<string, unknown>;
      expect(site.brandName, `${t.metadata.id} brandName`).toBeTruthy();
      expect(site.tagline, `${t.metadata.id} tagline`).toBeTruthy();
    }
  });

  it('resolves templates by id on both client and server', () => {
    for (const id of client) {
      expect(getTemplate(id)?.metadata.id).toBe(id);
      expect(getApiTemplate(id)?.metadata.id).toBe(id);
    }
    expect(getTemplate('does-not-exist')).toBeUndefined();
    expect(getApiTemplate('does-not-exist')).toBeUndefined();
  });

  it('keeps client and server theme colours identical', () => {
    for (const t of getAllTemplates()) {
      const api = getApiTemplate(t.metadata.id);
      expect(api?.metadata.theme, `${t.metadata.id} theme drift`).toEqual(t.metadata.theme);
    }
  });
});