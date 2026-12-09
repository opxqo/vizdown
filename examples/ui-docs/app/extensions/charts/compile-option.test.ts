import { createParser } from '@openuidev/lang-core';
import { createLibrary, defineComponent } from '@openuidev/react-lang';
import { describe, expect, it } from 'vitest';
import { CHART_PRESETS } from '../../data/chart-presets';
import { compileChartOption, computeDashboardKpis, fiveNumber, histogramBins, simulateConcurrency } from './compile-option';
import { CHART_THEMES, CHART_TYPES, interactiveChartPropsSchema } from './schema';
import { serializeChartToOpenUI } from './serialize';
import { chartToTable } from './table';
import { resolveChartTokens } from './themes';

const chartOnlyLibrary = createLibrary({
  components: [
    defineComponent({
      name: 'InteractiveChart',
      description: 'test',
      props: interactiveChartPropsSchema,
      component: () => null,
    }),
  ],
  root: 'InteractiveChart',
});

describe('InteractiveChart presets', () => {
  it('cover all 41 chart types exactly once', () => {
    expect(CHART_PRESETS).toHaveLength(41);
    expect(new Set(CHART_PRESETS.map((p) => p.spec.chartType)).size).toBe(41);
    expect([...CHART_TYPES].sort()).toEqual(CHART_PRESETS.map((p) => p.spec.chartType).sort());
  });

  it('parse with @openuidev/lang-core with zero errors', () => {
    const parser = createParser(chartOnlyLibrary.toJSONSchema());
    for (const preset of CHART_PRESETS) {
      const result = parser.parse(serializeChartToOpenUI(preset.spec));
      expect(result.meta.errors, preset.id).toEqual([]);
      expect(result.root, preset.id).toBeTruthy();
    }
  });

  it('compile to ECharts options for every theme and surface', () => {
    for (const theme of CHART_THEMES) {
      for (const surface of ['light', 'dark'] as const) {
        const tokens = resolveChartTokens(theme, surface);
        for (const preset of CHART_PRESETS) {
          const option = compileChartOption(preset.spec, tokens, { series: 'all', range: 14, concurrency: 16, batch: 4 });
          const series = option.series as unknown[];
          expect(Array.isArray(series) && series.length > 0, `${theme}/${surface}/${preset.id}`).toBe(true);
          expect(JSON.stringify(option, (_k, v) => (typeof v === 'function' ? undefined : v))).not.toContain('NaN');
          expect(chartToTable(preset.spec).headers.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('survive partial (streaming) data without throwing', () => {
    const tokens = resolveChartTokens('chatgpt', 'dark');
    for (const preset of CHART_PRESETS) {
      expect(() => compileChartOption({ chartType: preset.spec.chartType, data: {} }, tokens)).not.toThrow();
    }
  });
});

describe('chart statistics helpers', () => {
  it('computes five-number summary with outliers', () => {
    const s = fiveNumber([1, 2, 3, 4, 5, 6, 7, 8, 9, 100]);
    expect(s.median).toBe(5.5);
    expect(s.outliers).toEqual([100]);
    expect(s.max).toBe(9);
  });

  it('bins every sample exactly once', () => {
    const samples = Array.from({ length: 200 }, (_, i) => (i * 37) % 113);
    expect(histogramBins(samples).reduce((a, b) => a + b.count, 0)).toBe(200);
  });

  it('dashboard KPIs follow the selected range', () => {
    const preset = CHART_PRESETS.find((p) => p.spec.chartType === 'dashboard')!;
    const week = computeDashboardKpis(preset.spec, { range: 7 });
    const month = computeDashboardKpis(preset.spec, { range: 30 });
    expect(week[0].value).not.toBe(month[0].value);
    expect(week[0].delta).toMatch(/^[+-]\d/);
  });

  it('simulator latency grows and throughput saturates past capacity', () => {
    const preset = CHART_PRESETS.find((p) => p.spec.chartType === 'simulator')!;
    const pts = simulateConcurrency(preset.spec, 1);
    expect(pts[63].p95).toBeGreaterThan(pts[0].p95 * 5);
    expect(pts[63].throughput).toBeLessThan(pts[3].throughput * 1.2);
    const batched = simulateConcurrency(preset.spec, 8);
    expect(batched[63].throughput).toBeGreaterThan(pts[63].throughput);
  });
});
