/**
 * Studio replay sample "拓展组件" (T012 Step 6.2).
 *
 * Each ```viz block reproduces an existing ui-docs example verbatim:
 * - InteractiveChart: chart-05-line
 * - SemanticDiagram:  diag-01-hierarchical
 * - MermaidDiagram:   mmd-01-flowchart
 * - Plot + Meter:     compose-01-concurrency
 */

export const EXTENSIONS_BENCHMARK_MARKDOWN = `# Vizdown 拓展组件回放样例

下面的混合流式内容在同一条回复里组合了正文与四个 \`\`\`viz 块，分别展示 \`InteractiveChart\`、\`SemanticDiagram\`、\`MermaidDiagram\` 以及可联动的 \`Plot\` + \`Meter\`。

## 1. 交互式折线图（\`chart-05-line\`）

\`\`\`viz
root = InteractiveChart("line", data, options)
data = {categories: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"], series: [{name: "请求量", values: [8200, 12000, 11000, 24000, 28000, 27000, 35000, 43000, 40000, 58000, 69000, 86000]}]}
options = {title: "AI Agent 请求量增长趋势", kpiLabel: "本月请求量", kpi: "86,420", kpiDelta: "↑ 24.8% 环比增长", yMin: 0, yMax: 100000, yStep: 25000}
\`\`\`

## 2. 语义化矢量架构图（\`diag-01-hierarchical\`）

\`\`\`viz
root = SemanticDiagram("hierarchy", nodes, edges)
nodes = [{id: "ui", label: "User Interface", sub: "React · TypeScript", tone: "neutral"}, {id: "rt", label: "Agent Runtime", sub: "Orchestration Engine", tone: "blue"}, {id: "model", label: "Model", sub: "Inference", tone: "purple"}, {id: "tools", label: "Tools", sub: "Execution", tone: "purple"}, {id: "mem", label: "Memory", sub: "Context", tone: "purple"}]
edges = [{from: "ui", to: "rt", arrow: "none"}, {from: "rt", to: "model", arrow: "none"}, {from: "rt", to: "tools", arrow: "none"}, {from: "rt", to: "mem", arrow: "none"}]
\`\`\`

## 3. Mermaid 流程图（\`mmd-01-flowchart\`）

\`\`\`viz
root = MermaidDiagram(code)
code = "flowchart TD\\n    A[User Request] --> B[Task Planning]\\n    B --> C{Need Tools?}\\n    C -->|Yes| D[Tool Execution]\\n    C -->|No| E[Generate Response]\\n    D --> F[Evaluate Result]\\n    F -->|Incomplete| B\\n    F -->|Complete| E\\n    E --> G[Final Answer]"
\`\`\`

## 4. 可组合模拟卡片（\`compose-01-concurrency\`）

\`\`\`viz
root = Col([card])
card = Card([head, meters, readout, plot, control, reset])
head = Col([Title("并发 Agent 压力模拟", "md"), Caption("数学模拟，未运行真实压力测试。")])
$c = 8
latency = @Round(65 + 2 * $c + 0.45 * $c * $c)
cpu = @Clamp(@Round(12 + 2.4 * $c), 0, 100)
memory = @Clamp(@Round(22 + 1.8 * $c), 0, 100)
high = latency > 400
curve = @Each(@Range(0, 33), "c", {c: c, latency: @Round(65 + 2 * c + 0.45 * c * c)})
meters = Grid([Meter({label: "CPU 使用率", value: cpu, max: 100, unit: "%", tone: cpu >= 85 ? "warning" : "neutral"}), Meter({label: "内存使用率", value: memory, max: 100, unit: "%", tone: memory >= 85 ? "warning" : "neutral"})])
readout = Row([Col([Caption("模拟响应延迟"), Title(latency + " ms", "lg")]), Spacer(), Badge(high ? "负载异常" : "负载正常", high ? "warning" : "success")])
plot = Plot({title: "并发与响应延迟", xLabel: "并发 Agent 数量", yLabel: "响应延迟", unit: "ms", layers: [{mark: "line", data: curve, x: "c", y: "latency"}, {mark: "rule", data: [{limit: 400}], y: "limit"}, {mark: "point", data: [{c: $c, latency: latency}], x: "c", y: "latency", role: "highlight"}]})
control = Slider($c, 1, 32, 1, "并发 Agent 数量")
reset = Button("恢复默认", @Reset($c), "outline")
\`\`\`
`;
