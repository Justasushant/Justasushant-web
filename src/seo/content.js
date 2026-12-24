import { site, featured } from '../data/site.js'
import { allCategories, components, getComponent, usageSnippet } from '../registry/index.jsx'
import { inspirationFor } from '../data/inspirations.js'
import { licenseFor } from '../data/labLicenses.js'
import { categoryPath, labCategories } from '../data/labCategories.js'
import { games } from '../data/games.js'
import { escapeHtml as e } from './head.js'

const link = (label, path) => `<a href="${e(path)}">${e(label)}</a>`
const card = item => `<article><h3>${link(item.name, `/lab/${item.slug}`)}</h3><p>${e(item.description)}</p></article>`
const nav = `<nav aria-label="Main navigation">${link(site.name, '/')}<div>${link('About', '/#about')}${link('Lab', '/lab')}${link('Projects', '/projects')}${link('Contact', '/#contact')}</div></nav>`

// Visible, equivalent page content in the initial response. React enhances/replaces
// this markup after loading; no user-agent detection or crawler-only content.
export function renderStaticContent(meta) {
  const item = getComponent(meta.path.split('/')[2])
  let content
  if (meta.path === '/') {
    content = `<header class="seo-home"><div><p>Frontend developer · Co-founder, CONEIZ Enterprises</p><h1>Sushant Sharma</h1><p>${e(site.tagline)}</p>${link('Explore the Lab', '/lab')}</div><picture><source media="(max-width: 640px)" srcset="/images/sushant-avatar-mobile.webp"/><img src="/images/sushant-avatar.webp" width="420" height="420" alt="Illustrated portrait of Sushant Sharma" fetchpriority="high"/></picture></header>
    <section id="about"><h2>A little about me.</h2>${site.about.map(text => `<p>${e(text)}</p>`).join('')}<h3>Education</h3><p>${e(site.education.degree)} · ${e(site.education.institution)} · ${e(site.education.status)}</p><h3>Outside work</h3><p>I listen to music, play badminton and video games, and have watched over 70 anime.</p><h3>Skills &amp; tools</h3><p>${e(site.stack.join(', '))}</p></section>
    <section id="lab"><h2>Live components, ready to copy.</h2><p>${e(site.labNote)}</p><div class="seo-grid">${featured.map(getComponent).filter(Boolean).map(card).join('')}</div>${link('Browse all components', '/lab')}</section><section><h2>I also like video games.</h2><p>${e(games.map(game => game.name).join(', '))}. Assassin’s Creed is my favourite franchise.</p></section>
    <section id="contact"><h2>Have a project in mind?</h2><p>Send me what you’re working on.</p><p>${link(site.email, `mailto:${site.email}`)} · ${link('WhatsApp', site.whatsapp.link)} · ${link('Discord', site.discord)}</p><p>${site.instagram.map(profile => link(`Instagram — ${profile.label}: @${profile.handle}`, profile.url)).join(' · ')}</p></section>`
  } else if (meta.path === '/lab') {
    content = `<h1>The Lab</h1><p>Page transitions, buttons, backgrounds, text effects, cards, loaders and more. React and Tailwind CSS experiments with live previews and customization.</p><p>${e(site.labNote)}</p>${allCategories.map(category => { const items = components.filter(item => item.category === category); return `<section><h2>${items.length ? link(category, categoryPath(category)) : e(category)} <small>${items.length}</small></h2>${items.length ? `<div class="seo-grid">${items.map(card).join('')}</div>` : '<p>Coming soon.</p>'}</section>` }).join('')}`
  } else if (meta.category) {
    const { heading, intro } = labCategories[meta.category]
    content = `<p>${link('Home', '/')} / ${link('Lab', '/lab')}</p><h1>${e(heading)}</h1><p>${e(intro)}</p><div class="seo-grid">${components.filter(entry => entry.category === meta.category).map(card).join('')}</div>`
  } else if (item && meta.path.startsWith('/lab/')) {
    const credit = inspirationFor(item.slug)
    const rights = licenseFor(item.slug)
    content = `<p>${link('Home', '/')} / ${link('Lab', '/lab')} / ${link(item.category, categoryPath(item.category))}</p><h1>${e(item.name)}</h1><p>${e(item.description)}</p><p>${credit.url ? `${rights.kind === 'Adapted source' ? 'Adapted from ' : 'Visual reference: '}${link(credit.name, credit.url)}` : e(credit.name)}. ${e(rights.kind)} by ${e(rights.author)}. ${link(rights.license + ' licence', rights.url)}. ${rights.source ? link('Upstream source', rights.source) : ''} ${rights.dependency ? link(rights.dependency, rights.dependencyUrl) : ''} ${link('Notices and media credits', '/lab-licenses.txt')}.</p><section><h2>Preview</h2><p>Enable JavaScript to try the interactive ${e(item.name)} preview and customize its props.</p></section><section><h2>Usage</h2><pre><code>${e(usageSnippet(item))}</code></pre></section><section><h2>How to use it</h2><ol><li>Prepare a React project with Tailwind CSS v4.</li><li>${item.sourceUrl ? `Install from the ${link('official source', item.sourceUrl)} and follow its license and dependency instructions.` : 'Enable JavaScript to open the full component code, then save it in your project.'}</li><li>Import the component using the example above and adapt the props to your design. Retain the licence notices and use licensed images.</li></ol></section>`
  } else if (meta.path === '/projects') {
    content = `<h1>Projects</h1><h2>Listen Together</h2><p>${e(meta.noscript.text)}</p>${meta.noscript.links.map(([label,url])=>link(label,url)).join(' · ')}`
  } else {
    content = `<h1>Page not found</h1><p>That page doesn’t exist, or it moved.</p><p>${link('Home', '/')} · ${link('Browse the Lab', '/lab')}</p>`
  }
  return `<div class="seo-document">${nav}<main>${content}</main><footer>${e(site.name)} · ${link(site.company, site.companyUrl)}</footer></div>`
}
