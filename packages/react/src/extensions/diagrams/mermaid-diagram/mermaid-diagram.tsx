import { defineComponent, useIsStreaming } from '@openuidev/react-lang';
import { Check, Copy, Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import {
  displayPlan,
  displayState,
  getVizdownExtension,
  mermaidDiagramPropsSchema,
  type MermaidDiagramSpec,
  type MermaidLook,
  type MermaidThemeId,
} from '@vizdown/spec';
import { useVizdownLocale } from '../../../locale.js';
import { useSurface } from '../../shared/hooks.js';
import { buildMermaidConfig, resolveMermaidCardPalette } from './themes.js';
import { EditingNote, StateEmpty, StateError, StateSkeleton } from '../../shared/state-views.js';

/**
 * Serializes Mermaid initialize + render calls so concurrent cards with
 * different themes/looks never race on Mermaid's shared module state.
 */
let renderQueue: Promise<void> = Promise.resolve();

function enqueueMermaidRender<T>(task: () => Promise<T>): Promise<T> {
  const next = renderQueue.then(task, task);
  renderQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function inlineBlockSvg(markup: string, id: string): string {
  // Mermaid's sandbox result is an iframe wrapper around a UTF-8 SVG document.
  const parser = new DOMParser();
  const wrapper = parser.parseFromString(markup, 'text/html');
  const src = wrapper.querySelector('iframe')?.getAttribute('src') ?? '';
  const prefix = 'data:text/html;charset=UTF-8;base64,';
  if (wrapper.body.children.length !== 1 || !src.startsWith(prefix)) {
    throw new Error('Expected a sandboxed Mermaid diagram');
  }
  const bytes = Uint8Array.from(atob(src.slice(prefix.length)), (char) => char.charCodeAt(0));
  const doc = parser.parseFromString(new TextDecoder().decode(bytes), 'text/html');
  const svg = doc.body.firstElementChild;
  if (!(svg instanceof SVGSVGElement) || svg.id !== id || doc.body.children.length !== 1) {
    throw new Error('Expected one Mermaid SVG');
  }
  // Sandbox output bypasses Mermaid's inline sanitization. Only bring back passive
  // SVG with local references. For block diagrams we turn off HTML labels below.
  for (const element of [svg, ...svg.querySelectorAll('*')]) {
    if (element.namespaceURI !== svg.namespaceURI || /^(?:script|foreignObject|a|image|feImage|animate\w*|set)$/i.test(element.localName)) {
      throw new Error('Unexpected active content in Mermaid block SVG');
    }
    for (const { name, value } of element.attributes) {
      if (/^on/i.test(name) || (/^(?:xlink:)?href$/i.test(name) && !value.startsWith('#'))) {
        throw new Error('Unexpected external reference in Mermaid block SVG');
      }
    }
  }
  return svg.outerHTML;
}

export function MermaidDiagramRenderer({
  spec,
  forceMode,
  compact = false,
  showControls = true,
  streaming = false,
}: {
  spec: MermaidDiagramSpec;
  forceMode?: 'light' | 'dark';
  compact?: boolean;
  showControls?: boolean;
  /** From `useIsStreaming()`; only the OpenUI view knows it. */
  streaming?: boolean;
}) {
  const locale = useVizdownLocale();
  const isZh = locale === 'zh';
  const wrapRef = useRef<HTMLDivElement>(null);
  const detectedMode = useSurface(wrapRef);
  const surfaceMode = forceMode ?? detectedMode;

  const theme: MermaidThemeId = spec.options?.theme ?? 'chatgpt';
  const look: MermaidLook = spec.options?.look ?? 'classic';
  const palette = resolveMermaidCardPalette(theme, surfaceMode);

  const rawId = useId().replace(/[^a-zA-Z0-9_]/g, '');
  const renderCounter = useRef(0);

  const [svgHtml, setSvgHtml] = useState<string>('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'empty'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  const code = (spec.code ?? '').trim();

  useEffect(() => {
    if (!code) {
      setStatus('empty');
      setErrorMsg(null);
      return;
    }

    let cancelled = false;
    const seq = ++renderCounter.current;
    const domId = `vizmmd_${rawId}_${seq}`;

    enqueueMermaidRender(async () => {
      if (cancelled) return;
      const mod = await import('mermaid');
      const mermaid = mod.default;
      const cfg = buildMermaidConfig(theme, look, surfaceMode);
      mermaid.initialize(cfg);

      // Parse first so incomplete streaming DSL never destroys the last good SVG.
      const { diagramType } = await mermaid.parse(code);
      const isBlock = diagramType === 'block';
      if (isBlock) {
        // The 12.4.1 block layout serializes D3 objects for logging. An iframe
        // keeps React's cyclic document references out of those objects.
        const secure = mermaid.mermaidAPI.getSiteConfig().secure ?? [];
        mermaid.initialize({
          ...cfg,
          securityLevel: 'sandbox',
          htmlLabels: false,
          secure: [...secure, 'securityLevel', 'htmlLabels', 'themeCSS'],
        });
      }

      try {
        const { svg } = await mermaid.render(domId, code);
        if (!cancelled) {
          setSvgHtml(isBlock ? inlineBlockSvg(svg, domId) : svg);
          setStatus('ready');
          setErrorMsg(null);
        }
      } finally {
        // Discard temporary roots even if Mermaid's draw or SVG extraction fails.
        document.getElementById(`d${domId}`)?.remove();
        if (isBlock) document.getElementById(`i${domId}`)?.remove();
      }
    }).catch((err) => {
      if (!cancelled) {
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : String(err));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [code, theme, look, surfaceMode, rawId, isZh]);

  // T011 display states: loading counts as valid (the last diagram stays until the new one is drawn).
  const display = displayState({ streaming, valid: status === 'ready' || status === 'loading', empty: status === 'empty' });
  const plan = displayPlan(display, svgHtml !== '');
  const minHeight = compact ? 130 : 150;
  const errorText = `${isZh ? '语法解析失败：' : 'parse error: '}${(errorMsg ?? '').split('\n')[0]}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      ref={wrapRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '6px' : '10px',
        padding: compact ? '10px' : '14px',
        borderRadius: compact ? '12px' : '16px',
        border: `1px solid ${palette.border}`,
        background: palette.bg,
        color: palette.ink,
      }}
    >
      {spec.options?.title || (showControls && !compact) ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            minHeight: '22px',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              letterSpacing: '0.03em',
              color: palette.muted,
              fontWeight: 500,
            }}
          >
            {spec.options?.title ?? ''}
          </div>
          {showControls && !compact ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
                title={isZh ? '缩小' : 'Zoom out'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  border: `1px solid ${palette.controlBorder}`,
                  background: palette.controlBg,
                  color: palette.muted,
                  cursor: 'pointer',
                }}
              >
                <Minus size={12} />
              </button>
              <span
                style={{
                  minWidth: '38px',
                  textAlign: 'center',
                  fontSize: '11px',
                  fontVariantNumeric: 'tabular-nums',
                  color: palette.muted,
                }}
              >
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                title={isZh ? '放大' : 'Zoom in'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  border: `1px solid ${palette.controlBorder}`,
                  background: palette.controlBg,
                  color: palette.muted,
                  cursor: 'pointer',
                }}
              >
                <Plus size={12} />
              </button>
              {zoom !== 1 ? (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  title={isZh ? '重置缩放' : 'Reset zoom'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    border: `1px solid ${palette.controlBorder}`,
                    background: palette.controlBg,
                    color: palette.muted,
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={11} />
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleCopy}
                title={isZh ? '复制 Mermaid 代码' : 'Copy Mermaid code'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  border: `1px solid ${palette.controlBorder}`,
                  background: palette.controlBg,
                  color: palette.muted,
                  cursor: 'pointer',
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {plan.showError && svgHtml ? <StateError name="MermaidDiagram" message={errorText} color={palette.danger} /> : null}
      <div
        style={{
          position: 'relative',
          width: '100%',
          minHeight: compact ? '130px' : '150px',
          overflowX: 'auto',
          overflowY: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: compact ? '4px 2px' : '8px 4px',
        }}
      >
        {plan.showResult && svgHtml ? (
          <div
            className="vizdown-mermaid-canvas"
            data-mermaid-theme={theme}
            data-mermaid-surface={surfaceMode}
            data-mermaid-c4-detail={/^\s*C4(?:Component|Dynamic)\b/m.test(code) || undefined}
            style={{
              isolation: 'isolate',
              transform: zoom === 1 ? undefined : `scale(${zoom})`,
              transformOrigin: 'top center',
              transition: 'transform 140ms ease',
            }}
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        ) : null}
        {plan.showSkeleton || (plan.showResult && !svgHtml) ? (
          <StateSkeleton height={minHeight - 16} label={isZh ? 'Mermaid 图生成中' : 'Mermaid diagram loading'} />
        ) : null}
        {plan.showEmpty ? (
          <StateEmpty height={minHeight - 16} label={isZh ? '暂无数据' : 'No data'} muted={palette.muted} line={palette.controlBorder} />
        ) : null}
        {plan.showError && !svgHtml ? <StateError name="MermaidDiagram" message={errorText} color={palette.danger} style={{ width: '100%' }} /> : null}
        {plan.showEditing ? (
          <EditingNote
            label={isZh ? '语法编辑中，暂保留上一次有效图形…' : 'Editing syntax — keeping the last valid diagram…'}
            color={palette.muted}
            background={palette.bg}
            shadow={`0 0 0 1px ${palette.controlBorder}`}
          />
        ) : null}
      </div>

      {spec.options?.caption ? (
        <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: palette.muted }}>
          {spec.options.caption}
        </div>
      ) : null}
    </div>
  );
}

function MermaidDiagramView({ props }: { props: MermaidDiagramSpec }) {
  const streaming = useIsStreaming();
  return <MermaidDiagramRenderer spec={props} streaming={streaming} />;
}

export const MermaidDiagram = defineComponent({
  name: 'MermaidDiagram',
  description: getVizdownExtension('MermaidDiagram')!.description,
  props: mermaidDiagramPropsSchema,
  component: MermaidDiagramView,
});
