import { library as intelligentUiLibrary, ThemeProvider } from '@openuidev/intelligent-ui-library';
import { Renderer, type ActionEvent, type OpenUIError } from '@openuidev/react-lang';
import { Check, ChevronDown, Copy, SquarePen, X } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { OPENUI_PROGRAMS, programCode } from '@/data/openui-programs';
import { programTitle } from '@/data/program-titles';
import { docsLibrary } from '@/extensions/library';
import { localizePath } from '@/lib/i18n';
import { useLocale, useT } from '@/lib/messages';
import { useDocumentTheme } from '@/lib/use-document-theme';
import { Segmented } from './segmented';

const CodeView = lazy(() => import('./code-view'));

/** Shared view-transition name between a preview stage and the playground canvas. */
export const STAGE_TRANSITION_NAME = 'openui-stage';

type ThemeChoice = 'auto' | 'light' | 'dark';

export interface PlaygroundEntryState {
  /** Docs page the user came from, so the playground can morph back to it. */
  from: string;
  preset: string;
}

/**
 * Renders an unmodified `@openuidev/intelligent-ui-library` program using OpenUI's
 * real `<Renderer />` and `<ThemeProvider />`, synced with Fumadocs light/dark mode.
 */
export function OpenUIPreview({ id }: { id: string }) {
  const program = OPENUI_PROGRAMS[id];
  const locale = useLocale();
  const code = programCode(program, locale);
  const t = useT();
  const location = useLocation();
  const siteTheme = useDocumentTheme();
  const stageRef = useRef<HTMLDivElement>(null);
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>('auto');
  const [notice, setNotice] = useState('');
  const [errors, setErrors] = useState<OpenUIError[]>([]);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [sourceLoaded, setSourceLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const mode = themeChoice === 'auto' ? siteTheme : themeChoice;
  const { title, note } = programTitle(id, locale);

  // Coming back from the playground: this card receives the morphing canvas.
  const returning = (location.state as { returnPreset?: string } | null)?.returnPreset === id;
  useEffect(() => {
    if (!returning || !stageRef.current) return;
    const el = stageRef.current;
    el.style.viewTransitionName = STAGE_TRANSITION_NAME;
    const timer = window.setTimeout(() => {
      el.style.viewTransitionName = '';
    }, 800);
    return () => window.clearTimeout(timer);
  }, [returning]);

  const onAction = useCallback(
    (event: ActionEvent) => {
      if (event.type === 'open_url') {
        const url = (event.params as { url?: unknown })?.url;
        if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
          window.open(url, '_blank', 'noopener,noreferrer');
        }
        return;
      }
      const ctx = (event.params as { context?: unknown })?.context;
      setNotice(`${event.humanFriendlyMessage || event.type}${ctx ? ` · ${JSON.stringify(ctx)}` : ''}`);
    },
    [],
  );

  const handleCopy = useCallback(async () => {
    if (!program) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
  }, [program]);

  if (!program) {
    return (
      <div className="my-4 rounded-xl border border-fd-border p-4 text-sm text-fd-muted-foreground">
        {t.preview.unknown}: <code>{id}</code>
      </div>
    );
  }

  const entryState: PlaygroundEntryState = { from: location.pathname, preset: program.id };

  return (
    <figure
      id={`preview-${program.id}`}
      className="vz-preview not-prose my-6 scroll-mt-24 overflow-hidden rounded-2xl border border-fd-border bg-fd-card transition-[border-color,box-shadow] duration-200 hover:border-fd-foreground/20 hover:shadow-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2.5 border-b border-fd-border px-4 py-3">
        <div className="min-w-0 flex-1 basis-60">
          <figcaption className="text-sm font-semibold leading-snug text-fd-foreground">{title}</figcaption>
          {note ? (
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-fd-muted-foreground">{note}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Segmented
            size="xs"
            ariaLabel={t.theme.label}
            value={themeChoice}
            onChange={setThemeChoice}
            options={[
              { value: 'auto', label: t.theme.auto },
              { value: 'light', label: t.theme.light },
              { value: 'dark', label: t.theme.dark },
            ]}
          />
          <Link
            to={`${localizePath('/playground', locale)}?preset=${encodeURIComponent(program.id)}`}
            state={entryState}
            prefetch="intent"
            viewTransition
            onClick={() => {
              // Only the clicked card may carry the shared name; names must be unique per page.
              if (stageRef.current) stageRef.current.style.viewTransitionName = STAGE_TRANSITION_NAME;
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-2.5 py-1 text-xs font-medium text-fd-primary-foreground transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]"
            title={t.preview.openInEditorTitle}
          >
            <SquarePen className="size-3.5" />
            {t.preview.openInEditor}
          </Link>
        </div>
      </header>

      <div
        ref={stageRef}
        data-theme={mode}
        data-openui-theme={mode}
        data-mode={mode}
        className="vz-stage px-4 py-5 sm:px-6 sm:py-6"
      >
        <ThemeProvider mode={mode}>
          <Renderer
            response={code}
            library={docsLibrary}
            isStreaming={false}
            onAction={onAction}
            onError={setErrors}
          />
        </ThemeProvider>
      </div>

      {notice ? (
        <div className="vz-bar flex items-center justify-between gap-3 border-t border-fd-border bg-fd-secondary/50 text-fd-foreground">
          <span className="min-w-0 truncate">
            <span className="mr-1.5 font-medium text-fd-muted-foreground">{t.preview.action}</span>
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label={t.preview.close}
            className="rounded p-0.5 text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {errors.length > 0 ? (
        <ul className="vz-bar space-y-0.5 border-t border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400">
          {errors.map((e, i) => (
            <li key={i}>{e.message}</li>
          ))}
        </ul>
      ) : null}

      <div className="border-t border-fd-border">
        <div className="flex items-center justify-between pr-2">
          <button
            type="button"
            aria-expanded={sourceOpen}
            onClick={() => {
              setSourceLoaded(true);
              setSourceOpen((v) => !v);
            }}
            className="flex flex-1 items-center gap-1.5 px-4 py-2.5 text-left text-xs font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            <ChevronDown
              className={`size-3.5 transition-transform duration-200 ${sourceOpen ? 'rotate-0' : '-rotate-90'}`}
            />
            {t.preview.source}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
            {copied ? t.preview.copied : t.preview.copy}
          </button>
        </div>
        <div className="vz-collapse" data-open={sourceOpen}>
          <div className="overflow-hidden">
            <div className="border-t border-fd-border bg-fd-background">
              {sourceLoaded ? (
                <Suspense
                  fallback={
                    <pre className="max-h-[420px] overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-fd-muted-foreground">
                      {code}
                    </pre>
                  }
                >
                  <CodeView code={code} dark={siteTheme === 'dark'} />
                </Suspense>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function LibraryStats() {
  const t = useT().preview.stats;
  const componentCount = Object.keys(intelligentUiLibrary.components).length;
  const functionCount = Object.keys(intelligentUiLibrary.functions).length;
  return (
    <div className="not-prose my-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-fd-border bg-fd-card p-4">
        <div className="text-xs text-fd-muted-foreground">{t.components}</div>
        <div className="mt-1 text-2xl font-semibold tabular-nums">{componentCount}</div>
      </div>
      <div className="rounded-xl border border-fd-border bg-fd-card p-4">
        <div className="text-xs text-fd-muted-foreground">{t.functions}</div>
        <div className="mt-1 text-2xl font-semibold tabular-nums">{functionCount}</div>
      </div>
      <div className="rounded-xl border border-fd-border bg-fd-card p-4">
        <div className="text-xs text-fd-muted-foreground">{t.source}</div>
        <div className="mt-1 font-mono text-xs font-medium">@openuidev/intelligent-ui-library</div>
      </div>
    </div>
  );
}
