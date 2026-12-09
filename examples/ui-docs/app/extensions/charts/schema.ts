import { z } from 'zod';

/**
 * Semantic protocol for the `InteractiveChart` extension (Apache ECharts).
 * The model only emits chart type + semantic data (D4); colors, spacing,
 * fonts, axes and coordinates are all decided by `compile-option.ts`.
 */
export const CHART_TYPES = [
  // Native interactive charts (01–11)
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
  // Extended statistics (12–19)
  'area',
  'histogram',
  'boxplot',
  'heatmap',
  'radar',
  'treemap',
  'bubble',
  'waterfall',
  // Business (20–28)
  'donut',
  'stackedBar',
  'stackedPercentBar',
  'stackedArea',
  'combo',
  'gauge',
  'sparkline',
  'bullet',
  'candlestick',
  // Relationships & multi-dimensional (29–34)
  'funnel',
  'sankey',
  'sunburst',
  'calendar',
  'parallel',
  'polarRose',
  // Scientific (35–39)
  'violin',
  'density',
  'errorBar',
  'lollipop',
  'slope',
  // Custom interactive (40–41)
  'dashboard',
  'simulator',
] as const;

export type ChartType = (typeof CHART_TYPES)[number];

export const CHART_THEMES = ['chatgpt', 'editorial', 'mono', 'vibrant', 'academic'] as const;
export type ChartThemeId = (typeof CHART_THEMES)[number];

const seriesSchema = z.object({
  name: z.string().describe('Series name shown in legend and tooltip.'),
  values: z.array(z.number()).optional().describe('One value per category (categorical charts).'),
  points: z
    .array(z.array(z.number()))
    .optional()
    .describe('Numeric points [x, y] or [x, y, size] for numericLine / scatter / bubble.'),
  lower: z.array(z.number()).optional().describe('Lower bound per category (rangeLine band).'),
  upper: z.array(z.number()).optional().describe('Upper bound per category (rangeLine band).'),
  errors: z.array(z.number()).optional().describe('± error per category (errorBar).'),
  type: z.enum(['bar', 'line']).optional().describe('combo only: render this series as bar or line.'),
  axis: z.enum(['left', 'right']).optional().describe('combo only: which Y axis the series uses.'),
  unit: z.string().optional().describe('Optional unit suffix for this series.'),
});

const itemSchema: z.ZodType<ChartItem> = z.lazy(() =>
  z.object({
    name: z.string(),
    value: z.number().optional(),
    target: z.number().optional().describe('bullet: target marker.'),
    ranges: z.array(z.number()).optional().describe('bullet: qualitative band thresholds (ascending).'),
    start: z.number().optional().describe('slope: value in the first period.'),
    end: z.number().optional().describe('slope: value in the second period.'),
    children: z.array(itemSchema).optional().describe('treemap / sunburst nested children.'),
  }),
);

export interface ChartItem {
  name: string;
  value?: number;
  target?: number;
  ranges?: number[];
  start?: number;
  end?: number;
  children?: ChartItem[];
}

const groupSchema = z.object({
  name: z.string(),
  samples: z.array(z.number()).optional().describe('Raw observations; quartiles / KDE are computed by the front end.'),
  stats: z
    .array(z.number())
    .optional()
    .describe('boxplot: precomputed [min, q1, median, q3, max] when raw samples are not available.'),
  outliers: z.array(z.number()).optional().describe('boxplot: outliers that accompany `stats`.'),
});

const metricSchema = z.object({
  label: z.string(),
  value: z.union([z.number(), z.string()]).optional(),
  unit: z.string().optional(),
  delta: z.string().optional().describe('Short change note such as "+12%".'),
  trend: z.array(z.number()).optional().describe('sparkline: recent values.'),
  series: z.string().optional().describe('dashboard: name of the series this KPI summarizes.'),
  agg: z.enum(['sum', 'avg', 'last', 'max']).optional().describe('dashboard: how the KPI aggregates the visible range.'),
});

