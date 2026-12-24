// Writes the example content: an event site for Tidelight, a made-up festival of light. It
// uploads the pictures in scripts/images/, writes the pages and the settings, and publishes
// them, the same way an editor would in the Studio.
//
// The content is already committed, so you only need this to start the example again:
// `npm run seed -- --reset` empties content/, public/media/ and .vandra/ first. Stop the
// Studio before you run it. To start your own site instead, edit the pages in the Studio
// and delete what you do not need, or delete content/ and public/media/ and write your own.
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { createClient } from '@vandracms/client'
import config from '../vandra.config.ts'
import { art } from './art.ts'

if (process.argv.includes('--reset')) {
  for (const dir of ['content', '.vandra']) rmSync(new URL(`../${dir}`, import.meta.url), { recursive: true, force: true })
  const media = new URL('../public/media/', import.meta.url)
  if (existsSync(media)) for (const f of readdirSync(media)) if (f !== '.gitkeep') rmSync(new URL(f, media))
}

const vandra = createClient({ config, actor: 'local' })
const call = (name: string, input: unknown) => (vandra as any).call(name, input) as Promise<any>

// ---------------------------------------------------------------- pictures

const images: Record<string, { _ref: string }> = {}
for (const [name, { alt }] of Object.entries(art)) {
  const body = new Uint8Array(readFileSync(new URL(`./images/${name}.jpg`, import.meta.url)))
  const { asset } = await vandra.assets.upload({
    filename: `${name}.jpg`,
    mimeType: 'image/jpeg',
    body,
    fields: { alt, width: 1600, height: 1000 },
  } as any)
  images[name] = { _ref: asset._id }
}

// ---------------------------------------------------------------- helpers

/** Gives every object in a list a _key, which lists in Vandra documents need. */
let count = 0
function keyed<T>(value: T): T {
  if (Array.isArray(value))
    return value.map((item) =>
      item && typeof item === 'object' && !Array.isArray(item) ? { _key: `k${(++count).toString(36)}`, ...keyed(item) } : keyed(item),
    ) as T
  if (value && typeof value === 'object' && !('_ref' in value))
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, keyed(v)])) as T
  return value
}

// Rich text is written as Markdown here; `richText: 'markdown'` turns it into Portable Text.
const text = (heading: string | undefined, body: string) => ({ _type: 'text', ...(heading ? { heading } : {}), body })
const cards = (heading: string, intro: string | undefined, items: Array<Record<string, unknown>>) => ({
  _type: 'cards',
  heading,
  ...(intro ? { intro } : {}),
  cards: items,
})
const questions = (heading: string, items: Array<[string, string]>) => ({
  _type: 'questions',
  heading,
  questions: items.map(([question, answer]) => ({ question, answer })),
})
const callout = (heading: string, body: string, label?: string, href?: string) => ({
  _type: 'callout',
  heading,
  text: body,
  ...(label && href ? { action: { label, href } } : {}),
})

// ---------------------------------------------------------------- the works

const works = {
  arch: {
    label: 'North Quay',
    title: 'Tidal Arch',
    text: 'Three rings of light, twelve metres high, that brighten and fade with the tide tables of the harbour.',
    image: images.arch,
  },
  lanterns: {
    label: 'Castle Bank',
    title: 'Lantern Field',
    text: 'Four thousand lanterns on the slope below the castle, each one made in a school workshop this winter.',
    image: images.lanterns,
  },
  murmuration: {
    label: 'Over the harbour · 8pm and 10pm',
    title: 'Murmuration',
    text: 'A flock of three hundred drones moving as starlings do. Twelve minutes, twice a night.',
    image: images.murmuration,
  },
  projections: {
    label: 'Warehouse Row',
    title: 'Harbour Wall',
    text: 'The old warehouse fronts, painted in light by four artists who grew up within sight of them.',
    image: images.projections,
  },
  buoys: {
    label: 'East Dock',
    title: 'The Listening Buoys',
    text: 'Glass spheres on the water that glow when someone on the pontoon speaks to them.',
    image: images.buoys,
  },
  market: {
    label: 'Fish Market Square',
    title: 'Night Market',
    text: 'Food, hot drinks and local makers, under strings of bulbs, until 11pm every night.',
    image: images.market,
  },
}

// ---------------------------------------------------------------- pages

