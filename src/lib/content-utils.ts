/** filename (no extension) from a content id */
export const baseName = (id: string) => (id.split('/').pop() ?? '').replace(/\.(md|mdx)$/i, '')

/** true if the entry id points to intro.md / intro.mdx */
export const isIntroId = (id: string) => baseName(id) === 'intro'

/** generic sort by frontmatter order (defaults to 0) */
export const byOrder = <T extends { data: { order?: number } }>(a: T, b: T) =>
  (a.data.order ?? 0) - (b.data.order ?? 0)

// (Optional) a tiny helper if you ever need to assert a title:
export function requireTitle<T extends { id: string; data: { title?: string } }>(e: T): string {
  if (!e.data.title) throw new Error(`Missing 'title' in frontmatter for ${e.id}`)
  return e.data.title
}
