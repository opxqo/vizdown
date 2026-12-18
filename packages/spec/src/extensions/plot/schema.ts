import { z } from 'zod';
import { firstIssue, isNil, isObject, label, num, unit, type Checked } from '../spec-check.js';

export const MAX_LAYERS = 3;
export const MAX_ROWS = 500;

const cell = z.union([z.string().max(200), num, z.boolean(), z.null()]);
const row = z.record(z.string().max(64), cell);
const field = z.string().min(1).max(64);

export const plotLayerSchema = z
  .strictObject({
    mark: z.enum(['line', 'area', 'point', 'rule']).describe('rule draws a horizontal threshold at the y value.'),
    data: z.array(row).max(MAX_ROWS).describe(`Row objects, at most ${MAX_ROWS}.`),
    x: field.optional().describe('Row field for the x axis (not used by rule).'),
    y: field.describe('Row field for the y axis.'),
    xType: z.enum(['number', 'category']).optional().describe('Default number.'),
    role: z.enum(['highlight']).optional().describe('highlight marks the current point, e.g. a slider position.'),
  })
  .superRefine((layer, ctx) => {
    if (layer.mark !== 'rule' && !layer.x) {
      ctx.addIssue({ code: 'custom', message: `${layer.mark} needs an x field`, path: ['x'] });
    }
    const xIsCategory = layer.xType === 'category';
    for (const [i, r] of layer.data.entries()) {
      const y = r[layer.y];
      if (!(layer.y in r)) {
        ctx.addIssue({ code: 'custom', message: `row ${i} has no "${layer.y}"`, path: ['data', i] });
        return;
      }
      if (typeof y !== 'number') {
        ctx.addIssue({ code: 'custom', message: `"${layer.y}" must be a number (row ${i})`, path: ['data', i, layer.y] });
        return;
      }
      if (!layer.x || layer.mark === 'rule') continue;
      const x = r[layer.x];
      if (!(layer.x in r)) {
        ctx.addIssue({ code: 'custom', message: `row ${i} has no "${layer.x}"`, path: ['data', i] });
        return;
      }
      if (xIsCategory ? typeof x !== 'string' && typeof x !== 'number' : typeof x !== 'number') {
        const kind = xIsCategory ? 'a string or number' : 'a number';
        ctx.addIssue({ code: 'custom', message: `"${layer.x}" must be ${kind} (row ${i})`, path: ['data', i, layer.x] });
        return;
      }
    }
    if (layer.mark === 'rule' && layer.data.length > 1) {
      ctx.addIssue({ code: 'custom', message: 'rule takes one row', path: ['data'] });
    }
  });

export const plotSpecSchema = z.strictObject({
  title: label.optional(),
  xLabel: label.optional(),
  yLabel: label.optional(),
  unit: unit.optional().describe('Unit of the y values, shown in tooltips and threshold labels.'),
  layers: z.array(plotLayerSchema).min(1).max(MAX_LAYERS).describe(`1 to ${MAX_LAYERS} layers drawn in order.`),
});

export type PlotLayer = z.infer<typeof plotLayerSchema>;
export type PlotSpec = z.infer<typeof plotSpecSchema>;

export function checkPlot(raw: unknown, streaming = false): Checked<PlotSpec> {
  if (streaming) {
    if (!isObject(raw) || !Array.isArray(raw.layers) || raw.layers.length === 0) return { status: 'pending' };
    // Rows that have not arrived (no array yet) wait; an explicit empty array is a
    // finished empty layer and does not hold back the layers that have rows.
    for (const layer of raw.layers) {
      if (!isObject(layer) || !Array.isArray(layer.data)) return { status: 'pending' };
      const y = layer.y;
      if (typeof y !== 'string' || layer.data.some((r) => !isObject(r) || isNil(r[y]))) return { status: 'pending' };
    }
    const parsed = plotSpecSchema.safeParse(raw);
    if (!parsed.success) return { status: 'pending' };
    return parsed.data.layers.some((l) => l.data.length > 0) ? { status: 'ready', spec: parsed.data } : { status: 'pending' };
  }
  if (!isObject(raw)) return { status: 'invalid', message: 'expects an object like {layers}' };
  // A layer whose rows never arrived (an unresolved reference) counts as empty data.
  const normalized = Array.isArray(raw.layers)
    ? { ...raw, layers: raw.layers.map((l) => (isObject(l) && isNil(l.data) ? { ...l, data: [] } : l)) }
    : raw;
  const parsed = plotSpecSchema.safeParse(normalized);
  if (!parsed.success) return { status: 'invalid', message: firstIssue(parsed.error) };
  // A threshold alone is a valid chart too, so any layer with rows counts.
  const hasRows = parsed.data.layers.some((l) => l.data.length > 0);
  return hasRows ? { status: 'ready', spec: parsed.data } : { status: 'empty' };
}
