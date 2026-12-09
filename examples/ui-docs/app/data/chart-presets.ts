import type { InteractiveChartSpec } from '@/extensions/charts/schema';

export type ChartCategory = 'native' | 'statistical' | 'business' | 'multidimensional' | 'scientific' | 'interactive';

export interface ChartPreset {
  index: string;
  id: string;
  category: ChartCategory;
  nameZh: string;
  nameEn: string;
  noteZh: string;
  noteEn: string;
  /** English spec (default program). */
  spec: InteractiveChartSpec;
  /** Chinese spec: reproduces the ChatGPT reference page. */
  specZh: InteractiveChartSpec;
}

// Deterministic sample generator so presets are stable across builds.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Normal samples clipped to [lo, hi]. */
function normal(seed: number, n: number, mean: number, sd: number, lo: number, hi: number): number[] {
  const r = rng(seed);
  const out: number[] = [];
  while (out.length < n) {
    const u = Math.max(1e-9, r());
    const v = r();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const x = Math.round(mean + z * sd);
    if (x >= lo && x <= hi) out.push(x);
  }
  return out;
}

const ZH_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const months = (zh: boolean, from: number, to: number) => (zh ? ZH_MONTHS : EN_MONTHS).slice(from - 1, to);
const AGENTS = ['Research', 'Coding', 'Browser', 'Analysis', 'Writing'];
const MODELS4 = ['Model A', 'Model B', 'Model C', 'Model D'];
const JUL_DEC = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** GitHub-style activity grid, Jul 6 – Dec 31 2026 (26 weeks). */
function calendarDays(): Array<[string, number]> {
  const start = Date.UTC(2026, 6, 6);
  const out: Array<[string, number]> = [];
  for (let i = 0; i < 179; i++) {
    const col = Math.floor(i / 7);
    const row = i % 7;
    const level = (row + col * (row % 2 === 1 ? 4 : 1)) % 6;
    out.push([new Date(start + i * 86400000).toISOString().slice(0, 10), level]);
  }
  return out;
}

interface Def {
  index: string;
  id: string;
  category: ChartCategory;
  nameZh: string;
  nameEn: string;
  noteZh: string;
  noteEn: string;
  build: (zh: boolean) => InteractiveChartSpec;
}

