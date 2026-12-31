import { useEffect, useRef, useState } from 'react'
import { createApp, h, shallowRef } from 'vue'
import { ToastProvider as VueProvider, useToast as useVueToast } from '../vue'
import { ToastType, Progress, useToast } from '../index'
import type { Motion, Position } from '../index'
import { Code } from './Code'
import type { Lang } from './Links'

type Props = {
  lang?: Lang
  framework: 'React' | 'Vue'
  direction: 'rtl' | 'ltr'
  position: Position
  fullWidth: boolean
  newestOnTop: boolean
  setPosition: (position: Position) => void
  setFullWidth: (full: boolean) => void
  isStacked: boolean
  maxVisible: number
  swipe: boolean
}
const variants = ['Success', 'Info', 'Warning', 'Error', 'Promise', 'Confirm'] as const
const themes = {
  Light: { '--rtf-bg': '#ffffff', '--rtf-fg': '#17233c' },
  Midnight: { '--rtf-bg': '#17233c', '--rtf-fg': '#ffffff' },
  Peach: { '--rtf-bg': '#ffeddc', '--rtf-fg': '#69240f' },
}

// Mount a real Vue application for the Vue playground.
function useAdapter({ framework, direction, position, isStacked, maxVisible, swipe, fullWidth, newestOnTop }: Props) {
  const react = useToast()
  const root = useRef<HTMLDivElement>(null)
  const [vue, setVue] = useState<ReturnType<typeof useVueToast>>()
  const [options] = useState(() => shallowRef({ direction, position, isStacked, maxVisible, swipe, fullWidth, newestOnTop }))
  useEffect(() => {
    options.value = { direction, position, isStacked, maxVisible, swipe, fullWidth, newestOnTop }
  }, [options, direction, position, isStacked, maxVisible, swipe, fullWidth, newestOnTop])
  useEffect(() => {
    if (framework === 'React') return () => react.dismiss()
    const Child = {
      setup() {
        setVue(useVueToast())
        return () => null
      },
    }
    const app = createApp({
      render: () => h(VueProvider, { globalOption: options.value }, () => h(Child)),
    })
    app.mount(root.current!)
    return () => app.unmount()
  }, [framework, options, react])
  return { root, toast: framework === 'React' ? react : vue }
}

// The names of the choices on the Persian page.
const persian: Record<string, string> = {
  Success: 'موفقیت', Info: 'اطلاع', Warning: 'هشدار', Error: 'خطا', Promise: 'نتیجه‌ی کار', Confirm: 'تأیید',
  Light: 'روشن', Midnight: 'تیره', Peach: 'هلویی',
  slide: 'سُر خوردن', pop: 'پرش', fade: 'محو شدن', none: 'هیچ‌کدام',
  linear: 'خطی', circular: 'دایره‌ای', both: 'هر دو',
  'top-left': 'بالا چپ', top: 'بالا', 'top-right': 'بالا راست', left: 'چپ', center: 'وسط', right: 'راست',
  'bottom-left': 'پایین چپ', bottom: 'پایین', 'bottom-right': 'پایین راست',
}

const cells: [Position, string][] = [
  ['top-left', '↖'], ['top', '↑'], ['top-right', '↗'],
  ['left', '←'], ['center', '●'], ['right', '→'],
  ['bottom-left', '↙'], ['bottom', '↓'], ['bottom-right', '↘'],
]
function PositionGrid({ label, value, choose, lang }: {
  lang?: Lang
  label: string
  value?: Position
  choose: (value: Position) => void
}) {
  return <div className="position-grid" role="group" aria-label={label} dir="ltr">
    {cells.map(([name, icon]) => <button key={name} type="button" title={lang === 'fa' ? persian[name] : name}
      aria-label={label + ' ' + (lang === 'fa' ? persian[name] : name)} aria-pressed={name === value}
      onClick={() => choose(name)}>{icon}</button>)}
  </div>
}

