# T002 — 在文档站升级集成大厂风格的 OpenUI Lang 在线渲染编辑器（Playground）

状态：验收通过　优先级：P0　执行者：Antigravity　前置：T001（已完成，待验收）
设计：[docs/design.md](../design.md)（D7、M1、M3）、[docs/workflow.md](../workflow.md)

## 一句话目标

在 `examples/ui-docs/` 文档站中新增独立的 `/playground` 在线渲染编辑器（参考大厂文档及 `thesysdev/openui` 官方 MIT Playground 实现，绝不手搓编辑器内核与分栏引擎），让用户可在浏览器内实时编写/修改 OpenUI Lang 代码、拖拽分栏、流式回放、查看实时语法校验与 AST 树，并支持从任意文档示例卡片一键跳入编辑。

## 背景

- 2026-12-08 用户在验收 T001 文档站后提出升级需求：「继续升级，做一个在线的渲染编辑器，很多大厂文档都有这样一个功能，明白我的意思吧，还是参考大厂，不要自己手搓」。
- 遵循 `AGENTS.md`「能直接复制开源项目代码就复制（保留版权声明），其次用成熟开源库，万不得已才手写」的原则：
  - 代码编辑器采用 **CodeMirror 6**（`@uiw/react-codemirror` + `@codemirror/language` / `state` / `view`，MIT），并直接复用 `thesysdev/openui`（MIT）官方 `docs/app/debug/lib/editor/{openui-lang.ts,hover.ts}` 语法高亮与 VS Code 风格组件悬浮签名提示。
  - 可拖拽分栏采用 **react-resizable-panels**（MIT，shadcn/ui、Vercel v0、OpenUI 官方同款）。
  - 渲染内核继续直接挂载未修改的 `@openuidev/intelligent-ui-library` 与 `@openuidev/react-lang` `<Renderer />`，解析与校验直接调用 `@openuidev/lang-core` 的 `createParser` / `enrichErrors`。

## 先读（必读）

1. `AGENTS.md`：项目禁区、开源复用规则与 git 禁令。
2. `docs/tasks/T001-fumadocs-ui-showcase.md`：已有 Fumadocs 文档站结构与 `openui.devtools.autoMount` 修复说明。
3. `examples/ui-docs/app/components/openui-preview.tsx`、`examples/ui-docs/app/data/openui-programs.ts`、`examples/ui-docs/app/routes.ts`、`examples/ui-docs/app/lib/layout.shared.tsx`。

## 你只能动这些

- `docs/tasks/T002-fumadocs-live-playground.md`（新建 / 填写完成报告与状态）
- `docs/tasks/evidence/T002-*.png`（实机截图证据）
- `examples/ui-docs/**`（新增 Playground 路由、编辑器组件、复用 MIT 模块、文档卡片入口与顶栏导航）
- `pnpm-lock.yaml`（仅因 `examples/ui-docs` 新增 MIT 依赖更新）

## 要做的事

1. **安装成熟开源编辑器与分栏依赖**：
   - 在 `examples/ui-docs` 安装 `@uiw/react-codemirror`、`@codemirror/language`、`@codemirror/state`、`@codemirror/view`、`react-resizable-panels`（全部 MIT）。
2. **复用 `thesysdev/openui`（MIT）官方编辑器核心模块（保留 MIT 版权声明）**：
   - `app/lib/editor/openui-lang.ts`：CodeMirror 6 OpenUI Lang 语法高亮器。
   - `app/lib/editor/hover.ts`：基于 `intelligentUiLibrary.toJSONSchema().$defs` 的悬浮组件签名与参数提示（Hover Tooltip）。
   - `app/components/playground/render-error-boundary.tsx`：渲染崩溃隔离边界，代码修改后自动恢复。
   - `app/components/playground/tree-panel.tsx`：可折叠 AST 组件树与 `$state` 声明检查器。
3. **搭建 `/playground` 大厂级双栏在线渲染编辑器（复用 Fumadocs 原生 `HomeLayout` 顶栏外壳）**：
   - **顶部工具栏**：20 套官方 `open-intelligent-ui` 预设模板切换、流式回放控制（播放/暂停/单步/重置 + 速度 `0.5× / 1× / 2× / 4×`）、视口宽度切换（`Full / 768px / 390px`）、预览主题切换（`Auto / Light / Dark`）、复制代码 / 分享链接（URL Hash 编码）/ 重置。
   - **左侧编辑区**：CodeMirror 6 编辑器（行号、语法高亮、自动换行、Hover 签名提示、随站点亮暗主题自动切换、流式回放时只读保护）。
   - **右侧多标签输出区**：
     - `Render`：原版 `@openuidev/intelligent-ui-library` + `<Renderer />` 实时渲染画布 + Action 日志与表单状态折叠区。
     - `Validation (N)`：基于 `@openuidev/lang-core` `createParser` + `enrichErrors` 的实时语法/Schema 校验列表。
     - `Tree`：实时 AST 组件树与 `$state` 变量查看器。
     - `JSON`：格式化 `ParseResult` JSON 视图。
