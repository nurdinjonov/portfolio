import './monitoring'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { languageAt } from './seo/site'
import { RenderBoundary } from './components/common/Shared'
import { Recovery } from './components/common/Recovery'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <RenderBoundary fallback={<Recovery />}>
      <App initialLanguage={languageAt(location.pathname)} />
    </RenderBoundary>
  </StrictMode>
)
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