export function Playground(props: Props) {
  const { root, toast } = useAdapter(props)
  const { lang = 'en' } = props
  const t = (en: string, fa: string) => (lang === 'fa' ? fa : en)
  const named = (name: string) => t(name, persian[name] ?? name)
  const last = useRef('')
  const [variant, setVariant] = useState<(typeof variants)[number]>('Success')
  const [duration, setDuration] = useState(5000)
  const [progress, setProgress] = useState(Progress.Linear)
  const [motion, setMotion] = useState<Motion>('slide')
  const [theme, setTheme] = useState<keyof typeof themes>('Light')
  const [accent, setAccent] = useState('#2256ad')
  const [custom, setCustom] = useState(false)
  const [radius, setRadius] = useState(16)
  const [override, setOverride] = useState<Position>()
  const [width, setWidth] = useState<boolean>()
  const [useHtml, setHtml] = useState(false)
  const [markup, setMarkup] = useState(t('<strong>Saved</strong><br>View your <em>draft</em>.', '<strong>ذخیره شد</strong><br><em>پیش‌نویس</em> را ببینید.'))
  const [body, setBody] = useState('')
  const [undo, setUndo] = useState(false)
  const [action, setAction] = useState(false)
  const [dedupe, setDedupe] = useState(false)
  const [useIcon, setUseIcon] = useState(false)
  const [answer, setAnswer] = useState('')
  const rtl = props.direction === 'rtl'
  const titles = rtl
    ? [
        'ذخیره شد',
        'پیام جدید دارید',
        'فضای ذخیره‌سازی کم است',
        'ارسال ناموفق بود',
        'در حال ذخیره…',
        'تغییرات ذخیره شوند؟',
      ]
    : [
        'Changes saved',
        'New message',
        'Storage almost full',
        'Upload failed',
        'Saving…',
        'Save your changes?',
      ]
  const view = {
    ...(override && { position: override }),
    ...(width !== undefined && { fullWidth: width }),
    ...(useHtml && { html: markup }),
    motion,
    style: {
      ...themes[theme],
      borderRadius: radius + 'px',
      ...(custom ? { '--rtf-accent': accent } : {}),
    },
  }
  const title = titles[variants.indexOf(variant)]
  const isPromise = variant === 'Promise'
  const isConfirm = variant === 'Confirm'
  const messages = { loading: title, success: titles[0], error: titles[3], duration, ...view }
  const details = {
    ...(!useHtml && body.trim() ? { content: body.trim() } : {}),
    ...(useIcon ? { icon: new URL(t('plane.svg', '../plane.svg'), document.baseURI).href } : {}),
  }
  const question = {
    ...details,
    title,
    confirmLabel: rtl ? 'ذخیره' : 'Save',
    cancelLabel: rtl ? 'انصراف' : 'Cancel',
    ...view,
  }
  const config = {
    ...(dedupe && { dedupeKey: variant }),
    ...(undo && { onUndo: () => setAnswer(rtl ? 'بازگردانده شد' : 'Changes undone') }),
    ...(action && { action: { label: rtl ? 'دیدن سفارش' : 'View order', onClick: () => setAnswer(rtl ? 'سفارش باز شد' : 'Order opened') } }),
    ...details, title, type: variant.toLowerCase() as ToastType, duration, progress, ...view }
  async function show() {
    if (!toast) return
    if (isConfirm) {
      setAnswer('')
      const ok = await toast.confirm(question)
      setAnswer(ok ? (rtl ? 'تأیید شد' : 'Confirmed') : rtl ? 'لغو شد' : 'Cancelled')
    } else if (isPromise) {
      await toast.promise(new Promise((resolve) => setTimeout(resolve, 1400)), messages)
    } else {
      setAnswer('')
      last.current = toast.push(config)
    }
  }
  const path = '@spirket/toast-fly/' + props.framework.toLowerCase()
  const code =
    "import { useToast, ToastType, Progress } from '" +
    path +
    "'\n\n// Inside a component below ToastProvider\nconst toast = useToast()\n\n// Inside your async handler\n" +
    '// Provider globalOption: ' + JSON.stringify({position: props.position, fullWidth: props.fullWidth, newestOnTop: props.newestOnTop, maxVisible: props.maxVisible, swipe: props.swipe, direction: props.direction, isStacked: props.isStacked}) + '\n' +
    (isPromise
      ? 'await toast.promise(save(), '
      : isConfirm
        ? 'const ok = await toast.confirm('
        : 'const id = toast.push(') +
    JSON.stringify(isPromise ? messages : isConfirm ? question : config, (key, value) =>
      key === 'onUndo' ? '__undo__' : key === 'onClick' ? '__open__' : value, 2)
      .replace('"onClick": "__open__"', '"onClick": () => console.log("Open")')
      .replace('"onUndo": "__undo__"', '"onUndo": () => console.log("Undo")')
      .replace(/"type": "(\w+)"/, (_, type) => '"type": ToastType.' + type.toUpperCase())
      .replace(
        /"progress": "(\w+)"/,
        (_, v) =>
          '"progress": Progress.' + (v === 'none' ? 'NONE' : v[0].toUpperCase() + v.slice(1)),
      ) +
    ')'
  return (
    <>
    <div className="placement">
      <fieldset>
        <legend>{t('Manager position', 'جایگاه همه‌ی اعلان‌ها')}</legend>
        <PositionGrid lang={lang} label={t('Manager', 'همه')} value={props.position} choose={props.setPosition} />
        <label className="check"><input type="checkbox" checked={props.fullWidth} onChange={e => props.setFullWidth(e.target.checked)} />{t('Full width', 'تمام عرض')}</label>
      </fieldset>
      <fieldset>
        <legend>{t('This toast only', 'فقط همین اعلان')}</legend>
        <PositionGrid lang={lang} label={t('This toast', 'این اعلان')} value={override} choose={setOverride} />
        <label className="check"><input type="checkbox" checked={width ?? props.fullWidth} onChange={e => setWidth(e.target.checked)} />{t('Full width', 'تمام عرض')}</label>
        <button type="button" className="inherit" aria-pressed={override === undefined && width === undefined}
          onClick={() => { setOverride(undefined); setWidth(undefined) }}>{t('Use manager settings', 'مثل بقیه‌ی اعلان‌ها')}</button>
      </fieldset>
    </div>
    <div className="demo">
      <div>
        <div ref={root} />
        <div className="variants">
          {variants.map((name) => (
            <button
              key={name}
              aria-pressed={name === variant}
              onClick={() => {
                setVariant(name)
                setAnswer('')
              }}
            >
              {named(name)}
            </button>
          ))}
        </div>
        <label className="check"><input type="checkbox" checked={useHtml} onChange={e => setHtml(e.target.checked)} />{t('HTML message', 'پیام با HTML')}</label>
        {useHtml && <label>{t('HTML body', 'متن HTML')}<textarea rows={2} maxLength={500} value={markup} onChange={e => setMarkup(e.target.value)} /></label>}
        {!isPromise && (
          <div className="message-controls">
            {!useHtml && <label>{t('Body', 'متن پیام')}
              <input type="text" maxLength={240} placeholder={rtl ? 'متن اختیاری' : 'Optional message below the title'} value={body} onChange={(e) => setBody(e.target.value)} />
            </label>}
            <label className="check"><input type="checkbox" checked={useIcon} onChange={(e) => setUseIcon(e.target.checked)} />{t('Custom SVG icon', 'آیکون دلخواه')}</label>
          </div>
        )}
        <div className="fields">
          {!isConfirm && (
            <label>
              {t('Duration', 'مدت')}
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                <option value={2000}>{t('2 seconds', '۲ ثانیه')}</option>
                <option value={5000}>{t('5 seconds', '۵ ثانیه')}</option>
                <option value={0}>{t('Until dismissed', 'تا وقتی بسته شود')}</option>
              </select>
            </label>
          )}
          {!isPromise && !isConfirm && (
            <label>
              {t('Progress', 'نوار زمان')}
              <select value={progress} onChange={(e) => setProgress(e.target.value as Progress)}>
                {Object.values(Progress).map((p) => (
                  <option key={p} value={p}>{named(p)}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            {t('Motion', 'حرکت')}
            <select value={motion} onChange={(e) => setMotion(e.target.value as Motion)}>
              {['slide', 'pop', 'fade', 'none'].map((m) => (
                <option key={m} value={m}>{named(m)}</option>
              ))}
            </select>
          </label>
          <label>
            {t('Theme', 'رنگ')}
            <select value={theme} onChange={(e) => setTheme(e.target.value as keyof typeof themes)}>
              {Object.keys(themes).map((name) => (
                <option key={name} value={name}>{named(name)}</option>
              ))}
            </select>
          </label>
          <label>
            {t('Radius', 'گردی گوشه')} · {radius.toLocaleString(lang)}{t('px', ' پیکسل')}
            <input
              type="range"
              min="0"
              max="32"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
          </label>
          <label>
            {t('Accent', 'رنگ اصلی')}
            <input
              type="color"
              value={accent}
              onChange={(e) => {
                setAccent(e.target.value)
                setCustom(true)
              }}
            />
          </label>
        </div>
        {!isPromise && !isConfirm && <>
          <label className="check"><input type="checkbox" checked={dedupe} onChange={e => setDedupe(e.target.checked)} />{t('Prevent duplicates', 'جلوگیری از تکرار')}</label>
          <label className="check"><input type="checkbox" checked={action} onChange={e => setAction(e.target.checked)} />{t('Custom button', 'دکمه‌ی دلخواه')}</label>
          <label className="check"><input type="checkbox" checked={undo} onChange={e => setUndo(e.target.checked)} />{t('Offer Undo', 'دکمه‌ی برگرداندن')}</label>
        </>}
        <div className="actions">
          <button className="cta" disabled={!toast} onClick={show}>
            {t('Show toast', 'نمایش اعلان')}
          </button>
          {!isPromise && !isConfirm && (
            <button
              onClick={() => toast?.update(last.current, { title: rtl ? 'ویرایش شد' : 'Updated' })}
            >
              {t('Update last', 'ویرایش آخرین اعلان')}
            </button>
          )}
          <button onClick={() => toast?.dismiss()}>{t('Clear all', 'بستن همه')}</button>
          <button
            onClick={() => {
              setMotion('slide')
              setCustom(false)
              setAccent('#2256ad')
              setRadius(16)
              setTheme('Light')
            }}
          >
            {t('Reset style', 'بازنشانی ظاهر')}
          </button>
        </div>
        {(isConfirm || answer) && <output>{answer}</output>}
        <p>
          {t('Press ', 'با ')}<kbd>F8</kbd>{t(' to focus, then ', ' به اعلان بروید و با ')}<kbd>Esc</kbd>{t(' to dismiss.', ' آن را ببندید.')}
        </p>
      </div>
      <Code lang={lang} text={code} />
    </div>
    </>
  )
}
