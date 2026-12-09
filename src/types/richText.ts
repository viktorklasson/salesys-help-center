export type RichTextNode = {
  type?: string;
  children?: RichTextNode[];
  text?: string;
  format?: number | string;
  tag?: string;
  listType?: string;
  value?: unknown;
  checked?: boolean;
  fields?: Record<string, unknown>;
};

export type RichText = { root?: RichTextNode } | null | undefined;

export type RichTextUpload = { url?: string; alt?: string; filename?: string; mimeType?: string };

export type LinkFields = {
  doc?: { relationTo?: string; value?: unknown } | null;
  anchor?: unknown;
};

export type Heading = { id: string; text: string; level: number };
