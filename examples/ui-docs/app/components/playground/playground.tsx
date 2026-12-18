import { ThemeProvider } from '@openuidev/intelligent-ui-library';
import { createParser, enrichErrors, type ParseResult } from '@openuidev/lang-core';
import { Renderer, type ActionEvent, type OpenUIError } from '@openuidev/react-lang';
import { VizdownLocaleProvider } from '@vizdown/react';
import { stableStreamPrefix } from '@vizdown/spec';
import {
  ArrowLeft,
  Check,
  ChevronsUpDown,
  Copy,
  FileCode2,
  Monitor,
  Moon,
  Pause,
  Play,
  Share2,
  Smartphone,
  Square,
  StepForward,
  Sun,
  SunMoon,
  Tablet,
  Undo2,
  WandSparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { OPENUI_PROGRAMS, openuiSkin, programCode } from '@/data/openui-programs';
import { programTitle } from '@/data/program-titles';
import { docsLibrary } from '@/extensions/library';
import { BUILTIN_GROUP, PRESET_GROUPS, presetGroup } from '@/extensions/catalog';
import { localizePath } from '@/lib/i18n';
import { useLocale, useT } from '@/lib/messages';
import { useDocumentTheme } from '@/lib/use-document-theme';
import { STAGE_TRANSITION_NAME, type PlaygroundEntryState } from '../openui-preview';
import { GitHubMark, LanguageMenu, SiteThemeSwitch } from '../docs-shell';
import { gitConfig } from '@/lib/shared';
import type { ComponentDefs } from '@/lib/editor/hover';
import { formatOpenUI } from '@/lib/editor/format-openui';
import { EditorPane, editorColumns } from './editor-pane';
import { RenderErrorBoundary } from './render-error-boundary';
import { TreePanel } from './tree-panel';
import { DeviceFrame } from './device-frame';
import { usePlayback } from './use-playback';
import { ValidationPanel, type EnrichedErrorItem, type ValidationOutcome } from './validation-panel';

type OutputTab = 'render' | 'validation' | 'tree' | 'json';
type ViewportMode = 'full' | '768' | '390';
type ThemeChoice = 'auto' | 'light' | 'dark';

const OUTPUT_TABS: readonly OutputTab[] = ['render', 'validation', 'tree', 'json'];

const DEFAULT_PRESET_ID = 'analytics';
const PRESET_LIST = Object.values(OPENUI_PROGRAMS);
// Menu groups come from the extension catalog (T011), built-in examples last.
const PRESET_MENU = [...PRESET_GROUPS, BUILTIN_GROUP]
  .map((group) => ({ ...group, presets: PRESET_LIST.filter((p) => presetGroup(p.id) === group.id) }))
  .filter((group) => group.presets.length > 0);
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
  const [formatNote, setFormatNote] = useState<{ ok: boolean; text: string } | null>(null);

  const [runtimeErrors, setRuntimeErrors] = useState<OpenUIError[]>([]);
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [formState, setFormState] = useState<Record<string, unknown>>({});

  const siteTheme = useDocumentTheme();
  const narrow = useNarrowViewport();
  const resolvedPreviewMode = previewTheme === 'auto' ? siteTheme : previewTheme;

  const playback = usePlayback(code);
  const playbackActive =
    playback.state.status === 'playing' || playback.state.status === 'paused';
  // A paused playback is still an unfinished program, so it stays "streaming".
  const isStreaming = playbackActive;
  const displayedCode = playbackActive ? playback.state.prefix : code;
  const renderedCode = playbackActive ? stableStreamPrefix(displayedCode) : displayedCode;
  // As in OpenUIPreview: OpenUI fills `$state` in an effect, so the server render and
  // the first client frame would show readings computed from empty state. Show the
  // stage once the renderer has reported its first parse result.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  // As in OpenUIPreview: until the site theme is read, the stage says `auto` and
  // follows the `dark` class on <html> in CSS, so a dark page never starts light.
  const stageMode = hydrated ? resolvedPreviewMode : 'auto';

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

  const formatTimer = useRef<number | undefined>(undefined);
  const editorRef = useRef<HTMLDivElement>(null);
  const handleFormat = useCallback(() => {
    if (playbackActive) return;
    const result = formatOpenUI(code, { width: editorColumns(editorRef.current) });
    let note: { ok: boolean; text: string };
    if (result.ok) {
      if (result.changed) handleCodeChange(result.code);
      note = { ok: true, text: result.changed ? t.formatted : t.formatUnchanged };
    } else {
      const text =
        result.reason === 'unbalanced'
          ? t.formatUnbalanced
          : result.reason === 'comment'
            ? t.formatComment
            : t.formatMismatch;
      note = { ok: false, text };
    }
    setFormatNote(note);
    window.clearTimeout(formatTimer.current);
    formatTimer.current = window.setTimeout(() => setFormatNote(null), note.ok ? 1600 : 3200);
  }, [code, playbackActive, handleCodeChange, t]);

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

  const progress =
    playback.state.totalChunks > 0 ? playback.state.chunkIndex / playback.state.totalChunks : 0;

  const viewportOptions = [
    { value: 'full' as const, Icon: Monitor, title: t.viewportFull },
    { value: '768' as const, Icon: Tablet, title: `${t.deviceTablet} · 768 × 1024` },
    { value: '390' as const, Icon: Smartphone, title: `${t.devicePhone} · 390 × 844` },
  ];
  const themeOptions = [
    { value: 'auto' as const, Icon: SunMoon, title: themeLabels.auto },
    { value: 'light' as const, Icon: Sun, title: themeLabels.light },
    { value: 'dark' as const, Icon: Moon, title: themeLabels.dark },
  ];
  const tabLabels: Record<OutputTab, string> = t.tabs;

  const viewportPicker = (
    <div role="radiogroup" aria-label={t.viewport} className="ds-stage-theme">
      {viewportOptions.map(({ value, Icon, title }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={viewport === value}
          aria-label={title}
          title={title}
          onClick={() => setViewport(value)}
        >
          <Icon size={14} />
        </button>
      ))}
    </div>
  );
  const themePicker = (
    <div role="radiogroup" aria-label={themeLabels.label} className="ds-stage-theme">
      {themeOptions.map(({ value, Icon, title }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={previewTheme === value}
          aria-label={title}
          title={title}
          onClick={() => setPreviewTheme(value)}
        >
          <Icon size={14} />
        </button>
      ))}
    </div>
  );

  return (
    <div className="ds-root ds-play">
      {/* Toolbar on the page background: navigation + example + playback, then actions */}
      <header className="ds-play__bar" style={{ viewTransitionName: 'openui-toolbar' }}>
        <div className="ds-play__start">
          <button type="button" onClick={handleBack} className="ds-btn ds-btn--ghost" title={t.back}>
            <ArrowLeft size={15} />
            <span className="ds-hide-sm">{t.back}</span>
          </button>
          <span aria-hidden className="ds-sep" />

          <label htmlFor="playground-preset" className="sr-only">
            {t.preset}
          </label>
          <div className="ds-select">
            <select
              id="playground-preset"
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
            >
              {PRESET_MENU.map((group) => (
                <optgroup key={group.id} label={locale === 'zh' ? group.zh : group.en}>
                  {group.presets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {programTitle(p.id, locale).title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronsUpDown size={13} aria-hidden />
          </div>

          <div className="ds-play__group" role="group" aria-label={t.playbackGroup}>
            {playback.state.status === 'playing' ? (
              <button type="button" onClick={playback.pause} className="ds-btn ds-btn--primary">
                <Pause size={14} />
                <span className="ds-hide-md">{t.pause}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={playback.state.status === 'paused' ? playback.resume : playback.start}
                className="ds-btn ds-btn--primary"
                title={t.playTitle}
              >
                <Play size={14} />
                <span className="ds-hide-md">{playback.state.status === 'paused' ? t.resume : t.play}</span>
              </button>
            )}
            <button
              type="button"
              onClick={playback.step}
              disabled={playback.state.status !== 'paused'}
              className="ds-icon-btn"
              title={t.step}
              aria-label={t.step}
            >
              <StepForward size={14} />
            </button>
            <button
              type="button"
              onClick={playback.reset}
              disabled={playback.state.status === 'idle'}
              className="ds-icon-btn"
              title={t.resetPlayback}
              aria-label={t.resetPlayback}
            >
              <Square size={12} />
            </button>
            <div className="ds-select ds-select--compact ds-hide-sm">
              <select
                aria-label={t.speed}
                title={t.speed}
                value={String(playback.speed)}
                onChange={(e) => playback.setSpeed(Number(e.target.value))}
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {s}×
                  </option>
                ))}
              </select>
              <ChevronsUpDown size={12} aria-hidden />
            </div>
          </div>
        </div>

        <div className="ds-play__end">
          <button
            type="button"
            onClick={handleCopy}
            className="ds-icon-btn"
            title={copied ? t.copied : t.copy}
            aria-label={t.copy}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="ds-icon-btn ds-hide-sm"
            title={shared ? t.shared : t.shareTitle}
            aria-label={t.share}
          >
            {shared ? <Check size={14} /> : <Share2 size={14} />}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="ds-icon-btn ds-hide-sm"
            title={t.resetTitle}
            aria-label={t.reset}
          >
            <Undo2 size={14} />
          </button>
          <span aria-hidden className="ds-sep ds-hide-sm" />
          <SiteThemeSwitch />
          <LanguageMenu />
          <a
            href={`https://github.com/${gitConfig.user}/${gitConfig.repo}`}
            target="_blank"
            rel="noreferrer"
            className="ds-btn ds-btn--secondary ds-btn--icon ds-hide-sm"
            aria-label="GitHub"
            title="GitHub"
          >
            <GitHubMark />
          </a>
        </div>
      </header>

      {/* Two rounded panels with a draggable gap (react-resizable-panels v4) */}
      <Group
        orientation={narrow ? 'vertical' : 'horizontal'}
        className={`ds-play__panes${narrow ? ' is-vertical' : ''}`}
      >
        <Panel defaultSize="44%" minSize="25%" className="flex min-h-0 flex-col">
          <section className="ds-pane" style={{ viewTransitionName: 'openui-editor' }}>
            <div className="ds-pane__head">
              <span className="ds-code__file">
                <FileCode2 size={14} />
                {presetId}.openui
              </span>
              <div className="ds-pane__tools ds-pane__tools--shrink">
                <span className="ds-pane__meta" role="status" data-tone={formatNote ? (formatNote.ok ? 'ok' : 'error') : undefined}>
                  {formatNote ? (
                    formatNote.text
                  ) : (
                    <>
                      <span className="ds-hide-lg">{t.hoverHint} · </span>
                      {t.lines(lineCount)}
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleFormat}
                  disabled={playbackActive || !code.trim()}
                  className="ds-btn ds-btn--chip"
                  title={t.formatTitle}
                >
                  <WandSparkles size={13} />
                  {t.format}
                </button>
              </div>
            </div>
            <div className="ds-pane__body ds-editor" ref={editorRef}>
              <EditorPane
                code={code}
                onChange={handleCodeChange}
                readOnly={playbackActive}
                dark={siteTheme === 'dark'}
                componentDefs={COMPONENT_DEFS}
                onFormat={handleFormat}
              />
            </div>
          </section>
        </Panel>

        <Separator className="ds-play__handle" />

        <Panel minSize="30%" className="flex min-h-0 flex-col">
          <section className="ds-pane">
            <div className="ds-pane__head">
              <div role="tablist" aria-label={t.outputTabs} className="ds-seg ds-seg--sm">
                {OUTPUT_TABS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    onClick={() => setTab(id)}
                  >
                    {tabLabels[id]}
                    {id === 'validation' ? (
                      <span className="ds-count" data-error={errorCount > 0}>
                        {errorCount}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="ds-pane__tools" data-disabled={tab !== 'render'}>
                <span className="ds-pane__viewport">{viewportPicker}</span>
                <span aria-hidden className="ds-sep ds-pane__viewport" />
                {themePicker}
              </div>
              {playbackActive ? (
                <span
                  aria-hidden
                  className="ds-pane__progress"
                  style={{ transform: `scaleX(${progress})` }}
                />
              ) : null}
            </div>

            <div key={tab} className="vz-fade-in ds-pane__body">
              {tab === 'render' ? (
                <div className="flex h-full flex-col overflow-auto">
                  <div
                    className="ds-play__stage"
                    data-mode={stageMode}
                    style={{ viewTransitionName: STAGE_TRANSITION_NAME }}
                  >
                    <DeviceFrame
                      kind={viewport === '390' ? 'phone' : viewport === '768' ? 'tablet' : 'desktop'}
                      label={viewport === '390' ? t.devicePhone : t.deviceTablet}
                      address={t.deviceAddress}
                    >
                      <div
                        data-theme={stageMode}
                        data-openui-theme={stageMode}
                        data-openui-skin={openuiSkin(presetId)}
                        className="vz-device"
                      >
                        <RenderErrorBoundary
                          resetKey={renderedCode}
                          title={t.renderErrorTitle}
                          hint={t.renderErrorHint}
                          retryLabel={t.retry}
                        >
                          {hydrated ? (
                            <StageRenderer streaming={isStreaming}>
                              {(onSettle) => (
                                <VizdownLocaleProvider locale={locale}>
                                  <ThemeProvider mode={resolvedPreviewMode}>
                                    <Renderer
                                      response={renderedCode || null}
                                      library={docsLibrary}
                                      isStreaming={isStreaming}
                                      onAction={handleAction}
                                      onError={setRuntimeErrors}
                                      onStateUpdate={setFormState}
                                      onParseResult={onSettle}
                                    />
                                  </ThemeProvider>
                                </VizdownLocaleProvider>
                              )}
                            </StageRenderer>
                          ) : (
                            <StageSkeleton />
                          )}
                        </RenderErrorBoundary>
                      </div>
                    </DeviceFrame>
                  </div>

                  {runtimeErrors.length > 0 ? (
                    <details open className="ds-drawer ds-drawer--error">
                      <summary>{t.runtimeErrors(runtimeErrors.length)}</summary>
                      <ul>
                        {runtimeErrors.map((err, i) => (
                          <li key={i}>
                            [{err.code}] {err.message}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}

                  {actionLog.length > 0 ? (
                    <details open className="ds-drawer">
                      <summary>{t.actionLog(actionLog.length)}</summary>
                      <pre>{actionLog.join('\n')}</pre>
                    </details>
                  ) : null}

                  {Object.keys(formState).length > 0 ? (
                    <details className="ds-drawer">
                      <summary>{t.formState}</summary>
                      <pre>{JSON.stringify(formState, null, 2)}</pre>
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
          </section>
        </Panel>
      </Group>
    </div>
  );
}

function StageSkeleton() {
  return <div aria-busy="true" className="vz-skeleton" style={{ height: 160, borderRadius: 16 }} />;
}

/** Anything a reader can see: text, or a drawn or interactive element. */
function hasVisibleContent(el: HTMLElement): boolean {
  return el.textContent?.trim() !== '' || el.querySelector('svg, canvas, img, input, textarea, select, button, [aria-busy="true"]') !== null;
}

/**
 * Shows the stage once the renderer is ready, with a skeleton in its place until then.
 * - OpenUI fills `$state` in an effect, so the first frame would show readings
 *   computed from empty state; the renderer stays hidden until its first parse result.
 * - While a program streams (playing or paused), a stage with nothing visible yet
 *   (only empty frames) shows the skeleton instead of a blank area.
 * The state lives here, so it starts over whenever the renderer is mounted again.
 */
function StageRenderer({
  streaming,
  children,
}: {
  streaming: boolean;
  children: (onSettle: () => void) => React.ReactNode;
}) {
  const [settled, setSettled] = useState(false);
  const [filled, setFilled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const onSettle = useCallback(() => setSettled(true), []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setFilled(hasVisibleContent(el));
    check();
    const observer = new MutationObserver(check);
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  const waiting = !settled || (streaming && !filled);
  return (
    <>
      {waiting ? <StageSkeleton /> : null}
      <div ref={ref} style={waiting ? { visibility: 'hidden', height: 0, overflow: 'hidden' } : undefined}>
        {children(onSettle)}
      </div>
    </>
  );
}
