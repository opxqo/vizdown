import type { EChartsOption } from 'echarts';
import type { ChartItem, ChartMetric, ChartSeries, ChartType, InteractiveChartSpec } from '@vizdown/spec';
import { withAlpha, type ChartTokens } from './themes.js';

/** Application-level state shared by the renderer and the compiler. */
export interface ChartState {
  /** dashboard: active series (tab) name. */
  series?: string;
  /** dashboard: selected category index (month). */
  index?: number;
  /** simulator: concurrent agents. */
  concurrency?: number;
  /** UI language for engine-generated labels. */
  locale?: 'zh' | 'en';
  /** Plot width in px; vector charts scale with it like the original SVG viewBox. */
  width?: number;
}

type Obj = Record<string, unknown>;

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

// ---------------------------------------------------------------------------
// Families, sizes and legends
// ---------------------------------------------------------------------------

/** The 11 native interactive charts (Recharts look in ChatGPT). */
export const NATIVE_TYPES: ReadonlySet<ChartType> = new Set<ChartType>([
  'bar',
  'horizontalBar',
  'groupedBar',
  'divergingBar',
  'line',
  'multiLine',
  'numericLine',
  'rangeLine',
  'pie',
  'scatter',
  'multiScatter',
]);

/** Rendered as HTML/SVG widgets (no ECharts canvas of their own). */
export const WIDGET_TYPES: ReadonlySet<ChartType> = new Set<ChartType>(['gauge', 'sparkline', 'bullet']);

/** Wrapped in a rounded card, like the original. */
export const CARD_TYPES: ReadonlySet<ChartType> = new Set<ChartType>([
  'area',
  'heatmap',
  'radar',
  'donut',
  'sunburst',
  'calendar',
  'dashboard',
  'simulator',
]);

export type ChartFamily = 'native' | 'vector' | 'widget';

export function chartFamily(type: ChartType): ChartFamily {
  if (NATIVE_TYPES.has(type)) return 'native';
  if (WIDGET_TYPES.has(type)) return 'widget';
  return 'vector';
}

/** Original SVG viewBox heights (width 340) for the vector charts. */
const VIEWBOX_H: Partial<Record<ChartType, number>> = {
  area: 190,
  histogram: 220,
  boxplot: 235,
  heatmap: 218,
  radar: 250,
  treemap: 220,
  bubble: 245,
  waterfall: 218,
  stackedBar: 200,
  stackedArea: 215,
  combo: 225,
  candlestick: 218,
  funnel: 249,
  sankey: 215,
  sunburst: 260,
  calendar: 121,
  parallel: 217,
  polarRose: 250,
  violin: 235,
  density: 200,
  errorBar: 215,
  lollipop: 168,
  slope: 190,
  dashboard: 210,
  simulator: 125,
};

/** Default plot width before the container has been measured. */
export const DEFAULT_WIDTH = 736;

/** Canvas height for a chart at a given plot width. */
export function chartHeight(spec: InteractiveChartSpec, width: number): number {
  const w = Math.max(spec.chartType === 'donut' ? 120 : 240, width || DEFAULT_WIDTH);
  if (isNum(spec.options?.height)) return spec.options!.height!;
  const type = spec.chartType;
  if (NATIVE_TYPES.has(type)) {
    return legendItems(spec, null) ? 400 : 432;
  }
  if (type === 'stackedPercentBar') return Math.max(1, categoriesFor(spec).length) * 41 + 4;
  if (type === 'donut') return Math.round(w);
  if (type === 'horizontalBar' || type === 'lollipop') {
    const n = Math.max(1, items(spec).length);
    return Math.round(((20 + n * 32) / 340) * w);
  }
  if (type === 'funnel') {
    const n = Math.max(1, items(spec).length);
    return Math.round(((n * 48 + 1) / 340) * w);
  }
  if (type === 'slope') {
    const n = Math.max(2, items(spec).length);
    return Math.round(((26 + n * 43) / 340) * w);
  }
  const vb = VIEWBOX_H[type] ?? 220;
  return Math.round((vb / 340) * w);
}

export interface LegendItem {
  name: string;
  color: string;
}

/** HTML legend under the plot (null when the original shows none). */
export function legendItems(spec: InteractiveChartSpec, t: ChartTokens | null): LegendItem[] | null {
  if (spec.options?.showLegend === false) return null;
  const pal = (i: number, vivid = true) => (t ? (vivid ? t.vivid : t.palette)[i % (vivid ? t.vivid : t.palette).length] : '');
  const type = spec.chartType;
  const series = seriesList(spec);
  switch (type) {
    case 'groupedBar':
    case 'multiLine':
    case 'multiScatter':
      return series.length > 1 ? series.map((s, i) => ({ name: s.name, color: pal(i, false) })) : null;
    case 'pie': {
      const list = items(spec).map((it, i) => ({ name: it.name, color: pal(i, false) }));
      // ChatGPT's native pie lists its legend alphabetically.
      return list.length ? list.slice().sort((a, b) => a.name.localeCompare(b.name)) : null;
    }
    case 'radar':
    case 'stackedBar':
    case 'stackedArea':
    case 'density':
    case 'combo':
      if (type === 'radar') return series.length ? series.map((s, i) => ({ name: s.name, color: pal(i) })) : null;
      if (type === 'density') return groups(spec).length ? groups(spec).map((g, i) => ({ name: g.name, color: pal(i) })) : null;
      if (type === 'combo')
        return series.length ? series.map((s, i) => ({ name: s.name, color: s.type === 'line' ? pal(2) : pal(i) })) : null;
      return series.length ? series.map((s, i) => ({ name: s.name, color: pal(i) })) : null;
    case 'stackedPercentBar':
      return series.length ? series.map((s, i) => ({ name: s.name, color: PERCENT_COLORS[i % PERCENT_COLORS.length] })) : null;
    case 'parallel':
      return (spec.data.rows ?? []).length
        ? (spec.data.rows ?? []).map((r, i) => ({ name: r.name, color: pal(VIVID_ORDER[i % VIVID_ORDER.length]) }))
        : null;
    case 'sunburst':
      return items(spec).length
        ? items(spec).map((it, i) => {
            const total = sumTree(items(spec)) || 1;
            const v = isNum(it.value) ? it.value : sumTree(it.children ?? []);
            return { name: `${it.name} · ${Math.round((v / total) * 100)}%`, color: pal(SUN_ORDER[i % SUN_ORDER.length]) };
          })
        : null;
    default:
      return null;
  }
}

/** Order used by four-way vector charts: blue, purple, green, amber. */
const VIVID_ORDER = [0, 1, 2, 3, 4, 5];
const SUN_ORDER = [0, 1, 2, 3, 5];
/** The HTML 100% stacked bar uses slightly deeper tones in the original. */
const PERCENT_COLORS = ['#2563eb', '#7c3aed', '#0d9488', '#d97706', '#db2777'];

// ---------------------------------------------------------------------------
// Number formatting
// ---------------------------------------------------------------------------

function trimNum(v: number, digits = 1): string {
  return String(Math.round(v * 10 ** digits) / 10 ** digits);
}

export function formatValue(v: unknown, unit?: string): string {
  if (!isNum(v)) return String(v ?? '–');
  const abs = Math.abs(v);
  const text =
    abs >= 1000
      ? v.toLocaleString('en-US', { maximumFractionDigits: 0 })
      : abs >= 100
        ? v.toLocaleString('en-US', { maximumFractionDigits: 1 })
        : v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return withUnit(text, unit);
}

function withUnit(text: string, unit?: string): string {
  if (!unit) return text;
  if (unit === '$') return `$${text}`;
  if (unit === '%' || unit === 'k$') return `${text}${unit === 'k$' ? 'k' : '%'}`;
  return `${text} ${unit}`;
}

/** Axis tick text in the style of the original (2.5万 / 1200 ms / 30%). */
function axisNumber(v: number, unit: string | undefined, locale: 'zh' | 'en'): string {
  const abs = Math.abs(v);
  let text: string;
  if (abs >= 10000) text = locale === 'zh' ? `${trimNum(v / 10000, 2)}万` : `${trimNum(v / 1000, 1)}K`;
  else text = trimNum(v, 2);
  return withUnit(text, unit);
}

/** Tooltip value (compact like Recharts: 1.3K 次 / 8.6万). */
function tipNumber(v: number, unit: string | undefined, locale: 'zh' | 'en'): string {
  const abs = Math.abs(v);
  let text: string;
  if (abs >= 10000 && locale === 'zh') text = `${trimNum(v / 10000, 1)}万`;
  else if (abs >= 1000) text = `${trimNum(v / 1000, 1)}K`;
  else text = trimNum(v, 2);
  return withUnit(text, unit);
}

/** Vector-chart tick text: 140k / $9k / 100%. */
function kNumber(v: number, unit?: string): string {
  const abs = Math.abs(v);
  const text = abs >= 1000 ? `${trimNum(v / 1000, 1)}k` : trimNum(v, 1);
  if (unit === '$') return `$${text}`;
  if (unit === '%') return `${text}%`;
  return text;
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

// ---------------------------------------------------------------------------
// Statistics helpers (pure)
// ---------------------------------------------------------------------------

function sorted(values: number[]): number[] {
  return values.filter(isNum).slice().sort((a, b) => a - b);
}

export function quantile(sortedValues: number[], q: number): number {
  if (sortedValues.length === 0) return 0;
  const pos = (sortedValues.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sortedValues[lo] + (sortedValues[hi] - sortedValues[lo]) * (pos - lo);
}

export function fiveNumber(values: number[]) {
  const s = sorted(values);
  const q1 = quantile(s, 0.25);
  const q2 = quantile(s, 0.5);
  const q3 = quantile(s, 0.75);
  const iqr = q3 - q1;
  const loFence = q1 - 1.5 * iqr;
  const hiFence = q3 + 1.5 * iqr;
  const inside = s.filter((v) => v >= loFence && v <= hiFence);
  const outliers = s.filter((v) => v < loFence || v > hiFence);
  return { min: inside[0] ?? q1, q1, median: q2, q3, max: inside[inside.length - 1] ?? q3, outliers };
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 1;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance) || 1;
}

/** Gaussian KDE evaluated on an even grid. Silverman bandwidth. */
export function kde(values: number[], lo: number, hi: number, steps = 64): Array<[number, number]> {
  const s = values.filter(isNum);
  if (s.length === 0) return [];
  const h = 1.06 * stdDev(s) * Math.pow(s.length, -0.2) || 1;
  const out: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps;
    let sum = 0;
    for (const v of s) sum += Math.exp(-0.5 * ((x - v) / h) ** 2);
    out.push([x, sum / (s.length * h * Math.sqrt(2 * Math.PI))]);
  }
  return out;
}

function niceStep(span: number, target: number): number {
  const raw = span / Math.max(1, target);
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const norm = raw / mag;
  const step = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
  return step * mag;
}

export function histogramBins(values: number[]) {
  const s = sorted(values);
  if (s.length === 0) return [] as Array<{ from: number; to: number; count: number }>;
  const target = Math.min(16, Math.max(5, Math.round(Math.sqrt(s.length))));
  const step = niceStep(s[s.length - 1] - s[0] || 1, target);
  const start = Math.floor(s[0] / step) * step;
  const bins: Array<{ from: number; to: number; count: number }> = [];
  for (let from = start; from <= s[s.length - 1]; from += step) {
    bins.push({ from: round(from), to: round(from + step), count: 0 });
    if (bins.length > 40) break;
  }
  for (const v of s) {
    const idx = Math.min(bins.length - 1, Math.floor((v - start) / step));
    if (bins[idx]) bins[idx].count++;
  }
  return bins;
}

/** Expands [lo, hi] outward to round axis ticks (about 4–5 intervals). */
export function niceBounds(lo: number, hi: number, target = 4): [number, number] {
  const step = niceStep(hi - lo || Math.abs(hi) || 1, target);
  return [round(Math.floor(lo / step) * step), round(Math.ceil(hi / step) * step)];
}

/** Nice axis with an explicit interval (vector charts use exactly 4 intervals). */
function niceAxis(lo: number, hi: number, intervals = 4): { min: number; max: number; interval: number } {
  if (!(hi > lo)) hi = lo + 1;
  const candidates = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10];
  const raw = (hi - lo) / intervals;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const c of candidates) {
    const step = c * mag;
    const min = Math.floor(lo / step + 1e-9) * step;
    if (min + step * intervals >= hi - 1e-9) return { min: round(min), max: round(min + step * intervals), interval: round(step) };
  }
  const step = 10 * mag;
  const min = Math.floor(lo / step) * step;
  return { min, max: min + step * intervals, interval: step };
}

