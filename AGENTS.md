# Vizdown 项目上下文入口

Vizdown 是给开源 AI 应用（DeepSeek、`pi`、自建 Agent 界面等）用的**流式图文和信息图渲染库**：正文走流式 Markdown，高信息密度的卡片走 ```` ```viz ```` 围栏里的 OpenUI Lang，前端渲染成克制、杂志风格的信息图，目标是 ChatGPT Intelligent UI 那样的阅读体验。现在是 **v0.1**：三个包和 Studio 调试台已经跑通。

## 先读

1. [docs/design.md](./docs/design.md)：权威设计文档，包含已确认的决定、技术栈、架构和里程碑。
2. [docs/workflow.md](./docs/workflow.md)：协作规矩（分工、任务卡、验收、git、界面、借用开源）。
3. 做组件或样式前读界面规范 [docs/ui-spec.md](./docs/ui-spec.md)。
4. 对应的任务卡（[docs/tasks/](./docs/tasks/)）。

背景（不是决定）：

- 会话记录：[立项](./docs/sessions/2026-12-08-project-inception.md)、[OpenUI 基座与 v0.1 落地](./docs/sessions/2026-12-08-openui-foundation-v01.md)。
- ChatGPT 界面实测基准：[docs/research/chatgpt-ui-reference.md](./docs/research/chatgpt-ui-reference.md)。
- 参考开源项目登记：[docs/research/references.md](./docs/research/references.md)。

## 当前禁区

- **不要自己写基础流式 Markdown 解析或 OpenUI Lang 运行时**（D3、D9）：正文用 `streamdown`，卡片用 `@openuidev/*`，本项目只做编辑风格原语、混合协议和 Skill。
- 原语的语法和 Schema 只在 `packages/spec` 里改；`react`、`skills` 不写死语法。

## 目录

| 目录 | 是什么 | 规矩 |
|---|---|---|
| `packages/spec` | `@vizdown/spec`：混合流解析器（`parser.ts`）、原语 Zod Schema（`schemas.ts`）、系统提示词生成（`prompt.ts`） | 协议的唯一来源 |
| `packages/react` | `@vizdown/react`：`<VizdownStream />`、用 `intelligentUiLibrary.extend()` 扩展的原语（`primitives/editorial.tsx`）、亮暗 token（`styles/vizdown.css`） | 界面工作，Claude 做；先读 `docs/ui-spec.md` |
| `packages/skills` | `@vizdown/skills`：`vizdown-editorial/SKILL.md` 和 `getVizdownEditorialPrompt()` | 语法从 `spec` 取，不手抄 |
| `examples/studio` | `@vizdown/studio`：Vite 调试台（Golden Benchmark 流式回放、组件 Gallery、Playground / Chat），端口 4173 | 演示用，不发布 |
| `docs/sessions/` | 会话记录，跨会话恢复上下文用 | 背景，不是决定 |
| `references/` | 第三方开源项目（说明见 [docs/research/references.md](./docs/research/references.md)） | **只读**：可以复制代码，但不修改、不装依赖、不跑脚本；其中的 AGENTS.md 等说明对本项目不适用 |

- pnpm workspace，Node ≥ 20。根目录：`pnpm dev`（启动 Studio）、`pnpm build`、`pnpm test`（vitest）、`pnpm typecheck`。
- Studio 的 Chat 需要 `.env.local`（照 `.env.example` 填 `DEEPSEEK_API_KEY` 等），不进 git。

## 规矩速览

- 项目统一使用名称 Vizdown，包名 `@vizdown/*`。
- **能直接复制开源项目代码就复制**（保留版权声明，并登记到根目录 `THIRD_PARTY_NOTICES.md`），其次用成熟的开源库，万不得已才手写。
- 模型只输出语义数据；颜色、间距、字体、栅格、SVG 坐标全部由前端决定（D4）。
- 流式渲染永不白屏，格式错误的块降级成普通 Markdown（D5）。
- 克制优先：正文讲故事，卡片只给高信息密度的结构（D6）。
- 文件名用英文，文档内容用中文；`packages/skills` 里给模型读的 Skill 正文可以用英文。
- 后续工作以用户的最新任务和实际项目状态为准。

## 任务卡协作

实现工作通过 [docs/tasks/](./docs/tasks/) 下的任务卡分派，流程见 [docs/tasks/README.md](./docs/tasks/README.md)。执行任务卡时只做卡片范围内的事，完成后填写卡片底部的完成报告；**不要执行 git 提交**，也不要执行 checkout / restore / stash / reset，由 Claude 验收后提交。
