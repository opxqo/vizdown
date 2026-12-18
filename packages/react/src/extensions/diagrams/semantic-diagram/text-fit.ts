/**
 * Deterministic text-width estimation for the semantic SVG engine.
 *
 * Rendering runs during SSR/prerender as well as in the browser, so we cannot rely on
 * canvas measurement (it would also cause hydration mismatches). Instead we use per-glyph
 * width ratios tuned for the system UI sans stack, erring slightly on the wide side so a
 * fitted label never spills out of its shape.
 */

const NARROW = new Set([...'il.,:;|!\'`Ijt']);
const SEMI = new Set([...'fr()[]{}-/ ·"*']);
const WIDE = new Set([...'mwMW@%']);

function glyphRatio(ch: string, mono: boolean): number {
  const code = ch.codePointAt(0) ?? 0;
  // CJK, fullwidth forms, Hangul, Kana, CJK punctuation: one em each (also in monospace fonts)
  if (code >= 0x2e80 && code <= 0xffef) return 1.0;
  if (mono) return 0.62;
  if (ch === '…') return 0.9;
  if (NARROW.has(ch)) return 0.3;
  if (SEMI.has(ch)) return 0.38;
  if (WIDE.has(ch)) return 0.88;
  if (ch >= 'A' && ch <= 'Z') return 0.7;
  if (ch >= '0' && ch <= '9') return 0.6;
  return 0.57;
}

export interface TextMetricsInput {
  fontSize: number;
  weight?: number;
  mono?: boolean;
  letterSpacing?: number;
}

export function estimateTextWidth(text: unknown, { fontSize, weight = 400, mono = false, letterSpacing = 0 }: TextMetricsInput): number {
  const s = typeof text === 'string' ? text : text == null ? '' : String(text);
  let units = 0;
  for (const ch of s) units += glyphRatio(ch, mono);
  // Calibrated against getBBox() in Chromium/WebKit: keeps the estimate 0–15% above real width.
  const boldFactor = weight >= 600 ? 1.1 : weight >= 500 ? 1.08 : 1.06;
  return units * fontSize * boldFactor + Math.max(0, [...s].length - 1) * letterSpacing;
}

/**
 * Truncate `text` with an ellipsis so its estimated rendered width fits `maxWidth`.
 * Returns the original string when it already fits.
 */
export function fitText(text: unknown, maxWidth: number, metrics: TextMetricsInput): string {
  const s = typeof text === 'string' ? text : text == null ? '' : String(text);
  if (!s) return s;
  if (estimateTextWidth(s, metrics) <= maxWidth) return s;
  const chars = [...s];
  let lo = 0;
  let hi = chars.length - 1;
  // Binary search the longest prefix whose "prefix…" still fits.
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = `${chars.slice(0, mid).join('').trimEnd()}…`;
    if (estimateTextWidth(candidate, metrics) <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  if (lo === 0) return chars[0] ? `${chars[0]}…` : '';
  return `${chars.slice(0, lo).join('').trimEnd()}…`;
}

/**
 * Fit a label by first shrinking its font size (down to `minScale` of the requested size),
 * then truncating at that smallest size. Keeps short labels in narrow shapes readable
 * (e.g. "Agent" in a 40px sequence participant) instead of collapsing them to "A…".
 */
export function fitLabel(
  text: unknown,
  maxWidth: number,
  metrics: TextMetricsInput,
  minScale = 0.8,
): { text: string; fontSize: number } {
  const s = typeof text === 'string' ? text : text == null ? '' : String(text);
  const base = metrics.fontSize;
  const full = estimateTextWidth(s, metrics);
  if (full <= maxWidth || !s) return { text: s, fontSize: base };
  const scale = Math.max(minScale, maxWidth / full);
  const fontSize = Math.round(base * scale * 10) / 10;
  return { text: fitText(s, maxWidth, { ...metrics, fontSize }), fontSize };
}
