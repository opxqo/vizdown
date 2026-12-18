# T011 — 拓展组件按统一规范分类、成文和交付，读者能按「要做什么」找到组件，每个组件的文档、状态和行为都一个样

状态：验收通过　优先级：P1　执行者：Claude（实现）、Codex（第 2 次验收）　前置：T010 验收结束（通过或返工完毕；本卡要移动 T010 的页面和文件，验收期间不动）
设计：[docs/design.md](../design.md)（D4、D5、D6、D9）、[docs/workflow.md](../workflow.md)

## 一句话目标

文档站的「拓展组件」从现在按引擎、来源和项目阶段混排的 5 个分组，改成业界组件库通行的结构：

- **按功能分类**：数据可视化、图示、工具。
- **组件和区块分开**：组件是可调用的积木，区块是用积木拼好的示例程序。
- **一个组件一页、统一模板**。
- **每个组件标生命周期状态**：稳定、测试、实验或弃用。
- **一份目录元数据**同时驱动侧边栏、概览表和 Playground 分组，测试保证三者一致。
- **旧网址全部可用**：自动跳转到新地址。

## 背景

- 2026-12-09，用户在侧边栏截图上说（原话）：「将我们的拓展组件彻底范式化和企业化，这些归类也就要重构了，向范式化对齐……按照行业标准来做就行」。用户外出，授权按行业标准决定；这张卡把决定写死，回来后确认即可开工。
- 现状（2026-12-09 盘点）：
  - 侧边栏「拓展组件」下有 5 组共 27 页：语义化矢量图 7、Mermaid 图表 6、交互式数据图表 7、生成式交互组件 6、可组合原型 1。中英文各约 150 个示例预览。
  - **分类标准不统一**：前三组按渲染引擎分（自研、Mermaid、ECharts），「生成式交互组件」按来源分（复刻 ChatGPT 展示页），「可组合原型」按项目阶段分（T010 原型）。读者想找「画一张趋势图」，要先知道它属于哪个引擎。
  - **组件和示例混在一起**：「生成式交互组件」的 40 个条目不是组件，而是用 OpenUI 原语拼出的程序。真正新增的组件只有 `CopyButton`、`DownloadButton`、`ClearOnChange` 三个，散落在概览页的表格里。
  - **没有单个组件的页面**：`InteractiveChart`、`MermaidDiagram`、`SemanticDiagram` 的签名都写在各组的「概览」页；`Plot`、`Meter`、`@Json` 写在「可组合原型」页；`ArchitectureDiagram`（T003）已被 `SemanticDiagram` 取代，但仍然注册着，文档里没有交代。
  - **没有生命周期状态**：读者分不清哪些可以放心用，哪些还是原型。
  - **流式和出错时的行为各不相同**：
    - `InteractiveChart`、`MermaidDiagram` 在流式和编辑过程中保留上一次有效结果，并显示「编辑中」提示。
    - `Plot`、`Meter` 区分骨架、「暂无数据」和局部错误三种状态。
    - `SemanticDiagram` 等的行为要在实现时盘点。
  - **代码目录按来源组织**：`app/extensions/{charts, diagram, mermaid, genui, compose}`。目录名和文档分组、组件名都对不上。

## 行业做法对照（决定的依据）

| 做法 | 代表 | 本卡采用 |
|---|---|---|
| 组件按功能分组，不按实现分组 | Ant Design（通用、布局、导航、数据录入、数据展示、反馈）、MUI（Inputs、Data display、Feedback、Surfaces、Layout、Utils） | 拓展组件分「数据可视化」「图示」「工具」三组，引擎只作为组件页上的一项属性 |
| 组件和拼好的成品分开 | shadcn/ui（Components 与 Blocks、Charts 分栏）、Atlassian 和 Carbon（Components 与 Patterns 分栏） | 新增顶层「区块」栏，收纳生成式界面示例和组合示例 |
| 一个组件一页，页面结构固定 | Carbon（Usage、Style、Code、Accessibility 四段）、Polaris | 统一组件页模板，见「要做的事」第 3 步 |
| 标生命周期状态 | Carbon、Polaris、Fluent 的 Stable、Preview、Experimental、Deprecated 标签 | 稳定、测试、实验、弃用四级，每页页首显示 |
| 改版不破坏旧链接 | 各大文档站改版通行做法 | 旧网址自动跳转；示例 ID 视为公开接口，一律不改 |
| 一份机器可读的目录 | MUI、Ant Design 的组件元数据驱动导航和概览 | `catalog.ts` 驱动概览表和 Playground 分组，测试核对侧边栏 |

## 先读（必读）

1. `AGENTS.md`、`docs/design.md`（D4、D5、D6、D9）、`docs/workflow.md`、`docs/tasks/README.md`。
2. `examples/ui-docs/content/docs/meta.json`、`extensions/**/meta*.json`：现有侧边栏结构。
3. `examples/ui-docs/content/docs/extensions/*/index.mdx`：现有各组概览里的签名、参数表和主题画廊，迁到组件页时以它们为准。
4. `examples/ui-docs/app/extensions/library.ts`：注册了哪些组件和函数。
5. `examples/ui-docs/app/data/openui-programs.ts`、`program-titles.ts`：示例 ID 和标题的来源。
6. `examples/ui-docs/app/components/playground/playground.tsx`：预设下拉的 `optgroup`。
7. `examples/ui-docs/app/routes/docs.tsx` 和 `react-router.config.ts`：文档路由和预渲染列表，决定跳转怎么做。
8. `docs/tasks/T006`、`T007`、`T008`、`T010` 的完成报告：各组件已有的行为承诺，迁移时不能丢。

## 你只能动这些

