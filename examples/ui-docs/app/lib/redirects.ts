/**
 * Docs pages moved by T011 (extensions reorganized by function, blocks split out).
 * Old URLs stay valid: the docs route redirects them, and the build prerenders a
 * redirect page for each one. Paths are docs slugs without the locale prefix.
 */
export const MOVED_SECTIONS: ReadonlyArray<readonly [from: string, to: string]> = [
  ['extensions/semantic-diagrams', 'extensions/diagrams/semantic-diagram'],
  ['extensions/mermaid-diagrams', 'extensions/diagrams/mermaid-diagram'],
  ['extensions/interactive-charts', 'extensions/data-visualization/interactive-chart'],
  // More specific than the generative-ui entry below, so it must come first.
  ['extensions/composable', 'blocks/simulators'],
  ['extensions/generative-ui', 'blocks'],
];

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/** New slug path for a moved page, or null when the path was never moved. */
export function movedTo(slugPath: string): string | null {
  const path = slugPath.replace(/^\/+|\/+$/g, '');
  for (const [from, to] of MOVED_SECTIONS) {
    if (under(path, from)) return to + path.slice(from.length);
  }
  return null;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The static page left at an old address in the build. React Router's own
 * prerendered redirect is a bare meta refresh, which drops the `#anchor` (and the
 * query, e.g. `?preset=`). This one moves on with a script that carries both over;
 * the meta refresh and the link stay as fallbacks without JavaScript.
 */
export function redirectPageHtml(target: string): string {
  const attr = escapeHtml(target);
  const js = JSON.stringify(target).replace(/</g, '\\u003c');
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Redirecting to: ${attr}</title>
<script>location.replace(${js} + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${attr}"></noscript>
<meta name="robots" content="noindex">
<link rel="canonical" href="${attr}">
</head>
<body>
  <a href="${attr}">Moved to <code>${attr}</code></a>
</body>
</html>
`;
}

/** The old slug path of a page that now lives in a moved section, or null. */
export function movedFrom(slugPath: string): string | null {
  const path = slugPath.replace(/^\/+|\/+$/g, '');
  for (const [from, to] of MOVED_SECTIONS) {
    if (under(path, to)) return from + path.slice(to.length);
  }
  return null;
}
