# Vizdown 可组合图文交互调研

## 结论

**推荐方案 A。保留现有阅读体验，用少量通用积木搭出需要互动的图文区块。** 正文仍然是普通文章。遇到需要一起变化的图、数字和滑块，把它们放进同一个可交互区块。先拿现有 41 号模拟器做原题和电商折扣两个样例，验证同一种滑块、仪表和曲线确实能换题复用。常见静态内容仍可用现有 KPI、趋势和时间轴卡片，已有演示继续打开。深挖后建议进一步缩小首批：普通环形图直接复用现有 Chart，只新验证曲线定位点、通用码表和多区块共用状态。 [深入复核](./composable-genui/follow-up.md)

眼下每新增一种交互题，通常要专门定义它的输入和展示。41 号模拟器尤其明显，用它接入电商数据时，界面仍显示「并发 Agent 数量」。ChatGPT 的原始展示同时用宿主标准图、可组合图形和普通布局，配置输入与预览可在同一个程序里共用状态。Vizdown 可以借鉴这样的组织方式，界面配色、排版和图形位置仍由前端决定。

**代价是先做一次通用接口和兼容验证。** 非常规图表仍走现有渲染路径。模型写一个新的组合卡，可能比点名一个现成模板多写几百个 token。本次逐例判断，167 个现有演示里，42 个可以用现成积木表达，110 个需要新增积木或接入已有渲染能力，15 个首版继续留在旧路径。这是纸面覆盖判断。模型能否稳定写对、用户是否更容易读，须由同题盲测确认。

请拍板三件事。

1. **架构与范围。** 是否批准先做 41 号和共享配置两个验证原型。建议把交互限定为帮助读懂内容的本地操作，例如调参数、切换视角、筛选和预览。
2. **迁移节奏。** 是否允许新旧格式并行，并以盲测和旧演示回放为扩围条件。建议保留所有既有入口，先换少量例子验证。
3. **验证经费。** 是否在原型就绪后单独批准盲测。建议首轮上限 **US$2**，覆盖主模型的三组配对实验。T009 花费 **US$0**。

备选 **方案 B** 将 41 种模板收成少数图表家族，模型更容易点选，迁移也较快。维护成本仍会随着新图形和新交互逐步回到模板里。**维持现状**的迁移成本最低，适用于演示库以固定题材复刻为主的目标。

## 1. ChatGPT DIL 的证据

[附录一](./composable-genui/dil.md)列出 41 个小写原语的 1,455 个静态调用，逐项记录属性与观测到的 children 用法。存档是一个渲染程序，含一个主体 Fragment、40 种演示、索引表和叙事段落。25 个显式状态键均在主体中声明。15 的名称和 16 的任务文本被 24 的配置预览读取，17、18、20、22 又与 24 共用另外几项状态。同一程序内的列表行、空态、总数和复制内容还可以从同一筛选排序结果派生。

DIL 主体的派生逻辑直接使用 JS 表达式和数组方法。宿主适配尾部另有 `useEffect`、`useRef`、`useCallback`、`useAppData` 读播放器状态和有条件挂载的 `runAction`。`runAction` 没有被这 40 个演示调用。样本明确区分本地审批模拟和宿主的复制、发起新一轮、打开 URL。状态的确切生命周期、DIL 的完整能力、模型在传输前实际生成的源文本、能否跨消息共享，均**未查到**。

