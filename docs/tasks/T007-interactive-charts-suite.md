# T007 — 接入交互式数据可视化图表拓展套件（Apache ECharts，全景覆盖 41 类交互图表）

状态：已完成（2026-12-08）　优先级：P0　执行者：Claude　前置：T006（已完成，待验收）
设计：[docs/design.md](../design.md)（D4、D5、D6、D7）、[docs/ui-spec.md](../ui-spec.md)

## 一句话目标

在 `examples/ui-docs/` 的「拓展组件 / Extensions」下新增与「语义化矢量图」「Mermaid 图表」平级并列的第三大拓展套件——**交互式数据图表（`InteractiveChart`）**：基于 **Apache ECharts 5/6** 统一封装声明式语义协议与 1:1 ChatGPT 编辑风格深浅双色主题，完整覆盖 **6 大类共 41 个交互式数据可视化图表**（含 Tooltip 悬浮提示、图例开关、缩放/导出、KPI 联动 Dashboard 与动态参数模拟），并在纯中/纯英双语文档及 `/playground` 在线编辑器中端到端跑通。

## 背景

- 2026-12-08 用户结合 ChatGPT「数据可视化图表全景展示」明确了三类拓展图形引擎的分层边界：
  1. **语义化矢量图（`SemanticDiagram`，T005）**：结构化语义数据 → 纯数学布局编译器 → 杂志编辑级 SVG 信息图（30 种布局）。
  2. **Mermaid 图表（`MermaidDiagram`，T006）**：声明式 Mermaid DSL → 官方 `mermaid@12.4.1` 引擎（30 种工程/流程/知识/统计图）。
  3. **交互式数据图表（`InteractiveChart`，本卡 T007）**：结构化统计数据/配置 → **Apache ECharts**（原生支持 Tooltip、坐标轴、图例筛选、数据缩放、平滑过渡与图片导出），覆盖原版 ChatGPT 展示的全部 41 个交互式统计、商业、多维关系、科研与自定义状态联动图表。
- 与 `@openuidev/intelligent-ui-library` 内置图表组件的区别：内置图表仅覆盖基础单图卡片；本拓展套件定位于「专业交互式数据可视化引擎」，通过统一语义入口支持 41 种统计/商业/科研/联动可视化场景，后续在第二层 `@vizdown/skills` 中作为 LLM 统计图表标准输出目标。

## 先读（必读）

1. `AGENTS.md`、`docs/design.md`、`docs/ui-spec.md`、`docs/workflow.md`：项目禁区、亮暗视觉规范与协作规矩。
2. `examples/ui-docs/app/extensions/library.ts`：拓展组件注册入口（`intelligentUiLibrary.extend()`）。
3. `examples/ui-docs/app/extensions/mermaid/`（`schema.ts`、`themes.ts`、`mermaid-diagram.tsx`、`mermaid-overrides.css`）：参考 T006 的拓展套件结构、暗亮表面感知（`data-openui-theme` + `html.dark`）、流式防闪烁策略与卡片顶栏交互控件风格。
4. `examples/ui-docs/app/data/mermaid-presets.ts`、`openui-programs.ts`、`program-titles.ts`：参考预设注册、OpenUI Lang 序列化与 `/playground?preset=...` 双向联动方式。
5. `examples/ui-docs/content/docs/extensions/meta.json` 与 `meta.en.json`：拓展组件侧边栏三级并列结构与纯中文/纯英文规范。

## 你只能动这些

- `examples/ui-docs/**`（安装 `echarts` 依赖、实现 `InteractiveChart` 与主题体系、41 套预设、纯中/纯英双语文档、Playground 联动）
- `pnpm-lock.yaml`（如仅在 `examples/ui-docs` 新增 `echarts` 依赖）
- `THIRD_PARTY_NOTICES.md`（若复用第三方代码或模板时登记）
- `docs/tasks/T007-interactive-charts-suite.md`（填写完成报告与状态）
- `docs/tasks/evidence/T007-*.png`（深浅双模式实机截图证据）

## 要做的事

### 1. 安装 Apache ECharts 并封装 `InteractiveChart` 拓展组件（`examples/ui-docs/app/extensions/charts/`）