4. **文档站无缝联动**：
   - 在 Fumadocs 顶部导航（`app/lib/layout.shared.tsx`）增加「文档」与「在线编辑器」入口，首页增加直达 Playground 按钮。
   - 在每个文档页的 `<OpenUIPreview />` 标题栏增加「在编辑器中打开」链接（跳转 `/playground?preset=<id>`）。
5. **实机验证与留证**：
   - `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build`、`pnpm test` 全部通过。
   - 浏览器实测硬刷新 `/playground`、实时改代码触发右侧重渲染、流式回放、切换 `Validation / Tree / JSON` 标签、从 `/docs/composition` 点击「在编辑器中打开」、亮/暗主题切换，保存截图到 `docs/tasks/evidence/T002-*.png`。

## 不要做的事

- 不改动 `packages/spec/**`、`packages/react/**`、`packages/skills/**`、`examples/studio/**` 或任何 `@openuidev/intelligent-ui-library` 原版源码。
- 不手搓代码编辑器（禁止用裸 `<textarea>` 充当编辑器）或手写分栏拖拽引擎。
- 不接入真实 LLM API，不产生 API 花费。
- 不修改 `docs/design.md`、`docs/ui-spec.md`、`docs/workflow.md` 或 `T001` 任务卡。
- `references/` 只读，不在里面装依赖或跑脚本。
- **不执行 git 提交**，也不执行 `checkout` / `restore` / `stash` / `reset`。

## 验收标准

1. `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build` 与 `pnpm test` 全部通过（0 错误，无回归）。
2. 直接访问/硬刷新 `http://localhost:4174/playground` 可正常打开，CodeMirror 6 语法高亮、组件 Hover 签名提示、左右拖拽分栏均可正常工作。
3. 在编辑器修改代码时，右侧原版 `<Renderer />` 实时更新，刻意输入语法错误时 `Validation` 标签实时显示错误数且页面不白屏崩溃；点击流式回放可看到逐块流式渲染。
4. 从 `/docs/composition` 等文档页的组件卡片点击「在编辑器中打开」可直接载入对应预设进入 `/playground`。
5. 实机截图已保存至 `docs/tasks/evidence/T002-*.png`，完成报告填写完整且同步更新 GitHub 看板状态为 `待验收`。

## 完成报告

### 实现与范围

- 在 `examples/ui-docs/` 升级集成大厂风格的独立在线渲染编辑器 `/playground`（复用 Fumadocs 原生 `HomeLayout` 顶栏外壳，不手搓代码编辑器与分栏拖拽引擎）：
  - **代码编辑器**：集成 **CodeMirror 6**（`@uiw/react-codemirror` + `@codemirror/language` / `state` / `view`），并直接复用 `thesysdev/openui`（MIT）官方 `openui-lang.ts` 语法高亮器与 `hover.ts` VS Code 风格组件悬浮签名提示（基于 `intelligentUiLibrary.toJSONSchema().$defs` 实时读取 52 个组件参数与说明），支持自动换行、括号匹配、行号与站点亮/暗主题同步。
  - **可拖拽双栏布局**：集成 **react-resizable-panels**（v4 `Group` / `Panel` / `Separator`），桌面端左右拖拽分栏、窄屏自动切上下分栏。
  - **顶部工具栏**：20 套官方 `open-intelligent-ui` 预设模板下拉切换、模拟大模型逐块流式回放（播放/暂停/单步/重置 + `0.5× / 1× / 2× / 4×` 倍速 + 分片进度）、视口宽度切换（`全宽 / 768px / 390px`）、预览主题切换（`Auto / Light / Dark`）、复制代码、URL Hash 分享链接（`#code=...`）与重置。
  - **右侧 4 标签检查器**：
    1. `Render 实时预览`：直接挂载未修改的 `@openuidev/intelligent-ui-library` `<ThemeProvider>` + `@openuidev/react-lang` `<Renderer />`，带 `RenderErrorBoundary` 崩溃隔离及运行时错误 / Action 日志 / 表单 `$state` 折叠检查区。
    2. `Validation (N)`：基于 `@openuidev/lang-core` `createParser` + `enrichErrors` 实时显示语句数、完整度、Root 类型、错误码与修复提示。
    3. `Tree AST`：复用 `thesysdev/openui`（MIT）`TreePanel`，支持逐层折叠查看组件树与 `$state` 声明。
    4. `JSON`：格式化 `ParseResult` 原始 JSON。
  - **文档联动**：在 Fumadocs 顶部导航新增「组件文档」「在线编辑器」入口，首页新增入口按钮，每个文档页的 `<OpenUIPreview />` 标题栏新增「在编辑器中打开」（跳转 `/playground?preset=<id>`）。

