import type { Metadata } from 'next';

import type { Media } from '@/payload-types';

/**
 * Page titles, descriptions and share images. The SEO fields (plugin-seo, set up in plugins/seo.ts)
 * let editors override them per page; when they're empty, pages use their own title and description.
 */

export const SITE_NAME = 'SaleSys Docs';

/** The live site, for full addresses, e.g. in share previews */
export const SITE_URL = 'https://docs.salesys.io';

/** "Guider | SaleSys Docs" */
export function pageTitle(name: string) {
  return `${name} | ${SITE_NAME}`;
}

/** "Samtal - API | SaleSys Docs" */
export function apiCategoryTitle(name: string) {
  return pageTitle(`${name} - API`);
}

/** The SEO fields as stored on a document (the "meta" group added by plugin-seo) */
type SeoFields =
  | {
      title?: string | null;
      description?: string | null;
      image?: string | Media | null;
    }
  | null
  | undefined;

/**
 * A page's metadata: the SEO fields where filled in, otherwise the page's own title and description.
 * The image (when the field is queried with depth ≥ 1) becomes the picture in share previews.
 */
export function seoMetadata(
  seo: SeoFields,
  fallback: { title: string; description?: string | null },
): Metadata {
  const title = seo?.title?.trim() || fallback.title;
  const description = seo?.description?.trim() || fallback.description || undefined;
  const image = typeof seo?.image === 'object' ? seo.image?.url : undefined;

  // Only set what's known, so the layout's description still applies when a page has none
  return {
    title,
    ...(description && { description }),
    openGraph: {
      title,
      siteName: SITE_NAME,
      ...(description && { description }),
      ...(image && { images: [image] }),
    },
  };
}
