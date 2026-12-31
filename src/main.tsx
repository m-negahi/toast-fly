import { Guide, type Topic } from './Guides'
import './Toast/index.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App, { type Pages } from './App'
import './site.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    {root.dataset.topic ? <Guide topic={root.dataset.topic as Topic} />
      : root.dataset.pages ? <App lang="fa" pages={JSON.parse(root.dataset.pages) as Pages} /> : <App />}
  </StrictMode>
)
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