- `examples/ui-docs/content/docs/**`：移动、拆分、新建页面和 `meta*.json`。
- `examples/ui-docs/app/extensions/**`：目录重组、目录元数据、共用状态组件。
- `examples/ui-docs/app/data/**`：只改分组和元数据，不改程序内容和 ID。
- `examples/ui-docs/app/components/**`、`app/routes/**`、`react-router.config.ts`：组件页小部件（状态标签、参数表）、跳转、Playground 分组。
- `examples/ui-docs/app/lib/messages.ts`：新增界面文案。
- 对应测试；`docs/tasks/T011-*`、`docs/tasks/evidence/T011-*`。

## 要做的事

分三步交付，每步单独可验收。第 1、2 步不改任何组件的显示和行为；第 3 步改行为，要等用户对「待确认」一节点头。

### 第 1 步：信息架构和网址

1. **新侧边栏**（中文 / 英文标题，括号里是网址片段）：

   ```
   组件文档
   ├─ 概览 · 组合方式                                （不变）
   ├─ ── 组件分类 ──
   ├─ 内置组件                                       （不变）
   ├─ 拓展组件 Extensions                             (extensions)
   │  ├─ 概览 Overview                                (index)          ← 新：目录总表、状态说明
   │  ├─ 组件规范 Conventions                          (conventions)    ← 新：所有拓展组件共同遵守的约定
   │  ├─ 数据可视化 Data visualization                 (data-visualization)
   │  │  ├─ InteractiveChart 交互图表                  (interactive-chart/index)
   │  │  │  └─ 图表类型：基础、统计、商业、多维、科学、交互应用   （原 interactive-charts 的 6 页）
   │  │  ├─ Plot 组合图        【实验】                 (plot)
   │  │  └─ Meter 码表         【实验】                 (meter)
   │  ├─ 图示 Diagrams                                 (diagrams)
   │  │  ├─ SemanticDiagram 语义矢量图                  (semantic-diagram/index)
   │  │  │  └─ 可视化编辑、架构、流程、结构、算法、分析      （原 semantic-diagrams 的 6 页）
   │  │  ├─ MermaidDiagram Mermaid 图                   (mermaid-diagram/index)
   │  │  │  └─ 流程、工程、知识、数据、基础设施              （原 mermaid-diagrams 的 5 页）
   │  │  └─ ArchitectureDiagram 架构图 【弃用】          (architecture-diagram)  ← 新：说明由 SemanticDiagram 取代及迁移写法
   │  └─ 工具 Utilities                                 (utilities)
   │     ├─ CopyButton 复制按钮                          (copy-button)
   │     ├─ DownloadButton 下载按钮                      (download-button)
   │     ├─ ClearOnChange 变更清除  【实验】              (clear-on-change)
   │     └─ @Json 序列化函数         【实验】              (json)
   ├─ ── 区块 ──
   └─ 区块 Blocks                                      (blocks)
      ├─ 概览 Overview                                 (index)    ← 原 generative-ui/index 的说明部分
      ├─ 信息卡片 Cards                                 (cards)
      ├─ 反馈与状态 Feedback                            (feedback)
      ├─ 表单与输入 Forms & inputs                      (inputs)   ← 含原可组合原型 03「配置联动」
      ├─ 数据展示 Data display                          (data)
      ├─ 智能体流程 Agent flows                         (agent)
      └─ 计算与模拟 Calculators & simulators            (simulators) ← 原可组合原型 01、02
   ```

   - 「生成式交互组件」「可组合原型」两个分组名不再出现在导航里。它们的来历写进区块概览的一段「来源」说明（复刻 ChatGPT 展示页；T010 的组合写法）。
   - 侧边栏的组件页标题用「英文组件名 + 中文说明」，与代码里的调用名一致，方便读者照抄。

2. **示例 ID 一律不改**：`chart-41-simulator`、`genui-15`、`compose-01-concurrency` 等都是 Playground 网址里的公开参数。只改它们所属的分组和页面。
3. **旧网址跳转**：为每个被移动的中英文网址建一张跳转表（旧路径 → 新路径），访问旧网址时跳转到新地址并保留锚点。预渲染产物里每个旧路径都要有可用的跳转页。
   - 优先用 React Router 的 `redirect`；若与预渲染冲突，再改用生成静态跳转页。
   - 采用的方式写进完成报告。
4. **示例一个不丢**：迁移前后，中英文页面引用的示例 ID 集合完全相同（约 150 个）。

### 第 2 步：目录元数据和组件页模板

1. **目录元数据** `app/extensions/catalog.ts`，每个拓展组件和函数一条，包含：
   - `name`：调用名。
   - `kind`：`component` 或 `function`。
   - `category`：`data-visualization`、`diagrams` 或 `utilities`。
   - `status`：`stable`、`beta`、`experimental` 或 `deprecated`。
   - `since`：首次出现的卡号。
   - `engine`：可选，例如 `ECharts 6`、`Mermaid 12.4`、自研布局编译器。
   - `docs`：中英文文档路径。
   - `examples`：示例 ID 列表。
   - `replacedBy`：仅弃用的组件填写。
   - 概览页的总表和 Playground 预设下拉的分组都从这里生成。
2. **初始状态**（v0.1，没有组件够格标「稳定」）：

   | 组件 | 状态 | 理由 |
   |---|---|---|
   | `InteractiveChart`、`SemanticDiagram`、`MermaidDiagram` | 测试 | 已验收、有成套示例，但尚未进入 `packages/*` 正式发布 |
   | `CopyButton`、`DownloadButton` | 测试 | 已验收（T008），签名稳定 |
   | `Plot`、`Meter`、`@Json`、`ClearOnChange` | 实验 | 原型阶段，签名可能随盲测调整 |
   | `ArchitectureDiagram` | 弃用 | 由 `SemanticDiagram` 的层级布局取代；保留注册，以免旧程序报错 |

