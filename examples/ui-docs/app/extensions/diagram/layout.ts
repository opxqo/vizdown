import type {
  DiagramEdge,
  DiagramGroup,
  DiagramNode,
  DiagramOptions,
  DiagramSpec,
  SceneEdge,
  SceneGraph,
  SceneGroup,
  SceneGuide,
  SceneNode,
  SceneOverlay,
} from './schema';
import type { DiagramTone } from './themes';

const W = 340;
const CX = W / 2;
const DEFAULT_TONES: DiagramTone[] = ['neutral', 'blue', 'purple', 'green', 'amber', 'rose'];

function safeNodes(spec: DiagramSpec): DiagramNode[] {
  return Array.isArray(spec.nodes)
    ? spec.nodes.filter((n): n is DiagramNode => Boolean(n && typeof n === 'object' && n.id))
    : [];
}

function safeEdges(spec: DiagramSpec): DiagramEdge[] {
  return Array.isArray(spec.edges)
    ? spec.edges.filter((e): e is DiagramEdge => Boolean(e && typeof e === 'object' && e.from && e.to))
    : [];
}

function safeGroups(spec: DiagramSpec): DiagramGroup[] {
  return Array.isArray(spec.groups)
    ? spec.groups.filter((g): g is DiagramGroup => Boolean(g && typeof g === 'object' && g.id))
    : [];
}

function emptyScene(height = 120): SceneGraph {
  return { width: W, height, guides: [], groups: [], edges: [], nodes: [], overlays: [] };
}

function nodeHeight(n: DiagramNode, compact = false): number {
  const shape = n.shape ?? 'box';
  if (shape === 'diamond') return 54;
  if (shape === 'circle') return 60;
  if (shape === 'cylinder') return n.sub ? 42 : 38;
  if (shape === 'table') return 24 + Math.max(2, n.fields?.length ?? 2) * 15 + 10;
  if (shape === 'class') {
    const hHead = n.badge ? 28 : 22;
    const hFields = Math.max(18, (n.fields?.length ?? 1) * 13 + 8);
    const hMethods = Math.max(18, (n.methods?.length ?? 1) * 13 + 8);
    return hHead + hFields + hMethods;
  }
  if (compact) return n.sub ? 36 : 28;
  return n.sub ? 40 : 30;
}

/**
 * Longest-path topological ranker safe against back-edges / cycles.
 */
