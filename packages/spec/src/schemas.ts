import { z } from "zod/v4";

export const semanticToneSchema = z.enum(["neutral", "accent", "positive", "negative"]);
export type SemanticTone = z.infer<typeof semanticToneSchema>;

export const segmentColorSchema = z.enum(["slate", "sage", "amber", "violet", "coral", "teal"]);
export type SegmentColor = z.infer<typeof segmentColorSchema>;

export const kpiItemSchema = z.object({
  label: z.string(),
  value: z.string(),
  subtitle: z.string().optional(),
  delta: z.string().optional(),
  tone: semanticToneSchema.optional(),
});
export type KpiItem = z.infer<typeof kpiItemSchema>;

export const kpiGridPropsSchema = z.object({
  items: z.array(kpiItemSchema),
  title: z.string().optional(),
  caption: z.string().optional(),
  source: z.string().optional(),
  sourceUrl: z.string().optional(),
  columns: z.number().optional(),
});
export type KpiGridProps = z.infer<typeof kpiGridPropsSchema>;

export const trendHighlightSchema = z.object({
  label: z.string(),
  value: z.string(),
  tone: semanticToneSchema.optional(),
});
export type TrendHighlight = z.infer<typeof trendHighlightSchema>;

export const trendCardPropsSchema = z.object({
  title: z.string(),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
  xKey: z.string(),
  yKeys: z.array(z.string()),
  highlights: z.array(trendHighlightSchema).optional(),
  unit: z.string().optional(),
  kind: z.enum(["line", "area", "bar"]).optional(),
  source: z.string().optional(),
  sourceUrl: z.string().optional(),
});
export type TrendCardProps = z.infer<typeof trendCardPropsSchema>;

export const causalStepSchema = z.union([
  z.string(),
  z.object({
    label: z.string(),
    detail: z.string().optional(),
    highlight: z.boolean().optional(),
  }),
]);
export type CausalStep = z.infer<typeof causalStepSchema>;

export const causalFlowPropsSchema = z.object({
  steps: z.array(causalStepSchema),
  title: z.string().optional(),
  cycle: z.boolean().optional(),
  source: z.string().optional(),
});
export type CausalFlowProps = z.infer<typeof causalFlowPropsSchema>;

export const timelineEventSchema = z.object({
  date: z.string(),
  title: z.string(),
  description: z.string().optional(),
  highlight: z.boolean().optional(),
});
export type TimelineEvent = z.infer<typeof timelineEventSchema>;

export const timelineCardPropsSchema = z.object({
  events: z.array(timelineEventSchema),
  title: z.string().optional(),
  source: z.string().optional(),
  sourceUrl: z.string().optional(),
});
export type TimelineCardProps = z.infer<typeof timelineCardPropsSchema>;

export const breakdownSegmentSchema = z.object({
  label: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  color: segmentColorSchema.optional(),
});
export type BreakdownSegment = z.infer<typeof breakdownSegmentSchema>;

export const breakdownCardPropsSchema = z.object({
  title: z.string(),
  total: z.string(),
  segments: z.array(breakdownSegmentSchema),
  caption: z.string().optional(),
  source: z.string().optional(),
  sourceUrl: z.string().optional(),
});
export type BreakdownCardProps = z.infer<typeof breakdownCardPropsSchema>;

export const archNodeSchema = z.union([
  z.string(),
  z.object({
    label: z.string(),
    icon: z.string().optional(),
  }),
]);
export type ArchNode = z.infer<typeof archNodeSchema>;

export const archDiagramPropsSchema = z.object({
  inputs: z.array(archNodeSchema),
  hub: z.string(),
  outputs: z.array(archNodeSchema),
  title: z.string().optional(),
  source: z.string().optional(),
});
export type ArchDiagramProps = z.infer<typeof archDiagramPropsSchema>;

export const compareRowSchema = z.object({
  left: z.string(),
  right: z.string(),
  label: z.string().optional(),
});
export type CompareRow = z.infer<typeof compareRowSchema>;

export const compareCardPropsSchema = z.object({
  leftTitle: z.string(),
  rightTitle: z.string(),
  rows: z.array(compareRowSchema),
  title: z.string().optional(),
  source: z.string().optional(),
});
export type CompareCardProps = z.infer<typeof compareCardPropsSchema>;

