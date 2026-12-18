import type { EChartsOption } from 'echarts';
import { withAlpha, type ChartTokens } from '../interactive-chart/themes.js';
import { formatWithUnit, type PlotLayer, type PlotSpec } from '@vizdown/spec';

/** Rounded axis bounds with 3–5 ticks that include every value. */
export function niceAxis(lo: number, hi: number, intervals = 4): { min: number; max: number; interval: number } {
  // A span too small to divide (flat data, or values like 1e-323) gets a unit range.
  if (!(hi - lo > 1e-9 * Math.max(1, Math.abs(lo), Math.abs(hi)))) hi = lo + 1;
  const raw = (hi - lo) / intervals;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const steps = [1, 2, 2.5, 5, 10];
  const step = (steps.find((s) => s * pow >= raw) ?? 10) * pow;
  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step;
  if (![min, max, step].every(Number.isFinite) || !(step > 0)) return { min: 0, max: 1, interval: 0.25 };
  return { min: Object.is(min, -0) ? 0 : min, max, interval: step };
}

/** Ticks for an exact data range: an even split when one is nice, so the last tick is the max. */
export function rangeTicks(min: number, max: number): { interval: number; showMax: boolean } {
  const span = max - min;
  if (!(span > 1e-9 * Math.max(1, Math.abs(min), Math.abs(max)))) return { interval: 1, showMax: true };
  const nice = (v: number) => {
    const pow = 10 ** Math.floor(Math.log10(v));
    return [1, 2, 2.5, 5, 10].some((m) => Math.abs(v / pow - m) < 1e-9);
  };
  for (const n of [4, 5, 6, 3, 8]) {
    const step = span / n;
    if (Number.isInteger(step) || nice(step)) return { interval: step, showMax: true };
  }
  return { interval: niceAxis(min, max).interval, showMax: false };
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Colors by meaning: data layers take the palette in order, a highlight reuses the line it marks. */
function layerColors(spec: PlotSpec, tk: ChartTokens): string[] {
  let next = 0;
  let lastData = tk.vivid[0];
  return spec.layers.map((layer) => {
    if (layer.mark === 'rule') return tk.warning;
    if (layer.role === 'highlight') return lastData;
    lastData = tk.vivid[next++ % tk.vivid.length];
    return lastData;
  });
}

function categories(spec: PlotSpec): string[] {
  const seen: string[] = [];
  for (const layer of spec.layers) {
    if (layer.mark === 'rule' || !layer.x) continue;
    for (const row of layer.data) {
      const key = String(row[layer.x]);
      if (!seen.includes(key)) seen.push(key);
    }
  }
  return seen;
}

export function compilePlotOption(spec: PlotSpec, tk: ChartTokens): EChartsOption {
  const xIsCategory = spec.layers.some((l) => l.mark !== 'rule' && l.xType === 'category');
  const colors = layerColors(spec, tk);
  const ink = (a: number) => withAlpha(tk.ink, a);

  const ys: number[] = [];
  const xs: number[] = [];
  for (const layer of spec.layers) {
    for (const row of layer.data) {
      const y = num(row[layer.y]);
      if (y !== null) ys.push(y);
      if (layer.mark !== 'rule' && layer.x) {
        const x = num(row[layer.x]);
        if (x !== null) xs.push(x);
      }
    }
  }
  const yAxis = niceAxis(Math.min(0, ...ys), Math.max(0, ...ys)); // the baseline 0 is always shown
  const xMin = xs.length ? Math.min(...xs) : 0;
  const xHi = xs.length ? Math.max(...xs) : 1;
  const xMax = xHi - xMin > 1e-9 * Math.max(1, Math.abs(xMin), Math.abs(xHi)) ? xHi : xMin + 1;
  const xTicks = rangeTicks(xMin, xMax);

  const point = (layer: PlotLayer, row: Record<string, unknown>) =>
    xIsCategory ? [String(row[layer.x as string]), num(row[layer.y])] : [num(row[layer.x as string]), num(row[layer.y])];

  const series = spec.layers.map((layer, i) => {
    const color = colors[i];
    if (layer.mark === 'rule') {
      const y = num(layer.data[0]?.[layer.y]);
      return {
        type: 'line' as const,
        name: `rule-${i}`,
        data: [],
        silent: true,
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: withAlpha(color, 0.85), type: [4, 4] as number[], width: 1 },
          label: {
            show: true,
            position: 'insideEndTop' as const,
            color,
            fontSize: 11,
            formatter: () => (y === null ? '' : formatWithUnit(y, spec.unit)),
          },
          data: y === null ? [] : [{ yAxis: y }],
        },
      };
    }
    if (layer.mark === 'point') {
      const hl = layer.role === 'highlight';
      return {
        type: 'scatter' as const,
        name: `point-${i}`,
        data: layer.data.map((row) => point(layer, row)),
        symbolSize: hl ? 12 : 7,
        z: hl ? 5 : 3,
        itemStyle: { color, borderColor: tk.cardBg, borderWidth: hl ? 2 : 0 },
        animationDurationUpdate: 180,
      };
    }
    return {
      type: 'line' as const,
      name: `line-${i}`,
      data: layer.data.map((row) => point(layer, row)),
      symbol: 'none',
      smooth: false,
      lineStyle: { color, width: 2 },
      itemStyle: { color },
      areaStyle: layer.mark === 'area' ? { color: withAlpha(color, 0.12) } : undefined,
      animationDurationUpdate: 180,
    };
  });

  const axisName = (text?: string) =>
    text ? { name: text, nameLocation: 'middle' as const, nameTextStyle: { color: ink(0.6), fontSize: 11 } } : {};

  return {
    backgroundColor: 'transparent',
    animationDuration: 400,
    textStyle: { fontFamily: 'inherit' },
    grid: { left: spec.yLabel ? 52 : 40, right: 16, top: 18, bottom: spec.xLabel ? 44 : 26, containLabel: false },
    tooltip: {
      trigger: 'axis',
      confine: true,
      backgroundColor: tk.tooltipBg,
      borderWidth: 0,
      extraCssText: `box-shadow:${tk.tooltipShadow};border-radius:12px;`,
      textStyle: { color: tk.ink, fontSize: 12 },
      axisPointer: { type: 'line', lineStyle: { color: ink(0.25), type: 'dashed' } },
      formatter: (params: unknown) => {
        const list = (Array.isArray(params) ? params : [params]) as Array<{ value?: unknown[]; color?: string; seriesName?: string }>;
        const first = list.find((p) => Array.isArray(p.value));
        if (!first || !Array.isArray(first.value)) return '';
        const [x, y] = first.value as [unknown, unknown];
        const head = `${spec.xLabel ? `${spec.xLabel} ` : ''}${x}`;
        const value = typeof y === 'number' ? formatWithUnit(y, spec.unit) : '';
        return `<div style="font-weight:600;margin-bottom:4px">${escapeHtml(head)}</div><div>${escapeHtml(
          spec.yLabel ? `${spec.yLabel} ${value}` : value,
        )}</div>`;
      },
    },
    xAxis: xIsCategory
      ? {
          type: 'category',
          data: categories(spec),
          boundaryGap: false,
          axisLine: { lineStyle: { color: ink(0.15) } },
          axisTick: { show: false },
          axisLabel: { color: ink(0.6), fontSize: 11 },
          nameGap: 28,
          ...axisName(spec.xLabel),
        }
      : {
          type: 'value',
          min: xMin,
          max: xMax,
          interval: xTicks.interval,
          axisLine: { lineStyle: { color: ink(0.15) } },
          axisTick: { show: false },
          axisLabel: { color: ink(0.6), fontSize: 11, hideOverlap: true, showMaxLabel: xTicks.showMax },
          splitLine: { show: false },
          nameGap: 28,
          ...axisName(spec.xLabel),
        },
    yAxis: {
      type: 'value',
      min: yAxis.min,
      max: yAxis.max,
      interval: yAxis.interval,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: ink(0.6), fontSize: 11 },
      splitLine: { lineStyle: { color: tk.grid, type: 'dashed' } },
      nameGap: 40,
      nameRotate: 90,
      ...axisName(spec.yLabel),
    },
    series: series as EChartsOption['series'],
  };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}