function computeRanks(ids: string[], edges: Array<{ from: string; to: string }>): Map<string, number> {
  const order = new Map<string, number>();
  ids.forEach((id, i) => order.set(id, i));
  const rank = new Map<string, number>();
  ids.forEach((id) => rank.set(id, 0));

  for (let pass = 0; pass < ids.length; pass++) {
    let changed = false;
    for (const e of edges) {
      if (!rank.has(e.from) || !rank.has(e.to) || e.from === e.to) continue;
      // Skip explicit backward edges to prevent infinite rank growth on cyclic graphs
      if ((order.get(e.to) ?? 0) < (order.get(e.from) ?? 0)) {
        const hasForward = edges.some((o) => o.from === e.to && o.to === e.from);
        if (hasForward) continue;
      }
      const next = (rank.get(e.from) ?? 0) + 1;
      if (next > (rank.get(e.to) ?? 0) && next < ids.length) {
        rank.set(e.to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return rank;
}

/* ---------- 1. HIERARCHY (Top-to-Bottom Architecture / Modular / Flowchart / RAG / Class / Transformer / Event-Driven) ---------- */

function layoutHierarchy(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  groups: DiagramGroup[],
): SceneGraph {
  const scene = emptyScene(140);
  if (nodes.length === 0) return scene;

  const groupMap = new Map<string, DiagramGroup>();
  groups.forEach((g) => groupMap.set(g.id, g));

  const nodeToGroup = new Map<string, string>();
  const groupMembers = new Map<string, DiagramNode[]>();
  groups.forEach((g) => groupMembers.set(g.id, []));

  for (const n of nodes) {
    if (n.group && groupMap.has(n.group)) {
      nodeToGroup.set(n.id, n.group);
      groupMembers.get(n.group)!.push(n);
    }
  }

  // Top-level layout units preserve declaration order (ungrouped nodes + groups at first appearance)
  type Unit = { kind: 'node'; id: string; node: DiagramNode } | { kind: 'group'; id: string; group: DiagramGroup; members: DiagramNode[] };
  const units: Unit[] = [];
  const seenGroup = new Set<string>();
  for (const n of nodes) {
    const gid = nodeToGroup.get(n.id);
    if (gid) {
      if (!seenGroup.has(gid)) {
        seenGroup.add(gid);
        units.push({ kind: 'group', id: gid, group: groupMap.get(gid)!, members: groupMembers.get(gid)! });
      }
    } else {
      units.push({ kind: 'node', id: n.id, node: n });
    }
  }
  // Groups declared without any member nodes are dropped: an empty container carries no
  // information, and keeping it would leave a row with nothing to place (streaming / LLM drift).

  const unitIdFor = (ref: string) => (groupMap.has(ref) ? ref : (nodeToGroup.get(ref) ?? ref));
  const unitEdges: Array<{ from: string; to: string }> = [];
  for (const e of edges) {
    if (e.curve === 'skip') continue;
    const uFrom = unitIdFor(e.from);
    const uTo = unitIdFor(e.to);
    if (uFrom !== uTo) {
      // UML inheritance (hollow arrow) flows from subclass UP to superclass, so rank superclass above subclass
      unitEdges.push(e.arrow === 'hollow' ? { from: uTo, to: uFrom } : { from: uFrom, to: uTo });
    }
  }

  const unitIds = units.map((u) => u.id);
  const ranks = computeRanks(unitIds, unitEdges);

  // If no inter-unit edges exist at all, stack units in declaration order
  const hasInterUnitEdges = unitEdges.length > 0;
  const rowsMap = new Map<number, Unit[]>();
  units.forEach((u, idx) => {
    const r = hasInterUnitEdges ? (ranks.get(u.id) ?? 0) : idx;
    if (!rowsMap.has(r)) rowsMap.set(r, []);
    rowsMap.get(r)!.push(u);
  });

  // A group always occupies a full-width row of its own. When several units share a rank,
  // split them so groups never fall into the plain node-row path (which only places nodes).
  const rowList: Unit[][] = [];
  for (const r of Array.from(rowsMap.keys()).sort((a, b) => a - b)) {
    const rowUnits = rowsMap.get(r)!;
    if (rowUnits.length === 1) {
      rowList.push(rowUnits);
      continue;
    }
    const plain = rowUnits.filter((u) => u.kind === 'node');
    if (plain.length > 0) rowList.push(plain);
    rowUnits.filter((u) => u.kind === 'group').forEach((u) => rowList.push([u]));
  }
  const boxMap = new Map<string, { x: number; y: number; w: number; h: number }>();

  let cursorY = 12;
  const rowGap = 24;

  for (let rIdx = 0; rIdx < rowList.length; rIdx++) {
    const rowUnits = rowList[rIdx];
    if (rIdx > 0) cursorY += rowGap;

    if (rowUnits.length === 1 && rowUnits[0].kind === 'group') {
      const { group, members } = rowUnits[0];
      const grpStyle: 'dashed' | 'solid' | 'section' =
        group.style === 'solid'
          ? 'solid'
          : group.style === 'section'
            ? 'section'
            : 'dashed';
      const isSection = grpStyle === 'section';
      const isSolid = grpStyle === 'solid';
      const gx = isSection || isSolid ? 6 : 12;
      const gw = W - gx * 2;
      const padX = isSection ? 0 : isSolid ? 10 : 12;
      const headerH = isSection ? 20 : isSolid ? 25 : 26;
      const botPad = isSection ? 4 : isSolid ? 8 : 14;
      const internalEdges = edges.filter(
        (e) => nodeToGroup.get(e.from) === group.id && nodeToGroup.get(e.to) === group.id,
      );

      let gh = headerH + 34 + botPad;

      if (group.direction === 'col') {
        // Vertical stack inside group (e.g. Transformer block)
        const itemW = Math.min(196, gw - 52);
        const itemX = gx + (gw - itemW) / 2;
        const itemGap = 14;
        let iy = cursorY + headerH;
        for (const m of members) {
          const ih = nodeHeight(m, true);
          const placed: SceneNode = {
            id: m.id,
            x: itemX,
            y: iy,
            w: itemW,
            h: ih,
            shape: m.shape ?? 'box',
            label: m.label,
            sub: m.sub,
            badge: m.badge,
            tone: m.tone ?? group.tone,
            fields: m.fields,
            methods: m.methods,
            titleSize: 10,
          };
          scene.nodes.push(placed);
          boxMap.set(m.id, placed);
          iy += ih + itemGap;
        }
        gh = Math.max(66, iy - itemGap - cursorY + botPad);
      } else if (group.direction === 'row') {
        // Horizontal sub-pipeline inside group (e.g. RAG Indexing / Retrieval)
        const n = Math.max(1, members.length);
        const gap = isSection ? 13 : 14;
        const itemW = (gw - padX * 2 - gap * (n - 1)) / n;
        const itemH = Math.max(30, ...members.map((m) => nodeHeight(m, true)));
        const iy = cursorY + headerH;
        members.forEach((m, i) => {
          const placed: SceneNode = {
            id: m.id,
            x: gx + padX + i * (itemW + gap),
            y: iy,
            w: itemW,
            h: itemH,
            shape: m.shape ?? 'box',
            label: m.label,
            sub: m.sub,
            badge: m.badge,
            tone: m.tone ?? group.tone,
            titleSize: n >= 4 ? 8.5 : 9.8,
          };
          scene.nodes.push(placed);
          boxMap.set(m.id, placed);
        });
        gh = headerH + itemH + botPad;
      } else if (internalEdges.length > 0 && !group.columns) {
        // Nested top-down hierarchy inside a cloud/deployment group
        const subRanks = computeRanks(
          members.map((m) => m.id),
          internalEdges.filter((e) => e.curve !== 'skip'),
        );
        const subRows = new Map<number, DiagramNode[]>();
        members.forEach((m) => {
          const sr = subRanks.get(m.id) ?? 0;
          if (!subRows.has(sr)) subRows.set(sr, []);
          subRows.get(sr)!.push(m);
        });
        const sortedSub = Array.from(subRows.keys()).sort((a, b) => a - b);
        let iy = cursorY + headerH;
        for (let si = 0; si < sortedSub.length; si++) {
          const sRow = subRows.get(sortedSub[si])!;
          if (si > 0) iy += 20;
          const n = sRow.length;
          const gap = 12;
          const margin = n === 1 ? 36 : padX;
          const itemW = (gw - margin * 2 - gap * (n - 1)) / n;
          const rowH = Math.max(...sRow.map((m) => nodeHeight(m, true)));
          sRow.forEach((m, i) => {
            const ih = nodeHeight(m, true);
            const placed: SceneNode = {
              id: m.id,
              x: gx + margin + i * (itemW + gap),
              y: iy + (rowH - ih) / 2,
              w: itemW,
              h: ih,
              shape: m.shape ?? 'box',
              label: m.label,
              sub: m.sub,
              badge: m.badge,
              tone: m.tone ?? group.tone,
              titleSize: 9.8,
            };
            scene.nodes.push(placed);
            boxMap.set(m.id, placed);
          });
          iy += rowH;
        }
        gh = iy - cursorY + botPad;
      } else {
        // Multi-column grid inside group (e.g. 2x2 Agent Harness, 4-col solid Event Bus)
        const cols = Math.max(1, Math.min(4, Math.round(group.columns ?? Math.min(members.length || 1, 2))));
        const gapX = isSolid ? 8 : cols >= 4 ? 6 : 14;
        const gapY = isSolid ? 6 : 10;
        const itemW = (gw - padX * 2 - gapX * (cols - 1)) / cols;
        const itemH = isSolid ? 16 : Math.max(28, ...members.map((m) => nodeHeight(m, true)));
        const rows = Math.max(1, Math.ceil(members.length / cols));
        members.forEach((m, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const placed: SceneNode = {
            id: m.id,
            x: gx + padX + col * (itemW + gapX),
            y: cursorY + headerH + row * (itemH + gapY),
            w: itemW,
            h: itemH,
            shape: m.shape ?? 'box',
            label: m.label,
            sub: m.sub,
            badge: m.badge,
            tone: m.tone ?? group.tone,
            chip: isSolid,
            rx: isSolid ? 3 : undefined,
            fillOpacity: isSolid ? 0.14 : undefined,
            titleSize: cols >= 4 ? 8 : 9.8,
          };
          scene.nodes.push(placed);
          boxMap.set(m.id, placed);
        });
        gh = headerH + rows * itemH + Math.max(0, rows - 1) * gapY + botPad;
      }

      const grpBox: SceneGroup = {
        id: group.id,
        x: gx,
        y: cursorY,
        w: gw,
        h: gh,
        label: group.label,
        tone: group.tone,
        style: grpStyle,
        centered: isSolid,
      };
      scene.groups.push(grpBox);
      boxMap.set(group.id, grpBox);
      cursorY += gh;
      continue;
    }

    // Standard row of ungrouped nodes
    const rowNodes = rowUnits.map((u) => (u.kind === 'node' ? u.node : null)).filter((x): x is DiagramNode => Boolean(x));
    if (rowNodes.length === 0) continue;
    const n = rowNodes.length;
    const gapX = n >= 4 ? 8 : 12;
    const isSingle = n === 1;
    const singleShape = isSingle ? (rowNodes[0].shape ?? 'box') : 'box';
    const isWideSingle = isSingle && singleShape === 'box' && rowNodes[0].label.length >= 22;

    // If a single ungrouped node has a single off-center parent in the previous row (e.g. RAG LLM -> Answer), align directly under parent
    let alignedParent: { x: number; w: number } | null = null;
    if (isSingle && singleShape === 'box' && !isWideSingle) {
      const incoming = edges.filter((e) => e.to === rowNodes[0].id && boxMap.has(e.from));
      if (incoming.length === 1) {
        const pb = boxMap.get(incoming[0].from)!;
        if (Math.abs(pb.x + pb.w / 2 - CX) > 28 && pb.w < W * 0.5) {
          alignedParent = pb;
        }
      }
    }

    const margin = isSingle
      ? isWideSingle
        ? 16
        : singleShape === 'diamond'
          ? 104
          : singleShape === 'class'
            ? 92
            : singleShape === 'cylinder'
              ? 118
              : 90
      : 8;
    const colW = alignedParent
      ? alignedParent.w
      : (W - margin * 2 - gapX * (n - 1)) / n;
    const rowH = Math.max(...rowNodes.map((m) => nodeHeight(m)));

    rowNodes.forEach((m, i) => {
      const ih = nodeHeight(m);
      const iw = m.shape === 'cylinder' && !isSingle ? Math.max(66, colW - 22) : colW;
      const x = alignedParent
        ? alignedParent.x + (alignedParent.w - iw) / 2
        : margin + i * (colW + gapX) + (colW - iw) / 2;
      const placed: SceneNode = {
        id: m.id,
        x,
        y: cursorY + (rowH - ih) / 2,
        w: iw,
        h: ih,
        shape: m.shape ?? 'box',
        label: m.label,
        sub: m.sub,
        badge: m.badge,
        tone: m.tone,
        fields: m.fields,
        methods: m.methods,
        titleToneColor: isWideSingle ? true : undefined,
        titleSize: n >= 4 ? 9.2 : n === 1 ? 11.5 : 10.5,
      };
      scene.nodes.push(placed);
      boxMap.set(m.id, placed);
    });
    cursorY += rowH;
  }

  const nodeById = new Map<string, SceneNode>();
  scene.nodes.forEach((sn) => nodeById.set(sn.id, sn));
  const solidGroupIds = new Set(scene.groups.filter((g) => g.style === 'solid').map((g) => g.id));

  // Route edges cleanly
  edges.forEach((e, idx) => {
    const a = boxMap.get(e.from);
    const b = boxMap.get(e.to);
    if (!a || !b) return;

    // Side residual skip arc (e.g. Transformer Add & Norm: branches from spine above block into left of Add & Norm)
    if (e.curve === 'skip') {
      const sx = a.x + a.w / 2;
      const sy = a.y - 7;
      const ex = b.x;
      const ey = b.y + b.h / 2;
      const leftX = Math.min(a.x, ex) - 18;
      scene.edges.push({
        id: `e-${idx}`,
        path: `M ${sx} ${sy} H ${leftX} V ${ey} H ${ex}`,
        style: e.style ?? 'solid',
        arrow: e.arrow ?? 'none',
        tone: e.tone,
        label: e.label,
      });
      return;
    }

    const sameRow = Math.abs(a.y + a.h / 2 - (b.y + b.h / 2)) < 14;
    if (sameRow) {
      const leftToRight = a.x <= b.x;
      scene.edges.push({
        id: `e-${idx}`,
        x1: leftToRight ? a.x + a.w : a.x,
        y1: a.y + a.h / 2,
        x2: leftToRight ? b.x : b.x + b.w,
        y2: b.y + b.h / 2,
        axis: 'horizontal',
        label: e.label,
        style: e.style,
        arrow: e.arrow ?? 'end',
        tone: e.tone,
      });
      return;
    }

    const down = a.y <= b.y;
    const srcNode = nodeById.get(e.from);

    // Diamond side-vertex branching (e.g. Decision Flowchart Yes/No exiting left/right tips)
    if (srcNode?.shape === 'diamond' && down) {
      const aCX = a.x + a.w / 2;
      const bCX = b.x + b.w / 2;
      if (Math.abs(bCX - aCX) > 16) {
        const goLeft = bCX < aCX;
        const sx = goLeft ? a.x : a.x + a.w;
        const sy = a.y + a.h / 2;
        scene.edges.push({
          id: `e-${idx}`,
          path: `M ${sx} ${sy} H ${bCX} V ${b.y}`,
          label: e.label,
          labelX: (sx + bCX) / 2,
          labelY: sy - 7,
          labelTone: e.tone,
          labelNoBg: true,
          style: e.style,
          arrow: e.arrow ?? 'none',
        });
        return;
      }
    }

    // Direct vertical connection into/out of a wide solid bus panel (e.g. Event-Driven Event Bus)
    if (solidGroupIds.has(e.to) && b.w > a.w * 1.6) {
      const ax = a.x + a.w / 2;
      scene.edges.push({
        id: `e-${idx}`,
        x1: ax,
        y1: down ? a.y + a.h : a.y,
        x2: ax,
        y2: down ? b.y : b.y + b.h,
        axis: 'vertical',
        style: e.style,
        arrow: e.arrow ?? 'none',
        tone: e.tone,
      });
      return;
    }
    if (solidGroupIds.has(e.from) && a.w > b.w * 1.6) {
      const bx = b.x + b.w / 2;
      scene.edges.push({
        id: `e-${idx}`,
        x1: bx,
        y1: down ? a.y + a.h : a.y,
        x2: bx,
        y2: down ? b.y : b.y + b.h,
        axis: 'vertical',
        style: e.style,
        arrow: e.arrow ?? 'end',
        tone: e.tone,
      });
      return;
    }

    const x1 = a.x + a.w / 2;
    const y1 = down ? a.y + a.h : a.y;
    const x2 = b.x + b.w / 2;
    const y2 = down ? b.y : b.y + b.h;

    if (e.arrow === 'hollow') {
      scene.edges.push({
        id: `e-${idx}`,
        x1,
        y1,
        x2,
        y2: down ? y2 - 10 : y2 + 10,
        axis: 'vertical',
        label: e.label,
        style: e.style,
        arrow: 'hollow',
        hollowTip: { x: x2, y: y2, dir: down ? 'down' : 'up' },
        tone: e.tone,
      });
      return;
    }

    scene.edges.push({
      id: `e-${idx}`,
      x1,
      y1,
      x2,
      y2,
      axis: 'vertical',
      label: e.label,
      style: e.style,
      arrow: e.arrow ?? 'end',
      tone: e.tone,
    });
  });

  scene.height = Math.max(120, cursorY + 14);
  return scene;
}

/* ---------- 2. FLOW (Left-to-Right Pipeline / DAG / State Machine / ER / DFD) ---------- */

function layoutFlow(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  options: DiagramOptions,
): SceneGraph {
  const scene = emptyScene(160);
  if (nodes.length === 0) return scene;

  const mainNodes = nodes.filter((n) => n.branch !== 'bottom');
  const bottomNodes = nodes.filter((n) => n.branch === 'bottom');
  const mainIds = new Set(mainNodes.map((n) => n.id));
  const mainEdges = edges.filter((e) => mainIds.has(e.from) && mainIds.has(e.to));

  const ranks =
    mainEdges.length > 0
      ? computeRanks(
          mainNodes.map((n) => n.id),
          mainEdges,
        )
      : new Map(mainNodes.map((n, i) => [n.id, i]));

  const colsMap = new Map<number, DiagramNode[]>();
  mainNodes.forEach((n) => {
    const r = ranks.get(n.id) ?? 0;
    if (!colsMap.has(r)) colsMap.set(r, []);
    colsMap.get(r)!.push(n);
  });

  const sortedCols = Array.from(colsMap.keys()).sort((a, b) => a - b);
  const colCount = sortedCols.length;
  const startPad = options.startDot ? 58 : colCount === 2 ? 8 : 6;
  const endPad = colCount === 2 ? 8 : 6;
  const hasEdgeLabels = mainEdges.some((e) => Boolean(e.label));
  const gapX =
    colCount === 2
      ? 44
      : hasEdgeLabels
        ? colCount >= 4
          ? 24
          : 34
        : colCount >= 4
          ? 14
          : 34;
  const colW = (W - startPad - endPad - gapX * Math.max(0, colCount - 1)) / Math.max(1, colCount);

  const maxColHeight = Math.max(
    46,
    ...sortedCols.map((c) => {
      const items = colsMap.get(c)!;
      return items.reduce((sum, n) => sum + nodeHeight(n, true), 0) + Math.max(0, items.length - 1) * 18;
    }),
  );

  const hasBackEdge = mainEdges.some((e) => (ranks.get(e.to) ?? 0) < (ranks.get(e.from) ?? 0));
  const hasBadges = mainNodes.some((n) => Boolean(n.badge));
  const topPad = hasBackEdge ? 40 : hasBadges ? 26 : 16;
  const boxMap = new Map<string, SceneNode>();

  sortedCols.forEach((colRank, cIdx) => {
    const items = colsMap.get(colRank)!;
    const colX = startPad + cIdx * (colW + gapX);
    const totalH = items.reduce((s, n) => s + nodeHeight(n, true), 0) + Math.max(0, items.length - 1) * 18;
    let y = topPad + (maxColHeight - totalH) / 2;

    items.forEach((n) => {
      const h = n.shape === 'box' && hasBadges ? 52 : nodeHeight(n, true);
      const nw = n.shape === 'circle' ? Math.min(colW, h) : colW;
      const x = colX + (colW - nw) / 2;
      const placed: SceneNode = {
        id: n.id,
        x,
        y,
        w: nw,
        h,
        shape: n.shape ?? 'box',
        label: n.label,
        sub: n.sub,
        badge: n.badge,
        tone: n.tone,
        fields: n.fields,
        methods: n.methods,
        titleSize: colCount >= 4 ? 10 : 10.8,
      };
      scene.nodes.push(placed);
      boxMap.set(n.id, placed);
      if (n.badge && n.shape !== 'class') {
        scene.guides.push({
          kind: 'text',
          x: x + nw / 2,
          y: y - 9,
          text: n.badge,
          anchor: 'middle',
          size: 9,
          weight: 500,
          tone: n.tone,
        });
      }
      y += h + 18;
    });
  });

  // Bottom-branched row (e.g. DFD Data Store under Transform, ER Message under User+Agent, FSM Completed/Failed)
  let maxBottomY = topPad + maxColHeight;
  if (bottomNodes.length > 0) {
    const bGapY = bottomNodes.some((n) => n.shape === 'table') ? 40 : 46;
    const by = maxBottomY + bGapY;
    const nb = bottomNodes.length;

    if (nb === 1) {
      const bn = bottomNodes[0];
      const bh = nodeHeight(bn, true);
      const bw = bn.shape === 'table' ? 148 : bn.shape === 'cylinder' ? 92 : Math.min(130, colW);
      // Center under incoming parent centroid (or CX)
      const parentXs = edges
        .filter((e) => e.to === bn.id && boxMap.has(e.from))
        .map((e) => {
          const pb = boxMap.get(e.from)!;
          return pb.x + pb.w / 2;
        });
      const targetCX =
        parentXs.length > 0
          ? parentXs.reduce((a, b) => a + b, 0) / parentXs.length
          : CX;
      const bx = Math.max(10, Math.min(W - bw - 10, targetCX - bw / 2));
      const placed: SceneNode = {
        id: bn.id,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        shape: bn.shape ?? 'box',
        label: bn.label,
        sub: bn.sub,
        tone: bn.tone,
        fields: bn.fields,
        methods: bn.methods,
        titleSize: 10.5,
      };
      scene.nodes.push(placed);
      boxMap.set(bn.id, placed);
      maxBottomY = Math.max(maxBottomY, by + bh);
    } else {
      const bPad = 24;
      const bGapX = nb <= 2 ? 48 : nb === 3 ? 28 : 16;
      // Dense rows keep a readable minimum width and grow past the canvas instead of squeezing;
      // fitCanvasToContent() then scales the whole diagram down uniformly.
      const minBw = bottomNodes.some((bn) => bn.shape === 'table' || bn.shape === 'class')
        ? 96
        : bottomNodes.some((bn) => bn.shape === 'circle')
          ? 58
          : 76;
      let bw = (W - bPad * 2 - bGapX * (nb - 1)) / nb;
      let rowX0 = bPad;
      if (bw < minBw) {
        bw = minBw;
        rowX0 = CX - (nb * bw + bGapX * (nb - 1)) / 2;
      }
      bottomNodes.forEach((bn, bi) => {
        const bh = nodeHeight(bn, true);
        // Align rightmost bottom branch directly under its parent when close so vertical stems share one clean trunk
        let bx = rowX0 + bi * (bw + bGapX);
        if (bi === nb - 1 && nb <= 2) {
          const parentEdge = edges.find((e) => e.to === bn.id && boxMap.has(e.from));
          if (parentEdge) {
            const pb = boxMap.get(parentEdge.from)!;
            const alignedX = pb.x + pb.w / 2 - bw / 2;
            if (Math.abs(alignedX - bx) < 32 && alignedX + bw <= W - 6) {
              bx = alignedX;
            }
          }
        }
        const placed: SceneNode = {
          id: bn.id,
          x: bx,
          y: by,
          w: bw,
          h: bh,
          shape: bn.shape ?? 'box',
          label: bn.label,
          sub: bn.sub,
          tone: bn.tone,
          fields: bn.fields,
          methods: bn.methods,
          titleSize: 10.5,
        };
        scene.nodes.push(placed);
        boxMap.set(bn.id, placed);
        maxBottomY = Math.max(maxBottomY, by + bh);
      });
    }
  }

  if (options.startDot && mainNodes[0]) {
    const first = boxMap.get(mainNodes[0].id);
    if (first) {
      const cy = first.y + first.h / 2;
      scene.guides.push({ kind: 'dot', cx: 22, cy, r: 4.5 });
      scene.edges.push({
        id: 'start-dot-edge',
        x1: 27,
        y1: cy,
        x2: first.x,
        y2: cy,
        axis: 'horizontal',
        arrow: 'end',
      });
    }
  }

  // If no explicit edges in a flow layout, auto-chain consecutive nodes
  const effectiveEdges: DiagramEdge[] =
    edges.length > 0
      ? edges
      : mainNodes.slice(0, -1).map((n, i) => ({ from: n.id, to: mainNodes[i + 1].id }));

  const outCount = new Map<string, number>();
  const inCount = new Map<string, number>();
  effectiveEdges.forEach((e) => {
    outCount.set(e.from, (outCount.get(e.from) ?? 0) + 1);
    inCount.set(e.to, (inCount.get(e.to) ?? 0) + 1);
  });

  const denseBottom = bottomNodes.length >= 3;
  const labelledBottomIn = new Map<string, DiagramEdge[]>();
  effectiveEdges.forEach((e) => {
    if (!e.label || !bottomNodes.some((bn) => bn.id === e.to) || !boxMap.has(e.from)) return;
    if (!labelledBottomIn.has(e.to)) labelledBottomIn.set(e.to, []);
    labelledBottomIn.get(e.to)!.push(e);
  });

  effectiveEdges.forEach((e, i) => {
    const a = boxMap.get(e.from);
    const b = boxMap.get(e.to);
    if (!a || !b) return;
    const isBottomTarget = bottomNodes.some((bn) => bn.id === e.to);

    // Edge down to a bottom-branched node (DFD Write, ER child, FSM success/error)
    if (isBottomTarget) {
      const ax = a.x + a.w / 2;
      const ay = a.y + a.h;
      const bx = b.x + b.w / 2;
      const by = b.y;
      if (Math.abs(ax - bx) < 28) {
        const vx = Math.abs(ax - bx) < 4 ? ax : bx;
        scene.edges.push({
          id: `fe-${i}`,
          path: `M ${vx} ${ay} V ${by}`,
          label: e.label,
          // Dense rows: sit on the drop line (with a backing chip) at the same height as sibling labels
          labelX: denseBottom ? vx : vx + 22,
          labelY: denseBottom ? ay + (by - ay) * 0.74 + 3 : (ay + by) / 2 + 3,
          labelTone: e.tone,
          labelNoBg: !denseBottom,
          style: e.style,
          arrow: e.arrow ?? 'end',
        });
      } else {
        const midY = ay + (by - ay) * 0.48;
        // In dense bottom rows, many edges share the same bus line, so midpoint labels collide.
        // Put each label on its child's own drop segment instead, spread when a child has several parents.
        let labelX = (ax + bx) / 2;
        let labelY = midY - 6;
        if (denseBottom && e.label) {
          const siblings = labelledBottomIn.get(e.to) ?? [];
          const k = siblings.length;
          const j = Math.max(0, siblings.indexOf(e));
          labelX = bx + (j - (k - 1) / 2) * Math.min(42, b.w / Math.max(1, k));
          labelY = midY + (by - midY) / 2 + 3;
        }
        scene.edges.push({
          id: `fe-${i}`,
          path: `M ${ax} ${ay} V ${midY} H ${bx} V ${by}`,
          label: e.label,
          labelX,
          labelY,
          labelTone: e.tone,
          // A backing chip keeps the drop line from striking through the label
          labelNoBg: !denseBottom,
          style: e.style,
          arrow: e.arrow ?? 'end',
        });
      }
      return;
    }

    // Same column vertical edge
    if (Math.abs(a.x - b.x) < 4) {
      const down = a.y <= b.y;
      scene.edges.push({
        id: `fe-${i}`,
        x1: a.x + a.w / 2,
        y1: down ? a.y + a.h : a.y,
        x2: b.x + b.w / 2,
        y2: down ? b.y : b.y + b.h,
        axis: 'vertical',
        label: e.label,
        labelNoBg: true,
        style: e.style,
        arrow: e.arrow ?? 'end',
        tone: e.tone,
      });
      return;
    }

    // Backward edge: crisp rectangular orthogonal overhead loop (State Machine cancel)
    if (b.x < a.x) {
      const sx = a.x + a.w / 2;
      const sy = a.y;
      const ex = b.x + b.w / 2;
      const ey = b.y;
      const topY = Math.max(14, Math.min(sy, ey) - 24);
      scene.edges.push({
        id: `fe-${i}`,
        path: `M ${sx} ${sy} V ${topY} H ${ex} V ${ey}`,
        label: e.label,
        labelX: (sx + ex) / 2,
        labelY: topY - 5,
        labelNoBg: true,
        style: e.style ?? 'solid',
        arrow: e.arrow ?? 'end',
        tone: e.tone,
      });
      return;
    }

    // Parallel DAG smooth Bezier fan-out / fan-in (e.g. Start -> Research/Analysis/Coding -> Merge)
    const isParallelFan = (outCount.get(e.from) ?? 0) >= 3 || (inCount.get(e.to) ?? 0) >= 3;
    const x1 = a.x + a.w;
    const y1 = a.y + a.h / 2;
    const x2 = b.x;
    const y2 = b.y + b.h / 2;
    if (isParallelFan) {
      const mx = (x1 + x2) / 2;
      scene.edges.push({
        id: `fe-${i}`,
        path: Math.abs(y1 - y2) < 1 ? `M ${x1} ${y1} H ${x2}` : `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`,
        label: e.label,
        labelX: mx,
        labelY: (y1 + y2) / 2 - 6,
        labelNoBg: true,
        style: e.style,
        arrow: e.arrow ?? 'none',
        tone: e.tone,
      });
      return;
    }

    scene.edges.push({
      id: `fe-${i}`,
      x1,
      y1,
      x2,
      y2,
      axis: 'horizontal',
      label: e.label,
      labelX: (x1 + x2) / 2,
      labelY: Math.min(y1, y2) - 7,
      labelNoBg: true,
      style: e.style,
      arrow: e.arrow ?? 'end',
      tone: e.tone,
    });
  });

  scene.height = Math.max(104, maxBottomY + 18);
  return scene;
}

/* ---------- 3. STACK (Full-Width Layered Stack — 02 Layered Architecture 1:1) ---------- */

function layoutStack(nodes: DiagramNode[]): SceneGraph {
  const scene = emptyScene(140);
  const h = 45;
  const gap = 11;
  const startY = 8;

  nodes.forEach((n, i) => {
    const y = startY + i * (h + gap);
    scene.nodes.push({
      id: n.id,
      x: 18,
      y,
      w: W - 36,
      h,
      shape: n.shape ?? 'box',
      label: n.label,
      sub: n.sub,
      badge: n.badge ?? String(i + 1).padStart(2, '0'),
      badgeStyle: 'square',
      tone: n.tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length],
      titleSize: 12,
    });
  });

  scene.height = Math.max(110, startY * 2 + nodes.length * h + Math.max(0, nodes.length - 1) * gap);
  return scene;
}

/* ---------- 4. RADIAL (Hub-and-Spoke / Knowledge Graph) ---------- */

function layoutRadial(nodes: DiagramNode[], edges: DiagramEdge[]): SceneGraph {
  if (nodes.length === 0) return emptyScene(232);

  const hub = nodes[0];
  const spokes = nodes.slice(1);
  const hubR = 37;

  // Grow the orbit until no two spokes (or a spoke and the hub) overlap, so extra spokes
  // spread out instead of stacking; the canvas grows with it and the SVG scales down.
  const spokeSize = (sp: DiagramNode) => (sp.shape === 'circle' ? { w: 52, h: 52 } : { w: 80, h: 30 });
  const orbitClashes = (orx: number, ory: number) => {
    const rects = spokes.map((sp, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(1, spokes.length);
      const { w, h } = spokeSize(sp);
      return { x: Math.cos(angle) * orx - w / 2, y: Math.sin(angle) * ory - h / 2, w, h };
    });
    const gap = 6;
    for (let i = 0; i < rects.length; i++) {
      const a = rects[i];
      if (Math.abs(a.x + a.w / 2) < hubR + a.w / 2 + gap - 4 && Math.abs(a.y + a.h / 2) < hubR + a.h / 2 + gap - 4) return true;
      for (let j = i + 1; j < rects.length; j++) {
        const b = rects[j];
        if (a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap) return true;
      }
    }
    return false;
  };
  let rx = 108;
  let ry = 85;
  let grew = false;
  for (let k = 0; k < 40 && orbitClashes(rx, ry); k++) {
    rx *= 1.06;
    ry *= 1.06;
    grew = true;
  }
  const maxSpokeH = Math.max(30, ...spokes.map((sp) => spokeSize(sp).h));
  const H = grew ? Math.max(232, Math.ceil(2 * ry + maxSpokeH + 24)) : 232;
  const scene = emptyScene(H);
  const cy = H / 2;

  const edgeByTarget = new Map<string, DiagramEdge>();
  edges.forEach((e) => {
    if (e.from === hub.id) edgeByTarget.set(e.to, e);
    if (e.to === hub.id) edgeByTarget.set(e.from, e);
  });

  spokes.forEach((sp, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(1, spokes.length);
    const sx = CX + Math.cos(angle) * rx;
    const sy = cy + Math.sin(angle) * ry;
    const isCircle = sp.shape === 'circle';
    const sw = isCircle ? 52 : 80;
    const sh = isCircle ? 52 : 30;
    const e = edgeByTarget.get(sp.id);

    scene.edges.push({
      id: `re-${i}`,
      x1: CX,
      y1: cy,
      x2: sx,
      y2: sy,
      path: `M ${CX} ${cy} L ${sx} ${sy}`,
      label: e?.label,
      labelX: (CX + sx) / 2,
      labelY: (cy + sy) / 2,
      style: e?.style,
      arrow: e?.arrow ?? 'none',
      opacity: 0.75,
      tone: e?.tone,
    });

    scene.nodes.push({
      id: sp.id,
      x: sx - sw / 2,
      y: sy - sh / 2,
      w: sw,
      h: sh,
      shape: sp.shape ?? 'box',
      label: sp.label,
      sub: sp.sub,
      tone: sp.tone ?? DEFAULT_TONES[(i + 2) % DEFAULT_TONES.length],
      titleSize: isCircle ? 9.5 : 10.5,
    });
  });

  // Push hub last so circle cleanly overlaps spoke centers
  scene.nodes.push({
    id: hub.id,
    x: CX - hubR,
    y: cy - hubR,
    w: hubR * 2,
    h: hubR * 2,
    shape: hub.shape ?? 'circle',
    label: hub.label,
    sub: hub.sub,
    tone: hub.tone ?? 'neutral',
    fillOpacity: 0.14,
    titleSize: 12.5,
  });

  return scene;
}

/* ---------- 5. CYCLE (ReAct Loop — 09 1:1 Orthogonal 4-Card Diamond + General N-Cycle) ---------- */

function layoutCycle(nodes: DiagramNode[], options: DiagramOptions): SceneGraph {
  const H = 228;
  const scene = emptyScene(H);
  if (nodes.length === 0) return scene;

  const centerNode = nodes.find((n) => n.shape === 'circle');
  const ringNodes = centerNode ? nodes.filter((n) => n.id !== centerNode.id) : nodes;
  const cy = H / 2;

  if (centerNode) {
    scene.nodes.push({
      id: centerNode.id,
      x: CX - 38,
      y: cy - 38,
      w: 76,
      h: 76,
      shape: 'circle',
      label: centerNode.label,
      sub: centerNode.sub,
      tone: centerNode.tone ?? 'neutral',
      fillOpacity: 0.05,
      dashed: true,
      titleSize: 13.5,
    });
  } else if (options.centerLabel) {
    scene.nodes.push({
      id: '__cycle_center__',
      x: CX - 38,
      y: cy - 38,
      w: 76,
      h: 76,
      shape: 'circle',
      label: options.centerLabel,
      sub: options.centerSub,
      tone: 'neutral',
      fillOpacity: 0.05,
      dashed: true,
      titleSize: 13.5,
    });
  }

  // Exact ChatGPT 09 ReAct Loop orthogonal 4-card diamond when 4 steps
  if (ringNodes.length === 4 && options.edgeStyle !== 'bezier') {
    const bw = 102;
    const bh = 40;
    const pos = [
      { x: CX - bw / 2, y: 22 },          // Top (Reason)
      { x: W - bw - 6, y: cy - bh / 2 },  // Right (Act)
      { x: CX - bw / 2, y: H - bh - 22 }, // Bottom (Observe)
      { x: 6, y: cy - bh / 2 },           // Left (Evaluate)
    ];

    const topR = pos[0].x + bw;
    const topL = pos[0].x;
    const topCY = pos[0].y + bh / 2;
    const rightCX = pos[1].x + bw / 2;
    const rightT = pos[1].y;
    const rightB = pos[1].y + bh;
    const botR = pos[2].x + bw;
    const botL = pos[2].x;
    const botCY = pos[2].y + bh / 2;
    const leftCX = pos[3].x + bw / 2;
    const leftT = pos[3].y;
    const leftB = pos[3].y + bh;

    const paths = [
      `M ${topR} ${topCY} H ${rightCX} V ${rightT}`,
      `M ${rightCX} ${rightB} V ${botCY} H ${botR}`,
      `M ${botL} ${botCY} H ${leftCX} V ${leftB}`,
      `M ${leftCX} ${leftT} V ${topCY} H ${topL}`,
    ];
    paths.forEach((d, i) => {
      scene.edges.push({ id: `ce-${i}`, path: d, arrow: 'end', strokeWidth: 1.4 });
    });

    ringNodes.forEach((n, i) => {
      scene.nodes.push({
        id: n.id,
        x: pos[i].x,
        y: pos[i].y,
        w: bw,
        h: bh,
        shape: n.shape ?? 'box',
        label: n.label,
        sub: n.sub,
        tone: n.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length],
        titleSize: 11.5,
      });
    });
    return scene;
  }

  // Generalized perimeter-anchored curved cycle for arbitrary N or bezier override
  const rx = 104;
  const ry = 76;
  const bw = 82;
  const bh = 30;
  const pts = ringNodes.map((n, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(1, ringNodes.length);
    return { x: CX + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, a, n };
  });

  const boxAnchor = (cx: number, cy0: number, tx: number, ty: number) => {
    const dx = tx - cx;
    const dy = ty - cy0;
    const hw = bw / 2 + 2;
    const hh = bh / 2 + 2;
    const scale = 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh, 1e-6);
    return { x: cx + dx * scale, y: cy0 + dy * scale };
  };

  pts.forEach((p, i) => {
    const next = pts[(i + 1) % pts.length];
    const midA = p.a + Math.PI / Math.max(1, pts.length);
    const ctrlX = CX + Math.cos(midA) * (rx + 26);
    const ctrlY = cy + Math.sin(midA) * (ry + 22);
    const start = boxAnchor(p.x, p.y, ctrlX, ctrlY);
    const end = boxAnchor(next.x, next.y, ctrlX, ctrlY);

    scene.edges.push({
      id: `ce-${i}`,
      path: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      arrow: 'end',
    });

    scene.nodes.push({
      id: p.n.id,
      x: p.x - bw / 2,
      y: p.y - bh / 2,
      w: bw,
      h: bh,
      shape: p.n.shape ?? 'box',
      label: p.n.label,
      sub: p.n.sub,
      tone: p.n.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length],
      titleSize: 9.5,
    });
  });

  return scene;
}