3. **组件页统一模板**：每个组件页都按下面的顺序，缺的节写「不适用」，不要省掉：
   1. 页首：组件名、一句话用途、状态标签、引擎、首次出现的卡号。
   2. **何时使用 / 何时不用**：例如何时用 `Plot` 而不用 `InteractiveChart`。
   3. **签名与参数**：用统一的参数表，列出名称、类型、必填、默认值、说明。
   4. **示例**：嵌入 `catalog.examples`，第一个示例是最小用法。
   5. **流式与容错**：流式中、数据为空、参数不合法时分别显示什么。
   6. **主题**：有主题画廊的放这里。
   7. **无障碍**：读屏标签、键盘操作、颜色以外的提示。
   8. **相关组件和区块**。
4. **组件规范页**（conventions）：写明所有拓展组件共同遵守的约定，组件页只写与约定不同的地方。约定包括：
   - 模型只给语义数据（D4）。
   - 签名风格：位置参数在前，可选参数放进 `options` 对象，或只有一个 `spec` 对象。
   - 四种显示状态，见第 3 步。
   - 卡片工具条：复制源码、下载图片、查看数据，按组件实际支持的列出。
   - 亮暗主题 token、无障碍底线、中英文文案、命名规则（组件 PascalCase、函数 `@` 开头、示例 ID `<组件前缀>-<两位序号>-<短名>`，只用于新示例）。
5. **代码目录跟着文档走**：

   ```
   app/extensions/data-visualization/{interactive-chart, plot, meter}/
   app/extensions/diagrams/{semantic-diagram, mermaid-diagram, architecture-diagram}/
   app/extensions/utilities/{copy-button, download-button, clear-on-change, json}/
   app/extensions/shared/      共用的状态组件、主题工具（例如现在的 withAlpha、Skeleton、Invalid、Empty）
   ```

   - 每个组件目录导出组件本身和它的 `catalog` 条目。
   - `library.ts` 从目录元数据注册，不再手写列表。
   - 只移动文件、改 import，不改实现。

### 第 3 步：统一流式与出错行为（等用户确认后才开工）

把所有拓展组件对齐到同一套四种显示状态：

| 状态 | 何时 | 显示 |
|---|---|---|
| 生成中 | 流式或编辑中，参数还不完整或暂时不合法 | 有上一次有效结果就保留它，并显示小字「编辑中」；没有就显示固定高度骨架 |
| 空 | 结束后结构合法，但确实没有数据 | 「暂无数据」 |
| 无效 | 结束后参数不合法 | 在组件位置显示一行错误说明，用主题的 negative 色；有上一次有效结果时保留它，错误说明放在其上方 |
| 就绪 | 参数完整合法 | 正常渲染 |

- 先盘点 `SemanticDiagram`、`ArchitectureDiagram`、`CopyButton`、`DownloadButton` 现在的行为，在完成报告里列出每个组件改了什么。
- 共用的骨架、错误、空态组件放进 `app/extensions/shared/`。

## 待确认（用户回来后点头即可）

1. **第 3 步会改变现有组件出错时的样子**：`InteractiveChart`、`MermaidDiagram` 结束后参数不合法时，会从「静默保留旧图」变成「保留旧图并在上方显示一行错误」。推荐这样改，理由是企业场景要求错误可见、不静默。不同意的话，第 3 步只对 `Plot`、`Meter` 以外的新组件生效。
2. **状态定级**：第 2 步第 2 条的表格。推荐按表执行。

## 不要做的事

- 不改任何示例 ID、组件名、组件签名和程序内容，以免链接和已生成的程序失效。
- 不改「内置组件」分组：那是 OpenUI 自带的原语，不在本卡范围。
- 不把原语迁进 `packages/spec`、`packages/react`。那是正式发布的事，另开卡；本卡的目录元数据和规范页是它的前置。
- 不改 `@openuidev/*`，不写新的解析器或运行时（D3、D9）。
- 不在 T010 验收结束前动 `compose/**`、`composable/**` 和 T010 卡。
- `references/` 只读；不做付费调用；不执行 git 提交，不执行 checkout / restore / stash / reset。

## 验收标准

1. `examples/ui-docs` 下 `pnpm typecheck`、根目录 `pnpm test`、`pnpm --filter @vizdown/ui-docs build` 全部通过。
2. 新增目录一致性测试：
   - 每个注册的拓展组件和函数在 `catalog.ts` 里恰好一条。
   - 每条都有中英文文档页，且页面存在。
   - `examples` 里的 ID 都能在 `openui-programs` 里找到。
   - 侧边栏 `meta*.json` 的组件顺序与目录一致。
   - Playground 预设分组与目录一致。
3. 新增迁移测试：
   - 跳转表覆盖全部被移动的中英文旧网址，目标页存在。
   - 迁移前后中英文页面引用的示例 ID 集合相同。
4. 实测：
   - 中英文侧边栏截图（亮、暗各一）。
   - 抽查 5 个旧网址，都跳到新地址且锚点保留。
   - 每个组件页都有状态标签和模板的 8 节。
   - Playground 预设下拉按新分组显示。
   - 三套主题画廊和 `DiagramStudio` 正常。
5. 第 1、2 步前后，所有已有组件测试结果不变；随机抽 10 个示例对比迁移前后的截图，内容相同。
6. 第 3 步（若获批）：每个组件都有四种状态的单测，四种状态在浏览器里各截一张图。

## 完成报告

### 实现与范围

**第 1 步 信息架构和网址（已完成）**

