# T010 — 同一套通用积木能换领域复用、能在一个区块里联动，在文档站可以亲手验证

状态：验收通过　优先级：P0　执行者：Claude（实现）、Codex（第 1–4 次验收）、Antigravity（第 5 次验收）　前置：T009（验收通过）
设计：[docs/design.md](../design.md)（D3、D4、D5、D6、D9、D10）、[docs/ui-spec.md](../ui-spec.md)、[T009 主报告](../research/composable-genui.md)（方案 A）

## 一句话目标

在文档站加一页「可组合原型」：用两个新积木 `Plot`、`Meter`，加上一个新函数 `@Json`，配合 OpenUI 现有的布局、控件和 `$状态`，写出三个程序。

- 并发 Agent 模拟器：41 号原题。
- 电商折扣测算：同一套积木换一个领域，不为它新加任何组件。
- Agent 配置联动：T008 的 15、16、24 三块写在一个程序里，共用状态。

三个程序都能在编辑器里修改，也能流式回放。用户拖滑块、改输入，就能亲眼确认「换领域不加组件」和「同区块联动」都成立。

## 背景

- 2026-12-09，用户指出现有做法把 ChatGPT 的整体图文交互拆成了一个个固定组件，效率低、表达受限。随后开 T009 调研，结论是推荐方案 A，见 [composable-genui.md](../research/composable-genui.md)。
- 同日用户批准（原话「批准，开原型卡」）。范围按 T009 建议收窄：只做模拟器原题、电商折扣、T008 配置联动三题；交互只开放帮助阅读的本地操作。
- 新旧写法并行，旧的 167 个示例和入口全部保留，本卡不迁移任何旧程序。
- 盲测不在本卡范围，原型就绪后由用户另行批准经费。

## 先读（必读）

1. `AGENTS.md`、`docs/design.md`、`docs/ui-spec.md`、`docs/workflow.md`。
2. `docs/research/composable-genui.md`：「三个方案共用的底线」「方案 A」两节。
3. `docs/research/composable-genui/examples.md`：本卡三个程序的设计稿和 token 基线，以它为起点实现。
4. `docs/research/composable-genui/follow-up.md`：共享状态、流式截断、Zod 校验的实测结论。
5. `examples/ui-docs/app/extensions/library.ts`：扩展注册方式。函数用 `extend({ functions: { add } })`，签名见 `@openuidev/lang-core` 的 `defineFunction`、`LibraryExtension`。
6. `examples/ui-docs/app/extensions/charts/interactive-chart.tsx`：
   - `ArcGauge`，是 `Meter` 的复用起点；
   - 41 号模拟器分支，是行为基准；
   - ECharts 的加载、主题和导出方式。
7. `examples/ui-docs/app/extensions/charts/compile-option.ts`、`themes.ts`：现有的 ECharts 编译和亮暗主题。
8. `examples/ui-docs/app/extensions/genui/`：`CopyButton`、`ClearOnChange`。
9. `examples/ui-docs/app/data/openui-programs.ts`、`program-titles.ts`、`content/docs/extensions/`：示例注册、标题和分类页结构。

## 你只能动这些

- `examples/ui-docs/app/extensions/compose/**`（新建：`Plot`、`Meter`、`@Json` 及其 Schema）
- `examples/ui-docs/app/extensions/library.ts`（注册）
- `examples/ui-docs/app/data/compose-programs.ts`（新建）及 `openui-programs.ts`、`program-titles.ts`（注册三个程序）
- `examples/ui-docs/content/docs/extensions/composable/**`（新建，中英文各一页）及 `extensions/meta.json`、`meta.en.json`
- `examples/ui-docs/app/lib/messages.ts`（如需新增界面文案）
- 对应测试：`examples/ui-docs/app/extensions/compose/*.test.ts`、`app/data/compose-programs.test.ts`
- `docs/tasks/T010-composable-prototype.md`、`docs/tasks/evidence/T010-*`
- 第 1 次验收后经用户批准追加：`examples/ui-docs/app/components/openui-preview.tsx`、`examples/ui-docs/app/components/playground/playground.tsx` 及新建的 `playground/stream-tail.ts`（只为修预渲染按 0 计算和流式半截值）

## 要做的事

1. **`Meter({label, value, max, min?, unit?, tone?})`**：单值码表。
   - 从现有 `ArcGauge` 通用化，几何、配色、字号全部由前端决定。
   - `value` 超出范围时，弧线截在两端，读数显示真实值。
   - `tone` 只接受 `neutral`、`success`、`warning`、`danger` 四个语义值，不填为 `neutral`。
   - 放进 `Grid` 时可以多个并排。
2. **`Plot({title?, xLabel?, yLabel?, unit?, layers})`**：首批只做曲线加定位点所需的子集。
   - `layers` 为 1 到 3 层。每层字段为 `mark`、`data`、`x`、`y`，以及可选的 `xType`、`role`。
     - `mark` 只支持 `line`、`area`、`point`、`rule`。`rule` 画水平阈值线，用 `y` 字段给值。
     - `data` 是行对象数组，最多 500 行。
     - `x`、`y` 填行对象里的字段名。
     - `xType` 取 `number` 或 `category`。
     - `role` 取 `highlight`，用于定位点的强调样式。
   - 底层用现有 ECharts 加载方式和亮暗主题；坐标轴刻度、颜色和尺寸由前端决定。
   - 环形图、柱图等不在本卡范围，用 OpenUI 原生 `Chart`。
3. **`@Json(value)`**：纯函数，把值序列化成两空格缩进的 JSON 字符串。
   - 输入超过 64 KB，或出现循环引用时，返回空字符串，不抛错。
   - 用 `defineFunction` 注册。
4. **Schema 收紧（D4）**：三个新增项都用严格对象 Schema，未知字段报错。
   - 数值必须是有限数，拒绝 `NaN` 和 `Infinity`。
   - 不接受任何颜色、像素、坐标、CSS 或 HTML 字段。
   - 校验失败时，在组件位置显示简短的错误说明，不影响同一区块里的其他部件。
5. **流式与缺数据（D5）**：
   - 数据未到齐时（`value` 或 `data` 为空、undefined、非有限数），`Meter` 和 `Plot` 显示占位骨架，**不显示按 0 算出的读数或曲线**。
   - 用编辑器的流式回放逐块检查三个程序。
6. **三个程序**（`app/data/compose-programs.ts`，id 依次为 `compose-01-concurrency`、`compose-02-discount`、`compose-03-config`；中英文各一版）：
   - **01 并发模拟**：按 examples.md 第 1 节的设计稿实现，读数与现 41 号一致：
     - 并发 8 时为 110 ms、31%、36%；并发 32 时为 590 ms、89%、80%；
     - 加一条 400 ms 的 `rule` 阈值线；
     - 状态徽标超阈值时显示「负载异常」，否则「负载正常」。
   - **02 电商折扣**：按第 2 节实现，与 01 用的组件集合完全相同。
     - 读数：折扣 10% 时成交价 ¥270、单件毛利 ¥30；折扣 40% 时 ¥180、−¥60。
     - 两个码表改成「毛利率」和「成交价占标价比」，避免两个码表互为补数。毛利率为毛利除以成交价，可以为负，码表截在 0，读数显示真实值。
   - **03 配置联动**：按第 3 节实现，Agent 名称、任务提示词和配置面板写在一个程序里。
     - 改名称或任务，配置预览立即同步。
     - 改任意字段都会清除「已确认」。
     - 「恢复默认」一次复原全部字段。
     - 复制得到的 JSON 与预览一致。
7. **文档页**（`content/docs/extensions/composable/`）：一页，中英文各一份，排在「生成式交互组件」之后。
   - 先用两三句话说明这页在验证什么：同一套积木换领域、同区块联动。
   - 然后依次放三个 `<OpenUIPreview>`。每个下面写一句「看点」，比如「拖动滑块，码表、读数和曲线上的点同步变化」。
   - 最后列出 `Plot`、`Meter`、`@Json` 的参数表。
8. **测试**：
   - 新增项的 Schema 测试：合法输入通过；以下输入全部被拒，并各有用例：未知字段、颜色字段、`NaN`、`layers` 超过 3 层、`data` 超过 500 行。
   - 三个程序的中英文版都能被解析器 0 错误解析。
   - 用 OpenUI 的求值接口算出 01、02 在默认值和极值下的读数，断言与第 6 步给出的数字一致。
   - `@Json`：正常对象、超限输入、循环引用三种情况。
   - 截断测试：把每个程序按字符逐步截断，每个前缀都能解析且不抛错；`Meter`、`Plot` 收到缺失值时走占位分支。

## 不要做的事

- 不改 `packages/*`、`examples/studio`、`references/`，不改 `docs/design.md`。是否把原语移进 `packages/spec`，等盲测后再定。
- 不修改或 patch `@openuidev/*`，不写新的解析器或运行时（D3、D9）。
- 不迁移、不删除旧的 167 个示例，也不改 `InteractiveChart`、`SemanticDiagram`、`MermaidDiagram` 的行为。
- `Plot` 不做第 2 步以外的标记，也不做双轴、堆叠、环形、导出菜单。
- 不做跨围栏、跨消息的状态共享。
- 不做模型盲测，不发生任何付费调用。
- 不执行 git 提交，不执行 checkout / restore / stash / reset。

## 验收标准

1. 在 `examples/ui-docs` 下 `pnpm typecheck` 通过；根目录 `pnpm test` 全部通过，并包含第 8 步的新测试；`pnpm --filter @vizdown/ui-docs build` 通过。
2. `/docs/extensions/composable` 和 `/en/docs/extensions/composable` 能打开，侧边栏位置正确，控制台没有报错。
3. 实测 01：
   - 拖滑块到 8 和 32，码表、延迟读数、曲线定位点同步，数值与第 6 步一致；
   - 超过 400 ms 时徽标变成「负载异常」；
   - 「恢复默认」回到 8。
4. 实测 02：读数与第 6 步一致；源码里没有任何为电商新加的组件，用到的组件集合与 01 相同。
5. 实测 03：
   - 在名称框改名，配置预览同步；
   - 改任意字段后「已确认」消失；
   - 「恢复默认」全部复原；
   - 复制得到的 JSON 与预览一致。
6. 流式回放三个程序，逐块观察，没有出现按 0 计算的读数或曲线，也没有白屏或报错。截图存到 `evidence/T010-*`。
7. 亮色、暗色、手机宽度（390px）下三个程序都正常，截图存档。
8. 在完成报告里列出三个程序的 token 数（`o200k_base`，口径同 T009），并与 T009 examples.md 里的设计稿对比，说明差异原因。
9. 与开工时的 `git status` 快照相比，只新增或修改了「你只能动这些」里的路径。开工时工作区已有的其他改动保持原样。

## 完成报告

第 1、2、3 次验收结论都是「需返工」，下面是三轮返工后的完整报告。逐项返工说明见本节末尾「第 1 次返工」「第 2 次返工」「第 3 次返工」。

### 实现与范围