/* ---------- 6. LANES (11 Swimlane 1:1 — Vertical Start Stack + Clean 90° L-Connectors) ---------- */

function layoutLanes(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  groups: DiagramGroup[],
): SceneGraph {
  const lanes =
    groups.length > 0
      ? groups
      : Array.from(new Set(nodes.map((n) => n.group ?? 'lane-0'))).map((id, i) => ({
          id,
          label: id,
          tone: DEFAULT_TONES[i % DEFAULT_TONES.length],
        }));

  const labelW = 48;
  const laneH = 62;
  const laneGap = 4;
  const padY = 8;
  const H = padY * 2 + Math.max(1, lanes.length) * laneH + Math.max(0, lanes.length - 1) * laneGap;
  const scene = emptyScene(H);

  const laneIdx = new Map<string, number>();
  lanes.forEach((l, i) => laneIdx.set(l.id, i));

  // Assign column slots: if node 0 and node 1 are in different lanes, stack them vertically in col 0 (exact ChatGPT 11 Swimlane)
  const cols: number[] = [];
  let curCol = 0;
  nodes.forEach((n, i) => {
    if (i === 0) {
      cols.push(0);
    } else if (i === 1 && n.group !== nodes[0].group) {
      cols.push(0);
    } else {
      curCol += 1;
      cols.push(curCol);
    }
  });
  const totalCols = Math.max(1, curCol + 1);

  const areaLeft = 3 + labelW + 10;
  const areaRight = W - 14;
  const areaW = areaRight - areaLeft;
  const bw = totalCols <= 4 ? 66 : Math.max(58, Math.floor((areaW - 6 * (totalCols - 1)) / totalCols));
  const bh = 28;
  const boxMap = new Map<string, SceneNode>();

  // Column step: spread across the lane area, but never so tight that two boxes sharing a lane
  // overlap. Wider rows extend the lanes and let the canvas scale down as a whole.
  const laneOf = (n: DiagramNode) => laneIdx.get(n.group ?? '') ?? 0;
  let colStep = totalCols > 1 ? (areaW - bw) / (totalCols - 1) : 0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.abs(cols[j] - cols[i]);
      if (d > 0 && laneOf(nodes[i]) === laneOf(nodes[j])) colStep = Math.max(colStep, (bw + 10) / d);
    }
  }
  const laneW = Math.max(W - 6, areaLeft + (totalCols - 1) * colStep + bw + 14 - 3);
  lanes.forEach((l, i) => {
    scene.guides.push({
      kind: 'lane',
      x: 3,
      y: padY + i * (laneH + laneGap),
      w: laneW,
      h: laneH,
      labelW,
      label: l.label,
      tone: l.tone,
    });
  });

  nodes.forEach((n, i) => {
    const li = laneOf(n);
    const col = cols[i];
    const x = totalCols === 1 ? areaLeft + (areaW - bw) / 2 : areaLeft + col * colStep;
    const laneTop = padY + li * (laneH + laneGap);
    const y = laneTop + (laneH - bh) / 2;
    const placed: SceneNode = {
      id: n.id,
      x,
      y,
      w: bw,
      h: bh,
      shape: n.shape ?? 'box',
      label: n.label,
      tone: n.tone ?? lanes[li]?.tone,
      rx: 5,
      titleSize: 9.5,
    };
    scene.nodes.push(placed);
    boxMap.set(n.id, placed);
  });

  const effectiveEdges: DiagramEdge[] =
    edges.length > 0 ? edges : nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id }));
  effectiveEdges.forEach((e, i) => {
    const a = boxMap.get(e.from);
    const b = boxMap.get(e.to);
    if (!a || !b) return;
    const aCX = a.x + a.w / 2;
    const aCY = a.y + a.h / 2;
    const bCX = b.x + b.w / 2;
    const bCY = b.y + b.h / 2;

    // Same column -> direct vertical line
    if (Math.abs(aCX - bCX) < 4) {
      const down = aCY <= bCY;
      scene.edges.push({
        id: `le-${i}`,
        path: `M ${aCX} ${down ? a.y + a.h : a.y} V ${down ? b.y : b.y + b.h}`,
        label: e.label,
        style: e.style,
        arrow: e.arrow ?? 'none',
        strokeWidth: 1.4,
        tone: e.tone,
      });
      return;
    }

    // Same lane -> direct horizontal line
    if (Math.abs(aCY - bCY) < 4) {
      const ltr = aCX <= bCX;
      scene.edges.push({
        id: `le-${i}`,
        path: `M ${ltr ? a.x + a.w : a.x} ${aCY} H ${ltr ? b.x : b.x + b.w}`,
        label: e.label,
        style: e.style,
        arrow: e.arrow ?? 'none',
        strokeWidth: 1.4,
        tone: e.tone,
      });
      return;
    }

    // Cross-lane -> crisp 90° L-connector from right edge of source to top/bottom center of target
    const down = aCY < bCY;
    const sx = aCX < bCX ? a.x + a.w : a.x;
    const ey = down ? b.y : b.y + b.h;
    scene.edges.push({
      id: `le-${i}`,
      path: `M ${sx} ${aCY} H ${bCX} V ${ey}`,
      label: e.label,
      style: e.style,
      arrow: e.arrow ?? 'none',
      strokeWidth: 1.4,
      tone: e.tone,
    });
  });

  return scene;
}

