import { describe, expect, it } from 'vitest';
import {
  JSON_LIMIT,
  MAX_ROWS,
  checkMeter,
  checkPlot,
  formatWithUnit,
  meterSpecSchema,
  plotSpecSchema,
  stableStreamPrefix,
  toJsonText,
} from '@vizdown/spec';
import {
  CHART_THEME_META,
  JsonFunction,
  compilePlotOption,
  niceAxis,
  rangeTicks,
  resolveChartTokens,
} from '@vizdown/react/extensions';

const layer = (n = 3) => ({ mark: 'line', data: Array.from({ length: n }, (_, i) => ({ x: i, y: i * 2 })), x: 'x', y: 'y' });

describe('Meter schema', () => {
  it('accepts a semantic spec', () => {
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: 31, max: 100, unit: '%', tone: 'warning' }).success).toBe(true);
  });
  it('rejects unknown, color, NaN and Infinity fields', () => {
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: 31, max: 100, extra: 1 }).success).toBe(false);
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: 31, max: 100, color: '#f00' }).success).toBe(false);
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: Number.NaN, max: 100 }).success).toBe(false);
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: 1, max: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: 1, max: 100, tone: 'red' }).success).toBe(false);
    expect(meterSpecSchema.safeParse({ label: 'CPU', value: 1, max: 0 }).success).toBe(false);
  });
  it('keeps streaming gaps, finished gaps and wrong specs apart', () => {
    // streaming: anything missing or not valid yet waits
    expect(checkMeter({ label: 'CPU', max: 100 }, true).status).toBe('pending');
    expect(checkMeter({ label: 'CPU', value: null, max: 100 }, true).status).toBe('pending');
    expect(checkMeter({ label: 'CPU', value: 3, max: 100, color: 'red' }, true).status).toBe('pending');
    expect(checkMeter(undefined, true).status).toBe('pending');
    // finished: an absent reading is empty data, a wrong spec is a local error
    expect(checkMeter({ label: 'CPU', max: 100 }).status).toBe('empty');
    expect(checkMeter({ label: 'CPU', value: null, max: 100 }).status).toBe('empty');
    expect(checkMeter({ label: 'CPU', value: Number.NaN, max: 100 }).status).toBe('invalid');
    expect(checkMeter({ label: 'CPU', value: 's', max: 100 }).status).toBe('invalid');
    expect(checkMeter('abc').status).toBe('invalid');
    expect(checkMeter(undefined).status).toBe('invalid');
    expect(checkMeter({ label: 'CPU', value: 3, max: 100, color: 'red' })).toMatchObject({
      status: 'invalid',
      message: expect.stringContaining('color'),
    });
    expect(checkMeter({ label: 'CPU', value: 3, max: 100 }).status).toBe('ready');
    expect(checkMeter({ label: 'CPU', value: 3, max: 100 }, true).status).toBe('ready');
  });

  it('reports a wrong field even when the reading is missing', () => {
    expect(checkMeter({ label: 'Mixed', value: undefined, max: 100, color: '#ff0000' })).toMatchObject({
      status: 'invalid',
      message: expect.stringContaining('color'),
    });
    expect(checkMeter({ label: 'CPU', value: null, max: 'wrong' }).status).toBe('invalid');
    expect(checkMeter({ label: 'CPU', value: null, max: 100, tone: 'red' }).status).toBe('invalid');
    expect(checkMeter({ label: 'CPU', value: null, max: 100, min: 'x' }).status).toBe('invalid');
    expect(checkMeter({ label: 'CPU', value: 5 }).status).toBe('empty');
    expect(checkMeter({ label: 'CPU', value: null, max: 10, min: 5 }).status).toBe('empty');
    // nothing is made up for a missing field, so no error about a value never written
    expect(checkMeter({ label: 'Max boundary', min: 999999999999999.5, value: 3 }).status).toBe('empty');
    expect(checkMeter({ label: 'CPU', value: null, max: 5, min: 10 }).status).toBe('invalid');
  });

  // Codex, fourth acceptance: only the reading and the scale may be missing.
  it('does not drop a null key other than value or max', () => {
    for (const raw of [
      { label: 'Null color', value: null, max: 100, color: null },
      { label: 'Null unexpected', value: null, max: 100, unexpected: null },
      { label: 'Two nulls', value: null, max: 100, color: null, unexpected: null },
      { label: 'No max', value: null, color: null },
    ]) {
      expect(checkMeter(raw), raw.label).toMatchObject({ status: 'invalid', message: expect.stringContaining('Unrecognized key') });
    }
    expect(checkMeter({ label: 'Null unit', value: null, max: 100, unit: null }).status).toBe('invalid');
    expect(checkMeter({ label: 'Null tone', value: null, max: 100, tone: null }).status).toBe('invalid');
    // the same keys with a reading: the ready path already rejected them
    expect(checkMeter({ label: 'Null color', value: 42, max: 100, color: null }).status).toBe('invalid');
    expect(checkMeter({ label: 'Null unit', value: 42, max: 100, unit: null }).status).toBe('invalid');
    // what may be missing still is
    expect(checkMeter({ label: 'CPU', value: null, max: null }).status).toBe('empty');
    expect(checkMeter({ label: 'CPU', value: undefined, max: 100, unit: '%', tone: 'warning' }).status).toBe('empty');
    expect(checkMeter({ label: 'Max boundary', min: 999999999999999.5, value: 3 }).status).toBe('empty');
    expect(checkMeter({ label: 'Reversed', value: null, max: 5, min: 10 }).status).toBe('invalid');
    expect(checkMeter({ label: 'OK', value: 42, max: 100, unit: '%' }).status).toBe('ready');
  });

  it('keeps numbers in a range the scale arithmetic can handle', () => {
    expect(checkMeter({ label: 'x', value: 1e308, max: 1e308 * 1.5 }).status).toBe('invalid');
    expect(checkMeter({ label: 'x', value: -1e308, max: 1 }).status).toBe('invalid');
    expect(checkMeter({ label: 'x', value: 1e14, max: 1e15 }).status).toBe('ready');
    expect(checkPlot({ layers: [{ ...layer(1), data: [{ x: 1, y: 1e308 }] }] }).status).toBe('invalid');
    expect(checkPlot({ layers: [{ ...layer(1), data: [{ x: -1e308, y: 1 }] }] }).status).toBe('invalid');
  });
});

