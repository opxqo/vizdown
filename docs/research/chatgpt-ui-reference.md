# ChatGPT Intelligent UI (DIL) 实时 DOM / 设计基准观察记录

- **采样时间**：2026-12-08
- **采样页面**：`https://chatgpt.com/c/6b16290d-7c84-83ea-98ec-427f859103a2`（《日本泡沫破灭后运作方式》）
- **采样方式**：通过 `chrome-devtools` MCP 直接读取本地 Chrome 渲染后的实时 DOM 与计算样式。

---

## 1. 技术实现观察

- 页面内含一个 `0×0` 隐藏 iframe：`https://cdn.platform.openai.com/deployments/dil/v15/runner.html`（OpenAI **DIL** — Dynamic Interface Language 运行时）。
- 所有最终呈现的卡片、折线图、时间轴、因果流程图、架构流向图和表格均**直接渲染在主文档 DOM** 中（`shadowHosts: 0`，`canvases: 0`，主文档含 `71` 个 SVG、`2` 个原生 `<table>`、`20` 张图片）。

## 2. 版面与排版基准（Dark Theme）

- **采样视口**：`1920 × 907`（DPR `1`）
- **阅读主栏内容宽**：`768px`（双列卡片各 `378px`，中间 `gap` 为 `12px`）
- **字体栈**：`-apple-system-body, ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif`
- **字号层级**：
  - 正文：`16px`，`line-height: 1.5`
  - `H2`（章节标题 / 图表卡片标题）：`18px` / `font-weight: 600` / `line-height: 28px` / `rgb(237, 237, 237)`
  - `H3`（子标题）：`16px` / `font-weight: 600` / `line-height: 26px` / `rgb(237, 237, 237)`
  - KPI 主数字（卡片内 `H1`）：`24px` / `font-weight: 600` / `line-height: 32px`

## 3. 采样到的核心 CSS Design Tokens

| 用途 | Token / 实测值 |
| :--- | :--- |
| 页面主背景 | `#0e0e0e` (`--color-token-bg-primary`) |
| 卡片一级表面 | `#212121` (`--color-surface-tertiary`) |
| 卡片内子模块 / 宫格表面 | `#303030` (`--color-token-interactive-bg-secondary-selected`) |
| 卡片描边 | `1px solid rgba(255, 255, 255, 0.15)` |
| 主文字 | `#ededed` |
| 次级文字 | `#cdcdcd` (`--app-color-text-secondary`) |
| 弱化 / 注释文字 | `#afafaf` (`--color-text-tertiary`) |
| 强调色（蓝 / 绿 / 红） | `#339cff` / `#40c977` / `#fa423e` |
| 圆角体系 | `8px`（子块）、`12px`（`--dil-radius-lg`，列表/流程容器）、`16px`（主信息卡片）、`9999px`（按钮/引用胶囊） |
| 卡片轻阴影 | `0px 4px 16px 0px #0000000d` (`--shadow-card`) |

## 4. 本页提取出的 8 种高频信息图原语（Vizdown v0.1 黄金基准）

| # | 原语类型 | 实测尺寸 / 样式特征 | 页面示例内容 |
| :--- | :--- | :--- | :--- |
| 1 | **双图对比画廊** | `768 × 249`（两张 `378 × 227` 图 + 底部短图注） | 1988 年泡沫繁荣 vs 1997 年金融危机 |
| 2 | **因果循环 / 步骤链** | `768 × 456`，`radius: 16px`，透明底 + 细边框，内含连接箭头 SVG | 房价暴跌 → 坏账增加 → 减少投资 → 需求不足 → 税收承压 |
| 3 | **KPI + 折线图组合卡** | `768 × 602`，`radius: 16px`，顶部双大字 KPI（`63.2%` → `240.0%`），下方 SVG 折线图 + 数据来源注脚 | 日本政府总债务占 GDP 比例（1990–2023） |
| 4 | **竖向时间轴卡片** | `768 × 420`，`radius: 12px`，细边框 | 1991 降息 → 1999 零利率 → 2001 QE → 2013 宽松 → 2016 负利率 → 2024 退出 |
| 5 | **资金 / 比例构成拆解卡** | `768 × 242`，`bg: #212121`，`radius: 16px` | 30 万亿日元 = 存款保险 17 万亿 + 银行注资 13 万亿 |
| 6 | **分层流向 + 宫格图标卡** | `768 × 420`，`radius: 12px`，底部 `242 × 72`（`bg: #303030`，`radius: 8px`）6 宫格带图标 | 财税/国债/社保 → 财政基金 → 行政/教育/医疗/治安/养老/基建 |
| 7 | **大字 KPI 指标卡（单/双列）** | 双列各 `378 × 110` 或通栏 `768 × 148`，`bg: #212121`，`radius: 16px` | 净海外资产 `89.8%` / 经常账户顺差 `4.8%`；失业率 `5.4%` vs `3.9%` |
| 8 | **双栏对比卡 + 极简表格 + 来源胶囊** | 对比卡 `768 × 431`（`radius: 12px`）；原生表格通栏 `768px`；行内圆角来源标签 | 高速增长期 vs 长期低增长期；各群体代价表；政策失误表 |

---

> 已完成对上述 8 个卡片的实测 DOM 细节提取，并在 `@vizdown/react` 中落地为 9 个编辑级原语（基于 `intelligentUiLibrary.extend()`）：
> - `CausalFlow`：`gap: 4px`，首节点 `bg: #212121 / fw: 500`，其余透明轻描边，居中 `16px–18px` 向下箭头 SVG。
> - `TimelineCard`：`radius: 12px`，`22px` 竖轨（圆点 + 连线）+ 加粗年份标题 + 次级描述 + 底部来源胶囊。
> - `BreakdownCard`：`bg: #212121`，`radius: 16px`，`24px/600` 总量 + `28px` 高圆角分段条（`#527baa` / `#83b8a0`）+ 对齐图例。
> - `ArchDiagram`：`radius: 12px`，上层 2 列 `#303030` 输入网格 → 向下箭头 → 中层 `#212121` 汇聚条 → 向下箭头 → 下层 3 列 `#303030` 图标宫格。
> - `CompareCard`：`radius: 12px`，顶栏双标题 + 细分割线 + 左栏/右箭头/右栏加粗对照行。
