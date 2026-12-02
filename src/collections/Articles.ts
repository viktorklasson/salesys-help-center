import type { CollectionConfig } from 'payload';

import { richContent } from '../fields/richContent';
import { iconField } from '../fields/iconField';

/** Guides, listed on /guides. Called "articles" internally (database, API). */
export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: {
    singular: 'Guide',
    plural: 'Guider',
  },
  admin: {
    group: 'Guider',
    useAsTitle: 'title',
    defaultColumns: ['title', 'description', 'category', 'order'],
  },
  defaultSort: 'order',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', label: 'Rubrik', type: 'text', required: true },
        {
          name: 'slug',
          label: 'Adress',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'Visas i adressen: /guides/<adress>' },
        },
      ],
    },
    {
      name: 'description',
      label: 'Kort beskrivning',
      type: 'text',
      required: true,
      admin: { description: 'En mening som visas i listan och under rubriken.' },
    },
    richContent({
      name: 'content',
      label: 'Innehåll',
      required: true,
      admin: {
        description: 'Rubriker, listor, länkar, kodblock, bilder och filer.',
      },
    }),
    {
      name: 'tableOfContents',
      label: 'Visa innehållsförteckning',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Rubrikerna i texten, bredvid guiden. Visas när guiden har minst två rubriker.',
        position: 'sidebar',
      },
    },
    {
      name: 'category',
      label: 'Kategori',
      type: 'relationship',
      relationTo: 'guide-categories',
      admin: {
        description:
          'Avsnittet guiden visas i på /guides. Utan kategori hamnar den under Övriga guider.',
        position: 'sidebar',
      },
    },
    iconField('file-text'),
    {
      name: 'order',
      label: 'Ordning',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Lägre nummer visas först.',
        position: 'sidebar',
      },
    },
  ],
};
