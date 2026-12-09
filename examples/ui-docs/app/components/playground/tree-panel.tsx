// Adapted from thesysdev/openui (docs/app/debug/components/panels/TreePanel.tsx)
// MIT License — Copyright (c) Thesys Inc.

import type { ParseResult } from '@openuidev/lang-core';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useT } from '@/lib/messages';

interface ElementNodeLike {
  type: 'element';
  typeName: string;
  props: Record<string, unknown>;
  partial?: boolean;
  statementId?: string;
}

function isElementNode(v: unknown): v is ElementNodeLike {
  return !!v && typeof v === 'object' && (v as { type?: unknown }).type === 'element';
}

function isExprLike(v: unknown): boolean {
  if (!v || typeof v !== 'object') return false;
  const t = (v as { type?: unknown }).type;
  return typeof t === 'string' && t !== 'element';
}

function safeStringify(v: unknown): string {
  try {
    const s = JSON.stringify(v);
    return s && s.length > 120 ? `${s.slice(0, 120)}…` : (s ?? String(v));
  } catch {
    return String(v);
  }
}

function PropValue({ value }: { value: unknown }) {
  if (isElementNode(value)) return <NodeView node={value} />;
  if (Array.isArray(value)) {
    if (value.some((v) => isElementNode(v))) {
      return (
        <div className="mt-1 space-y-1 border-l border-fd-border pl-3">
          {value.map((v, i) => (
            <PropValue key={i} value={v} />
          ))}
        </div>
      );
    }
    return (
      <code className="rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-[11px] text-fd-foreground">
        {safeStringify(value)}
      </code>
    );
  }
  if (isExprLike(value)) {
    return (
      <code className="rounded bg-blue-500/10 px-1.5 py-0.5 font-mono text-[11px] text-blue-600 dark:text-blue-400">
        ⟨{(value as { type: string }).type}⟩
      </code>
    );
  }
  return (
    <code className="rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-[11px] text-fd-foreground">
      {safeStringify(value)}
    </code>
  );
}

function NodeView({ node }: { node: ElementNodeLike }) {
  const [open, setOpen] = useState(true);
  const entries = Object.entries(node.props ?? {});

  return (
    <div className="text-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded px-1 py-0.5 text-left hover:bg-fd-accent"
      >
        <span className="text-fd-muted-foreground">
          {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
        </span>
        <span className="font-mono font-semibold text-fd-primary">{node.typeName}</span>
        {node.statementId ? (
          <span className="rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
            {node.statementId}
          </span>
        ) : null}
        {node.partial ? (
          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-600 dark:text-amber-400">
            partial
          </span>
        ) : null}
      </button>

      {open && entries.length > 0 ? (
        <dl className="ml-4 mt-1 space-y-1 border-l border-fd-border/70 pl-3">
          {entries.map(([k, v]) => (
            <div key={k} className="flex flex-wrap items-baseline gap-1.5">
              <dt className="font-mono text-[11px] text-fd-muted-foreground">{k}:</dt>
              <dd className="min-w-0 flex-1">
                <PropValue value={v} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

export function TreePanel({ result }: { result: ParseResult | null }) {
  const t = useT().tree;
  if (!result) {
    return <div className="p-6 text-xs text-fd-muted-foreground">{t.empty}</div>;
  }

  const state = (result as { stateDeclarations?: Record<string, unknown> }).stateDeclarations ?? {};

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      {result.root && isElementNode(result.root) ? (
        <NodeView node={result.root} />
      ) : (
        <div className="rounded-lg border border-fd-border bg-fd-secondary/40 p-4 text-xs text-fd-muted-foreground">
          {t.noRoot}
        </div>
      )}

      {Object.keys(state).length > 0 ? (
        <section className="rounded-lg border border-fd-border bg-fd-secondary/30 p-3">
          <h3 className="mb-2 text-xs font-semibold text-fd-foreground">{t.state}</h3>
          <dl className="space-y-1">
            {Object.entries(state).map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-2 text-xs">
                <dt className="font-mono text-fd-primary">${k.replace(/^\$/, '')}</dt>
                <dd>
                  <code className="rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-[11px]">
                    {safeStringify(v)}
                  </code>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  );
}
