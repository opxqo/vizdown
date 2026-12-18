import { Check, Copy, RotateCcw, SquarePen } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { DIAGRAM_PRESETS } from '@/data/diagram-presets';
import { localizePath } from '@/lib/i18n';
import { useLocale } from '@/lib/messages';
import type { DiagramSpec, DiagramThemeId, EdgeStyle } from '@vizdown/spec';
import {
  DIAGRAM_THEME_LIST as THEME_LIST,
  DIAGRAM_THEMES,
  SemanticDiagramRenderer,
} from '@vizdown/react/extensions';

const PRESET_COLORS = [
  { labelZh: '蓝色', labelEn: 'Blue', hex: '#3b82f6' },
  { labelZh: '紫色', labelEn: 'Purple', hex: '#8b5cf6' },
  { labelZh: '绿色', labelEn: 'Emerald', hex: '#10b981' },
  { labelZh: '琥珀', labelEn: 'Amber', hex: '#f59e0b' },
  { labelZh: '玫红', labelEn: 'Rose', hex: '#f43f5e' },
  { labelZh: '青色', labelEn: 'Cyan', hex: '#06b6d4' },
];

const STUDIO_DEFAULT = {
  presetId: DIAGRAM_PRESETS[0].id,
  theme: 'dark-saas' as DiagramThemeId,
  primaryColor: '#3b82f6',
  radius: 8,
  fillOpacity: 0.09,
  strokeWidth: 1.2,
  edgeStyle: 'orthogonal' as EdgeStyle,
};

