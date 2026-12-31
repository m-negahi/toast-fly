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
// The Persian pages have the same addresses as these, but some topics are a part of another page there.
const persian: Record<string, string> = {
  'examples/custom-icons': 'content',
  'examples/custom-content': 'content',
  'examples/promise': 'api',
  'examples/animations': 'customization',
  examples: 'examples/confirm',
  playground: 'placement',
  changelog: 'installation',
}
export const Persian = ({ topic = 'installation' }: { topic?: string }) => (
  <a href={'https://spirket.github.io/toast-fly/fa/' + (persian[topic] ?? topic) + '/'} lang="fa" hrefLang="fa">
    فارسی
  </a>
)
