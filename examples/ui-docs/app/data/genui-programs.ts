/**
 * T008 — the 40 Generative UI components of ChatGPT's "Rich Components ·
 * Generative UI · Agent Interaction Showcase", rewritten as OpenUI Lang
 * programs on the stock `@openuidev/intelligent-ui-library` primitives.
 *
 * Each program is written once; `t(zh, en)` picks the string for the build
 * language. The Chinese build keeps the original text verbatim, the English
 * build translates it. Reference: docs/tasks/evidence/T008-original-source.js.
 */

export type GenuiGroup = 'cards' | 'feedback' | 'inputs' | 'data' | 'agent';

export interface GenuiMeta {
  id: string;
  index: string;
  group: GenuiGroup;
  nameZh: string;
  nameEn: string;
  noteZh: string;
  noteEn: string;
}

type T = (zh: string, en: string) => string;

const S = (v: unknown) => JSON.stringify(v);
/** A soft track behind progress bars that reads in both themes. */
const TRACK = '"light-dark(#ececec, rgba(255,255,255,0.08))"';

/** Square icon tile, as the original's `box size=48 background=surface-secondary`. */
function tile(icon: string, px = 48, radius = 'lg', iconSize = 'lg', color?: string) {
  const c = color ? `, ${S(color)}` : '';
  return `Box([Icon(${S(icon)}, ${S(iconSize)}${c})], null, null, null, "surface", ${S(radius)}, null, ${px}, ${px}, null, "center", "center")`;
}

/** Flexible column that takes the free width of a Row (the original `box flex=1`). */
function grow(children: string, gap = 0) {
  return `Box([${children}], "col", ${gap}, null, null, null, null, null, null, 1)`;
}

function bold(text: string) {
  return `Text(${S(`**${text}**`)}, "md")`;
}

/** Progress bar: a filled bar of `width` (an expression) on a soft track. */
function bar(width: string, color: string, h = 8) {
  return `Box([Box([], null, null, null, ${color}, "full", null, ${width}, ${h})], null, null, null, ${TRACK}, "full", null, "100%", ${h})`;
}

