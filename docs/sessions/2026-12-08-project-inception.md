# Session 01 — Vizdown 项目立项、开源调研与架构定型

- **日期**：2026-12-08
- **原会话 ID**：`9f5bc956-aa77-4e0b-ab14-1802477b132f`
- **项目路径**：`/Volumes/UGREEN/Code/AI/Vizdown`
- **本文件用途**：持久化保存本次完整对话脉络、技术决策与开源调研结果，方便跨会话直接恢复上下文。

---

## 1. 核心决策摘要（跨会话速览）

| 维度 | 结论 |
| :--- | :--- |
| **项目名称** | **Vizdown**（已查重：npm `vizdown` 与 `@vizdown/*` 均返回 404 未占用；GitHub 无活跃同名主流项目） |
| **核心定位** | 面向开源 AI Harness（DeepSeek、pi、自建 Agent 界面等）的流式富图文与信息图渲染标准库，拟合 ChatGPT Intelligent UI 的杂志级阅读体验 |
| **架构划分** | 双层核心 + 薄契约层（Monorepo 三包）：`@vizdown/spec`（协议/Schema/容错流式解析） + `@vizdown/react`（前端渲染层） + `@vizdown/skills`（后端 Agent Skills 层） |
| **反重复造轮子原则** | 不从零重写基础流式 Markdown 解析器，底层参考/借力 `vercel/streamdown` 等成熟轮子；把护城河集中在「克制的高审美信息图组件原语 + 通用模型极简容错协议 + 编辑判断力 Skill」 |
| **设计原则** | ① 模型只吐语义数据，前端锁死样式与 SVG 坐标；② 边吐边长、永不白屏、异常自动优雅降级；③ 克制优先，防滥用卡片 |
| **Golden Benchmark** | 本地 Chrome 中打开的 ChatGPT 对话页《日本泡沫破灭后运作方式》（见 `docs/research/chatgpt-ui-reference.md`） |
| **本地调试能力** | 已完成本地 Chrome 远程调试（`chrome://inspect/#remote-debugging`，`127.0.0.1:9222`）与 `~/.gemini/config/mcp_config.json` 中 `chrome-devtools` MCP (`--autoConnect`) 配置，后续会话可直接读取本地 Chrome 页面的 DOM、CSS 与截图 |

---

## 2. 完整对话脉络记录

### 阶段一：打通本地 Chrome 页面读取能力
1. **用户提问**：能否读取本地 Google Chrome 已打开的页面信息？或安装插件实现？
2. **排查与配置**：
   - 安装官方 **Chrome DevTools** 插件（`antigravity-plugins-official/plugin/chrome-devtools-plugin`）。
   - 用户在本地 Chrome 打开 `chrome://inspect/#remote-debugging`，勾选 `Allow remote debugging for this browser instance`（运行在 `127.0.0.1:9222`）。
   - 在 `~/.gemini/config/mcp_config.json` 中添加 `chrome-devtools` MCP 服务，使用本机 `/Users/luotao/.hermes/node/bin/npx`、参数 `["-y", "chrome-devtools-mcp@latest", "--autoConnect"]` 及对应 `PATH`。
3. **验证成功**：
   - 成功通过 `chrome-devtools` MCP 连接本地 Chrome，读取到已登录的 ChatGPT 页面 `https://chatgpt.com/c/6b16290d-7c84-83ea-98ec-427f859103a2`（标题：《日本泡沫破灭后运作方式》）的完整正文及主 DOM UI 布局信息。

### 阶段二：确认 ChatGPT 页面 UI/布局可提取性
- **用户提问**：能否读到该页面的任意信息，尤其是 UI 布局方面？
- **实测结果**：该页面内所有可视化卡片、图表、时间轴、流程图、表格全部直接渲染在主 DOM 中（仅存在一个 `0×0` 隐藏的 `cdn.platform.openai.com/deployments/dil/v15/runner.html`），可 100% 读取 DOM 结构、计算样式、CSS 变量（633+ tokens）、盒模型尺寸、SVG 源码及视觉截图（详见 `docs/research/chatgpt-ui-reference.md`）。

