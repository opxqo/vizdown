import type { DiagramSpec } from '@vizdown/spec';
import { DIAGRAM_THEME_LIST as THEME_LIST, SemanticDiagramRenderer } from '@vizdown/react/extensions';
import { useLocale } from '@/lib/messages';

const SAMPLE_SPEC_ZH: DiagramSpec = {
  layout: 'hierarchy',
  nodes: [
    { id: 'ui', label: '用户界面', sub: '前端展示', tone: 'neutral' },
    { id: 'rt', label: '智能体运行时', tone: 'blue' },
    { id: 'm', label: '模型', tone: 'purple' },
    { id: 't', label: '工具', tone: 'purple' },
    { id: 'mem', label: '记忆', tone: 'purple' },
  ],
  edges: [
    { from: 'ui', to: 'rt', arrow: 'end' },
    { from: 'rt', to: 'm', arrow: 'none' },
    { from: 'rt', to: 't', arrow: 'none' },
    { from: 'rt', to: 'mem', arrow: 'none' },
  ],
};

const SAMPLE_SPEC_EN: DiagramSpec = {
  layout: 'hierarchy',
  nodes: [
    { id: 'ui', label: 'User Interface', sub: 'Frontend', tone: 'neutral' },
    { id: 'rt', label: 'Agent Runtime', tone: 'blue' },
    { id: 'm', label: 'Model', tone: 'purple' },
    { id: 't', label: 'Tools', tone: 'purple' },
    { id: 'mem', label: 'Memory', tone: 'purple' },
  ],
  edges: [
    { from: 'ui', to: 'rt', arrow: 'end' },
    { from: 'rt', to: 'm', arrow: 'none' },
    { from: 'rt', to: 't', arrow: 'none' },
    { from: 'rt', to: 'mem', arrow: 'none' },
  ],
};

export function DiagramThemesGallery() {
  const locale = useLocale();
  const isZh = locale === 'zh';
  const baseSpec = isZh ? SAMPLE_SPEC_ZH : SAMPLE_SPEC_EN;

  return (
    <div className="not-prose my-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      {THEME_LIST.map((theme, idx) => (
        <div
          key={theme.id}
          className="overflow-hidden rounded-2xl border border-fd-border bg-fd-card p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-fd-foreground">
              {String(idx + 1).padStart(2, '0')}. {isZh ? theme.nameZh : theme.nameEn}
            </div>
            <code className="rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-[11px] text-fd-muted-foreground">
              {theme.id}
            </code>
          </div>
          <SemanticDiagramRenderer
            spec={{ ...baseSpec, options: { theme: theme.id } }}
            compact
          />
        </div>
      ))}
    </div>
  );
}
