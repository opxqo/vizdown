// Whitespace-only pretty printer for OpenUI Lang source.
//
// It never rewrites a token: strings, numbers, identifiers and operators are
// copied verbatim, and only the spaces and line breaks around brackets and
// commas change. Line breaks inside brackets are insignificant to the OpenUI
// lexer, so breaking a long bracket group across lines keeps the program the
// same. As a safety net the result is checked with OpenUI's own `tokenize`:
// if the token stream differs in any way, the source is left untouched.

import { tokenize } from '@openuidev/lang-core';

export type FormatResult =
  | { ok: true; code: string; changed: boolean }
  | { ok: false; reason: 'unbalanced' | 'comment' | 'mismatch' };

export interface FormatOptions {
  /** Target line width in columns (CJK characters count as two). Default 80. */
  width?: number;
  /** Indent unit. Default two spaces. */
  indent?: string;
}

type Atom = { kind: 'atom'; text: string; space: boolean };
type Group = {
  kind: 'group';
  open: string;
  close: string;
  items: Part[][];
  trailingComma: boolean;
  space: boolean;
};
type Part = Atom | Group;
type Line =
  | { kind: 'stmt'; parts: Part[]; comment: string | null; blankBefore: boolean }
  | { kind: 'comment'; text: string; blankBefore: boolean };

const CLOSER: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const STOP = new Set([' ', '\t', '\r', '\n', '"', "'", '(', ')', '[', ']', '{', '}', ',', '#']);

class FormatError extends Error {
  constructor(readonly reason: 'unbalanced' | 'comment') {
    super(reason);
  }
}

/** Split source into top-level lines of atoms and bracket groups. */
function parseLayout(src: string): Line[] {
  const lines: Line[] = [];
  // Stack of open groups; the current item is the last item of the top group.
  const stack: Group[] = [];
  let stmt: Part[] = [];
  let pendingSpace = false;
  let newlines = 0; // consecutive newlines seen at depth 0 since last content
  let sawContent = false;

  const current = (): Part[] => {
    const top = stack[stack.length - 1];
    return top ? top.items[top.items.length - 1] : stmt;
  };
  const push = (part: Part) => {
    const target = current();
    part.space = pendingSpace && target.length > 0;
    target.push(part);
    pendingSpace = false;
  };
  const flushStmt = (comment: string | null) => {
    if (stmt.length > 0 || comment !== null) {
      const blankBefore = sawContent && newlines >= 2;
      if (stmt.length > 0) lines.push({ kind: 'stmt', parts: stmt, comment, blankBefore });
      else lines.push({ kind: 'comment', text: comment as string, blankBefore });
      sawContent = true;
      newlines = 0;
    }
    stmt = [];
    pendingSpace = false;
  };

  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\r') {
      pendingSpace = true;
      i++;
    } else if (c === '\n') {
      if (stack.length > 0) {
        pendingSpace = true;
      } else {
        flushStmt(null);
        newlines++;
      }
      i++;
    } else if (c === '#' || (c === '/' && src[i + 1] === '/')) {
      if (stack.length > 0) throw new FormatError('comment');
      let j = i;
      while (j < n && src[j] !== '\n') j++;
      flushStmt(src.slice(i, j).trimEnd());
      i = j;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      let closed = false;
      while (j < n) {
        if (src[j] === '\\') j += 2;
        else if (src[j] === c) {
          j++;
          closed = true;
          break;
        } else j++;
      }
      if (!closed) throw new FormatError('unbalanced');
      push({ kind: 'atom', text: src.slice(i, j), space: false });
      i = j;
    } else if (c === '(' || c === '[' || c === '{') {
      const group: Group = {
        kind: 'group',
        open: c,
        close: CLOSER[c],
        items: [[]],
        trailingComma: false,
        space: false,
      };
      push(group);
      stack.push(group);
      i++;
    } else if (c === ')' || c === ']' || c === '}') {
      const top = stack.pop();
      if (!top || top.close !== c) throw new FormatError('unbalanced');
      const last = top.items[top.items.length - 1];
      if (last.length === 0) {
        if (top.items.length > 1) {
          top.items.pop();
          top.trailingComma = true;
        } else {
          top.items = [];
        }
      }
      pendingSpace = false;
      i++;
    } else if (c === ',') {
      const top = stack[stack.length - 1];
      if (top) {
        top.items.push([]);
        pendingSpace = false;
      } else {
        push({ kind: 'atom', text: ',', space: false });
      }
      i++;
    } else {
      let j = i;
      while (j < n && !STOP.has(src[j]) && !(src[j] === '/' && src[j + 1] === '/')) j++;
      push({ kind: 'atom', text: src.slice(i, j), space: false });
      i = j;
    }
  }
  if (stack.length > 0) throw new FormatError('unbalanced');
  flushStmt(null);
  return lines;
}

const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/;
function textWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += WIDE.test(ch) ? 2 : 1;
  return w;
}

function flatParts(parts: Part[]): string {
  let out = '';
  parts.forEach((p, idx) => {
    if (idx > 0 && p.space) out += ' ';
    out += p.kind === 'atom' ? p.text : flatGroup(p);
  });
  return out;
}

