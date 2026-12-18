import { z } from 'zod';
export type DiagramThemeId =
  | 'auto'
  | 'dark-saas'
  | 'light-minimal'
  | 'academic-mono'
  | 'blueprint'
  | 'cyberpunk-neon'
  | 'glassmorphism'
  | 'editorial-minimal'
  | 'muted-pastel';

export type ResolvedThemeId = Exclude<DiagramThemeId, 'auto'>;
export type DiagramTone = 'neutral' | 'blue' | 'purple' | 'green' | 'amber' | 'rose';
export type EdgeStyle = 'orthogonal' | 'bezier' | 'straight';

export const DIAGRAM_LAYOUTS = [
  'hierarchy',
  'flow',
  'stack',
  'radial',
  'cycle',
  'lanes',
  'sequence',
  'tree',
  'mindmap',
  'mesh',
  'neural',
  'timeline',
  'gantt',
  'funnel',
  'quadrant',
  'venn',
  'sankey',
] as const;

export type DiagramLayout = (typeof DIAGRAM_LAYOUTS)[number];

export const NODE_SHAPES = [
  'box',
  'pill',
  'circle',
  'diamond',
  'cylinder',
  'table',
  'class',
  'actor',
  'trapezoid',
] as const;

export type NodeShape = (typeof NODE_SHAPES)[number];

const toneSchema = z.enum(['neutral', 'blue', 'purple', 'green', 'amber', 'rose']);

export const diagramNodeSchema = z.object({
  id: z.string().describe('Unique node identifier referenced by edges.'),
  label: z.string().describe('Primary label rendered inside the node.'),
  sub: z.string().optional().describe('Optional subtitle, metric value, or timestamp.'),
  shape: z.enum(NODE_SHAPES).optional().describe('Visual node shape (default "box").'),
  tone: toneSchema.optional().describe('Semantic color tone.'),
  group: z.string().optional().describe('Optional parent group/lane id.'),
  badge: z.string().optional().describe('Optional index badge or stereotype (e.g. "01", "«abstract»").'),
  fields: z.array(z.string()).optional().describe('Optional field lines for table / class nodes.'),
  methods: z.array(z.string()).optional().describe('Optional method lines for class nodes.'),
  count: z.number().optional().describe('Neuron count for neural layout layers.'),
  start: z.number().optional().describe('Start offset for gantt tasks.'),
  duration: z.number().optional().describe('Duration length for gantt tasks.'),
  side: z.enum(['left', 'right']).optional().describe('Preferred branch side for mindmap nodes.'),
  branch: z.enum(['bottom']).optional().describe('Place node in a lower branch row in flow layouts (e.g. DFD store, ER child, FSM outcomes).'),
});

export const diagramEdgeSchema = z.object({
  from: z.string().describe('Source node id or group id.'),
  to: z.string().describe('Target node id or group id.'),
  label: z.string().optional().describe('Optional edge label or cardinality (e.g. "Yes", "1 : N").'),
  style: z.enum(['solid', 'dashed', 'dotted']).optional().describe('Line dash style.'),
  arrow: z
    .enum(['end', 'both', 'none', 'hollow'])
    .optional()
    .describe('Arrowhead style ("hollow" draws a UML inheritance triangle at target).'),
  tone: toneSchema.optional().describe('Optional semantic color override for this edge.'),
  weight: z.number().optional().describe('Flow weight for sankey ribbons.'),
  curve: z.enum(['auto', 'arc', 'skip']).optional().describe('Special curve routing ("skip" draws a side residual arc).'),
});

export const diagramGroupSchema = z.object({
  id: z.string().describe('Unique group or swimlane identifier.'),
  label: z.string().describe('Group header or swimlane label.'),
  tone: toneSchema.optional().describe('Optional semantic tone.'),
  style: z.enum(['dashed', 'solid', 'section', 'lane']).optional().describe('Container border style.'),
  columns: z.number().optional().describe('Grid column count for grouped items (1..4).'),
  direction: z.enum(['row', 'col']).optional().describe('Internal flow direction for grouped sub-flows.'),
});

export const diagramOptionsSchema = z
  .object({
    title: z.string().optional().describe('Optional eyebrow heading above the diagram.'),
    footer: z.string().optional().describe('Optional tracked uppercase footer inside the SVG canvas (e.g. "RESOURCE DISTRIBUTION").'),
    caption: z.string().optional().describe('Optional explanatory caption below the diagram.'),
    theme: z
      .enum([
        'auto',
        'dark-saas',
        'light-minimal',
        'academic-mono',
        'blueprint',
        'cyberpunk-neon',
        'glassmorphism',
        'editorial-minimal',
        'muted-pastel',
      ])
      .optional()
      .describe('Visual theme id (default "auto").'),
    primaryColor: z.string().optional().describe('Optional hex color overriding the primary blue tone.'),
    radius: z.number().optional().describe('Corner radius override (0..18).'),
    fillOpacity: z.number().optional().describe('Fill opacity override (0.01..0.35).'),
    strokeWidth: z.number().optional().describe('Stroke width override (0.7..2.5).'),
    edgeStyle: z.enum(['orthogonal', 'bezier', 'straight']).optional().describe('Connector routing style.'),
    ticks: z.array(z.string()).optional().describe('Axis tick labels (e.g. for gantt charts).'),
    xAxis: z.string().optional().describe('X-axis label (e.g. for quadrant matrix).'),
    yAxis: z.string().optional().describe('Y-axis label (e.g. for quadrant matrix).'),
    centerLabel: z.string().optional().describe('Center intersection or hub annotation (e.g. for venn or mesh).'),
    centerSub: z.string().optional().describe('Optional subtitle under centerLabel.'),
    startDot: z.boolean().optional().describe('Render an initial state dot before the first node.'),
  })
  .optional();

