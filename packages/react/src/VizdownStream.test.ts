import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  getVizRenderCode,
  hasVisibleVizContent,
  shouldShowVizPlaceholder,
  VizdownStream,
} from "./VizdownStream.js";

const PLACEHOLDER = "正在构建可视化卡片";

// `root = …` hoisted above a statement that is still being written: after the
// stream-tail cut the code is non-empty, yet it references `rows`, which does
// not exist yet, so OpenUI renders nothing for it.
const HOISTED_PARTIAL = [
  'root = TrendCard("Japan debt", rows, "year", ["debt"], [], "%", "line", "IMF")',
  'rows = [{year: "1990", debt: 63.2}, {year: "2000", deb',
].join("\n");

const HOISTED_FULL = [
  'root = TrendCard("Japan debt", rows, "year", ["debt"], [], "%", "line", "IMF")',
  'rows = [{year: "1990", debt: 63.2}, {year: "2000", debt: 135.6}]',
].join("\n");

function render(content: string, isStreaming: boolean): string {
  return renderToStaticMarkup(
    createElement(VizdownStream, { content, isStreaming, theme: "light" }),
  );
}

describe("VizdownStream streaming placeholder", () => {
  it("cuts the hoisted program to a non-empty prefix that still lacks its data", () => {
    const cut = getVizRenderCode({ code: HOISTED_PARTIAL, closed: false }, true);
    expect(cut.trim()).not.toBe("");
    expect(cut).toContain("root = TrendCard(");
    expect(cut).not.toContain("rows =");
  });

  it("shows the placeholder, not a blank block, for an unclosed streaming block", () => {
    const html = render(`Intro\n\n\`\`\`viz\n${HOISTED_PARTIAL}`, true);
    expect(html).toContain(PLACEHOLDER);
    // The renderer still mounts, hidden, so it can take over once it has content.
    expect(html).toMatch(/class="vz-block"[^>]*aria-hidden="true"[^>]*style="visibility:hidden/);
  });

  it("does not wait on closed blocks or when not streaming", () => {
    const closed = render(`Intro\n\n\`\`\`viz\n${HOISTED_FULL}\n\`\`\`\n`, true);
    expect(closed).not.toContain(PLACEHOLDER);
    expect(closed).not.toContain("aria-hidden");

    const idle = render(`Intro\n\n\`\`\`viz\n${HOISTED_PARTIAL}`, false);
    expect(idle).not.toContain(PLACEHOLDER);
    expect(idle).not.toContain("aria-hidden");
  });

  it("waits only while pending and not yet filled", () => {
    expect(shouldShowVizPlaceholder(true, false)).toBe(true);
    expect(shouldShowVizPlaceholder(true, true)).toBe(false);
    expect(shouldShowVizPlaceholder(false, false)).toBe(false);
    expect(shouldShowVizPlaceholder(false, true)).toBe(false);
  });

  it("counts text, graphics, controls and loading views as visible content", () => {
    const fake = (text: string, match: boolean) => ({
      textContent: text,
      querySelector: () => (match ? ({} as Element) : null),
    });
    expect(hasVisibleVizContent(fake("", false))).toBe(false);
    expect(hasVisibleVizContent(fake("   \n", false))).toBe(false);
    expect(hasVisibleVizContent(fake("Japan debt", false))).toBe(true);
    expect(hasVisibleVizContent(fake("", true))).toBe(true);
  });
});
