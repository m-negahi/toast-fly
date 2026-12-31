<div dir="rtl">

# Toast Fly

با این پکیج در React و Vue اعلان (toast) نمایش می‌دهید، راست‌به‌چپ یا چپ‌به‌راست. می‌توانید یک اعلان را در طول درخواست به‌روز کنید، از کاربر تایید بگیرید و اعلان‌ها را با صفحه‌کلید ببندید. هسته‌ی TypeScript آن بدون فریم‌ورک هم کار می‌کند. [English](README.md)

[سایت](https://spirket.github.io/toast-fly/fa/) · [npm](https://www.npmjs.com/package/@spirket/toast-fly) · [آزمایشگاه](https://spirket.github.io/toast-fly/fa/#play) · [مستندات](https://spirket.github.io/toast-fly/fa/installation/) · [تغییرات](https://github.com/spirket/toast-fly/blob/main/CHANGELOG.md) · [ثبت issue](https://github.com/spirket/toast-fly/issues) · [همه‌ی پکیج‌ها](https://spirket.github.io/fa/packages/)

<a name="install"></a>

## نصب

پکیج را با ابزار دلخواه خود نصب کنید:

| ابزار | دستور |
| --- | --- |
| npm | `npm install @spirket/toast-fly` |
| pnpm | `pnpm add @spirket/toast-fly` |
| Yarn | `yarn add @spirket/toast-fly` |
| Bun | `bun add @spirket/toast-fly` |

فقط فریم‌ورکی را نصب کنید که با آن کار می‌کنید. هر دو ورودی از ESM، CommonJS و TypeScript پشتیبانی می‌کنند. فایل `@spirket/toast-fly/dist/style.css` را یک بار وارد کنید. این استایل فقط روی اعلان‌ها اثر دارد و به Tailwind نیاز ندارد.

اگر از `react-toast-fly` نسخه‌ی 0.x استفاده می‌کنید، بخش [مهاجرت از 0.x](#migration) را بخوانید.

<a name="react"></a>

## React

نسخه‌ی ۱۸ یا ۱۹ از React و React DOM لازم است. برای Next.js، بخش [Next.js](#nextjs) را بخوانید.

</div>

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

<div dir="rtl">

<a name="vue"></a>

## Vue

نسخه‌ی 3.5 به بعد لازم است و به React نیازی ندارید. `ToastProvider` را در کامپوننت والد بگذارید و `useToast()` را در setup یکی از فرزندان آن صدا بزنید.

فایل `App.vue`:

</div>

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

<div dir="rtl">

فایل `SaveButton.vue`:

</div>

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

<div dir="rtl">

<a name="nextjs"></a>

## Next.js

کامپوننت `ToastProvider` را یک بار در layout اصلی بگذارید. خود layout می‌تواند Server Component بماند.

</div>

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'
import { ToastProvider } from '@spirket/toast-fly/react'
import '@spirket/toast-fly/dist/style.css'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <ToastProvider globalOption={{ direction: 'rtl', position: 'bottom-left' }}>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}
```

<div dir="rtl">

تابع `useToast()` را در یک client component صدا بزنید. Server Action می‌تواند خود اعلان را برگرداند، چون `type` و `progress` متن ساده‌ای مانند `'success'` را هم می‌پذیرند.

</div>

```ts
// app/profile/actions.ts
'use server'

export async function saveProfile(form: FormData) {
  const name = String(form.get('name') ?? '').trim()
  if (!name) return { title: 'نام خود را وارد کنید', type: 'error' as const }
  // نام را اینجا ذخیره کنید.
  return { title: 'پروفایل ذخیره شد', type: 'success' as const }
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
      <input name="name" aria-label="نام" />
      <button>ذخیره</button>
    </form>
  )
}
```

<div dir="rtl">

اگر از Pages Router استفاده می‌کنید، `ToastProvider` و فایل استایل را در `pages/_app.tsx` بگذارید. در Server Component، ثابت‌های `ToastType` و `Progress` را از `@spirket/toast-fly/core` وارد کنید. آیکونی که آنجا تعیین می‌کنید باید آدرس تصویر باشد، چون React نمی‌تواند کامپوننت را به عنوان گزینه از سرور بفرستد.

<a name="nuxt"></a>

## Nuxt

فایل استایل را به تنظیمات Nuxt اضافه کنید و `ToastProvider` را دور صفحه‌ها بگذارید. به `<ClientOnly>` یا پلاگین نیازی نیست.

</div>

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
  <ToastProvider :global-option="{ direction: 'rtl', position: 'bottom-left' }">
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
    loading: 'در حال ذخیره…',
    success: 'پروفایل ذخیره شد',
    error: 'پروفایل ذخیره نشد',
  })
}
</script>

<template>
  <button @click="save">ذخیره</button>
</template>
```

<div dir="rtl">

تابع `useToast` را مانند همین مثال import کنید. پکیج Nuxt UI هم تابعی با همین نام دارد که خودکار وارد می‌شود، و import شما جای آن را می‌گیرد.

<a name="rtl"></a>

## راست‌به‌چپ

جهت پیش‌فرض `rtl` است. جهت و جای نمایش از هم جدا هستند، پس هر دو را بنویسید:

</div>

```tsx
<ToastProvider globalOption={{ direction: 'rtl', position: 'top-left' }}>
  <Checkout />
</ToastProvider>
```

<div dir="rtl">

</div>

```ts
toast.push({ title: 'پرداخت انجام شد', content: 'رسید برای شما ارسال شد.' })
```

<div dir="rtl">

<a name="placement"></a>

## جای نمایش و متن قالب‌دار

گزینه‌ها در React و Vue یکسان هستند. مقدار پیش‌فرض را روی Provider بگذارید و در هر اعلان که لازم بود تغییر دهید.

</div>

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

<div dir="rtl">

هر جای صفحه صف، سقف نمایش و کلید تکرار جدا دارد. اگر `position` یا `fullWidth` را در اعلان ننویسید، تغییر Provider روی آن هم اثر می‌گذارد. در فهرست باز، `newestOnTop` اعلان جدید را بالا یا پایین می‌گذارد. در حالت جمع‌شده، همیشه جدیدترین اعلان دیده می‌شود.

برای متن قالب‌دار در `push`، `confirm` و `promise` از `html` استفاده کنید. این گزینه بر `content` مقدم است. فقط تگ‌های b، strong، i، em، u، s، code، br، mark و small می‌مانند. همه‌ی attributeها و المان‌های دیگر، همراه با محتوای داخلشان، حذف می‌شوند. رشته‌های `title` و `content` همیشه متن ساده هستند. برای لینک یا محتوای تعاملی، کامپوننت بدهید.

<a name="queue"></a>

## صف، بستن با کشیدن و بازگردانی

برای محدود کردن تعداد اعلان‌ها، `maxVisible: 3` و برای بستن با کشیدن، `swipe: true` را در `globalOption` بگذارید. در React بنویسید `globalOption={{ maxVisible: 3, swipe: true }}` و در Vue `:global-option="{ maxVisible: 3, swipe: true }"`.

</div>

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

<div dir="rtl">

- **تکرار:** اگر اعلانی با همان `dedupeKey` وجود داشته باشد، `push` شناسه‌ی همان را برمی‌گرداند و زمان آن از نو شروع نمی‌شود. برای تغییر متن، `toast.update(id, patch)` را صدا بزنید. کلیدها در هر Provider جدا هستند.
- **صف:** با رسیدن به سقف، اعلان‌های بعدی به ترتیب منتظر می‌مانند و زمان هر کدام از لحظه‌ی نمایش شروع می‌شود. بدون `maxVisible` یا با مقدار صفر، سقفی وجود ندارد.
- **بستن:** `toast.dismiss(id)` یک اعلان را حذف می‌کند، حتی اگر در صف باشد. `toast.clearQueue()` فقط صف را خالی می‌کند و `toast.dismiss()` همه را می‌بندد. پرسش تاییدی که حذف شود مقدار `false` می‌دهد.
- **کشیدن:** اعلان با یک ضربه‌ی سریع به چپ یا راست، یا با کشیدن به اندازه‌ی ۳۵ درصد عرض آن، بسته می‌شود. اگر کمتر بکشید، به جای خود برمی‌گردد. دکمه‌ها و لینک‌های داخل اعلان مانند همیشه کار می‌کنند.
- **بازگردانی:** تابع `onUndo` فقط با زدن دکمه و فقط یک بار اجرا می‌شود. برگرداندن داده با کد شماست.

<a name="action"></a>

## دکمه‌ی دلخواه و onClose

</div>

```ts
toast.push({
  title: 'Order placed',
  action: { label: 'View order', onClick: () => router.push('/orders/42') },
  onClose: reason => console.log(reason), // timeout, action, undo or dismiss
})
```

<div dir="rtl">

دکمه اول اعلان را می‌بندد و بعد `onClick` را یک بار اجرا می‌کند. می‌تواند کنار دکمه‌ی بازگردانی هم باشد.

تابع `onClose` برای هر اعلانی که دیده شده یک بار اجرا می‌شود و دلیل بسته شدن را می‌گیرد:

- `timeout`: زمان اعلان تمام شد.
- `action` یا `undo`: کاربر یکی از این دو دکمه را زد.
- `dismiss`: اعلان با ضربدر، کشیدن، Escape یا `toast.dismiss()` بسته شد.

اگر اعلان هنوز در صف باشد یا Provider حذف شود، `onClose` اجرا نمی‌شود. پرسش تایید این دو گزینه را ندارد، چون پاسخ آن از Promise می‌آید.

<a name="content"></a>

## آیکون و متن

آدرس تصویر را در `icon` و متن یا کامپوننت زیر عنوان را در `content` بگذارید. آیکون هر اعلان بر آیکون‌های Provider، مانند `successIcon` و `errorIcon`، مقدم است.

</div>

```ts
toast.push({
  title: 'Changes saved',
  content: 'Your draft is ready to share.',
  icon: '/icons/check.svg'
})
```

<div dir="rtl">

آیکون SVG در React:

</div>

```tsx
const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M5 12l4 4L19 6" />
  </svg>
)
toast.push({ title: 'Saved', icon: Check, content: () => <em>Draft updated</em> })
```

<div dir="rtl">

آیکون SVG در Vue:

</div>

```ts
import { h } from 'vue'
const Check = () => h('svg', {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor'
}, [h('path', { d: 'M5 12l4 4L19 6' })])
toast.push({ title: 'Saved', icon: Check, content: () => h('em', 'Draft updated') })
```

<div dir="rtl">

<a name="confirm"></a>

## پرسش تایید

در تابعی async منتظر پاسخ کاربر بمانید و بعد کار را انجام دهید:

</div>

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

<div dir="rtl">

فقط دکمه‌ی تایید مقدار `true` می‌دهد. انصراف، بستن، Escape، پاک کردن همه‌ی اعلان‌ها و unmount مقدار `false` می‌دهند. این اعلان تا زمان پاسخ باز می‌ماند و فوکوس را در خود نگه نمی‌دارد. کلید F8 فوکوس را به دکمه‌ی بستن می‌برد و با Tab به دکمه‌های دیگر می‌رسید.

<a name="style"></a>

## ظاهر

گزینه‌های `className`، `style` و `motion` را هم روی یک اعلان و هم روی Provider می‌توانید بگذارید. کلاس‌ها با هم جمع می‌شوند و استایل خود اعلان مقدم است. اندازه‌ها را با واحد CSS بنویسید.

</div>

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

<div dir="rtl">

مقدار `motion` یکی از `slide` (پیش‌فرض)، `pop`، `fade` و `none` است. متن دکمه سفید است، پس رنگ accent را با کنتراست کافی انتخاب کنید.

<a name="api"></a>

## مرجع API

تابع `useToast()` را در یکی از فرزندان Provider صدا بزنید. هر Provider اعلان‌های خودش را دارد.

| متد | کاربرد |
| --- | --- |
| `push(options)` | اعلان را نمایش می‌دهد و شناسه‌ی آن را برمی‌گرداند. `title` الزامی است. |
| `update(id, patch)` | گزینه‌ها را تغییر می‌دهد و زمان را از نو شروع می‌کند. شناسه‌ی بسته‌شده را نادیده می‌گیرد. |
| `dismiss(id)` | یک اعلان را می‌بندد. بدون شناسه، همه را می‌بندد. |
| `confirm(options)` | پاسخ کاربر را به شکل `Promise<boolean>` برمی‌گرداند. |
| `promise(task, messages)` | پیام انتظار را با نتیجه‌ی موفق یا ناموفق جایگزین می‌کند و نتیجه یا خطای اصلی را برمی‌گرداند. |

</div>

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

<div dir="rtl">

گزینه‌های هر اعلان:

- `type` یکی از `ToastType.INFO` (پیش‌فرض)، `SUCCESS`، `WARNING`، `ERROR` و `LOADING` است.
- `duration` زمان نمایش به میلی‌ثانیه است. با صفر، اعلان باز می‌ماند.
- `progress` یکی از `Progress.NONE` (پیش‌فرض)، `Linear`، `Circular` و `Both` است.

گزینه‌های `globalOption` در Provider:

| کلید | پیش‌فرض | مقدار |
| --- | --- | --- |
| direction | rtl | rtl یا ltr |
| position | bottom-right | center، top، bottom، left، right، top-left، top-right، bottom-left یا bottom-right |
| fullWidth | false | نمایش در کل عرض صفحه |
| newestOnTop | خودکار | ترتیب فهرست باز |
| duration | 6000 | میلی‌ثانیه |
| isStacked | true | اعلان‌ها با hover یا فوکوس باز می‌شوند. با false همیشه فهرست هستند. |
| turn | true | با false اعلان‌ها پنهان می‌شوند، ولی زمان آن‌ها ادامه دارد. |
| closeLabel و regionLabel | بر اساس جهت | نام‌ها برای صفحه‌خوان |
| infoIcon، warningIcon، errorIcon، successIcon و loadingIcon | آیکون‌های آماده | آدرس تصویر یا کامپوننت |

با F8 فوکوس به جدیدترین اعلان می‌رود و Escape آن را می‌بندد. زمان اعلان با hover، فوکوس و در تب پنهان متوقف می‌شود. اگر کاربر در سیستم خود حرکت را کم کرده باشد، انیمیشن اجرا نمی‌شود.

<a name="core"></a>

## بدون فریم‌ورک

هسته‌ی پکیج چیزی نمایش نمی‌دهد. تغییرها را دنبال کنید، خودتان نمایش دهید و در پایان منابع را آزاد کنید.

</div>

```ts
import { createStore } from '@spirket/toast-fly/core'

const store = createStore(() => ({ duration: 5000 }))
const unsubscribe = store.subscribe(() => console.log(store.snapshot()))
store.api.push({ title: 'Ready' })
// When your UI unmounts
unsubscribe()
store.dispose()
```

<div dir="rtl">

<a name="migration"></a>

## مهاجرت از 0.x

پکیج جدید را نصب کنید و importهای `react-toast-fly` را به `@spirket/toast-fly/react` تغییر دهید. آدرس استایل `@spirket/toast-fly/dist/style.css` است. Provider و فراخوانی‌های `push({ title })` همان می‌مانند. پکیج را از مسیرهای Tailwind حذف کنید و به جای سلکتورهای قدیمی، از متغیرهای CSS استفاده کنید. React و React DOM حالا peer dependency هستند. بعد از بررسی برنامه، پکیج قدیمی را حذف کنید.

<a name="development"></a>

## توسعه‌ی پکیج

با pnpm 9 و Node 24 به ترتیب `pnpm install --frozen-lockfile`، `pnpm build`، `pnpm site`، `pnpm exec playwright install chromium` و `pnpm test` را اجرا کنید. سایت آزمایشی با `pnpm dev` باز می‌شود. صفحه‌های فارسی سایت از همین فایل ساخته می‌شوند، پس هر تغییر مستندات را در `README.md` و `README.fa.md` بنویسید.

</div>
