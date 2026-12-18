import type * as PageTree from 'fumadocs-core/page-tree';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import {
  BookOpen,
  Blocks,
  Check,
  ChevronDown,
  FileText,
  Folder,
  Languages,
  LayoutGrid,
  Menu,
  Monitor,
  Moon,
  PanelLeft,
  Puzzle,
  Search,
  SquareTerminal,
  Sun,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { localizePath, type Locale } from '@/lib/i18n';
import { useT } from '@/lib/messages';
import { gitConfig } from '@/lib/shared';

const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

const trimSlash = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

export function GitHubMark({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function pageIcon(url: string) {
  const bare = url.replace(/^\/en(?=\/)/, '');
  if (bare === '/docs') return <BookOpen size={15} />;
  if (bare === '/docs/composition') return <Blocks size={15} />;
  return <FileText size={15} />;
}

function folderIcon(folder: PageTree.Folder) {
  const key = `${folder.$id ?? ''} ${folder.index?.url ?? ''}`;
  if (key.includes('components')) return <LayoutGrid size={15} />;
  if (key.includes('extensions')) return <Puzzle size={15} />;
  return <Folder size={15} />;
}

function countPages(folder: PageTree.Folder): number {
  let n = folder.index ? 1 : 0;
  for (const child of folder.children) {
    if (child.type === 'page') n += 1;
    else if (child.type === 'folder') n += countPages(child);
  }
  return n;
}

function containsUrl(folder: PageTree.Folder, url: string): boolean {
  if (folder.index && trimSlash(folder.index.url) === url) return true;
  return folder.children.some((c) =>
    c.type === 'page' ? trimSlash(c.url) === url : c.type === 'folder' ? containsUrl(c, url) : false,
  );
}

/** Pages in sidebar order, for the previous / next links. */
export function flattenPages(nodes: PageTree.Node[]): PageTree.Item[] {
  const out: PageTree.Item[] = [];
  for (const node of nodes) {
    if (node.type === 'page') out.push(node);
    else if (node.type === 'folder') {
      if (node.index) out.push(node.index);
      out.push(...flattenPages(node.children));
    }
  }
  return out;
}

/* ───────────── Sidebar tree ───────────── */

/** Left padding of a nested row: 31.5px at the first level, one 12.5px step per level below. */
const indent = (depth: number) => (depth > 0 ? { paddingLeft: 31.5 + (depth - 1) * 12.5 } : undefined);

function NavLink({ item, pathname, icon, depth = 0 }: { item: PageTree.Item; pathname: string; icon?: ReactNode; depth?: number }) {
  const active = trimSlash(item.url) === pathname;
  return (
    <Link to={item.url} prefetch="intent" className="ds-link" style={indent(depth)} aria-current={active ? 'page' : undefined}>
      {icon}
      <span className="ds-link__label">{item.name}</span>
    </Link>
  );
}

function FolderGroup({
  folder,
  pathname,
  depth,
}: {
  folder: PageTree.Folder;
  pathname: string;
  depth: number;
}) {
  const containsActive = containsUrl(folder, pathname);
  const [open, setOpen] = useState(folder.defaultOpen === true || containsActive);
  useEffect(() => {
    if (containsActive) setOpen(true);
  }, [containsActive]);

  const indexActive = folder.index ? trimSlash(folder.index.url) === pathname : false;
  const sub = depth > 0;
  const label = (
    <>
      {sub ? null : folderIcon(folder)}
      <span className="ds-link__label">{folder.name}</span>
      {sub ? null : <span className="ds-link__count">{countPages(folder)}</span>}
    </>
  );

  return (
    <div className={sub ? undefined : 'ds-group'}>
      <div className={`ds-head${sub ? ' ds-head--sub' : ''}`} data-active={indexActive}>
        {folder.index ? (
          <Link
            to={folder.index.url}
            prefetch="intent"
            className="ds-head__label"
            style={indent(depth)}
            aria-current={indexActive ? 'page' : undefined}
            onClick={() => setOpen(true)}
          >
            {label}
          </Link>
        ) : (
          <button type="button" className="ds-head__label" style={indent(depth)} onClick={() => setOpen((v) => !v)}>
            {label}
          </button>
        )}
        <button
          type="button"
          className="ds-head__toggle"
          aria-expanded={open}
          aria-label={String(folder.name)}
          onClick={() => setOpen((v) => !v)}
        >
          <ChevronDown size={sub ? 12 : 14} />
        </button>
      </div>
      <div className="ds-subnav" data-open={open}>
        <div className="ds-subnav__inner">
          {folder.children.map((child, i) => (
            <TreeNode key={child.$id ?? i} node={child} pathname={pathname} depth={depth + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TreeNode({ node, pathname, depth }: { node: PageTree.Node; pathname: string; depth: number }) {
  if (node.type === 'separator') return <div className="ds-label">{node.name}</div>;
  if (node.type === 'folder') return <FolderGroup folder={node} pathname={pathname} depth={depth} />;
  return <NavLink item={node} pathname={pathname} depth={depth} />;
}

/* ───────────── Controls ───────────── */

export function SiteThemeSwitch() {
  const t = useT().shell;
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const current = mounted ? (theme ?? 'system') : null;
  const options = [
    { value: 'light', label: t.light, Icon: Sun },
    { value: 'dark', label: t.dark, Icon: Moon },
    { value: 'system', label: t.system, Icon: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label={t.siteTheme} className="ds-theme">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={current === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
        >
          <Icon size={13} />
        </button>
      ))}
    </div>
  );
}

export function LanguageMenu() {
  const t = useT().shell;
  const { locale, locales, onChange } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  const currentName = locales?.find((l) => l.locale === locale)?.name ?? locale;
  return (
    <div ref={ref} className="ds-menu">
      <button
        type="button"
        className="ds-btn ds-btn--secondary"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.language}
        onClick={() => setOpen((v) => !v)}
      >
        <Languages size={14} />
        <span className="ds-hide-sm">{currentName}</span>
      </button>
      {open ? (
        <div role="menu" className="ds-menu__pop">
          {locales?.map((l) => (
            <button
              key={l.locale}
              type="button"
              role="menuitemradio"
              aria-checked={l.locale === locale}
              className="ds-menu__item"
              onClick={() => {
                setOpen(false);
                if (l.locale !== locale) onChange?.(l.locale);
              }}
            >
              <span>{l.name}</span>
              {l.locale === locale ? <Check size={14} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ───────────── Shell ───────────── */

export function DocsShell({
  tree,
  locale,
  children,
}: {
  tree: PageTree.Root;
  locale: Locale;
  children: ReactNode;
}) {
  const t = useT();
  const location = useLocation();
  const pathname = trimSlash(location.pathname);
  const search = useSearchContext();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const topPages = tree.children.filter((n): n is PageTree.Item => n.type === 'page');
  const sections = tree.children.filter((n) => n.type !== 'page');
  const playgroundUrl = localizePath('/playground', locale);
  const homeUrl = localizePath('/', locale);
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

  return (
    <div className="ds-root">
      <div className="ds-shell" data-collapsed={collapsed}>
        <aside className="ds-sidebar" data-open={mobileOpen}>
          <div className="ds-sidebar__head">
            <Link to={homeUrl} className="ds-brand">
              <span className="ds-brand__mark" aria-hidden>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                  <path d="M0 1h2.4L5 7.2 7.6 1H10L6.2 9H3.8z" />
                </svg>
              </span>
              {t.appName}
            </Link>
            <button
              type="button"
              className="ds-icon-btn ds-only-desktop"
              aria-label={t.shell.collapse}
              title={t.shell.collapse}
              onClick={() => setCollapsed(true)}
            >
              <PanelLeft size={15} />
            </button>
          </div>

          <div className="ds-sidebar__search">
            <button type="button" className="ds-search" onClick={() => search.setOpenSearch(true)}>
              <Search size={14} />
              <span className="ds-search__label">{t.shell.search}</span>
              <span className="ds-kbd" aria-hidden>
                <kbd>⌘</kbd>
                <kbd>K</kbd>
              </span>
            </button>
          </div>

          <div className="ds-sidebar__scroll">
            <nav className="ds-nav">
              {topPages.map((item) => (
                <NavLink key={item.url} item={item} pathname={pathname} icon={pageIcon(item.url)} />
              ))}
              <Link to={playgroundUrl} prefetch="intent" className="ds-link">
                <SquareTerminal size={15} />
                <span className="ds-link__label">{t.shell.playground}</span>
              </Link>
              <a href={githubUrl} target="_blank" rel="noreferrer" className="ds-link">
                <GitHubMark />
                <span className="ds-link__label">GitHub</span>
              </a>
            </nav>
            <div className="ds-sections">
              {sections.map((node, i) => (
                <TreeNode key={node.$id ?? i} node={node} pathname={pathname} depth={0} />
              ))}
            </div>
          </div>
        </aside>
        {mobileOpen ? <div className="ds-scrim" onClick={() => setMobileOpen(false)} /> : null}

        <div className="ds-main">
          <main className="ds-panel">
            <header className="ds-topbar">
              <button
                type="button"
                className="ds-icon-btn ds-only-mobile"
                aria-label={t.shell.menu}
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={16} />
              </button>
              <button
                type="button"
                className="ds-icon-btn ds-only-collapsed"
                aria-label={t.shell.expand}
                title={t.shell.expand}
                onClick={() => setCollapsed(false)}
              >
                <PanelLeft size={15} />
              </button>
              <span className="ds-topbar__name">{t.appName}</span>
              <div className="ds-topbar__links">
                <button
                  type="button"
                  className="ds-btn ds-btn--ghost ds-btn--icon ds-only-mobile"
                  aria-label={t.shell.search}
                  onClick={() => search.setOpenSearch(true)}
                >
                  <Search size={15} />
                </button>
                <SiteThemeSwitch />
                <LanguageMenu />
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ds-btn ds-btn--secondary ds-btn--icon"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <GitHubMark />
                </a>
              </div>
            </header>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