function build(zh: boolean): Record<string, string> {
  const t: T = (a, b) => S(zh ? a : b);
  const raw = (a: string, b: string) => (zh ? a : b);

  const P: Record<string, string> = {};

  P['genui-overview'] = `root = Col([diagram])
diagram = Box([Svg([Rect(99, 4, 142, 36, "#94a3b8", null, null, 0.08, 8), Rect(99, 4, 142, 36, null, "#94a3b8", 1, null, 8), SvgText("AI Response", 170, 19, 12, "ink", "middle", "semibold"), SvgText("Intelligent Output", 170, 32, 9, "muted", "middle"), Path("M170 40 V61 H83 V74 M170 61 H257 V74", null, "#94a3b8", 1.4), Rect(5, 74, 156, 42, "#94a3b8", null, null, 0.08, 7), Rect(5, 74, 156, 42, null, "#94a3b8", 1, null, 7), SvgText("Traditional UI", 83, 91, 12, "ink", "middle", "semibold"), SvgText("Markdown Rendering", 83, 105, 9, "muted", "middle"), Rect(179, 74, 156, 42, "#3b82f6", null, null, 0.08, 7), Rect(179, 74, 156, 42, null, "#3b82f6", 1, null, 7), SvgText("Generative UI", 257, 91, 12, "ink", "middle", "semibold"), SvgText("Dynamic Components", 257, 105, 9, "muted", "middle"), Path("M257 116 V128 H193 V137 M257 128 H306 V137", null, "#94a3b8", 1), Rect(143, 137, 100, 28, "#8b5cf6", null, null, 0.08, 6), Rect(143, 137, 100, 28, null, "#8b5cf6", 1, null, 6), SvgText("Interactive Data", 193, 155, 10, "ink", "middle"), Rect(265, 137, 70, 28, "#10b981", null, null, 0.08, 6), Rect(265, 137, 70, 28, null, "#10b981", 1, null, 6), SvgText("Actions", 300, 155, 10, "ink", "middle")], "0 0 340 173", ${t('从传统 Markdown 渲染到生成式 UI 的分层', 'From Markdown rendering to Generative UI')}, "100%")], "col", 3, 4, null, "xl", true)`;

  // 7.1 普通 UI 与生成式 UI 的并排对照图（总览页）
  const box = (x: number, y: number, w: number, h: number, rx: number, c: string, fillOp: number, strokeOp?: number) =>
    [
      `Rect(${x}, ${y}, ${w}, ${h}, "${c}", null, null, ${fillOp}, ${rx})`,
      strokeOp === undefined ? '' : `Rect(${x}, ${y}, ${w}, ${h}, null, "${c}", 1, ${strokeOp}, ${rx})`,
    ].filter(Boolean);
  const tradShapes = [
    ...box(6, 6, 138, 150, 6, '#94a3b8', 0.04, 1),
    ...box(6, 6, 138, 19, 4, '#94a3b8', 0.15),
    ...box(13, 32, 30, 115, 3, '#94a3b8', 0.13),
    ...[32, 71, 110].flatMap((y) => [
      ...box(50, y, 86, 32, 4, '#94a3b8', 0.08, 0.5),
      `Path("M57 ${y + 9} H93 M57 ${y + 17} H126 M57 ${y + 23} H113", null, "#94a3b8", 1, 0.6)`,
    ]),
  ];
  const genShapes = [
    ...box(6, 6, 138, 150, 6, '#3b82f6', 0.03, 1),
    ...box(65, 15, 70, 16, 5, '#94a3b8', 0.25),
    `Path("M15 41 H100 M15 48 H128", null, "#94a3b8", 2, 0.6)`,
    ...box(15, 57, 120, 45, 5, '#3b82f6', 0.09, 0.5),
    ...[15, 24, 18, 30, 25].map((h, i) => `Rect(${26 + i * 20}, ${93 - h}, 13, ${h}, "#3b82f6", null, null, 0.65, 2)`),
    ...box(15, 110, 120, 35, 5, '#8b5cf6', 0.08, 0.6),
    `Path("M22 120 H91", null, "#94a3b8", 1)`,
    ...box(22, 128, 106, 10, 4, '#8b5cf6', 0.5),
  ];
  const panel = (title: string, sub: string, shapes: string[], label: string, note: string) =>
    `Box([${bold(title)}, Text(${sub}, "sm", "muted"), Svg([${shapes.join(', ')}], "0 0 150 166", ${label}, "100%"), Text(${note}, "sm", "muted")], "col", 2, 3, null, "lg", true)`;
  P['genui-compare'] = `root = Col([grid])
grid = Grid([${panel('Traditional UI', t('传统用户界面', 'Traditional user interface'), tradShapes, t('传统用户界面示意', 'Traditional UI sketch'), t('开发者预先定义页面、布局和操作流程。', 'Developers define the pages, layout and flow in advance.'))}, ${panel('Generative UI', t('生成式用户界面', 'Generative user interface'), genShapes, t('生成式用户界面示意', 'Generative UI sketch'), t('根据用户意图动态选择内容、图表与操作组件。', 'Content, charts and actions are chosen on the fly from what the user wants.'))}], 2, null, 3)`;

  // 7.2 推荐技术栈、7.3 注册机制示意图、八、五大模块（总览页）
  const stack = [
    { i: 'component', n: 'shadcn/ui', u: 'https://ui.shadcn.com/', d: ['Card、Button、Input、Select、Table 等基础 UI 组件', 'Base UI components such as Card, Button, Input, Select and Table'] },
    { i: 'layers', n: 'Radix UI', u: 'https://www.radix-ui.com/', d: ['Popover、Dialog、Tabs、Accordion 等交互基础', 'Interaction primitives such as Popover, Dialog, Tabs and Accordion'] },
    { i: 'palette', n: 'Tailwind CSS', u: 'https://tailwindcss.com/', d: ['主题、间距、圆角、配色及响应式设计', 'Theming, spacing, radii, color and responsive design'] },
    { i: 'shapes', n: 'Lucide React', u: 'https://lucide.dev/', d: ['统一的线性图标体系', 'A consistent line icon set'] },
    { i: 'table', n: 'TanStack Table', u: 'https://tanstack.com/table/latest', d: ['复杂表格、排序、过滤、分页及数据管理', 'Complex tables, sorting, filtering, pagination and data management'] },
    { i: 'bot', n: 'AI SDK', u: 'https://ai-sdk.dev/', d: ['模型交互、流式消息、工具调用与生成式 UI 开发基础', 'Model calls, streaming messages, tool calls and the basis for Generative UI'] },
  ];
  P['genui-stack'] = `root = Col([list])
list = Col(@Each(items, "s", Col([Row([${tile('__', 44, 'lg', 'xl').replace('Icon("__", "xl")', 'Icon(s.i, "xl")')}, ${grow('Text("**[" + s.n + "](" + s.u + ")**", "md"), Text(s.d, "sm", "muted")', 1)}], 3), s.last ? null : Divider()], 4)), 4)
items = ${S(stack.map((x, i) => ({ i: x.i, n: x.n, u: x.u, d: raw(x.d[0], x.d[1]), last: i === stack.length - 1 })))}`;

  const regNodes = [
    { y: 5, n: 'AI Agent / LLM', d: 'Task Understanding', c: '#94a3b8' },
    { y: 61, n: 'Structured UI Description', d: 'JSON Schema', c: '#3b82f6' },
    { y: 117, n: 'Validation & Permission', d: 'Schema · Allowlist · Security', c: '#f59e0b' },
    { y: 173, n: 'Component Registry', d: 'Predefined React Components', c: '#8b5cf6' },
  ];
  const regShapes = [
    ...regNodes.flatMap((n) => [
      `Rect(53, ${n.y}, 234, 40, "${n.c}", null, null, 0.08, 8)`,
      `Rect(53, ${n.y}, 234, 40, null, "${n.c}", 1, null, 8)`,
      `SvgText(${S(n.n)}, 170, ${n.y + 17}, 12, "ink", "middle", "semibold")`,
      `SvgText(${S(n.d)}, 170, ${n.y + 30}, 9, "muted", "middle")`,
    ]),
    ...[45, 101, 157].flatMap((y) => [
      `Path("M170 ${y} V${y + 16}", null, "#94a3b8", 1.3)`,
      `Path("M166 ${y + 10} L170 ${y + 16} L174 ${y + 10} Z", "#94a3b8")`,
    ]),
    `Path("M170 213 V231 H43 V246 M128 231 V246 M213 231 V246 M170 231 H297 V246", null, "#94a3b8", 1.3)`,
    ...[{ x: 3, n: 'Cards' }, { x: 88, n: 'Forms' }, { x: 173, n: 'Charts' }, { x: 258, n: 'Actions' }].flatMap((b) => [
      `Rect(${b.x}, 246, 79, 29, "#8b5cf6", null, null, 0.08, 6)`,
      `Rect(${b.x}, 246, 79, 29, null, "#8b5cf6", 1, null, 6)`,
      `SvgText(${S(b.n)}, ${b.x + 39.5}, 264, 11, "ink", "middle")`,
    ]),
    `Path("M43 275 V290 H297 V275 M128 275 V290 M213 275 V290 M170 290 V300", null, "#94a3b8", 1.3)`,
    `Rect(60, 300, 220, 35, "#10b981", null, null, 0.08, 8)`,
    `Rect(60, 300, 220, 35, null, "#10b981", 1, null, 8)`,
    `SvgText("Interactive Agent UI", 170, 322, 12, "ink", "middle", "semibold")`,
  ];
  P['genui-registry'] = `root = Col([diagram])
diagram = Svg([${regShapes.join(', ')}], "0 0 340 340", ${t('Generative UI 组件注册机制', 'Generative UI component registry')}, "100%")`;

  const modules = [
    { n: 'Rich Text Rendering', zh: ['富文本渲染', 'Rich text'], d: 'Markdown · GFM · Code · LaTeX', i: 'file-text', c: '#94a3b8' },
    { n: 'Semantic Diagram Rendering', zh: ['语义矢量绘图', 'Semantic vector diagrams'], d: 'SVG · ELK.js · React Flow', i: 'network', c: '#3b82f6' },
    { n: 'Declarative Diagram Rendering', zh: ['声明式图表', 'Declarative diagrams'], d: 'Mermaid · Flowchart · UML', i: 'workflow', c: '#8b5cf6' },
    { n: 'Data Visualization', zh: ['数据可视化', 'Data visualization'], d: 'ECharts · Recharts · D3.js', i: 'chart-no-axes-combined', c: '#14b8a6' },
    { n: 'Generative UI', zh: ['生成式交互界面', 'Generative interfaces'], d: 'Cards · Forms · Tools · Actions', i: 'component', c: '#f59e0b' },
  ];
  P['genui-modules'] = `root = Col([card])
card = Box([Col(@Each(mods, "m", Col([Row([Box([Icon(m.i, "xl", m.c)], null, null, null, "surface", "lg", null, 44, 44, null, "center", "center"), ${grow('Text("**" + m.n + "**", "md"), Text(m.zh, "sm"), Text(m.d, "sm", "muted")', 1)}], 3), m.last ? null : Divider()], 3)), 3)], "col", 3, 3, null, "xl", true)
mods = ${S(modules.map((m, i) => ({ n: m.n, zh: raw(m.zh[0], m.zh[1]), d: m.d, i: m.i, c: m.c, last: i === modules.length - 1 })))}`;

  // ── 一、基础信息卡片 ─────────────────────────────────────────────
  const agentConfig = JSON.stringify({ name: 'Research Agent', mode: 'Autonomous', tools: 8, contextWindow: 128000 }, null, 2);
  P['genui-01'] = `root = Col([card])
card = Card([Col([head, desc, Divider(), facts, Divider(), copy], 3)], null, null, 4)
head = Row([${tile('bot', 48, 'xl')}, ${grow('Text("Research Agent", "lg", null, "semibold"), Text("Autonomous Research Assistant", "sm", "muted")')}, Badge("Ready", "success")], 2)
desc = Text(${t('具备联网检索、知识提取、数据分析与研究报告生成能力的智能体。', 'An agent that can search the web, extract knowledge, analyze data and write research reports.')}, "md")
facts = Col(@Each(rows, "r", Row([Text(r.k, "sm", "muted"), Spacer(), Text(r.v, "sm", null, "medium")])), 3)
rows = [{k: ${t('运行模式', 'Run mode')}, v: "Autonomous"}, {k: ${t('可用工具', 'Available tools')}, v: "8 Tools"}, {k: ${t('上下文窗口', 'Context window')}, v: "128K Tokens"}]
copy = CopyButton(${t('复制 Agent 配置', 'Copy agent config')}, ${S(agentConfig)}, "solid", null, "copy", true)`;

  P['genui-02'] = `root = Col([card])
card = Card([Col([head, Divider(), specs, Divider(), facts], 3)], null, null, 4)
head = Row([${tile('server', 48, 'lg')}, ${grow('Text("Agent Runtime Server", "lg", null, "semibold"), Text("Ubuntu · Production Instance", "sm", "muted")')}, Row([Box([], null, null, null, "#16a34a", "full", null, 7, 7), Text("Online", "sm", "success")], 1)], 2)
specs = Grid([Col([Text("CPU", "sm", "muted"), Title("4 vCPU", "lg")], 1), Col([Text("Memory", "sm", "muted"), Title("8 GB", "lg")], 1), Col([Text("Storage", "sm", "muted"), Title("80 GB", "lg")], 1)], 3)
facts = Col(@Each(rows, "r", Row([Text(r.k, "sm", "muted"), Spacer(), Text(r.v, "sm")])), 3)
rows = [{k: "Operating System", v: "Ubuntu 24.04 LTS"}, {k: "Region", v: "US East"}, {k: "Uptime", v: "32 days"}, {k: "Environment", v: "Production"}]`;

  P['genui-03'] = `root = Col([grid])
grid = Grid(@Each(kpis, "k", Card([Col([Row([Text(k.name, "sm", "muted"), Spacer(), Icon(k.icon, "md", "muted")]), Title(k.value, "xl"), Text(k.change + " vs last month", "xs", "success")], 3)], null, null, 4)), 2, null, 3)
kpis = [{name: "Total Requests", value: "86,420", change: "+24.8%", icon: "activity"}, {name: "Success Rate", value: "98.6%", change: "+2.1%", icon: "circle-check"}, {name: "Average Latency", value: "86 ms", change: "−18.4%", icon: "zap"}, {name: "Active Agents", value: "128", change: "+12.5%", icon: "bot"}]`;

  P['genui-04'] = `root = Col([card])
$favorite = false
card = Card([Col([head, Text(${t('面向复杂研究任务的高级推理智能体。', 'An advanced reasoning agent for complex research tasks.')}, "md"), foot], 3)], null, null, 4)
head = Row([${tile('brain', 48, 'lg')}, ${grow(`${bold('Advanced Reasoning Agent')}, Text("Reasoning · Planning · Research", "sm", "muted")`)}, IconButton($favorite ? "bookmark-check" : "bookmark", @Set($favorite, !$favorite), ${t('收藏', 'Save')}, "ghost")], 2)
foot = Row([Text(${t('支持 12 种工具', 'Supports 12 tools')}, "sm", "muted"), Spacer(), Text($favorite ? ${t('已收藏至演示列表', 'Saved to the demo list')} : ${t('尚未收藏', 'Not saved yet')}, "sm", $favorite ? "success" : "muted")])`;

  const features = [
    { n: 'Deep Research', d: ['深度检索与研究报告', 'In-depth search and research reports'], i: 'search', q: ['介绍如何实现 Deep Research 智能体', 'Explain how to build a Deep Research agent'] },
    { n: 'Code Assistant', d: ['代码生成与调试', 'Code generation and debugging'], i: 'code', q: ['介绍如何实现 Code Assistant 智能体', 'Explain how to build a Code Assistant agent'] },
    { n: 'Data Analysis', d: ['数据处理与可视化', 'Data processing and visualization'], i: 'chart-no-axes-combined', q: ['介绍如何实现 Data Analysis 智能体', 'Explain how to build a Data Analysis agent'] },
    { n: 'Browser Agent', d: ['网页理解与自动化', 'Web understanding and automation'], i: 'globe', q: ['介绍如何实现 Browser Agent 智能体', 'Explain how to build a Browser Agent'] },
  ];
  P['genui-05'] = `root = Col([grid])
grid = Grid(@Each(items, "f", Pressable([Box([${tile('__', 38, 'md').replace('Icon("__", "lg")', 'Icon(f.i, "md")')}, Text("**" + f.n + "**", "md"), Text(f.d, "sm", "muted"), Row([Text(${t('了解详情', 'Learn more')}, "sm", "muted"), Spacer(), Icon("arrow-up-right", "sm")])], "col", 3, 3, null, "xl", true)], @ToAssistant(f.q), false, 0, null, "xl")), 2, null, 3)
items = ${S(features.map((f) => ({ n: f.n, d: raw(f.d[0], f.d[1]), i: f.i, q: raw(f.q[0], f.q[1]) })))}`;

  P['genui-06'] = `root = Col([list])
list = Col(@Each(tools, "x", Col([Row([${tile('__', 44, 'lg').replace('Icon("__", "lg")', 'Icon(x.icon, "md")')}, ${grow('Text("**" + x.name + "**", "md"), Text(x.desc, "sm", "muted")', 1)}, Text(x.version, "sm", "muted")], 2), x.last ? null : Divider()], 3)), 3)
tools = [{name: "Knowledge Retrieval", desc: "Vector search and semantic matching", icon: "database", version: "v2.1", last: false}, {name: "Web Search", desc: "Real-time information retrieval", icon: "globe", version: "v1.8", last: false}, {name: "Code Runtime", desc: "Isolated Python execution environment", icon: "terminal", version: "v3.0", last: false}, {name: "File Processing", desc: "PDF, document and spreadsheet parsing", icon: "files", version: "v1.5", last: true}]`;

  const agents = [
    { name: 'Research', icon: 'search', desc: ['知识检索与分析', 'Knowledge retrieval and analysis'], color: '#3b82f6' },
    { name: 'Coding', icon: 'code', desc: ['代码编写与调试', 'Writing and debugging code'], color: '#8b5cf6' },
    { name: 'Browser', icon: 'globe', desc: ['网页交互与浏览', 'Browsing and web interaction'], color: '#14b8a6' },
    { name: 'Writing', icon: 'pen-line', desc: ['文章与文档创作', 'Articles and documents'], color: '#f59e0b' },
    { name: 'Analysis', icon: 'chart-no-axes-combined', desc: ['数据分析与统计', 'Data analysis and statistics'], color: '#6366f1' },
  ];
  P['genui-07'] = `root = Col([carousel])
carousel = Carousel(@Each(agents, "a", Col([Box([Icon(a.icon, "xl", a.color)], null, null, null, "surface", "lg", null, "100%", 100, null, "center", "center"), Text("**" + a.name + " Agent**", "md"), Text(a.desc, "sm", "muted"), CopyButton(${t('复制名称', 'Copy name')}, a.name + " Agent", "outline", "sm", "copy", true)], 3)), 172, 2)
agents = ${S(agents.map((a) => ({ name: a.name, icon: a.icon, desc: raw(a.desc[0], a.desc[1]), color: a.color })))}`;

  P['genui-08'] = `root = Col([card])
$tab = "overview"
card = Card([Col([Row([Icon("box", "md"), Text("Agent Runtime", "md", null, "semibold")], 2), SegmentedControl($tab, [{value: "overview", label: ${t('概览', 'Overview')}}, {value: "tools", label: ${t('工具', 'Tools')}}, {value: "settings", label: ${t('配置', 'Settings')}}]), body], 3)], null, null, 4)
body = $tab == "overview" ? overview : ($tab == "tools" ? tools : settings)
overview = Col([${bold('Runtime Overview')}, Text(${t('Agent Runtime 负责管理任务规划、模型推理、工具调用及上下文。', 'Agent Runtime manages task planning, model inference, tool calls and context.')}, "md"), Grid([Col([Text(${t('当前 Agent', 'Active agents')}, "sm", "muted"), Title("8", "lg")], 1), Col([Text(${t('已执行任务', 'Tasks run')}, "sm", "muted"), Title("1,280", "lg")], 1)], 2)], 3)
tools = Col([${bold('Available Tools')}, Col(@Each(["Web Search", "Python Runtime", "Vector Database", "File Parser"], "n", Row([Icon("wrench", "md", "muted"), Text(n, "sm"), Spacer(), Text("Enabled", "xs", "success")], 2)), 2)], 3)
settings = Col([${bold('Runtime Configuration')}, Table([${t('参数', 'Parameter')}, ${t('当前值', 'Value')}], [["Max steps", "10"], ["Timeout", "120s"], ["Concurrency", "4"], ["Retry", "3"]])], 3)`;

  // ── 二、状态提示与反馈组件 ────────────────────────────────────────
  const states = [
    { n: 'Completed', d: ['任务已成功完成', 'The task finished successfully'], i: 'circle-check', c: 'success' },
    { n: 'Running', d: ['任务正在执行', 'The task is running'], i: 'loader', c: 'info' },
    { n: 'Pending', d: ['等待任务调度', 'Waiting to be scheduled'], i: 'clock', c: 'muted' },
    { n: 'Warning', d: ['存在需要关注的问题', 'Something needs attention'], i: 'triangle-alert', c: 'warning' },
    { n: 'Failed', d: ['任务执行失败', 'The task failed'], i: 'circle-x', c: 'danger' },
    { n: 'Paused', d: ['任务已暂停', 'The task is paused'], i: 'circle-pause', c: 'muted' },
  ];
  P['genui-09'] = `root = Col([panel])
panel = Box(@Each(states, "s", Col([Row([Icon(s.i, "md", s.c), ${grow('Text("**" + s.n + "**", "md"), Text(s.d, "sm", "muted")')}, Text(s.n, "xs", s.c)], 2), s.last ? null : Divider()], 3)), "col", 3, 3, null, "lg", true)
states = ${S(states.map((s, i) => ({ n: s.n, d: raw(s.d[0], s.d[1]), i: s.i, c: s.c, last: i === states.length - 1 })))}`;

  const alerts = [
    { i: 'info', c: 'info', h: ['系统提示', 'Notice'], d: ['当前任务启用了知识库检索，可提供更丰富的上下文信息。', 'Knowledge-base retrieval is on for this task, so it can draw on richer context.'] },
    { i: 'circle-check', c: 'success', h: ['操作成功', 'Success'], d: ['Agent 配置已通过验证。', 'The agent configuration passed validation.'] },
    { i: 'triangle-alert', c: 'warning', h: ['资源警告', 'Resource warning'], d: ['上下文窗口使用率接近 90%，建议压缩历史消息。', 'The context window is almost 90% full. Consider compacting the history.'] },
    { i: 'circle-x', c: 'danger', h: ['执行失败', 'Failed'], d: ['外部工具请求超时，请检查网络连接。', 'An external tool request timed out. Check the network connection.'] },
  ];
  P['genui-10'] = `root = Col([list])
list = Col(@Each(alerts, "a", Col([Row([Icon(a.i, "md", a.c), ${grow('Text("**" + a.h + "**", "md"), Text(a.d, "sm", "muted")', 1)}], 2, "start"), a.last ? null : Divider()], 3)), 3)
alerts = ${S(alerts.map((a, i) => ({ i: a.i, c: a.c, h: raw(a.h[0], a.h[1]), d: raw(a.d[0], a.d[1]), last: i === alerts.length - 1 })))}`;

  P['genui-11'] = `root = Col([card])
$progress = 65
card = Card([Col([head, progressBar, Slider($progress, 0, 100, 1), foot], 3)], null, null, 4)
head = Row([${grow(`${bold('Document Processing')}, Text($progress == 100 ? "Processing complete" : "Processing documents", "sm", "muted")`, 1)}, Title($progress + "%", "xl")], 2)
progressBar = ${bar('$progress + "%"', '$progress == 100 ? "#16a34a" : "#3b82f6"', 8)}
foot = Row([Text(${t('已处理 ', 'Processed ')} + $progress + ${t(' / 100 个文件', ' / 100 files')}, "sm", "muted"), Spacer(), Button(${t('重置', 'Reset')}, @Set($progress, 0), "outline", null, "sm"), Button(${t('完成', 'Complete')}, @Set($progress, 100), "solid", null, "sm")], 2)`;

  P['genui-12'] = `root = Col([card])
card = Card([Col([Row([Icon("activity", "md"), Text("Resource Utilization", "md", null, "semibold")], 2), meters], 3)], null, null, 4)
meters = Col(@Each(items, "m", Col([Row([Text(m.n, "sm", null, "medium"), Spacer(), Text(m.v + "%", "sm", null, null, false, false, true)]), ${bar('m.v + "%"', 'm.c', 7)}, Text(m.s, "sm", "muted")], 1)), 3)
items = [{n: "Context Window", v: 68, s: "87,040 / 128,000 tokens", c: "#3b82f6"}, {n: "Memory Usage", v: 42, s: "3.36 / 8 GB", c: "#8b5cf6"}, {n: "CPU Utilization", v: 84, s: "3.36 / 4 vCPU", c: "#f59e0b"}, {n: "Storage Usage", v: 26, s: "20.8 / 80 GB", c: "#10b981"}]`;

  P['genui-13'] = `root = Col([card])
$expanded = false
card = Card([Col([toggle, details], 3)], null, null, 4)
toggle = Pressable([Row([Icon("terminal", "md", "muted"), ${grow(`${bold('Execution Details')}, Text(${t('查看任务执行详细日志', 'View the detailed execution log')}, "sm", "muted")`)}, Icon($expanded ? "chevron-up" : "chevron-down", "md")], 2)], @Set($expanded, !$expanded), false, 0)
details = $expanded ? Col([Divider(), Box(@Each(logs, "l", Text("\`" + l + "\`", "sm")), "col", 2, 3, "surface", "md"), Text(${t('示例日志，仅用于展示展开和收起效果。', 'A sample log, here only to show expanding and collapsing.')}, "sm", "muted")], 2) : null
logs = ["[INFO] Runtime initialized", "[INFO] Model connection established", "[INFO] Tool registry loaded", "[INFO] Task execution completed"]`;

  const params = [
    { name: 'Temperature', value: '0.7', desc: ['用于调节模型采样的随机程度。具体效果与模型实现有关。', 'Controls how random the model\'s sampling is. The exact effect depends on the model.'] },
    { name: 'Context Window', value: '128K', desc: ['模型能够处理的上下文范围，以 Token 为单位。', 'How much context the model can handle, in tokens.'] },
    { name: 'Max Steps', value: '10', desc: ['本示例 Agent 工作流所允许的最大执行步数。', 'The most steps this sample agent workflow may run.'] },
  ];
  P['genui-14'] = `root = Col([card])
card = Card([Col([Text("Model Parameters", "md", null, "semibold"), rows], 3)], null, null, 4)
rows = Col(@Each(params, "p", Row([Text(p.name, "sm"), Popover([Icon("info", "sm", "muted")], [Text("**" + p.name + "**", "md"), Text(p.desc, "md")]), Spacer(), Text(p.value, "md", null, "medium", false, false, true)], 2)), 3)
params = ${S(params.map((p) => ({ name: p.name, value: p.value, desc: raw(p.desc[0], p.desc[1]) })))}`;

  // ── 三、输入控件与交互表单 ────────────────────────────────────────
  P['genui-15'] = `root = Col([field])
$agentName = "Research Agent"
field = Col([Label("Agent Name"), Input($agentName, null, "text", ${t('请输入智能体名称', 'Enter an agent name')}), Text(${t('当前输入值：', 'Current value: ')} + (@Default($agentName, "") == "" ? ${t('未填写', 'empty')} : $agentName), "sm", "muted")], 2)`;

  // @Split trims every part and drops empty ones, so each character JS trim() treats as
  // whitespace is first swapped for a placeholder: the count then equals prompt.length.
  const TRIMMED = '\t\n\v\f\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff';
  const keepSpaces = (x: string) => [...TRIMMED].reduce((acc, ch) => `@Replace(${acc}, "\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}", "_")`, x);
  P['genui-16'] = `root = Col([field])
$prompt = ${t('分析 AI Agent 的技术发展趋势。', 'Analyze the technology trends of AI agents.')}
field = Col([Label("Task Prompt"), TextArea($prompt, null, ${t('请描述你希望 Agent 完成的任务……', 'Describe the task you want the agent to do…')}, 4), foot], 2)
chars = @Count(@Split(${keepSpaces('@Default($prompt, "")')}, ""))
foot = Row([Text(${t('已输入 ', '')} + chars + ${t(' 个字符', ' characters')}, "sm", "muted"), Spacer(), Button(${t('清空', 'Clear')}, @Set($prompt, ""), "outline", null, "sm"), CopyButton(${t('复制', 'Copy')}, @Default($prompt, ""), "outline", "sm")], 2)`;

  P['genui-17'] = `root = Col([field])
$model = "auto"
field = Col([Label(${t('选择模型供应商', 'Model provider')}), Select($model, [{value: "auto", label: ${t('Auto · 自动选择', 'Auto · Automatic')}}, {value: "openai", label: "OpenAI · GPT"}, {value: "anthropic", label: "Anthropic · Claude"}, {value: "google", label: "Google · Gemini"}, {value: "deepseek", label: "DeepSeek"}, {value: "local", label: ${t('Local Model · 本地模型', 'Local Model')}}]), Text(${t('当前选择：', 'Selected: ')} + $model, "sm", "muted")], 2)`;

  const modes = [
    { id: 'fast', title: 'Fast Mode', desc: ['优先响应速度，适合简单问答与短任务。', 'Puts speed first, for simple questions and short tasks.'], icon: 'zap' },
    { id: 'balanced', title: 'Balanced Mode', desc: ['平衡处理速度、执行成本与任务质量。', 'Balances speed, cost and quality.'], icon: 'scale' },
    { id: 'deep', title: 'Deep Mode', desc: ['优先任务分析和多步骤执行，适合复杂研究。', 'Puts analysis and multi-step work first, for complex research.'], icon: 'brain' },
  ];
  P['genui-18'] = `root = Col([card])
$mode = "balanced"
card = Card([Col([Label("Execution Mode"), SegmentedControl($mode, [{value: "fast", label: ${t('快速', 'Fast')}}, {value: "balanced", label: ${t('均衡', 'Balanced')}}, {value: "deep", label: ${t('深度', 'Deep')}}]), detail], 3)], null, null, 4)
detail = Col(@Each(@Filter(modes, "id", "==", $mode), "m", Row([${tile('__', 44, 'lg').replace('Icon("__", "lg")', 'Icon(m.icon, "md")')}, ${grow('Text("**" + m.title + "**", "md"), Text(m.desc, "sm", "muted")', 1)}], 2)))
modes = ${S(modes.map((m) => ({ id: m.id, title: m.title, desc: raw(m.desc[0], m.desc[1]), icon: m.icon })))}`;

  P['genui-19'] = `root = Col([card])
$choice = "summary"
card = Card([Col([${bold(raw('选择报告输出形式', 'Choose a report format'))}, RadioGroup($choice, [{value: "summary", label: ${t('简要摘要', 'Brief summary')}, description: ${t('只包含核心结论与重点信息。', 'Only the key conclusions and highlights.')}}, {value: "detailed", label: ${t('详细报告', 'Detailed report')}, description: ${t('包含分析过程、数据及参考来源。', 'With the analysis, data and sources.')}}, {value: "academic", label: ${t('学术研究格式', 'Academic format')}, description: ${t('采用研究背景、方法、结果与讨论结构。', 'Background, methods, results and discussion.')}}]), Divider(), Text(${t('已选择：', 'Selected: ')} + names[$choice], "sm", "muted")], 3)], null, null, 4)
names = {summary: ${t('简要摘要', 'Brief summary')}, detailed: ${t('详细报告', 'Detailed report')}, academic: ${t('学术研究格式', 'Academic format')}}`;

  const perm = (v: string, name: string, zhD: string, enD: string) =>
    `Col([Checkbox(${v}, ${S(name)}), Text(${t(zhD, enD)}, "sm", "muted")], 1)`;
  P['genui-20'] = `root = Col([card])
$webSearch = true
$codeExecution = false
$memory = true
card = Card([Col([${bold('Agent Tool Permissions')}, ${perm('$webSearch', 'Web Search', '允许智能体进行联网信息检索。', 'Lets the agent search the web.')}, ${perm('$codeExecution', 'Code Execution', '允许智能体使用代码运行环境。', 'Lets the agent use a code runtime.')}, ${perm('$memory', 'Memory System', '允许智能体使用上下文记忆。', 'Lets the agent use context memory.')}, Divider(), Text(${t('已启用 ', 'Enabled ')} + (($webSearch ? 1 : 0) + ($codeExecution ? 1 : 0) + ($memory ? 1 : 0)) + ${t(' / 3 项示例权限', ' of 3 sample permissions')}, "sm", "muted")], 3)], null, null, 4)`;

  P['genui-21'] = `root = Col([card])
$t0 = true
$t1 = true
$t2 = false
$t3 = false
done = ($t0 ? 1 : 0) + ($t1 ? 1 : 0) + ($t2 ? 1 : 0) + ($t3 ? 1 : 0)
card = Card([Col([head, ${bar('(done * 25) + "%"', '"#16a34a"', 6)}, Checkbox($t0, ${t('完成 Agent 后端开发', 'Agent backend done')}, true), Checkbox($t1, ${t('完成前端富文本渲染', 'Frontend rich-text rendering done')}, true), Checkbox($t2, ${t('完成工具权限与安全检查', 'Tool permissions and security review done')}, true), Checkbox($t3, ${t('完成生产环境部署', 'Production deployment done')}, true), Text(done == 4 ? ${t('所有检查项均已完成。', 'Every item is done.')} : ${t('勾选项目可实时更新完成进度。', 'Ticking an item updates the progress right away.')}, "sm", "muted")], 3)], null, null, 4)
head = Row([${grow(`${bold('Project Launch Checklist')}, Text(${t('项目发布前检查', 'Pre-launch checks')}, "sm", "muted")`, 1)}, Text(done + "/4", "lg", null, "semibold")], 2)`;

  P['genui-22'] = `root = Col([card])
$temperature = 0.7
card = Card([Col([head, Slider($temperature, 0, 2, 0.1), Row([Text(${t('更确定', 'More focused')}, "sm", "muted"), Spacer(), Text(${t('更多随机性', 'More random')}, "sm", "muted")]), Divider(), presets], 3)], null, null, 4)
head = Row([${grow(`${bold('Temperature')}, Text(${t('示例模型采样参数', 'Sample model sampling parameter')}, "sm", "muted")`)}, Title(@Format($temperature, "number", 1), "xl")], 2)
presets = Row([Text(${t('参数预设', 'Presets')}, "sm", "muted"), Spacer(), Button("0.2", @Set($temperature, 0.2), "outline", null, "sm"), Button("0.7", @Set($temperature, 0.7), "outline", null, "sm"), Button("1.2", @Set($temperature, 1.2), "outline", null, "sm")], 2)`;

  P['genui-23'] = `root = Col([card])
$selectedDate = "2026-12-09"
card = Card([Col([Row([Icon("calendar", "md"), ${grow(`${bold('Report Schedule')}, Text(${t('选择报告计划日期', 'Pick the report date')}, "sm", "muted")`)}], 2), DatePicker($selectedDate), Row([Text(${t('当前日期选择', 'Selected date')}, "sm", "muted"), Spacer(), Text("**" + @Default($selectedDate, ${t('尚未选择', 'None yet')}) + "**", "md")]), Text(${t('仅演示日期选择，不会创建日历事件或后台任务。', 'A demo of picking a date only; it creates no calendar event or background job.')}, "sm", "muted")], 3)], null, null, 4)`;

  // JSON string escaping in OpenUI Lang (no stringify builtin): \ " newline tab CR.
  const esc = (x: string) =>
    String.raw`@Replace(@Replace(@Replace(@Replace(@Replace(${x}, "\\", "\\\\"), "\"", "\\\""), "\n", "\\n"), "\t", "\\t"), "\r", "\\r")`;
  const defaultPrompt = raw('分析 AI Agent 的技术发展趋势。', 'Analyze the technology trends of AI agents.');
  P['genui-24'] = `root = Col([card])
$agentName = "Research Agent"
$model = "auto"
$mode = "balanced"
$temperature = 0.7
$webSearch = true
$codeExecution = false
$memory = true
$prompt = ${S(defaultPrompt)}
$saved = false
$showConfig = false
card = Card([Col([head, Divider(), Label(${t('Agent 名称', 'Agent name')}), Input($agentName), Label(${t('模型供应商', 'Model provider')}), Select($model, [{value: "auto", label: "Auto"}, {value: "openai", label: "OpenAI"}, {value: "anthropic", label: "Anthropic"}, {value: "google", label: "Google"}, {value: "deepseek", label: "DeepSeek"}, {value: "local", label: "Local Model"}]), Label(${t('执行模式', 'Execution mode')}), SegmentedControl($mode, [{value: "fast", label: "Fast"}, {value: "balanced", label: "Balanced"}, {value: "deep", label: "Deep"}]), Row([Label("Temperature"), Spacer(), Text("**" + @Format($temperature, "number", 1) + "**", "md")]), Slider($temperature, 0, 2, 0.1), Divider(), ${bold(raw('工具权限', 'Tool permissions'))}, Checkbox($webSearch, "Web Search"), Checkbox($codeExecution, "Code Execution"), Checkbox($memory, "Memory System"), Divider(), actions, savedNote, preview, ClearOnChange(json, $saved)], 3)], null, null, 4)
head = Row([${tile('settings', 40, 'lg', 'md')}, ${grow('Text("Agent Settings", "lg", null, "semibold"), Text("Runtime Configuration", "sm", "muted")')}], 2)
actions = Row([Button(${t('恢复默认', 'Reset')}, @Reset($agentName, $model, $mode, $temperature, $webSearch, $codeExecution, $memory, $prompt, $saved), "outline"), Spacer(), Button($showConfig ? ${t('收起 JSON', 'Hide JSON')} : ${t('预览 JSON', 'Preview JSON')}, @Set($showConfig, !$showConfig), "outline"), Button(${t('确认配置', 'Confirm')}, Action([@Set($saved, true), @Set($showConfig, true)]))], 2, null, null, true)
savedNote = $saved ? Row([Icon("circle-check", "md", "success"), Text(${t('已确认演示配置，未写入外部服务。', 'Demo configuration confirmed; nothing was sent to an outside service.')}, "sm", "success")], 2) : null
json = "{\\n  \\"name\\": \\"" + ${esc('$agentName')} + "\\",\\n  \\"model\\": \\"" + $model + "\\",\\n  \\"mode\\": \\"" + $mode + "\\",\\n  \\"temperature\\": " + $temperature + ",\\n  \\"tools\\": {\\n    \\"webSearch\\": " + $webSearch + ",\\n    \\"codeExecution\\": " + $codeExecution + ",\\n    \\"memory\\": " + $memory + "\\n  },\\n  \\"task\\": \\"" + ${esc('$prompt')} + "\\"\\n}"
preview = $showConfig ? Box([Row([${bold('Configuration JSON')}, Spacer(), CopyButton(${t('复制', 'Copy')}, json, "ghost", "sm")], 2), Code(json, "json")], "col", 1, 3, "surface", "lg") : null`;

  // ── 四、结构化数据与结果浏览 ──────────────────────────────────────
  P['genui-25'] = `root = Col([card])
$query = ""
$sort = "desc"
card = Card([Col([head, controls, Table(["Agent", ${t('状态', 'Status')}, ${t('任务量', 'Tasks')}], @Each(view, "r", [Text(r.name, "sm", null, "medium"), Row([Box([], null, null, null, r.status == "Online" ? "#16a34a" : "#94a3b8", "full", null, 6, 6), Text(r.status, "xs", "muted")], 1), r.tasks])), empty, foot], 3)], null, null, 4)
head = Row([${grow(`Text("Agent Performance", "md", null, "semibold"), Text(${t('示例运行性能数据', 'Sample runtime performance data')}, "sm", "muted")`)}, Icon("table", "md", "muted")], 2)
controls = Row([${grow(`Input($query, null, "text", ${t('搜索 Agent 名称', 'Search agent names')})`)}, Box([Select($sort, [{value: "desc", label: ${t('任务量降序', 'Most tasks first')}}, {value: "asc", label: ${t('任务量升序', 'Fewest tasks first')}}])], "col", 0, null, null, null, null, 150)], 2)
view = @Sort(@Filter(rows, "key", "contains", @Lower(@Default($query, ""))), "tasks", $sort)
empty = @Count(view) == 0 ? Box([Icon("search-x", "lg", "muted"), ${bold(raw('没有匹配结果', 'No matches'))}, Text(${t('尝试修改搜索关键词。', 'Try another search term.')}, "sm", "muted")], "col", 2, 4, null, null, null, null, null, null, "center") : null
foot = Row([Text(${t('共 ', '')} + @Count(view) + ${t(' 条记录', ' records')}, "sm", "muted"), Spacer(), CopyButton(${t('复制 CSV', 'Copy CSV')}, "Agent,Status,Tasks\\n" + @Join(@Each(view, "r", r.name + "," + r.status + "," + r.tasks), "\\n"), "outline", "sm")], 2)
rows = [{name: "Research Agent", key: "research agent", tasks: 1280, status: "Online"}, {name: "Coding Agent", key: "coding agent", tasks: 2160, status: "Online"}, {name: "Browser Agent", key: "browser agent", tasks: 1640, status: "Offline"}, {name: "Analysis Agent", key: "analysis agent", tasks: 1920, status: "Online"}, {name: "Writing Agent", key: "writing agent", tasks: 960, status: "Online"}]`;

  P['genui-26'] = `root = Col([card])
$page = 1
card = Card([Col([Row([Text("Execution History", "md", null, "semibold"), Spacer(), Text(${t('共 12 条模拟记录', '12 simulated records')}, "sm", "muted")]), list, Divider(), pager], 3)], null, null, 4)
list = Col(@Each(@Range(($page - 1) * 4 + 1, $page * 4 + 1), "n", Row([Box([Icon(n % 3 == 0 ? "file-code" : "file-text", "md", "muted")], null, null, null, "surface", "md", null, 36, 36, null, "center", "center"), ${grow('Text("**Task-" + @Pad(n, 4) + "**", "md"), Text(kinds[n % 3], "sm", "muted")')}, Text("Completed", "xs", "success")], 2)), 3)
kinds = ["Research", "Analysis", "Code Execution"]
pager = Row([Button("", @Set($page, $page - 1), "outline", null, "sm", "chevron-left", $page == 1), Row(@Each([1, 2, 3], "p", Button(p + "", @Set($page, p), $page == p ? "solid" : "outline", null, "sm")), 2), Button("", @Set($page, $page + 1), "outline", null, "sm", "chevron-right", $page == 3)], 2, "center", "center")`;

  P['genui-27'] = `root = Col([empty])
empty = Box([Box([Icon("folder-open", "xl", "muted")], null, null, null, "surface", "xl", null, 64, 64, null, "center", "center"), Text("No tasks yet", "lg", null, "semibold"), Text(${t('当前演示工作区没有任务。创建一个新任务，即可开始使用智能体。', 'This demo workspace has no tasks yet. Create one to start using the agent.')}, "sm", "muted"), Box([Button(${t('创建任务计划', 'Create a task plan')}, @ToAssistant(${t('帮我规划一个 AI Agent 开发任务，并拆分为具体执行步骤。', 'Help me plan an AI agent development task and break it into concrete steps.')}), "solid", null, null, "plus")], "row", null, null, null, null, null, null, null, null, null, "center")], "col", 3, 5, null, "xl", true, null, null, null, "center")`;

  const artifact = JSON.stringify(
    { name: 'Research Agent', mode: 'balanced', maxSteps: 10, tools: ['web_search', 'knowledge_retrieval'], requireApproval: true, demo: true },
    null,
    2,
  );
  // The downloaded file is 164 B, as the original's label says: arrays on one line, trailing newline.
  // Copy keeps the original's JSON.stringify(…, null, 2).
  const artifactFile = artifact.replace(/\[\n\s*([^\]]*?)\n\s*\]/g, (_, body: string) => `[${body.split(/,\n\s*/).join(', ')}]`) + '\n';
  P['genui-28'] = `root = Col([card])
card = Card([Col([Row([${tile('file-json', 48, 'lg')}, ${grow(`${bold('agent-card-demo.json')}, Text("JSON Configuration · 164 B", "sm", "muted")`)}, Icon("circle-check", "md", "success")], 2), Text(${t('Research Agent 的示例配置文件，包含运行模式、最大执行步数、工具权限及审批设置。', 'A sample configuration for Research Agent: run mode, step limit, tool permissions and approval settings.')}, "sm", "muted"), Divider(), Row([DownloadButton(${t('下载 JSON 文件', 'Download JSON file')}, "agent-card-demo.json", fileOnDisk, "application/json", "ghost", "sm"), Spacer(), CopyButton(${t('复制内容', 'Copy contents')}, file, "outline", "sm")], 2, null, null, true)], 3)], null, null, 4)
file = ${S(artifact)}
fileOnDisk = ${S(artifactFile)}`;

  const res = [
    { n: 'React Documentation', u: 'https://react.dev/', i: 'atom', d: ['React 官方文档 · 组件与状态管理', 'Official React docs · components and state'] },
    { n: 'Streamdown', u: 'https://streamdown.ai/', i: 'text', d: ['面向流式 Markdown 的渲染工具', 'A renderer for streaming Markdown'] },
    { n: 'shadcn/ui', u: 'https://ui.shadcn.com/', i: 'component', d: ['可定制的 React UI 组件集合', 'A customizable collection of React UI components'] },
  ];
  P['genui-29'] = `root = Col([list])
list = Col(@Each(links, "l", Col([Row([Box([Icon(l.i, "md")], null, null, null, "surface", "md", null, 28, 28, null, "center", "center"), ${grow('Text("**[" + l.n + "](" + l.u + ")**", "md"), Text(l.d, "sm", "muted")', 1)}, IconButton("external-link", @OpenUrl(l.u), ${t('打开', 'Open')}, "ghost")], 2), l.last ? null : Divider()], 3)), 3)
links = ${S(res.map((r, i) => ({ n: r.n, u: r.u, i: r.i, d: raw(r.d[0], r.d[1]), last: i === res.length - 1 })))}`;

  // ── 五、AI Agent 专用交互组件 ─────────────────────────────────────
  P['genui-30'] = `root = Col([card])
card = Card([Col([Row([${tile('list-checks', 40, 'lg', 'md')}, ${grow(`Text("Research Plan", "md", null, "semibold"), Text(${t('AI Agent 技术发展研究任务', 'Research on how AI agent technology is evolving')}, "sm", "muted")`)}], 2), Divider(), List([ListItem(${t('确定研究范围', 'Scope the research')}, ${t('明确核心概念、研究目标与输出要求。', 'Pin down the key concepts, goals and deliverables.')}), ListItem(${t('检索相关资料', 'Gather sources')}, ${t('收集技术文档、开源项目及研究文献。', 'Collect technical docs, open-source projects and papers.')}), ListItem(${t('分析技术路线', 'Compare approaches')}, ${t('比较 Model、Harness、RAG 和工具调用方案。', 'Compare model, harness, RAG and tool-calling approaches.')}), ListItem(${t('生成研究报告', 'Write the report')}, ${t('输出结构化分析结果及参考来源。', 'Produce a structured analysis with sources.')})], "number"), Divider(), Button(${t('按此计划开始研究', 'Start research with this plan')}, @ToAssistant(${t('按照以下计划开展 AI Agent 技术发展研究：确定研究范围、检索相关资料、分析技术路线、生成研究报告。', 'Research how AI agent technology is evolving with this plan: scope the research, gather sources, compare approaches, write the report.')}), "solid", null, null, "arrow-right", false, true)], 3)], null, null, 4)`;

  const steps = [
    { n: 'Understanding Request', d: ['理解用户需求与输出约束', 'Understand the request and its constraints'] },
    { n: 'Task Planning', d: ['制定任务执行计划', 'Draw up an execution plan'] },
    { n: 'Tool Execution', d: ['模拟调用外部工具', 'Simulate external tool calls'] },
    { n: 'Result Validation', d: ['模拟验证执行结果', 'Simulate checking the results'] },
    { n: 'Final Response', d: ['完成模拟任务', 'Finish the simulated task'] },
  ];
  P['genui-31'] = `root = Col([card])
$stage = 2
card = Card([Col([head, ${bar('($stage * 20) + "%"', '$stage == 5 ? "#16a34a" : "#3b82f6"', 6)}, timeline, Divider(), Row([Button(${t('重置', 'Reset')}, @Set($stage, 0), "outline", null, null, "rotate-ccw"), Spacer(), Button($stage == 5 ? ${t('任务已完成', 'Task complete')} : ${t('执行下一步', 'Run next step')}, @Set($stage, @Clamp($stage + 1, 0, 5)), "solid", null, null, "chevron-right", $stage == 5)], 2)], 3)], null, null, 4)
head = Row([${grow(`Text("Agent Execution", "lg", null, "semibold"), Text(${t('任务生命周期交互演示', 'An interactive task lifecycle demo')}, "sm", "muted")`, 1)}, Title(($stage * 20) + "%", "lg")], 2)
timeline = Col(@Each(@Range(0, 5), "i", Row([Box([Icon(i < $stage ? "check" : (i == $stage ? "loader" : "circle"), "sm", i < $stage ? "success" : (i == $stage ? "info" : "muted"))], null, null, null, "surface", "full", null, 24, 24, null, "center", "center"), ${grow('Row([Text(steps[i].n, "sm", null, "medium"), Spacer(), Text(i < $stage ? "Completed" : (i == $stage ? "Running" : "Pending"), "xs", i < $stage ? "success" : (i == $stage ? "info" : "muted"))]), Text(steps[i].d, "sm", "muted")', 4)}], 2, "start")), 4)
steps = ${S(steps.map((s) => ({ n: s.n, d: raw(s.d[0], s.d[1]) })))}`;

  const reasons = [
    { h: ['识别任务目标', 'Identify the goal'], d: ['用户希望建立一套支持 Markdown、图表及动态交互组件的 Agent 渲染系统。', 'The user wants an agent rendering system that supports Markdown, charts and interactive components.'] },
    { h: ['划分渲染职责', 'Split the rendering work'], d: ['将文本渲染、结构化数据、可视化与操作控件分离。', 'Keep text rendering, structured data, visualization and controls separate.'] },
    { h: ['确定实现方案', 'Choose the approach'], d: ['采用 React 组件体系、流式事件与结构化组件描述，实现动态界面。', 'Build the dynamic UI from React components, streaming events and structured component descriptions.'] },
  ];
  P['genui-32'] = `root = Col([summary])
summary = Col([Row([Icon("brain", "md", "muted"), Text(${t('任务分析摘要', 'Task analysis summary')}, "md", null, "medium"), Spacer(), Text(${t('示例', 'Sample')}, "sm", "muted")], 2), Row([Box([], null, null, null, "rgba(127,127,127,0.3)", "full", null, 2), Col(@Each(points, "p", Col([Text("**" + p.h + "**", "md"), Text(p.d, "sm", "muted")], 1)), 3)], 4, "stretch")], 3)
points = ${S(reasons.map((r) => ({ h: raw(r.h[0], r.h[1]), d: raw(r.d[0], r.d[1]) })))}`;

  const toolArgs = JSON.stringify({ query: 'AI Agent architecture', max_results: 10, language: 'en' }, null, 2);
  // Text parses Markdown per string part: the call ID is split so `_call_` is not read as italics.
  P['genui-33'] = `root = Col([card])
$toolDetail = false
card = Card([Col([Row([${tile('search', 40, 'lg', 'md')}, ${grow(`${bold('web_search')}, Text(${t('Tool Invocation · 模拟调用', 'Tool Invocation · simulated')}, "sm", "muted")`)}, Badge("Success", "success")], 2), Box([Text("Input Arguments", "sm", "muted"), Col(@Each(argLines, "l", Text("\`" + l + "\`", "sm")), 2)], "col", 2, 3, "surface", "md"), Pressable([Row([Text(${t('查看调用详情', 'View call details')}, "sm", null, "medium"), Spacer(), Icon($toolDetail ? "chevron-up" : "chevron-down", "sm")])], @Set($toolDetail, !$toolDetail), false, 0), details], 3)], null, null, 4)
details = $toolDetail ? Col([Divider(), Col(@Each(info, "r", Row([Text(r.k, "sm", "muted"), Spacer(), Text(r.v, "sm")])), 2)], 3) : null
argLines = ${S(toolArgs.split('\n').map((l) => l.replace(/^ +/, (m) => '\u00a0'.repeat(m.length))))}
info = [{k: "Call ID", v: ["demo_", "call_001"]}, {k: "Protocol", v: "Function Calling"}, {k: "Execution Time", v: "1,280 ms"}, {k: "Response", v: "10 simulated results"}]`;

  const stdout = ['Loading dataset...', 'Processing 1280 records...', 'Validation passed.', 'Analysis completed.'];
  P['genui-34'] = `root = Col([card])
card = Card([Col([Row([${tile('terminal', 40, 'lg', 'md')}, ${grow(`${bold('Python Execution')}, Text(${t('模拟数据处理任务', 'Simulated data processing job')}, "sm", "muted")`)}, Icon("circle-check", "md", "success")], 2), Grid([Col([Text("Exit Code", "sm", "muted"), Title("0", "lg")], 1), Col([Text("Duration", "sm", "muted"), Title("842ms", "lg")], 1), Col([Text("Records", "sm", "muted"), Title("1,280", "lg")], 1)], 3), Box([Text("STDOUT", "sm", "muted"), Col(@Each(lines, "l", Text("\`" + l + "\`", "sm")), 1)], "col", 1, 3, "surface", "md"), CopyButton(${t('复制输出结果', 'Copy output')}, ${S(stdout.join('\n'))}, "outline", null, "copy", true)], 3)], null, null, 4)
lines = ${S(stdout)}`;

  P['genui-35'] = `root = Col([card])
$retryState = "failed"
card = Card([Col([Row([Icon($retryState == "failed" ? "circle-x" : "circle-check", "lg", $retryState == "failed" ? "danger" : "success"), ${grow(`Text($retryState == "failed" ? "Tool execution failed" : "Tool execution recovered", "md", null, "semibold"), Text(${t('错误恢复交互模拟', 'An interactive error-recovery demo')}, "sm", "muted")`, 1)}], 2), body], 3)], null, null, 4)
body = $retryState == "failed" ? failed : recovered
failed = Col([Box([Text("ConnectionTimeout", "sm", "danger", "medium"), Text("The upstream API did not respond within 30 seconds.", "sm"), Text("Error code: ETIMEDOUT", "sm", "muted")], "col", 2, 3, "surface", "md"), Row([CopyButton(${t('复制错误', 'Copy error')}, "ConnectionTimeout: ETIMEDOUT (30s)", "outline", null, "copy"), Spacer(), Button(${t('模拟重试', 'Simulate retry')}, @Set($retryState, "success"), "solid", null, null, "refresh-cw")], 2)], 3)
recovered = Col([Text(${t('模拟重试成功，任务状态已恢复。', 'The simulated retry worked and the task recovered.')}, "sm", "success"), Button(${t('重新模拟故障', 'Simulate the failure again')}, @Set($retryState, "failed"), "outline", null, null, null, false, true)], 3)`;

  P['genui-36'] = `root = Col([card])
card = Card([Col([diagram, Divider(), bars], 3)], null, null, 4)
diagram = Svg([Rect(95, 5, 150, 38, "#3b82f6", null, null, 0.09, 8), Rect(95, 5, 150, 38, null, "#3b82f6", 1, null, 8), SvgText("Supervisor Agent", 170, 21, 12, "#3b82f6", "middle", "semibold"), SvgText("Task Coordination", 170, 34, 9, "muted", "middle"), Path("M170 43 V60 H57 V76 M170 60 V76 M170 60 H283 V76", null, "#94a3b8", 1.4), Rect(5, 76, 104, 50, "#10b981", null, null, 0.08, 7), Rect(5, 76, 104, 50, null, "#10b981", 1, null, 7), SvgText("Research", 57, 96, 12, "ink", "middle", "semibold"), SvgText("Completed", 57, 112, 9, "#10b981", "middle"), Rect(118, 76, 104, 50, "#3b82f6", null, null, 0.08, 7), Rect(118, 76, 104, 50, null, "#3b82f6", 1, null, 7), SvgText("Coding", 170, 96, 12, "ink", "middle", "semibold"), SvgText("Running", 170, 112, 9, "#3b82f6", "middle"), Rect(231, 76, 104, 50, "#94a3b8", null, null, 0.08, 7), Rect(231, 76, 104, 50, null, "#94a3b8", 1, null, 7), SvgText("Writing", 283, 96, 12, "ink", "middle", "semibold"), SvgText("Pending", 283, 112, 9, "#94a3b8", "middle")], "0 0 340 150", ${t('多 Agent 协作结构', 'Multi-agent collaboration')}, "100%")
bars = Col(@Each(agents, "a", Col([Row([${grow('Text(a.n, "sm", null, "medium"), Text(a.d, "sm", "muted")')}, Text(a.v + "%", "sm", null, null, false, false, true)], 2), ${bar('a.v + "%"', 'a.c', 5)}], 1)), 3)
agents = [{n: "Research Agent", d: "Information retrieval", v: 100, c: "#10b981"}, {n: "Coding Agent", d: "Implementation", v: 65, c: "#3b82f6"}, {n: "Writing Agent", d: "Report generation", v: 0, c: "#94a3b8"}]`;

  const approvalRows = [
    [['操作', 'Action'], ['生成研究报告', 'Generate a research report']],
    [['目标文件', 'Target file'], ['research-report.md', 'research-report.md']],
    [['权限范围', 'Scope'], ['演示工作区', 'Demo workspace']],
    [['外部数据变更', 'External data changes'], ['无', 'None']],
  ];
  P['genui-37'] = `root = Col([card])
$approval = "pending"
card = Card([Col([Row([${tile('shield-check', 44, 'lg')}, ${grow(`Text("Permission Required", "md", null, "semibold"), Text(${t('Agent 请求用户授权', 'The agent is asking for permission')}, "sm", "muted")`)}, status], 2), Text(${t('Agent 请求执行以下操作，请确认操作范围。', 'The agent wants to do the following. Please confirm the scope.')}, "md"), Box(@Each(rows, "r", Row([Text(r.k, "sm", "muted"), Spacer(), Text(r.v, "sm", null, "medium")])), "col", 3, 3, "surface", "md"), actions], 3)], null, null, 4)
status = $approval == "pending" ? Badge(${t('待审批', 'Pending')}, "warning") : Text($approval == "approved" ? ${t('已批准', 'Approved')} : ${t('已拒绝', 'Rejected')}, "sm", $approval == "approved" ? "success" : "danger")
actions = $approval == "pending" ? Row([Box([Button(${t('拒绝', 'Reject')}, @Set($approval, "rejected"), "outline", null, null, null, false, true)], null, null, null, null, null, null, null, null, 1), Box([Button(${t('批准执行', 'Approve')}, @Set($approval, "approved"), "solid", null, null, "check", false, true)], null, null, null, null, null, null, null, null, 1)], 2) : Row([Text($approval == "approved" ? ${t('已记录本地审批结果，未执行外部操作。', 'Approval recorded locally; nothing external was run.')} : ${t('已拒绝此演示操作。', 'You rejected this demo action.')}, "sm", "muted"), Spacer(), Button(${t('重置审批', 'Reset approval')}, @Set($approval, "pending"), "outline", null, "sm")], 2)
rows = ${S(approvalRows.map(([k, v]) => ({ k: raw(k[0], k[1]), v: raw(v[0], v[1]) })))}`;

  const summaryZh = 'AI Agent System Architecture\n\n现代 AI Agent 应用通常由模型能力、任务编排、上下文管理、工具执行及用户交互层组成。';
  const summaryEn = 'AI Agent System Architecture\n\nModern AI agent applications are usually built from model capability, task orchestration, context management, tool execution and a user interaction layer.';
  P['genui-38'] = `root = Col([card])
card = Card([Col([Row([${tile('file-check', 48, 'lg', 'lg', 'success')}, ${grow(`Text("AI Agent Research Report", "lg", null, "semibold"), Text(${t('示例研究报告 · 结果预览', 'Sample research report · preview')}, "sm", "muted")`)}], 2), report, Row([Box([CopyButton(${t('复制摘要', 'Copy summary')}, ${S(raw(summaryZh, summaryEn))}, "outline", null, "copy", true)], null, null, null, null, null, null, null, null, 1), Box([Button(${t('生成完整报告', 'Generate full report')}, @ToAssistant(${t('请扩展 AI Agent System Architecture，生成一份包含研究背景、技术架构、核心模块和实现建议的完整报告。', 'Expand AI Agent System Architecture into a full report with background, architecture, core modules and implementation advice.')}), "solid", null, null, null, false, true)], null, null, null, null, null, null, null, null, 1)], 2)], 3)], null, null, 4)
report = Box([Text("RESEARCH REPORT / 01", "sm", "muted"), Title("AI Agent System Architecture", "lg"), Divider(), ${bold('Executive Summary')}, Text(${t('现代 AI Agent 应用通常由模型能力、任务编排、上下文管理、工具执行及用户交互层组成。', 'Modern AI agent applications are usually built from model capability, task orchestration, context management, tool execution and a user interaction layer.')}, "md"), core, ${bold('Key Findings')}, Text(${t('结构化事件通信与组件化渲染，是构建可操作 Agent 界面的重要基础。', 'Structured event messaging and component-based rendering are the foundation of an actionable agent UI.')}, "md")], "col", 2, 3, null, "lg", true)
core = Svg([Rect(2, 17, 92, 37, "#3b82f6", null, null, 0.1, 7), Rect(2, 17, 92, 37, null, "#3b82f6", 1, null, 7), SvgText("Model", 48, 39, 12, "ink", "middle"), Rect(104, 17, 92, 37, "#8b5cf6", null, null, 0.1, 7), Rect(104, 17, 92, 37, null, "#8b5cf6", 1, null, 7), SvgText("Harness", 150, 39, 12, "ink", "middle"), Rect(206, 17, 92, 37, "#10b981", null, null, 0.1, 7), Rect(206, 17, 92, 37, null, "#10b981", 1, null, 7), SvgText("Tools", 252, 39, 12, "ink", "middle"), Path("M94 35 H104 M196 35 H206", null, "#94a3b8", 1), SvgText("CORE AGENT COMPONENTS", 150, 74, 9, "muted", "middle")], "0 0 300 83", ${t('Agent 核心组件', 'Core agent components')}, "100%")`;

  P['genui-39'] = `root = Col([panel])
$feedback = ""
panel = Box([${bold(raw('本次 Agent 执行结果是否符合你的预期？', 'Did this agent run meet your expectations?'))}, Row([Box([Button(${t('满意', 'Yes')}, @Set($feedback, "positive"), $feedback == "positive" ? "solid" : "outline", null, null, "thumbs-up", false, true)], null, null, null, null, null, null, null, null, 1), Box([Button(${t('不满意', 'No')}, @Set($feedback, "negative"), $feedback == "negative" ? "solid" : "outline", null, null, "thumbs-down", false, true)], null, null, null, null, null, null, null, null, 1)], 2), note], "col", 3, 3, null, "lg", true)
note = $feedback != "" ? Text(($feedback == "positive" ? ${t('你选择了满意。', 'You chose yes.')} : ${t('你选择了不满意。', 'You chose no.')}) + ${t(' 此反馈仅保存在本次交互演示中。', ' This feedback stays in this demo only.')}, "sm", "muted") : Text(${S('\u00a0')})`;

  const follow = [
    { i: 'component', h: ['生成 React 组件系统', 'Generate a React component system'], d: ['组件目录、数据类型及前端实现方案', 'Component catalog, data types and frontend plan'], q: ['为我设计一套 React + Streamdown 的 Generative UI 组件系统。', 'Design a React + Streamdown Generative UI component system for me.'] },
    { i: 'workflow', h: ['设计 Agent 事件协议', 'Design an agent event protocol'], d: ['Tool Call、Tool Result、Task Progress 与 UI Events', 'Tool Call, Tool Result, Task Progress and UI Events'], q: ['为 AI Agent 设计一套基于 FastAPI、SSE 和 TypeScript 的结构化事件协议。', 'Design a structured event protocol for AI agents based on FastAPI, SSE and TypeScript.'] },
    { i: 'layers', h: ['设计完整渲染引擎', 'Design a full rendering engine'], d: ['Markdown、SVG、Mermaid、Chart、Rich Components', 'Markdown, SVG, Mermaid, Chart, Rich Components'], q: ['设计一套完整的 AI Agent Generative UI 前端渲染引擎架构。', 'Design a complete frontend rendering engine architecture for AI agent Generative UI.'] },
  ];
  P['genui-40'] = `root = Col([list])
list = Col(@Each(actions, "a", Pressable([Box([Row([Icon(a.i, "md"), ${grow('Text("**" + a.h + "**", "md"), Text(a.d, "sm", "muted")', 1)}, Icon("arrow-up-right", "md", "muted")], 2)], "col", 0, 3, null, "lg", true)], @ToAssistant(a.q), false, 0, null, "lg")), 2)
actions = ${S(follow.map((f) => ({ i: f.i, h: raw(f.h[0], f.h[1]), d: raw(f.d[0], f.d[1]), q: raw(f.q[0], f.q[1]) })))}`;

  return P;
}

