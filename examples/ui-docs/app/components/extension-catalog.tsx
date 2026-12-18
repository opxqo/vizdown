import { Link } from 'react-router';
import {
  CATEGORIES,
  EXTENSION_CATALOG,
  STATUSES,
  catalogEntry,
  type ExtensionStatus,
} from '@/extensions/catalog';
import { localizePath } from '@/lib/i18n';
import { useLocale } from '@/lib/messages';
import { OpenUIPreview } from './openui-preview';

/** Docs-shell colors for the lifecycle labels (shell chrome, not model output). */
const STATUS_TONE: Record<ExtensionStatus, string> = {
  stable: 'border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300',
  beta: 'border-sky-600/30 bg-sky-600/10 text-sky-700 dark:text-sky-300',
  experimental: 'border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  deprecated: 'border-rose-600/30 bg-rose-600/10 text-rose-700 dark:text-rose-300',
};

/** Summaries may mark code with backticks. */
function Summary({ text }: { text: string }) {
  return (
    <>
      {text.split(/`([^`]+)`/).map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="rounded bg-fd-muted px-1 py-0.5 font-mono text-[0.85em]">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function StatusBadge({ status }: { status: ExtensionStatus }) {
  const locale = useLocale();
  const s = STATUSES[status];
  return (
    <span
      className={`inline-flex items-center shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_TONE[status]}`}
      title={locale === 'zh' ? s.descZh : s.descEn}
    >
      {locale === 'zh' ? s.zh : s.en}
    </span>
  );
}

/** The fixed header of a component page: what it is and how far along it is. */
export function ComponentHeader({ name }: { name: string }) {
  const locale = useLocale();
  const zh = locale === 'zh';
  const entry = catalogEntry(name);
  if (!entry) return null;
  const category = CATEGORIES.find((c) => c.id === entry.category);
  const replacement = entry.replacedBy ? catalogEntry(entry.replacedBy) : undefined;
  const rows: Array<[string, React.ReactNode]> = [
    [zh ? '状态' : 'Status', <StatusBadge key="s" status={entry.status} />],
    [zh ? '类型' : 'Kind', entry.kind === 'function' ? (zh ? '函数' : 'Function') : zh ? '组件' : 'Component'],
    [zh ? '分类' : 'Category', category ? (zh ? category.zh : category.en) : entry.category],
    [zh ? '渲染引擎' : 'Engine', entry.engine ? (zh ? entry.engine.zh : entry.engine.en) : zh ? '无（OpenUI 原语）' : 'None (OpenUI primitives)'],
    [zh ? '首次出现' : 'Since', entry.since],
  ];
  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <p className="mb-3 text-sm text-fd-muted-foreground"><Summary text={zh ? entry.summary.zh : entry.summary.en} /></p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-fd-muted-foreground">{k}</dt>
            <dd className="m-0">{v}</dd>
          </div>
        ))}
      </dl>
      {replacement ? (
        <p className="mt-3 mb-0 text-sm">
          {zh ? '新程序请改用 ' : 'New programs should use '}
          <Link to={localizePath(`/docs/${replacement.docs}`, locale)} className="font-medium underline">
            {replacement.name}
          </Link>
          {zh ? '。' : '.'}
        </p>
      ) : null}
    </div>
  );
}

/** The catalog's examples for one entry, smallest use first. */
export function ComponentExamples({ name, from = 0, count }: { name: string; from?: number; count?: number }) {
  const entry = catalogEntry(name);
  if (!entry) return null;
  const ids = entry.examples.slice(from, count === undefined ? undefined : from + count);
  return (
    <>
      {ids.map((id) => (
        <OpenUIPreview key={id} id={id} />
      ))}
    </>
  );
}

/** Overview table of every extension, grouped by category in sidebar order. */
export function ExtensionCatalog() {
  const locale = useLocale();
  const zh = locale === 'zh';
  return (
    <div className="not-prose my-6 flex flex-col gap-6">
      {CATEGORIES.map((category) => {
        const entries = EXTENSION_CATALOG.filter((e) => e.category === category.id);
        return (
          <section key={category.id}>
            <h3 className="mb-2 text-base font-semibold">{zh ? category.zh : category.en}</h3>
            <div className="overflow-x-auto rounded-xl border border-fd-border">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-fd-muted/50 text-left text-fd-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">{zh ? '名称' : 'Name'}</th>
                    <th className="px-3 py-2 font-medium">{zh ? '用途' : 'Purpose'}</th>
                    <th className="px-3 py-2 font-medium whitespace-nowrap">{zh ? '状态' : 'Status'}</th>
                    <th className="px-3 py-2 font-medium whitespace-nowrap">{zh ? '首次出现' : 'Since'}</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.name} className="border-t border-fd-border align-top">
                      <td className="px-3 py-2 whitespace-nowrap">
                        <Link to={localizePath(`/docs/${e.docs}`, locale)} className="font-mono font-medium underline-offset-2 hover:underline">
                          {e.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2"><Summary text={zh ? e.summary.zh : e.summary.en} /></td>
                      <td className="px-3 py-2">
                        <StatusBadge status={e.status} />
                      </td>
                      <td className="px-3 py-2 text-fd-muted-foreground">{e.since}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** What each lifecycle label promises. */
export function StatusLegend() {
  const locale = useLocale();
  const zh = locale === 'zh';
  return (
    <ul className="not-prose my-4 flex flex-col gap-2 text-sm">
      {(Object.keys(STATUSES) as ExtensionStatus[]).map((s) => (
        <li key={s} className="flex items-start gap-3">
          <span className="w-20 shrink-0">
            <StatusBadge status={s} />
          </span>
          <span>{zh ? STATUSES[s].descZh : STATUSES[s].descEn}</span>
        </li>
      ))}
    </ul>
  );
}
