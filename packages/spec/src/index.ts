export {
  archDiagramPropsSchema,
  archNodeSchema,
  breakdownCardPropsSchema,
  breakdownSegmentSchema,
  causalFlowPropsSchema,
  causalStepSchema,
  compareCardPropsSchema,
  compareRowSchema,
  kpiGridPropsSchema,
  kpiItemSchema,
  mediaPairItemSchema,
  mediaPairPropsSchema,
  segmentColorSchema,
  semanticToneSchema,
  sourcePillPropsSchema,
  timelineCardPropsSchema,
  timelineEventSchema,
  trendCardPropsSchema,
  trendHighlightSchema,
  VIZDOWN_PRIMITIVES,
} from "./schemas.js";
export type {
  ArchDiagramProps,
  ArchNode,
  BreakdownCardProps,
  BreakdownSegment,
  CausalFlowProps,
  CausalStep,
  CompareCardProps,
  CompareRow,
  KpiGridProps,
  KpiItem,
  MediaPairItem,
  MediaPairProps,
  PrimitiveMeta,
  SegmentColor,
  SemanticTone,
  SourcePillProps,
  TimelineCardProps,
  TimelineEvent,
  TrendCardProps,
  TrendHighlight,
} from "./schemas.js";

export {
  extractVizFallbackMarkdown,
  isCitationHref,
  normalizeVizCode,
  parseVizdownStream,
  transformInlineCitations,
} from "./parser.js";
export type {
  InlineCitation,
  MarkdownBlock,
  ParseVizdownOptions,
  VizBlock,
  VizdownBlock,
  VizdownDocument,
  VizFenceLang,
} from "./parser.js";

export { buildVizdownSystemPrompt } from "./prompt.js";
export type { VizdownPromptOptions } from "./prompt.js";

export { stableStreamPrefix } from "./stream-tail.js";

export {
  getVizdownExtension,
  VIZDOWN_EXTENSION_CATEGORIES,
  VIZDOWN_EXTENSION_STATUSES,
  VIZDOWN_EXTENSIONS,
} from "./extensions/catalog.js";
export type {
  VizdownExtensionCategory,
  VizdownExtensionEntry,
  VizdownExtensionName,
  VizdownExtensionStatus,
} from "./extensions/catalog.js";

export { displayPlan, displayState } from "./extensions/display-state.js";
export type { DisplayState } from "./extensions/display-state.js";

export {
  firstIssue,
  formatWithUnit,
  isNil,
  isObject,
  label,
  NUM_LIMIT,
  num,
  unit,
} from "./extensions/spec-check.js";
export type { Checked } from "./extensions/spec-check.js";

export {
  CHART_THEMES,
  CHART_TYPES,
  chartDataSchema,
  chartOptionsSchema,
  interactiveChartPropsSchema,
} from "./extensions/interactive-chart/schema.js";
export type {
  ChartData,
  ChartItem,
  ChartMetric,
  ChartOptions,
  ChartSeries,
  ChartThemeId,
  ChartType,
  InteractiveChartSpec,
} from "./extensions/interactive-chart/schema.js";
export { isEmptyChartData, isRenderable } from "./extensions/interactive-chart/validity.js";

export {
  checkPlot,
  MAX_LAYERS,
  MAX_ROWS,
  plotLayerSchema,
  plotSpecSchema,
} from "./extensions/plot/schema.js";
export type { PlotLayer, PlotSpec } from "./extensions/plot/schema.js";

export { checkMeter, meterShape, meterSpecSchema } from "./extensions/meter/schema.js";
export type { MeterSpec } from "./extensions/meter/schema.js";

export {
  DIAGRAM_LAYOUTS,
  diagramEdgeSchema,
  diagramGroupSchema,
  diagramNodeSchema,
  diagramOptionsSchema,
  NODE_SHAPES,
  unifiedDiagramPropsSchema,
} from "./extensions/semantic-diagram/schema.js";
export type {
  DiagramEdge,
  DiagramGroup,
  DiagramLayout,
  DiagramNode,
  DiagramOptions,
  DiagramSpec,
  DiagramThemeId,
  DiagramTone,
  EdgeStyle,
  NodeShape,
  ResolvedThemeId,
  ResolvedThemeInput,
  SceneEdge,
  SceneGraph,
  SceneGroup,
  SceneGuide,
  SceneNode,
  SceneOverlay,
} from "./extensions/semantic-diagram/schema.js";
export { checkDiagram } from "./extensions/semantic-diagram/validate.js";
export type { DiagramCheck } from "./extensions/semantic-diagram/validate.js";

export {
  MERMAID_LOOKS,
  MERMAID_THEMES,
  mermaidDiagramPropsSchema,
  mermaidOptionsSchema,
} from "./extensions/mermaid-diagram/schema.js";
export type {
  MermaidDiagramSpec,
  MermaidLook,
  MermaidOptions,
  MermaidThemeId,
} from "./extensions/mermaid-diagram/schema.js";

export {
  buttonSizeSchema,
  buttonVariantSchema,
  copyButtonPropsSchema,
  downloadButtonPropsSchema,
} from "./extensions/utilities/schemas.js";
export { JSON_LIMIT, toJsonText } from "./extensions/utilities/json.js";