- **`Meter`、`Plot`**（`app/extensions/compose/components.tsx`）：都用 `defineComponent` 注册，只有一个位置参数 `spec`，写法为 `Meter({...})`、`Plot({...})`。
  - `Meter` 从 `ArcGauge` 通用化而来：半圆 SVG，`pathLength` 100。超出范围时弧线截在两端，读数显示真实值。`tone` 映射到主题 token 的 positive、warning、negative 颜色。
  - `Plot` 沿用 ECharts 懒加载和亮暗 token。图层和坐标轴不变时，只用 `replaceMerge: ['series']` 更新，拖滑块时定位点平滑移动。
    - 纵轴取包含 0 和全部数据的整齐刻度（全负数据也显示 0 基线）；跨度小到无法分刻度时（平直数据或 `1e-323` 这样的极小数）退回单位区间；数值横轴优先选能整除的间隔，最后一个刻度就是最大值。
    - 高度固定 220。
    - 有数据可画时才渲染画布容器；容器有实际宽高后才初始化 ECharts，异步载入 ECharts 后再确认一次尺寸。
- **`@Json`**（`json-function.ts`）：用 `defineFunction` 注册，参数对象是 `z.strictObject`。输出两空格缩进；UTF-8 字节数超过 64 KB、有循环引用或无法序列化时返回 `""`。
- **校验**（`schema.ts`）：
  - Schema 全部用 zod `strictObject`，未知字段报错；数值必须是有限数，且在 ±1e15 以内，保证量程、比例和刻度运算不溢出。
  - `Plot` 还检查：非 `rule` 层必须有 `x`；每行都有 `x`、`y` 字段；`y` 必须是数字，`x` 必须是数字（`xType: "category"` 时可为字符串）；`rule` 层最多一行，空数组表示这一层没有数据；层数 1–3；每层最多 500 行。只有一条阈值线的图也是合法的图。
  - 组件对外声明的参数是 `spec: z.unknown().optional()`。OpenUI 在解析阶段做静态类型检查，参数字面量类型不对的组件会被直接删掉，`layers: ["wrong"]` 也会被悄悄清成空数组，组件根本收不到原始参数。所以严格校验全部在组件里做，签名写进组件描述，`library.prompt()` 仍能给出完整字段和类型。
- **三种状态**（`checkMeter`、`checkPlot`，第二个参数是 `useIsStreaming()`）：
  - 流式中，缺值或还没通过校验 → `pending`，显示骨架。
  - 流式结束，读数或数据行确实为空（包括引用了不存在的语句），并且已给出的其他字段都合法 → `empty`，显示「暂无数据」。缺值同时有非法字段时报错，不显示为空；只校验已给出的字段，不为缺的字段编造值。流式中，数据数组还没到的图层让整张图等待，显式的空数组不会挡住其他有数据的图层。
  - 流式结束，`spec` 不合法 → `invalid`，在组件位置显示一行错误说明，颜色取主题 token 的 negative。
  - 同一块里的其他部件不受影响。
- **预渲染与首帧**：OpenUI 的 `Renderer` 在 effect 里才初始化 `$状态`，所以预渲染 HTML 和首帧都是按空状态算出的值。
  - `OpenUIPreview` 与 Playground 只在客户端挂载 `Renderer`，挂载前显示同高骨架；第一次 `onParseResult` 回调（与初始化状态同一轮 effect）之后才显示。
  - Playground 的就绪标记放在随 `Renderer` 一起挂载的 `StageRenderer` 里，`Renderer` 重新挂载时一并重置。
  - 回放中（播放或暂停）舞台上还没有任何文字或图形时，也显示骨架，不留空白。
  - `Meter`、`Plot` 自身也在水合前保持骨架。
- **流式回放**（`playground/stream-tail.ts` 的 `stableStreamPrefix`）：Playground 只把流式前缀截到「最后一个安全切点」交给 `Renderer`，切点之前的内容都已写完、不会再变。
  - 安全切点有三种：组件调用（大写开头的名称加 `(`）或列表 `[` 刚打开之后，且外层也都是组件调用或列表；这类分组里的 `,` 之后（一个参数或列表项写完）；顶层换行之后（一条语句写完）。
  - 函数调用（`@Round(`）、普通括号、`{…}` 对象字面量内部没有安全切点，整段到齐才显示。
  - 切点只会前进，分组闭合时已显示的内容不会撤回；一个分组的最后一个参数或列表项要等这条语句结束才显示。
  - 因此 `Text(100 * 8` 不会被裁成 `Text(100 *`（OpenUI 会算成 0），闭合的 `Text(0)` 后面还可能跟 `!= null ? …`，也不会提前显示 0。
  - 只看引号、转义、注释和括号，不做语法解析（D3、D9）。组件、行、列表项仍逐个渐进出现。
  - 暂停回放也算流式（`isStreaming` 为 true）。
- **三个程序**（`app/data/compose-programs.ts`，中英文各一版）：
  - 顺序为 `root` → 卡片外框和不依赖数据的标题 → `$状态` → 派生值 → 显示它们的部件。03 中只依赖 `$name`、`$task` 的两张卡紧跟这两个状态。
  - 布局只用 OpenUI 默认间距，不写 `gap`、`padding`、列数等数值；02 的两组读数用 `Spacer()` 分开。
  - 03 的 `ClearOnChange` 监听原始 `config` 对象而不是 JSON 文本，序列化失败时改任何字段也会清除确认。配置超过 64 KB、`@Json` 返回空串时，「确认配置」按钮禁用，显示一行说明，确认徽标也不显示。
- **注册**：`library.ts` 的 `components.add` 加入 `Plot`、`Meter`，新增 `functions.add: [JsonFunction]`；`openui-programs.ts`、`program-titles.ts` 注册三个程序。
- **文档页**：`content/docs/extensions/composable/index{,.en}.mdx`，在 `meta.json`、`meta.en.json` 里排在 `generative-ui` 之后。

### 新增文件及依赖

- 新增：
  - `app/extensions/compose/{schema.ts, plot-option.ts, components.tsx, json-function.ts, compose.test.ts}`
  - `app/components/playground/stream-tail.ts`
  - `app/data/{compose-programs.ts, compose-programs.test.ts}`
  - `content/docs/extensions/composable/{index.mdx, index.en.mdx}`
  - `docs/tasks/evidence/T010-{docs-zh-dark, docs-en-light, mobile-zh-dark, stream-paused, invalid-local, invalid-edge}.png`
- 修改：
  - `app/extensions/library.ts`、`app/data/openui-programs.ts`、`app/data/program-titles.ts`、`content/docs/extensions/meta{,.en}.json`。
  - 经批准追加：`app/components/openui-preview.tsx`（挂载门控）、`app/components/playground/playground.tsx`（挂载门控和 `StageRenderer`、暂停算流式、`stableStreamPrefix`）。
- 没有新增 npm 依赖。token 计数用的 `tiktoken 0.14.0` 装在仓库外的临时 venv 里。

### 关键命令与逐条验收

1. `examples/ui-docs` 下 `pnpm typecheck` 退出码 0；根目录 `pnpm test` 8 个文件、67 个测试全部通过；`pnpm --filter @vizdown/ui-docs build` 退出码 0。新测试共 32 个：
   - `compose.test.ts`，21 个：
     - 码表、图表 Schema 的合法和拒绝用例：未知字段、`color`、`NaN`、`Infinity`、超过 3 层、501 行、`bar`、缺 `x`、行里缺字段。
     - 数值通道：`y` 为字符串、布尔值或 `null`，数值轴的 `x` 为字符串，类别轴的 `x` 为布尔值，`rule` 多行。
     - 三种状态：流式中与流式结束后，缺值、错类型、`"abc"`、`["wrong"]`、空数组、`null` 数据分别是什么状态。
     - 缺值同时有非法字段（`color`、`max: "wrong"`、非法 `tone`、`min: "x"`）报错；只有一条阈值线的图在流式中和结束后都是 `ready`，并能编译出有限的坐标轴；`±1e308` 被拒。
     - `@Json`：正常对象；30,000 个汉字（约 90 KB UTF-8）返回 `""`；21,000 个汉字不超过 65,536 字节、22,000 个汉字返回 `""`；循环引用；参数多出 `extra` 被拒。
     - 单位格式、坐标轴刻度。
     - 流尾截断：`Text(100 * 8`、`@Round(`、普通括号、半截数字、字符串（含括号、`#`、转义引号）、名称、`#` 和 `//` 注释、顶层语句、未闭合对象和嵌套数组。
   - `compose-programs.test.ts`，11 个：
     - 6 个程序 0 错误、0 未解析引用；英文版不含中文；01、02 组件集合相同。
     - `evaluateRoot` 求值核对读数：01 在 8 和 32；02 在 10%、20%、40%。
     - 03 的 JSON 跟随共享状态，复制内容与预览一致。
     - 逐字符截断（6 个程序，每个字符位置一个前缀）：
       - 原样前缀都能求值且不抛错。
       - 按 Playground 的方式经 `stableStreamPrefix` 处理后，流式中凡是显示出来的 `Meter`，每个字段（读数、上下限、单位、`tone`、标签）都等于完整程序的值；凡是显示出来的 `Plot`，标题、单位等字段和每一层（含全部数据行和 `role`）都等于完整程序的对应层。
       - 01、02 流式中确实显示过码表和曲线。
     - 共享回放回归：`root = Text(100 * 8)`、含 `@Round`、嵌套括号、字符串里有逗号和 `#` 的短程序逐字符截断，显示过的文字和滑块量程都出现在最终结果里。
     - 03 超限：30,000 个汉字时「确认配置」禁用、无确认徽标、有说明；`ClearOnChange` 监听的值在 JSON 为空时仍随字段变化。
     - 完整程序里每个 `Meter`、`Plot` 都是 `ready`。
2. 中英文两页都能打开，侧边栏位于「生成式交互组件」之后；控制台无 error 或 warn。抽查 T008 输入页和内置布局页，所有预览正常，15 号显示「当前输入值：Research Agent」。
3. 01 实测：8 → 31%、36%、110 ms、「负载正常」；32 → 89%、80%、590 ms、「负载异常」；「恢复默认」回到 8。
4. 02 实测：10% → ¥270 / ¥30，毛利率 11.1%；20% → ¥240 / ¥0，「刚好保本」；40% → ¥180 / −¥60，毛利率码表截在 0，读数显示 −33.3%。组件集合与 01 相同，由单测断言。
5. 03 实测：改名后配置区同步；确认后改任务，「已确认」消失；「恢复默认」全部复原；复制的 JSON 与预览逐字相同。
6. 预渲染与流式：
   - 构建产物 `build/client/docs/extensions/composable/index.html` 和英文页里已没有 `65 ms`、`¥300`、`12%`、`22%`；预览位置是骨架（`aria-busy`）。T008 输入页构建产物里也不再有「未填写」。
   - Playground 回放三个程序，每 16 ms 采样：卡片外框分别在 111、129、329 ms 出现，文字在 338、284、385 ms 出现；错误框 0 帧；码表只出现过最终读数；控制台没有 ECharts 零尺寸警告。
   - 02 在 400、900、1500、2200 ms 四处暂停：错误框 0、「暂无数据」0，码表只显示最终值。暂停截图见 `T010-stream-paused.png`（两个码表已就绪，曲线位置是骨架）。
   - 非法参数实测（`T010-invalid-local.png`）：一段程序里放入多出 `color` 的 Meter、`layers: ["wrong"]`、`y` 为字符串和布尔值的 Plot、合法 Meter、`Meter("abc")`、引用不存在数据的 Plot 和 Meter，前后各一段文字。
     - 四个非法参数各自显示错误说明：`Unrecognized key: "color"`、`expected object, received string`、`"y" must be a number (row 0)`、`expects an object like {label, value, max}`。
     - 两个缺数据的显示「暂无数据」。
     - 合法 Meter（42%）和前后两段文字正常。
