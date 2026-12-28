import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFile, writeFile } from 'node:fs/promises'

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const page = 'site-dist/index.html'
  const html = await readFile(page, 'utf8')
  const markup = renderToString(createElement(App))
  await writeFile(
    page,
    html.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>'),
  )
} finally {
  await vite.close()
}
