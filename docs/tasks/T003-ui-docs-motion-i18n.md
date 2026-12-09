# T003 — 文档站可中英切换，从文档卡片展开进入编辑器

状态：已完成　优先级：P1　执行者：Claude　前置：T001、T002（实测通过，待提交）
设计：[docs/ui-spec.md](../ui-spec.md)、计划见本卡「要做的事」

## 一句话目标

在 `examples/ui-docs` 里，点文档页任一演示卡片的「在编辑器中打开」，这张卡平滑展开成编辑器右侧渲染区；站点能一键在全中文和全英文之间切换；演示卡片和编辑器页的显示更清爽。

## 背景

2026-12-08 用户看着 `/docs` 截图提出：「帮我优化一下 UI 交互动效，特别是文档页切换到编辑器页，然后就是显示效果优化，加一个多语言切换按钮，要么全中文要么全英文」。追问后确认：

- 翻译范围：界面文字和文档正文（含示例标题）；卡片里渲染的示例数据保持原版英文，组件名和代码不翻。
- 转场：卡片展开成编辑器渲染区。
- 显示优化：演示卡片外观、编辑器页布局。

## 你只能动这些

- `examples/ui-docs/**`（`app/data/openui-programs.ts` 和从 openui 复制的编辑器模块只引用、不改）
- 本卡、`docs/tasks/evidence/T003-*`

## 要做的事

1. Fumadocs i18n：`zh` 默认无前缀，`en` 用 `/en` 前缀；布局自带语言切换；MDX 和 meta 补 `.en` 版本；组件文字走 `{ zh, en }` 字典；示例标题另建中文表。
2. 转场：React Router `<Link viewTransition>` 加 View Transitions 共享元素；编辑器加「返回文档」，返回时卡片收回；`prefers-reduced-motion` 时关闭。
3. 演示卡片：分段主题切换、背景跟随 token、源码区可折叠并带高亮和复制、提示条样式统一。
4. 编辑器页：工具栏分两组并在窄屏收纳、高度跟随导航、标签滑动指示、编辑器骨架屏、回放进度条、视口设备框。

## 不要做的事

- 不改 `packages/*`、`examples/studio/*`。
- 不翻译示例程序里的数据；不改 `openui-programs.ts`。
- 不引入动画库或 i18n 库。
- `og` 图和 `llms.txt` 只做中文。

## 验收标准

1. `pnpm --filter @vizdown/ui-docs typecheck`、`build`，根目录 `pnpm test` 通过。
2. 实测：从 `/docs/composition` 打开编辑器，看到卡片展开；返回时卡片收回。截图存 `evidence/T003-*`。
3. 实测：在 `/docs/*` 和 `/playground` 切换语言后仍停留在当前页；中文页没有英文界面文字，英文页没有中文（示例数据、代码除外）；硬刷新 `/en/docs`、`/en/playground` 正常。
4. 亮暗主题、390px 窄屏下布局正常。

## 完成报告

### 实现与范围

- **中英切换**：用 Fumadocs 自带 i18n（`app/lib/i18n.ts`）。中文是默认语言、无前缀，英文在 `/en` 下；路由用显式的 `en/...` 镜像，不用可选参数，这样预渲染能自动覆盖英文页。语言按钮由布局自动显示。切换时用自定义的 `onLocaleChange` 保留当前页的查询参数和哈希（`?preset=`、`#code=`）。Fumadocs 自带的界面文字（搜索、目录、侧边栏、主题等）补了中文翻译。组件里的文字放在 `app/lib/messages.ts` 的 `{ zh, en }` 字典里。示例标题和说明的中文放在 `app/data/program-titles.ts`，`openui-programs.ts` 没动。8 篇 MDX 和 2 个 meta 各补了 `.en` 版本，中文稿里夹杂的英文说明也改成了纯中文。
- **卡片展开转场**：「在编辑器中打开」使用 `<Link viewTransition prefetch="intent">`，点击时只给当前这张卡的渲染区设置 `view-transition-name: openui-stage`，编辑器渲染区固定使用同一个名字。编辑器左栏从左侧滑入，工具栏淡入。编辑器新增「返回文档」：带 `viewTransition` 回到来源页并定位到 `#preview-<id>`，卡片收回原位。设置了 `prefers-reduced-motion` 时关闭全部动效。
- **演示卡片**：标题加说明两行；主题切换改成带滑块的分段控件；渲染区背景跟随预览模式，切换有过渡；源码区高度可折叠，懒加载只读 CodeMirror 高亮，带复制按钮；动作提示条、错误条统一样式。
- **编辑器页**：工具栏收成一行（返回、示例、回放 | 预览宽度、主题、复制、分享、重置）；`xl` 以下宽度把视图选项收进「更多」菜单，`md` 以下再收分享和重置；图标按钮统一 28px；输出标签带滑动下划线和校验数徽标，切换时淡入；编辑器加载前显示骨架屏；回放时标签栏底部有进度条；768 / 390 视口显示设备框，宽度变化有过渡。

