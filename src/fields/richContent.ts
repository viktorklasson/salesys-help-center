import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import type { RichTextField } from 'payload';

import type { RichContentOptions } from '@/types/fields';

import { codeBlockFeature } from './codeBlockFeature';
import { linkFeature } from './linkFeature';

/** For larger content blocks; use `formattedText` for short paragraphs */
export const richContent = (field: RichContentOptions): RichTextField => ({
  ...field,
  type: 'richText',
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      // Same link options as formattedText, so internal links get a proper address on the site
      ...defaultFeatures.filter((feature) => feature.key !== 'link'),
      linkFeature(),
      codeBlockFeature(),
      FixedToolbarFeature(),
    ],
  }),
});
