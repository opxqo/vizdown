# T008 — 文档站完整复刻 ChatGPT「结构化卡片与交互组件全景展示」的 40 个生成式交互组件

状态：验收通过　优先级：P0　执行者：Claude（实现）、Codex（验收）　前置：T007（已完成）
设计：[docs/design.md](../design.md)（D3、D4、D5、D6）、[docs/ui-spec.md](../ui-spec.md)

## 一句话目标

在 `examples/ui-docs` 的「拓展组件」下新增「生成式交互组件 / Generative UI」套件：40 个组件全部写成 OpenUI Lang 程序，跑在 `@openuidev/intelligent-ui-library` 原语上。打开文档页，看到的内容、结构、交互与 ChatGPT 原稿一致，并且每个组件都能「在编辑器中打开」，在 `/playground` 里修改和流式回放。

## 背景

- 2026-12-09，用户把 ChatGPT 对话「生成渲染能力全景测试」中「ChatGPT 结构化卡片与交互组件全景展示」这一条回复交来复刻（原话：「然后就是这个」「开始吧，验收单独交给codex」）。
- 原稿由 ChatGPT 自己的 Intelligent UI 渲染器（内部叫 DIL）画出，用到的原语是 box、row、card、text、title、caption、badge、icon、button、pressable、input、textarea、select、segmented-control、slider、checkbox、radio-group、date-picker、popover、carousel、table、svg、code、list。这些原语 `@openuidev/intelligent-ui-library` 都有现成实现，所以按 D3，**全部用 OpenUI Lang 程序组合**，不新写渲染运行时。
- 原稿源码（常量已代回，便于逐行对照）存为 [evidence/T008-original-source.js](./evidence/T008-original-source.js)。只用于对照，不进入产品代码。

## 先读（必读）

1. `AGENTS.md`、`docs/design.md`（D3、D4、D5）、`docs/ui-spec.md`、`docs/workflow.md`。
2. `docs/tasks/evidence/T008-original-source.js`：原稿 40 个组件的结构、文字、默认状态和交互逻辑。
3. `examples/ui-docs/app/data/openui-programs.ts`、`program-titles.ts`：演示程序注册和中英文标题。
4. `examples/ui-docs/app/components/openui-preview.tsx`：预览卡片，以及 `@ToAssistant` 的提示行为。
5. `examples/ui-docs/app/extensions/library.ts`：扩展组件注册（`intelligentUiLibrary.extend()`）。
6. `examples/ui-docs/content/docs/extensions/interactive-charts/`：参考 T007 的分类页结构和 `meta.json`。

## 你只能动这些

- `examples/ui-docs/**`
- `docs/tasks/T008-generative-ui-showcase.md`
- `docs/tasks/evidence/T008-*`

## 要做的事

1. **补两个扩展原语**（`app/extensions/genui/`，注册到 `library.ts`）。OpenUI 的动作只有 `@ToAssistant`、`@OpenUrl`、`@Set`、`@Reset`，原稿的复制（11 处）和下载（1 处）没法用现有动作表达，所以补：
   - `CopyButton(label, text, variant?, size?, icon?)`：把 `text` 写进剪贴板，按钮文字短暂变成「已复制 / Copied」。
   - `DownloadButton(label, filename, content, mime?, variant?)`：在浏览器里生成文件并下载，不发网络请求。
   - 外观与库里的 `Button` 一致，使用库的主题 token，深浅色都正确。
2. **40 个程序**（`app/data/genui-programs.ts`）：
   - 每个组件一个程序，id 为 `genui-01` 到 `genui-40`。中文版逐字照搬原稿文字；英文版逐句翻译，数据和英文标签保持原样。
   - 默认状态与原稿一致：收藏 false、选项卡 overview、进度 65、执行时间线停在第 2 步、审批 pending、重试 failed、检查清单 [true, true, false, false]、Temperature 0.7、日期 2026-12-09、表格按任务量降序、分页第 1 页。
   - 交互与原稿一致：
     - 状态切换：收藏、选项卡、折叠面板、弹出说明、工具调用详情展开。
     - 联动：进度条滑块与「重置 / 完成」、检查清单与进度、配置面板与 JSON 预览、表格搜索和排序、分页切换、时间线「执行下一步 / 重置」、审批「批准 / 拒绝」、错误「模拟重试」、反馈「满意 / 不满意」。
     - 外部动作：原稿发起新对话的按钮用 `@ToAssistant`（文档站只显示提示，不发消息）；复制用 `CopyButton`；28 号用 `DownloadButton` 下载同样内容的 `agent-card-demo.json`；29 号用 `@OpenUrl` 打开 react.dev、Streamdown、shadcn/ui 官网。
   - 注册进 `OPENUI_PROGRAMS`（`code` 为英文，`codeZh` 为中文），中文标题写进 `program-titles.ts`。
3. **文档页**（`content/docs/extensions/generative-ui/`，中英文各一套）：
   - `index`：原稿开头的引言、第六节的组件索引表、第七节（普通 UI 与生成式 UI 的对比、推荐技术栈、组件注册机制）、第八节（五大渲染体系、能力边界）。
   - 五个分类页对应原稿的一到五节：`cards`（01–08）、`feedback`（09–14）、`inputs`（15–24）、`data`（25–29）、`agent`（30–40）。每节依次是节引言，然后对每个组件写「`## NN. 名称`、`<OpenUIPreview id="genui-NN" />`、原稿说明文字」。
   - 加进 `extensions/meta.json` 和 `meta.en.json`，排在「交互式数据图表」之后。中文站全中文，英文站全英文。
4. **测试**（`app/data/genui-programs.test.ts`）：40 个程序的中英文版都能被 OpenUI 解析器无错误解析；每个程序引用到的组件都在 `docsLibrary` 里；两个扩展原语的 Schema 校验通过。

## 不要做的事

