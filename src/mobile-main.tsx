import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Isolated presentation demo: same UI, separate demo dataset, starts on the mobile Member Hub.
const MOBILE_DEMO_STORAGE_KEY = 'loft-mobile-demo-v1'

if (typeof window !== 'undefined' && !window.location.hash) {
  window.location.hash = '#/member-portal/shop'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App demoStorageKey={MOBILE_DEMO_STORAGE_KEY} hashRouting />
  </StrictMode>,
)
