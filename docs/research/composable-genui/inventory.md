# 当前组件、专用字段与 167 个程序

基准是 2026-12-09 工作区，HEAD 为 `b96ed2fdde128731efa5e80353959e934461f6f1`，含当时已有的 T008 与文档站工作区改动。组件和参数由实际 `docsLibrary.components` 读取。`OPENUI_PROGRAMS` 以最终对象键为准，英文、中文是同一 ID 的不同文本，未重复计数。 [注册入口](../../../examples/ui-docs/app/extensions/library.ts) · [程序入口](../../../examples/ui-docs/app/data/openui-programs.ts)

## 1. 组件与字段

文档库共 58 个组件，51 个来自已装的 `@openuidev/intelligent-ui-library@0.0.5`，其余 7 个是 UI Docs 扩展。下表按**组件直接参数**计数，数组、对象和递归参数在该层只算一个。随后单列扩展的嵌套字段和图表分型字段。 [本地锁文件](../../../pnpm-lock.yaml)

| 组件 | 直接参数数 | 直接参数 |
| --- | ---: | --- |
| `Col` | 3 | children, gap, align |
| `Row` | 5 | children, gap, align, justify, wrap |
| `Box` | 13 | children, direction, gap, padding, background, radius, border, width, height, flex, align, justify, wrap |
| `Grid` | 4 | children, columns, minChildWidth, gap |
| `Card` | 4 | children, variant, gap, padding |
| `Carousel` | 3 | children, itemWidth, gap |
| `Popover` | 2 | trigger, content |
| `Divider` | 0 | — |
| `Spacer` | 0 | — |
| `Title` | 3 | text, size, color |
| `Text` | 8 | text, size, color, weight, italic, lineThrough, tabularNums, maxLines |
| `Caption` | 2 | text, color |
| `Label` | 1 | text |
| `Badge` | 3 | text, color, icon |
| `Link` | 2 | text, url |
| `List` | 3 | items, marker, timeline |
| `ListItem` | 4 | title, description, marker, children |
| `Markdown` | 1 | text |
| `Quote` | 2 | text, cite |
| `Code` | 2 | code, language |
| `Math` | 2 | tex, inline |
| `Button` | 8 | label, action, variant, color, size, icon, disabled, block |
| `IconButton` | 4 | icon, action, label, variant |
| `Pressable` | 6 | children, action, selected, padding, background, radius |
| `Input` | 5 | value, label, type, placeholder, rules |
| `TextArea` | 5 | value, label, placeholder, rows, rules |
| `Select` | 5 | value, options, label, placeholder, rules |
| `SegmentedControl` | 3 | value, options, block |
| `Slider` | 7 | value, min, max, step, label, unit, marks |
| `Checkbox` | 4 | checked, label, lineThrough, rules |
| `RadioGroup` | 5 | value, options, label, variant, rules |
| `DatePicker` | 5 | value, label, min, max, rules |
| `Timer` | 2 | seconds, label |
| `Form` | 1 | children |
| `Image` | 5 | src, alt, aspectRatio, radius, fit |
| `Icon` | 3 | name, size, color |
| `Table` | 2 | columns, rows |
| `Chart` | 7 | type, data, x, series, format, stacked, height |
| `YouTube` | 2 | video, title |
| `Flashcard` | 3 | front, back, hint |
| `Celebration` | 1 | when |
| `Svg` | 5 | children, viewBox, label, width, height |
| `Circle` | 7 | cx, cy, r, fill, stroke, strokeWidth, opacity |
| `Ellipse` | 8 | cx, cy, rx, ry, fill, stroke, strokeWidth, opacity |
| `Rect` | 9 | x, y, width, height, fill, stroke, strokeWidth, opacity, rx |
| `Line` | 7 | x1, y1, x2, y2, stroke, strokeWidth, opacity |
| `Path` | 5 | d, fill, stroke, strokeWidth, opacity |
| `Polyline` | 5 | points, fill, stroke, strokeWidth, opacity |
| `Polygon` | 5 | points, fill, stroke, strokeWidth, opacity |
| `SvgText` | 7 | text, x, y, size, fill, anchor, weight |
| `G` | 3 | children, transform, opacity |
| `HtmlView` | 3 | html, height, title |
| `ArchitectureDiagram` | 3 | title, layers, caption |
| `SemanticDiagram` | 5 | layout, nodes, edges, groups, options |
| `MermaidDiagram` | 2 | code, options |
| `InteractiveChart` | 3 | chartType, data, options |
| `CopyButton` | 6 | label, text, variant, size, icon, block |
| `DownloadButton` | 7 | label, filename, content, mime, variant, size, icon |
| `ClearOnChange` | 2 | watch, flag |

