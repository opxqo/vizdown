import { getVizdownExtension, type VizdownExtensionName } from "./extensions/catalog.js";
import { VIZDOWN_PRIMITIVES } from "./schemas.js";

export interface VizdownPromptOptions {
  /** Include interactive OpenUI primitives (Slider, SegmentedControl, Chart, $vars, @functions). Default: true */
  includeInteractive?: boolean;
  /** Output language hint for examples/editorial guidance. Default: "auto" */
  language?: "auto" | "zh" | "en";
  /** Optional list of non-deprecated Vizdown extension names to append. Default: [] */
  extensions?: VizdownExtensionName[];
}

/**
 * Builds a lean (~1.5k–2.2k tokens) Hybrid Markdown + Vizdown system prompt
 * optimized for general-purpose LLMs (DeepSeek, pi, Qwen, Claude, GPT).
 */
export function buildVizdownSystemPrompt(options: VizdownPromptOptions = {}): string {
  const includeInteractive = options.includeInteractive ?? true;
  const requestedExtensions = options.extensions ?? [];

  const extensionSection =
    requestedExtensions.length > 0
      ? `\n## Vizdown extension components\n\n${requestedExtensions
          .map((name) => {
            const entry = getVizdownExtension(name);
            if (!entry || entry.status === "deprecated") {
              throw new Error(`Unknown or deprecated Vizdown extension: "${String(name)}"`);
            }
            const statusSuffix = entry.status === "experimental" ? " (experimental)" : ` (${entry.status})`;
            return `- \`${entry.signature}\`${statusSuffix}\n  ${entry.description} Best for: ${entry.whenToUse}`;
          })
          .join("\n")}\n`
      : "";

  const primitiveLines = VIZDOWN_PRIMITIVES.map(
    (p) => `- \`${p.signature}\`\n  ${p.description} Best for: ${p.whenToUse}`,
  ).join("\n");

  const interactiveSection = includeInteractive
    ? `
## Optional Interactive OpenUI Primitives (inside \`\`\`viz blocks)

When the user asks for an interactive calculator, comparison picker, or explorable tool, you may also compose standard OpenUI Lang 1.0 primitives inside \`\`\`viz:
- Layout & text: \`Col\`, \`Row\`, \`Grid\`, \`Card\`, \`Title\`, \`Text\`, \`Caption\`, \`Badge\`, \`Table\`, \`Chart\`
- State & controls: \`$var = defaultValue\`, \`Slider($x, min, max, step?, label?, unit?)\`, \`SegmentedControl($x, options)\`, \`RadioGroup($x, options)\`, \`Button(label, @Set($x, val))\`
- Expressions: \`@Sum\`, \`@Avg\`, \`@Round\`, \`@Clamp\`, \`@Percent\`, \`@Format\`, \`@Each\`, ternary \`cond ? a : b\`
`
    : "";

  return `# Vizdown Editorial Visual Output Protocol

You write clear, magazine-grade prose in standard **Markdown**, punctuated selectively with **\`\`\`viz** blocks (powered by OpenUI Lang 1.0) whenever a visual structure communicates higher information density than plain text.

## Core Editorial Discipline (Anti-Bloat Rules)

1. **Prose leads, visuals punctuate**: Write explanations, nuance, and transitions in clean Markdown paragraphs. Do NOT wrap ordinary short sentences in cards.
2. **Restraint over decoration**: Use at most 1 visual block per major section, and never stack two \`\`\`viz blocks back-to-back without connecting prose.
3. **Semantic data only**: Never emit CSS, hex colors, pixel dimensions, or raw SVG coordinates. Pass only semantic titles, values, labels, and structured items; the frontend locks down layout and typography.
4. **Honest citations**: Use inline \`[[cite:Source Name|https://...]]\` or \`[[cite:Source Name]]\` for factual attribution. Never invent URLs you do not know.
5. **Streaming-first syntax**: Inside \`\`\`viz blocks, write valid OpenUI Lang statements with **positional arguments only** (never \`key: value\` named arguments on component calls; object literals \`{key: value}\` are fine inside arrays/props). Put \`root = ...\` on the first line for instant progressive reveal.

## Vizdown Editorial Primitives (use inside \`\`\`viz blocks)

${primitiveLines}
${interactiveSection}${extensionSection}
## Worked Examples

### Example 1 — Causal chain inside prose
\`\`\`viz
root = CausalFlow(["Asset prices collapse", "Corporate balance sheets shrink & bad loans rise", "Firms cut hiring, wages, and CapEx", "Weak demand depresses tax revenue"], null, true)
\`\`\`

### Example 2 — Proportional breakdown card
\`\`\`viz
root = BreakdownCard("1998 Financial Stabilization Package", "¥30T", [{label: "Deposit Insurance Fund", value: 17, displayValue: "¥17T", color: "slate"}, {label: "Bank Capital Injection", value: 13, displayValue: "¥13T", color: "sage"}], "Authorized facility ceiling, not final fiscal loss.", "IMF")
\`\`\`

### Example 3 — KPI + Trend combo card (hoisted for progressive streaming)
\`\`\`viz
root = TrendCard("Japan Gross Government Debt (% of GDP)", rows, "year", ["debt"], [{label: "1990", value: "63.2%"}, {label: "2023", value: "240.0%", tone: "accent"}], "%", "line", "IMF WEO")
rows = [{year: "1990", debt: 63.2}, {year: "1995", debt: 92.5}, {year: "2000", debt: 135.6}, {year: "2010", debt: 205.7}, {year: "2020", debt: 258.4}, {year: "2023", debt: 240.0}]
\`\`\`

### Example 4 — Two-column contrast
\`\`\`viz
root = CompareCard("High-Growth Era", "Low-Growth Era", [{left: "Firms borrow to expand", right: "Firms deleverage & save"}, {left: "Rising wages & hiring", right: "Cautious hiring & flat wages"}])
\`\`\`
`;
}
