import { library as intelligentUiLibrary } from "@openuidev/intelligent-ui-library";
import type { DefinedComponent, DefinedFunction, Library } from "@openuidev/react-lang";
import { vizdownEditorialComponents } from "./primitives/editorial.js";

export interface CreateVizdownLibraryOptions {
  components?: DefinedComponent<any>[];
  functions?: DefinedFunction<any>[];
}

/**
 * Default Vizdown component library:
 * Built directly atop `@openuidev/intelligent-ui-library` (MIT, OpenUI 1.0)
 * and extended with Vizdown's 9 locked-layout editorial infographic primitives.
 */
export const vizdownLibrary: Library = intelligentUiLibrary.extend({
  components: {
    add: [...vizdownEditorialComponents],
  },
});

/**
 * Helper for AI harnesses to register domain-specific or Vizdown extension
 * components and functions on top of Vizdown + OpenUI Intelligent UI.
 *
 * ```ts
 * import { createVizdownLibrary } from "@vizdown/react";
 * import { vizdownExtensionComponents, vizdownExtensionFunctions } from "@vizdown/react/extensions";
 * import "@vizdown/react/extensions.css";
 *
 * const library = createVizdownLibrary({
 *   components: vizdownExtensionComponents,
 *   functions: vizdownExtensionFunctions,
 * });
 * ```
 */
export function createVizdownLibrary(
  extra: DefinedComponent<any>[] | CreateVizdownLibraryOptions = [],
): Library {
  const components = Array.isArray(extra) ? extra : (extra.components ?? []);
  const functions = Array.isArray(extra) ? [] : (extra.functions ?? []);
  if (components.length === 0 && functions.length === 0) return vizdownLibrary;
  return intelligentUiLibrary.extend({
    components: {
      add: [...vizdownEditorialComponents, ...components],
    },
    ...(functions.length > 0 ? { functions: { add: [...functions] } } : {}),
  });
}