### 阶段三：项目动机提出与开源生态调研
- **用户动机**：
  - 当前开源 Harness 项目（如 DeepSeek、pi 及自建 Harness）的输出流图文渲染普遍难看，远不如 ChatGPT 的输出流精致。
  - 计划开发并维护一套自己的输出流图文渲染库，但希望先调研现有开源项目，避免重复造轮子。
- **开源现状盘点（重点参考仓库）**：
  1. **Generative UI / 富组件流（最直接对标）**：
     - `thesysdev/open-intelligent-ui` & `thesysdev/openui`：最直接复刻 ChatGPT Intelligent UI，提出省 token 的 OpenUI Lang 与流式组件体系。
     - `vercel-labs/json-render`：Zod 约束组件目录 + `SpecStream` 增量 JSON 流式渲染。
     - `mdocui/mdocui` & `domuk-k/c0`：Markdown 内联 `{% tag %}` 或 XML-DSL 自定义标签 + 面向中小模型的流式容错修复。
     - `a2ui-project/a2ui`：跨平台 Agent-to-UI 流式协议（Web/Flutter/SwiftUI/Compose）。
  2. **流式 Markdown 底层渲染（成熟，勿重造）**：
     - `vercel/streamdown`：处理未闭合语法闪烁、Shiki 高亮、KaTeX、Mermaid。
     - `richardgill/llm-ui`：React Headless 流式输出与节流控制。
     - `comarkdown/comark`：支持组件扩展的流式 Markdown 渲染器。
  3. **完整聊天 UI 外壳**：
     - `assistant-ui/assistant-ui`：主流 ChatGPT 风格 React 聊天外壳（重要集成目标）。
     - `ant-design/x`：包含 `XMarkdown` 与 `x-card`/A2UI 卡片协议。
     - `CopilotKit/CopilotKit`：应用内嵌 Agent Generative UI 框架。
- **机会判断**：
  - 现有项目大多卷“底层防闪烁 Markdown”或“偏后台/表单的通用协议”，缺少**克制、杂志级、阅读优先的高审美信息图原语套件**，以及面向未微调通用模型（DeepSeek/pi 等）的**开箱即用后端 Skills**。

### 阶段四：架构定型与命名确认
- **用户确定架构**：明确维护一套自有标准输出流渲染库，分为两层：
  1. **前端渲染层**（`@vizdown/react`）
  2. **后端 Skills 层**（`@vizdown/skills`）
  - 配合中间薄契约层 **`@vizdown/spec`** 作为 Schema 与流式解析器的单一事实来源，防止前后端协议漂移。
- **项目命名**：
  - 评估多个方向后，用户选定 **`Vizdown`**。
  - 查重验证：npm `vizdown` 与 `@vizdown/core` 均返回 `404` 未占用；GitHub 无活跃同名主流项目；`vizdown.dev` 无活跃站点。
- **本地初始化**：
  - 用户创建目录 `/Volumes/UGREEN/Code/AI/Vizdown`，完成 Git + pnpm Monorepo 初始化与本次会话记录持久化。

---

## 3. 建议的下一步路线（Roadmap）

1. **Phase 1 — Design Spec 深度拆解**：通过已打通的 `chrome-devtools` MCP，将 ChatGPT 页面中的 8 个视觉原语逐一提取为完整 Design Spec（精确 DOM 结构、Tailwind/CSS Tokens、亮暗双色板、响应式规则与 SVG 绘图规范）。
2. **Phase 2 — `@vizdown/spec` v0.1 协议设计**：确定极简、流式友好、容错降级的 DSL 语法（如 Markdown 围栏扩展 ```` ```viz:* ```` 配扁平行式语法），实现增量流式解析器与单元测试。
3. **Phase 3 — `@vizdown/react` v0.1 组件实现**：基于 `Streamdown`（或 `remark`）封装底层，实现 8 个核心信息图原语，在 `examples/golden-benchmark` 中 1:1 复现《日本泡沫破灭后运作方式》同等视觉水准。
4. **Phase 4 — `@vizdown/skills` v0.1 联调与盲测**：编写并同步 `vizdown-editorial` Skill，在 DeepSeek / `pi` / Claude 上做端到端流式盲测，打磨编辑克制规则与容错率。
