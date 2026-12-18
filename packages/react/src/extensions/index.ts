import type { DefinedComponent, DefinedFunction } from '@openuidev/react-lang';
import { VIZDOWN_EXTENSIONS } from '@vizdown/spec';
import { InteractiveChart } from './data-visualization/interactive-chart/interactive-chart.js';
import { Meter } from './data-visualization/meter/meter.js';
import { Plot } from './data-visualization/plot/plot.js';
import { MermaidDiagram } from './diagrams/mermaid-diagram/mermaid-diagram.js';
import { SemanticDiagram } from './diagrams/semantic-diagram/semantic-diagram.js';
import { ClearOnChange } from './utilities/clear-on-change/clear-on-change.js';
import { CopyButton } from './utilities/copy-button/copy-button.js';
import { DownloadButton } from './utilities/download-button/download-button.js';
import { JsonFunction } from './utilities/json/json-function.js';

export { InteractiveChart, InteractiveChartRenderer } from './data-visualization/interactive-chart/interactive-chart.js';
export {
  CARD_TYPES,
  chartHeight,
  compileChartOption,
  computeDashboardStats,
  dashboardCsv,
  dashboardView,
  fiveNumber,
  histogramBins,
  legendItems,
  NATIVE_TYPES,
  simulateAt,
  simulateConcurrency,
  simulatorModel,
  WIDGET_TYPES,
} from './data-visualization/interactive-chart/compile-option.js';
export type { ChartState } from './data-visualization/interactive-chart/compile-option.js';
export { serializeChartToOpenUI } from './data-visualization/interactive-chart/serialize.js';
export { chartToTable } from './data-visualization/interactive-chart/table.js';
export {
  CHART_THEME_META,
  resolveChartTokens,
  withAlpha,
} from './data-visualization/interactive-chart/themes.js';
export type { ChartTokens, Surface } from './data-visualization/interactive-chart/themes.js';

export { Plot } from './data-visualization/plot/plot.js';
export { compilePlotOption, niceAxis, rangeTicks } from './data-visualization/plot/plot-option.js';
export { Meter } from './data-visualization/meter/meter.js';

export { SemanticDiagram, SemanticDiagramRenderer } from './diagrams/semantic-diagram/semantic-diagram.js';
export { compileScene } from './diagrams/semantic-diagram/layout.js';
export { SceneSvg } from './diagrams/semantic-diagram/scene-svg.js';
export { fitLabel, fitText } from './diagrams/semantic-diagram/text-fit.js';
export {
  DIAGRAM_THEMES,
  resolveDiagramStyle,
  THEME_LIST as DIAGRAM_THEME_LIST,
  toneColor,
} from './diagrams/semantic-diagram/themes.js';
export type {
  DiagramStyleOverrides,
  DiagramThemeTokens,
  ResolvedDiagramStyle,
} from './diagrams/semantic-diagram/themes.js';

export { MermaidDiagram, MermaidDiagramRenderer } from './diagrams/mermaid-diagram/mermaid-diagram.js';
export {
  buildMermaidConfig,
  MERMAID_GALLERY_PRESETS,
  resolveMermaidCardPalette,
} from './diagrams/mermaid-diagram/themes.js';

export { CopyButton } from './utilities/copy-button/copy-button.js';
export { DownloadButton } from './utilities/download-button/download-button.js';
export { ClearOnChange } from './utilities/clear-on-change/clear-on-change.js';
export { JsonFunction, JSON_LIMIT, toJsonText } from './utilities/json/json-function.js';

export { resolveSurfaceFromContainer, useHydrated, useSurface } from './shared/hooks.js';
export { EditingNote, StateEmpty, StateError, StateSkeleton } from './shared/state-views.js';

export const VIZDOWN_EXTENSION_COMPONENT_MAP: Record<string, DefinedComponent<any>> = {
  InteractiveChart,
  Plot,
  Meter,
  SemanticDiagram,
  MermaidDiagram,
  CopyButton,
  DownloadButton,
  ClearOnChange,
};

export const VIZDOWN_EXTENSION_FUNCTION_MAP: Record<string, DefinedFunction<any>> = {
  '@Json': JsonFunction,
};

function orderedFromCatalog<T>(kind: 'component' | 'function', table: Record<string, T>): T[] {
  return VIZDOWN_EXTENSIONS.filter((entry) => entry.kind === kind).map((entry) => {
    const impl = table[entry.name];
    if (!impl) {
      throw new Error(`Extension catalog entry ${entry.name} has no implementation`);
    }
    return impl;
  });
}

/** All extension components ordered strictly by `VIZDOWN_EXTENSIONS`. */
export const vizdownExtensionComponents: DefinedComponent<any>[] = orderedFromCatalog(
  'component',
  VIZDOWN_EXTENSION_COMPONENT_MAP,
);

/** All extension functions ordered strictly by `VIZDOWN_EXTENSIONS`. */
export const vizdownExtensionFunctions: DefinedFunction<any>[] = orderedFromCatalog(
  'function',
  VIZDOWN_EXTENSION_FUNCTION_MAP,
);
