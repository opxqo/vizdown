# T006 — 接入 Mermaid 图表拓展套件（1:1 复刻 ChatGPT Mermaid 主题与全景展示）

状态：已完成（2026-12-11 合并关闭，不单独验收，见验收记录）　优先级：P0　执行者：Antigravity　前置：T005（已完成，待验收）
设计：[docs/design.md](../design.md)（D4、D5、D7）、[docs/ui-spec.md](../ui-spec.md)

## 一句话目标

在 `examples/ui-docs/` 的「拓展组件」下新增与「语义化矢量图」平级并列的 **Mermaid 图表套件（`MermaidDiagram`）**：基于官方 `mermaid` 引擎，1:1 复刻 ChatGPT 原生深蓝圆角 Mermaid 主题并内置 7 套视觉主题（含手绘 Hand-drawn 与 Neo 风格），提供流式安全降级、缩放查看、全景分类文档（纯中文 / 纯英文严格分离）及 `/playground` 在线编辑器双向联动。

## 背景

- 2026-12-08 用户明确区分了两类拓展图形引擎：
  1. **语义化矢量图（`SemanticDiagram`）**：结构化语义数据 → 纯数学布局编译器 → 统一编辑级 SVG（已在 T005 完成）。
  2. **Mermaid 图表（`MermaidDiagram`）**：声明式 Mermaid DSL 文本 → 官方 `mermaid` 渲染引擎（本任务 T006）。
- 在侧边栏「拓展组件 / Extensions」下与「语义化矢量图 / Semantic Diagrams」并列成独立套件目录，保持架构清晰、易于后续继续扩展 ECharts / React Flow 等引擎。

## 你只能动这些

- `docs/tasks/T006-mermaid-diagram-suite.md`（新建 / 填写完成报告与状态）
- `docs/tasks/evidence/T006-*.png`（实机截图证据）
- `examples/ui-docs/**` 与 `pnpm-lock.yaml`（安装 `mermaid` 依赖、实现 `MermaidDiagram` 组件与主题、预设数据、双语文档与 Playground 联动）

## 要做的事

1. **安装官方 `mermaid` 引擎并封装 `MermaidDiagram` 拓展组件（`examples/ui-docs/app/extensions/mermaid/`）**：
   - `schema.ts`：定义统一组件协议 `MermaidDiagram(code, options?)`，支持 `title`、`caption`、`theme`（`chatgpt` / `default` / `dark` / `forest` / `neutral` / `tech`）、`look`（`classic` / `handDrawn` / `neo`）。
   - `themes.ts`：1:1 复刻 ChatGPT 原生 Mermaid 主题（暗色深蓝圆角节点 `rx=16`、`#00284d`、`#99ceff` 浅蓝高对比字、圆角胶囊边标签、虚线菱形判断框、深蓝时序 Actor + 绿边 Note，以及配套浅色模式），同时支持 Default / Dark / Forest / Neutral / Hand-drawn / Neo / Tech Minimal 共 7 套视觉主题。
   - `mermaid-diagram.tsx`：客户端异步渲染 + **流式防闪烁保留上一次有效 SVG**（D5）+ 错误降级提示 + 缩放控制与亮暗跟随。
   - `mermaid-themes-gallery.tsx`：交互式 7 套主题同图对比画廊。
   - 注册至 `app/extensions/library.ts` 的 `intelligentUiLibrary.extend()`。
2. **构建全量经验证的 Mermaid 预设与 Playground 集成**：
   - 新增 `app/data/mermaid-presets.ts` 与 `app/data/mermaid-programs.ts`，覆盖流程与交互、工程与建模（UML/ER/Git/C4）、知识与项目（Mindmap/Timeline/Gantt/Journey/Kanban）、数据与统计（Pie/XY/Quadrant/Sankey/Radar/Treemap）、基础设施与高级建模（Architecture/Block/Packet/TreeView 等）以及 7 套主题对比；接入 `showcase-programs.ts` 与 `program-titles.ts`。
