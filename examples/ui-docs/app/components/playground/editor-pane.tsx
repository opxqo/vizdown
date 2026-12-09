// Adapted from thesysdev/openui (docs/app/debug/components/EditorPane.tsx)
// MIT License — Copyright (c) Thesys Inc.

import { EditorView } from '@codemirror/view';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useMemo, useState } from 'react';
import { componentHoverTooltip, type ComponentDefs } from '@/lib/editor/hover';
import { openuiLang } from '@/lib/editor/openui-lang';
import { useT } from '@/lib/messages';

const editorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '13.5px',
    backgroundColor: 'transparent',
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  '.cm-content': {
    padding: '12px 0',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    lineHeight: '1.6',
  },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    borderRight: '1px solid var(--color-fd-border)',
    paddingRight: '4px',
  },
  '&.cm-focused': {
    outline: 'none',
  },
});

export function EditorPane({
  code,
  onChange,
  readOnly,
  dark,
  componentDefs,
}: {
  code: string;
  onChange: (code: string) => void;
  readOnly: boolean;
  dark: boolean;
  componentDefs: ComponentDefs | null;
}) {
  const t = useT().playground;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const extensions = useMemo(
    () => [
      openuiLang,
      editorTheme,
      EditorView.lineWrapping,
      componentHoverTooltip(() => componentDefs),
    ],
    [componentDefs],
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-fd-background">
      {mounted ? (
        <CodeMirror
          value={code}
          onChange={onChange}
          extensions={extensions}
          theme={dark ? 'dark' : 'light'}
          readOnly={readOnly}
          height="100%"
          style={{ height: '100%' }}
          basicSetup={{
            lineNumbers: true,
            foldGutter: false,
            highlightActiveLine: true,
            highlightActiveLineGutter: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: false,
          }}
          placeholder={t.placeholder}
        />
      ) : (
        <div className="flex h-full flex-col gap-2.5 p-4" aria-busy="true" aria-label={t.loadingEditor}>
          {[72, 54, 88, 40, 66, 80, 48, 60].map((w, i) => (
            <div
              key={i}
              className="vz-skeleton h-3 rounded"
              style={{ width: `${w}%`, animationDelay: `${i * 60}ms` }}
            />
          ))}
        </div>
      )}

      {readOnly ? (
        <div className="pointer-events-none absolute right-3 top-2.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 backdrop-blur-xs dark:text-amber-300">
          {t.readOnly}
        </div>
      ) : null}
    </div>
  );
}
