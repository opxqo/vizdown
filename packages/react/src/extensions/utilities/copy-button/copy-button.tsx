import { defineComponent } from '@openuidev/react-lang';
import { copyButtonPropsSchema, getVizdownExtension } from '@vizdown/spec';
import type { ReactNode } from 'react';
import { useVizdownLocale } from '../../../locale.js';
import { Intercept, LibButton, useFlash } from '../../shared/action-button.js';

export const CopyButton = defineComponent({
  name: 'CopyButton',
  props: copyButtonPropsSchema,
  description: getVizdownExtension('CopyButton')!.description,
  component: ({ props, renderNode }) => {
    const isZh = useVizdownLocale() === 'zh';
    const [copied, flash] = useFlash();
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(String(props.text ?? ''));
        flash();
      } catch {
        /* clipboard blocked: leave the label unchanged */
      }
    };
    const label = copied ? (isZh ? '已复制' : 'Copied') : String(props.label ?? '');
    return (
      <Intercept onClick={copy}>
        <LibButton
          renderNode={renderNode as (node: unknown) => ReactNode}
          props={{
            label,
            variant: props.variant,
            size: props.size,
            icon: copied ? 'check' : (props.icon ?? 'copy'),
            block: props.block,
          }}
        />
      </Intercept>
    );
  },
});