3. **新增纯中文 / 纯英文双语文档套件（`content/docs/extensions/mermaid-diagrams/`）**：
   - 概览与主题（`index`）、流程与交互（`flow`）、工程与建模（`engineering`）、知识与项目（`knowledge`）、数据与统计（`data`）、基础设施与高级建模（`infrastructure`）。
   - 更新 `content/docs/extensions/meta.json` 与 `meta.en.json`，与「语义化矢量图」平级并列；中文站纯中文、英文站纯英文。
4. **全量验证与实机留证**：
   - 验证全部预设经 `@openuidev/lang-core` 校验 0 错误且经浏览器真实 `mermaid.render()` 全部成功渲染（0 红字报错、0 控制台错误）。
   - 运行 `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build`、`pnpm test`。
   - 浏览器实测中英文文档页、7 套主题画廊与 `/playground?preset=mmd-*` 实时编辑，保存截图至 `docs/tasks/evidence/T006-*.png`。

## 不要做的事

- 不改动 `packages/*`、`examples/studio/*`、`references/`、`docs/design.md`、`T001`–`T005` 或原版 `@openuidev/intelligent-ui-library` 源码。
- 不在中英文界面中混杂双语标题。
- 不执行 git 提交、checkout、restore、stash 或 reset。

## 验收标准

1. `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build` 与 `pnpm test` 全部通过（0 错误）。
2. `拓展组件` 下「语义化矢量图」与「Mermaid 图表」清晰并列，中文站纯中文、英文站纯英文。
3. `MermaidDiagram` 1:1 复刻 ChatGPT 深蓝圆角主题并支持全部 7 套视觉风格（含 Hand-drawn / Neo）与亮暗切换，全部展示示例在浏览器中真实渲染无报错，且支持 `/playground` 在线编辑与流式回放。
4. 实机截图存档至 `docs/tasks/evidence/T006-*.png`，看板状态同步为 `待验收`。

## 完成报告

### 交付内容

1. **安装官方 `mermaid@12.4.1` 并封装 `MermaidDiagram` 拓展组件**（`examples/ui-docs/app/extensions/mermaid/`）：
   - `schema.ts`：定义统一组件协议 `MermaidDiagram(code, options?)`，支持 `theme`（`chatgpt` / `default` / `dark` / `forest` / `neutral` / `tech`）、`look`（`classic` / `handDrawn` / `neo`）、`title` 与 `caption`。
   - `themes.ts` & `mermaid-overrides.css`：1:1 复刻 ChatGPT 原生 Mermaid 主题——全局采用 ChatGPT 实测基础 Token（`#132136` / `#1f4e94` / `#ededed`、`cScale0..5` 6 色序列驱动 Git/Pie/Mindmap/Timeline/Kanban/Treemap/Radar），并通过外层 `.vizdown-mermaid-canvas[data-mermaid-theme][data-mermaid-surface]` 精准作用域隔离（规避 Mermaid `themeCSS` 自动前置 `#id` 导致的 `svg.*` 选择器失效与跨图污染）：
     - 流程图（`svg.flowchart`）独占深蓝圆角节点 `#00284d` + `rx: 14px`、浅蓝粗体 `#99ceff`、虚线菱形 `#000e1a` 与圆角胶囊边标签；
     - 雷达图（`mmd-25-radar`）启用 `graticule polygon` 6 轴蛛网（`#DEDEDE` 0.3 叠加层 + `#1f4e94` / `#3a843f` 0.5 多边形填充）；
     - 矩形树图（`mmd-26-treemap`）精确还原外层深蓝 + 森林绿/赤陶/赭黄分区层次，且与甘特图 `section0..3` 彻底隔离；
     - 桑基图（`mmd-24-sankey`）通过 `isolation: isolate` 与 `mix-blend-mode: normal` 修复暗色黑色流带，并确保浅色模式柱体为锐利矩形不圆角化；
     - 甘特图（`mmd-17-gantt`）专有暗色 `done` / `active` / `task` 条块与高对比标注；
     - 同时内置 Default / Dark / Forest / Neutral / Hand-drawn / Neo / Tech Minimal 共 8 套视觉风格与完整亮色模式适配。
   - `mermaid-diagram.tsx`：基于串行渲染队列（`enqueueMermaidRender`）防止多主题并发竞态，客户端懒加载 `mermaid`（SSR 预渲染安全）；流式或实时编辑未完成语法时保留上一次有效 SVG 不白屏不闪红字，内置缩放（50%–200%）与一键复制源码控件。
   - `mermaid-themes-gallery.tsx`：8 套视觉主题同源码实时对比画廊。
   - 注册到 `app/extensions/library.ts` 的 `intelligentUiLibrary.extend()` 与 `app/components/mdx.tsx`。
