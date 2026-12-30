import { createElement } from 'react'

// The menu of all Spirket packages. Its script is in index.html, and the link shows until that loads.
export const Packages = () =>
  createElement(
    'spirket-packages',
    { lang: 'en', current: 'toast-fly' } as object,
    <a href="https://spirket.github.io/packages/">Packages</a>,
  )
export const Spirket = () => (
  <a className="spirket" href="https://spirket.github.io/">
    Spirket
  </a>
)
export const Persian = () => (
  <a href="https://spirket.github.io/toast-fly/fa/" lang="fa" hrefLang="fa">
    فارسی
  </a>
)
