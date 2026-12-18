import { describe, expect, it } from 'vitest';
import { checkDiagram, displayPlan, displayState, isEmptyChartData, isRenderable } from '@vizdown/spec';
import { DIAGRAM_PRESETS } from '../data/diagram-presets';
import { CHART_PRESETS } from '../data/chart-presets';

describe('display states', () => {
  it('maps streaming, validity and emptiness to the four states', () => {
    expect(displayState({ streaming: true, valid: true, empty: false })).toBe('ready');
    expect(displayState({ streaming: false, valid: true, empty: false })).toBe('ready');
    expect(displayState({ streaming: true, valid: false, empty: true })).toBe('generating');
    expect(displayState({ streaming: true, valid: false, empty: false })).toBe('generating');
    expect(displayState({ streaming: false, valid: false, empty: true })).toBe('empty');
    expect(displayState({ streaming: false, valid: false, empty: false })).toBe('invalid');
  });

  it('keeps the last valid result while generating and above an error', () => {
    expect(displayPlan('generating', false)).toMatchObject({ showSkeleton: true, showResult: false, showEditing: false });
    expect(displayPlan('generating', true)).toMatchObject({ showSkeleton: false, showResult: true, showEditing: true });
    expect(displayPlan('invalid', true)).toMatchObject({ showResult: true, showError: true, showEditing: false });
    expect(displayPlan('invalid', false)).toMatchObject({ showResult: false, showError: true });
    expect(displayPlan('empty', true)).toMatchObject({ showResult: false, showEmpty: true });
    expect(displayPlan('ready', false)).toMatchObject({ showResult: true, showError: false, showSkeleton: false });
  });

  it('never shows two states at once', () => {
    for (const state of ['generating', 'empty', 'invalid', 'ready'] as const) {
      for (const kept of [false, true]) {
        const p = displayPlan(state, kept);
        expect([p.showSkeleton, p.showEmpty, p.showError && !p.showResult].filter(Boolean).length).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('SemanticDiagram check', () => {
  it('accepts every preset', () => {
    for (const p of DIAGRAM_PRESETS) {
      const check = checkDiagram(p.spec);
      expect(check.problems, p.id).toEqual([]);
      expect(check.drawable, p.id).toBe(true);
    }
  });

  it('tells empty, unknown layout and dangling edges apart', () => {
    expect(checkDiagram({ layout: 'flow', nodes: [] })).toMatchObject({ empty: true, drawable: false, problems: [] });
    expect(checkDiagram(undefined)).toMatchObject({ empty: true, drawable: false });
    expect(checkDiagram({ layout: 'nope' as never, nodes: [{ id: 'a', label: 'A' }] as never }).problems[0]).toMatch(/unknown layout/);
    const dangling = checkDiagram({
      layout: 'flow',
      nodes: [{ id: 'a', label: 'A' }] as never,
      edges: [{ from: 'a', to: 'b' }] as never,
    });
    expect(dangling.drawable).toBe(true);
    expect(dangling.problems[0]).toMatch(/missing node "b"/);
  });
});

describe('InteractiveChart validity', () => {
  it('renders every preset', () => {
    for (const p of CHART_PRESETS) expect(isRenderable(p.spec), p.id).toBe(true);
  });

  it('tells empty data from data of the wrong shape', () => {
    expect(isEmptyChartData({ chartType: 'bar' })).toBe(true);
    expect(isEmptyChartData({ chartType: 'bar', data: { categories: [], series: [] } } as never)).toBe(true);
    expect(isEmptyChartData({ chartType: 'bar', data: { items: [{ label: 'a', value: 1 }] } } as never)).toBe(false);
    expect(isRenderable({ chartType: 'bar', data: { items: [{ label: 'a', value: 1 }] } } as never)).toBe(false);
    expect(isEmptyChartData({ chartType: 'gauge', data: { value: 0 } } as never)).toBe(false);
  });
});
