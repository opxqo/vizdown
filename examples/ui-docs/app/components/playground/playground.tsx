import { ThemeProvider } from '@openuidev/intelligent-ui-library';
import { createParser, enrichErrors, type ParseResult } from '@openuidev/lang-core';
import { Renderer, type ActionEvent, type OpenUIError } from '@openuidev/react-lang';
import {
  ArrowLeft,
  Check,
  Copy,
  Ellipsis,
  Monitor,
  Pause,
  Play,
  Share2,
  Smartphone,
  Square,
  StepForward,
  Tablet,
  Undo2,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { OPENUI_PROGRAMS, programCode } from '@/data/openui-programs';
import { programTitle } from '@/data/program-titles';
import { docsLibrary } from '@/extensions/library';
import { localizePath } from '@/lib/i18n';
import { useLocale, useT } from '@/lib/messages';
import { useDocumentTheme } from '@/lib/use-document-theme';
import { STAGE_TRANSITION_NAME, type PlaygroundEntryState } from '../openui-preview';
import { Segmented } from '../segmented';
import type { ComponentDefs } from '@/lib/editor/hover';
import { EditorPane } from './editor-pane';
import { RenderErrorBoundary } from './render-error-boundary';
import { TreePanel } from './tree-panel';
import { usePlayback } from './use-playback';
import { ValidationPanel, type EnrichedErrorItem, type ValidationOutcome } from './validation-panel';

type OutputTab = 'render' | 'validation' | 'tree' | 'json';
type ViewportMode = 'full' | '768' | '390';
type ThemeChoice = 'auto' | 'light' | 'dark';

const OUTPUT_TABS: readonly OutputTab[] = ['render', 'validation', 'tree', 'json'];

/** 28px square toolbar button. */
const ICON_BUTTON_BASE =
  'size-7 shrink-0 items-center justify-center rounded-md border border-fd-border bg-fd-background text-fd-foreground transition-colors hover:bg-fd-accent disabled:pointer-events-none disabled:opacity-40';
const ICON_BUTTON = `inline-flex ${ICON_BUTTON_BASE}`;

const DEFAULT_PRESET_ID = 'analytics';
const PRESET_LIST = Object.values(OPENUI_PROGRAMS);
const EXTENSION_PREFIXES = ['ext-', 'diag-', 'mmd-', 'chart-'];
const isExtensionPreset = (id: string) => EXTENSION_PREFIXES.some((prefix) => id.startsWith(prefix));
const EXTENSION_PRESETS = PRESET_LIST.filter((p) => isExtensionPreset(p.id));
const BUILTIN_PRESETS = PRESET_LIST.filter((p) => !isExtensionPreset(p.id));
const SPEEDS = [0.5, 1, 2, 4] as const;

const LIBRARY_SCHEMA = docsLibrary.toJSONSchema();
const LIBRARY_PARSER = createParser(LIBRARY_SCHEMA);
const COMPONENT_NAMES = Object.keys(docsLibrary.components);
const COMPONENT_DEFS =
  ((LIBRARY_SCHEMA as { $defs?: ComponentDefs }).$defs ?? null) as ComponentDefs | null;

function useNarrowViewport(): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return narrow;
}

