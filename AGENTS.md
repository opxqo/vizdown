# AGENTS.md — Vizdown Project Context

This file gives any AI agent in a fresh session immediate, full continuity on **Vizdown**.

## Project Mission

Build and maintain **Vizdown**, an open-source streaming rich-text & editorial infographic rendering library for AI harnesses (DeepSeek, `pi`, and custom agent UIs), bringing ChatGPT Intelligent UI-caliber visual reading quality via three tightly coupled layers built atop **`thesysdev/open-intelligent-ui`** (`@openuidev/intelligent-ui-library`, `@openuidev/lang-core`, `@openuidev/react-lang`) and **`vercel/streamdown`**:

1. **Protocol & Parser (`packages/spec` — `@vizdown/spec`)**: Hybrid Markdown + fenced OpenUI Lang (` ```viz ` / ` ```openui `) incremental streaming parser, editorial primitive Zod schemas (single source of truth), graceful Markdown fallback, and lean system-prompt builder.
2. **Frontend Renderer (`packages/react` — `@vizdown/react`)**: Extends `@openuidev/intelligent-ui-library` via `library.extend(...)` with 8 magazine-grade, locked-layout editorial infographic primitives (`KpiGrid`, `TrendCard`, `CausalFlow`, `TimelineCard`, `BreakdownCard`, `ArchDiagram`, `CompareCard`, `SourcePill`), paired with `Streamdown` for prose in `<VizdownStream />` + dark/light ChatGPT-grade tokens.
3. **Backend Skills (`packages/skills` — `@vizdown/skills`)**: Agent Skills (`vizdown-editorial/SKILL.md`) and prompt helpers encoding both exact Vizdown hybrid syntax (derived from `@vizdown/spec`) and **editorial judgment / anti-bloat discipline** so non-fine-tuned models emit clean, restrained visual blocks.
4. **Studio (`examples/studio` — `@vizdown/studio`)**: Lean Vite + React workbench inspired by `open-intelligent-ui` (`/gallery` + Golden Benchmark live token-streaming player + Live Hybrid Playground & OpenAI-compatible Chat), stripped of unrelated game demos.

## Core Design Decisions (Locked In)

- **Foundation**: Built directly on OpenUI (`@openuidev/intelligent-ui-library` + `@openuidev/lang-core` + `@openuidev/react-lang`, MIT) + `streamdown` for streaming Markdown prose.
- **Hybrid Mode**: Prose stays native streaming Markdown (zero bloat, DeepSeek/`pi` friendly); high-density visual cards and interactive widgets run inside fenced ```` ```viz ```` blocks powered by OpenUI Lang 1.0 `<Renderer />`.
- **Semantic data only from models**: Models emit semantic content/data; frontend locks down all colors, spacing, typography, layout grids, and SVG geometry.
- **Progressive streaming & zero crashes**: Cards render progressively as lines stream in (OpenUI hoisting + unterminated fence handling); malformed blocks degrade gracefully to clean Markdown.
- **Restraint over decoration**: Prose carries narrative; visual cards appear only for high-information-density structures (trends, KPIs, timelines, causal chains, breakdowns, comparisons, layered flows).

## Persisted Context & References (Read First in New Sessions)

- Session history & decisions: `docs/sessions/2026-12-08-project-inception.md`
- ChatGPT live DOM / UI benchmark reference: `docs/research/chatgpt-ui-reference.md`

## Key Open-Source Reference Repositories

- `thesysdev/open-intelligent-ui` & `thesysdev/openui` — Adopted OpenUI Lang & Intelligent UI foundation (MIT)
- `vercel/streamdown` — Adopted streaming Markdown prose foundation
- `vercel-labs/json-render` — Zod-constrained streaming UI specs (`SpecStream`)
- `a2ui-project/a2ui` — Cross-platform Agent-to-UI streaming protocol
- `assistant-ui/assistant-ui` — Chat UI shell & message stream integration target
- `mdocui/mdocui` & `domuk-k/c0` — Markdown-inline component tags & streaming repair patterns
- `ant-design/x` & `richardgill/llm-ui` — Enterprise chat components & headless stream throttling