const DEFS: Def[] = [
  // ---------------------------------------------------------------- 01–11 native
  {
    index: '01',
    id: 'chart-01-bar',
    category: 'native',
    nameZh: '基础柱状图',
    nameEn: 'Bar Chart',
    noteZh: '适合比较不同类别之间的数值大小。',
    noteEn: 'Best for comparing values across categories.',
    build: (zh) => ({
      chartType: 'bar',
      data: {
        categories: AGENTS,
        series: [{ name: zh ? '任务量' : 'Tasks', values: [1280, 2160, 1640, 1920, 960] }],
      },
      options: {
        title: zh ? '不同 AI Agent 的日均任务处理量' : 'Average daily tasks handled by each AI agent',
        unit: zh ? '次' : undefined,
        yMin: 0,
        yMax: 2400,
        yStep: 600,
      },
    }),
  },
  {
    index: '02',
    id: 'chart-02-horizontal-bar',
    category: 'native',
    nameZh: '横向条形图',
    nameEn: 'Horizontal Bar Chart',
    noteZh: '适合排行榜、名称较长的数据类别及性能对比。',
    noteEn: 'Best for rankings, long category names and performance comparisons.',
    build: (zh) => ({
      chartType: 'horizontalBar',
      data: {
        categories: ['Model A', 'Model B', 'Model C', 'Model D', 'Model E'],
        series: [{ name: zh ? '综合评分' : 'Overall score', values: [96, 92, 87, 81, 75] }],
      },
      options: {
        title: zh ? 'AI 模型综合能力评分（模拟）' : 'Overall AI model capability scores (simulated)',
        unit: zh ? '分' : 'pts',
        yMin: 0,
        yMax: 120,
        yStep: 30,
      },
    }),
  },
  {
    index: '03',
    id: 'chart-03-grouped-bar',
    category: 'native',
    nameZh: '分组柱状图',
    nameEn: 'Grouped Bar Chart',
    noteZh: '适合 A/B 测试、同期对比、不同版本性能测试。',
    noteEn: 'Best for A/B tests, period-over-period comparisons and version benchmarks.',
    build: (zh) => ({
      chartType: 'groupedBar',
      data: {
        categories: AGENTS,
        series: [
          { name: zh ? '优化前' : 'Before', values: [720, 1320, 980, 1240, 680] },
          { name: zh ? '优化后' : 'After', values: [1280, 2160, 1640, 1920, 960] },
        ],
      },
      options: {
        title: zh ? '不同 Agent 的任务处理效率对比' : 'Task throughput by agent, before and after optimization',
        unit: zh ? '次' : undefined,
        yMin: 0,
        yMax: 2400,
        yStep: 600,
      },
    }),
  },
  {
    index: '04',
    id: 'chart-04-diverging-bar',
    category: 'native',
    nameZh: '正负柱状图',
    nameEn: 'Diverging Bar Chart',
    noteZh: '适合展示增长与下降、预算偏差、收益与亏损。',
    noteEn: 'Best for growth vs. decline, budget variance, and gains vs. losses.',
    build: (zh) => ({
      chartType: 'divergingBar',
      data: {
        categories: ['RAG', 'LLM', 'Tools', 'Memory', 'Network'],
        series: [{ name: zh ? '性能变化' : 'Performance change', values: [28, 16, -12, 22, -8] }],
      },
      options: { title: zh ? '各模块性能变化幅度' : 'Performance change by module', unit: '%' },
    }),
  },
  {
    index: '05',
    id: 'chart-05-line',
    category: 'native',
    nameZh: '单序列折线图',
    nameEn: 'Line Chart',
    noteZh: '适合时间序列、增长趋势及历史数据。',
    noteEn: 'Best for time series, growth trends and historical data.',
    build: (zh) => ({
      chartType: 'line',
      data: {
        categories: months(zh, 1, 12),
        series: [
          {
            name: zh ? '请求量' : 'Requests',
            values: [8200, 12000, 11000, 24000, 28000, 27000, 35000, 43000, 40000, 58000, 69000, 86000],
          },
        ],
      },
      options: {
        title: zh ? 'AI Agent 请求量增长趋势' : 'AI agent request growth',
        kpiLabel: zh ? '本月请求量' : 'Requests this month',
        kpi: '86,420',
        kpiDelta: zh ? '↑ 24.8% 环比增长' : '↑ 24.8% month over month',
        yMin: 0,
        yMax: 100000,
        yStep: 25000,
      },
    }),
  },
  {
    index: '06',
    id: 'chart-06-multi-line',
    category: 'native',
    nameZh: '多序列折线图',
    nameEn: 'Multi-series Line Chart',
    noteZh: '适合模型性能比较、服务器监控和多指标趋势分析。',
    noteEn: 'Best for model comparisons, server monitoring and multi-metric trends.',
    build: (zh) => ({
      chartType: 'multiLine',
      data: {
        categories: months(zh, 7, 12),
        series: [
          { name: 'Model A', values: [420, 380, 290, 340, 240, 180] },
          { name: 'Model B', values: [580, 520, 490, 410, 360, 280] },
          { name: 'Model C', values: [740, 660, 590, 520, 430, 350] },
        ],
      },
      options: { title: zh ? '三种模型的响应延迟变化' : 'Response latency of three models', unit: 'ms', yMin: 0, yMax: 800, yStep: 200 },
    }),
  },
  {
    index: '07',
    id: 'chart-07-numeric-line',
    category: 'native',
    nameZh: '数值坐标折线图',
    nameEn: 'Numeric Line Chart',
    noteZh: '与普通类别轴不同，横坐标采用数值比例，适合函数关系、压力测试、科学实验。',
    noteEn: 'Unlike a category axis, the x-axis is numeric — good for functions, load tests and experiments.',
    build: (zh) => ({
      chartType: 'numericLine',
      data: {
        series: [
          {
            name: zh ? '响应延迟' : 'Latency',
            points: [
              [1, 80],
              [5, 92],
              [10, 115],
              [20, 180],
              [40, 320],
              [60, 510],
              [100, 980],
            ],
          },
        ],
      },
      options: {
        title: zh ? '并发请求数与响应延迟的关系' : 'Concurrent requests vs. response latency',
        unit: 'ms',
        xLabel: zh ? '并发请求数' : 'Concurrent requests',
        yMin: 0,
        yMax: 1200,
        yStep: 300,
      },
    }),
  },
  {
    index: '08',
    id: 'chart-08-range-line',
    category: 'native',
    nameZh: '区间带折线图',
    nameEn: 'Line Chart with Range Band',
    noteZh: '适合置信区间、正常值范围、性能阈值和服务质量监控。阴影区间是否显示取决于客户端支持情况。',
    noteEn: 'Best for confidence intervals, normal ranges, thresholds and SLA monitoring.',
    build: (zh) => ({
      chartType: 'rangeLine',
      data: {
        categories: months(zh, 7, 12),
        series: [
          {
            name: zh ? '平均响应时间' : 'Avg response time',
            values: [172, 145, 158, 116, 98, 86],
            lower: [80, 80, 80, 80, 80, 80],
            upper: [160, 160, 160, 160, 160, 160],
          },
        ],
      },
      options: { title: zh ? '响应时间与目标波动范围' : 'Response time vs. target range', unit: 'ms', yMin: 60, yMax: 180, yStep: 30 },
    }),
  },
  {
    index: '09',
    id: 'chart-09-pie',
    category: 'native',
    nameZh: '饼图',
    nameEn: 'Pie Chart',
    noteZh: '适合表达整体与部分的关系。',
    noteEn: 'Best for part-to-whole relationships.',
    build: (zh) => ({
      chartType: 'pie',
      data: {
        items: [
          { name: 'Web Search', value: 35 },
          { name: 'Code Execution', value: 25 },
          { name: 'Browser', value: 18 },
          { name: 'Knowledge Retrieval', value: 15 },
          { name: 'Other', value: 7 },
        ],
      },
      options: { title: zh ? 'Agent 工具调用比例' : 'Share of agent tool calls' },
    }),
  },
  {
    index: '10',
    id: 'chart-10-scatter',
    category: 'native',
    nameZh: '散点图',
    nameEn: 'Scatter Plot',
    noteZh: '适合相关性分析、异常值识别、实验数据分析。',
    noteEn: 'Best for correlation, outlier detection and experimental data.',
    build: (zh) => ({
      chartType: 'scatter',
      data: {
        series: [
          {
            name: zh ? '响应延迟' : 'Latency',
            points: [
              [100, 80],
              [250, 130],
              [380, 170],
              [450, 120],
              [600, 280],
              [720, 220],
              [860, 330],
              [1000, 290],
              [1250, 450],
              [1500, 510],
              [1750, 470],
              [2000, 610],
              [2250, 590],
              [2400, 710],
              [2750, 780],
              [3000, 860],
            ],
          },
        ],
      },
      options: {
        title: zh ? 'Token 消耗与响应延迟' : 'Token usage vs. response latency',
        unit: 'ms',
        xLabel: 'Tokens',
        yMin: 0,
        yMax: 1000,
        yStep: 250,
      },
    }),
  },
  {
    index: '11',
    id: 'chart-11-multi-scatter',
    category: 'native',
    nameZh: '多序列散点图',
    nameEn: 'Multi-series Scatter Plot',
    noteZh: '适合不同实验组、模型推理性能和数据聚类分析。',
    noteEn: 'Best for experiment groups, inference benchmarks and clustering.',
    build: (zh) => {
      const xs = [200, 400, 600, 800, 1000, 1200, 1500, 1800, 2000, 2500];
      const a = [120, 180, 160, 290, 270, 390, 420, 510, 560, 640];
      const b = [160, 250, 310, 370, 480, 510, 660, 690, 780, 940];
      return {
        chartType: 'multiScatter',
        data: {
          series: [
            { name: 'Model A', points: xs.map((x, i) => [x, a[i]]) },
            { name: 'Model B', points: xs.map((x, i) => [x, b[i]]) },
          ],
        },
        options: {
          title: zh ? '两种模型的延迟与 Token 消耗对比' : 'Latency vs. tokens for two models',
          unit: 'ms',
          xLabel: 'Tokens',
          yMin: 0,
          yMax: 1200,
          yStep: 300,
        },
      };
    },
  },

  // ---------------------------------------------------------------- 12–19 statistical
  {
    index: '12',
    id: 'chart-12-area',
    category: 'statistical',
    nameZh: '面积图',
    nameEn: 'Area Chart',
    noteZh: '面积图强调数据规模与变化趋势，适合用户增长、累计请求量、资源占用等场景。',
    noteEn: 'Area charts stress magnitude and trend — good for user growth, cumulative requests and resource usage.',
    build: (zh) => ({
      chartType: 'area',
      data: {
        categories: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        series: [{ name: 'Total Users', values: [10700, 18500, 36000, 30100, 65100, 78800, 103100, 128640] }],
      },
      options: {
        title: zh ? '平台累计用户增长趋势' : 'Cumulative platform user growth',
        kpiLabel: 'Total Users',
        kpi: '128,640',
        kpiDelta: '↑ 32.4% vs last month',
        yMin: 0,
        yMax: 140000,
        yStep: 35000,
      },
    }),
  },
  {
    index: '13',
    id: 'chart-13-histogram',
    category: 'statistical',
    nameZh: '直方图',
    nameEn: 'Histogram',
    noteZh: '直方图与柱状图的区别在于，它统计连续数值落在不同区间内的频次。',
    noteEn: 'Unlike a bar chart, a histogram counts how often continuous values fall into each interval.',
    build: (zh) => ({
      chartType: 'histogram',
      data: {
        bins: [4, 17, 43, 76, 58, 33, 16, 9, 4, 2].map((count, i) => ({ from: i * 50, to: (i + 1) * 50, count })),
      },
      options: { title: zh ? 'API 请求响应时间分布' : 'API response time distribution', unit: 'ms', xLabel: 'Response latency (ms)' },
    }),
  },
  {
    index: '14',
    id: 'chart-14-boxplot',
    category: 'statistical',
    nameZh: '箱线图',
    nameEn: 'Box Plot',
    noteZh: '箱线图可以同时表达中位数、上下四分位数、须线范围和异常值。适合性能测试及科研统计。',
    noteEn: 'A box plot shows the median, quartiles, whisker range and outliers at once — good for benchmarks and research.',
    build: (zh) => ({
      chartType: 'boxplot',
      data: {
        groups: [
          { name: 'Model A', stats: [65, 120, 165, 210, 310], outliers: [420] },
          { name: 'Model B', stats: [100, 170, 230, 275, 375], outliers: [480] },
          { name: 'Model C', stats: [35, 70, 100, 145, 215], outliers: [285] },
        ],
      },
      options: { title: zh ? '不同模型的响应延迟分布' : 'Response latency distribution by model', unit: 'ms', xLabel: 'Response latency distribution (ms)' },
    }),
  },
  {
    index: '15',
    id: 'chart-15-heatmap',
    category: 'statistical',
    nameZh: '热力图',
    nameEn: 'Heatmap',
    noteZh: '热力图通过颜色深浅表达数值大小，适合活跃时间分析、相关性矩阵、注意力权重可视化。',
    noteEn: 'Color intensity encodes value — good for activity windows, correlation matrices and attention weights.',
    build: (zh) => ({
      chartType: 'heatmap',
      data: {
        xLabels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
        yLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        matrix: [
          [1, 1, 2, 4, 5, 6, 5, 3],
          [1, 2, 3, 5, 6, 5, 4, 2],
          [1, 1, 3, 6, 6, 5, 4, 2],
          [1, 2, 4, 5, 6, 6, 5, 3],
          [1, 2, 4, 6, 5, 4, 3, 2],
          [1, 1, 2, 3, 4, 3, 2, 1],
          [1, 1, 2, 2, 3, 4, 2, 1],
        ],
      },
      options: { title: zh ? '一周内 Agent 请求活跃程度' : 'Agent request activity across the week', kpiLabel: zh ? '活跃等级' : 'Activity level' },
    }),
  },
  {
    index: '16',
    id: 'chart-16-radar',
    category: 'statistical',
    nameZh: '雷达图',
    nameEn: 'Radar Chart',
    noteZh: '适合模型综合评分、个人技能画像及产品能力评估。',
    noteEn: 'Best for overall model scoring, skill profiles and product capability reviews.',
    build: (zh) => ({
      chartType: 'radar',
      data: {
        indicators: ['Reasoning', 'Coding', 'Speed', 'Memory', 'Tool Use', 'Vision'].map((name) => ({ name, max: 100 })),
        series: [
          { name: 'Agent A', values: [95, 90, 75, 85, 92, 80] },
          { name: 'Agent B', values: [76, 95, 92, 68, 78, 90] },
        ],
      },
      options: { title: zh ? 'AI Agent 多维能力比较' : 'Multi-dimensional AI agent comparison' },
    }),
  },
  {
    index: '17',
    id: 'chart-17-treemap',
    category: 'statistical',
    nameZh: '矩形树图',
    nameEn: 'Treemap',
    noteZh: '矩形面积代表各项目的相对规模。适合磁盘占用、文件分析、Token 成本构成。这里百分比经过取整，矩形面积为近似比例示意。',
    noteEn: 'Area encodes relative size — good for disk usage, file analysis and token cost breakdowns. Percentages are rounded.',
    build: (zh) => ({
      chartType: 'treemap',
      data: {
        items: [
          { name: 'Model inference', value: 30 },
          { name: 'Context processing', value: 19 },
          { name: 'External tools', value: 19 },
          { name: 'Database', value: 18 },
          { name: 'Cache', value: 8 },
          { name: 'Other', value: 4 },
        ],
      },
      options: { title: zh ? 'AI 应用资源消耗构成' : 'AI application resource consumption' },
    }),
  },
  {
    index: '18',
    id: 'chart-18-bubble',
    category: 'statistical',
    nameZh: '气泡图',
    nameEn: 'Bubble Chart',
    noteZh: '横轴表示速度，纵轴表示质量，气泡面积表示相对成本。相比散点图，它可以表达额外的数据维度。',
    noteEn: 'X is speed, Y is quality and bubble area is relative cost — one more dimension than a scatter plot.',
    build: (zh) => ({
      chartType: 'bubble',
      data: {
        series: [
          { name: 'A', points: [[14, 62, 20]] },
          { name: 'B', points: [[35, 74, 58]] },
          { name: 'C', points: [[63, 83, 100]] },
          { name: 'D', points: [[82, 53, 30]] },
          { name: 'E', points: [[95, 29, 12]] },
        ],
      },
      options: { title: zh ? '模型速度、综合质量与成本的三维比较' : 'Model speed, quality and cost in three dimensions', xLabel: 'Speed score', yLabel: 'Quality score' },
    }),
  },
  {
    index: '19',
    id: 'chart-19-waterfall',
    category: 'statistical',
    nameZh: '瀑布图',
    nameEn: 'Waterfall Chart',
    noteZh: '瀑布图用于解释一个初始数值经过多次增加或减少后如何形成最终结果。常见于财务、成本核算和指标归因。',
    noteEn: 'Explains how a starting value becomes the final result through increases and decreases — common in finance and attribution.',
    build: (zh) => ({
      chartType: 'waterfall',
      data: {
        items: [
          { name: 'Revenue', value: 10000 },
          { name: 'Model', value: -3000 },
          { name: 'Server', value: -1500 },
          { name: 'Tools', value: -1000 },
          { name: 'Other', value: -800 },
          { name: 'Profit', value: 3700 },
        ],
      },
      options: { title: zh ? 'AI 平台收入与成本分析' : 'AI platform revenue and cost breakdown', unit: '$', yMin: 0, yMax: 12000, yStep: 3000 },
    }),
  },

  // ---------------------------------------------------------------- 20–28 business
  {
    index: '20',
    id: 'chart-20-donut',
    category: 'business',
    nameZh: '环形图',
    nameEn: 'Donut Chart',
    noteZh: '环形图比普通饼图更适合 Dashboard，因为中心区域可以放置总数或核心指标。',
    noteEn: 'Donuts suit dashboards better than pies: the center can hold the total or a key metric.',
    build: (zh) => ({
      chartType: 'donut',
      data: {
        items: [
          { name: zh ? '已完成' : 'Completed', value: 76 },
          { name: zh ? '执行中' : 'Running', value: 14 },
          { name: zh ? '等待中' : 'Queued', value: 7 },
          { name: zh ? '失败' : 'Failed', value: 3 },
        ],
      },
      options: { title: zh ? 'Agent 任务执行状态' : 'Agent task status', kpi: '12,840', kpiLabel: 'Total tasks', unit: '%' },
    }),
  },
  {
    index: '21',
    id: 'chart-21-stacked-bar',
    category: 'business',
    nameZh: '堆叠柱状图',
    nameEn: 'Stacked Bar Chart',
    noteZh: '能够同时表达总量与内部构成。',
    noteEn: 'Shows the total and its composition at the same time.',
    build: (zh) => ({
      chartType: 'stackedBar',
      data: {
        categories: JUL_DEC,
        series: [
          { name: 'Research', values: [10000, 14000, 19000, 23000, 28000, 31000] },
          { name: 'Coding', values: [7000, 12000, 15000, 18000, 24000, 27000] },
          { name: 'Writing', values: [5000, 8000, 12000, 16000, 19000, 22000] },
        ],
      },
      options: { title: zh ? '每月不同 Agent 的任务处理量' : 'Monthly tasks by agent type' },
    }),
  },
  {
    index: '22',
    id: 'chart-22-stacked-percent-bar',
    category: 'business',
    nameZh: '百分比堆叠图',
    nameEn: '100% Stacked Bar',
    noteZh: '每条柱子的总长度统一为 100%，更适合比例结构比较。',
    noteEn: 'Every bar sums to 100%, which makes proportions easy to compare.',
    build: (zh) => ({
      chartType: 'stackedPercentBar',
      data: {
        categories: MODELS4,
        series: [
          { name: 'Input', values: [55, 42, 65, 36] },
          { name: 'Output', values: [30, 38, 25, 29] },
          { name: 'Cache', values: [15, 20, 10, 35] },
        ],
      },
      options: { title: zh ? '各模型的输入、输出与缓存 Token 构成' : 'Input, output and cache token mix by model' },
    }),
  },
  {
    index: '23',
    id: 'chart-23-stacked-area',
    category: 'business',
    nameZh: '堆叠面积图',
    nameEn: 'Stacked Area Chart',
    noteZh: '适合观察多个数据系列的累计趋势。',
    noteEn: 'Best for watching the cumulative trend of several series.',
    build: (zh) => ({
      chartType: 'stackedArea',
      data: {
        categories: JUL_DEC,
        series: [
          { name: 'Research', values: [10000, 15000, 21000, 25000, 32000, 40000] },
          { name: 'Coding', values: [8000, 10500, 12000, 17000, 19500, 20500] },
          { name: 'Writing', values: [5000, 9000, 11500, 13000, 15000, 19500] },
        ],
      },
      options: { title: zh ? '不同任务类型的规模增长' : 'Growth by task type' },
    }),
  },
  {
    index: '24',
    id: 'chart-24-combo',
    category: 'business',
    nameZh: '柱线组合图',
    nameEn: 'Combo Chart',
    noteZh: '双坐标轴可以同时表达两个不同单位的指标，但需要避免通过调整坐标比例制造虚假相关性。',
    noteEn: 'Dual axes show two units at once — but avoid implying correlation by tweaking the scales.',
    build: (zh) => ({
      chartType: 'combo',
      data: {
        categories: JUL_DEC,
        series: [
          { name: zh ? '请求量' : 'Requests', type: 'bar', values: [20000, 32000, 45000, 58000, 70000, 86000] },
          { name: zh ? '成功率' : 'Success rate', type: 'line', axis: 'right', unit: '%', values: [80, 85, 90, 92, 96, 98.6] },
        ],
      },
      options: { title: zh ? '请求总量与成功率' : 'Total requests and success rate' },
    }),
  },
  {
    index: '25',
    id: 'chart-25-gauge',
    category: 'business',
    nameZh: '仪表盘',
    nameEn: 'Gauge Chart',
    noteZh: '适合服务器监控、实时资源占用、健康度评估。',
    noteEn: 'Best for server monitoring, live resource usage and health scores.',
    build: () => ({
      chartType: 'gauge',
      data: {
        metrics: [
          { label: 'CPU Usage', value: 68, unit: '%' },
          { label: 'Memory Usage', value: 84, unit: '%' },
        ],
        max: 100,
      },
    }),
  },
  {
    index: '26',
    id: 'chart-26-sparkline',
    category: 'business',
    nameZh: '迷你趋势图',
    nameEn: 'Sparkline',
    noteZh: '这是现代 SaaS 管理后台最常见的图表样式之一：将关键指标、同比变化与微型趋势线组合在一个紧凑区域内。',
    noteEn: 'A staple of SaaS dashboards: a key metric, its change and a tiny trend line in one compact tile.',
    build: () => ({
      chartType: 'sparkline',
      data: {
        metrics: [
          { label: 'Total Requests', value: '86,420', delta: '+24.8%', trend: [11, 18, 15, 29, 23, 37, 45, 41, 56] },
          { label: 'API Latency', value: '86ms', delta: '−18.4%', trend: [55, 45, 52, 34, 41, 25, 29, 16, 11] },
          { label: 'Active Agents', value: '128', delta: '+12.5%', trend: [10, 13, 27, 23, 35, 32, 45, 50, 58] },
          { label: 'Error Rate', value: '0.12%', delta: '−32.0%', trend: [48, 55, 39, 44, 27, 33, 18, 25, 10] },
        ],
      },
    }),
  },
  {
    index: '27',
    id: 'chart-27-bullet',
    category: 'business',
    nameZh: '子弹图',
    nameEn: 'Bullet Chart',
    noteZh: '子弹图用于比较实际指标与目标指标，相比仪表盘更节省空间。',
    noteEn: 'Compares actuals against targets, using far less space than a gauge.',
    build: (zh) => ({
      chartType: 'bullet',
      data: {
        items: [
          { name: zh ? '任务完成率' : 'Task completion', value: 96, target: 98, ranges: [70, 90] },
          { name: zh ? '缓存命中率' : 'Cache hit rate', value: 82, target: 90, ranges: [70, 90] },
          { name: zh ? '工具成功率' : 'Tool success rate', value: 99, target: 95, ranges: [70, 90] },
        ],
      },
      options: { title: zh ? '服务质量目标完成情况' : 'Service quality vs. targets', unit: '%' },
    }),
  },
  {
    index: '28',
    id: 'chart-28-candlestick',
    category: 'business',
    nameZh: 'K 线图',
    nameEn: 'Candlestick Chart',
    noteZh: 'K 线图同时表示开盘价、收盘价、最高价及最低价，常用于金融行情与价格分析。这里使用绿涨红跌的配色。',
    noteEn: 'Shows open, close, high and low together — standard for market data. Green is up, red is down.',
    build: (zh) => ({
      chartType: 'candlestick',
      data: {
        categories: Array.from({ length: 12 }, (_, i) => `Dec ${i + 1}`),
        ohlc: [
          [108, 113, 103, 116],
          [113, 118, 110, 121],
          [118, 112, 109, 122],
          [112, 120, 109, 123],
          [120, 124, 117, 126],
          [124, 127, 121, 130],
          [127, 119, 115, 129],
          [119, 124, 115, 126],
          [124, 129, 121, 132],
          [129, 133, 126, 135],
          [133, 127, 123, 136],
          [127, 136, 125, 138],
        ],
      },
      options: { title: zh ? '模拟资产价格走势' : 'Simulated asset price' },
    }),
  },

  // ---------------------------------------------------------------- 29–34 multidimensional
  {
    index: '29',
    id: 'chart-29-funnel',
    category: 'multidimensional',
    nameZh: '漏斗图',
    nameEn: 'Funnel Chart',
    noteZh: '用于分析任务执行、用户注册、购买流程等多阶段转化过程。',
    noteEn: 'For multi-stage conversion such as task execution, sign-ups or checkout flows.',
    build: (zh) => ({
      chartType: 'funnel',
      data: {
        items: [
          { name: 'Received', value: 10000 },
          { name: 'Validated', value: 8800 },
          { name: 'Planned', value: 7600 },
          { name: 'Executed', value: 6500 },
          { name: 'Completed', value: 6000 },
        ],
      },
      options: { title: zh ? 'Agent 任务完成转化漏斗' : 'Agent task completion funnel' },
    }),
  },
  {
    index: '30',
    id: 'chart-30-sankey',
    category: 'multidimensional',
    nameZh: '桑基图',
    nameEn: 'Sankey Chart',
    noteZh: '线带宽度表达流量规模，特别适合你的 Agent 工具调度、网络流量及 Token 消耗分析。',
    noteEn: 'Band width encodes volume — ideal for agent tool routing, network traffic and token flows.',
    build: (zh) => ({
      chartType: 'sankey',
      data: {
        nodes: ['Requests', 'Search', 'Coding', 'RAG', 'Other'],
        links: [
          { source: 'Requests', target: 'Search', value: 40 },
          { source: 'Requests', target: 'Coding', value: 30 },
          { source: 'Requests', target: 'RAG', value: 20 },
          { source: 'Requests', target: 'Other', value: 10 },
        ],
      },
      options: { title: zh ? 'Agent 请求流向不同处理模块' : 'Where agent requests are routed' },
    }),
  },
  {
    index: '31',
    id: 'chart-31-sunburst',
    category: 'multidimensional',
    nameZh: '旭日图',
    nameEn: 'Sunburst Chart',
    noteZh: '旭日图可以理解为具有多层级结构的环形图，适合展示文件目录、组织构成、分层成本。',
    noteEn: 'A multi-level donut — good for directory trees, org structures and layered costs.',
    build: (zh) => ({
      chartType: 'sunburst',
      data: {
        items: [
          { name: 'Model', children: [{ name: 'Inference', value: 25 }, { name: 'Fine-tuning', value: 20 }] },
          { name: 'Tools', children: [{ name: 'Search', value: 18 }, { name: 'Code', value: 12 }] },
          { name: 'Storage', children: [{ name: 'Vector DB', value: 15 }, { name: 'Cache', value: 10 }] },
        ],
      },
      options: {
        title: zh ? 'AI Agent 系统分层资源构成' : 'Layered resource mix of an AI agent system',
        kpi: 'Agent',
        kpiLabel: 'Resources',
        footnote: zh ? '外环进一步表示各大类的子项比例。' : 'The outer ring breaks each category into its parts.',
      },
    }),
  },
  {
    index: '32',
    id: 'chart-32-calendar',
    category: 'multidimensional',
    nameZh: '日历热力图',
    nameEn: 'Calendar Heatmap',
    noteZh: 'GitHub Contribution Graph 就属于这种可视化形式，特别适合打卡记录、开发活跃度和历史任务统计。',
    noteEn: 'The GitHub contribution graph is this form — great for streaks, dev activity and task history.',
    build: (zh) => ({
      chartType: 'calendar',
      data: { days: calendarDays() },
      options: {
        title: zh ? 'Agent 每日使用活跃度' : 'Daily agent activity',
        kpi: '1,284',
        kpiLabel: zh ? '过去 6 个月任务记录（示意）' : 'Tasks over the past 6 months (illustrative)',
      },
    }),
  },
  {
    index: '33',
    id: 'chart-33-parallel',
    category: 'multidimensional',
    nameZh: '平行坐标图',
    nameEn: 'Parallel Coordinates',
    noteZh: '适合高维数据分析、参数优化和多个 AI 模型的综合比较。',
    noteEn: 'Best for high-dimensional data, parameter tuning and comparing many AI models.',
    build: (zh) => ({
      chartType: 'parallel',
      data: {
        indicators: ['Quality', 'Speed', 'Cost efficiency', 'Tools', 'Memory'].map((name) => ({ name, max: 100 })),
        rows: [
          { name: 'Model A', values: [95, 68, 45, 92, 85] },
          { name: 'Model B', values: [85, 88, 65, 78, 72] },
          { name: 'Model C', values: [72, 96, 94, 62, 65] },
          { name: 'Model D', values: [90, 75, 60, 87, 98] },
        ],
      },
      options: { title: zh ? '多模型性能指标对比（统一归一化为 0–100 分）' : 'Model metrics compared (normalized to 0–100)' },
    }),
  },
  {
    index: '34',
    id: 'chart-34-polar-rose',
    category: 'multidimensional',
    nameZh: '极坐标玫瑰图',
    nameEn: 'Polar Rose Chart',
    noteZh: '适合周期性数据、时间分布、方向分布以及具有环形规律的数据。扇区半径越长，表示对应时段的请求强度越大。',
    noteEn: 'Good for cyclical, time-of-day and directional data. Longer petals mean heavier traffic in that window.',
    build: (zh) => ({
      chartType: 'polarRose',
      data: {
        items: [
          { name: '00:00', value: 25 },
          { name: '03:00', value: 30 },
          { name: '06:00', value: 60 },
          { name: '09:00', value: 90 },
          { name: '12:00', value: 80 },
          { name: '15:00', value: 55 },
          { name: '18:00', value: 38 },
          { name: '21:00', value: 22 },
        ],
      },
      options: { title: zh ? '不同时间段的请求强度' : 'Request intensity by time of day' },
    }),
  },

  // ---------------------------------------------------------------- 35–39 scientific
  {
    index: '35',
    id: 'chart-35-violin',
    category: 'scientific',
    nameZh: '小提琴图',
    nameEn: 'Violin Plot',
    noteZh: '比箱线图更进一步，可以观察数据的概率密度及分布形状。此处为示意轮廓，不是由样本实际估计的概率密度。',
    noteEn: 'Goes beyond a box plot by showing the density and shape of the distribution.',
    build: (zh) => ({
      chartType: 'violin',
      data: {
        groups: [
          { name: 'Model A', samples: normal(35, 220, 190, 55, 50, 340) },
          { name: 'Model B', samples: normal(36, 220, 245, 62, 70, 395) },
          { name: 'Model C', samples: normal(37, 220, 120, 40, 20, 230) },
        ],
      },
      options: { title: zh ? '三个模型的响应延迟概率分布示意' : 'Latency distributions of three models', unit: 'ms', xLabel: 'Latency (ms)', yMin: 0, yMax: 400, yStep: 100 },
    }),
  },
  {
    index: '36',
    id: 'chart-36-density',
    category: 'scientific',
    nameZh: '概率密度曲线',
    nameEn: 'Density Plot',
    noteZh: '适合正态分布分析、机器学习实验、统计学及科研论文插图。此处曲线为分布形状示意。',
    noteEn: 'Good for normal-distribution analysis, ML experiments and paper figures.',
    build: (zh) => ({
      chartType: 'density',
      data: {
        groups: [
          { name: 'Group A', samples: normal(41, 320, 37, 10, 2, 98) },
          { name: 'Group B', samples: normal(42, 320, 63, 11, 2, 98) },
        ],
      },
      options: { title: zh ? '两组实验数据的分布比较' : 'Distribution of two experiment groups' },
    }),
  },
  {
    index: '37',
    id: 'chart-37-error-bar',
    category: 'scientific',
    nameZh: '误差棒图',
    nameEn: 'Error Bar Chart',
    noteZh: '适合科研实验结果，可以展示标准差、标准误或置信区间。实际论文中必须明确误差棒对应的统计量。',
    noteEn: 'For experimental results with SD, SE or confidence intervals — always state which one the bars show.',
    build: (zh) => ({
      chartType: 'errorBar',
      data: {
        categories: MODELS4,
        series: [{ name: zh ? '平均评分' : 'Mean score', values: [86, 78, 92, 71], errors: [7, 9, 4, 11] }],
      },
      options: { title: zh ? '四种模型的平均测试评分与置信区间' : 'Mean test score and confidence interval by model' },
    }),
  },
  {
    index: '38',
    id: 'chart-38-lollipop',
    category: 'scientific',
    nameZh: '棒棒糖图',
    nameEn: 'Lollipop Chart',
    noteZh: '它可以看作更轻量化的条形图，减少大面积颜色填充，适合极简数据报告。',
    noteEn: 'A lighter bar chart with less ink — good for minimalist reports.',
    build: (zh) => ({
      chartType: 'lollipop',
      data: {
        items: [
          { name: 'Web Search', value: 98 },
          { name: 'Code Runtime', value: 94 },
          { name: 'Browser', value: 85 },
          { name: 'Vector Search', value: 96 },
          { name: 'File Parser', value: 91 },
        ],
      },
      options: { title: zh ? '不同工具的调用成功率' : 'Tool call success rate', unit: '%' },
    }),
  },
  {
    index: '39',
    id: 'chart-39-slope',
    category: 'scientific',
    nameZh: '坡度图',
    nameEn: 'Slope Chart',
    noteZh: '适合优化前后、实验前后以及不同时间点的排名变化分析。',
    noteEn: 'Best for rank changes before/after an optimization or between two points in time.',
    build: (zh) => ({
      chartType: 'slope',
      data: {
        periods: ['Before', 'After'],
        items: [
          { name: 'Model A', start: 1, end: 2 },
          { name: 'Model B', start: 2, end: 4 },
          { name: 'Model C', start: 3, end: 1 },
          { name: 'Model D', start: 4, end: 3 },
        ],
      },
      options: { title: zh ? '模型优化前后的排名变化' : 'Model rankings before and after optimization' },
    }),
  },

  // ---------------------------------------------------------------- 40–41 interactive
  {
    index: '40',
    id: 'chart-40-dashboard',
    category: 'interactive',
    nameZh: '可切换数据系列的 Dashboard',
    nameEn: 'Dashboard with Switchable Series',
    noteZh: '切换数据系列与月份，KPI、曲线定位点和统计摘要同步更新，还可以复制当前数据为 CSV。',
    noteEn: 'Switch the series and month; the KPI, highlighted point and summary update together, and the data copies as CSV.',
    build: (zh) => ({
      chartType: 'dashboard',
      data: {
        categories: months(zh, 6, 12),
        series: [
          { name: zh ? '请求量' : 'Requests', values: [12400, 18200, 25800, 36400, 49200, 69250, 86420] },
          { name: zh ? '响应延迟' : 'Latency', unit: 'ms', values: [420, 350, 290, 310, 210, 128, 86] },
          { name: zh ? '成功率' : 'Success rate', unit: '%', values: [91.2, 93.4, 92.8, 95.6, 96.2, 97.1, 98.6] },
        ],
        metrics: [
          { label: zh ? '请求总量' : 'Total requests', series: zh ? '请求量' : 'Requests' },
          { label: zh ? '平均延迟' : 'Average latency', series: zh ? '响应延迟' : 'Latency' },
          { label: zh ? '任务成功率' : 'Task success rate', series: zh ? '成功率' : 'Success rate' },
        ],
      },
      options: { heading: 'Agent Analytics', subtitle: 'June – December · 2026' },
    }),
  },
  {
    index: '41',
    id: 'chart-41-simulator',
    category: 'interactive',
    nameZh: '动态参数驱动图表',
    nameEn: 'Parameter-driven Simulator',
    noteZh: '拖动滑块后，CPU 仪表盘、内存仪表盘、响应延迟及曲线定位点会同步变化。这是数学模型驱动的本地交互演示，并没有实际运行服务器压力测试。',
    noteEn: 'Drag the slider and the CPU gauge, memory gauge, latency and curve marker update together. It is a local math model, not a real load test.',
    build: (zh) => ({
      chartType: 'simulator',
      data: {
        model: {
          baseLatency: 65,
          perAgentMs: 2,
          contention: 0.45,
          cpuBase: 12,
          cpuPerAgent: 2.4,
          memoryBase: 22,
          memoryPerAgent: 1.8,
          maxConcurrency: 32,
          defaultConcurrency: 8,
          warnLatency: 400,
        },
      },
      options: {
        title: zh ? '模拟 Agent 并发数与系统负载的关系' : 'Simulating agent concurrency vs. system load',
        heading: 'Concurrency Simulator',
        subtitle: zh ? '交互式并发压力模拟' : 'Interactive concurrency stress model',
      },
    }),
  },
];

