import { serializeChartToOpenUI } from '@/extensions/charts/serialize';
import { CHART_PRESETS } from './chart-presets';

export interface ChartDemoProgram {
  id: string;
  title: string;
  note: string;
  code: string;
  codeZh: string;
}

export const CHART_PROGRAMS: Record<string, ChartDemoProgram> = Object.fromEntries(
  CHART_PRESETS.map((p) => [
    p.id,
    { id: p.id, title: `${p.index}. ${p.nameEn}`, note: '', code: serializeChartToOpenUI(p.spec), codeZh: serializeChartToOpenUI(p.specZh) },
  ]),
);

export const CHART_ZH_TITLES: Record<string, { title: string; note: string }> = Object.fromEntries(
  CHART_PRESETS.map((p) => [p.id, { title: `${p.index}. ${p.nameZh}`, note: '' }]),
);
