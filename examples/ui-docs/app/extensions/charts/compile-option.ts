import type { EChartsOption } from 'echarts';
import type { ChartItem, ChartMetric, ChartSeries, InteractiveChartSpec } from './schema';
import { withAlpha, type ChartTokens } from './themes';

/** Application-level state for the two custom interactive charts (40 / 41). */
export interface ChartState {
  /** dashboard: selected series name, or "all". */
  series?: string;
  /** dashboard: number of trailing categories to show. */
  range?: number;
  /** simulator: in-flight concurrency marker. */
  concurrency?: number;
  /** simulator: batch size. */
  batch?: number;
  /** UI language for engine-generated labels (calendar months / weekdays). */
  locale?: 'zh' | 'en';
}

type Obj = Record<string, unknown>;

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function formatValue(v: unknown, unit?: string): string {
  if (!isNum(v)) return String(v ?? '–');
  const abs = Math.abs(v);
  const text =
    abs >= 1000
      ? v.toLocaleString('en-US', { maximumFractionDigits: 0 })
      : abs >= 100
        ? v.toLocaleString('en-US', { maximumFractionDigits: 1 })
        : v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (!unit) return text;
  if (unit === '$') return `$${text}`;
  if (unit === '%') return `${text}%`;
  return `${text} ${unit}`;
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
  return {
    min: inside[0] ?? q1,
    q1,
    median: q2,
    q3,
    max: inside[inside.length - 1] ?? q3,
    outliers,
  };
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 1;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance) || 1;
}

/** Gaussian KDE evaluated on an even grid. Silverman bandwidth. */
export function kde(values: number[], lo: number, hi: number, steps = 48): Array<[number, number]> {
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

/** Expands [lo, hi] outward to round axis ticks (about 5 intervals). */
export function niceBounds(lo: number, hi: number): [number, number] {
  const step = niceStep(hi - lo || Math.abs(hi) || 1, 5);
  return [round(Math.floor(lo / step) * step), round(Math.ceil(hi / step) * step)];
}

/** Drops the near-zero tails of a KDE curve so shapes end where the data ends. */
function trimCurve(curve: Array<[number, number]>, frac = 0.01): Array<[number, number]> {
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

export function dashboardWindow(spec: InteractiveChartSpec, state: ChartState) {
  const categories = spec.data.categories ?? [];
  const range = Math.max(1, Math.min(categories.length, state.range ?? categories.length));
  const start = categories.length - range;
  const allSeries = spec.data.series ?? [];
  const visible =
    !state.series || state.series === 'all'
      ? allSeries
      : allSeries.filter((s) => s.name === state.series);
  return {
    categories: categories.slice(start),
    series: visible.map((s) => ({ ...s, values: (s.values ?? []).slice(start) })),
    allSeries: allSeries.map((s) => ({ ...s, values: (s.values ?? []).slice(start) })),
    start,
  };
}

export interface KpiReadout {
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
}

export function computeDashboardKpis(spec: InteractiveChartSpec, state: ChartState): KpiReadout[] {
  const win = dashboardWindow(spec, state);
  const categories = spec.data.categories ?? [];
  const range = win.categories.length;
  const prevStart = Math.max(0, win.start - range);
  return (spec.data.metrics ?? []).map((m: ChartMetric) => {
    const full = (spec.data.series ?? []).find((s) => s.name === m.series);
    if (!full) {
      return { label: m.label, value: formatValue(m.value, m.unit), delta: m.delta };
    }
    const values = (full.values ?? []).slice(win.start);
    const prev = (full.values ?? []).slice(prevStart, win.start);
    const agg = (arr: number[]) => {
      if (arr.length === 0) return NaN;
      switch (m.agg ?? 'sum') {
        case 'avg':
          return arr.reduce((a, b) => a + b, 0) / arr.length;
        case 'last':
          return arr[arr.length - 1];
        case 'max':
          return Math.max(...arr);
        default:
          return arr.reduce((a, b) => a + b, 0);
      }
    };
    const cur = agg(values);
    const before = agg(prev);
    let delta: string | undefined;
    let positive: boolean | undefined;
    if (Number.isFinite(before) && before !== 0 && prev.length === values.length && categories.length > 0) {
      const pct = ((cur - before) / Math.abs(before)) * 100;
      delta = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
      positive = pct >= 0;
    }
    return { label: m.label, value: formatValue(Math.round(cur * 100) / 100, m.unit), delta, positive };
  });
}

export interface SimulatorPoint {
  concurrency: number;
  throughput: number;
  p50: number;
  p95: number;
}

export function simulatorLimits(spec: InteractiveChartSpec) {
  const model = spec.data.model;
  return {
    maxConcurrency: Math.max(4, Math.round(model?.maxConcurrency ?? 64)),
    maxBatch: Math.max(1, Math.round(model?.maxBatch ?? 16)),
  };
}

/** Closed-loop queueing approximation: latency grows once in-flight requests exceed slots. */
export function simulateConcurrency(spec: InteractiveChartSpec, batch: number): SimulatorPoint[] {
  const model = spec.data.model ?? { baseLatency: 120, workers: 4 };
  const base = Math.max(1, num(model.baseLatency) || 120);
  const workers = Math.max(1, num(model.workers) || 4);
  const perItem = Math.max(0, num(model.perItemMs) || 0);
  const { maxConcurrency } = simulatorLimits(spec);
  const b = Math.max(1, Math.round(batch));
  const service = base + perItem * (b - 1);
  const slots = workers * b;
  const out: SimulatorPoint[] = [];
  for (let c = 1; c <= maxConcurrency; c++) {
    const rho = c / slots;
    const p50 = service * Math.max(1, rho) * (1 + 0.12 * Math.min(rho, 1) ** 2);
    const p95 = p50 * (1.25 + 0.55 * Math.min(rho, 1.6) ** 2);
    out.push({
      concurrency: c,
      throughput: Math.round((c / p50) * 1000 * 10) / 10,
      p50: Math.round(p50),
      p95: Math.round(p95),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Shared option pieces
// ---------------------------------------------------------------------------

function baseOption(t: ChartTokens, unit: string | undefined, legend: boolean): EChartsOption {
  return {
    backgroundColor: 'transparent',
    color: t.palette,
    animationDuration: 500,
    animationDurationUpdate: 360,
    textStyle: {
      fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif',
      color: t.ink,
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBorder,
      borderWidth: 1,
      padding: [8, 10],
      textStyle: { color: t.ink, fontSize: 12 },
      extraCssText: 'backdrop-filter: blur(8px); border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.18);',
      axisPointer: {
        type: 'line',
        lineStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.25), type: 'dashed' },
        shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) },
      },
      valueFormatter: (v) => formatValue(v, unit),
    },
    legend: legend
      ? {
          show: true,
          top: 0,
          left: 0,
          icon: 'roundRect',
          itemWidth: 10,
          itemHeight: 10,
          itemGap: 14,
          textStyle: { color: t.muted, fontSize: 12 },
          inactiveColor: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.25),
        }
      : { show: false },
  };
}

function grid(legend: boolean, extra: Obj = {}): Obj {
  return { left: 6, right: 14, top: legend ? 36 : 14, bottom: 6, ...extra };
}

function categoryAxis(t: ChartTokens, data: string[], extra: Obj = {}): Obj {
  return {
    type: 'category',
    data,
    axisLine: { lineStyle: { color: t.grid.replace(/0\.0\d\)/, '0.18)') } },
    axisTick: { show: false },
    axisLabel: { color: t.axis, fontSize: 11, hideOverlap: true, margin: 10 },
    splitLine: { show: false },
    ...extra,
  };
}

function valueAxis(t: ChartTokens, extra: Obj = {}): Obj {
  return {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: t.axis, fontSize: 11, hideOverlap: true },
    splitLine: { lineStyle: { color: t.grid, type: 'dashed' } },
    nameTextStyle: { color: t.muted, fontSize: 11 },
    ...extra,
  };
}

function color(t: ChartTokens, i: number): string {
  return t.palette[i % t.palette.length];
}

/** Subtle vertical gradient fill (top → slightly lighter bottom). */
function barFill(c: string): Obj {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: c },
      { offset: 1, color: withAlpha(c, 0.78) },
    ],
  };
}

function areaFill(c: string, top = 0.32, bottom = 0.02): Obj {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: withAlpha(c, top) },
      { offset: 1, color: withAlpha(c, bottom) },
    ],
  };
}

function itemTooltip(t: ChartTokens): Obj {
  return { trigger: 'item', axisPointer: { type: 'none' } };
}

