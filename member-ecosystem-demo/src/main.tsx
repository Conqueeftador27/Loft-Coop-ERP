import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './demo.css'
import { MemberEcosystem } from './MemberEcosystem'

// Capture the install prompt early so the Member Portal can offer "Install app".
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  ;(window as unknown as { __loftInstallPrompt?: Event }).__loftInstallPrompt = event
})

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // PWA support is optional; ignore registration failures.
    })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemberEcosystem />
  </StrictMode>,
)
