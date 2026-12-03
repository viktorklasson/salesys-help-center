import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/seo';

/** /robots.txt: everything may be indexed except the admin panel, and where the sitemap is */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