function seriesList(spec: InteractiveChartSpec): ChartSeries[] {
  return (spec.data.series ?? []).filter((s) => s && typeof s.name === 'string');
}

function items(spec: InteractiveChartSpec): ChartItem[] {
  return (spec.data.items ?? []).filter((it) => it && typeof it.name === 'string');
}

function categoriesFor(spec: InteractiveChartSpec): string[] {
  const cats = spec.data.categories ?? [];
  if (cats.length > 0) return cats;
  const len = Math.max(0, ...seriesList(spec).map((s) => s.values?.length ?? 0));
  return Array.from({ length: len }, (_, i) => String(i + 1));
}

function itemsToPie(list: ChartItem[]) {
  return list.map((it) => ({ name: it.name, value: num(it.value) }));
}

function itemsToTree(list: ChartItem[]): Obj[] {
  return list.map((it) => {
    const children = it.children && it.children.length > 0 ? itemsToTree(it.children) : undefined;
    const node: Obj = { name: it.name };
    if (children) node.children = children;
    if (isNum(it.value)) node.value = it.value;
    else if (children) node.value = sumTree(it.children ?? []);
    return node;
  });
}

function sumTree(list: ChartItem[]): number {
  return list.reduce((a, it) => a + (isNum(it.value) ? it.value : sumTree(it.children ?? [])), 0);
}

// ---------------------------------------------------------------------------
// Compiler
// ---------------------------------------------------------------------------

export const DEFAULT_HEIGHTS: Partial<Record<InteractiveChartSpec['chartType'], number>> = {
  gauge: 240,
  sparkline: 236,
  calendar: 210,
  sankey: 300,
  treemap: 300,
  sunburst: 320,
  parallel: 300,
  pie: 290,
  donut: 290,
  polarRose: 310,
  radar: 300,
  funnel: 280,
  dashboard: 260,
  simulator: 280,
  heatmap: 280,
  slope: 300,
};

export function defaultHeight(spec: InteractiveChartSpec): number {
  if (spec.chartType === 'horizontalBar' || spec.chartType === 'lollipop' || spec.chartType === 'bullet') {
    const n = spec.chartType === 'horizontalBar' ? categoriesFor(spec).length : items(spec).length;
    return Math.max(180, Math.min(420, 44 + n * (spec.chartType === 'bullet' ? 44 : 34)));
  }
  return DEFAULT_HEIGHTS[spec.chartType] ?? 270;
}

/**
 * Compiles a semantic `InteractiveChartSpec` into a complete `EChartsOption`.
 * Pure: no DOM access, safe for SSR and unit tests.
 */
export function compileChartOption(
  spec: InteractiveChartSpec,
  t: ChartTokens,
  state: ChartState = {},
): EChartsOption {
  return compileInner(spec, t, state) as EChartsOption;
}

