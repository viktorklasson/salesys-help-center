import {
  BoldFeature,
  FixedToolbarFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  ParagraphFeature,
  UnderlineFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical';
import type { RichTextField } from 'payload';

import type { FormattedTextOptions } from '@/types/fields';

import { codeBlockFeature } from './codeBlockFeature';
import { linkFeature } from './linkFeature';

/** For paragraphs on the site, not for titles, labels or links; use `richContent` for long-form content */
export const formattedText = ({ code = false, ...field }: FormattedTextOptions): RichTextField => ({
  ...field,
  type: 'richText',
  editor: lexicalEditor({
    features: [
      ParagraphFeature(),
      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      ...(code ? [InlineCodeFeature()] : []),
      linkFeature(),
      codeBlockFeature(),
      UploadFeature(),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),
});
