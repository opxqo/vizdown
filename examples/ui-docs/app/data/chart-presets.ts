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
  spec: InteractiveChartSpec;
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

function normal(seed: number, n: number, mean: number, sd: number, digits = 0): number[] {
  const r = rng(seed);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = Math.max(1e-9, r());
    const v = r();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const f = 10 ** digits;
    out.push(Math.round((mean + z * sd) * f) / f);
  }
  return out;
}

function skewed(seed: number, n: number, base: number, scale: number): number[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => Math.round(base + -Math.log(Math.max(1e-9, r())) * scale));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dayLabels(n: number, start = Date.UTC(2026, 9, 1)): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(start + i * 86400000);
    return `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  });
}

function walk(seed: number, n: number, start: number, drift: number, noise: number, digits = 0): number[] {
  const r = rng(seed);
  const f = 10 ** digits;
  let v = start;
  return Array.from({ length: n }, () => {
    v = v + drift + (r() - 0.5) * 2 * noise;
    return Math.round(v * f) / f;
  });
}

function calendarDays(): Array<[string, number]> {
  const r = rng(32);
  const start = Date.UTC(2026, 6, 1);
  return Array.from({ length: 92 }, (_, i) => {
    const d = new Date(start + i * 86400000);
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    const v = Math.round((weekend ? 6 : 22) + r() * (weekend ? 10 : 26) + i * 0.12);
    return [d.toISOString().slice(0, 10), v];
  });
}

function candles(): { categories: string[]; ohlc: number[][] } {
  const r = rng(28);
  const categories = dayLabels(40, Date.UTC(2026, 8, 1));
  let close = 182;
  const ohlc = categories.map(() => {
    const open = Math.round((close + (r() - 0.5) * 3) * 100) / 100;
    close = Math.round((open + (r() - 0.46) * 8) * 100) / 100;
    const high = Math.round((Math.max(open, close) + r() * 3) * 100) / 100;
    const low = Math.round((Math.min(open, close) - r() * 3) * 100) / 100;
    return [open, close, low, high];
  });
  return { categories, ohlc };
}

const DAYS30 = dayLabels(30);
const daily = walk(5, 30, 2600, 18, 240);
const candle = candles();

export const CHART_PRESETS: ChartPreset[] = [
  // ---------------------------------------------------------------- 01–11 native
  {
    index: '01',
    id: 'chart-01-bar',
    category: 'native',
    nameZh: '基础柱状图',
    nameEn: 'Bar Chart',
    noteZh: '各模型月度调用量对比，悬浮查看精确数值。',
    noteEn: 'Monthly API calls per model with hover tooltips.',
    spec: {
      chartType: 'bar',
      data: {
        categories: ['GPT-5', 'Claude', 'Gemini', 'DeepSeek', 'Qwen', 'Llama'],
        series: [{ name: 'Calls (k)', values: [412, 386, 248, 305, 196, 128] }],
      },
      options: { unit: 'k' },
    },
  },
  {
    index: '02',
    id: 'chart-02-horizontal-bar',
    category: 'native',
    nameZh: '横向条形图',
    nameEn: 'Horizontal Bar Chart',
    noteZh: '工具调用排行，长标签横向排列更易读。',
    noteEn: 'Tool-call ranking; long labels read better horizontally.',
    spec: {
      chartType: 'horizontalBar',
      data: {
        categories: ['web_search', 'code_interpreter', 'file_reader', 'vector_retrieval', 'browser_use', 'sql_query', 'image_gen'],
        series: [{ name: 'Invocations', values: [18420, 12650, 9870, 8340, 5120, 3890, 2150] }],
      },
    },
  },
  {
    index: '03',
    id: 'chart-03-grouped-bar',
    category: 'native',
    nameZh: '分组柱状图',
    nameEn: 'Grouped Bar Chart',
    noteZh: '三个 Agent 版本在四项评测上的得分对比。',
    noteEn: 'Three agent releases compared across four benchmarks.',
    spec: {
      chartType: 'groupedBar',
      data: {
        categories: ['Reasoning', 'Coding', 'Tool Use', 'Retrieval'],
        series: [
          { name: 'v1.0', values: [62, 58, 51, 66] },
          { name: 'v1.5', values: [71, 69, 64, 72] },
          { name: 'v2.0', values: [82, 79, 77, 81] },
        ],
      },
      options: { unit: '%' },
    },
  },
  {
    index: '04',
    id: 'chart-04-diverging-bar',
    category: 'native',
    nameZh: '正负柱状图',
    nameEn: 'Diverging Bar Chart',
    noteZh: '每周成本相对预算的结余与超支。',
    noteEn: 'Weekly cost variance against budget: savings vs overruns.',
    spec: {
      chartType: 'divergingBar',
      data: {
        categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'],
        series: [{ name: 'Variance', values: [1200, 800, -450, 1500, -1200, -300, 900, 2100, -800, 600] }],
      },
      options: { unit: '$' },
    },
  },
  {
    index: '05',
    id: 'chart-05-line',
    category: 'native',
    nameZh: '单序列折线图',
    nameEn: 'Line Chart',
    noteZh: '日活跃会话走势，顶部给出最新汇总指标。',
    noteEn: 'Daily active sessions with a headline KPI.',
    spec: {
      chartType: 'line',
      data: { categories: DAYS30, series: [{ name: 'Sessions', values: daily }] },
      options: {
        kpi: daily[daily.length - 1].toLocaleString('en-US'),
        kpiLabel: 'sessions today',
      },
    },
  },
  {
    index: '06',
    id: 'chart-06-multi-line',
    category: 'native',
    nameZh: '多序列折线图',
    nameEn: 'Multi-series Line Chart',
    noteZh: '三个服务区域的 P95 延迟走势，点击图例可开关系列。',
    noteEn: 'P95 latency for three regions; click the legend to toggle.',
    spec: {
      chartType: 'multiLine',
      data: {
        categories: MONTHS,
        series: [
          { name: 'us-east', values: walk(61, 12, 420, -8, 30) },
          { name: 'eu-west', values: walk(62, 12, 480, -10, 35) },
          { name: 'ap-south', values: walk(63, 12, 560, -14, 40) },
        ],
      },
      options: { unit: 'ms' },
    },
  },
  {
    index: '07',
    id: 'chart-07-numeric-line',
    category: 'native',
    nameZh: '数值坐标折线图',
    nameEn: 'Numeric Line Chart',
    noteZh: '横轴为连续数值：上下文长度与首字延迟的关系。',
    noteEn: 'Continuous X axis: context length vs time-to-first-token.',
    spec: {
      chartType: 'numericLine',
      data: {
        series: [
          { name: 'Dense', points: [[1, 180], [4, 260], [8, 390], [16, 650], [32, 1180], [64, 2240], [128, 4380]] },
          { name: 'MoE', points: [[1, 150], [4, 210], [8, 300], [16, 480], [32, 830], [64, 1520], [128, 2890]] },
        ],
      },
      options: { unit: 'ms', xLabel: 'context (k tokens)', yLabel: 'TTFT (ms)' },
    },
  },
  {
    index: '08',
    id: 'chart-08-range-line',
    category: 'native',
    nameZh: '区间带折线图',
    nameEn: 'Line Chart with Range Band',
    noteZh: '预测请求量与 90% 置信区间。',
    noteEn: 'Forecast request volume with a 90% confidence band.',
    spec: {
      chartType: 'rangeLine',
      data: {
        categories: MONTHS,
        series: [
          {
            name: 'Forecast',
            values: [120, 132, 141, 150, 166, 178, 186, 199, 214, 226, 241, 258],
            lower: [114, 124, 131, 138, 151, 160, 165, 175, 186, 194, 205, 217],
            upper: [126, 140, 151, 162, 181, 196, 207, 223, 242, 258, 277, 299],
          },
        ],
      },
      options: { unit: 'M', kpiLabel: '90% CI' },
    },
  },
  {
    index: '09',
    id: 'chart-09-pie',
    category: 'native',
    nameZh: '饼图',
    nameEn: 'Pie Chart',
    noteZh: 'Token 消耗在各环节的占比。',
    noteEn: 'Share of token spend by pipeline stage.',
    spec: {
      chartType: 'pie',
      data: {
        items: [
          { name: 'Generation', value: 46 },
          { name: 'Retrieval', value: 21 },
          { name: 'Planning', value: 14 },
          { name: 'Tool I/O', value: 12 },
          { name: 'Evaluation', value: 7 },
        ],
      },
      options: { unit: '%' },
    },
  },
  {
    index: '10',
    id: 'chart-10-scatter',
    category: 'native',
    nameZh: '散点图',
    nameEn: 'Scatter Plot',
    noteZh: '提示词长度与回答质量评分的分布。',
    noteEn: 'Prompt length vs answer quality score.',
    spec: {
      chartType: 'scatter',
      data: {
        series: [
          {
            name: 'Responses',
            points: normal(10, 48, 900, 380).map((x, i) => [
              Math.max(80, x),
              Math.round(Math.min(98, 52 + Math.max(80, x) * 0.025 + normal(11, 48, 0, 7)[i]) * 10) / 10,
            ]),
          },
        ],
      },
      options: { xLabel: 'prompt tokens', yLabel: 'quality score' },
    },
  },
  {
    index: '11',
    id: 'chart-11-multi-scatter',
    category: 'native',
    nameZh: '多序列散点图',
    nameEn: 'Multi-series Scatter Plot',
    noteZh: '三类模型的成本与准确率分布。',
    noteEn: 'Cost vs accuracy for three model families.',
    spec: {
      chartType: 'multiScatter',
      data: {
        series: [
          { name: 'Small', points: normal(12, 14, 0.4, 0.15, 2).map((x, i) => [Math.max(0.05, x), Math.round(58 + normal(13, 14, 0, 5)[i])]) },
          { name: 'Medium', points: normal(14, 14, 1.6, 0.4, 2).map((x, i) => [x, Math.round(72 + normal(15, 14, 0, 4)[i])]) },
          { name: 'Large', points: normal(16, 14, 4.2, 0.9, 2).map((x, i) => [x, Math.round(84 + normal(17, 14, 0, 3)[i])]) },
        ],
      },
      options: { unit: '%', xLabel: '$ / 1M tokens', yLabel: 'accuracy (%)' },
    },
  },

  // ---------------------------------------------------------------- 12–19 statistical
  {
    index: '12',
    id: 'chart-12-area',
    category: 'statistical',
    nameZh: '面积图',
    nameEn: 'Area Chart',
    noteZh: '累计处理 Token 量，顶部展示总量指标。',
    noteEn: 'Processed tokens over time with a total KPI.',
    spec: {
      chartType: 'area',
      data: { categories: MONTHS, series: [{ name: 'Tokens (B)', values: [3.2, 3.8, 4.1, 4.9, 5.6, 6.1, 7.4, 8.2, 9.1, 10.4, 11.8, 13.5] }] },
      options: { unit: 'B', kpi: '87.9B', kpiLabel: 'tokens this year' },
    },
  },
  {
    index: '13',
    id: 'chart-13-histogram',
    category: 'statistical',
    nameZh: '直方图',
    nameEn: 'Histogram',
    noteZh: '前端自动分箱：一千次请求的响应延迟分布。',
    noteEn: 'Auto-binned distribution of request latency.',
    spec: {
      chartType: 'histogram',
      data: { samples: skewed(13, 220, 60, 90) },
      options: { unit: 'ms', xLabel: 'latency (ms)' },
    },
  },
  {
    index: '14',
    id: 'chart-14-boxplot',
    category: 'statistical',
    nameZh: '箱线图',
    nameEn: 'Box Plot',
    noteZh: '各工具执行耗时的中位数、四分位与离群点。',
    noteEn: 'Median, quartiles and outliers of tool execution time.',
    spec: {
      chartType: 'boxplot',
      data: {
        groups: [
          { name: 'search', samples: [...normal(141, 36, 420, 90), 980, 1040] },
          { name: 'code', samples: [...normal(142, 36, 860, 210), 1820] },
          { name: 'retrieval', samples: normal(143, 36, 260, 60) },
          { name: 'browser', samples: [...normal(144, 36, 1350, 320), 2600, 2850] },
          { name: 'sql', samples: normal(145, 36, 340, 70) },
        ],
      },
      options: { unit: 'ms' },
    },
  },
  {
    index: '15',
    id: 'chart-15-heatmap',
    category: 'statistical',
    nameZh: '热力图',
    nameEn: 'Heatmap',
    noteZh: '一周内各时段的请求密度。',
    noteEn: 'Request density by weekday and time slot.',
    spec: {
      chartType: 'heatmap',
      data: {
        xLabels: ['00', '03', '06', '09', '12', '15', '18', '21'],
        yLabels: WEEK,
        matrix: WEEK.map((_, d) =>
          [0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
            const work = d < 5 ? 1 : 0.45;
            const curve = Math.exp(-(((h - 14) / 6) ** 2));
            return Math.round((8 + 90 * curve * work + ((d * 7 + h) % 5)) * 10) / 10;
          }),
        ),
      },
      options: { unit: 'k' },
    },
  },
  {
    index: '16',
    id: 'chart-16-radar',
    category: 'statistical',
    nameZh: '雷达图',
    nameEn: 'Radar Chart',
    noteZh: '两个模型在六个能力维度上的画像。',
    noteEn: 'Capability profile of two models across six axes.',
    spec: {
      chartType: 'radar',
      data: {
        indicators: [
          { name: 'Reasoning', max: 100 },
          { name: 'Coding', max: 100 },
          { name: 'Math', max: 100 },
          { name: 'Tool Use', max: 100 },
          { name: 'Long Context', max: 100 },
          { name: 'Safety', max: 100 },
        ],
        series: [
          { name: 'Model A', values: [88, 82, 76, 91, 70, 86] },
          { name: 'Model B', values: [79, 90, 84, 72, 88, 80] },
        ],
      },
    },
  },
  {
    index: '17',
    id: 'chart-17-treemap',
    category: 'statistical',
    nameZh: '矩形树图',
    nameEn: 'Treemap',
    noteZh: '云资源成本按服务与组件的层级拆分。',
    noteEn: 'Hierarchical cloud cost by service and component.',
    spec: {
      chartType: 'treemap',
      data: {
        items: [
          { name: 'Inference', children: [{ name: 'GPU A100', value: 42 }, { name: 'GPU H100', value: 31 }, { name: 'CPU', value: 6 }] },
          { name: 'Storage', children: [{ name: 'Vector DB', value: 12 }, { name: 'Object Store', value: 8 }] },
          { name: 'Network', children: [{ name: 'Egress', value: 7 }, { name: 'CDN', value: 4 }] },
          { name: 'Ops', children: [{ name: 'Logging', value: 5 }, { name: 'Monitoring', value: 3 }] },
        ],
      },
      options: { unit: 'k$' },
    },
  },
  {
    index: '18',
    id: 'chart-18-bubble',
    category: 'statistical',
    nameZh: '气泡图',
    nameEn: 'Bubble Chart',
    noteZh: '气泡大小表示调用量：延迟、准确率与规模三维对比。',
    noteEn: 'Bubble size encodes volume: latency, accuracy and scale.',
    spec: {
      chartType: 'bubble',
      data: {
        series: [
          { name: 'Hosted', points: [[320, 86, 420], [540, 91, 260], [210, 78, 610], [880, 94, 120]] },
          { name: 'Self-hosted', points: [[260, 74, 180], [410, 82, 90], [690, 88, 60], [150, 69, 300]] },
        ],
      },
      options: { unit: '%', xLabel: 'latency (ms)', yLabel: 'accuracy (%)' },
    },
  },
  {
    index: '19',
    id: 'chart-19-waterfall',
    category: 'statistical',
    nameZh: '瀑布图',
    nameEn: 'Waterfall Chart',
    noteZh: '从上季度到本季度的成本变动拆解。',
    noteEn: 'Quarter-over-quarter cost bridge.',
    spec: {
      chartType: 'waterfall',
      data: {
        categories: ['Q2 cost', 'More traffic', 'New models', 'Caching', 'Batching', 'Spot GPUs', 'Q3 cost'],
        series: [{ name: 'Change', values: [120, 38, 22, -18, -14, -26] }],
      },
      options: { unit: 'k$' },
    },
  },

  // ---------------------------------------------------------------- 20–28 business
  {
    index: '20',
    id: 'chart-20-donut',
    category: 'business',
    nameZh: '环形图',
    nameEn: 'Donut Chart',
    noteZh: '中心显示总量的流量来源构成。',
    noteEn: 'Traffic sources with the total in the center.',
    spec: {
      chartType: 'donut',
      data: {
        items: [
          { name: 'Web app', value: 38200 },
          { name: 'API', value: 27400 },
          { name: 'Mobile', value: 14100 },
          { name: 'Slack bot', value: 6720 },
        ],
      },
      options: { kpi: '86,420', kpiLabel: 'total' },
    },
  },
  {
    index: '21',
    id: 'chart-21-stacked-bar',
    category: 'business',
    nameZh: '堆叠柱状图',
    nameEn: 'Stacked Bar Chart',
    noteZh: '每月请求按结果状态堆叠。',
    noteEn: 'Monthly requests stacked by outcome.',
    spec: {
      chartType: 'stackedBar',
      data: {
        categories: MONTHS.slice(0, 8),
        series: [
          { name: 'Success', values: [820, 860, 910, 980, 1040, 1120, 1190, 1260] },
          { name: 'Retried', values: [62, 58, 55, 49, 46, 41, 38, 34] },
          { name: 'Failed', values: [28, 26, 21, 19, 17, 15, 12, 11] },
        ],
      },
      options: { unit: 'k' },
    },
  },
  {
    index: '22',
    id: 'chart-22-stacked-percent-bar',
    category: 'business',
    nameZh: '百分比堆叠图',
    nameEn: '100% Stacked Bar',
    noteZh: '各团队模型选择的占比结构。',
    noteEn: 'Model mix per team as a share of 100%.',
    spec: {
      chartType: 'stackedPercentBar',
      data: {
        categories: ['Search', 'Support', 'Coding', 'Analytics', 'Sales'],
        series: [
          { name: 'Large', values: [420, 180, 650, 300, 120] },
          { name: 'Medium', values: [380, 520, 280, 410, 260] },
          { name: 'Small', values: [200, 640, 90, 210, 420] },
        ],
      },
    },
  },
  {
    index: '23',
    id: 'chart-23-stacked-area',
    category: 'business',
    nameZh: '堆叠面积图',
    nameEn: 'Stacked Area Chart',
    noteZh: '各产品线收入随时间的叠加构成。',
    noteEn: 'Revenue composition by product line over time.',
    spec: {
      chartType: 'stackedArea',
      data: {
        categories: MONTHS,
        series: [
          { name: 'API', values: [120, 132, 145, 160, 172, 190, 205, 221, 240, 262, 281, 305] },
          { name: 'Enterprise', values: [80, 84, 90, 102, 110, 118, 130, 141, 150, 166, 178, 192] },
          { name: 'Consumer', values: [40, 46, 51, 55, 62, 70, 74, 80, 88, 95, 104, 112] },
        ],
      },
      options: { unit: 'k$' },
    },
  },
  {
    index: '24',
    id: 'chart-24-combo',
    category: 'business',
    nameZh: '柱线组合图',
    nameEn: 'Combo Chart',
    noteZh: '柱为请求量（左轴），线为错误率（右轴）。',
    noteEn: 'Bars: request volume (left). Line: error rate (right).',
    spec: {
      chartType: 'combo',
      data: {
        categories: MONTHS.slice(0, 9),
        series: [
          { name: 'Requests', type: 'bar', axis: 'left', unit: 'k', values: [620, 680, 710, 790, 860, 920, 1010, 1090, 1180] },
          { name: 'Error rate', type: 'line', axis: 'right', unit: '%', values: [1.8, 1.6, 1.7, 1.3, 1.1, 0.9, 0.8, 0.72, 0.6] },
        ],
      },
    },
  },
  {
    index: '25',
    id: 'chart-25-gauge',
    category: 'business',
    nameZh: '仪表盘',
    nameEn: 'Gauge Chart',
    noteZh: '本月服务可用性目标完成度。',
    noteEn: 'Progress toward this month’s availability goal.',
    spec: {
      chartType: 'gauge',
      data: { value: 87.4, max: 100 },
      options: { unit: '%', kpiLabel: 'error budget used' },
    },
  },
  {
    index: '26',
    id: 'chart-26-sparkline',
    category: 'business',
    nameZh: '迷你趋势图',
    nameEn: 'Sparkline',
    noteZh: '四张指标卡，每张带近期趋势小图。',
    noteEn: 'Four KPI cards, each with a tiny trend line.',
    spec: {
      chartType: 'sparkline',
      data: {
        metrics: [
          { label: 'Requests', value: '86,420', delta: '+12.4%', trend: walk(261, 20, 70000, 800, 2600) },
          { label: 'P50 latency', value: '86ms', delta: '-8.1%', trend: walk(262, 20, 96, -0.5, 4) },
          { label: 'Active agents', value: '128', delta: '+6', trend: walk(263, 20, 110, 1, 4) },
          { label: 'Error rate', value: '0.12%', delta: '-0.03%', trend: walk(264, 20, 0.18, -0.003, 0.02, 3) },
        ],
      },
    },
  },
  {
    index: '27',
    id: 'chart-27-bullet',
    category: 'business',
    nameZh: '子弹图',
    nameEn: 'Bullet Chart',
    noteZh: '实际值、目标线与差/中/好三段背景区间。',
    noteEn: 'Actual vs target over poor / fair / good bands.',
    spec: {
      chartType: 'bullet',
      data: {
        items: [
          { name: 'Task success', value: 82, target: 90, ranges: [60, 80, 100] },
          { name: 'Tool accuracy', value: 91, target: 88, ranges: [60, 80, 100] },
          { name: 'Groundedness', value: 74, target: 85, ranges: [60, 80, 100] },
          { name: 'User CSAT', value: 88, target: 85, ranges: [60, 80, 100] },
        ],
      },
      options: { unit: '%' },
    },
  },
  {
    index: '28',
    id: 'chart-28-candlestick',
    category: 'business',
    nameZh: 'K 线图',
    nameEn: 'Candlestick Chart',
    noteZh: 'GPU 现货价格的开高低收，支持滚轮缩放与拖动。',
    noteEn: 'GPU spot price OHLC with wheel zoom and a range slider.',
    spec: {
      chartType: 'candlestick',
      data: candle,
      options: { unit: '$' },
    },
  },

  // ---------------------------------------------------------------- 29–34 multidimensional
  {
    index: '29',
    id: 'chart-29-funnel',
    category: 'multidimensional',
    nameZh: '漏斗图',
    nameEn: 'Funnel Chart',
    noteZh: '从访问到付费订阅的逐层转化。',
    noteEn: 'Step-by-step conversion from visit to paid plan.',
    spec: {
      chartType: 'funnel',
      data: {
        items: [
          { name: 'Visited', value: 48000 },
          { name: 'Signed up', value: 18200 },
          { name: 'First agent', value: 9400 },
          { name: 'Weekly active', value: 5100 },
          { name: 'Paid', value: 1870 },
        ],
      },
    },
  },
  {
    index: '30',
    id: 'chart-30-sankey',
    category: 'multidimensional',
    nameZh: '桑基图',
    nameEn: 'Sankey Chart',
    noteZh: '请求从入口经路由到不同模型与结果的流向。',
    noteEn: 'Request flow from entry through routing to model and outcome.',
    spec: {
      chartType: 'sankey',
      data: {
        nodes: ['Web', 'API', 'Router', 'Cache hit', 'Large', 'Small', 'Answered', 'Escalated'],
        links: [
          { source: 'Web', target: 'Router', value: 52 },
          { source: 'API', target: 'Router', value: 48 },
          { source: 'Router', target: 'Cache hit', value: 18 },
          { source: 'Router', target: 'Large', value: 34 },
          { source: 'Router', target: 'Small', value: 48 },
          { source: 'Cache hit', target: 'Answered', value: 18 },
          { source: 'Large', target: 'Answered', value: 31 },
          { source: 'Large', target: 'Escalated', value: 3 },
          { source: 'Small', target: 'Answered', value: 41 },
          { source: 'Small', target: 'Escalated', value: 7 },
        ],
      },
      options: { unit: 'k' },
    },
  },
  {
    index: '31',
    id: 'chart-31-sunburst',
    category: 'multidimensional',
    nameZh: '旭日图',
    nameEn: 'Sunburst Chart',
    noteZh: '工单按产品、模块与原因三级拆分，点击扇区可下钻。',
    noteEn: 'Tickets by product, module and cause; click to drill down.',
    spec: {
      chartType: 'sunburst',
      data: {
        items: [
          {
            name: 'Agent',
            children: [
              { name: 'Planner', children: [{ name: 'Loop', value: 14 }, { name: 'Timeout', value: 9 }] },
              { name: 'Tools', children: [{ name: 'Auth', value: 11 }, { name: 'Schema', value: 8 }] },
            ],
          },
          {
            name: 'RAG',
            children: [
              { name: 'Index', children: [{ name: 'Stale', value: 10 }, { name: 'Missing', value: 6 }] },
              { name: 'Ranker', value: 9 },
            ],
          },
          { name: 'UI', children: [{ name: 'Streaming', value: 7 }, { name: 'Render', value: 5 }] },
        ],
      },
    },
  },
  {
    index: '32',
    id: 'chart-32-calendar',
    category: 'multidimensional',
    nameZh: '日历热力图',
    nameEn: 'Calendar Heatmap',
    noteZh: '一个季度内每日的 Agent 部署次数。',
    noteEn: 'Daily agent deployments over one quarter.',
    spec: {
      chartType: 'calendar',
      data: { days: calendarDays() },
    },
  },
  {
    index: '33',
    id: 'chart-33-parallel',
    category: 'multidimensional',
    nameZh: '平行坐标图',
    nameEn: 'Parallel Coordinates',
    noteZh: '五个模型在五项指标上的多维比较。',
    noteEn: 'Five models compared across five metrics at once.',
    spec: {
      chartType: 'parallel',
      data: {
        indicators: [
          { name: 'Accuracy', max: 100 },
          { name: 'Latency (ms)', max: 1200 },
          { name: 'Cost ($/1M)', max: 15 },
          { name: 'Context (k)', max: 1000 },
          { name: 'Safety', max: 100 },
        ],
        rows: [
          { name: 'Atlas', values: [91, 820, 12, 200, 92] },
          { name: 'Breeze', values: [84, 340, 3, 128, 88] },
          { name: 'Cobalt', values: [88, 560, 6, 1000, 85] },
          { name: 'Drift', values: [76, 180, 0.8, 64, 80] },
          { name: 'Ember', values: [86, 470, 4.5, 256, 90] },
        ],
      },
    },
  },
  {
    index: '34',
    id: 'chart-34-polar-rose',
    category: 'multidimensional',
    nameZh: '极坐标玫瑰图',
    nameEn: 'Polar Rose Chart',
    noteZh: '一天各时段的任务量，以扇形半径表示。',
    noteEn: 'Tasks per time block, encoded as petal radius.',
    spec: {
      chartType: 'polarRose',
      data: {
        items: [
          { name: '00–03', value: 12 },
          { name: '03–06', value: 8 },
          { name: '06–09', value: 26 },
          { name: '09–12', value: 48 },
          { name: '12–15', value: 41 },
          { name: '15–18', value: 52 },
          { name: '18–21', value: 33 },
          { name: '21–24', value: 19 },
        ],
      },
    },
  },

  // ---------------------------------------------------------------- 35–39 scientific
  {
    index: '35',
    id: 'chart-35-violin',
    category: 'scientific',
    nameZh: '小提琴图',
    nameEn: 'Violin Plot',
    noteZh: '三种解码策略下答案长度的分布形状。',
    noteEn: 'Shape of answer-length distributions under three decoding strategies.',
    spec: {
      chartType: 'violin',
      data: {
        groups: [
          { name: 'Greedy', samples: normal(351, 60, 220, 35) },
          { name: 'Top-p 0.9', samples: [...normal(352, 40, 260, 45), ...normal(353, 20, 360, 30)] },
          { name: 'Temp 1.2', samples: normal(354, 60, 310, 80) },
        ],
      },
      options: { unit: 'tok' },
    },
  },
  {
    index: '36',
    id: 'chart-36-density',
    category: 'scientific',
    nameZh: '概率密度曲线',
    nameEn: 'Density Plot',
    noteZh: '核密度估计：新旧版本评测分数分布对比，虚线为中位数。',
    noteEn: 'Kernel density of eval scores, old vs new; dashed lines mark medians.',
    spec: {
      chartType: 'density',
      data: {
        groups: [
          { name: 'Baseline', samples: normal(361, 80, 68, 9) },
          { name: 'Fine-tuned', samples: normal(362, 80, 78, 7) },
        ],
      },
      options: { xLabel: 'score' },
    },
  },
  {
    index: '37',
    id: 'chart-37-error-bar',
    category: 'scientific',
    nameZh: '误差棒图',
    nameEn: 'Error Bar Chart',
    noteZh: '五次重复实验的均值与标准差。',
    noteEn: 'Mean ± standard deviation over five repeated runs.',
    spec: {
      chartType: 'errorBar',
      data: {
        categories: ['GSM8K', 'HumanEval', 'MMLU', 'ARC', 'TruthfulQA'],
        series: [
          { name: 'Baseline', values: [71.2, 64.5, 78.1, 82.4, 58.3], errors: [2.1, 3.4, 1.2, 1.8, 2.9] },
          { name: 'With RAG', values: [76.8, 66.1, 81.5, 85.2, 67.9], errors: [1.7, 2.8, 1.1, 1.5, 2.2] },
        ],
      },
      options: { unit: '%' },
    },
  },
  {
    index: '38',
    id: 'chart-38-lollipop',
    category: 'scientific',
    nameZh: '棒棒糖图',
    nameEn: 'Lollipop Chart',
    noteZh: '各特征对预测结果的重要性排序。',
    noteEn: 'Feature importance ranking for a routing classifier.',
    spec: {
      chartType: 'lollipop',
      data: {
        items: [
          { name: 'prompt_length', value: 0.31 },
          { name: 'tool_count', value: 0.22 },
          { name: 'domain', value: 0.17 },
          { name: 'user_tier', value: 0.11 },
          { name: 'language', value: 0.08 },
          { name: 'time_of_day', value: 0.06 },
          { name: 'history_turns', value: 0.05 },
        ],
      },
      options: { kpiLabel: 'importance' },
    },
  },
  {
    index: '39',
    id: 'chart-39-slope',
    category: 'scientific',
    nameZh: '坡度图',
    nameEn: 'Slope Chart',
    noteZh: '优化前后各指标的变化方向与幅度。',
    noteEn: 'Direction and size of change, before vs after optimization.',
    spec: {
      chartType: 'slope',
      data: {
        periods: ['Before', 'After'],
        items: [
          { name: 'Accuracy', start: 72, end: 84 },
          { name: 'Recall', start: 64, end: 79 },
          { name: 'Groundedness', start: 58, end: 76 },
          { name: 'Refusals', start: 22, end: 9 },
          { name: 'Hallucination', start: 18, end: 6 },
        ],
      },
      options: { unit: '%' },
    },
  },

  // ---------------------------------------------------------------- 40–41 interactive
  {
    index: '40',
    id: 'chart-40-dashboard',
    category: 'interactive',
    nameZh: '可切换数据系列的仪表板',
    nameEn: 'Switchable Series Dashboard',
    noteZh: '切换数据系列与时间范围，指标卡随之重新计算。',
    noteEn: 'Switch series and time range; KPI cards recompute live.',
    spec: {
      chartType: 'dashboard',
      data: {
        categories: dayLabels(60, Date.UTC(2026, 8, 1)),
        series: [
          { name: 'Requests', values: walk(401, 60, 2400, 22, 260) },
          { name: 'Tool calls', values: walk(402, 60, 1500, 14, 200) },
          { name: 'Escalations', values: walk(403, 60, 160, -0.6, 22) },
        ],
        metrics: [
          { label: 'Requests', series: 'Requests', agg: 'sum' },
          { label: 'Tool calls', series: 'Tool calls', agg: 'sum' },
          { label: 'Escalations', series: 'Escalations', agg: 'sum' },
          { label: 'Peak requests / day', series: 'Requests', agg: 'max' },
        ],
      },
      options: { title: 'Agent Analytics' },
    },
  },
  {
    index: '41',
    id: 'chart-41-simulator',
    category: 'interactive',
    nameZh: '动态参数驱动图表',
    nameEn: 'Parameter-driven Simulator',
    noteZh: '拖动滑块调节并发数与批量大小，实时重算延迟与吞吐曲线。',
    noteEn: 'Drag sliders for concurrency and batch size; latency and throughput recompute live.',
    spec: {
      chartType: 'simulator',
      data: { model: { baseLatency: 180, workers: 4, perItemMs: 22, maxConcurrency: 64, maxBatch: 16 } },
      options: { title: 'Concurrency Simulator' },
    },
  },
];

export const CHART_CATEGORIES: Array<{ id: ChartCategory; nameZh: string; nameEn: string; range: string }> = [
  { id: 'native', nameZh: '原生交互式图表', nameEn: 'Native Interactive Charts', range: '01–11' },
  { id: 'statistical', nameZh: '扩展统计图表', nameEn: 'Extended Statistical Charts', range: '12–19' },
  { id: 'business', nameZh: '高级商业数据可视化', nameEn: 'Business Data Visualization', range: '20–28' },
  { id: 'multidimensional', nameZh: '复杂关系与多维分析图表', nameEn: 'Relationships & Multi-dimensional Analysis', range: '29–34' },
  { id: 'scientific', nameZh: '科研与专业统计图表', nameEn: 'Scientific & Professional Statistics', range: '35–39' },
  { id: 'interactive', nameZh: '自定义交互式图表', nameEn: 'Custom Interactive Charts', range: '40–41' },
];
