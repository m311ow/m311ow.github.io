import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

const insights = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/data/insights' }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date(),
		author: z.string(),
		imgCover: z.string().optional(),
		imgContentArr: z.array(z.string()).optional(),
		description: z.string().optional(),
	}),
});

const legal = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
	schema: z.object({
		title: z.string(),
		eyebrow: z.string(),
		description: z.string(),
		metaTitle: z.string(),
		metaDescription: z.string(),
	}),
});

export const collections = { insights, legal };
