import type { Route } from './+types/playground';
import { localeFromPath } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import { OpenUIPlayground } from '@/components/playground/playground';

export function meta({ location }: Route.MetaArgs) {
  const t = messages[localeFromPath(location.pathname)].playground;
  return [{ title: t.metaTitle }, { name: 'description', content: t.metaDescription }];
}

export default function PlaygroundRoute() {
  return <OpenUIPlayground />;
}