/* ---------- 7. SEQUENCE (12 Sequence Diagram 1:1 with Activation Bars) ---------- */

function layoutSequence(nodes: DiagramNode[], edges: DiagramEdge[]): SceneGraph {
  const topY = 8;
  const actorH = 29;
  const msgStartY = 63;
  const msgGap = 46;
  const H = Math.max(180, msgStartY + Math.max(0, edges.length - 1) * msgGap + 30);
  const scene = emptyScene(H);
  if (nodes.length === 0) return scene;

  // Participants keep a readable minimum width; many participants widen the canvas
  // (scaled down as a whole by fitCanvasToContent) rather than shrinking boxes to slivers.
  const actorW = Math.max(56, Math.min(96, (W - 12 - 18 * Math.max(0, nodes.length - 1)) / nodes.length));
  const actorStep = nodes.length > 1 ? Math.max((W - 108) / (nodes.length - 1), actorW + 10) : 0;
  const actorX = new Map<string, number>();
  const actorTone = new Map<string, DiagramTone>();

  nodes.forEach((n, i) => {
    const cx = nodes.length === 1 ? CX : 54 + i * actorStep;
    const tone = n.tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length];
    actorX.set(n.id, cx);
    actorTone.set(n.id, tone);
    scene.guides.push({
      kind: 'line',
      x1: cx,
      y1: topY + actorH,
      x2: cx,
      y2: H - 10,
      dashed: true,
      opacity: 0.5,
    });
    scene.nodes.push({
      id: n.id,
      x: cx - actorW / 2,
      y: topY,
      w: actorW,
      h: actorH,
      shape: n.shape ?? 'actor',
      label: n.label,
      tone,
      titleSize: 10.5,
    });
  });

  // Compute activation bar spans for non-initiator actors
  const spanMap = new Map<string, { minY: number; maxY: number }>();
  const initiatorId = nodes[0]?.id;
  edges.forEach((e, i) => {
    const y = msgStartY + i * msgGap;
    for (const id of [e.from, e.to]) {
      if (id === initiatorId || !actorX.has(id)) continue;
      const cur = spanMap.get(id);
      if (!cur) spanMap.set(id, { minY: y, maxY: y });
      else {
        cur.minY = Math.min(cur.minY, y);
        cur.maxY = Math.max(cur.maxY, y);
      }
    }
  });

  const barHalfW = 5;
  spanMap.forEach((sp, id) => {
    const cx = actorX.get(id);
    if (cx == null || sp.maxY <= sp.minY) return;
    scene.guides.push({
      kind: 'rect',
      x: cx - barHalfW,
      y: sp.minY - 2,
      w: barHalfW * 2,
      h: sp.maxY - sp.minY + 4,
      rx: 2,
      tone: actorTone.get(id),
      fillOpacity: 0.22,
      strokeOpacity: 0.7,
      strokeWidth: 0.7,
    });
  });

  edges.forEach((e, i) => {
    const rawX1 = actorX.get(e.from);
    const rawX2 = actorX.get(e.to);
    if (rawX1 == null || rawX2 == null) return;
    const y = msgStartY + i * msgGap;
    const dir = rawX2 >= rawX1 ? 1 : -1;
    const x1 = rawX1 + (spanMap.has(e.from) ? dir * barHalfW : 0);
    const x2 = rawX2 - (spanMap.has(e.to) ? dir * barHalfW : 0);
    scene.edges.push({
      id: `sq-${i}`,
      path: `M ${x1} ${y} L ${x2} ${y}`,
      label: e.label,
      labelX: (x1 + x2) / 2,
      labelY: y - 7,
      labelNoBg: true,
      style: e.style,
      arrow: e.arrow ?? 'end',
      tone: e.tone,
    });
  });

  return scene;
}

