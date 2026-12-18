import { useEffect, useState, type RefObject } from 'react';
import type { Surface } from '../data-visualization/interactive-chart/themes.js';

/**
 * Resolves light/dark surface in strict order:
 * 1. nearest `[data-openui-theme]`
 * 2. nearest `[data-vizdown-theme]`
 * 3. `document.documentElement.classList.contains('dark')`
 */
export function resolveSurfaceFromContainer(el: HTMLElement | null): Surface {
  const openuiAttr = el?.closest('[data-openui-theme]')?.getAttribute('data-openui-theme');
  if (openuiAttr === 'light' || openuiAttr === 'dark') return openuiAttr;
  const vizdownAttr = el?.closest('[data-vizdown-theme]')?.getAttribute('data-vizdown-theme');
  if (vizdownAttr === 'light' || vizdownAttr === 'dark') return vizdownAttr;
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

/** Light or dark, from the nearest theme scope, else the page root class. */
export function useSurface(ref: RefObject<HTMLElement | null>): Surface {
  const [mode, setMode] = useState<Surface>('light');
  useEffect(() => {
    const read = () => {
      setMode(resolveSurfaceFromContainer(ref.current));
    };
    read();
    const obs = new MutationObserver(read);
    const openuiScoped = ref.current?.closest('[data-openui-theme]');
    if (openuiScoped) obs.observe(openuiScoped, { attributes: true, attributeFilter: ['data-openui-theme'] });
    const vizdownScoped = ref.current?.closest('[data-vizdown-theme]');
    if (vizdownScoped && vizdownScoped !== openuiScoped) {
      obs.observe(vizdownScoped, { attributes: true, attributeFilter: ['data-vizdown-theme'] });
    } else if (vizdownScoped && vizdownScoped === openuiScoped) {
      obs.observe(vizdownScoped, {
        attributes: true,
        attributeFilter: ['data-openui-theme', 'data-vizdown-theme'],
      });
    }
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, [ref]);
  return mode;
}

/**
 * False on the server and in the first client render. OpenUI fills `$state` in an
 * effect, so until then readings would be computed from empty state; this flips in
 * the same effect pass, and the next render already sees the initialized state.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
