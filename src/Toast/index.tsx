import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentType, ReactNode, CSSProperties } from 'react'

export enum ToastType { INFO='info', ERROR='error', SUCCESS='success', WARNING='warning', LOADING='loading' }
export enum Progress { NONE='none', Both='both', Circular='circular', Linear='linear' }
export type Position = 'top'|'bottom'|'left'|'right'|'top-right'|'top-left'|'bottom-right'|'bottom-left'
type Icon = ComponentType | string
export interface ToastOptions {
  title: string
  content?: string | ComponentType
  type?: ToastType
  duration?: number
  progress?: Progress
}
export interface GlobalOptions {
  direction?: 'rtl'|'ltr'
  position?: Position
  duration?: number
  isStacked?: boolean
  turn?: boolean
  infoIcon?: Icon
  errorIcon?: Icon
  successIcon?: Icon
  warningIcon?: Icon
  loadingIcon?: Icon
  closeLabel?: string
  regionLabel?: string
}
type Message<T> = string | ((value: T) => string)
export interface ToastAPI {
  push(options: ToastOptions): string
  update(id: string, patch: Partial<ToastOptions>): void
  dismiss(id?: string): void
  promise<T>(task: Promise<T>, messages: {
    loading: string
    success: Message<T>
    error: Message<unknown>
    duration?: number
  }): Promise<T>
}
type Item = ToastOptions & { id: string; revision: number }
const Context = createContext<ToastAPI | null>(null)
export function useToast() {
  const api = useContext(Context)
  if (!api) throw new Error('useToast requires a ToastProvider')
  return api
}

export function ToastProvider({ children, globalOption: options = {} }: {
  children: ReactNode
  globalOption?: GlobalOptions
}) {
  const [items, setItems] = useState<Item[]>([])
  const sequence = useRef(0)
  const region = useRef<HTMLDivElement>(null)
  const previous = useRef<HTMLElement | null>(null)
  const api = useMemo<ToastAPI>(() => {
    const push: ToastAPI['push'] = options => {
      const id = String(++sequence.current)
      setItems(list => [{ ...options, id, revision: 0 }, ...list])
      return id
    }
    const update: ToastAPI['update'] = (id, patch) => {
      setItems(list => list.map(item => item.id === id
        ? { ...item, ...patch, id, revision: item.revision + 1 } : item))
    }
    return {
      push, update,
      dismiss: id => setItems(list => id === undefined ? [] : list.filter(item => item.id !== id)),
      async promise(task, { loading, success, error, duration }) {
        const id = push({ title: loading, type: ToastType.LOADING, duration: 0 })
        return task.then(value => {
          update(id, { title: typeof success === 'string' ? success : success(value), type: ToastType.SUCCESS, duration })
          return value
        }, reason => {
          update(id, { title: typeof error === 'string' ? error : error(reason), type: ToastType.ERROR, duration })
          throw reason
        })
      },
    }
  }, [])

  const active = items.length > 0 && options.turn !== false
  useEffect(() => {
    if (!active) return
    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || !region.current) return
      if (event.key === 'F8') {
        event.preventDefault()
        if (!region.current.contains(document.activeElement)) {
          previous.current = document.activeElement as HTMLElement
        }
        region.current.querySelector('button')?.focus()
      }
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [active])
  const rtl = options.direction !== 'ltr'
  const close = (id: string) => {
    const buttons = Array.from(region.current?.querySelectorAll('button[data-close]') ?? [])
    const next = buttons.find(button => button.getAttribute('data-close') !== id)
    if (region.current?.contains(document.activeElement)) {
      if (next instanceof HTMLElement) next.focus()
      else previous.current?.focus()
    }
    api.dismiss(id)
  }
  return <Context.Provider value={api}>
    {children}
    <div ref={region} className="rtf-region" role="region" aria-label={options.regionLabel ?? (rtl ? 'اعلان‌ها' : 'Notifications')}
      dir={rtl ? 'rtl' : 'ltr'} data-position={options.position ?? 'bottom-right'}
      data-stack={options.isStacked ?? true} hidden={!active}>
      {items.map(item => <Notice key={item.id} item={item} options={options} close={close} dismiss={api.dismiss} />)}
    </div>
  </Context.Provider>
}

const symbols = { info: 'i', success: '✓', warning: '!', error: '×', loading: '…' }
function Notice({ item, options, close, dismiss }: {
  item: Item; options: GlobalOptions; close: (id: string) => void; dismiss: ToastAPI['dismiss']
}) {
  const { id, title, type = ToastType.INFO, content: Content, progress, revision } = item
  const Icon = options[`${type}Icon`]
  const duration = item.duration ?? options.duration ?? 6000
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden)
  const paused = hover || focus || hidden
  const remaining = useRef(duration)
  useEffect(() => {
    const onChange = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])
  useEffect(() => { remaining.current = duration }, [duration, revision])
  useEffect(() => {
    if (paused || duration <= 0 || !Number.isFinite(duration)) return
    const start = performance.now()
    const timer = setTimeout(() => dismiss(id), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= performance.now() - start
    }
  }, [duration, paused, revision, id, dismiss])

  return <div className="rtf-toast" data-type={type} data-paused={paused}
    style={{ '--rtf-duration': duration + 'ms' } as CSSProperties}
    onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); close(id) } }}>
    <span className="rtf-icon" aria-hidden="true">
      {typeof Icon === 'string' ? <img src={Icon} alt="" /> : Icon ? <Icon /> : symbols[type]}
    </span>
    <div role={type === ToastType.ERROR ? 'alert' : 'status'} aria-atomic="true">
      <strong>{title}</strong>
      {Content && <div className="rtf-detail">{typeof Content === 'string' ? Content : <Content />}</div>}
    </div>
    <button type="button" className="rtf-close" data-close={id} onClick={() => close(id)}
      aria-label={options.closeLabel ?? (options.direction === 'ltr' ? 'Dismiss notification' : 'بستن اعلان')}>
      ×
      {duration > 0 && (progress === Progress.Both || progress === Progress.Circular) &&
        <svg key={revision + ':' + duration} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" pathLength="100" /></svg>}
    </button>
    {duration > 0 && (progress === Progress.Both || progress === Progress.Linear) &&
      <span key={revision + ':' + duration} className="rtf-bar" aria-hidden="true" />}
  </div>
}
