// The Lab's catalogue: every component, its live demo and its usage snippet.
// To add a component: create src/registry/components/<slug>.tsx,
// then add an entry to the matching file in src/registry/catalog/.

import showcase from './catalog/showcase.jsx'
import licensedAdditions from './catalog/licensed-additions.jsx'
import newInteractions from './catalog/new-interactions.jsx'
import lightStudies from './catalog/light-studies.jsx'
import transitions from './catalog/transitions.jsx'
import buttons from './catalog/buttons.jsx'
import backgrounds from './catalog/backgrounds.jsx'
import text from './catalog/text.jsx'
import cards from './catalog/cards.jsx'
import elements from './catalog/elements.jsx'
import loaders from './catalog/loaders.jsx'
import footers from './catalog/footers.jsx'
// Templates are built (see ./catalog/templates.jsx) but not published yet
import scenes from './catalog/scenes.jsx'
import { defaultsOf, indent } from './controls.js'
import { labCodeNotice, licenseFor } from '../data/labLicenses.js'
import { inspirationFor } from '../data/inspirations.js'

// Categories A→Z, and components A→Z inside each category
export const components = [
  ...licensedAdditions,
  ...newInteractions,
  ...showcase,
  ...backgrounds,
  ...lightStudies,
  ...buttons,
  ...cards,
  ...elements,
  ...footers,
  ...scenes,
  ...loaders,
  ...text,
  ...transitions,
].sort(
  (a, b) =>
    a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
)

export const categories = [...new Set(components.map((c) => c.category))]

// Categories announced but still empty, shown with a "coming soon" state
export const comingSoon = ['Templates']
export const allCategories = [...categories, ...comingSoon].sort()

// slug -> PascalCase component name, e.g. "shimmer-button" -> "ShimmerButton"
export const componentName = (slug) =>
  slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())

export const getComponent = (slug) => components.find((c) => c.slug === slug)

// Four neighbours for the end of a component page: the next ones in the same
// category, then the closest category when there are too few. Going round in
// order means every component gets linked equally often.
const nearby = { Scenes: 'Transitions', Footers: 'Text', Devices: 'Cards', Galleries: 'Cards' }
export const relatedTo = (item) => {
  const same = components.filter((c) => c.category === item.category)
  const at = same.indexOf(item)
  const next = [...same.slice(at + 1), ...same.slice(0, at)]
  const others = components.filter((c) => c.category === nearby[item.category])
  return [...next, ...others].slice(0, 4)
}

// Exact source of each component, loaded on demand (see scripts/source-plugin.js).
// Liquid Drag is left out: its licence covers showing it, not handing out the code.
const tsxSources = import.meta.glob(
  [
    './components/*.tsx',
    '!./components/manga-ui.tsx',
    '!./components/liquid-drag.tsx',
  ],
  {
    query: '?tsx-src',
    import: 'default',
  },
)
const jsxSources = import.meta.glob(
  [
    './components/*.tsx',
    '!./components/manga-ui.tsx',
    '!./components/liquid-drag.tsx',
  ],
  {
    query: '?jsx-src',
    import: 'default',
  },
)

export async function loadSource(slug, lang) {
  const item = getComponent(slug)
  if (item?.sourceUrl) return '// Source and installation: ' + item.sourceUrl
  const source = await (lang === 'tsx' ? tsxSources : jsxSources)[`./components/${slug}.tsx`]()
  const rights = licenseFor(slug)
  const credit = inspirationFor(slug)
  const attribution = [
    `// ${item.name} · ${rights.kind} · ${rights.author}`,
    `// Licence: ${rights.license} (${rights.url.startsWith('/') ? 'https://sushant.coneiz.com' + rights.url : rights.url})`,
    credit.url && `// ${rights.kind === 'Adapted source' ? 'Original component' : 'Visual reference'}: ${credit.url}`,
    rights.source && `// Upstream source: ${rights.source}`,
    rights.dependency && `// Dependency: ${rights.dependency} (${rights.dependencyUrl})`,
  ].filter(Boolean).join('\n')
  return `${attribution}\n${rights.kind === 'Lab implementation' ? `/*\n${labCodeNotice}\n*/\n` : ''}\n${source}`
}

// The Usage tab: an import plus an example built from the current prop values
export const usageSnippet = (item, values = defaultsOf(item.controls)) => {
  const usage =
    typeof item.usage === 'function' ? item.usage(values) : item.usage
  const importLine =
    item.importLine ??
    `import ${componentName(item.slug)} from '@/components/ui/${item.slug}'`
  return `${importLine}\n\nexport default function Example() {\n  return (\n${indent(usage, 4)}\n  )\n}\n`
}
