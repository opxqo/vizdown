export const GOLDEN_BENCHMARK_MARKDOWN = `# 日本泡沫破灭后，国家是如何继续运转的？

1990 年代初资产泡沫破灭后，日本并没有像许多人直觉想象的那样陷入社会停摆或恶性通胀，而是转入了一场长达三十年的**低增长、低通胀、高公共债务与高度社会稳定并存**的慢速调整期 [[cite:IMF]]。

理解这套运转机制，关键要看清**资产负债表衰退的传导链条**、**财政与货币如何接力托底**，以及**谁承担了隐性代价**。

## 一、泡沫破灭后的核心传导机制

当土地与股票价格在短短数年内腰斩，日本企业与银行并没有立刻大规模破产，而是集体将目标从“利润最大化”切换为“**负债最小化**”。哪怕利率逼近零，企业仍优先用现金流还债而非扩张投资：

\`\`\`viz
root = CausalFlow(["房地产、股票价格暴跌", "企业资产缩水，银行坏账增加", "企业减少投资、招聘和工资支出", "居民减少消费，增加储蓄或偿还债务", "市场需求不足，企业收入进一步下降", "经济增长停滞，税收承压"], null, true)
\`\`\`

这一自我强化循环解释了为何日本长期陷入通缩阴影：私人部门持续去杠杆，导致总需求缺口无法自行闭合。

## 二、财政接力与公共债务攀升

在私人部门停止借钱后，日本政府成为“最后借款人”，通过持续发行国债维持公共投资、社会保障与地方转移支付，使 GDP 与就业不至于断崖式下滑 [[cite:IMF WEO]]。

\`\`\`viz
root = TrendCard("日本政府总债务占GDP比例", rows, "year", ["债务/GDP"], [{label: "1990年", value: "63.2%"}, {label: "2023年", value: "240.0%", tone: "accent"}], "%", "line", "IMF World Economic Outlook")
rows = [{year: "1990", "债务/GDP": 63.2}, {year: "1995", "债务/GDP": 92.5}, {year: "2000", "债务/GDP": 135.6}, {year: "2005", "债务/GDP": 175.4}, {year: "2010", "债务/GDP": 205.7}, {year: "2015", "债务/GDP": 228.4}, {year: "2020", "债务/GDP": 258.4}, {year: "2023", "债务/GDP": 240.0}]
\`\`\`

之所以没有爆发主权债务危机，核心在于绝大部分日本国债由国内银行、寿险、养老金及日本银行持有，而非依赖外债融资。

## 三、日本银行的超常规货币实验

面对常规降息失效，日本银行率先走遍了现代中央银行的几乎所有非常规工具，为整个金融与财政系统维持了极低的融资成本 [[cite:日本银行]]：

\`\`\`viz
root = TimelineCard(events, "日本银行货币政策演进（1991–2024）", "日本银行货币政策历史资料")
events = [{date: "1991年", title: "开启降息周期", description: "泡沫破裂后连续下调贴现率，降低企业与居民的融资成本。", highlight: true}, {date: "1999年", title: "零利率政策（ZIRP）", description: "将无担保隔夜拆借利率引导至接近 0%，成为主要经济体首例。"}, {date: "2001年", title: "量化宽松政策（QE）", description: "转向以准备金余额为目标，购买长期国债以注入银行体系流动性。"}, {date: "2013年", title: "大规模货币宽松（QQE）", description: "扩大国债与 ETF 资产购买规模，力图打破长期通缩预期。"}, {date: "2016年", title: "负利率与收益率曲线控制", description: "对部分超额准备金实施负利率，并将 10 年期国债收益率锚定在零附近。"}, {date: "2024年", title: "退出负利率时代", description: "伴随通胀与春斗薪资回升，时隔 17 年首次加息。"}]
\`\`\`

## 四、1998 年金融危机处置与公共服务底盘

1997—1998 年山一证券、北海道拓殖银行相继倒闭后，日本政府不再拖延坏账处置，而是通过大规模公共资金框架兜底存款并向主要银行注入资本，稳住了支付清算体系：

\`\`\`viz
root = BreakdownCard("1998年2月金融救助资金安排", "30万亿日元", [{label: "存款保险体系", value: 17, displayValue: "17万亿日元", color: "slate"}, {label: "银行资本注入", value: 13, displayValue: "13万亿日元", color: "sage"}], "这是可动用资金安排上限，并非最终财政净损失。", "IMF")
\`\`\`

在金融体系稳住之后，国家日常运转依赖一套高度稳定的财税与社保循环系统——即便经济增速接近零，教育、医疗、治安与基础设施依然保持了极高水准：

\`\`\`viz
root = ArchDiagram(inputs, "中央及地方财政、社会保障基金", outputs, "日常公共运转的资金闭环")
inputs = [{label: "国家及地方税收", icon: "coins"}, {label: "发行政府债券", icon: "landmark"}, {label: "社会保险缴费", icon: "wallet"}, {label: "中央财政转移支付", icon: "layers"}]
outputs = [{label: "政府行政", icon: "building"}, {label: "公共教育", icon: "education"}, {label: "医疗卫生", icon: "health"}, {label: "治安消防", icon: "shield"}, {label: "养老福利", icon: "users"}, {label: "基础设施", icon: "infrastructure"}]
\`\`\`

## 五、外部缓冲垫与内部就业代价

日本之所以能从容消化三十年停滞，还得益于此前积累的庞大海外资产与持续的经常账户顺差，形成了厚实的外部安全垫 [[cite:日本财务省]]：

\`\`\`viz
root = KpiGrid([{label: "2024年日本净海外资产", value: "89.8%", subtitle: "相当于国内GDP的比例", tone: "accent"}, {label: "2024年经常账户顺差", value: "4.8%", subtitle: "占GDP比例，主要来自海外投资收益", tone: "positive"}])
\`\`\`

然而，“不崩盘”并不意味着没有代价。企业为维持核心员工的终身雇佣制，大幅缩减了应届生正式岗位并扩大了非正规雇佣比例，使压力集中落在了特定世代身上：

\`\`\`viz
root = KpiGrid([{label: "2002年失业率（峰值）", value: "5.4%", subtitle: "达到当时有统计以来最高水平", tone: "negative"}, {label: "2007年失业率", value: "3.9%", subtitle: "周期性回落但非正规雇佣占比持续抬升"}], "日本就业市场压力", "统计失业率表面温和，但就业结构发生深层分化。", "厚生労働省")
\`\`\`

| 群体 | 承担的主要隐性代价 |
| :--- | :--- |
| **冰河期世代（1993–2004 毕业）** | 正式社员录用骤减，长期收入与养老金积累明显低于前后世代 |
| **普通储户与家庭** | 长达二十余年的近零存款利率，实质上补贴了国家与企业的低息债务 |
| **地方中小城镇** | 产业与人口持续向东京圈集中，财政高度依赖中央转移支付 |

## 六、总结：从“增量扩张”到“存量维持”

归根结底，日本泡沫破灭后并不是停止了运转，而是把整套国家经济机器从高速扩张模式切换到了**低波动的存量维持模式**：

\`\`\`viz
root = CompareCard("高速增长时期", "长期低增长时期", rows)
rows = [{left: "企业借债扩张", right: "企业偿债、储蓄"}, {left: "房地产投资升值", right: "资产价格长期调整"}, {left: "企业大量招聘", right: "企业谨慎招聘"}, {left: "政府税收增长", right: "政府更加依赖举债"}, {left: "工资持续增长", right: "工资长期承压"}, {left: "新增财富的创造", right: "存量财富的竞争"}]
\`\`\`
`;

