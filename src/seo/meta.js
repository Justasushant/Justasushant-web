// SEO for every page lives here. The app uses it to update the <head> as you
// navigate, and the build (scripts/seo-build.mjs) uses the same data to write
// a static HTML file per page, plus the sitemap, robots.txt and llms.txt.
import { site } from '../data/site.js'
import { licenseFor } from '../data/labLicenses.js'
import { inspirationFor } from '../data/inspirations.js'
import { categoryFromSlug, categoryPath, labCategories } from '../data/labCategories.js'
import { addedOn, updatedOn } from '../data/changelog.js'
import { searchText } from './search.js'
import { categories, components, getComponent } from '../registry/index.jsx'

// Set VITE_SITE_URL (e.g. in .env) if the site moves to another domain
export const SITE_URL = (import.meta.env?.VITE_SITE_URL || 'https://sushant.coneiz.com').replace(/\/+$/, '')
export const SITE_NAME = `${site.name} · UI Lab`
export const OG_IMAGE = '/og-sushant-orange-v4.png'

const count = components.length

// Share images are made by scripts/make-og.mjs, one per Lab page
const labImage = (slug) => `/og/${slug}.jpg`
const newest = (items) => items.map((c) => updatedOn(c.slug)).sort().at(-1)

// How each Lab category reads in a sentence ("a free React loader")
const categoryNoun = Object.fromEntries(
  Object.entries(labCategories).map(([category, { noun }]) => [category, noun]),
)

const baseKeywords = [
  'Sushant Sharma',
  'frontend developer',
  'React developer',
  'UI engineer',
  'CONEIZ Enterprises',
  'React UI components',
  'Tailwind CSS components',
  'free UI components',
  'copy paste components',
  'TSX components',
  'JSX components',
]

export const absoluteUrl = (path = '/') => `${SITE_URL}${path === '/' ? '/' : path}`

// Search snippets cut off around 155-160 characters, so stop at a word before that
const clip = (text, max = 158) => {
  if (text.length <= max) return text
  return `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[\s,.;:]+$/, '')}…`
}

const person = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: site.name,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  url: absoluteUrl('/'),
  image: absoluteUrl('/images/sushant-avatar.webp'),
  worksFor: { '@id': `${SITE_URL}/#organization` },
  knowsAbout: ['React', 'Tailwind CSS', 'TypeScript', 'JavaScript', 'UI design', 'Web animation'],
  sameAs: [...site.socials.filter(s => s.url).map(s => s.url), ...site.instagram.map(profile => profile.url), site.discord],
}

const organization = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: site.company,
  url: site.companyUrl,
  logo: absoluteUrl(site.companyLogo),
  founder: { '@id': `${SITE_URL}/#person` },
}

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: absoluteUrl('/'),
  name: SITE_NAME,
  inLanguage: 'en',
  publisher: { '@id': `${SITE_URL}/#person` },
}

const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absoluteUrl(path),
  })),
})

const homeMeta = () => ({
  path: '/',
  title: `${site.name} — Frontend Developer & UI Lab`,
  description: clip(
    `${site.name}, frontend developer and co-founder of ${site.company}. Explore his work and ${count} curated React and Tailwind UI experiments.`,
  ),
  keywords: [...baseKeywords, 'portfolio', 'React portfolio', 'web developer India'],
  type: 'profile',
  priority: 1,
  changefreq: 'weekly',
  jsonLd: [website, person, organization, { '@type': 'ProfilePage', '@id': `${SITE_URL}/#profile`, url: absoluteUrl('/'), name: site.name, isPartOf: { '@id': website['@id'] }, mainEntity: { '@id': person['@id'] } }],
})

const labMeta = () => ({
  path: '/lab',
  title: `${count} Free Animated React Components for Tailwind CSS`,
  description:
    'Copy-paste animated React components for Tailwind CSS: backgrounds, buttons, text animations, loaders and page transitions. Live demos, TSX and JSX.',
  image: labImage('lab'),
  imageAlt: `A grid of animated React components from ${site.name}'s Lab`,
  lastmod: newest(components),
  keywords: [
    ...baseKeywords,
    'React component library',
    'Tailwind UI components free',
    'animated React components',
    'React animation components',
    'shadcn alternative',
    ...categories.map((c) => `React ${categoryNoun[c]} components`),
  ],
  type: 'website',
  priority: 0.9,
  changefreq: 'weekly',
  jsonLd: [
    {
      '@type': 'CollectionPage',
      url: absoluteUrl('/lab'),
      name: `${site.name}'s UI Lab`,
      description: `${count} free React and Tailwind CSS UI components.`,
      isPartOf: { '@id': website['@id'] },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: count,
        itemListElement: components.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          url: absoluteUrl(`/lab/${c.slug}`),
        })),
      },
    },
    breadcrumbs([
      ['Home', '/'],
      ['Lab', '/lab'],
    ]),
  ],
})

// One page per category, e.g. /lab/page-transitions
const categoryMeta = (category) => {
  const { heading, intro, noun, title, description } = labCategories[category]
  const items = components.filter((c) => c.category === category)
  const path = categoryPath(category)
  return {
    path,
    // "18 React Page Transitions", but no number where it would look thin
    title: items.length > 5 ? `${items.length} ${title}` : title,
    description,
    image: labImage(labCategories[category].slug),
    imageAlt: `${heading}: previews from ${site.name}'s Lab`,
    lastmod: newest(items),
    keywords: [heading, `React ${noun}`, `Tailwind ${noun}`, `free React ${noun} components`, ...items.map((c) => c.name)],
    type: 'website',
    priority: 0.8,
    changefreq: 'weekly',
    category,
    jsonLd: [
      {
        '@type': 'CollectionPage',
        url: absoluteUrl(path),
        name: heading,
        description: intro,
        isPartOf: { '@id': website['@id'] },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: items.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            url: absoluteUrl(`/lab/${c.slug}`),
          })),
        },
      },
      breadcrumbs([
        ['Home', '/'],
        ['Lab', '/lab'],
        [heading, path],
      ]),
    ],
  }
}

