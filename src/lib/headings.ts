import type { Heading, RichText, RichTextNode } from '@/types/richText';
import { slugify } from './slugify';

export const textOf = (node: RichTextNode): string =>
  node.text ?? (node.children ?? []).map(textOf).join('');

/**
 * Gives each heading in a text an id from its text, e.g. "Ditt första orderarbete" -> "ditt-forsta-orderarbete".
 * A second heading with the same text gets "-2", a third "-3". Create one per text block, and call it
 * for every heading in order, so the text (FormattedText) and its table of contents get the same ids.
 */
export function createHeadingIds() {
  const used = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text) || 'avsnitt';
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return count > 1 ? `${base}-${count}` : base;
  };
}

/** h1 counts as h2, the same as it's shown */
export function getHeadings(data: RichText): Heading[] {
  const idFor = createHeadingIds();
  const headings: Heading[] = [];
  const walk = (nodes: RichTextNode[] = []) => {
    for (const node of nodes) {
      if (node.type === 'heading') {
        const text = textOf(node);
        headings.push({
          id: idFor(text),
          text,
          level: Math.max(2, Number(node.tag?.slice(1)) || 2),
        });
      } else {
        walk(node.children);
      }
    }
  };
  walk(data?.root?.children);
  return headings;
}