/* ---------- 8. TREE ---------- */

function layoutTree(nodes: DiagramNode[], edges: DiagramEdge[]): SceneGraph {
  const scene = emptyScene(160);
  if (nodes.length === 0) return scene;

  const ranks = computeRanks(
    nodes.map((n) => n.id),
    edges,
  );
  const levels = new Map<number, DiagramNode[]>();
  nodes.forEach((n) => {
    const d = ranks.get(n.id) ?? 0;
    if (!levels.has(d)) levels.set(d, []);
    levels.get(d)!.push(n);
  });

  const sorted = Array.from(levels.keys()).sort((a, b) => a - b);
  const nodeH = 28;
  const gapY = 30;
  const startY = 16;
  const boxMap = new Map<string, SceneNode>();

  sorted.forEach((d, rowIdx) => {
    const lv = levels.get(d)!;
    const n = lv.length;
    const gapX = 10;
    const padX = n === 1 ? 110 : 14;
    // Minimum readable width; wide levels extend past the canvas and the SVG scales down.
    const w = Math.max(64, Math.min(110, (W - padX * 2 - gapX * (n - 1)) / n));
    const totalW = n * w + Math.max(0, n - 1) * gapX;
    const sx = (W - totalW) / 2;
    const y = startY + rowIdx * (nodeH + gapY);

    lv.forEach((item, i) => {
      const placed: SceneNode = {
        id: item.id,
        x: sx + i * (w + gapX),
        y,
        w,
        h: nodeH,
        shape: item.shape ?? 'box',
        label: item.label,
        tone: item.tone,
        titleSize: 9.5,
      };
      scene.nodes.push(placed);
      boxMap.set(item.id, placed);
    });
  });

  edges.forEach((e, i) => {
    const a = boxMap.get(e.from);
    const b = boxMap.get(e.to);
    if (!a || !b) return;
    scene.edges.push({
      id: `tr-${i}`,
      x1: a.x + a.w / 2,
      y1: a.y + a.h,
      x2: b.x + b.w / 2,
      y2: b.y,
      axis: 'vertical',
      arrow: e.arrow ?? 'none',
      style: e.style,
      tone: e.tone,
    });
  });

  scene.height = Math.max(120, startY * 2 + sorted.length * nodeH + Math.max(0, sorted.length - 1) * gapY);
  return scene;
}

