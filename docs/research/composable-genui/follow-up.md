# T009 深入复核

2026-12-09。Chrome 原页只读取证，另用工作区已经锁定的 OpenUI 运行时做无头检查。以下分别记录可见渲染、源语法推断和待验证事项。模型调用为 0。

## 1. T007 原答复用了三种绘制方式

从 Chrome 的 ChatGPT 工作区历史打开《生成渲染能力全景测试》，找到《ChatGPT 数据可视化图表全景展示》和紧随的《ChatGPT 结构化卡片与交互组件全景展示》。用前一个标题定位 `[data-dil-response]` 根，只遍历这个根中 01–41 的编号标题及对应区段，排除后面的库推荐和索引。此次只读原页，未发送消息、改变控件值或读取私有请求内容。仓库只登记对话与回复标题，在原工作区可按标题复核。 [T007 复刻复查](../../tasks/T007-interactive-charts-suite.md#L222) · [对应 T008 原稿说明](../../tasks/T008-generative-ui-showcase.md#L12)

| 原稿编号 | 原页主文档证据 | 确认范围 |
| --- | --- | --- |
| 01–11，共 11 张 | 每个区段有一个 `[data-client-defined-widget]`，内含一个 `svg.recharts-surface`。例如 01 主图带 `role="application"` | 宿主专用图表部件，渲染标记指向 Recharts。Recharts 版本、widget 参数及模型调用原文未查到 |
| 12–21、23–39，共 27 张 | 各区段至少有一个 `data-d-component="svg"` 的 `img`，`src` 是内嵌 SVG 数据。例 13 有 10 个矩形、5 条线，图 20 用 5 个圆，图 33 有 4 条折线和 30 条辅助线 | 最终画面由底层图形标记组成。模型是否直接生成这些标记，或有中间编译，仍未知 |
| 22，共 1 张 | 没有宿主 widget、SVG 或 Canvas。对应区段有 23 个 DIL box、8 个 row、7 个 caption、12 个 text，部分容器有宽度或 flex 样式 | 百分比堆叠条由布局容器实现 |
| 40–41，共 2 张 | 40 有两个 DIL 分段控件和一个 SVG。41 有一个 DIL Slider，辅助树暴露范围 1–32。41 的三份 SVG 分别为两个 `0 0 150 106` 和一个 `0 0 340 125`，合计 5 条 path、5 条 line、1 个 circle、13 个 text | 控件和 SVG 图件同在一个答复根。DOM 不提供原始状态声明、共享方式或计算公式 |

29 个 SVG 图表区段合计 49 份带标签的 SVG 数据图件，包含热力图与日历的色阶图例。整个回复根有 72 个直接可选的 `svg` 元素，包括宿主图和图标；它们与 SVG 数据图片是两个口径。41 个区段均未找到 Canvas。页面还带一个 0×0 的 DIL v15 runner iframe。 [Recharts 官方图件文档，访问于 2026-12-09](https://recharts.github.io/en-US/api/ComposedChart/)

T008 存档直接给出 `svg` 等表达线索。T007 的新证据证明实际绘制并行使用宿主图件、组合图形和布局容器。Vizdown 可以保留好用的通用图件，再为共享状态及图形缺口提供少量语义扩展。图形几何继续留给 ECharts 或前端，符合 D4。

### 公开 runner 交叉核查

不携带账户信息，用 HTTPS GET 取得公开 runner HTML 与其标注的模块。均只读文本、保存在仓库外，未执行。HTML 为 HTTP 200、13,412 字节，SHA-256 `57a35ff45042cf57b37abad77bf1b829a52931c565ff98ca15a0a79ad8caf808`。模块为 HTTP 200、182,396 字节，SHA-256 `b672dc05122f0cbf9cd837e867e58489261a6cea10448dffdc4dde7dfd3e7ad9`。入口标注评估检查点，模块可见状态、应用数据和消息处理相关标识；其中未找到可确认 T007 专用图部件注册或调用的文本证据。 [v15 runner，2026-12-09](https://cdn.platform.openai.com/deployments/dil/v15/runner.html) · [该次返回的模块，2026-12-09](https://cdn.platform.openai.com/assets/dil/runner-3wmhFci-.js)

## 2. OpenUI 锁定版本的实际约束

使用 `lang-core`／`react-lang` 1.3.0，`intelligent-ui-library` 0.0.5。本地从实际 docsLibrary 导出 Schema，用 `createParser` 检查，加上公开 `@openuidev/lang-core/runtime` 的 `createRendererRuntime` 按 render → commit → render 比较逻辑树和状态。按钮及控件的用户界面行为另外核对锁定发布源码。 [锁文件](../../../pnpm-lock.yaml) · [OpenUI parser 固定源码](https://github.com/thesysdev/openui/blob/fa0fc4132318cb869f4bca0d3193188f71f60fd4/packages/lang-core/src/parser/parser.ts) · [React Renderer 固定源码](https://github.com/thesysdev/openui/blob/fa0fc4132318cb869f4bca0d3193188f71f60fd4/packages/react-lang/src/Renderer.tsx) · [0.0.5 的 Slider 源码](https://github.com/thesysdev/openui/blob/a63b78767b10fbab09835ff0c040ce4b512ecf3d/packages/libraries/intelligent-ui/src/lib/Slider/index.tsx)

| 场景 | 实测结果及发布源码 | 原型需要做什么 |
| --- | --- | --- |
| 根先到，数据及状态在后 | 根引用未解析时得到空 Col，无报错。已经出现的标签读到 `n=` 和 `rows=0`，补齐后才变为 8 和 2 行 | 区分待加载、真正的 0 和明确空数组。静态解析无错不能当作数据就绪 |
| 同变量被多个节点读取 | 同一 Renderer 执行本地 `@Set` 后两个读数从 8／16 同步变为 16／32。另一个 Renderer 的同名状态仍为 8／16 | 共用状态放进同一个围栏。现有 Renderer 可以接收初始状态和发变更回调，未提供共享 Store 的接口 |
| 开着流时调用动作 | 直接调用无头动作回调，`@Set` 仍可写值。发布版 Button、IconButton、Pressable 会在组件层禁用；Slider 及部分绑定控件没有统一的组件层禁用检查 | 规定启用时点，在自定义点击、输入和动作出口执行同一检查。尤其验证开流、断流和最后一个围栏被关闭的时点 |
| 未知子组件和好兄弟共存 | Parser 报 `unknown-component`，仍保留可读的兄弟节点，错误回调在流结束后送出。Vizdown 现有已关闭围栏分支可能因此整体切换为抽取文本 | 有可读树就先保留，并在图件边界降级；整体缺失或关键数据坏掉再回退整块 |
| 围栏或属性被截断 | 未闭围栏使现有 splitter 留下 `closed=false`。OpenUI 对未完整字符串可自动补齐并给出节点，`meta.incomplete=true` 但无错误。现有整块失败回退要求 `block.closed` | 对正常结束、用户停止、断线分别收口。结束异常时检查不完整标记和数据，禁用动作并保留摘要 |
| 空内容或未知数字组件 | 对空块和仅含未知数字组件的内容，`extractVizFallbackMarkdown` 得空字符串。先前 Markdown 还能读，区块没有可见的语义替代文本 | 有验证过的行就生成表格，否则至少保留可见短摘要。抽取引号文字只作最后一级 |
| 根类型或未挂载声明 | 库根配置为 Col 仍接受显式 `root = Text(...)`。不合法的杂行可被跳过，未挂根的 `Query(...)` 仍出现在解析的查询列表里 | 约束根、动作、查询及外部组件。阅读模式不给 toolProvider，不把根名称或 Prompt 选项当限制 |
| OpenUI 解析、求值与 Zod | 临时内存定义一个测量用 Meter schema。越界、额外键、静态负数、绑定负数、绑定字符串，共 5 项，OpenUI 解析与求值均无错误。对同一批求值后属性调用 Zod `safeParse`，全部被拒绝 | 运行态原语接收属性后用 `spec` 的 Zod 真正校验，再校验字段、单位、区间、重复值等跨属性语义 |
| 函数与状态默认 | `$n = @Clamp(7, 0, 4)` 得 null，不报告错误。常量声明 `$x = 7`，普通派生声明 `n = @Clamp($x, 0, 4)` 得 4。完整上游库注册 `@Random/@Pick/@Shuffle/@Now/@Today` | 状态用常量默认，派生值另写声明。确定性函数白名单与可复用图件分开，确需日期由宿主给基准。嵌套枚举可在图件校验前耗资源，限制输入节点、数据和枚举范围应在求值前开始 |
| 现有文档预设 | 167 个默认程序和 86 个显式中文版本，共 253 份源码，静态解析全为 0 错误 | 保持本结果作为兼容基线，语义、图件渲染和 D5 另做测试 |

`dataSources` 可直接从 OpenUI 原始 ParseResult 显示状态、引用与组件依赖，用于诊断。组件 ID 是解析内的位置编号，不能作为持久键。公开的 `components.remove` 支持移除组件，`functions` 扩展只提供 `add`。若要从真实运行库删随机、时钟及不允许的控件，宜用 `createLibrary` 组装已有公开定义，并在宿主验证实际解析和求值路径。首版由宿主按回复意图固定一个子库。现有 D10 围栏开头没有逐块子库 ID，暂不新增协议。 [OpenUI 固定提交](https://github.com/thesysdev/openui/tree/fa0fc4132318cb869f4bca0d3193188f71f60fd4) · [当前 Vizdown 围栏解析](../../../packages/spec/src/parser.ts) · [当前区块渲染与回退](../../../packages/react/src/VizdownStream.tsx)

## 3. 能先省掉的实现

**普通环形图用原生 Chart。** `Chart("donut", cost, "department", ["amount"])` 已能和 KPI 引用同一数据，使用相同输入的基线为 163 token，拟议 Plot 为 194。原生 Chart 支持柱、线、面积、饼、环、散点以及有限堆叠；饼环只取第一个数值列，其余几类可能把缺失或非数值折到 0，不能代替更严格的语义校验，也缺少任意叠加、独立通道和曲线加定位点。 [修正后的同数据基线](./examples.md#token-核对) · [0.0.5 的 Chart 源码](https://github.com/thesysdev/openui/blob/a63b78767b10fbab09835ff0c040ce4b512ecf3d/packages/libraries/intelligent-ui/src/lib/Chart/index.tsx)

**字符计数用现成表达式。** `($task || "").length` 可保留原稿 UTF-16 口径。对 `你好a😃` 得 5，对空值或尚未声明的变量得 0。预览 JSON 仍值得使用一个受限的注册序列化函数，复用同一结果给预览和复制。

**新增图件先验证曲线加定位点。** 并发与折扣先使用相同的宿主入口，以 ECharts line + scatter 组合一张图，Meter 复用现有 ArcGauge。普通图和专用图可共享行数据和字段编码，宿主内部仍可按需求复用现有图件或固定系列。区间与复杂几何考虑注册过的 ECharts custom series。初次验证范围先覆盖折线、定位点、单位、空值、键盘和表格回退，其余标记延后按证据开放。 [ECharts dataset，2026-12-09](https://echarts.apache.org/handbook/en/concepts/dataset/) · [ECharts 6 自定义系列，2026-12-09](https://echarts.apache.org/handbook/en/how-to/custom-series/) · [ECharts 无障碍指南，2026-12-09](https://echarts.apache.org/handbook/en/best-practices/aria/)

## 4. 按任务裁剪提示的实测成本

从工作区实际 `docsLibrary.toSpec()` 选取现有组件及已注册函数，用 OpenUI `generatePrompt()` 生成。每组加一份短范例、两条共同规则和 D10 提示，关闭工具及核心内置函数目录教学。编码沿用 `o200k_base`。这次保留了上游自己的参数说明和默认动作段落。

| 提示样例 | 选中的现有组件 | 字符 | 估算 token |
| --- | ---: | ---: | ---: |
| 静态阅读、表格、简单图 | 10 | 4,873 | 1,182 |
| 图表加本地模拟 | 11 | 7,783 | 1,958 |
| 局部配置与预览 | 17 | 8,161 | 2,022 |
| 完整文档交互模式 | 58 | 32,458 | 8,806 |
| 当前生产 `buildVizdownSystemPrompt()` | 9 个编辑原语加基础交互说明 | 6,099 | 1,549 |

裁剪后相较文档全量显著降低，模拟和配置仍比当前生产提示多 409、473 token。两项新图件及严格参数说明尚未计入。生成器见到普通 Button 时，即使 `toolCalls:false` 仍会教默认发送标签、`@ToAssistant`、`@OpenUrl`，一些原语仍公开尺寸参数描述。默认 `inlineMode` 会提到 `openui-lang` 围栏，与当前 D10 不同。应从 `spec` 导出当前允许的签名，给模型单独生成 D10 简明说明和少量范例。运行时真正检查组件、动作和求值后数据。 [锁定 Prompt 规范](https://github.com/thesysdev/openui/blob/fa0fc4132318cb869f4bca0d3193188f71f60fd4/spec/prompt.md) · [Prompt 生成器固定源码](https://github.com/thesysdev/openui/blob/fa0fc4132318cb869f4bca0d3193188f71f60fd4/packages/lang-core/src/parser/prompt.ts)

## 5. 下一阶段的验收门槛

1. **先验证两项真实缺口。** 首批用同一图件加码表覆盖并发和电商，另做一个围栏覆盖三个局部配置区块。两组用例分别验证组合图和共享状态。普通环形图保留为已有能力的控制样本。
2. **把上面边界加入原型回放。** 逐帧区分状态未到齐和真实零；回放异常断流、未知兄弟、坏单位、越界值、较多数据和隐式发送；检查控件门控、同名状态隔离、修改再改回后确认仍清除，信息在明暗、窄屏和键盘交互下仍可读。
3. **比较等价基线再放行。** 环形图用原生 Chart+同源 KPI；电商基线单独标出缺少的码表与定位点。分开报告语义成功比例、覆盖题数、首个成功解的 token 和计入失败重试的 token。旧预设逐一验功能和深链接，通过后再迁移。
