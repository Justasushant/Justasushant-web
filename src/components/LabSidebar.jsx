import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useSearchParams } from 'react-router'
import { allCategories, categories, comingSoon, components } from '../registry/index.jsx'
import Badge from './Badge.jsx'
import './LabSidebar.css'

function readCollapsed() {
  try { return new Set(JSON.parse(localStorage.getItem('lab-collapsed')) || []) } catch { return new Set() }
}
function Chevron({ open = false }) { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className={open ? 'is-open' : ''}><path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg> }

export default function LabSidebar({ onNavigate }) {
  const { pathname } = useLocation()
  const slug = pathname.split('/')[2]
  const activeCategory = components.find(item => item.slug === slug)?.category
  const list = useRef(null)
  const [collapsed, setCollapsed] = useState(() => { const next = readCollapsed(); if (activeCategory) next.delete(activeCategory); return next })
  const [params, setParams] = useSearchParams()
  const [local, setLocal] = useState(params.get('q') || '')
  const onIndex = pathname === '/lab' || pathname === '/lab/'
  const query = onIndex ? params.get('q') || '' : local
  const q = query.trim().toLowerCase()
  const allCollapsed = categories.every(category => collapsed.has(category))
  const resultCount = components.filter(item => !q || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)).length
  function setQuery(value) {
    setLocal(value)
    if (onIndex) setParams(previous => { const next = new URLSearchParams(previous); if (value) next.set('q', value); else next.delete('q'); return next }, { replace: true })
  }
  function save(next) {
    setCollapsed(next)
    try { localStorage.setItem('lab-collapsed', JSON.stringify([...next])) } catch {}
  }
  function toggle(category) { const next = new Set(collapsed); next.has(category) ? next.delete(category) : next.add(category); save(next) }

  // Only reveal a deep-linked item on first mount. Route changes keep the user's scroll position.
  useEffect(() => {
    const active = list.current?.querySelector('[aria-current="page"]')
    if (!active) return
    const bounds = active.getBoundingClientRect(), viewport = list.current.getBoundingClientRect()
    if (bounds.bottom > viewport.bottom || bounds.top < viewport.top) list.current.scrollTop += bounds.top - viewport.top - viewport.height / 2
  }, [])

  return <nav className="lab-sidebar" aria-label="Lab component navigation">
    <div className="lab-sidebar__header">
      <div className="lab-sidebar__title"><Link to="/lab" onClick={onNavigate}>Component library</Link><span>{components.length}</span></div>
      <label className="lab-sidebar__search"><span className="sr-only">Search components</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a component…"/>{query && <button type="button" aria-label="Clear component search" onClick={() => setQuery('')}>×</button>}</label>
      <div className="lab-sidebar__overview"><NavLink to={query ? `/lab?q=${encodeURIComponent(query)}` : '/lab'} end onClick={onNavigate}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>All components</span><small>{resultCount}</small></NavLink><button type="button" title={allCollapsed ? 'Expand all categories' : 'Collapse all categories'} aria-label={allCollapsed ? 'Expand all categories' : 'Collapse all categories'} onClick={() => save(allCollapsed ? new Set() : new Set(categories))}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={allCollapsed ? 'm7 9 5-5 5 5M7 15l5 5 5-5' : 'm7 4 5 5 5-5M7 20l5-5 5 5'} strokeLinecap="round" strokeLinejoin="round"/></svg></button></div>
    </div>
    <div className="lab-sidebar__scroll" ref={list}>
      {allCategories.map(category => {
        if (comingSoon.includes(category)) return q ? null : <Link className="lab-sidebar__soon" key={category} to={`/lab?category=${category}`} onClick={onNavigate}><span>{category}</span><small>Soon</small></Link>
        const items = components.filter(item => item.category === category && (!q || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)))
        if (q && !items.length) return null
        const open = !!q || !collapsed.has(category)
        return <div className="lab-sidebar__group" key={category}><button className="lab-sidebar__category" aria-expanded={open} onClick={() => toggle(category)}><Chevron open={open}/><span>{category}</span><small>{items.length}</small></button>{open && <ul>{items.map(item => <li key={item.slug}><NavLink to={`/lab/${item.slug}`} onClick={onNavigate}><span>{item.name}</span><Badge slug={item.slug} className="!px-1 !text-[8px] !leading-4"/></NavLink></li>)}</ul>}</div>
      })}
      {!resultCount && <p className="lab-sidebar__empty">No components found.</p>}
    </div>
  </nav>
}
