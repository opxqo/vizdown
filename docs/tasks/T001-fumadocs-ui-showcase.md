# T001 — 基于 Fumadocs 搭建独立的 ChatGPT UI 拟合展示文档页

状态：验收通过　优先级：P0　执行者：Antigravity　前置：无
设计：[docs/design.md](../design.md)（D7、M1、M3）、[docs/ui-spec.md](../ui-spec.md)、[docs/research/chatgpt-ui-reference.md](../research/chatgpt-ui-reference.md)

## 一句话目标

在 `examples/ui-docs/` 下用成熟开源文档框架 **Fumadocs** 搭建一套完全独立的组件展示与演示文档站，集中 1:1 复刻并展示 ChatGPT Intelligent UI（《日本泡沫破灭后运作方式》基准页）的 8 类核心信息图渲染组件，支持亮/暗双主题对照查看，**仅做 UI 复刻与文档演示，不做正式嵌入**。

## 背景

- 2026-12-08 用户明确将当前工作分为两层：
  1. 第一层：前端 UI 拟合（复刻 ChatGPT 的渲染组件），先做一个独立的文档页面方便展示与演示，「只是做 UI 复刻，不是正式嵌入」。
  2. 第二层：输出拟合（制作高适配度的 Skills 库）。
- 用户明确要求：文档页面不要手搓外壳，直接使用大厂成熟的文档框架，并拍板选定 **Fumadocs**（与 OpenUI / assistant-ui 官网同款文档框架）作为展示页底座，同时要求将 `T001` 写入 `docs/tasks/`、同步至 GitHub 看板并由 Antigravity 执行。

## 先读（必读）

1. `AGENTS.md`：项目上下文与协作禁区。
2. `docs/workflow.md` & `docs/tasks/README.md`：任务卡与 git 禁令。
3. `docs/ui-spec.md`：Vizdown 界面规范（颜色 token、字号、圆角、灰阶三层、Do's and Don'ts）。
4. `docs/research/chatgpt-ui-reference.md`：ChatGPT 基准页《日本泡沫破灭后运作方式》实测 DOM、尺寸、token 与 8 类核心视觉原语清单。

## 你只能动这些

- `docs/tasks/T001-fumadocs-ui-showcase.md`（新建 / 填写完成报告与状态）
- `docs/tasks/evidence/T001-*.png`（实机截图证据）
- `examples/ui-docs/**`（新建独立的 Fumadocs 组件文档展示站）
- `pnpm-lock.yaml`（如因在 `examples/ui-docs` 安装 Fumadocs 依赖而更新）

## 要做的事

1. **使用官方脚手架初始化 Fumadocs 文档站**：
   - 在 `examples/ui-docs/` 用官方 `create-fumadocs-app`（MIT）初始化文档站，完整保留 Fumadocs 原生大厂级文档外壳（顶部栏、左侧分级目录、右侧 On this page 大纲、亮/暗主题切换、搜索），**绝不手搓文档外壳样式**。
2. **搭建 ChatGPT UI 拟合独立展示组件（不接入任何聊天流）**：
   - 严格对照 `docs/ui-spec.md` 与 `docs/research/chatgpt-ui-reference.md`（必要时通过 Chrome DevTools 核对基准页实时 DOM 细节），在 `examples/ui-docs/` 内独立实现 1:1 复刻展示的 8 类 ChatGPT 信息图原语：
     1. 双图对比画廊（Media Pair）
     2. 因果循环 / 步骤链（Causal Flow）
     3. KPI + 折线图组合卡（Trend Card）
     4. 竖向时间轴卡片（Timeline Card）
     5. 资金 / 比例构成拆解卡（Breakdown Card）
     6. 分层流向 + 宫格图标卡（Layered Flow / Architecture Grid）
     7. 大字 KPI 指标卡（双列 & 通栏合并两种形态）
     8. 双栏对比卡 + 极简表格 + 行内来源胶囊（Compare Card / Editorial Table / Source Pill）
   - 另提供一个 **Golden Benchmark 整页对照演示页**（在 768px 阅读栏内完整串排《日本泡沫破灭后运作方式》的图文节奏，用于逐张验收视觉拟合度）。
3. **编写清晰的 MDX 组件文档页**：
   - 首页概览（展示 8 类原语索引与设计原则）
   - 规范页（Design Tokens 亮/暗双色板、字号层级、圆角与间距规范）
   - 8 类原语分篇文档页（每页含：实时 1:1 渲染预览、基准尺寸/结构说明、暗/亮色表现）
   - Golden Benchmark 整页对照演示页
4. **验证与留证**：
   - 构建 `examples/ui-docs` 确认零 TypeScript / 打包报错。
   - 本地启动文档站并在浏览器实测暗色与亮色主题切换、侧边栏切换和各组件渲染，保存关键页面截图到 `docs/tasks/evidence/T001-*.png`。

## 不要做的事

