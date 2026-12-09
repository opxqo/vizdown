export type DiagramThemeId =
  | 'auto'
  | 'dark-saas'
  | 'light-minimal'
  | 'academic-mono'
  | 'blueprint'
  | 'cyberpunk-neon'
  | 'glassmorphism'
  | 'editorial-minimal'
  | 'muted-pastel';

export type ResolvedThemeId = Exclude<DiagramThemeId, 'auto'>;
export type DiagramTone = 'neutral' | 'blue' | 'purple' | 'green' | 'amber' | 'rose';
export type EdgeStyle = 'orthogonal' | 'bezier' | 'straight';

export interface DiagramStyleOverrides {
  theme?: DiagramThemeId;
  primaryColor?: string;
  radius?: number;
  fillOpacity?: number;
  strokeWidth?: number;
  edgeStyle?: EdgeStyle;
}

export interface DiagramThemeTokens {
  id: ResolvedThemeId;
  nameZh: string;
  nameEn: string;
  isDark: boolean;
  bg: string;
  bgSecondary?: string;
  cardBorder: string;
  ink: string;
  muted: string;
  connector: string;
  groupFill: string;
  groupFillOpacity: number;
  groupStroke: string;
  radius: number;
  fillOpacity: number;
  strokeWidth: number;
  gridColor?: string;
  gridOpacity?: number;
  glow?: boolean;
  tones: Record<DiagramTone, { fill: string; stroke: string; accentTitle?: boolean }>;
}

