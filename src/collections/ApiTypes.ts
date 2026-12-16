import type { CollectionConfig } from 'payload';

export const ApiTypes: CollectionConfig = {
  slug: 'api-types',
  labels: {
    singular: 'Typ',
    plural: 'Typer',
  },
  admin: {
    group: 'API-referens',
    useAsTitle: 'name',
    defaultColumns: ['name', 'description'],
  },
  defaultSort: 'name',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      label: 'Namn',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description:
          'Skriv namnet som typ på en parameter för att använda typen, t.ex. "http", eller "http[]" för en lista.',
      },
    },
    { name: 'description', label: 'Beskrivning', type: 'text' },
    {
      name: 'link',
      label: 'Länk',
      type: 'text',
      admin: {
        placeholder: '/guides/jsonpath-och-operatorer',
        description:
          'Valfritt. Typnamnet länkar hit i stället för att öppna en ruta med fälten, t.ex. till en guide som förklarar typen.',
      },
    },
    {
      name: 'fields',
      label: 'Fält',
      type: 'array',
      labels: { singular: 'Fält', plural: 'Fält' },
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', label: 'Namn', type: 'text', required: true },
            { name: 'type', label: 'Typ', type: 'text', admin: { placeholder: 'string' } },
            { name: 'required', label: 'Obligatorisk', type: 'checkbox' },
          ],
        },
        { name: 'description', label: 'Beskrivning', type: 'text' },
      ],
    },
  ],
};
