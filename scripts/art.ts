// Draws the example pictures for the seed content: night scenes of a harbour light festival,
// as SVG. `node scripts/render-art.ts` turns them into the JPEGs in scripts/images/, which the
// seed uploads. Replace them with your own photographs; nothing else depends on them.

/** A small seeded random number generator, so every run draws the same picture. */
function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const W = 1600
const H = 1000
const n = (v: number) => Math.round(v * 10) / 10

/** Sky, water, a faint far shore and grain: the same night every scene sits in. */
function night(rand: () => number, horizon: number, tint: string) {
  const stars = Array.from({ length: 140 }, () => {
    const x = rand() * W
    const y = rand() * horizon * 0.85
    const r = rand() * 1.3 + 0.3
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#fff" opacity="${n(rand() * 0.5 + 0.15)}"/>`
  }).join('')
  let shore = `M0 ${horizon}`
  for (let x = 0; x <= W; x += 40) shore += ` L${x} ${n(horizon - 8 - rand() * 26 - (x % 320 < 60 ? rand() * 40 : 0))}`
  shore += ` L${W} ${horizon} Z`
  return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050816"/>
      <stop offset="0.7" stop-color="#0d1430"/>
      <stop offset="1" stop-color="${tint}"/>
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1128"/>
      <stop offset="1" stop-color="#03050d"/>
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="ripple"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="34"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0"/></filter>
  </defs>
  <rect width="${W}" height="${horizon}" fill="url(#sky)"/>
  ${stars}
  <rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#water)"/>
  <path d="${shore}" fill="#04060f"/>`
}

/** Mirrors what is drawn above the horizon into the water, broken up by ripples. */
function reflect(content: string, horizon: number, opacity = 0.55) {
  return `<g filter="url(#ripple)" opacity="${opacity}"><g transform="translate(0 ${horizon * 2}) scale(1 -1)">${content}</g></g>`
}

const finish = `<rect width="${W}" height="${H}" filter="url(#grain)"/>`
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}${finish}</svg>`

/** A glowing shape: a wide soft halo, a tighter glow, then the bright core. */
const lit = (shape: string, colour: string, core = '#fff') =>
  `<g filter="url(#haze)" opacity="0.7" fill="${colour}" stroke="${colour}">${shape}</g>
   <g filter="url(#glow)" fill="${colour}" stroke="${colour}">${shape}</g>
   <g fill="${core}" stroke="${core}" opacity="0.9">${shape}</g>`

// ------------------------------------------------------------------ scenes

/** The festival: arch, lanterns and projections along the quay. */
function hero() {
  const rand = random(11)
  const horizon = 640
  const arch = `<path d="M560 ${horizon} C 560 300, 1040 300, 1040 ${horizon}" fill="none" stroke-width="10"/>`
  const lanterns = Array.from({ length: 90 }, () => {
    const x = rand() * W
    const y = horizon - 30 - rand() * 120
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rand() * 3 + 2)}"/>`
  }).join('')
  const wall = Array.from({ length: 6 }, (_, i) => {
    const x = 80 + i * 70
    const h = 80 + rand() * 120
    return `<rect x="${x}" y="${n(horizon - h)}" width="56" height="${n(h)}" rx="2"/>`
  }).join('')
  const above = `${lit(wall, '#3d7bff', '#9fc0ff')}${lit(arch, '#ff6a3d', '#ffd9c9')}${lit(lanterns, '#ffb21e', '#fff3d1')}`
  return svg(`${night(rand, horizon, '#2a1a3a')}${above}${reflect(above, horizon)}`)
}

/** Tidal Arch: one arch of light, twelve metres high, reflected in the dock. */
function arch() {
  const rand = random(21)
  const horizon = 660
  const rings = [0, 1, 2]
    .map(
      (i) =>
        `<path d="M${420 + i * 60} ${horizon} C ${420 + i * 60} ${180 + i * 70}, ${1180 - i * 60} ${180 + i * 70}, ${1180 - i * 60} ${horizon}" fill="none" stroke-width="${10 - i * 3}"/>`,
    )
    .join('')
  const above = lit(rings, '#ff6a3d', '#ffe1d6')
  return svg(`${night(rand, horizon, '#3a1a24')}${above}${reflect(above, horizon, 0.6)}`)
}

