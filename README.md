# Vizdown

> Streaming visual Markdown & editorial infographic primitives for AI harnesses — **Hybrid Markdown (`Streamdown`) + OpenUI Lang (`@openuidev/intelligent-ui-library`) + Backend Agent Skills**.

## Architecture

Vizdown builds directly atop **`thesysdev/open-intelligent-ui`** (`@openuidev/intelligent-ui-library`, `@openuidev/lang-core`, `@openuidev/react-lang`) and **`vercel/streamdown`**, combining the strengths of both worlds in **Hybrid Mode**:

- **Prose stays native streaming Markdown** (zero bloat, DeepSeek / `pi` / Qwen / Claude friendly).
- **High-density infographics & interactive tools** stream progressively inside fenced ```` ```viz ```` blocks powered by OpenUI Lang 1.0 (`library.extend()`).
- **Zero crashes**: unterminated fences paint progressively line by line; malformed blocks automatically degrade to clean Markdown lists.

### Monorepo Packages

| Package | Path | Responsibility |
| :--- | :--- | :--- |
| **`@vizdown/spec`** | `packages/spec` | Hybrid Markdown + ```` ```viz ```` streaming parser, 9 editorial primitive Zod schemas, graceful fallback extractor, and lean system-prompt builder (~1.8k tokens). |
| **`@vizdown/react`** | `packages/react` | Extends `@openuidev/intelligent-ui-library` with 9 locked-layout editorial infographic primitives (`KpiGrid`, `TrendCard`, `CausalFlow`, `TimelineCard`, `BreakdownCard`, `ArchDiagram`, `CompareCard`, `SourcePill`, `MediaPair`) + `<VizdownStream />` + Dark/Light tokens. |
| **`@vizdown/skills`** | `packages/skills` | Drop-in Agent Skill (`vizdown-editorial/SKILL.md`) and programmatic prompt helpers encoding syntax + editorial anti-bloat discipline. |
| **`@vizdown/studio`** | `examples/studio` | Vite + React workbench featuring the Golden Benchmark streaming player (*《日本泡沫破灭后运作方式》*), Editorial + OpenUI Gallery, and Live Hybrid Playground. |

## Quickstart

```bash
pnpm install
pnpm build
pnpm test
pnpm dev
```

Open `http://localhost:4173` to explore **Vizdown Studio**:
- **Golden Benchmark**: 1:1 editorial recreation with live token-streaming playback and Dark/Light switching.
- **Gallery**: All 9 editorial primitives + live OpenUI interactive calculator composition.
- **Playground & Skill**: Edit hybrid Markdown + ```` ```viz ```` live, test graceful degradation on malformed blocks, and copy the `@vizdown/skills` system prompt.

## Minimal Usage

```tsx
import { VizdownStream } from "@vizdown/react";
import "@vizdown/react/styles.css";

export function AssistantMessage({ text, isStreaming }: { text: string; isStreaming: boolean }) {
  return <VizdownStream content={text} isStreaming={isStreaming} theme="dark" />;
}
```
