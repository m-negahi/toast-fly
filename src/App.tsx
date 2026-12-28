import { useState, useRef } from 'react'
import { ToastProvider, ToastType, Progress, useToast } from '../index'
import type { GlobalOptions, Position } from '../index'

const github = 'https://github.com/m-negahi/react-toast-fly'
const positions: Position[] = ['top-left','top','top-right','left','right','bottom-left','bottom','bottom-right']
const variants = ['Success','Info','Warning','Error','Promise'] as const
const intro = `import { ToastProvider, useToast } from 'react-toast-fly'
import 'react-toast-fly/dist/style.css'

function Save() {
  const toast = useToast()
  return <button onClick={() => toast.push({
    title: 'Changes saved'
  })}>Save</button>
}

export default function App() {
  return (
    <ToastProvider globalOption={{ direction: 'ltr' }}>
      <Save />
    </ToastProvider>
  )
}`
function Code({ text }: {text: string}) {
  const [label, setLabel] = useState('Copy')
  async function copy() {
    try { await navigator.clipboard.writeText(text); setLabel('Copied!') }
    catch { setLabel('Select text to copy') }
    setTimeout(() => setLabel('Copy'), 1800)
  }
  return <div className="code"><button onClick={copy}>{label}</button><pre><code>{text}</code></pre></div>
}

