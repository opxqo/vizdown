import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { VIZDOWN_EXTENSIONS } from "@vizdown/spec";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  createVizdownLibrary,
  getVizRenderCode,
  useVizdownLocale,
  VizdownLocaleProvider,
} from "../index.js";
import {
  resolveSurfaceFromContainer,
  vizdownExtensionComponents,
  vizdownExtensionFunctions,
} from "./index.js";

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = resolve(here, "..");

function collectImportGraph(entryFile: string): { files: string[]; specifiers: string[] } {
  const visited = new Set<string>();
  const specifiers: string[] = [];

  const resolveLocal = (fromFile: string, spec: string): string | null => {
    const base = resolve(dirname(fromFile), spec.replace(/\.js$/, ""));
    for (const candidate of [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      resolve(base, "index.ts"),
      resolve(base, "index.tsx"),
    ]) {
      if (existsSync(candidate) && !candidate.includes("node_modules")) return candidate;
    }
    return null;
  };

  const walk = (file: string) => {
    if (visited.has(file)) return;
    visited.add(file);
    const raw = readFileSync(file, "utf8");
    const code = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    const importRe = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;
    const dynRe = /import\(\s*["']([^"']+)["']\s*\)/g;
    for (const re of [importRe, dynRe]) {
      let m: RegExpExecArray | null;
      while ((m = re.exec(code))) {
        const spec = m[1];
        specifiers.push(spec);
        if (spec.startsWith(".")) {
          const target = resolveLocal(file, spec);
          if (target) walk(target);
        }
      }
    }
  };

  walk(entryFile);
  return { files: [...visited], specifiers };
}

describe("@vizdown/react entry boundaries and catalog consistency", () => {
  it("keeps the main entry import graph free of extensions, echarts, and mermaid", () => {
    const graph = collectImportGraph(resolve(srcRoot, "index.ts"));
    expect(graph.files.length).toBeGreaterThan(0);
    for (const spec of graph.specifiers) {
      expect(spec, `unexpected import ${spec}`).not.toMatch(/\/extensions(?:\/|$)|^\.\/extensions/);
      expect(spec, `unexpected echarts import ${spec}`).not.toBe("echarts");
      expect(spec, `unexpected mermaid import ${spec}`).not.toBe("mermaid");
    }
    for (const file of graph.files) {
      expect(file, `unexpected extension file ${file}`).not.toContain("/src/extensions/");
    }
  });

  it("matches VIZDOWN_EXTENSIONS names, descriptions, and order verbatim", () => {
    const expectedComponents = VIZDOWN_EXTENSIONS.filter((e) => e.kind === "component");
    const expectedFunctions = VIZDOWN_EXTENSIONS.filter((e) => e.kind === "function");

    expect(vizdownExtensionComponents.map((c) => c.name)).toEqual(expectedComponents.map((e) => e.name));
    expect(vizdownExtensionComponents.map((c) => c.description)).toEqual(
      expectedComponents.map((e) => e.description),
    );

    expect(vizdownExtensionFunctions.map((f) => `@${f.name}`)).toEqual(
      expectedFunctions.map((e) => e.name),
    );
    expect(vizdownExtensionFunctions.map((f) => f.description)).toEqual(
      expectedFunctions.map((e) => e.description),
    );

    const lib = createVizdownLibrary({
      components: vizdownExtensionComponents,
      functions: vizdownExtensionFunctions,
    });
    for (const entry of expectedComponents) {
      expect(lib.components[entry.name]).toBeDefined();
    }
    expect(lib.functions?.Json).toBeDefined();
  });

  it("truncates only actively streaming unclosed viz blocks in VizdownStream", () => {
    const partial = 'root = Text("hi")\nnext = Text(100 * 8';
    const expectedCut = 'root = Text("hi")\n';
    expect(getVizRenderCode({ code: partial, closed: false }, true)).toBe(expectedCut);
    expect(getVizRenderCode({ code: partial, closed: true }, true)).toBe(partial);
    expect(getVizRenderCode({ code: partial, closed: false }, false)).toBe(partial);
  });

  it("defaults useVizdownLocale() to 'en' and respects VizdownLocaleProvider", () => {
    function Probe() {
      return createElement("span", null, useVizdownLocale());
    }
    expect(renderToStaticMarkup(createElement(Probe))).toBe("<span>en</span>");
    expect(
      renderToStaticMarkup(
        createElement(VizdownLocaleProvider, { locale: "zh", children: createElement(Probe) }),
      ),
    ).toBe("<span>zh</span>");
  });

  it("resolves surface in priority order: data-openui-theme > data-vizdown-theme > html.dark", () => {
    const fakeEl = (map: Record<string, string | null>): HTMLElement =>
      ({
        closest: (selector: string) => {
          if (selector === "[data-openui-theme]" && map.openui) {
            return { getAttribute: () => map.openui };
          }
          if (selector === "[data-vizdown-theme]" && map.vizdown) {
            return { getAttribute: () => map.vizdown };
          }
          return null;
        },
      }) as unknown as HTMLElement;

    // 1. data-openui-theme wins over data-vizdown-theme
    expect(resolveSurfaceFromContainer(fakeEl({ openui: "light", vizdown: "dark" }))).toBe("light");
    // 2. data-vizdown-theme wins when no data-openui-theme
    expect(resolveSurfaceFromContainer(fakeEl({ openui: null, vizdown: "dark" }))).toBe("dark");
    // 3. Falls back to document.documentElement.classList ('dark')
    const prevDoc = (globalThis as { document?: unknown }).document;
    try {
      (globalThis as { document?: unknown }).document = {
        documentElement: { classList: { contains: (c: string) => c === "dark" } },
      };
      expect(resolveSurfaceFromContainer(fakeEl({ openui: null, vizdown: null }))).toBe("dark");
      (globalThis as { document?: unknown }).document = {
        documentElement: { classList: { contains: () => false } },
      };
      expect(resolveSurfaceFromContainer(fakeEl({ openui: null, vizdown: null }))).toBe("light");
    } finally {
      (globalThis as { document?: unknown }).document = prevDoc;
    }
  });
});
