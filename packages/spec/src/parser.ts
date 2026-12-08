export type VizFenceLang = "viz" | "vizdown" | "openui";

export interface MarkdownBlock {
  type: "markdown";
  id: string;
  content: string;
}

export interface VizBlock {
  type: "viz";
  id: string;
  lang: VizFenceLang;
  /** Raw fenced code as emitted by the model. */
  rawCode: string;
  /** Normalized OpenUI Lang ready for @openuidev/react-lang Renderer (auto-adds `root =` if omitted). */
  code: string;
  /** False while the opening fence has not yet received its closing ``` during streaming. */
  closed: boolean;
}

export type VizdownBlock = MarkdownBlock | VizBlock;

export interface VizdownDocument {
  blocks: VizdownBlock[];
  hasStreamingViz: boolean;
}

export interface ParseVizdownOptions {
  /** Accepted fence languages that route to Vizdown's OpenUI renderer. Default: ["viz", "vizdown", "openui"] */
  languages?: readonly VizFenceLang[];
  /** Auto-prepend `root = ` when a viz block begins directly with a ComponentName(...) call. Default: true */
  autoRoot?: boolean;
}

const DEFAULT_LANGUAGES: readonly VizFenceLang[] = ["viz", "vizdown", "openui"];
const OPEN_FENCE_RE = /^ {0,3}(`{3,}|~{3,})\s*([a-zA-Z0-9_-]*)\s*$/;

/**
 * Normalizes model-emitted OpenUI Lang inside a ```viz block so non-fine-tuned
 * models (DeepSeek, Qwen, pi, etc.) succeed even if they omit `root =`.
 */
export function normalizeVizCode(rawCode: string, autoRoot = true): string {
  const trimmed = rawCode.trim();
  if (!trimmed) return "";
  if (!autoRoot) return trimmed;

  // Already declares root assignment anywhere at start of a line
  if (/^\s*root\s*=/m.test(trimmed)) {
    return trimmed;
  }

  // If the first non-empty, non-comment line starts with an uppercase Component call like `KpiGrid(...)`
  // or `Col([...])`, wrap that first statement with `root = `.
  const lines = trimmed.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("//")) continue;
    if (/^[A-Z][A-Za-z0-9_]*\s*\(/.test(line)) {
      lines[i] = lines[i].replace(/^(\s*)/, "$1root = ");
      return lines.join("\n");
    }
    break;
  }

  return trimmed;
}

/**
 * Incrementally splits a streaming Markdown + fenced ```viz document into an ordered
 * array of Markdown and Viz blocks. Never throws; preserves unterminated fences mid-stream
 * so cards render progressively line by line.
 */
