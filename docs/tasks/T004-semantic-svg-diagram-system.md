# T004 — 完整复刻 Semantic SVG Diagram System（30 种语义化矢量图 + 8 套视觉主题 + SVG Diagram Studio）

状态：已完成（2026-12-11 合并关闭，不单独验收，见验收记录）　优先级：P0　执行者：Antigravity　前置：T003（已完成，待验收）
设计：[docs/design.md](../design.md)（D4、D7）、[docs/ui-spec.md](../ui-spec.md)

## 一句话目标

在 `examples/ui-docs/` 中完整复刻 ChatGPT《生成渲染能力全景测试》中的 **Semantic SVG Diagram System（语义化 SVG 绘图系统）**，将图形结构、自动布局、8 套视觉主题与渲染引擎彻底解耦，通过 `library.extend()` 注册为统一的 OpenUI Lang 拓展组件 **`SemanticDiagram`**，覆盖全部 **30 种语义图类型 + 8 种视觉设计风格 + 实时交互式 SVG Diagram Studio**，并完整接入文档站「拓展组件」与 `/playground` 在线编辑器。

## 背景

- 2026-12-08 用户在验收 T003 `ArchitectureDiagram` 后，在 ChatGPT 会话中让其完整展示了 30 种极简矢量绘图样式、8 种视觉主题与交互式 SVG Diagram Studio，并下达指令：「将这套 Semantic SVG Diagram System（语义化 SVG 绘图系统）复刻完整」。
- 核心架构原则（对齐 D4 与 ChatGPT 自身建议）：**模型只输出语义结构（图类型 + 节点/边/阶段/数据），所有坐标、布局、连线、配色主题全部由前端自动计算**，绝不写死 30 张静态 SVG 图片。

## 先读（必读）

1. `AGENTS.md`：项目禁区（不改原版库、不碰 `packages/*`、`examples/studio/*`、不执行 git 写操作）。
2. `examples/ui-docs/app/extensions/library.ts`、`examples/ui-docs/app/extensions/architecture-diagram.tsx`。
3. `examples/ui-docs/app/components/openui-preview.tsx`、`examples/ui-docs/app/components/playground/playground.tsx`、`examples/ui-docs/app/components/mdx.tsx`。

## 你只能动这些

- `docs/tasks/T004-semantic-svg-diagram-system.md`（新建 / 填写完成报告与状态）
- `docs/tasks/evidence/T004-*.png`（实机截图证据）
- `examples/ui-docs/**`（新增语义化 SVG 绘图引擎、Studio 配置器、30 套示例、拓展文档与 Playground 集成）

## 要做的事

1. **主题与样式引擎（8 套视觉主题 + 实时样式覆写）**：
   - 新增 `examples/ui-docs/app/extensions/diagram/themes.ts`：1:1 还原 8 套主题色板与风格参数（`dark-saas`、`light-minimal`、`academic-mono`、`blueprint` 网格蓝图、`cyberpunk-neon`、`glassmorphism`、`editorial-minimal`、`muted-pastel`）以及 `auto` 跟随站点模式，并支持 `primaryColor`、`radius`、`fillOpacity`、`strokeWidth`、`edgeStyle`（`orthogonal | bezier | straight`）实时覆写。
   - 新增 `examples/ui-docs/app/extensions/diagram/primitives.tsx`：通用 SVG 节点形状（圆角盒、菱形判断、圆柱数据库、圆形、梯形、UML/ER 分栏卡片）、箭头定义、网格底纹、正交/贝塞尔/直线连线路由与标签。
2. **5 大类共 30 种语义图自动布局渲染器（纯数据驱动，零静态写死图）**：
   - `renderers/architecture.tsx`（01–06）：`hierarchical`、`layered`、`modular`、`microservices`、`hub-spoke`、`deployment`。
   - `renderers/workflow.tsx`（07–12）：`pipeline`、`flowchart`、`loop`、`dag`、`swimlane`、`sequence`。
   - `renderers/structure.tsx`（13–18）：`tree`、`mindmap`、`mesh`、`knowledge-graph`、`er`、`class`。
   - `renderers/algorithms.tsx`（19–24）：`dfd`、`rag`、`neural-network`、`transformer`、`state-machine`、`event-driven`。
   - `renderers/analytics.tsx`（25–30）：`timeline`、`gantt`、`funnel`、`quadrant`、`venn`、`sankey`。
3. **注册 `SemanticDiagram` 拓展原语与交互式 `SVG Diagram Studio`**：
   - 新增 `examples/ui-docs/app/extensions/diagram/semantic-diagram.tsx` 并通过 `library.extend()` 注册进 `docsLibrary`（保留已有 `ArchitectureDiagram` 不破坏向后兼容）。
   - 新增 `examples/ui-docs/app/extensions/diagram/diagram-studio.tsx` 与 `diagram-themes-gallery.tsx`：提供交互式样式配置器（30 种图切换、8 套主题切换、主色选择、圆角/填充透明度/描边粗细滑块、连接线样式、背景主题、复制样式 JSON 与一键在 Playground 打开）及 8 主题同图对比网格。