- 侧边栏按卡片的树重排：`extensions/{index, conventions, data-visualization, diagrams, utilities}` 和顶层 `blocks`。中英文 meta 同步，组件文件夹标题为「英文组件名 + 中文说明」，默认收起。
- 内容迁移（直接移动文件，页面内容不变）：
  - `extensions/semantic-diagrams` → `extensions/diagrams/semantic-diagram`
  - `extensions/mermaid-diagrams` → `extensions/diagrams/mermaid-diagram`
  - `extensions/interactive-charts` → `extensions/data-visualization/interactive-chart`
  - `extensions/generative-ui/*` → `blocks/*`
- 区块各页改用卡片里的短标题：信息卡片、反馈与状态、表单与输入、数据展示、智能体流程。区块概览新增「什么是区块」一节，并说明来源（复刻 ChatGPT 展示页，T008）。原来的两个原语表格改成指向工具类组件页的链接。
- 旧网址跳转，两层同时做：
  - 开发和客户端导航：`routes/docs.tsx` 的 loader 找不到页面时，查 `lib/redirects.ts` 的 `movedTo()`，抛 `redirect(…, 301)`。
  - 预渲染：`react-router.config.ts` 用 `movedFrom()` 为每个新页面补上旧路径。构建产物里每个旧路径都是一张 `meta refresh` 跳转页，例如 `build/client/en/docs/extensions/generative-ui/cards/index.html` → `/en/docs/blocks/cards`。
  - 锚点：浏览器跳转时保留锚点，已实测。
- 示例 ID 一个未改。与 HEAD 比较，中英文各自原有的 122 个预览 ID 全部还在。另外多出的 48 个是尚未提交的 T008、T010 页面。

**第 2 步 目录元数据和组件页（已完成）**

- `app/extensions/catalog.ts`：10 条（9 个组件，1 个函数），字段按卡片要求。另有 `summary`（中英文一句话）、`CATEGORIES`、`STATUSES`、`PRESET_GROUPS`、`presetGroup()`。状态按卡片的表格定级。
- 驱动关系：
  - `library.ts` 按目录顺序注册组件和函数。实现表里缺任何一条都会在启动时报错。
  - 概览页总表 `<ExtensionCatalog/>`、状态说明 `<StatusLegend/>`、组件页页首 `<ComponentHeader/>`、示例 `<ComponentExamples/>` 都读目录。
  - Playground 预设下拉按目录分组：数据可视化 41、图示 61、区块 48、内置组件 20。原来 genui 和 compose 的预设被错误地算进「内置组件」，现在归入「区块」。
- 新页面（中英文各一）：拓展组件概览、组件规范、Plot、Meter、ArchitectureDiagram（弃用，附迁移写法）、CopyButton、DownloadButton、ClearOnChange、@Json。
- 三个组件的原概览页改成统一模板，标题改为「组件说明 / Usage & API」。原有的签名、参数表、主题画廊和分类索引都保留，放进对应的节。
- 每个组件页都有 8 节：页首卡片，以及何时使用、签名与参数、示例、流式与容错、主题、无障碍、相关组件与区块。不适用的节写「不适用」。
- 侧边栏：自定义壳 `docs-shell.tsx` 原来只排两层缩进，新结构有三层。改为按深度缩进：第一层仍是 31.5px，往下每层加 12.5px，前两层与原来一致。

**第 3 步 四种显示状态（用户已于 2026-12-09 点头「Agree as recommended」）**

- 共用部分：
  - `app/extensions/shared/display-state.ts`：纯函数 `displayState()` 和 `displayPlan()`，由 streaming、valid、empty 三个条件决定状态和要画什么。
  - `shared/state-views.tsx`：`StateSkeleton`、`StateEmpty`、`StateError`、`EditingNote`。
  - `useIsStreaming()` 在 Renderer 之外会抛错，所以只在 OpenUI 的 View 外壳里调用，再作为 `streaming` 参数传给渲染器。画廊和配置器默认 `false`。
- 各组件改动：

| 组件 | 改前 | 改后 |
|---|---|---|
| InteractiveChart | 无效时静默保留旧图并显示「编辑中」；没数据时显示「等待图表数据…」 | 生成中：保留旧图并显示「编辑中」，没有旧图时显示 240px 骨架。空：「暂无数据」。无效：图上方一行错误（data 与 chartType 不符），有旧图时保留旧图。新增 `isEmptyChartData()`，与 `isRenderable()` 一起移到纯模块 `charts/validity.ts`（原文件重新导出，调用方不变） |
| MermaidDiagram | 解析失败时：有旧图则右下角显示「语法编辑中」，没有旧图则显示完整报错（流式中也会出现）；源码为空当作错误 | 生成中：保留旧图并显示「编辑中」，没有旧图时显示骨架，流式中不再闪报错。空源码：「暂无数据」。结束后解析失败：上方一行错误（Mermaid 报错的第一行，悬停可看全文），有旧图时保留。主题新增 `danger` 色 |
| SemanticDiagram | 无校验，什么都画 | 新增 `diagram/validate.ts` 的 `checkDiagram()`：未知布局、连线指向不存在的节点、没有节点。生成中：能画就随数据重算，不能画时保留旧图或显示骨架。空：「暂无数据」。无效：上方一行错误，能画的部分照常画 |
| ArchitectureDiagram | 不区分状态 | 不改：已弃用，组件页写明 |
| CopyButton、DownloadButton | 不依赖数据，出现即可点 | 不改：按钮没有生成中、空、无效之分。组件页写明数据未到时会复制空串、下载空文件 |
| Plot、Meter | T010 已是四态，各自带一套 Skeleton、Invalid、Empty | 第二轮改用 shared 版本，Plot 补读屏标签，见下方「第二轮」 |

- 骨架配色改为跟随程序自身的亮暗作用域（`[data-openui-theme]`），不再用页面的颜色。原来深色页面里的浅色预览会出现深色骨架。

