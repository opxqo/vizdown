import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  title?: string;
}

/**
 * Equal-width segmented control with a sliding selection pill.
 * The pill is positioned purely with CSS (translateX by index), so it animates
 * without measuring the DOM.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'sm',
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'xs' | 'sm';
}) {
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="relative grid auto-cols-fr grid-flow-col rounded-lg border border-fd-border bg-fd-secondary/60 p-0.5"
    >
      <span
        aria-hidden
        className="vz-segmented-pill pointer-events-none absolute inset-y-0.5 left-0.5 rounded-md bg-fd-background shadow-sm ring-1 ring-fd-border/60"
        style={{
          width: `calc((100% - 4px) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={opt.title}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md font-medium transition-colors ${
              size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
            } ${active ? 'text-fd-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground'}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
