// Runs after `vite build`. Writes one HTML file per page with that page's own
// <head> (title, description, canonical, social tags, structured data) and the
// page itself, rendered by the app, so search engines, link previews and slow
// phones get everything before any JavaScript runs. Also writes sitemap.xml, robots.txt, llms.txt and 404.html.
//
// The page data comes from src/seo/meta.js, the same file the app uses.
import { execSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { createServer } from 'vite'

// Set before React loads, so it uses its faster production build
process.env.NODE_ENV = 'production'
const { createElement } = await import('react')
const { renderToString } = await import('react-dom/server')
const { StaticRouter } = await import('react-router')

const dist = path.resolve('dist')

// Load the app's SEO modules through Vite, so JSX/TSX imports just work
const vite = await createServer({
  configFile: false,
  mode: 'production',
  plugins: [react()],
  appType: 'custom',
  server: { middlewareMode: true },
  logLevel: 'error',
})

try {
  const { SITE_URL, absoluteUrl, allPages, notFoundMeta } = await vite.ssrLoadModule('/src/seo/meta.js')
  const { renderHead } = await vite.ssrLoadModule('/src/seo/head.js')
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')

  const template = await readFile(path.join(dist, 'index.html'), 'utf8')
  if (!template.includes('<!-- seo -->') || !template.includes('<!-- app -->')) {
    throw new Error('dist/index.html is missing the <!-- seo --> or <!-- app --> marker from index.html')
  }

  // Functions as replacements, because a page may contain "$&" and the like
  const pageHtml = (meta) =>
    template
      .replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, () => renderHead(meta))
      .replace('<!-- app -->', () =>
        renderToString(createElement(StaticRouter, { location: meta.path }, createElement(App))),
      )

  const pages = allPages()
  const warnings = []

  for (const meta of pages) {
    if (meta.title.length > 62) warnings.push(`title is ${meta.title.length} chars: ${meta.path}`)
    if (meta.description.length > 160) warnings.push(`description is ${meta.description.length} chars: ${meta.path}`)
    // /lab/flow-field -> dist/lab/flow-field/index.html
    const file = meta.path === '/' ? path.join(dist, 'index.html') : path.join(dist, meta.path, 'index.html')
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, pageHtml(meta))
  }

  await writeFile(path.join(dist, '404.html'), pageHtml(notFoundMeta('/404')))

  // Lab pages carry the date their components last changed; the others use the
  // last commit, so search engines only re-crawl when something changed
  let lastmod = new Date().toISOString().slice(0, 10)
  try {
    lastmod = execSync('git log -1 --format=%cs', { encoding: 'utf8' }).trim() || lastmod
  } catch {}

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
  .map(
    (p) => `  <url>
    <loc>${absoluteUrl(p.path)}</loc>
    <lastmod>${p.lastmod ?? lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority.toFixed(1)}</priority>${p.image ? `
    <image:image><image:loc>${absoluteUrl(p.image)}</image:loc></image:image>` : ''}
  </url>`,
  )
  .join('\n')}
</urlset>
`
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap)

  await writeFile(
    path.join(dist, 'robots.txt'),
    `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
  )

  // A plain-text map of the site for AI assistants and LLM crawlers
  const [home, lab, ...rest] = pages
  const categoryPages = rest.filter((p) => p.category)
  const componentPages = rest.filter((p) => p.path.startsWith('/lab/') && !p.category)
  const others = rest.filter((p) => !p.path.startsWith('/lab/'))
  await writeFile(
    path.join(dist, 'llms.txt'),
    `# ${home.title}

> ${home.description}

## Main pages

- [Home](${absoluteUrl(home.path)}): ${home.description}
- [Lab](${absoluteUrl(lab.path)}): ${lab.description}
${others.map((p) => `- [${p.title}](${absoluteUrl(p.path)}): ${p.description}`).join('\n')}

## Component categories

${categoryPages.map((p) => `- [${p.title}](${absoluteUrl(p.path)}): ${p.description}`).join('\n')}

## UI components

${componentPages.map((p) => `- [${p.title.split(':')[0]}](${absoluteUrl(p.path)}): ${p.description}`).join('\n')}
`,
  )

  console.log(`SEO: wrote ${pages.length} pages, 404.html, sitemap.xml, robots.txt and llms.txt for ${SITE_URL}`)
  if (warnings.length) console.warn(`SEO warnings:\n  ${warnings.join('\n  ')}`)
} finally {
  await vite.close()
}
