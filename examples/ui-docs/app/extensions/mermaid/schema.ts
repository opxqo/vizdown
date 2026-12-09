import { z } from 'zod';

export const MERMAID_THEMES = [
  'chatgpt',
  'default',
  'dark',
  'forest',
  'neutral',
  'tech',
] as const;

export type MermaidThemeId = (typeof MERMAID_THEMES)[number];

export const MERMAID_LOOKS = ['classic', 'handDrawn', 'neo'] as const;

export type MermaidLook = (typeof MERMAID_LOOKS)[number];

export const mermaidOptionsSchema = z
  .object({
    title: z.string().optional().describe('Optional heading above the Mermaid diagram.'),
    caption: z.string().optional().describe('Optional explanatory caption below the diagram.'),
    theme: z
      .enum(MERMAID_THEMES)
      .optional()
      .describe('Visual theme preset (default "chatgpt", matching ChatGPT native Mermaid styling).'),
    look: z
      .enum(MERMAID_LOOKS)
      .optional()
      .describe('Rendering aesthetic: "classic", "handDrawn" (rough sketch), or "neo" (modern depth).'),
  })
  .optional();

export const mermaidDiagramPropsSchema = z.object({
  code: z.string().describe('Declarative Mermaid DSL source code (flowchart, sequenceDiagram, classDiagram, erDiagram, etc.).'),
  options: mermaidOptionsSchema.describe('Optional title, caption, theme preset, and look style.'),
});

export type MermaidOptions = NonNullable<z.infer<typeof mermaidOptionsSchema>>;
export type MermaidDiagramSpec = z.infer<typeof mermaidDiagramPropsSchema>;