export const DIAGRAM_THEMES: Record<ResolvedThemeId, DiagramThemeTokens> = {
  'dark-saas': {
    id: 'dark-saas',
    nameZh: '深色软件风格',
    nameEn: 'Dark SaaS',
    isDark: true,
    bg: '#111113',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    ink: '#e4e4e7',
    muted: '#a1a1aa',
    connector: '#94a3b8',
    groupFill: '#64748b',
    groupFillOpacity: 0.04,
    groupStroke: '#94a3b8',
    radius: 8,
    fillOpacity: 0.09,
    strokeWidth: 1.2,
    tones: {
      neutral: { fill: '#94a3b8', stroke: '#94a3b8' },
      blue: { fill: '#3b82f6', stroke: '#3b82f6', accentTitle: true },
      purple: { fill: '#8b5cf6', stroke: '#8b5cf6' },
      green: { fill: '#10b981', stroke: '#10b981' },
      amber: { fill: '#f59e0b', stroke: '#f59e0b' },
      rose: { fill: '#f43f5e', stroke: '#f43f5e' },
    },
  },
  'light-minimal': {
    id: 'light-minimal',
    nameZh: '浅色极简风格',
    nameEn: 'Light Minimal',
    isDark: false,
    bg: '#fafafa',
    cardBorder: 'rgba(0, 0, 0, 0.10)',
    ink: '#27272a',
    muted: '#71717a',
    connector: '#a1a1aa',
    groupFill: '#71717a',
    groupFillOpacity: 0.035,
    groupStroke: '#a1a1aa',
    radius: 8,
    fillOpacity: 0.06,
    strokeWidth: 1.2,
    tones: {
      neutral: { fill: '#a1a1aa', stroke: '#a1a1aa' },
      blue: { fill: '#2563eb', stroke: '#2563eb', accentTitle: true },
      purple: { fill: '#7c3aed', stroke: '#7c3aed' },
      green: { fill: '#059669', stroke: '#059669' },
      amber: { fill: '#d97706', stroke: '#d97706' },
      rose: { fill: '#e11d48', stroke: '#e11d48' },
    },
  },
  'academic-mono': {
    id: 'academic-mono',
    nameZh: '黑白学术风格',
    nameEn: 'Academic Monochrome',
    isDark: false,
    bg: '#ffffff',
    cardBorder: '#d4d4d4',
    ink: '#171717',
    muted: '#737373',
    connector: '#525252',
    groupFill: '#525252',
    groupFillOpacity: 0.02,
    groupStroke: '#525252',
    radius: 1,
    fillOpacity: 0.03,
    strokeWidth: 1.15,
    tones: {
      neutral: { fill: '#525252', stroke: '#525252' },
      blue: { fill: '#171717', stroke: '#171717', accentTitle: true },
      purple: { fill: '#737373', stroke: '#525252' },
      green: { fill: '#404040', stroke: '#404040' },
      amber: { fill: '#525252', stroke: '#525252' },
      rose: { fill: '#262626', stroke: '#262626' },
    },
  },
  blueprint: {
    id: 'blueprint',
    nameZh: '工程蓝图风格',
    nameEn: 'Engineering Blueprint',
    isDark: true,
    bg: '#0c2340',
    cardBorder: 'rgba(96, 165, 250, 0.35)',
    ink: '#dbeafe',
    muted: '#93c5fd',
    connector: '#60a5fa',
    groupFill: '#38bdf8',
    groupFillOpacity: 0.05,
    groupStroke: '#60a5fa',
    radius: 3,
    fillOpacity: 0.1,
    strokeWidth: 1.15,
    gridColor: '#60a5fa',
    gridOpacity: 0.11,
    tones: {
      neutral: { fill: '#60a5fa', stroke: '#60a5fa' },
      blue: { fill: '#38bdf8', stroke: '#38bdf8', accentTitle: true },
      purple: { fill: '#818cf8', stroke: '#818cf8' },
      green: { fill: '#34d399', stroke: '#34d399' },
      amber: { fill: '#fbbf24', stroke: '#fbbf24' },
      rose: { fill: '#fb7185', stroke: '#fb7185' },
    },
  },
  'cyberpunk-neon': {
    id: 'cyberpunk-neon',
    nameZh: '霓虹科技风格',
    nameEn: 'Cyberpunk Neon',
    isDark: true,
    bg: '#090817',
    cardBorder: 'rgba(129, 140, 248, 0.35)',
    ink: '#f5f3ff',
    muted: '#a5b4fc',
    connector: '#818cf8',
    groupFill: '#818cf8',
    groupFillOpacity: 0.06,
    groupStroke: '#818cf8',
    radius: 5,
    fillOpacity: 0.12,
    strokeWidth: 1.3,
    glow: true,
    tones: {
      neutral: { fill: '#818cf8', stroke: '#818cf8' },
      blue: { fill: '#22d3ee', stroke: '#22d3ee', accentTitle: true },
      purple: { fill: '#e879f9', stroke: '#e879f9' },
      green: { fill: '#4ade80', stroke: '#4ade80' },
      amber: { fill: '#facc15', stroke: '#facc15' },
      rose: { fill: '#fb7185', stroke: '#fb7185' },
    },
  },
  glassmorphism: {
    id: 'glassmorphism',
    nameZh: '玻璃拟态风格',
    nameEn: 'Glassmorphism',
    isDark: true,
    bg: '#1c2438',
    bgSecondary: '#26314c',
    cardBorder: 'rgba(203, 213, 225, 0.28)',
    ink: '#f8fafc',
    muted: '#cbd5e1',
    connector: '#cbd5e1',
    groupFill: '#e2e8f0',
    groupFillOpacity: 0.08,
    groupStroke: '#cbd5e1',
    radius: 12,
    fillOpacity: 0.19,
    strokeWidth: 1.15,
    tones: {
      neutral: { fill: '#cbd5e1', stroke: '#cbd5e1' },
      blue: { fill: '#93c5fd', stroke: '#93c5fd', accentTitle: true },
      purple: { fill: '#c4b5fd', stroke: '#c4b5fd' },
      green: { fill: '#6ee7b7', stroke: '#6ee7b7' },
      amber: { fill: '#fde68a', stroke: '#fde68a' },
      rose: { fill: '#fda4af', stroke: '#fda4af' },
    },
  },
  'editorial-minimal': {
    id: 'editorial-minimal',
    nameZh: '暖色编辑风格',
    nameEn: 'Editorial Minimal',
    isDark: false,
    bg: '#f6f2e9',
    cardBorder: '#dcd4c6',
    ink: '#3f3c36',
    muted: '#82796c',
    connector: '#a8a29e',
    groupFill: '#a8a29e',
    groupFillOpacity: 0.06,
    groupStroke: '#a8a29e',
    radius: 4,
    fillOpacity: 0.1,
    strokeWidth: 1.15,
    tones: {
      neutral: { fill: '#a8a29e', stroke: '#a8a29e' },
      blue: { fill: '#727e65', stroke: '#727e65', accentTitle: true },
      purple: { fill: '#b08968', stroke: '#b08968' },
      green: { fill: '#5f7a61', stroke: '#5f7a61' },
      amber: { fill: '#c08552', stroke: '#c08552' },
      rose: { fill: '#a86454', stroke: '#a86454' },
    },
  },
  'muted-pastel': {
    id: 'muted-pastel',
    nameZh: '低饱和莫兰迪风格',
    nameEn: 'Muted Pastel',
    isDark: false,
    bg: '#f2f4f3',
    cardBorder: '#d7dedc',
    ink: '#344054',
    muted: '#717b82',
    connector: '#94a3b8',
    groupFill: '#94a3b8',
    groupFillOpacity: 0.08,
    groupStroke: '#94a3b8',
    radius: 11,
    fillOpacity: 0.17,
    strokeWidth: 1.15,
    tones: {
      neutral: { fill: '#94a3b8', stroke: '#94a3b8' },
      blue: { fill: '#6c8f9b', stroke: '#6c8f9b', accentTitle: true },
      purple: { fill: '#9a8cae', stroke: '#9a8cae' },
      green: { fill: '#6f9c88', stroke: '#6f9c88' },
      amber: { fill: '#b89b72', stroke: '#b89b72' },
      rose: { fill: '#b8828a', stroke: '#b8828a' },
    },
  },
};

