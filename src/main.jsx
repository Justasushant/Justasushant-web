import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import './components/Profile.css'
import App from './App.jsx'

// The build puts the finished page inside #root (see scripts/seo-build.mjs).
// React swaps in the live version on its first render.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
