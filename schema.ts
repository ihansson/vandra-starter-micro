import { colour, url } from '@vandracms/fields/schema'
import { defineSchema, defineType, f, markdownBlocks } from 'vandra'

/**
 * The whole content model: one page type and one settings document. Each type
 * is a folder under content/ and each document one JSON file in it. The site's
 * query types are inferred from this file, so a query that names a missing
 * field fails to compile.
 */

/** A button: what it says and where it goes. */
const action = (description = 'A button.') =>
  f.object(
    {
      label: f.string().required(),
      href: url({
        relative: true,
        schemes: ['https', 'http', 'mailto'],
        description: 'A page of this site, such as /visit, a full address or a mailto: link.',
      }).required(),
    },
    { description },
  )

/** The blocks a page is built from, top to bottom. Each one is a band across the page. */
const sections = f.union({
  text: f.object({
    heading: f.string(),
    // Text with links, plus code blocks, images by URL, tables and rules,
    // which an agent can also write as Markdown.
    body: f.richText({ blocks: markdownBlocks }).required(),
  }),
  cards: f.object({
    heading: f.string(),
    intro: f.string(),
    cards: f
      .array(
        f.object({
          label: f.string({ description: 'A short line above the title, such as a time or a place.' }),
          title: f.string().required(),
          text: f.string(),
          image: f.asset({ accept: 'image/*' }),
        }),
      )
      .min(1),
  }),
  questions: f.object({
    heading: f.string(),
    questions: f
      .array(
        f.object({
          question: f.string().required(),
          answer: f.richText().required(),
        }),
      )
      .min(1),
  }),
  callout: f.object({
    heading: f.string().required(),
    text: f.string(),
    action: action(),
  }),
})

export const schema = defineSchema({
  types: [
    defineType({
      name: 'page',
      description: 'A page of the site.',
      fields: {
        title: f.string({ description: "The page's name, in the navigation and the browser tab." }).required(),
        slug: f
          .string({ description: 'The page\'s URL path, such as "visit" for /visit. Letters, digits and hyphens.' })
          .required()
          .unique(),
        description: f.string({ description: 'One or two sentences for search results and link previews.' }),
        // The top of the page.
        eyebrow: f.string({ description: 'A short line above the heading, such as a date and a place.' }),
        heading: f.string({ description: 'The large heading at the top. The title is used when this is empty.' }),
        intro: f.string({ description: 'A sentence or two under the heading.' }),
        image: f.asset({ accept: 'image/*' }),
        action: action('The main button at the top of the page.'),
        sections: f.array(sections),
      },
    }),
    defineType({
      name: 'settings',
      singleton: true,
      description: 'Site-wide settings.',
      fields: {
        title: f.string().required(),
        description: f.string({ description: 'For search results, when a page has no description of its own.' }),
        homepage: f.reference('page', { description: 'The page shown at /.' }).required(),
        navigation: f.array(f.reference('page')),
        action: action('A button after the navigation, on every page.'),
        accent: colour({
          description: 'The colour of buttons and highlights.',
          presets: ['#ff6a3d', '#ffb21e', '#3d7bff', '#12b5a5', '#d14ee8'],
        }),
        footer: f.string({ description: 'A line at the bottom of every page, such as who runs the site.' }),
      },
    }),
  ],
})

export type Schema = typeof schema
