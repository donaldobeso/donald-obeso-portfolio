import { defineField, defineType } from 'sanity';

export const stackGroupSchema = defineType({
  name: 'stackGroup',
  title: 'Skills & Tech Stack Group',
  type: 'document',
  fields: [
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      validation: (rule) => rule.required().integer().positive(),
    }),
    defineField({
      name: 'label',
      title: 'Group Label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'rationale',
      title: 'Short Rationale',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tools',
      title: 'Skills & Tools',
      type: 'array',
      of: [{ type: 'string' }],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
});
