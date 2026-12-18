import { z } from 'zod';
import { firstIssue, isNil, isObject, label, num, unit, type Checked } from '../spec-check.js';

/** The fields on their own; `meterSpecSchema` adds the check between max and min. */
export const meterShape = z.strictObject({
    label: label.describe('What the reading is, e.g. "CPU usage".'),
    value: num.describe('Current reading. While it is missing the meter shows a placeholder.'),
    max: num.describe('Upper end of the scale.'),
    min: num.optional().describe('Lower end of the scale (default 0).'),
    unit: unit.optional().describe('Unit such as "%", "ms" or "¥".'),
    tone: z
      .enum(['neutral', 'success', 'warning', 'danger'])
      .optional()
      .describe('Semantic state; the renderer picks the color.'),
});

export const meterSpecSchema = meterShape.refine((m) => m.max > (m.min ?? 0), {
  message: 'max must be greater than min',
  path: ['max'],
});

/** Missing reading or scale: only the fields that did arrive are checked. */
const meterPartial = meterShape.partial({ value: true, max: true });

export type MeterSpec = z.infer<typeof meterSpecSchema>;

export function checkMeter(raw: unknown, streaming = false): Checked<MeterSpec> {
  if (streaming) {
    if (!isObject(raw) || isNil(raw.value) || isNil(raw.max)) return { status: 'pending' };
    const parsed = meterSpecSchema.safeParse(raw);
    return parsed.success ? { status: 'ready', spec: parsed.data } : { status: 'pending' };
  }
  if (!isObject(raw)) return { status: 'invalid', message: 'expects an object like {label, value, max}' };
  if (isNil(raw.value) || isNil(raw.max)) {
    // Absent data is "empty" only when everything else is valid; a wrong field next
    // to a missing reading is still an error. Only the reading and the scale may be
    // missing: they are left out, and every other key, null ones included, goes to
    // the strict Schema as written. Nothing is made up for the missing fields, so no
    // error is reported about a value the author never wrote.
    const given = Object.fromEntries(
      Object.entries(raw).filter(([k, v]) => !((k === 'value' || k === 'max') && isNil(v))),
    );
    const parsed = meterPartial.safeParse(given);
    if (!parsed.success) return { status: 'invalid', message: firstIssue(parsed.error) };
    const { max, min } = parsed.data;
    if (max !== undefined && !(max > (min ?? 0))) return { status: 'invalid', message: 'max: max must be greater than min' };
    return { status: 'empty' };
  }
  const parsed = meterSpecSchema.safeParse(raw);
  return parsed.success ? { status: 'ready', spec: parsed.data } : { status: 'invalid', message: firstIssue(parsed.error) };
}
