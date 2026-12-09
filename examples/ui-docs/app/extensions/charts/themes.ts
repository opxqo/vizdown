import type { ChartThemeId } from './schema';

export type Surface = 'light' | 'dark';

export interface ChartTokens {
  surface: Surface;
  bg: string;
  border: string;
  ink: string;
  muted: string;
  axis: string;
  grid: string;
  tooltipBg: string;
  tooltipBorder: string;
  controlBg: string;
  controlBorder: string;
  palette: string[];
  /** Sequential scale for heatmap / calendar (low → high). */
  sequential: [string, string];
  positive: string;
  negative: string;
}

/** ChatGPT-measured editorial palette (dark) and its crisp light counterpart. */
const CHATGPT_DARK = ['#1f4e94', '#3a843f', '#ac4f23', '#d9a337', '#7849d1', '#ab4f7a'];
const CHATGPT_LIGHT = ['#2563eb', '#16a34a', '#ea580c', '#d97706', '#7c3aed', '#db2777'];

const PALETTES: Record<ChartThemeId, Record<Surface, string[]>> = {
  chatgpt: { dark: CHATGPT_DARK, light: CHATGPT_LIGHT },
  editorial: {
    dark: ['#c8553d', '#2a9d8f', '#e9c46a', '#8ab17d', '#6d8ec7', '#b07ba8'],
    light: ['#b23a26', '#1f7a70', '#c49a1d', '#5f8a4f', '#3f64a8', '#8f4f86'],
  },
  mono: {
    dark: ['#e5e5e5', '#a3a3a3', '#737373', '#525252', '#d4d4d4', '#8a8a8a'],
    light: ['#171717', '#525252', '#8a8a8a', '#b5b5b5', '#3a3a3a', '#6b6b6b'],
  },
  vibrant: {
    dark: ['#4f8cff', '#2fd38a', '#ff7a45', '#ffc53d', '#b37feb', '#ff5c93'],
    light: ['#1d6bff', '#0fb36b', '#f5541c', '#f0a500', '#8b4fe0', '#ec2f74'],
  },
  academic: {
    dark: ['#5b8fd1', '#e07b39', '#5fae5b', '#d35454', '#9d7cc9', '#8c6a5a'],
    light: ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b'],
  },
};

export const CHART_THEME_META: Array<{
  id: ChartThemeId;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
}> = [
  {
    id: 'chatgpt',
    nameZh: '对话原生',
    nameEn: 'ChatGPT Native',
    descZh: '深钴蓝、森林绿、赤陶橙等 6 色实测主色板，克制的细网格与磨砂浮层。',
    descEn: 'Measured six-color palette — cobalt, forest, terracotta — with hairline grids and frosted tooltips.',
  },
  {
    id: 'editorial',
    nameZh: '杂志编辑',
    nameEn: 'Editorial',
    descZh: '朱砂、青绿与芥末黄，适合报道与长文配图。',
    descEn: 'Vermilion, teal and mustard tones for reporting and long-form articles.',
  },
  {
    id: 'mono',
    nameZh: '单色灰阶',
    nameEn: 'Monochrome',
    descZh: '纯灰阶层次，适合打印与正式报告。',
    descEn: 'Pure grayscale steps for print and formal reports.',
  },
  {
    id: 'vibrant',
    nameZh: '明亮活力',
    nameEn: 'Vibrant',
    descZh: '高饱和亮色，适合产品看板与演示。',
    descEn: 'High-saturation hues for product dashboards and demos.',
  },
  {
    id: 'academic',
    nameZh: '学术论文',
    nameEn: 'Academic',
    descZh: '经典科研配色，系列之间对比清晰。',
    descEn: 'Classic scientific palette with clearly separated series.',
  },
];

export function resolveChartTokens(theme: ChartThemeId, surface: Surface): ChartTokens {
  const palette = (PALETTES[theme] ?? PALETTES.chatgpt)[surface];
  if (surface === 'dark') {
    return {
      surface,
      bg: '#141414',
      border: 'rgba(255,255,255,0.1)',
      ink: '#ededed',
      muted: '#a1a1aa',
      axis: '#a1a1aa',
      grid: 'rgba(255,255,255,0.06)',
      tooltipBg: 'rgba(28,28,30,0.92)',
      tooltipBorder: 'rgba(255,255,255,0.12)',
      controlBg: 'rgba(255,255,255,0.04)',
      controlBorder: 'rgba(255,255,255,0.12)',
      palette,
      sequential: ['#1c2230', palette[0] === '#e5e5e5' ? '#e5e5e5' : '#5b8def'],
      positive: '#3a843f',
      negative: '#c2502e',
    };
  }
  return {
    surface,
    bg: '#ffffff',
    border: 'rgba(0,0,0,0.1)',
    ink: '#0d0d0d',
    muted: '#5d5d5d',
    axis: '#6b6b6b',
    grid: 'rgba(0,0,0,0.07)',
    tooltipBg: 'rgba(255,255,255,0.96)',
    tooltipBorder: 'rgba(0,0,0,0.1)',
    controlBg: 'rgba(0,0,0,0.02)',
    controlBorder: 'rgba(0,0,0,0.12)',
    palette,
    sequential: ['#eef3fc', palette[0] === '#171717' ? '#171717' : '#1d4ed8'],
    positive: '#16a34a',
    negative: '#dc2626',
  };
}

/** Mixes a hex color with alpha, returning rgba(). */
export function withAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
