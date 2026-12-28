<p align="center"><img src="https://raw.githubusercontent.com/m-negahi/react-toast-fly/main/public/plane.svg" width="72" alt=""></p>

# Toast Fly

**TypeScript toast notifications for React and Vue, with RTL and LTR support.** Update an existing message, follow an asynchronous operation, or close a stack from the keyboard. Ships with scoped CSS and TypeScript declarations.

[Interactive playground](https://m-negahi.github.io/react-toast-fly/) · [npm](https://www.npmjs.com/package/react-toast-fly) · [Report an issue](https://github.com/m-negahi/react-toast-fly/issues) · [MIT](LICENSE)

![Browser tests](https://github.com/m-negahi/react-toast-fly/actions/workflows/pages.yml/badge.svg)
![npm version](https://img.shields.io/npm/v/react-toast-fly)

[![Toast Fly playground with LTR and RTL notifications](https://m-negahi.github.io/react-toast-fly/preview.png)](https://m-negahi.github.io/react-toast-fly/#play)

[Install](#getting-started) · [React](#react) · [Vue](#vue) · [Confirmation](#confirmation) · [Styling](#styling) · [API](#reference)

## Getting started

This branch documents v1. Check the npm version above before installing. [Read the 0.x guide](https://github.com/m-negahi/react-toast-fly/blob/12cb2c0/README.md) for the earlier API.

The following commands require v1 on npm. Choose the package manager you use in your app.

| Package manager | Install |
| --- | --- |
| npm | `npm install react-toast-fly@^1` |
| pnpm | `pnpm add react-toast-fly@^1` |
| Yarn | `yarn add react-toast-fly@^1` |
| Bun | `bun add react-toast-fly@^1` |

Install only the framework you use. Both entry points support ESM, CommonJS and TypeScript. Import `react-toast-fly/dist/style.css` once. The CSS is scoped and requires no Tailwind setup.

## React

Use React and React DOM 18 or 19. Import the stylesheet once. For the Next.js App Router, put the provider and components that call the hook inside a client boundary.

```tsx
'use client'

import { ToastProvider, ToastType, Progress, useToast } from 'react-toast-fly'
import 'react-toast-fly/dist/style.css'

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
import { ToastProvider } from 'react-toast-fly/vue'
import 'react-toast-fly/dist/style.css'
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
import { useToast, ToastType } from 'react-toast-fly/vue'
const toast = useToast()
function show() {
  toast.push({ title: 'Changes saved', type: ToastType.SUCCESS })
}
</script>

<template>
  <button @click="show">Show notification</button>
</template>
```

## Confirmation

Call `const toast = useToast()` in your component. In an async event handler, await the decision before acting.

```ts
const approved = await toast.confirm({
  title: 'Publish changes?',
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

Keep the existing stylesheet import, provider, and `push({ title })` calls. Remove Toast Fly from Tailwind scanning. Replace old global toast selectors with the CSS variables above. React and React DOM are now peer dependencies. Each notification now has its own timer.

## Development

Use pnpm 9 and Node 24. Run `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm site`, `pnpm exec playwright install chromium` and `pnpm test`. Run `pnpm dev` for the interactive site. The Pages workflow exercises React 18 and 19 with Vue 3.5, prerenders the site, and runs browser tests before deployment.

Maintainers use npm trusted publishing for `m-negahi/react-toast-fly` with `publish.yml` and no environment. Pushing a stable `vX.Y.Z` tag sets the version in CI and publishes the checked tarball. Branch pushes only test and deploy the site.