/* ---------- 9. MINDMAP (14 Mind Map 1:1 with Tone-Colored Branches) ---------- */

function layoutMindmap(nodes: DiagramNode[]): SceneGraph {
  const scene = emptyScene(224);
  if (nodes.length === 0) return scene;

  const center = nodes[0];
  const rest = nodes.slice(1);
  const left: DiagramNode[] = [];
  const right: DiagramNode[] = [];

  rest.forEach((n, i) => {
    if (n.side === 'left') left.push(n);
    else if (n.side === 'right') right.push(n);
    else if (i < Math.ceil(rest.length / 2)) left.push(n);
    else right.push(n);
  });

  const maxSide = Math.max(left.length, right.length, 1);
  const stepY = maxSide <= 3 ? 74 : 48;
  const H = Math.max(224, 68 + (maxSide - 1) * stepY);
  const cy = H / 2;
  const bw = 90;
  const bh = 30;
  const cw = 94;
  const ch = 48;

  scene.nodes.push({
    id: center.id,
    x: CX - cw / 2,
    y: cy - ch / 2,
    w: cw,
    h: ch,
    shape: center.shape ?? 'box',
    label: center.label,
    sub: center.sub,
    tone: center.tone ?? 'neutral',
    rx: 12,
    fillOpacity: 0.12,
    titleSize: 13,
  });

  const sideY = (idx: number, count: number) => cy - ((count - 1) * stepY) / 2 + idx * stepY;

  left.forEach((n, i) => {
    const y = sideY(i, left.length);
    const x1 = CX - cw / 2;
    const x2 = 4 + bw;
    const mx = (x1 + x2) / 2;
    const tone = n.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length];
    scene.edges.push({
      id: `ml-${i}`,
      path: `M ${x1} ${cy} C ${mx} ${cy}, ${mx} ${y}, ${x2} ${y}`,
      arrow: 'none',
      tone,
      strokeWidth: 1.7,
    });
    scene.nodes.push({
      id: n.id,
      x: 4,
      y: y - bh / 2,
      w: bw,
      h: bh,
      shape: n.shape ?? 'box',
      label: n.label,
      tone,
      titleSize: 10,
    });
  });

  right.forEach((n, i) => {
    const y = sideY(i, right.length);
    const x1 = CX + cw / 2;
    const x2 = W - 4 - bw;
    const mx = (x1 + x2) / 2;
    const tone = n.tone ?? DEFAULT_TONES[(i + 3) % DEFAULT_TONES.length];
    scene.edges.push({
      id: `mr-${i}`,
      path: `M ${x1} ${cy} C ${mx} ${cy}, ${mx} ${y}, ${x2} ${y}`,
      arrow: 'none',
      tone,
      strokeWidth: 1.7,
    });
    scene.nodes.push({
      id: n.id,
      x: W - 4 - bw,
      y: y - bh / 2,
      w: bw,
      h: bh,
      shape: n.shape ?? 'box',
      label: n.label,
      tone,
      titleSize: 10,
    });
  });

  scene.height = H;
  return scene;
}

/* ---------- 10. MESH (15 Mesh Network 1:1 with Center Annotation) ---------- */

