import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ComponentType, ReactNode } from 'react'
import { createStore } from './core'
import type { API, Defaults, Options, Confirm } from './core'
import { connect } from './keyboard'
import { regions } from './view'

export { Progress, ToastType } from './core'
export type { CloseReason, Position, Motion, Presentation } from './core'
export type ToastAPI = API<ComponentType>
export type GlobalOptions = Defaults<ComponentType>
export type ToastOptions = Options<ComponentType>
export type ConfirmOptions = Confirm<ComponentType>
const Context = createContext<ToastAPI | null>(null)
export function useToast() {
  const api = useContext(Context)
  if (!api) throw new Error('useToast requires a ToastProvider')
  return api
}
const renderer = {
  tag: (name: string, props: Record<string, unknown>, ...children: ReactNode[]) =>
    createElement(name, props, ...children),
  component: (component: ComponentType) => createElement(component),
  classKey: 'className',
  enter: 'onPointerEnter',
  leave: 'onPointerLeave',
  focus: 'onFocus',
  blur: 'onBlur',
}
export function ToastProvider({
  children,
  globalOption = {},
}: {
  children: ReactNode
  globalOption?: GlobalOptions
}) {
  const options = useRef(globalOption)
  options.current = globalOption
  const [store] = useState(() => createStore<ComponentType>(() => options.current))
  useEffect(store.refresh, [store, globalOption.maxVisible, globalOption.position])
  const items = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot)
  const region = useRef<HTMLDivElement>(null)
  useEffect(() => connect(region.current!, store), [store])
  return (
    <Context.Provider value={store.api}>
      {children}
      <div ref={region} hidden={globalOption.turn === false} data-swipe={globalOption.swipe !== false}>
        {regions<ComponentType, ReactNode>(renderer, items, globalOption, store)}
      </div>
    </Context.Provider>
  )
}
