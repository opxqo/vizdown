import { defineComponent } from '@openuidev/react-lang';
import { downloadButtonPropsSchema, getVizdownExtension } from '@vizdown/spec';
import type { ReactNode } from 'react';
import { Intercept, LibButton } from '../../shared/action-button.js';

export const DownloadButton = defineComponent({
  name: 'DownloadButton',
  props: downloadButtonPropsSchema,
  description: getVizdownExtension('DownloadButton')!.description,
  component: ({ props, renderNode }) => {
    const save = () => {
      const blob = new Blob([String(props.content ?? '')], {
        type: props.mime || 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = String(props.filename || 'download.txt');
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    return (
      <Intercept onClick={save}>
        <LibButton
          renderNode={renderNode as (node: unknown) => ReactNode}
          props={{
            label: props.label,
            variant: props.variant,
            size: props.size,
            icon: props.icon ?? 'download',
          }}
        />
      </Intercept>
    );
  },
});
