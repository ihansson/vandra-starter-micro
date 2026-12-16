// Renders the pictures drawn in art.ts to JPEGs in scripts/images/, with Playwright's Chromium.
// Only needed to change the example pictures: the JPEGs are committed. Playwright is not a
// dependency of the starter: `npm i -D playwright && npx playwright install chromium` first.
import { mkdirSync } from 'node:fs'
import { art } from './art.ts'

// Named through a variable so the typecheck does not look for it.
const playwright = 'playwright'
const { chromium } = await import(playwright)
const out = new URL('./images/', import.meta.url)
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
for (const [name, { draw }] of Object.entries(art)) {
  await page.setContent(`<body style="margin:0;background:#000">${draw()}</body>`)
  await page.screenshot({ path: new URL(`${name}.jpg`, out).pathname, type: 'jpeg', quality: 82 })
  console.log(`scripts/images/${name}.jpg`)
}
await browser.close()