### 新增文件及依赖

- 新增依赖（均在 `examples/ui-docs/package.json`，全部 MIT；更新 `pnpm-lock.yaml`）：
  - `@uiw/react-codemirror@^4.25.14`
  - `@codemirror/language@^6.13.1`
  - `@codemirror/state@^6.7.6`
  - `@codemirror/view@^6.44.2`
  - `react-resizable-panels@^4.27.1`
- 新增文件：
  - `examples/ui-docs/app/lib/editor/openui-lang.ts`（复用自 `thesysdev/openui`，MIT，保留版权声明）
  - `examples/ui-docs/app/lib/editor/hover.ts`（复用自 `thesysdev/openui`，MIT，保留版权声明）
  - `examples/ui-docs/app/components/playground/render-error-boundary.tsx`（复用自 `thesysdev/openui`，MIT）
  - `examples/ui-docs/app/components/playground/tree-panel.tsx`（复用自 `thesysdev/openui`，MIT）
  - `examples/ui-docs/app/components/playground/validation-panel.tsx`（复用自 `thesysdev/openui`，MIT）
  - `examples/ui-docs/app/components/playground/editor-pane.tsx`
  - `examples/ui-docs/app/components/playground/use-playback.ts`
  - `examples/ui-docs/app/components/playground/playground.tsx`
  - `examples/ui-docs/app/routes/playground.tsx`
- 修改文件：`examples/ui-docs/app/routes.ts`、`app/lib/layout.shared.tsx`、`app/routes/home.tsx`、`app/components/openui-preview.tsx`、`app/app.css`。
- 截图证据：`docs/tasks/evidence/T002-playground-{dark,light,tree,validation}.png`。

### 关键命令与逐条验收

1. `pnpm --filter @vizdown/ui-docs typecheck` → 通过（0 错误）。
2. `pnpm --filter @vizdown/ui-docs build` → 通过（`/playground` 及全部文档路由静态预渲染完成）。
3. `pnpm test` → 通过（3 个测试文件、13/13 用例全绿，无回归）。
4. 实机浏览器验证（`http://localhost:4174/playground`）：
   - 硬刷新 `/playground` 正常加载，0 控制台错误；CodeMirror 6 OpenUI Lang 语法高亮、左右分栏、20 套预设切换正常。
   - 点击「流式回放」完成 197/197 分片渐进渲染；实时修改源码触发右侧 `<Renderer />` 即时更新，刻意输入未知组件 `UnknownCard("demo")` 后 `Validation (1)` 准确报错并给出可用组件提示且页面不崩溃。
   - 实测暗色与亮色主题切换、`Tree AST` 面板展开、从 `/docs/composition` 点击「在编辑器中打开」直达 `/playground?preset=analytics` 均正常。

### 保守处理、差异及遗留问题

- 严格遵守边界：未修改 `packages/*`、`examples/studio/*`、`references/`、`docs/design.md` 或任何 `@openuidev/intelligent-ui-library` 原版源码，未执行任何 git 写操作。
- 复用自 `thesysdev/openui`（MIT）的 5 个编辑器/面板模块已保留 MIT 版权声明；因本卡路径不含根目录 `THIRD_PARTY_NOTICES.md`，请验收时一并补充登记。

### 花费

- \$0（纯本地构建与前端实时解析渲染，无任何 API 调用）。

## 验收记录

### 第 1 次验收（2026-12-08，Claude）：**通过**

- 复跑：同 T001（typecheck、build、test 13/13）。
- 实机：在 `/docs/composition` 点「在编辑器中打开」，进入 `/playground?preset=analytics`，CodeMirror、分栏、实时渲染都正常，控制台没有错误。
- 采信报告：流式回放 197 分片、Hover 签名提示和 Tree / JSON 面板没有逐一复验。

转给后续卡的注意事项：
- 从 `thesysdev/openui` 复制的 5 个模块还没登记到根目录 `THIRD_PARTY_NOTICES.md`。那个文件目前混着 `examples/studio` 未提交的改动，提交时一并处理。
- T003 改了这些面板的文案（i18n），文件头的来源声明保留。