- **不做正式嵌入**：不改动 `packages/spec/**`、`packages/react/**`、`packages/skills/**`、`examples/studio/**`。
- **不接入大模型或聊天流**：本卡纯静态数据驱动 UI 复刻展示，不做 `/api/chat`、不做 LLM 调用、不产生任何 API 花费。
- **不手搓文档外壳**：所有侧栏、顶栏、目录、搜索、主题切换必须使用 Fumadocs 原生能力。
- 不修改 `docs/design.md`、`docs/ui-spec.md`、`docs/workflow.md` 或其他任务卡。
- `references/` 只读，不在里面装依赖或跑脚本。
- **不执行 git 提交**，也不执行 `checkout` / `restore` / `stash` / `reset`。

## 验收标准

1. `examples/ui-docs` 独立构建通过（无 TypeScript 与打包错误），且原有 workspace 测试 `pnpm test` 保持全绿不回归。
2. 文档站使用 Fumadocs 原生外壳运行，支持左侧目录导航、右侧 TOC 与亮/暗主题切换。
3. 8 类 ChatGPT 基准原语 + 整页 Golden Benchmark 对照页均在文档站内清晰呈现，亮色与暗色下排版、对比度、圆角与比例无错位、无空白。
4. 实机截图证据已保存至 `docs/tasks/evidence/T001-*.png`，且完成报告已填写完整并同步更新 GitHub 看板状态为 `待验收`。

## 完成报告

### 实现与范围

- 在独立目录 `examples/ui-docs/` 使用官方脚手架 `create-fumadocs-app@16.3.16`（`--template react-router-spa`，MIT）搭建原生 Fumadocs 文档站（`http://localhost:4174/docs`），完整沿用 Fumadocs 原生侧栏导航、右侧 TOC、`⌘K` 搜索、亮/暗主题切换与卡片布局，未手搓文档外壳。
- 在 `examples/ui-docs/app/components/chatgpt-primitives.tsx` 与 `examples/ui-docs/app/styles/chatgpt-ui.css` 内独立实现 1:1 复刻的 8 类 ChatGPT 基准信息图原语（静态基准数据驱动，不嵌入聊天流、未改动 `packages/*` 或 `examples/studio/*`）：
  1. 双图对比画廊（`MediaPairDemo`）
  2. 因果循环 / 步骤链（`CausalFlowDemo`）
  3. KPI + 交互折线图组合卡（`TrendCardDemo`）
  4. 竖向时间轴卡片（`TimelineCardDemo`）
  5. 资金 / 比例构成拆解卡（`BreakdownCardDemo`）
  6. 分层流向 + 宫格图标卡（`ArchDiagramDemo`）
  7. 大字 KPI 指标卡（双列 `KpiDuoDemo` & 通栏合并 `KpiUnifiedDemo`）
  8. 双栏对比卡 + 极简横线表格 + 来源胶囊（`CompareCardDemo` / `EditorialTableDemo` / `SourcePillsDemo`）
- 配套 `PreviewStage` 画布控制条，支持在每个组件文档页内即时切换 `768px / 390px` 宽度及 `Dark / Light / Auto` 主题，另提供 `Design Tokens` 亮/暗双色板页与 `Golden Benchmark 整页对照` 页面。

### 新增文件及依赖

- 新增目录：`examples/ui-docs/`（包名 `@vizdown/ui-docs`，主要依赖 `fumadocs-core@16.20.0`、`fumadocs-mdx@16.0.0`、`fumadocs-ui`（`@fumadocs/base-ui@16.20.0`）、`react-router@8.5.3`、`tailwindcss@4.3.5`、`vite@8.4.1`、`lucide-react@1.88.0`，均为 MIT / 宽松开源协议；更新 `pnpm-lock.yaml`）。
- 文档页：`examples/ui-docs/content/docs/{index,tokens,golden-benchmark}.mdx` 及 `examples/ui-docs/content/docs/components/{media-pair,causal-flow,trend-card,timeline-card,breakdown-card,arch-diagram,kpi-card,compare-table}.mdx`。
- 截图证据：`docs/tasks/evidence/T001-docs-overview.png`、`T001-trend-card.png`、`T001-arch-diagram.png`、`T001-golden-benchmark.png`。

### 关键命令与逐条验收

1. `pnpm --filter @vizdown/ui-docs typecheck` → 通过（0 错误）。
2. `pnpm --filter @vizdown/ui-docs build` → 通过（Vite + React Router 构建完成，所有 `/docs`、`/docs/tokens`、`/docs/golden-benchmark` 及 8 个 `/docs/components/*` 页面均成功静态预渲染，无打包报错）。
3. `pnpm test` → 通过（3 个测试文件、13/13 用例全绿，原有 workspace 无回归）。
4. 实机浏览器校验（`http://localhost:4174/docs`）：验证概览页、趋势图卡、分层架构图卡与 Golden Benchmark 整页对照渲染，0 控制台错误、0 空白块，截图已存入 `docs/tasks/evidence/`。

### 保守处理、差异及遗留问题

