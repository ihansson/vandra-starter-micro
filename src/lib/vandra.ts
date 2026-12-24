import { createClient, stegaClean } from '@vandracms/client'
import config from '../../vandra.config.ts'

/**
 * True while the site's dev server runs. The site then shows drafts as the
 * Studio saves them, read as you, the local user. A build reads published
 * content only, so drafts never reach the deployed site. Set
 * VANDRA_PREVIEW=off to see the dev server as the build will.
 */
export const preview = process.env.NODE_ENV === 'development' && process.env.VANDRA_PREVIEW !== 'off'

/** Where `npm run studio` runs, for the preview page's live updates. Set VANDRA_URL if it took another port. */
export const vandraUrl = process.env.VANDRA_URL ?? 'http://127.0.0.1:4321'

/**
 * Reads content in this process, straight from content/ (and .vandra/drafts
 * in preview). In preview, text also carries invisible markers of where it
 * came from, so clicking it opens its field in the Studio.
 */
export const vandra = createClient({
  config,
  ...(preview ? ({ actor: 'local', perspective: 'draft', stega: true } as const) : {}),
})

// The fields the site reads. TypeScript infers each result's type from these
// and schema.ts, so naming a field the schema does not have is a type error.
const pageFields = {
  _id: true,
  title: true,
  slug: true,
  description: true,
  eyebrow: true,
  heading: true,
  intro: true,
  image: true,
  action: true,
  sections: true,
} as const

export const getSettings = () =>
  vandra.singleton('settings').select({
    title: true,
    description: true,
    homepage: { _id: true },
    navigation: { _id: true, title: true, slug: true },
    action: true,
    accent: true,
    footer: true,
  })

/** The page at "/": the one settings.homepage points to. */
export async function getHomepage() {
  const settings = await getSettings()
  return settings ? vandra.from('page').select(pageFields).byId(settings.homepage._id) : null
}

export function getPageBySlug(slug: string) {
  return vandra.from('page').select(pageFields).where({ slug }).first()
}

/**
 * The slug of every page except the homepage, which is served at "/". In
 * preview the homepage is at its slug too, so the Studio can show any page.
 */
export async function getPageSlugs(): Promise<string[]> {
  const [settings, pages] = await Promise.all([getSettings(), vandra.from('page').select({ _id: true, slug: true })])
  // A draft may not have its slug yet.
  return pages
    .filter((page) => (preview || page._id !== settings?.homepage._id) && page.slug)
    .map((page) => stegaClean(page.slug))
}

/** The URL of a page, given the homepage's id. */
export function pagePath(page: { _id: string; slug: string }, homepageId: string | undefined): string {
  return page._id === homepageId ? '/' : `/${stegaClean(page.slug)}`
}

/**
 * For a value used as an address or in CSS, never shown as text. In preview,
 * strings carry invisible markers, which would break a link or a colour.
 */
export const clean = <T>(value: T): T => stegaClean(value)

export type Page = NonNullable<Awaited<ReturnType<typeof getPageBySlug>>>
export type Settings = NonNullable<Awaited<ReturnType<typeof getSettings>>>
export type Section = NonNullable<Page['sections']>[number]
export type Image = NonNullable<Page['image']>