function compileInner(spec: InteractiveChartSpec, t: ChartTokens, state: ChartState): Obj {
  const unit = spec.options?.unit;
  const s = seriesList(spec);
  const legendDefault = s.length > 1;
  const legend = spec.options?.showLegend ?? legendDefault;
  const base = baseOption(t, unit, legend);
  const fmt = (v: unknown) => formatValue(v, unit);

  switch (spec.chartType) {
    case 'bar':
    case 'groupedBar':
    case 'stackedBar':
    case 'stackedPercentBar': {
      const cats = categoriesFor(spec);
      const stacked = spec.chartType === 'stackedBar' || spec.chartType === 'stackedPercentBar';
      const percent = spec.chartType === 'stackedPercentBar';
      const totals = cats.map((_, i) => s.reduce((a, x) => a + num(x.values?.[i]), 0) || 1);
      const lg = spec.chartType === 'bar' ? (spec.options?.showLegend ?? false) : legend;
      return {
        ...base,
        legend: baseOption(t, unit, lg).legend,
        tooltip: {
          ...(base.tooltip as Obj),
          axisPointer: { type: 'shadow', shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) } },
          valueFormatter: percent ? (v: unknown) => `${num(v).toFixed(1)}%` : (v: unknown) => fmt(v),
        },
        grid: grid(lg),
        xAxis: categoryAxis(t, cats),
        yAxis: valueAxis(t, percent ? { max: 100, axisLabel: { color: t.axis, fontSize: 11, formatter: '{value}%' } } : {}),
        series: s.map((x, i) => ({
          type: 'bar',
          name: x.name,
          stack: stacked ? 'total' : undefined,
          data: (x.values ?? []).map((v, j) => (percent ? round((num(v) / totals[j]) * 100) : v)),
          barMaxWidth: stacked || s.length === 1 ? 34 : 20,
          barGap: '18%',
          itemStyle: {
            color: barFill(color(t, i)),
            borderRadius: stacked ? (i === s.length - 1 ? [4, 4, 0, 0] : 0) : [4, 4, 0, 0],
          },
          emphasis: { focus: 'series' },
        })),
      };
    }

    case 'horizontalBar': {
      const cats = categoriesFor(spec);
      const first = s[0];
      const order = cats.map((c, i) => ({ c, v: num(first?.values?.[i]) })).sort((a, b) => a.v - b.v);
      return {
        ...base,
        legend: { show: false },
        tooltip: { ...(base.tooltip as Obj), axisPointer: { type: 'shadow', shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) } } },
        grid: grid(false, { right: 52 }),
        yAxis: categoryAxis(t, order.map((o) => o.c), { axisLine: { show: false } }),
        xAxis: valueAxis(t, { splitLine: { show: false }, axisLabel: { show: false } }),
        series: [
          {
            type: 'bar',
            name: first?.name ?? '',
            data: order.map((o) => o.v),
            barMaxWidth: 18,
            itemStyle: { color: color(t, 0), borderRadius: [0, 4, 4, 0] },
            label: { show: true, position: 'right', color: t.muted, fontSize: 11, formatter: (p: Obj) => fmt(p.value) },
          },
        ],
      };
    }

    case 'divergingBar': {
      const cats = categoriesFor(spec);
      const first = s[0];
      return {
        ...base,
        legend: { show: false },
        tooltip: { ...(base.tooltip as Obj), axisPointer: { type: 'shadow', shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) } } },
        grid: grid(false),
        xAxis: categoryAxis(t, cats, { axisLine: { onZero: true, lineStyle: { color: t.axis } } }),
        yAxis: valueAxis(t),
        series: [
          {
            type: 'bar',
            name: first?.name ?? '',
            barMaxWidth: 26,
            data: (first?.values ?? []).map((v) => ({
              value: v,
              itemStyle: {
                color: num(v) >= 0 ? t.positive : t.negative,
                borderRadius: num(v) >= 0 ? [4, 4, 0, 0] : [0, 0, 4, 4],
              },
            })),
          },
        ],
      };
    }

    case 'line':
    case 'multiLine':
    case 'area':
    case 'stackedArea': {
      const cats = categoriesFor(spec);
      const isArea = spec.chartType === 'area' || spec.chartType === 'stackedArea';
      const stacked = spec.chartType === 'stackedArea';
      const lg = spec.chartType === 'line' || spec.chartType === 'area' ? (spec.options?.showLegend ?? false) : legend;
      return {
        ...base,
        legend: baseOption(t, unit, lg).legend,
        grid: grid(lg),
        xAxis: categoryAxis(t, cats, { boundaryGap: false }),
        yAxis: valueAxis(t, { scale: !isArea }),
        series: s.map((x, i) => ({
          type: 'line',
          name: x.name,
          data: x.values ?? [],
          smooth: 0.25,
          stack: stacked ? 'total' : undefined,
          showSymbol: (x.values?.length ?? 0) <= 12,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 2, color: color(t, i) },
          itemStyle: { color: color(t, i) },
          areaStyle: isArea ? { color: areaFill(color(t, i), stacked ? 0.55 : 0.35, stacked ? 0.2 : 0.02) } : undefined,
          emphasis: { focus: 'series' },
        })),
      };
    }

    case 'numericLine': {
      return {
        ...base,
        grid: grid(legend, { bottom: spec.options?.xLabel ? 22 : 6, top: (legend ? 36 : 14) + (spec.options?.yLabel ? 12 : 0) }),
        xAxis: valueAxis(t, {
          scale: true,
          splitLine: { show: false },
          axisLine: { show: true, lineStyle: { color: t.grid } },
          name: spec.options?.xLabel,
          nameLocation: 'middle',
          nameGap: 26,
        }),
        yAxis: valueAxis(t, { scale: true, name: spec.options?.yLabel, nameTextStyle: { color: t.muted, fontSize: 11, align: 'left' } }),
        tooltip: {
          ...(base.tooltip as Obj),
          axisPointer: { type: 'line', snap: true, lineStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.25), type: 'dashed' } },
        },
        series: s.map((x, i) => ({
          type: 'line',
          name: x.name,
          data: (x.points ?? []).map((p) => [num(p[0]), num(p[1])]),
          smooth: 0.2,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 2, color: color(t, i) },
          itemStyle: { color: color(t, i) },
        })),
      };
    }

    case 'rangeLine': {
      const cats = categoriesFor(spec);
      const first = s[0];
      const lower = first?.lower ?? [];
      const upper = first?.upper ?? [];
      const c0 = color(t, 0);
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          formatter: (params: unknown) => {
            const list = (Array.isArray(params) ? params : [params]) as Obj[];
            const idx = num(list[0]?.dataIndex);
            const name = String(list[0]?.axisValueLabel ?? cats[idx] ?? '');
            return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(name)}</div>
<div>${escapeHtml(first?.name ?? '')}: <b>${fmt(first?.values?.[idx])}</b></div>
<div style="opacity:.75">${escapeHtml(spec.options?.kpiLabel ?? '')}${spec.options?.kpiLabel ? ' ' : ''}${fmt(lower[idx])} – ${fmt(upper[idx])}</div>`;
          },
        },
        grid: grid(false),
        xAxis: categoryAxis(t, cats, { boundaryGap: false }),
        yAxis: valueAxis(t, { scale: true }),
        series: [
          {
            type: 'line',
            name: 'lower',
            data: lower,
            stack: 'band',
            symbol: 'none',
            lineStyle: { opacity: 0 },
            silent: true,
          },
          {
            type: 'line',
            name: 'band',
            data: upper.map((u, i) => num(u) - num(lower[i])),
            stack: 'band',
            symbol: 'none',
            lineStyle: { opacity: 0 },
            areaStyle: { color: withAlpha(c0, t.surface === 'dark' ? 0.28 : 0.16) },
            silent: true,
          },
          {
            type: 'line',
            name: first?.name ?? '',
            data: first?.values ?? [],
            smooth: 0.25,
            symbol: 'circle',
            symbolSize: 5,
            showSymbol: false,
            lineStyle: { width: 2.2, color: t.surface === 'dark' ? '#6d9bea' : c0 },
            itemStyle: { color: t.surface === 'dark' ? '#6d9bea' : c0 },
          },
        ],
      };
    }

    case 'pie':
    case 'donut':
    case 'polarRose': {
      const data = itemsToPie(items(spec));
      const donut = spec.chartType === 'donut';
      const rose = spec.chartType === 'polarRose';
      const total = data.reduce((a, d) => a + d.value, 0);
      return {
        ...base,
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            return `${escapeHtml(String(o.name))}<br/><b>${fmt(o.value)}</b> · ${num(o.percent).toFixed(1)}%`;
          },
        },
        legend: {
          ...(baseOption(t, unit, true).legend as Obj),
          show: spec.options?.showLegend ?? true,
          type: 'scroll',
          orient: 'vertical',
          left: undefined,
          right: 4,
          top: 'middle',
          pageTextStyle: { color: t.muted },
        },
        graphic: donut
          ? [
              {
                type: 'group',
                left: '33%',
                top: 'middle',
                children: [
                  {
                    type: 'text',
                    style: { text: spec.options?.kpi ?? fmt(total), x: 0, y: -10, fill: t.ink, fontSize: 22, fontWeight: 600, textAlign: 'center', textVerticalAlign: 'middle' } as Obj,
                  },
                  {
                    type: 'text',
                    style: { text: spec.options?.kpiLabel ?? '', x: 0, y: 14, fill: t.muted, fontSize: 11, textAlign: 'center', textVerticalAlign: 'middle' } as Obj,
                  },
                ],
              },
            ]
          : undefined,
        series: [
          {
            type: 'pie',
            center: ['33%', '52%'],
            radius: donut ? ['52%', '78%'] : rose ? ['14%', '84%'] : ['0%', '78%'],
            roseType: rose ? 'area' : undefined,
            data,
            padAngle: donut ? 1.6 : 0.8,
            itemStyle: { borderRadius: donut || rose ? 5 : 3, borderColor: t.bg, borderWidth: rose ? 2 : 1 },
            label: { show: !donut && !rose, color: t.muted, fontSize: 11, formatter: '{d}%' },
            labelLine: { show: !donut && !rose, lineStyle: { color: t.grid.replace(/0\.0\d\)/, '0.3)') } },
            emphasis: { scale: true, scaleSize: 5 },
          },
        ],
      };
    }

    case 'scatter':
    case 'multiScatter':
    case 'bubble': {
      const bubble = spec.chartType === 'bubble';
      const sizes = s.flatMap((x) => (x.points ?? []).map((p) => num(p[2])));
      const maxSize = Math.max(1, ...sizes);
      return {
        ...base,
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            const v = (o.value as number[]) ?? [];
            const label = (o.data as Obj | undefined)?.label;
            return `<div style="font-weight:600;margin-bottom:2px">${escapeHtml(String(label ?? o.seriesName))}</div>
${escapeHtml(spec.options?.xLabel ?? 'x')}: <b>${formatValue(v[0])}</b><br/>${escapeHtml(spec.options?.yLabel ?? 'y')}: <b>${fmt(v[1])}</b>${bubble ? `<br/>size: <b>${formatValue(v[2])}</b>` : ''}`;
          },
        },
        grid: grid(legend, { bottom: spec.options?.xLabel ? 24 : 6, top: (legend ? 36 : 14) + (spec.options?.yLabel ? 10 : 0) }),
        xAxis: valueAxis(t, {
          scale: true,
          splitLine: { lineStyle: { color: t.grid, type: 'dashed' } },
          name: spec.options?.xLabel,
          nameLocation: 'middle',
          nameGap: 26,
        }),
        yAxis: valueAxis(t, { scale: true, name: spec.options?.yLabel, nameTextStyle: { color: t.muted, fontSize: 11, align: 'left' } }),
        series: s.map((x, i) => ({
          type: 'scatter',
          name: x.name,
          data: (x.points ?? []).map((p) => ({ value: p })),
          symbolSize: bubble ? (v: number[]) => 8 + 34 * Math.sqrt(num(v[2]) / maxSize) : 9,
          itemStyle: {
            color: withAlpha(color(t, i), bubble ? 0.62 : 0.85),
            borderColor: color(t, i),
            borderWidth: bubble ? 1 : 0,
          },
          emphasis: { focus: 'series', scale: 1.3 },
        })),
      };
    }

    case 'histogram': {
      const samples = spec.data.samples ?? spec.data.groups?.[0]?.samples ?? [];
      const bins = histogramBins(samples);
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          axisPointer: { type: 'shadow', shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) } },
          formatter: (params: unknown) => {
            const o = (Array.isArray(params) ? params[0] : params) as Obj;
            const b = bins[num(o.dataIndex)];
            return b ? `${formatValue(b.from, unit)} – ${formatValue(b.to, unit)}<br/><b>${b.count}</b>` : '';
          },
        },
        grid: grid(false, { bottom: spec.options?.xLabel ? 22 : 6 }),
        xAxis: categoryAxis(t, bins.map((b) => formatValue(b.from)), {
          name: spec.options?.xLabel,
          nameLocation: 'middle',
          nameGap: 28,
          nameTextStyle: { color: t.muted, fontSize: 11 },
        }),
        yAxis: valueAxis(t, { minInterval: 1 }),
        series: [
          {
            type: 'bar',
            name: spec.data.groups?.[0]?.name ?? 'count',
            data: bins.map((b) => b.count),
            barCategoryGap: '4%',
            itemStyle: { color: barFill(color(t, 0)), borderRadius: [3, 3, 0, 0] },
          },
        ],
      };
    }

    case 'boxplot': {
      const groups = spec.data.groups ?? [];
      const stats = groups.map((g) => fiveNumber(g.samples ?? []));
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            if (o.seriesType === 'scatter') {
              return `${escapeHtml(String(o.name))} · outlier<br/><b>${fmt((o.value as number[])[1])}</b>`;
            }
            const st = stats[num(o.dataIndex)];
            if (!st) return '';
            return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(String(o.name))}</div>
max ${fmt(st.max)}<br/>Q3 ${fmt(st.q3)}<br/><b>median ${fmt(st.median)}</b><br/>Q1 ${fmt(st.q1)}<br/>min ${fmt(st.min)}`;
          },
        },
        grid: grid(false),
        xAxis: categoryAxis(t, groups.map((g) => g.name)),
        yAxis: valueAxis(t, { scale: true }),
        series: [
          {
            type: 'boxplot',
            name: 'box',
            data: stats.map((st, i) => ({
              value: [st.min, st.q1, st.median, st.q3, st.max],
              itemStyle: { color: withAlpha(color(t, i), 0.28), borderColor: color(t, i), borderWidth: 1.5 },
            })),
            boxWidth: [12, 38],
          },
          {
            type: 'scatter',
            name: 'outliers',
            data: stats.flatMap((st, i) => st.outliers.map((v) => ({ value: [i, v], name: groups[i]?.name }))),
            symbolSize: 6,
            itemStyle: { color: 'transparent', borderColor: t.muted, borderWidth: 1.2 },
          },
        ],
      };
    }

    case 'violin': {
      const groups = spec.data.groups ?? [];
      const all = groups.flatMap((g) => g.samples ?? []).filter(isNum);
      const lo = Math.min(...all);
      const hi = Math.max(...all);
      const pad = (hi - lo) * 0.08 || 1;
      const [yMin, yMax] = niceBounds(lo - pad, hi + pad);
      const curves = groups.map((g) => trimCurve(kde(g.samples ?? [], yMin, yMax, 64)));
      const maxD = Math.max(1e-9, ...curves.flatMap((c) => c.map((p) => p[1])));
      const stats = groups.map((g) => fiveNumber(g.samples ?? []));
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            const i = num((o.value as number[])?.[0]);
            const st = stats[i];
            const g = groups[i];
            if (!st || !g) return '';
            return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(g.name)}</div>
