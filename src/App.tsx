import { Directory } from './Guides'
import { Packages, Spirket } from './Links'
import type { Lang } from './Links'
import { useEffect, useState } from 'react'
import { version } from '../package.json'
import { ToastProvider } from '../index'
import type { Position } from '../index'

const github = 'https://github.com/spirket/toast-fly'
import { Playground } from './Playground'
import { Code } from './Code'
const npmUrl = 'https://www.npmjs.com/package/@spirket/toast-fly'
const commands = { npm: 'npm install', pnpm: 'pnpm add', Yarn: 'yarn add', Bun: 'bun add' }
const vueIntro = `<!-- App.vue -->
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
import '@spirket/toast-fly/dist/style.css'
import SaveButton from './SaveButton.vue'
</script>
<template>
  <ToastProvider :global-option="{ direction: 'ltr' }">
    <SaveButton />
  </ToastProvider>
</template>`
const vueChild = `<!-- SaveButton.vue -->
<script setup lang="ts">
import { useToast } from '@spirket/toast-fly/vue'
const toast = useToast()
</script>
<template>
  <button @click="toast.push({ title: 'Changes saved' })">
    Save
  </button>
</template>`
const intro = `import { ToastProvider, useToast } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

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
// The pages of the Persian guide by their groups. scripts/guide.mjs makes them from README.fa.md.
export type Pages = [group: string, list: [title: string, path: string][]][]
export default function App({ lang = 'en', pages = [] }: { lang?: Lang; pages?: Pages }) {
  const fa = lang === 'fa'
  const t = (en: string, persian: string) => (fa ? persian : en)
  const persianCode = (code: string) => fa
    ? code.replaceAll('Changes saved', 'تغییرات ذخیره شد').replaceAll("'ltr'", "'rtl'").replaceAll('>Save<', '>ذخیره<').replaceAll('    Save\n', '    ذخیره\n')
    : code
  const [downloads, setDownloads] = useState<number>()
  useEffect(() => {
    const controller = new AbortController()
    fetch('https://api.npmjs.org/downloads/point/last-month/@spirket%2Ftoast-fly', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (Number.isSafeInteger(data?.downloads)) setDownloads(data.downloads)
      })
      .catch(() => {}) // Keep the npm link if stats are unavailable.
    return () => controller.abort()
  }, [])
  const [framework, setFramework] = useState<'React' | 'Vue'>('React')
  const [manager, setManager] = useState<keyof typeof commands>('npm')
  const [direction, setDirection] = useState<'rtl' | 'ltr'>(fa ? 'rtl' : 'ltr')
  const [position, setPosition] = useState<Position>(fa ? 'bottom-left' : 'bottom-right')
  const [isStacked, setStacked] = useState(true)
  const [maxVisible, setLimit] = useState(3)
  const [swipe, setSwipe] = useState(true)
  const [fullWidth, setFullWidth] = useState(false)
  const [newestOnTop, setNewest] = useState(true)
  const options = { direction, position, isStacked, maxVisible, swipe, fullWidth, newestOnTop }
  return (
    <ToastProvider globalOption={options}>
      <header>
        <div className="names">
          <Spirket lang={lang} />
          <a className="brand" href="#home">
            <img src={t('./plane.svg', '../plane.svg')} width="36" alt="" />
            Toast Fly
          </a>
        </div>
        <nav>
          <a href="#play">{t('Playground', 'آزمایشگاه')}</a>
          <a href="installation/">{t('Install', 'نصب')}</a>
          <a href="#docs">{t('Docs', 'مستندات')}</a>
          <a href={npmUrl}>npm ↗</a>
          <a href={github}>GitHub ↗</a>
          <Packages lang={lang} />
          {fa
            ? <a href="../" lang="en" hrefLang="en">English</a>
            : <a href="fa/" lang="fa" hrefLang="fa">فارسی</a>}
        </nav>
      </header>
      <main id="home">
        <section className="hero">
          <div>
            <small>REACT 18 + 19 · VUE 3.5 · TYPESCRIPT</small>
            <h1>
              {t('One toast.', 'یک اعلان.')}
              <br />
              <em>{t('RTL & LTR.', 'راست‌به‌چپ و چپ‌به‌راست.')}</em>
              <span className="what">
                {t('Toast notifications for React and Vue', 'اعلان toast برای React و Vue')}
              </span>
            </h1>
            <p>
              {t(
                'TypeScript toast notifications for React and Vue with built-in RTL and LTR support. Track a promise, update a message, or dismiss it from the keyboard.',
                'اعلان برای React و Vue که راست‌به‌چپ را کامل می‌شناسد. نتیجه‌ی یک کار را نشان دهید، از کاربر تأیید بگیرید، یا دکمه‌ای مثل «دیدن سفارش» کنار پیام بگذارید.',
              )}
            </p>
            <a className="cta" href="#play">
              {t('Try it live ↓', 'امتحان کنید ↓')}
            </a>
            <a className="quiet" href="#docs">
              {t('Get started →', 'شروع کنید ←')}
            </a>
            <div className="package-stats">
              <a href={npmUrl}>npm v{version}</a>
              <a href={npmUrl}>{downloads === undefined ? t('Monthly downloads ↗', 'دانلودهای ماه ↗') : downloads.toLocaleString(lang) + t(' downloads / month', ' دانلود در ماه')}</a>
              {import.meta.env.VITE_GZIP_KIB && <span title={t('Larger of the React and Vue adapters, minified without CSS or framework dependencies', 'آداپتور بزرگ‌تر بین React و Vue، فشرده و بدون CSS و خود فریم‌ورک')} dir="ltr">{import.meta.env.VITE_GZIP_KIB} KiB gzip</span>}
              <a href={github + '/blob/main/LICENSE'}>MIT</a>
            </div>
          </div>
          <div className="art">
            <svg viewBox="0 0 440 380" aria-hidden="true">
              <path
                d="M-20 305C210 440 285 220 145 262S160 450 370 50"
                fill="none"
                stroke="#e68154"
                strokeWidth="2"
                strokeDasharray="5 7"
              />
              <g transform="translate(314 23) rotate(-8 44 44)">
                <path fill="#fa5930" d="M0 37 88 0 60 83 39 51 77 12 29 46Z" />
                <path fill="#873620" d="M29 46 32 70 42 57 39 51 77 12Z" />
              </g>
            </svg>
            <div className="sample" dir="ltr" lang="en">
              <b>✓</b>
              <div>
                Changes saved<span>Your draft is up to date.</span>
              </div>
            </div>
            <div className="sample persian" dir="rtl" lang="fa">
              <b>✓</b>
              <div>
                تغییرات ذخیره شد<span>پیش‌نویس شما به‌روز است.</span>
              </div>
            </div>
          </div>
        </section>
        <section id="play">
          {!fa && <small>01 / PLAYGROUND</small>}
          <h2>{t('Send a notification', 'یک اعلان بفرستید')}</h2>
          <div className="panel">
            <div className="settings">
              <label>
                {t('Framework', 'فریم‌ورک')}
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value as 'React' | 'Vue')}
                >
                  <option>React</option>
                  <option>Vue</option>
                </select>
              </label>
              <label>
                {t('Direction', 'جهت')}
                <select
                  value={direction}
                  onChange={(e) => setDirection(e.target.value as 'rtl' | 'ltr')}
                >
                  <option value="ltr">{t('LTR', 'چپ‌به‌راست')}</option>
                  <option value="rtl">{t('RTL', 'راست‌به‌چپ')}</option>
                </select>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={isStacked}
                  onChange={(e) => setStacked(e.target.checked)}
                />
                {t('Stack notifications', 'روی هم چیدن اعلان‌ها')}
              </label>
            </div>
            <div className="settings">
              <label>{t('Visible limit per position', 'حداکثر اعلان در هر جایگاه')}
                <select value={maxVisible} onChange={e => setLimit(Number(e.target.value))}>
                  {[1, 2, 3, 5, 0].map(n => <option key={n} value={n}>{n ? n.toLocaleString(lang) : t('Unlimited', 'نامحدود')}</option>)}
                </select>
              </label>
              <label className="check"><input type="checkbox" checked={swipe} onChange={e => setSwipe(e.target.checked)} />{t('Swipe to dismiss', 'بستن با کشیدن')}</label>
              <label className="check"><input type="checkbox" checked={newestOnTop} onChange={e => setNewest(e.target.checked)} />{t('Newest on top', 'جدیدترین بالا')}</label>
            </div>
            <Playground lang={lang} setPosition={setPosition} setFullWidth={setFullWidth} key={framework} framework={framework} {...options} />
          </div>
        </section>
        <img src="https://spirket.github.io/package-media/toast-fly-variants.png" alt={t('Success, error, confirmation and custom icon notifications in Light, Midnight and Peach', 'اعلان موفقیت، خطا، تأیید و آیکون دلخواه در سه رنگ روشن، تیره و هلویی')} loading="lazy" width="1470" height="792" style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 24 }} />
        <section id="docs">
          {!fa && <small>02 / QUICK START</small>}
          <h2>{t('Mount once, call anywhere inside.', 'یک بار نصب کنید، همه‌جا صدا بزنید.')}</h2>
          {fa ? <p>ابزار مدیریت پکیج خود را انتخاب کنید و دستور نصب را اجرا کنید.</p> : <p>
            Choose a package manager to install Toast Fly. For the
            previous release, see the <a href={github + '/blob/12cb2c0/README.md'}>0.x guide</a>.
          </p>}
          <a href={npmUrl}>{t('View @spirket/toast-fly on npm ↗', 'دیدن Toast Fly در npm ↗')}</a>
          <div className="variants">
            {(Object.keys(commands) as (keyof typeof commands)[]).map((name) => (
              <button key={name} onClick={() => setManager(name)} aria-pressed={name === manager}>
                {name}
              </button>
            ))}
          </div>
          <Code lang={lang} text={commands[manager] + ' @spirket/toast-fly'} />
          <div className="variants">
            {(['React', 'Vue'] as const).map((f) => (
              <button key={f} onClick={() => setFramework(f)} aria-pressed={framework === f}>
                {f}
              </button>
            ))}
          </div>
          {framework === 'React' ? (
            <Code lang={lang} text={persianCode(intro)} />
          ) : (
            <>
              <Code lang={lang} text={persianCode(vueIntro)} />
              <Code lang={lang} text={persianCode(vueChild)} />
            </>
          )}
          {fa ? (
            <p>
              {framework === 'React'
                ? 'در App Router از Next.js، بالای کامپوننتی که useToast را صدا می‌زند \'use client\' بنویسید. فایل استایل را یک بار وارد کنید. به Tailwind نیازی نیست.'
                : 'به Vue 3.5 یا نسخه‌ی جدیدتری از 3.x نیاز دارید. useToast() را در setup کامپوننتی داخل ToastProvider صدا بزنید. ورودی Vue به React نیازی ندارد.'}
            </p>
          ) : framework === 'React' ? (
            <p>
              Using the Next.js App Router? Add <code>'use client'</code> to the component that
              calls the hook. Import the stylesheet once. No Tailwind setup is required.
            </p>
          ) : (
            <p>
              Use Vue 3.5 or later in the 3.x line. Call useToast() in a descendant component’s
              setup. The Vue entry works without React.
            </p>
          )}
          {!fa && <>
          <h3 id="icons">Custom SVG icons and message bodies</h3>
          <p>Pass an image URL or a component as <code>icon</code>. Set <code>successIcon</code> on the provider for a shared default. The per-toast icon wins. Use <code>content</code> for a second line or a custom component.</p>
          <Code text={framework === 'React' ? `// React · inside a child of ToastProvider
