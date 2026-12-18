import { MAX_LAYERS, MAX_ROWS } from './plot/schema.js';

/**
 * Protocol-level catalog of Vizdown extension components and functions.
 *
 * Single source of truth for names, signatures, descriptions, categories,
 * statuses, and prompt generation. Deprecated docs-only entries (such as
 * `ArchitectureDiagram`) are intentionally excluded from the published packages.
 */

export type VizdownExtensionCategory = 'data-visualization' | 'diagrams' | 'utilities';
export type VizdownExtensionStatus = 'stable' | 'beta' | 'experimental' | 'deprecated';

export interface VizdownExtensionEntry {
  /** The name a program calls: `InteractiveChart`, or `@Json` for a function. */
  name: string;
  kind: 'component' | 'function';
  category: VizdownExtensionCategory;
  status: VizdownExtensionStatus;
  /** Task card that introduced it. */
  since: string;
  /** Rendering engine, when there is one. */
  engine?: { zh: string; en: string };
  summary: { zh: string; en: string };
  signature: string;
  /** Exact description passed to `defineComponent` / `defineFunction`. */
  description: string;
  whenToUse: string;
}

export const VIZDOWN_EXTENSION_CATEGORIES: ReadonlyArray<{
  id: VizdownExtensionCategory;
  zh: string;
  en: string;
}> = [
  { id: 'data-visualization', zh: '数据可视化', en: 'Data visualization' },
  { id: 'diagrams', zh: '图示', en: 'Diagrams' },
  { id: 'utilities', zh: '工具', en: 'Utilities' },
];

export const VIZDOWN_EXTENSION_STATUSES: Record<
  VizdownExtensionStatus,
  { zh: string; en: string; descZh: string; descEn: string }
> = {
  stable: {
    zh: '稳定',
    en: 'Stable',
    descZh: '签名和行为不再做不兼容的改动。',
    descEn: 'No breaking changes to signature or behavior.',
  },
  beta: {
    zh: '测试',
    en: 'Beta',
    descZh: '已验收、有成套示例，正式发布前签名可能微调。',
    descEn: 'Accepted and covered by examples; the signature may still be tuned before release.',
  },
  experimental: {
    zh: '实验',
    en: 'Experimental',
    descZh: '原型阶段，签名和行为可能随评测调整，不要用在长期保存的程序里。',
    descEn: 'A prototype; signature and behavior may change after evaluation. Avoid it in programs you keep.',
  },
  deprecated: {
    zh: '弃用',
    en: 'Deprecated',
    descZh: '已有替代，仍可渲染旧程序，新程序请改用替代组件。',
    descEn: 'Superseded; old programs still render, new ones should use the replacement.',
  },
};

