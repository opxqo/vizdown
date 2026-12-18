import type { Library } from '@openuidev/react-lang';
import { createVizdownLibrary } from '@vizdown/react';
import {
  VIZDOWN_EXTENSION_COMPONENT_MAP,
  VIZDOWN_EXTENSION_FUNCTION_MAP,
  vizdownExtensionComponents,
  vizdownExtensionFunctions,
} from '@vizdown/react/extensions';
import { ArchitectureDiagram } from './diagrams/architecture-diagram/architecture-diagram';

/** Implementations by catalog name. The package provides all published extensions; ArchitectureDiagram stays docs-only. */
export const EXTENSION_COMPONENTS = {
  ...VIZDOWN_EXTENSION_COMPONENT_MAP,
  ArchitectureDiagram,
} as const;

export const EXTENSION_FUNCTIONS = {
  ...VIZDOWN_EXTENSION_FUNCTION_MAP,
} as const;

export const extensionComponents = [...vizdownExtensionComponents, ArchitectureDiagram];
export const extensionFunctions = [...vizdownExtensionFunctions];

/**
 * Extended component library for the docs showcase & Playground.
 * Assembles the published `@vizdown/react/extensions` primitives plus the
 * deprecated docs-only `ArchitectureDiagram`.
 */
export const docsLibrary: Library = createVizdownLibrary({
  components: extensionComponents,
  functions: extensionFunctions,
});
