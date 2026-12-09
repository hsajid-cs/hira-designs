import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Wiki from './Wiki.jsx'
import './wiki.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Wiki />
  </StrictMode>,
)
