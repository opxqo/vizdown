import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import CodeMirror from '@uiw/react-codemirror';
import { openuiLang } from '@/lib/editor/openui-lang';

const theme = EditorView.theme({
  '&': { fontSize: '12.5px', backgroundColor: 'transparent' },
  '.cm-scroller': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    lineHeight: '1.65',
  },
  '.cm-content': { padding: '12px 0' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    borderRight: '1px solid var(--color-fd-border)',
  },
  '&.cm-focused': { outline: 'none' },
});

const extensions = [openuiLang, theme, EditorView.lineWrapping, EditorState.readOnly.of(true)];

/** Read-only OpenUI Lang viewer with the same highlighting as the playground editor. */
export default function CodeView({ code, dark, maxHeight = '420px' }: { code: string; dark: boolean; maxHeight?: string }) {
  return (
    <CodeMirror
      value={code}
      editable={false}
      extensions={extensions}
      theme={dark ? 'dark' : 'light'}
      maxHeight={maxHeight}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: false,
        highlightActiveLineGutter: false,
      }}
    />
  );
}