export interface GalleryDemo {
  id: string;
  title: string;
  category: "Editorial Primitives" | "OpenUI Interactive Composition";
  note: string;
  markdown: string;
}

export const GALLERY_DEMOS: GalleryDemo[] = [
  {
    id: "kpi-grid",
    title: "KpiGrid — 指标卡片（双列 & 通栏合并）",
    category: "Editorial Primitives",
    note: "无标题时自动排成多列卡片；传入 title 时切换为通栏合并摘要卡，严格锁定字号与 tabular-nums。",
    markdown: `\`\`\`viz
root = KpiGrid([{label: "2024年日本净海外资产", value: "89.8%", subtitle: "相当于国内GDP的比例", tone: "accent"}, {label: "2024年经常账户顺差", value: "4.8%", subtitle: "占GDP比例", delta: "+0.6pp", tone: "positive"}])
\`\`\``,
  },
  {
    id: "trend-card",
    title: "TrendCard — 指标 + 交互折线/面积/柱图",
    category: "Editorial Primitives",
    note: "纯 SVG 响应式图表，流式吐出 2 个点即可起画，鼠标悬停显示精准数值，支持 line / area / bar。",
    markdown: `\`\`\`viz
root = TrendCard("模型推理成本下降趋势（每百万 Token）", rows, "quarter", ["成本"], [{label: "2023 Q4", value: "$10.00"}, {label: "2026 Q2", value: "$0.28", tone: "positive"}], "$", "area", "Open Benchmarks")
rows = [{quarter: "23Q4", "成本": 10.0}, {quarter: "24Q2", "成本": 5.0}, {quarter: "24Q4", "成本": 2.1}, {quarter: "25Q2", "成本": 0.95}, {quarter: "25Q4", "成本": 0.48}, {quarter: "26Q2", "成本": 0.28}]
\`\`\``,
  },
  {
    id: "causal-flow",
    title: "CausalFlow — 因果传导链",
    category: "Editorial Primitives",
    note: "首节点自动高亮为表面底色，后续节点采用轻描边并由前端自动居中排布箭头，无需模型手写 SVG 坐标。",
    markdown: `\`\`\`viz
root = CausalFlow(["上下文窗口盲目塞入 8,000+ Token 协议", "通用模型首字延迟拉长且语法跑偏", "前端出现半截报错或白屏闪烁", "阅读体验反而劣于纯 Markdown"], "为何需要精简混合协议", false)
\`\`\``,
  },
  {
    id: "timeline-card",
    title: "TimelineCard — 竖向时间轴",
    category: "Editorial Primitives",
    note: "经典编辑级竖轨时间轴，清晰区分年份、事件标题与次级解释文字。",
    markdown: `\`\`\`viz
root = TimelineCard([{date: "Phase 1", title: "协议与解析层", description: "实现混合 Markdown + viz 围栏流式分块与容错降级。", highlight: true}, {date: "Phase 2", title: "编辑级信息图原语", description: "基于 OpenUI library.extend 锁定 9 类高审美卡片。"}, {date: "Phase 3", title: "后端 Agent Skills", description: "教会 DeepSeek / pi 等通用模型克制地触发可视化。"}], "Vizdown 演进路径")
\`\`\``,
  },
  {
    id: "breakdown-card",
    title: "BreakdownCard — 比例拆解卡",
    category: "Editorial Primitives",
    note: "克制的杂志级色板（Slate / Sage / Amber / Violet），自动计算各分段占比并对齐图例。",
    markdown: `\`\`\`viz
root = BreakdownCard("典型 AI 输出流 Token 构成对比", "1,850 tokens", [{label: "高质量正文叙述", value: 1250, displayValue: "1,250 tok", color: "slate"}, {label: "结构化 Viz 信息图块", value: 420, displayValue: "420 tok", color: "sage"}, {label: "来源引用与表格", value: 180, displayValue: "180 tok", color: "amber"}], "混合模式下可视化仅占约 23% Token，避免整篇写 DSL 的冗余开销。", "Vizdown Spec")
\`\`\``,
  },
  {
    id: "arch-diagram",
    title: "ArchDiagram — 三层流向 + 宫格图标卡",
    category: "Editorial Primitives",
    note: "上层输入网格 → 中枢汇聚条 → 下层 6 宫格语义图标输出，完美复刻高密度架构图。",
    markdown: `\`\`\`viz
root = ArchDiagram([{label: "DeepSeek / Qwen", icon: "cpu"}, {label: "pi / 自定义 Harness", icon: "layers"}, {label: "Claude / GPT", icon: "globe"}, {label: "本地 Ollama", icon: "database"}], "@vizdown/spec 混合流解析 + OpenUI 1.0 运行时", [{label: "Streamdown 正文", icon: "building"}, {label: "9 类信息图原语", icon: "landmark"}, {label: "OpenUI 交互控件", icon: "coins"}, {label: "异常自动降级", icon: "shield"}, {label: "亮/暗双主题", icon: "users"}, {label: "Agent Skills", icon: "education"}])
\`\`\``,
  },
  {
    id: "compare-card",
    title: "CompareCard — 双栏对比卡",
    category: "Editorial Primitives",
    note: "双列语义对照配中间定向箭头，适合时代变迁、方案 A/B 权衡与架构演进对比。",
    markdown: `\`\`\`viz
root = CompareCard("纯 OpenUI Lang 模式", "Vizdown 混合模式", [{left: "整篇回复强迫写 UI DSL", right: "正文原生 Markdown，按需插 viz 块"}, {left: "系统提示词 ~8,000 tokens", right: "精简 Skill 仅 ~1,800 tokens"}, {left: "流程图依赖模型手写 SVG 坐标", right: "前端锁定 9 类编辑级信息图原语"}, {left: "语法出错易整段空白", right: "单块异常自动优雅降级为 Markdown"}])
\`\`\``,
  },
  {
    id: "interactive-calculator",
    title: "OpenUI 交互式复利测算器（无缝混排）",
    category: "OpenUI Interactive Composition",
    note: "因为 Vizdown 直接构建在 @openuidev/intelligent-ui-library 之上，所有 OpenUI 1.0 的 $variable 状态、Slider 和 @functions 都能直接在 Markdown 正文中互动运行！",
    markdown: `在需要探索数字敏感性时，Vizdown 可以无缝调用底座的 OpenUI 交互原语（拖动下方滑块即时重算，无需二次请求模型）：

\`\`\`viz
root = Card([Row([Title("复利测算工具", "md"), Spacer(), Badge($years + " 年期", "info")], 2), Grid([Card([Caption("本金投入"), Title(@Format($principal, "number", 0) + " 万", "xl")], "soft"), Card([Caption("到期总值"), Title(@Format($principal * @Pow(1 + $rate / 100, $years), "number", 1) + " 万", "xl")], "soft")], 2, 160, 3), Slider($principal, 5, 200, 5, "初始本金", "万"), Slider($rate, 1, 15, 0.5, "年化收益率", "%"), Slider($years, 1, 30, 1, "持有年限", "年")], "outline", 3, 4)
$principal = 20
$rate = 6.5
$years = 15
\`\`\``,
  },
];
