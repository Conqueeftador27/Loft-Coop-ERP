import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './demo.css'
import { MemberEcosystem } from './MemberEcosystem'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemberEcosystem />
  </StrictMode>,
)