export function parseVizdownStream(input: string, options: ParseVizdownOptions = {}): VizdownDocument {
  const languages = new Set<string>(options.languages ?? DEFAULT_LANGUAGES);
  const autoRoot = options.autoRoot ?? true;

  if (!input) {
    return { blocks: [], hasStreamingViz: false };
  }

  const lines = input.replace(/\r\n?/g, "\n").split("\n");
  const blocks: VizdownBlock[] = [];
  let mdBuffer: string[] = [];
  let blockIndex = 0;

  let inOtherFence: { char: string; len: number } | null = null;
  let inVizFence: { char: string; len: number; lang: VizFenceLang; lines: string[] } | null = null;

  const flushMarkdown = () => {
    if (mdBuffer.length === 0) return;
    const content = mdBuffer.join("\n");
    if (content.trim().length > 0) {
      blocks.push({
        type: "markdown",
        id: `md-${blockIndex++}`,
        content,
      });
    }
    mdBuffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (inVizFence) {
      const closeRe = new RegExp(`^ {0,3}${inVizFence.char}{${inVizFence.len},}\\s*$`);
      if (closeRe.test(line)) {
        const rawCode = inVizFence.lines.join("\n");
        blocks.push({
          type: "viz",
          id: `viz-${blockIndex++}`,
          lang: inVizFence.lang,
          rawCode,
          code: normalizeVizCode(rawCode, autoRoot),
          closed: true,
        });
        inVizFence = null;
      } else {
        inVizFence.lines.push(line);
      }
      continue;
    }

    if (inOtherFence) {
      mdBuffer.push(line);
      const closeRe = new RegExp(`^ {0,3}${inOtherFence.char}{${inOtherFence.len},}\\s*$`);
      if (closeRe.test(line)) {
        inOtherFence = null;
      }
      continue;
    }

    const fenceMatch = line.match(OPEN_FENCE_RE);
    if (fenceMatch) {
      const fenceToken = fenceMatch[1];
      const lang = fenceMatch[2].toLowerCase();
      if (languages.has(lang)) {
        flushMarkdown();
        inVizFence = {
          char: fenceToken[0],
          len: fenceToken.length,
          lang: lang as VizFenceLang,
          lines: [],
        };
        continue;
      }
      inOtherFence = { char: fenceToken[0], len: fenceToken.length };
      mdBuffer.push(line);
      continue;
    }

    mdBuffer.push(line);
  }

  let hasStreamingViz = false;
  if (inVizFence) {
    hasStreamingViz = true;
    const rawCode = inVizFence.lines.join("\n");
    blocks.push({
      type: "viz",
      id: `viz-${blockIndex++}`,
      lang: inVizFence.lang,
      rawCode,
      code: normalizeVizCode(rawCode, autoRoot),
      closed: false,
    });
  } else {
    flushMarkdown();
  }

  return { blocks, hasStreamingViz };
}

/**
 * Fault-tolerant graceful degradation: if a closed ```viz block cannot be rendered
 * by OpenUI Lang, extracts readable semantic labels/values into clean Markdown prose
 * instead of dumping broken code or crashing the UI.
 */
export function extractVizFallbackMarkdown(rawCode: string): string {
  const strings: string[] = [];
  const strRe = /"((?:[^"\\]|\\.)*)"/g;
  let match: RegExpExecArray | null;
  while ((match = strRe.exec(rawCode)) !== null) {
    const val = match[1].replace(/\\"/g, '"').replace(/\\n/g, " ").trim();
    // Filter out pure icon names, short technical keys, or URLs
    if (!val || val.length < 2) continue;
    if (/^(https?:\/\/|neutral|accent|positive|negative|line|area|bar|slate|sage|amber|violet|coral|teal)$/.test(val)) {
      continue;
    }
    if (!strings.includes(val)) {
      strings.push(val);
    }
  }

  if (strings.length === 0) {
    return "";
  }

  if (strings.length === 1) {
    return `> ${strings[0]}`;
  }

  return strings.map((s) => `- ${s}`).join("\n");
}

export interface InlineCitation {
  label: string;
  url?: string;
}

const INLINE_CITE_RE = /\[\[cite:([^\]|]+?)(?:\|([^\]]+))?\]\]/g;

/**
 * Converts `[[cite:Label|https://...]]` or `[[cite:Label]]` tokens inside Markdown
 * into standard Markdown links tagged with a `#viz-cite` marker (or safe viz-cite: URI)
 * so the Markdown renderer can style them as compact SourcePill badges.
 */
export function transformInlineCitations(markdown: string): string {
  return markdown.replace(INLINE_CITE_RE, (_full, rawLabel: string, rawUrl?: string) => {
    const label = rawLabel.trim();
    const url = rawUrl?.trim();
    if (url && /^https?:\/\//i.test(url)) {
      return `[${label}](${url}#viz-cite)`;
    }
    return `[${label}](https://vizdown.local/cite#viz-cite)`;
  });
}

export function isCitationHref(href?: string): { isCite: boolean; url?: string } {
  if (!href || !href.endsWith("#viz-cite")) {
    return { isCite: false };
  }
  const stripped = href.slice(0, -"#viz-cite".length);
  if (stripped === "https://vizdown.local/cite") {
    return { isCite: true };
  }
  return { isCite: true, url: stripped };
}
