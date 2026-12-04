import type { Where } from 'payload';
import { stringify } from 'qs-esm';

import { normalize, type SearchEntry } from '@/lib/search';
import type { ApiCategory, Endpoint, Guide, Question } from '@/payload-types';

/** Most results per collection; the field shows at most MAX_RESULTS in total */
const PER_COLLECTION = 5;
const MAX_RESULTS = 8;

/** Every word has to be found in at least one of the fields (rich text can't be queried) */
function everyWordIn(words: string[], fields: string[]): Where {
  return {
    and: words.map((word) => ({
      or: fields.map((field) => ({ [field]: { like: word } })),
    })),
  };
}

/** Matching documents from Payload's REST API, filtered by the database */
async function find<T>(
  collection: string,
  where: Where,
  select: Record<string, true>,
  signal: AbortSignal,
): Promise<T[]> {
  const query = stringify(
    { where, select, depth: 0, limit: PER_COLLECTION },
    { addQueryPrefix: true },
  );
  const response = await fetch(`/api/${collection}${query}`, { signal });
  if (!response.ok) {
    throw new Error(`Search in ${collection}: ${response.status}`);
  }
  const { docs } = (await response.json()) as { docs: T[] };
  return docs;
}

/**
 * Guides, API categories, endpoints and FAQ questions matching every word typed,
 * those with all words in the title first
 */
export async function search(query: string, signal: AbortSignal): Promise<SearchEntry[]> {
  const words = normalize(query).split(' ').filter(Boolean);
  if (!words.length) {
    return [];
  }

  const [guides, categories, endpoints, questions] = await Promise.all([
    find<Guide>(
      'guides',
      everyWordIn(words, ['title', 'description']),
      { title: true, slug: true, description: true },
      signal,
    ),
    find<ApiCategory>(
      'api-categories',
      everyWordIn(words, ['name', 'description']),
      { name: true, slug: true, description: true },
      signal,
    ),
    find<Endpoint>(
      'endpoints',
      // Endpoints without a category have no page to link to
      { and: [everyWordIn(words, ['summary', 'path']), { url: { exists: true } }] },
      { method: true, path: true, summary: true, url: true },
      signal,
    ),
    find<Question>('questions', everyWordIn(words, ['question']), { question: true }, signal),
  ]);

  const entries: SearchEntry[] = [
    ...guides.map((guide) => ({
      type: 'Guide',
      kind: 'guide',
      title: guide.title,
      description: guide.description,
      href: `/guides/${guide.slug}`,
    })),
    ...categories.map((category) => ({
      type: 'API',
      kind: 'api',
      title: category.name,
      description: category.description,
      href: `/api-reference/${category.slug}`,
    })),
    ...endpoints.map((endpoint) => ({
      type: endpoint.method,
      kind: endpoint.method.toLowerCase(),
      title: endpoint.summary,
      description: endpoint.path,
      href: endpoint.url ?? '/api-reference',
    })),
    ...questions.map((question) => ({
      type: 'Fråga',
      kind: 'question',
      title: question.question,
      href: `/common-questions#q-${question.id}`,
    })),
  ];

  // Stable sort: otherwise in the order above
  return entries
    .sort((a, b) => Number(inTitle(b, words)) - Number(inTitle(a, words)))
    .slice(0, MAX_RESULTS);
}

/** Whether every word is in the result's title */
function inTitle(entry: SearchEntry, words: string[]) {
  const title = normalize(entry.title);
  return words.every((word) => title.includes(word));
}
