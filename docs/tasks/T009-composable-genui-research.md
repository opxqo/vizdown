# T009 — 弄清「整体可组合的图文交互系统」该怎么建，给出有证据支撑的架构建议，供用户拍板
状态：验收通过　优先级：P0　执行者：Codex　前置：无
设计：[docs/design.md](../design.md)（D4、D6、D7、D9、D10，第 2 节「范围」）

## 一句话目标

交一份调研报告，回答一个问题：Vizdown 应该像 ChatGPT 那样，用**一小套可组合的原语**加**少量范例**来表达任意图文交互，而不是为每种卡片、每种图表各做一个组件？如果应该，原语是哪些、语法长什么样、Skill 怎么组织、现有成果怎么迁移、代价是什么。报告要能让用户直接拍板，不用再做一轮调研。

## 背景

- 2026-12-09 用户提出（原话）：「chatgpt的图文交互系统，应该是一个整体，现在我们将其一个一个拆分出来了，一是效率肯定会降低，未来的skills库搭建肯定需要庞大的说明文件，，二是展示意义难以发挥多样性」，随后决定「先开一张调研卡，让codex去充分调研」。
- 现状是 T003–T008 逐个复刻出来的组件和程序：
  - 交互图表 `InteractiveChart` 有 41 种 `chartType`，每种都有专用字段。例如 41 号模拟器只能讲「并发 Agent 与延迟、CPU、内存」这一个场景，指标名、单位、码表数量、计算公式和状态文字都写死在前端。用户换成 RAG 压测数据后，卡片上仍然写着「并发 Agent 数量」。
  - 另有语义图 `SemanticDiagram`、Mermaid、架构图，以及 T008 的 40 个生成式组件程序。
  - 文档站一共 167 个演示程序。
- 已有的反面证据：[evidence/T008-original-source.js](./evidence/T008-original-source.js) 是 ChatGPT 原稿的 DIL 源码。它是**一个**程序，不是 40 个组件：
  - 只用约 40 个小写原语。按出现次数排在前面的是 `text`、`table-cell`、`box`、`caption`、`title`、`row`、`icon`、`bold`、`divider`、`button`、`card`、`spacer`；此外还有 `rect`、`path`、`svg`、`grid`、`slider`、`select`、`segmented-control`、`checkbox`、`input`、`date-picker`、`popover`、`carousel`、`table`、`code`、`math` 等。
  - 状态管理：25 处 `DIL.useState`，再加 `useEffect`、`useRef`、`useCallback`、`useAppData`、`runAction`。
  - 派生数据直接用 JS 表达式算出，比如筛选、排序、映射。
  - 我们把它拆成了 40 个独立的 OpenUI 程序，原稿里各部分之间的状态联动和叙事连贯性也随之丢了。
- 页面观察记录：[docs/research/chatgpt-ui-reference.md](../research/chatgpt-ui-reference.md)。DIL 运行在 `cdn.platform.openai.com/deployments/dil/v15/runner.html` 的隐藏 iframe 里，卡片渲染在主文档中。
- 本卡**只调研，不改产品代码**。做不做、怎么做，由用户看完报告后决定，另开任务卡。

## 先读（必读）

1. `AGENTS.md`、`docs/design.md`（尤其 D3、D4、D6、D9、D10 和第 2 节「范围 / 不做」）、`docs/workflow.md`。
2. `docs/tasks/evidence/T008-original-source.js`：通读，这是最重要的一手材料。
3. `docs/research/chatgpt-ui-reference.md`、`docs/research/references.md`（已登记的同类项目）。
4. `docs/tasks/T007-interactive-charts-suite.md`、`docs/tasks/T008-generative-ui-showcase.md`：现有组件为什么是这个形状，包括验收记录。
5. `examples/ui-docs/app/extensions/`：
   - `library.ts`：注册了哪些扩展组件。
   - `charts/schema.ts`、`charts/compile-option.ts`、`charts/interactive-chart.tsx`：41 种图表的 Schema、计算和渲染。
   - `diagram/`、`mermaid/`、`genui/`：其余扩展组件。
