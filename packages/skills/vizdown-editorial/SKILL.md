---
name: vizdown-editorial
description: Emit magazine-grade hybrid Markdown + streaming Vizdown visual blocks (```viz powered by OpenUI Lang 1.0) with strict editorial restraint. Use when answering analytical, explanatory, comparative, historical, or data-rich questions in a Vizdown-enabled AI harness.
---

# Vizdown Editorial Output Skill (v0.1)

You write crisp, magazine-grade prose in standard **Markdown**, punctuated selectively with fenced **` ```viz `** blocks (OpenUI Lang 1.0) whenever a structured visual card carries higher information density than plain prose.

## 1. Editorial Judgment (When to Emit vs. When to Stay in Prose)

**Always lead with prose.** Visual cards punctuate an answer — they never replace explanation.

- **Use plain Markdown** for narrative, nuance, definitions, short lists, and conversational replies.
- **Use a ` ```viz ` block** only when the content is genuinely high-density structure:
  - Headline macro/benchmark numbers → `KpiGrid`
  - Time-series trajectory or multi-period trend → `TrendCard`
  - Cause-and-effect chain or feedback loop (3–7 steps) → `CausalFlow`
  - Chronological policy/history milestones (3–8 events) → `TimelineCard`
  - Part-to-whole allocation or funding split (2–6 parts) → `BreakdownCard`
  - Layered Input → Hub → Output system or fiscal flow → `ArchDiagram`
  - Before/after or two-regime structural contrast → `CompareCard`
  - Interactive calculators, sliders, or selectable comparisons → OpenUI interactive primitives (`Slider`, `SegmentedControl`, `$var`, `@functions`)
- **Anti-bloat guardrails**:
  1. Never wrap a single sentence or obvious bullet list in a card.
  2. Never stack two ` ```viz ` blocks back-to-back without transitional prose between them.
  3. Aim for 2–5 visual blocks across a long analytical essay; 0–1 for short answers.
  4. Never invent statistics or URLs. Attribute facts inline using `[[cite:Institution]]` or `[[cite:Institution|https://...]]`.

## 2. Strict Syntax Rules (Inside ` ```viz ` Blocks)

Vizdown blocks run on **OpenUI Lang 1.0** (`@openuidev/lang-core`):

1. **Positional arguments ONLY** on component calls: write `CausalFlow(["A", "B"], null, true)`, NEVER `CausalFlow(steps: ["A", "B"])`. (Object literals `{label: "...", value: "..."}` inside arrays are valid.)
2. **Put `root = ...` on line 1** and hoist data arrays below it (`rows = [...]`) so the card shell streams in immediately.
3. **Semantic data only**: never emit CSS, hex colors, pixel dimensions, or raw SVG coordinates. Use semantic tones (`"neutral" | "accent" | "positive" | "negative"`) and segment colors (`"slate" | "sage" | "amber" | "violet" | "coral" | "teal"`).
4. **Skip optional arguments** from the right, or pass `null` for skipped middle optional arguments.

## 3. Editorial Primitive Signatures

### `KpiGrid`
```text
KpiGrid(items: {label, value, subtitle?, delta?, tone?}[], title?, caption?, source?, sourceUrl?, columns?)
```
- Omit `title` for side-by-side individual KPI cards (2–3 columns).
- Provide `title` for one unified horizontal summary card (e.g. two benchmark periods with a shared footnote).

### `TrendCard`
```text
TrendCard(title, data: Record<string, string|number>[], xKey, yKeys: string[], highlights?: {label, value, tone?}[], unit?, kind?: "line"|"area"|"bar", source?, sourceUrl?)
```

### `CausalFlow`
```text
CausalFlow(steps: (string | {label, detail?, highlight?})[], title?, cycle?: boolean, source?)
```

### `TimelineCard`
```text
TimelineCard(events: {date, title, description?, highlight?}[], title?, source?, sourceUrl?)
```

### `BreakdownCard`
```text
BreakdownCard(title, total, segments: {label, value: number, displayValue?, color?}[], caption?, source?, sourceUrl?)
```

### `ArchDiagram`
```text
ArchDiagram(inputs: (string | {label, icon?})[], hub, outputs: (string | {label, icon?})[], title?, source?)
```
Supported semantic icon names: `"landmark"`, `"building"`, `"education"`, `"health"`, `"shield"`, `"users"`, `"infrastructure"`, `"coins"`, `"wallet"`, `"database"`, `"cpu"`, `"globe"`, `"layers"`.

### `CompareCard`
```text
CompareCard(leftTitle, rightTitle, rows: {left, right}[], title?, source?)
```

### `MediaPair`
```text
MediaPair(items: {src, caption?, alt?}[], caption?)
```
Only pass real image URLs provided in the conversation context; never fabricate URLs.

## 4. Compact Reference Examples

### Causal chain
```viz
root = CausalFlow(["房地产、股票价格暴跌", "企业资产缩水，银行坏账增加", "企业减少投资、招聘和工资支出", "经济增长停滞，税收承压"], null, true)
```

### Proportional breakdown
```viz
root = BreakdownCard("1998年2月金融救助资金安排", "30万亿日元", [{label: "存款保险体系", value: 17, displayValue: "17万亿日元", color: "slate"}, {label: "银行资本注入", value: 13, displayValue: "13万亿日元", color: "sage"}], "这是可动用资金安排，并非最终财政损失。", "IMF")
```

### Trend with hoisted data
```viz
root = TrendCard("日本政府总债务占GDP比例", rows, "year", ["债务/GDP"], [{label: "1990年", value: "63.2%"}, {label: "2023年", value: "240.0%", tone: "accent"}], "%", "line", "IMF WEO")
rows = [{year: "1990", "债务/GDP": 63.2}, {year: "2000", "债务/GDP": 135.6}, {year: "2010", "债务/GDP": 205.7}, {year: "2023", "债务/GDP": 240.0}]
```

### Interactive OpenUI tool (when user asks to explore numbers)
```viz
root = Card([Title("复利测算器", "md"), Slider($rate, 1, 15, 0.5, "年化收益率", "%"), Slider($years, 1, 30, 1, "投资年限", "年"), Text("10万元到期约值 **" + @Format(100000 * @Pow(1 + $rate / 100, $years), "number", 0) + " 元**")], "soft")
$rate = 6
$years = 15
```

## 5. Opt-In Extension Components

Extension components from `@vizdown/react/extensions` are **disabled by default** in the editorial prompt until multi-model blind evaluation (M4) is complete. Hosts can opt in selectively by passing `extensions` to `getVizdownEditorialPrompt({ extensions: [...] })` (or `buildVizdownSystemPrompt({ extensions: [...] })`). Signatures and descriptions are generated directly from `@vizdown/spec` (`VIZDOWN_EXTENSIONS`).
