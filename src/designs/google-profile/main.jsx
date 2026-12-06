import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import GoogleProfile from './google/GoogleProfile.jsx'
import './styles/google.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleProfile />
  </StrictMode>,
)
