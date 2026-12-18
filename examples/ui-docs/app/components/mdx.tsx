import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { DiagramStudio } from '@/extensions/diagrams/semantic-diagram/diagram-studio';
import { DiagramThemesGallery } from '@/extensions/diagrams/semantic-diagram/diagram-themes-gallery';
import { MermaidThemesGallery } from '@/extensions/diagrams/mermaid-diagram/mermaid-themes-gallery';
import { ChartThemesGallery } from '@/extensions/data-visualization/interactive-chart/chart-themes-gallery';
import { LibraryStats, OpenUIPreview } from './openui-preview';
import { ComponentExamples, ComponentHeader, ExtensionCatalog, StatusBadge, StatusLegend } from './extension-catalog';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    OpenUIPreview,
    LibraryStats,
    DiagramStudio,
    DiagramThemesGallery,
    MermaidThemesGallery,
    ChartThemesGallery,
    ComponentHeader,
    ComponentExamples,
    ExtensionCatalog,
    StatusBadge,
    StatusLegend,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
