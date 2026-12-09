import { useLocale } from '@/lib/messages';
import { MermaidDiagramRenderer } from './mermaid-diagram';
import { MERMAID_GALLERY_PRESETS } from './themes';

const SAMPLE_FLOW = `flowchart TD
    U[User Request] --> A{Agent Planner}
    A -->|Tool| M[MCP Tool]
    A -->|Direct| L[LLM Answer]`;

export function MermaidThemesGallery() {
  const locale = useLocale();
  const isZh = locale === 'zh';

  return (
    <div className="my-6 grid grid-cols-1 gap-4 md:grid-cols-2">
      {MERMAID_GALLERY_PRESETS.map((preset, idx) => (
        <div
          key={preset.id}
          className="flex flex-col gap-2.5 rounded-xl border border-fd-border bg-fd-card p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-fd-muted-foreground">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh ? preset.nameZh : preset.nameEn}
              </span>
            </div>
            <span className="rounded-md bg-fd-muted px-2 py-0.5 font-mono text-[11px] text-fd-muted-foreground">
              {preset.look === 'classic' ? preset.theme : preset.look}
            </span>
          </div>
          <p className="m-0 text-xs text-fd-muted-foreground">
            {isZh ? preset.descZh : preset.descEn}
          </p>
          <MermaidDiagramRenderer
            spec={{
              code: SAMPLE_FLOW,
              options: {
                theme: preset.theme,
                look: preset.look,
              },
            }}
            forceMode={preset.forceSurface}
            compact
            showControls={false}
          />
        </div>
      ))}
    </div>
  );
}
