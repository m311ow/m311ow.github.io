import type { CollectionEntry } from 'astro:content'

/** filename (no extension) from a content id */
export const baseName = (id: string): string => {
  const norm = id.replace(/\\/g, '/')
  const lastSlash = norm.lastIndexOf('/')
  const file = lastSlash >= 0 ? norm.slice(lastSlash + 1) : norm
  return file.replace(/\.(md|mdx)$/i, '')
}

/** Is this a compiled Markdown component (Astro component factory)? */
export const isMd = (x: unknown): x is (...args: any[]) => any => typeof x === 'function'
/** Log a warning in dev mode */
export const devWarn = (msg: string) => {
  if (import.meta.env.DEV) console.warn(msg)
}

/** true if the entry id points to intro.md / intro.mdx */
export const isIntroId = (id: string): boolean => baseName(id) === 'intro'

/** generic sort by frontmatter order (defaults to 0); stable tiebreaker by id */
export const byOrder = <T extends { id: string; data: { order?: number } }>(a: T, b: T): number => {
  const ao = a.data.order ?? 0
  const bo = b.data.order ?? 0
  return ao === bo ? a.id.localeCompare(b.id) : ao - bo
}

/** Assert a title */
export function requireTitle<T extends { id: string; data: { title?: string } }>(e: T): string {
  if (!e.data.title) throw new Error(`Missing 'title' in frontmatter for ${e.id}`)
  return e.data.title
}

export type TestimonialData = {
  order?: number
  author: string
  company: string
  role?: string
  company_url?: string
}

/** Assert that an entry is a non-intro testimonial with required fields. */
export function requireTestimonialData(e: CollectionEntry<'testimonials'>): TestimonialData {
  const d = e.data as Partial<TestimonialData>
  if (typeof d.author !== 'string' || typeof d.company !== 'string') {
    throw new Error(`Missing testimonial fields (author/company) in ${e.id}`)
  }
  return d as TestimonialData
}
