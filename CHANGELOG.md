# Changelog

## 1.5.0

- `type` and `progress` also take plain text, such as `'success'` and `'linear'`. A Next.js Server Action can return a notification.
- `ToastType` and `Progress` from `@spirket/toast-fly/core` work in Next.js Server Components. They were `undefined` there before.
- The guide has a page for Next.js and one for Nuxt.

## 1.4.1

- `onClose` also runs for a card that was shown, moved to a full position with `update`, and closed before it had a place there.

## 1.4.0

- `action: { label, onClick }` adds a button of your own, such as "View order". It closes the notification first.
- `onClose` runs when a notification closes, with the reason: `timeout`, `action`, `undo` or `dismiss`.

## 1.3.1

- Closing a card with a click no longer keeps the other cards open forever. The focus goes back to where it was, such as the field you were typing in.
- A tap on a touch screen no longer pauses the cards until the next tap. A finger holds them only while it is down.
- A card that joins a group with the keyboard focus waits with it.
- A card on its way in no longer makes the region scroll for a moment.
- The shadows of a long stack no longer add up to a dark edge.
- A duration of more than 24 days no longer closes the card at once.

## 1.3.0

- Cards slide to their new place when the stack opens or closes and when others come and go.
- A stack shows only the edges of the cards behind the front one. The text of a taller card no longer shows through.
- A flick closes a card. It leaves in the direction of the swipe, and a short drag springs back.
- Hover and focus pause every card at that position, so nothing moves under the pointer.
- The linear progress bar runs on the compositor and no longer lays out the page in every frame.
- Loading toasts show a spinner, and the icon changes with a short animation.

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
