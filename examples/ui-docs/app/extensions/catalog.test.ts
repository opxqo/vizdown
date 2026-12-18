import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CATEGORIES, EXTENSION_CATALOG, PRESET_GROUPS, presetGroup } from './catalog';
import { EXTENSION_COMPONENTS, EXTENSION_FUNCTIONS } from './library';
import { MOVED_SECTIONS, movedFrom, movedTo, redirectPageHtml } from '../lib/redirects';

// The site's modules use the `@/` alias, which the root vitest run does not resolve,
// so registration and example IDs are checked against the source text.
const SITE = fileURLToPath(new URL('../..', import.meta.url));
const DOCS = join(SITE, 'content/docs');
const read = (path: string) => readFileSync(join(SITE, path), 'utf8');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const DATA_IDS = new Set(
  readdirSync(join(SITE, 'app/data'))
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .flatMap((f) => [...read(`app/data/${f}`).matchAll(/['"`]((?:chart|diag|mmd|genui|compose|ext)-[\w-]+)['"`]/g)].map((m) => m[1])),
);

/** A docs slug path resolves to a page in this locale. */
function pageExists(slugPath: string, locale: 'zh' | 'en'): boolean {
  const ext = locale === 'zh' ? '.mdx' : '.en.mdx';
  const base = join(DOCS, slugPath.replace(/\/$/, ''));
  return slugPath === '' ? existsSync(join(DOCS, `index${ext}`)) : existsSync(base + ext) || existsSync(join(base, `index${ext}`));
}

const meta = (dir: string, locale: 'zh' | 'en') =>
  JSON.parse(readFileSync(join(DOCS, dir, locale === 'zh' ? 'meta.json' : 'meta.en.json'), 'utf8')) as {
    pages?: string[];
  };

describe('extension catalog', () => {
  it('has unique names, and functions start with @', () => {
    const names = EXTENSION_CATALOG.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    for (const e of EXTENSION_CATALOG) expect(e.name.startsWith('@')).toBe(e.kind === 'function');
  });

  it('matches what library.ts registers', () => {
    expect(Object.keys(EXTENSION_COMPONENTS).sort()).toEqual(
      EXTENSION_CATALOG.filter((e) => e.kind === 'component').map((e) => e.name).sort(),
    );
    expect(Object.keys(EXTENSION_FUNCTIONS).sort()).toEqual(
      EXTENSION_CATALOG.filter((e) => e.kind === 'function').map((e) => e.name).sort(),
    );
  });

  it('places every entry under its category and has a page in both languages', () => {
    for (const e of EXTENSION_CATALOG) {
      expect(e.docs.startsWith(`extensions/${e.category}/`), e.name).toBe(true);
      expect(pageExists(e.docs, 'zh'), `${e.docs} (zh)`).toBe(true);
      expect(pageExists(e.docs, 'en'), `${e.docs} (en)`).toBe(true);
      const file = [join(DOCS, `${e.docs}.mdx`), join(DOCS, e.docs, 'index.mdx')].find((f) => existsSync(f))!;
      const page = readFileSync(file, 'utf8');
      expect(page.includes(`<ComponentHeader name="${e.name}"`), e.name).toBe(true);
    }
  });

  it('lists only example IDs that exist', () => {
    for (const e of EXTENSION_CATALOG) {
      expect(e.examples.length, e.name).toBeGreaterThan(0);
      for (const id of e.examples) expect(DATA_IDS.has(id), `${e.name}: ${id}`).toBe(true);
    }
  });

  it('gives deprecated entries a replacement that is not deprecated', () => {
    for (const e of EXTENSION_CATALOG.filter((x) => x.status === 'deprecated')) {
      const to = EXTENSION_CATALOG.find((x) => x.name === e.replacedBy);
      expect(to?.status, e.name).not.toBe('deprecated');
    }
  });

  it('orders the sidebar like the catalog', () => {
    for (const locale of ['zh', 'en'] as const) {
      const top = meta('extensions', locale).pages ?? [];
      const order = CATEGORIES.map((c) => c.id);
      expect(top.filter((p) => order.includes(p as never))).toEqual(order);
      for (const c of CATEGORIES) {
        const expected = EXTENSION_CATALOG.filter((e) => e.category === c.id).map((e) => e.docs.split('/').pop());
        expect(meta(`extensions/${c.id}`, locale).pages, `${c.id} (${locale})`).toEqual(expected);
      }
    }
  });

  it('groups every catalog example into its Playground group', () => {
    const groupOf = { 'data-visualization': 'data-visualization', diagrams: 'diagrams' } as Record<string, string>;
    for (const e of EXTENSION_CATALOG) {
      for (const id of e.examples) {
        const group = presetGroup(id);
        expect(PRESET_GROUPS.some((g) => g.id === group), id).toBe(true);
        if (groupOf[e.category] && !id.startsWith('compose-')) expect(group, id).toBe(groupOf[e.category]);
      }
    }
  });
});

describe('docs links and redirects', () => {
  const files = walk(DOCS).filter((f) => f.endsWith('.mdx'));

  it('keeps every moved section reachable from its old path', () => {
    for (const [from, to] of MOVED_SECTIONS) {
      expect(existsSync(join(DOCS, from)), `${from} should be gone`).toBe(false);
      expect(pageExists(to, 'zh') && pageExists(to, 'en'), `${to} should exist`).toBe(true);
      expect(movedTo(from)).toBe(to);
      expect(movedFrom(to)).toBe(from);
    }
    for (const file of files) {
      const slug = file.slice(DOCS.length + 1).replace(/(\/index)?(\.en)?\.mdx$/, '').replace(/^index$/, '');
      const old = movedFrom(slug);
      if (old) expect(movedTo(old)).toBe(slug);
    }
    expect(movedTo('extensions/semantic-diagrams/architecture')).toBe('extensions/diagrams/semantic-diagram/architecture');
    expect(movedTo('extensions/generative-ui/cards')).toBe('blocks/cards');
    expect(movedTo('extensions/semantic-diagrams-old')).toBeNull();
    expect(movedTo('extensions/composable')).toBe('blocks/simulators');
    expect(movedFrom('blocks/simulators')).toBe('extensions/composable');
    expect(movedFrom('blocks/cards')).toBe('extensions/generative-ui/cards');
  });

  it('builds redirect pages that carry the anchor and query over', () => {
    const html = redirectPageHtml('/en/docs/blocks/cards');
    expect(html).toContain('location.replace("/en/docs/blocks/cards" + location.search + location.hash)');
    // Without JavaScript the meta refresh and the link still lead to the new page.
    expect(html).toContain('<noscript><meta http-equiv="refresh" content="0;url=/en/docs/blocks/cards"></noscript>');
    expect(html).toContain('<a href="/en/docs/blocks/cards">');
    const odd = redirectPageHtml('/docs/a"</script><b>');
    expect(odd).not.toContain('</script><b>');
    expect(odd).toContain('href="/docs/a&quot;&lt;/script&gt;&lt;b&gt;"');
  });

  it('rewrites React Router redirect pages for every moved page at build end', () => {
    // React Router prerenders a bare meta refresh that drops the #anchor; the config
    // must overwrite each old address with redirectPageHtml after prerendering.
    const config = read('react-router.config.ts');
    expect(config).toMatch(/async buildEnd\(/);
    expect(config).toMatch(/redirectPageHtml\(newUrl\)/);
    expect(config).toMatch(/for \(const \[oldUrl\] of movedPages\(source\)\) paths\.push\(oldUrl\)/);
  });

  it('has front matter with a title and well-quoted strings', () => {
    const bad: string[] = [];
    for (const file of files) {
      const head = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      if (!/^title: /m.test(head)) bad.push(`${file}: no title`);
      for (const m of head.matchAll(/^\w+: "(.*)"$/gm)) if (/(?<!\\)"/.test(m[1])) bad.push(`${file}: ${m[0]}`);
    }
    expect(bad).toEqual([]);
  });

  it('has no internal link to a missing page', () => {
    const broken: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(/\]\((\/en)?\/docs\/?([^)#\s]*)/g)) {
        const locale = m[1] ? 'en' : 'zh';
        if (!pageExists(m[2], locale)) broken.push(`${file.slice(DOCS.length + 1)} → ${m[0].slice(2)}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('previews only examples that exist', () => {
    const missing: string[] = [];
    let count = 0;
    for (const file of files) {
      for (const m of readFileSync(file, 'utf8').matchAll(/<OpenUIPreview id="([^"]+)"/g)) {
        if (!/^(chart|diag|mmd|genui|compose|ext)-/.test(m[1])) continue;
        count += 1;
        if (!DATA_IDS.has(m[1])) missing.push(m[1]);
      }
    }
    expect(missing).toEqual([]);
    expect(count).toBeGreaterThan(250);
  });
});
