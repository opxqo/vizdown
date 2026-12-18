import type { Locale } from '@/lib/i18n';
import { MERMAID_ZH_TITLES } from './mermaid-programs';
import { CHART_ZH_TITLES } from './chart-programs';
import { GENUI_ZH_TITLES } from './genui-programs';
import { COMPOSE_ZH_TITLES } from './compose-programs';
import { OPENUI_PROGRAMS } from './openui-programs';

/**
 * Chinese titles and notes for the demo programs. English uses the upstream
 * `title` / `note` from `openui-programs.ts`, which stays a verbatim copy.
 */
const ZH: Record<string, { title: string; note: string }> = {
  layout: {
    title: '基础布局（Box、Grid、Card、Spacer、Divider）',
    note: 'Box 的背景、圆角、描边、尺寸与弹性；按最小宽度折行的 Grid；描边和柔底两种 Card；弹性留白 Spacer。',
  },
  heatmap: {
    title: '色阶与网格热力图（@MixColor）',
    note: '@MixColor 按数值在两个颜色之间取色，用于热力图和底色渐变。',
  },
  popover: {
    title: '横向轮播与浮层说明（Carousel、Popover）',
    note: '可吸附滚动的横向轮播，以及点击展开的浮层说明。',
  },
  text: {
    title: '标题、正文、徽标、链接与 Markdown',
    note: '标题字号、带行内样式的正文、说明文字、标签、徽标配色、链接，以及含表格的 Markdown。',
  },
  lists: {
    title: '列表与时间轴（List、ListItem）',
    note: '圆点、数字、无标记三种列表样式；自定义文字标记的列表项；时间轴连线。',
  },
  richText: {
    title: '引用、代码、公式与行内组件混排',
    note: '正文中混排徽标、图标和行内公式；带出处的引用；可复制的代码块；独立公式（KaTeX）。',
  },
  buttons: {
    title: '按钮与图标按钮（Button、IconButton）',
    note: '各种样式、配色、尺寸、图标、禁用和通栏按钮，以及图标按钮。',
  },
  gdp: {
    title: '滑块绑定状态变量（Slider）',
    note: '四个滑块分别绑定变量；实时计算合计，按比例分段的条形图，以及一键重置。',
  },
  segmented: {
    title: '分段控件与联动切换（SegmentedControl）',
    note: '分段控件切换显示内容；数字输入框和滑块共同决定人均金额。',
  },
  checklist: {
    title: '复选清单（Checkbox）',
    note: '六个复选框各绑定一个变量并带删除线；已完成数量驱动进度文字和进度条。',
  },
  pressable: {
    title: '可点击网格（Pressable）',
    note: '点击方块设定所选床位并显示选中描边，下方明细随之更新。',
  },
  inputs: {
    title: '完整表单（Form、Input、DatePicker、Select、RadioGroup、TextArea）',
    note: '完整的交互表单控件，提交时把绑定的值作为上下文发出。',
  },
  timer: {
    title: '倒计时（Timer）',
    note: '倒计时绑定秒数变量；预设按钮设定时长，归零时触发后续语句。',
  },
  chart: {
    title: '图表（柱状、折线、面积、饼图、环形图、散点图）',
    note: '分段控件切换图表类型；数字与百分比格式；堆叠柱状图；饼图、环形图和散点图。',
  },
  table: {
    title: '表格（Table）',
    note: '按列顺序填写单元格；数字列自动右对齐；单元格里可以放组件。',
  },
  images: {
    title: '图片与图标（Image、Icon）',
    note: '从网址加载图片，链接失效时优雅占位；Lucide 图标的尺寸和语义色。',
  },
  flashcards: {
    title: '翻转闪卡、轮播与庆祝测验',
    note: '点击闪卡翻面，再做一组交互测验：用变量记分，全部答对时放彩带庆祝。',
  },
  svg: {
    title: '滑块驱动的矢量图元（Svg）',
    note: '分组变换和文字随角度变量变化；圆、椭圆、矩形、线、路径、折线、多边形。',
  },
  html: {
    title: '沙箱里的 Canvas 小游戏（HtmlView）',
    note: '在隔离沙箱中运行带脚本的 HTML 页面，高度随内容自适应。',
  },
  analytics: {
    title: '网站数据看板（PostHog 风格）',
    note: '时间范围驱动所有数字：指标卡、可切换指标的面积图、来源条形图、转化漏斗、表格和 @MixColor 留存热力图。',
  },
  'ext-architecture-diagram': {
    title: '四层系统架构图（基准复刻）',
    note: '纯语义层级自动排版的系统架构图，支持亮暗主题与任意增删节点。',
  },
  'diag-01-hierarchical': { title: '01. 层级架构图', note: '系统模块划分、上下级依赖及组织结构。' },
  'diag-02-layered': { title: '02. 分层架构图', note: '软件分层、前后端架构和技术栈展示。' },
  'diag-03-modular': { title: '03. 模块分组架构图', note: '虚线容器表达子系统边界与模块归属。' },
  'diag-04-microservices': { title: '04. 微服务拓扑图', note: '分布式后端服务与数据库依赖拓扑。' },
  'diag-05-hub-spoke': { title: '05. 中心辐射架构图', note: '以核心运行时为中心连接多工具、插件或服务。' },
  'diag-06-deployment': { title: '06. 部署架构图', note: '容器、云主机与持久化存储部署拓扑。' },
  'diag-07-pipeline': { title: '07. 线性流程图', note: '按序号顺序执行的处理管道。' },
  'diag-08-flowchart': { title: '08. 条件分支流程图', note: '菱形判断节点分支与汇聚流程。' },
  'diag-09-loop': { title: '09. 循环流程图', note: '推理、行动、观察与评估的持续闭环。' },
  'diag-10-dag': { title: '10. 有向无环图', note: '并行任务编排与多节点协同工作流。' },
  'diag-11-swimlane': { title: '11. 泳道图', note: '展示多角色之间的职责边界与流转。' },
  'diag-12-sequence': { title: '12. 时序图', note: '请求、工具调用与异步回调的消息时序。' },
  'diag-13-tree': { title: '13. 树状结构图', note: '递归层级拆解与树状结构。' },
  'diag-14-mindmap': { title: '14. 思维导图', note: '知识总结、学习笔记与概念发散。' },
  'diag-15-mesh': { title: '15. 网状拓扑图', note: '分布式节点与去中心化全互联网络。' },
  'diag-16-knowledge-graph': { title: '16. 知识图谱', note: '实体与带标签的语义关系网络。' },
  'diag-17-er': { title: '17. 实体关系图', note: '数据库表结构与主外键关联建模。' },
  'diag-18-class': { title: '18. 类图', note: '面向对象继承、属性与方法签名。' },
  'diag-19-dfd': { title: '19. 数据流图', note: '输入、处理、存储与输出的数据流向。' },
  'diag-20-rag': { title: '20. 检索增强生成架构图', note: '离线索引与在线检索生成双通道架构。' },
  'diag-21-neural-network': { title: '21. 神经网络结构图', note: '输入层、隐藏层与输出层全连接结构。' },
  'diag-22-transformer': { title: '22. 注意力块结构图', note: '注意力机制、前馈网络与残差归一化示意图。' },
  'diag-23-state-machine': { title: '23. 有限状态机', note: '任务生命周期与状态转换事件。' },
  'diag-24-event-driven': { title: '24. 事件驱动架构图', note: '生产者、事件总线与多消费者解耦。' },
  'diag-25-timeline': { title: '25. 时间轴', note: '阶段里程碑与执行耗时记录。' },
  'diag-26-gantt': { title: '26. 甘特图', note: '并行任务排期与时间区间。' },
  'diag-27-funnel': { title: '27. 漏斗图', note: '请求过滤与逐层转化率分析。' },
  'diag-28-quadrant': { title: '28. 四象限矩阵', note: '价值与成本四象限优先级评估。' },
  'diag-29-venn': { title: '29. 韦恩图', note: '集合重叠与核心交集关系。' },
  'diag-30-sankey': { title: '30. 桑基图', note: '调用占比与流量分布。' },
  ...MERMAID_ZH_TITLES,
  ...CHART_ZH_TITLES,
  ...GENUI_ZH_TITLES,
  ...COMPOSE_ZH_TITLES,
};

export function programTitle(id: string, locale: Locale): { title: string; note: string } {
  const program = OPENUI_PROGRAMS[id];
  if (locale === 'zh' && ZH[id]) return ZH[id];
  return { title: program?.title ?? id, note: program?.note ?? '' };
}
