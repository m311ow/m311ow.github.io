import { file, glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'

// Helper: allow item OR intro (intro has no required fields)
const withIntro = <T extends z.ZodTypeAny>(item: T) =>
  z.union([
    item, // normal item
    z.object({}).strict() // intro.md (no fields required)
  ])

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
export const faqs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/faqs' }),
  schema: withIntro(
    z.object({
      title: z.string(),
      order: z.number().default(0),
      teaser: z.string().optional(),
      category: z.string().optional()
    })
  )
})

/** ---------------- Offer ------------------ */
export const offers = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/offers' }),
  schema: withIntro(
    z.object({
      title: z.string(),
      order: z.number().default(0)
    })
  )
})

/** ---------------- Benefits ------------------ */
export const benefits = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/benefits' }),
  schema: withIntro(
    z.object({
      order: z.number().default(0)
    })
  )
})

/** ---------------- Testimonials ------------------ */
export const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/testimonials' }),
  schema: withIntro(
    z.object({
      order: z.number().default(0),
      author: z.string(),
      role: z.string().optional(),
      company: z.string(),
      company_url: z.string().url().optional()
    })
  )
})

/** ---------------- Service Heroes ------------------ */
const serviceHeroes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/service-heroes' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      flavorText: z.string(),
      image: z.object({
        src: image(),
        alt: z.string().default('Title image for the service'),
        square: z.boolean().default(true)
      })
    })
})

/** ---------------- Page Heroes ------------------ */
const pageHeroes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/page-heroes' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      flavorText: z.string(),
      image: z.object({
        src: image(),
        alt: z.string().default('Title image for the service'),
        square: z.boolean().default(true)
      })
    })
})

/** ---------------- Services ------------------ */
const services = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/services' }),
  schema: ({ image }) =>
    z.object({
      titleFull: z.string(),
      titleShort: z.string(),
      order: z.number().default(0)
    })
})

export const collections = {
  projects,
  epds,
  faqs,
  offers,
  benefits,
  testimonials,
  serviceHeroes,
  pageHeroes,
  services
}

/* Helper used above */
function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}
