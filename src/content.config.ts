import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { issueSchema } from './lib/issue-model';

const issues = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/issues' }),
  schema: issueSchema,
});

export const collections = { issues };