export const chartDataSchema = z
  .object({
    categories: z.array(z.string()).optional().describe('Category labels for the X (or Y) axis.'),
    series: z.array(seriesSchema).optional().describe('Data series.'),
    items: z.array(itemSchema).optional().describe('Named values: pie, donut, funnel, treemap, sunburst, polarRose, lollipop, bullet, slope.'),
    groups: z.array(groupSchema).optional().describe('Sample groups: histogram, boxplot, violin, density.'),
    samples: z.array(z.number()).optional().describe('Single sample set (histogram).'),
    bins: z
      .array(z.object({ from: z.number(), to: z.number(), count: z.number() }))
      .optional()
      .describe('histogram: pre-binned counts (alternative to samples).'),
    xLabels: z.array(z.string()).optional().describe('heatmap columns.'),
    yLabels: z.array(z.string()).optional().describe('heatmap rows.'),
    matrix: z.array(z.array(z.number())).optional().describe('heatmap values, one row per yLabel.'),
    indicators: z
      .array(z.object({ name: z.string(), max: z.number().optional() }))
      .optional()
      .describe('radar axes / parallel dimensions.'),
    ohlc: z.array(z.array(z.number())).optional().describe('candlestick: [open, close, low, high] per category.'),
    nodes: z.array(z.string()).optional().describe('sankey node names.'),
    links: z
      .array(z.object({ source: z.string(), target: z.string(), value: z.number() }))
      .optional()
      .describe('sankey flows.'),
    days: z.array(z.tuple([z.string(), z.number()])).optional().describe('calendar: ["YYYY-MM-DD", value].'),
    rows: z
      .array(z.object({ name: z.string(), values: z.array(z.number()) }))
      .optional()
      .describe('parallel: one polyline per row, values follow indicators.'),
    periods: z.array(z.string()).optional().describe('slope: the two period labels.'),
    value: z.number().optional().describe('gauge: current value.'),
    max: z.number().optional().describe('gauge: scale maximum.'),
    metrics: z.array(metricSchema).optional().describe('sparkline cards or dashboard KPIs.'),
    model: z
      .object({
        baseLatency: z.number().describe('Latency in ms with a single agent.'),
        perAgentMs: z.number().optional().describe('Linear latency added per concurrent agent.'),
        contention: z.number().optional().describe('Quadratic contention coefficient (ms per agent²).'),
        cpuBase: z.number().optional(),
        cpuPerAgent: z.number().optional(),
        memoryBase: z.number().optional(),
        memoryPerAgent: z.number().optional(),
        maxConcurrency: z.number().optional(),
        defaultConcurrency: z.number().optional(),
        warnLatency: z.number().optional().describe('Latency above which the load is flagged as high.'),
      })
      .optional()
      .describe('simulator: queueing model parameters.'),
  })
  .describe('Semantic chart data. Fill only the fields the chart type uses.');

export const chartOptionsSchema = z
  .object({
    title: z.string().optional(),
    subtitle: z.string().optional(),
    unit: z.string().optional().describe('Value unit such as "ms", "%", "$".'),
    kpi: z.string().optional().describe('Headline number shown above the chart, e.g. "86,420".'),
    kpiLabel: z.string().optional(),
    yMin: z.number().optional().describe('Fixed value-axis minimum.'),
    yMax: z.number().optional().describe('Fixed value-axis maximum.'),
    yStep: z.number().optional().describe('Fixed value-axis tick step.'),
    heading: z.string().optional().describe('dashboard / simulator: title printed inside the card header.'),
    kpiDelta: z.string().optional().describe('Change note under the KPI, e.g. "↑ 24.8% 环比增长".'),
    footnote: z.string().optional().describe('Small note under the chart.'),
    theme: z.enum(CHART_THEMES).optional().describe('Palette preset (default "chatgpt").'),
    showLegend: z.boolean().optional(),
    showExport: z.boolean().optional(),
    xLabel: z.string().optional(),
    yLabel: z.string().optional(),
    height: z.number().optional().describe('Plot height in px (default depends on chart type).'),
  })
  .optional();

export const interactiveChartPropsSchema = z.object({
  chartType: z.enum(CHART_TYPES).describe('Chart type.'),
  data: chartDataSchema,
  options: chartOptionsSchema.describe('Optional title, KPI, unit, theme and toggles.'),
});

export type ChartData = z.infer<typeof chartDataSchema>;
export type ChartSeries = z.infer<typeof seriesSchema>;
export type ChartMetric = z.infer<typeof metricSchema>;
export type ChartOptions = NonNullable<z.infer<typeof chartOptionsSchema>>;
export interface InteractiveChartSpec {
  chartType: ChartType;
  data: ChartData;
  options?: ChartOptions;
}
