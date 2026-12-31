import { createElement } from 'react'

// The menu of all Spirket packages. Its script is in index.html, and the link shows until that loads.
export type Lang = 'en' | 'fa'
export const Packages = ({ lang = 'en' }: { lang?: Lang }) =>
  createElement(
    'spirket-packages',
    { lang, current: 'toast-fly' } as object,
    lang === 'fa'
      ? <a href="https://spirket.github.io/fa/packages/">پکیج‌ها</a>
      : <a href="https://spirket.github.io/packages/">Packages</a>,
  )
export const Spirket = ({ lang = 'en' }: { lang?: Lang }) => (
  <a className="spirket" href={'https://spirket.github.io/' + (lang === 'fa' ? 'fa/' : '')}>
    {lang === 'fa' ? 'اسپرکت' : 'Spirket'}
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
