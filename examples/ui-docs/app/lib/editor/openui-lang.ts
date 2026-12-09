// Adapted from thesysdev/openui (docs/app/debug/lib/editor/openui-lang.ts)
// MIT License — Copyright (c) Thesys Inc.

import { StreamLanguage } from '@codemirror/language';

/**
 * CodeMirror 6 syntax highlighter for OpenUI Lang:
 * statements are `name = Component(args)`; "strings"; $stateVars; @functions;
 * Capitalized names are components.
 */
export const openuiLang = StreamLanguage.define({
  name: 'openui-lang',
  token(stream) {
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return 'string';
    if (stream.match(/^\$[A-Za-z_][\w]*/)) return 'variableName.special';
    if (stream.match(/^@[A-Za-z_][\w]*/)) return 'keyword';
    if (stream.match(/^-?\d+(?:\.\d+)?/)) return 'number';
    if (stream.match(/^(?:true|false|null)\b/)) return 'atom';
    if (stream.match(/^[A-Z][\w]*/)) return 'typeName';
    if (stream.match(/^[a-z_][\w]*/)) return 'variableName';
    if (stream.match(/^(?:==|!=|<=|>=|&&|\|\||[=+\-*/%<>?!])/)) return 'operator';
    if (stream.match(/^[[{}()\].,:]/)) return 'punctuation';
    stream.next();
    return null;
  },
});