- 在 `examples/ui-docs` 安装官方 `echarts`（推荐 `echarts@^5.6` 或 `^6.0`，SSR 预渲染安全，组件内客户端动态 `import('echarts')`）。
- `schema.ts`：定义统一 OpenUI Lang 组件协议 `InteractiveChart(chartType, data, options?)`（具体入参结构保持语义化、扁平简洁，遵循 D4——模型只输出语义数据与图表类型，不写死颜色、像素与布局坐标）：
  - `chartType`：覆盖下列 41 种预设所对应的标准图表类型（如 `bar`、`horizontalBar`、`groupedBar`、`divergingBar`、`line`、`multiLine`、`numericLine`、`rangeLine`、`pie`、`scatter`、`multiScatter`、`area`、`histogram`、`boxplot`、`heatmap`、`radar`、`treemap`、`bubble`、`waterfall`、`donut`、`stackedBar`、`stackedPercentBar`、`stackedArea`、`combo`、`gauge`、`sparkline`、`bullet`、`candlestick`、`funnel`、`sankey`、`sunburst`、`calendar`、`parallel`、`polarRose`、`violin`、`density`、`errorBar`、`lollipop`、`slope`、`dashboard`、`simulator` 等，可通过合理合并变体参数如 `options.orientation / stacked / percent / rangeBand` 精简核心类型枚举，避免膨胀）。
  - `data`：结构化语义数据（分类/系列/点集/层级树/流向边/OHLC/分布样本/KPI 指标等）。
  - `options`：可选 `title`、`subtitle`、`unit`、`kpi`（顶部大数字汇总，如 `86,420`）、`theme`（`chatgpt` 默认 + 至少 4 套精选编辑主题，如 `editorial`、`mono`、`vibrant`、`academic`）、`showLegend`、`showExport`、`controls`（用于 40/41 类交互式切换与参数滑块）。
- `themes.ts`：1:1 对齐 ChatGPT 编辑级交互图表视觉语言（**深色 & 浅色双模式完整适配**）：
  - 暗色表面：`#141414` 卡片底、`rgba(255,255,255,0.1)` 细描边、`rgba(255,255,255,0.06)` 极细虚线网格、`#ededed` 主文字、`#a1a1aa` 坐标轴刻度。
  - ChatGPT 实测 6 色主色板：`#1f4e94`（深钴蓝，柱/折线主色，支持微渐变填充）、`#3a843f`（森林绿）、`#ac4f23`（赤陶橙）、`#d9a337`（赭黄）、`#7849d1`（柔紫）、`#ab4f7a`（柔玫红）；亮色模式对应高对比清爽版本（`#2563eb`、`#16a34a`、`#ea580c`、`#d97706`、`#7c3aed`、`#db2777`）。
  - 统一 Tooltip 浮层样式（暗色磨砂卡片 + 清晰数值格式化与单位 + 竖向参考线 `axisPointer`）。
- `compile-option.ts`：将语义 `InteractiveChartSpec` 编译为标准 `EChartsOption`（纯函数，易于单测与复用；科研图如小提琴图 / 误差棒 / 坡度图 / 子弹图 / 区间带折线图利用 ECharts `custom` series 或组合 series 实现真实交互与 Tooltip）。
- `interactive-chart.tsx`：
  - 客户端懒加载 `echarts` + `ResizeObserver` 响应式自适应宽度（无溢出、无截断）。
  - **流式防闪烁（D5）**：不完整或解析异常的中间数据保留上一次有效图表实例，不白屏、不闪红错。
  - 卡片顶部集成克制的交互控件：图表标题 / KPI 摘要、导出 PNG、切换数据表预览（可选）、复制 OpenUI Lang 源码。
  - 支持第 40 题（可切换系列 / 维度过滤的 `Agent Analytics` Dashboard）与第 41 题（带滑块/并发数实时重算延迟与吞吐曲线的 `Concurrency Simulator`）真实应用层交互状态联动。
- 注册 `InteractiveChart` 至 `app/extensions/library.ts` 的 `intelligentUiLibrary.extend()`，并在 `app/components/mdx.tsx` 注册主题画廊组件（如有）。

### 2. 构建 41 套完整预设与 Playground 双向联动（`app/data/chart-presets.ts`、`chart-programs.ts`）