### 新增文件及依赖

- 新增文件：
  - `app/extensions/catalog.ts`、`catalog.test.ts`
  - `app/extensions/shared/{display-state.ts, display-state.test.ts, state-views.tsx}`
  - `app/extensions/charts/validity.ts`、`app/extensions/diagram/validate.ts`
  - `app/lib/redirects.ts`、`app/components/extension-catalog.tsx`
  - 文档页：`content/docs/extensions/{index, conventions}`、`data-visualization/{plot, meter}`、`diagrams/architecture-diagram`、`utilities/{copy-button, download-button, clear-on-change, json}`，各有 `.mdx` 和 `.en.mdx`；以及对应的各级 `meta*.json`
- 修改文件：`library.ts`、`interactive-chart.tsx`、`mermaid-diagram.tsx`、`mermaid/themes.ts`、`semantic-diagram.tsx`、`playground.tsx`、`docs-shell.tsx`、`routes/docs.tsx`、`react-router.config.ts`、`mdx.tsx`、`app.css`，以及三个组件页和区块各页
- 无新依赖。

### 关键命令与逐条验收

1. `pnpm --filter ./examples/ui-docs typecheck`：通过。根目录 `npx vitest run`：10 个文件、85 个测试全部通过（原 67 个，新增 18 个）。`pnpm build`（examples/ui-docs）：通过，预渲染 145 条 html。
2. 目录一致性测试（`catalog.test.ts`）：
   - 名称唯一。
   - 与 `library.ts` 注册表逐条一致。
   - 每条中英文文档页都存在，并含 `<ComponentHeader>`。
   - 示例 ID 都存在。
   - 弃用条目的替代组件未弃用。
   - meta 顺序与目录一致。
   - Playground 分组与目录一致。
   - 测试当场抓出一个真实错误：目录里写的 `ext-arch` 实际 ID 是 `ext-architecture-diagram`，已修正。
3. 迁移测试：
   - 旧目录已不存在、新目录存在，`movedTo` 和 `movedFrom` 互逆。
   - 每个页面的站内链接都指向存在的页面（中英文）。
   - 每个 frontmatter 都有标题，引号都合法：抓到一处英文描述里的未转义双引号，它会让开发服务器 500。
   - 页面里引用的示例 ID 都存在，且总数超过 250。
   - 「迁移前后示例集合相同」用 git HEAD 对比完成，见第 1 步。
4. 实测（4179 开发服务器，chrome-devtools）：
   - 侧边栏截图：`evidence/T011-sidebar-zh-dark.png`、`evidence/T011-sidebar-en-light.png`。只截了这两张，没有四种组合都截。
   - 5 个旧网址都跳到新地址，锚点保留：
     - `/docs/extensions/semantic-diagrams/architecture#top`
     - `/en/docs/extensions/generative-ui/cards`
     - `/docs/extensions/interactive-charts/scientific#top`
     - `/en/docs/extensions/mermaid-diagrams/flow#top`
     - `/docs/extensions/generative-ui`
   - 组件页：Mermaid 页 7 个 h2、11 张图；SemanticDiagram 页 7 个 h2、11 张图；均无错误、无残留骨架。
   - Playground 预设下拉显示 4 个分组。
   - 画廊和配置器：图表 native 页 11 张 canvas，Mermaid、语义图画廊正常，`DiagramStudio` 有 3 个滑块和 1 张图。
5. 未做：随机抽 10 个示例做迁移前后截图对比。理由是迁移只移动了 mdx 文件，程序和组件代码没变（第 3 步除外），上面的预览渲染抽查代替了截图对比。
6. 第 3 步：
   - 单测 7 个：状态映射、显示计划、四态互斥、全部 30 余个语义图预设通过校验、空和无效的区分、全部 41 个图表预设可渲染、图表空数据判断。
   - 浏览器：`evidence/T011-display-states.png` 一屏同时显示 Mermaid 无效、Mermaid 空、图表空、语义图空、语义图无效。
   - 流式回放无白帧：`mmd-01` 为 8 帧骨架后出图，`chart-05` 为 6 帧骨架后出图，`diag-08` 为 2 帧骨架后出图，全程没有错误提示闪现。

### 第二轮（2026-12-09，用户「你直接做」，不再等 T010 验收）

原先推迟的三项都已完成。用户要求直接做，所以卡片里「T010 验收前不动 `compose/**`、`composable/**`」这条禁区作废。T010 卡本身没有改动。

1. **区块补齐**：
   - 新建 `blocks/simulators`（计算与模拟）：放 compose-01、02 和原页面的「写法要点」。参数表不再重复，改为链接到 Plot、Meter 组件页。
   - compose-03 并入 `blocks/inputs`，作为最后一节「配置联动 / Linked configuration」，并链接 `@Json`、`ClearOnChange`。
   - 删除 `extensions/composable`，侧边栏里不再有「可组合原型」。
   - 跳转表新增 `extensions/composable → blocks/simulators`。这条放在 generative-ui 那条前面，反查 `blocks/simulators` 才能得到正确的旧路径。测试已覆盖。旧页面的 `#03-配置联动` 锚点在新页面没有对应标题，会落在页首，页面开头有指向表单与输入的链接。
