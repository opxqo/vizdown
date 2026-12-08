import { library as intelligentUiLibrary } from "@openuidev/intelligent-ui-library";
import type { DefinedComponent, Library } from "@openuidev/react-lang";
import { vizdownEditorialComponents } from "./primitives/editorial.js";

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
 * Helper for AI harnesses to register domain-specific components on top of
 * Vizdown + OpenUI Intelligent UI.
 */
export function createVizdownLibrary(extraComponents: DefinedComponent[] = []): Library {
  if (extraComponents.length === 0) return vizdownLibrary;
  return intelligentUiLibrary.extend({
    components: {
      add: [...vizdownEditorialComponents, ...extraComponents],
    },
  });
}
