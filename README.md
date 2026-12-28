<p align="center"><img src="https://raw.githubusercontent.com/m-negahi/react-toast-fly/main/public/plane.svg" width="72" alt=""></p>

# Toast Fly

React notifications for English and Persian interfaces. Update an existing message, follow an asynchronous operation, or close a stack from the keyboard. Ships with scoped CSS and TypeScript declarations.

[Interactive playground](https://m-negahi.github.io/react-toast-fly/) · [npm](https://www.npmjs.com/package/react-toast-fly) · [Report an issue](https://github.com/m-negahi/react-toast-fly/issues) · [MIT](LICENSE)

![Browser tests](https://github.com/m-negahi/react-toast-fly/actions/workflows/pages.yml/badge.svg)
![npm version](https://img.shields.io/npm/v/react-toast-fly)

## Getting started

This branch documents v1. Check the npm version above before installing. [Read the 0.x guide](https://github.com/m-negahi/react-toast-fly/blob/12cb2c0/README.md) for the earlier API.

```sh
npm install react-toast-fly@^1
```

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

## اعلان فارسی

برای نمایش راست‌به‌چپ، جهت و محل نمایش را روی ارائه‌دهنده تنظیم کنید. برچسب‌های پیش‌فرض دکمهٔ بستن و ناحیهٔ اعلان فارسی هستند.

```tsx
<ToastProvider globalOption={{ direction: 'rtl', position: 'top-left' }}>
  <Checkout />
</ToastProvider>
```

## Reference

Call `const toast = useToast()` inside a descendant of the provider. Each provider owns its notifications.

| Method | Behavior |
| --- | --- |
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
| closeLabel, regionLabel | Localized by direction | Override accessible names |
| infoIcon, warningIcon, errorIcon, successIcon, loadingIcon | Built-in symbols | Image URL or component |

Set `--rtf-bg` and `--rtf-fg` on an ancestor for custom colors. Press F8 to focus the latest toast, then Escape to dismiss. Auto-dismiss pauses on hover, focus and hidden tabs. Error messages use an alert role. Other messages use status. Reduced-motion preferences disable animations.

## Migrating from 0.x

Keep the existing stylesheet import, provider, and `push({ title })` calls. Remove Toast Fly from Tailwind scanning. Replace old global toast selectors with the CSS variables above. React and React DOM are now peer dependencies. Each notification now has its own timer.

## Development

Use pnpm 9 and Node 24. Run `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm site`, `pnpm exec playwright install chromium` and `pnpm test`. Run `pnpm dev` for the interactive site. The Pages workflow tests React 18 and 19 before deployment.

Maintainers use npm trusted publishing for `m-negahi/react-toast-fly` with `publish.yml` and no environment. Pushing a stable `vX.Y.Z` tag sets the version in CI and publishes the checked tarball. Branch pushes only test and deploy the site.
