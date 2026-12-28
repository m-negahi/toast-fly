import { Guide, type Topic } from './Guides'
import './Toast/index.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './site.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    {root.dataset.topic ? <Guide topic={root.dataset.topic as Topic} /> : <App />}
  </StrictMode>
)
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
