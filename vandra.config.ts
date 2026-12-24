import { fsAssets } from '@vandracms/assets-fs'
import { fsStore } from '@vandracms/store-fs'
import { defineConfig } from 'vandra'
import { schema } from './schema.ts'

/**
 * Everything lives in this repository: published content in content/ and
 * published uploads in public/media/, both committed. Drafts and new uploads
 * stay on this machine in .vandra/ until they are published.
 */
export default defineConfig({
  schema,
  store: fsStore({ dir: './content' }),
  assets: fsAssets({ dir: './public/media', baseUrl: '/media' }),
  // The Studio's Preview button shows the page on the site's dev server
  // (`npm run dev`), which updates in place as you edit. Clicking text on it
  // opens the field it came from.
  preview: {
    origin: 'http://localhost:3000',
    urls: {
      page: (doc) => (typeof doc.slug === 'string' && doc.slug ? `/${doc.slug}` : undefined),
      settings: () => '/',
    },
  },
})
