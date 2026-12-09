import { getPayload } from 'payload';

import type { Endpoint } from '@/payload-types';
import config from '@/payload.config';
import { API_ORIGIN, HTTP_METHODS } from './constants';

/**
 * Splits a line into its code and its // comment (null when there is none).
 * A // inside a string, e.g. "https://…", is part of the string, not a comment.
 *
 *   splitComment('"id": 1, // The user')  →  ['"id": 1, ', '// The user']
 */
export function splitComment(line: string): [code: string, comment: string | null] {
  let inString = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (inString) {
      if (char === '\\') {
        // An escaped character, e.g. \" doesn't end the string: skip it
        i++;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    const commentStarts = char === '/' && line[i + 1] === '/';
    if (commentStarts) {
      return [line.slice(0, i), line.slice(i)];
    }
  }

  return [line, null];
}

/** Text pasted on Windows uses \r\n, which would otherwise leave a stray \r on every line */
export function toLines(text: string) {
  return text.split(/\r\n?|\n/);
}

export function hasComments(text: string | null | undefined) {
  return !!text && toLines(text).some((line) => splitComment(line)[1] !== null);
}

/**
 * Removes // comments, and commas before a closing } or ] (allowed in JavaScript, not in JSON), so the
 * body is valid JSON again. Tidies the formatting when possible.
 */
export function stripComments(text: string) {
  const code = toLines(text)
    .map((line) => splitComment(line)[0].trimEnd())
    .filter((line) => line.trim())
    .join('\n')
    .replace(/,(\s*[}\]])/g, '$1');
  try {
    return JSON.stringify(JSON.parse(code), null, 2);
  } catch {
    return code;
  }
}

export function toCurl(endpoint: Endpoint) {
  const query = (endpoint.parameters ?? [])
    .filter((param) => param.in === 'query' && param.required)
    .map((param) => `${param.name}=<${param.name}>`)
    .join('&');
  const url = `${API_ORIGIN}${endpoint.path}${query ? `?${query}` : ''}`;

  const lines = [
    // GET is curl's default, so -X is only needed for other methods
    `curl ${endpoint.method === 'GET' ? '' : `-X ${endpoint.method} `}"${url}"`,
    `  -H "Authorization: Bearer <token>"`,
    `  -H "Content-Type: application/json"`,
  ];

  if (endpoint.method !== 'GET' && endpoint.requestBody?.trim()) {
    // Escape single quotes for the shell, and indent the JSON under the command
    // Comments are only for the docs; the command must send valid JSON
    const body = stripComments(endpoint.requestBody.trim())
      .replace(/'/g, `'\\''`)
      .replace(/\n/g, '\n  ');
    lines.push(`  -d '${body}'`);
  }

  return lines.join(' \\\n');
}

export async function getApiCategory(slug: string) {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'api-categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  });
  return docs[0];
}

export function groupEndpoints(endpoints: Endpoint[]) {
  const groups = new Map<string, Endpoint[]>();
  for (const endpoint of endpoints) {
    const name = endpoint.group || 'Övrigt';
    groups.set(name, [...(groups.get(name) ?? []), endpoint]);
  }
  // Within each section: GET, POST, PUT, PATCH, DELETE. The sort is stable,
  // so endpoints with the same method keep their order from the CMS.
  return [...groups].map(
    ([name, items]) =>
      [
        name,
        [...items].sort((a, b) => HTTP_METHODS.indexOf(a.method) - HTTP_METHODS.indexOf(b.method)),
      ] as const,
  );
}