export const GENUI_CODE_ZH = build(true);
export const GENUI_CODE_EN = build(false);

export const GENUI_META: GenuiMeta[] = [
  { id: 'genui-01', index: '01', group: 'cards', nameZh: '结构化信息卡片', nameEn: 'Information Card', noteZh: '这是你截图中的标准结构，适合展示 Agent、模型、插件、服务器和其他结构化对象。', noteEn: 'The standard structure: good for agents, models, plugins, servers and other structured objects.' },
  { id: 'genui-02', index: '02', group: 'cards', nameZh: '对象详情卡片', nameEn: 'Detail Card', noteZh: '适合设备信息、商品参数、软件配置、API 实体详情。', noteEn: 'For device information, product specs, software configuration and API entity details.' },
  { id: 'genui-03', index: '03', group: 'cards', nameZh: '数值指标卡片', nameEn: 'KPI Card', noteZh: '适合 Dashboard、服务器监控、数据分析报告和关键业务指标展示。', noteEn: 'For dashboards, server monitoring, analysis reports and key business metrics.' },
  { id: 'genui-04', index: '04', group: 'cards', nameZh: '收藏卡片', nameEn: 'Favorite Card', noteZh: '右上角的收藏按钮可以实际切换状态，但不会写入你的真实账户收藏列表。', noteEn: 'The save button at the top right really toggles, but it does not touch any real account.' },
  { id: 'genui-05', index: '05', group: 'cards', nameZh: '功能入口卡片', nameEn: 'Feature Cards', noteZh: '整张卡片均可点击，点击后会实际提交对应的新对话请求。', noteEn: 'Each whole card is clickable and sends the matching new request to the assistant.' },
  { id: 'genui-06', index: '06', group: 'cards', nameZh: '结构化列表', nameEn: 'Rich List', noteZh: '相比每个对象都使用独立卡片，结构化列表更紧凑，适合工具清单、应用列表和搜索结果。', noteEn: 'More compact than a card per item: good for tool lists, app lists and search results.' },
  { id: 'genui-07', index: '07', group: 'cards', nameZh: '横向轮播卡片', nameEn: 'Carousel', noteZh: '适合 Agent 市场、应用推荐、资源浏览以及多结果展示。可以横向滑动查看更多卡片。', noteEn: 'For agent marketplaces, recommendations, browsing resources and multiple results. Swipe sideways to see more.' },
  { id: 'genui-08', index: '08', group: 'cards', nameZh: '选项卡卡片', nameEn: 'Tabs', noteZh: '点击不同选项卡，可以实际切换卡片内部的信息内容。', noteEn: 'Clicking a tab really switches what the card shows.' },
  { id: 'genui-09', index: '09', group: 'feedback', nameZh: '状态指示器', nameEn: 'Status Indicators', noteZh: '通过图标、文字和语义色表达状态，而不是仅依赖颜色。', noteEn: 'Status is shown with an icon, words and a semantic color, not color alone.' },
  { id: 'genui-10', index: '10', group: 'feedback', nameZh: '提示与警告', nameEn: 'Alert', noteZh: '以上为通知样式示例，不代表实际系统出现异常。', noteEn: 'These are sample notifications; nothing is actually wrong.' },
  { id: 'genui-11', index: '11', group: 'feedback', nameZh: '动态进度条', nameEn: 'Progress Bar', noteZh: '可拖动滑块来改变模拟任务进度。', noteEn: 'Drag the slider to change the simulated progress.' },
  { id: 'genui-12', index: '12', group: 'feedback', nameZh: '多指标资源进度', nameEn: 'Resource Monitor', noteZh: '适合服务器运维、Token 配额、API 用量及任务资源监控。', noteEn: 'For server operations, token quotas, API usage and task resource monitoring.' },
  { id: 'genui-13', index: '13', group: 'feedback', nameZh: '可折叠详情', nameEn: 'Accordion / Collapsible', noteZh: '点击标题即可展开或收起。这种组件尤其适合工具参数、技术细节和执行记录，能避免对话页面被大量日志占满。', noteEn: 'Click the heading to expand or collapse it. Good for tool arguments, technical details and execution logs, so they do not flood the conversation.' },
  { id: 'genui-14', index: '14', group: 'feedback', nameZh: '弹出式解释', nameEn: 'Popover', noteZh: '点击信息图标，可实际查看对应参数说明。', noteEn: 'Click an info icon to read what the parameter means.' },
  { id: 'genui-15', index: '15', group: 'inputs', nameZh: '单行输入框', nameEn: 'Input', noteZh: '输入内容会实时更新下方文本。', noteEn: 'The text below updates as you type.' },
  { id: 'genui-16', index: '16', group: 'inputs', nameZh: '多行文本输入框', nameEn: 'Textarea', noteZh: '适合提示词编辑、需求填写、代码输入和文本修改。', noteEn: 'For editing prompts, writing requirements, entering code and revising text.' },
  { id: 'genui-17', index: '17', group: 'inputs', nameZh: '下拉选择器', nameEn: 'Select', noteZh: '这里只是在设置示例 Agent 的模型供应商，并不会改变当前 ChatGPT 模型。', noteEn: 'This only sets the provider of a sample agent; it changes no real model.' },
  { id: 'genui-18', index: '18', group: 'inputs', nameZh: '分段选择器', nameEn: 'Segmented Control', noteZh: '适合多个互斥选项之间的快速切换。', noteEn: 'For switching quickly between a few exclusive options.' },
  { id: 'genui-19', index: '19', group: 'inputs', nameZh: '单选框', nameEn: 'Radio Group', noteZh: '适合需要说明选项差异的单选场景。', noteEn: 'For single choices where each option needs a line of explanation.' },
  { id: 'genui-20', index: '20', group: 'inputs', nameZh: '多选框', nameEn: 'Checkbox', noteZh: '', noteEn: '' },
  { id: 'genui-21', index: '21', group: 'inputs', nameZh: '任务检查清单', nameEn: 'Interactive Checklist', noteZh: '与普通 Markdown 任务清单不同，这里的复选框可以实际修改状态，并与进度条联动。', noteEn: 'Unlike a Markdown task list, these checkboxes really change state and drive the progress bar.' },
  { id: 'genui-22', index: '22', group: 'inputs', nameZh: '滑块控件', nameEn: 'Slider', noteZh: '适合数值参数、模型配置、计算器和资源分配。', noteEn: 'For numeric parameters, model settings, calculators and resource allocation.' },
  { id: 'genui-23', index: '23', group: 'inputs', nameZh: '日期选择器', nameEn: 'Date Picker', noteZh: '', noteEn: '' },
  { id: 'genui-24', index: '24', group: 'inputs', nameZh: '联动配置面板', nameEn: 'Configuration Panel', noteZh: '这个配置面板已经具备基本的双向数据绑定、参数管理、JSON 生成与复制能力。', noteEn: 'The panel already has two-way binding, parameter management, JSON generation and copying.' },
  { id: 'genui-25', index: '25', group: 'data', nameZh: '可搜索、可排序的数据表格', nameEn: 'Searchable, Sortable Data Table', noteZh: '你可以实际搜索、排序，以及复制筛选后的数据。这比 GFM Markdown 表格更接近真实数据管理界面。', noteEn: 'You can really search, sort and copy the filtered rows. Much closer to a real data tool than a GFM Markdown table.' },
  { id: 'genui-26', index: '26', group: 'data', nameZh: '分页数据列表', nameEn: 'Pagination', noteZh: '适合历史记录、长列表、搜索结果和大量工具输出。', noteEn: 'For history, long lists, search results and large tool outputs.' },
  { id: 'genui-27', index: '27', group: 'data', nameZh: '空状态', nameEn: 'Empty State', noteZh: '空状态不应只有一行“暂无数据”，还应该让用户知道下一步能够做什么。', noteEn: 'An empty state should do more than say "No data": it should tell the user what to do next.' },
  { id: 'genui-28', index: '28', group: 'data', nameZh: '文件附件卡片', nameEn: 'Artifact Card', noteZh: '这个文件已经真实创建并通过 JSON 格式检查，可以实际下载，而不是模拟文件附件。', noteEn: 'The file is generated in the browser and really downloads; it is not a mock attachment.' },
  { id: 'genui-29', index: '29', group: 'data', nameZh: '外部资源链接卡片', nameEn: 'Resource Card', noteZh: '这类组件适用于参考资料、知识检索结果、应用推荐及文献列表。这里是外部资源入口，并非本轮实际检索产生的引用。', noteEn: 'For references, retrieval results, app recommendations and reading lists. These are plain links to outside resources, not citations from a search.' },
  { id: 'genui-30', index: '30', group: 'agent', nameZh: '任务规划卡片', nameEn: 'Task Plan', noteZh: '这类卡片让用户在复杂任务真正开始前，了解 Agent 准备完成哪些工作。', noteEn: 'Shows the user what the agent plans to do before a complex task starts.' },
  { id: 'genui-31', index: '31', group: 'agent', nameZh: '动态任务执行时间线', nameEn: 'Execution Timeline', noteZh: '点击执行下一步，时间线、状态图标和进度条会同步改变。这是实际可操作的任务状态模拟，并没有在后台自动执行研究。', noteEn: 'Click "Run next step" and the timeline, status icons and progress bar move together. It is a working state simulation; nothing runs in the background.' },
  { id: 'genui-32', index: '32', group: 'agent', nameZh: 'Agent 工作摘要', nameEn: 'Reasoning Summary', noteZh: '这里展示的是可以向用户公开的任务分析与工作摘要，而不是模型内部的私有思维链。', noteEn: 'This is a task analysis meant for the user, not the model\'s private chain of thought.' },
  { id: 'genui-33', index: '33', group: 'agent', nameZh: '工具调用卡片', nameEn: 'Tool Call', noteZh: '适合 MCP Tool、Function Calling、API 请求及其他 Agent 工具调用过程。', noteEn: 'For MCP tools, function calling, API requests and other agent tool calls.' },
  { id: 'genui-34', index: '34', group: 'agent', nameZh: '工具执行结果', nameEn: 'Tool Result', noteZh: '工具结果不仅可以返回一段文字，还可以显示运行指标、标准输出、错误输出、文件及结构化数据。', noteEn: 'A tool result can show more than text: run metrics, stdout, stderr, files and structured data.' },
  { id: 'genui-35', index: '35', group: 'agent', nameZh: '错误处理与重试', nameEn: 'Error & Retry', noteZh: '这一类组件在生产级 Agent 中非常重要：不仅要告诉用户失败了，还要提供可执行的恢复路径。', noteEn: 'Essential in production agents: say what failed and offer a way to recover.' },
  { id: 'genui-36', index: '36', group: 'agent', nameZh: '多 Agent 协作状态', nameEn: 'Multi-Agent Collaboration', noteZh: '这里将前面展示的 SVG 架构图、状态卡片和进度条组合成了一个多 Agent 监控界面。数据为静态模拟。', noteEn: 'Combines an SVG diagram, status cards and progress bars into a multi-agent monitor. The data is static.' },
  { id: 'genui-37', index: '37', group: 'agent', nameZh: '人工审批卡片', nameEn: 'Human-in-the-loop', noteZh: '这就是 Agent 系统中常见的 Human-in-the-loop（人类参与决策）设计。真实应用中，部署代码、发送邮件、修改数据库等操作的审批结果应当由后端验证，而不是仅靠前端按钮状态。', noteEn: 'The common human-in-the-loop pattern. In a real app, approvals for deploying code, sending email or changing a database must be checked on the backend, not trusted from a button state.' },
  { id: 'genui-38', index: '38', group: 'agent', nameZh: '任务结果预览', nameEn: 'Result Preview', noteZh: '这种设计适合文档、代码项目、研究报告和数据分析结果的快速预览。', noteEn: 'For quick previews of documents, code projects, research reports and analysis results.' },
  { id: 'genui-39', index: '39', group: 'agent', nameZh: '用户反馈组件', nameEn: 'Feedback', noteZh: '真实项目可以将用户反馈与任务 ID、模型版本、工具执行结果关联，用于后续质量评估。', noteEn: 'A real product can tie feedback to the task ID, model version and tool results for quality review.' },
  { id: 'genui-40', index: '40', group: 'agent', nameZh: '后续操作组件', nameEn: 'Follow-up Actions', noteZh: '这是非常实用的一种生成式 UI：根据当前回答动态产生下一步操作入口。点击任意卡片均会实际发起新一轮对话。', noteEn: 'A very practical kind of Generative UI: next steps generated from the current answer. Each card sends a new request.' },
];

