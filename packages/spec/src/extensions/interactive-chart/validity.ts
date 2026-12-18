import { CHART_TYPES, type InteractiveChartSpec } from './schema.js';

const has = (v: unknown) => Array.isArray(v) && v.length > 0;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** No data at all, as opposed to data of the wrong shape (T011 display states). */
export function isEmptyChartData(spec: Partial<InteractiveChartSpec> | null | undefined): boolean {
  const d = spec?.data as Record<string, unknown> | undefined;
  if (!d || typeof d !== 'object') return true;
  return Object.values(d).every((v) => v == null || v === '' || (Array.isArray(v) && v.length === 0));
}

/** True when the (possibly still streaming) spec carries enough data to draw. */
export function isRenderable(spec: Partial<InteractiveChartSpec> | null | undefined): spec is InteractiveChartSpec {
  if (!spec || !spec.data || typeof spec.data !== 'object') return false;
  if (!(CHART_TYPES as readonly string[]).includes(spec.chartType as string)) return false;
  const d = spec.data;
  const seriesWith = (key: 'values' | 'points') => has(d.series) && d.series!.some((s) => s && has(s[key]));
  switch (spec.chartType) {
    case 'numericLine':
    case 'scatter':
    case 'multiScatter':
    case 'bubble':
      return seriesWith('points');
    case 'pie':
    case 'donut':
    case 'funnel':
    case 'polarRose':
    case 'lollipop':
    case 'treemap':
    case 'sunburst':
    case 'bullet':
    case 'slope':
    case 'waterfall':
      return has(d.items);
    case 'histogram':
      return has(d.bins) || has(d.samples) || (has(d.groups) && has(d.groups![0]?.samples));
    case 'boxplot':
      return has(d.groups) && d.groups!.every((g) => g && (has(g.samples) || (g.stats?.length ?? 0) >= 5));
    case 'violin':
    case 'density':
      return has(d.groups) && d.groups!.every((g) => g && has(g.samples));
    case 'heatmap':
      return has(d.matrix) && has(d.xLabels) && has(d.yLabels);
    case 'radar':
      return has(d.indicators) && seriesWith('values');
    case 'parallel':
      return has(d.indicators) && has(d.rows);
    case 'candlestick':
      return has(d.ohlc);
    case 'sankey':
      return has(d.links);
    case 'calendar':
      return has(d.days);
    case 'gauge':
      return has(d.metrics) || isNum(d.value);
    case 'sparkline':
      return has(d.metrics);
    case 'simulator':
      return Boolean(d.model && isNum(d.model.baseLatency));
    case 'dashboard':
      return has(d.categories) && seriesWith('values');
    default:
      return seriesWith('values');
  }
}