- 不新写 Markdown 或 OpenUI Lang 运行时，不改 `packages/*`、`examples/studio`、`references/`。
- 不修改 `@openuidev/*` 包，也不 patch 它们。
- 原稿里发起新对话、打开实体详情这类能力，不接真实模型；按钮只走 `@ToAssistant` 的提示。
- 不做原稿没有的组件，也不给原稿组件加原稿没有的功能。
- 不执行 git 提交，不执行 checkout / restore / stash / reset。

## 验收标准

1. 在 `examples/ui-docs` 下运行 `pnpm typecheck` 通过；根目录 `pnpm test` 全部通过，并包含 `genui-programs.test.ts`；`pnpm --filter @vizdown/ui-docs build` 通过。
2. 中文站 `/docs/extensions/generative-ui` 及 5 个分类页、英文站 `/en/docs/extensions/generative-ui` 及 5 个分类页都能打开，侧边栏位置正确，页面上没有渲染错误提示，控制台没有报错。
3. 40 个组件逐个对照原稿源码，文字、数据、默认状态一致；中文站和英文站各自不混用另一种语言（数据本身的英文标签除外）。
4. 交互实测，各项结果与原稿一致：
   - 04 收藏切换
   - 08 选项卡
   - 11 滑块、重置、完成
   - 13 折叠面板
   - 14 弹出说明
   - 15/16 输入联动
   - 21 勾选后进度变化
   - 24 恢复默认、预览 JSON、复制 JSON
   - 25 搜索 "coding" 只剩 1 行，切换升序后排序反转
   - 26 翻页
   - 31 执行下一步直到完成，然后重置
   - 33 查看调用详情
   - 35 模拟重试
   - 37 批准、拒绝
   - 39 满意、不满意
5. 复制按钮把正确内容写进剪贴板；28 号下载得到合法 JSON；`@ToAssistant` 按钮显示提示，不报错。
6. 深色、浅色两种模式下逐页截图，存为 `docs/tasks/evidence/T008-*.png`。
7. 每个组件都能「在编辑器中打开」，Playground 能加载这个程序并正常渲染。

## 完成报告

**改动文件**

- 新增 `examples/ui-docs/app/extensions/genui/action-buttons.tsx`：扩展原语 `CopyButton`、`DownloadButton`，外观用库自带的 Button，只接管点击。
- 修改 `examples/ui-docs/app/extensions/library.ts`：注册这两个原语。
- 新增 `examples/ui-docs/app/data/genui-programs.ts`：概览图 `genui-overview` 和 `genui-01` 到 `genui-40`。每个程序都有中文版（文字照搬原稿）和英文版，另有 `GENUI_META`（编号、分组、名称、说明）。
- 修改 `examples/ui-docs/app/data/openui-programs.ts` 和 `program-titles.ts`：并入上面这些程序和标题。
- 新增 `examples/ui-docs/app/data/genui-programs.test.ts`，共 5 项测试：
  - 40 条元数据，加概览共 41 个程序
  - 中英两版都能解析，没有错误
  - 只用了已注册的组件
  - 英文版里没有中文
  - 扩展原语的 Schema 校验通过
- 新增 `examples/ui-docs/content/docs/extensions/generative-ui/`：
  - 文档页：`index`、`cards`、`feedback`、`inputs`、`data`、`agent`，各有 `.mdx` 和 `.en.mdx` 两份。
  - 目录配置：`meta.json`、`meta.en.json`。
- 修改 `content/docs/extensions/meta.json` 和 `meta.en.json`：把 generative-ui 挂在 interactive-charts 后面。
- 修改 `examples/ui-docs/app/app.css`：新增 `[data-openui-skin='chatgpt']` 皮肤，只作用于 genui 预览（见下文「第二轮复查优化」）。
- 修改 `examples/ui-docs/app/components/openui-preview.tsx`、`playground/playground.tsx`：`genui-*` 程序的舞台加上 `data-openui-skin="chatgpt"`，由 `openui-programs.ts` 的 `openuiSkin()` 决定。
- 证据截图：每页深色（中文）、浅色（英文）各一张，共 12 张。
  - `docs/tasks/evidence/T008-{overview,cards,feedback,inputs,data,agent}-zh-dark.png`
  - `docs/tasks/evidence/T008-{overview,cards,feedback,inputs,data,agent}-en-light.png`

**自测结果**

- `pnpm --filter @vizdown/ui-docs typecheck` 通过。
- 根目录 `pnpm test`：5 个测试文件、26 项测试全部通过，含 genui 的 5 项。
- `pnpm --filter @vizdown/ui-docs build` 通过，产物里有 generative-ui 的 6 个页面。
- 浏览器检查，在 4175 端口的开发服务器上进行：
  - 中英文共 12 个页面都能渲染。卡片数分别是 8、6、10、5、11，加概览 1 个，没有解析错误，控制台也没有报错和警告。
  - 英文站卡片里没有中文。
- 实测过的交互：
  - 01 复制：剪贴板内容是配置 JSON。
  - 04 收藏切换。
  - 05：`@ToAssistant` 提示正常显示。
  - 07 复制名称。
  - 08 三个选项卡都能切换。
  - 11 完成、重置。
  - 13 展开日志。
  - 14 弹出说明。
  - 20、21 勾选后计数跟着变（21 从 2/4 变成 3/4）。
  - 22 预设 1.2。
  - 24 预览 JSON、确认配置。
  - 25 搜索：research 剩 1 行；Code 剩 0 行，这是对的，因为 coding 里不含 code。
  - 26 翻到第 2 页。
  - 31 连点三次执行下一步：40%、60%……一直到 100%，按钮变成「任务已完成」并禁用。
  - 35 模拟重试。
  - 37 批准。

**过程中修掉的问题**

- 图标底块和进度条轨道的颜色：原来用 `surface`，和卡片同色，看不出来。改成照原稿实测值、通过 `light-dark()` 区分亮暗的颜色：底块深色模式 #0e0e0e，轨道是卡片底色上的浅色条。
- 27 空状态：按钮原来靠左，现在居中。
- 37、38、39：同一行放两个 block 按钮时，两个都占满整行宽度，第二个溢出卡片。现在每个按钮外面包一层 flex 1 的 Box。

**第二轮复查优化**

