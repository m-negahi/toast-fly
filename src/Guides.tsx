import { Packages, Persian, Spirket } from './Links'
import { useState } from 'react'
import { ToastProvider, useToast, ToastType, Progress } from '../index'
import { Code } from './Code'
import { Playground } from './Playground'

const snippets = {
  installation: ['Install Toast Fly', 'Install Toast Fly in your React or Vue project. Import the stylesheet once, then mount a provider above the components that call useToast.', `npm install @spirket/toast-fly`],
  react: ['React toast notifications', 'React 18 and 19 use the same provider and hook. For Next.js, see its own guide below.', `'use client'
import { ToastProvider, useToast } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

function Save() {
  const toast = useToast()
  return <button onClick={() => toast.push({ title: 'Saved' })}>Save</button>
}
export default function App() {
  return <ToastProvider globalOption={{direction: 'ltr'}}><Save /></ToastProvider>
}`],
  vue: ['Vue toast notifications', 'Use Vue 3.5 or later in the 3.x line. Register the provider in App.vue and inject the toast API in a child component.', `<!-- App.vue -->
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
import '@spirket/toast-fly/dist/style.css'
import Save from './Save.vue'
</script>
<template>
  <ToastProvider :global-option="{direction: 'ltr'}"><Save /></ToastProvider>
</template>

<!-- Save.vue -->
<script setup lang="ts">
import { useToast } from '@spirket/toast-fly/vue'
const toast = useToast()
</script>
<template>
  <button @click="toast.push({title: 'Saved'})">Save</button>
</template>`],
  nextjs: ['Toast notifications in Next.js', 'Put the provider in the root layout, which can stay a Server Component. Call useToast in a client component. A Server Action can return the notification as plain data. In a Server Component, import ToastType and Progress from @spirket/toast-fly/core.', `// app/layout.tsx
import type { ReactNode } from 'react'
import { ToastProvider } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider globalOption={{ direction: 'ltr', position: 'bottom-right' }}>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}

// app/profile/actions.ts
'use server'

export async function saveProfile(form: FormData) {
  const name = String(form.get('name') ?? '').trim()
  if (!name) return { title: 'Enter your name', type: 'error' as const }
  // Save the name here.
  return { title: 'Profile saved', type: 'success' as const }
}

// app/profile/form.tsx
'use client'

import { useToast } from '@spirket/toast-fly/react'
import { saveProfile } from './actions'

export function ProfileForm() {
  const toast = useToast()
  return (
    <form action={async (form) => { toast.push(await saveProfile(form)) }}>
      <input name="name" aria-label="Name" />
      <button>Save</button>
    </form>
  )
}`],
  nuxt: ['Toast notifications in Nuxt', 'Add the stylesheet to the Nuxt config and put the provider around the pages. Import useToast yourself, because Nuxt UI has an automatic import with the same name. Nothing needs ClientOnly or a plugin.', `// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@spirket/toast-fly/dist/style.css'],
})

<!-- app/app.vue -->
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
</script>

<template>
  <ToastProvider :global-option="{ direction: 'ltr', position: 'bottom-right' }">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </ToastProvider>
</template>

<!-- app/pages/profile.vue -->
<script setup lang="ts">
import { useToast } from '@spirket/toast-fly/vue'

const toast = useToast()
async function save() {
  await toast.promise($fetch('/api/profile', { method: 'POST' }), {
    loading: 'Saving…',
    success: 'Profile saved',
    error: 'Could not save your profile',
  })
}
</script>

<template>
  <button @click="save">Save</button>
</template>`],
  core: ['Framework-independent store', 'Use the store without React or Vue. Subscribe to snapshots, handle rendering yourself and release resources when the view closes.', `import { createStore } from '@spirket/toast-fly/core'
const store = createStore(() => ({ duration: 5000 }))
const unsubscribe = store.subscribe(() => console.log(store.snapshot()))
store.api.push({ title: 'Ready' })
// On teardown
unsubscribe()
store.dispose()`],
  playground: ['Toast playground', 'Switch between the React and Vue renderers. Change the direction, position, timing and style, then copy your example.', ''],
  examples: ['Interactive examples', 'Choose a working example below. Each one uses the same provider API as the playground.', ''],
  'examples/custom-icons': ['Custom SVG icons', 'Pass an image URL or a component. An icon on the notification overrides the provider default. SVG markup belongs in a component, while strings are treated as image URLs.', `toast.push({
  title: 'Message sent',
  icon: '/plane.svg'
})`],
  'examples/custom-content': ['Title and body text', 'Pass content as a string or a component. A short title is easier to scan when the details appear on a second line.', `toast.push({
  title: 'Export complete',
  content: 'Your report is ready to download.'
})`],
  'examples/confirm': ['Confirmation buttons', 'Only the primary action resolves true. Cancel, Escape, closing the toast or unmounting the provider resolves false. Confirmations remain open until answered.', `const confirmed = await toast.confirm({
  title: 'Publish changes?',
  content: 'Readers will see the new version.',
  confirmLabel: 'Publish',
  cancelLabel: 'Keep editing'
})
if (confirmed) await publishChanges()`],
  'examples/action': ['Custom button and onClose', 'The button closes the notification and then runs onClick once. onClose tells why a notification closed: timeout, action, undo or dismiss. It does not run for a waiting notification or when the provider unmounts.', `toast.push({
  title: 'Order placed',
  action: { label: 'View order', onClick: () => router.push('/orders/42') },
  onClose: reason => console.log(reason)
})`],
  'examples/promise': ['Promise notifications', 'Use one notification for loading, success and failure. Handle a rejected promise in the caller. The demo simulates a successful save.', `await toast.promise(saveDraft(), {
  loading: 'Saving…',
  success: 'Saved',
  error: 'Could not save'
})`],
  'examples/animations': ['Motion and progress', 'Choose slide, pop, fade or none. Timers pause for the whole group when one of its notifications is hovered or focused. Reduced motion disables movement and progress animations.', `toast.push({ title: 'Uploaded', motion: 'pop', progress: Progress.Both })`],
  api: ['Toast API reference', 'Call useToast inside a provider. push returns an ID. update applies a patch and restarts the timer. dismiss removes one ID or clears all. confirm and promise return promises. Set html for formatted messages, or content for text and components. Override position and fullWidth per toast. Use globalOption.newestOnTop to control expanded order, globalOption.maxVisible to queue overflow per position and globalOption.swipe to toggle horizontal dismissal. A matching dedupeKey reuses the active or waiting ID.', `const id = toast.push({ title: 'Uploading', duration: 0 })
toast.update(id, { title: 'Finishing' })
toast.dismiss(id)

// In a child of a provider with globalOption set to { maxVisible: 3 }
toast.push({ title: 'Archived', dedupeKey: 'archive-42',
  undoLabel: 'Restore', onUndo: () => console.log('Restore item 42') })
// Drop waiting notifications only
toast.clearQueue()`],
  customization: ['Themes and custom styles', 'Use className for stylesheet rules and style for inline properties. Local values override globalOption. Set direction to rtl or ltr independently of position.', `toast.push({
  title: 'Ready',
  style: { '--rtf-bg': '#17233c', '--rtf-fg': '#fff', borderRadius: '20px' }
})`],
  migration: ['Migrate from react-toast-fly', 'Install @spirket/toast-fly first. Replace the old React and stylesheet imports below, check the provider options and remove the previous dependency after testing. Tailwind scanning is no longer required.', `import { ToastProvider, useToast } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'`],
  changelog: ['Changelog', 'Version 1 adds separate React, Vue and core entry points, scoped CSS, confirmations, promise updates and keyboard controls. The 0.x line remains available on npm for React applications.', '']
} as const