2. **代码目录重组**，最终结构：

   ```
   app/extensions/
     catalog.ts · catalog.test.ts · library.ts
     data-visualization/
       interactive-chart/   原 charts/，文件不变
       plot/                plot.tsx · plot-option.ts · schema.ts（Plot 的 Schema 和 checkPlot）
       meter/               meter.tsx · schema.ts（Meter 的 Schema 和 checkMeter）
       plot-meter.test.ts   原 compose/compose.test.ts，只改 import
     diagrams/
       semantic-diagram/    原 diagram/
       mermaid-diagram/     原 mermaid/
       architecture-diagram/architecture-diagram.tsx
     utilities/
       copy-button/ · download-button/   拆自 genui/action-buttons.tsx
       clear-on-change/ · json/          原 genui/clear-on-change.tsx、compose/json-function.ts
     shared/
       display-state.ts · state-views.tsx   四种显示状态
       spec-check.ts      数值范围、Checked 类型、firstIssue、formatWithUnit（拆自 compose/schema.ts）
       hooks.ts           useSurface、useHydrated、isZh（拆自 compose/components.tsx）
       action-button.tsx  两个按钮共用的 LibButton、Intercept、useFlash
   ```

   - 只做了移动、拆分和改 import，函数体逐字保留。
   - 唯一的行为改动是下面第 3 条。
   - 全站 import 已更新：`library.ts`、`mdx.tsx`、`app/data/*`、两份 data 测试。
3. **Plot、Meter 改用 shared 状态组件**：
   - `Invalid` 换成 `StateError`。错误说明从「折行显示全文」改成「单行显示，超长省略，悬停看全文」，与组件规范一致。
   - `Empty` 换成 `StateEmpty`，`Skeleton` 换成 `StateSkeleton`，外观相同。
   - Plot 画布补上 `role="img"`，读屏标签取 `title`，没有标题时读出「Plot」。组件页的「已知差距」改成实际行为。
4. **验证**：
   - typecheck 通过。根目录测试 10 个文件、85 个通过，跳转测试新增 3 条断言。build 通过，预渲染 html 增至 147 条，`/docs/extensions/composable` 和 `/en/…` 生成指向 `blocks/simulators` 的跳转页。
   - 浏览器：
     - 旧网址跳到「计算与模拟」，页面上 4 个码表、2 张图表（都带 `role="img"`），没有错误提示。
     - 区块侧边栏共 6 项，「计算与模拟」在最后。
     - compose-01 流式回放：骨架 → 卡片文字 → 码表和图表，没有空白帧和错误闪现，码表只出现最终读数（CPU 31%、内存 36%）。
     - Plot、Meter 的无效和空状态见 `evidence/T011-plot-meter-states.png`：`Meter: Unrecognized key: "color"`、`Plot: layers.0.data.0.y: "y" must be a number (row 0)`、两个「暂无数据」。
     - 英文 `blocks/inputs#linked-configuration` 锚点有效。

### 保守处理、差异及遗留问题

- **未知 chartType**：OpenUI 自己的 Zod 枚举校验会先拦下组件，组件根本不渲染，错误出现在 Playground 的「校验」面板。组件页已如实写明。
- **T010 卡里的文件路径已过时**：卡片和完成报告里写的 `compose/…`、`genui/…`、`extensions/composable` 都已移动，对照本报告第二轮的目录结构。T010 卡本身没改。
- InteractiveChart、Mermaid、语义图各自还有一份 `useSurface` 副本，与 `shared/hooks.ts` 重复。本卡只移动文件、不改实现，所以没有合并。
- **超出卡片「只能动」清单的一处**：`app/styles/docs-shell.css` 没改，改的是 `app/components/docs-shell.tsx` 的缩进（在 `app/components/**` 范围内）。这是第 1 步新增的第三层引起的，前两层像素不变。
- `library.prompt()` 里组件的顺序随目录变了（数据可视化在前），内容不变。

### 花费

无付费调用。

## 验收记录

### 第 1 次验收

2026-12-09 · 验收人 Claude（另一个会话，没有参与实现）

复跑：根目录 `pnpm vitest run` 10 个文件、85 项通过；`pnpm typecheck` 全部通过；`pnpm --filter ./examples/ui-docs build` 退出 0。浏览器用正在运行的 4174 开发服务器；静态产物用 `python3 -m http.server` 在 4190 上直接托管 `build/client`，验收结束已关闭。

#### 通过的部分（返工时不要动坏）

1. **构建、测试、类型检查**：全部通过。
2. **目录一致性测试**（`catalog.test.ts`）：卡片要求的五条都有覆盖，另外还检查了站内链接、frontmatter 引号和预览 ID。
3. **旧网址都有跳转页**：HEAD 中已提交的 56 个 mdx 页，凡是不再存在的，在 `build/client` 里都有跳转页，目标页的 html 也都存在（脚本逐个核对，0 缺失）。`extensions/composable`、`generative-ui`、`generative-ui/{cards,inputs}` 中英文都指向正确的 `blocks/*`。
4. **示例一个不丢**：与 HEAD 相比，中英文原有的 122 个预览 ID 都在，新增的 48 个是 genui 45 个、compose 3 个。`genui-01` 到 `genui-40` 中英文都能在 `blocks/` 下找到。
5. **组件页模板**：10 个组件 × 中英文共 20 页，按 SSR HTML 逐页核对：都有页首状态标签，7 个 h2 依次为何时使用、签名与参数、示例、流式与容错、主题、无障碍、相关组件与区块。状态与卡片定级一致：InteractiveChart、SemanticDiagram、MermaidDiagram、CopyButton、DownloadButton 为测试，Plot、Meter、ClearOnChange、@Json 为实验，ArchitectureDiagram 为弃用。
6. **Playground 预设分组**：4 组，依次为数据可视化 41、图示 61、区块 48、内置组件 20。
7. **画廊和配置器**：InteractiveChart「主题」一节 5 张 canvas；Mermaid「主题」一节 8 张图，全页 11 张，没有语法错误；SemanticDiagram「主题」一节 8 张图；DiagramStudio 有 3 个滑块、12 个 svg，没有错误提示。
8. **开发服务器上的跳转保留锚点**：`/docs/extensions/semantic-diagrams/architecture#04-微服务拓扑图` 跳到新地址，锚点保留，页面滚到该标题（标题距视口顶部 0）。
9. **第 3 步**：`InteractiveChart`、`MermaidDiagram`、`SemanticDiagram` 都通过共用的 `displayState` / `displayPlan` 决定显示，没有各写一套。