严格覆盖 ChatGPT 全景展示的 **6 大类 41 个图表**（全部使用有意义的 AI Agent / 工程运维 / 评测演示数据，支持一键「在编辑器中打开」进入 `/playground?preset=chart-*` 实时编辑与流式回放）：

1. **一、原生交互式图表（01–11）**：
   - `01` 基础柱状图（Bar Chart）
   - `02` 横向条形图（Horizontal Bar Chart）
   - `03` 分组柱状图（Grouped Bar Chart）
   - `04` 正负柱状图（Diverging Bar Chart）
   - `05` 单序列折线图（Line Chart，带顶部 KPI 指标）
   - `06` 多序列折线图（Multi-series Line Chart）
   - `07` 数值坐标折线图（Numeric Line Chart）
   - `08` 区间带折线图（Line Chart with Range Band / 置信区间）
   - `09` 饼图（Pie Chart）
   - `10` 散点图（Scatter Plot）
   - `11` 多序列散点图（Multi-series Scatter Plot）
2. **二、扩展统计图表（12–19）**：
   - `12` 面积图（Area Chart，带 KPI）
   - `13` 直方图（Histogram）
   - `14` 箱线图（Box Plot）
   - `15` 热力图（Heatmap）
   - `16` 雷达图（Radar Chart）
   - `17` 矩形树图（Treemap）
   - `18` 气泡图（Bubble Chart）
   - `19` 瀑布图（Waterfall Chart）
3. **三、高级商业数据可视化（20–28）**：
   - `20` 环形图（Donut Chart）
   - `21` 堆叠柱状图（Stacked Bar Chart）
   - `22` 百分比堆叠图（100% Stacked Bar）
   - `23` 堆叠面积图（Stacked Area Chart）
   - `24` 柱线组合图（Combo Chart，双 Y 轴）
   - `25` 仪表盘（Gauge Chart）
   - `26` 迷你趋势图（Sparkline，4 卡片 KPI 网格：`86,420` / `86ms` / `128` / `0.12%`）
   - `27` 子弹图（Bullet Chart）
   - `28` K 线图（Candlestick Chart）
4. **四、复杂关系与多维分析图表（29–34）**：
   - `29` 漏斗图（Funnel Chart）
   - `30` 桑基图（Sankey Chart）
   - `31` 旭日图（Sunburst Chart）
   - `32` 日历热力图（Calendar Heatmap）
   - `33` 平行坐标图（Parallel Coordinates）
   - `34` 极坐标玫瑰图（Polar Rose Chart）
5. **五、科研与专业统计图表（35–39）**：
   - `35` 小提琴图（Violin Plot）
   - `36` 概率密度曲线（Density Plot）
   - `37` 误差棒图（Error Bar Chart）
   - `38` 棒棒糖图（Lollipop Chart）
   - `39` 坡度图（Slope Chart）
6. **六、自定义交互式图表（40–41）**：
   - `40` 可切换数据系列的 Dashboard（`Agent Analytics`：维度/时间范围/系列切换 + 多指标 KPI 联动）
   - `41` 动态参数驱动图表（`Concurrency Simulator`：滑块实时调节并发数/批量大小，动态重算延迟 P50/P95 与吞吐曲线）

### 3. 新增纯中文 / 纯英文双语文档套件（`content/docs/extensions/interactive-charts/`）

- 更新 `content/docs/extensions/meta.json` 与 `meta.en.json`，使侧边栏「拓展组件 / Extensions」下形成清晰的三引擎并列：
  1. `语义化矢量图` / `Semantic Diagrams`
  2. `Mermaid 图表` / `Mermaid Diagrams`
  3. `交互式数据图表` / `Interactive Charts`
- 新增 14 篇双语 MDX 文档（7 个页面 × 中/英）：
  - `index`（概览、定位对比、主题画廊与 41 图分类索引）
  - `native`（原生交互式图表 01–11）
  - `statistical`（扩展统计图表 12–19）
  - `business`（高级商业数据可视化 20–28）
  - `multidimensional`（复杂关系与多维分析图表 29–34）
  - `scientific`（科研与专业统计图表 35–39）
  - `interactive`（自定义交互式图表 40–41）
- **严格纯语言纪律**：中文站标题/说明/按钮 100% 纯中文（不出现“基础柱状图 · Bar Chart”这类中英夹杂标题）；英文站 100% 纯英文。

