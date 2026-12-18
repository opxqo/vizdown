import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MERMAID_PRESETS } from './mermaid-presets';

const legacyIds = [
  'mmd-01-flowchart', 'mmd-02-flowchart-lr', 'mmd-03-subgraph', 'mmd-04-sequence',
  'mmd-05-sequence-advanced', 'mmd-06-state', 'mmd-07-dag', 'mmd-08-class', 'mmd-09-er',
  'mmd-10-requirement', 'mmd-11-gitgraph', 'mmd-12-c4-context', 'mmd-13-c4-container',
  'mmd-14-c4-deployment', 'mmd-15-mindmap', 'mmd-16-timeline', 'mmd-17-gantt',
  'mmd-18-journey', 'mmd-19-kanban', 'mmd-20-pie', 'mmd-21-xy-bar', 'mmd-22-xy-combined',
  'mmd-23-quadrant', 'mmd-24-sankey', 'mmd-25-radar', 'mmd-26-treemap',
  'mmd-27-architecture', 'mmd-28-ishikawa', 'mmd-29-packet', 'mmd-30-unified-arch',
];
const addedIds = [
  'mmd-31-c4-component', 'mmd-32-c4-dynamic', 'mmd-33-usecase', 'mmd-34-xy-line',
  'mmd-35-venn', 'mmd-36-block', 'mmd-37-treeview', 'mmd-38-swimlane', 'mmd-39-wardley',
  'mmd-40-cynefin', 'mmd-41-eventmodeling', 'mmd-42-agentflow', 'mmd-43-railroad', 'mmd-44-info',
];
const docs = new URL('../../content/docs/', import.meta.url);
const pages = new URL('extensions/diagrams/mermaid-diagram/', docs);
const read = (base: URL, name: string) => readFileSync(new URL(name, base), 'utf8');

describe('Mermaid showcase', () => {
  const ids = MERMAID_PRESETS.map((preset) => preset.id);

  it('contains exactly 44 unique presets', () => {
    expect(ids).toHaveLength(44);
    expect(new Set(ids).size).toBe(44);
  });

  it('preserves all 30 public IDs and their numbering', () => {
    expect(ids.slice(0, 30)).toEqual(legacyIds);
    for (const [i, preset] of MERMAID_PRESETS.entries()) {
      expect(preset.index).toBe(String(i + 1).padStart(2, '0'));
    }
  });

  it('includes the 14 added diagrams with Mermaid source', () => {
    expect(ids.slice(30)).toEqual(addedIds);
    for (const preset of MERMAID_PRESETS.slice(30)) {
      expect(preset.spec.code.trim(), preset.id).not.toBe('');
    }
  });

  it('keeps titles in their own language', () => {
    for (const preset of MERMAID_PRESETS) {
      expect(preset.nameEn, preset.id).not.toMatch(/\p{Script=Han}/u);
      expect(preset.nameZh, preset.id).not.toContain('·');
    }
    for (const preset of MERMAID_PRESETS.slice(30)) {
      expect(preset.nameZh, preset.id).toMatch(/^\p{Script=Han}+$/u);
    }
  });

  it.each(['zh', 'en'])('mounts each diagram once on its category page in %s', (locale) => {
    const suffix = locale === 'en' ? '.en.mdx' : '.mdx';
    const files = readdirSync(pages).filter((file) =>
      file.endsWith(suffix) && (locale === 'en' || !file.endsWith('.en.mdx')),
    );
    const mounted = files.flatMap((file) =>
      [...read(pages, file).matchAll(/<OpenUIPreview id="(mmd-[^"]+)" \/>/g)].map((match) => [match[1], file]),
    );
    expect(mounted.sort()).toEqual(MERMAID_PRESETS.map((preset) => [preset.id, `${preset.category}${suffix}`]).sort());
  });

  it.each(['index.mdx', 'index.en.mdx'])('restores both original TypeScript blocks in %s', (file) => {
    const section = read(docs, `blocks/${file}`).split(/^### 7\.3 /m)[1]?.split(/^## /m)[0] ?? '';
    expect(section).toContain('```ts\ntype RichComponent =');
    expect(section).toContain('```ts\nconst componentRegistry =');
    expect(section).not.toMatch(/无法还原|cannot be restored/);
  });
});
