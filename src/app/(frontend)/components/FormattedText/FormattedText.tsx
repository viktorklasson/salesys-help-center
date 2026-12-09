import { RichText } from '@payloadcms/richtext-lexical/react';
import React from 'react';

import type { FormattedTextProps } from '@/types/components';
import { TextConverters } from './TextConverters';
import './FormattedText.css';

export function FormattedText({ className, data }: FormattedTextProps) {
  if (!data?.root?.children?.length) {
    return null;
  }

  return (
    <RichText
      className={['formatted-text', className].filter(Boolean).join(' ')}
      // RichText calls this every time it renders, so each text block gets its own heading ids
      converters={({ defaultConverters }) =>
        new TextConverters().toJSXConverters(defaultConverters)
      }
      data={data}
    />
  );
}