function encodeCodeHash(source: string): string {
  const bytes = new TextEncoder().encode(source);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeCodeHash(encoded: string): string | null {
  try {
    const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function runValidation(source: string): ValidationOutcome {
  if (!source.trim()) {
    return { result: null, enriched: [], fatal: null };
  }
  try {
    const result: ParseResult = LIBRARY_PARSER.parse(source);
    let enriched: EnrichedErrorItem[] = [];
    try {
      const rawErrors = result.meta?.errors ?? [];
      if (rawErrors.length > 0 && typeof enrichErrors === 'function') {
        enriched = enrichErrors(rawErrors, LIBRARY_SCHEMA, COMPONENT_NAMES) as EnrichedErrorItem[];
      }
    } catch {
      enriched = (result.meta?.errors ?? []) as EnrichedErrorItem[];
    }
    return { result, enriched, fatal: null };
  } catch (err) {
    return {
      result: null,
      enriched: [],
      fatal: err instanceof Error ? err.message : String(err),
    };
  }
}

export function OpenUIPlayground() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const locale = useLocale();
  const t = useT().playground;
  const themeLabels = useT().theme;
  const entry = location.state as PlaygroundEntryState | null;
  const requestedPreset = searchParams.get('preset');
  const initialPresetId =
    requestedPreset && OPENUI_PROGRAMS[requestedPreset] ? requestedPreset : DEFAULT_PRESET_ID;

  const [presetId, setPresetId] = useState<string>(initialPresetId);
  const [code, setCode] = useState<string>(programCode(OPENUI_PROGRAMS[initialPresetId], locale));
  const [tab, setTab] = useState<OutputTab>('render');
  const [viewport, setViewport] = useState<ViewportMode>('full');
  const [previewTheme, setPreviewTheme] = useState<ThemeChoice>('auto');
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const [runtimeErrors, setRuntimeErrors] = useState<OpenUIError[]>([]);
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [formState, setFormState] = useState<Record<string, unknown>>({});

  const siteTheme = useDocumentTheme();
  const narrow = useNarrowViewport();
  const resolvedPreviewMode = previewTheme === 'auto' ? siteTheme : previewTheme;

  const playback = usePlayback(code);
  const playbackActive =
    playback.state.status === 'playing' || playback.state.status === 'paused';
  const isStreaming = playback.state.status === 'playing';
  const displayedCode = playbackActive ? playback.state.prefix : code;

  // Hydrate shared code from URL hash on client mount (#code=...)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#code=')) {
      const decoded = decodeCodeHash(hash.slice('#code='.length));
      if (decoded !== null) {
        setCode(decoded);
      }
    }
  }, []);

  // Sync preset when URL query ?preset=... changes
  useEffect(() => {
    if (requestedPreset && OPENUI_PROGRAMS[requestedPreset] && requestedPreset !== presetId) {
      setPresetId(requestedPreset);
      setCode(programCode(OPENUI_PROGRAMS[requestedPreset], locale));
      setActionLog([]);
      setRuntimeErrors([]);
    }
  }, [requestedPreset, presetId, locale]);

  const validation = useMemo(() => runValidation(displayedCode), [displayedCode]);
  const errorCount = validation.result?.meta.errors.length ?? (validation.fatal ? 1 : 0);
  const lineCount = useMemo(() => code.split('\n').length, [code]);

  const handleCodeChange = useCallback(
    (next: string) => {
      if (playback.state.status !== 'idle') playback.reset();
      setCode(next);
      setRuntimeErrors([]);
    },
    [playback],
  );

  const handlePresetChange = useCallback(
    (nextId: string) => {
      const preset = OPENUI_PROGRAMS[nextId];
      if (!preset) return;
      if (playback.state.status !== 'idle') playback.reset();
      setPresetId(nextId);
      setCode(programCode(preset, locale));
      setActionLog([]);
      setRuntimeErrors([]);
      setFormState({});
      setSearchParams({ preset: nextId }, { replace: true, state: location.state });
      if (window.location.hash) {
        window.history.replaceState(
          window.history.state,
          '',
          window.location.pathname + `?preset=${nextId}`,
        );
      }
    },
    [playback, setSearchParams, location.state, locale],
  );

  const handleReset = useCallback(() => {
    const preset = OPENUI_PROGRAMS[presetId] ?? OPENUI_PROGRAMS[DEFAULT_PRESET_ID];
    if (playback.state.status !== 'idle') playback.reset();
    setCode(programCode(preset, locale));
    setActionLog([]);
    setRuntimeErrors([]);
    setFormState({});
  }, [presetId, playback, locale]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
  }, [code]);

  const handleShare = useCallback(async () => {
    const encoded = encodeCodeHash(code);
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#code=${encoded}`;
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#code=${encoded}`);
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    }
  }, [code]);

  const handleAction = useCallback((event: ActionEvent) => {
    if (event.type === 'open_url') {
      const url = (event.params as { url?: unknown })?.url;
      if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    const ctx = (event.params as { context?: unknown })?.context;
    const line = `${event.humanFriendlyMessage || event.type}${ctx ? ` · ${JSON.stringify(ctx)}` : ''}`;
    setActionLog((prev) => [...prev.slice(-19), line]);
  }, []);

  // Back to the docs page we came from; the canvas morphs back into its card.
  const handleBack = useCallback(() => {
    if (entry?.from) {
      const hash = entry.preset === presetId ? `#preview-${presetId}` : '';
      navigate(`${entry.from}${hash}`, { viewTransition: true, state: { returnPreset: presetId } });
    } else {
      navigate(localizePath('/docs', locale), { viewTransition: true });
    }
  }, [entry, presetId, navigate, locale]);

  // Sliding underline for the output tabs.
  const tabRefs = useRef<Partial<Record<OutputTab, HTMLButtonElement | null>>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const el = tabRefs.current[tab];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [tab, errorCount, locale]);

  const progress =
    playback.state.totalChunks > 0 ? playback.state.chunkIndex / playback.state.totalChunks : 0;

  const viewportOptions = [
    { value: 'full' as const, label: <Monitor className="size-3.5" />, title: t.viewportFull },
    { value: '768' as const, label: <Tablet className="size-3.5" />, title: '768px' },
    { value: '390' as const, label: <Smartphone className="size-3.5" />, title: '390px' },
  ];
  const themeOptions = [
    { value: 'auto' as const, label: themeLabels.auto },
    { value: 'light' as const, label: themeLabels.light },
    { value: 'dark' as const, label: themeLabels.dark },
  ];
  const tabLabels: Record<OutputTab, string> = t.tabs;

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden bg-fd-background text-fd-foreground">
      {/* Toolbar: navigation + playback on the left, view options + actions on the right */}
      <div
        className="flex items-center justify-between gap-3 border-b border-fd-border bg-fd-card/80 px-3 py-2 text-xs backdrop-blur"
        style={{ viewTransitionName: 'openui-toolbar' }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
            title={t.back}
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">{t.back}</span>
          </button>

          <div className="h-4 w-px shrink-0 bg-fd-border" aria-hidden />

          <label htmlFor="playground-preset" className="sr-only">
            {t.preset}
          </label>
          <select
            id="playground-preset"
            value={presetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="h-7 min-w-[7.5rem] max-w-[260px] flex-1 truncate rounded-md border border-fd-border bg-fd-background px-2 text-xs font-medium text-fd-foreground outline-none focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            {EXTENSION_PRESETS.length > 0 ? (
              <optgroup label={locale === 'zh' ? '拓展组件' : 'Extensions'}>
                {EXTENSION_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {programTitle(p.id, locale).title}
                  </option>
                ))}
              </optgroup>
            ) : null}
            <optgroup label={locale === 'zh' ? '内置组件' : 'Built-in'}>
              {BUILTIN_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {programTitle(p.id, locale).title}
                </option>
              ))}
            </optgroup>
          </select>

          <div className="flex shrink-0 items-center gap-1" role="group" aria-label={t.playbackGroup}>
            {playback.state.status === 'playing' ? (
              <button
                type="button"
                onClick={playback.pause}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-fd-primary px-2.5 text-xs font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
              >
                <Pause className="size-3.5" />
                <span className="hidden md:inline">{t.pause}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={playback.state.status === 'paused' ? playback.resume : playback.start}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-fd-primary px-2.5 text-xs font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
                title={t.playTitle}
              >
                <Play className="size-3.5" />
                <span className="hidden md:inline">
                  {playback.state.status === 'paused' ? t.resume : t.play}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={playback.step}
              disabled={playback.state.status !== 'paused'}
              className={ICON_BUTTON}
              title={t.step}
              aria-label={t.step}
            >
              <StepForward className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={playback.reset}
              disabled={playback.state.status === 'idle'}
              className={ICON_BUTTON}
              title={t.resetPlayback}
              aria-label={t.resetPlayback}
            >
              <Square className="size-3" />
            </button>
            <select
              aria-label={t.speed}
              title={t.speed}
              value={String(playback.speed)}
              onChange={(e) => playback.setSpeed(Number(e.target.value))}
              className="hidden h-7 rounded-md border border-fd-border bg-fd-background px-1.5 text-xs text-fd-foreground outline-none sm:block"
            >
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 xl:flex">
            <Segmented
              size="xs"
              ariaLabel={t.viewport}
              value={viewport}
              onChange={setViewport}
              options={viewportOptions}
            />
            <Segmented
              size="xs"
              ariaLabel={themeLabels.label}
              value={previewTheme}
              onChange={setPreviewTheme}
              options={themeOptions}
            />
            <div className="h-4 w-px bg-fd-border" aria-hidden />
          </div>

          <button type="button" onClick={handleCopy} className={ICON_BUTTON} title={copied ? t.copied : t.copy} aria-label={t.copy}>
            {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className={`hidden md:inline-flex ${ICON_BUTTON_BASE}`}
            title={shared ? t.shared : t.shareTitle}
            aria-label={t.share}
          >
            {shared ? <Check className="size-3.5 text-emerald-500" /> : <Share2 className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`hidden md:inline-flex ${ICON_BUTTON_BASE}`}
            title={t.resetTitle}
            aria-label={t.reset}
          >
            <Undo2 className="size-3.5" />
          </button>

          <Popover>
            <PopoverTrigger className={`inline-flex xl:hidden ${ICON_BUTTON_BASE}`} aria-label={t.more} title={t.more}>
              <Ellipsis className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="end" className="flex w-64 flex-col gap-3 p-3 text-xs">
              <div className="flex flex-col gap-1.5">
                <span className="font-medium text-fd-muted-foreground">{t.viewport}</span>
                <Segmented ariaLabel={t.viewport} value={viewport} onChange={setViewport} options={viewportOptions} />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-medium text-fd-muted-foreground">{themeLabels.label}</span>
                <Segmented ariaLabel={themeLabels.label} value={previewTheme} onChange={setPreviewTheme} options={themeOptions} />
              </div>
              <div className="flex flex-col gap-1.5 sm:hidden">
                <span className="font-medium text-fd-muted-foreground">{t.speed}</span>
                <Segmented
                  ariaLabel={t.speed}
                  value={String(playback.speed)}
                  onChange={(v) => playback.setSpeed(Number(v))}
                  options={SPEEDS.map((s) => ({ value: String(s), label: `${s}×` }))}
                />
              </div>
              <div className="flex gap-2 border-t border-fd-border pt-3 md:hidden">
                <button type="button" onClick={handleShare} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-fd-border py-1.5 hover:bg-fd-accent">
                  {shared ? <Check className="size-3.5 text-emerald-500" /> : <Share2 className="size-3.5" />}
                  {shared ? t.shared : t.share}
                </button>
                <button type="button" onClick={handleReset} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-fd-border py-1.5 hover:bg-fd-accent">
                  <Undo2 className="size-3.5" />
                  {t.reset}
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Main Resizable Split View (react-resizable-panels v4) */}
      <Group orientation={narrow ? 'vertical' : 'horizontal'} className="min-h-0 flex-1">
        <Panel defaultSize="44%" minSize="25%" className="flex min-h-0 flex-col">
          <div className="flex min-h-0 flex-1 flex-col" style={{ viewTransitionName: 'openui-editor' }}>
            <div className="flex h-9 items-center justify-between gap-2 border-b border-fd-border bg-fd-secondary/40 px-3 text-[11px] text-fd-muted-foreground">
              <span className="font-mono font-medium text-fd-foreground">{t.sourceLabel}</span>
              <span className="truncate">
                <span className="hidden lg:inline">{t.hoverHint} · </span>
                {t.lines(lineCount)}
              </span>
            </div>
            <div className="min-h-0 flex-1">
              <EditorPane
                code={code}
                onChange={handleCodeChange}
                readOnly={playbackActive}
                dark={siteTheme === 'dark'}
                componentDefs={COMPONENT_DEFS}
              />
            </div>
          </div>
        </Panel>

        <Separator className="playground-resize-handle" />

        <Panel minSize="30%" className="flex min-h-0 flex-col bg-fd-background">
          <div
            className="relative flex h-9 items-center justify-between border-b border-fd-border bg-fd-secondary/40 px-2"
            role="tablist"
            aria-label={t.outputTabs}
          >
            <div className="relative flex h-full items-center">
              {OUTPUT_TABS.map((id) => (
                <button
                  key={id}
                  ref={(el) => {
                    tabRefs.current[id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`inline-flex h-full items-center gap-1.5 px-3 text-xs font-medium transition-colors ${
                    tab === id ? 'text-fd-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  {tabLabels[id]}
                  {id === 'validation' ? (
                    <span
                      className={`min-w-4 rounded-full px-1.5 py-px text-[10px] font-semibold tabular-nums transition-colors ${
                        errorCount > 0
                          ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                          : 'bg-fd-secondary text-fd-muted-foreground'
                      }`}
                    >
                      {errorCount}
                    </span>
                  ) : null}
                </button>
              ))}
              <span
                aria-hidden
                className="vz-tab-indicator absolute bottom-0 h-0.5 rounded-full bg-fd-primary"
                style={{ left: indicator.left, width: indicator.width }}
              />
            </div>
            <span className="hidden font-mono text-[11px] text-fd-muted-foreground lg:inline">
              @openuidev/intelligent-ui-library
            </span>
            {playbackActive ? (
              <span
                aria-hidden
                className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-fd-primary/70 transition-transform duration-150"
                style={{ transform: `scaleX(${progress})` }}
              />
            ) : null}
          </div>

          <div key={tab} className="vz-fade-in min-h-0 flex-1 overflow-hidden">
            {tab === 'render' ? (
              <div className="flex h-full flex-col overflow-auto">
                <div
                  className="vz-stage flex-1 p-5"
                  data-mode={resolvedPreviewMode}
                  style={{ viewTransitionName: STAGE_TRANSITION_NAME }}
                >
                  <div
                    data-theme={resolvedPreviewMode}
                    data-openui-theme={resolvedPreviewMode}
                    className={`vz-device mx-auto ${viewport === 'full' ? '' : 'vz-device-framed'}`}
                    style={{
                      maxWidth: viewport === '390' ? '390px' : viewport === '768' ? '768px' : '100%',
                    }}
                  >
                    <RenderErrorBoundary
                      resetKey={displayedCode}
                      title={t.renderErrorTitle}
                      hint={t.renderErrorHint}
                      retryLabel={t.retry}
                    >
                      <ThemeProvider mode={resolvedPreviewMode}>
                        <Renderer
                          response={displayedCode || null}
                          library={docsLibrary}
                          isStreaming={isStreaming}
                          onAction={handleAction}
                          onError={setRuntimeErrors}
                          onStateUpdate={setFormState}
                        />
                      </ThemeProvider>
                    </RenderErrorBoundary>
                  </div>
                </div>

                {runtimeErrors.length > 0 ? (
                  <details open className="border-t border-red-500/20 bg-red-500/10 text-xs">
                    <summary className="vz-bar cursor-pointer font-medium text-red-600 dark:text-red-400">
                      {t.runtimeErrors(runtimeErrors.length)}
                    </summary>
                    <ul className="space-y-1 border-t border-red-500/20 px-4 py-2 font-mono text-[11px] text-red-600 dark:text-red-300">
                      {runtimeErrors.map((err, i) => (
                        <li key={i}>
                          [{err.code}] {err.message}
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}

                {actionLog.length > 0 ? (
                  <details open className="border-t border-fd-border bg-fd-secondary/40 text-xs">
                    <summary className="vz-bar cursor-pointer font-medium text-fd-foreground">
                      {t.actionLog(actionLog.length)}
                    </summary>
                    <pre className="max-h-32 overflow-auto border-t border-fd-border bg-fd-background px-3.5 py-2 font-mono text-[11px] text-fd-muted-foreground">
                      {actionLog.join('\n')}
                    </pre>
                  </details>
                ) : null}

                {Object.keys(formState).length > 0 ? (
                  <details className="border-t border-fd-border bg-fd-secondary/40 text-xs">
                    <summary className="vz-bar cursor-pointer font-medium text-fd-foreground">{t.formState}</summary>
                    <pre className="max-h-40 overflow-auto border-t border-fd-border bg-fd-background px-3.5 py-2 font-mono text-[11px] text-fd-muted-foreground">
                      {JSON.stringify(formState, null, 2)}
                    </pre>
                  </details>
                ) : null}
              </div>
            ) : tab === 'validation' ? (
              <ValidationPanel outcome={validation} />
            ) : tab === 'tree' ? (
              <TreePanel result={validation.result} />
            ) : (
              <pre className="h-full overflow-auto p-4 font-mono text-xs leading-relaxed text-fd-foreground">
                {validation.result ? JSON.stringify(validation.result, null, 2) : t.noResult}
              </pre>
            )}
          </div>
        </Panel>
      </Group>
    </div>
  );
}