const pages = [
  {
    _id: 'home',
    title: 'Home',
    slug: 'home',
    description:
      'Tidelight is a free festival of light around Port Arden harbour, on 11, 12 and 13 March 2027, from 6pm to 11pm.',
    eyebrow: '11–13 March 2027 · Port Arden harbour · Free',
    heading: 'Three nights of light on the water.',
    intro:
      'Six new works by artists and makers from the coast, along a two kilometre walk around the harbour. No tickets, no queues, just turn up after dark.',
    image: images.hero,
    action: { label: 'Plan your visit', href: '/visit' },
    sections: [
      cards(
        'Six works, one walk',
        'The route starts at North Quay and ends at the Night Market. Most people take about an hour and a half.',
        Object.values(works),
      ),
      text(
        'A festival you walk through',
        `Tidelight began in 2019 as a single lantern procession along the sea wall. Since then it has grown into three nights that bring the whole harbour together: fishermen, schools, artists and the people who come to see what they have made.

Everything is outdoors and free to visit. The route is step free from end to end, and every work can be seen from the path.`,
      ),
      callout(
        'Murmuration flies at 8pm and 10pm',
        'The drone show lasts twelve minutes and is best seen from the sea wall or the East Dock pontoon.',
        'See the programme',
        '/programme',
      ),
    ],
  },
  {
    _id: 'programme',
    title: 'Programme',
    slug: 'programme',
    description: 'What is on at Tidelight 2027, where to find it and when the drone show flies.',
    eyebrow: 'Thursday to Saturday, 6pm to 11pm',
    heading: 'The programme',
    intro: 'All six works are lit every night. The drone show and the talks happen at set times.',
    sections: [
      text(
        'Each night',
        `| Time | What | Where |
| --- | --- | --- |
| 6pm | The route opens and the works are lit | Around the harbour |
| 7pm | Artist talk, 20 minutes | Harbour Trust boathouse |
| 8pm | Murmuration, first flight | Over the harbour |
| 9pm | Lantern Field walk with the makers | Castle Bank steps |
| 10pm | Murmuration, second flight | Over the harbour |
| 11pm | The route closes | |

The talks are free and do not need booking. The boathouse holds sixty people, so come a few minutes early.`,
      ),
      cards('The works', undefined, Object.values(works)),
      callout(
        'Something you cannot see on this page?',
        'Access notes, toilets and the quieter hours are on the visit page.',
        'Plan your visit',
        '/visit',
      ),
    ],
  },
  {
    _id: 'visit',
    title: 'Visit',
    slug: 'visit',
    description: 'How to get to Tidelight in Port Arden, access on the route, and answers to common questions.',
    eyebrow: 'Getting here and getting around',
    heading: 'Plan your visit',
    intro: 'Port Arden is small and the harbour is busy on festival nights. Leave the car at home if you can.',
    image: images.ferry,
    action: { label: 'See the programme', href: '/programme' },
    sections: [
      text(
        'Getting here',
        `- **By ferry.** The Saltmarsh ferry runs every twenty minutes until midnight on festival nights and docks at North Quay, where the route begins.
- **By train.** Port Arden station is a ten minute walk from the harbour. Extra late trains run on all three nights.
- **By bus.** The 14 and 22 stop at Harbour Street. Both run until 11:45pm.
- **By car.** The town centre is closed to traffic from 5pm. Park and ride runs from the Leisure Centre, every ten minutes.`,
      ),
      text(
        'On the route',
        `The route is two kilometres long, step free and lit throughout. There are benches at every work, toilets at North Quay, the boathouse and Fish Market Square, and first aid at the boathouse.

Thursday from 6pm to 7pm is a quieter hour, with lower sound and fewer people, for anyone who would find the busier times hard.

Assistance dogs are welcome. Other dogs are welcome too, but the drone show can unsettle them.`,
      ),
      questions('Questions', [
        ['Do I need a ticket?', 'No. Tidelight is free and there is nothing to book. The artist talks are first come, first served.'],
        ['What if it rains?', 'The festival goes ahead in light rain. If the wind is too strong for the drones, Murmuration is cancelled and we say so on this site by 5pm.'],
        ['Is it suitable for children?', 'Yes. The Lantern Field was made by children from eleven local schools, and the route is pushchair friendly.'],
        ['Can I take photographs?', 'Of course. Tripods are fine everywhere except the pontoons. Please do not fly your own drone: the harbour airspace is closed on festival nights.'],
        ['Where can I eat?', 'The Night Market in Fish Market Square has hot food and drinks until 11pm, and the cafés on Harbour Street stay open late.'],
      ]),
    ],
  },
  {
    _id: 'about',
    title: 'About',
    slug: 'about',
    description: 'Who makes Tidelight, and how to take part as a volunteer, a maker or a sponsor.',
    eyebrow: 'Since 2019',
    heading: 'Made by the harbour, for the harbour',
    intro:
      'Tidelight is run by the Port Arden Harbour Trust, a charity that looks after the quays, with a small team and two hundred volunteers.',
    sections: [
      text(
        'How it is made',
        `Every autumn we invite artists who live or work along this coast to propose a work for the harbour. A panel of residents, fishermen and artists chooses six, and the trust commissions them.

The rest of the festival is made by volunteers: the lanterns, the stewarding, the market and the clearing up. In 2026 more than thirty thousand people came over the three nights.`,
      ),
      cards('Take part', undefined, [
        { label: 'February and March', title: 'Volunteer', text: 'Help build the Lantern Field, guide visitors or run the information tent. Shifts are three hours long.' },
        { label: 'Open in September', title: 'Propose a work', text: 'Artists and makers living on the coast can propose a work for 2028. The brief opens in September.' },
        { label: 'Any time', title: 'Support the festival', text: 'Tidelight is paid for by the trust, local businesses and the people who give on the night.' },
      ]),
      callout(
        'Get in touch',
        'Write to the festival team. We answer every message within a week.',
        'Email the team',
        'mailto:hello@tidelight.example',
      ),
    ],
  },
]

const settings = {
  title: 'Tidelight',
  description: 'A free festival of light around Port Arden harbour, 11 to 13 March 2027.',
  homepage: { _ref: 'home' },
  navigation: [{ _ref: 'programme' }, { _ref: 'visit' }, { _ref: 'about' }],
  action: { label: 'Plan your visit', href: '/visit' },
  accent: '#ff6a3d',
  footer: 'Tidelight is a made-up festival, written as an example for the Vandra micro site starter.',
}

// ---------------------------------------------------------------- write and publish

for (const { _id, ...document } of pages)
  await call('documents.create', { type: 'page', id: _id, document: keyed(document), richText: 'markdown' })
await call('documents.create', { type: 'settings', id: 'settings', document: keyed(settings) })
await call('documents.publish', { documents: [...pages.map((p) => ({ id: p._id })), { id: 'settings' }] })
console.log(`Wrote and published ${pages.length} pages, the settings and ${Object.keys(images).length} pictures.`)
