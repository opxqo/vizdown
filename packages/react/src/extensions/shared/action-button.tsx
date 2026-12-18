import { library as intelligentUiLibrary } from '@openuidev/intelligent-ui-library';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
} from 'react';
export { buttonSizeSchema as size, buttonVariantSchema as variant } from '@vizdown/spec';

/**
 * Two small action primitives the OpenUI action set lacks: copying text to the
 * clipboard and saving a generated file. Both render the library's own Button,
 * so they look exactly like every other button; a capture-phase click handler
 * runs the action instead of the Button's default "send to assistant".
 */

export const LibButton = intelligentUiLibrary.components.Button.component as ComponentType<{
  props: Record<string, unknown>;
  renderNode: (node: unknown) => ReactNode;
}>;

export function useFlash(ms = 1500) {
  const [on, setOn] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const flash = useCallback(() => {
    setOn(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOn(false), ms);
  }, [ms]);
  return [on, flash] as const;
}

export function Intercept({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const capture = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    onClick();
  };
  return (
    <div onClickCapture={capture} style={{ display: 'contents' }}>
      {children}
    </div>
  );
}
