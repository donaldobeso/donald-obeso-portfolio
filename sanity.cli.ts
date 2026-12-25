import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID || '415z4r4v',
    dataset: process.env.PUBLIC_SANITY_DATASET || 'production',
  },
});
