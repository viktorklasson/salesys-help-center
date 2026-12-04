/** Lowercase, single spaces: how search text and queries are compared (e.g. the FAQ search) */
export function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}
/** One page or section the header search found */
export type SearchEntry = {
  /** Shown next to the title, e.g. "Guide" */
  type: string;
  /** Picks the label's color: "guide", "question", "api", or the endpoint's method in lowercase */
  kind: string;
  title: string;
  /** A line under the title */
  description?: string;
  href: string;
};
