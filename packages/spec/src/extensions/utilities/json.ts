/** Upper bound for the serialized text, in UTF-8 bytes. */
export const JSON_LIMIT = 64 * 1024;

const encoder = new TextEncoder();

/** Pretty JSON, or "" when the value is circular, not serializable or over 64 KB of UTF-8. */
export function toJsonText(value: unknown): string {
  try {
    const text = JSON.stringify(value ?? null, null, 2);
    if (typeof text !== 'string') return '';
    // Each UTF-16 unit is at most 3 UTF-8 bytes, so only long strings need encoding.
    if (text.length * 3 > JSON_LIMIT && encoder.encode(text).length > JSON_LIMIT) return '';
    return text;
  } catch {
    return '';
  }
}
