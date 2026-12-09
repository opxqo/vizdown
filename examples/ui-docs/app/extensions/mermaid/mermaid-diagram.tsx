import { defineComponent } from '@openuidev/react-lang';
import { Check, Copy, Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useLocale } from '@/lib/messages';
import {
  mermaidDiagramPropsSchema,
  type MermaidDiagramSpec,
  type MermaidLook,
  type MermaidThemeId,
} from './schema';
import { buildMermaidConfig, resolveMermaidCardPalette } from './themes';
import './mermaid-overrides.css';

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

export function MermaidDiagramRenderer({
  spec,
  forceMode,
  compact = false,
  showControls = true,
}: {
  spec: MermaidDiagramSpec;
  forceMode?: 'light' | 'dark';
  compact?: boolean;
  showControls?: boolean;
}) {
  const locale = useLocale();
  const isZh = locale === 'zh';
  const wrapRef = useRef<HTMLDivElement>(null);
  const detectedMode = useContainerSurfaceMode(wrapRef);
  const surfaceMode = forceMode ?? detectedMode;

  const theme: MermaidThemeId = spec.options?.theme ?? 'chatgpt';
  const look: MermaidLook = spec.options?.look ?? 'classic';
  const palette = resolveMermaidCardPalette(theme, surfaceMode);

  const rawId = useId().replace(/[^a-zA-Z0-9_]/g, '');
  const renderCounter = useRef(0);

  const [svgHtml, setSvgHtml] = useState<string>('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  const code = (spec.code ?? '').trim();

  useEffect(() => {
    if (!code) {
      setStatus('error');
      setErrorMsg(isZh ? 'Mermaid 源码为空' : 'Empty Mermaid source');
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

      // Parse first so incomplete streaming DSL never destroys last good SVG
      try {
        await mermaid.parse(code);
      } catch (err) {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg(err instanceof Error ? err.message : String(err));
        }
        return;
      }

      const { svg } = await mermaid.render(domId, code);
      // Clean up any temp container Mermaid leaves behind
      const stray = document.getElementById(`d${domId}`);
      if (stray) stray.remove();

      if (!cancelled) {
        setSvgHtml(svg);
        setStatus('ready');
        setErrorMsg(null);
      }
    }).catch((err) => {
      const stray = document.getElementById(`d${domId}`);
      if (stray) stray.remove();
      if (!cancelled) {
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : String(err));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [code, theme, look, surfaceMode, rawId, isZh]);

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
        {svgHtml ? (
          <div
            className="vizdown-mermaid-canvas flex w-full items-center justify-center [&_svg]:h-auto [&_svg]:max-w-full"
            data-mermaid-theme={theme}
            data-mermaid-surface={surfaceMode}
            style={{
              isolation: 'isolate',
              transform: zoom === 1 ? undefined : `scale(${zoom})`,
              transformOrigin: 'top center',
              transition: 'transform 140ms ease',
            }}
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        ) : status === 'loading' ? (
          <div style={{ fontSize: '12px', color: palette.muted }}>
            {isZh ? '图表渲染中…' : 'Rendering Mermaid diagram…'}
          </div>
        ) : null}

        {status === 'error' ? (
          <div
            style={{
              position: svgHtml ? 'absolute' : 'static',
              right: svgHtml ? '6px' : undefined,
              bottom: svgHtml ? '6px' : undefined,
              maxWidth: svgHtml ? '260px' : '100%',
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              background: 'rgba(245, 158, 11, 0.1)',
              color: '#f59e0b',
              fontSize: '11.5px',
              lineHeight: 1.4,
            }}
          >
            {svgHtml
              ? isZh
                ? '语法编辑中，暂保留上一次有效图形…'
                : 'Editing syntax — keeping last valid diagram…'
              : `${isZh ? 'Mermaid 语法解析失败：' : 'Mermaid parse error: '}${errorMsg ?? ''}`}
          </div>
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
  return <MermaidDiagramRenderer spec={props} />;
}

export const MermaidDiagram = defineComponent({
  name: 'MermaidDiagram',
  description:
    'Declarative Mermaid diagram renderer powered by official Mermaid 12.x with 1:1 ChatGPT theme, 7 visual styles (including Hand-drawn and Neo), zoom controls, and streaming-safe fallback.',
  props: mermaidDiagramPropsSchema,
  component: MermaidDiagramView,
});