export function DiagramStudio() {
  const locale = useLocale();
  const isZh = locale === 'zh';

  const [presetId, setPresetId] = useState<string>(STUDIO_DEFAULT.presetId);
  const [theme, setTheme] = useState<DiagramThemeId>(STUDIO_DEFAULT.theme);
  const [primaryColor, setPrimaryColor] = useState(STUDIO_DEFAULT.primaryColor);
  const [radius, setRadius] = useState(STUDIO_DEFAULT.radius);
  const [fillOpacity, setFillOpacity] = useState(STUDIO_DEFAULT.fillOpacity);
  const [strokeWidth, setStrokeWidth] = useState(STUDIO_DEFAULT.strokeWidth);
  const [edgeStyle, setEdgeStyle] = useState<EdgeStyle>(STUDIO_DEFAULT.edgeStyle);
  const [copied, setCopied] = useState(false);

  const preset = useMemo(
    () => DIAGRAM_PRESETS.find((p) => p.id === presetId) ?? DIAGRAM_PRESETS[0],
    [presetId],
  );

  const liveSpec: DiagramSpec = useMemo(
    () => ({
      ...preset.spec,
      options: {
        ...preset.spec.options,
        title: isZh ? `${preset.index}. ${preset.nameZh}` : `${preset.index}. ${preset.nameEn}`,
        theme,
        primaryColor,
        radius,
        fillOpacity,
        strokeWidth,
        edgeStyle,
      },
    }),
    [preset, isZh, theme, primaryColor, radius, fillOpacity, strokeWidth, edgeStyle],
  );

  const styleConfig = useMemo(
    () => ({
      layout: preset.spec.layout,
      theme,
      primaryColor,
      radius,
      fillOpacity: Number(fillOpacity.toFixed(2)),
      strokeWidth: Number(strokeWidth.toFixed(1)),
      edgeStyle,
    }),
    [preset, theme, primaryColor, radius, fillOpacity, strokeWidth, edgeStyle],
  );

  const handleThemePick = (nextTheme: DiagramThemeId) => {
    setTheme(nextTheme);
    if (nextTheme !== 'auto' && nextTheme in DIAGRAM_THEMES) {
      const t = DIAGRAM_THEMES[nextTheme];
      setRadius(t.radius);
      setFillOpacity(t.fillOpacity);
      setStrokeWidth(t.strokeWidth);
      setPrimaryColor(t.tones.blue.stroke);
    }
  };

  const handleReset = () => {
    setPresetId(STUDIO_DEFAULT.presetId);
    setTheme(STUDIO_DEFAULT.theme);
    setPrimaryColor(STUDIO_DEFAULT.primaryColor);
    setRadius(STUDIO_DEFAULT.radius);
    setFillOpacity(STUDIO_DEFAULT.fillOpacity);
    setStrokeWidth(STUDIO_DEFAULT.strokeWidth);
    setEdgeStyle(STUDIO_DEFAULT.edgeStyle);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(styleConfig, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border px-4 py-3">
        <div>
          <div className="text-sm font-semibold text-fd-foreground">
            {isZh ? '矢量图样式配置器' : 'Diagram Style Studio'}
          </div>
          <div className="text-xs text-fd-muted-foreground">
            {isZh ? '统一渲染管线 · 30 种图形 × 8 套主题' : 'Unified SVG pipeline · 30 diagrams × 8 themes'}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`${localizePath('/playground', locale)}?preset=${encodeURIComponent(preset.id)}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-2.5 py-1 text-xs font-medium text-fd-primary-foreground hover:opacity-90"
          >
            <SquarePen className="size-3.5" />
            {isZh ? '在编辑器中打开' : 'Open in editor'}
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-fd-border bg-fd-background px-2.5 py-1 text-xs text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
          >
            <RotateCcw className="size-3.5" />
            {isZh ? '重置' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="border-b border-fd-border bg-fd-secondary/30 p-4 sm:p-6">
        <SemanticDiagramRenderer spec={liveSpec} />
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 text-xs sm:grid-cols-2 sm:p-5">
        <label className="flex flex-col gap-1.5">
          <span className="font-medium text-fd-muted-foreground">
            {isZh ? '图形示例（统一语义标准）' : 'Diagram preset (unified spec)'}
          </span>
          <select
            value={presetId}
            onChange={(e) => setPresetId(e.target.value)}
            className="h-8 rounded-lg border border-fd-border bg-fd-background px-2.5 text-xs font-medium text-fd-foreground outline-none focus:ring-2 focus:ring-fd-ring"
          >
            {DIAGRAM_PRESETS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.index}. {isZh ? item.nameZh : item.nameEn}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-medium text-fd-muted-foreground">
            {isZh ? '视觉设计主题' : 'Visual theme'}
          </span>
          <select
            value={theme}
            onChange={(e) => handleThemePick(e.target.value as DiagramThemeId)}
            className="h-8 rounded-lg border border-fd-border bg-fd-background px-2.5 text-xs font-medium text-fd-foreground outline-none focus:ring-2 focus:ring-fd-ring"
          >
            <option value="auto">{isZh ? '跟随站点' : 'Follow site'}</option>
            {THEME_LIST.map((t, idx) => (
              <option key={t.id} value={t.id}>
                {String(idx + 1).padStart(2, '0')}. {isZh ? t.nameZh : t.nameEn}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-fd-muted-foreground">
            {isZh ? '主题强调色' : 'Accent color'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_COLORS.map((c) => {
              const label = isZh ? c.labelZh : c.labelEn;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setPrimaryColor(c.hex)}
                  aria-label={label}
                  title={label}
                  className={`size-6 rounded-full border-2 transition-transform ${
                    primaryColor.toLowerCase() === c.hex
                      ? 'scale-110 border-fd-foreground'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
            <code className="ml-1 font-mono text-[11px] text-fd-muted-foreground">
              {primaryColor}
            </code>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-fd-muted-foreground">
            {isZh ? '连接线样式' : 'Edge style'}
          </span>
          <div className="inline-flex w-fit rounded-lg border border-fd-border bg-fd-secondary/50 p-0.5">
            {(
              [
                { id: 'orthogonal', labelZh: '正交折线', labelEn: 'Orthogonal' },
                { id: 'bezier', labelZh: '贝塞尔曲线', labelEn: 'Bezier' },
                { id: 'straight', labelZh: '直线', labelEn: 'Straight' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEdgeStyle(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                  edgeStyle === opt.id
                    ? 'bg-fd-background font-medium text-fd-foreground shadow-xs'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {isZh ? opt.labelZh : opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-fd-muted-foreground">
              {isZh ? '节点圆角' : 'Corner radius'}
            </span>
            <span className="font-mono text-fd-foreground">{radius}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={16}
            step={1}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="accent-fd-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-fd-muted-foreground">
              {isZh ? '背景填充透明度' : 'Fill opacity'}
            </span>
            <span className="font-mono text-fd-foreground">{Math.round(fillOpacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={2}
            max={28}
            step={1}
            value={Math.round(fillOpacity * 100)}
            onChange={(e) => setFillOpacity(Number(e.target.value) / 100)}
            className="accent-fd-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-fd-muted-foreground">
              {isZh ? '描边粗细' : 'Stroke width'}
            </span>
            <span className="font-mono text-fd-foreground">{strokeWidth.toFixed(1)}px</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={2.4}
            step={0.1}
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="accent-fd-primary"
          />
        </label>
      </div>

      <div className="flex items-center justify-between border-t border-fd-border bg-fd-secondary/30 px-4 py-2.5">
        <code className="truncate font-mono text-[11px] text-fd-muted-foreground">
          {JSON.stringify(styleConfig)}
        </code>
        <button
          type="button"
          onClick={handleCopyJson}
          className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-foreground hover:bg-fd-accent"
        >
          {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
          {copied
            ? isZh
              ? '已复制配置'
              : 'Copied'
            : isZh
              ? '复制样式配置'
              : 'Copy style JSON'}
        </button>
      </div>
    </div>
  );
}
