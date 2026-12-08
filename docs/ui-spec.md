---
name: Vizdown
description: 克制、阅读优先的杂志风格信息图，嵌在聊天正文里
source: packages/react/src/styles/vizdown.css   # token 的唯一来源；本文件的数值是 2026-12-08 的摘录，冲突时以 CSS 为准
themes: 亮色为 :root 默认，暗色为 [data-theme="dark"]
colors:            # 亮色 / 暗色
  bg: "#ffffff / #0e0e0e"
  surface: "#f7f7f8 / #212121"            # 信息卡一级表面
  surface-elevated: "#efeff2 / #303030"   # 卡内子块、宫格
  text: "#141414 / #ededed"
  text-secondary: "#3f3f46 / #cdcdcd"
  text-muted: "#6b7280 / #9e9e9e"
  border: "rgba(15,23,42,.12) / rgba(255,255,255,.15)"
  accent: "#1d74d8 / #339cff"             # 唯一的强调色
  positive: "#158052 / #40c977"           # 只表示上升 / 正向
  negative: "#c83733 / #fa5c57"           # 只表示下降 / 负向
radius:
  sm: 8px      # 卡内子块
  md: 12px     # 时间轴、流程、对比容器
  lg: 16px     # 主信息卡
  pill: 9999px # 来源胶囊
font:
  sans: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Inter\", \"PingFang SC\", … system-ui, sans-serif"
  mono: "ui-monospace, SFMono-Regular, Menlo, …"
---

<!-- 界面规范。做组件和样式之前先读这一份。
     这里的「界面」是 @vizdown/react 渲染出来的信息图卡片，嵌在宿主的聊天正文里；Studio 只是调试台。
     改 token 先改 vizdown.css，再同步这里的摘录；用户否定过的风格写进 Don't。 -->

# Vizdown 界面规范

## Overview

**北极星：读起来像一篇排版精良的杂志文章，图只在比文字更清楚的地方出现。**

关键特征：

- 灰阶分三层：底色 → 卡片表面 → 卡内子块；描边是很淡的细线。
- 强调色只有一个蓝色；绿、红只表示涨跌方向；构成拆解用 6 个低饱和分段色（`--vz-seg-*`：slate、sage、amber、violet、coral、teal）。
- 不用渐变、不用重阴影：卡片只有一层轻阴影（`--vz-shadow-card`）。
- 圆角四档：8 / 12 / 16 / 胶囊。
- KPI 大数字是视觉重心，其余文字克制。
- 组件不接受模型传入的任何样式（D4）；模型只能在语义档位里选（如 `semanticTone`、`segmentColor`）。
- 尊重 `prefers-reduced-motion`。

参考：[research/chatgpt-ui-reference.md](./research/chatgpt-ui-reference.md)（ChatGPT 暗色实测 DOM、token 和原语尺寸，暗色 token 大多取自这里）。

## Colors

见 frontmatter；完整列表（含 `*-soft`、`--vz-gridline`、`--vz-seg-*`）在 `vizdown.css` 第 7–73 行。

## Typography

基准取自 ChatGPT 实测，组件实现以 `vizdown.css` 为准。

| 层级 | 字号 / 字重 / 行高 | 用在哪 |
|---|---|---|
| KPI 数字 | 24px / 600 / 32px | KPI 卡、趋势卡顶部 |
| 卡片标题 | 18px / 600 / 28px | 图表、时间轴等卡片标题 |
| 子标题 | 16px / 600 / 26px | 卡内分组 |
| 正文 | 16px / 400 / 1.5 | 卡内文字（与宿主正文一致） |

## Layout

- 卡片宽度跟随宿主阅读栏（基准 768px）；双列卡片之间 12px 间距。
- 各原语的基准尺寸见参考文档第 4 节。

## Elevation & Depth

- 只有 `--vz-shadow-card` 一档，不叠加多层阴影。

## Shapes

- 主信息卡 `--vz-radius-lg`，时间轴 / 流程 / 对比容器 `--vz-radius-md`，卡内子块 `--vz-radius-sm`，来源标签 `--vz-radius-pill`。

## Components

| 组件 | 来源 | 备注 |
|---|---|---|
| `KpiGrid`、`TrendCard`、`CausalFlow`、`TimelineCard`、`BreakdownCard`、`ArchDiagram`、`CompareCard`、`SourcePill`、`MediaPair` | `packages/react/src/primitives/editorial.tsx` | 用 `intelligentUiLibrary.extend()` 注册；Schema 在 `packages/spec/src/schemas.ts` |
| `<VizdownStream />` | `packages/react/src/VizdownStream.tsx` | 正文 Streamdown + viz 块 OpenUI Renderer |
| OpenUI 自带组件 | `@openuidev/intelligent-ui-library` | 有现成的直接用，不手拼 |

## Do's and Don'ts

**Do**
- 所有颜色、间距、圆角走 `--vz-*` token。
- 新原语两套主题都要在 Studio Gallery 里看过。
- 流式时卡片随数据逐步长出来，未到的部分留稳定的占位，不跳动。

**Don't**
- 不要在组件里写死颜色，用 token。
- 不要嵌套卡片。
- 不要连续堆叠多张卡片而没有正文过渡。
- 不接受模型传入的颜色、样式或 SVG 坐标。
