// Makes the share image (1200×630) of every Lab page in public/og/: a picture
// of the real component with its name under it, and a grid for category pages.
//
//   npm run dev                                  (in another terminal)
//   node scripts/make-og.mjs                     every page
//   node scripts/make-og.mjs typewriter loaders  only these
//
// It drives Edge or Chrome through Playwright, which is not a dependency of the
// site: run `npm i --no-save playwright-core` first, or point PLAYWRIGHT at a
// copy you already have. BASE is the address of the running site.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import sharp from 'sharp'
import { createServer } from 'vite'

const playwright = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
const { chromium } = playwright.default ?? playwright
const BASE = process.env.BASE ?? 'http://localhost:5173'
const out = path.resolve('public/og')
const cache = path.resolve('node_modules/.cache/og')
await mkdir(out, { recursive: true })
await mkdir(cache, { recursive: true })

// How much each category is enlarged: a button would be lost at normal size
const zoom = { Buttons: 2.6, Loaders: 2.6, Text: 1.6, Elements: 1.8, Cards: 1.1, Transitions: 1.3 }

// What to do before the picture, where the first view does not show the effect.
// do: hover | click | hold | scroll | switch (catches a page transition half
// way, or at the fraction given as `at`)
const shots = {
  accordion: { zoom: 1.3 },
  'animated-tabs': { zoom: 2.2 },
  'avatar-stack': { zoom: 2.6, do: 'hover', wait: 600 },
  'check-list': { zoom: 1.35 },
  'command-palette': { zoom: 1.1, do: 'click', wait: 900 },
  dock: { zoom: 1.7, do: 'hover', wait: 500 },
  rating: { zoom: 2.4, do: 'hover' },
  'toast-stack': { zoom: 1.7, do: 'click', wait: 900 },
  'bubble-up-button': { do: 'hover', wait: 900 },
  'comic-button': { do: 'click', wait: 160 },
  'confetti-button': { zoom: 2, do: 'click', wait: 260 },
  'fireworks-button': { zoom: 1.6, do: 'click', wait: 1000 },
  'heart-button': { do: 'click', wait: 260 },
  'hold-button': { do: 'hold', wait: 650 },
  'liquid-button': { do: 'hover', wait: 700 },
  'manga-button': { do: 'click', wait: 200 },
  'paper-plane-send': { do: 'click', wait: 420 },
  'particle-disintegration': { zoom: 2, do: 'click', wait: 90 },
  'pixel-button': { do: 'click', wait: 180 },
  'pixel-prompt-button': { do: 'click', wait: 350 },
  'progress-fold-button': { do: 'click', wait: 900 },
  'ripple-button': { do: 'click', wait: 220 },
  'slide-fill-button': { do: 'hover', wait: 260 },
  'smoky-button': { zoom: 2.4, do: 'hover', wait: 700 },
  'raindrop-shader': { wait: 1500 },
  'sparkle-button': { do: 'hover', wait: 500 },
  'spring-toggle': { zoom: 4, do: 'click', wait: 700 },
  'text-roll-button': { do: 'hover', wait: 190 },
  'thruster-button': { zoom: 2, do: 'hover', wait: 900 },
  'chat-loop': { zoom: 1, wait: 6500 },
  'deploy-loop': { zoom: 1, wait: 6000 },
  'terminal-loop': { zoom: 1.2, wait: 6500 },
  'folder-card': { zoom: 1.5, do: 'hover', wait: 800 },
  'focus-cards': { zoom: 1, do: 'hover', wait: 700 },
  'glass-card': { zoom: 1.3 },
  'spotlight-card': { zoom: 1.6, do: 'hover', wait: 500 },
  'tilt-card': { zoom: 1.5, do: 'hover', wait: 500 },
  'border-beam-card': { zoom: 2 },
  'flip-card': { zoom: 1.4 },
  'vinyl-album-card': { zoom: 1.1, do: 'hover', wait: 1000 },
  'flashlight-text': { do: 'hover', wait: 500 },
  'spider-sense-text': { do: 'hover', wait: 350 },
  'matrix-rain': { wait: 4000 },
  'panel-switch': { at: 0.55 },
  'blur-switch': { at: 0.42 },
  'cube-rotate': { at: 0.4 },
  'glitch-switch': { at: 0.35 },
  'mosaic-switch': { at: 0.4 },
  'zoom-switch': { at: 0.3 },
  'dot-grid': { zoom: 1.4, do: 'click', wait: 260 },
  'hover-grid': { do: 'hover', wait: 300 },
  'typewriter': { wait: 2300 },
  'split-flap': { wait: 3200 },
  'closing-scene': { zoom: 1.2, do: 'scroll', by: 500 },
  'scroll-drum': { do: 'scroll', by: 300 },
  'horizontal-scroll': { at: 0.4 },
  'parallax-scroll': { do: 'scroll', by: 170 },
  'stack-scroll': { do: 'scroll', by: 170 },
  'depth-zoom': { do: 'scroll', by: 120 },
}
// The pictures on each category page's image
const groups = {
  Backgrounds: ['heatwave', 'silk-ridges', 'line-spiral', 'aurora'],
  Buttons: ['comic-button', 'smoky-button', 'confetti-button'],
  Cards: ['stack-cards', 'flip-card', 'glass-card', 'folder-card'],
  Devices: ['iphone', 'safari', 'android'],
  Elements: ['dock', 'toast-stack', 'rating'],
  Footers: ['reveal-footer', 'columns-footer', 'marquee-footer'],
  Galleries: ['burn-carousel', 'infinite-image-field', 'liquid-drag'],
  Loaders: ['cube-loader', 'manga-loader', 'morph-loader', 'infinity-loader'],
  Scenes: ['closing-scene', 'scroll-drum'],
  Text: ['typewriter', 'split-flap', 'manga-text'],
  Transitions: ['tear-switch', 'circle-reveal', 'split-reveal'],
}
// Wide pictures sit in rows, so their words are not cut off
const inRows = ['Buttons', 'Elements', 'Footers', 'Scenes', 'Text', 'Transitions']
const labGroup = ['heatwave', 'stack-cards', 'comic-button', 'split-flap', 'tear-switch', 'cube-loader']

