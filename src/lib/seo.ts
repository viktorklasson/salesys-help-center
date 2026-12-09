import type { Metadata } from 'next';

import type { PageSeo } from '@/types/seo';
import { SHARE_IMAGE, SITE_DESCRIPTION, SITE_NAME } from './constants';

export function pageTitle(name: string) {
  return `${name} | ${SITE_NAME}`;
}

export function apiCategoryTitle(name: string) {
  return pageTitle(`${name} - API`);
}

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
