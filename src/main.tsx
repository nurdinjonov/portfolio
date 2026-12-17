import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App'
import { languageAt } from './data/site'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App initialLanguage={languageAt(location.pathname)} />
  </StrictMode>
)
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