/** Lantern Field: four thousand small lanterns on the slope above the harbour. */
function lanterns() {
  const rand = random(31)
  const horizon = 760
  const dots = Array.from({ length: 900 }, () => {
    const x = rand() * W
    const hill = 520 + Math.sin(x / 260) * 60
    const y = hill + rand() * (horizon - hill)
    const r = 1 + rand() * 2.6 * ((y - 480) / 300)
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`
  }).join('')
  const hill = `<path d="M0 ${horizon} L0 520 ${Array.from({ length: 41 }, (_, i) => `L${i * 40} ${n(520 + Math.sin((i * 40) / 260) * 60)}`).join(' ')} L${W} ${horizon} Z" fill="#070a14"/>`
  const above = `${hill}${lit(dots, '#ffb21e', '#fff1c4')}`
  return svg(`${night(rand, horizon, '#2a2216')}${above}${reflect(above, horizon, 0.4)}`)
}

/** Murmuration: a flock of drones drawn as one moving line of light. */
function murmuration() {
  const rand = random(41)
  const horizon = 700
  const points = Array.from({ length: 700 }, () => {
    const t = rand() * Math.PI * 2
    const spread = rand() ** 2 * 70
    const x = 800 + Math.cos(t) * 520 + Math.cos(t * 3) * 80 + (rand() - 0.5) * spread
    const y = 340 + Math.sin(t * 2) * 140 + (rand() - 0.5) * spread
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rand() * 1.8 + 0.8)}"/>`
  }).join('')
  const above = lit(points, '#12b5a5', '#d4fff9')
  return svg(`${night(rand, horizon, '#0f2a33')}${above}${reflect(above, horizon, 0.45)}`)
}

/** Harbour Wall: projections across the old warehouse fronts. */
function projections() {
  const rand = random(51)
  const horizon = 700
  const colours = ['#3d7bff', '#d14ee8', '#12b5a5', '#ff6a3d', '#ffb21e']
  let blocks = ''
  let x = 60
  while (x < W - 60) {
    const w = 140 + rand() * 120
    const h = 260 + rand() * 180
    const c = colours[Math.floor(rand() * colours.length)]
    const stripes = Array.from(
      { length: 6 },
      (_, i) =>
        `<rect x="${n(x + 12)}" y="${n(horizon - h + 20 + i * (h / 6))}" width="${n(w - 24)}" height="${n(h / 14)}" fill="${c}" opacity="${n(0.4 + rand() * 0.5)}"/>`,
    ).join('')
    blocks += `<rect x="${n(x)}" y="${n(horizon - h)}" width="${n(w)}" height="${n(h)}" fill="#0b0f20"/>
      <g filter="url(#glow)">${stripes}</g>${stripes}
      <polygon points="${n(x)},${n(horizon - h)} ${n(x + w / 2)},${n(horizon - h - 50)} ${n(x + w)},${n(horizon - h)}" fill="#0b0f20"/>`
    x += w + 16
  }
  return svg(`${night(rand, horizon, '#1d1838')}${blocks}${reflect(blocks, horizon, 0.5)}`)
}

/** The Listening Buoys: floating spheres that glow when you speak to them. */
function buoys() {
  const rand = random(61)
  const horizon = 520
  const spheres = Array.from({ length: 14 }, (_, i) => {
    const depth = i / 13
    const x = 120 + rand() * 1360
    const y = horizon + 40 + depth * 380
    const r = 10 + depth * 42
    return { x, y, r }
  })
  const glow = spheres
    .map(
      ({ x, y, r }) =>
        `<ellipse cx="${n(x)}" cy="${n(y + r * 0.9)}" rx="${n(r * 2.4)}" ry="${n(r * 0.5)}" fill="#d14ee8" opacity="0.25" filter="url(#haze)"/>
         <circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 1.8)}" fill="#d14ee8" opacity="0.35" filter="url(#haze)"/>
         <circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#e88cff" filter="url(#soft)"/>
         <circle cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.3)}" r="${n(r * 0.35)}" fill="#fff" opacity="0.8" filter="url(#soft)"/>`,
    )
    .join('')
  return svg(`${night(rand, horizon, '#2a1438')}${glow}`)
}

