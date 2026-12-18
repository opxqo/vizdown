# 方案 A 的四份改写稿

代码围栏为手写的 OpenUI 设计稿。原生组件、状态绑定、派生公式保持 OpenUI Lang 写法。`Plot`、`Meter`、`@Json` 是拟新增注册项。复制、清除确认状态复用 UI Docs 的扩展。图件参数见[主报告](../composable-genui.md#方案-a用可组合的图件配合现有编辑卡片)。本附录展示语义与交互，版本落地和视觉回放留到后续任务。

## 1. 原题，41 号并发 Agent 模拟器

默认 8，读数为 110 ms、31% 和 36%。最大并发 32 时延迟 590 ms，CPU 89%，内存 80%，触发高负载提示。曲线固定展示 0–32，移动滑块更新曲线定位点、两个码表和主读数。初值、域、阈值与现有预设一致。 [当前公式](../../../examples/ui-docs/app/extensions/charts/compile-option.ts#L447) · [41 号预设](../../../examples/ui-docs/app/data/chart-presets.ts#L1014)

```viz
root = Col([Card([Title("并发 Agent 压力模拟", "md"), Caption("数学模拟，未运行真实压力测试。"), meters, readout, plot, control, reset])])
$c = 8
meters = Grid([Meter({label: "CPU 使用率", value: cpu, max: 100, unit: "%"}), Meter({label: "内存使用率", value: memory, max: 100, unit: "%"})])
readout = Row([Caption("模拟响应延迟"), Title(latency + " ms", "lg"), Badge(latency > 400 ? "负载异常" : "负载正常", latency > 400 ? "warning" : "success")])
plot = Plot({title: "并发与响应延迟", xLabel: "并发 Agent 数量", yLabel: "响应延迟", unit: "ms", layers: [{mark: "line", data: curve, x: "c", y: "latency", xType: "number"}, {mark: "point", data: [{c: $c, latency: latency}], x: "c", y: "latency", xType: "number", role: "highlight"}]})
control = Slider($c, 1, 32, 1, "并发 Agent 数量")
reset = Button("恢复默认", @Reset($c), "outline")
latency = @Round(65 + 2 * $c + 0.45 * $c * $c)
cpu = @Clamp(@Round(12 + 2.4 * $c), 0, 100)
memory = @Clamp(@Round(22 + 1.8 * $c), 0, 100)
curve = @Each(@Range(0, 33), "c", {c: c, latency: @Round(65 + 2 * c + 0.45 * c * c)})
```

## 2. 换领域，电商折扣测算

复用上一个稿的同一套 Slider、Meter、Plot、标题、徽标和重置按钮。标价 ¥300，假定单位成本 ¥240，折扣范围 0–40%。默认 10% 时成交价 ¥270、折扣率 10%、成交价为标价的 90%，毛利 ¥30。折扣超过 20% 时出现低于成本提示。该例展示一套结构如何承载新的字段、单位、文案和数学关系。 [当前 41 号固定标签与码表](../../../examples/ui-docs/app/extensions/charts/interactive-chart.tsx#L672)

```viz
root = Col([Card([Title("电商折扣测算", "md"), Caption("假设标价 ¥300、单位成本 ¥240，未计运费与税费。"), meters, readout, plot, control, reset])])
$d = 10
meters = Grid([Meter({label: "折扣率", value: $d, max: 100, unit: "%"}), Meter({label: "成交价占标价比", value: 100 - $d, max: 100, unit: "%"})])
readout = Row([Caption("成交价"), Title("¥" + price, "lg"), Badge(price < 240 ? "低于成本" : "达到成本", price < 240 ? "warning" : "success")])
plot = Plot({title: "折扣与单件毛利", xLabel: "折扣率（%）", yLabel: "单件毛利", unit: "¥", layers: [{mark: "line", data: curve, x: "discount", y: "margin", xType: "number"}, {mark: "point", data: [{discount: $d, margin: price - 240}], x: "discount", y: "margin", xType: "number", role: "highlight"}]})
control = Slider($d, 0, 40, 1, "折扣率", "%")
reset = Button("恢复默认", @Reset($d), "outline")
price = 300 * (100 - $d) / 100
curve = @Each(@Range(0, 41), "d", {discount: d, margin: 300 * (100 - d) / 100 - 240})
```

## 3. T008 片段，15／16／24 共用配置

三个区块在同一根下。两个名称输入共享 `$name`，任务输入及配置读同一 `$task`。改任何字段后清除确认，改回也需重新确认，这是本稿对跨区块编辑采用的一致规则。原稿 24 的自身编辑回调显式清除确认，15／16 的原稿回调只设置被共享的值。配置 JSON 由宿主一次序列化，预览和复制复用同一结果。计数以原稿 JS UTF-16 长度为准，包括空白。状态与操作均局部。 [T008 15／16／24 原稿](../../tasks/evidence/T008-original-source.js#L338) · [当前独立三份程序](../../../examples/ui-docs/app/data/genui-programs.ts#L262)

```viz
root = Col([nameBox, taskBox, configBox, clearSaved])
$name = "Research Agent"
$task = "分析 AI Agent 的技术发展趋势。"
$model = "auto"
$mode = "balanced"
$temp = 0.7
$web = true
$code = false
$memory = true
$saved = false
$preview = false
nameBox = Card([Input($name, "Agent 名称", "text", "请输入智能体名称"), Caption("当前名称：" + @Default($name, "未填写"))])
taskBox = Card([TextArea($task, "任务提示词"), Row([Caption(($task || "").length + " 个字符"), Button("清空", @Set($task, ""), "outline"), CopyButton("复制任务", $task)])])
configBox = Card([Title("联动配置", "md"), Input($name, "Agent 名称"), Select($model, models, "模型供应商"), Label("执行模式"), SegmentedControl($mode, modes), Slider($temp, 0, 2, 0.1, "Temperature"), Checkbox($web, "Web Search"), Checkbox($code, "Code Execution"), Checkbox($memory, "Memory System"), actions, saved, preview])
actions = Row([Button("恢复默认", @Reset($name, $task, $model, $mode, $temp, $web, $code, $memory, $saved), "outline"), Button($preview ? "收起 JSON" : "预览 JSON", @Set($preview, !$preview), "outline"), Button("确认配置", Action([@Set($saved, true), @Set($preview, true)]))])
saved = $saved ? Badge("已确认演示配置", "success") : null
preview = $preview ? Col([Code(json, "json"), CopyButton("复制 JSON", json)]) : null
clearSaved = ClearOnChange(json, $saved)
json = @Json({name: $name, model: $model, mode: $mode, temperature: $temp, tools: {webSearch: $web, codeExecution: $code, memory: $memory}, task: $task})
models = ["auto", "OpenAI", "Anthropic", "Google", "DeepSeek", "Local Model"]
modes = [{label: "快速", value: "fast"}, {label: "均衡", value: "balanced"}, {label: "深度", value: "deep"}]
```

## 4. 环形图加指标卡

环形分解和指标卡读取同一份数据，金额单位一致。图例顺序跟随数据行，色板、扇区角度、空心半径和小屏排版由前端决定。把图和关键数字放入同一张卡，避免重复讲一遍数据。 [当前环形图预设](../../../examples/ui-docs/app/data/chart-presets.ts) · [GenUI 03 的数字卡](../../../examples/ui-docs/app/data/genui-programs.ts)

```viz
root = Col([Card([Title("服务支出构成", "md"), summary, donut, Caption("三个部门的示例月度费用。")])])
summary = Grid([Col([Caption("总支出"), Title("¥" + @Sum(cost.amount), "xl")]), Col([Caption("计算占比"), Title(@Round(compute / @Sum(cost.amount) * 100) + "%", "xl")])])
donut = Plot({title: "按部门分解", unit: "¥", layers: [{mark: "arc", data: cost, theta: "amount", series: "department", variant: "ring"}]})
cost = [{department: "计算", amount: 60}, {department: "存储", amount: 30}, {department: "网络", amount: 10}]
compute = @Sum(@Filter(cost, "department", "==", "计算").amount)
```

## Token 核对

以 `tiktoken 0.14.0 / o200k_base` 对纯程序内容计数，围栏和标题均排除，中文预设优先，找不到中文版本时用默认。见[计量口径](../composable-genui.md#计量口径)。先测各现行预设，再测上面程序，跨现有文件的基线分别编码后求和。

| 改写稿 | 新稿 token | 当前写法 token | 同口径说明 |
| --- | ---: | ---: | --- |
| 41 并发 | 410 | 122 | 直接测量现有 `chart-41-simulator` 中文预设。现有专件由前端供应公式、标记、文案和仪表结构，所以输出短 |
| 电商折扣 | 366 | 218（近似） | 下方是只用现有组件的同题稿，显示两个文字读数和折线，省去码表和同图定位点。当前 41 专件无法切换到该领域 |
| T008 15／16／24 | 521 | 1278 | 直接测量现有三个中文程序之和。它们单独呈现，合并后多了跨段联动，UI 配置也有简化 |
| 环形图与指标卡 | 194 | 163（原生 Chart）／135（专件静态） | 两份同数据对照稿见下。实际 `chart-20-donut` + `genui-03` 预设之和是 294，内容不同，仅供体积参照 |

电商折扣的现有组件近似稿。文字读数、状态和曲线可随重置或滑块更新，交互表现少了两个码表和曲线定位点。

```openui
root = Col([Card([Title("电商折扣测算", "md"), Caption("假设标价 ¥300、单位成本 ¥240，未计运费与税费。"), summary, Chart("line", curve, "discount", ["margin"]), Slider($d, 0, 40, 1, "折扣率", "%"), Button("恢复默认", @Reset($d), "outline")])])
$d = 10
price = 300 * (100 - $d) / 100
summary = Row([Text("折扣 " + $d + "%"), Text("成交价占比 " + (100 - $d) + "%"), Title("¥" + price, "lg"), Badge(price < 240 ? "低于成本" : "达到成本", price < 240 ? "warning" : "success")])
curve = @Each(@Range(0, 41), "d", {discount: d, margin: 300 * (100 - d) / 100 - 240})
```

环形图的主要对照直接使用原生 `Chart`。它能与 KPI 共用同一份数据，普通单图无需新的绘图入口。该对照覆盖图与指标的同源更新，未要求与 T007 专件的单位格式、导出等体验完全等价。

```openui
root = Col([Card([Title("服务支出构成", "md"), summary, donut, Caption("三个部门的示例月度费用。")])])
summary = Grid([Col([Caption("总支出"), Title("¥" + @Sum(cost.amount), "xl")]), Col([Caption("计算占比"), Title(@Round(compute / @Sum(cost.amount) * 100) + "%", "xl")])])
donut = Chart("donut", cost, "department", ["amount"])
cost = [{department: "计算", amount: 60}, {department: "存储", amount: 30}, {department: "网络", amount: 10}]
compute = @Sum(@Filter(cost, "department", "==", "计算").amount)
```

另保留测量较短的静态写法。现有 `InteractiveChart` 接受环形图专用输入，普通数字卡预填总量和比例。

```openui
root = Col([chart, summary])
chart = InteractiveChart("donut", {items: [{name: "计算", value: 60}, {name: "存储", value: 30}, {name: "网络", value: 10}]}, {title: "按部门分解", unit: "¥"})
summary = Card([Title("服务支出构成", "md"), Grid([Col([Caption("总支出"), Title("¥100", "xl")]), Col([Caption("计算占比"), Title("60%", "xl")])], 2), Caption("三个部门的示例月度费用。")])
```
