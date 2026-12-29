import { defineComponent, h, inject, onMounted, onUnmounted, provide, ref, shallowRef, watch } from 'vue'
import type { Component, InjectionKey, PropType, VNodeChild } from 'vue'
import { createStore } from './src/Toast/core'
import type { API, Defaults, Options, Confirm } from './src/Toast/core'
import { connect } from './src/Toast/keyboard'
import { notice, regionProps } from './src/Toast/view'

export { Progress, ToastType } from './src/Toast/core'
export type { Position, Motion, Presentation } from './src/Toast/core'
export type ToastAPI = API<Component>
export type GlobalOptions = Defaults<Component>
export type ToastOptions = Options<Component>
export type ConfirmOptions = Confirm<Component>
const key: InjectionKey<ToastAPI> = Symbol('Toast Fly')
export function useToast(): ToastAPI {
  const api = inject(key)
  if (!api) throw new Error('useToast requires a ToastProvider')
  return api
}
const renderer = {
  tag: (name: string, props: Record<string, unknown>, ...children: VNodeChild[]) =>
    h(name, props, children),
  component: (component: Component) => h(component),
  classKey: 'class',
  enter: 'onMouseenter',
  leave: 'onMouseleave',
  focus: 'onFocusin',
  blur: 'onFocusout',
}
export const ToastProvider = defineComponent({
  name: 'ToastProvider',
  props: { globalOption: { type: Object as PropType<GlobalOptions>, default: () => ({}) } },
  setup(props, { slots }) {
    const store = createStore<Component>(() => props.globalOption)
    watch(() => props.globalOption.maxVisible, store.refresh)
    const items = shallowRef(store.snapshot())
    const region = ref<HTMLElement>()
    provide(key, store.api)
    const unsubscribe = store.subscribe(() => {
      items.value = store.snapshot()
    })
    let disconnect: (() => void) | undefined
    onMounted(() => {
      disconnect = connect(region.value!, store)
    })
    onUnmounted(() => {
      unsubscribe()
      disconnect?.()
    })
    return () => [
      slots.default?.(),
      h(
        'div',
        { ref: region, class: 'rtf-region', ...regionProps(items.value, props.globalOption) },
        items.value.map((item) =>
          notice<Component, VNodeChild>(renderer, item, props.globalOption, store),
        ),
      ),
    ]
  },
})