生产库另由同一上游库扩展 9 个编辑风格原语，合计 60 个。这里和上面的 UI Docs 是两个库，不能把 9 项再计进 58。下表同样给出直接参数数，括号内为各结构化字段内部可命名属性数。 [生产注册入口](../../../packages/react/src/primitives/editorial.tsx) · [Schema 唯一来源](../../../packages/spec/src/schemas.ts)

| 编辑原语 | 直接参数数 | 直接参数与内部结构 |
| --- | ---: | --- |
| KpiGrid | 6 | items(5), title, caption, source, sourceUrl, columns |
| TrendCard | 9 | title, data(动态列), xKey, yKeys, highlights(3), unit, kind, source, sourceUrl |
| CausalFlow | 4 | steps(3 或字符串), title, cycle, source |
| TimelineCard | 4 | events(4), title, source, sourceUrl |
| BreakdownCard | 6 | title, total, segments(4), caption, source, sourceUrl |
| ArchDiagram | 5 | inputs(2 或字符串), hub, outputs(2 或字符串), title, source |
| CompareCard | 5 | leftTitle, rightTitle, rows(3), title, source |
| SourcePill | 2 | label, url |
| MediaPair | 2 | items(3), caption |

UI Docs 扩展结构。 `ArchitectureDiagram.layers` 有 7 个直接字段，其中 `items` 对象另有 3 个。`SemanticDiagram` 的节点 14、边 8、分组 6、选项 15。`MermaidDiagram.options` 有 4 个。`InteractiveChart` 的共用壳为 3 个参数，数据对象声明 20 个顶层键，选项对象声明 17 个。复制、下载、状态清除的直接参数已在上表展开。 [架构图 Schema](../../../examples/ui-docs/app/extensions/architecture-diagram.tsx) · [图解 Schema](../../../examples/ui-docs/app/extensions/diagram/schema.ts) · [Mermaid Schema](../../../examples/ui-docs/app/extensions/mermaid/schema.ts) · [图表 Schema](../../../examples/ui-docs/app/extensions/charts/schema.ts)

## 2. 41 个图表的分型字段

现有 Schema 是同一个宽松的 `data` 对象，41 种图的必需键没有用判别联合声明。表中计数是各图渲染分支读取的具名数据叶路径（含该类专用数据表分支，跳过兜底路径），重复记录只计一次，容器键本身不重复计数。类型相同的字段可在多行重用；「专用」意为该类所需的字段集合，非该字段只见于这一类。`points`、`ohlc`、`days`、`matrix` 是数组叶，元组各槽不另计。树的支持以一层 `children` 关系递归统计。示例选项独立列出，通用图表选项不叠加到专用计数。 [预设数据](../../../examples/ui-docs/app/data/chart-presets.ts) · [编译](../../../examples/ui-docs/app/extensions/charts/compile-option.ts) · [校验与专用卡件](../../../examples/ui-docs/app/extensions/charts/interactive-chart.tsx) · [数据表](../../../examples/ui-docs/app/extensions/charts/table.ts)

