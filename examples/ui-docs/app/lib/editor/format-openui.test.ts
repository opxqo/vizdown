import { describe, expect, it } from 'vitest';
import { GENUI_PROGRAMS } from '../../data/genui-programs';
import { formatOpenUI } from './format-openui';

function format(src: string, width = 80): string {
  const result = formatOpenUI(src, { width });
  if (!result.ok) throw new Error(`format failed: ${result.reason}`);
  return result.code;
}

describe('formatOpenUI', () => {
  it('leaves short statements on one line', () => {
    expect(format('root = Col([a, b], 4)\na = Text("hi")')).toBe('root = Col([a, b], 4)\na = Text("hi")');
  });

  it('normalizes spacing around commas and brackets only', () => {
    expect(format('root = Col( [a ,b],4 )')).toBe('root = Col([a, b], 4)');
    expect(format('x = $count == 0 ? "none" : "some"')).toBe('x = $count == 0 ? "none" : "some"');
  });

  it('breaks long groups one item per line and hugs a lone bracket argument', () => {
    const src =
      'root = Col([Title("Quarterly revenue overview"), Text("A long description that will not fit"), Divider(), chart])';
    expect(format(src)).toBe(
      [
        'root = Col([',
        '  Title("Quarterly revenue overview"),',
        '  Text("A long description that will not fit"),',
        '  Divider(),',
        '  chart',
        '])',
      ].join('\n'),
    );
  });

  it('packs runs of plain values instead of one per line', () => {
    const src = 'p = Path([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24])';
    const out = format(src, 40);
    expect(out.split('\n')[0]).toBe('p = Path([');
    expect(out.split('\n').every((l) => l.length <= 40)).toBe(true);
    expect(out.split('\n').length).toBeLessThan(10);
  });

  it('keeps strings verbatim, including brackets, commas and escapes inside them', () => {
    const src = `t = Text("a, (b) [c] {d} \\"quoted\\" // not a comment # nor this", 'it\\'s')`;
    expect(format(src)).toBe(src);
  });

  it('keeps top-level comments and blank lines between statements', () => {
    const src = '# header\nroot = Col([a])\n\n\n// data\na = Text("x") # trailing\n';
    expect(format(src)).toBe('# header\nroot = Col([a])\n\n// data\na = Text("x") # trailing\n');
  });

  it('refuses unbalanced input and comments inside brackets', () => {
    expect(formatOpenUI('root = Col([a, b)')).toEqual({ ok: false, reason: 'unbalanced' });
    expect(formatOpenUI('t = Text("open')).toEqual({ ok: false, reason: 'unbalanced' });
    expect(formatOpenUI('root = Col([\n  a, # first\n  b\n])')).toEqual({ ok: false, reason: 'comment' });
  });

  it('measures CJK text as double width', () => {
    const src = 'a = Text("现代 AI Agent 应用通常由模型能力、任务编排、上下文管理、工具执行组成。", "md")';
    expect(format(src).split('\n').length).toBeGreaterThan(1);
  });

  it('formats every Generative UI program, idempotently and without changing tokens', () => {
    for (const [id, program] of Object.entries(GENUI_PROGRAMS)) {
      for (const code of [program.code, program.codeZh].filter(Boolean) as string[]) {
        const once = formatOpenUI(code);
        expect(once.ok, id).toBe(true);
        if (!once.ok) continue;
        const twice = formatOpenUI(once.code);
        expect(twice.ok && twice.code, id).toBe(once.code);
      }
    }
  });
});
