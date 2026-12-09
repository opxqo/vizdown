import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useNavigate,
} from 'react-router';
import { RootProvider } from 'fumadocs-ui/provider/react-router';
import type { Route } from './+types/root';
import './app.css';
import SearchDialog from '@/components/search';
import { lazy } from 'react';
import { i18nUI, localeFromPath, localizePath, type Locale } from '@/lib/i18n';

// most visits never render it
const NotFound = lazy(() => import('./routes/not-found'));

export const links: Route.LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const locale = localeFromPath(location.pathname);
  const i18nProps = {
    ...i18nUI.provider(locale),
    // Keep the current page, query (?preset=) and hash (#code=) when switching languages.
    onLocaleChange: (next: string) => {
      const bare =
        locale === 'en' ? location.pathname.replace(/^\/en(?=\/|$)/, '') || '/' : location.pathname;
      navigate(localizePath(bare, next as Locale) + location.search + location.hash);
    },
  };
  return (
    <html lang={locale === 'zh' ? 'zh-CN' : 'en'} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/*
          Prevent @openuidev/react-lang's dev-only devtoolsBootstrap from calling
          ReactDOM.createRoot(div) before React Router calls hydrateRoot(document).
          In React 19, createRoot(div) marks document[_reactListening*] = true (with
          only selectionchange), which makes subsequent hydrateRoot(document) skip
          attaching click/input/keydown listeners to document on direct /docs/* loads.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `globalThis[Symbol.for("openui.devtools.autoMount")]=true;`,
          }}
        />
        <Meta />
        <Links />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider i18n={i18nProps} search={{ SearchDialog }}>
          {children}
        </RootProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = 'Oops!';
  let details = 'An unexpected error occurred.';
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFound />;
    message = 'Error';
    details = error.statusText;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 w-full max-w-[1400px] mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