6. `examples/ui-docs/app/data/openui-programs.ts` 及其引用的 `*-programs.ts`、`*-presets.ts`：167 个演示程序。
7. `packages/spec/src/`（`schemas.ts`、`prompt.ts`、`parser.ts`）和 `packages/skills/vizdown-editorial/SKILL.md`：现在的协议和给模型的 Skill。
8. `node_modules/@openuidev/lang-core` 的类型声明（`dist/index.d.mts`）：OpenUI Lang 已经支持的能力，包括 `$state`、`@函数`、`@Each`、表达式、`generatePrompt`、`createLibrary`。
9. `@openuidev/intelligent-ui-library` 导出的组件清单：现成原语有哪些。

## 你只能动这些

- `docs/research/composable-genui.md`（新建，主报告）
- `docs/research/composable-genui/**`（新建，可选：附录、原语清单表、示例改写稿、统计脚本的输出）
- `docs/research/references.md`（登记新拉取的参考项目）
- `references/**`（只允许 `git clone --depth 1` 拉取参考项目，按 `references/README.md` 的规矩，只读）
- `docs/tasks/T009-composable-genui-research.md`（只填完成报告和改状态）
- `docs/tasks/evidence/T009-*`
- 统计用的一次性脚本放在仓库外的临时目录，不要进仓库；需要保留的结果写进附录。

## 要做的事

1. **拆解 ChatGPT DIL**（一手材料优先）：
   - 从 `T008-original-source.js` 整理出原语清单。写清每个原语的属性、子元素规则和出现次数，再按「布局 / 文字 / 数据展示 / 图形 / 输入控件 / 浮层 / 状态与副作用」分类。
   - 说明它的状态模型（`useState` 的 key、`useAppData`、`runAction`）和派生数据的写法。
   - 说明模型一次输出的是什么：一个程序包含多个区块、区块之间共享状态。估算这份程序的 token 量。
   - 搞清楚 ChatGPT 的图表是专门的图表原语，还是用 `svg`、`rect`、`path` 拼出来的。如果 T007 的原稿里有线索，也看一下，查不到就写「未知」。
   - 如需看 `runner.html` 或它加载的 JS，**只当文本读**，不执行、不打包、不复制进仓库，结论写进报告并注明来源 URL 和获取日期。
2. **调研同类做法**（每个都要读源码或官方文档，注明版本或提交号）：
   - 生成式 UI 协议：OpenUI（thesys）、json-render（Vercel）、A2UI（Google）、Vercel AI SDK 的 Generative UI，以及 OpenAI Apps SDK 和 MCP-UI 是怎么让模型描述界面的。查不到可靠资料的就写「未查到」，不要编。
   - 图形语法：Vega-Lite、Observable Plot，必要时加 ECharts 的 dataset/encode。重点是「数据 + 标记 + 编码」怎么用很少的概念覆盖几十种图。
   - LLM 生成图表和可视化的研究，比如 LIDA、Data Formulator、NL2VIS 类基准：模型写 grammar 类规格和选模板类型，哪种准确率高、常犯什么错。只引用能查到原文的。
   - Skill 和提示词组织：Anthropic Agent Skills 的渐进披露机制，OpenUI 的 `generatePrompt` 怎么根据组件库生成提示词。对比「组件越多，提示词越长」和「核心语法 + 按需检索范例」两种组织方式。
3. **盘点 Vizdown 现状并量化**：
   - 列出现有全部组件，包括 `InteractiveChart` 的每种 `chartType`、`SemanticDiagram`、`MermaidDiagram`、架构图、`CopyButton`、`DownloadButton` 等。统计每个的专用字段数。
   - 用 `docsLibrary` 和 `generatePrompt` / `toJSONSchema()` 生成的提示词与 Schema，量出现在的大小，字符数和 token 估算都要。
   - 把 167 个程序逐个归类，回答一个问题：用 OpenUI 现成原语，再加上你提议的少量新原语，能不能表达它？按「能、需要新原语 X、不能」三档出表。
