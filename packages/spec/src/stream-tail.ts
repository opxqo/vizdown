/**
 * What the playground hands to the renderer while a program streams.
 *
 * OpenUI renders an unfinished program as if it were final, so a half-written
 * statement shows a wrong value: `Text(100 * 8` (on its way to `100 * 80`) is
 * evaluated as written, `max: 1` (on its way to `max: 100`) draws a scale of 1,
 * and `Text(0, "sm")` may still turn out to be the left side of
 * `!= null ? Text(800) : …`. Any part of a statement, at any depth, can become an
 * operand of what follows it, so no cut inside a statement is safe.
 *
 * So the text is cut after the last finished statement, using OpenUI's own rule
 * for where a statement ends (`scanNewCompleted` in `@openuidev/lang-core`): a
 * newline outside every bracket and outside an open `? :`, whose next non-blank
 * character is not a `?` that continues the expression. Until that next character
 * arrives the statement may still go on, so it is held back. Statements appear one
 * at a time and never change once shown; while nothing is finished, the playground
 * shows its skeleton (D5).
 *
 * It only tracks quotes, escapes, comments, brackets and the ternary; parsing and
 * evaluation stay with OpenUI (D3, D9).
 */
export function stableStreamPrefix(text: string): string {
  let depth = 0;
  let ternary = 0;
  let safe = 0;
  let quote: string | null = null;
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' || (ch === '/' && text[i + 1] === '/')) {
      const nl = text.indexOf('\n', i);
      if (nl === -1) break; // the text ends inside a comment
      i = nl;
      continue;
    } else if (ch === '(' || ch === '[' || ch === '{') {
      depth += 1;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
    } else if (ch === '?' && depth === 0) {
      ternary += 1;
    } else if (ch === ':' && depth === 0 && ternary > 0) {
      ternary -= 1;
    } else if (ch === '\n' && depth === 0 && ternary === 0) {
      let next = i + 1;
      while (next < text.length && /\s/.test(text[next])) next += 1;
      if (next === text.length) break; // the next statement has not started: this one may still go on
      if (text[next] !== '?') safe = i + 1;
    }
    i += 1;
  }
  return text.slice(0, safe);
}