function flatGroup(g: Group): string {
  const inner = g.items.map(flatParts).join(', ');
  return g.open + inner + (g.trailingComma ? ',' : '') + g.close;
}

function isScalarItem(item: Part[]): boolean {
  return item.length === 1 && item[0].kind === 'atom';
}

class Printer {
  constructor(
    private readonly width: number,
    private readonly unit: string,
  ) {}

  /** Print an item starting at column `col`; `suffix` is the width that must follow it on the same line. */
  item(parts: Part[], indent: string, col: number, suffix: number): string {
    let out = '';
    let c = col;
    parts.forEach((p, idx) => {
      if (idx > 0 && p.space) {
        out += ' ';
        c += 1;
      }
      const isLast = idx === parts.length - 1;
      const text =
        p.kind === 'atom' ? p.text : this.group(p, indent, c, isLast ? suffix : 0);
      out += text;
      const nl = text.lastIndexOf('\n');
      c = nl === -1 ? c + textWidth(text) : textWidth(text.slice(nl + 1));
    });
    return out;
  }

  group(g: Group, indent: string, col: number, suffix: number): string {
    const flat = flatGroup(g);
    if (g.items.length === 0 || col + textWidth(flat) + suffix <= this.width) return flat;

    // Hug a leading bracket argument when only plain values follow it:
    //   Card([          instead of   Card(
    //     ...                          [
    //   ], null, 4)                      ...
    if (!g.trailingComma) {
      const [first, ...rest] = g.items;
      if (first.length === 1 && first[0].kind === 'group' && rest.every(isScalarItem)) {
        const tail = rest.map((it) => `, ${(it[0] as Atom).text}`).join('') + g.close;
        const inner = first[0];
        const closeCol = textWidth(indent) + 1; // the inner closer sits at `indent`
        if (inner.items.length > 0 && closeCol + textWidth(tail) + suffix <= this.width) {
          return g.open + this.group(inner, indent, col + 1, textWidth(tail) + suffix) + tail;
        }
      }
    }

    const inner = indent + this.unit;
    const innerCol = textWidth(inner);
    const closing = (g.trailingComma ? ',' : '') + g.close;
    const lines: string[] = [];
    let row = ''; // packed run of plain values

    g.items.forEach((it, idx) => {
      const last = idx === g.items.length - 1;
      if (isScalarItem(it)) {
        const piece = (it[0] as Atom).text + (last ? '' : ',');
        const candidate = row ? `${row} ${piece}` : piece;
        if (row && innerCol + textWidth(candidate) > this.width) {
          lines.push(inner + row);
          row = piece;
        } else {
          row = candidate;
        }
        return;
      }
      if (row) {
        lines.push(inner + row);
        row = '';
      }
      lines.push(inner + this.item(it, inner, innerCol, last ? 0 : 1) + (last ? '' : ','));
    });
    if (row) lines.push(inner + row);
    return `${g.open}\n${lines.join('\n')}\n${indent}${closing}`;
  }
}

/** Token stream with source offsets dropped and layout-only line breaks removed. */
function significantTokens(src: string): string {
  const out: unknown[] = [];
  let depth = 0;
  for (const tok of tokenize(src)) {
    const t = tok.t as number;
    if (t === 1 || t === 3 || t === 5) depth++;
    else if (t === 2 || t === 4 || t === 6) depth = Math.max(0, depth - 1);
    if (t === 0) {
      if (depth > 0) continue;
      const prev = out[out.length - 1] as { t: number } | undefined;
      if (!prev || prev.t === 0) continue;
    }
    if (t === 13) continue;
    out.push(tok.v === undefined ? { t } : { t, v: tok.v });
  }
  while ((out[out.length - 1] as { t: number } | undefined)?.t === 0) out.pop();
  return JSON.stringify(out);
}

function commentsOf(lines: Line[]): string[] {
  return lines.flatMap((l) =>
    l.kind === 'comment' ? [l.text] : l.comment !== null ? [l.comment] : [],
  );
}

export function formatOpenUI(src: string, options: FormatOptions = {}): FormatResult {
  const width = options.width ?? 80;
  const unit = options.indent ?? '  ';
  let lines: Line[];
  try {
    lines = parseLayout(src);
  } catch (err) {
    if (err instanceof FormatError) return { ok: false, reason: err.reason };
    throw err;
  }

  const printer = new Printer(width, unit);
  const out: string[] = [];
  for (const line of lines) {
    if (line.blankBefore) out.push('');
    if (line.kind === 'comment') {
      out.push(line.text);
    } else {
      const text = printer.item(line.parts, '', 0, 0);
      out.push(line.comment ? `${text} ${line.comment}` : text);
    }
  }
  const code = out.join('\n') + (src.endsWith('\n') && out.length > 0 ? '\n' : '');

  // Safety net: identical tokens and identical comments, or no change at all.
  try {
    if (significantTokens(code) !== significantTokens(src)) return { ok: false, reason: 'mismatch' };
    if (JSON.stringify(commentsOf(parseLayout(code))) !== JSON.stringify(commentsOf(lines))) {
      return { ok: false, reason: 'mismatch' };
    }
  } catch {
    return { ok: false, reason: 'mismatch' };
  }
  return { ok: true, code, changed: code !== src };
}