### 新增文件及依赖

- 无新依赖。
- 新增：`app/lib/{i18n,messages,use-document-theme}.ts`、`app/data/program-titles.ts`、`app/components/{segmented,code-view}.tsx`、`content/docs/**/*.en.mdx`、`content/docs/**/meta.en.json`、`docs/tasks/evidence/T003-*.jpg`。
- 修改：`app/routes.ts`、`app/root.tsx`、`app/app.css`、`app/lib/{layout.shared.tsx,source.ts,shared.ts}`、`app/routes/{home,docs,playground,not-found,search,og.docs}.ts(x)`、`app/components/openui-preview.tsx`、`app/components/playground/*.tsx`、`react-router.config.ts`、中文 MDX 和 meta。

### 关键命令与逐条验收

1. `pnpm --filter @vizdown/ui-docs typecheck` 0 错误；`build` 成功，`/en`、`/en/playground` 和 9 个 `/en/docs/*` 都已预渲染；根目录 `pnpm test` 13/13 通过。
2. 转场：在页面里包装 `document.startViewTransition` 记录动画。前进时出现 `::view-transition-group(openui-stage)`（old 和 new 两张图）、`new(openui-editor)`、`new(openui-toolbar)`；返回时出现 `openui-stage` 的 old 和 new、`old(openui-editor)`，URL 是 `/docs/composition#preview-analytics`，页面停在这张卡上。800ms 后共享名称已清除。截图工具抓不到过渡中的帧，所以证据是这组动画记录。
3. 语言：在 `/playground?preset=analytics` 切到 English，停在 `/en/playground`；在 `/en/playground?preset=text` 切回中文，得到 `/playground?preset=text`，`<html lang>` 跟着变。文本审计（跳过渲染区、代码和编辑器）：英文编辑器页、英文文档页没有中文；中文编辑器页只剩 `JSON`、包名、`GitHub` 三个专有名词。直接打开 `/en/docs/components/text`、`/en/playground` 都正常。
4. 浅色主题卡片和展开的源码区、375px 窄屏的「更多」菜单、390 视口的设备框都已截图（`evidence/T003-*`）。

### 保守处理、差异及遗留问题

- 编辑器高度保留 `calc(100dvh - 3.5rem)`：Fumadocs 首页导航栏固定为 `h-14`，没有对应的 CSS 变量。
- 校验面板里的错误信息和提示由 `@openuidev/lang-core` 生成，是英文，算作程序数据，没有翻译。
- OG 图只生成中文页；`llms.txt` 由 Fumadocs 原生支持，两种语言都输出。
- `prefers-reduced-motion` 只核对了 CSS 规则，没有在系统里实际开启测试。
- 从 openui 复制来的 `validation-panel`、`tree-panel`、`render-error-boundary`、`editor-pane` 为了 i18n 改了文案部分，文件头的来源声明保留。

### 花费

- 0（本地构建与浏览器实测）。

## 验收记录

### 第 1 次验收（2026-12-08，Claude）：**通过**

- 复跑：同上第 1 条。
- 实机：同上第 2–4 条，均为本次在内置浏览器里实际操作。
