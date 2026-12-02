import type { CollectionConfig } from 'payload';

/** The categories on /guides: each is a section with its guides. A guide belongs to one, or none. */
export const GuideCategories: CollectionConfig = {
  slug: 'guide-categories',
  labels: {
    singular: 'Kategori',
    plural: 'Kategorier',
  },
  admin: {
    group: 'Guider',
    useAsTitle: 'name',
    defaultColumns: ['name', 'description', 'order'],
  },
  defaultSort: 'order',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'name', label: 'Namn', type: 'text', required: true },
    {
      name: 'description',
      label: 'Kort beskrivning',
      type: 'text',
      admin: { description: 'Valfri. En mening som visas under rubriken.' },
    },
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
