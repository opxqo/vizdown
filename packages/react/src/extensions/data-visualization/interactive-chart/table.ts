import { binsFor, boxStats, formatValue, simulateConcurrency } from './compile-option.js';
import type { ChartItem, InteractiveChartSpec } from '@vizdown/spec';

export interface ChartTable {
  headers: string[];
  rows: string[][];
}

const f = (v: unknown) => (typeof v === 'number' ? formatValue(v) : String(v ?? ''));

function flatten(items: ChartItem[], prefix = ''): string[][] {
  return items.flatMap((it) => {
    const name = prefix ? `${prefix} / ${it.name}` : it.name;
    if (it.children && it.children.length > 0) return flatten(it.children, name);
    return [[name, f(it.value)]];
  });
}

/** Flattens semantic chart data into a plain table for the data preview tab. */
export function chartToTable(spec: InteractiveChartSpec): ChartTable {
  const d = spec.data ?? {};
  const series = d.series ?? [];
  switch (spec.chartType) {
    case 'numericLine':
    case 'scatter':
    case 'multiScatter':
    case 'bubble':
      return {
        headers: ['series', spec.options?.xLabel ?? 'x', spec.options?.yLabel ?? 'y', ...(spec.chartType === 'bubble' ? ['size'] : [])],
        rows: series.flatMap((s) => (s.points ?? []).map((p) => [s.name, ...p.map(f)])),
      };
    case 'histogram':
      return {
        headers: ['bin', 'count'],
        rows: binsFor(spec).map((b) => [`${f(b.from)} – ${f(b.to)}`, String(b.count)]),
      };
    case 'boxplot':
    case 'violin':
    case 'density':
      return {
        headers: ['group', 'n', 'min', 'Q1', 'median', 'Q3', 'max'],
        rows: (d.groups ?? []).map((g) => {
          const s = boxStats(g);
          return [g.name, String(g.samples?.length ?? '–'), f(s.min), f(s.q1), f(s.median), f(s.q3), f(s.max)];
        }),
      };
    case 'heatmap':
      return {
        headers: ['', ...(d.xLabels ?? [])],
        rows: (d.matrix ?? []).map((row, i) => [d.yLabels?.[i] ?? '', ...row.map(f)]),
      };
    case 'radar':
      return {
        headers: ['series', ...(d.indicators ?? []).map((x) => x.name)],
        rows: series.map((s) => [s.name, ...(s.values ?? []).map(f)]),
      };
    case 'parallel':
      return {
        headers: ['row', ...(d.indicators ?? []).map((x) => x.name)],
        rows: (d.rows ?? []).map((r) => [r.name, ...r.values.map(f)]),
      };
    case 'candlestick':
      return {
        headers: ['date', 'open', 'close', 'low', 'high'],
        rows: (d.ohlc ?? []).map((r, i) => [d.categories?.[i] ?? String(i + 1), ...r.map(f)]),
      };
    case 'sankey':
      return { headers: ['source', 'target', 'value'], rows: (d.links ?? []).map((l) => [l.source, l.target, f(l.value)]) };
    case 'calendar':
      return { headers: ['date', 'value'], rows: (d.days ?? []).map(([day, v]) => [day, f(v)]) };
    case 'sparkline':
      return {
        headers: ['metric', 'value', 'delta', 'trend'],
        rows: (d.metrics ?? []).map((m) => [m.label, typeof m.value === 'string' ? m.value : formatValue(m.value, m.unit), m.delta ?? '', (m.trend ?? []).map(f).join(' ')]),
      };
    case 'bullet':
      return {
        headers: ['item', 'actual', 'target', 'ranges'],
        rows: (d.items ?? []).map((it) => [it.name, f(it.value), f(it.target), (it.ranges ?? []).map(f).join(' / ')]),
      };
    case 'slope':
      return {
        headers: ['item', ...(d.periods ?? ['start', 'end'])],
        rows: (d.items ?? []).map((it) => [it.name, f(it.start), f(it.end)]),
      };
    case 'simulator': {
      const pts = simulateConcurrency(spec).filter((p) => p.concurrency >= 1);
      const step = Math.max(1, Math.round(pts.length / 12));
      return {
        headers: ['agents', 'latency (ms)', 'CPU %', 'memory %'],
        rows: pts
          .filter((p) => p.concurrency === 1 || p.concurrency % step === 0)
          .map((p) => [String(p.concurrency), String(p.latency), String(p.cpu), String(p.memory)]),
      };
    }
    case 'gauge':
      return {
        headers: ['metric', 'value'],
        rows: (d.metrics ?? []).length
          ? (d.metrics ?? []).map((m) => [m.label, String(m.value)])
          : [[spec.options?.title ?? '', f(d.value)]],
      };
    case 'pie':
    case 'donut':
    case 'funnel':
    case 'polarRose':
    case 'lollipop':
    case 'treemap':
    case 'sunburst':
      return { headers: ['name', 'value'], rows: flatten(d.items ?? []) };
    default: {
      const cats = d.categories ?? [];
      const withErr = spec.chartType === 'errorBar';
      const withBand = spec.chartType === 'rangeLine';
      const headers = ['', ...series.flatMap((s) => [s.name, ...(withErr ? ['±'] : []), ...(withBand ? ['lower', 'upper'] : [])])];
      return {
        headers,
        rows: cats.map((c, i) => [
          c,
          ...series.flatMap((s) => [
            f(s.values?.[i]),
            ...(withErr ? [f(s.errors?.[i])] : []),
            ...(withBand ? [f(s.lower?.[i]), f(s.upper?.[i])] : []),
          ]),
        ]),
      };
    }
  }
}
