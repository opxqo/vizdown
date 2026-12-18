# T013 — 补齐 ChatGPT 渲染能力全景测试剩余缺口：Mermaid 14 项预设与 `block-beta` 修复、区块 7.3 原稿源码恢复

状态：验收通过　优先级：P1　执行者：Codex（实现）、Antigravity（验收）　前置：无（在 `examples/ui-docs` 文档站完成，供后续 T012 迁包一并带入 `packages/*`）
设计：[docs/design.md](../design.md)（D3、D4、D5、D6）、[docs/ui-spec.md](../ui-spec.md)、[docs/tasks/T011-extension-catalog-standardization.md](./T011-extension-catalog-standardization.md)

## 一句话目标

在 `examples/ui-docs` 文档站中，将 `MermaidDiagram` 的全景示例从 30 项扩展至 **44 项**（100% 覆盖 ChatGPT 全景测试中实际可渲染的 41 种 Mermaid 图表，并补入 `mermaid@12.4.1` 原生支持的 `usecase-beta` 与 `agentflow-beta`），彻底修复 `block-beta` 在 React 19 `hydrateRoot(document)` 下的循环引用崩溃，并把 `blocks/index` 7.3 节缺失的两段 TypeScript 示例代码从原稿补齐。

## 背景

- 2026-12-11，对照本地 Chrome 中 ChatGPT《生成渲染能力全景测试》与当前仓库盘点：
  - 5 大渲染体系里，富文本、语义矢量图（30/30）、交互式数据图表（41/41 + `Plot`/`Meter`）、生成式交互组件（40/40）均已覆盖完成；
  - 仅剩 2 处全景展示缺口：
    1. **Mermaid 预设缺口**：ChatGPT 实测渲染成功 41 种图表（另列 4 种因 ChatGPT 停留在 `v11.16.0` 而报错）。当前文档站预设为 30 项（`mmd-01`–`mmd-30`，含 1 项自定义统一架构图 `mmd-30-unified-arch`），对照实测清单缺 **12 项已可渲染图表**（含此前因 React 19 崩溃临时替换的 `block-beta`），且我们安装的 `mermaid@12.4.1` 检测器已原生内置其中 2 项 ChatGPT 报错的新图（`usecase-beta`、`agentflow-beta`），合计可补齐 **14 项**。
    2. **文档原稿缺漏**：`examples/ui-docs/content/docs/blocks/index.mdx`（及 `.en.mdx`）第 7.3 节有两处「原稿存档缺正文，无法还原」占位提示，现已从原对话完整取回源码。
- 2026-12-11，用户确认范围与顺序：
  - 本卡聚焦「补齐 ChatGPT 全景测试缺口（Mermaid 预设补齐 + 修复 `block-beta` + 补回 `blocks` 7.3 源码）」，不在此卡新增通用交互或媒体组件；
  - 先在 `examples/ui-docs` 文档站完成并验收，后续由 T012 迁包时一并带入 `packages/*`。

## 先读（必读）

1. `AGENTS.md`、`docs/design.md`（D4、D5、D6）、`docs/ui-spec.md`、`docs/workflow.md`、`docs/tasks/README.md`。
2. `examples/ui-docs/app/extensions/diagrams/mermaid-diagram/mermaid-diagram.tsx`：`MermaidDiagramRenderer` 的串行渲染队列 `enqueueMermaidRender`、`mermaid.parse()` / `mermaid.render()` 调用与四态渲染。
3. `examples/ui-docs/app/extensions/diagrams/mermaid-diagram/themes.ts` 与 `mermaid-overrides.css`：ChatGPT 深浅色 token 与外层作用域 CSS 规则（特别注意：**严禁**把图类专属规则写进未限定的全局选择器，避免跨图样式污染）。
4. `examples/ui-docs/app/data/mermaid-presets.ts` 与 `mermaid-programs.ts`：现有 30 项预设结构与 OpenUI Lang 序列化方式。
5. `examples/ui-docs/content/docs/extensions/diagrams/mermaid-diagram/` 下全部文件（`meta.json`、`meta.en.json`、`index`、`engineering`、`data`、`infrastructure` 的 `.mdx` 和 `.en.mdx`）。
6. `examples/ui-docs/content/docs/blocks/index.mdx` 与 `index.en.mdx` 第 99–116 行（7.3 节）。
7. `examples/ui-docs/app/extensions/catalog.ts` 与 `catalog.test.ts`：目录一致性与路由/链接校验规则。
8. `examples/ui-docs/react-router.config.ts`：确认新增文档页自动进入预渲染列表，无需手写路径。