存档全文件 99,894 字节、90,179 字符，约 **30,256 token**。只取主体入口的第 7–1520 行，剔除后附宿主包裹，约 **26,297 token**。这是以 `o200k_base` 对已保存的转换后文本测量，实际模型输出量未知。两套程序长度不能直接当作 ChatGPT 与 Vizdown 的计费差。 [T008 原稿](../tasks/evidence/T008-original-source.js) · [本地计量方法](#计量口径)

**T007 原页证据已补齐到渲染层。** 在 Chrome 中从工作区原对话按标题定位 41 张原图。01–11 每张都有宿主 widget，内含 `recharts-surface`。29 张图通过 DIL 的 SVG 图件绘制，40、41 还组合普通控件。22 用 DIL 布局容器构成百分比条。T008 源码则直接写出 6 处由底层标记组成的 SVG。T007 的模型原始表达、专用 widget 的参数及 Recharts 版本仍未查到。浏览器仅作只读取证，公开 runner 和模块也只以文本核查。 [原页计数、SVG 标记与公开 runner](./composable-genui/follow-up.md#1-t007-原答复用了三种绘制方式) · [T008 示意图](../tasks/evidence/T008-original-source.js#L1279) · [黄金基准 DOM](./chatgpt-ui-reference.md#1-技术实现观察)

## 2. 同类项目和研究

完整的版本、提交或访问日期、出处与研究条件见[附录二](./composable-genui/sources.md)。对本卡的具体取舍如下。

- **OpenUI** 已有注册表、位置参数、引用、状态、动作、函数与流式恢复入口。**json-render** 和 **A2UI** 也把生成能力放在可校验的注册目录内，模型可以组装应用已授权的部件。可借鉴按任务暴露目录、根节点与状态域的设计。 [OpenUI 文档](https://www.openui.com/docs/openui-lang) · [json-render 文档](https://json-render.dev/docs/) · [A2UI 消息](https://a2ui.org/concepts/messages/)
- **Vercel AI SDK** 用工具及其输入输出驱动宿主预定义组件。**OpenAI Apps SDK**、**MCP-UI / MCP Apps** 主要将服务提供的界面资源交给宿主，模型参与工具选择与参数生成。它们适合解释宿主动作如何接入，但其总体工作方式与 T008 存档的模型侧界面组合属于不同交付层。 [AI SDK Generative UI](https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces) · [Apps SDK 自定义 UX](https://developers.openai.com/plugins/build/chatgpt-ui) · [MCP Apps 扩展](https://github.com/modelcontextprotocol/ext-apps)
- **Vega-Lite、Observable Plot** 的数据、标记、通道能跨图形和业务复用。用 ECharts 做首版后端，复用 dataset/encode、绘图、图例、导出和无障碍经验，前面只暴露收敛过的字段名、标记与读法。复杂关系图沿用专用布局。 [Vega-Lite 编码](https://vega.github.io/vega-lite/docs/encoding.html) · [Observable Plot 标记](https://observablehq.github.io/plot/features/marks) · [ECharts Dataset](https://echarts.apache.org/handbook/en/concepts/dataset/)
- **LIDA、Data Formulator、nvBench、VisEval** 提供了生成、变换和评测的证据。公开论文显示图型选择、能否渲染和数据语义正确是不同门槛。模板图与组合图在同一模型、同一题库、同一提示条件下的直接准确率对比**未查到**。需要把选择正确、数据正确、交互正确和版面可读分别计分。 [LIDA 原文](https://aclanthology.org/2023.acl-demo.11/) · [Data Formulator 2 原文](https://arxiv.org/abs/2408.16119) · [VisEval 原文](https://arxiv.org/abs/2407.00981v2) · [Vega-Lite 生成研究原文](https://arxiv.org/abs/2401.11255v2)
- **Anthropic Agent Skills** 的核心正文和按需资源分层可用在这里。**OpenUI** 的 `library.prompt()` 从当前注册表生成签名后调用 `generatePrompt()`，适合将本次开放的组件子集生成成事实来源。全量目录每增加一种组件就会增加签名、说明、示例负担。按需加载也有代价，路由错了会缺少当前任务所需字段，因此需要明确的低置信度回退，并在评测中记录路由命中率。 [Agent Skills 规范](https://agentskills.io/specification) · [OpenUI 官方项目](https://github.com/thesysdev/openui)

## 3. Vizdown 现状与体积

`docsLibrary` 有 58 个已注册组件（OpenUI 51、文档站扩展 7）。生产编辑库另外以相同 51 个组件加 9 个 Vizdown 编辑原语。交互图表的 41 种类型是 `InteractiveChart` 的参数值，扩展注册表只有一个该组件。`ArchitectureDiagram` 已转为 `SemanticDiagram` 同一份布局场景，`MermaidDiagram` 用独立 DSL。UI Docs 还注册了 `CopyButton`、`DownloadButton`、`ClearOnChange`。 [扩展注册](../../examples/ui-docs/app/extensions/library.ts) · [生产编辑原语](../../packages/react/src/primitives/editorial.tsx)

| 测量对象 | Unicode 字符 | UTF-8 字节 | 估算 token |
| --- | ---: | ---: | ---: |
| `docsLibrary.prompt()` 默认强制整段 OpenUI | 28,276 | 28,657 | 7,742 |
| `docsLibrary.prompt({bindings:true,builtinFunctions:true,inlineMode:true,toolCalls:false})` | 32,458 | 32,913 | 8,806 |
| `JSON.stringify(docsLibrary.toJSONSchema())` | 53,091 | 53,096 | 13,420 |
| 同一 Schema，两个空格缩进 | 104,538 | 104,543 | 23,576 |
| `buildVizdownSystemPrompt()` 默认生产提示 | 6,099 | 6,124 | 1,549 |
| 当前 `vizdown-editorial/SKILL.md` 文件 | 5,413 | 5,737 | 1,599 |

把完整文档库 Prompt 和压缩 Schema 都塞进上下文会得到约 21,162 token（交互版 22,226），现无证据显示生产路径这样注入。正式生产提示已有编辑约束和一些 OpenUI 原语说明。对它能否取得节省，必须比较相同任务可见能力与用量。Schema 的长度主要用于衡量协议与复核成本。

[附录三](./composable-genui/inventory.md)逐组件列参数，逐图列分型专用数据字段及例子使用的选项，并逐个判定 **20 个原生示例、1 个架构图、30 个语义图、30 个 Mermaid 图、41 个图表、45 个 GenUI 程序（40 个演示加 5 个总览图件）**。对工作区实际 `OPENUI_PROGRAMS` 的默认程序用 `createParser(docsLibrary.toJSONSchema()).parse(code)` 静态解析，**167/167 报错数为 0**。后续再纳入 86 个显式中文版，**253/253 报错数为 0**。该结果只说明现有注册表接受这些程序。方案 A 首版的表格预测为 **42 能／110 需要新原语或适配／15 不能**。

### 计量口径

在仓库外临时入口，用现有 esbuild 0.25.12 读取实际工作区的 TS 模块，打包时 CSS 为空加载器，浏览器懒加载的 Mermaid、ECharts 不执行。用库对象实际调用 `prompt` 和 `toJSONSchema`，以 Python 字符串长度计字符、UTF-8 编码计字节。token 以在临时 venv 中安装的 `tiktoken 0.14.0` 对文本作 `o200k_base.encode_ordinary` 计数，无聊天封装、模型计费或服务端缓存。DIL 始终作为文本，未送入打包或解释器。OpenUI 及图表依赖版本以当前锁文件为准。 [锁文件](../../pnpm-lock.yaml) · [tiktoken 0.14.0](https://pypi.org/project/tiktoken/0.14.0/)

## 4. 方案对比

### 三个方案共用的底线

- **D3、D9、D10。** 正文继续由 Streamdown 渲染，`viz` 围栏交给 OpenUI。新原语用 `library.extend` 加入。OpenUI 完成解析、表达式求值与绑定，图形层只编译语义图件的参数。一次回复可有多个围栏，每个需要联动的区块有一个 `root`，各围栏各自持有状态。当前每块各挂一个 Renderer，暂缓跨块、跨轮持久化。首阶段由宿主选择一个回复用子库，无需让模型在围栏里传目录标识。
- **D4。** 模型可选数据字段、读图方式、单位、文本和语义状态。宿主设亮暗 token、固定配色角色和排版，组件调用沿用位置参数。`Plot({…})` 是一个位置参数，其中对象键是参数内部的合法字段，避免复杂位置参数和擅自扩语言。用目录限定语法和调用能力，前置限制数据量及嵌套枚举规模。原语对求值后属性执行实际 Zod 校验，检查未知字段、跨字段存在性、有限数值、范围和单位。拒绝 CSS、任意坐标、HtmlView、可执行 JS、任意函数、外部 Query/Mutation。语义图的颜色覆盖和 Mermaid 源内的样式、外链与配置指令从生成目录收敛，文档旧例保留在兼容路径。
- **D6。** 短问答通常不用卡片，长文每一大节至多一个主要图文区块。模型先说清数据和结论，每块一个阅读目标。首版可用默认限额验证体验，建议默认每围栏至多 4 个控件、单区域至多双列，移动端折成单列，每图至多叠加 3 层，最多 500 行内嵌数据。T008 联动配置作为特批测试用例验证长交互，由宿主按已知任务启用较高控件上限。动作仅限本地状态、明确用户点击后的本地复制／下载，以及宿主授权后确认发起的对话。真后台审批、保存与业务权限继续由宿主产品另行定义。
- **D5。** 根在首行、数据在后，使用 OpenUI 已有解析和边界恢复。首屏显示结构壳，缺关键数据的区块保持可读占位，控件等所需状态已初始化且数据有效后才启用。一手无头验证读到默认状态在提交后生效，图也应等待有效区间，避免先闪一个按零计算的读数。已确认的键和值保持稳定，后续补齐时只更新依赖节点。每块独立错误边界，坏图件尽量用已验证的语义数据生成列表或表格，其余已完成部分继续显示；整块不可解析时保留紧邻的 Markdown 摘要。现有 fallback 从字符串字面量提取文本，若没有可提取文本，部分分支可返回空。后续在正常关闭、断流和语言错误下补齐可见回退，并测试多个围栏与更新中操作。 [当前 Renderer 与回退](../../packages/react/src/VizdownStream.tsx) · [围栏解析](../../packages/spec/src/parser.ts)

### 方案 A：用可组合的图件配合现有编辑卡片

目标目录由已有原语、四个新入口和少量有界辅助能力构成。阶段一只落地曲线加定位点所需的 Plot 子集、通用 Meter 和配置预览。普通单图优先用现成 Chart，Progress 与 Diagram 等按后续题型需要排期。盘点表仍按完整方案 A 的初版目录测算，不代表阶段一实施量。底层继续使用已安装的 OpenUI 1.3.0 runtime。产品公开 Schema、签名、函数说明集中在 `spec`，`react` 提供宿主实现，`skills` 从 `spec` 生成。

| 名称 | 最小参数/职责 | 复用来源 |
| --- | --- | --- |
| `Col, Row, Grid, Card, Divider, Spacer` | children 与分区语义，组织阅读顺序；Grid 的列数和断点由前端决定 | OpenUI 布局，视觉相关参数由所选目录和前端约束 |
| `Title, Text, Caption, Badge, Icon, List, ListItem, Code, Table, Chart, Link, Popover, Carousel, Image` | 标题/文本/状态角色、列和行、图/说明、URL、展开区域 | OpenUI 已有，按阅读意图分层开放 |
| `Slider, Input, TextArea, Select, SegmentedControl, Checkbox, RadioGroup, DatePicker, Button, Pressable` | 已有 $变量绑定、标签、范围或选项，按钮接受已允许动作 | OpenUI 现有控件；禁默认隐式发送 |
| `Plot({title?,xLabel?,yLabel?,unit?,compact?,stack?,layers})` | layer 含 `mark,data,x?,y?,x2?,y2?,xType?,yType?,series?,theta?,size?,intensity?,axis?,unit?,variant?,role?`，字段指向数据列。基础标记 bar/line/area/point/rect/rule/arc。支持数值/类别/日期通道，有限堆叠与百分比堆叠，`arc` 可选 ring，双轴只在两项单位及映射都清楚时启用 | 复用 ECharts dataset/encode、范围和导出，区间／端点等复用现有编译分支；前端决定像素、半径和布局 |
| `Meter({label,value,min?,max,unit?,tone?})` | 单值码表；有意义的范围、文字读数，Grid 内可排多个 | 通用化现有 ArcGauge；几何与低值、缺值、无障碍规则统一 |
| `Progress(value,max?,label?,tone?)` | 连续或计数进度，`max` 默认 100，宿主截取显示区间，保留真实数字与说明 | 统一进度条视觉与 ARIA，可用两个受控 Box 展开近似 |
| `Diagram(spec)` | 受限联合入参。语义分支 `{layout,nodes,edges?,groups?,title?,caption?}`；Mermaid 分支 `{syntax:"mermaid",source,title?,caption?}`，允许图结构，生成路径启用 Mermaid strict，再校验没有样式覆盖、HTML 标签、链接或指令，并清理最终 SVG | 新宿主门面复用现有 SemanticDiagram／MermaidDiagram。架构层映射到现有 SceneGraph。旧文档当前 Mermaid 使用 loose，须与生成路径隔开 |
| `KpiGrid, TrendCard, TimelineCard, BreakdownCard, CompareCard, CausalFlow, ArchDiagram, SourcePill, MediaPair` | 已有短写全保留，优先开放最常用 KpiGrid 和 SourcePill。常见宏可展开成 Grid/Text、Plot、List、Diagram 等 | 现有编辑组件及黄金样式。ArcGauge、导出、布局算法仍是宿主实现 |
| `CopyButton, DownloadButton, ClearOnChange` | 本地文本复制／文件下载，或字段变化时清除确认旗标 | 现有 UI Docs 扩展，发布前将 Schema 纳入 spec 并删去模型可见的样式字段别名或将它们限制在预设 |

数据集使用行对象。第一阶段不加通用图表变换子语言，聚合、筛选、派生在声明式 OpenUI 语句写，不适用的复杂统计留在兼容路径。用现成的 `$state`、三元表达式、`@Each`、`@Filter`、`@Sort`、`@Count`、`@Round`、`@Set`、`@Reset`，及 Intelligent UI 库已经注册的 `@Range`、`@Clamp`、`@Format`。字符计数使用原生 `($task || "").length`。首批拟注册函数只剩 `@Json(value)`，经 `defineFunction` 注册为纯函数，宿主检查输入大小及结果，异常和超限时停止复制；`ClearOnChange` 仅限受控本地状态。有界表达式支持上限与相依性验证；跨数据流协同或未受限的自定义动作不应成为首发依赖。 [OpenUI 声明与注册](https://github.com/thesysdev/openui)

Skill 固定段目标 **1,100–1,600 token**（Markdown、位置参数、何时用卡片、状态与安全、两个短范例）。每次按任务目录加载 **250–450 token** 签名和 **1–2 个合计 300–650 token** 的已有范例，总输入目标 1,650–2,700。共维护 10–16 个初始范例，按阅读意图和数据形状检索，预计全库 **4k–8k token**，单次按需取用。每个范例同时写要求的输入形状、期望行为及反例，例如比例总和或无数据。宿主没有检索时，使用单一核心目录 + 一个相关静态范例，超出能力用编辑宏或 Markdown。对现有受限目录的三个探针实测约 1,182–2,022 token。上游生成器仍可能包含默认发送、任意尺寸等引导，因此需要从 spec 生成 Vizdown 的允许说明，并将运行时能力限制独立落地。 [提示词实测](./composable-genui/follow-up.md#4-按任务裁剪提示的实测成本)

### 方案 B：固定图表家族加共享状态

仍用 D10 围栏和同一套 OpenUI 布局、文字、控件。可组合部分负责页面和状态。图形内以任务相关的高级短写为主，适合已有题材和稳定样式。

| 名称 | 语义参数 | 复用与限制 |
| --- | --- | --- |
| `Trend(data, xKey, series, config?)` | rows、横轴键、系列键/单位、有限 `line/area/bar`、标题 | 现有 TrendCard／ECharts 时间序列编译 |
| `Distribution(data, measure, kind?, category?)` | 样本或统计摘要、数值字段、`histogram/box/density`、分组 | 现有 bins、五数、KDE；外部先校验输入形状 |
| `Composition(items, kind?, totalLabel?)` | 名称和数值项、`donut/stack/bullet` 所需字段、总量说明 | 复用现有环形、堆叠和子弹图；特殊选项按联合 Schema 逐种限制 |
| `Relationship(nodes, edges, layout?, caption?)` | 节点、边、语义布局、说明 | 复用 SemanticDiagram；保留 MermaidDiagram 的受限路径 |
| `ScenarioReadout(inputs, metrics, curve?, status?)` | 已绑定控件、指标标签／单位／值、已派生曲线、状态文案 | 复用 41 的双码表和读数模式，内部组合固定，动态计算交给 OpenUI。新行业能换语义值，布局可变性有限 |
| `KpiGrid, Progress, TimelineCard, SourcePill` | 指标摘要、进度、时间线、出处 | 编辑宏继续缩短高频写法；KPI 和进度可展开为通用布局和语义值 |

数据、状态、数组处理、复制和本地模拟按 A 的 OpenUI 能力实施。图表组重用自身组件的交互，接收同围栏的绑定值。单一宏的待定状态易做占位，坏宏按 D5 用它的已验证数据降级。D4 用入参联合约束每个家族的可用选项和单位，D6 用清楚的家族选择规则，超出家族的地方保留旧图或 Markdown。核心提示目标 **1.3k–1.8k token**；按家族命中再补 **0.3k–0.75k**，单次约 **1.6k–2.55k**；全范例库粗估 **4k–7k**。关口在家族边界：当用户想组合区间、双轴、多个读数或不同显示结构时，新的需求仍要通过调整宏或另添图家族来承接。

### 对照：维持现状

生产继续用 9 个编辑宏和现有 OpenUI 原语，文档站继续用 [当前注册及参数](./composable-genui/inventory.md#1-组件与字段)。模型侧仍可借助现有 Slider、Chart、条件与 $状态写本地计算。图表类型由 `InteractiveChart(chartType,data,options?)` 固定，布局图走 `SemanticDiagram(layout,nodes,edges?,groups?,options?)` 或 `MermaidDiagram(code,options?)`。T008 40 个文档例继续单独打开。正文、各围栏状态和回退都沿用上述现状，41 的公式、标签和尺标仍由特定前端分支给出。适合高复刻比例和较少新场景，维持 T007/T008 兼容成本最低。D4 继续由运营侧提示约束，文档扩展的显式主题、几何和 HtmlView 示例不能直接当成生产允许目录。D6 继续靠当前 Skill 的节制规则。生产提示约 1.55k，附文档的广谱交互 Prompt 则约 8.81k；现状没有为 167 例统一启用的检索，长尾请求要人工选预设。D3、D9、D10 及设计原文无须改动。可交付物仍是当前完整演示，新增题型通常另开图、卡或预设。

### 权威设计文档的待决文字

以下是待用户批准的调整建议。原文见 [D3–D10 与范围](../design.md#1-已确认的决定)。T009 不修改设计文件。

| 原文 | A 的建议 | B 的建议 |
| --- | --- | --- |
| D3「不从零写基础流式 Markdown 解析器，正文用 `streamdown`」；D9「卡片层基于 OpenUI」 | 保留。补记主题、验证、图件及宿主动作由 Vizdown 扩展，求值由 OpenUI 负责 | 保留。写明固定图家族也是 OpenUI 注册组件 |
| D4「模型只输出语义数据；颜色、间距、字体、栅格、SVG 坐标全部由前端锁定」 | 保留，增加数据字段编码、显式单位及语义标签属于数据描述 | 保留，家族入参只给语义数据和有限变体 |
| D5「流式渐进渲染，永不白屏；格式错误的块优雅降级为普通 Markdown 列表或表格」 | 保留，补记块级和图件级回退，以及有语义数据时可生成可读表格 | 保留，家族入口按同一约定回退 |
| D6「克制优先：正文讲故事，卡片只给趋势、KPI、时间轴、因果链、构成拆解、对比等高信息密度结构」 | 保留，追加少量对阅读有价值的筛选、模拟与比较，遵守卡片预算 | 同左，初期只发布已验证的家族 |
| D7「视觉基准是 ChatGPT 对话《日本泡沫破灭后运作方式》，v0.1 覆盖其中 8 种原语」 | 保留 v0.1 记录，后续另加 T007/T008 的行为基准 | 同左 |
| D10「正文是原生流式 Markdown；卡片写在 `viz`（兼容 `openui`）围栏里，内容是 OpenUI Lang 1.0；行内来源写 `[[cite:...]]`」 | 保留，补记同一围栏内共享状态，独立围栏隔离 | 同左 |
| 第 2 节做「编辑风格信息图原语的 Schema、解析和 React 组件，现有 9 个」 | 追加「阅读场景的局部模拟、探索、选择与回退，保留现有编辑组件兼容」 | 追加「受限图表家族、同一区块的控件和局部联动」 |
| 第 2 节不做「表单、后台类的通用 Generative UI 协议」 | **保持这条禁区**。如用户批准，旁注「本地阅读控件、带用户操作的本地文件及显式对话操作属于阅读辅助。后台工作流、权限修改、外部动作和任意表单协议不在范围」 | 同左，新增的是阅读卡家族，后台提供的业务 UI 可另走宿主机制 |

### 迁移与交付关口

| 阶段 | 方案 A 交付 | 方案 B 交付 |
| --- | --- | --- |
| 0. 建基线 | 锁定 167 ID、亮暗、移动端、已知数值与操作，作为兼容回放。保留 T007/T008 所有入口 | 同左 |
| 1. 小样 | 在 Studio 可选目录做 41 两题和联动配置，环形与 KPI 用原生 Chart 作控制题。复用图表编译、ArcGauge、导出和主题，收窄入参 | 先引入 ScenarioReadout、Trend、Composition，小样复用现有编译器和主题 |
| 2. 双路径 | 通过回放和盲测后开放 Plot/Diagram 的窄目录。语义等价的旧预设逐个迁移，保留原 ID、源码编辑入口、旧可渲染格式，差异收进兼容测试 | 发布 4–5 个最常用家族，把简单旧图映射到家族，保留专用图。例如分布、金融和关系图保留后端 |
| 3. 扩围 | 对 15 项兼容例逐个按实际使用而定。数据支持优先补共享语义规则，确认高收益后才抬 API；`HtmlView` 与任意坐标 SVG 两条保持文档历史演示 | 核对变体增长速度与通用化收益。家族不能安全表达时保持兼容路径，后续决定是否和 A 合并 |

## 5. 改写稿

[附录四](./composable-genui/examples.md)包含 41 原题、换成电商折扣、T008 15／16／24 同状态配置、环形图加数字卡四份手写程序。相同题材下，短写专件通常更省输出；换题案例先看当前协议能否表达相同语义，需新专件时不能用字节数掩盖缺失。两种方式用同一 tokenizer 计量，不等同于 API 账单。附录写明每个基线、限制与相应对比。环形图已补同源数据的原生 Chart 主对照，163 token 可表达该稿的数据与读数联动，拟议 Plot 为 194 token。

## 6. 评测方案

**样本。** 60 题，由现有例和独立数据构造。12 基础图读数/选择，12 组合图及单位陷阱，12 状态联动或本地模拟（至少 6 题换行业），8 图解／时间线，8 空值、零分母、越界、重复行和不完整数据，8 本来应使用 Markdown 或旧渲染路径的题。中文与英文各 30 题。每题固定数据、期望输出、允许格式和交互断言；测试题及实际数值不进入范例索引。对媒体、真实授权和模型调用用假数据与禁用宿主动作的夹具。

**对照。** 每题做 3 组，A0 当前专件目录，A1 同样的当前目录裁剪到相同提示预算，A2 推荐方案和按需范例。A0 对 A2 看当前交付方式整体差异，A1 对 A2 控制目录长度。每组相同系统约束、最大 token、温度、模型标识、重跑次数；预算核算保留供应商的实际计数。每题每组 2 次，换顺序并发起独立会话，共 **360 次**。主模型选 `deepseek-flash`，峰时上限按官方价，显式关闭 thinking。运行时记录 API 返回的模型与用量，同样设置二次运行可重现；是否用第二模型留作可选复核。方案开发者不参与首次评分，评审只看主机输出及无方案标签的截图。 [DeepSeek 模型与价格](https://api-docs.deepseek.com/quick_start/pricing/) · [thinking 模式](https://api-docs.deepseek.com/guides/thinking_mode/)

**评分与判定。** 用解析、Schema、实际渲染、点击回放四步统计。分别记录格式错误率、字段和数值正确率、交互成功率、开/关/断流的可读率、视觉克制、可表达题数以及拒绝能力外题目的正确率。核验同一滑动后两码表/定位点同步、连改再改回、重置、复制转义、不同围栏同名状态隔离、未知标记与缺字段兜底。记录首个有效区块延迟、输出／输入 token 的中位数和 95 分位、每道成功题成本。人工双盲查验阅读收益和卡片滥用，分歧保留原评分后复议。用同题配对差值和按问题聚类的区间估计，另外按题型报告。候选首发门槛是支持题的完全成功率不低于现有方案 5 个百分点，跨领域题至少多成功 3 个，D5 固定断流／坏块夹具中空白数为 0，并且同等支持范围内，每道成功题的中位 token 成本增幅不超过 10%；边界模糊时复核，先不迁移旧入口。门槛为本卡建议。

**预算。** 2026-12-09 官方峰时未命中报价为 `deepseek-flash` 输入 **US$0.30/M**、输出 **US$1.20/M token**。保守按每次输入 11,000（含较长的基线提示词和用户数据）、输出上限 1,600 估算，360 次最多 **3.96M 输入 × US$0.30/M + 0.576M 输出 × US$1.20/M = US$1.8792**。首轮建议申请 **US$2**，最多再留 20 次同上限的技术重试预算，计算金额为 US$1.9836。正式运行前按实际价、输入长度和供应商用量比对，一旦预计超限停止。第二模型和人工复核时间另算，本卡未排期、未调用。 [官方报价与访问条件](./composable-genui/sources.md)
