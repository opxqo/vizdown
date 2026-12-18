# T008 DIL 静态盘点

基准是仓库现有的 [T008 原稿存档](../../tasks/evidence/T008-original-source.js)，以及 [T008 最终验收](../../tasks/T008-generative-ui-showcase.md#验收记录第-4-次)。这里只描述该文件中观测到的属性及子元素用法。必填性、所有合法子类型和完整 DIL 注册表均未查到。统计静态调用位置，循环里的调用模板计一次，条件的两个分支分别计数。

```sh
rg -o --no-filename '@\("[a-z-]+"' docs/tasks/evidence/T008-original-source.js | sort | uniq -c | sort -nr
```

41 个小写名称，1,455 处。另有 18 处 Fragment、10 处宿主 `Link`、2 处宿主占位节点和 1 处程序体调用。连同这些调用外形共 1,486 处。下表的「—」表示此存档没有显式属性或没有子元素。

| 分类 | 原语 | 次数 | 观测到的显式属性 | 观测到的子元素及用法 |
| --- | --- | ---: | --- | --- |
| 布局 | `box` | 115 | align, background, border, clip, flex, gap, height, justify, padding, radius, size, width | 通用容器，可空，承载文字、容器、控件、图形。border 既可为布尔也有单侧对象，padding 有分侧写法 |
| 布局 | `row` | 77 | align, gap, justify | 行内排列容器、文字、图标、按钮及 Spacer |
| 布局 | `card` | 27 | gap | 文字、布局、控件、表格、图形等分区节点 |
| 布局 | `divider` | 41 | — | — |
| 布局 | `spacer` | 26 | — | —，多用于行中推开两端 |
| 布局 | `grid` | 6 | columns, gap | `grid-item`，也通过列表映射生成 |
| 布局 | `grid-item` | 12 | — | 卡片、文字和控件，可混排 |
| 布局 | `carousel` | 1 | — | 映射生成多个 `carousel-item` |
| 布局 | `carousel-item` | 1 | width | `box`，其内为图标、文字和按钮 |
| 文字 | `text` | 400 | color, fill, fontSize, fontWeight, key, opacity, preserveWhitespace, size, tabularNums, textAlign, textAnchor, weight, x, y | 字符串、数字、行内节点（bold、code、宿主 Link）。在 SVG 中同名节点承担按坐标放置的文字 |
| 文字 | `caption` | 100 | — | 字符串、派生值和部分行内节点，例如 bold |
| 文字 | `title` | 81 | size, tabularNums | 字符串、派生值，可拼接多个片段 |
| 文字 | `bold` | 68 | — | 字符串、数字、宿主 Link |
| 文字 | `label` | 8 | — | 字符串 |
| 文字 | `code` | 4 | — | 单行文本值，出现在保留空白或代码行展示中 |
| 文字 | `math` | 2 | key, value | 无 children，两次都是未选中的条件分支 |
| 数据展示 | `table` | 5 | — | `table-row`，可用循环生成 |
| 数据展示 | `table-row` | 63 | — | `table-cell` |
| 数据展示 | `table-cell` | 225 | align, header | 纯文字、`text`、状态点和文字所在的 `row` |
| 数据展示 | `badge` | 3 | color | 字符串 |
| 数据展示 | `list` | 2 | connector, gap, marker | `list-item` |
| 数据展示 | `list-item` | 5 | marker | 文字、说明、布局节点，marker 也能接图标容器 |
| 图形 | `icon` | 72 | color, name, size | —，名称和语义色可以由状态选择 |
| 图形 | `favicon` | 3 | size, url | — |
| 图形 | `svg` | 6 | viewBox, width | rect、path、坐标 text、通过 Fragment 组合的节点 |
| 图形 | `rect` | 20 | fill, fillOpacity, height, rx, stroke, strokeOpacity, width, x, y | — |
| 图形 | `path` | 11 | d, fill, opacity, stroke, strokeWidth | — |
| 输入控件 | `button` | 37 | block, disabled, onClick, size, variant | 字符串、派生文本和 icon，可放在一起 |
| 输入控件 | `pressable` | 6 | border, gap, onClick, padding, radius | 可点击的容器，包含图标、布局和文字 |
| 输入控件 | `checkbox` | 7 | checked, lineThrough, onChange | 标签字符串或 box（带描述） |
| 输入控件 | `input` | 3 | onChange, placeholder, value | — |
| 输入控件 | `textarea` | 1 | onChange, placeholder, rows, value | — |
| 输入控件 | `select` | 3 | onChange, options, size, value | 无 children，选项对象含 label 和 value |
| 输入控件 | `segmented-control` | 3 | onChange, options, value | 无 children，选项对象含 label 和 value |
| 输入控件 | `slider` | 3 | max, min, onChange, step, value | — |
| 输入控件 | `radio-group` | 1 | onChange, value | `radio` |
| 输入控件 | `radio` | 3 | value | `box` 内有文字和说明 |
| 输入控件 | `date-picker` | 1 | block, onChange, value | —，示例中绑定 ISO 日期字符串 |
| 浮层 | `popover` | 1 | — | 顺序内含 `popover-trigger` 和 `popover-content` |
| 浮层 | `popover-trigger` | 1 | — | info 图标 |
| 浮层 | `popover-content` | 1 | — | 说明文字和加粗条目 |

补充调用不计入小写原语。Fragment 用于聚合兄弟节点。10 处宿主 `Link` 的显式字段为 `url`、`title`、`__resolutionId`，链接可含文字或使用 title。两个客户端部件占位只带 `key`、`invocationId`，存档未提供其正文。 [链接与附件](../../tasks/evidence/T008-original-source.js#L598) · [两个占位](../../tasks/evidence/T008-original-source.js#L1431)

## 状态与副作用

| API | 文本中的证据 |
| --- | --- |
| `DIL.render` / `DIL.useConstants` | 各 1 处。一个渲染入口、一个 `body:28` 程序体和根 Fragment。能看到常量读取初始化，读取值的实际业务消费未查到 |
| `DIL.useState(initial,{key})` | 25 处，各用一个显式字符串键。保存范围、刷新后恢复和跨会话语义未查到 |
| `DIL.useAppData(selector)` | 2 处。主程序读 `opGenui.modelDataBindings`，本存档没有进一步使用该局部绑定值。宿主适配代码的播放器上下文读 `opGenui.music` |
| `DIL.useRef` / `DIL.useEffect` / `DIL.useCallback` | 2 / 1 / 1 处，均在宿主适配代码的播放器帮助函数。它记录挂载和可用性，回调按两者判断，40 个演示没有调用播放器 |
| `GenUI.runAction` / `DIL.runAction` | 宿主提供 handler 时注册。前者接受动作名和 JSON 形输入，限制深度 32、按序列化字符计的预算 65,536，后者是兼容别名。主程序调用两者均为 0。实际注册动作名及服务执行语义未查到 |
| 主体调用的宿主动作 | `GenUI.copy` 9 处、`GenUI.issueNewTurn` 7 处、`GenUI.openUrl` 3 处。可见审批、任务进度和重试是本地演示状态。宿主动作绑定以静态代码记录为准 |

25 个键及初值可按 [声明](../../tasks/evidence/T008-original-source.js#L7) 逐项复核。浏览界面为 `favorite=false`、`tab="overview"`、`expanded=false`、`toolDetail=false`、`page=1`。配置为 `agentName="Research Agent"`、`prompt`（中文研究提示）、`model="auto"`、`mode="balanced"`、`temperature=0.7`、`webSearch=true`、`codeExecution=false`、`memory=true`、`selectedDate="2026-12-09"`、`choice="summary"`、`showConfig=false`、`saved=false`。数据、流程和反馈为 `query=""`、`sort="desc"`、`progress=65`、`stage=2`、`approval="pending"`、`retryState="failed"`、`feedback=""`、`checkedTasks=[true,true,false,false]`。

名称和任务在 15、16、24 之间共同驱动配置与预览。17、18、20、22 的模型、模式、权限和温度也被 24 读取。仅 24 自己的编辑回调显式清除 `saved`，所以本卡保留该片段实际观测到的边界。列表用 JS `filter`、`sort`、`map` 派生，配置以 `JSON.stringify` 生成预览，检查清单对数组做不可变更新。条件分支使用三元表达式，`__dilSafe` 按现场指定的 null、false、空数组或 undefined 兜底。 [输入与配置](../../tasks/evidence/T008-original-source.js#L338) · [数据表](../../tasks/evidence/T008-original-source.js#L516) · [宿主适配开始](../../tasks/evidence/T008-original-source.js#L1521)
