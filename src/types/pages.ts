import type { Guide } from '@/payload-types';

export type SlugPageProps = { params: Promise<{ slug: string }> };

export type GuideListItem = Pick<
  Guide,
  'id' | 'title' | 'slug' | 'description' | 'icon' | 'category'
>;
