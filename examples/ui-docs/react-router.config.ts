import type { Config } from '@react-router/dev/config';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { runnerImport } from 'vite';
import { getPageImageUrl } from './app/lib/shared';

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths: string[] = [...getStaticPaths()];

    const { source, docsLlms } = (
      await runnerImport<typeof import('./app/lib/source')>('./app/lib/source.ts', {
        plugins: [fumadocsMdx()],
        resolve: { tsconfigPaths: true },
      })
    ).module;

    // Every docs page in every locale; Open Graph images only for the default (Chinese) locale.
    for (const { language, pages } of source.getLanguages()) {
      for (const page of pages) {
        paths.push(page.url);
        if (language === source._i18n?.defaultLanguage) {
          paths.push(getPageImageUrl({ slugs: page.slugs }).url);
        }
      }
    }

    for (const path of await docsLlms.files())
      paths.push(path === '/llms.txt' || path === '/llms-full.txt' ? path : `/llms.mdx${path}`);

    return [...new Set(paths)];
  },
} satisfies Config;