export type Topic = keyof typeof snippets
export const topics = Object.entries(snippets)
function Example({ topic }: { topic: Topic }) {
  const toast = useToast()
  const [result, setResult] = useState('')
  async function run() {
    switch (topic) {
      case 'examples/custom-icons': toast.push({title:'Message sent',icon:new URL('plane.svg',document.baseURI).href});break
      case 'examples/custom-content': toast.push({title:'Export complete',content:'Your report is ready to download.'});break
      case 'examples/confirm': {
        const ok = await toast.confirm({title:'Publish changes?',content:'Readers will see the new version.',confirmLabel:'Publish',cancelLabel:'Keep editing'})
        setResult(ok?'Confirmed in this demo.':'Kept editing.')
        break
      }
      case 'examples/action': toast.push({title:'Order placed',action:{label:'View order',onClick:()=>{}},onClose:reason=>setResult('Closed: '+reason)});break
      case 'examples/promise': await toast.promise(new Promise(resolve=>setTimeout(resolve,1100)),{loading:'Saving…',success:'Saved',error:'Could not save'});break
      case 'examples/animations': toast.push({title:'Uploaded',motion:'pop',progress:Progress.Both});break
      default: toast.push({title:'Ready',type:ToastType.SUCCESS})
    }
  }
  return <div className="actions"><button className="cta" onClick={run}>Run example</button><output>{result}</output></div>
}

