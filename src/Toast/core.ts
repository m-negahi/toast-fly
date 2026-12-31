export enum ToastType {
  INFO = 'info',
  ERROR = 'error',
  SUCCESS = 'success',
  WARNING = 'warning',
  LOADING = 'loading',
}
export enum Progress {
  NONE = 'none',
  Both = 'both',
  Circular = 'circular',
  Linear = 'linear',
}
export type Position =
  'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
export type Motion = 'slide' | 'pop' | 'fade' | 'none'
/** Why a notification closed: its time ended, a button of it was used, or someone dismissed it. */
export type CloseReason = 'timeout' | 'action' | 'undo' | 'dismiss'
export interface Presentation {
  position?: Position
  fullWidth?: boolean
  className?: string
  style?: Record<string, string | number>
  motion?: Motion
}
export interface Options<C> extends Presentation {
  title: string
  html?: string
  dedupeKey?: string
  /** A button that closes the notification and then runs onClick. */
  action?: { label: string; onClick: () => void }
  /** Runs once when a shown notification closes, but not when its provider unmounts. */
  onClose?: (reason: CloseReason) => void
  onUndo?: () => void
  undoLabel?: string
  content?: string | C
  icon?: string | C
  type?: ToastType | `${ToastType}`
  duration?: number
  progress?: Progress | `${Progress}`
}
export interface Defaults<C> extends Presentation {
  direction?: 'rtl' | 'ltr'
  newestOnTop?: boolean
  duration?: number
  isStacked?: boolean
  turn?: boolean
  maxVisible?: number
  swipe?: boolean
  infoIcon?: C | string
  errorIcon?: C | string
  successIcon?: C | string
  warningIcon?: C | string
  loadingIcon?: C | string
  closeLabel?: string
  regionLabel?: string
}
export interface Confirm<C> extends Omit<Options<C>, 'duration' | 'progress' | 'dedupeKey' | 'onUndo' | 'undoLabel' | 'action' | 'onClose'> {
  confirmLabel?: string
  cancelLabel?: string
}
type Message<T> = string | ((value: T) => string)
export interface API<C> {
  push(options: Options<C>): string
  update(id: string, patch: Partial<Options<C>>): void
  clearQueue(): void
  dismiss(id?: string): void
  confirm(options: Confirm<C>): Promise<boolean>
  promise<T>(
    task: Promise<T>,
    messages: Presentation & {
      html?: string
      loading: string
      success: Message<T>
      error: Message<unknown>
      duration?: number
    },
  ): Promise<T>
}
export type Item<C> = Options<C> & {
  id: string
  revision: number
  question?: Confirm<C>
  leaving?: boolean
  paused?: boolean
}