function layoutMesh(nodes: DiagramNode[], edges: DiagramEdge[], options: DiagramOptions): SceneGraph {
  const H = 228;
  const scene = emptyScene(H);
  if (nodes.length === 0) return scene;

  const cy = H / 2 + 4;
  const rx = 114;
  const ry = 82;
  const ptMap = new Map<string, { x: number; y: number }>();

  const pts = nodes.map((n, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / nodes.length;
    const p = { x: CX + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, n };
    ptMap.set(n.id, p);
    return p;
  });

  if (edges.length > 0) {
    edges.forEach((e, i) => {
      const a = ptMap.get(e.from);
      const b = ptMap.get(e.to);
      if (!a || !b) return;
      scene.edges.push({
        id: `me-${i}`,
        path: `M ${a.x} ${a.y} L ${b.x} ${b.y}`,
        style: e.style,
        arrow: e.arrow ?? 'none',
        opacity: 0.5,
      });
    });
  } else {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        scene.edges.push({
          id: `me-${i}-${j}`,
          path: `M ${pts[i].x} ${pts[i].y} L ${pts[j].x} ${pts[j].y}`,
          arrow: 'none',
          opacity: 0.45,
        });
      }
    }
  }

  pts.forEach((p, i) => {
    scene.nodes.push({
      id: p.n.id,
      x: p.x - 25,
      y: p.y - 25,
      w: 50,
      h: 50,
      shape: p.n.shape ?? 'circle',
      label: p.n.label,
      tone: p.n.tone ?? 'purple',
      titleSize: 9,
    });
  });

  if (options.centerLabel) {
    scene.overlays.push({ x: CX, y: cy - 3, text: options.centerLabel, size: 11, weight: 600 });
    if (options.centerSub) {
      scene.overlays.push({ x: CX, y: cy + 11, text: options.centerSub, size: 8.8, weight: 400, muted: true });
    }
  }

  return scene;
}

/* ---------- 11. NEURAL NETWORK ---------- */

function layoutNeural(nodes: DiagramNode[]): SceneGraph {
  const H = 228;
  const scene = emptyScene(H);
  if (nodes.length === 0) return scene;

  const padX = 44;
  const nCols = nodes.length;
  const colSpan = nCols > 1 ? (W - padX * 2) / (nCols - 1) : 0;
  const r = 10;

  const cols = nodes.map((n, ci) => {
    const cx = nCols === 1 ? CX : padX + ci * colSpan;
    const count = Math.max(1, Math.min(7, n.count ?? 3));
    const usableH = H - 56;
    const stepY = count > 1 ? Math.min(34, usableH / (count - 1)) : 0;
    const startY = (H - 18) / 2 - ((count - 1) * stepY) / 2;
    const neurons = Array.from({ length: count }, (_, ni) => ({ cx, cy: startY + ni * stepY, r }));
    return { n, cx, neurons };
  });

  cols.forEach((col, ci) => {
    if (ci > 0) {
      const prev = cols[ci - 1];
      prev.neurons.forEach((a, ai) => {
        col.neurons.forEach((b, bi) => {
          scene.edges.push({
            id: `syn-${ci}-${ai}-${bi}`,
            path: `M ${a.cx + r} ${a.cy} L ${b.cx - r} ${b.cy}`,
            arrow: 'none',
            opacity: 0.3,
          });
        });
      });
    }
    scene.nodes.push({
      id: col.n.id,
      x: col.cx - r,
      y: H - 24,
      w: r * 2,
      h: 16,
      shape: 'circle',
      label: col.n.label,
      tone: col.n.tone ?? DEFAULT_TONES[ci % DEFAULT_TONES.length],
      neurons: col.neurons,
      labelWidth: (nCols === 1 ? W - padX : Math.min(colSpan, padX * 2)) - 6,
    });
  });

  return scene;
}

/* ---------- 12. TIMELINE (25 Timeline 1:1 Alternating Stems) ---------- */

function layoutTimeline(nodes: DiagramNode[]): SceneGraph {
  const H = 160;
  const scene = emptyScene(H);
  if (nodes.length === 0) return scene;

  const y = 78;
  const padX = 38;
  const n = nodes.length;
  const span = n > 1 ? (W - padX * 2) / (n - 1) : 0;

  scene.guides.push({ kind: 'line', x1: padX, y1: y, x2: W - padX, y2: y, opacity: 0.9, strokeWidth: 1.5 });

  nodes.forEach((item, i) => {
    const cx = n === 1 ? CX : padX + i * span;
    const tone = item.tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length];
    const above = i % 2 === 0;
    const r = 13;

    scene.guides.push({
      kind: 'path',
      d: above ? `M ${cx} ${y - r} V ${y - 34}` : `M ${cx} ${y + r} V ${y + 34}`,
      tone,
      strokeWidth: 1.3,
    });

    scene.nodes.push({
      id: item.id,
      x: cx - r,
      y: y - r,
      w: r * 2,
      h: r * 2,
      shape: 'circle',
      label: item.badge ?? String(i + 1).padStart(2, '0'),
      tone,
      titleSize: 9.5,
    });

    if (above) {
      scene.overlays.push({ x: cx, y: 24, text: item.label, size: 10.2, weight: 600 });
      if (item.sub) scene.overlays.push({ x: cx, y: 37, text: item.sub, size: 8.8, weight: 400, muted: true });
    } else {
      scene.overlays.push({ x: cx, y: y + 51, text: item.label, size: 10.2, weight: 600 });
      if (item.sub) scene.overlays.push({ x: cx, y: y + 64, text: item.sub, size: 8.8, weight: 400, muted: true });
    }
  });

  return scene;
}

/* ---------- 13. GANTT (26 Gantt 1:1 with Full-Width Track Bars) ---------- */

function layoutGantt(nodes: DiagramNode[], options: DiagramOptions): SceneGraph {
  const ticks = options.ticks && options.ticks.length > 0 ? options.ticks : ['0s', '1s', '2s', '3s', '4s', '5s'];
  const maxVal = Math.max(
    ticks.length - 1,
    ...nodes.map((n) => (n.start ?? 0) + (n.duration ?? 1)),
    1,
  );
  const labelW = 96;
  const chartW = W - labelW - 10;
  const topY = 28;
  const rowH = 31;
  const barH = 22;
  const bottomExtra = options.xAxis ? 20 : 0;
  const H = Math.max(120, topY + nodes.length * rowH + 14 + bottomExtra);
  const scene = emptyScene(H);

  ticks.forEach((tk, i) => {
    const x = labelW + (i / Math.max(1, ticks.length - 1)) * chartW;
    scene.guides.push({ kind: 'line', x1: x, y1: topY - 4, x2: x, y2: H - 10 - bottomExtra, dashed: true, opacity: 0.22 });
    scene.guides.push({ kind: 'text', x, y: 16, text: tk, anchor: 'middle', size: 8.8 });
  });

  nodes.forEach((n, i) => {
    const y = topY + i * rowH + 5;
    // Full-width subtle background track behind every Gantt bar (ChatGPT 26 1:1)
    scene.guides.push({
      kind: 'rect',
      x: labelW,
      y,
      w: chartW,
      h: barH,
      rx: 4,
      tone: 'neutral',
      fillOpacity: 0.055,
    });
    const bx = labelW + ((n.start ?? 0) / maxVal) * chartW;
    const bw = Math.max(16, ((n.duration ?? 1) / maxVal) * chartW);
    scene.nodes.push({
      id: n.id,
      x: bx,
      y,
      w: bw,
      h: barH,
      shape: 'box',
      label: n.label,
      tone: n.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length],
      barLabelX: 6,
      rx: 4,
      fillOpacity: 0.2,
    });
  });

  if (options.xAxis) {
    scene.overlays.push({
      x: labelW + chartW / 2,
      y: H - 6,
      text: options.xAxis,
      size: 9,
      weight: 400,
      muted: true,
    });
  }

  return scene;
}

/* ---------- 14. FUNNEL (27 Conversion Funnel 1:1) ---------- */

function layoutFunnel(nodes: DiagramNode[]): SceneGraph {
  const n = Math.max(1, nodes.length);
  const stepH = 40;
  const gap = 8;
  const startY = 8;
  const H = startY * 2 + n * stepH + Math.max(0, n - 1) * gap;
  const scene = emptyScene(H);
  const maxW = 310;
  const minW = 120;

  nodes.forEach((item, i) => {
    const topWidth = maxW - (i / n) * (maxW - minW);
    const bottomWidth = maxW - ((i + 1) / n) * (maxW - minW);
    const y = startY + i * (stepH + gap);
    scene.nodes.push({
      id: item.id,
      x: CX - topWidth / 2,
      y,
      w: topWidth,
      h: stepH,
      shape: 'trapezoid',
      topWidth,
      bottomWidth,
      label: item.label,
      sub: item.sub,
      tone: item.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length],
      invertValueTone: true,
      fillOpacity: 0.11,
      titleSize: 10.5,
    });
  });

  return scene;
}

/* ---------- 15. QUADRANT (28 Quadrant Matrix 1:1 L-Axes + Tone Cards) ---------- */

/**
 * Layouts with a fixed number of slots (2×2 quadrant, ≤3-set Venn) cannot draw extra nodes.
 * Instead of dropping them silently, list them in a muted, language-neutral footnote.
 */
function appendOmittedNote(scene: SceneGraph, omitted: DiagramNode[]): void {
  if (omitted.length === 0) return;
  scene.height += 18;
  scene.overlays.push({
    x: CX,
    y: scene.height - 9,
    text: `+${omitted.length}: ${omitted.map((n) => n.label).join(' · ')}`,
    size: 8.5,
    weight: 400,
    muted: true,
  });
}

