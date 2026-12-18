# T005 — 重构为单一语义标准与统一渲染管线的 Semantic SVG 绘图引擎

状态：已完成（2026-12-11 合并关闭，不单独验收，见验收记录）　优先级：P0　执行者：Antigravity　前置：T004（已完成，待验收）
设计：[docs/design.md](../design.md)（D4、D7）、[docs/ui-spec.md](../ui-spec.md)

## 一句话目标

把 T004 中「30 种图各自一套数据结构、各自一套 JSX 渲染函数」的实现，彻底升级为真正统一的 **Semantic SVG Diagram System**：**一套通用语义标准（`layout` + `nodes` + `edges` + `groups` + `options`）→ 纯数学布局编译器（`compileScene` → 通用 `SceneGraph` IR）→ 单一统一 SVG 渲染引擎（`<SceneSvg />`）**，用同一套协议和同一套绘制系统画出全部 30 种图与 8 套视觉主题，大幅降低 LLM 输出与后续 Skills 编写成本。

## 背景

- 2026-12-08 用户验收 T004 后提出关键架构升级要求：「能不能进一步优化语义系统和绘制系统，用一套标准，绘制出所有图形，这才是 svg 的意义呀」。
- 痛点分析：
  - 旧版 30 种图有 30 种互不兼容的 `data` 结构（`levels` / `layers` / `modules` / `spokes` / `actors` / `entities` / `milestones` / `stages`…），LLM 和开发者记忆负担极重，且无法在同一张图内自由混用形状（如在架构图里同时放圆柱数据库、菱形判断、虚线分组）。
  - 旧版 30 个渲染函数各自拼装 SVG 元素，导致连线风格、圆角、阴影与主题能力难以一致扩展。
- 升级后三层完全正交解耦：
  1. **统一语义标准（`DiagramSpec`）**：所有图形共用 `layout`、`nodes[]`（支持 `box / pill / circle / diamond / cylinder / table / class / actor / neuron-layer` 形状）、`edges[]`（支持实线/虚线、箭头/空心继承三角/权重流带）与 `groups[]`（虚线边界、实线边界、横向泳道）。
  2. **统一布局编译器（`compileScene(spec) => SceneGraph`）**：纯 TypeScript 几何计算，无 JSX，将统一语义输入编译为同一套标准场景图（`guides`、`groups`、`edges`、`nodes`、`overlays`）。
  3. **单一统一 SVG 绘制器（`<SceneSvg />`）**：整套系统只有这一个 SVG 渲染器，统一消费 `SceneGraph` + 8 套视觉主题 + 样式覆写。

## 先读（必读）

1. `AGENTS.md`：项目禁区（不改原版库源码、不碰 `packages/*`、`examples/studio/*`、不执行 git 写操作）。
2. `examples/ui-docs/app/extensions/diagram/{themes.ts,semantic-diagram.tsx,diagram-studio.tsx,diagram-themes-gallery.tsx}`。
3. `examples/ui-docs/app/data/diagram-programs.ts`、`examples/ui-docs/app/extensions/architecture-diagram.tsx`。

## 你只能动这些

- `docs/tasks/T005-unified-semantic-svg-engine.md`（新建 / 填写完成报告与状态）
- `docs/tasks/evidence/T005-*.png`（实机截图证据）
- `examples/ui-docs/**`（重构 `app/extensions/diagram/**`、`app/extensions/architecture-diagram.tsx`、`app/data/diagram-programs.ts`、拓展文档说明）

## 要做的事

1. **定义统一语义协议与通用 `SceneGraph` IR（`app/extensions/diagram/schema.ts`）**：
   - 定义一套覆盖全部 30 种图的统一语义结构：`layout`（16 种正交布局模式）、`nodes[]`、`edges[]`、`groups[]`、`options`。
   - 定义通用几何中间表示 `SceneGraph`：`width`、`height`、`guides`（坐标轴、刻度线、生命线、泳道底板）、`groups`（自动包络分组框）、`edges`（路径、贝塞尔、流带、标签）、`nodes`（坐标、尺寸、形状、内容）、`overlays`（交集与轴标）。
