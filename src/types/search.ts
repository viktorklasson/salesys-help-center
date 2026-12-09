export type SearchEntry = {
  /** Shown next to the title, e.g. "Guide" */
  type: string;
  /** Picks the label's color: "guide", "question", "api", or the endpoint's method in lowercase */
  kind: string;
  title: string;
  description?: string;
  href: string;
};