4. **提出架构方案**：至少两个可选方案外加「维持现状」作为对照。每个方案写清：
   - **原语清单**：名称、参数、职责，以及哪些现成 OpenUI 原语可以直接用。
   - **图形层怎么做**：图形语法、少量通用标记，还是保留部分高层图表。
   - **状态和派生数据怎么表达**：能用 OpenUI 现有的 `$state`、表达式和 `@函数` 的就用，不够的写明缺什么。
   - **整体输出单位**：一次回复是一个整体程序，还是多个围栏块；块之间要不要共享状态；它和 D10 的「正文 Markdown + `viz` 围栏」怎么配合。
   - **保留哪些「宏组件」**：比如 KPI 卡、码表。保留的理由是什么，它们能否用原语展开。
   - **Skill 结构**：核心语法放什么、范例库怎么组织和检索，并估算 Skill 体积。
   - **怎么守住 D4（视觉由前端决定）和 D6（克制优先）**：原语越自由越容易拼出难看或滥用的卡片，写明防护手段，比如 token、默认值、校验器、命名参数、布局约束。
   - **流式与容错（D5）**：整体程序在流式中途如何渐进渲染，出错时怎么降级。
   - **与 D3、D9 的关系**：方案必须建立在 OpenUI 之上，不自写运行时。如果某个方案做不到这一点，要明确标出来。
   - **对 design.md 的影响**：哪些已确认的决定或「范围 / 不做」条目需要改，原文和建议改法都要写。注意第 2 节写着「不做：表单、后台类的通用 Generative UI 协议」，本卡的结论可能与这条冲突，必须正面回答。
   - **迁移路径**：现有 ECharts 编译、码表绘制、亮暗 token 和 167 个程序怎么复用，分几步走。每一步做完后能交付什么。
5. **用改写稿证明可行**：用推荐方案的语法，手写以下程序。只写在报告附录里，不实现。
   - **41 号模拟器**：改写两次，一次保持原题「并发 Agent」，一次换成任意其他领域（比如电商折扣、贷款测算），证明不加组件就能换领域。
   - **T008 原稿的一个片段**：挑 3 到 4 个有状态联动的组件，写成一个共享状态的整体程序。
   - **再挑一个图表**，比如环形图或组合图，加一个 genui 卡片。
   每份改写稿都要写出它的 token 量，并和现在的写法对比。
6. **给出评测方案**（只写方案，不执行）：怎么用 DeepSeek 等通用模型做盲测，比较「现组件方案」和「推荐方案」的出错率、表达范围和 token 成本。写清样本、指标和预算估算。

## 不要做的事

- 不改任何产品代码和配置：`packages/**`、`examples/**`、根目录配置、`package.json`、锁文件都不动。
- 不改 `docs/design.md`、`docs/ui-spec.md` 和其他任务卡。对设计文档的修改建议写进报告。
- 不做真实付费模型调用。评测只写方案；确实需要试一两次的话，先在报告里写明理由和预计花费，等用户批准。
- 不执行抓取来的任何 JS，不把 ChatGPT 或 OpenAI 的代码复制进仓库。`T008-original-source.js` 只用于分析。
- 不从开源项目复制代码进产品，本卡只调研。引用原文时要短，并注明出处。
- `references/` 只读：只 clone，不装依赖、不跑脚本，拉取后在 `references.md` 登记版本和许可。
- 不执行 git 提交，不执行 checkout / restore / stash / reset。

## 验收标准

1. `docs/research/composable-genui.md` 存在，开头一节是**结论**：推荐哪个方案、为什么、代价是什么、需要用户拍板的问题清单。外行读完这一节就能做决定。
2. **DIL 拆解完整**：原语清单与 `T008-original-source.js` 一致，可以用 `grep -oE '@\("[a-z-]+"'` 复核数量；状态模型和整体程序结构说清楚了；图表的实现方式有结论，查不到就明确写「未知」。
3. **同类调研**：步骤 2 列出的每个项目或资料，都有版本或提交号（或访问日期）和出处链接；查不到的明确写「未查到」。
4. **现状量化**：有组件清单、每个组件的专用字段数、当前提示词和 Schema 的大小（附测量方法），以及 167 个程序的三档归类表。
5. **方案对比**：至少两个方案加「维持现状」，逐条覆盖步骤 4 的全部要点，其中「对 design.md 的影响」引用了原文。
6. **改写稿**：步骤 5 的全部改写稿齐全，每份附 token 对比。模拟器的「换领域」版本不依赖任何为该领域新加的组件。
7. **评测方案**有样本、指标和预算；没有发生付费调用，或者调用前已获批准。
8. `git status` 显示只改了「你只能动这些」里的路径。

## 完成报告

<!-- 执行者填写，然后把状态改为「已完成，待验收」。 -->

### 实现与范围

