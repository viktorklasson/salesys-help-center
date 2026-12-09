import { BlocksFeature, CodeBlock } from '@payloadcms/richtext-lexical';

export const codeBlockFeature = () =>
  BlocksFeature({
    blocks: [
      CodeBlock({
        defaultLanguage: 'json',
        // Monaco language IDs, used for highlighting in the editor
        languages: {
          json: 'JSON',
          shell: 'Shell / cURL',
          javascript: 'JavaScript',
          typescript: 'TypeScript',
          php: 'PHP',
          html: 'HTML',
          css: 'CSS',
          sql: 'SQL',
          xml: 'XML',
          yaml: 'YAML',
          plaintext: 'Text',
        },
      }),
    ],
  });