export const THEME_LIST: DiagramThemeTokens[] = Object.values(DIAGRAM_THEMES);

export interface ResolvedDiagramStyle {
  tokens: DiagramThemeTokens;
  radius: number;
  fillOpacity: number;
  strokeWidth: number;
  edgeStyle: EdgeStyle;
  primaryColor?: string;
}

export function resolveDiagramStyle(
  overrides: DiagramStyleOverrides | undefined,
  surfaceMode: 'light' | 'dark',
): ResolvedDiagramStyle {
  const requested = overrides?.theme ?? 'auto';
  const resolvedId: ResolvedThemeId =
    requested === 'auto'
      ? surfaceMode === 'dark'
        ? 'dark-saas'
        : 'light-minimal'
      : requested in DIAGRAM_THEMES
        ? (requested as ResolvedThemeId)
        : surfaceMode === 'dark'
          ? 'dark-saas'
          : 'light-minimal';

  const base = DIAGRAM_THEMES[resolvedId];
  const primary = overrides?.primaryColor;
  const tokens: DiagramThemeTokens = primary
    ? {
        ...base,
        tones: {
          ...base.tones,
          blue: { fill: primary, stroke: primary, accentTitle: true },
        },
      }
    : base;

  return {
    tokens,
    radius: overrides?.radius ?? tokens.radius,
    fillOpacity: overrides?.fillOpacity ?? tokens.fillOpacity,
    strokeWidth: overrides?.strokeWidth ?? tokens.strokeWidth,
    edgeStyle: overrides?.edgeStyle ?? 'orthogonal',
    primaryColor: primary,
  };
}

export function toneColor(
  style: ResolvedDiagramStyle,
  tone?: string,
): { fill: string; stroke: string; titleFill: string; fillOpacity: number } {
  const key: DiagramTone =
    tone && tone in style.tokens.tones ? (tone as DiagramTone) : 'neutral';
  const entry = style.tokens.tones[key];
  return {
    fill: entry.fill,
    stroke: entry.stroke,
    titleFill: entry.accentTitle ? entry.stroke : style.tokens.ink,
    fillOpacity: style.fillOpacity,
  };
}