// Names and categories come from the app itself
const vite = await createServer({ configFile: false, plugins: [react()], appType: 'custom', server: { middlewareMode: true, ws: false }, logLevel: 'error' })
const { components } = await vite.ssrLoadModule('/src/registry/index.jsx')
const { searchText } = await vite.ssrLoadModule('/src/seo/search.js')
const { labCategories } = await vite.ssrLoadModule('/src/data/labCategories.js')
await vite.close()

const only = process.argv.slice(2)
const wanted = (slug) => !only.length || only.includes(slug)
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' })

const small = (png) => sharp(png).resize(96, 40, { fit: 'fill' }).removeAlpha().raw().toBuffer()
const difference = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length

// The component on its own, 1200×462
async function picture({ slug, category }) {
  const shot = shots[slug] ?? {}
  const scale = shot.zoom ?? zoom[category] ?? 1
  const [w, h] = [1200 / scale, 462 / scale]
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: scale })
  const page = await context.newPage()
  await page.route('**/api/**', (route) => route.fulfill({ json: {} }))
  await page.goto(`${BASE}/lab/${slug}`, { waitUntil: 'domcontentloaded' })
  await page.locator('.lab-detail-preview .ink-stage').waitFor()
  await page.addStyleTag({
    content: `.lab-detail-preview{position:fixed!important;inset:0 auto auto 0!important;width:${w}px!important;height:${h}px!important;border:0!important;border-radius:0!important;z-index:99999!important}
      .preview-tools,.direct-chat,[aria-label^="Go to page"]{display:none!important}`,
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1300)
  const take = () => page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })
  const mode = shot.do ?? (category === 'Transitions' ? 'switch' : null)
  const target = page.locator('.lab-detail-preview .ink-stage button').first()
  const box = ((await target.count()) && !['scroll', 'switch'].includes(mode) && (await target.boundingBox())) || { x: 0, y: 0, width: w, height: h }
  if (mode) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 })
  if (mode === 'click') await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  if (mode === 'hold') await page.mouse.down()
  if (mode === 'scroll') await page.mouse.wheel(0, shot.by)
  let png
  if (mode === 'switch') {
    // Take a row of pictures and keep the one least like either page
    const row = [await take()]
    await page.mouse.wheel(0, 120)
    for (const until = Date.now() + 2200; Date.now() < until; ) row.push(await take())
    const tiny = await Promise.all(row.map(small))
    const score = tiny.map((t) => Math.min(difference(t, tiny[0]), difference(t, tiny.at(-1))))
    let pick = score.indexOf(Math.max(...score))
    if (shot.at) {
      const from = tiny.findIndex((t) => difference(t, tiny[0]) > 1)
      const to = tiny.findLastIndex((t) => difference(t, tiny.at(-1)) > 1)
      pick = Math.round(from + (to - from) * shot.at)
    }
    png = row[pick]
  } else {
    await page.waitForTimeout(shot.wait ?? 500)
    png = await take()
  }
  await context.close()
  await writeFile(path.join(cache, `${slug}.png`), await sharp(png).resize(1200, 462, { fit: 'cover' }).png().toBuffer())
}

