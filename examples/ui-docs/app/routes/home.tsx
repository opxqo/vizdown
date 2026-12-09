import type { Route } from './+types/home';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { Link, useLocation } from 'react-router';
import { baseOptions } from '@/lib/layout.shared';
import { localeFromPath, localizePath } from '@/lib/i18n';
import { messages } from '@/lib/messages';

export function meta({ location }: Route.MetaArgs) {
  const t = messages[localeFromPath(location.pathname)].home;
  return [{ title: t.metaTitle }, { name: 'description', content: t.metaDescription }];
}

export default function Home() {
  const locale = localeFromPath(useLocation().pathname);
  const t = messages[locale].home;

  return (
    <HomeLayout {...baseOptions(locale)}>
      <div className="vz-enter mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <span className="mb-4 inline-flex items-center rounded-full border border-fd-border bg-fd-secondary px-3 py-1 text-xs font-medium text-fd-muted-foreground">
          {t.badge}
        </span>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="mb-8 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">{t.intro}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            className="rounded-full bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
            to={localizePath('/docs', locale)}
            viewTransition
          >
            {t.browseDocs}
          </Link>
          <Link
            className="rounded-full border border-fd-border bg-fd-card px-5 py-2.5 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
            to={localizePath('/playground', locale)}
            prefetch="intent"
            viewTransition
          >
            {t.openPlayground}
          </Link>
          <Link
            className="rounded-full border border-fd-border bg-fd-card px-5 py-2.5 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
            to={localizePath('/docs/composition', locale)}
            viewTransition
          >
            {t.viewComposition}
          </Link>
        </div>
      </div>
    </HomeLayout>
  );
}
