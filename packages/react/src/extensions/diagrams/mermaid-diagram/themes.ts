import type { MermaidLook, MermaidThemeId } from '@vizdown/spec';

export interface MermaidCardPalette {
  bg: string;
  border: string;
  ink: string;
  muted: string;
  controlBg: string;
  controlBorder: string;
  /** Error text and border for the invalid state. */
  danger: string;
}

export interface MermaidThemePresetMeta {
  id: string;
  theme: MermaidThemeId;
  look: MermaidLook;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  forceSurface?: 'light' | 'dark';
}

export const MERMAID_GALLERY_PRESETS: MermaidThemePresetMeta[] = [
  {
    id: 'chatgpt',
    theme: 'chatgpt',
    look: 'classic',
    nameZh: '深蓝圆角',
    nameEn: 'ChatGPT Native',
    descZh: '1:1 复刻 ChatGPT 原生深蓝圆角节点、高对比浅蓝字与胶囊边标签。',
    descEn: '1:1 ChatGPT native rounded deep-blue nodes, sky-blue typography, and pill edge labels.',
  },
  {
    id: 'default',
    theme: 'default',
    look: 'classic',
    nameZh: '默认主题',
    nameEn: 'Default',
    descZh: 'Mermaid 官方默认配色，清新紫蓝节点，适合浅色文档页面。',
    descEn: 'Official Mermaid default palette with soft violet-blue nodes for light documentation.',
    forceSurface: 'light',
  },
  {
    id: 'dark',
    theme: 'dark',
    look: 'classic',
    nameZh: '深色主题',
    nameEn: 'Dark',
    descZh: 'Mermaid 官方暗色主题，深灰底面搭配高对比节点描边。',
    descEn: 'Official Mermaid dark theme with charcoal canvas and crisp borders.',
    forceSurface: 'dark',
  },
  {
    id: 'forest',
    theme: 'forest',
    look: 'classic',
    nameZh: '森林主题',
    nameEn: 'Forest',
    descZh: '柔和绿调与自然对比色，适合业务流程与知识梳理。',
    descEn: 'Soft botanical greens suited for business flows and knowledge maps.',
    forceSurface: 'light',
  },
  {
    id: 'neutral',
    theme: 'neutral',
    look: 'classic',
    nameZh: '中性主题',
    nameEn: 'Neutral',
    descZh: '极简黑白灰单色排版，适合学术论文、规范文档与打印导出。',
    descEn: 'Minimal grayscale palette designed for papers, RFCs, and print output.',
    forceSurface: 'light',
  },
  {
    id: 'handDrawn',
    theme: 'chatgpt',
    look: 'handDrawn',
    nameZh: '手绘风格',
    nameEn: 'Hand-drawn',
    descZh: 'Rough.js 铅笔手绘质感，适合头脑风暴与白板草图讨论。',
    descEn: 'Rough.js hand-sketched strokes ideal for brainstorming and whiteboard flows.',
  },
  {
    id: 'neo',
    theme: 'chatgpt',
    look: 'neo',
    nameZh: '现代立体',
    nameEn: 'Neo Modern',
    descZh: 'Mermaid 新一代现代几何与微投影风格，层次分明。',
    descEn: 'Modern Mermaid Neo geometry with refined depth and clean strokes.',
  },
  {
    id: 'tech',
    theme: 'tech',
    look: 'classic',
    nameZh: '极简科技',
    nameEn: 'Tech Minimal',
    descZh: '深空灰底面搭配青蓝描边与高对比字体，适合工程架构与系统文档。',
    descEn: 'Deep slate surface with cyan accents tailored for engineering architecture.',
    forceSurface: 'dark',
  },
];

export function resolveMermaidCardPalette(
  theme: MermaidThemeId,
  surface: 'light' | 'dark',
): MermaidCardPalette {
  const effectiveDark =
    theme === 'dark' || theme === 'tech'
      ? true
      : theme === 'default' || theme === 'forest' || theme === 'neutral'
        ? false
        : surface === 'dark';

  if (effectiveDark) {
    return {
      bg: theme === 'tech' ? '#0b1120' : '#141414',
      border: 'rgba(255, 255, 255, 0.1)',
      ink: '#ededed',
      muted: '#a1a1aa',
      controlBg: 'rgba(255, 255, 255, 0.06)',
      controlBorder: 'rgba(255, 255, 255, 0.12)',
      danger: '#f87171',
    };
  }
  return {
    bg: '#ffffff',
    border: 'rgba(15, 23, 42, 0.12)',
    ink: '#0f172a',
    muted: '#64748b',
    controlBg: 'rgba(15, 23, 42, 0.04)',
    controlBorder: 'rgba(15, 23, 42, 0.1)',
    danger: '#dc2626',
  };
}

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

