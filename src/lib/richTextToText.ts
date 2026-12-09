import type { RichText, RichTextNode, RichTextUpload } from '@/types/richText';
import { TEXT_FORMAT } from './constants';
import { internalLinkHref } from './internalLinks';

/**
 * Walks the rich text the same way the site shows it; subclasses decide how each part is written.
 * Needs the field queried with depth ≥ 1, so internal links and uploads come with their address.
 */
abstract class RichTextConverter {
  convert(data: RichText) {
    return (data?.root?.children ?? [])
      .map((node) => this.block(node))
      .filter((text) => text.trim())
      .join('\n\n');
  }

  protected abstract text(text: string, format: number): string;
  protected abstract lineBreak(): string;
  protected abstract link(text: string, href: string): string;
  protected abstract heading(text: string, level: number): string;
  protected abstract quote(text: string): string;
  protected abstract horizontalRule(): string;
  protected abstract upload(file: RichTextUpload): string;
  protected abstract code(code: string, language: string): string;

  private block(node: RichTextNode): string {
    switch (node.type) {
      case 'heading': {
        // h1 counts as h2, since the page title is the h1
        const level = Math.max(2, Number(node.tag?.slice(1)) || 2);
        return this.heading(this.inline(node.children), level);
      }
      case 'list':
        return this.list(node, '');
      case 'quote':
        return this.quote(this.inline(node.children));
      case 'horizontalrule':
        return this.horizontalRule();
      case 'upload': {
        const file = node.value as RichTextUpload | null;
        if (!file || typeof file !== 'object' || !file.url) {
          return '';
        }
        return this.upload(file);
      }
      case 'block': {
        if (node.fields?.blockType !== 'Code') {
          return '';
        }
        // Text pasted on Windows uses \r\n
        const code = String(node.fields.code ?? '').replace(/\r\n?/g, '\n');
        return this.code(code, String(node.fields.language ?? ''));
      }
      default:
        return this.inline(node.children);
    }
  }

  private inline(nodes: RichTextNode[] = []) {
    return this.inlineNodes(nodes).trim();
  }

  private inlineNodes(nodes: RichTextNode[] = []): string {
    return nodes.map((node) => this.inlineNode(node)).join('');
  }

  private inlineNode(node: RichTextNode): string {
    switch (node.type) {
      case 'text':
        return this.text(node.text ?? '', Number(node.format) || 0);
      case 'linebreak':
        return this.lineBreak();
      case 'tab':
        return '\t';
      case 'link':
      case 'autolink': {
        const href =
          node.fields?.linkType === 'internal'
            ? internalLinkHref(node.fields)
            : String(node.fields?.url ?? '');
        return this.link(this.inlineNodes(node.children), href);
      }
      default:
        return this.inlineNodes(node.children);
    }
  }

  private list(node: RichTextNode, indent: string): string {
    return (node.children ?? [])
      .map((item, index) => this.listItem(node, item, index, indent))
      .filter(Boolean)
      .join('\n');
  }

  private listItem(list: RichTextNode, item: RichTextNode, index: number, indent: string): string {
    const marker = listMarker(list, item, index);
    const childIndent = indent + ' '.repeat(marker.length + 1);
    const children = item.children ?? [];

    // A nested list is a list item of its own, holding only the list
    const text = this.inline(children.filter((child) => child.type !== 'list')).replace(
      /\n/g,
      `\n${childIndent}`,
    );
    const nested = children
      .filter((child) => child.type === 'list')
      .map((child) => this.list(child, childIndent));

    return [text && `${indent}${marker} ${text}`, ...nested].filter(Boolean).join('\n');
  }
}

class MarkdownConverter extends RichTextConverter {
  protected text(text: string, format: number) {
    if (format & TEXT_FORMAT.code) {
      return text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``;
    }

    // Markers must touch the text, so "**bold **" becomes "**bold** "
    const [, before, core, after] = escapeMarkdown(text).match(/^(\s*)([\s\S]*?)(\s*)$/)!;
    if (!core) {
      return before + after;
    }
    let wrapped = core;
    if (format & TEXT_FORMAT.strikethrough) {
      wrapped = `~~${wrapped}~~`;
    }
    if (format & TEXT_FORMAT.italic) {
      wrapped = `*${wrapped}*`;
    }
    if (format & TEXT_FORMAT.bold) {
      wrapped = `**${wrapped}**`;
    }
    return before + wrapped + after;
  }

  protected lineBreak() {
    return '  \n';
  }

  protected link(text: string, href: string) {
    return href && href !== '#' ? `[${text}](${href})` : text;
  }

  protected heading(text: string, level: number) {
    return `${'#'.repeat(level)} ${text}`;
  }

  protected quote(text: string) {
    return text.replace(/^/gm, '> ');
  }

  protected horizontalRule() {
    return '---';
  }

  protected upload(file: RichTextUpload) {
    const label = escapeMarkdown(file.alt || file.filename || '');
    const link = `[${label}](${file.url})`;
    return file.mimeType?.startsWith('image/') ? `!${link}` : link;
  }

  protected code(code: string, language: string) {
    const fence = code.includes('```') ? '````' : '```';
    return `${fence}${language}\n${code}\n${fence}`;
  }
}

/** Only the words: no formatting, link addresses or uploaded files */
class PlainTextConverter extends RichTextConverter {
  protected text(text: string) {
    return text;
  }

  protected lineBreak() {
    return '\n';
  }

  protected link(text: string) {
    return text;
  }

  protected heading(text: string) {
    return text;
  }

  protected quote(text: string) {
    return text;
  }

  protected horizontalRule() {
    return '';
  }

  protected upload() {
    return '';
  }

  protected code(code: string) {
    return code;
  }
}

function listMarker(list: RichTextNode, item: RichTextNode, index: number) {
  switch (list.listType) {
    case 'number':
      return `${Number(item.value) || index + 1}.`;
    case 'check':
      return `- [${item.checked ? 'x' : ' '}]`;
    default:
      return '-';
  }
}

function escapeMarkdown(text: string) {
  return text.replace(/[\\`*_[\]<>]/g, '\\$&');
}

const markdown = new MarkdownConverter();
const plainText = new PlainTextConverter();

export function richTextToMarkdown(data: RichText) {
  return markdown.convert(data);
}

export function richTextToPlainText(data: RichText) {
  return plainText.convert(data);
}
