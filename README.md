<p align="center"><img src="https://raw.githubusercontent.com/m-negahi/toast-fly/main/public/plane.svg" width="72" alt=""></p>

# Toast Fly

**TypeScript toast notifications for React and Vue, with RTL and LTR support.** Update an existing message, follow an asynchronous operation, or close a stack from the keyboard. Ships with scoped CSS and TypeScript declarations.

[Interactive playground](https://spirket.github.io/toast-fly/) · [npm · React 0.x](https://www.npmjs.com/package/react-toast-fly) · [Report an issue](https://github.com/m-negahi/toast-fly/issues) · [MIT](LICENSE)

![Browser tests](https://github.com/m-negahi/toast-fly/actions/workflows/pages.yml/badge.svg)
![React 0.x on npm](https://img.shields.io/npm/v/react-toast-fly?label=React%200.x)

[![Toast Fly playground with LTR and RTL notifications](https://spirket.github.io/toast-fly/preview.png)](https://spirket.github.io/toast-fly/#play)

[Install](#getting-started) · [React](#react) · [Vue](#vue) · [Confirmation](#confirmation) · [Styling](#styling) · [API](#reference)

## Getting started

This branch previews v1. The existing npm release is React-only. [Read the 0.x guide](https://github.com/m-negahi/toast-fly/blob/12cb2c0/README.md) for the earlier API.

For the v1 preview, install the tested tarball from this project’s GitHub Pages site. Choose one command.

| Package manager | Install |
| --- | --- |
| npm | `npm install https://spirket.github.io/toast-fly/preview.tgz` |
| pnpm | `pnpm add https://spirket.github.io/toast-fly/preview.tgz` |
| Yarn | `yarn add https://spirket.github.io/toast-fly/preview.tgz` |
| Bun | `bun add https://spirket.github.io/toast-fly/preview.tgz` |

Install only the framework you use. Both entry points support ESM, CommonJS and TypeScript. Import `@spirket/toast-fly/dist/style.css` once. The CSS is scoped and requires no Tailwind setup.

## React

Use React and React DOM 18 or 19. Import the stylesheet once. For the Next.js App Router, put the provider and components that call the hook inside a client boundary.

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
| position | bottom-right | top, bottom, left, right, top-left, top-right, bottom-left, bottom-right |
| duration | 6000 | Milliseconds |
| isStacked | true | Expand on hover or focus. Set false for a list. |
| turn | true | Set false to hide the region. Timers continue. |
| closeLabel, regionLabel | Default labels by direction | Override accessible names |
| infoIcon, warningIcon, errorIcon, successIcon, loadingIcon | Built-in symbols | Image URL or component |

Set `--rtf-bg` and `--rtf-fg` on an ancestor for custom colors. Press F8 to focus the latest toast, then Escape to dismiss. Auto-dismiss pauses on hover, focus and hidden tabs. Error messages use an alert role. Other messages use status. Reduced-motion preferences disable animations.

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

Maintainers use npm trusted publishing for `m-negahi/toast-fly` with `publish.yml` and no environment. Pushing a stable `vX.Y.Z` tag sets the version in CI and publishes the checked tarball. Branch pushes only test and deploy the site.