/** Removes undefined option keys so serialized programs stay clean. */
function clean(spec: InteractiveChartSpec): InteractiveChartSpec {
  if (!spec.options) return spec;
  const options = Object.fromEntries(Object.entries(spec.options).filter(([, v]) => v !== undefined));
  return Object.keys(options).length ? { ...spec, options } : { chartType: spec.chartType, data: spec.data };
}

export const CHART_PRESETS: ChartPreset[] = DEFS.map(({ build, ...meta }) => ({
  ...meta,
  spec: clean(build(false)),
  specZh: clean(build(true)),
}));

export const CHART_CATEGORIES: Array<{ id: ChartCategory; nameZh: string; nameEn: string; range: string }> = [
  { id: 'native', nameZh: '原生交互式图表', nameEn: 'Native Interactive Charts', range: '01–11' },
  { id: 'statistical', nameZh: '扩展统计图表', nameEn: 'Extended Statistical Charts', range: '12–19' },
  { id: 'business', nameZh: '高级商业数据可视化', nameEn: 'Business Data Visualization', range: '20–28' },
  { id: 'multidimensional', nameZh: '复杂关系与多维分析图表', nameEn: 'Relationships & Multi-dimensional Analysis', range: '29–34' },
  { id: 'scientific', nameZh: '科研与专业统计图表', nameEn: 'Scientific & Professional Statistics', range: '35–39' },
  { id: 'interactive', nameZh: '自定义交互式图表', nameEn: 'Custom Interactive Charts', range: '40–41' },
];
