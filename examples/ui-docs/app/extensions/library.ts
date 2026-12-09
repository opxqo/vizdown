import { library as intelligentUiLibrary } from '@openuidev/intelligent-ui-library';
import type { Library } from '@openuidev/react-lang';
import { ArchitectureDiagram } from './architecture-diagram';
import { SemanticDiagram } from './diagram/semantic-diagram';
import { MermaidDiagram } from './mermaid/mermaid-diagram';
import { InteractiveChart } from './charts/interactive-chart';

export const extensionComponents = [
  ArchitectureDiagram,
  SemanticDiagram,
  MermaidDiagram,
  InteractiveChart,
] as const;

/**
 * Extended component library for the docs showcase & Playground.
 * Leaves `@openuidev/intelligent-ui-library` untouched and registers Vizdown
 * extension primitives via the official `library.extend()` API.
 */
export const docsLibrary: Library = intelligentUiLibrary.extend({
  components: {
    add: [...extensionComponents],
  },
});