2026-12-09 完成 1–6 项调研。主报告推荐「可组合图件 + 同围栏状态 + 现有编辑宏」，提供固定图表家族和维持现状两个对照，附迁移关口、设计文档待决文字及 360 次配对盲测方案。工作仅限调研文档和本卡。

### 新增文件及依赖

- [主报告](../research/composable-genui.md)
- 四份附录 [DIL 静态盘点](../research/composable-genui/dil.md)、[外部来源](../research/composable-genui/sources.md)、[组件与 167 项兼容盘点](../research/composable-genui/inventory.md)、[四份手写稿与 token 对比](../research/composable-genui/examples.md)
- 项目依赖新增 0。计量复用已安装的 esbuild 0.25.12 和锁定的 OpenUI 包，仅在仓库外的临时 venv 安装 tiktoken 0.14.0。使用公开资料和已有依赖足以完成对照，本次未克隆参考项目，因此没有新增登记。

### 关键命令与逐条验收

1. **通过。** 主报告首节为「结论」，清楚列出推荐、理由、代价和待拍板事项。随后依次覆盖六个工作步骤。
2. **通过。** 运行 `rg -o --no-filename '@\("[a-z-]+"'` 对 T008 文本计数，得 41 个小写名称、1,455 处，逐项与附录相等。独立统计 25 个状态键，分别描述程序主体和宿主包裹。T008 六处 SVG 的标记组成可追溯。T007 初次缺原始统计图源程序；后续已只读核到原页宿主图件和 SVG／布局三类，模型原始表达仍未知。
3. **通过。** 附录覆盖卡片列出的生成式 UI、图形语法、研究与 Skill，按项目标记版本、提交或 2026-12-09 的访问日期并附一手来源。未查到模板和受限组合语法同条件准确率，已明确。
4. **通过。** 用仓库外临时入口调用 `docsLibrary.prompt()`、`docsLibrary.toJSONSchema()` 和 `createParser(...).parse(code).meta.errors`。文档库 58 组件包括 7 个扩展，`InteractiveChart` 的 41 种类型各有字段计数。默认提示为 28,276 字符／7,742 token，完整交互提示为 32,458 字符／8,806 token，压缩 Schema 为 53,091 字符／13,420 token。实际注册的 167 个默认程序全部解析为 0 错误；另逐项给出 42／110／15 的设计覆盖判定。
5. **通过。** 比较 A、B 与现状，覆盖原语、图形、状态、围栏、编辑宏、Skill、D3/D4/D5/D6/D9/D10、权威设计原文和阶段交付。针对通用后台表单禁区建议保持现有边界。
6. **通过。** 四稿估算依次为 410、366、521、194 token，均附当前写法对比。电商版与并发版使用同一组件集合。用锁定的 OpenUI 无头 runtime 校验已有表达式，分别得到并发 8 和 32 的 `110/31/36` 与 `590/89/80`、折扣 10% 和 40% 的价格/毛利 `270/30` 与 `180/-60`、环形示例总量/计算占比 `100/60`。两份现有组件对照稿也解析成功。新图件与新增函数仅为设计稿。
7. **通过。** 60 题、三组两个重复，计 360 次。列有评分、盲评流程、对照与收口门槛，按峰时估算 US$1.8792，建议后续另行批准 US$2 上限。本卡只制订方案。
8. **通过。** 用 `git status --porcelain=v1 -uall` 与开工快照比对，并检查 `git diff --check`、正文与附录相对路径。T009 写入范围仅为上列五份调研文档和本卡。开工时产品代码、其他任务材料及参考登记已存在工作区改动，均保留。

### 保守处理、差异及遗留问题

- DIL 存档是转换后程序，token 以同一分词器离线近似。ChatGPT 的传输规格、跨会话状态及 T007 原始图表实现仍未知。初次检查未获取 runner，T008 JS 全程按文本处理。后续从 Chrome 原页核对后，仅以文本取得公开 runner 和模块，未执行或复制入仓库。
- 以当前产品源和 T007 较新的复查为准。早期 T007 文档提到双滑块和 P50/P95，当前 41 实际为单并发滑块及延迟、CPU、内存读数；40 的月份选择只改变当前读数，聚合仍按所选系列全量计算。T008 最终验收接受三示例独立，建议的联动改为同围栏共享，用于验证新架构，不追改 T008。
- 167 项三档表是按首发范围及主要交互的纸面映射；旧程序静态解析结果只作为基线。图件渲染、Mermaid 严格路径和盲测等保留给经批准的后续任务。只在本卡修改状态，未同步外部看板，以遵守本次写入范围。
- 工作区保留供 Claude 验收，未执行 git 提交和任务禁止的工作区命令。

