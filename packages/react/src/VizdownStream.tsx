"use client";

import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import { Renderer, type ActionEvent, type Library, type OpenUIError } from "@openuidev/react-lang";
import {
  extractVizFallbackMarkdown,
  isCitationHref,
  parseVizdownStream,
  stableStreamPrefix,
  transformInlineCitations,
  type ParseVizdownOptions,
  type VizBlock,
} from "@vizdown/spec";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Streamdown, type Components } from "streamdown";
import { vizdownLibrary } from "./library.js";
import { VizdownLocaleProvider, type VizdownLocale } from "./locale.js";
import { SourcePillView } from "./primitives/editorial.js";

export type VizdownTheme = "light" | "dark";

export interface VizdownStreamProps {
  /** Raw hybrid Markdown + ```viz OpenUI Lang stream content. */
  content: string;
  /** True while tokens are actively streaming from the LLM. */
  isStreaming?: boolean;
  /** Visual theme applied to both Vizdown editorial cards and OpenUI primitives. Default: "dark" */
  theme?: VizdownTheme;
  /** Display locale passed to extension components via `VizdownLocaleProvider`. Default: "en" */
  locale?: VizdownLocale;
  /** Component library passed to OpenUI <Renderer />. Defaults to `vizdownLibrary`. */
  library?: Library;
  /** Optional parse options (accepted fence languages, autoRoot). */
  parseOptions?: ParseVizdownOptions;
  /** Callback when an interactive OpenUI component emits an action (@ToAssistant, @OpenUrl, etc.). */
  onAction?: (event: ActionEvent) => void;
  /** Optional callback for non-fatal OpenUI parse diagnostics. */
  onVizError?: (blockId: string, errors: OpenUIError[]) => void;
  /** Additional CSS class on the root container. */
  className?: string;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class VizErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const markdownComponents: Components = {
  a: ({ href, children, ...rest }) => {
    const cite = isCitationHref(typeof href === "string" ? href : undefined);
    if (cite.isCite) {
      const label = typeof children === "string" ? children : String(children ?? "Source");
      return <SourcePillView label={label} url={cite.url} />;
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  },
};

function MarkdownSegment({ content, isStreaming }: { content: string; isStreaming: boolean }) {
  const transformed = useMemo(() => transformInlineCitations(content), [content]);
  return (
    <div className="vz-prose">
      <Streamdown
        mode={isStreaming ? "streaming" : "static"}
        isAnimating={isStreaming}
        parseIncompleteMarkdown={isStreaming}
        controls={false}
        components={markdownComponents}
      >
        {transformed}
      </Streamdown>
    </div>
  );
}

/**
 * Selects the OpenUI Lang code handed to `<Renderer />`: while actively streaming
 * an unclosed block, holds back any unfinished trailing statement via `stableStreamPrefix`.
 */
export function getVizRenderCode(
  block: Pick<VizBlock, "code" | "closed">,
  isStreaming: boolean,
): string {
  return isStreaming && !block.closed ? stableStreamPrefix(block.code) : block.code;
}

function VizSegment({
  block,
  library,
  isStreaming,
  onAction,
  onVizError,
}: {
  block: VizBlock;
  library: Library;
  isStreaming: boolean;
  onAction?: (event: ActionEvent) => void;
  onVizError?: (blockId: string, errors: OpenUIError[]) => void;
}) {
  const [fatalFallback, setFatalFallback] = useState(false);

  const handleError = useCallback(
    (errors: OpenUIError[]) => {
      if (errors.length > 0) {
        onVizError?.(block.id, errors);
      }
      // Only trigger fallback once the fence is closed and streaming for this block has ended
      if (block.closed && !isStreaming && errors.length > 0) {
        const hasFatal = errors.some((e) => {
          const code = String(e.code ?? "").toLowerCase();
          return (
            /syntax|unexpected|parse|unknown|no root/i.test(e.message) ||
            code.includes("syntax") ||
            code.includes("parse") ||
            code.includes("unknown")
          );
        });
        if (hasFatal) {
          setFatalFallback(true);
        }
      }
    },
    [block.closed, block.id, isStreaming, onVizError],
  );

  const fallbackMd = useMemo(() => extractVizFallbackMarkdown(block.rawCode), [block.rawCode]);
  const renderCode = useMemo(
    () => getVizRenderCode(block, isStreaming),
    [block.closed, block.code, isStreaming],
  );

  if (!renderCode.trim()) {
    return isStreaming ? <VizStreamingBadge /> : null;
  }

  if (fatalFallback && fallbackMd) {
    return (
      <div className="vz-card-outlined">
        <MarkdownSegment content={fallbackMd} isStreaming={false} />
      </div>
    );
  }

  return (
    <VizBlockGate pending={isStreaming && !block.closed} blockId={block.id} closed={block.closed}>
      <VizErrorBoundary
        fallback={
          fallbackMd ? (
            <div className="vz-card-outlined">
              <MarkdownSegment content={fallbackMd} isStreaming={false} />
            </div>
          ) : null
        }
      >
        <Renderer
          response={renderCode}
          library={library}
          isStreaming={isStreaming && !block.closed}
          onAction={onAction}
          onError={handleError}
        />
      </VizErrorBoundary>
    </VizBlockGate>
  );
}

function VizStreamingBadge() {
  return (
    <div className="vz-streaming-badge">
      <span className="vz-streaming-dot" />
      <span>正在构建可视化卡片…</span>
    </div>
  );
}

/** Selector for elements that count as visible output even without text. */
const VISIBLE_CONTENT_SELECTOR =
  'svg, canvas, img, input, textarea, select, button, [aria-busy="true"]';

/**
 * True when a rendered viz block shows something: any text, or a graphic,
 * form control or loading view. Mirrors the ui-docs Playground stage check.
 */
export function hasVisibleVizContent(
  el: Pick<Element, "textContent" | "querySelector">,
): boolean {
  return (el.textContent ?? "").trim() !== "" || el.querySelector(VISIBLE_CONTENT_SELECTOR) !== null;
}

/**
 * Whether a viz block shows the "building" placeholder instead of its render.
 * Only a block that is still streaming (unclosed) waits, and only until its
 * render first shows visible content; after that it never goes back (D5).
 */
export function shouldShowVizPlaceholder(pending: boolean, filled: boolean): boolean {
  return pending && !filled;
}

/**
 * Wraps a viz block's renderer. While the block streams and its render is still
 * empty (e.g. `root = …` was hoisted above statements not yet written), the
 * placeholder shows and the renderer mounts hidden, so the block is never blank.
 */
function VizBlockGate({
  pending,
  blockId,
  closed,
  children,
}: {
  pending: boolean;
  blockId: string;
  closed: boolean;
  children: ReactNode;
}) {
  const [filled, setFilled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || filled) return;
    const check = () => {
      if (hasVisibleVizContent(el)) setFilled(true);
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [filled]);
  const waiting = shouldShowVizPlaceholder(pending, filled);
  return (
    <>
      {waiting ? <VizStreamingBadge /> : null}
      <div
        ref={ref}
        className="vz-block"
        data-viz-block-id={blockId}
        data-viz-streaming={!closed ? "true" : "false"}
        aria-hidden={waiting || undefined}
        style={waiting ? { visibility: "hidden", height: 0, overflow: "hidden" } : undefined}
      >
        {children}
      </div>
    </>
  );
}

/**
 * VizdownStream — Hybrid streaming Markdown + OpenUI Lang infographic renderer.
 *
 * Renders editorial prose with Streamdown and progressively mounts fenced ```viz
 * blocks via OpenUI's <Renderer /> using Vizdown's extended editorial component library.
 */
export function VizdownStream({
  content,
  isStreaming = false,
  theme = "dark",
  locale = "en",
  library = vizdownLibrary,
  parseOptions,
  onAction,
  onVizError,
  className,
}: VizdownStreamProps) {
  const doc = useMemo(() => parseVizdownStream(content, parseOptions), [content, parseOptions]);

  return (
    <VizdownLocaleProvider locale={locale}>
      <ThemeProvider mode={theme}>
        <div
          className={`vz-stream${className ? ` ${className}` : ""}`}
          data-vizdown-theme={theme}
          data-theme={theme}
        >
          {doc.blocks.map((block, index) => {
            const isLast = index === doc.blocks.length - 1;
            if (block.type === "markdown") {
              return (
                <MarkdownSegment
                  key={block.id}
                  content={block.content}
                  isStreaming={isStreaming && isLast}
                />
              );
            }
            return (
              <VizSegment
                key={block.id}
                block={block}
                library={library}
                isStreaming={isStreaming && isLast}
                onAction={onAction}
                onVizError={onVizError}
              />
            );
          })}
        </div>
      </ThemeProvider>
    </VizdownLocaleProvider>
  );
}