const componentMeta = (item) => {
  const rights = licenseFor(item.slug)
  const credit = inspirationFor(item.slug)
  const noun = categoryNoun[item.category] ?? 'component'
  const [name, title, summary] = searchText[item.slug] ?? [item.name, `${item.name}: Free React ${noun}`, item.description]
  const lower = name.toLowerCase()
  return {
    path: `/lab/${item.slug}`,
    title,
    image: labImage(item.slug),
    imageAlt: `${name}, a React ${noun} from ${site.name}'s Lab`,
    lastmod: updatedOn(item.slug),
    // The longest second sentence that still fits in a search snippet
    description:
      (item.sourceUrl
        ? ['Live demo with a link to the original component.', 'Live demo.']
        : item.dependency
        ? ['Live demo with free TSX and JSX code.', 'Free TSX and JSX code.']
        : ['Live demo, free TSX and JSX code, no extra packages.', 'Live demo with free TSX and JSX code.', 'Free TSX and JSX code.']
      )
        .map((suffix) => `${summary} ${suffix}`)
        .find((text) => text.length <= 155) ?? clip(summary),
    keywords: [
      ...new Set([item.name, name]),
      `React ${lower}`,
      `${lower} component`,
      `Tailwind ${lower}`,
      `React ${noun} component`,
      `Tailwind CSS ${noun}`,
      `animated ${noun} React`,
      `${lower} TSX`,
      `${lower} JSX`,
      'free React components',
      'copy paste UI components',
      site.name,
    ],
    type: 'website',
    priority: 0.7,
    changefreq: 'monthly',
    jsonLd: [
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${absoluteUrl(`/lab/${item.slug}`)}#source`,
        name: item.name,
        ...(name !== item.name ? { alternateName: name } : {}),
        description: item.description,
        image: absoluteUrl(labImage(item.slug)),
        datePublished: addedOn(item.slug),
        dateModified: updatedOn(item.slug),
        ...(item.sourceUrl ? {} : { codeSampleType: 'full solution' }),
        url: absoluteUrl(`/lab/${item.slug}`),
        mainEntityOfPage: absoluteUrl(`/lab/${item.slug}`),
        programmingLanguage: ['TypeScript', 'JavaScript'],
        runtimePlatform: 'React',
        keywords: `${item.category}, React, Tailwind CSS, TSX, JSX`,
        isAccessibleForFree: true,
        author: rights.kind === 'Adapted source' ? { '@type': 'Person', name: rights.author } : { '@id': person['@id'] },
        publisher: { '@id': person['@id'] },
        license: rights.url.startsWith('/') ? absoluteUrl(rights.url) : rights.url,
        ...((rights.source || credit.url) ? { isBasedOn: rights.source || credit.url } : {}),
        isPartOf: { '@id': website['@id'] },
      },
      breadcrumbs([
        ['Home', '/'],
        ['Lab', '/lab'],
        [labCategories[item.category]?.heading ?? item.category, categoryPath(item.category)],
        [item.name, `/lab/${item.slug}`],
      ]),
    ],
  }
}

const projectsMeta = () => ({
  path: '/projects',
  title: `Projects: Listen Together | ${site.name}`,
  description: clip(
    `Projects by ${site.name}: Listen Together, a Chrome extension for listening to music with friends in sync.`,
  ),
  keywords: [...baseKeywords, 'projects', 'Listen Together', 'Chrome extension', 'GitHub projects'],
  type: 'website',
  priority: 0.8,
  changefreq: 'monthly',
  jsonLd: [
    {
      '@type': 'WebPage',
      url: absoluteUrl('/projects'),
      name: 'Projects',
      isPartOf: { '@id': website['@id'] },
    },
    breadcrumbs([
      ['Home', '/'],
      ['Projects', '/projects'],
    ]),
  ],
})

export const notFoundMeta = (path = '/404') => ({
  path,
  title: `Page not found | ${site.name}`,
  description: 'This page does not exist. Head back to the home page or browse the UI component Lab.',
  keywords: baseKeywords,
  type: 'website',
  noindex: true,
  jsonLd: [],
})

// The metadata for whatever page is at `pathname`
export function metaFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return homeMeta()
  if (path === '/lab') return labMeta()
  if (path === '/projects' || path === '/open-source') return projectsMeta()
  // A template's full-page view shares its Lab page's metadata (and canonical URL)
  const match = path.match(/^\/lab\/([\w-]+)$/) || path.match(/^\/templates\/([\w-]+)$/)
  const category = match && categoryFromSlug(match[1])
  if (category) return categoryMeta(category)
  const item = match && getComponent(match[1])
  return item ? componentMeta(item) : notFoundMeta(path)
}

// Every page that should be in the sitemap
export function allPages() {
  return [homeMeta(), labMeta(), ...categories.map(categoryMeta), ...components.map(componentMeta), projectsMeta()]
}

export const baseSchema = [website, person, organization]
