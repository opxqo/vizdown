import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { gitConfig } from './shared';
import { localizePath, type Locale } from './i18n';
import { messages } from './messages';

export function baseOptions(locale: Locale): BaseLayoutProps {
  const t = messages[locale];
  return {
    nav: {
      title: t.appName,
      url: localizePath('/', locale),
    },
    links: [
      {
        text: t.nav.docs,
        url: localizePath('/docs', locale),
        active: 'nested-url',
      },
      {
        text: t.nav.playground,
        url: localizePath('/playground', locale),
        active: 'nested-url',
      },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
