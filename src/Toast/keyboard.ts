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
  const disconnectSwipe = swipe(region, store)
  document.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', visibility)
  return () => {
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('visibilitychange', visibility)
    disconnectSwipe()
    unsubscribe()
    store.dispose()
  }
}

function swipe<C>(region: HTMLElement, store: Store<C>) {
  let drag: { card: HTMLElement; id: string; pointer: number; x: number; y: number } | undefined
  function start(e: PointerEvent) {
    const target = e.target as Element
    if (drag || !e.isPrimary || e.button || region.dataset.swipe !== 'true' ||
        target.closest('button,a,input,textarea,select,[contenteditable]')) return
    const card = target.closest<HTMLElement>('[data-toast][data-leaving=false]')
    if (!card) return
    drag = { card, id: card.dataset.toast!, pointer: e.pointerId, x: e.clientX, y: e.clientY }
    card.setPointerCapture(e.pointerId)
    store.pause(drag.id, 'drag', true)
  }
  function track(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointer) return
    const { card, id, x, y } = drag
    const dx = e.clientX - x
    const horizontal = Math.abs(dx) > Math.abs(e.clientY - y)
    if (e.type === 'pointermove') {
      card.style.translate = horizontal ? dx + 'px' : ''
      return
    }
    drag = undefined
    card.style.translate = ''
    if (e.type === 'pointerup' && horizontal && Math.abs(dx) >= card.offsetWidth * .35)
      store.finish(id)
    else store.pause(id, 'drag', false)
  }
  const events = ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'] as const
  region.addEventListener('pointerdown', start)
  events.forEach(event => region.addEventListener(event, track))
  return () => {
    region.removeEventListener('pointerdown', start)
    events.forEach(event => region.removeEventListener(event, track))
  }
}
