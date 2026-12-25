import { defineField, defineType } from 'sanity';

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
  ],
});
