import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import CodeBlock from '../components/CodeBlock.jsx'
import ControlsPanel from '../components/ControlsPanel.jsx'
import LabSidebar from '../components/LabSidebar.jsx'
import Modal from '../components/Modal.jsx'
import { Stage } from '../components/Preview.jsx'
import { components, getComponent, loadSource, relatedTo, usageSnippet, componentName } from '../registry/index.jsx'
import { defaultsOf } from '../registry/controls.js'
import { inspirationFor } from '../data/inspirations.js'
import { licenseFor } from '../data/labLicenses.js'
import { categoryFromSlug, categoryPath, labCategories } from '../data/labCategories.js'
import LabIndex from './LabIndex.jsx'
import './LabComponent.css'

export default function LabComponent() {
  const { slug } = useParams()
  const category = categoryFromSlug(slug)
  if (category) return <LabIndex key={slug} pageCategory={category} />
  const item = getComponent(slug)
  return item ? <ComponentView key={slug} item={item} /> : <Navigate to="/lab" replace />
}

function ComponentView({ item }) {
  const defaults = useMemo(() => defaultsOf(item.controls), [item])
  const [values, setValues] = useState(defaults)
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('lab-lang') || 'tsx' } catch { return 'tsx' } })
  const [tab, setTab] = useState('usage')
  const [source, setSource] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [replay, setReplay] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const copyMenu = useRef(null)
  const index = components.indexOf(item)
  const previous = components[(index - 1 + components.length) % components.length]
  const next = components[(index + 1) % components.length]
  const credit = inspirationFor(item.slug)
  const rights = licenseFor(item.slug)
  const usage = usageSnippet(item, values)
  const filename = tab === 'usage' ? `example.${lang}` : `${item.slug}.${lang}`
  const install = item.install ?? `npx shadcn@latest add @react-bits/${componentName(item.slug)}-${lang === 'tsx' ? 'TS' : 'JS'}-TW`

  useEffect(() => {
    let active = true
    setSource(''); setError('')
    if (!item.sourceUrl) loadSource(item.slug, lang).then(code => { if (active) setSource(code) }).catch(() => { if (active) setError('Source could not load. Please refresh and try again.') })
    try { localStorage.setItem('lab-lang', lang) } catch {}
    return () => { active = false }
  }, [item, lang])

  useEffect(() => {
    if (!fullscreen) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const close = event => { if (event.key === 'Escape') setFullscreen(false) }
    window.addEventListener('keydown', close)
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', close) }
  }, [fullscreen])

  async function copy(asPrompt = false) {
    try {
      let fullSource = source
      if (!item.sourceUrl && !fullSource) fullSource = await loadSource(item.slug, lang)
      const code = tab === 'usage' ? usage : fullSource
      const prompt = [
        `Add the ${item.name} component to my React project. Inspect the existing project first and adapt this component to its design tokens and layout. Preserve accessibility, responsive behavior, and reduced-motion preferences.`,
        'The example uses React and Tailwind CSS v4. Check the code for any additional setup. Keep the component in its own file and fix import paths for my project. Preserve all copyright, licence and attribution notices. Use your own licensed demo images.',
        item.sourceUrl ? `Get the original component from ${item.sourceUrl}. Follow its license and installation instructions. Registry command: ${install}` : `Create components/ui/${item.slug}.${lang} using this complete source:\n\n\`\`\`${lang}\n${fullSource}\n\`\`\``,
        `Use these current customized props:\n\n\`\`\`${lang}\n${usage}\n\`\`\``,
        'Integrate it where appropriate, explain the files changed, and verify the result locally on desktop and mobile.'
      ].join('\n\n')
      await navigator.clipboard.writeText(asPrompt ? prompt : code)
      setStatus(asPrompt ? 'AI prompt copied' : 'Code copied')
      if (copyMenu.current) copyMenu.current.open = false
    } catch { setStatus('Copy failed. Select the code and copy it manually.') }
  }

  return <div className="lab-document">
    <div>
      <main className="lab-document__main">
        <header className="lab-document__heading">
          <Link to="/lab" className="detail-button">← Back to Lab</Link>
          <div className="lab-document__navigation"><button className="detail-button lg:hidden" onClick={() => setDrawer(true)}>All components</button><Link className="detail-button" to={`/lab/${previous.slug}`} aria-label={`Previous: ${previous.name}`}>←</Link><Link className="detail-button" to={`/lab/${next.slug}`} aria-label={`Next: ${next.name}`}>→</Link></div>
          <p className="lab-document__category"><Link to="/lab">Lab</Link> / <Link to={categoryPath(item.category)}>{item.category}</Link></p><h1>{item.name}</h1><p>{item.description}</p>
          <p className="lab-document__credit">{credit.url ? <>{rights.kind === 'Adapted source' ? 'Adapted from ' : 'Visual reference: '}<a href={credit.url} target="_blank" rel="noreferrer">{credit.name} ↗</a></> : credit.name}</p>
          <p className="lab-document__credit">{rights.kind} by {rights.author} · <a href={rights.url} target="_blank" rel="noreferrer">{rights.license} licence ↗</a>{rights.source && <> · <a href={rights.source} target="_blank" rel="noreferrer">Upstream source ↗</a></>}{rights.dependency && <> · <a href={rights.dependencyUrl} target="_blank" rel="noreferrer">{rights.dependency} ↗</a></>}{' · '}<a href="/lab-licenses.txt" target="_blank" rel="noreferrer">Notices & media credits ↗</a></p>
          {item.moreButtons && <p className="lab-document__credit">For more buttons like this, visit <a href={credit.url} target="_blank" rel="noreferrer">the full Codrops collection ↗</a>.</p>}
        </header>

        <section className="detail-section" aria-labelledby="preview-title"><h2 id="preview-title">Preview</h2>
          <div className={fullscreen ? 'lab-detail-preview lab-detail-preview--fullscreen' : 'lab-detail-preview'}>
            <Stage key={`${replay}-${JSON.stringify(values)}`} item={item} props={values} />
            <div className="preview-tools"><button onClick={() => setReplay(value => value + 1)}>↻ Replay</button>{item.fullPage && <Link to={item.fullPage}>Open full page ↗</Link>}<button onClick={() => setFullscreen(!fullscreen)}>{fullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen ↗'}</button></div>
          </div>
        </section>

        <section className="detail-section" aria-labelledby="customize-title"><h2 id="customize-title">Customize</h2>
          {Object.keys(item.controls ?? {}).length ? <div className="detail-controls"><ControlsPanel layout="grid" controls={item.controls} values={values} changed={JSON.stringify(values) !== JSON.stringify(defaults)} onChange={(key, value) => { setValues(old => ({ ...old, [key]: value })); setTab('usage') }} onReset={() => setValues(defaults)} /></div> : <p>This component is ready to use. Edit its source to make further changes.</p>}
        </section>

        <section className="detail-section" aria-labelledby="code-title"><h2 id="code-title">Code</h2>
          <div className="detail-code ink-stage">
            <div className="detail-code__toolbar"><div className="detail-tabs"><button aria-pressed={tab === 'usage'} onClick={() => setTab('usage')}>Usage</button>{item.sourceUrl ? <a href={item.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a> : <button aria-pressed={tab === 'code'} onClick={() => setTab('code')}>Code</button>}</div>
              <div className="detail-tabs">{['tsx','jsx'].map(value => <button key={value} aria-pressed={lang === value} onClick={() => setLang(value)}>{value.toUpperCase()}</button>)}</div>
              <div className="detail-copy"><button onClick={() => copy()}>Copy</button><details ref={copyMenu}><summary aria-label="More copy options">⌄</summary><div><button onClick={() => copy(true)}>Copy prompt for AI</button></div></details></div>
            </div>
            <div className="detail-code__filename">{filename}<span aria-live="polite">{status}</span></div>
            <div className="detail-code__scroll" tabIndex="0" aria-label="Scrollable component code">{tab === 'usage' || source ? <CodeBlock code={tab === 'usage' ? usage : source} language={lang} /> : <p className="p-5">{error || 'Loading source…'}</p>}</div>
          </div>
        </section>

        <section className="detail-section detail-steps" aria-labelledby="setup-title"><h2 id="setup-title">How to use it</h2><ol>
          <li><h3>Prepare your project</h3><p>Use a React project with Tailwind CSS v4 configured.</p>{item.dependency && <code>npm install {item.dependency}</code>}</li>
          <li><h3>{item.sourceUrl ? 'Install the original component' : 'Add the component file'}</h3>{item.sourceUrl ? <><p>Follow the <a href={item.sourceUrl} target="_blank" rel="noreferrer">official source and license ↗</a>, including its dependencies.</p><code>{install}</code></> : <p>Choose TSX or JSX, open the Code tab, and save the source as <code>components/ui/{item.slug}.{lang}</code>. Keep any included styles with the component.</p>}</li>
          <li><h3>Import it and use your props</h3><p>Copy the Usage example into your page. Update the import path to match your project. Customization changes are included in that example. Give backgrounds a container with an explicit height. Keep the licence notices and use images you have permission to reuse.</p></li>
          <li><h3>Working with an AI assistant?</h3><p>Open the dropdown next to Copy and choose “Copy prompt for AI”. It includes the current usage, setup instructions, and the complete component code—or the official source link for upstream components.</p></li>
        </ol></section>

        <section className="detail-section" aria-labelledby="related-title"><h2 id="related-title">Related components</h2>
          <ul className="detail-related">{relatedTo(item).map(entry => <li key={entry.slug}><Link to={`/lab/${entry.slug}`}><strong>{entry.name}</strong><span>{entry.description}</span></Link></li>)}</ul>
          <p className="detail-related__all"><Link to={categoryPath(item.category)}>All {labCategories[item.category].heading.replace(/^Animated/, 'animated')}</Link></p>
        </section>
      </main>
    </div>
    {drawer && <Modal title="Browse components" onClose={() => setDrawer(false)}><LabSidebar onNavigate={() => setDrawer(false)} /></Modal>}
  </div>
}
