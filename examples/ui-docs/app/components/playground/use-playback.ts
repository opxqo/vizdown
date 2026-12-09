import { useCallback, useEffect, useRef, useState } from 'react';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'done';

export interface PlaybackState {
  status: PlaybackStatus;
  prefix: string;
  chunkIndex: number;
  totalChunks: number;
}

export interface PlaybackControls {
  state: PlaybackState;
  speed: number;
  setSpeed: (speed: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  step: () => void;
  reset: () => void;
}

/**
 * Splits OpenUI Lang source into realistic LLM-sized token chunks (~16-28 chars)
 * so streaming playback demonstrates incremental parsing & progressive rendering.
 */
function chunkSource(code: string): string[] {
  const chunks: string[] = [];
  let i = 0;
  let step = 0;
  while (i < code.length) {
    // Deterministic pseudo-LLM token burst size (14..28 chars)
    const size = 14 + ((step * 7 + 5) % 15);
    chunks.push(code.slice(i, i + size));
    i += size;
    step++;
  }
  return chunks;
}

export function usePlayback(code: string): PlaybackControls {
  const [speed, setSpeed] = useState(1);
  const [state, setState] = useState<PlaybackState>({
    status: 'idle',
    prefix: code,
    chunkIndex: 0,
    totalChunks: 0,
  });

  const chunksRef = useRef<string[]>([]);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    chunksRef.current = [];
    setState({
      status: 'idle',
      prefix: code,
      chunkIndex: 0,
      totalChunks: 0,
    });
  }, [clearTimer, code]);

  const advance = useCallback(() => {
    setState((prev) => {
      const chunks = chunksRef.current;
      const nextIdx = prev.chunkIndex + 1;
      if (nextIdx >= chunks.length) {
        clearTimer();
        return {
          status: 'done',
          prefix: chunks.join(''),
          chunkIndex: chunks.length,
          totalChunks: chunks.length,
        };
      }
      return {
        ...prev,
        prefix: chunks.slice(0, nextIdx).join(''),
        chunkIndex: nextIdx,
      };
    });
  }, [clearTimer]);

  const start = useCallback(() => {
    clearTimer();
    const chunks = chunkSource(code);
    chunksRef.current = chunks;
    if (chunks.length === 0) {
      setState({ status: 'done', prefix: '', chunkIndex: 0, totalChunks: 0 });
      return;
    }
    setState({
      status: 'playing',
      prefix: chunks[0],
      chunkIndex: 1,
      totalChunks: chunks.length,
    });
  }, [clearTimer, code]);

  const pause = useCallback(() => {
    clearTimer();
    setState((prev) => (prev.status === 'playing' ? { ...prev, status: 'paused' } : prev));
  }, [clearTimer]);

  const resume = useCallback(() => {
    setState((prev) => (prev.status === 'paused' ? { ...prev, status: 'playing' } : prev));
  }, []);

  const step = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'paused') return prev;
      const chunks = chunksRef.current;
      const nextIdx = prev.chunkIndex + 1;
      if (nextIdx >= chunks.length) {
        return {
          status: 'done',
          prefix: chunks.join(''),
          chunkIndex: chunks.length,
          totalChunks: chunks.length,
        };
      }
      return {
        ...prev,
        prefix: chunks.slice(0, nextIdx).join(''),
        chunkIndex: nextIdx,
      };
    });
  }, []);

  useEffect(() => {
    clearTimer();
    if (state.status !== 'playing') return;
    const intervalMs = Math.max(16, Math.round(55 / speed));
    timerRef.current = window.setInterval(advance, intervalMs);
    return clearTimer;
  }, [state.status, speed, advance, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  return { state, speed, setSpeed, start, pause, resume, step, reset };
}
