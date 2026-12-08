# Session 02 — 确立 OpenUI 基座与 Vizdown v0.1 全链路落地

- **日期**：2026-12-08
- **核心架构决策**：
  1. **基座选型**：直接基于 `thesysdev/open-intelligent-ui`（`@openuidev/intelligent-ui-library` + `@openuidev/lang-core` + `@openuidev/react-lang`，MIT）与 `vercel/streamdown` 构建。
  2. **混合输出流协议（Hybrid Mode）**：正文叙述走原生流式 Markdown（`Streamdown`，对 DeepSeek / `pi` / Qwen 友好且零冗余），高密度信息图与交互工具走围栏 ```` ```viz ```` 内的 OpenUI Lang 1.0。
  3. **三包 Monorepo + 精简 Studio**：剔除原版 `clash`/`chess` 等无关游戏示例，保留 `library.extend()`、暗/亮色 Design Tokens、Gallery、Golden Benchmark 与 Playground。

## 已落地模块

- **`packages/spec` (`@vizdown/spec`)**：混合 Markdown + ```` ```viz ```` 流式解析器（支持未闭合围栏渐进输出、自动补全 `root =`、行内 `[[cite:...]]` 胶囊转换、异常块语义降级为 Markdown）、9 类编辑级原语 Zod v4 Schema、精简系统提示词生成器。
- **`packages/react` (`@vizdown/react`)**：基于 `intelligentUiLibrary.extend(...)` 扩展 9 个编辑级信息图原语（`KpiGrid`、`TrendCard`、`CausalFlow`、`TimelineCard`、`BreakdownCard`、`ArchDiagram`、`CompareCard`、`SourcePill`、`MediaPair`），配双主题 CSS Tokens 与 `<VizdownStream />` 混合流组件。
- **`packages/skills` (`@vizdown/skills`)**：`vizdown-editorial/SKILL.md` Agent Skill + `getVizdownEditorialPrompt()`。
- **`examples/studio` (`@vizdown/studio`)**：Vite + React 调试台（《日本泡沫破灭后运作方式》黄金基准流式回放器 + 组件 Gallery + 实时双栏 Playground）。
