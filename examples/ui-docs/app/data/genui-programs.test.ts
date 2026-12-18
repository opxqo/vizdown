import { createParser } from '@openuidev/lang-core';
import { describe, expect, it } from 'vitest';
import { library as intelligentUiLibrary } from '@openuidev/intelligent-ui-library';
import { ClearOnChange, CopyButton, DownloadButton } from '@vizdown/react/extensions';
import { GENUI_CODE_EN, GENUI_CODE_ZH, GENUI_META, GENUI_PROGRAMS } from './genui-programs';

// Same component set as docsLibrary minus the chart/diagram extensions, which
// pull in site-only path aliases.
const docsLibrary = intelligentUiLibrary.extend({ components: { add: [CopyButton, DownloadButton, ClearOnChange] } });
const parser = createParser(docsLibrary.toJSONSchema());
const known = new Set(Object.keys(docsLibrary.components));

describe('Generative UI programs (T008)', () => {
  it('cover the 40 components of the original, numbered 01–40', () => {
    expect(GENUI_META).toHaveLength(40);
    expect(GENUI_META.map((m) => m.index)).toEqual(
      Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, '0')),
    );
    expect(Object.keys(GENUI_PROGRAMS)).toHaveLength(45);
  });

  it('parse in both languages with zero errors', () => {
    for (const [lang, table] of [
      ['zh', GENUI_CODE_ZH],
      ['en', GENUI_CODE_EN],
    ] as const) {
      for (const [id, code] of Object.entries(table)) {
        const result = parser.parse(code);
        expect(result.meta.errors, `${lang}/${id}`).toEqual([]);
        expect(result.root, `${lang}/${id}`).toBeTruthy();
      }
    }
  });

  it('only use components registered in docsLibrary', () => {
    for (const code of [...Object.values(GENUI_CODE_ZH), ...Object.values(GENUI_CODE_EN)]) {
      for (const [, name] of code.matchAll(/(?<![@\w])([A-Z][A-Za-z]+)\(/g)) {
        if (name === 'Action') continue;
        expect(known.has(name), name).toBe(true);
      }
    }
  });

  it('keep the English build free of Chinese text', () => {
    for (const [id, code] of Object.entries(GENUI_CODE_EN)) {
      expect(/[一-鿿]/.test(code), id).toBe(false);
    }
  });

  it('validate the two action primitives', () => {
    const copy = docsLibrary.components.CopyButton.props.safeParse({ label: 'Copy', text: '{}' });
    const download = docsLibrary.components.DownloadButton.props.safeParse({
      label: 'Download',
      filename: 'a.json',
      content: '{}',
    });
    expect(copy.success).toBe(true);
    expect(download.success).toBe(true);
  });
});
