import type { ChartThemeId } from '@vizdown/spec';

export type Surface = 'light' | 'dark';

export interface ChartTokens {
  theme: ChartThemeId;
  surface: Surface;
  /** Stage background behind bare charts (used for slice gaps). */
  bg: string;
  /** Card chrome for card-style widgets (area, heatmap, donut, dashboard…). */
  cardBg: string;
  cardBorder: string;
  ink: string;
  muted: string;
  /** Native (Recharts-style) numeric tick color. */
  tick: string;
  /** Native (Recharts-style) dashed grid color. */
  grid: string;
  tooltipBg: string;
  tooltipShadow: string;
  controlBg: string;
  controlActive: string;
  /** Palette for the 11 native interactive charts. */
  palette: string[];
  /** Palette for extended / vector charts (12–41). */
  vivid: string[];
  positive: string;
  negative: string;
  warning: string;
}

/**
 * ChatGPT measured palettes.
 * - Native charts (Recharts) use the muted editorial colors read from the DOM.
 * - Extended charts use the Tailwind-500 family the vector widgets are drawn with.
 */
const CHATGPT_DARK = ['#1f4e94', '#3a843f', '#ac4f23', '#d9a337', '#7849d1', '#ab4f7a'];
const CHATGPT_LIGHT = ['#2563eb', '#16a34a', '#ea580c', '#d97706', '#7c3aed', '#db2777'];
const CHATGPT_VIVID = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#14b8a6', '#6366f1', '#64748b', '#94a3b8'];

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
    descZh: '原生图表用深钴蓝、森林绿、赤陶橙等实测色；扩展图表用半透明填充加同色描边。',
    descEn: 'Measured cobalt, forest and terracotta for native charts; translucent fills with matching strokes for extended charts.',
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
  const id: ChartThemeId = PALETTES[theme] ? theme : 'chatgpt';
  const palette = PALETTES[id][surface];
  const vivid = id === 'chatgpt' ? CHATGPT_VIVID : [...palette, '#64748b', '#94a3b8'];
  if (surface === 'dark') {
    return {
      theme: id,
      surface,
      bg: '#141414',
      cardBg: '#212121',
      cardBorder: 'rgba(255,255,255,0.15)',
      ink: '#ededed',
      muted: '#afafaf',
      tick: '#666666',
      grid: 'rgba(255,255,255,0.05)',
      tooltipBg: '#303030',
      tooltipShadow: '0 4px 8px -2px rgba(0,0,0,0.1), 0 0 0 1px rgba(255,255,255,0.05)',
      controlBg: 'rgba(255,255,255,0.06)',
      controlActive: 'rgba(255,255,255,0.12)',
      palette,
      vivid,
      positive: '#04b84c',
      negative: '#ef4444',
      warning: '#f59e0b',
    };
  }
  return {
    theme: id,
    surface,
    bg: '#ffffff',
    cardBg: '#ffffff',
    cardBorder: 'rgba(0,0,0,0.1)',
    ink: '#0d0d0d',
    muted: '#5d5d5d',
    tick: '#666666',
    grid: 'rgba(0,0,0,0.06)',
    tooltipBg: '#ffffff',
    tooltipShadow: '0 4px 12px -2px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)',
    controlBg: 'rgba(0,0,0,0.04)',
    controlActive: 'rgba(0,0,0,0.08)',
    palette,
    vivid,
    positive: '#00a240',
    negative: '#dc2626',
    warning: '#d97706',
  };
}

/** Mixes a hex color with alpha, returning rgba(). */
export function withAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