/**
 * Builds the Mermaid initialization config for a specific render call.
 * For `theme === "chatgpt"`, reproduces ChatGPT's exact custom rounded deep-blue
 * node styling, sky-blue typography, pill edge labels, and sequence actor/note tokens.
 */
export function buildMermaidConfig(
  theme: MermaidThemeId,
  look: MermaidLook,
  surface: 'light' | 'dark',
) {
  if (theme === 'default' || theme === 'dark' || theme === 'forest' || theme === 'neutral') {
    return {
      startOnLoad: false,
      securityLevel: 'loose' as const,
      suppressErrorRendering: true,
      theme,
      look,
      fontFamily: FONT_STACK,
      themeVariables: {
        fontFamily: FONT_STACK,
        fontSize: '14px',
      },
      themeCSS: theme === 'dark' ? 'g.link { mix-blend-mode: normal !important; }' : undefined,
    };
  }

  if (theme === 'tech') {
    return {
      startOnLoad: false,
      securityLevel: 'loose' as const,
      suppressErrorRendering: true,
      theme: 'base' as const,
      look,
      fontFamily: FONT_STACK,
      themeVariables: {
        darkMode: true,
        background: '#0b1120',
        primaryColor: '#111827',
        primaryTextColor: '#e2e8f0',
        primaryBorderColor: '#38bdf8',
        lineColor: '#94a3b8',
        secondaryColor: '#1e293b',
        tertiaryColor: '#0f172a',
        clusterBkg: '#111827',
        clusterBorder: '#334155',
        edgeLabelBackground: '#0b1120',
        actorBkg: '#111827',
        actorBorder: '#38bdf8',
        actorTextColor: '#e2e8f0',
        signalColor: '#94a3b8',
        signalTextColor: '#e2e8f0',
        noteBkgColor: '#1e293b',
        noteBorderColor: '#38bdf8',
        noteTextColor: '#e2e8f0',
        fontFamily: FONT_STACK,
        fontSize: '14px',
      },
      themeCSS: `
        g.link { mix-blend-mode: normal !important; }
      `,
    };
  }

  // ChatGPT 1:1 Native Mermaid Theme (dark & light)
  if (surface === 'dark') {
    return {
      startOnLoad: false,
      securityLevel: 'loose' as const,
      suppressErrorRendering: true,
      theme: 'base' as const,
      look,
      fontFamily: FONT_STACK,
      themeVariables: {
        darkMode: true,
        background: '#0e0e0e',
        primaryColor: '#132136',
        primaryTextColor: '#ededed',
        primaryBorderColor: '#1f4e94',
        secondaryColor: '#303030',
        secondaryTextColor: '#ededed',
        secondaryBorderColor: '#1f4e94',
        tertiaryColor: '#303030',
        tertiaryTextColor: '#ededed',
        tertiaryBorderColor: 'rgba(255,255,255,0.16)',
        lineColor: '#afafaf',
        textColor: '#ededed',
        mainBkg: '#132136',
        nodeBorder: '#1f4e94',
        clusterBkg: '#242424',
        clusterBorder: 'rgba(255,255,255,0.16)',
        edgeLabelBackground: '#141414',
        actorBkg: '#132136',
        actorBorder: '#1f4e94',
        actorTextColor: '#ededed',
        actorLineColor: '#afafaf',
        signalColor: '#afafaf',
        signalTextColor: '#ededed',
        labelBoxBkgColor: '#132136',
        labelBoxBorderColor: '#1f4e94',
        labelTextColor: '#ededed',
        loopTextColor: '#ededed',
        noteBkgColor: '#262626',
        noteBorderColor: '#3a843f',
        noteTextColor: '#ededed',
        activationBkgColor: '#262626',
        activationBorderColor: '#1f4e94',
        git0: '#1f4e94',
        git1: '#3a843f',
        git2: '#ac4f23',
        git3: '#d9a337',
        git4: '#7849d1',
        git5: '#ab4f7a',
        gitBranchLabel0: '#ededed',
        gitBranchLabel1: '#ededed',
        gitBranchLabel2: '#ededed',
        gitBranchLabel3: '#ededed',
        gitBranchLabel4: '#ededed',
        gitBranchLabel5: '#ededed',
        commitLabelColor: '#ededed',
        commitLabelBackground: '#1e1e1e',
        tagLabelColor: '#ededed',
        tagLabelBackground: '#132136',
        tagLabelBorder: '#1f4e94',
        pie1: '#1f4e94',
        pie2: '#3a843f',
        pie3: '#ac4f23',
        pie4: '#d9a337',
        pie5: '#7849d1',
        pie6: '#ab4f7a',
        pieTitleTextColor: '#ededed',
        pieSectionTextColor: '#ededed',
        pieLegendTextColor: '#ededed',
        pieStrokeColor: '#0e0e0e',
        pieOuterStrokeColor: '#0e0e0e',
        xyChart: {
          backgroundColor: 'transparent',
          titleColor: '#ededed',
          xAxisLabelColor: '#d4d4d8',
          xAxisTitleColor: '#ededed',
          xAxisTickColor: '#afafaf',
          xAxisLineColor: '#afafaf',
          yAxisLabelColor: '#d4d4d8',
          yAxisTitleColor: '#ededed',
          yAxisTickColor: '#afafaf',
          yAxisLineColor: '#afafaf',
          plotColorPalette: '#1f4e94,#3a843f,#d9a337,#ac4f23',
        },
        quadrant1Fill: '#132136',
        quadrant2Fill: '#18263b',
        quadrant3Fill: '#1d2b40',
        quadrant4Fill: '#223045',
        quadrantTitleFill: '#ededed',
        quadrantPointFill: '#60a5fa',
        quadrantPointTextFill: '#ededed',
        quadrantXAxisTextFill: '#d4d4d8',
        quadrantYAxisTextFill: '#d4d4d8',
        quadrantInternalBorderStrokeFill: 'rgba(255,255,255,0.16)',
        quadrantExternalBorderStrokeFill: 'rgba(255,255,255,0.22)',
        cScale0: '#1f4e94',
        cScale1: '#3a843f',
        cScale2: '#ac4f23',
        cScale3: '#d9a337',
        cScale4: '#7849d1',
        cScale5: '#ab4f7a',
        cScaleLabel0: '#ededed',
        cScaleLabel1: '#ededed',
        cScaleLabel2: '#ededed',
        cScaleLabel3: '#ededed',
        cScaleLabel4: '#ededed',
        cScaleLabel5: '#ededed',
        fontFamily: FONT_STACK,
        fontSize: '14px',
      },
      themeCSS: `
        .marker { fill: rgb(175, 175, 175); stroke: rgb(175, 175, 175); }
        /* C4 & Timeline dark-mode contrast */
        line[stroke="#444444"], path[stroke="#444444"], rect[stroke="#444444"] {
          stroke: rgba(255, 255, 255, 0.34) !important;
        }
        line[stroke="black"] {
          stroke: rgba(255, 255, 255, 0.28) !important;
        }
        text[fill="#444444"] {
          fill: #d4d4d8 !important;
        }
        /* Mindmap edges & nodes */
        .mindmap-edges path {
          stroke: rgba(175, 175, 175, 0.65) !important;
        }
        /* Radar chart: 1:1 exact ChatGPT hexagonal graticule & curves */
        .radarGraticule {
          fill: #DEDEDE !important;
          fill-opacity: 0.3 !important;
          stroke: #DEDEDE !important;
          stroke-width: 1px !important;
        }
        .radarAxisLine {
          stroke: rgb(175, 175, 175) !important;
          stroke-width: 2px !important;
        }
        .radarAxisLabel {
          font-size: 12px !important;
          fill: rgb(237, 237, 237) !important;
        }
        .radarTitle {
          font-size: 16px !important;
          fill: rgb(237, 237, 237) !important;
        }
        .radarLegendText {
          font-size: 12px !important;
          fill: rgb(237, 237, 237) !important;
        }
        .radarCurve-0 {
          fill: rgb(31, 78, 148) !important;
          fill-opacity: 0.5 !important;
          stroke: rgb(31, 78, 148) !important;
          stroke-width: 2px !important;
        }
        .radarCurve-1 {
          fill: rgb(58, 132, 63) !important;
          fill-opacity: 0.5 !important;
          stroke: rgb(58, 132, 63) !important;
          stroke-width: 2px !important;
        }
        .radarCurve-2 {
          fill: rgb(172, 79, 35) !important;
          fill-opacity: 0.5 !important;
          stroke: rgb(172, 79, 35) !important;
          stroke-width: 2px !important;
        }
        .radarLegendBox-0 {
          fill: rgb(31, 78, 148) !important;
          fill-opacity: 0.5 !important;
          stroke: rgb(31, 78, 148) !important;
        }
        .radarLegendBox-1 {
          fill: rgb(58, 132, 63) !important;
          fill-opacity: 0.5 !important;
          stroke: rgb(58, 132, 63) !important;
        }
        .radarLegendBox-2 {
          fill: rgb(172, 79, 35) !important;
          fill-opacity: 0.5 !important;
          stroke: rgb(172, 79, 35) !important;
        }
        /* Treemap: 1:1 exact ChatGPT section fills & editorial muted leaves */
        .treemapSection { fill-opacity: 0.6 !important; }
        .treemapSection.section1 { fill: rgb(31, 78, 148) !important; stroke: rgba(31, 78, 148, 0.85) !important; }
        .treemapSection.section2 { fill: rgb(58, 132, 63) !important; stroke: rgba(58, 132, 63, 0.85) !important; }
        .treemapSection.section3 { fill: rgb(172, 79, 35) !important; stroke: rgba(172, 79, 35, 0.85) !important; }
        .treemapSection.section4 { fill: rgb(217, 163, 55) !important; stroke: rgba(217, 163, 55, 0.85) !important; }
        .treemapSection.section5 { fill: rgb(120, 73, 209) !important; stroke: rgba(120, 73, 209, 0.85) !important; }
        .treemapLeaf { fill-opacity: 0.72 !important; stroke-opacity: 0.92 !important; }
        .treemapLabel, .treemapSectionLabel, .treemapSectionValue, .treemapLeafValue {
          fill: #ededed !important;
        }
        /* Sankey: luminous gradient ribbons on dark canvas (override multiply -> normal) */
        .links g.link, g.link { mix-blend-mode: normal !important; }
        .links path { stroke-opacity: 0.56 !important; }
        .node-labels text { fill: #ededed !important; font-weight: 500; }
        /* Ishikawa: 1:1 exact ChatGPT slate-navy boxes & silver spine */
        .ishikawa-head, .ishikawa-label-box {
          fill: rgb(19, 33, 54) !important;
          stroke: rgb(175, 175, 175) !important;
          stroke-width: 1.5px !important;
        }
        .ishikawa-head-label, .ishikawa-label { fill: rgb(237, 237, 237) !important; }
        .ishikawa-arrow { fill: rgb(175, 175, 175) !important; }
        /* Packet & Architecture dark framing */
        .packetBlock { fill: #132136 !important; stroke: #1f4e94 !important; }
        .packetLabel { fill: #ededed !important; font-weight: 600; }
        .packetByte { fill: #a1a1aa !important; }
        .architecture-groups rect, rect.architecture-group {
          stroke: rgba(255, 255, 255, 0.28) !important;
          fill: rgba(255, 255, 255, 0.025) !important;
        }
      `,
    };
  }

  // Light surface counterpart for ChatGPT Native theme
  return {
    startOnLoad: false,
    securityLevel: 'loose' as const,
    suppressErrorRendering: true,
    theme: 'base' as const,
    look,
    fontFamily: FONT_STACK,
    themeVariables: {
      darkMode: false,
      background: '#ffffff',
      primaryColor: '#eff6ff',
      primaryTextColor: '#1e3a8a',
      primaryBorderColor: '#93c5fd',
      secondaryColor: '#f5f3ff',
      secondaryTextColor: '#4c1d95',
      secondaryBorderColor: '#c4b5fd',
      tertiaryColor: '#f8fafc',
      tertiaryTextColor: '#0f172a',
      tertiaryBorderColor: '#cbd5e1',
      lineColor: '#64748b',
      textColor: '#0f172a',
      clusterBkg: '#f8fafc',
      clusterBorder: '#cbd5e1',
      edgeLabelBackground: '#ffffff',
      actorBkg: '#eff6ff',
      actorBorder: '#3b82f6',
      actorTextColor: '#1e3a8a',
      actorLineColor: '#94a3b8',
      signalColor: '#475569',
      signalTextColor: '#0f172a',
      noteBkgColor: '#f0fdf4',
      noteBorderColor: '#22c55e',
      noteTextColor: '#14532d',
      git0: '#2563eb',
      git1: '#16a34a',
      git2: '#c2410c',
      git3: '#ca8a04',
      git4: '#7c3aed',
      git5: '#be185d',
      gitBranchLabel0: '#ffffff',
      gitBranchLabel1: '#ffffff',
      gitBranchLabel2: '#ffffff',
      gitBranchLabel3: '#ffffff',
      pie1: '#2563eb',
      pie2: '#16a34a',
      pie3: '#ea580c',
      pie4: '#d97706',
      pie5: '#7c3aed',
      pie6: '#db2777',
      pieTitleTextColor: '#0f172a',
      pieSectionTextColor: '#ffffff',
      pieLegendTextColor: '#334155',
      pieStrokeColor: '#ffffff',
      xyChart: {
        backgroundColor: 'transparent',
        titleColor: '#0f172a',
        xAxisLabelColor: '#475569',
        xAxisTitleColor: '#334155',
        yAxisLabelColor: '#475569',
        yAxisTitleColor: '#334155',
        plotColorPalette: '#2563eb,#16a34a,#d97706,#7c3aed',
      },
      quadrant1Fill: '#eff6ff',
      quadrant2Fill: '#f0fdf4',
      quadrant3Fill: '#f8fafc',
      quadrant4Fill: '#faf5ff',
      quadrantTitleFill: '#0f172a',
      quadrantPointFill: '#2563eb',
      quadrantPointTextFill: '#0f172a',
      quadrantXAxisTextFill: '#475569',
      quadrantYAxisTextFill: '#475569',
      quadrantInternalBorderStrokeFill: '#cbd5e1',
      quadrantExternalBorderStrokeFill: '#94a3b8',
      cScale0: '#2563eb',
      cScale1: '#16a34a',
      cScale2: '#c2410c',
      cScale3: '#ca8a04',
      cScale4: '#7c3aed',
      cScale5: '#be185d',
      cScaleLabel0: '#ffffff',
      cScaleLabel1: '#ffffff',
      cScaleLabel2: '#ffffff',
      cScaleLabel3: '#ffffff',
      cScaleLabel4: '#ffffff',
      cScaleLabel5: '#ffffff',
      fontFamily: FONT_STACK,
      fontSize: '14px',
    },
    themeCSS: `
      .radarGraticule {
        fill: #94a3b8 !important;
        fill-opacity: 0.14 !important;
        stroke: #94a3b8 !important;
        stroke-width: 1px !important;
      }
      .radarAxisLine { stroke: #64748b !important; stroke-width: 1.5px !important; }
      .radarAxisLabel { font-size: 12px !important; fill: #334155 !important; }
      .radarTitle { font-size: 16px !important; fill: #0f172a !important; }
      .radarLegendText { font-size: 12px !important; fill: #334155 !important; }
      .radarCurve-0 { fill: rgba(37, 99, 235, 0.28) !important; stroke: #2563eb !important; stroke-width: 2px !important; }
      .radarCurve-1 { fill: rgba(22, 163, 74, 0.26) !important; stroke: #16a34a !important; stroke-width: 2px !important; }
      .radarLegendBox-0 { fill: rgba(37, 99, 235, 0.35) !important; stroke: #2563eb !important; }
      .radarLegendBox-1 { fill: rgba(22, 163, 74, 0.35) !important; stroke: #16a34a !important; }
      .treemapSection { fill-opacity: 0.18 !important; }
      .treemapSection.section1 { fill: #2563eb !important; stroke: #93c5fd !important; }
      .treemapSection.section2 { fill: #16a34a !important; stroke: #86efac !important; }
      .treemapSection.section3 { fill: #ea580c !important; stroke: #fdba74 !important; }
      .treemapSection.section4 { fill: #ca8a04 !important; stroke: #fde047 !important; }
      .treemapSection.section5 { fill: #7c3aed !important; stroke: #c4b5fd !important; }
      .treemapLeaf { fill-opacity: 0.25 !important; stroke-opacity: 0.75 !important; }
      .treemapLabel, .treemapSectionLabel, .treemapSectionValue, .treemapLeafValue {
        fill: #0f172a !important;
      }
      .packetBlock { fill: #eff6ff !important; stroke: #3b82f6 !important; }
      .packetLabel { fill: #1e3a8a !important; font-weight: 600; }
      .packetByte { fill: #475569 !important; }
      .node-labels text { fill: #0f172a !important; font-weight: 500; }
    `,
  };
}
