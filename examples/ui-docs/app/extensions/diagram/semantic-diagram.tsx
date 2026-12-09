import { defineComponent } from '@openuidev/react-lang';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { compileScene } from './layout';
import { SceneSvg } from './scene-svg';
import {
  unifiedDiagramPropsSchema,
  type DiagramSpec,
} from './schema';
import { resolveDiagramStyle, type DiagramStyleOverrides } from './themes';

function useContainerSurfaceMode(ref: React.RefObject<HTMLDivElement | null>): 'light' | 'dark' {
  const [mode, setMode] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const read = () => {
      const themed = ref.current?.closest('[data-openui-theme]');
      const attr = themed?.getAttribute('data-openui-theme');
      if (attr === 'light' || attr === 'dark') {
        setMode(attr);
        return;
      }
      setMode(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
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

export function SemanticDiagramRenderer({
  spec,
  forceMode,
  compact = false,
}: {
  spec: DiagramSpec;
  forceMode?: 'light' | 'dark';
  compact?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const detectedMode = useContainerSurfaceMode(wrapRef);
  const surfaceMode = forceMode ?? detectedMode;
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const opts = spec.options;
  const overrides: DiagramStyleOverrides = {
    theme: opts?.theme,
    primaryColor: opts?.primaryColor,
    radius: opts?.radius,
    fillOpacity: opts?.fillOpacity,
    strokeWidth: opts?.strokeWidth,
    edgeStyle: opts?.edgeStyle,
  };
  const style = resolveDiagramStyle(overrides, surfaceMode);
  const scene = useMemo(() => compileScene(spec), [spec]);

  return (
    <div
      ref={wrapRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '6px' : '10px',
        padding: compact ? '8px' : '14px',
        borderRadius: compact ? '12px' : '16px',
        border: `1px solid ${style.tokens.cardBorder}`,
        background: style.tokens.bg,
        color: style.tokens.ink,
      }}
    >
      {opts?.title ? (
        <div
          style={{
            fontSize: '12px',
            letterSpacing: '0.04em',
            color: style.tokens.muted,
            fontWeight: 500,
          }}
        >
          {opts.title}
        </div>
      ) : null}

      <SceneSvg
        scene={scene}
        style={style}
        ariaLabel={opts?.title || `Semantic diagram (${spec.layout})`}
        idPrefix={`sd-${rawId}`}
      />

      {opts?.caption ? (
        <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: style.tokens.muted }}>
          {opts.caption}
        </div>
      ) : null}
    </div>
  );
}

function SemanticDiagramView({ props }: { props: DiagramSpec }) {
  return <SemanticDiagramRenderer spec={props} />;
}

export const SemanticDiagram = defineComponent({
  name: 'SemanticDiagram',
  description:
    'Unified Semantic SVG Diagram primitive: one standard schema (layout, nodes, edges?, groups?, options?) compiled into a universal SceneGraph and drawn by a single SVG engine across 8 themes.',
  props: unifiedDiagramPropsSchema,
  component: SemanticDiagramView,
});
