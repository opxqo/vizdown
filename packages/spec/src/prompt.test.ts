import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildVizdownSystemPrompt } from "./prompt.js";
import { getVizdownExtension, VIZDOWN_EXTENSIONS } from "./extensions/catalog.js";

const here = dirname(fileURLToPath(import.meta.url));

describe("buildVizdownSystemPrompt", () => {
  it("matches the pre-T012 default prompt snapshot byte-for-byte", () => {
    const snapshot = readFileSync(resolve(here, "__fixtures__/prompt-default.txt"), "utf8");
    const actual = buildVizdownSystemPrompt();
    expect(actual).toBe(snapshot);
    expect(Buffer.byteLength(actual, "utf8")).toBe(Buffer.byteLength(snapshot, "utf8"));
  });

  it("appends only requested extension components with status notes", () => {
    const plot = getVizdownExtension("Plot")!;
    const prompt = buildVizdownSystemPrompt({ extensions: ["Plot"] });
    expect(prompt).toContain("## Vizdown extension components");
    expect(prompt).toContain(plot.signature);
    expect(prompt).toContain(plot.description);
    expect(prompt).toContain("(experimental)");
    for (const ext of VIZDOWN_EXTENSIONS) {
      if (ext.name !== "Plot") {
        expect(prompt).not.toContain(`\`${ext.signature}\``);
      }
    }
  });

  it("rejects deprecated or unknown extension names at compile time and runtime", () => {
    expect(() =>
      // @ts-expect-error ArchitectureDiagram is deprecated and excluded from VizdownExtensionName
      buildVizdownSystemPrompt({ extensions: ["ArchitectureDiagram"] }),
    ).toThrow(/ArchitectureDiagram/);
  });
});
