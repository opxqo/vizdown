import { library as intelligentUiLibrary, ThemeProvider } from '@openuidev/intelligent-ui-library';
import { Renderer, type ActionEvent, type OpenUIError } from '@openuidev/react-lang';
import { VizdownLocaleProvider } from '@vizdown/react';
import { Check, Code2, Copy, Eye, FileCode2, Monitor, Moon, SquarePen, Sun, X } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { OPENUI_PROGRAMS, openuiSkin, programCode } from '@/data/openui-programs';
import { programTitle } from '@/data/program-titles';
import { docsLibrary } from '@/extensions/library';
import { localizePath } from '@/lib/i18n';
import { useLocale, useT } from '@/lib/messages';
import { useDocumentTheme } from '@/lib/use-document-theme';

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
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [codeMinHeight, setCodeMinHeight] = useState(0);
  const [sourceLoaded, setSourceLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  // OpenUI fills `$state` defaults in an effect, so prerendered HTML and the first
  // client frame would show readings computed from empty state. Mount the renderer
  // on the client only, and reveal it once it has reported its first parse result
  // (the same effect pass that initializes the state).
  const [hydrated, setHydrated] = useState(false);
  const [settled, setSettled] = useState(false);
  useEffect(() => setHydrated(true), []);

  const mode = themeChoice === 'auto' ? siteTheme : themeChoice;
  // The site theme is only known after the first effect, so the prerendered HTML and
  // the first client frame say `auto` and the stage follows the `dark` class on <html>
  // in CSS. It turns concrete in the same render that mounts the renderer.
  const stageMode = hydrated ? mode : 'auto';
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
  const themeOptions = [
    { value: 'auto' as const, label: t.theme.auto, Icon: Monitor },
    { value: 'light' as const, label: t.theme.light, Icon: Sun },
    { value: 'dark' as const, label: t.theme.dark, Icon: Moon },
  ];

  const showCode = () => {
    // Keep the frame from jumping: the code panel opens at the preview's height.
    const h = stageRef.current?.getBoundingClientRect().height ?? 0;
    setCodeMinHeight(Math.min(Math.max(h - 46, 160), 560));
    setSourceLoaded(true);
    setTab('code');
  };

  return (
    <div id={`preview-${program.id}`} className="ds-example not-prose scroll-mt-24">
      <div className="ds-preview-bar">
        <div role="tablist" aria-label={title} className="ds-seg">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => setTab('preview')}
          >
            <Eye size={14} />
            {t.preview.tabPreview}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'code'} onClick={showCode}>
            <Code2 size={14} />
            {t.preview.tabCode}
          </button>
        </div>

        <div className="ds-preview-bar__end">
          <div
            role="radiogroup"
            aria-label={t.theme.label}
            className="ds-stage-theme"
            data-disabled={tab === 'code'}
          >
            {themeOptions.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={themeChoice === value}
                aria-label={label}
                title={label}
                onClick={() => setThemeChoice(value)}
              >
                <Icon size={14} />
              </button>
            ))}
          </div>
          <span aria-hidden className="ds-sep" />
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? t.preview.copied : t.preview.copySource}
            title={copied ? t.preview.copied : t.preview.copySource}
            className="ds-icon-btn"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <Link
            to={`${localizePath('/playground', locale)}?preset=${encodeURIComponent(program.id)}`}
            state={entryState}
            prefetch="intent"
            viewTransition
            onClick={() => {
              // Only the clicked card may carry the shared name; names must be unique per page.
              if (stageRef.current) stageRef.current.style.viewTransitionName = STAGE_TRANSITION_NAME;
            }}
            className="ds-btn ds-btn--primary"
            title={t.preview.openInEditorTitle}
            aria-label={t.preview.openInEditor}
          >
            <SquarePen size={14} />
            <span className="ds-hide-sm">{t.preview.openInEditor}</span>
          </Link>
        </div>
      </div>

      <div hidden={tab !== 'preview'}>
        <div
          ref={stageRef}
          data-theme={stageMode}
          data-openui-theme={stageMode}
          data-openui-skin={openuiSkin(program.id)}
          data-mode={stageMode}
          className="ds-stage"
        >
          {hydrated ? (
            <div style={settled ? undefined : { visibility: 'hidden' }}>
              <VizdownLocaleProvider locale={locale}>
                <ThemeProvider mode={mode}>
                  <Renderer
                    response={code}
                    library={docsLibrary}
                    isStreaming={false}
                    onAction={onAction}
                    onError={setErrors}
                    onParseResult={() => setSettled(true)}
                  />
                </ThemeProvider>
              </VizdownLocaleProvider>
            </div>
          ) : (
            <div aria-busy="true" className="vz-skeleton" style={{ height: 160, borderRadius: 16 }} />
          )}
        </div>

        {notice ? (
          <div className="ds-example__bar">
            <span className="min-w-0 truncate">
              <span className="mr-1.5 font-medium text-fd-muted-foreground">{t.preview.action}</span>
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label={t.preview.close}
              className="ds-icon-btn"
              style={{ width: 22, height: 22 }}
            >
              <X size={13} />
            </button>
          </div>
        ) : null}

        {errors.length > 0 ? (
          <ul className="ds-example__bar ds-example__bar--error block space-y-0.5">
            {errors.map((e, i) => (
              <li key={i}>{e.message}</li>
            ))}
          </ul>
        ) : null}
      </div>

      {sourceLoaded ? (
        <div hidden={tab !== 'code'} className="ds-code vz-fade-in">
          <div className="ds-code__head">
            <span className="ds-code__file">
              <FileCode2 size={14} />
              {program.id}.openui
            </span>
            <button type="button" onClick={handleCopy} className="ds-btn ds-btn--ghost" style={{ height: 28, fontSize: 12.5 }}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? t.preview.copied : t.preview.copy}
            </button>
          </div>
          <div className="ds-code__body" style={{ minHeight: codeMinHeight }}>
            <Suspense fallback={<pre className="ds-code__fallback">{code}</pre>}>
              <CodeView code={code} dark={siteTheme === 'dark'} maxHeight="560px" />
            </Suspense>
          </div>
        </div>
      ) : null}
      {note ? <p className="ds-example__note">{note}</p> : null}
    </div>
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