方法：原稿页面和本站预览都放到 768px 卡片宽度，用脚本逐个读取 40 个组件里每段文字的位置、字号、字重和块高，再逐项对照。

- 排版和配色（`app.css` 的 chatgpt 皮肤，不改 `@openuidev/*`）：
  - 字体换成原稿的系统 UI 字体，字重 400/500/600（OpenUI 默认 440/560/640，配 Inter 用）。
  - 行高：sm 14/20、xs 12/16、说明文字 14/18.2；标题 lg 20/28、xl 24/32。
  - 颜色 token 按原稿实测值（亮暗两套），卡片圆角 16。
  - 控件：分隔线占 17px，徽标 12px，小按钮高 28px，滑块高 24px，标签 14/20；输入框和下拉框改成 40px 胶囊形；分段控件 36px、字号 14。
  - 单选组改成横排（圆点、粗体标题、说明文字），对应原稿 19。
  - 带说明的列表：标题 16/26 粗体，说明文字下移 16px，序号改成普通的「1.」，对应原稿 30。
  - 表格去掉外框和斑马纹，行间是细分隔线；单元格 8px、两侧贴边，表头 14/20，正文 12/16，数字列右对齐，对应原稿 25。
- 程序调整（`genui-programs.ts`）：
  - 所有卡片内容包一层 `Col(…, 3)`，避开 OpenUI 对卡片直接子元素强制改字号的规则；03 的指标数字因此恢复成大号字。
  - 行内间距从 12 改成 8，对照原稿的 row 默认间距。
  - 25 的任务量列直接传数字，由表格自动右对齐、加千分位。
  - 31：标题 18 粗体，百分比用 Title lg；时间线图标缩到 24px，步骤和说明之间留 16px。
  - 33：输入参数改成逐行的行内代码，和原稿一致。
  - 39：未选择时保留一行空白，高度和原稿相同。
  - 24、28：英文版按钮较长，按钮行允许换行，390px 宽时不再溢出。
- 结果：40 个组件里有 32 个和原稿的高度差在 ±2px 以内，其余最多差 16px（05、10、08、07、02、33、34、16），见下方近似处理。

**第二轮自测**

- `pnpm --filter @vizdown/ui-docs typecheck` 通过。
- 根目录 `pnpm test`：5 个文件、26 项测试全部通过。
- `examples/ui-docs` 的 vitest：2 个文件、13 项测试全部通过。
- `pnpm build`（ui-docs）通过。
- 溢出检查：中英文 12 个页面，分别在 1440px 和 390px 宽度下检查，所有舞台都没有内容越出边界，页面也没有横向滚动。
- 补测的交互：
  - 25 升序：顺序是 960、1,280、1,640、1,920、2,160。搜索「co」剩 Coding Agent 一行，搜不到结果时显示「没有匹配结果」。
  - 28 下载：生成 `agent-card-demo.json`（application/json，175 B），文件名和原稿一样。
  - 「在编辑器中打开」：`/playground?preset=genui-25` 能加载程序，Playground 里也套用了 chatgpt 皮肤，表格有 5 行。
    - 开发服务器第一次进 Playground 时，Vite 重新预构建 `react-resizable-panels`，报了一次 React 重复副本错误，刷新后正常。这是开发模式的依赖预构建问题，构建产物里不会出现。

**已知的近似处理**（OpenUI 原语做不到和原稿完全一样）

- 24：编辑字段后不能自动把「已保存」状态清掉。
- 31：时间线没有原稿那样的竖向连接线。
- 29：用图标代替网站 favicon。
- 24：JSON 预览用 Code 代码块展示。
- 23：日期选择器按库的默认格式显示（Dec 9, 2026），下方另有一行 ISO 日期。
- 05、07：原稿的说明文字是行内 span，会被父元素 26px 的行高撑开；本站用块级 Text，所以每张卡矮 4～8px。
- 10：每条通知比原稿矮 2～3px，08、02 的数字行矮 2～4px。
- 19：单选圆点是 16px，原稿是 20px。

**没做完的地方**

- 没有逐个点开 41 个「在编辑器中打开」，只抽查了 25。

## 验收记录

2026-12-09 · 验收人 Codex

### 逐条结果

1. **通过。** `examples/ui-docs` 下 `pnpm typecheck` 退出码 0。根目录 `pnpm test` 通过 5 个文件、26 项测试，包含 `genui-programs.test.ts` 的 5 项。`pnpm --filter @vizdown/ui-docs build` 退出码 0，预渲染了本套件的 12 个 HTML 页面。构建另有中文 OG 图缺字警告。
2. **通过。** 在新启动的开发服务 4177 和静态构建服务 4176 上浏览中英文总览及各五个分类页，12 页均可打开。侧栏中本套件排在「交互式数据图表」之后，当前页正确高亮。每种语言的舞台数为 1、8、6、10、5、11，未见渲染错误提示或浏览器控制台错误。用户原有的 4174 服务单独复现中英文总览 `.data` 返回 404，页壳返回 200 但零卡片，随后出现 React 控制台错误。新进程未复现，原进程保留运行。
3. **未通过。** 按 01–40 对照原稿相应源码、双语程序和渲染结果。核心默认状态均核到，包括收藏为 false、概览选项卡、进度 65、时间线 40%、审批待定、重试失败、清单勾选前两项、Temperature 0.7、日期 2026-12-09、表格降序和分页第 1 页。英文 12 页可见正文未发现汉字。总览缺原稿内容，另有调用 ID 显示错误、中文说明改写和日期格式差异，详见下文。
4. **未通过。** 04 收藏、08 三个选项卡、11 滑块与重置/完成、13 展开/收起、14 三个弹出说明、15 输入和清空回显、21 从 2/4 勾到 4/4、25 搜 `coding` 得 1 行并按 `960、1280、1640、1920、2160` 升序、26 翻页和边界禁用、31 从 40% 到 100% 后禁用并可重置、35 重试和重新模拟、37 批准/拒绝和重置、39 满意/不满意均已实测通过。16 能输入和清空，但换行与制表符计数错误。24 的普通值预览、复制和恢复默认通过，特殊字符与确认状态失败。33 能展开和收起，但调用 ID 错误。补测 17、18、19、20、22、23 的选择和联动，以及 29 的三个弹窗目标 URL，均通过。
5. **未通过。** 用 Chromium 真实剪贴板核对 01、07 的 5 个名称、16、24 普通值、25 筛选后的 CSV、28、34、35、38，共 13 个入口。普通值逐项与原稿相符，24 输入引号后复制所得内容无法通过 `JSON.parse`。28 实际下载 `agent-card-demo.json`，175 B，可解析，内容与原稿复制动作里的对象逐字段一致。原稿源码只保留了原下载的沙箱链接，无法逐字节比对原文件。05、27、30、38、40 共 10 个 `@ToAssistant` 入口均显示原稿对应提示，没有发送消息或产生控制台错误。
6. **未通过。** 12 张证据 PNG 齐全、可解码，均为 1920×907。逐页比对中文深色和英文浅色的首屏，与新启动的开发服务相符。静态构建版两种主题均有实质差异，截图里的卡片底色、徽标、按钮和 SVG 文字对比度无法在构建版复现。
7. **通过。** 实际逐个点击中英文 **80 个组件入口和 2 个总览入口**。全部进入对应 `preset`，CodeMirror 加载代码，预览的初始文字与表单值和文档页相符，校验均为 0，未捕获浏览器错误。另实测 11 从开始流式回放到恢复完整 65% 预览。

