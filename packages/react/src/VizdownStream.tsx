"use client";

import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import { Renderer, type ActionEvent, type Library, type OpenUIError } from "@openuidev/react-lang";
import {
  extractVizFallbackMarkdown,
  isCitationHref,
  parseVizdownStream,
  transformInlineCitations,
  type ParseVizdownOptions,
  type VizBlock,
} from "@vizdown/spec";
import { Component, useCallback, useMemo, useState, type ReactNode } from "react";
import { Streamdown, type Components } from "streamdown";
import { vizdownLibrary } from "./library.js";
import { SourcePillView } from "./primitives/editorial.js";

export type VizdownTheme = "light" | "dark";

export interface VizdownStreamProps {
  /** Raw hybrid Markdown + ```viz OpenUI Lang stream content. */
  content: string;
  /** True while tokens are actively streaming from the LLM. */
  isStreaming?: boolean;
  /** Visual theme applied to both Vizdown editorial cards and OpenUI primitives. Default: "dark" */
  theme?: VizdownTheme;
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

  if (!block.code.trim()) {
    return isStreaming ? (
      <div className="vz-streaming-badge">
        <span className="vz-streaming-dot" />
        <span>正在构建可视化卡片…</span>
      </div>
    ) : null;
  }

  if (fatalFallback && fallbackMd) {
    return (
      <div className="vz-card-outlined">
        <MarkdownSegment content={fallbackMd} isStreaming={false} />
      </div>
    );
  }

  return (
    <div className="vz-block" data-viz-block-id={block.id} data-viz-streaming={!block.closed ? "true" : "false"}>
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
          response={block.code}
          library={library}
          isStreaming={isStreaming && !block.closed}
          onAction={onAction}
          onError={handleError}
        />
      </VizErrorBoundary>
    </div>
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
  library = vizdownLibrary,
  parseOptions,
  onAction,
  onVizError,
  className,
}: VizdownStreamProps) {
  const doc = useMemo(() => parseVizdownStream(content, parseOptions), [content, parseOptions]);

  return (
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
  );
}