## 你只能动这些

- `examples/ui-docs/app/extensions/diagrams/mermaid-diagram/**`（修复 `block-beta` 渲染与必要的新图类作用域样式）
- `examples/ui-docs/app/data/mermaid-presets.ts`（新增 14 项预设及类型扩展）
- `examples/ui-docs/app/data/mermaid-presets.test.ts`（新建测试）
- `examples/ui-docs/content/docs/extensions/diagrams/mermaid-diagram/**`（更新索引与 3 个已有分页，新增 `advanced.mdx` / `advanced.en.mdx`，更新 `meta.json` / `meta.en.json`）
- `examples/ui-docs/content/docs/blocks/index.mdx` 与 `index.en.mdx`（仅补齐 7.3 节两段代码）
- `docs/tasks/T013-chatgpt-showcase-gap-closure.md`（填写完成报告）
- `docs/tasks/evidence/T013-*`（实测截图）

## 要做的事

### 1. 彻底修复 `block-beta` 在 React 19 `hydrateRoot(document)` 下的崩溃

- **已定位的根因**：
  - `mermaid@12.4.1` 的 `blockDiagram` 布局函数在 `node_modules/mermaid/dist/chunks/mermaid.core/blockDiagram-BEDRHYPZ.mjs` 第 1832 行直接执行了 `log.debug("getBlocks", JSON.stringify(root, null, 2))`；
  - `blockRenderer.ts`（同文件第 2092–2096 行）在非 `sandbox` 模式下调用 `d3select("body")`，导致 `root` 的 d3 节点对象间接持有主文档 `HTMLHtmlElement` 引用；
  - 本站（React Router 7 + React 19）采用 `hydrateRoot(document)`，主文档 `HTMLHtmlElement` 上挂有循环引用的 `__reactFiber$` 属性，因此 `JSON.stringify(root)` 必然抛出 `Converting circular structure to JSON -> HTMLHtmlElement.__reactFiber$`。
- **修复要求**（在 `mermaid-diagram.tsx` 内解决，**严禁修改或 patch `node_modules/mermaid`**）：
  - 当检测到源码为 `block-beta`（或 `block` 块状图，例如 `/^\s*block(?:-beta)?(?:\s|$)/m`）时，在**隔离文档上下文**中完成 Mermaid 渲染（优先验证：使用 Mermaid 原生 `securityLevel: 'sandbox'` 或一个独立的隐藏同源空白 `<iframe>` 的干净 `contentDocument`，其 `<html>` 不受 React `hydrateRoot` 污染；渲染完成后提取最终 `<svg>...</svg>` 字符串交回组件状态 `svgHtml`，并及时清理临时 iframe/容器，不留内存或 DOM 泄漏）。
  - 最终渲染在页面上的必须是普通内联 `<svg>`（放进现有 `.vizdown-mermaid-canvas`），使 `block-beta` 与其他 43 张图一样支持 **Dark / Light 切换、8 套主题、`data-mermaid-theme` / `data-mermaid-surface` 样式作用域、缩放（50%–200%）和一键复制源码**。
  - 保证不破坏 `enqueueMermaidRender` 串行队列，不能把 `securityLevel: 'sandbox'` 污染到紧随其后的其他图表渲染中（每次 `mermaid.initialize(cfg)` 明确重置配置）。

### 2. 在 `mermaid-presets.ts` 中新增 14 项预设（保留旧 ID，总计 44 项）

- **强约束**：
  - **绝对不能修改或重编号现有的 `mmd-01` 到 `mmd-30` 及其 `id`**（T011 约定示例 ID 为公开接口，一律不变）。
  - 将 `MermaidPreset['category']` 联合类型扩展为 `'flow' | 'engineering' | 'knowledge' | 'data' | 'infrastructure' | 'advanced'`。
  - 新增 `mmd-31` 到 `mmd-44` 共 14 项预设，具体清单与归属分类如下（演示内容严格对齐 ChatGPT 全景测试原稿主题）：