n = ${g.samples.length}<br/><b>median ${fmt(st.median)}</b><br/>IQR ${fmt(st.q1)} – ${fmt(st.q3)}`;
          },
        },
        grid: grid(false),
        xAxis: categoryAxis(t, groups.map((g) => g.name)),
        yAxis: valueAxis(t, { min: yMin, max: yMax, axisLabel: { color: t.axis, fontSize: 11, formatter: (v: number) => formatValue(round(v)) } }),
        series: [
          {
            type: 'custom',
            name: 'violin',
            data: groups.map((_, i) => [i]),
            renderItem: (params: Obj, api: Obj) => {
              const i = num((api.value as (d: number) => number)(0));
              const curve = curves[i] ?? [];
              const coord = api.coord as (v: number[]) => number[];
              const size = api.size as (v: number[]) => number[];
              const half = size([1, 0])[0] * 0.38;
              const cx = coord([i, lo])[0];
              const left: number[][] = [];
              const right: number[][] = [];
              for (const [y, d] of curve) {
                const py = coord([i, y])[1];
                const w = (d / maxD) * half;
                left.push([cx - w, py]);
                right.unshift([cx + w, py]);
              }
              const st = stats[i];
              const c = color(t, i);
              return {
                type: 'group',
                children: [
                  {
                    type: 'polygon',
                    shape: { points: [...left, ...right], smooth: 0.3 },
                    style: { fill: withAlpha(c, 0.35), stroke: c, lineWidth: 1.4 },
                  },
                  {
                    type: 'rect',
                    shape: {
                      x: cx - 3,
                      y: coord([i, st.q3])[1],
                      width: 6,
                      height: Math.max(1, coord([i, st.q1])[1] - coord([i, st.q3])[1]),
                      r: 3,
                    },
                    style: { fill: t.surface === 'dark' ? '#d4d4d8' : '#3f3f46' },
                  },
                  {
                    type: 'circle',
                    shape: { cx, cy: coord([i, st.median])[1], r: 3.2 },
                    style: { fill: t.bg, stroke: t.ink, lineWidth: 1 },
                  },
                ],
              };
            },
          },
        ],
      };
    }

    case 'density': {
      const groups = spec.data.groups ?? [];
      const all = groups.flatMap((g) => g.samples ?? []).filter(isNum);
      const lo = Math.min(...all);
      const hi = Math.max(...all);
      const pad = (hi - lo) * 0.15 || 1;
      const [xMin, xMax] = niceBounds(lo - pad, hi + pad);
      const lg = spec.options?.showLegend ?? groups.length > 1;
      return {
        ...base,
        legend: baseOption(t, unit, lg).legend,
        tooltip: {
          ...(base.tooltip as Obj),
          valueFormatter: (v: unknown) => num(v).toFixed(4),
          axisPointer: { type: 'line', lineStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.25), type: 'dashed' }, label: { show: false } },
        },
        grid: grid(lg, { bottom: spec.options?.xLabel ? 22 : 6 }),
        xAxis: valueAxis(t, {
          min: xMin,
          max: xMax,
          splitLine: { show: false },
          axisLine: { show: true, lineStyle: { color: t.grid } },
          axisLabel: { color: t.axis, fontSize: 11, formatter: (v: number) => formatValue(round(v), unit), hideOverlap: true },
          name: spec.options?.xLabel,
          nameLocation: 'middle',
          nameGap: 26,
        }),
        yAxis: valueAxis(t, { axisLabel: { show: false } }),
        series: groups.map((g, i) => ({
          type: 'line',
          name: g.name,
          data: kde(g.samples ?? [], xMin, xMax, 72).map(([x, y]) => [round(x), round(y)]),
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 2, color: color(t, i) },
          itemStyle: { color: color(t, i) },
          areaStyle: { color: areaFill(color(t, i), 0.3, 0.04) },
          markLine: {
            silent: true,
            symbol: 'none',
            label: { show: false },
            lineStyle: { color: color(t, i), type: 'dashed', width: 1 },
            data: [{ xAxis: round(fiveNumber(g.samples ?? []).median) }],
          },
        })),
      };
    }

    case 'heatmap': {
      const xs = spec.data.xLabels ?? [];
      const ys = spec.data.yLabels ?? [];
      const matrix = spec.data.matrix ?? [];
      const cells: number[][] = [];
      matrix.forEach((row, yi) => row.forEach((v, xi) => cells.push([xi, yi, num(v)])));
      const values = cells.map((c) => c[2]);
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const v = (p as Obj).value as number[];
            return `${escapeHtml(ys[v[1]] ?? '')} · ${escapeHtml(xs[v[0]] ?? '')}<br/><b>${fmt(v[2])}</b>`;
          },
        },
        grid: grid(false, { top: 30 }),
        xAxis: categoryAxis(t, xs, { axisLine: { show: false }, splitArea: { show: false } }),
        yAxis: categoryAxis(t, ys, { axisLine: { show: false } }),
        visualMap: {
          min: Math.min(...values, 0),
          max: Math.max(...values, 1),
          calculable: false,
          orient: 'horizontal',
          right: 0,
          top: 0,
          itemHeight: 120,
          itemWidth: 10,
          textStyle: { color: t.muted, fontSize: 11 },
          inRange: { color: t.sequential },
        },
        series: [
          {
            type: 'heatmap',
            data: cells,
            itemStyle: { borderColor: t.bg, borderWidth: 2, borderRadius: 3 },
            label: { show: xs.length <= 8, color: t.ink, fontSize: 10, formatter: (p: Obj) => formatValue((p.value as number[])[2]) },
            emphasis: { itemStyle: { borderColor: t.ink, borderWidth: 1 } },
          },
        ],
      };
    }

    case 'radar': {
      const indicators = spec.data.indicators ?? [];
      const lg = spec.options?.showLegend ?? s.length > 1;
      const maxAll = Math.max(1, ...s.flatMap((x) => x.values ?? []));
      return {
        ...base,
        legend: baseOption(t, unit, lg).legend,
        tooltip: { ...(base.tooltip as Obj), ...itemTooltip(t) },
        radar: {
          center: ['50%', lg ? '57%' : '52%'],
          radius: '66%',
          indicator: indicators.map((d) => ({ name: d.name, max: d.max ?? maxAll })),
          axisName: { color: t.muted, fontSize: 11 },
          splitNumber: 4,
          splitLine: { lineStyle: { color: t.grid.replace(/0\.0\d\)/, '0.14)') } },
          splitArea: { show: false },
          axisLine: { lineStyle: { color: t.grid.replace(/0\.0\d\)/, '0.14)') } },
        },
        series: [
          {
            type: 'radar',
            data: s.map((x, i) => ({
              name: x.name,
              value: x.values ?? [],
              symbolSize: 5,
              lineStyle: { width: 2, color: color(t, i) },
              itemStyle: { color: color(t, i) },
              areaStyle: { color: withAlpha(color(t, i), 0.22) },
            })),
          },
        ],
      };
    }

    case 'treemap': {
      return {
        ...base,
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            const path = ((o.treePathInfo as Obj[]) ?? []).slice(1).map((n) => String(n.name)).join(' / ');
            return `${escapeHtml(path || String(o.name))}<br/><b>${fmt(o.value)}</b>`;
          },
        },
        series: [
          {
            type: 'treemap',
            data: itemsToTree(items(spec)),
            top: 4,
            left: 0,
            right: 0,
            bottom: 4,
            roam: false,
            nodeClick: false,
            breadcrumb: { show: false },
            label: { show: true, color: '#ffffff', fontSize: 11, overflow: 'truncate', formatter: '{b}' },
            upperLabel: { show: true, height: 20, color: '#ffffff', fontSize: 11, fontWeight: 600 },
            itemStyle: { borderColor: t.bg, borderWidth: 2, gapWidth: 2, borderRadius: 4 },
            levels: [
              { itemStyle: { borderWidth: 0, gapWidth: 4 }, upperLabel: { show: false } },
              { colorSaturation: [0.35, 0.6], itemStyle: { borderColorSaturation: 0.5, gapWidth: 2, borderWidth: 2 } },
              { colorSaturation: [0.3, 0.55], itemStyle: { gapWidth: 1, borderWidth: 1 } },
            ],
          },
        ],
      };
    }

    case 'sunburst': {
      return {
        ...base,
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            const path = ((o.treePathInfo as Obj[]) ?? []).slice(1).map((n) => String(n.name)).join(' / ');
            return `${escapeHtml(path || String(o.name))}<br/><b>${fmt(o.value)}</b>`;
          },
        },
        series: [
          {
            type: 'sunburst',
            data: itemsToTree(items(spec)),
            radius: ['12%', '84%'],
            center: ['50%', '50%'],
            sort: undefined,
            nodeClick: 'rootToNode',
            itemStyle: { borderColor: t.bg, borderWidth: 2, borderRadius: 4 },
            label: { color: '#ffffff', fontSize: 10, minAngle: 12, rotate: 'radial' },
            levels: [
              {},
              { r0: '12%', r: '42%', label: { rotate: 'tangential', fontSize: 11 } },
              { r0: '42%', r: '66%', itemStyle: { opacity: 0.88 } },
              { r0: '66%', r: '84%', itemStyle: { opacity: 0.72 }, label: { fontSize: 9, minAngle: 8 } },
            ],
          },
        ],
      };
    }

    case 'waterfall': {
      const cats = categoriesFor(spec);
      const deltas = s[0]?.values ?? [];
      const hasTotal = cats.length === deltas.length + 1;
      const bases: number[] = [];
      const ups: Array<number | string> = [];
      const downs: Array<number | string> = [];
      const totals: Array<number | string> = [];
      let running = 0;
      deltas.forEach((d, i) => {
        const v = num(d);
        if (i === 0) {
          bases.push(0);
          totals.push(v);
          ups.push('-');
          downs.push('-');
        } else if (v >= 0) {
          bases.push(running);
          ups.push(v);
          downs.push('-');
          totals.push('-');
        } else {
          bases.push(running + v);
          downs.push(-v);
          ups.push('-');
          totals.push('-');
        }
        running += v;
      });
      if (hasTotal) {
        bases.push(0);
        totals.push(running);
        ups.push('-');
        downs.push('-');
      }
      const signed = [...deltas.map(num), ...(hasTotal ? [running] : [])];
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          axisPointer: { type: 'shadow', shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) } },
          formatter: (params: unknown) => {
            const o = (Array.isArray(params) ? params[0] : params) as Obj;
            const i = num(o.dataIndex);
            const v = signed[i];
            const isTotal = i === 0 || (hasTotal && i === cats.length - 1);
            return `${escapeHtml(cats[i] ?? '')}<br/><b>${isTotal ? '' : v >= 0 ? '+' : '−'}${fmt(Math.abs(v))}</b>`;
          },
        },
        grid: grid(false),
        xAxis: categoryAxis(t, cats),
        yAxis: valueAxis(t),
        series: [
          { type: 'bar', stack: 'wf', data: bases, itemStyle: { color: 'transparent' }, emphasis: { disabled: true }, silent: true, barMaxWidth: 34 },
          { type: 'bar', stack: 'wf', name: 'total', data: totals, itemStyle: { color: color(t, 0), borderRadius: 3 }, barMaxWidth: 34, label: { show: true, position: 'top', color: t.muted, fontSize: 10, formatter: (p: Obj) => fmt(p.value) } },
          { type: 'bar', stack: 'wf', name: 'increase', data: ups, itemStyle: { color: t.positive, borderRadius: 3 }, barMaxWidth: 34, label: { show: true, position: 'top', color: t.muted, fontSize: 10, formatter: (p: Obj) => `+${fmt(p.value)}` } },
          { type: 'bar', stack: 'wf', name: 'decrease', data: downs, itemStyle: { color: t.negative, borderRadius: 3 }, barMaxWidth: 34, label: { show: true, position: 'bottom', color: t.muted, fontSize: 10, formatter: (p: Obj) => `−${fmt(p.value)}` } },
        ],
      };
    }

    case 'combo': {
      const cats = categoriesFor(spec);
      const rightUnit = s.find((x) => x.axis === 'right')?.unit;
      const leftUnit = s.find((x) => x.axis !== 'right')?.unit ?? unit;
      return {
        ...base,
        tooltip: {
          ...(base.tooltip as Obj),
          valueFormatter: undefined,
          formatter: (params: unknown) => {
            const list = (Array.isArray(params) ? params : [params]) as Obj[];
            const head = `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(String(list[0]?.axisValueLabel ?? ''))}</div>`;
            return (
              head +
              list
                .map((p) => {
                  const ser = s[num(p.seriesIndex)];
                  return `${p.marker as string}${escapeHtml(String(p.seriesName))}: <b>${formatValue(p.value, ser?.unit ?? unit)}</b>`;
                })
                .join('<br/>')
            );
          },
        },
        grid: grid(legend),
        xAxis: categoryAxis(t, cats),
        yAxis: [
          valueAxis(t, { axisLabel: { color: t.axis, fontSize: 11, formatter: (v: number) => formatValue(v, leftUnit) } }),
          valueAxis(t, { splitLine: { show: false }, axisLabel: { color: t.axis, fontSize: 11, formatter: (v: number) => formatValue(v, rightUnit) } }),
        ] as never,
        series: s.map((x, i) =>
          x.type === 'line'
            ? {
                type: 'line',
                name: x.name,
                yAxisIndex: x.axis === 'right' ? 1 : 0,
                data: x.values ?? [],
                smooth: 0.25,
                symbol: 'circle',
                symbolSize: 6,
                lineStyle: { width: 2.2, color: color(t, i) },
                itemStyle: { color: color(t, i) },
              }
            : {
                type: 'bar',
                name: x.name,
                yAxisIndex: x.axis === 'right' ? 1 : 0,
                data: x.values ?? [],
                barMaxWidth: 26,
                itemStyle: { color: barFill(color(t, i)), borderRadius: [4, 4, 0, 0] },
              },
        ),
      };
    }

    case 'gauge': {
      const value = num(spec.data.value);
      const max = num(spec.data.max) || 100;
      return {
        ...base,
        tooltip: { show: false },
        series: [
          {
            type: 'gauge',
            min: 0,
            max,
            startAngle: 210,
            endAngle: -30,
            radius: '92%',
            center: ['50%', '60%'],
            progress: { show: true, width: 14, roundCap: true, itemStyle: { color: color(t, 0) } },
            axisLine: { roundCap: true, lineStyle: { width: 14, color: [[1, withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.08)]] } },
            pointer: { show: false },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: { show: false },
            anchor: { show: false },
            title: { show: true, offsetCenter: [0, '30%'], color: t.muted, fontSize: 12 },
            detail: {
              valueAnimation: true,
              offsetCenter: [0, '-2%'],
              fontSize: 30,
              fontWeight: 600,
              color: t.ink,
              formatter: (v: number) => formatValue(Math.round(v * 10) / 10, unit),
            },
            data: [{ value, name: spec.options?.kpiLabel ?? '' }],
          },
        ],
      };
    }

    case 'sparkline': {
      const metrics = (spec.data.metrics ?? []).slice(0, 4);
      const cols = 2;
      const rows = Math.max(1, Math.ceil(metrics.length / cols));
      const cellW = 100 / cols;
      const cellH = 100 / rows;
      const graphics: Obj[] = [];
      const grids: Obj[] = [];
      const xAxes: Obj[] = [];
      const yAxes: Obj[] = [];
      const series: Obj[] = [];
      metrics.forEach((m, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const left = col * cellW;
        const top = row * cellH;
        const c = color(t, i);
        const positive = !m.delta?.trim().startsWith('-') && !m.delta?.trim().startsWith('−');
        graphics.push(
          {
            type: 'rect',
            left: `${left + (col === 0 ? 0 : 1)}%`,
            top: `${top + (row === 0 ? 0 : 2)}%`,
            shape: { width: 0, height: 0 },
            silent: true,
            style: { fill: 'transparent' },
          },
          {
            type: 'text',
            left: `${left + (col === 0 ? 0 : 2)}%`,
            top: `${top + (row === 0 ? 1 : 4)}%`,
            style: { text: m.label, fill: t.muted, fontSize: 11 },
          },
          {
            type: 'text',
            left: `${left + (col === 0 ? 0 : 2)}%`,
            top: `${top + (row === 0 ? 10 : 13)}%`,
            style: {
              text: typeof m.value === 'string' ? m.value : formatValue(m.value, m.unit),
              fill: t.ink,
              fontSize: 20,
              fontWeight: 600,
            },
          },
        );
        if (m.delta) {
          graphics.push({
            type: 'text',
            right: `${100 - (left + cellW) + 2}%`,
            top: `${top + (row === 0 ? 12 : 15)}%`,
            style: { text: m.delta, fill: positive ? t.positive : t.negative, fontSize: 11, fontWeight: 600 },
          });
        }
        grids.push({
          left: `${left + (col === 0 ? 0 : 2)}%`,
          width: `${cellW - 4}%`,
          top: `${top + (row === 0 ? 27 : 30)}%`,
          height: `${cellH - 32}%`,
        });
        xAxes.push({ type: 'category', gridIndex: i, show: false, boundaryGap: false, data: (m.trend ?? []).map((_, k) => k + 1) });
        yAxes.push({ type: 'value', gridIndex: i, show: false, scale: true });
        series.push({
          type: 'line',
          name: m.label,
          xAxisIndex: i,
          yAxisIndex: i,
          data: m.trend ?? [],
          smooth: 0.3,
          symbol: 'none',
          lineStyle: { width: 1.8, color: c },
          areaStyle: { color: areaFill(c, 0.28, 0) },
        });
      });
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          axisPointer: { type: 'line', lineStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.25), type: 'dashed' } },
          formatter: (params: unknown) => {
            const o = (Array.isArray(params) ? params[0] : params) as Obj;
            const m = metrics[num(o.seriesIndex)];
            return `${escapeHtml(String(o.seriesName))}<br/><b>${formatValue(o.value, m?.unit)}</b>`;
          },
        },
        graphic: graphics,
        grid: grids,
        xAxis: xAxes,
        yAxis: yAxes,
        series: series,
      };
    }

    case 'bullet': {
      const list = items(spec);
      const levels = Math.max(0, ...list.map((it) => it.ranges?.length ?? 0));
      const names = list.map((it) => it.name);
      const shade = (k: number) =>
        withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.05 + (0.11 * (levels - 1 - k)) / Math.max(1, levels - 1));
      const rangeSeries = Array.from({ length: levels }, (_, k) => ({
        type: 'bar',
        name: `range-${k}`,
        data: list.map((it) => it.ranges?.[it.ranges.length - 1 - k] ?? 0),
        barWidth: '62%',
        barGap: '-100%',
        silent: true,
        itemStyle: { color: shade(levels - 1 - k), borderRadius: 2 },
        z: 1 + k,
        tooltip: { show: false },
      }));
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          trigger: 'axis',
          axisPointer: { type: 'none' },
          formatter: (params: unknown) => {
            const list2 = (Array.isArray(params) ? params : [params]) as Obj[];
            const it = list[num(list2[0]?.dataIndex)];
            if (!it) return '';
            return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(it.name)}</div>actual <b>${fmt(it.value)}</b><br/>target <b>${fmt(it.target)}</b>`;
          },
        },
        grid: grid(false, { right: 18 }),
        yAxis: [
          categoryAxis(t, names, { axisLine: { show: false }, inverse: true }),
          categoryAxis(t, names, { show: false, inverse: true }),
        ],
        xAxis: valueAxis(t, { splitLine: { lineStyle: { color: t.grid, type: 'dashed' } } }),
        series: [
          ...rangeSeries,
          {
            type: 'bar',
            name: 'actual',
            data: list.map((it) => num(it.value)),
            yAxisIndex: 1,
            barWidth: '22%',
            z: 20,
            itemStyle: { color: color(t, 0), borderRadius: 2 },
          },
          {
            type: 'scatter',
            name: 'target',
            data: list.map((it, i) => [num(it.target), i]),
            yAxisIndex: 1,
            symbol: 'rect',
            symbolSize: [3, 22],
            z: 30,
            itemStyle: { color: t.ink },
          },
        ],
      };
    }

    case 'candlestick': {
      const cats = categoriesFor(spec);
      const ohlc = spec.data.ohlc ?? [];
      const closes = ohlc.map((r) => num(r[1]));
      const ma = closes.map((_, i) => {
        if (i < 4) return '-';
        const w = closes.slice(i - 4, i + 1);
        return round(w.reduce((a, b) => a + b, 0) / 5);
      });
      const up = t.surface === 'dark' ? '#3fb07a' : '#16a34a';
      const down = t.surface === 'dark' ? '#e0614a' : '#dc2626';
      return {
        ...base,
        legend: { ...(baseOption(t, unit, true).legend as Obj), data: ['OHLC', 'MA5'] },
        tooltip: {
          ...(base.tooltip as Obj),
          valueFormatter: undefined,
          axisPointer: { type: 'cross', label: { backgroundColor: t.tooltipBg, color: t.ink, borderColor: t.tooltipBorder, borderWidth: 1 } },
          formatter: (params: unknown) => {
            const list = (Array.isArray(params) ? params : [params]) as Obj[];
            const i = num(list[0]?.dataIndex);
            const r = ohlc[i] ?? [];
            return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(cats[i] ?? '')}</div>open ${fmt(r[0])}<br/>close <b>${fmt(r[1])}</b><br/>low ${fmt(r[2])}<br/>high ${fmt(r[3])}${ma[i] !== '-' ? `<br/>MA5 ${fmt(ma[i])}` : ''}`;
          },
        },
        grid: grid(true, { bottom: 46 }),
        xAxis: categoryAxis(t, cats, { boundaryGap: true }),
        yAxis: valueAxis(t, { scale: true }),
        dataZoom: [
          { type: 'inside', start: 0, end: 100 },
          {
            type: 'slider',
            height: 16,
            bottom: 4,
            borderColor: 'transparent',
            backgroundColor: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04),
            fillerColor: withAlpha(color(t, 0), 0.18),
            handleStyle: { color: t.bg, borderColor: t.axis },
            moveHandleSize: 0,
            textStyle: { color: t.muted, fontSize: 10 },
            dataBackground: { lineStyle: { color: t.axis, opacity: 0.4 }, areaStyle: { color: withAlpha(color(t, 0), 0.1) } },
          },
        ],
        series: [
          {
            type: 'candlestick',
            name: 'OHLC',
            data: ohlc.map((r) => [num(r[0]), num(r[1]), num(r[2]), num(r[3])]),
            itemStyle: { color: up, color0: down, borderColor: up, borderColor0: down },
            barMaxWidth: 14,
          },
          {
            type: 'line',
            name: 'MA5',
            data: ma,
            smooth: true,
            symbol: 'none',
            lineStyle: { width: 1.4, color: color(t, 3) },
            itemStyle: { color: color(t, 3) },
          },
        ],
      };
    }

    case 'funnel': {
      const data = itemsToPie(items(spec)).sort((a, b) => b.value - a.value);
      const top = data[0]?.value || 1;
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            return `${escapeHtml(String(o.name))}<br/><b>${fmt(o.value)}</b> · ${((num(o.value) / top) * 100).toFixed(1)}%`;
          },
        },
        series: [
          {
            type: 'funnel',
            left: '4%',
            right: '4%',
            top: 6,
            bottom: 6,
            minSize: '18%',
            maxSize: '100%',
            sort: 'descending',
            gap: 3,
            data,
            label: {
              show: true,
              position: 'inside',
              color: '#ffffff',
              fontSize: 11,
              formatter: (p: Obj) => `${String(p.name)}  ${((num(p.value) / top) * 100).toFixed(0)}%`,
            },
            itemStyle: { borderColor: t.bg, borderWidth: 0, borderRadius: 4 },
            emphasis: { label: { fontWeight: 600 } },
          },
        ],
      };
    }

    case 'sankey': {
      const nodes = spec.data.nodes ?? [];
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            const d = o.data as Obj;
            if (o.dataType === 'edge') return `${escapeHtml(String(d.source))} → ${escapeHtml(String(d.target))}<br/><b>${fmt(d.value)}</b>`;
            return `${escapeHtml(String(o.name))}<br/><b>${fmt(o.value)}</b>`;
          },
        },
        series: [
          {
            type: 'sankey',
            left: 4,
            right: 96,
            top: 6,
            bottom: 6,
            nodeWidth: 10,
            nodeGap: 12,
            nodeAlign: 'justify',
            layoutIterations: 64,
            emphasis: { focus: 'adjacency' },
            data: nodes.map((n, i) => ({ name: n, itemStyle: { color: color(t, i), borderWidth: 0 } })),
            links: (spec.data.links ?? []).filter((l) => nodes.includes(l.source) && nodes.includes(l.target)),
            lineStyle: { color: 'gradient', opacity: t.surface === 'dark' ? 0.32 : 0.24, curveness: 0.5 },
            label: { color: t.ink, fontSize: 11 },
          },
        ],
      };
    }

    case 'calendar': {
      const days = (spec.data.days ?? []).filter((d) => Array.isArray(d) && typeof d[0] === 'string');
      const dates = days.map((d) => d[0]).sort();
      const values = days.map((d) => num(d[1]));
      const range = dates.length > 0 ? [dates[0], dates[dates.length - 1]] : ['2026-01-01', '2026-03-31'];
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const v = (p as Obj).value as [string, number];
            return `${escapeHtml(v[0])}<br/><b>${fmt(v[1])}</b>`;
          },
        },
        visualMap: {
          min: Math.min(...values, 0),
          max: Math.max(...values, 1),
          show: true,
          orient: 'horizontal',
          right: 0,
          bottom: 0,
          itemWidth: 10,
          itemHeight: 110,
          calculable: false,
          textStyle: { color: t.muted, fontSize: 10 },
          inRange: { color: t.sequential },
        },
        calendar: {
          range,
          top: 26,
          left: 34,
          right: 8,
          bottom: 42,
          cellSize: ['auto', 'auto'],
          splitLine: { show: false },
          itemStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.03), borderColor: t.bg, borderWidth: 3 },
          yearLabel: { show: false },
          dayLabel: { color: t.muted, fontSize: 10, firstDay: 1, nameMap: state.locale === 'zh' ? 'ZH' : 'EN' },
          monthLabel: { color: t.muted, fontSize: 11, nameMap: state.locale === 'zh' ? 'ZH' : 'EN' },
        },
        series: [{ type: 'heatmap', coordinateSystem: 'calendar', data: days }],
      };
    }

    case 'parallel': {
      const dims = spec.data.indicators ?? [];
      const rows = spec.data.rows ?? [];
      return {
        ...base,
        legend: { ...(baseOption(t, unit, true).legend as Obj), show: spec.options?.showLegend ?? rows.length <= 8 },
        tooltip: { ...(base.tooltip as Obj), ...itemTooltip(t), formatter: (p: unknown) => `<b>${escapeHtml(String((p as Obj).seriesName))}</b><br/>${((p as Obj).value as number[]).map((v, i) => `${escapeHtml(dims[i]?.name ?? '')}: ${formatValue(v)}`).join('<br/>')}` },
        parallel: { left: 44, right: 48, top: rows.length <= 8 ? 56 : 28, bottom: 18, parallelAxisDefault: { nameTextStyle: { color: t.muted, fontSize: 11 }, axisLine: { lineStyle: { color: t.axis } }, axisLabel: { color: t.axis, fontSize: 10 }, axisTick: { show: false }, splitLine: { show: false } } },
        parallelAxis: dims.map((d, i) => ({ dim: i, name: d.name, max: d.max, nameGap: 12 })),
        series: rows.map((r, i) => ({
          type: 'parallel',
          name: r.name,
          data: [r.values],
          smooth: false,
          lineStyle: { width: 2.2, color: color(t, i), opacity: 0.85 },
          emphasis: { lineStyle: { width: 3.5, opacity: 1 } },
        })),
      };
    }

    case 'errorBar': {
      const cats = categoriesFor(spec);
      const lg = spec.options?.showLegend ?? s.length > 1;
      const n = s.length;
      const barSeries = s.map((x, i) => ({
        type: 'bar',
        name: x.name,
        data: x.values ?? [],
        barMaxWidth: n > 1 ? 20 : 30,
        barGap: '30%',
        itemStyle: { color: withAlpha(color(t, i), 0.85), borderRadius: [3, 3, 0, 0] },
      }));
      const errSeries = s.map((x, i) => ({
        type: 'custom',
        name: x.name,
        data: (x.values ?? []).map((v, j) => [j, num(v) - num(x.errors?.[j]), num(v) + num(x.errors?.[j])]),
        z: 10,
        tooltip: { show: false },
        renderItem: (params: Obj, api: Obj) => {
          const val = api.value as (d: number) => number;
          const coord = api.coord as (v: number[]) => number[];
          const size = api.size as (v: number[]) => number[];
          const j = val(0);
          const band = size([1, 0])[0];
          const gapFrac = 0.3;
          const barW = Math.min(n > 1 ? 20 : 30, (band * 0.8) / (n + (n - 1) * gapFrac));
          const groupW = n * barW + (n - 1) * barW * gapFrac;
          const x = coord([j, 0])[0] - groupW / 2 + barW / 2 + i * barW * (1 + gapFrac);
          const lo = coord([j, val(1)])[1];
          const hi = coord([j, val(2)])[1];
          const stroke = { stroke: t.ink, lineWidth: 1.3 };
          return {
            type: 'group',
            children: [
              { type: 'line', shape: { x1: x, y1: lo, x2: x, y2: hi }, style: stroke },
              { type: 'line', shape: { x1: x - 5, y1: lo, x2: x + 5, y2: lo }, style: stroke },
              { type: 'line', shape: { x1: x - 5, y1: hi, x2: x + 5, y2: hi }, style: stroke },
            ],
          };
        },
      }));
      return {
        ...base,
        legend: { ...(baseOption(t, unit, lg).legend as Obj), data: s.map((x) => x.name) },
        tooltip: {
          ...(base.tooltip as Obj),
          axisPointer: { type: 'shadow', shadowStyle: { color: withAlpha(t.surface === 'dark' ? '#ffffff' : '#000000', 0.04) } },
          formatter: (params: unknown) => {
            const list = ((Array.isArray(params) ? params : [params]) as Obj[]).filter((p) => p.seriesType === 'bar');
            const j = num(list[0]?.dataIndex);
            return (
              `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(cats[j] ?? '')}</div>` +
              list
                .map((p) => {
                  const ser = s[num(p.seriesIndex)];
                  return `${p.marker as string}${escapeHtml(String(p.seriesName))}: <b>${fmt(p.value)}</b> ± ${fmt(ser?.errors?.[j])}`;
                })
                .join('<br/>')
            );
          },
        },
        grid: grid(lg),
        xAxis: categoryAxis(t, cats),
        yAxis: valueAxis(t),
        series: [...barSeries, ...errSeries],
      };
    }

    case 'lollipop': {
      const list = items(spec)
        .map((it) => ({ name: it.name, value: num(it.value) }))
        .sort((a, b) => a.value - b.value);
      const c0 = color(t, 0);
      return {
        ...base,
        legend: { show: false },
        tooltip: { ...(base.tooltip as Obj), axisPointer: { type: 'none' } },
        grid: grid(false, { right: 48 }),
        yAxis: categoryAxis(t, list.map((d) => d.name), { axisLine: { show: false } }),
        xAxis: valueAxis(t, { scale: false }),
        series: [
          {
            type: 'bar',
            name: 'stem',
            data: list.map((d) => d.value),
            barWidth: 2,
            itemStyle: { color: withAlpha(c0, 0.55) },
            tooltip: { show: false },
            silent: true,
          },
          {
            type: 'scatter',
            name: spec.options?.kpiLabel ?? 'value',
            data: list.map((d) => d.value),
            symbolSize: 12,
            itemStyle: { color: c0, borderColor: t.bg, borderWidth: 2 },
            label: { show: true, position: 'right', color: t.muted, fontSize: 11, formatter: (p: Obj) => fmt(p.value) },
          },
        ],
      };
    }

    case 'slope': {
      const periods = (spec.data.periods ?? ['Before', 'After']).slice(0, 2);
      const list = items(spec);
      const values = list.flatMap((it) => [num(it.start), num(it.end)]);
      const span = Math.max(...values) - Math.min(...values) || 1;
      const [yMin, yMax] = niceBounds(Math.min(...values) - span * 0.04, Math.max(...values) + span * 0.04);
      const top = 26;
      const plotH = Math.max(60, (spec.options?.height ?? defaultHeight(spec)) - top - 6);
      const toPx = (v: number) => top + ((yMax - v) / (yMax - yMin || 1)) * plotH;
      // De-overlap labels per side: keep at least 14px between neighbours.
      const shifts = [0, 1].map((side) => {
        const order = list
          .map((it, i) => ({ i, y: toPx(num(side === 0 ? it.start : it.end)) }))
          .sort((a, b) => a.y - b.y);
        const placed = order.map((o) => o.y);
        for (let k = 1; k < placed.length; k++) placed[k] = Math.max(placed[k], placed[k - 1] + 14);
        for (let k = placed.length - 2; k >= 0; k--) placed[k] = Math.min(placed[k], placed[k + 1] - 14);
        const out: number[] = [];
        order.forEach((o, k) => (out[o.i] = Math.round(placed[k] - o.y)));
        return out;
      });
      return {
        ...base,
        legend: { show: false },
        tooltip: {
          ...(base.tooltip as Obj),
          ...itemTooltip(t),
          formatter: (p: unknown) => {
            const o = p as Obj;
            const it = list[num(o.seriesIndex)];
            if (!it) return '';
            const diff = num(it.end) - num(it.start);
            return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(it.name)}</div>${escapeHtml(periods[0] ?? '')} ${fmt(it.start)} → ${escapeHtml(periods[1] ?? '')} ${fmt(it.end)}<br/><b>${diff >= 0 ? '+' : '−'}${fmt(Math.abs(diff))}</b>`;
          },
        },
        grid: grid(false, { left: 120, right: 120, top: 26, bottom: 6 }),
        xAxis: categoryAxis(t, periods, {
          boundaryGap: false,
          position: 'top',
          axisLine: { show: false },
          axisLabel: { color: t.ink, fontSize: 12, fontWeight: 600, margin: 12 },
          splitLine: { show: true, lineStyle: { color: t.grid.replace(/0\.0\d\)/, '0.16)') } },
        }),
        yAxis: valueAxis(t, { min: yMin, max: yMax, show: false }),
        series: list.map((it, i) => {
          const c = color(t, i);
          return {
            type: 'line',
            name: it.name,
            data: [num(it.start), num(it.end)].map((v, k) => ({
              value: v,
              label: {
                position: k === 0 ? 'left' : 'right',
                offset: [0, shifts[k][i] ?? 0],
                formatter: k === 0 ? `${it.name}  ${fmt(v)}` : `${fmt(v)}  ${it.name}`,
              },
            })),
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: { width: 2.2, color: c },
            itemStyle: { color: c },
            emphasis: { focus: 'series', lineStyle: { width: 3.2 } },
            label: { show: true, fontSize: 11, color: t.ink, distance: 8 },
          };
        }),
      };
    }

    case 'dashboard': {
      const win = dashboardWindow(spec, state);
      const allNames = (spec.data.series ?? []).map((x) => x.name);
      return {
        ...base,
        legend: { show: false },
        grid: grid(false),
        xAxis: categoryAxis(t, win.categories, { boundaryGap: false }),
        yAxis: valueAxis(t),
        series: win.series.map((x) => {
          const i = Math.max(0, allNames.indexOf(x.name));
          const single = win.series.length === 1;
          return {
            type: 'line',
            name: x.name,
            data: x.values ?? [],
            smooth: 0.3,
            symbol: 'circle',
            symbolSize: 5,
            showSymbol: win.categories.length <= 14,
            lineStyle: { width: 2, color: color(t, i) },
            itemStyle: { color: color(t, i) },
            areaStyle: single ? { color: areaFill(color(t, i), 0.32, 0.02) } : undefined,
            universalTransition: true,
          };
        }),
      };
    }

    case 'simulator': {
      const { maxBatch } = simulatorLimits(spec);
      const batch = Math.max(1, Math.min(maxBatch, state.batch ?? 1));
      const pts = simulateConcurrency(spec, batch);
      const cur = Math.max(1, Math.min(pts.length, state.concurrency ?? 8));
      const cats = pts.map((p) => String(p.concurrency));
      const L = state.locale === 'zh' ? { tp: '吞吐', p50: 'P50 延迟', p95: 'P95 延迟', c: '并发数' } : { tp: 'Throughput', p50: 'P50', p95: 'P95', c: 'concurrency' };
      return {
        ...base,
        legend: { ...(baseOption(t, unit, true).legend as Obj), data: [L.tp, L.p50, L.p95] },
        tooltip: {
          ...(base.tooltip as Obj),
          valueFormatter: undefined,
          formatter: (params: unknown) => {
            const list = (Array.isArray(params) ? params : [params]) as Obj[];
            const p = pts[num(list[0]?.dataIndex)];
            if (!p) return '';
            return `<div style="font-weight:600;margin-bottom:4px">${L.c} ${p.concurrency}</div>${L.tp} <b>${formatValue(p.throughput, 'req/s')}</b><br/>${L.p50} <b>${formatValue(p.p50, 'ms')}</b><br/>${L.p95} <b>${formatValue(p.p95, 'ms')}</b>`;
          },
        },
        grid: grid(true, { bottom: 22 }),
        xAxis: categoryAxis(t, cats, {
          boundaryGap: false,
          name: spec.options?.xLabel ?? L.c,
          nameLocation: 'middle',
          nameGap: 24,
          nameTextStyle: { color: t.muted, fontSize: 11 },
        }),
        yAxis: [
          valueAxis(t, { axisLabel: { color: t.axis, fontSize: 11, formatter: (v: number) => formatValue(v, 'ms') } }),
          valueAxis(t, { splitLine: { show: false }, axisLabel: { color: t.axis, fontSize: 11, formatter: (v: number) => formatValue(v) } }),
        ] as never,
        series: [
          {
            type: 'line',
            name: L.tp,
            yAxisIndex: 1,
            data: pts.map((p) => p.throughput),
            smooth: 0.3,
            symbol: 'none',
            lineStyle: { width: 2, color: color(t, 1) },
            itemStyle: { color: color(t, 1) },
            areaStyle: { color: areaFill(color(t, 1), 0.18, 0) },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: t.ink, type: 'dashed', width: 1, opacity: 0.6 },
              label: { show: false },
              data: [{ xAxis: String(cur) }],
            },
          },
          {
            type: 'line',
            name: L.p50,
            data: pts.map((p) => p.p50),
            smooth: 0.3,
            symbol: 'none',
            lineStyle: { width: 2, color: color(t, 0) },
            itemStyle: { color: color(t, 0) },
          },
          {
            type: 'line',
            name: L.p95,
            data: pts.map((p) => p.p95),
            smooth: 0.3,
            symbol: 'none',
            lineStyle: { width: 2, color: color(t, 2), type: [6, 3] },
            itemStyle: { color: color(t, 2) },
          },
        ],
      };
    }

    default:
      return { ...base, series: [] };
  }
}

export function simulatorReadout(spec: InteractiveChartSpec, state: ChartState): KpiReadout[] {
  const { maxBatch } = simulatorLimits(spec);
  const batch = Math.max(1, Math.min(maxBatch, state.batch ?? 1));
  const pts = simulateConcurrency(spec, batch);
  const cur = pts[Math.max(0, Math.min(pts.length - 1, (state.concurrency ?? 8) - 1))];
  if (!cur) return [];
  return [
    { label: 'Throughput', value: formatValue(cur.throughput, 'req/s') },
    { label: 'P50', value: formatValue(cur.p50, 'ms') },
    { label: 'P95', value: formatValue(cur.p95, 'ms') },
  ];
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);
}