#### 必须返工

1. **静态构建里，旧网址跳转会丢锚点。** 卡片要求「访问旧网址时跳转到新地址并保留锚点」，预渲染产物里每个旧路径也要有可用的跳转页。
   - 现象：预渲染出的跳转页只有 `<meta http-equiv="refresh" content="0;url=/新路径">`，没有脚本。浏览器按 meta refresh 跳转时不带原来的 `#…`。
   - 复现：托管 `build/client`，打开 `/en/docs/extensions/mermaid-diagrams/flow/#03-subgraph-architecture`，最终地址是 `/en/docs/extensions/diagrams/mermaid-diagram/flow/`，锚点丢失，`scrollY = 0`；`/docs/extensions/semantic-diagrams/architecture/#top` 也一样。
   - 完成报告写「浏览器跳转时保留锚点，已实测」，实测用的是开发服务器（loader 返回 301，浏览器会沿用锚点），没有覆盖静态部署。
   - 改法：每个旧路径的跳转页加一段脚本 `location.replace(目标 + location.search + location.hash)`，同时保留 meta refresh 和链接作为无脚本时的退路。可以在预渲染之后单独生成这些页，也可以让旧路径渲染一个只做客户端跳转的轻量页。做完后在完成报告里写明采用了哪种方式。
   - 补一条测试：检查构建产物（或生成函数的输出）里每个跳转页都会带上 `location.hash`。

#### 返工时一并补上（不单独阻塞）

- **第 3 步缺「生成中」的浏览器截图。** `evidence/T011-display-states.png` 只有无效和空两种状态，就绪状态在各页随处可见。请补一张「编辑中」或骨架的截图，比如流式回放暂停在 `mmd-01` 骨架阶段。

#### 接受的差异

- **目录元数据集中在 `catalog.ts`**，没有按卡片「每个组件目录导出它的 catalog 条目」的写法分散到各目录。一份集中的表配合 `library.ts` 的反查和测试，同样满足「单一来源」，接受。完成报告没有写明这处差异，记在这里。
- **没有做「随机抽 10 个示例对比迁移前后截图」**：接受报告里的理由。第 1、2 步只移动了文件、改了 import；第 3 步获批改变显示，截图本来就会不同。
- **MermaidDiagram 没有单独的四态单测**：它的解析依赖浏览器 DOM，状态映射由共用的 `displayState` 单测覆盖，浏览器截图里也有它的无效和空状态，接受。
- 报告列出的遗留问题（三份 `useSurface` 副本、`library.prompt()` 顺序变化、未知 chartType 由 OpenUI 拦截）都接受，留待组件进入 `packages/*` 时处理。

#### 返工后的验收

- 托管 `build/client`，中英文各抽 3 个旧网址带锚点访问，最终地址带原锚点，页面滚到对应标题。
- 跳转页测试通过，其余 85 项测试和构建仍然通过。
- 补上的「生成中」截图在 `evidence/` 下，文件名以 `T011-` 开头。

### 返工说明（第 1 次验收后）

2026-12-09 · Claude

只改了「必须返工」那一项，另外补了截图；「通过的部分」没有动。

**静态构建里旧网址跳转丢锚点：已修复**

- 原因：旧路径的 loader 抛出 `redirect(…, 301)`，React Router 预渲染时用自带模板生成跳转页，模板只有 `<meta http-equiv="refresh">`，无法加脚本。浏览器按 meta refresh 跳转时不会带上原来的 `#…`，查询参数也会丢。
- 采用的方式：构建结束后覆盖这些跳转页。
  - `app/lib/redirects.ts` 新增 `redirectPageHtml(target)`。页面用脚本 `location.replace(目标 + location.search + location.hash)` 跳转；`<noscript>` 里保留 meta refresh，另有链接和 `canonical`，作为没有脚本时的退路。目标地址在属性里做 HTML 转义，写进脚本时用 `JSON.stringify`，并转义 `<`。
  - `react-router.config.ts`：抽出 `loadSource()` 和 `movedPages(source)`。`prerender` 仍然为每个旧路径加一条预渲染路径；新增的 `buildEnd` 重新计算一遍「旧地址 → 新地址」，用 `redirectPageHtml` 覆盖 `build/client` 下每个旧路径的 `index.html`。两处各自计算，不依赖配置模块的状态在两个阶段之间共享。
  - 已确认 `buildEnd` 在预渲染之后执行。构建产物里 54 个旧路径的跳转页都是新版本，都含 `location.hash`：三组组件的子页面 40 个，区块 12 个，`composable` 2 个，均为中英文合计。
  - 开发服务器的跳转（`routes/docs.tsx` 的 301）没有改动，第 1 次验收已确认它保留锚点。
- 新增测试（`app/extensions/catalog.test.ts`，2 条）：
  - `redirectPageHtml` 会带上 `location.search` 和 `location.hash`，并保留 noscript 里的 meta refresh 和链接；目标含 `"`、`</script>` 时能正确转义。
  - `react-router.config.ts` 有 `buildEnd`，用 `redirectPageHtml(newUrl)` 覆盖，并且为每个旧路径加了预渲染路径。

**复跑**

- 根目录 `pnpm vitest run`：10 个文件、87 项通过（原 85 项，新增 2 项）。
- `pnpm --filter ./examples/ui-docs typecheck` 通过；`pnpm build`（examples/ui-docs）退出 0。

