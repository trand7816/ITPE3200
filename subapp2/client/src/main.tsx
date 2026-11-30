import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './index.css'
import App from './App.tsx'

// Use the saved color mode before the page is drawn, light by default (like color-modes.js in Subapp 1)
document.documentElement.setAttribute('data-bs-theme', localStorage.getItem('theme') ?? 'light')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
          <App />
    </BrowserRouter>
  </StrictMode>,
)