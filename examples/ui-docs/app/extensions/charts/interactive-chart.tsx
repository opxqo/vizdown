import { defineComponent } from '@openuidev/react-lang';
import type { EChartsOption, EChartsType } from 'echarts';
import { Check, ChartLine, Code2, Download, Ellipsis, Gauge, Table2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocale } from '@/lib/messages';
import {
  CARD_TYPES,
  NATIVE_TYPES,
  WIDGET_TYPES,
  chartHeight,
  compileChartOption,
  computeDashboardStats,
  dashboardCsv,
  dashboardView,
  legendItems,
  simulateAt,
  simulatorModel,
  type ChartState,
} from './compile-option';
import {
  CHART_TYPES,
  interactiveChartPropsSchema,
  type ChartMetric,
  type ChartThemeId,
  type InteractiveChartSpec,
} from './schema';
import { serializeChartToOpenUI } from './serialize';
import { chartToTable } from './table';
import { resolveChartTokens, withAlpha, type ChartTokens, type Surface } from './themes';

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
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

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

// ---------------------------------------------------------------------------
// Small UI pieces
// ---------------------------------------------------------------------------

/** Secondary text inside cards (ChatGPT uses #cdcdcd on dark). */
const subInk = (tk: ChartTokens) => (tk.surface === 'dark' ? '#cdcdcd' : '#5d5d5d');

function Card({ tk, children, gap = 4, style }: { tk: ChartTokens; children: ReactNode; gap?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap,
        padding: 16,
        borderRadius: 16,
        border: `1px solid ${tk.cardBorder}`,
        background: tk.cardBg,
        minWidth: 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Legend({ tk, items, native }: { tk: ChartTokens; items: Array<{ name: string; color: string }>; native: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: native ? '4px 20px' : '4px 16px',
        fontSize: native ? 14 : 13,
        lineHeight: '20px',
        color: native ? tk.ink : subInk(tk),
        paddingTop: native ? 8 : 4,
      }}
    >
      {items.map((it) => (
        <span key={it.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 999, background: it.color, flex: 'none' }} />
          {it.name}
        </span>
      ))}
    </div>
  );
}

function KpiBlock({ tk, label, value, delta, native }: { tk: ChartTokens; label?: string; value?: string; delta?: string; native?: boolean }) {
  if (!value) return null;
  const down = /^\s*[↓−-]/.test(delta ?? '');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: native ? 2 : 4, paddingBottom: native ? 12 : 0 }}>
      {label ? <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{label}</span> : null}
      <span style={{ fontSize: native ? 24 : 28, lineHeight: native ? '32px' : '34px', fontWeight: 600, color: tk.ink, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </span>
      {delta ? (
        <span style={{ fontSize: 14, lineHeight: '20px', color: down ? tk.negative : tk.positive }}>{delta}</span>
      ) : null}
    </div>
  );
}

const pillButton = (tk: ChartTokens): CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  borderRadius: 999,
  border: 0,
  background: 'transparent',
  color: tk.ink,
  cursor: 'pointer',
});

const outlineButton = (tk: ChartTokens): CSSProperties => ({
  width: '100%',
  height: 40,
  borderRadius: 999,
  border: `1px solid ${tk.cardBorder}`,
  background: 'transparent',
  color: tk.ink,
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
});

// --- SVG widgets ------------------------------------------------------------

