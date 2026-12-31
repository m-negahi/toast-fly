import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFile,writeFile,mkdir } from 'node:fs/promises'
import { directory,guide,moved,shared } from './guide.mjs'

const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
try {
  const {default:App}=await vite.ssrLoadModule('/src/App.tsx')
  const {Guide,topics}=await vite.ssrLoadModule('/src/Guides.tsx')
  const html=await readFile('site-dist/index.html','utf8')
  const base=html.match(/rel="canonical" href="([^"]+)"/)[1]
  const urls=[base]
  const render=(template,component,topic='')=>template.replace('<div id="root"></div>',()=>
    '<div id="root" data-topic="'+topic+'">'+renderToString(createElement(component,{topic}))+'</div>')
  const languages=(path='')=>[['en',''],['fa','fa/'],['x-default','']]
    .map(([lang,folder])=>'<link rel="alternate" hreflang="'+lang+'" href="'+base+folder+path+'">').join('')
  await writeFile('site-dist/index.html',render(html.replace('</head>',()=>languages()+'</head>'),App))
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
      .replace('</head>',()=>(shared.includes(slug)?languages(slug+'/'):'')+'</head>')
    await writeFile(folder+'index.html',render(template,Guide,slug))
  }
  const css=html.match(/href="[^"]*?(assets\/[^"]+\.css)"/)[1]
  const readme=await readFile('README.fa.md','utf8')
  for(const [path,page] of guide(readme,css)){
    await mkdir('site-dist/fa/'+path,{recursive:true})
    await writeFile('site-dist/fa/'+path+'/index.html',page)
    urls.push(base+'fa/'+path+'/')
  }
  // The Persian home page is the same app with its own texts and the list of its guide.
  const pages=directory(readme)
  const title='Toast Fly — اعلان راست‌به‌چپ برای React و Vue'
  const about='اعلان‌های Toast Fly را زنده امتحان کنید: راست‌به‌چپ، دکمه‌ی دلخواه، تأیید و نتیجه‌ی کار. بعد کد آن را برای React یا Vue بردارید.'
  const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
  await writeFile('site-dist/fa/index.html',html
    .replace('<html lang="en">','<html lang="fa" dir="rtl">')
    .replace(/(src|href)="\.\//g,'$1="../')
    .replaceAll('"'+base+'"','"'+base+'fa/"')
    .replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
    .replace(/(name="description" content="|property="og:description" content=")[^"]+/g,'$1'+about)
    .replace(/property="og:title" content="[^"]+/,'property="og:title" content="'+title)
    .replace('</head>',()=>languages()+moved+'</head>')
    .replace('<div id="root"></div>',()=>'<div id="root" data-pages="'+escape(JSON.stringify(pages))+'">'
      +renderToString(createElement(App,{lang:'fa',pages}))+'</div>'))
  urls.push(base+'fa/')
  // llms.txt lists the pages for language models, as https://llmstxt.org describes.
  await writeFile('site-dist/llms.txt',`# Toast Fly

> Toast notifications for React and Vue, with right-to-left and left-to-right layouts. It has queues, promise updates, confirmations, action buttons and keyboard controls. MIT license.

Install it with \`npm install @spirket/toast-fly\`. React uses \`@spirket/toast-fly/react\`, Vue uses \`@spirket/toast-fly/vue\`, and both need \`@spirket/toast-fly/dist/style.css\`.

## The guide

- [The whole guide in one Markdown file](https://raw.githubusercontent.com/spirket/toast-fly/main/README.md)
${topics.map(([slug,[name,about]])=>`- [${name}](${base}${slug}/): ${about}`).join('\n')}

## The guide in Persian

- [The whole guide in one Markdown file](https://raw.githubusercontent.com/spirket/toast-fly/main/README.fa.md)
${pages.flatMap(([,list])=>list).map(([name,path])=>`- [${name}](${base}fa/${path}/)`).join('\n')}

## Source

- [Repository](https://github.com/spirket/toast-fly)
- [npm](https://www.npmjs.com/package/@spirket/toast-fly)
`)
  await writeFile('site-dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>')
} finally { await vite.close() }
