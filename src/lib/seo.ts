import type { Metadata } from 'next';

/**
 * Page titles, descriptions and the share image, set here in code (not in the CMS). Guides and API
 * categories use their own title and description.
 */

export const SITE_NAME = 'SaleSys Docs';

/** The live site, for full addresses, e.g. in share previews */
export const SITE_URL = 'https://docs.salesys.io';

/** For pages without a description of their own */
export const SITE_DESCRIPTION = 'Guider och svar på vanliga frågor om SaleSys';

/** The picture in share previews (public/share-image.png) */
const SHARE_IMAGE = '/share-image.png';

/** "Guider | SaleSys Docs" */
export function pageTitle(name: string) {
  return `${name} | ${SITE_NAME}`;
}

/** "Samtal - API | SaleSys Docs" */
export function apiCategoryTitle(name: string) {
  return pageTitle(`${name} - API`);
}

type PageSeo = { title: string; description?: string | null };

/** The fixed pages */
export const PAGE_SEO = {
  home: {
    title: 'SaleSys Docs - Information om allt du behöver kring SaleSys',
    description:
      'Här samlar vi all information om hur våra API:er funkar, hur du kommer igång med det mesta i Systemet, och hur allt hänger ihop.',
  },
  apiReference: {
    title: 'API-referens | SaleSys Docs - Information om våra API:er',
    description:
      'Koppla ihop SaleSys med ditt egna system. Här hittar du allt du behöver för att hämta och skicka data via vårt REST-API',
  },
  guides: {
    title: 'Guider | SaleSys Docs - Djupgående information om allt',
    description:
      'Här finns mer djupgående information om det allra mesta, exempelvis hur du kommer igång med integrationer, hur du sätter upp en ringlista, m.m.',
  },
  commonQuestions: {
    title: 'Vanliga frågor | SaleSys Docs - Svar på dina frågor',
    description:
      'Undrar du något om SaleSys? Vi har svaren. Här listar vi de allra mest förekommande frågorna, och svaren på dessa.',
  },
} satisfies Record<string, PageSeo>;

/** A page's title, description and share preview */
export function pageMetadata({ title, description }: PageSeo): Metadata {
  const text = description?.trim() || SITE_DESCRIPTION;
  return {
    title,
    description: text,
    openGraph: {
      title,
      description: text,
      siteName: SITE_NAME,
      images: [SHARE_IMAGE],
    },
  };
}
