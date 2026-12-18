/**
 * T010 composable prototype: three programs built from the same small set of
 * building blocks (OpenUI layout, text and controls, plus Plot, Meter and @Json).
 *
 * Statement order follows the streaming rule from T009, adjusted so something is
 * on screen at once: `root`, the card frame and the static heading first, then
 * state and derived data, then the blocks that display them (in 03, the two cards
 * that only need `$name` and `$task` come right after those two). A formula still streaming is never on screen, because
 * nothing that displays it exists yet. Layout keeps OpenUI's default gaps: spacing
 * is the renderer's call, not the program's (D4).
 */

export const COMPOSE_IDS = ['compose-01-concurrency', 'compose-02-discount', 'compose-03-config'] as const;
export type ComposeId = (typeof COMPOSE_IDS)[number];

function build(zh: boolean): Record<ComposeId, string> {
  const t = (cn: string, en: string) => JSON.stringify(zh ? cn : en);

  const concurrency = `root = Col([card])
card = Card([head, meters, readout, plot, control, reset])
head = Col([Title(${t('并发 Agent 压力模拟', 'Concurrent agent load')}, "md"), Caption(${t('数学模拟，未运行真实压力测试。', 'A formula, not a real load test.')})])
$c = 8
latency = @Round(65 + 2 * $c + 0.45 * $c * $c)
cpu = @Clamp(@Round(12 + 2.4 * $c), 0, 100)
memory = @Clamp(@Round(22 + 1.8 * $c), 0, 100)
high = latency > 400
curve = @Each(@Range(0, 33), "c", {c: c, latency: @Round(65 + 2 * c + 0.45 * c * c)})
meters = Grid([Meter({label: ${t('CPU 使用率', 'CPU usage')}, value: cpu, max: 100, unit: "%", tone: cpu >= 85 ? "warning" : "neutral"}), Meter({label: ${t('内存使用率', 'Memory usage')}, value: memory, max: 100, unit: "%", tone: memory >= 85 ? "warning" : "neutral"})])
readout = Row([Col([Caption(${t('模拟响应延迟', 'Simulated latency')}), Title(latency + " ms", "lg")]), Spacer(), Badge(high ? ${t('负载异常', 'Abnormal load')} : ${t('负载正常', 'Normal load')}, high ? "warning" : "success")])
plot = Plot({title: ${t('并发与响应延迟', 'Concurrency and latency')}, xLabel: ${t('并发 Agent 数量', 'Concurrent agents')}, yLabel: ${t('响应延迟', 'Latency')}, unit: "ms", layers: [{mark: "line", data: curve, x: "c", y: "latency"}, {mark: "rule", data: [{limit: 400}], y: "limit"}, {mark: "point", data: [{c: $c, latency: latency}], x: "c", y: "latency", role: "highlight"}]})
control = Slider($c, 1, 32, 1, ${t('并发 Agent 数量', 'Concurrent agents')})
reset = Button(${t('恢复默认', 'Reset')}, @Reset($c), "outline")`;

  const discount = `root = Col([card])
card = Card([head, meters, readout, plot, control, reset])
head = Col([Title(${t('电商折扣测算', 'Discount calculator')}, "md"), Caption(${t('假设标价 ¥300、单位成本 ¥240，未计运费与税费。', 'Assumes a ¥300 list price and ¥240 unit cost, before shipping and tax.')})])
$d = 10
price = 300 * (100 - $d) / 100
margin = price - 240
marginRate = @Round(margin / price * 100, 1)
loss = margin < 0
curve = @Each(@Range(0, 41), "d", {d: d, margin: 300 * (100 - d) / 100 - 240})
meters = Grid([Meter({label: ${t('毛利率', 'Gross margin')}, value: marginRate, max: 25, unit: "%", tone: loss ? "danger" : "success"}), Meter({label: ${t('成交价占标价比', 'Price vs list price')}, value: 100 - $d, min: 50, max: 100, unit: "%"})])
readout = Row([Col([Caption(${t('成交价', 'Selling price')}), Title("¥" + price, "lg")]), Spacer(), Col([Caption(${t('单件毛利', 'Margin per item')}), Title((loss ? "-¥" : "¥") + @Abs(margin), "lg")]), Spacer(), Badge(loss ? ${t('低于成本', 'Below cost')} : margin == 0 ? ${t('刚好保本', 'Break-even')} : ${t('高于成本', 'Above cost')}, loss ? "danger" : margin == 0 ? "warning" : "success")])
plot = Plot({title: ${t('折扣与单件毛利', 'Discount and margin per item')}, xLabel: ${t('折扣率（%）', 'Discount (%)')}, yLabel: ${t('单件毛利', 'Margin')}, unit: "¥", layers: [{mark: "area", data: curve, x: "d", y: "margin"}, {mark: "rule", data: [{breakEven: 0}], y: "breakEven"}, {mark: "point", data: [{d: $d, margin: margin}], x: "d", y: "margin", role: "highlight"}]})
control = Slider($d, 0, 40, 1, ${t('折扣率', 'Discount')}, "%")
reset = Button(${t('恢复默认', 'Reset')}, @Reset($d), "outline")`;

  const config = `root = Col([nameCard, taskCard, configCard])
$name = "Research Agent"
$task = ${t('分析 AI Agent 的技术发展趋势。', 'Analyze the technology trends of AI agents.')}
nameCard = Card([Title(${t('Agent 名称', 'Agent name')}, "sm"), Input($name, null, "text", ${t('请输入智能体名称', 'Enter an agent name')}), Caption(${t('当前名称：', 'Current name: ')} + @Default($name, ${t('未填写', 'empty')}))])
taskCard = Card([Title(${t('任务提示词', 'Task prompt')}, "sm"), TextArea($task, null, ${t('请描述你希望 Agent 完成的任务……', 'Describe the task you want the agent to do…')}, 3), Row([Caption(@Default($task, "").length + ${t(' 个字符', ' characters')}), Spacer(), Button(${t('清空', 'Clear')}, @Set($task, ""), "outline", null, "sm"), CopyButton(${t('复制', 'Copy')}, @Default($task, ""), "outline", "sm")])])
$model = "auto"
$mode = "balanced"
$temp = 0.7
$web = true
$code = false
$memory = true
$saved = false
$preview = false
config = {name: $name, model: $model, mode: $mode, temperature: $temp, tools: {webSearch: $web, codeExecution: $code, memory: $memory}, task: $task}
json = @Json(config)
tooLarge = json == ""
models = [{value: "auto", label: "Auto"}, {value: "openai", label: "OpenAI"}, {value: "anthropic", label: "Anthropic"}, {value: "google", label: "Google"}, {value: "deepseek", label: "DeepSeek"}, {value: "local", label: "Local Model"}]
modes = [{value: "fast", label: ${t('快速', 'Fast')}}, {value: "balanced", label: ${t('均衡', 'Balanced')}}, {value: "deep", label: ${t('深度', 'Deep')}}]
configCard = Card([Title(${t('联动配置', 'Linked configuration')}, "sm"), Caption(${t('名称和任务与上面两张卡共用同一份状态。', 'Name and task share state with the two cards above.')}), Input($name, ${t('Agent 名称', 'Agent name')}), Select($model, models, ${t('模型供应商', 'Model provider')}), Label(${t('执行模式', 'Execution mode')}), SegmentedControl($mode, modes), Slider($temp, 0, 2, 0.1, "Temperature"), Checkbox($web, "Web Search"), Checkbox($code, "Code Execution"), Checkbox($memory, "Memory System"), actions, limitNote, savedNote, preview, ClearOnChange(config, $saved)])
actions = Row([Button(${t('恢复默认', 'Reset')}, @Reset($name, $task, $model, $mode, $temp, $web, $code, $memory, $saved), "outline"), Spacer(), Button($preview ? ${t('收起 JSON', 'Hide JSON')} : ${t('预览 JSON', 'Preview JSON')}, @Set($preview, !$preview), "outline"), Button(${t('确认配置', 'Confirm')}, Action([@Set($saved, true), @Set($preview, true)]), "solid", "primary", "md", null, tooLarge)])
limitNote = tooLarge ? Caption(${t('配置超过 64 KB，无法生成 JSON，请缩短任务说明。', 'The configuration is over 64 KB, so no JSON can be made. Shorten the task.')}) : null
savedNote = $saved && !tooLarge ? Badge(${t('已确认演示配置', 'Demo configuration confirmed')}, "success", "circle-check") : null
preview = $preview && !tooLarge ? Col([Row([Caption("config.json"), Spacer(), CopyButton(${t('复制 JSON', 'Copy JSON')}, json, "ghost", "sm")]), Code(json, "json")]) : null`;

  return {
    'compose-01-concurrency': concurrency,
    'compose-02-discount': discount,
    'compose-03-config': config,
  };
}

export const COMPOSE_CODE_ZH = build(true);
export const COMPOSE_CODE_EN = build(false);

const META: Record<ComposeId, { titleZh: string; titleEn: string }> = {
  'compose-01-concurrency': { titleZh: '可组合原型 · 并发模拟', titleEn: 'Composable · Concurrency simulator' },
  'compose-02-discount': { titleZh: '可组合原型 · 折扣测算', titleEn: 'Composable · Discount calculator' },
  'compose-03-config': { titleZh: '可组合原型 · 配置联动', titleEn: 'Composable · Linked configuration' },
};

export const COMPOSE_PROGRAMS: Record<string, { id: string; title: string; note: string; code: string; codeZh: string }> =
  Object.fromEntries(
    COMPOSE_IDS.map((id) => [
      id,
      { id, title: META[id].titleEn, note: '', code: COMPOSE_CODE_EN[id], codeZh: COMPOSE_CODE_ZH[id] },
    ]),
  );

export const COMPOSE_ZH_TITLES: Record<string, { title: string; note: string }> = Object.fromEntries(
  COMPOSE_IDS.map((id) => [id, { title: META[id].titleZh, note: '' }]),
);