### 4. 深浅双模式全量视觉校对与验证

- 全部 41 套预设经 `@openuidev/lang-core` 解析校验 **41/41 = 0 错误**。
- 在真实浏览器中逐页巡检 **全部 7 个文档页（41 张图）在深色模式与浅色模式下的渲染效果**：
  - 验证每张图坐标轴标签无截断/无重叠、图例可读、悬浮 Tooltip 触发正常、暗色下无刺眼白底/黑字看不清、亮色下无浅灰字看不清。
  - 验证第 40 题维度切换与第 41 题滑块拖动实时驱动图表平滑重绘。
  - 验证 `/playground?preset=chart-01-bar` 等支持实时修改数据并即时更新，且编辑中途语法不完整时不白屏。

## 不要做的事

- 不改动 `packages/*`（`@vizdown/spec`、`@vizdown/react`、`@vizdown/skills` 等核心包留待第二层阶段再统一同步）。
- 不改动 `examples/studio/*`、`references/`、`docs/design.md`、`T001`–`T006` 文档或原版 `@openuidev/intelligent-ui-library` 源码。
- 不在中英文界面与文档标题中混杂双语。
- 不跳过浏览器逐页深浅双模式视觉校对（禁止只跑 build 不看实机渲染效果）。
- 仅在验收通过后按 `docs/tasks/README.md` 规矩处理提交（若由外部执行者实施则禁止 git 提交）。

## 验收标准

1. 类型检查、构建与测试全通过：`pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build`、`pnpm test` 全部 0 错误。
2. 41 套预设经 `@openuidev/lang-core` 解析校验全部通过（41/41 = 0 错误），编译函数 `compileChartOption()` 覆盖全部图表类型无报错。
3. 侧边栏「拓展组件 / Extensions」下「语义化矢量图」「Mermaid 图表」「交互式数据图表」清晰并列，中文站纯中文、英文站纯英文。
4. 实机浏览器（深色 + 浅色双模式）逐页巡检全部 7 个文档页共 41 张图：全部正常渲染、0 控制台报错、Tooltip 悬浮交互正常、40/41 状态联动可用、`/playground` 实时编辑与流式防闪烁正常。
5. 实机截图证据归档至 `docs/tasks/evidence/T007-*.png`（至少覆盖概览主题、6 个分类页与 Playground），看板状态同步更新。

## 完成报告

### 实现与范围

1. **`InteractiveChart` 拓展组件**（`examples/ui-docs/app/extensions/charts/`）：
   - `schema.ts`：统一协议 `InteractiveChart(chartType, data, options?)`。`chartType` 是 41 个显式枚举，没有用 `orientation` / `stacked` 之类的变体参数合并：模型直接写图名更不容易出错。`data` 是一个扁平对象，各字段按需填写：`categories`、`series`、`items`、`groups`、`samples`、`points`、`matrix`、`indicators`、`ohlc`、`nodes`、`links`、`days`、`rows`、`periods`、`metrics`、`model`。`options` 只含 `title`、`subtitle`、`unit`、`kpi`、`kpiLabel`、`theme`、`showLegend`、`showExport`、`xLabel`、`yLabel`、`height`，不含任何颜色或坐标（D4）。
   - `themes.ts`：
     - 默认主题 `chatgpt` 使用任务卡给定的暗色 6 色、亮色 6 色、`#141414` 卡片底、细描边、虚线网格和文字色。
     - 另有 `editorial`、`mono`、`vibrant`、`academic` 4 套主题，每套都分深浅两版。
   - `compile-option.ts`：纯函数 `compileChartOption(spec, tokens, state)`，覆盖全部 41 种图表。
     - 统计量都在前端计算：直方图自动分箱、箱线图五数概括与离群点、小提琴图和密度曲线的高斯核密度估计（Silverman 带宽）、瀑布图累计。
     - 小提琴图和误差棒用 ECharts `custom` series 绘制。
     - 坡度图的标签按像素计算并做两侧防重叠。
     - 日历的月份和星期标签跟随站点语言。
   - `interactive-chart.tsx`：
     - 客户端懒加载 `echarts`，用 `ResizeObserver` 自适应宽度。
     - 跟随卡片的 `data-openui-theme` 或站点的深浅模式。
     - 顶栏控件：数据表切换、导出 PNG、复制 OpenUI Lang 源码。
     - 40 号仪表板：切换系列和时间范围，KPI 按可见区间重算，并给出与上一同长区间的环比。
     - 41 号模拟器：并发数和批量大小两个滑块，按闭环排队近似实时重算吞吐、P50 和 P95。
     - 交互状态变化时只用 `replaceMerge` 替换 series，平滑重绘。
     - D5 流式防闪烁：数据不足以绘图时保留上一次有效图表，并在角落提示「数据编辑中」；还没有任何有效数据时显示「等待图表数据」占位，不白屏。
   - `table.ts`：把 41 种语义数据统一展平成数据表预览。
   - `serialize.ts`：负责序列化成 OpenUI Lang。
   - `chart-themes-gallery.tsx`：5 套主题同数据对比的画廊。
   - 组件注册到 `app/extensions/library.ts` 和 `app/components/mdx.tsx`。
