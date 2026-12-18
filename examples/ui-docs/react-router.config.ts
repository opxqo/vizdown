import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Config } from '@react-router/dev/config';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { runnerImport } from 'vite';
import { getPageImageUrl } from './app/lib/shared';
import { movedFrom, redirectPageHtml } from './app/lib/redirects';

async function loadSource() {
  return (
    await runnerImport<typeof import('./app/lib/source')>('./app/lib/source.ts', {
      plugins: [fumadocsMdx()],
      resolve: { tsconfigPaths: true },
    })
  ).module;
}

/** [old address, new address] of every docs page moved by T011, in every locale. */
function movedPages(source: Awaited<ReturnType<typeof loadSource>>['source']): Array<[string, string]> {
  const moved: Array<[string, string]> = [];
  for (const { pages } of source.getLanguages()) {
    for (const page of pages) {
      const slug = page.slugs.join('/');
      const old = movedFrom(slug);
      if (old) moved.push([page.url.replace(slug, old), page.url]);
    }
  }
  return moved;
}

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths: string[] = [...getStaticPaths()];
    const { source, docsLlms } = await loadSource();

    // Every docs page in every locale; Open Graph images only for the default (Chinese) locale.
    for (const { language, pages } of source.getLanguages()) {
      for (const page of pages) {
        paths.push(page.url);
        if (language === source._i18n?.defaultLanguage) {
          paths.push(getPageImageUrl({ slugs: page.slugs }).url);
        }
      }
    }
    // A redirect page at the old address of every moved page (rewritten in buildEnd).
    for (const [oldUrl] of movedPages(source)) paths.push(oldUrl);

    for (const path of await docsLlms.files())
      paths.push(path === '/llms.txt' || path === '/llms-full.txt' ? path : `/llms.mdx${path}`);

    return [...new Set(paths)];
  },
  // Runs after prerendering: React Router's redirect pages are a bare meta refresh,
  // which drops the #anchor; replace them with ones that keep it (redirectPageHtml).
  async buildEnd({ reactRouterConfig }) {
    const { source } = await loadSource();
    const client = join(reactRouterConfig.buildDirectory, 'client');
    for (const [oldUrl, newUrl] of movedPages(source)) {
      const dir = join(client, oldUrl);
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, 'index.html'), redirectPageHtml(newUrl));
    }
  },
} satisfies Config;
