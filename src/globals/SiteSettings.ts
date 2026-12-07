import type { GlobalConfig } from 'payload';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Inställningar',
  admin: {
    group: 'Webbplats',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'footerText',
      label: 'Text i sidfoten',
      type: 'text',
    },
  ],
};
