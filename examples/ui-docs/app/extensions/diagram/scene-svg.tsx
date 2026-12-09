import type {
  SceneEdge,
  SceneGraph,
  SceneGroup,
  SceneGuide,
  SceneNode,
  SceneOverlay,
} from './schema';
import { fitLabel, fitText, type TextMetricsInput } from './text-fit';
import { toneColor, type EdgeStyle, type ResolvedDiagramStyle } from './themes';

function clampText(text: unknown, max = 28): string {
  const s = typeof text === 'string' ? text : text == null ? '' : String(text);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/**
 * SVG <text> that fits `value` into `maxWidth`: first shrinks the font (down to 80%), then
 * truncates with an ellipsis. Never lets a label spill out of its shape.
 */
function FitText({
  value,
  maxWidth,
  metrics,
  ...rest
}: Omit<React.SVGProps<SVGTextElement>, 'fontSize'> & {
  value: unknown;
  maxWidth: number;
  metrics: TextMetricsInput;
}) {
  const fit = fitLabel(value, maxWidth, metrics);
  return (
    <text fontSize={fit.fontSize} {...rest}>
      {fit.text}
    </text>
  );
}

/** Horizontal room an overlay label has before it would cross the canvas edge (4px margin). */
function overlayRoom(o: SceneOverlay, left: number, right: number): number {
  const anchor = o.anchor ?? 'middle';
  const room =
    anchor === 'start' ? right - o.x - 4 : anchor === 'end' ? o.x - left - 4 : 2 * Math.min(o.x - left, right - o.x) - 8;
  return Math.max(16, room);
}

function routePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  edgeStyle: EdgeStyle,
  axis: 'vertical' | 'horizontal' = 'vertical',
): string {
  if (edgeStyle === 'straight') return `M ${x1} ${y1} L ${x2} ${y2}`;
  if (edgeStyle === 'bezier') {
    if (axis === 'vertical') {
      const my = (y1 + y2) / 2;
      return `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
    }
    const mx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
  }
  if (axis === 'vertical') {
    if (Math.abs(x1 - x2) < 1) return `M ${x1} ${y1} V ${y2}`;
    const my = (y1 + y2) / 2;
    return `M ${x1} ${y1} V ${my} H ${x2} V ${y2}`;
  }
  if (Math.abs(y1 - y2) < 1) return `M ${x1} ${y1} H ${x2}`;
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} H ${mx} V ${y2} H ${x2}`;
}

function dashArray(style?: 'solid' | 'dashed' | 'dotted'): string | undefined {
  if (style === 'dashed') return '4 2.5';
  if (style === 'dotted') return '1.5 2.5';
  return undefined;
}

function renderGuide(g: SceneGuide, i: number, style: ResolvedDiagramStyle) {
  if (g.kind === 'line') {
    const stroke = g.tone ? toneColor(style, g.tone).stroke : style.tokens.connector;
    return (
      <line
        key={`gd-${i}`}
        x1={g.x1}
        y1={g.y1}
        x2={g.x2}
        y2={g.y2}
        stroke={stroke}
        strokeOpacity={g.opacity ?? 0.6}
        strokeWidth={g.strokeWidth ?? 1}
        strokeDasharray={g.dashed ? '3 3' : undefined}
      />
    );
  }
  if (g.kind === 'path') {
    const col = g.tone ? toneColor(style, g.tone).stroke : style.tokens.connector;
    return (
      <path
        key={`gd-${i}`}
        d={g.d}
        fill={g.filled ? col : 'none'}
        stroke={g.filled ? 'none' : col}
        strokeWidth={g.strokeWidth ?? 1.3}
        opacity={g.opacity ?? 1}
      />
    );
  }
  if (g.kind === 'rect') {
    const c = toneColor(style, g.tone);
    return (
      <rect
        key={`gd-${i}`}
        x={g.x}
        y={g.y}
        width={g.w}
        height={g.h}
        rx={g.rx ?? 3}
        fill={c.fill}
        fillOpacity={g.fillOpacity ?? 0.06}
        stroke={g.strokeOpacity ? c.stroke : 'none'}
        strokeOpacity={g.strokeOpacity ?? 0}
        strokeWidth={g.strokeWidth ?? 0.7}
      />
    );
  }
  if (g.kind === 'dot') {
    return <circle key={`gd-${i}`} cx={g.cx} cy={g.cy} r={g.r} fill={style.tokens.connector} />;
  }
  if (g.kind === 'text') {
    const fill = g.tone ? toneColor(style, g.tone).stroke : style.tokens.muted;
    return (
      <text
        key={`gd-${i}`}
        x={g.x}
        y={g.y}
        textAnchor={g.anchor ?? 'middle'}
        fontSize={g.size ?? 8.5}
        fontWeight={g.weight ?? 500}
        fill={fill}
        opacity={g.opacity ?? 1}
      >
        {clampText(g.text, 24)}
      </text>
    );
  }
  // Lane track
  const c = toneColor(style, g.tone);
  return (
    <g key={`gd-${i}`}>
      <rect
        x={g.x}
        y={g.y}
        width={g.w}
        height={g.h}
        rx={5}
        fill={c.fill}
        fillOpacity={0.03}
        stroke={style.tokens.connector}
        strokeOpacity="0.4"
        strokeWidth="0.9"
      />
      <rect
        x={g.x}
        y={g.y}
        width={g.labelW}
        height={g.h}
        rx={5}
        fill={c.fill}
        fillOpacity={0.12}
      />
      <FitText
        x={g.x + g.labelW / 2}
        y={g.y + g.h / 2 + 3.5}
        textAnchor="middle"
        fontWeight="600"
        fill={style.tokens.ink}
        value={g.label}
        maxWidth={g.labelW - 8}
        metrics={{ fontSize: 9.5, weight: 600 }}
      />
    </g>
  );
}

function renderGroup(grp: SceneGroup, style: ResolvedDiagramStyle) {
  const c = grp.tone ? toneColor(style, grp.tone) : null;

  // Sleek tracked section header without outer box (e.g. RAG INDEXING / RETRIEVAL & GENERATION)
  if (grp.style === 'section') {
    return (
      <g key={`grp-${grp.id}`}>
        {grp.label ? (
          <text
            x={grp.x + 2}
            y={grp.y + 11}
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.4"
            fill={c ? c.stroke : style.tokens.muted}
          >
            {clampText(grp.label, 36)}
          </text>
        ) : null}
      </g>
    );
  }

  // Solid tinted panel (e.g. Event Bus)
  if (grp.style === 'solid') {
    const sc = c ?? toneColor(style, 'blue');
    return (
      <g key={`grp-${grp.id}`}>
        <rect
          x={grp.x}
          y={grp.y}
          width={grp.w}
          height={grp.h}
          rx={Math.max(6, style.radius)}
          fill={sc.fill}
          fillOpacity={Math.max(0.09, sc.fillOpacity * 1.1)}
          stroke={sc.stroke}
          strokeWidth={style.strokeWidth}
        />
        {grp.label ? (
          <text
            x={grp.centered ? grp.x + grp.w / 2 : grp.x + 12}
            y={grp.y + 16}
            textAnchor={grp.centered ? 'middle' : 'start'}
            fontSize="10.5"
            fontWeight="600"
            fill={sc.stroke}
          >
            {clampText(grp.label, 36)}
          </text>
        ) : null}
      </g>
    );
  }

  // Dashed container (e.g. Agent Harness, Cloud Infrastructure, Transformer Block)
  return (
    <g key={`grp-${grp.id}`}>
      <rect
        x={grp.x}
        y={grp.y}
        width={grp.w}
        height={grp.h}
        rx={Math.max(6, style.radius + 3)}
        fill={c ? c.fill : style.tokens.groupFill}
        fillOpacity={c ? 0.028 : style.tokens.groupFillOpacity}
        stroke={c ? c.stroke : style.tokens.groupStroke}
        strokeWidth={style.strokeWidth * 0.9}
        strokeDasharray="5 4"
      />
      {grp.label ? (
        <text
          x={grp.x + 12}
          y={grp.y + 17}
          fontSize="9.8"
          fontWeight="600"
          letterSpacing="0.02em"
          fill={c ? c.stroke : style.tokens.ink}
          opacity={c ? 0.95 : 0.88}
        >
          {clampText(grp.label, 36)}
        </text>
      ) : null}
    </g>
  );
}

function renderEdge(e: SceneEdge, style: ResolvedDiagramStyle, idPrefix: string) {
  const stroke = e.tone ? toneColor(style, e.tone).stroke : style.tokens.connector;

  if (e.ribbon && e.path) {
    const c = toneColor(style, e.tone);
    return (
      <path
        key={e.id}
        d={e.path}
        fill={c.fill}
        fillOpacity={e.fillOpacity ?? 0.18}
        stroke="none"
      />
    );
  }

  const d =
    e.path ??
    (e.x1 != null && e.y1 != null && e.x2 != null && e.y2 != null
      ? routePath(e.x1, e.y1, e.x2, e.y2, style.edgeStyle, e.axis)
      : '');
  if (!d) return null;

  const lx = e.labelX ?? (e.x1 != null && e.x2 != null ? (e.x1 + e.x2) / 2 : 0);
  const ly = e.labelY ?? (e.y1 != null && e.y2 != null ? (e.y1 + e.y2) / 2 : 0);
  const arrowEnd =
    e.arrow === 'end' || e.arrow === 'both' ? `url(#${idPrefix}-arrow)` : undefined;
  const arrowStart = e.arrow === 'both' ? `url(#${idPrefix}-arrow)` : undefined;
  const labelFill = e.labelTone ? toneColor(style, e.labelTone).stroke : style.tokens.muted;

  return (
    <g key={e.id}>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeOpacity={e.opacity ?? 1}
        strokeWidth={e.strokeWidth ?? style.strokeWidth}
        strokeDasharray={dashArray(e.style)}
        markerEnd={arrowEnd}
        markerStart={arrowStart}
      />
      {e.hollowTip ? (
        <polygon
          points={
            e.hollowTip.dir === 'up'
              ? `${e.hollowTip.x},${e.hollowTip.y + 1} ${e.hollowTip.x - 5.5},${e.hollowTip.y + 10.5} ${e.hollowTip.x + 5.5},${e.hollowTip.y + 10.5}`
              : `${e.hollowTip.x},${e.hollowTip.y - 1} ${e.hollowTip.x - 5.5},${e.hollowTip.y - 10.5} ${e.hollowTip.x + 5.5},${e.hollowTip.y - 10.5}`
          }
          fill={style.tokens.bg}
          stroke={stroke}
          strokeWidth="1.2"
        />
      ) : null}
      {e.label ? (
        <g>
          {!e.labelNoBg ? (
            <rect
              x={lx - Math.max(14, e.label.length * 2.9 + 5)}
              y={ly - 7}
              width={Math.max(28, e.label.length * 5.8 + 10)}
              height={13}
              rx={3}
              fill={style.tokens.bg}
              fillOpacity="0.92"
            />
          ) : null}
          <text
            x={lx}
            y={e.labelNoBg ? ly : ly + 2.5}
            textAnchor="middle"
            fontSize={e.labelNoBg ? 9 : 7.8}
            fontWeight={e.labelTone ? 500 : 400}
            fill={labelFill}
          >
            {clampText(e.label, 22)}
          </text>
        </g>
      ) : null}
    </g>
  );
}

function renderNode(n: SceneNode, style: ResolvedDiagramStyle, canvasRight: number) {
  const c = toneColor(style, n.tone);
  const cx = n.x + n.w / 2;
  const cy = n.y + n.h / 2;

  // Neural layer column (multiple circles + bottom layer title)
  if (n.neurons && n.neurons.length > 0) {
    return (
      <g key={n.id}>
        {n.neurons.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.cx}
            cy={pt.cy}
            r={pt.r}
            fill={c.fill}
            fillOpacity={c.fillOpacity * 1.6}
            stroke={c.stroke}
            strokeWidth={style.strokeWidth}
          />
        ))}
        <FitText
          x={cx}
          y={n.y + 12}
          textAnchor="middle"
          fontWeight="600"
          fill={style.tokens.muted}
          value={n.label}
          maxWidth={n.labelWidth ?? 64}
          metrics={{ fontSize: 8.5, weight: 600 }}
        />
      </g>
    );
  }

  // Slim vertical bar node with external left/right labels (Sankey 1:1)
  if (n.externalLabel) {
    const ext = n.externalLabel;
    const isLeft = ext.side === 'left';
    const tx = isLeft ? n.x - 7 : n.x + n.w + 7;
    const anchor = isLeft ? 'end' : 'start';
    const totalLines = ext.lines.length + (ext.sub ? 1 : 0);
    const lineH = 12;
    const baseY = cy - ((totalLines - 1) * lineH) / 2 + 3.5;
    const extRoom = Math.max(12, isLeft ? tx - 4 : canvasRight - tx - 4);

    return (
      <g key={n.id}>
        <rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={n.rx ?? 2.5}
          fill={c.fill}
          fillOpacity={n.fillOpacity ?? 0.5}
          stroke={c.stroke}
          strokeWidth={Math.min(1.2, style.strokeWidth)}
        />
        {ext.lines.map((line, li) => (
          <FitText
            key={li}
            x={tx}
            y={baseY + li * lineH}
            textAnchor={anchor}
            fontWeight={isLeft ? 500 : 500}
            fill={style.tokens.ink}
           value={line} maxWidth={extRoom} metrics={{ fontSize: isLeft ? 10 : 9.5, weight: 500 }} />
        ))}
        {ext.sub ? (
          <FitText
            x={tx}
            y={baseY + ext.lines.length * lineH - 0.5}
            textAnchor={anchor}
            fill={style.tokens.muted}
           value={ext.sub} maxWidth={extRoom} metrics={{ fontSize: 8.2 }} />
        ) : null}
      </g>
    );
  }

  // Soft borderless monospace chip (e.g. Event Bus topics)
  if (n.chip) {
    return (
      <g key={n.id}>
        <rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={n.rx ?? 3}
          fill={c.fill}
          fillOpacity={n.fillOpacity ?? 0.14}
        />
        <FitText
          x={cx}
          y={cy + 2.8}
          textAnchor="middle"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fill={style.tokens.ink}
         value={n.label} maxWidth={n.w - 6} metrics={{ fontSize: 7.5, mono: true }} />
      </g>
    );
  }

  // Gantt horizontal bar + left label
  if (n.barLabelX != null) {
    return (
      <g key={n.id}>
        <text x={n.barLabelX} y={n.y + n.h * 0.68} fontSize="10.5" fontWeight="500" fill={style.tokens.ink}>
          {clampText(n.label, 12)}
        </text>
        <rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={n.rx ?? Math.min(style.radius, 4)}
          fill={c.fill}
          fillOpacity={n.fillOpacity ?? 0.2}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
      </g>
    );
  }

  // Venn translucent circle with offset colored label
  if (n.vennCircle) {
    const r = Math.min(n.w, n.h) / 2;
    return (
      <g key={n.id}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={c.fill}
          fillOpacity={n.fillOpacity ?? 0.13}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
        <text
          x={n.vennCircle.labelX}
          y={n.vennCircle.labelY}
          textAnchor="middle"
          fontSize={n.titleSize ?? 13.5}
          fontWeight="600"
          fill={c.stroke}
        >
          {clampText(n.label, 14)}
        </text>
      </g>
    );
  }

  // Funnel trapezoid
  if (n.shape === 'trapezoid' && n.topWidth != null && n.bottomWidth != null) {
    const pts = [
      `${cx - n.topWidth / 2},${n.y}`,
      `${cx + n.topWidth / 2},${n.y}`,
      `${cx + n.bottomWidth / 2},${n.y + n.h}`,
      `${cx - n.bottomWidth / 2},${n.y + n.h}`,
    ].join(' ');
    return (
      <g key={n.id}>
        <polygon
          points={pts}
          fill={c.fill}
          fillOpacity={n.fillOpacity ?? 0.11}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
          strokeLinejoin="round"
        />
        <FitText
          x={cx}
          y={n.y + 16}
          textAnchor="middle"
          fontWeight={n.invertValueTone ? 500 : 600}
          fill={n.invertValueTone ? style.tokens.ink : c.titleFill}
         value={n.label} maxWidth={Math.min(n.topWidth, n.bottomWidth) - 10} metrics={{ fontSize: 10.2, weight: 600 }} />
        {n.sub ? (
          <FitText
            x={cx}
            y={n.y + 32}
            textAnchor="middle"
            fontWeight={n.invertValueTone ? 600 : 400}
            fill={n.invertValueTone ? c.stroke : style.tokens.muted}
           value={n.sub} maxWidth={Math.min(n.topWidth, n.bottomWidth) - 10} metrics={{ fontSize: n.invertValueTone ? 13 : 8.5, weight: n.invertValueTone ? 600 : 400 }} />
        ) : null}
      </g>
    );
  }

  // Cylinder (Database / Storage)
  if (n.shape === 'cylinder') {
    const ry = Math.min(7, n.h * 0.18);
    const rx = n.w / 2;
    return (
      <g key={n.id}>
        <path
          d={`M ${n.x} ${n.y + ry} V ${n.y + n.h - ry} A ${rx} ${ry} 0 0 0 ${n.x + n.w} ${n.y + n.h - ry} V ${n.y + ry}`}
          fill={c.fill}
          fillOpacity={c.fillOpacity}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
        <ellipse
          cx={cx}
          cy={n.y + ry}
          rx={rx}
          ry={ry}
          fill={c.fill}
          fillOpacity={Math.min(0.32, c.fillOpacity * 1.6)}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
        <FitText
          x={cx}
          y={n.sub ? n.y + n.h * 0.54 : n.y + n.h * 0.62}
          textAnchor="middle"
          fontWeight="600"
          fill={c.titleFill}
         value={n.label} maxWidth={n.w - 8} metrics={{ fontSize: 9.5, weight: 600 }} />
        {n.sub ? (
          <FitText x={cx} y={n.y + n.h * 0.8} textAnchor="middle" fill={style.tokens.muted} value={n.sub} maxWidth={n.w - 8} metrics={{ fontSize: 7.5 }} />
        ) : null}
      </g>
    );
  }

  // Diamond (Decision)
  if (n.shape === 'diamond') {
    const pts = `${cx},${n.y} ${n.x + n.w},${cy} ${cx},${n.y + n.h} ${n.x},${cy}`;
    return (
      <g key={n.id}>
        <polygon
          points={pts}
          fill={c.fill}
          fillOpacity={c.fillOpacity}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
        <FitText
          x={cx}
          y={n.sub ? cy - 1 : cy + 3}
          textAnchor="middle"
          fontWeight="600"
          fill={c.titleFill}
         value={n.label} maxWidth={n.w * 0.74} metrics={{ fontSize: 9.5, weight: 600 }} />
        {n.sub ? (
          <FitText x={cx} y={cy + 10} textAnchor="middle" fill={style.tokens.muted} value={n.sub} maxWidth={n.w * 0.6} metrics={{ fontSize: 7.5 }} />
        ) : null}
      </g>
    );
  }

  // Circle (Hub / Process / Entity / Timeline marker)
  if (n.shape === 'circle') {
    const r = Math.min(n.w, n.h) / 2;
    return (
      <g key={n.id}>
        <circle cx={cx} cy={cy} r={r} fill={style.tokens.bg} />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={c.fill}
          fillOpacity={n.fillOpacity ?? c.fillOpacity * 1.35}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
          strokeDasharray={n.dashed ? '3 4' : undefined}
        />
        <FitText
          x={cx}
          y={n.sub ? cy - 1 : cy + 3.2}
          textAnchor="middle"
          fontWeight="600"
          fill={c.titleFill}
         value={n.label} maxWidth={r * 2 - 8} metrics={{ fontSize: n.titleSize ?? 9.5, weight: 600 }} />
        {n.sub ? (
          <FitText x={cx} y={cy + 9.5} textAnchor="middle" fill={style.tokens.muted} value={n.sub} maxWidth={r * 2 - 12} metrics={{ fontSize: 7.5 }} />
        ) : null}
      </g>
    );
  }

  // ER Table
  if (n.shape === 'table') {
    const fields = n.fields ?? [];
    return (
      <g key={n.id}>
        <rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={Math.min(style.radius, 6)}
          fill={c.fill}
          fillOpacity={0.04}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
        <rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={25}
          rx={Math.min(style.radius, 5)}
          fill={c.fill}
          fillOpacity={0.14}
        />
        <FitText x={n.x + 10} y={n.y + 16.5} textAnchor="start" fontWeight="600" fill={c.stroke} value={n.label} maxWidth={n.w - 16} metrics={{ fontSize: 11.5, weight: 600 }} />
        {fields.map((f, fi) => (
          <FitText
            key={fi}
            x={n.x + 10}
            y={n.y + 40 + fi * 16}
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fill={style.tokens.ink}
           value={f} maxWidth={n.w - 16} metrics={{ fontSize: 9.2, mono: true }} />
        ))}
      </g>
    );
  }

  // UML Class
  if (n.shape === 'class') {
    const fields = n.fields ?? [];
    const methods = n.methods ?? [];
    const hHead = n.badge ? 28 : 22;
    const hFields = Math.max(18, fields.length * 13 + 8);
    return (
      <g key={n.id}>
        <rect
          x={n.x}
          y={n.y}
          width={n.w}
          height={n.h}
          rx={style.radius}
          fill={c.fill}
          fillOpacity={c.fillOpacity * 0.75}
          stroke={c.stroke}
          strokeWidth={style.strokeWidth}
        />
        {n.badge ? (
          <text x={cx} y={n.y + 10.5} textAnchor="middle" fontSize="7" fill={style.tokens.muted}>
            {n.badge}
          </text>
        ) : null}
        <FitText x={cx} y={n.y + (n.badge ? 22 : 15)} textAnchor="middle" fontWeight="600" fill={c.titleFill} value={n.label} maxWidth={n.w - 10} metrics={{ fontSize: 9.5, weight: 600 }} />
        <line x1={n.x} y1={n.y + hHead} x2={n.x + n.w} y2={n.y + hHead} stroke={c.stroke} strokeOpacity="0.6" strokeWidth="0.8" />
        {fields.map((f, i) => (
          <FitText key={i} x={n.x + 8} y={n.y + hHead + 12 + i * 13} fontFamily="ui-monospace, monospace" fill={style.tokens.ink} value={f} maxWidth={n.w - 12} metrics={{ fontSize: 7.8, mono: true }} />
        ))}
        <line x1={n.x} y1={n.y + hHead + hFields} x2={n.x + n.w} y2={n.y + hHead + hFields} stroke={c.stroke} strokeOpacity="0.6" strokeWidth="0.8" />
        {methods.map((m, i) => (
          <FitText key={i} x={n.x + 8} y={n.y + hHead + hFields + 12 + i * 13} fontFamily="ui-monospace, monospace" fill={style.tokens.ink} value={m} maxWidth={n.w - 12} metrics={{ fontSize: 7.8, mono: true }} />
        ))}
      </g>
    );
  }

  // Default: box / pill / actor
  const rx = n.rx ?? (n.shape === 'pill' ? n.h / 2 : style.radius);
  const hasSub = Boolean(n.sub && n.sub.trim().length > 0);
  const isSquareBadge = n.badgeStyle === 'square' && Boolean(n.badge);
  const titleColor = n.titleToneColor ? c.stroke : c.titleFill;

  return (
    <g key={n.id}>
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={rx}
        fill={c.fill}
        fillOpacity={n.fillOpacity ?? c.fillOpacity}
        stroke={c.stroke}
        strokeOpacity={n.strokeOpacity ?? 1}
        strokeWidth={style.strokeWidth}
      />
      {isSquareBadge ? (
        <>
          <rect
            x={n.x + 10}
            y={n.y + (n.h - 25) / 2}
            width={25}
            height={25}
            rx={5}
            fill={c.fill}
            fillOpacity={0.16}
          />
          <text
            x={n.x + 22.5}
            y={cy + 4}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="600"
            fill={c.stroke}
          >
            {clampText(n.badge, 4)}
          </text>
          <FitText
            x={n.x + 48}
            y={hasSub ? n.y + n.h * 0.44 : cy + 4}
            textAnchor="start"
            fontWeight="600"
            fill={titleColor}
           value={n.label} maxWidth={n.w - 58} metrics={{ fontSize: n.titleSize ?? 12, weight: 600 }} />
          {hasSub ? (
            <FitText
              x={n.x + 48}
              y={n.y + n.h * 0.76}
              textAnchor="start"
              fill={style.tokens.muted}
             value={n.sub} maxWidth={n.w - 58} metrics={{ fontSize: 9.2 }} />
          ) : null}
        </>
      ) : (
        <>
          {n.badge && n.w >= 180 ? (
            <text x={n.x + 10} y={cy + 3} fontSize="8.5" fontWeight="600" fill={c.stroke} opacity="0.9">
              {clampText(n.badge, 6)}
            </text>
          ) : null}
          <FitText
            x={cx}
            y={hasSub ? n.y + n.h * 0.43 : n.y + n.h * 0.57}
            textAnchor="middle"
            fontWeight="600"
            fill={titleColor}
           value={n.label} maxWidth={n.w - 10} metrics={{ fontSize: n.titleSize ?? 10.5, weight: 600 }} />
          {hasSub ? (
            <FitText x={cx} y={n.y + n.h * 0.75} textAnchor="middle" fill={style.tokens.muted} value={n.sub} maxWidth={n.w - 10} metrics={{ fontSize: 8.3 }} />
          ) : null}
        </>
      )}
    </g>
  );
}

