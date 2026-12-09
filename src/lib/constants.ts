import type { IconStyle } from '../types/fontAwesome';
import type { PageSeo } from '../types/seo';

export const SITE_NAME = 'SaleSys Docs';

export const SITE_URL = 'https://docs.salesys.io';

export const SITE_DESCRIPTION = 'Guider och svar på vanliga frågor om SaleSys';

export const SHARE_IMAGE = '/share-image.png';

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

export const GUIDES_PAGE_DEFAULT_LEAD = 'Guider och fördjupningar om SaleSys';

export const API_ORIGIN = 'https://app.salesys.se';

/** Also the order endpoints are listed in within a section */
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export const PARAMETER_LOCATION = {
  path: 'sökväg',
  query: 'query',
  header: 'header',
  body: 'body',
} as const;

export const ALLOWED_EMAIL_DOMAIN = '@salesys.se';

export const THEME_STORAGE_KEY = 'theme';

export const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const SEARCH_DEBOUNCE_MS = 200;

/** Most results per collection; the field shows at most SEARCH_MAX_RESULTS in total */
export const SEARCH_PER_COLLECTION = 5;

export const SEARCH_MAX_RESULTS = 8;

export const FALLBACK_ICON = 'circle-question';

// How the style can be written, e.g. "fa-solid fa-house" or the older "fas fa-house"
export const ICON_STYLE_WORDS: Record<string, IconStyle> = {
  'fa-solid': 'solid',
  fas: 'solid',
  solid: 'solid',
  'fa-regular': 'regular',
  far: 'regular',
  regular: 'regular',
  'fa-brands': 'brands',
  fab: 'brands',
  brands: 'brands',
};

// Lexical stores text formatting as bit flags
export const TEXT_FORMAT = {
  bold: 1,
  italic: 2,
  strikethrough: 4,
  code: 16,
} as const;

export const CODE_EDITOR_EVENTS = ['copy', 'cut', 'paste', 'keydown'] as const;
