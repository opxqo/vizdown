import { defineComponent, useIsStreaming } from '@openuidev/react-lang';
import type { EChartsType } from 'echarts';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { z } from 'zod';
import { checkPlot, getVizdownExtension } from '@vizdown/spec';
import { useVizdownLocale } from '../../../locale.js';
import { resolveChartTokens } from '../interactive-chart/themes.js';
import { useHydrated, useSurface } from '../../shared/hooks.js';
import { StateEmpty, StateError, StateSkeleton } from '../../shared/state-views.js';
import { compilePlotOption } from './plot-option.js';

type EChartsModule = typeof import('echarts');
let echartsPromise: Promise<EChartsModule> | null = null;
const loadECharts = () => (echartsPromise ??= import('echarts'));

const PLOT_HEIGHT = 220;

function PlotView({ raw }: { raw: unknown }) {
  const isZh = useVizdownLocale() === 'zh';
  const ref = useRef<HTMLDivElement>(null);
  const [canvas, setCanvas] = useState<HTMLDivElement | null>(null);
  const chartRef = useRef<EChartsType | null>(null);
  const [ready, setReady] = useState(false);
  const surface = useSurface(ref);
  const streaming = useIsStreaming();
  const hydrated = useHydrated();
  const checked = hydrated ? checkPlot(raw, streaming) : ({ status: 'pending' } as const);
  const tk = useMemo(() => resolveChartTokens('chatgpt', surface), [surface]);
  const specKey = checked.status === 'ready' ? JSON.stringify(checked.spec) : '';
  const option = useMemo(
    () => (checked.status === 'ready' ? compilePlotOption(checked.spec, tk) : null),
    // specKey captures the spec by value; tk follows the surface.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [specKey, tk],
  );
  const structure = useRef('');
  const showCanvas = checked.status === 'ready';

  // The canvas only exists while there is something to draw, and ECharts starts
  // once it has a real size, so it never measures a hidden or zero-width box.
  useEffect(() => {
    if (!canvas) return;
    let disposed = false;
    const start = () => {
      if (chartRef.current || disposed || canvas.clientWidth === 0 || canvas.clientHeight === 0) return;
      loadECharts().then((echarts) => {
        if (disposed || chartRef.current || canvas.clientWidth === 0 || canvas.clientHeight === 0) return;
        chartRef.current = echarts.init(canvas, undefined, { renderer: 'canvas' });
        setReady(true);
      });
    };
    const ro = new ResizeObserver(() => {
      if (chartRef.current) chartRef.current.resize();
      else start();
    });
    ro.observe(canvas);
    start();
    return () => {
      disposed = true;
      ro.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
      structure.current = '';
      setReady(false);
    };
  }, [canvas]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!ready || !chart || !option) return;
    // Same layers and axes: morph the series in place, so a slider glides.
    const shape = `${surface}|${JSON.stringify(option.xAxis)}|${JSON.stringify(option.yAxis)}`;
    try {
      if (shape !== structure.current) {
        chart.setOption(option, { notMerge: true });
        structure.current = shape;
      } else {
        chart.setOption(option, { replaceMerge: ['series'] });
      }
    } catch {
      /* keep the last good frame */
    }
  }, [ready, option, surface]);

  const title = checked.status === 'ready' ? checked.spec.title : (raw as { title?: unknown } | null)?.title;

  let body: ReactNode = null;
  if (checked.status === 'invalid') body = <StateError name="Plot" message={checked.message} color={tk.negative} />;
  else if (checked.status === 'empty') body = <StateEmpty height={PLOT_HEIGHT} label={isZh ? '暂无数据' : 'No data'} muted={tk.muted} line={tk.grid} />;
  else if (checked.status === 'pending') body = <StateSkeleton height={PLOT_HEIGHT} label={hydrated ? (isZh ? '等待数据' : 'Waiting for data') : undefined} />;

  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      {typeof title === 'string' && title && checked.status !== 'pending' ? (
        <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>{title}</span>
      ) : null}
      {body}
      {showCanvas ? (
        <div
          ref={setCanvas}
          role="img"
          aria-label={typeof title === 'string' && title ? title : 'Plot'}
          style={{ height: PLOT_HEIGHT, width: '100%' }}
        />
      ) : null}
    </div>
  );
}

export const Plot = defineComponent({
  name: 'Plot',
  props: z.object({
    spec: z.unknown().optional(),
  }),
  description: getVizdownExtension('Plot')!.description,
  component: ({ props }) => <PlotView raw={props.spec} />,
});
