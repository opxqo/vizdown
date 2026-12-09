import { createParser } from '@openuidev/lang-core';
import { createLibrary, defineComponent } from '@openuidev/react-lang';
import { describe, expect, it } from 'vitest';
import { CHART_PRESETS } from '../../data/chart-presets';
import {
  WIDGET_TYPES,
  compileChartOption,
  computeDashboardStats,
  fiveNumber,
  histogramBins,
  simulateConcurrency,
} from './compile-option';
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
      for (const spec of [preset.spec, preset.specZh]) {
        const result = parser.parse(serializeChartToOpenUI(spec));
        expect(result.meta.errors, preset.id).toEqual([]);
        expect(result.root, preset.id).toBeTruthy();
      }
    }
  });

  it('compile to ECharts options for every theme and surface', () => {
    for (const theme of CHART_THEMES) {
      for (const surface of ['light', 'dark'] as const) {
        const tokens = resolveChartTokens(theme, surface);
        for (const preset of CHART_PRESETS) {
          for (const [spec, locale, width] of [
            [preset.spec, 'en', 360],
            [preset.specZh, 'zh', 736],
          ] as const) {
            const option = compileChartOption(spec, tokens, { index: 2, concurrency: 16, locale, width });
            const series = option.series as unknown[];
            if (!WIDGET_TYPES.has(spec.chartType)) {
              expect(Array.isArray(series) && series.length > 0, `${theme}/${surface}/${preset.id}`).toBe(true);
            }
            expect(JSON.stringify(option, (_k, v) => (typeof v === 'function' ? undefined : v))).not.toContain('NaN');
            expect(chartToTable(spec).headers.length).toBeGreaterThan(0);
          }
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

  it('dashboard summary follows the selected series and month', () => {
    const preset = CHART_PRESETS.find((p) => p.spec.chartType === 'dashboard')!;
    const spec = preset.specZh;
    const requests = computeDashboardStats(spec, {});
    expect(requests).toEqual({ max: '86,420', min: '12,400', avg: '42,524.3', current: '86,420' });
    const latency = computeDashboardStats(spec, { series: '响应延迟', index: 0 });
    expect(latency).toEqual({ max: '420ms', min: '86ms', avg: '256.3ms', current: '420ms' });
    expect(computeDashboardStats(spec, { series: '成功率' }).avg).toBe('95%');
  });

  it('simulator follows the reference load model', () => {
    const preset = CHART_PRESETS.find((p) => p.spec.chartType === 'simulator')!;
    const pts = simulateConcurrency(preset.spec);
    expect(pts).toHaveLength(33);
    expect(pts[8]).toEqual({ concurrency: 8, latency: 110, cpu: 31, memory: 36 });
    expect(pts[32].latency).toBeGreaterThan(400);
    expect(pts[25].latency).toBeLessThanOrEqual(400);
  });
});