/**
 * THE SINGLE UNIFIED SVG RENDERER for the entire Semantic SVG Diagram System.
 * Renders any compiled SceneGraph with any of the 8 visual themes + style overrides.
 */
export function SceneSvg({
  scene,
  style,
  ariaLabel,
  idPrefix,
}: {
  scene: SceneGraph;
  style: ResolvedDiagramStyle;
  ariaLabel: string;
  idPrefix: string;
}) {
  const { tokens } = style;
  const gradId = `${idPrefix}-bg`;
  const gridId = `${idPrefix}-grid`;
  const glowId = `${idPrefix}-glow`;
  const arrowId = `${idPrefix}-arrow`;

  return (
    <svg
      viewBox={`${scene.x0 ?? 0} ${scene.y0 ?? 0} ${scene.width} ${scene.height}`}
      width="100%"
      role="img"
      aria-label={ariaLabel}
      className="block h-auto w-full select-none"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      }}
    >
      <defs>
        {tokens.bgSecondary ? (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tokens.bg} />
            <stop offset="100%" stopColor={tokens.bgSecondary} />
          </linearGradient>
        ) : null}
        {tokens.gridColor ? (
          <pattern id={gridId} width="18" height="18" patternUnits="userSpaceOnUse">
            <path
              d="M 18 0 L 0 0 0 18"
              fill="none"
              stroke={tokens.gridColor}
              strokeOpacity={tokens.gridOpacity ?? 0.1}
              strokeWidth="0.6"
            />
          </pattern>
        ) : null}
        {tokens.glow ? (
          <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="2.2"
              floodColor={tokens.tones.blue.stroke}
              floodOpacity="0.45"
            />
          </filter>
        ) : null}
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={tokens.connector} />
        </marker>
      </defs>

      <rect
        x={scene.x0 ?? 0}
        y={scene.y0 ?? 0}
        width={scene.width}
        height={scene.height}
        rx="10"
        fill={tokens.bgSecondary ? `url(#${gradId})` : tokens.bg}
      />
      {tokens.gridColor ? (
        <rect x={scene.x0 ?? 0} y={scene.y0 ?? 0} width={scene.width} height={scene.height} rx="10" fill={`url(#${gridId})`} />
      ) : null}

      <g filter={tokens.glow ? `url(#${glowId})` : undefined}>
        {scene.guides.map((g, i) => renderGuide(g, i, style))}
        {scene.groups.map((grp) => renderGroup(grp, style))}
        {scene.edges.map((e) => renderEdge(e, style, idPrefix))}
        {scene.nodes.map((n) => renderNode(n, style, (scene.x0 ?? 0) + scene.width))}
        {scene.overlays.map((o, i) => {
          const fill = o.tone
            ? toneColor(style, o.tone).stroke
            : o.muted
              ? style.tokens.muted
              : style.tokens.ink;
          return (
            <text
              key={`ov-${i}`}
              x={o.rotate ? 0 : o.x}
              y={o.rotate ? 0 : o.y}
              transform={o.rotate ? `translate(${o.x} ${o.y}) rotate(${o.rotate})` : undefined}
              textAnchor={o.anchor ?? 'middle'}
              fontSize={o.size ?? 9.5}
              fontWeight={o.weight ?? 600}
              letterSpacing={o.letterSpacing}
              fill={fill}
              opacity={o.opacity ?? 1}
            >
              {o.rotate ? clampText(o.text, 34) : fitText(o.text, overlayRoom(o, scene.x0 ?? 0, (scene.x0 ?? 0) + scene.width), { fontSize: o.size ?? 9.5, weight: o.weight ?? 600, letterSpacing: o.letterSpacing })}
            </text>
          );
        })}
      </g>
    </svg>
  );
}