/** Recharts' `getNiceTickValues` (tickCount 5) so native axes match ChatGPT. */
export function rechartsTicks(lo: number, hi: number, tickCount = 5): { min: number; max: number; interval: number } {
  if (!(hi > lo)) {
    hi = lo + 1;
  }
  const formatStep = (rough: number, correction: number) => {
    const digitCount = Math.floor(Math.log10(Math.abs(rough))) + 1;
    const digitValue = 10 ** digitCount;
    const ratio = rough / digitValue;
    const scale = digitCount !== 1 ? 0.05 : 0.1;
    return round((Math.ceil(ratio / scale) + correction) * scale * digitValue);
  };
  for (let correction = 0; correction < 40; correction++) {
    const step = formatStep((hi - lo) / (tickCount - 1), correction);
    let middle: number;
    if (lo <= 0 && hi >= 0) middle = 0;
    else {
      middle = (lo + hi) / 2;
      middle -= middle % step;
    }
    const below = Math.ceil(round((middle - lo) / step));
    const up = Math.ceil(round((hi - middle) / step));
    if (below + up + 1 <= tickCount) {
      return { min: round(middle - below * step), max: round(middle + up * step), interval: step };
    }
  }
  return { ...niceAxis(lo, hi), interval: niceAxis(lo, hi).interval };
}

/** Drops the near-zero tails of a KDE curve so shapes end where the data ends. */
function trimCurve(curve: Array<[number, number]>, frac = 0.02): Array<[number, number]> {
  const peak = Math.max(0, ...curve.map((p) => p[1]));
  const keep = curve.filter((p) => p[1] >= peak * frac);
  return keep.length >= 2 ? keep : curve;
}

function round(v: number): number {
  return Math.round(v * 1e6) / 1e6;
}

// ---------------------------------------------------------------------------
// Custom interactive models (40 / 41)
// ---------------------------------------------------------------------------

export interface DashboardView {
  categories: string[];
  series: ChartSeries | undefined;
  metric: ChartMetric | undefined;
  index: number;
  unit: string;
}

export function dashboardView(spec: InteractiveChartSpec, state: ChartState): DashboardView {
  const categories = spec.data.categories ?? [];
  const all = seriesList(spec);
  const active = all.find((s) => s.name === state.series) ?? all[0];
  const metric = (spec.data.metrics ?? []).find((m) => m.series === active?.name);
  const last = Math.max(0, Math.min(categories.length, active?.values?.length ?? 0) - 1);
  const index = isNum(state.index) ? Math.max(0, Math.min(last, Math.round(state.index))) : last;
  return { categories, series: active, metric, index, unit: active?.unit ?? metric?.unit ?? '' };
}

/** Compact unit join used by the dashboard: 86ms / 98.6% / 86,420. */
export function dashboardNumber(v: number, unit: string): string {
  const text = v.toLocaleString('en-US', { maximumFractionDigits: 1 });
  if (!unit) return text;
  return `${text}${unit}`;
}

export interface DashboardStats {
  max: string;
  min: string;
  avg: string;
  current: string;
}

export function computeDashboardStats(spec: InteractiveChartSpec, state: ChartState): DashboardStats {
  const view = dashboardView(spec, state);
  const values = (view.series?.values ?? []).filter(isNum);
  if (values.length === 0) return { max: '–', min: '–', avg: '–', current: '–' };
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    max: dashboardNumber(Math.max(...values), view.unit),
    min: dashboardNumber(Math.min(...values), view.unit),
    avg: dashboardNumber(Math.round(avg * 10) / 10, view.unit),
    current: dashboardNumber(values[Math.min(view.index, values.length - 1)], view.unit),
  };
}

export function dashboardCsv(spec: InteractiveChartSpec, state: ChartState): string {
  const view = dashboardView(spec, state);
  const head = `${view.categories.length ? 'category' : 'index'},${view.series?.name ?? 'value'}`;
  const rows = (view.series?.values ?? []).map((v, i) => `${view.categories[i] ?? i + 1},${v}`);
  return [head, ...rows].join('\n');
}

export interface SimulatorModel {
  baseLatency: number;
  perAgentMs: number;
  contention: number;
  cpuBase: number;
  cpuPerAgent: number;
  memoryBase: number;
  memoryPerAgent: number;
  maxConcurrency: number;
  defaultConcurrency: number;
  warnLatency: number;
}

export function simulatorModel(spec: InteractiveChartSpec): SimulatorModel {
  const m = spec.data.model;
  const maxConcurrency = Math.max(2, Math.round(m?.maxConcurrency ?? 32));
  return {
    baseLatency: num(m?.baseLatency) || 65,
    perAgentMs: isNum(m?.perAgentMs) ? m!.perAgentMs! : 2,
    contention: isNum(m?.contention) ? m!.contention! : 0.45,
    cpuBase: isNum(m?.cpuBase) ? m!.cpuBase! : 12,
    cpuPerAgent: isNum(m?.cpuPerAgent) ? m!.cpuPerAgent! : 2.4,
    memoryBase: isNum(m?.memoryBase) ? m!.memoryBase! : 22,
    memoryPerAgent: isNum(m?.memoryPerAgent) ? m!.memoryPerAgent! : 1.8,
    maxConcurrency,
    defaultConcurrency: Math.max(1, Math.min(maxConcurrency, Math.round(m?.defaultConcurrency ?? 8))),
    warnLatency: num(m?.warnLatency) || 400,
  };
}

export interface SimulatorPoint {
  concurrency: number;
  latency: number;
  cpu: number;
  memory: number;
}

export function simulateAt(model: SimulatorModel, c: number): SimulatorPoint {
  const latency = model.baseLatency + model.perAgentMs * c + model.contention * c * c;
  return {
    concurrency: c,
    latency: Math.round(latency),
    cpu: Math.max(0, Math.min(100, Math.round(model.cpuBase + model.cpuPerAgent * c))),
    memory: Math.max(0, Math.min(100, Math.round(model.memoryBase + model.memoryPerAgent * c))),
  };
}

/** Latency curve from 0 to max concurrency (inclusive). */
export function simulateConcurrency(spec: InteractiveChartSpec): SimulatorPoint[] {
  const model = simulatorModel(spec);
  return Array.from({ length: model.maxConcurrency + 1 }, (_, c) => simulateAt(model, c));
}

// ---------------------------------------------------------------------------
// Data accessors
// ---------------------------------------------------------------------------

function seriesList(spec: InteractiveChartSpec): ChartSeries[] {
  return (spec.data.series ?? []).filter((s) => s && typeof s.name === 'string');
}

function items(spec: InteractiveChartSpec): ChartItem[] {
  return (spec.data.items ?? []).filter((it) => it && typeof it.name === 'string');
}

function groups(spec: InteractiveChartSpec) {
  return (spec.data.groups ?? []).filter((g) => g && typeof g.name === 'string');
}

function categoriesFor(spec: InteractiveChartSpec): string[] {
  const cats = spec.data.categories ?? [];
  if (cats.length > 0) return cats;
  const len = Math.max(0, ...seriesList(spec).map((s) => s.values?.length ?? 0));
  return Array.from({ length: len }, (_, i) => String(i + 1));
}

function sumTree(list: ChartItem[]): number {
  return list.reduce((a, it) => a + (isNum(it.value) ? it.value : sumTree(it.children ?? [])), 0);
}

/** Box statistics from raw samples or precomputed stats. */
export function boxStats(group: { samples?: number[]; stats?: number[]; outliers?: number[] }) {
  if (group.stats && group.stats.length >= 5 && group.stats.every(isNum)) {
    const [min, q1, median, q3, max] = group.stats;
    return { min, q1, median, q3, max, outliers: (group.outliers ?? []).filter(isNum) };
  }
  return fiveNumber(group.samples ?? []);
}

/** Histogram bins from pre-binned data or raw samples. */
export function binsFor(spec: InteractiveChartSpec) {
  const bins = (spec.data.bins ?? []).filter((b) => b && isNum(b.from) && isNum(b.to) && isNum(b.count));
  if (bins.length > 0) return bins;
  return histogramBins(spec.data.samples ?? groups(spec)[0]?.samples ?? []);
}

// ---------------------------------------------------------------------------
// Shared option pieces
// ---------------------------------------------------------------------------

const FONT =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif';

interface Ctx {
  t: ChartTokens;
  locale: 'zh' | 'en';
  unit?: string;
  /** Vector scale: px per original viewBox unit (viewBox width 340). */
  u: (n: number) => number;
  /** currentColor with alpha. */
  ink: (a: number) => string;
  /** Vivid palette color i. */
  v: (i: number) => string;
  /** Native palette color i. */
  p: (i: number) => string;
}

function tooltipBase(t: ChartTokens): Obj {
  return {
    confine: true,
    backgroundColor: t.tooltipBg,
    borderWidth: 0,
    padding: [8, 12],
    textStyle: { color: t.ink, fontSize: 12, fontFamily: FONT },
    extraCssText: `border-radius:8px;box-shadow:${t.tooltipShadow};`,
  };
}

interface TipRow {
  color?: string;
  name: string;
  value: string;
}

function tipHtml(t: ChartTokens, title: string, rows: TipRow[]): string {
  const head = title ? `<div style="font-weight:600;margin-bottom:6px">${escapeHtml(title)}</div>` : '';
  const body = rows
    .map(
      (r) =>
        `<div style="display:flex;align-items:center;gap:6px;min-width:128px;margin-top:4px">${
          r.color ? `<span style="width:10px;height:10px;border-radius:999px;background:${r.color};flex:none"></span>` : ''
        }<span style="flex:1;color:${t.muted}">${escapeHtml(r.name)}</span><span style="margin-left:12px;font-weight:500;font-variant-numeric:tabular-nums">${escapeHtml(r.value)}</span></div>`,
    )
    .join('');
  return head + body;
}

function base(ctx: Ctx, extra: Obj = {}): Obj {
  return {
    backgroundColor: 'transparent',
    animationDuration: 500,
    animationDurationUpdate: 320,
    textStyle: { fontFamily: FONT, color: ctx.t.ink },
    legend: { show: false },
    ...extra,
  };
}

/** Recharts-like grid for native charts (y-axis width 60 + 5px gutter). */
function nGrid(left = 67, bottom = 35): Obj {
  return { left, right: 5, top: 5, bottom, outerBoundsMode: 'none' };
}

function nValueAxis(ctx: Ctx, ticks: { min: number; max: number; interval: number }, extra: Obj = {}): Obj {
  return {
    type: 'value',
    min: ticks.min,
    max: ticks.max,
    interval: ticks.interval,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: ctx.t.tick,
      fontSize: 14,
      margin: 8,
      formatter: (v: number) => axisNumber(v, ctx.unit, ctx.locale),
    },
    splitLine: { show: true, lineStyle: { color: ctx.t.grid, type: [3, 3], width: 1 } },
    ...extra,
  };
}

function nCatAxis(ctx: Ctx, data: string[], strong = false, extra: Obj = {}): Obj {
  return {
    type: 'category',
    data,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: strong ? ctx.t.ink : ctx.t.tick, fontSize: 14, margin: 10, hideOverlap: true },
    splitLine: { show: false },
    ...extra,
  };
}

function nBarStyle(c: string): Obj {
  return {
    color: {
      type: 'linear',
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: c },
        { offset: 1, color: withAlpha(c, 0.9) },
      ],
    },
    borderColor: c,
    borderWidth: 1,
    borderRadius: 8,
  };
}

function nAxisTooltip(ctx: Ctx): Obj {
  return {
    ...tooltipBase(ctx.t),
    trigger: 'axis',
    axisPointer: { type: 'none' },
    formatter: (params: unknown) => {
      const list = (Array.isArray(params) ? params : [params]) as Array<{
        axisValueLabel?: string;
        name?: string;
        seriesName?: string;
        value?: unknown;
        color?: unknown;
        data?: unknown;
      }>;
      const title = list[0]?.axisValueLabel ?? list[0]?.name ?? '';
      return tipHtml(
        ctx.t,
        String(title),
        list.map((p) => {
          const raw = Array.isArray(p.value) ? p.value[1] : p.value;
          return { color: solidColor(p.color), name: p.seriesName ?? '', value: tipNumber(num(raw), ctx.unit, ctx.locale) };
        }),
      );
    },
  };
}

/** Extracts a CSS color from an ECharts color (string or gradient). */
function solidColor(c: unknown): string {
  if (typeof c === 'string') return c;
  const stops = (c as { colorStops?: Array<{ color: string }> } | null)?.colorStops;
  return stops?.[0]?.color ?? '#888';
}

// --- vector helpers -------------------------------------------------------

