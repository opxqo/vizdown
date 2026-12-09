import type { Route } from './+types/playground';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { useLocation } from 'react-router';
import { baseOptions } from '@/lib/layout.shared';
import { localeFromPath } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import { OpenUIPlayground } from '@/components/playground/playground';

export function meta({ location }: Route.MetaArgs) {
  const t = messages[localeFromPath(location.pathname)].playground;
  return [{ title: t.metaTitle }, { name: 'description', content: t.metaDescription }];
}

export default function PlaygroundRoute() {
  const locale = localeFromPath(useLocation().pathname);
  return (
    <HomeLayout {...baseOptions(locale)}>
      <OpenUIPlayground />
    </HomeLayout>
  );
}
