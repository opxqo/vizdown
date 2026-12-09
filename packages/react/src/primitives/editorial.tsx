"use client";

import { defineComponent } from "@openuidev/react-lang";
import {
  archDiagramPropsSchema,
  breakdownCardPropsSchema,
  causalFlowPropsSchema,
  compareCardPropsSchema,
  kpiGridPropsSchema,
  mediaPairPropsSchema,
  sourcePillPropsSchema,
  timelineCardPropsSchema,
  trendCardPropsSchema,
  type ArchDiagramProps,
  type BreakdownCardProps,
  type CausalFlowProps,
  type CompareCardProps,
  type KpiGridProps,
  type MediaPairProps,
  type SegmentColor,
  type SourcePillProps,
  type TimelineCardProps,
  type TrendCardProps,
} from "@vizdown/spec";
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Coins,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  Layers,
  RefreshCw,
  Shield,
  TrainFront,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

/* ---------- Helpers ---------- */

function safeHttpUrl(url?: string | null): string | null {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

const SEGMENT_COLORS: Record<SegmentColor, string> = {
  slate: "var(--vz-seg-slate)",
  sage: "var(--vz-seg-sage)",
  amber: "var(--vz-seg-amber)",
  violet: "var(--vz-seg-violet)",
  coral: "var(--vz-seg-coral)",
  teal: "var(--vz-seg-teal)",
};

const SEGMENT_ORDER: SegmentColor[] = ["slate", "sage", "amber", "violet", "coral", "teal"];

const CHART_SERIES_COLORS = [
  "var(--vz-accent)",
  "var(--vz-seg-sage)",
  "var(--vz-seg-amber)",
  "var(--vz-seg-violet)",
];

const ARCH_ICONS: Record<string, LucideIcon> = {
  landmark: Landmark,
  government: Landmark,
  building: Building2,
  education: GraduationCap,
  "graduation-cap": GraduationCap,
  health: HeartPulse,
  "heart-pulse": HeartPulse,
  shield: Shield,
  security: Shield,
  users: Users,
  welfare: Users,
  infrastructure: TrainFront,
  train: TrainFront,
  coins: Coins,
  wallet: Wallet,
  database: Database,
  cpu: Cpu,
  globe: Globe,
  layers: Layers,
};

function resolveArchIcon(name?: string): LucideIcon | null {
  if (!name) return null;
  return ARCH_ICONS[name.toLowerCase().trim()] ?? null;
}

/* ---------- 8. SourcePillView (reused across cards & inline Markdown) ---------- */

export function SourcePillView({ label, url }: SourcePillProps) {
  const safe = safeHttpUrl(url);
  if (safe) {
    return (
      <a className="vz-cite-pill" href={safe} target="_blank" rel="noopener noreferrer">
        <span>{label}</span>
        <ExternalLink size={11} aria-hidden />
      </a>
    );
  }
  return <span className="vz-cite-pill">{label}</span>;
}

export const SourcePill = defineComponent({
  name: "SourcePill",
  props: sourcePillPropsSchema,
  description: "Compact rounded source citation pill for attributing institutions, reports, or links.",
  component: ({ props }) => <SourcePillView {...props} />,
});

/* ---------- 1. KpiGrid ---------- */

function KpiGridView(props: KpiGridProps) {
  const items = Array.isArray(props.items) ? props.items : [];
  if (items.length === 0) return null;

  const cols =
    typeof props.columns === "number" && props.columns >= 1 && props.columns <= 4
      ? props.columns
      : items.length === 1
        ? 1
        : items.length === 2 || items.length === 4
          ? 2
          : Math.min(items.length, 3);

  // When a title is supplied, render as a unified full-width editorial card (e.g. Unemployment 5.4% vs 3.9%).
  if (props.title) {
    return (
      <div className="vz-card-filled">
        <div className="vz-card-eyebrow">{props.title}</div>
        <div
          className="vz-kpi-unified-row"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {items.map((item, idx) => (
            <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="vz-kpi-label">{item.label}</span>
              <div className="vz-kpi-value-row">
                <span className={`vz-kpi-value${item.tone ? ` is-${item.tone}` : ""}`}>{item.value}</span>
                {item.delta ? (
                  <span className={`vz-kpi-delta is-${item.tone ?? "neutral"}`}>{item.delta}</span>
                ) : null}
              </div>
              {item.subtitle ? <span className="vz-kpi-sub">{item.subtitle}</span> : null}
            </div>
          ))}
        </div>
        {props.caption || props.source ? (
          <div className="vz-card-footer">
            {props.caption ? <span>{props.caption}</span> : null}
            {props.source ? <SourcePillView label={props.source} url={props.sourceUrl} /> : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        className="vz-kpi-grid"
        style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${cols >= 3 ? 190 : 240}px, 1fr))` }}
      >
        {items.map((item, idx) => (
          <div className="vz-kpi-card" key={idx}>
            <span className="vz-kpi-label">{item.label}</span>
            <div className="vz-kpi-value-row">
              <span className={`vz-kpi-value${item.tone ? ` is-${item.tone}` : ""}`}>{item.value}</span>
              {item.delta ? (
                <span className={`vz-kpi-delta is-${item.tone ?? "neutral"}`}>{item.delta}</span>
              ) : null}
            </div>
            {item.subtitle ? <span className="vz-kpi-sub">{item.subtitle}</span> : null}
          </div>
        ))}
      </div>
      {props.caption || props.source ? (
        <div className="vz-card-footer">
          {props.caption ? <span>{props.caption}</span> : null}
          {props.source ? <SourcePillView label={props.source} url={props.sourceUrl} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export const KpiGrid = defineComponent({
  name: "KpiGrid",
  props: kpiGridPropsSchema,
  description:
    "Displays 1–4 headline metrics in locked editorial cards (separate multi-column cards when untitled, or one unified summary card when title is provided).",
  component: ({ props }) => <KpiGridView {...props} />,
});

/* ---------- 2. TrendCard ---------- */

function computeNiceMax(rawMax: number): number {
  if (!Number.isFinite(rawMax) || rawMax <= 0) return 100;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / magnitude;
  const step = normalized <= 1.2 ? 1.2 : normalized <= 2 ? 2 : normalized <= 2.8 ? 2.8 : normalized <= 5 ? 5 : 10;
  return step * magnitude;
}

function TrendCardView(props: TrendCardProps) {
  const rows = Array.isArray(props.data) ? props.data : [];
  const yKeys = Array.isArray(props.yKeys) && props.yKeys.length > 0 ? props.yKeys : [];
  const kind = props.kind ?? "line";
  const unit = props.unit ?? "";
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    const W = 720;
    const H = 260;
    const padL = 52;
    const padR = 20;
    const padT = 16;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    let maxVal = 0;
    let minVal = 0;
    for (const row of rows) {
      for (const k of yKeys) {
        const v = Number(row[k]);
        if (Number.isFinite(v)) {
          if (v > maxVal) maxVal = v;
          if (v < minVal) minVal = v;
        }
      }
    }
    const yMax = computeNiceMax(maxVal);
    const yMin = minVal < 0 ? -computeNiceMax(Math.abs(minVal)) : 0;
    const range = Math.max(yMax - yMin, 1);

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const val = yMin + range * t;
      const y = padT + plotH - t * plotH;
      return { val: Math.round(val * 10) / 10, y };
    });

    const xAt = (idx: number) => {
      if (rows.length <= 1) return padL + plotW / 2;
      return padL + (idx / (rows.length - 1)) * plotW;
    };
    const yAt = (val: number) => padT + plotH - ((val - yMin) / range) * plotH;

    return { W, H, padL, padR, padT, padB, plotW, plotH, ticks, xAt, yAt, yMin, yMax };
  }, [rows, yKeys]);

  const maxTicks = 8;
  const xStep = Math.max(1, Math.ceil(rows.length / maxTicks));

  return (
    <div className="vz-card-outlined">
      <h3 className="vz-card-title vz-card-title-lg">{props.title}</h3>

      {Array.isArray(props.highlights) && props.highlights.length > 0 ? (
        <div className="vz-trend-highlights">
          {props.highlights.map((h, i) => (
            <div className="vz-trend-highlight" key={i}>
              <span className="vz-kpi-label">{h.label}</span>
              <span className={`vz-kpi-value${h.tone ? ` is-${h.tone}` : ""}`}>{h.value}</span>
            </div>
          ))}
        </div>
      ) : null}

      {rows.length > 0 && yKeys.length > 0 ? (
        <div className="vz-trend-chart-wrap" onMouseLeave={() => setHoverIdx(null)}>
          <svg
            className="vz-trend-svg"
            viewBox={`0 0 ${chart.W} ${chart.H}`}
            role="img"
            aria-label={props.title}
          >
            <defs>
              <linearGradient id="vz-area-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--vz-accent)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="var(--vz-accent)" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal gridlines & Y labels */}
            {chart.ticks.map((tick, i) => (
              <g key={i}>
                <line
                  x1={chart.padL}
                  y1={tick.y}
                  x2={chart.W - chart.padR}
                  y2={tick.y}
                  stroke="var(--vz-gridline)"
                  strokeWidth={1}
                />
                <text
                  x={chart.padL - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  fontSize="11.5"
                  fill="var(--vz-text-muted)"
                >
                  {tick.val}
                  {unit}
                </text>
              </g>
            ))}

            {/* X-axis labels */}
            {rows.map((row, idx) => {
              const show = idx === 0 || idx === rows.length - 1 || idx % xStep === 0;
              if (!show) return null;
              return (
                <text
                  key={idx}
                  x={chart.xAt(idx)}
                  y={chart.H - 8}
                  textAnchor="middle"
                  fontSize="11.5"
                  fill="var(--vz-text-muted)"
                >
                  {String(row[props.xKey] ?? "")}
                </text>
              );
            })}

            {/* Data series */}
            {kind === "bar"
              ? yKeys.map((key, sIdx) => {
                  const groupW = Math.min(40, (chart.plotW / Math.max(rows.length, 1)) * 0.68);
                  const barW = Math.max(6, groupW / yKeys.length - 2);
                  const color = CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                  return rows.map((row, rIdx) => {
                    const v = Number(row[key]);
                    if (!Number.isFinite(v)) return null;
                    const cx = chart.xAt(rIdx);
                    const y = chart.yAt(v);
                    const baseY = chart.yAt(Math.max(0, chart.yMin));
                    const h = Math.max(2, baseY - y);
                    const x = cx - groupW / 2 + sIdx * (barW + 2);
                    return (
                      <rect
                        key={`${key}-${rIdx}`}
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx={4}
                        fill={color}
                        opacity={hoverIdx === null || hoverIdx === rIdx ? 0.92 : 0.45}
                      />
                    );
                  });
                })
              : yKeys.map((key, sIdx) => {
                  const color = CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                  const pts = rows
                    .map((row, rIdx) => {
                      const v = Number(row[key]);
                      return Number.isFinite(v) ? { x: chart.xAt(rIdx), y: chart.yAt(v), rIdx } : null;
                    })
                    .filter((p): p is { x: number; y: number; rIdx: number } => p !== null);

                  if (pts.length === 0) return null;
                  const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
                  const baseY = chart.padT + chart.plotH;
                  const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${baseY} L${pts[0].x.toFixed(1)},${baseY} Z`;

                  return (
                    <g key={key}>
                      {kind === "area" || sIdx === 0 ? (
                        <path d={areaD} fill={sIdx === 0 ? "url(#vz-area-grad)" : "none"} />
                      ) : null}
                      <path
                        d={lineD}
                        fill="none"
                        stroke={color}
                        strokeWidth={2.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {pts.map((p) => (
                        <circle
                          key={p.rIdx}
                          cx={p.x}
                          cy={p.y}
                          r={hoverIdx === p.rIdx ? 5 : rows.length <= 12 ? 3 : 0}
                          fill={color}
                          stroke="var(--vz-bg)"
                          strokeWidth={1.8}
                        />
                      ))}
                    </g>
                  );
                })}

            {/* Hover crosshair & hit zones */}
            {hoverIdx !== null && rows[hoverIdx] ? (
              <line
                x1={chart.xAt(hoverIdx)}
                y1={chart.padT}
                x2={chart.xAt(hoverIdx)}
                y2={chart.padT + chart.plotH}
                stroke="var(--vz-border)"
                strokeDasharray="3 3"
              />
            ) : null}

            {rows.map((_, idx) => {
              const cx = chart.xAt(idx);
              const hitW = Math.max(18, chart.plotW / Math.max(rows.length, 1));
              return (
                <rect
                  key={`hit-${idx}`}
                  x={cx - hitW / 2}
                  y={chart.padT}
                  width={hitW}
                  height={chart.plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              );
            })}
          </svg>

          {hoverIdx !== null && rows[hoverIdx] ? (
            <div
              className="vz-trend-tooltip"
              style={{
                left: `${Math.min(72, Math.max(8, (chart.xAt(hoverIdx) / chart.W) * 100))}%`,
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 2 }}>{String(rows[hoverIdx][props.xKey] ?? "")}</div>
              {yKeys.map((k) => (
                <div key={k} style={{ color: "var(--vz-text-secondary)" }}>
                  {k}: <strong style={{ color: "var(--vz-text)" }}>{String(rows[hoverIdx][k] ?? "—")}{unit}</strong>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {props.source ? (
        <div className="vz-card-footer">
          <SourcePillView label={props.source} url={props.sourceUrl} />
        </div>
      ) : null}
    </div>
  );
}

export const TrendCard = defineComponent({
  name: "TrendCard",
  props: trendCardPropsSchema,
  description:
    "Editorial chart card pairing a title and optional top KPI highlights with a clean SVG line, area, or bar chart.",
  component: ({ props }) => <TrendCardView {...props} />,
});

/* ---------- 3. CausalFlow ---------- */

function CausalFlowView(props: CausalFlowProps) {
  const steps = Array.isArray(props.steps) ? props.steps : [];
  if (steps.length === 0) return null;

  return (
    <div className="vz-card-outlined">
      {props.title ? <h3 className="vz-card-title">{props.title}</h3> : null}
      <div className="vz-causal-list">
        {steps.map((raw, idx) => {
          const item = typeof raw === "string" ? { label: raw } : raw;
          const isHighlight = item.highlight ?? idx === 0;
          return (
            <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div className={`vz-causal-step${isHighlight ? " is-highlight" : ""}`}>
                <p className="vz-causal-step-label">{item.label}</p>
                {item.detail ? <p className="vz-causal-step-detail">{item.detail}</p> : null}
              </div>
              {idx < steps.length - 1 ? (
                <div className="vz-causal-arrow" aria-hidden>
                  <ArrowDown size={16} strokeWidth={1.8} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {props.cycle ? (
        <div className="vz-causal-cycle-note">
          <RefreshCw size={12} aria-hidden />
          <span>循环传导机制</span>
        </div>
      ) : null}
      {props.source ? (
        <div className="vz-card-footer">
          <SourcePillView label={props.source} />
        </div>
      ) : null}
    </div>
  );
}

export const CausalFlow = defineComponent({
  name: "CausalFlow",
  props: causalFlowPropsSchema,
  description: "Vertical causal chain or feedback cycle with stacked editorial boxes and downward connector arrows.",
  component: ({ props }) => <CausalFlowView {...props} />,
});

/* ---------- 4. TimelineCard ---------- */

function TimelineCardView(props: TimelineCardProps) {
  const events = Array.isArray(props.events) ? props.events : [];
  if (events.length === 0) return null;

  return (
    <div className="vz-card-outlined vz-card-outlined-md">
      {props.title ? <h3 className="vz-card-title">{props.title}</h3> : null}
      <ol className="vz-timeline-list">
        {events.map((ev, idx) => (
          <li className={`vz-timeline-item${ev.highlight ? " is-highlight" : ""}`} key={idx}>
            <div className="vz-timeline-rail" aria-hidden>
              <span className="vz-timeline-dot" />
              <span className="vz-timeline-line" />
            </div>
            <div className="vz-timeline-body">
              <p className="vz-timeline-head">
                <span className="vz-timeline-date">{ev.date}</span>
                {ev.title ? `：${ev.title}` : ""}
              </p>
              {ev.description ? <p className="vz-timeline-desc">{ev.description}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      {props.source ? (
        <div className="vz-card-footer">
          <SourcePillView label={props.source} url={props.sourceUrl} />
        </div>
      ) : null}
    </div>
  );
}

export const TimelineCard = defineComponent({
  name: "TimelineCard",
  props: timelineCardPropsSchema,
  description: "Vertical chronological milestone card with dot markers, connecting rail, and concise explanations.",
  component: ({ props }) => <TimelineCardView {...props} />,
});

/* ---------- 5. BreakdownCard ---------- */

function BreakdownCardView(props: BreakdownCardProps) {
  const segments = Array.isArray(props.segments) ? props.segments : [];
  const sum = segments.reduce((acc, s) => acc + (Number.isFinite(s.value) && s.value > 0 ? s.value : 0), 0);

  return (
    <div className="vz-card-filled">
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="vz-card-eyebrow">{props.title}</span>
        <div className="vz-kpi-value">{props.total}</div>
      </div>

      {segments.length > 0 && sum > 0 ? (
        <div className="vz-breakdown-bar" role="img" aria-label={`${props.title}: ${props.total}`}>
          {segments.map((seg, idx) => {
            const pct = (Math.max(0, seg.value) / sum) * 100;
            const colorKey = seg.color ?? SEGMENT_ORDER[idx % SEGMENT_ORDER.length];
            return (
              <div
                key={idx}
                className="vz-breakdown-seg"
                title={`${seg.label}: ${seg.displayValue ?? seg.value} (${pct.toFixed(1)}%)`}
                style={{ width: `${pct}%`, background: SEGMENT_COLORS[colorKey] }}
              />
            );
          })}
        </div>
      ) : null}

      <div className="vz-breakdown-legend">
        {segments.map((seg, idx) => {
          const pct = sum > 0 ? (Math.max(0, seg.value) / sum) * 100 : 0;
          const colorKey = seg.color ?? SEGMENT_ORDER[idx % SEGMENT_ORDER.length];
          return (
            <div className="vz-breakdown-row" key={idx}>
              <span className="vz-breakdown-dot" style={{ background: SEGMENT_COLORS[colorKey] }} />
              <span className="vz-breakdown-name">{seg.label}</span>
              <span className="vz-breakdown-spacer" />
              <span className="vz-breakdown-val">{seg.displayValue ?? String(seg.value)}</span>
              {sum > 0 ? <span className="vz-breakdown-pct">{Math.round(pct)}%</span> : null}
            </div>
          );
        })}
      </div>

      {props.caption || props.source ? (
        <div className="vz-card-footer">
          {props.caption ? <span>{props.caption}</span> : null}
          {props.source ? <SourcePillView label={props.source} url={props.sourceUrl} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export const BreakdownCard = defineComponent({
  name: "BreakdownCard",
  props: breakdownCardPropsSchema,
  description: "Proportional allocation card with headline total, segmented bar, and aligned legend rows.",
  component: ({ props }) => <BreakdownCardView {...props} />,
});

/* ---------- 6. ArchDiagram ---------- */

function ArchDiagramView(props: ArchDiagramProps) {
  const inputs = Array.isArray(props.inputs) ? props.inputs : [];
  const outputs = Array.isArray(props.outputs) ? props.outputs : [];

  return (
    <div className="vz-card-outlined vz-card-outlined-md">
      {props.title ? <h3 className="vz-card-title">{props.title}</h3> : null}

      {inputs.length > 0 ? (
        <div className="vz-arch-inputs">
          {inputs.map((raw, idx) => {
            const item = typeof raw === "string" ? { label: raw } : raw;
            const Icon = resolveArchIcon(item.icon);
            return (
              <div className="vz-arch-node" key={idx}>
                {Icon ? <Icon size={16} className="vz-arch-icon" aria-hidden /> : null}
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="vz-causal-arrow" aria-hidden>
        <ArrowDown size={18} strokeWidth={1.8} />
      </div>

      <div className="vz-arch-hub">{props.hub}</div>

      {outputs.length > 0 ? (
        <>
          <div className="vz-causal-arrow" aria-hidden>
            <ArrowDown size={18} strokeWidth={1.8} />
          </div>
          <div className="vz-arch-outputs">
            {outputs.map((raw, idx) => {
              const item = typeof raw === "string" ? { label: raw } : raw;
              const Icon = resolveArchIcon(item.icon);
              return (
                <div className="vz-arch-output-tile" key={idx}>
                  {Icon ? <Icon size={18} className="vz-arch-icon" strokeWidth={1.7} aria-hidden /> : null}
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </>
      ) : null}

      {props.source ? (
        <div className="vz-card-footer">
          <SourcePillView label={props.source} />
        </div>
      ) : null}
    </div>
  );
}

export const ArchDiagram = defineComponent({
  name: "ArchDiagram",
  props: archDiagramPropsSchema,
  description: "Three-tier layered flow diagram connecting an input grid through a central hub into an output icon grid.",
  component: ({ props }) => <ArchDiagramView {...props} />,
});

/* ---------- 7. CompareCard ---------- */

function CompareCardView(props: CompareCardProps) {
  const rows = Array.isArray(props.rows) ? props.rows : [];
  if (rows.length === 0) return null;

  return (
    <div className="vz-card-outlined vz-card-outlined-md">
      {props.title ? <h3 className="vz-card-title">{props.title}</h3> : null}

      <div className="vz-compare-head">
        <span>{props.leftTitle}</span>
        <span aria-hidden />
        <span className="vz-compare-head-right">{props.rightTitle}</span>
      </div>

      <div className="vz-compare-rows">
        {rows.map((row, idx) => (
          <div className="vz-compare-row" key={idx}>
            <span className="vz-compare-left">{row.left}</span>
            <span className="vz-compare-mid" aria-hidden>
              <ArrowRight size={15} strokeWidth={1.8} />
            </span>
            <span className="vz-compare-right">{row.right}</span>
          </div>
        ))}
      </div>

      {props.source ? (
        <div className="vz-card-footer">
          <SourcePillView label={props.source} />
        </div>
      ) : null}
    </div>
  );
}

export const CompareCard = defineComponent({
  name: "CompareCard",
  props: compareCardPropsSchema,
  description: "Two-column contrast matrix pairing before/after or Option A vs Option B items with directional arrows.",
  component: ({ props }) => <CompareCardView {...props} />,
});

/* ---------- 9. MediaPair ---------- */

function MediaPairView(props: MediaPairProps) {
  const items = Array.isArray(props.items) ? props.items.slice(0, 2) : [];
  if (items.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div className="vz-media-pair-grid">
        {items.map((item, idx) => (
          <figure className="vz-media-card" style={{ margin: 0 }} key={idx}>
            <div className="vz-media-frame">
              <img src={item.src} alt={item.alt ?? item.caption ?? ""} loading="lazy" referrerPolicy="no-referrer" />
            </div>
            {item.caption ? <figcaption className="vz-media-caption">{item.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      {props.caption ? <div className="vz-card-footer">{props.caption}</div> : null}
    </div>
  );
}

export const MediaPair = defineComponent({
  name: "MediaPair",
  props: mediaPairPropsSchema,
  description: "Side-by-side 2-up editorial image comparison gallery with unified caption.",
  component: ({ props }) => <MediaPairView {...props} />,
});

export const vizdownEditorialComponents = [
  KpiGrid,
  TrendCard,
  CausalFlow,
  TimelineCard,
  BreakdownCard,
  ArchDiagram,
  CompareCard,
  SourcePill,
  MediaPair,
] as const;
