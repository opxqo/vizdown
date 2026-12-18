import { DIAGRAM_LAYOUTS, type DiagramSpec } from './schema.js';

export interface DiagramCheck {
  /** Has a known layout and at least one node, so it can be drawn. */
  drawable: boolean;
  /** No nodes at all. */
  empty: boolean;
  /** Problems that make a finished diagram invalid; empty when it is fine. */
  problems: string[];
}

/** T011 display states for SemanticDiagram. Messages are short and in English, like schema errors. */
export function checkDiagram(spec: Partial<DiagramSpec> | null | undefined): DiagramCheck {
  const nodes = Array.isArray(spec?.nodes) ? spec!.nodes.filter((n) => n && typeof n.id === 'string') : [];
  const knownLayout = (DIAGRAM_LAYOUTS as readonly string[]).includes(spec?.layout as string);
  const problems: string[] = [];
  if (!knownLayout) problems.push(`unknown layout "${spec?.layout ?? ''}"`);
  const ids = new Set<string>([...nodes.map((n) => n.id), ...(spec?.groups ?? []).filter(Boolean).map((g) => g.id)]);
  for (const e of spec?.edges ?? []) {
    if (!e) continue;
    const missing = [e.from, e.to].filter((id) => !ids.has(id));
    if (missing.length > 0) problems.push(`edge ${e.from} → ${e.to} points at a missing node "${missing[0]}"`);
  }
  return { drawable: knownLayout && nodes.length > 0, empty: nodes.length === 0, problems };
}
