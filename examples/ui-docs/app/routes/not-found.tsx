import type { Route } from './+types/not-found';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { Link, useLocation } from 'react-router';
import { baseOptions } from '@/lib/layout.shared';
import { localeFromPath, localizePath } from '@/lib/i18n';
import { messages } from '@/lib/messages';

export function meta({ location }: Route.MetaArgs) {
  return [{ title: messages[localeFromPath(location.pathname)].notFound.title }];
}

export default function NotFound() {
  const locale = localeFromPath(useLocation().pathname);
  const t = messages[locale].notFound;

  return (
    <HomeLayout {...baseOptions(locale)}>
      <div className="p-4 flex flex-col items-center justify-center text-center flex-1">
        <h1 className="text-xl font-bold mb-2">{t.title}</h1>
        <p className="text-fd-muted-foreground mb-4">{t.body}</p>
        <Link
          className="text-sm bg-fd-primary text-fd-primary-foreground rounded-full font-medium px-4 py-2.5"
          to={localizePath('/docs', locale)}
        >
          {t.back}
        </Link>
      </div>
    </HomeLayout>
  );
}