// All mutable state belongs to one provider, including timers and pending decisions.
export function createStore<C>(defaults: () => Defaults<C>) {
  let items: Item<C>[] = []
  const queue: Item<C>[] = []
  let sequence = 0
  const listeners = new Set<() => void>()
  const pending = new Map<string, (ok: boolean) => void>()
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const remaining = new Map<string, number>()
  const started = new Map<string, number>()
  const holds = new Map<string, Set<string>>()
  function emit(next: Item<C>[]) {
    items = next
    listeners.forEach((fn) => fn())
  }
  function stop(id: string) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    started.delete(id)
  }
  function schedule(item: Item<C>) {
    const { id } = item
    stop(id)
    const delay = remaining.get(id)
    if (item.paused || item.leaving || delay === undefined) return
    started.set(id, performance.now())
    timers.set(
      id,
      // A longer delay than this overflows and fires at once.
      setTimeout(() => finish(id, false, 'timeout'), Math.min(Math.max(0, delay), 2 ** 31 - 1)),
    )
  }
  function restart(item: Item<C>) {
    const duration = item.question ? 0 : (item.duration ?? defaults().duration ?? 6000)
    item.duration = duration
    if (duration > 0 && Number.isFinite(duration)) remaining.set(item.id, duration)
    else remaining.delete(item.id)
    schedule(item)
  }
  // Change every item first and render once.
  function pause(ids: string | readonly string[], reason: string, value: boolean) {
    const targets = typeof ids === 'string' ? [ids] : ids
    let changed = false
    const next = items.map((item) => {
      const { id } = item
      const reasons = holds.get(id)
      if (!reasons || item.leaving || !targets.includes(id)) return item
      if (value) reasons.add(reason)
      else reasons.delete(reason)
      const paused = reasons.size > 0
      if (paused === !!item.paused) return item
      changed = true
      const start = started.get(id)
      if (start !== undefined) remaining.set(id, remaining.get(id)! - (performance.now() - start))
      const copy = { ...item, paused }
      schedule(copy)
      return copy
    })
    if (changed) emit(next)
  }
  function position(item: Options<C>) {
    return item.position ?? defaults().position ?? 'bottom-right'
  }
  function drain(visible = items) {
    const limit = defaults().maxVisible
    const cap = limit && Number.isInteger(limit) && limit > 0 ? limit : Infinity
    const counts = new Map<Position, number>()
    for (const item of visible) {
      const key = position(item)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    for (let index = 0; index < queue.length;) {
      const key = position(queue[index])
      const count = counts.get(key) ?? 0
      if (count >= cap) {
        index++
        continue
      }
      counts.set(key, count + 1)
      const [item] = queue.splice(index, 1)
      holds.set(item.id, new Set())
      const reasons = holds.get(item.id)!
      if (typeof document !== 'undefined' && document.hidden) reasons.add('hidden')
      // A card that joins a group under the pointer or with the focus waits with it.
      for (const reason of ['hover', 'focus'])
        if (visible.some((i) => position(i) === key && holds.get(i.id)?.has(reason))) reasons.add(reason)
      item.paused = reasons.size > 0
      restart(item)
      visible = [item, ...visible]
    }
    if (visible !== items) emit(visible)
  }
  function finish(id: string, ok = false, reason: CloseReason = 'dismiss') {
    const item = items.find((i) => i.id === id)
    if (!item || item.leaving) return
    pending.get(id)?.(ok)
    pending.delete(id)
    stop(id)
    remaining.delete(id)
    holds.delete(id)
    const remove = () => {
      timers.delete(id)
      drain(items.filter((i) => i.id !== id))
    }
    if (
      (item.motion ?? defaults().motion) === 'none' ||
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      remove()
    else {
      timers.set(id, setTimeout(remove, 180))
      emit(items.map((i) => (i === item ? { ...i, leaving: true } : i)))
    }
    if (!item.question) item.onClose?.(reason)
  }
  // Close first, so that a second click does nothing.
  function run(id: string, reason: 'action' | 'undo') {
    const item = items.find((i) => i.id === id && !i.leaving)
    const work = reason === 'undo' ? item?.onUndo : item?.action?.onClick
    if (!work || item?.question) return
    finish(id, false, reason)
    work()
  }
  function add(options: Options<C>, resolve?: (ok: boolean) => void) {
    const id = String(++sequence)
    const item: Item<C> = { ...options, id, revision: 0, question: resolve ? options : undefined }
    if (resolve) pending.set(id, resolve)
    queue.push(item)
    drain()
    return id
  }
  function drop({ id, revision, question, onClose }: Item<C>) {
    pending.get(id)?.(false)
    pending.delete(id)
    // Only a card that was shown and moved to a full position waits with a revision.
    if (revision && !question) onClose?.('dismiss')
  }
  const api: API<C> = {
    push(options) {
      const key = options.dedupeKey
      if (key !== undefined) {
        const match = (i: Item<C>) => !i.leaving && i.dedupeKey === key && position(i) === position(options)
        const existing = items.find(match) ?? queue.find(match)
        if (existing) return existing.id
      }
      return add(options)
    },
    clearQueue() {
      queue.splice(0).forEach(drop)
    },
    confirm: (options) =>
      new Promise((resolve) => {
        if (defaults().turn === false) return resolve(false)
        add(options, resolve)
      }),
    dismiss(id) {
      if (id === undefined) {
        api.clearQueue()
        items.forEach(item => finish(item.id))
        return
      }
      const index = queue.findIndex(i => i.id === id)
      if (index < 0) return finish(id)
      drop(queue.splice(index, 1)[0])
    },
    update(id, patch) {
      const index = queue.findIndex(i => i.id === id)
      if (index >= 0) {
        queue[index] = { ...queue[index], ...patch, id }
        drain()
        return
      }
      const item = items.find((i) => i.id === id)
      if (!item || item.leaving) return
      const next = { ...item, ...patch, id, revision: item.revision + 1 }
      if (position(next) !== position(item)) {
        stop(id)
        holds.delete(id)
        remaining.delete(id)
        queue.push({ ...next, paused: false })
        drain(items.filter(i => i !== item))
        return
      }
      restart(next)
      emit(items.map((i) => (i === item ? next : i)))
    },
    async promise(task, { loading, success, error, duration, ...view }) {
      const id = add({ ...view, title: loading, type: ToastType.LOADING, duration: 0 })
      return task.then(
        (value) => {
          api.update(id, {
            title: typeof success === 'string' ? success : success(value),
            type: ToastType.SUCCESS,
            duration,
          })
          return value
        },
        (reason) => {
          api.update(id, {
            title: typeof error === 'string' ? error : error(reason),
            type: ToastType.ERROR,
            duration,
          })
          throw reason
        },
      )
    },
  }
  return {
    api,
    finish,
    pause,
    refresh: () => drain(),
    undo: (id: string) => run(id, 'undo'),
    act: (id: string) => run(id, 'action'),
    snapshot: () => items,
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    dispose() {
      pending.forEach((resolve) => resolve(false))
      pending.clear()
      queue.length = 0
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
      holds.clear()
      remaining.clear()
      started.clear()
      items = []
    },
  }
}
export type Store<C> = ReturnType<typeof createStore<C>>
