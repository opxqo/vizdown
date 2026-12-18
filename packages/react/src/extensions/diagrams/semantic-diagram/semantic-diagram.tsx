import { defineComponent, useIsStreaming } from '@openuidev/react-lang';
import {
  checkDiagram,
  displayPlan,
  displayState,
  getVizdownExtension,
  unifiedDiagramPropsSchema,
  type DiagramSpec,
} from '@vizdown/spec';
import { useId, useMemo, useRef, useState } from 'react';
import { useSurface } from '../../shared/hooks.js';
import { EditingNote, StateEmpty, StateError, StateSkeleton } from '../../shared/state-views.js';
import { compileScene } from './layout.js';
import { SceneSvg } from './scene-svg.js';
import { resolveDiagramStyle, type DiagramStyleOverrides } from './themes.js';

export function SemanticDiagramRenderer({
  spec,
  forceMode,
  compact = false,
  streaming = false,
}: {
  spec: DiagramSpec;
  forceMode?: 'light' | 'dark';
  compact?: boolean;
  /** From `useIsStreaming()`; only the OpenUI view knows it. */
  streaming?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const detectedMode = useSurface(wrapRef);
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
  // T011 display states. A finished diagram with problems is still drawn when it can be,
  // with the error above it; otherwise the last valid diagram is kept.
  const check = checkDiagram(spec);
  const valid = check.drawable && check.problems.length === 0;
  const lastGood = useRef<DiagramSpec | null>(null);
  if (valid) lastGood.current = spec;
  const display = displayState({ streaming, valid, empty: check.empty });
  const plan = displayPlan(display, lastGood.current !== null || check.drawable);
  // Drawable specs are drawn as they stream in; otherwise fall back to the last valid one.
  const shown = check.drawable ? spec : plan.showResult ? lastGood.current : null;
  const scene = useMemo(() => (shown ? compileScene(shown) : null), [shown]);
  const isZh = typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('zh');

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

      {plan.showError ? (
        <StateError name="SemanticDiagram" message={check.problems[0] ?? 'invalid diagram'} color={style.tokens.tones.rose.stroke} />
      ) : null}
      {scene ? (
        <div style={{ position: 'relative' }}>
          <SceneSvg
            scene={scene}
            style={style}
            ariaLabel={opts?.title || `Semantic diagram (${spec.layout})`}
            idPrefix={`sd-${rawId}`}
          />
          {plan.showEditing && !check.drawable ? (
            <EditingNote
              label={isZh ? '编辑中，暂保留上一次有效图形…' : 'Editing — keeping the last valid diagram…'}
              color={style.tokens.muted}
              background={style.tokens.bg}
              shadow={`0 0 0 1px ${style.tokens.cardBorder}`}
            />
          ) : null}
        </div>
      ) : null}
      {plan.showSkeleton ? <StateSkeleton height={compact ? 120 : 180} label={isZh ? '图形生成中' : 'Diagram loading'} /> : null}
      {plan.showEmpty ? (
        <StateEmpty height={compact ? 120 : 180} label={isZh ? '暂无数据' : 'No data'} muted={style.tokens.muted} line={style.tokens.cardBorder} />
      ) : null}

      {opts?.caption ? (
        <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: style.tokens.muted }}>
          {opts.caption}
        </div>
      ) : null}
    </div>
  );
}

function SemanticDiagramView({ props }: { props: DiagramSpec }) {
  const streaming = useIsStreaming();
  return <SemanticDiagramRenderer spec={props} streaming={streaming} />;
}

export const SemanticDiagram = defineComponent({
  name: 'SemanticDiagram',
  description: getVizdownExtension('SemanticDiagram')!.description,
  props: unifiedDiagramPropsSchema,
  component: SemanticDiagramView,
});
