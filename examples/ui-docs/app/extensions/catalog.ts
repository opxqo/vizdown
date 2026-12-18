import {
  VIZDOWN_EXTENSION_CATEGORIES,
  VIZDOWN_EXTENSION_STATUSES,
  VIZDOWN_EXTENSIONS,
  type VizdownExtensionCategory,
  type VizdownExtensionStatus,
} from '@vizdown/spec';

/**
 * Docs-side extension catalog (T011/T012).
 *
 * Protocol fields (`name`, `kind`, `category`, `status`, `since`, `engine`, `summary`)
 * come from `@vizdown/spec`'s `VIZDOWN_EXTENSIONS`. This file only holds docs-only
 * metadata (`docs`, `examples`, `replacedBy`) plus the deprecated docs-only
 * `ArchitectureDiagram` entry.
 */

export type ExtensionCategory = VizdownExtensionCategory;
export type ExtensionStatus = VizdownExtensionStatus;

export interface CatalogEntry {
  /** The name a program calls: `InteractiveChart`, or `@Json` for a function. */
  name: string;
  kind: 'component' | 'function';
  category: ExtensionCategory;
  status: ExtensionStatus;
  /** Task card that introduced it. */
  since: string;
  /** Rendering engine, when there is one. */
  engine?: { zh: string; en: string };
  summary: { zh: string; en: string };
  /** Docs slug path, the same in both locales (English adds the `/en` prefix). */
  docs: string;
  /** Example IDs shown on the component page; the first is the smallest use. */
  examples: string[];
  /** For a deprecated entry: what to use instead. */
  replacedBy?: string;
}

export const CATEGORIES = VIZDOWN_EXTENSION_CATEGORIES;
export const STATUSES = VIZDOWN_EXTENSION_STATUSES;

const DOCS_META: Record<string, { docs: string; examples: string[]; replacedBy?: string }> = {
  InteractiveChart: {
    docs: 'extensions/data-visualization/interactive-chart',
    examples: ['chart-01-bar', 'chart-05-line', 'chart-41-simulator'],
  },
  Plot: {
    docs: 'extensions/data-visualization/plot',
    examples: ['compose-01-concurrency', 'compose-02-discount'],
  },
  Meter: {
    docs: 'extensions/data-visualization/meter',
    examples: ['compose-01-concurrency', 'compose-02-discount'],
  },
  SemanticDiagram: {
    docs: 'extensions/diagrams/semantic-diagram',
    examples: ['diag-01-hierarchical', 'diag-08-flowchart', 'diag-13-tree'],
  },
  MermaidDiagram: {
    docs: 'extensions/diagrams/mermaid-diagram',
    examples: ['mmd-01-flowchart', 'mmd-04-sequence', 'mmd-09-er'],
  },
  CopyButton: {
    docs: 'extensions/utilities/copy-button',
    examples: ['genui-01', 'genui-16'],
  },
  DownloadButton: {
    docs: 'extensions/utilities/download-button',
    examples: ['genui-28'],
  },
  ClearOnChange: {
    docs: 'extensions/utilities/clear-on-change',
    examples: ['genui-24', 'compose-03-config'],
  },
  '@Json': {
    docs: 'extensions/utilities/json',
    examples: ['compose-03-config'],
  },
};

const DOCS_ONLY_ENTRIES: readonly CatalogEntry[] = [
  {
    name: 'ArchitectureDiagram',
    kind: 'component',
    category: 'diagrams',
    status: 'deprecated',
    since: 'T003',
    summary: {
      zh: '早期的分层架构图组件，已由 SemanticDiagram 的层级布局取代。',
      en: 'The early layered architecture diagram, superseded by the hierarchy layout of SemanticDiagram.',
    },
    docs: 'extensions/diagrams/architecture-diagram',
    examples: ['ext-architecture-diagram'],
    replacedBy: 'SemanticDiagram',
  },
];

const PACKAGE_ENTRIES: CatalogEntry[] = VIZDOWN_EXTENSIONS.map((entry) => {
  const meta = DOCS_META[entry.name];
  if (!meta) throw new Error(`Missing docs metadata for extension ${entry.name}`);
  return {
    name: entry.name,
    kind: entry.kind,
    category: entry.category,
    status: entry.status,
    since: entry.since,
    engine: 'engine' in entry ? entry.engine : undefined,
    summary: entry.summary,
    ...meta,
  };
});

// Keep sidebar order matching CATEGORIES: ArchitectureDiagram stays right after MermaidDiagram.
export const EXTENSION_CATALOG: readonly CatalogEntry[] = [
  ...PACKAGE_ENTRIES.filter((e) => e.category !== 'utilities'),
  ...DOCS_ONLY_ENTRIES,
  ...PACKAGE_ENTRIES.filter((e) => e.category === 'utilities'),
];

export const catalogEntry = (name: string): CatalogEntry | undefined =>
  EXTENSION_CATALOG.find((e) => e.name === name);

/**
 * Playground preset groups, in menu order. A preset belongs to the first group
 * whose prefix it starts with; everything else is a built-in example.
 */
export const PRESET_GROUPS: ReadonlyArray<{ id: string; zh: string; en: string; prefixes: string[] }> = [
  { id: 'data-visualization', zh: '数据可视化', en: 'Data visualization', prefixes: ['chart-'] },
  { id: 'diagrams', zh: '图示', en: 'Diagrams', prefixes: ['diag-', 'mmd-', 'ext-'] },
  { id: 'blocks', zh: '区块', en: 'Blocks', prefixes: ['genui-', 'compose-'] },
];

export const BUILTIN_GROUP = { id: 'builtin', zh: '内置组件', en: 'Built-in' } as const;

export function presetGroup(id: string): string {
  return PRESET_GROUPS.find((g) => g.prefixes.some((p) => id.startsWith(p)))?.id ?? BUILTIN_GROUP.id;
}