export default function App() {
  const [direction, setDirection] = useState<'rtl'|'ltr'>('ltr')
  const [position, setPosition] = useState<Position>('bottom-right')
  const [isStacked, setStacked] = useState(true)
  const options = {direction, position, isStacked}
  return <ToastProvider globalOption={options}>
    <header><a className="brand" href="#home"><img src="./plane.svg" width="36" alt=""/>Toast Fly</a>
      <nav><a href="#play">Playground</a><a href="#docs">Docs</a><a href={github}>GitHub ↗</a></nav>
    </header>
    <main id="home">
      <section className="hero">
        <div><small>REACT 18 + 19 &nbsp; / &nbsp; TYPESCRIPT</small>
          <h1>One toast.<br/><em>Both ways.</em></h1>
          <p>React notifications that feel at home in English and Persian. Track a promise, update a message, or dismiss it from the keyboard.</p>
          <a className="cta" href="#play">Try it live ↓</a><a className="quiet" href="#docs">Get started →</a>
        </div>
        <div className="art">
          <svg viewBox="0 0 440 380" aria-hidden="true">
            <path d="M-20 305C210 440 285 220 145 262S160 450 370 50" fill="none" stroke="#e68154" strokeWidth="2" strokeDasharray="5 7"/>
            <g transform="translate(314 23) rotate(-8 44 44)"><path fill="#fa5930" d="M0 37 88 0 60 83 39 51 77 12 29 46Z"/><path fill="#873620" d="M29 46 32 70 42 57 39 51 77 12Z"/></g>
          </svg>
          <div className="sample"><b>✓</b><div>Changes saved<span>Your draft is up to date.</span></div></div>
          <div className="sample persian" dir="rtl" lang="fa"><b>✓</b><div>تغییرات ذخیره شد<span>پیش‌نویس شما به‌روز است.</span></div></div>
        </div>
      </section>
      <section id="play"><small>01 / PLAYGROUND</small><h2>Send a notification</h2>
        <div className="panel">
          <div className="settings">
            <label>Direction<select value={direction} onChange={e => setDirection(e.target.value as 'rtl'|'ltr')}>
              <option value="ltr">English · LTR</option><option value="rtl">فارسی · RTL</option>
            </select></label>
            <label>Position<select value={position} onChange={e => setPosition(e.target.value as Position)}>
              {positions.map(p => <option key={p}>{p}</option>)}
            </select></label>
            <label className="check"><input type="checkbox" checked={isStacked} onChange={e => setStacked(e.target.checked)}/>Stack notifications</label>
          </div>
          <Playground {...options}/>
        </div>
      </section>
      <section id="docs"><small>02 / QUICK START</small><h2>Mount once, call anywhere inside.</h2>
        <p>This playground previews v1. The npm command below applies once v1 is published. For the previous release, see the <a href={github+'/blob/12cb2c0/README.md'}>0.x guide</a>.</p>
        <Code text="npm install react-toast-fly@^1"/>
        <Code text={intro}/>
        <p>Using the Next.js App Router? Add <code>'use client'</code> to the component that calls the hook. Import the stylesheet once. No Tailwind setup is required.</p>
      </section>
      <section><small>03 / REFERENCE</small><h2>Control the lifecycle</h2>
        <dl>{[
          ['push(options)', 'Returns a notification ID. Pass a title, optional content, type, duration in milliseconds and progress style. Use 0 for a persistent toast.'],
          ['update(id, patch)', 'Changes the existing notification and restarts its timer. Dismissed IDs stay dismissed.'],
          ['dismiss(id?)', 'Remove one toast or omit the ID to clear the entire provider.'],
          ['promise(task, messages)', 'Show a pending toast until the task settles. The returned promise preserves the result or rejection.'],
          ['Keyboard', 'Press F8 to focus the newest notification. Press Escape to dismiss it. Timers pause on focus, hover and hidden tabs.']
        ].map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <a href={github+'#reference'}>All options and migration notes ↗</a>
      </section>
    </main>
    <footer>Toast Fly · MIT <a href="https://github.com/m-negahi">Morteza Negahi ↗</a><a href="https://www.npmjs.com/package/react-toast-fly">npm ↗</a></footer>
  </ToastProvider>
}

function Playground(options: GlobalOptions) {
  const toast = useToast()
  const last = useRef('')
  const [variant, setVariant] = useState<typeof variants[number]>('Success')
  const [duration, setDuration] = useState(5000)
  const [progress, setProgress] = useState(Progress.Linear)
  const rtl = options.direction === 'rtl'
  const titles = rtl ? ['ذخیره شد','پیام جدید دارید','فضای ذخیره‌سازی کم است','ارسال ناموفق بود','در حال ذخیره…']
    : ['Changes saved','New message','Storage almost full','Upload failed','Saving…']
  const title = titles[variants.indexOf(variant)]
  const messages = {loading:title, success:titles[0], error:titles[3], duration}
  const config = {title, type:variant.toLowerCase() as ToastType, duration, progress}
  const promise = variant === 'Promise'
  function show() {
    if (promise) {
      void toast.promise(new Promise(resolve => setTimeout(resolve, 1400)), messages)
    } else last.current = toast.push(config)
  }
  const code = 'const toast = useToast()\n\n' + (promise ? 'await toast.promise(save(), ' : 'const id = toast.push(') +
    JSON.stringify(promise ? messages : config,null,2).replace(/"type": "(\w+)"/,(_,type) => '"type": ToastType.' + type.toUpperCase())
      .replace(/"progress": "(\w+)"/,(_,v) => '"progress": Progress.' + (v==='none' ? 'NONE' : v[0].toUpperCase()+v.slice(1))) + ')'
  return <div className="demo">
    <div><div className="variants">{variants.map(name => <button key={name} aria-pressed={name===variant} onClick={() => setVariant(name)}>{name}</button>)}</div>
      <label>Duration<select value={duration} onChange={e => setDuration(Number(e.target.value))}>
        <option value={2000}>2 seconds</option><option value={5000}>5 seconds</option><option value={0}>Until dismissed</option>
      </select></label>
      {!promise && <label>Progress<select value={progress} onChange={e => setProgress(e.target.value as Progress)}>
        {Object.values(Progress).map(p => <option key={p}>{p}</option>)}</select></label>}
      <div className="actions"><button className="cta" onClick={show}>Show toast</button>
        {!promise && <button onClick={() => toast.update(last.current,{title:rtl?'ویرایش شد':'Updated'})}>Update last</button>}
        <button onClick={() => toast.dismiss()}>Clear all</button></div>
      <p>Press <kbd>F8</kbd> to focus, then <kbd>Esc</kbd> to dismiss.</p>
    </div><Code text={code}/>
  </div>
}
