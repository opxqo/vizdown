import { useI18n } from 'fumadocs-ui/contexts/i18n';
import type { Locale } from './i18n';

const zh = {
  appName: 'Vizdown 文档',
  nav: { docs: '组件文档', playground: '在线编辑器' },
  home: {
    metaTitle: 'Vizdown — 组件文档与实时演示',
    metaDescription: '基于 Fumadocs 搭建的 Vizdown 组件库展示与实时演示文档站，内置 @openuidev/intelligent-ui-library 组件并扩展语义化矢量图套件。',
    badge: 'Vizdown · 语义化组件与矢量图文档',
    title: 'Vizdown 组件文档',
    intro:
      '直接挂载未经修改的 @openuidev/intelligent-ui-library 与 @openuidev/react-lang 渲染器，按原项目分类完整展示布局、文本、输入、数据与媒体、互动、绘图六类内置组件，以及 Vizdown 统一语义化矢量图拓展套件的真实效果。',
    browseDocs: '浏览组件文档',
    openPlayground: '打开在线编辑器',
    viewComposition: '查看组合示例',
  },
  notFound: {
    title: '页面不存在',
    body: '你要找的页面可能已被删除、改名，或暂时无法访问。',
    back: '返回组件文档',
  },
  theme: { auto: '跟随站点', light: '浅色', dark: '深色', label: '预览主题' },
  preview: {
    openInEditor: '在编辑器中打开',
    openInEditorTitle: '在在线编辑器中打开并修改这个示例',
    source: 'OpenUI Lang 源码',
    copy: '复制',
    copied: '已复制',
    close: '关闭',
    action: '触发动作',
    unknown: '未知的示例 ID',
    stats: { components: '内置组件', functions: '内置函数', source: '来源库' },
  },
  playground: {
    metaTitle: '在线编辑器 — Vizdown 文档',
    metaDescription:
      '基于 CodeMirror 6、react-resizable-panels 与原版 @openuidev/intelligent-ui-library 的 OpenUI Lang 实时渲染编辑器。',
    back: '返回文档',
    preset: '选择示例',
    playbackGroup: '流式回放',
    play: '流式回放',
    playTitle: '模拟大模型逐块输出，观察渐进渲染',
    pause: '暂停',
    resume: '继续',
    step: '单步前进',
    resetPlayback: '结束回放',
    speed: '回放速度',
    viewport: '预览宽度',
    viewportFull: '全宽',
    copy: '复制代码',
    copied: '已复制',
    share: '分享链接',
    shared: '链接已复制',
    shareTitle: '把当前代码编进网址并复制链接',
    reset: '重置代码',
    resetTitle: '恢复为当前示例的默认代码',
    more: '更多',
    sourceLabel: 'OpenUI Lang 源码',
    hoverHint: '悬停组件名可查看参数',
    lines: (n: number) => `${n} 行`,
    readOnly: '回放中，暂时只读',
    placeholder:
      '输入或粘贴 OpenUI Lang 代码，例如：\n\nroot = Card([Title("你好，OpenUI"), Text("实时渲染")])',
    loadingEditor: '编辑器加载中…',
    outputTabs: '输出视图',
    tabs: { render: '实时预览', validation: '校验', tree: '组件树', json: 'JSON' },
    renderErrorTitle: '组件渲染出错',
    renderErrorHint: '检查语法，或到「校验」标签查看具体错误；改完代码会自动恢复。',
    retry: '重新渲染',
    runtimeErrors: (n: number) => `运行时错误（${n}）`,
    actionLog: (n: number) => `动作日志（${n}）`,
    formState: '交互状态（$state）',
    noResult: '// 暂无解析结果',
  },
  validation: {
    fatal: '解析器出错',
    empty: '输入 OpenUI Lang 代码后开始校验。',
    statements: (n: number) => `语句 ${n} 条`,
    incomplete: '未写完',
    complete: '完整',
    root: (name: string | null) => (name ? `根组件：${name}` : '根组件：无'),
    unresolved: '未定义',
    orphaned: '未使用',
    ok: '语法与 Schema 校验全部通过，没有错误',
  },
  tree: {
    empty: '暂无解析结果。',
    noRoot: 'root 为空，渲染器暂时没有输出（请定义 root = ...）。',
    state: '状态声明（$变量）',
  },
};

