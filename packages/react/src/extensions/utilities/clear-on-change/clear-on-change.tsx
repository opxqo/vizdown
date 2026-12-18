import { defineComponent, reactive, useStateField } from '@openuidev/react-lang';
import { getVizdownExtension } from '@vizdown/spec';
import { useEffect, useRef } from 'react';
import { z } from 'zod/v4';

/**
 * OpenUI's inputs have no change actions, so a flag such as "confirmed" cannot be
 * cleared when a field is edited. ClearOnChange renders nothing: whenever `watch`
 * changes it sets the bound `$flag` back to false, the way the original's
 * `onChange: v => { setX(v); setSaved(false) }` does.
 */
const ClearOnChangeSchema = z.object({
  watch: z.unknown(),
  flag: reactive(z.boolean()),
});

export const ClearOnChange = defineComponent({
  name: 'ClearOnChange',
  props: ClearOnChangeSchema,
  description: getVizdownExtension('ClearOnChange')!.description,
  component: function ClearOnChangeBinding({ props, statementId }) {
    const field = useStateField(`clearOnChange:${statementId}`, props.flag);
    const key = JSON.stringify(props.watch ?? null);
    const last = useRef(key);
    const setValue = field.setValue;
    const on = field.value === true;
    useEffect(() => {
      if (last.current === key) return;
      last.current = key;
      if (on) setValue(false);
    }, [key, on, setValue]);
    return null;
  },
});
