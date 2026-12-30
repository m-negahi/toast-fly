# Changelog

## 1.2.1

- Move the source repository to [spirket/toast-fly](https://github.com/spirket/toast-fly) and update the package links. The code is unchanged.
- Add a Persian guide on [the site](https://spirket.github.io/toast-fly/fa/) and in `README.fa.md`.

## 1.2.0

- Support formatted HTML bodies, per-notification placement, center position and full width in React and Vue.
- Scope queues and duplicate keys by position and allow explicit expanded order.
- Add interactive placement controls and package metrics to the playground site.

## 1.1.0

- Add provider-scoped duplicate keys, a FIFO waiting queue, swipe dismissal and an Undo callback in React and Vue.

## 1.0.2

- Add a visual guide to variants and themes, with direct links to npm and the playground.

## 1.0.1

- Link directly to the npm package and show installation commands for npm, pnpm, Yarn and Bun.
- Publish tested archives through GitHub Actions with npm provenance.

## 1.0.0

- Added React, Vue and framework-independent entry points with shared TypeScript types.
- Added confirmations, promise updates, custom icons, message bodies and theme variables.
- Improved RTL layout, keyboard access and hover behavior across stacked notifications.
- Moved the package to `@spirket/toast-fly`. The original `react-toast-fly` 0.x package remains React-only.