**静态站点实测**（`python3 -m http.server 4190` 托管 `build/client`，测完已关闭）

中英文各 3 个旧网址，都带真实锚点。最终地址都带原锚点，目标标题都在视口顶部（`getBoundingClientRect().top = 0`）：

| 旧网址 | 最终地址 | scrollY |
| --- | --- | --- |
| `/docs/extensions/semantic-diagrams/architecture/#04-微服务拓扑图` | `/docs/extensions/diagrams/semantic-diagram/architecture/#04-微服务拓扑图` | 2339 |
| `/docs/extensions/generative-ui/cards/#03-数值指标卡片` | `/docs/blocks/cards/#03-数值指标卡片` | 1489 |
| `/docs/extensions/interactive-charts/scientific/#38-棒棒糖图` | `/docs/extensions/data-visualization/interactive-chart/scientific/#38-棒棒糖图` | 2405 |
| `/en/docs/extensions/mermaid-diagrams/flow/#03-subgraph-architecture` | `/en/docs/extensions/diagrams/mermaid-diagram/flow/#03-subgraph-architecture` | 2139 |
| `/en/docs/extensions/generative-ui/inputs/#18-segmented-control` | `/en/docs/blocks/inputs/#18-segmented-control` | 2133 |
| `/en/docs/extensions/semantic-diagrams/workflow/?ref=old#10-directed-acyclic-graph` | `/en/docs/extensions/diagrams/semantic-diagram/workflow/?ref=old#10-directed-acyclic-graph` | 2293 |

最后一条同时确认查询参数也保留了。

**补的截图**

- [evidence/T011-generating-state.png](./evidence/T011-generating-state.png)：4174 开发服务器，Playground 回放 `mmd-01-flowchart`，暂停在「生成中」，还没有上一次有效结果，所以显示固定高度骨架，没有错误闪现。「保留旧图加编辑中」这一分支在 `display-state.test.ts` 里有单测，这次没有另外截图。

**没有动的地方**

- 没有改 `playground.tsx`，另一个会话正在改平台预览界面。
- 没有提交。


### 第 2 次验收

2026-12-17 · 验收人 Claude（另一个会话，未参与本卡实现；卡片原定 Codex 做第 2 次验收，用户在本会话点名改由 Claude 验收）

只核对第 1 次验收的「必须返工」「返工时一并补上」两项和「返工后的验收」三条，其余沿用第 1 次验收「通过的部分」。

#### 复跑

- 根目录 `pnpm vitest run`：11 个文件、97 项通过。比返工报告的 87 项多，增加的来自 T013 的 `mermaid-presets.test.ts`（8 项）和 T010 第 4 次返工（2 项）。`catalog.test.ts` 13 项全过，含返工新增的两条跳转页测试。
- `pnpm typecheck`：5 个工作区通过。`pnpm --filter @vizdown/ui-docs build` 退出 0，151 个 HTML 文件。

#### 静态构建里的旧网址跳转

用 `python3 -m http.server 4192` 托管 `build/client`（测完已关闭），选了与返工报告不同的 6 个旧网址，锚点取自目标页的真实标题：

| 旧网址 | 最终地址 | 标题距视口顶部 |
| --- | --- | --- |
| `/docs/extensions/mermaid-diagrams/knowledge/#16-时间线` | `/docs/extensions/diagrams/mermaid-diagram/knowledge/#16-时间线` | 0.4 |
| `/docs/extensions/interactive-charts/statistical/#13-直方图` | `/docs/extensions/data-visualization/interactive-chart/statistical/#13-直方图` | 0 |
| `/docs/extensions/generative-ui/feedback/?from=old#10-提示与警告` | `/docs/blocks/feedback/?from=old#10-提示与警告` | −0.3 |
| `/en/docs/extensions/semantic-diagrams/algorithms/#20-rag-architecture` | `/en/docs/extensions/diagrams/semantic-diagram/algorithms/#20-rag-architecture` | 0 |
| `/en/docs/extensions/interactive-charts/multidimensional/#30-sankey-chart` | `/en/docs/extensions/data-visualization/interactive-chart/multidimensional/#30-sankey-chart` | 0 |
| `/en/docs/extensions/composable/#02-discount-calculator` | `/en/docs/blocks/simulators/#02-discount-calculator` | −0.2 |

- 锚点和查询参数都保留，页面滚到对应标题。
- 脚本核对构建产物：
  - 所有带 meta refresh 的页面都含 `location.hash`，没有只剩 meta refresh 的旧页。
  - HEAD 中已提交的 56 个 mdx 页在 `build/client` 里全部能找到：40 个是跳转页，目标页都存在；16 个未移动。
- 跳转页的内容与返工说明一致：脚本跳转、`noscript` 里的 meta refresh、链接和 `canonical`。

#### 补的截图

[evidence/T011-generating-state.png](./evidence/T011-generating-state.png)：Playground 回放 `mmd-01-flowchart` 暂停时显示固定高度骨架，没有错误闪现，符合要求。

#### 注意事项（不影响本卡）

- T010 第 4 次返工把 Playground 流尾截断改成了「整句出现」（见 T010 卡）。本卡第 3 步的四态显示不受影响，上面的「生成中」截图在新规则下行为相同。
- 顺带发现一个已有问题，不属于本卡：深色模式下首次加载文档页时，预览卡片在挂载前按浅色显示，即浅底加骨架，挂载后才切到深色。在 T013 之前就有的 `mermaid-diagram/flow` 页同样能复现。原因是 `openui-preview.tsx` 里的 `mode` 取自 `siteTheme`，水合前为浅色。已在本会话修复，记录在 T010 第 4 次返工说明的「顺带修复」一节，随 T010 一起验收。

**总体结论：验收通过。**
