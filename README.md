[![Toast Fly for React and Vue](https://spirket.github.io/package-media/toast-fly.gif)](https://spirket.github.io/toast-fly/#play)

# Toast Fly — Toast notifications for React and Vue

Toast Fly is a TypeScript notification library for React and Vue with RTL and LTR layouts. Update a single toast as a promise settles, ask for confirmation or let users dismiss notifications with the keyboard.

[راهنمای فارسی](https://github.com/spirket/toast-fly/blob/main/README.fa.md) · [Website](https://spirket.github.io/toast-fly/) · [npm](https://www.npmjs.com/package/@spirket/toast-fly) · [Playground](https://spirket.github.io/toast-fly/#play) · [Documentation](https://spirket.github.io/toast-fly/api/) · [Source](https://github.com/spirket/toast-fly) · [Changelog](https://github.com/spirket/toast-fly/blob/main/CHANGELOG.md) · [Issues](https://github.com/spirket/toast-fly/issues)

[![Tests](https://github.com/spirket/toast-fly/actions/workflows/pages.yml/badge.svg)](https://github.com/spirket/toast-fly/actions/workflows/pages.yml)
[![License](https://img.shields.io/badge/license-MIT-14694b)](https://github.com/spirket/toast-fly/blob/main/LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-included-2256ad)
[![npm version](https://img.shields.io/npm/v/@spirket/toast-fly)](https://www.npmjs.com/package/@spirket/toast-fly) [![Monthly downloads](https://img.shields.io/npm/dm/@spirket/toast-fly)](https://www.npmjs.com/package/@spirket/toast-fly)

![Package archive](https://img.shields.io/badge/archive-under%2025%20KiB-2256ad)

[![Success, error, confirmation and custom icon notifications in Light, Midnight and Peach](https://spirket.github.io/package-media/toast-fly-variants.png)](https://spirket.github.io/toast-fly/#play)

## Placement and formatted messages

React and Vue share the same options. Choose a provider default, then override it for one call.

```ts
// Pass as globalOption in React or :global-option in Vue
const defaults = { position: 'bottom-right', fullWidth: false, maxVisible: 3, newestOnTop: true } as const

toast.push({
  title: 'Release notes',
  html: '<strong>Ready</strong><br>Version <code>1.2</code>',
  position: 'top',
  fullWidth: true,
})
```

Each position has a separate FIFO queue, visibility limit and duplicate keys. Omit position or fullWidth to inherit changes to the provider. Explicit false overrides full-width defaults. In expanded lists, newestOnTop places new cards above older cards when true and below when false. Omit it for edge-based order. Collapsed stacks always show the newest card.

Use html for a formatted body in push, confirm or promise. It takes precedence over content. Supported tags are b, strong, i, em, u, s, code, br, mark and small. All attributes and unsupported elements including their children are discarded. Ordinary title and content strings remain plain text. Use a component for links and interactive content.

## Queue, swipe and Undo

Set `globalOption={{ maxVisible: 3, swipe: true }}` in React or `:global-option="{ maxVisible: 3, swipe: true }"` in Vue. Both providers expose the same API.

```ts
function archive(id: string, restore: (id: string) => void) {
  return toast.push({
    title: 'Message archived',
    dedupeKey: 'archive-' + id,
    undoLabel: 'Undo',
    onUndo: () => restore(id),
    duration: 8000,
  })
}
```

- A second push with the same key returns the existing ID without restarting its timer. Use `toast.update(id, patch)` to change it. Keys are local to a provider. Confirmations and tracked promises remain independent.
- A positive integer limit queues overflow in arrival order. Omit the limit or use zero for unlimited display. Reducing the limit lets existing cards finish. Increasing it drains waiting cards. Timers start on display.
- `toast.dismiss(id)` also removes a waiting card. `toast.clearQueue()` drops only waiting cards. `toast.dismiss()` clears both groups. Discarded confirmations resolve to false.
- Flick a card to either side, or drag it across 35% of its width, to close it. A shorter drag springs back. Set `swipe: false` to opt out. Buttons and links retain their usual behavior. Undo runs once only on explicit activation. Your callback restores the data.

## Custom button and onClose

```ts
toast.push({
  title: 'Order placed',
  action: { label: 'View order', onClick: () => router.push('/orders/42') },
  onClose: reason => console.log(reason), // timeout, action, undo or dismiss
})
```

The button closes the notification and then runs `onClick` once. It can stand next to Undo. `onClose` runs once for a notification that was on the screen. A cross, a swipe, Escape and `toast.dismiss()` give `dismiss`. It does not run for a waiting card or when the provider unmounts. Confirmations have neither, because their promise already gives the answer.

## Getting started

Install `@spirket/toast-fly` with your preferred package manager.

| Package manager | Command |
| --- | --- |
| npm | `npm install @spirket/toast-fly` |
| pnpm | `pnpm add @spirket/toast-fly` |
| Yarn | `yarn add @spirket/toast-fly` |
| Bun | `bun add @spirket/toast-fly` |

Moving from [react-toast-fly 0.x](https://www.npmjs.com/package/react-toast-fly)? Follow the [migration guide](#migrating-from-0x).

Install only the framework you use. Both entry points support ESM, CommonJS and TypeScript. Import `@spirket/toast-fly/dist/style.css` once. The CSS is scoped and requires no Tailwind setup.

## React

Use React and React DOM 18 or 19. Import the stylesheet once. For Next.js, see [Next.js](#nextjs).

```tsx
'use client'

import { ToastProvider, ToastType, Progress, useToast } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

function SaveButton() {
  const toast = useToast()
  return <button onClick={() => toast.push({
    title: 'Changes saved',
    content: 'Your draft is up to date.',
    type: ToastType.SUCCESS,
    progress: Progress.Linear,
  })}>Save</button>
}

export default function App() {
  return (
    <ToastProvider globalOption={{ direction: 'ltr', position: 'bottom-right' }}>
      <SaveButton />
    </ToastProvider>
  )
}
```

## Vue

Use Vue 3.5+ (3.x) with the `/vue` entry. Vue consumers do not need React. Place the provider in a parent component and call `useToast()` inside a descendant's setup.

**App.vue**

```vue
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
import '@spirket/toast-fly/dist/style.css'
import SaveButton from './SaveButton.vue'
</script>

<template>
  <ToastProvider :global-option="{ direction: 'ltr', position: 'top-right' }">
    <SaveButton />
  </ToastProvider>
</template>
```

**SaveButton.vue**

```vue
<script setup lang="ts">
import { useToast, ToastType } from '@spirket/toast-fly/vue'
const toast = useToast()
function show() {
  toast.push({ title: 'Changes saved', type: ToastType.SUCCESS })
}
</script>

<template>
  <button @click="show">Show notification</button>
</template>
```

## Next.js

Put the provider in the root layout once. The layout can stay a Server Component.

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'
import { ToastProvider } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider globalOption={{ direction: 'ltr', position: 'bottom-right' }}>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}
```

Call `useToast()` in a client component. A Server Action can return the notification, because `type` and `progress` also take plain text such as `'success'`.

```ts
// app/profile/actions.ts
'use server'

export async function saveProfile(form: FormData) {
  const name = String(form.get('name') ?? '').trim()
  if (!name) return { title: 'Enter your name', type: 'error' as const }
  // Save the name here.
  return { title: 'Profile saved', type: 'success' as const }
}
```

```tsx
// app/profile/form.tsx
'use client'

import { useToast } from '@spirket/toast-fly/react'
import { saveProfile } from './actions'

export function ProfileForm() {
  const toast = useToast()
  return (
    <form action={async (form) => { toast.push(await saveProfile(form)) }}>
      <input name="name" aria-label="Name" />
      <button>Save</button>
    </form>
  )
}
```

With the Pages Router, put the provider and the stylesheet in `pages/_app.tsx`. In a Server Component, import the `ToastType` and `Progress` constants from `@spirket/toast-fly/core`. The icons that you set there must be image URLs, because React can't send a component from the server as an option.

## Nuxt

Add the stylesheet to the Nuxt config, and put the provider around the pages. Nothing needs `<ClientOnly>` or a plugin.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@spirket/toast-fly/dist/style.css'],
})
```

```vue
<!-- app/app.vue -->
<script setup lang="ts">
import { ToastProvider } from '@spirket/toast-fly/vue'
</script>

<template>
  <ToastProvider :global-option="{ direction: 'ltr', position: 'bottom-right' }">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </ToastProvider>
</template>
```

```vue
<!-- app/pages/profile.vue -->
<script setup lang="ts">
import { useToast } from '@spirket/toast-fly/vue'

const toast = useToast()
async function save() {
  await toast.promise($fetch('/api/profile', { method: 'POST' }), {
    loading: 'Saving…',
    success: 'Profile saved',
    error: 'Could not save your profile',
  })
}
</script>

<template>
  <button @click="save">Save</button>
</template>
```

Import `useToast` as in the example. Nuxt UI has an automatic import with the same name, and your own import takes its place.

## Icons and body text

For both frameworks, pass an image URL as `icon`. Use `content` for text or a component below the title. Per-toast icons override provider defaults such as `successIcon` and `errorIcon`.

```ts
toast.push({
  title: 'Changes saved',
  content: 'Your draft is ready to share.',
  icon: '/icons/check.svg'
})
```

**React inline SVG**

```tsx
const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M5 12l4 4L19 6" />
  </svg>
)
toast.push({ title: 'Saved', icon: Check, content: () => <em>Draft updated</em> })
```

**Vue inline SVG**

```ts
import { h } from 'vue'
const Check = () => h('svg', {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor'
}, [h('path', { d: 'M5 12l4 4L19 6' })])
toast.push({ title: 'Saved', icon: Check, content: () => h('em', 'Draft updated') })
```

## Confirmation

Call `const toast = useToast()` in your component. In an async event handler, await the decision before acting.

```ts
const approved = await toast.confirm({
  title: 'Publish changes?',
  icon: '/icons/publish.svg',
  content: 'Everyone with the link will see the new version.',
  confirmLabel: 'Publish',
  cancelLabel: 'Keep editing',
  motion: 'pop'
})
if (approved) await publishChanges()
```

Only the confirm button resolves `true`. Cancel, close, Escape, clearing all, or unmounting resolve `false`. A confirmation stays open until answered and does not trap focus. F8 focuses the close button. Tab moves to the actions.

## Styling

`className`, `style` and `motion` are available on individual toasts and on the provider. Classes combine, and local style properties override provider defaults. Use CSS units for dimensions.

```ts
toast.push({
  title: 'Ready to share',
  motion: 'fade',
  className: 'share-notice',
  style: {
    '--rtf-bg': '#17233c',
    '--rtf-fg': '#fff',
    '--rtf-accent': '#a93214',
    borderRadius: '20px'
  }
})
```

Choose `slide` (default), `pop`, `fade`, or `none`. Use `.share-notice .rtf-actions button` for action styling. Match the accent color against white text and verify contrast on custom backgrounds.

## RTL example

```tsx
<ToastProvider globalOption={{ direction: 'rtl', position: 'top-left' }}>
  <Checkout />
</ToastProvider>
```

```ts
toast.push({ title: 'پرداخت انجام شد', content: 'رسید برای شما ارسال شد.' })
```

## Reference

Call `const toast = useToast()` inside a descendant of the provider. Each provider owns its notifications.

| Method | Behavior |
| --- | --- |
| `confirm(options)` | Returns a decision as `Promise<boolean>`. Set `confirmLabel` and `cancelLabel` for custom labels. |
| `push(options)` | Returns a string ID. Requires a title. |
| `update(id, patch)` | Merges options and restarts the timer. Ignores dismissed IDs. |
| `dismiss(id)` | Removes one notification. Omit the ID to clear all. |
| `promise(task, messages)` | Replaces a persistent pending message on success or error. Returns a promise with the original result or rejection. |

```tsx
const id = toast.push({ title: 'Uploading', duration: 0 })
toast.update(id, { title: 'Almost done' })
toast.dismiss(id)

try {
  await toast.promise(saveDraft(), {
    loading: 'Saving…',
    success: draft => 'Saved ' + draft.name,
    error: 'Could not save your draft',
    duration: 4000,
  })
} catch (error) {
  // Handle the original rejection in your application.
}
```

### Notification options

- `title` is a string. Optional `content` accepts text or a component.
- `type` accepts `ToastType.INFO` (default), `SUCCESS`, `WARNING`, `ERROR` or `LOADING`.
- `duration` overrides the provider in milliseconds. Use `0` to keep a message open.
- `progress` accepts `Progress.NONE` (default), `Linear`, `Circular` or `Both`.

### Provider options

Pass these in `globalOption` on `ToastProvider`.

| Key | Default | Values |
| --- | --- | --- |
| direction | rtl | rtl, ltr |
| position | bottom-right | center, top, bottom, left, right, top-left, top-right, bottom-left, bottom-right |
| fullWidth | false | Expand to available viewport width |
| newestOnTop | automatic | Order the expanded list |
| duration | 6000 | Milliseconds |
| isStacked | true | Expand on hover or focus. Set false for a list. |
| turn | true | Set false to hide the region. Timers continue. |
| closeLabel, regionLabel | Default labels by direction | Override accessible names |
| infoIcon, warningIcon, errorIcon, successIcon, loadingIcon | Built-in symbols | Image URL or component |

Set `--rtf-bg` and `--rtf-fg` on an ancestor for custom colors. Press F8 to focus the latest toast, then Escape to dismiss. Auto-dismiss pauses in hidden tabs, and for every card at a position while the pointer or the focus is on one of them. Error messages use an alert role. Other messages use status. Reduced-motion preferences disable animations.

## Migrating from 0.x

After installing the new package, replace imports from `react-toast-fly` with `@spirket/toast-fly/react`. Change the stylesheet to `@spirket/toast-fly/dist/style.css`. Keep your provider and `push({ title })` calls. Remove the old dependency after verifying the new imports. Remove Toast Fly from Tailwind scanning. Replace old global toast selectors with the CSS variables above. React and React DOM are now peer dependencies. Each notification now has its own timer.

## Framework-independent store

The headless core does not render a UI. Subscribe to state changes and clean up on unmount.

```ts
import { createStore } from '@spirket/toast-fly/core'

const store = createStore(() => ({ duration: 5000 }))
const unsubscribe = store.subscribe(() => console.log(store.snapshot()))
store.api.push({ title: 'Ready' })
// When your UI unmounts
unsubscribe()
store.dispose()
```

## Development

Use pnpm 9 and Node 24. Run `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm site`, `pnpm exec playwright install chromium` and `pnpm test`. Run `pnpm dev` for the interactive site. The Pages workflow exercises React 18 and 19 with Vue 3.5, prerenders the site, and runs browser tests before deployment.

Maintainers use npm trusted publishing for `spirket/toast-fly` with `publish.yml` and no environment. Pushing a stable `vX.Y.Z` tag sets the version in CI and publishes the checked tarball. Branch pushes only test and deploy the site.