7. 亮色英文全页、暗色中文全页、390px 暗色中文都已重拍。窄屏三个舞台 `scrollWidth = clientWidth = 358`，页面宽度等于视口。
8. token 统计（`tiktoken 0.14.0`，`o200k_base.encode_ordinary`，只计纯程序文本），见下表。
9. 与开工快照逐项展开对比：新增路径都在上面列出的范围内（含经批准追加的三个文件），其余条目与开工时相同。

| 程序 | 中文 token | 英文 token | T009 设计稿（中文） | 差异原因 |
|---|---:|---:|---:|---|
| 01 并发 | 459 | 437 | 410 | 卡片要求加了 400 ms 的 `rule` 阈值层；两个码表的 `tone` 都按阈值变化；多了 `high` 派生值；延迟读数写成「说明在上、数值在下」的 `Col`。删掉的 `xType` 省回少量 |
| 02 折扣 | 481 | 454 | 366 | 366 是 T009 的完整设计稿（两个码表、曲线定位点），218 才是只用现有组件的近似稿。本卡把码表换成「毛利率」，多了 `margin`、`marginRate`、`loss` 三个派生值和 `min`、`tone`；读数多了「单件毛利」（带正负号）；徽标三态；曲线改成面积并加了保本 `rule` |
| 03 配置 | 716 | 699 | 521 | 第 2、3 次返工加了超限说明、禁用确认和超限时隐藏预览（约 +57）。每张卡加了标题、占位提示和说明文字；任务卡加了字符计数行和「复制」按钮；确认徽标加了图标。`Select` 选项写成 `{value, label}` 是为了让显示名称和保存的值分开（OpenUI 也接受纯字符串数组）。三段独立程序（T008 15、16、24）合计 1278，合并后少约 44% |

### 保守处理、差异及遗留问题

- **校验放在组件里**：OpenUI 不对求值后的参数做 zod 校验，而且会在解析阶段删掉字面量类型不对的组件。组件的参数声明因此放宽为 `unknown`，严格 Schema 只在组件内执行。代价是 `library.prompt()` 里签名显示为 `spec: any`，字段和类型改写在描述文字里。
- **流尾截断在壳层**：组件拿不到节点是否写完（OpenUI 不把 `partial` 传给组件），所以由 Playground 在交给 `Renderer` 前截到最后一个安全切点。
  - 已知局限：在定义之前就被引用的名称（例如 `root` 先写、`price` 后写），在它到达前由 OpenUI 按未解析引用处理，这与截断无关，不截断也一样。本卡程序都先写数据后写视图，避开了这种情况；要彻底处理需要知道引用关系，属于解析，不在壳层做。正式产品的流式入口（`packages/react` 的 `VizdownStream`）也需要同样的处理，不在本卡范围，留到原语进入 `packages/spec` 时一起做。
- **挂载门控对所有预览生效**：预渲染 HTML 里所有 OpenUI 预览都变成骨架，不再输出按空状态算出的内容。这同时修好了 T008 等已有程序的同类问题，代价是预渲染 HTML 不再包含预览里的文字。
- **02「刚好保本」**：验收已同意保留。
- **配色作用域**：compose 程序用默认 OpenUI 主题，未套 T008 的 ChatGPT 皮肤，验收已同意。
- **遗留**：
  - `Plot` 的提示框只显示第一层的 x、y。
  - 横轴是 `category` 时没有专门的刻度策略。
  - Playground 首次冷启动偶发的依赖预构建 `Invalid hook call`（T007 已记录）与本卡无关，未处理。
  - 是否把原语移进 `packages/spec`，按卡片要求等盲测后再定。

### 第 1 次返工

对应第 1 次验收「必须返工」的五项：

1. **非流式无效入参没有局部错误（高）**：已修复。
   - 参数声明放宽，组件能收到原始参数。
   - 区分流式中的 `pending`、结束后的 `empty` 和 `invalid`。
   - 数值通道校验类型。
   - 错误说明用主题色。
   - 实测见第 6 条和 `T010-invalid-local.png`。
2. **预渲染按 0 计算、流式开头和图表初始化（高）**：已修复，经用户批准改了共享壳层。
   - 挂载门控：预览和 Playground 都等状态初始化后才显示。
   - 流尾截断，暂停算流式。
   - 程序先输出外框和标题。
   - 画布只在有数据时出现，有尺寸后才初始化 ECharts。
3. **`@Json` 上限与参数（中）**：已修复。改按 UTF-8 字节计算上限，参数用 `strictObject`。
4. **流式测试覆盖（中）**：已修复。改为逐字符截断；断言每个显示出来的码表字段、图表字段和图层都等于最终值；并断言 01、02 流式中确实显示过码表和曲线。
5. **报告措辞与视觉数值（低）**：已修复。
   - 修正 02 的设计稿基线说明和 03 的 `Select` 说明。
   - 程序去掉了 `gap`、列数等数值。
   - 错误框改用主题 token。

### 第 2 次返工

对应第 2 次验收「剩余及新发现的问题」的五项：

1. **Meter 缺值掩盖非法字段（高）**：已修复。缺读数或缺上限时，用占位值补齐后先按严格 Schema 校验其余字段，合法才显示「暂无数据」，否则报错。实测 `Meter({label: "Mixed color", value: missingValue, max: 100, color: "#ff0000"})` 显示 `Unrecognized key: "color"`，同一列里合法的 42% 码表正常（`T010-invalid-edge.png`）。
2. **共享流尾产生错误中间值、首段空白（高）**：已修复。
   - 截断改成以「段」为单位：组件调用里写完的参数先显示，函数调用、普通括号、对象字面量整体扣下，顶层语句等换行。实测 `root = Text(100 * 8)` 回放只出现过骨架和 800。
   - 回放中舞台没有可见内容时显示骨架。每 16 ms 采样：01、02、03 无内容又无占位的帧都是 0（骨架帧 12、11、15），首个文字在 355、300、406 ms；T007 `chart-41-simulator`、T008 `genui-15` 回放空白帧也是 0，结束后分别恢复 110 ms 曲线和「Research Agent」。
   - 就绪标记移到随 `Renderer` 挂载的子组件，`Renderer` 重新挂载时重置。
3. **纯阈值图结束时消失（中）**：已修复。任何一层有数据就算有内容；`rule` 层改为最多一行。实测回放前后都显示图表。
4. **超限配置仍能确认（中）**：已修复。超限时禁用确认、显示说明、不显示徽标；`ClearOnChange` 改为监听原始 `config`。实测：先确认，再输入 30,000 个汉字（徽标消失），再改回短文本，徽标不再出现；超限时点击确认无效。
5. **极端有限数（低）**：已修复。数值限制在 ±1e15；码表比例不是有限数时按端点处理；ECharts 异步载入后再检查一次容器尺寸。组件描述补充了「`rule` 之外 `x` 必填」和数值、类别横轴的取值类型。

### 第 3 次返工

对应第 3 次验收「新发现和遗留问题」的五项：

1. **闭合组件后跟运算符时显示中间值（高）**：已修复。截断改为「最后一个安全切点」规则，去掉了「闭合组件即整句」的例外，切点只会前进。浏览器回放 `root = Text(0)     != null ? Text(800) : Text(99)` 只出现骨架和 800；01 回放无空白帧、无错误框，码表只出现最终读数。新增单测：这条反例、嵌套 `Card`/`@Sum`/普通括号/`@Round` 的短程序逐字符不出现终稿里没有的值，以及「已显示的内容不会撤回」。
2. **合成的 Meter max 误报（中）**：已修复。缺值时只用不含跨字段检查的严格 Schema 校验已给出的字段，不再编造缺失的值；`min: 999999999999999.5, value: 3` 显示「暂无数据」，`max` 小于 `min` 仍报错。
3. **空 rule 压住有数据的图层（中）**：已修复。流式中只有数据数组尚未到达的图层才让整图等待；显式空数组的图层不再挡住其他图层。浏览器里空 rule 加两行 line，流式中就出现图表，结束后无错误。参数表、组件描述写明空数组表示这一层没有数据。
4. **极小有限数生成无效轴、全负数据缺 0 基线（低）**：已修复。纵轴、横轴跨度小于数值量级的 1e-9 时退回单位区间，并对结果做有限性兜底；纵轴始终包含 0。新增单测覆盖 `1e-323`、全负数据和极小横轴跨度。
5. **超限时的空复制入口、报告比例（低）**：已修复。超限时 JSON 预览连同「复制 JSON」一起隐藏；报告比例改为约 44%，token 表更新为 716/699。重复序列化来自 OpenUI 对同一引用按使用处分别求值，本卡不改求值器，记为遗留。

**给第 4 次验收的路径对照**：第 3 次返工之后，T011 重组了目录，函数体没有改动（见 [T011 完成报告「第二轮」](./T011-extension-catalog-standardization.md)）。本卡及上面各次验收记录里的旧路径对应如下：

| 旧路径 | 现路径 |
| --- | --- |
| `app/extensions/compose/schema.ts` | `app/extensions/data-visualization/meter/schema.ts`（`checkMeter`）、`plot/schema.ts`（`checkPlot`）、`shared/spec-check.ts`（数值范围、`firstIssue`） |
| `app/extensions/compose/components.tsx` | `data-visualization/meter/meter.tsx`、`plot/plot.tsx`、`shared/hooks.ts` |
| `app/extensions/compose/plot-option.ts` | `data-visualization/plot/plot-option.ts` |
| `app/extensions/compose/json-function.ts` | `utilities/json/` |
| `app/extensions/genui/clear-on-change.tsx` | `utilities/clear-on-change/clear-on-change.tsx` |
| `app/extensions/compose/compose.test.ts` | `data-visualization/plot-meter.test.ts` |
| 文档页 `extensions/composable` | `blocks/simulators`（01、02）、`blocks/inputs#linked-configuration`（03）；旧网址会跳转 |

`stream-tail.ts`、`playground.tsx`、`app/data/compose-programs.ts` 没有移动。2026-12-09 复跑：`pnpm vitest run` 10 个文件、85 项通过，`pnpm typecheck` 全部通过。

