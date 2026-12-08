import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getVizdownEditorialPrompt, VIZDOWN_EDITORIAL_SKILL_NAME } from "./index.js";

const here = dirname(fileURLToPath(import.meta.url));

describe("@vizdown/skills", () => {
  it("exports editorial prompt synchronized with @vizdown/spec", () => {
    const prompt = getVizdownEditorialPrompt();
    expect(VIZDOWN_EDITORIAL_SKILL_NAME).toBe("vizdown-editorial");
    expect(prompt).toContain("Vizdown Editorial Visual Output Protocol");
    expect(prompt).toContain("BreakdownCard");
    expect(prompt).toContain("ArchDiagram");
  });

  it("keeps vizdown-editorial/SKILL.md valid and complete", () => {
    const skillPath = resolve(here, "../vizdown-editorial/SKILL.md");
    const content = readFileSync(skillPath, "utf8");
    expect(content).toContain("name: vizdown-editorial");
    for (const primitive of [
      "KpiGrid",
      "TrendCard",
      "CausalFlow",
      "TimelineCard",
      "BreakdownCard",
      "ArchDiagram",
      "CompareCard",
      "MediaPair",
    ]) {
      expect(content).toContain(primitive);
    }
  });
});