4. **30 套 OpenUI Lang 示例与文档站「拓展组件」全量收录**：
   - 在 `openui-programs.ts`（或拆分 `diagram-programs.ts` 汇总导入）和 `program-titles.ts` 注册全部 30 种图示例，每一张均可在文档内切换深浅色、查看源码、一键跳入 `/playground` 实时修改并流式回放。
   - 在 `content/docs/extensions/` 新增中英双语分类文档页：`semantic-diagram`（概览 + 8 主题对比）、`diagram-architecture`、`diagram-workflow`、`diagram-structure`、`diagram-algorithms`、`diagram-analytics`、`diagram-studio`。
5. **实机验证与留证**：
   - `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build`、`pnpm test` 全部通过。
   - 浏览器实测各分类文档页、8 套主题画廊、SVG Diagram Studio 滑块实时联动与 Playground 实时编辑 `SemanticDiagram`（`校验 0`），保存关键截图到 `docs/tasks/evidence/T004-*.png`。

## 不要做的事

- 不改动 `packages/*`、`examples/studio/*`、`references/`、`docs/design.md`、`T001`/`T002`/`T003` 或任何 `@openuidev/intelligent-ui-library` 原版源码。
- 不贴静态写死的 SVG 字符串冒充组件——30 种图全部必须根据传入的语义 `data` 动态计算布局和渲染。
- 不执行 git 提交、checkout、restore、stash 或 reset。

## 验收标准

1. `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build` 与 `pnpm test` 全部通过（0 错误，无回归）。
2. 30 种语义图均可在文档站「拓展组件」对应分类页与 `/playground` 中以 0 校验错误正确渲染，且修改节点/数据后图形动态重排。
3. 8 套视觉主题（含工程蓝图网格、黑白学术、霓虹、玻璃拟态、暖色编辑、莫兰迪等）视觉辨识度清晰、对比度正常。
4. SVG Diagram Studio 的主色、圆角、填充透明度、描边粗细、连线样式、主题及图类型切换均实时驱动预览并支持复制 JSON / 打开编辑器。
5. 实机截图已保存至 `docs/tasks/evidence/T004-*.png`，完成报告填写完整且同步更新 GitHub 看板状态为 `待验收`。

## 完成报告

### 实现与范围

- 在 `examples/ui-docs/` 中完整复刻 **Semantic SVG Diagram System（语义化 SVG 绘图系统）**，将语义数据、自动矢量布局、8 套视觉主题与渲染器彻底解耦，并通过官方 `library.extend()` 注册统一拓展组件 **`SemanticDiagram(kind, data, options?)`**（同时完整保留 T003 的 `ArchitectureDiagram`）：
  - **8 套视觉主题与样式覆写引擎**（`app/extensions/diagram/themes.ts` + `primitives.tsx`）：1:1 还原 `dark-saas`、`light-minimal`、`academic-mono`、`blueprint`（含 18px 蓝图网格底纹）、`cyberpunk-neon`（含 SVG 发光滤镜）、`glassmorphism`（含渐变玻璃底）、`editorial-minimal`、`muted-pastel` 以及 `auto` 跟随站点模式，支持 `primaryColor`、`radius`、`fillOpacity`、`strokeWidth` 与 `edgeStyle`（`orthogonal | bezier | straight`）实时覆写。
  - **5 大类共 30 种语义图自动布局渲染器（零静态写死图）**：
    - `renderers/architecture.tsx`（01–06）：`hierarchical`、`layered`、`modular`、`microservices`、`hub-spoke`、`deployment`。
    - `renderers/workflow.tsx`（07–12）：`pipeline`、`flowchart`、`loop`、`dag`（自动拓扑分层）、`swimlane`、`sequence`。
    - `renderers/structure.tsx`（13–18）：`tree`、`mindmap`、`mesh`、`knowledge-graph`、`er`、`class`。
    - `renderers/algorithms.tsx`（19–24）：`dfd`、`rag`、`neural-network`、`transformer`（含残差旁路）、`state-machine`、`event-driven`。
    - `renderers/analytics.tsx`（25–30）：`timeline`、`gantt`、`funnel`、`quadrant`、`venn`、`sankey`。
  - **交互式工具与画廊**：
    - `diagram-themes-gallery.tsx`：8 套视觉主题同图并排对比画廊。
    - `diagram-studio.tsx`：**SVG Diagram Studio** 实时样式配置器（30 种图切换 × 8 套主题切换 × 6 种强调色 × 3 种连线风格 × 圆角/填充透明度/描边滑块 × 复制样式 JSON × 一键打开 Playground）。
  - **30 套 OpenUI Lang 预设与双语拓展文档**：在 `app/data/diagram-programs.ts` 注册全部 30 套可运行 OpenUI Lang 示例（`diag-01-hierarchical` ～ `diag-30-sankey`），并在 `content/docs/extensions/` 新增 7 组中英双语文档页（`semantic-diagram`、`diagram-studio`、`diagram-architecture`、`diagram-workflow`、`diagram-structure`、`diagram-algorithms`、`diagram-analytics`），全部无缝接入 Playground 下拉菜单「拓展组件」分组。

