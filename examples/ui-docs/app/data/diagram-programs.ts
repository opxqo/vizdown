import { DIAGRAM_PRESETS, serializeSpecToOpenUI } from './diagram-presets';
import type { OpenUIProgram } from './openui-programs';

export const DIAGRAM_PROGRAMS: Record<string, OpenUIProgram> = Object.fromEntries(
  DIAGRAM_PRESETS.map((preset) => [
    preset.id,
    {
      id: preset.id,
      title: `${preset.index}. ${preset.nameEn}`,
      note: preset.noteEn,
      code: serializeSpecToOpenUI(preset.spec),
    },
  ]),
);