export const sourcePillPropsSchema = z.object({
  label: z.string(),
  url: z.string().optional(),
});
export type SourcePillProps = z.infer<typeof sourcePillPropsSchema>;

export const mediaPairItemSchema = z.object({
  src: z.string(),
  caption: z.string().optional(),
  alt: z.string().optional(),
});
export type MediaPairItem = z.infer<typeof mediaPairItemSchema>;

export const mediaPairPropsSchema = z.object({
  items: z.array(mediaPairItemSchema),
  caption: z.string().optional(),
});
export type MediaPairProps = z.infer<typeof mediaPairPropsSchema>;

export interface PrimitiveMeta {
  name: string;
  signature: string;
  description: string;
  whenToUse: string;
}

export const VIZDOWN_PRIMITIVES: readonly PrimitiveMeta[] = [
  {
    name: "KpiGrid",
    signature:
      'KpiGrid(items: {label, value, subtitle?, delta?, tone?}[], title?, caption?, source?, sourceUrl?, columns?)',
    description:
      "Displays 1–4 high-signal headline metrics in locked editorial cards (separate multi-column cards when untitled, or one unified summary card when title is provided).",
    whenToUse: "Macro indicators, headline comparisons, key benchmarks (e.g., 89.8% NIIP, 5.4% vs 3.9% unemployment).",
  },
  {
    name: "TrendCard",
    signature:
      'TrendCard(title: string, data: Record<string, string|number>[], xKey: string, yKeys: string[], highlights?: {label, value, tone?}[], unit?, kind?: "line"|"area"|"bar", source?, sourceUrl?)',
    description:
      "Editorial chart card pairing a title and optional top KPI highlights with a clean SVG trend chart and subtle gridlines.",
    whenToUse: "Multi-period time series or trajectory shifts (e.g., Debt-to-GDP 1990–2023).",
  },
  {
    name: "CausalFlow",
    signature: 'CausalFlow(steps: (string | {label, detail?, highlight?})[], title?, cycle?: boolean, source?)',
    description:
      "Vertical causal chain or feedback loop with stacked editorial step cards and auto-routed downward connector arrows.",
    whenToUse: "Cause-and-effect sequences, transmission mechanisms, vicious/virtuous cycles (3–7 steps).",
  },
  {
    name: "TimelineCard",
    signature:
      'TimelineCard(events: {date, title, description?, highlight?}[], title?, source?, sourceUrl?)',
    description:
      "Vertical chronological milestone rail with clean dot markers, bold date + heading, and concise explanations.",
    whenToUse: "Policy milestones, historical evolutions, product roadmaps (3–8 events).",
  },
  {
    name: "BreakdownCard",
    signature:
      'BreakdownCard(title: string, total: string, segments: {label, value: number, displayValue?, color?}[], caption?, source?, sourceUrl?)',
    description:
      "Proportional allocation card with headline total, segmented horizontal bar, and aligned legend breakdown.",
    whenToUse: "Budget splits, funding allocations, market share or composition breakdowns (2–6 parts).",
  },
  {
    name: "ArchDiagram",
    signature:
      'ArchDiagram(inputs: (string | {label, icon?})[], hub: string, outputs: (string | {label, icon?})[], title?, source?)',
    description:
      "Three-tier layered flow diagram connecting an input grid through a central hub into a structured icon output grid.",
    whenToUse: "System architectures, fiscal/value flows, input → aggregator → output breakdowns.",
  },
  {
    name: "CompareCard",
    signature:
      'CompareCard(leftTitle: string, rightTitle: string, rows: {left, right, label?}[], title?, source?)',
    description:
      "Two-column contrast matrix pairing before/after or Option A vs Option B states with directional arrows.",
    whenToUse: "Regime shifts, before-vs-after transformations, two-way structural contrasts.",
  },
  {
    name: "SourcePill",
    signature: 'SourcePill(label: string, url?: string)',
    description: "Compact rounded source citation pill for attributing institutions, reports, or links.",
    whenToUse: "Inline or footer attribution of authoritative data sources.",
  },
  {
    name: "MediaPair",
    signature: 'MediaPair(items: {src, caption?, alt?}[], caption?)',
    description: "Side-by-side 2-up editorial image comparison gallery with unified caption.",
    whenToUse: "Visual contrast between two eras, states, or real image URLs provided in context.",
  },
] as const;
