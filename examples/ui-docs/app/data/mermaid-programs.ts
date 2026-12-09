import { MERMAID_PRESETS, serializeMermaidToOpenUI } from './mermaid-presets';

export interface MermaidDemoProgram {
  id: string;
  title: string;
  note: string;
  code: string;
}

export const MERMAID_PROGRAMS: Record<string, MermaidDemoProgram> = Object.fromEntries(
  MERMAID_PRESETS.map((p) => [
    p.id,
    {
      id: p.id,
      title: `${p.index}. ${p.nameEn}`,
      note: p.noteEn,
      code: serializeMermaidToOpenUI(p.spec),
    },
  ]),
);

export const MERMAID_ZH_TITLES: Record<string, { title: string; note: string }> = Object.fromEntries(
  MERMAID_PRESETS.map((p) => [
    p.id,
    {
      title: `${p.index}. ${p.nameZh}`,
      note: p.noteZh,
    },
  ]),
);
