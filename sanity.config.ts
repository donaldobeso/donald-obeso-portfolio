import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './src/sanity/schemas';

const projectId =
  import.meta.env?.PUBLIC_SANITY_PROJECT_ID ||
  (typeof process !== 'undefined'
    ? process.env.PUBLIC_SANITY_PROJECT_ID
    : undefined) ||
  'placeholder';

const dataset =
  import.meta.env?.PUBLIC_SANITY_DATASET ||
  (typeof process !== 'undefined'
    ? process.env.PUBLIC_SANITY_DATASET
    : undefined) ||
  'production';

export default defineConfig({
  name: 'donald-obeso-portfolio',
  title: 'Donald Obeso Portfolio',
  basePath: '/studio',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Site Profile')
              .id('siteProfile')
              .child(
                S.document()
                  .schemaType('siteProfile')
                  .documentId('siteProfile'),
              ),
            S.divider(),
            S.documentTypeListItem('stackGroup').title('Skills & Tech Stack'),
            S.documentTypeListItem('project').title('Projects'),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
  },
});