function vGrid(ctx: Ctx, H: number, L: number, R: number, T: number, B: number): Obj {
  return { left: ctx.u(L), right: ctx.u(340 - R), top: ctx.u(T), bottom: ctx.u(H - B), outerBoundsMode: 'none' };
}

function vValueAxis(
  ctx: Ctx,
  ticks: { min: number; max: number; interval: number },
  opts: { fmt?: (v: number) => string; fontSize?: number; opacity?: number; gridOpacity?: number; extra?: Obj } = {},
): Obj {
  return {
    type: 'value',
    min: ticks.min,
    max: ticks.max,
    interval: ticks.interval,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: ctx.ink(opts.opacity ?? 0.6),
      fontSize: ctx.u(opts.fontSize ?? 9),
      margin: ctx.u(7),
      formatter: opts.fmt ?? ((v: number) => kNumber(v)),
    },
    splitLine: {
      show: true,
      lineStyle: { color: ctx.ink(opts.gridOpacity ?? 0.1), type: [ctx.u(3), ctx.u(3)], width: ctx.u(1) },
    },
    ...(opts.extra ?? {}),
  };
}

function vCatAxis(
  ctx: Ctx,
  data: string[],
  opts: { fontSize?: number; opacity?: number; margin?: number; boundaryGap?: boolean; extra?: Obj } = {},
): Obj {
  return {
    type: 'category',
    data,
    boundaryGap: opts.boundaryGap ?? true,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: ctx.ink(opts.opacity ?? 0.6),
      fontSize: ctx.u(opts.fontSize ?? 9),
      margin: ctx.u(opts.margin ?? 9),
    },
    splitLine: { show: false },
    ...(opts.extra ?? {}),
  };
}

function vTooltip(ctx: Ctx, trigger: 'axis' | 'item' = 'axis'): Obj {
  return {
    ...tooltipBase(ctx.t),
    trigger,
    axisPointer: trigger === 'axis' ? { type: 'line', lineStyle: { color: ctx.ink(0.2), type: 'dashed' } } : { type: 'none' },
    formatter: (params: unknown) => {
      const list = (Array.isArray(params) ? params : [params]) as Array<{
        axisValueLabel?: string;
        name?: string;
        seriesName?: string;
        value?: unknown;
        color?: unknown;
      }>;
      const title = trigger === 'axis' ? (list[0]?.axisValueLabel ?? '') : (list[0]?.name ?? '');
      return tipHtml(
        ctx.t,
        String(title),
        list
          .filter((p) => p.seriesName !== '__base')
          .map((p) => {
            const raw = Array.isArray(p.value) ? p.value[p.value.length - 1] : p.value;
            return {
              color: solidColor(p.color),
              name: trigger === 'axis' ? (p.seriesName ?? '') : (p.seriesName ?? p.name ?? ''),
              value: isNum(raw) ? formatValue(raw, ctx.unit) : String(raw ?? ''),
            };
          }),
      );
    },
  };
}

function axisTitle(ctx: Ctx, text: string | undefined, x: number, y: number, size = 10, opacity = 0.65, rotate = 0): Obj[] {
  if (!text) return [];
  return [
    {
      type: 'text',
      x: ctx.u(x),
      y: ctx.u(y),
      rotation: rotate,
      style: {
        text,
        fill: ctx.ink(opacity),
        font: `${ctx.u(size)}px ${FONT}`,
        textAlign: 'center',
        textVerticalAlign: 'middle',
      },
      silent: true,
    },
  ];
}

// ---------------------------------------------------------------------------
// Compiler
// ---------------------------------------------------------------------------

export function compileChartOption(
  spec: InteractiveChartSpec,
  t: ChartTokens,
  state: ChartState = {},
): EChartsOption {
  return compileInner(spec, t, state) as EChartsOption;
}

