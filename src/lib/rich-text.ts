import { escapeHTML, type PortableTextComponents, toHTML } from '@portabletext/to-html'
import { stegaClean } from '@vandracms/client'

// How rich text's custom blocks are shown. Text, lists and headings need nothing here.
const cells = (tag: string, row?: { cells?: string[] }) =>
  `<tr>${(row?.cells ?? []).map((cell) => `<${tag}>${escapeHTML(cell)}</${tag}>`).join('')}</tr>`

const components: Partial<PortableTextComponents> = {
  types: {
    code: ({ value }) =>
      `<pre><code${value.language ? ` class="language-${escapeHTML(value.language)}"` : ''}>${escapeHTML(value.code)}</code></pre>`,
    image: ({ value }) =>
      `<img src="${escapeHTML(stegaClean(value.src))}" alt="${escapeHTML(value.alt ?? '')}" loading="lazy" />`,
    table: ({ value }) => {
      const [head, ...rows] = (value.rows ?? []) as Array<{ cells?: string[] }>
      return `<div class="table"><table><thead>${cells('th', head)}</thead><tbody>${rows.map((row) => cells('td', row)).join('')}</tbody></table></div>`
    },
    horizontalRule: () => '<hr />',
  },
  marks: {
    link: ({ children, value }) => `<a href="${escapeHTML(stegaClean(value?.href ?? ''))}">${children}</a>`,
  },
}

/** Rich text as HTML, for `<Fragment set:html={…} />`. */
// biome-ignore lint/suspicious/noExplicitAny: Portable Text from any rich text field
export const richText = (value: any): string => (value ? toHTML(value, { components }) : '')