export const GENUI_PROGRAMS: Record<string, { id: string; title: string; note: string; code: string; codeZh: string }> = {
  'genui-overview': {
    id: 'genui-overview',
    title: 'Traditional UI and Generative UI',
    note: '',
    code: GENUI_CODE_EN['genui-overview'],
    codeZh: GENUI_CODE_ZH['genui-overview'],
  },
  ...Object.fromEntries(
    (
      [
        ['genui-compare', 'Traditional UI vs Generative UI'],
        ['genui-stack', 'Recommended React component stack'],
        ['genui-registry', 'Generative UI component registry'],
        ['genui-modules', 'Five rendering modules'],
      ] as const
    ).map(([id, title]) => [id, { id, title, note: '', code: GENUI_CODE_EN[id], codeZh: GENUI_CODE_ZH[id] }]),
  ),
  ...Object.fromEntries(
    GENUI_META.map((m) => [
      m.id,
      { id: m.id, title: `${m.index}. ${m.nameEn}`, note: '', code: GENUI_CODE_EN[m.id], codeZh: GENUI_CODE_ZH[m.id] },
    ]),
  ),
};

export const GENUI_ZH_TITLES: Record<string, { title: string; note: string }> = {
  'genui-overview': { title: '传统 UI 与生成式 UI', note: '' },
  'genui-compare': { title: '普通 UI 与生成式 UI 的区别', note: '' },
  'genui-stack': { title: '推荐的 React 组件技术栈', note: '' },
  'genui-registry': { title: 'Generative UI 组件注册机制', note: '' },
  'genui-modules': { title: '五大渲染模块', note: '' },
  ...Object.fromEntries(GENUI_META.map((m) => [m.id, { title: `${m.index}. ${m.nameZh}`, note: '' }])),
};