function compileInner(spec: InteractiveChartSpec, t: ChartTokens, state: ChartState): Obj {
  const width = Math.max(spec.chartType === 'donut' ? 120 : 240, state.width || DEFAULT_WIDTH);
  const scale = width / 340;
  const ctx: Ctx = {
    t,
    locale: state.locale ?? 'en',
    unit: spec.options?.unit,
    u: (n) => Math.round(n * scale * 100) / 100,
    ink: (a) => withAlpha(t.ink, a),
    v: (i) => t.vivid[((i % t.vivid.length) + t.vivid.length) % t.vivid.length],
    p: (i) => t.palette[((i % t.palette.length) + t.palette.length) % t.palette.length],
  };
  const { u } = ctx;
  const o = spec.options;
  const fixed =
    isNum(o?.yMin) && isNum(o?.yMax) && o!.yMax! > o!.yMin!
      ? isNum(o?.yStep) && o!.yStep! > 0
        ? { min: o!.yMin!, max: o!.yMax!, interval: o!.yStep! }
        : rechartsTicks(o!.yMin!, o!.yMax!)
      : null;
  /** Native value axis: explicit range, else Recharts nice ticks. */
  const nTicks = (lo: number, hi: number) => fixed ?? rechartsTicks(lo, hi);
  /** Vector value axis: explicit range, else 4-interval nice ticks. */
  const vTicks = (auto: { min: number; max: number; interval: number }) => fixed ?? auto;
  const series = seriesList(spec);
  const cats = categoriesFor(spec);

  switch (spec.chartType) {
    // ---------------------------------------------------------------- native
    case 'bar':
    case 'divergingBar':
    case 'groupedBar': {
      const list = spec.chartType === 'groupedBar' ? series : series.slice(0, 1);
      const all = list.flatMap((s) => (s.values ?? []).filter(isNum));
      const ticks = nTicks(Math.min(0, ...all), Math.max(0, ...all, 1));
      return base(ctx, {
        grid: nGrid(),
        tooltip: nAxisTooltip(ctx),
        xAxis: nCatAxis(ctx, cats, true),
        yAxis: nValueAxis(ctx, ticks),
        series: list.map((s, i) => ({
          type: 'bar',
          name: s.name,
          data: (s.values ?? []).map(num),
          barCategoryGap: '20%',
          barGap: '6%',
          itemStyle: nBarStyle(ctx.p(i)),
          emphasis: { disabled: true },
        })),
      });
    }

    case 'horizontalBar': {
      const s = series[0];
      const values = (s?.values ?? []).map(num);
      const ticks = nTicks(Math.min(0, ...values), Math.max(1, ...values));
      const longest = Math.max(3, ...cats.map((c) => textWidth(c, 14)));
      return base(ctx, {
        grid: nGrid(Math.round(longest + 16), 35),
        tooltip: nAxisTooltip(ctx),
        xAxis: { ...nValueAxis(ctx, ticks), splitLine: { show: true, lineStyle: { color: t.grid, type: [3, 3] } } },
        yAxis: { ...nCatAxis(ctx, cats), inverse: true, splitLine: { show: false } },
        series: [
          {
            type: 'bar',
            name: s?.name ?? '',
            data: values,
            barCategoryGap: '20%',
            itemStyle: { ...nBarStyle(ctx.p(0)), color: horizontalGradient(ctx.p(0)) },
            emphasis: { disabled: true },
          },
        ],
      });
    }

    case 'line':
    case 'multiLine':
    case 'rangeLine': {
      const list = spec.chartType === 'multiLine' ? series : series.slice(0, 1);
      const all = list.flatMap((s) => [...(s.values ?? []), ...(s.lower ?? []), ...(s.upper ?? [])].filter(isNum));
      const lo = spec.chartType === 'rangeLine' ? Math.min(...all) : Math.min(0, ...all);
      const ticks = nTicks(lo, Math.max(1, ...all));
      const out: Obj[] = list.map((s, i) => nLine(ctx, s.name, (s.values ?? []).map(num), ctx.p(i)));
      const band = series[0];
      if (spec.chartType === 'rangeLine' && band?.lower?.length && band?.upper?.length) {
        const constant =
          band.lower.every((v) => v === band.lower![0]) && band.upper.every((v) => v === band.upper![0]);
        const c = ctx.p(0);
        if (constant) {
          (out[0] as Obj).markArea = {
            silent: true,
            itemStyle: { color: withAlpha(c, t.surface === 'dark' ? 0.12 : 0.1) },
            data: [[{ yAxis: band.lower[0] }, { yAxis: band.upper[0] }]],
          };
        } else {
          out.unshift(
            {
              type: 'line',
              name: '__lower',
              data: band.lower.map(num),
              stack: 'band',
              symbol: 'none',
              lineStyle: { opacity: 0 },
              tooltip: { show: false },
              silent: true,
            },
            {
              type: 'line',
              name: '__band',
              data: band.upper.map((v, i) => num(v) - num(band.lower![i])),
              stack: 'band',
              symbol: 'none',
              lineStyle: { opacity: 0 },
              areaStyle: { color: withAlpha(c, 0.12) },
              tooltip: { show: false },
              silent: true,
            },
          );
        }
      }
      return base(ctx, {
        grid: nGrid(),
        tooltip: {
          ...nAxisTooltip(ctx),
          formatter: (params: unknown) => {
            const listP = (Array.isArray(params) ? params : [params]) as Array<{
              axisValueLabel?: string;
              seriesName?: string;
              value?: unknown;
              color?: unknown;
            }>;
            return tipHtml(
              t,
              String(listP[0]?.axisValueLabel ?? ''),
              listP
                .filter((p) => !String(p.seriesName).startsWith('__'))
                .map((p) => ({ color: solidColor(p.color), name: p.seriesName ?? '', value: tipNumber(num(p.value), ctx.unit, ctx.locale) })),
            );
          },
        },
        xAxis: nCatAxis(ctx, cats, false, { boundaryGap: false }),
        yAxis: nValueAxis(ctx, ticks),
        series: out,
      });
    }

    case 'numericLine': {
      const s = series[0];
      const pts = (s?.points ?? []).filter((p) => p.length >= 2 && isNum(p[0]) && isNum(p[1]));
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const xMin = xs.length ? Math.min(...xs) : 0;
      const xMax = xs.length ? Math.max(...xs) : 1;
      const ticks = nTicks(Math.min(0, ...ys), Math.max(1, ...ys));
      return base(ctx, {
        grid: nGrid(),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'axis',
          axisPointer: { type: 'none' },
          formatter: (params: unknown) => {
            const p = (Array.isArray(params) ? params[0] : params) as { value?: number[]; color?: unknown };
            return tipHtml(t, String(p?.value?.[0] ?? ''), [
              { color: solidColor(p?.color), name: s?.name ?? '', value: tipNumber(num(p?.value?.[1]), ctx.unit, ctx.locale) },
            ]);
          },
        },
        xAxis: {
          type: 'value',
          min: xMin,
          max: xMax === xMin ? xMin + 1 : xMax,
          interval: niceStep(xMax - xMin || 1, 4),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: t.tick, fontSize: 14, margin: 10, showMaxLabel: true, formatter: (v: number) => String(Math.round(v)) },
          splitLine: { show: false },
        },
        yAxis: nValueAxis(ctx, ticks),
        series: [nLine(ctx, s?.name ?? '', pts.map((p) => [p[0], p[1]]), ctx.p(0))],
      });
    }

    case 'pie': {
      const list = items(spec);
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { name?: string; value?: number; color?: unknown; percent?: number }) =>
            tipHtml(t, '', [
              { color: solidColor(p.color), name: p.name ?? '', value: ctx.unit ? formatValue(p.value, ctx.unit) : `${p.value}%` },
            ]),
        },
        series: [
          {
            type: 'pie',
            radius: ['38.4%', '74.9%'],
            center: ['50%', '50%'],
            startAngle: 90,
            clockwise: true,
            avoidLabelOverlap: false,
            label: { show: false },
            labelLine: { show: false },
            itemStyle: { borderColor: t.surface === 'dark' ? '#303030' : '#ffffff', borderWidth: 2 },
            emphasis: { scale: true, scaleSize: 4 },
            data: list.map((it, i) => ({ name: it.name, value: num(it.value), itemStyle: { color: ctx.p(i) } })),
          },
        ],
      });
    }

    case 'scatter':
    case 'multiScatter': {
      const list = spec.chartType === 'multiScatter' ? series : series.slice(0, 1);
      const pts = list.flatMap((s) => (s.points ?? []).filter((p) => p.length >= 2));
      const xt = rechartsTicks(0, Math.max(1, ...pts.map((p) => num(p[0]))));
      const yt = nTicks(0, Math.max(1, ...pts.map((p) => num(p[1]))));
      return base(ctx, {
        grid: nGrid(),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { seriesName?: string; value?: number[]; color?: unknown }) =>
            tipHtml(t, String(p.value?.[0] ?? ''), [
              { color: solidColor(p.color), name: p.seriesName ?? '', value: tipNumber(num(p.value?.[1]), ctx.unit, ctx.locale) },
            ]),
        },
        xAxis: {
          type: 'value',
          min: xt.min,
          max: xt.max,
          interval: xt.interval,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: t.tick,
            fontSize: 14,
            margin: 10,
            formatter: (v: number) => (v >= 1000 && v % 1000 !== 0 && list.length > 1 ? `${trimNum(v / 1000, 1)}K` : String(v)),
          },
          splitLine: { show: false },
        },
        yAxis: nValueAxis(ctx, yt),
        series: list.map((s, i) => ({
          type: 'scatter',
          name: s.name,
          symbolSize: 9,
          itemStyle: { color: ctx.p(i) },
          emphasis: { scale: 1.4 },
          data: (s.points ?? []).filter((p) => p.length >= 2).map((p) => [num(p[0]), num(p[1])]),
        })),
      });
    }

    // ---------------------------------------------------------------- vector
    case 'area': {
      const s = series[0];
      const values = (s?.values ?? []).map(num);
      const ticks = vTicks(niceAxis(0, Math.max(1, ...values)));
      const c = ctx.v(0);
      return base(ctx, {
        grid: vGrid(ctx, 190, 42, 330, 15, 159),
        tooltip: vTooltip(ctx),
        xAxis: vCatAxis(ctx, cats, { boundaryGap: false, margin: 9 }),
        yAxis: vValueAxis(ctx, ticks, { opacity: 0.55, gridOpacity: 0.09, fmt: (v) => kNumber(v, ctx.unit) }),
        series: [
          {
            type: 'line',
            name: s?.name ?? '',
            data: values,
            symbol: 'circle',
            symbolSize: (_v: unknown, p: { dataIndex: number }) => (p.dataIndex === values.length - 1 ? u(7) : 0.01),
            showSymbol: true,
            lineStyle: { color: c, width: u(1) },
            itemStyle: { color: c },
            areaStyle: { color: withAlpha(c, 0.13) },
          },
        ],
      });
    }

    case 'histogram': {
      const bins = binsFor(spec);
      const maxCount = Math.max(1, ...bins.map((b) => b.count));
      const yt = vTicks(niceAxis(0, maxCount));
      const lo = bins[0]?.from ?? 0;
      const hi = bins[bins.length - 1]?.to ?? 1;
      const xt = niceAxis(lo, hi, 5);
      const c = ctx.v(0);
      return base(ctx, {
        grid: vGrid(ctx, 220, 37, 330, 20, 180),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { value?: number[] }) =>
            tipHtml(t, `${formatValue(p.value?.[0])} – ${formatValue(p.value?.[1])}${ctx.unit ? ` ${ctx.unit}` : ''}`, [
              { color: c, name: ctx.locale === 'zh' ? '频次' : 'Count', value: String(p.value?.[2] ?? '') },
            ]),
        },
        xAxis: {
          type: 'value',
          min: xt.min,
          max: xt.max,
          interval: xt.interval,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: ctx.ink(0.6), fontSize: u(9), margin: u(8) },
          splitLine: { show: false },
        },
        yAxis: vValueAxis(ctx, yt),
        graphic: axisTitle(ctx, spec.options?.xLabel, 184, 211, 10, 0.65),
        series: [
          {
            type: 'custom',
            name: 'count',
            renderItem: (_p: unknown, api: CustomApi) => {
              const a = api.coord([api.value(0), api.value(2)]);
              const b = api.coord([api.value(1), 0]);
              return {
                type: 'rect',
                shape: { x: a[0] + u(0.5), y: a[1], width: Math.max(1, b[0] - a[0] - u(1)), height: b[1] - a[1] },
                style: { fill: withAlpha(c, 0.65), stroke: c, lineWidth: u(0.6) },
              };
            },
            encode: { x: [0, 1], y: 2 },
            data: bins.map((b) => [b.from, b.to, b.count]),
          },
        ],
      });
    }

    case 'boxplot': {
      const gs = groups(spec);
      const stats = gs.map((g) => boxStats(g));
      const all = stats.flatMap((s) => [s.min, s.max, ...s.outliers]);
      const yt = vTicks(niceAxis(0, Math.max(1, ...all), 5));
      return base(ctx, {
        grid: vGrid(ctx, 235, 35.5, 332.5, 20, 190),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { name?: string; dataIndex?: number; seriesType?: string; value?: number[] }) => {
            const st = stats[p.dataIndex ?? 0];
            if (!st) return '';
            const zh = ctx.locale === 'zh';
            return tipHtml(t, gs[p.dataIndex ?? 0]?.name ?? '', [
              { name: zh ? '最大值' : 'Max', value: formatValue(st.max, ctx.unit) },
              { name: zh ? '上四分位' : 'Q3', value: formatValue(st.q3, ctx.unit) },
              { name: zh ? '中位数' : 'Median', value: formatValue(st.median, ctx.unit) },
              { name: zh ? '下四分位' : 'Q1', value: formatValue(st.q1, ctx.unit) },
              { name: zh ? '最小值' : 'Min', value: formatValue(st.min, ctx.unit) },
            ]);
          },
        },
        xAxis: vCatAxis(ctx, gs.map((g) => g.name), { fontSize: 10, opacity: 1, margin: 12 }),
        yAxis: vValueAxis(ctx, yt),
        graphic: axisTitle(ctx, spec.options?.xLabel, 184, 226, 9.5, 0.65),
        series: [
          {
            type: 'custom',
            name: 'box',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const st = stats[p.dataIndex];
              const c = ctx.v(p.dataIndex);
              const x = api.coord([p.dataIndex, 0])[0];
              const y = (v: number) => api.coord([p.dataIndex, v])[1];
              const bw = u(50) / 2;
              const cap = u(26) / 2;
              const lw = u(1.2);
              const children: Obj[] = [
                { type: 'line', shape: { x1: x, y1: y(st.max), x2: x, y2: y(st.q3) }, style: { stroke: c, lineWidth: lw } },
                { type: 'line', shape: { x1: x, y1: y(st.q1), x2: x, y2: y(st.min) }, style: { stroke: c, lineWidth: lw } },
                { type: 'line', shape: { x1: x - cap, y1: y(st.max), x2: x + cap, y2: y(st.max) }, style: { stroke: c, lineWidth: lw } },
                { type: 'line', shape: { x1: x - cap, y1: y(st.min), x2: x + cap, y2: y(st.min) }, style: { stroke: c, lineWidth: lw } },
                {
                  type: 'rect',
                  shape: { x: x - bw, y: y(st.q3), width: bw * 2, height: y(st.q1) - y(st.q3), r: u(3) },
                  style: { fill: withAlpha(c, 0.28), stroke: c, lineWidth: lw },
                },
                { type: 'line', shape: { x1: x - bw, y1: y(st.median), x2: x + bw, y2: y(st.median) }, style: { stroke: c, lineWidth: u(1.6) } },
                ...st.outliers.map((o) => ({
                  type: 'circle',
                  shape: { cx: x, cy: y(o), r: u(3) },
                  style: { fill: 'transparent', stroke: c, lineWidth: lw },
                })),
              ];
              return { type: 'group', children };
            },
            encode: { x: 0, y: [1, 2] },
            data: stats.map((s, i) => [i, s.min, s.max]),
          },
        ],
      });
    }

    case 'heatmap': {
      const xs = spec.data.xLabels ?? [];
      const ys = spec.data.yLabels ?? [];
      const matrix = spec.data.matrix ?? [];
      const max = Math.max(1, ...matrix.flat().filter(isNum));
      const c = ctx.v(0);
      const data: Array<[number, number, number]> = [];
      ys.forEach((_, yi) => xs.forEach((__, xi) => data.push([xi, yi, num(matrix[yi]?.[xi])])));
      return base(ctx, {
        grid: { left: u(43), right: u(340 - 318), top: u(16), bottom: u(218 - 200), outerBoundsMode: 'none' },
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { value?: number[] }) =>
            tipHtml(t, `${ys[p.value?.[1] ?? 0] ?? ''} · ${xs[p.value?.[0] ?? 0] ?? ''}`, [
              { color: c, name: spec.options?.kpiLabel ?? (ctx.locale === 'zh' ? '请求量' : 'Requests'), value: formatValue(p.value?.[2], ctx.unit) },
            ]),
        },
        xAxis: { ...vCatAxis(ctx, xs, { margin: 10 }), splitArea: { show: false } },
        yAxis: {
          ...vCatAxis(ctx, ys, { fontSize: 10, opacity: 0.75, margin: 10 }),
          inverse: true,
        },
        series: [
          {
            type: 'custom',
            name: 'heat',
            renderItem: (_p: unknown, api: CustomApi) => {
              const xi = api.value(0);
              const yi = api.value(1);
              const v = api.value(2);
              const [cx, cy] = api.coord([xi, yi]);
              const size = api.size([1, 1]);
              const w = size[0] * (30 / 35);
              const h = size[1] * (22 / 27);
              const level = Math.max(1, Math.ceil((v / max) * 6));
              return {
                type: 'rect',
                shape: { x: cx - w / 2, y: cy - h / 2, width: w, height: h, r: u(3) },
                style: { fill: withAlpha(c, 0.14 * level) },
              };
            },
            encode: { x: 0, y: 1 },
            data,
          },
        ],
      });
    }

    case 'radar': {
      // ECharts lays radar axes out counter-clockwise; reverse (keeping the first at the top) to read clockwise.
      const raw = spec.data.indicators ?? [];
      const order = raw.map((_, i) => (i === 0 ? 0 : raw.length - i));
      const indicators = order.map((i) => raw[i]);
      const max = Math.max(1, ...indicators.map((i) => num(i.max)), ...series.flatMap((s) => (s.values ?? []).filter(isNum)));
      return base(ctx, {
        tooltip: { ...tooltipBase(t), trigger: 'item' },
        radar: {
          center: ['50%', `${(117 / 250) * 100}%`],
          radius: u(98),
          startAngle: 90,
          shape: 'polygon',
          splitNumber: 5,
          indicator: indicators.map((i) => ({ name: i.name, max: num(i.max) || max })),
          axisName: { color: t.ink, fontSize: u(10), padding: [0, u(2)] },
          axisNameGap: u(8),
          splitLine: { lineStyle: { color: ctx.ink(0.13), width: u(1) } },
          splitArea: { show: false },
          axisLine: { lineStyle: { color: ctx.ink(0.13), width: u(1) } },
        },
        series: [
          {
            type: 'radar',
            symbol: 'circle',
            symbolSize: u(5.4),
            data: series.map((s, i) => ({
              name: s.name,
              value: order.map((k) => num(s.values?.[k])),
              lineStyle: { color: ctx.v(i), width: u(1.3) },
              itemStyle: { color: ctx.v(i) },
              areaStyle: { color: withAlpha(ctx.v(i), 0.2) },
            })),
          },
        ],
      });
    }

    case 'treemap': {
      const list = items(spec);
      const sum = sumTree(list) || 1;
      // Values that already read as percentages (rounded to ~100) are shown as given.
      const total = sum >= 95 && sum <= 105 ? 100 : sum;
      const colorOrder = [0, 6, 1, 2, 5, 7];
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { name?: string; value?: number; color?: unknown }) =>
            tipHtml(t, '', [{ color: solidColor(p.color), name: p.name ?? '', value: `${Math.round((num(p.value) / total) * 100)}%` }]),
        },
        series: [
          {
            type: 'treemap',
            left: u(5),
            right: u(5),
            top: u(5),
            bottom: u(5),
            roam: false,
            nodeClick: false,
            breadcrumb: { show: false },
            squareRatio: 0.9,
            sort: 'desc',
            itemStyle: { gapWidth: u(3), borderWidth: 0, borderColor: 'transparent' },
            levels: [{ itemStyle: { gapWidth: u(3), borderWidth: 0, borderColor: 'transparent' } }],
            data: list.map((it, i) => {
              const c = ctx.v(colorOrder[i % colorOrder.length]);
              const v = isNum(it.value) ? it.value : sumTree(it.children ?? []);
              const pct = Math.round((v / total) * 100);
              return {
                name: it.name,
                value: v,
                itemStyle: { color: blend(c, t.bg, 0.26), borderColor: blend(c, t.bg, 0.75), borderWidth: u(1), borderRadius: u(5) },
                label: {
                  show: true,
                  position: 'insideTopLeft',
                  padding: [u(8), u(8)],
                  formatter: `{n|${it.name}}\n{p|${pct}%}`,
                  rich: {
                    n: { color: t.ink, fontSize: u(pct >= 10 ? 11 : 9), lineHeight: u(pct >= 10 ? 15 : 12) },
                    p: { color: c, fontSize: u(pct >= 10 ? 19 : 14), fontWeight: 600, lineHeight: u(pct >= 10 ? 24 : 18) },
                  },
                },
              };
            }),
          },
        ],
      });
    }

    case 'bubble': {
      const pts = series.flatMap((s) => (s.points ?? []).map((p) => ({ name: s.name, p })));
      const sizes = pts.map((x) => num(x.p[2]));
      const maxSize = Math.max(1, ...sizes);
      return base(ctx, {
        grid: vGrid(ctx, 245, 39, 325, 15, 195),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { name?: string; value?: number[]; color?: unknown }) =>
            tipHtml(t, p.name ?? '', [
              { name: spec.options?.xLabel ?? 'x', value: formatValue(p.value?.[0]) },
              { name: spec.options?.yLabel ?? 'y', value: formatValue(p.value?.[1]) },
              { name: ctx.locale === 'zh' ? '规模' : 'Size', value: formatValue(p.value?.[2]) },
            ]),
        },
        xAxis: {
          ...vValueAxis(ctx, { min: 0, max: 100, interval: 25 }),
          splitLine: { show: true, lineStyle: { color: ctx.ink(0.08), width: u(1) } },
          axisLabel: { color: ctx.ink(0.6), fontSize: u(9), margin: u(10) },
        },
        yAxis: vValueAxis(ctx, { min: 0, max: 100, interval: 25 }),
        graphic: [
          ...axisTitle(ctx, spec.options?.xLabel, 182, 232, 9.5, 0.65),
          ...axisTitle(ctx, spec.options?.yLabel, 8, 105, 9.5, 0.65, Math.PI / 2),
        ],
        series: [
          {
            type: 'scatter',
            name: 'bubble',
            symbolSize: (val: number[]) => u(29 * 2) * Math.sqrt(num(val[2]) / maxSize),
            label: {
              show: true,
              formatter: (p: { name?: string }) => p.name ?? '',
              color: t.ink,
              fontSize: u(10),
              fontWeight: 600,
            },
            data: pts.map((x, i) => ({
              name: x.name,
              value: [num(x.p[0]), num(x.p[1]), num(x.p[2])],
              itemStyle: { color: withAlpha(ctx.v([0, 1, 2, 3, 5][i % 5]), 0.23), borderColor: ctx.v([0, 1, 2, 3, 5][i % 5]), borderWidth: u(1) },
            })),
          },
        ],
      });
    }

    case 'waterfall': {
      const list = items(spec);
      const rows = waterfallRows(list);
      const hi = Math.max(1, ...rows.map((r) => Math.max(r.from, r.to)));
      const yt = vTicks(niceAxis(0, hi));
      return base(ctx, {
        grid: vGrid(ctx, 218, 35, 334, 20, 180),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const r = rows[p.dataIndex ?? 0];
            return r ? tipHtml(t, r.name, [{ color: r.color(ctx), name: '', value: waterfallLabel(r.delta, ctx.unit) }]) : '';
          },
        },
        xAxis: vCatAxis(ctx, rows.map((r) => r.name), { fontSize: 8.5, opacity: 0.7, margin: 8 }),
        yAxis: vValueAxis(ctx, yt, { fmt: (v) => kNumber(v, ctx.unit) }),
        series: [
          {
            type: 'custom',
            name: 'waterfall',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const r = rows[p.dataIndex];
              const c = r.color(ctx);
              const x = api.coord([p.dataIndex, 0])[0];
              const top = api.coord([p.dataIndex, Math.max(r.from, r.to)])[1];
              const bottom = api.coord([p.dataIndex, Math.min(r.from, r.to)])[1];
              const w = u(33);
              return {
                type: 'group',
                children: [
                  {
                    type: 'rect',
                    shape: { x: x - w / 2, y: top, width: w, height: Math.max(1, bottom - top), r: u(3) },
                    style: { fill: withAlpha(c, 0.65) },
                  },
                  {
                    type: 'text',
                    x,
                    y: top - u(6),
                    style: {
                      text: waterfallLabel(r.delta, ctx.unit),
                      fill: c,
                      font: `${u(9)}px ${FONT}`,
                      textAlign: 'center',
                      textVerticalAlign: 'bottom',
                    },
                  },
                ],
              };
            },
            encode: { x: 0, y: [1, 2] },
            data: rows.map((r, i) => [i, Math.min(r.from, r.to), Math.max(r.from, r.to)]),
          },
        ],
      });
    }

    case 'donut': {
      const list = items(spec);
      const colorOrder = [0, 1, 8, 4, 2, 3];
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { name?: string; value?: number; color?: unknown }) =>
            tipHtml(t, '', [{ color: solidColor(p.color), name: p.name ?? '', value: formatValue(p.value, ctx.unit ?? '%') }]),
        },
        graphic: spec.options?.kpi
          ? [
              {
                type: 'group',
                left: 'center',
                top: 'middle',
                children: [
                  {
                    type: 'text',
                    style: {
                      text: spec.options.kpi,
                      fill: t.ink,
                      font: `600 ${Math.round(chartHeightPx(state) * 0.133)}px ${FONT}`,
                      textAlign: 'center',
                      textVerticalAlign: 'bottom',
                    },
                    y: 0,
                  },
                  {
                    type: 'text',
                    style: {
                      text: spec.options.kpiLabel ?? '',
                      fill: ctx.ink(0.6),
                      font: `${Math.round(chartHeightPx(state) * 0.058)}px ${FONT}`,
                      textAlign: 'center',
                      textVerticalAlign: 'top',
                    },
                    y: Math.round(chartHeightPx(state) * 0.03),
                  },
                ],
              },
            ]
          : [],
        series: [
          {
            type: 'pie',
            radius: [`${(57 / 90) * 100}%`, `${(77 / 90) * 100}%`],
            center: ['50%', '50%'],
            startAngle: 90,
            padAngle: 1.2,
            label: { show: false },
            labelLine: { show: false },
            itemStyle: { borderWidth: 0 },
            emphasis: { scale: true, scaleSize: 3 },
            data: list.map((it, i) => ({ name: it.name, value: num(it.value), itemStyle: { color: ctx.v(colorOrder[i % colorOrder.length]) } })),
          },
        ],
      });
    }

    case 'stackedBar': {
      const all = cats.map((_, i) => series.reduce((a, s) => a + num(s.values?.[i]), 0));
      const yt = niceAxis(0, Math.max(1, ...all));
      return base(ctx, {
        grid: vGrid(ctx, 200, 37, 333, 15, 175),
        tooltip: { ...vTooltip(ctx), axisPointer: { type: 'shadow', shadowStyle: { color: ctx.ink(0.04) } } },
        xAxis: vCatAxis(ctx, cats),
        yAxis: vValueAxis(ctx, yt),
        series: series.map((s, i) => ({
          type: 'bar',
          name: s.name,
          stack: 'total',
          barWidth: u(31),
          data: (s.values ?? []).map(num),
          itemStyle: { color: withAlpha(ctx.v(i), 0.85) },
          emphasis: { focus: 'series' },
        })),
      });
    }

    case 'stackedPercentBar': {
      const totals = cats.map((_, i) => series.reduce((a, s) => a + num(s.values?.[i]), 0) || 1);
      const longest = Math.max(30, ...cats.map((c) => textWidth(c, 14)));
      return base(ctx, {
        grid: { left: Math.round(longest + 18), right: 0, top: 0, bottom: 4, outerBoundsMode: 'none' },
        tooltip: {
          ...tooltipBase(t),
          trigger: 'axis',
          axisPointer: { type: 'none' },
          formatter: (params: unknown) => {
            const list = params as Array<{ axisValueLabel?: string; seriesName?: string; value?: number; color?: unknown }>;
            return tipHtml(
              t,
              String(list[0]?.axisValueLabel ?? ''),
              list.map((p) => ({ color: solidColor(p.color), name: p.seriesName ?? '', value: `${trimNum(num(p.value), 1)}%` })),
            );
          },
        },
        xAxis: { type: 'value', min: 0, max: 100, show: false },
        yAxis: {
          type: 'category',
          data: cats,
          inverse: true,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: t.ink, fontSize: 14, margin: Math.round(longest + 18), align: 'left' },
        },
        series: series.map((s, i) => ({
          type: 'bar',
          name: s.name,
          stack: 'pct',
          barWidth: 28,
          data: cats.map((_, ci) => round((num(s.values?.[ci]) / totals[ci]) * 100)),
          itemStyle: {
            color: PERCENT_COLORS[i % PERCENT_COLORS.length],
            borderRadius: i === 0 ? [4, 0, 0, 4] : i === series.length - 1 ? [0, 4, 4, 0] : 0,
          },
          label: {
            show: true,
            position: 'inside',
            color: '#ffffff',
            fontSize: 12,
            formatter: (p: { value?: number }) => `${Math.round(num(p.value))}%`,
          },
          emphasis: { disabled: true },
        })),
      });
    }

    case 'stackedArea': {
      const all = cats.map((_, i) => series.reduce((a, s) => a + num(s.values?.[i]), 0));
      const yt = niceAxis(0, Math.max(1, ...all));
      return base(ctx, {
        grid: vGrid(ctx, 215, 36, 330, 15, 183),
        tooltip: vTooltip(ctx),
        xAxis: vCatAxis(ctx, cats, { boundaryGap: false, margin: 10 }),
        yAxis: vValueAxis(ctx, yt, { gridOpacity: 0.09 }),
        series: series.map((s, i) => ({
          type: 'line',
          name: s.name,
          stack: 'total',
          data: (s.values ?? []).map(num),
          symbol: 'none',
          lineStyle: { width: 0 },
          itemStyle: { color: ctx.v(i) },
          areaStyle: { color: withAlpha(ctx.v(i), 0.65), opacity: 1 },
          emphasis: { focus: 'series' },
        })),
      });
    }

    case 'combo': {
      const bars = series.filter((s) => s.type !== 'line');
      const lines = series.filter((s) => s.type === 'line');
      const barMax = Math.max(1, ...bars.flatMap((s) => (s.values ?? []).map(num)));
      const yt = niceAxis(0, barMax);
      const lineUnit = lines[0]?.unit ?? '%';
      const lineMax = Math.max(1, ...lines.flatMap((s) => (s.values ?? []).map(num)));
      const rt = lineUnit === '%' ? { min: 0, max: 100, interval: 25 } : niceAxis(0, lineMax);
      const green = ctx.v(2);
      return base(ctx, {
        grid: vGrid(ctx, 225, 37, 302, 15, 175),
        tooltip: {
          ...vTooltip(ctx),
          formatter: (params: unknown) => {
            const list = params as Array<{ axisValueLabel?: string; seriesName?: string; value?: number; color?: unknown; seriesIndex?: number }>;
            return tipHtml(
              t,
              String(list[0]?.axisValueLabel ?? ''),
              list.map((p) => {
                const s = series.find((x) => x.name === p.seriesName);
                return {
                  color: solidColor(p.color),
                  name: p.seriesName ?? '',
                  value: s?.type === 'line' ? withUnit(trimNum(num(p.value), 1), s.unit ?? '%') : formatValue(p.value, s?.unit),
                };
              }),
            );
          },
        },
        xAxis: vCatAxis(ctx, cats),
        yAxis: [
          vValueAxis(ctx, yt),
          {
            ...vValueAxis(ctx, rt, { fmt: (v) => withUnit(trimNum(v, 1), lineUnit === '%' ? '%' : undefined) }),
            position: 'right',
            splitLine: { show: false },
            axisLabel: {
              color: withAlpha(green, 0.85),
              fontSize: u(8.5),
              margin: u(8),
              formatter: (v: number) => (lineUnit === '%' ? `${v}%` : kNumber(v)),
            },
          },
        ],
        series: [
          ...bars.map((s, i) => ({
            type: 'bar',
            name: s.name,
            barWidth: u(29),
            data: (s.values ?? []).map(num),
            itemStyle: { color: withAlpha(ctx.v(i), 0.65), borderRadius: u(4) },
          })),
          ...lines.map((s) => ({
            type: 'line',
            name: s.name,
            yAxisIndex: 1,
            data: (s.values ?? []).map(num),
            symbol: 'circle',
            symbolSize: u(6),
            lineStyle: { color: green, width: u(1.4) },
            itemStyle: { color: green },
          })),
        ],
      });
    }

    case 'candlestick': {
      const ohlc = (spec.data.ohlc ?? []).filter((r) => r.length >= 4 && r.every(isNum));
      const lows = ohlc.map((r) => Math.min(r[2], r[3]));
      const highs = ohlc.map((r) => Math.max(r[2], r[3]));
      const yt = niceAxis(lows.length ? Math.min(...lows) : 0, highs.length ? Math.max(...highs) : 1);
      const up = ctx.v(2);
      const down = ctx.v(4);
      return base(ctx, {
        grid: vGrid(ctx, 218, 40, 328, 15, 187),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'axis',
          axisPointer: { type: 'line', lineStyle: { color: ctx.ink(0.2), type: 'dashed' } },
          formatter: (params: unknown) => {
            const p = (params as Array<{ axisValueLabel?: string; dataIndex?: number }>)[0];
            const r = ohlc[p?.dataIndex ?? 0];
            if (!r) return '';
            const zh = ctx.locale === 'zh';
            return tipHtml(t, String(p?.axisValueLabel ?? ''), [
              { name: zh ? '开盘' : 'Open', value: formatValue(r[0], ctx.unit) },
              { name: zh ? '收盘' : 'Close', value: formatValue(r[1], ctx.unit) },
              { name: zh ? '最低' : 'Low', value: formatValue(r[2], ctx.unit) },
              { name: zh ? '最高' : 'High', value: formatValue(r[3], ctx.unit) },
            ]);
          },
        },
        xAxis: vCatAxis(ctx, cats, {
          margin: 10,
          extra: { axisLabel: { color: ctx.ink(0.6), fontSize: u(9), margin: u(10), interval: Math.max(0, Math.ceil(cats.length / 4) - 1) } },
        }),
        yAxis: vValueAxis(ctx, yt),
        series: [
          {
            type: 'candlestick',
            name: spec.options?.title ?? 'OHLC',
            barWidth: u(16),
            data: ohlc.map((r) => [r[0], r[1], r[2], r[3]]),
            itemStyle: {
              color: withAlpha(up, 0.8),
              color0: withAlpha(down, 0.8),
              borderColor: up,
              borderColor0: down,
              borderWidth: u(1.2),
            },
          },
        ],
      });
    }

    case 'funnel': {
      const list = items(spec);
      const max = Math.max(1, ...list.map((it) => num(it.value)));
      const colorOrder = [0, 6, 1, 5, 2, 3];
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const it = list[p.dataIndex ?? 0];
            if (!it) return '';
            const first = num(list[0]?.value) || 1;
            return tipHtml(t, it.name, [
              { name: ctx.locale === 'zh' ? '数量' : 'Count', value: formatValue(it.value, ctx.unit) },
              { name: ctx.locale === 'zh' ? '转化率' : 'Conversion', value: `${trimNum((num(it.value) / first) * 100, 1)}%` },
            ]);
          },
        },
        xAxis: { type: 'value', show: false, min: 0, max: 340 },
        yAxis: { type: 'value', show: false, min: 0, max: list.length * 48 + 1, inverse: true },
        grid: { left: 0, right: 0, top: 0, bottom: 0, outerBoundsMode: 'none' },
        series: [
          {
            type: 'custom',
            name: 'funnel',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const it = list[p.dataIndex];
              const c = ctx.v(colorOrder[p.dataIndex % colorOrder.length]);
              const w = (num(it.value) / max) * 320;
              const x0 = api.coord([170 - w / 2, 5 + p.dataIndex * 48])[0];
              const [x1, y0] = api.coord([170 + w / 2, 5 + p.dataIndex * 48]);
              const y1 = api.coord([0, 46 + p.dataIndex * 48])[1];
              const cx = api.coord([170, 0])[0];
              return {
                type: 'group',
                children: [
                  {
                    type: 'rect',
                    shape: { x: x0, y: y0, width: x1 - x0, height: y1 - y0, r: u(5) },
                    style: { fill: withAlpha(c, 0.2), stroke: c, lineWidth: u(1) },
                  },
                  {
                    type: 'text',
                    x: cx,
                    y: y0 + u(16),
                    style: { text: it.name, fill: t.ink, font: `${u(10)}px ${FONT}`, textAlign: 'center', textVerticalAlign: 'bottom' },
                  },
                  {
                    type: 'text',
                    x: cx,
                    y: y0 + u(34),
                    style: {
                      text: formatValue(it.value, ctx.unit),
                      fill: c,
                      font: `600 ${u(13)}px ${FONT}`,
                      textAlign: 'center',
                      textVerticalAlign: 'bottom',
                    },
                  },
                ],
              };
            },
            data: list.map((it, i) => [170, 5 + i * 48, num(it.value)]),
          },
        ],
      });
    }

    case 'sankey': {
      const links = (spec.data.links ?? []).filter((l) => l && l.source && l.target);
      const names = spec.data.nodes?.length
        ? spec.data.nodes
        : [...new Set(links.flatMap((l) => [l.source, l.target]))];
      const sources = new Set(links.map((l) => l.source));
      const total = links.filter((l) => !links.some((x) => x.target === l.source)).reduce((a, l) => a + num(l.value), 0) || 1;
      const inflow = (n: string) => links.filter((l) => l.target === n).reduce((a, l) => a + num(l.value), 0);
      const outflow = (n: string) => links.filter((l) => l.source === n).reduce((a, l) => a + num(l.value), 0);
      let ti = 0;
      const nodeColor = new Map<string, string>();
      for (const n of names) nodeColor.set(n, sources.has(n) && inflow(n) === 0 ? ctx.v(8) : ctx.v([0, 1, 2, 3, 5, 6][ti++ % 6]));
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataType?: string; name?: string; data?: { source?: string; target?: string; value?: number } }) =>
            p.dataType === 'edge'
              ? tipHtml(t, `${p.data?.source} → ${p.data?.target}`, [{ name: '', value: formatValue(p.data?.value, ctx.unit) }])
              : tipHtml(t, p.name ?? '', [{ name: '', value: formatValue(Math.max(inflow(p.name ?? ''), outflow(p.name ?? ''))) }]),
        },
        series: [
          {
            type: 'sankey',
            left: u(65),
            right: u(340 - 273),
            top: u(20),
            bottom: u(20),
            nodeWidth: u(8.5),
            nodeGap: u(20),
            layoutIterations: 0,
            draggable: false,
            emphasis: { focus: 'adjacency' },
            data: names.map((n) => {
              const isSource = sources.has(n) && inflow(n) === 0;
              const share = Math.round((Math.max(inflow(n), outflow(n)) / total) * 100);
              return {
                name: n,
                itemStyle: { color: nodeColor.get(n), borderWidth: 0, borderRadius: u(2) },
                label: {
                  position: isSource ? 'left' : 'right',
                  distance: u(8),
                  formatter: `{n|${n}}\n{p|${share}%}`,
                  align: isSource ? 'right' : 'left',
                  rich: {
                    n: { color: t.ink, fontSize: u(10), lineHeight: u(13), align: isSource ? 'right' : 'left' },
                    p: { color: ctx.ink(0.6), fontSize: u(8), lineHeight: u(11), align: isSource ? 'right' : 'left' },
                  },
                },
              };
            }),
            links: links.map((l) => ({
              source: l.source,
              target: l.target,
              value: num(l.value),
              lineStyle: { color: withAlpha(nodeColor.get(l.target) ?? ctx.v(0), 0.22), opacity: 1, curveness: 0.5 },
            })),
          },
        ],
      });
    }

    case 'sunburst': {
      const list = items(spec);
      const order = SUN_ORDER;
      const data = list.map((it, i) => {
        const c = ctx.v(order[i % order.length]);
        const v = isNum(it.value) ? it.value : sumTree(it.children ?? []);
        return {
          name: it.name,
          value: v,
          itemStyle: { color: withAlpha(c, 0.85) },
          label: { show: true, color: '#ffffff', fontSize: u(10), fontWeight: 600, rotate: 0 },
          children: (it.children ?? []).map((ch) => ({
            name: ch.name,
            value: num(ch.value),
            itemStyle: { color: withAlpha(c, 0.42) },
            label: { show: false },
          })),
        };
      });
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { name?: string; value?: number; color?: unknown; treePathInfo?: Array<{ name: string }> }) => {
            const total = sumTree(list) || 1;
            return tipHtml(t, (p.treePathInfo ?? []).slice(1, -1).map((x) => x.name).join(' / '), [
              { color: solidColor(p.color), name: p.name ?? '', value: `${Math.round((num(p.value) / total) * 100)}%` },
            ]);
          },
        },
        graphic: spec.options?.kpi
          ? [
              {
                type: 'text',
                left: 'center',
                top: u(127 - 16),
                style: { text: spec.options.kpi, fill: t.ink, font: `600 ${u(16)}px ${FONT}`, textAlign: 'center' },
                silent: true,
              },
              {
                type: 'text',
                left: 'center',
                top: u(134),
                style: { text: spec.options.kpiLabel ?? '', fill: ctx.ink(0.6), font: `${u(9)}px ${FONT}`, textAlign: 'center' },
                silent: true,
              },
            ]
          : [],
        series: [
          {
            type: 'sunburst',
            center: ['50%', u(130)],
            nodeClick: false,
            sort: undefined,
            startAngle: 90,
            itemStyle: { borderColor: t.surface === 'dark' ? t.cardBg : '#ffffff', borderWidth: u(1.5) },
            emphasis: { focus: 'ancestor' },
            levels: [
              {},
              { r0: u(37.5), r: u(76.5) },
              { r0: u(79.5), r: u(118.5) },
            ],
            data,
          },
        ],
      });
    }

    case 'calendar': {
      const days = (spec.data.days ?? []).filter((d) => Array.isArray(d) && typeof d[0] === 'string');
      const parsed = days
        .map(([iso, v]) => ({ date: new Date(`${iso}T00:00:00Z`), v: num(v) }))
        .filter((d) => !Number.isNaN(d.date.getTime()))
        .sort((a, b) => a.date.getTime() - b.date.getTime());
      const max = Math.max(1, ...parsed.map((d) => d.v));
      const start = parsed[0]?.date ?? new Date(Date.UTC(2026, 6, 1));
      const startMonday = new Date(start.getTime() - (((start.getUTCDay() + 6) % 7) * 86400000));
      const cells = parsed.map((d) => {
        const offset = Math.round((d.date.getTime() - startMonday.getTime()) / 86400000);
        return { col: Math.floor(offset / 7), row: offset % 7, v: d.v, iso: d.date.toISOString().slice(0, 10) };
      });
      const months = monthLabels(ctx.locale);
      const monthMarks: Obj[] = [];
      let lastMonth = -1;
      for (const c of cells) {
        const m = new Date(`${c.iso}T00:00:00Z`).getUTCMonth();
        if (m !== lastMonth && c.row <= 6) {
          lastMonth = m;
          monthMarks.push({
            type: 'text',
            x: u(29 + c.col * 11.7),
            y: u(12),
            style: { text: months[m], fill: ctx.ink(0.65), font: `${u(9)}px ${FONT}`, textVerticalAlign: 'bottom' },
            silent: true,
          });
        }
      }
      const weekdays = ctx.locale === 'zh' ? ['一', '', '三', '', '五', '', '日'] : ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];
      const c = ctx.v(2);
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const cell = cells[p.dataIndex ?? 0];
            return cell ? tipHtml(t, cell.iso, [{ color: c, name: spec.options?.kpiLabel ? '' : '', value: formatValue(cell.v, ctx.unit) }]) : '';
          },
        },
        graphic: [
          ...monthMarks,
          ...weekdays
            .map((w, i) =>
              w
                ? {
                    type: 'text',
                    x: u(22),
                    y: u(22 + i * 12 + 4.8),
                    style: { text: w, fill: ctx.ink(0.6), font: `${u(7)}px ${FONT}`, textAlign: 'right', textVerticalAlign: 'middle' },
                    silent: true,
                  }
                : null,
            )
            .filter(Boolean),
        ],
        xAxis: { type: 'value', show: false, min: 0, max: 340 },
        yAxis: { type: 'value', show: false, min: 0, max: 121, inverse: true },
        grid: { left: 0, right: 0, top: 0, bottom: 0, outerBoundsMode: 'none' },
        series: [
          {
            type: 'custom',
            name: 'calendar',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const cell = cells[p.dataIndex];
              const [x, y] = api.coord([27 + cell.col * 11.7, 22 + cell.row * 12]);
              const level = Math.min(5, Math.round((cell.v / max) * 5));
              return {
                type: 'rect',
                shape: { x, y, width: u(9.6), height: u(9.6), r: u(2) },
                style: { fill: withAlpha(c, 0.07 + 0.16 * level) },
              };
            },
            data: cells.map((cell) => [27 + cell.col * 11.7, 22 + cell.row * 12, cell.v]),
          },
        ],
      });
    }

    case 'parallel': {
      const dims = spec.data.indicators ?? [];
      const rows = spec.data.rows ?? [];
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { seriesName?: string; dataIndex?: number; color?: unknown }) => {
            const row = rows.find((r) => r.name === p.seriesName);
            return row
              ? tipHtml(t, row.name, dims.map((d, i) => ({ name: d.name, value: formatValue(row.values[i]) })))
              : '';
          },
        },
        parallel: {
          left: u(28),
          right: u(340 - 312),
          top: u(16),
          bottom: u(217 - 178),
          parallelAxisDefault: {
            type: 'value',
            nameLocation: 'start',
            nameGap: u(14),
            nameTextStyle: { color: t.ink, fontSize: u(8.5) },
            axisLine: { lineStyle: { color: ctx.ink(0.3), width: u(1) } },
            axisTick: { show: true, length: u(3), inside: false, lineStyle: { color: ctx.ink(0.3), width: u(1) } },
            axisLabel: { show: false, formatter: () => '' },
            splitLine: { show: false },
            min: 0,
            max: 100,
            interval: 25,
          },
        },
        parallelAxis: dims.map((d, i) => ({ dim: i, name: d.name, max: num(d.max) || 100, axisLabel: { show: false, formatter: () => '' } })),
        graphic: [
          {
            type: 'text',
            x: u(19),
            y: u(16),
            style: { text: String(num(dims[0]?.max) || 100), fill: ctx.ink(0.6), font: `${u(8)}px ${FONT}`, textAlign: 'right', textVerticalAlign: 'middle' },
            silent: true,
          },
          {
            type: 'text',
            x: u(19),
            y: u(178),
            style: { text: '0', fill: ctx.ink(0.6), font: `${u(8)}px ${FONT}`, textAlign: 'right', textVerticalAlign: 'middle' },
            silent: true,
          },
        ],
        series: rows.map((r, i) => ({
          type: 'parallel',
          name: r.name,
          data: [r.values.map(num)],
          smooth: false,
          lineStyle: { color: ctx.v(VIVID_ORDER[i % VIVID_ORDER.length]), width: u(1.7), opacity: 0.85 },
          emphasis: { lineStyle: { width: u(2.6), opacity: 1 } },
        })),
      });
    }

    case 'polarRose': {
      const list = items(spec);
      const max = Math.max(1, ...list.map((it) => num(it.value)));
      const n = Math.max(1, list.length);
      const step = 360 / n;
      const c = ctx.v(0);
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const it = list[p.dataIndex ?? 0];
            return it ? tipHtml(t, it.name, [{ color: c, name: '', value: formatValue(it.value, ctx.unit) }]) : '';
          },
        },
        xAxis: { type: 'value', show: false, min: 0, max: 340 },
        yAxis: { type: 'value', show: false, min: 0, max: 250, inverse: true },
        grid: { left: 0, right: 0, top: 0, bottom: 0, outerBoundsMode: 'none' },
        graphic: [30, 60, 90].map((r) => ({
          type: 'circle',
          shape: { cx: u(170), cy: u(125), r: u(r) },
          style: { fill: 'none', stroke: ctx.ink(0.1), lineWidth: u(1) },
          silent: true,
          z: -1,
        })),
        series: [
          {
            type: 'custom',
            name: 'rose',
            renderItem: (p: { dataIndex: number }) => {
              const it = list[p.dataIndex];
              const v = num(it.value);
              const r = u((v / max) * 90);
              const mid = ((-90 + p.dataIndex * step) * Math.PI) / 180;
              const half = ((step * 0.444) * Math.PI) / 180;
              const labelR = u(105);
              return {
                type: 'group',
                children: [
                  {
                    type: 'sector',
                    shape: { cx: u(170), cy: u(125), r0: 0, r, startAngle: mid - half, endAngle: mid + half },
                    style: { fill: withAlpha(c, 0.3 + (v / max) * 0.5), stroke: c, lineWidth: u(0.7) },
                  },
                  {
                    type: 'text',
                    x: u(170) + Math.cos(mid) * labelR,
                    y: u(125) + Math.sin(mid) * labelR,
                    silent: true,
                    style: {
                      text: it.name,
                      fill: ctx.ink(0.7),
                      font: `${u(9)}px ${FONT}`,
                      textAlign: 'center',
                      textVerticalAlign: 'middle',
                    },
                  },
                ],
              };
            },
            data: list.map((it, i) => [i, num(it.value)]),
          },
        ],
      });
    }

    case 'violin': {
      const gs = groups(spec);
      const allSamples = gs.flatMap((g) => g.samples ?? []).filter(isNum);
      const yt = vTicks(niceAxis(0, allSamples.length ? Math.max(...allSamples) : 1, 4));
      const shapes = gs.map((g) => {
        const s = (g.samples ?? []).filter(isNum);
        const span = (yt.max - yt.min) * 0.12;
        const curve = trimCurve(kde(s, Math.max(yt.min, Math.min(...s) - span), Math.max(...s) + span, 72), 0.015);
        const peak = Math.max(...curve.map((p) => p[1]), 1e-9);
        const st = fiveNumber(s);
        const sortedS = sorted(s);
        return {
          curve,
          peak,
          st,
          whisker: [quantile(sortedS, 0.05), quantile(sortedS, 0.95)] as [number, number],
        };
      });
      return base(ctx, {
        grid: vGrid(ctx, 235, 35.5, 332.5, 15, 187),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const sh = shapes[p.dataIndex ?? 0];
            if (!sh) return '';
            const zh = ctx.locale === 'zh';
            return tipHtml(t, gs[p.dataIndex ?? 0]?.name ?? '', [
              { name: zh ? '中位数' : 'Median', value: formatValue(sh.st.median, ctx.unit) },
              { name: zh ? '四分位区间' : 'IQR', value: `${formatValue(sh.st.q1)} – ${formatValue(sh.st.q3)}` },
            ]);
          },
        },
        xAxis: vCatAxis(ctx, gs.map((g) => g.name), { fontSize: 10, opacity: 1, margin: 12 }),
        yAxis: vValueAxis(ctx, yt),
        graphic: axisTitle(ctx, spec.options?.xLabel, 184, 225, 9.5, 0.65),
        series: [
          {
            type: 'custom',
            name: 'violin',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const sh = shapes[p.dataIndex];
              const c = ctx.v(p.dataIndex);
              const x = api.coord([p.dataIndex, 0])[0];
              const y = (v: number) => api.coord([p.dataIndex, v])[1];
              const half = u(27);
              const left = sh.curve.map(([v, d]) => [x - (d / sh.peak) * half, y(v)]);
              const right = sh.curve.map(([v, d]) => [x + (d / sh.peak) * half, y(v)]).reverse();
              return {
                type: 'group',
                children: [
                  {
                    type: 'polygon',
                    shape: { points: [...left, ...right], smooth: 0.35 },
                    style: { fill: withAlpha(c, 0.19), stroke: c, lineWidth: u(1.4) },
                  },
                  {
                    type: 'line',
                    shape: { x1: x, y1: y(sh.whisker[1]), x2: x, y2: y(sh.whisker[0]) },
                    style: { stroke: c, lineWidth: u(1.5) },
                  },
                  {
                    type: 'rect',
                    shape: { x: x - u(4), y: y(sh.st.q3), width: u(8), height: y(sh.st.q1) - y(sh.st.q3), r: u(2) },
                    style: { fill: c },
                  },
                  { type: 'circle', shape: { cx: x, cy: y(sh.st.median), r: u(2.3) }, style: { fill: '#ffffff' } },
                ],
              };
            },
            encode: { x: 0, y: [1, 2] },
            data: shapes.map((sh, i) => [i, sh.curve[0]?.[0] ?? 0, sh.curve[sh.curve.length - 1]?.[0] ?? 0]),
          },
        ],
      });
    }

    case 'density': {
      const gs = groups(spec);
      const all = gs.flatMap((g) => g.samples ?? []).filter(isNum);
      const xt = all.length ? niceAxis(Math.min(0, Math.min(...all)), Math.max(...all), 5) : { min: 0, max: 100, interval: 20 };
      const curves = gs.map((g) => kde((g.samples ?? []).filter(isNum), xt.min, xt.max, 80));
      const peak = Math.max(1e-9, ...curves.flatMap((c) => c.map((p) => p[1])));
      return base(ctx, {
        grid: vGrid(ctx, 200, 30, 330, 22, 170),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'axis',
          axisPointer: { type: 'line', lineStyle: { color: ctx.ink(0.2), type: 'dashed' } },
          formatter: (params: unknown) => {
            const list = params as Array<{ seriesName?: string; value?: number[]; color?: unknown }>;
            return tipHtml(
              t,
              `x = ${trimNum(num(list[0]?.value?.[0]), 1)}`,
              list.map((p) => ({ color: solidColor(p.color), name: p.seriesName ?? '', value: trimNum(num(p.value?.[1]) * 100, 2) })),
            );
          },
        },
        xAxis: {
          type: 'value',
          min: xt.min,
          max: xt.max,
          interval: xt.interval,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: ctx.ink(0.6), fontSize: u(9), margin: u(10) },
          splitLine: { show: false },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: peak * 1.04,
          interval: (peak * 1.04) / 4,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { show: false },
          splitLine: { show: true, lineStyle: { color: ctx.ink(0.1), type: [u(3), u(3)], width: u(1) } },
        },
        series: gs.map((g, i) => ({
          type: 'line',
          name: g.name,
          smooth: true,
          symbol: 'none',
          data: curves[i],
          lineStyle: { color: ctx.v(i), width: u(2) },
          itemStyle: { color: ctx.v(i) },
          areaStyle: { color: withAlpha(ctx.v(i), 0.12) },
        })),
      });
    }

    case 'errorBar': {
      const s = series[0];
      const values = (s?.values ?? []).map(num);
      const errors = (s?.errors ?? []).map(num);
      const hi = Math.max(1, ...values.map((v, i) => v + (errors[i] ?? 0)));
      const yt = hi <= 100 && values.every((v) => v >= 0) ? { min: 0, max: 100, interval: 20 } : niceAxis(0, hi, 5);
      const c = ctx.v(0);
      return base(ctx, {
        grid: vGrid(ctx, 215, 36, 324, 16, 186),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const i = p.dataIndex ?? 0;
            return tipHtml(t, cats[i] ?? '', [
              { color: c, name: s?.name ?? '', value: `${formatValue(values[i], ctx.unit)} ± ${formatValue(errors[i] ?? 0)}` },
            ]);
          },
        },
        xAxis: vCatAxis(ctx, cats, { fontSize: 10, opacity: 1, margin: 10 }),
        yAxis: vValueAxis(ctx, yt),
        series: [
          {
            type: 'custom',
            name: s?.name ?? '',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const i = p.dataIndex;
              const x = api.coord([i, 0])[0];
              const y0 = api.coord([i, yt.min])[1];
              const y = api.coord([i, values[i]])[1];
              const e = errors[i] ?? 0;
              const ya = api.coord([i, values[i] + e])[1];
              const yb = api.coord([i, values[i] - e])[1];
              const w = u(38);
              const cap = u(8);
              const ink = t.ink;
              return {
                type: 'group',
                children: [
                  { type: 'rect', shape: { x: x - w / 2, y, width: w, height: y0 - y, r: [u(3), u(3), 0, 0] }, style: { fill: withAlpha(c, 0.45) } },
                  { type: 'line', shape: { x1: x, y1: ya, x2: x, y2: yb }, style: { stroke: ink, lineWidth: u(1.3) } },
                  { type: 'line', shape: { x1: x - cap, y1: ya, x2: x + cap, y2: ya }, style: { stroke: ink, lineWidth: u(1.3) } },
                  { type: 'line', shape: { x1: x - cap, y1: yb, x2: x + cap, y2: yb }, style: { stroke: ink, lineWidth: u(1.3) } },
                ],
              };
            },
            encode: { x: 0, y: [1, 2] },
            data: values.map((v, i) => [i, v - (errors[i] ?? 0), v + (errors[i] ?? 0)]),
          },
        ],
      });
    }

    case 'lollipop': {
      const list = items(spec);
      const max = list.some((it) => num(it.value) > 100) ? Math.max(...list.map((it) => num(it.value))) : 100;
      const c = ctx.v(0);
      const H = 20 + list.length * 32;
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const it = list[p.dataIndex ?? 0];
            return it ? tipHtml(t, it.name, [{ color: c, name: '', value: withUnit(trimNum(num(it.value), 1), ctx.unit ?? '%') }]) : '';
          },
        },
        xAxis: { type: 'value', show: false, min: 0, max: 340 },
        yAxis: { type: 'value', show: false, min: 0, max: H, inverse: true },
        grid: { left: 0, right: 0, top: 0, bottom: 0, outerBoundsMode: 'none' },
        series: [
          {
            type: 'custom',
            name: 'lollipop',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const it = list[p.dataIndex];
              const yy = 20 + p.dataIndex * 32;
              const end = 108 + (num(it.value) / max) * 207;
              const [x0, y] = api.coord([108, yy]);
              const [x1] = api.coord([end, yy]);
              const [xt] = api.coord([315, yy]);
              const [xl] = api.coord([95, yy]);
              return {
                type: 'group',
                children: [
                  { type: 'text', x: xl, y: y + u(0.5), style: { text: it.name, fill: t.ink, font: `${u(10)}px ${FONT}`, textAlign: 'right', textVerticalAlign: 'middle' } },
                  { type: 'line', shape: { x1: x0, y1: y, x2: xt, y2: y }, style: { stroke: ctx.ink(0.07), lineWidth: u(1) } },
                  { type: 'line', shape: { x1: x0, y1: y, x2: x1, y2: y }, style: { stroke: c, lineWidth: u(2) } },
                  { type: 'circle', shape: { cx: x1, cy: y, r: u(5) }, style: { fill: c } },
                  {
                    type: 'text',
                    x: x1,
                    y: y - u(8),
                    style: {
                      text: withUnit(trimNum(num(it.value), 1), ctx.unit ?? '%'),
                      fill: ctx.ink(0.7),
                      font: `${u(9)}px ${FONT}`,
                      textAlign: 'center',
                      textVerticalAlign: 'bottom',
                    },
                  },
                ],
              };
            },
            data: list.map((it, i) => [108, 20 + i * 32, num(it.value)]),
          },
        ],
      });
    }

    case 'slope': {
      const list = items(spec);
      const periods = spec.data.periods ?? ['Before', 'After'];
      const rank = (key: 'start' | 'end') => {
        const ordered = list.slice().sort((a, b) => num(b[key]) - num(a[key]));
        return new Map(ordered.map((it, i) => [it.name, i]));
      };
      // Values are ranks when every value is a small integer; otherwise rank by value (higher is better).
      const isRank = list.every((it) => Number.isInteger(it.start) && Number.isInteger(it.end) && num(it.start) >= 1 && num(it.end) >= 1 && num(it.start) <= list.length && num(it.end) <= list.length);
      const startRank = isRank ? new Map(list.map((it) => [it.name, num(it.start) - 1])) : rank('start');
      const endRank = isRank ? new Map(list.map((it) => [it.name, num(it.end) - 1])) : rank('end');
      const colors = [0, 8, 2, 1, 3, 5];
      const H = 26 + list.length * 43;
      return base(ctx, {
        tooltip: {
          ...tooltipBase(t),
          trigger: 'item',
          formatter: (p: { dataIndex?: number }) => {
            const it = list[p.dataIndex ?? 0];
            if (!it) return '';
            return tipHtml(t, it.name, [
              { name: periods[0] ?? '', value: isRank ? `#${it.start}` : formatValue(it.start, ctx.unit) },
              { name: periods[1] ?? '', value: isRank ? `#${it.end}` : formatValue(it.end, ctx.unit) },
            ]);
          },
        },
        xAxis: { type: 'value', show: false, min: 0, max: 340 },
        yAxis: { type: 'value', show: false, min: 0, max: H, inverse: true },
        grid: { left: 0, right: 0, top: 0, bottom: 0, outerBoundsMode: 'none' },
        graphic: [
          { type: 'text', x: u(90), y: u(13), style: { text: periods[0] ?? '', fill: t.ink, font: `600 ${u(11)}px ${FONT}`, textAlign: 'center', textVerticalAlign: 'bottom' }, silent: true },
          { type: 'text', x: u(250), y: u(13), style: { text: periods[1] ?? '', fill: t.ink, font: `600 ${u(11)}px ${FONT}`, textAlign: 'center', textVerticalAlign: 'bottom' }, silent: true },
        ],
        series: [
          {
            type: 'custom',
            name: 'slope',
            renderItem: (p: { dataIndex: number }, api: CustomApi) => {
              const it = list[p.dataIndex];
              const c = ctx.v(colors[p.dataIndex % colors.length]);
              const [x0, y0] = api.coord([90, 43 + (startRank.get(it.name) ?? 0) * 43]);
              const [x1, y1] = api.coord([250, 43 + (endRank.get(it.name) ?? 0) * 43]);
              return {
                type: 'group',
                children: [
                  { type: 'line', shape: { x1: x0, y1: y0, x2: x1, y2: y1 }, style: { stroke: c, lineWidth: u(1.8), opacity: 0.8 } },
                  { type: 'circle', shape: { cx: x0, cy: y0, r: u(4) }, style: { fill: c } },
                  { type: 'circle', shape: { cx: x1, cy: y1, r: u(4) }, style: { fill: c } },
                  { type: 'text', x: x0 - u(10), y: y0, style: { text: it.name, fill: t.ink, font: `${u(10)}px ${FONT}`, textAlign: 'right', textVerticalAlign: 'middle' } },
                  { type: 'text', x: x1 + u(10), y: y1, style: { text: it.name, fill: t.ink, font: `${u(10)}px ${FONT}`, textAlign: 'left', textVerticalAlign: 'middle' } },
                ],
              };
            },
            data: list.map((_, i) => [90, i]),
          },
        ],
      });
    }

    // ---------------------------------------------------------------- custom
    case 'dashboard': {
      const view = dashboardView(spec, state);
      const values = (view.series?.values ?? []).map(num);
      const unit = view.unit;
      const hi = Math.max(1, ...values);
      const yt = unit === '%' ? { min: 0, max: 100, interval: 25 } : niceAxis(0, hi, 5);
      const c = ctx.v(0);
      const fmt = (v: number) => (unit ? `${trimNum(v, 1)}${unit}` : `${trimNum(v / 1000, 1)}k`);
      return base(ctx, {
        grid: vGrid(ctx, 210, 43, 329.8, 12, 180),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'axis',
          axisPointer: { type: 'none' },
          formatter: (params: unknown) => {
            const p = (params as Array<{ axisValueLabel?: string; value?: number }>)[0];
            return tipHtml(t, String(p?.axisValueLabel ?? ''), [
              { color: c, name: view.series?.name ?? '', value: dashboardNumber(num(p?.value), unit) },
            ]);
          },
        },
        xAxis: vCatAxis(ctx, view.categories, { boundaryGap: false, opacity: 0.65, margin: 9 }),
        yAxis: vValueAxis(ctx, yt, { fmt }),
        series: [
          {
            type: 'line',
            name: view.series?.name ?? '',
            data: values.map((v, i) => ({
              value: v,
              symbolSize: i === view.index ? u(10) : u(5.6),
            })),
            symbol: 'circle',
            lineStyle: { color: c, width: u(2.2) },
            itemStyle: { color: c },
            areaStyle: { color: withAlpha(c, 0.09) },
            markLine: {
              silent: true,
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: withAlpha(c, 0.6), type: [u(3), u(3)], width: u(1) },
              data: view.categories[view.index] !== undefined ? [{ xAxis: view.categories[view.index] }] : [],
            },
          },
        ],
      });
    }

    case 'simulator': {
      const model = simulatorModel(spec);
      const pts = simulateConcurrency(spec);
      const c = isNum(state.concurrency) ? Math.max(1, Math.min(model.maxConcurrency, Math.round(state.concurrency))) : model.defaultConcurrency;
      const at = simulateAt(model, c);
      const hi = Math.max(...pts.map((p) => p.latency));
      const yt = niceAxis(0, hi, 3);
      const blue = ctx.v(0);
      const xInterval = model.maxConcurrency % 4 === 0 ? model.maxConcurrency / 4 : Math.ceil(model.maxConcurrency / 4);
      return base(ctx, {
        grid: vGrid(ctx, 125, 31, 330, 8, 98),
        tooltip: {
          ...tooltipBase(t),
          trigger: 'axis',
          axisPointer: { type: 'line', lineStyle: { color: ctx.ink(0.2), type: 'dashed' } },
          formatter: (params: unknown) => {
            const p = (params as Array<{ value?: number[] }>)[0];
            return tipHtml(t, `${ctx.locale === 'zh' ? '并发' : 'Agents'} ${p?.value?.[0] ?? ''}`, [
              { color: blue, name: ctx.locale === 'zh' ? '响应延迟' : 'Latency', value: `${p?.value?.[1] ?? ''} ms` },
            ]);
          },
        },
        xAxis: {
          type: 'value',
          min: 0,
          max: model.maxConcurrency,
          interval: xInterval,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: ctx.ink(0.6), fontSize: u(8), margin: u(9) },
          splitLine: { show: false },
        },
        yAxis: vValueAxis(ctx, yt, { fontSize: 8, fmt: (v) => String(v) }),
        series: [
          {
            type: 'line',
            name: 'latency',
            data: pts.map((p) => [p.concurrency, p.latency]),
            symbol: 'none',
            smooth: false,
            lineStyle: { color: blue, width: u(2) },
            markLine: {
              silent: true,
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: withAlpha(blue, 0.5), type: [u(3), u(3)], width: u(1) },
              data: [{ xAxis: c }],
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: u(8),
              itemStyle: { color: blue },
              label: { show: false },
              data: [{ coord: [c, at.latency] }],
            },
          },
        ],
      });
    }

    // Widget types render as HTML/SVG; the compiler only describes nothing to draw.
    case 'gauge':
    case 'sparkline':
    case 'bullet':
      return base(ctx, { series: [] });
  }
  return base(ctx, { series: [] });
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

