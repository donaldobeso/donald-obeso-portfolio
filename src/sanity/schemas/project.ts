import { defineArrayMember, defineField, defineType } from 'sanity';

export const projectSchema = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Short Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'One-Line Tagline (Table View)',
      type: 'string',
      description: 'Concise single-line description for the projects index.',
    }),
    defineField({
      name: 'category',
      title: 'Archive Category',
      type: 'string',
      options: {
        list: [
          { title: 'Live Deployment', value: 'live' },
          { title: 'Private System', value: 'private-system' },
          { title: 'Open Source', value: 'open-source' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'detailTier',
      title: 'Detail View Tier',
      type: 'string',
      options: {
        list: [
          { title: 'Guided Walkthrough', value: 'walkthrough' },
          { title: 'Compact Brief', value: 'compact' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceVisibility',
      title: 'Source Visibility',
      type: 'string',
      options: {
        list: [
          { title: 'Public Source', value: 'public' },
          {
            title: 'Public Showcase · Core Source Private',
            value: 'showcase-only',
          },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Featured Project',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'repoUrl', title: 'Repository URL', type: 'url' }),
    defineField({ name: 'liveUrl', title: 'Live Demo URL', type: 'url' }),
    defineField({
      name: 'language',
      title: 'Primary Language',
      type: 'string',
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last Updated (YYYY-MM-DD)',
      type: 'date',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'stackGroups',
      title: 'Stack Rationale Cards',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'rationale',
              type: 'text',
              rows: 2,
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'tools',
              type: 'array',
              of: [{ type: 'string' }],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'walkthroughSteps',
      title: 'Walkthrough Steps',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'index',
              type: 'number',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'label',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'title',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'caption', type: 'text', rows: 2 }),
            defineField({
              name: 'highlights',
              type: 'array',
              of: [{ type: 'string' }],
            }),
            defineField({
              name: 'images',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'url',
                      type: 'string',
                      validation: (r) => r.required(),
                    }),
                    defineField({
                      name: 'alt',
                      type: 'string',
                      validation: (r) => r.required(),
                    }),
                    defineField({
                      name: 'width',
                      type: 'number',
                      validation: (r) => r.required(),
                    }),
                    defineField({
                      name: 'height',
                      type: 'number',
                      validation: (r) => r.required(),
                    }),
                  ],
                }),
              ],
            }),
            defineField({
              name: 'snippet',
              type: 'object',
              fields: [
                defineField({ name: 'label', type: 'string' }),
                defineField({ name: 'command', type: 'string' }),
                defineField({
                  name: 'previewLines',
                  type: 'array',
                  of: [{ type: 'string' }],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'demoVideo',
      title: 'Demo Video (Optional)',
      type: 'object',
      fields: [
        defineField({ name: 'mp4Url', title: 'MP4 URL', type: 'string' }),
        defineField({ name: 'webmUrl', title: 'WebM URL', type: 'string' }),
        defineField({ name: 'posterUrl', title: 'Poster URL', type: 'string' }),
        defineField({
          name: 'caption',
          title: 'Caption',
          type: 'text',
          rows: 2,
        }),
      ],
    }),
    defineField({
      name: 'caseStudyBlocks',
      title: 'Case Study Content Blocks',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'type',
              type: 'string',
              options: { list: ['paragraph', 'heading', 'list', 'code'] },
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'level',
              type: 'number',
              options: { list: [2, 3] },
            }),
            defineField({ name: 'text', type: 'text', rows: 3 }),
            defineField({
              name: 'items',
              type: 'array',
              of: [{ type: 'string' }],
            }),
            defineField({ name: 'language', type: 'string' }),
            defineField({ name: 'code', type: 'text', rows: 6 }),
          ],
        }),
      ],
    }),
  ],
});