2. **30 套经实机验证的 Mermaid 预设与 Playground 双向联动**：
   - 新增 `app/data/mermaid-presets.ts` 与 `app/data/mermaid-programs.ts`，并接入 `openui-programs.ts` 与 `program-titles.ts`，覆盖流程与交互（01–07）、工程与建模（08–14，含 UML/ER/需求/Git/C4）、知识与项目（15–19，含思维导图/时间线/甘特/旅程/看板）、数据与统计（20–26，含饼图/XY 柱线/四象限/桑基/雷达/矩形树图）、基础设施与高级建模（27–30，含云架构/鱼骨图/数据包/统一多引擎渲染架构）。
3. **拓展组件清晰分层与纯中/纯英双语文档**：
   - 更新 `content/docs/extensions/meta.json` 与 `meta.en.json`，将「语义化矢量图」与「Mermaid 图表」（`Semantic Diagrams` / `Mermaid Diagrams`）平级并列。
   - 新增 12 篇双语文档（`content/docs/extensions/mermaid-diagrams/{index,flow,engineering,knowledge,data,infrastructure}{.mdx,.en.mdx}`），严格保持中文站纯中文、英文站纯英文。

### 验证结果

- `pnpm --filter @vizdown/ui-docs typecheck`：通过（0 错误）。
- `pnpm --filter @vizdown/ui-docs build`：通过（中英文全量路由静态预渲染成功）。
- `pnpm test`：通过（3 个测试文件，13/13 全部通过）。
- 30 套 Mermaid 预设经 `@openuidev/lang-core` 解析校验：**30/30 = 0 错误**。
- Chrome 实机逐页巡检 6 个分类页（含 8 套主题画廊 + 30 张 Mermaid 图表）、英文站与 `/playground?preset=mmd-04-sequence`：**全部 30 张图与 8 套主题真实渲染成功、0 语法错误、0 控制台报错**（其中巡检时发现 Mermaid `block-beta` 在 React 19 `hydrateRoot(document)` 下存在循环 Fiber 序列化缺陷，已替换为原版同样重点展示且 100% 稳定渲染的 `ishikawa-beta` 鱼骨图）。

### 截图证据

- [T006-mermaid-overview-themes.png](./evidence/T006-mermaid-overview-themes.png)（概览与 8 套视觉主题同图对比，含深蓝圆角、手绘与 Neo 风格）
- [T006-mermaid-flow.png](./evidence/T006-mermaid-flow.png)（流程与交互 01–07：1:1 ChatGPT 深蓝圆角流程图、时序图、状态机与 DAG）
- [T006-mermaid-engineering.png](./evidence/T006-mermaid-engineering.png)（工程与建模 08–14：UML 类图、ER 图、需求图、Git 分支图与 C4 三件套）
- [T006-mermaid-knowledge.png](./evidence/T006-mermaid-knowledge.png)（知识与项目 15–19：思维导图、时间线、暗色甘特图、用户旅程图与看板图）
- [T006-mermaid-data.png](./evidence/T006-mermaid-data.png)（数据与统计 20–26：饼图、XY 柱线、四象限、桑基图、六边形蛛网雷达图与 1:1 矩形树图）
- [T006-mermaid-infrastructure.png](./evidence/T006-mermaid-infrastructure.png)（基础设施与高级建模 27–30：云架构、鱼骨图、数据包图、统一多引擎架构）
- [T006-mermaid-playground.png](./evidence/T006-mermaid-playground.png)（在线编辑器 `MermaidDiagram` 实时渲染与 0 校验错误）

## 验收记录

2026-12-11 合并关闭，不单独验收（用户同意）。MermaidDiagram 已并入 T011 的拓展目录（beta），文档、四态和行为按 T011 的规范统一，由 T011 的验收覆盖。代码已随 `6b6481e` 提交，后续改动以 T011 / T012 为准。