describe('Plot schema', () => {
  it('accepts 1–3 layers including rule and highlight', () => {
    const spec = {
      title: 't',
      unit: 'ms',
      layers: [layer(), { mark: 'rule', data: [{ limit: 4 }], y: 'limit' }, { ...layer(1), mark: 'point', role: 'highlight' }],
    };
    expect(plotSpecSchema.safeParse(spec).success).toBe(true);
  });
  it('rejects unknown fields, colors, NaN, more than 3 layers and more than 500 rows', () => {
    expect(plotSpecSchema.safeParse({ layers: [{ ...layer(), smooth: true }] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [{ ...layer(), color: '#3b82f6' }] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [layer()], height: 300 }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [{ ...layer(), data: [{ x: 1, y: Number.NaN }] }] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [layer(), layer(), layer(), layer()] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [layer(MAX_ROWS + 1)] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [layer(MAX_ROWS)] }).success).toBe(true);
    expect(plotSpecSchema.safeParse({ layers: [{ mark: 'bar', data: [{ x: 1, y: 1 }], x: 'x', y: 'y' }] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [{ mark: 'line', data: [{ x: 1, y: 1 }], y: 'y' }] }).success).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [{ mark: 'line', data: [{ x: 1 }], x: 'x', y: 'y' }] }).success).toBe(false);
  });
  it('checks the value channels, not just the field names', () => {
    const one = (row: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
      plotSpecSchema.safeParse({ layers: [{ mark: 'line', data: [row], x: 'x', y: 'y', ...extra }] }).success;
    expect(one({ x: 1, y: 2 })).toBe(true);
    expect(one({ x: 1, y: '2' })).toBe(false);
    expect(one({ x: 1, y: true })).toBe(false);
    expect(one({ x: 1, y: null })).toBe(false);
    expect(one({ x: 'a', y: 2 })).toBe(false);
    expect(one({ x: 'a', y: 2 }, { xType: 'category' })).toBe(true);
    expect(one({ x: false, y: 2 }, { xType: 'category' })).toBe(false);
    expect(plotSpecSchema.safeParse({ layers: [{ mark: 'rule', data: [{ v: 1 }, { v: 2 }], y: 'v' }] }).success).toBe(false);
  });

  it('keeps streaming gaps, finished gaps and wrong specs apart', () => {
    expect(checkPlot({ layers: [] }, true).status).toBe('pending');
    expect(checkPlot({ layers: [{ ...layer(), data: [] }] }, true).status).toBe('pending');
    expect(checkPlot({ layers: [{ ...layer(), data: null }] }, true).status).toBe('pending');
    expect(checkPlot({ layers: [{ ...layer(1), data: [{ x: 1, y: null }] }] }, true).status).toBe('pending');
    expect(checkPlot({ layers: ['wrong'] }, true).status).toBe('pending');
    expect(checkPlot({ layers: [layer()] }, true).status).toBe('ready');

    expect(checkPlot({ layers: [{ ...layer(), data: [] }] }).status).toBe('empty');
    expect(checkPlot({ layers: [{ ...layer(), data: null }] }).status).toBe('empty');
    expect(checkPlot({ layers: ['wrong'] }).status).toBe('invalid');
    expect(checkPlot({ layers: [] }).status).toBe('invalid');
    expect(checkPlot('x').status).toBe('invalid');
    expect(checkPlot({ layers: [{ ...layer(1), data: [{ x: 1, y: 'high' }] }] })).toMatchObject({
      status: 'invalid',
      message: expect.stringContaining('must be a number'),
    });
    expect(checkPlot({ layers: [{ ...layer(), fill: 'red' }] }).status).toBe('invalid');
    expect(checkPlot({ layers: [layer()] }).status).toBe('ready');
  });

  it('keeps a threshold-only chart when the stream finishes', () => {
    const rule = { layers: [{ mark: 'rule', y: 'y', data: [{ y: 2 }] }] };
    expect(checkPlot(rule, true).status).toBe('ready');
    expect(checkPlot(rule).status).toBe('ready');
    expect(checkPlot({ layers: [{ mark: 'rule', y: 'y', data: [] }] }).status).toBe('empty');
    // an explicit empty layer does not hold back a layer that has rows
    const mixed = { layers: [{ mark: 'rule', y: 'y', data: [] }, layer(2)] };
    expect(checkPlot(mixed, true).status).toBe('ready');
    expect(checkPlot({ layers: [{ mark: 'rule', y: 'y', data: [] }] }, true).status).toBe('pending');
    expect(checkPlot({ layers: [{ mark: 'rule', y: 'y' }, layer(2)] }, true).status).toBe('pending');
    const checked = checkPlot(rule);
    if (checked.status !== 'ready') throw new Error('expected ready');
    const option = compilePlotOption(checked.spec, resolveChartTokens(CHART_THEME_META[0].id, 'light')) as {
      yAxis: { min: number; max: number; interval: number };
    };
    expect([option.yAxis.min, option.yAxis.max, option.yAxis.interval].every(Number.isFinite)).toBe(true);
  });
});

