import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export type DeviceKind = 'desktop' | 'tablet' | 'phone';

/** Screen size in CSS pixels and the bezel around it. Content lays out at the real width. */
const DEVICES = {
  phone: { width: 390, height: 844, bezel: 12 },
  tablet: { width: 768, height: 1024, bezel: 20 },
} as const;

/** Room kept around a device inside the stage (stage padding + label). */
const STAGE_PADDING = 28;
const LABEL_SPACE = 36;
const MIN_SCALE = 0.5;

function StatusBar({ kind }: { kind: 'phone' | 'tablet' }) {
  return (
    <div className="vz-dev__status" aria-hidden>
      <span className="vz-dev__time">9:41</span>
      <span className="vz-dev__icons">
        {kind === 'phone' ? (
          <svg width="17" height="11" viewBox="0 0 17 11">
            <rect x="0" y="7" width="3" height="4" rx="0.8" fill="currentColor" />
            <rect x="4.5" y="5" width="3" height="6" rx="0.8" fill="currentColor" />
            <rect x="9" y="2.5" width="3" height="8.5" rx="0.8" fill="currentColor" />
            <rect x="13.5" y="0" width="3" height="11" rx="0.8" fill="currentColor" />
          </svg>
        ) : null}
        <svg width="15" height="11" viewBox="0 0 15 11">
          <path
            fill="currentColor"
            d="M7.5 2.2c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.4 9.4 0 0 0 7.5.6 9.4 9.4 0 0 0 .9 3.2L2 4.3a7.8 7.8 0 0 1 5.5-2.1Zm0 3.2c1.2 0 2.3.4 3.2 1.2l1.1-1.1a6.3 6.3 0 0 0-8.6 0l1.1 1.1c.9-.8 2-1.2 3.2-1.2Zm0 3.1c.4 0 .8.1 1.1.4L7.5 10 6.4 8.9c.3-.3.7-.4 1.1-.4Z"
          />
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.2" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
          <path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

function BrowserChrome({ address }: { address: string }) {
  return (
    <div className="vz-dev__chrome" aria-hidden>
      <span className="vz-dev__lights">
        <i />
        <i />
        <i />
      </span>
      <span className="vz-dev__address">
        <svg width="10" height="12" viewBox="0 0 10 12">
          <path
            fill="currentColor"
            d="M5 0a3 3 0 0 0-3 3v2H1.5C.7 5 0 5.7 0 6.5v4C0 11.3.7 12 1.5 12h7c.8 0 1.5-.7 1.5-1.5v-4C10 5.7 9.3 5 8.5 5H8V3a3 3 0 0 0-3-3Zm-1.7 5V3a1.7 1.7 0 0 1 3.4 0v2H3.3Z"
          />
        </svg>
        {address}
      </span>
    </div>
  );
}

/**
 * The preview inside a device:
 * - desktop: a browser window whose page centers content in ChatGPT's 768px reading column;
 * - tablet, phone: the device at its real CSS size (status bar, home indicator), scaled
 *   down to fit the stage when needed while layout still happens at the real width.
 * The element tree is the same for every kind, so switching devices keeps the preview
 * mounted (program state and charts survive).
 */
export function DeviceFrame({
  kind,
  label,
  address,
  children,
}: {
  kind: DeviceKind;
  label: string;
  address: string;
  children: ReactNode;
}) {
  const handheld = kind === 'desktop' ? null : DEVICES[kind];
  const outerW = handheld ? handheld.width + handheld.bezel * 2 : 0;
  const outerH = handheld ? handheld.height + handheld.bezel * 2 : 0;
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!outerW) return;
    const fit = fitRef.current;
    const stage = fit?.closest<HTMLElement>('.ds-play__stage');
    const scroller = stage?.parentElement;
    if (!fit || !stage || !scroller) return;
    const measure = () => {
      const availW = fit.clientWidth;
      const availH = scroller.clientHeight - STAGE_PADDING * 2 - LABEL_SPACE;
      const s = Math.min(1, availW / outerW, availH / outerH);
      setScale(Math.max(MIN_SCALE, Math.floor(s * 100) / 100));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(fit);
    ro.observe(scroller);
    return () => {
      ro.disconnect();
      setScale(null);
    };
  }, [outerW, outerH]);

  const s = scale ?? 1;
  return (
    <div ref={fitRef} className="vz-dev-fit" data-device={kind}>
      <div
        className="vz-dev-fit__box"
        style={
          handheld
            ? { width: outerW * s, height: outerH * s, visibility: scale === null ? 'hidden' : undefined }
            : undefined
        }
      >
        <div
          className={`vz-dev vz-dev--${kind}`}
          style={
            handheld
              ? { width: outerW, height: outerH, padding: handheld.bezel, transform: `scale(${s})` }
              : undefined
          }
        >
          {kind === 'phone' ? (
            <span className="vz-dev__buttons" aria-hidden>
              <i className="vz-dev__btn vz-dev__btn--action" />
              <i className="vz-dev__btn vz-dev__btn--vol-up" />
              <i className="vz-dev__btn vz-dev__btn--vol-down" />
              <i className="vz-dev__btn vz-dev__btn--power" />
            </span>
          ) : null}
          {kind === 'tablet' ? <span className="vz-dev__camera" aria-hidden /> : null}
          {kind === 'desktop' ? <BrowserChrome address={address} /> : null}
          <div className="vz-dev__screen">
            {kind === 'phone' ? <span className="vz-dev__island" aria-hidden /> : null}
            {kind === 'desktop' ? null : <StatusBar kind={kind} />}
            <div className="vz-dev__content">{children}</div>
            {kind === 'desktop' ? null : <span className="vz-dev__home" aria-hidden />}
          </div>
        </div>
      </div>
      {handheld ? (
        <div className="vz-dev-fit__label">
          {label} · {handheld.width} × {handheld.height}
          {s < 1 ? ` · ${Math.round(s * 100)}%` : ''}
        </div>
      ) : null}
    </div>
  );
}