/** Night Market: stalls under strings of warm bulbs. */
function market() {
  const rand = random(71)
  const horizon = 720
  let strings = ''
  for (let i = 0; i < 5; i++) {
    const y0 = 220 + i * 70
    const sag = 60 + rand() * 40
    const path = `M-20 ${y0} Q 800 ${y0 + sag * 2} 1620 ${y0}`
    strings += `<path d="${path}" fill="none" stroke="#1b1a22" stroke-width="2"/>`
    let bulbs = ''
    for (let x = 0; x <= W; x += 46) {
      const t = (x + 20) / 1640
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t ** 2 * y0
      bulbs += `<circle cx="${x}" cy="${n(y + 8)}" r="5"/>`
    }
    strings += lit(bulbs, '#ffb21e', '#fff4d6')
  }
  const stalls = Array.from({ length: 7 }, (_, i) => {
    const x = 40 + i * 225
    return `<rect x="${x}" y="${horizon - 150}" width="190" height="150" fill="#0a0c16"/>
      <polygon points="${x - 10},${horizon - 150} ${x + 95},${horizon - 200} ${x + 200},${horizon - 150}" fill="#121524"/>
      <rect x="${x + 16}" y="${horizon - 120}" width="158" height="50" fill="#ffb21e" opacity="0.5" filter="url(#glow)"/>`
  }).join('')
  return svg(`${night(rand, horizon, '#2e2210')}${stalls}${strings}`)
}

/** Getting there: the ferry crossing at night. */
function ferry() {
  const rand = random(81)
  const horizon = 600
  const boat = `<path d="M560 640 L1040 640 L1000 690 L600 690 Z" fill="#0c0f1c"/>
    <rect x="650" y="590" width="300" height="50" fill="#0c0f1c"/>
    <rect x="720" y="560" width="160" height="30" fill="#0c0f1c"/>`
  const windows = Array.from({ length: 12 }, (_, i) => `<rect x="${662 + i * 24}" y="604" width="14" height="14"/>`).join('')
  const wake = `<path d="M560 690 Q 300 720 0 760" fill="none" stroke-width="3"/><path d="M600 690 Q 380 760 120 860" fill="none" stroke-width="2"/>`
  const quay = Array.from({ length: 50 }, () => {
    const x = 1100 + rand() * 480
    return `<circle cx="${n(x)}" cy="${n(horizon - 20 - rand() * 60)}" r="${n(rand() * 2 + 1.5)}"/>`
  }).join('')
  const above = `${lit(quay, '#ffb21e', '#fff1c4')}`
  return svg(
    `${night(rand, horizon, '#1a2238')}${above}${reflect(above, horizon, 0.5)}${lit(wake, '#3d7bff', '#cfe0ff')}${boat}${lit(windows, '#ffb21e', '#fff1c4')}`,
  )
}

export const art: Record<string, { draw: () => string; alt: string }> = {
  hero: {
    draw: hero,
    alt: 'The harbour at night: an orange arch of light over the water, lanterns along the quay and blue light on the warehouse walls.',
  },
  arch: { draw: arch, alt: 'Three nested arches of orange light, reflected in still water.' },
  lanterns: { draw: lanterns, alt: 'Thousands of small warm lanterns covering a slope above the water.' },
  murmuration: { draw: murmuration, alt: 'A swirling flock of turquoise points of light in the night sky.' },
  projections: { draw: projections, alt: 'Coloured stripes of projected light on a row of warehouse fronts.' },
  buoys: { draw: buoys, alt: 'Glowing violet spheres floating on dark water.' },
  market: { draw: market, alt: 'Market stalls under strings of warm light bulbs.' },
  ferry: { draw: ferry, alt: 'A ferry with lit windows crossing towards the lit quay.' },
}
