/**
 * The four display states every extension tells apart (T011, docs: extensions/conventions).
 *
 * - generating: streaming or editing, parameters incomplete or not valid yet
 * - empty: stream finished, valid shape, genuinely no data
 * - invalid: stream finished, parameters are wrong
 * - ready: parameters complete and valid
 */
export type DisplayState = 'generating' | 'empty' | 'invalid' | 'ready';

export function displayState({
  streaming,
  valid,
  empty,
}: {
  streaming: boolean;
  /** Parameters are complete and valid. */
  valid: boolean;
  /** No data at all, as opposed to data of the wrong shape. Only read when not valid. */
  empty: boolean;
}): DisplayState {
  if (valid) return 'ready';
  if (streaming) return 'generating';
  return empty ? 'empty' : 'invalid';
}

/** What to draw for a state, given whether an earlier valid result is kept. */
export function displayPlan(state: DisplayState, hasLastGood: boolean) {
  return {
    /** Draw the current or the last valid result. */
    showResult: state === 'ready' || ((state === 'generating' || state === 'invalid') && hasLastGood),
    /** The small "Editing" note over a kept result. */
    showEditing: state === 'generating' && hasLastGood,
    showSkeleton: state === 'generating' && !hasLastGood,
    showEmpty: state === 'empty',
    /** The one-line error, above a kept result if there is one. */
    showError: state === 'invalid',
  };
}