type Messages = typeof zh;

const en: Messages = {
  appName: 'Vizdown Docs',
  nav: { docs: 'Docs', playground: 'Playground' },
  home: {
    metaTitle: 'Vizdown — Component Docs & Live Demos',
    metaDescription:
      'A Fumadocs site that showcases Vizdown components with live demos — built on @openuidev/intelligent-ui-library with unified semantic SVG diagram extensions.',
    badge: 'Vizdown · Component & Semantic Diagram Docs',
    title: 'Vizdown Component Docs',
    intro:
      'Mounts the unmodified @openuidev/intelligent-ui-library and @openuidev/react-lang renderer, showcasing every built-in category — Layout, Text, Inputs, Media & Data, Play, Drawing — alongside the unified Vizdown Semantic SVG Diagram suite.',
    browseDocs: 'Browse the docs',
    openPlayground: 'Open the playground',
    viewComposition: 'See the composition',
  },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for might have been removed, renamed, or is temporarily unavailable.',
    back: 'Back to the docs',
  },
  theme: { auto: 'Site', light: 'Light', dark: 'Dark', label: 'Preview theme' },
  preview: {
    openInEditor: 'Open in editor',
    openInEditorTitle: 'Open and edit this example in the playground',
    source: 'OpenUI Lang source',
    copy: 'Copy',
    copied: 'Copied',
    close: 'Dismiss',
    action: 'Action',
    unknown: 'Unknown example id',
    stats: { components: 'Built-in components', functions: 'Built-in functions', source: 'Source library' },
  },
  playground: {
    metaTitle: 'Playground — Vizdown Docs',
    metaDescription:
      'A live OpenUI Lang editor built on CodeMirror 6, react-resizable-panels and the original @openuidev/intelligent-ui-library.',
    back: 'Back to docs',
    preset: 'Choose an example',
    playbackGroup: 'Stream playback',
    play: 'Stream',
    playTitle: 'Simulate a model streaming the code chunk by chunk',
    pause: 'Pause',
    resume: 'Resume',
    step: 'Step forward',
    resetPlayback: 'Stop playback',
    speed: 'Playback speed',
    viewport: 'Preview width',
    viewportFull: 'Full',
    copy: 'Copy code',
    copied: 'Copied',
    share: 'Share link',
    shared: 'Link copied',
    shareTitle: 'Encode the current code into the URL and copy the link',
    reset: 'Reset code',
    resetTitle: "Restore this example's default code",
    more: 'More',
    sourceLabel: 'OpenUI Lang source',
    hoverHint: 'Hover a component name to see its parameters',
    lines: (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`,
    readOnly: 'Read-only during playback',
    placeholder:
      'Type or paste OpenUI Lang, for example:\n\nroot = Card([Title("Hello OpenUI"), Text("Live rendering")])',
    loadingEditor: 'Loading editor…',
    outputTabs: 'Output views',
    tabs: { render: 'Preview', validation: 'Validation', tree: 'Tree', json: 'JSON' },
    renderErrorTitle: 'The component failed to render',
    renderErrorHint: 'Check the syntax or open the Validation tab; it recovers as soon as the code changes.',
    retry: 'Render again',
    runtimeErrors: (n: number) => `Runtime errors (${n})`,
    actionLog: (n: number) => `Action log (${n})`,
    formState: 'Interaction state ($state)',
    noResult: '// No parse result yet',
  },
  validation: {
    fatal: 'Parser error',
    empty: 'Type some OpenUI Lang to start validating.',
    statements: (n: number) => `${n} ${n === 1 ? 'statement' : 'statements'}`,
    incomplete: 'Incomplete',
    complete: 'Complete',
    root: (name: string | null) => `Root: ${name ?? 'none'}`,
    unresolved: 'unresolved',
    orphaned: 'orphaned',
    ok: 'Syntax and schema checks passed with no errors',
  },
  tree: {
    empty: 'No parse result yet.',
    noRoot: 'root is empty, so nothing renders yet (define root = ...).',
    state: 'State declarations ($vars)',
  },
};

export const messages: Record<Locale, Messages> = { zh, en };

export function useLocale(): Locale {
  const { locale } = useI18n();
  return locale === 'en' ? 'en' : 'zh';
}

export function useT(): Messages {
  return messages[useLocale()];
}