| 编号 | 预设 ID | 分类页 (`category`) | 中文名（纯中文） | 英文名（纯英文） | Mermaid 关键字 | 参考数据与内容要点 |
|---|---|---|---|---|---|---|
| 31 | `mmd-31-c4-component` | `engineering` | C4 组件图 | C4 Component Diagram | `C4Component` | `Agent Runtime` 容器内含 `Planner`、`Tool Manager`、`Memory Manager`（Python）三个组件及 Dispatches / Reads context / Stores results 关系 |
| 32 | `mmd-32-c4-dynamic` | `engineering` | C4 动态图 | C4 Dynamic Diagram | `C4Dynamic` | `User` → `Web UI [React]` → `Agent Runtime [Python]` → `Model API` 的 1–4 步任务执行顺序 |
| 33 | `mmd-33-usecase` | `engineering` | UML 用例图 | UML Use Case Diagram | `usecase-beta` | `User`、`Admin` 角色与 Submit Task / Chat with Agent / Manage Tools / View Logs 等用例关系（`mermaid@12.4.1` 原生支持） |
| 34 | `mmd-34-xy-line` | `data` | 折线图 | XY Line Chart | `xychart-beta` | `Average Response Latency`（Jul–Dec，0–500 ms 单折线趋势） |
| 35 | `mmd-35-venn` | `data` | 韦恩图 | Venn Diagram | `venn-beta` | `AI Agent Capabilities`：`Model`、`Harness`、`Tools` 三集合及 Planning / Execution / Function Calling / AI Agent 交集 |
| 36 | `mmd-36-block` | `infrastructure` | 块状架构图 | Block Diagram | `block-beta` | `React Frontend`、`FastAPI Gateway`、`Planner` / `Tools` / `Memory`、`LLM Provider` / `Database` / `Redis` / `Vector DB` 多列块状布局 |
| 37 | `mmd-37-treeview` | `infrastructure` | 文件目录树 | File Tree View | `treeView-beta` | `agent-platform` 工程目录（`frontend/src/{components,hooks,renderers}`、`backend/{agents,tools,schemas}`、`docker-compose.yml`、`README.md`） |
| 38 | `mmd-38-swimlane` | `infrastructure` | 泳道图 | Swimlane Diagram | `swimlane-beta` | `User` / `Frontend` / `Agent` 三泳道：Submit Task → Send Request → Plan Task → Execute Tools → Render Result → Review Report |
| 39 | `mmd-39-wardley` | `advanced` | Wardley 战略地图 | Wardley Map | `wardley-beta` | `AI Agent Technology Strategy`：Genesis / Custom Built / Product / Commodity 演进轴上的 User Experience、Agent Harness、Model API、Vector Database、Cloud Hosting |
| 40 | `mmd-40-cynefin` | `advanced` | Cynefin 决策框架图 | Cynefin Framework | `cynefin-beta` | `Agent Decision Framework`：Complex / Complicated / Chaotic / Clear / Confusion 象限及 Autonomous Research、System Architecture、Production Outage、Standard API Requests 等示例 |
| 41 | `mmd-41-eventmodeling` | `advanced` | 事件建模图 | Event Modeling | `eventmodeling` | `UI/Automation`、`Command/Read Model`、`Events` 泳道串联 `ChatInterface`、`SubmitTask`、`TaskCreated`、`ExecuteAgent`、`ToolCompleted`、`ReportGenerated`、`TaskResult`、`ResultPreview` |
| 42 | `mmd-42-agentflow` | `advanced` | Agent 专用流程图 | Agentflow Diagram | `agentflow-beta` | `User Request` 经 `Research Agent` / `Coding Agent` 等流式节点协作产出最终报告（以 `mermaid@12.4.1` 内置 `agentflow` 解析器实际支持的语法为准） |
| 43 | `mmd-43-railroad` | `advanced` | 铁路语法图 | Railroad Diagram | `railroad-ebnf-beta` / `railroad-beta` | `command = "agent" action ["--verbose"]`、`action = "run" \| "stop" \| "status"` CLI 语法图（按 `mermaid@12.4.1` 实际支持的关键字编写） |
| 44 | `mmd-44-info` | `advanced` | 版本信息图 | Mermaid Version Info | `info` | `info` 诊断图，展示当前内置渲染器版本（`12.4.1`） |

