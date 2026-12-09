import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';
import type { DiagramEdge, DiagramGroup, DiagramNode, DiagramSpec } from './diagram/schema';
import { SemanticDiagramRenderer } from './diagram/semantic-diagram';
import type { DiagramTone } from './diagram/themes';

const toneSchema = z
  .enum(['neutral', 'blue', 'purple', 'green', 'amber', 'rose'])
  .describe('Semantic accent tone: neutral, blue, purple, green, amber, or rose.');

const archItemSchema = z.object({
  title: z.string().describe('Primary label inside the node.'),
  subtitle: z.string().optional().describe('Optional secondary caption under the label.'),
  tone: toneSchema.optional().describe('Optional per-item tone override.'),
});

const archLayerSchema = z.object({
  kind: z
    .enum(['node', 'group', 'row'])
    .describe('Layer kind: "node", "group", or "row".'),
  title: z.string().optional().describe('Title for a node or group.'),
  subtitle: z.string().optional().describe('Subtitle for a node.'),
  tone: toneSchema.optional().describe('Semantic tone for this layer.'),
  columns: z.number().optional().describe('Grid column count for group layers.'),
  connector: z.enum(['arrow', 'line', 'none']).optional().describe('Incoming connector style.'),
  items: z.array(archItemSchema).optional().describe('Child nodes for group or row layers.'),
});

export const architectureDiagramPropsSchema = z.object({
  title: z.string().optional().describe('Optional eyebrow heading above the diagram.'),
  layers: z.array(archLayerSchema).describe('Ordered top-to-bottom architecture layers.'),
  caption: z.string().optional().describe('Optional explanatory caption below the diagram.'),
});

export type ArchitectureDiagramProps = z.infer<typeof architectureDiagramPropsSchema>;

/**
 * Compiles legacy/shorthand ArchitectureDiagram layers directly into the ONE
 * unified DiagramSpec so every diagram flows through compileScene -> SceneSvg.
 */
function toUnifiedSpec(props: ArchitectureDiagramProps): DiagramSpec {
  const layers = Array.isArray(props.layers)
    ? props.layers.filter((l): l is NonNullable<typeof l> => Boolean(l && typeof l === 'object'))
    : [];

  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];
  const groups: DiagramGroup[] = [];
  let prevTargets: string[] = [];

  layers.forEach((layer, idx) => {
    const tone = layer.tone as DiagramTone | undefined;
    const arrow = layer.connector === 'arrow' ? 'end' : 'none';
    const connectPrev = (targetId: string) => {
      if (layer.connector === 'none') return;
      for (const prev of prevTargets) {
        edges.push({ from: prev, to: targetId, arrow });
      }
    };

    if (layer.kind === 'group') {
      const gid = `g-${idx}`;
      groups.push({
        id: gid,
        label: layer.title ?? '',
        tone: tone ?? 'purple',
        style: 'dashed',
        columns: layer.columns ?? 2,
      });
      const items = Array.isArray(layer.items) ? layer.items : [];
      items.forEach((it, ii) => {
        nodes.push({
          id: `${gid}-${ii}`,
          label: it?.title ?? '',
          sub: it?.subtitle,
          tone: (it?.tone as DiagramTone | undefined) ?? tone ?? 'purple',
          group: gid,
        });
      });
      connectPrev(gid);
      prevTargets = [gid];
      return;
    }

    if (layer.kind === 'row') {
      const items = Array.isArray(layer.items) ? layer.items : [];
      const rowIds: string[] = [];
      items.forEach((it, ii) => {
        const nid = `r-${idx}-${ii}`;
        nodes.push({
          id: nid,
          label: it?.title ?? '',
          sub: it?.subtitle,
          tone: (it?.tone as DiagramTone | undefined) ?? tone ?? 'green',
        });
        connectPrev(nid);
        rowIds.push(nid);
      });
      prevTargets = rowIds;
      return;
    }

    const nid = `n-${idx}`;
    nodes.push({
      id: nid,
      label: layer.title ?? '',
      sub: layer.subtitle,
      tone: tone ?? 'neutral',
    });
    connectPrev(nid);
    prevTargets = [nid];
  });

  return {
    layout: 'hierarchy',
    nodes,
    edges,
    groups,
    options: {
      title: props.title,
      caption: props.caption,
      edgeStyle: 'orthogonal',
    },
  };
}

function ArchitectureDiagramView({ props }: { props: ArchitectureDiagramProps }) {
  return <SemanticDiagramRenderer spec={toUnifiedSpec(props)} />;
}

export const ArchitectureDiagram = defineComponent({
  name: 'ArchitectureDiagram',
  description:
    'Shorthand layered architecture primitive compiled into the unified SemanticDiagram engine.',
  props: architectureDiagramPropsSchema,
  component: ArchitectureDiagramView,
});
