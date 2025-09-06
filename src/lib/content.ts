import { getCollection, render, type CollectionEntry } from 'astro:content'
import { byOrder, isIntroId, requireTitle } from '../lib/content-utils'

// Compiled MD component
type MdComponent = Awaited<ReturnType<typeof render>>['Content']

type AccordionEntry = CollectionEntry<'faqs'> | CollectionEntry<'offers'>
type BenefitEntry = CollectionEntry<'benefits'>
type TestimonialEntry = CollectionEntry<'testimonials'>

export type AccordionItem = { title: string; content: MdComponent }
export type AccordionSection = { intro?: MdComponent; items: AccordionItem[] }
export type BenefitsList = { intro?: MdComponent; items: MdComponent[] }
export type TestimonialItem = {
  author: string
  role?: string
  company: string
  company_url?: string
  content: MdComponent
}
export type TestimonialsSection = { intro?: MdComponent; items: TestimonialItem[] }

/** Build accordion (intro.md + ordered items with titles) */
async function buildAccordionSection(all: AccordionEntry[]): Promise<AccordionSection> {
  const introEntry = all.find((e) => isIntroId(e.id)) ?? null
  const itemEntries = all.filter((e) => !isIntroId(e.id)).sort(byOrder)
  const rendered = await Promise.all(itemEntries.map((e) => render(e)))
  const items: AccordionItem[] = rendered.map((r, i) => ({
    title: requireTitle(itemEntries[i]),
    content: r.Content
  }))
  const intro = introEntry ? (await render(introEntry)).Content : undefined
  return { intro, items }
}

/** Build benefits (intro.md + ordered body-only items) */
async function buildBenefitsSection(all: BenefitEntry[]): Promise<BenefitsList> {
  const introEntry = all.find((e) => isIntroId(e.id)) ?? null
  const itemEntries = all.filter((e) => !isIntroId(e.id)).sort(byOrder)
  const rendered = await Promise.all(itemEntries.map((e) => render(e)))
  return {
    intro: introEntry ? (await render(introEntry)).Content : undefined,
    items: rendered.map((r) => r.Content)
  }
}

/** Build testimonials (intro.md + ordered items with metadata) */
async function buildTestimonialsSection(all: TestimonialEntry[]): Promise<TestimonialsSection> {
  const introEntry = all.find((e) => isIntroId(e.id)) ?? null
  const itemEntries = all.filter((e) => !isIntroId(e.id)).sort(byOrder)
  const rendered = await Promise.all(itemEntries.map((e) => render(e)))

  const items: TestimonialItem[] = rendered.map((r, i) => {
    const d = itemEntries[i].data
    return {
      author: d.author,
      role: d.role,
      company: d.company,
      company_url: d.company_url,
      content: r.Content
    }
  })

  return {
    intro: introEntry ? (await render(introEntry)).Content : undefined,
    items
  }
}

/** -------------- Public loaders -------------- */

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

export async function loadBenefitsList(service: string, locale: string): Promise<BenefitsList> {
  const all = await getCollection('benefits', (e: BenefitEntry) =>
    e.id.startsWith(`${service}/${locale}/`)
  )
  return buildBenefitsSection(all)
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
