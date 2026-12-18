# T009 附录 · 同类项目与研究的一手资料

官网和在线规格统一于 **2026-12-09** 查阅。下文注明可核对的版本、提交或论文版本。资料均通过公开网页、公开规格和项目在本地锁定的依赖查阅。

## 生成式 UI 的六种接口

| 项目与版本 | 模型实际生成什么 | 数据、交互与渲染 | 对 Vizdown 的启发 |
| --- | --- | --- | --- |
| **Thesys OpenUI Lang 1.0**。Vizdown 锁定 `lang-core` / `react-lang` 1.3.0 和 `intelligent-ui-library` 0.0.5。 | 由宿主组件库约束的逐行声明。组件参数按位置填写。用标识符给语句命名并在其他语句中引用。根节点挂载一个组件树。 | 解析随输出推进，React Renderer 将节点映射到注册组件。读取同一 `$variable` 的组件随其更新。表达式、内置函数和宿主注册的纯函数计算派生值。动作走宿主允许的接口。不同生态的组件库有自己的绑定能力。 | 已有运行时可以承接组合、程序内状态和部分派生数据。让 `spec` 管住模型看到的组件及参数，并在锁定版本验证每个原语的实签名和绑定行为。 [语言官方文档](https://www.openui.com/docs/openui-lang) · [React 1.3 API](https://www.openui.com/docs/api-reference/react-lang) · [锁文件](../../../pnpm-lock.yaml) |
| **Vercel json-render v0.24.0**，发布提交 `35cd3fc`。 | 用经过类型定义的目录生成 JSON Spec。节点字典由根 ID 与子 ID 连接。SpecStream 可以逐行生成 RFC 6902 JSON Patch，逐步建起 Spec。 | 目录定义组件、参数、槽、动作等，宿主注册实现。数据绑定提供状态读写，计算值和可见性有显式表达方式。JSON、补丁路径、组件注册和渲染行为可以分别验证。 | JSONL 证明 JSON 也能增量；它付出的成本是补丁路径和重复键。在现有 OpenUI 协议内可吸收目录约束和增量验证的做法。 [发布记录](https://github.com/vercel-labs/json-render/releases/tag/v0.24.0) · [目录](https://json-render.dev/docs/catalog) · [流式](https://json-render.dev/docs/streaming) · [数据绑定](https://json-render.dev/docs/data-binding) |
| **Google A2UI v1.0**，并对照 v0.9.1。 | 传输层为带 `surfaceId` 的 JSON 消息。组件以 ID 和引用组织，数据以独立 JSON 模型表达。生成端可输出 wire 消息，也可生成另一个紧凑表示并由编译器生成消息。 | `createSurface` 初始化界面，`updateComponents` 和 `updateDataModel` 分别更新组件与数据，组件通过 JSON Pointer `@path` 和 `@call` 绑定。每个 surface 有自己的数据。渲染端使用目录里的本地组件实现。 | 学习状态边界、语义数据和渲染结构分离，也可将精简的模型词表与更宽的兼容层分开。A2UI 的跨平台 wire 与远程事件超出本轮用途。 [消息](https://a2ui.org/concepts/messages/) · [数据模型](https://a2ui.org/concepts/data-flow/) · [目录](https://a2ui.org/concepts/catalogs/) · [生成格式](https://a2ui.org/concepts/inference-formats/) |
| **Vercel AI SDK Generative User Interfaces**，官网访问日 2026-12-09。 | 官方教程让模型选择宿主声明的 tool，并提交符合输入 Schema 的参数。React 端用 `message.parts` 中具体的 tool part 类型挑选预写视图。 | 工具执行后返回数据，UI 可按输入中、等结果、已有结果或错误等阶段显示。组件树和按钮行为由开发者写入宿主。 | 常见、边界清晰的跨系统操作适合作为工具入口。把全部图文变成工具选择会回到按类型注册模板的维护方式。 [官方生成式 UI 教程](https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces) |
| **OpenAI Apps SDK（当前官方页面归为 ChatGPT Plugins）**，官网访问日 2026-12-09。 | 公开文档的默认集成路径是模型选择 MCP 工具、填参数，再由服务返回文本和 `structuredContent` 等工具结果。开发者用 `_meta.ui.resourceUri` 把工具关联到已注册 UI 资源。 | ChatGPT 在 iframe 里运行资源，通过 MCP Apps 的 `ui/*` JSON-RPC 桥接获取数据、调用工具或传递模型可见上下文。公开资料描述的是第三方应用接口，内置 DIL 与该接口之间的实现关系未查到。 | 可以借数据与渲染资源分离的做法。原生对话动态排版的证据来自 T008 本地原稿。 [Apps SDK 发布](https://openai.com/index/introducing-apps-in-chatgpt/) · [MCP 服务](https://developers.openai.com/plugins/build/mcp-server) · [ChatGPT UI](https://developers.openai.com/plugins/build/chatgpt-ui) |
| **MCP-UI**，公开客户端发布 `7.1.1`（`33de6b6`），并参考 **MCP Apps** 2026-01-26 版扩展规范。 | MCP-UI 最初示范由工具交付交互 HTML。目前官方实践让工具声明 UI 资源，宿主请求该资源。官方 API 示例中的 HTML 由应用提供，模型可用工具和结果参与交互。 | 服务端 `createUIResource` 构造资源。宿主按 `_meta.ui.resourceUri` 获取并渲染，MCP Apps 允许 iframe 与宿主经定义的桥接方法通信。 | MCP-UI 是 UI 交付与宿主互操作层。若以后需要把 Vizdown 封装成可在外部宿主显示的应用，可把它放在渲染结果外层。 [MCP-UI 官方说明](https://mcpui.dev/guide/introduction) · [发布记录](https://github.com/MCP-UI-Org/mcp-ui/releases/tag/client%2Fv7.1.1) · [MCP Apps 扩展规范](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) |

## 图形语法怎么节省组件

| 项目与版本 | 可复用机制 | 对 Vizdown 的取舍 |
| --- | --- | --- |
| **Vega-Lite v6 Schema** | 一份表格数据 `data` 可以由 `mark` 选择点、线、柱或扇形等标记。用 `encoding` 把字段映射到位置、系列或角度等通道。运行时生成尺度、轴、图例，`layer` 组合视图，参数和选择可驱动过滤与条件编码。 | 学统一的字段和通道、有限的叠加、由渲染器自动布局。通用完整规格开放了尺寸、颜色、任意配置及多种额外能力。Vizdown 仅需选语义子集，并沿用 D4 的前端视觉约束。 [规格](https://vega.github.io/vega-lite/docs/spec.html) · [编码](https://vega.github.io/vega-lite/docs/encoding.html) · [图层](https://vega.github.io/vega-lite/docs/layer.html) · [交互参数](https://vega.github.io/vega-lite/docs/parameter.html) |
| **Observable Plot 0.6.19** | `plot` 接受一个或多个标记，标记绑定数据，字段经尺度转成通道。分组、分箱、筛选等 transform 可在同一数据上生成其他标记输入。示例用中位数分组结果和原始观测绘制两层。 | 常见复合图可由标记、数据、变换拼出。学习它的组合概念与默认值，模型仍只写 OpenUI 受控规格。Plot API 中的 JavaScript 回调留在宿主实现层。 [标记](https://observablehq.github.io/plot/features/marks) · [变换](https://observablehq.github.io/plot/features/transforms) |
| **Apache ECharts `dataset/encode`**；手册注明 `dataset` 自 ECharts 4 起，Vizdown 锁定 ECharts 6.1.0。 | `dataset` 保存原始数据和维度，多条 `series` 可以复用；`encode` 用列名或索引指定 `x/y`、`itemName/value` 等。柱线叠加共享分类轴并分别映射数值。图、树等结构可继续沿用自己的输入。 | Vizdown 现有 ECharts 可继续画图。一层薄适配将模型给出的受控标记和字段映射转成 `dataset`、`encode` 及经过审核的系列模板，图例颜色、交互、双轴和空值校验在前端收口。 [ECharts 手册](https://echarts.apache.org/handbook/en/concepts/dataset/) · [锁文件](../../../pnpm-lock.yaml) |

用同一张包含「月份、访问量、转化率」的表，柱和线可共享月份维度，分别取两个数值字段。扇区图将字段映射到类别和数量。条形图与环形图共用数据语义，具体几何、轴和配色由前端处理。码表、Sankey 或地图的结构与统计图常用通道有实质差异，是否保留专用前端绘制应由当前需求和迁移成本决定。

## LLM 生成图表的证据

| 一手来源 | 方法和实际结果 | 对本卡的适用边界 |
| --- | --- | --- |
| **LIDA**，Dibia，ACL 2023，§3–4。 | 分开做数据摘要、目标生成、规格生成与筛选。生成器在给定脚手架中补图表代码，可针对多种库输出。论文把编译失败率 VER 与模型自评的 SEVQ 分开。 | 支持把理解数据与生成规格拆开，也支持独立记录可运行与画得好。其执行生成代码、重采样与自评及模型成本属于另一种工作流。 [ACL 正文](https://aclanthology.org/2023.acl-demo.11.pdf) |
| **Data Formulator 2**，CHI 2025，arXiv:2408.16119v2，§3–5。 | 人选图类与字段通道，系统先从 Vega-Lite 模板造骨架，模型主要负责生成变换代码得到所需数据，然后装回骨架。高级类型可展开更多通道。8 名参与者的用户研究考察迭代分析流程。 | 说明模板与图形语法可以共存，不能用其用户研究推断模型选模板比写语法准确。Vizdown 可借用分离数据变换与绘图的思路，将变换限制为经注册的纯函数。 [论文原文](https://arxiv.org/html/2408.16119v2) · [出版信息](https://www.microsoft.com/en-us/research/publication/data-formulator-2-iteratively-creating-rich-visualizations-with-ai/) |
| **nvBench**，Luo 等，SIGMOD 2021。 | 从 NL2SQL 的 Spider 合成 25,750 个自然语言—图表对，涵盖 105 个领域与 7 个常见图表类型。可区分显式指定图类、隐式表达意图等问题。 | 适合借鉴领域换题和数据真值，覆盖有限，二维静态题无法验证共享状态、交互动作和 Markdown 流式降级。 [论文原文](https://dbgroup.cs.tsinghua.edu.cn/ligl/papers/sigmod21-nvbench.pdf) · [出版记录](https://doi.org/10.1145/3448016.3457261) |
| **VisEval**，Chen 等，IEEE VIS 2024，arXiv:2407.00981v2，§2–4。 | 2,524 道题覆盖 146 个数据库，单独评估可渲染、符合问题要求、可读三维度。图类、数值和排序可与标注校验。若用户没要求具体通道，符合意图的轴交换或其他等价编码可以成立。典型错误包括数据变换、可视编码和排序错误。视觉可读性另看重叠、尺度、标签等，论文记录了自动判定的局限。 | 对盲测应分别检查「解析成功」「数据与交互语义正确」「阅读质量」。等效呈现给同样的正确分，程序字符串相同与否不作为判定依据。 [论文原文](https://arxiv.org/html/2407.00981v2) · [真值数据格式](https://github.com/microsoft/VisEval/blob/main/docs/data.md) |
| **Visualization Generation with Large Language Models: An Evaluation**，Wang 等，arXiv:2401.11255v2（2025-12-11），§3–4。 | 在 nvBench 上固定 Vega-Lite，比较六类图、六个小参数模型、八种提示策略。识别图类准确率约 95%–97%。表 I 中，few-shot 对照 zero-shot 可渲染率 46.41% 对 12.86%，按 SVG 数据属性比对真值的合规率 25.83% 对 6.23%。 | 选对图类和正确画出数据是两个指标。同一语法下样例可显著改变结果，此 few-shot 用精心挑选的固定样例，按需检索策略和模板方案需要另外实测。 [原文与表 I](https://arxiv.org/html/2401.11255v2#S4) |
| **Where LLMs Fail with Visualization DSLs**，Han、McNutt、Isaacs，arXiv:2610.01873v2（2026-10-25），§3–4，预印本。 | 用 41 个任务探测 10 种 JSON 风格 DSL 的零样例生成。归纳四类错误：字段放错编码位置、布局算错、漏掉渲染器默认约定、采用语义错误的替代画法。例子包括以字母顺序绘制周一到周日、用不支持极坐标的标记去拼雷达图。 | 稳定的编码字段、明确的顺序默认、前端布局和对无支持场景的回退应进入方案及测试。作者将成功/失败统计用于定性错误分析，并明确指出统计不可用于公平排名。 [论文原文](https://arxiv.org/html/2610.01873v2) |

**准确率结论。** 未查到以同一模型、同一题集、同等提示预算直接比较「每种图专用字段模板」和「锁定布局的少量标记及统一编码」的可迁移准确率。受约束模板可以消除部分字段选择和默认值失误，开放组合可以表达试题中没有专用模板的意图，两者都可能在数据聚合、排序、单位和字段绑定上出错。盲测应分别纳入既有类型任务、组合迁移任务和应降级的负例，再记录「表达得了多少」以及「可表达任务里实际写对多少」。

## Skill 与提示词的组织

- **Anthropic Agent Skills** 把内容按加载阶段分开。启动时只有名称和描述，匹配后读取 `SKILL.md`，详细参考和范例再按需读取。公开规范给出元数据约 100 token、正文少于 5,000 token 的建议，并建议主文件少于 500 行，细节放在独立的 `references/` 文件。此机制依赖宿主提供文件读取能力。 [Claude 官方文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) · [Agent Skills 规范](https://agentskills.io/specification)
- **OpenUI prompt 生成** 可从 `createLibrary` 的组件、函数、动作及 Schema 导出机器可读的 `LibrarySpec`、JSON Schema 和模型指南。当前公开规范把 `generateSystemPrompt({ library, promptOptions })` 定为推荐入口，扁平 `generatePrompt` 标为旧入口，仍可使用 `library.prompt()`。`inlineMode`、`bindings`、`builtinFunctions`、范例等选项改变实际提示体积。参数签名是位置语法，已有参数应保持顺序。 [OpenUI 提示词文档](https://www.openui.com/docs/openui-lang/system-prompts) · [Prompt/LibrarySpec 规范](https://github.com/thesysdev/openui/blob/main/spec/prompt.md) · [核心 API 源码说明](https://github.com/thesysdev/openui/tree/main/packages/lang-core)
- **完整目录常驻**可以让纯 API 端一次看到所有已允许能力。目录每增加一个组件或变体，签名、字段类型、可选约束和示例都可能推高输入体积，实际增量按生成结果测量。广词表也可能增加近义部件的挑选难度。完整 Schema 可留给验证工具，提示词可只用与当前能力匹配的子目录。 [OpenUI 提示词文档](https://www.openui.com/docs/openui-lang/system-prompts) · [json-render 目录](https://json-render.dev/docs/catalog)
- **核心语法加少量范例**由 `spec` 一处生成核心签名和语法。常驻说明应覆盖 Markdown 与 `viz` 混排、数据、标记与通道、共享状态、卡片适用场景、出错回退。按「结构类型、联动操作、数据形状」给样例建索引。支持文件工具的 Agent 按需读取，无工具的通用 API 由宿主以公开规则预选少量样例，或使用精简常驻样例。分别记录常驻提示、检索附加提示、失败重试与最终输出的成本。 [Agent Skills 规范](https://agentskills.io/specification) · [Wang 等 §4](https://arxiv.org/html/2401.11255v2#S4)

## DeepSeek 评测报价依据

| API 模型 | 官方标示模型版本 | 峰时输入（缓存未命中） | 峰时输出 |
| --- | --- | ---: | ---: |
| `deepseek-flash` | DeepSeek-V4.1-Flash-1017 | US$0.30 / 百万 token | US$1.20 / 百万 token |
| `deepseek-v4-pro` | DeepSeek-V4-Pro-0813 | US$1.32 / 百万 token | US$3.96 / 百万 token |

两档非峰时价格均为峰时的一半。以峰时、缓存未命中估算上限可省去时段与缓存假设。两种模型默认开启 thinking，实验应记录相同设置及实际 API usage，必要时显式关闭。报价依据查阅于 2026-12-09，执行前按官方当期价格重算。本次研究未调用模型 API。 [官方定价](https://api-docs.deepseek.com/quick_start/pricing/) · [thinking 参数](https://api-docs.deepseek.com/guides/thinking_mode/)