describe('@Json', () => {
  it('pretty-prints with two spaces', () => {
    expect(toJsonText({ a: 1, b: { c: true } })).toBe('{\n  "a": 1,\n  "b": {\n    "c": true\n  }\n}');
  });
  it('caps the output at 64 KB of UTF-8, not characters', () => {
    const cjk = toJsonText({ s: '汉'.repeat(30_000) }); // ~30k characters, ~90 KB
    expect(cjk).toBe('');
    const ascii = 'x'.repeat(JSON_LIMIT - 20);
    expect(toJsonText({ s: ascii })).not.toBe('');
    expect(new TextEncoder().encode(toJsonText({ s: '汉'.repeat(21_000) })).length).toBeLessThanOrEqual(JSON_LIMIT);
    expect(toJsonText({ s: '汉'.repeat(22_000) })).toBe('');
    expect(toJsonText({ s: 'x'.repeat(JSON_LIMIT) })).toBe('');
  });

  it('takes a closed argument list', () => {
    const params = (JsonFunction as unknown as { params: { safeParse: (v: unknown) => { success: boolean } } }).params;
    expect(params.safeParse({ value: { any: 'keys' } }).success).toBe(true);
    expect(params.safeParse({ value: 1, extra: 1 }).success).toBe(false);
  });

  it('returns "" for cycles', () => {
    const a: Record<string, unknown> = {};
    a.self = a;
    expect(toJsonText(a)).toBe('');
  });
});

describe('formatting helpers', () => {
  it('places units by kind', () => {
    expect(formatWithUnit(31, '%')).toBe('31%');
    expect(formatWithUnit(110, 'ms')).toBe('110 ms');
    expect(formatWithUnit(270, '¥')).toBe('¥270');
    expect(formatWithUnit(-60, '¥')).toBe('-¥60');
    expect(formatWithUnit(-33.3, '%')).toBe('-33.3%');
  });
  it('keeps axes finite for tiny spans and always shows the 0 baseline', () => {
    const tk = resolveChartTokens(CHART_THEME_META[0].id, 'light');
    const tiny = checkPlot({ layers: [{ ...layer(2), data: [{ x: 0, y: 0 }, { x: 1, y: 10 ** -323 }] }] });
    const negative = checkPlot({ layers: [{ ...layer(2), data: [{ x: 0, y: -20 }, { x: 1, y: -10 }] }] });
    const flatX = checkPlot({ layers: [{ ...layer(2), data: [{ x: 1e-320, y: 1 }, { x: 2e-320, y: 2 }] }] });
    for (const c of [tiny, negative, flatX]) {
      if (c.status !== 'ready') throw new Error('expected ready');
      const o = compilePlotOption(c.spec, tk) as { yAxis: { min: number; max: number; interval: number }; xAxis: { min: number; max: number } };
      expect([o.yAxis.min, o.yAxis.max, o.xAxis.min, o.xAxis.max].every(Number.isFinite)).toBe(true);
      expect(o.yAxis.interval).toBeGreaterThan(0);
      expect(o.xAxis.max).toBeGreaterThan(o.xAxis.min);
      expect(o.yAxis.min <= 0 && o.yAxis.max >= 0).toBe(true);
    }
  });

  it('picks axes that include the data and end on the max', () => {
    expect(niceAxis(0, 590)).toEqual({ min: 0, max: 600, interval: 200 });
    expect(rangeTicks(0, 32)).toEqual({ interval: 8, showMax: true });
    expect(rangeTicks(0, 40)).toEqual({ interval: 10, showMax: true });
  });
});