function layoutQuadrant(nodes: DiagramNode[], options: DiagramOptions): SceneGraph {
  const H = 239;
  const scene = emptyScene(H);
  const startX = 39;
  const startY = 9;
  const gap = 5;
  const cellW = 143;
  const cellH = 94;

  // L-shaped left vertical axis + bottom horizontal axis with crisp arrowheads (ChatGPT 28 1:1)
  scene.guides.push({ kind: 'path', d: 'M 28 202 V 10 M 39 214 H 330', strokeWidth: 1.3, opacity: 0.9 });
  scene.guides.push({ kind: 'path', d: 'M 24 17 L 28 10 L 32 17 Z M 323 210 L 330 214 L 323 218 Z', filled: true, opacity: 0.9 });

  if (options.yAxis) {
    scene.overlays.push({ x: 12, y: 105, text: options.yAxis, size: 10, weight: 500, muted: true, rotate: -90 });
  }
  if (options.xAxis) {
    scene.overlays.push({ x: 184, y: 232, text: options.xAxis, size: 10, weight: 500, muted: true });
  }

  nodes.slice(0, 4).forEach((q, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    scene.nodes.push({
      id: q.id,
      x: startX + col * (cellW + gap),
      y: startY + row * (cellH + gap),
      w: cellW,
      h: cellH,
      shape: 'box',
      label: q.label,
      sub: q.sub,
      tone: q.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length],
      rx: 7,
      fillOpacity: 0.065,
      strokeOpacity: 0.72,
      titleToneColor: true,
      titleSize: 12,
    });
  });

  appendOmittedNote(scene, nodes.slice(4));
  return scene;
}

/* ---------- 16. VENN (29 Venn Diagram 1:1 Inverted Triangle) ---------- */

function layoutVenn(nodes: DiagramNode[], options: DiagramOptions): SceneGraph {
  const H = 236;
  const scene = emptyScene(H);
  const sets = nodes.slice(0, 3);
  const r = 74;

  const coords =
    sets.length === 2
      ? [
          { x: CX - 42, y: 118, lx: CX - 72, ly: 118 },
          { x: CX + 42, y: 118, lx: CX + 72, ly: 118 },
        ]
      : [
          { x: 124, y: 86, lx: 90, ly: 65 },
          { x: 216, y: 86, lx: 250, ly: 65 },
          { x: 170, y: 153, lx: 170, ly: 195 },
        ];

  sets.forEach((s, i) => {
    const c = coords[i];
    if (!c) return;
    scene.nodes.push({
      id: s.id,
      x: c.x - r,
      y: c.y - r,
      w: r * 2,
      h: r * 2,
      shape: 'circle',
      label: s.label,
      tone: s.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length],
      vennCircle: { labelX: c.lx, labelY: c.ly },
      fillOpacity: 0.13,
      titleSize: 13.5,
    });
  });

  if (options.centerLabel) {
    scene.overlays.push({
      x: CX,
      y: sets.length === 2 ? 121 : 108,
      text: options.centerLabel,
      size: 12,
      weight: 600,
    });
  }

  appendOmittedNote(scene, nodes.slice(3));
  return scene;
}

/* ---------- 17. SANKEY (30 Sankey Diagram 1:1 Slim Bars + External Labels) ---------- */

function layoutSankey(nodes: DiagramNode[], edges: DiagramEdge[]): SceneGraph {
  const scene = emptyScene(196);
  if (nodes.length < 2) return scene;

  const source = nodes[0];
  const targets = nodes.slice(1);
  const weightMap = new Map<string, { weight: number; label?: string }>();
  edges.forEach((e) => {
    if (e.from === source.id) weightMap.set(e.to, { weight: e.weight ?? 10, label: e.label });
  });

  const weights = targets.map((t) => Math.max(1, weightMap.get(t.id)?.weight ?? 10));
  const total = Math.max(1, weights.reduce((a, b) => a + b, 0));

  const topY = 18;
  const srcTotalH = 104;
  const leftX = 52;
  const leftW = 14;
  const rightX = 272;
  const rightW = 10;
  const gap = targets.length <= 4 ? 17 : Math.max(8, Math.floor(62 / targets.length));

  // Split source label into 2 crisp lines if it has a space (e.g. "Tool Calls" -> ["Tool", "Calls"])
  const srcLines = source.label.includes(' ')
    ? source.label.split(' ').slice(0, 2)
    : [source.label];

  let srcCursor = topY;
  let dstCursor = topY;

  targets.forEach((t, i) => {
    const share = weights[i] / total;
    const bandH = Math.max(10, share * srcTotalH);
    const sy1 = srcCursor;
    const sy2 = srcCursor + bandH;
    // Each target needs vertical room for its external label (+ value line). Thin bands get a
    // taller slot with the bar centered in it, so neighbouring labels never stack on each other.
    const labelNeed = 26;
    const slotH = Math.max(bandH, labelNeed - gap);
    const dy1 = dstCursor + (slotH - bandH) / 2;
    const dy2 = dy1 + bandH;
    srcCursor = sy2;
    dstCursor = dstCursor + slotH + gap;

    const x1 = leftX + leftW;
    const x2 = rightX;
    const c1x = x1 + (x2 - x1) * 0.42;
    const c2x = x1 + (x2 - x1) * 0.58;
    const tone = t.tone ?? DEFAULT_TONES[(i + 1) % DEFAULT_TONES.length];
    const pct = t.sub ?? weightMap.get(t.id)?.label ?? `${Math.round(share * 100)}%`;

    scene.edges.push({
      id: `sk-${i}`,
      path: `M ${x1} ${sy1.toFixed(1)} C ${c1x.toFixed(1)} ${sy1.toFixed(1)} ${c2x.toFixed(1)} ${dy1.toFixed(1)} ${x2} ${dy1.toFixed(1)} L ${x2} ${dy2.toFixed(1)} C ${c2x.toFixed(1)} ${dy2.toFixed(1)} ${c1x.toFixed(1)} ${sy2.toFixed(1)} ${x1} ${sy2.toFixed(1)} Z`,
      ribbon: true,
      fillOpacity: 0.19,
      tone,
    });

    scene.nodes.push({
      id: t.id,
      x: rightX,
      y: dy1,
      w: rightW,
      h: bandH,
      shape: 'box',
      label: t.label,
      tone,
      rx: 2,
      fillOpacity: 0.5,
      externalLabel: { side: 'right', lines: [t.label], sub: pct },
    });
  });

  // Push left slim source bar (exact height matching sum of source bands)
  scene.nodes.push({
    id: source.id,
    x: leftX,
    y: topY,
    w: leftW,
    h: Math.max(srcTotalH, srcCursor - topY),
    shape: 'box',
    label: source.label,
    tone: source.tone ?? 'neutral',
    rx: 3,
    fillOpacity: 0.5,
    externalLabel: { side: 'left', lines: srcLines },
  });

  scene.height = Math.max(180, dstCursor - gap + 18);
  return scene;
}

/* ---------- Unified Compiler Entry ---------- */

function compileBaseScene(
  layout: DiagramSpec['layout'],
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  groups: DiagramGroup[],
  options: DiagramOptions,
): SceneGraph {
  switch (layout) {
    case 'hierarchy':
      return layoutHierarchy(nodes, edges, groups);
    case 'flow':
      return layoutFlow(nodes, edges, options);
    case 'stack':
      return layoutStack(nodes);
    case 'radial':
      return layoutRadial(nodes, edges);
    case 'cycle':
      return layoutCycle(nodes, options);
    case 'lanes':
      return layoutLanes(nodes, edges, groups);
    case 'sequence':
      return layoutSequence(nodes, edges);
    case 'tree':
      return layoutTree(nodes, edges);
    case 'mindmap':
      return layoutMindmap(nodes);
    case 'mesh':
      return layoutMesh(nodes, edges, options);
    case 'neural':
      return layoutNeural(nodes);
    case 'timeline':
      return layoutTimeline(nodes);
    case 'gantt':
      return layoutGantt(nodes, options);
    case 'funnel':
      return layoutFunnel(nodes);
    case 'quadrant':
      return layoutQuadrant(nodes, options);
    case 'venn':
      return layoutVenn(nodes, options);
    case 'sankey':
      return layoutSankey(nodes, edges);
    default:
      return layoutHierarchy(nodes, edges, groups);
  }
}

/**
 * Safety net for dense data: when a layout places nodes, groups or guide boxes past the
 * fixed canvas (e.g. many ER children or class boxes), grow the viewBox to include them
 * instead of letting the SVG clip content. The diagram then scales down as a whole.
 */
function fitCanvasToContent(scene: SceneGraph, margin = 6): void {
  let minX = 0;
  let minY = 0;
  let maxX = scene.width;
  let maxY = scene.height;
  // Only content that actually crosses an edge grows the canvas (plus a margin);
  // shapes that merely touch the edge, like full-width lanes, leave it unchanged.
  const add = (x: number, y: number, w: number, h: number) => {
    if (![x, y, w, h].every(Number.isFinite)) return;
    if (x < -0.5) minX = Math.min(minX, x - margin);
    if (y < -0.5) minY = Math.min(minY, y - margin);
    if (x + w > scene.width + 0.5) maxX = Math.max(maxX, x + w + margin);
    if (y + h > scene.height + 0.5) maxY = Math.max(maxY, y + h + margin);
  };
  for (const n of scene.nodes) add(n.x, n.y, n.w, n.h);
  for (const g of scene.groups) add(g.x, g.y, g.w, g.h);
  for (const g of scene.guides) {
    if (g.kind === 'rect' || g.kind === 'lane') add(g.x, g.y, g.w, g.h);
  }
  if (minX < 0 || minY < 0) {
    scene.x0 = minX;
    scene.y0 = minY;
  }
  scene.width = maxX - minX;
  scene.height = maxY - minY;
}

export function compileScene(spec: DiagramSpec): SceneGraph {
  const nodes = safeNodes(spec);
  const edges = safeEdges(spec);
  const groups = safeGroups(spec);
  const options: DiagramOptions = spec.options ?? {};

  const scene = compileBaseScene(spec.layout, nodes, edges, groups, options);
  fitCanvasToContent(scene);

  if (options.footer) {
    scene.height += 22;
    scene.overlays.push({
      x: (scene.x0 ?? 0) + scene.width / 2,
      y: scene.height - 8,
      text: options.footer,
      size: 9,
      weight: 500,
      muted: true,
      opacity: 0.65,
      letterSpacing: 1.5,
    });
  }

  return scene;
}
