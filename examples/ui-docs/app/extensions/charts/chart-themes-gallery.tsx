import { useLocale } from '@/lib/messages';
import { InteractiveChartRenderer } from './interactive-chart';
import type { InteractiveChartSpec } from './schema';
import { CHART_THEME_META } from './themes';

const SAMPLE: InteractiveChartSpec = {
  chartType: 'groupedBar',
  data: {
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [
      { name: 'Search', values: [42, 48, 55, 61] },
      { name: 'Code', values: [30, 37, 41, 52] },
      { name: 'RAG', values: [22, 26, 33, 38] },
      { name: 'Vision', values: [12, 18, 21, 29] },
    ],
  },
  options: { height: 190, showExport: false },
};

export function ChartThemesGallery() {
  const isZh = useLocale() === 'zh';
  return (
    <div className="not-prose my-6 grid grid-cols-1 gap-4 md:grid-cols-2">
      {CHART_THEME_META.map((meta, idx) => (
        <div key={meta.id} className="flex flex-col gap-2.5 rounded-xl border border-fd-border bg-fd-card p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-fd-muted-foreground">{String(idx + 1).padStart(2, '0')}</span>
              <span className="text-sm font-semibold text-fd-foreground">{isZh ? meta.nameZh : meta.nameEn}</span>
            </div>
            <span className="rounded-md bg-fd-muted px-2 py-0.5 font-mono text-[11px] text-fd-muted-foreground">{meta.id}</span>
          </div>
          <p className="m-0 text-xs text-fd-muted-foreground">{isZh ? meta.descZh : meta.descEn}</p>
          <InteractiveChartRenderer spec={SAMPLE} themeOverride={meta.id} compact showControls={false} />
        </div>
      ))}
    </div>
  );
}
