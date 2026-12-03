import type { MetadataRoute } from 'next';
import { getPayload } from 'payload';

import { SITE_URL } from '@/lib/seo';
import config from '@/payload.config';

// Built from the CMS on every request (the build has no database), so new guides show up right away
export const dynamic = 'force-dynamic';

/** /sitemap.xml: every page on the site, for search engines (linked from /robots.txt) */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const [guides, categories] = await Promise.all([
    payload.find({
      collection: 'guides',
      limit: 0,
      depth: 0,
      select: { slug: true, updatedAt: true },
    }),
    payload.find({
      collection: 'api-categories',
      limit: 0,
      depth: 0,
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/api-reference`, priority: 0.8 },
    { url: `${SITE_URL}/guides`, priority: 0.8 },
    { url: `${SITE_URL}/common-questions`, priority: 0.8 },
    ...guides.docs.map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: guide.updatedAt,
    })),
    ...categories.docs.map((category) => ({
      url: `${SITE_URL}/api-reference/${category.slug}`,
      lastModified: category.updatedAt,
    })),
  ];
}