| 序号 | chartType | 数据叶数 | 数据叶路径 | 当前预设显式 options |
| --- | --- | ---: | --- | --- |
| 01 | `bar` | 3 | categories, series[].name, series[].values | title, yMin, yMax, yStep |
| 02 | `horizontalBar` | 3 | categories, series[].name, series[].values | title, unit, yMin, yMax, yStep |
| 03 | `groupedBar` | 3 | categories, series[].name, series[].values | title, yMin, yMax, yStep |
| 04 | `divergingBar` | 3 | categories, series[].name, series[].values | title, unit |
| 05 | `line` | 3 | categories, series[].name, series[].values | title, kpiLabel, kpi, kpiDelta, yMin, yMax, yStep |
| 06 | `multiLine` | 3 | categories, series[].name, series[].values | title, unit, yMin, yMax, yStep |
| 07 | `numericLine` | 2 | series[].name, series[].points | title, unit, xLabel, yMin, yMax, yStep |
| 08 | `rangeLine` | 5 | categories, series[].name, series[].values, series[].lower, series[].upper | title, unit, yMin, yMax, yStep |
| 09 | `pie` | 2 | items[].name, items[].value | title |
| 10 | `scatter` | 2 | series[].name, series[].points | title, unit, xLabel, yMin, yMax, yStep |
| 11 | `multiScatter` | 2 | series[].name, series[].points | title, unit, xLabel, yMin, yMax, yStep |
| 12 | `area` | 3 | categories, series[].name, series[].values | title, kpiLabel, kpi, kpiDelta, yMin, yMax, yStep |
| 13 | `histogram` | 5 | samples, groups[].samples, bins[].from, bins[].to, bins[].count | title, unit, xLabel |
| 14 | `boxplot` | 4 | groups[].name, groups[].samples, groups[].stats, groups[].outliers | title, unit, xLabel |
| 15 | `heatmap` | 3 | xLabels, yLabels, matrix | title, kpiLabel |
| 16 | `radar` | 4 | indicators[].name, indicators[].max, series[].name, series[].values | title |
| 17 | `treemap` | 3 | items[].name, items[].value, items[].children | title |
| 18 | `bubble` | 2 | series[].name, series[].points | title, xLabel, yLabel |
| 19 | `waterfall` | 2 | items[].name, items[].value | title, unit, yMin, yMax, yStep |
| 20 | `donut` | 2 | items[].name, items[].value | title, kpi, kpiLabel, unit |
| 21 | `stackedBar` | 3 | categories, series[].name, series[].values | title |
| 22 | `stackedPercentBar` | 3 | categories, series[].name, series[].values | title |
| 23 | `stackedArea` | 3 | categories, series[].name, series[].values | title |
| 24 | `combo` | 6 | categories, series[].name, series[].values, series[].type, series[].axis, series[].unit | title |
| 25 | `gauge` | 5 | value, max, metrics[].label, metrics[].value, metrics[].unit | — |
| 26 | `sparkline` | 5 | metrics[].label, metrics[].value, metrics[].delta, metrics[].trend, metrics[].unit | — |
| 27 | `bullet` | 4 | items[].name, items[].value, items[].target, items[].ranges | title, unit |
| 28 | `candlestick` | 2 | categories, ohlc | title |
| 29 | `funnel` | 2 | items[].name, items[].value | title |
| 30 | `sankey` | 4 | nodes, links[].source, links[].target, links[].value | title |
| 31 | `sunburst` | 3 | items[].name, items[].value, items[].children | title, kpi, kpiLabel, footnote |
| 32 | `calendar` | 1 | days | title, kpi, kpiLabel |
| 33 | `parallel` | 4 | indicators[].name, indicators[].max, rows[].name, rows[].values | title |
| 34 | `polarRose` | 2 | items[].name, items[].value | title |
| 35 | `violin` | 2 | groups[].name, groups[].samples | title, unit, xLabel, yMin, yMax, yStep |
| 36 | `density` | 2 | groups[].name, groups[].samples | title |
| 37 | `errorBar` | 4 | categories, series[].name, series[].values, series[].errors | title |
| 38 | `lollipop` | 2 | items[].name, items[].value | title, unit |
| 39 | `slope` | 4 | periods, items[].name, items[].start, items[].end | title |
| 40 | `dashboard` | 7 | categories, series[].name, series[].values, series[].unit, metrics[].label, metrics[].series, metrics[].unit | heading, subtitle |
| 41 | `simulator` | 10 | model.baseLatency, model.perAgentMs, model.contention, model.cpuBase, model.cpuPerAgent, model.memoryBase, model.memoryPerAgent, model.maxConcurrency, model.defaultConcurrency, model.warnLatency | title, heading, subtitle |

