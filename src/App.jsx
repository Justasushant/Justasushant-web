import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import Home from './pages/Home.jsx'
import LabIndex from './pages/LabIndex.jsx'
import LabComponent from './pages/LabComponent.jsx'
import Projects from './pages/Projects.jsx'
import NotFound from './pages/NotFound.jsx'
import { metaFor } from './seo/meta.js'
import { applyHead } from './seo/head.js'

export default function App() {
  const { pathname, hash, search } = useLocation()

  // New page -> start at the top (hash links handle their own scrolling)
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])

  // Title, description, canonical, social tags and structured data for this page
  useEffect(() => {
    applyHead(metaFor(pathname))
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/lab" element={<LabIndex />} />
      <Route path="/lab/:slug" element={<LabComponent />} />
      <Route path="/projects" element={<Projects />} />
      {/* Old address of the Projects page */}
      <Route path="/open-source" element={<Navigate to={`/projects${search}`} replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
