import type { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react';
import type React from 'react';

export type CmsIconProps = {
  name: string | null | undefined;
  size: number;
  className?: string;
};

export type FormattedTextProps = {
  data: React.ComponentProps<typeof LexicalRichText>['data'] | null | undefined;
  className?: string;
};