export const unifiedDiagramPropsSchema = z.object({
  layout: z.enum(DIAGRAM_LAYOUTS).describe('Unified layout algorithm controlling node & edge placement.'),
  nodes: z.array(diagramNodeSchema).describe('Semantic nodes in the diagram.'),
  edges: z.array(diagramEdgeSchema).optional().describe('Optional semantic connections between nodes or groups.'),
  groups: z.array(diagramGroupSchema).optional().describe('Optional dashed containers, sub-flows, or swimlanes.'),
  options: diagramOptionsSchema.describe('Optional title, caption, theme, axis labels, and style overrides.'),
});

export type DiagramNode = z.infer<typeof diagramNodeSchema>;
export type DiagramEdge = z.infer<typeof diagramEdgeSchema>;
export type DiagramGroup = z.infer<typeof diagramGroupSchema>;
export type DiagramOptions = NonNullable<z.infer<typeof diagramOptionsSchema>>;
export type DiagramSpec = z.infer<typeof unifiedDiagramPropsSchema>;

/* ---------- Universal SceneGraph IR (Compiled Geometry) ---------- */

export type SceneGuide =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; dashed?: boolean; opacity?: number; tone?: DiagramTone; strokeWidth?: number }
  | { kind: 'path'; d: string; tone?: DiagramTone; strokeWidth?: number; filled?: boolean; opacity?: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; rx?: number; tone?: DiagramTone; fillOpacity?: number; strokeOpacity?: number; strokeWidth?: number }
  | { kind: 'lane'; x: number; y: number; w: number; h: number; labelW: number; label: string; tone?: DiagramTone }
  | { kind: 'dot'; cx: number; cy: number; r: number }
  | { kind: 'text'; x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; size?: number; weight?: number; tone?: DiagramTone; opacity?: number };

export interface SceneGroup {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  tone?: DiagramTone;
  style: 'dashed' | 'solid' | 'section';
  centered?: boolean;
}

export interface SceneNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  shape: NodeShape;
  label: string;
  sub?: string;
  badge?: string;
  badgeStyle?: 'square';
  tone?: DiagramTone;
  fields?: string[];
  methods?: string[];
  /** For trapezoid funnel stages */
  topWidth?: number;
  bottomWidth?: number;
  /** For translucent venn circles */
  vennCircle?: { labelX: number; labelY: number };
  /** For neural network layer columns */
  neurons?: Array<{ cx: number; cy: number; r: number }>;
  /** Max width available to an external caption (e.g. neural layer labels between columns) */
  labelWidth?: number;
  /** For gantt horizontal bars */
  barLabelX?: number;
  /** For slim bar nodes with external left/right labels (sankey) */
  externalLabel?: { side: 'left' | 'right'; lines: string[]; sub?: string };
  /** Soft borderless monospace chip inside solid panels (e.g. Event Bus topics) */
  chip?: boolean;
  /** Optional geometry/style overrides from layout compiler */
  rx?: number;
  fillOpacity?: number;
  strokeOpacity?: number;
  dashed?: boolean;
  titleSize?: number;
  titleToneColor?: boolean;
  invertValueTone?: boolean;
}

export interface SceneEdge {
  id: string;
  /** Explicit SVG path when pre-routed (sankey ribbons, arcs, skip connections, fan buses) */
  path?: string;
  /** Filled ribbon mode (sankey) */
  ribbon?: boolean;
  /** Endpoint-based auto-routing when `path` is omitted */
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  axis?: 'vertical' | 'horizontal';
  label?: string;
  labelX?: number;
  labelY?: number;
  labelTone?: DiagramTone;
  labelNoBg?: boolean;
  style?: 'solid' | 'dashed' | 'dotted';
  arrow?: 'end' | 'both' | 'none' | 'hollow';
  hollowTip?: { x: number; y: number; dir: 'up' | 'down' | 'left' | 'right' };
  tone?: DiagramTone;
  opacity?: number;
  strokeWidth?: number;
  fillOpacity?: number;
}

export interface SceneOverlay {
  x: number;
  y: number;
  text: string;
  size?: number;
  weight?: number;
  anchor?: 'start' | 'middle' | 'end';
  muted?: boolean;
  tone?: DiagramTone;
  opacity?: number;
  letterSpacing?: number;
  rotate?: number;
}

export interface SceneGraph {
  /** Optional viewBox origin; negative when content had to be extended past the left/top edge. */
  x0?: number;
  y0?: number;
  width: number;
  height: number;
  guides: SceneGuide[];
  groups: SceneGroup[];
  edges: SceneEdge[];
  nodes: SceneNode[];
  overlays: SceneOverlay[];
}

export type ResolvedThemeInput = {
  theme?: DiagramThemeId;
  primaryColor?: string;
  radius?: number;
  fillOpacity?: number;
  strokeWidth?: number;
  edgeStyle?: EdgeStyle;
};
