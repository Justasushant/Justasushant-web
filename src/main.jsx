import { StrictMode, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import './components/Profile.css'
import App from './App.jsx'

function ReadyApp() {
  useLayoutEffect(() => {
    clearTimeout(window.__appBootTimeout)
    document.documentElement.classList.remove('app-booting')
  }, [])
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ReadyApp />
    </BrowserRouter>
  </StrictMode>,
)
