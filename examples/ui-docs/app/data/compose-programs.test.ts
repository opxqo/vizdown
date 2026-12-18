import { createParser, createStore, evaluateRoot, type ElementNode } from '@openuidev/lang-core';
import { library as intelligentUiLibrary } from '@openuidev/intelligent-ui-library';
import { describe, expect, it } from 'vitest';
import { checkMeter, checkPlot, stableStreamPrefix } from '@vizdown/spec';
import {
  ClearOnChange,
  CopyButton,
  DownloadButton,
  JsonFunction,
  Meter,
  Plot,
} from '@vizdown/react/extensions';
import { COMPOSE_CODE_EN, COMPOSE_CODE_ZH, COMPOSE_IDS, type ComposeId } from './compose-programs';

// docsLibrary minus the chart/diagram extensions, which pull in site-only path aliases.
const library = intelligentUiLibrary.extend({
  components: { add: [CopyButton, DownloadButton, ClearOnChange, Meter, Plot] },
  functions: { add: [JsonFunction] },
});
const schema = library.toJSONSchema();
const parser = createParser(schema);
const functions = Object.fromEntries(
  Object.entries(schema.functions ?? {}).flatMap(([name, s]) => {
    const fn = (library.functions as Record<string, { fn?: unknown }>)[name]?.fn;
    return fn ? [[name, { ...s, fn }]] : [];
  }),
);

const TABLES = [
  ['zh', COMPOSE_CODE_ZH],
  ['en', COMPOSE_CODE_EN],
] as const;

/** Evaluates a program with some $state overridden, returning every element node. */
function evaluateWith(code: string, state: Record<string, unknown> = {}): ElementNode[] {
  const result = parser.parse(code);
  const store = createStore();
  store.initialize({ ...result.stateDeclarations }, {});
  for (const [k, v] of Object.entries(state)) store.set(k, v);
  const root = evaluateRoot(result, {
    ctx: { getState: (n) => store.get(n), resolveRef: () => undefined, functions: functions as never },
    library,
    store,
  });
  const out: ElementNode[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      const node = v as ElementNode;
      if (node.type === 'element') {
        out.push(node);
        Object.values(node.props).forEach(walk);
      }
    }
  };
  walk(root);
  return out;
}

const of = (nodes: ElementNode[], type: string) => nodes.filter((n) => n.typeName === type).map((n) => n.props);
const titles = (nodes: ElementNode[]) => of(nodes, 'Title').map((p) => p.text);
const meters = (nodes: ElementNode[]) => of(nodes, 'Meter').map((p) => (p.spec as { value: number }).value);
const badge = (nodes: ElementNode[]) => of(nodes, 'Badge').map((p) => p.text)[0];
const highlight = (nodes: ElementNode[]) => {
  const spec = of(nodes, 'Plot')[0].spec as { layers: Array<{ role?: string; data: Record<string, number>[] }> };
  return spec.layers.find((l) => l.role === 'highlight')?.data[0];
};

