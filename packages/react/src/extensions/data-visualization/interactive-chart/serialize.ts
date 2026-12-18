import type { InteractiveChartSpec } from '@vizdown/spec';

/**
 * Serializes an InteractiveChartSpec into readable OpenUI Lang:
 *   root = InteractiveChart("bar", data, options)
 */
export function serializeChartToOpenUI(spec: InteractiveChartSpec): string {
  const hasOptions = Boolean(spec.options && Object.keys(spec.options).length > 0);
  const lines = [
    `root = InteractiveChart(${JSON.stringify(spec.chartType)}, data${hasOptions ? ', options' : ''})`,
    `data = ${toOpenUILiteral(spec.data)}`,
  ];
  if (hasOptions) lines.push(`options = ${toOpenUILiteral(spec.options)}`);
  return lines.join('\n');
}

export function toOpenUILiteral(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `[${value.map(toOpenUILiteral).join(', ')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
    return `{${entries.map(([k, v]) => `${k}: ${toOpenUILiteral(v)}`).join(', ')}}`;
  }
  return 'null';
}
