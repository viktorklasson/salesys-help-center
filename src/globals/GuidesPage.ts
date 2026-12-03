import type { GlobalConfig } from 'payload';

import { formattedText } from '../fields/formattedText';

/** The text under the heading on /guides while the ingress is empty */
export const GUIDES_PAGE_DEFAULT_LEAD = 'Guider och fördjupningar om SaleSys';

/** Settings for the guides list (/guides); its SEO fields come from plugins/seo.ts */
export const GuidesPage: GlobalConfig = {
  slug: 'guides-page',
  label: 'Sidinställningar',
  admin: {
    group: 'Guider',
  },
  access: {
    read: () => true,
  },
  fields: [
    formattedText({
      name: 'lead',
      label: 'Ingress',
      admin: { description: `Texten under rubriken. Tom: "${GUIDES_PAGE_DEFAULT_LEAD}".` },
    }),
  ],
};