interface CustomApi {
  value: (dim: number) => number;
  coord: (point: number[]) => number[];
  size: (point: number[]) => number[];
}

function nLine(ctx: Ctx, name: string, data: unknown[], c: string): Obj {
  return {
    type: 'line',
    name,
    data,
    symbol: 'circle',
    symbolSize: 6,
    showSymbol: true,
    lineStyle: { color: c, width: 2 },
    itemStyle: { color: c, borderColor: ctx.t.surface === 'dark' ? '#303030' : '#ffffff', borderWidth: 1 },
    emphasis: { scale: 1.5 },
  };
}

/** Opaque mix of `fg` over `bg` (treemap ignores rgba fills on some renderers). */
function blend(fg: string, bg: string, alpha: number): string {
  const parse = (h: string) => {
    const m = /^#([0-9a-f]{6})$/i.exec(h);
    const n = m ? parseInt(m[1], 16) : 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const a = parse(fg);
  const b = parse(bg);
  const mix = a.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)));
  return `#${mix.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function horizontalGradient(c: string): Obj {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 1,
    y2: 0,
    colorStops: [
      { offset: 0, color: withAlpha(c, 0.9) },
      { offset: 1, color: c },
    ],
  };
}

/** Rough text width for label gutters (CJK ≈ 1em, Latin ≈ 0.56em). */
export function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += /[⺀-鿿＀-￯]/.test(ch) ? size : size * 0.56;
  return w;
}

interface WaterfallRow {
  name: string;
  from: number;
  to: number;
  delta: number;
  kind: 'total' | 'up' | 'down';
  color: (ctx: Ctx) => string;
}

function waterfallRows(list: ChartItem[]): WaterfallRow[] {
  let running = 0;
  return list.map((it, i) => {
    const v = num(it.value);
    const last = i === list.length - 1;
    if (i === 0) {
      running = v;
      return { name: it.name, from: 0, to: v, delta: v, kind: 'total', color: (c: Ctx) => c.v(0) };
    }
    if (last && list.length > 2 && Math.abs(v - running) < 1e-9) {
      return { name: it.name, from: 0, to: running, delta: running, kind: 'total', color: (c: Ctx) => c.v(2) };
    }
    const from = running;
    running += v;
    return { name: it.name, from, to: running, delta: v, kind: v >= 0 ? 'up' : 'down', color: (c: Ctx) => (v >= 0 ? c.v(2) : c.v(4)) };
  });
}

function waterfallLabel(v: number, unit?: string): string {
  const abs = Math.abs(v);
  const text = abs >= 1000 ? `${trimNum(abs / 1000, 1)}k` : trimNum(abs, 1);
  const sign = v < 0 ? '−' : '';
  return unit === '$' || unit === 'k$' ? `${sign}${text}` : `${sign}${text}`;
}

function monthLabels(locale: 'zh' | 'en'): string[] {
  return locale === 'zh'
    ? ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
}

/** Donut canvases are square; `state.width` is the side length. */
function chartHeightPx(state: ChartState): number {
  return Math.max(120, state.width || 300);
}