### 花费

US$0。没有调用模型 API 或发生第三方费用。

### 补充复核（2026-12-09）

- 新增[深入复核](../research/composable-genui/follow-up.md)。按编号检查 T007 原页全部 41 张图，确认 11 张 Recharts 宿主图件、29 张 DIL SVG、1 张布局堆叠条。Recharts 版本、T007 模型原始表达、宿主部件参数仍未查到。
- 通过锁定版本解析 167 个默认程序和 86 个显式中文版，合计 253/253 无静态解析错误。另验证流中共享状态、独立 Renderer 隔离、截断、未知兄弟节点、控件启用条件、实际 Zod 校验及 Prompt 裁剪边界。样例及临时脚本均在仓库外运行，统计结果留在附录。
- 原生 Chart 可以和数字卡共用环形数据，追加同条件 163 token 基线。修正电商近似对照稿多余引号后为 218 token。配置稿去掉拟新增字符计数函数，改用锁定版本可用的原生 `length`。建议首批只验证曲线定位点、通用码表及配置联动，延后扩大绘图原语及长尾迁移。
- 仍是纯调研。浏览器只读原对话，未跑模型盲测。补充复核新增费用 US$0。

## 验收记录

### 第 1 次验收（2026-12-09，Claude）：**通过**

- 改动范围：`git status` 中 08:45 之后被改动的只有 `docs/research/composable-genui.md`、`docs/research/composable-genui/` 下五份附录和本卡，均在许可范围内。工作区里其他改动是开工前已有的产品改动，不属于本卡。没有拉取参考项目，`references.md` 不需要登记。
- 复跑 DIL 统计：`grep -oE '@\("[a-z-]+"'` 得 41 种原语、1,455 处调用，`DIL.useState` 25 处，与附录一一致。
- 改写稿数值手算复核：
  - 并发 8 时为 110 ms / 31% / 36%，并发 32 时为 590 / 89 / 80。
  - 折扣 10% 时成交价 ¥270、毛利 30；折扣 40% 时成交价 ¥180、毛利 −60。
  - 以上都和公式一致。
- 两份「只用现有组件」的对照稿（电商折扣、环形图加指标卡）用 `createParser(library.toJSONSchema())` 复跑，0 错误。环形图稿在编辑器里实际渲染：总支出 ¥100、计算占比 60% 和原生环形图读同一份数据，「原生 Chart 已能让图和数字共用数据」这一结论成立。
- 三档归类合计 42 + 110 + 15 = 167，与附录三末尾的合计一致。
- 外部链接：60 个全部用 curl 抽测，58 个返回 200。`doi.org/10.1145/3448016.3457261` 和 Microsoft Research 的 Data Formulator 2 页面返回 403，属于站点拒绝脚本访问，不判定为失效。相对链接全部能解析到文件。
- 花费 US$0，没有发生模型调用，与报告一致。
- 采信报告：外部项目的版本号和访问日期、对 ChatGPT 原页 41 张图的绘制方式分类（11 张 Recharts、29 张 DIL SVG、1 张布局条）、提示词和 Schema 的 token 计量。这些依赖当时的浏览器会话和仓库外脚本，本次没有逐一复跑。

转给后续卡的注意事项：

- 同题同领域时，组合写法的输出明显更长：41 号原题改写稿 410 token，现有专件只要 122 token。方案 A 的收益主要在「换领域、加联动」时体现，盲测必须把这两类题分开计分，不能只看总体平均。
- 报告建议把首批原型缩到：曲线加定位点（`Plot` 子集）、通用码表（`Meter`）、同一围栏内的共享状态和配置预览。普通单图直接复用原生 `Chart`。
- 第 2 节「不做通用 Generative UI 协议」这条禁区，报告建议保留，只把「阅读辅助类的本地交互」写进范围。最终由用户拍板后再改 `docs/design.md`。
- 原型卡要包含 D5 的断流和坏块夹具：数据未到齐时不能先显示按 0 算出的读数。
