import { getPayload } from 'payload';

import type { ApiType, Endpoint } from '@/payload-types';
import config from '@/payload.config';
import type { ApiTypesByName } from '@/types/apiReference';
import { API_ORIGIN, HTTP_METHODS } from './constants';

/** "http[]" → "http" */
export function baseTypeName(type: string | null | undefined) {
  return (type ?? '').replace(/\[\]$/, '');
}

/** Every API type the parameters use, also types used inside those types, in order of first use */
export function typesUsedBy(params: { type?: string | null }[], typesByName: ApiTypesByName) {
  const used = new Map<string, ApiType>();
  const queue = [...params];
  while (queue.length) {
    const type = typesByName.get(baseTypeName(queue.shift()!.type));
    if (type && !used.has(type.name)) {
      used.set(type.name, type);
      queue.push(...(type.fields ?? []));
    }
  }
  return [...used.values()];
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
    // Escape single quotes for the shell, and indent the JSON under the command.
    // Bodies pasted on Windows use \r\n.
    const body = endpoint.requestBody
      .trim()
      .replace(/\r\n?/g, '\n')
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