2. **实现纯数学统一布局编译器（`app/extensions/diagram/layout.ts`）**：
   - 零 JSX，将任意 `DiagramSpec` 编译为 `SceneGraph`，支持全部 16 种布局：`hierarchy`（自上而下分层 + 自动分组包络）、`flow`（自左向右拓扑分层 DAG/流程/状态机/ER）、`stack`（通栏堆叠分层）、`radial`（中心辐射/知识图谱）、`cycle`（循环闭环）、`lanes`（横向泳道）、`sequence`（时序生命线与消息）、`tree`（递归树）、`mindmap`（左右发散思维导图）、`mesh`（网状全互联）、`neural`（多层神经网络全连接）、`timeline`（水平里程碑轴）、`gantt`（时间刻度甘特条）、`funnel`（渐缩漏斗梯形）、`quadrant`（十字四象限）、`venn`（2/3 圆集合交集）、`sankey`（按权重比例流带）。
3. **实现单一统一 SVG 渲染引擎（`app/extensions/diagram/scene-svg.tsx`）**：
   - 用一套统一绘制代码渲染 `SceneGraph` 的全部形状、连线路由（正交/贝塞尔/直线/曲线弧/桑基流带）、箭头（实心/空心继承三角/无箭头）、虚线分组、8 套视觉主题与实时样式覆写。
   - 删除 T004 中分散的 5 个 `renderers/*.tsx` 文件，全部统一走 `compileScene → SceneSvg`。
   - 同步让 `ArchitectureDiagram` 也编译为统一 `DiagramSpec` 并走同一套 `compileScene → SceneSvg` 绘制，消除双套绘制逻辑。
4. **全量迁移 30 套示例、Style Studio 与文档说明**：
   - 重写 `app/data/diagram-programs.ts` 中全部 30 套 OpenUI Lang 预设，全部使用同一套 `SemanticDiagram(layout, nodes, edges?, groups?, options?)` 标准语法（每一套均通过 `@openuidev/lang-core` 校验 0 错误）。
   - 更新 `diagram-studio.tsx` 与 `diagram-themes-gallery.tsx` 直接驱动统一 `DiagramSpec`，并更新 `content/docs/extensions/semantic-diagrams/index{.mdx,.en.mdx}` 说明统一四要素协议（中文站纯中文、英文站纯英文）。
5. **全量验证与留证**：
   - 编写/执行脚本逐一校验全部 30 套预设经 `@openuidev/lang-core` `createParser` 均为 0 错误且 `compileScene` 输出有效 `SceneGraph`。
   - 运行 `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build`、`pnpm test`。
   - 浏览器实测文档页（中文纯中文、英文纯英文）、样式配置器与在线编辑器实时编辑统一语法，保存截图到 `docs/tasks/evidence/T005-*.png`。

## 不要做的事

- 不改动 `packages/*`、`examples/studio/*`、`references/`、`docs/design.md`、`T001`–`T004` 或任何 `@openuidev/intelligent-ui-library` 原版源码。
- 不在中英文界面中混杂双语标题。
- 不执行 git 提交、checkout、restore、stash 或 reset。

## 验收标准

1. `pnpm --filter @vizdown/ui-docs typecheck`、`pnpm --filter @vizdown/ui-docs build` 与 `pnpm test` 全部通过（0 错误，无回归）。
2. 旧的 5 个分散渲染器（`renderers/*.tsx`）已完全移除，全部 30 种图与 9.2 基准图统一经过 `DiagramSpec → compileScene → SceneSvg` 单一管线绘制。
3. 全部 30 套 OpenUI Lang 预设使用同一套 `(layout, nodes, edges?, groups?, options?)` 语义协议，经真实 `@openuidev/lang-core` 校验全部 30/30 为 0 错误。
4. 实机浏览器验证中英文双语文档页、8 套主题、样式配置器及在线编辑器实时编辑（含混用圆柱/菱形/分组）全部正常，截图存至 `docs/tasks/evidence/T005-*.png`，看板状态同步为 `待验收`。

## 完成报告

### 架构升级总结

已将 T004 中「30 套独立数据结构 + 5 个分类 JSX 渲染器」彻底重构为真正的单一语义标准与统一渲染管线：

```text
统一语义标准 (DiagramSpec) ──▶ 纯数学布局编译器 (compileScene) ──▶ 通用几何 IR (SceneGraph) ──▶ 单一统一 SVG 渲染器 (<SceneSvg />)
```

