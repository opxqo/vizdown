import type { Route } from './+types/docs';
import { ViewOptionsPopover } from 'fumadocs-ui/layouts/docs/page';
import type { TOCItemType } from 'fumadocs-core/toc';
import { TOCProvider, TOCScrollArea } from 'fumadocs-ui/components/toc';
import { TOCItem, TOCItems } from 'fumadocs-ui/components/toc/default';
import { getBreadcrumbItems } from 'fumadocs-core/breadcrumb';
import type * as PageTree from 'fumadocs-core/page-tree';
import { docs, source } from '@/lib/source';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { useMDXComponents } from '@/components/mdx';
import { DocsShell, flattenPages } from '@/components/docs-shell';
import { Check, ChevronLeft, ChevronRight, Copy, TextAlignStart } from 'lucide-react';
import { use, useState } from 'react';
import { Link, redirect } from 'react-router';
import { getPageImageUrl, gitConfig } from '@/lib/shared';
import { localeFromPath, localizePath, type Locale } from '@/lib/i18n';
import { useT } from '@/lib/messages';
import { movedTo } from '@/lib/redirects';

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = localeFromPath(new URL(request.url).pathname);
  const slugs = params['*'].split('/').filter((v) => v.length > 0);
  const page = source.getPage(slugs, locale);
  if (!page) {
    // Pages moved by T011 keep their old address.
    const target = movedTo(slugs.join('/'));
    if (target) throw redirect(`${locale === 'en' ? '/en' : ''}/docs/${target}`, 301);
    throw new Response('Not found', { status: 404 });
  }

  await docs.getPage(page.path)?.preload();

  return {
    path: page.path,
    url: page.url,
    markdownUrl: `/llms.mdx${page.url}.md`,
    locale,
    pageTree: await source.serializePageTree(source.getPageTree(locale)),
    // Open Graph images are generated for the Chinese pages only.
    imagePath: getPageImageUrl({ slugs: page.slugs }).url,
  };
}

const Caret = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden>
    <path d="M2 1l4 3-4 3z" />
  </svg>
);

function CopyMarkdown({ markdownUrl }: { markdownUrl: string }) {
  const t = useT().shell;
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="ds-btn ds-btn--accent"
      onClick={async () => {
        try {
          const text = await fetch(markdownUrl).then((r) => r.text());
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard may be unavailable in non-secure contexts
        }
      }}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? t.copiedMarkdown : t.copyMarkdown}
    </button>
  );
}

/** The previous Fumadocs right-hand contents column (default style), in its own grid column. */
function Toc({ toc }: { toc: TOCItemType[] }) {
  const t = useT().shell;
  if (toc.length === 0) return null;
  return (
    <aside className="ds-toc" aria-labelledby="toc-title">
      <div className="ds-toc__inner">
        <h3 id="toc-title" className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground">
          <TextAlignStart className="size-4" />
          {t.toc}
        </h3>
        <TOCScrollArea className="ms-px">
          <TOCItems>
            {toc.map((item) => (
              <TOCItem key={item.url} item={item} />
            ))}
          </TOCItems>
        </TOCScrollArea>
      </div>
    </aside>
  );
}

function Content({
  path,
  url,
  markdownUrl,
  imagePath,
  tree,
  locale,
}: {
  path: string;
  url: string;
  markdownUrl: string;
  imagePath: string;
  tree: PageTree.Root;
  locale: Locale;
}) {
  const t = useT().shell;
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);

  // content is loaded lazily, call `page.preload()` in your loader to avoid suspending
  const { toc } = use(page.load());
  const Mdx = page.body;

  const docsUrl = localizePath('/docs', locale);
  const crumbs = getBreadcrumbItems(url, tree, { includePage: true });
  const pages = flattenPages(tree.children);
  const index = pages.findIndex((p) => p.url === url);
  const prev = index > 0 ? pages[index - 1] : undefined;
  const next = index >= 0 && index < pages.length - 1 ? pages[index + 1] : undefined;
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/examples/ui-docs/content/docs/${encodeURI(path)}`;

  return (
    <TOCProvider toc={toc}>
      <div className="ds-content" data-toc={toc.length > 0}>
        <article className="ds-doc">
          <title>{page.title}</title>
          <meta name="description" content={page.description} />
          <meta property="og:image" content={imagePath} />

          <nav className="ds-breadcrumb" aria-label="Breadcrumb">
            <Link to={docsUrl}>{t.docs}</Link>
            {crumbs.map((item, i) => (
              <span key={i} className="contents">
                <Caret />
                {i === crumbs.length - 1 ? (
                  <span aria-current="page">{item.name}</span>
                ) : item.url ? (
                  <Link to={item.url}>{item.name}</Link>
                ) : (
                  <span>{item.name}</span>
                )}
              </span>
            ))}
          </nav>

          <header className="ds-doc__header">
            <h1 className="ds-doc__title">{page.title}</h1>
            {page.description ? <p className="ds-doc__lead">{page.description}</p> : null}
          </header>

          <div className="ds-doc__actions">
            <CopyMarkdown markdownUrl={markdownUrl} />
            <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} className="ds-btn ds-btn--outline" />
          </div>

          <div className="prose ds-prose">
            <Mdx components={useMDXComponents()} />
          </div>

          {prev || next ? (
            <footer className="ds-doc__footer">
              {prev ? (
                <Link to={prev.url} prefetch="intent" className="ds-pager">
                  {t.prev}
                  <b>
                    <ChevronLeft size={14} />
                    {prev.name}
                  </b>
                </Link>
              ) : null}
              {next ? (
                <Link to={next.url} prefetch="intent" className="ds-pager ds-pager--next">
                  {t.next}
                  <b>
                    {next.name}
                    <ChevronRight size={14} />
                  </b>
                </Link>
              ) : null}
            </footer>
          ) : null}
        </article>
        <Toc toc={toc} />
      </div>
    </TOCProvider>
  );
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const { pageTree, path, url, markdownUrl, imagePath, locale } = useFumadocsLoader(loaderData);

  return (
    <DocsShell tree={pageTree} locale={locale}>
      <Content
        path={path}
        url={url}
        markdownUrl={markdownUrl}
        imagePath={imagePath}
        tree={pageTree}
        locale={locale}
      />
    </DocsShell>
  );
}
