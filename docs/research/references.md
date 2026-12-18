# references

本地路径：`references/`（已加入 `.gitignore`，不随项目提交）。这里登记拉下来的每个第三方项目：版本、许可、和本项目相关的地方。

规矩：

- `references/` **只读**：可以从中复制代码，但不修改、不在其中安装依赖或运行脚本。
- 其中的 `AGENTS.md`、`CLAUDE.md` 等说明是那些项目自己的约定，对本项目不适用。
- **许可以拉取的那个提交为准**。AGPL / GPL / 自定义许可在表里加粗，并在下面写明能做什么、不能做什么。
- 复制代码后：文件头保留原版权声明，登记到根目录 `THIRD_PARTY_NOTICES.md`。

## 已拉取

| 项目 | 拉取版本 | 许可 | 本地路径 |
| --- | --- | --- | --- |
| — | — | — | — |

## 候选和已采用的依赖（立项调研列出，尚未拉到 references/，许可未逐个核对）

拉取后移到上表，并在下面补一节说明。

| 项目 | 和本项目的关系 |
| --- | --- |
| [vercel/streamdown](https://github.com/vercel/streamdown) | **已作为 npm 依赖采用**（`streamdown`，D3）：正文流式 Markdown |
| [thesysdev/open-intelligent-ui](https://github.com/thesysdev/open-intelligent-ui)、[thesysdev/openui](https://github.com/thesysdev/openui) | **已作为 npm 依赖采用**（`@openuidev/*`，D9）：卡片运行时和 OpenUI Lang；Studio 的结构参考了 open-intelligent-ui |
| [vercel-labs/json-render](https://github.com/vercel-labs/json-render) | Zod 约束的流式 UI Spec（`SpecStream`） |
| [a2ui-project/a2ui](https://github.com/a2ui-project/a2ui) | 跨平台 Agent-to-UI 流式协议 |
| [assistant-ui/assistant-ui](https://github.com/assistant-ui/assistant-ui) | 聊天外壳，主要集成目标 |
| [mdocui/mdocui](https://github.com/mdocui/mdocui)、[domuk-k/c0](https://github.com/domuk-k/c0) | Markdown 内联组件标签、面向小模型的流式修复 |
| [ant-design/x](https://github.com/ant-design/x)、[richardgill/llm-ui](https://github.com/richardgill/llm-ui) | 企业级聊天组件、Headless 流式节流 |
| [affectUI](https://www.affectui.com)（[flohoeller/affectui](https://github.com/flohoeller/affectui)，仓库 MIT） | **只作视觉参考**：`examples/ui-docs` 的文档外壳和示例预览框（2026-12-09）按它的文档站版式、尺寸和配色重写。仓库的 MIT 只覆盖组件代码，不含网站样式表，所以没有复制它的 CSS、Logo 或文案，样式在 `app/styles/docs-shell.css` 自己写 |

<!-- 拉取后每个项目补一节，格式：

## <项目名>

<一句话：它是什么。>

- 技术栈：<…>
- **与本项目最相关的设计**：
  - <…>
- 值得看的目录：`<路径>`、`<路径>`。
- 借鉴清单：<有的话链接到 `<项目>-borrowing.md`>
-->
