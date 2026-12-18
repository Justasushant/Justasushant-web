import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve('dist')
const sitemap = await readFile(path.join(root,'sitemap.xml'),'utf8')
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
assert(urls.length > 100, 'Sitemap should include the full published component catalog')
const titles = new Set(), descriptions = new Set()
for (const url of urls) {
  const route = new URL(url).pathname
  const html = await readFile(path.join(root,route,'index.html'),'utf8')
  assert.equal([...html.matchAll(/<title>/g)].length,1,`${route}: one title`)
  assert.equal([...html.matchAll(/rel="canonical"/g)].length,1,`${route}: one canonical`)
  assert(html.includes(`rel="canonical" href="${url}"`),`${route}: canonical agrees with sitemap`)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  const description = html.match(/name="description" content="([^"]*)"/)?.[1]
  assert(title && description,`${route}: title and description exist`)
  assert(!titles.has(title),`${route}: title is unique`); titles.add(title)
  assert(!descriptions.has(description),`${route}: description is unique`); descriptions.add(description)
  assert.equal([...html.matchAll(/<h1[ >]/g)].length,1,`${route}: one visible static H1`)
  assert(!html.includes('content="noindex'),`${route}: indexable`)
  const image = html.match(/property="og:image" content="([^"]*)"/)?.[1]
  assert(image?.includes('og-sushant-orange-v4.png'),`${route}: new social image`)
  await access(path.join(root,new URL(image).pathname))
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1])
  assert(schema['@graph'].some(node => node['@type']==='Person'),`${route}: person schema resolves`)
  for (const match of html.matchAll(/href="(\/[^"#]*)/g)) {
    const target = new URL(match[1].replaceAll('&amp;','&'),url)
    if (path.extname(target.pathname)) await access(path.join(root,target.pathname))
    else await access(path.join(root,target.pathname,'index.html'))
  }
}
const missing = await readFile(path.join(root,'404.html'),'utf8')
assert(missing.includes('noindex, follow'),'404 must be noindex')
const robots = await readFile(path.join(root,'robots.txt'),'utf8')
assert(robots.includes('Sitemap: https://sushant.coneiz.com/sitemap.xml'),'Robots advertises production sitemap')
const image = await sharp(path.join(root,'og-sushant-orange-v4.png')).metadata()
assert.equal(image.width,1200); assert.equal(image.height,630)
console.log(`SEO verified: ${urls.length} pages; unique metadata, visible content, canonicals, schema, internal links, sitemap, robots and 1200×630 social image.`)
