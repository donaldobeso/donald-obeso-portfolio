import { defineArrayMember, defineField, defineType } from 'sanity';

export const siteProfileSchema = defineType({
  name: 'siteProfile',
  title: 'Site Profile',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'availability',
      title: 'Availability Status',
      type: 'string',
      description:
        'Shown inside the Contact section at the bottom of the page.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'headline',
      title: 'Hero Headline',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'bio',
      title: 'Short Bio',
      type: 'text',
      rows: 4,
      description:
        'Shown directly below your name at the top of the home page.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'githubUrl',
      title: 'GitHub URL',
      type: 'url',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'email',
      title: 'Email (Optional)',
      type: 'string',
      description: 'Leave blank to hide email links cleanly.',
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'LinkedIn URL (Optional)',
      type: 'url',
      description: 'Leave blank to hide LinkedIn links cleanly.',
    }),
    defineField({
      name: 'avatar',
      title: 'Avatar Photo (Optional)',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'resumeFile',
      title: 'Resume PDF (Optional)',
      type: 'file',
      options: { accept: 'application/pdf' },
    }),
    defineField({
      name: 'aboutParagraphs',
      title: 'About Paragraphs',
      type: 'array',
      of: [defineArrayMember({ type: 'text', rows: 4 })],
    }),
    defineField({
      name: 'languagesSpoken',
      title: 'Languages Spoken',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'strengths',
      title: 'Working Strengths',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'timeline',
      title: 'Education & Experience Timeline',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'period',
              title: 'Period',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'title',
              title: 'Degree or Role Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'organization',
              title: 'School or Organization',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'kind',
              title: 'Entry Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Education', value: 'education' },
                  { title: 'Experience', value: 'experience' },
                ],
                layout: 'radio',
              },
              initialValue: 'experience',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'summary',
              title: 'Summary',
              type: 'text',
              rows: 3,
            }),
            defineField({
              name: 'highlights',
              title: 'Highlights / Coursework',
              type: 'array',
              of: [defineArrayMember({ type: 'string' })],
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'period',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'credentials',
      title: 'Certifications & Awards (Optional)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Credential Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'issuer',
              title: 'Issuer',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'year',
              title: 'Date Issued',
              type: 'string',
              description:
                'Month, day, and year (or just month/year if that is all the certificate lists).',
              placeholder: 'January 2, 2027',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Verification URL (Optional)',
              type: 'url',
            }),
            defineField({
              name: 'certificateFile',
              title: 'Certificate PDF (Optional)',
              type: 'file',
              options: { accept: 'application/pdf' },
              description:
                'Upload your certificate PDF if you want visitors to view or download it.',
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'testimonials',
      title: 'References & Testimonials (Optional)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'quote',
              title: 'Quote',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'author',
              title: 'Author Name',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'role',
              title: 'Role / Relationship',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
  ],
});
