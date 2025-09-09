// src/lib/content.ts
import { getCollection, render, type CollectionEntry } from 'astro:content'
import {
  baseName,
  byOrder,
  isIntroId,
  requireTestimonialData,
  requireTitle
} from '../lib/content-utils'

// Compiled MD component
type MdComponent = Awaited<ReturnType<typeof render>>['Content']

/** Split entries into optional intro + ordered items */
function splitIntro<T extends { id: string; data: { order?: number } }>(all: T[]) {
  const introEntry = all.find((e) => isIntroId(e.id)) ?? null
  const itemEntries = all.filter((e) => !isIntroId(e.id)).sort(byOrder)
  return { introEntry, itemEntries }
}

/* =========================
   Accordion (FAQs / Offers)
   ========================= */
type AccordionEntry = CollectionEntry<'faqs'> | CollectionEntry<'offers'>

export type AccordionItem = { title: string; content: MdComponent }
export type AccordionSection = { intro?: MdComponent; items: AccordionItem[] }

async function buildAccordionSection(all: AccordionEntry[]): Promise<AccordionSection> {
  const { introEntry, itemEntries } = splitIntro(all)

  const items: AccordionItem[] = await Promise.all(
    itemEntries.map(async (entry) => {
      const r = await render(entry)
      return { title: requireTitle(entry), content: r.Content }
    })
  )

  const intro = introEntry ? (await render(introEntry)).Content : undefined
  return { intro, items }
}

export async function loadFaqAccordion(service: string, locale: string): Promise<AccordionSection> {
  const all = await getCollection('faqs', (e: CollectionEntry<'faqs'>) =>
    e.id.startsWith(`${service}/${locale}/`)
  )
  return buildAccordionSection(all)
}

export async function loadOfferAccordion(
  service: string,
  locale: string
): Promise<AccordionSection> {
  const all = await getCollection('offers', (e: CollectionEntry<'offers'>) =>
    e.id.startsWith(`${service}/${locale}/`)
  )
  return buildAccordionSection(all)
}

/* ===============
   Benefits (list)
   =============== */
type BenefitEntry = CollectionEntry<'benefits'>

export type BenefitsList = { intro?: MdComponent; items: MdComponent[] }

async function buildBenefitsSection(all: BenefitEntry[]): Promise<BenefitsList> {
  const { introEntry, itemEntries } = splitIntro(all)

  const items: MdComponent[] = await Promise.all(
    itemEntries.map(async (entry) => (await render(entry)).Content)
  )

  const intro = introEntry ? (await render(introEntry)).Content : undefined
  return { intro, items }
}

export async function loadBenefitsList(service: string, locale: string): Promise<BenefitsList> {
  const all = await getCollection('benefits', (e: BenefitEntry) =>
    e.id.startsWith(`${service}/${locale}/`)
  )
  return buildBenefitsSection(all)
}

/* =================
   Testimonials (MD)
   ================= */
type TestimonialEntry = CollectionEntry<'testimonials'>

export type Testimonial = {
  author: string
  company: string
  role?: string
  company_url?: string
  body: MdComponent
}
export type TestimonialsSection = { intro?: MdComponent; items: Testimonial[] }

async function buildTestimonialsSection(all: TestimonialEntry[]): Promise<TestimonialsSection> {
  const { introEntry, itemEntries } = splitIntro(all)

  const items: Testimonial[] = await Promise.all(
    itemEntries.map(async (entry) => {
      const data = requireTestimonialData(entry)
      const r = await render(entry)
      return {
        author: data.author,
        company: data.company,
        role: data.role,
        url: data.company_url,
        body: r.Content
      }
    })
  )

  const intro = introEntry ? (await render(introEntry)).Content : undefined
  return { intro, items }
}

export async function loadTestimonials(
  service: string,
  locale: string
): Promise<TestimonialsSection> {
  const all = await getCollection('testimonials', (e: TestimonialEntry) =>
    e.id.startsWith(`${service}/${locale}/`)
  )
  return buildTestimonialsSection(all)
}

/* ======================
   Service Hero (single)
   ====================== */
type ServiceHeroEntry = CollectionEntry<'serviceHeroes'>
type ServiceHeroImage = ServiceHeroEntry['data']['image']

export type ServiceHero = {
  title: string
  flavorText: string
  image: ServiceHeroImage
  body: MdComponent
}

async function buildServiceHero(entry: ServiceHeroEntry): Promise<ServiceHero> {
  const r = await render(entry)
  return {
    title: entry.data.title,
    flavorText: entry.data.flavorText,
    image: entry.data.image,
    body: r.Content
  }
}

export async function loadServiceHero(
  service: string,
  locale: string
): Promise<ServiceHero | null> {
  const all = await getCollection('serviceHeroes', (e: ServiceHeroEntry) =>
    e.id.startsWith(`${service}/${locale}/`)
  )
  const heroEntry = all.find((e) => baseName(e.id) === 'hero')
  return heroEntry ? await buildServiceHero(heroEntry) : null
}

/* ===================
   Page Hero (single)
   =================== */
type PageHeroEntry = CollectionEntry<'pageHeroes'>
type PageHeroImage = PageHeroEntry['data']['image']

export type PageHero = {
  title: string
  flavorText: string
  image: PageHeroImage
  body?: MdComponent
}

async function buildPageHero(entry: PageHeroEntry): Promise<PageHero> {
  const r = await render(entry)
  return {
    title: entry.data.title,
    flavorText: entry.data.flavorText,
    image: entry.data.image,
    body: r.Content
  }
}

export async function loadPageHero(page: string, locale: string): Promise<PageHero | null> {
  const all = await getCollection('pageHeroes', (e: PageHeroEntry) =>
    e.id.startsWith(`${page}/${locale}/`)
  )
  const heroEntry = all.find((e) => baseName(e.id) === 'hero')
  return heroEntry ? await buildPageHero(heroEntry) : null
}

/* ===============
   Services (list)
   =============== */

type ServiceEntry = CollectionEntry<'services'>

export type ServiceCard = {
  slug: string
  title: string
  content: MdComponent
}
export type ServicesList = { items: ServiceCard[] }

async function buildServicesList(
  all: ServiceEntry[],
  prefer: 'short' | 'full'
): Promise<ServicesList> {
  // order comes from frontmatter
  const sorted = [...all].sort(byOrder)

  const items: ServiceCard[] = await Promise.all(
    sorted.map(async (entry) => {
      const r = await render(entry)
      const [slug] = entry.id.split('/') // "<service>/<locale>/service"
      return {
        slug,
        title: prefer === 'short' ? entry.data.titleShort : entry.data.titleFull,
        content: r.Content
      }
    })
  )

  return { items }
}

export async function loadServicesList(prefer: 'short' | 'full' = 'short'): Promise<ServicesList> {
  // only pick "service.md(x)"
  const all = await getCollection('services', (e: ServiceEntry) => baseName(e.id) === 'service')
  return buildServicesList(all, prefer)
}