`dashboard` 的选中月份读数与系列统计随同一卡的局部状态计算。40 的月份控件切换当前读数，最大值、最小值和平均值以当前系列全量计算；Schema 虽有 `metrics[].agg`，当前编译及卡件未读该字段。图 41 则暴露了 10 个模型字段，却没有开放指标集合、量纲和读数文案。41 的依据见 [模型公式](../../../examples/ui-docs/app/extensions/charts/compile-option.ts#L447) 和 [视图分支](../../../examples/ui-docs/app/extensions/charts/interactive-chart.tsx#L672)。

## 3. 逐程序迁移判定

「能」指按 D4 收敛风格后，能只用现成 OpenUI 组件表达数据和主要交互。「需要新原语」指主报告方案 A 需要新增模型可见原语、注册一个现有宿主扩展，或补一项明确的宿主函数，后两类都在表中注明。「不能」指本次首发合同下没有等价的原生表达，旧演示继续走兼容视图。保留数据、含义与主要交互，样式差异允许。T007 的图形预设以有量纲的读数、专用标记和可访问数据表／导出体验为目标，因此与原生 Chart 同图型也会标 Plot；只要求同图型及基础读数时可直接用原生 Chart。显式对照像素、精确坐标、自由皮肤和任意脚本的演示单独判定。晚期研究候选或仅能改成数据表、说明文字的图表计入「不能」。导出工具栏视为宿主通用能力，Plot 的导出复用现有实现，具体 UI 行为需要后续回放。以下是设计映射，未运行 167 个改写版。

| ID | 现有预设 | 三档 | 路径或限制 |
| --- | --- | --- | --- |
| `layout` | Layout (Box, Grid, Card, Spacer, Divider) | 能 | Col、Grid、Card；示例色板改用前端主题角色 |
| `heatmap` | Color Scale & Grid Heatmap (@MixColor) | 需要新原语 | Plot 热力图；不向模型开放任意色阶端点 |
| `popover` | Carousel & Popover | 能 | Carousel、Popover |
| `text` | Text, Title, Badge, Link, Markdown | 能 | Title、Text、Badge、Link、Markdown；丢弃非 http(s) 链接 |
| `lists` | List & Timeline (ListItem) | 能 | List、ListItem 的 timeline 模式 |
| `richText` | Quote, Code, Math & Inline Text Components | 能 | Text、Quote、Code、Math |
| `buttons` | Buttons & IconButton | 能 | Button、IconButton，显式有动作的按钮才启用 |
| `gdp` | Sliders Bound to $variables | 需要新原语 | Plot 的百分比堆叠条；Slider、@Reset 共用状态 |
| `segmented` | SegmentedControl & Reactive Switching | 能 | SegmentedControl、Input、Slider 和条件分支 |
| `checklist` | Checkbox List | 需要新原语 | Progress；Checkbox 与计数用原生绑定 |
| `pressable` | Pressable Grid | 能 | Pressable、@Set；前端选择态 token |
| `inputs` | Form, Input, DatePicker, Select, RadioGroup, TextArea | 能 | Input 等原生控件。可展示本地预览或显式提交给用户同意的对话，不暴露后台表单接入 |
| `timer` | Timer | 能 | Timer 原生倒计时能力，示例仍保留在文档，不默认推荐 |
| `chart` | Charts (bar, line, area, pie, donut, scatter) | 能 | 现有 Chart 的六种读法及状态切换 |
| `table` | Table | 能 | Table、Badge |
| `images` | Image & Icons | 能 | Image、Icon；媒体 URL 由上下文提供 |
| `flashcards` | Flashcard, Carousel & Celebration Quiz | 能 | Flashcard、Celebration 属可选教育目录，使用前端预设 |
| `svg` | Svg Primitives Driven by Slider | 不能 | 该示例的核心是滑块控制任意 SVG 形状/坐标，D4 模型目录关闭 |
| `html` | HtmlView Sandboxed Canvas Game | 不能 | HtmlView 的 Canvas 游戏要求执行自带脚本，发布目录关闭 |
| `analytics` | Web Analytics Composition (PostHog style) | 需要新原语 | Plot 热力图与普通条形图，漏斗各步骤改用 Progress 保留转化读数；区间和汇总用 OpenUI |
| `ext-architecture-diagram` | Four-Layer System Architecture (Benchmark) | 需要新原语 | Diagram 节点/层级，复用 ArchitectureDiagram 到 SceneGraph 的适配 |
| `diag-01-hierarchical` | 01. Hierarchical Architecture | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-02-layered` | 02. Layered Architecture | 需要新原语 | Diagram 图结构 → 现有 stack 布局 |
| `diag-03-modular` | 03. Modular Architecture | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-04-microservices` | 04. Microservices Topology | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-05-hub-spoke` | 05. Hub-and-Spoke | 需要新原语 | Diagram 图结构 → 现有 radial 布局 |
| `diag-06-deployment` | 06. Deployment Diagram | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-07-pipeline` | 07. Linear Pipeline | 需要新原语 | Diagram 图结构 → 现有 flow 布局 |
| `diag-08-flowchart` | 08. Decision Flowchart | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-09-loop` | 09. ReAct Loop | 需要新原语 | Diagram 图结构 → 现有 cycle 布局 |
| `diag-10-dag` | 10. Directed Acyclic Graph | 需要新原语 | Diagram 图结构 → 现有 flow 布局 |
| `diag-11-swimlane` | 11. Swimlane Diagram | 需要新原语 | Diagram 图结构 → 现有 lanes 布局 |
| `diag-12-sequence` | 12. Sequence Diagram | 需要新原语 | Diagram 图结构 → 现有 sequence 布局 |
| `diag-13-tree` | 13. Tree Diagram | 需要新原语 | Diagram 图结构 → 现有 tree 布局 |
| `diag-14-mindmap` | 14. Mind Map | 需要新原语 | Diagram 图结构 → 现有 mindmap 布局 |
| `diag-15-mesh` | 15. Mesh Network | 需要新原语 | Diagram 图结构 → 现有 mesh 布局 |
| `diag-16-knowledge-graph` | 16. Knowledge Graph | 需要新原语 | Diagram 图结构 → 现有 radial 布局 |
| `diag-17-er` | 17. ER Diagram | 需要新原语 | Diagram 图结构 → 现有 flow 布局 |
| `diag-18-class` | 18. Class Diagram | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-19-dfd` | 19. Data Flow Diagram | 需要新原语 | Diagram 图结构 → 现有 flow 布局 |
| `diag-20-rag` | 20. RAG Architecture | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-21-neural-network` | 21. Neural Network | 需要新原语 | Diagram 图结构 → 现有 neural 布局 |
| `diag-22-transformer` | 22. Transformer Block | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-23-state-machine` | 23. Finite State Machine | 需要新原语 | Diagram 图结构 → 现有 flow 布局 |
| `diag-24-event-driven` | 24. Event-Driven Architecture | 需要新原语 | Diagram 图结构 → 现有 hierarchy 布局 |
| `diag-25-timeline` | 25. Timeline | 需要新原语 | Diagram 图结构 → 现有 timeline 布局 |
| `diag-26-gantt` | 26. Gantt Chart | 需要新原语 | Diagram 图结构 → 现有 gantt 布局 |
| `diag-27-funnel` | 27. Funnel Diagram | 需要新原语 | Diagram 图结构 → 现有 funnel 布局 |
| `diag-28-quadrant` | 28. Quadrant Matrix | 需要新原语 | Diagram 图结构 → 现有 quadrant 布局 |
| `diag-29-venn` | 29. Venn Diagram | 需要新原语 | Diagram 图结构 → 现有 venn 布局 |
| `diag-30-sankey` | 30. Sankey Diagram | 需要新原语 | Diagram 图结构 → 现有 sankey 布局 |
| `mmd-01-flowchart` | 01. Flowchart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-02-flowchart-lr` | 02. Horizontal Flowchart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-03-subgraph` | 03. Subgraph Architecture | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-04-sequence` | 04. Sequence Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-05-sequence-advanced` | 05. Advanced Sequence | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-06-state` | 06. State Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-07-dag` | 07. Directed Acyclic Graph | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-08-class` | 08. UML Class Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-09-er` | 09. ER Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-10-requirement` | 10. Requirement Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-11-gitgraph` | 11. Git Graph | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-12-c4-context` | 12. C4 System Context | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-13-c4-container` | 13. C4 Container Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-14-c4-deployment` | 14. C4 Deployment Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-15-mindmap` | 15. Mindmap | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-16-timeline` | 16. Timeline | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-17-gantt` | 17. Gantt Chart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-18-journey` | 18. User Journey | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-19-kanban` | 19. Kanban Board | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-20-pie` | 20. Pie Chart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-21-xy-bar` | 21. XY Bar Chart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-22-xy-combined` | 22. Combined XY Chart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-23-quadrant` | 23. Quadrant Chart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-24-sankey` | 24. Sankey Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-25-radar` | 25. Radar Chart | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-26-treemap` | 26. Treemap | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-27-architecture` | 27. Cloud Architecture | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-28-ishikawa` | 28. Ishikawa Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-29-packet` | 29. Packet Diagram | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `mmd-30-unified-arch` | 30. Unified Rendering Architecture | 需要新原语 | Diagram 的 Mermaid 适配，复用该 DSL 的结构，主题由宿主管理 |
| `chart-01-bar` | 01. Bar Chart | 需要新原语 | Plot · bar → x/y |
| `chart-02-horizontal-bar` | 02. Horizontal Bar Chart | 需要新原语 | Plot · bar → 交换 x/y |
| `chart-03-grouped-bar` | 03. Grouped Bar Chart | 需要新原语 | Plot · bar → series 分组 |
| `chart-04-diverging-bar` | 04. Diverging Bar Chart | 需要新原语 | Plot · bar → 保留正负值，含零基线 |
| `chart-05-line` | 05. Line Chart | 需要新原语 | Plot · line + 标题/KPI |
| `chart-06-multi-line` | 06. Multi-series Line Chart | 需要新原语 | Plot · line + series |
| `chart-07-numeric-line` | 07. Numeric Line Chart | 需要新原语 | Plot · line 的数值 x |
| `chart-08-range-line` | 08. Line Chart with Range Band | 需要新原语 | Plot · line + area 区间 y/y2 |
| `chart-09-pie` | 09. Pie Chart | 需要新原语 | Plot · arc，theta 与 category |
| `chart-10-scatter` | 10. Scatter Plot | 需要新原语 | Plot · point x/y |
| `chart-11-multi-scatter` | 11. Multi-series Scatter Plot | 需要新原语 | Plot · point x/y/series |
| `chart-12-area` | 12. Area Chart | 需要新原语 | Plot · area + KPI |
| `chart-13-histogram` | 13. Histogram | 需要新原语 | Plot · 已分箱列 from/to/count → bar 区间 |
| `chart-14-boxplot` | 14. Box Plot | 不能 | 统计箱、须及离群点的语义合成待专门验收 |
| `chart-15-heatmap` | 15. Heatmap | 需要新原语 | Plot · rect x/y/intensity，值由数据编码 |
| `chart-16-radar` | 16. Radar Chart | 不能 | 雷达多轴闭合比例尺 |
| `chart-17-treemap` | 17. Treemap | 不能 | Treemap 树形面积布局 |
| `chart-18-bubble` | 18. Bubble Chart | 需要新原语 | Plot · point 的 size 编码 |
| `chart-19-waterfall` | 19. Waterfall Chart | 不能 | 瀑布图的浮动累计小计、起止与连接规则 |
| `chart-20-donut` | 20. Donut Chart | 需要新原语 | Plot · arc + ring，若只需环形图和同源读数可直接用原生 Chart；原预设语义化单位与数据表/导出仍需宿主适配 |
| `chart-21-stacked-bar` | 21. Stacked Bar Chart | 需要新原语 | Plot · bar + stack |
| `chart-22-stacked-percent-bar` | 22. 100% Stacked Bar | 需要新原语 | Plot · bar + percent stack |
| `chart-23-stacked-area` | 23. Stacked Area Chart | 需要新原语 | Plot · area + stack |
| `chart-24-combo` | 24. Combo Chart | 需要新原语 | Plot · bar + line 分层，独立单位与命名轴 |
| `chart-25-gauge` | 25. Gauge Chart | 需要新原语 | Meter · 多个 Meter 嵌进 Grid |
| `chart-26-sparkline` | 26. Sparkline | 需要新原语 | Plot · 无轴紧凑折线 + KPI |
| `chart-27-bullet` | 27. Bullet Chart | 不能 | 子弹图的阈值带、目标与读数 |
| `chart-28-candlestick` | 28. Candlestick Chart | 不能 | K 线的 OHLC 金融语义与颜色规范 |
| `chart-29-funnel` | 29. Funnel Chart | 不能 | 统计漏斗面积与阶段转化 |
| `chart-30-sankey` | 30. Sankey Chart | 需要新原语 | Diagram · 流网络，带权边复用 Sankey 布局 |
| `chart-31-sunburst` | 31. Sunburst Chart | 不能 | 立体层级含义需旭日分层 |
| `chart-32-calendar` | 32. Calendar Heatmap | 不能 | 日历周布局及年份起始规则 |
| `chart-33-parallel` | 33. Parallel Coordinates | 不能 | 平行坐标维度比尺 |
| `chart-34-polar-rose` | 34. Polar Rose Chart | 不能 | 极坐标玫瑰的径向面积规则 |
| `chart-35-violin` | 35. Violin Plot | 不能 | 小提琴分布及 KDE |
| `chart-36-density` | 36. Density Plot | 不能 | 核密度估计与带宽规则 |
| `chart-37-error-bar` | 37. Error Bar Chart | 需要新原语 | Plot · rule 下界/上界 + point 中心，按现有误差值求界 |
| `chart-38-lollipop` | 38. Lollipop Chart | 需要新原语 | Plot · rule 零点到值 + point |
| `chart-39-slope` | 39. Slope Chart | 需要新原语 | Plot · 两期长表，每组一条连线 |
| `chart-40-dashboard` | 40. Dashboard with Switchable Series | 需要新原语 | Plot · 同围栏的系列和选中月份、现值及全系列统计量。导出当前系列所有月份，宿主复用 CopyButton |
| `chart-41-simulator` | 41. Parameter-driven Simulator | 需要新原语 | Plot + Meter · 曲线与当前点两层，Slider 驱动两个码表、状态和延迟 |
| `genui-overview` | Traditional UI and Generative UI | 需要新原语 | Diagram 层级图，自动布局 |
| `genui-compare` | Traditional UI vs Generative UI | 需要新原语 | Diagram 配合 Grid 保留两栏信息结构，插图改成语义内容 |
| `genui-stack` | Recommended React component stack | 能 | 现有布局、图标和 Link |
| `genui-registry` | Generative UI component registry | 需要新原语 | Diagram 节点与连边 |
| `genui-modules` | Five rendering modules | 能 | 列表/布局与 Icon |
| `genui-01` | 01. Information Card | 需要新原语 | 宿主 CopyButton；其余为通用卡片 |
| `genui-02` | 02. Detail Card | 能 | Card / Grid / Row |
| `genui-03` | 03. KPI Card | 能 | Grid / Card / Title；也可用现有 KpiGrid |
| `genui-04` | 04. Favorite Card | 能 | @Set、IconButton 和条件文字 |
| `genui-05` | 05. Feature Cards | 能 | Pressable 配合宿主开启的 @ToAssistant |
| `genui-06` | 06. Rich List | 能 | Row / Col / Divider + @Each |
| `genui-07` | 07. Carousel | 需要新原语 | 原生 Carousel + 宿主 CopyButton |
| `genui-08` | 08. Tabs | 能 | SegmentedControl、条件分支、Table |
| `genui-09` | 09. Status Indicators | 能 | Icon + 语义状态文字 |
| `genui-10` | 10. Alert | 能 | Row + Icon + Text |
| `genui-11` | 11. Progress Bar | 需要新原语 | Progress + Slider、@Set |
| `genui-12` | 12. Resource Monitor | 需要新原语 | Progress + @Each |
| `genui-13` | 13. Accordion / Collapsible | 能 | Pressable 与条件区域 |
| `genui-14` | 14. Popover | 能 | Popover |
| `genui-15` | 15. Input | 能 | Input + 同一状态的文本 |
| `genui-16` | 16. Textarea | 需要新原语 | 宿主 CopyButton；原生 .length 代替逐字符归一化 |
| `genui-17` | 17. Select | 能 | Select + Text |
| `genui-18` | 18. Segmented Control | 能 | SegmentedControl + @Filter |
| `genui-19` | 19. Radio Group | 能 | RadioGroup + 选项说明 |
| `genui-20` | 20. Checkbox | 能 | Checkbox 组与派生计数 |
| `genui-21` | 21. Interactive Checklist | 需要新原语 | Progress + Checkbox 及计数 |
| `genui-22` | 22. Slider | 能 | Slider、@Set 与 @Format |
| `genui-23` | 23. Date Picker | 能 | DatePicker；本地化由渲染器决定 |
| `genui-24` | 24. Configuration Panel | 需要新原语 | 宿主 ClearOnChange、CopyButton，建议新增 @Json；可与 15/16 同围栏 |
| `genui-25` | 25. Searchable, Sortable Data Table | 需要新原语 | 宿主 CopyButton；Table、筛选、排序为原生能力 |
| `genui-26` | 26. Pagination | 能 | @Range、@Each、Button 和页码状态 |
| `genui-27` | 27. Empty State | 能 | 空态条件、Button + 显式 @ToAssistant |
| `genui-28` | 28. Artifact Card | 需要新原语 | 宿主 DownloadButton、CopyButton；元数据与下载内容一致 |
| `genui-29` | 29. Resource Card | 能 | Icon、Link；原始网站图标改成通用图标 |
| `genui-30` | 30. Task Plan | 能 | List + 显式 @ToAssistant |
| `genui-31` | 31. Execution Timeline | 需要新原语 | Progress 与状态绑定；List 的连接线和状态文字表达流程 |
| `genui-32` | 32. Reasoning Summary | 能 | Col / Row + @Each |
| `genui-33` | 33. Tool Call | 能 | Pressable、条件及 Code 保留标识符 |
| `genui-34` | 34. Tool Result | 需要新原语 | 宿主 CopyButton；输出用 Code |
| `genui-35` | 35. Error & Retry | 需要新原语 | 宿主 CopyButton；模拟重试用 @Set |
| `genui-36` | 36. Multi-Agent Collaboration | 需要新原语 | Diagram + Progress |
| `genui-37` | 37. Human-in-the-loop | 能 | 局部审批状态；现有预设就是模拟反馈 |
| `genui-38` | 38. Result Preview | 需要新原语 | Diagram + 宿主 CopyButton |
| `genui-39` | 39. Feedback | 能 | 两个 Button 与同一反馈状态 |
| `genui-40` | 40. Follow-up Actions | 能 | Pressable + 宿主开启的 @ToAssistant |

合计 **167** 项。能 **42**，需要新原语或适配 **110**，不能 **15**。
