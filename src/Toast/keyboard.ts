import type { Store } from './core'

export function connect<C>(region: HTMLElement, store: Store<C>) {
  let previous: HTMLElement | null = null
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || region.hidden) return
    if (e.key === 'F8') {
      const target = region.querySelector<HTMLElement>('[data-leaving="false"] [data-close]')
      if (!target) return
      e.preventDefault()
      if (!region.contains(document.activeElement)) previous = document.activeElement as HTMLElement
      target.focus()
    }
    if (e.key === 'Escape' && region.contains(e.target as Node)) {
      const id = (e.target as HTMLElement).closest<HTMLElement>('[data-toast]')?.dataset.toast
      if (id) {
        e.preventDefault()
        store.finish(id)
      }
    }
  }
  const visibility = () =>
    store.snapshot().forEach((i) => store.pause(i.id, 'hidden', document.hidden))
  const unsubscribe = store.subscribe(() => {
    const focused = document.activeElement
    if (!focused || !region.contains(focused)) return
    const id = focused.closest<HTMLElement>('[data-toast]')?.dataset.toast
    const active = store.snapshot().filter((i) => !i.leaving)
    if (active.some((i) => i.id === id)) return
    const next = active[0] && region.querySelector<HTMLElement>(`[data-close="${active[0].id}"]`)
    if (next) next.focus()
    else previous?.focus()
  })
  document.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', visibility)
  return () => {
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('visibilitychange', visibility)
    unsubscribe()
    store.dispose()
  }
}