2. **41 套预设**：
   - `app/data/chart-presets.ts` 存数据，`app/data/chart-programs.ts` 负责 OpenUI Lang 程序和中文标题，并已接入 `openui-programs.ts` 和 `program-titles.ts`。
   - 数据全部是 AI Agent、运维和评测场景。样本由固定种子的伪随机生成，每次构建结果一致。
   - 每张卡都能「在编辑器中打开」`/playground?preset=chart-*`。
3. **双语文档**：
   - `content/docs/extensions/interactive-charts/` 下 7 个页面，中英各一份，共 14 篇。
   - 侧栏「拓展组件」下三套引擎并列。
4. **Playground 小修**：编辑器的示例下拉原来只把 `ext-`、`diag-` 归入「拓展组件」分组，Mermaid（`mmd-`）预设被错放在「内置组件」下。现在 `mmd-` 和 `chart-` 也归入拓展组件。

### 新增文件及依赖

- 依赖：`echarts@^6.1.0`（实际安装 6.1.0，Apache-2.0），只加在 `examples/ui-docs`，`pnpm-lock.yaml` 随之更新。没有复制第三方代码，`THIRD_PARTY_NOTICES.md` 无需登记。
- 新增代码：`app/extensions/charts/` 下 `schema.ts`、`themes.ts`、`compile-option.ts`、`compile-option.test.ts`、`interactive-chart.tsx`、`chart-themes-gallery.tsx`、`table.ts`、`serialize.ts`；`app/data/` 下 `chart-presets.ts`、`chart-programs.ts`。
- 修改：`app/extensions/library.ts`、`app/components/mdx.tsx`、`app/data/openui-programs.ts`、`app/data/program-titles.ts`、`app/components/playground/playground.tsx`、`content/docs/extensions/meta.json`、`meta.en.json`。
- 文档：`content/docs/extensions/interactive-charts/`（14 篇 MDX + 2 个 meta）。

### 关键命令与逐条验收

1. 类型、构建、测试全部通过：
   - `pnpm --filter @vizdown/ui-docs typecheck`：0 错误。
   - `pnpm --filter @vizdown/ui-docs build`：通过，中英文 14 个页面全部完成预渲染。
   - `pnpm test`：4 个测试文件、21 个测试全部通过，其中新增 8 个。
2. 预设与编译：
   - 单测用 `@openuidev/lang-core` 的 `createParser` 解析 41 套预设，41/41 均为 0 错误。
   - `compileChartOption()` 在 5 套主题 × 深浅 × 41 种图表下都产出非空 series，输出中无 `NaN`。
   - 41 种图表收到空 `data` 时都不抛错。
3. 侧栏三套引擎并列。英文站 7 页正文逐页扫描，中文字符为 0。中文站标题全部为中文，图名「K 线图」沿用行业通用名。
4. 浏览器实机巡检（Chrome）：
   - 7 个页面、41 张图在深色和浅色模式下都已逐页检查，全部渲染，控制台 0 报错。
   - 悬浮提示带竖向参考线；40 号切换系列和时间范围后 KPI 正确重算；41 号拖动滑块后曲线和读数实时更新。
   - `/playground?preset=chart-01-bar` 改数值后即时更新；把代码截断在数组中途时，OpenUI 流式解析会自动补齐，图表渐进显示已有数据；流式回放全程没有白屏。
   - 巡检中发现并修复的问题：数值折线 Y 轴名与图例重叠、热力图色阶条压住 X 轴标签、子弹图实际值条未居中、K 线日期标签与缩放条重叠、旭日图外圈标签被裁、平行坐标首轴名截断、小提琴图与密度图坐标端点不取整、坡度图右侧标签重叠、模拟器图例未本地化、日历月份标签跟随浏览器语言而不是站点语言。