- **语法实测优先**：对于 `usecase-beta`、`venn-beta`、`treeView-beta`、`swimlane-beta`、`wardley-beta`、`cynefin-beta`、`eventmodeling`、`agentflow-beta`、`railroad-*` 等较新语法，请先查阅 `examples/ui-docs/node_modules/mermaid/dist/` 对应 chunk 的 parser 关键字并实测 `mermaid.parse()` 与浏览器真实渲染，确保 **14 张全部能渲染出清晰完整的 SVG**，不允许留下解析错误或空白画布。若某一项确属 `mermaid@12.4.1` 引擎自身未实现/语法不兼容，必须定位到引擎源码证据并在完成报告里写明，不要悄悄跳过或用 `flowchart` 冒充。

### 3. 深浅色视觉校对与作用域样式补齐

- 逐张检查新增 14 张图在 **Dark Mode（`chatgpt` 默认主题）** 与 **Light Mode** 下的呈现效果：
  - 文字、坐标轴、边界线、标题与背景之间有足够对比度，无黑字配黑底、白字配白底、文字裁切或重叠；
  - 如某新图类（例如 `venn-beta`、`wardley-beta`、`cynefin-beta`、`block-beta`、`railroad-*`、`treeView-beta`、`swimlane-beta`、`eventmodeling`、`agentflow`、`usecase`）在深色或浅色下出现低对比度或默认配色偏离 ChatGPT 风格，**仅在 `mermaid-overrides.css` 中使用 `.vizdown-mermaid-canvas[data-mermaid-theme="chatgpt"][data-mermaid-surface="dark|light"] svg...` 精确限定该图类 SVG 选择器修正**，确保零跨图样式污染（不得破坏已有 30 张图，特别是 Flowchart、Gantt、Sankey、Treemap、Radar）。

### 4. 更新中英文 Mermaid 文档页与目录

- **纯语言纪律**：中文页面（`.mdx`）中标题、副标题、导航文案必须 100% 纯中文（禁止 `35. 韦恩图 · Venn Diagram` 这类中英混排）；英文页面（`.en.mdx`）必须 100% 纯英文（图表演示数据内部的英文标签保留原样）。
- 更新以下文件：
  1. `content/docs/extensions/diagrams/mermaid-diagram/engineering.mdx` 及 `.en.mdx`：追加 `31`–`33`（`mmd-31-c4-component`、`mmd-32-c4-dynamic`、`mmd-33-usecase`），并更新 frontmatter `description`。
  2. `content/docs/extensions/diagrams/mermaid-diagram/data.mdx` 及 `.en.mdx`：追加 `34`–`35`（`mmd-34-xy-line`、`mmd-35-venn`），并更新 `description`。
  3. `content/docs/extensions/diagrams/mermaid-diagram/infrastructure.mdx` 及 `.en.mdx`：追加 `36`–`38`（`mmd-36-block`、`mmd-37-treeview`、`mmd-38-swimlane`），并更新 `description`。
  4. **新建** `content/docs/extensions/diagrams/mermaid-diagram/advanced.mdx`（标题：`高级建模与决策分析`）与 `advanced.en.mdx`（标题：`Advanced Modeling`）：收录 `39`–`44`（`mmd-39-wardley`、`mmd-40-cynefin`、`mmd-41-eventmodeling`、`mmd-42-agentflow`、`mmd-43-railroad`、`mmd-44-info`）。
  5. 更新 `content/docs/extensions/diagrams/mermaid-diagram/meta.json` 与 `meta.en.json`：在 `pages` 末尾加入 `"advanced"`。
  6. 更新 `content/docs/extensions/diagrams/mermaid-diagram/index.mdx` 与 `index.en.mdx` 的「示例」分页目录说明，补上新增编号区间与第 6 个分页链接 `/docs/extensions/diagrams/mermaid-diagram/advanced`（英文版 `/en/docs/extensions/diagrams/mermaid-diagram/advanced`）。

### 5. 恢复 `blocks/index.mdx` 与 `blocks/index.en.mdx` 第 7.3 节两段原稿代码

