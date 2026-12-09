import { defineI18n } from 'fumadocs-core/i18n';
import { defineI18nUI } from 'fumadocs-ui/i18n';

export type Locale = 'zh' | 'en';

/** Chinese is the default locale (no URL prefix); English lives under `/en`. */
export const i18n = defineI18n<Locale>({
  defaultLanguage: 'zh',
  languages: ['zh', 'en'],
  hideLocale: 'default-locale',
  parser: 'dot',
});

export function localeFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'zh';
}

/** Turn a locale-less path such as `/docs/x` into the URL for `locale`. */
export function localizePath(path: string, locale: Locale): string {
  if (locale === 'zh') return path;
  return path === '/' ? '/en' : `/en${path}`;
}

/** Fumadocs built-in UI strings (search, TOC, sidebar, theme switch …) in Chinese. */
const zhUI: Record<string, string> = {
  'Choose a language(language switcher)': '选择语言',
  'Language(language switcher)': '语言',
  'Search(search trigger)': '搜索',
  'Open Search(search trigger)(aria-label)': '打开搜索',
  'Search(search dialog)': '搜索',
  'Close Search(search dialog)(aria-label)': '关闭搜索',
  'No results found(search dialog)': '没有找到结果',
  'Search failed(search dialog)': '搜索失败',
  'Search failed, showing results for {query}(search dialog)': '搜索失败，显示 {query} 的结果',
  'On this page(table of contents)': '本页目录',
  'No Headings(table of contents)': '没有标题',
  'Table of Contents(inline table of contents)': '目录',
  'Next Page(pagination)': '下一页',
  'Previous Page(pagination)': '上一页',
  'Copy Markdown(page actions)': '复制 Markdown',
  'Copied Markdown(page actions)': '已复制 Markdown',
  'Open(page actions)': '打开方式',
  'View as Markdown(page actions)': '以 Markdown 查看',
  'Open in GitHub(page actions)': '在 GitHub 中打开',
  'Open in ChatGPT(page actions)': '在 ChatGPT 中打开',
  'Open in Claude(page actions)': '在 Claude 中打开',
  'Open in Cursor(page actions)': '在 Cursor 中打开',
  'Open in Scira AI(page actions)': '在 Scira AI 中打开',
  'Read {url}, I want to ask questions about it.(page actions)': '请阅读 {url}，我想就它提问。',
  'Edit on GitHub(edit page)': '在 GitHub 上编辑',
  'Last updated on(page footer)': '最后更新于',
  'Collapse Sidebar(sidebar)(aria-label)': '收起侧边栏',
  'Open Sidebar(sidebar)(aria-label)': '打开侧边栏',
  'Close Sidebar(sidebar)(aria-label)': '关闭侧边栏',
  'Open Sidebar(aria-label)': '打开侧边栏',
  'Close Sidebar(aria-label)': '关闭侧边栏',
  'Hide Sidebar(sidebar)': '隐藏侧边栏',
  'Show Sidebar(sidebar)': '显示侧边栏',
  'Toggle Theme(theme switcher)(aria-label)': '切换主题',
  'Light(theme switcher)(aria-label)': '浅色',
  'Dark(theme switcher)(aria-label)': '深色',
  'System(theme switcher)(aria-label)': '跟随系统',
  'Theme(site menu)': '主题',
  'Toggle Menu(home layout header)(aria-label)': '展开菜单',
  'Skip to Content(skip link)': '跳到正文',
  'Copy Text(code block)(aria-label)': '复制代码',
  'Copied Text(code block)(aria-label)': '已复制',
  'Copy Anchor Link(heading anchor)(aria-label)': '复制标题链接',
  'Copied Anchor Link(heading anchor)(aria-label)': '已复制标题链接',
  'Page Not Found(404 not found page)': '页面不存在',
  'Back to Home(404 not found page)': '返回首页',
  'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.(404 not found page)':
    '你要找的页面可能已被删除、改名，或暂时无法访问。',
  'Options(aria-label)': '选项',
};

export const i18nUI = defineI18nUI(i18n, {
  zh: { displayName: '简体中文', ...zhUI },
  en: { displayName: 'English' },
});
