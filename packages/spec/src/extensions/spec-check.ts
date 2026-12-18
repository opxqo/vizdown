import { z } from 'zod';

/**
 * Semantic-only schemas shared by the extension primitives (T010, moved in T011).
 *
 * The model may describe data, field names, labels, units and a few semantic
 * roles. Colors, pixels, coordinates, CSS and HTML are not part of any schema:
 * strict objects reject them as unknown keys (D4). zod 4's z.number() already
 * rejects NaN and ±Infinity; numbers are further kept within ±1e15 so scale
 * arithmetic (spans, ratios, tick steps) stays finite.
 */

export const NUM_LIMIT = 1e15;
export const num = z.number().min(-NUM_LIMIT).max(NUM_LIMIT);
export const label = z.string().max(80);
export const unit = z.string().max(12);

export type Checked<T> =
  | { status: 'pending' }
  | { status: 'empty' }
  | { status: 'invalid'; message: string }
  | { status: 'ready'; spec: T };

export const isNil = (v: unknown) => v === undefined || v === null;
export const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return 'invalid';
  const path = issue.path.length ? `${issue.path.join('.')}: ` : '';
  return `${path}${issue.message}`;
}

/**
 * Three situations, kept apart (D5):
 * - still streaming and something is missing or not valid yet → `pending` (placeholder);
 * - stream finished, the reading or rows are simply absent → `empty` (says "no data");
 * - stream finished and the spec is wrong → `invalid` (a short local error).
 * Readings are never computed from a missing value.
 */

/** "¥" and "$" go before the number, "%" sticks to it, words get a space. */
export function formatWithUnit(value: number, unitText?: string): string {
  const abs = Math.abs(value);
  const digits = Number.isInteger(value) ? 0 : abs >= 100 ? 0 : 1;
  const n = value.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  if (!unitText) return n;
  if (/^[¥$€£]$/.test(unitText)) return value < 0 ? `-${unitText}${n.replace('-', '')}` : `${unitText}${n}`;
  if (unitText === '%' || unitText === '‰') return `${n}${unitText}`;
  return `${n} ${unitText}`;
}