### 新增文件及依赖

- 无新增第三方 npm 依赖。
- 新增代码文件：`examples/ui-docs/app/extensions/diagram/{themes.ts,primitives.tsx,semantic-diagram.tsx,diagram-studio.tsx,diagram-themes-gallery.tsx}`、`app/extensions/diagram/renderers/{architecture,workflow,structure,algorithms,analytics}.tsx`、`app/data/diagram-programs.ts`。
- 新增文档文件：`examples/ui-docs/content/docs/extensions/{semantic-diagram,diagram-studio,diagram-architecture,diagram-workflow,diagram-structure,diagram-algorithms,diagram-analytics}{.mdx,.en.mdx}`。
- 修改文件：`app/extensions/library.ts`、`app/components/mdx.tsx`、`app/components/playground/playground.tsx`、`app/data/openui-programs.ts`、`app/data/program-titles.ts`、`content/docs/extensions/{meta.json,meta.en.json}`。
- 截图证据：`docs/tasks/evidence/T004-{themes-gallery,diagram-studio,playground-sequence}.png`。

### 关键命令与逐条验收

1. `pnpm --filter @vizdown/ui-docs typecheck` → 通过（0 错误）。
2. `pnpm --filter @vizdown/ui-docs build` → 通过（全部 14 个新增中英双语扩展文档页均完成静态预渲染）。
3. `pnpm test` → 通过（3 个测试文件、13/13 用例全绿，无回归）。
4. 实机浏览器验证：
   - `/docs/extensions/semantic-diagram`：8 套视觉主题画廊渲染清晰（含蓝图网格、黑白学术、霓虹发光、玻璃拟态、暖色编辑、莫兰迪），0 控制台报错。
   - `/docs/extensions/diagram-studio`：实测切换 `20. RAG 检索增强生成架构图` + `04. 工程蓝图风格` + `贝塞尔曲线`，SVG 预览与底部 JSON 实时联动更新。
   - `/playground?preset=diag-12-sequence`：CodeMirror 高亮、实时渲染与 `校验 0` 全部通过。

### 保守处理、差异及遗留问题

- 严格遵守边界：未修改 `packages/*`、`examples/studio/*`、`references/`、`docs/design.md`、`T001`–`T003` 或任何原版 `@openuidev/intelligent-ui-library` 源码，未执行任何 git 写操作。
- 当前 30 种图与 8 套主题全部采用零外部依赖的纯前端确定性矢量排版，兼顾 SSR 静态预渲染与流式渐进渲染；后续若遇到超大规模任意拓扑图（> 20 节点复杂交叉边）可在需要时再评估引入 ELK.js 异步布局器。

### 花费

- \$0（纯本地实现与浏览器验证，无任何 API 调用）。

### 返工说明（2026-12-08，按用户反馈收拢为单一套件并彻底分离中英文）

- **返工原因**：用户指出 30 种图与样式配置器本质是同一套绘图套件，不应平铺 8 个顶层条目；且中文页存在中英文混杂（如 `Semantic SVG Diagram System 概览与 8 套主题`、`01–06 系统架构类（Architecture）`、`01. 层级架构图 · Hierarchical Architecture` 等）。
- **改动**：
  - 将 `content/docs/extensions/` 收拢为单一套件子目录 `semantic-diagrams/`：中文侧栏为 `拓展组件 → 语义化矢量图 → {概览与主题, 样式配置器, 系统架构, 任务流程, 结构与关系, 数据流与算法, 信息分析}`（并将 9.2 基准图并入「系统架构」页，消除重复条目）；英文侧栏为 `Extensions → Semantic Diagrams → {Overview & Themes, Style Studio, Architecture, Workflow, Structure, Algorithms, Analytics}`。
  - `diagram-themes-gallery.tsx`、`diagram-studio.tsx` 接入 `useLocale()`，`program-titles.ts`、`themes.ts`、`semantic-diagram.tsx` 及全部 MDX 清理为中文站纯中文、英文站纯英文，零中英混排。

## 验收记录

2026-12-11 合并关闭，不单独验收（用户同意）。本卡的实现已被 T005 重构为统一语义引擎，现行的 SemanticDiagram 再经 T011 按统一规范整理。代码已随 `6b6481e` 提交，后续改动以 T011 / T012 为准。