const uri = async (slug) => `data:image/png;base64,${(await readFile(path.join(cache, `${slug}.png`))).toString('base64')}`
const shell = (style, body) => `<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:ROND,wght@0..100,100..1000&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#f8f4ee;color:#1a0e08;font-family:"Google Sans Flex",Arial,sans-serif;letter-spacing:-.01em;${style}}
.site{font-size:26px;font-weight:600;color:#c2410c}.sub{color:#6b5a4d}</style><body>${body}</body>`

const single = async (item) => {
  const name = searchText[item.slug]?.[0] ?? item.name
  return shell('', `<div style="height:462px;background:url(${await uri(item.slug)}) center/cover"></div>
<div style="height:168px;padding:0 48px;display:flex;align-items:center;justify-content:space-between"><div><div style="font-size:58px;font-weight:700;letter-spacing:-.035em;line-height:1.1">${name}</div><div class="sub" style="font-size:27px;margin-top:4px">${item.sourceUrl ? 'Live React demo' : 'Free React + Tailwind component'}</div></div><div class="site">sushant.coneiz.com</div></div>`)
}
const group = async (slugs, title, line, columns = 2) => {
  const tiles = await Promise.all(slugs.map(async (slug, i) => `<div style="border-radius:18px;box-shadow:0 0 0 1px #e6dccf;background:url(${await uri(slug)}) center/cover;${columns === 2 && slugs.length === 3 && i === 0 ? 'grid-column:span 2' : ''}"></div>`))
  return shell('display:flex;', `<div style="width:520px;padding:46px 0 44px 48px;display:flex;flex-direction:column;justify-content:space-between"><div style="font-size:26px;font-weight:600">Sushant Sharma</div><div><div style="font-size:72px;font-weight:700;letter-spacing:-.045em;line-height:1">${title}</div><div class="sub" style="font-size:28px;margin-top:22px;line-height:1.3">${line}</div></div><div class="site">sushant.coneiz.com</div></div>
<div style="flex:1;padding:24px 24px 24px 40px;display:grid;grid-template-columns:repeat(${columns},1fr);grid-auto-rows:1fr;gap:14px">${tiles.join('')}</div>`)
}
async function save(name, html) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  const png = await page.screenshot()
  await writeFile(path.join(out, `${name}.jpg`), await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer())
  await page.close()
}

// Four at a time
async function each(list, work) {
  const queue = [...list]
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let item; (item = queue.shift()); ) {
      try { await work(item) } catch (error) { console.error(item.slug ?? item[0], error.message.split('\n')[0]); process.exitCode = 1 }
    }
  }))
}
const items = components.filter((c) => wanted(c.slug))
await each(items, async (item) => { await picture(item); await save(item.slug, await single(item)) })
await each(Object.entries(groups).filter(([c]) => wanted(labCategories[c].slug)), async ([category, slugs]) =>
  save(labCategories[category].slug, await group(slugs, labCategories[category].heading, 'Free components with live demos', inRows.includes(category) ? 1 : 2)))
if (wanted('lab')) await save('lab', await group(labGroup, 'Animated React components', 'Free to copy, for Tailwind CSS'))
await browser.close()
console.log(`Share images: ${items.length} components`)
