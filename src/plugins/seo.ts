import { seoPlugin } from '@payloadcms/plugin-seo';
import type { GenerateDescription, GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types';

import { GUIDES_PAGE_DEFAULT_LEAD } from '../globals/GuidesPage';
import { SITE_NAME, SITE_URL, apiCategoryTitle, pageTitle } from '../lib/seo';
import { richTextToPlainText } from '../lib/richTextToText';

/**
 * SEO fields (title, description, share image) on every page with its own content: guides, API
 * categories, and the home, API reference and FAQ pages. The "generate" buttons fill in what the
 * site shows when the fields are empty (lib/seo), so editors can start from that and adjust.
 */

const generateTitle: GenerateTitle = ({ collectionConfig, globalConfig, doc }) => {
  switch (collectionConfig?.slug ?? globalConfig?.slug) {
    case 'guides':
      return pageTitle(doc.title);
    case 'api-categories':
      return apiCategoryTitle(doc.name);
    case 'api-reference-page':
      return pageTitle('API-referens');
    case 'guides-page':
      return pageTitle('Guider');
    case 'common-questions-page':
      return pageTitle('Vanliga frågor');
    default:
      return SITE_NAME;
  }
};

/** Guides and API categories have a short description; the pages have an intro text (lead) */
const generateDescription: GenerateDescription = ({ doc, globalConfig }) => {
  const lead = doc.lead ? richTextToPlainText(doc.lead) : '';
  if (!lead && globalConfig?.slug === 'guides-page') {
    return GUIDES_PAGE_DEFAULT_LEAD;
  }
  return doc.description ?? lead;
};

const generateURL: GenerateURL = ({ collectionConfig, globalConfig, doc }) => {
  switch (collectionConfig?.slug ?? globalConfig?.slug) {
    case 'guides':
      return `${SITE_URL}/guides/${doc.slug}`;
    case 'api-categories':
      return `${SITE_URL}/api-reference/${doc.slug}`;
    case 'api-reference-page':
      return `${SITE_URL}/api-reference`;
    case 'guides-page':
      return `${SITE_URL}/guides`;
    case 'common-questions-page':
      return `${SITE_URL}/common-questions`;
    default:
      return SITE_URL;
  }
};

export const seo = seoPlugin({
  collections: ['guides', 'api-categories'],
  globals: ['home-page', 'api-reference-page', 'guides-page', 'common-questions-page'],
  uploadsCollection: 'media',
  generateTitle,
  generateDescription,
  generateURL,
});
