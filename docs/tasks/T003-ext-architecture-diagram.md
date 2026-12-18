# T003 — 基于 library.extend() 复刻 ChatGPT 9.2 系统架构图拓展组件（ArchitectureDiagram）

状态：已完成（2026-12-11 合并关闭，不单独验收，见验收记录）　优先级：P0　执行者：Antigravity　前置：T001、T002（已完成，待验收）
设计：[docs/design.md](../design.md)（D4、D7）、[docs/ui-spec.md](../ui-spec.md)

## 一句话目标

在 `examples/ui-docs/` 中通过 `@openuidev/intelligent-ui-library` 官方 `library.extend()` 机制新增首个拓展组件 **`ArchitectureDiagram`**，1:1 复刻 ChatGPT《生成渲染能力全景测试》9.2 节的 `Model–Harness 系统架构图`（`AGENT SYSTEM ARCHITECTURE`），同时接入文档站「组件分类 → 拓展组件」目录与 `/playground` 在线编辑器（含 Hover 签名提示、实时校验、流式回放与亮/暗双主题）。

## 背景

- 2026-12-08 用户确认 52 个原版内置组件文档与 Playground 完成后，下达下一步指令：「OK，内置组件做完了，下一步做拓展组件，听我命令」，并指定先复刻 ChatGPT 基准页 `9.2 Model–Harness 系统架构图` 进行测试。
- 经 Chrome DevTools 实测该基准卡片 DOM：ChatGPT 原生由卡片外壳 + 顶部大写眉标 + `340×345` SVG 架构图 + 底部说明组成，但原版依赖 LLM 手算 SVG 坐标。本卡按 Vizdown D4 原则改为**语义化拓展组件**：模型只需输出层结构与语义色板（`neutral` / `blue` / `purple` / `green` / `amber` / `rose`），前端自动计算对齐、虚线分组框、箭头与正交分支线，1:1 还原视觉并支持任意层数与流式渐进渲染。

## 先读（必读）

1. `AGENTS.md`：项目禁区（不改原版库源码、不碰 `packages/*`、`examples/studio/*`、不执行 git 写操作）。
2. `examples/ui-docs/app/components/openui-preview.tsx`、`examples/ui-docs/app/components/playground/playground.tsx`、`examples/ui-docs/app/data/openui-programs.ts`。
3. `examples/ui-docs/content/docs/meta.json`。

## 你只能动这些

- `docs/tasks/T003-ext-architecture-diagram.md`（新建 / 填写完成报告与状态）
- `docs/tasks/evidence/T003-*.png`（实机对照截图证据）
- `examples/ui-docs/**`（新增拓展组件、扩展库注册、文档页与 Playground 预设）

## 要做的事

1. **定义语义化拓展组件 `ArchitectureDiagram`**：
   - 新增 `examples/ui-docs/app/extensions/architecture-diagram.tsx`，使用 `@openuidev/react-lang` 的 `defineComponent` + `zod` 定义声明式参数（`title`、`layers`、`caption`），支持三类语义层：`node`（单居中节点）、`group`（虚线边框多列网格分组容器）、`row`（横向多节点分支层），并支持层间箭头/直线/正交多路分支线自动排版。
   - 视觉 1:1 对齐 ChatGPT 9.2 实测参数（暗色 `#212121` 卡片 / `1px solid rgba(255,255,255,0.15)` / `16px` 圆角、`#64748b`/`#94a3b8` 中性层、`#3b82f6` 蓝色高亮标题层、`#8b5cf6` 紫色分组子项、`#10b981` 绿色底层能力卡片，以及配套亮色模式自适应）。
   - 流式容错：当 `layers` 或 `items` 尚未流式输出完整时安全降级渲染，永不报错或白屏。
2. **使用官方 `library.extend()` 组装文档站扩展库**：
   - 新增 `examples/ui-docs/app/extensions/library.ts`，在不改动 `@openuidev/intelligent-ui-library` 原版源码的前提下，通过 `intelligentUiLibrary.extend(...)` 注册 `ArchitectureDiagram` 与 `Extensions` 分组。
   - 在 `openui-preview.tsx` 与 `playground.tsx` 中切换为使用该扩展库（同时保留 `LibraryStats` 清晰区分内置 52 原语与拓展组件数）。
3. **新增「拓展组件」文档目录与 9.2 基准演示页**：
   - 更新 `examples/ui-docs/content/docs/meta.json`，在「内置组件」下方新增「拓展组件」分组（`extensions`）。
   - 新增 `examples/ui-docs/content/docs/extensions/meta.json` 与 `architecture-diagram.mdx`，展示 1:1 复刻的 `AGENT SYSTEM ARCHITECTURE` 实时预览、亮/暗主题切换、OpenUI Lang 源码及参数说明。
   - 在 `openui-programs.ts` 注册 `ext-architecture-diagram` 预设，支持从文档页一键「在编辑器中打开」进入 `/playground?preset=ext-architecture-diagram` 实时修改验证。
4. **实机对照与验证**：
   - 运行 `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build`、`pnpm test`。
   - 浏览器实测 `/docs/extensions/architecture-diagram`（暗色 + 亮色）及 `/playground?preset=ext-architecture-diagram`（实时改文字/增删节点、Validation 0 错误、流式回放），保存截图到 `docs/tasks/evidence/T003-*.png`。

## 不要做的事

