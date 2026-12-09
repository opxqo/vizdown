import { defineComponent } from '@openuidev/react-lang';
import type { EChartsOption, EChartsType } from 'echarts';
import { Check, Code2, Download, Table2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocale } from '@/lib/messages';
import {
  compileChartOption,
  computeDashboardKpis,
  dashboardWindow,
  defaultHeight,
  simulatorLimits,
  simulatorReadout,
  type ChartState,
  type KpiReadout,
} from './compile-option';
import { CHART_TYPES, interactiveChartPropsSchema, type ChartThemeId, type InteractiveChartSpec } from './schema';
import { serializeChartToOpenUI } from './serialize';
import { chartToTable } from './table';
import { resolveChartTokens, type ChartTokens, type Surface } from './themes';

type EChartsModule = typeof import('echarts');
let echartsPromise: Promise<EChartsModule> | null = null;
function loadECharts(): Promise<EChartsModule> {
  echartsPromise ??= import('echarts');
  return echartsPromise;
}

function useSurface(ref: React.RefObject<HTMLDivElement | null>): Surface {
  const [mode, setMode] = useState<Surface>('dark');
  useEffect(() => {
    const read = () => {
      const attr = ref.current?.closest('[data-openui-theme]')?.getAttribute('data-openui-theme');
      if (attr === 'light' || attr === 'dark') setMode(attr);
      else setMode(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    read();
    const obs = new MutationObserver(read);
    const themed = ref.current?.closest('[data-openui-theme]');
    if (themed) obs.observe(themed, { attributes: true, attributeFilter: ['data-openui-theme'] });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, [ref]);
  return mode;
}

const has = (v: unknown) => Array.isArray(v) && v.length > 0;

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
      return has(d.items);
    case 'histogram':
      return has(d.samples) || (has(d.groups) && has(d.groups![0]?.samples));
    case 'boxplot':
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
      return has(d.nodes) && has(d.links);
    case 'calendar':
      return has(d.days);
    case 'gauge':
      return typeof d.value === 'number';
    case 'sparkline':
      return has(d.metrics);
    case 'simulator':
      return Boolean(d.model && typeof d.model.baseLatency === 'number');
    case 'dashboard':
      return has(d.categories) && seriesWith('values');
    default:
      return seriesWith('values');
  }
}

const iconButton = (tk: ChartTokens, active = false): CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 26,
  height: 26,
  borderRadius: 7,
  border: `1px solid ${tk.controlBorder}`,
  background: active ? (tk.surface === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)') : tk.controlBg,
  color: active ? tk.ink : tk.muted,
  cursor: 'pointer',
});

