import { Progress, ToastType } from './core'
import type { Defaults, Item, Store, Position } from './core'

const symbols = { info: 'i', success: '✓', warning: '!', error: '×', loading: '' }
interface Renderer<C, N> {
  tag: (name: string, props: Record<string, unknown>, ...children: (N | string | null)[]) => N
  component: (component: C) => N
  classKey: string
  enter: string
  leave: string
  focus: string
  blur: string
}
export function regions<C, N>(renderer: Renderer<C, N>, items: Item<C>[], options: Defaults<C>, store: Store<C>) {
  const groups = new Map<Position, Item<C>[]>()
  for (const item of items) {
    const position = item.position ?? options.position ?? 'bottom-right'
    if (!groups.has(position)) groups.set(position, [])
    groups.get(position)!.push(item)
  }
  return Array.from(groups, ([position, group]) => {
    let depth = 0
    // Hold the whole group, so that no card moves under the pointer. A finger holds it only
    // while it is down, because a tap never leaves.
    const pause = (reason: string, value: boolean) => () =>
      store.pause(group.map(i => i.id), reason, value)
    const cards = group.map(item => {
      const card = notice(renderer, item, options, store, Math.min(depth, 3))
      if (!item.leaving) depth++
      return card
    })
    return renderer.tag('div', {
    key: position, [renderer.classKey]: 'rtf-region',
    ...regionProps(group, { ...options, position }),
    [renderer.enter]: pause('hover', true),
    [renderer.leave]: pause('hover', false),
    [renderer.focus]: pause('focus', true),
    [renderer.blur]: pause('focus', false),
    'data-behind': Math.min(Math.max(depth - 1, 0), 2),
    'data-order': options.newestOnTop === undefined ? undefined : options.newestOnTop ? 'top' : 'bottom',
    }, ...cards)
  })
}

// Only create known formatting nodes. Never insert user markup into the live DOM.
const formatting = new Set(['b', 'strong', 'i', 'em', 'u', 's', 'code', 'br', 'mark', 'small'])
function formatted<C, N>({ tag }: Renderer<C, N>, html: string) {
  const template = document.createElement('template')
  template.innerHTML = html
  function read(node: Node, key: number): N | string | null {
    if (node.nodeType === 3) return node.textContent
    const name = node.nodeName.toLowerCase()
    if (!formatting.has(name)) return null
    if (name === 'br') return tag(name, { key })
    return tag(name, { key }, ...Array.from(node.childNodes, read))
  }
  return Array.from(template.content.childNodes, read)
}

function regionProps<C>(items: Item<C>[], options: Defaults<C>) {
  const rtl = options.direction !== 'ltr'
  return {
    role: 'region',
    'aria-label': options.regionLabel ?? (rtl ? 'اعلان‌ها' : 'Notifications'),
    dir: rtl ? 'rtl' : 'ltr',
    'data-position': options.position ?? 'bottom-right',
    'data-swipe': String(options.swipe !== false),
    'data-stack': String(options.isStacked ?? true),
    hidden: !items.length || options.turn === false,
  }
}

export function notice<C, N>(
  renderer: Renderer<C, N>,
  item: Item<C>,
  options: Defaults<C>,
  store: Store<C>,
  depth: number,
) {
  const { tag: h, component, classKey: cls } = renderer
  const {
    id,
    title,
    content,
    type = ToastType.INFO,
    progress,
    revision,
    question,
    duration = 0,
  } = item
  const rtl = options.direction !== 'ltr'
  const icon = item.icon ?? options[`${type}Icon`]
  const timed = duration > 0 && Number.isFinite(duration)
  const circle = timed && (progress === Progress.Both || progress === Progress.Circular)
  const line = timed && (progress === Progress.Both || progress === Progress.Linear)
  return h(
    'div',
    {
      key: id,
      [cls]: ['rtf-toast', options.className, item.className].filter(Boolean).join(' '),
      'data-toast': id,
      'data-full': String(item.fullWidth ?? options.fullWidth ?? false),
      'data-type': type,
      'data-depth': depth,
      'data-paused': String(!!item.paused),
      'data-leaving': String(!!item.leaving),
      'data-motion': item.motion ?? options.motion ?? 'slide',
      'aria-hidden': item.leaving ? 'true' : undefined,
      style: { ...options.style, ...item.style, '--rtf-duration': duration + 'ms' },
    },
    h(
      'span',
      { key: type, [cls]: 'rtf-icon', 'aria-hidden': 'true' },
      typeof icon === 'string'
        ? h('img', { src: icon, alt: '' })
        : icon
          ? component(icon)
          : type === ToastType.LOADING ? h('span', { [cls]: 'rtf-spin' }) : symbols[type],
    ),
    h(
      'div',
      { role: type === ToastType.ERROR ? 'alert' : 'status', 'aria-atomic': 'true' },
      h('strong', {}, title),
      item.html
        ? h('div', { [cls]: 'rtf-detail' }, ...formatted(renderer, item.html))
        : content
        ? h(
            'div',
            { [cls]: 'rtf-detail' },
            typeof content === 'string' ? content : component(content),
          )
        : null,
    ),
    h(
      'button',
      {
        type: 'button',
        [cls]: 'rtf-close',
        'data-close': id,
        disabled: item.leaving,
        onClick: () => store.finish(id),
        'aria-label': options.closeLabel ?? (rtl ? 'بستن اعلان' : 'Dismiss notification'),
      },
      '×',
      circle
        ? h(
            'svg',
            { key: revision, viewBox: '0 0 32 32', 'aria-hidden': 'true' },
            h('circle', { cx: 16, cy: 16, r: 14, pathLength: 100 }),
          )
        : null,
    ),
    question
      ? h(
          'div',
          { [cls]: 'rtf-actions', role: 'group', 'aria-label': title },
          h(
            'button',
            { type: 'button', disabled: item.leaving, onClick: () => store.finish(id) },
            question.cancelLabel ?? (rtl ? 'انصراف' : 'Cancel'),
          ),
          h(
            'button',
            {
              type: 'button',
              disabled: item.leaving,
              'data-confirm': '',
              onClick: () => store.finish(id, true),
            },
            question.confirmLabel ?? (rtl ? 'تأیید' : 'Confirm'),
          ),
        )
      : null,
    (item.onUndo || item.action) && !question
      ? h('div', { [cls]: 'rtf-actions' },
          item.onUndo
            ? h('button', { type: 'button', disabled: item.leaving, onClick: () => store.undo(id) },
                item.undoLabel ?? (rtl ? 'واگرد' : 'Undo'))
            : null,
          item.action
            ? h('button', { type: 'button', disabled: item.leaving, 'data-action': '', onClick: () => store.act(id) },
                item.action.label)
            : null)
      : null,
    line ? h('span', { key: revision, [cls]: 'rtf-bar', 'aria-hidden': 'true' }) : null,
  )
}