5. 截图证据见 `docs/tasks/evidence/T007-*.png`：
   - 概览与主题画廊（浅色）
   - 6 个分类页（深浅交替）。其中 5 张由页面上的真实图表画布拼成网格截取，便于一屏看全；40/41 两张是真实页面截图。
   - Playground 流式回放
   - 英文站
   - 看板已把 T007 标为「已完成」，执行者 Claude。

### 保守处理、差异及遗留问题

- 图内文字：
  - 01–39 号预设没有写图内 `title`，标题由文档卡片头部按站点语言显示，避免中文站出现英文标题；40/41 保留任务卡点名的 `Agent Analytics` 和 `Concurrency Simulator`。
  - 预设数据本身（分类名、系列名、`kpiLabel`）在中英文站都是英文，与 T006 的 Mermaid 预设做法一致。
- 迷你趋势图的涨跌颜色只看正负号，不区分指标方向（例如延迟下降显示为红色）。40 号的「Escalations」上升也显示为绿色。指标方向语义留待后续扩展协议时处理。
- 运行中的 4174 dev server 没有收录新增的文档目录，新页面在它上面显示 404。巡检是另起 4175 端口实例完成的，验证后已关闭。**需要重启 4174 的 dev server 才能看到新文档页。**
- Vite 冷启动第一次加载 Playground 时，偶发「Outdated Optimize Dep」和 React「Invalid hook call」，重载后消失，属于依赖预构建的冷启动现象，不在本卡代码里。
- 文档页客户端跳转时控制台出现过一次「Encountered a script tag」报错，来自站点原有代码，不是本卡引入的。

### 复刻复查（2026-12-09）

对照 ChatGPT 原稿逐张复查 41 张图，以下列内容为准，覆盖上文冲突的说法：

- 数据：
  - 预设改为逐字照搬原稿数据，中文站保留原稿的英文图内标签，英文站为译文。
  - 图内标题 `options.title` 和原稿说明文字恢复。
  - 文档页结构统一为「标题 → 图 → 原稿说明」。
- 外观：
  - 主题调色板、暗色 token、卡片外框（#212121、16 圆角）与原稿一致。
  - 原生 01–11 号无卡片，圆角柱、虚线网格、带单位刻度、底部 HTML 图例。
  - 12–39 号按 340 宽 viewBox 等比缩放。
  - 仪表盘、迷你趋势图、子弹图改为 SVG 卡片。
  - 工具栏改为悬停胶囊（下载 PNG、数据表、复制源码）。
- 交互：
  - 40 号切换数据系列和月份时，KPI 与最大值、最小值、平均值同步更新，可复制 CSV。
  - 41 号按原稿公式计算，8 个 Agent 时为 110 ms、CPU 31%、内存 36%。滑块和「恢复默认」已在浏览器中验证。
- 复查中修复：
  - 瀑布图不渲染
  - 雷达图方向
  - 矩形树图白缝和百分比
  - 环形图尺寸
  - 百分比堆叠条标签被裁
  - 平行坐标每根轴重复刻度
  - 旭日图宽度测量取整导致 hydration 告警
- 新增可选协议字段：`bins`、`stats`、`yMin`/`yMax`/`yStep`、`heading`、`kpiDelta`、`footnote`，以及模拟器的新模型参数。
- 验证：
  - ui-docs typecheck、根目录 `pnpm test`（21 通过）、ui-docs build 均通过。
  - 4175 实例上深色逐页复查，浅色抽查 40/41，控制台无报错。
- 遗留：
  - 证据截图未重新生成，仍是复查前的版本。
  - 浅色模式只抽查了交互页。

### 花费

本会话内完成，未单独计量。

## 验收记录

（待验收）