export function Guide({topic}:{topic:Topic}) {
  const [title,lead,code] = snippets[topic]
  const [framework,setFramework]=useState<'React'|'Vue'>('React')
  const [direction,setDirection]=useState<'ltr'|'rtl'>('ltr')
  const [position,setPosition]=useState<import('../index').Position>('bottom-right')
  const [fullWidth,setFullWidth]=useState(false)
  const [newestOnTop,setNewest]=useState(true)
  const [maxVisible,setLimit]=useState(3)
  const options={direction,position,fullWidth,newestOnTop,isStacked:true,maxVisible,swipe:true}
  return <ToastProvider globalOption={options}>
    <header><div className="names"><Spirket/><a className="brand" href="./"><img src="plane.svg" width="36" alt=""/>Toast Fly</a></div>
      <nav><a href="installation/">Install</a><a href="playground/">Playground</a><a href="api/">API</a><a href="https://www.npmjs.com/package/@spirket/toast-fly">npm ↗</a><Packages/><Persian topic={topic}/></nav>
    </header>
    <main>
      <section><small>TOAST FLY / V1</small><h1>{title}</h1><p>{lead}</p>
        {topic==='playground'&&<div className="panel"><div className="settings">
          <label>Framework<select value={framework} onChange={e=>setFramework(e.target.value as 'React'|'Vue')}><option>React</option><option>Vue</option></select></label>
          <label>Direction<select value={direction} onChange={e=>setDirection(e.target.value as 'rtl'|'ltr')}><option value="ltr">LTR</option><option value="rtl">RTL</option></select></label>
          <a href="./#play">All position and stack controls</a>
        </div><label>Visible limit per position<input type="number" min={0} value={maxVisible} onChange={e=>setLimit(Number(e.target.value))}/></label>
              <label className="check"><input type="checkbox" checked={newestOnTop} onChange={e=>setNewest(e.target.checked)}/>Newest on top</label>
              <Playground setPosition={setPosition} setFullWidth={setFullWidth} key={framework} framework={framework} {...options}/></div>}
        {topic.startsWith('examples/')&&<><p>Use this inside an event handler after calling <code>const toast = useToast()</code> in a child of the provider.</p><Example topic={topic}/></>}
        {code&&<Code text={code}/>}
        {topic==='installation'&&<p><a href="./#docs">Other package managers</a> · <a href="react/">React guide</a> · <a href="vue/">Vue guide</a></p>}
        {topic==='examples/custom-icons'&&<a href="./#icons">Inline SVG examples for React and Vue</a>}
        {topic==='changelog'&&<a href="https://www.npmjs.com/package/react-toast-fly">React 0.x on npm ↗</a>}
      </section>
      <Directory/>
    </main>
  </ToastProvider>
}
export function Directory(){
  return <section><h2>Guides and examples</h2><div className="directory">{topics.map(([slug,[name]])=><a key={slug} href={slug+'/'}>{name} →</a>)}</div></section>
}