export const VIZDOWN_EXTENSIONS = [
  {
    name: 'InteractiveChart',
    kind: 'component',
    category: 'data-visualization',
    status: 'beta',
    since: 'T007',
    engine: { zh: 'Apache ECharts 6', en: 'Apache ECharts 6' },
    summary: {
      zh: '41 种交互式数据图表，统一的语义数据协议，带悬浮提示、数据表和导出。',
      en: '41 interactive chart types on one semantic data protocol, with tooltips, a data table and export.',
    },
    signature:
      'InteractiveChart(chartType: string, data: object, title?: string, subtitle?: string, options?: object, theme?: string)',
    description:
      'Interactive data chart powered by Apache ECharts: 41 chart types (bar, line, pie, scatter, histogram, boxplot, heatmap, radar, treemap, waterfall, combo, gauge, sparkline, bullet, candlestick, funnel, sankey, sunburst, calendar, parallel, violin, density, errorBar, lollipop, slope, dashboard, simulator…). Emit only semantic data; colors, axes and layout are decided by the renderer. Tooltips, PNG export, a data-table view and source copy are built in.',
    whenToUse:
      'Rich statistical, business, multidimensional, or interactive data visualizations beyond simple editorial trends.',
  },
  {
    name: 'Plot',
    kind: 'component',
    category: 'data-visualization',
    status: 'experimental',
    since: 'T010',
    engine: { zh: 'Apache ECharts 6', en: 'Apache ECharts 6' },
    summary: {
      zh: '可叠加的折线、面积、散点和阈值线图层，数据来自 `$状态` 与派生值，随控件实时更新。',
      en: 'Stackable line, area, point and threshold layers fed by `$state` and derived values; updates live with controls.',
    },
    signature:
      'Plot(spec: {title?, xLabel?, yLabel?, unit?, layers: {mark: "line"|"area"|"point"|"rule", data: object[], x?, y, xType?, role?}[]})',
    description: `Composable chart. spec: {title?: string, xLabel?: string, yLabel?: string, unit?: string, layers: {mark: "line" | "area" | "point" | "rule", data: object[], x?: string, y: string, xType?: "number" | "category", role?: "highlight"}[]}. x and y name row fields; x is required except for rule; y values are numbers; x values are numbers, or strings/numbers with xType "category"; rule draws a horizontal threshold from its single row (an empty array means no threshold); numbers stay within ±1e15. 1–${MAX_LAYERS} layers, at most ${MAX_ROWS} rows each; no other fields. Colors, axes and size are decided by the renderer. For pie, donut or bar use Chart.`,
    whenToUse: 'Reactive simulators and calculators pairing live `$state` curves with threshold rules or highlights.',
  },
  {
    name: 'Meter',
    kind: 'component',
    category: 'data-visualization',
    status: 'experimental',
    since: 'T010',
    summary: {
      zh: '单个读数的半圆码表，带量程、单位和语义状态。',
      en: 'A half-circle gauge for one reading, with scale, unit and semantic state.',
    },
    signature: 'Meter(spec: {label, value, max, min?, unit?, tone?: "neutral"|"success"|"warning"|"danger"})',
    description:
      'Single-value gauge. spec: {label: string, value: number, max: number, min?: number, unit?: string, tone?: "neutral" | "success" | "warning" | "danger"}. Numbers must be finite and within ±1e15; no other fields. tone is a semantic state; the renderer decides colors and geometry. Put several in a Grid. Define the value statement before the Meter.',
    whenToUse: 'Live KPI gauges inside interactive simulators or threshold readouts.',
  },
  {
    name: 'SemanticDiagram',
    kind: 'component',
    category: 'diagrams',
    status: 'beta',
    since: 'T005',
    engine: { zh: 'Vizdown 布局编译器', en: 'Vizdown layout compiler' },
    summary: {
      zh: '用节点、连线和分组描述的杂志风格矢量图，覆盖 17 种布局、30 种图形和 8 套主题。',
      en: 'Editorial vector diagrams described as nodes, edges and groups: 17 layouts, 30 diagram types, 8 themes.',
    },
    signature: 'SemanticDiagram(layout: string, nodes: object[], edges?: object[], groups?: object[], options?: object)',
    description:
      'Unified Semantic SVG Diagram primitive: one standard schema (layout, nodes, edges?, groups?, options?) compiled into a universal SceneGraph and drawn by a single SVG engine across 8 themes.',
    whenToUse:
      'Editorial system architectures, hierarchies, trees, concept maps, pipelines, and structural diagrams.',
  },
  {
    name: 'MermaidDiagram',
    kind: 'component',
    category: 'diagrams',
    status: 'beta',
    since: 'T006',
    engine: { zh: 'Mermaid 12.4', en: 'Mermaid 12.4' },
    summary: {
      zh: '直接渲染标准 Mermaid 文本：流程、时序、UML、C4 等工程图，带缩放和复制源码。',
      en: 'Renders standard Mermaid text: flow, sequence, UML, C4 and other engineering diagrams, with zoom and copy.',
    },
    signature: 'MermaidDiagram(code: string, title?: string, caption?: string, theme?: string, look?: string)',
    description:
      'Declarative Mermaid diagram renderer powered by official Mermaid 12.x with 1:1 ChatGPT theme, 7 visual styles (including Hand-drawn and Neo), zoom controls, and streaming-safe fallback.',
    whenToUse:
      'Standard engineering diagrams authored in Mermaid syntax (sequence, ER, class, state, Gantt, C4, Sankey, Block, etc.).',
  },
  {
    name: 'CopyButton',
    kind: 'component',
    category: 'utilities',
    status: 'beta',
    since: 'T008',
    summary: {
      zh: '把一段文本复制到剪贴板，按钮短暂显示「已复制」。',
      en: 'Copies a text to the clipboard; the button briefly shows "Copied".',
    },
    signature: 'CopyButton(label: string, text: string, variant?, size?, icon?, block?)',
    description:
      'Button that copies text to the clipboard and briefly shows "Copied". text may be built from $variables, e.g. a JSON or CSV export.',
    whenToUse: 'One-click clipboard copy for generated code, JSON configs, or CSV summaries.',
  },
  {
    name: 'DownloadButton',
    kind: 'component',
    category: 'utilities',
    status: 'beta',
    since: 'T008',
    summary: {
      zh: '在浏览器里生成文件并下载，不发网络请求。',
      en: 'Builds a file in the browser and downloads it, with no network request.',
    },
    signature: 'DownloadButton(label: string, filename: string, content: string, mime?, variant?, size?, icon?)',
    description: 'Button that saves content as a local file named filename, without any network request.',
    whenToUse: 'Client-side export of generated Markdown, JSON, CSV, or config files.',
  },
  {
    name: 'ClearOnChange',
    kind: 'component',
    category: 'utilities',
    status: 'experimental',
    since: 'T008',
    summary: {
      zh: '不渲染任何内容；监听的值一变，就把绑定的 `$标记` 设回 false。',
      en: 'Renders nothing; sets the bound `$flag` back to false whenever the watched value changes.',
    },
    signature: 'ClearOnChange(watch: any, flag: $boolean)',
    description:
      'Renders nothing. Sets the bound $flag to false whenever watch changes, e.g. ClearOnChange(json, $saved) clears a "confirmed" flag when any field is edited.',
    whenToUse: 'Resetting a confirmation/saved flag automatically when any form field changes.',
  },
  {
    name: '@Json',
    kind: 'function',
    category: 'utilities',
    status: 'experimental',
    since: 'T010',
    summary: {
      zh: '把一个值序列化成两空格缩进的 JSON 文本，超过 64 KB 返回空串。',
      en: 'Serializes a value as JSON indented by two spaces; returns "" above 64 KB.',
    },
    signature: '@Json(value: any) -> string',
    description:
      'The value as indented JSON text, e.g. for a config preview: Code(@Json(config), "json"). Returns "" for values over 64 KB.',
    whenToUse: 'Live formatted JSON previews, copy payloads, and change-detection keys.',
  },
] as const satisfies readonly VizdownExtensionEntry[];

export type VizdownExtensionName = (typeof VIZDOWN_EXTENSIONS)[number]['name'];

export function getVizdownExtension(name: string): VizdownExtensionEntry | undefined {
  return VIZDOWN_EXTENSIONS.find((e) => e.name === name);
}
