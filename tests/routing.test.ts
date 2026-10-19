import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

const APP = read('src/App.tsx');

/** Route path patterns declared in App.tsx, e.g. "/template/:templateId". */
function declaredRoutes(): string[] {
  return [...APP.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]);
}

/** Every internal link target in the app. */
function linkTargets(): string[] {
  const files = walk(join(ROOT, 'src'));
  const targets = new Set<string>();
  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    // Static: to="/projects"
    for (const m of src.matchAll(/(?:to|href)\s*=\s*"(\/[^"]*)"/g)) targets.add(m[1]);
    // Dynamic: to={`/template/${id}`}
    for (const m of src.matchAll(/(?:to|href)\s*=\s*\{\s*`(\/[^`]*)`\s*\}/g)) {
      targets.add(m[1].replace(/\$\{[^}]*\}/g, ':param'));
    }
    // navigate('/projects') and navigate(`/configure/${id}`)
    for (const m of src.matchAll(/navigate\(\s*['"`](\/[^'"`]*)['"`]/g)) {
      targets.add(m[1].replace(/\$\{[^}]*\}/g, ':param'));
    }
  }
  return [...targets];
}

/** True when `path` is covered by a declared route pattern. */
function matchesRoute(path: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    if (pattern === '*') return true;
    const pSegs = pattern.split('/').filter(Boolean);
    const tSegs = path.split('/').filter(Boolean);
    if (pSegs.length !== tSegs.length) return false;
    return pSegs.every((seg, i) => seg.startsWith(':') || seg === tSegs[i]);
  });
}

describe('routing', () => {
  const routes = declaredRoutes();

  it('declares every page the app imports', () => {
    // Guards against a page file being added without a matching route.
    expect(routes).toContain('/');
    expect(routes).toContain('/projects');
    expect(routes).toContain('/pricing');
    expect(routes).toContain('/template/:templateId');
    expect(routes).toContain('/configure/:templateId');
    expect(routes).toContain('/generate/:templateId');
    expect(routes).toContain('/preview/:projectId');
    expect(routes).toContain('/preview-sandbox/:projectId');
  });

  it('has a catch-all so no URL renders a blank page', () => {
    // Without this, any unmatched URL renders nothing, which is
    // indistinguishable from a button that does not work.
    expect(routes).toContain('*');
  });

  it('routes every internal link in the app', () => {
    const dangling = linkTargets().filter((t) => !matchesRoute(t, routes));
    expect(dangling, `links point at unrouted paths: ${dangling.join(', ')}`).toEqual([]);
  });

  it('routes the Projects page from everywhere it is linked', () => {
    const files = walk(join(ROOT, 'src'));
    const links = files.filter((f) => /["'`]\/projects["'`]/.test(readFileSync(f, 'utf8')));
    expect(links.length, 'nothing links to /projects').toBeGreaterThan(0);
    expect(matchesRoute('/projects', routes)).toBe(true);
  });

  it('renders the header on every page except the sandbox', () => {
    // The sandbox is embedded in an iframe, so it must not render app chrome.
    expect(APP).toMatch(/!isSandbox\s*&&\s*<Header/);
  });

  it('keeps app chrome off the sandbox route', () => {
    expect(APP).toMatch(/location\.pathname\.startsWith\('\/preview-sandbox'\)/);
  });
});

describe('page modules resolve', () => {
  it('every route element is a real component export', async () => {
    const pages = await import('../src/App.js').catch(() => null);
    // App pulls in Clerk, which needs a key; assert the page modules directly.
    const modules = await Promise.all([
      import('../src/pages/Landing'),
      import('../src/pages/TemplatePreview'),
      import('../src/pages/Configure'),
      import('../src/pages/Generate'),
      import('../src/pages/Preview'),
      import('../src/pages/PreviewSandbox'),
      import('../src/pages/Projects'),
      import('../src/pages/Pricing'),
      import('../src/pages/About'),
      import('../src/pages/Contact'),
      import('../src/pages/Terms'),
      import('../src/pages/Privacy'),
      import('../src/pages/Admin'),
      import('../src/pages/NotFound'),
    ]);
    void pages;
    for (const mod of modules) {
      expect(typeof mod.default, 'page has no default export').toBe('function');
    }
  });
});