import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { DiagramStudio } from '@/extensions/diagram/diagram-studio';
import { DiagramThemesGallery } from '@/extensions/diagram/diagram-themes-gallery';
import { MermaidThemesGallery } from '@/extensions/mermaid/mermaid-themes-gallery';
import { ChartThemesGallery } from '@/extensions/charts/chart-themes-gallery';
import { LibraryStats, OpenUIPreview } from './openui-preview';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    OpenUIPreview,
    LibraryStats,
    DiagramStudio,
    DiagramThemesGallery,
    MermaidThemesGallery,
    ChartThemesGallery,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