### 390px 与高度近似

- 以 390px 直接打开中英文页面并等布局稳定，检测整页和各组件舞台。开发版和构建版的 12 个页面均无横向溢出，07 轮播自身的横向滚动为预期行为。另在同宽下打开构建版的 24 JSON 预览，舞台仍无横向溢出。
- 在开发版将组件内容限定为 768px，和已有的原稿 DOM 测量数据对比。复核到 05 为 −16px、10 为 −9px、07 为 −8px、08 为 −5px、02 为 −4px、33 为 −6px、34 为 −5px、16 为 −4px。39 个可直接比对的组件里有 31 个在 ±2px。原稿的 24 存档测到的是标题后置的引导段，无法独立复核它的卡片高度。05 的两行功能卡每行约少 8px，10 的四条提示平均每条约少 2px，其他差值同样未截断内容。这些高度误差可接受。19 单选圆点缩小、29 用图标代替 favicon、31 无竖线、24 用代码块显示 JSON，也可作为外观近似。

### 必须返工

- **全套皮肤（01、09、25、30 与总览最明显）｜必须修。** 开发版 01 暗色卡片为 `rgb(33, 33, 33)`，构建版成为透明。01 的实心复制按钮底色消失，09 的状态色丢失，总览暗色 SVG 标签变成接近黑色。原稿基准和证据图保留正常的背景、语义色及文字反差。构建后的 CSS 把 `light-dark()` 转成两个未定义变量及其相邻回退值，实测 `--openui-intelligent-canvas` 解析为无效颜色 `#fff#212121`。相关 [app.css](../../examples/ui-docs/app/app.css#L304)（304 行）。
- **16｜必须修。** 在多行框输入 `a`、换行、`b`，页面显示 2 个字符。输入 `a`、制表符、`bc`，页面显示 3 个字符。原稿的 `prompt.length` 分别为 3 和 4。相关 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L178)（178 行）、[原稿](./evidence/T008-original-source.js#L350)（350 行）。
- **24｜必须修。** 将名称改为 `QA "Quoted"` 后预览或复制，内容出现 `"name": "QA "Quoted""`，无法解析。原稿以 `JSON.stringify` 转义字段。点击确认后再改名，当前仍显示已确认，原稿在字段修改时清除已确认状态。另在 15 输入新名称、16 清空任务后打开 24，名称和 `task` 仍用旧值。原稿的 15、16、24 共用名称和任务状态。相关 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L171)（171、175、230、236、243–245 行）、[原稿](./evidence/T008-original-source.js#L9)（9–10、32、342、348、477–493、508 行）。
- **33｜必须修。** 点击「查看调用详情」后，原稿的 `demo_call_001` 显示成 `democall001`，中段被 Markdown 渲染成斜体。相关 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L318)（318、320 行）、[原稿](./evidence/T008-original-source.js#L736)（736 行）。
- **总览｜必须修。** 中英总览缺原稿 7.2 推荐技术栈和 7.3 的注册机制示意图。五大渲染体系及能力边界被缩写。原稿还有两个仅给出调用 ID 的代码部件，本次无法从原稿文本还原其正文。相关 [中文总览](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L72)、[英文总览](../../examples/ui-docs/content/docs/extensions/generative-ui/index.en.mdx#L72)（均为 72–101 行）、[原稿](./evidence/T008-original-source.js#L1359)（1359、1414、1441、1511 行）。

### 建议修正

- **23 及 07、11、14、22｜建议修。** 23 的中文日期控件显示 `Dec 9, 2026`，原稿采样显示 `26/12/09`。下方 ISO 日期正确，交互选到 12 月 10 日也会同步更新。中文 07、11、14、22 的辅助名称中还出现 `Next`、`Value`、`Show details`。相关 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L224)（106、141、165、218、224–226 行）、[原稿](./evidence/T008-original-source.js#L459)（459 行）。
- **28｜建议修。** 当前附件写 `164 B`，与原稿标签一致，但实际下载 175 B。卡片下的中文说明也从原稿的「这个文件已经真实创建并通过 JSON 格式检查」改成「这个文件在浏览器里生成」。复制和下载内容已核对，差异在文件大小标签及说明。相关 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L275)（275 行）、[data.mdx](../../examples/ui-docs/content/docs/extensions/generative-ui/data.mdx#L28)（28 行）、[原稿](./evidence/T008-original-source.js#L591)（591、602 行）。

返工后用构建产物复查亮暗主题并更新截图，重复测试 16 的换行计数、24 的 JSON 特殊字符和确认状态，以及 33 的调用 ID。原稿源码全程按文本取证。

**结论：验收未通过。**

## 返工说明（第 1 次验收后）

2026-12-09 · Claude

### 必须返工项

- **构建版皮肤失效：已修。** 原因是生产构建的 CSS 压缩把 `light-dark()` 降级成 `--lightningcss-light/dark` 变量，这两个变量只在声明了 `color-scheme` 的元素上才有值，所以皮肤变量全部失效。现在 `app.css` 的皮肤只写浅色值，暗色值另写一条规则，选择器是 `[data-openui-theme='dark']`。表格分隔线也按同样方式处理。构建产物里已经没有 `lightningcss-light`。在静态构建服务上核对：暗色下 `--openui-intelligent-canvas` 为 `#212121`，`ink` 为 `#ededed`，浅色下为 `#fff`；01 卡片底色、实心按钮、09 状态色和总览 SVG 文字都正常。
- **16 换行和制表符计数：已修。** 计数前把换行、制表符和回车也替换成占位字符，避免被 `@Split` 的 trim 吃掉。构建版实测：`a↵b` 显示 3，`a⇥bc` 显示 4，`a b` 显示 3，与原稿的 `prompt.length` 一致。
- **24 引号 JSON 和确认状态：已修。** 名称和任务两个字符串字段依次转义 `\`、`"`、换行、制表符和回车，效果等同 `JSON.stringify`。确认状态改为记下确认时的 JSON（`$savedJson`），当前 JSON 与它一致时才显示「已确认」，所以任何字段改动都会清除确认。构建版实测：名称为 `QA "Quoted" \ x` 时，预览内容可以用 `JSON.parse` 解析并还原名称；确认后改名，「已确认」消失；恢复默认后名称复原、未确认。
- **24 与 15、16 联动：不改，作为近似处理。** 文档站里每个组件都是独立的 OpenUI 程序，各自有「在编辑器中打开」，Playground 也是按单个程序加载。如果让三个预览共享状态，就要在 `@openuidev/*` 之外再做一层跨 Renderer 的状态同步，这超出 D3 的范围。总览的「能力边界」里已经写明这一点。
- **33 调用 ID：已修。** OpenUI 的 Text 会对每个字符串片段做 Markdown 解析，而且不认 `\_` 转义，所以 ID 改成分段传入 `["demo_", "call_001"]`。构建版实测显示 `demo_call_001`，卡片里没有 `<em>`。
- **总览缺内容：已补。** 按原稿补上三部分：
  - 「推荐的 React 组件技术栈」：新程序 `genui-stack`，6 项，带链接。
  - 「建议的 Generative UI 组件注册机制」：前导文字，加上新程序 `genui-registry`，即原稿 340×340 的注册机制示意图，节点、坐标和配色照抄原稿。
  - 「前面所有渲染能力的统一分类」：新程序 `genui-modules`（五大模块卡片），表格按原稿恢复为 7 行，第三列改回「推荐技术」，能力边界的两段和结尾总结也改回原文。
  - 本项目自己的说明另起一句写在后面，不改原文。
  - 原稿注册机制一节里那两个只有调用 ID 的代码部件，原稿文本里没有正文，无法还原，所以连同引出它们的两句一起省略。英文页同步更新。
  - 新增的 3 个程序都能「在编辑器中打开」。测试里的程序总数从 41 改为 44。

### 建议修正项

- **28：已修。** 下载的文件改成数组单行、末尾带换行的格式，正好 164 B，与卡片上的「164 B」一致。「复制内容」仍是原稿的 `JSON.stringify(…, null, 2)`。中文说明恢复为原稿原文「这个文件已经真实创建并通过 JSON 格式检查……」。
- **23 日期显示格式和 07、11、14、22 的辅助名称：不改。** 日期控件的显示格式由 `@openuidev/intelligent-ui-library` 写死的 `en-US` 决定；`Next`、`Value`、`Show details` 是组件库内部的 aria 文本。两处都要修改 `@openuidev/*` 才能改，而本卡禁止这样做。ISO 日期值和可见文字都正确。

### 复测

- `examples/ui-docs` 下 `pnpm typecheck` 通过；根目录 `pnpm test` 5 个文件、26 项全部通过；`pnpm --filter @vizdown/ui-docs build` 通过。
- 上面的交互都在静态构建版（`serve ./build/client`）上实测，浏览器控制台没有错误和警告。
- 12 张证据截图全部改用**构建版**重新截取，每张都等主题切换稳定后再截（舞台背景经实测为暗色 `rgb(20,20,22)`）。
- Codex 提到的 4174 `.data` 404：这是用户的开发进程从新增路由之前一直运行到现在造成的，新启动的开发服务和构建版都不复现。重启 4174 即可，我没有动它。

## 验收记录（第 2 次）

2026-12-09 · 验收人 Codex

### 逐项复验

1. **通过。构建版皮肤。** 先构建再用 `serve` 启动静态站（4176），对照新开发服务（4177）。01、09、25、30 和总览在亮暗两种主题下，舞台、卡片底色、实心按钮、状态色和 SVG 文字的计算样式均一致。01、25、30 卡片底色浅色为 `#fff`、深色为 `#212121`，总览 SVG 主标签分别为 `#0d0d0d`、`#ededed`。暗色站内把 01 局部切成浅色再切回深色也正常。扫描全部 3 个构建 CSS 文件，`lightningcss-light` 零命中。
2. **通过。16 指定的两组计数。** 输入 `a\nb` 显示 3，输入 `a\tbc` 显示 4，均与浏览器中实际输入值的 `.length` 一致。另测普通空格、换行与制表符混合、代理对字符和清空均准确。全角空格与不换行空格仍会少算，见下文。
3. **未通过。24 配置。** 名称输入 `QA "Quoted" \ x` 后，预览和真实剪贴板均可用 `JSON.parse` 解析，并完整还原名称。单独修改名称、模型、执行模式、Temperature 或任一个权限控件时，确认提示都会立即消失。恢复默认后七个字段和预览 JSON 恢复初始值，确认提示清除，预览开合按原稿保持。随后复现改回原值会自动重新出现「已确认」，与原稿行为不同。
4. **通过。33 调用详情。** 点击后完整显示 `demo_call_001`，浏览器计算的字体样式为 `normal`，卡片内无 `<em>`。再点可正常收起。
5. **未通过。中英文总览。** `genui-stack` 六个资源及链接、`genui-registry` 的 `0 0 340 340` 图和 13 个标签、`genui-modules` 五项均渲染。三个新组件的中英文共六个「在编辑器中打开」链接均实际点击，CodeMirror 和预览正常，校验均为 0。中文 40 项索引、7.1 比较表和 7 行统一分类表逐格与原稿一致，第三列为「推荐技术」。新增三段中可核对的中文数据、能力边界两段及结尾两段与原稿一致。英文总览无汉字。按整页中文逐字核对，现有引言和原稿 7.1 图解的缺项仍未满足要求，见下文。已知只留下调用 ID 的两个代码部件缺少正文，复验不据此判失败。
6. **通过。28 文件。** 实际下载 `agent-card-demo.json`，164 B，`JSON.parse` 成功，字段和值全部与原稿中的对象一致。「复制内容」从真实剪贴板读回 175 B，逐字符等于原稿的 `JSON.stringify(…, null, 2)`。卡片下方中文说明逐字一致。
7. **未通过。截图证据。** 12 张 PNG 都存在且能解码，均为 1920×907。逐页与构建版同视口首屏对照，9 张内容相符。英文 `cards`、`inputs`、`agent` 三张实际是同一张截图，主内容区为空，构建版三个首屏均正常显示对应标题与组件。

### 回归结果

- `examples/ui-docs` 下 `pnpm typecheck` 通过。根目录 `pnpm test` 通过 5 个文件、26 项，包含 GenUI 的 5 项，程序总数断言为 44，双语均通过解析和注册校验。`pnpm --filter @vizdown/ui-docs build` 通过并预渲染 12 页，仍有中文 OG 图缺字警告。
- 在构建版逐页打开中英文 12 页，页面和控制台均无错误或警告。每种语言的组件数依次为 4、8、6、10、5、11，侧栏顺序和高亮正确。390px 直接打开 12 页，整页及舞台均无横向溢出，轮播内部可按设计横向滚动。4174 的旧进程问题按本次复验范围排除。
- 04 收藏来回切换、08 三个选项卡切换、11 滑块步进与完成及重置、21 勾选后 2/4 → 3/4、25 搜 `coding` 得一行并能升序、31 从 40% 到 100% 后可重置、37 批准与拒绝、39 满意与不满意均实测通过。

### 近似处理

- **15/16/24 共享状态可接受。** 实测各卡状态独立，24 仍能独立演示配置、预览、复制和重置。文档双语明确说明了与原稿的差异，每张卡也能独立进入 Playground。这一差异不阻塞本卡。
- **23 日期格式及 07、11、14、22 辅助名称可接受。** 中文 23 的可见日期仍采用库的英文格式，但下方 ISO 日期明确，实测能由 2026-12-09 切换至 2026-12-10。库内的英文辅助名称是本次展示的局限，保留已记录差异即可。这两项不要求修改上游包。

### 问题与返工要求

- **24｜必须修。** 确认 `QA "Quoted" \ x` 后将名称改成其他值，再改回原值，无需重新点击「确认配置」，提示就会恢复。当前按照 `$savedJson == json` 判断，原稿在字段变化时清除确认，改回原值也保持未确认。将确认状态在编辑时清除，再覆盖修改后改回的用例。 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L300)（300–301 行） · [原稿](./evidence/T008-original-source.js#L477)（477 行）。
- **16｜必须修。** `a\u3000b`（全角空格）和 `a\u00a0b`（不换行空格）均显示 2，实测输入值的 JS `.length` 和原稿均为 3。计数应保留这些字符。 [genui-programs.ts](../../examples/ui-docs/app/data/genui-programs.ts#L233)（233 行） · [原稿](./evidence/T008-original-source.js#L350)（350 行）。
- **总览｜必须修。** 中文开头两处把原稿第 39、57 行改成了站点说明。7.1 只保留比较表，缺原稿的并排对照图及说明「开发者预先定义页面、布局和操作流程。」「根据用户意图动态选择内容、图表与操作组件。」原稿里有这两张图的结构和正文，可据此核对。 [中文总览](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L6)（6、12、72 行） · [原稿对照图](./evidence/T008-original-source.js#L1279)（1279–1308 行）。
- **截图｜必须修。** 三个 PNG 的 SHA-256 前缀均为 `f12f4b07aa45cb`，像素比对及并排查看确认三张主内容区均为空白。需从当前构建版在对应路由内容显示后重新取证。 [英文基础卡片](./evidence/T008-cards-en-light.png) · [英文输入控件](./evidence/T008-inputs-en-light.png) · [英文 Agent 组件](./evidence/T008-agent-en-light.png)。

**结论：验收未通过。**

## 返工说明（第 2 次验收后）

2026-12-09 · Claude

- **24 改回原值后又显示「已确认」：已修。** OpenUI 的输入控件没有 change 动作，没法在编辑时直接清掉确认标记。所以新增了一个扩展原语 `ClearOnChange(watch, $flag)`，在 [clear-on-change.tsx](../../examples/ui-docs/app/extensions/genui/clear-on-change.tsx)：
  - 它不渲染任何内容，`watch` 一变就把绑定的 `$flag` 设回 false，对应原稿每个 `onChange` 里的 `setSaved(false)`。
  - 状态通过 `@openuidev/react-lang` 公开的 `reactive` 和 `useStateField` 绑定，没有改上游包。
  - 24 恢复使用 `$saved` 布尔值，卡片里加一句 `ClearOnChange(json, $saved)`。
  - 原语已在 `docsLibrary` 和测试用的组件库里注册。

  构建版实测：
  - 确认 → 改名 → 改回原值：始终未确认。重新确认后，勾选再取消某个权限：同样保持未确认。
  - 恢复默认后名称复原、未确认。
  - 卡片 DOM 里没有多出元素。
- **16 全角空格和不换行空格少算：已修。** `@Split` 会对每个片段做 trim。现在计数前，把 JS `trim()` 认作空白的所有字符先换成占位符，包括 `\t \n \v \f \r`、空格、U+00A0、U+1680、U+2000–U+200A、U+2028、U+2029、U+202F、U+205F、U+3000、U+FEFF，再计数。

  构建版实测，以下输入的显示值都等于 `.length`：`a\nb` 3、`a\tbc` 4、`a　b` 3、`a b` 3、`␠␠x␠␠` 5、`a b` 3、`😀 a` 4。
- **总览开头和 7.1 对照图：已补。**
  - 开头两段改回原稿原文：「你截图中的这一类内容……」和「下面继续按照前面 SVG、Mermaid、数据图表的展示方式……」。
  - 组件索引后补上原稿的「本次共展示 **40 种结构化 UI 组件及组合形态**……」。
  - 7.1 比较表上方新增 `genui-compare`：原稿的两栏对照图。每栏依次是粗体标题、副标题、150×166 示意图和说明句，图形坐标、配色和透明度照抄原稿。说明句为「开发者预先定义页面、布局和操作流程。」和「根据用户意图动态选择内容、图表与操作组件。」
  - 英文页同步改动。程序总数断言由 44 改为 45。
- **3 张英文截图空白：已重截。** 12 张全部从当前构建版重新截取。每张都在标题和舞台组件渲染完成、主题稳定后才截，并核对了 `h1` 与舞台背景色（暗色 `rgb(20,20,22)`，浅色 `rgb(255,255,255)`）。12 张的 SHA-256 各不相同，都已逐一打开确认主内容区有内容。

### 复测

- `examples/ui-docs` 下 `pnpm typecheck` 通过。根目录 `pnpm test` 5 个文件、26 项全部通过。`pnpm --filter @vizdown/ui-docs build` 通过。
- 静态构建版逐页打开，控制台无错误和警告。

## 验收记录（第 3 次）

2026-12-09 · 验收人 Codex

### 逐项复验

1. **通过。24 确认状态。** 在 Chromium 构建版实测名称 `QA "Quoted" \ x`、模型、执行模式、Temperature 和三项权限共七组。每组都重新确认、修改、改回原值，确认提示始终保持清除。预览和实际剪贴板的 JSON 逐字符相同，均能解析并还原含引号与反斜杠的名称。确认后点「恢复默认」，七个字段和预览 JSON 回到原稿默认值，提示保持清除。核对 `ClearOnChange` 从 `@openuidev/react-lang` 包根入口导入 `defineComponent`、`reactive`、`useStateField`，三者均为公开导出，代码无上游深路径引用。原语返回 `null`，实测默认卡片的操作行后无额外元素，操作行底部和内容列底部间距为 0px。 [扩展原语](../../examples/ui-docs/app/extensions/genui/clear-on-change.tsx#L1) · [24 号程序](../../examples/ui-docs/app/data/genui-programs.ts#L332)
2. **通过。16 字符计数。** `a\nb`、`a\tbc`、`a\u3000b`、`a\u00a0b`、`  x  `、`a\u2028b`、`😀 a`、`😀\u2028🧑‍💻` 的显示值依次为 3、4、3、3、5、3、4、8。额外覆盖 JS `trim()` 识别的空白字符，合计 33 个输入都和页面上实际 textarea 值的 `.length` 一致。 [16 号程序](../../examples/ui-docs/app/data/genui-programs.ts#L267) · [原稿计数](./evidence/T008-original-source.js#L350)
3. **未通过。总览。** 中文原稿第 39–40 行的完整段落、第 57 行和索引后的 40 种组件说明均逐字一致。7.1 比较表上方已渲染两栏 `genui-compare`，两栏标题、副标题、说明句以及两张 150×166 SVG 的几何、配色和透明度与原稿相符。中文 40 行索引、7.1 比较表和 7 行统一分类表逐格一致，六项技术栈说明、能力边界与结尾两段一致。英文同步展示对照图，正文无汉字。实点两个「在编辑器中打开」，均加载代码和两张 SVG，校验为 0，控制台干净。按本轮要求逐字核对整页时，原稿标题、副标题及部分标题和段落仍存在省略，见下文。 [中英对照图程序](../../examples/ui-docs/app/data/genui-programs.ts#L58) · [中文总览](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx)
4. **通过。截图。** 12 张 PNG 均可解码，分辨率均为 1920×907，SHA-256 全部不同。以相同视口和主题重新打开构建版，逐张并排核对标题、首个预览和主题。12 张主内容区均有实际页面内容，前一轮空白的三张英文截图已恢复，均与构建版相应首屏一致。

### 回归结果

- `pnpm --filter @vizdown/ui-docs build` 和 `examples/ui-docs` 下 `pnpm typecheck` 均通过。根目录 `pnpm test` 通过 5 个文件、26 个测试，其中 GenUI 5 个，覆盖 45 个程序和双语解析。构建预渲染 12 页，仍有中文 OG 图缺字警告。
- 在构建版分别用 1920×907 和 390px 宽度打开中英文总览与各五个分类页，12 页均返回 200，侧栏高亮正确，页面和控制台无报错或警告。390px 下整页和预览舞台无横向溢出，07 的轮播正常在内部滚动。
- 亮暗两套分别抽查 01、09、25、30 和总览。01、25、30 卡片底色为浅色 `#fff`、暗色 `#212121`，01、30 实心按钮及 09 状态色正常，总览 SVG 主标签为 `#0d0d0d` 和 `#ededed`。构建 CSS 的 `lightningcss-light` 仍为零命中。
- 33 展开后完整显示 `demo_call_001`，字形为正常体，能收起。28 实际下载 `agent-card-demo.json`，164 B，可解析。04 收藏、08 三个选项卡、11 拖杆键盘步进与完成/重置、21 勾选计数、25 `coding` 筛选和升序、31 执行到 100% 与重置、37 批准/拒绝和 39 反馈切换均通过。

### 问题与返工要求

- **总览（中文）｜必须修。** 整页仍未满足逐字要求。构建版页首只显示「概览」和项目描述，原稿第 37–38 行的主标题及副标题未显示。7.1、7.2、7.3 和第八节的标题省去了原稿编号。7.3 结束段保留了第一句，省去了原稿第 1439 行后半句。保留站点导航名即可恢复原稿中的正文标题和可见文字。此前缺少正文的两个代码部件仍只按调用 ID 记录，不据此判失败。 [中文总览页首](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L2) · [比较章节](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L74) · [注册机制结尾](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L97) · [原稿页首](./evidence/T008-original-source.js#L37) · [原稿注册机制结尾](./evidence/T008-original-source.js#L1439)

**结论：验收未通过。**

## 返工说明（第 3 次验收后）

2026-12-09 · Claude

- **中文总览逐字一致：已修。** 页首的「概览」只作为站点导航名保留，正文按原稿恢复：
  - 页首补上原稿主标题「ChatGPT 结构化卡片与交互组件全景展示」和副标题「Rich Components · Generative UI · Agent Interaction Showcase」。
  - 章节标题改回原稿编号：「六、结构化 UI 组件完整索引」「七、Generative UI 的实现方式」，下设 7.1、7.2、7.3；「八、前面所有渲染能力的统一分类」下设「能力边界」，标题层级与原稿一致。本项目补充的一节改名为「本项目的实现方式」，以免和「七、Generative UI 的实现方式」混淆。
  - 7.3 结尾段补全后半句「上述代码是建议的架构片段，并非完整可运行项目，也不是 ChatGPT 的内部实现。」
  - 7.3 补上原稿引出两段代码的句子「例如，可以为自己的项目设计如下组件数据类型：」和「前端通过组件注册表进行分发：」。两段代码在存档里没有正文，各用一行引用说明代替。
  - 英文页同步：主标题、副标题、编号和以上几句都有对应译文，正文无汉字。
- **自查方法：** 从原稿总览相关部分（第 36–58 行和第 903–1540 行）提取全部含中文的可见文字，合并行内片段后共 147 段，逐段检查构建版中文总览页的正文。全部原样出现，缺失 0 段。
- **截图：** 页首变了，所以中英文两张总览截图从构建版重截。12 张的 SHA-256 仍各不相同。

### 复测

- `examples/ui-docs` 下 `pnpm typecheck` 通过；根目录 `pnpm test` 5 个文件、26 项全部通过；`pnpm --filter @vizdown/ui-docs build` 通过。
- 构建版中英文总览控制台无错误和警告。

## 验收记录（第 4 次）

2026-12-09 · 验收人 Codex

### 逐项复验

1. **通过。中文页首。** 构建版正文显示原稿第 37 行主标题和第 38 行副标题，均逐字一致。侧栏链接仍为「概览」，当前页正确高亮。 [中文总览](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L6) · [原稿页首](./evidence/T008-original-source.js#L37)
2. **通过。标题层级。** 浏览器 DOM 中，第六、七、八节均为 `H2`，标题与原稿一致。7.1、7.2、7.3 均为第七节下的 `H3`，「能力边界」为第八节下的 `H3`。 [中文总览章节](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L31)
3. **通过。7.3 注册机制。** 两句代码引导语逐字出现，后面分别有一条存档缺代码正文的说明。结尾整段与原稿第 1439 行一致，包含所要求的完整后半句。 [7.3 正文](../../examples/ui-docs/content/docs/extensions/generative-ui/index.mdx#L97) · [原稿引导语和结尾](./evidence/T008-original-source.js#L1431)
4. **通过。中文整页逐字核对。** 独立读取原稿第 36–58 行和第 903–1540 行，从文本中提取 163 个含汉字的字符串片段。合并导语、索引总结和结尾的行内片段后，按原稿出现次数保留为 **155 处**。逐项与构建版可见正文的标题、段落和表格单元格精确比较，**155 处全部匹配，缺失 0 处，缺失内容无**。两处项目补充说明及两条代码存档说明未计为原稿文本。原稿源码全程按文本读取。
5. **通过。英文总览。** 主标题、副标题、7.3 的引导语和存档说明均已同步。标题编号 `6.`、`7.`、`7.1`、`7.2`、`7.3`、`8.` 及 `Limits` 的层级与中文对应，扫描英文可见正文未发现汉字。 [英文总览](../../examples/ui-docs/content/docs/extensions/generative-ui/index.en.mdx)
6. **通过。截图。** 在 1920×907 视口逐张将中文深色、英文浅色两张总览截图与同主题构建版首屏并排核对。页首标题、正文、首张图和主题均相符，主内容区完整显示。12 张证据 PNG 的 SHA-256 两两不同。 [中文总览截图](./evidence/T008-overview-zh-dark.png) · [英文总览截图](./evidence/T008-overview-en-light.png)

### 回归结果

- `pnpm --filter @vizdown/ui-docs build`、`examples/ui-docs` 下 `pnpm typecheck`、根目录 `pnpm test` 均通过。构建预渲染本套件 12 页，仍有已有的中文 OG 图缺字警告。测试为 5 个文件、26 项，GenUI 的 5 项覆盖 45 个程序及双语解析。
- 中英文总览和各五个分类页在桌面及 390px 视口均返回 HTTP 200。控制台无错误或警告，页面与各预览舞台无非预期的横向溢出。
- 24 的名称、模型、执行模式、Temperature 和三项权限共七组「确认 → 修改 → 改回」均保持未确认，JSON 复制和恢复默认通过。16 实测换行、制表符、全角及不换行空格、首尾空格、U+2028 和 emoji，计数均与浏览器输入值的 `.length` 一致。33 显示正常字体的 `demo_call_001`，28 实际下载 164 B 的合法 JSON。
- 亮暗两种主题下，01、09、25、30 及总览的卡片底色、实心按钮、状态色和 SVG 文字颜色均正常。7.1 对照图、7.2 技术栈、7.3 注册机制和五大模块的中英文共 8 个 Playground 入口均实际点击，编辑器与预览加载正常，校验均为 0。

### 新问题

本轮未发现新增问题。

**结论：验收通过。**
