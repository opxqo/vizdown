import { index, route, type RouteConfig } from '@react-router/dev/routes';

// Chinese (default locale) has no URL prefix; English mirrors every page under `/en`.
export default [
  index('routes/home.tsx', { id: 'home' }),
  route('en', 'routes/home.tsx', { id: 'home-en' }),
  route('playground', 'routes/playground.tsx', { id: 'playground' }),
  route('en/playground', 'routes/playground.tsx', { id: 'playground-en' }),
  route('docs/*', 'routes/docs.tsx', { id: 'docs' }),
  route('en/docs/*', 'routes/docs.tsx', { id: 'docs-en' }),
  route('api/search', 'routes/search.ts'),
  route('og/docs/*', 'routes/og.docs.tsx'),

  route('*', 'routes/not-found.tsx'),
  route('llms.txt', 'routes/llms.txt.ts'),
  route('llms-full.txt', 'routes/llms-full.txt.ts'),
  route('llms.mdx/*', 'routes/llms.mdx.ts'),
] satisfies RouteConfig;