### 花费

无付费模型调用。

## 验收记录

### 第 1 次验收

2026-12-09 · 验收人 Codex

在仓库外镜像使用相同工作区源码和已安装依赖，复跑 `pnpm typecheck`、`pnpm test` 与 `pnpm --filter @vizdown/ui-docs build`。镜像专用参数关闭 pnpm 自动重装，开发服务沿用 `npx react-router dev --port 4180 --strictPort`，只在镜像的 Vite 配置放行原依赖目录，原仓库配置和依赖均未变。开发服务仅监听本机，验收后已关闭 4180，4174、4179 仍在监听。没有付费模型调用。

#### 九条验收

1. **不通过（命令通过，测试覆盖不完整）。** UI Docs 类型检查退出码 0。根目录 Vitest 为 8 个文件、53 项均通过，其中 `compose.test.ts` 11 项、`compose-programs.test.ts` 7 项。UI Docs 构建退出码 0，两条 composable 路由均生成 HTML。卡片第 8 步要求检查每个字符前缀，现有测试每 7 字符取样；另有局部错误和显示量程的覆盖缺口。 [截断测试](../../examples/ui-docs/app/data/compose-programs.test.ts#L134)
2. **通过。** 在独立 4180 打开中英文两页，三组预览都能使用，侧边栏紧跟「生成式交互组件 / Generative UI」。两页各自浏览器控制台无 error 或 warn。Playground 的首次冷启动和流式问题单列在第 6 条。
3. **通过。** Chrome 实际拖动并发滑块。8 时为 110 ms、CPU 31%、内存 36%，图表实例定位点 `[8,110]`，徽标「负载正常」。32 时为 590 ms、89%、80%，定位点 `[32,590]`，徽标「负载异常」。两次图表实例阈值线均为 400 ms，点「恢复默认」回到 8 和原读数。
4. **通过。** 实际拖动 02 滑块。10% 时为 ¥270／¥30，毛利率 11.1%、成交价占比 90%，定位点 `[10,30]`；40% 时为 ¥180／−¥60，定位点 `[40,-60]`，毛利率显示 −33.3%，弧线的 `stroke-dasharray` 为 `0 100` 且 `opacity=0`。20% 时为 ¥240／¥0，显示「刚好保本」。中英 01、02 的组件类型集合相同，均为 Badge、Button、Caption、Card、Col、Grid、Meter、Plot、Row、Slider、Spacer、Title。 [预设](../../examples/ui-docs/app/data/compose-programs.ts#L16)
5. **通过。** 改首个名称框后，配置区的名称框和 JSON 同步；任务输入含换行、名称含引号与反斜杠时，预览仍为可解析 JSON。每次重新确认后分别修改名称、任务、模型、模式、温度及三项权限，8 项均清除确认提示。复制的 213 个字符与当时预览逐字符一致。点恢复默认，名称、任务、`auto`、`balanced`、0.7 及 true／false／true 权限全部复原，确认提示清除。
6. **不通过。** 对 01、02、03 都点了「流式回放」，逐帧采样并观察到最终内容恢复。回放中等数据出现后没有看到按零计算的业务数值或曲线，但 01 有空舞台状态，02 及 03 分别采到 78、192 个空预览帧，前缀未到达可见组件时没有占位。01／02 在回放期间实际记录到 ECharts DOM 宽高为 0 的警告。独立按字符复核双语六稿共 9,246 个前缀，无抛错或按零计算的主读数，但 01 中文第 471 字符前缀已经把 31% 画在上限 1 的码表上，02 第 430 前缀把 11.1% 画在上限 2 的码表上。另核对仓库所附 02 暂停截图，确有第二个码表的占位。4180 初次加载 Playground 时出现依赖预构建的 React `Invalid hook call`，刷新后恢复，T007 已记录同类冷启动现象，与上述可复现回放问题分开处理。 [ECharts 容器初始化](../../examples/ui-docs/app/extensions/compose/components.tsx#L182) · [Playground 渲染](../../examples/ui-docs/app/components/playground/playground.tsx#L582) · [流式截图](./evidence/T010-stream-paused.png) · [T007 既有记录](./T007-interactive-charts-suite.md#L219)
7. **通过。** 目检英文亮色、中文暗色和 390px 暗色浏览器视口，三个预览均可读，窄屏三个舞台各为 `clientWidth=scrollWidth=343px`，文档根为 `clientWidth=scrollWidth=375px`（390px 视口含滚动条），打开 03 JSON 后也不横向溢出。库中四张 PNG 均可解码且 SHA-256 两两不同。 [亮色](./evidence/T010-docs-en-light.png) · [暗色](./evidence/T010-docs-zh-dark.png) · [窄屏](./evidence/T010-mobile-zh-dark.png)
8. **不通过（计数一致，基线说明有误）。** 用仓库外 `tiktoken 0.14.0`、`o200k_base.encode_ordinary` 只计纯程序文本。01 中文／英文为 **476／454**，02 为 **499／472**，03 为 **691／670**。T009 完整设计稿的中文基线依次为 410、366、521，增加 66、133、170。01 增加阈值层等，02 增加毛利计算、读数、阈值及三态，03 增加文案、排版和显式选项。02 的 366 是带两个码表及定位点的完整设计稿，现有组件近似稿才是 218。03 的 `Select` 也接受字符串选项，采用对象为的是分离显示名称和保存值。 [完成报告对比表](./T010-composable-prototype.md#L201) · [T009 对照](../research/composable-genui/examples.md#token-核对) · [本卡选项](../../examples/ui-docs/app/data/compose-programs.ts#L59)
9. **通过。** 独立比对实现方的 T010 起止快照，使用 T009 的完整清单展开初始未跟踪目录。路径状态新增 13 项，均为允许范围内的实现、文档或证据，无删除或范围外变化。原有已修改的注册文件中，T010 增量限 compose 引入及登记；现有表象显示的 `InteractiveChart` 差异在 T010 前已存在。旧 167 项逐个对比 ID、标题、说明和中英文源码，均与 T009 快照一致，现目录共 170 项。未发现本卡修改 `packages/*`、`examples/studio`、`references/`、`docs/design.md` 或 patch `@openuidev/*`，也未引入解析器或运行时。验收开始至结案仅改本任务卡。

#### 必须返工

1. **高｜非流式无效入参没有稳定的局部错误提示。** 用真实 Playground 把颜色字段多出的 Meter、`Plot({layers:["wrong"]})`、数值列为字符串和布尔的 Plot、一个合法 Meter 及前后两段文字放进同一 `Col`。第一项正确报 `Unrecognized key: "color"`，第二项永久显示「等待数据」，第三项只产生空图，无局部错误；合法 Meter 和前后文字正常。直接调用证实，严格 Schema 拒绝未知／颜色／尺寸参数、`NaN`、`Infinity`、第 4 层和第 501 行，但运行时先判缺失，超限项混有缺值也可能短路成 `pending`；引用的数值列则可用错类型通过校验，编译成 `null`。另有上游直接移除不合法 Meter 的分支，页面原位置没有错误。保留合法兄弟与局部告警，分开处理正在生成的缺项、已结束的结构错误和真实空数据，验证数值通道类型、结构边界及上游丢弃的分支。 [Schema 和就绪判断](../../examples/ui-docs/app/extensions/compose/schema.ts#L34) · [Meter 局部回退](../../examples/ui-docs/app/extensions/compose/components.tsx#L127) · [Plot 局部回退](../../examples/ui-docs/app/extensions/compose/components.tsx#L219) · [数值通道编译](../../examples/ui-docs/app/extensions/compose/plot-option.ts#L63)
2. **高｜预渲染会输出按零计算的业务值，流式开头与图表初始化也有缺口。** 最终构建的中文 HTML 原文包含 CPU 12%、内存 22%、65 ms、定位点字段错误，并有 ¥300／¥60；浏览器初始化后才变成正确的 31%、36%、110 ms 和 ¥270／¥30。流式实测还有长空预览和 ECharts 零尺寸警告，Plot 在容器为 `display:none` 时也会调用 `echarts.init`。返工要在默认值及必要参数齐备前保留可见占位，避免未就绪图形初始化，验证预渲染、首次加载、正常／暂停回放和已打开围栏结束四个阶段。如果必须改共享壳层，路径先按任务卡流程确认。 [文档预览](../../examples/ui-docs/app/components/openui-preview.tsx#L188) · [图表初始化](../../examples/ui-docs/app/extensions/compose/components.tsx#L182) · [可见性分支](../../examples/ui-docs/app/extensions/compose/components.tsx#L231)
3. **中｜`@Json` 的 64 KB 上限未按字节执行，外层参数也非严格对象。** 30,000 个汉字能返回 90,002 个 UTF-8 字节，超出声明的 65,536 字节；注册参数用 `z.object`，直接 `safeParse({value:1,extra:1})` 接受并剥除未知键。应明确用 UTF-8 字节验证上限，并在注册参数对象使用严格 Schema；`value` 内的业务 JSON 键仍可自定义。 [函数与参数定义](../../examples/ui-docs/app/extensions/compose/json-function.ts#L7)
4. **中｜流式测试样本和断言不足。** 测试步长为 7，漏查实际出现的临时量程；现有断言只比较码表数值，并在 Plot 的部分前缀上只看是否判无效。补逐字符回归，校验已显示的刻度以及有效图层数据，保留 01、02 两组在默认和极值下已经正确的数值。 [测试循环与断言](../../examples/ui-docs/app/data/compose-programs.test.ts#L134)
5. **低｜完成报告的 token 解释应对齐现有语法与设计稿。** 修正第 8 条所列两处。新 Plot、Meter 的主题与几何由宿主决定；手写演示还把通用布局的列数与间距数值放在程序内，若后续作为面向模型的范例，应收回这些视觉选择。同时局部错误当前硬编码红色，宜使用主题 token。 [完成报告](./T010-composable-prototype.md#L201) · [示例布局](../../examples/ui-docs/app/data/compose-programs.ts#L23) · [错误反馈样式](../../examples/ui-docs/app/extensions/compose/components.tsx#L47) · [界面规范](../ui-spec.md)

#### 对保守处理的意见

- **在组件内校验合适。** OpenUI 完成解析与求值之后，图件还需验证真正消费的属性。这符合 D3、D9，不需要重写或补丁上游。前置 Schema 保留给目录和提示词，但最后要覆盖非法输入停在骨架、编译成空图以及上游未挂载图件的情况。
- **流中用骨架合适，当前判定需补齐。** 半截字段可以暂时等待。终态错误应可见，参数只到半截时也不应提前画出错误量程。仅依赖 `incomplete` 标志或隐藏诊断不够。
- **接受 02 的「刚好保本」。** 实际 20% 的价格和成本同为 ¥240，毛利为零。第三态准确、没有新增组件或扩大交互权限，保留即可。T009 原文用的是包含等号的「达到成本」。
- **接受主题作用域。** T010 没有要求套用 T008 的 ChatGPT 皮肤，两套自有主题已经实测。新增图件没有把颜色或像素参数交给模型。
- **接受独立开发服务处理。** 本次只起停 4180。已知 Playground 冷启动错误刷新后恢复，单独记载，未以此代替三题实测。
- **遗留项可以延后。** 提示框现在只显示主数据序列，类别轴走基础刻度，够本卡用例。将原语移入 `packages/spec` 仍按已批准的试验范围处理；不得用迁移替代本轮校验和流式问题。

**总体结论：需返工。** 三个原型的正常交互、路由、主题、窄屏和路径范围均已核实。修完上述项后复验预渲染及回放、终态局部错误、UTF-8 上限和测试覆盖。验收未修改产品代码或证据文件，未提交。

### 第 2 次验收

2026-12-09 · 验收人 Codex

用仓库外镜像复跑同一份代码与已安装的锁定依赖。pnpm 关闭镜像的自动依赖校验安装，开发镜像仅加入原依赖目录到 Vite 文件访问范围。以 `npx react-router dev --port 4180 --strictPort` 启动本机开发服务，验收后关闭。4174 和 4179 保持原监听。临时脚本及探针均在仓库外，证据 PNG 只读。未调用付费模型。

#### 五项返工复核

1. **不通过，剩余边界见下。** 在真实 Playground 同一个 Col 内验证。颜色字段、`layers:["wrong"]`、y 为字符串和布尔值、`Meter("abc")` 分别给出局部错误。合法 Meter 显示 42%，前后 Text 同时可读。未定义的数据行和码表读数分别显示「暂无数据」。类别轴字符串有效、布尔值无效，多行 rule 和非法 tone 都报错，4 层或 501 行与缺值混合的 Plot 也返回 invalid。另测到 Meter 缺值会掩盖同时存在的非法字段，合法的纯 rule 图在完成态消失。 [输入校验](../../examples/ui-docs/app/extensions/compose/schema.ts#L113) · [局部错误截图](./evidence/T010-invalid-local.png)
2. **不通过，首屏与三个正常回放的主要问题已修。** 用 HTML 解析器只查构建产物真实舞台，排除正文、源码与脚本。中英文 composable 各 3 个骨架，舞台中没有 65 ms、¥300、¥60、12%、22% 或错误提示。中英文 T008 输入页各 10 个骨架，没有预渲染的「未填写」。重开 4180 双语页面，实际观测到占位、随后正确默认值，未观察到错误读数闪现。三个预设完整回放采样各 192／179／355 帧，正常业务数值和量程正确，误报、错误框、ECharts 零尺寸警告均为 0。初段仍有 13／9／20 个无内容且无占位的空舞台帧；旧验收与本次采样窗口不同，逐帧数字只作量级对照。02 在外框前、标题后、码表后和图表待齐四处暂停，后两处已有正确读数，待齐时为骨架，无终态误报。词法探针对字符串内括号／#／//、转义引号、独立 # 和 // 注释、负数、嵌套对象数组的截断符合预期。但新的过滤会把合法短表达式的流式首帧变成 0，已在 Playground 复现。 [流尾处理](../../examples/ui-docs/app/components/playground/stream-tail.ts#L53) · [预览挂载](../../examples/ui-docs/app/components/openui-preview.tsx#L195) · [播放暂停截图](./evidence/T010-stream-paused.png)
3. **通过 UTF-8 字节上限和严格外层参数。** 30,000 个汉字被拒。ASCII 序列化后算上两侧引号，65,535 和 65,536 字节均原样返回，65,537 字节返回空串。参数对象额外的 `extra` 被拒，循环用例也通过。业务配置如何消费空串另列为 03 问题。 [@Json](../../examples/ui-docs/app/extensions/compose/json-function.ts#L9)
4. **通过。** 测试现在遍历每个字符，分别验证原始前缀不抛异常以及经过过滤后每个可显示 Meter 的字段、Plot 的字段和每层完整数据。另用独立脚本复算六份程序的 9,062 个前缀，比较 5,702 次可显示的完整码表或图层对应终稿，无差异。测试还断言 01／02 流中确实显示过码表和图件。通用回放和边界问题需加入独立回归。 [逐字符断言](../../examples/ui-docs/app/data/compose-programs.test.ts#L135)
5. **通过。** 02 的 366 是完整设计稿、218 是原生组件近似稿，03 的 Select 说明明确了对象选项的用途。三份程序去掉了布局 gap、padding 和 Grid 列数；滑块范围、码表量程是业务数值，`TextArea` 行数是输入控件容量。错误框边线和文字使用主题 token。 [完成报告](./T010-composable-prototype.md#L212) · [预设代码](../../examples/ui-docs/app/data/compose-programs.ts#L16) · [错误样式](../../examples/ui-docs/app/extensions/compose/components.tsx#L58)

#### 九条验收

1. **通过。** UI Docs 类型检查、根目录测试、UI Docs 构建退出码均为 0。Vitest 8 个文件、59 项全通过，T010 两文件 15＋9 项。构建生成两种语言的 composable HTML。
2. **通过。** 4180 打开中英文原型页面，侧栏分别紧跟「生成式交互组件 / Generative UI」，两页控制台都无 error 或 warn。Playground 个别冷启动出现已有的 `Invalid hook call`，刷新恢复后逐一完成试验。
3. **通过。** 实际拖到 32 后为 CPU 89%、内存 80%、590 ms，「负载异常」，ECharts 定位点 `[32,590]`。恢复默认回到 8、31%、36%、110 ms、「负载正常」和 `[8,110]`，400 ms 阈值线保留。
4. **通过。** 实际拖动及恢复后，10% 时为 ¥270、¥30、11.1%，图点 `[10,30]`；40% 时为 ¥180、−¥60、−33.3%，图点 `[40,-60]`，弧线 `stroke-dasharray=0 100`；20% 为 ¥240／¥0 并显示「刚好保本」。中英语法均与 01 用同样的 12 个组件，无电商专件。
5. **不通过（常规输入通过，超限边界失败）。** 两个名字框与预览同步，名称带引号／反斜杠、提示词带换行时，复制的 204 字符与预览逐字符相同。8 个常规字段分别实测清除确认，复原全部显示字段成功。输入 30,000 个汉字后的空串仍能被确认，切换执行模式后确认徽标保留，违反「改任意字段都会清除」。 [配置程序](../../examples/ui-docs/app/data/compose-programs.ts#L62)
6. **不通过。** 三个预设的正常完成、真实读数与各段量程已通过，02 暂停多处未产生错误或「暂无数据」误报。本轮仍观察到无占位空舞台，以及共享 Playground 对 `root = Text(100 * 8)` 实际回放 `0 → 800`。老 T007 `chart-41-simulator` 回放最终恢复 110 ms 及正确曲线，T008 `genui-15` 恢复 Research Agent；旧短程序的词法边界仍需守住。 [共享回放](../../examples/ui-docs/app/components/playground/playground.tsx#L151)
7. **通过。** 英文亮色与中文暗色的两个图件和配置都已出现。390px 暗色视口中，页面 `clientWidth/scrollWidth` 是 375/375，三个舞台都是 343/343，均无横向溢出。复核五张现有 PNG 能解码且 SHA-256 两两不同。 [英文亮色](./evidence/T010-docs-en-light.png) · [中文暗色](./evidence/T010-docs-zh-dark.png) · [移动端](./evidence/T010-mobile-zh-dark.png)
8. **通过。** 仓库外 tiktoken 0.14.0 的 `o200k_base.encode_ordinary` 复数纯程序文本。中英分别为 **459／437、481／454、659／638**。T009 中文为 410／366／521，增加 49／115／138，说明与新增语义和文案相符。
9. **通过。** 对比 T010 开工快照及结束快照，用 T009 展开开工时折叠目录。15 项新增全部属于卡片允许范围，无丢失项；两个已经修改的壳层只核本轮与第一次验收工作镜像之间的差异，为挂载门控、暂停视作流式、稳定流尾及 Renderer 入参接线。没有范围外差异归属本轮。目录共 170 项，旧 167 项的 ID、标题、说明及中英文源码与 T009 快照相同。无上游 patch，无新解析器或运行时。 [追加范围](./T010-composable-prototype.md#L47)

#### 剩余及新发现的问题（按严重程度）

1. **高｜非流式 Meter 仍能把非法输入伪装成空数据。** 实机中 `Meter({label:"Mixed color",value:missingValue,max:100,color:"#ff0000"})` 显示「暂无数据」。直接探针用 null 与色值、`max:"wrong"` 或非法 tone 混合均得到 empty。含缺值的对象也应先验证其余已给出的字段，仅真正缺少数据且结构合法时显示空态。 [Meter 终态检查](../../examples/ui-docs/app/extensions/compose/schema.ts#L119)
2. **高｜共享流尾过滤可制造一个错误中间值。** 在 Playground 粘贴 `root = Text(100 * 8)` 后点击回放，实测 `0 → 800`。首批是 19 个字符，原前缀保留 8 时 OpenUI 可求得 800；过滤去掉 8 后仍提交未完成的乘法，OpenUI 恢复为 0。需避免交给 Renderer 一个被裁成操作符结尾的表达式，并为共享回放补这个回归。首段空舞台也应保持占位，避免早暂停将空白一直保留。 [流尾处理](../../examples/ui-docs/app/components/playground/stream-tail.ts#L53) · [回放切片](../../examples/ui-docs/app/components/playground/use-playback.ts#L24) · [舞台占位条件](../../examples/ui-docs/app/components/playground/playground.tsx#L597)
3. **中｜合法单层 rule 在回放完成时消失。** `Plot({layers:[{mark:"rule",y:"y",data:[{y:2}]}]})` 合乎当前 Schema，流中为 ready，完流变成 empty；浏览器正常完成态显示「暂无数据」。卡片和参数表允许 1–3 层且未排除只有 rule 的图。需统一判断和文档，避免同一数据在结束时消失。 [Plot 终态检查](../../examples/ui-docs/app/extensions/compose/schema.ts#L141)
4. **中｜无可复制的 JSON 仍能确认，后续修改不清除。** 输入 30,000 个汉字、点击确认，随后切换执行模式，实际仍显示「已确认演示配置」。`@Json` 在两份不同配置上都返回空串，监听量不变。需让失效序列化不进入已确认或可复制状态，确认失效的依据应覆盖原始字段的变化。 [序列化及确认监听](../../examples/ui-docs/app/data/compose-programs.ts#L62)
5. **低｜极端有限数需要受控回退。** 无头探针中合法有限值 `±1e308` 会让 Meter 弧长比例得到 NaN，Plot 编译得到 NaN 轴上下界和 Infinity 间隔。可以限制可渲染范围或在编译前后二次验证。另有尺寸判断在异步导入前、实际初始化在导入后，期间若把预览隐藏，建议在回调里复核尺寸；本次普通回放未复现该警告。 [弧长](../../examples/ui-docs/app/extensions/compose/components.tsx#L107) · [运算和轴范围](../../examples/ui-docs/app/extensions/compose/plot-option.ts#L6) · [图件初始化](../../examples/ui-docs/app/extensions/compose/components.tsx#L224)

#### 对保守处理的意见

- **接受组件内的求值后校验及 `z.unknown().optional()`。** 实测字面错误能到达原位，由组件报告。代价是机器目录只显示 `spec?: any`。实际生成的 `library.prompt()` 保留了字段、类型、语义枚举、阈值行、行数和层数，足够写出本卡示例。上游描述还应明确 rule 之外 x 必填、数值／类别 x 的取值类型。保留严格的内层 Schema，继续补判定顺序。 [Meter 描述](../../examples/ui-docs/app/extensions/compose/components.tsx#L183) · [Plot 描述](../../examples/ui-docs/app/extensions/compose/components.tsx#L285)
- **接受文档站全局挂载门控的取舍。** 在已批准试验范围内，用预渲染时的骨架换掉错误业务值；正文与说明仍在 HTML 中，预览内容依赖客户端。实测内置布局三例、T007 交互图两例、T008 输入十例挂载正常。Playground 的 `settled` 与父组件同寿命，切换输出标签时 Renderer 可以重新挂载；这是未证实会画错的边界，后续应验证就绪标记与 Renderer 生命周期是否一致。 [文档门控](../../examples/ui-docs/app/components/openui-preview.tsx#L195) · [Playground 门控](../../examples/ui-docs/app/components/playground/playground.tsx#L158)
- **流尾预处理可以放在 Playground 壳层。** 现有实现只做词法判断与截尾，OpenUI 仍负责解析求值，符合 D3、D9。暂停按未完成状态处理也合理，正常暂停点已经核实。必须先修正共享回放的错误值，再评估将处理扩到正式渲染入口。
- **保留已认可的「刚好保本」和默认 OpenUI 主题。** 提示框只读主系列、类别轴采用基础刻度，足够本卡常规用例；纯阈值图终态消失不属于该遗留。既有冷启动告警单独记录。迁入 `packages/spec`、发布与盲测仍留待后续。

**总体结论：需返工。** 原有六份预设的主要读数和视觉回归、UTF-8 上限及逐字符测试已确认。下一轮先复核终态非法参数、共享流式中间错误值、纯阈值图和超限配置的确认状态。此次仅修改任务卡，无代码修复、无提交。

### 第 3 次验收

2026-12-09 · 验收人 Codex

在仓库外镜像使用同一工作区源码和已安装依赖。镜像运行 pnpm 时关闭自动安装，开发镜像的 Vite 只追加原依赖目录访问范围。用 `npx react-router dev --port 4180 --strictPort` 在本机测试。验收结束关闭了 4180，4174、4179 保持原进程。只修改本卡状态及记录，未提交、未调用付费模型。

#### 五项返工复核

1. **不通过，普通混合非法字段已修复。** 同一个 Playground Col 内，缺 value 并含 `color`、`max:"wrong"`、非法 tone 或 `min:"x"` 都就地报错，单纯缺 max 或 value 显示「暂无数据」，相邻 42% 码表与前后 Text 保持正常。边界 `min:999999999999999.5,value:3` 且缺 max 时，实际有合法的上限 `1e15`，当前却合成超限的 `min+1`，误报 max 超限。 [判定顺序](../../examples/ui-docs/app/extensions/compose/schema.ts#L123) · [已有错误证据](./evidence/T010-invalid-edge.png)
2. **不通过，原短算式和五个预设已修复。** Chrome 中 `root = Text(100 * 8)` 只出现骨架与 800。自造多行 Col、嵌套 Card/Text、`@Round`／`@Sum`、普通括号、三元、字符串内逗号／括号／#／转义引号和顶层派生语句；典型组合依次显示首行、内层文本、33、69、90，另一个顶层表达式到达后显示 210。列表项可在完整源码前出现，嵌套 Card 的部分文字曾短暂撤回。02 在开播、标题、码表和读数阶段暂停，标题及读数正确，未就绪时有占位，未见错误框。五个预设以 16 ms 采样，01／02／03／T007-41／T008-15 分别 149／147／275／38／26 帧，无内容又无占位帧均为 0；五组均无错误框、错误业务读数和 ECharts 零尺寸告警。切换组件树再回预览、切换 01→02 及编辑为新的 42 均恢复，未卡骨架或观察到错误首帧。另有无前向引用的合法表达式在回放中先显示 0，见问题 1。 [截尾判定](../../examples/ui-docs/app/components/playground/stream-tail.ts#L60) · [StageRenderer](../../examples/ui-docs/app/components/playground/playground.tsx#L680) · [暂停证据](./evidence/T010-stream-paused.png)
3. **通过纯阈值图修复，混合空层仍有渐进问题。** 单层 rule 的 `y=2` 在正常预览、流中可见和结束后都存在画布，读回 ECharts 选项的阈值为 2。纯空 rule 流中占位、结束后显示「暂无数据」，与其他全空数据的约定一致。双语表和描述都写单行阈值，未说明允许 0 行作为空数据。合法空 rule 和有数据的 line 同在一个 Plot 时，流中整图等到结束才显示，见问题 3。 [Plot 就绪规则](../../examples/ui-docs/app/extensions/compose/schema.ts#L135) · [中文参数表](../../examples/ui-docs/content/docs/extensions/composable/index.mdx#L73) · [英文参数表](../../examples/ui-docs/content/docs/extensions/composable/index.en.mdx#L73)
4. **通过确认状态修复。** 实测先确认，再输入 30,000 汉字，确认按钮禁用，提示 64 KB 限制、徽标消失。改回短文本后仍未确认，切换模式仍未确认。正常输入下预览和剪贴板逐字符一致。仍可在超限时点已打开预览里的「复制 JSON」，会复制空串。监听原 config 解决不同超限值都序列化为同一空串的问题，但复用的 ClearOnChange 在渲染时做一次 `JSON.stringify`；独立无头求值测到预览已开时同一配置另做五次美化序列化。未测到浏览器卡顿，记为低级性能与交互问题。 [配置处理](../../examples/ui-docs/app/data/compose-programs.ts#L62) · [配置比较](../../examples/ui-docs/app/extensions/genui/clear-on-change.tsx#L21)
5. **不通过，原大数溢出已修。** 实测 ±1e308 被拒，±1e15 的上下限能显示；非有限比例另有端点保护。源码在 ECharts 异步载入前后都复核实际宽高，五个预设采样没有尺寸告警。仍能通过 `@Pow(10,-323)` 送入合法极小有限数，浏览器图表实例坐标轴间隔为 0，上下界经调试接口传出为 null，独立编译直接读取为 NaN。 [比例与端点](../../examples/ui-docs/app/extensions/compose/components.tsx#L107) · [尺寸复核](../../examples/ui-docs/app/extensions/compose/components.tsx#L224) · [刻度运算](../../examples/ui-docs/app/extensions/compose/plot-option.ts#L6)

#### 九条验收

1. **通过。** UI Docs 类型检查、根目录测试及 UI Docs 构建均退出 0。Vitest 8 文件、65 项全过，其中 T010 为 19＋11 项。独立对六稿 9,429 个 UTF-16 前缀用实际 OpenUI 求值，无异常，5,295 个可显示 Meter 和 379 个可显示 Plot 与终稿字段及对应图层一致。
2. **通过。** 4180 中英文页面实际打开，侧边栏紧跟「生成式交互组件 / Generative UI」，新建稳定页面的控制台无 error 或 warn。临时镜像第一次请求热身曾遇依赖入口加载失败，重载恢复，稳定会话可重现下列结果。
3. **通过。** 实际拖动 01 到 32，得到 CPU 89%、内存 80%、590 ms、「负载异常」、定位点 `[32,590]`。恢复默认到 8，得到 31%、36%、110 ms、「负载正常」、`[8,110]`，400 ms 阈值线始终存在。
4. **通过。** 实际拖动及恢复默认。10% 为 ¥270／¥30、毛利率 11.1%、定位点 `[10,30]`；40% 为 ¥180／−¥60、−33.3%、弧线截在 0、定位点 `[40,-60]`；20% 为 ¥240／¥0、「刚好保本」。双语的 01 与 02 注册调用集合仍为同一套组件。
5. **通过。** 正常名称和任务共用状态，带引号、反斜杠的名称在配置预览和复制 JSON 中一致，复制实测 201 UTF-8 字节。恢复默认回到初始名称、任务、模型、模式、0.7 和 true／false／true 权限。确认→超限→改短→切模式的徽标行为正确。超限复制空串列为非阻断问题。
6. **不通过。** 中英文构建产物各有 3 个舞台骨架，T008 输入页每语言各 10 个。以 HTML 解析只检查真实舞台，未含按空状态算出的 65 ms、¥300、12%、22% 或「未填写」。三个预设正常回放、暂停和最终可用，旧 T007-41 和 T008-15 也恢复 110 ms 和 Research Agent；但共用 Playground 仍会为合法、无前向引用的表达式显示终稿里不存在的中间数值。
7. **通过。** 英文亮色、中文暗色与 390px 暗色实测可用。390px 含滚动条，文档 `clientWidth=scrollWidth=375px`，三个舞台均为 343/343。六张现有证据图均可解码且哈希不同。 [英文亮色](./evidence/T010-docs-en-light.png) · [中文暗色](./evidence/T010-docs-zh-dark.png) · [移动端](./evidence/T010-mobile-zh-dark.png)
8. **不通过（六个计数正确，报告仍有一处比例）。** 用仓库外 tiktoken 0.14.0 的 `o200k_base.encode_ordinary` 只计纯程序文本，得中英 **459／437、481／454、712／695**。T009 中文设计稿为 410／366／521，分别增加 49／115／191。03 新增超限提示与禁用逻辑贡献了本次中文 +53、英文 +57。旧三段合计 1278，712 约少 **44.3%**，报告仍为 48%。 [Token 对比表](./T010-composable-prototype.md#L220)
9. **通过。** 对齐实现方的开工、结束快照，用 T009 完整状态展开初始目录项。16 个新增、0 丢失，均在许可范围。与上轮镜像相比，本轮 `openui-preview.tsx` 没有新变化，`playground.tsx` 的增量是将就绪随 Renderer 挂载及新增首段占位，`stream-tail.ts` 是已批准路径。独立比较旧 167 项 ID、标题、说明和双语源码，逐项相同。复测内置布局 3 例、T007 交互 2 例、T008 输入 10 例，客户端均有内容，局部报错数为 0。未看到包、Studio、references、设计文档或上游补丁变化。 [许可范围](./T010-composable-prototype.md#L38)

#### 新发现和遗留问题（按严重程度）

1. **高｜共享回放仍可能显示最终结果中不存在的数字。** 将 `root = Text(0)     != null ? Text(800) : Text(99)` 粘进 Playground，注意第一个右括号后五个空格。实际回放为 **0 → 骨架 → 800**。第 19 个字符处的闭合组件被当作完整顶层语句，后续比较和三元运算到达后原值撤回。这条反例没有前向引用，也不是已修复的 `100 * 8`。需收窄「闭合组件即整句」的发布条件，并用真实分块或这条前缀做回归。 [闭合判定及顶层例外](../../examples/ui-docs/app/components/playground/stream-tail.ts#L69)
2. **中｜合成的 Meter max 误伤合法缺数据。** `Meter({label:"Max boundary",min:999999999999999.5,value:3})` 处在允许范围内，还有 `1e15` 可作上限；实机却报 max 超界。与颜色、非法 tone 等确实无效的输入分别校验，避免由合成值制造用户未输入的错误。 [缺值校验](../../examples/ui-docs/app/extensions/compose/schema.ts#L123)
3. **中｜空规则层会压住另一个已就绪图层。** 实机同时放入 `{mark:"rule",y:"y",data:[]}` 和已有两行真实数值的 line，流中整个 Plot 保持骨架，结束才绘制；单层合法阈值已正常。需区分显式空层与尚未到达数据，保留可画层的渐进展示，并明确空 rule 的文档语义。 [流中每层要求](../../examples/ui-docs/app/extensions/compose/schema.ts#L135)
4. **低｜极小有限数仍能生成无效轴。** `Plot({layers:[{mark:"line",x:"x",y:"y",data:[{x:0,y:0},{x:1,y:@Pow(10,-323)}]}]})` 解析、校验成功，计算轴为 NaN/NaN/0，实机显示空图件。另有全负常规数据 `[-20,-10]` 的轴为 `[-20,-10]`，与完成报告「包含 0」不同。补可渲染尺度或安全回退，并统一基线说明。 [刻度计算](../../examples/ui-docs/app/extensions/compose/plot-option.ts#L6) · [纵轴取值](../../examples/ui-docs/app/extensions/compose/plot-option.ts#L75)
5. **低｜超限时仍有空复制入口，报告百分比仍需更新。** 超限确认已经正确禁用。JSON 预览曾打开时，「复制 JSON」仍在；建议跟无可生成 JSON 的状态一起隐藏或禁用，避免把空串交给剪贴板，并评估重复序列化能否减少。报告中的 48% 按 712 与 1278 改为约 44%。 [预览和复制条件](../../examples/ui-docs/app/data/compose-programs.ts#L69) · [报告](./T010-composable-prototype.md#L224)

#### 对保守处理的意见

- **接受组件内校验与宽入口。** 字面量即使错类型也能到达原位，内部继续用严格 Schema。模型侧需同时读描述和参数表，保留已补的 x 类型及有限数范围说明。不要用合成值覆盖跨字段边界。
- **接受壳层处理流尾的职责。** 扫描器识别引号、注释、括号与词法边界，OpenUI 仍解析、求值、绑定状态，符合 D3、D9。整段等待对函数、普通括号和对象有用，完成的组件和列表项实测能渐进。报告对前向引用的解释成立，浏览器确实复现了 `Header／0 → Header／800`，这是 OpenUI 对未到达依赖的求值，避免自行补解析器。第 1 项的闭合三元反例与此无关，需要在本卡消除误显示。
- **接受全局挂载门控的 HTML 取舍。** 现有正文仍可预渲染，预览变成骨架并依赖客户端，旧页抽样通过。就绪随 Renderer 重建解决了上轮已指出的复用；本次切标签、切预设、编辑均能恢复。MutationObserver 的回调只读 `textContent` 和 selector、不触发布局读取，监听限单一舞台、卸载断开。它是结构启发式，会把隐藏内容、空画布等也当可见，且子树变化会重复查找；五个实测预设无空白，未证明任意 DOM 的可见性或压力下性能。这个边界不要求迁移正式运行时。
- **接受 02 三态和当前配色作用域。** 保本语义已实际核对。普通类目刻度、提示框只显示主数据、开发预构建冷启动以及原语何时进入 `packages/spec` 均可保留为遗留。极小数生成坏轴与合法 rule 组合不显示不归入主题或刻度风格遗留。

**总体结论：需返工。** 优先收口非前向引用的回放错误读数、Meter 缺值边界和空 rule 阻止渐进三个问题。修后同时复测极小有限数和报告比例。保持五组回放无空舞台、原有业务读数与超限确认行为。

### 第 4 次验收

2026-12-11 · 验收人 Codex

按 T011 路径对照验收。在仓库外镜像复跑当前源码和已安装依赖，关闭 pnpm 的自动依赖安装；Chrome 实测镜像的构建产物，旧版对照另用 HEAD b96ed2f 构建。测试及截图留在仓库外。本轮仅修改本卡状态与验收记录，无提交、无付费模型调用。已停止本轮启动的 4188、4189，原 4174 进程仍在监听。GitHub 看板的 T010 状态已同步为「进行中」并读回确认。

#### 通过的部分（返工时不要动坏）

1. **复跑命令。** 根目录 `pnpm vitest run` 为 **10 文件、87 项全过**，其中 Plot／Meter 21 项，组合程序 11 项。`pnpm typecheck` 的 5 个工作区通过，`pnpm --filter ./examples/ui-docs build` 退出 0，产出 147 个 HTML 文件。有 Vite 体积警告。
2. **第 3 次问题 1 的原例与五组预设。** 在 Playground 原样粘贴 `root = Text(0)     != null ? Text(800) : Text(99)`（五个空格）回放，只见骨架和最终 800；旧例 `root = Text(100 * 8)` 同样通过。以浏览器动画帧采样，01／02／03／T007-41／T008-15 分别记录 173／185／336／53／33 帧，五组的无内容且无占位帧、可见错误帧和零尺寸画布均为 0，回放无控制台异常。02 开播即暂停仍有骨架，单步可见标题、正确码表与读数，无「暂无数据」误报；切组件树再切回、换预设及编辑到 42 后均可恢复。闭合三元的变体仍失败，见下。
3. **第 3 次问题 2 的原边界。** 实际输入 `Meter({label:"Max boundary",min:999999999999999.5,value:3})` 得「暂无数据」；补上 `max:1000000000000000` 得读数 3。缺 value 时，显式错误量程、颜色字符串、字符串 max/min 和非法 tone 仍能就地报错。Plot 的非对象层、字符串或布尔值 y，以及 `Meter("abc")` 均报局部错误。正常 42% 和前后文字不受影响。空值的未知键仍能绕过校验，见下。
4. **第 3 次问题 3、4。** 空 rule 加两行 line 的 Plot 在约 32% 回放进度出现画布，终态数据为 `[[0,1],[1,2]]`；纯 rule 持续显示 y=2，纯空 rule 完成后为「暂无数据」，仍未到达数据的 rule 保持骨架。双语参数表已说明空数组语义。原 `@Pow(10,-323)` 纵轴反例实测两轴范围 0–1、间隔 0.25，实例数据保留 `1e-323`；极小横轴同样有有效刻度。全负数据 `[-20,-10]` 的纵轴是 −20 到 0，间隔 5；±1e15 可画，±1e308 局部拒绝。 [Plot 参数表](../../examples/ui-docs/content/docs/extensions/data-visualization/plot.mdx)
5. **第 3 次问题 5。** 03 已确认并展开预览后输入 30,000 个汉字，确认禁用、徽标消失、JSON 和「复制 JSON」均隐藏；切换模式后保持，改短后复制恢复，徽标仍不出现。超限输入一次状态更新取样捕获到 7 次美化序列化和 2 次紧凑序列化，重复求值仍在，本轮未测时延。独立用 `tiktoken 0.14.0 / o200k_base.encode_ordinary` 复数纯程序，中英分别 459／437、481／454、716／699，T009 中文基线 410／366／521。旧 03 三段为 1278，合并减少 43.97%，报告的「约 44%」正确。
6. **前几轮通过项抽查。** 01 实际拖到 32 为 89%／80%／590 ms、异常、定位点 `[32,590]`，复原到 8 为 31%／36%／110 ms、正常、`[8,110]`，400 ms 阈值保留。02 实际拖动 10%／20%／40% 对应 ¥270／¥30、¥240／¥0（保本）、¥180／−¥60（−33.3%，弧线截在 0），定位点和复原均正常，双语与 01 的组件集合相同，单测通过。03 两个名字框与 JSON 同步，带引号、反斜杠和换行的预览与剪贴板逐字符一致（222 字节）；逐次确认后分别改名称、任务、模型、模式、温度和三项权限，八项都清除确认，重置复原原值。
7. **文档、旧例与首屏。** 旧中英文 composable 地址跳转到「计算与模拟」，两种语言的配置联动锚点由该页实际点击可达。英文亮色、中文暗色及 390px 暗色可用，窄屏三个舞台均为 343／343px，展开 JSON 也无横向溢出。禁用 JS 检查构建的双语页面，两个模拟和 11 个输入舞台均有骨架，未输出按空状态求出的读数。旧布局 3 例、交互图 2 例、输入 10 例均挂载，无局部错误。按 T009 清单核对，旧 167 个 ID 全在，其 253 份现行中英文源码解析均无错误；与历史源码逐字一致沿用上一轮记录。生产构建直接加载或刷新带 `?preset=` 的 Playground 会报一次 React #418 后恢复，同一 T007 预设在 HEAD 构建已可复现；从文档点入及无查询参数打开均无报错。

#### 必须返工

1. **高｜合法三元表达式的变体仍显示错误读数。** 在 Playground 粘贴 `root = Text(0, "sm")     != null ? Text(800) : Text(99)` 并点击「流式回放」。完整程序只显示 800，回放中却先显示 0。另测 `root = Col([Text(0), Text(1)])     != null ? Text(800) : Text(99)` 也出现 0。两例均无前向引用。首例的 19 字符前缀按参数逗号截断，列表反例也会按列表项逗号截断，两例都提前渲染了随后用于顶层比较的左操作数。收紧这类发布条件，保留五个预设中已经验证的渐进展示，由 OpenUI 继续负责语法解析和求值。 [共享流尾](../../examples/ui-docs/app/components/playground/stream-tail.ts#L49)
2. **中｜Meter 缺值分支会丢弃非法键。** 在 Playground 输入 `root = Meter({label:"Null color",value:missingValue,max:100,color:null})`，当前显示「暂无数据」。把 `color:null` 改成 `unexpected:null` 结果相同；补成 `value:42` 后，`color:null` 又能正确报告未知键。缺值时应仅把允许缺失的读数和上限作缺数据处理，并把其余键交给严格 Schema，保留原近上界例的空态和错误量程提示。 [Meter 缺值分支](../../examples/ui-docs/app/extensions/data-visualization/meter/schema.ts#L27)

#### 返工后的验收

- 用 Playground 原速播放原闭合三元、带第二参数的三元及带列表的三元，逐帧确认只出现占位或 800。加入这些变体的真实分块或逐字符回归，复测五组预设与 02 暂停，确认图表、码表和列表仍可渐进出现。
- 在同一舞台放入缺值加两个 null 未知键、近上界缺 max、反向量程和合法 42% 四类案例。逐个确认局部报错、合法空态与正常读数，并保留空 rule、极小轴和超限隐藏复制入口的浏览器回归。
- 重跑本轮三条命令，复核 01、02、03 交互及旧例。两处问题通过后再改卡片与看板状态。

**总体结论：验收未通过。**

### 返工说明（第 4 次验收后）

2026-12-17 · Claude

只改了「必须返工」的两项，加了对应测试；「通过的部分」没有动。

**1. 合法三元表达式的变体显示错误读数（高）：已修复**

- 原因：截断允许在组件调用和列表内部的逗号后切。但语句里任何一层括号，都可能在闭合后成为运算符的左操作数，切在里面就会把操作数当成整句的值显示出来。`Text(0, "sm")` 和 `Col([Text(0), Text(1)])` 是两例，换成多行写法同样会出错。另外按 `@openuidev/lang-core` 1.3.0 的 `scanNewCompleted`（`dist/validation-Bv8wBmzC.mjs:3302`），顶层换行后若下一个非空字符是 `?`，语句还会继续。所以原来「顶层换行即切点」的规则也会让 `root = Text(0)` 后接一行 `? Text(800) : Text(99)` 先显示 0，这是第三处同类问题，一并修复。
- 改法：[stream-tail.ts](../../examples/ui-docs/app/components/playground/stream-tail.ts) 改为只在「OpenUI 认定已写完的语句」之后切，规则照搬 `scanNewCompleted`：
  - 换行在所有括号之外，也不在未闭合的 `? :` 里；
  - 下一个非空字符已经到达，并且不是 `?`；下一字符还没到时先扣下，因为这一句可能还没写完。
- 括号里不再设切点，语句逐句出现，出现后不再变化。仍然只认引号、转义、注释、括号和三元，解析和求值都交给 OpenUI（D3、D9）。
- 取舍：一条很长的单行语句会整句出现，写完之前显示骨架，不再按参数逐个出现。文档站全部 compose 和 genui 程序都是一句一行，图表程序的数据和配置本来就是对象，整体到达，所以五组预设看到的渐进顺序没有变化，见下表。

**2. Meter 缺值分支丢弃非法键（中）：已修复**

- [meter/schema.ts](../../examples/ui-docs/app/extensions/data-visualization/meter/schema.ts) 缺值分支只把空的 `value`、`max` 当作缺数据去掉，其余键按原样交给严格 Schema，包括值为 `null` 的键。
- 这样 `color: null`、`unexpected: null` 会报未知键；`unit: null`、`tone: null` 会报类型错误，与有读数时的就绪分支一致。全文档站没有给 Meter 传 `null` 字段的示例，现有示例不受影响。

**新增和改动的测试**

- `plot-meter.test.ts`：
  - 「stream tail」一节按新规则重写：整句才显示；三种左操作数写法、`?` 续行和跨行三元都不提前显示；字符串和注释里的 `?`、`#`、括号不影响判断；切点只前进。
  - 新增 Meter 一条：两个 null 未知键、只缺 max 加 null 键、`unit`／`tone` 为 null 都报错；缺值、近上界缺 max 仍为空态；反向量程报错；42% 就绪。
- `compose-programs.test.ts`：「stream tail never yields an intermediate value」加入 5 个反例，逐字符截断求值，断言显示过的文字都在终稿里：带第二参数、带列表、多行列表、`?` 续行，以及列表项里的三元加 `[1, 2, 3].length`。
- 原有「01、02 流式中确实显示过码表和曲线」「Meter、Plot 只显示终值」两条照常通过。

**复跑**

- 根目录 `pnpm vitest run`：11 个文件、97 项通过（原 95 项，stream tail 一节由 4 条改为 5 条，另加 Meter 1 条）。
- `pnpm typecheck`：5 个工作区通过。
- `pnpm --filter @vizdown/ui-docs build`：退出 0，151 个 HTML 文件。

**浏览器实测**（4174 开发服务器，Playground 1× 原速，浏览器面板在前台，用 `requestAnimationFrame` 逐帧采样舞台）

| 程序 | 依次出现 | 无内容又无骨架的帧 | 错误帧 |
| --- | --- | --- | --- |
| `root = Text(0, "sm")     != null ? Text(800) : Text(99)` | 骨架 → 800 | 0 | 0 |
| `root = Text(0)     != null ? Text(800) : Text(99)` | 骨架 → 800 | 0 | 0 |
| `root = Col([Text(0), Text(1)])     != null ? …` | 骨架 → 800 | 0 | 0 |
| 同上，列表分成多行 | 骨架 → 800 | 0 | 0 |
| `root = Text(0)` 换行 `? Text(800)` 换行 `: Text(99)` | 骨架 → 800 | 0 | 0 |
| `root = Text(100 * 8)` | 骨架 → 800 | 0 | 0 |
| compose-01 | 骨架 → 标题 → 两个码表 31%／36% → 读数 110 ms → 图表骨架 → 曲线 | 0 | 0 |
| compose-02 | 骨架 → 标题 → 码表 11.1%／90% → 读数 → 图表骨架 → 曲线 | 0 | 0 |
| compose-03 | 骨架 → 名称卡 → 任务卡 → 联动配置卡 | 0 | 0 |
| chart-41-simulator | 骨架 → 码表与读数 → 曲线 → 标题区 | 0 | 0 |
| genui-15 | 骨架 → 输入框与「Research Agent」 | 0 | 0 |

- 02 开播即暂停：显示骨架。随后单步依次出现标题、正确码表（毛利率 11.1%，量程 0–25%；成交价占标价比 90%，量程 50–100%）和读数，没有「暂无数据」误报。
- Meter 同一舞台四类案例：
  - 缺值加 `color: null, unexpected: null`：报 `Unrecognized keys: "color", "unexpected"`；
  - 只加 `unexpected: null`：报未知键；
  - 近上界缺 max：显示「暂无数据」；
  - 反向量程：报 `max must be greater than min`；
  - 合法值：显示 42%。
  - 截图：[evidence/T010-rework4-meter-cases.jpg](./evidence/T010-rework4-meter-cases.jpg)。

**顺带修复：深色模式首屏的浅色卡片（不在验收意见里，2026-12-17 用户在本会话确认修复）**

- 现象：深色模式下首次加载文档页或 Playground，预览卡片先按浅色显示（浅底加浅色骨架），挂载后才切到深色。T013 验收时发现，T013 之前的 `mermaid-diagram/flow` 页同样能复现。
- 原因：本卡第 1 次返工加的挂载门控只管内容，不管主题。`useDocumentTheme()` 在服务端和客户端第一帧都返回 `light`，所以预渲染的 HTML 把 `data-openui-theme`／`data-mode` 写成 `light`。页首脚本虽然已经给 `<html>` 加上 `dark`，在水合完成之前卡片仍按浅色显示。
- 改法：
  - [openui-preview.tsx](../../examples/ui-docs/app/components/openui-preview.tsx) 和 [playground.tsx](../../examples/ui-docs/app/components/playground/playground.tsx) 的舞台在挂载前写 `auto`，挂载后写实际主题。读取站点主题和挂载标记在同一个 effect 批次里更新，中间没有写错主题的一帧。`ThemeProvider` 和渲染器照旧只在挂载后出现。
  - CSS 给 `auto` 加上跟随 `<html>` 的规则：`.ds-stage`、`.ds-play__stage`（背景与设备框颜色变量）在 `.dark` 下按深色；`.vz-skeleton` 在 `.dark` 下按深色，否则按浅色。其余按主题区分的规则只作用于渲染出来的内容，那时主题已经确定，不用改。
- 实测（静态构建，4192 托管，测完已关闭）：
  - 预渲染 HTML 里卡片为 `data-mode="auto"`。
  - 用不执行脚本的 iframe 模拟水合前的状态：`<html>` 为 `dark` 时，舞台背景 `rgb(31,31,33)`、骨架 `rgb(38,38,38)`；为 `light` 时分别是 `rgb(250,250,250)` 和 `rgb(240,240,240)`。文档页、区块页和 Playground 都一样。
  - 深色模式下真实刷新：水合后卡片为 `dark`，Mermaid 表面为 `dark`；切到浅色后全部变 `light`；单张卡片手动选深色仍然生效。控制台没有 React #418 等水合不一致报错。
  - `pnpm vitest run` 97 项通过，ui-docs typecheck 通过，build 退出 0。

**没有动的地方**

- Plot（空 rule、极小轴）、`@Json`（超限隐藏复制入口）、01／03 交互：本轮代码没有改动，单测照常通过，浏览器未逐项复测。
- 正式流式入口 `VizdownStream` 仍未加截断，按原计划随 T012 迁包时搬去（T012 第 4 步）。
- 没有提交。

### 第 5 次验收

2026-12-18 · 验收人 Antigravity（复核第 4 次验收后的返工与深色首屏防闪烁修复）

#### 复跑

- `pnpm typecheck`：5 个工作区全过。
- 根目录 `pnpm test`（vitest）：11 个文件、97 项全过。
- `pnpm --filter @vizdown/ui-docs build`：退出 0。

#### 浏览器实测（Playwright 无头 Chromium，1280×860，`localhost:4174`）

1. **三元表达式流式回放（返工项 1）**：四组用例逐帧采样均只出现 `[SKEL] → 800`，无空帧、无错误帧：
   - `root = Text(0, "sm")     != null ? Text(800) : Text(99)`：609ms 完成，`sawEmptyNoSkel: 0`，`sawError: 0`。
   - `root = Col([Text(0), Text(1)])     != null ? Text(800) : Text(99)`：606ms 完成，`sawEmptyNoSkel: 0`，`sawError: 0`。
   - `root = Text(0)\n? Text(800)\n: Text(99)`：612ms 完成，`sawEmptyNoSkel: 0`，`sawError: 0`。
   - `root = Text(100 * 8)`：601ms 完成，`sawEmptyNoSkel: 0`，`sawError: 0`。
2. **Meter 缺值与未知键边界（返工项 2）**：同一舞台五例实测截图 [evidence/T010-accept5-meter-cases.png](./evidence/T010-accept5-meter-cases.png)：
   - 缺值 + `color: null, unexpected: null` → 局部报错 `Meter: Unrecognized keys: "color", "unexpected"`。
   - 仅缺 max + `color: null` → 局部报错 `Meter: Unrecognized key: "color"`。
   - 近上界缺 max → 空态「暂无数据」。
   - 反向量程 → 局部报错 `Meter: max: max must be greater than min`。
   - 合法值 → 正常渲染半圆码表 `42%`（`0%`–`100%`）。
3. **深色模式首屏防闪烁（顺带修复）**：
   - 预渲染 HTML `/docs/extensions/diagrams/mermaid-diagram/flow` 确认含 `data-mode="auto"`。
   - 深色刷新后三个 `.ds-stage` 为 `data-mode="dark"`、`rgb(31, 31, 33)`；切浅色后全部变为 `data-mode="light"`、`rgb(250, 250, 250)`；控制台 0 报错。

**总体结论：验收通过。**