function Pills<T extends string | number>({
  tk,
  value,
  options,
  onChange,
  label,
}: {
  tk: ChartTokens;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        gap: 2,
        padding: 2,
        borderRadius: 8,
        border: `1px solid ${tk.controlBorder}`,
        background: tk.controlBg,
      }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            style={{
              border: 0,
              borderRadius: 6,
              padding: '3px 9px',
              fontSize: 11.5,
              lineHeight: '16px',
              fontWeight: active ? 600 : 500,
              cursor: 'pointer',
              color: active ? tk.ink : tk.muted,
              background: active ? (tk.surface === 'dark' ? 'rgba(255,255,255,0.12)' : '#ffffff') : 'transparent',
              boxShadow: active && tk.surface === 'light' ? '0 1px 2px rgba(0,0,0,0.08)' : undefined,
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Slider({
  tk,
  label,
  value,
  min,
  max,
  onChange,
}: {
  tk: ChartTokens;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: tk.muted, flex: '1 1 200px', minWidth: 0 }}>
      <span style={{ whiteSpace: 'nowrap' }}>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ flex: 1, minWidth: 60, accentColor: tk.palette[0] }}
      />
      <span style={{ minWidth: 26, textAlign: 'right', color: tk.ink, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </label>
  );
}

function KpiRow({ tk, kpis, labels }: { tk: ChartTokens; kpis: KpiReadout[]; labels?: Record<string, string> }) {
  if (kpis.length === 0) return null;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(110px, 1fr))`, gap: 8 }}>
      {kpis.map((k) => (
        <div
          key={k.label}
          style={{ border: `1px solid ${tk.border}`, borderRadius: 10, padding: '8px 10px', minWidth: 0 }}
        >
          <div style={{ fontSize: 11, color: tk.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {labels?.[k.label] ?? k.label}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
            <span style={{ fontSize: 18, fontWeight: 600, color: tk.ink, fontVariantNumeric: 'tabular-nums' }}>{k.value}</span>
            {k.delta ? (
              <span style={{ fontSize: 11, fontWeight: 600, color: k.positive === false ? tk.negative : tk.positive }}>{k.delta}</span>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function InteractiveChartRenderer({
  spec,
  forceMode,
  themeOverride,
  compact = false,
  showControls = true,
}: {
  spec: InteractiveChartSpec;
  forceMode?: Surface;
  themeOverride?: ChartThemeId;
  compact?: boolean;
  showControls?: boolean;
}) {
  const isZh = useLocale() === 'zh';
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<EChartsType | null>(null);
  const detected = useSurface(wrapRef);
  const surface = forceMode ?? detected;
  const theme: ChartThemeId = themeOverride ?? spec?.options?.theme ?? 'chatgpt';
  const tk = resolveChartTokens(theme, surface);

  // D5: keep the last valid spec while the stream / editor is mid-way.
  const renderable = isRenderable(spec);
  const lastGood = useRef<InteractiveChartSpec | null>(null);
  if (renderable) lastGood.current = spec;
  const active = renderable ? spec : lastGood.current;

  const [state, setState] = useState<ChartState>({});
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Initialise interactive defaults from the data.
  const kind = active?.chartType;
  const cats = active?.data.categories?.length ?? 0;
  useEffect(() => {
    if (kind === 'dashboard') {
      setState((s) => ({ series: s.series ?? 'all', range: s.range ?? Math.min(cats, 14) }));
    } else if (kind === 'simulator' && active) {
      const { maxConcurrency } = simulatorLimits(active);
      setState((s) => ({ concurrency: s.concurrency ?? Math.round(maxConcurrency / 4), batch: s.batch ?? 1 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, cats]);

  const option = useMemo<EChartsOption | null>(() => {
    if (!active) return null;
    try {
      return compileChartOption(active, tk, { ...state, locale: isZh ? 'zh' : 'en' });
    } catch {
      return null;
    }
    // tk is derived from theme + surface
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, theme, surface, state, isZh]);

  const structureKey = `${active ? JSON.stringify(active) : ''}|${theme}|${surface}|${isZh}`;
  const lastStructure = useRef('');
  const height = spec?.options?.height ?? (active ? defaultHeight(active) : 260);

  // Mount echarts lazily (client only).
  useEffect(() => {
    let disposed = false;
    let ro: ResizeObserver | null = null;
    loadECharts()
      .then((echarts) => {
        if (disposed || !canvasRef.current) return;
        const chart = echarts.init(canvasRef.current, undefined, { renderer: 'canvas' });
        chartRef.current = chart;
        ro = new ResizeObserver(() => chart.resize());
        ro.observe(canvasRef.current);
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      disposed = true;
      ro?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || !option || view !== 'chart') return;
    try {
      if (structureKey !== lastStructure.current) {
        chart.setOption(option, { notMerge: true });
        lastStructure.current = structureKey;
      } else {
        // Interactive state change: morph series in place for a smooth redraw.
        chart.setOption(option, { replaceMerge: ['series'] });
      }
    } catch {
      // Keep whatever was drawn last.
    }
  }, [ready, option, structureKey, view]);

  useEffect(() => {
    if (view === 'chart') {
      lastStructure.current = '';
      chartRef.current?.resize();
    }
  }, [view]);

  const source = active ? serializeChartToOpenUI(active) : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleExport = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: tk.bg });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(spec.options?.title ?? spec.chartType ?? 'chart').replace(/[^\w一-龥-]+/g, '-')}.png`;
    a.click();
  };

  const opts = active?.options ?? spec?.options;
  const showExport = opts?.showExport ?? true;
  const table = active && view === 'table' ? chartToTable(active) : null;

  let controls: ReactNode = null;
  let kpis: KpiReadout[] = [];
  if (active?.chartType === 'dashboard') {
    const names = (active.data.series ?? []).map((s) => s.name);
    const ranges = [7, 14, 30, 90].filter((r) => r < cats);
    if (cats > 0) ranges.push(cats);
    kpis = computeDashboardKpis(active, state);
    const win = dashboardWindow(active, state);
    controls = (
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Pills
          tk={tk}
          label={isZh ? '数据系列' : 'Series'}
          value={state.series ?? 'all'}
          onChange={(v) => setState((s) => ({ ...s, series: v }))}
          options={[{ value: 'all', label: isZh ? '全部' : 'All' }, ...names.map((n) => ({ value: n, label: n }))]}
        />
        <Pills
          tk={tk}
          label={isZh ? '时间范围' : 'Range'}
          value={state.range ?? win.categories.length}
          onChange={(v) => setState((s) => ({ ...s, range: v }))}
          options={[...new Set(ranges)].map((r) => ({
            value: r,
            label: r === cats ? (isZh ? '全部' : 'All') : isZh ? `近 ${r} 天` : `${r}d`,
          }))}
        />
      </div>
    );
  } else if (active?.chartType === 'simulator') {
    const { maxConcurrency, maxBatch } = simulatorLimits(active);
    kpis = simulatorReadout(active, state);
    controls = (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px' }}>
        <Slider
          tk={tk}
          label={isZh ? '并发数' : 'Concurrency'}
          value={state.concurrency ?? 8}
          min={1}
          max={maxConcurrency}
          onChange={(v) => setState((s) => ({ ...s, concurrency: v }))}
        />
        <Slider
          tk={tk}
          label={isZh ? '批量大小' : 'Batch size'}
          value={state.batch ?? 1}
          min={1}
          max={maxBatch}
          onChange={(v) => setState((s) => ({ ...s, batch: v }))}
        />
      </div>
    );
  }
  const kpiLabels: Record<string, string> | undefined =
    active?.chartType === 'simulator' && isZh ? { Throughput: '吞吐', P50: 'P50 延迟', P95: 'P95 延迟' } : undefined;

  const showHeader = Boolean(opts?.title || opts?.subtitle || opts?.kpi) || (showControls && !compact);
  const kpiInHeader = opts?.kpi && active?.chartType !== 'donut';

  return (
    <div
      ref={wrapRef}
      className="vizdown-interactive-chart"
      data-chart-type={active?.chartType ?? spec?.chartType}
      data-chart-surface={surface}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 6 : 10,
        padding: compact ? 10 : 14,
        borderRadius: compact ? 12 : 16,
        border: `1px solid ${tk.border}`,
        background: tk.bg,
        color: tk.ink,
        minWidth: 0,
      }}
    >
      {showHeader ? (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            {opts?.title ? (
              <div style={{ fontSize: 13, fontWeight: 600, color: tk.ink, lineHeight: '18px' }}>{opts.title}</div>
            ) : null}
            {opts?.subtitle ? (
              <div style={{ fontSize: 12, color: tk.muted, marginTop: 2, lineHeight: '16px' }}>{opts.subtitle}</div>
            ) : null}
            {kpiInHeader ? (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.01em', fontVariantNumeric: 'tabular-nums' }}>{opts?.kpi}</span>
                {opts?.kpiLabel ? <span style={{ fontSize: 12, color: tk.muted }}>{opts.kpiLabel}</span> : null}
              </div>
            ) : null}
          </div>
          {showControls && !compact ? (
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setView((v) => (v === 'chart' ? 'table' : 'chart'))}
                title={view === 'chart' ? (isZh ? '查看数据表' : 'Show data table') : isZh ? '返回图表' : 'Back to chart'}
                aria-pressed={view === 'table'}
                style={iconButton(tk, view === 'table')}
              >
                <Table2 size={13} />
              </button>
              {showExport ? (
                <button type="button" onClick={handleExport} disabled={view !== 'chart'} title={isZh ? '导出 PNG 图片' : 'Export PNG'} style={iconButton(tk)}>
                  <Download size={13} />
                </button>
              ) : null}
              <button type="button" onClick={handleCopy} title={isZh ? '复制 OpenUI Lang 源码' : 'Copy OpenUI Lang source'} style={iconButton(tk)}>
                {copied ? <Check size={13} /> : <Code2 size={13} />}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {controls}
      {kpis.length > 0 ? <KpiRow tk={tk} kpis={kpis} labels={kpiLabels} /> : null}

      <div style={{ position: 'relative', width: '100%', minWidth: 0 }}>
        <div
          ref={canvasRef}
          role="img"
          aria-label={opts?.title ?? `${active?.chartType ?? 'chart'} chart`}
          style={{ width: '100%', height, display: view === 'chart' ? 'block' : 'none' }}
        />
        {table ? (
          <div style={{ maxHeight: Math.max(height, 200), overflow: 'auto', borderRadius: 10, border: `1px solid ${tk.border}` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
              <thead>
                <tr>
                  {table.headers.map((h, i) => (
                    <th
                      key={i}
                      style={{
                        position: 'sticky',
                        top: 0,
                        background: tk.bg,
                        textAlign: i === 0 ? 'left' : 'right',
                        padding: '6px 10px',
                        color: tk.muted,
                        fontWeight: 500,
                        borderBottom: `1px solid ${tk.border}`,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((c, ci) => (
                      <td
                        key={ci}
                        style={{
                          textAlign: ci === 0 ? 'left' : 'right',
                          padding: '5px 10px',
                          color: ci === 0 ? tk.ink : tk.muted,
                          borderBottom: `1px solid ${tk.grid}`,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {!active ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              color: tk.muted,
            }}
          >
            {isZh ? '等待图表数据…' : 'Waiting for chart data…'}
          </div>
        ) : null}
        {active && !renderable ? (
          <div
            style={{
              position: 'absolute',
              right: 6,
              bottom: 6,
              padding: '4px 9px',
              borderRadius: 8,
              fontSize: 11,
              color: tk.muted,
              border: `1px solid ${tk.controlBorder}`,
              background: tk.tooltipBg,
            }}
          >
            {isZh ? '数据编辑中，暂保留上一次有效图表…' : 'Editing data — keeping the last valid chart…'}
          </div>
        ) : null}
        {failed ? (
          <div style={{ fontSize: 12, color: tk.muted }}>{isZh ? '图表引擎加载失败' : 'Failed to load the chart engine'}</div>
        ) : null}
      </div>
    </div>
  );
}

function InteractiveChartView({ props }: { props: InteractiveChartSpec }) {
  return <InteractiveChartRenderer spec={props} />;
}

export const InteractiveChart = defineComponent({
  name: 'InteractiveChart',
  description:
    'Interactive data chart powered by Apache ECharts: 41 chart types (bar, line, pie, scatter, histogram, boxplot, heatmap, radar, treemap, waterfall, combo, gauge, sparkline, bullet, candlestick, funnel, sankey, sunburst, calendar, parallel, violin, density, errorBar, lollipop, slope, dashboard, simulator…). Emit only semantic data; colors, axes and layout are decided by the renderer. Tooltips, legend toggles, PNG export and a data-table view are built in.',
  props: interactiveChartPropsSchema,
  component: InteractiveChartView,
});
