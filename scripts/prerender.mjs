import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFile,writeFile,mkdir } from 'node:fs/promises'
import { guide } from './guide.mjs'

const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
try {
  const {default:App}=await vite.ssrLoadModule('/src/App.tsx')
  const {Guide,topics}=await vite.ssrLoadModule('/src/Guides.tsx')
  const html=await readFile('site-dist/index.html','utf8')
  const base=html.match(/rel="canonical" href="([^"]+)"/)[1]
  const urls=[base]
  const render=(template,component,topic='')=>template.replace('<div id="root"></div>',()=>
    '<div id="root" data-topic="'+topic+'">'+renderToString(createElement(component,{topic}))+'</div>')
  await writeFile('site-dist/index.html',render(html,App))
  for(const [slug,[name,description]] of topics){
    const folder='site-dist/'+slug+'/'
    await mkdir(folder,{recursive:true})
    const url=base+slug+'/'
    urls.push(url)
    const template=html.replace('<head>', '<head><base href="'+'../'.repeat(slug.split('/').length)+'">')
      .replaceAll('"'+base+'"','"'+url+'"')
      .replace(/<title>.*?<\/title>/,'<title>'+name+' | Toast Fly</title>')
      .replace(/(name="description" content="|property="og:description" content=")[^"]+/g,'$1'+description)
      .replace(/property="og:title" content="[^"]+/,'property="og:title" content="'+name+' | Toast Fly')
    await writeFile(folder+'index.html',render(template,Guide,slug))
  }
  // The Persian guide is README.fa.md as one page.
  await mkdir('site-dist/fa',{recursive:true})
  const css=html.match(/href="[^"]*?(assets\/[^"]+\.css)"/)[1]
  await writeFile('site-dist/fa/index.html',guide(await readFile('README.fa.md','utf8'),css))
  urls.push(base+'fa/')
  await writeFile('site-dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>')
} finally { await vite.close() }
