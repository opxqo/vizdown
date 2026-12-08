import { describe, expect, it } from "vitest";
import {
  buildVizdownSystemPrompt,
  extractVizFallbackMarkdown,
  isCitationHref,
  normalizeVizCode,
  parseVizdownStream,
  transformInlineCitations,
} from "./index.js";

describe("parseVizdownStream", () => {
  it("parses pure markdown cleanly", () => {
    const doc = parseVizdownStream("# Hello\n\nJust normal prose.");
    expect(doc.hasStreamingViz).toBe(false);
    expect(doc.blocks).toHaveLength(1);
    expect(doc.blocks[0]).toMatchObject({
      type: "markdown",
      content: "# Hello\n\nJust normal prose.",
    });
  });

  it("splits markdown prose and fenced viz blocks in order", () => {
    const input = [
      "## Overview",
      "",
      "Intro paragraph.",
      "",
      "```viz",
      'root = CausalFlow(["Step A", "Step B"])',
      "```",
      "",
      "Closing paragraph.",
    ].join("\n");

    const doc = parseVizdownStream(input);
    expect(doc.hasStreamingViz).toBe(false);
    expect(doc.blocks).toHaveLength(3);
    expect(doc.blocks[0].type).toBe("markdown");
    expect(doc.blocks[1]).toMatchObject({
      type: "viz",
      lang: "viz",
      closed: true,
      code: 'root = CausalFlow(["Step A", "Step B"])',
    });
    expect(doc.blocks[2].type).toBe("markdown");
  });

  it("preserves regular non-viz code fences inside markdown blocks", () => {
    const input = [
      "Here is TypeScript:",
      "```ts",
      "const x = 1;",
      "```",
      "```viz",
      'KpiGrid([{label: "Debt", value: "240%"}])',
      "```",
    ].join("\n");

    const doc = parseVizdownStream(input);
    expect(doc.blocks).toHaveLength(2);
    expect(doc.blocks[0].type).toBe("markdown");
    if (doc.blocks[0].type === "markdown") {
      expect(doc.blocks[0].content).toContain("```ts");
    }
    expect(doc.blocks[1].type).toBe("viz");
    if (doc.blocks[1].type === "viz") {
      // Auto-prepends root =
      expect(doc.blocks[1].code).toBe('root = KpiGrid([{label: "Debt", value: "240%"}])');
    }
  });

  it("handles unterminated viz fences progressively during streaming", () => {
    const partial = [
      "Prose before chart.",
      "```viz",
      'root = TrendCard("Debt", rows, "y", ["v"])',
      'rows = [{y: "1990", v: 63.2}',
    ].join("\n");

    const doc = parseVizdownStream(partial);
    expect(doc.hasStreamingViz).toBe(true);
    expect(doc.blocks).toHaveLength(2);
    expect(doc.blocks[1]).toMatchObject({
      type: "viz",
      closed: false,
    });
  });
});

describe("normalizeVizCode", () => {
  it("keeps explicit root = untouched", () => {
    const code = 'root = Col([a])\na = Title("Hi")';
    expect(normalizeVizCode(code)).toBe(code);
  });

  it("auto-wraps bare top-level component calls", () => {
    const code = 'CompareCard("A", "B", [{left: "1", right: "2"}])';
    expect(normalizeVizCode(code)).toBe(`root = ${code}`);
  });
});

describe("extractVizFallbackMarkdown", () => {
  it("extracts readable semantic strings when a viz block is malformed", () => {
    const broken = 'root = BrokenCard("Japan Debt", "63.2%", "240.0%", "accent", ???';
    const md = extractVizFallbackMarkdown(broken);
    expect(md).toContain("- Japan Debt");
    expect(md).toContain("- 63.2%");
    expect(md).toContain("- 240.0%");
    expect(md).not.toContain("accent");
  });
});

describe("inline citations", () => {
  it("transforms [[cite:...]] syntax and identifies citation hrefs", () => {
    const transformed = transformInlineCitations("来源：[[cite:IMF|https://imf.org]] 与 [[cite:厚生労働省]]。");
    expect(transformed).toContain("[IMF](https://imf.org#viz-cite)");
    expect(transformed).toContain("[厚生労働省](https://vizdown.local/cite#viz-cite)");
    expect(isCitationHref("https://imf.org#viz-cite")).toEqual({ isCite: true, url: "https://imf.org" });
    expect(isCitationHref("https://vizdown.local/cite#viz-cite")).toEqual({ isCite: true });
    expect(isCitationHref("https://example.com")).toEqual({ isCite: false });
  });
});

describe("buildVizdownSystemPrompt", () => {
  it("builds a lean prompt containing all editorial primitives", () => {
    const prompt = buildVizdownSystemPrompt();
    expect(prompt).toContain("KpiGrid");
    expect(prompt).toContain("TrendCard");
    expect(prompt).toContain("CausalFlow");
    expect(prompt).toContain("TimelineCard");
    expect(prompt).toContain("BreakdownCard");
    expect(prompt).toContain("ArchDiagram");
    expect(prompt).toContain("CompareCard");
    expect(prompt.length).toBeLessThan(8000);
  });
});
