import type { RichTextField } from 'payload';

export type RichContentOptions = Omit<RichTextField, 'type' | 'editor'>;

export type FormattedTextOptions = RichContentOptions & {
  /** Also allow `inline code`, e.g. for API texts */
  code?: boolean;
};
