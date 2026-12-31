# Toast Fly

Toast notifications for React and Vue on one TypeScript core, in one npm package: `@spirket/toast-fly`. This file is for changing the package. To use it, read `README.md`.

## Layout

| Path | Has |
| --- | --- |
| `src/Toast/core.ts`, `core.ts` | The store: queues, timers, confirmations and promises |
| `src/Toast/view.ts`, `src/Toast/keyboard.ts` | What both renderers share |
| `src/Toast/index.tsx`, `library.ts`, `vue.ts` | The React and the Vue entry points |
| `src/App.tsx`, `src/Guides.tsx`, `src/Playground.tsx` | The site and its English guides |
| `scripts/` | Building the site. `guide.mjs` makes a Persian page from each heading with a name in `README.fa.md`, and has the list of them |

## Checks

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm site
pnpm exec playwright install chromium
pnpm test
```

## Rules

- React and Vue have the same options and the same behavior.
- Text is plain text. Only `html` is parsed, and only its ten allowed tags stay.
- Write each change of the guide in `README.md`, `README.fa.md` and `src/Guides.tsx`.
- A push to `main` publishes the site at https://spirket.github.io/toast-fly/.
- Don't publish, tag, or change a version without the maintainer.
