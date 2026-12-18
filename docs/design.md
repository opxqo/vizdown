# Vizdown 设计文档

<!-- 这是权威设计文档：只写已确认的决定。调研、草案放 docs/research/，子系统的详细设计放 docs/design/<子系统>.md。
     决定被推翻时不删，标「已被 Dxx 取代」。 -->

状态：2026-12-08，Claude（据会话记录 [立项](./sessions/2026-12-08-project-inception.md)、[OpenUI 基座与 v0.1](./sessions/2026-12-08-openui-foundation-v01.md) 和提交 `5ca2c34` 整理）。

## 0. 一句话

开源 AI 应用的输出流大多是一整面纯 Markdown 文字，远不如 ChatGPT Intelligent UI 好读。Vizdown 提供一套协议、一组流式信息图组件和一份 Agent Skill，让没有微调过的通用模型也能输出克制、杂志风格的图文。

## 1. 已确认的决定

| 编号 | 决定 | 为什么 | 日期 |
|---|---|---|---|
| D1 | 项目名 **Vizdown**，npm 包名 `@vizdown/*` | npm `vizdown`、`@vizdown/*` 未被占用，GitHub 无同名主流项目 | 2026-12-08，用户 |
| D2 | pnpm monorepo 三个包：`@vizdown/spec`（协议、Schema、流式解析器）、`@vizdown/react`（前端渲染）、`@vizdown/skills`（后端 Agent Skill） | 前后端共用一份协议，防止漂移；`spec` 是唯一来源 | 2026-12-08，用户 |
| D3 | 不从零写基础流式 Markdown 解析器，正文用 `streamdown` | 这一层已有成熟方案；本项目的价值在信息图原语、容错协议和编辑判断力 Skill | 2026-12-08，用户 |
| D4 | 模型只输出语义数据；颜色、间距、字体、栅格、SVG 坐标全部由前端锁定 | 保证视觉质量不依赖模型，也让输出更省 token | 2026-12-08，用户 |
| D5 | 流式渐进渲染，永不白屏；格式错误的块优雅降级为普通 Markdown 列表或表格 | 流式输出中途和小模型出错都很常见，渲染不能崩 | 2026-12-08，用户 |
| D6 | 克制优先：正文讲故事，卡片只给趋势、KPI、时间轴、因果链、构成拆解、对比等高信息密度结构 | 卡片滥用会比纯文字更难读 | 2026-12-08，用户 |
| D7 | 视觉基准是 ChatGPT 对话《日本泡沫破灭后运作方式》，v0.1 覆盖其中 8 种原语 | 有可实测的 DOM、token 和尺寸，能做 1:1 对照 | 2026-12-08，用户 |
| D8 | 协作流程采用 LT-Keel 工作流（任务卡、验收、git 规矩），见 [workflow.md](./workflow.md) | 多 Agent 协作需要固定接口 | 2026-12-08，用户 |
| D9 | 卡片层基于 OpenUI（`@openuidev/intelligent-ui-library`、`@openuidev/lang-core`、`@openuidev/react-lang`，MIT），原语用 `intelligentUiLibrary.extend()` 扩展 | 现成的流式组件运行时和 OpenUI Lang，省 token，不必重造 | 2026-12-08，用户 |
| D10 | 混合输出协议：正文是原生流式 Markdown；卡片写在 ```` ```viz ````（兼容 ```` ```openui ````）围栏里，内容是 OpenUI Lang 1.0；行内来源写 `[[cite:...]]` | 正文零额外开销、对 DeepSeek / `pi` 友好；卡片才付协议成本 | 2026-12-08，用户 |
| D11 | 加一个 `examples/studio` 调试台（Vite + React）：Golden Benchmark 流式回放、组件 Gallery、Playground / Chat | 给原语做对照和实测；去掉 open-intelligent-ui 里无关的游戏示例 | 2026-12-08，用户 |

## 2. 范围

- **做**：
  - 编辑风格信息图原语的 Schema、解析和 React 组件，现有 9 个：`KpiGrid`、`TrendCard`、`CausalFlow`、`TimelineCard`、`BreakdownCard`、`ArchDiagram`、`CompareCard`、`SourcePill`、`MediaPair`。
  - 拓展组件（2026-12-18，T012 迁入三个包）：
    - 组件：图表 `InteractiveChart`（ECharts）、`Plot`、`Meter`；图示 `SemanticDiagram`、`MermaidDiagram`；工具类 `CopyButton`、`DownloadButton`、`ClearOnChange`。
    - 函数：`@Json`。
    - 协议和校验放在 `@vizdown/spec`，渲染放在子路径 `@vizdown/react/extensions`。主入口不引入它们，也不引入 `echarts`、`mermaid`；这两个是可选的 peer 依赖，用到时才动态加载。
    - 宿主用 `createVizdownLibrary({ components, functions })` 按需注册，样式从 `@vizdown/react/extensions.css` 引入。
    - 系统提示词默认不含拓展组件，宿主通过 `extensions` 选项按名开启。默认开启要等 M4 盲测。
    - 弃用的 `ArchitectureDiagram` 不进包，只在文档站 `examples/ui-docs` 里注册，用来兼容旧示例。
  - 流式渲染的统一行为（T012 起由 `VizdownStream` 承担）：
    - 正在流式输出的最后一个 viz 块，先经过 `stableStreamPrefix` 截掉还没写完的尾句。
    - 渲染结果还看不到内容时，显示「正在构建」占位，不出现空块（D5）。
  - 亮暗两套设计 token。拓展组件按最近的 `[data-openui-theme]` → `[data-vizdown-theme]` → `html.dark` 判定亮暗；界面语言由 `VizdownLocaleProvider` 提供，`VizdownStream` 的 `locale` 参数默认 `'en'`。
  - 接入聊天外壳（assistant-ui 等）的适配层。
  - 一份能直接装进 Agent 的编辑风格 Skill，以及多模型流式盲测。
