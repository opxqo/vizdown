import { defineComponent, useIsStreaming } from '@openuidev/react-lang';
import { useMemo, useRef, type ReactNode } from 'react';
import { z } from 'zod';
import { checkMeter, formatWithUnit, getVizdownExtension, type MeterSpec } from '@vizdown/spec';
import { useVizdownLocale } from '../../../locale.js';
import { resolveChartTokens, type ChartTokens } from '../interactive-chart/themes.js';
import { useHydrated, useSurface } from '../../shared/hooks.js';
import { StateEmpty, StateError, StateSkeleton } from '../../shared/state-views.js';

function toneColor(tk: ChartTokens, tone: MeterSpec['tone']): string {
  if (tone === 'success') return tk.positive;
  if (tone === 'warning') return tk.warning;
  if (tone === 'danger') return tk.negative;
  return tk.vivid[0];
}

function MeterArc({ spec, tk }: { spec: MeterSpec; tk: ChartTokens }) {
  const min = spec.min ?? 0;
  const ratio = (spec.value - min) / (spec.max - min);
  const share = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : spec.value > min ? 1 : 0;
  const [w, h, r, cy, sw] = [160, 100, 64, 84, 12];
  const x0 = w / 2 - r;
  const x1 = w / 2 + r;
  const d = `M${x0} ${cy} A${r} ${r} 0 0 1 ${x1} ${cy}`;
  const reading = formatWithUnit(spec.value, spec.unit);
  const color = toneColor(tk, spec.tone);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      style={{ display: 'block', maxWidth: 220, margin: '0 auto', color: tk.ink }}
      role="img"
      aria-label={`${spec.label} ${reading}`}
    >
      <path d={d} stroke="currentColor" opacity={0.08} strokeWidth={sw} strokeLinecap="round" fill="none" />
      <path
        d={d}
        pathLength={100}
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={`${share * 100} 100`}
        strokeLinecap="round"
        fill="none"
        opacity={share === 0 ? 0 : 1}
        style={{ transition: 'stroke-dasharray 320ms ease, stroke 200ms ease' }}
      />
      <text
        x={w / 2}
        y={cy - 8}
        textAnchor="middle"
        fontSize={reading.length > 7 ? 20 : 24}
        fontWeight={600}
        fill="currentColor"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {reading}
      </text>
      <text x={x0} y={cy + 15} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.55}>
        {formatWithUnit(min, spec.unit)}
      </text>
      <text x={x1} y={cy + 15} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.55}>
        {formatWithUnit(spec.max, spec.unit)}
      </text>
    </svg>
  );
}

function MeterView({ raw }: { raw: unknown }) {
  const isZh = useVizdownLocale() === 'zh';
  const ref = useRef<HTMLDivElement>(null);
  const surface = useSurface(ref);
  const streaming = useIsStreaming();
  const hydrated = useHydrated();
  const checked = hydrated ? checkMeter(raw, streaming) : ({ status: 'pending' } as const);
  const tk = useMemo(() => resolveChartTokens('chatgpt', surface), [surface]);
  const title = checked.status === 'ready' ? checked.spec.label : (raw as { label?: unknown } | null)?.label;

  let body: ReactNode;
  if (checked.status === 'ready') body = <MeterArc spec={checked.spec} tk={tk} />;
  else if (checked.status === 'invalid') body = <StateError name="Meter" message={checked.message} color={tk.negative} />;
  else if (checked.status === 'empty') body = <StateEmpty height={96} label={isZh ? '暂无数据' : 'No data'} muted={tk.muted} line={tk.grid} />;
  else body = <StateSkeleton height={96} label={hydrated ? (isZh ? '等待数据' : 'Waiting for data') : undefined} />;

  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      {typeof title === 'string' && title && checked.status !== 'pending' ? (
        <span style={{ fontSize: 13, lineHeight: '18px', opacity: 0.7 }}>{title}</span>
      ) : null}
      {body}
    </div>
  );
}

// The props schema accepts anything on purpose: OpenUI drops a component whose
// literal arguments fail its static type check, which would leave no trace on the
// page. The component validates strictly itself and shows a local error instead.
export const Meter = defineComponent({
  name: 'Meter',
  props: z.object({
    spec: z.unknown().optional(),
  }),
  description: getVizdownExtension('Meter')!.description,
  component: ({ props }) => <MeterView raw={props.spec} />,
});
