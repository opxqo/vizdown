// Adapted from thesysdev/openui (docs/app/debug/components/panels/ValidationPanel.tsx)
// MIT License — Copyright (c) Thesys Inc.

import type { ParseResult } from '@openuidev/lang-core';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import { useT } from '@/lib/messages';

export interface EnrichedErrorItem {
  code: string;
  message: string;
  path?: string;
  component?: string;
  statementId?: string;
  hint?: string;
}

export interface ValidationOutcome {
  result: ParseResult | null;
  enriched: EnrichedErrorItem[];
  fatal: string | null;
}

export function ValidationPanel({ outcome }: { outcome: ValidationOutcome }) {
  const { result, enriched, fatal } = outcome;
  const t = useT().validation;

  if (fatal) {
    return (
      <div className="h-full overflow-auto p-4">
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs">
          <strong className="text-red-600 dark:text-red-400">{t.fatal}</strong>
          <pre className="mt-2 overflow-x-auto font-mono text-fd-foreground">{fatal}</pre>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-6 text-xs text-fd-muted-foreground">{t.empty}</div>
    );
  }

  const { meta } = result;
  const errors = enriched.length > 0 ? enriched : (meta.errors as EnrichedErrorItem[]);

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex flex-wrap gap-1.5 text-[11px]">
        <span className="rounded-md border border-fd-border bg-fd-secondary px-2 py-0.5 font-mono">
          {t.statements(meta.statementCount)}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 font-mono ${
            meta.incomplete
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
          }`}
        >
          {meta.incomplete ? t.incomplete : t.complete}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 font-mono ${
            result.root
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
          }`}
        >
          {t.root(result.root ? result.root.typeName : null)}
        </span>
        {meta.unresolved.map((u) => (
          <span
            key={u}
            className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-amber-600 dark:text-amber-400"
          >
            {t.unresolved}: {u}
          </span>
        ))}
        {meta.orphaned.map((o) => (
          <span
            key={o}
            className="rounded-md border border-fd-border bg-fd-secondary px-2 py-0.5 font-mono text-fd-muted-foreground"
          >
            {t.orphaned}: {o}
          </span>
        ))}
      </div>

      {errors.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          {t.ok}
        </div>
      ) : (
        <ul className="space-y-2">
          {errors.map((e, i) => (
            <li
              key={`${e.code}-${e.path ?? ''}-${i}`}
              className="rounded-xl border border-red-500/25 bg-red-500/5 p-3 text-xs"
            >
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                <span className="rounded bg-red-500/15 px-1.5 py-0.5 font-semibold text-red-600 dark:text-red-400">
                  {e.code}
                </span>
                {e.component ? (
                  <span className="rounded bg-fd-secondary px-1.5 py-0.5 text-fd-foreground">
                    {e.component}
                  </span>
                ) : null}
                {e.path ? <span className="text-fd-muted-foreground">{e.path}</span> : null}
                {e.statementId ? (
                  <span className="rounded bg-fd-secondary px-1.5 py-0.5 text-fd-muted-foreground">
                    {e.statementId}
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-fd-foreground">{e.message}</p>
              {e.hint ? (
                <p className="mt-1 flex items-start gap-1.5 text-[11px] text-fd-muted-foreground">
                  <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                  <span>{e.hint}</span>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