describe('Composable programs (T010)', () => {
  it('parse in both languages with zero errors', () => {
    for (const [lang, table] of TABLES) {
      for (const id of COMPOSE_IDS) {
        const result = parser.parse(table[id]);
        expect(result.meta.errors, `${lang}/${id}`).toEqual([]);
        expect(result.meta.unresolved, `${lang}/${id}`).toEqual([]);
        expect(result.root, `${lang}/${id}`).toBeTruthy();
      }
    }
  });

  it('keep the English build free of Chinese text', () => {
    for (const id of COMPOSE_IDS) expect(/[一-鿿]/.test(COMPOSE_CODE_EN[id]), id).toBe(false);
  });

  it('give 01 and 02 exactly the same component set', () => {
    const set = (id: ComposeId) =>
      [...new Set([...COMPOSE_CODE_ZH[id].matchAll(/(?<![@\w])([A-Z][A-Za-z]+)\(/g)].map((m) => m[1]))].sort();
    expect(set('compose-02-discount')).toEqual(set('compose-01-concurrency'));
  });

  it('01: concurrency readings at 8 and 32', () => {
    const code = COMPOSE_CODE_ZH['compose-01-concurrency'];
    const at8 = evaluateWith(code);
    expect(titles(at8)).toContain('110 ms');
    expect(meters(at8)).toEqual([31, 36]);
    expect(badge(at8)).toBe('负载正常');
    expect(highlight(at8)).toEqual({ c: 8, latency: 110 });

    const at32 = evaluateWith(code, { $c: 32 });
    expect(titles(at32)).toContain('590 ms');
    expect(meters(at32)).toEqual([89, 80]);
    expect(badge(at32)).toBe('负载异常');
    expect(highlight(at32)).toEqual({ c: 32, latency: 590 });

    const plot = of(at8, 'Plot')[0].spec as { layers: Array<{ mark: string; data: Record<string, number>[] }> };
    expect(plot.layers.map((l) => l.mark)).toEqual(['line', 'rule', 'point']);
    expect(plot.layers[0].data).toHaveLength(33);
    expect(plot.layers[1].data).toEqual([{ limit: 400 }]);
    expect(checkPlot(plot).status).toBe('ready');
  });

  it('02: discount readings at 10% and 40%', () => {
    const code = COMPOSE_CODE_ZH['compose-02-discount'];
    const at10 = evaluateWith(code);
    expect(titles(at10)).toEqual(expect.arrayContaining(['¥270', '¥30']));
    expect(meters(at10)).toEqual([11.1, 90]);
    expect(badge(at10)).toBe('高于成本');

    const at40 = evaluateWith(code, { $d: 40 });
    expect(titles(at40)).toEqual(expect.arrayContaining(['¥180', '-¥60']));
    expect(meters(at40)).toEqual([-33.3, 60]);
    expect(badge(at40)).toBe('低于成本');
    expect(highlight(at40)).toEqual({ d: 40, margin: -60 });
    for (const spec of of(at40, 'Meter').map((p) => p.spec)) expect(checkMeter(spec).status).toBe('ready');

    expect(badge(evaluateWith(code, { $d: 20 }))).toBe('刚好保本');
  });

  it('03: the JSON preview follows shared state', () => {
    const code = COMPOSE_CODE_EN['compose-03-config'];
    const nodes = evaluateWith(code, { $name: 'Planner', $preview: true, $temp: 1.2 });
    const json = of(nodes, 'Code')[0].code as string;
    expect(JSON.parse(json)).toMatchObject({ name: 'Planner', temperature: 1.2, tools: { webSearch: true } });
    expect(of(nodes, 'CopyButton').find((p) => p.text === json)).toBeTruthy();
    expect(of(nodes, 'Input').length).toBe(2);
  });

  it('03: an over-limit configuration cannot be confirmed, and any field change clears it', () => {
    for (const code of [COMPOSE_CODE_EN['compose-03-config'], COMPOSE_CODE_ZH['compose-03-config']]) {
      const confirm = (nodes: ElementNode[]) => of(nodes, 'Button').find((p) => p.color === 'primary');
      const ok = evaluateWith(code, { $saved: true });
      expect(confirm(ok)?.disabled).toBe(false);
      expect(of(ok, 'Badge').length).toBe(1);

      const huge = evaluateWith(code, { $task: '汉'.repeat(30000), $saved: true, $preview: true });
      expect(confirm(huge)?.disabled).toBe(true);
      expect(of(huge, 'Badge').length).toBe(0); // no "confirmed" badge without JSON
      expect(of(huge, 'Code').length).toBe(0); // no preview, so no copy button for an empty string
      expect(of(huge, 'CopyButton').some((p) => p.text === '')).toBe(false);
      expect(of(huge, 'Caption').some((p) => /64 KB/.test(String(p.text)))).toBe(true);

      // ClearOnChange watches the raw config, so it changes even when the JSON is "".
      const watch = (state: Record<string, unknown>) => of(evaluateWith(code, state), 'ClearOnChange')[0].watch;
      const big = { $task: '汉'.repeat(30000) };
      expect(watch({ ...big, $mode: 'fast' })).not.toEqual(watch({ ...big, $mode: 'deep' }));
    }
  });

  it('every character prefix evaluates without throwing', () => {
    for (const [lang, table] of TABLES) {
      for (const id of COMPOSE_IDS) {
        const code = table[id];
        for (let i = 1; i <= code.length; i++) {
          expect(() => evaluateWith(code.slice(0, i)), `${lang}/${id}@${i}`).not.toThrow();
        }
      }
    }
  });

  // What the playground feeds the renderer while streaming: every character prefix,
  // minus a trailing token that may still grow. Whatever a Meter or Plot shows must
  // then be final: the same reading, scale, unit, rows and layers as the full program.
  it('while streaming, Meter and Plot only ever show final values', () => {
    for (const [lang, table] of TABLES) {
      for (const id of COMPOSE_IDS) {
        const code = table[id];
        const finalMeters = of(evaluateWith(code), 'Meter').map((p) => p.spec as Record<string, unknown>);
        const finalPlots = of(evaluateWith(code), 'Plot').map((p) => p.spec as { layers: unknown[] } & Record<string, unknown>);
        let shownMeters = 0;
        let shownPlots = 0;
        for (let i = 1; i <= code.length; i++) {
          const at = `${lang}/${id}@${i}`;
          const nodes = evaluateWith(stableStreamPrefix(code.slice(0, i)));
          of(nodes, 'Meter').forEach((p, k) => {
            const checked = checkMeter(p.spec, true);
            if (checked.status !== 'ready') return;
            shownMeters++;
            const final = finalMeters[k];
            for (const [key, value] of Object.entries(checked.spec)) expect(value, `${at} meter ${k}.${key}`).toEqual(final[key]);
          });
          of(nodes, 'Plot').forEach((p, k) => {
            const checked = checkPlot(p.spec, true);
            if (checked.status !== 'ready') return;
            shownPlots++;
            const final = finalPlots[k];
            const { layers, ...rest } = checked.spec;
            for (const [key, value] of Object.entries(rest)) expect(value, `${at} plot.${key}`).toEqual(final[key]);
            layers.forEach((layer, j) => expect(layer, `${at} layer ${j}`).toEqual(final.layers[j]));
          });
        }
        if (id !== 'compose-03-config') {
          expect(shownMeters, `${lang}/${id} meters shown`).toBeGreaterThan(0);
          expect(shownPlots, `${lang}/${id} plots shown`).toBeGreaterThan(0);
        }
      }
    }
  });

  // Shared playback, any program: what reaches the renderer while streaming never
  // shows a value the finished program would not show (e.g. `Text(100 * 8)` → 0).
  it('stream tail never yields an intermediate value in short native programs', () => {
    const programs = [
      'root = Text(100 * 8)',
      'root = Col([Text("a" + "b"), Text(@Round(2.5 * 4)), s])\ns = Slider($x, 1, 32, 1)\n$x = 5',
      // Values are defined before the views that show them; a forward reference shows
      // OpenUI's own placeholder for an unresolved name until it arrives (not a cut).
      'price = 65 + 2 * 8 + 0.45 * 64\nroot = Col([Title(price + " ms"), Badge(price > 400 ? "high" : "low")])',
      'root = Col([Text(@Round(2.5 * 4)), Text(((1 + 2) * 3)), Text("a, (b) # c")])',
      // Codex, third acceptance: a closed call followed by an operator.
      'root = Text(0)     != null ? Text(800) : Text(99)',
      // Codex, fourth acceptance: the left side cut at an argument or item comma.
      'root = Text(0, "sm")     != null ? Text(800) : Text(99)',
      'root = Col([Text(0), Text(1)])     != null ? Text(800) : Text(99)',
      'root = Col([\n  Text(0),\n  Text(1)\n]) != null ? Text(800) : Text(99)\nx = 1',
      // OpenUI continues a statement on a line that starts with `?`.
      'root = Text(0)\n  ? Text(800)\n  : Text(99)\nx = 1',
      'v = 5\nroot = Col([Text(v, "sm") != null ? Text(800) : Text(99), Text([1, 2, 3].length)])\nx = 1',
      'root = Col([Card([Text("a"), Text(@Sum([1, 2, 30]))]), Text((1 + 2) * 23), Text(@Round(90.4))])\ntotal = 210\nroot2 = Text(total)',
    ];
    const shown = (nodes: ElementNode[]) => ({
      texts: nodes.flatMap((n) => Object.values(n.props).filter((v): v is string | number => typeof v === 'string' || typeof v === 'number')),
      sliders: of(nodes, 'Slider').map((p) => [p.min, p.max]),
    });
    for (const code of programs) {
      const final = shown(evaluateWith(code));
      for (let i = 1; i <= code.length; i++) {
        const now = shown(evaluateWith(stableStreamPrefix(code.slice(0, i))));
        for (const t of now.texts) expect(final.texts, `${code}@${i}`).toContain(t);
        for (const s of now.sliders) expect(final.sliders, `${code}@${i}`).toContainEqual(s);
      }
    }
  });

  it('once finished, every Meter and Plot in the programs is ready', () => {
    for (const [lang, table] of TABLES) {
      for (const id of COMPOSE_IDS) {
        const nodes = evaluateWith(table[id]);
        for (const p of of(nodes, 'Meter')) expect(checkMeter(p.spec).status, `${lang}/${id}`).toBe('ready');
        for (const p of of(nodes, 'Plot')) expect(checkPlot(p.spec).status, `${lang}/${id}`).toBe('ready');
      }
    }
  });
});