describe('stream tail', () => {
  const cut = stableStreamPrefix;

  it('shows a statement only once it is finished', () => {
    expect(cut('root = Text(100 * 8')).toBe('');
    expect(cut('root = Text(100 * 8)')).toBe('');
    // the newline alone is not enough: the next line could start with `?`
    expect(cut('root = Text(100 * 8)\n')).toBe('');
    expect(cut('root = Text(100 * 8)\nx')).toBe('root = Text(100 * 8)\n');
    expect(cut('a = Slider($c, 1, 32, ')).toBe('');
    expect(cut('a = 1\nb = Col([x, y, Badge(high ? "a" : "b", high ? "warn')).toBe('a = 1\n');
    expect(cut('a = 1\n\n  \nb')).toBe('a = 1\n\n  \n');
  });

  // Codex, fourth acceptance: any part of a statement may become an operand.
  it('never shows the left side of an operator', () => {
    expect(cut('root = Text(0, "sm")     != null ? Text(800) : Text(9')).toBe('');
    expect(cut('root = Col([Text(0), Text(1)])     != null ? Text(800) : Text(9')).toBe('');
    expect(cut('root = Col([\n  Text(0),\n  Text(1)\n]) != null ? Text(800) : Text(9')).toBe('');
    // OpenUI continues a statement on a line that starts with `?`, and across lines of an open `? :`
    expect(cut('root = Text(0)\n  ? Text(800)\n  : Text(99)\nx')).toBe('root = Text(0)\n  ? Text(800)\n  : Text(99)\n');
    expect(cut('root = Text(0)\n  ? Text(800)\n')).toBe('');
    expect(cut('root = Text(0)\n  ? Text(800)\n  : Text(')).toBe('');
    expect(cut('root = ok ? Text(800)\n  : Text(99)\nx')).toBe('root = ok ? Text(800)\n  : Text(99)\n');
  });

  it('treats strings and comments as opaque', () => {
    expect(cut('a = 1\nb = 2 # note "x')).toBe('a = 1\n');
    expect(cut('a = 1 # note (\nb')).toBe('a = 1 # note (\n');
    expect(cut('a = 1 # note ?\nb')).toBe('a = 1 # note ?\n');
    expect(cut('a = Text("#1, (x?") // c\nb')).toBe('a = Text("#1, (x?") // c\n');
    expect(cut('a = Title("a \\" b\nc")\nd')).toBe('a = Title("a \\" b\nc")\n');
    expect(cut('a = 1\nb = 65 + 2 * $c')).toBe('a = 1\n');
    expect(cut('a = Col([\n  Text("x"),\n  Text("y")\n])\nb')).toBe('a = Col([\n  Text("x"),\n  Text("y")\n])\n');
  });

  it('lets objects arrive whole', () => {
    expect(cut('m = Meter({label: "CPU", value: cpu, max: 100})\n')).toBe('');
    expect(cut('m = Meter({label: "CPU", value: cpu, max: 100})\ng')).toBe('m = Meter({label: "CPU", value: cpu, max: 100})\n');
    expect(cut('m = Meter({label: "CPU",\n  value: cpu, max: 1')).toBe('');
    expect(cut('p = Plot({layers: [{mark: "line"}, {mark: "point", data: [{c: 1}]')).toBe('');
  });

  it('never takes back what it has shown', () => {
    const code = 'root = Col([Card([Title("a"), Text("b")]), Text(@Round(2.5 * 4)), Text("c")])\nx = ok\n  ? 1\n  : 2\ny = 1\n';
    let last = '';
    for (let i = 0; i <= code.length; i++) {
      const now = cut(code.slice(0, i));
      expect(now.startsWith(last), `@${i}`).toBe(true);
      last = now;
    }
  });
});