- 不修改 `packages/spec/**`、`packages/react/**`、`packages/skills/**`、`examples/studio/**`、`references/`、`docs/design.md` 或 `T001`/`T002`。
- 不修改 `@openuidev/intelligent-ui-library` 原版源码，只通过官方 `library.extend()` 拓展。
- 不使用写死的单张静态 SVG 图片充当组件——必须由语义数据动态排版生成。
- **不执行 git 提交**，也不执行 `checkout` / `restore` / `stash` / `reset`。

## 验收标准

1. `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build` 与 `pnpm test` 全部通过（0 错误，无回归）。
2. `/docs/extensions/architecture-diagram` 在左侧「组件分类 → 拓展组件」中正常显示并可点击打开，暗色模式渲染效果与 ChatGPT 9.2 截图在布局、配色、虚线框、箭头、正交三路分支、眉标与底部说明上高度一致，亮色模式同样清晰可读。
3. 点击「在编辑器中打开」进入 `/playground?preset=ext-architecture-diagram`，`Validation (0)` 通过，修改节点文字或增减节点后右侧架构图动态重排，流式回放无白屏报错。
4. 实机截图已保存至 `docs/tasks/evidence/T003-*.png`，完成报告填写完整且同步更新 GitHub 看板状态为 `待验收`。

## 完成报告

### 实现与范围

- 在 `examples/ui-docs/` 中通过 `@openuidev/intelligent-ui-library` 官方 `library.extend({ components: { add: [...] } })` 机制新增首个拓展组件 **`ArchitectureDiagram`**，未修改原版库、`packages/*` 或 `examples/studio/*` 任何源码：
  - `examples/ui-docs/app/extensions/architecture-diagram.tsx`：用 `defineComponent` + `zod` 定义声明式参数（`title`、`layers`、`caption`），支持 `node`（单层居中卡片）、`group`（虚线边框多列网格分组容器）与 `row`（横向多节点分支层）三类语义层以及 6 套语义色板（`neutral / blue / purple / green / amber / rose`）；前端自动计算对齐、虚线框、填充箭头及正交多路分支线，兼顾流式半成品容错与亮/暗双主题自适应。
  - `examples/ui-docs/app/extensions/library.ts`：导出 `docsLibrary`（52 个原版内置原语 + 拓展组件），并在 `openui-preview.tsx` 与 `playground.tsx` 中统一挂载，Playground 的 CodeMirror 6 Hover 签名提示、实时 `Validation`、`Tree AST`、`JSON` 与流式回放全部原生支持 `ArchitectureDiagram`。
  - 在文档侧栏「组件分类」下新增「拓展组件」分组（中英双语：`content/docs/extensions/{meta.json,meta.en.json,architecture-diagram.mdx,architecture-diagram.en.mdx}`），并在 `openui-programs.ts` 与 `program-titles.ts` 注册 `ext-architecture-diagram` 预设，1:1 复刻 ChatGPT 9.2 `Model–Harness 系统架构图`。

### 新增文件及依赖

- 无新增第三方 npm 依赖。
- 新增文件：
  - `examples/ui-docs/app/extensions/architecture-diagram.tsx`
  - `examples/ui-docs/app/extensions/library.ts`
  - `examples/ui-docs/content/docs/extensions/meta.json`、`meta.en.json`
  - `examples/ui-docs/content/docs/extensions/architecture-diagram.mdx`、`architecture-diagram.en.mdx`
- 修改文件：`examples/ui-docs/app/app.css`、`app/components/openui-preview.tsx`、`app/components/playground/playground.tsx`、`app/data/openui-programs.ts`、`app/data/program-titles.ts`、`content/docs/meta.json`、`content/docs/meta.en.json`。
- 截图证据：`docs/tasks/evidence/T003-arch-{dark,light,playground}.png`。

### 关键命令与逐条验收

1. `pnpm --filter @vizdown/ui-docs typecheck` → 通过（0 错误）。
2. `pnpm --filter @vizdown/ui-docs build` → 通过（中英双语 `/docs/extensions/architecture-diagram` 与 `/en/docs/extensions/architecture-diagram` 均成功预渲染）。
3. `pnpm test` → 通过（3 个测试文件、13/13 用例全绿）。
4. 实机浏览器对照验证：
   - 访问 `http://localhost:4174/docs/extensions/architecture-diagram`：左侧「组件分类 → 拓展组件」展开正常；暗色模式下与 ChatGPT 9.2 基准截图在卡片描边、眉标、节点配色、箭头、虚线框 2×2 分组、正交三路分支与底部说明上 1:1 匹配；切换浅色模式清晰可读。
   - 点击「在编辑器中打开」直达 `/playground?preset=ext-architecture-diagram`：`校验 0` 通过；在 CodeMirror 中动态新增第 4 张底层卡片 `Sandbox`，前端自动生成 4 路对称正交分支路径（`M170 243 V260 M44 260 H296 ...`），点击「返回文档」正常回跳。

### 保守处理、差异及遗留问题

- 严格遵守范围边界：仅改动 `examples/ui-docs/**` 与本卡相关证据文档，未触碰 `packages/*`、`examples/studio/*`、`references/` 或任何 git 写操作。
- 当前为首个拓展组件验证样本，后续可根据用户指令继续向 `app/extensions/` 追加更多拓展原语并在稳定后统一沉淀回 `@vizdown/spec` / `@vizdown/react`。

### 花费

- \$0（纯本地实现与浏览器验证，无任何 API 调用）。

## 验收记录

2026-12-11 合并关闭，不单独验收（用户同意）。ArchitectureDiagram 已在 T011 标为 deprecated，由 SemanticDiagram 取代，只为旧程序保留。代码已随 `6b6481e` 提交，后续改动以 T011 / T012 为准。