1. **统一语义标准（`examples/ui-docs/app/extensions/diagram/schema.ts`）**：
   - 全部 30 种图与 9.2 架构基准图统一使用唯一协议：`SemanticDiagram(layout, nodes, edges?, groups?, options?)`。
   - 支持 **17 种正交布局模式**（`hierarchy`、`flow`、`stack`、`radial`、`cycle`、`lanes`、`sequence`、`tree`、`mindmap`、`mesh`、`neural`、`timeline`、`gantt`、`funnel`、`quadrant`、`venn`、`sankey`）与 **9 种语义节点形状**（`box`、`pill`、`circle`、`diamond`、`cylinder`、`table`、`class`、`actor`、`trapezoid`），支持在任意布局中自由混用形状、虚实线分组框、残差跳过弧（`curve: "skip"`）、空心 UML 继承三角（`arrow: "hollow"`）与桑基流带权重（`weight`）。
2. **纯数学布局编译器（`examples/ui-docs/app/extensions/diagram/layout.ts`）**：
   - 零 JSX，将任意 `DiagramSpec` 编译为唯一通用几何中间表示 `SceneGraph`（`guides`、`groups`、`edges`、`nodes`、`overlays`）。
   - 内置语义排版规则：自动拓扑分层防环、UML 空心继承边自动将父类排在上方并向上指、循环闭环精确节点包围盒锚点、带标签流程列自动扩距与圆形节点边界精确对齐、四象限外置坐标轴防遮挡。
3. **单一统一 SVG 渲染引擎（`examples/ui-docs/app/extensions/diagram/scene-svg.tsx`）**：
   - 删除了全部旧版分类渲染器（`app/extensions/diagram/renderers/*` 与 `primitives.tsx`），全站只有 `<SceneSvg />` 这一个矢量绘制器，统一承载 8 套视觉主题与实时样式覆写（强调色、圆角、透明度、描边粗细、正交/贝塞尔/直线路由）。
   - `ArchitectureDiagram`（`app/extensions/architecture-diagram.tsx`）也改为 `toUnifiedSpec()` 编译为统一 `DiagramSpec` 后经同一管线渲染，彻底消除双套绘制代码。
4. **30 套预设单一数据源与双语文档同步**：
   - 新增 `app/data/diagram-presets.ts` 作为 30 套 `DiagramSpec` 单一数据源并提供 `serializeSpecToOpenUI()`；`app/data/diagram-programs.ts` 自动生成全部 30 套 OpenUI Lang 源码。
   - 同步更新 `diagram-studio.tsx`、`diagram-themes-gallery.tsx` 及 `content/docs/extensions/semantic-diagrams/index{.mdx,.en.mdx}`，严格保持中文站纯中文、英文站纯英文。

### 验证结果

- `pnpm --filter @vizdown/ui-docs typecheck`：通过（0 错误）。
- `pnpm --filter @vizdown/ui-docs build`：通过（全部中英文静态路由预渲染成功）。
- `pnpm test`：通过（3 个测试文件，13/13 全部通过）。
- 30 套预设自动化解析与编译校验（`@openuidev/lang-core` `createParser(docsLibrary.toJSONSchema())` + `compileScene`）：**30/30 解析 0 错误、17 种布局编译 0 错误**。
- 实机浏览器（Chrome）逐页检查 `/docs/extensions/semantic-diagrams`、`/en/docs/extensions/semantic-diagrams`、全部 5 个分类页（30 张图 + 9.2 基准图）、`样式配置器` 与 `/playground?preset=diag-04-microservices`：控制台 0 报错，并针对视觉检查发现的 4 处几何细节（09 循环弧锚点、18 类图父类置顶向上继承、17/19/23 带标签流图列距与圆节点边界、28 四象限右轴标签边距）完成精细打磨并二次复检通过。

### 截图证据

- [T005-unified-overview.png](./evidence/T005-unified-overview.png)（统一三层管线概览页，纯中文）
- [T005-unified-structure.png](./evidence/T005-unified-structure.png)（结构与关系类 13–18，含 ER 与父类置顶 UML 类图）
- [T005-unified-algorithms.png](./evidence/T005-unified-algorithms.png)（数据流与算法类 19–24，含 DFD 圆形边界、RAG 双管道、Transformer 残差弧、FSM）
- [T005-unified-playground.png](./evidence/T005-unified-playground.png)（在线编辑器统一 `SemanticDiagram` 语法实时渲染与 0 校验错误）

## 验收记录

2026-12-11 合并关闭，不单独验收（用户同意）。本卡产出的 SemanticDiagram 已并入 T011 的拓展目录（beta），文档、四态和行为按 T011 的规范统一，由 T011 的验收覆盖。代码已随 `6b6481e` 提交，后续改动以 T011 / T012 为准。