- **不做**：
  - 基础流式 Markdown 解析（D3）。
  - 让模型输出样式、颜色或 SVG 坐标（D4）。
  - 表单、后台类的通用 Generative UI 协议：已有 json-render、A2UI、OpenUI 等，本项目只做阅读优先的信息图。

## 3. 技术栈

| 层 | 选型 | 来源 |
|---|---|---|
| 语言 / 包管理 | TypeScript 5.8，pnpm workspace，Node ≥ 20 | — |
| 构建 / 测试 | 各包 `tsc`；根目录 `vitest` 3 | — |
| Schema | Zod 4 | — |
| 卡片运行时 | `@openuidev/intelligent-ui-library` 0.0.5、`@openuidev/lang-core` / `react-lang` 1.3 | npm（MIT），D9 |
| 正文流式 Markdown | `streamdown` 2.8 | npm，D3 |
| 前端 | React 18 / 19（peer），图标 `lucide-react` | — |
| 调试台 | Vite 6 | D11 |

## 4. 架构

```
模型输出流（Markdown 正文 + ```viz 围栏里的 OpenUI Lang）
  → @vizdown/spec    parser.ts：切分正文与 viz 块，支持未闭合围栏渐进输出、自动补 `root =`、
                     `[[cite:...]]` 转来源胶囊；坏块降级为 Markdown
                     schemas.ts：原语 Zod Schema（唯一来源）；prompt.ts：精简系统提示词
  → @vizdown/react   <VizdownStream />：正文交给 Streamdown，viz 块交给 OpenUI <Renderer />
                     原语：intelligentUiLibrary.extend(...)；样式：styles/vizdown.css（亮暗 token）
  → 聊天外壳          examples/studio，以后接 assistant-ui 等
@vizdown/skills      SKILL.md + getVizdownEditorialPrompt()，语法取自 spec
```

## 5. 数据模型

- **编辑原语**：props Schema 以 `packages/spec/src/schemas.ts` 为准，元数据列表是 `VIZDOWN_PRIMITIVES`。
- **拓展组件**（T012）：
  - Schema 和校验函数在 `packages/spec/src/extensions/` 下，每个组件一个子目录。
  - 目录元数据在 `packages/spec/src/extensions/catalog.ts`，导出 `VIZDOWN_EXTENSIONS`。每条包含：
    - 协议字段：`name`、`kind`（组件或函数）、`category`、`status`、`since`、`engine`。
    - 文字字段：`summary`、`signature`、`description`、`whenToUse`。
  - 组件的 `description` 只从这份目录里读。
  - 文档站专有的字段（文档路径、示例 ID）留在 `examples/ui-docs/app/extensions/catalog.ts`，按名字和目录合并。
  - 四态判定（`displayState`、`displayPlan`）、数值范围检查、流尾截断 `stableStreamPrefix`（`stream-tail.ts`）同属 `@vizdown/spec`，都是纯函数，不依赖 React 和 DOM。
- **提示词**：`buildVizdownSystemPrompt({ extensions })` 在 `prompt.ts` 里生成，`@vizdown/skills` 原样透传。
  - 默认输出就是 `__fixtures__/prompt-default.txt` 快照，逐字节一致。
  - `VizdownExtensionName` 类型不包含弃用组件；传入未知名字时运行时报错。

## 6. 里程碑

| 里程碑 | 目标 | 任务卡 | 状态 |
|---|---|---|---|
| M0 | 三个包和 Studio 跑通：构建、测试、类型检查 | —（提交 `5ca2c34`） | 已完成（2026-12-08 复跑：vitest 13 个测试通过，四个包 `tsc --noEmit` 无错误） |
| M1 | 原语的完整设计规范（DOM、token、亮暗配色、SVG 规范），和 Golden Benchmark 逐张对照 | — | 未开始 |
| M2 | `spec` 协议定稿：解析器容错覆盖、Schema 冻结为 v0.1 | — | 进行中 |
| M3 | `react` 原语打磨到 Golden Benchmark 1:1 | — | 进行中 |
| M4 | `skills` 在 DeepSeek / `pi` / Claude 上流式盲测 | — | 未开始 |

## 7. 专题设计索引

| 专题 | 文档 | 任务卡 |
|---|---|---|
| — | — | — |

## 8. 待定问题

- 原语的最终集合和命名：`MediaPair` 是否算第 9 个正式原语。
- Studio 从 open-intelligent-ui 借用的部分有没有直接复制代码；有的话要登记 `THIRD_PARTY_NOTICES.md`。
- 是否发布 npm 包、什么时候发。
