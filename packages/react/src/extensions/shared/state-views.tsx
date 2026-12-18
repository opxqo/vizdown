import type { CSSProperties } from 'react';

/**
 * Shared views for the four display states (see ./display-state.ts). Colors come in
 * as props so each component keeps its own theme tokens.
 */

export function StateSkeleton({ height, label }: { height: number; label?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="vz-skeleton"
      style={{ height, width: '100%', borderRadius: 12, opacity: 0.7 }}
    />
  );
}

export function StateEmpty({ height, label, muted, line }: { height: number; label: string; muted: string; line: string }) {
  return (
    <div
      style={{
        height,
        width: '100%',
        display: 'grid',
        placeItems: 'center',
        borderRadius: 12,
        border: `1px dashed ${line}`,
        color: muted,
        fontSize: 12,
      }}
    >
      {label}
    </div>
  );
}

/** The one-line error. Long messages are clipped to one line; the full text is in the tooltip. */
export function StateError({ name, message, color, style }: { name: string; message: string; color: string; style?: CSSProperties }) {
  const text = `${name}: ${message}`;
  return (
    <div
      role="alert"
      title={text}
      style={{
        padding: '6px 10px',
        borderRadius: 8,
        border: `1px dashed ${color}`,
        color,
        fontSize: 12,
        lineHeight: '18px',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        ...style,
      }}
    >
      {text}
    </div>
  );
}

/** The small "Editing" note drawn over a kept result. */
export function EditingNote({ label, color, background, shadow }: { label: string; color: string; background: string; shadow?: string }) {
  return (
    <div
      aria-live="polite"
      style={{
        position: 'absolute',
        right: 8,
        bottom: 8,
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: 12,
        color,
        background,
        boxShadow: shadow,
      }}
    >
      {label}
    </div>
  );
}
