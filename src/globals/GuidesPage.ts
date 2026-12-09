import type { GlobalConfig } from 'payload';

import { formattedText } from '../fields/formattedText';
import { GUIDES_PAGE_DEFAULT_LEAD } from '../lib/constants';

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