将 [blocks/index.mdx](../../examples/ui-docs/content/docs/blocks/index.mdx#L105-L112) 和 [blocks/index.en.mdx](../../examples/ui-docs/content/docs/blocks/index.en.mdx#L105-L112) 中的两段 `> 原稿此处是一段代码…` / `> The original has a code block here…` 占位引用块，原样替换为以下从 ChatGPT 原稿提取的两段 TypeScript 代码块（使用标准 ```` ```ts ```` 围栏）：

第一段（组件数据类型）：

```ts
type RichComponent =
  | {
      type: "agent-card";
      data: AgentMetadata;
    }
  | {
      type: "metric-card";
      data: MetricData;
    }
  | {
      type: "tool-call";
      data: ToolCallData;
    }
  | {
      type: "task-progress";
      data: ProgressData;
    }
  | {
      type: "approval";
      data: ApprovalRequest;
    }
  | {
      type: "artifact";
      data: ArtifactMetadata;
    };
```

第二段（前端组件注册表分发）：

```ts
const componentRegistry = {
  "agent-card": AgentCard,
  "metric-card": MetricCard,
  "tool-call": ToolCallCard,
  "task-progress": TaskProgress,
  "approval": ApprovalCard,
  "artifact": ArtifactCard,
};
```

### 6. 补充自动化测试

新增 `examples/ui-docs/app/data/mermaid-presets.test.ts`（需能被根目录 `pnpm test` 自动发现并执行，注意遵循 `catalog.test.ts` 中不用 `@/` alias 破坏根 vitest 的约定）：

1. 断言 `MERMAID_PRESETS` 共有 44 项，ID 无重复；
2. 断言原有的 30 个公开 ID（`mmd-01-flowchart` 至 `mmd-30-unified-arch`）全部保留未改名；
3. 断言新增 14 个 ID（`mmd-31-c4-component` 至 `mmd-44-info`）均存在，且每条的 `code` 非空；
4. 断言纯语言规范：所有 `nameEn` 不含中文字符，所有 `nameZh` 不含 `·` 中英混排分隔符；
5. 断言所有 44 个 ID 在 `content/docs/extensions/diagrams/mermaid-diagram/*.mdx` 与 `*.en.mdx` 中各自均有 `<OpenUIPreview id="..." />` 挂载；
6. 断言 `blocks/index.mdx` 与 `blocks/index.en.mdx` 已包含 `type RichComponent` 和 `const componentRegistry`，且不再包含「无法还原」/「cannot be restored」占位文案。

## 不要做的事

- **不要改动 `packages/*`、`examples/studio/*`、`references/`**（迁包属于 T012 的工作）。
- **不要修改或 patch `node_modules/mermaid` 或 `@openuidev/*`**。
- **不要新增新的拓展组件原语**（如 `Switch`、`Dialog`、`Audio`、`Geo` 等不在本卡范围）。
- **不要改动现有 `mmd-01`–`mmd-30` 的 ID、序号或破坏它们现有深浅色样式**（特别是已校对通过的 Flowchart、Gantt、Sankey、Radar、Treemap）。
- **不要追 `zenuml`（需外置插件）和 `json-beta`（属 v13 Beta）**。
- **不要执行 git 提交**，也不要执行 `git checkout` / `git restore` / `git stash` / `git reset`。

## 验收标准

1. **类型检查、测试、构建全过**：
   - `pnpm --filter @vizdown/ui-docs typecheck` 通过（0 报错）；
   - 根目录 `pnpm test` 全部通过（含新增的 `mermaid-presets.test.ts` 以及既有 `catalog.test.ts` 等全部测试）；
   - `pnpm --filter @vizdown/ui-docs build` 通过，构建产物包含 `/docs/extensions/diagrams/mermaid-diagram/advanced` 与 `/en/docs/extensions/diagrams/mermaid-diagram/advanced`。
2. **`block-beta` 实测通过**：
   - 浏览器打开 `/docs/extensions/diagrams/mermaid-diagram/infrastructure` 与 `/playground?preset=mmd-36-block`，`mmd-36-block` 渲染出完整块状架构图 SVG，控制台无 `Converting circular structure to JSON` 或任何报错，切换深浅色、缩放、复制源码全部正常，且同一页的 `mmd-27`–`mmd-38` 无互相干扰。
3. **14 张新增 Mermaid 图逐张真机视觉验收（深色 + 浅色）**：
   - 打开 `engineering`、`data`、`infrastructure`、`advanced` 的中英文页面，所有 44 张图（含新增 14 张）均成功渲染 SVG、无语法错误卡片、无空白画布、深浅色下文字与线条清晰可读、无跨图样式污染；
   - 抽测既有 `data` 页（Sankey、Radar、Treemap）与 `flow` 页（Flowchart）、`knowledge` 页（Gantt），确认深浅色回归 0 退化。
4. **Playground 联动验收**：
   - 在 `/playground` 中，预设下拉菜单的「图示 / Diagrams」分组可找到并打开 `mmd-31`–`mmd-44`，点击文档卡片「在编辑器中打开」可正确载入源码并渲染。
5. **`blocks/index` 7.3 节验收**：
   - 打开 `/docs/blocks` 与 `/en/docs/blocks`，7.3 节两段 TypeScript 代码块高亮正常，无「无法还原」占位符。
6. **证据齐全**：
   - 截图存入 `docs/tasks/evidence/`，至少包含：`T013-mermaid-engineering-dark.png`、`T013-mermaid-data-dark.png`、`T013-mermaid-infrastructure-dark.png`、`T013-mermaid-advanced-dark.png`、`T013-mermaid-advanced-light.png`、`T013-playground-block.png`、`T013-blocks-7-3.png`。

## 完成报告

### 实现与范围

- 用真实 `hydrateRoot(document)` 页面确认 Mermaid 12.4.1 的普通渲染会在块图布局中遇到循环引用。现在先用 `mermaid.parse()` 判定图类，块图才调用 Mermaid 自带的沙盒渲染。沙盒输出经 UTF-8 解码和 SVG 结构校验后作为普通内联 SVG 显示；渲染任务的 `finally` 清理临时容器。解析、初始化和渲染均在原队列内，每张图重新初始化配置。 [渲染器](../../examples/ui-docs/app/extensions/diagrams/mermaid-diagram/mermaid-diagram.tsx)
- 新增 14 份原生预设，使总数达到 44。工程、数据、基础设施增补原有分类，高级建模单独分页，中英文标题分开。对比开工快照，旧 30 份预设源码逐字节相同，已有 CSS 原样保留。新增 CSS 同时限定主题、表面和图类，C4 还区分组件图／动态图，单折线规则排除柱线混合图。 [预设](../../examples/ui-docs/app/data/mermaid-presets.ts) · [作用域样式](../../examples/ui-docs/app/extensions/diagrams/mermaid-diagram/mermaid-overrides.css)
- 在两种语言的区块概览 7.3 节按卡片原文补回 `RichComponent` 和 `componentRegistry`。现有预设序列化、Playground 图示分组和文档预渲染自动纳入增加的内容。

### 新增文件及依赖

- 新增 `app/data/mermaid-presets.test.ts`（8 项）和 `advanced.mdx`、`advanced.en.mdx`，证据 19 张，均以 `T013-` 开头。
- 沿用锁定的 Mermaid 12.4.1、React 19.3.1 与 React Router 8.5.3，无新增依赖或依赖文件改动。

### 关键命令与逐条验收

1. **类型检查、测试、构建。** 在仓库外镜像复跑 `pnpm --filter @vizdown/ui-docs typecheck`、根目录 `pnpm test`、`pnpm --filter @vizdown/ui-docs build`，三个退出码均为 0。测试 11 个文件、95 项全过，含目录一致性。构建产出 151 个 HTML 文件，含双语 `advanced`，Vite 提示部分 chunk 超过 500 kB。镜像使用现有依赖，关闭 pnpm 自动安装核验。
2. **块图。** Chrome 实际打开静态基础设施页、开发服务器 4174 的 `/playground?preset=mmd-36-block`，非空内联 SVG 就绪，控制台无报错。确认深浅色节点填色分别为 `rgb(19, 33, 54)` 和 `rgb(239, 246, 255)`，缩放范围 50%–200%，重置 100%，复制内容与源码逐字符一致。8 套主题／笔触组合均渲染成功。另实测 `block` 别名和带 frontmatter 的块图、语法错误后保留旧图再恢复普通流程图，全程无临时 iframe／容器残留。 [基础设施](./evidence/T013-mermaid-infrastructure-dark.png) · [块图编辑器](./evidence/T013-playground-block.png)
3. **逐页视觉与回归。** Chrome 对六个分类页逐页检查，中英文和亮暗共 24 个页面，44 × 4 共 176 张内联 SVG，全部存在有效绘图，控制台告警／错误、可见错误提示与残余容器均为 0。逐张目检 14 个新增图的深浅色截图。复测开工前后 30 张旧图的两种主题，60 次核对的 SVG 尺寸、视口、图元、文字与颜色一致，含流程、甘特、桑基、雷达与矩形树图。雷达标题贴近 SVG 上缘是旧版即有的表现，文字仍可读。 [工程](./evidence/T013-mermaid-engineering-dark.png) · [数据](./evidence/T013-mermaid-data-dark.png) · [高级深色](./evidence/T013-mermaid-advanced-dark.png) · [高级浅色](./evidence/T013-mermaid-advanced-light.png)
4. **Playground 联动。** 图示分组由原 61 项增至 75 项。逐项从下拉选择 14 个新增预设，再逐项通过文档的「在编辑器中打开」进入。两条入口的编辑器源码与预设生成的 OpenUI 程序一致，图类对应，控制台无报错。
5. **区块 7.3。** 中英文两页各有两段 TypeScript 代码，浏览器检查词法高亮节点分别为 69、17 个，无原占位文案。 [中文](./evidence/T013-blocks-7-3.png) · [英文](./evidence/T013-blocks-7-3-en.png)
6. **证据。** 19 张有效 PNG。工程、数据、基础设施、高级建模每页各有中英文／深浅色共 16 张，另有块图编辑器及两张 7.3 源码截图。验收自起的 4195、4196 已停止，原 4174 仍在监听。

### 保守处理、差异及遗留问题

- 根因和修复均按安装产物核对。`mermaid/dist/chunks/mermaid.core/blockDiagram-BEDRHYPZ.mjs:1832` 在布局时序列化 D3 对象，2092–2096 行的沙盒分支选择独立的 `contentDocument.body`。`mermaid/dist/mermaid.core.mjs:1267` 将结果封装为 Base64 iframe。本卡沿用这个沙盒路径，将 HTML 标签关闭并在取回 SVG 时拒绝主动内容及非本地图元引用。
- `agentflow-beta` 的 `shape: output` 在本版本实际报 `No such shape: output`。拒绝分支见 `mermaid/dist/chunks/mermaid.core/diagram-QBROCOUO.mjs:649–659`，最终报告使用受支持的 `action`。铁路语法图使用检测器实际接受的 `railroad-ebnf-beta`（`mermaid/dist/mermaid.core.mjs:711`），规则加分号和显式连接逗号。14 项均使用自身原生图类渲染。 [Mermaid 智能体流程语法](https://mermaid.js.org/syntax/agentflow.html)
- 生产静态站直接加载带 `?preset=` 的 Playground 会出现一次 React #418 后恢复。改动前的 `mmd-01-flowchart` 静态直链也复现，改动后的文档内进入与开发服务器直开块图均无此报错；该现象属于 Playground 预渲染入口，本卡未改动该入口。

### 花费

无付费模型调用。

## 验收记录

### 第 1 次验收

2026-12-17 · 验收人 Claude（未参与本卡实现；卡片原定 Antigravity 验收，用户在本会话点名改由 Claude 验收）

#### 复跑

- `pnpm typecheck`：5 个工作区通过，含 ui-docs。
- 根目录 `pnpm vitest run`：11 个文件、97 项通过，含 `mermaid-presets.test.ts` 8 项和 `catalog.test.ts`。
- `pnpm --filter @vizdown/ui-docs build`：退出 0，151 个 HTML 文件。产物里有 `docs/extensions/diagrams/mermaid-diagram/advanced` 和 `en/…/advanced`。

#### 逐条核对

1. **预设与公开 ID。** 用脚本对比当前 `mermaid-presets.ts` 和 HEAD 版本：共 44 项，ID 不重复；原 30 项的每个字段与 HEAD 逐项相同；`mmd-31` 到 `mmd-44` 齐全，分类与卡片表格一致。
2. **`block-beta` 修复。**
   - 代码：先 `mermaid.parse()` 取图类，只有 `block` 才切到 `securityLevel: 'sandbox'` 并关闭 HTML 标签。每次渲染前都用 `initialize(cfg)` 重置配置；串行队列不变；临时容器和 iframe 在 `finally` 里清理。取回的 SVG 先拒绝脚本、`foreignObject`、外链引用等主动内容，再内联显示。没有 patch `node_modules`。
   - 浏览器：静态构建的基础设施页，亮色和暗色下 7 张图都有内容，块图是普通内联 SVG。页面残留 iframe 为 0，控制台无报错。
   - 块图卡片：缩放最大 200%、最小 50%；复制按钮复制出的源码与预设逐字相同，共 413 个字符。
   - 开发服务器 `/playground?preset=mmd-36-block`：渲染为块图，控制台无报错。
   - 配置不串：在同一舞台连续切换「流程图 → 块图 → 语法错误的块图 → 流程图」。块图之后的流程图仍有 HTML 标签（`foreignObject` 2 个），说明沙盒配置没有带到下一张图。语法错误时在上方显示一行错误，保留上一张有效图，符合 T011 的四态约定。
3. **44 张图逐页渲染。** 静态构建暗色下 6 个分类页共 44 张，中英文混抽：flow 7、engineering 10、knowledge 5、data 9、infrastructure 7、advanced 6。每张 SVG 的宽高都大于 0，无错误卡片，无残留 iframe。advanced 页亮色下 6 张也都渲染，主题作用域为 `chatgpt` 加对应的 `light`／`dark`。目检 Wardley、Cynefin、事件建模、智能体流程、块图、文件树的深浅色截图，没有黑字黑底或白字白底；事件建模泳道标题实测为 `rgb(237,237,237)` 字、`rgb(37,40,46)` 底。
4. **Playground 联动。** 预设下拉 4 组，依次为数据可视化 41、图示 75、区块 48、内置组件 20；`mmd-31` 到 `mmd-44` 都在「图示」组。从英文 advanced 页 43 号卡片点「Open in editor」，进入 `/en/playground?preset=mmd-43-railroad`，源码正确，渲染为 `railroadEbnf`，控制台无报错。
5. **区块 7.3。** 中英文两段 `ts` 代码与卡片原文逐字一致，两种语言的代码相同。页面上各有两段高亮代码块，分别用了 5 种和 4 种颜色，没有「无法还原」或 "cannot be restored" 字样。
6. **证据。** 卡片要求的 7 张截图都在，T013 证据共 19 张。`packages/`、`examples/studio/` 没有改动。

#### 接受的差异

- **中文名与卡片表格不一致。** 卡片表格的中文名带拉丁字母，如「C4 组件图」「Wardley 战略地图」「Agent 专用流程图」，实现改成了纯中文：「组件架构图」「沃德利战略地图」「智能体专用流程图」等。这符合卡片第 4 节「中文页面 100% 纯中文」和测试第 4 条，接受。完成报告没有写明这处差异，记在这里。
- **`agentflow` 节点形状和铁路图关键字。** 完成报告已给出引擎源码证据，接受。

#### 转给后续的注意事项（不阻塞本卡）

- **宽图字号过小是共性问题，不是本卡引入的。** 在 1280px 宽的页面里按「中位字号 × 缩放比」估算：本卡的事件建模约 5.0px（缩到 36%）；已有的甘特图约 4.5px、旅程图约 5.4px、C4 前两张约 4.4–4.7px。宽图一律等比缩到容器宽度，字就会小到需要手动放大才看得清。建议迁包后给 `MermaidDiagram` 定一个最小缩放比，超出时横向滚动，另开卡处理。
- **深色模式首屏浅色闪烁（已有问题）。** 预览卡片在挂载前按浅色显示，已在本会话修复，见 T010 第 4 次返工说明的「顺带修复」一节。
- **静态直链 React #418。** 完成报告记录的「静态站直接打开带 `?preset=` 的 Playground 会报一次 React #418」本轮未复测，归 Playground 预渲染入口处理。

**总体结论：验收通过。**
