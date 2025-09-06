import { file, glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'

/** ---------------- Projects Categories ---------------- */
const Categories = z.enum(['breeam', 'leed', 'leed o+m', 'taxonomy-eu'])

/** ---------------- Projects ---------------- */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      certificate: z.string().optional(),
      floor_area: z.string().optional(),
      location_city: z.string().optional(),
      location_country: z.string().optional(),
      category: z.array(Categories).optional(),
      client: z.string().optional(),
      image_cover: image(),
      image_certificate_1: image().optional(),
      image_certificate_2: image().optional(),
      image_1: image().optional(),
      image_2: image().optional(),
      image_3: image().optional(),
      tags: z.array(z.string()).optional()
    })
})

/** ---------------- EPDs ----------------- */
const epds = defineCollection({
  loader: file('src/content/epds/epds.json', {
    parser: (text) => {
      const raw = JSON.parse(text) as any[]
      return raw.map((item) => ({
        ...item,
        id: slugify(item.product)
      }))
    }
  }),
  schema: () =>
    z.object({
      year_registered: z.string(),
      company: z.string(),
      country: z.string(),
      product: z.string(),
      product_type: z.string(),
      database: z.string(),
      link: z.union([z.string().url(), z.literal(''), z.undefined()])
    })
})

/** ---------------- FAQ -------------------- */
const faqs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faqs' }),
  schema: () =>
    z.object({
      title: z.string(),
      order: z.number().default(0),
      teaser: z.string().optional(),
      category: z.string().optional()
    })
})

/** ---------------- Offer ------------------ */
const offers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/offers' }),
  schema: () =>
    z.object({
      title: z.string(),
      order: z.number().default(0)
    })
})

/** ---------------- Benefits ------------------ */
const benefits = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/benefits' }),
  schema: () =>
    z.object({
      order: z.number().default(0)
    })
})

/** ---------------- Testimonials ------------------ */
const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/testimonials' }),
  schema: ({ image }) =>
    z.object({
      order: z.number().default(0),
      author: z.string(),
      role: z.string().optional(),
      company: z.string(),
      company_url: z.string().url().optional()
    })
})

export const collections = { projects, epds, faqs, offers, benefits, testimonials }

/* Helper used above */
function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}