const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M5 12l4 4L19 6" />
  </svg>
)
const toast = useToast()
function saved() {
  toast.push({
    title: 'Changes saved',
    content: 'Your draft is ready to share.',
    icon: Check
  })
}` : `// Vue · inside <script setup lang="ts">
import { h } from 'vue'
import { useToast } from '@spirket/toast-fly/vue'

const Check = () => h('svg', {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor'
}, [h('path', { d: 'M5 12l4 4L19 6' })])
const toast = useToast()
function saved() {
  toast.push({
    title: 'Changes saved',
    content: 'Your draft is ready to share.',
    icon: Check
  })
}`} />
          <h3>Queue, duplicate messages and Undo</h3>
          <p>Set maxVisible on globalOption to queue overflow separately at each position. Timers start when a toast appears. Call toast.clearQueue() to discard waiting messages. Flick a card sideways, or drag it across 35% of its width, to dismiss it, or set swipe to false.</p>
          <p>Pass dedupeKey to push to reuse a visible or queued notification. Use onUndo to restore application state. Closing a toast never runs Undo.</p>
          <h3>Position and HTML messages</h3>
          <p>Set position and fullWidth on globalOption or override them on a single notification. Set newestOnTop to true for newest first in the expanded list. Each position has its own queue and duplicate keys.</p>
          <Code text={`toast.push({
  title: 'Release notes',
  html: '<strong>Ready</strong><br>Version <code>1.2</code>',
  position: 'top-right',
  fullWidth: false
})`} />
          <p>HTML supports b, strong, i, em, u, s, code, br, mark and small. Attributes and unsupported elements with their contents are dropped. Use content for plain text or a React or Vue component for links and actions.</p>
          <p>Try Body and Custom SVG icon in the playground. Choose Confirm to test both actions.</p>
          <h3 id="confirm">Ask before saving</h3>
          <p>
            Confirmations stay open until answered. Cancel, Escape, closing and clearing resolve to
            false. Only the confirm button returns true.
          </p>
          <Code
            text={`const approved = await toast.confirm({
  title: 'Save your changes?',
  content: 'This replaces your previous draft.',
  icon: '/icons/save.svg',
  confirmLabel: 'Save',
  cancelLabel: 'Cancel',
  motion: 'pop'
})
if (approved) await save()`}
          />
          <h3>Match your brand</h3>
          <p>
            Apply className, style and motion to a single toast or set defaults on the provider.
            Inline values on each toast override matching defaults. Use slide, pop, fade or none.
            Reduced motion is respected.
          </p>
          <Code
            text={`toast.push({
  title: 'Ready to share',
  className: 'share-notice',
  style: {
    '--rtf-bg': '#17233c',
    '--rtf-fg': '#ffffff',
    '--rtf-accent': '#b83f1b',
    borderRadius: '20px'
  }
})`}
          />
          </>}
        </section>
        {fa ? <section>
          <h2>مستندات</h2>
          <div className="guides">{pages.map(([group, list]) => <div key={group}>
            <h3>{group}</h3>
            {list.map(([title, path]) => <a key={path} href={path + '/'}>{title}</a>)}
          </div>)}</div>
        </section> : <>
        <section>
          <small>03 / REFERENCE</small>
          <h2>Control the lifecycle</h2>
          <dl>
            {[
              [
                'push(options)',
                'Returns a notification ID. Pass a title, optional content, type, duration in milliseconds and progress style. Use 0 for a persistent toast.',
              ],
              [
                'update(id, patch)',
                'Changes the existing notification and restarts its timer. Dismissed IDs stay dismissed.',
              ],
              ['dismiss(id?)', 'Remove one toast or omit the ID to clear the entire provider.'],
              [
                'promise(task, messages)',
                'Show a pending toast until the task settles. The returned promise preserves the result or rejection.',
              ],
              [
                'confirm(options)',
                'Returns a Promise<boolean>. Use confirmLabel and cancelLabel to customize both actions.',
              ],
              [
                'Keyboard',
                'Press F8 to focus the newest notification. Press Escape to dismiss it. Timers pause on focus, hover and hidden tabs.',
              ],
            ].map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <a href={github + '#reference'}>All options and migration notes ↗</a>
        </section>
        <Directory />
        </>}
      </main>
      <footer>
        Toast Fly · MIT <a href="https://github.com/m-negahi">Morteza Negahi ↗</a>
        <a href={npmUrl}>npm ↗</a>
      </footer>
    </ToastProvider>
  )
}
