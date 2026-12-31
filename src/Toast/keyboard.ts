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
    store.pause(store.snapshot().map((i) => i.id), 'hidden', document.hidden)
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
  const disconnectGlide = glide(region)
  document.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', visibility)
  return () => {
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('visibilitychange', visibility)
    disconnectSwipe()
    disconnectGlide()
    unsubscribe()
    store.dispose()
  }
}

const easing = 'cubic-bezier(.2,.8,.2,1)'
function animate(card: HTMLElement, frames: PropertyIndexedKeyframes, composite?: CompositeOperation) {
  if (card.dataset.motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  card.animate?.(frames, { duration: 240, easing, composite })
}

// Slide cards to their new place when others come and go, or when the stack opens.
// Each move adds to the ones before it, so an interrupted move never jumps.
function glide(root: HTMLElement) {
  const tops = new WeakMap<Element, number>()
  const measure = () => {
    const moved: [HTMLElement, number][] = []
    for (const region of root.children as Iterable<HTMLElement>) {
      const { top } = region.getBoundingClientRect()
      const scrolls = region.scrollHeight > region.clientHeight
      for (const card of region.children as Iterable<HTMLElement>) {
        const next = top + card.offsetTop
        const delta = (tops.get(card) ?? next) - next
        tops.set(card, next)
        if (delta) moved.push([card, delta])
      }
      region.toggleAttribute('data-scrolls', scrolls)
    }
    return moved
  }
  const run = () => {
    for (const [card, y] of measure()) animate(card, { translate: [`0 ${y}px`, '0 0'] }, 'add')
  }
  const observer = new MutationObserver(run)
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributeFilter: ['data-depth', 'data-behind', 'data-position', 'data-order', 'data-stack'],
  })
  const events = ['mouseover', 'mouseout', 'focusin', 'focusout'] as const
  events.forEach(event => root.addEventListener(event, run))
  window.addEventListener('resize', measure)
  return () => {
    observer.disconnect()
    events.forEach(event => root.removeEventListener(event, run))
    window.removeEventListener('resize', measure)
  }
}

function swipe<C>(region: HTMLElement, store: Store<C>) {
  let drag: {
    card: HTMLElement; id: string; pointer: number; x: number; y: number
    last: number; time: number; speed: number
  } | undefined
  function start(e: PointerEvent) {
    const target = e.target as Element
    if (drag || !e.isPrimary || e.button || region.dataset.swipe !== 'true' ||
        target.closest('button,a,input,textarea,select,[contenteditable]')) return
    const card = target.closest<HTMLElement>('[data-toast][data-leaving=false]')
    if (!card) return
    drag = {
      card, id: card.dataset.toast!, pointer: e.pointerId, x: e.clientX, y: e.clientY,
      last: e.clientX, time: e.timeStamp, speed: 0,
    }
    card.setPointerCapture(e.pointerId)
    store.pause(drag.id, 'drag', true)
  }
  function track(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointer) return
    const { card, id, x, y } = drag
    const dx = e.clientX - x
    const horizontal = Math.abs(dx) > Math.abs(e.clientY - y)
    const style = card.style
    if (e.type === 'pointermove') {
      drag.speed = (e.clientX - drag.last) / Math.max(8, e.timeStamp - drag.time)
      drag.last = e.clientX
      drag.time = e.timeStamp
      style.translate = horizontal ? dx + 'px' : ''
      style.opacity = horizontal ? String(1 - Math.min(0.6, Math.abs(dx) / card.offsetWidth)) : ''
      return
    }
    const rested = e.timeStamp - drag.time > 80
    const flick = !rested && Math.abs(dx) > 24 && drag.speed * Math.sign(dx) > 0.5
    drag = undefined
    if (e.type === 'pointerup' && horizontal && (flick || Math.abs(dx) >= card.offsetWidth * .35)) {
      // The leaving animation goes on from here, in the same direction.
      style.setProperty('--rtf-exit', Math.sign(dx) * 110 + '% 0')
      store.finish(id)
      return
    }
    if (style.translate) animate(card, { translate: [style.translate, '0'], opacity: [style.opacity, '1'] })
    style.translate = style.opacity = ''
    store.pause(id, 'drag', false)
  }
  const events = ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'] as const
  region.addEventListener('pointerdown', start)
  events.forEach(event => region.addEventListener(event, track))
  return () => {
    region.removeEventListener('pointerdown', start)
    events.forEach(event => region.removeEventListener(event, track))
  }
}