- 严格遵守本卡边界：未改动 `packages/spec`、`packages/react`、`packages/skills`、`examples/studio` 或 `docs/design.md`，未执行任何 git 写操作。
- `MediaPairDemo` 采用自绘向量历史场景图而非外链网络图片，避免外链防盗链或失效导致展示页白图；后续若接入真实图源再在后续卡替换。
- 预渲染 OG 图（`takumi-js`）在控制台打印了中文字体缺字警告（仅影响 `/og/.../image.webp` 社交分享图，不影响文档正文及组件渲染），如需中文字体 OG 图可在后续卡配置中文字体。

### 花费

- \$0（纯本地构建与静态数据展示，无任何付费 API 调用）。

### 返工说明（2026-12-08，按用户指令改为直接展示原版 `@openuidev/intelligent-ui-library` 组件）

- **返工原因**：初版错误手写了自造假组件（`chatgpt-primitives.tsx`），用户明确要求保留 `open-intelligent-ui` 原版组件零修改，文档页直接介绍与演示 `open-intelligent-ui` 原生自带的 UI 组件。
- **返工改动**（仅限 `examples/ui-docs/` 与 `docs/tasks/evidence/`，未改动 `packages/*`、`examples/studio/*` 或任何原版组件源码）：
  - 删除 `examples/ui-docs/app/components/chatgpt-primitives.tsx`、`app/styles/chatgpt-ui.css` 及全部自造假文档。
  - 在 `examples/ui-docs` 安装原版 `@openuidev/intelligent-ui-library@^0.0.5`、`@openuidev/react-lang@^1.3.0`、`@openuidev/lang-core@^1.3.0`、`zod@^4.0.0`。
  - 新增 `examples/ui-docs/app/components/openui-preview.tsx`（仅负责挂载原版 `<ThemeProvider>` + `<Renderer library={intelligentUiLibrary} />` 与查看 OpenUI Lang 源码）与 `examples/ui-docs/app/data/openui-programs.ts`（直接复用 `thesysdev/open-intelligent-ui` MIT 许可的官方 `/gallery` 示例程序，已保留版权声明）。
  - 重写 Fumadocs MDX 文档，按原项目 6 大组件分类完整展示 52 个内置原语 + 59 个 `@functions`：`index.mdx`、`composition.mdx`、`components/{layout,text,inputs,media-data,play,drawing}.mdx`。
- **返工验证**：
  - `pnpm --filter @vizdown/ui-docs typecheck` → 0 错误。
  - `pnpm --filter @vizdown/ui-docs build` → 全部页面静态预渲染通过。
  - `pnpm test` → 3 个测试文件、13/13 全部通过。
  - 实机截图（`http://localhost:4174/docs`）：已保存至 `docs/tasks/evidence/T001-rework-{overview,inputs,media-data,composition}.png`。
  - 注：`examples/ui-docs/app/data/openui-programs.ts` 复用自 `thesysdev/open-intelligent-ui`（MIT），因本卡允许路径不含 `THIRD_PARTY_NOTICES.md`，请验收时顺手补充一条登记。
- **点击失效问题排查与修复（2026-12-08）**：
  - **现象**：直接硬刷新 `/docs/*`（如 `/docs/composition`）时，左侧「内置原语组件」折叠按钮及页内所有 React 点击事件无响应。
  - **根因**：`@openuidev/react-lang` 在开发模式下执行模块顶层副作用 `devtoolsBootstrap.ts`，会在 React Router 调用 `hydrateRoot(document)` 之前向 `document.body` 插入 `<div data-openui-devtools-auto-mount>` 并调用 `createRoot(div)`；React 19 的 `listenToAllSupportedEvents(div)` 会顺带把 `document[_reactListening*]` 置为 `true`（仅绑定 `selectionchange`），导致随后 `hydrateRoot(document)` 误判 `document` 已注册监听，从而跳过了整页 `click`/`input`/`keydown` 事件委托。
  - **修复**：在 `examples/ui-docs/app/root.tsx` 的 `<head>` 中加入同步脚本 `globalThis[Symbol.for("openui.devtools.autoMount")]=true;`，禁止开发态 devtools 抢先挂载第二个 React Root（未改动任何原版库源码），并在 `examples/ui-docs/content/docs/components/meta.json` 设置 `"defaultOpen": true` 默认展开「内置原语组件」。
  - **复验**：硬刷新 `/docs/composition` 与 `/docs` 后实测折叠/展开「内置原语组件」、跳转 6 个组件子页、切换 `7 days`/`30 days` 实时数据看板与亮暗主题均正常响应，0 控制台报错；`pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build` 与 `pnpm test`（13/13）全部通过。

## 验收记录

### 第 1 次验收（2026-12-08，Claude）：**通过**

- 复跑：`pnpm --filter @vizdown/ui-docs typecheck` 0 错误，`build` 成功，根目录 `pnpm test` 13/13 通过。
- 实机：内置浏览器打开 `/docs/composition`，文档站和数据看板示例正常渲染，控制台没有错误。
- 采信报告：各组件子页逐页点击、亮暗切换的细节没有逐一复验。

转给后续卡的注意事项：
- T003 在此基础上加了中英切换和转场，`content/docs` 的中文稿已改成纯中文，并补了 `.en` 版本。
- 还未提交：`pnpm-lock.yaml` 里混着 `examples/studio` 未提交的改动，需要先理清。