function ArcGauge({
  tk,
  value,
  color,
  kind,
  caption,
}: {
  tk: ChartTokens;
  value: number;
  color: string;
  kind: 'card' | 'compact';
  caption?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  const big = kind === 'card';
  const [w, h, r, cy, sw, ty, fs] = big ? [180, 125, 72, 94, 15, 82, 30] : [150, 106, 61, 82, 12, 73, 24];
  const x0 = w / 2 - r;
  const x1 = w / 2 + r;
  const d = `M${x0} ${cy} A${r} ${r} 0 0 1 ${x1} ${cy}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', color: tk.ink }} role="img" aria-label={`${v}%`}>
      <title>{`${v}%`}</title>
      <path d={d} stroke="currentColor" opacity={0.08} strokeWidth={sw} strokeLinecap="round" fill="none" />
      <path
        d={d}
        pathLength={100}
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={`${v} 100`}
        strokeLinecap="round"
        fill="none"
        style={{ transition: 'stroke-dasharray 320ms ease' }}
      />
      <text x={w / 2} y={ty} textAnchor="middle" fontSize={fs} fontWeight={600} fill="currentColor">
        {`${Math.round(v)}%`}
      </text>
      {big ? (
        <>
          <text x={x0} y={117} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.6}>
            0%
          </text>
          <text x={x1} y={117} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.6}>
            100%
          </text>
        </>
      ) : caption ? (
        <text x={w / 2} y={103} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.6}>
          {caption}
        </text>
      ) : null}
    </svg>
  );
}

function Spark({ trend, color }: { trend: number[]; color: string }) {
  const vals = trend.filter(isNum);
  if (vals.length < 2) return null;
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * 184;
    const y = hi === lo ? 30 : 50 - ((v - lo) / (hi - lo)) * 46;
    return `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;
  });
  return (
    <svg viewBox="0 0 184 60" width="100%" style={{ display: 'block', marginTop: 4 }} aria-hidden="true">
      <polygon points={`${pts.join(' ')} 184,60 0,60`} fill={color} fillOpacity={0.08} />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function metricText(m: ChartMetric): string {
  if (typeof m.value === 'string') return m.value;
  if (!isNum(m.value)) return '–';
  const text = Math.abs(m.value) >= 1000 ? m.value.toLocaleString('en-US') : String(m.value);
  return m.unit ? `${text}${m.unit}` : text;
}

function trendRising(m: ChartMetric): boolean {
  const t = (m.trend ?? []).filter(isNum);
  return t.length < 2 || t[t.length - 1] >= t[0];
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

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
  const locale = useLocale();
  const isZh = locale === 'zh';
  const wrapRef = useRef<HTMLDivElement>(null);
  const [plotEl, plotRef] = useState<HTMLDivElement | null>(null);
  const [canvasEl, canvasRef] = useState<HTMLDivElement | null>(null);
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
  const type = active?.chartType ?? spec?.chartType;
  const isWidget = type ? WIDGET_TYPES.has(type) : false;
  const isNative = type ? NATIVE_TYPES.has(type) : false;

  const [state, setState] = useState<ChartState>({});
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [menu, setMenu] = useState(false);
  const [hover, setHover] = useState(false);
  const [copied, setCopied] = useState<'' | 'source' | 'csv'>('');
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [plotWidth, setPlotWidth] = useState(0);

  // Reset interactive state when the chart kind changes.
  useEffect(() => {
    setState({});
  }, [type]);

  // Track the plot width: vector charts scale like the original SVG viewBox.
  useEffect(() => {
    const el = plotEl;
    if (!el) return;
    const measure = () => setPlotWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [plotEl]);

  const canvasWidth = type === 'donut' ? Math.round(Math.min(420, (plotWidth || 600) * 0.52)) : plotWidth;

  const option = useMemo<EChartsOption | null>(() => {
    if (!active || isWidget) return null;
    try {
      return compileChartOption(active, tk, { ...state, locale: isZh ? 'zh' : 'en', width: canvasWidth || undefined });
    } catch {
      return null;
    }
    // tk is derived from theme + surface
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, theme, surface, state, isZh, canvasWidth, isWidget]);

  const structureKey = `${active ? JSON.stringify(active) : ''}|${theme}|${surface}|${isZh}|${canvasWidth}`;
  const lastStructure = useRef('');
  const height = active ? chartHeight(active, canvasWidth || 0) : 260;

  // Mount echarts lazily (client only), re-binding whenever the host node changes.
  useEffect(() => {
    if (!canvasEl) return;
    let disposed = false;
    loadECharts()
      .then((echarts) => {
        if (disposed) return;
        chartRef.current = echarts.init(canvasEl, undefined, { renderer: 'canvas' });
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      disposed = true;
      chartRef.current?.dispose();
      chartRef.current = null;
      lastStructure.current = '';
      setReady(false);
    };
  }, [canvasEl]);

  useEffect(() => {
    chartRef.current?.resize();
  }, [height, canvasWidth]);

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

  const copy = async (text: string, what: 'source' | 'csv') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(''), 1400);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleExport = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: CARD_TYPES.has(type!) ? tk.cardBg : tk.bg });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(spec.options?.title ?? spec.chartType ?? 'chart').replace(/[^\w一-龥-]+/g, '-')}.png`;
    a.click();
  };

  const opts = active?.options ?? spec?.options;
  const showExport = (opts?.showExport ?? true) && !isWidget;
  const table = active && view === 'table' ? chartToTable(active) : null;
  const legend = active ? legendItems(active, tk) : null;

  // -------------------------------------------------------------- canvas
  const canvas = (
    <div style={{ position: 'relative', width: type === 'donut' ? canvasWidth || '52%' : '100%', minWidth: 0, flex: 'none' }}>
      <div
        ref={canvasRef}
        role="img"
        aria-label={opts?.title ?? `${type ?? 'chart'} chart`}
        style={{ width: '100%', height, display: view === 'chart' ? 'block' : 'none' }}
      />
    </div>
  );

  const tableView = table ? (
    <div style={{ maxHeight: Math.max(height, 220), overflow: 'auto', borderRadius: 12, border: `1px solid ${tk.cardBorder}` }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
        <thead>
          <tr>
            {table.headers.map((h, i) => (
              <th
                key={i}
                style={{
                  position: 'sticky',
                  top: 0,
                  background: tk.cardBg,
                  textAlign: i === 0 ? 'left' : 'right',
                  padding: '7px 12px',
                  color: tk.muted,
                  fontWeight: 500,
                  borderBottom: `1px solid ${tk.cardBorder}`,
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
                    padding: '6px 12px',
                    color: ci === 0 ? tk.ink : tk.muted,
                    borderBottom: `1px solid ${withAlpha(tk.surface === 'dark' ? '#ffffff' : '#000000', 0.06)}`,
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
  ) : null;

  // -------------------------------------------------------------- body
  let body: ReactNode = null;
  if (active && view === 'table') {
    body = tableView;
  } else if (active && type === 'gauge') {
    const metrics = (active.data.metrics ?? []).length
      ? active.data.metrics!
      : [{ label: opts?.kpiLabel ?? opts?.title ?? '', value: active.data.value ?? 0 } as ChartMetric];
    const max = active.data.max ?? 100;
    const colors = [tk.vivid[0], tk.vivid[3], tk.vivid[1], tk.vivid[2]];
    body = (
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(2, metrics.length)}, minmax(0, 1fr))`, gap: 12 }}>
        {metrics.map((m, i) => (
          <Card key={m.label + i} tk={tk} gap={0}>
            <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{m.label}</span>
            <ArcGauge tk={tk} kind="card" color={colors[i % colors.length]} value={(Number(m.value) / max) * 100} />
          </Card>
        ))}
      </div>
    );
  } else if (active && type === 'sparkline') {
    const metrics = active.data.metrics ?? [];
    let rising = 0;
    const risingColors = [tk.vivid[0], tk.vivid[1], tk.vivid[3], tk.vivid[5]];
    body = (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        {metrics.map((m, i) => {
          const color = trendRising(m) ? risingColors[rising++ % risingColors.length] : tk.vivid[2];
          return (
            <Card key={m.label + i} tk={tk} gap={4}>
              <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{m.label}</span>
              <span style={{ fontSize: 28, lineHeight: '34px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{metricText(m)}</span>
              {m.delta ? <span style={{ fontSize: 14, lineHeight: '20px', color: tk.positive }}>{m.delta}</span> : null}
              <Spark trend={m.trend ?? []} color={color} />
            </Card>
          );
        })}
      </div>
    );
  } else if (active && type === 'bullet') {
    const list = active.data.items ?? [];
    const unit = opts?.unit ?? '%';
    body = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {list.map((it) => {
          const max = Math.max(100, it.target ?? 0, it.value ?? 0, ...(it.ranges ?? []));
          const ranges = (it.ranges ?? []).slice().sort((a, b) => b - a);
          const sx = (v: number) => (Math.max(0, v) / max) * 320;
          return (
            <div key={it.name} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 16, lineHeight: '24px' }}>
                <span>{it.name}</span>
                <strong style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{`${it.value ?? '–'}${unit}`}</strong>
              </div>
              <svg viewBox="0 0 320 25" width="100%" style={{ display: 'block', color: tk.ink }} role="img" aria-label={`${it.name} ${it.value}${unit}`}>
                <title>{`${it.name}: ${it.value}${unit}`}</title>
                <rect x={0} y={3} width={320} height={18} rx={3} fill="currentColor" opacity={0.04} />
                {ranges.map((r, i) => (
                  <rect key={i} x={0} y={3} width={sx(r)} height={18} fill="currentColor" opacity={0.055 + i * 0.005} />
                ))}
                <rect x={0} y={8} width={sx(it.value ?? 0)} height={8} rx={2} fill={tk.vivid[0]} />
                {isNum(it.target) ? <line x1={sx(it.target)} y1={1} x2={sx(it.target)} y2={23} stroke="currentColor" strokeWidth={2} /> : null}
              </svg>
              {isNum(it.target) ? (
                <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>
                  {isZh ? `目标值：${it.target}${unit}` : `Target: ${it.target}${unit}`}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  } else if (active && type === 'dashboard') {
    const dv = dashboardView(active, state);
    const stats = computeDashboardStats(active, state);
    const names = (active.data.series ?? []).map((s) => s.name);
    body = (
      <Card tk={tk} gap={12}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {opts?.heading ? <div style={{ fontSize: 18, lineHeight: '26px', fontWeight: 600 }}>{opts.heading}</div> : null}
            {opts?.subtitle ? <div style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{opts.subtitle}</div> : null}
          </div>
          <ChartLine size={20} color={subInk(tk)} aria-hidden="true" />
        </div>
        <div
          role="tablist"
          style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 999, background: tk.controlBg, alignSelf: 'flex-start', maxWidth: '100%', overflowX: 'auto' }}
        >
          {names.map((n) => {
            const on = n === dv.series?.name;
            return (
              <button
                key={n}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setState((s) => ({ ...s, series: n }))}
                style={{
                  border: 0,
                  borderRadius: 999,
                  padding: '5px 14px',
                  fontSize: 14,
                  lineHeight: '20px',
                  fontWeight: on ? 600 : 400,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  color: on ? tk.ink : subInk(tk),
                  background: on ? (tk.surface === 'dark' ? 'rgba(255,255,255,0.14)' : '#ffffff') : 'transparent',
                  boxShadow: on && tk.surface === 'light' ? '0 1px 3px rgba(0,0,0,0.12)' : undefined,
                  transition: 'background 200ms ease',
                }}
              >
                {n}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>
            {`${dv.metric?.label ?? dv.series?.name ?? ''} · ${dv.categories[dv.index] ?? ''}`}
          </span>
          <span style={{ fontSize: 24, lineHeight: '30px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{stats.current}</span>
        </div>
        <div ref={plotRef} style={{ minWidth: 0 }}>
          {canvas}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{isZh ? '选择数据月份' : 'Select a month'}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {dv.categories.map((c, i) => {
              const on = i === dv.index;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setState((s) => ({ ...s, index: i }))}
                  style={{
                    borderRadius: 999,
                    padding: '4px 12px',
                    fontSize: 13,
                    lineHeight: '20px',
                    cursor: 'pointer',
                    border: `1px solid ${on ? 'transparent' : tk.cardBorder}`,
                    background: on ? tk.ink : 'transparent',
                    color: on ? tk.cardBg : tk.ink,
                    fontWeight: on ? 600 : 400,
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <div style={{ height: 1, background: tk.cardBorder }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
          {[
            [isZh ? '最大值' : 'Max', stats.max],
            [isZh ? '最小值' : 'Min', stats.min],
            [isZh ? '平均值' : 'Average', stats.avg],
          ].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{l}</span>
              <span style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
            </div>
          ))}
        </div>
        <button type="button" style={outlineButton(tk)} onClick={() => copy(dashboardCsv(active, state), 'csv')}>
          {copied === 'csv' ? (isZh ? '已复制' : 'Copied') : isZh ? '复制当前数据 CSV' : 'Copy current data as CSV'}
        </button>
      </Card>
    );
  } else if (active && type === 'simulator') {
    const model = simulatorModel(active);
    const c = isNum(state.concurrency) ? state.concurrency : model.defaultConcurrency;
    const at = simulateAt(model, c);
    const high = at.latency > model.warnLatency;
    body = (
      <Card tk={tk} gap={12}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {opts?.heading ? <div style={{ fontSize: 18, lineHeight: '26px', fontWeight: 600 }}>{opts.heading}</div> : null}
            {opts?.subtitle ? <div style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{opts.subtitle}</div> : null}
          </div>
          <Gauge size={20} color={subInk(tk)} aria-hidden="true" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 12, rowGap: 16 }}>
          {[
            [isZh ? 'CPU 使用率' : 'CPU Usage', at.cpu, tk.vivid[0]],
            [isZh ? '内存使用率' : 'Memory Usage', at.memory, tk.vivid[1]],
          ].map(([label, v, color]) => (
            <div key={label as string} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{label}</span>
              <ArcGauge tk={tk} kind="compact" value={v as number} color={color as string} caption={isZh ? '利用率' : 'Utilization'} />
            </div>
          ))}
        </div>
        <div style={{ height: 1, background: tk.cardBorder }} />
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{isZh ? '模拟响应延迟' : 'Simulated latency'}</span>
            <span style={{ fontSize: 24, lineHeight: '30px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{`${at.latency} ms`}</span>
          </div>
          <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: high ? tk.warning : tk.positive }}>
            {high ? (isZh ? '负载较高' : 'High load') : isZh ? '负载正常' : 'Normal load'}
          </span>
        </div>
        <div ref={plotRef} style={{ minWidth: 0 }}>
          {canvas}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, lineHeight: '20px' }}>
            <span>{isZh ? '并发 Agent 数量' : 'Concurrent agents'}</span>
            <strong style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{c}</strong>
          </div>
          <input
            type="range"
            min={1}
            max={model.maxConcurrency}
            step={1}
            value={c}
            aria-label={isZh ? '并发 Agent 数量' : 'Concurrent agents'}
            onChange={(e) => setState((s) => ({ ...s, concurrency: Number(e.target.value) }))}
            style={{ width: '100%', accentColor: tk.vivid[0] }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, lineHeight: '16px', color: subInk(tk) }}>
            <span>{isZh ? '低并发' : 'Low'}</span>
            <span>{isZh ? '高并发' : 'High'}</span>
          </div>
        </div>
        <button type="button" style={outlineButton(tk)} onClick={() => setState((s) => ({ ...s, concurrency: model.defaultConcurrency }))}>
          {isZh ? '恢复默认' : 'Reset to default'}
        </button>
      </Card>
    );
  } else if (active && type === 'donut') {
    body = (
      <Card tk={tk}>
        <div ref={plotRef} style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
          {canvas}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
            {(active.data.items ?? []).map((it, i) => {
              const total = (active.data.items ?? []).reduce((a, x) => a + (x.value ?? 0), 0) || 1;
              const color = [tk.vivid[0], tk.vivid[1], tk.vivid[8], tk.vivid[4], tk.vivid[2], tk.vivid[3]][i % 6];
              return (
                <div key={it.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, lineHeight: '20px' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 999, background: color, flex: 'none' }} />
                  <span style={{ flex: 1, minWidth: 0, color: subInk(tk) }}>{it.name}</span>
                  <strong style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                    {`${Math.round(((it.value ?? 0) / total) * 100)}%`}
                  </strong>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    );
  } else if (active) {
    const inner = (
      <>
        {type === 'calendar' ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {opts?.kpi ? <span style={{ fontSize: 28, lineHeight: '34px', fontWeight: 600 }}>{opts.kpi}</span> : null}
            {opts?.kpiLabel ? <span style={{ fontSize: 14, lineHeight: '20px', color: subInk(tk) }}>{opts.kpiLabel}</span> : null}
          </div>
        ) : type === 'line' || type === 'area' ? (
          <KpiBlock tk={tk} label={opts?.kpiLabel} value={opts?.kpi} delta={opts?.kpiDelta} native={isNative} />
        ) : null}
        <div ref={plotRef} style={{ minWidth: 0 }}>
          {canvas}
        </div>
        {legend ? <Legend tk={tk} items={legend} native={isNative} /> : null}
        {type === 'calendar' ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4, fontSize: 12, color: subInk(tk) }}>
            <span style={{ marginRight: 2 }}>{isZh ? '少' : 'Less'}</span>
            {[0.07, 0.23, 0.39, 0.55, 0.71, 0.87].map((a) => (
              <span key={a} style={{ width: 10, height: 10, borderRadius: 2, background: withAlpha(tk.vivid[2], a) }} />
            ))}
            <span style={{ marginLeft: 2 }}>{isZh ? '多' : 'More'}</span>
          </div>
        ) : null}
        {type === 'heatmap' ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 12, color: subInk(tk) }}>
            <span>{isZh ? '低' : 'Low'}</span>
            <span
              style={{
                width: 120,
                height: 8,
                borderRadius: 999,
                background: `linear-gradient(90deg, ${withAlpha(tk.vivid[0], 0.14)}, ${withAlpha(tk.vivid[0], 0.84)})`,
              }}
            />
            <span>{isZh ? '高' : 'High'}</span>
          </div>
        ) : null}
        {opts?.footnote ? <div style={{ fontSize: 13, lineHeight: '18px', color: subInk(tk) }}>{opts.footnote}</div> : null}
      </>
    );
    body = CARD_TYPES.has(type!) ? (
      <Card tk={tk} gap={type === 'calendar' ? 8 : 4}>
        {inner}
      </Card>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>{inner}</div>
    );
  }

  // Widgets and interactive cards keep the canvas ref inside their own layout;
  // for widgets there is no canvas at all.
  const toolbar =
    showControls && !compact && active ? (
      <div
        style={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          padding: 2,
          borderRadius: 999,
          background: tk.surface === 'dark' ? '#303030' : '#ffffff',
          boxShadow: tk.tooltipShadow,
          opacity: hover || menu || view === 'table' ? 1 : 0,
          pointerEvents: hover || menu || view === 'table' ? 'auto' : 'none',
          transition: 'opacity 150ms ease',
        }}
      >
        {showExport ? (
          <button type="button" onClick={handleExport} disabled={view !== 'chart'} title={isZh ? '下载 PNG 图片' : 'Download PNG'} style={pillButton(tk)}>
            <Download size={15} />
          </button>
        ) : null}
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menu}
          title={isZh ? '更多' : 'More'}
          onClick={() => setMenu((m) => !m)}
          style={pillButton(tk)}
        >
          <Ellipsis size={15} />
        </button>
        {menu ? (
          <div
            role="menu"
            style={{
              position: 'absolute',
              top: 36,
              right: 0,
              minWidth: 168,
              padding: 6,
              borderRadius: 14,
              background: tk.surface === 'dark' ? '#303030' : '#ffffff',
              boxShadow: tk.tooltipShadow,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {[
              {
                key: 'table',
                icon: <Table2 size={15} />,
                label: view === 'chart' ? (isZh ? '查看数据表' : 'View data table') : isZh ? '返回图表' : 'Back to chart',
                run: () => setView((v) => (v === 'chart' ? 'table' : 'chart')),
              },
              {
                key: 'source',
                icon: copied === 'source' ? <Check size={15} /> : <Code2 size={15} />,
                label: copied === 'source' ? (isZh ? '已复制' : 'Copied') : isZh ? '复制 OpenUI 源码' : 'Copy OpenUI source',
                run: () => copy(serializeChartToOpenUI(active), 'source'),
              },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.run();
                  if (item.key === 'table') setMenu(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  border: 0,
                  borderRadius: 8,
                  background: 'transparent',
                  color: tk.ink,
                  fontSize: 14,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = tk.controlBg)}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    ) : null;

  return (
    <div
      ref={wrapRef}
      className="vizdown-interactive-chart"
      data-chart-type={type}
      data-chart-surface={surface}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false);
        setMenu(false);
      }}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8, color: tk.ink, minWidth: 0 }}
    >
      {opts?.title ? (
        <div style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600, color: tk.ink, paddingRight: 72 }}>{opts.title}</div>
      ) : null}
      <div style={{ position: 'relative', minWidth: 0 }}>
        {toolbar}
        {body}
        {!active ? (
          <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: tk.muted }}>
            {isZh ? '等待图表数据…' : 'Waiting for chart data…'}
          </div>
        ) : null}
        {active && !renderable ? (
          <div
            style={{
              position: 'absolute',
              right: 8,
              bottom: 8,
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 12,
              color: tk.muted,
              background: tk.surface === 'dark' ? '#303030' : '#ffffff',
              boxShadow: tk.tooltipShadow,
            }}
          >
            {isZh ? '编辑中，暂保留上一次有效图表…' : 'Editing — keeping the last valid chart…'}
          </div>
        ) : null}
        {failed ? <div style={{ fontSize: 12, color: tk.muted }}>{isZh ? '图表引擎加载失败' : 'Failed to load the chart engine'}</div> : null}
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
    'Interactive data chart powered by Apache ECharts: 41 chart types (bar, line, pie, scatter, histogram, boxplot, heatmap, radar, treemap, waterfall, combo, gauge, sparkline, bullet, candlestick, funnel, sankey, sunburst, calendar, parallel, violin, density, errorBar, lollipop, slope, dashboard, simulator…). Emit only semantic data; colors, axes and layout are decided by the renderer. Tooltips, PNG export, a data-table view and source copy are built in.',
  props: interactiveChartPropsSchema,
  component: InteractiveChartView,
});
